// Building blocks for hand-made animated scenes (js/plays/<module>.js). Canvas 1000 × 520; x/y are box centres, except code() (top-left).
// A module file exports { '<lesson-id>': { '<step n>': scene(nodes, [beat, …]) } }; add the module to PLAYS in js/course.js.
export const code = (x, y, w, src) => { const lines = src.split('\n'); return { k: 'code', x: x + w / 2, y: y + (lines.length * 20 + 34) / 2, w, lines, at: -1 }; };
export const v = (name, val, x, y, w) => ({ k: 'var', l: name, v: val, x, y, w });
export const ptr = (l, x, y) => ({ k: 'ptr', l, x, y });
export const frame = (l, rows, x, y, w) => ({ k: 'frame', l, rows, x, y, w });
export const out = (x, y, w, n, l) => ({ k: 'out', lines: [], x, y, w, n, l });
export const tag = (t, x, y, s) => ({ k: 'tag', t, x, y, s });
export const box = (l, x, y, sub, w, i) => ({ l, x, y, sub, w, i });
// a row of array cells named p0, p1, …; `idx: false` hides the index numbers
export const cells = (p, vals, x, y, { w = 52, gap = 8, idx = true } = {}) => Object.fromEntries(vals.map((val, i) => [p + i, { k: 'cell', x: x + i * (w + gap), y, w, v: val, i: idx ? i : undefined }]));
// beat: line of the code panel (0-based, -1 = none, null = leave), caption, node changes, anything else (go, f, add, hide, t)
export const b = (at, cap, o = {}, more = {}) => ({ cap, o: at === null ? o : { ...o, code: { at, s: '', ...(o.code || {}) } }, ...more });
export const scene = (nodes, frames, hide = []) => { const show = Object.keys(nodes).filter(k => !hide.includes(k)); return { nodes, frames: [{ ...frames[0], show }, ...frames.slice(1)] }; };
