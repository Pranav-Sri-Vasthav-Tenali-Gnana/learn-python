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

/* ---------- dp-decorator ---------- */
const deWishes = play(r => {
  cell(r, 'p', 'Person.send()', 500, 60, 170, 'acc2'); ['log', 'retry', 'encrypt'].forEach((t, i) => cell(r, 'w' + i, t, 320 + i * 180, 140, 120, 'hot')); r.beat('One method that works, and three wishes. Not for everybody the same.');
  ['—', 'L', 'R', 'E', 'LR', 'LE', 'RE', 'LRE'].forEach((t, i) => cell(r, 'c' + i, t, 150 + i * 100, 230, 84, i ? 'bad' : '')); r.beat('As subclasses: eight combinations. With a fourth wish sixteen.', null, BAD);
  cell(r, 's', 'Person(log=True, retry=3, encrypt=False)', 300, 330, 390, 'bad'); cell(r, 't', 'if … if … if … if …', 720, 330, 220, 'bad'); r.go('s', 't', '', 'bad'); r.beat('As switches: one class, in which everybody has to work.', null, BAD);
  r.tag('h', 'none of it has to do with a person: it happens around sending', 500, 420, 'hot'); r.beat('So it should lie around it, and not inside.');
});
const deShell = play(r => {
  box(r, 'L', 400, 200, 560, 280, GREY, 'Logged', ''); r.beat('A shell: it looks like a receiver …'); box(r, 'R', 420, 215, 400, 200, VIO, 'Retry', ''); r.beat('… and contains one, perhaps a shell again.'); inn(r, 'p', 'ada.send()', 440, 230, 170, 'good'); r.beat('In the middle is the one who does the work.');
  cell(r, 'c', 'send(text)', 840, 90, 130, 'acc2'); r.go('c', 'L_t', ''); r.go('c', 'p', ''); r.beat('The caller sees send(), whatever lies inside.'); ['Group', 'Sms', 'FakePerson'].forEach((t, i) => { r.set('p', { v: t + '.send()' }); cell(r, 'x' + i, t, 840, 180 + i * 60, 140, 'good'); }); r.beat('The same shells fit around everything that has send().');
  r.tag('t', '3 classes · all 8 combinations by nesting', 400, 420, 'good'); r.beat('And the combination is made where it is needed.');
});
const deWay = play(r => {
  box(r, 'A', 430, 180, 620, 270, GREY, 'A', ''); box(r, 'B', 430, 190, 420, 200, VIO, 'B', ''); inn(r, 'k', 'core', 430, 195, 110, 'good'); inn(r, 'a1', '1 before', 175, 130, 100, ''); inn(r, 'b1', '2 before', 290, 160, 100, ''); inn(r, 'b2', '4 after', 570, 230, 100, ''); inn(r, 'a2', '5 after', 690, 260, 96, ''); r.beat('Two shells around a core. The call comes from the left.');
  r.hot('a1', 'hot'); r.beat('The outermost is the first to do its part.'); r.hot('b1', 'hot'); r.beat('Then the next one.'); r.hot('k', 'hot'); r.beat('Then the core works.'); r.hot('b2', 'hot'); r.beat('Back out: the inner shell first.'); r.hot('a2', 'hot'); r.beat('The first in is the last out.');
  cell(r, 'x', 'no return', 300, 390, 130, 'bad'); cell(r, 'y', 'the caller gets None', 560, 390, 210, 'bad'); r.go('x', 'y', '', 'bad'); r.beat('The most frequent fault: the result gets stuck in a shell.', null, BAD); cell(r, 'i', 'instead: answers itself', 860, 390, 230, 'acc2'); r.beat('And a shell may also answer without calling inside.');
});
const deOrder = play(r => {
  cell(r, 'a', 'Logged( Retry( ada ) )', 240, 70, 240, 'acc2'); cell(r, 'b', 'Retry( Logged( ada ) )', 740, 70, 240, 'acc2'); r.beat('The same two shells, in a different order. Ada fails twice.');
  ['✗', '✗', '✓'].forEach((t, i) => { cell(r, 't' + i, t, 160 + i * 80, 150, 60, i < 2 ? 'bad' : 'good'); }); cell(r, 'l', 'sent: disk full', 240, 240, 200, 'good'); r.beat('The log lies outside: it sees one sending, and that succeeded.');
  ['✗', '✗', '✓'].forEach((t, i) => { cell(r, 'u' + i, t, 660 + i * 80, 150, 60, i < 2 ? 'bad' : 'good'); cell(r, 'm' + i, i < 2 ? 'failed: no answer' : 'sent: disk full', 740, 220 + i * 46, 200, i < 2 ? 'bad' : 'good', 38); r.go('u' + i, 'm' + i, ''); }); r.beat('The log lies inside: it sees every attempt.');
  cell(r, 'x', 'Timeout(Retry(x)): 5 s in all', 240, 410, 290, 'hot'); cell(r, 'y', 'Retry(Timeout(x)): 5 s each', 740, 410, 290, 'hot'); r.beat('Read it from outside as a sentence, and you know what it means.');
});
const deCost = play(r => {
  cell(r, 'u1', 'Ada', 90, 90, 90, 'good'); cell(r, 'u2', 'Bo', 90, 180, 90, 'hot'); cell(r, 'c', 'Cached', 330, 130, 130, ''); cell(r, 'a', 'Allowed?', 570, 130, 130, ''); cell(r, 'i', 'Invoices', 810, 130, 130, ''); r.edge('c', 'a', 'line'); r.edge('a', 'i', 'line'); r.beat('The cache lies outside, the permission check inside.');
  r.go('u1', 'c', 'no. 7'); r.go('c', 'a', ''); r.hot('a', 'good'); r.go('a', 'i', ''); r.set('c', { v: '7: known', s: 'good' }); r.beat('Ada may see invoice 7. The cache remembers it.'); r.hot('a', ''); r.go('u2', 'c', 'no. 7', 'bad'); r.go('c', 'u2', '', 'bad'); r.hot('u2', 'bad'); r.beat('Bo asks, and gets it. Nobody has asked whether Bo may.', null, BAD);
  r.cut('c', 'a'); r.cut('a', 'i'); r.set('c', { v: 'Allowed?', s: 'good' }); r.set('a', { v: 'Cached', s: '' }); r.edge('c', 'a', 'line'); r.edge('a', 'i', 'line'); r.go('u2', 'c', 'no. 7'); cell(r, 'x', '403', 330, 230, 90, 'hot'); r.go('c', 'x', ''); r.beat('The other way round every request is checked.');
  cell(r, 'k1', 'compress → encrypt', 300, 340, 220, 'good'); cell(r, 'k2', 'encrypt → compress', 300, 400, 220, 'bad'); r.tag('k3', 'small', 490, 340, 'good'); r.tag('k4', 'nothing saved: it looks like chance', 620, 400, 'bad'); r.beat('A second pair whose order decides.');
});
const deSign = play(r => {
  r.code(20, 40, 340, '@logged\n@retry\ndef fetch(url):\n    …'); cell(r, 'e', 'fetch = logged(retry(fetch))', 650, 80, 300, 'good'); r.go('code', 'e', ''); r.beat('The sign is a short form for a call.', 0); cell(r, 'o', 'logged( retry( fetch ) )', 650, 150, 260, 'acc2'); r.beat('Nearest to def lies innermost. So everything about order holds.', 1);
  const L = lanes(r, 'l', ['@', 'objects'], { x: 150, y: 270, dy: 65, T: 10, w: 780 }); L.put(0, 0, 2.5, 'file is read', 'hot'); r.beat('But it happens when the file is read, once and for all.'); L.put(1, 3.5, 6, 'main(): settings', 'good'); L.put(1, 6.5, 9.5, 'test: without shells', 'good'); r.beat('Objects are wrapped later, each one differently.'); cell(r, 's', 'safe_fetch = retry(fetch)', 500, 430, 260, 'good'); r.beat('Or call the decorator yourself. Then both exist side by side.');
});
const deProper = play(r => {
  r.code(20, 30, 480, 'def retry(times):\n    def deco(fn):\n        @functools.wraps(fn)\n        def wrapper(*args, **kw):\n            for n in range(times):\n                try: return fn(*args, **kw)\n                except ConnectionError: …\n        return wrapper\n    return deco'); r.beat('Three layers. Outermost: the arguments of the decorator.', 0); r.beat('The second gets the function, once.', 1); r.beat('The third runs at every call and takes whatever comes.', 3);
  obj(r, 'w', 'without wraps', [['__name__', 'wrapper', 'bad'], ['__doc__', 'None', 'bad']], 700, 60, 250, 'bad'); r.beat('Without wraps every function is called “wrapper”.', null, BAD); obj(r, 'g', 'with wraps', [['__name__', 'fetch'], ['__doc__', '"Get it."'], ['__wrapped__', '●']], 700, 190, 250, 'good'); r.beat('wraps copies the papers and keeps the original.', 2);
  cell(r, 'x', 'except Exception', 200, 400, 180, 'bad'); cell(r, 'y', 'repeats a typing error three times', 560, 400, 310, 'bad'); r.go('x', 'y', '', 'bad'); r.beat('And catch only what may be repeated.', 6, BAD);
});
const deAsync = play(r => {
  const L = lanes(r, 'l', ['timer', 'the work'], { x: 170, y: 80, dy: 70, T: 10, w: 780 }); cell(r, 'f', '@timed def rows(): … yield', 200, 260, 280, 'acc2'); r.beat('A function with yield, and a shell that measures time.'); L.put(0, 0, 1, '0 ms', 'bad'); r.beat('The call only creates the generator. The timer is finished.', null, BAD); L.put(1, 2, 9, 'for row in …: here is the work', ''); r.beat('The work comes later, when nobody is measuring.', null, BAD);
  cell(r, 'e', 'error here', 720, 260, 130, 'bad'); cell(r, 't', 'try: already left', 480, 260, 190, 'bad'); r.go('e', 't', '', 'bad'); r.beat('With retry it is worse: the error misses the try.', null, BAD);
  [['def + yield', 'yield from fn(…)'], ['async def', 'await fn(…)']].forEach(([a, b], i) => { cell(r, 'a' + i, a, 250, 340 + i * 55, 150, ''); cell(r, 'b' + i, b, 520, 340 + i * 55, 200, 'good'); r.go('a' + i, 'b' + i, ''); }); r.beat('So the wrapper has to be of the same sort as the function.'); r.tag('h', 'inspect.iscoroutinefunction(fn)', 800, 395, 'dim'); r.beat('Look when decorating, or refuse the wrong sort.');
});
const deSelf = play(r => {
  box(r, 'L', 430, 190, 560, 270, GREY, 'Logged', ''); box(r, 'P', 480, 205, 400, 190, GREEN, 'mailer (the core)', ''); inn(r, 'a', 'send_all()', 390, 180, 140, ''); inn(r, 's', 'send()', 580, 180, 110, ''); inn(r, 'ls', 'send() + log', 232, 260, 128, 'hot'); cell(r, 'c', 'client', 80, 110, 90, 'acc2'); cell(r, 'n', 'log: 0', 850, 90, 120, ''); r.beat('A shell notes every send().');
  r.go('c', 'ls', ''); r.go('ls', 's', ''); r.set('n', { v: 'log: 1', s: 'good' }); r.beat('A direct call passes through it: one line.'); r.go('c', 'a', ''); r.go('a', 's', 'self.send', 'bad'); r.set('n', { v: 'log: 1 (!)', s: 'bad' }); r.beat('send_all() calls self.send(). And self is the core: no line.', null, BAD);
  [['isinstance(shell, Person)', 'False'], ['shell == core', 'False']].forEach(([a, b], i) => { cell(r, 'x' + i, a, 250, 375 + i * 55, 250, ''); cell(r, 'y' + i, b, 470, 375 + i * 55, 90, 'bad'); }); r.beat('Type and equality do not see through the shell either.'); cell(r, 'm', 'wrap once, in main()', 760, 400, 220, 'good'); r.beat('So wrap in one place, and give out only the wrapped one.');
});
const deMuch = play(r => {
  obj(r, 's', 'Logged', [['send', 'logs', 'good'], ['29 others', 'passed on', 'dim']], 190, 70, 200, ''); cell(r, 'g', '__getattr__', 430, 110, 140, 'hot'); obj(r, 'k', 'core', [['name', '"Ada"'], ['30 methods', '●']], 720, 70, 200, 'good'); r.edge('s', 'g', 'line>'); r.edge('g', 'k', 'line>'); r.beat('One method changes, 29 are only passed on.');
  cell(r, 'w', 'shell.name = "Zoe"', 190, 230, 200, 'bad'); r.set('s', { rows: [['send', 'logs', 'good'], ['29 others', 'passed on', 'dim'], ['name', '"Zoe"', 'bad']] }); r.beat('Setting does not go through: it lands on the shell.', null, BAD);
  [0, 1, 2, 3, 4, 5, 6].forEach(i => cell(r, 'd' + i, ['time', 'log', 'auth', 'cache', 'retry', 'limit', 'zip'][i], 120 + i * 90, 320, 80, 'hot')); r.beat('Seven shells: seven levels more in every traceback.'); cell(r, 'f', 'def handle(req): 7 lines', 820, 320, 240, 'good'); r.beat('If the order is always the same, a plain function is easier.');
  r.tag('t', 'shells pay if the combinations really differ', 500, 410, 'hot'); r.beat('Or if you may not touch the core.');
});
const deMemory = play(r => {
  const B = bars(r, 'b', [['day 1', 40, '10 MB', ''], ['day 10', 120, '400 MB', 'hot'], ['day 30', 230, '4 GB', 'bad']], 310, { x: 100, step: 110, w: 80 }); cell(r, 'c', '@cache def price(customer)', 600, 70, 260, 'acc2'); B.put(0); r.beat('A memory without a limit.'); B.put(1); B.put(2); r.beat('With keys from outside it grows for ever.', null, BAD);
  cell(r, 'm', '@cache def total(self)', 600, 150, 260, 'acc2'); obj(r, 'k', 'the cache', [['(order 1)', '…'], ['(order 2)', '…'], ['(order 3)', '…']], 600, 235, 220, 'bad'); r.beat('Above a method, self is in the key: no order is ever cleared away.', null, BAD);
  cell(r, 'p', 'cached_property', 860, 250, 180, 'good'); r.beat('The better place for it: in the object itself.'); cell(r, 'l', 'names() → ["Ada"]', 300, 400, 200, ''); cell(r, 'a', '.append("oops")', 540, 400, 180, 'bad'); cell(r, 'e', 'all get ["Ada", "oops"]', 820, 400, 240, 'bad'); r.go('l', 'a', '', 'bad'); r.go('a', 'e', '', 'bad'); r.beat('And the result is shared. Whoever changes it, changes it for all.', null, BAD);
});
const deOpen = play(r => {
  box(r, 'T', 330, 170, 560, 270, AMB, 'TextIOWrapper', ''); box(r, 'B', 350, 185, 400, 190, VIO, 'BufferedReader', ''); inn(r, 'f', 'FileIO', 370, 195, 150, 'good'); r.beat('open("a.txt") returns three objects inside each other.'); cell(r, 'd', 'disk', 800, 195, 100, ''); r.go('d', 'f', 'bytes'); r.beat('Innermost: bytes from the operating system.'); r.go('f', 'B_t', '8 KB'); r.beat('The buffer fetches a lot at once, so that small reads are cheap.'); r.go('B_t', 'T_t', 'str'); r.beat('Outermost: text from bytes.');
  cell(r, 'u', 'upload library: read(n)', 220, 390, 240, 'acc2'); cell(r, 'p', 'Progress.read()', 520, 390, 180, 'hot'); cell(r, 'x', 'file', 780, 390, 110, 'good'); r.edge('u', 'p', 'line>'); r.edge('p', 'x', 'line>'); r.beat('Your own shell with one method: it counts what passes.'); r.go('x', 'p', ''); r.go('p', 'u', ''); r.set('p', { v: 'Progress: 40 %' }); r.beat('The library has never heard of progress bars.');
});
const deMiddle = play(r => {
  ['request', 'time', 'errors', 'login', 'app'].forEach((t, i) => { cell(r, 'm' + i, t, 110 + i * 190, 130, 120, ['acc2', 'hot', 'hot', 'hot', 'good'][i]); if (i) r.edge('m' + (i - 1), 'm' + i, 'line'); }); r.beat('Each layer gets an application and is one itself.');
  [0, 1, 2, 3].forEach(i => r.go('m' + i, 'm' + (i + 1), '')); r.beat('A request runs inwards …'); [4, 3, 2, 1].forEach(i => r.go('m' + i, 'm' + (i - 1), '')); r.beat('… and the response back out.'); [0, 1, 2].forEach(i => r.go('m' + i, 'm' + (i + 1), '')); cell(r, 'n', '401', 680, 220, 90, 'bad'); r.go('m3', 'n', '', 'bad'); r.set('m4', { s: 'dim' }); r.beat('Not logged in: this layer answers itself. The app is not asked.');
  r.set('m4', { v: 'app: crash', s: 'bad' }); r.go('m4', 'm3', '', 'bad'); r.go('m3', 'm2', '', 'bad'); cell(r, 'e', '500 page', 490, 220, 120, 'hot'); r.go('m2', 'e', ''); r.beat('An error is caught only by what lies outside of it.', null, BAD);
  cell(r, 'd', 'Django: first in the list = outermost', 260, 350, 330, ''); cell(r, 's', 'Starlette: added last = outermost', 740, 350, 320, ''); r.beat('The two frameworks count from different ends.');
});
const deSkin = play(r => {
  choose(r, [['same interface, one ability added?', 'Decorator', 'The skin: added around it, handed in, stackable.'], ['same interface, whether and when?', 'Proxy', 'The door: it decides about the access.'], ['the core calls the rule itself?', 'Strategy', 'The guts: the core knows about it.'], ['many inside instead of one?', 'Composite', 'Pass on and combine.'], ['fixed when writing?', 'subclass', 'Then self is the whole object, self-calls included.']], 'First the sentence, three boxes, and then the differences.', 'And name the disadvantages before they ask for them.', { w: 340, aw: 150 });
});
const deShort = play(r => {
  box(r, 'L', 330, 150, 480, 230, GREY, 'Logged', ''); box(r, 'R', 350, 165, 340, 160, VIO, 'Retry', ''); inn(r, 'p', 'ada', 370, 180, 110, 'good'); r.beat('One ability per shell, and the order is a statement.');
  ['choose a kind', 'build a channel', 'three shells', 'resolve the group', 'collect errors'].forEach((t, i) => cell(r, 's' + i, t, 780, 60 + i * 52, 200, 'hot')); r.beat('And to send one warning you now need all of this.', null, BAD); cell(r, 'n', 'new colleague', 200, 380, 160, 'acc2'); r.go('n', 's4', '', 'bad'); r.beat('All the parts are good. Together they are too much.', null, BAD);
  cell(r, 'd', 'warn("ops", "disk full")', 500, 380, 250, 'good'); r.go('n', 'd', ''); r.beat('What is missing is a door for the normal case.');
});

/* ---------- dp-facade ---------- */
const faEleven = play(r => {
  ['Sms', 'Mail', 'Fallback', 'Retry', 'Logged', 'groups'].forEach((t, i) => cell(r, 'p' + i, t, 800, 50 + i * 55, 130, 'good')); r.beat('Five classes and a table. Every part is good.'); cell(r, 'u', 'storage team: “disk full”', 200, 185, 240, 'acc2'); [0, 1, 2, 3, 4, 5].forEach(i => r.edge('u', 'p' + i, 'line')); r.beat('But whoever wants to say one sentence must know all of them.');
  [0, 1, 2, 3, 4, 5, 6].forEach(i => cell(r, 'f' + i, '11 lines', 110 + i * 130, 400, 110, '')); r.beat('So the recipe is copied. Seven places by now.'); r.set('f3', { v: 'no Retry', s: 'bad' }); r.set('f5', { v: 'wrong order', s: 'bad' }); r.beat('In two of them it is wrong, and nobody notices.', null, BAD); r.hot('p0', 'bad'); [0, 1, 2, 3, 4, 5, 6].forEach(i => r.hot('f' + i, 'bad')); r.beat('And if Sms changes, all seven change.', null, BAD);
});
const faDoor = play(r => {
  ['storage', 'web', 'night job', 'billing'].forEach((t, i) => cell(r, 'c' + i, t, 120, 70 + i * 80, 120, 'acc2')); cell(r, 'd', 'warn("ops", "disk full")', 430, 190, 250, 'hot'); [0, 1, 2, 3].forEach(i => r.edge('c' + i, 'd', 'line>')); r.beat('One call, in the words of the one who calls.'); ['groups', 'Logged', 'Retry', 'Fallback', 'Sms', 'Mail'].forEach((t, i) => { cell(r, 'p' + i, t, 760 + (i % 2) * 130, 90 + Math.floor(i / 2) * 90, 115, 'good'); }); [0, 2, 4].forEach(i => r.edge('d', 'p' + i, 'line>')); r.beat('The door knows the parts and their order, once.');
  r.go('d', 'p0', ''); r.go('p0', 'p1', ''); r.go('p2', 'p3', ''); r.go('p3', 'p4', ''); r.beat('Behind it the eleven lines do their work.'); r.set('p4', { v: 'queue', s: 'acc2' }); r.beat('You can rebuild the inside. On the left nobody notices.'); r.tag('t', 'the parts know nothing of the door', 760, 400, 'dim'); r.beat('The arrows go in one direction only.');
});
const faWall = play(r => {
  cell(r, 'a', 'nine of ten', 130, 100, 130, 'acc2'); cell(r, 'd', 'warn()', 430, 100, 130, 'hot'); cell(r, 'p', 'Retry · Mail · Secret …', 780, 170, 240, 'good'); r.edge('a', 'd', 'line>'); r.edge('d', 'p', 'line>'); r.beat('The frequent case goes through the door.'); cell(r, 'b', 'auditors', 130, 240, 130, 'acc2'); r.edge('b', 'p', 'ok>', 'take the parts'); r.beat('The rare one goes past it, and that is all right.');
  cell(r, 'x', 'warn(…, encrypt=True, no_sms=True, …)', 430, 320, 360, 'bad'); r.beat('The mistake: pulling each special case into the door.', null, BAD); ['run()', 'Popen', 'posix_spawn'].forEach((t, i) => { cell(r, 's' + i, t, 250 + i * 250, 410, 150, ['hot', 'good', ''][i]); if (i) r.edge('s' + (i - 1), 's' + i, 'line>'); }); r.beat('Good libraries have several floors, and each can be used.');
});
const faAsk = play(r => {
  [['who shall get it?', 'the caller knows', 'good'], ['what is the text?', 'the caller knows', 'good'], ['how many attempts?', 'would guess', 'bad'], ['which provider?', 'would guess', 'bad']].forEach(([a, b, s], i) => { const y = 70 + i * 60; cell(r, 'a' + i, a, 210, y, 210, ''); cell(r, 'b' + i, b, 480, y, 170, s); r.go('a' + i, 'b' + i, '', s === 'bad' ? 'bad' : undefined); if (i === 1) r.beat('Two things only the caller can know.'); }); r.beat('Two they can only guess. These get a default inside.', null, BAD);
  cell(r, 'd', 'warn(to, text)', 800, 100, 170, 'hot'); r.beat('So the signature has two parameters.'); cell(r, 'g', 'urgent=False, log=False, dry=True …', 760, 190, 320, 'bad'); r.beat('After two years there are fourteen.', null, BAD); cell(r, 'e', 'warn()', 690, 340, 130, 'good'); cell(r, 'f', 'remind()', 850, 340, 130, 'good'); r.go('g', 'e', ''); r.go('g', 'f', ''); r.beat('A flag that changes the meaning is a second function.');
});
const faPackage = play(r => {
  cell(r, 'u', 'from notify import warn', 170, 190, 230, 'acc2'); box(r, 'B', 660, 200, 500, 300, GREY, 'notify/', ''); inn(r, 'i', '__init__.py: warn, remind', 530, 140, 220, 'hot'); ['_api', '_channels', '_shells', '_groups'].forEach((t, k) => inn(r, 'm' + k, t, 800, 110 + k * 60, 130, 'good')); r.beat('The package is the house, and __init__.py is the door.'); r.go('u', 'i', ''); r.go('i', 'm0', ''); r.beat('Outside one sees two names.');
  r.set('m1', { v: '_ways', s: 'acc2' }); r.set('m2', { v: '_wrap', s: 'acc2' }); r.beat('Inside you may rename and split files. The names at the door stay.'); cell(r, 'h', 'import pandas', 530, 260, 170, 'bad'); r.beat('But what the door loads, everybody loads at every start.', null, BAD); r.go('m3', 'm1', ''); r.tag('t', 'inside: from ._ways import Sms, never through the front door', 660, 410, 'dim'); r.beat('And inside they import each other directly.');
});
const faParts = play(r => {
  cell(r, 'm', 'main()', 120, 90, 110, 'acc2'); cell(r, 'n', 'Notifier(channel, groups)', 430, 90, 250, 'good'); r.go('m', 'n', 'real parts'); cell(r, 't', 'test', 120, 180, 110, 'acc2'); r.go('t', 'n', 'fakes'); r.beat('The class gets its parts handed in. So a test is easy.'); cell(r, 'f', 'warn = default.warn', 800, 90, 210, 'hot'); r.edge('f', 'n', 'line>'); r.beat('For small scripts there is a function beside it, one line long.');
  obj(r, 'h', 'hidden Random object', [['seed', '1'], ['next', '0.134']], 430, 250, 250, ''); cell(r, 'a', 'random.random()', 800, 260, 180, ''); cell(r, 'b', 'random.choice()', 800, 320, 180, ''); r.edge('a', 'h', 'line>'); r.edge('b', 'h', 'line>'); r.beat('The module random does it like this.'); cell(r, 's', 'random.seed(1)', 120, 290, 170, 'bad'); r.go('s', 'h', '', 'bad'); r.set('h', { s: 'bad' }); r.beat('But everybody shares its state: a singleton after all.', null, BAD); cell(r, 'o', 'random.Random(1)', 430, 400, 190, 'good'); r.beat('For everything serious create your own.');
});
const faMiddle = play(r => {
  ['reserve', 'charge', 'book', 'mail'].forEach((t, i) => { cell(r, 's' + i, t, 160 + i * 220, 90, 130, ''); if (i) r.edge('s' + (i - 1), 's' + i, 'line>'); }); r.beat('Four steps behind one call.'); r.hot('s0', 'good'); cell(r, 'u0', 'release', 160, 200, 130, 'hot'); r.beat('The goods are reserved. The counter-step is noted.'); r.hot('s1', 'good'); cell(r, 'u1', 'refund', 380, 200, 130, 'hot'); r.beat('The card is charged. Again the counter-step is noted.');
  r.hot('s2', 'bad'); r.beat('The parcel service refuses. Two steps have already happened.', null, BAD); r.go('s2', 'u1', ''); r.set('u1', { s: 'good' }); r.beat('So back: the last one first. The money returns …'); r.go('u1', 'u0', ''); r.set('u0', { s: 'good' }); r.beat('… then the goods.'); cell(r, 'e', 'OrderFailed', 700, 200, 150, 'hot'); cell(r, 'x', 'with ExitStack() as undo: undo.callback(…)', 430, 330, 400, 'acc2'); r.beat('Only the door knows what has already happened.');
});
const faBack = play(r => {
  ['check', 'reserve', 'charge', 'book', 'mail'].forEach((t, i) => { cell(r, 's' + i, t, 130 + i * 185, 90, 130, ['good', 'good', 'hot', 'hot', 'bad'][i]); if (i) r.edge('s' + (i - 1), 's' + i, 'line>'); }); ['changes nothing', 'easy back', 'refund', 'cancel', 'no way back'].forEach((t, i) => r.tag('t' + i, t, 130 + i * 185, 145, ['good', 'good', 'hot', 'hot', 'bad'][i])); r.beat('The order is no accident: what cannot be undone comes last.');
  cell(r, 'm', 'mail fails', 870, 230, 130, 'bad'); cell(r, 'l', 'later: mail', 640, 230, 150, 'good'); r.go('m', 'l', ''); r.beat('If only the mail fails, the order is valid. Try again later.'); cell(r, 'c', 'power cut', 590, 320, 130, 'bad'); r.go('c', 's3', '', 'bad'); r.beat('And if the computer dies here? No except will run.', null, BAD); cell(r, 'd', 'database: “order 7: charging”', 270, 320, 280, 'hot'); cell(r, 'w', 'second process', 270, 410, 170, 'good'); r.go('w', 'd', 'looks for stuck ones'); r.beat('Only what was written down before helps then.');
});
const faOut = play(r => {
  cell(r, 'c', 'storage team', 130, 110, 140, 'acc2'); cell(r, 'd', 'warn()', 430, 110, 120, 'hot'); cell(r, 's', 'SMS library', 740, 110, 150, ''); r.edge('c', 'd', 'line>'); r.edge('d', 's', 'line>'); r.go('s', 'd', ''); cell(r, 'x', 'response.status_code', 430, 200, 210, 'bad'); r.go('d', 'x', '', 'bad'); r.go('x', 'c', '', 'bad'); r.beat('The door returns the object of the library.', null, BAD); cell(r, 'e', 'except SmsLibError', 130, 290, 200, 'bad'); r.edge('e', 's', 'bad>', 'import', 1.2); r.beat('And its errors. So the callers depend on it after all.', null, BAD);
  r.cut('e', 's'); r.set('x', { v: 'Report(sent=4, failed=["Bo"])', s: 'good', w: 270 }); r.set('e', { v: 'except NobodyReached', s: 'good' }); r.beat('Your own small type, your own error.'); [0, 1, 2, 3, 4].forEach(i => cell(r, 'p' + i, ['Ada', 'Bo', 'Cem', 'Dee', 'Eli'][i], 590 + i * 82, 300, 74, i === 1 ? 'bad' : 'good')); r.tag('t', '4 of 5: a result · 0 of 5: an exception', 750, 360, 'hot'); r.beat('And decide what counts as an error. Write it in the docstring.');
});
const faGod = play(r => {
  box(r, 'G', 250, 190, 380, 280, RED, 'ShopManager', ''); ['order', 'refund', 'report', 'newsletter', 'import', 'login', 'export', 'stock', '… 60'].forEach((t, i) => inn(r, 'm' + i, t, 130 + (i % 3) * 120, 130 + Math.floor(i / 3) * 65, 108, i ? 'bad' : 'good')); [1, 2, 3, 4, 5, 6, 7, 8].forEach(i => r.set('m' + i, { s: 'dim' })); r.beat('It began with one method, and it was a success.'); [1, 2, 3, 4, 5, 6, 7, 8].forEach(i => r.set('m' + i, { s: 'bad' })); r.beat('Three years later: 60 methods, 18 parts. Each test builds all of them.', null, BAD);
  [['Checkout', 'stock · payments · parcels'], ['Refunds', 'payments · mail'], ['Reports', 'database']].forEach(([a, b], i) => { cell(r, 'a' + i, a, 570, 90 + i * 80, 130, 'good'); cell(r, 'b' + i, b, 810, 90 + i * 80, 240, ''); r.edge('a' + i, 'b' + i, 'line>'); }); r.beat('Cut by wishes. Each door gets only the parts it needs.'); cell(r, 'r', 'if total > 50: delivery = 0', 300, 410, 270, 'bad'); cell(r, 'o', 'Order', 700, 410, 120, 'good'); r.go('r', 'o', ''); r.beat('Rules belong into the objects behind it. The door only conducts.');
});
const faSide = play(r => {
  cell(r, 'w', 'web', 120, 100, 100, 'acc2'); cell(r, 'd', 'place_order()', 370, 100, 170, 'hot'); cell(r, 's', 'stock', 680, 70, 120, 'good'); cell(r, 'p', 'payments', 680, 170, 120, 'good'); r.edge('w', 'd', 'line>'); r.edge('d', 's', 'line>'); r.edge('d', 'p', 'line>'); r.tag('t', 'no charge without a reservation', 370, 50, 'good'); r.beat('This door does more than make things easy: it guarantees something.');
  cell(r, 'j', 'import job', 120, 250, 130, 'acc2'); r.edge('j', 'p', 'bad>', 'charge()'); r.hot('p', 'bad'); r.beat('The import job goes past it. Now the rule holds only sometimes.', null, BAD); r.cut('j', 'p'); r.hot('p', 'good'); r.edge('j', 'd', 'ok>'); r.beat('If a door protects something, it has to be the only one.'); cell(r, 'c', 'test: who imports shop._payments?', 300, 360, 310, ''); cell(r, 'n', 'jobs/night.py:2', 690, 360, 180, 'bad'); r.go('c', 'n', '', 'bad'); r.beat('Python cannot forbid it, but a small test can find it.');
});
const faFloors = play(r => {
  [['subprocess.run', 'Popen'], ['json.dumps', 'JSONEncoder'], ['textwrap.fill', 'TextWrapper'], ['asyncio.run', 'Runner, loop'], ['requests.get', 'Session']].forEach(([a, b], i) => { cell(r, 'a' + i, a, 110 + i * 195, 80, 170, 'hot'); cell(r, 'b' + i, b, 110 + i * 195, 170, 150, 'good'); r.edge('a' + i, 'b' + i, 'line>'); }); r.tag('t', 'a function above · a class below', 500, 30, 'dim'); r.beat('Five doors, and below each of them the floor for more.');
  cell(r, 'l', 'get() × 100', 200, 290, 150, ''); cell(r, 'h', '100 handshakes', 500, 290, 180, 'bad'); r.go('l', 'h', '', 'bad'); r.beat('Each get() opens a session and throws it away.', null, BAD); cell(r, 'l2', 'session.get() × 100', 200, 360, 210, ''); cell(r, 'h2', '1 handshake', 500, 360, 180, 'good'); r.go('l2', 'h2', ''); r.beat('One floor lower the connection is kept.'); cell(r, 'z', 'read_csv: "01234" → 1234', 790, 325, 260, 'hot'); r.beat('So know what the door hides, above all when it guesses.');
});
const faService = play(r => {
  [['web route', 'request → JSON'], ['command line', 'arguments → text'], ['night job', 'rows → log']].forEach(([a, b], i) => { cell(r, 'a' + i, a, 150, 80 + i * 90, 150, 'acc2'); r.tag('t' + i, b, 150, 118 + i * 90, 'dim'); }); cell(r, 'p', 'place_order(…)', 480, 170, 180, 'hot'); [0, 1, 2].forEach(i => r.edge('a' + i, 'p', 'line>')); r.beat('Three entrances want the same thing. So it stands in one place.'); cell(r, 'o', 'Order · Stock · Payments', 810, 170, 240, 'good'); r.edge('p', 'o', 'line>'); r.beat('Behind it are the objects with the rules.');
  cell(r, 'x', 'transaction · permission · log', 480, 260, 280, ''); r.beat('What holds per wish belongs here.'); cell(r, 'y', 'request, HTTPException', 480, 330, 230, 'bad'); r.beat('What belongs to the web has no business here.', null, BAD); cell(r, 'z', '>>> place_order("book", 2)', 480, 415, 270, 'good'); r.beat('The test: does it work in the prompt, without a server?');
});
const faEdges = play(r => {
  choose(r, [['an interface that is there already?', 'Adapter', 'Adapter fulfils it. Facade invents a new one.'], ['the parts know the one in the middle?', 'Mediator', 'They talk through it, in both directions.'], ['the same interface as one object?', 'Proxy', 'One object, and a decision about access.'], ['new, simpler, for many parts?', 'Facade', 'One direction, and the parts do not know it.'], ['only passes its arguments on?', 'leave it out', 'If it saves no knowledge, it is no door.']], 'The pattern is simple, so they ask about the edges.', 'And name its danger yourself: it grows.', { w: 340, aw: 150 });
});
const faShort = play(r => {
  cell(r, 'c', 'seven places', 140, 90, 140, 'acc2'); cell(r, 'd', 'warn()', 400, 90, 120, 'hot'); cell(r, 'p', 'the recipe, once', 680, 90, 190, 'good'); r.edge('c', 'd', 'line>'); r.edge('d', 'p', 'line>'); r.beat('Knowledge has moved from the callers behind the door.');
  cell(r, 'm', '“a receipt for all”', 180, 190, 200, 'acc2'); [0, 1, 2, 3, 4].forEach(i => obj(r, 'o' + i, 'message', [['to', ['Ada', 'Bo', 'Cem', 'Dee', '…'][i], 'good'], ['template', '2 KB'], ['logo', '2 KB']], 130 + i * 185, 300, 165, '')); r.beat('A million messages in memory, each complete.'); [0, 1, 2, 3, 4].forEach(i => r.set('o' + i, { rows: [['to', ['Ada', 'Bo', 'Cem', 'Dee', '…'][i], 'good'], ['template', '2 KB', 'bad'], ['logo', '2 KB', 'bad']] })); r.tag('t', '4 KB × 1,000,000 = 4 GB', 560, 190, 'bad'); r.beat('The same four kilobytes, a million times.', null, BAD); r.tag('u', 'how much of an object belongs to it alone?', 500, 455, 'hot'); r.beat('That is the question of the next pattern.');
});

/* ---------- dp-flyweight ---------- */
const fwGiga = play(r => {
  obj(r, 'm0', 'Message 1', [['to', 'Ada', 'good'], ['total', '12', 'good'], ['template', '2 KB'], ['logo', '2 KB']], 150, 70, 180, 'acc2'); r.beat('One message: a receiver, a sum, a template, a logo.'); [1, 2, 3].forEach(i => obj(r, 'm' + i, 'Message ' + (i + 1), [['to', ['', 'Bo', 'Cem', 'Dee'][i], 'good'], ['total', ['', '8', '30', '5'][i], 'good'], ['template', '2 KB'], ['logo', '2 KB']], 150 + i * 220, 70, 180, 'acc2')); r.beat('The next ones. The upper two lines differ each time.');
  [0, 1, 2, 3].forEach(i => r.set('m' + i, { rows: [['to', ['Ada', 'Bo', 'Cem', 'Dee'][i], 'good'], ['total', ['12', '8', '30', '5'][i], 'good'], ['template', '2 KB', 'bad'], ['logo', '2 KB', 'bad']] })); r.beat('The lower two are the same each time, and loaded each time.', null, BAD);
  const B = bars(r, 'b', [['server', 70, '2 GB', ''], ['needed', 140, '4 GB', 'bad']], 440, { x: 400, step: 160, w: 90 }); B.put(0); B.put(1); r.beat('A million of them: 4 GB. It is the number that makes it a fault.', null, BAD);
});
const fwWhose = play(r => {
  [['to', 'own'], ['total', 'own'], ['template', 'shared'], ['logo', 'shared'], ['footer', 'shared']].forEach(([a, b], i) => { const y = 70 + i * 58; cell(r, 'f' + i, a, 150, y, 120, ''); cell(r, 'w' + i, b, 340, y, 110, i < 2 ? 'good' : 'hot'); r.go('f' + i, 'w' + i, ''); if (i === 1) r.beat('Ask each field: does it belong to this one alone?'); }); r.beat('Or is it the same for many?');
  [0, 1, 2].forEach(i => obj(r, 'm' + i, 'Message', [['to', ['Ada', 'Bo', 'Cem'][i], 'good'], ['design', '●']], 560, 70 + i * 110, 150, 'acc2')); obj(r, 'd', 'Design “receipt”', [['template', '2 KB'], ['logo', '2 KB'], ['footer', '…']], 840, 150, 200, 'hot'); [0, 1, 2].forEach(i => r.edge('m' + i, 'd', 'line>')); r.beat('Two things from one. The small one points to the heavy one.'); r.tag('t', '8 bytes instead of 4 KB', 700, 420, 'good'); r.beat('A million references, and five designs.');
});
const fwHand = play(r => {
  cell(r, 'c', 'design("receipt")', 160, 100, 190, 'acc2'); obj(r, 'p', 'pool', [['—', ' ']], 470, 70, 190, ''); r.go('c', 'p', '?'); cell(r, 'n', 'Design(load(…))', 790, 100, 190, 'hot'); r.go('p', 'n', 'not there'); r.set('p', { rows: [['receipt', '●', 'good']] }); r.beat('The first request creates it and notes it.'); r.go('c', 'p', '?'); r.go('p', 'c', ''); r.hot('n', 'dim'); r.beat('The second finds it. Nothing is loaded.');
  const B = bars(r, 'b', [['asked', 150, '1,000,000', ''], ['loaded', 6, '5', 'good']], 420, { x: 400, step: 170, w: 100 }); B.put(0); B.put(1); r.beat('A million requests, five loads. @cache does just this.'); cell(r, 's', 'Design(load(…)) by hand', 800, 300, 250, 'bad'); r.beat('The side door: it works, and the memory grows again. No test fails.', null, BAD);
});
const fwWeight = play(r => {
  [['int', 28], ['"ok"', 43], ['[]', 56], ['object', 48]].forEach(([t, n], i) => { cell(r, 'a' + i, t, 130 + i * 120, 80, 100, ''); cell(r, 'b' + i, n + ' bytes', 130 + i * 120, 140, 105, 'hot'); }); r.beat('The packaging weighs more than the content.'); cell(r, 'm', 'Message', 700, 80, 120, 'acc2'); cell(r, 't', 'template 4 KB', 880, 160, 160, 'hot'); r.edge('m', 't', 'line>'); cell(r, 'g', 'getsizeof: 56', 700, 230, 150, 'bad'); r.go('m', 'g', '', 'bad'); r.beat('getsizeof sees only the object itself, not what hangs on it.', null, BAD);
  ['start()', 'build 10,000', 'traced memory', '÷ 10,000', '× expected'].forEach((t, i) => { cell(r, 's' + i, t, 120 + i * 190, 340, 150, 'good'); if (i) r.edge('s' + (i - 1), 's' + i, 'line>'); }); r.beat('So measure the whole with tracemalloc, and extrapolate.'); r.tag('h', 'under 100,000 objects: nearly always no problem', 500, 420, 'hot'); r.beat('And then the right step is to go home.');
});
const fwPaint = play(r => {
  obj(r, 'd', 'shared Design', [['colour', 'blue']], 500, 70, 190, 'hot'); ['Ada', 'Bo', 'Cem', 'Dee', '… 1,000,000'].forEach((t, i) => { cell(r, 'm' + i, t, 130 + i * 185, 230, 140, ''); r.edge('m' + i, 'd', 'line'); }); r.beat('They all point to the same one.'); cell(r, 'x', 'msg.design.colour = "red"', 190, 330, 260, 'bad'); r.go('x', 'm0', '', 'bad'); r.set('d', { rows: [['colour', 'red', 'bad']] }); [0, 1, 2, 3, 4].forEach(i => r.hot('m' + i, 'bad')); r.beat('Only Ada was meant. A million receipts are red.', null, BAD);
  r.set('d', { rows: [['colour', 'blue', 'good']], s: 'good' }); [0, 1, 2, 3, 4].forEach(i => r.hot('m' + i, '')); cell(r, 'e', 'FrozenInstanceError', 510, 330, 210, 'hot'); r.go('x', 'e', ''); r.beat('Frozen: the error comes in the very line that paints.'); obj(r, 'd2', 'another Design', [['colour', 'red']], 190, 70, 180, 'good'); r.cut('m0', 'd'); r.edge('m0', 'd2', 'ok>'); r.beat('Ada gets another one. Her reference changes, not the shared object.');
  cell(r, 'l', 'tags: [ ]', 720, 330, 110, 'bad'); cell(r, 't', 'tags: ( )', 870, 330, 110, 'good'); r.go('l', 't', ''); r.beat('And inside tuples, since frozen does not reach into a list.');
});
const fwKey = play(r => {
  [['too little', '(kind)', 'Ada wants red and gets blue', 'bad', 'If something is missing in the key, you get the wrong object.'], ['too much', '(kind, colour, order_no)', 'a new object each time', 'bad', 'If something superfluous is in it, nothing is shared any more.'], ['just right', '(kind, colour)', 'one per variant', 'good', 'All that makes a difference, and nothing else.']].forEach(([a, b, c, s, t], i) => { const y = 70 + i * 65; cell(r, 'a' + i, a, 120, y, 130, ''); cell(r, 'b' + i, b, 380, y, 260, 'acc2'); cell(r, 'c' + i, c, 750, y, 280, s); r.go('a' + i, 'b' + i, ''); r.go('b' + i, 'c' + i, '', s === 'bad' ? 'bad' : undefined); r.beat(t, null, s === 'bad' ? BAD : undefined); });
  ['True', '1', '1.0'].forEach((t, i) => cell(r, 'n' + i, t, 130 + i * 100, 300, 80, 'hot')); cell(r, 'k', 'one key', 600, 300, 120, 'bad'); [0, 1, 2].forEach(i => r.go('n' + i, 'k', '', 'bad')); r.beat('In Python these three are equal, so they are one key.', null, BAD); cell(r, 'u', '"Receipt"', 150, 390, 120, 'hot'); cell(r, 'l', '.lower()', 380, 390, 120, 'good'); cell(r, 'q', '"receipt"', 600, 390, 120, 'good'); r.go('u', 'l', ''); r.go('l', 'q', ''); r.beat('So bring the key into a fixed form, before the cache sees it.');
});
const fwPool = play(r => {
  const B = bars(r, 'b', [['5 kinds', 12, '5', 'good'], ['customers', 220, '400,000', 'bad']], 310, { x: 120, step: 130, w: 90 }); B.put(0); r.beat('Five designs: a dict that never forgets is fine.'); B.put(1); r.beat('One per customer: now the saving eats up the memory.', null, BAD);
  cell(r, 'l', 'lru_cache(maxsize=1000)', 500, 70, 240, 'hot'); cell(r, 'l2', 'may make a second one', 830, 70, 220, ''); r.go('l', 'l2', ''); r.beat('A limit. But it also throws out what is still in use.'); obj(r, 'w', 'WeakValueDictionary', [['ada', '●', 'good'], ['bo', '●', 'good']], 500, 150, 240, 'acc2'); cell(r, 'm1', 'message', 830, 160, 120, 'good'); cell(r, 'm2', 'message', 830, 230, 120, 'good'); r.edge('m1', 'w', 'line'); r.edge('m2', 'w', 'line'); r.beat('A weak pool: it keeps only what somebody else holds.'); r.del('m2'); r.set('w', { rows: [['ada', '●', 'good']] }); r.beat('The last message is gone, and so is the entry.');
  r.tag('t', 'not for str, int, tuple · with slots: weakref_slot=True', 600, 380, 'dim'); r.beat('Two details that one runs into.');
});
const fwPython = play(r => {
  r.arr('n', ['−5', '…', '0', '…', '256', '…', '1024', '1025'], 130, 90, { w: 90, idx: false, s: 'good' }); [5, 6, 7].forEach(i => r.set('n' + i, { s: '' })); r.beat('Up to 256 every integer exists once.'); [5, 6].forEach(i => r.set('n' + i, { s: 'hot' })); r.tag('v', 'Python 3.15', 670, 145, 'hot'); r.beat('Python 3.15 has raised the limit. It is its own business.');
  cell(r, 'a', 'if order_id is 1000', 250, 220, 220, 'bad'); cell(r, 'b', '3.14: False', 540, 220, 150, ''); cell(r, 'c', '3.15: True', 740, 220, 150, ''); r.go('a', 'b', ''); r.go('b', 'c', ''); r.beat('Whoever compares with is gets a different answer now.', null, BAD); cell(r, 'd', 'if order_id == 1000', 250, 300, 220, 'good'); r.beat('Values are compared with ==, always.'); ['None', 'True', 'Color.RED', '()', 'names in code'].forEach((t, i) => cell(r, 'e' + i, t, 150 + i * 170, 400, 145, '')); r.beat('Other things that exist once. is belongs to those of them that promise it.');
});
const fwIntern = play(r => {
  [0, 1, 2, 3].forEach(i => { cell(r, 'l' + i, 'line ' + (i + 1), 110, 70 + i * 60, 100, ''); cell(r, 's' + i, '"ERROR"', 280, 70 + i * 60, 110, 'bad'); r.edge('l' + i, 's' + i, 'line>'); }); r.beat('Each line that is read makes its own text.', null, BAD); cell(r, 'i', 'sys.intern(level)', 530, 160, 190, 'hot'); cell(r, 'o', '"ERROR"', 800, 160, 120, 'good'); r.go('i', 'o', ''); [0, 1, 2, 3].forEach(i => { r.cut('l' + i, 's' + i); r.del('s' + i); r.edge('l' + i, 'i', 'line'); }); r.beat('intern gives back the one copy for this content.');
  obj(r, 'j', 'json.loads', [['keys', 'shared', 'good'], ['values', 'not shared', 'bad']], 230, 320, 230, ''); r.beat('With JSON the keys are shared already, the values are not.'); cell(r, 'y', 'country, status: intern', 560, 340, 240, 'good'); cell(r, 'n', 'names, numbers: leave', 560, 400, 240, 'dim'); r.beat('Only what repeats often is worth it.'); cell(r, 'd', 'seen.setdefault(x, x)', 840, 370, 220, 'acc2'); r.beat('For tuples, dates and your own objects: a dict.');
});
const fwOwn = play(r => {
  const B = bars(r, 'b', [['with a dict', 210, '', 'bad'], ['slots', 130, '', 'hot'], ['columns', 45, '', 'good']], 300, { x: 130, step: 130, w: 95 }); B.put(0); r.beat('The shared part is small now. The own part exists a million times.'); B.put(1); r.beat('slots=True: fixed places instead of a dict.'); B.put(2); r.beat('Columns: one block of numbers, without heads and references.');
  ['to', 'total', 'kind'].forEach((t, i) => { r.tag('h' + i, t, 560, 75 + i * 55, 'dim'); r.arr('c' + i, [['Ada', 'Bo', 'Cem'], ['12', '8', '30'], ['0', '0', '1']][i], 650, 75 + i * 55, { w: 75, idx: false, s: i === 2 ? 'hot' : '' }); }); [0, 1, 2].forEach(i => r.set('c' + i + '1', { s: 'good' })); r.beat('Message 1 is not an object any more, but a position.'); cell(r, 'm', 'Message("Bo", 8, designs[0])', 720, 270, 290, 'good'); r.beat('The object is created when it is needed, and then let go.');
  cell(r, 'd', 'design.render(to, total)', 500, 400, 250, 'acc2'); r.beat('Or it is never one: the own part comes as an argument.');
});
const fwCodes = play(r => {
  r.arr('a', ['India', 'India', 'Nepal', 'India'], 150, 80, { w: 100, idx: false, s: 'bad' }); r.beat('Four million rows, and the same words again and again.'); r.arr('c', ['0', '0', '1', '0'], 150, 170, { w: 100, idx: false, s: 'good' }); obj(r, 'n', 'countries', [['0', 'India'], ['1', 'Nepal']], 760, 100, 190, 'hot'); r.go('c0', 'n', ''); r.go('c2', 'n', ''); r.beat('A small number per row, and the words once beside it.');
  ['foreign key', 'astype("category")', 'Parquet dictionary', 'Docker layers'].forEach((t, i) => cell(r, 'u' + i, t, 150 + i * 232, 310, 210, 'acc2')); r.beat('In databases, pandas, files and images it is the same idea.'); r.tag('t', 'same content · one key · stored once', 500, 390, 'hot'); r.beat('You see these three words again and again.');
});
const fwStream = play(r => {
  box(r, 'L', 250, 140, 380, 170, RED, 'list: all at once', ''); [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].forEach(i => inn(r, 'm' + i, '', 110 + (i % 5) * 70, 125 + Math.floor(i / 5) * 50, 56, 'bad', 36)); r.beat('First build a million, then send. Why actually?', null, BAD); cell(r, 'g', 'for row in rows:', 590, 80, 170, ''); cell(r, 'm', 'message', 750, 160, 120, 'good'); cell(r, 's', 'send', 900, 160, 90, 'hot'); r.go('g', 'm', ''); r.go('m', 's', ''); r.beat('Make one, send it …'); r.go('g', 'm', ''); r.go('m', 's', ''); r.beat('… and the next. There is one in memory.');
  r.tag('t1', '4 GB', 250, 250, 'bad'); r.tag('t2', '4 KB', 780, 250, 'good'); r.beat('A generator solves it, without any pattern.'); ['trees on a map', 'cells of a table', 'a graph'].forEach((t, i) => cell(r, 'n' + i, t, 220 + i * 270, 350, 200, 'acc2')); r.tag('t3', 'these must be there at the same time: here sharing pays', 490, 410, 'hot'); r.beat('Flyweight is for things that are really needed all at once.');
});
const fwPlan = play(r => {
  stairs(r, ['1. measure: which type is it?', '2. must it all be there at once?', '3. what is repeated? share it', '4. shrink the own part'], ['“The process needs 12 GB.” First look where they are.', 'Perhaps a generator is enough, and you are finished.', 'intern, a cached function, codes.', 'slots and arrays come last, not first.'], ['hot', 'hot', 'good', 'good'], { w: 300 });
  cell(r, 'a', 'Flyweight: all at the same time', 230, 410, 290, 'acc2'); cell(r, 'b', 'Object pool: lent to one at a time', 680, 410, 320, ''); r.beat('And do not confuse it with a pool of connections.');
});
const fwShort = play(r => {
  cell(r, 'm', '1,000,000 small messages', 190, 100, 250, 'acc2'); [0, 1, 2, 3, 4].forEach(i => cell(r, 'd' + i, 'design ' + (i + 1), 480 + (i % 3) * 140, 70 + Math.floor(i / 3) * 65, 120, 'good')); r.edge('m', 'd0', 'line>'); r.beat('Small ones with references, five shared ones, all unchangeable.');
  ['logo', 'logo', 'logo', 'logo', 'logo'].forEach((t, i) => cell(r, 'l' + i, '2 s …', 150 + i * 170, 260, 110, i < 2 ? 'hot' : 'bad')); r.beat('But each design fetches its logo on creation, from far away.'); r.tag('t', 'three of them are not used today', 660, 320, 'bad'); r.beat('And for three of them nobody will look at it today.', null, BAD); cell(r, 'p', 'looks like a logo', 330, 400, 190, 'acc2'); cell(r, 'q', 'the real logo', 700, 400, 160, 'dim'); r.edge('p', 'q', 'line>', 'only when needed'); r.beat('Something that stands in for it, until somebody really looks.');
});

export default {
  'dp-adapter': { "The wrong plug": adPlug, "Your words first": adWords, "The wrapper object": adObject, "Money and units": adUnits, "Foreign errors": adErrors, "One function": adFunction, "Forward the rest": adForward, "By inheritance": adInherit, "Nothing to adapt": adNothing, "The shape of data": adData, "It cannot do that": adMissing, "In the library": adLibrary, "Is it still right?": adTests, "Five wrappers": adFive, "In short": adShort },
  'dp-bridge': { "Nine boxes": brNine, "One tree, one question": brTree, "The cut": brCut, "A misleading word": brWord, "Small steps below": brSmall, "160 characters": brLimit, "Classes or values": brValues, "Swap while running": brSwap, "logging, looked at closely": brLogging, "Drawing and storing": brDraw, "Cut in the wrong place": brWrong, "Only one axis": brOne, "Versus Strategy": brVersus, "In short": brShort },
  'dp-composite': { "The whole team": cpWho, "One word for both": cpOne, "On the way back": cpBack, "Where does add() live?": cpAdd, "Walk through": cpWalk, "In two groups": cpTwice, "A circle": cpCircle, "Very deep": cpDeep, "The way up": cpUp, "Data instead of methods": cpData, "With a rule of its own": cpBox, "In the library": cpLibrary, "In a table": cpTable, "Whose child?": cpAsk, "In short": cpShort },
  'dp-decorator': { "Three wishes": deWishes, "A shell": deShell, "In and back out": deWay, "Order is meaning": deOrder, "The expensive order": deCost, "The sign @": deSign, "Written properly": deProper, "It measures nothing": deAsync, "The core knows nothing": deSelf, "Thirty methods, seven shells": deMuch, "A memory in the shell": deMemory, "Three layers in open()": deOpen, "Around the whole app": deMiddle, "Skin or guts": deSkin, "In short": deShort },
  'dp-facade': { "Eleven lines": faEleven, "A door": faDoor, "A door, not a wall": faWall, "What may be asked": faAsk, "A package as a door": faPackage, "Who brings the parts?": faParts, "In the middle": faMiddle, "Cannot be undone": faBack, "What comes out": faOut, "The door that can do everything": faGod, "Two ways in": faSide, "Doors of the library": faFloors, "Web, command, night job": faService, "Simple, not stupid": faEdges, "In short": faShort },
  'dp-flyweight': { "Four gigabytes": fwGiga, "Whose is it?": fwWhose, "Handed out": fwHand, "What an object weighs": fwWeight, "Painted for all": fwPaint, "The key decides": fwKey, "The pool that never empties": fwPool, "What Python shares": fwPython, "Texts from files": fwIntern, "The other half": fwOwn, "Codes instead of texts": fwCodes, "Must it all be there?": fwStream, "Five million records": fwPlan, "In short": fwShort },
};
