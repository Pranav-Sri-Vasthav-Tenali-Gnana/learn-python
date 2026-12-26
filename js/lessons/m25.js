import { lesson } from '../mk.js';

export default {
/* == sockets-python == */
'sockets-python': lesson({
  min: 32,
  learn: ["Write a TCP client and a TCP server","Explain why recv does not return whole messages","Design a framing that finds the borders of messages","Set time limits for connecting, reading and waiting","Read the usual errors correctly","Choose between TCP and UDP"],
  met: ["Input", "Operation", "Result"],
  boxes: [["client","Client","user","connect, sendall"],["net","Network","globe","a stream of bytes"],["server","Server","server","bind, listen, accept"],["proto","Protocol","filter","where does a message end?"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Half a measurement", h: "Why does the server receive “temp=1”?", 
      p: ["In the harbour stands `gull`, a small weather station. Every minute it sends a line to a server: `temp=12.5;wind=7`. On the desk it worked for weeks. In the harbour, over the radio link, the server suddenly reports `temp=1`, and right after that a strange message `2.5;wind=7`. Another time two measurements arrive stuck together. And one morning the server answers nobody any more: one station has lost its connection without saying goodbye, and the server is still waiting for it.",
          "Nothing is broken. The program believed something that TCP never promised: that one `send` on this side is one `recv` on the other. In this module we climb from the wire to the finished web client. We begin at the very bottom, at the socket, since every library above it, `requests`, `httpx`, a database driver, is built on it, and their strangest error messages come from here. After this lesson you can read them."],
      c: ["key","TCP carries bytes, not messages. Where one ends, you have to say yourself."], bad: ["proto"], o: {"mem":{"l":"Half a measurement","c":["send(b\"temp=12.5;wind=7\")","the network divides it","recv → b\"temp=1\""],"hl":[2]}},
      f: [["proto","mem","bad","the network divides it"]], note: "recv(1024) → b'temp=1', then b'2.5;wind=7\\n'", m: ["send(b\"temp=12.5;wind=7\")","the network divides it","recv → b\"temp=1\""] },
    { tag: "THEORY", n: "What a socket is", h: "Which way does a connection take?", 
      p: ["A socket is an end of a connection, for your program a number like that of an open file. An address consists of two parts: the IP address finds the computer, the port, a number up to 65535, finds the program on it. `socket.socket()` creates one for TCP over IPv4. The server takes three steps: `bind` chooses address and port, `listen` opens a queue for arriving connections, `accept` waits for the next one and returns a new socket for exactly this client.",
          "The client needs only one: `connect`. In the background three packets go back and forth, the handshake, and that takes one round trip, a millisecond in the same building, 100 to the other side of the world. After that both sides are equal: each may send and receive at any time. TCP takes care that all bytes arrive, once and in the right order. It repeats what is lost and slows down when the other side cannot keep up. It does not promise when, and it knows nothing of messages."],
      c: ["key","bind, listen, accept on the server, connect on the client. After that both are equal."], on: ["net"], o: {"mem":{"l":"What a socket is","c":["client connect((\"harbour\", 5000))","handshake, one round trip","accept() returns a new socket"],"hl":[2]}},
      f: [["net","mem","good","handshake, one round trip"]], note: "conn, addr = server.accept()   # one socket per client", m: ["client connect((\"harbour\", 5000))","handshake, one round trip","accept() returns a new socket"], hub: [["java","networking-basics"]] },
    { tag: "CONCEPT", n: "The client", h: "What does the shortest correct client look like?", 
      p: ["`socket.create_connection((host, port), timeout=5)` is better than `socket()` plus `connect`: it looks up the name, tries all addresses it finds, IPv6 and IPv4, and sets a time limit at once. With `with` the socket is closed at the end. Everything is `bytes`: text has to be encoded, `line.encode(\"utf-8\")`. For sending take `sendall`, not `send`. `send` hands over as much as fits into the buffer of the system at the moment and tells you how much that was; many forget to look at it.",
          "`sendall` returning does not mean that the other side has received it. The bytes lie in the buffer of your system, like `write` with files. If the other program crashes afterwards, you notice only at the next `send` or `recv`. Whoever needs certainty needs an answer in the protocol: the server sends `ok`, and only then the measurement counts as delivered. If the answer is missing, `gull` sends again, and the server has to recognise duplicates, by a number for example."],
      c: ["key","create_connection with a timeout, sendall, with. Delivered means: the other side has answered."], on: ["client"], o: {"mem":{"l":"The client","c":["s.sendall(line) returns","the bytes are in your own system","not yet with the server"],"hl":[2]}},
      f: [["client","mem","good","the bytes are in your own system"]], note: "with socket.create_connection((\"harbour\", 5000), timeout=5) as s: s.sendall(b\"temp=12.5\\n\")", m: ["s.sendall(line) returns","the bytes are in your own system","not yet with the server"] },
    { tag: "CONCEPT", n: "The server", h: "How do I serve more than one?", 
      p: ["The simplest server is a loop: `accept`, serve this client, close, `accept` again. While one is being served, all others wait in the queue. With short questions that is enough; with stations that keep their connection open for days it is not. The next step is a thread per connection: `accept` in the main thread, everything else in a new one. That goes well up to some hundreds. For thousands there is the event loop, the topic of the next lesson.",
          "Two details that everybody stumbles over. After a restart `bind` often says “Address already in use”: old connections linger in a waiting state for a while. `socket.create_server((host, port))` sets the right option for this by itself on Linux. And the address: `\"127.0.0.1\"` accepts only connections from the same computer, `\"\"` or `\"0.0.0.0\"` from everywhere. In a container the first one means that nobody from outside gets in. For experiments always take the first one. And port 0 lets the system choose a free one, ideal for tests."],
      c: ["key","accept in one place, a thread per connection. 127.0.0.1 is only for you, 0.0.0.0 for everybody."], on: ["server"], o: {"mem":{"l":"The server","c":["accept() → conn","Thread(target=serve, args=(conn,))","the main thread waits for the next one"],"hl":[2]}},
      f: [["server","mem","good","Thread(target=serve, args=(conn,))"]], note: "with socket.create_server((\"127.0.0.1\", 0)) as s: port = s.getsockname()[1]", m: ["accept() → conn","Thread(target=serve, args=(conn,))","the main thread waits for the next one"] },
    { tag: "THEORY", n: "recv", h: "How much does recv return?", 
      p: ["`recv(n)` returns what is there at the moment: at least one byte, at most `n`. If nothing is there, it waits. The network does not know your `send` calls. It takes the bytes, cuts them into packets of around 1,400 bytes, puts small ones together, and hands them over as they come. So one `send` can become three `recv`, and three `send` one `recv`. On your own computer you almost never see it, since there everything goes through in one go. That is why this error is found only in the harbour.",
          "One value is special: `b\"\"`. It means the other side has closed its direction, nothing more will come. It does not mean “nothing there at the moment”. Whoever overlooks that builds an endless loop with 100 % CPU, since `recv` then returns `b\"\"` again and again at once. So every loop around `recv` has two exits: the message is complete, or `b\"\"`. If `b\"\"` comes in the middle of a message, it is incomplete, and that is an error, not an end."],
      c: ["warn","recv(n) gives 1 to n bytes, never “the message”. b\"\" means: closed."], bad: ["net"], o: {"mem":{"l":"recv","c":["three send()","packets as the network likes","one recv(), or seven"],"hl":[2]}},
      f: [["net","mem","bad","packets as the network likes"]], note: "while chunk := conn.recv(4096): buffer += chunk", m: ["three send()","packets as the network likes","one recv(), or seven"],
      table: [["Return value","Meaning"],["1 to n bytes","what is there at the moment"],["`b\"\"`","the other side has closed"],["`TimeoutError`","nothing came within the time limit"],["`ConnectionResetError`","the other side broke off hard"]] },
    { tag: "SOLUTION", n: "Framing", h: "How does the receiver find the end?", 
      p: ["Both sides have to agree on where a message ends. There are three ways. A sign at the end: a line per message, `\\n`. Simple, readable, can be tested with `telnet`, but the sign may not occur in the content. A length in front: 4 bytes with the size, then exactly this many bytes. Works for everything, pictures too. Or closing: one message per connection, then the end. Many protocols mix them; HTTP has lines in the head and a length for the body.",
          "The receiver collects in a buffer. After each `recv` it looks whether one or more messages are complete, takes them out, and leaves the rest for next time. For lines there is a finished tool: `conn.makefile(\"rb\")` makes a file object of the socket, and `for line in f` does the collecting. For lengths you write `read_exactly(n)`, a loop that ends only when all `n` bytes are there. In `asyncio` it is called `readexactly` and comes with it."],
      c: ["key","A sign at the end or a length in front. And a buffer that keeps the rest."], on: ["proto"], o: {"mem":{"l":"Framing","c":["buffer b\"temp=1\" + b\"2.5\\nwin\"","split at \\n","message temp=12.5, rest win"],"hl":[2]}},
      f: [["proto","mem","good","split at \\n"]], note: "struct.pack(\"!I\", len(data)) + data", m: ["buffer b\"temp=1\" + b\"2.5\\nwin\"","split at \\n","message temp=12.5, rest win"] },
    { tag: "PROBLEM", n: "Lengths from strangers", h: "What happens with a length of 4 GB?", 
      p: ["A length comes from the other side, so it is input like any other. Somebody sends `FF FF FF FF`: “4 GB are coming”. A careless server reserves the memory or waits for ever for bytes that never come. The same with lines: a “line” without an end lets the buffer grow until the memory is full. So each protocol needs an upper limit that is checked before reading: a measurement has at most 1 KB, everything above is an error, and the connection is closed.",
          "In addition the byte order. Numbers with several bytes are stored the other way round on your computer than in most network protocols. `struct.pack(\"!I\", n)`, the exclamation mark means network order, or `n.to_bytes(4, \"big\")`. If you forget it, 12 becomes 201,326,592, and both sides wait. And never send Python objects with `pickle` over a socket: whoever sends you a pickle executes code on your computer. JSON, lines, or a fixed binary format are the right thing."],
      c: ["key","Every length and every line needs an upper limit, checked before reading."], bad: ["proto"], o: {"mem":{"l":"Lengths from strangers","c":["length = 4,294,967,295","check: more than 1024?","refuse and close"],"hl":[2]}},
      f: [["proto","mem","bad","check: more than 1024?"]], note: "n = int.from_bytes(head, \"big\"); if n > LIMIT: raise ProtocolError(n)", m: ["length = 4,294,967,295","check: more than 1024?","refuse and close"] },
    { tag: "PROBLEM", n: "Waiting for ever", h: "Why does the server hang on a dead station?", 
      p: ["Without a time limit `recv` waits until something comes, for days if necessary. If the station loses its power, nobody sends a goodbye. For the server the connection simply looks quiet. TCP itself notices nothing as long as nobody sends. After weeks there are hundreds of such dead connections, each with a thread. So `settimeout(s)` belongs on every socket: after `s` seconds without a byte comes a `TimeoutError`, and you decide.",
          "Three different time limits. Connecting: short, 3 to 5 seconds, if nobody answers then, nobody will. Reading: as long as the other side is allowed to think. And the total: a slow attacker sends one byte every 20 seconds and never violates the read limit; therefore calculate an end for the whole message and shorten the limit accordingly. For connections that are quiet for long the protocol needs a sign of life, a `ping` every 30 seconds. TCP keepalive exists too, but by default it begins only after two hours."],
      c: ["key","No socket without a timeout. And for a whole message a total limit in addition."], bad: ["server"], o: {"mem":{"l":"Waiting for ever","c":["station without power","recv() without a limit","the thread waits for ever"],"hl":[2]}},
      f: [["server","mem","bad","recv() without a limit"]], note: "conn.settimeout(30)   →   TimeoutError", m: ["station without power","recv() without a limit","the thread waits for ever"] },
    { tag: "CONCEPT", n: "Reading errors", h: "What does “connection refused” mean?", 
      p: ["`ConnectionRefusedError`: the computer answered, but no program is listening on this port. The server is not running, or it listens on another address. `TimeoutError` when connecting: no answer at all, usually a firewall that swallows packets, or the wrong address. `socket.gaierror`: the name was not found, DNS. These three separate “program”, “way” and “name”, and in this order I look for the error in the opposite direction: does the name exist, does the way exist, is somebody listening?",
          "Later come others. `ConnectionResetError`: the other side broke off hard, the program crashed or closed with unread data. `BrokenPipeError`: you wrote to a connection that the other side had already closed. Both are normal in a server, clients go away at all times; they belong in the log as a line, not as a traceback, and they must not end the server. All of them are subclasses of `OSError`, so a single `except OSError` around one connection is enough."],
      c: ["key","Refused: nobody is listening. Timeout: nobody answers. gaierror: the name is wrong."], on: ["net"], o: {"mem":{"l":"Reading errors","c":["connect to port 5001","the computer answers “nobody here”","ConnectionRefusedError"],"hl":[2]}},
      f: [["net","mem","good","the computer answers “nobody here”"]], note: "except OSError as e: log.info(\"station %s gone: %s\", addr, e)", m: ["connect to port 5001","the computer answers “nobody here”","ConnectionRefusedError"],
      table: [["Error","Where to look"],["`gaierror`","name, DNS"],["`TimeoutError` at connect","firewall, address, network"],["`ConnectionRefusedError`","is the server running, on this port and address?"],["`ConnectionResetError`","log of the other side"]] },
    { tag: "TRADE-OFF", n: "TCP or UDP", h: "When is losing allowed?", 
      p: ["UDP sends single packets: `sendto(data, address)`, no connection, no handshake, no order, no repetition. A packet arrives whole or not at all, perhaps twice, perhaps later than the next one. In return the borders of messages are kept, and nobody waits for a lost packet. That suits things for which the newest value counts: video calls, games, positions, DNS queries. For a temperature every second UDP would be fine: the next one is already on its way.",
          "For everything that has to arrive take TCP. Building the missing guarantees yourself on top of UDP looks tempting and has cost whole teams years; QUIC, the basis of HTTP/3, is exactly that, done by experts. Keep a UDP packet below about 1,200 bytes, otherwise it is divided and lost more easily. And remember that the sender’s address in UDP can be forged. For `gull` the decision is easy: a few bytes per minute, none may be missing, so TCP."],
      c: ["key","Must it arrive? TCP. Does only the newest value count? UDP."], on: ["net"], o: {"mem":{"l":"TCP or UDP","c":["packet 7 is lost","TCP repeats, the rest waits","UDP goes on with 8"],"hl":[2]}},
      f: [["net","mem","good","TCP repeats, the rest waits"]], note: "s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM); s.sendto(b\"12.5\", addr)", m: ["packet 7 is lost","TCP repeats, the rest waits","UDP goes on with 8"] },
    { tag: "CASE", n: "The station server", h: "What does it look like when everything is there?", 
      p: ["The protocol of `gull` in four rules. Each message: 4 bytes of length, then JSON in UTF-8, at most 1,024 bytes. Each message carries a number. The server answers `{\"ok\": number}` as soon as the measurement is stored. If no answer comes within five seconds, the station connects anew and sends the same message again; the server knows the number and answers without storing it twice. That turns “perhaps lost” into “certainly once”, with the simplest means.",
          "In the code there are three small functions: `send_message`, `read_exactly`, `read_message`. All traps are in them: `sendall`, the loop, `b\"\"` in the middle, the upper limit. Everything above knows only messages and can be tested with `socket.socketpair()`, two connected sockets without a network. In practice you would hardly invent a protocol of your own today, HTTP or MQTT do it for you. But you now know what they do, and what a message such as “incomplete read” wants to tell you."],
      c: ["key","Number, answer, repetition: that makes “certainly once” out of an unreliable line."], on: ["server"], o: {"mem":{"l":"The station server","c":["answer is missing","send again with the same number","the server recognises the duplicate"],"hl":[2]}},
      f: [["server","mem","good","send again with the same number"]], note: "{\"n\": 4711, \"temp\": 12.5}   →   {\"ok\": 4711}", m: ["answer is missing","send again with the same number","the server recognises the duplicate"] },
    { tag: "INTERVIEW", n: "A stream", h: "“Why did my recv get only half?”", 
      p: ["The sentence they want to hear: TCP is a stream of bytes, it knows no messages. Then explain how you create borders, a separator or a length, and why there must be a buffer and an upper limit. Name the two exits of the reading loop, complete or `b\"\"`. If you add that the error does not show itself on your own computer, since packets are hardly ever divided there, they know that you have met it.",
          "Follow-ups: “What does accept return?” A new socket per client, the old one goes on listening. “How many clients does a server manage?” With a thread each some hundreds, with an event loop tens of thousands. “How do you notice that the other side is gone?” `b\"\"` if it closed, a reset if it crashed, and only by a time limit if the power failed. “Is the data there after `sendall`?” Only in your own system. “TCP or UDP for a game?” Positions by UDP, the chat by TCP."],
      c: ["key","Stream, border, buffer, limit, time. Five words, and the question is answered."], on: ["proto"], o: {"mem":{"l":"A stream","c":["“half a message”","stream without borders","length in front, read_exactly"],"hl":[2]}},
      f: [["proto","mem","good","stream without borders"]], note: "connection → stream → framing → protocol", m: ["“half a message”","stream without borders","length in front, read_exactly"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["A connection is a stream of bytes in both directions, and nothing in it tells you where a message begins or ends. So define a border, a sign at the end or a length in front, collect in a buffer, and set an upper limit. `recv` returns some bytes, `b\"\"` means closed. Use `sendall`, `create_connection` and `create_server`, and give every socket a time limit.",
          "Delivered is only what has been answered. Errors of single connections are everyday life and must not stop the server. Our three riddles from the beginning are solved: half and stuck-together measurements were missing borders, the silent server was a missing time limit. One question remains open: a thread per station, with ten thousand stations? The next lesson serves them all with a single one."],
      c: ["key","Border, buffer, upper limit, time limit, answer. Then the harbour works too."], on: ["proto"], o: {"mem":{"l":"The rules","c":["temp=1, stuck together, silence","framing and timeout","whole messages, no dead threads"],"hl":[2]}},
      f: [["proto","mem","good","framing and timeout"]], note: "head = read_exactly(conn, 4); body = read_exactly(conn, length)", m: ["temp=1, stuck together, silence","framing and timeout","whole messages, no dead threads"],
      table: [["Need","Tool"],["client","`create_connection((h, p), timeout=5)`"],["server","`create_server((h, p))`, `accept`"],["send everything","`sendall`"],["lines","`conn.makefile(\"rb\")`"],["binary messages","length with `struct` or `to_bytes`, `read_exactly`"],["test without a network","`socket.socketpair()`"]] },
  ],
  code: { title: 'PYTHON', name: "framing.py", local: "sockets", src: `# One send is not one recv: the stream, and two ways to find the borders
import json
import socket

LIMIT = 1024

class ProtocolError(Exception):
    pass

def read_exactly(conn, n):
    data = b""
    while len(data) < n:
        chunk = conn.recv(min(7, n - len(data)))      # 7: as if the network divided everything
        if not chunk:
            raise ProtocolError(f"closed after {len(data)} of {n} bytes")
        data += chunk
    return data

def send_message(conn, message):
    data = json.dumps(message).encode("utf-8")
    conn.sendall(len(data).to_bytes(4, "big") + data)

def read_message(conn):
    length = int.from_bytes(read_exactly(conn, 4), "big")
    if length > LIMIT:
        raise ProtocolError(f"length {length} is too much")
    return json.loads(read_exactly(conn, length))

a, b = socket.socketpair()                             # two connected sockets, no network needed
with a, b:
    b.settimeout(2)
    for part in (b"temp=12.5;wind=7\\n", b"temp=12.6;wind=8\\n"):
        a.sendall(part)
    print("two sends, one recv:", b.recv(4096))
    a.sendall(b"temp=12.7;wind=9\\n")
    print("one send, two recvs:", b.recv(6), b.recv(4096))

    send_message(a, {"n": 1, "temp": 12.5})
    send_message(a, {"n": 2, "note": "storm, ü"})
    print("framed:", read_message(b), read_message(b))

    a.sendall(b"\\xff\\xff\\xff\\xff")
    try:
        read_message(b)
    except ProtocolError as e:
        print("ProtocolError:", e)
    b.settimeout(0.2)
    try:
        b.recv(1)
    except TimeoutError:
        print("TimeoutError: nobody sends anything")
    a.sendall((50).to_bytes(4, "big") + b"half")
    a.close()
    try:
        read_message(b)
    except ProtocolError as e:
        print("ProtocolError:", e)
    print("closed:", b.recv(100))`, out: `two sends, one recv: b'temp=12.5;wind=7\\ntemp=12.6;wind=8\\n'
one send, two recvs: b'temp=1' b'2.7;wind=9\\n'
framed: {'n': 1, 'temp': 12.5} {'n': 2, 'note': 'storm, ü'}
ProtocolError: length 4294967295 is too much
TimeoutError: nobody sends anything
ProtocolError: closed after 4 of 50 bytes
closed: b''
` },
  codes: [{ title: 'PYTHON', name: "station.py", local: "sockets and threads", src: `# The station server: a thread per station, numbers against duplicates, answers
import json
import socket
import threading

stored, lock = {}, threading.Lock()

def serve(conn):
    with conn, conn.makefile("rb") as lines:           # collects whole lines for us
        conn.settimeout(5)
        try:
            for line in lines:
                m = json.loads(line)
                with lock:
                    new = (m["station"], m["n"]) not in stored
                    stored[m["station"], m["n"]] = m["temp"]
                conn.sendall(json.dumps({"ok": m["n"], "new": new}).encode() + b"\\n")
        except (OSError, ValueError) as e:
            print("connection ended:", type(e).__name__)

def accept_all(server):
    while True:
        try:
            conn, address = server.accept()
        except OSError:                                 # the server socket was closed
            return
        threading.Thread(target=serve, args=(conn,), daemon=True).start()

server = socket.create_server(("127.0.0.1", 0))         # 0: the system chooses a free port
threading.Thread(target=accept_all, args=(server,), daemon=True).start()
address = server.getsockname()

def report(station, measurements):
    with socket.create_connection(address, timeout=5) as s, s.makefile("rb") as answers:
        for n, temp in measurements:
            s.sendall(json.dumps({"station": station, "n": n, "temp": temp}).encode() + b"\\n")
            yield json.loads(answers.readline())        # only now it is delivered

print(list(report("pier", [(1, 12.5), (2, 12.6)])))
print(list(report("pier", [(2, 12.6), (3, 12.9)])), "<- number 2 again")
stations = [threading.Thread(target=lambda i=i: list(report(f"buoy{i}", [(1, i)]))) for i in range(20)]
[t.start() for t in stations]
[t.join() for t in stations]
print("stored:", len(stored), "measurements of", len({s for s, _ in stored}), "stations")

server.close()
try:
    socket.create_connection(address, timeout=5)
except (ConnectionRefusedError, TimeoutError) as e:
    print("server gone:", "nobody is listening any more")`, out: `[{'ok': 1, 'new': True}, {'ok': 2, 'new': True}]
[{'ok': 2, 'new': False}, {'ok': 3, 'new': True}] <- number 2 again
stored: 23 measurements of 21 stations
server gone: nobody is listening any more
` }],
  quiz: [["One side calls `sendall(b\"hello world\")`. What does `recv(1024)` return on the other?",["Always b\"hello world\"","At least one byte of it, perhaps only a part","Always 1024 bytes"],1,"TCP is a stream. You have to create the borders of messages yourself."],["What does `recv` returning `b\"\"` mean?",["Nothing has arrived at the moment","An empty message was sent","The other side has closed its direction"],2,"If you overlook it, the loop runs for ever at 100 % CPU."],["`ConnectionRefusedError` when connecting: what is the most likely cause?",["No program listens on this address and port","The name does not exist","A firewall swallows the packets"],0,"The computer answered. With a swallowing firewall it would be a TimeoutError."]],
  cheat: ["Client: `with socket.create_connection((host, port), timeout=5) as s: s.sendall(data)`.","Server: `create_server((host, port))` → loop `conn, addr = s.accept()` → thread or event loop; port 0 = a free one.","`recv(n)`: 1 to n bytes; `b\"\"` = closed; never “the message”.","Framing: `\\n` at the end (`conn.makefile(\"rb\")`) or the length in front (`len(d).to_bytes(4, \"big\") + d`, `read_exactly`).","Upper limit before reading; no `pickle` from strangers; network order is `\"big\"` or `struct` with `!`.","Always `settimeout`; quiet connections need a sign of life.","`gaierror` name · `TimeoutError` way · `ConnectionRefusedError` nobody listens · `ConnectionResetError` broken off.","`sendall` finished ≠ delivered: number, answer, repetition. TCP: must arrive; UDP: only the newest counts."],
}),
/* == end sockets-python == */
/* == selectors-nonblocking == */
'selectors-nonblocking': lesson({
  min: 32,
  learn: ["Explain why one thread can serve thousands of connections","Use non-blocking sockets and read BlockingIOError","Write a server with selectors","Handle partial sending and slow receivers","Build a small event loop with generators","Say what asyncio does for you"],
  met: ["Input", "Operation", "Result"],
  boxes: [["loop","The loop","clock","one thread"],["sel","Selector","filter","who is ready?"],["socks","Sockets","globe","thousands, mostly quiet"],["state","State per client","db","buffers in and out"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Ten thousand stations", h: "Do I need ten thousand threads?", 
      p: ["`gull` is a success: every buoy along the coast gets one. 10,000 stations keep their connection open, and each says something once a minute. The server from the last lesson starts a thread for each of them. That makes 10,000 threads that do almost nothing: they stand in `recv` and wait. Each costs memory and the system has to manage them all. At some point it says “can’t start new thread”, and the next buoy stays outside.",
          "Look at what really happens: 10,000 messages per minute, that is about 170 per second, and each takes a fraction of a millisecond. A single thread would be bored with that. The only problem is the waiting. A thread that waits in `recv` for buoy 1 cannot serve buoy 2 in the meantime. So we need another question to the system. Not “give me the next bytes of buoy 1”, but “which of my 10,000 connections has something for me?”"],
      c: ["key","The work is small, the waiting is large. So wait for all of them in one place."], bad: ["socks"], o: {"mem":{"l":"Ten thousand stations","c":["10,000 connections, 170 messages per second","one thread each","10,000 threads that wait"],"hl":[2]}},
      f: [["socks","mem","bad","one thread each"]], note: "which of the 10,000 has something for me?", m: ["10,000 connections, 170 messages per second","one thread each","10,000 threads that wait"] },
    { tag: "CONCEPT", n: "Not waiting", h: "What does recv do when nothing is there?", 
      p: ["`sock.setblocking(False)` turns a socket into an impatient one. `recv` returns at once: either bytes, or, if nothing is there, a `BlockingIOError`. This is not an error in the usual sense but an answer: “it would have to wait at the moment, come back later”. In the same way `accept` when nobody knocks, and `send` when the buffer of the system is full. `b\"\"` keeps its meaning: closed. So “nothing there” and “finished” are clearly separated.",
          "With this alone a server could be built: a loop over all sockets, `recv` on each, catch the exception, on to the next. It works, and it is terrible: the processor runs at 100 % and gets the answer “nothing” ten thousand times in each round. That is called busy waiting. Whoever puts a `sleep(0.1)` into it to calm it down has invented a delay instead. The solution must come from the one who knows when something arrives, the operating system."],
      c: ["key","BlockingIOError means “not now”, b\"\" means “never again”."], on: ["socks"], o: {"mem":{"l":"Not waiting","c":["recv() on a quiet, non-blocking socket","the system has nothing","BlockingIOError at once"],"hl":[2]}},
      f: [["socks","mem","good","the system has nothing"]], note: "sock.setblocking(False)", m: ["recv() on a quiet, non-blocking socket","the system has nothing","BlockingIOError at once"] },
    { tag: "THEORY", n: "Asking the system", h: "What does a selector do?", 
      p: ["The operating system has a function for exactly this question: here is a list of sockets, wake me as soon as something happens on at least one. The oldest is `select`; it gets the whole list with each call, and that becomes slow with many. Linux has `epoll`, macOS and BSD `kqueue`: there you register each socket once, and each call returns only those that are ready. With 10,000 quiet connections and 3 ready ones you get 3. The effort depends on what happens, not on how many there are.",
          "Python’s module `selectors` chooses the best one for your system: `selectors.DefaultSelector()`. It has three verbs. `register(sock, EVENT_READ, data)` adds, with any object of yours attached. `select(timeout)` waits and returns a list of `(key, events)`. `unregister(sock)` removes. “Ready to read” means: the next `recv` will not wait. That includes a closed connection, since then it returns `b\"\"` at once, and for a listening socket it means that somebody is at the door."],
      c: ["key","Register once, wait for all, get only the ready ones."], on: ["sel"], o: {"mem":{"l":"Asking the system","c":["10,000 registered, 3 have data","sel.select()","a list with 3 entries"],"hl":[2]}},
      f: [["sel","mem","good","sel.select()"]], note: "for key, events in sel.select(timeout=1): key.data(key.fileobj)", m: ["10,000 registered, 3 have data","sel.select()","a list with 3 entries"],
      table: [["Verb","Meaning"],["`register(sock, EVENT_READ, data)`","from now on watch this one"],["`select(timeout)`","wait until something is ready, or the time is up"],["`modify(sock, events, data)`","watch for something else"],["`unregister(sock)`","no longer watch, before closing"]] },
    { tag: "CONCEPT", n: "The loop", h: "What does a server with one thread look like?", 
      p: ["At the beginning one socket is registered, the listening one, with the function `on_accept` as data. Then runs an endless loop: `for key, events in sel.select(): key.data(key.fileobj)`. If the listening socket is ready, `on_accept` takes the new client, makes it non-blocking and registers it with `on_read`. If a client is ready, `on_read` fetches what is there. That is all. This pattern has a name, reactor, and it stands in the middle of nginx, Redis, Node.js and `asyncio`.",
          "The functions attached are called callbacks. Each must be short, since as long as it runs, the loop stands still, and with it all others. A `time.sleep(1)`, a query to a database, a long calculation: during this time nobody is served, no matter how many are waiting. One thread serves thousands only on this condition. In return you get something for free: between two callbacks nothing else is running, so data shared by the clients needs no locks."],
      c: ["key","Wait, call the function of each ready one, wait again. And no callback may dawdle."], on: ["loop"], o: {"mem":{"l":"The loop","c":["listening socket ready","on_accept(): register the client","next time the client itself is ready"],"hl":[2]}},
      f: [["loop","mem","good","on_accept(): register the client"]], note: "while True: for key, _ in sel.select(): key.data(key.fileobj)", m: ["listening socket ready","on_accept(): register the client","next time the client itself is ready"] },
    { tag: "PROBLEM", n: "Memory per client", h: "Where does half a message stay?", 
      p: ["In a thread half a message simply stood in a local variable while `recv` waited for the rest. That does not work here: `on_read` gets `temp=1`, must return at once, and the next call for this client comes perhaps ten seconds later, with a hundred others in between. So everything that a thread would remember has to be put away in an object per client: what has been read so far, what is still to be sent, who it is, when it was last heard from.",
          "The usual shape is a class `Client` with `inbuf`, `outbuf` and a method `on_read`. It appends to the buffer, takes out complete messages, and leaves the rest, the same framing as in the last lesson. `data` in `register` is the place where this object hangs. The upper limit for the buffer now matters twice, since one client that sends without a line break fills the memory of all. You notice what has become of the simple loop: the logic has been turned inside out. We will repair that at the end."],
      c: ["key","What a thread keeps in local variables stands here in an object per client."], bad: ["state"], o: {"mem":{"l":"Memory per client","c":["temp=1, then others, then 2.5\\n","client.inbuf keeps it","temp=12.5 is complete"],"hl":[2]}},
      f: [["state","mem","bad","client.inbuf keeps it"]], note: "sel.register(conn, EVENT_READ, Client(conn))", m: ["temp=1, then others, then 2.5\\n","client.inbuf keeps it","temp=12.5 is complete"] },
    { tag: "PROBLEM", n: "Slow receivers", h: "What if send does not take everything?", 
      p: ["The server sends a storm warning to all, 200 KB with a map. For a buoy with a poor connection the buffer of the system is full after 64 KB. A blocking `sendall` would wait, and with it all 10,000. The non-blocking `send` takes what fits and returns the number. The rest stays with you: put it into `outbuf` and tell the selector that you now also want to know when there is room, `sel.modify(sock, EVENT_READ | EVENT_WRITE, client)`.",
          "As soon as it reports “ready to write”, you send on, and when `outbuf` is empty, you take `EVENT_WRITE` out again. This is the most frequent beginner’s mistake: a socket is almost always ready to write, so whoever leaves it registered gets a loop that turns at 100 %. And a limit is needed here too: if a client never reads, its `outbuf` grows for ever. Beyond a certain size, disconnect it or leave out messages. This is called backpressure, and each system with a fast sender needs an answer to it."],
      c: ["key","Send what fits, keep the rest, watch for EVENT_WRITE only while there is a rest."], bad: ["state"], o: {"mem":{"l":"Slow receivers","c":["200 KB to a slow buoy","send() takes 64 KB","the rest waits in outbuf"],"hl":[2]}},
      f: [["state","mem","bad","send() takes 64 KB"]], note: "n = sock.send(outbuf); del outbuf[:n]", m: ["200 KB to a slow buoy","send() takes 64 KB","the rest waits in outbuf"] },
    { tag: "CONCEPT", n: "Time", h: "How do time limits work in the loop?", 
      p: ["Sockets no longer have a `timeout` of their own here, since nobody waits in `recv`. The time belongs to the loop. `select(timeout)` returns at the latest after this time, even if nothing has happened, with an empty list. So the loop calculates each time: which appointment is next? It keeps a heap of `(time, function)`, waits at most until the first one, and then executes everything that is due. That is how `asyncio.sleep`, `call_later` and every `timeout` work.",
          "For `gull` that means: a station that has said nothing for 90 seconds is disconnected. For that you do not need 10,000 timers. One appointment every 10 seconds goes through all clients and looks at `last_heard`. Take `time.monotonic()` for it, not `time.time()`: this one jumps when the clock is set. And because a callback can last longer than planned, an appointment is never exact, only “not before”. If your loop is overloaded, all timers come late, a good value for monitoring."],
      c: ["key","select waits at most until the next appointment. A timer means “not before”, never “exactly”."], on: ["loop"], o: {"mem":{"l":"Time","c":["next appointment in 0.4 s","select(timeout=0.4)","sockets or the appointment, whichever comes first"],"hl":[2]}},
      f: [["loop","mem","good","select(timeout=0.4)"]], note: "heapq.heappush(timers, (monotonic() + 10, check_silence))", m: ["next appointment in 0.4 s","select(timeout=0.4)","sockets or the appointment, whichever comes first"] },
    { tag: "THEORY", n: "Ready or finished", h: "Is that the same on Windows?", 
      p: ["What we have seen is called readiness: the system says “now it would work”, and you do it yourself. The other way is completion: you say “read 4,096 bytes and put them there”, and are told when it is done. Windows has worked like this for a long time, IOCP, and on Linux `io_uring` does it. That is why `asyncio` uses a different loop on Windows, the `ProactorEventLoop`, and why there `selectors` is only the old `select` with at most 512 sockets.",
          "A second border concerns everything that is not a socket. Files on the disk always count as “ready”, although reading can take long, so an event loop does not help with them. The same goes for `getaddrinfo`, the lookup of names, which simply blocks. Both are therefore given to a thread by `asyncio`, `asyncio.to_thread` or `loop.run_in_executor`. When somebody tells you that everything runs in one thread, that is almost right: there are a few helpers in the background for the things that cannot be asked."],
      c: ["key","Readiness: “now it works”. Completion: “it is done”. Files and DNS need a thread."], on: ["sel"], o: {"mem":{"l":"Ready or finished","c":["read a file in the loop","always “ready”, but slow","the loop stands still"],"hl":[2]}},
      f: [["sel","mem","good","always “ready”, but slow"]], note: "data = await asyncio.to_thread(path.read_bytes)", m: ["read a file in the loop","always “ready”, but slow","the loop stands still"] },
    { tag: "SOLUTION", n: "Generators", h: "Can the code look like before again?", 
      p: ["Callbacks tear a simple course of events apart. What we would like to write: read a line, answer, read the next one. A generator can do exactly that, since it can pause in the middle and keeps its local variables. `yield` says to the loop: “wake me when this socket is ready to read”. The loop registers the socket with the generator as data, serves others, and when the selector reports it, continues with `next(gen)`. The code reads like the version with threads, but there is only one.",
          "With `yield from` such functions can be nested: `line = yield from read_line(sock)`. That is the core of `asyncio`, there it is called `await`, the generator a coroutine, and the thing that keeps it going a `Task`. In the program of this lesson the whole loop has about 25 lines. It has no cancelling, no proper error handling and no timers, for which `asyncio` needs some thousand lines. But if you have understood these 25, no error message from the event loop will frighten you any more."],
      c: ["key","yield means: wake me when it is ready. await is the same with a better name."], on: ["loop"], o: {"mem":{"l":"Generators","c":["line = yield from read_line(sock)","the generator pauses, others run","goes on in the same line"],"hl":[2]}},
      f: [["loop","mem","good","the generator pauses, others run"]], note: "def serve(sock): line = yield from read_line(sock)", m: ["line = yield from read_line(sock)","the generator pauses, others run","goes on in the same line"] },
    { tag: "TRADE-OFF", n: "Threads or loop", h: "When is which one better?", 
      p: ["Threads: simple code, every library works, a blocked one does not stop the others. Good up to some hundreds of connections. The loop: tens of thousands of connections in one thread, little memory, no locks between two callbacks. But all the code has to play along, one blocking call stops everyone, and a calculation too. For pure calculation neither helps, there you need processes. And a loop uses only one core; servers therefore start several processes with one loop each.",
          "In practice you hardly ever write with `selectors` directly. You take `asyncio.start_server`, or a web server such as uvicorn, which often uses `uvloop`, the same idea in C. Directly it is useful for small tools without dependencies, for example watching over several child processes and a socket at the same time, and for understanding. `socketserver` and `subprocess.communicate` in the standard library use `selectors` themselves. That `communicate` can read two pipes at once is exactly this."],
      c: ["key","Few connections or foreign blocking code: threads. Many quiet connections: the loop."], on: ["loop"], o: {"mem":{"l":"Threads or loop","c":["10,000 quiet connections","threads: 10,000 stacks","loop: 10,000 small objects"],"hl":[2]}},
      f: [["loop","mem","good","threads: 10,000 stacks"]], note: "server = await asyncio.start_server(handle, \"0.0.0.0\", 5000)", m: ["10,000 quiet connections","threads: 10,000 stacks","loop: 10,000 small objects"] },
    { tag: "CASE", n: "The loop stands still", h: "Why does everybody wait for one?", 
      p: ["After the change to one thread, the harbour master reports that every few minutes all answers take two seconds. The number of clients is not high, the processor is at 10 %. The cause is found in a callback: when a station reports for the first time, it looks up its name by DNS, `socket.gethostbyaddr`. It blocks, sometimes for two seconds. In the old server that affected one thread, here everybody. The smallest blocking call in the most rarely used branch is enough.",
          "How do you find something like that? Measure the duration of each callback, and write a line into the log if it exceeds 50 ms. `asyncio` does that by itself in debug mode, `PYTHONASYNCIODEBUG=1`. Or measure how late a timer is: an appointment every 100 ms that comes after 2,100 ms tells you everything. The repair: do the slow thing in a thread or a process, and get the result back through the loop. And be suspicious of every library that does not say `async` and yet talks to the network."],
      c: ["key","Measure how long each callback takes. The slowest one is the delay of all."], bad: ["loop"], o: {"mem":{"l":"The loop stands still","c":["gethostbyaddr() in a callback, 2 s","the loop stands still","10,000 stations wait"],"hl":[2]}},
      f: [["loop","mem","bad","the loop stands still"]], note: "if monotonic() - start > 0.05: log.warning(\"slow callback %s\", f)", m: ["gethostbyaddr() in a callback, 2 s","the loop stands still","10,000 stations wait"] },
    { tag: "INTERVIEW", n: "One thread, thousands", h: "“How does an event loop work?”", 
      p: ["Three sentences: the sockets are non-blocking. A selector asks the operating system which are ready and waits for all at once. For each ready one the loop continues the piece of code that was waiting for it, until it has to wait again. Then the condition: no piece may block. And the reason why it works: servers mostly wait, they rarely calculate. Whoever then draws the circle “timers, select, callbacks” has explained `asyncio` and Node.js at the same time.",
          "Follow-ups: “Is that parallel?” No, only one thing runs at a time, but many are under way. “Why does nobody need locks?” Between two `await` nobody else runs; across an `await` you do need them. “epoll or select?” `select` looks at all sockets with each call, `epoll` reports only the ready ones. “What about files?” Always ready, therefore a thread. “How do you notice a blocked loop?” By late timers. “What is backpressure?” What you do when the receiver is slower than the sender."],
      c: ["key","Non-blocking, ask for all, continue the ready ones, never block."], on: ["loop"], o: {"mem":{"l":"One thread, thousands","c":["“event loop?”","select → continue → select","one thread, thousands under way"],"hl":[2]}},
      f: [["loop","mem","good","select → continue → select"]], note: "timers → select(until the next one) → run the ready ones → again", m: ["“event loop?”","select → continue → select","one thread, thousands under way"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["Threads that only wait are expensive. Non-blocking sockets and a selector turn it round: a single thread waits for all and works only on those that are ready. The state of each client lives in an object of its own, with a buffer for reading and one for writing, both with an upper limit. `EVENT_WRITE` is registered only while something remains to be sent.",
          "Time limits belong to the loop, and no callback may block, not for a file, not for DNS, not for a long calculation. Generators give the code back its natural order, and out of this grew `async` and `await`. You will rarely write such a loop yourself, but you will often have to understand one that stands still. Now we have bytes, borders and many connections. In the next lesson we speak the language of the web over them: HTTP, by hand."],
      c: ["key","Wait for all in one place, work briefly, keep the state in objects."], on: ["sel"], o: {"mem":{"l":"The rules","c":["10,000 threads","selector and state per client","one thread"],"hl":[2]}},
      f: [["sel","mem","good","selector and state per client"]], note: "select → recv → buffer → message → send → select", m: ["10,000 threads","selector and state per client","one thread"],
      table: [["Situation","Do this"],["`BlockingIOError`","not an error: wait for the selector"],["`b\"\"`","`unregister`, then `close`"],["`send` takes only a part","`outbuf` and `EVENT_WRITE` until it is empty"],["client is silent","`last_heard` and an appointment in the loop"],["file, DNS, calculation","thread or process"],["real project","`asyncio.start_server`"]] },
  ],
  code: { title: 'PYTHON', name: "one_thread.py", local: "sockets and threads", src: `# One thread, many stations: callbacks, a state per client, slow receivers
import selectors
import socket
import threading

sel = selectors.DefaultSelector()
clients, log = set(), []

class Client:
    def __init__(self, sock):
        self.sock, self.inbuf, self.outbuf = sock, b"", bytearray()

    def ready(self, events):
        if events & selectors.EVENT_WRITE:
            self.push()
        if events & selectors.EVENT_READ:
            data = self.sock.recv(4096)               # cannot wait: the selector said so
            if not data:
                return self.close()
            self.inbuf += data
            *lines, self.inbuf = self.inbuf.split(b"\\n")
            for line in lines:
                log.append(line)
                for c in clients:                     # everybody gets it, no locks necessary
                    c.outbuf += line.upper() + b"\\n"
                    c.push()

    def push(self):
        if self.outbuf:
            try:
                n = self.sock.send(self.outbuf)       # perhaps only a part
                del self.outbuf[:n]
            except BlockingIOError:
                pass
        wanted = selectors.EVENT_READ | (selectors.EVENT_WRITE if self.outbuf else 0)
        sel.modify(self.sock, wanted, self.ready)

    def close(self):
        sel.unregister(self.sock)
        self.sock.close()
        clients.discard(self)

def on_accept(events):
    sock, _ = server.accept()
    sock.setblocking(False)
    c = Client(sock)
    clients.add(c)
    sel.register(sock, selectors.EVENT_READ, c.ready)

server = socket.create_server(("127.0.0.1", 0))
server.setblocking(False)
sel.register(server, selectors.EVENT_READ, on_accept)
stop = threading.Event()

def loop():
    while not stop.is_set():
        for key, events in sel.select(timeout=0.05):
            key.data(events)

t = threading.Thread(target=loop)                      # only so that the program can play the stations itself
t.start()

quiet, other = socket.socketpair()
quiet.setblocking(False)
try:
    quiet.recv(1)
except BlockingIOError as e:
    print("nothing there:", type(e).__name__)
quiet.close(); other.close()

def read_until(i, wanted):                             # everybody hears everything: skip the others
    while (line := readers[i].readline().strip()) != wanted:
        pass
    return line

address = server.getsockname()
stations = [socket.create_connection(address, timeout=5) for _ in range(50)]
readers = [s.makefile("rb") for s in stations]
for i, s in enumerate(stations):
    s.sendall(b"hello %d\\n" % i)
    read_until(i, b"HELLO %d" % i)                     # wait until the server knows this one
stations[0].sendall(b"sto")                            # half a message ...
stations[1].sendall(b"calm\\n")                         # ... somebody else in between
print("station 49 hears:", read_until(49, b"CALM"))
stations[0].sendall(b"rm\\n")
print("station 49 hears:", read_until(49, b"STORM"))
stop.set(); t.join()
print("threads for", len(clients), "clients: 1 | messages:", len(log), log[-2:])
for s in stations:
    s.close()`, out: `nothing there: BlockingIOError
station 49 hears: b'CALM'
station 49 hears: b'STORM'
threads for 50 clients: 1 | messages: 52 [b'calm', b'storm']
` },
  codes: [{ title: 'PYTHON', name: "mini_loop.py", local: "sockets", src: `# An event loop in 25 lines: yield means “wake me when this socket is ready”
import selectors
import socket
from collections import deque

class Loop:
    def __init__(self):
        self.sel, self.ready, self.waiting = selectors.DefaultSelector(), deque(), 0

    def spawn(self, gen):
        self.ready.append(gen)

    def run(self):
        while self.ready or self.waiting:
            while self.ready:
                gen = self.ready.popleft()
                try:
                    sock, event = next(gen)            # runs up to the next yield
                except StopIteration:
                    continue                           # this one is finished
                self.sel.register(sock, event, gen)
                self.waiting += 1
            for key, _ in self.sel.select() if self.waiting else []:
                self.sel.unregister(key.fileobj)
                self.waiting -= 1
                self.ready.append(key.data)            # goes on in the next round

def read_line(sock):
    line = b""
    while not line.endswith(b"\\n"):
        yield sock, selectors.EVENT_READ               # asyncio: await
        chunk = sock.recv(1)
        if not chunk:
            break
        line += chunk
    return line.decode().strip()

def write(sock, text):
    data = text.encode() + b"\\n"
    while data:
        yield sock, selectors.EVENT_WRITE
        data = data[sock.send(data):]

def server(sock):
    while line := (yield from read_line(sock)):        # reads like the version with threads
        print("  server got", line)
        yield from write(sock, "ok " + line)
    sock.close()

def station(name, sock, values):
    for v in values:
        yield from write(sock, f"{name}={v}")
        answer = yield from read_line(sock)
        results.append((name, answer))
    sock.close()

results, loop = [], Loop()
for name, values in {"pier": [12.5, 12.6], "buoy": [9.1]}.items():
    a, b = socket.socketpair()
    a.setblocking(False); b.setblocking(False)
    loop.spawn(server(b))
    loop.spawn(station(name, a, values))
loop.run()
print(sorted(results))`, out: `  server got buoy=9.1
  server got pier=12.5
  server got pier=12.6
[('buoy', 'ok buoy=9.1'), ('pier', 'ok pier=12.5'), ('pier', 'ok pier=12.6')]
` }],
  quiz: [["What does `BlockingIOError` from a non-blocking `recv` mean?",["The connection is broken","At the moment nothing is there, ask again later","The other side has closed"],1,"Closed would be b\"\". The selector tells you when it is worth asking again."],["Why is `EVENT_WRITE` registered only while something remains to be sent?",["It is not allowed together with EVENT_READ","It costs a system call","A socket is almost always ready to write, the loop would turn at 100 %"],2,"select would return at once each time."],["A callback calls a blocking database query of 2 seconds. What happens?",["All clients wait 2 seconds","Only this client waits","The selector switches to another thread"],0,"There is only one thread. So no callback may block."]],
  cheat: ["`sock.setblocking(False)`: `recv`, `send`, `accept` never wait; “not now” = `BlockingIOError`, closed = `b\"\"`.","`sel = selectors.DefaultSelector()`; `register(sock, EVENT_READ, data)`; `for key, events in sel.select(timeout)`.","State per client: `inbuf`, `outbuf`, `last_heard`; upper limits for both buffers.","Sending: `n = sock.send(outbuf); del outbuf[:n]`; `EVENT_WRITE` only while there is a rest.","Closing: first `sel.unregister(sock)`, then `sock.close()`.","Time: `select` waits at most until the next appointment (heap, `monotonic`).","Never block in the loop: files, DNS, calculations → `asyncio.to_thread` or a process.","`yield` “wake me when it is ready” → `await`; epoll reports only the ready ones, `select` looks at all."],
}),
/* == end selectors-nonblocking == */
/* == http-from-scratch == */
'http-from-scratch': lesson({
  min: 32,
  learn: ["Read an HTTP request and a response byte by byte","Find the end of a body with Content-Length and chunked","Write a small client and a small server over sockets","Use status codes and methods in the way others expect","Explain keep-alive, HTTP/2 and HTTP/3","Name the attacks that live in careless parsing"],
  met: ["Input", "Operation", "Result"],
  boxes: [["wire","The bytes","globe","lines, then a body"],["req","Request","user","method, path, headers"],["resp","Response","server","status, headers, body"],["parse","The parser","filter","where does it end?"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The page never ends", h: "Why does my client hang?", 
      p: ["The harbour office wants to see the measurements of `gull` in the browser. So the server has to speak HTTP. You know sockets, so you write a client for a first try: connect, send a request, read until `b\"\"` comes. The answer appears on the screen at once, complete, and then the program stands still for a minute before it ends. With another server it gets a page in which strange numbers such as `1f4` stand between the lines.",
          "Both have the same cause as in the first lesson of this module: where does the message end? You waited for the end of the connection, but the server kept it open in case you want more. And the strange numbers were lengths that belong to the protocol, not to the page. HTTP is a set of rules for text over a socket, thirty years old and still readable. In this lesson we read and write it by hand once, so that later you know what a library does for you."],
      c: ["key","HTTP is framing with rules: lines for the head, a length for the body."], bad: ["parse"], o: {"mem":{"l":"The page never ends","c":["read until b\"\"","the server keeps the connection open","the client waits a minute"],"hl":[2]}},
      f: [["parse","mem","bad","the server keeps the connection open"]], note: "b\"HTTP/1.1 200 OK\\r\\nContent-Length: 5\\r\\n\\r\\nhello\"", m: ["read until b\"\"","the server keeps the connection open","the client waits a minute"] },
    { tag: "THEORY", n: "The request", h: "What does a browser really send?", 
      p: ["The first line has three parts: the method, the path, the version: `GET /stations/pier HTTP/1.1`. Then come the headers, one per line, a name, a colon, a value. Then an empty line. That is the end of the head. After it a body can follow, such as the JSON of a new measurement. Every line ends with `\\r\\n`, two bytes, an inheritance from teleprinters. So the end of the head is `\\r\\n\\r\\n`, and this is the separator to look for.",
          "One header is compulsory in HTTP/1.1: `Host`. Many websites share one address, and the server has to know which one you mean. Names of headers do not distinguish upper and lower case: `content-length` and `Content-Length` are the same, so convert them to lower case when reading. The path contains only certain characters; everything else is written as `%` and two hex digits, `ü` as `%C3%BC`. For that there is `urllib.parse.quote`."],
      c: ["key","First line, headers, empty line, body. Each line ends with \\r\\n."], on: ["req"], o: {"mem":{"l":"The request","c":["GET /stations/pier HTTP/1.1","Host: gull.example","empty line: end of the head"],"hl":[2]}},
      f: [["req","mem","good","Host: gull.example"]], note: "b\"GET /stations/pier HTTP/1.1\\r\\nHost: gull.example\\r\\n\\r\\n\"", m: ["GET /stations/pier HTTP/1.1","Host: gull.example","empty line: end of the head"], hub: [["rest","http-anatomy"]] },
    { tag: "THEORY", n: "The response", h: "What do the three digits say?", 
      p: ["The response looks the same, only the first line is different: `HTTP/1.1 200 OK`. Version, status code, and a word for people that no program should read. The first digit is the important one. 2: it worked. 3: look somewhere else, the address is in `Location`. 4: you made a mistake, repeating the same thing does not help. 5: I made a mistake, perhaps it works later. A client that knows only this first digit already behaves sensibly.",
          "The headers describe the body. `Content-Type: application/json` says what it is; for text the encoding is added, `text/html; charset=utf-8`. `Content-Length: 5` says how many bytes, not characters. A few responses never have a body, no matter what the headers say: every answer to a `HEAD` request, and the codes 204 and 304. Whoever forgets that waits for bytes that never come, or takes the next response for the body of this one."],
      c: ["key","2 worked, 3 elsewhere, 4 your mistake, 5 mine. HEAD, 204 and 304 have no body."], on: ["resp"], o: {"mem":{"l":"The response","c":["HTTP/1.1 404 Not Found","4: the client is wrong","do not repeat"],"hl":[2]}},
      f: [["resp","mem","good","4: the client is wrong"]], note: "version, status, reason = line.split(\" \", 2)", m: ["HTTP/1.1 404 Not Found","4: the client is wrong","do not repeat"],
      table: [["Code","Meaning"],["200, 201, 204","fine, created, fine without a body"],["301, 308 / 302, 307","moved for good / for the moment"],["400, 401, 403, 404","invalid, who are you?, not allowed, does not exist"],["409, 422, 429","conflict, content wrong, too many requests"],["500, 502, 503, 504","error, bad neighbour, overloaded, neighbour too slow"]] },
    { tag: "CONCEPT", n: "Where the body ends", h: "Which three ways are there?", 
      p: ["First way: `Content-Length: 5`. After the empty line exactly 5 bytes, then the message is over. Second way: `Transfer-Encoding: chunked`. The server does not know the length yet since it is still producing the content, so it sends pieces: a line with the length in hexadecimal, the piece, `\\r\\n`, and so on, at the end a piece with length 0. That is what the `1f4` was: 500 bytes are coming. Third way, only for responses: neither of the two, then the body goes on until the connection is closed.",
          "The order matters. If `Transfer-Encoding` is there, it wins, and `Content-Length` is ignored; if both are there, a server should refuse the request, and we will soon see why. A request without both has no body. So a reader is a small decision tree in front of a loop you know: `read_exactly(n)`. Notice that the pieces of chunked have nothing to do with the packets of the network. A piece can be spread over ten `recv` calls."],
      c: ["key","Chunked, otherwise Content-Length, otherwise until the end of the connection."], on: ["parse"], o: {"mem":{"l":"Where the body ends","c":["1f4\\r\\n + 500 bytes + \\r\\n","0\\r\\n\\r\\n","the body is complete"],"hl":[2]}},
      f: [["parse","mem","good","0\\r\\n\\r\\n"]], note: "size = int(line, 16); body += read_exactly(size)", m: ["1f4\\r\\n + 500 bytes + \\r\\n","0\\r\\n\\r\\n","the body is complete"] },
    { tag: "CONCEPT", n: "The client", h: "How do I read a response correctly?", 
      p: ["`conn.makefile(\"rb\")` gives us a file object, and with it a client becomes short. `readline()` for the first line, `readline()` for each header until an empty line, then the body in one of the three ways. For lines there is a limit here too: `f.readline(65537)`, otherwise a server without a line break fills your memory. `Accept-Encoding` you leave out, then nothing arrives compressed. And as the last header `Connection: close`, if you want only one answer.",
          "Python has exactly this in its standard library, `http.client`, and a layer above it `urllib.request`. Both work without an installation and are good for small scripts. They do little for comfort: no pool, no automatic JSON, and `urlopen` without `timeout` waits for ever. In the next lesson `httpx` and `requests` take over. In a project you never write an HTTP parser yourself, for reasons that come in two steps. Here we do it to understand."],
      c: ["key","readline for the head, read(n) for the body, limits for both."], on: ["parse"], o: {"mem":{"l":"The client","c":["readline() until an empty line","headers as a dict in lower case","read(length)"],"hl":[2]}},
      f: [["parse","mem","good","headers as a dict in lower case"]], note: "with urllib.request.urlopen(url, timeout=10) as r: r.status, r.read()", m: ["readline() until an empty line","headers as a dict in lower case","read(length)"] },
    { tag: "CONCEPT", n: "The server", h: "What does a web framework do underneath?", 
      p: ["Accept a connection, read a request, choose a function by method and path, write its answer, and from the beginning. That is a web server, and with what you know it takes 40 lines. The interesting part is the choice in the middle, called routing: a dict from `(\"GET\", \"/stations\")` to a function, or patterns with variable parts. Everything above it, FastAPI or Django, is comfort around this core: check the input, convert the output, sign people in.",
          "The seam between server and framework has a standard: WSGI, a function `app(environ, start_response)`, and for `async` ASGI. The server, gunicorn or uvicorn, speaks HTTP, the framework speaks Python. That is why you can exchange one for the other. The standard library has `http.server`: `python -m http.server` shows the files of a folder in the browser, practical for a quick look. It is not made for the internet, the documentation says so clearly."],
      c: ["key","Read, choose, answer. Server and framework meet at WSGI or ASGI."], on: ["resp"], o: {"mem":{"l":"The server","c":["(\"GET\", \"/stations\")","dict of functions","200, JSON"],"hl":[2]}},
      f: [["resp","mem","good","dict of functions"]], note: "def app(environ, start): start(\"200 OK\", [(\"Content-Type\", \"text/plain\")]); return [b\"hi\"]", m: ["(\"GET\", \"/stations\")","dict of functions","200, JSON"] },
    { tag: "PROBLEM", n: "Two readers", h: "What is request smuggling?", 
      p: ["Between browser and server there is usually another program, a load balancer or proxy. Both read the same bytes. Imagine a request with `Content-Length: 6` and `Transfer-Encoding: chunked` at the same time. The proxy goes by the one, the server by the other. Then they disagree on where the request ends, and the rest counts as the beginning of the next request, that of a stranger. In this way an attacker puts words into the mouth of another user. This is called request smuggling.",
          "The remedy is strictness: both headers, two different lengths, `Content-Length: +5`, a space before the colon: answer 400 and close. “Be generous in what you accept” is bad advice at such a border. Watch out in Python: `int(\"+5\")`, `int(\" 5 \")` and `int(\"1_0\")` all work, but none of them is a valid length. Real parsers check `isdigit()` on ASCII first. This class of errors has been found in almost every server, which is the reason why you use a well-tested one."],
      c: ["warn","Two programs that read the same bytes differently are a security hole."], bad: ["parse"], o: {"mem":{"l":"Two readers","c":["Content-Length: 6 and chunked","proxy and server find different ends","the rest becomes a foreign request"],"hl":[2]}},
      f: [["parse","mem","bad","proxy and server find different ends"]], note: "if \"transfer-encoding\" in h and \"content-length\" in h: raise BadRequest", m: ["Content-Length: 6 and chunked","proxy and server find different ends","the rest becomes a foreign request"] },
    { tag: "PROBLEM", n: "A line too many", h: "What happens with \\r\\n in a header?", 
      p: ["A download gets its file name from the user: `f\"Content-Disposition: attachment; filename={name}\"`. Somebody calls their file `a.txt\\r\\nSet-Cookie: admin=1`. Since `\\r\\n` separates headers, your server now sends a header that you never wrote. With two of them the attacker even begins the body. This is header injection, the same idea as SQL injection or `shell=True`: foreign text ends up in a place where certain characters have a meaning.",
          "So a header value must not contain a line break, and whoever writes one checks that. `http.client` and all frameworks refuse it with an error today; if you put strings together yourself, nobody does. The same applies to the path: a path from outside such as `/files/../../etc/passwd` must be resolved and checked, as in the module about files. And to the size: limits for the first line, for the number of headers, for the body. The usual answers are 414, 431 and 413."],
      c: ["key","No \\r or \\n from strangers in a header. And limits for everything."], bad: ["req"], o: {"mem":{"l":"A line too many","c":["filename = “a.txt\\r\\nSet-Cookie: …”","the value breaks out","a header you never wrote"],"hl":[2]}},
      f: [["req","mem","bad","the value breaks out"]], note: "if \"\\r\" in value or \"\\n\" in value: raise ValueError(\"line break in header\")", m: ["filename = “a.txt\\r\\nSet-Cookie: …”","the value breaks out","a header you never wrote"] },
    { tag: "THEORY", n: "Methods", h: "What does a method promise?", 
      p: ["`GET` only reads: it may be repeated, cached, and called in advance by a browser or a search engine. So a link that deletes something is a mistake; somebody’s crawler will follow it. `PUT` replaces a thing completely, `DELETE` removes it. Both can be repeated without changing the result; that is called idempotent. `POST` creates or triggers something, and twice means two orders. `PATCH` changes parts, `HEAD` is a `GET` without a body, `OPTIONS` asks what is allowed.",
          "These promises are not decoration; programs in between rely on them. If a connection breaks before the answer arrives, a client may send a `GET` or `PUT` again by itself, a `POST` not. If you want to make a `POST` repeatable, send a number of your own along, `Idempotency-Key`, exactly the trick of `gull` in the first lesson. Payment services work like that. HTTP itself remembers nothing between two requests; whoever needs that sends a cookie or a token each time."],
      c: ["key","GET changes nothing. PUT and DELETE may be repeated, POST may not."], on: ["req"], o: {"mem":{"l":"Methods","c":["the answer to a POST gets lost","send again?","two orders, unless there is a key"],"hl":[2]}},
      f: [["req","mem","good","send again?"]], note: "POST /orders   Idempotency-Key: 4711-a", m: ["the answer to a POST gets lost","send again?","two orders, unless there is a key"],
      table: [["Method","reads only","repeatable"],["GET, HEAD","yes","yes"],["PUT, DELETE","no","yes"],["POST, PATCH","no","not guaranteed"]] },
    { tag: "TRADE-OFF", n: "Keep it open", h: "What do HTTP/2 and HTTP/3 change?", 
      p: ["Every new connection costs round trips: one for TCP, one more for TLS. For 50 small pictures this is more than the content. Since HTTP/1.1 the connection therefore stays open by default, keep-alive, and the next request goes over the same one. That works only if both sides find the end of a message exactly, or the rest gets mixed up. But one after the other: a slow answer holds up all behind it. Browsers open six connections per host for that reason.",
          "HTTP/2 divides everything into small numbered frames, and many requests and answers travel mixed over one connection. The headers are compressed. What remains is TCP: one lost packet stops all of them. HTTP/3 uses QUIC over UDP, and there only the affected one waits. For you the good news is that method, path, headers and status stay the same; only the packing differs. In Python `httpx` speaks HTTP/2 if you want, but for your code hardly anything changes."],
      c: ["key","The meaning has stayed the same since 1.1, only the packing changes."], on: ["wire"], o: {"mem":{"l":"Keep it open","c":["HTTP/1.1: one after the other","HTTP/2: mixed over one TCP","HTTP/3: over QUIC, losses affect only one"],"hl":[2]}},
      f: [["wire","mem","good","HTTP/2: mixed over one TCP"]], note: "Connection: keep-alive   →   the next request without a handshake", m: ["HTTP/1.1: one after the other","HTTP/2: mixed over one TCP","HTTP/3: over QUIC, losses affect only one"] },
    { tag: "CASE", n: "Looking at the wire", h: "How do I find an error in HTTP?", 
      p: ["The station reports “400 Bad Request”, and the server log is empty. In a case like this do not guess, look at the bytes. `curl -v https://…` shows what is sent with `>` and what is received with `<`. If `curl` works and your program does not, compare the two requests line by line. Very often it is a header: `Content-Type` is missing, `Host` is wrong, the length was counted in characters and there is an `ü` in the text.",
          "That was the case here: `len(text)` instead of `len(text.encode())`. With `storm` it worked, with `Böe` the server waited for a byte that had already come, one too few was announced, and the last bracket of the JSON was missing. The opposite direction is just as useful: a tiny server that prints everything that arrives. With sockets that is five lines, and it shows you what a library really sends. For encrypted connections a tool such as mitmproxy helps, for your own traffic."],
      c: ["key","Do not guess, look at the bytes. curl -v or a socket that prints."], on: ["wire"], o: {"mem":{"l":"Looking at the wire","c":["{\"wind\": \"Böe\"}","len(text) = 15, bytes = 16","the last bracket is missing"],"hl":[2]}},
      f: [["wire","mem","good","len(text) = 15, bytes = 16"]], note: "body = json.dumps(d).encode(); headers[\"Content-Length\"] = str(len(body))", m: ["{\"wind\": \"Böe\"}","len(text) = 15, bytes = 16","the last bracket is missing"] },
    { tag: "INTERVIEW", n: "From URL to page", h: "“What happens when you call a URL?”", 
      p: ["The classic question, and you now know the middle of it. Take the parts in order: the URL is split up, DNS turns the name into an address, TCP connects, TLS encrypts, then the request: method, path, `Host`, empty line. The server reads up to `\\r\\n\\r\\n`, chooses a function, answers with status, headers, body. The client finds the end by length or chunked and keeps the connection for the next one. Then ask where you should go deeper.",
          "Follow-ups: “How does the receiver know where the body ends?” Chunked, otherwise length, otherwise the end of the connection. “302 or 307?” After 302 many clients turn a `POST` into a `GET`, 307 forbids that. “401 or 403?” Who are you, and: I know you, but no. “502 or 504?” The proxy got nonsense from the server behind it, or nothing in time. “Is HTTP stateless?” The protocol yes, applications bring their state along in cookies."],
      c: ["key","DNS, TCP, TLS, request, response, end by length. Then go deeper where they want."], on: ["req"], o: {"mem":{"l":"From URL to page","c":["“call a URL”","DNS → TCP → TLS → HTTP","and how the end is found"],"hl":[2]}},
      f: [["req","mem","good","DNS → TCP → TLS → HTTP"]], note: "name → address → connection → encryption → request → response", m: ["“call a URL”","DNS → TCP → TLS → HTTP","and how the end is found"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["HTTP is text with rules over a byte stream: a first line, headers, an empty line, a body. The end of the head is `\\r\\n\\r\\n`, the end of the body comes from chunked, from the length, or from the end of the connection. Count bytes, not characters. Methods promise whether something may be repeated, and the first digit of the status says who made the mistake.",
          "Whoever reads such messages has to be strict: limits for everything, no contradictions, no line breaks from strangers. That is why in real projects you leave the parsing to a proven library. You have now seen what it does, and you can look at the wire when something goes wrong. In the next lesson we use the comfortable tools, `requests` and `httpx`, and take care of what they do not do by themselves: time limits, repetition, and a pool."],
      c: ["key","Head until the empty line, body by length, be strict, look at the bytes."], on: ["wire"], o: {"mem":{"l":"The rules","c":["the client hangs","it did not look for the end","Content-Length or chunked"],"hl":[2]}},
      f: [["wire","mem","good","it did not look for the end"]], note: "first line + headers + \\r\\n + body", m: ["the client hangs","it did not look for the end","Content-Length or chunked"],
      table: [["Question","Answer"],["end of the head","`\\r\\n\\r\\n`"],["end of the body","chunked, `Content-Length`, end of the connection"],["no body at all","`HEAD`, 204, 304"],["may I repeat?","GET, PUT, DELETE yes, POST only with a key"],["contradictory lengths","400 and close"],["quick look","`curl -v`, `python -m http.server`"]] },
  ],
  code: { title: 'PYTHON', name: "client.py", local: "sockets and threads", src: `# An HTTP client by hand: head, then the body in three ways
import http.server
import io
import json
import threading
import socket

class BadMessage(Exception):
    pass

def read_response(f, method="GET"):
    version, status, *_ = f.readline(65537).decode("latin-1").split(" ", 2)
    headers = {}
    while (line := f.readline(65537)) not in (b"\\r\\n", b""):
        name, sep, value = line.decode("latin-1").partition(":")
        if not sep or name != name.strip():
            raise BadMessage(f"header {line!r}")
        headers[name.lower()] = value.strip()
    if method == "HEAD" or status in ("204", "304"):
        body, how = b"", "no body"
    elif headers.get("transfer-encoding", "").lower() == "chunked":
        body, how = b"", "chunked"
        while size := int(f.readline(100).split(b";")[0], 16):
            body += f.read(size)
            f.read(2)                                     # \\r\\n after each piece
        f.readline(100)
    elif "content-length" in headers:
        n = int(headers["content-length"])
        body, how = f.read(n), "length"
        if len(body) < n:
            raise BadMessage(f"only {len(body)} of {n} bytes")
    else:
        body, how = f.read(), "until the end"
    return int(status), headers, body, how

wire = (b"HTTP/1.1 200 OK\\r\\nContent-Length: 5\\r\\n\\r\\nhello"
        b"HTTP/1.1 200 OK\\r\\nTransfer-Encoding: chunked\\r\\n\\r\\n4\\r\\ntemp\\r\\n5\\r\\n=12.5\\r\\n0\\r\\n\\r\\n"
        b"HTTP/1.1 204 No Content\\r\\n\\r\\n"
        b"HTTP/1.0 200 OK\\r\\n\\r\\nthe rest of the connection")
f = io.BytesIO(wire)                                      # four answers over one connection
for _ in range(4):
    status, headers, body, how = read_response(f)
    print(status, how, body)

class Handler(http.server.BaseHTTPRequestHandler):        # a real server from the standard library
    protocol_version = "HTTP/1.1"
    def do_GET(self):
        body = json.dumps({"path": self.path, "host": self.headers["Host"]}).encode()
        self.send_response(200)
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)
    def log_message(self, *a):
        pass

server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), Handler)
server.daemon_threads = True
threading.Thread(target=server.serve_forever, daemon=True).start()
with socket.create_connection(server.server_address, timeout=5) as s, s.makefile("rb") as f:
    for path in ("/stations/pier", "/stations/buoy"):     # keep-alive: two requests, one connection
        s.sendall(f"GET {path} HTTP/1.1\\r\\nHost: gull.example\\r\\n\\r\\n".encode())
        print(read_response(f)[2].decode())
server.shutdown(); server.server_close()`, out: `200 length b'hello'
200 chunked b'temp=12.5'
204 no body b''
200 until the end b'the rest of the connection'
{"path": "/stations/pier", "host": "gull.example"}
{"path": "/stations/buoy", "host": "gull.example"}
` },
  codes: [{ title: 'PYTHON', name: "server.py", src: `# The core of a web framework: read a request, choose, answer, and be strict
import io
import json

class Refuse(Exception):
    def __init__(self, status, why):
        self.status, self.why = status, why

def read_request(f, max_body=1000):
    line = f.readline(2001)
    if not line:
        return None
    if len(line) > 2000:
        raise Refuse(414, "path too long")
    try:
        method, path, version = line.decode("ascii").split()
    except ValueError:
        raise Refuse(400, "first line") from None
    headers = {}
    while (line := f.readline(2001)) != b"\\r\\n":
        name, sep, value = line.decode("latin-1").partition(":")
        if not line.endswith(b"\\r\\n") or not sep or name != name.strip() or len(headers) >= 50:
            raise Refuse(400, "header")
        name, value = name.lower(), value.strip()
        if name in headers and name in ("content-length", "host"):
            raise Refuse(400, f"{name} twice")
        headers[name] = value
    if "host" not in headers:
        raise Refuse(400, "no Host")
    if "transfer-encoding" in headers:
        raise Refuse(400 if "content-length" in headers else 501, "transfer-encoding")
    length = headers.get("content-length", "0")
    if not (length.isascii() and length.isdigit()):        # int() alone would accept "+5" and "1_0"
        raise Refuse(400, f"length {length!r}")
    if int(length) > max_body:
        raise Refuse(413, "body too big")
    return method, path, headers, f.read(int(length))

REASONS = {200: "OK", 201: "Created", 404: "Not Found", 405: "Method Not Allowed"}

def response(status, data, **headers):
    body = json.dumps(data, ensure_ascii=False).encode()
    lines = [f"HTTP/1.1 {status} {REASONS.get(status, 'Error')}"]
    for name, value in {"Content-Type": "application/json", "Content-Length": str(len(body)), **headers}.items():
        if "\\r" in value or "\\n" in value:
            raise ValueError("line break in header")
        lines.append(f"{name}: {value}")
    return "\\r\\n".join(lines).encode("latin-1") + b"\\r\\n\\r\\n" + body

values = {"pier": 12.5}
routes = {
    ("GET", "/stations"): lambda body: (200, values),
    ("POST", "/stations"): lambda body: (201, values.update(json.loads(body)) or values),
}

def handle(raw):
    f, out = io.BytesIO(raw), []
    try:
        while request := read_request(f):                  # keep-alive: until nothing more comes
            method, path, headers, body = request
            if function := routes.get((method, path)):
                out.append(response(*function(body)))
            else:
                known = any(p == path for _, p in routes)
                out.append(response(405 if known else 404, {"error": path}))
    except Refuse as e:
        out.append(response(e.status, {"error": e.why}))   # and close: the rest cannot be trusted
    return out

H = b"Host: gull.example\\r\\n"
body = '{"Böe": 9.1}'.encode()
good = (b"GET /stations HTTP/1.1\\r\\n" + H + b"\\r\\n"
        + b"POST /stations HTTP/1.1\\r\\n" + H + b"Content-Length: %d\\r\\n\\r\\n" % len(body) + body
        + b"DELETE /stations HTTP/1.1\\r\\n" + H + b"\\r\\n")
for answer in handle(good):
    head, _, content = answer.partition(b"\\r\\n\\r\\n")
    print(head.split(b"\\r\\n")[0].decode(), "|", content.decode())
for name, bad in {
    "no host": b"GET / HTTP/1.1\\r\\n\\r\\n",
    "both lengths": b"POST / HTTP/1.1\\r\\n" + H + b"Content-Length: 6\\r\\nTransfer-Encoding: chunked\\r\\n\\r\\n0\\r\\n\\r\\nG",
    "length +5": b"POST / HTTP/1.1\\r\\n" + H + b"Content-Length: +5\\r\\n\\r\\nhello",
    "space": b"GET / HTTP/1.1\\r\\n" + H + b"Content-Length : 5\\r\\n\\r\\nhello",
    "huge": b"POST / HTTP/1.1\\r\\n" + H + b"Content-Length: 99999\\r\\n\\r\\n",
}.items():
    [answer] = handle(bad)
    print(f"{name:13}", answer.split(b" ")[1].decode(), answer.partition(b"\\r\\n\\r\\n")[2].decode())`, out: `HTTP/1.1 200 OK | {"pier": 12.5}
HTTP/1.1 201 Created | {"pier": 12.5, "Böe": 9.1}
HTTP/1.1 405 Method Not Allowed | {"error": "/stations"}
no host       400 {"error": "no Host"}
both lengths  400 {"error": "transfer-encoding"}
length +5     400 {"error": "length '+5'"}
space         400 {"error": "header"}
huge          413 {"error": "body too big"}
` }],
  quiz: [["How does a client recognise the end of a response with `Transfer-Encoding: chunked`?",["By the header Content-Length","By a piece with length 0","By the packet size of the network"],1,"Each piece announces its length in hexadecimal, 0 is the last."],["A `POST` got no answer because the connection broke. May the client simply send it again?",["Yes, HTTP removes duplicates","Yes, POST is idempotent","Not without a key that the server recognises, otherwise it may happen twice"],2,"GET, PUT and DELETE may be repeated, POST not without a further agreement."],["The body is `{\"wind\": \"Böe\"}`. What belongs in `Content-Length`?",["The number of bytes after encoding","The number of characters","The number of characters plus two for \\r\\n"],0,"ü, ö and the like take two bytes in UTF-8. So encode first, then count."]],
  cheat: ["Request: `METHOD path HTTP/1.1\\r\\n`, headers, `\\r\\n`, body. Response: `HTTP/1.1 200 OK\\r\\n`, the same afterwards.","End of the head: `\\r\\n\\r\\n`. Body: chunked → `Content-Length` → until the connection ends.","No body: `HEAD`, 204, 304. `Content-Length` counts bytes: `len(text.encode())`.","2 worked · 3 `Location` · 4 the client’s mistake · 5 the server’s mistake (perhaps later).","Repeatable: GET, HEAD, PUT, DELETE; `POST` only with an `Idempotency-Key`.","Strict: both lengths, two `Content-Length`, `+5`, space before the colon → 400 and close (request smuggling).","No `\\r\\n` from strangers in header values; limits for line, headers, body (414, 431, 413).","Tools: `curl -v`, `python -m http.server`, `http.client`, `urllib.request.urlopen(url, timeout=10)`."],
}),
/* == end http-from-scratch == */
/* == requests-httpx == */
'requests-httpx': lesson({
  min: 32,
  learn: ["Send requests with params, json and headers correctly","Share a client and its pool of connections","Set the four time limits on purpose","Repeat only what may be repeated, with growing pauses","Stream large answers","Test code that calls an API without a network"],
  met: ["Input", "Operation", "Result"],
  boxes: [["code","Your code","user","get, post"],["client","Client and pool","layers","one for the whole program"],["time","Time and retries","clock","limits, pauses"],["api","The other side","cloud","slow, busy, sometimes gone"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "One line, five faults", h: "What is wrong with requests.get(url).json()?", 
      p: ["`gull` wants to compare its measurements with the forecast of a weather service. `requests.get(url).json()`, one line, and it works. On Sunday the whole program stands still: the service accepts connections but no longer answers, and the call waits for ever. On Monday it reports “Expecting value: line 1 column 1”: the service had sent an error page in HTML with status 502, and nobody looked at the status. On Tuesday it is slow, since each of 500 calls opens a new connection.",
          "On Wednesday somebody adds a loop that tries again at once after an error. The service, just about to recover, gets ten times the load from all stations at the same time and goes down again. The one line was not wrong, it was only the friendly half. This lesson adds the other half: time limits, checking the status, a shared client, sensible repetition, and tests that do not need the service."],
      c: ["key","The call is one line. The work is in what happens when it goes wrong."], bad: ["api"], o: {"mem":{"l":"One line, five faults","c":["requests.get(url).json()","the service does not answer","the program stands still for ever"],"hl":[2]}},
      f: [["api","mem","bad","the service does not answer"]], note: "json.decoder.JSONDecodeError: Expecting value: line 1 column 1 (char 0)", m: ["requests.get(url).json()","the service does not answer","the program stands still for ever"] },
    { tag: "CONCEPT", n: "Two libraries", h: "requests or httpx?", 
      p: ["`requests` is the old friend: since 2011, in countless examples, only synchronous, only HTTP/1.1. `httpx` has almost the same interface and in addition an asynchronous client, HTTP/2, and time limits switched on by default. For new code I take the `httpx` interface; in a project that uses `requests` nobody has to change. Two differences to remember: `requests` has no time limit at all if you say nothing, `httpx` 5 seconds. `requests` follows redirects by itself, `httpx` only with `follow_redirects=True`.",
          "A note on the state in 2026: `httpx` itself has hardly moved since version 0.28. Pydantic continues it under the name `httpx2`, a fork with the same interface; to change over you replace the name in the dependencies and in the import. Do not mix the two carelessly, since `httpx.ConnectError` and `httpx2.ConnectError` are different classes, and an `except` for one does not catch the other. Everything in this lesson applies to both, and the ideas apply to every client."],
      c: ["key","Same interface, different defaults: requests waits for ever, httpx for 5 seconds."], on: ["code"], o: {"mem":{"l":"Two libraries","c":["requests: no time limit, follows redirects","httpx: 5 s, does not follow","check both when changing"],"hl":[2]}},
      f: [["code","mem","good","httpx: 5 s, does not follow"]], note: "r = httpx.get(\"https://api.example/forecast\", params={\"at\": \"pier\"}, timeout=10)", m: ["requests: no time limit, follows redirects","httpx: 5 s, does not follow","check both when changing"],
      table: [["Topic","`requests`","`httpx`"],["time limit","none","5 seconds"],["redirects","followed","only if you say so"],["shared client","`Session()`","`Client()`"],["`async`","no","`AsyncClient()`"],["raw body","`data=`","`content=`"]] },
    { tag: "CONCEPT", n: "Asking correctly", h: "Where do the values go?", 
      p: ["Never build an address with an f-string from values. `params={\"q\": \"wind & rain\"}` encodes `&`, spaces and `ü` correctly, and nobody can smuggle in a further parameter. `json={…}` turns a dict into JSON and sets `Content-Type`; `data={…}` sends it as a form instead, a popular cause of a 400 or 422. Headers go into `headers=`, login into `headers={\"Authorization\": f\"Bearer {token}\"}`, never into the address, since addresses end up in logs.",
          "On the way back look at the status first. `r.raise_for_status()` turns 4xx and 5xx into an exception; without it, a 404 is simply an answer. Only then `r.json()`. This can still fail if the service sends something else, and it says nothing about whether the fields are right. For that check the content as with any input from outside, with `pydantic` for example. The three steps, status, format, content, belong into one function, and the rest of your program sees only a `Forecast`."],
      c: ["key","params, json, headers for sending. Status, format, content for receiving."], on: ["code"], o: {"mem":{"l":"Asking correctly","c":["params={\"q\": \"wind & rain\"}","encoded","?q=wind+%26+rain"],"hl":[2]}},
      f: [["code","mem","good","encoded"]], note: "r = client.post(\"/values\", json={\"temp\": 12.5}); r.raise_for_status(); data = r.json()", m: ["params={\"q\": \"wind & rain\"}","encoded","?q=wind+%26+rain"] },
    { tag: "CONCEPT", n: "One client", h: "Why not call httpx.get everywhere?", 
      p: ["`httpx.get` creates a client, opens a connection, asks, and closes everything again. The handshakes for TCP and TLS take two to three round trips, often longer than the question itself. A `Client` keeps connections in a pool: the next call to the same host takes one that is already open. With 500 calls to a service 40 ms away that saves a minute. It also holds what is always the same: `base_url`, headers, time limits, and cookies.",
          "So one client for the whole program, created at the start, closed at the end, passed on to the functions that need it. The most frequent mistake is a `with httpx.Client()` inside the function that is called in a loop; that is again a new pool each time. A client may be used by several threads. The pool has limits: 100 connections, of which 20 are kept idle. If all are busy, a call waits for a free one. And an answer that you never read completely or close occupies its place."],
      c: ["key","One client per program, not per call. It keeps connections open and holds the settings."], on: ["client"], o: {"mem":{"l":"One client","c":["500 calls, 500 handshakes","one Client","500 calls, a few connections"],"hl":[2]}},
      f: [["client","mem","good","one Client"]], note: "client = httpx.Client(base_url=\"https://api.example\", headers={\"User-Agent\": \"gull/1.0\"}, timeout=10)", m: ["500 calls, 500 handshakes","one Client","500 calls, a few connections"] },
    { tag: "THEORY", n: "Four time limits", h: "What exactly does timeout=5 limit?", 
      p: ["Not the whole call! There are four different waits. `connect`: until the connection stands. `read`: until the next piece of the answer comes, not until the answer is complete. `write`: until a piece has been sent. `pool`: until a connection of the pool is free. `timeout=5` means 5 seconds for each of them. A server that sends one byte every four seconds never exceeds this limit, and your call lasts for hours. `requests` knows only connect and read: `timeout=(3, 10)`.",
          "If you need a limit for everything, you have to add it. In `async` code with `asyncio.timeout(20)`, in synchronous code by streaming and looking at the clock yourself. How long is right? Connect short, 3 seconds. Read according to what the other side needs in bad cases, a little above its 99th percentile, not “60 to be on the safe side”: every waiting call blocks one of your threads. And your own limit has to be shorter than the one of whoever is waiting for you."],
      c: ["warn","timeout=5 limits each wait, not the whole call."], on: ["time"], o: {"mem":{"l":"Four time limits","c":["one byte every 4 seconds","read limit of 5 s is never exceeded","the call lasts for hours"],"hl":[2]}},
      f: [["time","mem","good","read limit of 5 s is never exceeded"]], note: "httpx.Timeout(10, connect=3)", m: ["one byte every 4 seconds","read limit of 5 s is never exceeded","the call lasts for hours"],
      table: [["Limit","waits for","Exception"],["`connect`","connection","`ConnectTimeout`"],["`read`","the next piece","`ReadTimeout`"],["`write`","sending a piece","`WriteTimeout`"],["`pool`","a free connection","`PoolTimeout`"]], hub: [["rest","timeouts-retries"]] },
    { tag: "PROBLEM", n: "Trying again", h: "When does repeating do harm?", 
      p: ["Three questions before each repetition. First: can it help? 400, 401, 404 no, the same request brings the same answer. 429, 502, 503, 504 and connection errors yes. Second: is it allowed? `GET`, `PUT`, `DELETE` yes. With `POST` a `ReadTimeout` means: perhaps it has already happened. Only with an idempotency key, or if it is certain that nothing arrived, such as `ConnectError`. Third: when? Not at once. If the service is overloaded, it needs rest, not more.",
          "So growing pauses: 0.5, 1, 2, 4 seconds, with an upper limit, and with chance in them, jitter. Without chance, 10,000 stations that failed at the same second come back at the same second. If the service names a time itself, in the header `Retry-After`, take this one. After three or four attempts stop. And repeat in one place only: if three layers above each other each try three times, 27 calls arrive at the bottom. That is how a small disturbance becomes a big one."],
      c: ["key","Can it help, is it allowed, when? With growing, random pauses, and in one place only."], bad: ["time"], o: {"mem":{"l":"Trying again","c":["10,000 stations fail at once","pause of exactly 1 s","all come back at the same moment"],"hl":[2]}},
      f: [["time","mem","bad","pause of exactly 1 s"]], note: "pause = random.uniform(0, min(30, 0.5 * 2 ** attempt))", m: ["10,000 stations fail at once","pause of exactly 1 s","all come back at the same moment"] },
    { tag: "SOLUTION", n: "Retries built in", h: "Which part do the libraries take over?", 
      p: ["In `requests` the ability sits in `urllib3`: `Retry(total=3, backoff_factor=0.5, status_forcelist=[502, 503, 504])`, mounted with `session.mount(\"https://\", HTTPAdapter(max_retries=retry))`. It observes `Retry-After` and by default does not repeat a `POST` after it has been sent. In `httpx` there is only `HTTPTransport(retries=3)`, and that applies exclusively to failed connecting. For everything else you write a small function or take `tenacity`, which offers all this as a decorator.",
          "Your own function is about fifteen lines, and there you see what it decides. Give it `sleep` and the clock as parameters, then the test takes milliseconds. If a service is down for a long time, even polite repeating is a waste: each user waits for three failed attempts. Then a circuit breaker helps: after five failures in a row do not ask at all for 30 seconds but answer with an error or an old value at once. After that one single call tests whether it works again."],
      c: ["key","requests: Retry of urllib3. httpx: only connecting, the rest is your function or tenacity."], on: ["client"], o: {"mem":{"l":"Retries built in","c":["5 failures in a row","circuit open for 30 s","answer at once, spare the service"],"hl":[2]}},
      f: [["client","mem","good","circuit open for 30 s"]], note: "session.mount(\"https://\", HTTPAdapter(max_retries=Retry(total=3, backoff_factor=0.5)))", m: ["5 failures in a row","circuit open for 30 s","answer at once, spare the service"] },
    { tag: "CONCEPT", n: "Large answers", h: "How do I load 5 GB?", 
      p: ["`httpx.get(url)` reads the whole answer into memory before you get it. For the archive of all measurements that is 5 GB. With `client.stream(\"GET\", url)` you get the head first and can look at status and `Content-Length`; then `iter_bytes()` returns piece by piece, and you write each one into a file. In `requests` it is `stream=True` and `iter_content(65536)`. The `with` around it matters: it gives the connection back, even if you stop halfway.",
          "While you are at it, protect yourself. Count along and stop above a limit, since `Content-Length` can be missing or wrong. Write into a temporary file and rename it only when everything is there, as with every file that must not be half finished. Compare a checksum, if there is one. After a break you can continue with the header `Range: bytes=1000-`; if the server answers 206, it sends only the rest, if 200, it begins again from the start, and you have to as well."],
      c: ["key","stream, count, temporary file, rename. Never 5 GB into memory."], on: ["client"], o: {"mem":{"l":"Large answers","c":["client.stream(\"GET\", url)","pieces of a few KB","temporary file, then rename"],"hl":[2]}},
      f: [["client","mem","good","pieces of a few KB"]], note: "with client.stream(\"GET\", url) as r: for chunk in r.iter_bytes(): f.write(chunk)", m: ["client.stream(\"GET\", url)","pieces of a few KB","temporary file, then rename"] },
    { tag: "CONCEPT", n: "Hooks and auth", h: "Where does code for every call belong?", 
      p: ["Log each call, add a request number, renew an expired token: that does not belong at every place that calls something. A client has places for it. `event_hooks={\"request\": [log_request], \"response\": [log_response]}` calls your functions before and after each call. For login there is `auth=`: a class with a generator `auth_flow` that sends the request, looks at the answer, fetches a new token at 401, and sends the request once more.",
          "The lowest place is the transport, the part that really sends. You can exchange it or put your own around it. That is where a limit per second fits, a cache, or the repetition. In the log write method, host, path, status and duration, but not the header `Authorization` and no parameters with secrets. A number per call, sent along as `X-Request-ID`, helps enormously when you ask the operators of the other side: they find precisely this call in their log."],
      c: ["key","What applies to every call belongs in the client: hooks, auth, transport."], on: ["client"], o: {"mem":{"l":"Hooks and auth","c":["request → hook → transport","response 401","auth fetches a token, sends once more"],"hl":[2]}},
      f: [["client","mem","good","response 401"]], note: "httpx.Client(event_hooks={\"response\": [lambda r: r.raise_for_status()]})", m: ["request → hook → transport","response 401","auth fetches a token, sends once more"] },
    { tag: "CONCEPT", n: "Testing without a network", h: "How do I test a 503?", 
      p: ["Tests must not call the real service: it is slow, sometimes gone, and you cannot order a 503 there. With `httpx` it is built in: `httpx.MockTransport(handler)`, a function that gets a request and returns a response. Everything above it is real, encoding, hooks, status, `raise_for_status`. For `requests` there is the library `responses`, for `httpx` in addition `respx`. Do not replace `httpx.get` with a mock: then your test checks only that you called it as you called it.",
          "Test above all what never happens on your desk: a timeout, `raise httpx.ReadTimeout(\"slow\", request=request)` in the handler, a 503 twice and then a 200, HTML instead of JSON, a missing field. And check how often was asked and with what. Added to that belongs a single test against the real service or its test environment, once a day and not with every change. It tells you when the other side has changed something; the many fast ones tell you when you did."],
      c: ["key","Replace the lowest layer, not your own call. Then everything above is really tested."], on: ["code"], o: {"mem":{"l":"Testing without a network","c":["handler(request) → Response(503)","the client above is real","two repetitions, then success"],"hl":[2]}},
      f: [["code","mem","good","the client above is real"]], note: "client = httpx.Client(transport=httpx.MockTransport(handler))", m: ["handler(request) → Response(503)","the client above is real","two repetitions, then success"] },
    { tag: "CASE", n: "The forecast client", h: "What does it look like when everything is there?", 
      p: ["The client for the weather service is a class of its own. It gets the `httpx.Client` from outside, for tests with a different transport. One method per question, `forecast(place)`, that returns a `Forecast` and not a dict. One method `_get` with the rules: time limits, four attempts, growing pauses, `Retry-After`, a log line. And exceptions of its own: `NotFound` for what the caller can understand, `ServiceDown` for everything after which nobody can do anything except wait.",
          "The rest of the program does not know that HTTP is involved. If the service is down, `gull` shows the last forecast with its time, instead of nothing; that decision is made by the one who calls, not by the client. When the operators changed from version 1 to 2 of their interface, one file changed. And on the Sunday on which the service hung again, there was one line in the log after 40 seconds: “forecast pier: ServiceDown after 4 attempts”. Nobody had to get up."],
      c: ["key","A class for the service: inside HTTP and its rules, outside only your own words."], on: ["api"], o: {"mem":{"l":"The forecast client","c":["gull asks for the forecast","ForecastClient: limits, repetition, check","Forecast or ServiceDown"],"hl":[2]}},
      f: [["api","mem","good","ForecastClient: limits, repetition, check"]], note: "except (httpx.TransportError, httpx.HTTPStatusError) as e: raise ServiceDown(place) from e", m: ["gull asks for the forecast","ForecastClient: limits, repetition, check","Forecast or ServiceDown"] },
    { tag: "INTERVIEW", n: "A call that lasts", h: "“How do you call another service reliably?”", 
      p: ["Answer in the order in which it goes wrong. A time limit for every call, for connecting and reading separately. Check status and content. One client with a pool. Repeat only what helps and what is allowed, with growing random pauses and a maximum number, in one place. For long failures a circuit breaker and a replacement: an old value, a default, a clear message. And measure: duration, errors, number of repetitions. Then name the sentence that carries it all: the other side will fail, the question is what we do then.",
          "Follow-ups: “What is the default time limit of `requests`?” None. “May you repeat a POST after a ReadTimeout?” Only with a key, it may have arrived. “What is jitter for?” So that not all come back at the same moment. “Why a session?” Handshakes. “How do you test it?” With a replaced transport. “Which duration do you choose?” Above the 99th percentile of the service, below the patience of my own caller."],
      c: ["key","Limit, check, pool, repeat with sense, give up with dignity, measure."], on: ["time"], o: {"mem":{"l":"A call that lasts","c":["“the other service hangs”","time limit and repetition with pauses","circuit breaker, old value"],"hl":[2]}},
      f: [["time","mem","good","time limit and repetition with pauses"]], note: "timeout → status → retry + jitter → circuit breaker → fallback", m: ["“the other service hangs”","time limit and repetition with pauses","circuit breaker, old value"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["A call to another service is one line, and everything else is preparation for the day on which it fails. Use one client for the whole program, with time limits for connecting and reading, since `requests` has none by itself. Values go into `params` and `json`, the answer is checked for status, format and content. Repeat only what helps and is allowed, with growing and random pauses.",
          "Large answers are streamed into a temporary file. Rules for every call live in the client, words of your own live outside. And with a replaced transport you can test all the bad days in milliseconds. So far one call follows another, though. `gull` now wants the forecast for 300 places at once, without taking the service down. That is the next lesson: many requests at the same time, and politely."],
      c: ["key","One client, four limits, checked answers, polite repetition, own exceptions."], on: ["client"], o: {"mem":{"l":"The rules","c":["requests.get(url).json()","limits, status, client, repetition","works on Sunday too"],"hl":[2]}},
      f: [["client","mem","good","limits, status, client, repetition"]], note: "r = client.get(\"/forecast\", params={\"at\": place}); r.raise_for_status()", m: ["requests.get(url).json()","limits, status, client, repetition","works on Sunday too"],
      table: [["Need","Tool"],["parameters","`params={…}`"],["send JSON","`json={…}`"],["time limits","`httpx.Timeout(10, connect=3)`"],["errors of the connection","`httpx.TransportError`"],["errors by status","`raise_for_status()` → `HTTPStatusError`"],["large answer","`client.stream(…)`, `iter_bytes()`"],["tests","`httpx.MockTransport(handler)`"]] },
  ],
  code: { title: 'PYTHON', name: "forecast.py", lib: "httpx", src: `# A client for a service, with all the bad days in a test and no network
import random
from dataclasses import dataclass

import httpx

class NotFound(Exception):
    pass

class ServiceDown(Exception):
    pass

@dataclass
class Forecast:
    place: str
    temp: float

class ForecastClient:
    def __init__(self, http, sleep, attempts=4):
        self.http, self.sleep, self.attempts = http, sleep, attempts

    def forecast(self, place):
        r = self._get("/forecast", params={"at": place})
        if r.status_code == 404:
            raise NotFound(place)
        try:
            r.raise_for_status()
            data = r.json()
            return Forecast(place, float(data["temp"]))
        except (httpx.HTTPStatusError, ValueError, KeyError, TypeError) as e:
            raise ServiceDown(f"{place}: {type(e).__name__}") from e

    def _get(self, path, **kw):                         # only GET: may be repeated
        for attempt in range(1, self.attempts + 1):
            pause = random.uniform(0, min(30, 0.5 * 2 ** attempt))
            try:
                r = self.http.get(path, **kw)
            except httpx.TransportError as e:           # connection, time limit, broken answer
                problem = type(e).__name__
            else:
                if r.status_code not in (429, 502, 503, 504):
                    return r
                problem = r.status_code
                if r.headers.get("Retry-After", "").isdigit():
                    pause = int(r.headers["Retry-After"])
            if attempt < self.attempts:
                self.sleep(pause)
        raise ServiceDown(f"{problem} after {self.attempts} attempts")

def service(*answers):
    answers, asked = list(answers), []
    def handler(request):
        asked.append(str(request.url))
        a = answers.pop(0) if len(answers) > 1 else answers[0]
        if isinstance(a, type):
            raise a("test", request=request)
        return a
    http = httpx.Client(transport=httpx.MockTransport(handler), base_url="https://api.example",
                        timeout=httpx.Timeout(10, connect=3))
    return http, asked

R = httpx.Response
days = {
    "good": (R(200, json={"temp": 12.5}),),
    "busy": (R(503), R(429, headers={"Retry-After": "7"}), R(200, json={"temp": 9.1})),
    "Sunday": (httpx.ReadTimeout,),
    "Monday": (R(200, text="<h1>Error</h1>"),),
    "unknown": (R(404),),
}
random.seed(1)
for day, answers in days.items():
    http, asked = service(*answers)
    pauses = []
    try:
        result = ForecastClient(http, pauses.append).forecast("pier & quay")
    except (NotFound, ServiceDown) as e:
        result = f"{type(e).__name__}: {e}"
    print(f"{day:8} {len(asked)} call(s), pauses {[round(p, 1) for p in pauses]} -> {result}")
print(asked[0])
print("default time limit of httpx:", httpx.Client().timeout, "| follows redirects:", httpx.Client().follow_redirects)`, out: `good     1 call(s), pauses [] -> Forecast(place='pier & quay', temp=12.5)
busy     3 call(s), pauses [0.8, 7] -> Forecast(place='pier & quay', temp=9.1)
Sunday   4 call(s), pauses [0.5, 0.9, 2.6] -> ServiceDown: ReadTimeout after 4 attempts
Monday   1 call(s), pauses [] -> ServiceDown: pier & quay: JSONDecodeError
unknown  1 call(s), pauses [] -> NotFound: pier & quay
https://api.example/forecast?at=pier+%26+quay
default time limit of httpx: Timeout(timeout=5.0) | follows redirects: False
` },
  codes: [{ title: 'PYTHON', name: "retry.py", src: `# The same rules with the standard library only: can it help, is it allowed, when?
import random

class HTTPError(Exception):
    def __init__(self, status, retry_after=None):
        super().__init__(status)
        self.status, self.retry_after = status, retry_after

SAFE = {"GET", "HEAD", "PUT", "DELETE"}

def retry(method, call, *, attempts=4, base=0.5, cap=30, key=False, sleep, rnd=random.random):
    for attempt in range(1, attempts + 1):
        try:
            return call()
        except HTTPError as e:
            helps, arrived, wait, error = e.status in (429, 502, 503, 504), True, e.retry_after, e
        except ConnectionRefusedError as e:              # nothing arrived: harmless for POST too
            helps, arrived, wait, error = True, False, None, e
        except TimeoutError as e:                        # perhaps it arrived
            helps, arrived, wait, error = True, True, None, e
        allowed = method in SAFE or key or not arrived
        if not (helps and allowed) or attempt == attempts:
            raise error
        sleep(wait if wait is not None else rnd() * min(cap, base * 2 ** attempt))

def script(*events):
    events = list(events)
    def call():
        e = events.pop(0)
        if isinstance(e, Exception):
            raise e
        return e
    return call

cases = [
    ("GET", False, (HTTPError(503), HTTPError(503), "ok")),
    ("GET", False, (HTTPError(404), "never asked")),
    ("GET", False, (HTTPError(429, 7), "ok")),
    ("POST", False, (TimeoutError(), "a second order!")),
    ("POST", True, (TimeoutError(), "ok, same key")),
    ("POST", False, (ConnectionRefusedError(), "ok, nothing had arrived")),
]
for method, key, events in cases:
    pauses = []
    try:
        result = retry(method, script(*events), key=key, sleep=pauses.append, rnd=lambda: 0.5)
    except Exception as e:
        result = f"gives up: {type(e).__name__} {e}"
    print(f"{method:4} {'key' if key else '   '} pauses {pauses} -> {result}")

def comeback(jitter, stations=10_000, seconds=8):        # all failed at the same moment
    rnd = random.Random(3)
    load = [0] * seconds
    for _ in range(stations):
        load[int(rnd.random() * seconds if jitter else 1)] += 1
    return max(load)
print("largest load per second without jitter:", comeback(False), "| with:", comeback(True))
print("three layers, three attempts each:", 3 ** 3, "calls at the bottom")`, out: `GET      pauses [0.5, 1.0] -> ok
GET      pauses [] -> gives up: HTTPError 404
GET      pauses [7] -> ok
POST     pauses [] -> gives up: TimeoutError 
POST key pauses [0.5] -> ok, same key
POST     pauses [0.5] -> ok, nothing had arrived
largest load per second without jitter: 10000 | with: 1335
three layers, three attempts each: 27 calls at the bottom
` }],
  quiz: [["What is the time limit of `requests.get(url)` if you give none?",["There is none, it can wait for ever","5 seconds","30 seconds"],0,"httpx has 5 seconds by default, requests has none. So always give one."],["What does `timeout=5` in httpx limit?",["The whole call","Only connecting","Each single wait, for example until the next piece of the answer"],2,"A server that sends a byte every four seconds never exceeds it."],["A `POST` ends with a `ReadTimeout`. May you repeat it?",["Yes, nothing arrived","Only with an idempotency key, it may have been executed","No, never under any circumstances"],1,"Only the answer is missing. With a `ConnectError` on the other hand nothing arrived."]],
  cheat: ["One `httpx.Client(base_url=…, headers=…, timeout=httpx.Timeout(10, connect=3))` per program; `requests`: `Session()`, always `timeout=(3, 10)`.","Values: `params=`, `json=` (JSON), `data=` (form); token in the header, never in the address.","Answer: `raise_for_status()` → `json()` → check the content.","Limits: connect, read (next piece), write, pool; for everything `asyncio.timeout(…)` or your own clock.","Repeat: 429, 502, 503, 504, `TransportError`; GET, PUT, DELETE; `random.uniform(0, min(cap, base * 2**n))`; `Retry-After`.","Large: `with client.stream(\"GET\", url) as r: for c in r.iter_bytes()` → temporary file → rename.","For every call: `event_hooks`, `auth`, transport. Tests: `httpx.MockTransport(handler)`.","httpx does not follow redirects by itself; `httpx2` is the maintained fork with the same interface."],
}),
/* == end requests-httpx == */
/* == aiohttp-clients == */
'aiohttp-clients': lesson({
  min: 32,
  learn: ["Send many requests at the same time with one client","Limit how many run at once and how many start per second","Handle single failures without losing the rest","Process 100,000 addresses with constant memory","Choose between httpx and aiohttp","Slow down when the other side asks for it"],
  met: ["Input", "Operation", "Result"],
  boxes: [["tasks","Tasks","split","hundreds under way"],["limit","Limits","filter","at once, per second"],["client","Client","layers","one session, one pool"],["api","The service","cloud","belongs to others"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "300 places", h: "Why does it take a minute?", 
      p: ["`gull` wants the forecast for all 300 places along the coast. One call takes 200 milliseconds, one after the other that makes a minute, and nearly all of it is waiting. The colleague knows a remedy: “Make it `async`, start all of them at once.” `asyncio.gather` with 300 calls, done in one second. The next day with 20,000 addresses: first timeouts, then “too many open files”, then the answer 429, and in the afternoon an unfriendly mail from the operators of the service.",
          "Both versions are wrong. One waits for no reason, the other treats a foreign server like its own. What we want lies in between: many at the same time, but a fixed number; no more per second than allowed; a failure affects one place and not all 300; and memory that does not depend on whether there are 300 or 300,000 addresses. For that you need four building blocks, each a few lines long, and all of them are in this lesson."],
      c: ["key","One after the other wastes your time, all at once wastes the server. The art is the limit."], bad: ["tasks"], o: {"mem":{"l":"300 places","c":["300 × 200 ms = 60 s","all at once: 1 s, then 429","10 at a time: 6 s, and everybody is happy"],"hl":[2]}},
      f: [["tasks","mem","bad","all at once: 1 s, then 429"]], note: "await asyncio.gather(*(fetch(p) for p in places))   # 20,000 at once?", m: ["300 × 200 ms = 60 s","all at once: 1 s, then 429","10 at a time: 6 s, and everybody is happy"] },
    { tag: "CONCEPT", n: "The asynchronous client", h: "What changes compared with httpx.get?", 
      p: ["`async with httpx.AsyncClient(timeout=10) as client:` and `r = await client.get(url)`. The rest is as in the last lesson: `params`, `json`, `raise_for_status`, `Timeout`, `MockTransport`. At every `await` the event loop may serve another task while this one waits. One client for all tasks, since the pool is what makes it fast. If you create a client in each task, you get 300 pools and 300 handshakes again.",
          "The most expensive mistake is a blocking call in between: `requests.get`, `time.sleep`, reading a large file, going through 50 MB of HTML. During that time all 300 stand still, exactly as the event loop in the second lesson did. Blocking things belong in `asyncio.to_thread`, much calculation in a process. A second typical mistake is a forgotten `await`: `client.get(url)` alone does nothing except return a coroutine, and Python reports “coroutine was never awaited”."],
      c: ["key","One AsyncClient for all tasks, await before each call, nothing blocking in between."], on: ["client"], o: {"mem":{"l":"The asynchronous client","c":["await client.get(url)","the loop serves others","the answer comes, it goes on here"],"hl":[2]}},
      f: [["client","mem","good","the loop serves others"]], note: "async with httpx.AsyncClient(timeout=10) as client: r = await client.get(url)", m: ["await client.get(url)","the loop serves others","the answer comes, it goes on here"] },
    { tag: "CONCEPT", n: "aiohttp", h: "What does it do differently?", 
      p: ["`aiohttp` is older than `httpx`, only asynchronous, and brings a server with it. The answer is a context manager: `async with session.get(url) as r:`. When you get in, only the head is there; the body comes with `await r.json()` or `await r.read()`. At the end of the block the connection goes back to the pool. So reading has to take place inside the block. The status is called `r.status`, not `status_code`, and `raise_for_status()` exists here too.",
          "Other defaults: a total limit of 300 seconds per call, 30 for connecting; you set your own with `aiohttp.ClientTimeout(total=20)`. Here there really is a limit for the whole call, unlike in `httpx`. At most 100 connections, and by default no limit per host; `TCPConnector(limit=100, limit_per_host=10)` changes that. With very many small requests `aiohttp` is usually noticeably faster, `httpx` is more comfortable and can do both, synchronous and asynchronous. For a few hundred requests the difference does not matter."],
      c: ["key","aiohttp: async with around each answer, a limit for the whole, faster with many small calls."], on: ["client"], o: {"mem":{"l":"aiohttp","c":["async with session.get(url) as r","head is there, body not yet","data = await r.json()"],"hl":[2]}},
      f: [["client","mem","good","head is there, body not yet"]], note: "async with aiohttp.ClientSession(timeout=aiohttp.ClientTimeout(total=20)) as session: …", m: ["async with session.get(url) as r","head is there, body not yet","data = await r.json()"],
      table: [["Topic","`httpx`","`aiohttp`"],["client","`AsyncClient`","`ClientSession`"],["status","`r.status_code`","`r.status`"],["body","`r.json()`","`await r.json()`"],["limit for the whole call","none","`total`, 300 s"],["limit per host","none","`limit_per_host`"],["synchronous too","yes","no"]] },
    { tag: "SOLUTION", n: "At the same time", h: "How do I limit the number?", 
      p: ["`asyncio.Semaphore(10)` is a bowl with ten tokens. `async with sem:` takes one or waits until one is free, and gives it back at the end, also in case of an error. If each task does its call inside, there are never more than ten under way. How many are right? The rate results from Little’s law: ten at the same time with 200 ms each are 50 per second. So first ask how much the other side allows, and calculate the number from that.",
          "Limiting the pool alone, `limits=httpx.Limits(max_connections=10)`, looks like the same thing but has a trap: the other tasks wait for a free connection, and this waiting counts towards the `pool` limit. With 300 tasks and 5 seconds you get a `PoolTimeout`, although nothing is broken. With the semaphore the waiting takes place before the call, where no clock is running. The same is true for a total limit: `asyncio.timeout` belongs inside the semaphore, not around it."],
      c: ["key","Semaphore before the call, time limits inside. Then nobody pays for waiting in the queue."], on: ["limit"], o: {"mem":{"l":"At the same time","c":["300 tasks","bowl with 10 tokens","10 calls under way, 290 wait free of charge"],"hl":[2]}},
      f: [["limit","mem","good","bowl with 10 tokens"]], note: "async with sem: async with asyncio.timeout(20): r = await client.get(url)", m: ["300 tasks","bowl with 10 tokens","10 calls under way, 290 wait free of charge"] },
    { tag: "SOLUTION", n: "Per second", h: "Is a semaphore enough for “5 per second”?", 
      p: ["No. A semaphore limits how many are under way, not how many begin. If the service becomes faster and answers in 20 ms, ten at the same time are suddenly 500 per second. For “at most 5 per second” you need a limiter with a clock. The simplest one gives each call a starting time: `start = max(now, last + 0.2)`, and the task sleeps until then. That results in an even flow, without any peaks.",
          "A token bucket allows a little more: up to ten at once after a pause, and on average five per second. In both cases the calculation takes place without an `await` between reading and writing, so no lock is necessary; only then does the task sleep. If several processes or computers share a quota, each one needs its share, or a common counter, for example in Redis. The limit and the semaphore belong together: one protects the other side, the other protects you when it becomes slow."],
      c: ["key","Semaphore: how many at once. Limiter: how many per second. You need both."], on: ["limit"], o: {"mem":{"l":"Per second","c":["answers faster, 20 ms","10 at once = 500 per second","limiter: 5 per second, always"],"hl":[2]}},
      f: [["limit","mem","good","10 at once = 500 per second"]], note: "self.next = max(now, self.next) + 0.2; await asyncio.sleep(self.next - 0.2 - now)", m: ["answers faster, 20 ms","10 at once = 500 per second","limiter: 5 per second, always"] },
    { tag: "PROBLEM", n: "One fails", h: "What happens to the other 299?", 
      p: ["With `asyncio.gather(*tasks)` the first exception goes to the caller at once, while the others go on running in the background, unobserved. With a `TaskGroup` they are cancelled, and you get an `ExceptionGroup`. Both are right when only everything together has a value. For 300 forecasts it is wrong: place 17 does not exist, and the 200 results that are already there are lost. Here a failure is not an exception but a result.",
          "So catch it in the task itself: `fetch` returns either a value or an error, as a pair or a small class, and never raises for expected things. Then a `TaskGroup` is safe, since only real programming errors break it off. `gather(..., return_exceptions=True)` seems shorter, but it also hides a `TypeError` in your own code among the results. And do not catch `CancelledError`: whoever swallows it cannot be stopped any more. At the end count and report: 297 good, 3 bad, and which ones."],
      c: ["key","Expected failures are results. Only programming errors may break everything off."], bad: ["tasks"], o: {"mem":{"l":"One fails","c":["place 17: 404","fetch returns (17, error)","the other 299 arrive"],"hl":[2]}},
      f: [["tasks","mem","bad","fetch returns (17, error)"]], note: "except (httpx.HTTPError, TimeoutError) as e: return place, e", m: ["place 17: 404","fetch returns (17, error)","the other 299 arrive"] },
    { tag: "PROBLEM", n: "100,000 addresses", h: "Why does the memory grow?", 
      p: ["A semaphore limits calls, not tasks. With 100,000 addresses you create 100,000 tasks at once, each with a few kilobytes, and `gather` keeps all the answers until the last one has come. If the program crashes after an hour, everything is gone. For large quantities turn it round: a queue with an upper limit and a fixed number of workers. A producer puts addresses in and waits when it is full, ten workers take them out, fetch, and write the result away at once.",
          "The memory then depends on the number of workers and no longer on the length of the list, which may even be a generator. How do the workers learn that there is nothing left? Since Python 3.13 with `queue.shutdown()`: `get` then raises `QueueShutDown` as soon as the queue is empty. Before that you put in a `None` per worker. Results go into a file or database immediately, together with the address; after a restart you skip what is already there. An hour of work is then never lost."],
      c: ["key","Fixed number of workers, queue with an upper limit, write results immediately."], bad: ["tasks"], o: {"mem":{"l":"100,000 addresses","c":["100,000 addresses as a generator","queue(maxsize=100), 10 workers","results into the file, memory stays flat"],"hl":[2]}},
      f: [["tasks","mem","bad","queue(maxsize=100), 10 workers"]], note: "async with asyncio.TaskGroup() as tg: tg.create_task(produce()); [tg.create_task(work()) for _ in range(10)]", m: ["100,000 addresses as a generator","queue(maxsize=100), 10 workers","results into the file, memory stays flat"] },
    { tag: "SOLUTION", n: "Slowing down", h: "What do I do at 429?", 
      p: ["429 means: you are too fast. If only the affected task waits and nine others go on, the next 429 comes at once, and some services lock you out for that. So the pause has to apply to all: a common point in time before which nobody begins. Whoever gets a 429 or 503 moves it: `gate = max(gate, now + retry_after)`. Each task looks at it before its call. This is a brake for all, in three lines.",
          "Even better is adapting: begin with few at the same time, add one after each round without errors, halve at the first sign of overload. This is how TCP finds its speed, and it finds the limit of a service that nobody has written down. Many services tell you in the headers how much you have left, usually something like `X-RateLimit-Remaining`; the names differ, so read the documentation. And ask whether there is a call for many at once. A single request for 300 places beats every trick in this lesson."],
      c: ["key","A 429 for one is a pause for all. And first ask whether one call can fetch many."], on: ["api"], o: {"mem":{"l":"Slowing down","c":["429, Retry-After: 5","common gate: now + 5 s","all wait, then go on more slowly"],"hl":[2]}},
      f: [["api","mem","good","common gate: now + 5 s"]], note: "self.gate = max(self.gate, loop.time() + retry_after)", m: ["429, Retry-After: 5","common gate: now + 5 s","all wait, then go on more slowly"] },
    { tag: "CONCEPT", n: "Results early", h: "Must I wait for the slowest?", 
      p: ["`gather` returns results in the order of the input, but only when the last one is there. If the slowest needs 10 seconds, nobody sees anything until then. `asyncio.as_completed(tasks)` gives them back in the order in which they become ready: show the first forecast after 200 ms, the last one whenever it comes. Since Python 3.13 you can go through it with `async for` and get your own task objects back, so you know which one it was.",
          "Sometimes the first good answer is enough: ask two mirrors, take the faster one, cancel the other. This is called hedging, and you should start the second request only if the first has not answered after a while, otherwise you double the load for nothing. And if all together have a limit, “show what you have after two seconds”, then `asyncio.wait(tasks, timeout=2)` returns two sets, finished and pending. You cancel the pending ones and wait for them briefly, so that they can close their connections."],
      c: ["key","gather: in order, at the end. as_completed: as they come. wait: what is ready after n seconds."], on: ["tasks"], o: {"mem":{"l":"Results early","c":["300 tasks, the slowest 10 s","as_completed","the first after 200 ms"],"hl":[2]}},
      f: [["tasks","mem","good","as_completed"]], note: "async for task in asyncio.as_completed(tasks): show(task.result())", m: ["300 tasks, the slowest 10 s","as_completed","the first after 200 ms"] },
    { tag: "TRADE-OFF", n: "async or threads", h: "Do I have to rewrite everything?", 
      p: ["No. If the rest of your program is synchronous and 300 calls are to be made, `ThreadPoolExecutor(max_workers=10)` with a common `httpx.Client` is a good solution in four lines: ten threads, ten calls at the same time, no `async` in sight. The number of threads is the limit at the same time. It pays off to change to `asyncio` when there are hundreds or thousands at once, when connections stay open for long, or when the program is asynchronous anyway, as a web server with FastAPI.",
          "What does not work: a bit of both. `asyncio.run` in the middle of a function that is itself called by an event loop ends in an error, and a synchronous call in a coroutine holds up everybody. So draw the border on purpose: either a small synchronous program with threads, or an asynchronous one from `main` on. And for the calculation afterwards, taking apart 300 HTML pages, neither helps, since the processor is busy then, not waiting."],
      c: ["key","Ten at once in a synchronous program: threads. Hundreds, or async anyway: asyncio."], on: ["tasks"], o: {"mem":{"l":"async or threads","c":["synchronous program, 300 calls","ThreadPoolExecutor(10)","6 seconds, without a rewrite"],"hl":[2]}},
      f: [["tasks","mem","good","ThreadPoolExecutor(10)"]], note: "with ThreadPoolExecutor(10) as ex: results = list(ex.map(fetch, places))", m: ["synchronous program, 300 calls","ThreadPoolExecutor(10)","6 seconds, without a rewrite"] },
    { tag: "CASE", n: "The polite collector", h: "What does the finished program do?", 
      p: ["Every morning `gull` fetches 20,000 forecasts. The program is about 60 lines long and consists of the building blocks: a producer that skips what has been fetched already today, a queue with 100 places, eight workers, a limiter with 20 per second as agreed with the operators, a common gate for 429, three attempts per address, and a line of JSON per result, written immediately. In the header `User-Agent` stands who we are and how to reach us.",
          "It takes 17 minutes, and 20,000 divided by 20 shows that it cannot be faster. That is on purpose, since nobody waits for it at five in the morning. At the end there is one line: “19,961 good, 31 not found, 8 failed, 2 pauses, 17 min”. The eight come first in the next run. In the first version it took 90 seconds, and the service was down for an hour afterwards. Fast was never the task. The task was: complete, without disturbing anybody."],
      c: ["key","The speed results from the agreement, not from what your computer could do."], on: ["api"], o: {"mem":{"l":"The polite collector","c":["20,000 addresses, 20 per second","8 workers, a gate for all","17 minutes, nobody notices"],"hl":[2]}},
      f: [["api","mem","good","8 workers, a gate for all"]], note: "User-Agent: gull/2.1 (+https://gull.example/bot; ops@gull.example)", m: ["20,000 addresses, 20 per second","8 workers, a gate for all","17 minutes, nobody notices"] },
    { tag: "INTERVIEW", n: "Many requests", h: "“Fetch 100,000 URLs. How?”", 
      p: ["Do not begin with code, begin with questions: whose server is it, and how many per second may it be? How many hosts? What happens to failures? Must it survive a restart? Then the picture: producer, limited queue, fixed number of workers, one client. Limit per host in number and in rate. Time limit per call, repetition with pauses, a common brake at 429. Results out immediately, so memory stays constant and a restart goes on where it stopped.",
          "Follow-ups: “Why not simply `gather`?” 100,000 tasks, and all results stay in memory. “Semaphore or limiter?” One limits the number, the other the rate. “How many workers?” Rate times duration: 20 per second at 0.3 seconds need 6, plus a reserve. “And if one computer is not enough?” Divide the addresses by host, so that one computer alone is responsible for each host and the limits stay right. “Threads?” Quite possible with ten at once."],
      c: ["key","First ask about the limits, then draw: producer, queue, workers, one client."], on: ["limit"], o: {"mem":{"l":"Many requests","c":["100,000 URLs","queue, workers, limiter, gate","constant memory, can go on after a restart"],"hl":[2]}},
      f: [["limit","mem","good","queue, workers, limiter, gate"]], note: "workers = rate × duration = 20/s × 0.3 s = 6", m: ["100,000 URLs","queue, workers, limiter, gate","constant memory, can go on after a restart"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["Waiting can be shared: one client, many tasks, and an `await` at every place where something is waited for. The number under way is limited by a semaphore or by a fixed number of workers, the number per second by a limiter with a clock. Expected failures are results and do not break off the others. With large quantities a queue with an upper limit replaces the long list of tasks.",
          "A 429 is a pause for all. The time limit begins only when the call begins. And the speed is decided by the one who owns the server, not by your event loop. So far we have simply written `https://` and trusted it. What is behind the `s`, who checks whom, and what does “certificate verify failed” mean, which everybody meets some day? That is what the next lesson is about."],
      c: ["key","One client, a number at once, a number per second, failures as results, brake for all."], on: ["limit"], o: {"mem":{"l":"The rules","c":["300 calls in a row: 60 s","10 at once, 50 per second","6 s, without a 429"],"hl":[2]}},
      f: [["limit","mem","good","10 at once, 50 per second"]], note: "async with sem: await limiter.wait(); r = await client.get(url)", m: ["300 calls in a row: 60 s","10 at once, 50 per second","6 s, without a 429"],
      table: [["Need","Tool"],["at most n at once","`asyncio.Semaphore(n)` or n workers"],["at most n per second","limiter with a clock"],["everything or nothing","`asyncio.TaskGroup`"],["as they become ready","`asyncio.as_completed`"],["very many addresses","`Queue(maxsize=…)` and workers"],["synchronous program","`ThreadPoolExecutor(10)`"]] },
  ],
  code: { title: 'PYTHON', name: "polite.py", src: `# Many calls at once, but politely: number, rate, a gate for all, failures as results
import asyncio

class Service:                                          # plays the foreign service: 20 per second allowed
    def __init__(self):
        self.now, self.most, self.starts, self.refused = 0, 0, [], 0

    async def get(self, n):
        t = asyncio.get_running_loop().time()
        if len([s for s in self.starts if s > t - 0.5]) >= 10:
            self.refused += 1
            return 429, 0.5
        self.starts.append(t)
        self.now += 1
        self.most = max(self.most, self.now)
        try:
            await asyncio.sleep(0.25)
        finally:
            self.now -= 1
        return (404, None) if n % 17 == 0 else (200, f"forecast {n}")

class Limiter:
    def __init__(self, per_second):
        self.gap, self.next = 1 / per_second, 0.0

    async def wait(self):
        now = asyncio.get_running_loop().time()
        start = max(now, self.next)                     # no await between reading and writing: no lock
        self.next = start + self.gap
        await asyncio.sleep(start - now)

    def pause(self, seconds):                           # a 429 for one is a pause for all
        self.next = max(self.next, asyncio.get_running_loop().time() + seconds)

async def fetch(service, n, limiter=None):
    for _ in range(5):
        if limiter:
            await limiter.wait()
        status, value = await service.get(n)
        if status != 429:
            return n, value if status == 200 else LookupError(status)
        if limiter:
            limiter.pause(value)
    return n, TimeoutError("still 429")

async def all_at_once(service, numbers):
    return await asyncio.gather(*(fetch(service, n) for n in numbers))

async def politely(service, numbers, workers=3, per_second=14):
    queue, results, limiter = asyncio.Queue(maxsize=5), [], Limiter(per_second)

    async def produce():
        for n in numbers:                               # may be a generator with 100,000 entries
            await queue.put(n)                          # waits when the queue is full
        for _ in range(workers):
            await queue.put(None)                       # from Python 3.13 on: queue.shutdown()

    async def work():
        while (n := await queue.get()) is not None:
            results.append(await fetch(service, n, limiter))

    async with asyncio.TaskGroup() as tg:
        tg.create_task(produce())
        for _ in range(workers):
            tg.create_task(work())
    return results

async def main():
    for way in (all_at_once, politely):
        service = Service()
        results = await way(service, range(1, 31))
        good = [n for n, v in results if isinstance(v, str)]
        bad = {n: type(v).__name__ for n, v in results if not isinstance(v, str)}
        print(f"{way.__name__:12} good {len(good):2}, refused by the service {service.refused:3}, "
              f"at once at most {service.most:2}, not found: {[n for n, e in bad.items() if e == 'LookupError']}")

asyncio.run(main())`, out: `all_at_once  good 10, refused by the service 100, at once at most 10, not found: []
politely     good 29, refused by the service   0, at once at most  3, not found: [17]
` },
  codes: [{ title: 'PYTHON', name: "both.py", lib: "aiohttp", src: `# httpx and aiohttp against a small real server on this computer
import asyncio

import aiohttp
import httpx
from aiohttp import web

now = most = 0

async def forecast(request):
    global now, most
    now += 1
    most = max(most, now)
    await asyncio.sleep(0.05)
    now -= 1
    if request.query["at"] == "p7":
        raise web.HTTPNotFound
    return web.json_response({"at": request.query["at"], "temp": 12.5})

async def with_httpx(base, places):
    sem = asyncio.Semaphore(10)
    async with httpx.AsyncClient(base_url=base, timeout=10) as client:      # one for all
        async def one(p):
            async with sem:                                                  # wait here, where no clock runs
                try:
                    r = await client.get("/forecast", params={"at": p})
                    r.raise_for_status()
                    return p, r.json()["temp"]
                except httpx.HTTPError as e:
                    return p, e
        return await asyncio.gather(*map(one, places))

async def with_aiohttp(base, places):
    connector = aiohttp.TCPConnector(limit_per_host=10)
    timeout = aiohttp.ClientTimeout(total=10)
    async with aiohttp.ClientSession(base, connector=connector, timeout=timeout) as session:
        async def one(p):
            try:
                async with session.get("/forecast", params={"at": p}) as r:  # head is there
                    r.raise_for_status()
                    return p, (await r.json())["temp"]                       # body, still inside
            except (aiohttp.ClientError, TimeoutError) as e:
                return p, e
        return await asyncio.gather(*map(one, places))

async def main():
    global most
    app = web.Application()
    app.add_routes([web.get("/forecast", forecast)])
    runner = web.AppRunner(app)
    await runner.setup()
    site = web.TCPSite(runner, "127.0.0.1", 0)
    await site.start()
    port = site._server.sockets[0].getsockname()[1]
    places = [f"p{i}" for i in range(40)]
    for way in (with_httpx, with_aiohttp):
        most = 0
        results = await way(f"http://127.0.0.1:{port}", places)
        failed = [(p, type(v).__name__) for p, v in results if isinstance(v, Exception)]
        print(f"{way.__name__:12} good {len(results) - len(failed)}, at once at most {most}, failed {failed}")
    await runner.cleanup()

asyncio.run(main())`, out: `with_httpx   good 39, at once at most 10, failed [('p7', 'HTTPStatusError')]
with_aiohttp good 39, at once at most 10, failed [('p7', 'ClientResponseError')]
` }],
  quiz: [["What does a semaphore with 10 limit?",["10 calls per second","10 calls at the same time","10 calls in total"],1,"If the answers get faster, the rate rises. For a rate you need a limiter with a clock."],["One of 300 tasks in a `TaskGroup` raises an exception. What happens?",["The other 299 go on","Nothing, the exception is ignored","The others are cancelled and an ExceptionGroup is raised"],2,"So return expected failures as results."],["Why workers with a queue for 100,000 addresses instead of `gather`?",["Memory stays constant and results can be saved immediately","gather can take only 1000 tasks","Queues are faster than tasks"],0,"gather creates all tasks and keeps all results until the end."]],
  cheat: ["`async with httpx.AsyncClient(timeout=10) as c: r = await c.get(url)`; one client for all tasks.","aiohttp: `async with session.get(url) as r: await r.json()`; `ClientTimeout(total=20)`, `TCPConnector(limit_per_host=10)`.","At once: `asyncio.Semaphore(n)` around the call, time limits inside.","Per second: `start = max(now, next); next = start + 1/rate; await asyncio.sleep(start - now)`.","Failures: catch expected ones in the task and return them; never swallow `CancelledError`.","Very many: `Queue(maxsize=100)`, n workers, write results immediately; `queue.shutdown()` from 3.13 on.","429 → pause for all, observe `Retry-After`; workers = rate × duration.","Synchronous program: `ThreadPoolExecutor(10).map(fetch, urls)` with a shared `httpx.Client`."],
}),
/* == end aiohttp-clients == */
/* == tls-certificates == */
'tls-certificates': lesson({
  min: 32,
  learn: ["Say what TLS protects and what it does not","Explain a chain of certificates up to a trusted root","Read the usual certificate errors and repair the cause","Use a private CA without switching checking off","Set up mutual TLS with ssl contexts","Watch over the expiry of certificates"],
  met: ["Input", "Operation", "Result"],
  boxes: [["client","Client","user","checks before it speaks"],["cert","Certificate","file","name, key, signature"],["ca","CA","key","who vouches for it?"],["ctx","SSL context","filter","the rules of checking"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "verify=False", h: "What is so bad about this one word?", 
      p: ["The new server of the harbour has an address inside the company network, `https://store.harbour.internal`. `gull` calls it and gets `CERTIFICATE_VERIFY_FAILED: unable to get local issuer certificate`. The first answer on the internet says: `verify=False`. It works, the warning is hidden, and the matter is forgotten. A year later a security test finds that anybody in the harbour Wi-Fi can put themselves between station and server, read all measurements and the access token with them, and send wrong ones.",
          "The connection was encrypted the whole time, but with the wrong one. Encryption without checking is a sealed letter to an unknown recipient. The error message was not an obstacle but a correct statement: “I do not know the one who vouches for this server.” The right answer is one line too: tell the client whom to trust. In this lesson we see what a certificate says, how it is checked, and what each of the usual errors wants to tell you."],
      c: ["warn","verify=False encrypts, but for whoever happens to be there."], bad: ["client"], o: {"mem":{"l":"verify=False","c":["verify=False","somebody in the Wi-Fi answers","encrypted, with the wrong one"],"hl":[2]}},
      f: [["client","mem","bad","somebody in the Wi-Fi answers"]], note: "ssl.SSLCertVerificationError: unable to get local issuer certificate", m: ["verify=False","somebody in the Wi-Fi answers","encrypted, with the wrong one"] },
    { tag: "THEORY", n: "What TLS promises", h: "What does the s in https do?", 
      p: ["TLS lies between the socket and your protocol. It promises three things. Nobody can read along. Nobody can change something without it being noticed. And you are talking to the one whose name you called. The first two need keys that both sides agree on at the beginning, the third needs a certificate. The handshake does both: the client says what it can do and sends its half of a key, the server answers with its half, its certificate, and a signature that proves it owns the key belonging to it.",
          "With TLS 1.3 this costs one round trip, with 1.2 two. Everything older than 1.2 counts as broken, and Python refuses it by default. What TLS does not hide: which address you are talking to, usually also the name, and how much you send. And what it does not promise: that the server is honest. A fraudulent site can have a perfectly valid certificate for its own name. The lock says who, not how good."],
      c: ["key","Nobody reads, nobody changes, and the name is right. Nothing more, but nothing less."], on: ["client"], o: {"mem":{"l":"What TLS promises","c":["client: my half of the key","server: its half, certificate, signature","from here on encrypted"],"hl":[2]}},
      f: [["client","mem","good","server: its half, certificate, signature"]], note: "with ctx.wrap_socket(sock, server_hostname=\"store.harbour.internal\") as tls: …", m: ["client: my half of the key","server: its half, certificate, signature","from here on encrypted"], hub: [["rest","dns-tcp-tls"]] },
    { tag: "THEORY", n: "The chain", h: "Why do I believe a stranger’s certificate?", 
      p: ["A certificate is a small signed document: “This public key belongs to `api.example`, valid until 3 March, signed: Issuer X.” So the question moves on: who is X, and who vouches for X? Again a certificate, signed by a root. A root signs itself, and there is no proof for it any more, only a decision: it lies in a list on your computer, delivered with the operating system or with the package `certifi`. About 150 roots are in there, and you trust them all.",
          "When checking, the client goes up the chain: is each signature right, is each certificate valid today, may the issuer issue certificates at all, does it end at a root from my list? And finally the most important question: does the name I called appear in the certificate? This last check is separate and was forgotten in early programs. Without it any valid certificate would do, including the one of the attacker for their own domain."],
      c: ["key","Signature by signature up to a root you know. And then the name still has to be right."], on: ["ca"], o: {"mem":{"l":"The chain","c":["store.harbour.internal","signed by Harbour CA","Harbour CA is in my list"],"hl":[2]}},
      f: [["ca","mem","good","signed by Harbour CA"]], note: "chain: server → intermediate → root (in the list)", m: ["store.harbour.internal","signed by Harbour CA","Harbour CA is in my list"],
      table: [["Question","Error if not"],["Do I know the root?","`unable to get local issuer certificate`"],["Is it valid today?","`certificate has expired`"],["Is the name in it?","`Hostname mismatch`"],["Signed by a CA at all?","`self-signed certificate`"]] },
    { tag: "CONCEPT", n: "The context", h: "Where are the rules for checking?", 
      p: ["In Python all settings stand in an `ssl.SSLContext`. `ssl.create_default_context()` gives you a sensible one for clients: checking is compulsory, the name is compared, TLS 1.2 at least, the roots of the system are loaded. From it you make encrypted sockets with `wrap_socket`, and you can pass it to all libraries: `httpx.Client(verify=ctx)`, `aiohttp.TCPConnector(ssl=ctx)`, `urllib.request.urlopen(url, context=ctx)`, `asyncio.open_connection(..., ssl=ctx)`. Create it once, loading the roots takes several milliseconds.",
          "Never create a context with bare settings of your own, and never copy lines such as `ctx.check_hostname = False` from the internet. For a server there is `create_default_context(ssl.Purpose.CLIENT_AUTH)`: “I am a server and check clients”; the name confuses everybody at first. It needs a certificate and a private key, `load_cert_chain(\"server.crt\", \"server.key\")`. In practice, though, a proxy such as nginx or Caddy or the load balancer usually does TLS in front of your Python program."],
      c: ["key","create_default_context once, then pass it on. It holds all the rules."], on: ["ctx"], o: {"mem":{"l":"The context","c":["ctx = create_default_context()","httpx, aiohttp, urllib, asyncio","the same rules everywhere"],"hl":[2]}},
      f: [["ctx","mem","good","httpx, aiohttp, urllib, asyncio"]], note: "ctx = ssl.create_default_context(); client = httpx.Client(verify=ctx)", m: ["ctx = create_default_context()","httpx, aiohttp, urllib, asyncio","the same rules everywhere"] },
    { tag: "PROBLEM", n: "Reading errors", h: "Which message means what?", 
      p: ["“unable to get local issuer certificate”: the chain does not end at a root you know. Either it is a private CA that you have to load, or the server is configured wrongly and does not send its intermediate certificate. Browsers often fetch it themselves or remember it, Python does not; so “it works in the browser” proves nothing. “self-signed certificate”: somebody made it themselves, or a program in between, a company proxy or a virus scanner, opens the connection and presents its own. With “in certificate chain” behind it, the unknown root was sent along.",
          "“certificate has expired” means what it says, or your clock is wrong, popular on small devices after a power failure. “Hostname mismatch”: you called by IP address or by a short name, but the certificate contains the full one. `openssl s_client -connect host:443 -servername host -showcerts` shows what the server really sends. First look, then act. And with every one of these messages the check has done its work: it was right to say no."],
      c: ["key","Unknown issuer: load the CA or complete the chain. Mismatch: call by the right name."], bad: ["cert"], o: {"mem":{"l":"Reading errors","c":["works in the browser, not in Python","the intermediate certificate is missing","repair the server"],"hl":[2]}},
      f: [["cert","mem","bad","the intermediate certificate is missing"]], note: "openssl s_client -connect store.harbour.internal:443 -servername store.harbour.internal", m: ["works in the browser, not in Python","the intermediate certificate is missing","repair the server"] },
    { tag: "SOLUTION", n: "A CA of your own", h: "How do I do it right in the company?", 
      p: ["For names that exist only in your network no public CA issues a certificate. So the company runs one itself, a private CA. Its root certificate is not secret, it may be distributed, and every client gets it: `ctx.load_verify_locations(\"harbour-ca.pem\")`. That is the line that belonged in place of `verify=False`. The private key of the CA on the other hand is the most precious secret of the house: whoever has it can issue a certificate for any name.",
          "For `httpx` you pass the context, for `requests` the path, `verify=\"harbour-ca.pem\"`. Without a change to the code it works with environment variables: `SSL_CERT_FILE` for everything that is based on Python’s default context, `REQUESTS_CA_BUNDLE` for `requests`. Or you install the root in the operating system and use the package `truststore`, which asks this. One note for private CAs: since Python 3.13 checking is stricter, and old, sloppily made certificates without the prescribed extensions are refused. Issue them anew rather than weakening the check."],
      c: ["key","Do not switch off the check, extend the list: load_verify_locations."], on: ["ca"], o: {"mem":{"l":"A CA of your own","c":["private CA","its root certificate to all clients","checking stays on, everything works"],"hl":[2]}},
      f: [["ca","mem","good","its root certificate to all clients"]], note: "ctx = ssl.create_default_context(); ctx.load_verify_locations(\"harbour-ca.pem\")", m: ["private CA","its root certificate to all clients","checking stays on, everything works"] },
    { tag: "CONCEPT", n: "Both sides", h: "How does the server know who is calling?", 
      p: ["Normally only the server identifies itself; the client comes later with a password or a token. With mutual TLS, mTLS, the client also presents a certificate. The server demands it with `ctx.verify_mode = ssl.CERT_REQUIRED` and checks it against its CA. For stations in the harbour this is ideal: each has its own key that never leaves it, there is no common password, and a stolen station is blocked individually. Between services in a data centre it is widespread too.",
          "On the client: `ctx.load_cert_chain(\"pier.crt\", \"pier.key\")`. On the server `getpeercert()` then tells who it is, for example `pier` in the name. Notice: a valid certificate says who somebody is, not what they may do. This check remains your task. And a surprise with TLS 1.3: the client regards the handshake as finished before the server has checked its certificate. The refusal therefore arrives only at the first reading, not when connecting. Whoever looks only at the connecting wrongly believes that all is well."],
      c: ["key","Server: CERT_REQUIRED and a CA. Client: load_cert_chain. Who is not yet what may."], on: ["ctx"], o: {"mem":{"l":"Both sides","c":["client shows “pier”","server checks against its CA","getpeercert() → who, then: what may it do?"],"hl":[2]}},
      f: [["ctx","mem","good","server checks against its CA"]], note: "ctx = ssl.create_default_context(ssl.Purpose.CLIENT_AUTH, cafile=\"harbour-ca.pem\"); ctx.verify_mode = ssl.CERT_REQUIRED", m: ["client shows “pier”","server checks against its CA","getpeercert() → who, then: what may it do?"] },
    { tag: "PROBLEM", n: "Expired", h: "Why did everything fail at midnight?", 
      p: ["Expired certificates have brought down large services again and again: everything works, and at one second all clients refuse. Certificates are becoming ever shorter-lived. Since March 2026 public ones are valid for at most 200 days, from March 2027 for 100, from 2029 for 47. So renewing by hand with an entry in the calendar is over. Automation is the answer, the protocol for it is called ACME, and tools such as Certbot or Caddy speak it with Let’s Encrypt.",
          "But automatic systems fail silently as well, for example because the renewed file is there but the server has never read it again. Therefore watch from outside: connect every day, read `notAfter`, and warn if less than a third of the lifetime is left. With `ssl.cert_time_to_seconds` this is ten lines. Watch precisely what the clients see, not the file on the disk. And do not forget the private ones: the root of the company, issued for ten years, runs out some day too."],
      c: ["key","Renew automatically, watch from outside, warn early."], bad: ["cert"], o: {"mem":{"l":"Expired","c":["renewed on the disk","the server still uses the old one","the client sees: expired"],"hl":[2]}},
      f: [["cert","mem","bad","the server still uses the old one"]], note: "days = (ssl.cert_time_to_seconds(cert[\"notAfter\"]) - time.time()) / 86400", m: ["renewed on the disk","the server still uses the old one","the client sees: expired"] },
    { tag: "PROBLEM", n: "The private key", h: "What if it is in the repository?", 
      p: ["The certificate is public, the key belonging to it is not. Whoever has it can pretend to be your server. So it does not belong in the repository, not in a container image, and not in an email. File permissions so that only the server process can read it, `chmod 600`, or a secret store. If it did get out, deleting is not enough: a new key, a new certificate, and have the old one revoked. Revoking works only moderately well in practice, which is one of the reasons for the short lifetimes.",
          "One consolation comes from the way keys are agreed on today: for each connection both sides generate fresh ones and throw them away afterwards. Whoever steals the key of the server later cannot read recorded old connections with it; this is called forward secrecy. TLS 1.3 always does it. And new versions of OpenSSL additionally agree on a key in a way that is meant to withstand quantum computers, without your having to do anything. Keep OpenSSL up to date, then you get such things as a gift."],
      c: ["key","Certificate public, key secret. If it leaks: new key, not only a deleted file."], bad: ["cert"], o: {"mem":{"l":"The private key","c":["server.key in the repository","anybody can play the server","new key, new certificate, revoke the old one"],"hl":[2]}},
      f: [["cert","mem","bad","anybody can play the server"]], note: "-----BEGIN PRIVATE KEY-----   →   never into Git", m: ["server.key in the repository","anybody can play the server","new key, new certificate, revoke the old one"] },
    { tag: "TRADE-OFF", n: "Who does TLS", h: "In Python or in front of it?", 
      p: ["For a web service on the internet let a proxy do it: Caddy, nginx, Traefik or the load balancer of the cloud. It renews certificates, knows HTTP/2 and 3, and is hardened. Behind it your program speaks plain HTTP on `127.0.0.1`. If the way from the proxy to the program leads through a network, though, encrypt there too: “internal” is no protection, as the harbour Wi-Fi has shown. In clusters a service mesh often does this, with mTLS, invisible to your program.",
          "As a client you have TLS in Python itself, always. So here it is worth knowing the context. When is switching off the check all right? In a test against your own computer perhaps, but even there a CA for tests is hardly more work: the package `trustme` makes one in three lines, and `mkcert` for the browser. Then the test runs through the same code as production, and no switch is left lying around that somebody turns by mistake."],
      c: ["key","Server: let a proxy do it. Client: a context. Tests: a CA for tests, not verify=False."], on: ["ctx"], o: {"mem":{"l":"Who does TLS","c":["test with verify=False","the switch gets into production","trustme: a real CA for tests"],"hl":[2]}},
      f: [["ctx","mem","good","the switch gets into production"]], note: "ca = trustme.CA(); cert = ca.issue_cert(\"localhost\"); ca.configure_trust(ctx)", m: ["test with verify=False","the switch gets into production","trustme: a real CA for tests"] },
    { tag: "CASE", n: "The way out of verify=False", h: "How do you get rid of it?", 
      p: ["We search for `verify=False`, `CERT_NONE` and `check_hostname = False`, and find eleven places. Three are tests. Four go to the storage server: here the CA of the company was missing; now one function `make_context()` loads it, and all clients get it from there. Two call by IP address: we enter the name. One goes to a printer with a self-made certificate from 2014 that cannot be changed: here we load exactly this one certificate as trusted, and it is checked against nothing else.",
          "The last one was the interesting one. The server was configured wrongly, its intermediate certificate was missing. In the browser nobody noticed, and three teams had switched checking off independently of one another. One line in the configuration of the server, and all eleven places were clean. So that it stays that way, a rule of the linter now forbids `verify=False`: Ruff reports it as `S501`. And the access token that had travelled over the unchecked connection for a year? It was replaced the same day."],
      c: ["key","Each verify=False has a cause that can be repaired. And afterwards a linter rule."], on: ["ca"], o: {"mem":{"l":"The way out of verify=False","c":["11 × verify=False","missing CA, IP instead of name, incomplete chain","one make_context() for all"],"hl":[2]}},
      f: [["ca","mem","good","missing CA, IP instead of name, incomplete chain"]], note: "ruff check --select S501", m: ["11 × verify=False","missing CA, IP instead of name, incomplete chain","one make_context() for all"],
      table: [["Cause","Repair"],["private CA","`load_verify_locations`"],["IP or short name","call by the name in the certificate"],["intermediate is missing","configure the server"],["self-signed device","trust exactly this certificate"],["test","CA for tests, `trustme`"]] },
    { tag: "INTERVIEW", n: "What the check does", h: "“Why not simply verify=False?”", 
      p: ["The answer in two sentences: encryption protects only if I know with whom I am encrypting. Without checking, somebody in between can terminate the connection, read everything, and pass it on, and neither side notices. Then show that you know the right way: private root into the context, complete the chain, use the right name. If you add that you would change the tokens that had travelled over it, you have understood what the error means.",
          "Follow-ups: “What is checked?” Signatures up to a known root, the period of validity, the name. “Difference between certificate and key?” One public, one secret. “What is mTLS?” The client identifies itself with a certificate too. “What does TLS not hide?” Address, usually the name, amount and time. “Works in the browser, not in Python?” Very often a missing intermediate certificate. “How do you avoid an expiry?” Renew automatically and watch from outside."],
      c: ["key","Without checking you are encrypting for the attacker. Then name the right way."], on: ["client"], o: {"mem":{"l":"What the check does","c":["“verify=False helps”","man in the middle","load the CA, repair the chain, new tokens"],"hl":[2]}},
      f: [["client","mem","good","man in the middle"]], note: "signature chain + validity + name = check", m: ["“verify=False helps”","man in the middle","load the CA, repair the chain, new tokens"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["TLS promises that nobody reads along, nobody changes anything, and that the name is right. The last one is proved by a certificate, a chain of signatures up to a root in your list. All the rules stand in a context: create it once with `create_default_context`, add your own CA if necessary, and pass it to every client. A certificate error is a statement about a cause, not an obstacle.",
          "Private keys stay private, renewal runs automatically, and somebody watches the expiry from outside. If both sides have to identify themselves, mTLS is the clean way. With this the way from the byte to the secure request is complete. In the last lesson of the module we use it all to read pages that were made for people and not for programs, web scraping, and ask not only how that works, but also when you may."],
      c: ["key","Create the context once, keep checking on, extend the list, watch the expiry."], on: ["ctx"], o: {"mem":{"l":"The rules","c":["CERTIFICATE_VERIFY_FAILED","read the cause","CA, name, chain or clock"],"hl":[2]}},
      f: [["ctx","mem","good","read the cause"]], note: "ctx = ssl.create_default_context(cafile=\"harbour-ca.pem\")", m: ["CERTIFICATE_VERIFY_FAILED","read the cause","CA, name, chain or clock"],
      table: [["Need","Tool"],["client","`ssl.create_default_context()`"],["private CA","`ctx.load_verify_locations(…)`, `SSL_CERT_FILE`"],["server","`create_default_context(Purpose.CLIENT_AUTH)`, `load_cert_chain`"],["mTLS","server `CERT_REQUIRED`, client `load_cert_chain`"],["look","`openssl s_client -connect … -showcerts`"],["expiry","`ssl.cert_time_to_seconds(cert[\"notAfter\"])`"]] },
  ],
  code: { title: 'PYTHON', name: "own_ca.py", lib: "cryptography", src: `# A private CA, a server, a client: every usual certificate error, without a network
import datetime as dt
import ssl
import tempfile
from pathlib import Path

from cryptography import x509
from cryptography.hazmat.primitives import hashes, serialization as ser
from cryptography.hazmat.primitives.asymmetric import ec
from cryptography.x509.oid import NameOID

folder = tempfile.TemporaryDirectory()
F, NOW = Path(folder.name), dt.datetime.now(dt.timezone.utc)

def issue(name, issuer=None, ca=False, days=(-1, 90)):
    key = ec.generate_private_key(ec.SECP256R1())
    subject = x509.Name([x509.NameAttribute(NameOID.COMMON_NAME, name)])
    by_name, by_key = (issuer[0].subject, issuer[1]) if issuer else (subject, key)
    usage = {k: False for k in ("content_commitment", "key_encipherment", "data_encipherment",
                                "key_agreement", "encipher_only", "decipher_only")}
    cert = (x509.CertificateBuilder().subject_name(subject).issuer_name(by_name)
            .public_key(key.public_key()).serial_number(x509.random_serial_number())
            .not_valid_before(NOW + dt.timedelta(days=days[0])).not_valid_after(NOW + dt.timedelta(days=days[1]))
            .add_extension(x509.BasicConstraints(ca=ca, path_length=None), critical=True)
            .add_extension(x509.SubjectAlternativeName([x509.DNSName(name)]), critical=False)
            .add_extension(x509.KeyUsage(digital_signature=True, key_cert_sign=ca, crl_sign=ca, **usage), critical=True)
            .add_extension(x509.SubjectKeyIdentifier.from_public_key(key.public_key()), critical=False)
            .add_extension(x509.AuthorityKeyIdentifier.from_issuer_public_key(by_key.public_key()), critical=False)
            .sign(by_key, hashes.SHA256()))
    pem = cert.public_bytes(ser.Encoding.PEM)
    secret = key.private_bytes(ser.Encoding.PEM, ser.PrivateFormat.PKCS8, ser.NoEncryption())
    path = F / f"{len(list(F.iterdir()))}.pem"
    path.write_bytes(secret + pem)                       # both in one file, only for this experiment
    public = path.with_suffix(".crt")
    public.write_bytes(pem)
    return cert, key, path, public

def talk(client_ctx, server_ctx, name):
    """A whole TLS conversation in memory: what one writes, the other reads."""
    a, b = ssl.MemoryBIO(), ssl.MemoryBIO()
    client = client_ctx.wrap_bio(a, b, server_hostname=name)
    server = server_ctx.wrap_bio(b, a, server_side=True)
    steps = {"client": [client.do_handshake, lambda: client.write(b"temp=12.5"), lambda: client.read(100)],
             "server": [server.do_handshake, lambda: server.read(100), lambda: server.write(b"ok")]}
    log, answer = [], None
    for _ in range(20):
        for side, todo in steps.items():
            while todo:
                try:
                    answer = todo[0]()
                    log.append(side)
                    todo.pop(0)
                except ssl.SSLWantReadError:
                    break                                 # waits for the other side
                except ssl.SSLCertVerificationError as e:
                    return f"{side} refuses: {e.verify_message}"
                except ssl.SSLError as e:
                    return f"{side} hears after {log.count(side)} step(s): {e.reason}"
    peer = server.getpeercert()
    who = dict(x[0] for x in peer["subject"])["commonName"] if peer else "nobody in particular"
    return f"{client.version()}, the server knows: {who}"

NAME = "store.harbour.internal"
root = issue("Harbour CA", ca=True)
good, old = issue(NAME, root), issue(NAME, root, days=(-90, -1))
alone, other = issue(NAME), issue("evil.example", root)
pier = issue("pier", root)

def server(who, demand=False):
    ctx = ssl.create_default_context(ssl.Purpose.CLIENT_AUTH)
    ctx.load_cert_chain(who[2])
    if demand:
        ctx.load_verify_locations(root[3])               # who may vouch for clients
        ctx.verify_mode = ssl.CERT_REQUIRED
    return ctx

plain = ssl.create_default_context()                      # knows only the public roots
ours = ssl.create_default_context(cafile=root[3])         # knows Harbour CA
print("CA unknown     ", talk(plain, server(good), NAME))
print("CA loaded      ", talk(ours, server(good), NAME))
print("short name     ", talk(ours, server(good), "store"))
print("expired        ", talk(ours, server(old), NAME))
print("self-signed    ", talk(ours, server(alone), NAME))

blind = ssl.create_default_context()
blind.check_hostname = False                              # what verify=False does
blind.verify_mode = ssl.CERT_NONE
print("verify=False   ", talk(blind, server(other), NAME), "<- that was evil.example!")

print("mTLS without   ", talk(ours, server(good, demand=True), NAME))
ours.load_cert_chain(pier[2])
print("mTLS with pier ", talk(ours, server(good, demand=True), NAME))
folder.cleanup()`, out: `CA unknown      client refuses: unable to get local issuer certificate
CA loaded       TLSv1.3, the server knows: nobody in particular
short name      client refuses: Hostname mismatch, certificate is not valid for 'store'.
expired         client refuses: certificate has expired
self-signed     client refuses: self-signed certificate
verify=False    TLSv1.3, the server knows: nobody in particular <- that was evil.example!
mTLS without    server hears after 0 step(s): PEER_DID_NOT_RETURN_A_CERTIFICATE
mTLS with pier  TLSv1.3, the server knows: pier
` },
  codes: [{ title: 'PYTHON', name: "contexts.py", local: "ssl", src: `# What is set in a context, a check for weakened ones, and a look at the expiry
import ssl

def weak_points(ctx):
    if ctx.verify_mode != ssl.CERT_REQUIRED:
        yield "certificate is not checked"
    if not ctx.check_hostname:
        yield "name is not compared"
    if ctx.minimum_version < ssl.TLSVersion.TLSv1_2:
        yield "outdated TLS version allowed"

client = ssl.create_default_context()
blind = ssl.create_default_context()
try:
    blind.verify_mode = ssl.CERT_NONE
except ValueError as e:
    print("Python resists:", e)
blind.check_hostname = False
blind.verify_mode = ssl.CERT_NONE
for name, ctx in {"default": client, "verify=False": blind}.items():
    print(f"{name:12} {ctx.verify_mode.name:14} weak points: {list(weak_points(ctx))}")
print("server:", ssl.create_default_context(ssl.Purpose.CLIENT_AUTH).verify_mode.name, "(clients need no certificate by default)")

def expiry(cert, now):
    begin, end = (ssl.cert_time_to_seconds(cert[k]) for k in ("notBefore", "notAfter"))
    left, life = end - now, end - begin
    state = "EXPIRED" if left <= 0 else "renew!" if left < life / 3 else "fine"
    return f"{state:8} {left / 86400:6.1f} of {life / 86400:.0f} days left"

now = ssl.cert_time_to_seconds("Dec 26 12:00:00 2026 GMT")
for host, begin, end in [
    ("gull.example", "Dec  1 00:00:00 2026 GMT", "Mar  1 00:00:00 2027 GMT"),
    ("store.harbour.internal", "Oct 10 00:00:00 2026 GMT", "Jan  8 00:00:00 2027 GMT"),
    ("old.example", "Sep 20 00:00:00 2026 GMT", "Dec 25 23:59:59 2026 GMT"),
]:
    print(f"{host:24}", expiry({"notBefore": begin, "notAfter": end}, now))`, out: `Python resists: Cannot set verify_mode to CERT_NONE when check_hostname is enabled.
default      CERT_REQUIRED  weak points: []
verify=False CERT_NONE      weak points: ['certificate is not checked', 'name is not compared']
server: CERT_NONE (clients need no certificate by default)
gull.example             fine       64.5 of 90 days left
store.harbour.internal   renew!     12.5 of 90 days left
old.example              EXPIRED    -0.5 of 97 days left
` }],
  quiz: [["What is the danger of `verify=False`?",["The data is sent unencrypted","The connection is encrypted, but perhaps with an attacker in between","The connection becomes slower"],1,"Without checking the certificate you do not know with whom you agreed on the key."],["A private CA has signed the server. What is the right thing to do in the client?",["Load its root certificate into the context","Set `check_hostname = False`","Copy the private key of the server"],0,"`ctx.load_verify_locations(\"ca.pem\")`: the check stays on, the list gets longer."],["The page works in the browser, Python reports “unable to get local issuer certificate”. A frequent cause?",["Python does not know TLS 1.3","The password is wrong","The server does not send its intermediate certificate"],2,"Browsers often add it themselves. `openssl s_client -showcerts` shows what is sent."]],
  cheat: ["Client: `ctx = ssl.create_default_context()`; private CA: `ctx.load_verify_locations(\"ca.pem\")`; pass it on: `httpx.Client(verify=ctx)`.","Never `verify=False`, `CERT_NONE`, `check_hostname = False`; Ruff reports it (`S501`).","Checked are: signatures up to a known root, validity, name.","`unable to get local issuer` → load the CA or complete the chain · `Hostname mismatch` → right name · `expired` → renew, check the clock.","Look: `openssl s_client -connect host:443 -servername host -showcerts`.","Server: `create_default_context(ssl.Purpose.CLIENT_AUTH)` + `load_cert_chain(crt, key)`; better a proxy in front.","mTLS: server `verify_mode = CERT_REQUIRED`, client `load_cert_chain`; who ≠ may. A refusal shows only when reading (TLS 1.3).","Key never into Git; renew automatically (ACME); measure `notAfter` from outside every day."],
}),
/* == end tls-certificates == */
/* == web-scraping == */
'web-scraping': lesson({
  min: 32,
  learn: ["Look for an API or embedded data before scraping","Take data out of HTML with BeautifulSoup and stable selectors","Notice when a page has changed","Use a real browser only when it is necessary","Fetch politely: robots.txt, rate, cache, name","Know the questions of law and fairness"],
  met: ["Input", "Operation", "Result"],
  boxes: [["site","The site","globe","made for people"],["fetch","Fetch","cloud","slowly, with a name"],["parse","Parse","filter","HTML → data"],["rules","Rules","file","robots.txt, terms, law"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The tide table", h: "How do I get data from a page?", 
      p: ["`gull` needs the tides. The harbour office publishes them, but only as a web page: a table with time and height, made for people. So you write a program that fetches the page and cuts out the numbers. `html.split(\"<td>\")[7]` works on the first evening. In March the office gives the page a new design, and `gull` reports a tide of 2,026 metres: the seventh cell now contains the year. Nobody noticed for three days, since there was no error message.",
          "In the same week the office blocks the address of `gull`: the program had fetched the page every ten seconds, although the table changes once a day. Two mistakes that belong together. A page is not an interface; nobody has promised you that it stays the same. And it belongs to somebody who pays for it. This lesson shows both: how to take data out of HTML reliably, and how to behave as a guest."],
      c: ["key","A page is made for people. It changes without asking you, and it belongs to somebody."], bad: ["site"], o: {"mem":{"l":"The tide table","c":["html.split(\"<td>\")[7]","new design","tide: 2,026 metres"],"hl":[2]}},
      f: [["site","mem","bad","new design"]], note: "<td>06:12</td><td>3.4 m</td>", m: ["html.split(\"<td>\")[7]","new design","tide: 2,026 metres"] },
    { tag: "CONCEPT", n: "First look elsewhere", h: "Do I have to scrape at all?", 
      p: ["Before you write a line, look for the data in a better form. Is there an API, a download as CSV, a feed? Look in the page itself: many contain their data as JSON, in `<script type=\"application/ld+json\">` for search engines, or in a block from which the page builds itself. And open the developer tools of the browser, the tab “Network”: if the page loads its table afterwards, you will see a request that returns clean JSON.",
          "This has less to do with laziness than with reliability: a structured source changes more rarely and says clearly when something is missing. Notice, though, that an address found in the network tab is not a public interface either; nobody has promised it to you, and the terms of the site apply there too. The best way is often the most unusual: write an email and ask. The harbour office sent a CSV file the next day, and since then the subject has been closed for the tides."],
      c: ["key","API, download, embedded JSON, a friendly question. Only then HTML."], on: ["site"], o: {"mem":{"l":"First look elsewhere","c":["look for an API or JSON in the page","then ask","only then HTML"],"hl":[2]}},
      f: [["site","mem","good","then ask"]], note: "<script type=\"application/ld+json\">{\"@type\": \"Event\", \"startDate\": …}</script>", m: ["look for an API or JSON in the page","then ask","only then HTML"] },
    { tag: "CONCEPT", n: "A tree, not a text", h: "Why no regular expressions?", 
      p: ["HTML is a tree: a table contains rows, rows contain cells, cells contain text and perhaps a link. A regular expression sees only characters, and it fails at a line break, at another order of the attributes, at a `>` in a comment. A parser builds the tree, even from the sloppy HTML of the real web, with tags that nobody closed. `BeautifulSoup(html, \"lxml\")` is the usual tool; `lxml` is the fast parser below it, `html.parser` the one that needs no installation.",
          "Always name the parser, since they repair broken HTML in different ways: `lxml` closes an open `<td>` before the next one, `html.parser` nests them. Otherwise it depends on what happens to be installed. Give it bytes, `r.content`, instead of `r.text`: then it can look at the encoding that the page itself names. If you need a lot of speed, take `lxml` directly or `selectolax`; for a few thousand pages a day fetching takes much longer than parsing, and comfort matters more."],
      c: ["key","Parser instead of regex, name it, and feed it bytes."], on: ["parse"], o: {"mem":{"l":"A tree, not a text","c":["<tr><td>06:12<td>3.4 m","the parser closes the tags","tr → td, td"],"hl":[2]}},
      f: [["parse","mem","good","the parser closes the tags"]], note: "soup = BeautifulSoup(r.content, \"lxml\")", m: ["<tr><td>06:12<td>3.4 m","the parser closes the tags","tr → td, td"] },
    { tag: "CONCEPT", n: "Selectors", h: "How do I point at the right element?", 
      p: ["`soup.select(\"table.tides tr\")` takes CSS selectors and returns a list, `select_one` the first one or `None`. `#tides` is the id, `.high` a class, `td:nth-of-type(2)` the second cell, `a[href^=\"/station\"]` an attribute that begins like this. With `el.get_text(\" \", strip=True)` you get the text, with `el[\"href\"]` an attribute; `el.get(\"href\")` returns `None` if it is missing. Links are often relative: `urljoin(page, href)` makes complete ones.",
          "Which selector lasts long? One that hangs on the meaning: an id, a `data-` attribute, a heading. Not one on the appearance: `div > div:nth-child(3) > span.css-1x7` breaks at the next small change, and class names made by machines change with each release. For tables the best trick is to read the heading row and to find the columns by name. Then somebody may add a column in front of it, and your program does not notice it, in the good sense."],
      c: ["key","Hang selectors on the meaning, and find columns by their heading, not by their number."], on: ["parse"], o: {"mem":{"l":"Selectors","c":["new design of the page","div > div:nth-child(3) > span: breaks","th “Height”: stays"],"hl":[2]}},
      f: [["parse","mem","good","div > div:nth-child(3) > span: breaks"]], note: "columns = [th.get_text(strip=True) for th in table.select(\"th\")]", m: ["new design of the page","div > div:nth-child(3) > span: breaks","th “Height”: stays"],
      table: [["Selector","finds"],["`#tides`","id"],["`.high`","class"],["`table tr`","rows somewhere below"],["`td:nth-of-type(2)`","the second cell"],["`a[href^=\"/s\"]`","attribute begins with it"]] },
    { tag: "PROBLEM", n: "Silently wrong", h: "How do I notice a changed page?", 
      p: ["The worst case is not a crash but wrong data that look right. So check like with every input from outside. Structure: is there exactly one table, are the expected headings there? Values: is the height a number between −2 and 20, is the time a time? Quantity: normally 28 rows, today 0 or 300? If something does not fit, raise an exception with the address and save the page, so that you can look at it later.",
          "Separate fetching and parsing: a function that turns bytes into data and never touches the network. You then test it with saved pages from the past, and if the design changes, you add the new one. That also helps with old data: if you keep the raw pages, you can read them again after a correction. An empty page with status 200 deserves special attention: a login page, a consent banner or a block often looks exactly like that."],
      c: ["key","Check structure, values, quantity. Better no value than a wrong one."], bad: ["parse"], o: {"mem":{"l":"Silently wrong","c":["tide 2,026 m","not between −2 and 20","PageChanged, page saved, message sent"],"hl":[2]}},
      f: [["parse","mem","bad","not between −2 and 20"]], note: "if not -2 <= height <= 20: raise PageChanged(url, \"height\", height)", m: ["tide 2,026 m","not between −2 and 20","PageChanged, page saved, message sent"] },
    { tag: "CONCEPT", n: "A real browser", h: "What if the page is empty?", 
      p: ["Some pages contain hardly anything except JavaScript that builds the content in the browser. `httpx` sees only the empty shell. First look in the network tab for the source of the data; usually it is there. If not, you need a browser that you control: Playwright starts Chromium, Firefox or WebKit, opens the page, waits, and clicks. `page.get_by_role(\"button\", name=\"Show tides\")` finds elements as a person does. It is actually a tool for testing your own pages.",
          "The price is high: a browser needs hundreds of megabytes and seconds instead of milliseconds. And waiting is the art: never `sleep(3)`, but wait for what you need; the functions of Playwright do that by themselves up to a limit. Take what you need from the finished page, `page.content()`, and give it to the same parsing function as before. Block images and fonts if you do not need them, which saves the site traffic as well."],
      c: ["key","Only if the data really exist nowhere else. Then wait for elements, not for seconds."], on: ["fetch"], o: {"mem":{"l":"A real browser","c":["httpx: <div id=\"app\"></div>","Playwright: builds the page","page.content() → the same parser"],"hl":[2]}},
      f: [["fetch","mem","good","Playwright: builds the page"]], note: "page.goto(url); page.get_by_role(\"table\").wait_for(); html = page.content()", m: ["httpx: <div id=\"app\"></div>","Playwright: builds the page","page.content() → the same parser"] },
    { tag: "CONCEPT", n: "robots.txt", h: "May I come in?", 
      p: ["At `/robots.txt` a site says which areas automatic programs should not visit. `User-agent: *` and `Disallow: /search` means: nobody into the search, please. It is not a lock but a request, and there is a standard for it, RFC 9309. Whoever ignores it shows bad faith, and that counts, in a dispute too. In Python `urllib.robotparser` reads it: `rp.can_fetch(\"gull\", url)`. Some name a `Crawl-delay`, seconds between two calls.",
          "Ask with the same name with which you appear, `User-Agent: gull/2.1 (+https://gull.example/bot)`. Pretending to be a normal browser in order not to be noticed is precisely what makes a guest an intruder. If the file is missing with a 404, there are no such rules; if the server answers with 5xx, stay outside for now. Fetch it once a day, not before each page. And it does not replace the terms of use: something can be allowed for programs in general and nevertheless forbidden in your case."],
      c: ["key","Read robots.txt, keep to it, and appear with your real name."], on: ["rules"], o: {"mem":{"l":"robots.txt","c":["Disallow: /search","can_fetch → False","leave it out"],"hl":[2]}},
      f: [["rules","mem","good","can_fetch → False"]], note: "rp = RobotFileParser(); rp.parse(text.splitlines()); rp.can_fetch(\"gull\", url)", m: ["Disallow: /search","can_fetch → False","leave it out"] },
    { tag: "SOLUTION", n: "Polite fetching", h: "How often may I come?", 
      p: ["Everything from the lesson about many requests applies here, only more strictly, since nobody has invited you. One connection at a time per site, a pause of one or several seconds, `Retry-After` observed, large jobs at night. Better still: do not ask at all. Keep what you have already fetched, and ask only as often as the thing changes. A tide table once a day; every ten seconds was 8,640 times too often.",
          "For “has something changed?” there is a tool in HTTP. The answer brings an `ETag` or `Last-Modified`; next time you send it along as `If-None-Match` or `If-Modified-Since`. If nothing is new, 304 comes without a body, which costs both sides almost nothing. For finding pages there is often a `sitemap.xml` with all addresses and the date of the last change; then you do not have to follow links. If you do, remember what you have seen, limit the depth, and stay on this one site."],
      c: ["key","One at a time, with pauses, from the cache if possible, and ask with ETag."], on: ["fetch"], o: {"mem":{"l":"Polite fetching","c":["If-None-Match: \"a1\"","nothing new","304, no body"],"hl":[2]}},
      f: [["fetch","mem","good","nothing new"]], note: "headers = {\"If-None-Match\": old_etag}   →   304 Not Modified", m: ["If-None-Match: \"a1\"","nothing new","304, no body"] },
    { tag: "THEORY", n: "Law and fairness", h: "May I, just because it works?", 
      p: ["“Publicly visible” does not mean “free for every use”. Four questions, which you should clear up before the first line. Terms of use: do they forbid automatic access, above all if you had to log in and agree to them? Copyright: single facts such as a tide are mostly free, texts, pictures and whole collections not; in the EU databases have a protection of their own. Personal data: names and profiles fall under data protection, even if everybody can see them.",
          "Fourth, access: whoever gets past a login, a block or a CAPTCHA leaves the area of the harmless in many countries. If a site blocks you, this is an answer: stop and ask, do not change the address. What is allowed differs from country to country and case to case, and this lesson is no legal advice; for anything commercial or with personal data ask somebody who knows. Beyond the law there remains a simple question of fairness: would the operators mind if they knew what I do? Then ask them."],
      c: ["warn","Technically possible, allowed and fair are three different things."], bad: ["rules"], o: {"mem":{"l":"Law and fairness","c":["a block, a CAPTCHA","not a puzzle but an answer","stop and ask"],"hl":[2]}},
      f: [["rules","mem","bad","not a puzzle but an answer"]], note: "facts? personal data? terms? behind a login?", m: ["a block, a CAPTCHA","not a puzzle but an answer","stop and ask"],
      table: [["Question","Careful with"],["What is it?","texts, pictures, whole databases"],["Whom does it concern?","names, profiles, contact data"],["What did I agree to?","terms of use, login"],["What do I do with it?","publishing, selling, training models"]] },
    { tag: "TRADE-OFF", n: "Which tool?", h: "When do I need Scrapy?", 
      p: ["For one page a day `httpx` and BeautifulSoup are enough, 40 lines. For thousands of pages of a site a framework is worthwhile: Scrapy brings the queue, limits per site, repetition, a cache, robots.txt and exporting with it, and you write only what is to be taken out of a page. Playwright only for pages that need a browser. And services that promise to get around every block are a sign that you are doing something the site does not want.",
          "Before you build, calculate the maintenance. Each scraper breaks some day, perhaps twice a year, and usually on the day when you need it. With 50 sites one is always broken. A paid API or an agreement is then often cheaper than your time. If the data matter for a decision, you also need an answer to the question what happens in the meantime: the old value with its date, a second source, or an honest “not available today”."],
      c: ["key","Small: httpx and BeautifulSoup. Many pages: Scrapy. Browser: only if necessary. And count maintenance."], on: ["fetch"], o: {"mem":{"l":"Which tool?","c":["50 scrapers","each breaks twice a year","two repairs a week"],"hl":[2]}},
      f: [["fetch","mem","good","each breaks twice a year"]], note: "class Tides(scrapy.Spider): custom_settings = {\"ROBOTSTXT_OBEY\": True, \"DOWNLOAD_DELAY\": 2}", m: ["50 scrapers","each breaks twice a year","two repairs a week"] },
    { tag: "CASE", n: "The second version", h: "What does the tide program look like now?", 
      p: ["Until the CSV came, the second version did its work. Once a day it asks for the page with `If-None-Match`; mostly 304 comes. If something new comes, it saves the bytes with the date, then parses. The parsing function finds the table by its heading “Tides”, the columns by their names, and turns every row into a `Tide(time, height)`. It checks: between 2 and 5 tides a day, heights from −2 to 20, times in rising order.",
          "In May the design changed again. This time there was no tide of 2,026 metres but a message at 6 in the morning: “PageChanged: column Height not found, got Time, Level”. `gull` went on showing the old table, which is valid for a month anyway, with a note. The repair took five minutes: one more accepted name, one more saved page in the tests. This is what a good scraper is like: it does not never break, but it breaks loudly, early, and is quickly repaired."],
      c: ["key","It will break. Make sure that it breaks loudly and is quickly repaired."], on: ["parse"], o: {"mem":{"l":"The second version","c":["column renamed","PageChanged at 6 a.m.","five minutes, one more test page"],"hl":[2]}},
      f: [["parse","mem","good","PageChanged at 6 a.m."]], note: "PageChanged: column 'Height' not found, got ['Time', 'Level']", m: ["column renamed","PageChanged at 6 a.m.","five minutes, one more test page"] },
    { tag: "INTERVIEW", n: "Read a page", h: "“How would you scrape this site?”", 
      p: ["Begin with the questions, not with the tool. Is there an API or embedded data? What do robots.txt and the terms of use say, are personal data involved? How often do the data change? That already sets you apart. Then the construction: fetch politely with a name, cache and pauses, save the raw page, a pure function for parsing with selectors on the meaning, checks for structure and values, and an alarm if something does not fit. Fetching and parsing separately, so that it can be tested.",
          "Follow-ups: “Why no regex?” HTML is a tree. “The page is empty in `httpx`?” JavaScript: look for the data source, otherwise Playwright. “How do you recognise a changed design?” By checks and by the quantity. “What do you do when you are blocked?” Slow down, stop, ask; not get around it. “robots.txt is only a request, isn’t it?” Yes, and I keep to it. “50 sites?” Scrapy, monitoring per site, and calculate whether buying is cheaper."],
      c: ["key","May I, is there something better, how often? Then: fetch, save, parse, check, alarm."], on: ["rules"], o: {"mem":{"l":"Read a page","c":["“scrape this site”","first the questions","then five clearly separated steps"],"hl":[2]}},
      f: [["rules","mem","good","first the questions"]], note: "fetch → save raw → parse(bytes) → check → store", m: ["“scrape this site”","first the questions","then five clearly separated steps"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["Scraping is the last choice, after an API, a download, embedded JSON and a friendly question. If it has to be, treat HTML as a tree, choose selectors by meaning, find columns by their heading, and check everything that you take out, because the page will change without telling you. Keep the raw pages and separate fetching from parsing.",
          "Behave like a guest: with a name, slowly, with a cache, keeping to robots.txt, and gone when somebody says no. With this the module closes. You began with bytes on a socket, built HTTP on them, made the calls reliable and many at once, understood who is at the other end, and at the end read pages that nobody wrote for you. Whatever strange error message a network library shows you now, you know the layer from which it comes."],
      c: ["key","Last choice, stable selectors, loud checks, polite guest."], on: ["rules"], o: {"mem":{"l":"The rules","c":["data on a page","is there a better source?","fetch politely, parse, check"],"hl":[2]}},
      f: [["rules","mem","good","is there a better source?"]], note: "tides = parse(fetch(url)); check(tides)", m: ["data on a page","is there a better source?","fetch politely, parse, check"],
      table: [["Need","Tool"],["parse HTML","`BeautifulSoup(r.content, \"lxml\")`"],["point at something","`select`, `select_one`, `get_text(strip=True)`"],["complete links","`urllib.parse.urljoin`"],["needs JavaScript","Playwright"],["thousands of pages","Scrapy"],["may I?","`urllib.robotparser`, terms, ask"],["something new?","`ETag` → `If-None-Match` → 304"]] },
  ],
  code: { title: 'PYTHON', name: "tides.py", lib: "bs4", src: `# A scraper that breaks loudly: columns by heading, checks, two designs of the same page
import json
from dataclasses import dataclass
from urllib.parse import urljoin

from bs4 import BeautifulSoup

class PageChanged(Exception):
    pass

@dataclass
class Tide:
    time: str
    height: float
    link: str | None

NAMES = {"time": {"Time"}, "height": {"Height", "Height (m)"}}

def parse(html: bytes, page: str) -> list[Tide]:          # bytes in, data out, no network
    soup = BeautifulSoup(html, "lxml")                  # html.parser would not close the open cells
    heading = soup.find(["h1", "h2"], string=lambda s: s and "Tides" in s)
    table = heading and heading.find_next("table")
    if not table:
        raise PageChanged("no table after the heading Tides")
    titles = [th.get_text(" ", strip=True) for th in table.select("th")]
    where = {}
    for field, names in NAMES.items():
        hits = [i for i, t in enumerate(titles) if t in names]
        if len(hits) != 1:
            raise PageChanged(f"column {field!r} not found, got {titles}")
        where[field] = hits[0]
    tides = []
    for row in table.select("tr:has(td)"):
        cells = row.select("td")
        text = cells[where["height"]].get_text(strip=True).removesuffix("m").strip().replace(",", ".")
        try:
            height = float(text)
        except ValueError:
            raise PageChanged(f"height {text!r}") from None
        if not -2 <= height <= 20:
            raise PageChanged(f"height {height} is impossible")
        a = row.select_one("a[href]")
        tides.append(Tide(cells[where["time"]].get_text(strip=True), height, a and urljoin(page, a["href"])))
    if not 2 <= len(tides) <= 5 or tides != sorted(tides, key=lambda t: t.time):
        raise PageChanged(f"{len(tides)} tides, or not in order")
    return tides

old = b"""<h2>Tides today</h2><table class="css-1x7">
<tr><th>Time<th>Height
<tr><td>06:12<td>3.4 m
<tr><td><a href="detail?id=2">12:31</a><td>0,6 m
<tr><td>18:40<td>3.7 m</table>"""                          # nobody closed the tags
new = b"""<h1>Tides</h1><table><thead><tr><th>Year</th><th>Time</th><th>Height (m)</th></tr></thead>
<tr><td>2026</td><td>06:12</td><td>3.4</td></tr><tr><td>2026</td><td>12:31</td><td>0.6</td></tr></table>"""

page = "https://harbour.example/tides/today"
for t in parse(old, page):
    print(t)
print("new design:", [(t.time, t.height) for t in parse(new, page)])
print("the first version would say:", new.decode().split("<td>")[1].split("<")[0], "metres")
for name, broken in {"renamed": new.replace(b"Height (m)", b"Level"), "wrong value": new.replace(b"3.4", b"2026"),
                     "login page": b"<h1>Please sign in</h1>", "empty": b"<h1>Tides</h1><table><th>Time<th>Height</table>"}.items():
    try:
        parse(broken, page)
    except PageChanged as e:
        print(f"{name:12} PageChanged: {e}")

shop = b'<script type="application/ld+json">{"@type": "Place", "name": "Pier", "geo": {"latitude": 54.1}}</script>'
data = json.loads(BeautifulSoup(shop, "html.parser").select_one('script[type="application/ld+json"]').string)
print("embedded JSON is better:", data["name"], data["geo"]["latitude"])`, out: `Tide(time='06:12', height=3.4, link=None)
Tide(time='12:31', height=0.6, link='https://harbour.example/tides/detail?id=2')
Tide(time='18:40', height=3.7, link=None)
new design: [('06:12', 3.4), ('12:31', 0.6)]
the first version would say: 2026 metres
renamed      PageChanged: column 'height' not found, got ['Year', 'Time', 'Level']
wrong value  PageChanged: height 2026.0 is impossible
login page   PageChanged: no table after the heading Tides
empty        PageChanged: 0 tides, or not in order
embedded JSON is better: Pier 54.1
` },
  codes: [{ title: 'PYTHON', name: "guest.py", src: `# A polite guest: robots.txt, pauses, cache with ETag, every page only once
from html.parser import HTMLParser
from urllib.parse import urldefrag, urljoin, urlsplit
from urllib.robotparser import RobotFileParser

PAGES = {                                                  # a small site, with the version of each page
    "/robots.txt": ("", "User-agent: *\\nDisallow: /search\\nCrawl-delay: 2\\n"),
    "/": ("v1", '<a href="/tides">Tides</a> <a href="/search?q=a">Search</a> <a href="https://other.example/">Other</a>'),
    "/tides": ("v1", '<a href="/">Home</a> <a href="tides/pier#now">Pier</a> <a href="/tides/buoy">Buoy</a>'),
    "/tides/pier": ("v1", '<a href="/tides">back</a>'),
    "/tides/buoy": ("v1", '<a href="/tides/pier">Pier</a>'),
}

class Site:
    def __init__(self):
        self.calls, self.sent, self.clock = [], 0, 0

    def get(self, url, headers):
        etag, body = PAGES[urlsplit(url).path]
        self.calls.append((self.clock, url))
        if etag and headers.get("If-None-Match") == etag:
            return 304, etag, ""
        self.sent += len(body)
        return 200, etag, body

class Links(HTMLParser):                                   # the parser of the standard library
    def __init__(self):
        super().__init__()
        self.found = []

    def handle_starttag(self, tag, attrs):
        if tag == "a" and (href := dict(attrs).get("href")):
            self.found.append(href)

def visit(site, start, cache, name="gull/2.1 (+https://gull.example/bot)"):
    rules = RobotFileParser()
    rules.parse(site.get(urljoin(start, "/robots.txt"), {})[2].splitlines())
    pause = rules.crawl_delay(name) or 1
    todo, seen, left_out = [start], {start}, []
    while todo:
        url = todo.pop(0)
        if not rules.can_fetch(name, url):
            left_out.append(url)
            continue
        site.clock += pause                                # in reality: sleep
        etag, body = cache.get(url, (None, ""))
        status, new_etag, new_body = site.get(url, {"User-Agent": name, "If-None-Match": etag})
        if status == 200:
            cache[url] = (new_etag, new_body)
        parser = Links()
        parser.feed(cache[url][1])
        for href in parser.found:
            link = urldefrag(urljoin(url, href)).url       # relative → complete, without #now
            if urlsplit(link).netloc == urlsplit(start).netloc and link not in seen:
                seen.add(link)
                todo.append(link)
    return left_out

cache = {}
for day in (1, 2):
    site = Site()
    left_out = visit(site, "https://harbour.example/", cache)
    print(f"day {day}: {len(site.calls)} calls in {site.clock} s, {site.sent} bytes, left out {left_out}")
print("pages:", [urlsplit(u).path for u in cache])`, out: `day 1: 5 calls in 8 s, 289 bytes, left out ['https://harbour.example/search?q=a']
day 2: 5 calls in 8 s, 47 bytes, left out ['https://harbour.example/search?q=a']
pages: ['/', '/tides', '/tides/pier', '/tides/buoy']
` }, { title: 'PYTHON', name: "browser.py", norun: true, src: `# Only when the data exist nowhere else: a real browser with Playwright
from playwright.sync_api import sync_playwright

from tides import parse

with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page(user_agent="gull/2.1 (+https://gull.example/bot)")
    page.route("**/*.{png,jpg,woff2}", lambda route: route.abort())   # saves both sides traffic
    page.goto("https://harbour.example/tides")
    page.get_by_role("button", name="Show tides").click()             # waits until it can be clicked
    page.get_by_role("table").wait_for(timeout=10_000)                # not: sleep(3)
    print(parse(page.content().encode(), page.url))                   # the same function as before
    browser.close()` }],
  quiz: [["What do you do first when you need data from a site?",["Start Playwright","Look for an API, a download or embedded JSON","Write a regular expression"],1,"A structured source is more reliable and spares both sides work."],["Which way to a table column lasts longest?",["Find it by its heading","`td:nth-child(7)`","`span.css-1x7`"],0,"Position and appearance change more often than the meaning."],["A site blocks your program. What is the right reaction?",["Change the IP address","Pretend to be a normal browser","Stop, slow down and ask the operators"],2,"A block is an answer. Getting around it can have legal consequences as well."]],
  cheat: ["First: API, download, `<script type=\"application/ld+json\">`, network tab, ask. Only then HTML.","`soup = BeautifulSoup(r.content, \"lxml\")`; `select`, `select_one` (→ `None`), `get_text(\" \", strip=True)`, `el.get(\"href\")`.","Selectors on the meaning (id, `data-`, heading); columns by the name in `th`; links with `urljoin`.","Separate: fetch → save raw page → `parse(bytes)` → check (structure, values, quantity) → `PageChanged`.","Empty page: JavaScript → look for the source of the data, otherwise Playwright (`wait_for`, never `sleep`).","`robots.txt`: `RobotFileParser().parse(lines)`, `can_fetch(name, url)`, `crawl_delay(name)`; an honest `User-Agent`.","One at a time, pauses, cache, `ETag` → `If-None-Match` → 304.","Terms, copyright, personal data, login: clear up first. A block or CAPTCHA means stop."],
}),
/* == end web-scraping == */
};
