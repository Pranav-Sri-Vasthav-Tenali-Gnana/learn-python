// Python playground: an editor backed by a Pyodide worker, examples, and auto-tested exercises.
import { EXAMPLES, EXERCISES } from './exercises.js';
import { boot, run, stop, onStatus } from './pyrun.js';
import { colorEditor } from './editor.js';
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const md = s => esc(s).replace(/`(.+?)`/g, '<code>$1</code>').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
const KEY = 'dunder:ex';
const solved = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; } };
const markSolved = id => { const s = solved(); s[id] = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* ignore */ } };

export function renderPlayground(view) {
  view.innerHTML = `<div class="page wide"><h1 style="font-size:30px">Playground</h1>
    <p class="note">Real CPython 3.12 in your browser (Pyodide, WebAssembly). Code runs in a background worker: <b>Stop</b> kills runaway loops. For async code write <code>await main()</code> at the top level instead of <code>asyncio.run(main())</code>. New here? Read <a href="#/cheatsheets/guide-playground" style="color:var(--acc)">How to use the Playground</a>.</p>
    <div class="tool three"><div class="card ctl">
      <label>EXAMPLES</label><div id="ex" style="display:flex;flex-wrap:wrap;gap:6px">${EXAMPLES.map(([t], i) => `<button class="btn" data-i="${i}">${esc(t)}</button>`).join('')}</div>
      <label>STATUS</label><div id="status" class="note">Loading Python (≈10 MB, cached after the first visit)…</div></div>
    <div class="card out">
      <textarea id="code" class="sqlbox" rows="18" spellcheck="false" aria-label="Python code"></textarea>
      <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><button class="btn primary" id="run">Run ▶</button><button class="btn" id="stop">■ Stop</button><button class="btn" id="viz">👁 Visualize</button><span class="note">Ctrl/⌘ + Enter · Tab indents</span><span class="note" id="stat" style="margin-left:auto"></span></div>
      <pre id="out" class="pyout">Output appears here.</pre></div>
    <div class="card side-panel" id="tasks"></div></div></div>`;
  const $ = s => view.querySelector(s);
  const code = $('#code'), status = t => { const el = view.querySelector('#status'); if (el) el.textContent = t; };
  onStatus(status); boot().catch(() => {});
  colorEditor(code, { className: 'pg-ed' });
  code.value = sessionStorage.getItem('dunder:py') || sessionStorage.getItem('dunder:code') || EXAMPLES[0][1];
  sessionStorage.removeItem('dunder:py');
  let busy = false;
  const show = (r, extra = '') => {
    const parts = [];
    if (r.out) parts.push(esc(r.out));
    if (!r.ok) parts.push(`<span class="pyerr">${esc(r.error)}</span>`);
    $('#out').innerHTML = (parts.join('\n') || '<span class="note">(no output)</span>') + extra;
    $('#stat').textContent = `${r.ok ? 'finished' : 'error'} · ${r.ms.toFixed(0)} ms`;
  };
  const exec = async (tests) => {
    if (busy) return null;
    busy = true; sessionStorage.setItem('dunder:code', code.value);
    $('#stat').textContent = 'running…'; $('#run').disabled = true;
    try { const r = await run(code.value, tests); show(r); return r; }
    catch (e) { $('#out').textContent = String(e); return null; }
    finally { busy = false; const b = view.querySelector('#run'); if (b) b.disabled = false; }
  };
  $('#run').onclick = () => exec();
  $('#viz').onclick = () => { sessionStorage.setItem('dunder:viz', code.value); location.hash = '#/visualize'; };
  $('#stop').onclick = () => { busy = false; $('#run').disabled = false; stop(); };
  code.onkeydown = e => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); exec(); }
    if (e.key === 'Tab') { e.preventDefault(); const a = code.selectionStart, b = code.selectionEnd; code.setRangeText('    ', a, b, 'end'); }
  };
  $('#ex').onclick = e => { const b = e.target.closest('button'); if (b) { code.value = EXAMPLES[+b.dataset.i][1]; exec(); } };

  /* exercises */
  let cur = Math.max(0, EXERCISES.findIndex(t => t.id === sessionStorage.getItem('dunder:exid')));
  const levels = [...new Set(EXERCISES.map(t => t.lv))];
  const draw = (msg = '') => {
    const t = EXERCISES[cur], s = solved(), n = EXERCISES.filter(x => s[x.id]).length;
    sessionStorage.setItem('dunder:exid', t.id);
    $('#tasks').innerHTML = `<div class="tp-head"><h3>EXERCISES</h3><span class="note">${n} / ${EXERCISES.length} done</span></div>
      <div class="bar"><i style="width:${n / EXERCISES.length * 100}%"></i></div>
      <div class="task"><div class="task-top"><span class="lvchip">${esc(t.lv)}</span><span class="note">${cur + 1} of ${EXERCISES.length}</span>${s[t.id] ? '<span class="donechip">✓ done</span>' : ''}</div>
        <h4>${esc(t.t)}</h4><p>${md(t.goal)}</p>
        <div class="trylist"><small>TRY THIS</small><ol>${t.tryit.map(x => `<li>${md(x)}</li>`).join('')}</ol></div>
        <div class="task-acts"><button class="btn" id="tLoad">Load starter</button><button class="btn primary" id="tCheck">Check</button><button class="btn" id="tSol">Show solution</button></div>
        <div id="tMsg">${msg}</div><pre class="solution" id="tSolBox" hidden>${esc(t.sol)}</pre>
        <p class="note" style="margin:6px 0 0">Lesson: <a href="#/${t.lesson}/1" style="color:var(--acc)">${esc(t.lesson.replace(/-/g, ' '))}</a></p>
        <div class="task-nav"><button class="btn" id="tPrev" ${cur ? '' : 'disabled'}>← Prev</button><button class="btn" id="tNext" ${cur < EXERCISES.length - 1 ? '' : 'disabled'}>Next →</button></div></div>
      <div class="tlist">${levels.map(lv => `<small>${esc(lv.toUpperCase())}</small>${EXERCISES.map((x, i) => x.lv !== lv ? '' : `<button class="${i === cur ? 'on' : ''} ${s[x.id] ? 'ok' : ''}" data-ti="${i}"><i>${s[x.id] ? '✓' : i + 1}</i>${esc(x.t)}</button>`).join('')}`).join('')}</div>`;
    $('#tLoad').onclick = () => { code.value = t.start; code.focus(); };
    $('#tPrev').onclick = () => { cur--; draw(); };
    $('#tNext').onclick = () => { cur++; draw(); };
    $('#tSol').onclick = () => { const b = $('#tSolBox'); b.hidden = !b.hidden; $('#tSol').textContent = b.hidden ? 'Show solution' : 'Hide solution'; };
    $('#tasks').querySelector('.tlist').onclick = e => { const b = e.target.closest('[data-ti]'); if (b) { cur = +b.dataset.ti; draw(); } };
    $('#tCheck').onclick = async () => {
      $('#tMsg').innerHTML = '<p class="note">Running tests…</p>';
      const r = await exec(t.tests);
      if (!r) return;
      const ok = r.ok && r.test?.passed;
      if (ok) markSolved(t.id);
      const why = !r.ok ? 'Your code raised an error before the tests ran (see the output).' : ok ? 'All tests passed.' : r.test.error.split('\n').slice(-3).join(' ');
      draw(`<div class="callout ${ok ? 'tip' : 'warn'}"><span class="ci">${ok ? '✓' : '!'}</span><div><small>${ok ? 'PASSED' : 'NOT YET'}</small>${esc(why)}</div></div>`);
    };
  };
  draw();
}
