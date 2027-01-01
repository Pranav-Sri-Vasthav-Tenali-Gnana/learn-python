// Authoring helper: plain text files -> lessons, banks and scenes. Run from the repo root.
//   node tools/author.mjs lesson <module> <file.txt>     text format: see drafts/*.txt or the comment below; runs the programs with py -3.14 and stores their output
//   node tools/author.mjs bank   <module> <file.txt>     45 questions
//   node tools/author.mjs scenes <module> <file.js> <lesson-id> name1,…,name13      one play() constant per step, in step order
// All three replace an earlier version of the same lesson, so run them again after every change.
//
// Lesson text:  #META {json: id, min, learn[], boxes[[key, label, icon, sub]…]}
//   #STEP TAG | short name | title question | box key (!key = red) | version (optional, “Python 3.12”)
//   two paragraph lines, then  K: key point  or  W: warning,  M: input | operation | result,  N: code note,  T: table | row (first row = head),  H: rest:contract-testing | sql:indexes (links to other courses)
//   #CODE name.py [3.15] [local: why]   program      #QUIZ [json]      #CHEAT  one line each
// Bank text:  %bank <id>, then blocks  =m  =o [3.15]  (question or code, four lines “- wrong” / “* right”, “! why”),  =t (question, “! answer” ≥ 200 characters),
//   =c Title  (goal, starter, tests, solution, separated by lines with ---)
// Async programs end with `await main()` (top level), never asyncio.run: the browser has a running loop.
// `lib: AnyIO 4` in the same places: needs a package; set LIBPY to a python.exe that has it. `norun` after #CODE: shown only.
// `local: why` (needs subprocess, threads, a terminal: not in the browser) also works after =o, =o 3.15 and at the end of a =c title.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { spawnSync } from 'node:child_process';
const [cmd, mod, file, sid, names] = process.argv.slice(2), rd = f => fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n');
const J = JSON.stringify, tl = s => '`' + s.replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${') + '`';
// '3.15 local: starts a process' -> ['', { py, local }]; for a title the text before `local:` stays
const opts = h => { const lib = h.match(/\blib:\s*(.*)$/); if (lib) return [h.slice(0, lib.index).trim(), { lib: lib[1].trim() }]; const [a, w] = h.split(/\s*\blocal:\s*/), py = a.match(/^\d\.\d+$/)?.[0]; return [py ? '' : a.trim(), { ...(py ? { py } : {}), ...(w ? { local: w.trim() } : {}) }]; };
// runs a file with top-level await, as the playground does
const AWAIT = 'import ast, asyncio, inspect, sys; r = eval(compile(open(sys.argv[1], encoding="utf8").read(), "main.py", "exec", ast.PyCF_ALLOW_TOP_LEVEL_AWAIT), {"__name__": "__main__"}); inspect.iscoroutine(r) and asyncio.run(r)';
const tail = o => Object.keys(o).length ? ', ' + J(o) : '';
const url = f => 'file:///' + path.resolve(f).replace(/\\/g, '/') + '?' + Date.now();
// put `'id': …,` into a file `export default { … };`, replacing an old entry
const put = (F, id, body, head = '') => {
  let m = fs.existsSync(F) ? rd(F) : head + 'export default {\n};\n';
  const mark = `/* == ${id} == */`, end = `/* == end ${id} == */`, a = m.indexOf(mark);
  if (a >= 0) m = m.slice(0, a) + m.slice(m.indexOf(end) + end.length).replace(/^\n/, '');
  else if (m.includes(`'${id}': `)) throw id + ' is already there without marks: edit it by hand';
  const z = m.lastIndexOf('};'); fs.writeFileSync(F, m.slice(0, z) + `${mark}\n'${id}': ${body},\n${end}\n};\n`);
};
if (cmd === 'bank') {
  const T = rd(file), id = T.match(/%bank (\S+)/)[1], out = [];
  for (const b of T.split(/^=(?=[motc]\b)/m).slice(1)) {
    const k = b[0], nl = b.indexOf('\n'), head = b.slice(1, nl).trim(), L = b.slice(nl + 1).trimEnd().split('\n');
    if (k === 'm' || k === 'o') {
      const i = L.findIndex(x => /^[-*] /.test(x)), q = L.slice(0, i).join('\n').trimEnd(), o = L.slice(i).filter(x => /^[-*] /.test(x)), w = L.find(x => x.startsWith('! '));
      if (o.length !== 4 || !w || o.filter(x => x[0] === '*').length !== 1) throw 'bad question: ' + q;
      out.push(`  [${J(k)}, ${k === 'o' ? tl(q) : J(q)}, ${J(o.map(x => x.slice(2)))}, ${o.findIndex(x => x[0] === '*')}, ${J(w.slice(2))}${tail(opts(head)[1])}],`);
    } else if (k === 't') { const i = L.findIndex(x => x.startsWith('! ')); if (i < 1) throw 't ' + L[0]; const a = L[i].slice(2); if (a.length < 200) console.log('short answer:', L[0], a.length); out.push(`  ["t", ${J(L[0])}, ${J(a)}],`); }
    else { const p = L.join('\n').split(/^---$\n?/m).map(x => x.trimEnd()); if (p.length !== 4) throw 'c ' + head; const [t, o] = opts(head); out.push(`  ["c", ${J(t)}, ${J(p[0])}, ${tl(p[1])}, ${tl(p[2])}, ${tl(p[3])}${tail(o)}],`); }
  }
  put(`js/tests/${mod}.js`, id, `[\n${out.join('\n')}\n]`); console.log(id, 'questions', out.length);
} else if (cmd === 'lesson') {
  const S = rd(file).split(/^#(?=(?:META|STEP|CODE|QUIZ|CHEAT)\b)/m).slice(1), M = JSON.parse(S[0].slice(4)), steps = [], codes = []; let quiz, cheat;
  for (const s of S.slice(1)) {
    const nl = s.indexOf('\n'), h = s.slice(0, nl), b = s.slice(nl + 1).trimEnd();
    if (h.startsWith('STEP')) {
      const [tag, n, title, bx, v] = h.slice(5).split(' | ').map(x => x.trim()), L = b.split('\n').filter(Boolean), g = k => L.find(x => x.startsWith(k + ': '))?.slice(3);
      const p = L.filter(x => !/^[KWMNTH]: /.test(x)), bad = bx[0] === '!', key = bx.replace('!', ''), m = g('M').split(' | '), c = g('K') ? ['key', g('K')] : ['warn', g('W')], t = L.filter(x => x.startsWith('T: ')).map(x => x.slice(3).split(' | '));
      if (p.length !== 2 || m.length !== 3) throw `${n}: ${p.length} paragraphs, ${m.length} state boxes`;
      p.forEach((x, i) => { const w = x.split(/\s+/).length; if (w < 55 || w > 112) console.log('words:', n, i + 1, w); });
      steps.push(`    { tag: ${J(tag)}, n: ${J(n)}, h: ${J(title)}, ${v ? `v: ${J(v)}, ` : ''}\n      p: [${J(p[0])},\n          ${J(p[1])}],\n      c: ${J(c)}, ${bad ? 'bad' : 'on'}: ${J([key])}, o: ${J({ mem: { l: n, c: m, hl: [2] } })},\n      f: ${J([[key, 'mem', bad ? 'bad' : 'good', m[1]]])}, note: ${J(g('N'))}, m: ${J(m)}${t.length ? `,\n      table: ${J(t)}` : ''}${g('H') ? `, hub: ${J(g('H').split(' | ').map(x => x.split(':')))}` : ''} },`);
    } else if (h.startsWith('CODE')) {
      const [, name, more] = h.slice(5).trim().match(/^(\S+)\s*(.*)$/), norun = more.trim() === "norun", { py, local, lib } = opts(more)[1], f = path.join(os.tmpdir(), `_author_run_${process.pid}.py`); fs.writeFileSync(f, b);
      if (norun) { codes.push(`{ title: 'PYTHON', name: ${J(name)}, norun: true, src: ${tl(b)} }`); continue; }
      const r = spawnSync(lib ? process.env.LIBPY : 'py', [...(lib ? [] : ['-' + (py || '3.14')]), '-X', 'utf8', ...(/^await /m.test(b) ? ['-c', AWAIT] : []), f], { encoding: 'utf8' }); if (r.status) console.log(name, 'EXIT', r.status, r.stderr); else if (r.stderr) console.log(name, 'STDERR', r.stderr);
      const o = r.stdout.replace(/\r\n/g, '\n'); console.log(`--- ${name}, ${b.split('\n').length} lines\n${o}`); codes.push(`{ title: 'PYTHON', name: ${J(name)}, ${py ? `py: ${J(py)}, ` : ''}${local ? `local: ${J(local)}, ` : ''}${lib ? `lib: ${J(lib)}, ` : ''}src: ${tl(b)}, out: ${tl(o)} }`);
    } else if (h.startsWith('QUIZ')) quiz = JSON.parse(b); else cheat = b.split('\n');
  }
  put(`js/lessons/${mod}.js`, M.id, `lesson({\n  min: ${M.min || 30},\n  learn: ${J(M.learn)},\n  met: ["Input", "Operation", "Result"],\n  boxes: ${J(M.boxes)},\n  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},\n  steps: [\n${steps.join('\n')}\n  ],\n  code: ${codes[0]},\n  codes: [${codes.slice(1).join(', ')}],\n  quiz: ${J(quiz)},\n  cheat: ${J(cheat)},\n})`, `import { lesson } from '../mk.js';\n\n`);
  console.log(M.id, 'steps', steps.length);
} else if (cmd === 'scenes') {
  const F = `js/plays/${mod.replace(/^m15[a-d]$/, 'm15')}.js`, L = (await import(url(`js/lessons/${mod}.js`))).default[sid], v = names.split(',');
  if (v.length !== L.steps.length) throw `${v.length} scenes for ${L.steps.length} steps`;
  let m = fs.existsSync(F) ? rd(F) : `// Hand-made scenes for ${mod}: one play() per step. See js/plays/lib.js.\nimport { play, cell, box, inn, say, bars, bits, obj, choose, results, rows, lanes, seq, net, pipe, pairs, stairs, grow, GREEN, GREY, AMB, VIO, RED, S, BAD } from './lib.js';\n\nconst name = (r, id, x, y, w = 110) => cell(r, id, id, x, y, w, 'acc2', 40);\nconst line = (r, p, v, x, y, { w = 60, gap = 10, s = '' } = {}) => { v.forEach((c, i) => cell(r, p + i, c, x + i * (w + gap), y, w, s)); };\n\nexport default {\n};\n`;
  const a = m.indexOf(`/* ---------- ${sid} `); if (a >= 0) { const rest = m.slice(a + 10); m = m.slice(0, a) + rest.slice(rest.search(/\/\* ---------- |export default \{/)); }
  const s = rd(file).trim(); m = m.replace('export default {', () => (s.startsWith('/* ---------- ' + sid) ? '' : `/* ---------- ${sid} ---------- */\n`) + s + '\n\nexport default {');
  const row = `  '${sid}': { ${L.steps.map((x, i) => `${J(x.n)}: ${v[i]}`).join(', ')} },\n`, old = new RegExp(`^  '${sid}': \\{.*\\n`, 'm');
  fs.writeFileSync(F, old.test(m) ? m.replace(old, () => row) : m.slice(0, m.lastIndexOf('};')) + row + '};\n'); console.log(sid, 'scenes', v.length);
} else console.log('usage: see the comment in tools/author.mjs');
