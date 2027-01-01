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

/* ---------- dp-bridge ---------- */
const brNine = play(r => {
  const K = ['Receipt', 'Reminder', 'Warning'], W = ['Mail', 'Sms', 'Chat']; cell(r, 'c00', 'MailReceipt', 250, 110, 160, 'acc2'); r.beat('It began with one class.');
  W.forEach((w, j) => { if (j) cell(r, 'c0' + j, w + 'Receipt', 250 + j * 190, 110, 160, ''); }); r.beat('Customers wanted other ways: a copy for each.'); [1, 2].forEach(i => W.forEach((w, j) => cell(r, 'c' + i + j, w + K[i], 250 + j * 190, 110 + i * 80, 160, ''))); r.beat('More kinds: again one for each way. Nine classes, and nobody decided it.');
  [0, 1, 2].forEach(i => cell(r, 'n' + i, 'Wa' + K[i], 820, 110 + i * 80, 160, 'bad')); r.beat('WhatsApp is not one class but three.', null, BAD);
  r.hot('c20', 'bad'); r.hot('c21', 'bad'); r.hot('c22', 'bad'); r.tag('t', 'repeat after 5 min · 5 min · 10 min', 440, 340, 'bad'); r.beat('And the rule for warnings exists three times, once wrongly.', null, BAD);
});
const brTree = play(r => {
  cell(r, 'a', 'Message', 250, 60, 130, 'acc2'); ['Receipt', 'Warning'].forEach((t, i) => { cell(r, 'k' + i, t, 140 + i * 220, 150, 120, ''); r.edge('k' + i, 'a', 'line'); ['Mail', 'Sms'].forEach((w, j) => { cell(r, 'l' + i + j, w, 90 + i * 220 + j * 100, 240, 85, 'bad'); r.edge('l' + i + j, 'k' + i, 'line'); }); }); r.beat('Branch by kind first: the ways are repeated below.');
  cell(r, 'b', 'Message', 740, 60, 130, 'acc2'); ['Mail', 'Sms'].forEach((t, i) => { cell(r, 'm' + i, t, 630 + i * 220, 150, 120, ''); r.edge('m' + i, 'b', 'line'); ['Receipt', 'Warning'].forEach((w, j) => { cell(r, 'n' + i + j, w, 580 + i * 220 + j * 100, 240, 92, 'bad'); r.edge('n' + i + j, 'm' + i, 'line'); }); }); r.beat('Branch by way first: now the kinds are repeated.', null, BAD);
  cell(r, 'c', 'class SmsReceipt(Receipt, Sms): pass', 300, 340, 340, 'hot'); r.beat('Two base classes save the code, but not the nine classes.');
  cell(r, 's', 'Sms · Receipt', 740, 340, 170, 'bad'); r.tag('t', 'two nouns, each found in other names too', 740, 400, 'hot'); r.beat('The sign: names of two parts, in all combinations.');
});
const brCut = play(r => {
  ['Receipt', 'Reminder', 'Warning'].forEach((t, i) => cell(r, 'k' + i, t, 200, 90 + i * 80, 140, 'acc2')); r.beat('One family knows what is said.'); ['Mail', 'Sms', 'Chat'].forEach((t, i) => cell(r, 'w' + i, t, 780, 90 + i * 80, 120, 'hot')); r.beat('The other knows how it gets there.');
  cell(r, 'b', 'self.channel', 490, 170, 150, 'good'); [0, 1, 2].forEach(i => { r.edge('k' + i, 'b', 'line>'); r.edge('b', 'w' + i, 'line>'); }); r.beat('Between them there is one attribute. That is the bridge.');
  r.go('k2', 'b', ''); r.go('b', 'w1', ''); r.beat('Warning(Sms()): the combination needs no class.'); cell(r, 'w3', 'WhatsApp', 780, 330, 120, 'good'); r.edge('b', 'w3', 'ok>'); r.beat('A new way is one class and works with all kinds.'); r.tag('t', '3 × 4 = 12   →   3 + 4 = 7', 400, 400, 'good'); r.beat('Plus instead of times.');
});
const brWord = play(r => {
  cell(r, 'x', 'abstract class', 200, 80, 170, 'dim'); cell(r, 'y', 'its subclass', 200, 170, 170, 'dim'); r.edge('y', 'x', 'line>'); r.tag('no', 'this is not what is meant', 200, 230, 'bad'); r.beat('“Abstraction and implementation”: most people think of this.', null, BAD);
  cell(r, 'u', 'remote control', 680, 80, 170, 'acc2'); cell(r, 'l', 'television', 680, 230, 170, 'hot'); r.edge('u', 'l', 'ok>', 'set_volume(n)'); r.beat('It means the upper and the lower half of a job.');
  cell(r, 'u1', 'simple', 530, 330, 110, ''); cell(r, 'u2', 'with voice', 660, 330, 120, ''); r.tag('ut', 'remote controls', 400, 330, 'dim'); r.beat('There are several of the upper half …'); ['television', 'radio', 'projector'].forEach((t, i) => cell(r, 'd' + i, t, 530 + i * 135, 400, 122, '')); r.tag('dt', 'devices', 400, 400, 'dim'); r.beat('… and several of the lower half.');
  r.go('u', 'l', 'mute → 0'); r.hot('l', 'good'); r.beat('Any of these works with any of those: the plug stays the same.');
});
const brSmall = play(r => {
  cell(r, 'w', 'Warning: prefix, repeat', 220, 90, 230, 'acc2'); cell(r, 'd', 'Digest: collect 20', 220, 200, 230, 'acc2'); cell(r, 'o', 'deliver(to, text)', 560, 145, 180, 'good'); ['Mail', 'Sms'].forEach((t, i) => { cell(r, 'c' + i, t, 850, 90 + i * 110, 110, 'hot'); r.edge('o', 'c' + i, 'line>'); }); r.edge('w', 'o', 'line>'); r.edge('d', 'o', 'line>'); r.beat('Below there is one simple operation. The cleverness is above.');
  r.go('w', 'o', '1st'); r.go('w', 'o', '2nd'); r.beat('Repeating is the same call twice. No channel knows of it.'); r.go('d', 'o', 'one for 20'); r.beat('Collecting is one call for twenty. It works everywhere at once.');
  obj(r, 'b', 'a channel like this', [['send_receipt', '●'], ['send_reminder', '●'], ['send_warning', '●']], 250, 290, 250, 'bad'); r.beat('If the kinds move down, the table is back, turned by ninety degrees.', null, BAD);
  cell(r, 'q1', 'new kind: touch a channel?', 700, 310, 260, ''); cell(r, 'q2', 'new channel: touch a kind?', 700, 370, 260, ''); ['q1', 'q2'].forEach((q, i) => cell(r, 'a' + i, 'no', 890, 310 + i * 60, 60, 'good')); r.beat('The test: twice no, and the cut is right.');
});
const brLimit = play(r => {
  const B = bars(r, 'b', [['SMS + emoji', 25, '70', 'bad'], ['SMS', 55, '160', 'hot'], ['mail', 230, 'no limit', 'good']], 300, { x: 130, step: 130, w: 90 }); [0, 1, 2].forEach(i => B.put(i)); r.beat('The ways are not equally good.');
  cell(r, 'r', 'Receipt', 560, 80, 120, 'acc2'); cell(r, 'i', 'isinstance(channel, Sms)?', 780, 160, 250, 'bad'); r.go('r', 'i', '', 'bad'); r.beat('If the receipt asks for the class, the bridge is broken.', null, BAD);
  r.set('i', { v: 'channel.limit?', s: 'good' }); cell(r, 's', 'short text', 660, 260, 130, ''); cell(r, 'l', 'long text', 860, 260, 130, ''); r.go('i', 's', '160'); r.go('i', 'l', 'None'); r.beat('It asks for the property. The channel describes itself.');
  cell(r, 'n', 'WhatsApp: limit = 4096', 760, 350, 230, 'good'); r.go('n', 'i', ''); r.beat('A new channel brings its number along. Receipt is not touched.'); cell(r, 't', 'Threaded: reply(thread, text)', 250, 400, 280, 'hot'); r.beat('A rare ability gets a small protocol of its own.');
});
const brValues = play(r => {
  cell(r, 'c', 'class Sms: def deliver(…)', 210, 80, 250, ''); cell(r, 'f', 'send_sms', 560, 80, 130, 'good'); r.go('c', 'f', 'one method'); r.beat('A channel with a single operation is simply a function.');
  r.code(20, 150, 440, 'RECEIPT  = Kind("",         1,   0)\nREMINDER = Kind("Reminder ", 1,   0)\nWARNING  = Kind("WARNING ",  3, 300)'); r.beat('Kinds that differ only in numbers are rows, not classes.', 2); cell(r, 'n', 'notify(WARNING, send_sms, to, text)', 720, 200, 330, 'hot'); r.go('code', 'n', ''); r.go('f', 'n', ''); r.beat('The cut is the same, without any class tree.');
  obj(r, 'd', 'Digest', [['items', '[…]'], ['add()', '●'], ['send()', '●']], 250, 320, 180, 'acc2'); r.tag('t', 'state and behaviour: now a class', 560, 370, 'good'); r.beat('If more than numbers is needed, one of them becomes a class.');
});
const brSwap = play(r => {
  cell(r, 'w', 'Warning', 130, 160, 120, 'acc2'); cell(r, 's', 'Sms', 460, 90, 110, 'hot'); r.edge('w', 's', 'line>'); r.go('w', 's', ''); r.hot('s', 'bad'); r.beat('The provider is down. The warning does not arrive.', null, BAD);
  r.cut('w', 's'); r.del('s'); box(r, 'F', 520, 160, 240, 190, GREEN, 'Fallback.deliver()', 'good'); inn(r, 'f1', '1. Sms', 520, 130, 140, 'bad'); inn(r, 'f2', '2. Mail', 520, 200, 140, 'good'); r.edge('w', 'F_t', 'line>'); r.beat('A channel that consists of channels.'); r.go('w', 'f1', '', 'bad'); r.go('f1', 'f2', ''); cell(r, 'o', 'arrived', 830, 200, 120, 'good'); r.go('f2', 'o', ''); r.beat('The first fails, the second delivers. Warning notices nothing.');
  ['Everywhere: to all', 'Recorder: into a list', 'Mail · Sms · Chat'].forEach((t, i) => { cell(r, 'x' + i, t, 200 + i * 290, 340, 230, ''); }); r.beat('All of these have deliver(), so all of them fit.'); r.tag('t', 'one channel serves many messages: it remembers nothing about a single one', 500, 420, 'hot'); r.beat('One thing to mind: it is shared.');
});
const brLogging = play(r => {
  cell(r, 'c', 'log.warning("disk 91 %")', 180, 80, 240, 'acc2'); cell(r, 'l', 'Logger shop.db', 180, 190, 170, 'hot'); r.edge('c', 'l', 'line>'); r.beat('The logger decides what is important: names and levels.');
  ['StreamHandler', 'FileHandler', 'QueueHandler'].forEach((t, i) => { cell(r, 'h' + i, t, 500, 90 + i * 100, 160, 'good'); r.edge('l', 'h' + i, 'ok>'); }); r.beat('Handlers decide where it goes. The logger holds a list of them.');
  ['plain text', 'JSON', 'JSON'].forEach((t, i) => { cell(r, 'f' + i, t, 780, 90 + i * 100, 130, ''); r.edge('h' + i, 'f' + i, 'line>'); }); r.beat('Formatters decide what it looks like: a second cut.');
  r.go('c', 'l', ''); ['h0', 'h1', 'h2'].forEach(h => r.go('l', h, '')); r.beat('One call in your code, three outputs in three forms.'); cell(r, 'x', 'JsonFileDebugLogger', 300, 400, 220, 'bad'); r.tag('t', 'this is what it would be as a tree', 640, 400, 'dim'); r.beat('Without the cuts there would be classes like this one.', null, BAD);
});
const brDraw = play(r => {
  [['Figure, axes, histogram', 'path · text · image', 'Agg · SVG · PDF'], ['query objects', 'text of the query', 'PostgreSQL · SQLite'], ['readline, peek, for …', 'readinto(bytes)', 'file · socket · yours']].forEach(([a, b, c], i) => { const y = 80 + i * 80; cell(r, 'a' + i, a, 180, y, 240, 'acc2'); cell(r, 'b' + i, b, 490, y, 200, 'good'); cell(r, 'c' + i, c, 800, y, 220, 'hot'); r.edge('a' + i, 'b' + i, 'line'); r.edge('b' + i, 'c' + i, 'line'); r.beat(['matplotlib: rich above, and below only simple drawing.', 'SQLAlchemy: a query above, a dialect below.', 'io: BufferedReader above, a raw stream below.'][i]); });
  cell(r, 'r', 'class Countdown(RawIOBase): readinto()', 300, 350, 350, ''); r.beat('You write one small method …'); ['readline', 'peek', 'for line in', 'text'].forEach((t, i) => { cell(r, 'g' + i, t, 580 + i * 112, 350, 104, 'good'); }); r.go('r', 'g0', ''); r.beat('… and get all of this on top for nothing.');
});
const brWrong = play(r => {
  cell(r, 'w', '“please send pictures”', 170, 60, 220, 'hot'); cell(r, 'n', 'Notification', 200, 160, 150, 'bad'); cell(r, 'd', 'deliver()', 440, 160, 130, 'bad'); ['Mail', 'Sms', 'Chat', 'WhatsApp'].forEach((t, i) => { cell(r, 'c' + i, t, 740, 70 + i * 60, 120, 'bad'); r.edge('d', 'c' + i, 'line>'); }); r.edge('n', 'd', 'line>'); r.go('w', 'n', '', 'bad'); r.beat('One wish, and both sides have to change.', null, BAD);
  r.set('d', { v: 'deliver(Message)', s: 'good' }); r.beat('Maybe the wrong thing is handed over: a Message instead of a text.');
  r.tag('s1', 'deliver_urgent, deliver_with_button … one method per kind', 300, 300, 'bad'); r.beat('Second sign: the interface grows with every kind.', null, BAD); r.tag('s2', 'isinstance(self.channel, …)', 300, 340, 'bad'); r.beat('Third sign: questions after the class.', null, BAD);
  r.grid('g', [['', '●', '●'], ['●', '●', ''], ['●', '', '●']], 640, 330, { w: 80, h: 36 }); r.beat('If many cells need something special, it really is a table. Say so.');
});
const brOne = play(r => {
  [['1 kind × 1 way', 'nothing', 'Nobody has asked for more: leave it.', ''], ['3 kinds × 1 way', 'a parameter', 'An ordinary function with a parameter.', ''], ['1 kind × 3 ways', 'pass a function', 'One thing varies: that is Strategy.', 'hot'], ['2 × 2, and both grow', 'the cut', 'Now it pays, and you have real examples.', 'good']].forEach(([a, b, c, s], i) => { const y = 80 + i * 75; cell(r, 'a' + i, a, 260, y, 220, 'acc2'); cell(r, 'b' + i, b, 650, y, 190, s); r.go('a' + i, 'b' + i, ''); r.beat(c); });
  cell(r, 'x', 'guessed from one example', 300, 400, 250, 'bad'); cell(r, 'y', 'rebuilt at the second', 660, 400, 220, 'bad'); r.go('x', 'y', '', 'bad'); r.beat('An interface made too early is usually the wrong one.', null, BAD);
});
const brVersus = play(r => {
  cell(r, 'a', 'Order', 150, 90, 110, 'acc2'); cell(r, 'a2', 'discount', 420, 90, 130, 'hot'); r.edge('a', 'a2', 'line>'); r.tag('t1', 'Strategy: one algorithm', 760, 90, 'dim'); r.beat('One object holds another: here a single rule varies.');
  ['Receipt', 'Warning'].forEach((t, i) => { cell(r, 'b' + i, t, 150, 190 + i * 55, 110, 'acc2'); }); ['Mail', 'Sms'].forEach((t, i) => { cell(r, 'c' + i, t, 420, 190 + i * 55, 110, 'hot'); }); [0, 1].forEach(i => [0, 1].forEach(j => r.edge('b' + i, 'c' + j, 'line'))); r.tag('t2', 'Bridge: two families, both grow', 760, 215, 'dim'); r.beat('The same picture, with a family on each side.');
  cell(r, 'd', 'Sms', 150, 350, 110, 'acc2'); cell(r, 'e', 'VendorSdk', 420, 350, 130, 'hot'); r.edge('d', 'e', 'line>'); r.tag('t3', 'Adapter: afterwards, so that it fits', 760, 350, 'dim'); r.beat('And once more: here two finished things have to fit.');
  r.tag('t', 'same picture · different reason', 500, 430, 'hot'); r.beat('Say quietly that it looks the same, and then why it is not.');
});
const brShort = play(r => {
  cell(r, 'k', 'what is said', 220, 90, 170, 'acc2'); cell(r, 'b', 'self.channel', 500, 90, 150, 'good'); cell(r, 'w', 'how it gets there', 780, 90, 190, 'hot'); r.edge('k', 'b', 'line>'); r.edge('b', 'w', 'line>'); r.beat('Two questions, two families, one attribute.');
  cell(r, 's', 'send("the whole team")', 180, 250, 230, 'acc2'); cell(r, 't', 'team', 480, 210, 100, 'hot'); cell(r, 'p1', 'Ada', 440, 330, 90, 'good'); cell(r, 'p2', 'Bo', 550, 330, 90, 'good'); cell(r, 'n', 'night shift', 700, 250, 130, 'hot'); r.edge('t', 'p1', 'line>'); r.edge('t', 'p2', 'line>'); r.edge('t', 'n', 'line>'); r.beat('Now the receiver is a group …');
  cell(r, 'g', 'standby', 840, 340, 110, 'hot'); r.edge('n', 'g', 'line>'); r.go('s', 't', ''); r.beat('… which contains a group, which contains a group.'); r.tag('t2', 'send() should not have to care', 500, 420, 'hot'); r.beat('One thing that may consist of many of its kind: the next pattern.');
});

/* ---------- dp-composite ---------- */
const cpTeam = (r, x = 300, y = 70) => { cell(r, 'ops', 'operations', x, y, 130, 'hot'); cell(r, 'ada', 'Ada', x - 190, y + 90, 80, 'good'); cell(r, 'bo', 'Bo', x - 70, y + 90, 80, 'good'); cell(r, 'ni', 'night shift', x + 80, y + 90, 130, 'hot'); cell(r, 'cem', 'Cem', x, y + 180, 80, 'good'); cell(r, 'st', 'standby', x + 150, y + 180, 110, 'hot'); cell(r, 'dee', 'Dee', x + 90, y + 270, 80, 'good'); cell(r, 'eli', 'Eli', x + 210, y + 270, 80, 'good'); [['ops', 'ada'], ['ops', 'bo'], ['ops', 'ni'], ['ni', 'cem'], ['ni', 'st'], ['st', 'dee'], ['st', 'eli']].forEach(([a, b]) => r.edge(a, b, 'line')); };
const cpOrder = r => { [['stack: pop()', 'branch by branch', 'good'], ['deque: popleft()', 'level by level', 'hot']].forEach(([a, b, s], i) => { cell(r, 'pa' + i, a, 640, 230 + i * 70, 180, ''); cell(r, 'pb' + i, b, 860, 230 + i * 70, 180, s); r.go('pa' + i, 'pb' + i, ''); }); };
const cpWho = play(r => {
  cpTeam(r); r.beat('Operations: two persons and a group, which contains a group.'); cell(r, 'q', 'isinstance(r, Group)?', 760, 70, 220, 'bad'); r.go('q', 'ops', '', 'bad'); r.beat('Whoever wants to send must ask at every step: one or many?', null, BAD);
  ['notify()', 'count()', 'names()', 'check()'].forEach((t, i) => cell(r, 'f' + i, t, 760, 150 + i * 55, 130, 'bad')); r.beat('Four functions, and the same question in each of them.', null, BAD); cell(r, 'm', 'mailing list', 300, 430, 150, 'acc2'); [0, 1, 2, 3].forEach(i => r.go('m', 'f' + i, '', 'bad')); r.beat('A new sort of receiver: all four have to be changed.', null, BAD);
});
const cpOne = play(r => {
  cpTeam(r); obj(r, 'p', 'Person', [['send()', 'sends']], 760, 60, 220, 'good'); obj(r, 'g', 'Group', [['send()', 'for m: m.send()']], 760, 160, 240, 'hot'); r.beat('Both get the same method. The group passes it on.');
  r.go('ops', 'ada', ''); r.go('ops', 'bo', ''); r.go('ops', 'ni', ''); r.beat('operations.send(): three calls, without asking who that is.'); r.go('ni', 'cem', ''); r.go('ni', 'st', ''); r.beat('The night shift knows itself what to do.'); r.go('st', 'dee', ''); r.go('st', 'eli', ''); r.beat('And so does the standby. Everybody has been told.');
  obj(r, 'l', 'MailingList', [['send()', 'one mail']], 760, 270, 220, 'acc2'); r.beat('A third sort brings its own send(). Nothing else is opened.');
});
const cpBack = play(r => {
  cpTeam(r); r.beat('How many is that? Each asks only its own members.'); ['ada', 'bo', 'cem', 'dee', 'eli'].forEach(k => r.set(k, { v: '1' })); r.beat('A person answers 1.'); r.go('dee', 'st', ''); r.go('eli', 'st', ''); r.set('st', { v: '2', s: 'good' }); r.beat('The standby adds up: 2.');
  r.go('st', 'ni', ''); r.go('cem', 'ni', ''); r.set('ni', { v: '3', s: 'good' }); r.beat('The night shift: 1 + 2.'); ['ada', 'bo', 'ni'].forEach(k => r.go(k, 'ops', '')); r.set('ops', { v: '5', s: 'good' }); r.beat('Operations: 5. The combining happens on the way back.');
  [['sum', '0', ''], ['max', 'ValueError', 'hot'], ['all', 'True!', 'bad']].forEach(([a, b, s], i) => { cell(r, 'a' + i, a + ' of nobody', 700, 120 + i * 65, 160, ''); cell(r, 'b' + i, b, 880, 120 + i * 65, 130, s); }); r.beat('And the empty group? “All have confirmed” would be true.', null, BAD);
});
const cpAdd = play(r => {
  obj(r, 'p', 'Person', [['send()', '●'], ['count()', '●'], ['add()', 'raises', 'bad']], 200, 70, 190, 'bad'); obj(r, 'g', 'Group', [['send()', '●'], ['count()', '●'], ['add()', '●']], 430, 70, 190, 'hot'); r.tag('t1', 'transparent: both alike', 315, 220, 'dim'); r.beat('Transparent: all methods on both. ada.add() fails while running.', null, BAD);
  obj(r, 'p2', 'Person', [['send()', '●'], ['count()', '●']], 680, 70, 170, 'good'); obj(r, 'g2', 'Group', [['send()', '●'], ['count()', '●'], ['add()', '●']], 880, 70, 170, 'good'); r.tag('t2', 'safe: add() only on the group', 780, 220, 'dim'); r.beat('Safe: only what makes sense for both is common.');
  cell(r, 'w', 'works with the tree', 280, 320, 200, 'acc2'); cell(r, 'b', 'builds the tree', 720, 320, 200, 'acc2'); r.tag('wt', 'send, count, print: all alike', 280, 375, 'good'); r.beat('Two sorts of code use it. The one that works sees no difference.'); r.tag('bt', 'knows that it holds a group', 720, 375, 'good'); r.beat('The one that builds knows what it holds. So nothing is lost.');
});
const cpWalk = play(r => {
  cpTeam(r); r.beat('One method gives out the persons, one after the other.'); const A = ['Ada', 'Bo', 'Cem', 'Dee', 'Eli'], K = ['ada', 'bo', 'cem', 'dee', 'eli']; A.forEach((t, i) => { r.hot(K[i], 'acc2'); cell(r, 's' + i, t, 620 + i * 82, 80, 74, 'good'); r.go(K[i], 's' + i, ''); r.beat(['yield from goes into every group …', 'then the next …', 'down into the night shift …', 'into the standby …', '… and the tree has become a row.'][i]); });
  ['sum(1 for p in …)', '[p for p in … if not p.phone]', 'next(p for p in …)'].forEach((t, i) => cell(r, 'f' + i, t, 780, 180 + i * 60, 290, '')); r.beat('Now the whole toolbox works, and the classes stay small.');
  r.tag('t', 'only if the form matters (level, discount): a method of its own', 620, 420, 'hot'); r.beat('This is the line between the two.');
});
const cpTwice = play(r => {
  cpTeam(r); r.edge('st', 'ada', 'bad', 'also', 1.3); r.beat('Ada is in the standby as well. Now she hangs in two places.', null, BAD); r.go('ops', 'ada', '1st'); r.go('st', 'ada', '2nd', 'bad'); cell(r, 'c', 'count() = 6', 760, 80, 150, 'bad'); r.beat('She gets two messages, and the sum is wrong.', null, BAD);
  r.arr('s', ['Ada', 'Bo', 'Cem', 'Dee', 'Eli'], 620, 180, { w: 70, idx: false, s: 'good' }); r.tag('t', 'seen', 560, 180, 'dim'); r.set('c', { v: 'len(seen) = 5', s: 'good' }); r.beat('Whoever has been met goes into a set. Each only once.');
  cell(r, 'f', 'folder, parcel: one parent, or refuse', 760, 290, 330, 'hot'); cell(r, 'g', 'team, tag: several, count by key', 760, 350, 330, 'hot'); r.beat('First decide whether it is allowed at all.');
});
const cpCircle = play(r => {
  cell(r, 'o', 'operations', 250, 80, 130, 'hot'); cell(r, 'n', 'night shift', 430, 200, 130, 'hot'); cell(r, 's', 'standby', 250, 320, 130, 'hot'); r.edge('o', 'n', 'line>'); r.edge('n', 's', 'line>'); r.beat('Everything is in order.'); r.edge('s', 'o', 'bad>'); r.beat('On a settings page somebody adds operations to the standby.', null, BAD);
  r.go('o', 'n', ''); r.go('n', 's', ''); r.go('s', 'o', '', 'bad'); cell(r, 'e', 'RecursionError', 760, 80, 180, 'bad'); r.beat('Round and round, until Python stops it. Hundreds of messages are out.', null, BAD);
  r.cut('s', 'o'); r.del('e'); cell(r, 'a', 'standby.add(operations)', 740, 180, 250, 'acc2'); cell(r, 'q', 'is standby inside operations?', 740, 260, 280, 'hot'); r.go('a', 'q', ''); r.hot('s', 'bad'); r.beat('The check belongs in add(): one look before taking it in.'); cell(r, 'v', 'ValueError: circle', 740, 340, 210, 'good'); r.go('q', 'v', 'yes'); r.beat('Refused, before anything happens.');
  r.tag('t', 'data from outside: also a seen set while walking', 500, 430, 'dim'); r.beat('What others have built you cannot trust.');
});
const cpDeep = play(r => {
  [0, 1, 2, 3, 4, 5].forEach(i => { cell(r, 'd' + i, i === 5 ? '…' : 'Re: ' + (i + 1), 120 + i * 70, 60 + i * 52, 90, ''); if (i) r.edge('d' + (i - 1), 'd' + i, 'line'); }); r.beat('Comments: each an answer to the one before. Very deep, not wide.'); cell(r, 'f', 'frame 1,000', 250, 420, 150, 'bad'); r.hot('d5', 'bad'); r.beat('With recursion every level costs a frame. At about 1,000 it ends.', null, BAD);
  r.del('f'); r.hot('d5', ''); cell(r, 't', 'todo = [root]', 750, 90, 200, 'acc2'); r.beat('Instead a list of your own: what is still to be done.'); [0, 1, 2].forEach(i => { r.set('t', { v: 'pop → ' + (i + 1) + ', push ' + (i + 2) }); r.hot('d' + i, 'good'); r.beat(['Take one off, put its members on.', 'The list does not get longer than necessary.', 'No frame, no limit.'][i]); });
  cpOrder(r); r.beat('From the other end of a deque it comes level by level.');
});
const cpUp = play(r => {
  ['project', 'src', 'api'].forEach((t, i) => { cell(r, 'd' + i, t, 200, 70 + i * 90, 130, 'hot'); if (i) r.edge('d' + i, 'd' + (i - 1), 'line>'); }); cell(r, 'f', 'app.py: 20', 200, 340, 130, 'good'); r.edge('f', 'd2', 'line>', 'parent'); r.beat('Each one knows its parent.'); r.go('f', 'd2', ''); r.go('d2', 'd1', ''); r.go('d1', 'd0', ''); cell(r, 'p', 'project/src/api/app.py', 620, 70, 250, 'acc2'); r.beat('So the path comes from walking upwards.');
  ['90', '60', '20'].forEach((t, i) => cell(r, 'm' + i, 'total ' + t, 390, 70 + i * 90, 110, '')); r.beat('The folders remember their totals, so that nobody adds up again.'); r.set('f', { v: 'app.py: 25', s: 'acc2' }); [0, 1, 2].forEach(i => r.hot('m' + i, 'bad')); r.beat('The file grows, and all three numbers are wrong. No error.', null, BAD);
  [2, 1, 0].forEach(i => r.set('m' + i, { v: 'total ?', s: 'hot' })); r.go('f', 'd2', ''); r.go('d2', 'd1', ''); r.go('d1', 'd0', ''); r.beat('So each change goes all the way up and clears them.'); r.tag('t', 'parent and members always change together, in add() and remove()', 660, 340, 'hot'); r.beat('And nobody writes to the list directly.');
});
const cpData = play(r => {
  r.code(20, 40, 430, 'def size(node):\n    match node:\n        case File(size=n):\n            return n\n        case Folder(items=xs):\n            return sum(map(size, xs))'); r.beat('The nodes are plain data. The operation is a function.', 1); r.beat('One case for the single thing …', 3); r.beat('… and one for the many.', 5);
  cell(r, 'h', 'grows:', 560, 70, 90, 'dim'); r.grid('g', [['', 'File', 'Folder'], ['size', '●', '●'], ['find', '●', '●']], 620, 120, { w: 100, h: 42 }); r.beat('Operations in the rows, sorts in the columns.');
  cell(r, 'o', 'new operation: a row → function', 300, 330, 320, 'good'); r.beat('If rows are added: one function, and no class is opened.'); cell(r, 's', 'new sort: a column → class with methods', 700, 330, 380, 'good'); r.beat('If columns are added: one class that brings all its methods.'); r.tag('t', 'you cannot have both for free', 500, 410, 'hot'); r.beat('So ask what will grow.');
});
const cpBox = play(r => {
  cell(r, 'b', 'gift box −10 %', 300, 80, 170, 'hot'); cell(r, 'k', 'book 100', 170, 190, 120, 'good'); cell(r, 's', 'small box −50 %', 420, 190, 170, 'hot'); cell(r, 't', 'tea 40', 340, 300, 110, 'good'); cell(r, 'c', 'cup 60', 500, 300, 110, 'good'); [['b', 'k'], ['b', 's'], ['s', 't'], ['s', 'c']].forEach(([x, y]) => r.edge(x, y, 'line')); r.beat('A box contains articles and boxes, and has a discount of its own.');
  r.go('t', 's', ''); r.go('c', 's', ''); cell(r, 'v1', '100 × 0.5 = 50', 720, 190, 180, ''); r.beat('The small box calculates its part first.'); r.go('s', 'b', ''); r.go('k', 'b', ''); cell(r, 'v2', '150 × 0.9 = 135', 720, 80, 180, 'good'); r.beat('The large one takes 150 and its own 10 %.');
  cell(r, 'u', 'basket: price()', 860, 300, 170, 'acc2'); r.go('v2', 'u', '135.00'); r.beat('The basket sees one number, as with a single book.'); r.tag('h', 'rounding: at each level, or once at the end? decide, and write it down', 500, 410, 'hot'); r.beat('The cents depend on it.');
});
const cpLibrary = play(r => {
  [['TestCase · TestSuite', 'run(), countTestCases()', 'One test or nine thousand: the same call.', 'good'], ['ValueError · ExceptionGroup', 'split(), except*', 'An exception that contains exceptions.', 'good'], ['Element', 'iter(), append()', 'One class for both: without children it is the leaf.', 'good'], ['button · window', 'draw()', 'Every user interface is such a tree.', 'good'], ['ast nodes', 'walk(), NodeVisitor', 'The other way: data, with the operations outside.', 'hot']].forEach(([a, b, c, s], i) => { const y = 75 + i * 66; cell(r, 'a' + i, a, 260, y, 270, 'acc2'); cell(r, 'b' + i, b, 680, y, 260, s); r.edge('a' + i, 'b' + i, 'line>'); r.beat(c); });
});
const cpTable = play(r => {
  const T = [['id', 'parent_id', 'name'], ['1', '—', 'all'], ['2', '1', 'ops'], ['3', '2', 'night'], ['4', '5', 'x'], ['5', '4', 'y'], ['6', '99', 'lost']]; r.grid('g', T, 90, 60, { w: 110, h: 44 }); r.beat('One column is enough for a tree: who is above me?'); cell(r, 'q', '1 query per group: 500', 720, 80, 250, 'bad'); r.beat('But do not ask the database for each group separately.', null, BAD); r.set('q', { v: 'all rows at once: 1', s: 'good' }); r.beat('Fetch all of them, and hang them together with a dict.');
  cell(r, 'a', 'all', 620, 170, 80, 'good'); cell(r, 'b', 'ops', 620, 240, 80, 'good'); cell(r, 'c', 'night', 620, 310, 80, 'good'); r.edge('a', 'b', 'line'); r.edge('b', 'c', 'line'); r.beat('One pass, and the tree stands.'); cell(r, 'x', 'x', 780, 200, 70, 'bad'); cell(r, 'y', 'y', 780, 300, 70, 'bad'); r.edge('x', 'y', 'bad>', '', 1.3); r.edge('y', 'x', 'bad>', '', 1.3); cell(r, 'l', 'lost', 890, 250, 80, 'bad'); r.beat('Two rows run in a circle, one has no parent. Nobody misses them.', null, BAD);
  r.tag('t', 'rows: 6 · reachable: 3  → look for the other 3', 680, 420, 'hot'); r.beat('One comparison finds both.');
});
const cpAsk = play(r => {
  choose(r, [['empty?', 'decide per operation', 'all([]) is True. Say what that should mean.'], ['a circle?', 'check in add()', 'And a seen set for data from outside.'], ['in two places?', 'move, refuse, or a key', 'Then it is no tree any more.'], ['very deep?', 'a stack of your own', 'Recursion ends at about a thousand.'], ['asked very often?', 'remember, clear upwards', 'And measure first whether it is needed.']], '“The size of a folder, please.” Two small classes. And then you go on by yourself:', 'Raise these points yourself, and you have passed.', { w: 250, aw: 260 });
});
const cpShort = play(r => {
  cell(r, 'c', 'send(text)', 150, 110, 140, 'acc2'); cell(r, 'p', 'Person: does it', 430, 70, 190, 'good'); cell(r, 'g', 'Group: passes it on', 430, 150, 210, 'hot'); r.edge('c', 'p', 'line>'); r.edge('c', 'g', 'line>'); r.beat('One method, for one and for many.');
  ['note it', 'try again', 'encrypt'].forEach((t, i) => cell(r, 'w' + i, t, 720 + (i % 2) * 150, 70 + Math.floor(i / 2) * 80, 130, '')); r.beat('New wishes: none of them belongs in Person or in Group.');
  box(r, 'D', 500, 320, 360, 110, AMB, 'looks like a receiver', 'hot'); inn(r, 'x', 'before …', 390, 335, 110, ''); inn(r, 'o', 'one receiver', 510, 335, 120, 'good'); inn(r, 'y', '… after', 620, 335, 90, ''); r.beat('A group with a single member, and a wish of its own.'); r.tag('t', 'the next pattern', 500, 420, 'good'); r.beat('It is only half a step from here.');
});

export default {
  'dp-adapter': { "The wrong plug": adPlug, "Your words first": adWords, "The wrapper object": adObject, "Money and units": adUnits, "Foreign errors": adErrors, "One function": adFunction, "Forward the rest": adForward, "By inheritance": adInherit, "Nothing to adapt": adNothing, "The shape of data": adData, "It cannot do that": adMissing, "In the library": adLibrary, "Is it still right?": adTests, "Five wrappers": adFive, "In short": adShort },
  'dp-bridge': { "Nine boxes": brNine, "One tree, one question": brTree, "The cut": brCut, "A misleading word": brWord, "Small steps below": brSmall, "160 characters": brLimit, "Classes or values": brValues, "Swap while running": brSwap, "logging, looked at closely": brLogging, "Drawing and storing": brDraw, "Cut in the wrong place": brWrong, "Only one axis": brOne, "Versus Strategy": brVersus, "In short": brShort },
  'dp-composite': { "The whole team": cpWho, "One word for both": cpOne, "On the way back": cpBack, "Where does add() live?": cpAdd, "Walk through": cpWalk, "In two groups": cpTwice, "A circle": cpCircle, "Very deep": cpDeep, "The way up": cpUp, "Data instead of methods": cpData, "With a rule of its own": cpBox, "In the library": cpLibrary, "In a table": cpTable, "Whose child?": cpAsk, "In short": cpShort },
};
