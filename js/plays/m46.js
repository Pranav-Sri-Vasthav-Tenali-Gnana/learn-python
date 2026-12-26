// Hand-made scenes for m46: one play() per step. See js/plays/lib.js.
import { play, cell, box, inn, say, bars, bits, obj, choose, results, rows, lanes, seq, net, pipe, pairs, stairs, grow, GREEN, GREY, AMB, VIO, RED, S, BAD } from './lib.js';

const name = (r, id, x, y, w = 110) => cell(r, id, id, x, y, w, 'acc2', 40);
const line = (r, p, v, x, y, { w = 60, gap = 10, s = '' } = {}) => { v.forEach((c, i) => cell(r, p + i, c, x + i * (w + gap), y, w, s)); };

/* ---------- layered-hexagonal ---------- */
const lhMess = play(r => {
  cell(r, 'f', 'place_order: 140 lines', 500, 170, 230, 'hot'); [['HTTP', 200, 70], ['SQL', 800, 70], ['discount rule', 170, 270], ['payment', 810, 270], ['mail', 500, 320]].forEach(([n, x, y], i) => { cell(r, 'p' + i, n, x, y, 130, ''); r.edge('p' + i, 'f', 'line', ''); }); r.beat('One function does everything.'); r.set('p2', { s: 'hot' }); r.beat('The discount rule changes. You want a test.'); [0, 1, 3, 4].forEach(i => r.set('p' + i, { s: 'bad' })); r.beat('It needs a database, a payment account and a mail server.', null, BAD); r.set('f', { v: 'and an import from a file?', s: 'bad' }); r.beat('And the import from a file copies half of it.', null, BAD);
});
const lhLayers = play(r => {
  rows(r, ['would change with', 'layer', 'example'], [['a new price rule', ['domain', 'good'], '10 % from 100 euros'], ['another process', ['use case', 'good'], 'load, pay, save'], ['another web framework', ['entrance', 'hot'], 'POST /orders'], ['another database', ['adapter', 'hot'], 'SELECT … FOR UPDATE']], 'Where does a line belong? Ask with what it changes.', ['It would hold on paper too.', 'The order of the steps, without rules.', 'Only translation.', 'Only technology.'], 'Four places, four reasons to change.', { ws: [230, 150, 230], x: 220, gap: 40 });
});
const lhArrow = play(r => {
  box(r, 'O', 500, 190, 640, 300, S, 'entrance and adapters'); box(r, 'M', 500, 195, 400, 200, S, 'use cases'); cell(r, 'd', 'domain', 500, 200, 140, 'good'); r.beat('Rings: outside the technology, inside the rules.'); cell(r, 'e', 'http.py', 245, 195, 100, ''); cell(r, 'a', 'db.py', 755, 195, 100, ''); r.go('e', 'd', 'import'); r.go('a', 'd', 'import'); r.beat('Imports point inwards, from both sides.'); r.go('d', 'a', 'import session', 'bad'); r.set('d', { s: 'bad' }); r.beat('One import outwards, and the rules hang on the database.', null, BAD); r.set('d', { s: 'good' }); r.tag('t', 'the domain knows nobody', 500, 370, 'good'); r.beat('This single rule brings most of the benefit.');
});
const lhInvert = play(r => {
  cell(r, 'u', 'PlaceOrder', 220, 100, 150, 'good'); cell(r, 'p', 'PostgresOrders', 780, 100, 170, 'acc2'); r.go('u', 'p', 'import', 'bad'); r.beat('The use case must save. But it may not know the database.', null, BAD); cell(r, 'o', 'port: Orders', 220, 230, 170, 'hot'); r.edge('u', 'o', 'line>', 'needs'); r.beat('So it only says what it needs: get and save.'); r.go('p', 'o', 'fulfils'); r.beat('The adapter fulfils the description. The import points inwards.'); r.go('u', 'p', 'save(order)'); r.beat('The call goes outwards all the same.'); cell(r, 'm', 'MemoryOrders: a dict', 780, 230, 200, 'good'); r.go('m', 'o', 'fulfils'); r.beat('In the test somebody else fits into the same socket.');
});
const lhProtocol = play(r => {
  r.code(60, 50, 400, 'class Payment(Protocol):\n    def charge(self, order_id,\n               amount) -> str: ...'); r.beat('A small Protocol, in the words of the shop.'); cell(r, 's', 'StripePayment.charge', 730, 80, 220, 'good'); cell(r, 'f', 'FakePayment.charge', 730, 160, 220, 'good'); r.beat('Both fit, because their methods fit. Nobody inherits.'); cell(r, 'b', 'create_payment_intent(dict)', 250, 250, 270, 'bad'); r.beat('This is no port. It only repeats the provider.', null, BAD); cell(r, 'e', 'stripe.CardError', 600, 330, 170, 'bad'); cell(r, 'g', 'CardRefused', 860, 330, 140, 'good'); r.go('e', 'g', 'raise … from'); r.beat('Foreign exceptions become your own ones.');
});
const lhSides = play(r => {
  cell(r, 'c', 'use cases + domain', 500, 190, 200, 'good'); ['HTTP', 'command line', 'worker', 'test'].forEach((n, i) => cell(r, 'l' + i, n, 170, 70 + i * 80, 140, 'acc2')); r.beat('On the left: who calls you. The driving side.'); [0, 1, 2, 3].forEach(i => r.go('l' + i, 'c', '')); r.beat('They all call the same use case. Even the test is one of them.'); ['database', 'mail', 'payment', 'clock'].forEach((n, i) => cell(r, 'q' + i, n, 830, 70 + i * 80, 140, 'hot')); [0, 1, 2, 3].forEach(i => r.go('c', 'q' + i, '')); r.beat('On the right: whom you call. Here you need ports.'); r.tag('t', 'hexagonal = onion = clean', 500, 330, 'dim'); r.beat('Three drawings, one rule. The six corners mean nothing.');
});
const lhWire = play(r => {
  cell(r, 'b', 'build(settings)', 500, 70, 180, 'hot'); r.beat('One place knows all the parts.'); cell(r, 'o', 'PostgresOrders', 230, 180, 170, ''); cell(r, 'p', 'StripePayment', 500, 180, 160, ''); cell(r, 'c', 'clock', 740, 180, 100, ''); ['o', 'p', 'c'].forEach(k => r.go('b', k, '')); r.beat('It creates the adapters …'); cell(r, 'u', 'PayOrder(orders, payment, clock)', 500, 290, 310, 'good'); ['o', 'p', 'c'].forEach(k => r.go(k, 'u', '')); r.beat('… and passes them on, simply as arguments.'); r.tag('t', 'the same for HTTP, worker and command line', 500, 350, 'good'); r.beat('A function is enough. You rarely need a framework.');
});
const lhTwo = play(r => {
  obj(r, 'w', 'OrderRow', [['status', 'P'], ['total_cents', '5990'], ['customer_id', '3']], 190, 80, 210); obj(r, 'd', 'Order', [['status', 'PAID', 'good'], ['total', '59.90', 'good'], ['pay()', 'rule', 'hot']], 790, 80, 210); r.beat('The form of the table and the form of the rules.'); cell(r, 'p', 'repository', 490, 140, 140, 'hot'); r.go('w', 'p', ''); r.go('p', 'd', 'to_domain'); r.beat('The repository translates.'); r.go('d', 'p', ''); r.go('p', 'w', 'to_row'); r.beat('And back again when saving.'); cell(r, 'a', 'few rules: one class is enough', 270, 310, 290, 'good'); cell(r, 'b', 'many rules: two', 720, 310, 200, 'hot'); r.beat('Twenty lines per type. Worth it when the rules grow.');
});
const lhTests = play(r => {
  const B = bars(r, 'z', [['domain', 230, '300', 'good'], ['use cases', 150, '120', 'good'], ['adapters', 40, '25', 'hot'], ['whole app', 16, '8', 'bad']], 330, { x: 180, step: 150, w: 90 }); B.put(0); r.beat('Rules: no fake, no database, microseconds.'); B.put(1); r.beat('Processes with a dict and a fake payment.'); B.put(2); r.beat('Adapters against the real thing, a few of them.'); B.put(3); r.beat('And very few through everything.'); cell(r, 'c', 'same tests: fake + original', 830, 120, 240, 'hot'); r.beat('The same tests over fake and original keep them alike.');
});
const lhMuch = play(r => {
  ['Controller', 'Service', 'Manager', 'Repository'].forEach((n, i) => { cell(r, 'c' + i, n, 160 + i * 220, 90, 140, 'dim'); if (i) r.edge('c' + (i - 1), 'c' + i, 'line>', 'same dict'); }); r.beat('Four layers, each with one line that calls the next.', null, BAD); r.tag('n', 'a new field: 5 places', 490, 150, 'bad'); r.beat('More work, and nothing is protected.', null, BAD); cell(r, 'f', 'one pure function', 200, 260, 190, 'good'); r.beat('Rather begin like this: pull out a rule.'); cell(r, 'p', 'a port', 480, 260, 120, 'hot'); r.go('f', 'p', 'second adapter?'); r.beat('A port when a second adapter comes.'); cell(r, 'h', 'layers', 760, 260, 120, 'acc2'); r.go('p', 'h', 'many rules?'); r.beat('Structure answers a pain that you have.');
});
const lhSlip = play(r => {
  cell(r, 'd', 'domain/price.py', 230, 90, 180, 'good'); cell(r, 'a', 'adapters/db.py', 770, 90, 180, ''); r.go('d', 'a', 'only here', 'bad'); r.set('d', { s: 'bad' }); r.beat('In a hurry, only this once.', null, BAD); r.tag('n', 'after a year: 40 places', 500, 160, 'bad'); r.beat('Nobody notices, and others do it too.', null, BAD); cell(r, 'l', 'lint-imports', 500, 250, 160, 'hot'); r.go('d', 'l', ''); r.set('n', { t: 'CI: contract broken', s: 'good' }); r.beat('A linter in CI breaks the build at the first one.'); r.tag('q', 'quieter: Request, Session, HTTPException in signatures', 500, 330, 'bad'); r.beat('It does not see types that creep in. Those you look for.', null, BAD);
});
const lhTalk = play(r => {
  pairs(r, [['what?', 'rules inside, technology outside', 'good', 'One sentence.'], ['example?', 'PlaceOrder: Orders, Payment', 'good', 'Two ports, two adapters each.'], ['profit?', 'tests without a database', 'good', 'You change databases almost never, tests run daily.'], ['transaction?', 'around the use case', 'hot', 'Not in the repository.'], ['when not?', 'CRUD without rules', 'bad', 'This answer shows experience.']], { w1: 200, w2: 330, x1: 230, x2: 660, dy: 68 });
});
const lhEnd = play(r => {
  stairs(r, ['pure function', 'use case', 'port', 'wiring', 'linter'], ['One rule that you can test alone.', 'The process gets its parts as arguments.', 'The inside says what it needs.', 'One place puts everything together.', 'And CI guards the direction.']);
});

export default {
  'layered-hexagonal': { "A function of 140 lines": lhMess, "Four layers": lhLayers, "The direction": lhArrow, "But the use case must save": lhInvert, "Ports with Protocol": lhProtocol, "Hexagon, onion, clean": lhSides, "Wiring in one place": lhWire, "Two models": lhTwo, "What you get from it": lhTests, "When is it too much?": lhMuch, "How it slips away": lhSlip, "“What is hexagonal architecture?”": lhTalk, "The rules": lhEnd },
};
