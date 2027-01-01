// Runs the Python of the guided projects on CPython. Prints only failures, then one line.
//   node tools/verify-projects.mjs [id …] [--python=3.14] [--lib=<python.exe with the packages>] [--print] [--fill] [--step N] [--jobs N]
// For every project: all `files` together compile, and its tests/ pass with pytest; every shown program with `out` and every terminal
// block (`run`) gives that output; every code task's solution passes its hidden tests and its starter fails them.
//   --fill  replaces each  out: '@OUT'  in js/projects/<id>.js by the real output (read the text around it again afterwards)
// Without --lib everything that needs packages is skipped and counted.
import { readFileSync, writeFileSync, mkdtempSync, mkdirSync, rmSync, realpathSync } from 'node:fs';
import { spawn, spawnSync } from 'node:child_process';
import { tmpdir, homedir } from 'node:os';
import { join, dirname, resolve } from 'node:path';
import { existsSync } from 'node:fs';
import { PROJECTS } from '../js/projects/index.js';
import { bundle, testsFile, PASS } from '../js/pybundle.js';
const args = process.argv.slice(2), val = k => args.find(a => a.startsWith(`--${k}=`))?.slice(k.length + 3), after = k => { const i = args.indexOf('--' + k); return i >= 0 ? +args[i + 1] : 0; };
const PRINT = args.includes('--print'), FILL = args.includes('--fill'), only = after('step'), JOBS = after('jobs') || 4, LIMIT = 90000;
const ids = args.filter((a, i) => !a.startsWith('--') && !['--step', '--jobs'].includes(args[i - 1]));
const TZ = `${homedir()}\\anaconda3\\share\\zoneinfo`; if (!process.env.PYTHONTZPATH && existsSync(TZ)) process.env.PYTHONTZPATH = TZ;
const ver = val('python') || '3.14', list = spawnSync('py', ['-0p'], { encoding: 'utf8' }).stdout || '';
const PY = [...list.matchAll(/-V:(\d+\.\d+)\s+\*?\s*(\S.*python\.exe)/g)].find(m => m[1] === ver)?.[2].trim(), LIB = val('lib') && resolve(val('lib'));
if (!PY) { console.log(`verify-projects: no Python ${ver}`); process.exit(1); }
const norm = s => String(s ?? '').replace(/\r/g, '').replace(/[ \t]+$/gm, '').trim();
let bad = 0, ran = 0, skipped = 0; const fail = (...a) => { bad++; console.log(...a); };
const env = { ...process.env, PYTHONUTF8: '1', PYTHONDONTWRITEBYTECODE: '1', PYTHONPATH: '', NO_COLOR: '1', TERM: 'dumb', COLUMNS: '78', PYTHONWARNINGS: '' };
const exec = (exe, argv, { cwd = tmpdir(), input = '', more = {} } = {}) => new Promise(res => {
  const p = spawn(exe, argv, { cwd, env: { ...env, ...more } }); let out = '', late = false;
  const t = setTimeout(() => { late = true; p.kill(); }, LIMIT);
  p.stdout.setEncoding('utf8'); p.stderr.setEncoding('utf8');
  p.stdout.on('data', d => out += d); p.stderr.on('data', d => out += d); p.stdin.on('error', () => {});
  p.on('close', code => { clearTimeout(t); res({ code: late ? 'timeout' : code, out }); }); p.stdin.end(input);
});
const program = (files, main, exe) => exec(exe, ['-'], { input: bundle(files, main) });
// a folder with the project in it, as the reader has it
async function folder(files, fn) {
  const root = realpathSync(mkdtempSync(join(tmpdir(), 'project-')));
  try { for (const [name, src] of Object.entries(files)) { const f = join(root, name); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, src); } return await fn(root); }
  finally { try { rmSync(root, { recursive: true, force: true, maxRetries: 5 }); } catch { /* still open on Windows */ } }
}
// what changes from run to run: durations, the folder, and the separator line that pytest fits to the width
const tidy = (s, root) => norm(s).replaceAll(root, '…').replace(/\bin \d+\.\d+s\b/g, 'in …s').replace(/^=+ (.*?) =+$/gm, '== $1 ==').replaceAll('\\', '/');
const split = s => [...s.matchAll(/"([^"]*)"|'([^']*)'|(\S+)/g)].map(m => m[1] ?? m[2] ?? m[3]);
// `spend …`, `pytest …` and `python …` start the interpreter with the packages; `A=1 cmd` sets a variable
async function terminal(c, P, exe) {
  return folder(c.given ? Object.fromEntries(c.given.map(n => [n, P.files[n]])) : P.files, async root => {
    for (const [n, src] of Object.entries(c.extra || {})) writeFileSync(join(root, n), src);
    const shown = [], more = { PYTHONPATH: join(root, 'src'), ...(P.env || {}), ...(c.env || {}) };
    for (const line of c.run) {
      const w = split(line), own = {}; while (/^[A-Z_]+=/.test(w[0])) { const i = w[0].indexOf('='); own[w[0].slice(0, i)] = w[0].slice(i + 1); w.shift(); }
      const argv = w[0] === 'python' ? w.slice(1) : ['-m', ...(P.commands?.[w[0]] ? [P.commands[w[0]]] : [w[0]]), ...w.slice(1)];
      const r = await exec(exe, argv, { cwd: root, more: { ...more, ...own } });
      if (r.code === 'timeout') throw Error('timeout: ' + line);
      shown.push(`$ ${line}\n${tidy(r.out, root)}`.trim());
      if (/No module named|Traceback \(most recent/.test(r.out) && !c.fails) throw Error(r.out.slice(-900));
    }
    return shown.join('\n');
  });
}
for (const id of ids.length ? ids : PROJECTS.filter(p => p.ready).map(p => p.id)) {
  const P = (await import(`../js/projects/${id}.js`)).default, jobs = [], fills = [];
  const files = names => (names || []).map(name => ({ name, src: P.files[name] }));
  const add = (c, where, fn) => { if (c.lib && !LIB) return void skipped++; jobs.push(async () => { try { ran++; await fn(c.lib ? LIB : PY); } catch (e) { fail(where, e.message); } }); };
  const settle = (c, i, where, got) => {
    if (PRINT) console.log(`--- ${where}\n${got}`);
    if (c.out === '@OUT' && FILL) return void fills.push([i, got]);
    if (norm(c.out) !== norm(got)) { const a = norm(c.out).split('\n'), b = norm(got).split('\n'), k = a.findIndex((l, j) => l !== b[j]); fail(where, `OUTPUT differs at line ${(k < 0 ? a.length : k) + 1}\n  text: ${a[k]}\n  real: ${b[k < 0 ? a.length : k]}`); }
  };
  if (P.files && !only) add({ lib: P.lib }, `${id} files`, async exe => folder(P.files, async root => {
    const c = await exec(exe, ['-c', 'import pathlib\nfor f in pathlib.Path(".").rglob("*.py"): compile(f.read_text("utf-8"), str(f), "exec")'], { cwd: root });
    if (c.code) fail(`${id} project files do not compile:\n` + c.out.slice(-600));
    const t = await exec(exe, ['-m', 'pytest', '-q', '-p', 'no:cacheprovider'], { cwd: root, more: { PYTHONPATH: join(root, 'src'), ...(P.env || {}) } });
    if (t.code) fail(`${id} pytest (${t.code}):\n` + t.out.slice(-3500)); else console.log(`${id}: pytest: ${norm(t.out).split('\n').at(-1)}`);
  }));
  P.steps.forEach((s, i) => {
    if (only && i + 1 !== only) return;
    const c = s.code, where = `${id} step ${i + 1}`;
    if (c?.run) add({ lib: c.lib || P.lib }, where, async exe => settle(c, i, where, await terminal(c, P, exe)));
    else if (c && c.out !== undefined && !c.norun) add(c, where, async exe => { const r = await program([...files(c.given), { name: 'demo.py', src: c.file ? P.files[c.file] : c.src }], 'demo.py', exe); if (/No module named|SyntaxError/.test(r.out)) return fail(where, r.out.slice(-500)); settle(c, i, where, norm(r.out)); });
    const T = s.task; if (T?.k !== 'code') return;
    const k = T.code, go = (src, exe) => program([...files(k.given).filter(f => f.name !== k.at), { name: k.at, src }, testsFile(k.tests)], 'check_task.py', exe);
    add(k, where, async exe => { const r = await go(k.solution, exe); if (!PASS.test(r.out)) fail(where, 'solution FAILS:', r.out.slice(-900)); else if (PRINT) console.log(`--- ${where}: ${PASS.exec(r.out)[0]}`); });
    add(k, where, async exe => { const r = await go(k.starter, exe); if (PASS.test(r.out)) fail(where, 'starter already passes the tests'); else if (/SyntaxError|IndentationError|No module named/.test(r.out)) fail(where, 'starter:', r.out.slice(-400)); else if (PRINT) console.log(`--- ${where} starter: ${norm(r.out)}`); });
  });
  await Promise.all(Array.from({ length: JOBS }, async () => { while (jobs.length) await jobs.shift()(); }));
  if (fills.length) {
    const f = new URL(`../js/projects/${id}.js`, import.meta.url), src = readFileSync(f, 'utf8'), open = P.steps.map((s, i) => s.code?.out === '@OUT' ? i : -1).filter(i => i >= 0), by = new Map(fills);
    let k = 0; const next = src.replace(/out: '@OUT'/g, m => { const i = open[k++]; return by.has(i) ? 'out: ' + JSON.stringify(by.get(i)) : m; });
    if (k !== open.length) fail(`${id}: ${k} placeholders in the file, ${open.length} in the steps; nothing written`); else { writeFileSync(f, next); console.log(`${id}: filled ${fills.length} outputs`); }
  }
}
console.log(`verify-projects: ${ran} programs on Python ${ver}, ${skipped} skipped, ${bad} problems`);
process.exitCode = bad ? 1 : 0;
