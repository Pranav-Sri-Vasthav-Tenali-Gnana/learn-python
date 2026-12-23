// Spreads the correct-answer positions of single-line 'm' questions evenly, per lesson, by moving the right
// option to under-used positions (the other options keep their order). Rewrites the file in place.
//   node tools/balance.mjs js/tests/m01.js
import { readFileSync, writeFileSync } from 'node:fs';
const file = process.argv[2]; if (!file) throw new Error('usage: node tools/balance.mjs js/tests/mXX.js');
const lines = readFileSync(file, 'utf8').split('\n');
const q = s => `'${s.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
let lesson = null; const groups = {};
lines.forEach((ln, i) => {
  const h = /^'([a-z0-9-]+)': \[$/.exec(ln); if (h) { lesson = h[1]; groups[lesson] = []; return; }
  if (lesson && /^  \['[mo]',/.test(ln)) groups[lesson].push(i);
});
let moved = 0;
for (const [id, idx] of Object.entries(groups)) {
  const parsed = idx.map(i => { const ln = lines[i]; if (!/^  \['m', .*\],$/.test(ln)) return null; try { return Function(`return ${ln.trim().replace(/,$/, '')}`)(); } catch { return null; } });
  // Count positions across all m/o questions (o answers stay put; they are multi-line).
  const all = (await import('file:///' + process.cwd().replace(/\\/g, '/') + '/' + file + '?t=' + Date.now())).default[id];
  const pos = [0, 0, 0, 0]; all.filter(x => x[0] === 'm' || x[0] === 'o').forEach(x => pos[x[3]]++);
  const n = all.filter(x => x[0] === 'm' || x[0] === 'o').length, target = Math.ceil(n / 4);
  parsed.forEach((p, k) => {
    if (!p || p[2].length < 4) return;
    const cur = p[3]; if (pos[cur] <= target) return;
    const to = pos.indexOf(Math.min(...pos)); if (to === cur) return;
    const right = p[2][cur], rest = p[2].filter((_, j) => j !== cur);
    rest.splice(to, 0, right);
    pos[cur]--; pos[to]++;
    lines[idx[k]] = `  [${q('m')}, ${q(p[1])}, [${rest.map(q).join(', ')}], ${to}, ${q(p[4])}],`;
    moved++;
  });
  console.log(id, 'positions now', pos.join('/'));
}
writeFileSync(file, lines.join('\n'));
console.log(`moved ${moved} answers`);
