// Browser-side verifier for the Test Yourself banks (run from the course page on the local server):
//   const v = await import('/tools/verify-tests.js'); v.start(['m01', 'm02']);  then read window.__vt
// Checks: every 'o' snippet prints exactly its marked option; every 'c' starter fails and solution passes.
// Each run has a time limit; a hung snippet is reported and the Python worker is restarted.
import { needsLocal } from '/js/pyrun.js';
const LIMIT_MS = 20000;
async function worker() {
  const w = new Worker('/js/pyworker.js', { type: 'module' }); let seq = 0; const pend = new Map();
  await new Promise((resolve, reject) => {
    const fail = reason => { w.terminate(); reject(new Error(reason)); };
    const timer = setTimeout(() => fail('Python startup timed out'), 90000);
    w.onerror = e => { clearTimeout(timer); fail(e.message); };
    w.onmessage = ({ data }) => {
      if (data.type === 'ready') {
        clearTimeout(timer);
        window.__vt.version = data.version;
        resolve();
      } else if (data.type === 'fatal') {
        clearTimeout(timer);
        fail(data.error);
      } else if (data.type === 'done') {
        pend.get(data.id)?.(data);
        pend.delete(data.id);
      }
    };
  });
  return {
    send: m => new Promise(r => {
      const id = ++seq; pend.set(id, r); w.postMessage({ id, ...m });
      setTimeout(() => { if (pend.has(id)) { pend.delete(id); r({ ok: false, timeout: true, error: 'TIMEOUT after ' + LIMIT_MS + ' ms' }); } }, LIMIT_MS);
    }),
    close: () => w.terminate(),
  };
}
const norm = s => String(s ?? '').replace(/\s+$/gm, '').trim();
export function start(files) {
  window.__vt = { status: 'running', checked: 0, problems: [] };
  (async () => {
    let W;
    const run = async msg => { const r = await W.send(msg); if (r.timeout) { W.close(); W = await worker(); } return r; };
    for (const f of files) {
      W?.close();
      window.__vt.file = f;
      W = await worker();
      const bank = (await import(`/js/tests/${f}.js?t=${Date.now()}`)).default;
      for (const [id, qs] of Object.entries(bank)) {
        for (const [i, q] of qs.entries()) {
          if (needsLocal((q[0] === 'o' ? q[5] : q[6]) || {})) continue; // newer Python, threads, packages: checked by verify-python.mjs
          const where = `${id} Q${i + 1}`;
          if (q[0] === 'o') {
            const r = await run({ code: q[1] });
            const got = norm(r.ok ? r.out : (r.out ? r.out + '\n' : '') + String(r.error).split('\n').pop());
            window.__vt.checked++;
            if (got !== norm(q[2][q[3]])) {
              const other = q[2].findIndex(o => norm(o) === got);
              window.__vt.problems.push(`${where}: expected option ${q[3]} ${JSON.stringify(q[2][q[3]])} but printed ${JSON.stringify(got.slice(0, 160))}${other >= 0 ? ' (= option ' + other + ')' : ''}`);
            }
          } else if (q[0] === 'c') {
            const s = await run({ code: q[3], tests: q[4] });
            const g = await run({ code: q[5], tests: q[4] });
            window.__vt.checked++;
            if (s.ok && s.test?.passed) window.__vt.problems.push(`${where} (${q[1]}): starter PASSES`);
            if (!(g.ok && g.test?.passed)) window.__vt.problems.push(`${where} (${q[1]}): solution FAILS ${String(g.error || g.test?.error || '').slice(-200)}`);
          }
        }
      }
    }
    W.close();
    window.__vt.status = 'done';
  })().catch(e => { window.__vt.status = 'error ' + e; });
  return 'started';
}
// The same for the programs shown in the lessons (code and codes): start them with codes(['m32']), then read window.__vc
export async function codes(files) {
  window.__vt ??= {}; window.__vc = { status: 'running', checked: 0, problems: [] };
  let W = await worker();
  for (const f of files) {
    const L = (await import(`/js/lessons/${f}.js?t=${Date.now()}`)).default;
    for (const [id, l] of Object.entries(L)) for (const [i, c] of [l.code, ...(l.codes || [])].entries()) {
      if (!c || !/^(PYTHON)?$/i.test(c.title || '') || c.norun || needsLocal(c)) continue;
      const r = await W.send({ code: c.src }); window.__vc.checked++;
      if (r.timeout) { W.close(); W = await worker(); }
      if (!r.ok) window.__vc.problems.push(`${id} code#${i + 1}: ${String(r.error).slice(-200)}`);
      else if (c.out !== undefined && norm(c.out) !== norm(r.out)) window.__vc.problems.push(`${id} code#${i + 1} prints ${JSON.stringify(norm(r.out).slice(0, 300))} instead of ${JSON.stringify(norm(c.out).slice(0, 300))}`);
    }
  }
  W.close(); window.__vc.status = 'done';
}
