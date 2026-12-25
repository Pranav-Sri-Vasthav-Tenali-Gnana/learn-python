// Hand-made scenes for m41: one play() per step. See js/plays/lib.js.
import { play, cell, box, inn, say, bars, bits, obj, choose, results, rows, lanes, seq, net, pipe, pairs, stairs, grow, GREEN, GREY, AMB, VIO, RED, S, BAD } from './lib.js';

const name = (r, id, x, y, w = 110) => cell(r, id, id, x, y, w, 'acc2', 40);
const line = (r, p, v, x, y, { w = 60, gap = 10, s = '' } = {}) => { v.forEach((c, i) => cell(r, p + i, c, x + i * (w + gap), y, w, s)); };

/* ---------- wsgi-deep ---------- */
const wsStart = play(r => {
  cell(r, 'b', 'browser', 110, 80, 120, 'acc2'); cell(r, 's', 'Gunicorn', 420, 80, 150); cell(r, 'v', 'def book(request, id)', 780, 80, 220); r.beat('A browser on the left, your view function on the right.');
  r.go('b', 's', 'GET /books/7'); r.set('s', { s: 'hot' }); r.beat('Bytes arrive at a server. It was written by other people than your framework.'); r.edge('s', 'v', 'bad>', '?'); r.beat('How does the server call your code? It knows neither Flask nor Django.', null, BAD);
  r.cut('s', 'v'); cell(r, 'w', 'app(environ, start_response)', 600, 200, 270, 'good'); r.edge('s', 'w', 'ok>'); r.edge('w', 'v', 'ok>'); r.beat('Both sides keep to one agreed function call: WSGI.'); r.tag('t', 'no library, no program: a contract', 600, 250, 'good'); r.beat('Today we write both sides of it by hand.');
});
const wsWhy = play(r => {
  const S1 = ['server A', 'server B', 'server C'], F = ['Flask', 'Django', 'Bottle'];
  S1.forEach((s, i) => cell(r, 's' + i, s, 170, 80 + i * 90, 130, 'acc2')); F.forEach((s, i) => cell(r, 'f' + i, s, 830, 80 + i * 90, 130)); r.beat('Three servers and three frameworks. Everybody wants to combine freely.');
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) r.edge('s' + i, 'f' + j, 'bad'); r.tag('n', '9 adapters', 500, 340, 'bad'); r.beat('Without a standard each pair needs its own adapter.', null, BAD);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) r.cut('s' + i, 'f' + j); cell(r, 'w', 'WSGI', 500, 170, 110, 'good', 60); for (let i = 0; i < 3; i++) { r.edge('s' + i, 'w', 'ok'); r.edge('w', 'f' + i, 'ok'); } r.set('n', { t: '6 adapters', s: 'good' }); r.beat('With one interface in the middle each side is written once.');
  r.beat('An app from 2012 runs under a server from 2024.');
});
const wsCall = play(r => {
  r.code(20, 40, 480, 'def app(environ, start_response):\n    start_response("200 OK",\n        [("Content-Type", "text/plain")])\n    return [b"hello"]'); cell(r, 's', 'server', 620, 60, 110, 'acc2'); r.beat('The server has a request and calls app once.', 0);
  cell(r, 'e', 'environ: dict', 860, 60, 150); r.go('s', 'e', ''); r.beat('First parameter: a dict with all about the request.', 0); cell(r, 'h', '200 OK + headers', 860, 130, 170, 'hot'); r.go('h', 's', ''); r.beat('Second one: a function of the server. You tell it status and headers.', 1);
  cell(r, 'b', '[b"hello"]', 860, 200, 150, 'good'); r.go('b', 's', 'body'); r.beat('The return value is the body: pieces of bytes.', 3); r.tag('t', 'the object is made once, the call happens per request', 500, 290, 'good'); r.beat('Function or object with __call__: both are fine.', -1);
});
const wsEnviron = play(r => {
  const l = ['GET /books/7?page=2', 'Host: shop.test', 'X-Request-Id: 42', 'Content-Type: text/html'], q = [['REQUEST_METHOD', "'GET'"], ['PATH_INFO', "'/books/7'"], ['QUERY_STRING', "'page=2'"], ['HTTP_HOST', "'shop.test'"], ['HTTP_X_REQUEST_ID', "'42'"], ['CONTENT_TYPE', "'text/html'"]];
  l.forEach((t, i) => cell(r, 'l' + i, t, 190, 70 + i * 65, 250, 'acc2')); const m = r.map('m', 'environ', 740, 180, 330); r.beat('Left the lines on the wire, right the dict that the server fills.');
  r.hot('l0'); q.slice(0, 3).forEach(x => m.set(...x)); r.go('l0', 'm', ''); r.beat('The first line gives three keys: method, path, query.'); r.hot('l1'); m.set(...q[3]); r.go('l1', 'm', ''); r.beat('Headers get HTTP_ in front.'); r.hot('l2'); m.set(...q[4]); r.go('l2', 'm', ''); r.beat('Capital letters, and - becomes _.'); r.hot('l3'); m.set(...q[5]); r.go('l3', 'm', ''); r.beat('Two headers are exceptions without a prefix: Content-Type and Content-Length.');
  cell(r, 'x', 'X_Request_Id: 99', 190, 330, 250, 'bad'); m.mark('HTTP_X_REQUEST_ID', 'bad'); r.go('x', 'm', '', 'bad'); r.beat('A header with underscores hits the same key. So nginx drops such headers.', null, BAD);
});
const wsTest = play(r => {
  r.code(20, 40, 470, 'environ = {"PATH_INFO": "/"}\nsetup_testing_defaults(environ)\nseen = []\nsr = lambda s, h: seen.append(s)\nbody = b"".join(app(environ, sr))\nassert body == b"hello"'); const m = r.map('m', 'environ', 750, 95, 300, [['PATH_INFO', "'/'"]]); r.beat('A test begins with a dict.', 0);
  m.set('REQUEST_METHOD', "'GET'").set('SERVER_NAME', "'127.0.0.1'").set('wsgi.input', 'BytesIO'); r.beat('The standard library fills in everything that is missing.', 1); cell(r, 'a', 'app', 640, 270, 100, 'hot'); r.go('m', 'a', ''); r.beat('Now simply call the function. No port, no thread.', 4); cell(r, 'o', 'b"hello", 200 OK', 860, 270, 180, 'good'); r.go('a', 'o', ''); r.beat('Status in seen, body as bytes: a few microseconds.', 5);
  r.tag('t', 'app.test_client() in Flask does exactly this', 500, 350, 'good'); r.beat('Not tested this way: timeouts, workers, the proxy.', -1);
});
const wsLatin = play(r => {
  cell(r, 'u', '/caf%C3%A9', 120, 70, 140, 'acc2'); cell(r, 'c', 'C3', 380, 70, 60); cell(r, 'd', 'A9', 450, 70, 60); r.go('u', 'c', ''); r.beat('The browser sends é as two bytes in UTF-8.');
  cell(r, 'x', 'Ã', 380, 160, 60, 'hot'); cell(r, 'y', '©', 450, 160, 60, 'hot'); r.go('c', 'x', 'Latin-1'); r.go('d', 'y', ''); r.beat('WSGI makes one character from each byte. This can never fail.'); cell(r, 'p', 'PATH_INFO = "/cafÃ©"', 760, 160, 240, 'bad'); r.go('y', 'p', '', 'bad'); r.beat('So this is what stands in the dict. Do not show it to anyone.', null, BAD);
  cell(r, 'b', '.encode("latin-1")', 250, 260, 200); cell(r, 'e', '.decode("utf-8")', 520, 260, 190); cell(r, 'z', '"/café"', 800, 260, 130, 'good'); r.go('p', 'b', ''); r.beat('Back to the bytes, which are still complete …'); r.go('b', 'e', 'C3 A9'); r.go('e', 'z', ''); r.beat('… and then decode them correctly.');
});
const wsBody = play(r => {
  cell(r, 'i', 'wsgi.input', 120, 70, 130, 'acc2'); cell(r, 'd', '{"title": "Dune"}', 370, 70, 210); cell(r, 'n', '… the client is silent', 660, 70, 230, 'dim'); r.beat('The body lies in the stream. After it comes nothing, but the line stays open.');
  cell(r, 'r', 'read()', 120, 160, 130, 'bad'); r.go('r', 'n', 'waits', 'bad'); r.beat('read() without a number waits for an end that does not come.', null, BAD); r.set('r', { v: 'read(17)', s: 'good' }); r.go('r', 'd', ''); r.beat('Read as many bytes as Content-Length says.');
  cell(r, 'q', 'Content-Length: 9999999999', 200, 250, 260, 'bad'); cell(r, 'x', '413', 480, 250, 80, 'good'); r.go('q', 'x', 'over the limit'); r.beat('The client writes this number. Check it before you read.'); cell(r, 'a', 'middleware reads', 200, 330, 180, 'hot'); cell(r, 'b', 'app reads: b""', 480, 330, 170, 'bad'); r.go('a', 'b', '', 'bad'); r.beat('And the stream can be read only once.', null, BAD); cell(r, 'c', 'io.BytesIO(data)', 760, 330, 170, 'good'); r.go('c', 'b', 'put back'); r.set('b', { v: 'app reads: all', s: 'good' }); r.beat('Whoever reads it first puts a new stream back.');
});
const wsStartResp = play(r => {
  cell(r, 'a', 'app', 130, 80, 100, 'acc2'); cell(r, 'h', 'headers in the server', 450, 80, 210, 'dim'); cell(r, 'n', 'network', 850, 80, 120); r.beat('Three places: the app, the memory of the server, the network.'); r.set('h', { v: '200 OK', s: 'hot' }); r.go('a', 'h', 'start_response'); r.beat('start_response only fills the memory. Nothing has been sent.');
  r.set('h', { v: '500 Internal Server Error', s: 'hot', w: 230 }); r.go('a', 'h', 'exc_info', 'bad'); r.beat('An error now? A second call replaces the status.'); r.set('h', { s: 'good' }); cell(r, 'p', 'first piece of the body', 450, 170, 210, 'good'); r.go('h', 'n', 'headers'); r.go('p', 'n', 'body'); r.beat('With the first piece both go out together.');
  r.set('n', { v: 'already sent', s: 'bad' }); cell(r, 'e', 'error in piece 2', 130, 260, 160, 'bad'); r.go('e', 'h', 'too late', 'bad'); r.beat('From here on no 500 is possible. The connection breaks off.', null, BAD);
});
const wsStream = play(r => {
  cell(r, 'f', 'export.csv, 2 GB', 140, 70, 180, 'acc2'); cell(r, 'l', '[data]', 420, 70, 110, 'bad'); r.tag('lm', 'memory: 2 GB', 420, 110, 'bad'); r.go('f', 'l', 'all', 'bad'); r.beat('A list with everything in it needs the whole file in memory.', null, BAD);
  cell(r, 'g', 'generator', 420, 200, 130, 'good'); r.tag('gm', 'memory: 64 KB', 420, 240, 'good'); cell(r, 's', 'server', 640, 200, 110); cell(r, 'c', 'client', 870, 200, 110); r.go('f', 'g', '64 KB'); r.beat('A generator reads one piece …'); r.go('g', 's', '64 KB'); r.go('s', 'c', '64 KB'); r.beat('… hands it over, and only then reads the next one.');
  r.set('c', { v: 'gone', s: 'bad' }); r.beat('The client closes the window in the middle.', null, BAD); r.go('s', 'g', 'close()'); r.set('g', { v: 'finally: f.close()', w: 190 }); r.beat('The server calls close(). The finally in the generator closes the file.'); cell(r, 'w', 'with open(…) as f: return gen(f)', 300, 330, 300, 'bad'); r.tag('wt', 'closed before the first piece', 640, 330, 'bad'); r.beat('A with around the return ends too early.', null, BAD);
});
const wsFramework = play(r => {
  const p = pipe(r, 'p', ['environ', 'Request', 'routes', 'view', 'Response'], 90, { x: 110, step: 195, w: 140 }); r.beat('A framework puts five stations behind the one call.');
  p.hot(1); p.go(1, ''); r.tag('a', '.path  .query', 305, 135, 'good'); r.beat('The dict becomes a pleasant object.'); p.hot(2); p.go(2, '/books/7'); r.tag('b', '/books/(?P<id>[^/]+)', 500, 135, 'good'); r.beat('A list of regular expressions finds the view.'); p.hot(3); p.go(3, 'id=7'); r.beat('The parts of the path become arguments.'); p.hot(4); p.go(4, 'dict'); r.beat('The result becomes status, headers and bytes.');
  cell(r, 'e', 'HTTPError(404)', 400, 230, 170, 'hot'); cell(r, 'x', 'ValueError', 600, 230, 140, 'bad'); r.edge('p2', 'e', 'line>'); r.edge('p3', 'x', 'bad>'); cell(r, 'c', 'one try around everything', 500, 310, 240, 'good'); r.go('e', 'c', ''); r.go('x', 'c', ''); r.beat('Errors from all stations meet in one place: 404, 405 or 500.');
});
const wsServer = play(r => {
  r.code(20, 40, 430, 'result = app(environ, sr)\ntry:\n    for piece in result:\n        if piece and not sent:\n            send(status, headers)\n        send(piece)\nfinally:\n    result.close()'); const o = r.out('o', 'socket', 730, 150, 420, 6); r.beat('The other half of the contract is just as short.', 0);
  o.add('HTTP/1.1 200 OK'); o.add('Content-Type: text/plain'); o.add(''); r.beat('Headers go out when the first piece is there.', 4); o.add('line 0'); r.beat('Then the piece.', 5); o.add('line 1'); r.beat('And the next one, as soon as the app has made it.', 5); cell(r, 'c', 'close()', 730, 310, 110, 'good'); r.beat('At the end close(), whether it went well or not.', 7); r.tag('t', 'make_server("", 8000, app): for learning, one request at a time', 500, 400, 'hot'); r.beat('The standard library has such a server. Do not use it in production.', -1);
});
const wsLimits = play(r => {
  const L = lanes(r, 'l', ['worker 1', 'worker 2', 'worker 3'], { x: 200, y: 70, dy: 56, T: 10, w: 740 }); L.put(0, 0, 4, 'request 1: waits', 'hot'); L.put(1, .3, 4.3, 'request 2: waits', 'hot'); L.put(2, .6, 4.6, 'request 3: waits', 'hot'); r.beat('Three workers, three views that wait for another service.');
  cell(r, 'q', 'request 4', 130, 260, 120, 'bad'); r.tag('qt', 'nobody is free', 280, 260, 'bad'); r.beat('The next request stands in the queue, although no CPU is busy.', null, BAD); L.put(0, 4.2, 8, 'request 4', 'good'); r.del('q', 'qt'); r.beat('It starts only when a worker is done.');
  cell(r, 'w', 'WebSocket: messages in both directions', 270, 270, 330, 'bad'); cell(r, 'c', 'one call, one response', 720, 270, 220); r.go('w', 'c', 'where to?', 'bad'); r.beat('And a conversation does not fit into one call.', null, BAD); cell(r, 'a', 'ASGI: await app(scope, receive, send)', 500, 350, 340, 'good'); r.beat('ASGI replaces the one call by two channels.');
});
const wsTell = play(r => {
  seq(r, ['nginx', 'worker', 'framework', 'view'], [[0, 1, 'request', 'The proxy takes the connection and passes the request on.'], [1, 1, 'builds environ', 'The worker parses the bytes into a dict.'], [1, 2, 'app(environ, sr)', 'It calls the object that it imported at the start.'], [2, 3, 'book(request, id=7)', 'Middleware and router choose the view.'], [3, 2, 'data', 'The view returns data.'], [2, 1, '200 OK + iterable', 'The response calls start_response and gives the pieces.'], [1, 0, 'headers + pieces', 'Headers leave with the first piece. Then close().']], 'Follow the data, then nothing is forgotten.', 'The whole interview question in seven arrows.');
});
const wsEnd = play(r => {
  pairs(r, [['header X-User', 'HTTP_X_USER', 'good', 'Names as in CGI. Two exceptions without a prefix.'], ['text in environ', 'Latin-1', 'hot', 'Back to bytes, then decode as UTF-8.'], ['wsgi.input', 'read(n), once', 'hot', 'Always with a limit.'], ['return', '[b"…"]', 'good', 'Pieces of bytes, never a str.'], ['the end', 'close()', 'good', 'Called by the server, whatever has happened.']], { dy: 66 });
});

/* ---------- asgi-deep ---------- */
const asStart = play(r => {
  cell(r, 'b', 'browser', 120, 90, 120, 'acc2'); cell(r, 'w', 'WSGI view', 500, 90, 130); r.go('b', 'w', 'request'); r.beat('With WSGI one request goes in …'); r.go('w', 'b', 'response'); r.set('w', { v: 'has returned', s: 'dim' }); r.beat('… one response comes out, and the call is over.');
  r.go('b', 'w', 'a question', 'bad'); r.beat('A second message finds nobody.', null, BAD); cell(r, 'b2', 'browser', 120, 240, 120, 'acc2'); cell(r, 'a', 'ASGI coroutine', 500, 240, 150, 'good'); r.edge('b2', 'a', 'ok'); r.beat('An ASGI application stays alive as long as the connection.'); r.go('a', 'b2', 'paid'); r.beat('It can send without being asked …'); r.go('b2', 'a', 'when?'); r.beat('… receive in between …'); r.go('a', 'b2', 'packed'); r.beat('… and send again. While it waits it costs almost nothing.');
});
const asWhere = play(r => {
  const S1 = ['Uvicorn', 'Hypercorn', 'Granian'], F = ['Starlette', 'FastAPI', 'Django']; S1.forEach((s, i) => cell(r, 's' + i, s, 170, 80 + i * 80, 130, 'acc2')); cell(r, 'm', 'ASGI', 500, 160, 110, 'good', 60); F.forEach((s, i) => cell(r, 'f' + i, s, 830, 80 + i * 80, 130)); r.beat('Servers left, frameworks right: the idea of WSGI again.');
  for (let i = 0; i < 3; i++) { r.edge('s' + i, 'm', 'ok'); r.edge('m', 'f' + i, 'ok'); } r.beat('Each side speaks only with the interface in the middle.'); cell(r, 'e', '{"type": "http.request", "body": b"…"}', 500, 310, 350, 'hot'); r.beat('What travels is always the same: a dict with a type.'); r.set('e', { v: '{"type": "websocket.receive", "text": "hi"}', w: 370 }); r.beat('A new protocol means new types, not a new kind of function.');
});
const asScope = play(r => {
  cell(r, 'l', 'GET /caf%C3%A9?id=7', 190, 70, 220, 'acc2'); cell(r, 'h', 'Host: shop.test', 190, 140, 220, 'acc2'); const m = r.map('m', 'scope', 720, 160, 400); m.set('type', '"http"'); r.beat('A request arrives. The first key says what kind of connection it is.');
  m.set('method', '"GET"'); m.set('path', '"/café"'); r.go('l', 'm', ''); r.beat('The path is readable text already. No Latin-1 trick any more.'); m.set('query_string', 'b"id=7"', 'hot'); r.beat('The query is bytes, still raw.'); m.set('headers', '[(b"host", b"shop.test")]', 'hot'); r.go('h', 'm', ''); r.beat('Headers: a list of pairs, bytes, names in small letters.');
  cell(r, 'c', 'dict(scope["headers"])', 210, 290, 230); cell(r, 'x', 'two cookies: one is lost', 560, 330, 240, 'bad'); r.go('c', 'x', '', 'bad'); r.beat('A list, since a name may appear twice. A dict keeps only the last.', null, BAD);
});
const asSend = play(r => {
  r.code(20, 40, 500, 'await send({"type": "http.response.start",\n            "status": 200, "headers": []})\nawait send({"type": "http.response.body",\n            "body": b"part 1", "more_body": True})\nawait send({"type": "http.response.body",\n            "body": b"part 2"})'); const o = r.out('o', 'network', 780, 110, 300, 5); r.beat('Three messages. When does something leave the machine?');
  r.beat('Not yet: the server remembers status and headers.', 0); o.add('HTTP/1.1 200 OK'); o.add('part 1'); r.beat('Now it sends both. more_body announces another piece.', 2); o.add('part 2'); r.beat('The last body has no more_body …', 4); o.add('(end)'); r.beat('… and that ends the response.', 4); cell(r, 'e', 'returned without completing response', 500, 330, 330, 'bad'); r.beat('If the last message is missing, the server complains.', -1, BAD);
});
const asReceive = play(r => {
  cell(r, 'a', 'b\'{"na\'', 140, 70, 100, 'acc2'); cell(r, 'b', 'b\'me": \'', 260, 70, 100, 'acc2'); cell(r, 'c', "b'1}'", 380, 70, 100, 'acc2'); r.beat('A body on the way: three packets.'); cell(r, 'w', 'one receive()', 170, 160, 150, 'bad'); cell(r, 'x', 'json.loads(\'{"na\')', 480, 160, 190, 'bad'); r.go('a', 'w', 'more_body: True', 'bad'); r.go('w', 'x', '', 'bad'); r.beat('Who takes only the first message gets cut-off JSON.', null, BAD);
  cell(r, 'l', 'loop', 170, 260, 100, 'good'); const o = r.var('v', 'body', '{"na', 480, 260, 200); r.go('a', 'l', ''); r.beat('So collect in a loop.'); o.set('{"name": ', 'hot'); r.go('b', 'l', ''); r.beat('more_body is True: ask again.'); o.set('{"name": 1}', 'good'); r.go('c', 'l', 'more_body: False'); r.beat('False or missing: complete.'); cell(r, 'q', 'too many bytes? 413', 800, 260, 190, 'hot'); r.beat('And count while you collect. The client decides how much it sends.');
});
const asBlock = play(r => {
  const L = lanes(r, 'l', ['user 1', 'user 2', 'user 3'], { x: 200, y: 70, dy: 52, T: 10, w: 740 }); r.beat('One event loop, three connections.'); L.put(0, 0, 1, '', 'good'); L.put(1, 1, 2, '', 'good'); L.put(2, 2, 3, '', 'good'); r.beat('Each one works briefly and then waits with await. All get their turn.');
  L.put(0, 3, 8, 'time.sleep(2)', 'bad'); r.beat('One of them blocks. It does not give up control.', null, BAD); L.put(1, 3, 8, 'stands still', 'dim'); L.put(2, 3, 8, 'stands still', 'dim'); r.beat('Now nobody moves, not even the health check.', null, BAD); cell(r, 'a', 'await asyncio.to_thread(f)', 280, 270, 230, 'good'); cell(r, 'b', 'a plain def view', 580, 270, 180, 'good'); r.beat('Blocking code belongs into a thread. Frameworks do it for def views.'); cell(r, 'c', 'async def + blocking driver', 430, 340, 260, 'bad'); r.beat('This is the most expensive combination.', null, BAD);
});
const asLife = play(r => {
  seq(r, ['server', 'app'], [[0, 1, 'scope: lifespan', 'Before all requests the server calls the app one extra time.'], [0, 1, 'lifespan.startup', 'It asks: are you ready?'], [1, 1, 'pool = await connect()', 'You open what all requests share.', 'hot'], [1, 0, 'startup.complete', 'Only after this answer does the server take connections.'], [0, 1, 'many requests …', 'This call simply waits in receive() the whole time.', ''], [0, 1, 'lifespan.shutdown', 'At the end the server says so.'], [1, 0, 'shutdown.complete', 'You close the pool, then the process may end.']], 'The third kind of scope: the life of the process.', 'Four workers have four lifespans. So no migrations here.', { x0: 250 });
});
const asSocket = play(r => {
  seq(r, ['browser', 'app'], [[0, 1, 'websocket.connect', 'The browser asks for a conversation.'], [1, 1, 'login? origin?', 'Check both now. Foreign pages can try it as well.', 'hot'], [1, 0, 'websocket.accept', 'Or websocket.close to refuse.'], [0, 1, 'receive: "ping"', 'From now on both may speak …'], [1, 0, 'send: "pong"', '… in any order …'], [1, 0, 'send: "order packed"', '… also without a question. This needs a second task.', 'hot'], [0, 1, 'websocket.disconnect', 'The browser leaves. Cancel the second task.', 'bad']], 'A WebSocket from beginning to end.', null, { x0: 250 });
});
const asGone = play(r => {
  cell(r, 'c', 'client', 110, 90, 110, 'acc2'); cell(r, 'a', 'app', 440, 90, 100); cell(r, 't', 'task: report, 30 s', 760, 90, 180, 'hot'); r.go('a', 't', 'create_task'); r.beat('The app starts an expensive report as a task.'); r.go('t', 'c', 'row 0, row 1'); r.beat('It sends rows, and next to it the app waits in receive().'); r.set('c', { v: 'closed', s: 'bad' }); r.beat('After two seconds the user closes the window.', null, BAD);
  r.go('c', 'a', 'http.disconnect', 'bad'); r.set('a', { s: 'hot' }); r.beat('The waiting receive() returns this event.'); r.go('a', 't', 'cancel()'); r.set('t', { v: 'finally: cursor closed', s: 'good', w: 200 }); r.beat('The task gets a CancelledError and cleans up.'); cell(r, 'p', 'payment, order', 300, 220, 160, 'bad'); r.tag('pt', 'never stop these halfway: use a background job', 640, 220, 'hot'); r.beat('Only for work without lasting effect.');
});
const asTest = play(r => {
  cell(r, 's', 'scope = {"type": "http", …}', 190, 70, 260, 'acc2'); cell(r, 'e', 'events = iter([…])', 190, 140, 260, 'acc2'); cell(r, 'l', 'sent = []', 190, 210, 260, 'acc2'); cell(r, 'a', 'app', 540, 140, 100, 'hot'); r.beat('A dict, a list of events, an empty list: that is our server.'); r.go('s', 'a', 'scope'); r.beat('The app is called like any coroutine.'); r.go('e', 'a', 'receive()'); r.beat('receive gives the next prepared event.'); r.go('a', 'l', 'send()'); r.set('l', { v: 'sent = [start, body]', s: 'good' }); r.beat('send only puts the message into the list. Compare, done.');
  cell(r, 'h', 'httpx.ASGITransport', 820, 100, 200); cell(r, 'x', 'lifespan does not run', 820, 180, 210, 'bad'); r.go('h', 'x', '', 'bad'); r.beat('Finished clients do the same. But this one skips the lifespan.', null, BAD);
});
const asStarlette = play(r => {
  const n = [['middleware', 150], ['router', 380], ['view', 610], ['Response', 840]]; n.forEach(([t, x], i) => { cell(r, 'n' + i, t, x, 90, 140); if (i) r.edge('n' + (i - 1), 'n' + i, 'line>'); }); r.beat('Four parts of Starlette.'); n.forEach(([, x], i) => { r.tag('s' + i, '(scope, receive, send)', x, 130, 'good'); r.set('n' + i, { s: 'good' }); }); r.beat('All have the same signature: each one is an application.'); r.go('n0', 'n1', 'scope["user"]'); r.beat('Whoever wants to pass something on puts it into the scope.'); r.go('n1', 'n2', 'path_params'); r.beat('The router does it with the parts of the path.'); r.go('n2', 'n3', ''); cell(r, 'w', 'send(start), send(body)', 840, 220, 210, 'hot'); r.go('n3', 'w', ''); r.beat('And the response sends the two messages itself.'); r.tag('t', 'Request(scope, receive): only comfort for reading', 380, 220, 'hot'); r.beat('A Request is a wrapper around the other two.');
});
const asChoose = play(r => {
  choose(r, [['thousands of open connections?', 'ASGI', 'A coroutine needs a few kilobytes, a thread much more.'], ['WebSockets, streams?', 'ASGI', 'WSGI has no form for them.'], ['calculations on the CPU?', 'more processes', 'Neither of the two helps. One loop uses one core.'], ['classic pages, blocking driver?', 'WSGI is fine', 'Simple, well known, and a slow call hurts only one worker.']], 'What are your requests doing most of the time?', 'Decide by the waiting, not by the year of birth.');
});
const asTell = play(r => {
  pairs(r, [['mechanism', 'coroutine + two channels', 'good', 'First sentence: how it works.'], ['consequence', 'WebSockets, disconnect, lifespan', 'good', 'Second: what becomes possible.'], ['price', 'nothing may block', 'bad', 'Third: what it costs.'], ['“Is it faster?”', 'more waiting connections', 'hot', 'Not a single request, but more of them at the same time.'], ['“def in FastAPI?”', 'thread pool', 'hot', 'So the loop stays free.']], { dy: 66, w2: 290 });
});
const asEnd = play(r => {
  rows(r, ['protocol', 'you receive', 'you send'], [['http', 'http.request', 'response.start, response.body'], ['lifespan', 'startup, shutdown', '….complete'], ['websocket', 'connect, receive', 'accept, send']], 'Three protocols, one signature.', ['One start, then bodies until more_body is missing.', 'Once per process: open and close.', 'In any order, until somebody disconnects.'], 'Look at the type, answer with the right type, never block.', { ws: [150, 230, 290] });
});

export default {
  'wsgi-deep': { "One function call": wsStart, "Why a contract": wsWhy, "The callable": wsCall, "environ": wsEnviron, "Without a server": wsTest, "Bytes and strings": wsLatin, "Reading the body": wsBody, "start_response": wsStartResp, "Streaming": wsStream, "A framework in 60 lines": wsFramework, "The server side": wsServer, "The limits": wsLimits, "Tell it in two minutes": wsTell, "The rules": wsEnd },
  'asgi-deep': { "A conversation, not a call": asStart, "Where it comes from": asWhere, "scope": asScope, "Send a response": asSend, "Receive a body": asReceive, "A blocking call": asBlock, "lifespan": asLife, "WebSocket": asSocket, "The client leaves": asGone, "Without a server": asTest, "Down to one line": asStarlette, "WSGI or ASGI": asChoose, "Compare the two": asTell, "The rules": asEnd },
};
