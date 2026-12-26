// Hand-made scenes for m59: one play() per step. See js/plays/lib.js.
import { play, cell, dot, belt, chain, tour, flow, box, inn, say, bars, bits, obj, choose, results, rows, lanes, seq, net, pipe, pairs, stairs, grow, GREEN, GREY, AMB, VIO, RED, S, BAD } from './lib.js';

/* ---------- ml-workflow ---------- */
const mwSetup = play(r => {
  cell(r, 'c', 'customer', 150, 90, 120, 'acc2'); cell(r, 'p', '40 people on the phone', 480, 90, 210, ''); r.go('c', 'p', 'where is my parcel?', 'bad'); r.beat('Most callers ask the same: where is my parcel?', null, BAD);
  obj(r, 'e', '10,000 examples', [['620 km, rain', 'late'], ['40 km, dry', 'on time'], ['710 km, dry', 'late'], ['90 km, rain', 'on time']], 180, 270, 260); r.beat('The database knows how old parcels ended.');
  cell(r, 'l', 'learn', 480, 270, 100, 'hot'); r.go('e', 'l', ''); cell(r, 'r', 'a rule', 680, 270, 110, 'good'); r.go('l', 'r', ''); r.beat('An algorithm looks for a rule that fits the examples.');
  cell(r, 'n', '580 km, rain: ?', 680, 390, 160, 'acc2'); r.go('n', 'r', ''); cell(r, 'g', 'probably late', 880, 270, 150, 'good'); r.go('r', 'g', ''); r.beat('The rule is then used for a parcel nobody has seen.');
  r.go('g', 'c', 'message before they call'); r.set('p', { s: 'dim' }); r.beat('So the customer hears from us first.');
});
const mwQuestion = play(r => {
  cell(r, 'w', '“predict late parcels”', 500, 50, 230, 'bad'); r.beat('This is a wish. Nobody can compute it yet.', null, BAD);
  [['what is decided?', 'send a message or not'], ['when?', 'at 20:00, at the depot'], ['what is the target?', 'arrives after the promised day'], ['what does a mistake cost?', '1 € or 10 €']].forEach(([a, b], i) => { cell(r, 'q' + i, a, 260, 130 + i * 65, 240, ''); cell(r, 'a' + i, b, 700, 130 + i * 65, 280, 'good'); r.go('q' + i, 'a' + i, ''); r.beat(['Would anybody act differently? If not, stop here.', 'The moment decides what may be known.', 'The target has to be one column with an answer.', 'And the costs will give the metric.'][i]); });
  r.set('w', { v: 'yes or no: classification', s: 'good', w: 260 }); r.beat('Now it is a problem: a yes or no for each parcel at 20:00.');
});
const mwTable = play(r => {
  ['km', 'kg', 'day', 'rain', 'late'].forEach((h, i) => r.tag('h' + i, h, 220 + i * 120, 40, i === 4 ? 'hot' : 'acc2'));
  const G = r.grid('g', [['620', '4', 'Tue', 'yes', 'yes'], ['40', '2', 'Tue', 'no', 'no'], ['710', '9', 'Wed', 'no', 'yes']], 220, 90, { w: 110, h: 44, gap: 10 }); r.beat('One row per parcel.');
  [0, 1, 2].forEach(i => [0, 1, 2, 3].forEach(j => G.mark(i, j, 'acc2'))); r.tag('x', 'X: features', 400, 270, 'acc2'); r.beat('What the model may look at: the features, X.');
  [0, 1, 2].forEach(i => G.mark(i, 4, 'hot')); r.tag('y', 'y: target', 700, 270, 'hot'); r.beat('The answer it has to learn: the target, y.');
  const L = lanes(r, 'l', ['time'], { x: 190, y: 350, T: 10, w: 740 }); L.put(0, 0, 6, 'known before 20:00', 'good'); r.beat('Each feature as it was at the cut-off time …');
  L.put(0, 6, 10, 'happened later: forbidden', 'bad'); r.beat('… and nothing that became known later.', null, BAD);
});
const mwHeart = play(r => {
  obj(r, 'm', 'a model that remembers', [['parcel 81', 'late'], ['parcel 82', 'on time'], ['parcel 83', 'late']], 230, 130, 260); r.beat('This model simply keeps all the examples.');
  cell(r, 'q', 'parcel 82?', 560, 80, 130, ''); r.go('q', 'm', ''); cell(r, 'a', 'on time', 800, 80, 120, 'good'); r.go('m', 'a', ''); r.beat('Asked about them it is always right: 100 %.');
  cell(r, 'q2', 'parcel 10001?', 560, 180, 150, 'hot'); r.go('q2', 'm', ''); cell(r, 'a2', 'no idea', 800, 180, 120, 'bad'); r.go('m', 'a2', '', 'bad'); r.beat('Asked about a new one it knows nothing.', null, BAD);
  const B = bars(r, 'b', [['training', 119, '0.99', 'good'], ['test', 84, '0.70', 'bad']], 420, { x: 380, step: 200, w: 100 }); B.put(0); r.beat('So the score on the training data only measures memory.');
  B.put(1); r.beat('The gap to unseen data shows the overfitting.', null, BAD);
});
const mwParts = play(r => {
  box(r, 'T', 330, 100, 460, 90, GREEN, 'training 70 %'); r.beat('On this part the model learns.');
  box(r, 'V', 660, 100, 170, 90, AMB, 'validation 15 %', 'hot'); r.beat('On this part you choose between fifty models.');
  box(r, 'E', 850, 100, 170, 90, VIO, 'test 15 %', 'acc2'); r.beat('And this part stays in the drawer.');
  ['0.71', '0.68', '0.74', '0.70'].forEach((v, i) => cell(r, 'm' + i, 'model ' + (i + 1) + ': ' + v, 190 + i * 200, 240, 160, '')); r.beat('Each model gets a number on the validation part.');
  r.set('m2', { s: 'good' }); r.go('m2', 'V', ''); r.beat('The best one is chosen. It is a little lucky as well.');
  cell(r, 'z', '0.71 on test', 850, 340, 150, 'good'); r.go('m2', 'z', 'once'); r.beat('The honest number comes from the test part, once.');
  r.tag('t', 'choose on test → the luckiest wins, the number is too good', 460, 410, 'bad'); r.beat('Whoever chooses on the test set takes the exam fifty times.', null, BAD);
});
const mwSplit = play(r => {
  const A = r.arr('d', ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'], 260, 70, { w: 70, idx: false }); r.tag('l1', 'shuffled', 120, 70, 'dim'); A.mark([0, 2, 3, 5, 6], 'good'); A.mark([1, 4], 'hot'); r.beat('Shuffled: learn from Wednesday, be tested on Tuesday.');
  r.tag('s', 'Wednesday knows Tuesday’s storm', 500, 120, 'bad'); r.beat('But in production nobody knows the future.', null, BAD);
  const B = r.arr('e', ['Mo', 'Tu', 'We', 'Th', '', 'Sa', 'Su'], 260, 190, { w: 70, idx: false }); r.tag('l2', 'by time', 120, 190, 'dim'); B.mark([0, 1, 2, 3], 'good'); B.mark([5, 6], 'hot'); r.beat('So learn from the past, leave a gap, test on the future.');
  ['A', 'A', 'B', 'B', 'C', 'C'].forEach((v, i) => cell(r, 'g' + i, 'shop ' + v, 260 + i * 110, 300, 95, [0, 2, 4].includes(i) ? 'good' : 'hot')); r.tag('l3', 'shuffled', 120, 300, 'dim'); r.beat('The same shop on both sides: the model just recognises it. 95 %.', null, BAD);
  ['A', 'A', 'B', 'B', 'C', 'C'].forEach((v, i) => cell(r, 'k' + i, 'shop ' + v, 260 + i * 110, 390, 95, i < 4 ? 'good' : 'hot')); r.tag('l4', 'by group', 120, 390, 'dim'); r.beat('Whole shops held back: 50 %. That is the truth for new shops.');
});
const mwLeak = play(r => {
  const L = lanes(r, 'l', ['parcel 81'], { x: 180, y: 70, T: 10, w: 760 }); L.put(0, 0, 3, 'km, kg, rain', 'good'); L.put(0, 3, 4.4, '20:00', 'hot'); r.beat('At 20:00 the prediction is made.');
  L.put(0, 5, 7, 'late', ''); L.put(0, 7.4, 10, 'complaint', 'bad'); r.beat('The complaint is written down days later.');
  const B = bars(r, 'b', [['without', 80, '0.8', ''], ['with complaint', 100, '1.0', 'bad'], ['production', 78, '0.8', 'dim']], 290, { x: 250, step: 180, w: 90 }); B.put(0); B.put(1); r.beat('In training it betrays the answer: a perfect score.', null, BAD);
  B.put(2); r.beat('In production the column is always empty at 20:00.');
  cell(r, 'n', 'noise, 20 columns chosen on ALL rows', 300, 380, 330, 'bad'); cell(r, 'n1', 'over 80 %', 640, 380, 120, 'bad'); r.go('n', 'n1', '', 'bad'); r.beat('The quiet kind: something was calculated before the split.', null, BAD);
  cell(r, 'o', 'chosen on the training part only', 300, 450, 330, 'good'); cell(r, 'o1', 'about 50 %', 640, 450, 120, 'good'); r.go('o', 'o1', ''); r.beat('Learned from the training part only, noise stays noise.');
});
const mwBase = play(r => {
  const A = r.arr('p', ['ok', 'ok', 'ok', 'late', 'ok', 'ok', 'ok', 'ok', 'late', 'ok', 'ok'], 160, 80, { w: 60, idx: false }); r.beat('Two of eleven parcels are late, about 18 %.');
  cell(r, 'd', 'always “on time”', 260, 180, 180, 'hot'); A.mark([0, 1, 2, 4, 5, 6, 7, 9, 10], 'good'); A.mark([3, 8], 'bad'); r.beat('A constant that never looks at a parcel is right nine times.');
  const B = bars(r, 'b', [['constant', 123, '82 %', ''], ['clever model', 125, '83 %', 'hot'], ['rule of today', 129, '86 %', 'good']], 410, { x: 360, step: 180, w: 100 }); B.put(0); r.beat('So the scale does not begin at 0 %, but at 82 %.');
  B.put(1); r.beat('A model with 83 % is hardly better than doing nothing.', null, BAD);
  B.put(2); r.beat('And if a simple rule is better, take the rule.');
});
const mwMetric = play(r => {
  r.tag('h1', 'accuracy', 480, 40, 'dim'); r.tag('h2', 'euros per parcel', 740, 40, 'hot');
  [['never warn', '0.82', '1.78 €', 'good', 'bad'], ['always warn', '0.18', '1.00 €', 'bad', ''], ['over 500 km', '0.73', '0.81 €', '', ''], ['distance or rain', '0.66', '0.71 €', '', 'good']].forEach(([n, a, c, s1, s2], i) => { cell(r, 'n' + i, n, 210, 90 + i * 70, 200, ''); cell(r, 'a' + i, a, 480, 90 + i * 70, 110, s1); cell(r, 'c' + i, c, 740, 90 + i * 70, 130, s2); r.beat(['Never warning has the best accuracy of all …', 'Always warning is almost always wrong, and still cheaper.', 'A rule with the distance is better again.', 'The cheapest one has a poor accuracy.'][i], null, i ? S : BAD); });
  r.tag('t', 'needless warning 1 € · surprised customer 10 €', 500, 390, 'hot'); r.beat('The errors do not cost the same, so do not count them alike.');
});
const mwLoop = play(r => {
  net(r, { d: [150, 90, 'data', '', 110], b: [330, 90, 'baseline', '', 120], m: [520, 90, 'model', '', 110], n: [700, 90, 'number', '', 110], e: [700, 230, 'read 50 errors', '', 160], f: [330, 230, 'new column', '', 140] }, [['d', 'b'], ['b', 'm'], ['m', 'n']]); r.beat('First the whole way, even if every part is poor.');
  r.edge('n', 'e', 'line>'); r.set('e', { s: 'hot' }); r.go('n', 'e', ''); r.beat('Then read the wrong predictions, one by one.');
  cell(r, 'i', '24 of 50 go to islands', 700, 320, 210, 'hot'); r.beat('And suddenly you see it: islands.');
  r.edge('e', 'f', 'line>'); r.edge('f', 'd', 'line>'); r.set('f', { v: 'column: ferry', s: 'good' }); r.go('e', 'f', ''); r.go('f', 'd', ''); r.beat('The remedy is a new column, not another setting.');
  r.tag('t', 'data > features > algorithm > settings', 300, 390, 'good'); r.beat('In this order the effort usually pays.');
});
const mwRight = play(r => {
  choose(r, [['many examples with answers?', '10,000 parcels', 'Two hundred would not be enough.'], ['is the rule too complicated to write?', 'distance, rain, day …', 'If it stands in the contract, write an if.'], ['are mistakes bearable?', 'a needless message', 'If each mistake is dangerous, a person has to decide.'], ['is it decided often?', 'every evening, 3,000 times', 'For one decision a year nobody needs a model.']], 'A model has to earn its place. Four questions.', 'Four times yes. And keep a small group without warnings, to see the truth.', { w: 330, aw: 260 });
});
const mwCase = play(r => {
  const L = lanes(r, 'l', ['100 days'], { x: 200, y: 60, T: 100, w: 740 }); L.put(0, 0, 70, 'learn: 7,000 parcels', 'good'); L.put(0, 70, 85, 'choose', 'hot'); L.put(0, 85, 100, 'test', 'acc2'); r.beat('100 days, cut by time: 70, 15 and 15.');
  const B = bars(r, 'b', [['never warn', 178, '1.78', 'bad'], ['over 300 km', 82, '0.82', ''], ['over 500 km', 81, '0.81', ''], ['dist. or rain', 71, '0.71', 'good']], 340, { x: 200, step: 140, w: 80 }); B.put(0); r.beat('On the validation days: never warning costs 1.78 € per parcel.');
  B.put(1); B.put(2); r.beat('Simple rules halve the costs.'); B.put(3); r.beat('The best one looks at distance and rain: 0.71 €.');
  cell(r, 'z', 'test: 0.74 €', 830, 200, 150, 'good'); r.go('b3', 'z', 'once'); r.beat('Then once on the test days: 0.74. A little worse, that is normal.');
  cell(r, 'y', 'without: 1.73 €', 830, 270, 150, 'bad'); r.tag('t', '99,000 € a month, with one if', 830, 330, 'hot'); r.beat('This is the baseline that a real model has to beat.');
});
const mwEnd = play(r => {
  cell(r, 'c', '“99 % accuracy!”', 500, 45, 200, 'hot'); r.beat('What do you ask before you believe it?');
  stairs(r, ['how rare is the class?', 'does a column know the future?', 'calculated before the split?', 'same customers on both sides?', 'how often was the test used?'], ['With 1 % fraud, “never fraud” has 99 % too.', 'Complaint, refund, status “closed”: written down later.', 'A mean or a choice of columns over all rows is enough.', 'Then the model only recognises them.', 'Fifty times? Then the luckiest one won.'], ['hot', 'bad', 'bad', 'bad', 'bad'], { w: 280, y: 110 });
  r.tag('t', 'only then talk about algorithms', 500, 455, 'good'); r.beat('Five questions, and none of them is about the algorithm.');
});

export default {
  'ml-workflow': { "Late again": mwSetup, "The question": mwQuestion, "The table": mwTable, "By heart": mwHeart, "Three parts": mwParts, "The random split": mwSplit, "Leakage": mwLeak, "The baseline": mwBase, "The metric": mwMetric, "The loop": mwLoop, "Is ML right here?": mwRight, "The first week": mwCase, "The rules": mwEnd },
};
