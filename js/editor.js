// Turns a plain <textarea> into a syntax-coloured Python editor: a line-number gutter and a coloured copy of
// the code drawn underneath the (transparent-text) textarea, kept in sync on typing, scrolling and on any
// programmatic `ta.value = ...`, so existing code that reads/writes .value keeps working unchanged.
import { pyhl } from './pyhl.js';

export function colorEditor(ta, { className = '' } = {}) {
  const wrap = document.createElement('div');
  wrap.className = `ved ${className}`.trim();
  wrap.innerHTML = '<div class="ved-gut"><div></div></div><div class="ved-main"><pre class="ved-sx" aria-hidden="true"></pre></div>';
  ta.replaceWith(wrap);
  wrap.querySelector('.ved-main').append(ta);
  ta.setAttribute('wrap', 'off');
  for (const [k, v] of Object.entries({ spellcheck: 'false', autocapitalize: 'off', autocomplete: 'off', 'data-gramm': 'false', 'data-gramm_editor': 'false', 'data-enable-grammarly': 'false' })) ta.setAttribute(k, v);
  const gut = wrap.querySelector('.ved-gut > div'), sx = wrap.querySelector('.ved-sx');
  const sync = () => { gut.style.transform = `translateY(${-ta.scrollTop}px)`; sx.style.transform = `translate(${-ta.scrollLeft}px, ${-ta.scrollTop}px)`; };
  let lines = 0;
  const paint = () => {
    const n = ta.value.split('\n').length;
    if (n !== lines) { lines = n; let g = ''; for (let k = 1; k <= n; k++) g += `<div>${k}</div>`; gut.innerHTML = g; }
    sx.innerHTML = pyhl(ta.value) + '\n'; sync();
  };
  // Repaint when code sets .value directly (examples, "load starter", restoring a session).
  const proto = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value');
  Object.defineProperty(ta, 'value', { configurable: true, get() { return proto.get.call(this); }, set(v) { proto.set.call(this, v); paint(); } });
  ta.addEventListener('input', paint);
  ta.addEventListener('scroll', sync);
  // setRangeText (used for Tab-indent) does not fire 'input'; catch it on the next frame.
  ta.addEventListener('keydown', () => requestAnimationFrame(paint));
  paint();
  return { paint, wrap };
}
