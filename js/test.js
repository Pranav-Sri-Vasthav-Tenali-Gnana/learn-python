// "Test yourself": per-lesson question banks (js/tests/mXX.js) with four kinds of questions.
//   ['m', question, options, answerIndex, explanation]        multiple choice
//   ['o', code, options, answerIndex, explanation]            predict the output (code is real, verified Python)
//   ['t', question, modelAnswer]                              theory: reveal + self-grade
//   ['c', title, goal, starterCode, hiddenTests, solution]    deep coding task, graded in the browser
import { MODULES as ALL, READY, byId, files } from './course.js';
import { pyhl } from './pyhl.js';
import { colorEditor } from './editor.js';
import { boot, run, onStatus, needsLocal } from './pyrun.js';

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const KEY = 'dunder:test';
const MODULES = ALL.filter(m => READY.has(m.id));   // only written modules have question banks
const load = () => JSON.parse(localStorage.getItem(KEY) || '{}');
const save = s => localStorage.setItem(KEY, JSON.stringify(s));
const KIND = { m: 'Multiple choice', o: 'Predict the output', t: 'Theory', c: 'Coding' };
const cache = {};

async function bank(m) {
  const all = {};
  for (const f of files(m)) {
    if (!(f in cache)) { try { cache[f] = (await import(`./tests/${f}.js`)).default; } catch { cache[f] = {}; } }
    Object.assign(all, cache[f]);
  }
  return all;
}

function scoreOf(id, qs, st = load()) {
  const s = st[id] || {}, answered = Object.keys(s).length, right = Object.values(s).filter(v => v === 1).length;
  return { total: qs.length, answered, right };
}

export async function renderTest(view, id, { md, renderSide }) {
  renderSide(null);
  if (!id || !byId[id]) return overview(view);
  const L = byId[id], qs = (await bank(L.m))[id] || [];
  const st = load(); st[id] ||= {};
  let filter = sessionStorage.getItem('dunder:tfilter') || 'all';
  const counts = { m: 0, o: 0, t: 0, c: 0 }; qs.forEach(q => counts[q[0]]++);
  const idx = L.m.ls.findIndex(([x]) => x === id), prev = L.m.ls[idx - 1], next = L.m.ls[idx + 1];

  const card = (q, i) => {
    const k = q[0], done = st[id][i];
    const opt = (k === 'o' ? q[5] : k === 'c' ? q[6] : null) || {};
    const offline = needsLocal(opt);
    const badge = `<span class="tq-kind k-${k}">${KIND[k]}</span>` + (opt.py || offline ? `<span class="tag ver">${offline ? "Run locally" : "Python"} ${esc(opt.py)} ${esc(opt.local || opt.lib)}</span>` : "");
    const state = done === 1 ? 'ok' : done === 0 ? 'miss' : '';
    if (k === 'm' || k === 'o') {
      const body = k === 'm' ? `<p class="tq-q">${md(q[1])}</p>` : `<p class="tq-q">What does this print?</p><pre class="tq-code">${pyhl(q[1])}</pre>`;
      return `<div class="card tq ${state}" data-i="${i}"><div class="tq-top"><b>Q${i + 1}</b>${badge}</div>${body}
        <div class="tq-opts">${q[2].map((o, j) => `<button data-o="${j}" class="${done !== undefined ? (j === q[3] ? 'right' : '') : ''}">${k === 'o' ? `<code>${esc(o)}</code>` : md(o)}</button>`).join('')}</div>
        <div class="tq-why" ${done === undefined ? 'hidden' : ''}>${md(q[4] || '')}</div></div>`;
    }
    if (k === 't') return `<div class="card tq ${state}" data-i="${i}"><div class="tq-top"><b>Q${i + 1}</b>${badge}</div><p class="tq-q">${md(q[1])}</p>
        <button class="btn" data-act="reveal">${done === undefined ? 'Think it through, then show the model answer' : 'Model answer'}</button>
        <div class="tq-ans" ${done === undefined ? 'hidden' : ''}>${q[2].split('\n').map(p => `<p>${md(p)}</p>`).join('')}
          <div class="tq-self">How did you do? <button class="btn" data-g="1">✓ I had it</button><button class="btn" data-g="0">✗ Missed parts</button></div></div></div>`;
    return `<div class="card tq tq-c ${state}" data-i="${i}"><div class="tq-top"><b>Q${i + 1}</b>${badge}<span class="tq-title">${esc(q[1])}</span></div><p class="tq-q">${md(q[2])}</p>
        <textarea class="tq-ed" spellcheck="false">${esc(q[3])}</textarea>
        <div class="tq-acts">${offline ? `<details><summary>Local tests</summary><pre>${esc(q[4])}</pre></details>` : '<button class="btn primary" data-act="run">▶ Run tests</button>'}<button class="btn" data-act="reset">Reset code</button><button class="btn" data-act="sol">Show solution</button><span class="note tq-stat"></span></div>
        <pre class="pyout tq-out" hidden></pre><pre class="tq-code tq-sol" hidden>${pyhl(q[5])}</pre></div>`;
  };

  const draw = () => {
    const sc = scoreOf(id, qs, st);
    view.innerHTML = `<div class="page wide test-page">
      <div class="crumb"><a href="#/test">Test yourself</a> / ${esc(L.m.t)}</div>
      <div class="tq-head"><div><h1 style="font-size:28px;margin:4px 0">${esc(L.t)}</h1><p class="note">${qs.length} questions: ${counts.m} multiple choice, ${counts.o} predict-the-output, ${counts.t} theory, ${counts.c} coding. <a href="#/${id}/1" style="color:var(--acc)">Open the lesson</a></p></div>
        <div class="tq-score"><b>${sc.right}</b><small>correct of ${sc.answered} answered · ${qs.length} total</small><div class="bar"><i style="width:${qs.length ? sc.answered / qs.length * 100 : 0}%"></i></div></div></div>
      <div class="chips tq-filter">${[['all', 'All'], ['m', 'Multiple choice'], ['o', 'Predict output'], ['t', 'Theory'], ['c', 'Coding'], ['miss', 'To review']].map(([f, t]) => `<a data-f="${f}" class="${f === filter ? 'on' : ''}">${t}</a>`).join('')}<span class="sep"></span><a data-f="reset">Reset answers</a></div>
      <div class="tq-list">${qs.map((q, i) => (filter === 'all' || q[0] === filter || (filter === 'miss' && st[id][i] === 0)) ? card(q, i) : '').join('') || '<p class="note">Nothing here yet.</p>'}</div>
      <div class="step-nav" style="margin-top:18px">${prev ? `<a class="btn" href="#/test/${prev[0]}">← ${esc(prev[1])}</a>` : '<span></span>'}${next ? `<a class="btn primary" href="#/test/${next[0]}">${esc(next[1])} →</a>` : `<a class="btn" href="#/test">All topics</a>`}</div></div>`;
    view.querySelectorAll('.tq-ed').forEach(ta => colorEditor(ta, { className: 'tq-editor' }));
  };
  const mark = (i, v) => { st[id][i] = v; save(st); };

  view.onclick = async e => {
    const f = e.target.closest('[data-f]');
    if (f) {
      if (f.dataset.f === 'reset') { if (confirm('Clear your answers for this lesson?')) { st[id] = {}; save(st); draw(); } return; }
      filter = f.dataset.f; sessionStorage.setItem('dunder:tfilter', filter); draw(); return;
    }
    const c = e.target.closest('.tq'); if (!c) return;
    const i = +c.dataset.i, q = qs[i];
    const opt = e.target.closest('[data-o]');
    if (opt && (q[0] === 'm' || q[0] === 'o')) {
      const j = +opt.dataset.o, ok = j === q[3];
      if (st[id][i] === undefined) mark(i, ok ? 1 : 0);
      c.querySelectorAll('[data-o]').forEach((b, k) => { b.classList.toggle('right', k === q[3]); b.classList.toggle('wrong', k === j && !ok); });
      c.querySelector('.tq-why').hidden = false;
      c.classList.toggle('ok', st[id][i] === 1); c.classList.toggle('miss', st[id][i] === 0);
      return;
    }
    const act = e.target.closest('[data-act]')?.dataset.act, g = e.target.closest('[data-g]');
    if (act === 'reveal') { c.querySelector('.tq-ans').hidden = false; return; }
    if (g) { mark(i, +g.dataset.g); c.classList.toggle('ok', +g.dataset.g === 1); c.classList.toggle('miss', +g.dataset.g === 0); return; }
    if (act === 'sol') { const s = c.querySelector('.tq-sol'); s.hidden = !s.hidden; return; }
    if (act === 'reset') { c.querySelector('.tq-ed').value = q[3]; return; }
    if (act === 'run') {
      const out = c.querySelector('.tq-out'), stat = c.querySelector('.tq-stat');
      stat.textContent = 'Running…'; out.hidden = false; out.textContent = '';
      const r = await run(c.querySelector('.tq-ed').value, q[4]);
      const ok = r.ok && r.test?.passed;
      out.innerHTML = (r.out ? esc(r.out) + '\n' : '') + (!r.ok ? `<span class="pyerr">${esc(r.error)}</span>` : ok ? '<span style="color:var(--good)">✓ All hidden tests passed.</span>' : `<span class="pyerr">✗ ${esc(r.test.error.split('\n').slice(-3).join('\n'))}</span>`);
      stat.textContent = ok ? 'passed' : 'not yet';
      if (ok || st[id][i] === undefined) mark(i, ok ? 1 : 0);
      c.classList.toggle('ok', ok); c.classList.toggle('miss', !ok);
    }
  };
  onStatus(() => {}); boot().catch(() => {});
  draw();
}

async function overview(view) {
  const st = load();
  const banks = await Promise.all(MODULES.map(bank));
  let total = 0, answered = 0, right = 0;
  const rows = MODULES.map((m, mi) => {
    const lis = m.ls.map(([id, t]) => {
      const qs = banks[mi][id] || [], sc = scoreOf(id, qs, st);
      total += sc.total; answered += sc.answered; right += sc.right;
      const pct = sc.answered ? Math.round(sc.right / sc.answered * 100) : null;
      return `<a class="tq-row" href="#/test/${id}"><span>${esc(t)}</span><small>${sc.total} questions</small><small>${sc.answered ? `${sc.answered} done · ${pct}%` : 'not started'}</small><span class="bar"><i style="width:${sc.total ? sc.answered / sc.total * 100 : 0}%"></i></span></a>`;
    }).join('');
    return `<div class="card tq-mod"><div class="hd"><span class="num">MODULE ${String(ALL.indexOf(m) + 1).padStart(2, '0')}</span><span class="badge" style="border-color:${m.c};color:${m.c}">${m.lv}</span></div><h3>${esc(m.t)}</h3>${lis}</div>`;
  }).join('');
  view.innerHTML = `<div class="page wide"><h1 style="font-size:30px">Test yourself</h1>
    <p class="note">${total} questions across every lesson: multiple choice, predict-the-output (every snippet is real Python, verified), open theory questions with model answers, and deep coding tasks graded by hidden tests right here in the browser. Your answers are saved on this device.</p>
    <div class="tq-sum"><div><b>${total}</b><small>questions</small></div><div><b>${answered}</b><small>answered</small></div><div><b>${answered ? Math.round(right / answered * 100) : 0}%</b><small>accuracy</small></div></div>
    <div class="tq-grid">${rows}</div></div>`;
}
