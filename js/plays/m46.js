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

/* ---------- ddd-python ---------- */
const ddWords = play(r => {
  cell(r, 'c', 'order.status = 4', 210, 80, 180, 'bad'); cell(r, 'w', '“picked: only return”', 760, 80, 240, 'acc2'); r.beat('The code says one thing, the warehouse another.'); r.tag('h', 'the translation is in two heads', 480, 150, 'bad'); r.beat('In between is a translation that nobody has written down.', null, BAD); cell(r, 'm', 'order.cancel()', 210, 240, 170, 'good'); cell(r, 'e', 'AlreadyPicked', 760, 240, 170, 'good'); r.go('m', 'e', 'raises'); r.beat('Now the code says the sentence itself.'); r.tag('t', 'one place, for each entrance', 480, 320, 'good'); r.beat('And the rule stands with the thing that it is about.');
});
const ddLang = play(r => {
  pairs(r, [['process_step_2()', 'pick()', 'good', 'The warehouse says “pick”.'], ['flag2 = True', 'gift_wrapped', 'good', 'Say what it is.'], ['CustomerWrapper', '?', 'bad', 'Nobody can explain it. Then it should not exist.'], ['test_cancel_3', 'test_picked_cannot_be_cancelled', 'good', 'You can read it aloud, and somebody says: except spare parts.']], { w1: 220, w2: 330, x1: 240, x2: 680, dy: 80 });
});
const ddValue = play(r => {
  cell(r, 'a', 'Money(5, "EUR")', 220, 80, 180, 'good'); cell(r, 'b', 'Money(5, "EUR")', 480, 80, 180, 'good'); r.tag('eq', '==', 350, 80, 'good'); r.beat('Equal by content. Which five euros does not matter.'); cell(r, 'd', 'Money(5, "USD")', 740, 80, 180, 'hot'); r.beat('This is something else.'); cell(r, 'p', '5.0 + 5.0 = 10.0', 260, 190, 200, 'bad'); r.beat('As a float you would have added euros and dollars.', null, BAD); cell(r, 'e', 'EUR + USD: error', 660, 190, 200, 'good'); r.go('d', 'e', ''); r.beat('The class refuses.'); cell(r, 'q', 'Quantity(-1)', 260, 300, 160, 'bad'); cell(r, 'x', 'never comes into being', 660, 300, 230, 'good'); r.go('q', 'x', ''); r.beat('It checks itself at birth. Nobody has to check afterwards.');
});
const ddEntity = play(r => {
  obj(r, 'o', 'Order 17', [['address', 'Pune'], ['status', 'open']], 220, 70, 190); obj(r, 'p', 'Order 17, later', [['address', 'Delhi', 'hot'], ['status', 'paid', 'hot']], 500, 70, 200); r.beat('Everything has changed, and it is still order 17.'); r.tag('e', 'same id: same order', 360, 230, 'good'); r.beat('Entities are compared by identity.'); cell(r, 's', 'order.status = "paid"', 780, 110, 210, 'bad'); r.beat('Only data, and anybody may set anything: anemic.', null, BAD); cell(r, 'm', 'order.pay()', 780, 200, 210, 'good'); r.beat('With a method there is only one way, and it checks.'); r.tag('t', 'address: a value. If you move, you get a new one', 480, 320, 'hot'); r.beat('Whether something is an entity is decided by the business.');
});
const ddAgg = play(r => {
  box(r, 'A', 400, 190, 460, 260, S, 'aggregate'); cell(r, 'o', 'Order (root)', 400, 120, 160, 'good'); ['cup × 3', 'pen × 1', 'lamp × 2'].forEach((n, i) => { cell(r, 'l' + i, n, 260 + i * 140, 240, 110, ''); r.edge('o', 'l' + i, 'line', ''); }); r.tag('r', 'rule: at most 500', 400, 290, 'hot'); r.beat('The rule concerns all lines together.'); cell(r, 'x', 'line.quantity = 99', 840, 240, 190, 'bad'); r.go('x', 'l2', '', 'bad'); r.beat('Past the root: nobody checks.', null, BAD); r.set('x', { v: 'order.change("lamp", 99)', s: 'good' }); r.go('x', 'o', ''); r.tag('e', 'LimitExceeded', 840, 290, 'hot'); r.beat('Through the root: it checks and refuses.'); cell(r, 'c', 'customer_id = 3', 840, 100, 170, 'acc2'); r.beat('The customer stays outside, only the id is in it.');
});
const ddVersion = play(r => {
  cell(r, 'a', 'ann: v3', 180, 90, 120, ''); cell(r, 'd', 'order 17, v3', 500, 170, 160, 'hot'); cell(r, 'b', 'bob: v3', 180, 260, 120, ''); r.go('d', 'a', 'load'); r.go('d', 'b', 'load'); r.beat('Both load version 3.'); r.go('b', 'd', 'WHERE version = 3'); r.set('d', { v: 'order 17, v4', s: 'good' }); r.beat('Bob saves. Now it is version 4.'); r.go('a', 'd', 'WHERE version = 3', 'bad'); r.set('a', { v: 'ann: conflict', s: 'bad' }); r.beat('Ann hits no row: somebody was faster.', null, BAD); r.go('d', 'a', 'load again'); r.set('a', { v: 'ann: v4', s: 'good' }); r.beat('Load again and repeat. Nothing is overwritten.'); cell(r, 'p', 'points of the customer', 820, 170, 210, 'acc2'); r.go('d', 'p', 'event, soon'); r.beat('Other aggregates follow a moment later.');
});
const ddUow = play(r => {
  box(r, 'U', 400, 170, 520, 230, S, 'with uow:'); cell(r, 'g', 'orders.get(17)', 270, 110, 160, ''); cell(r, 'c', 'order.cancel()', 270, 180, 160, 'good'); cell(r, 'm', 'uow.commit()', 270, 250, 160, 'hot'); cell(r, 'd', 'database', 860, 170, 120, 'acc2'); r.go('d', 'g', 'whole aggregate'); r.beat('The repository loads the whole aggregate.'); r.go('g', 'c', ''); r.beat('The order decides whether it may be cancelled.'); r.go('m', 'd', 'all together'); r.beat('One commit for everything that belongs together.'); r.set('m', { v: 'exception', s: 'bad' }); r.beat('If something fails before that, nothing was stored.', null, BAD); r.tag('t', 'lists and reports: a direct query, past all of it', 480, 340, 'hot'); r.beat('For reading a thousand rows you need no aggregates.');
});
const ddEvent = play(r => {
  cell(r, 'o', 'order.cancel()', 180, 90, 170, 'good'); obj(r, 'e', 'events', [['1', 'OrderCancelled(17)', 'hot']], 480, 60, 230); r.go('o', 'e', 'notes'); r.beat('The order only notes what has happened.'); cell(r, 'c', 'commit', 480, 200, 110, 'good'); r.go('e', 'c', ''); r.beat('It is passed on only when it has been committed.'); ['release goods', 'mail', 'points'].forEach((n, i) => { cell(r, 'h' + i, n, 830, 80 + i * 85, 150, ''); r.go('c', 'h' + i, ''); }); r.beat('Three listeners. cancel() knows none of them.'); cell(r, 'x', 'outbox', 480, 300, 110, 'hot'); r.go('c', 'x', 'same transaction'); r.beat('What must not get lost goes through the outbox.');
});
const ddService = play(r => {
  ['order', 'address', 'membership'].forEach((n, i) => cell(r, 'a' + i, n, 180, 80 + i * 85, 140, '')); r.beat('Postage depends on all three. Whose rule is it?'); cell(r, 'f', 'shipping_cost(…)', 500, 165, 190, 'good'); [0, 1, 2].forEach(i => r.go('a' + i, 'f', '')); r.beat('Nobody’s. So a pure function in the domain.'); cell(r, 'm', 'Money("0")', 790, 165, 130, 'good'); r.go('f', 'm', ''); r.beat('It loads nothing and saves nothing.'); cell(r, 'u', 'use case: load, call, save', 500, 310, 270, 'hot'); r.go('u', 'f', ''); r.beat('The use case stands around it.');
});
const ddContext = play(r => {
  obj(r, 'g', 'Product: 60 fields', [['price', '…'], ['shelf', '…'], ['tax', '…']], 500, 50, 200); r.beat('One class for all: everybody is afraid to touch it.', null, BAD); [['s', 'sales', 'price'], ['w', 'warehouse', 'shelf'], ['b', 'billing', 'tax rate']].forEach(([k, n, f], i) => { cell(r, k, n + ': ' + f, 180 + i * 320, 270, 190, 'good'); r.go('g', k, 'sku'); }); r.beat('Three small ones, each with its own meaning.'); r.go('s', 'w', 'event'); r.beat('Between them go ids and events, no objects.'); cell(r, 'l', 'old system: STAT = "K"', 260, 350, 220, 'bad'); cell(r, 't', 'translator', 620, 350, 120, 'hot'); r.go('l', 't', ''); r.beat('And at the border to foreign systems a translator.');
});
const ddCore = play(r => {
  const B = bars(r, 'z', [['core', 240, 'model', 'good'], ['supporting', 110, 'CRUD', 'hot'], ['generic', 40, 'buy', 'dim']], 330, { x: 200, step: 170, w: 110 }); B.put(0); r.beat('Prices, delivery promise: this is where you are different.'); B.put(1); r.beat('Returns must work, but nobody comes to you for them.'); B.put(2); r.beat('Login and payment others can do better.'); r.tag('a', 'language and borders: always', 780, 130, 'good'); r.tag('b', 'patterns: only with many rules', 780, 200, 'hot'); r.beat('The two halves of DDD are of different worth.');
});
const ddTalk = play(r => {
  choose(r, [['which rule holds immediately?', 'that is the border', 'Order and lines, because of the limit.'], ['does a rule need the customer?', 'no: only the id', 'So it stays outside.'], ['two people at once?', 'version number', 'The second one repeats.'], ['a list of a thousand?', 'a direct query', 'Past the aggregates.']], 'How large is an aggregate?', 'As large as its rules, and no larger.', { aw: 230 });
});
const ddEnd = play(r => {
  stairs(r, ['language', 'values', 'aggregates', 'events', 'contexts'], ['The same words in talk, code and tests.', 'Checked at birth and never changed.', 'Small, with one way in.', 'What has happened, in the past tense.', 'One meaning per word, borders in between.']);
});

/* ---------- modular-monolith ---------- */
const mmTangle = play(r => {
  const p = [[180, 80], [420, 60], [300, 190], [130, 280], [430, 290]]; ['sales', 'stock', 'billing', 'mail', 'returns'].forEach((n, i) => cell(r, 'm' + i, n, p[i][0], p[i][1], 110, '')); [[0, 1], [0, 2], [1, 2], [2, 3], [3, 0], [4, 1], [4, 2]].forEach(([a, b]) => r.edge('m' + a, 'm' + b, 'line', '')); r.beat('80,000 lines, and everything knows everything.', null, BAD); cell(r, 'q', 'microservices?', 760, 80, 170, 'hot'); r.beat('Somebody says: cut it up!'); r.set('q', { v: 'tangle + network', s: 'bad' }); r.beat('Then you have the same tangle, and each line can fail.', null, BAD); box(r, 'W', 760, 250, 330, 130, S, 'one program'); ['sales', 'stock', 'billing'].forEach((n, i) => cell(r, 'w' + i, n, 660 + i * 100, 255, 86, 'good')); r.beat('What is missing are walls, not a network.');
});
const mmCut = play(r => {
  rows(r, ['folder', 'new field for returns', 'touched'], [['models/', ['returns.py', 'bad'], 'yes'], ['views/', ['returns.py', 'bad'], 'yes'], ['services/', ['returns.py', 'bad'], 'yes'], ['returns/', ['everything in here', 'good'], 'only this one']], 'Sorted by technology, or by business?', ['One change …', '… goes through …', '… all folders.', 'By business: one folder.'], 'What changes together lies together.', { ws: [170, 260, 170], x: 220, gap: 50 });
});
const mmDoor = play(r => {
  box(r, 'B', 700, 180, 420, 260, S, 'shop/stock'); cell(r, 'd', 'api.py', 545, 180, 90, 'good'); cell(r, 'm', 'models.py', 790, 110, 120, 'dim'); cell(r, 's', 'service.py', 790, 190, 120, 'dim'); cell(r, 'a', 'sales', 180, 180, 110, 'acc2'); r.go('a', 'd', 'reserve(sku, 3)'); r.go('d', 's', ''); r.beat('One door with a few functions.'); r.go('d', 'a', 'Reservation'); r.beat('Out come only simple, frozen data.'); r.go('a', 'm', 'import StockRow', 'bad'); r.beat('Past the door: now sales hangs on the table.', null, BAD); r.set('m', { v: 'tables.py', s: 'hot' }); r.beat('Behind the door the team may rebuild everything.');
});
const mmGuard = play(r => {
  cell(r, 'u', '_internal', 180, 80, 130, 'hot'); r.tag('u1', 'only a request', 180, 125, 'dim'); r.beat('Python has no walls. An underscore only asks.'); cell(r, 'c', 'lint-imports in CI', 500, 80, 190, 'good'); r.go('u', 'c', ''); r.beat('So CI checks the imports.'); cell(r, 'o', '340 old violations', 180, 220, 190, 'bad'); cell(r, 'e', 'ignore_imports', 500, 220, 180, 'dim'); r.go('o', 'e', ''); r.beat('The old ones are noted as exceptions.'); cell(r, 'n', 'new: build breaks', 800, 220, 190, 'good'); r.go('c', 'n', ''); r.beat('A new one is not let through any more.'); cell(r, 'x', 'sales', 380, 330, 90, 'bad'); cell(r, 'y', 'billing', 600, 330, 90, 'bad'); r.edge('x', 'y', 'line>', '', 1); r.edge('y', 'x', 'line>', '', 1); r.beat('And no circles: that is one module with two names.', null, BAD);
});
const mmData = play(r => {
  cell(r, 's', 'sales', 200, 80, 120, 'acc2'); cell(r, 'k', 'stock', 760, 80, 120, 'acc2'); cell(r, 'o', 'sales.orders', 200, 240, 150, 'good'); cell(r, 'i', 'stock.items', 760, 240, 150, 'good'); r.edge('s', 'o', 'line', ''); r.edge('k', 'i', 'line', ''); r.beat('Each table has one owner.'); r.go('s', 'i', 'JOIN', 'bad'); r.set('i', { s: 'bad' }); r.beat('Through the cellar: no import linter sees this.', null, BAD); r.set('i', { s: 'good' }); r.go('s', 'k', 'available("cup")'); r.go('k', 'i', ''); r.beat('Ask through the door instead.'); r.tag('t', 'one schema and one role per module', 480, 330, 'hot'); r.beat('Then the database itself guards the wall.');
});
const mmTalk = play(r => {
  cell(r, 's', 'sales', 170, 170, 110, 'acc2'); cell(r, 'k', 'stock', 500, 60, 110, ''); r.go('s', 'k', 'reserve?'); r.go('k', 's', 'yes', 'good'); r.beat('I need the answer to go on: a call.'); cell(r, 'e', 'OrderPlaced', 480, 200, 140, 'hot'); r.go('s', 'e', 'announces'); r.beat('Others are interested in it: an event.'); ['billing', 'mail', 'statistics'].forEach((n, i) => { cell(r, 'l' + i, n, 820, 120 + i * 80, 130, ''); r.go('e', 'l' + i, ''); }); r.beat('Whoever wants to listens. Sales knows none of them.'); r.tag('t', 'same process: a dict of functions is enough', 480, 340, 'good'); r.beat('No broker is necessary for that.');
});
const mmTx = play(r => {
  box(r, 'T', 330, 160, 460, 210, S, 'transaction'); cell(r, 'o', 'order 17', 210, 120, 110, 'good'); cell(r, 's', 'statistics', 440, 120, 120, ''); r.go('o', 's', 'event'); r.set('s', { s: 'bad' }); r.beat('The listener fails, in the same transaction.', null, BAD); r.set('o', { v: 'refused', s: 'bad' }); r.beat('So a bug in the statistics prevents orders.', null, BAD); r.set('o', { v: 'order 17', s: 'good' }); r.set('s', { v: 'outbox', s: 'hot' }); r.beat('Better: the event goes into the outbox with the order.'); cell(r, 'w', 'worker', 740, 120, 110, ''); r.go('s', 'w', ''); cell(r, 'l', 'statistics', 740, 240, 130, 'bad'); r.go('w', 'l', ''); r.go('w', 'l', 'again'); r.set('l', { s: 'good' }); r.beat('Only the listener is repeated. The order stands.');
});
const mmTeam = play(r => {
  const B = bars(r, 'z', [['all tests', 240, '40 min', 'bad'], ['changed + dependents', 34, '5 min', 'good']], 330, { x: 200, step: 220, w: 120 }); B.put(0); r.beat('All tests, with every change.'); B.put(1); r.beat('Only the changed modules, and those that use them.'); cell(r, 'a', 'border moved: 1 commit', 760, 110, 230, 'good'); r.beat('A wrong border? One refactoring, checked by the type checker.'); cell(r, 'b', 'services: 4 deployments', 760, 210, 230, 'bad'); r.beat('Between services the same thing is a project.', null, BAD);
});
const mmPrice = play(r => {
  choose(r, [['the deployment is slow?', 'faster tests', 'The network does not cure that.'], ['one part needs more CPU?', 'same program as worker', 'python -m shop worker.'], ['a team wants its own pace?', 'a service', 'A real reason.'], ['GPU, own security zone?', 'a service', 'This too.']], 'Which pain do you have?', 'The network costs: time, failures, transactions, being on call.', { aw: 260 });
});
const mmOut = play(r => {
  cell(r, 'c', 'callers', 150, 170, 110, 'acc2'); cell(r, 'd', 'images/api.py', 400, 170, 160, 'good'); r.go('c', 'd', 'resize'); cell(r, 'l', 'local', 700, 90, 110, ''); r.go('d', 'l', '100 %'); r.beat('The door is already there.'); cell(r, 's', 'service', 700, 250, 110, 'hot'); r.go('d', 's', '5 %'); r.beat('Behind it a switch: five percent go to the service.'); r.go('d', 's', '50 %'); r.go('d', 's', '100 %'); r.set('l', { s: 'dim' }); r.set('s', { s: 'good' }); r.beat('Compare, increase. The way back stays open.'); r.tag('t', 'new: a call can now fail', 400, 230, 'bad'); r.beat('The callers stay the same, but each needs an “if not”.', null, BAD); r.tag('u', 'one part, then wait a few months', 480, 340, 'hot'); r.beat('And then not the next one at once.');
});
const mmStart = play(r => {
  stairs(r, ['look', 'pick one', 'door', 'contract', 'next'], ['Draw the graph, ask the git history.', 'The clearest one with the fewest connections.', 'api.py with what others use today.', 'Old violations as exceptions, no new ones.', 'Along the work that is due anyway.']);
});
const mmAsk = play(r => {
  pairs(r, [['start with services?', 'no: borders are unknown', 'good', 'Inside one program they are cheap to move.'], ['shared tables?', 'one owner', 'good', 'Others ask through the door.'], ['distributed monolith?', 'deployed only together', 'bad', 'The drawbacks of both.'], ['utils?', 'small, without business', 'hot', 'If it grows, a border is missing.'], ['when a service?', 'own team, other needs', 'good', 'Name the reason.']], { w1: 260, w2: 270, x1: 250, x2: 680, dy: 68 });
});
const mmEnd = play(r => {
  grow(r, [['mud', 1], ['folders', 2], ['doors', 3], ['own data', 4], ['a service?', 5]], ['Everything knows everything.', 'Cut by business.', 'One small interface each, guarded by a linter.', 'One owner for each table.', 'Only with a reason that you can name.'], { base: 330 });
});

export default {
  'layered-hexagonal': { "A function of 140 lines": lhMess, "Four layers": lhLayers, "The direction": lhArrow, "But the use case must save": lhInvert, "Ports with Protocol": lhProtocol, "Hexagon, onion, clean": lhSides, "Wiring in one place": lhWire, "Two models": lhTwo, "What you get from it": lhTests, "When is it too much?": lhMuch, "How it slips away": lhSlip, "“What is hexagonal architecture?”": lhTalk, "The rules": lhEnd },
  'ddd-python': { "“Set status to 4”": ddWords, "One language": ddLang, "Value objects": ddValue, "Entities": ddEntity, "Aggregates": ddAgg, "One transaction, one aggregate": ddVersion, "Repository and unit of work": ddUow, "Domain events": ddEvent, "Rules without a home": ddService, "Bounded contexts": ddContext, "What is really necessary?": ddCore, "“How large is an aggregate?”": ddTalk, "The rules": ddEnd },
  'modular-monolith': { "Everything imports everything": mmTangle, "Cut along the business": mmCut, "A door for each module": mmDoor, "Python has no walls": mmGuard, "Data has walls as well": mmData, "Call or event": mmTalk, "Same transaction or not?": mmTx, "Tests and teams": mmTeam, "Monolith, modules or services?": mmPrice, "Taking out one part": mmOut, "The first week": mmStart, "“Would you start with microservices?”": mmAsk, "The rules": mmEnd },
};
