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
};
