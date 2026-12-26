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
import threading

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
};
