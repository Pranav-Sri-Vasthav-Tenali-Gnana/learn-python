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
};
