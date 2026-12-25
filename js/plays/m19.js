// Built-in Collections in Depth: animated scenes, one for each step (building blocks: rec.js, lib.js; rules in STYLE.md).
import { play, cell, box, say, bars, obj, choose, GREEN, GREY, AMB, S, BAD } from './lib.js';

/* ---------- shared pictures ---------- */
// a list object: a frame around its reference slots; `cap` draws spare slots
const list = (r, p, vals, x, y, title = 'list', { w = 58, gap = 8, cap = vals.length, c = GREY, s = '' } = {}) => {
  const span = n => ({ x: x + (n - 1) * (w + gap) / 2, w: n * (w + gap) + 20 }), f = span(cap);
  box(r, p + 'box', f.x, y - 24, f.w, 116, c, title, s);
  const a = r.arr(p, [...vals, ...Array(cap - vals.length).fill('')], x, y, { w, gap });
  for (let i = vals.length; i < cap; i++) a.mark(i, 'dim');
  a.box = p + 'box'; a.title = (t, k = s) => r.set(p + 'box_t', { t, s: k }); return a;
};
const name = (r, id, x, y, w = 110) => cell(r, id, id, x, y, w, 'acc2', 40);
const bind = (r, n, target) => r.edge(n, target, 'ref>');
// the five frames of the slicing lesson, with room for the result below
const film = (r, y = 130) => r.arr('f', ['A', 'B', 'C', 'D', 'E'], 560, y, { w: 62, gap: 14 });
const put = (r, k, v, y = 330, s = 'good') => cell(r, 'k' + k, v, 560 + k * 76, y, 62, s, 44);

/* ---------- list-internals ---------- */
const history = play(r => {
  r.code(20, 30, 380, 'tickets = [A, B]\nsaved = tickets\n\ntickets.append(C)\nprint(len(saved))'); const o = r.out('o', 'OUTPUT', 210, 400, 300, 2);
  const a = list(r, 'a', ['A', 'B'], 640, 200, 'the only list object', { cap: 3 }); a.mark(2, 'dim'); name(r, 'tickets', 490, 330); bind(r, 'tickets', a.box);
  r.beat('In the evening the queue holds tickets A and B.', 0); name(r, 'saved', 790, 330); bind(r, 'saved', a.box); r.go('saved', a.box, 'same list'); r.beat('You “save” it. But = copies nothing: it only adds a second name.', 1);
  a.put(2, 'C', 'hot'); r.go('tickets', a.id(2), 'append C'); r.beat('Next morning an agent appends C through the name tickets.', 3); a.mark(2, 'bad'); r.go(a.box, 'saved', '3 tickets', 'bad'); o.add('3'); r.beat('Yesterday’s report now shows C too. There was only ever one list.', 4, BAD);
});
const slotsRef = play(r => {
  r.code(20, 30, 380, 'tickets[1]\n\n# address = start + 1 * 8 bytes'); const a = list(r, 'a', ['•', '•', '•'], 560, 130, 'slots: 8 bytes each'), Y = 330;
  const objs = [['A', '1 message', 80], ['B', '1 000 messages', 150], ['C', '3 messages', 100]], xs = [470, 660, 850]; objs.forEach(([l, t, w], i) => { obj(r, 'o' + i, 'ticket ' + l, [[t, '']], xs[i], Y, w < 120 ? 130 : 160); r.edge(a.id(i), 'o' + i, 'ref>'); });
  r.beat('A list does not hold the tickets. Each slot holds an arrow to one.'); r.hot(a.id(0)); r.hot(a.id(1)); r.hot(a.id(2)); r.beat('Every arrow is equally wide, however big the ticket behind it is.');
  r.hot(a.id(1)); r.go('code', a.id(1), 'start + 8'); r.beat('So Python computes where slot 1 is. It does not walk past slot 0.', 2); r.hot(a.id(1), 'good'); r.hot('o1', 'good'); r.go(a.id(1), 'o1', 'follow'); r.beat('One jump to the slot, one along the arrow. The size of A plays no role.', 0); r.beat('That is why tickets[1] costs the same in a list of 3 and of 3 million.', 0);
});
const spare = play(r => {
  r.code(20, 30, 380, 'tickets.append(C)\nlen(tickets)\ntickets[3]'); const a = list(r, 'a', ['A', 'B'], 560, 150, 'room for 4', { cap: 4 }), n = r.var('n', 'length', 2, 570, 290), c = r.var('c', 'room', 4, 690, 290), t = r.tag('t', '', 640, 370);
  r.beat('Two tickets, but the list has reserved room for four.'); a.put(2, 'C', 'hot'); r.go('code', a.id(2), 'C'); n.set(3, 'hot'); r.beat('append writes C into the next free slot. Nothing else moves.', 0); a.mark(2, 'good'); n.set(3, 'good'); r.beat('The length is 3. The free slot is not part of the list for you.', 1);
  r.hot(a.id(3), 'bad'); r.go('code', a.id(3), '3 < 3 ?', 'bad'); t.say('IndexError: list index out of range', 'bad'); r.beat('So tickets[3] fails although memory is reserved there: 3 is not below the length.', 2, BAD); t.say('length: what you see · room: what is reserved'); r.beat('Length and room are two different numbers. Only append may use the spare slots.');
});
const growth = play(r => {
  r.code(20, 30, 360, 'tickets.append(D)\ntickets.append(E)'); const a = list(r, 'a', ['A', 'B', 'C'], 520, 110, 'old storage: room for 4', { cap: 4 }); r.beat('Three tickets in room for four.'); a.put(3, 'D', 'good'); r.beat('D takes the last free slot. Now the storage is full.', 0);
  a.mark(3, ''); r.put('E', { k: 'cell', x: 200, y: 220, w: 60, v: 'E', s: 'hot' }); a.hot([0, 1, 2, 3], 'bad'); r.beat('E arrives and there is no room for it.', 1, BAD); const b = list(r, 'b', [], 480, 330, 'new storage: room for 8', { cap: 8, w: 48, c: GREEN, s: 'good' }); r.beat('Python asks for a bigger piece of memory: 8 slots instead of 4.', 1);
  ['A', 'B', 'C', 'D'].forEach((v, i) => { b.put(i, v, 'hot'); r.go(a.id(i), b.id(i), v); }); r.beat('The four arrows are copied over. The tickets themselves stay where they are.', 1, { t: 2600 }); [0, 1, 2, 3].forEach(i => b.mark(i, '')); r.del('abox', 'abox_t', ...[0, 1, 2, 3].flatMap(i => ['a' + i, 'ai' + i])); b.put(4, 'E', 'good'); r.go('E', b.id(4), 'E'); r.beat('The old storage is given back and E goes into slot 4.', 1);
  r.del('E'); r.beat('Three free slots again. It is still the same list object, so every name sees E.');
});
const amort = play(r => {
  r.tag('t', 'building a list with 16 appends (room doubles, to keep it simple)', 500, 40, 'hot'); const X = i => 90 + i * 55, Y = 400; let cap = 1, moved = 0; const m = r.var('m', 'moved so far', 0, 130, 110, 130), w = r.var('w', 'appends', 0, 270, 110, 110);
  r.beat('How expensive is append when it sometimes has to move everything?');
  for (let i = 1; i <= 16; i++) {
    let cost = 1; if (i > cap) { cost += cap; moved += cap; cap *= 2; } r.put('b' + i, { k: 'bar', x: X(i - 1), y: Y - cost * 11, w: 36, h: cost * 22, v: cost, s: cost > 1 ? 'hot' : 'good' }); w.set(i); m.set(moved, cost > 1 ? 'hot' : '');
    if ([1, 2, 5, 8, 9, 16].includes(i)) r.beat({ 1: 'Append 1: one write.', 2: 'Append 2: no room. Move 1 arrow, then write.', 5: 'Append 5 moves 4 arrows. The ones before and after it are cheap.', 8: 'Then three cheap ones: the new room is used up slowly.', 9: 'Append 9 is the expensive one again: 8 moves and one write.', 16: 'And seven cheap ones follow.' }[i], null, S);
  }
  r.put('av', { k: 'bar', over: 1, x: 502, y: Y - 44, w: 880, h: 3, c: 'var(--bad)', v: '' }); r.tag('at', 'average below 2', 860, Y - 66, 'bad'); r.beat('16 writes and 15 moves for 16 appends: fewer than 2 steps each.'); r.beat('That is “amortized O(1)”: single appends can be slow, the sum never is.');
});
const insertMid = play(r => {
  r.code(20, 30, 370, 'tickets.insert(1, X)'); const a = list(r, 'a', ['A', 'B', 'C'], 540, 150, 'tickets', { cap: 4 }), c = r.var('c', 'moved', 0, 640, 290); r.put('X', { k: 'cell', x: 200, y: 200, w: 60, v: 'X', s: 'acc2' }); r.beat('X is urgent and belongs right behind A. But slot 1 is taken.');
  a.put(3, 'C', 'hot'); a.put(2, ''); r.go(a.id(2), a.id(3), 'C'); c.set(1, 'hot'); r.beat('Start at the end: C moves one slot to the right.', 0); a.mark(3, ''); a.put(2, 'B', 'hot'); a.put(1, ''); r.go(a.id(1), a.id(2), 'B'); c.set(2, 'hot'); r.beat('Then B. Now there is a gap in slot 1.', 0); a.mark(2, ''); a.put(1, 'X', 'good'); r.go('X', a.id(1), 'X'); r.beat('X goes into the gap.', 0); r.del('X'); c.set('n − i', 'hot'); r.beat('Everything from position i on has to move: n − i arrows. At the front that is all of them.');
});
const popBoth = play(r => {
  r.code(20, 30, 370, 'tickets.pop(0)   # A\n\ntickets.pop()    # C'); const a = list(r, 'a', ['A', 'B', 'C'], 540, 110, 'pop(0)'), b = list(r, 'b', ['A', 'B', 'C'], 540, 320, 'pop()'); r.put('oa', { k: 'cell', x: 850, y: 110, w: 80, v: '' }); r.put('ob', { k: 'cell', x: 850, y: 320, w: 80, v: '' }); const ma = r.tag('ma', '', 850, 170), mb = r.tag('mb', '', 850, 380); r.beat('The same queue twice. We take one ticket out of each.');
  a.put(0, ''); r.set('oa', { v: 'A', s: 'good' }); r.go(a.id(0), 'oa', 'A'); r.beat('pop(0) hands over A and leaves a hole at the front.', 0); a.put(0, 'B', 'hot'); a.put(1, ''); r.go(a.id(1), a.id(0), 'B'); r.beat('A list may not have holes: B moves to the left …', 0, S); a.mark(0, ''); a.put(1, 'C', 'hot'); a.put(2, '', 'dim'); r.go(a.id(2), a.id(1), 'C'); ma.say('2 moves', 'bad'); r.beat('… and C as well. With a million tickets, that is a million moves.', 0, BAD);
  a.mark(1, ''); b.put(2, '', 'dim'); r.set('ob', { v: 'C', s: 'good' }); r.go(b.id(2), 'ob', 'C'); mb.say('0 moves', 'good'); r.beat('pop() takes the last one. There is nobody behind it: nothing moves.', 2); r.beat('But look at what came out: A is not C. Choose the order first, then the speed.');
});
const discipline = play(r => {
  r.code(20, 20, 400, 'while tickets:\n    serve(tickets.pop(0))\n\nqueue = deque(tickets)\nwhile queue:\n    serve(queue.popleft())'); const a = r.arr('a', ['A', 'B', 'C', 'D'], 560, 90, { w: 58, idx: false }), c = r.var('c', 'moves', 0, 900, 90); r.tag('ta', 'list', 480, 90, 'dim'); r.beat('Four customers wait. The first one in line goes first.'); let m = 0; const v = ['A', 'B', 'C', 'D'];
  for (let k = 0; k < 4; k++) { const who = v.shift(); m += v.length; for (let i = 0; i < 4; i++) a.put(i, v[i] ?? '', i < v.length ? 'hot' : 'dim'); v.forEach((_, i) => r.go(a.id(i + 1), a.id(i), '')); c.set(m, v.length ? 'bad' : ''); r.beat(v.length ? `${who} is served. ${v.length === 1 ? 'One' : v.length === 2 ? 'Two' : 'All three'} others move up: ${m} moves in total.` : 'D is served: nobody left to move. 3 + 2 + 1 = 6 moves.', 1, S); }
  const d = r.arr('d', ['A', 'B', 'C', 'D'], 560, 280, { w: 58, idx: false }), p = r.ptr('p', 'front', d, 0), e = r.var('e', 'moves', 0, 900, 280); r.tag('td', 'deque', 480, 280, 'dim'); r.beat('A deque remembers where its front is.', 3);
  ['A', 'B', 'C'].forEach((w, i) => { d.mark(i, 'dim'); p.to(i + 1); r.beat(`${w} is served: only the front marker moves on.`, 5, S); }); e.set(0, 'good'); r.beat('Both ends are cheap. Its price: jumping into the middle is slow.');
});
const twoLayers = (r, rows) => { // outer lists above and below, the inner conversations in the middle
  const a = list(r, 'a', ['•', '•'], 560, 100, 'tickets', { w: 70 }); rows.forEach((t, i) => obj(r, 'o' + i, 'conversation ' + 'AB'[i], t.map(x => [x, '']), 530 + i * 210, 250, 170)); rows.forEach((_, i) => r.edge(a.id(i), 'o' + i, 'ref>')); return a;
};
const outerCopy = play(r => {
  r.code(20, 40, 390, 'saved = tickets.copy()\n\ntickets.append(C)\n\nsaved is tickets         # False\nsaved[0] is tickets[0]   # True'); const a = twoLayers(r, [['open'], ['open']]); r.beat('tickets has two slots. Each points to a conversation.');
  const b = list(r, 'b', ['•', '•'], 560, 430, 'saved', { w: 70, c: GREEN, s: 'good' }); r.edge('b0', 'o0', 'ref>'); r.edge('b1', 'o1', 'ref>'); r.go(a.id(0), b.id(0), 'arrow'); r.go(a.id(1), b.id(1), 'arrow'); r.beat('copy() builds a new list and copies the arrows into it.', 0, { t: 2600 }); r.set('abox', { w: 254, x: 640 }); r.put('a2', { k: 'cell', x: 716, y: 100, w: 70, v: 'C', s: 'hot' }); r.beat('Append C to tickets: saved has its own slots and does not notice.', 2); r.set('a2', { s: '' }); r.hot(['abox_t', 'bbox_t']); r.beat('Two different lists: saved is tickets gives False.', 4); r.hot('o0', 'bad'); r.hot([a.id(0), b.id(0)]); r.beat('But both first slots lead to the same conversation. The copy is one layer deep.', 5, BAD);
});
const sharedReply = play(r => {
  r.code(20, 40, 390, 'saved = tickets.copy()\ntickets[0].append("fixed")\nprint(saved[0])\n\nrows = [[]] * 3\nrows[0].append("hi")'); const o = r.out('o', 'OUTPUT', 215, 330, 330, 2), a = twoLayers(r, [['open'], ['open']]), b = list(r, 'b', ['•', '•'], 560, 430, 'saved', { w: 70 }); r.edge('b0', 'o0', 'ref>'); r.edge('b1', 'o1', 'ref>'); r.beat('A shallow copy: two lists, the same two conversations.', 0);
  r.go(a.id(0), 'o0', '"fixed"'); r.set('o0', { rows: [['open', ''], ['fixed', '', 'bad']], s: 'bad' }); r.beat('tickets[0] leads to conversation A. The reply is written there.', 1); r.hot(b.id(0), 'bad'); r.go('o0', b.id(0), 'fixed', 'bad'); o.add("['open', 'fixed']"); r.beat('saved[0] leads to the same place: the old report changed after all.', 2, BAD);
  r.del('abox', 'abox_t', 'a0', 'a1', 'ai0', 'ai1', 'bbox', 'bbox_t', 'b0', 'b1', 'bi0', 'bi1', 'o0', 'o1'); const c = list(r, 'c', ['•', '•', '•'], 560, 130, 'rows'); obj(r, 'one', 'one inner list', [['(empty)', '']], 626, 300, 170); [0, 1, 2].forEach(i => r.edge(c.id(i), 'one', 'ref>')); r.beat('The same trap in one line: [[]] * 3 makes one inner list and three arrows.', 4); r.set('one', { rows: [['hi', '', 'bad']], s: 'bad' }); r.go(c.id(0), 'one', '"hi"', 'bad'); r.hot([c.id(1), c.id(2)], 'bad'); r.beat('One reply, and all three rows show it.', 5, BAD);
});
const independent = play(r => {
  r.code(20, 40, 400, 'saved = [row.copy() for row in tickets]\n\ntickets[0].append("fixed")\nsaved[0] is tickets[0]   # False'); const a = list(r, 'a', ['•', '•'], 600, 90, 'tickets', { w: 70 }), b = list(r, 'b', ['', ''], 600, 460, 'saved', { w: 70, c: GREEN, s: 'good' }); const X = i => 560 + i * 200; [0, 1].forEach(i => { obj(r, 'o' + i, 'conversation ' + 'AB'[i], [['open', '']], X(i), 200, 170); r.edge(a.id(i), 'o' + i, 'ref>'); }); r.beat('This time the conversations are copied too.');
  [0, 1].forEach(i => { obj(r, 'n' + i, 'copy of ' + 'AB'[i], [['open', '']], X(i), 325, 170, 'good'); b.put(i, '•'); r.edge(b.id(i), 'n' + i, 'ref>'); r.go('o' + i, 'n' + i, 'row.copy()'); r.beat(i ? 'Then for row B.' : 'The loop takes row A and makes a fresh list from it.', 0, S); }); r.set('o0', { rows: [['open', ''], ['fixed', '', 'hot']] }); r.go(a.id(0), 'o0', '"fixed"'); r.beat('The reply goes into the live conversation A …', 2); r.hot('n0', 'good'); r.beat('… and the saved one still says “open”. No arrow is shared any more.', 3); r.beat('Copy exactly as many layers as you want to change. deepcopy() does all of them.');
});
const ownFull = play(r => {
    r.code(20, 40, 420, 'tickets = [["open"]]\nshallow = tickets.copy()\ndeeper = [r.copy() for r in tickets]\n\ntickets.append(["new"])\ntickets[0].append("fixed")\n\nlen(shallow)\nshallow[0]\ndeeper[0]'); const o = r.out('o', 'YOUR PREDICTION, THEN THE ANSWER', 720, 390, 440, 3);
    const row = (id, l, y) => obj(r, id, l, [['row 0', 'open']], 720, y, 330); row('t', 'tickets', 60); r.beat('One ticket with one message.', 0); row('s', 'shallow', 160); r.edge('s', 't', 'ref>', 'same row 0'); r.beat('Report one: a new outer list, the same row.', 1); row('d', 'deeper', 260); r.beat('Report two: a new outer list and a new row.', 2);
    r.set('t', { rows: [['row 0', 'open'], ['row 1', 'new', 'hot']], y: 50 }); r.beat('Test 1: a new ticket arrives.', 4); r.set('t', { rows: [['row 0', 'open, fixed', 'hot'], ['row 1', 'new']] }); r.beat('Test 2: a reply in row 0. What do the reports print?', 5); o.add('1'); r.beat('The length is still 1: the outer list was copied.', 7); r.set('s', { rows: [['row 0', 'open, fixed', 'bad']], s: 'bad' }); o.add("['open', 'fixed']"); r.beat('But its row 0 is shared, so the reply shows up.', 8, BAD); r.set('d', { s: 'good', rows: [['row 0', 'open', 'good']] }); o.add("['open']"); r.beat('The deeper copy has its own row: unchanged.', 9);
});
const listRules = play(r => { const L = [['index', 1, '1'], ['append', 1, '≈ 1'], ['pop()', 1, '1'], ['insert(0)', 14, 'n'], ['pop(0)', 14, 'n'], ['copy', 14, 'n']], B = bars(r, 'z', L.map(([l, h, v]) => [l, h * 20, v, h > 1 ? 'bad' : 'good']), 400, { x: 125, step: 150, w: 90 }); r.beat('Count the arrows that have to move. That is the price.'); B.put(0); B.put(1); B.put(2); r.beat('At the end nothing moves: index, append and pop() are quick.'); B.put(3); B.put(4); r.beat('At the front everything moves: insert(0) and pop(0) cost n. Use a deque there.'); B.put(5); r.beat('A copy or slice pays one step for each arrow, and stays one layer deep.'); r.tag('x', '= never copies. It adds a name.', 500, 60, 'hot'); r.beat('And plain = copies nothing at all.'); });

/* ---------- slicing ---------- */
const missing = play(r => {
  r.code(20, 40, 400, 'frames[4:-1:-1]    # []\nframes[4::-1]      # E D C B A'); const a = film(r), c = r.ptr('c', 'start', a, 4), t = r.tag('t', '', 712, 250); r.beat('Five frames. You want to play them backwards, from E to A.'); r.beat('Your idea: start at 4, step −1, stop just before 0, that is at −1.', 0); r.hot(a.id(4), 'bad'); r.put('s', { k: 'ptr', l: 'stop', x: a.X(4), y: 205, s: 'bad' }); t.say('−1 → 5 − 1 = 4', 'bad'); r.beat('But −1 already has a meaning here: the last frame, position 4.', 0, BAD); r.beat('Start and stop are the same place. The replay ends before it begins.', 0, BAD); r.del('s'); t.say('stop left open', 'good'); r.beat('Leave the stop empty instead.', 1);
  [4, 3, 2, 1, 0].forEach((i, k) => { c.to(i); a.hot(i); put(r, k, 'ABCDE'[i]); r.go(a.id(i), 'k' + k, 'ABCDE'[i]); r.beat(k === 4 ? 'Now A is included as well.' : `Take ${'ABCDE'[i]}.`, 1, { t: 950 }); });
});
const cuts = play(r => {
  r.code(20, 40, 380, 'frames[1:4]\n\nframes[:2] + frames[2:]'); const a = film(r), cut = (id, i, s = 'hot') => r.put(id, { k: 'bar', over: 1, x: a.X(0) - 38 + i * 76, y: 130, w: 4, h: 90, c: 'var(--warn)', v: '', s }); r.beat('Do not think of frames, think of the gaps between them.'); [0, 1, 2, 3, 4, 5].forEach(i => { r.put('g' + i, { k: 'tag', t: String(i), x: a.X(0) - 38 + i * 76, y: 192, s: 'dim' }); }); r.beat('Six gaps for five frames, numbered 0 to 5.'); cut('p', 1); cut('q', 4); r.set('g1', { s: 'hot' }); r.set('g4', { s: 'hot' }); r.beat('[1:4] cuts at gap 1 and at gap 4 …', 0); [1, 2, 3].forEach(i => { a.mark(i, 'good'); put(r, i, 'ABCDE'[i], 290); r.go(a.id(i), 'k' + i, ''); }); r.beat('… and keeps what lies between: B, C, D. That is 4 − 1 = 3 frames.', 0);
  r.del('q', 'k1', 'k2', 'k3'); [1, 2, 3].forEach(i => a.mark(i, '')); r.set('g1', { s: 'dim' }); r.set('g4', { s: 'dim' }); r.set('g2', { s: 'hot' }); r.set('p', { x: a.X(0) - 38 + 2 * 76 }); [0, 1].forEach(i => a.mark(i, 'good')); [2, 3, 4].forEach(i => a.mark(i, 'acc2')); r.beat('One cut at 2 splits the film into [:2] and [2:]. No frame twice, none lost.', 2);
});
const sliceObj = play(r => {
  r.code(20, 40, 400, 'clip = slice(1, None, 2)\n\nleft[clip]\nright[clip]'); obj(r, 's', 'slice', [['start', '1'], ['stop', 'None'], ['step', '2']], 200, 260, 180, 'acc2'); r.beat('The part between the brackets can be stored: it is an object with three fields.', 0); const L = r.arr('l', ['A', 'B', 'C', 'D', 'E'], 600, 120, { w: 54 }), R = r.arr('m', ['a', 'b', 'c', 'd', 'e'], 600, 300, { w: 54 }); r.tag('tl', 'left', 530, 120); r.tag('tr', 'right', 530, 300); r.beat('It does not know any list yet. “None” means: decide later.', 0);
  [1, 3].forEach(i => L.mark(i, 'good')); r.go('s', 'l1', 'clip'); r.beat('The left camera uses it: start at 1, then every second frame.', 2); [1, 3].forEach(i => R.mark(i, 'good')); r.go('s', 'm1', 'clip'); r.beat('The right camera gets the very same object: the same positions.', 3); r.beat('frames[1::2] does exactly this. The colons are only a short way to write slice().');
});
const clipped = play(r => {
  r.code(20, 40, 380, 'frames[3:30]     # [D, E]\nframes[30:40]    # []\nframes[30]       # IndexError'); const a = film(r), t = r.tag('t', '', 712, 210); r.beat('Only five frames have arrived so far.'); t.say('30 → 5', 'hot'); [3, 4].forEach((i, k) => { a.mark(i, 'good'); put(r, k, 'ABCDE'[i], 290); r.go(a.id(i), 'k' + k, ''); }); r.beat('A slice up to 30? The list shortens 30 to 5 and gives what it has.', 0); [3, 4].forEach(i => a.mark(i, '')); r.del('k0', 'k1'); t.say('30 → 5, 40 → 5: nothing between', 'hot'); r.beat('Both ends beyond the film: an empty list, no error.', 1); t.say('IndexError: list index out of range', 'bad'); r.beat('A single index must deliver one frame. There is none, so it fails.', 2, BAD); t.say('expected 10 frames? check len() yourself', 'hot'); r.beat('So a slice never tells you that data is missing. Check the length.');
});
const stride = play(r => {
  r.code(20, 40, 380, 'frames[4:0:-2]\n\ni = 4\nwhile i > 0:\n    take(frames[i])\n    i += -2'); const a = film(r), c = r.ptr('c', 'i', a, 4), q = r.tag('q', '', 712, 230), stop = r.put('s', { k: 'ptr', l: 'stop', x: a.X(0), y: 205, s: 'bad' }); r.beat('Start at 4, stop before 0, two to the left each time.', 0); q.say('4 > 0 ?  yes', 'good'); r.beat('Ask first: is 4 still above the stop?', 3); a.mark(4, 'good'); put(r, 0, 'E', 320); r.go(a.id(4), 'k0', 'E'); r.beat('Yes: take E.', 4, S); c.to(2); q.say('2 > 0 ?  yes', 'good'); r.beat('Two steps to the left: 2. Still above 0.', 5, S); a.mark(2, 'good'); put(r, 1, 'C', 320); r.go(a.id(2), 'k1', 'C'); r.beat('Take C.', 4, S); r.del(stop); c.to(0); q.say('0 > 0 ?  no', 'bad'); a.mark(0, 'bad'); r.beat('0 is not above 0. Stop: A is not taken.', 3, BAD); q.say('step +: while i < stop   ·   step −: while i > stop'); r.beat('The sign of the step turns the question round.');
});
const backDef = play(r => {
  r.code(20, 40, 380, 'frames[::-1]\n\nframes[:-4:-1]    # last three'); const a = film(r), c = r.ptr('c', 'i', a, 4), q = r.tag('q', 'start: 4   ·   stop: before 0', 712, 230, 'hot'); r.beat('With a negative step the empty fields mean something else: from the end to the front.', 0); [4, 3, 2, 1, 0].forEach((i, k) => { c.to(i); a.mark(i, 'good'); put(r, k, 'ABCDE'[i], 320); r.go(a.id(i), 'k' + k, ''); r.beat(i ? `i = ${i}: take ${'ABCDE'[i]}.` : 'i = 0 is allowed: the stop lies in front of it.', 0, { t: 1050 }); });
  r.del('k0', 'k1', 'k2', 'k3', 'k4'); [0, 1].forEach(i => a.mark(i, 'dim')); a.mark(1, 'bad'); c.to(4); q.say('−4 → 5 − 4 = 1: stop there', 'hot'); r.beat('[:-4:-1]: start at the end, stop at position 1.', 2); [4, 3, 2].forEach((i, k) => put(r, k, 'ABCDE'[i], 320)); r.beat('E, D, C: the last three, newest first.', 2);
});
const indices = play(r => {
  r.code(20, 40, 400, 'clip = slice(None, None, -1)\nclip.indices(5)\nrange(4, -1, -1)\n\nframes[4:-1:-1]    # []'); obj(r, 's', 'slice', [['start', 'None'], ['stop', 'None'], ['step', '-1']], 580, 100, 170, 'acc2'); r.beat('A slice with open ends. Which positions does it mean?', 0); r.put('n', { k: 'cell', x: 580, y: 240, w: 170, v: 'length 5' }); obj(r, 'i', 'indices(5)', [['start', '4'], ['stop', '-1'], ['step', '-1']], 850, 100, 170, 'good'); r.go('s', 'i', ''); r.go('n', 'i', '5'); r.beat('indices(5) fills in the gaps for a list of length 5.', 1); [4, 3, 2, 1, 0].forEach((v, k) => cell(r, 'p' + k, v, 560 + k * 76, 340, 62, 'good')); r.go('i', 'p0', 'range'); r.beat('Put the three numbers into range and you have every position, without copying a frame.', 2); r.set('i', { rows: [['start', '4'], ['stop', '-1', 'bad'], ['step', '-1']], s: 'bad' }); r.set('n', { v: '-1 → 4', s: 'bad' }); [0, 1, 2, 3, 4].forEach(k => r.set('p' + k, { s: 'dim' })); r.beat('But never put them back into brackets: there −1 means “the last one” again.', 4, BAD);
});
const payloads = play(r => {
  r.code(20, 40, 390, 'clip = frames[:]\n\nclip[0] = new\nclip[1]["caption"] = "fun"'); const a = list(r, 'a', ['•', '•'], 600, 100, 'frames', { w: 70 }); ['sun', 'sea'].forEach((t, i) => { obj(r, 'o' + i, 'dict', [['caption', t]], 540 + i * 210, 250, 170); r.edge(a.id(i), 'o' + i, 'ref>'); }); r.beat('Each frame is a dictionary with a caption.'); const b = list(r, 'b', ['•', '•'], 600, 430, 'clip', { w: 70, c: GREEN, s: 'good' }); [0, 1].forEach(i => r.edge(b.id(i), 'o' + i, 'ref>')); r.go(a.id(0), b.id(0), 'arrow'); r.go(a.id(1), b.id(1), 'arrow'); r.beat('[:] makes a new list with the same arrows.', 0, { t: 2400 });
  obj(r, 'nw', 'dict', [['caption', 'new']], 360, 380, 140, 'good'); r.cut('b0', 'o0'); r.edge('b0', 'nw', 'ref>'); r.beat('Replacing a slot of clip: only clip points somewhere else. frames is safe.', 2); r.set('o1', { rows: [['caption', 'fun', 'bad']], s: 'bad' }); r.go(b.id(1), 'o1', '"fun"', 'bad'); r.hot(a.id(1), 'bad'); r.beat('Changing the dictionary itself: both lists lead there, so both see “fun”.', 3, BAD);
});
const splice = play(r => {
  r.code(20, 40, 380, 'frames[1:4] = ["X"]\n\nframes[2:2] = ["X", "Y"]'); const X = i => 530 + i * 66, V = (id, v, i, s) => cell(r, id, v, X(i), 130, 58, s, 44); 'ABCDE'.split('').forEach((v, i) => V('v' + v, v, i)); r.beat('Assigning to a slice replaces a whole piece.'); r.hot(['vB', 'vC', 'vD'], 'bad'); r.beat('[1:4] picks out B, C and D.', 0, S); r.del('vB', 'vC', 'vD'); V('x', 'X', 1, 'good'); r.beat('They leave, and the single X takes their place.', 0); r.set('vE', { x: X(2) }); r.beat('E moves up. The list now has 3 elements: a slice may shrink it.', 0);
  r.del('x', 'vA', 'vE'); 'ABCDE'.split('').forEach((v, i) => cell(r, 'w' + v, v, X(i), 300, 58, '', 44)); r.put('cut', { k: 'bar', over: 1, x: X(2) - 33, y: 300, w: 4, h: 80, v: '', s: 'hot' }); r.beat('Again with five frames. [2:2] is a cut without content.', 2); r.del('cut'); 'CDE'.split('').forEach((v, i) => r.set('w' + v, { x: X(4 + i) })); r.beat('The tail makes room …', 2, S); cell(r, 'y1', 'X', X(2), 300, 58, 'good', 44); cell(r, 'y2', 'Y', X(3), 300, 58, 'good', 44); r.beat('… and X and Y are inserted. Nothing was replaced.', 2);
});
const scattered = play(r => {
  r.code(20, 40, 400, 'frames[::2] = "XYZ"\n\nframes[::2] = "XY"   # ValueError'); const a = film(r); r.beat('Every second frame shall be repaired. B and D belong to the sound and stay.'); [0, 2, 4].forEach(i => a.mark(i, 'hot')); r.beat('[::2] selects three separate slots: 0, 2 and 4.', 0); 'XYZ'.split('').forEach((v, k) => cell(r, 'n' + k, v, a.X(k * 2), 290, 62, 'acc2', 44)); r.beat('Three slots, three values.', 0, S); 'XYZ'.split('').forEach((v, k) => { a.put(k * 2, v, 'good'); r.go('n' + k, a.id(k * 2), v); }); r.beat('Each value goes to its own slot.', 0); r.del('n2'); [0, 2].forEach(i => a.mark(i, '')); a.mark(4, 'bad'); r.tag('t', 'attempt to assign sequence of size 2 to extended slice of size 3', 700, 380, 'bad'); r.beat('Only two values? Python cannot guess what should happen to slot 4: ValueError.', 2, BAD); r.beat('A piece in one go may change its length. Scattered slots may not.');
});
const batchDel = play(r => {
  r.code(20, 40, 380, 'frames.pop(1)\nframes.pop(3)\n\ndel frames[1::2]'); const X = i => 560 + i * 76, row = (p, y) => 'ABCDE'.split('').forEach((v, i) => cell(r, p + v, v, X(i), y, 62, '', 44)); [0, 1, 2, 3, 4].forEach(i => r.tag('i' + i, String(i), X(i), 70, 'dim')); row('u', 110); r.beat('Positions 1 and 3 (B and D) are duplicates and have to go.'); r.del('uB'); 'CDE'.split('').forEach((v, i) => r.set('u' + v, { x: X(i + 1) })); r.beat('pop(1) removes B. Everybody behind it moves up by one.', 0); r.hot('uE', 'bad'); r.beat('Now E stands at position 3, not D.', 1, BAD); r.del('uE'); r.set('uD', { s: 'bad' }); r.beat('pop(3) removes the wrong frame. D is still there.', 1, BAD);
  row('w', 290); r.beat('Second try with all five frames.'); r.set('wB', { s: 'bad' }); r.set('wD', { s: 'bad' }); r.beat('del [1::2] marks both first, while the old numbers are still valid.', 3); r.del('wB', 'wD'); r.set('wC', { x: X(1) }); r.set('wE', { x: X(2) }); r.beat('Then they go together. A, C, E: correct.', 3);
});
const receiver = play(r => {
  r.code(20, 40, 410, 'class Player:\n    def __getitem__(self, key):\n        return self.frames[key]\n\nplayer[2]\nplayer[1::2]\nplayer[1:3, 0]'); r.put('g', { k: 'cell', x: 640, y: 180, w: 190, h: 56, v: '__getitem__(key)' }); r.put('f', { k: 'cell', x: 880, y: 180, w: 150, h: 56, v: 'self.frames' }); r.edge('g', 'f', 'line>'); const k = r.var('k', 'key', '–', 640, 300, 200), o = r.out('o', 'RESULT', 640, 410, 420, 3); r.beat('Your own class can take part: Python calls __getitem__ for every […].', 1); [[4, '2', '2', "'C'", 'A number arrives as an int.'], [5, 'slice(1, None, 2)', 'slice', "['B', 'D']", 'Colons arrive as one slice object. The inner list understands it.'], [6, '(slice, 0)', 'tuple', '✗ TypeError', 'A comma makes a tuple. A plain list cannot use it, a video grid could.']].forEach(([l, v, t, res, c], i) => { k.set(v, i === 2 ? 'bad' : 'hot'); r.go('code', 'g', t, i === 2 ? 'bad' : undefined); r.beat(c, l, S); r.go('g', 'f', t, i === 2 ? 'bad' : undefined); o.add(res); r.beat(i === 2 ? 'The list refuses.' : 'Passing it on is enough: the list does the rest.', 2, i === 2 ? BAD : S); });
});
const replayRules = play(r => choose(r, [['Just reading?', 'new list, same objects', 'Reading gives a new list with the same arrows.'], ['Assigning, step 1?', 'may change the length', 'Replacing one piece: the list may grow or shrink.'], ['Assigning, other step?', 'same number of values', 'Scattered slots: exactly one value for each.'], ['Deleting?', 'all at once', 'del picks first and removes together.']], 'First find the positions. Then ask what happens to them.', 'And backwards to the first frame: leave the stop open.', { w: 250, aw: 260 }));

/* ---------- tuples-namedtuples ---------- */
const stopLookup = play(r => {
  r.code(20, 40, 400, 'stops = {(51.5, -0.1): "Depot",\n         (51.6, -0.2): "Bakery"}\n\ncoords = [51.6, -0.2]\nstops[coords]\nstops[tuple(coords)]');
  obj(r, 'd', 'stops', [['(51.5, -0.1)', 'Depot'], ['(51.6, -0.2)', 'Bakery']], 790, 90, 280); r.beat('The app finds a stop by its coordinates.', 0);
  cell(r, 'k', '[51.6, -0.2]', 560, 250, 150, 'acc2'); r.beat('The phone sends the same two numbers, but in a list.', 3);
  cell(r, 'h', 'hash(key)', 790, 250, 130); r.go('k', 'h', 'list'); r.hot('h', 'bad'); const t = r.tag('t', "TypeError: … unhashable type: 'list'", 790, 310, 'bad'); r.beat('A dict asks for the hash first. A list has none, so nothing is even searched.', 4, BAD);
  r.set('k', { v: '(51.6, -0.2)', s: 'good' }); t.say(''); r.beat('tuple(coords) packs the same numbers into a tuple.', 5);
  r.go('k', 'h', 'tuple'); r.hot('h', 'good'); t.say('equal key, equal hash', 'good'); r.beat('A tuple of two floats has a hash, and it can never change.', 5);
  r.go('h', 'd', 'found'); r.set('d', { rows: [['(51.5, -0.1)', 'Depot', ''], ['(51.6, -0.2)', 'Bakery', 'good']] }); r.beat('The dict finds Bakery, although this tuple is a new object.', 5);
});
const fixedSlots = play(r => {
  r.code(20, 30, 350, 'depot  = (51.5, -0.1)\ncoords = [51.5, -0.1]'); r.beat('The same two numbers, once in a tuple and once in a list.');
  box(r, 'tb', 600, 90, 330, 100, GREEN, 'tuple: one block'); cell(r, 'th', 'header', 500, 100, 90, 'dim'); cell(r, 't0', '•', 605, 100, 70, 'good'); cell(r, 't1', '•', 695, 100, 70, 'good'); r.beat('A tuple is one block of memory: the slots sit right behind the header.', 0);
  cell(r, 'f0', '51.5', 605, 230, 90); cell(r, 'f1', '-0.1', 745, 230, 90); r.edge('t0', 'f0', 'ref>'); r.edge('t1', 'f1', 'ref>'); r.beat('Each slot holds an arrow. The numbers are objects of their own.', 0);
  box(r, 'lb', 250, 385, 230, 100, GREY, 'list: header', ''); cell(r, 'lp', '• items', 250, 395, 120); r.beat('A list object is only a header with an arrow …', 1);
  box(r, 'ab', 700, 385, 400, 100, AMB, 'separate array', 'hot'); [0, 1, 2, 3].forEach(i => cell(r, 'a' + i, i < 2 ? '•' : '', 565 + i * 90, 395, 70, i < 2 ? '' : 'dim')); r.edge('lp', 'ab', 'ref>'); r.edge('a0', 'f0', 'ref>'); r.edge('a1', 'f1', 'ref>'); r.beat('… to a second block. That one may have free slots.', 1);
  r.hot(['a2', 'a3']); r.beat('So a list can grow. A tuple has no spare slot and no way to get one.', 1);
  r.hot(['t1', 'a1']); r.beat('Reading by index is quick in both. This layout is CPython’s; the fixed length is Python’s.');
});
const oneStop = play(r => {
  r.code(20, 60, 300, 'a = (1)\nb = (1,)\nc = 1, 2\nd = ()\n\nfor x in (depot):  ...\nfor x in (depot,): ...'); r.beat('Which of these are tuples?', -1);
  cell(r, 'a', '1', 460, 60, 60, 'bad'); r.tag('ta', 'int: the brackets only group', 660, 60, 'bad'); r.go('code', 'a', '', 'bad'); r.beat('(1) is just the number 1. Brackets alone pack nothing.', 0, BAD);
  const pack = (id, vs, y, t, cap, at) => { box(r, id, 420 + vs.length * 35, y, vs.length * 70 + 20, 56, GREEN); vs.forEach((v, i) => cell(r, id + i, v, 455 + i * 70, y, 60, 'good')); r.tag('t' + id, t, 700, y, 'good'); r.beat(cap, at); };
  pack('b', ['1'], 130, 'tuple of length 1', 'The comma packs. Now it is a tuple with one item.', 1);
  pack('c', ['1', '2'], 200, 'tuple of length 2', 'With a comma, the brackets are not even needed.', 2);
  box(r, 'd', 455, 270, 70, 56, GREEN); r.tag('td', 'tuple of length 0', 700, 270, 'good'); r.beat('The empty tuple is the exception: no comma, only brackets.', 3);
  cell(r, 'x0', '51.5', 470, 360, 80, 'bad'); cell(r, 'x1', '-0.1', 560, 360, 80, 'bad'); r.tag('tx', 'the loop visits 2 floats', 760, 360, 'bad'); r.beat('Forget the comma around a pair, and the loop walks through its numbers.', 5, BAD);
  cell(r, 'y0', '(51.5, -0.1)', 515, 430, 170, 'good'); r.tag('ty', 'the loop visits 1 stop', 760, 430, 'good'); r.beat('(depot,) is a route with one stop.', 6);
});
const manifest = play(r => {
  r.code(20, 40, 390, 'parcels = [1]\nmanifest = (depot, parcels)\n\nmanifest[1] = []\nmanifest[1].append(2)\n\nsigned = (depot, tuple(parcels))');
  const a = list(r, 'm', ['•', '•'], 560, 120, 'manifest (tuple)', { w: 80, c: GREEN, s: 'good' }); cell(r, 'dep', 'depot', 510, 270, 90); const p = obj(r, 'pl', 'parcels', [['1', '']], 710, 280, 130); r.edge(a.id(0), 'dep', 'ref>'); r.edge(a.id(1), 'pl', 'ref>'); name(r, 'parcels', 900, 280); bind(r, 'parcels', 'pl'); r.beat('The manifest has two slots: the depot and the list of parcels.', 1);
  r.hot(a.id(1), 'bad'); const t = r.tag('t', 'TypeError: the slot is fixed', 850, 100, 'bad'); r.beat('Putting another list into slot 1 is not allowed.', 3, BAD);
  t.say(''); r.go(a.id(1), 'pl', 'append'); r.set('pl', { rows: [['1', '', ''], ['2', '', 'hot']] }); r.beat('But append never touches the slot. It follows the arrow and changes the list.', 4);
  r.set('pl', { rows: [['1', '', ''], ['2', '', '']] }); r.hot(a.id(1), 'good'); r.beat('The tuple kept its promise: the same arrow to the same list.', 4);
  cell(r, 'sg', '(1, 2)', 710, 430, 130, 'good'); r.go('pl', 'sg', 'copy'); r.tag('ts', 'signed', 590, 430, 'good'); r.beat('To keep what was signed, pack the numbers into a tuple of their own.', 6);
  r.set('pl', { rows: [['1', '', ''], ['2', '', ''], ['3', '', 'hot']] }); r.hot('sg', 'good'); r.beat('A later scan changes the list. The signed copy stays at 1 and 2.', 6);
});
const failedAssign = play(r => {
  r.code(20, 40, 330, 't = ([1],)\nt[0] += [2]'); const a = list(r, 't', ['•'], 520, 110, 't (tuple)', { w: 90, c: GREEN, s: 'good' }); obj(r, 'l', 'list', [['1', '']], 800, 110, 120); r.edge(a.id(0), 'l', 'ref>'); r.beat('One tuple slot, one list with parcel 1.', 0);
  r.tag('s1', '1  read t[0]', 180, 200, 'hot'); r.go(a.id(0), 'l', 'read'); r.hot('l'); r.beat('Python first reads the slot and gets the list.', 1);
  r.set('s1', { s: 'dim' }); r.tag('s2', '2  list += [2]', 187, 240, 'hot'); cell(r, 'n', '[2]', 800, 260, 80, 'hot'); r.go('n', 'l', '2'); r.set('l', { rows: [['1', '', ''], ['2', '', 'hot']] }); r.beat('Then the list adds 2 to itself, in place. This works.', 1);
  r.del('n'); r.set('l', { rows: [['1', '', ''], ['2', '', '']] }); r.set('s2', { s: 'dim' }); r.tag('s3', '3  t[0] = list', 187, 280, 'bad'); r.go('l', a.id(0), 'store', 'bad'); r.hot(a.id(0), 'bad'); r.beat('Last, += wants to store the result in the slot. The tuple says no.', 1, BAD);
  const o = r.out('o', 'OUTPUT', 210, 370, 340, 2); o.add('TypeError'); r.beat('You see an error. But step 2 is not undone.', 1, BAD);
  o.add('([1, 2],)'); r.set('l', { rows: [['1', '', ''], ['2', '', 'bad']] }); r.beat('Parcel 2 is in the list. Try again, and it is in there twice.', 1, BAD);
  r.set('l', { rows: [['1', '', ''], ['2', '', 'good']] }); r.tag('fix', 't[0].extend([2])  has no step 3', 700, 370, 'good'); r.beat('extend does only step 2: no store, no error.');
});
const compositeKeys = play(r => {
  r.code(20, 40, 340, 'hash((depot, [1, 2]))\nhash((depot, (1, 2)))\n\ntrips[depot, (1, 2)]\ntrips[depot, (2, 1)]');
  const key = (p, y, v) => { cell(r, p, 'key', 640, y, 110); cell(r, p + 'd', 'depot', 540, y + 85, 110); cell(r, p + 'v', v, 740, y + 85, 110); r.edge(p, p + 'd', 'line>'); r.edge(p, p + 'v', 'line>'); };
  key('a', 50, '[1, 2]'); r.beat('To hash a tuple, Python asks every part for its hash.', 0);
  r.set('ad', { s: 'good' }); r.go('ad', 'a', 'hash'); r.beat('The depot is a tuple of floats: fine.', 0);
  r.set('av', { s: 'bad' }); r.set('a', { s: 'bad' }); r.go('av', 'a', 'none', 'bad'); r.tag('ta', 'TypeError', 880, 50, 'bad'); r.beat('The list has no hash. One such part spoils the whole key.', 0, BAD);
  key('b', 230, '(1, 2)'); ['bd', 'bv', 'b'].forEach(x => r.set(x, { s: 'good' })); r.go('bd', 'b', 'hash'); r.go('bv', 'b', 'hash'); r.tag('tb', 'usable key', 880, 230, 'good'); r.beat('With a tuple inside, every part has a hash. The key works.', 1);
  cell(r, 'k1', 'depot, (1, 2)', 540, 430, 170, 'good'); r.beat('The comma in the square brackets builds exactly this key.', 3);
  cell(r, 'k2', 'depot, (2, 1)', 780, 430, 170, 'acc2'); r.tag('ne', '≠', 660, 430, 'hot'); r.beat('Order counts: scanned the other way round, it is a different trip.', 4);
});
const unpacking = play(r => {
  r.code(20, 40, 340, 'start, end = route\nstart, end = end, start\n\nstart, *via, end = route\n\nstart, *via, end = (depot,)'); const X = [500, 660, 820, 940];
  cell(r, 'r0', 'depot', 520, 60, 110); cell(r, 'r1', 'bakery', 760, 60, 110); r.tag('tr', 'route', 640, 20, 'dim'); cell(r, 's', '', 520, 190, 110); cell(r, 'e', '', 760, 190, 110); r.tag('ls', 'start', 520, 230, 'dim'); r.tag('le', 'end', 760, 230, 'dim'); r.beat('Two stops, two names.', -1);
  r.set('s', { v: 'depot', s: 'good' }); r.set('e', { v: 'bakery', s: 'good' }); r.go('r0', 's', 'depot'); r.go('r1', 'e', 'bakery'); r.beat('Each name gets the stop at its position.', 0);
  r.set('s', { v: 'bakery', s: 'hot' }); r.set('e', { v: 'depot', s: 'hot' }); r.go('s', 'e', 'depot'); r.go('e', 's', 'bakery'); r.beat('Swap: Python reads both old values first and only then writes.', 1);
  r.del('r0', 'r1', 's', 'e', 'ls', 'le'); r.set('tr', { t: 'route with 4 stops', x: 680 }); const f = r.arr('q', ['A', 'B', 'C', 'D'], 545, 90, { w: 76, gap: 14, idx: false }); cell(r, 'u', '', 500, 260, 80); cell(r, 'v', '[ ]', 680, 260, 170); cell(r, 'w', '', 860, 260, 80); r.tag('lu', 'start', 500, 300, 'dim'); r.tag('lv', '*via', 680, 300, 'dim'); r.tag('lw', 'end', 860, 300, 'dim'); r.beat('With a star, the number of stops may vary.', 3);
  f.mark([0, 3], 'good'); r.set('u', { v: 'A', s: 'good' }); r.set('w', { v: 'D', s: 'good' }); r.go(f.id(0), 'u', 'A'); r.go(f.id(3), 'w', 'D'); r.beat('The names without a star are served first: one from each end.', 3);
  f.mark([1, 2], 'hot'); r.set('v', { v: "['B', 'C']", s: 'hot' }); r.go(f.id(1), 'v', 'B'); r.go(f.id(2), 'v', 'C'); r.beat('The star collects the rest, always in a list.', 3);
  f.mark([1, 2], 'dim'); r.set('v', { v: '[ ]', s: 'good' }); r.set('q1', { v: '' }); r.set('q2', { v: '' }); r.beat('No stops in between? Then via is an empty list. That is fine.', 3);
  f.mark(3, 'dim'); r.set('q3', { v: '' }); r.set('w', { v: '?', s: 'bad' }); r.tag('er', 'ValueError: not enough values to unpack', 680, 370, 'bad'); r.beat('But one stop cannot fill two required names.', 5, BAD);
});
const swapped = play(r => {
  r.code(20, 40, 360, 'stop = (51.5, -0.1, 3, 12)\n\nminutes = stop[2]\nlabels  = stop[3]'); const a = r.arr('a', ['51.5', '-0.1', '3', '12'], 520, 80, { w: 88, gap: 14 }); r.beat('A stop with four values. What do 3 and 12 mean?', 0);
  r.tag('m2', 'parcels', a.X(2), 125, 'good'); r.tag('m3', 'minutes', a.X(3), 125, 'good'); r.beat('The writer knew: 3 parcels, 12 minutes to unload.', 0);
  cell(r, 'mi', 'minutes = 3', 600, 230, 170, 'bad'); r.go(a.id(2), 'mi', '3', 'bad'); r.beat('The reader guesses that index 2 is the time.', 2, BAD);
  cell(r, 'la', 'labels = 12', 820, 230, 170, 'bad'); r.go(a.id(3), 'la', '12', 'bad'); r.beat('And index 3 the number of parcels. Python has no reason to complain.', 3, BAD);
  r.tag('tb', 'booked', 400, 340, 'bad'); r.put('b1', { k: 'bar', x: 520, y: 340, w: 90, h: 34, v: '', s: 'bad' }); r.tag('tn', 'needed', 400, 400, 'good'); r.put('b2', { k: 'bar', x: 655, y: 400, w: 360, h: 34, v: '', s: 'good' }); r.tag('u1', '3 min', 600, 340, 'bad'); r.tag('u2', '12 min', 875, 400, 'good'); r.beat('The driver gets 3 minutes instead of 12. No error, only a late round.', null, BAD);
  r.beat('Positions carry no meaning. A wrong index is still a valid index.');
});
const namedStops = play(r => {
  r.code(20, 30, 400, 'class Stop(NamedTuple):\n    lat: float\n    lon: float\n    parcels: int = 1\n    minutes: int = 5\n\nstop = Stop(51.5, -0.1, 3, 12)\nstop.minutes\nlater = stop._replace(minutes=15)\nstop._asdict()');
  const X = i => 530 + i * 120, N = ['lat', 'lon', 'parcels', 'minutes'], row = (p, vs, y, s = '') => vs.forEach((v, i) => cell(r, p + i, v, X(i), y, 100, s)); N.forEach((n, i) => r.tag('n' + i, n, X(i), 30, 'good')); r.beat('The class gives every position a name. The last two have a default.', 4);
  row('s', ['51.5', '-0.1', '3', '12'], 75); r.tag('ls', 'stop', 890, 110, 'dim'); r.beat('Below the names lies an ordinary tuple.', 6);
  r.set('n3', { s: 'hot' }); r.hot('s3', 'good'); r.beat('stop.minutes says what it means. Nobody has to count positions.', 7);
  r.set('n3', { s: 'good' }); row('l', ['51.5', '-0.1', '3', '15'], 210); r.set('l3', { s: 'hot' }); [0, 1, 2].forEach(i => r.go('s' + i, 'l' + i, '')); r.tag('ll', 'later', 890, 245, 'dim'); r.beat('_replace builds a new stop: three values taken over, one changed.', 8);
  r.hot('s3', 'good'); r.beat('The old stop still says 12. A tuple is never edited.', 8);
  obj(r, 'd', 'dict', [['lat', '51.5'], ['lon', '-0.1'], ['parcels', '3'], ['minutes', '12']], 710, 390, 220); r.beat('_asdict() gives a dict with the names as keys, handy for an export.', 9);
});
const stillTuple = play(r => {
  r.code(20, 30, 370, 'stop = Stop(51.5, -0.1, 3, 12)\nrow  = (51.5, -0.1, 3, 12)\nstop == row\n\n# Stop gets a third field\nlat, lon = stop\nlat, lon = stop.location()'); const X = i => 520 + i * 100, V = ['51.5', '-0.1', '3', '12'];
  V.forEach((v, i) => { cell(r, 's' + i, v, X(i), 60, 84, 'acc2'); cell(r, 'r' + i, v, X(i), 170, 84); }); r.tag('ls', 'Stop', 930, 60, 'acc2'); r.tag('lr', 'tuple', 930, 170, 'dim'); r.beat('A named stop and a plain row with the same values.', 1);
  V.forEach((_, i) => { r.hot(['s' + i, 'r' + i], 'good'); r.go('s' + i, 'r' + i, '='); }); r.tag('eq', 'True', 670, 115, 'good'); r.beat('They are equal, with equal hashes: only values and order count.', 2);
  r.set('ls', { t: 'Pickup' }); r.hot(['s0', 's1', 's2', 's3'], 'bad'); r.beat('Even a pickup and a delivery are “the same”. A set would keep only one.', 2, BAD);
  r.del(...V.flatMap((_, i) => ['s' + i, 'r' + i]), 'ls', 'lr', 'eq'); ['lat', 'lon'].forEach((n, i) => { cell(r, 'v' + i, V[i], X(i), 270, 84, 'good'); cell(r, 'n' + i, n, X(i), 390, 84, 'good'); r.edge('v' + i, 'n' + i, 'ref>'); }); r.beat('Older code unpacks a stop with two fields into two names.', 5);
  cell(r, 'v2', '1', X(2), 270, 84, 'bad'); r.tag('np', 'parcels = 1', X(2), 225, 'bad'); r.beat('Then a third field with a default is added. Creating a stop still works …', 4);
  r.tag('er', 'ValueError: too many values to unpack', 720, 450, 'bad'); r.hot('v2', 'bad'); r.beat('… but unpacking fails: three values, two names.', 5, BAD);
  r.set('er', { t: 'location() always gives two', s: 'good' }); r.set('v2', { s: 'dim' }); r.set('np', { s: 'dim' }); r.beat('Callers of location() never notice the new field.', 6);
});
const recordChoice = play(r => {
  r.code(20, 40, 380, 'stop = Stop(51.5, -0.1, 3, 12)\nrow  = (51.5, -0.1, 3, 12)\ndelivery = Delivery(*row)\n\nlen({stop, row, delivery})');
  box(r, 'set', 720, 90, 460, 130, GREY, 'the set', ''); r.tag('n', '0 members', 720, 180, 'dim'); r.beat('Three records with the same four values go into a set.', 4);
  cell(r, 'a', 'Stop', 590, 105, 130, 'good'); r.go('code', 'a', 'stop'); r.set('n', { t: '1 member' }); r.beat('The named tuple is the first one in.', 4);
  cell(r, 'b', 'row', 590, 240, 130, 'bad'); r.go('b', 'a', 'equal', 'bad'); r.beat('The plain row equals it, so the set does not take it.', 4, BAD);
  cell(r, 'c', 'Delivery', 820, 105, 130, 'good'); r.go('code', 'c', 'delivery'); r.set('n', { t: '2 members', s: 'good' }); r.beat('A frozen dataclass is equal only to its own class. It gets its own place.', 4);
  r.del('b'); [['Coordinate key', 'plain tuple'], ['Names and unpacking', 'NamedTuple'], ['Its own type, checks', 'frozen dataclass'], ['Fields vary', 'dict']].forEach(([q, a], i) => { cell(r, 'q' + i, q, 330, 255 + i * 56, 230); cell(r, 'z' + i, a, 700, 255 + i * 56, 230, 'good'); r.go('q' + i, 'z' + i, ''); }); r.beat('So ask what the callers need, then choose the form.');
});
const tupleSpeed = play(r => {
  r.code(20, 30, 360, '(51.5, -0.1)    # constants\n[51.5, -0.1]\n\n(lat, lon)      # variables\n[lat, lon]'); r.beat('“Are tuples faster?” First look at what the benchmark really measures.', -1);
  cell(r, 'k', '(51.5, -0.1)', 820, 60, 160, 'good'); cell(r, 'p1', 'load', 560, 60, 120); r.go('k', 'p1', 'ready'); r.beat('Constants: the compiler built this tuple once. Each round only loads it.', 0);
  cell(r, 'p2', 'build', 560, 130, 120, 'hot'); cell(r, 'l1', 'new list', 820, 130, 160, 'hot'); r.go('p2', 'l1', ''); r.beat('The list has to be new every time, because somebody could change it.', 1);
  r.tag('no', 'loading against building: not a fair race', 690, 185, 'bad'); r.beat('So the big gap says little about real coordinates.', null, BAD);
  cell(r, 'v1', 'build', 560, 260, 120); cell(r, 'b1', 'header + 2 slots', 820, 260, 190, 'good'); r.go('v1', 'b1', ''); r.beat('With variables the tuple must be built as well: one block of memory.', 3);
  cell(r, 'v2', 'build', 560, 330, 120); cell(r, 'b2', 'header', 750, 330, 100, 'hot'); cell(r, 'b3', '2 slots', 880, 330, 100, 'hot'); r.edge('b2', 'b3', 'ref>'); r.go('v2', 'b2', ''); r.beat('The list needs two blocks. A difference, but a small one.', 4);
  r.tag('tp', 'reading a route (a sketch)', 200, 440, 'dim'); r.put('big', { k: 'bar', x: 600, y: 440, w: 480, h: 34, v: '', s: '' }); r.put('sm', { k: 'bar', x: 850, y: 440, w: 10, h: 34, v: '', s: 'hot' }); r.tag('ts', 'building', 910, 440, 'hot'); r.beat('In a real program, other work often takes longer. Choose by meaning.');
});
const deliveryRules = play(r => {
  r.code(20, 40, 390, 'later = stop._replace(minutes=15)\n\nby_stop[later]\ndirections[later.location()]\n\nlat, lon = later.location()'); const V = ['51.5', '-0.1', '3', '12'], X = i => 530 + i * 105; V.forEach((v, i) => cell(r, 's' + i, v, X(i), 60, 90)); r.tag('ls', 'stop', 960, 60, 'dim'); r.beat('The visit is planned with 12 minutes.', -1);
  V.forEach((v, i) => cell(r, 'l' + i, i === 3 ? '15' : v, X(i), 150, 90, i === 3 ? 'hot' : '')); r.tag('ll', 'later', 960, 150, 'dim'); r.beat('The depot calls: it will take 15. That gives a new record.', 0);
  cell(r, 'k1', 'key: the whole stop', 600, 260, 210, 'bad'); r.tag('t1', 'KeyError', 830, 260, 'bad'); r.go('l3', 'k1', '15', 'bad'); r.beat('With the whole stop as key, 15 no longer matches 12. The directions are lost.', 2, BAD);
  cell(r, 'k2', 'key: location()', 600, 340, 210, 'good'); r.tag('t2', 'directions to the depot', 860, 340, 'good'); r.hot(['s0', 's1', 'l0', 'l1'], 'good'); r.go('l0', 'k2', '51.5'); r.go('l1', 'k2', '-0.1'); r.beat('The coordinates are the same in both. They find the directions.', 3);
  r.beat('Two values also fit two names, whatever fields a stop gets later.', 5);
  r.tag('end', 'place = coordinates · visit = named fields', 690, 420, 'good'); r.beat('Key by what identifies the place. Keep the rest in named fields.');
});

export default {
  'list-internals': { 'Ticket history': history, 'Reference slots': slotsRef, 'Spare capacity': spare, 'Growth events': growth, 'Aggregate cost': amort, 'Priority arrival': insertMid, 'Closing tickets': popBoth, 'Queue discipline': discipline, 'Outer snapshots': outerCopy, 'Shared replies': sharedReply, 'Independent histories': independent, 'Test ownership': ownFull, 'Interview rules': listRules },
  slicing: { 'Missing frames': missing, 'Cut points': cuts, 'Slice objects': sliceObj, 'Clipped bounds': clipped, 'Stride direction': stride, 'Backward defaults': backDef, 'Concrete indices': indices, 'Shared payloads': payloads, 'Splice edits': splice, 'Scattered edits': scattered, 'Batch deletion': batchDel, 'Receiver contract': receiver, 'Replay rules': replayRules },
  'tuples-namedtuples': { 'Stop lookup': stopLookup, 'Fixed slots': fixedSlots, 'One stop': oneStop, 'Shared manifest': manifest, 'Failed assignment': failedAssign, 'Composite keys': compositeKeys, 'Route unpacking': unpacking, 'Swapped fields': swapped, 'Named stops': namedStops, 'Tuple compatibility': stillTuple, 'Record choices': recordChoice, 'Tuple speed': tupleSpeed, 'Delivery rules': deliveryRules },
};
