// Runs every piece of Python in lessons and banks on a real CPython and compares it with what the course claims.
//   node tools/verify-python.mjs [ids...] [--print] [--python=3.14]     (no ids = every READY module; --print shows lesson outputs)
// Lesson blocks: run, output must equal `out`. `o`: prints exactly the marked option (or ends in that error).
// `c`: the starter fails the tests, the solution passes. Skipped: `norun`, `lib` packages that are not installed, missing versions.
// --lib=C:\\…\\python.exe: also run the blocks and questions with `lib`, on an interpreter that has the packages.
// Interpreter: the newest one installed; a block or question with py: '3.14' needs at least that version.
import { MODULES, files, READY } from '../js/course.js';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { cpus, tmpdir, homedir } from 'node:os';
import { existsSync } from 'node:fs';
const args = process.argv.slice(2), want = args.filter(a => !a.startsWith('--')), show = args.includes('--print');
const RUN = fileURLToPath(new URL('./pyrun_one.py', import.meta.url)), LIMIT = 20000, JOBS = Math.max(2, Math.min(6, cpus().length - 2));
// Windows has no time zone files: use the ones of Anaconda if they are there (otherwise zoneinfo needs the tzdata package).
const TZ = process.env.PYTHONTZPATH || `${homedir()}\\anaconda3\\share\\zoneinfo`; if (existsSync(TZ)) process.env.PYTHONTZPATH = TZ;
const list = spawnSync('py', ['-0p'], { encoding: 'utf8' }).stdout || '';
const requested = args.find(a => a.startsWith('--python='))?.slice(9);
const pys = [...list.matchAll(/-V:(\d+)\.(\d+)\s+\*?\s*(\S.*python\.exe)/g)].filter(m => !requested || requested === m[1] + '.' + m[2]).map(m => ({ v: +m[1] * 100 + +m[2], exe: m[3].trim() })).sort((a, b) => b.v - a.v);
if (!pys.length) { console.log('verify-python: no matching Python found by `py -0p`'); process.exit(1); }
const num = s => { const [a, b] = String(s).split('.'); return +a * 100 + +b; };
const norm = s => String(s ?? '').replace(/\r/g, '').replace(/[ \t]+$/gm, '').trim();
const run = (job, exe) => new Promise(res => {
  const p = spawn(exe, ['-X', 'utf8', RUN], { cwd: tmpdir(), env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' } });
  let out = '', err = '', late = false; const t = setTimeout(() => { late = true; p.kill(); }, LIMIT);
  p.stdout.on('data', d => out += d); p.stderr.on('data', d => err += d); p.stdin.on('error', () => {});
  p.on('close', code => { clearTimeout(t); res({ code: late ? 'timeout' : code, out, err }); });
  p.stdin.end(JSON.stringify(job));
});
let bad = 0, ran = 0, skipped = 0; const tasks = [];
const P = (...a) => { bad++; console.log(...a); };
const LIB = args.find(a => a.startsWith('--lib='))?.slice(6);
const add = (opt, fn) => { if (opt?.lib && LIB && !opt.norun) return void tasks.push(() => fn(LIB)); const need = opt?.py ? num(opt.py) : 0, py = pys[0].v >= need ? pys[0] : null; if (!py || opt?.norun || opt?.lib) skipped++; else tasks.push(() => fn(py.exe)); };
for (const m of MODULES) {
  const whole = want.length ? want.includes(m.id) : READY.has(m.id);
  if (!whole && !m.ls.some(l => want.includes(l[0]))) continue;
  const L = {}, T = {};
  for (const f of files(m)) for (const [dir, to] of [['lessons', L], ['tests', T]]) try { Object.assign(to, (await import(`../js/${dir}/${f}.js`)).default); } catch (e) { if (e.code !== 'ERR_MODULE_NOT_FOUND') P(f, 'LOAD ERROR', e.message); }
  for (const [id] of m.ls) {
    if (!whole && !want.includes(id)) continue;
    [L[id]?.code, ...(L[id]?.codes || [])].forEach((c, k) => c && /^(PYTHON)?$/i.test(c.title || '') && add(c, async exe => {
      const r = await run({ code: c.src }, exe), got = norm(r.out); ran++;
      if (show) console.log(`--- ${id} code#${k + 1}\n${got}`);
      if (r.code) P(`${id} code#${k + 1} fails (${r.code}): ${norm(r.err).slice(-200)}`);
      else if (c.out !== undefined && norm(c.out) !== got) P(`${id} code#${k + 1} prints something else than \`out\`: ${JSON.stringify(got.slice(0, 200))}`);
    }));
    (T[id] || []).forEach((q, i) => {
      const at = `${id} Q${i + 1}`;
      if (q[0] === 'o') add(q[5], async exe => {
        const r = await run({ code: q[1] }, exe), got = norm(r.out + (r.code ? '\n' + r.err : '')); ran++;
        if (got !== norm(q[2][q[3]])) P(`${at}: marked ${JSON.stringify(q[2][q[3]])}, printed ${JSON.stringify(got.slice(0, 160))}${r.code === 'timeout' ? ' TIMEOUT' : ''}`);
      });
      if (q[0] === 'c') add(q[6], async exe => {
        const [s, g] = [await run({ code: q[3], tests: q[4] }, exe), await run({ code: q[5], tests: q[4] }, exe)]; ran += 2;
        if (s.code === 0) P(`${at} (${q[1]}): starter PASSES`);
        if (g.code !== 0) P(`${at} (${q[1]}): solution FAILS ${norm(g.err).slice(-200)}`);
      });
    });
  }
}
await Promise.all(Array.from({ length: JOBS }, async () => { while (tasks.length) await tasks.shift()(); }));
console.log(`verify-python: ${ran} programs run on Python ${Math.floor(pys[0].v / 100)}.${pys[0].v % 100}, ${skipped} skipped, ${bad} problems`);
process.exitCode = bad ? 1 : 0;
