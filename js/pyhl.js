// Python syntax highlighter: one pass over the whole source (so triple-quoted strings can span lines),
// returning escaped HTML with <span class="sx-*"> tokens. Every character of the input is kept, so the
// output lines up exactly with a textarea drawn on top of it.
const KW = new Set('and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield match case type'.split(' '));
const CONST = new Set(['True', 'False', 'None', 'NotImplemented', 'Ellipsis', '__debug__']);
const SOFT = new Set(['match', 'case', 'type']);
const SELF = new Set(['self', 'cls', 'mcs', 'metacls']);
const BI = new Set(('abs aiter all anext any ascii bin bool breakpoint bytearray bytes callable chr classmethod compile complex delattr dict dir divmod '
  + 'enumerate eval exec filter float format frozenset getattr globals hasattr hash help hex id input int isinstance issubclass iter len list locals '
  + 'map max memoryview min next object oct open ord pow print property range repr reversed round set setattr slice sorted staticmethod str sum super '
  + 'tuple type vars zip __import__ Exception BaseException ValueError TypeError KeyError IndexError AttributeError StopIteration '
  + 'StopAsyncIteration RuntimeError NotImplementedError ZeroDivisionError NameError OSError LookupError ArithmeticError AssertionError '
  + 'ImportError ModuleNotFoundError GeneratorExit KeyboardInterrupt RecursionError TimeoutError UnboundLocalError').split(' '));

const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const TOK = new RegExp([
  /(#[^\n]*)/.source,                                                                   // 1 comment
  /((?:[rRbBuUfF]{1,2})?(?:"""[\s\S]*?(?:"""|(?![\s\S]))|'''[\s\S]*?(?:'''|(?![\s\S]))|"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?))/.source, // 2 string
  /((?<=^[ \t]*)@[\w.]+)/.source,                                                       // 3 decorator
  /(\b0[xXoObB][\da-fA-F_]+\b|\b\d[\d_]*(?:\.\d[\d_]*)?(?:[eE][+-]?\d+)?j?\b|\.\d+\b)/.source, // 4 number
  /([A-Za-z_]\w*)/.source,                                                              // 5 identifier
  /(->|\*\*=?|\/\/=?|<<=?|>>=?|[-+*\/%@&|^=<>!:]=|[-+*\/%&|^~<>=@])/.source,             // 6 operator
].join('|'), 'gm');

export function pyhl(src) {
  let out = '', last = 0, prev = '';
  const span = (c, t) => `<span class="sx-${c}">${esc(t)}</span>`;
  for (const m of String(src).matchAll(TOK)) {
    out += esc(src.slice(last, m.index)); last = m.index + m[0].length;
    const t = m[0];
    if (m[1] != null) out += span('cm', t);
    else if (m[2] != null) out += span(/^[rRbBuU]*[fF]/.test(t) ? 'fs' : 'str', t);
    else if (m[3] != null) out += span('dec', t);
    else if (m[4] != null) out += span('num', t);
    else if (m[5] != null) {
      const after = src.slice(last, last + 40), next = /^\s*\(/.test(after);
      const atLineStart = /^[ \t]*$/.test(src.slice(src.lastIndexOf('\n', m.index - 1) + 1, m.index));
      const soft = SOFT.has(t);   // match / case / type are keywords only as statement starters
      out += KW.has(t) && (!soft || (atLineStart && /^[ \t]+[\w"'(\[{-]/.test(after) && !/^\s*[=.,)]/.test(after)))
        ? span('kw', t)
        : prev === 'def' ? span('fn', t)
        : prev === 'class' ? span('cl', t)
        : CONST.has(t) ? span('con', t)
        : SELF.has(t) ? span('self', t)
        : /^__\w+__$/.test(t) ? span('dun', t)
        : BI.has(t) ? span('bi', t)
        : next ? span('call', t)
        : /^[A-Z][A-Z0-9_]+$/.test(t) && t.length > 1 ? span('con', t)
        : /^[A-Z]/.test(t) ? span('cl', t)
        : esc(t);
      prev = t; continue;
    }
    else if (m[6] != null) out += span('op', t);
    prev = t;
  }
  return out + esc(src.slice(last));
}
