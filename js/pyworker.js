// Runs Python (CPython 3.14 compiled to WebAssembly by Pyodide) off the main thread, so the page stays
// responsive and the playground can terminate this worker to stop runaway code.
const cdn = 'https://cdn.jsdelivr.net/pyodide/v314.0.8/full/';
import './vizpy.js';   // defines self.VIZ_PY, the tracer used by the visualizer
const ready = import(cdn + 'pyodide.mjs').then(({ loadPyodide }) => loadPyodide({ indexURL: cdn })).then(async py => { await py.runPythonAsync(self.VIZ_PY); return py; });
ready.then(py => postMessage({ type: 'ready', version: py.runPython('import sys; sys.version.split()[0]') }))
  .catch(e => postMessage({ type: 'fatal', error: String(e) }));

// Keep only the user's frames in tracebacks (drop Pyodide's internal ones).
const clean = msg => {
  const lines = String(msg).split('\n'), out = [];
  for (let i = 0; i < lines.length; i++) {
    if (/File "\/lib\/python3\d+\.zip|_pyodide|File "\/lib\/python/.test(lines[i])) { if (lines[i + 1] && /^\s{4}/.test(lines[i + 1])) i++; continue; }
    out.push(lines[i]);
  }
  return out.join('\n').replace(/\n{3,}/g, '\n\n').trim();
};

self.onmessage = async e => {
  const { id, code, tests, kind } = e.data;
  const py = await ready;
  if (kind === 'trace') {
    const t0 = performance.now();
    try { return postMessage({ id, type: 'done', ok: true, trace: py.globals.get('__viz_run')(code), ms: performance.now() - t0 }); }
    catch (err) { return postMessage({ id, type: 'done', ok: false, error: clean(err.message), ms: performance.now() - t0 }); }
  }
  const out = [];
  py.setStdout({ batched: s => out.push(s) });
  py.setStderr({ batched: s => out.push(s) });
  const ns = py.runPython('dict()');
  ns.set('__name__', '__main__');
  const t0 = performance.now();
  try {
    await py.loadPackagesFromImports(code);
    await py.runPythonAsync(code, { globals: ns, filename: '<playground>' });
  } catch (err) {
    ns.destroy();
    return postMessage({ id, type: 'done', ok: false, out: out.join('\n'), error: clean(err.message), ms: performance.now() - t0 });
  }
  let test = null;
  if (tests) {
    try { await py.runPythonAsync(tests, { globals: ns, filename: '<tests>' }); test = { passed: true }; }
    catch (err) { test = { passed: false, error: clean(err.message) }; }
  }
  ns.destroy();
  postMessage({ id, type: 'done', ok: true, out: out.join('\n'), test, ms: performance.now() - t0 });
};
