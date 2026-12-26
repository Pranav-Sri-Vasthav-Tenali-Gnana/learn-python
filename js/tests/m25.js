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
};
