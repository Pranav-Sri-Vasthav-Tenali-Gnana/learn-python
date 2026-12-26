export default {
/* == sockets-python == */
'sockets-python': [
  ["m", "What does TCP guarantee?", ["All bytes arrive once and in order, as long as the connection lasts","Each `send` arrives as one `recv`","Delivery within one second","That the other program has processed the data"], 0, "It is a stream of bytes without borders of messages."],
  ["m", "How many bytes does `recv(1024)` return?", ["Always exactly 1024","Between 1 and 1024, or none if the other side has closed","As many as the other side sent with one `send`","At least 1024"], 1, "What happens to be there at the moment."],
  ["m", "What does `recv` returning `b\"\"` mean?", ["Nothing has arrived yet","The time limit has expired","The other side has closed its direction","An empty message has arrived"], 2, "Nothing more will ever come. A loop has to end here."],
  ["m", "What does `server.accept()` return?", ["The first message of the client","The number of waiting clients","`True` if somebody is there","A new socket for this one client, and its address"], 3, "The listening socket stays open for the next ones."],
  ["m", "Why `sendall` instead of `send`?", ["`send` may hand over only a part and returns the number","`sendall` waits for the confirmation of the receiver","`send` works only with UDP","`sendall` encrypts"], 0, "With `send` you would have to write the loop for the rest yourself."],
  ["m", "`sendall` has returned. Where is the data for certain?", ["With the receiving program","In the buffer of your own operating system","On the disk of the server","At the router"], 1, "Only an answer in the protocol proves more."],
  ["m", "What is framing?", ["Encrypting a connection","Limiting the number of clients","A rule by which the receiver finds the borders of messages","Dividing data into IP packets"], 2, "For example a line break at the end or a length in front."],
  ["m", "What is an advantage of a length in front compared with a separator?", ["It is readable for people","It needs no upper limit","It works without a buffer","The content may contain any bytes"], 3, "With a separator this sign must not occur in the content or has to be masked."],
  ["m", "A stranger sends the length 4,294,967,295. What does a good server do?", ["It compares it with an upper limit before reading and closes the connection","It reserves 4 GB","It waits until everything is there","It divides the length by the number of clients"], 0, "Lengths from outside are input like any other."],
  ["m", "Why does each socket need a time limit?", ["Because TCP ends connections after 60 seconds","Because the other side can disappear without a sign, and `recv` would wait for ever","So that the port becomes free","To save bandwidth"], 1, "In case of a power failure nobody sends a goodbye."],
  ["m", "`ConnectionRefusedError`. What do you check first?", ["Whether the name exists","Whether the certificate is valid","Whether the server is running and listening on this address and port","Whether the password is right"], 2, "The computer itself has answered."],
  ["m", "Connecting ends with a `TimeoutError`. What is typical?", ["The server is overloaded with JSON","The port is taken","The program listens on `0.0.0.0`","A firewall drops the packets silently, or the address is wrong"], 3, "With a running computer and no program you would get “refused” at once."],
  ["m", "A server in a container listens on `127.0.0.1`. What follows?", ["Nobody can reach it from outside the container","Everybody can reach it","It listens only on IPv6","It chooses a random port"], 0, "For connections from outside it has to be `0.0.0.0`."],
  ["m", "What is port 0 in `create_server((\"127.0.0.1\", 0))` good for?", ["It is the port for tests in HTTP","The system chooses a free port, `getsockname()` tells which","It opens all ports","It closes the server"], 1, "Ideal for tests that run at the same time."],
  ["m", "When is UDP the better choice?", ["For bank transfers","For files","When only the newest value counts and losses do not hurt","When the order has to be right"], 2, "Video calls, positions in games, DNS queries."],
  ["m", "What is different about messages with UDP?", ["They always arrive in order","They are repeated until they are confirmed","They can be as big as you like","A packet arrives whole or not at all, its borders are kept"], 3, "In return order and arrival are not guaranteed."],
  ["m", "A client sends again because the answer was missing. How do you avoid storing twice?", ["Each message has a number, and the server recognises known ones","The client waits longer","By using UDP","With a bigger buffer"], 0, "Then repeating is harmless."],
  ["m", "Why does the error “one send = one recv” hardly show on your own computer?", ["Python joins the parts there","On the loopback data is hardly ever divided and is there immediately","`recv` waits longer there","TCP is switched off there"], 1, "It shows in real networks and with bigger messages."],
  ["m", "What is `socket.socketpair()` useful for?", ["For load balancing","For encrypted connections","For testing a protocol with two connected sockets without a network","For connecting to two servers"], 2, "No port, no server, both ends in one test."],
  ["m", "Why should you never unpickle data from a socket?", ["It is too slow","pickle knows no text","The byte order is wrong","Loading a pickle can execute any code of the sender"], 3, "JSON or a fixed binary format carry only data."],
  ["o", `print((12).to_bytes(4, "big"), int.from_bytes(b"\\x00\\x00\\x01\\x00", "big"))`, ["b'\\x00\\x00\\x00\\x0c' 256","b'\\x0c\\x00\\x00\\x00' 256","b'\\x00\\x00\\x00\\x0c' 65536","b'12' 100"], 0, "In network order the most significant byte comes first."],
  ["o", `import struct
print(struct.pack("!H", 258), struct.unpack("!H", b"\\x00\\x05"))`, ["b'\\x02\\x01' (5,)","b'\\x01\\x02' (5,)","b'\\x01\\x02' 5","b'258' (5,)"], 1, "258 is 1·256 + 2. unpack always returns a tuple."],
  ["o", `buffer = b"a\\nbb\\ncc"
*done, rest = buffer.split(b"\\n")
print(done, rest)`, ["[b'a', b'bb', b'cc'] b''","[b'a'] b'bb\\ncc'","[b'a', b'bb'] b'cc'","[b'a\\n', b'bb\\n'] b'cc'"], 2, "The last piece is not complete yet and stays in the buffer."],
  ["o", `parts = [b"tem", b"p=1\\nte", b"mp=2\\n"]
buffer, out = b"", []
for p in parts:
    buffer += p
    while b"\\n" in buffer:
        line, buffer = buffer.split(b"\\n", 1)
        out.append(line)
print(out, buffer)`, ["[b'temp=1'] b'temp=2'","[b'tem', b'p=1', b'temp=2'] b''","[b'temp=1\\n', b'temp=2\\n'] b''","[b'temp=1', b'temp=2'] b''"], 3, "No matter how it was cut, the lines come out whole."],
  ["o", `data = b"\\x03abc\\x02de\\x05x"
out, i = [], 0
while i < len(data) and i + 1 + data[i] <= len(data):
    out.append(data[i + 1:i + 1 + data[i]]); i += 1 + data[i]
print(out, data[i:])`, ["[b'abc', b'de'] b'\\x05x'","[b'abc', b'de', b'x'] b''","[b'abc', b'de'] b'x'","[b'\\x03abc', b'\\x02de'] b'\\x05x'"], 0, "The third message is announced with 5 bytes, only one is there: wait."],
  ["o", `print(issubclass(ConnectionResetError, OSError), issubclass(TimeoutError, OSError), issubclass(BrokenPipeError, ConnectionError))`, ["True False True","True True True","False False True","True True False"], 1, "So `except OSError` around one connection catches them all."],
  ["o", `s = "wind ü"
print(len(s), len(s.encode("utf-8")))`, ["6 6","7 7","6 7","6 12"], 2, "The length in front must count bytes, not characters."],
  ["o", `import socket
a, b = socket.socketpair()
a.sendall(b"one"); a.sendall(b"two")
b.settimeout(2)
print(b.recv(4), b.recv(100))
a.close(); b.close()`, ["b'one' b'two'","b'onetwo' b''","b'one\\n' b'two'","b'onet' b'wo'"], 3, "Two sends, but only one stream.", {"local":"sockets"}],
  ["o", `import socket
a, b = socket.socketpair()
a.sendall(b"x"); a.close()
print(b.recv(10), b.recv(10), b.recv(10))
b.close()`, ["b'x' b'' b''","b'x' None None","b'x' b'' ConnectionResetError","b'x'"], 0, "First what is still there, then for ever the empty sign for closed.", {"local":"sockets"}],
  ["o", `import socket
a, b = socket.socketpair()
b.settimeout(0.1)
try:
    b.recv(1)
except OSError as e:
    print(type(e).__name__)
a.close(); b.close()`, ["BlockingIOError","TimeoutError","ConnectionResetError","EOFError"], 1, "Nothing came within the limit. The connection itself is still open.", {"local":"sockets"}],
  ["o", `import socket
with socket.create_server(("127.0.0.1", 0)) as s:
    host, port = s.getsockname()
print(host, port > 0)`, ["0.0.0.0 True","127.0.0.1 False","127.0.0.1 True","localhost True"], 2, "The system has chosen a free port.", {"local":"sockets"}],
  ["o", `import socket
a, b = socket.socketpair()
f = b.makefile("rb")
a.sendall(b"one\\ntw"); a.sendall(b"o\\nrest"); a.close()
print(list(f))
f.close(); b.close()`, ["[b'one\\n', b'tw', b'o\\n', b'rest']","[b'one', b'two', b'rest']","[b'one\\ntwo\\nrest']","[b'one\\n', b'two\\n', b'rest']"], 3, "The file object collects whole lines. The last one came without an end.", {"local":"sockets"}],
  ["t", "Why does a single `recv` not return a whole message, and what do you do about it?", "TCP transports a stream of bytes and knows no messages. The system divides or combines what was sent, according to packet size, buffers and timing. `recv` returns whatever is there. Therefore the protocol needs borders: a separator such as a line break or a length in front. The receiver collects in a buffer, takes out complete messages, and keeps the rest. The loop ends when the message is complete or when `b\"\"` reports the end; in the middle of a message this is an error. An upper limit prevents the buffer from growing without end."],
  ["t", "Describe the life of a TCP connection from the point of view of both programs.", "The server creates a socket, binds it to an address and port, and listens. The client calls `connect`; the systems exchange three packets, and `accept` returns a new socket for this client on the server. From then on both can send and receive independently. Each `send` puts bytes into the system’s buffer, which delivers them in order and repeats lost ones. When one side closes, the other reads `b\"\"` after the remaining data. If a program crashes, the other may get a `ConnectionResetError`; if the computer disappears, only silence remains."],
  ["t", "Which time limits does network code need?", "One for connecting, a few seconds, since a reachable server answers quickly. One for waiting for the next bytes, depending on how long the other side may think. And one for the whole operation, because a slow or malicious partner can send single bytes so that the read limit is never exceeded. For connections that are quiet for long I add signs of life in the protocol. Without limits threads hang on dead partners until nothing works any more. After a timeout the state of the connection is unclear, so I close it and connect again."],
  ["t", "How do you design a small protocol of your own over TCP?", "First I ask whether HTTP or a message broker is not enough. If not: a clear border, for example 4 bytes of length in network order, then JSON; an upper limit; a version number for later changes. Each request has a number, and the answer repeats it, so that repetitions are recognised and answers can be assigned. Then errors: what is answered to invalid input, when is the connection closed? Time limits and signs of life. All of this is in a few functions that I test with `socketpair`, including pieces of one byte."],
  ["t", "What does `ConnectionRefusedError` tell you in contrast to a timeout when connecting?", "Refused means that the computer was reached and answered that nobody is listening on this port. So the way is fine; the program is not running, listens on another port, or only on `127.0.0.1`. A timeout means that no answer came at all: wrong address, computer switched off, or a firewall that silently drops the packets. A `gaierror` comes even earlier, the name could not be resolved. This order, name, way, program, leads quickly to the cause."],
  ["t", "How does a server serve many clients at the same time?", "The simplest way is a thread per connection: the main thread only accepts, and each thread may block. This is clear and works for some hundreds of connections, but each thread costs memory and switching. For thousands of mostly quiet connections one uses non-blocking sockets and asks the system which are ready, with `selectors` or an event loop such as `asyncio`. Several processes in addition use several processor cores. In any case I limit the number of connections, set time limits and make sure that an error in one connection does not affect the others."],
  ["t", "How can a sender be sure that its message was processed?", "Not by `sendall`, since that only means that the bytes are in its own system. It needs an answer of the receiving program, sent after storing. If the answer is missing, the sender does not know whether the message or the answer got lost. So it sends again, and the receiver has to tolerate duplicates: by a unique number that it remembers. This gives at-least-once delivery with an effect of exactly once. The sender must keep unanswered messages, and if they are to survive a crash, on its disk."],
  ["t", "Compare TCP and UDP.", "TCP creates a connection, delivers all bytes in order, repeats losses, and slows down when the receiver or the network cannot keep up. The price is the handshake and waiting: a lost packet holds up everything after it. UDP sends single packets without a connection; they keep their borders but can be lost, doubled or reordered. It suits cases in which old data is worthless: speech, games, measurements at short intervals, and short questions such as DNS. For everything that must be complete I take TCP, or protocols such as QUIC that build on UDP."],
  ["t", "A server works in the test and hangs after days in production. What do you suspect?", "Connections whose partner has disappeared without closing, for example after a power failure or because a firewall forgot the connection. Without a time limit the threads wait in `recv` for ever, until no more can be created or the file descriptors run out. I look at the number of open connections and where the threads stand, with `ss` and a stack dump. The remedy is `settimeout`, signs of life in the protocol, a limit for the number of connections, and closing in every case with `with`."],
  ["t", "How do you test code that works with sockets?", "I separate the protocol from the network: a function that turns pieces of bytes into messages can be tested with a list, cut at every possible place. For reading and writing I use `socket.socketpair()`, without a port. For a whole server I bind to `127.0.0.1` with port 0 and start it in a thread. I test the unpleasant cases: closing in the middle of a message, a huge length, silence until the time limit, several messages at once. All sockets in tests get a short time limit, so that an error does not hang the whole run."],
  ["c", "A parser for the stream", "Write the class `Frames(limit)`. `feed(data)` takes bytes cut at arbitrary places and returns the list of messages that have become complete. Format: 4 bytes of length (big endian), then the content. An announced length above `limit` raises `ValueError` immediately, as soon as the 4 bytes are there; after that each further `feed` also raises it. `close()` raises `EOFError` if a message is incomplete, otherwise returns None.", `class Frames:
    def __init__(self, limit): self.limit = limit
    def feed(self, data):
        return [data[4:]] if len(data) > 4 else []
    def close(self): pass`, `def msg(b): return len(b).to_bytes(4, "big") + b
wire = msg(b"one") + msg(b"") + msg(b"x" * 300) + msg(b"last\\n")
for n in (1, 2, 3, 5, 100, 10_000):
    f, out = Frames(1000), []
    for i in range(0, len(wire), n): out += f.feed(wire[i:i + n])
    assert out == [b"one", b"", b"x" * 300, b"last\\n"], n
    assert f.close() is None
f = Frames(10); assert f.feed(msg(b"a") + b"\\0\\0") == [b"a"]
try: f.close()
except EOFError: pass
else: raise AssertionError("incomplete")
f = Frames(10); assert f.feed(b"\\0\\0\\0") == []
try: f.feed(b"\\x0b")
except ValueError: pass
else: raise AssertionError("do not wait for the content")
try: f.feed(b"")
except ValueError: pass
else: raise AssertionError("stays broken")`, `class Frames:
    def __init__(self, limit):
        self.limit, self.buffer, self.broken = limit, bytearray(), False
    def feed(self, data):
        if self.broken:
            raise ValueError("broken stream")
        self.buffer += data
        out = []
        while len(self.buffer) >= 4:
            n = int.from_bytes(self.buffer[:4], "big")
            if n > self.limit:
                self.broken = True
                raise ValueError(f"length {n} above {self.limit}")
            if len(self.buffer) < 4 + n:
                break
            out.append(bytes(self.buffer[4:4 + n]))
            del self.buffer[:4 + n]
        return out
    def close(self):
        if self.buffer:
            raise EOFError("incomplete message")`],
  ["c", "Read with a total limit", "Write `read_until(recv, end, limit, deadline, clock)`. `recv(n, timeout)` returns up to n bytes, `b\"\"` when closed, or raises `TimeoutError`. Read until `end` (bytes) occurs and return `(message without end, rest)`, where `rest` is what was already read after it. Before each `recv` pass the time that remains until `deadline` (`deadline - clock()`); if it is ≤ 0, raise `TimeoutError` yourself. If more than `limit` bytes have come without `end`, raise `ValueError`; if closed before, `EOFError`. Note that `end` can be cut in two.", `def read_until(recv, end, limit, deadline, clock):
    data = recv(limit, 5)
    message, _, rest = data.partition(end)
    return message, rest`, `def source(parts, cost=1):
    t = [0]; given = []
    def recv(n, timeout):
        given.append(timeout); t[0] += cost
        if not parts: return b""
        p = parts.pop(0); parts[:0] = [p[n:]] if p[n:] else []
        return p[:n]
    return recv, (lambda: t[0]), given
r, c, g = source([b"GET /", b" x\\r", b"\\n\\r", b"\\nbody"])
assert read_until(r, b"\\r\\n\\r\\n", 100, 10, c) == (b"GET / x", b"body")
assert g == [10, 9, 8, 7], "remaining time each time"
r, c, g = source([b"a"] * 100)
try: read_until(r, b"\\n", 1000, 5, c)
except TimeoutError: assert len(g) == 5, g
else: raise AssertionError("one byte per second must not last for ever")
for parts, error in (([b"abc"], EOFError), ([b"x" * 50] * 3, ValueError)):
    r, c, g = source(parts)
    try: read_until(r, b"\\n", 100, 99, c)
    except error: continue
    raise AssertionError(error)
r, c, g = source([b"\\nrest"]); assert read_until(r, b"\\n", 100, 9, c) == (b"", b"rest")`, `def read_until(recv, end, limit, deadline, clock):
    data = b""
    while end not in data:
        if len(data) > limit:
            raise ValueError("message too long")
        left = deadline - clock()
        if left <= 0:
            raise TimeoutError("total time exceeded")
        chunk = recv(4096, left)
        if not chunk:
            raise EOFError(f"closed after {len(data)} bytes")
        data += chunk
    message, _, rest = data.partition(end)
    if len(message) > limit:
        raise ValueError("message too long")
    return message, rest`],
  ["c", "Certainly once", "Write the class `Station(send)` and `Server()`. `Server.receive(message)` takes `(station, n, value)`, stores each `(station, n)` only once in the list `values` as `(station, value)`, and always returns `n`. `Station(name, send)`: `measure(value)` puts a value into the queue with the next number (from 1) and calls `flush()`. `flush()` sends all unanswered messages in order through `send(message)`; `send` returns the answer or raises `OSError` (message or answer lost). After an `OSError` stop and keep this and all later ones for the next `flush`. An answer with a wrong number counts like a loss. `flush` returns the number of messages still open.", `class Server:
    def __init__(self): self.values = []
    def receive(self, message): self.values.append((message[0], message[2])); return message[1]
class Station:
    def __init__(self, name, send): self.name, self.send, self.n = name, send, 0
    def measure(self, value): self.n += 1; self.send((self.name, self.n, value))
    def flush(self): return 0`, `s = Server(); plan = []
def line(m):
    what = plan.pop(0) if plan else "ok"
    if what == "lost": raise ConnectionResetError
    answer = s.receive(m)
    if what == "no answer": raise TimeoutError
    return 0 if what == "wrong" else answer
g = Station("pier", line)
g.measure(1.0); assert s.values == [("pier", 1.0)]
plan[:] = ["lost"]; g.measure(2.0); assert len(s.values) == 1
plan[:] = ["ok", "no answer"]; g.measure(3.0); assert [v for _, v in s.values] == [1.0, 2.0, 3.0]
plan[:] = ["lost"]; assert g.flush() == 1
plan[:] = ["wrong"]; assert g.flush() == 1
assert g.flush() == 0 and [v for _, v in s.values] == [1.0, 2.0, 3.0], s.values
h = Station("buoy", line); h.measure(9.0); assert s.values[-1] == ("buoy", 9.0), "numbers count per station"
plan[:] = ["lost"] * 9; g.measure(4.0); g.measure(5.0); plan.clear(); assert g.flush() == 0
assert [v for n, v in s.values if n == "pier"] == [1.0, 2.0, 3.0, 4.0, 5.0], "in order"`, `class Server:
    def __init__(self):
        self.values, self.known = [], set()
    def receive(self, message):
        station, n, value = message
        if (station, n) not in self.known:
            self.known.add((station, n))
            self.values.append((station, value))
        return n
class Station:
    def __init__(self, name, send):
        self.name, self.send, self.n, self.open = name, send, 0, []
    def measure(self, value):
        self.n += 1
        self.open.append((self.name, self.n, value))
        self.flush()
    def flush(self):
        while self.open:
            try:
                if self.send(self.open[0]) != self.open[0][1]:
                    break
            except OSError:
                break
            self.open.pop(0)
        return len(self.open)`],
],
/* == end sockets-python == */
/* == selectors-nonblocking == */
'selectors-nonblocking': [
  ["m", "Why can one thread serve thousands of connections?", ["Most of them wait most of the time, and the system reports which are ready","Because Python switches off the GIL for sockets","Because each connection gets its own core","Because TCP bundles the connections"], 0, "The work is small, only the waiting has to be shared."],
  ["m", "What does a non-blocking `recv` do when no data is there?", ["It returns `b\"\"`","It raises `BlockingIOError` at once","It waits for one second","It returns `None`"], 1, "`b\"\"` would mean that the other side has closed."],
  ["m", "What is wrong with asking all sockets again and again in a loop?", ["Sockets become invalid by it","The order gets lost","The processor works at 100 % without doing anything useful","It is forbidden with TCP"], 2, "Busy waiting. The selector sleeps until something really happens."],
  ["m", "What does `sel.select(timeout=1)` return if nothing happens?", ["`None`","A `TimeoutError`","All registered sockets","An empty list after about a second"], 3, "So the loop gets a chance to do what is due."],
  ["m", "What does “ready to read” mean?", ["The next `recv` will not wait","A complete message has arrived","At least 4096 bytes are there","The connection is new"], 0, "It can also return `b\"\"`, since a closed connection counts as ready as well."],
  ["m", "What does readiness of a listening socket mean?", ["The server is overloaded","A client is waiting to be accepted","All clients have gone","The port has become free"], 1, "`accept` would not wait now."],
  ["m", "What is the advantage of `epoll` over `select`?", ["It encrypts","It works on every system","It reports only the ready sockets instead of going through all of them each time","It needs no registration"], 2, "With 10,000 quiet connections this is the decisive difference."],
  ["m", "Where does half a message of a client stay in a server with one thread?", ["In a global variable","In a local variable of the callback","In the selector itself","In an object that belongs to this client"], 3, "The callback has to return at once, so local variables are lost."],
  ["m", "When should `EVENT_WRITE` be registered?", ["Only as long as something remains to be sent","Always, together with `EVENT_READ`","Only when connecting","Never, `send` cannot fail"], 0, "A socket is almost always ready to write, otherwise the loop would never sleep."],
  ["m", "`sock.send(data)` returns 65536 for 200,000 bytes. What do you do?", ["Raise an error","Keep the rest and send it when there is room again","Send everything once more","Nothing, the system sends the rest"], 1, "`send` takes only what fits into the buffer of the system."],
  ["m", "A client never reads its messages. What happens without a limit?", ["TCP deletes old messages","The client is disconnected automatically","The send buffer for it grows in the memory of the server","The selector reports an error"], 2, "Backpressure: limit, discard or disconnect."],
  ["m", "What happens if a callback calls `time.sleep(2)`?", ["Only this client waits","The selector starts a second thread","The callback is interrupted","All clients wait two seconds"], 3, "There is only one thread, and nobody takes it away from the callback."],
  ["m", "How do time limits work in an event loop?", ["`select` waits at most until the next appointment, then what is due is executed","Each socket has a thread for its clock","By signals of the operating system","By `time.sleep` in each callback"], 0, "The appointments lie in a heap, sorted by time."],
  ["m", "Why `time.monotonic()` for appointments?", ["It is more precise than nanoseconds","It never jumps when the clock is set","It counts only while the process is working","It returns whole numbers"], 1, "With `time.time()` an adjustment could trigger or delay all time limits."],
  ["m", "Why does an event loop not help with reading files?", ["Files cannot be opened in it","Files are always read completely","Files always count as ready, but reading can block","Only one file may be open"], 2, "So `asyncio` gives them to a thread."],
  ["m", "What is the relation between generators and event loops?", ["Generators run in threads of their own","The loop needs generators to sort sockets","Generators make sockets non-blocking","A generator can pause at a point where it has to wait and be continued later"], 3, "That is what became `async` and `await`."],
  ["m", "Why are no locks needed between two callbacks?", ["Only one runs at a time, and it is not interrupted by another","Because dicts are locked","Because each callback works on copies","Because the GIL has been switched off"], 0, "Across an `await` others may run, there the data can change."],
  ["m", "What do you do first when a client has closed (`b\"\"`)?", ["`sel.modify(sock, EVENT_WRITE)`","`sel.unregister(sock)`, then `sock.close()`","Nothing, the selector notices it","Call `recv` again"], 1, "A closed socket that is still registered leads to errors or to an endless loop."],
  ["m", "How do you notice that something blocks the event loop?", ["By a `BlockingIOError`","By many open files","Timers come late, and callbacks take longer than some milliseconds","By a high number of clients"], 2, "`asyncio` reports slow callbacks in debug mode."],
  ["m", "When are threads the better choice?", ["With 50,000 quiet connections","For heavy calculations","Whenever memory is scarce","With few connections and libraries that block"], 3, "The code stays simple, and a waiting thread does not hinder the others."],
  ["o", `def f():
    x = yield 1
    print("got", x, end=" ")
    yield 2
g = f()
print(next(g), end=" "); print(g.send("a"))`, ["1 got None 2","1 got a 2","got a 1 2","1 2 got a"], 1, "The generator pauses at yield and goes on there with its variables."],
  ["o", `from collections import deque
def task(n, k):
    for i in range(k):
        out.append(f"{n}{i}"); yield
out, q = [], deque([task("a", 2), task("b", 3)])
while q:
    t = q.popleft()
    try: next(t); q.append(t)
    except StopIteration: pass
print(" ".join(out))`, ["a0 b0 a1 b1 b2","a0 a1 b0 b1 b2","a0 b0 b1 b2 a1","a0 b0 a1 b1"], 0, "Each runs up to its next yield, then the other gets its turn."],
  ["o", `def inner():
    a = yield "need"
    return a * 2
def outer():
    r = yield from inner()
    yield r
g = outer()
print(next(g), g.send(21))`, ["need 21","None 42","need 42","42 need"], 2, "yield from passes everything through and gives back the return value of the inner one."],
  ["o", `import heapq
t = []
for when, name in ((5, "c"), (1, "a"), (3, "b")): heapq.heappush(t, (when, name))
now = 3
due = []
while t and t[0][0] <= now: due.append(heapq.heappop(t)[1])
print(due, t[0][0] - now)`, ["['a'] 0","['c', 'a', 'b'] 0","['b', 'a'] 2","['a', 'b'] 2"], 3, "What is due comes in the order of time, and select may then sleep for 2."],
  ["o", `out = bytearray(b"abcdefgh")
def send(data): return min(3, len(data))
calls = 0
while out:
    n = send(out); del out[:n]; calls += 1
print(calls)`, ["3","1","8","2"], 0, "3, 3 and 2 bytes. Each time only as much as fits."],
  ["o", `import selectors
r, w = selectors.EVENT_READ, selectors.EVENT_WRITE
both = r | w
print(bool(both & w), bool(r & w), both & ~w == r)`, ["True True True","True False True","False False True","True False False"], 1, "The events are bits that can be combined and tested."],
  ["o", `buffers = {}
got = []
for who, data in [(7, b"te"), (8, b"x\\n"), (7, b"mp\\nz")]:
    buffers[who] = buffers.get(who, b"") + data
    *lines, buffers[who] = buffers[who].split(b"\\n")
    got += [(who, l) for l in lines]
print(got, buffers[7])`, ["[(7, b'te'), (8, b'x'), (7, b'mp')] b'z'","[(8, b'x'), (7, b'mp')] b'z'","[(8, b'x'), (7, b'temp')] b'z'","[(7, b'temp'), (8, b'x')] b''"], 2, "A buffer for each client, so nothing gets mixed."],
  ["o", `import socket
a, b = socket.socketpair()
a.setblocking(False)
try:
    a.recv(10)
except BlockingIOError:
    print("not now", end=" ")
b.close()
print(a.recv(10))
a.close()`, ["not now BlockingIOError","b'' b''","not now None","not now b''"], 3, "After closing, the socket answers for ever with the empty sign.", {"local":"sockets"}],
  ["o", `import selectors, socket
sel = selectors.DefaultSelector()
a, b = socket.socketpair()
sel.register(a, selectors.EVENT_READ, "station")
print(len(sel.select(timeout=0.05)), end=" ")
b.sendall(b"x")
print([k.data for k, e in sel.select(timeout=2)])
sel.close(); a.close(); b.close()`, ["0 ['station']","1 ['station']","0 [b'x']","0 []"], 0, "First nothing, then the entry with the data attached by you.", {"local":"sockets"}],
  ["o", `import selectors, socket
sel = selectors.DefaultSelector()
a, b = socket.socketpair()
sel.register(a, selectors.EVENT_READ | selectors.EVENT_WRITE)
[(k, e)] = sel.select(timeout=2)
print(e == selectors.EVENT_WRITE)
sel.close(); a.close(); b.close()`, ["False","True","ValueError","TimeoutError"], 1, "Nothing to read, but room for writing: almost always the case.", {"local":"sockets"}],
  ["o", `import socket
a, b = socket.socketpair()
a.setblocking(False)
total = 0
try:
    while True: total += a.send(b"x" * 100_000)
except BlockingIOError:
    print("full", total > 0)
a.close(); b.close()`, ["full False","OSError","full True","It never ends"], 2, "Nobody reads. When the buffer of the system is full, the answer is “not now”.", {"local":"sockets"}],
  ["o", `import selectors, socket
sel = selectors.DefaultSelector()
a, b = socket.socketpair()
sel.register(a, selectors.EVENT_READ)
b.sendall(b"hello")
n = [len(sel.select(timeout=1)) for _ in range(3)]
a.recv(100)
print(n, len(sel.select(timeout=0.05)))
sel.close(); a.close(); b.close()`, ["[1, 0, 0] 0","[1, 1, 1] 1","[0, 0, 1] 0","[1, 1, 1] 0"], 3, "It is reported as long as something is there to read, not only once.", {"local":"sockets"}],
  ["t", "Explain in your own words how an event loop works.", "All sockets are non-blocking. The loop registers those it is waiting for with a selector, together with the code to be continued. Then it calls `select`, which sleeps until at least one socket is ready or the next timer is due. For each ready one the loop continues the waiting piece of code until it has to wait again, then it takes the next one. After that everything begins anew. So one thread keeps thousands of operations under way, since most of them only wait. The condition is that no piece of code blocks or calculates for long."],
  ["t", "What are the consequences of a blocking call in an event loop, and how do you find it?", "As long as it lasts, no other callback runs: no connection is served, no timer fires, new clients wait. The processor may be almost idle, which misleads people. Typical causes are DNS lookups, reading files, synchronous database drivers or `requests` in a coroutine. I find it by measuring the duration of callbacks, by the debug mode of `asyncio`, which reports everything above 100 ms, or by a timer whose lateness I record. The remedy is an asynchronous library, a thread with `asyncio.to_thread`, or a process for calculations."],
  ["t", "How do you deal with a receiver that is slower than the sender?", "A non-blocking `send` takes only what fits into the buffer of the system. I keep the rest in a buffer per client and register `EVENT_WRITE` until it is empty. This buffer needs an upper limit, otherwise a client that does not read fills the memory. Beyond it there are several answers, depending on the task: read no more from the source until there is room, discard old messages if only the newest counts, or close the connection. In `asyncio` this is what `await writer.drain()` is for. This control is called backpressure."],
  ["t", "Compare `select`, `epoll` and `kqueue`.", "All three answer the question which sockets are ready. With `select` the program passes the whole list with each call, and the system goes through all of them; that grows with the number of connections, and the number is limited. With `epoll` on Linux and `kqueue` on macOS and BSD sockets are registered once; the system notes events as they come and returns only the ready ones. The effort therefore depends on the activity. In Python `selectors.DefaultSelector` chooses the best one available. On Windows this is only `select`, which is why `asyncio` uses IOCP there."],
  ["t", "What is the difference between readiness and completion?", "With readiness the system reports that an operation would not have to wait at the moment, and the program carries it out itself, as with `epoll`. With completion the program orders the operation including the target buffer, and the system reports when it is finished, as with IOCP on Windows or `io_uring` on Linux. The first fits non-blocking sockets well, but not files, since these always count as ready. The second works for files too. `asyncio` hides the difference behind the same interface with different loops."],
  ["t", "How did generators lead to `async` and `await`?", "A server with callbacks tears a sequence of steps into many functions, and the state has to be moved into objects. A generator can pause in the middle of a function and keeps its local variables. If it yields the socket for which it is waiting, a loop can register it, run others meanwhile, and continue it later. With `yield from` such functions can be nested and return values. `asyncio` was first built in exactly this way; `async def` and `await` then gave the same mechanism its own syntax, so that coroutines cannot be confused with normal generators."],
  ["t", "When do you use threads, when an event loop, when processes?", "Threads if the number of connections is moderate and the libraries block: the code is simple, and a waiting thread releases the GIL. An event loop if there are thousands of connections that mostly wait and asynchronous libraries exist for everything; it saves memory and most locks. Processes if much is calculated in Python, since then neither of the others uses several cores in the usual build. They are often combined: several processes with one loop each, and in the loop a small pool of threads for calls that block."],
  ["t", "Which state does a server with one thread have to keep for each client?", "The buffer with what has been read but is not yet a complete message, the buffer with what is still to be sent, the state of the protocol, for example whether the client has logged in, and the time at which it was last heard from. In a thread much of this would be in local variables. I put it into an object that is attached to the registration in the selector. Both buffers need upper limits. When the connection is closed, the object is removed from all collections, otherwise the memory grows with every client that has ever been there."],
  ["t", "How would you disconnect stations that have been silent for 90 seconds, with 10,000 connections?", "Each client notes the time of its last message with `time.monotonic()`. I do not need a timer per client; a single recurring appointment every ten seconds goes through all of them and closes those that have been silent for too long. Going through 10,000 entries takes a millisecond or so. With many more I would keep them ordered by the last message in an `OrderedDict` and look only at the front. In addition the protocol gets a sign of life, so that quiet but healthy stations are not disconnected."],
  ["t", "Why does nobody write their servers with `selectors` directly, and what is it good for nevertheless?", "Because a real server needs much more: timers, cancelling, error handling, TLS, clean closing, support for different systems. `asyncio` or servers such as uvicorn bring all this tested. Directly it is useful for small tools without dependencies, for example a program that watches several pipes and sockets at the same time, as `subprocess.communicate` does. Above all it is the model with which behaviour can be explained: why a blocking call stops everything, why `await` is a point at which others run, and why slow receivers need limits."],
  ["c", "A small scheduler", "Write `run(tasks)`: `tasks` is a dict name → generator. A generator yields a number of seconds to pause (0 is allowed) and may `return` a value. Simulate the time (no real waiting): at each moment continue the task whose wake-up time is the earliest; with equal times the one that has been waiting for longer (at the start: order of the dict). Send the current time into the generator with `send` (the first call with `next`). Return `(end time, results)` with a dict name → return value; a task that raises gets the exception object as its result and does not stop the others.", `def run(tasks):
    results = {}
    for name, gen in tasks.items():
        try:
            while True: next(gen)
        except StopIteration as e: results[name] = e.value
    return 0, results`, `log = []
def t(name, *pauses):
    for p in pauses:
        now = yield p
        log.append((now, name))
    return name.upper()
end, res = run({"a": t("a", 2, 2), "b": t("b", 1, 1, 1), "c": t("c")})
assert log == [(1, "b"), (2, "a"), (2, "b"), (3, "b"), (4, "a")], log
assert end == 4 and res == {"a": "A", "b": "B", "c": "C"}
log.clear(); run({"x": t("x", 0, 0), "y": t("y", 0, 0)}); assert [n for _, n in log] == ["x", "y", "x", "y"], "take turns"
def bad():
    yield 1; raise ValueError("no")
end, res = run({"bad": bad(), "ok": t("ok", 5)})
assert end == 5 and isinstance(res["bad"], ValueError) and res["ok"] == "OK"
assert run({}) == (0, {})`, `import heapq
def run(tasks):
    now, order, results, heap = 0, 0, {}, []
    for name, gen in tasks.items():
        heap.append((0, order, name, gen, None))
        order += 1
    while heap:
        now, _, name, gen, value = heapq.heappop(heap)
        try:
            pause = next(gen) if value is None else gen.send(now)
        except StopIteration as e:
            results[name] = e.value
        except Exception as e:
            results[name] = e
        else:
            heapq.heappush(heap, (now + pause, order, name, gen, True))
            order += 1
    return now, results`],
  ["c", "Send with backpressure", "Write the class `Outbox(send, limit)`. `send(data)` is the non-blocking send: it returns the number of bytes taken or raises `BlockingIOError`. `put(data)` queues bytes and immediately tries to send as much as possible. If more than `limit` bytes would then still be waiting, raise `OverflowError` (the object is then `closed`, the buffer is emptied). `writable()` is called when the selector reports room; it goes on sending. The attribute `wants_write` is True exactly while something is waiting. Call `send` again after a partial success until everything is gone or `BlockingIOError` comes. After closing `put` raises ValueError.", `class Outbox:
    wants_write = closed = False
    def __init__(self, send, limit): self.send = send
    def put(self, data): self.send(data)
    def writable(self): pass`, `class Net:
    def __init__(self, room): self.room, self.got, self.calls = room, b"", 0
    def send(self, d):
        self.calls += 1
        assert d, "never send nothing"
        if not self.room: raise BlockingIOError
        n = min(self.room, len(d), 4); self.room -= n; self.got += bytes(d[:n]); return n
n = Net(100); o = Outbox(n.send, 10)
o.put(b"hello world"); assert n.got == b"hello world" and not o.wants_write
n.room = 5; o.put(b"abcdefgh"); assert n.got.endswith(b"abcde") and o.wants_write
n.room = 1; o.writable(); assert n.got.endswith(b"abcdef") and o.wants_write
o.put(b"XY"); assert n.got.endswith(b"abcdef"), "keep the order"
n.room = 50; o.writable(); assert n.got.endswith(b"abcdefghXY") and not o.wants_write
c = n.calls; o.writable(); o.put(b""); assert n.calls == c
n.room = 0; o.put(b"x" * 10); assert o.wants_write
try: o.put(b"y")
except OverflowError: assert o.closed and not o.wants_write
else: raise AssertionError("limit")
try: o.put(b"z")
except ValueError: pass
else: raise AssertionError("closed")`, `class Outbox:
    def __init__(self, send, limit):
        self.send, self.limit, self.buffer, self.closed = send, limit, bytearray(), False
    @property
    def wants_write(self):
        return bool(self.buffer)
    def put(self, data):
        if self.closed:
            raise ValueError("closed")
        self.buffer += data
        self.writable()
        if len(self.buffer) > self.limit:
            self.closed = True
            self.buffer.clear()
            raise OverflowError("receiver too slow")
    def writable(self):
        while self.buffer:
            try:
                n = self.send(self.buffer)
            except BlockingIOError:
                return
            del self.buffer[:n]`],
  ["c", "A loop with events and time", "Write `loop(select, handlers, timers, until)`. The time comes from `select(timeout)`: it returns `(now, names)`, the current time and the list of ready names, after at most `timeout` seconds. Start at time 0. `handlers`: name → function called without arguments. `timers`: list of `(time, function)`; a function may return a number, then it is due again that many seconds after its planned time. In each round: calculate the timeout until the next timer or `until` (never negative), call `select`, first handlers of the ready names in order, then all due timers in the order of time (with equal times in the order of insertion). Timers due repeatedly in one round run repeatedly. End as soon as `now >= until`, after having executed everything of this round. Return the list of timeouts used.", `def loop(select, handlers, timers, until):
    used, now = [], 0
    while now < until:
        now, names = select(1); used.append(1)
        for n in names: handlers[n]()
    return used`, `log = []
def world(events):
    events, t = sorted(events), [0]
    def select(timeout):
        assert timeout >= 0
        end = t[0] + timeout; names = []
        if events and events[0][0] <= end:
            t[0] = max(t[0], events[0][0])
            while events and events[0][0] <= t[0]: names.append(events.pop(0)[1])
        else: t[0] = end
        return t[0], names
    return select
H = {n: (lambda n=n: log.append(n)) for n in "xy"}
used = loop(world([(3, "x"), (3, "y")]), H, [(5, lambda: log.append("t5")), (2, lambda: log.append("t2"))], 6)
assert log == ["t2", "x", "y", "t5"] and used == [2, 3, 2, 1], (log, used)
log.clear(); used = loop(world([]), H, [(1, lambda: log.append("tick") or 2)], 6)
assert log == ["tick"] * 3 and used == [1, 2, 2, 1], (log, used)
log.clear(); loop(world([(4, "x")]), H, [(4, lambda: log.append("b")), (4, lambda: log.append("a"))], 4)
assert log == ["x", "b", "a"], log
late = iter([(10, [])]); log.clear()
assert loop(lambda t: next(late), H, [(1, lambda: log.append(1) or 3)], 10) == [1] and log == [1] * 4, log`, `import heapq
def loop(select, handlers, timers, until):
    heap, order, used, now = [], 0, [], 0
    for when, function in timers:
        heapq.heappush(heap, (when, order, function))
        order += 1
    while now < until:
        next_time = min(until, heap[0][0]) if heap else until
        timeout = max(0, next_time - now)
        used.append(timeout)
        now, names = select(timeout)
        for name in names:
            handlers[name]()
        while heap and heap[0][0] <= now:
            when, _, function = heapq.heappop(heap)
            again = function()
            if again is not None:
                heapq.heappush(heap, (when + again, order, function))
                order += 1
    return used`],
],
/* == end selectors-nonblocking == */
/* == http-from-scratch == */
'http-from-scratch': [
  ["m", "What marks the end of the head of an HTTP/1.1 message?", ["An empty line, so the bytes `\\r\\n\\r\\n`","The header `End`","The first `{`","A zero byte"], 0, "After that the body begins, if there is one."],
  ["m", "Which header must every HTTP/1.1 request have?", ["`User-Agent`","`Host`","`Accept`","`Cookie`"], 1, "Many websites share an address, the server has to know which one is meant."],
  ["m", "A response has `Transfer-Encoding: chunked`. How do you find the end of the body?", ["By `Content-Length`","When `recv` returns fewer bytes than requested","By a piece of length 0","After the first line break"], 2, "Each piece announces its length in hexadecimal."],
  ["m", "Your client reads until `b\"\"` and hangs for a minute after a complete answer. Why?", ["The answer was too big","DNS is slow","The header `Host` is missing","The server keeps the connection open, so the end has to be found by the length"], 3, "Keep-alive is the default since HTTP/1.1."],
  ["m", "What does a status code beginning with 4 mean for the client?", ["The request itself is wrong, repeating it unchanged does not help","The server has crashed","The page has moved","Everything worked"], 0, "An exception is 429: later it may work."],
  ["m", "Which response never has a body?", ["200","204","404","500"], 1, "The same goes for 304 and for every answer to HEAD."],
  ["m", "What does `Content-Length` count?", ["Characters","Lines","Bytes of the body","Bytes of head and body together"], 2, "So encode the text first and then take `len`."],
  ["m", "Which method may a client not repeat by itself after a broken connection?", ["`GET`","`PUT`","`DELETE`","`POST`"], 3, "It could create a second order. An idempotency key helps."],
  ["m", "What does “idempotent” mean?", ["Doing it several times has the same effect as doing it once","The request changes nothing at all","The request needs no body","The answer is always the same text"], 0, "`DELETE` changes something, but twice deleted is still deleted."],
  ["m", "Why must a `GET` not delete anything?", ["GET has no answer","Crawlers, browsers and caches call GET without asking, since it promises only to read","GET is not encrypted","GET works only with files"], 1, "They rely on the promise of the method."],
  ["m", "What is request smuggling?", ["Sending requests over UDP","Hiding passwords in the path","Proxy and server find different ends of a request, and the rest becomes a foreign one","Using somebody else’s cookie"], 2, "Typically by contradictory `Content-Length` and `Transfer-Encoding`."],
  ["m", "How should a server react to a request with both `Content-Length` and `Transfer-Encoding`?", ["Take the bigger value","Read both bodies","Ignore both","Refuse it with 400 and close the connection"], 3, "At such a border strictness is safer than generosity."],
  ["m", "A file name from a user goes into a header. What has to be checked?", ["That it contains neither `\\r` nor `\\n`","That it is longer than 3 characters","That it ends with `.txt`","That it is in upper case"], 0, "Otherwise the stranger writes headers of their own."],
  ["m", "What does a web framework do between reading and answering?", ["It opens a new port for each path","It chooses a function by method and path and turns its result into a response","It compiles Python","It resolves names"], 1, "That is routing; validation and login are built around it."],
  ["m", "What are WSGI and ASGI?", ["Encryption methods","Two web servers","Standards for the seam between server and Python application","Formats for JSON"], 2, "So uvicorn or gunicorn can be combined with different frameworks."],
  ["m", "What is the main advantage of keep-alive?", ["The server needs less memory","The headers are encrypted","Answers come in any order","The next request needs no new handshakes"], 3, "TCP and TLS cost round trips each time."],
  ["m", "What does HTTP/2 change?", ["Many requests and answers travel mixed in frames over one connection","Methods and status codes have new names","It runs over UDP","It abolishes headers"], 0, "The meaning stays, the packing changes. HTTP/3 uses UDP."],
  ["m", "What is the difference between 401 and 403?", ["None","401: not or wrongly signed in; 403: known, but not allowed","401: page is missing; 403: server error","401 is for GET, 403 for POST"], 1, "With 403 signing in again does not help."],
  ["m", "A proxy answers 504. What happened?", ["The path does not exist","The client was too slow","The server behind it did not answer in time","The certificate has expired"], 2, "502 would mean: it answered nonsense or not at all."],
  ["m", "Why should you not use your own HTTP parser in production?", ["It is forbidden by the standard","Python is too slow for it","It needs root rights","Small deviations in special cases become security holes, and proven parsers know them"], 3, "Writing one is good for understanding."],
  ["o", `raw = b"GET /a?x=1 HTTP/1.1\\r\\nHost: h\\r\\nX: a:b\\r\\n\\r\\nbody"
head, _, body = raw.partition(b"\\r\\n\\r\\n")
first, *lines = head.decode().split("\\r\\n")
print(first.split()[1], dict(l.split(": ", 1) for l in lines)["X"], body)`, ["/a?x=1 a:b b'body'","/a a:b b'body'","/a?x=1 a b'body'","GET a:b b''"], 0, "Only the first colon separates name and value."],
  ["o", `text = '{"wind": "Böe"}'
print(len(text), len(text.encode()))`, ["15 15","15 16","16 16","14 16"], 1, "In UTF-8 ö takes two bytes."],
  ["o", `print(int("1f4", 16), hex(255), int(b"a", 16))`, ["1004 0xff 10","500 ff a","500 0xff 10","ValueError"], 2, "Chunk lengths are hexadecimal. int accepts bytes too."],
  ["o", `print(int("+5"), int(" 5 "), int("1_0"), "+5".isdigit())`, ["ValueError","5 5 1 True","5 5 10 True","5 5 10 False"], 3, "int is generous, a parser for HTTP must not be."],
  ["o", `from urllib.parse import quote, unquote
print(quote("/höhe über/x"), unquote("%2e%2e/a"))`, ["/h%C3%B6he%20%C3%BCber/x ../a","/höhe%20über/x ../a","%2Fh%C3%B6he%20%C3%BCber%2Fx %2e%2e/a","/h%F6he+%FCber/x ../a"], 0, "Encoded as UTF-8, `/` stays. And a path may hide `..`, so decode before checking."],
  ["o", `from urllib.parse import urlsplit
u = urlsplit("https://gull.example:8443/a/b?x=1&y=2#top")
print(u.hostname, u.port, u.path, u.query)`, ["gull.example:8443 None /a/b x=1&y=2","gull.example 8443 /a/b x=1&y=2","gull.example 443 /a/b ?x=1&y=2","gull.example 8443 /a/b x=1&y=2#top"], 1, "The fragment after # is never sent to the server."],
  ["o", `from urllib.parse import parse_qs, urlencode
print(parse_qs("a=1&a=2&b="), urlencode({"q": "a b&c"}))`, ["{'a': '2'} q=a b&c","{'a': ['1', '2'], 'b': ['']} q=a+b%26c","{'a': ['1', '2']} q=a+b%26c","{'a': [1, 2]} q=a%20b&c"], 2, "Names can occur several times, therefore lists. Empty values are left out by default."],
  ["o", `import io
f = io.BytesIO(b"3\\r\\nabc\\r\\n2\\r\\nde\\r\\n0\\r\\n\\r\\nNEXT")
body = b""
while n := int(f.readline(), 16):
    body += f.read(n); f.read(2)
f.readline()
print(body, f.read())`, ["b'abcde' b''","b'abc\\r\\nde' b'NEXT'","b'3abc2de' b'NEXT'","b'abcde' b'NEXT'"], 3, "After the piece with 0 and the empty line the next message begins."],
  ["o", `from http import HTTPStatus
s = HTTPStatus(404)
print(s == 404, s.phrase, s.is_client_error)`, ["True Not Found True","False Not Found True","True NOT_FOUND True","True Not Found False"], 0, "HTTPStatus is an IntEnum with the texts of the standard."],
  ["o", `headers = {}
for line in ["Content-Type: a", "content-type: b"]:
    k, v = line.split(": ")
    headers[k.lower()] = v
print(headers)`, ["{'Content-Type': 'a', 'content-type': 'b'}","{'content-type': 'b'}","{'content-type': 'a'}","{'content-type': ['a', 'b']}"], 1, "Same name in lower case: the second overwrites the first."],
  ["o", `name = "a.txt\\r\\nSet-Cookie: x=1"
head = f"HTTP/1.1 200 OK\\r\\nFilename: {name}\\r\\n\\r\\n"
print(head.count("\\r\\n"), len([l for l in head.split("\\r\\n") if ": " in l]))`, ["3 1","3 2","4 2","4 1"], 2, "The stranger’s line break has produced a second header."],
  ["o", `def app(environ, start_response):
    start_response("200 OK", [("X", "1")])
    return [environ["PATH_INFO"].upper().encode()]
got = []
body = b"".join(app({"PATH_INFO": "/pier"}, lambda s, h: got.append((s, h))))
print(body, got)`, ["b'/pier' ('200 OK', [('X', '1')])","b'/PIER' []","/PIER [('200 OK', [('X', '1')])]","b'/PIER' [('200 OK', [('X', '1')])]"], 3, "A WSGI application is only a function, so it can be called in a test."],
  ["t", "Describe the structure of an HTTP/1.1 request and response.", "A request begins with a line of method, path and version; a response with version, status code and a reason phrase. Then both have headers, one per line as name, colon, value; upper and lower case of the names does not matter. Each line ends with `\\r\\n`, and an empty line ends the head. After that an optional body follows, whose end results from `Transfer-Encoding: chunked`, from `Content-Length`, or, only for responses, from the end of the connection. `Host` is compulsory in requests, and `Content-Type` says what the body contains."],
  ["t", "How does the receiver find the end of a body?", "First it checks whether a body is possible at all: not for responses to `HEAD` and not for 204 and 304. If `Transfer-Encoding: chunked` is there, it reads pieces, each with its length in hexadecimal, until a piece of length 0. Otherwise it reads exactly as many bytes as `Content-Length` says. If neither is there, a request has no body, and with a response the body goes on until the connection is closed. If both are there or the values are contradictory, a server should refuse, because otherwise a proxy and it could see different ends."],
  ["t", "Explain request smuggling and what protects against it.", "A proxy and the server behind it share a connection for the requests of many users. If they interpret a request differently, for example one by `Content-Length` and the other by `Transfer-Encoding`, they see its end in different places. The bytes left over are then treated by the server as the beginning of the next request, which belongs to someone else. This can be used to bypass access rules or steal data. Protection: refuse contradictory or invalid length headers with 400 and close the connection, use proven, current software on both sides, and HTTP/2 up to the server where possible."],
  ["t", "Which promises do the HTTP methods make, and who relies on them?", "`GET` and `HEAD` only read and are therefore safe: browsers, caches and crawlers call them without asking. `PUT` and `DELETE` change something, but repeating them leads to the same state, they are idempotent. `POST` promises neither, and `PATCH` does not either. Clients and proxies rely on this when a connection breaks: they may repeat idempotent requests automatically. If a `POST` has to be repeatable, the client sends a unique key and the server remembers it with the result. A `GET` that changes data is therefore a real error."],
  ["t", "What happens between entering a URL and the appearance of the page?", "The browser takes the URL apart and checks its cache. DNS resolves the name into an address. A TCP connection is established, then TLS negotiates keys and checks the certificate; with HTTP/3 both happen together over QUIC. Then the browser sends the request with method, path, `Host` and further headers. The server, often behind a load balancer, chooses a function, builds the answer, and sends status, headers and body. The browser finds the end of the body by its length, decodes it, and then requests styles, scripts and images, mostly over the same connection."],
  ["t", "What is keep-alive, and which condition must be met for it?", "The connection stays open after a response so that further requests can use it without new handshakes for TCP and TLS. That saves several round trips. The condition is that both sides know exactly where each message ends, by length or chunked, since closing no longer serves as a sign. The client also has to read the body completely or discard the connection, otherwise the rest would be taken for the next answer. And it must expect that the server closes an idle connection at the very moment when a new request is sent."],
  ["t", "Compare HTTP/1.1, HTTP/2 and HTTP/3.", "HTTP/1.1 is text; on a connection requests are answered one after the other, so a slow one holds up the rest, and browsers open several connections. HTTP/2 is binary, divides messages into frames, mixes many streams over one connection, and compresses headers. But since it runs over TCP, a lost packet stops all streams. HTTP/3 uses QUIC over UDP: losses affect only the stream concerned, and connecting is faster since TLS is built in. Methods, headers and status codes are the same in all three, so applications hardly notice the difference."],
  ["t", "An API call works with `curl` and fails with 400 from Python. What do you do?", "I compare the actual bytes. `curl -v` shows the request that works. For the Python side I switch on the debug output of the library or send the request to a tiny local server that prints everything. Then I compare line by line: method, path including encoded characters, `Host`, `Content-Type`, `Accept`, login. Frequent causes are a body sent as a form instead of JSON, a missing content type, a length counted in characters, or a changed path after a redirect. I also read the body of the 400, since good servers explain the reason there."],
  ["t", "Which limits does an HTTP server need?", "A maximum length for the first line, for each header and for their number, and a maximum size of the body, best per path. Added to that time limits: until the head is complete, for the body, and for idle connections, since slow clients could otherwise occupy all places with single bytes. The number of simultaneous connections and requests per client is limited as well. Exceeding them is answered with 414, 431, 413, 408 or 429. In practice the proxy in front does much of this, but the application should know its own limits as well."],
  ["t", "What is the relation between uvicorn, ASGI and FastAPI?", "Uvicorn is the server: it accepts connections, reads the bytes, parses HTTP and writes responses. ASGI is the agreement of how it passes a request on: an asynchronous function with `scope`, `receive` and `send`. FastAPI is an application that fulfils this agreement; it chooses the function by method and path, checks the input, and converts the result to JSON. Since the seam is standardised, server and framework can be exchanged, and in a test the application can be called directly without a socket. WSGI is the older, synchronous counterpart."],
  ["c", "Read a chunked body", "Write `read_chunked(f, limit)`. `f` is a binary file object positioned at the beginning of a chunked body. Return the content. A length line may have an extension after `;`, which is ignored; only hex digits are allowed as length (no sign, space, underscore, not empty). After each piece `\\r\\n` must follow. After the piece of length 0 trailer lines may follow; read them up to and including the empty line. Raise `ValueError` for every violation, if data is missing (also a missing final empty line), or if the content exceeds `limit` bytes, and that before reading the piece.", `def read_chunked(f, limit):
    body = b""
    while n := int(f.readline(), 16):
        body += f.read(n)
        f.read(2)
    return body`, `import io
f = io.BytesIO(b"3\\r\\nabc\\r\\nA;name=x\\r\\n0123456789\\r\\n0\\r\\n\\r\\nNEXT")
assert read_chunked(f, 100) == b"abc0123456789" and f.read() == b"NEXT"
f = io.BytesIO(b"1\\r\\nx\\r\\n0\\r\\nChecksum: 1\\r\\nB: 2\\r\\n\\r\\nNEXT"); assert read_chunked(f, 9) == b"x" and f.read() == b"NEXT"
assert read_chunked(io.BytesIO(b"0\\r\\n\\r\\n"), 0) == b""
for bad in (b"+3\\r\\nabc\\r\\n0\\r\\n\\r\\n", b"0x3\\r\\nabc\\r\\n0\\r\\n\\r\\n", b" 3\\r\\nabc\\r\\n0\\r\\n\\r\\n", b"1_0\\r\\n" + b"x" * 16 + b"\\r\\n0\\r\\n\\r\\n", b"\\r\\n", b"3\\r\\nabcde\\r\\n0\\r\\n\\r\\n", b"5\\r\\nabc", b"3\\r\\nabc\\r\\n", b"3\\r\\nabc\\r\\n0\\r\\n", b"3\\nabc\\r\\n0\\r\\n\\r\\n", b""):
    try: read_chunked(io.BytesIO(bad), 100)
    except ValueError: continue
    raise AssertionError(bad)
class F(io.BytesIO):
    def read(self, n=-1): assert 0 <= n <= 50, "checked before reading?"; return super().read(n)
try: read_chunked(F(b"FFFFFFF\\r\\nabc"), 50)
except ValueError: pass
else: raise AssertionError("limit")`, `import string
def read_line(f):
    line = f.readline(1000)
    if not line.endswith(b"\\r\\n"):
        raise ValueError("line incomplete")
    return line[:-2]
def read_chunked(f, limit):
    body = b""
    while True:
        size = read_line(f).split(b";")[0].decode("latin-1")
        if not size or any(c not in string.hexdigits for c in size):
            raise ValueError(f"length {size!r}")
        n = int(size, 16)
        if n == 0:
            while read_line(f):
                pass
            return body
        if len(body) + n > limit:
            raise ValueError("body too big")
        piece = f.read(n)
        if len(piece) < n or f.read(2) != b"\\r\\n":
            raise ValueError("piece incomplete")
        body += piece`],
  ["c", "How long is the body?", "Write `body_length(kind, method, status, headers)`. `kind` is \"request\" or \"response\", `headers` a list of `(name, value)` pairs (upper and lower case as you like). Return a number of bytes, \"chunked\" or \"until closed\". Rules: responses to HEAD and with status 1xx, 204, 304 → 0. `Transfer-Encoding` present: it must be exactly `chunked` (any case), and no `Content-Length` may be there, otherwise `ValueError`. `Content-Length`: only ASCII digits; several identical values are allowed, different ones are a `ValueError`. Neither: request 0, response \"until closed\". The rule for answers without a body comes first.", `def body_length(kind, method, status, headers):
    h = dict(headers)
    if "Transfer-Encoding" in h: return "chunked"
    return int(h.get("Content-Length", 0))`, `B = body_length
assert B("request", "GET", None, []) == 0 and B("response", "GET", 200, []) == "until closed"
assert B("request", "POST", None, [("content-LENGTH", "12")]) == 12
assert B("response", "GET", 200, [("transfer-encoding", "Chunked")]) == "chunked"
assert B("response", "HEAD", 200, [("Content-Length", "500")]) == 0
assert [B("response", "GET", s, [("Content-Length", "5")]) for s in (100, 204, 304, 404)] == [0, 0, 0, 5]
assert B("request", "HEAD", None, [("Content-Length", "3")]) == 3, "only the answer to HEAD has no body"
assert B("request", "POST", None, [("Content-Length", "7"), ("content-length", "7")]) == 7
for h in ([("Content-Length", "7"), ("content-length", "8")], [("Content-Length", "7"), ("Transfer-Encoding", "chunked")],
          [("Transfer-Encoding", "gzip")], [("Content-Length", "+7")], [("Content-Length", "")], [("Content-Length", "1_0")], [("Content-Length", "٣")]):
    try: B("request", "POST", None, h)
    except ValueError: continue
    raise AssertionError(h)`, `def body_length(kind, method, status, headers):
    if kind == "response" and (method == "HEAD" or status < 200 or status in (204, 304)):
        return 0
    lengths = {v.strip() for k, v in headers if k.lower() == "content-length"}
    encodings = [v.strip().lower() for k, v in headers if k.lower() == "transfer-encoding"]
    if encodings:
        if encodings != ["chunked"] or lengths:
            raise ValueError("contradictory or unknown encoding")
        return "chunked"
    if lengths:
        if len(lengths) > 1:
            raise ValueError("different lengths")
        value = lengths.pop()
        if not (value.isascii() and value.isdigit()):
            raise ValueError(f"length {value!r}")
        return int(value)
    return 0 if kind == "request" else "until closed"`],
  ["c", "A small router", "Write the class `Router`. `@router.route(method, pattern)` registers a function; a pattern is a path such as `/stations/{name}/values/{n:int}`: `{x}` matches one non-empty part without `/`, `{x:int}` only ASCII digits and passes an int. `dispatch(method, path)` returns `(status, headers, body)`: the function is called with the parts as keyword arguments (decoded with `unquote` after splitting) and returns the body, status 200. Fixed parts take precedence over variable ones, compared from left to right, no matter in which order they were registered. Unknown path: `(404, {}, None)`. Path known, but method not: `(405, {\"Allow\": \"GET, PUT\"}, None)` with sorted methods of all matching patterns. `HEAD` without a function of its own uses that of `GET` and returns the body None. Ignore everything from `?`.", `class Router:
    def __init__(self): self.routes = {}
    def route(self, method, pattern):
        def deco(f): self.routes[method, pattern] = f; return f
        return deco
    def dispatch(self, method, path):
        f = self.routes.get((method, path))
        return (200, {}, f()) if f else (404, {}, None)`, `r = Router()
@r.route("GET", "/s/{name}")
def one(name): return f"one {name}"
@r.route("GET", "/s/new")
def new(): return "new"
@r.route("PUT", "/s/{name}")
def put(name): return f"put {name}"
@r.route("GET", "/s/{name}/v/{n:int}")
def value(name, n): return (name, n)
@r.route("GET", "/")
def root(): return "root"
assert new() == "new", "the decorator returns the function"
assert r.dispatch("GET", "/s/pier") == (200, {}, "one pier") and r.dispatch("GET", "/s/new")[2] == "new"
assert r.dispatch("GET", "/s/pier/v/12?x=/1")[2] == ("pier", 12) and r.dispatch("GET", "/?a")[2] == "root"
assert r.dispatch("GET", "/s/a%2Fb%20c")[2] == "one a/b c", "split first, then decode"
for p in ("/s", "/s/", "/s/pier/v/x", "/s/pier/v/-1", "/x", "/s/a/b"): assert r.dispatch("GET", p) == (404, {}, None), p
assert r.dispatch("POST", "/s/pier") == (405, {"Allow": "GET, PUT"}, None)
assert r.dispatch("PUT", "/s/new")[2] == "put new", "the fixed pattern has no PUT"
assert r.dispatch("HEAD", "/s/pier") == (200, {}, None) and r.dispatch("HEAD", "/nope")[0] == 404`, `from urllib.parse import unquote
class Router:
    def __init__(self):
        self.routes = []
    def route(self, method, pattern):
        def deco(f):
            self.routes.append((method, pattern.split("/"), f))
            return f
        return deco
    @staticmethod
    def match(pattern, parts):
        if len(pattern) != len(parts):
            return None
        values, rank = {}, []
        for want, part in zip(pattern, parts):
            if want.startswith("{"):
                name, _, kind = want[1:-1].partition(":")
                if not part or kind == "int" and not (part.isascii() and part.isdigit()):
                    return None
                values[name] = int(part) if kind == "int" else unquote(part)
                rank.append(1)
            elif want != part:
                return None
            else:
                rank.append(0)
        return rank, values
    def dispatch(self, method, path):
        parts = path.split("?")[0].split("/")
        found = {}
        for m, pattern, f in self.routes:
            hit = self.match(pattern, parts)
            if hit and (m not in found or hit[0] < found[m][0]):
                found[m] = (*hit, f)
        if not found:
            return 404, {}, None
        use = "GET" if method == "HEAD" and "HEAD" not in found else method
        if use not in found:
            return 405, {"Allow": ", ".join(sorted(found))}, None
        _, values, f = found[use]
        body = f(**values)
        return 200, {}, None if method == "HEAD" else body`],
],
/* == end http-from-scratch == */
/* == requests-httpx == */
'requests-httpx': [
  ["m", "Which time limit does `requests.get(url)` have if none is given?", ["None at all","5 seconds","30 seconds","The one of the server"], 0, "A server that accepts and never answers holds the program for ever."],
  ["m", "What does `read=10` limit in `httpx.Timeout`?", ["The whole duration of the call","The wait for the next piece of the answer","The number of bytes","The time for connecting"], 1, "For a limit on the whole you have to add your own."],
  ["m", "Why one `Client` for many calls?", ["It is the only way to send JSON","It makes calls parallel","It keeps connections open and saves the handshakes","It repeats failed calls by itself"], 2, "In addition it holds common headers, address and time limits."],
  ["m", "Which status is worth a repetition?", ["400","401","404","503"], 3, "The same wrong request stays wrong, an overloaded service recovers."],
  ["m", "A `POST` ends with a `ReadTimeout`. What do you know?", ["Nothing certain: it may have been executed","It was not executed","It was executed","The server has crashed"], 0, "Only the answer is missing. An idempotency key makes repeating safe."],
  ["m", "What is jitter for?", ["It makes the pauses shorter","Clients that failed at the same time do not all come back at the same time","It encrypts the pause","It prevents repetitions"], 1, "Without chance the load comes back as one wave."],
  ["m", "What does `Retry-After: 7` tell the client?", ["To repeat seven times","That the answer is 7 seconds old","To wait 7 seconds before the next attempt","That the page has moved"], 2, "Whoever knows the service best is the service. It can also be a date."],
  ["m", "Three layers each repeat three times. How many calls can arrive at the bottom?", ["3","6","9","27"], 3, "So repeat in one place only."],
  ["m", "What is the difference between `json=` and `data=` with a dict?", ["`json=` sends JSON with a fitting content type, `data=` a form","None","`data=` is faster","`json=` works only with GET"], 0, "An API that expects JSON often answers 422 to a form."],
  ["m", "Why `params=` instead of an f-string for the address?", ["It is shorter","Special characters are encoded, so a value cannot become a further parameter","The address gets encrypted","httpx refuses f-strings"], 1, "`wind & rain` would otherwise be cut off at `&`."],
  ["m", "What does `raise_for_status()` do?", ["It repeats at 5xx","It checks the JSON","It raises an exception at 4xx and 5xx","It raises at every status except 201"], 2, "Without it a 404 is an ordinary answer."],
  ["m", "How does `httpx` behave with redirects by default?", ["It follows up to 20","It raises an exception","It asks the user","It returns the 3xx answer and does not follow"], 3, "Different from `requests`. `follow_redirects=True` switches it on."],
  ["m", "How do you load a 5 GB file?", ["With `client.stream(...)`, piece by piece into a temporary file","With `client.get(url).content`","With a bigger timeout","With `json()`"], 0, "Rename the file only when everything has arrived."],
  ["m", "You leave a loop over a streamed answer early without closing it. What is the consequence?", ["The rest is loaded in the background","The connection stays occupied and is missing in the pool","The server crashes","Nothing at all"], 1, "That is why `with client.stream(...)` is the right form."],
  ["m", "What is a circuit breaker?", ["A limit for memory","A test for certificates","After several failures it stops asking for a while and answers at once","A function that divides requests among servers"], 2, "It spares the service and the patience of your users."],
  ["m", "How do you best test the behaviour at a 503?", ["Overload the real service","Replace `httpx.get` with a mock that returns a dict","Not at all","With a replaced transport whose handler returns 503"], 3, "Everything above the transport is then the real code."],
  ["m", "What does `httpx.HTTPTransport(retries=3)` repeat?", ["Only failed connecting","Every status from 500","Every exception","Only `GET`"], 0, "Status codes and read errors are your own task."],
  ["m", "Where does the code belong that writes a log line for each call?", ["At every place that calls something","In the client: event hook or transport","In the server","In the test"], 1, "Then nobody can forget it."],
  ["m", "Why should a token not be in the address?", ["Addresses may have only 100 characters","It would be encoded","Addresses end up in logs, histories and proxies","The server cannot read it there"], 2, "It belongs in the `Authorization` header."],
  ["m", "Why does a client class for a service raise exceptions of its own?", ["They are faster","httpx exceptions cannot be caught","To hide errors","So that the rest of the program does not depend on the HTTP library"], 3, "`ServiceDown` says what is going on, `ReadTimeout` only how it was noticed."],
  ["o", `from urllib.parse import urlencode
print(urlencode({"q": "wind & rain", "at": ["a", "b"]}, doseq=True))`, ["q=wind+%26+rain&at=a&at=b","q=wind & rain&at=a&at=b","q=wind+%26+rain&at=['a', 'b']","q=wind%20&%20rain&at=a,b"], 0, "The & in the value is encoded, a list becomes several parameters."],
  ["o", `print([min(30, 0.5 * 2 ** n) for n in range(1, 8)])`, ["[1.0, 2.0, 4.0, 8.0, 16.0, 32.0, 64.0]","[1.0, 2.0, 4.0, 8.0, 16.0, 30, 30]","[0.5, 1.0, 2.0, 4.0, 8.0, 16.0, 30]","[1.0, 2.0, 3.0, 4.0, 5.0, 6.0, 7.0]"], 1, "Doubling with an upper limit."],
  ["o", `import random
r = random.Random(0)
p = [r.uniform(0, 4) for _ in range(1000)]
print(min(p) >= 0, max(p) <= 4, 1.8 < sum(p) / 1000 < 2.2)`, ["True True False","False True True","True True True","True False True"], 2, "Full jitter: spread evenly between 0 and the limit, on average half of it."],
  ["o", `calls = []
def flaky():
    calls.append(1)
    if len(calls) < 3: raise ConnectionError
    return "ok"
for attempt in range(5):
    try: print(flaky(), len(calls)); break
    except ConnectionError: pass
else: print("gave up")`, ["gave up","ok 1","ok 5","ok 3"], 3, "The else of the loop runs only without break."],
  ["o", `import json
try:
    json.loads("<h1>502</h1>")
except ValueError as e:
    print(type(e).__name__, e.pos)`, ["JSONDecodeError 0","ValueError 0","JSONDecodeError 1","KeyError 0"], 0, "JSONDecodeError is a ValueError. The error page was no JSON from the first character."],
  ["o", `def layer(f, n=2):
    def g():
        for i in range(n):
            try: return f()
            except OSError:
                if i == n - 1: raise
    return g
count = [0]
def call(): count[0] += 1; raise OSError
try: layer(layer(layer(call)))()
except OSError: print(count[0])`, ["2","8","6","3"], 1, "Two attempts on three layers: 2 · 2 · 2."],
  ["o", `class A(Exception): pass
class B(Exception): pass
def f():
    try: raise A("slow")
    except A as e: raise B("down") from e
try: f()
except B as e: print(e, repr(e.__cause__))`, ["down None","slow A('slow')","down A('slow')","down B('down')"], 2, "With from the cause stays visible for the log."],
  ["o", `limit, got, out = 10, 0, []
for chunk in [b"abcd", b"efgh", b"ijkl", b"mnop"]:
    got += len(chunk)
    if got > limit: print("stop at", got, end=" / "); break
    out.append(chunk)
print(len(b"".join(out)))`, ["stop at 10 / 10","stop at 16 / 12","16","stop at 12 / 8"], 3, "Counting before writing. The third piece goes over the limit."],
  ["o", `from email.utils import parsedate_to_datetime
from datetime import datetime, timezone
d = parsedate_to_datetime("Wed, 21 Oct 2026 07:28:00 GMT")
print((d - datetime(2026, 10, 21, 7, 27, tzinfo=timezone.utc)).total_seconds())`, ["60.0","1.0","TypeError","-60.0"], 0, "Retry-After may also be a date in this format."],
  ["o", `state, fails = "closed", 0
log = []
for ok in [0, 0, 0, 1, 1]:
    if state == "open": log.append("skip"); continue
    fails = 0 if ok else fails + 1
    log.append("ok" if ok else "fail")
    if fails == 3: state = "open"
print(log)`, ["['fail', 'fail', 'fail', 'ok', 'ok']","['fail', 'fail', 'fail', 'skip', 'skip']","['fail', 'fail', 'skip', 'skip', 'skip']","['skip', 'skip', 'skip', 'ok', 'ok']"], 1, "Without a time after which it is tested again it would stay open for ever."],
  ["o", `def auth_flow(request):
    response = yield request | {"token": "old"}
    if response == 401:
        yield request | {"token": "new"}
g = auth_flow({"path": "/x"})
print(next(g)["token"], g.send(401)["token"])`, ["old old","new new","old new","old StopIteration"], 2, "In exactly this way a class for auth works in httpx."],
  ["o", `import urllib.request
r = urllib.request.Request("https://x.example/a", data=b"{}", headers={"Content-Type": "application/json"})
print(r.get_method(), r.host, r.has_header("Content-type"))`, ["GET x.example True","POST https://x.example True","PUT x.example False","POST x.example True"], 3, "With data it becomes a POST. Nothing has been sent yet."],
  ["t", "Which time limits does an HTTP client have, and how do you choose them?", "Waiting for a free connection in the pool, connecting, writing, and reading, where reading means the wait for the next piece, not for the complete answer. I choose connecting short, about three seconds, since a reachable server answers quickly. Reading depends on the service, a little above its 99th percentile. In addition I limit the total duration, for example with `asyncio.timeout`, because a slow server can otherwise send single bytes for hours. The total must be shorter than the time limit of whoever is waiting for my answer. `requests` has no limit by default."],
  ["t", "When and how do you repeat failed calls?", "Only if repeating can help: connection errors, 429, 502, 503 and 504, but not 400 or 404. Only if it is allowed: idempotent methods, or a `POST` with an idempotency key, or if it is certain that nothing arrived. Between the attempts there are exponentially growing pauses with an upper limit and with jitter; `Retry-After` takes precedence. After a few attempts I stop and report it. The repetition sits in exactly one layer so that attempts do not multiply. And I count the repetitions, since many of them are an early sign of a problem."],
  ["t", "Why does a shared client speed up many calls, and what do you have to watch out for?", "Without it every call opens a new connection, with one round trip for TCP and one or two for TLS. A client keeps connections in a pool and uses them again. I create it once at the start and close it at the end. Watch out: the pool is limited, so answers have to be read completely or closed, otherwise connections are missing. Cookies are shared, which matters if calls belong to different users. An idle connection may have been closed by the server, which shows as an error at the next call and is repeated harmlessly for a `GET`."],
  ["t", "What does a circuit breaker do, and how does it differ from repetition?", "Repetition helps against short disturbances: one call fails, the next one works. If a service is down for minutes, each user waits for all the failed attempts, and the service gets additional load. A circuit breaker counts failures. After a certain number it opens and refuses further calls immediately for a while, so that the program can answer quickly with a replacement. After the time has expired it lets a single call through; if that succeeds, it closes, otherwise it stays open. The two complement each other, with the circuit breaker around the repetition."],
  ["t", "How do you test code that calls an HTTP API?", "I replace the lowest layer, the transport, with a function that turns requests into prepared answers: `httpx.MockTransport` or `respx`, for `requests` the library `responses`. Then encoding, headers, status handling and my repetition run for real. I test the unpleasant cases: timeouts, 503 followed by success, HTML instead of JSON, missing fields, and I check what was sent and how often. The pauses are passed in as a function so that no test sleeps. In addition a few tests run regularly against the test environment of the service to notice changes there."],
  ["t", "How do you load a large file reliably over HTTP?", "I use streaming so that only small pieces are in memory. First I check the status and, if present, the announced size against a limit; while reading I count along, since the information may be missing or wrong. I write into a temporary file in the target folder. At the end I compare the length and a checksum, then I rename it atomically. If the connection breaks, I continue with a `Range` header and check that the answer is 206; with 200 I start from the beginning. Time limits apply to each piece, plus one for the whole."],
  ["t", "What do you check in the answer of an API before you use it?", "First the status, usually with `raise_for_status`, treating expected codes such as 404 separately. Then the format: is it JSON at all, since proxies send HTML error pages? Then the content: are the fields there, do types and ranges fit? For that I use a model, for example with `pydantic`, and turn the data into an object of my own at this border. An answer from outside is input like any other. If something does not fit, I raise my own exception with the cause attached and log an excerpt, without secrets or personal data."],
  ["t", "Compare `requests` and `httpx`.", "Both have a similar interface for synchronous calls. `requests` is very widespread and stable, but only synchronous and limited to HTTP/1.1; it has no time limit by default and follows redirects. `httpx` offers a synchronous and an asynchronous client, optional HTTP/2, a default limit of five seconds, and replaceable transports that make testing easy; it does not follow redirects unless asked. Its development has slowed down, and `httpx2` continues it with the same interface. For existing `requests` code there is seldom a reason to change; for `async` I need `httpx` or `aiohttp`."],
  ["t", "How would you build a client class for an external service?", "It gets the HTTP client from outside, so that address, limits and transport can be set and replaced in tests. It has one method per question of my application, with my own types as parameters and results. A private method contains the rules for all calls: limits, repetition, logging, a request number. It translates errors into a few exceptions of its own, separating what the caller can handle, such as “not found”, from a failure of the service. So HTTP details stay in one file, and a change of the interface affects only this one."],
  ["t", "Your program becomes slow because a service it calls has become slow. What do you do?", "In the short term I limit the damage: a shorter time limit, a circuit breaker, and an answer without this service, such as a cached value. Slow calls hold threads and connections, and when all are waiting, parts that do not need the service at all stand still. That is why I give each service its own limited number of places, so-called bulkheads. Then I measure where the time goes: connecting, waiting for the first byte, or the pool. In the long term I consider caching, calling in advance or moving it into a background job, and I talk to the operators."],
  ["c", "Pauses with a budget", "Write `pauses(errors, base, cap, budget, rnd)`. `errors` is a list of the failed attempts, each `(status, retry_after)` with `retry_after` None or seconds; `rnd()` returns a number from 0 to 1. For attempt n (from 1) the pause is `rnd() * min(cap, base * 2 ** (n - 1))`. If `retry_after` is given, the pause is `max` of it and the calculated one. Stop (without this pause) if the sum of the pauses would exceed `budget`, or if the status is not worth a repetition: only 429, 500, 502, 503, 504 and None (connection error). `rnd` is called exactly once per pause calculated, also with `retry_after`. Return `(list of pauses, \"retry\" or \"give up\")`, \"retry\" if all errors were followed by a pause.", `def pauses(errors, base, cap, budget, rnd):
    return [base * 2 ** n for n in range(len(errors))], "retry"`, `half = lambda: 0.5
assert pauses([(503, None)] * 4, 1, 4, 100, half) == ([0.5, 1.0, 2.0, 2.0], "retry")
assert pauses([(429, 7), (429, 0)], 1, 4, 100, half) == ([7, 1.0], "retry")
assert pauses([(503, None), (404, None), (503, None)], 1, 4, 100, half) == ([0.5], "give up")
assert pauses([(None, None)] * 3, 2, 60, 3.0, half) == ([1.0, 2.0], "give up"), "1 + 2 fits exactly, 4 does not"
assert pauses([(503, 60)], 1, 4, 30, half) == ([], "give up"), "longer than the budget: do not wait at all"
assert pauses([], 1, 1, 1, half) == ([], "retry")
n = []
pauses([(429, 7), (400, None)], 1, 1, 100, lambda: n.append(1) or 0.1); assert len(n) == 1`, `def pauses(errors, base, cap, budget, rnd):
    out = []
    for n, (status, retry_after) in enumerate(errors):
        if status not in (None, 429, 500, 502, 503, 504):
            return out, "give up"
        pause = rnd() * min(cap, base * 2 ** n)
        if retry_after is not None:
            pause = max(pause, retry_after)
        if sum(out) + pause > budget:
            return out, "give up"
        out.append(pause)
    return out, "retry"`],
  ["c", "A circuit breaker", "Write the class `Breaker(limit, pause, clock)`. `call(f)` executes `f()` and passes on its result or exception. After `limit` failures (exceptions) in a row the breaker is open: `call` then raises `Open` (define this exception) without executing `f`. As soon as `pause` seconds have passed since opening, the next call is let through as a test: success closes the breaker and resets the counter, failure opens it anew for `pause` seconds. If, during the test call, `call` is called again (inside `f`), it raises `Open`. A success in the closed state resets the counter. The attribute `state` is \"closed\", \"open\" or \"half-open\" (time is up or test is running).", `class Open(Exception): pass
class Breaker:
    state = "closed"
    def __init__(self, limit, pause, clock): self.limit, self.n = limit, 0
    def call(self, f):
        if self.n >= self.limit: raise Open
        try: return f()
        except Exception: self.n += 1; raise`, `t = [0]; b = Breaker(2, 10, lambda: t[0]); ran = []
def bad(): ran.append("bad"); raise KeyError
def good(): ran.append("good"); return 1
def attempt(f):
    try: return b.call(f)
    except (KeyError, Open) as e: return type(e).__name__
assert [attempt(f) for f in (bad, good, bad)] == ["KeyError", 1, "KeyError"] and b.state == "closed", "success resets"
assert attempt(bad) == "KeyError" and b.state == "open"
ran.clear(); t[0] = 9.9; assert attempt(good) == "Open" and ran == []
t[0] = 10; assert b.state == "half-open" and attempt(bad) == "KeyError" and b.state == "open"
t[0] = 19; assert attempt(good) == "Open", "opened anew at 10"
t[0] = 20; inner = []
assert attempt(lambda: inner.append((attempt(good), b.state)) or "ok") == "ok" and inner == [("Open", "half-open")], inner
assert b.state == "closed" and attempt(bad) == "KeyError" and b.state == "closed", "counter begins anew"`, `class Open(Exception):
    pass
class Breaker:
    def __init__(self, limit, pause, clock):
        self.limit, self.pause, self.clock = limit, pause, clock
        self.failures, self.opened, self.testing = 0, None, False
    @property
    def state(self):
        if self.opened is None:
            return "closed"
        if self.testing or self.clock() - self.opened >= self.pause:
            return "half-open"
        return "open"
    def call(self, f):
        state = self.state
        if state == "open" or self.testing:
            raise Open
        self.testing = state == "half-open"
        try:
            result = f()
        except Exception:
            self.failures += 1
            if state == "half-open" or self.failures >= self.limit:
                self.opened = self.clock()
            raise
        else:
            self.failures, self.opened = 0, None
            return result
        finally:
            self.testing = False`],
  ["c", "Continue a download", "Write `download(get, limit, attempts)`. `get(start)` asks for the file from byte `start` (header Range) and returns `(status, total, chunks)`: `total` is the complete size of the file or None, `chunks` an iterator of bytes that may raise `ConnectionError` in the middle; `get` itself may raise it too. Status 206: the pieces continue at `start`. Status 200: the server ignores the range and sends everything from the beginning. Any other status: `RuntimeError(status)`. After a `ConnectionError`, or if the pieces end before `total`, ask again from what you have; at most `attempts` calls of `get`, then `ConnectionError`. If more than `limit` bytes come together, `ValueError`. If `total` changes between two answers, the file has changed: discard everything and begin again from 0 (this counts as an attempt). Return the bytes.", `def download(get, limit, attempts):
    status, total, chunks = get(0)
    return b"".join(chunks)`, `def server(data, breaks, ranges=True, change=None, tell=True):
    asked = []
    def get(start):
        nonlocal data
        asked.append(start); n = breaks.pop(0) if breaks else None
        if n == "refused": raise ConnectionError
        if change and len(asked) == 2: data = change
        body = data[start:] if ranges and start else data
        def chunks():
            for i in range(0, len(body), 3):
                if n is not None and i >= n: raise ConnectionError
                yield body[i:i + 3]
        return (206 if ranges and start else 200), (len(data) if tell else None), chunks()
    return get, asked
D = b"0123456789abcdef"
g, a = server(D, []); assert download(g, 100, 3) == D and a == [0]
g, a = server(D, [6, "refused", 3]); assert download(g, 100, 4) == D and a == [0, 6, 6, 9], a
g, a = server(D, [6], ranges=False); assert download(g, 100, 3) == D, "200: begin again"
g, a = server(D, [6], change=b"NEW FILE, LONGER THAN BEFORE"); assert download(g, 100, 4) == b"NEW FILE, LONGER THAN BEFORE", a
g, a = server(D, [], tell=False); assert download(g, 100, 1) == D
for args, error in (((server(D, [3] * 9)[0], 100, 3), ConnectionError), ((server(D, [])[0], 10, 3), ValueError), ((lambda s: (404, None, iter([])), 9, 3), RuntimeError)):
    try: download(*args)
    except error: continue
    raise AssertionError(error)
short = iter([(200, 6, iter([b"abc"])), (206, 6, iter([b"def"]))]); assert download(lambda s: next(short), 9, 2) == b"abcdef", "ended too early"`, `def download(get, limit, attempts):
    data, known = b"", None
    for _ in range(attempts):
        try:
            status, total, chunks = get(len(data))
            if status not in (200, 206):
                raise RuntimeError(status)
            if data and total != known:
                data, known = b"", None
                if status == 206:
                    continue
            known = total
            if status == 200:
                data = b""
            for chunk in chunks:
                data += chunk
                if len(data) > limit:
                    raise ValueError("too big")
        except ConnectionError:
            continue
        if total is None or len(data) == total:
            return data
    raise ConnectionError(f"gave up after {attempts} attempts")`],
],
/* == end requests-httpx == */
/* == aiohttp-clients == */
'aiohttp-clients': [
  ["m", "300 calls take 200 ms each, 10 run at the same time. How long does it take about?", ["6 seconds","60 seconds","0.2 seconds","30 seconds"], 0, "300 / 10 = 30 rounds of 200 ms each."],
  ["m", "What does `asyncio.Semaphore(10)` limit?", ["The calls per second","How many tasks are inside the block at the same time","The number of tasks that exist","The duration of a call"], 1, "The rate then depends on how fast the answers come."],
  ["m", "Why a limiter in addition to a semaphore?", ["The semaphore does not work with httpx","To save memory","If the service answers faster, the same number at once means more calls per second","For the order of results"], 2, "Number and rate are two different limits."],
  ["m", "Where does the time limit of a call belong when there is a semaphore?", ["Around the semaphore","In a separate task","It makes no difference","Inside, so that waiting for a place does not count"], 3, "Otherwise tasks at the back of the queue fail although nothing is broken."],
  ["m", "What does `httpx.PoolTimeout` tell you?", ["No connection of the pool became free in time","The server is down","DNS is too slow","The answer was too long"], 0, "Often too many tasks with a small pool, or answers that were not closed."],
  ["m", "One of the tasks in `asyncio.gather(*tasks)` raises. What happens to the others?", ["They are cancelled","They go on running, but the exception reaches the caller at once","They are started again","They raise the same exception"], 1, "With a TaskGroup they would be cancelled."],
  ["m", "How do you prevent one 404 from destroying the results of 299 others?", ["With a longer timeout","With `time.sleep`","Catch expected failures in the task and return them as a result","By starting each call in its own process"], 2, "Then only programming errors break everything off."],
  ["m", "Why is `return_exceptions=True` risky?", ["It is slow","It cancels everything","It changes the order","Programming errors such as a TypeError end up among the results without being noticed"], 3, "If you use it, look at the types of the exceptions."],
  ["m", "100,000 addresses. Why not simply `gather`?", ["All tasks and all results are in memory at the same time","`gather` takes at most 1000","The order gets lost","It works only with aiohttp"], 0, "A queue with an upper limit and workers keeps the memory flat."],
  ["m", "What does `await queue.put(x)` do with a full queue?", ["It raises `QueueFull`","It waits until there is room","It discards the oldest element","It makes the queue bigger"], 1, "That is how the slow part brakes the producer: backpressure."],
  ["m", "How do workers learn, from Python 3.13 on, that there is no more work?", ["By a time limit","`queue.get()` returns an empty string","`queue.shutdown()`; `get` raises `QueueShutDown` once the queue is empty","The event loop ends them"], 2, "Before that one puts in a `None` for each worker."],
  ["m", "A worker gets a 429 with `Retry-After: 5`. What is best?", ["Only this worker waits","Repeat at once","Start more workers","All workers wait until the time is up"], 3, "The limit applies to all of you together, not to one worker."],
  ["m", "What is the difference in the time limit between `aiohttp` and `httpx`?", ["`aiohttp` has a `total` for the whole call, `httpx` only limits for single waits","None","`httpx` has 300 seconds in total","`aiohttp` has no limits"], 0, "In httpx you add `asyncio.timeout` for the whole."],
  ["m", "Why must the body be read inside `async with session.get(url) as r`?", ["For reasons of style","At the end of the block the connection is given back","`r` is deleted by the garbage collector","Because `await` is forbidden outside"], 1, "On entering, only the head has been read."],
  ["m", "What happens with `requests.get(url)` inside a coroutine?", ["It becomes asynchronous automatically","A SyntaxError","It blocks the event loop, and all the other tasks stand still","Only this task waits"], 2, "Use an asynchronous client or `asyncio.to_thread`."],
  ["m", "You want to show each result as soon as it is there. What fits?", ["`asyncio.gather`","`asyncio.run`","`asyncio.sleep(0)`","`asyncio.as_completed`"], 3, "gather gives everything back only at the end."],
  ["m", "How many workers do you need for 20 calls per second with a duration of 0.3 s?", ["About 6, plus a reserve","20","60","1"], 0, "Rate × duration, Little’s law."],
  ["m", "A synchronous script has to fetch 200 addresses. What is the smallest change?", ["Rewrite everything to `async`","`ThreadPoolExecutor(10)` with a common client","200 processes","A message broker"], 1, "The number of threads is the limit at the same time."],
  ["m", "Why should one client serve all tasks?", ["Because coroutines cannot see each other otherwise","Because of the GIL","Because of the common pool: connections are used again","Because only one `AsyncClient` is allowed"], 2, "One client per task means a handshake per task."],
  ["m", "Several computers fetch pages from many hosts. How do you keep the limits per host?", ["Each takes random addresses","Each keeps the full limit","With longer timeouts","Divide the addresses by host, one computer is responsible for each host"], 3, "Otherwise the rates of all computers add up at the same host."],
  ["o", `import asyncio
async def f(n): await asyncio.sleep(n / 100); return n
async def main():
    print(await asyncio.gather(f(3), f(1), f(2)), [await t for t in asyncio.as_completed([f(3), f(1), f(2)])])
asyncio.run(main())`, ["[3, 1, 2] [1, 2, 3]","[1, 2, 3] [1, 2, 3]","[3, 1, 2] [3, 1, 2]","[1, 2, 3] [3, 1, 2]"], 0, "gather keeps the order of the input, as_completed the order of becoming ready."],
  ["o", `import asyncio
now = most = 0
async def job(sem):
    global now, most
    async with sem:
        now += 1; most = max(most, now)
        await asyncio.sleep(0)
        now -= 1
async def main():
    sem = asyncio.Semaphore(3)
    await asyncio.gather(*(job(sem) for _ in range(20)))
asyncio.run(main())
print(most)`, ["20","3","1","0"], 1, "Never more than three inside at the same time."],
  ["o", `import asyncio
async def ok(): await asyncio.sleep(0.01); return 1
async def bad(): raise KeyError("x")
async def main():
    r = await asyncio.gather(ok(), bad(), ok(), return_exceptions=True)
    print([type(x).__name__ for x in r])
asyncio.run(main())`, ["KeyError","['int', 'int']","['int', 'KeyError', 'int']","['KeyError']"], 2, "The exception takes the place of the result."],
  ["o", `import asyncio
log = []
async def slow():
    try: await asyncio.sleep(5); log.append("done")
    except asyncio.CancelledError: log.append("cancelled"); raise
async def bad(): raise KeyError
async def main():
    try:
        async with asyncio.TaskGroup() as tg: tg.create_task(slow()); tg.create_task(bad())
    except* KeyError: log.append("caught")
asyncio.run(main()); print(log)`, ["['done', 'caught']","['caught']","['caught', 'cancelled']","['cancelled', 'caught']"], 3, "The group cancels the rest, waits for it, and only then raises."],
  ["o", `gap, nxt, starts = 0.25, 0.0, []
for now in [0.0, 0.0, 0.0, 2.0, 2.1]:
    start = max(now, nxt)
    nxt = start + gap
    starts.append(start)
print(starts)`, ["[0.0, 0.25, 0.5, 2.0, 2.25]","[0.0, 0.0, 0.0, 2.0, 2.1]","[0.0, 0.25, 0.5, 0.75, 1.0]","[0.25, 0.5, 0.75, 2.25, 2.5]"], 0, "At least 0.25 s apart, and after a pause at once again."],
  ["o", `import asyncio
async def main():
    q = asyncio.Queue(maxsize=2); log = []
    async def produce():
        for i in range(4): await q.put(i); log.append(f"p{i}")
        await q.put(None)
    async def work():
        while (x := await q.get()) is not None: log.append(f"w{x}")
    await asyncio.gather(produce(), work())
    print(log.index("w0") < log.index("p3"), sorted(log)[:2], len(log))
asyncio.run(main())`, ["False ['p0', 'p1'] 8","True ['p0', 'p1'] 8","True ['p0', 'w0'] 8","True ['p0', 'p1'] 9"], 1, "With room for two, p3 cannot come before w0."],
  ["o", `import asyncio
async def main():
    async def f(): return 1
    c = f()
    print(type(c).__name__, end=" ")
    print(await c)
asyncio.run(main())`, ["int 1","Task 1","coroutine 1","function 1"], 2, "Without await nothing runs, you only hold a coroutine."],
  ["o", `import asyncio
async def f(n): await asyncio.sleep(n); return n
async def main():
    ts = [asyncio.create_task(f(n)) for n in (0, 0.01, 5)]
    done, pending = await asyncio.wait(ts, timeout=0.5)
    for t in pending: t.cancel()
    print(sorted(t.result() for t in done), len(pending))
asyncio.run(main())`, ["[0, 0.01, 5] 0","TimeoutError","[0] 2","[0, 0.01] 1"], 3, "wait raises nothing when the time is up, it gives back two sets."],
  ["o", `import asyncio
async def main():
    try:
        async with asyncio.timeout(0.01):
            await asyncio.sleep(1)
    except TimeoutError as e:
        print("limit", isinstance(e, OSError))
asyncio.run(main())`, ["limit True","limit False","CancelledError","1"], 0, "From outside it is a TimeoutError, and this is an OSError."],
  ["o", `from concurrent.futures import ThreadPoolExecutor
def f(x):
    if x == 2: raise ValueError(x)
    return x * 10
with ThreadPoolExecutor(3) as ex: fs = {x: ex.submit(f, x) for x in range(4)}
print([type(f.exception()).__name__ if f.exception() else f.result() for f in fs.values()])`, ["ValueError","[0, 10, 'ValueError', 30]","[0, 10, 30]","[0, 10, None, 30]"], 1, "Each future keeps its own result or its own exception.", {"local":"threads"}],
  ["o", `rate, duration = 20, 0.3
import math
print(math.ceil(rate * duration), 20_000 / rate / 60 > 16)`, ["7 True","60 True","6 True","6 False"], 2, "Six at once are enough. And 20,000 calls take almost 17 minutes with any number of workers."],
  ["o", `import asyncio
gate = 0
async def main():
    global gate
    loop = asyncio.get_running_loop(); t0 = loop.time(); out = []
    async def w(i):
        global gate
        if i == 0: gate = max(gate, loop.time() + 0.05)
        await asyncio.sleep(max(0, gate - loop.time()))
        out.append(round((loop.time() - t0) * 20))
    await asyncio.gather(*(w(i) for i in range(3)))
    print(len(out), min(out) >= 1)
asyncio.run(main())`, ["3 False","1 True","0 False","3 True"], 3, "All three wait until the gate opens, although only the first one closed it."],
  ["t", "You have to fetch 100,000 URLs. Describe your design.", "I first clarify which hosts are involved, what they allow, and what is to happen after failures. A producer reads the addresses lazily and puts them into a queue with an upper limit. A fixed number of workers takes them out and shares one client. Per host I limit the number at the same time and the rate. Each call has a time limit and a few repetitions with growing pauses; a 429 brakes all workers. Results are written immediately together with the address, so the memory stays constant and a restart skips what is done. At the end there is a statistic and a list of failures."],
  ["t", "Explain the difference between limiting concurrency and limiting the rate.", "Concurrency is the number of calls that are under way at the same moment, limited by a semaphore or the number of workers. It protects my own resources and prevents calls from piling up when the service becomes slow. The rate is the number of calls started per second, limited by a limiter with a clock, such as a token bucket. It keeps to the agreement with the service. They are connected by the duration: concurrency equals rate times duration. If the duration changes, a fixed concurrency means a different rate, so I use both limits."],
  ["t", "How do `gather`, `TaskGroup`, `as_completed` and `wait` differ?", "`gather` returns all results in the order of the input when all are finished; if one raises, the exception arrives immediately while the others go on running. A `TaskGroup` waits at the end of the block, cancels the rest on the first failure, and collects exceptions in an `ExceptionGroup`; no task is left behind. `as_completed` provides the results in the order in which they become ready. `wait` returns two sets, finished and pending, after a time limit or the first result, and raises nothing itself. For new code with “all or nothing” I take the `TaskGroup`."],
  ["t", "How do you deal with single failures among many parallel requests?", "Expected failures such as a 404, a timeout or an invalid answer I catch inside the task and return as a value together with the address. The remaining tasks go on, and at the end I can count, report and repeat the failures. Unexpected exceptions, programming errors, I let through, so that a `TaskGroup` breaks everything off and I see the error. I never swallow `CancelledError`, since otherwise the program cannot be stopped. `return_exceptions=True` I use only if I then look at the types, because it otherwise hides programming errors."],
  ["t", "Why can too small a connection pool lead to errors although the service is fine?", "If 300 tasks start and the pool allows 10 connections, 290 wait in the client for a free one. In `httpx` this waiting has its own limit, five seconds by default, after which a `PoolTimeout` follows. The service never even saw the request. The same happens if answers from streams are not closed and occupy connections. I therefore limit the number of calls with a semaphore in front of the client, where no clock is running, and choose the pool at least as large as this number. And I make sure that each streamed answer is closed by `async with`."],
  ["t", "What does backpressure mean with a queue between producer and workers?", "The producer is usually faster than the workers, for example when it only reads addresses from a file. With an unlimited queue everything piles up in memory. With `maxsize`, `await queue.put()` waits until there is room, so the slowest part determines the speed of the whole chain. The memory depends only on the size of the queue and the number of workers. The same principle can be continued through several stages. It is important that the producer also learns when the workers have failed, otherwise it waits for ever; a `TaskGroup` around everything solves this."],
  ["t", "When do you choose threads instead of `asyncio` for HTTP calls?", "If the program is synchronous and a moderate number of calls, some dozens at once, is to be made. A `ThreadPoolExecutor` with a common client takes a few lines, works with every library, and the number of threads is the limit. While waiting for the network the GIL is released. `asyncio` pays off with hundreds or thousands at once, with connections that stay open for long, when cancelling and time limits have to work reliably, or if the program is asynchronous anyway. I do not mix the two at random, but separate them at a clear border."],
  ["t", "How do you behave politely as an automatic client?", "I read the documentation and the terms of the service and keep to the limits given; if there are none, I begin slowly. I identify myself in the `User-Agent` with a way of contacting me. I limit the number at once and the rate, observe `Retry-After`, and slow down when answers become slower or errors increase. I do not fetch anything twice: caching, conditional requests with `ETag`, and calls for many at once. I run large jobs at quiet times. And I make sure that a failure on my side, such as a restart loop, does not begin everything anew."],
  ["t", "What do you have to watch out for when a blocking library is used in an asynchronous program?", "A blocking call stops the event loop, and with it all other tasks, time limits included. I first look for an asynchronous alternative. If there is none, I call the function with `asyncio.to_thread`, so that it runs in a pool of threads and the loop stays free. The size of this pool is limited, so many long calls queue up there; for them I create an executor of my own. Such a thread cannot be cancelled from outside, therefore the call itself needs a time limit. The object used must be suitable for several threads."],
  ["t", "Explain how you would find a suitable number of simultaneous requests for an unknown service.", "I look for documented limits and headers that name them, and ask the operators if possible. Without information I begin with one or two and observe duration and errors. As long as the duration stays the same, I increase step by step; if it rises while the throughput does not, the limit has been reached, and more only makes the queue longer. At 429, 503 or timeouts I halve the number and wait. This additive increase and multiplicative decrease is how TCP works too. The number found is an upper limit; I stay below it, since other clients also use the service."],
  ["c", "Fetch politely", "Write `async fetch_all(items, fetch, at_once)`. `fetch(item)` is a coroutine function. Process `items` (any iterable, possibly infinite in length for the memory: take from it only as needed) with at most `at_once` calls at the same time and never more than `at_once` elements taken ahead that are not finished. Yield as an **asynchronous generator** pairs `(item, result)` in the order in which they become ready; an exception derived from `Exception` becomes the result. If the consumer closes the generator early (`aclose`), cancel all calls under way and wait for them.", `import asyncio
async def fetch_all(items, fetch, at_once):
    for item in items:
        yield item, await fetch(item)`, `import asyncio
state = {"now": 0, "most": 0, "taken": 0, "cancelled": 0}
def source(n):
    for i in range(n): state["taken"] += 1; yield i
async def fetch(i):
    state["now"] += 1; state["most"] = max(state["most"], state["now"])
    try:
        await asyncio.sleep(0.03 if i == 0 else 0.001)
        if i == 3: raise KeyError(i)
        return i * 10
    except asyncio.CancelledError: state["cancelled"] += 1; raise
    finally: state["now"] -= 1
async def main():
    got = [x async for x in fetch_all(source(12), fetch, 3)]
    assert sorted(i for i, _ in got) == list(range(12)) and state["most"] == 3, state
    assert isinstance(dict(got)[3], KeyError) and dict(got)[5] == 50 and got[0][0] != 0, "as they become ready"
    state.update(taken=0, now=0); g = fetch_all(source(10**9), fetch, 3)
    for _ in range(4): await anext(g)
    assert state["taken"] <= 7, state["taken"]
    await g.aclose(); assert state["now"] == 0, "wait for the cancelled ones"
    assert [x async for x in fetch_all([], fetch, 3)] == []
asyncio.run(main())`, `import asyncio
async def fetch_all(items, fetch, at_once):
    items, running = iter(items), {}
    async def one(item):
        try:
            return await fetch(item)
        except Exception as e:
            return e
    def fill():
        while len(running) < at_once:
            try:
                item = next(items)
            except StopIteration:
                return
            running[asyncio.ensure_future(one(item))] = item
    try:
        fill()
        while running:
            done, _ = await asyncio.wait(running, return_when=asyncio.FIRST_COMPLETED)
            for task in done:
                item = running.pop(task)
                yield item, task.result()
            fill()
    finally:
        for task in running:
            task.cancel()
        await asyncio.gather(*running, return_exceptions=True)`],
  ["c", "A token bucket", "Write the class `Bucket(rate, size, clock, sleep)`. The bucket begins full with `size` tokens and gains `rate` per second, at most up to `size`. `async take()` takes one token; if there is none, reserve the next one and wait exactly as long as necessary with `await sleep(seconds)` (call it once, and only if the wait is > 0). Several waiting tasks get their tokens one after the other in the order of calling. `pause(seconds)`: for all calls of `take` from now on, no token is given before `clock() + seconds`; at that moment the bucket then contains exactly one token. A shorter pause must not shorten a longer one.", `class Bucket:
    def __init__(self, rate, size, clock, sleep): self.rate, self.sleep = rate, sleep
    async def take(self): await self.sleep(1 / self.rate)
    def pause(self, seconds): pass`, `import asyncio
t, slept = [0.0], []
async def sleep(s): assert s > 0; slept.append(round(s, 6))
async def main():
    b = Bucket(2, 3, lambda: t[0], sleep)
    for _ in range(3): await b.take()
    assert slept == [], "full at the beginning"
    await b.take(); await b.take(); assert slept == [0.5, 1.0], slept
    t[0] = 1.0; slept.clear(); await b.take(); assert slept == [0.5], slept
    t[0] = 100; slept.clear()
    for _ in range(4): await b.take()
    assert slept == [0.5], "not more than size"
    t[0] = 200; slept.clear(); b.pause(10); b.pause(1)
    for _ in range(3): await b.take()
    assert slept == [10, 10.5, 11], slept
    t[0] = 300; slept.clear(); b.pause(1); t[0] = 301.5; await b.take(); await b.take(); assert slept == [], slept
asyncio.run(main())`, `class Bucket:
    def __init__(self, rate, size, clock, sleep):
        self.rate, self.size, self.clock, self.sleep = rate, size, clock, sleep
        self.tokens, self.last = float(size), clock()
    async def take(self):
        now = self.clock()
        if now > self.last:
            self.tokens = min(self.size, self.tokens + (now - self.last) * self.rate)
            self.last = now
        self.tokens -= 1
        wait = self.last - now + max(0, -self.tokens / self.rate)
        if wait > 0:
            await self.sleep(wait)
    def pause(self, seconds):
        until = self.clock() + seconds
        if until > self.last:
            self.tokens, self.last = 1.0, until`],
  ["c", "The first good answer", "Write `async first_good(calls, delay)`. `calls` is a list of coroutine functions without arguments (mirrors of the same service). Start the first one; if it has not finished after `delay` seconds, start the next in addition, and so on. If one fails (Exception), start the next one immediately. Return the first successful result, cancel all the others and wait for them. If all fail, raise `ExceptionGroup(\"all failed\", [...])` with the exceptions in the order of `calls`. If the call itself is cancelled, cancel all running ones too.", `import asyncio
async def first_good(calls, delay):
    for c in calls:
        try: return await asyncio.wait_for(c(), delay)
        except Exception: pass`, `import asyncio
log = []
def c(name, seconds, error=None):
    async def f():
        log.append(name)
        try: await asyncio.sleep(seconds)
        except asyncio.CancelledError: log.append("-" + name); raise
        if error: raise error
        return name
    return f
async def main():
    assert await first_good([c("a", 0.001), c("b", 0.001)], 0.2) == "a" and log == ["a"], log
    log.clear(); assert await first_good([c("a", 5), c("b", 0.001), c("c", 0)], 0.03) == "b" and log == ["a", "b", "-a"], log
    log.clear(); assert await first_good([c("a", 0.06), c("b", 5)], 0.02) == "a" and log == ["a", "b", "-b"], "the first may still win"
    log.clear(); assert await asyncio.wait_for(first_good([c("a", 0, KeyError("a")), c("b", 0.001)], 30), 2) == "b", "failed: at once"
    try: await first_good([c("a", 0.03, KeyError("a")), c("b", 0, OSError("b"))], 0.005)
    except ExceptionGroup as g: assert [type(e) for e in g.exceptions] == [KeyError, OSError]
    else: raise AssertionError("group")
    log.clear(); t = asyncio.create_task(first_good([c("a", 5), c("b", 5)], 0.01)); await asyncio.sleep(0.06); t.cancel()
    try: await t
    except asyncio.CancelledError: assert sorted(log) == ["-a", "-b", "a", "b"], log
asyncio.run(main())`, `import asyncio
async def first_good(calls, delay):
    waiting, tasks, running = list(calls), [], set()
    try:
        while waiting or running:
            if waiting:
                task = asyncio.ensure_future(waiting.pop(0)())
                tasks.append(task)
                running.add(task)
            start_next = False
            while running and not start_next:
                done, running = await asyncio.wait(running, timeout=delay if waiting else None,
                                                   return_when=asyncio.FIRST_COMPLETED)
                for task in done:
                    if not task.exception():
                        return task.result()
                start_next = bool(waiting)
        raise ExceptionGroup("all failed", [t.exception() for t in tasks])
    finally:
        left = [t for t in tasks if not t.done()]
        for t in left:
            t.cancel()
        await asyncio.gather(*left, return_exceptions=True)`],
],
/* == end aiohttp-clients == */
/* == tls-certificates == */
'tls-certificates': [
  ["m", "What is the real danger of `verify=False`?", ["You no longer know with whom you are encrypting, somebody in between can read everything","The data is sent as plain text","The server refuses the connection","The connection falls back to HTTP/1.0"], 0, "Encryption without checking protects only against passive listeners."],
  ["m", "What does TLS promise?", ["That the server is honest","That nobody reads or changes the data and that the name of the other side is right","That nobody sees which address you talk to","That the data arrives"], 1, "A fraudulent site can have a valid certificate for its own name."],
  ["m", "What is in a certificate?", ["The private key of the server","The password of the CA","A name, a public key, a period of validity, and the signature of an issuer","The data of the connection"], 2, "It is public. The private key belonging to it stays on the server."],
  ["m", "Why does your computer trust a root certificate?", ["Because it was signed by another CA","Because it is especially long","Because the server says so","Because it lies in a list that was delivered with the system or a package"], 3, "A root signs itself. There is no further proof, only the decision for the list."],
  ["m", "What must be checked besides the chain and validity?", ["That the called name appears in the certificate","That the certificate is in English","That the server runs Linux","That the port is 443"], 0, "Otherwise any valid certificate for any other domain would do."],
  ["m", "A private CA has signed the internal server. What do you do in the client?", ["`verify=False`","`ctx.load_verify_locations(\"ca.pem\")`","Copy the private key of the CA","Use HTTP"], 1, "The check stays switched on, only the list grows."],
  ["m", "It works in the browser, in Python: “unable to get local issuer certificate”. Frequent cause?", ["Python is too old for HTTPS","The certificate has expired","The server does not send its intermediate certificate, and the browser gets it by itself","The port is wrong"], 2, "`openssl s_client -showcerts` shows what is really sent."],
  ["m", "What does “Hostname mismatch” mean?", ["The certificate has expired","DNS is broken","The CA is unknown","The name you called is not in the certificate"], 3, "Often you call by an IP address or a short name."],
  ["m", "A small device reports “certificate is not yet valid” for all sites after a power failure. Cause?", ["Its clock is wrong","The Wi-Fi is too slow","All sites have been hacked","TLS 1.3 is missing"], 0, "Validity is compared with the clock of the device."],
  ["m", "What is `ssl.create_default_context(ssl.Purpose.CLIENT_AUTH)` for?", ["For clients that call servers","For a server","For self-signed certificates","For tests without checking"], 1, "The purpose names what is to be checked: clients."],
  ["m", "What is mutual TLS?", ["Two encryptions one after the other","TLS over UDP","The client identifies itself with a certificate too","Client and server share a key file"], 2, "The server needs `CERT_REQUIRED` and a CA to check against."],
  ["m", "A client has a valid certificate with the name “pier”. What does that prove?", ["That it may do everything","That it is not infected","That its password is right","Who it is; what it may do you have to check separately"], 3, "Authentication is not authorisation."],
  ["m", "With mTLS and TLS 1.3 the certificate of the client is missing. When does the client notice?", ["Only at the first reading after the handshake","At DNS","Already when creating the context","Never"], 0, "For the client the handshake is finished before the server has checked."],
  ["m", "What belongs in a Git repository?", ["The private key, if the repository is private","At most the public root certificate of your CA","The key of the CA","All of it, encrypted with base64"], 1, "Whoever has a private key can pretend to be its owner."],
  ["m", "A private key has leaked. What is to be done?", ["Delete the file from the repository","Change the password of the server","Create a new key and certificate and have the old one revoked","Wait until it expires"], 2, "It is in the history and in copies. Deleting makes nothing undone."],
  ["m", "How should you watch over the expiry of certificates?", ["With an entry in the calendar","By looking at the file on the disk","Not at all, automation never fails","Connect regularly from outside, read `notAfter`, warn early"], 3, "The file may be new while the server still uses the old one."],
  ["m", "What does “forward secrecy” mean?", ["If the server’s key is stolen later, recorded connections still cannot be decrypted","Data is sent in advance","The key is valid for ever","The certificate is renewed automatically"], 0, "For each connection fresh keys are generated and then discarded."],
  ["m", "Who usually does TLS for a Python web service on the internet?", ["Each function by itself","A proxy such as nginx or Caddy, or the load balancer","The database","The browser alone"], 1, "They also take care of renewal and of HTTP/2 and 3."],
  ["m", "How do you test HTTPS code cleanly?", ["With `verify=False`","Only in production","With a CA for tests, for example from `trustme`","With HTTP instead of HTTPS"], 2, "Then the same code with checking runs in the test."],
  ["m", "Which environment variable makes Python’s default context use another file with roots?", ["`PYTHONPATH`","`HTTPS_PROXY`","`TLS_VERIFY`","`SSL_CERT_FILE`"], 3, "For `requests` it is `REQUESTS_CA_BUNDLE`."],
  ["o", `import ssl
c = ssl.create_default_context()
print(c.verify_mode.name, c.check_hostname)`, ["CERT_REQUIRED True","CERT_OPTIONAL True","CERT_NONE False","CERT_REQUIRED False"], 0, "The default for clients checks everything.", {"local":"ssl"}],
  ["o", `import ssl
c = ssl.create_default_context()
try:
    c.verify_mode = ssl.CERT_NONE
    print("off")
except ValueError:
    print("refused", c.verify_mode.name)`, ["off","refused CERT_REQUIRED","refused CERT_NONE","SSLError"], 1, "As long as the name is to be compared, checking cannot be switched off.", {"local":"ssl"}],
  ["o", `import ssl
c = ssl.create_default_context(ssl.Purpose.CLIENT_AUTH)
print(c.verify_mode.name, c.check_hostname)`, ["CERT_REQUIRED True","CERT_REQUIRED False","CERT_NONE False","CERT_OPTIONAL False"], 2, "A server does not demand a certificate from clients by default.", {"local":"ssl"}],
  ["o", `import ssl
a = ssl.cert_time_to_seconds("Jan  1 00:00:00 2027 GMT")
b = ssl.cert_time_to_seconds("Mar  1 00:00:00 2027 GMT")
print((b - a) / 86400)`, ["60.0","5097600.0","2.0","59.0"], 3, "January has 31 days, February 28 in 2027.", {"local":"ssl"}],
  ["o", `import ssl
E = ssl.SSLCertVerificationError
print(issubclass(E, ssl.SSLError), issubclass(E, OSError), issubclass(E, ValueError))`, ["True True True","True True False","True False True","False True False"], 0, "So a broad `except ValueError` can swallow a certificate error too.", {"local":"ssl"}],
  ["o", `import ssl
c = ssl.SSLContext(ssl.PROTOCOL_TLS_CLIENT)
print(c.verify_mode.name, c.check_hostname, len(c.get_ca_certs()))`, ["CERT_NONE False 0","CERT_REQUIRED True 0","CERT_REQUIRED True 150","CERT_OPTIONAL True 0"], 1, "It checks, but knows no roots yet: nothing would be accepted.", {"local":"ssl"}],
  ["o", `import ssl
c = ssl.create_default_context()
print(c.minimum_version >= ssl.TLSVersion.TLSv1_2, ssl.TLSVersion.TLSv1_3 > ssl.TLSVersion.TLSv1_2)`, ["False True","True False","True True","False False"], 2, "Older versions than 1.2 are refused by default.", {"local":"ssl"}],
  ["o", `import ssl
pem = ssl.DER_cert_to_PEM_cert(b"abc")
print(pem.splitlines())`, ["['abc']","['-----BEGIN PRIVATE KEY-----', 'YWJj', '-----END PRIVATE KEY-----']","['YWJj']","['-----BEGIN CERTIFICATE-----', 'YWJj', '-----END CERTIFICATE-----']"], 3, "PEM is only base64 between two lines. It is not encrypted.", {"local":"ssl"}],
  ["o", `cert = {"subject": ((("countryName", "IN"),), (("commonName", "pier"),)), "subjectAltName": (("DNS", "a.example"), ("DNS", "b.example"))}
print(dict(x[0] for x in cert["subject"])["commonName"], [v for k, v in cert["subjectAltName"] if k == "DNS"])`, ["pier ['a.example', 'b.example']","IN ['a.example']","pier ['DNS', 'DNS']","KeyError"], 0, "This is the shape of getpeercert(): tuples in tuples."],
  ["o", `def match(name, pattern):
    if not pattern.startswith("*."): return name == pattern
    first, _, rest = name.partition(".")
    return bool(first) and rest == pattern[2:]
print(match("a.x.org", "*.x.org"), match("a.b.x.org", "*.x.org"), match("x.org", "*.x.org"))`, ["True True True","True False False","True True False","True False True"], 1, "A wildcard replaces exactly one part of the name."],
  ["o", `import hashlib, hmac
pinned = hashlib.sha256(b"cert of the printer").hexdigest()
seen = [b"cert of the printer", b"another cert"]
print([hmac.compare_digest(hashlib.sha256(c).hexdigest(), pinned) for c in seen])`, ["[True, True]","[False, False]","[True, False]","[False, True]"], 2, "A fingerprint accepts exactly this certificate and no other."],
  ["o", `life = [398, 200, 100, 47]
print([round(d * 2 / 3) for d in life], sum(3650 / d for d in life[-1:]) > 70)`, ["[265, 133, 67, 31] False","[133, 67, 33, 16] True","[398, 200, 100, 47] True","[265, 133, 67, 31] True"], 3, "After two thirds one renews. With 47 days that is more than 70 certificates in ten years."],
  ["t", "Why is `verify=False` dangerous although the connection is encrypted?", "Encryption protects the content from everybody except the partner with whom the keys were agreed on. Without checking the certificate I do not know who that is. Somebody who controls the Wi-Fi, DNS or a router can answer in the name of the server, decrypt everything, read or change it, and pass it on through a second connection. Neither side notices anything. In this way passwords and tokens can be stolen. The right solution is to repair the cause: load the private CA, complete the chain, or use the right name. Afterwards I replace secrets that travelled over such connections."],
  ["t", "How does a client check the certificate of a server?", "The server sends its certificate and the intermediate ones. The client builds a chain from it up to a root that lies in its list of trusted ones. It checks each signature, each period of validity against its clock, and whether the issuers are allowed to issue certificates. Then it compares the called name with the names in the certificate. Finally the server proves in the handshake with a signature that it has the private key belonging to it, since the certificate itself is public and could be copied by anyone. If one check fails, the connection is broken off before data flows."],
  ["t", "Your program reports `CERTIFICATE_VERIFY_FAILED`. How do you proceed?", "I read the exact reason in the message. For “unable to get local issuer certificate” I look with `openssl s_client -showcerts` whether the server sends the complete chain; if not, the server has to be repaired. If it is a private CA, I load its root into the context. For “Hostname mismatch” I check by which name I am calling. For “expired” I check the certificate and the clock of the computer. For “self-signed” I ask who is really answering, for example a company proxy. I never switch the check off, not even for a short time, since such things stay."],
  ["t", "What is mTLS, and when would you use it?", "In mutual TLS the client also identifies itself with a certificate, which the server checks against a CA. This replaces shared passwords or tokens: the private key never leaves the client, and each client can be blocked individually. It suits communication between services, devices such as measuring stations, and partners with whom one exchanges data by machine. The effort lies in issuing, distributing and renewing the certificates, so it needs automation. It proves the identity; what this identity may do has to be checked by the application. For normal users in a browser it is too cumbersome."],
  ["t", "How do you run a private CA responsibly?", "The key of the root is kept offline or in a hardware module and signs only an intermediate CA, which issues the certificates for servers. The root certificate is distributed to all clients, by system management or in base images. Certificates are short-lived and renewed automatically, for example by ACME with a tool such as step-ca. If possible the CA is limited to internal names, so that a theft does not make it possible to imitate the whole internet. There is a list of what has been issued, and a plan for replacing the root before it expires."],
  ["t", "Describe the difference between certificate, public key and private key.", "The two keys belong together mathematically: what is signed with the private one can be checked with the public one. The private one stays on the server and proves its identity. The public one may be known to everyone, but by itself says nothing about whom it belongs to. That is what the certificate is for: a document that links the public key with a name and a period, signed by a CA. So certificates can be passed on without risk, while the private key must never appear in repositories, images or logs. If it leaks, a new pair is needed."],
  ["t", "How do you prevent an outage caused by an expired certificate?", "First automation: certificates are issued and renewed by a tool, long before they expire, and the server reads the new ones without manual work. Second, monitoring from outside: a job connects every day to each host as a client would, reads the date of expiry, and reports if less than a third of the lifetime remains. This finds cases in which the file was renewed but the service was not reloaded. Third, a list of all certificates, including internal ones, clients, and the CA itself. Since lifetimes are becoming ever shorter, renewing by hand is no longer realistic."],
  ["t", "Where do you terminate TLS, at the proxy or in the application?", "For services on the internet I let a proxy or load balancer do it: it is proven, renews certificates, and supports HTTP/2 and 3. The application behind it speaks HTTP, at best only on the same machine. If the way from there leads through a network, I encrypt this section as well, often with mTLS, since internal networks are not automatically trustworthy. In the application itself I terminate TLS if it has to know the identity of the client certificate directly, or if there is no proxy, as on a device. The application must trust forwarded headers only from the proxy."],
  ["t", "How do you find and remove all places where checking is switched off?", "I search for `verify=False`, `CERT_NONE`, `check_hostname = False`, `ssl=False` and environment variables that have the same effect. For each place I find out the cause, usually a private CA, a call by IP, or an incomplete chain, and repair it there. All clients get their context from one common function that loads the CA. For tests I use a CA for tests. Then I switch on a rule of the linter, such as `S501` in Ruff, so that nothing new is added. Secrets that were sent over unchecked connections are replaced."],
  ["t", "What does TLS not protect against?", "Not against a dishonest or hacked server: it says who, not how trustworthy. Not against errors in the application, such as injection or missing permissions. Addresses, usually the name of the host, and the amount and time of the traffic remain visible to observers. After decryption, at the proxy or in logs, the data lies there in plain text. If the computer of one side is infected or an additional root has been installed there, somebody can read along. And if a private key is stolen, the thief can pretend to be the server until the certificate is no longer valid."],
  ["c", "Does the name match?", "Write `name_matches(host, names)` as a client checks it. `names` are the DNS entries of the certificate. Upper and lower case do not matter, one dot at the end of `host` is ignored. An entry `*.example.org` matches exactly one non-empty further part in front (`a.example.org`, not `example.org`, not `a.b.example.org`). `*` is valid only as the complete first part and only if at least two further parts follow (`*.org` and `a*.example.org` never match anything). If `host` is an IP address (use `ipaddress`), DNS entries never match, not even an identical text. Empty hosts: False.", `def name_matches(host, names):
    import fnmatch
    return any(fnmatch.fnmatch(host, n) for n in names)`, `M = name_matches
assert M("api.example.org", ["x.org", "api.example.org"]) and M("API.Example.org.", ["api.EXAMPLE.org"])
assert M("a.example.org", ["*.example.org"]) and not M("example.org", ["*.example.org"])
assert not M("a.b.example.org", ["*.example.org"]) and not M(".example.org", ["*.example.org"])
assert not M("example.org", ["*.org"]) and not M("abc.example.org", ["a*.example.org"]) and not M("a.b.org", ["a.*.org"])
assert not M("10.0.0.1", ["10.0.0.1"]) and not M("10.0.0.1", ["*.0.0.1"]) and not M("::1", ["::1"])
assert not M("evil-example.org", ["example.org"]) and not M("a[b].example.org", ["a[b].example.com"])
assert not M("", ["", "*.example.org"]) and not M("x", []) and M("localhost", ["localhost"])`, `import ipaddress
def name_matches(host, names):
    host = host.lower().removesuffix(".")
    if not host:
        return False
    try:
        ipaddress.ip_address(host)
        return False
    except ValueError:
        pass
    first, _, rest = host.partition(".")
    for name in names:
        name = name.lower()
        if "*" not in name:
            if name == host:
                return True
            continue
        star, _, tail = name.partition(".")
        if star == "*" and "*" not in tail and "." in tail and first and rest == tail:
            return True
    return False`],
  ["c", "Check a chain", "Certificates are dicts with `subject`, `issuer`, `begin`, `end` (numbers), `ca` (bool), `key`, `signed_by` (key of the issuer). Write `check(chain, roots, now)`. `chain[0]` is the certificate of the server, the others are intermediate ones in any order, perhaps with superfluous ones. `roots` is a list of trusted certificates. Return \"ok\" or the first reason: go from the server upwards; for each certificate (the root included) first check `begin <= now <= end`, otherwise \"expired\" or \"not yet valid\". Then look for the issuer: a certificate whose `subject` equals `issuer`, whose `key` equals `signed_by`, and which has `ca` True, first in `roots`, then in the intermediate ones. Found in the roots: check its time, done. None found: \"self-signed\" if `subject == issuer` and `signed_by == key`, otherwise \"unknown issuer\". Loops must not run for ever (\"unknown issuer\").", `def check(chain, roots, now):
    return "ok" if chain[-1]["issuer"] in [r["subject"] for r in roots] else "unknown issuer"`, `def C(s, i, k, by, ca=False, b=0, e=100): return dict(subject=s, issuer=i, key=k, signed_by=by, ca=ca, begin=b, end=e)
root = C("Root", "Root", "R", "R", True); mid = C("Mid", "Root", "M", "R", True); leaf = C("srv", "Mid", "S", "M")
assert check([leaf, mid], [root], 50) == "ok" and check([leaf, C("X", "Y", "x", "y", True), mid], [root], 50) == "ok"
assert check([leaf], [root], 50) == "unknown issuer", "intermediate is missing"
assert check([leaf, mid], [], 50) == "unknown issuer" and check([leaf], [mid], 50) == "ok"
assert check([C("srv", "srv", "S", "S")], [root], 50) == "self-signed"
assert check([leaf, mid], [root], 101) == "expired" and check([C("srv", "Mid", "S", "M", b=60), mid], [root], 50) == "not yet valid"
assert check([leaf, mid], [C("Root", "Root", "R", "R", True, e=40)], 50) == "expired", "the root too"
assert check([C("evil", "srv", "E", "S"), leaf, mid], [root], 50) == "unknown issuer", "srv is no CA"
assert check([C("srv", "Mid", "S", "fake"), mid], [root], 50) == "unknown issuer", "wrong signature"
a, b = C("A", "B", "a", "b", True), C("B", "A", "b", "a", True); assert check([C("s", "A", "s", "a"), a, b], [root], 50) == "unknown issuer"`, `def check(chain, roots, now):
    def time(c):
        return "expired" if now > c["end"] else "not yet valid" if now < c["begin"] else None
    def issuer(c, among):
        for x in among:
            if x["ca"] and x["subject"] == c["issuer"] and x["key"] == c["signed_by"]:
                return x
    current, middle = chain[0], list(chain[1:])
    while True:
        if problem := time(current):
            return problem
        if root := issuer(current, roots):
            return time(root) or "ok"
        above = issuer(current, middle)
        if above is None:
            itself = current["subject"] == current["issuer"] and current["signed_by"] == current["key"]
            return "self-signed" if itself else "unknown issuer"
        middle.remove(above)
        current = above`],
  ["c", "Find switched-off checks", "Write `find_unsafe(source)`. Search Python source with `ast` and return a sorted list `(line, what)`: `\"verify\"` for a keyword argument `verify=False` in any call; `\"ssl\"` for a keyword argument `ssl=False`; `\"hostname\"` for an assignment of `False` to an attribute `check_hostname`; `\"mode\"` for an assignment of an attribute or name `CERT_NONE` (such as `ssl.CERT_NONE`) to an attribute `verify_mode`; `\"unverified\"` for every use of an attribute or name `_create_unverified_context`. Only real code counts, not comments or strings. For calls the line of the keyword's value counts. Annotated assignments need not be considered.", `def find_unsafe(source):
    return [(i, "verify") for i, l in enumerate(source.splitlines(), 1) if "verify=False" in l]`, `src = '''import ssl, httpx  # verify=False
text = "verify=False"
httpx.get(url,
          verify = False)
c = httpx.Client(verify=ctx); d = httpx.Client(verify=0)
ctx.check_hostname = False
ctx.verify_mode = ssl.CERT_NONE
a.verify_mode = CERT_NONE; b.check_hostname = True
session.get(u, ssl=False)
ssl._create_default_https_context = ssl._create_unverified_context
check_hostname = False
x.check_hostname = y.check_hostname = False
ctx.verify_mode = ssl.CERT_REQUIRED
def f(verify=False): pass
'''
got = find_unsafe(src)
assert got == [(4, "verify"), (6, "hostname"), (7, "mode"), (8, "mode"), (9, "ssl"), (10, "unverified"), (12, "hostname"), (12, "hostname")], got
assert find_unsafe("") == [] and find_unsafe("f(**{'verify': False})") == []`, `import ast
def find_unsafe(source):
    out = []
    def called(node):
        return node.attr if isinstance(node, ast.Attribute) else node.id if isinstance(node, ast.Name) else None
    def is_false(node):
        return isinstance(node, ast.Constant) and node.value is False
    for node in ast.walk(ast.parse(source)):
        if isinstance(node, ast.Call):
            for k in node.keywords:
                if k.arg in ("verify", "ssl") and is_false(k.value):
                    out.append((k.value.lineno, k.arg))
        elif isinstance(node, ast.Assign):
            for target in node.targets:
                if not isinstance(target, ast.Attribute):
                    continue
                if target.attr == "check_hostname" and is_false(node.value):
                    out.append((node.lineno, "hostname"))
                if target.attr == "verify_mode" and called(node.value) == "CERT_NONE":
                    out.append((node.lineno, "mode"))
        if called(node) == "_create_unverified_context":
            out.append((node.lineno, "unverified"))
    return sorted(out)`],
],
/* == end tls-certificates == */
/* == web-scraping == */
'web-scraping': [
  ["m", "You need data from a website. What do you check first?", ["Whether there is an API, a download or embedded JSON","Which browser the operators use","Whether Playwright is installed","How many IP addresses you can use"], 0, "Structured sources are more reliable and cause both sides less work."],
  ["m", "Why not take HTML apart with regular expressions?", ["They are forbidden for HTML","HTML is a nested tree, and small changes in notation break the pattern","They are slower than a browser","They cannot find digits"], 1, "Line breaks, attributes in another order or tags that were not closed are enough."],
  ["m", "Which way to a table column is the most stable?", ["The seventh `td` of the page","`div > div:nth-child(3)`","The position of the heading with the right name in the header row","The colour of the cell"], 2, "Then columns may be added or moved."],
  ["m", "What is the worst result of a changed page?", ["An exception","An empty log","A 404","Wrong data that look right and that nobody notices"], 3, "That is why structure, values and quantity are checked."],
  ["m", "What does `soup.select_one(\"#x\")` return if nothing is found?", ["`None`","An empty string","An empty list","An exception"], 0, "The error then shows only at the next access, as AttributeError."],
  ["m", "Why separate fetching and parsing?", ["To need two computers","The parsing can then be tested with saved pages, and old pages can be read again","Because of the GIL","It is a rule of robots.txt"], 1, "Bytes in, data out: a pure function."],
  ["m", "`httpx` gets only `<div id=\"app\"></div>`. What does this mean?", ["The site is broken","The encoding is wrong","JavaScript builds the content in the browser","You have been blocked for certain"], 2, "First look in the network tab for where the data come from."],
  ["m", "What is right when waiting in Playwright?", ["`time.sleep(3)` after each click","Load the page three times","Not at all","Wait for the element that you need, with an upper limit"], 3, "Fixed pauses are sometimes too short and usually too long."],
  ["m", "What is `robots.txt`?", ["A request to automatic programs which areas they should not visit","A technical lock","A list of all pages","A licence for the content"], 0, "It does not prevent anything, but whoever ignores it acts in bad faith."],
  ["m", "What should the `User-Agent` of your program contain?", ["That of a widespread browser","An honest name and a way of contacting you","Your password","Nothing at all"], 1, "Then the operators can write to you instead of blocking you."],
  ["m", "A site suddenly answers with a CAPTCHA. What do you do?", ["Use a service that solves it","Change the IP address","Stop and ask the operators","Fetch faster before it gets worse"], 2, "It says that automatic access is not wanted here."],
  ["m", "What is the use of `If-None-Match` with a stored `ETag`?", ["The page is compressed","The page is encrypted","The server allows more requests","If nothing has changed, 304 comes without a body"], 3, "It costs both sides almost nothing."],
  ["m", "Why give the parser `r.content` instead of `r.text`?", ["It can then take the encoding that the page itself names into account","It is shorter","`r.text` contains no tags","`content` is already parsed"], 0, "Otherwise umlauts may be broken if the header is missing."],
  ["m", "Data are publicly visible on a page. May you use them for anything?", ["Yes, public means free","No, terms of use, copyright and data protection still apply","Yes, if robots.txt is missing","Only if you copy them by hand"], 1, "Possible, allowed and fair are three different things."],
  ["m", "When is Scrapy worthwhile?", ["For a single page a day","For pages that need JavaScript","For thousands of pages, since queue, limits, repetition and cache are included","For reading CSV files"], 2, "For small things `httpx` and BeautifulSoup are enough."],
  ["m", "What do you do with relative links such as `../a?x=1`?", ["Ignore them","Put the domain in front as text","Remove the dots","`urljoin(page, href)`"], 3, "It observes the path of the page, `..`, and complete addresses."],
  ["m", "The tide table changes once a day. How often do you fetch it?", ["About once a day, with an ETag","Every ten seconds, to be up to date","Every minute","As often as the server allows"], 0, "The rhythm is determined by the data, not by your computer."],
  ["m", "Why always name the parser in `BeautifulSoup(html, \"lxml\")`?", ["Otherwise it reads only the first line","Parsers repair broken HTML differently, and the default depends on what is installed","Otherwise it loads images","It is needed for CSS"], 1, "Without it the result could be different on another computer."],
  ["m", "A page answers with 200, but contains no table. What is probable?", ["The table is empty","HTTP is wrong","A login page, a consent banner or a block","The parser is too old"], 2, "Status 200 says only that something came."],
  ["m", "What belongs in the calculation before you build 50 scrapers?", ["Only the time for writing","The number of tags","The price of the domain","The constant maintenance, since each one breaks some day"], 3, "A paid API or an agreement is often cheaper."],
  ["o", `from urllib.parse import urljoin
p = "https://h.example/tides/today"
print(urljoin(p, "pier"), urljoin(p, "/a"), urljoin(p, "https://x.org/b"))`, ["https://h.example/tides/pier https://h.example/a https://x.org/b","https://h.example/tides/today/pier https://h.example/a https://x.org/b","https://h.example/pier https://h.example/tides/a https://x.org/b","https://h.example/tides/pier https://h.example/tides/a https://h.example/b"], 0, "Like in a folder: the last part is replaced."],
  ["o", `from urllib.robotparser import RobotFileParser
r = RobotFileParser()
r.parse("User-agent: *\\nDisallow: /search\\nCrawl-delay: 2".splitlines())
print(r.can_fetch("gull", "https://h.example/search?q=1"), r.can_fetch("gull", "https://h.example/tides"), r.crawl_delay("gull"))`, ["True True 2","False True 2","False False 2","False True None"], 1, "/search with everything after it is not wanted."],
  ["o", `from urllib.robotparser import RobotFileParser
r = RobotFileParser()
r.parse("User-agent: gull\\nDisallow: /\\n\\nUser-agent: *\\nDisallow:".splitlines())
print(r.can_fetch("gull/2.1", "https://h.example/a"), r.can_fetch("other", "https://h.example/a"))`, ["True True","True False","False True","False False"], 2, "The group for the name applies. An empty Disallow forbids nothing."],
  ["o", `from html.parser import HTMLParser
class P(HTMLParser):
    out = []
    def handle_starttag(self, tag, attrs): self.out.append(tag)
    def handle_data(self, d): self.out.append(d.strip())
P().feed("<tr><td>06:12<td>3.4 m")
print(P.out)`, ["['tr', 'td', '06:12', '/td', 'td', '3.4 m']","['06:12', '3.4 m']","[]","['tr', 'td', '06:12', 'td', '3.4 m']"], 3, "The parser of the standard library reports events, tags do not have to be closed."],
  ["o", `import re
html = '<td class="h">3.4</td>\\n<td>0.6\\n</td><td>1.2</td>'
print(re.findall(r"<td>(.*?)</td>", html))`, ["['1.2']","['3.4', '0.6', '1.2']","['0.6', '1.2']","[]"], 0, "An attribute and a line break, and two of three values are missing. Without an error."],
  ["o", `import html
print(html.unescape("Tom &amp; Kim &lt;3 &euro;5"), html.escape("<b>"))`, ["Tom &amp; Kim <3 €5 <b>","Tom & Kim <3 €5 &lt;b&gt;","Tom & Kim &lt;3 €5 &lt;b&gt;","Tom & Kim <3 5 <b>"], 1, "A real parser does unescaping for you."],
  ["o", `from urllib.parse import urldefrag, urlsplit
u = urldefrag("https://H.example/a?x=1#now")
print(u.url, u.fragment, urlsplit("https://H.example/a").hostname)`, ["https://h.example/a?x=1 now h.example","https://H.example/a now H.example","https://H.example/a?x=1 now h.example","https://H.example/a?x=1#now now h.example"], 2, "The fragment points inside the page, so for a list of seen pages it is removed."],
  ["o", `titles = ["Year", "Time", "Height"]
row = ["2026", "06:12", "3.4"]
want = {"time": {"Time", "Clock"}, "height": {"Height", "Level"}}
print({k: row[i] for k, names in want.items() for i, t in enumerate(titles) if t in names})`, ["{'time': '2026', 'height': '06:12'}","{'Time': '06:12', 'Height': '3.4'}","{'time': '06:12'}","{'time': '06:12', 'height': '3.4'}"], 3, "Columns by name: the additional year does not disturb."],
  ["o", `def number(s): return float(s.replace("m", "").strip().replace(".", "").replace(",", "."))
print(number("1.234,5 m"), number("3.4 m"))`, ["1234.5 34.0","1234.5 3.4","1.2345 3.4","ValueError"], 0, "A function for one notation silently makes nonsense of the other. Check the range."],
  ["o", `import json, re
page = '<script type="application/ld+json">{"name": "Pier", "geo": {"lat": 54.1}}</script>'
m = re.search(r'ld\\+json">(.*?)</script>', page, re.S)
print(json.loads(m[1])["geo"]["lat"])`, ["'54.1'","54.1","Pier","None"], 1, "Embedded JSON brings types along: a number, not a text."],
  ["o", `seen, todo, order = {"/"}, ["/"], []
links = {"/": ["/a", "/b"], "/a": ["/", "/b"], "/b": ["/a", "/c"], "/c": []}
while todo:
    p = todo.pop(0); order.append(p)
    for l in links[p]:
        if l not in seen: seen.add(l); todo.append(l)
print(order)`, ["['/', '/a', '/', '/b']","['/', '/a', '/b', '/b', '/c']","['/', '/a', '/b', '/c']","['/', '/b', '/c', '/a']"], 2, "Marked as seen when it is put into the queue, so each page comes only once."],
  ["o", `def check(rows):
    if not 2 <= len(rows) <= 5: return "quantity"
    if not all(-2 <= h <= 20 for _, h in rows): return "value"
    if rows != sorted(rows): return "order"
    return "ok"
print(check([("06:12", 3.4), ("12:31", 0.6)]), check([("06:12", 2026), ("12:31", 1)]), check([]))`, ["ok ok quantity","ok value ok","order value quantity","ok value quantity"], 3, "Each check finds another kind of changed page."],
  ["t", "How would you scrape a website? Describe your procedure.", "First I clarify whether scraping is necessary: API, download, embedded JSON, or a question to the operators. Then I read robots.txt and the terms of use and check whether personal or protected data are involved. For the construction I separate fetching, saving the raw page, parsing, checking and storing. I fetch with an honest `User-Agent`, slowly, with a cache and `ETag`. I parse with BeautifulSoup and selectors that hang on the meaning. I check structure, values and quantity and raise an error with the saved page if something does not fit. Tests run with saved pages, and an alarm reports failures."],
  ["t", "How do you make a scraper robust against changes of the page?", "Completely robust it never becomes, so I aim for two things: rare failures and loud ones. Rare by selectors on ids, `data-` attributes or headings instead of positions and generated class names, and by finding table columns by name. Loud by checks: do the expected elements exist exactly once, are the values in a sensible range, is the quantity as usual? If not, no data are stored; an exception with the reason and the raw page is saved. Since parsing is a pure function, I add the new page as a test and repair it quickly. Meanwhile the old value with its date is shown."],
  ["t", "Which legal and ethical questions do you clarify before scraping?", "What the terms of use say, especially if a login is needed, since then I have agreed to them. What kind of content it is: single facts are usually less critical than texts, images or a large part of a database. Whether personal data are included, since data protection applies even to publicly visible ones. What I want to do with the data, since publishing or selling is judged differently from private evaluation. I do not get around technical barriers. The answer depends on the country and the case, so I ask for legal advice for anything commercial. And I ask myself whether the operators would mind."],
  ["t", "When do you need a real browser, and what does it cost?", "If the content is created only by JavaScript and the source of the data cannot be used directly, or if interactions are necessary. Then I use Playwright, wait for certain elements instead of fixed times, take the finished HTML, and parse it with the same function. The costs are considerable: a lot of memory, seconds per page, more traffic for the site, and more sources of errors. That is why I first look in the network tab, since the page itself often fetches JSON. Images and fonts can be blocked. For large quantities I would first look for an agreement with the operators."],
  ["t", "What does robots.txt regulate and what not?", "It tells automatic programs, separated by their name, which paths they should not visit, sometimes also a pause between requests and the address of the sitemap. It is a convention, standardised in RFC 9309, and not a technical barrier. I read it once a day, check every address against it, and use the same name as in the `User-Agent`. It does not grant any rights to the content: terms of use, copyright and data protection apply independently of it. If it is missing, there are simply no wishes stated; if the server cannot deliver it because of an error, I wait."],
  ["t", "How do you keep the load on a foreign site small?", "I fetch only what I need and only as often as it changes. I store pages and ask with `If-None-Match` or `If-Modified-Since`, so that mostly a 304 without a body comes. Per site there is one connection at a time with a pause of at least one second or the `Crawl-delay` given. I observe `Retry-After` and slow down when answers become slower. A sitemap saves following links, and a list of seen addresses prevents loops. Large jobs run at night. A restart must not begin from the beginning, so the progress is saved."],
  ["t", "Why do you save the raw pages?", "For three reasons. If parsing fails or the design has changed, I can look at exactly the page that caused it, and it becomes a test case. If I later discover an error in my evaluation or need another field, I can read all old pages again without visiting the site again, and the past could not be fetched anyway. And I can prove where a value came from and when. I save them compressed with the address, time and header. If personal data are included, though, I have to limit how long I keep them, and sometimes I must not keep them at all."],
  ["t", "Compare BeautifulSoup, lxml, Scrapy and Playwright.", "BeautifulSoup is a comfortable interface for searching in parsed HTML; it needs a parser below it and does not fetch anything. lxml is a fast parser with XPath and CSS selectors, less forgiving in its use. Scrapy is a framework for whole crawls: queue, simultaneous requests, limits, repetition, robots.txt, export. Playwright controls a real browser and executes JavaScript; it is actually made for tests. For a page a day I take `httpx` with BeautifulSoup, for thousands Scrapy, and Playwright only if the content does not exist otherwise. They can be combined."],
  ["t", "Your scraper gets 403 answers. How do you proceed?", "I stop the automatic run first, so as not to make things worse. Then I check whether my behaviour is the cause: too many requests, a missing or misleading `User-Agent`, a path forbidden by robots.txt, or an expired login. I read the content of the answer, since it often gives the reason. If the access is evidently not wanted, I do not get around it with other addresses or a false identity, but write to the operators, explain the purpose and the amount, and ask for a way, perhaps an API. If the answer is no, I look for another source."],
  ["t", "How do you test a scraper?", "The parsing function gets bytes and returns data, so I test it with saved pages: the current design, older ones, and special cases such as an empty table, missing fields, other number formats. I test the checks with deliberately damaged pages: a renamed column, an impossible value, a login page. For fetching I use a replaced transport and check pauses, cache, 304 and robots.txt without a network. In addition a small check runs regularly against the real page and reports if the structure has changed. In normal test runs the foreign site is never called."],
  ["c", "Read a table by its headings", "Write `read_table(html, want)` with `html.parser` of the standard library. Take the first `<table>`. The headings are the texts of the `th` cells. `want` is a dict field → set of accepted headings. Return a list of dicts field → text for each row that contains `td`. Tags may be unclosed (`<tr><td>a<td>b`), texts may contain further tags and entities (`<b>3.4</b> m`, `&amp;`); collapse whitespace to single blanks and strip. Raise `LookupError` if there is no table, a wanted column does not appear exactly once, or a row has fewer cells than needed.", `import re
def read_table(html, want):
    cells = re.findall(r"<td>(.*?)</td>", html)
    return [dict(zip(want, cells))]`, `W = {"time": {"Time"}, "height": {"Height", "Height (m)"}}
a = '<p>x<td>no</td></p><table class=x><tr><th>Time<th> Height\\n<tr><td>06:12<td><b>3.4</b>\\n m<tr><td>12:31<td>0.6 &amp; more</table><table><tr><td>z</table>'
assert read_table(a, W) == [{"time": "06:12", "height": "3.4 m"}, {"time": "12:31", "height": "0.6 & more"}], read_table(a, W)
b = "<TABLE><thead><tr><th>Year</th><th>Height <i>(m)</i></th><th>Time</th></tr></thead><tbody><tr><td>2026</td><td>3.4</td><td>06:12</td></tr></tbody></TABLE>"
assert read_table(b, W) == [{"time": "06:12", "height": "3.4"}]
assert read_table("<table><tr><th>Time<th>Height</table>", W) == []
for bad in ("<h1>Sign in</h1>", b.replace("Time", "Clock"), b.replace("Year", "Time"), "<table><tr><th>Time<th>Height<tr><td>06:12</table>"):
    try: read_table(bad, W)
    except LookupError: continue
    raise AssertionError(bad)`, `from html.parser import HTMLParser
class Table(HTMLParser):
    def __init__(self):
        super().__init__()
        self.state, self.rows, self.cell = "before", [], None
    def handle_starttag(self, tag, attrs):
        if tag == "table" and self.state == "before":
            self.state = "in"
        elif self.state == "in" and tag == "tr":
            self.rows.append([])
            self.cell = None
        elif self.state == "in" and tag in ("td", "th"):
            if not self.rows:
                self.rows.append([])
            self.cell = [tag, ""]
            self.rows[-1].append(self.cell)
    def handle_endtag(self, tag):
        if tag == "table" and self.state == "in":
            self.state = "after"
        if tag in ("td", "th", "tr", "table"):
            self.cell = None
    def handle_data(self, data):
        if self.cell and self.state == "in":
            self.cell[1] += data
def read_table(html, want):
    t = Table()
    t.feed(html)
    t.close()
    if t.state == "before":
        raise LookupError("no table")
    rows = [[(tag, " ".join(text.split())) for tag, text in row] for row in t.rows]
    titles = next(([text for _, text in row] for row in rows if any(tag == "th" for tag, _ in row)), [])
    where = {}
    for field, names in want.items():
        hits = [i for i, title in enumerate(titles) if title in names]
        if len(hits) != 1:
            raise LookupError(f"column {field!r} not found, got {titles}")
        where[field] = hits[0]
    out = []
    for row in rows:
        if any(tag == "td" for tag, _ in row):
            out.append({field: row[i][1] for field, i in where.items()})
    return out`],
  ["c", "Plan the visit", "Write `crawl(start, fetch, links, allowed, limit)`. `fetch(url)` returns the page or raises `OSError`; `links(page)` returns the href texts; `allowed(url)` says whether robots.txt permits it. Visit breadth first from `start`. Make links complete with `urljoin`, remove the fragment, and follow only `http`/`https` with the same host **and** port as `start`. Each address at most once (differences only in the fragment do not count), `allowed` asked before each `fetch`, at most `limit` calls of `fetch`. Return a dict with `pages` (url → page, in order), `failed` (list of urls with OSError) and `left_out` (list of urls not allowed). `start` itself also has its fragment removed and is checked.", `def crawl(start, fetch, links, allowed, limit):
    pages, todo = {}, [start]
    while todo:
        url = todo.pop(); pages[url] = fetch(url)
        todo += links(pages[url])
    return {"pages": pages, "failed": [], "left_out": []}`, `S = "https://h.example"
site = {"/": ["a", "/b#x", "mailto:x@y", "https://other.example/", "http://h.example:81/z", "/secret", "javascript:void(0)"], "/a": ["b", "./", "/c?p=1#top"], "/b": ["/broken", "/a"], "/c?p=1": ["/d", "/c?p=1#end"], "/d": []}
calls = []
def fetch(u):
    calls.append(u); assert len(calls) == len(set(calls)), "twice " + u
    p = u.removeprefix(S)
    if p not in site: raise OSError(u)
    return site[p]
ok = lambda u: "secret" not in u
r = crawl(S + "/#start", fetch, list, ok, 100)
assert list(r["pages"]) == [S + p for p in ("/", "/a", "/b", "/c?p=1", "/d")], list(r["pages"])
assert r["failed"] == [S + "/broken"] and r["left_out"] == [S + "/secret"]
calls.clear(); r = crawl(S + "/", fetch, list, ok, 3); assert len(calls) == 3 and len(r["pages"]) == 3
calls.clear(); assert crawl(S + "/secret", fetch, list, ok, 9) == {"pages": {}, "failed": [], "left_out": [S + "/secret"]} and calls == []`, `from collections import deque
from urllib.parse import urldefrag, urljoin, urlsplit
def crawl(start, fetch, links, allowed, limit):
    def place(url):
        u = urlsplit(url)
        return u.hostname, u.port or {"http": 80, "https": 443}.get(u.scheme)
    start = urldefrag(start).url
    out = {"pages": {}, "failed": [], "left_out": []}
    todo, seen, calls = deque([start]), {start}, 0
    while todo and calls < limit:
        url = todo.popleft()
        if not allowed(url):
            out["left_out"].append(url)
            continue
        calls += 1
        try:
            page = fetch(url)
        except OSError:
            out["failed"].append(url)
            continue
        out["pages"][url] = page
        for href in links(page):
            link = urldefrag(urljoin(url, href)).url
            if urlsplit(link).scheme in ("http", "https") and place(link) == place(start) and link not in seen:
                seen.add(link)
                todo.append(link)
    return out`],
  ["c", "Notice a changed page", "Write the class `Watch(fields, history=7, tolerance=0.5)`. `fields` is a dict name → function that returns True for a sensible value (exceptions in it count as False). `check(rows)` gets a list of dicts and returns a list of problems (empty = fine): `\"missing: NAME\"` if a field is missing in at least one row; `\"invalid: NAME n/m\"` if n of m rows that have the field contain a value that is not sensible; `\"quantity: n, usual m\"` if the number of rows differs from the median of the last `history` good runs by more than `tolerance` times this median (only from 3 good runs on; no rows at all are always a problem, `\"quantity: 0\"` if there is no history yet). Order: fields as in `fields` (missing before invalid), then the quantity. Only runs without problems go into the history.", `class Watch:
    def __init__(self, fields, history=7, tolerance=0.5): self.fields = fields
    def check(self, rows):
        return [] if rows else ["quantity: 0"]`, `F = {"time": lambda v: len(v) == 5, "height": lambda v: -2 <= float(v) <= 20}
def R(n, **k): return [{"time": "06:12", "height": "3.4", **k} for _ in range(n)]
w = Watch(F)
assert w.check([]) == ["quantity: 0"] and w.check(R(28)) == [] and w.check(R(1)) == [], "too little history"
assert w.check(R(28, height="2026")) == ["invalid: height 28/28"]
assert w.check(R(30)) == [] and w.check(R(13)) == ["quantity: 13, usual 28"], "median of 28, 1, 30"
assert w.check(R(14)) == [] and w.check([])[0].startswith("quantity: 0, usual")
bad = R(27) + [{"time": None, "height": "x"}, {"time": "12:00"}]
assert w.check(bad) == ["invalid: time 1/29", "missing: height", "invalid: height 1/28"], w.check(bad)
v = Watch(F, history=3); [v.check(R(n)) for n in (10, 10, 10, 14, 14)]
assert v.check(R(20)) == [], "only the last three count: median 14"
assert v.check(R(4)) == ["quantity: 4, usual 14"]`, `from statistics import median
class Watch:
    def __init__(self, fields, history=7, tolerance=0.5):
        self.fields, self.history, self.tolerance, self.runs = fields, history, tolerance, []
    @staticmethod
    def sensible(test, value):
        try:
            return bool(test(value))
        except Exception:
            return False
    def check(self, rows):
        problems = []
        for name, test in self.fields.items():
            values = [r[name] for r in rows if name in r]
            if len(values) < len(rows):
                problems.append(f"missing: {name}")
            wrong = sum(not self.sensible(test, v) for v in values)
            if wrong:
                problems.append(f"invalid: {name} {wrong}/{len(values)}")
        n = len(rows)
        if len(self.runs) >= 3:
            usual = median(self.runs[-self.history:])
            if not n or abs(n - usual) > self.tolerance * usual:
                problems.append(f"quantity: {n}, usual {usual:g}")
        elif not n:
            problems.append("quantity: 0")
        if not problems:
            self.runs.append(n)
        return problems`],
],
/* == end web-scraping == */
};
