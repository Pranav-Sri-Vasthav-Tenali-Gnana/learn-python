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

/* ---------- sklearn-pipelines ---------- */
const spSetup = play(r => {
  cell(r, 'a', 'kg = missing', 140, 200, 130, 'acc2'); cell(r, 'n', 'notebook: fill 3.5', 400, 110, 190, ''); cell(r, 's', 'service: fill 0', 400, 290, 190, ''); cell(r, 'm', 'the same model', 660, 200, 160, 'hot'); r.beat('One model, but the preparation was written twice.');
  r.go('a', 'n', ''); r.go('n', 'm', '3.5'); cell(r, 'x', '31 % late', 880, 110, 120, 'good'); r.go('m', 'x', ''); r.beat('The notebook fills the gap with the median.');
  r.go('a', 's', ''); r.go('s', 'm', '0', 'bad'); cell(r, 'y', '12 % late', 880, 290, 120, 'bad'); r.go('m', 'y', '', 'bad'); r.beat('The service fills it with 0. Another answer, and no error message.', null, BAD);
  r.del('n', 's'); box(r, 'P', 530, 200, 430, 130, GREEN, 'one object'); inn(r, 'f', 'fill 3.5', 400, 205, 110, 'good'); r.set('m', { over: 1 }); r.go('a', 'f', ''); r.go('f', 'm', ''); r.del('y'); r.beat('The remedy: preparation and model in one object.');
  r.tag('t', 'trained together · stored together · raw rows in', 500, 330, 'good'); r.beat('Then nothing is left that the service could do differently.');
});
const spVerbs = play(r => {
  obj(r, 'o', 'StandardScaler', [['with_mean', 'True']], 480, 110, 230); r.beat('A new object only knows its parameters.');
  cell(r, 'd', 'X_train: 1, 3', 150, 110, 140, 'acc2'); r.go('d', 'o', 'fit'); r.set('o', { rows: [['with_mean', 'True', ''], ['mean_', '2.0', 'good'], ['scale_', '1.0', 'good']] }); r.beat('fit learns. What it learned gets an underscore at the end.');
  cell(r, 'x', '5', 150, 270, 70, ''); r.go('x', 'o', 'transform'); cell(r, 'z', '(5 − 2) / 1 = 3', 800, 110, 160, 'good'); r.go('o', 'z', ''); r.beat('transform uses it and changes the table.');
  obj(r, 'm', 'LogisticRegression', [['coef_', '[1.4]'], ['classes_', '[0, 1]']], 480, 310, 230); r.go('z', 'm', 'predict_proba'); cell(r, 'p', '0.69  0.31', 800, 310, 130, 'good'); r.go('m', 'p', ''); r.beat('A model has predict instead. One column per class.');
  r.tag('t', 'over a hundred algorithms, the same three verbs', 500, 420, 'hot'); r.beat('So you change the algorithm by changing one line.');
});
const spFit = play(r => {
  cell(r, 'a', 'train: 100, 500, 900 km', 220, 80, 230, 'acc2'); cell(r, 'm', 'mean 500', 520, 80, 120, 'good'); r.go('a', 'm', 'fit'); r.beat('The mean is learned from the training rows.');
  cell(r, 'x', 'new: 620 km', 220, 170, 150, ''); cell(r, 'y', '+120 from the mean', 780, 170, 190, 'good'); r.go('x', 'm', ''); r.go('m', 'y', 'transform'); r.beat('A new row is compared with this mean.');
  cell(r, 'x2', 'new: 620 km', 220, 280, 150, ''); cell(r, 'm2', 'mean 620', 520, 280, 120, 'bad'); r.go('x2', 'm2', 'fit_transform', 'bad'); r.beat('With fit_transform the single row makes its own mean.', null, BAD);
  cell(r, 'y2', '0', 780, 280, 80, 'bad'); r.go('m2', 'y2', '', 'bad'); r.beat('The result is 0, for each parcel in the world.', null, BAD);
  r.tag('t', 'fit_transform: training only · transform: everything else', 500, 380, 'hot'); r.beat('No error appears. Only the answers are all the same.');
});
const spPipe = play(r => {
  const p = pipe(r, 'p', ['X_train', 'scale', 'model'], 90, { x: 220, step: 270, w: 150 }); r.tag('l1', 'fit', 80, 90, 'hot'); r.beat('A list of steps, and the table walks through it.');
  p.go(1, ''); r.set('p1', { v: 'scale: learns' }); p.mark(1, 'good'); r.beat('While fitting, each step learns first …');
  p.go(2, 'changed'); r.set('p2', { v: 'model: learns' }); p.mark(2, 'good'); r.beat('… then changes the table and hands it on.');
  const q = pipe(r, 'q', ['481,500 m, 3 kg', 'only changes', 'only answers', '“fine”'], 230, { x: 160, step: 230, w: 160 }); r.tag('l2', 'predict', 50, 185, 'hot'); q.go(1, ''); q.go(2, ''); q.go(3, ''); q.mark(3, 'good'); r.beat('While predicting nothing is learned any more.');
  cell(r, 'u', 'without scaling: “late”', 740, 330, 230, 'bad'); r.tag('t', '300,000 metres drown 27 kilograms', 370, 330, 'bad'); r.beat('Without the first step the metres alone would decide.', null, BAD);
});
const spColumns = play(r => {
  ['km', 'kg', 'city', 'note'].forEach((n, i) => cell(r, 'c' + i, n, 130, 70 + i * 80, 90, '')); r.beat('Four columns arrive.');
  cell(r, 'n', 'fill + scale', 420, 110, 150, 'good'); r.go('c0', 'n', ''); r.go('c1', 'n', ''); r.beat('The numbers go one way …');
  cell(r, 'e', 'one-hot', 420, 230, 150, 'acc2'); r.go('c2', 'e', ''); r.beat('… and the city goes another one.');
  r.set('c3', { s: 'dim' }); cell(r, 'x', 'dropped', 420, 310, 110, 'dim'); r.go('c3', 'x', '', 'bad'); r.beat('What nobody mentioned is dropped.');
  ['km', 'kg', 'kg missing', 'Berlin', 'Lyon', 'Oslo'].forEach((n, i) => cell(r, 'o' + i, n, 760, 50 + i * 55, 140, i < 3 ? 'good' : 'acc2')); r.go('n', 'o1', ''); r.go('e', 'o4', ''); r.beat('Side by side again: six columns, only numbers.');
  r.tag('t', 'chosen by name, so the order of the request does not matter', 500, 400, 'hot'); r.beat('And if km is missing, you get a clear error.');
});
const spMissing = play(r => {
  const A = r.arr('k', ['2', '?', '3', '4', '?', '5000'], 280, 80, { w: 80, idx: false }); r.tag('l', 'kg', 180, 80, 'dim'); A.mark([1, 4], 'bad'); r.beat('Two weights are missing. The model cannot calculate with that.', null, BAD);
  cell(r, 'a', 'mean 1252', 330, 180, 130, 'bad'); cell(r, 'b', 'median 3.5', 620, 180, 130, 'good'); r.beat('The median does not care about the typing error of 5000.');
  r.go('b', 'k1', ''); r.go('b', 'k4', ''); A.put(1, '3.5', 'good'); A.put(4, '3.5', 'good'); r.beat('The gaps get the median of the training rows.');
  r.arr('m', ['0', '1', '0', '0', '1', '0'], 280, 290, { w: 80, idx: false }); r.tag('l2', 'was missing', 150, 290, 'hot'); r.set('m1', { s: 'hot' }); r.set('m4', { s: 'hot' }); r.beat('An extra column remembers where the gaps were.');
  r.tag('t', 'never on the scales → late more often', 500, 370, 'hot'); r.beat('For often the gap itself says something.');
});
const spUnknown = play(r => {
  cell(r, 'a', 'Berlin = 1, Lyon = 2, Oslo = 3', 500, 50, 300, 'bad'); r.beat('Is Oslo three times Berlin? For a linear model: yes.', null, BAD);
  ['Berlin', 'Lyon', 'Oslo'].forEach((n, i) => r.tag('h' + i, n, 480 + i * 130, 120, 'acc2')); const G = r.grid('g', [['1', '0', '0'], ['0', '0', '1']], 480, 170, { w: 100, h: 44, gap: 30 }); cell(r, 'r0', 'Berlin', 220, 170, 110, ''); cell(r, 'r1', 'Oslo', 220, 244, 110, ''); G.mark(0, 0, 'good'); G.mark(1, 2, 'good'); r.beat('So one column per city, with a single 1.');
  cell(r, 'q', 'Rome', 220, 340, 110, 'hot'); r.beat('Then Rome arrives. It was never in the training data.');
  cell(r, 'e', 'ValueError in the night', 610, 340, 240, 'bad'); r.go('q', 'e', 'default', 'bad'); r.beat('By default this is an error, because of one parcel.', null, BAD);
  r.del('e'); ['0', '0', '0'].forEach((v, i) => cell(r, 'z' + i, v, 480 + i * 130, 340, 100, 'good')); r.go('q', 'z0', 'ignore'); r.beat('With ignore there are three zeros, and the other columns answer.');
});
const spScale = play(r => {
  cell(r, 'a', 'nearest neighbour', 250, 60, 190, 'acc2'); cell(r, 'b', 'tree', 740, 60, 120, 'acc2'); r.beat('Two models, two ways of calculating.');
  cell(r, 'a1', '5 km + 20 kg', 250, 150, 200, ''); cell(r, 'b1', 'km > 500 ?', 740, 150, 200, ''); r.go('a', 'a1', ''); r.go('b', 'b1', ''); r.beat('One adds up distances over all columns, the other asks one column.');
  r.set('a1', { v: '5000 m + 20 kg', s: 'bad' }); r.beat('In metres the distance drowns the weight.', null, BAD);
  r.set('b1', { v: 'm > 500000 ?', s: 'good' }); r.beat('The tree merely shifts its limit. The same rows go left and right.');
  cell(r, 'a2', 'scale it', 250, 250, 140, 'good'); cell(r, 'b2', 'leave it', 740, 250, 140, 'good'); r.beat('So: scale for distances and weights, not for trees.');
  r.tag('t', 'price → log · date → weekday, hour · text → words', 500, 340, 'hot'); r.beat('Other columns need other treatment, in the same pipeline.');
});
const spSearch = play(r => {
  ['C = 0.001', 'C = 0.1', 'C = 10'].forEach((n, i) => r.tag('h' + i, n, 330 + i * 150, 40, 'acc2')); ['median', 'mean'].forEach((n, i) => r.tag('v' + i, n, 180, 90 + i * 60, 'acc2'));
  const G = r.grid('g', [['?', '?', '?'], ['?', '?', '?']], 330, 90, { w: 130, h: 44, gap: 20 }); r.beat('Three values times two strategies: six candidates.');
  ['valid', 'train', 'train', 'train', 'train'].forEach((n, i) => cell(r, 'f' + i, n, 200 + i * 130, 240, 115, i ? 'good' : 'hot')); r.beat('Each one is trained five times, with another fifth held back.');
  r.set('f0', { v: 'train', s: 'good' }); r.set('f1', { v: 'valid', s: 'hot' }); r.tag('p', 'median, mean, cities: learned anew from the four green parts', 460, 295, 'good'); r.beat('The whole pipeline starts from zero, so nothing leaks.');
  [['.61', '.70', '.70'], ['.61', '.69', '.70']].forEach((w, i) => w.forEach((v, j) => G.set(i, j, v))); G.mark(0, 1, 'good'); r.beat('The best average wins.');
  cell(r, 'e', '3 · 2 · 5 + 1 = 31 fits', 460, 370, 230, 'hot'); r.beat('One last fit on all training rows gives the finished object.');
});
const spOwn = play(r => {
  r.code(20, 40, 440, 'class Clip(TransformerMixin, BaseEstimator):\n    def __init__(self, high=0.99):\n        self.high = high\n    def fit(self, X, y=None):\n        self.high_ = np.quantile(X, self.high, axis=0)\n        return self\n    def transform(self, X):\n        return np.minimum(X, self.high_)'); obj(r, 'o', 'Clip', [['high', '0.8']], 760, 90, 170); r.beat('The constructor only stores.', 2);
  cell(r, 'x', '1, 2 … 9, 5000', 760, 230, 160, 'acc2'); r.go('x', 'o', 'fit'); r.set('o', { rows: [['high', '0.8', ''], ['high_', '8.2', 'good']] }); r.beat('fit learns the limit: 80 % of the weights lie below 8.2.', 4);
  r.beat('It returns self, so that calls can be chained.', 5);
  cell(r, 'n', '9999', 640, 330, 90, 'bad'); cell(r, 'z', '8.2', 880, 330, 90, 'good'); r.go('n', 'z', 'transform'); r.beat('transform cuts the typing error and changes nothing in the object.', 7);
  r.tag('t', 'fit_transform and get_params come from the parents', 730, 400, 'dim'); r.beat('The rest is inherited.', 0);
});
const spClone = play(r => {
  obj(r, 'a', 'Clip (fitted)', [['high', '0.8'], ['high_', '8.2']], 200, 110, 190); cell(r, 'g', 'get_params', 480, 110, 130, 'hot'); r.go('a', 'g', ''); r.beat('The search needs 30 fresh copies. It reads the parameters …');
  obj(r, 'b', 'Clip (new)', [['high', '0.8']], 780, 110, 170, 'good'); r.go('g', 'b', 'high=0.8'); r.beat('… and builds a new object. What was learned stays behind.');
  obj(r, 'c', 'a wrong one', [['limits', '(0.01, 0.8)']], 200, 300, 200, 'bad'); r.beat('This constructor stored the arguments under another name.', null, BAD);
  cell(r, 'e', "AttributeError: no 'low'", 560, 300, 230, 'bad'); r.go('c', 'e', 'get_params', 'bad'); r.beat('clone looks for “low” and finds nothing.', null, BAD);
  r.tag('t', 'store unchanged, under the same name; check in fit', 500, 400, 'good'); r.beat('That is why the constructor must not be clever.');
});
const spService = play(r => {
  obj(r, 'q', 'request', [['city', 'Rome'], ['km', '700'], ['kg', 'null']], 160, 130, 180); r.beat('Other order, a new city, no weight.');
  cell(r, 'p', 'Pydantic', 380, 130, 120, 'acc2'); r.go('q', 'p', ''); r.beat('The types are checked at the door.');
  box(r, 'B', 640, 130, 250, 130, GREEN, 'late.joblib'); inn(r, 'i', 'fill, scale, encode', 640, 125, 190, 'good', 34); inn(r, 'm', 'model', 640, 165, 190, 'good', 34); r.go('p', 'i', 'one row'); r.beat('The rest is inside one object.');
  cell(r, 'o', '0.31', 880, 130, 90, 'good'); r.go('m', 'o', ''); r.beat('Out comes a probability. The service knows no median.');
  cell(r, 't1', '10 rows with known answers', 330, 320, 250, 'hot'); cell(r, 't2', 'same answers?', 640, 320, 150, 'good'); r.go('t1', 'B', ''); r.go('B', 't2', ''); r.beat('And a test with ten known rows finds every difference.');
});
const spEnd = play(r => {
  cell(r, 'r', 'raw row', 90, 200, 100, 'acc2'); cell(r, 'i', 'fill', 270, 120, 90, 'good'); cell(r, 's', 'scale', 420, 120, 90, 'good'); cell(r, 'e', 'encode', 345, 280, 110, 'good'); cell(r, 'm', 'model', 620, 200, 110, 'good'); cell(r, 'o', '31 %', 840, 200, 90, 'hot'); r.edge('r', 'i', 'line>'); r.edge('i', 's', 'line>'); r.edge('r', 'e', 'line>'); r.edge('s', 'm', 'line>'); r.edge('e', 'm', 'line>'); r.edge('m', 'o', 'line>'); r.beat('One object from the raw row to the answer.');
  r.go('r', 'i', 'km, kg'); r.go('i', 's', ''); r.go('s', 'm', ''); r.beat('Numbers are filled and scaled.'); r.go('r', 'e', 'city'); r.go('e', 'm', ''); r.beat('Categories become columns.'); r.go('m', 'o', ''); r.beat('The model sees only numbers.');
  cell(r, 'a', 'no leakage in training', 300, 390, 230, 'good'); cell(r, 'b', 'no skew in production', 660, 390, 230, 'good'); r.beat('It prevents two errors for the same reason: everything exists once.');
});

/* ---------- model-evaluation ---------- */
const evSetup = play(r => {
  const A = r.arr('p', ['ok', 'ok', 'ok', 'ok', 'ok', 'ok', 'late', 'ok', 'ok', 'ok', 'ok', 'ok'], 150, 80, { w: 56, idx: false }); r.beat('Almost all parcels arrive on time. One is late.');
  cell(r, 'm', 'a model that never warns', 320, 180, 230, 'hot'); r.beat('This model is silent for every parcel.');
  A.mark([0, 1, 2, 3, 4, 5, 7, 8, 9, 10, 11], 'good'); cell(r, 'a', '97 % accuracy', 700, 180, 160, 'good'); r.go('m', 'a', ''); r.beat('It is right almost always. 97 %!');
  A.mark(6, 'bad'); cell(r, 'z', 'late parcels found: 0', 700, 260, 210, 'bad'); r.beat('But it does not find what we are looking for.', null, BAD);
  cell(r, 'x', 'needless warning', 320, 350, 180, ''); cell(r, 'y', 'missed parcel', 620, 350, 180, ''); r.beat('So count the two mistakes separately.');
});
const evCounts = play(r => {
  const v = ['.95', '.80', '.70', '.60', '.40', '.35', '.30', '.25', '.20', '.15', '.10', '.05'], late = [0, 1, 3, 6]; const A = r.arr('s', v, 130, 70, { w: 58, idx: false }); late.forEach(i => r.tag('l' + i, 'late', A.X(i), 112, 'hot')); r.beat('Twelve parcels, sorted by the score. Four are late.');
  r.tag('c', 'limit 0.5', 361, 25, 'acc2'); r.beat('The model warns for the four with 0.5 or more.');
  const F = (id, t, x, y, s) => cell(r, id, t, x, y, 230, s, 50); A.mark([0, 1, 3], 'good'); F('tp', 'TP 3: warned, late', 650, 280, 'good'); r.beat('Three warnings are right: true positives.');
  A.mark(2, 'bad'); F('fp', 'FP 1: warned for nothing', 650, 200, 'bad'); r.beat('One warning was needless: a false positive.', null, BAD);
  A.mark(6, 'bad'); F('fn', 'FN 1: late, nobody said it', 390, 280, 'bad'); r.beat('One late parcel was missed: a false negative.', null, BAD);
  A.mark([4, 5, 7, 8, 9, 10, 11], 'dim'); F('tn', 'TN 7: rightly silent', 390, 200, 'good'); r.tag('h1', 'on time', 210, 200, 'dim'); r.tag('h2', 'late', 210, 280, 'dim'); r.beat('And seven times it was rightly silent. That is the confusion matrix.');
});
const evTwo = play(r => {
  box(r, 'W', 380, 180, 380, 210, AMB, 'all warnings', 'hot'); box(r, 'L', 620, 180, 380, 210, VIO, 'all late parcels', 'acc2'); inn(r, 'f', 'FP 1', 260, 190, 90, 'bad'); inn(r, 't', 'TP 3', 500, 190, 100, 'good'); inn(r, 'n', 'FN 1', 740, 190, 90, 'bad'); r.beat('Two sets that overlap: the warnings and the late parcels.');
  cell(r, 'p', 'precision = 3 / (3 + 1) = 0.75', 280, 340, 300, 'hot'); r.go('t', 'p', ''); r.go('f', 'p', '', 'bad'); r.beat('Precision: how many of the warnings are right?');
  cell(r, 'q', 'recall = 3 / (3 + 1) = 0.75', 720, 340, 300, 'acc2'); r.go('t', 'q', ''); r.go('n', 'q', '', 'bad'); r.beat('Recall: how many of the late ones were found?');
  cell(r, 'g', 'F1: 1.0 and 0.1 → 0.18', 500, 420, 260, ''); r.beat('F1 joins them and stays near the smaller one.');
});
const evLimit = play(r => {
  const v = ['.95', '.80', '.70', '.60', '.40', '.35', '.30', '.25', '.20', '.15', '.10', '.05'], late = [0, 1, 3, 6]; const A = r.arr('s', v, 130, 90, { w: 58, idx: false }); late.forEach(i => r.tag('l' + i, 'late', A.X(i), 132, 'hot'));
  cell(r, 'p', 'precision', 330, 230, 200, ''); cell(r, 'q', 'recall', 640, 230, 200, ''); const cut = (n, t, p, q, s1, s2, c) => { for (let i = 0; i < 12; i++) r.set('s' + i, { s: i < n ? (late.includes(i) ? 'good' : 'bad') : '' }); r.put('x', { k: 'ptr', l: t, x: A.X(n - 1) + 33, y: 170, s: 'hot' }); r.set('p', { v: 'precision ' + p, s: s1 }); r.set('q', { v: 'recall ' + q, s: s2 }); r.beat(c); };
  r.beat('The scores stay the same. We only move the limit.');
  cut(4, '0.5', '0.75', '0.75', '', '', 'At 0.5: both 0.75.');
  r.del('x'); cut(1, '0.9', '1.00', '0.25', 'good', 'bad', 'At 0.9: a single warning, and it is right. Three are missed.');
  r.del('x'); cut(7, '0.3', '0.57', '1.00', 'bad', 'good', 'At 0.3: all are found, with three false alarms.');
  cell(r, 'e', 'warn if p · 10 € > 1 €', 485, 320, 250, 'hot'); r.beat('Which limit is right is decided by the costs: here 0.1.');
});
const evRoc = play(r => {
  const x0 = 120, y0 = 400, X = f => x0 + f * 300, Y = t => y0 - t * 300, P = [[0, 0], [0, .25], [0, .5], [.125, .5], [.125, .75], [.25, .75], [.375, .75], [.375, 1], [1, 1]]; dot(r, 'o', '', X(0), Y(0), 5); dot(r, 'c', '', X(1), Y(1), 5); r.edge('o', 'c', 'dash'); r.tag('ax', 'needless warnings →', 270, 430, 'dim'); r.tag('ay', 'recall ↑', 60, 90, 'dim'); r.beat('Try all limits. A guessing model lies on the diagonal.');
  P.forEach(([f, t], i) => { if (!i) return; if (i < P.length - 1) dot(r, 'd' + i, '', X(f), Y(t), 5, 'good'); r.edge(i > 1 ? 'd' + (i - 1) : 'o', i < P.length - 1 ? 'd' + i : 'c', 'ok'); }); r.beat('Each late parcel goes up a step, each punctual one a step to the right.');
  cell(r, 'a', 'late: 0.80', 640, 100, 130, 'hot'); cell(r, 'b', 'punctual: 0.40', 850, 100, 150, ''); r.edge('a', 'b', 'ok', '>'); r.beat('Easier: take one late and one punctual parcel. Is the late one higher?');
  cell(r, 'a2', 'late: 0.30', 640, 180, 130, 'hot'); cell(r, 'b2', 'punctual: 0.70', 850, 180, 150, ''); r.edge('a2', 'b2', 'bad', '<'); r.beat('Sometimes not.', null, BAD);
  cell(r, 'z', '28 of 32 pairs = 0.875', 745, 280, 240, 'good'); r.beat('The share of pairs in the right order is the area: ROC AUC 0.875.');
  r.tag('t', 'only the order counts, not the size of the scores', 740, 350, 'hot'); r.beat('Halve all scores, and it stays the same.');
});
const evRare = play(r => {
  cell(r, 'm', 'finds 90 %, false alarm 5 %', 500, 50, 270, 'acc2'); r.beat('The same model, three kinds of world.');
  [['30 % late', '27,000 right', '3,500 false', '89 %', 'good'], ['5 % late', '4,500 right', '4,750 false', '49 %', 'hot'], ['0.1 % late', '90 right', '4,995 false', '2 %', 'bad']].forEach((d, i) => { const y = 140 + i * 80; cell(r, 'a' + i, d[0], 150, y, 130, ''); cell(r, 'b' + i, d[1], 370, y, 150, 'good'); cell(r, 'c' + i, d[2], 570, y, 150, 'bad'); cell(r, 'd' + i, d[3] + ' right', 810, y, 140, d[4]); r.go('a' + i, 'b' + i, ''); r.beat(['100,000 parcels, 30 % late: nine of ten warnings are right.', 'With 5 % every second warning is false.', 'With 0.1 % one of fifty is genuine.'][i], null, i === 2 ? BAD : S); });
  r.tag('t', 'ROC curve: the same point three times', 500, 390, 'hot'); r.beat('The ROC curve does not see the difference. Precision does.');
});
const evCalib = play(r => {
  const x0 = 110, y0 = 400, X = f => x0 + f * 330, Y = t => y0 - t * 310; dot(r, 'o', '', X(0), Y(0), 4); dot(r, 'c', '', X(1), Y(1), 4); r.edge('o', 'c', 'dash'); r.tag('ax', 'said →', 280, 430, 'dim'); r.tag('ay', 'true ↑', 55, 100, 'dim'); r.beat('What the model says against what happens. Honest ones lie on the line.');
  [[.05, .2], [.3, .4], [.5, .5], [.7, .6], [.96, .77]].forEach(([a, b], i) => dot(r, 'd' + i, '', X(a), Y(b), 8, 'bad')); r.beat('Naive Bayes exaggerates: too low below, too high above.', null, BAD);
  cell(r, 'a', 'says 0.96', 660, 90, 130, ''); cell(r, 'b', 'true: 0.77', 850, 90, 130, 'bad'); r.go('a', 'b', '', 'bad'); r.beat('Where it says 96 %, 77 % are late.', null, BAD);
  cell(r, 'k', 'CalibratedClassifierCV', 755, 190, 220, 'hot'); [[.05, .06], [.3, .31], [.5, .49], [.7, .71], [.97, .94]].forEach(([a, b], i) => r.set('d' + i, { x: X(a), y: Y(b), s: 'good' })); r.beat('A correction learned on held-back data puts them on the line.');
  cell(r, 'e', 'says 0.97', 660, 280, 130, ''); cell(r, 'f', 'true: 0.94', 850, 280, 130, 'good'); r.go('e', 'f', ''); r.beat('Now you can calculate with the percentages.');
  r.tag('t', 'the order stays, so ROC AUC notices nothing', 755, 360, 'dim'); r.beat('ROC AUC would not have shown this error.');
});
const evWeight = play(r => {
  const A = r.arr('a', ['ok', 'ok', 'ok', 'ok', 'ok', 'ok', 'ok', 'ok', 'ok', 'late'], 230, 60, { w: 56, idx: false }); A.mark(9, 'hot'); r.beat('One of ten is late.');
  cell(r, 'b', 'balanced: both count the same', 270, 160, 270, ''); cell(r, 'c', 'honest data', 740, 160, 180, ''); r.beat('Two ways to get more warnings.');
  cell(r, 'b1', 'says 60 %, true 10 %', 270, 250, 220, 'bad'); r.go('b', 'b1', '', 'bad'); r.beat('With balancing the model believes that half of all are late.', null, BAD);
  cell(r, 'c1', 'says 10 %, true 10 %', 740, 250, 220, 'good'); r.go('c', 'c1', ''); cell(r, 'c2', 'limit 0.1', 740, 340, 130, 'hot'); r.go('c1', 'c2', ''); r.beat('With honest data you just lower the limit.');
  cell(r, 'z', 'almost the same warnings', 500, 430, 230, 'good'); r.go('b1', 'z', ''); r.go('c2', 'z', ''); r.beat('The decisions are nearly the same, but only one way keeps the percentages.');
});
const evFolds = play(r => {
  const G = r.grid('g', [0, 1, 2, 3, 4].map(() => ['', '', '', '', '']), 250, 50, { w: 90, h: 40, gap: 12 }); [0, 1, 2, 3, 4].forEach(i => r.tag('t' + i, 'round ' + (i + 1), 130, 50 + i * 52, 'dim')); r.beat('Five parts, five rounds.');
  ['0.78', '0.85', '0.74', '0.83', '0.80'].forEach((v, i) => { [0, 1, 2, 3, 4].forEach(j => G.set(i, j, j === i ? 'measure' : 'train', j === i ? 'hot' : 'good')); cell(r, 'v' + i, v, 800, 50 + i * 52, 90, ''); r.go(`g${i}_${i}`, 'v' + i, ''); r.beat(['Train on four parts, measure on the fifth.', 'Next round, another part is held back.', 'A difficult part gives a worse number.', 'And so on.', 'Now every row has been measured exactly once.'][i]); });
  cell(r, 'm', 'mean 0.80, from 0.74 to 0.85', 500, 350, 280, 'good'); r.beat('The mean judges the recipe, the spread says how sure you are.');
});
const evBetter = play(r => {
  cell(r, 'a', 'model A: 0.80', 220, 60, 160, ''); cell(r, 'b', 'model B: 0.81', 220, 130, 160, 'good'); r.beat('B has one point more. Is it better?');
  const D = [3, -2, 1, -4, 2, 5, -3, -1, 4, 1]; D.forEach((d, i) => r.put('d' + i, { k: 'bar', x: 420 + i * 52, y: 110 - d * 9, w: 36, h: Math.abs(d) * 18, v: '', s: d > 0 ? 'good' : 'bad' })); r.tag('t0', 'B minus A, fold by fold', 655, 190, 'dim'); r.beat('On the same folds: sometimes B wins, sometimes A.');
  cell(r, 'c', '6 of 10: chance', 655, 240, 170, 'bad'); r.beat('Six of ten is a coin toss.', null, BAD);
  const L = lanes(r, 'l', ['A', 'B'], { x: 200, y: 320, dy: 50, T: 100, w: 720, h: 34 }); L.put(0, 65, 95, '0.65 to 0.95', ''); L.put(1, 66, 96, '0.66 to 0.96', 'good'); r.beat('The folds spread over 30 points. One point drowns in it.');
  r.tag('t', 'equally good? take the simpler one', 500, 430, 'hot'); r.beat('If you cannot tell them apart, the simpler model wins.');
});
const evReg = play(r => {
  const B = bars(r, 'b', [['parcel 1', 22, '1 h', ''], ['parcel 2', 22, '1 h', ''], ['parcel 3', 22, '1 h', ''], ['parcel 4', 198, '9 h', 'bad']], 290, { x: 150, step: 110, w: 70 }); [0, 1, 2, 3].forEach(i => B.put(i)); r.beat('Four forecasts, off by 1, 1, 1 and 9 hours.');
  cell(r, 'm', 'MAE: (1 + 1 + 1 + 9) / 4 = 3.0 h', 740, 80, 330, 'good'); r.beat('The mean absolute error: off by three hours on average.');
  cell(r, 'q', 'RMSE: √(84 / 4) = 4.6 h', 740, 150, 330, 'hot'); r.beat('Squared first, the large mistake weighs much more.');
  cell(r, 's', 'R²: 0 = as good as the mean', 740, 220, 330, ''); r.beat('R² compares with a baseline, but it is not in hours.');
  const L = lanes(r, 'l', ['arrival'], { x: 190, y: 390, T: 12, w: 740 }); L.put(0, 5, 8.5, '14 to 17 o’clock', 'good'); r.beat('For the customer a range is often the better answer.');
});
const evReport = play(r => {
  cell(r, 'x', 'ROC AUC 0.875', 200, 50, 170, 'bad'); r.beat('Nobody in the meeting can decide anything with this.', null, BAD);
  ['limit', 'messages', 'right', 'missed', 'cost per day'].forEach((h, i) => r.tag('h' + i, h, 170 + i * 165, 120, 'acc2')); [['none', '0', '0', '90', '900 €'], ['0.50', '40', '30', '60', '640 €'], ['0.12', '210', '65', '25', '460 €']].forEach((d, i) => { d.forEach((v, j) => cell(r, `c${i}_${j}`, v, 170 + j * 165, 170 + i * 60, 140, i === 2 ? 'good' : j === 4 && !i ? 'bad' : '')); r.beat(['3,000 parcels, 90 late. Without a model it costs 900 € a day.', 'The usual limit misses two thirds of them.', 'With 0.12 there are more messages and half the cost.'][i]); });
  cell(r, 'g1', 'Berlin: recall 0.78', 300, 380, 200, 'good'); cell(r, 'g2', 'islands: recall 0.20', 640, 380, 200, 'bad'); r.beat('Then look into the groups. The islands are badly served.', null, BAD);
});
const evEnd = play(r => {
  choose(r, [['what does a false alarm cost?', 'one message: 1 €', 'Cheap. So a few more of them do no harm.'], ['what does a missed case cost?', 'one call: 10 €', 'Dear. So we want to find many: recall.'], ['is the class rare?', 'yes: average precision', 'Then the ROC curve flatters.'], ['do you calculate with the percentages?', 'yes: check calibration', 'Otherwise the limit is wrong.'], ['is the difference larger than the spread?', 'only then believe it', 'Compare on the same folds.']], 'Recall or precision? Answer with prices, not with definitions.', 'Five questions, and the number has a meaning.', { w: 350, aw: 250 });
});

/* ---------- trees-boosting ---------- */
const tbPlane = (r, x0, y0, w, h, pts) => { r.put('pl', { k: 'bar', over: 1, x: x0 + w / 2, y: y0 + h / 2, w, h, c: GREY, v: '' }); pts.forEach(([a, b, late], i) => dot(r, 'pt' + i, '', x0 + a * w, y0 + h - b * h, 8, late ? 'bad' : 'good')); };
const TBP = [[.1, .2], [.2, .8], [.3, .4], [.15, .5], [.4, .9], [.5, .15], [.45, .5], [.7, .2], [.85, .35], [.78, .1], [.72, .7, 1], [.8, .9, 1], [.9, .75, 1], [.95, .6, 1], [.68, .85, 1]];
const tbSetup = play(r => {
  tbPlane(r, 90, 50, 400, 320, TBP); r.tag('ax', 'km →', 290, 395, 'dim'); r.tag('ay', 'hour ↑', 45, 60, 'dim'); r.beat('Each dot is a parcel. Red means late: far AND late in the day.');
  dot(r, 'l1', '', 90 + 180, 50, 3); dot(r, 'l2', '', 490, 330, 3); r.edge('l1', 'l2', 'bad'); r.beat('A straight line cannot cut out the corner.', null, BAD);
  r.del('l1', 'l2'); cell(r, 'q1', 'km > 500?', 740, 90, 150, 'hot'); dot(r, 'v1', '', 340, 50, 3); dot(r, 'v2', '', 340, 370, 3); r.edge('v1', 'v2', 'ok'); r.beat('A tree asks: more than 500 km?');
  cell(r, 'q2', 'hour > 14?', 740, 190, 150, 'hot'); r.edge('q1', 'q2', 'line>', 'yes'); dot(r, 'w1', '', 340, 210, 3); dot(r, 'w2', '', 490, 210, 3); r.edge('w1', 'w2', 'ok'); r.beat('And then, only for those: after 14 o’clock?');
  cell(r, 'z', 'late', 740, 290, 100, 'bad'); r.edge('q2', 'z', 'line>', 'yes'); r.beat('Two questions, and the corner is found.');
});
const tbQuestion = play(r => {
  const v = [40, 90, 150, 180, 260, 300, 420, 480, 560, 610, 700, 760], late = [0, 0, 0, 0, 1, 0, 1, 0, 1, 1, 1, 1]; const A = r.arr('k', v, 130, 90, { w: 58, idx: false }); A.mark(late.flatMap((l, i) => l ? [i] : []), 'bad'); r.tag('t', 'sorted by km, red = late', 490, 40, 'dim'); r.beat('Twelve parcels, half of them late. Impurity 0.50.');
  cell(r, 'g', 'Gini 0.50', 490, 200, 170, ''); const cut = (i, t, g, s, c) => { r.put('x', { k: 'ptr', l: t, x: A.X(i) + 33, y: 145, s: 'hot' }); r.set('g', { v: 'Gini ' + g, s }); r.beat(c); r.del('x'); };
  cut(1, '90', '0.40', '', 'Cut at 90 km: left pure, right still mixed.'); cut(3, '180', '0.25', 'good', 'Cut at 180: four pure ones on the left. Much better.'); cut(6, '420', '0.37', '', 'Cut at 420: both sides mixed again.');
  r.put('x', { k: 'ptr', l: '180', x: A.X(3) + 33, y: 145, s: 'good' }); r.set('g', { v: 'km <= 180?', s: 'good' }); r.beat('All columns, all limits are tried. The purest wins.');
  cell(r, 'l', '0 % late', 250, 300, 130, 'good'); cell(r, 'n', '6 of 8 late: ask again', 680, 300, 210, 'hot'); r.edge('g', 'l', 'line>', 'yes'); r.edge('g', 'n', 'line>', 'no'); r.beat('Then the same again inside each group.');
});
const tbProps = play(r => {
  const x0 = 110, y0 = 330; const st = [[0, 60, .1], [1, 60, .15], [2, 100, .4], [3, 180, .75], [4, 200, .8]]; st.forEach(([i, h], k) => r.put('b' + k, { k: 'bar', x: x0 + 40 + i * 82, y: y0 - h / 2, w: 80, h, v: '', s: 'good' })); r.tag('ax', 'km →', 310, 355, 'dim'); r.tag('ay', 'risk', 60, 120, 'dim'); r.beat('A tree predicts steps: one value per leaf.');
  r.put('b5', { k: 'bar', x: x0 + 40 + 5 * 82 + 20, y: y0 - 100, w: 120, h: 200, v: '', s: 'hot' }); r.tag('far', '760 … 9,000 km', 590, 355, 'hot'); r.beat('Beyond the known range the last step simply goes on.');
  [['5,000 kg?', 'just “more than 30”'], ['metres or km?', 'only the order counts'], ['far AND rain?', 'found by itself']].forEach(([a, b], i) => { cell(r, 'c' + i, a + ' ' + b, 830, 90 + i * 65, 300, 'good'); r.beat(['Outliers do not disturb it.', 'Scaling is not needed.', 'And combinations come for free.'][i]); });
});
const tbHeart = play(r => {
  tbPlane(r, 90, 50, 400, 320, [...TBP, [.25, .62, 1], [.86, .8, 0], [.55, .35, 1]]); r.beat('Real data contain accidents: a red one on the left, a green one in the corner.');
  [[170, 172], [414, 114], [290, 258]].forEach(([x, y], i) => r.put('bx' + i, { k: 'bar', over: 1, x: x + 20, y, w: 44, h: 40, c: AMB, v: '' })); r.beat('A full tree fences in each of them with extra questions.', null, BAD);
  const B = bars(r, 'b', [['training', 170, '1.0', 'good'], ['new: tree', 46, '0.27', 'bad'], ['new: line', 73, '0.43', '']], 330, { x: 610, step: 130, w: 90 }); B.put(0); r.beat('On the training data: 100 %.');
  B.put(1); B.put(2); r.beat('On new parcels it is worse than a straight line.', null, BAD);
  r.tag('t', 'max_depth, min_samples_leaf', 740, 400, 'hot'); r.beat('Limits help. But a single tree stays unstable.');
});
const tbForest = play(r => {
  cell(r, 'd', '9,000 parcels', 130, 200, 140, 'acc2'); r.beat('One table, and we want many different trees.');
  [0, 1, 2, 3].forEach(i => { cell(r, 's' + i, ['rows 1, 1, 4 …', 'rows 2, 5, 5 …', 'rows 3, 4, 7 …', 'rows 1, 6, 9 …'][i], 350, 80 + i * 80, 150, ''); r.edge('d', 's' + i, 'line>'); }); r.beat('Each tree gets a sample of its own, drawn with replacement.');
  ['km, rain', 'hour, kg', 'rain, hour', 'km, kg'].forEach((c, i) => { cell(r, 't' + i, 'tree: ' + c, 560, 80 + i * 80, 160, 'good'); r.edge('s' + i, 't' + i, 'line>'); }); r.beat('And at each question it may only look at some columns.');
  ['0.9', '0.4', '0.8', '0.7'].forEach((v, i) => cell(r, 'v' + i, v, 730, 80 + i * 80, 70, '')); r.beat('A new parcel: each tree gives an answer of its own.');
  cell(r, 'm', 'mean 0.70', 890, 200, 130, 'good'); [0, 1, 2, 3].forEach(i => r.go('v' + i, 'm', '')); r.beat('The average removes the accidents.');
  r.tag('t', 'one tree 0.27 → forest 0.49', 500, 420, 'hot'); r.beat('More trees never harm. They only cost time.');
});
const tbBoost = play(r => {
  const x = [150, 270, 390, 510], truth = [7, 9, 17, 19], Y = h => 380 - h * 14; truth.forEach((t, i) => dot(r, 'y' + i, t, x[i] - 40, Y(t), 16, 'acc2')); r.beat('Four parcels and their true hours.');
  let p = [13, 13, 13, 13]; p.forEach((v, i) => r.put('p' + i, { k: 'bar', x: x[i] + 25, y: Y(v), w: 60, h: 6, v: '', s: 'hot' })); r.tag('l', '13 h for everybody', 330, 420, 'hot'); r.beat('The first answer: the average for everybody, 13 hours.');
  cell(r, 'r', 'errors: −6 −4 +4 +6', 780, 90, 220, 'bad'); r.beat('What is left are the errors.', null, BAD);
  const steps = [[.5, 'tree 1 learns the errors: −5, −5, +5, +5', [-5, -5, 5, 5]], [.5, 'tree 2 learns what remains', [-2.5, -2.5, 2.5, 2.5]]];
  steps.forEach(([f, t, d], k) => { cell(r, 't' + k, t, 780, 170 + k * 70, 340, 'good'); p = p.map((v, i) => v + f * d[i]); p.forEach((v, i) => r.set('p' + i, { y: Y(v) })); r.beat(k ? 'The next small tree gets the remaining errors.' : 'A small tree with one question learns them. Half of it is added.'); });
  [6.8, 9.1, 16.9, 19.1].forEach((v, i) => r.set('p' + i, { y: Y(v), s: 'good' })); r.set('l', { t: 'base + rate · (tree 1 + tree 2 + …)', s: 'good' }); r.beat('After many small steps the sum fits.');
});
const tbStop = play(r => {
  const X = i => 120 + i * 95, tr = [250, 160, 95, 70, 58, 50, 44, 40], va = [290, 158, 100, 80, 82, 92, 104, 118], Y = v => 370 - v; r.tag('ay', 'error', 60, 110, 'dim'); r.tag('ax', 'number of trees →', 450, 420, 'dim');
  tr.forEach((v, i) => { dot(r, 'a' + i, '', X(i), Y(v), 6, 'good'); if (i) r.edge('a' + (i - 1), 'a' + i, 'ok'); }); r.tag('la', 'training', 870, Y(40), 'good'); r.beat('The training error falls and falls.');
  va.forEach((v, i) => { dot(r, 'b' + i, '', X(i), Y(v) - 14, 6, 'bad'); if (i) r.edge('b' + (i - 1), 'b' + i, 'bad'); }); r.tag('lb', 'validation', 870, Y(118) - 14, 'bad'); r.beat('The validation error turns round.', null, BAD);
  r.put('x', { k: 'ptr', l: 'best round', x: X(3), y: 330, s: 'hot' }); r.beat('Here the model is best. After that it learns noise.');
  cell(r, 'e', 'no progress for 10 rounds: stop', 640, 90, 300, 'hot'); r.beat('Early stopping finds this place by itself.');
  r.tag('t', 'half the learning rate → about twice as many trees', 640, 150, 'dim'); r.beat('A small rate and many trees belong together.');
});
const tbLibs = play(r => {
  const A = r.arr('v', ['12.1', '12.3', '12.4', '…', '799.8'], 150, 70, { w: 90, idx: false }); r.tag('t0', '1,000,000 different values', 700, 70, 'dim'); r.beat('A million values would mean a million limits to try.');
  ['bin 1', 'bin 2', '…', 'bin 255'].forEach((n, i) => cell(r, 'b' + i, n, 180 + i * 130, 170, 110, 'good')); A.mark([0, 1, 2, 3, 4], 'dim'); r.go('v2', 'b0', ''); r.go('v4', 'b3', ''); r.beat('All libraries sort them into at most 255 bins. That is the “Hist”.');
  [['HistGradientBoosting', 'already in scikit-learn'], ['XGBoost', 'many losses, GPU'], ['LightGBM', 'very large data'], ['CatBoost', 'many categories']].forEach(([a, b], i) => { cell(r, 'l' + i, a, 270, 250 + i * 55, 220, i ? '' : 'good'); cell(r, 'm' + i, b, 660, 250 + i * 55, 230, i ? '' : 'good'); r.beat(['Begin here: no further package.', 'The classic.', 'Grows the leaf that gains most.', 'Good with its defaults.'][i]); });
});
const tbTune = play(r => {
  stairs(r, ['number of trees: early stopping', 'size of the trees: 15 to 127 leaves', 'rows per leaf: 5 to 100', 'random rows and columns', 'at the end: a smaller learning rate'], ['First the number of trees. The validation part finds it.', 'Then how many columns one tree may combine.', 'Then how small a group may be.', 'These bring little, but they stabilise.', 'And if there is time: half the rate, twice the trees.'], ['hot', 'good', 'good', '', ''], { w: 330, y: 50, dy: 62 });
  cell(r, 'z', '30 random attempts: a few per cent', 270, 400, 310, 'good'); cell(r, 'y', 'one good new column: more', 700, 400, 260, 'hot'); r.beat('Do not expect miracles. A new column usually brings more.');
});
const tbWhy = play(r => {
  const B = bars(r, 'b', [['km', 165, '0.33', ''], ['rain', 88, '0.18', ''], ['kg', 84, '0.17', ''], ['hour', 83, '0.17', ''], ['number', 78, '0.16', 'bad']], 250, { x: 150, step: 105, w: 70 }); [0, 1, 2, 3, 4].forEach(i => B.put(i)); r.tag('t0', 'feature_importances_', 360, 30, 'dim'); r.beat('The forest’s own table. The parcel number has 16 %?', null, BAD);
  cell(r, 'c', 'km: 620, 40, 710', 800, 70, 200, ''); cell(r, 'c2', 'km: 40, 710, 620', 800, 150, 200, 'hot'); r.go('c', 'c2', 'shuffle'); r.beat('Better: shuffle one column of the test data …');
  cell(r, 'd', 'precision 0.49 → 0.29', 800, 230, 220, 'good'); r.go('c2', 'd', ''); r.beat('… and see how much worse the model gets. Distance matters.');
  B.set(0, 197, '0.20', 'good'); B.set(1, 171, '0.17', 'good'); B.set(3, 146, '0.15', 'good'); B.set(2, 9, '0.01', ''); B.set(4, 3, '0', 'dim'); r.set('t0', { t: 'permutation importance' }); r.beat('The number falls to nothing. Distance, rain and hour remain.');
  ['average 17 %', 'rain +12', 'km +20', 'Tuesday −3', '= 46 %'].forEach((v, i) => cell(r, 's' + i, v, 160 + i * 170, 370, 145, i === 4 ? 'hot' : i === 3 ? '' : 'good')); r.beat('For one parcel, SHAP divides the prediction among the columns.');
});
const tbCause = play(r => {
  cell(r, 'a', 'km', 200, 70, 100, 'good'); cell(r, 'b', 'duration', 200, 150, 120, 'good'); cell(r, 'm', 'model', 460, 110, 110, 'acc2'); r.edge('a', 'm', 'line>'); r.edge('b', 'm', 'line>'); r.edge('a', 'b', 'dash', '0.98'); r.beat('Two columns say nearly the same.');
  r.set('a', { v: 'shuffled', s: 'dim' }); r.go('b', 'm', 'steps in'); r.beat('Shuffle one, and the other steps in. Both look unimportant.', null, BAD);
  cell(r, 'x', 'express label', 200, 270, 140, ''); cell(r, 'y', 'on time', 740, 270, 110, 'good'); r.edge('x', 'y', 'dash', 'seen together'); r.beat('Express parcels are on time more often. Is it the label?');
  cell(r, 'v', 'another van', 470, 370, 140, 'hot'); r.edge('v', 'x', 'line>'); r.edge('v', 'y', 'ok>'); r.beat('No, the van. A label on every parcel would change nothing.');
  r.tag('t', 'it explains the model, not the world', 740, 130, 'hot'); r.beat('For “what happens if” you need an experiment.');
});
const tbCase = play(r => {
  const B = bars(r, 'b', [['guessing', 51, '0.17', 'dim'], ['one tree', 81, '0.27', 'bad'], ['line', 129, '0.43', ''], ['forest', 147, '0.49', 'good'], ['boosting', 147, '0.49', 'good']], 260, { x: 180, step: 160, w: 100 });
  ['Average precision on 3,000 new parcels. Guessing gives 0.17.', 'A full tree has learned by heart.', 'The straight line is not bad at all.', 'The forest finds the combinations.', 'So does boosting. Between the two there is no real difference.'].forEach((c, i) => { B.put(i); r.beat(c); });
  [['line', 'microseconds', ''], ['forest', 'many MB', 'bad'], ['boosting', 'small, fast', 'good']].forEach(([a, b, s], i) => cell(r, 'd' + i, a + ': ' + b, 210 + i * 290, 360, 240, s)); r.beat('Then size and speed decide: boosting.');
});
const tbEnd = play(r => {
  r.tag('h1', 'forest', 250, 40, 'good'); r.tag('h2', 'boosting', 740, 40, 'hot'); [0, 1, 2].forEach(i => cell(r, 'f' + i, 'big tree', 110 + i * 140, 100, 120, 'good')); cell(r, 'fm', 'average', 250, 190, 120, 'good'); [0, 1, 2].forEach(i => r.edge('f' + i, 'fm', 'line>')); r.beat('Forest: many large trees at the same time, then the average.');
  [0, 1, 2].forEach(i => { cell(r, 'g' + i, 'small', 600 + i * 140, 100, 100, 'hot'); if (i) r.edge('g' + (i - 1), 'g' + i, 'line>', 'error'); }); cell(r, 'gm', 'sum', 740, 190, 120, 'hot'); [0, 1, 2].forEach(i => r.edge('g' + i, 'gm', 'line>')); r.beat('Boosting: small trees one after the other, then the sum.');
  [['more trees never harm', 'more trees overfit'], ['hardly any tuning', 'rate, size, early stopping'], ['less variance', 'less bias']].forEach(([a, b], i) => { cell(r, 'a' + i, a, 250, 280 + i * 60, 260, 'good'); cell(r, 'b' + i, b, 740, 280 + i * 60, 260, 'hot'); r.beat(['The number of trees behaves differently.', 'The forest is hard to break, boosting wants care.', 'And that is the sentence for the interview.'][i]); });
});

/* ---------- pytorch-basics ---------- */
const ptSetup = play(r => {
  const G = r.grid('g', [0, 1, 2, 3].map(() => ['', '', '', '', '', '']), 130, 90, { w: 44, h: 44, gap: 4 }); [[1, 1], [1, 2], [2, 1], [2, 2]].forEach(([i, j]) => G.mark(i, j, 'bad')); r.tag('t', 'photo: 224 × 224 × 3', 250, 300, 'dim'); r.beat('A damaged box on a photo.');
  cell(r, 'q', 'pixel 81,204 red > 130?', 700, 90, 240, 'hot'); r.beat('A tree would ask about single pixels.');
  [[1, 1], [2, 1]].forEach(([i, j]) => G.mark(i, j, '')); [[1, 3], [2, 3]].forEach(([i, j]) => G.mark(i, j, 'bad')); r.set('q', { s: 'bad' }); r.beat('The box lies a little further to the right, and the question is worthless.', null, BAD);
  ['edges', 'tears', 'damaged box'].forEach((n, i) => { cell(r, 'l' + i, n, 700, 180 + i * 80, 160, 'good'); if (i) r.edge('l' + (i - 1), 'l' + i, 'line>'); }); r.beat('A network learns by itself what an edge is, and what a tear is.');
  r.tag('p', 'PyTorch = tensors + autograd + building blocks', 500, 430, 'hot'); r.beat('The first two we build ourselves.');
});
const ptTensor = play(r => {
  obj(r, 'x', 'x', [['shape', '(32, 10)'], ['dtype', 'float32'], ['device', 'cpu']], 170, 110, 210); r.beat('Three properties explain nearly every error message.');
  obj(r, 'w', 'W', [['shape', '(10, 4)'], ['dtype', 'float32'], ['device', 'cpu']], 470, 110, 210); r.tag('at', '@', 320, 110, 'hot'); r.beat('A layer multiplies by a matrix.');
  r.set('x', { rows: [['shape', '(32, 10)', 'hot'], ['dtype', 'float32', ''], ['device', 'cpu', '']] }); r.set('w', { rows: [['shape', '(10, 4)', 'hot'], ['dtype', 'float32', ''], ['device', 'cpu', '']] }); r.beat('The inner numbers must be equal: 10 and 10.');
  obj(r, 'y', 'x @ W + b', [['shape', '(32, 4)', 'good'], ['dtype', 'float32'], ['device', 'cpu']], 790, 110, 210); r.go('w', 'y', ''); r.beat('They disappear. 32 rows remain, with 4 outputs each.');
  cell(r, 'e1', 'cuda:0 with cpu: error', 260, 290, 240, 'bad'); cell(r, 'e2', 'float64 with float32: error', 640, 290, 270, 'bad'); r.beat('The other two must match as well.', null, BAD);
  r.tag('t', 'print(x.shape, x.dtype, x.device)', 500, 370, 'good'); r.beat('So print these three first.');
});
const ptBroad = play(r => {
  r.tag('h1', 'output (3, 1)', 130, 50, 'acc2'); [1, 2, 3].forEach((v, i) => cell(r, 'o' + i, v, 130, 140 + i * 55, 60, 'good')); r.tag('h2', 'target (3,)', 470, 40, 'acc2'); [1, 2, 3].forEach((v, i) => cell(r, 't' + i, v, 400 + i * 70, 80, 60, 'good')); r.beat('Three answers, and all three are perfect.');
  const G = r.grid('d', [[0, -1, -2], [1, 0, -1], [2, 1, 0]], 400, 140, { w: 60, h: 45, gap: 10 }); r.go('o1', 'd1_0', ''); r.go('t1', 'd0_1', ''); r.beat('But the difference stretches both: each answer against each target.');
  [[0, 1], [0, 2], [1, 0], [1, 2], [2, 0], [2, 1]].forEach(([i, j]) => G.mark(i, j, 'bad')); [0, 1, 2].forEach(i => G.mark(i, i, 'good')); r.tag('s', 'shape (3, 3)', 470, 310, 'bad'); r.beat('Nine differences instead of three.', null, BAD);
  cell(r, 'l', 'loss 1.33', 790, 140, 130, 'bad'); r.go('d1_2', 'l', 'mean', 'bad'); r.beat('The loss is 1.33 for perfect answers, and nothing reports it.', null, BAD);
  cell(r, 'q', 'output.squeeze(1)', 790, 220, 190, 'hot'); cell(r, 'l2', 'loss 0.0', 790, 300, 130, 'good'); r.go('q', 'l2', ''); r.beat('With equal shapes it is 0.');
});
const ptNeuron = play(r => {
  [0, 1, 2].forEach(i => dot(r, 'x' + i, 'x' + (i + 1), 110, 110 + i * 90, 22, 'acc2')); [0, 1, 2, 3].forEach(i => dot(r, 'h' + i, '', 340, 80 + i * 80, 20)); dot(r, 'o', 'y', 560, 200, 24); [0, 1, 2].forEach(i => [0, 1, 2, 3].forEach(j => r.edge('x' + i, 'h' + j))); [0, 1, 2, 3].forEach(j => r.edge('h' + j, 'o')); r.beat('Each line is a weight, each circle adds up what comes in.');
  r.go('x0', 'h1', ''); r.go('x1', 'h1', ''); r.go('x2', 'h1', ''); r.beat('One neuron: inputs times weights, plus a bias.');
  cell(r, 'm', 'W1 @ W2 = one matrix', 810, 90, 230, 'bad'); r.beat('Two layers without anything between are again one: a straight line.', null, BAD);
  [0, 1, 2, 3].forEach(j => r.set('h' + j, { v: '_/', s: 'hot' })); cell(r, 'q', 'ReLU: max(0, x)', 810, 170, 200, 'hot'); r.beat('So each neuron gets a bend: negative becomes 0.');
  r.set('m', { v: 'many bends = any curve', s: 'good' }); r.beat('Out of many bends any curve can be built.');
  r.tag('t', 'layers in a plain list are never trained: nn.ModuleList', 500, 400, 'dim'); r.beat('nn.Module finds the weights, if the layers are attributes.');
});
const ptDown = play(r => {
  const X = w => 120 + w * 90, Y = w => 340 - (w - 3.5) ** 2 * 20; const ws = [0, .7, 1.4, 2.1, 2.8, 3.5, 4.2, 4.9, 5.6, 6.3, 7]; ws.forEach((w, i) => { dot(r, 'c' + i, '', X(w), 340 - (w - 3.5) ** 2 * 20, 2); if (i) r.edge('c' + (i - 1), 'c' + i); });
  r.tag('ax', 'weight w →', 430, 390, 'dim'); r.tag('ay', 'loss', 60, 100, 'dim'); const low = w => 90 + (3.5 ** 2 - (w - 3.5) ** 2) * 20; ws.forEach((w, i) => r.set('c' + i, { y: low(w) })); dot(r, 'b', '', X(.3), low(.3) - 20, 14, 'hot'); r.beat('The loss for each value of a weight. We stand somewhere on the slope.');
  cell(r, 'g', 'which way is down?', 880, 90, 190, ''); r.beat('The derivative tells the direction and how steep it is.');
  [1.4, 2.2, 2.8, 3.2].forEach((w, i) => { r.set('b', { x: X(w), y: low(w) - 20 }); r.beat(['A step against the derivative. Steep: a large step.', 'And another one.', 'It gets flatter, the steps get smaller.', 'Near the bottom hardly anything changes.'][i]); });
  r.set('b', { x: X(.2), y: low(.2) - 20, s: 'bad' }); r.set('g', { v: 'learning rate too large', s: 'bad', w: 210 }); r.beat('With too large a learning rate you jump back and forth.', null, BAD);
  r.set('b', { x: X(3.5), y: low(3.5) - 20, s: 'good' }); r.set('g', { v: 'AdamW, lr = 1e-3', s: 'good' }); r.beat('A good start: AdamW with 0.001.');
});
const ptGrad = play(r => {
  net(r, { w: [120, 110, 'w = 3', 'acc2', 100], x: [120, 290, 'x = 2', 'acc2', 100], m: [380, 200, 'w · x = 6', '', 130], q: [380, 80, 'w · w = 9', '', 130], s: [640, 140, 'loss = 15', 'hot', 130] }, [['w', 'q'], ['w', 'm'], ['x', 'm'], ['q', 's'], ['m', 's']]); r.beat('Forwards: calculate, and note what came from what.');
  cell(r, 'gs', '1', 830, 140, 60, 'good'); r.go('gs', 's', ''); r.beat('Backwards: at the result the derivative is 1.');
  r.go('s', 'q', '1'); r.go('s', 'm', '1'); r.set('q', { s: 'good' }); r.set('m', { s: 'good' }); r.beat('A sum hands it on unchanged.');
  r.go('m', 'x', '3'); r.go('m', 'w', '2'); r.set('x', { v: 'x: grad 3', w: 120, s: 'good' }); r.beat('A product: each factor gets the value of the other one.');
  r.go('q', 'w', '3 + 3'); r.set('w', { v: 'w: grad 2+3+3', w: 160, s: 'good' }); r.beat('w was used in several places. Its shares are added: 8.');
  r.tag('t', 'by hand: x + 2w = 2 + 6 = 8', 640, 290, 'good'); r.beat('That is all of loss.backward().');
});
const ptLoop = play(r => {
  net(r, { a: [250, 90, 'zero_grad()', '', 170], b: [750, 90, 'loss = loss_fn(model(x), y)', '', 270], c: [750, 250, 'loss.backward()', '', 180], d: [250, 250, 'optimizer.step()', '', 180] }, [['a', 'b'], ['b', 'c'], ['c', 'd'], ['d', 'a']]);
  r.tag('g', '.grad: old values', 500, 170, 'dim'); r.beat('Four lines in a circle, in every training.');
  r.hot('a'); r.set('g', { t: '.grad: empty' }); r.beat('1. Delete the old gradients.'); r.hot('b'); r.go('a', 'b', 'batch of 32'); r.beat('2. Forwards: answers, loss, and the graph.'); r.hot('c'); r.go('b', 'c', ''); r.set('g', { t: '.grad: 65 derivatives', s: 'hot' }); r.beat('3. Backwards: each weight gets its derivative.'); r.hot('d'); r.go('c', 'd', ''); r.beat('4. Each weight takes a small step.');
  cell(r, 'e', '50 batches = 1 epoch', 300, 370, 210, 'hot'); cell(r, 'v', 'validate, keep the best state', 680, 370, 270, 'good'); r.go('e', 'v', ''); r.beat('After each epoch: measure on data it does not learn from.');
});
const ptSilent = play(r => {
  pairs(r, [['zero_grad() forgotten', 'steps contain all earlier ones', 'bad', 'Gradients add up by design.'], ['model.eval() forgotten', 'other answers each time', 'bad', 'Dropout goes on switching off neurons.'], ['softmax before CrossEntropyLoss', 'learns slowly or not at all', 'bad', 'The loss does it itself and expects raw numbers.'], ['total += loss', 'memory runs full', 'bad', 'The whole graph stays alive. Use loss.item().']], { x1: 260, x2: 700, w1: 300, w2: 300, y: 60, dy: 65 });
  cell(r, 'z', '32 rows, 200 steps: loss → 0 ?', 480, 350, 330, 'hot'); r.beat('One test finds nearly all of them: learn one batch by heart.');
  r.set('z', { s: 'good', v: 'yes: now begin the real training', w: 330 }); r.beat('Only if this works is it worth going on.');
});
const ptGpu = play(r => {
  const L = lanes(r, 'l', ['CPU', 'GPU'], { x: 170, y: 90, dy: 80, T: 20, w: 780 }); L.put(0, 0, 3, 'load', 'hot'); L.put(1, 3, 4.5, 'calculate', 'good'); L.put(0, 4.5, 7.5, 'load', 'hot'); L.put(1, 7.5, 9, 'calculate', 'good'); r.beat('The card is fast, and it waits for the pictures.', null, BAD);
  L.put(0, 10, 19.8, 'num_workers=4: always one batch ready', 'good'); L.put(1, 10, 19.8, 'calculate · calculate · calculate', 'good'); r.beat('With several loaders it always has something to do.');
  cell(r, 'a', '256 rows: out of memory', 250, 280, 230, 'bad'); r.beat('The batch does not fit into the memory?', null, BAD);
  cell(r, 'b', '128 + 128, then step()', 560, 280, 220, 'good'); r.go('a', 'b', ''); r.beat('Two halves, and gradients simply add up. The same step.');
  r.tag('t', 'autocast: half the memory · compile: faster after the first call', 500, 370, 'hot'); r.beat('And two switches that nearly always help.');
});
const ptSave = play(r => {
  obj(r, 'm', 'LateNet', [['layers.0.weight', '(10, 64)'], ['layers.0.bias', '(64,)'], ['layers.3.weight', '(64, 1)']], 180, 130, 250); r.beat('A model is code and numbers.');
  cell(r, 'p', 'the whole object', 520, 70, 170, 'bad'); r.go('m', 'p', 'torch.save(model)', 'bad'); cell(r, 'x', 'class renamed: lost', 820, 70, 190, 'bad'); r.go('p', 'x', '', 'bad'); r.beat('The whole object depends on the path of your class.', null, BAD);
  cell(r, 's', 'state_dict', 520, 190, 150, 'good'); r.go('m', 's', ''); r.beat('So save only names and numbers.');
  cell(r, 'n', 'LateNet() from your code', 820, 190, 220, 'good'); r.go('s', 'n', 'load'); r.beat('When loading, your code builds the object, the file fills it.');
  cell(r, 'e', 'foreign .pt file', 250, 330, 170, 'hot'); cell(r, 'b', 'pickle: runs any code', 540, 330, 210, 'bad'); r.go('e', 'b', '', 'bad'); r.beat('A foreign pickle can run any program on your server.', null, BAD);
  cell(r, 'w', 'weights_only=True', 830, 330, 180, 'good'); r.tag('t', 'or safetensors: nothing but numbers', 540, 400, 'good'); r.beat('The default since 2.6 allows only tensors. Leave it on.');
});
const ptTransfer = play(r => {
  cell(r, 'p', '500 photos', 110, 130, 120, 'hot'); r.beat('500 photos are too few to learn what an edge is.');
  box(r, 'N', 430, 130, 420, 130, GREEN, 'trained on millions of pictures: frozen'); ['edges', 'shapes', 'objects'].forEach((n, i) => inn(r, 'l' + i, n, 300 + i * 130, 140, 110, 'good')); r.beat('Others have learned it already. Take their network and freeze it.');
  r.go('p', 'l0', ''); cell(r, 'e', '512 numbers', 740, 130, 130, 'acc2'); r.go('l2', 'e', ''); r.beat('It turns each photo into a list of numbers, an embedding.');
  cell(r, 'c', 'damaged?', 900, 130, 110, 'good'); r.go('e', 'c', ''); r.beat('Only the last layer is learned. That takes minutes.');
  cell(r, 'x', 'other size, other colours', 270, 280, 240, 'bad'); cell(r, 'y', 'weights.transforms()', 640, 280, 210, 'good'); r.beat('But use exactly the preparation the network was trained with.');
});
const ptWorth = play(r => {
  pairs(r, [['a table', 'boosting', 'good', 'Trained in a second, and usually as good or better.'], ['pictures, sound, text', 'a finished network', 'good', 'Nearly always with transfer learning.'], ['a few hundred cases a month', 'a service or an LLM', 'good', 'Your own model would never pay off.']], { y: 60, dy: 65, w1: 270, w2: 270 });
  cell(r, 't', 'train: PyTorch + CUDA, several GB', 270, 310, 320, 'hot'); r.beat('The expensive part is operating it: a huge container and a GPU.');
  cell(r, 's', 'serve: ONNX Runtime, small', 730, 310, 280, 'good'); r.go('t', 's', 'export'); r.beat('So train with the large tool and serve with a small one.');
});
const ptEnd = play(r => {
  seq(r, ['data', 'model', 'loss', 'weights'], [[0, 1, 'batch (32, 10)', 'A batch of rows.'], [1, 2, 'logits (32,)', 'Forwards. The graph is recorded.'], [2, 2, 'one number', 'How wrong is it?'], [2, 1, 'backward()', 'The derivative walks back through the graph.'], [1, 3, '.grad', 'Each weight gets its share.', 'hot'], [3, 3, 'w −= lr · grad', 'A small step. Then delete the gradients and begin again.']], 'One round of the loop.', 'Fifty times per epoch, until the validation loss no longer falls.');
});

/* ---------- model-serving ---------- */
const svSetup = play(r => {
  cell(r, 'f', 'model_final_2.joblib', 200, 80, 210, 'hot'); r.beat('A file arrives by chat. On Monday it should be running.'); ['which data?', 'which versions?', 'how fast?', 'how do we go back?'].forEach((q, i) => cell(r, 'q' + i, q, 160 + i * 225, 170, 190, 'bad')); r.beat('For code all this is settled. For the model nothing is.', null, BAD);
  const L = lanes(r, 'l', ['code', 'model'], { x: 170, y: 270, dy: 70, T: 12, w: 780 }); L.put(0, 0, 12, 'the same all year', 'good'); r.beat('Code that worked in January works in December.'); L.put(1, 0, 5, 'good', 'good'); L.put(1, 5, 8.5, 'a bit worse', 'hot'); L.put(1, 8.5, 12, 'wrong', 'bad'); r.beat('A model gets worse by itself, because the world changes.', null, BAD); r.tag('t', 'status 200 the whole time', 560, 400, 'bad'); r.beat('And no exception tells you.', null, BAD);
});
const svWhen = play(r => {
  const L = lanes(r, 'l', ['batch', 'online', 'stream'], { x: 170, y: 80, dy: 100, T: 24, w: 780 }); L.put(0, 0, 4, 'job: all rows', 'hot'); L.put(0, 4.3, 24, 'the service reads from a table', 'good'); r.beat('Batch: calculate everything at night, read during the day.');
  [6, 10, 11.6, 17].forEach(t => { L.put(1, t, t + .8, '', 'acc2'); L.put(1, t + .8, t + 1.5, '', 'good'); }); r.beat('Online: each request calculates now. For fraud there is no other way.'); [3, 9, 15].forEach(t => { L.put(2, t, t + 2.4, 'event', 'acc2'); L.put(2, t + 2.4, t + 4.8, 'store', 'good'); }); r.beat('Stream: an event triggers it, before anybody asks.');
  r.tag('t', 'job fails: yesterday’s values are still there', 340, 365, 'good'); r.tag('u', 'endpoint fails: no answer', 780, 365, 'bad'); r.beat('Batch survives a failure. So take it whenever it is enough.');
});
const svEndpoint = play(r => {
  const p = pipe(r, 'p', ['load', 'warm up', 'ready'], 60, { x: 200, step: 230, w: 130 }); p.run(['Once, at the start of the process.', 'The first call is slow, so do it yourself.', 'Only now requests may come.']);
  const L = lanes(r, 'l', ['async def', 'def'], { x: 180, y: 190, dy: 110, T: 10, w: 760 }); L.put(0, 0, 4, 'predict: loop blocked', 'bad'); L.put(0, 4, 7, 'request 2 waits', 'bad'); r.beat('In async def the calculation blocks everybody else.', null, BAD); L.put(1, 0, 4, 'predict in a thread', 'good'); r.tag('o', 'loop: free for others', 700, 300, 'good'); r.beat('As an ordinary def it runs in a thread.');
  cell(r, 'a', '{"risk": 0.31, "model": "late-v7"}', 330, 400, 320, 'good'); cell(r, 'b', 'model missing? km > 500', 740, 400, 230, 'hot'); r.beat('The answer names its version. And there is a rule as a substitute.');
});
const svPickle = play(r => {
  obj(r, 'f', 'model.joblib', [['1', 'import sklearn…'], ['2', 'create Pipeline'], ['3', 'fill in numbers']], 190, 120, 250); r.beat('A pickle is a list of instructions for rebuilding objects.'); cell(r, 's', 'your service', 520, 120, 140, 'acc2'); r.go('f', 's', 'load'); r.beat('Loading means carrying them out.');
  r.set('f', { rows: [['1', 'import sklearn…', ''], ['2', 'start a program', 'bad'], ['3', 'fill in numbers', '']] }); cell(r, 'x', 'foreign code runs', 810, 120, 190, 'bad'); r.go('f', 's', '', 'bad'); r.go('s', 'x', '', 'bad'); r.beat('Somebody has replaced the file. Your server does what it says.', null, BAD);
  r.del('x'); cell(r, 'h', 'sha256 = card?', 350, 260, 160, 'good'); r.go('f', 'h', ''); cell(r, 'n', 'refused', 620, 260, 110, 'good'); r.go('h', 'n', 'different'); r.beat('So compare the hash first, and only then load.'); r.tag('t', '1.6 saved, 1.7 loaded: no promise that the answers are equal', 500, 350, 'hot'); r.beat('And pin the version of the library.');
});
const svOnnx = play(r => {
  const p = pipe(r, 'p', ['x', 'Sub', 'Div', 'MatMul', 'Add', 'Sigmoid', 'p'], 80, { x: 90, step: 136, w: 100 }); r.beat('Scaler and logistic regression are only five operations.'); [1, 2, 3, 4, 5, 6].forEach(i => { p.go(i, ''); p.mark(i, 'good'); }); r.beat('ONNX stores just this graph and the numbers. No classes, no code.');
  cell(r, 'a', 'scikit-learn, PyTorch', 240, 200, 210, 'hot'); cell(r, 'f', 'late.onnx: under 1 kB', 520, 200, 210, 'good'); r.go('a', 'f', 'export'); cell(r, 'o', 'ONNX Runtime', 800, 200, 160, 'good'); r.go('f', 'o', ''); r.beat('A small runtime executes it: in Python, Java, the browser.');
  cell(r, 'c', '569 rows: same probabilities', 370, 300, 270, 'good'); cell(r, 'e', 'float64: refused', 720, 300, 180, 'bad'); r.beat('Compare both on many rows. And mind float32.');
});
const svRegistry = play(r => {
  ['v5', 'v6', 'v7'].forEach((v, i) => obj(r, v, v, [['recall', ['0.70', '0.72', '0.74'][i]], ['sha256', ['9f…', '3c…', 'a1…'][i]], ['sklearn', '1.6.1']], 200 + i * 290, 110, 200)); r.beat('Each training is a version that never changes again.'); cell(r, 'a', 'production', 780, 290, 130, 'hot'); r.edge('a', 'v7', 'ok>'); r.beat('A name points to one of them.');
  r.set('v7', { s: 'bad' }); r.beat('Complaints come in about version 7.', null, BAD); r.cut('a', 'v7'); r.set('a', { x: 490 }); r.edge('a', 'v6', 'ok>'); r.beat('Move the pointer. Version 6 answers again, within seconds.');
  r.tag('t', 'on loading: hash → library version → example rows', 490, 370, 'good'); r.beat('Three checks before the service reports ready.');
});
const svBatch = play(r => {
  const L = lanes(r, 'l', ['one by one', 'together'], { x: 170, y: 80, dy: 90, T: 52, w: 780 }); for (let i = 0; i < 10; i++) L.put(0, i * 5.1, i * 5.1 + 5.1, '', i % 2 ? 'hot' : ''); r.tag('a', 'ten calls: 51 ms, half of the twenty requests', 560, 118, 'dim'); r.beat('Every call has fixed costs of 5 ms, even for a single row.');
  [['8', 5.8], ['8', 5.8], ['4', 5.4]].reduce((t, [v, d]) => { L.put(1, t, t + d, v, 'good'); return t + d; }, 0); r.tag('b', 'all twenty in three calls: 17 ms', 640, 170, 'good'); r.beat('Collected into batches of 8, 8 and 4 it takes 17 ms.');
  const q = r.queue('q', 'waiting', 200, 300, 60); ['a', 'b', 'c'].forEach(v => q.offer(v)); r.beat('The batcher waits for eight rows or 10 ms.'); cell(r, 'm', 'model', 520, 300, 100, 'hot'); r.go('q0', 'm', ''); r.go('q1', 'm', ''); r.go('q2', 'm', ''); r.beat('Then all of them go in together.'); ['a: 0.31', 'b: 0.05', 'c: 0.77'].forEach((v, i) => { cell(r, 'o' + i, v, 780, 240 + i * 60, 110, 'good'); r.go('m', 'o' + i, ''); }); r.beat('Each caller gets its own answer through its future.');
});
const svThreads = play(r => {
  const C = r.arr('c', ['1', '2', '3', '4', '5', '6', '7', '8'], 230, 70, { w: 70, idx: false }); r.tag('l', 'cores', 130, 70, 'dim'); r.beat('A computer with eight cores.'); cell(r, 'w', '8 workers × 8 threads = 64', 480, 170, 270, 'bad'); C.mark([0, 1, 2, 3, 4, 5, 6, 7], 'bad'); r.beat('Each worker starts eight threads. 64 of them fight for 8 cores.', null, BAD);
  r.set('w', { v: 'OMP_NUM_THREADS=1: 8 × 1 = 8', s: 'good', w: 310 }); C.mark([0, 1, 2, 3, 4, 5, 6, 7], 'good'); r.beat('With one thread per worker each core has one job.'); cell(r, 'm', '8 workers × 500 MB = 4 GB', 280, 280, 250, 'hot'); cell(r, 'n', '1 process, 8 threads: 500 MB', 700, 280, 270, 'good'); r.beat('Each worker loads the model again. One process with threads does not.');
  const L = lanes(r, 'k', ['request'], { x: 230, y: 380, T: 10, w: 680 }); L.put(0, 0, 8.6, 'fetch features from three databases', 'hot'); L.put(0, 8.6, 10, 'model', 'good'); r.beat('And measure first: often the model is not the slow part.');
});
const svRollout = play(r => {
  cell(r, 'q', 'requests', 110, 170, 110, 'acc2'); cell(r, 'a', 'v7', 420, 100, 100, 'good'); cell(r, 'b', 'v8', 420, 260, 100, 'hot'); cell(r, 'u', 'customer', 760, 100, 120, 'acc2'); r.go('q', 'a', ''); r.go('a', 'u', ''); r.beat('Version 7 answers. Version 8 is new.'); cell(r, 'l', 'only stored', 760, 260, 130, 'dim'); r.go('q', 'b', 'copy'); r.go('b', 'l', ''); r.beat('Shadow: it gets a copy, and nobody sees its answers.');
  r.set('l', { v: '5 % of customers', s: 'hot', w: 170 }); r.go('q', 'b', '5 %'); r.go('q', 'a', '95 %'); r.beat('Canary: a few customers really get version 8.'); r.tag('t', 'hash(customer) % 100 < 5: always the same ones', 450, 360, 'hot'); r.beat('Chosen by the customer number, so nobody sees changing answers.');
  r.set('l', { v: 'everybody', s: 'good' }); r.set('b', { s: 'good' }); r.set('a', { s: 'dim' }); r.go('q', 'b', '100 %'); r.beat('Then everybody. Version 7 stays loaded for the way back.');
});
const svDrift = play(r => {
  const T = [20, 45, 80, 100, 80, 45, 20], P = (p, v, x, s) => v.forEach((h, i) => r.put(p + i, { k: 'bar', x: x + i * 38, y: 250 - h * .8, w: 34, h: h * 1.6, v: '', s })); P('t', T, 100, 'good'); r.tag('lt', 'training: km', 214, 275, 'dim'); r.beat('This is what the distances looked like in training.');
  P('l', [2, 6, 15, 35, 70, 100, 90], 420, 'bad'); r.tag('ll', 'this week', 534, 275, 'dim'); cell(r, 'p', 'PSI > 0.25: alarm', 830, 130, 180, 'bad'); r.beat('A new warehouse: the tours are longer. The inputs have shifted.', null, BAD); T.forEach((h, i) => r.set('l' + i, { h: h * 1.6, y: 250 - h * .8, s: 'good' })); r.set('p', { v: 'PSI 0.0: calm', s: 'good' }); r.beat('In August the inputs look exactly like in training.');
  cell(r, 'c', 'a bridge is closed', 300, 360, 190, 'hot'); cell(r, 'd', 'accuracy 1.0 → 0.7', 640, 360, 200, 'bad'); r.go('c', 'd', '', 'bad'); r.beat('And still it is wrong: now 280 km are enough to be late.', null, BAD); r.tag('u', 'only the true answers show this', 480, 430, 'hot'); r.beat('So join the predictions with what really happened.');
});
const svTrain = play(r => {
  const p = pipe(r, 'p', ['fetch', 'check', 'train', 'evaluate', 'register'], 80, { x: 120, step: 190, w: 120 }); p.run(['Training is a program, not a notebook.', 'Are the data complete? Right units?', 'With fixed seeds and a commit.', 'On the latest weeks, against the present version.', 'Only what passes becomes a version.']);
  cell(r, 'g', 'better than v7? no group worse?', 500, 190, 290, 'hot'); r.go('p3', 'g', ''); cell(r, 'n', 'no: v7 stays', 830, 190, 140, 'good'); r.go('g', 'n', ''); r.beat('The gate. A new model is not better just because it is new.');
  cell(r, 'a', 'training: SQL', 200, 310, 150, 'bad'); cell(r, 'b', 'service: Python', 200, 390, 150, 'bad'); r.tag('d', '30 days ≠ 30 days', 400, 350, 'bad'); r.beat('The most frequent trouble: features are calculated in two ways.', null, BAD); cell(r, 'c', 'log the features, train on the log', 720, 350, 300, 'good'); r.beat('A simple remedy: train on what the service has really seen.');
});
const svYear = play(r => {
  const L = lanes(r, 'l', ['model'], { x: 170, y: 70, T: 12, w: 780 }); L.put(0, 0, 2, 'v1: nightly', ''); r.beat('January: a nightly job and a table.'); L.put(0, 2, 7, 'v3: endpoint, ONNX', 'good'); r.beat('March: the shop needs it while booking.');
  cell(r, 'a', 'May: km in metres → PSI alarm, rule steps in', 420, 160, 400, 'hot'); r.beat('May: a partner sends metres. The limits at the door catch it.'); cell(r, 'b', 'August: recall 0.72 → 0.51', 420, 230, 260, 'bad'); r.beat('August: a bridge is closed. The weekly truth shows it.', null, BAD);
  L.put(0, 7, 8.2, 'v6', 'hot'); cell(r, 'c', '3 days shadow, 2 days 5 %, all', 760, 230, 290, 'good'); r.go('b', 'c', ''); r.beat('Six fresh weeks of data, and version 6 goes out step by step.'); L.put(0, 8.2, 12, 'v6 for everybody', 'good'); cell(r, 'd', 'October: v7 worse for islands: stopped', 420, 300, 360, 'good'); r.beat('October: the gate stops version 7.');
  cell(r, 'e', 'December: why this customer in June?', 420, 370, 350, 'acc2'); cell(r, 'f', 'log + version + card', 800, 370, 200, 'good'); r.go('e', 'f', ''); r.beat('December: the audit has its answer after five minutes.');
});
const svEnd = play(r => {
  choose(r, [['batch or online?', 'known at 20:00: batch', 'The simplest thing that is enough.'], ['how is it stored?', 'versions, hash, alias', 'Going back means moving a pointer.'], ['how does it answer?', 'load once, batch, name the version', 'And a rule stands in when it fails.'], ['how does it go out?', 'shadow, 5 %, everybody', 'Nobody is a guinea pig without need.'], ['how do we notice?', 'inputs, outputs, truth', 'Drift today, the truth each week.']], '“How would you bring this model into production?”', 'An answer about architecture, not about algorithms.', { w: 280, aw: 320 });
});

export default {
  'ml-workflow': { "Late again": mwSetup, "The question": mwQuestion, "The table": mwTable, "By heart": mwHeart, "Three parts": mwParts, "The random split": mwSplit, "Leakage": mwLeak, "The baseline": mwBase, "The metric": mwMetric, "The loop": mwLoop, "Is ML right here?": mwRight, "The first week": mwCase, "The rules": mwEnd },
  'sklearn-pipelines': { "Two programs": spSetup, "Three verbs": spVerbs, "fit_transform": spFit, "The pipeline": spPipe, "Different columns": spColumns, "Missing values": spMissing, "An unknown city": spUnknown, "Which model wants what?": spScale, "Searching settings": spSearch, "A step of your own": spOwn, "clone": spClone, "In the service": spService, "The rules": spEnd },
  'model-evaluation': { "97 %": evSetup, "Four counts": evCounts, "Two questions": evTwo, "The limit": evLimit, "All limits at once": evRoc, "When it is rare": evRare, "Honest percentages": evCalib, "class_weight": evWeight, "Cross-validation": evFolds, "Is B better than A?": evBetter, "Numbers instead of classes": evReg, "The report": evReport, "The rules": evEnd },
  'trees-boosting': { "Together": tbSetup, "One question": tbQuestion, "No limit": tbProps, "By heart again": tbHeart, "The forest": tbForest, "Learning from errors": tbBoost, "Too many trees": tbStop, "The libraries": tbLibs, "Tuning": tbTune, "Which column counts?": tbWhy, "Explained is not caused": tbCause, "Which model for parcels?": tbCase, "The rules": tbEnd },
  'pytorch-basics': { "A photo": ptSetup, "Three questions": ptTensor, "Broadcasting": ptBroad, "One neuron": ptNeuron, "Downhill": ptDown, "Autograd": ptGrad, "The loop": ptLoop, "Silent mistakes": ptSilent, "The GPU": ptGpu, "Saving": ptSave, "Do not start at zero": ptTransfer, "Worth it?": ptWorth, "The rules": ptEnd },
  'model-serving': { "One file": svSetup, "When to calculate": svWhen, "The endpoint": svEndpoint, "The pickle": svPickle, "ONNX": svOnnx, "The registry": svRegistry, "Together": svBatch, "Slower with more": svThreads, "Shadow and canary": svRollout, "Drift": svDrift, "New training": svTrain, "One year": svYear, "The rules": svEnd },
};
