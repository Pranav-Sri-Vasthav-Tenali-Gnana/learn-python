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

export default {
  'ml-workflow': { "Late again": mwSetup, "The question": mwQuestion, "The table": mwTable, "By heart": mwHeart, "Three parts": mwParts, "The random split": mwSplit, "Leakage": mwLeak, "The baseline": mwBase, "The metric": mwMetric, "The loop": mwLoop, "Is ML right here?": mwRight, "The first week": mwCase, "The rules": mwEnd },
  'sklearn-pipelines': { "Two programs": spSetup, "Three verbs": spVerbs, "fit_transform": spFit, "The pipeline": spPipe, "Different columns": spColumns, "Missing values": spMissing, "An unknown city": spUnknown, "Which model wants what?": spScale, "Searching settings": spSearch, "A step of your own": spOwn, "clone": spClone, "In the service": spService, "The rules": spEnd },
};
