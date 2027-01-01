// Short notation for hand-made scenes: a picture as rows of parts, then beats with what happens in each.
//   sc(`a Java /v || b $stock=5 || c database /g
//       r 1|Ana|Bern`, [['Caption.', 'a>c insert, b=4:g, L0']], 'code line\ncode line')
// Parts (split by ||, first word is the id): text · $label=value · #plain text · %Title;key=value;… · >Title:lines:width · x|y|z (table row, ids r0, r1 …) · text~300 (width) · _ (gap)
// "-" as a row is extra space; "box b Title /g : a c" draws an area round a … c. A part named in +id first appears there; so does the target of a>>b.
// Ops (split by ", "): a>b label · a>b! label (red) · a>>b (b appears) · a~b label · a~b! (lines) · a/b (cut) · a:g (state g h b v d n) · a=text · a=text:g · a.key=value · a+=line · a*300 (width, left edge stays) · a@b (move below b) · a@b^ (above) · +a · -a · ^a (lit for one beat) · L2 or L2! (code line) · C1 (other code)
import { play } from './rec.js';
import { box as area, GREEN, VIO, RED, AMB, GREY } from './lib.js';
const ST = { g: 'good', h: 'hot', b: 'bad', v: 'acc2', d: 'dim', n: '' }, BG = { g: GREEN, v: VIO, b: RED, h: AMB, d: GREY, n: GREY };
const wide = (t, min = 60) => Math.max(min, Math.round(String(t).length * 8 + 26));
// words that get a drawing by themselves; <name> in front of the text picks one, <> none
const PICS = [[/database|postgres|mysql|mongodb$|cassandra|elasticsearch|^redis|storage|\bdb\b|outbox/i, 'db'], [/\.(java|class|jar|war|ya?ml|properties|html|json|csv|xml|txt|jsp)\b|\blog\b|\bfile\b|diary|jar$/i, 'file'], [/^users$|people|everybody|team/i, 'users'], [/^(user|you|client|attacker|ana|ben|admin|customer|developer|caller|sender|reader)\b(?!.*[:=])/i, 'user'], [/browser|internet|network/i, 'globe'], [/server|machine|^node \d|^pod|instance|tomcat|\bjvm\b|cluster|proxy$|nginx|balancer/i, 'server'], [/thread|worker|scheduler|\bcpu\b/i, 'cpu'], [/queue|buffer|topic|partition|mailbox/i, 'queue'], [/\block\b|🔒/i, 'lock'], [/\bkey\b|token|password|secret/i, 'key'], [/e-?mail|inbox/i, 'inbox'], [/cloud|\baws\b/i, 'cloud'], [/clock|timeout|sleep|💤/i, 'clock'], [/security|firewall|shield/i, 'shield'], [/filter/i, 'filter'], [/^cache|cache$|shelf/i, 'bolt'], [/search|query/i, 'search'], [/exception|error|crash|fail/i, 'alert'], [/\bgit\b|branch|commit/i, 'branch'], [/docker|container|image|package|registry/i, 'box'], [/test/i, 'check'], [/report|metric|dashboard/i, 'chart'], [/\bllm\b|\bai\b|^model/i, 'brain'], [/^(app|java|your code|program|compiler|code|javac)\b/i, 'code'], [/service|controller|repository|plugin|generator|hibernate|spring|mapper|converter/i, 'gear']];
const KNOWN = 'db file server user doc llm tool search gear shield chart bolt graph code chat clock lock globe layers filter check x chip cut grid eye dollar route brain flag key folder play bug scale sparkle alert arrow bell book box branch cloud cpu disk gauge hash inbox link list loop memory net plug power queue refresh spark tag text users warn'.split(' ');
const parse = seg => {
  const space = seg.trim().match(/^_~(\d+)$/); if (space) return { gap: 1, w: +space[1], h: 0 };
  const m = seg.trim().match(/^(\w+)\s+(.*?)(?:\s\/([ghbvdn]))?$/s); if (!m) return { gap: 1, w: 0, h: 0 };
  let [, id, t, s] = m; const p = { id, s: s ? ST[s] : '', t }; let c;
  if (t[0] === '#') return { ...p, k: 'tag', t: t.slice(1).trim(), w: t.length * 7.4, h: 24 };
  if (t[0] === '$') { const [l, ...v] = t.slice(1).split('='); return { ...p, k: 'var', l, t: v.join('='), w: Math.max(100, l.length * 6.5 + 24, wide(v.join('='))), h: 60 }; }
  if (t[0] === '%') { const [l, ...rs] = t.slice(1).split(';'), rows = rs.map(z => { const i = z.indexOf('='); return i < 0 ? [z, '', ''] : [z.slice(0, i), z.slice(i + 1), '']; }); return { ...p, k: 'frame', l, rows, w: Math.max(130, l.length * 7.8 + 26, ...rows.map(z => (z[0] + z[1]).length * 7.3 + 44)), h: 34 + rows.length * 24 }; }
  if (t[0] === '>') { const [l, n, w] = t.slice(1).split(':'); return { ...p, k: 'out', l, n: +n, w: +w || 300, h: 34 + n * 22 }; }
  if (/\S\|\S/.test(t)) { const v = t.split('|').map(z => z.trim()); return { ...p, k: 'row', v, ws: v.map(z => wide(z, 46) - 6), h: 42 }; }
  if ((c = t.match(/^(.*)~(\d+)$/))) return { ...p, k: 'cell', t: c[1].trim(), w: +c[2], h: 46, fix: 1 };
  let pic; if ((c = t.match(/^<(|db|file|\w+)>\s*(.*)$/)) && (!c[1] || KNOWN.includes(c[1])) && !/<\//.test(t)) { pic = c[1]; p.t = t = c[2]; } else pic = t.length < 30 ? PICS.find(z => z[0].test(t))?.[1] : '';
  return pic ? { ...p, k: 'cell', pic, w: Math.max(96, wide(t)), h: 84 } : { ...p, k: 'cell', w: wide(t), h: 48 };
};
export const sc = (layout, beats, code) => play(r => {
  const codes = code === undefined ? [] : Array.isArray(code) ? code : [code], N = {}, boxes = [], rows = [];
  for (const line of layout.split('\n').map(z => z.trim()).filter(Boolean)) {
    if (line === '-') { rows.push(null); continue; }
    const b = line.match(/^box (\w+) (.*?)(?: \/([ghbvdn]))? : (.*)$/); if (b) { boxes.push({ id: b[1], t: b[2], s: b[3] || 'g', of: b[4].trim().split(/\s+/) }); continue; }
    rows.push(line.split('||').map(parse));
  }
  // table rows below each other share their column widths
  rows.forEach((row, i) => row && row.forEach((p, k) => { if (p.k !== 'row') return; const q = rows[i - 1]?.[k]; p.g = q?.k === 'row' && q.v.length === p.v.length && rows[i - 1].length === row.length ? q.g : { ws: p.ws.map(() => 0) }; p.ws.forEach((w, c) => { p.g.ws[c] = Math.max(p.g.ws[c], w); }); }));
  // a row whose parts would touch becomes two rows, cut where both halves are about equally wide (if the height allows it)
  const low = () => rows.reduce((a, row) => a + (row ? Math.max(...row.map(p => p.pic ? 48 : p.h || 0)) : 26) + 20, 0), lines = codes.length ? 60 + 20 * Math.max(...codes.map(c => c.split('\n').length)) : 0;
  for (let i = 0; i < rows.length; i++) { const row = rows[i]; if (!row || row.length < 3 || row.some(p => p.gap || p.fix || p.k === 'row' || boxes.some(b => b.of.includes(p.id)))) continue;
    const sum = row.reduce((a, p) => a + p.w, 0); if (sum + 14 * (row.length + 1) <= 1000 || low() + 68 + lines + boxes.length * 14 > 500) continue;
    let k = 1, best = 1e9, left = 0; row.forEach((p, j) => { left += p.w; if (j < row.length - 1 && Math.abs(sum - 2 * left) < best) { best = Math.abs(sum - 2 * left); k = j + 1; } });
    rows.splice(i, 1, row.slice(0, k), row.slice(k)); }
  // drawings only if there is room for them; the rows spread over the height that is left
  const codeH = codes.length ? 60 + 20 * Math.max(...codes.map(c => c.split('\n').length)) : 0, tabs = i => rows[i]?.some(p => p.k === 'row');
  const need = () => rows.reduce((a, row) => a + (row ? Math.max(...row.map(p => p.h || 0)) : 26), 0), gaps = rows.filter((row, i) => i && row && rows[i - 1] && !(tabs(i) && tabs(i - 1))).length, tabGaps = 4 * rows.filter((_, i) => i && tabs(i) && tabs(i - 1)).length;
  if (need() + gaps * 26 + tabGaps + codeH + boxes.length * 14 > 490) rows.forEach(row => row && row.forEach(p => { if (p.pic) { delete p.pic; p.h = 48; p.w = wide(p.t); } }));
  const gap = gaps ? Math.max(18, Math.min(74, (430 - boxes.length * 14 - codeH - need() - tabGaps) / gaps)) : 30;
  let y = 30, prev;
  for (const row of rows) {
    if (!row) { y += 26; prev = null; continue; }
    for (const p of row) if (p.k === 'row') p.w = p.g.ws.reduce((a, b) => a + b, 0);
    const tab = row.some(p => p.k === 'row'), h = Math.max(...row.map(p => p.h || 0)), n = row.length;
    y += (prev ? (prev.tab && tab ? 4 : gap) : 0) + h / 2;
    let xs = row.map((_, i) => 1000 * (i + .5) / n);
    const scale = row.some(p => p.gap && p.w); // gaps with a width: everything sits exactly where the widths put it (time lines)
    if (scale) { let q = 0; xs = row.map(p => (q += p.w) - p.w / 2); }
    const ok = scale || xs.every((x, i) => x - row[i].w / 2 >= 8 && x + row[i].w / 2 <= 992 && (!i || x - row[i].w / 2 - (xs[i - 1] + row[i - 1].w / 2) >= 14));
    if (!ok) { const sum = row.reduce((a, p) => a + p.w, 0), g = Math.max(4, (1000 - sum) / (n + 1)); let q = g; xs = row.map(p => { const x = q + p.w / 2; q += p.w + g; return x; }); }
    // rows of one table stay exactly below each other, whatever stands beside them
    row.forEach((p, i) => { if (p.k === 'row' && n > 1) xs[i] = p.g.x ??= xs[i]; });
    row.forEach((p, i) => { if (!p.gap) { p.x = Math.round(xs[i]); p.y = Math.round(y); if (N[p.id]) throw Error('sc: twice ' + p.id); N[p.id] = p; } });
    y += h / 2; prev = { tab };
  }
  for (const b of boxes) { const q = b.of.map(i => N[i] || (() => { throw Error('sc: box without ' + i); })()), x0 = Math.min(...q.map(p => p.x - p.w / 2)) - 22, x1 = Math.max(...q.map(p => p.x + p.w / 2)) + 22, y0 = Math.min(...q.map(p => p.y - p.h / 2)) - 34, y1 = Math.max(...q.map(p => p.y + p.h / 2)) + 14; b.g = [(x0 + x1) / 2, (y0 + y1) / 2, x1 - x0, y1 - y0]; q.forEach(p => { p.over = 1; }); N[b.id] = { ...b, k: 'box', x: b.g[0], y: b.g[1], w: b.g[2], h: b.g[3] }; y = Math.max(y, y1); }
  let cur = -1;
  const on = new Set(), outs = {}, showCode = i => { const L = codes[i].split('\n'), w = Math.min(984, Math.max(...L.map(z => z.length)) * 7.25 + 56); r.code(Math.round(500 - w / 2), Math.round(y + 26), Math.round(w), codes[i]); cur = i; };
  const base = p => p.over ? { over: 1 } : {};
  const show = id => { const p = N[id]; if (!p) throw Error('sc: no part ' + id); if (on.has(id)) return; on.add(id);
    if (p.k === 'row') p.v.reduce((x, v, i) => { r.put(id + i, { k: 'cell', over: 1, x: Math.round(x + p.g.ws[i] / 2), y: p.y, w: p.g.ws[i] - 4, h: p.h, v, s: p.s }); return x + p.g.ws[i]; }, p.x - p.w / 2);
    else if (p.k === 'box') area(r, id, ...p.g, BG[p.s], p.t, ST[p.s]);
    else if (p.k === 'tag') r.put(id, { k: 'tag', ...base(p), t: p.t, x: p.x, y: p.y, s: p.s });
    else if (p.k === 'var') r.put(id, { k: 'var', ...base(p), l: p.l, v: p.t, x: p.x, y: p.y, w: p.w, s: p.s });
    else if (p.k === 'frame') r.put(id, { k: 'frame', ...base(p), l: p.l, rows: p.rows, x: p.x, y: p.y, w: Math.round(p.w), s: p.s });
    else if (p.k === 'out') outs[id] = r.out(id, p.l, p.x, p.y, p.w, p.n);
    else r.put(id, { k: 'cell', ...base(p), ...(p.pic ? { pic: p.pic } : {}), v: p.t, x: p.x, y: p.y, w: p.w, h: p.h, s: p.s }); };
  const hide = id => { const p = N[id]; on.delete(id); if (p.k === 'row') r.del(...p.v.map((_, i) => id + i)); else if (p.k === 'box') r.del(id, id + '_t'); else r.del(id); };
  const own = id => N[id] ? id : N[id.slice(0, -1)] ? id.slice(0, -1) : (() => { throw Error('sc: no part ' + id); })();
  const ids = id => { own(id); return N[id]?.k === 'row' ? N[id].v.map((_, i) => id + i) : [id]; }, end = (id, last) => { const q = ids(id); return q[last ? q.length - 1 : 0]; };
  const later = new Set(beats.flatMap(([, o = '']) => o.split(', ').flatMap(z => { const m = z.trim().match(/^\+([\w,]+)$/) || z.trim().match(/^\w+>>(\w+)/); return m ? m[1].split(',').map(own) : []; })));
  const text = (id, v) => { show(own(id)); const p = N[id] || {}; if (p.k === 'tag') return r.set(id, { t: v }); if (!r.cur[id]) throw Error('sc: ' + id + ' is not a part (a row needs a column number)'); r.set(id, { v }); const q = r.cur[id]; if (p.k === 'cell' && !p.fix) { const w = Math.max(p.w, wide(v)); if (w !== q.w) r.set(id, { w, x: Math.min(992 - w / 2, Math.max(8 + w / 2, p.mx ?? p.x)) }); } };
  for (const b of boxes) if (!later.has(b.id)) show(b.id);
  for (const id in N) if (!later.has(id) && N[id].k !== 'box') show(id);
  for (const [cap, ops = '', more] of beats) {
    let at = null, st, m;
    for (const raw of ops.split(', ')) { const o = raw.trim(); if (!o) continue; try {
      if ((m = o.match(/^\+([\w,]+)$/))) m[1].split(',').forEach(show);
      else if ((m = o.match(/^-([\w,]+)$/))) m[1].split(',').forEach(hide);
      else if ((m = o.match(/^\^([\w,]+)$/))) m[1].split(',').forEach(i => { show(own(i)); ids(i).forEach(k => r.hot(k)); });
      else if ((m = o.match(/^L(\d+)(!?)$/))) { if (cur < 0) showCode(0); at = +m[1]; if (m[2]) st = 'bad'; }
      else if ((m = o.match(/^C(\d+)$/))) showCode(+m[1]);
      else if ((m = o.match(/^(\w+)(>>?)(\w+)(!?)(?: (.*))?$/))) { show(own(m[1])); show(own(m[3])); r.go(end(m[1], 1), end(m[3]), m[5], m[4] ? 'bad' : undefined); }
      else if ((m = o.match(/^(\w+)~(\w+)(!?)(?: (.*))?$/))) r.edge(end(m[1], 1), end(m[2]), m[3] ? 'bad' : 'line', m[4]);
      else if ((m = o.match(/^(\w+)\/(\w+)$/))) r.cut(end(m[1], 1), end(m[2]));
      else if ((m = o.match(/^(\w+)@(\w+)(\^?)$/))) { const b = r.cur[end(m[2])], ha = N[m[1]].h, hb = N[own(m[2])].h; r.set(m[1], { x: b.x, y: b.y + (m[3] ? -1 : 1) * ((ha + hb) / 2 + 8) }); N[m[1]].mx = b.x; }
      else if ((m = o.match(/^(\w+)\*(\d+)$/))) { const q = r.cur[m[1]], x0 = q.x - q.w / 2; r.set(m[1], { w: +m[2], x: x0 + m[2] / 2 }); }
      else if ((m = o.match(/^(\w+)\+=(.*)$/))) outs[m[1]].add(m[2]);
      else if ((m = o.match(/^(\w+)\.([\w. ]+?)=(.*?)(?::([ghbvdn]))?$/))) { show(m[1]); const q = r.cur[m[1]].rows.map(z => [z[0], z[1], '']), i = q.findIndex(z => z[0] === m[2]); if (i < 0) throw Error('sc: no field ' + o); q[i] = [m[2], m[3], ST[m[4] || 'g']]; const w = Math.round(Math.max(r.cur[m[1]].w, ...q.map(z => (z[0] + z[1]).length * 7.3 + 44))); r.set(m[1], { rows: q, w }); }
      else if ((m = o.match(/^([\w,]+):([ghbvdn])$/))) m[1].split(',').forEach(i => { show(own(i)); ids(i).forEach(k => r.set(k, { s: ST[m[2]] })); });
      else if ((m = o.match(/^(\w+)=(.*?)(?::([ghbvdn]))?$/))) { text(m[1], m[2]); if (m[3]) r.set(m[1], { s: ST[m[3]] }); }
      else throw Error('sc: cannot read');
    } catch (e) { console.log(e.message + ' “' + o + '” in “' + cap + '”'); } }
    r.beat(cap, at, { t: 1700, ...(st ? { s: st } : {}), ...more });
  }
});
// an interview or rules step: questions on the left, answers fly in on the right: [[left, right, caption, state]]
export const qa = (intro, list, outro) => { const W = (k, min) => Math.max(min, ...list.map(z => z[k].length * 8 + 26)), a = W(0, 200), b = W(1, 170); return sc(list.map(([l, t, , s], i) => `q${i} ${l}~${a} || a${i} ${t}~${b} /${s || 'g'}`).join('\n'), [[intro], ...list.map(([, , c], i) => [c, `^q${i}, q${i}>>a${i}`]), [outro]]); };
export const lesson = (names, vals) => { if (names.length !== vals.length) throw Error(`${names.length} names, ${vals.length} scenes: ${names[0]}`); return Object.fromEntries(names.map((n, i) => [n, vals[i]])); };
