// Hand-made scenes for m15b: one play() per step. See js/plays/lib.js.
import { play, cell, box, inn, say, bars, bits, obj, choose, results, rows, lanes, seq, net, pipe, pairs, stairs, grow, GREEN, GREY, AMB, VIO, RED, S, BAD } from './lib.js';

const name = (r, id, x, y, w = 110) => cell(r, id, id, x, y, w, 'acc2', 40);
const line = (r, p, v, x, y, { w = 60, gap = 10, s = '' } = {}) => { v.forEach((c, i) => cell(r, p + i, c, x + i * (w + gap), y, w, s)); };

/* ---------- dp-adapter ---------- */
const adPlug = play(r => {
  cell(r, 'c', 'checkout', 120, 100, 120, 'acc2'); cell(r, 'a', 'charge(Decimal, "inr")', 380, 100, 220, 'good'); r.edge('c', 'a', 'line>'); r.beat('The checkout has its own way of asking for money.');
  cell(r, 'b', 'make_payment(1250, "INR", key)', 760, 100, 290, 'hot'); r.edge('a', 'b', 'bad'); r.beat('The new library does the same job, and nothing fits.');
  cell(r, 'i', 'if provider == "x": cents …', 250, 230, 260, 'bad'); r.go('c', 'i', '', 'bad'); r.beat('The quick way: convert right there, in the checkout.', null, BAD);
  ['refund.py', 'report.py', 'nightjob.py', 'stats.py'].forEach((t, i) => { cell(r, 'f' + i, t, 160 + i * 220, 340, 130, 'bad'); r.go('i', 'f' + i, '', 'bad'); }); r.beat('Soon the same conversion stands in eleven files.', null, BAD);
  r.del('i'); cell(r, 'p', 'adapter', 580, 230, 130, 'good'); r.cut('a', 'b'); r.edge('a', 'p', 'ok>'); r.edge('p', 'b', 'ok>'); [0, 1, 2, 3].forEach(i => r.set('f' + i, { s: '' })); r.beat('Nobody rebuilds the hotel for a plug. Something goes in between.');
});
const adWords = play(r => {
  cell(r, 'c', 'checkout', 130, 130, 120, 'acc2'); cell(r, 't', 'Gateway: charge(amount, currency) → number', 480, 130, 380, 'hot'); r.edge('c', 't', 'line>'); r.beat('First your own words: what does the checkout need?');
  cell(r, 'a1', 'CheapPay', 360, 250, 130, 'good'); cell(r, 'a2', 'OldPay', 600, 250, 130, 'good'); r.edge('a1', 't', 'ok>'); r.edge('a2', 't', 'ok>'); r.beat('Each adapter offers exactly this.');
  cell(r, 's1', 'SDK one', 360, 360, 130, ''); cell(r, 's2', 'SDK two', 600, 360, 130, ''); r.edge('a1', 's1', 'line>'); r.edge('a2', 's2', 'line>'); r.beat('And speaks to its own library behind.');
  cell(r, 'w', 'charge(cents, iso, idempotency_key)', 830, 250, 310, 'bad'); r.beat('Copied from the library, your interface would be a foreign one.', null, BAD); r.set('w', { s: 'dim' }); r.hot('t', 'good'); r.beat('The socket belongs to you, the plugs come from outside.');
});
const adObject = play(r => {
  r.code(20, 30, 480, 'class CheapPay:\n    def __init__(self, sdk): self._sdk = sdk\n    def charge(self, amount, currency):\n        cents = to_minor(amount, currency)\n        a = self._sdk.make_payment(cents, …)\n        return a["data"]["id"]'); cell(r, 's', 'Sdk(key)', 830, 60, 130, 'hot'); r.beat('The foreign object is handed in and held.', 1);
  cell(r, 'v', 'Decimal("12.50")', 620, 160, 170, 'acc2'); r.beat('One: a call in your words.', 2); r.set('v', { v: '1250', s: 'good' }); r.beat('Two: convert.', 3); r.go('v', 's', ''); r.beat('Three: call.', 4);
  cell(r, 'd', '{"data": {"id": "tx_k1"}}', 800, 250, 250, ''); r.go('s', 'd', ''); r.set('d', { v: '"tx_k1"', s: 'good' }); r.beat('Four: take what is needed out of the answer.', 5);
  cell(r, 'f', 'FakeSdk()', 830, 350, 130, 'good'); r.tag('ft', 'the test hands in this one', 620, 350, 'good'); r.beat('And a test can look at which arguments arrive.'); cell(r, 'n', 'discount? limit? plan B?', 250, 350, 230, 'bad'); r.beat('Decisions do not belong here. An interpreter only translates.', null, BAD);
});
const adUnits = play(r => {
  cell(r, 'a', '19.99 (float)', 160, 80, 150, ''); cell(r, 'b', '19.99 * 100', 430, 80, 150, ''); r.go('a', 'b', ''); cell(r, 'c', '1998', 700, 80, 100, 'bad'); r.go('b', 'c', 'int() cuts off', 'bad'); r.beat('With a float one cent is missing.', null, BAD);
  cell(r, 'a2', 'Decimal("19.99")', 160, 160, 180, 'good'); cell(r, 'c2', '1999', 700, 160, 100, 'good'); r.go('a2', 'c2', '× 100'); r.beat('With Decimal it is exact.');
  cell(r, 'a3', '500 yen', 160, 250, 130, 'acc2'); cell(r, 'c3', '50,000', 700, 250, 100, 'bad'); r.go('a3', 'c3', '× 100', 'bad'); r.beat('The yen has no cents: now a hundred times the sum is charged.', null, BAD); r.set('c3', { v: '500', s: 'good' }); r.beat('So the factor depends on the currency.');
  ['seconds or ms?', 'UTC or local?', 'null, "" or missing?'].forEach((t, i) => cell(r, 'q' + i, t, 200 + i * 270, 360, 210, 'hot')); r.beat('Time and empty values have their traps too. Answer them once, here.');
});
const adErrors = play(r => {
  cell(r, 'c', 'checkout', 130, 90, 120, 'acc2'); cell(r, 'a', 'CheapPay', 430, 90, 130, 'good'); cell(r, 's', 'Sdk', 740, 90, 110, 'hot'); r.edge('c', 'a', 'line>'); r.edge('a', 's', 'line>'); r.beat('A payment above the limit.');
  cell(r, 'e', 'ProviderError', 740, 190, 160, 'bad'); r.go('e', 'a', '', 'bad'); r.go('a', 'c', '', 'bad'); r.beat('If it goes through, the checkout must import the library.', null, BAD);
  cell(r, 'd', 'Declined from e', 430, 190, 170, 'good'); r.edge('d', 'e', 'line>', 'cause'); r.go('d', 'c', ''); r.beat('The adapter raises your own error and keeps the original attached.');
  [['refused', 'Declined', 'another card', 'good'], ['not reachable', 'Unavailable', 'try again', 'hot'], ['no answer in time', 'Unknown', 'same key again', 'bad']].forEach(([a, b, c, s], i) => { const y = 280 + i * 60; cell(r, 'x' + i, a, 200, y, 190, ''); cell(r, 'y' + i, b, 480, y, 140, s); cell(r, 'z' + i, c, 740, y, 170, ''); r.go('x' + i, 'y' + i, ''); r.go('y' + i, 'z' + i, ''); r.beat(['Refused: the customer has to do something.', 'Not reachable: you may try again.', 'Unknown is the worst. Only the key prevents a second payment.'][i], null, i === 2 ? BAD : undefined); });
});
const adFunction = play(r => {
  cell(r, 'a', 'compare(a, b)', 170, 80, 150, 'acc2'); cell(r, 'm', 'cmp_to_key', 450, 80, 140, 'good'); cell(r, 't', 'sorted(key=…)', 740, 80, 160, 'hot'); r.go('a', 'm', ''); r.go('m', 't', ''); r.beat('Two arguments here, one there. An adapter from the library.');
  cell(r, 'b', 'save(order)', 170, 170, 150, 'acc2'); cell(r, 'n', 'partial(save, order)', 450, 170, 200, 'good'); cell(r, 'u', 'on_click()', 740, 170, 160, 'hot'); r.go('b', 'n', ''); r.go('n', 'u', ''); r.beat('One argument here, none there: partial.');
  [0, 1, 2].forEach(i => { cell(r, 'l' + i, 'lambda: o', 250 + i * 220, 270, 130, ''); }); cell(r, 'o', 'o = the last order', 470, 370, 200, 'bad'); [0, 1, 2].forEach(i => r.edge('l' + i, 'o', 'bad>')); r.beat('Lambdas in a loop all look at the same name, and only later.', null, BAD);
  r.del('o'); [0, 1, 2].forEach(i => { r.set('l' + i, { v: 'partial: ' + (i + 1), s: 'good' }); }); r.beat('partial takes the value at once.');
});
const adForward = play(r => {
  box(r, 'A', 300, 170, 260, 210, GREEN, 'adapter', 'good'); inn(r, 'p', 'append()', 300, 130, 180, 'good'); inn(r, 'g', '__getattr__', 300, 215, 180, 'hot'); obj(r, 'l', 'the list inside', [['append', '●'], ['extend', '●'], ['count', '●'], ['__len__', '●']], 780, 80, 210); r.beat('One method is different. The rest should simply go through.');
  cell(r, 'u', 'x.append("a")', 300, 370, 200, 'acc2'); r.go('u', 'p', ''); r.go('p', 'l', ''); r.beat('append is found on the adapter: your version runs.'); r.set('u', { v: 'x.extend(["b"])' }); r.go('u', 'g', ''); r.go('g', 'l', ''); r.beat('extend is not found, so __getattr__ asks inside.');
  r.set('u', { v: 'len(x)', s: 'bad' }); cell(r, 't', 'type(x).__len__ ?', 600, 370, 190, 'bad'); r.go('u', 't', '', 'bad'); r.beat('len() looks on the type and goes past __getattr__.', null, BAD); cell(r, 'e', 'TypeError', 840, 370, 130, 'bad'); r.go('t', 'e', '', 'bad'); r.beat('It does not get to the list, although the list could do it.', null, BAD);
  r.tag('h', 'write them out: def __len__(self): return len(self._inner)', 500, 440, 'good'); r.beat('So special methods must be written out.');
});
const adInherit = play(r => {
  cell(r, 's', 'Sdk: 40 methods', 250, 80, 180, 'hot'); cell(r, 'a', 'CheapPay(Sdk)', 250, 200, 180, 'bad'); r.edge('a', 's', 'line>', 'is a'); r.beat('The adapter inherits: it is an SDK now.');
  cell(r, 'm1', 'charge()', 160, 310, 120, 'good'); cell(r, 'm2', 'make_payment()', 340, 310, 170, 'bad'); r.go('a', 'm1', ''); r.go('a', 'm2', '', 'bad'); r.beat('It shows both interfaces, and somebody will use the wrong one.', null, BAD);
  cell(r, 'v', 'Sdk 4.2 adds charge()', 250, 400, 230, 'bad'); r.beat('New names of the vendor can collide with yours.', null, BAD);
  cell(r, 'b', 'CheapPay', 740, 200, 130, 'good'); cell(r, 't', 'Sdk', 660, 80, 110, 'hot'); cell(r, 'f', 'FakeSdk', 830, 80, 120, 'good'); r.edge('b', 't', 'line>', 'has a'); r.edge('b', 'f', 'line>'); cell(r, 'm3', 'charge()', 740, 310, 120, 'good'); r.go('b', 'm3', ''); r.beat('Holding it instead: one method is visible, and a fake fits in.');
  r.tag('h', 'inherit only if a framework asks with isinstance', 740, 400, 'dim'); r.beat('There is one good case for inheriting.');
});
const adNothing = play(r => {
  cell(r, 'f', 'save(out): out.write(…)', 500, 80, 250, 'hot'); r.beat('This function needs one thing: a method write.');
  ['open("a.txt", "w")', 'io.StringIO()', 'sock.makefile("w")', 'own class'].forEach((t, i) => { cell(r, 'o' + i, t, 140 + i * 240, 200, 200, 'good'); r.edge('o' + i, 'f', 'ok>'); }); r.beat('Four classes that know nothing of it, and all of them fit.');
  cell(r, 'j', 'Java: implements Out', 250, 320, 220, 'dim'); cell(r, 'p', 'Python: has write()', 740, 320, 220, 'good'); r.beat('Nobody has to declare anything. The method counts.');
  cell(r, 'b', 'a target with 15 methods', 250, 410, 250, 'bad'); cell(r, 'c', 'a target with 1 method', 740, 410, 240, 'good'); r.beat('The smaller the target, the fewer adapters you need.');
});
const adData = play(r => {
  obj(r, 'v', 'what they send', [['orderId', '"o1"'], ['amountCents', '1999'], ['state', '"PAID"'], ['newField', '1']], 190, 80, 250, 'hot'); cell(r, 'f', 'from_vendor(d)', 500, 150, 170, 'good'); obj(r, 'o', 'Order', [['id', ' '], ['total', ' '], ['status', ' ']], 810, 90, 240, 'acc2'); r.beat('A foreign dict stands at the door.');
  r.go('v', 'f', ''); r.go('f', 'o', ''); r.set('o', { rows: [['id', '"o1"', 'good'], ['total', '19.99', 'good'], ['status', 'PAID', 'good']] }); r.beat('Behind it there is only your own type, with your names and units.');
  cell(r, 'n', 'newField: ignored', 190, 300, 200, ''); r.beat('Extra fields do no harm. Let them lie.');
  cell(r, 'u', '"REVERSED"', 190, 380, 150, 'bad'); cell(r, 'g', '.get(state, PAID)', 500, 380, 200, 'bad'); cell(r, 'x', 'confirmed!', 810, 380, 140, 'bad'); r.go('u', 'g', '', 'bad'); r.go('g', 'x', '', 'bad'); r.beat('A guess for an unknown state confirms a cancelled payment.', null, BAD);
  r.set('g', { v: 'STATES[state]', s: 'good' }); r.set('x', { v: 'UnknownState', s: 'hot' }); r.beat('So: an error, and somebody looks at it.');
});
const adMissing = play(r => {
  obj(r, 't', 'your target', [['charge', '●'], ['refund', '●']], 180, 90, 180, 'acc2'); obj(r, 's', 'the cheap SDK', [['make_payment', '●'], ['—', ' ']], 800, 90, 210, 'hot'); cell(r, 'a', 'adapter', 490, 130, 130, 'good'); r.edge('t', 'a', 'line'); r.edge('a', 's', 'line'); r.beat('One half can be translated. The other has no counterpart.');
  cell(r, 'p', 'def refund(self, tx): pass', 490, 240, 260, 'bad'); cell(r, 'q', '“refunded”', 800, 240, 140, 'bad'); r.go('p', 'q', '', 'bad'); r.beat('The worst answer: it looks like success.', null, BAD);
  r.set('p', { v: 'raise RefundNotSupported', s: 'hot' }); r.set('q', { v: 'known error', s: 'hot' }); r.beat('Better: loudly, with a name that the caller knows.');
  cell(r, 'g', 'Gateway: charge', 250, 360, 190, 'good'); cell(r, 'h', 'Refunding: refund', 560, 360, 200, 'good'); r.set('t', { rows: [['charge', '→ Gateway', ''], ['refund', '→ Refunding', '']] }); r.beat('Best: two small targets. Nobody promises what is not there.');
  cell(r, 'z', 'a second payment back?', 840, 360, 230, 'bad'); r.beat('Imitating it makes a small system out of a translator.', null, BAD);
});
const adLibrary = play(r => {
  [['bytes stream', 'TextIOWrapper', 'text stream'], ['a string', 'StringIO', 'file'], ['socket', 'makefile()', 'file'], ['has close()', 'closing()', 'with …'], ['Flask app', 'WsgiToAsgi', 'async server']].forEach(([a, b, c], i) => { const y = 60 + i * 52; cell(r, 'a' + i, a, 170, y, 160, ''); cell(r, 'b' + i, b, 440, y, 170, 'good'); cell(r, 'c' + i, c, 710, y, 160, 'acc2'); r.go('a' + i, 'b' + i, ''); r.go('b' + i, 'c' + i, ''); r.beat(['open(…, encoding=…) contains this one.', 'A string that looks like a file.', 'A network connection that looks like a file.', 'Usable in with, though it only has close().', 'An old web app on a new server.'][i]); });
  cell(r, 'w', 'wrapper.close()', 250, 350, 180, 'hot'); cell(r, 'x', 'raw: closed too', 560, 350, 180, 'bad'); r.go('w', 'x', '', 'bad'); r.beat('But the wrapper closes the stream below, even when cleared away.', null, BAD); cell(r, 'd', 'wrapper.detach()', 250, 420, 180, 'good'); cell(r, 'y', 'raw: open', 560, 420, 180, 'good'); r.go('d', 'y', ''); r.beat('detach() separates them. Always clarify who closes.');
});
const adTests = play(r => {
  cell(r, 'c', 'checkout', 150, 80, 130, 'acc2'); cell(r, 'f', 'FakeGateway', 430, 80, 150, 'good'); r.edge('c', 'f', 'ok>'); r.tag('t1', 'hundreds of tests, one second', 740, 80, 'dim'); r.beat('Your own code is tested with a fake target.');
  cell(r, 'a', 'CheapPay', 150, 170, 130, 'acc2'); cell(r, 's', 'FakeSdk: notes calls', 430, 170, 210, 'good'); r.edge('a', 's', 'ok>'); r.tag('t2', 'cents, capitals, key, each error', 740, 170, 'dim'); r.beat('The adapter is tested with a fake SDK and recorded answers.');
  cell(r, 'k', 'contract(gateway)', 150, 320, 180, 'hot'); ['Fake', 'OldPay', 'CheapPay', 'NewPay'].forEach((t, i) => { cell(r, 'g' + i, t, 430 + i * 145, 320, 125, ''); }); r.beat('And one contract for all of them, now and then against the real system.');
  [0, 1, 2].forEach(i => r.set('g' + i, { s: 'good' })); r.go('k', 'g3', '', 'bad'); r.set('g3', { s: 'bad' }); r.beat('The new one lets a foreign error through: it does not fit yet.', null, BAD); r.set('g3', { s: 'good' }); r.beat('Green: it may be plugged in. The checkout need not know.');
});
const adFive = play(r => {
  choose(r, [['another interface, expected already?', 'Adapter', 'A finished part has to fit: Adapter.'], ['a new, simpler one for many parts?', 'Facade', 'Facade invents its interface itself.'], ['the same one, with something added?', 'Decorator', 'Decorator adds, and can be stacked.'], ['the same one, access is controlled?', 'Proxy', 'Proxy decides whether and when the real one is asked.'], ['two sides, separated in advance?', 'Bridge', 'Bridge is planned. Adapter comes afterwards.']], 'In the code all five hold another object. Ask for the intention.', 'And name what you translated besides the names.', { w: 360, aw: 150 });
});
const adShort = play(r => {
  cell(r, 'c', 'checkout', 120, 100, 120, 'acc2'); cell(r, 't', 'charge()', 320, 100, 120, 'hot'); r.edge('c', 't', 'line>'); ['CheapPay', 'OldPay', 'NewPay'].forEach((n, i) => { if (i < 2) { cell(r, 'a' + i, n, 560, 60 + i * 80, 130, 'good'); cell(r, 's' + i, 'SDK ' + (i + 1), 800, 60 + i * 80, 110, ''); r.edge('t', 'a' + i, 'ok>'); r.edge('a' + i, 's' + i, 'line>'); } }); r.beat('Your words outside, their words inside.');
  cell(r, 'a2', 'NewPay', 560, 220, 130, 'good'); cell(r, 's2', 'SDK 3', 800, 220, 110, ''); r.edge('t', 'a2', 'ok>'); r.edge('a2', 's2', 'line>'); r.beat('A new provider is a new file.');
  r.grid('g', [['MailReceipt', 'SmsReceipt', 'ChatReceipt'], ['MailReminder', 'SmsReminder', 'ChatReminder'], ['MailWarning', 'SmsWarning', 'ChatWarning']], 300, 310, { w: 150, h: 40 }); r.beat('And this? Nothing has the wrong shape here.'); r.tag('h', '3 kinds × 3 ways = 9 classes', 500, 460, 'bad'); r.beat('Two things have grown into one. That needs a cut in advance.', null, BAD);
});

export default {
  'dp-adapter': { "The wrong plug": adPlug, "Your words first": adWords, "The wrapper object": adObject, "Money and units": adUnits, "Foreign errors": adErrors, "One function": adFunction, "Forward the rest": adForward, "By inheritance": adInherit, "Nothing to adapt": adNothing, "The shape of data": adData, "It cannot do that": adMissing, "In the library": adLibrary, "Is it still right?": adTests, "Five wrappers": adFive, "In short": adShort },
};
