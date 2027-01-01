import { MODULES, LESSONS, byId, files, READY, PLAYS } from './course.js';
import { HUB } from './hub.js';
import { Scene } from './scene.js';
import { Player, autoPlay } from './play.js';
import { run as runPy, needsLocal, norm } from './pyrun.js';
import { renderPlayground } from './playground.js';
import { renderViz } from './viz.js';
import { pyhl } from './pyhl.js';
import { renderTest } from './test.js';
import { renderProjects, leaveProjects } from './projects.js';

const $ = (s, r = document) => r.querySelector(s);
const view = $('#view'), side = $('#side');
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// Code spans are protected first so `*` inside them (cron, globs) is not read as italics.
export const md = s => { const cs = []; return esc(s).replace(/`(.+?)`/g, (_, c) => `\u0000${cs.push(c) - 1}\u0000`).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*(.+?)\*/g, '<i>$1</i>').replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${cs[i]}</code>`); };
const plain = s => String(s ?? '').replace(/\*\*|`|\*/g, '');

/* ---------- progress ---------- */
const KEY = 'dunder:v1';
const store = JSON.parse(localStorage.getItem(KEY) || '{"done":{}}');
const save = () => localStorage.setItem(KEY, JSON.stringify(store));
const isDone = id => !!store.done[id];
const OPEN = LESSONS.filter(l => READY.has(l.m.id));   // lessons that are written; progress and “next” count only these

/* ---------- content loading ---------- */
const cache = {};
async function loadFile(f) {
  if (!(f in cache)) {
    try { cache[f] = (await import(`./lessons/${f}.js`)).default; } catch (e) { console.warn('content missing', f); cache[f] = {}; }
  }
  return cache[f];
}
async function loadModule(m) {
  const parts = await Promise.all(files(m).map(loadFile));
  return Object.assign({}, ...parts);
}
async function loadLesson(id) {
  const meta = byId[id]; if (!meta) return null;
  const [mod, plays] = await Promise.all([loadModule(meta.m), PLAYS.has(meta.m.id) ? import(`./plays/${meta.m.id}.js`).then(x => x.default, () => ({})) : {}]);
  return mod[id] ? { ...meta, ...mod[id], plays: plays[id] || {} } : { ...meta, stub: true };
}

/* ---------- theme ---------- */
const theme = localStorage.getItem('dunder:theme') || 'dark';
document.documentElement.dataset.theme = theme;
$('#themeBtn').onclick = () => {
  const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = t; localStorage.setItem('dunder:theme', t);
};
$('#menuBtn').onclick = () => side.classList.toggle('open');

/* ---------- sidebar ---------- */
let openMods = new Set(JSON.parse(localStorage.getItem('dunder:open') || '["m01"]'));
function renderSide(curId) {
  const cur = byId[curId];
  if (cur) openMods.add(cur.m.id);
  const total = OPEN.length, done = OPEN.filter(l => isDone(l.id)).length;
  side.innerHTML = `<div class="side-head">Course <small>${total} lessons</small></div>` +
    MODULES.map((m, i) => {
      const d = m.ls.filter(([id]) => isDone(id)).length;
      const head = m.g !== MODULES[i - 1]?.g ? `<div class="grp">${esc(m.g)}</div>` : '';
      return head + `<div class="mod ${openMods.has(m.id) ? 'open' : ''}" data-m="${m.id}">
        <button class="mod-btn"><span class="car">›</span><span class="dot" style="background:${m.c}"></span>${String(i + 1).padStart(2, '0')}. ${esc(m.t)}<span class="cnt">${d}/${m.ls.length}</span></button>
        <ul>${m.ls.map(([id, t]) => `<li><a href="#/${id}/1" class="${id === curId ? 'on' : ''}"><span class="ck ${isDone(id) ? 'done' : ''}"></span>${esc(t)}</a></li>`).join('')}</ul></div>`;
    }).join('') +
    `<div class="progress-card"><div class="row"><span>PROGRESS</span><span>${done} / ${total}</span></div><div class="bar"><i style="width:${done / total * 100}%"></i></div></div>`;
  side.querySelectorAll('.mod-btn').forEach(b => b.onclick = () => {
    const m = b.parentElement; m.classList.toggle('open');
    m.classList.contains('open') ? openMods.add(m.dataset.m) : openMods.delete(m.dataset.m);
    localStorage.setItem('dunder:open', JSON.stringify([...openMods]));
  });
  side.querySelectorAll('a').forEach(a => a.addEventListener('click', () => side.classList.remove('open')));
  // Keep the current lesson visible in the sidebar (long modules push it far below the fold).
  const on = side.querySelector('a.on');
  if (on) {
    const s = side.getBoundingClientRect(), r = on.getBoundingClientRect();
    if (r.top < s.top || r.bottom > s.bottom) side.scrollTop += r.top - s.top - s.height / 3;
  }
}

/* ---------- step state (inherits from previous steps) ---------- */
function stateAt(L, idx) {
  let st = { show: Object.keys(L.nodes || {}), n: {}, f: [], m: [] };
  for (let i = 0; i <= idx; i++) {
    const s = L.steps[i];
    if (s.show) st.show = s.show;
    if (s.add) st.show = [...new Set([...st.show, ...s.add])];
    if (s.hide) st.show = st.show.filter(x => !s.hide.includes(x));
    if (s.o) { st.n = { ...st.n }; for (const k in s.o) st.n[k] = s.o[k] === null ? {} : { ...(st.n[k] || {}), ...s.o[k] }; }
    if (s.f) st.f = s.f;
    if (s.m) st.m = s.m;
  }
  return st;
}

/* ---------- code blocks: tabs, run here, or run on your own Python and paste the output ---------- */
const codesOf = L => [...(L.code ? [L.code] : []), ...(L.codes || [])];
const isPy = c => /^(PYTHON)?$/i.test(c.title || '');
const codeView = L => { const cs = codesOf(L); return `<div class="codeview">${cs.length > 1 ? `<div class="ctabs">${cs.map((c, k) => `<button class="${k ? '' : 'on'}" data-k="${k}">${esc(c.name || c.title || 'PYTHON')}</button>`).join('')}</div>` : ''}${cs.map(codePane).join('')}</div>`; };
function codePane(c, k) {
  const py = isPy(c), here = py && !c.norun && !needsLocal(c), what = c.lib ? `Needs ${esc(c.lib)}` : c.local ? 'Run on your own Python' : `Run on Python ${esc(c.py)}+`;
  const mark = !py || c.norun ? '' : here ? `<span class="pyb ok">${c.py ? `Python ${esc(c.py)}+ · ` : ''}runs here</span>` : `<span class="pyb far"${c.local ? ` title="${esc(c.local)}"` : ''}>${what}</span>`;
  const viz = here && !c.noviz && !/^await /m.test(c.src) ? '<button class="btn" data-act="viz">👁 Visualize</button><button class="btn" data-act="vizmax" title="Visualize full screen (editable code + diagram)">⛶</button>' : '';
  const btns = !py || c.norun ? '' : here ? viz + '<button class="btn primary" data-act="here">▶ Run here</button><button class="btn" data-act="pg">Open in playground</button>' : '<button class="btn" data-act="copy">⧉ Copy code</button>';
  const verified = c.out === undefined ? '' : `<div class="vout"><small>VERIFIED OUTPUT · CPython</small><pre>${esc(c.out) || '<i>(no output)</i>'}</pre></div>`;
  const paste = py && !here && !c.norun && c.out !== undefined ? `<div class="paste"><small>YOUR OUTPUT</small><p class="note">${c.local ? esc(c.local) + '. ' : ''}Run it with ${c.lib ? esc(c.lib) + ' installed' : c.py ? `Python ${esc(c.py)} or newer` : 'your own Python'} and paste what it printed. It is compared line by line with the verified output.</p>
      <textarea class="sqlbox" rows="4" spellcheck="false" placeholder="Paste your program’s output here"></textarea><div class="paste-acts"><button class="btn primary" data-act="cmp">Compare</button><span class="note paste-res"></span></div></div>` : '';
  return `<div class="cpane" data-k="${k}" ${k ? 'hidden' : ''}><h4>BUILD IT · ${esc(c.title || 'PYTHON')}${mark}<span class="cacts">${btns}</span></h4><pre>${hl(c.src, c.title)}</pre>${verified}<div class="runout" hidden><small>OUTPUT IN YOUR BROWSER</small><pre></pre><span class="note cmpres"></span></div>${paste}</div>`;
}
function firstDiff(want, got) {
  const a = norm(want).split('\n'), b = norm(got).split('\n');
  for (let i = 0; i < Math.max(a.length, b.length); i++) if (a[i] !== b[i]) return { line: i + 1, want: a[i] ?? '(nothing)', got: b[i] ?? '(nothing)' };
  return null;
}
const verdict = (c, got) => { const d = firstDiff(c.out, got); return !d ? '<span class="good">✓ Same as the verified output.</span>' : `<span class="warnc">First difference at line ${d.line}: expected <code>${esc(d.want)}</code>, got <code>${esc(d.got)}</code>.</span>`; };
function wireCode(L) {
  const cv = view.querySelector('.codeview'), cs = codesOf(L); if (!cv) return;
  cv.onclick = async e => {
    const tab = e.target.closest('.ctabs button');
    if (tab) { cv.querySelectorAll('.ctabs button').forEach(b => b.classList.toggle('on', b === tab)); cv.querySelectorAll('.cpane').forEach(p => p.hidden = p.dataset.k !== tab.dataset.k); return; }
    const b = e.target.closest('[data-act]'); if (!b) return;
    const pane = b.closest('.cpane'), c = cs[+pane.dataset.k], act = b.dataset.act;
    if (act === 'pg') { sessionStorage.setItem('dunder:py', c.src); location.hash = '#/playground'; }
    else if (act === 'viz' || act === 'vizmax') { if (act === 'vizmax') localStorage.setItem('dunder:vizmax', '1'); sessionStorage.setItem('dunder:viz', c.src); location.hash = '#/visualize'; }
    else if (act === 'copy') { navigator.clipboard?.writeText(c.src); b.textContent = '✓ Copied'; setTimeout(() => b.textContent = '⧉ Copy code', 1500); }
    else if (act === 'cmp') { const t = pane.querySelector('.paste textarea').value; pane.querySelector('.paste-res').innerHTML = t.trim() ? verdict(c, t) : 'Paste your output first.'; }
    else if (act === 'here') {
      const box = pane.querySelector('.runout'), pre = box.querySelector('pre'), res = box.querySelector('.cmpres');
      box.hidden = false; pre.textContent = ''; res.textContent = 'Running (the first run downloads Python, about 10 MB)…'; b.disabled = true;
      try { const r = await runPy(c.src); pre.textContent = r.out + (r.ok ? '' : (r.out ? '\n' : '') + r.error); res.innerHTML = c.out === undefined ? '' : verdict(c, r.out); }
      catch (err) { res.textContent = 'Could not load Python: ' + err.message; }
      b.disabled = false;
    }
  };
}

/* ---------- lesson view ---------- */
let scene = null, player = null, curL = null, curIdx = 0, paused = false;

function lessonShell(L) {
  const crumb = `${String(L.mi + 1).padStart(2, '0')}. ${esc(L.m.t)} / Lesson ${L.li + 1} of ${L.m.ls.length}`;
  return `<div class="lesson">
    <div class="lesson-main">
      <div class="lhead"><div><div class="crumb">${crumb}</div><h1>${esc(L.t)}</h1><p>${esc(L.sub)}</p></div>
        <div class="badges"><span class="badge">⏱ ${L.min || 10} min</span><span class="badge lv">${esc(L.lv || L.m.lv)}</span><span class="badge st">${L.steps.length} steps</span></div></div>
      <div class="card stage" id="stage">
        <div class="stage-top"><div class="metrics" id="metrics"></div>
          <div class="stage-ctl">${L.code ? '<button class="btn" id="codeBtn">&lt;/&gt; Build it</button>' : ''}<button class="btn" id="replayBtn">↻ Replay</button><button class="btn" id="pauseBtn">❚❚ Pause</button></div></div>
        <div class="svgwrap"><svg id="svg"></svg></div>
        <div class="playbar"><button class="btn" id="pfPrev" title="Previous beat" aria-label="Previous beat">‹</button><button class="btn" id="pfNext" title="Next beat" aria-label="Next beat">›</button><div class="pcap" id="pcap"></div><button class="btn" id="pfSpeed" title="Animation speed"></button><div class="psegs" id="psegs"></div></div>
        <div class="legend"><span><i style="background:var(--acc)"></i>data flow</span><span><i style="background:var(--warn)"></i>busy</span><span><i style="background:var(--bad)"></i>failure</span><span><i style="background:var(--acc2)"></i>request</span></div>
        ${L.code ? codeView(L) : ''}
      </div>
      <div class="card timeline"><div class="tl-head"><span>IN THIS LESSON</span><span id="tlCount"></span></div><div class="tl" id="tl">
        ${L.steps.map((s, i) => `<button data-i="${i}"><span class="n">${i + 1}</span><span class="t">${esc(s.n)}</span></button>`).join('')}</div></div>
    </div>
    <div class="rcol">
      <div class="card step" id="stepPanel"></div>
      <div class="card learn"><h3>YOU'LL LEARN</h3><ul id="learnList">${(L.learn || []).map(x => `<li><i>✓</i><span>${md(x)}</span></li>`).join('')}</ul></div>
      ${L.quiz?.length ? `<div class="card quiz" id="quiz"><h3>CHECK YOURSELF</h3>${L.quiz.map((q, qi) => `<div class="q" data-q="${qi}"><p>${md(q[0])}</p>${q[1].map((o, oi) => `<button data-o="${oi}">${md(o)}</button>`).join('')}<div class="why" hidden>${md(q[3] || '')}</div></div>`).join('')}</div>` : ''}
    </div></div>`;
}

function hl(src, title = '') {
  const T = String(title).toUpperCase();
  if (/PYTHON/.test(T) || !T) return pyhl(src);
  const py = T.includes('PYTHON'), sql = T.includes('SQL'), java = /JAVA|XML|YAML/.test(T);
  const PY = /\b(from|import|def|return|class|async|await|for|in|if|else|with|as|lambda|None|True|False|while|yield|try|except|finally|raise)\b/g;
  const SQLK = /\b(SELECT|FROM|WHERE|JOIN|INNER|LEFT|RIGHT|FULL|OUTER|CROSS|ON|USING|GROUP|BY|ORDER|HAVING|LIMIT|OFFSET|INSERT|INTO|VALUES|UPDATE|SET|DELETE|CREATE|TABLE|INDEX|VIEW|PRIMARY|KEY|FOREIGN|REFERENCES|NOT|NULL|UNIQUE|CHECK|DEFAULT|AND|OR|IN|IS|AS|DISTINCT|UNION|ALL|INTERSECT|EXCEPT|WITH|RECURSIVE|CASE|WHEN|THEN|ELSE|END|EXISTS|BETWEEN|LIKE|OVER|PARTITION|ROWS|RANGE|BEGIN|COMMIT|ROLLBACK|ALTER|DROP|ADD|CONSTRAINT|EXPLAIN|ANALYZE|ASC|DESC|TRIGGER|PROCEDURE|FUNCTION|RETURNS|RETURN|FOR|EACH|ROW|START|TRANSACTION|ENGINE|AUTO_INCREMENT|GRANT|REVOKE)\b/g;
  const JV = /\b(public|private|protected|class|interface|extends|implements|return|new|import|package|static|final|void|if|else|for|while|try|catch|finally|throws|throw|var|null|true|false|this)\b/g;
  const kw = sql && !py ? SQLK : java ? JV : PY;
  return esc(src).split('\n').map(line => {
    const t = line.trim();
    let ci;
    if (java) ci = t.startsWith('#') || t.startsWith('&lt;!--') ? line.length - line.trimStart().length : line.indexOf('//');
    else if (sql && !py) ci = line.indexOf('--');
    else ci = line.indexOf('#');
    const code = ci >= 0 ? line.slice(0, ci) : line, cm = ci >= 0 ? line.slice(ci) : '';
    const out = code.split(/(&quot;.*?&quot;|'.*?')/).map((pt, i) => i % 2 ? `<span class="str">${pt}</span>` : pt.replace(kw, '<span class="kw">$1</span>')).join('');
    return out + (cm ? `<span class="cm">${cm}</span>` : '');
  }).join('\n');
}

function renderStep() {
  const L = curL, i = curIdx, s = L.steps[i];
  const st = stateAt(L, i);
  const sc = scene, own = L.plays?.[s.n];
  player?.stop();
  const pl = player = new Player(sc, own ? own.nodes : L.nodes, own ? { n: {}, f: [], show: Object.keys(own.nodes) } : st, own ? own.frames : autoPlay(L, s, st), { cap: $('#pcap'), segs: $('#psegs') });
  showPaused();
  requestAnimationFrame(() => { if (sc === scene && pl === player) pl.start(paused); }); // not into the next lesson’s scene
  // metrics
  const mEl = $('#metrics'), old = mEl.dataset.vals ? JSON.parse(mEl.dataset.vals) : [];
  mEl.innerHTML = (L.met || []).map((lab, k) => {
    let v = st.m[k] ?? '–', cls = '';
    if (String(v)[0] === '!') { cls = 'bad'; v = v.slice(1); } else if (String(v)[0] === '+') { cls = 'good'; v = v.slice(1); }
    const fl = old.length && old[k] !== st.m[k] ? ' flash' : '';
    return `<div class="metric ${cls}${fl}"><small>${esc(lab)}</small><b>${esc(v)}</b></div>`;
  }).join('');
  mEl.dataset.vals = JSON.stringify(st.m);
  // timeline
  $('#tl').querySelectorAll('button').forEach((b, k) => b.className = k < i ? 'past' : k === i ? 'cur' : '');
  $('#tlCount').textContent = `Step ${i + 1} of ${L.steps.length}`;
  // learn checklist
  const items = $('#learnList').children, n = items.length;
  [...items].forEach((li, k) => li.classList.toggle('ok', i >= Math.ceil((k + 1) * (L.steps.length - 1) / n)));
  // panel
  const next = L.steps[i + 1], nextLesson = OPEN[OPEN.findIndex(x => x.id === L.id) + 1];
  const callIco = { key: '✦', warn: '!', tip: '✓' }, callName = { key: 'KEY IDEA', warn: 'WATCH OUT', tip: 'GOOD TO KNOW' };
  const ch = (s.d || []).map(x => { const t = x[0], cls = t === '+' ? 'p' : t === '-' ? 'm' : 'c'; return `<li class="${cls}"><i>${t === '-' ? '−' : t}</i><span>${md(x.slice(1).trim())}</span></li>`; }).join('');
  $('#stepPanel').innerHTML = `
    <div class="step-top"><span>STEP ${i + 1} / ${L.steps.length}</span><span>${s.v ? `<span class="tag ver">${esc(s.v)}</span> ` : ''}<span class="tag ${s.tag}">${s.tag}</span></span></div>
    <h2>${md(s.h)}</h2>
    ${(s.p || []).filter(Boolean).map(p => `<p>${md(p)}</p>`).join('')}
    ${s.table ? `<table class="rtable"><tr>${s.table[0].map(h => `<th>${md(h)}</th>`).join('')}</tr>${s.table.slice(1).map(r => `<tr>${r.map(c => `<td>${md(c)}</td>`).join('')}</tr>`).join('')}</table>` : ''}
    ${s.notes ? `<div class="foot">${s.notes.map(md).join('<br>')}</div>` : ''}
    ${s.c ? `<div class="callout ${s.c[0]}"><span class="ci">${callIco[s.c[0]]}</span><div><small>${callName[s.c[0]]}</small>${md(s.c[1])}</div></div>` : ''}
    ${ch ? `<div class="changed"><small>WHAT CHANGED</small><ul>${ch}</ul></div>` : ''}
    ${s.hub ? `<div class="hublinks"><small>GO DEEPER IN THE LEARNING HUB</small>${s.hub.map(([c, id]) => { const h = HUB[c]; return h ? `<a href="${h.url}#/${id}/1" target="_blank" rel="noopener">${esc(h.ls[id] || id)} <i>${esc(h.name)}</i> ↗</a>` : ''; }).join('')}</div>` : ''}
    <div class="step-nav"><button class="btn" id="backBtn" ${i === 0 ? 'disabled' : ''}>← Back</button>
      <button class="btn primary" id="nextBtn">${next ? `Next: ${esc(next.n)}` : nextLesson ? `Next lesson: ${esc(nextLesson.t)}` : 'Finish course'} <span>→</span></button></div>
    <div class="hint">← → step · R replay · Space pause</div>`;
  $('#backBtn').onclick = () => go(i - 1);
  $('#nextBtn').onclick = () => next ? go(i + 1) : (location.hash = nextLesson ? `#/${nextLesson.id}/1` : '#/');
  if (i === L.steps.length - 1 && !isDone(L.id)) { store.done[L.id] = Date.now(); save(); renderSide(L.id); }
}

function go(i) {
  if (!curL || i < 0 || i >= curL.steps.length) return;
  history.replaceState(null, '', `#/${curL.id}/${i + 1}`);
  curIdx = i; renderStep();
}

function renderStub(L) {
  view.innerHTML = `<div class="page"><div class="crumb">${String(L.mi + 1).padStart(2, '0')}. ${esc(L.m.t)} / Lesson ${L.li + 1}</div>
    <h1 style="font-size:30px;margin:6px 0">${esc(L.t)}</h1><p class="note">${esc(L.sub)}</p>
    <div class="card" style="padding:18px;margin-top:16px"><b>Coming soon: this lesson is planned and not written yet.</b><p class="note">Every lesson in the course gets the same step-by-step treatment. Meanwhile, continue with the other lessons in this module.</p>
    <p>${L.m.ls.map(([id, t]) => `<a class="btn" style="margin:3px" href="#/${id}/1">${esc(t)}</a>`).join('')}</p></div></div>`;
}

async function showLesson(id, step) {
  const L = await loadLesson(id);
  if (!L) return showHome();
  renderSide(id);
  if (L.stub || !L.steps) return renderStub(L);
  curL = L; curIdx = Math.min(Math.max(0, step - 1), L.steps.length - 1); paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
  view.innerHTML = lessonShell(L);
  view.scrollTop = 0;
  scene = new Scene($('#svg'), { arrows: true });
  scene.render(L.nodes, stateAt(L, Math.max(0, curIdx - 1)), true);
  renderStep();
  $('#tl').onclick = e => { const b = e.target.closest('button'); if (b) go(+b.dataset.i); };
  $('#replayBtn').onclick = replay;
  $('#pauseBtn').onclick = togglePause;
  $('#pfPrev').onclick = () => beat(-1); $('#pfNext').onclick = () => beat(1);
  $('#psegs').onclick = e => { const k = [...$('#psegs').children].indexOf(e.target.closest('i')); if (k >= 0) { setPaused(true); player.seek(k); } };
  const sp = $('#pfSpeed'), showSpeed = () => sp.textContent = Player.speed + '×';
  showSpeed(); sp.onclick = () => { Player.speed = { 1: 1.5, 1.5: 2, 2: .5, .5: 1 }[Player.speed] || 1; localStorage.setItem('dunder:speed', Player.speed); showSpeed(); };
  wireCode(L);
  const cb = $('#codeBtn'); if (cb) cb.onclick = () => { $('#stage').classList.toggle('code'); cb.classList.toggle('on'); };
  const quiz = $('#quiz');
  if (quiz) quiz.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    const q = b.closest('.q'), ans = L.quiz[+q.dataset.q][2];
    q.querySelectorAll('button').forEach((x, k) => { x.classList.remove('right', 'wrong'); if (k === ans) x.classList.add('right'); });
    if (+b.dataset.o !== ans) b.classList.add('wrong');
    q.querySelector('.why').hidden = false;
  };
}
function replay() { if (curL) { setPaused(false); player.seek(0); } }
function showPaused() { $('#pauseBtn').innerHTML = paused ? '▶ Play' : '❚❚ Pause'; }
function setPaused(p) {
  if (!scene) return; paused = p; player?.pause(p);
  p ? scene.svg.pauseAnimations() : scene.svg.unpauseAnimations();
  showPaused();
}
function togglePause() { setPaused(!paused); }
function beat(d) { setPaused(true); player.seek(player.k + d); } // step through the animation by hand

/* ---------- home ---------- */
function showHome() {
  curL = null; renderSide(null);
  const done = OPEN.filter(l => isDone(l.id)).length;
  const nextL = OPEN.find(l => !isDone(l.id)) || OPEN[0];
  view.innerHTML = `<div class="page">
    <div class="hero"><div><div class="crumb">INTERACTIVE COURSE · ${MODULES.length} MODULES · ${LESSONS.length} LESSONS · ${OPEN.length} READY</div>
      <h1>Python in depth<br><em>one dunder at a time.</em></h1>
      <p>Python at the level a four-year engineer is expected to know it: the data model, functions and closures, decorators inside out, generators, context managers, OOP and all 23 GoF design patterns, descriptors and metaclasses, the GIL and asyncio, CPython internals, typing, packaging and testing. Every lesson is an animated step-by-step story with real code you can run in the in-browser Python playground.</p>
      <div class="cta"><a class="btn primary" href="#/${nextL.id}/1">${done ? 'Continue' : 'Start learning'}: ${esc(nextL.t)} →</a><a class="btn" href="#/projects">Guided projects</a><a class="btn" href="#/cheatsheets">Cheatsheets</a></div></div>
      <div class="stats"><div><b>${OPEN.length}<small> / ${LESSONS.length}</small></b><small>lessons ready</small></div><div><b>${done}</b><small>completed</small></div><div><b>${MODULES.length}</b><small>modules</small></div></div></div>
    ${[...new Set(MODULES.map(m => m.g))].map(g => `<div class="section-title">${esc(g.toUpperCase())}</div>
    <div class="grid">${MODULES.map((m, i) => m.g !== g ? '' : `<div class="card mcard"><div class="hd"><span class="num">MODULE ${String(i + 1).padStart(2, '0')}</span><span class="badge" style="border-color:${m.c};color:${m.c}">${m.lv}</span></div>
      <h3>${esc(m.t)}${READY.has(m.id) ? '' : ' <span class="soon">coming soon</span>'}</h3><p>${esc(m.d)}</p><ol>${m.ls.map(([id, t]) => `<li class="${isDone(id) ? 'done' : ''}"><a href="#/${id}/1">${esc(t)}</a></li>`).join('')}</ol></div>`).join('')}</div>`).join('')}</div>`;
}

/* ---------- cheatsheets (built from lesson content) ---------- */
const GUIDES = {
  'guide-playground': ['How to use the Playground', `
    <p>The Playground runs <b>real CPython 3.14</b> in your browser, compiled to WebAssembly (Pyodide). Nothing is installed and nothing leaves your machine. The first load downloads about 10 MB, then it is cached.</p>
    <h3>The three columns</h3>
    <ol><li><b>Left: examples.</b> Click one to load it into the editor.</li>
      <li><b>Middle: the editor.</b> Write Python, press <b>Run</b> or <code>Ctrl/⌘ + Enter</code>. Output and tracebacks appear below. Code runs in a background worker, so <b>Stop</b> can kill an infinite loop at any time.</li>
      <li><b>Right: Exercises.</b> Deep, auto-tested tasks. Read the goal, press <b>Load starter</b>, follow the <b>Try this</b> steps, then <b>Check</b>: hidden tests run against your code and tell you which assertion failed.</li></ol>
    <h3>Running code from lessons</h3>
    <p>Every lesson with Python code has a <b>▶ Run in playground</b> button in its code view. It opens the playground with that code loaded.</p>
    <h3>Async code</h3>
    <p>The browser already runs an event loop, so instead of <code>asyncio.run(main())</code> write <code>await main()</code> at the top level. Everything else in <code>asyncio</code> (tasks, gather, TaskGroup, timeouts) works.</p>
    <h3>What does not work</h3>
    <ul><li><code>input()</code> (no keyboard stdin), real threads in parallel (the browser build has no OS threads; <code>threading</code> imports but runs one at a time), <code>multiprocessing</code>, raw sockets and network calls.</li>
      <li>Packages: the standard library is all there; extra pure-Python packages can be installed with <code>import micropip; await micropip.install('attrs')</code>.</li></ul>`],
};

async function showCheats(mid) {
  curL = null; renderSide(null);
  const g = GUIDES[mid];
  const m = g ? null : MODULES.find(x => x.id === mid) || MODULES.find(x => READY.has(x.id));
  const content = g ? {} : await loadModule(m);
  const chips = `<div class="chips">${MODULES.filter(x => READY.has(x.id)).map(x => `<a href="#/cheatsheets/${x.id}" class="${m && x.id === m.id ? 'on' : ''}">${esc(x.t)}</a>`).join('')}<span class="sep"></span>${Object.entries(GUIDES).map(([k, [t]]) => `<a href="#/cheatsheets/${k}" class="guide ${k === mid ? 'on' : ''}">${esc(t)}</a>`).join('')}</div>`;
  if (g) {
    view.innerHTML = `<div class="page"><h1 style="font-size:30px">Cheatsheets</h1><p class="note">One page per module, plus how-to guides for the interactive tools.</p>${chips}
      <div class="card cheat guide-card"><h2>${esc(g[0])}</h2>${g[1]}</div></div>`;
    return;
  }
  view.innerHTML = `<div class="page"><h1 style="font-size:30px">Cheatsheets</h1><p class="note">One page per module, built from the key ideas in each lesson, plus a guide to the Python playground. Use your browser's print option to save as PDF.</p>
    ${chips}
    <div class="card cheat"><h2>${esc(m.t)}</h2><div class="sub">${esc(m.d)}</div><div class="cheat-grid">
    ${m.ls.map(([id, t, sub]) => {
      const L = content[id];
      const pts = L ? (L.cheat || L.steps.filter(s => s.c).map(s => s.c[1])) : [];
      return `<div class="cheat-item"><h4><a href="#/${id}/1">${esc(t)}</a></h4><p>${esc(sub)}</p><ul>${pts.map(p => `<li>${md(p)}</li>`).join('')}</ul></div>`;
    }).join('')}</div></div></div>`;
}

/* ---------- search ---------- */
const pop = $('#searchPop'), input = $('#searchInput'), results = $('#searchResults');
let sel = 0;
function openSearch() { pop.hidden = false; input.value = ''; doSearch(); input.focus(); }
function closeSearch() { pop.hidden = true; }
function doSearch() {
  const q = input.value.trim().toLowerCase();
  const hits = LESSONS.filter(l => !q || (l.t + ' ' + l.sub + ' ' + l.m.t).toLowerCase().includes(q)).slice(0, 30);
  sel = 0;
  results.innerHTML = hits.map((l, i) => `<a href="#/${l.id}/1" class="${i ? '' : 'sel'}">${esc(l.t)}<small>${esc(l.m.t)} · ${esc(l.sub)}</small></a>`).join('') || '<div style="padding:14px" class="note">No matches</div>';
}
$('#searchBtn').onclick = openSearch;
pop.onclick = e => { if (e.target === pop || e.target.closest('a')) closeSearch(); };
input.oninput = doSearch;
input.onkeydown = e => {
  const as = results.querySelectorAll('a');
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + as.length) % as.length; as.forEach((a, i) => a.classList.toggle('sel', i === sel)); as[sel]?.scrollIntoView({ block: 'nearest' }); }
  if (e.key === 'Enter' && as[sel]) { location.hash = as[sel].getAttribute('href'); closeSearch(); }
  if (e.key === 'Escape') closeSearch();
};

document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openSearch(); return; }
  if (!pop.hidden || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)) return;
  if (!curL) return;
  if (e.key === 'ArrowRight') go(curIdx + 1);
  else if (e.key === 'ArrowLeft') go(curIdx - 1);
  else if (e.key.toLowerCase() === 'r') replay();
  else if (e.key === ' ') { e.preventDefault(); togglePause(); }
});

/* ---------- router ---------- */
function route() {
  const parts = location.hash.replace(/^#\/?/, '').split('/');
  const tab = ['playground', 'visualize', 'cheatsheets', 'test', 'projects'].includes(parts[0]) ? parts[0] : 'learn';
  document.querySelectorAll('.tabs a').forEach(a => a.classList.toggle('on', a.dataset.tab === tab));
  side.classList.remove('open');
  if (!(curL && curL.id === parts[0])) view.scrollTop = 0; // new page: start at the top (lesson step changes keep their place)
  if (parts[0] !== 'projects') leaveProjects();
  if (parts[0] === 'projects') { player?.stop(); curL = null; renderProjects(view, parts, { md }); }
  else if (parts[0] === 'playground') { curL = null; renderSide(null); renderPlayground(view, parts[1]); }
  else if (parts[0] === 'visualize') { curL = null; renderSide(null); renderViz(view); }
  else if (parts[0] === 'cheatsheets') showCheats(parts[1]);
  else if (parts[0] === 'test') { curL = null; renderTest(view, parts[1], { md, renderSide }).then(() => { view.scrollTop = 0; }); }
  else if (parts[0] && byId[parts[0]]) {
    if (curL && curL.id === parts[0]) { const i = (+parts[1] || 1) - 1; if (i !== curIdx) { curIdx = Math.min(i, curL.steps.length - 1); renderStep(); } }
    else showLesson(parts[0], +parts[1] || 1);
  } else showHome();
}
window.addEventListener('hashchange', route);
route();
