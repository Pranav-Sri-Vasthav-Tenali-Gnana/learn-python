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

/* ---------- dp-factory-method ---------- */
const fmWeld = play(r => {
  ['plan_delivery()', 'price()', 'track()'].forEach((t, i) => { box(r, 'B' + i, 180 + i * 320, 170, 280, 260, GREY, t, 'dim'); inn(r, 'a' + i, ['choose a date', 'base price', 'find the route'][i], 180 + i * 320, 100, 200, ''); inn(r, 'k' + i, 'Truck()', 180 + i * 320, 160, 200, 'hot'); inn(r, 'z' + i, ['write the plan', 'add the tax', 'show the map'][i], 180 + i * 320, 260, 200, ''); });
  r.beat('Three functions need a transport, and each one calls the constructor.');
  [0, 1, 2].forEach(i => { r.set('k' + i, { v: 'if sea: Ship() else …', s: 'bad' }); r.beat(['Sea freight comes: an if in the first function …', '… and in the second …', '… and in the third.'][i], null, BAD); });
  [0, 1].forEach(i => r.set('k' + i, { v: 'if … elif drone …' })); r.beat('Drones come. Somebody forgets track(), and a customer finds out.', null, BAD);
  [0, 1, 2].forEach(i => { r.set('a' + i, { s: 'good' }); r.set('z' + i, { s: 'good' }); }); r.beat('Green never changed. Only the one call is different each time.');
});
const fmGap = play(r => {
  box(r, 'B', 260, 200, 360, 300, GREEN, 'Logistics.plan_delivery()'); inn(r, 'a', 'choose a date', 260, 110, 230, ''); inn(r, 'k', 'Truck()', 260, 180, 230, 'bad'); inn(r, 'z', 't.deliver(parcel)', 260, 290, 230, ''); r.beat('The planning names a concrete class. This is the line that hurts.', null, BAD);
  r.set('k', { v: 'self.create_transport()', s: 'hot' }); r.beat('Replace it with a method of your own: a gap with a name.');
  cell(r, 'x', 'Truck()', 760, 110, 150, 'good'); r.tag('xt', 'RoadLogistics fills it', 760, 150, 'dim'); r.go('x', 'k', ''); r.beat('One subclass puts a truck into the gap.');
  cell(r, 'y', 'Ship()', 760, 220, 150, 'good'); r.tag('yt', 'SeaLogistics fills it', 760, 260, 'dim'); r.go('y', 'k', ''); r.beat('Another one a ship. The planning is the same text.');
  r.hot(['a', 'z'], 'good'); r.tag('t', 'its job is planning, not creating', 760, 330, 'hot'); r.beat('The creator has work of its own. It only needs an object on the way.');
});
const fmRoles = play(r => {
  net(r, { c: [230, 90, 'Logistics', 'acc2', 170], p: [770, 90, 'Transport', 'acc2', 170] }, [['c', 'p', 'line>', 'knows only this']]); r.beat('Creator and product interface. The creator knows only deliver().');
  cell(r, 'p1', 'Truck', 680, 290, 120, ''); cell(r, 'p2', 'Ship', 860, 290, 120, ''); r.edge('p1', 'p', 'ref>'); r.edge('p2', 'p', 'ref>'); r.beat('Concrete products implement the interface.');
  cell(r, 'c1', 'RoadLogistics', 150, 290, 150, ''); cell(r, 'c2', 'SeaLogistics', 330, 290, 150, ''); r.edge('c1', 'c', 'ref>'); r.edge('c2', 'c', 'ref>'); r.beat('Concrete creators inherit the planning.');
  r.set('c2', { s: 'hot' }); r.set('p2', { s: 'hot' }); r.edge('c2', 'p2', 'ok>', 'return Ship()', 1.6); r.beat('One thin line joins the two trees: return Ship().');
  r.tag('t', 'import Ship: only here', 330, 340, 'good'); r.beat('So only one module in the whole program has to import Ship.');
});
const fmPath = play(r => {
  cell(r, 'u', 'client', 90, 120, 100, 'acc2'); box(r, 'B', 480, 120, 400, 170, GREEN, 'Logistics (base)'); inn(r, 'm', 'plan_delivery', 390, 120, 150, ''); inn(r, 'q', 'self.create…()', 580, 120, 150, ''); box(r, 'D', 480, 350, 400, 170, VIO, 'SeaLogistics: self is one of these', 'hot'); inn(r, 'o', 'create_transport', 480, 360, 180, ''); r.beat('The client has a SeaLogistics and calls plan_delivery().');
  r.go('u', 'm', 'plan_delivery("box")'); r.hot('m'); r.beat('The subclass does not have this method, so the code of the base runs.');
  r.go('m', 'q', ''); r.hot('q'); r.beat('It calls self.create_transport(). Which one? self decides.');
  r.go('q', 'o', 'down'); r.hot('o'); r.beat('self is a SeaLogistics: the call jumps down into the override.');
  cell(r, 's', 'Ship', 850, 360, 110, 'good'); r.go('o', 's', 'creates'); r.beat('There, and only there, a ship is created.');
  r.go('s', 'q', 'back'); r.set('q', { s: 'good' }); r.beat('The base gets something with deliver() and goes on. It never learns what it is.');
});
const fmHooks = play(r => {
  box(r, 'F', 190, 220, 270, 380, GREY, 'fixed flow in the base', 'dim'); ['earliest_date()', 'papers()', 'create_transport()', 'write the plan'].forEach((t, i) => inn(r, 'f' + i, t, 190, 110 + i * 80, 200, i < 3 ? 'hot' : '')); r.beat('A flow with three gaps and one fixed step.');
  ['tomorrow', 'waybill', 'Truck()'].forEach((t, i) => { cell(r, 'd' + i, t, 470, 110 + i * 80, 140, ''); }); r.tag('dt', 'road', 470, 60, 'dim'); r.beat('By road the gaps are filled like this.');
  ['next high tide', 'customs form', 'Ship()'].forEach((t, i) => { cell(r, 's' + i, t, 680, 110 + i * 80, 160, 'good'); r.go('s' + i, 'f' + i, ''); }); r.tag('st', 'sea', 680, 60, 'good'); r.beat('Sea freight differs in all three. This subclass is a real concept.');
  cell(r, 'x', 'only return Ship()', 890, 350, 180, 'bad'); r.beat('But if a subclass contains one line, it is a class for one word.', null, BAD);
  r.tag('t', 'Django: get_queryset · get_form_class · get_success_url', 500, 440, 'hot'); r.beat('Frameworks are the home of the classic form: they fix the flow, you fill gaps.');
});
const fmPass = play(r => {
  r.code(20, 30, 440, 'class Shipping:\n    def __init__(self, make_transport=Truck):\n        self.make = make_transport\n    def send(self, parcel):\n        return self.make().deliver(parcel)'); cell(r, 'c', 'Ship (the class)', 720, 60, 180, 'acc2'); r.beat('A class can be called, so it is a factory already.', 1);
  r.go('c', 'code', 'hand it over'); r.beat('Hand over the class, without parentheses.', 2);
  [0, 1, 2].forEach(i => { cell(r, 's' + i, 'ship ' + (i + 1), 600 + i * 120, 170, 100, 'good'); r.go('code', 's' + i, ''); }); r.beat('The receiver calls it as often as it likes: a new ship for each parcel.', 4);
  cell(r, 'x', 'Ship() (one object)', 720, 260, 190, 'bad'); r.beat('With parentheses it would get one single ship, created now.', null, BAD);
  ['partial(Ship, flag="NL")', 'FakeTransport'].forEach((t, i) => cell(r, 'p' + i, t, 600 + i * 220, 350, 205, 'good')); r.beat('Arguments? Use partial. A test? Pass the fake.');
});
const fmNamed = play(r => {
  ['"12.50 INR"', '1250 cents', 'a database row'].forEach((t, i) => { cell(r, 'i' + i, t, 130, 90 + i * 100, 150, ''); cell(r, 'f' + i, ['from_text', 'from_cents', 'from_row'][i], 380, 90 + i * 100, 130, 'acc2'); }); cell(r, 'n', 'cls(amount, currency)', 640, 190, 210, 'hot'); r.beat('Three forms of the same data. Each way in gets a name.');
  [0, 1, 2].forEach(i => { r.go('i' + i, 'f' + i, ''); r.go('f' + i, 'n', ''); }); r.beat('Each class method prepares the values and calls cls(…).');
  cell(r, 'm', 'Money', 890, 130, 110, 'good'); r.go('n', 'm', 'Money.from_text'); r.beat('Called on Money, cls is Money.');
  cell(r, 'p', 'Price', 890, 250, 110, 'good'); r.go('n', 'p', 'Price.from_text'); r.beat('Called on the subclass Price, cls is Price. No override needed.');
  r.set('n', { v: 'Money(amount, currency)', s: 'bad' }); r.set('p', { v: 'Money!', s: 'bad' }); r.beat('With the name written out, the subclass would get a Money back.', null, BAD);
});
const fmRegistry = play(r => {
  cell(r, 'k', '"sea"', 110, 150, 90, 'hot'); r.tag('kt', 'from a form', 110, 190, 'dim'); obj(r, 'd', 'TRANSPORTS', [['road', 'Truck'], ['sea', 'Ship']], 380, 150, 220); r.beat('A text comes in. A dict translates it into a class.');
  r.go('k', 'd', ''); r.set('d', { rows: [['road', 'Truck', ''], ['sea', 'Ship', 'good']] }); cell(r, 's', 'Ship()', 640, 150, 110, 'good'); r.go('d', 's', 'call it'); r.beat('Look up, call, done. No if.');
  cell(r, 'c', 'class Drone(Transport, kind="air")', 300, 330, 330, 'acc2'); r.beat('Next stage: classes that enter themselves.');
  cell(r, 'h', '__init_subclass__', 640, 330, 180, 'hot'); r.go('c', 'h', 'runs at the class statement'); r.beat('When the class is defined, Python calls this hook of the base.');
  r.go('h', 'd', ''); r.set('d', { rows: [['road', 'Truck', ''], ['sea', 'Ship', ''], ['air', 'Drone', 'good']] }); r.beat('And it writes the new class into the table. No old file is edited.');
});
const fmEmpty = play(r => {
  ['truck.py', 'ship.py', 'drone.py'].forEach((t, i) => cell(r, 'f' + i, t, 130, 90 + i * 90, 120, '')); obj(r, 'd', 'registry', [['road', 'Truck']], 480, 140, 200); cell(r, 'm', 'main.py', 820, 90, 120, 'acc2'); r.go('m', 'f0', 'import'); r.set('f0', { s: 'good' }); r.beat('In production only truck.py is imported by somebody.');
  r.set('f1', { s: 'dim' }); r.set('f2', { s: 'dim' }); cell(r, 'e', "KeyError: 'sea'", 820, 200, 170, 'bad'); r.go('d', 'e', '', 'bad'); r.beat('The class statement in ship.py never ran, so nobody registered.', null, BAD);
  cell(r, 'p', 'PLUGINS = [truck, ship, drone]', 480, 330, 280, 'hot'); r.beat('The remedy: one known place imports all the variants.');
  [1, 2].forEach(i => { r.go('p', 'f' + i, 'import'); r.set('f' + i, { s: 'good' }); }); r.set('d', { rows: [['road', 'Truck', ''], ['sea', 'Ship', 'good'], ['air', 'Drone', 'good']] }); r.set('e', { v: 'Ship()', s: 'good' }); r.beat('Now the table is complete at the start.');
  r.tag('t', "unknown transport 'see', known: air, road, sea", 480, 400, 'good'); r.beat('And for typing errors: a message that lists the known names.');
});
const fmEarly = play(r => {
  r.code(20, 30, 430, 'class Base:\n    def __init__(self):\n        self.t = self.create()\nclass Ferry(Base):\n    def __init__(self, flag):\n        super().__init__()\n        self.flag = flag\n    def create(self):\n        return Ship(self.flag)'); obj(r, 'o', 'the new Ferry', [['flag', ' '], ['t', ' ']], 740, 80, 190); r.beat('Ferry("SE") begins in its own __init__.', 4);
  r.beat('First line: super().__init__(). Everybody writes it like that.', 5); r.go('code', 'o', ''); r.beat('The base calls self.create() at once.', 2);
  r.beat('That jumps down into the override, which wants self.flag.', 8); cell(r, 'e', 'AttributeError: flag', 740, 220, 210, 'bad'); r.set('o', { rows: [['flag', 'not there yet', 'bad'], ['t', ' ', '']] }); r.beat('But line 7 has not run yet. The attribute does not exist.', 6, BAD);
  cell(r, 'c', '@cached_property: at first use', 740, 320, 280, 'good'); r.beat('Better: create it when it is first needed. Then all is set.');
});
const fmHow = play(r => {
  cell(r, 'c', 'list (the class)', 140, 80, 160, 'acc2'); obj(r, 'd', 'defaultdict(list)', [['—', ' ']], 440, 90, 220); r.go('c', 'd', 'how to make it'); r.beat('defaultdict gets the class, not a list.');
  cell(r, 'k', 'd["a"].append(1)', 800, 70, 190, ''); r.go('k', 'd', ''); r.set('d', { rows: [['a', '[1]', 'good']] }); r.beat('A key is missing: it calls list() and gets a fresh one.');
  cell(r, 'k2', 'd["b"].append(2)', 800, 130, 190, ''); r.go('k2', 'd', ''); r.set('d', { rows: [['a', '[1]', ''], ['b', '[2]', 'good']] }); r.beat('The next key gets its own.');
  cell(r, 'x', 'items: list = []', 250, 260, 200, 'bad'); cell(r, 'x1', 'order 1', 520, 230, 110, 'bad'); cell(r, 'x2', 'order 2', 520, 290, 110, 'bad'); cell(r, 'x3', 'one list', 760, 260, 120, 'bad'); r.edge('x1', 'x3', 'bad>'); r.edge('x2', 'x3', 'bad>'); r.beat('One finished list as default would be shared. A dataclass refuses it.', null, BAD);
  r.set('x', { v: 'default_factory=list', s: 'good' }); r.cut('x1', 'x3'); r.cut('x2', 'x3'); r.del('x3'); r.set('x1', { s: 'good' }); r.set('x2', { s: 'good' }); cell(r, 'y1', '[ ]', 760, 230, 80, 'good'); cell(r, 'y2', '[ ]', 760, 290, 80, 'good'); r.edge('x1', 'y1', 'ok>'); r.edge('x2', 'y2', 'ok>'); r.beat('So it wants to know how to make one: a factory.');
  cell(r, 's', '"myapp.storage.S3Storage"', 380, 380, 250, 'acc2'); r.tag('st', 'only from your own settings, never from a request', 740, 380, 'hot'); r.beat('In a settings file the path of the class plays this part.');
});
const fmPrice = play(r => {
  ['Truck', 'Ship', 'Drone', 'Train', 'Bike'].forEach((t, i) => { const x = 140 + i * 180; cell(r, 'p' + i, t, x, 70, 130, 'good'); cell(r, 'c' + i, t + 'Logistics', x, 160, 165, 'bad'); r.edge('c' + i, 'p' + i, 'line>'); }); r.beat('Five products, and in the classic form five creators with one line each.', null, BAD);
  [0, 1, 2, 3, 4].forEach(i => r.del('c' + i)); r.beat('If only the product differs, take them away.');
  [['one kind', 'Ship()'], ['two or three', 'if or dict'], ['plugins of others', 'registry'], ['a flow with gaps', 'overridden method']].forEach(([a, b], i) => { cell(r, 'a' + i, a, 280, 170 + i * 62, 210, 'acc2'); cell(r, 'b' + i, b, 660, 170 + i * 62, 210, 'good'); r.go('a' + i, 'b' + i, ''); r.beat(['One kind only: simply call the constructor.', 'A few that you know: a dict in one place.', 'Other people add some: a registry.', 'Several steps differ together: now the classic form.'][i]); });
});
const fmNeighbours = play(r => {
  cell(r, 'q', 'who decides which class?', 500, 40, 260, 'hot'); r.beat('One question keeps the three factories apart.');
  cell(r, 'a', '"sea"', 90, 150, 80, ''); cell(r, 'a1', 'dict', 210, 150, 90, 'acc2'); cell(r, 'a2', 'Ship', 210, 240, 90, 'good'); r.go('a', 'a1', ''); r.go('a1', 'a2', ''); r.tag('at', 'simple factory: a value', 160, 300, 'dim'); r.beat('Simple factory: a value, looked up in a table.');
  cell(r, 'b', 'base', 500, 130, 110, 'acc2'); cell(r, 'b1', 'subclass', 500, 200, 110, 'hot'); cell(r, 'b2', 'Ship', 500, 270, 90, 'good'); r.go('b', 'b1', 'self'); r.go('b1', 'b2', ''); r.tag('bt', 'Factory Method: the subclass', 500, 320, 'dim'); r.beat('Factory Method: the subclass, by overriding.');
  cell(r, 'c', 'factory object', 830, 130, 150, 'hot'); ['Ship', 'Harbour', 'Crane'].forEach((t, i) => { cell(r, 'c' + i, t, 730 + i * 100, 240, 90, 'good'); r.go('c', 'c' + i, ''); }); r.tag('ct', 'Abstract Factory: the object you got', 830, 300, 'dim'); r.beat('Abstract Factory: the object you were given, for a whole family.');
  r.tag('t', '“In Python I pass the class or use a dict …”', 500, 390, 'good'); r.beat('And then tell them how small it is in Python.');
});
const fmShort = play(r => {
  box(r, 'L', 230, 190, 330, 240, GREEN, 'the logic, unchanged'); inn(r, 'g', '?', 230, 190, 120, 'hot', 56); r.beat('Logic with a gap. Who fills it?');
  [['Ship', 'the class, as an argument'], ['{"sea": Ship}', 'a dict'], ['from_text()', 'another way into the same class'], ['@transport("rail")', 'a registry'], ['create_transport()', 'an override, for a flow with gaps']].forEach(([a, b], i) => { cell(r, 'f' + i, a, 560, 60 + i * 72, 190, 'good'); r.tag('t' + i, b, 810, 60 + i * 72, 'dim'); r.go('f' + i, 'g', ''); r.set('g', { v: ['Ship', 'sea', 'text', 'rail', 'self'][i] }); r.beat(['The smallest way: pass the class.', 'A text chooses: a dict.', 'Another input for the same class: a class method with a name.', 'Others add kinds: a registry, filled by importing.', 'Several steps differ: the classic form.'][i]); });
  cell(r, 'x', 'ship + ramp?', 230, 370, 150, 'bad'); r.beat('Still open: things that must fit together. That is the next lesson.', null, BAD);
});

/* ---------- dp-abstract-factory ---------- */
const afGrid = (r, R, C, V, { x = 300, y = 110, dx = 190, dy = 80, w = 165, p = 'g' } = {}) => { C.forEach((c, j) => r.tag(p + 'c' + j, c, x + j * dx, y - 45, 'hot')); R.forEach((n, i) => { r.tag(p + 'r' + i, n, x - 160, y + i * dy, 'hot'); V[i].forEach((v, j) => cell(r, `${p}${i}_${j}`, v, x + j * dx, y + i * dy, w, '')); }); };
const afMix = play(r => {
  cell(r, 'u', 'upload.py', 130, 100, 120, 'acc2'); cell(r, 'e', 'events.py', 130, 300, 120, 'acc2'); cell(r, 'i1', 'if aws … else', 360, 100, 150, ''); cell(r, 'i2', 'if aws … else', 360, 300, 150, ''); r.edge('u', 'i1', 'line>'); r.edge('e', 'i2', 'line>'); r.beat('Two files decide for themselves, each with its own if.');
  box(r, 'A', 640, 200, 180, 330, AMB, 'Amazon', 'hot'); box(r, 'G', 860, 200, 180, 330, VIO, 'Google', 'hot'); inn(r, 'a1', 'S3', 640, 100, 120, ''); inn(r, 'a2', 'SQS', 640, 300, 120, ''); inn(r, 'g1', 'GCS', 860, 100, 120, ''); inn(r, 'g2', 'Pub/Sub', 860, 300, 120, ''); r.beat('Two clouds, each with a storage and a queue.');
  r.go('i1', 'g1', ''); r.set('g1', { s: 'good' }); r.beat('A customer on Google: the file goes into the right storage.');
  r.set('i2', { v: 'if aws (no else)', s: 'bad' }); r.go('i2', 'a2', '', 'bad'); r.set('a2', { s: 'bad' }); r.beat('In the other file the else was forgotten. The message goes to Amazon.', null, BAD);
  r.tag('t', 'both objects work, they only do not belong together', 500, 420, 'bad'); r.beat('Nobody reads this queue. Nothing raises an error.', null, BAD);
});
const afOne = play(r => {
  cell(r, 'c', 'Uploader', 130, 200, 120, 'acc2'); cell(r, 'f', 'AwsFactory', 400, 200, 150, 'hot', 56); r.go('f', 'c', 'handed in'); r.beat('The client gets one object: a factory for a whole family.');
  cell(r, 's', 'S3Storage', 720, 110, 150, 'good'); r.go('c', 'f', '.storage()'); r.go('f', 's', ''); r.beat('It asks for a storage …');
  cell(r, 'q', 'SqsQueue', 720, 290, 150, 'good'); r.go('c', 'f', '.queue()'); r.go('f', 'q', ''); r.beat('… and for a queue. Both come from the same hand.');
  r.edge('s', 'q', 'ok', 'fit together'); r.beat('A mixed pair is impossible: nobody can choose a part any more.');
  r.set('f', { v: 'GcpFactory' }); r.set('s', { v: 'GcsStorage' }); r.set('q', { v: 'PubSubQueue' }); r.go('f', 's', ''); r.go('f', 'q', ''); r.beat('Hand in another object, and the whole family changes.');
});
const afRoles = play(r => {
  afGrid(r, ['aws', 'gcp', 'memory'], ['storage', 'queue'], [['S3Storage', 'SqsQueue'], ['GcsStorage', 'PubSubQueue'], ['MemoryStorage', 'ListQueue']], { x: 320, y: 130 }); r.beat('Six concrete classes. Put them into a grid.');
  [0, 1].forEach(j => r.hot('g0_' + j, 'good')); cell(r, 'f', 'AwsFactory', 800, 130, 150, 'good'); r.go('f', 'g0_1', ''); r.beat('One row is a family. A concrete factory hands out one row.');
  [0, 1, 2].forEach(i => r.hot(`g${i}_0`)); cell(r, 'p', 'Storage: put()', 320, 380, 170, 'hot'); r.go('g2_0', 'p', ''); r.beat('One column is a kind of product. It has an interface.');
  cell(r, 'q', 'Queue: send()', 510, 380, 170, 'hot'); cell(r, 'a', 'CloudFactory: storage(), queue()', 800, 290, 290, 'hot'); r.beat('The abstract factory has one method per column.');
  cell(r, 'c', 'client', 800, 380, 110, 'acc2'); r.go('c', 'a', ''); r.go('c', 'q', ''); r.beat('The client knows only the three amber boxes.');
});
const afClient = play(r => {
  r.code(20, 30, 440, 'class Uploader:\n    def __init__(self, cloud):\n        self.store = cloud.storage()\n        self.events = cloud.queue()\n    def upload(self, key, data):\n        self.store.put(key, data)\n        self.events.send("stored " + key)'); cell(r, 'f', 'cloud', 740, 50, 110, 'hot'); r.go('f', 'code', ''); r.beat('The factory comes in through the constructor.', 1);
  cell(r, 's', 'a storage', 640, 150, 130, 'good'); cell(r, 'q', 'a queue', 840, 150, 130, 'good'); r.go('f', 's', ''); r.go('f', 'q', ''); r.beat('It is asked for two parts, which are kept.', 3);
  r.go('code', 's', 'put'); r.beat('Store the file …', 5); r.go('code', 'q', 'send'); r.beat('… and tell the others. No cloud name, no if, no SDK.', 6);
  cell(r, 'a', 'parts needed once → hand in the parts', 300, 330, 330, ''); r.beat('If both are needed only once, hand in the finished parts. That is simpler.');
  cell(r, 'b', 'a queue per tenant → hand in the factory', 300, 390, 330, 'good'); [0, 1, 2].forEach(i => { cell(r, 't' + i, 'queue ' + 'ABC'[i], 620 + i * 130, 390, 110, 'good'); r.go('b', 't' + i, ''); }); r.beat('If the client creates parts again and again, it needs the factory.');
});
const afAxis = play(r => {
  afGrid(r, ['aws', 'gcp', 'memory'], ['storage', 'queue'], [['S3', 'SQS'], ['GCS', 'Pub/Sub'], ['dict', 'list']], { x: 300, y: 100, dy: 65, w: 140, dx: 170 }); r.beat('The grid of today: three families, two products.');
  ['Blob', 'Service Bus'].forEach((t, j) => cell(r, 'n' + j, t, 300 + j * 170, 295, 140, 'good')); r.tag('nr', 'azure', 140, 295, 'good'); r.beat('A new family is a new row. All in new files.');
  r.tag('t1', 'old files edited: 0', 385, 350, 'good'); r.beat('Nothing old is touched. This direction is cheap.');
  r.tag('kc', 'cache', 660, 55, 'bad'); [0, 1, 2, 3].forEach(i => cell(r, 'k' + i, '?', 660, 100 + i * 65, 140, 'bad')); r.beat('A new product is a new column: a hole in every single family.', null, BAD);
  r.tag('t2', 'factories edited: all', 660, 350, 'bad'); r.beat('Yours, those of other teams, and the fake in the tests.', null, BAD);
  r.tag('t3', 'In which direction will your grid grow?', 480, 420, 'hot'); r.beat('The pattern makes one direction cheap. Ask before you choose it.');
});
const afFrozen = play(r => {
  ['CloudFactory (ABC)', 'AwsFactory', 'GcpFactory', 'MemoryFactory'].forEach((t, i) => cell(r, 'c' + i, t, 160, 70 + i * 62, 200, i ? '' : 'acc2')); r.beat('Four classes, and each method only calls a constructor.');
  obj(r, 'a', 'AWS = Cloud(…)', [['storage', 'S3Storage'], ['queue', 'SqsQueue']], 520, 90, 230); [0, 1].forEach(i => r.go('c1', 'a', '')); r.beat('Store the constructors themselves in the fields.');
  obj(r, 'g', 'GCP = Cloud(…)', [['storage', 'GcsStorage'], ['queue', 'PubSubQueue']], 520, 210, 230); obj(r, 'm', 'MEMORY = Cloud(…)', [['storage', 'MemoryStorage'], ['queue', 'ListQueue']], 520, 330, 230); [0, 1, 2, 3].forEach(i => r.set('c' + i, { s: 'dim' })); r.beat('Three values instead of four classes.');
  cell(r, 'u', 'cloud.storage()', 830, 90, 170, 'good'); r.go('a', 'u', ''); r.beat('The use looks the same as before.');
  cell(r, 'x', 'Cloud(S3Storage)', 830, 210, 180, 'bad'); r.tag('xt', 'TypeError: queue missing', 830, 250, 'bad'); r.beat('Half a family cannot be created.', null, BAD);
  cell(r, 'y', 'AWS.queue = …', 830, 330, 180, 'bad'); r.tag('yt', 'FrozenInstanceError', 830, 370, 'bad'); r.beat('And because it is frozen, nobody swaps a part later.', null, BAD);
});
const afModule = play(r => {
  cell(r, 'o', 'os.path', 130, 130, 120, 'hot'); obj(r, 'p', 'posixpath', [['join', 'a/b'], ['isabs', '/x'], ['sep', '/']], 460, 90, 200); obj(r, 'n', 'ntpath', [['join', 'a\\b'], ['isabs', 'C:\\x'], ['sep', '\\']], 760, 90, 200); r.beat('Two modules with the same names inside. Each follows one system.');
  r.edge('o', 'p', 'ok>', 'Linux'); r.beat('On Linux the name os.path means posixpath.'); r.cut('o', 'p'); r.edge('o', 'n', 'ok>', undefined, -2.2); r.beat('On Windows it means ntpath. Chosen once, at import.');
  cell(r, 's', 'CLOUD=gcp', 130, 320, 130, 'acc2'); ['clouds/aws.py', 'clouds/gcp.py', 'clouds/memory.py'].forEach((t, i) => cell(r, 'f' + i, t, 430 + i * 190, 320, 170, '')); r.beat('You can do the same: one module per family, with agreed functions.');
  r.go('s', 'f1', 'import_module'); r.set('f1', { s: 'good' }); r.set('f0', { s: 'dim' }); r.set('f2', { s: 'dim' }); r.beat('Only the chosen one is imported. On Google nobody needs boto3.');
});
const afRoot = play(r => {
  cell(r, 'e', 'CLOUD=gcp', 110, 90, 130, ''); cell(r, 'm', 'main()', 320, 90, 120, 'hot'); r.go('e', 'm', 'read once'); r.beat('main() reads the setting. Once.');
  cell(r, 'f', 'GcpFactory', 560, 90, 140, 'good'); r.go('m', 'f', 'create'); r.beat('It chooses the family and creates it, with its session.');
  ['web', 'worker', 'reports'].forEach((t, i) => { cell(r, 'a' + i, t, 350 + i * 190, 210, 130, 'acc2'); r.go('f', 'a' + i, ''); cell(r, 'b' + i, ['upload', 'resize', 'export'][i], 350 + i * 190, 300, 130, ''); r.edge('a' + i, 'b' + i, 'line>'); }); r.beat('From there it is handed on to everybody who needs it.');
  r.set('b2', { v: 'get_cloud()', s: 'bad' }); r.go('b2', 'e', '', 'bad'); r.beat('If somebody deep inside reads the setting again, it is decided twice.', null, BAD);
  r.set('b2', { v: 'export', s: 'good' }); r.tag('t', 'composition root = the one place that puts everything together', 500, 390, 'good'); r.beat('So: one decision, far out. Everything further in asks no questions.');
});
const afTest = play(r => {
  r.code(20, 30, 410, 'cloud = MemoryCloud()\nUploader(cloud).upload("a.txt", b"hi")\nassert "a.txt" in cloud.files\nassert cloud.sent == ["stored a.txt"]'); obj(r, 'd', 'files (a dict)', [['—', ' ']], 740, 60, 210); obj(r, 'l', 'sent (a list)', [['—', ' ']], 740, 170, 210); r.beat('A family that exists nowhere: a dict and a list.', 0);
  r.go('code', 'd', ''); r.set('d', { rows: [['a.txt', "b'hi'", 'good']] }); r.go('code', 'l', ''); r.set('l', { rows: [['0', 'stored a.txt', 'good']] }); r.beat('The client works as always. It notices nothing.', 1);
  r.hot('code', 'good'); r.beat('The test looks inside. No network, no password, milliseconds.', 3);
  cell(r, 'k', 'key of 2,000 bytes', 180, 320, 180, ''); cell(r, 'f', 'fake: ok', 480, 290, 140, 'hot'); cell(r, 's', 'S3: refused', 480, 360, 140, 'bad'); r.go('k', 'f', ''); r.go('k', 's', '', 'bad'); r.beat('But a fake that is too friendly is dangerous.', null, BAD);
  cell(r, 'c', 'the same contract tests for both', 780, 325, 280, 'good'); r.go('c', 'f', ''); r.go('c', 's', ''); r.beat('So the same tests run against every family: the fake always, the real one at night.');
});
const afUneven = play(r => {
  cell(r, 's', 'S3', 150, 100, 110, 'good'); cell(r, 'g', 'other storage', 150, 250, 140, ''); ['put', 'get', 'versions'].forEach((t, i) => { cell(r, 'a' + i, t, 360 + i * 120, 100, 105, 'good'); cell(r, 'b' + i, i < 2 ? t : '—', 360 + i * 120, 250, 105, i < 2 ? 'good' : 'bad'); }); r.beat('One family can do something that the other cannot.');
  cell(r, 'x', 'isinstance(store, S3Storage)', 820, 100, 250, 'bad'); r.beat('Asking for the brand brings the concrete class back into the logic.', null, BAD);
  r.set('b2', { v: 'NotImplemented' }); r.beat('Promising it and then failing at night is no better.', null, BAD);
  r.set('x', { v: 'isinstance(store, Versioned)', s: 'good' }); r.set('b2', { v: '—', s: '' }); r.beat('Ask for the capability: a small interface of its own.');
  cell(r, 'y', 'yes: “restore” button', 820, 190, 210, 'good'); cell(r, 'n', 'no: button is left out', 820, 260, 210, 'hot'); r.go('x', 'y', ''); r.beat('And decide on purpose what happens without it.'); r.tag('t', 'Django: connection.features.supports_…', 500, 360, 'dim'); r.beat('Django’s backends do it with a list of features.');
});
const afLeak = play(r => {
  cell(r, 'c', 'client', 130, 180, 110, 'acc2'); r.put('W', { k: 'bar', over: 1, x: 420, y: 190, w: 10, h: 300, c: 'var(--line2)', v: '' }); r.tag('wt', 'interface', 420, 25, 'dim'); cell(r, 's', 'S3Storage', 740, 180, 150, ''); r.beat('The interface is a wall: names of the brand should stay behind it.');
  r.go('s', 'c', '-> S3Storage', 'bad'); cell(r, 'u', '.bucket', 130, 260, 110, 'bad'); r.beat('Leak 1, the type hint: the editor offers .bucket, and somebody takes it.', null, BAD);
  cell(r, 'e', 'ClientError', 740, 90, 150, 'bad'); r.go('e', 'c', '', 'bad'); r.beat('Leak 2, the exceptions: now the client catches errors of Amazon.', null, BAD);
  r.del('u'); r.set('s', { v: '-> Storage', s: 'good' }); r.set('e', { v: 'StorageError', s: 'good' }); r.go('e', 'c', ''); r.beat('So: types and errors of the interface. The product translates.');
  ['storage', 'queue', 'mailer', 'pdf', 'clock', '+ 10'].forEach((t, i) => cell(r, 'f' + i, t, 180 + i * 130, 400, 115, i < 2 ? 'good' : 'bad')); r.beat('Leak 3: a factory for everything. Only what must match belongs inside.');
});
const afReal = play(r => {
  cell(r, 'c', 'get_context("spawn")', 170, 90, 200, 'hot'); ['Process', 'Queue', 'Lock'].forEach((t, i) => { cell(r, 'a' + i, t, 430 + i * 170, 90, 140, 'good'); r.go('c', 'a' + i, ''); }); r.beat('multiprocessing: one context, and everything made for one start method.');
  cell(r, 'f', 'get_context("fork")', 170, 180, 200, ''); cell(r, 'l', 'Lock', 770, 180, 140, 'bad'); r.go('f', 'l', ''); r.go('l', 'a0', 'RuntimeError', 'bad'); r.beat('A lock of the fork family in a spawned process is refused.', null, BAD);
  cell(r, 'd', 'Django connection', 170, 300, 200, 'hot'); ['ops', 'features', 'schema editor'].forEach((t, i) => { cell(r, 'd' + i, t, 430 + i * 170, 300, 150, 'good'); r.go('d', 'd' + i, ''); }); r.beat('Django: one connection, all its helpers speak the same SQL.');
  cell(r, 's', 'SQLAlchemy dialect', 170, 390, 200, 'hot'); ['statements', 'types', 'DDL'].forEach((t, i) => { cell(r, 's' + i, t, 430 + i * 170, 390, 150, 'good'); r.go('s', 's' + i, ''); }); r.beat('SQLAlchemy: a dialect brings all the compilers of one database.');
});
const afSaid = play(r => {
  cell(r, 'a', 'Factory Method', 230, 50, 170, 'acc2'); cell(r, 'b', 'Abstract Factory', 760, 50, 180, 'acc2'); r.beat('The question that always comes: what is the difference?');
  cell(r, 'a1', 'base class', 230, 140, 130, ''); cell(r, 'a2', 'subclass', 230, 220, 130, 'hot'); cell(r, 'a3', 'one product', 230, 300, 130, 'good'); r.go('a1', 'a2', 'self'); r.go('a2', 'a3', ''); r.beat('Here a subclass decides, for one product.');
  cell(r, 'b1', 'client', 620, 140, 110, ''); cell(r, 'b2', 'factory object', 860, 140, 150, 'hot'); r.go('b2', 'b1', 'handed in'); ['product 1', 'product 2', 'product 3'].forEach((t, i) => { cell(r, 'p' + i, t, 620 + i * 130, 260, 110, 'good'); r.go('b2', 'p' + i, ''); }); r.tag('bt', 'they fit together', 750, 310, 'good'); r.beat('Here an object decides that you hand in, for a whole family.');
  cell(r, 'd', 'STORAGES[x] + QUEUES[y]', 300, 400, 230, 'bad'); cell(r, 'e', 'FAMILIES[x]', 720, 400, 160, 'good'); r.go('d', 'e', ''); r.beat('Why not two dicts? Because two keys can differ. One lookup cannot.');
});
const afShort = play(r => {
  cell(r, 'm', 'main()', 110, 200, 100, 'hot'); ['AWS', 'GCP', 'MEMORY'].forEach((t, i) => cell(r, 'f' + i, t, 310, 100 + i * 100, 120, '')); r.beat('Three families are ready at the start.');
  [0, 1, 2].forEach(i => { r.go('m', 'f' + i, ''); r.set('f' + i, { s: 'good' }); if (i) r.set('f' + (i - 1), { s: '' }); ['storage', 'queue'].forEach((p, j) => { const v = [['S3', 'SQS'], ['GCS', 'Pub/Sub'], ['dict', 'list']][i][j]; if (!i) cell(r, 'p' + j, v, 560, 150 + j * 100, 130, 'good'); else r.set('p' + j, { v }); r.go('f' + i, 'p' + j, ''); }); r.beat(['One line chooses Amazon: both parts are from Amazon.', 'Another value: both from Google.', 'In the tests: both in memory.'][i]); });
  cell(r, 'u', 'Uploader', 840, 200, 130, 'acc2'); r.go('p0', 'u', ''); r.go('p1', 'u', ''); r.beat('The client never changes, and a mixed pair cannot come about.');
  cell(r, 'x', 'S3Storage(…, …, …, 11 settings)', 560, 380, 320, 'bad'); r.beat('What is left: one object that is hard to build. The Builder is next.', null, BAD);
});

/* ---------- dp-builder ---------- */
const bdEleven = play(r => {
  const V = ['"https…"', '"POST"', 'None', '{"a": 1}', 'None', '5', '3', 'None']; V.forEach((v, i) => cell(r, 'v' + i, v, 90 + i * 117, 80, 105, '')); r.tag('t', 'Request( … )', 500, 30, 'dim'); r.beat('A call with eight values. It runs.');
  ['v5', 'v6'].forEach(k => r.set(k, { s: 'hot' })); r.tag('q', 'timeout or retries?', 735, 130, 'hot'); r.beat('What is 5, and what is 3? The call does not say it.');
  for (let i = 7; i > 1; i--) r.set('v' + i, { v: V[i - 1], s: 'bad' }); r.set('v2', { v: 'new', s: 'hot' }); r.beat('A new parameter in the middle: everything shifts, and it may still run.', null, BAD);
  obj(r, 'o', 'r = Request()', [['url', ' '], ['method', ' '], ['body', ' ']], 300, 220, 230); r.beat('The other way: an empty object, filled line by line.');
  r.set('o', { rows: [['url', ' ', 'bad'], ['method', 'POST', 'good'], ['body', ' ', '']] }); cell(r, 's', 'send(r)', 700, 260, 130, 'bad'); r.go('o', 's', '', 'bad'); r.beat('Readable, but half finished. Nobody stops you from sending it.', null, BAD);
});
const bdKeywords = play(r => {
  r.code(20, 30, 450, '@dataclass(frozen=True, kw_only=True)\nclass Request:\n    url: str\n    method: str = "GET"\n    timeout: float = 10\n    def __post_init__(self):\n        …check…'); cell(r, 'c', 'Request(url="/a", timeout=5)', 740, 60, 290, 'acc2'); r.beat('The names stand in the call. kw_only makes them compulsory.', 0);
  obj(r, 'o', 'Request', [['url', '/a'], ['method', 'GET'], ['timeout', '5']], 740, 140, 200); r.go('c', 'o', ''); r.beat('What is not said gets its default.', 3);
  r.set('o', { s: 'good' }); r.beat('__post_init__ checks the whole before anybody gets the object.', 6);
  cell(r, 'x', 'r.timeout = 0', 620, 310, 150, 'bad'); r.go('x', 'o', '', 'bad'); r.beat('frozen: nobody changes it later.', 0, BAD);
  cell(r, 'p', 'replace(r, timeout=30)', 860, 310, 210, 'good'); r.go('o', 'p', ''); r.beat('A changed copy goes through the check again.'); r.tag('t', 'this replaces most builders', 500, 380, 'hot'); r.beat('Readable and never half finished: both wishes, and no builder.');
});
const bdLeft = play(r => {
  cell(r, 'd', 'all values are known', 200, 60, 200, ''); cell(r, 'd1', 'one call', 500, 60, 120, 'good'); cell(r, 'd2', 'product', 800, 60, 120, 'good'); r.go('d', 'd1', ''); r.go('d1', 'd2', ''); r.beat('Everything known at once: one call is enough.');
  ['city?', 'price?', 'date?', 'stars?'].forEach((t, i) => cell(r, 'f' + i, t, 160, 170 + i * 60, 110, '')); r.tag('ft', 'filters of a search page', 160, 405, 'dim'); r.beat('A search page is different: each filter is there or not.');
  obj(r, 'b', 'builder', [['—', ' ']], 480, 210, 190, 'acc2'); [[0, [['city', 'Pune', 'good']]], [2, [['city', 'Pune', ''], ['date', 'May', 'good']]]].forEach(([i, rows], k) => { r.set('f' + i, { s: 'good' }); r.go('f' + i, 'b', ''); r.set('b', { rows }); r.beat(k ? 'The price was left empty, the date not.' : 'The city was chosen: add it.'); }); r.set('f1', { s: 'dim' }); r.set('f3', { s: 'dim' });
  cell(r, 'p', 'finished query', 800, 240, 150, 'good'); r.go('b', 'p', 'build()'); r.beat('Somebody has to hold the parts until the end: the builder.');
  r.tag('t', 'second reason: the same steps, several representations', 560, 380, 'hot'); r.beat('The book gives another reason, which comes later in this lesson.');
});
const bdCollect = play(r => {
  box(r, 'F', 380, 190, 640, 280, GREY, 'inside one function', 'dim'); r.arr('p', ['', '', ''], 170, 130, { w: 110, idx: false }); r.tag('pt', 'builder: a list, mutable', 290, 180, 'hot'); r.beat('The smallest builder in the world: a list.');
  ['"Dear"', '"Ada"', '"!"'].forEach((t, i) => { r.set('p' + i, { v: t, s: 'hot' }); r.beat(['Append something …', '… and something more …', '… as the program goes along.'][i]); });
  cell(r, 's', '"DearAda!"', 560, 270, 150, 'good'); r.go('p2', 's', '"".join'); r.beat('At the end a str comes into being, immutable.');
  cell(r, 'w', 'rest of the program', 860, 270, 190, 'acc2'); r.go('s', 'w', ''); r.beat('Only the finished product leaves the function.');
  [0, 1, 2].forEach(i => r.set('p' + i, { s: 'dim' })); r.tag('t', 'two types: nobody can pass on the half-finished one by accident', 500, 400, 'good'); r.beat('The builder is thrown away. Unfinished and finished are two types.');
});
const bdCheck = play(r => {
  cell(r, 's1', '.body("id=7")', 150, 100, 160, 'acc2'); cell(r, 'q', 'GET or POST?', 150, 170, 160, 'hot'); r.beat('This step sees only itself. The method may still come later.');
  cell(r, 's2', '.timeout(-1)', 400, 100, 160, 'bad'); r.tag('st', 'wrong in any case: refuse at once', 400, 150, 'bad'); r.beat('What is wrong on its own is refused here, in the line that caused it.', null, BAD);
  cell(r, 'b', 'build()', 680, 100, 130, 'hot'); r.go('s1', 'b', ''); cell(r, 'r1', 'GET + body?', 680, 180, 160, ''); cell(r, 'r2', 'json + form?', 680, 240, 160, ''); cell(r, 'r3', 'title missing?', 680, 300, 160, ''); r.beat('Rules about several parts wait until all lie on the table.');
  r.set('r1', { s: 'bad' }); r.set('r3', { s: 'bad' }); r.set('r2', { s: 'good' }); cell(r, 'e', 'both complaints in one message', 300, 300, 290, 'bad'); r.go('r1', 'e', '', 'bad'); r.beat('Collect the complaints and raise one error that names them all.', null, BAD);
  cell(r, 'p', '__post_init__', 900, 240, 140, 'good'); ['r1', 'r2', 'r3'].forEach(k => r.go(k, 'p', '')); r.beat('Best place: the product itself. Then no way in gets around the rules.');
});
const bdFluent = play(r => {
  ['RequestBuilder(url)', '.method("POST")', '.header("X-Id", "7")', '.build()'].forEach((t, i) => cell(r, 'c' + i, t, 190, 70 + i * 75, 230, i === 3 ? 'dim' : '')); obj(r, 'b', 'the one builder', [['method', 'GET'], ['headers', '{}']], 620, 130, 220, 'acc2'); r.go('c0', 'b', ''); r.beat('One builder comes into being.');
  r.set('b', { rows: [['method', 'POST', 'good'], ['headers', '{}', '']] }); r.go('c1', 'b', ''); r.go('b', 'c2', 'self'); r.beat('A step changes it and returns it. So the next step can hang on.');
  r.set('b', { rows: [['method', 'POST', ''], ['headers', 'X-Id: 7', 'good']] }); r.go('c2', 'b', ''); r.go('b', 'c3', 'self'); r.beat('The same object again: it is handed along the chain.');
  cell(r, 'p', 'Request', 870, 295, 120, 'good'); r.set('c3', { s: 'good' }); r.go('c3', 'p', ''); r.beat('The last step returns something else: the product.');
  cell(r, 'x', 'b2 = b.header(…)', 370, 410, 180, 'bad'); cell(r, 'y', 'b2 is b', 620, 410, 120, 'bad'); r.go('x', 'y', '', 'bad'); r.beat('It looks like a second builder, and it is the same one.', null, BAD);
});
const bdLeftovers = play(r => {
  cell(r, 'a', 'builder A', 130, 90, 120, 'acc2'); cell(r, 'b', 'builder B', 130, 190, 120, 'acc2'); obj(r, 'h', 'class: headers = {}', [['—', ' ']], 400, 110, 210); r.edge('a', 'h', 'line>'); r.edge('b', 'h', 'line>'); r.beat('A dict in the class body belongs to all builders.');
  r.go('a', 'h', 'token A'); r.set('h', { rows: [['Auth', 'token A', 'bad']] }); r.go('h', 'b', 'token A', 'bad'); r.beat('The token of customer A turns up in the request of customer B.', null, BAD);
  cell(r, 'p', 'finished product', 680, 90, 160, 'good'); r.arr('l', ['1', ''], 860, 90, { w: 50, idx: false }); r.edge('p', 'l0', 'bad>'); r.beat('Second mistake: build() hands out its own list.', null, BAD);
  r.set('l1', { v: '2', s: 'bad' }); r.beat('Somebody calls add(2), and the finished product grows.', null, BAD);
  cell(r, 'c', 'self._headers = {} in __init__', 280, 330, 280, 'good'); cell(r, 'd', 'return Product(tuple(self._items))', 720, 330, 320, 'good'); r.beat('Containers in __init__, immutable copies into the product.');
  r.tag('t', 'after build(): empty it, forbid it, or allow it, but decide', 500, 400, 'hot'); r.beat('And decide what a second build() should do.');
});
const bdNew = play(r => {
  cell(r, 'b', 'base', 130, 200, 90, 'acc2'); cell(r, 'bf', '(active)', 130, 250, 110, ''); r.beat('A begun query with one filter.');
  cell(r, 'x', 'x', 430, 110, 90, 'good'); cell(r, 'xf', '(active, age > 30)', 430, 160, 190, ''); r.go('b', 'x', 'where()'); r.beat('where() copies it and adds to the copy.');
  cell(r, 'y', 'y', 430, 290, 90, 'good'); cell(r, 'yf', '(active, city)', 430, 340, 190, ''); r.go('b', 'y', 'where()'); r.beat('Once more from the same beginning. The two do not disturb each other.');
  r.hot(['b', 'bf']); r.beat('base still has one filter. So it can be a template.');
  r.code(600, 90, 370, 'new = copy.copy(self)\nnew.filters = self.filters + (cond,)\nreturn new'); r.beat('The parts must be tuples: a list would be shared by all the copies.', 1);
  cell(r, 'z', 'base.where("city")', 780, 260, 200, 'bad'); r.tag('zt', 'result thrown away: filter missing', 780, 300, 'bad'); r.beat('The typical mistake: the result is not stored.', null, BAD);
});
const bdRecipe = play(r => {
  cell(r, 'd', 'monthly()', 130, 200, 120, 'hot'); ['title', 'text', 'table'].forEach((t, i) => cell(r, 's' + i, t, 320, 110 + i * 90, 110, '')); r.beat('The director knows the recipe: title, text, table.');
  box(r, 'H', 580, 200, 200, 300, GREEN, 'HtmlBuilder'); box(r, 'M', 830, 200, 200, 300, VIO, 'MarkdownBuilder', 'hot');
  const H = ['<h1>Sales</h1>', '<p>2 regions</p>', '<table>…'], M = ['# Sales', '2 regions', '| north | 120 |']; [0, 1, 2].forEach(i => { r.go('d', 's' + i, ''); r.go('s' + i, 'h' + i, ''); inn(r, 'h' + i, H[i], 580, 110 + i * 90, 175, 'good'); inn(r, 'm' + i, M[i], 830, 110 + i * 90, 175, 'good'); r.beat(['The same step, two forms: a title …', '… a sentence …', '… and a table.'][i]); });
  cell(r, 'c', 'client', 130, 400, 110, 'acc2'); r.go('H_t', 'c', 'result()'); r.beat('The client asks the builder for the result, not the director.');
  cell(r, 'n', 'alarm()', 130, 280, 120, 'good'); r.beat('A new recipe works with all the builders at once.');
});
const bdTests = play(r => {
  const F = [['customer', 'Ada'], ['address', 'Main St 1'], ['status', 'paid'], ['cancelled_at', '—'], ['items', '1']]; obj(r, 'o', 'valid defaults', F, 230, 110, 260); r.beat('One place knows a valid order.');
  cell(r, 't1', 'an_order()', 660, 90, 160, 'good'); r.go('o', 't1', ''); r.beat('A test that does not care takes it as it is.');
  cell(r, 't2', '.cancelled()', 660, 180, 160, 'hot'); r.go('t2', 'o', ''); r.set('o', { rows: [['customer', 'Ada', ''], ['address', 'Main St 1', ''], ['status', 'cancelled', 'good'], ['cancelled_at', '12:00', 'good'], ['items', '1', '']] }); r.beat('One word sets two fields that belong together.');
  cell(r, 't3', '.with_items(3)', 660, 260, 160, 'hot'); r.go('t3', 'o', ''); r.set('o', { rows: [['customer', 'Ada', ''], ['address', 'Main St 1', ''], ['status', 'cancelled', ''], ['cancelled_at', '12:00', ''], ['items', '3', 'good']] }); r.beat('The test says only what is special about it.');
  cell(r, 'n', 'new required field: country', 230, 370, 250, 'bad'); cell(r, 'k', '1 place edited, not 200 tests', 660, 370, 270, 'good'); r.go('n', 'k', ''); r.beat('And a new required field is added in one place.');
});
const bdLibrary = play(r => {
  cell(r, 'a', 'add("test", "build")', 180, 80, 190, ''); cell(r, 'b', 'add("build", "fetch")', 180, 150, 190, ''); cell(r, 's', 'TopologicalSorter', 470, 115, 190, 'acc2', 56); r.go('a', 's', ''); r.go('b', 's', ''); r.beat('Collect edges, in any order.');
  cell(r, 'p', 'prepare()', 720, 115, 130, 'hot'); r.go('s', 'p', ''); r.beat('prepare() closes the collection and looks for cycles.');
  cell(r, 'x', 'add(…)', 720, 200, 130, 'bad'); cell(r, 'xe', 'ValueError', 890, 200, 130, 'bad'); r.go('x', 'xe', '', 'bad'); r.beat('From now on adding is an error. Very clear.', null, BAD);
  [['add_argument', 'parse_args()', 'Namespace'], ['msg["Subject"]', 'as_bytes()', 'the mail'], ['Request(…)', 'prepare()', 'PreparedRequest']].forEach((L, i) => { L.forEach((t, j) => cell(r, `r${i}_${j}`, t, 190 + j * 300, 280 + i * 60, 190, ['', 'hot', 'good'][j])); r.go(`r${i}_0`, `r${i}_1`, ''); r.go(`r${i}_1`, `r${i}_2`, ''); r.beat(['argparse: collect options, then check and read them all.', 'EmailMessage: headers and parts, and at the end the bytes.', 'requests: a loose description becomes a finished request.'][i]); });
});
const bdTooMuch = play(r => {
  obj(r, 'p', 'Request', [['url', ''], ['method', ''], ['timeout', '']], 200, 80, 170); obj(r, 'b', 'RequestBuilder', [['_url', 'url()'], ['_method', 'method()'], ['_timeout', 'timeout()']], 480, 80, 230, 'bad'); r.beat('The same fields twice, and a method for each on top.', null, BAD);
  cell(r, 'c', '.url().method().timeout().build()', 790, 110, 300, 'bad'); r.beat('And every use is one chain. No if, no loop, no check.', null, BAD);
  cell(r, 'd', 'Request(url=…, method=…, timeout=…)', 480, 260, 340, 'good'); r.go('b', 'd', ''); r.beat('Delete it. One call with names says the same.');
  cell(r, 'e', 'RequestBuilder().build()', 250, 350, 230, 'bad'); r.tag('et', 'url forgotten: found at run time', 250, 395, 'bad'); r.beat('And a forgotten step is found only when the program runs.', null, BAD);
  cell(r, 'f', 'RequestBuilder(url)', 720, 350, 200, 'good'); r.tag('ft', 'compulsory → constructor', 720, 395, 'good'); r.go('e', 'f', ''); r.beat('If you do need a builder: compulsory values go into its constructor.');
});
const bdNeighbours = play(r => {
  cell(r, 'q', '“What is a builder for?”', 500, 40, 230, 'acc2'); r.beat('Begin with the situation, not with the diagram.');
  cell(r, 'a', 'parts one by one', 220, 120, 180, 'hot'); cell(r, 'b', 'valid object at the end', 560, 120, 220, 'good'); r.go('a', 'b', ''); r.beat('“The parts arrive one by one, and I want a valid object at the end.”');
  cell(r, 'c', 'all known at once', 220, 190, 180, ''); cell(r, 'd', 'frozen dataclass', 560, 190, 220, 'good'); r.go('c', 'd', ''); r.beat('“If all is known at once, I use a dataclass.” They wait for this.');
  [['Factory Method', 'which class?'], ['Abstract Factory', 'which family?'], ['Builder', 'in which steps?']].forEach(([x, y], i) => { cell(r, 'f' + i, x, 200 + i * 300, 290, 170, i === 2 ? 'hot' : 'acc2'); cell(r, 'g' + i, y, 200 + i * 300, 350, 170, ''); r.go('f' + i, 'g' + i, ''); }); r.beat('Each of the creating patterns answers another question.');
  r.tag('t', 'then: select().where(), and the lost result', 500, 410, 'good'); r.beat('And an example that everybody knows, together with its trap.');
});
const bdShort = play(r => {
  choose(r, [['all values known at once?', 'frozen dataclass', 'The settings of the storage: names and defaults.'], ['parts from ifs and loops?', 'builder + build()', 'The filters of the search page.'], ['begun ones are shared?', 'a new one each step', 'The basic query that many pages use.'], ['several representations?', 'director + builders', 'The monthly report as HTML and Markdown.'], ['one like it exists already?', 'copy it', 'And this is the next lesson: Prototype.']], 'Which form fits? Ask from top to bottom.', 'Take the first answer that is enough.', { w: 300, aw: 230 });
});

/* ---------- dp-prototype ---------- */
const ptLike = play(r => {
  const G = r.grid('g', Array(4).fill(0).map(() => Array(10).fill('')), 60, 90, { w: 26, h: 26 }); r.tag('gt', 'house style: 40 settings', 195, 50, 'hot'); r.beat('A chart style with forty settings. Two days of work.');
  const H = r.grid('h', Array(4).fill(0).map(() => Array(10).fill('')), 640, 90, { w: 26, h: 26 }); r.tag('ht', 'described again by hand', 775, 50, 'dim'); H.mark(1, 3, 'bad'); H.mark(2, 7, 'bad'); H.mark(0, 9, 'hot'); r.beat('Describe it again for one larger font: two settings were forgotten.', null, BAD);
  cell(r, 's', '“like this one, but with font 20”', 500, 280, 300, 'acc2'); r.beat('What people really say is this.');
  H.mark(1, 3, ''); H.mark(2, 7, ''); r.set('ht', { t: 'copied, one change' }); r.go('g1_9', 'h1_0', 'copy'); r.beat('So copy the finished one and change one field.');
  ['a tuned model', 'a document made by hand', 'a hash after 1 GB'].forEach((t, i) => cell(r, 'x' + i, t, 200 + i * 300, 370, 240, 'good')); r.beat('And some objects you could not even describe again.');
});
const ptTwin = play(r => {
  cell(r, 'c', 'client', 110, 190, 110, 'acc2'); cell(r, 's', 'shape', 350, 190, 120, 'hot'); r.tag('st', 'some Shape, class unknown', 350, 235, 'dim'); r.edge('c', 's', 'line>'); r.beat('The client holds some shape. It does not know the class.');
  r.go('c', 's', 'clone()'); r.put('o1', { k: 'dot', v: 'Circle', x: 600, y: 190, r: 44, s: 'good' }); r.go('s', 'o1', ''); r.beat('It asks the object for a twin and gets a circle back.');
  cell(r, 'k', 'kind = class', 820, 90, 160, ''); cell(r, 'k2', 'new kind: write code', 820, 145, 200, 'bad'); r.beat('With factories every kind is a class. A new one is new code.');
  cell(r, 'd', 'kind = object', 820, 250, 160, 'good'); cell(r, 'd2', 'orc, hp = 500 → “boss”', 820, 305, 210, 'good'); r.beat('Here a kind is an object. A new one is data.');
  r.tag('t', 'from a file, from a user, while the program runs', 500, 390, 'hot'); r.beat('So new kinds may appear while the program is running.');
});
const ptOutside = play(r => {
  obj(r, 'o', 'BarChart', [['font', 'mono'], ['palette', 'house'], ['legend', 'left'], ['zoomed', 'yes']], 180, 110, 200); r.beat('An object with four fields. One came after its creation.');
  cell(r, 'h', 'Chart(old.font, old.palette)', 490, 70, 260, 'bad'); obj(r, 'n', 'Chart', [['font', 'mono'], ['palette', 'house']], 820, 60, 190, 'bad'); r.go('o', 'h', '', 'bad'); r.go('h', 'n', '', 'bad'); r.beat('By hand: the wrong class, and two fields are missing.', null, BAD);
  cell(r, 'c', 'copy.copy(old)', 490, 290, 170, 'hot'); r.go('o', 'c', ''); r.beat('copy asks the object for its class and its whole state.');
  obj(r, 'm', 'BarChart', [['font', 'mono'], ['palette', 'house'], ['legend', 'left'], ['zoomed', 'yes']], 820, 220, 190); r.go('c', 'm', ''); r.beat('Same class, all fields, also those added later.');
  cell(r, 'i', '__init__ does not run', 490, 370, 200, 'hot'); r.beat('But __init__ is skipped: no counter, no check.');
});
const ptShallow = play(r => {
  obj(r, 'a', 'a', [['title', '"Sales"'], ['tags', '●']], 200, 70, 190, 'acc2'); cell(r, 'l', '["2026"]', 620, 190, 170, 'good'); r.edge('a', 'l', 'ref>'); r.beat('An object with a text and a list.');
  obj(r, 'b', 'b = copy(a)', [['title', '"Sales"'], ['tags', '●']], 200, 270, 190, 'acc2'); r.edge('b', 'l', 'ref>'); r.beat('The shallow copy: a new box, and its arrows point to the same content.');
  r.set('b', { rows: [['title', '"Costs"', 'good'], ['tags', '●', '']] }); r.beat('b.title = "Costs" moves one arrow of b. The original keeps its title.');
  r.go('b', 'l', 'append("x")'); r.set('l', { v: '["2026", "x"]', s: 'bad' }); r.beat('b.tags.append("x") follows the arrow and changes the common list.', null, BAD);
  r.set('a', { rows: [['title', '"Sales"', ''], ['tags', '● has "x"', 'bad']] }); r.beat('Now a has the tag as well.', null, BAD);
  r.tag('t', 'is there something changeable inside, and will it be changed?', 500, 410, 'hot'); r.beat('If nothing inside can change, the shallow copy is perfect.');
});
const ptMemo = play(r => {
  cell(r, 'x', 'x', 140, 120, 80, 'acc2'); cell(r, 'y', 'y', 140, 270, 80, 'acc2'); r.edge('x', 'y', 'line>', 'peer', .5); r.edge('y', 'x', 'line>', 'peer', .5); obj(r, 'm', 'memo', [['—', ' ']], 500, 130, 190); r.beat('Two objects that point to each other. And an empty notebook.');
  cell(r, 'x2', 'x2', 800, 120, 80, 'good'); r.go('x', 'x2', ''); r.set('m', { rows: [['id(x)', 'x2', 'good']] }); r.beat('x gets an empty copy, which is noted at once.');
  cell(r, 'y2', 'y2', 800, 270, 80, 'good'); r.go('y', 'y2', ''); r.edge('x2', 'y2', 'ok>', 'peer', .5); r.set('m', { rows: [['id(x)', 'x2', ''], ['id(y)', 'y2', 'good']] }); r.beat('x points to y, so y is copied too and noted.');
  r.go('y', 'm', 'x again?'); r.set('m', { rows: [['id(x)', 'x2', 'hot'], ['id(y)', 'y2', '']] }); r.beat('y points back to x. Is x in the notebook? Yes.');
  r.edge('y2', 'x2', 'ok>', 'peer', .5); r.go('m', 'y2', 'x2'); r.beat('So it takes x2 instead of starting again. The circle is closed.');
  cell(r, 'l', 'Lock()', 500, 360, 110, 'bad'); r.tag('lt', 'TypeError: cannot pickle', 680, 360, 'bad'); r.beat('What belongs to the operating system cannot be copied at all.', null, BAD);
});
const ptNot = play(r => {
  const F = [['lines', 'copy', 'good', 'The lines belong to this invoice: copy them.'], ['client', 'share', 'acc2', 'The database client is a service: share it, or you get two.'], ['lock', 'new', 'hot', 'A lock cannot be copied: a fresh one.'], ['cache', 'new', 'hot', 'A cache starts empty.'], ['number 17', 'new', 'hot', 'And the number? It looks so harmless.']]; r.tag('h1', 'field', 200, 40, 'dim'); r.tag('h2', 'decision', 470, 40, 'dim'); r.beat('Go through the fields. There are exactly three answers.');
  F.forEach(([a, b, s, c], i) => { cell(r, 'f' + i, a, 200, 85 + i * 62, 150, ''); cell(r, 'd' + i, b, 470, 85 + i * 62, 120, s); r.go('f' + i, 'd' + i, ''); r.beat(c); });
  r.set('d4', { v: 'copied', s: 'bad' }); obj(r, 'db', 'table invoice', [['17', 'Ada, paid'], ['18', '…']], 800, 130, 210); r.beat('If it is copied along, there are two invoices with the number 17.', null, BAD);
  r.go('d4', 'db', 'save()', 'bad'); r.set('db', { rows: [['17', 'Bob, open', 'bad'], ['18', '…', '']] }); r.beat('Saving overwrites the original. No error, nowhere.', null, BAD);
});
const ptHook = play(r => {
  r.code(20, 30, 470, 'def __deepcopy__(self, memo):\n    new = type(self).__new__(type(self))\n    memo[id(self)] = new\n    new.lines = copy.deepcopy(self.lines, memo)\n    new.client = self.client\n    new.number = next(numbers)\n    return new'); obj(r, 'o', 'invoice 17', [['lines', '[tea 2]'], ['client', '●']], 760, 50, 190); obj(r, 'n', 'the copy', [['lines', ' '], ['client', ' '], ['number', ' ']], 760, 260, 190); cell(r, 'c', 'client', 910, 190, 90, 'acc2'); r.edge('o', 'c', 'ref>'); r.beat('First an empty object of the same class. __init__ stays out.', 1);
  cell(r, 'm', 'memo: 17 → copy', 585, 190, 150, 'hot'); r.beat('Enter it into the memo at once, so that references back find it.', 2);
  r.set('n', { rows: [['lines', '[tea 2]', 'good'], ['client', ' ', ''], ['number', ' ', '']] }); r.go('o', 'n', 'copy'); r.beat('Copy: the lines, with the memo passed on.', 3);
  r.set('n', { rows: [['lines', '[tea 2]', ''], ['client', '●', 'good'], ['number', ' ', '']] }); r.edge('n', 'c', 'ref>'); r.beat('Share: only the reference to the client.', 4);
  r.set('n', { rows: [['lines', '[tea 2]', ''], ['client', '●', ''], ['number', '18', 'good']] }); r.beat('Renew: the next number.', 5);
  cell(r, 's', 'deepcopy(x, {id(client): client})', 260, 330, 300, 'good'); r.beat('Or without a hook: tell the memo that the client is “already copied”.');
});
const ptFrozen = play(r => {
  obj(r, 'a', 'HOUSE (frozen)', [['font_size', '11'], ['palette', '●'], ['grid', '●']], 190, 110, 210, 'acc2'); cell(r, 'p', '("navy", "orange")', 530, 90, 190, ''); cell(r, 'g', 'True', 530, 200, 90, ''); r.edge('a', 'p', 'ref>'); r.edge('a', 'g', 'ref>'); r.beat('A frozen template. Nothing in it can change.');
  obj(r, 'b', 'projector', [['font_size', '20', 'good'], ['palette', '●'], ['grid', '●']], 850, 110, 210, 'good'); r.edge('b', 'p', 'ref>'); r.edge('b', 'g', 'ref>'); r.beat('replace(HOUSE, font_size=20): one field new, all the others shared.');
  r.hot(['p', 'g'], 'good'); r.beat('Sharing is safe here, because nobody can change the content.');
  cell(r, 'x', 'replace(HOUSE, font_size=200)', 300, 320, 280, 'bad'); r.tag('xt', 'ValueError from __post_init__', 300, 360, 'bad'); r.beat('replace goes through __init__, so the check runs again.', null, BAD);
  cell(r, 'l', 'tags: list', 700, 320, 120, 'bad'); cell(r, 'l2', 'tags: tuple', 870, 320, 130, 'good'); r.go('l', 'l2', ''); r.beat('But frozen only forbids assigning. Put tuples inside, not lists.');
});
const ptShelf = play(r => {
  obj(r, 's', 'TEMPLATES', [['invoice', '●'], ['reminder', '●']], 480, 120, 200, 'acc2'); cell(r, 'u', 'make("reminder", customer="Ada")', 190, 60, 290, ''); r.go('u', 's', ''); r.beat('Somebody asks for a reminder by name.');
  cell(r, 'c', 'copy for Ada', 810, 100, 150, 'good'); r.go('s', 'c', 'copy'); r.beat('A copy goes out, never the original.');
  cell(r, 'f', 'enemies.toml', 190, 210, 150, 'hot'); r.go('f', 's', 'load'); r.set('s', { rows: [['invoice', '●', ''], ['reminder', '●', ''], ['boss', '●', 'good']] }); r.beat('New kinds are entries: from a file, or made by a user.');
  cell(r, 'i', 'my object', 190, 320, 130, ''); cell(r, 'i2', 'its copy', 480, 320, 130, 'good'); r.go('i', 'i2', 'register()'); r.go('i2', 's', ''); r.beat('What comes in is copied as well …'); r.set('i', { v: 'changed later', s: 'bad' }); r.beat('… so later changes from outside do not reach the shelf.');
});
const ptDrawn = play(r => {
  obj(r, 't', 'TEMPLATES["standard"]', [['price', '100'], ['discount', '0']], 480, 70, 250, 'acc2'); cell(r, 'a', 'order = TEMPLATES[…]', 150, 100, 200, ''); r.edge('a', 't', 'bad>'); r.beat('The copy was forgotten: order is the template itself.');
  r.go('a', 't', 'discount = 10', 'bad'); r.set('t', { rows: [['price', '100', ''], ['discount', '10', 'bad']] }); r.beat('One line changes the template.', null, BAD);
  [0, 1, 2].forEach(i => { cell(r, 'o' + i, 'new order: 90', 830, 60 + i * 60, 160, 'bad'); r.go('t', 'o' + i, '', 'bad'); }); r.beat('Every later order has ten per cent off, until the restart.', null, BAD);
  cell(r, 'f', '@dataclass(frozen=True)', 260, 290, 220, 'good'); cell(r, 'fe', 'FrozenInstanceError, in the careless line', 680, 290, 340, 'good'); r.go('f', 'fe', ''); r.beat('An immutable template raises the error where the mistake was made.');
  cell(r, 'm', 'only make() is public', 260, 360, 220, 'good'); cell(r, 'me', 'nobody can reach the original', 680, 360, 340, 'good'); r.go('m', 'me', ''); r.beat('Or hide the shelf behind a function that copies.');
});
const ptDb = play(r => {
  obj(r, 'i', 'invoice', [['17', 'Ada', ''], ['', '', '']], 220, 70, 200); obj(r, 'l', 'line', [['17', 'tea'], ['17', 'cups']], 220, 230, 200); r.edge('l', 'i', 'line>'); r.beat('An invoice is one row, and its lines are rows of another table.');
  cell(r, 'p', 'pk = None; save()', 530, 90, 190, 'hot'); r.go('i', 'p', ''); r.set('i', { rows: [['17', 'Ada', ''], ['18', 'Ada', 'good']] }); r.beat('Without the key it is saved as a new row.');
  cell(r, 'q', 'lines of 18?', 530, 250, 190, 'bad'); r.beat('But the lines did not come along. An empty invoice.', null, BAD);
  r.set('q', { v: 'copy the lines too', s: 'good' }); r.go('q', 'l', ''); r.set('l', { rows: [['17', 'tea', ''], ['17', 'cups', ''], ['18', 'tea', 'good'], ['18', 'cups', 'good']] }); r.beat('Copy them too, in the same transaction.');
  ['paid_at → empty', 'number → new', 'PDF → not along'].forEach((t, i) => cell(r, 'd' + i, t, 830, 90 + i * 65, 190, 'hot')); r.beat('And some fields no database can decide for you.');
  cell(r, 'm', 'invoice.duplicate()', 530, 390, 220, 'good'); r.beat('So: one method, and all buttons and scripts use it.');
});
const ptCost = play(r => {
  r.arr('a', Array(12).fill(''), 90, 80, { w: 50, idx: false }); r.tag('at', 'DEFAULTS: many inner dicts', 380, 130, 'dim'); r.beat('A large dict of settings. One value should be different.');
  r.arr('b', Array(12).fill(''), 90, 200, { w: 50, idx: false, s: 'bad' }); [0, 4, 8, 11].forEach(i => r.go('a' + i, 'b' + i, '', 'bad')); r.tag('bt', 'deepcopy: everything new, in every request', 380, 250, 'bad'); r.beat('deepcopy copies every single piece. In a web server, per request.', null, BAD);
  r.del(...Array.from({ length: 12 }, (_, i) => 'b' + i)); r.set('bt', { t: '{**DEFAULTS, "timeout": 5}', s: 'good' }); cell(r, 'n', 'new outer dict', 300, 200, 180, 'good'); cell(r, 'v', 'timeout: 5', 520, 200, 130, 'good'); r.edge('n', 'v', 'ok>'); ['a0', 'a5', 'a9'].forEach(k => r.edge('n', k, 'ref>')); r.beat('One new layer, and the inner parts are shared.');
  cell(r, 'p', 'pandas 3: copies when somebody writes', 300, 340, 330, ''); cell(r, 'c', 'copy_context(): immutable pieces', 700, 340, 310, ''); r.beat('Libraries share too, and copy only what is changed.');
  r.tag('t', 'what nobody changes need not be copied', 500, 410, 'hot'); r.beat('The cheapest copy is the one that you do not need.');
});
const ptFound = play(r => {
  box(r, 'B', 300, 80, 480, 60, GREY); inn(r, 'p', '1 GB common beginning', 300, 80, 420, 'acc2'); cell(r, 'h', 'hash state', 300, 175, 150, 'hot'); r.go('p', 'h', 'read once'); r.beat('hashlib: the long beginning is calculated once.');
  ['a', 'b', 'c'].forEach((t, i) => { cell(r, 'c' + i, 'copy + "' + t + '"', 130 + i * 170, 265, 140, 'good'); r.go('h', 'c' + i, 'copy()'); }); r.beat('Then a copy of the state for each ending. Nothing is read again.');
  cell(r, 'e', 'policy.default', 760, 70, 160, ''); cell(r, 'e2', '.clone(max_line_length=100)', 760, 130, 260, 'good'); r.go('e', 'e2', ''); r.beat('email.policy has clone() by name, with the changes as arguments.');
  cell(r, 's', 'trained model', 670, 240, 150, ''); cell(r, 's2', 'same settings, untrained', 850, 310, 220, 'good'); r.go('s', 's2', 'clone()'); r.beat('scikit-learn: the clone keeps the settings and forgets what was learned.');
  r.tag('t', 'every clone() decides what comes along', 500, 400, 'hot'); r.beat('The same question everywhere: what does a copy take along?');
});
const ptShort = play(r => {
  cell(r, 'q', '“like this one, but …”', 500, 40, 230, 'acc2'); r.beat('You have the right object already. Which copy do you take?');
  [['content cannot change', 'replace()', 'good', 'Immutable: one field new, the rest shared.'], ['content is only read', 'copy.copy', 'good', 'One new layer is enough.'], ['content will be changed', 'copy.deepcopy', 'hot', 'Everything new, with the memo.'], ['key, lock, client inside', '__deepcopy__', 'hot', 'Then decide field by field.']].forEach(([a, b, s, c], i) => { cell(r, 'a' + i, a, 290, 120 + i * 65, 240, ''); cell(r, 'b' + i, b, 680, 120 + i * 65, 180, s); r.go('a' + i, 'b' + i, ''); r.beat(c); });
  r.tag('t', 'next: one single object for the whole program', 500, 400, 'hot'); r.beat('Next comes the opposite of copying: only one, for everybody.');
});

/* ---------- dp-singleton ---------- */
const sgPools = play(r => {
  cell(r, 'a', 'shop.py', 130, 90, 120, 'acc2'); cell(r, 'p', 'pool: 60', 380, 90, 130, 'good'); r.edge('a', 'p', 'line>'); const B = bars(r, 'b', [['limit', 200, '100', ''], ['in use', 120, '60', 'good']], 380, { x: 680, step: 170, w: 110 }); B.put(0); B.put(1); r.beat('One pool with 60 connections. The database allows 100.');
  cell(r, 'c', 'report.py', 130, 230, 120, 'acc2'); r.beat('A new module also needs the database.');
  cell(r, 'q', 'pool: 60', 380, 230, 130, 'bad'); r.edge('c', 'q', 'bad>'); B.set(1, 240, '120', 'bad'); r.beat('It makes a pool of its own: 120 connections are wanted.', null, BAD);
  cell(r, 'e', 'too many connections', 380, 330, 210, 'bad'); r.beat('The database refuses. Each pool by itself is perfectly fine.', null, BAD);
  r.del('q', 'e'); r.edge('c', 'p', 'ok>'); B.set(1, 120, '60', 'good'); r.beat('There must be one. But who takes care of that?');
});
const sgPromises = play(r => {
  cell(r, 's', 'Singleton', 500, 50, 150, 'hot'); cell(r, 'a', 'only one instance', 260, 150, 200, 'good'); cell(r, 'b', 'reachable from everywhere', 740, 150, 230, 'bad'); r.edge('s', 'a', 'line>'); r.edge('s', 'b', 'line>'); r.beat('One pattern, two promises, joined by an “and”.');
  ['Config()', 'Config()', 'Config()'].forEach((t, i) => cell(r, 'c' + i, t, 120 + i * 140, 250, 115, '')); cell(r, 'o', 'one object', 260, 350, 130, 'good'); [0, 1, 2].forEach(i => r.go('c' + i, 'o', '')); r.beat('The number: however often you ask, it is the same object.');
  const P = [[610, 250], [740, 250], [870, 250], [670, 320], [810, 320]]; P.forEach(([x, y], i) => cell(r, 'd' + i, 'code', x, y, 80, '')); cell(r, 'g', 'Config.instance()', 740, 400, 190, 'bad'); P.forEach((_, i) => r.go('d' + i, 'g', '', 'bad')); r.beat('The access: any code can reach it, however deep it lies.', null, BAD);
  r.hot('a', 'good'); r.beat('The first is often a real need.'); r.hot('b', 'bad'); r.beat('The second is a convenience, and nearly all the trouble comes from it.', null, BAD);
});
const sgModule = play(r => {
  ['a.py', 'b.py', 'c.py'].forEach((t, i) => cell(r, 'f' + i, t, 110, 90 + i * 100, 90, '')); obj(r, 's', 'sys.modules', [['—', ' ']], 420, 150, 190); obj(r, 'd', 'db.py', [['pool', ' ']], 790, 150, 190, 'acc2'); r.beat('Three files write: from db import pool.');
  r.go('f0', 's', 'import db'); r.go('s', 'd', 'not there: execute'); r.set('d', { rows: [['pool', 'Pool()', 'good']] }); r.set('s', { rows: [['db', '●', 'good']] }); r.beat('The first import executes the file. The pool comes into being.');
  r.go('f1', 's', 'import db'); r.hot('s', 'good'); r.beat('The second finds the module in sys.modules. Nothing is executed.'); r.go('f2', 's', 'import db'); r.beat('The third as well. All three have the same pool.');
  cell(r, 't', 'a test wants one small function of db.py', 300, 390, 340, 'hot'); cell(r, 'u', 'opens connections', 790, 390, 180, 'bad'); r.go('t', 'u', '', 'bad'); r.beat('The price: it is created at import, needed or not.', null, BAD);
});
const sgCache = play(r => {
  r.code(20, 40, 400, '@functools.cache\ndef get_settings():\n    return Settings()'); cell(r, 'c', 'cache: empty', 620, 70, 170, ''); r.beat('An ordinary class and a function with a memory.', 0);
  cell(r, 'u1', 'get_settings()', 130, 240, 150, 'acc2'); r.go('u1', 'code', ''); r.set('c', { v: 'cache: ●', s: 'good' }); cell(r, 's', 'Settings', 870, 70, 130, 'good'); r.edge('c', 's', 'ok>'); r.beat('The first call runs the function and keeps the result.', 2);
  cell(r, 'u2', 'get_settings()', 330, 240, 150, 'acc2'); r.go('u2', 'c', ''); r.beat('The second call gets the same object. The function does not run.');
  cell(r, 't', 'cache_clear()', 620, 240, 160, 'hot'); r.go('t', 'c', ''); r.cut('c', 's'); r.set('c', { v: 'cache: empty', s: '' }); r.beat('A test can empty the memory. The classic form has no such exit.');
  ['get_pool("orders")', 'get_pool("users")'].forEach((t, i) => { cell(r, 'g' + i, t, 250, 340 + i * 60, 210, ''); cell(r, 'h' + i, 'pool ' + (i + 1), 620, 340 + i * 60, 110, 'good'); r.go('g' + i, 'h' + i, ''); }); r.beat('With an argument there is one object per argument.');
});
const sgInit = play(r => {
  r.code(20, 30, 430, 'class Config:\n    def __new__(cls):\n        if cls._it is None:\n            cls._it = super().__new__(cls)\n        return cls._it\n    def __init__(self):\n        self.values = {}'); obj(r, 'o', 'the one object', [['values', '{}']], 740, 60, 230, 'acc2'); r.beat('a = Config(): __new__ makes the object, __init__ fills it.', 3);
  r.set('o', { rows: [['values', 'debug: True', 'good']] }); r.beat('Somebody sets debug to True.');
  cell(r, 'b', 'b = Config()', 740, 180, 150, 'hot'); r.go('b', 'code', ''); r.beat('Elsewhere Config() is called again. __new__ returns the old object.', 4);
  r.go('code', 'o', '', 'bad'); r.set('o', { rows: [['values', '{}', 'bad']] }); r.beat('But Python calls __init__ on it again. debug is gone.', 6, BAD);
  cell(r, 'g', 'if self._ready: return', 300, 300, 230, 'good'); r.beat('A guard at the beginning of __init__ helps.');
  cell(r, 'p', 'Config("b.toml")', 620, 300, 170, 'bad'); cell(r, 'q', 'settings of a.toml', 840, 300, 180, 'bad'); r.go('p', 'q', '', 'bad'); r.beat('But what about arguments? They are ignored, silently.', null, BAD);
});
const sgMeta = play(r => {
  cell(r, 'u', 'Metrics()', 120, 180, 120, 'acc2'); box(r, 'M', 430, 180, 330, 170, AMB, 'SingletonMeta.__call__', 'hot'); inn(r, 'd', 'dict: empty', 430, 190, 200, ''); cell(r, 'n', '__new__', 770, 130, 120, ''); cell(r, 'i', '__init__', 770, 230, 120, ''); r.beat('A call on a class goes to the __call__ of its metaclass.');
  r.go('u', 'M_t', ''); r.go('d', 'n', ''); r.hot('n', 'good'); r.beat('The first time it lets the call through: __new__ …'); r.go('n', 'i', ''); r.hot('i', 'good'); r.set('d', { v: 'dict: Metrics → ●', s: 'good' }); r.beat('… and __init__. Then it notes the object.');
  r.go('u', 'd', ''); r.set('n', { s: 'dim' }); r.set('i', { s: 'dim' }); r.beat('The second time it finds it. Neither of the two runs: no trap.');
  cell(r, 'a', 'class X(ABC, metaclass=SingletonMeta)', 330, 350, 360, 'bad'); cell(r, 'b', 'TypeError: metaclass conflict', 770, 350, 270, 'bad'); r.go('a', 'b', '', 'bad'); r.beat('But together with an ABC the two metaclasses quarrel.', null, BAD);
  r.tag('t', 'much machinery for what @cache does in one line', 500, 410, 'hot'); r.beat('Correct, and nearly always too much.');
});
const sgRace = play(r => {
  const L = lanes(r, 'l', ['thread A', 'thread B'], { x: 170, y: 70, dy: 75, T: 10, w: 780 }); L.put(0, 0, 1.6, 'None?', 'hot'); r.beat('Thread A looks: there is none yet.'); L.put(0, 1.7, 6, 'Pool() opens connections …', ''); L.put(1, 2.2, 3.8, 'None?', 'hot'); r.beat('While A is creating, B looks. Still none.');
  L.put(1, 3.9, 8.2, 'Pool() opens connections …', 'bad'); r.beat('So B creates one as well. Two pools, one without an owner.', null, BAD);
  const M = lanes(r, 'm', ['A', 'B'], { x: 170, y: 270, dy: 75, T: 10, w: 780 }); M.put(0, 0, 1.2, 'look', ''); M.put(0, 1.3, 6, 'lock · look · create', 'good'); M.put(1, 1.5, 2.7, 'look', ''); M.put(1, 2.8, 6, 'waits for the lock', 'dim'); r.beat('With a lock: B sees nothing too, but has to wait.');
  M.put(1, 6.1, 8.6, 'look again: there!', 'good'); r.beat('And looks again when its turn comes. Now there is one.'); M.put(0, 8.7, 10, 'look', 'good'); r.beat('Later everybody only looks, without a lock. That is quick.');
});
const sgTwice = play(r => {
  cell(r, 'g', 'Gunicorn', 120, 110, 120, 'acc2'); [0, 1, 2, 3].forEach(i => { box(r, 'P' + i, 320 + i * 175, 110, 155, 100, GREY, 'worker ' + (i + 1), 'dim'); inn(r, 'p' + i, 'pool: 60', 320 + i * 175, 125, 110, i ? 'bad' : 'good'); }); r.beat('Four processes: each has its own memory and its own “only” pool.', null, BAD);
  cell(r, 'f', 'app.py', 120, 290, 110, 'hot'); cell(r, 'm', '__main__.pool', 420, 250, 170, 'good'); r.go('f', 'm', 'python app.py'); r.beat('One process, one file: started as a program it is called __main__.');
  cell(r, 'a', 'app.pool', 420, 330, 170, 'bad'); r.go('f', 'a', 'import app', 'bad'); r.beat('Another module imports it as app: executed once more, a second pool.', null, BAD);
  [['deepcopy, pickle', 'a new object'], ['reload()', 'a new object'], ['one for all servers?', 'database, Redis']].forEach(([a, b], i) => { cell(r, 'x' + i, a, 670, 235 + i * 60, 180, ''); cell(r, 'y' + i, b, 880, 235 + i * 60, 160, i === 2 ? 'good' : 'bad'); r.go('x' + i, 'y' + i, '', i === 2 ? undefined : 'bad'); }); r.beat('Copying and reloading make new ones too.');
  r.tag('t', 'one per process and per module name', 420, 420, 'hot'); r.beat('So say precisely what “one” refers to.');
});
const sgHidden = play(r => {
  cell(r, 'f', 'def charge(order)', 200, 80, 190, 'acc2'); cell(r, 'g', 'Config: tax, debug', 740, 80, 200, 'hot'); r.beat('The signature says: I need an order.');
  r.edge('f', 'g', 'bad>', 'line 30'); r.beat('In line 30 it reaches for a global object. Nobody sees that from outside.', null, BAD);
  cell(r, 't1', 'test 1: debug = True', 200, 220, 210, 'good'); r.go('t1', 'g', 'writes'); r.set('g', { v: 'Config: debug = True', s: 'bad' }); r.beat('Test 1 changes the object and passes.');
  cell(r, 't2', 'test 2: expects False', 200, 300, 210, 'bad'); r.go('g', 't2', '', 'bad'); r.beat('Test 2 finds the change and fails. Alone it passes.', null, BAD);
  cell(r, 's', 'a second database', 740, 220, 200, 'hot'); cell(r, 's2', 'Pool.instance() in 90 places', 740, 300, 270, 'bad'); r.go('s', 's2', '', 'bad'); r.beat('And when a second one is needed one day, the number 1 is everywhere.', null, BAD);
  r.tag('t', 'a global variable in a good suit', 500, 390, 'hot'); r.beat('This is the objection. It is not about the technique.');
});
const sgInject = play(r => {
  cell(r, 'm', 'main()', 120, 180, 110, 'hot'); cell(r, 'p', 'Pool', 340, 180, 110, 'good'); r.go('m', 'p', 'creates one'); r.beat('main() creates one pool. So there is one.');
  ['Orders(pool)', 'Report(pool)', 'Users(pool)'].forEach((t, i) => { cell(r, 'o' + i, t, 600, 90 + i * 90, 160, 'acc2'); r.edge('p', 'o' + i, 'ok>'); }); r.beat('Everybody who needs it gets it in the constructor.');
  cell(r, 't', 'Orders(FakePool())', 850, 90, 200, 'good'); r.beat('A test passes something else. Nothing to reset.');
  cell(r, 'p2', 'Pool 2', 340, 290, 110, 'good'); r.go('m', 'p2', ''); r.cut('p', 'o1'); r.edge('p2', 'o1', 'ok>'); r.beat('A second database: main() creates two. No class notices it.');
  r.tag('u', 'how many: decided by the creator · who needs it: written in the signature', 500, 400, 'hot'); r.beat('The first promise without the second.');
});
const sgHarmless = play(r => {
  ['None', 'True', 'Color.RED', 'MISSING'].forEach((t, i) => cell(r, 'o' + i, t, 170 + i * 220, 80, 140, 'good')); r.beat('Four objects that exist once, and nobody complains about them.');
  [0, 1, 2, 3].forEach(i => { cell(r, 'u' + i, 'x = 5', 170 + i * 220, 170, 110, 'bad'); r.go('u' + i, 'o' + i, '', 'bad'); }); r.beat('They have no state that one could change. No test leaves anything in them.');
  [0, 1, 2, 3].forEach(i => r.del('u' + i)); cell(r, 'a', 'get(d, "a")', 200, 200, 160, ''); cell(r, 'b', 'get(d, "a", None)', 200, 270, 190, ''); cell(r, 'q', 'default is None', 490, 235, 170, 'bad'); r.go('a', 'q', '', 'bad'); r.go('b', 'q', '', 'bad'); r.beat('What sentinels are for: with None as default the two look the same.', null, BAD);
  r.set('q', { v: 'default is MISSING', s: 'good' }); cell(r, 'r1', 'KeyError', 780, 200, 130, 'hot'); cell(r, 'r2', 'None', 780, 270, 130, 'good'); r.go('q', 'r1', ''); r.go('q', 'r2', ''); r.beat('With a unique mark they can be told apart.');
  cell(r, 's', 'MISSING = sentinel("MISSING")', 490, 370, 290, 'acc2'); r.tag('st', 'built in since Python 3.15', 800, 370, 'dim'); r.beat('Python 3.15 has a built-in for it. It survives copying.');
});
const sgNames = play(r => {
  ['orders.py', 'users.py', 'report.py'].forEach((t, i) => cell(r, 'f' + i, t, 130, 80 + i * 80, 120, '')); obj(r, 'd', 'loggers by name', [['—', ' ']], 480, 120, 220, 'acc2'); r.go('f0', 'd', '"shop.db"'); cell(r, 'l', 'Logger shop.db', 820, 100, 170, 'good'); r.set('d', { rows: [['shop.db', '●', 'good']] }); r.edge('d', 'l', 'ok>'); r.beat('The first question for a name creates the logger.');
  r.go('f1', 'd', '"shop.db"'); r.go('d', 'l', ''); r.beat('The same name: the same object.'); r.go('f2', 'd', '"shop.web"'); r.set('d', { rows: [['shop.db', '●', ''], ['shop.web', '●', 'good']] }); cell(r, 'l2', 'Logger shop.web', 820, 190, 170, 'good'); r.edge('d', 'l2', 'ok>'); r.beat('Another name: another one. One per key.');
  cell(r, 'k', 'get_pool(customer_id)', 200, 340, 220, 'hot'); r.arr('z', ['1', '2', '3', '…', '9,412'], 430, 340, { w: 72, idx: false, s: 'bad' }); r.go('k', 'z0', '', 'bad'); r.beat('Be careful with keys from outside: the collection grows for ever.', null, BAD);
  r.tag('t', 'lru_cache forgets · WeakValueDictionary keeps what is in use', 500, 410, 'dim'); r.beat('So decide who removes the keys again.');
});
const sgOld = play(r => {
  stairs(r, ['Config.instance() in 90 places', 'fixture: reset before and after', 'charge(amount, settings=None)', 'callers pass it on', 'the last access is in main()'], ['The starting point.', 'First make the tests independent of each other.', 'Then a door: take what is handed in, or fall back on the old object.', 'From outside inwards, one caller after the other.', 'In the end only main() knows it. The access function can go.'], ['bad', 'hot', 'good', 'good', 'good'], { w: 290 });
  r.tag('t', 'each step can be delivered on its own', 500, 430, 'hot'); r.beat('Nothing has to be rewritten all at once.');
});
const sgWrite = play(r => {
  pairs(r, [['“Write a singleton.”', '__new__ + guard for __init__', 'good', 'First show that you can do it, with the trap.'], ['“And in Python?”', 'a module, or @cache', 'good', 'Then the way one really writes it.'], ['“Threads?”', 'look, lock, look again', 'good', 'The race at the first call.'], ['“Several processes?”', 'one each: Redis, database', 'hot', 'One per process. Common things lie outside.'], ['“Would you use it?”', 'one in main(), handed in', 'good', 'And your own opinion, with the reason: the tests.']], { dy: 68, w1: 250, w2: 290 });
  r.tag('t', 'technique → language → judgement', 500, 415, 'hot'); r.beat('These are the three things they listen for.');
});
const sgShort = play(r => {
  cell(r, 'q', 'must there be only one?', 200, 90, 230, 'acc2'); cell(r, 'n', 'no: an ordinary class', 200, 180, 230, 'good'); r.go('q', 'n', ''); r.beat('Ask first whether a second one would really do harm.');
  cell(r, 'c', 'can it be changed?', 500, 90, 190, 'acc2'); r.go('q', 'c', 'yes'); cell(r, 'm', 'no: on module level', 500, 180, 200, 'good'); r.go('c', 'm', ''); r.beat('If it cannot change, it may be as global as it likes.');
  cell(r, 'i', 'one in main(), handed in', 820, 90, 230, 'good'); r.go('c', 'i', 'yes'); r.beat('If it can change: create one, and hand it in.');
  ['Factory', 'Abstract F.', 'Builder', 'Prototype', 'Singleton'].forEach((t, i) => cell(r, 'k' + i, t, 160 + i * 170, 290, 150, 'good')); r.beat('The five creational patterns are complete.');
  cell(r, 'a', 'charge()', 350, 380, 130, 'bad'); cell(r, 'b', 'make_payment()', 640, 380, 170, 'bad'); r.edge('a', 'b', 'bad'); r.beat('Now the parts have to fit together, and these two do not.', null, BAD);
});

export default {
  'dp-intro': { "Why patterns": piWhy, "Reading a pattern": piRead, "Three families": piFam, "Two principles": piTwo, "SOLID": piSolid, "UML in 5 minutes": piUml, "Interfaces in Python": piFaces, "A pattern arrives": piArrive, "Python changes them": piPython, "Pattern abuse": piAbuse, "Choosing": piChoose, "Already in use": piUsed, "In the interview": piInterview, "The map": piMap },
  'dp-factory-method': { "Welded in": fmWeld, "The gap": fmGap, "Four roles": fmRoles, "The call path": fmPath, "One step of several": fmHooks, "Hand over the class": fmPass, "Named constructors": fmNamed, "A registry": fmRegistry, "The empty registry": fmEmpty, "Too early": fmEarly, "How, not what": fmHow, "The price": fmPrice, "Next to its neighbours": fmNeighbours, "In short": fmShort },
  'dp-abstract-factory': { "Half and half": afMix, "One decision": afOne, "Five roles": afRoles, "The client": afClient, "Two directions": afAxis, "A frozen family": afFrozen, "A module per family": afModule, "Where it is decided": afRoot, "The family of the tests": afTest, "Uneven families": afUneven, "Leaks": afLeak, "In real libraries": afReal, "Said in one breath": afSaid, "In short": afShort },
  'dp-builder': { "Eleven arguments": bdEleven, "Keywords first": bdKeywords, "What is left": bdLeft, "Collect, then build": bdCollect, "The last check": bdCheck, "A sentence of steps": bdFluent, "Leftovers": bdLeftovers, "A new one each time": bdNew, "The recipe": bdRecipe, "Test data": bdTests, "In the library": bdLibrary, "Too much of it": bdTooMuch, "Neighbours": bdNeighbours, "In short": bdShort },
  'dp-prototype': { "One like this": ptLike, "The object makes its twin": ptTwin, "Copying from outside": ptOutside, "One layer": ptShallow, "All the way down": ptMemo, "Not everything": ptNot, "The hook": ptHook, "Nothing to copy": ptFrozen, "A shelf of templates": ptShelf, "Drawn on the template": ptDrawn, "A copy in the database": ptDb, "What it costs": ptCost, "Found in libraries": ptFound, "In short": ptShort },
  'dp-singleton': { "Two pools": sgPools, "Two promises": sgPromises, "The module": sgModule, "A cached function": sgCache, "The __init__ trap": sgInit, "The metaclass": sgMeta, "Two at the first call": sgRace, "The only one, twice": sgTwice, "Hidden threads": sgHidden, "One, but handed in": sgInject, "The harmless ones": sgHarmless, "One per name": sgNames, "In old code": sgOld, "Write one, please": sgWrite, "In short": sgShort },
};
