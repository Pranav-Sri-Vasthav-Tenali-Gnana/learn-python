// Hand-made scenes for m15a: one play() per step. See js/plays/lib.js.
import { play, cell, box, inn, say, bars, bits, obj, choose, results, rows, lanes, seq, net, pipe, pairs, stairs, grow, GREEN, GREY, AMB, VIO, RED, S, BAD } from './lib.js';

const name = (r, id, x, y, w = 110) => cell(r, id, id, x, y, w, 'acc2', 40);
const line = (r, p, v, x, y, { w = 60, gap = 10, s = '' } = {}) => { v.forEach((c, i) => cell(r, p + i, c, x + i * (w + gap), y, w, s)); };

/* ---------- dp-intro ---------- */
const piWhy = play(r => {
  [['GUI toolkit', 90], ['message broker', 200], ['web framework', 310]].forEach(([t, y], i) => { cell(r, 's' + i, t, 150, y, 170, ''); cell(r, 'c' + i, ['click → 3 handlers', 'topic → 5 readers', 'signal → 2 receivers'][i], 400, y, 200, 'hot'); r.go('s' + i, 'c' + i, ''); r.beat(['A button tells three handlers that it was clicked.', 'A broker tells five readers about a message.', 'A web framework tells two receivers that a user was saved.'][i]); });
  cell(r, 'n', 'Observer', 720, 200, 150, 'good', 56); [0, 1, 2].forEach(i => r.edge('c' + i, 'n', 'ok>')); r.beat('Different code, the same idea. It gets a name: Observer.');
  ['the problem', 'the solution', 'the price'].forEach((t, i) => { cell(r, 'p' + i, t, 900, 110 + i * 90, 130, 'acc2'); r.go('n', 'p' + i, ''); }); r.beat('Behind the name stand a problem, a solution and a price.');
  r.tag('t', '“make it an Observer” = ten minutes of drawing saved', 500, 400, 'hot'); r.beat('That is what you use most: one word for a whole design.');
});
const piRead = play(r => {
  const A = ['intent', 'motivation', 'applicability', 'structure', 'participants', 'collaborations', 'consequences', 'implementation', 'sample code', 'known uses', 'related'];
  A.forEach((t, i) => cell(r, 's' + i, t, 120, 30 + i * 42, 170, '', 34)); r.beat('Eleven sections for every pattern. Too much to remember.');
  A.forEach((_, i) => { if (![0, 4, 6].includes(i)) r.set('s' + i, { s: 'dim' }); }); r.set('s0', { s: 'hot' }); cell(r, 'a', 'one changes, all are told', 560, 40, 320, 'good'); r.go('s0', 'a', ''); r.beat('Intent of Observer: one object changes, all dependents are told.');
  r.set('s4', { s: 'hot' }); cell(r, 'u', 'subject', 420, 200, 110, 'acc2'); ['o1', 'o2', 'o3'].forEach((o, i) => { cell(r, o, 'observer', 700, 140 + i * 60, 120, ''); r.edge('u', o, 'line>', i === 1 ? 'update()' : undefined); }); r.go('s4', 'u', ''); r.beat('Participants: a subject with a list, observers with one agreed method.');
  r.set('s6', { s: 'hot' }); cell(r, 'c1', 'forgotten observers live on', 560, 350, 320, 'bad'); cell(r, 'c2', 'nobody promises an order', 560, 405, 320, 'bad'); r.go('s6', 'c1', '', 'bad'); r.beat('Consequences: what you pay. Most people skip this part.', null, BAD);
  r.beat('With these three you can write the code again in any language.');
});
const piFam = play(r => {
  const F = [['create', GREEN, 170, ['Factory Method', 'Abstract Factory', 'Builder', 'Prototype', 'Singleton']], ['compose', VIO, 500, ['Adapter · Bridge', 'Composite', 'Decorator', 'Facade · Flyweight', 'Proxy']], ['communicate', AMB, 830, ['Chain · Command', 'Interpreter · Iterator', 'Mediator · Memento', 'Observer · State · Strategy', 'Template Method · Visitor']]];
  cell(r, 'q', '23 patterns: what do they control?', 500, 30, 300, 'acc2'); r.beat('Sort them by the question: what does the pattern control?');
  F.forEach(([t, c, x, L], i) => { box(r, 'B' + i, x, 240, 300, 330, c, t, 'hot'); L.forEach((n, k) => inn(r, `n${i}_${k}`, n, x, 140 + k * 54, 250, i === 0 ? 'good' : i === 1 ? 'acc2' : '')); r.go('q', `n${i}_0`, ''); r.beat(['Five decide how objects come into being.', 'Seven decide how objects are put together.', 'Eleven decide how objects share work and talk.'][i]); });
  ['n0_0', 'n2_4', 'n2_1'].forEach(k => r.set(k, { s: 'hot' })); r.set('n1_0', { s: 'hot' }); r.beat('Amber: here are the few that inherit. Factory Method, Template Method, Interpreter, one form of Adapter.');
  r.beat('All the others hold an object, and can exchange it while running.');
});
const piTwo = play(r => {
  cell(r, 'r', 'Report', 130, 90, 110, 'acc2'); cell(r, 'e', '.export(rows)', 330, 90, 150, 'hot'); r.edge('r', 'e', 'line>'); r.beat('Report knows only one thing: there is a method export(rows).');
  ['Csv', 'Json', 'Fake (test)'].forEach((t, i) => { cell(r, 'x' + i, t, 330, 180 + i * 56, 130, 'good'); }); r.go('x0', 'e', 'fits'); r.beat('So everything with this method fits, even a fake in a test.');
  const C = ['plain', 'Logged', 'Cached', 'Retrying', 'LoggedCached', 'LoggedRetrying', 'CachedRetrying', 'all three']; C.forEach((t, i) => cell(r, 'k' + i, t, 640 + (i % 2) * 180, 60 + Math.floor(i / 2) * 52, 160, i > 3 ? 'bad' : '')); r.tag('kt', 'inheritance: 8 classes', 730, 275, 'bad'); r.beat('Three optional extras by inheritance: every combination is a class.', null, BAD);
  ['log', 'cache', 'retry'].forEach((t, i) => cell(r, 'h' + i, t, 620 + i * 110, 340, 95, 'good')); r.tag('ht', 'holding objects: 3 classes', 730, 385, 'good'); r.beat('By holding objects it is three, combined as you like.');
  r.go('h0', 'h1', ''); r.go('h1', 'h2', ''); r.beat('And the combination can change while the program runs.');
});
const piSolid = play(r => {
  pairs(r, [['one reason to change', 'Facade · Command', 'good', 'S: pull apart what changes for different reasons.'], ['new behaviour = new code', 'registry · Decorator', 'good', 'O: the old code stays closed.'], ['a subtype keeps promises', 'every swap needs it', 'hot', 'L: no pattern of its own, but all swapping depends on it.'], ['small interfaces', 'Adapter · Protocol', 'good', 'I: nobody depends on methods they do not use.'], ['details depend on logic', 'Bridge · Strategy', 'good', 'D: the important code defines the interface.']], { dy: 68, w1: 270, w2: 250 });
  r.tag('t', '“which line is the extension point?”', 500, 420, 'hot'); r.beat('In an interview, name the line where new code is plugged in, not only the letter.');
});
const piUml = play(r => {
  const row = (i, a, b, k, l, cap, s) => { const y = 60 + i * 82; cell(r, 'l' + i, a, 200, y, 150, 'acc2'); cell(r, 'r' + i, b, 560, y, 150, ''); r.edge('l' + i, 'r' + i, k, l); r.tag('t' + i, s, 810, y, 'hot'); r.beat(cap); };
  row(0, 'JsonExporter', 'BaseExporter', 'ok>', 'inherits', 'A hollow triangle at the parent: the child can stand in for it.', 'solid line, ▷ at the parent');
  row(1, 'CsvExporter', 'Exporter', 'ref>', 'implements', 'The same with a dashed line: it only satisfies an interface.', 'dashed line, ▷');
  row(2, 'Report', 'Exporter', 'line>', 'holds', 'An arrow: this object keeps a reference to that one.', 'plain arrow');
  row(3, 'Order', 'OrderLine', 'line>', 'owns', 'A filled diamond at the owner: the part dies with the whole.', '◆ at the whole, ◇ if shared');
  row(4, 'Report', 'StringIO', 'ref>', 'uses', 'A dashed arrow: needed for a moment, not kept.', 'dashed arrow');
  r.beat('Triangle and arrow are enough for nearly every pattern.');
});
const piFaces = play(r => {
  cell(r, 'c', 'a class with export()', 180, 200, 210, 'acc2'); r.beat('A class has a method export(). Does it fit your interface?');
  cell(r, 'd', 'duck typing', 480, 80, 150, ''); cell(r, 'd2', 'fails at the call', 790, 80, 220, 'hot'); r.go('c', 'd', ''); r.go('d', 'd2', ''); r.beat('Duck typing writes nothing down. A wrong object fails when it is used.');
  cell(r, 'a', 'ABC', 480, 200, 150, ''); cell(r, 'a2', 'fails when it is created', 790, 200, 220, 'good'); r.go('c', 'a', 'inherits'); r.go('a', 'a2', ''); r.beat('An ABC demands inheritance, notices gaps early, and can share code.');
  cell(r, 'p', 'Protocol', 480, 320, 150, ''); cell(r, 'p2', 'mypy, before running', 790, 320, 220, 'good'); r.go('c', 'p', 'has the shape'); r.go('p', 'p2', ''); r.beat('A Protocol describes the shape. Even classes of a library fit.');
  cell(r, 'x', 'export = 5', 180, 320, 150, 'bad'); r.go('x', 'p', 'isinstance: True', 'bad'); r.beat('But isinstance only looks for the name. This one passes too.', null, BAD);
  r.tag('t', 'only one method? then take a function', 500, 400, 'hot'); r.beat('And with a single method, a plain function is the smallest interface.');
});
const piArrive = play(r => {
  r.code(20, 30, 400, 'def render(rows, kind):\n    if kind == "csv":\n        …\n    elif kind == "json":\n        …\n    elif kind == "xml":\n        …'); r.tag('m', 'January: one format', 720, 50, 'good'); r.beat('January: only CSV. No pattern, and that is right.', 2);
  r.set('m', { t: 'March: two formats', s: 'good' }); r.beat('March: JSON is added. One if, still easy to read.', 4);
  r.set('m', { t: 'June: three, each with options', s: 'bad' }); r.beat('June: XML too. Three reasons to change one function.', 6, BAD);
  obj(r, 'f', 'FORMATS', [['csv', 'to_csv'], ['json', 'to_json'], ['xml', 'to_xml']], 720, 190, 240); r.go('code', 'f', ''); r.beat('Now you see what varies: the format. The branches move out into a dict.');
  cell(r, 'n', 'FORMATS[kind](rows)', 720, 330, 230, 'good'); r.go('f', 'n', ''); r.beat('render() shrinks to one line and names no format any more.');
  r.set('f', { rows: [['csv', 'to_csv', ''], ['json', 'to_json', ''], ['xml', 'to_xml', ''], ['text', 'to_text', 'good']] }); r.beat('The fourth one is a new entry. Nothing old is edited.');
});
const piPython = play(r => {
  pairs(r, [['class Strategy + 3 subclasses', 'key=len', 'good', 'A function is an object: pass it instead of a class with one method.'], ['class Creator + 3 subclasses', '{"csv": Csv, "json": Json}', 'good', 'A class can be called: a dict of classes is a factory.'], ['class Singleton, __new__, lock', 'a module', 'good', 'A module exists once per process.'], ['class Iterator, __next__', 'yield', 'good', 'The generator writes the iterator for you.'], ['clone() in every class', 'copy.deepcopy', 'good', 'Copying is in the standard library.']], { dy: 66, w1: 300, w2: 260, s1: '' });
  r.tag('t', 'problem and roles stay · the ceremony goes', 500, 420, 'hot'); r.beat('16 of 23 shrink like this. The problem behind them does not.');
});
const piAbuse = play(r => {
  cell(r, 'u', 'pay(order)', 120, 120, 120, 'acc2'); const L = ['Provider', 'Factory', 'Strategy (ABC)', 'CardPayment']; L.forEach((t, i) => { cell(r, 'l' + i, t, 320 + i * 180, 120, 145, i < 3 ? 'bad' : 'good'); r.edge(i ? 'l' + (i - 1) : 'u', 'l' + i, 'line>'); }); r.beat('One payment method, and three layers in front of it.', null, BAD);
  L.forEach((_, i) => { r.go(i ? 'l' + (i - 1) : 'u', 'l' + i, i ? '' : 'step into', 'bad'); }); r.beat('In the debugger: four jumps until something happens.', null, BAD);
  cell(r, 'q', 'What varies? Two real examples!', 400, 230, 290, 'hot'); r.beat('The test: say what varies, and give two examples from your system.');
  cell(r, 'a', '“one day we might …”', 760, 230, 220, 'bad'); r.go('q', 'a', '', 'bad'); r.beat('This is no example.', null, BAD);
  r.del('l0', 'l1', 'l2'); r.edge('u', 'l3', 'ok>'); r.beat('So leave the layers out. One call, one class.'); r.tag('t', 'a class and a function are called the same way: change it later', 500, 320, 'good'); r.beat('In Python waiting is cheap: callers do not notice the change.');
});
const piChoose = play(r => {
  choose(r, [['which class is created?', 'Factory Method', 'Creation varies.'], ['extras in any combination?', 'Decorator', 'Layers that can be stacked.'], ['the interface does not fit?', 'Adapter', 'Same work, other method names.'], ['the algorithm?', 'Strategy', 'One task, several ways to do it.'], ['many must learn of a change?', 'Observer', 'One tells many.']], 'One question: what varies?', 'The pattern is the one that locks up exactly this variation.', { w: 320, aw: 220 });
});
const piUsed = play(r => {
  box(r, 'T', 250, 190, 430, 300, GREEN, 'TextIOWrapper: encoding'); box(r, 'F', 250, 205, 330, 200, VIO, 'BufferedReader: buffer', 'hot'); inn(r, 'b', 'FileIO: bytes', 250, 220, 150, ''); r.beat('open("a.txt") gives you three objects, one inside the other.');
  r.go('b', 'F_t', 'bytes'); r.go('F_t', 'T_t', 'text'); r.beat('Each one adds something and passes the rest on. That is Decorator.');
  [['Path("a") → a subclass', 'a factory in the constructor'], ['sorted(key=len)', 'Strategy'], ['ast.NodeVisitor', 'Visitor'], ['TestCase: setUp, test, tearDown', 'Template Method']].forEach(([a, b], i) => { cell(r, 'u' + i, a, 720, 60 + i * 92, 300, '', 36); r.tag('v' + i, b, 720, 97 + i * 92, 'good'); r.beat(['You ask for Path and get PosixPath or WindowsPath.', 'sorted() has the algorithm, you bring the key.', 'One method per kind of node.', 'The framework fixes the order, you fill in the steps.'][i]); });
  r.beat('Ordinary names, known roles. Look for the roles when you read code.');
});
const piInterview = play(r => {
  cell(r, 'q', '“Which patterns have you used?”', 500, 40, 310, 'acc2'); r.beat('A question you will hear. They do not want a list.');
  [['the problem', 'three mail providers, three SDKs', 'Begin with the problem in your project.'], ['the roles', 'Protocol with send(), one adapter each', 'Then the pattern, and who played which role.'], ['the Python form', 'a dict, chosen from the settings', 'How did it look in Python?'], ['the price', 'features of one provider are out of reach', 'And what did it cost? This shows experience.']].forEach(([a, b, c], i) => { cell(r, 'p' + i, a, 230, 120 + i * 66, 170, 'hot'); cell(r, 'e' + i, b, 650, 120 + i * 66, 370, i === 3 ? 'bad' : 'good'); r.go('p' + i, 'e' + i, '', i === 3 ? 'bad' : undefined); r.beat(c); });
  r.tag('t', '“with two formats I left it at an if”', 500, 390, 'good'); r.beat('The best ending: a case in which you decided against a pattern.');
});
const piMap = play(r => {
  cell(r, 'q', 'what varies?', 120, 220, 140, 'hot', 52); r.beat('One question leads through the whole map.');
  [['the creation', ['Factory', 'Builder', 'Prototype'], GREEN], ['the structure', ['Adapter', 'Decorator', 'Proxy'], VIO], ['the behaviour', ['Strategy', 'State', 'Observer'], AMB]].forEach(([t, L, c], i) => { const y = 75 + i * 145; cell(r, 'f' + i, t, 360, y, 150, 'acc2'); r.edge('q', 'f' + i, 'line>'); box(r, 'B' + i, 740, y, 480, 110, c); L.forEach((n, k) => inn(r, `m${i}_${k}`, n, 590 + k * 150, y, 130, 'good')); r.go('f' + i, `m${i}_0`, ''); r.beat(['How do objects come into being?', 'How are they put together? These three all wrap something.', 'How do they share the work? These exchange it or spread the news.'][i]); });
  ['m1_0', 'm1_1', 'm1_2'].forEach(k => r.set(k, { s: 'hot' })); r.beat('Read those that look alike close together: the differences are what is asked.');
  r.hot('m0_0'); r.beat('The next lesson begins here: who decides which class is created?');
});

export default {
  'dp-intro': { "Why patterns": piWhy, "Reading a pattern": piRead, "Three families": piFam, "Two principles": piTwo, "SOLID": piSolid, "UML in 5 minutes": piUml, "Interfaces in Python": piFaces, "A pattern arrives": piArrive, "Python changes them": piPython, "Pattern abuse": piAbuse, "Choosing": piChoose, "Already in use": piUsed, "In the interview": piInterview, "The map": piMap },
};
