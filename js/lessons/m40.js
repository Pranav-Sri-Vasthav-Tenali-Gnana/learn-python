import { lesson } from '../mk.js';

export default {
/* == redis-python == */
'redis-python': lesson({
  min: 33,
  learn: ["Say what Redis is good for, and what it is not","Choose the right type: string, hash, list, set, sorted set, stream","Send many commands in one trip with a pipeline","Change several keys without interference: MULTI, WATCH, Lua","Set expiry, memory limit and key names sensibly","Use the client correctly: pool, timeouts, bytes, async"],
  met: ["Input", "Operation", "Result"],
  boxes: [["app","The app","code","twelve districts"],["red","Redis","db","everything in memory"],["net","The way","globe","each trip costs time"],["cmd","The commands","terminal","one after the other"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "200 times the same", h: "Why does the database calculate the same list again and again?", 
      p: ["The tool library now serves twelve districts. The start page shows how many tools are free in each one, who is number one on the list of lenders, and how many visitors are here right now. For each view PostgreSQL counts 40,000 rows, 30 milliseconds, 200 times per second, and nearly always with the same result. The database is busy with numbers that nobody needs exactly, and the real work, lending, has to wait.",
          "Such things belong in a place that is quick and may forget. **Redis** is a server that keeps its data in memory and knows simple structures: texts, counters, lists, sets, ranked lists. One command needs a few microseconds. It stands beside the database and does not replace it. This lesson shows the types and the client `redis-py`. After that come caches, then locks and queues, and finally MongoDB, Elasticsearch, and DuckDB, three more specialists for jobs that a relational database does less well."],
      c: ["key","Redis: structures in memory, very quick, beside the database and not in its place."], on: ["app"], o: {"mem":{"l":"200 times the same","c":["SELECT count(*) … 30 ms, 200 times per second","the number in Redis, 0.1 ms","the database can breathe"],"hl":[2]}},
      f: [["app","mem","good","the number in Redis, 0.1 ms"]], note: "r.get(\"free:north\")   # → \"412\"", m: ["SELECT count(*) … 30 ms, 200 times per second","the number in Redis, 0.1 ms","the database can breathe"] },
    { tag: "CONCEPT", n: "One after the other", h: "Why is Redis so quick, and what can block it?", 
      p: ["All data lie in memory, and **one** thread carries out the commands, one after the other. That sounds slow and is the trick: no locks, no switching, and each single command is **atomic**. `INCR visits` by a hundred clients at the same time counts to exactly a hundred. 100,000 commands per second are normal on one core, and newer versions let other threads read and write the network, while the commands themselves still run in order.",
          "The other side: a slow command makes **everybody** wait. `KEYS *` goes through all the keys, with ten million that takes seconds; use `SCAN`, which returns a small portion each time. The same with `SMEMBERS` or `HGETALL` on something with a million entries, and with long Lua scripts. Deleting something huge blocks as well, `UNLINK` does it in the background. The documentation states the effort of each command, O(1), O(log n), O(n). It is worth looking at it once."],
      c: ["warn","One slow command holds up all clients. Never `KEYS *` in production, use `scan_iter`."], on: ["red"], o: {"mem":{"l":"One after the other","c":["KEYS * with 10 million keys","one thread, 3 seconds","all the others wait for 3 seconds"],"hl":[2]}},
      f: [["red","mem","good","one thread, 3 seconds"]], note: "for key in r.scan_iter(\"tool:*\", count=500): …", m: ["KEYS * with 10 million keys","one thread, 3 seconds","all the others wait for 3 seconds"] },
    { tag: "CONCEPT", n: "Types", h: "Which type for which job?", 
      p: ["A **string** holds a text, a number, or bytes: `SET`, `GET`, `INCR`. A **hash** is a small dict with fields that can be read and changed separately: `HSET tool:7 name Drill lent 0`. A **list** grows at both ends and is a simple queue: `LPUSH`, `BRPOP`. A **set** has no duplicates and answers “is it in there?” at once, and it can intersect: who lends in north *and* in south? The Redis type is chosen by the question you want to ask, and not by how the object looks in Python.",
          "The **sorted set** is the special one: each member has a number, and it is always sorted. `ZADD lenders 12 mia`, `ZINCRBY`, and `ZREVRANGE lenders 0 9` for the ten best, in O(log n). It makes ranked lists, appointments (number = time), and time windows. A **stream** is a log with groups of readers; you will meet it in the third lesson. There are also bitmaps, HyperLogLog, which counts distinct visitors in 12 KB with 0.8 % error, and since Redis 8 JSON, vectors and search are included."],
      c: ["key","String, hash, list, set, sorted set, stream: choose by the question you want to ask."], on: ["red"], o: {"mem":{"l":"Types","c":["“who are the ten best?”","sorted set, always in order","ZREVRANGE lenders 0 9"],"hl":[2]}},
      f: [["red","mem","good","sorted set, always in order"]], note: "r.zincrby(\"lenders\", 1, \"mia\")", m: ["“who are the ten best?”","sorted set, always in order","ZREVRANGE lenders 0 9"] },
    { tag: "PROBLEM", n: "The client", h: "What surprises you in redis-py?", 
      p: ["`r = redis.Redis(host=…)` does not connect at all; only the first command does. So a wrong address shows itself late, and `r.ping()` at the start is worth it. Answers are **bytes**: `r.get(\"name\")` gives `b\"Drill\"`, and `== \"Drill\"` is False. With `decode_responses=True` you get text, but then pictures or pickles no longer work, so take two clients for that. Only `bytes`, `str`, `int`, and `float` can be sent: `None`, `True` and dicts raise `DataError`. For objects take a hash or JSON.",
          "Numbers come back as text: `r.get(\"n\")` is `\"5\"`, only `incr` returns an int. A missing key gives `None`, and an empty list or hash does not exist at all: if you take out the last element, the key disappears. And a type cannot change: `lpush` on a string raises `WRONGTYPE`. One more thing about versions: redis-py 8 speaks the newer protocol RESP3 by default, but it keeps the old forms of the answers, so your code usually notices nothing."],
      c: ["warn","Bytes come back unless you say `decode_responses=True`. None, bool and dict cannot be sent."], bad: ["cmd"], o: {"mem":{"l":"The client","c":["r.set(\"lent\", True)","DataError: Invalid input of type: 'bool'","r.set(\"lent\", 1)"],"hl":[2]}},
      f: [["cmd","mem","bad","DataError: Invalid input of type: 'bool'"]], note: "r = redis.Redis.from_url(url, decode_responses=True)", m: ["r.set(\"lent\", True)","DataError: Invalid input of type: 'bool'","r.set(\"lent\", 1)"] },
    { tag: "CONCEPT", n: "The way", h: "Why are 1,000 single commands slow?", 
      p: ["Redis needs 2 microseconds for a `GET`, but the way there and back through the network takes perhaps 0.5 milliseconds, 250 times as long. A loop with 1,000 `get` calls therefore lasts half a second, and nearly all of it is waiting. That is the N+1 problem again, only with another database. So the first question about slow Redis code is not “which command?” but “**how many trips**?”",
          "Two remedies. Commands for several keys at once, `MGET`, `HMGET`, `SADD` with many values. And the **pipeline**: it collects commands and sends them in one piece, and the answers come back as a list. `with r.pipeline(transaction=False) as p:`, then `p.get(…)` for each one, and `p.execute()`. Before `execute` you have no results, `p.get()` returns the pipeline itself. Do not send a million at once, for the server must keep all the answers in memory; portions of 500 to 1,000 are a good size."],
      c: ["key","Count the trips and not the commands. MGET or a pipeline makes one trip out of 1,000."], on: ["net"], o: {"mem":{"l":"The way","c":["1,000 × get: 1,000 trips, 500 ms","pipeline: 1 trip","about 3 ms"],"hl":[2]}},
      f: [["net","mem","good","pipeline: 1 trip"]], note: "with r.pipeline(transaction=False) as p: [p.get(k) for k in keys]; values = p.execute()", m: ["1,000 × get: 1,000 trips, 500 ms","pipeline: 1 trip","about 3 ms"] },
    { tag: "CONCEPT", n: "MULTI", h: "What does a transaction in Redis promise?", 
      p: ["`r.pipeline()` without anything else is a **transaction**: `MULTI` and `EXEC` stand around the commands. Redis runs them one after the other without letting another client in between. So `p.decr(\"free:7\"); p.sadd(\"loans:mia\", 7)` is never seen half finished. But it is less than you know from PostgreSQL: there is **no rollback**. If the third command fails because the type is wrong, the first two and all those after it are carried out all the same. `execute()` then raises the first error.",
          "And you cannot decide anything in between, because all the commands are sent first and answered later. “If more than 0 are free, take one away” does not work in this way. For that there is `WATCH`: watch the key, read it, decide, `multi()`, `execute()`. If somebody has changed the key meanwhile, `execute` raises a `WatchError`, nothing has happened, and you start again. That is optimistic locking, as with the version column in the database. With many clients on the same key it repeats too often, then take Lua."],
      c: ["warn","MULTI: no one gets in between, but there is no rollback, and no `if` on the way."], on: ["cmd"], o: {"mem":{"l":"MULTI","c":["SET a · INCR name (a text!) · SET b","the second one fails","a and b are set all the same"],"hl":[2]}},
      f: [["cmd","mem","good","the second one fails"]], note: "p.watch(key); n = int(p.get(key)); p.multi(); p.decr(key); p.execute()", m: ["SET a · INCR name (a text!) · SET b","the second one fails","a and b are set all the same"] },
    { tag: "SOLUTION", n: "Lua", h: "How do you bring an `if` into Redis?", 
      p: ["A small **Lua** script runs in the server, atomically like one command: read, decide, write, one trip. `take = r.register_script(\"…\")`, and then `take(keys=[\"free:7\"], args=[\"mia\"])`. The client sends only the checksum (`EVALSHA`) and the text itself only if the server does not know it yet. All keys belong in `KEYS`, and values in `ARGV`; never build them into the text with an f-string, for then each call is a new script that Redis keeps in memory, and foreign text becomes code.",
          "Some traps: numbers come back as integers, `3.7` becomes `3`; return texts if you need decimals. `false` and `nil` become None, and a table ends at the first `nil`. While the script runs, everybody waits, so no loops over thousands of entries. Before you write one, look if there is already a command for it: `SET … NX EX`, `INCR`, `GETDEL`, `LMOVE`, and since version 8.4 `SET … IFEQ` and `DELEX … IFEQ`, which compare before they write or delete. What the server already knows needs no script."],
      c: ["key","A Lua script is atomic and makes one trip: read, decide, write. Keys to KEYS, values to ARGV."], on: ["cmd"], o: {"mem":{"l":"Lua","c":["Mia and Ben want the last drill","script: free > 0? then DECR","one gets 1, the other 0"],"hl":[2]}},
      f: [["cmd","mem","good","script: free > 0? then DECR"]], note: "if tonumber(redis.call(\"GET\", KEYS[1]) or 0) > 0 then return redis.call(\"DECR\", KEYS[1]) end", m: ["Mia and Ben want the last drill","script: free > 0? then DECR","one gets 1, the other 0"] },
    { tag: "CONCEPT", n: "Expiry and memory", h: "What happens when the memory is full?", 
      p: ["Give each key that may be forgotten an **expiry**: `r.set(\"free:north\", 412, ex=60)`. `ttl(key)` shows the rest, -1 means for ever, -2 not there. Take care: a new `SET` without `ex` deletes the expiry, unless you say `keepttl=True`; `INCR` and `HSET` leave it. A counter with an expiry is a common mistake: `INCR` and afterwards `EXPIRE` as two trips, the program dies in between, and the counter lives for ever. Both in one transaction, or `EXPIRE … NX`. Since 7.4 single fields of a hash can expire too.",
          "`maxmemory` limits the memory, and `maxmemory-policy` says what then happens. The default is `noeviction`: each write command fails with an error. For a cache take `allkeys-lru` or `allkeys-lfu`, which throw away what is rarely used. For queues, locks and sessions on the other hand nothing may be thrown away. So these two kinds belong in **two Redis instances** with different settings, or one day the cache pushes out the logins."],
      c: ["warn","Cache: `allkeys-lru`. Queues, locks, sessions: `noeviction`. So two instances, not one."], on: ["red"], o: {"mem":{"l":"Expiry and memory","c":["memory full, noeviction","OOM command not allowed","every write fails until somebody makes room"],"hl":[2]}},
      f: [["red","mem","good","OOM command not allowed"]], note: "r.set(\"free:north\", 412, ex=60)", m: ["memory full, noeviction","OOM command not allowed","every write fails until somebody makes room"] },
    { tag: "CONCEPT", n: "Keys", h: "How do you name millions of keys?", 
      p: ["Redis knows no tables, only one large dict. Order comes from the **names**: `tool:7`, `loans:member:5`, `cache:v2:free:north`, from the general to the special, with colons. Write down in one place in the code how they are built, a function per kind, and never an f-string in twenty files. A prefix for the app keeps two programs apart; the numbered databases 0 to 15 are no good for it, since a cluster has only number 0, and `FLUSHALL` clears them all.",
          "In a **cluster** the keys are distributed over several servers by a checksum of the name, 16,384 slots. Commands with several keys, transactions, and scripts work only if all the keys lie in the same slot. Curly brackets see to that: of `{tool:7}:free` and `{tool:7}:queue` only the part in brackets counts. Keep names short but readable, values below about 100 KB, and collections below some ten thousand entries. A single gigantic key cannot be distributed, and it is slow to delete."],
      c: ["key","Names from the general to the special, built in one place. In a cluster `{…}` keeps things together."], on: ["red"], o: {"mem":{"l":"Keys","c":["{tool:7}:free · {tool:7}:queue","the slot comes from “tool:7”","same server, a script may use both"],"hl":[2]}},
      f: [["red","mem","good","the slot comes from “tool:7”"]], note: "def free_key(tool): return f\"{{tool:{tool}}}:free\"", m: ["{tool:7}:free · {tool:7}:queue","the slot comes from “tool:7”","same server, a script may use both"] },
    { tag: "CASE", n: "Lost", h: "Why were 40 minutes missing after the restart?", 
      p: ["The server restarts, Redis comes back, and the counters stand where they were 40 minutes ago. By default Redis writes a **snapshot** (RDB) from time to time, after an hour with one change, after five minutes with a hundred, after one minute with ten thousand. What came afterwards is gone. With **AOF** (`appendonly yes`) it writes each command into a log and brings it safely to the disk once per second: at most about one second is lost. For a cache you need neither, it fills itself again.",
          "Replicas receive the data **asynchronously**. If the main server dies, one of them takes over, and the last confirmed commands may be missing. `WAIT 1 100` waits until one replica has them, which makes it rarer but not impossible. That gives you a simple rule: whatever must not be lost stands in PostgreSQL first, and Redis holds a copy that can be calculated anew. If you need Redis as the only place for something, know the settings, and test the restart before it happens."],
      c: ["key","RDB: minutes can be lost. AOF: about a second. Replicas lag behind. The truth stands in the database."], bad: ["red"], o: {"mem":{"l":"Lost","c":["crash after 40 quiet minutes","the last snapshot is loaded","40 minutes of counters are missing"],"hl":[2]}},
      f: [["red","mem","bad","the last snapshot is loaded"]], note: "appendonly yes   # appendfsync everysec", m: ["crash after 40 quiet minutes","the last snapshot is loaded","40 minutes of counters are missing"] },
    { tag: "CONCEPT", n: "async and operation", h: "How do you use the client in a real app?", 
      p: ["**One** client per process, made at the start, not per request: behind it is a pool of connections. In threads you may share it, but not a pipeline or a PubSub object. In FastAPI take `redis.asyncio`, with the same commands and `await`: `async with r.pipeline() as p:`, and at the end `await r.aclose()`. Set `socket_timeout` and `socket_connect_timeout` yourself, about one second. Older clients wait for ever by default, and a Redis that hangs then brings the whole site to a stop, although it was only the cache.",
          "Blocking commands such as `BRPOP` occupy their connection, so give them a longer time limit and a client of their own. Think about what shall happen without Redis: a missing cache makes the site slower but not broken, a missing session store throws everybody out. Catch `redis.RedisError` where you can do without the answer, and count these cases. And a last word on **Valkey**: it is an offspring of Redis 7.2 with a free licence, many clouds offer it, and `redis-py` works with it for the usual commands."],
      c: ["key","One client per process, short timeouts, `redis.asyncio` for async, and a plan for “Redis is gone”."], on: ["net"], o: {"mem":{"l":"async and operation","c":["Redis hangs, no timeout","each request waits","32 threads occupied, the site stands still"],"hl":[2]}},
      f: [["net","mem","good","each request waits"]], note: "redis.Redis.from_url(url, socket_timeout=1, socket_connect_timeout=1)", m: ["Redis hangs, no timeout","each request waits","32 threads occupied, the site stands still"] },
    { tag: "INTERVIEW", n: "Three questions", h: "What will you be asked about Redis?", 
      p: ["“Redis has one thread. How can it be so quick?” Because the work itself is tiny and lies in memory; what costs time is the network, and there it handles thousands of connections with an event loop. Without locks nothing is lost by waiting. Mention at once what follows from that: every command is atomic, and one slow command holds up all of them. “When do you take a hash and when JSON in a string?” A hash if fields change separately or you read only some; a string if you always need the whole object.",
          "“What is the difference between a pipeline and a transaction?” The pipeline saves trips, others may get in between. The transaction lets nobody in between, but has no rollback. In redis-py both come from `pipeline()`, and `transaction=True` is the default. “Is Redis a database?” It can be, with AOF and replicas, if about a second of loss is acceptable. Usually it is a quick copy beside the database, and the best sentence is: “If you delete it, we become slower, but we lose nothing.”"],
      c: ["key","Tiny work in memory, one thread, atomic. Pipeline = fewer trips, MULTI = nobody in between."], on: ["cmd"], o: {"mem":{"l":"Three questions","c":["“is it a database?”","what if it is empty tomorrow?","slower: fine, lost: then AOF and a plan"],"hl":[2]}},
      f: [["cmd","mem","good","what if it is empty tomorrow?"]], note: "r.pipeline()                    # MULTI … EXEC, one trip", m: ["“is it a database?”","what if it is empty tomorrow?","slower: fine, lost: then AOF and a plan"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["Redis keeps simple structures in memory and carries out one command after the other, so each is atomic and no slow one may be among them. Choose the type by the question. Count the trips, and use pipelines. MULTI lets nobody in between but does not roll back; decisions go into WATCH, Lua or a command that already compares. Everything that may be forgotten gets an expiry. Bytes come back, timeouts you set yourself, and the truth stays in PostgreSQL.",
          "The start page now asks Redis for all the numbers in one trip, and needs one millisecond for it. Ben proudly shows it to Mia, who has just returned a ladder. The page still says “0 ladders free”. “It will be right in a minute,” says Ben. Mia raises her eyebrows. How long may a copy be old, who deletes it, and what happens when 200 visitors find it missing at the same moment? That is the next lesson: caching patterns."],
      c: ["key","The type by the question, few trips, atomic decisions, an expiry for everything, no truth only in Redis."], on: ["red"], o: {"mem":{"l":"The rules","c":["12 numbers for the start page","one pipeline","1 ms instead of 360"],"hl":[2]}},
      f: [["red","mem","good","one pipeline"]], note: "with r.pipeline(transaction=False) as p: …", m: ["12 numbers for the start page","one pipeline","1 ms instead of 360"] },
  ],
  code: { title: 'PYTHON', name: "mini_redis.py", lib: "redis 6.2", src: `import socketserver, threading, time, redis

class Mini(socketserver.StreamRequestHandler):
    """A tiny Redis in 25 lines: enough for the real client to talk to it."""
    data, trips, lock = {}, [0], threading.RLock()
    def handle(self):
        queue = None
        while line := self.rfile.readline():
            args = []
            for _ in range(int(line[1:])):
                n = int(self.rfile.readline()[1:]); args.append(self.rfile.read(n + 2)[:-2])
            cmd = args[0].upper()
            if cmd == b"CLIENT": answer = b"+OK\\r\\n"
            elif cmd == b"MULTI": queue, answer = [], b"+OK\\r\\n"
            elif cmd == b"EXEC":
                with self.lock: answer = b"*%d\\r\\n" % len(queue) + b"".join(self.run(*a) for a in queue)
                queue = None
            elif queue is not None: queue.append(args); answer = b"+QUEUED\\r\\n"
            else:
                with self.lock: answer = self.run(*args)
            self.wfile.write(answer)
    def run(self, cmd, key, *a):
        d = self.data
        if cmd == b"SET": d[key] = a[0]; return b"+OK\\r\\n"
        if cmd == b"GET": return b"$%d\\r\\n%s\\r\\n" % (len(d[key]), d[key]) if key in d else b"$-1\\r\\n"
        if cmd == b"INCRBY":
            if not d.get(key, b"0").lstrip(b"-").isdigit(): return b"-ERR value is not an integer or out of range\\r\\n"
            d[key] = b"%d" % (int(d.get(key, b"0")) + int(a[0])); return b":%s\\r\\n" % d[key]
        return b"-ERR unknown command\\r\\n"

server = socketserver.ThreadingTCPServer(("127.0.0.1", 0), Mini); server.daemon_threads = True
threading.Thread(target=server.serve_forever, daemon=True).start()
port = server.server_address[1]

raw, r = redis.Redis(port=port), redis.Redis(port=port, decode_responses=True)
r.set("name", "Drill"); print("bytes or text:", raw.get("name"), r.get("name"), r.get("nothing"))
for value in (True, None, {"id": 7}):
    try: r.set("x", value)
    except redis.DataError as e: print("DataError:", str(e).split(".")[0])

threads = [threading.Thread(target=lambda: [r.incr("visits") for _ in range(50)]) for _ in range(8)]
for t in threads: t.start()
for t in threads: t.join()
print("8 threads, 50 times each:", r.get("visits"))

with r.pipeline() as p:                                     # MULTI … EXEC
    p.set("a", 1); p.incr("name"); p.set("b", 2)
    try: p.execute()
    except redis.ResponseError as e: print("error:", str(e)[:60], "…")
print("no rollback:", r.get("a"), r.get("b"))
with r.pipeline(transaction=False) as p:
    print("before execute:", type(p.get("a")).__name__, "| after:", p.get("b").execute())
server.shutdown()`, out: `bytes or text: b'Drill' Drill None
DataError: Invalid input of type: 'bool'
DataError: Invalid input of type: 'NoneType'
DataError: Invalid input of type: 'dict'
8 threads, 50 times each: 400
error: Command # 2 (INCRBY name 1) of pipeline caused error: value  …
no rollback: 1 2
before execute: Pipeline | after: ['1', '2']
` },
  codes: [{ title: 'PYTHON', name: "structures.py", src: `import bisect, time

class Tiny:
    """The ideas of the types, without a server. The clock is a parameter."""
    def __init__(self, clock): self.clock, self.d, self.end = clock, {}, {}
    def _get(self, k, kind=None):
        if k in self.end and self.clock() >= self.end[k]: self.d.pop(k, None); self.end.pop(k)
        v = self.d.get(k)
        if v is not None and kind and not isinstance(v, kind): raise TypeError("WRONGTYPE Operation against a key holding the wrong kind of value")
        return v
    def set(self, k, v, ex=None, nx=False, keepttl=False):
        if nx and self._get(k) is not None: return None
        if not keepttl: self.end.pop(k, None)
        self.d[k] = str(v)
        if ex: self.end[k] = self.clock() + ex
        return True
    def get(self, k): return self._get(k, str)
    def incr(self, k): self.d[k] = str(int(self._get(k, str) or 0) + 1); return int(self.d[k])
    def ttl(self, k): return -2 if self._get(k) is None else round(self.end[k] - self.clock()) if k in self.end else -1
    def zincrby(self, k, n, m): z = self._get(k, dict) or {}; z[m] = z.get(m, 0) + n; self.d[k] = z; return z[m]
    def zrevrange(self, k, a, b): return sorted(self._get(k, dict) or {}, key=lambda m: (self.d[k][m], m), reverse=True)[a:b + 1]

now = [0.0]; r = Tiny(lambda: now[0])
r.set("free:north", 412, ex=60); now[0] = 20
print("after 20 s:", r.get("free:north"), "ttl", r.ttl("free:north"))
r.incr("free:north"); print("INCR keeps the expiry:", r.ttl("free:north"))
r.set("free:north", 400); print("SET deletes it:", r.ttl("free:north"))
r.set("page", "x", ex=60); now[0] = 90
print("expired:", r.get("page"), r.ttl("page"), "| NX:", r.set("page", "y", nx=True), r.set("page", "z", nx=True))
for who in "mia ben mia zoe mia ben".split(): r.zincrby("lenders", 1, who)
print("the two best:", r.zrevrange("lenders", 0, 1))
try: r.incr("lenders")
except TypeError as e: print(e)

# what the trips cost: 0.5 ms for the way, 0.002 ms for the work
for n in (1, 100, 1000): print(f"{n:5} commands  one by one {n * .502:7.1f} ms   pipeline {.5 + n * .002:5.1f} ms")

def slot(key):                                                # which part of the cluster?
    a = key.find("{"); b = key.find("}", a + 1)
    if a >= 0 and b > a + 1: key = key[a + 1:b]
    crc = 0
    for byte in key.encode():
        crc ^= byte << 8
        for _ in range(8): crc = (crc << 1 ^ 0x1021 if crc & 0x8000 else crc << 1) & 0xFFFF
    return crc % 16384
for k in ("tool:7:free", "tool:7:queue", "{tool:7}:free", "{tool:7}:queue"): print(f"{k:16} slot {slot(k)}")`, out: `after 20 s: 412 ttl 40
INCR keeps the expiry: 40
SET deletes it: -1
expired: None -2 | NX: True None
the two best: ['mia', 'ben']
WRONGTYPE Operation against a key holding the wrong kind of value
    1 commands  one by one     0.5 ms   pipeline   0.5 ms
  100 commands  one by one    50.2 ms   pipeline   0.7 ms
 1000 commands  one by one   502.0 ms   pipeline   2.5 ms
tool:7:free      slot 3260
tool:7:queue     slot 12383
{tool:7}:free    slot 12484
{tool:7}:queue   slot 12484
` }, { title: 'PYTHON', name: "real_redis.py", norun: true, src: `# redis-py 8, a real server (not run here)
import redis, redis.asyncio as aredis

r = redis.Redis.from_url("redis://cache:6379", decode_responses=True, socket_timeout=1, socket_connect_timeout=1)
r.ping()                                                      # a wrong address is noticed here

r.hset("tool:7", mapping={"name": "Drill", "lent": 0}); r.hincrby("tool:7", "lent", 1)
r.zincrby("lenders", 1, "mia"); best = r.zrevrange("lenders", 0, 9, withscores=True)
r.pfadd("visitors:2026-12-26", "ip1", "ip2"); r.pfcount("visitors:2026-12-26")

take = r.register_script("""
local free = tonumber(redis.call('GET', KEYS[1]) or '0')
if free < 1 then return 0 end
redis.call('DECR', KEYS[1])
redis.call('SADD', KEYS[2], ARGV[1])
return 1
""")
ok = take(keys=["{tool:7}:free", "{tool:7}:holders"], args=["mia"]) == 1

def take_with_watch(tool, who):                               # the same, optimistic
    with r.pipeline() as p:
        while True:
            try:
                p.watch(f"{{tool:{tool}}}:free")
                if int(p.get(f"{{tool:{tool}}}:free") or 0) < 1: return False
                p.multi()
                p.decr(f"{{tool:{tool}}}:free"); p.sadd(f"{{tool:{tool}}}:holders", who)
                p.execute(); return True
            except redis.WatchError: continue                 # somebody was quicker: once more

async def start_page(districts):
    async with aredis.Redis.from_url("redis://cache:6379", decode_responses=True) as c:
        async with c.pipeline(transaction=False) as p:
            for d in districts: p.get(f"free:{d}")
            return dict(zip(districts, await p.execute()))` }],
  quiz: [["1,000 single `get` calls take half a second. What is the main reason?",["Redis calculates slowly","1,000 trips through the network","The keys are too long"],1,"A pipeline makes one trip out of it."],["The second of three commands in MULTI/EXEC fails. What about the others?",["They are rolled back","They are carried out all the same","Only the first one counts"],1,"Redis has no rollback."],["Which type is right for “the ten best lenders”?",["Sorted set","List","String with JSON"],0,"It is always sorted by the number."]],
  cheat: ["One thread: each command is atomic, a slow one blocks all. `scan_iter` instead of `KEYS *`, `UNLINK` instead of `DEL` for huge keys.","Types: string/INCR · hash (fields) · list (queue) · set (in it?) · sorted set (ranking, time) · stream (log).","`decode_responses=True` for text. No None, bool, dict. Numbers come back as text.","Trips: `mget`, `pipeline(transaction=False)`, portions of 500–1,000.","`pipeline()` = MULTI/EXEC: nobody in between, no rollback. Decisions: `WATCH` or Lua (`register_script`).","`set(k, v, ex=60)`; SET without `ex` deletes the expiry. `ttl`: -1 for ever, -2 not there.","Cache: `allkeys-lru`. Queues, locks, sessions: `noeviction`, so a second instance. AOF: at most about 1 s lost.","One client per process, `socket_timeout=1`, `redis.asyncio` for async. In a cluster `{tool:7}:free`."],
}),
/* == end redis-python == */
/* == redis-locks-limits == */
'redis-locks-limits': lesson({
  min: 33,
  learn: ["Take and release a lock correctly: SET NX EX, a token, compare before deleting","Say why a lock with an expiry is never completely safe, and use a fencing token","Decide when the database is the better lock","Limit requests: fixed window, sliding window, token bucket","Hand out work with a stream and a consumer group","Deal with messages that are stuck, repeated or poisonous"],
  met: ["Input", "Operation", "Result"],
  boxes: [["proc","The process","cpu","may pause at any time"],["lock","The lock","lock","holds only for a while"],["lim","The limit","gauge","so many per minute"],["str","The stream","layers","work for many"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Twice the same mail", h: "Why did 40,000 members get two mails?", 
      p: ["Every evening at six a job sends the reminders. It runs on three servers, so that it still runs if one of them fails, and each checks first: “has anybody begun already?” `if not r.get(\"job\"): r.set(\"job\", 1)`. Two servers ask in the same millisecond, both see nothing, both write, and both begin. 40,000 members get two mails, and on the next evening one server crashes in the middle, the mark remains, and nobody gets any at all.",
          "These two mistakes are the whole subject. Between looking and writing somebody else fits in, so it has to be **one** command. And whoever holds something may die, so it has to end **by itself**. Redis offers the building blocks: one command that writes only if there is nothing, an expiry, and scripts that decide atomically. With them you build locks, limits, and queues, and each time the question remains what happens if a process pauses at the worst possible moment."],
      c: ["warn","Looking first and writing afterwards are two steps. And without an expiry a dead process holds the lock for ever."], on: ["proc"], o: {"mem":{"l":"Twice the same mail","c":["GET job → nothing (server 1)","GET job → nothing (server 2)","both send 40,000 mails"],"hl":[2]}},
      f: [["proc","mem","good","GET job → nothing (server 2)"]], note: "r.set(\"job:2026-12-26\", me, nx=True, ex=600)", m: ["GET job → nothing (server 1)","GET job → nothing (server 2)","both send 40,000 mails"] },
    { tag: "CONCEPT", n: "A correct lock", h: "What are the three parts of a lock?", 
      p: ["`ok = r.set(\"lock:job\", token, nx=True, ex=30)`. **NX**: only if the key does not exist, so exactly one succeeds. **EX**: after 30 seconds it disappears, even if the holder has died. Both in one command, for with `SETNX` and then `EXPIRE` a crash in between leaves a lock for ever. And the **token**: a random text, new for each attempt, that says who is the holder. Without it nobody can tell whose lock it is.",
          "You need the token when releasing. If you simply call `delete`, the following may happen: your work took 35 seconds, the lock ended after 30, Ben has it now, and you delete **his**. So compare first, and only then delete, both in one step: a small Lua script, or since Redis 8.4 `DELEX lock:job IFEQ token`. In `redis-py` all of this is built in: `with r.lock(\"lock:job\", timeout=30, blocking_timeout=5):`. Read the source once; it does precisely these things."],
      c: ["key","NX: only one. EX: ends by itself. Token: only the owner releases, compared and deleted in one step."], on: ["lock"], o: {"mem":{"l":"A correct lock","c":["my lock ended at 30 s, Ben has it","delete without comparing","Ben’s lock is gone, a third one gets in"],"hl":[2]}},
      f: [["lock","mem","good","delete without comparing"]], note: "if redis.call(\"GET\", KEYS[1]) == ARGV[1] then return redis.call(\"DEL\", KEYS[1]) end", m: ["my lock ended at 30 s, Ben has it","delete without comparing","Ben’s lock is gone, a third one gets in"] },
    { tag: "PROBLEM", n: "The pause", h: "Why can two still be inside?", 
      p: ["A process can stand still at any time without noticing: the computer is overloaded, the virtual machine is moved, the network hangs. It takes the lock for 30 seconds, pauses for 40, and goes on as if nothing had happened. Meanwhile Ben has got the lock quite correctly. Now **both** are working. Checking the time before each step does not help, because the pause can come directly after the check. No lock with an expiry can prevent that, no matter how cleverly it is built.",
          "What helps is asking the place where it is **written**. With each lock you also get a number that only grows, `INCR lock:job:n`, the **fencing token**. It is sent along with every write, and the storage refuses a number smaller than the largest it has seen: `UPDATE … SET …, fence = 34 WHERE id = 7 AND fence < 34`. The one who wakes up late has 33 and changes nothing. If the target cannot check that, the work must be harmless when done twice."],
      c: ["warn","After a pause two believe they hold the lock. Only the place where it is written can refuse the late one."], bad: ["proc"], o: {"mem":{"l":"The pause","c":["Mia: fence 33, pauses 40 s","Ben: fence 34, writes","Mia writes with 33: refused"],"hl":[2]}},
      f: [["proc","mem","bad","Ben: fence 34, writes"]], note: "UPDATE report SET body = %s, fence = %s WHERE id = 7 AND fence < %s", m: ["Mia: fence 33, pauses 40 s","Ben: fence 34, writes","Mia writes with 33: refused"] },
    { tag: "CONCEPT", n: "Which lock", h: "Do you need a lock in Redis at all?", 
      p: ["Ask what the lock is for. For **efficiency**: twice would be a waste, but not wrong, such as calculating a cache. Then a simple lock in one Redis is right, and if it fails once a year, nobody notices. For **correctness**: twice would be wrong, such as money or the last ladder. Then the rule belongs where the data lie: a unique constraint, a conditional `UPDATE`, `SELECT … FOR UPDATE`, or in PostgreSQL an *advisory lock*, which ends by itself with the connection.",
          "And **Redlock**? It takes the lock on a majority of five independent Redis servers, so that the failure of one does no harm. It does not solve the pause, and there has been a famous argument about it between Martin Kleppmann and the author of Redis. For efficiency it is too much, for correctness too little without a fencing token. In a normal Redis with a replica you should know: if the main server dies just after your `SET`, the new one may not know your lock."],
      c: ["key","Lock for efficiency: Redis, simple. For correctness: constraint, conditional UPDATE, FOR UPDATE in the database."], on: ["lock"], o: {"mem":{"l":"Which lock","c":["last ladder, two members","UPDATE … WHERE free > 0","the database decides, without any lock"],"hl":[2]}},
      f: [["lock","mem","good","UPDATE … WHERE free > 0"]], note: "SELECT pg_try_advisory_xact_lock(42)", m: ["last ladder, two members","UPDATE … WHERE free > 0","the database decides, without any lock"] },
    { tag: "CONCEPT", n: "Renewing", h: "What if the work takes longer than the lock?", 
      p: ["If you choose the time short, the lock ends in the middle of the work. If you choose it long, everybody waits for ages after a crash. The way out is a **watchdog**: take 30 seconds, and a second thread renews to 30 again every 10 seconds, as long as the work goes on, `lock.extend(30, replace_ttl=True)`. If the process dies, the renewing ends too. If the renewing fails because the token no longer fits, the work must stop.",
          "When waiting for a lock do not ask in a tight loop: pause a little between the attempts, longer each time and with some chance in it, and give up after a limit. Often it is better not to wait at all: with `blocking=False` the second one sees “somebody is at it already” and goes home. That is right for the evening job. By the way: a name with the date, `job:2026-12-26`, which is **not** deleted at the end, also prevents a second start after the first one has finished."],
      c: ["key","Short time plus renewing by a watchdog. If renewing fails, stop. And often: do not wait but leave."], on: ["lock"], o: {"mem":{"l":"Renewing","c":["work 2 min, lock 30 s","every 10 s extend to 30","crash: free after 30 s at most"],"hl":[2]}},
      f: [["lock","mem","good","every 10 s extend to 30"]], note: "with r.lock(\"job\", timeout=30, blocking=False) as lock: …", m: ["work 2 min, lock 30 s","every 10 s extend to 30","crash: free after 30 s at most"] },
    { tag: "CONCEPT", n: "Limits", h: "How do you count “five per minute”?", 
      p: ["Simple: a counter per minute. `INCR limit:mia:28304521`, and at the first one an expiry of 60 seconds; above five you refuse. This **fixed window** needs one number and one trip. Its weakness is at the border: five requests at 10:00:59 and five more at 10:01:00, that is ten in one second, all allowed. For protection against abuse this is usually good enough, and the simplicity is worth a lot.",
          "Exact is the **sliding log**: a sorted set per member, with the time as the number. Delete everything older than 60 seconds (`ZREMRANGEBYSCORE`), count (`ZCARD`), and if there are fewer than five, add. All in one script, otherwise two slip through together. It costs memory, one entry per request. In between lies the **sliding counter**: count of this minute plus a share of the last one. If 15 seconds have passed, 75 % of the previous minute still counts. Two numbers, and nearly exact."],
      c: ["key","Fixed window: one number, up to double at the border. Log: exact, much memory. Counter with a share: a good middle."], on: ["lim"], o: {"mem":{"l":"Limits","c":["5 at 10:00:59 + 5 at 10:01:00","fixed window: all allowed","10 within one second"],"hl":[2]}},
      f: [["lim","mem","good","fixed window: all allowed"]], note: "estimate = previous * (1 - elapsed / 60) + current", m: ["5 at 10:00:59 + 5 at 10:01:00","fixed window: all allowed","10 within one second"] },
    { tag: "CONCEPT", n: "Token bucket", h: "What if somebody may be quick for a moment?", 
      p: ["A phone app opens and needs eight things at once, then nothing for a minute. “Five per minute” hits it, although it is harmless. The **token bucket** fits better: a bucket holds up to 10 tokens, and one drops in every 12 seconds. Each request takes one out; if it is empty, you refuse. So short peaks are allowed, and on average it stays at five per minute. You store only two numbers: tokens and the time of the last change. The refilling is calculated when somebody comes.",
          "In Redis this is a script with a hash, and the time should come from Redis itself (`TIME`), because the clocks of your servers differ. Refuse with **429** and `Retry-After: 12`, so that good clients know when to come back. What if Redis is down? For a limit against overload let the requests through (*fail open*), for the login page rather not. And decide by whom you count: by account, by API key, or by address, where a whole school may stand behind one address."],
      c: ["key","A bucket allows peaks and keeps the average. Two numbers, calculated on demand. Refuse with 429 and Retry-After."], on: ["lim"], o: {"mem":{"l":"Token bucket","c":["bucket 10, one per 12 s","8 at once: allowed","then 5 per minute on average"],"hl":[2]}},
      f: [["lim","mem","good","8 at once: allowed"]], note: "tokens = min(10, tokens + (now - last) / 12)", m: ["bucket 10, one per 12 s","8 at once: allowed","then 5 per minute on average"] },
    { tag: "CONCEPT", n: "Streams", h: "How do you hand out work to several workers?", 
      p: ["With `LPUSH` and `BRPOP` a list is a quick queue, but whatever a worker has taken out is gone if it crashes. A **stream** is a log: `XADD mails * loan 4` appends an entry with a number such as `1798279260123-0`, and it stays. A **consumer group** divides the entries among its members: `XREADGROUP GROUP senders worker-1 COUNT 10 BLOCK 5000 STREAMS mails >`. The `>` means “those that nobody in my group has got yet”. After the work follows `XACK`.",
          "Until then the entry stands in the list of the unfinished, the **PEL**, with the name of the worker, the time, and the number of deliveries. Another group, for the statistics for example, reads the same stream completely once more, on its own. That is the difference from a list. Entries do **not** disappear on `XACK`, so limit the length: `XADD mails MAXLEN ~ 100000 …`. The `~` allows Redis to cut in whole blocks, which is much quicker."],
      c: ["key","XADD appends, XREADGROUP distributes, XACK confirms. Unconfirmed entries stay visible. Limit the length."], on: ["str"], o: {"mem":{"l":"Streams","c":["worker-1 gets 3 entries and dies","not confirmed: in the PEL","another worker can take them over"],"hl":[2]}},
      f: [["str","mem","good","not confirmed: in the PEL"]], note: "r.xreadgroup(\"senders\", \"worker-1\", {\"mails\": \">\"}, count=10, block=5000)", m: ["worker-1 gets 3 entries and dies","not confirmed: in the PEL","another worker can take them over"] },
    { tag: "PROBLEM", n: "Stuck", h: "Who finishes what a dead worker has begun?", 
      p: ["Worker 1 has taken three entries and dies. In the PEL they wait for ever, since `>` returns only new ones. So each worker looks from time to time for old ones: `XAUTOCLAIM mails senders worker-2 60000` takes over what has been lying for more than 60 seconds. Since Redis 8.4 `XREADGROUP` can do both in one command, with `CLAIM 60000`. Choose the time clearly longer than the longest work, otherwise you take entries away from a living colleague.",
          "From this follows the well-known rule: each entry comes **at least once**, so perhaps twice. The mail must carry a mark that prevents the second one: `SET sent:4 1 NX EX 86400`, or better a row in the database. And there is the **poison**: an entry that crashes every worker. Look at the number of deliveries (`XPENDING`), and after five attempts put it into a second stream, `mails:dead`, with the reason, confirm it, and raise an alarm. Otherwise it goes round for ever."],
      c: ["warn","At least once means: sometimes twice. And after five failures an entry goes into the dead stream."], bad: ["str"], o: {"mem":{"l":"Stuck","c":["entry 4, delivered 5 times, 5 crashes","XADD mails:dead + XACK","the others move on, an alarm for you"],"hl":[2]}},
      f: [["str","mem","bad","XADD mails:dead + XACK"]], note: "r.xautoclaim(\"mails\", \"senders\", \"worker-2\", min_idle_time=60_000)", m: ["entry 4, delivered 5 times, 5 crashes","XADD mails:dead + XACK","the others move on, an alarm for you"] },
    { tag: "SOLUTION", n: "Later", h: "How do you say “do that in two hours”?", 
      p: ["A stream knows only “now”. For “at six” or “try again in ten minutes” take a **sorted set** with the time as the number: `ZADD later 1798308000 remind:4`. A small loop asks every second for everything that is due, `ZRANGEBYSCORE later 0 now LIMIT 0 100`, and moves it into the stream. As several servers run this loop, the taking must be atomic: `ZREM later remind:4` returns 1 for exactly one of them, and only this one goes on.",
          "Here too a crash may come at the wrong moment, between `ZREM` and `XADD`: the reminder is lost. So do both in one script; sorted set and stream then need the same part in curly brackets if you have a cluster. An appointment is moved by a new `ZADD` with the same name, and cancelled by `ZREM`, which is much easier than searching in a queue. Attempts after an error go the same way: the pause doubles, 1, 2, 4 minutes, with a little chance in it."],
      c: ["key","Sorted set with the time as the number. Taking out and putting into the stream is one atomic step."], on: ["str"], o: {"mem":{"l":"Later","c":["ZREM on three servers","returns 1, 0, 0","only the first one hands it on"],"hl":[2]}},
      f: [["str","mem","good","returns 1, 0, 0"]], note: "for job in r.zrangebyscore(\"later\", 0, time.time(), start=0, num=100): …", m: ["ZREM on three servers","returns 1, 0, 0","only the first one hands it on"] },
    { tag: "CASE", n: "The right tool", h: "Pub/Sub, list, stream, or something else?", 
      p: ["**Pub/Sub** is a loudspeaker: whoever is listening hears it, and nobody else ever does. Good for “the list has changed, please reload” to all the open pages, wrong for work. A **list** is enough for short jobs that may be lost, or with `LMOVE` into a second list as a small insurance. A **stream** if several must share the work, if it has to be confirmed, or if several groups read. A **sorted set** with the time as the number for “do this at six”.",
          "**Celery**, RQ, or `arq` build on this and bring repetitions, schedules, and monitoring; do not write that again. **Kafka** or RabbitMQ when there are many services, days of history, or hundreds of thousands per second. And if the job and the data have to fit together, as with “loan stored *and* mail planned”, a table in PostgreSQL with `FOR UPDATE SKIP LOCKED` is often the simplest solution, because both lie in one transaction, and Redis cannot offer you that."],
      c: ["key","Pub/Sub for listeners, streams for shared work, sorted sets for “later”, and a table if it belongs to the transaction."], on: ["str"], o: {"mem":{"l":"The right tool","c":["INSERT loan · XADD mail","crash in between","loan without a mail: better both in one table transaction"],"hl":[2]}},
      f: [["str","mem","good","crash in between"]], note: "SELECT … FOR UPDATE SKIP LOCKED LIMIT 1", m: ["INSERT loan · XADD mail","crash in between","loan without a mail: better both in one table transaction"] },
    { tag: "INTERVIEW", n: "Three questions", h: "What will you be asked about locks and limits?", 
      p: ["“Write a lock with Redis on the board.” Three parts, then the release with the comparison, and then without being asked the sentence that counts: “It ends after 30 seconds, and if my process pauses longer, two are inside. So I use it to save work, and for correctness I take a condition in the database or a fencing token.” Whoever says that has understood more than whoever knows Redlock by heart.",
          "“How would you limit an API to 100 per minute, with ten servers?” The counter must be shared, so in Redis; reading and counting in one script; token bucket if peaks are fine; 429 with `Retry-After`; and a decision about what happens without Redis. “Exactly once, can streams do that?” No system can promise the delivery exactly once over a network. At least once plus a receiver that recognises repetitions has the same effect, and this is what you build."],
      c: ["key","Say what the lock cannot do. Shared counter, atomic. At least once + recognising repetitions = once in effect."], on: ["lock"], o: {"mem":{"l":"Three questions","c":["“exactly once?”","delivered twice, seen in the table","the effect happens once"],"hl":[2]}},
      f: [["lock","mem","good","delivered twice, seen in the table"]], note: "INSERT INTO sent (key) VALUES ('remind-4') ON CONFLICT DO NOTHING", m: ["“exactly once?”","delivered twice, seen in the table","the effect happens once"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["Look and write in one command. A lock has NX, an expiry, and a token, and only the owner releases it. Because processes pause, no such lock is quite safe: use it to save work, and for correctness take a condition in the database or a fencing token. Limits need a shared counter and one atomic step. Streams hand out work, unconfirmed entries are taken over, repetitions are recognised, and poison is put aside.",
          "The evening job now has a name with the date and starts once. The mails run through a stream, four workers share them, and one entry with a broken address lay in the dead stream in the morning, with Ben’s name beside it. Meanwhile the city wants something new: each district describes its tools with its own fields, for drills the power, for tents the number of persons, for books the author. A table with 200 mostly empty columns? Or a database for documents? The next lesson is about MongoDB."],
      c: ["key","One step, an end, an owner. The database decides what must be right. At least once, and recognise repetitions."], on: ["proc"], o: {"mem":{"l":"The rules","c":["three servers, 18:00","SET job:2026-12-26 NX","one works, two go home"],"hl":[2]}},
      f: [["proc","mem","good","SET job:2026-12-26 NX"]], note: "lock → work → compare and delete", m: ["three servers, 18:00","SET job:2026-12-26 NX","one works, two go home"] },
  ],
  code: { title: 'PYTHON', name: "lock_and_fence.py", src: `import itertools, secrets

class Redis:                                                       # only what a lock needs, with a clock you can turn
    def __init__(self): self.now, self.d = 0.0, {}
    def _live(self, k):
        if k in self.d and self.now >= self.d[k][1]: del self.d[k]
        return self.d.get(k)
    def set_nx_ex(self, k, v, ex):
        if self._live(k): return False
        self.d[k] = (v, self.now + ex); return True
    def delete(self, k): self.d.pop(k, None)
    def delete_if(self, k, v):                                     # the Lua script, or DELEX … IFEQ
        if (e := self._live(k)) and e[0] == v: del self.d[k]; return True
        return False
    def extend_if(self, k, v, ex):
        if (e := self._live(k)) and e[0] == v: self.d[k] = (v, self.now + ex); return True
        return False
    def owner(self, k): e = self._live(k); return e and e[0]

r = Redis()
print("three servers at 18:00:", [r.set_nx_ex("job:2026-12-26", s, 600) for s in ("server 1", "server 2", "server 3")])

print("\\nreleasing carelessly:")
r.set_nx_ex("lock", "mia", 30); r.now += 35                        # Mia needs 35 seconds, her lock has ended
r.set_nx_ex("lock", "ben", 30); r.delete("lock")                   # Mia deletes – but it is Ben’s
print("  Zoe gets in while Ben is working:", r.set_nx_ex("lock", "zoe", 30)); r.delete("lock")
r.set_nx_ex("lock", "mia", 30); r.now += 35; r.set_nx_ex("lock", "ben", 30)
print("  with a comparison:", r.delete_if("lock", "mia"), "| owner is still", r.owner("lock")); r.delete("lock")

print("\\nthe pause, and the fencing token:")
numbers = itertools.count(33)
report = {"body": "", "fence": 0}
def write(body, fence):                                            # UPDATE … WHERE fence < :fence
    if fence <= report["fence"]: return f"refused ({fence} is not newer than {report['fence']})"
    report.update(body=body, fence=fence); return f"written with {fence}"
r.set_nx_ex("lock", "mia", 30); mia = next(numbers)
r.now += 40                                                        # Mia’s process pauses and does not notice
r.set_nx_ex("lock", "ben", 30); ben = next(numbers)
print("  Ben:", write("new", ben)); print("  Mia:", write("old", mia)); print("  report:", report)

r.delete("lock"); token = secrets.token_hex(4); r.set_nx_ex("lock", token, 30); start = r.now
while r.now - start < 120: r.now += 10; alive = r.extend_if("lock", token, 30)
print("\\nafter 2 minutes with a watchdog:", alive); r.now += 30
print("30 s after a crash it is free:", r.set_nx_ex("lock", "zoe", 30))`, out: `three servers at 18:00: [True, False, False]

releasing carelessly:
  Zoe gets in while Ben is working: True
  with a comparison: False | owner is still ben

the pause, and the fencing token:
  Ben: written with 34
  Mia: refused (33 is not newer than 34)
  report: {'body': 'new', 'fence': 34}

after 2 minutes with a watchdog: True
30 s after a crash it is free: True
` },
  codes: [{ title: 'PYTHON', name: "limits_and_stream.py", src: `from collections import deque

def fixed(limit=5, window=60, c={}):
    c = {}
    def allow(t): k = int(t // window); c[k] = c.get(k, 0) + 1; return c[k] <= limit
    return allow
def log(limit=5, window=60):
    seen = deque()                                                 # the sorted set: ZREMRANGEBYSCORE, ZCARD, ZADD
    def allow(t):
        while seen and seen[0] <= t - window: seen.popleft()
        if len(seen) >= limit: return False
        seen.append(t); return True
    return allow
def counter(limit=5, window=60):
    c = {}
    def allow(t):
        k, share = int(t // window), 1 - t % window / window
        if c.get(k - 1, 0) * share + c.get(k, 0) + 1 > limit: return False
        c[k] = c.get(k, 0) + 1; return True
    return allow
def bucket(size=5, every=12):
    state = [float(size), 0.0]
    def allow(t):
        state[0] = min(size, state[0] + (t - state[1]) / every); state[1] = t
        if state[0] < 1: return False
        state[0] -= 1; return True
    return allow

border = [59] * 5 + [60] * 5                                       # five just before the minute, five just after
steady = list(range(0, 600, 10))                                   # one every 10 seconds, that is 6 per minute
for make in (fixed, log, counter, bucket):
    a, b = make(), make()
    print(f"{make.__name__:8} at the border: {sum(map(a, border)):2} of 10   steady: {sum(map(b, steady))} of 60")

class Group:                                                       # a stream with one consumer group
    def __init__(self): self.entries, self.next, self.pel, self.dead = [], 0, {}, []
    def add(self, data): self.entries.append(data)
    def read(self, who, now, count=2, idle=60, most=3):
        for i, (owner, t, n) in list(self.pel.items()):            # first what has been lying around for too long
            if now - t >= idle:
                if n >= most: self.dead.append(self.entries[i]); del self.pel[i]; continue
                self.pel[i] = (who, now, n + 1); return [(i, self.entries[i])]
        new = range(self.next, min(self.next + count, len(self.entries))); self.next += len(new)
        for i in new: self.pel[i] = (who, now, 1)
        return [(i, self.entries[i]) for i in new]
    def ack(self, i): return self.pel.pop(i, None) is not None

g, sent, mails = Group(), set(), []
for x in ("loan 1", "poison", "loan 3", "loan 4"): g.add(x)
first = g.read("worker-1", 0); print("\\nworker-1 takes", first, "sends the first mail and dies before the XACK")
mails.append(first[0][1]); sent.add(first[0][1])
for now in range(10, 400, 10):
    for i, data in g.read("worker-2", now):
        if data == "poison": continue                              # crashes each time, no XACK
        if data not in sent: sent.add(data); mails.append(data)    # recognise the repetition
        g.ack(i)
print("mails:", mails, "| dead:", g.dead, "| open:", g.pel)`, out: `fixed    at the border: 10 of 10   steady: 50 of 60
log      at the border:  5 of 10   steady: 50 of 60
counter  at the border:  5 of 10   steady: 41 of 60
bucket   at the border:  5 of 10   steady: 54 of 60

worker-1 takes [(0, 'loan 1'), (1, 'poison')] sends the first mail and dies before the XACK
mails: ['loan 1', 'loan 3', 'loan 4'] | dead: ['poison'] | open: {}
` }, { title: 'PYTHON', name: "with_redis.py", norun: true, src: `# redis-py 8 and a real server (not run here)
import redis
r = redis.Redis.from_url(url, decode_responses=True)

try:
    with r.lock("lock:report", timeout=30, blocking_timeout=5) as lock:      # token and Lua inside
        fence = r.incr("lock:report:n")
        for part in parts: work(part, fence); lock.extend(30, replace_ttl=True)   # LockNotOwnedError: stop at once
except redis.exceptions.LockError: log.info("somebody else is at it, or the lock was lost")

BUCKET = r.register_script("""
local t = redis.call('TIME'); local now = t[1] + t[2] / 1000000
local size, every = tonumber(ARGV[1]), tonumber(ARGV[2])
local b = redis.call('HMGET', KEYS[1], 'n', 't')
local n = math.min(size, (tonumber(b[1]) or size) + (now - (tonumber(b[2]) or now)) / every)
local ok = n >= 1; if ok then n = n - 1 end
redis.call('HSET', KEYS[1], 'n', tostring(n), 't', tostring(now))
redis.call('EXPIRE', KEYS[1], math.ceil(size * every))
return {ok and 1 or 0, tostring((1 - n) * every)}
""")
ok, wait = BUCKET(keys=[f"limit:{member}"], args=[10, 12])          # not ok: 429, Retry-After: ceil(wait)

try: r.xgroup_create("mails", "senders", id="0", mkstream=True)
except redis.ResponseError as e:
    if "BUSYGROUP" not in str(e): raise                             # the group exists already
r.xadd("mails", {"loan": 4}, maxlen=100_000, approximate=True)

while running:
    _, stuck, _ = r.xautoclaim("mails", "senders", me, min_idle_time=60_000, count=10)
    fresh = r.xreadgroup("senders", me, {"mails": ">"}, count=10, block=5000)
    for id, data in stuck + [e for _, es in fresh for e in es]:
        if r.xpending_range("mails", "senders", id, id, 1)[0]["times_delivered"] > 5:
            r.xadd("mails:dead", data | {"from": id})
        else: send_once(f"remind-{data['loan']}", data)             # INSERT … ON CONFLICT DO NOTHING
        r.xack("mails", "senders", id)` }],
  quiz: [["Why does a lock need a random token?",["So that it is encrypted","So that only the owner releases it","So that it never ends"],1,"Otherwise you might delete the lock of somebody else after yours has expired."],["A process pauses longer than its lock lasts. What protects the data?",["A longer token","A fencing token that the storage checks","A second Redis"],1,"Only the place where it is written can refuse the late one."],["A worker dies before XACK. What about its entry?",["It is lost","It is delivered again after being claimed","It is deleted by Redis"],1,"It stays in the list of unfinished entries, so it can come twice."]],
  cheat: ["Lock: `r.set(key, token, nx=True, ex=30)`. Release: compare and delete in one step (Lua, `DELEX … IFEQ`), or `r.lock(…)`.","Long work: watchdog with `extend`. If that fails: stop. Often `blocking=False` is right.","Pause longer than the lock → two inside. For correctness: fencing token, constraint, `UPDATE … WHERE`, `FOR UPDATE`.","Limits: fixed window (double at the border) · sliding log (exact, memory) · sliding counter · token bucket (peaks).","Refuse: 429 + `Retry-After`. Read and count in one script. Decide: without Redis let through or refuse?","Stream: `XADD … MAXLEN ~`, `XREADGROUP … >`, `XACK`, stuck: `XAUTOCLAIM`, poison after 5 → dead stream.","At least once → recognise repetitions (`ON CONFLICT DO NOTHING`).","Pub/Sub: only for listeners. Job belongs to the transaction: table with `SKIP LOCKED`."],
}),
/* == end redis-locks-limits == */
/* == mongodb-python == */
'mongodb-python': lesson({
  min: 34,
  learn: ["Say what a document is, and when documents fit better than tables","Decide between embedding and referring","Read and change with PyMongo: filters, projections, update operators","Make changes atomic, with one document, a condition, or a transaction","Build indexes by the ESR rule and read `explain`","Write aggregation pipelines","Use the async client and models with Beanie or Pydantic"],
  met: ["Input", "Operation", "Result"],
  boxes: [["doc","The document","file","a dict with everything in it"],["col","The collection","layers","many documents"],["py","PyMongo","code","dicts in, dicts out"],["idx","The index","list","find without searching"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "200 empty columns", h: "How do you store a drill, a tent, and a book together?", 
      p: ["The districts now describe their tools themselves. A drill has power and voltage, a tent the number of persons and a height, a book an author and pages. In one table that makes 200 columns, 190 of them empty in each row. With a table per kind there are 60 tables, and the list “all things in north” becomes a query over all of them. And next week somebody lends out telescopes.",
          "A **document database** stores each thing as it is: `{\"name\": \"Tent\", \"persons\": 4, \"photos\": [\"a.jpg\"]}`. The next document may have other fields, no migration, no empty columns. **MongoDB** is the best known. In fairness: PostgreSQL has the type `jsonb`, and a table with ten fixed columns plus one `jsonb` column solves exactly this task as well. So this lesson shows two things: how to work with MongoDB from Python, and how to recognise whether you need it at all."],
      c: ["key","A document holds what belongs together, and each may look different. PostgreSQL with `jsonb` can do that too."], on: ["doc"], o: {"mem":{"l":"200 empty columns","c":["drill: power · tent: persons · book: author","one table with 200 columns","or one collection, each with its own fields"],"hl":[2]}},
      f: [["doc","mem","good","one table with 200 columns"]], note: "{\"_id\": 7, \"kind\": \"tent\", \"name\": \"Tent\", \"persons\": 4}", m: ["drill: power · tent: persons · book: author","one table with 200 columns","or one collection, each with its own fields"] },
    { tag: "CONCEPT", n: "The document", h: "What does a document consist of?", 
      p: ["Database, **collection**, **document**: that corresponds roughly to database, table, row. A document looks like JSON, but it is stored as **BSON**, with more types: dates, whole numbers of 32 and 64 bits, `Decimal128`, bytes, and `ObjectId`. Every document has an `_id` that is unique in the collection. If you do not give one, the client creates an `ObjectId`: 12 bytes, beginning with the time, so roughly sorted by creation. A document may be 16 MB at most.",
          "In Python these are simply **dicts**. Mind the types: a `datetime` comes back in UTC, but without a time zone, unless you create the client with `tz_aware=True`; a `date` alone is not accepted at all, nor is a `Decimal` or a `set`. Microseconds are cut to milliseconds. And `\"7\"` and `7` are different values: a filter with the wrong type gives no error, but simply finds nothing. The same with `_id` as text instead of `ObjectId(text)`, the classic of the first day."],
      c: ["warn","A filter with the wrong type finds nothing and says nothing: `\"7\"` is not `7`, and a text is not an ObjectId."], on: ["doc"], o: {"mem":{"l":"The document","c":["find_one({\"_id\": \"66f…\"})","text against ObjectId","None, without an error"],"hl":[2]}},
      f: [["doc","mem","good","text against ObjectId"]], note: "tools.find_one({\"_id\": ObjectId(text)})", m: ["find_one({\"_id\": \"66f…\"})","text against ObjectId","None, without an error"] },
    { tag: "CONCEPT", n: "Embed or refer", h: "Does the loan belong inside the tool?", 
      p: ["In tables you ask “what is it?”, in documents “**what is read together?**”. Photos, fields, and the address of the shed are always shown with the tool: so **embed** them, and one read brings everything, without a join. But embed only what remains small and belongs to exactly one parent. The loans of a drill grow for years; a list that grows without limit makes the document larger and slower with each change, until it hits 16 MB.",
          "Such things get their own collection and **refer** by id: `{\"tool_id\": 7, \"member_id\": 5, …}`. Often you take a mixture: the loan contains the id of the member *and* a copy of the name, because the list shows it. If Mia changes her name, you have to update the copies, or you say deliberately that the loan keeps the name of that day. Another mixture: the last five loans embedded, the complete list outside. No database decides that for you, and changing it later is work."],
      c: ["key","Embed what is read together, stays small, and has one parent. Refer to what grows or is shared."], on: ["doc"], o: {"mem":{"l":"Embed or refer","c":["loans embedded in the drill","3 per week, for 20 years","the document grows, each change rewrites it"],"hl":[2]}},
      f: [["doc","mem","good","3 per week, for 20 years"]], note: "{\"tool_id\": 7, \"member\": {\"id\": 5, \"name\": \"Mia\"}, \"from\": …}", m: ["loans embedded in the drill","3 per week, for 20 years","the document grows, each change rewrites it"] },
    { tag: "CONCEPT", n: "PyMongo", h: "How do you connect and write?", 
      p: ["`client = MongoClient(uri)`, one per process, made at the start; it contains a pool and is safe for threads. As with Redis, creating it does not connect, a wrong address shows itself at the first command, after 30 seconds, unless you set `serverSelectionTimeoutMS`. `db = client.library; tools = db.tools`. Databases and collections come into being with the first writing, also with a **typing error**: `db.tolls.insert_one(…)` silently creates a second collection.",
          "`insert_one(doc)` returns the `inserted_id`, and it also writes `_id` into **your** dict. If you insert the same dict twice in a loop, the second one raises a `DuplicateKeyError`. For many take `insert_many(docs, ordered=False)`: then it goes on after an error and reports all of them at the end. After forking (Gunicorn with `--preload`) each process needs its own client. And user input never goes in directly as a filter: `{\"name\": request.json[\"name\"]}` may be a dict such as `{\"$ne\": null}`."],
      c: ["warn","Check that input is text. A dict as a value becomes an operator, and `{\"$ne\": null}` matches everybody."], on: ["py"], o: {"mem":{"l":"PyMongo","c":["{\"name\": {\"$ne\": null}, \"password\": {\"$ne\": null}}","sent as JSON","finds the first member"],"hl":[2]}},
      f: [["py","mem","good","sent as JSON"]], note: "tools.insert_many(docs, ordered=False)", m: ["{\"name\": {\"$ne\": null}, \"password\": {\"$ne\": null}}","sent as JSON","finds the first member"] },
    { tag: "CONCEPT", n: "Finding", h: "How do you ask?", 
      p: ["A filter is a dict: `{\"kind\": \"tent\", \"persons\": {\"$gte\": 4}}` means both. Operators begin with a dollar sign: `$gt`, `$in`, `$ne`, `$exists`, `$or`, `$regex`. Into nested things you go with a dot: `{\"shed.street\": \"Mill Lane\"}`. On a list, `{\"tags\": \"heavy\"}` means “contains heavy”. If several conditions have to hold for **the same** element, use `$elemMatch`, or else one element fulfils the first condition and another one the second.",
          "`find` returns a **cursor**, not a list: it loads in portions while you go through it, and it can be used only once. `find(filter, {\"name\": 1, \"_id\": 0}).sort(\"name\", 1).limit(20)`. The second argument is the *projection*, take only what you need. `find_one` returns a dict or `None`. A missing field counts like `null`, so `{\"persons\": None}` also finds all the drills. And `skip(100000)` goes through 100,000 documents; for pages remember the last value, as with SQL."],
      c: ["key","Filters are dicts, dots lead inside, a condition on a list means “contains”. `$elemMatch` for the same element."], on: ["col"], o: {"mem":{"l":"Finding","c":["ratings: [{by: \"mia\", stars: 1}, {by: \"ben\", stars: 5}]","by = mia and stars = 5","found without $elemMatch!"],"hl":[2]}},
      f: [["col","mem","good","by = mia and stars = 5"]], note: "tools.find({\"ratings\": {\"$elemMatch\": {\"by\": \"mia\", \"stars\": 5}}})", m: ["ratings: [{by: \"mia\", stars: 1}, {by: \"ben\", stars: 5}]","by = mia and stars = 5","found without $elemMatch!"] },
    { tag: "CONCEPT", n: "Changing", h: "Why not load, change, and save?", 
      p: ["`doc = find_one(…); doc[\"free\"] -= 1; replace_one({\"_id\": 7}, doc)`: between the two somebody else may change something, and it is lost. So send the **change** instead of the result: `update_one({\"_id\": 7}, {\"$inc\": {\"free\": -1}})`. There are `$set`, `$unset`, `$inc`, `$push`, `$addToSet` (only if not yet present), `$pull`, and `$push` with `$slice: -5` for “the last five”. A dict without a `$` is refused by `update_one`, which has saved many a document from being overwritten completely.",
          "The result says what happened: `matched_count` and `modified_count`. If a filter found nothing, that is no error, so look at it. `upsert=True` creates the document if there is none, but two at the same time can create two, unless a **unique index** prevents it. `find_one_and_update(…, return_document=ReturnDocument.AFTER)` changes and returns in one step, good for numbers and for “give me the next job”. Many changes go in one trip with `bulk_write([UpdateOne(…), …])`."],
      c: ["key","Send the change ($inc, $push), not the finished document. Look at `matched_count`."], on: ["py"], o: {"mem":{"l":"Changing","c":["Mia and Ben load free = 2","both write 1","two lent, but only one counted"],"hl":[2]}},
      f: [["py","mem","good","both write 1"]], note: "tools.update_one({\"_id\": 7}, {\"$inc\": {\"free\": -1}})", m: ["Mia and Ben load free = 2","both write 1","two lent, but only one counted"] },
    { tag: "SOLUTION", n: "Atomic", h: "How do you lend the last tent safely?", 
      p: ["A change to **one** document is atomic, however many fields and lists it touches. Together with a condition in the filter that is a complete lock: `update_one({\"_id\": 7, \"free\": {\"$gt\": 0}}, {\"$inc\": {\"free\": -1}, \"$push\": {\"holders\": 5}})`. If `modified_count` is 0, nothing was free. That is the reason why good documents contain what changes together: then you hardly ever need a transaction.",
          "For several documents there are **transactions**, on a replica set: `with client.start_session() as s: s.with_transaction(lambda s: …)`. Every command in it needs `session=s`; if you forget it, the command runs outside, without any warning. `with_transaction` repeats on short conflicts, so the function must be harmless when run twice. Then the question of when a write counts: `w=\"majority\"` is the default, most servers have it, and it survives the failure of the main one. Reading from a secondary may return something old."],
      c: ["key","One document = atomic. Condition in the filter plus `$inc` replaces the lock. Transactions: pass `session=` everywhere."], on: ["col"], o: {"mem":{"l":"Atomic","c":["filter: _id 7 and free > 0","Mia: modified 1, Ben: modified 0","nobody gets a tent that is not there"],"hl":[2]}},
      f: [["col","mem","good","Mia: modified 1, Ben: modified 0"]], note: "ok = tools.update_one({\"_id\": 7, \"free\": {\"$gt\": 0}}, change).modified_count == 1", m: ["filter: _id 7 and free > 0","Mia: modified 1, Ben: modified 0","nobody gets a tent that is not there"] },
    { tag: "CONCEPT", n: "Indexes", h: "Why does the query need 800 ms?", 
      p: ["Without an index MongoDB goes through all the documents, `COLLSCAN`. `tools.create_index([(\"district\", 1), (\"name\", 1)])` builds a sorted tree as in SQL, and the rule of the left side holds: it helps for `district`, and for `district` plus `name`, not for `name` alone. For the order remember **ESR**: first the fields with *equality*, then the *sorting*, then the *range*. For “north, up to 20 euros, sorted by name” this means `district, name, price`.",
          "`find(…).explain()` shows it: `IXSCAN` or `COLLSCAN`, and `totalDocsExamined` against `nReturned`. If 40,000 are examined for 20 results, something is missing. A list in an indexed field gives one entry **per element** (*multikey*). Special kinds: `unique=True`; *partial* only for some documents; **TTL**, `expireAfterSeconds=3600`, deletes documents by a date field, checked about once a minute; and text and vector search. Each index costs memory and time for writing, so ten are too many."],
      c: ["key","ESR: equality, sort, range. `explain()`: IXSCAN, and examined ≈ returned."], on: ["idx"], o: {"mem":{"l":"Indexes","c":["district = north, price < 20, sorted by name","index district, name, price","60 examined instead of 40,000"],"hl":[2]}},
      f: [["idx","mem","good","index district, name, price"]], note: "tools.create_index([(\"district\", 1), (\"name\", 1), (\"price\", 1)])", m: ["district = north, price < 20, sorted by name","index district, name, price","60 examined instead of 40,000"] },
    { tag: "CONCEPT", n: "Aggregation", h: "How do you calculate over many documents?", 
      p: ["A **pipeline** is a list of stages, and documents flow through: `$match` filters, `$group` puts together, `$sort`, `$limit`, `$project` or `$set` builds fields, `$unwind` makes one document out of each element of a list, `$lookup` fetches from another collection, a left join. `[{\"$match\": {\"district\": \"north\"}}, {\"$group\": {\"_id\": \"$kind\", \"n\": {\"$sum\": 1}, \"average\": {\"$avg\": \"$price\"}}}]`. With a dollar sign in front of the name you mean the **value** of the field.",
          "`$match` belongs at the **beginning**, because only there does it use an index, and everything afterwards becomes smaller. `$lookup` without an index on the other side searches it completely for each document. If the result does not fit into 100 MB, a stage writes to the disk. In Python such pipelines are simply lists of dicts, so build them from small functions with names, and test them on ten documents. If most of your questions need three `$lookup`, that is a hint: your data are relational, and SQL says it more briefly."],
      c: ["key","Stages one after another. `$match` first, `\"$field\"` means the value, `$unwind` takes lists apart."], on: ["col"], o: {"mem":{"l":"Aggregation","c":["40,000 → $match north: 3,000","→ $group by kind: 12","→ $sort, $limit: 3"],"hl":[2]}},
      f: [["col","mem","good","→ $group by kind: 12"]], note: "tools.aggregate([{\"$match\": …}, {\"$group\": {\"_id\": \"$kind\", \"n\": {\"$sum\": 1}}}])", m: ["40,000 → $match north: 3,000","→ $group by kind: 12","→ $sort, $limit: 3"] },
    { tag: "CONCEPT", n: "Async", h: "What replaced Motor?", 
      p: ["For FastAPI there was the library **Motor**. It is history: since version 4.9 PyMongo itself contains an `AsyncMongoClient`, finished in 4.13, and Motor reached the end of its life in May 2026. The names are the same, only with `await`: `await tools.find_one(…)`, `await tools.insert_one(…)`. `find()` itself is not awaited, for it only creates the cursor: `async for doc in tools.find(…)`, or `await tools.find(…).to_list(100)`. But `aggregate` **is** awaited first: `async for d in await tools.aggregate(…)`.",
          "Create the client within the running loop, in the `lifespan` of the app, and close it with `await client.close()`. It belongs to **one** event loop and is not safe for threads, so in tests each loop needs its own. When moving from Motor, look for `to_list(None)`, the import, and the missing `await` before `aggregate`; there is a guide for it. In a Flask app stay with the normal client: it waits in threads, and that is all right there."],
      c: ["key","`from pymongo import AsyncMongoClient`. `find` without await, `aggregate` with it. One client per loop."], on: ["py"], o: {"mem":{"l":"Async","c":["tools.find(…)","returns a cursor at once","async for … does the reading"],"hl":[2]}},
      f: [["py","mem","good","returns a cursor at once"]], note: "async for tool in db.tools.find({\"district\": \"north\"}): …", m: ["tools.find(…)","returns a cursor at once","async for … does the reading"] },
    { tag: "CONCEPT", n: "Order in the documents", h: "Who checks that a tent has persons?", 
      p: ["“Without a schema” is not true, the schema only moves: into your code. After a year there are documents with `persons`, `Persons`, and `nr_persons`. Two places help. In the **database** a validator, `db.create_collection(\"tools\", validator={\"$jsonSchema\": …})`, refuses what does not fit. In **Python** a Pydantic model at the edge: `Tool.model_validate(doc)` when reading, `model_dump()` when writing. **Beanie** joins both: classes such as `class Tool(Document)`, with `await Tool.find(Tool.district == \"north\").to_list()`, indexes, and references, on top of the async client.",
          "Changes of form happen here too. Write a **version** into the document, `\"v\": 2`, and convert old ones while reading, and then a job converts the rest in the background. That works without a pause, but only if somebody really finishes it; otherwise your code knows five forms for ever. For different kinds in one collection, Pydantic has discriminated unions with `kind` as the mark: a tent without `persons` then fails, and a drill may do without."],
      c: ["key","The schema is in the code: Pydantic at the edge, a validator in the database, a version in the document."], on: ["doc"], o: {"mem":{"l":"Order in the documents","c":["{\"kind\": \"tent\", \"nr_persons\": 4}","validator: persons is missing","refused, instead of found in a year"],"hl":[2]}},
      f: [["doc","mem","good","validator: persons is missing"]], note: "class Tent(Tool): kind: Literal[\"tent\"]; persons: int = Field(gt=0)", m: ["{\"kind\": \"tent\", \"nr_persons\": 4}","validator: persons is missing","refused, instead of found in a year"] },
    { tag: "INTERVIEW", n: "MongoDB or PostgreSQL?", h: "How do you answer without preaching?", 
      p: ["Ask about the **questions** that the data must answer. Documents fit if one thing is always read as a whole, if forms differ greatly, if a large amount has to be spread over several servers by a key (*sharding*), or if the data arrive as JSON anyway: catalogues, events, contents. Tables fit if everything is linked with everything, if you need questions tomorrow that you do not know today, and if rules between the data must hold: members, loans, invoices. In doubt take PostgreSQL, and `jsonb` for the fields that vary.",
          "Three sentences you should be able to correct. “MongoDB has no transactions”: it has had them since 2018. “MongoDB loses data”: that comes from old default settings, today the majority confirms. “Without a schema you are quicker”: in the first month. A good story from practice is worth more: “We embedded the loans, after two years the documents had 4 MB, and we moved them out.” Whoever says what went wrong and why is believed on the rest too."],
      c: ["key","Read as a whole, various forms, spreading: documents. Links, rules, unknown questions: tables. `jsonb` in between."], on: ["col"], o: {"mem":{"l":"MongoDB or PostgreSQL?","c":["“which one?”","which questions, which rules, how large?","often PostgreSQL + jsonb"],"hl":[2]}},
      f: [["col","mem","good","which questions, which rules, how large?"]], note: "SELECT * FROM tools WHERE fields @> '{\"persons\": 4}'", m: ["“which one?”","which questions, which rules, how large?","often PostgreSQL + jsonb"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["A document holds what is read together, embed the small, refer to what grows. Filters are dicts, and a wrong type finds nothing without saying so. Send changes with operators, put the condition into the filter, and one document is atomic. Indexes by ESR, and check with `explain`. Pipelines begin with `$match`. The async client is part of PyMongo, Motor is over. And the schema lives in your models, or nowhere.",
          "The city took PostgreSQL with a `jsonb` column for the tools, after Mia had asked which questions they really have. The *descriptions* and photos of the twelve districts, contents with a different form in each one, went to MongoDB, and nobody has regretted either. But now people type “dril for concreet wall” into the search field. No database finds anything with that, neither by `LIKE` nor by `$regex`. For forgiving search with a ranking there is another specialist: Elasticsearch, in the next lesson."],
      c: ["key","Together what is read together. Changes, not results. One document is atomic. The schema is in the code."], on: ["doc"], o: {"mem":{"l":"The rules","c":["“dril for concreet wall”","LIKE '%…%': nothing","search with typing errors and ranking: next lesson"],"hl":[2]}},
      f: [["doc","mem","good","LIKE '%…%': nothing"]], note: "filter → index → documents → pipeline → model", m: ["“dril for concreet wall”","LIKE '%…%': nothing","search with typing errors and ranking: next lesson"] },
  ],
  code: { title: 'PYTHON', name: "mini_mongo.py", src: `import copy, re

OPS = {"$gt": lambda a, b: a is not None and type(a) is type(b) and a > b, "$gte": lambda a, b: a is not None and a >= b,
       "$lt": lambda a, b: a is not None and a < b, "$ne": lambda a, b: a != b, "$in": lambda a, b: a in b,
       "$exists": lambda a, b: (a is not None) == b, "$regex": lambda a, b: isinstance(a, str) and re.search(b, a) is not None}

def reach(doc, path):                                           # "shed.street", also through lists
    values = [doc]
    for part in path.split("."):
        values = [v.get(part) for x in values for v in (x if isinstance(x, list) else [x]) if isinstance(v, dict)]
    return values or [None]
def match(doc, query):
    for path, want in query.items():
        if path == "$or":
            if not any(match(doc, q) for q in want): return False
            continue
        found = reach(doc, path); found = found + [e for v in found if isinstance(v, list) for e in v]
        for op, arg in (want.items() if isinstance(want, dict) and all(k[0] == "$" for k in want) else [("$eq", want)]):
            if op == "$elemMatch": ok = any(isinstance(e, dict) and match(e, arg) for e in found)
            elif op == "$eq": ok = any(type(v) is type(arg) and v == arg for v in found)
            elif op == "$ne": ok = arg not in found
            else: ok = any(OPS[op](v, arg) for v in found)
            if not ok: return False
    return True

class Collection:
    def __init__(self, *docs): self.docs = list(docs)
    def find(self, query): return [copy.deepcopy(d) for d in self.docs if match(d, query)]
    def update_one(self, query, change):
        if not all(k[0] == "$" for k in change): raise ValueError("update only works with $ operators")
        for d in self.docs:
            if match(d, query):
                for k, v in change.get("$set", {}).items(): d[k] = v
                for k, v in change.get("$inc", {}).items(): d[k] = d.get(k, 0) + v
                for k, v in change.get("$push", {}).items(): d.setdefault(k, []).append(v)
                return 1
        return 0

tools = Collection(
    {"_id": 1, "kind": "drill", "name": "Drill", "free": 2, "power": 800, "shed": {"street": "Mill Lane"}, "ratings": [{"by": "mia", "stars": 1}, {"by": "ben", "stars": 5}]},
    {"_id": 2, "kind": "tent", "name": "Tent", "free": 1, "persons": 4, "tags": ["heavy", "summer"], "shed": {"street": "High Street"}},
    {"_id": 3, "kind": "book", "name": "Knots", "free": 1, "author": "Ash", "tags": ["summer"]})
def show(text, query): print(f"{text:28}", [d["name"] for d in tools.find(query)])
show("persons >= 4", {"persons": {"$gte": 4}})
show("shed.street", {"shed.street": "Mill Lane"})
show("tags contains summer", {"tags": "summer"})
show("_id as a text", {"_id": "2"})
show("mia and 5 stars, careless", {"ratings.by": "mia", "ratings.stars": 5})
show("mia and 5 stars, $elemMatch", {"ratings": {"$elemMatch": {"by": "mia", "stars": 5}}})
show("or", {"$or": [{"kind": "book"}, {"power": {"$gt": 500}}]})

lend = lambda who: tools.update_one({"_id": 2, "free": {"$gt": 0}}, {"$inc": {"free": -1}, "$push": {"holders": who}})
print("the last tent:", {who: lend(who) for who in ("mia", "ben")}, tools.find({"_id": 2})[0]["holders"])
login = {"name": {"$ne": None}}                                 # came in as JSON
print("injection finds everything:", len(tools.find(login)), "| checked:", "refused" if not isinstance(login["name"], str) else "ok")
try: tools.update_one({"_id": 1}, {"free": 9})
except ValueError as e: print("ValueError:", e)`, out: `persons >= 4                 ['Tent']
shed.street                  ['Drill']
tags contains summer         ['Tent', 'Knots']
_id as a text                []
mia and 5 stars, careless    ['Drill']
mia and 5 stars, $elemMatch  []
or                           ['Drill', 'Knots']
the last tent: {'mia': 1, 'ben': 0} ['mia']
injection finds everything: 3 | checked: refused
ValueError: update only works with $ operators
` },
  codes: [{ title: 'PYTHON', name: "pipeline.py", src: `from collections import defaultdict
from functools import reduce

def value(doc, x):                                              # "$price" means the value of the field
    return doc.get(x[1:]) if isinstance(x, str) and x.startswith("$") else x
def s_match(docs, q): return [d for d in docs if all(d.get(k) == v for k, v in q.items())]
def s_unwind(docs, path): return [d | {path[1:]: e} for d in docs for e in d.get(path[1:], [])]
def s_group(docs, spec):
    groups = defaultdict(list)
    for d in docs: groups[value(d, spec["_id"])].append(d)
    calc = {"$sum": sum, "$avg": lambda v: round(sum(v) / len(v), 1), "$max": max}
    return [{"_id": key} | {name: calc[op]([value(d, arg) for d in ds]) for name, how in spec.items() if name != "_id" for op, arg in how.items()} for key, ds in groups.items()]
def s_sort(docs, by):
    for k, direction in reversed(by.items()): docs = sorted(docs, key=lambda d: d[k], reverse=direction < 0)
    return docs
STAGES = {"$match": s_match, "$unwind": s_unwind, "$group": s_group, "$sort": s_sort, "$limit": lambda docs, n: docs[:n]}
def aggregate(docs, pipeline):
    for stage in pipeline:
        (name, arg), = stage.items(); docs = STAGES[name](docs, arg); print(f"  {name:8} → {len(docs)}")
    return docs

loans = [{"district": d, "kind": k, "days": n, "tags": t} for d, k, n, t in [
    ("north", "drill", 1, ["heavy"]), ("north", "tent", 7, ["summer", "heavy"]), ("south", "tent", 3, ["summer"]),
    ("north", "tent", 5, ["summer"]), ("north", "book", 20, []), ("north", "drill", 2, ["heavy"])]]
print("average duration per kind:")
for d in aggregate(loans, [{"$match": {"district": "north"}}, {"$group": {"_id": "$kind", "n": {"$sum": 1}, "days": {"$avg": "$days"}}}, {"$sort": {"n": -1, "_id": 1}}]): print("   ", d)
print("popular tags:")
print("   ", aggregate(loans, [{"$unwind": "$tags"}, {"$group": {"_id": "$tags", "n": {"$sum": 1}}}, {"$sort": {"n": -1, "_id": 1}}, {"$limit": 1}]))

# why ESR: district = north, price < 20, sorted by name, the first 3
docs = [("north" if i % 10 == 0 else "south", f"tool{(i * 7919) % 5000:04}", i % 40) for i in range(5000)]
def scan(index, keep, enough_sorted):                           # goes through the index in order, counts what it looks at
    looked, hits = 0, []
    for d in index:
        if d[0] != "north": continue
        looked += 1
        if keep(d): hits.append(d)
        if enough_sorted and len(hits) == 3: break
    return looked, sorted(h[1] for h in hits)[:3]
cheap = lambda d: d[2] < 20
esr, ers = scan(sorted(docs), cheap, True), scan(sorted(docs, key=lambda d: (d[0], d[2])), cheap, False)
print("examined: without an index", len(docs), "| district, price, name", ers[0], "| district, name, price", esr[0], "| same result:", esr[1] == ers[1])`, out: `average duration per kind:
  $match   → 5
  $group   → 3
  $sort    → 3
    {'_id': 'drill', 'n': 2, 'days': 1.5}
    {'_id': 'tent', 'n': 2, 'days': 6.0}
    {'_id': 'book', 'n': 1, 'days': 20.0}
popular tags:
  $unwind  → 6
  $group   → 2
  $sort    → 2
  $limit   → 1
    [{'_id': 'heavy', 'n': 3}]
examined: without an index 5000 | district, price, name 500 | district, name, price 5 | same result: True
` }, { title: 'PYTHON', name: "with_pymongo.py", norun: true, src: `# PyMongo 4.20, Beanie 2.4 (not run here)
from pymongo import MongoClient, AsyncMongoClient, ReturnDocument, UpdateOne
from pymongo.errors import DuplicateKeyError

client = MongoClient(uri, serverSelectionTimeoutMS=3000, tz_aware=True)       # one per process
tools = client.library.tools
tools.create_index([("district", 1), ("name", 1), ("price", 1)])
client.library.sessions.create_index("last_seen", expireAfterSeconds=3600)    # TTL

for doc in tools.find({"district": "north", "persons": {"$gte": 4}}, {"name": 1}).sort("name", 1).limit(20): print(doc["name"])
number = client.library.counters.find_one_and_update({"_id": "invoice"}, {"$inc": {"n": 1}}, upsert=True, return_document=ReturnDocument.AFTER)["n"]
tools.bulk_write([UpdateOne({"_id": i}, {"$set": {"price": p}}) for i, p in prices.items()], ordered=False)
plan = tools.find({"district": "north"}).explain()["executionStats"]          # totalDocsExamined, nReturned

def lend(tool, member):
    def work(session):
        r = tools.update_one({"_id": tool, "free": {"$gt": 0}}, {"$inc": {"free": -1}}, session=session)
        if r.modified_count == 0: raise NothingFree(tool)
        client.library.loans.insert_one({"tool_id": tool, "member_id": member}, session=session)   # never forget session=
    with client.start_session() as s: s.with_transaction(work)

# async, for FastAPI (Motor is over)
async def overview(uri):
    async with AsyncMongoClient(uri) as c:
        names = [t["name"] async for t in c.library.tools.find({"district": "north"})]
        async for row in await c.library.tools.aggregate([{"$group": {"_id": "$kind", "n": {"$sum": 1}}}]): print(row)

# models
from beanie import Document, Indexed, init_beanie
class Tool(Document):
    name: Indexed(str); district: str; kind: str; free: int = 1; fields: dict = {}
    class Settings: name = "tools"

async def start():
    await init_beanie(database=AsyncMongoClient(uri).library, document_models=[Tool])
    tents = await Tool.find(Tool.kind == "tent", Tool.free > 0).sort(+Tool.name).to_list()` }],
  quiz: [["The loans of a tool grow for years. Where do they go?",["Embedded in the tool","In their own collection with tool_id","In the _id"],1,"Embed only what remains small."],["Two members want the last tent. What is safe?",["find_one, check, replace_one","update_one with free > 0 in the filter and $inc","A longer timeout"],1,"A change to one document is atomic, with the condition."],["find_one({\"_id\": \"66f1…\"}) returns None although the document exists. Why?",["The index is missing","The _id is an ObjectId and not a text","MongoDB is too slow"],1,"Types are compared strictly, and there is no error."]],
  cheat: ["Embed: read together, small, one parent. Refer: grows, shared. At most 16 MB per document.","`MongoClient(uri)` once per process. Types are strict: `ObjectId(text)`. `tz_aware=True`. No `date`, `Decimal`, `set`.","Filter: `{\"a.b\": 1, \"n\": {\"$gte\": 4}}`, on lists “contains”, `$elemMatch` for the same element. Input must be text (injection!).","Change: `$set $inc $push $addToSet $pull`; look at `matched_count`/`modified_count`; `find_one_and_update`; `bulk_write`.","One document is atomic: condition in the filter. Several: `with_transaction`, `session=` in every command.","Index by ESR: equality, sort, range. `explain()`: IXSCAN, examined ≈ returned. TTL with `expireAfterSeconds`.","Pipeline: `$match` first → `$unwind` → `$group` → `$sort` → `$limit`; `$lookup` = join, needs an index.","Async: `pymongo.AsyncMongoClient` (Motor has ended). Models: Pydantic or Beanie. In doubt PostgreSQL + `jsonb`."],
}),
/* == end mongodb-python == */
/* == elasticsearch-python == */
'elasticsearch-python': lesson({
  min: 33,
  learn: ["Explain an inverted index and what an analyzer does","Choose between `text` and `keyword`, and set a mapping deliberately","Write queries: match, term, bool, filter, fuzziness","Understand BM25, and improve the ranking by measuring","Load documents in bulk, and keep the index in step with the database","Change a mapping without interruption, with an alias","Use synonyms, vectors, and hybrid search, and know when you do not need all this"],
  met: ["Input", "Operation", "Result"],
  boxes: [["q","The search","search","typed by people"],["an","The analyzer","filter","text becomes terms"],["ix","The index","list","term → documents"],["rk","The ranking","chart","the best at the top"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "dril for concreet wall", h: "Why does the search find nothing?", 
      p: ["People type what they think: “dril for concreet wall”, “ladders”, “thing to cut hedges”. `LIKE '%dril for concreet wall%'` finds no tool with exactly this sentence, and it goes through all the rows as well, for a `%` at the beginning makes the index useless. Even if the words were right, the result would come in some order, not the best one first. A search for people needs three things: tolerance, understanding of word forms, and a **ranking**.",
          "For this there are search engines. **Elasticsearch** and its offspring **OpenSearch** are the best known; both are built on Lucene, speak JSON over HTTP, and stand *beside* the database. The truth remains in PostgreSQL, the search engine has a copy that is built for finding. Smaller: Meilisearch and Typesense; and built in, the full-text search of PostgreSQL with `tsvector` and `pg_trgm`, which is enough more often than one thinks. The ideas of this lesson hold for all of them."],
      c: ["key","Search for people: tolerate mistakes, know word forms, best first. The truth stays in the database."], on: ["q"], o: {"mem":{"l":"dril for concreet wall","c":["LIKE '%dril for concreet wall%'","reads all rows","0 results"],"hl":[2]}},
      f: [["q","mem","good","reads all rows"]], note: "es.search(index=\"tools\", query={\"match\": {\"text\": \"dril for concreet wall\"}})", m: ["LIKE '%dril for concreet wall%'","reads all rows","0 results"] },
    { tag: "CONCEPT", n: "The inverted index", h: "How do you find a word without reading all texts?", 
      p: ["At the back of a textbook is a list: “hammer: pages 3, 17, 42”. That is an **inverted index**: not document → words, but word → documents. When a document is stored, its text is taken apart, and its number is entered with each word, together with how often and where it occurs. The search for two words fetches two short lists and joins them. It does not matter whether there are a thousand documents or ten million.",
          "Two consequences. What is not in the list as a word is not found: “concrete” does not lead to “concretes” unless both have been reduced to the same form **beforehand**. And such an index is built for reading: files (*segments*) are never changed, only added and merged now and then. Therefore a new document becomes visible only after the next **refresh**, by default after one second. In tests use `refresh=\"wait_for\"`, or you will search for what is not visible yet."],
      c: ["key","Word → list of documents. A new document is visible only after the refresh, about one second."], on: ["ix"], o: {"mem":{"l":"The inverted index","c":["“drill” → 1, 4, 9 · “wall” → 4, 7","join the lists","4 has both: at the top"],"hl":[2]}},
      f: [["ix","mem","good","join the lists"]], note: "{\"drill\": [1, 4, 9], \"wall\": [4, 7]}", m: ["“drill” → 1, 4, 9 · “wall” → 4, 7","join the lists","4 has both: at the top"] },
    { tag: "CONCEPT", n: "The analyzer", h: "What happens to a text before it is stored?", 
      p: ["An **analyzer** turns text into terms, in steps: a *tokenizer* cuts into words, *filters* change them: lower case, `ä` to `a`, throw away “the” and “for”, reduce to the stem. “The Drills for Walls” becomes `drill`, `wall`. The decisive thing: the **question** goes through the same analyzer. That is why “drills” finds “Drill”: both have become `drill`. If the two do not match, you find nothing, and that is the reason for most riddles.",
          "The default (`standard`) only cuts and makes lower case. With `english` or `german` you get stop words and stems. For German compounds such as “Schlagbohrmaschine” it needs a decompounder or n-grams, otherwise “Bohrmaschine” does not find it. `es.indices.analyze(index=\"tools\", field=\"text\", text=\"Drills\")` shows what comes out. Always use this first when something is not found: analyze the text, analyze the question, and compare the terms."],
      c: ["key","Text and question go through the same analyzer. Nothing found? Compare the terms with `_analyze`."], on: ["an"], o: {"mem":{"l":"The analyzer","c":["“The Drills for Walls”","lower case, stop words, stems","drill · wall"],"hl":[2]}},
      f: [["an","mem","good","lower case, stop words, stems"]], note: "es.indices.analyze(index=\"tools\", field=\"text\", text=\"The Drills for Walls\")", m: ["“The Drills for Walls”","lower case, stop words, stems","drill · wall"] },
    { tag: "PROBLEM", n: "text or keyword", h: "Why does the filter for “North” find nothing?", 
      p: ["There are two kinds of text fields. `text` is analyzed: for searching. `keyword` stays as it is: for filtering, sorting, and counting. A `term` query does not analyze the question: `term: {\"district\": \"North\"}` on a `text` field finds nothing, for the index contains `north`. So: `match` for `text`, `term` for `keyword`. Often you need both, then a field has a subfield: `name` for searching, `name.raw` for sorting.",
          "If you define nothing, Elasticsearch **guesses** from the first document (*dynamic mapping*). A postcode becomes a number and loses its zero, a text that looks like a date becomes a date, and the next document “soon” is refused. And whoever stores user data as field names gets thousands of fields, until the limit of 1,000 stops everything. So write the **mapping** yourself with `\"dynamic\": \"strict\"`, then an unknown field is an error, at once and not in half a year."],
      c: ["warn","`match` on `text`, `term` on `keyword`. And define the mapping yourself, `dynamic: strict`."], bad: ["ix"], o: {"mem":{"l":"text or keyword","c":["term: {\"district\": \"North\"} on text","the index contains “north”","0 results"],"hl":[2]}},
      f: [["ix","mem","bad","the index contains “north”"]], note: "\"name\": {\"type\": \"text\", \"analyzer\": \"english\", \"fields\": {\"raw\": {\"type\": \"keyword\"}}}", m: ["term: {\"district\": \"North\"} on text","the index contains “north”","0 results"] },
    { tag: "CONCEPT", n: "Queries", h: "How do you put a search together?", 
      p: ["The workhorse is **bool**, with four lists. `must`: has to match and counts for the ranking. `should`: need not, but brings points. `filter`: has to match, **without** points, and can be cached. `must_not`: excludes. So the text goes into `must`, and everything with a clear yes or no, such as district, price, free, goes into `filter`. A `multi_match` over `[\"name^3\", \"text\"]` counts hits in the name three times.",
          "`match` joins words with **or**: “drill for walls” also finds pages with only “wall”, but further down. With `\"operator\": \"and\"` or `\"minimum_should_match\": \"75%\"` you become stricter. Typing errors: `\"fuzziness\": \"AUTO\"` allows no mistake up to 2 letters, one from 3 to 5, and two beyond that, so “dril” finds “drill”. `match_phrase` wants the words side by side. In the Python client these are ordinary dicts, or objects of the DSL, `Match(\"text\", \"…\") & Term(\"district\", \"north\")`, which has been part of the client since 8.18."],
      c: ["key","must for text, filter for yes/no, should for extra points. `name^3`, `fuzziness: AUTO`."], on: ["q"], o: {"mem":{"l":"Queries","c":["“dril”, 1 letter is missing","distance 1, allowed with 4 letters","finds “drill”"],"hl":[2]}},
      f: [["q","mem","good","distance 1, allowed with 4 letters"]], note: "{\"bool\": {\"must\": [{\"match\": …}], \"filter\": [{\"term\": {\"district\": \"north\"}}]}}", m: ["“dril”, 1 letter is missing","distance 1, allowed with 4 letters","finds “drill”"] },
    { tag: "CONCEPT", n: "Ranking", h: "Why is this one at the top?", 
      p: ["The score comes from **BM25**, three ideas. A **rare** word counts more: “concrete” says more than “tool”, which occurs everywhere. If a word occurs **more often** in the document, it counts more, but with less and less gain: ten times is not ten times as good. And in a **short** text a hit counts more than in a long one. The numbers have no meaning by themselves, 7.2 is not “good”; they only sort within one search.",
          "`explain=True` shows for each hit how the number came about. You improve with weights for fields, with `should` for exact phrases, or with `function_score`: newer, more popular, or nearer things go up a little. But do not turn knobs by feeling, for whatever helps with one question harms three others. Collect fifty real questions with the results that people wanted, and **measure** after each change, for example how often the right one is among the first three."],
      c: ["key","BM25: rare counts more, repetition less and less, short texts more. Change only what you measure."], on: ["rk"], o: {"mem":{"l":"Ranking","c":["“tool” in 9,000 texts, “concrete” in 40","weight: 0.1 against 5.5","concrete decides"],"hl":[2]}},
      f: [["rk","mem","good","weight: 0.1 against 5.5"]], note: "es.search(index=\"tools\", query=q, explain=True)", m: ["“tool” in 9,000 texts, “concrete” in 40","weight: 0.1 against 5.5","concrete decides"] },
    { tag: "SOLUTION", n: "Loading", h: "How do 40,000 tools get into the index?", 
      p: ["Singly it takes minutes, with **bulk** seconds: `helpers.bulk(es, actions)`, where `actions` is a generator of dicts with `_index`, `_id`, and the fields. The helper sends portions of 500. Always take **your own** id as `_id`, then repeating is harmless: the same document is overwritten and not doubled. A bulk request can partly fail, and then it returns 200 all the same; the helper raises a `BulkIndexError`, or with `raise_on_error=False` it gives you the list. Look at it.",
          "Which client? The library `elasticsearch` in the same main version as the server: client 9 cannot talk to server 8, since it demands compatibility headers for 9, whereas an older client understands the next newer server. `AsyncElasticsearch` with `async_bulk` is for FastAPI. For the big first load switch off the refresh (`refresh_interval: -1`) and the replicas, and switch both on again afterwards. A document should contain only what is searched or shown."],
      c: ["key","`helpers.bulk` with your own `_id`, so repeating is harmless. Read the errors, a 200 does not mean all were stored."], on: ["ix"], o: {"mem":{"l":"Loading","c":["40,000 documents","singly: 40,000 requests","bulk: 80 requests"],"hl":[2]}},
      f: [["ix","mem","good","singly: 40,000 requests"]], note: "helpers.bulk(es, ({\"_index\": \"tools\", \"_id\": t.id, **to_doc(t)} for t in tools))", m: ["40,000 documents","singly: 40,000 requests","bulk: 80 requests"] },
    { tag: "PROBLEM", n: "In step", h: "How does the index learn of changes?", 
      p: ["First write to PostgreSQL, then to Elasticsearch: if the second fails, the search shows a tool that no longer exists. There is no common transaction. The better way: in the same transaction write a note into a table, “tool 7 changed” (*outbox*), and a worker reads it, loads the **current** state, and indexes it. If it fails, it tries again. Because it always sends the whole present state under the same id, order and repetition do little harm; against overtaking there is `version_type=\"external\"` with the version number of the row.",
          "In addition a comparison each night: which ids are in one place but not in the other? It finds everything that was lost along the way. And for the display remember: the search returns ids and a ranking, but the state “free” should come from the database if it matters. A search result that is two seconds old does nobody any harm, as long as the lending asks PostgreSQL."],
      c: ["warn","Two systems have no common transaction. A note in the same transaction, a worker, and a nightly comparison."], bad: ["ix"], o: {"mem":{"l":"In step","c":["COMMIT succeeded, index request failed","the search shows the old state for ever","outbox: it is repeated"],"hl":[2]}},
      f: [["ix","mem","bad","the search shows the old state for ever"]], note: "es.index(index=\"tools\", id=7, document=doc, version=row.version, version_type=\"external\")", m: ["COMMIT succeeded, index request failed","the search shows the old state for ever","outbox: it is repeated"] },
    { tag: "SOLUTION", n: "A new mapping", h: "How do you change a field that already exists?", 
      p: ["You cannot: the terms are already in the files, so another analyzer or another type needs a **new index**. That is why the application never uses the real name but an **alias**: `tools` points to `tools_v1`. For a change you create `tools_v2` with the new mapping, fill it with `reindex` or from the database, compare the numbers, try out the fifty questions, and then turn the alias over in one step: `update_aliases` with `remove` and `add` together. No visitor notices.",
          "If something is wrong, you turn it back within a second. Changes that happen during the filling must not be lost: let the worker write to both indexes meanwhile, or read the notes once more afterwards. Adding a new field is possible in the running index, but old documents do not have it until they are written again. The number of *shards* is fixed at creation too; one is enough up to about 30 to 50 GB, and hundreds of tiny ones are a common and expensive mistake."],
      c: ["key","The application knows only the alias. New index, fill, check, turn the alias over in one step."], on: ["an"], o: {"mem":{"l":"A new mapping","c":["tools → tools_v1","fill tools_v2 and check","tools → tools_v2, back within a second"],"hl":[2]}},
      f: [["an","mem","good","fill tools_v2 and check"]], note: "es.indices.update_aliases(actions=[{\"remove\": …}, {\"add\": …}])", m: ["tools → tools_v1","fill tools_v2 and check","tools → tools_v2, back within a second"] },
    { tag: "CONCEPT", n: "Around the result", h: "What do people expect beside the list?", 
      p: ["**Facets**: the numbers beside the filters, “north 12, south 7”. They come from *aggregations* in the same request, `aggs={\"districts\": {\"terms\": {\"field\": \"district\"}}}`, and need `keyword` fields. There is a trap: if somebody has chosen “north”, the filter also changes the numbers, and all the other districts disappear. So put this one filter into `post_filter`, which works only after the counting. The numbers are nearly exact, since each shard reports only its most frequent values.",
          "**Highlighting** shows the piece of text with the words that were found, in `<em>`. Remember that the text around it comes from users and has to be escaped, `\"encoder\": \"html\"`. **Suggestions while typing** need answers within 50 milliseconds: the type `search_as_you_type` prepares the beginnings of words. In the browser wait 150 ms after the last key and drop answers that have been overtaken. And if there is nothing, say so, and offer something: a similar word, or fewer filters."],
      c: ["key","Facets from aggregations, the chosen filter into `post_filter`. Escape highlights. Never an empty page without a way on."], on: ["q"], o: {"mem":{"l":"Around the result","c":["filter north inside the query","facets: north 12, nothing else","with post_filter: north 12, south 7"],"hl":[2]}},
      f: [["q","mem","good","facets: north 12, nothing else"]], note: "es.search(index=\"tools\", query=q, aggs=…, post_filter={\"term\": {\"district\": \"north\"}})", m: ["filter north inside the query","facets: north 12, nothing else","with post_filter: north 12, south 7"] },
    { tag: "CONCEPT", n: "More than words", h: "What if somebody types “thing to cut hedges”?", 
      p: ["The shed has a “hedge trimmer”, and only “hedge” helps. **Synonyms** solve the known cases: `ladder, steps`, `trimmer => trimmer, cutter`. Put them into the analyzer of the *question*, and you can change them without rebuilding the index. Take them from your own logs: what did people type before they changed their question and then found something? Twenty good pairs help more than a bought dictionary with twenty thousand, for each synonym also brings wrong hits.",
          "For meaning there are **vectors**: a model turns texts into numbers, and what is similar in meaning lies close together, so “thing to cut hedges” finds the trimmer without a common word. The field type `semantic_text` does the calculating by itself. Vectors on the other hand are weak with names and numbers such as “GSB 18V-55”, where the word search is strong. So both together, **hybrid**: two result lists, joined by their places with *Reciprocal Rank Fusion*, in Elasticsearch as a `retriever` of the kind `rrf`."],
      c: ["key","Synonyms for known cases, vectors for meaning, words for names and numbers. Together: hybrid with RRF."], on: ["rk"], o: {"mem":{"l":"More than words","c":["words: trimmer on place 9 · vectors: on place 1","1/(60+9) + 1/(60+1)","together: at the top"],"hl":[2]}},
      f: [["rk","mem","good","1/(60+9) + 1/(60+1)"]], note: "score = sum(1 / (60 + place) for place in places)", m: ["words: trimmer on place 9 · vectors: on place 1","1/(60+9) + 1/(60+1)","together: at the top"] },
    { tag: "INTERVIEW", n: "Do you need it?", h: "What will you be asked about search?", 
      p: ["“Why not simply PostgreSQL?” Good question, and the honest answer is: often yes. `to_tsvector` with a GIN index can do stems, stop words, weights, and ranking, and `pg_trgm` can do typing errors, in the same transaction and without a second system. For 40,000 tools that is enough. Elasticsearch pays off with many millions of documents, a demanding ranking, facets over everything, several languages, or logs. It costs memory, care, and the problem of keeping two systems in step.",
          "“A user does not find a document. What do you do?” In order: is it in the index at all (`es.get`)? What does the analyzer make of the text, and what of the question? Does a filter exclude it? And if it is on place 80: `explain`. “How do you page through 100,000 results?” Not with `from`, which ends at 10,000, but with `search_after` and a point in time. People never look at page 50 anyway, so better improve the first."],
      c: ["key","First PostgreSQL. Not found: in the index? terms equal? filter? explain. Deep paging: `search_after`."], on: ["q"], o: {"mem":{"l":"Do you need it?","c":["document 7 is not found","get: there · analyze: “drilling” against “drill”","the analyzer has no stems"],"hl":[2]}},
      f: [["q","mem","good","get: there · analyze: “drilling” against “drill”"]], note: "SELECT … WHERE tsv @@ websearch_to_tsquery('english', %s) ORDER BY ts_rank(tsv, …) DESC", m: ["document 7 is not found","get: there · analyze: “drilling” against “drill”","the analyzer has no stems"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["The inverted index leads from the term to the documents, the analyzer makes the terms, and question and text need the same one. `text` for searching, `keyword` for filtering, and the mapping you write yourself. Text into `must`, yes/no into `filter`. BM25 likes rare words and short texts. Load in bulk with your own ids, keep in step with an outbox, change with an alias. Vectors and words together find the most. And measure with real questions.",
          "“dril for concreet wall” now leads to the impact drill on place one, and Mia has found that nearly a third of all searches brought no result before. She read that in the logs: 80 million lines from two years, as files, 6 GB. Ben wants to set up a server for the analysis. Mia opens her laptop, types one SQL query on the files themselves, and has the answer in two seconds. How that works is shown in the last lesson: DuckDB."],
      c: ["key","Same analyzer for both, filter without points, alias in front, measure with real questions."], on: ["rk"], o: {"mem":{"l":"The rules","c":["30 % of searches without a result","stems, fuzziness, synonyms","4 %"],"hl":[2]}},
      f: [["rk","mem","good","stems, fuzziness, synonyms"]], note: "text → analyzer → terms → index → BM25 → the best first", m: ["30 % of searches without a result","stems, fuzziness, synonyms","4 %"] },
  ],
  code: { title: 'PYTHON', name: "search_engine.py", src: `import math, re
from collections import Counter, defaultdict

STOP = {"the", "a", "for", "to", "and", "of", "with", "in"}
SYNONYMS = {"cutter": ["trimmer"], "steps": ["ladder"]}
def stem(w):                                                   # very rough: real stemmers know many more rules
    for end in ("ing", "es", "s"):
        if w.endswith(end) and len(w) - len(end) >= 4: return w[:-len(end)]
    return w
def analyze(text): return [stem(w) for w in re.findall(r"\\w+", text.lower()) if w not in STOP]

def distance(a, b, limit=2):                                   # typing errors, adjacent letters swapped count as one
    before, row = None, list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        new = [i]
        for j, y in enumerate(b, 1):
            best = min(row[j] + 1, new[-1] + 1, row[j - 1] + (x != y))
            if before and j > 1 and x == b[j - 2] and a[i - 2] == y: best = min(best, before[j - 2] + 1)
            new.append(best)
        before, row = row, new
        if min(row) > limit: return limit + 1
    return row[-1]

class Index:
    def __init__(self, k=1.2, b=.75): self.k, self.b, self.postings, self.length, self.docs = k, b, defaultdict(dict), {}, {}
    def add(self, id, doc):
        terms = analyze(doc["name"]) * 3 + analyze(doc["text"])     # the name counts three times
        self.docs[id], self.length[id] = doc, len(terms)
        for term, n in Counter(terms).items(): self.postings[term][id] = n
    def expand(self, term):                                    # fuzziness AUTO and synonyms
        allowed = 0 if len(term) < 3 else 1 if len(term) < 6 else 2
        near = {t: 1 / (1 + distance(term, t)) for t in self.postings if abs(len(t) - len(term)) <= allowed and distance(term, t) <= allowed}
        return near | {s: 1 for s in SYNONYMS.get(term, []) if s in self.postings}
    def search(self, text, **filters):
        average, scores = sum(self.length.values()) / len(self.length), defaultdict(float)
        for term in analyze(text):
            for t, weight in self.expand(term).items():
                found = self.postings[t]; rare = math.log(1 + (len(self.docs) - len(found) + .5) / (len(found) + .5))
                for id, n in found.items():
                    scores[id] += weight * rare * n * (self.k + 1) / (n + self.k * (1 - self.b + self.b * self.length[id] / average))
        hits = [(round(s, 2), self.docs[id]["name"]) for id, s in scores.items() if all(self.docs[id][k] == v for k, v in filters.items())]
        return sorted(hits, reverse=True)[:3]

ix = Index()
for id, (name, text, district) in enumerate([
    ("Impact drill", "Strong tool for concrete and brick walls", "north"), ("Cordless drill", "Light tool for wood and screws", "south"),
    ("Hedge trimmer", "Trims hedges and bushes, a tool for the garden", "north"), ("Ladder", "Six metres, for walls and roofs", "north"),
    ("Wallpaper table", "Folding table for wallpaper", "south"), ("Garden hose", "A tool for watering, twenty metres", "south")], 1):
    ix.add(id, {"name": name, "text": text, "district": district})

print("analyze:", analyze("The Drills for Walls"), "| postings of “wall”:", dict(ix.postings["wall"]))
for q, f in (("dril for concreet wall", {}), ("ladders", {}), ("cutter for hedges", {}), ("drills", {"district": "south"}), ("tool", {})):
    print(f"{q!r:26} {f or ''}", ix.search(q, **f))`, out: `analyze: ['drill', 'wall'] | postings of “wall”: {1: 1, 4: 1}
'dril for concreet wall'    [(2.49, 'Impact drill'), (1.16, 'Ladder'), (0.8, 'Cordless drill')]
'ladders'                   [(2.57, 'Ladder')]
'cutter for hedges'         [(4.98, 'Hedge trimmer')]
'drills'                   {'district': 'south'} [(1.61, 'Cordless drill')]
'tool'                      [(0.44, 'Garden hose'), (0.44, 'Cordless drill'), (0.42, 'Impact drill')]
` },
  codes: [{ title: 'PYTHON', name: "around_it.py", src: `import re

# 1. text or keyword
index_text, index_keyword = {t for t in re.findall(r"\\w+", "North District".lower())}, {"North District"}
print("term North on text:", "North" in index_text, "| match:", "North".lower() in index_text, "| keyword:", "North District" in index_keyword)

# 2. the bulk body, and an answer that is 200 although one failed
tools = [{"id": 1, "name": "Drill", "price": 5}, {"id": 2, "name": "Saw", "price": "soon"}, {"id": 1, "name": "Drill 2", "price": 6}]
store = {}
def bulk(docs):
    items = []
    for d in docs:
        ok = isinstance(d["price"], (int, float))
        if ok: created = d["id"] not in store; store[d["id"]] = d
        items.append({"_id": d["id"], "status": (201 if created else 200) if ok else 400})
    return {"status": 200, "errors": any(i["status"] == 400 for i in items), "items": items}
answer = bulk(tools); print("bulk:", answer["status"], "errors:", answer["errors"], [i for i in answer["items"] if i["status"] == 400], "| stored:", len(store))

# 3. old changes must not overtake new ones
doc = {"version": 0}
def index(version, name):
    if version <= doc["version"]: return 409
    doc.update(version=version, name=name); return 200
print("versions 2, 1, 3:", index(2, "new"), index(1, "old"), index(3, "newest"), doc)

# 4. the alias: the app never knows the real name
alias, indexes = {"tools": "tools_v1"}, {"tools_v1": ["drill"], "tools_v2": []}
def search(): return alias["tools"], len(indexes[alias["tools"]])
indexes["tools_v2"] = ["drill", "saw"]; before = search(); alias["tools"] = "tools_v2"; print("alias:", before, "→", search())

# 5. hybrid: joining two lists by their places
words = ["GSB 18V-55", "drill", "saw", "ladder"]; vectors = ["hedge trimmer", "drill", "shears", "saw"]
def rrf(*lists, k=60):
    score = {}
    for l in lists:
        for place, x in enumerate(l, 1): score[x] = score.get(x, 0) + 1 / (k + place)
    return sorted(score, key=lambda x: (-score[x], x))
print("hybrid:", rrf(words, vectors))

# 6. measure instead of guessing: is the wanted one among the first three?
wanted = {"q1": "drill", "q2": "saw", "q3": "ladder"}
def hits_at_3(results): return sum(wanted[q] in r[:3] for q, r in results.items()) / len(wanted)
print("before:", round(hits_at_3({"q1": words, "q2": words, "q3": words}), 2), "| hits in the top 3")`, out: `term North on text: False | match: True | keyword: True
bulk: 200 errors: True [{'_id': 2, 'status': 400}] | stored: 1
versions 2, 1, 3: 200 409 200 {'version': 3, 'name': 'newest'}
alias: ('tools_v1', 1) → ('tools_v2', 2)
hybrid: ['drill', 'saw', 'GSB 18V-55', 'hedge trimmer', 'shears', 'ladder']
before: 0.67 | hits in the top 3
` }, { title: 'PYTHON', name: "with_elasticsearch.py", norun: true, src: `# elasticsearch 9.6 (not run here)
from elasticsearch import Elasticsearch, helpers
es = Elasticsearch(url, api_key=key, request_timeout=5)

es.indices.create(index="tools_v1", settings={"analysis": {
        "filter": {"syn": {"type": "synonym_graph", "synonyms_set": "tools", "updateable": True}, "stem_en": {"type": "stemmer", "language": "english"}},
        "analyzer": {"for_text": {"tokenizer": "standard", "filter": ["lowercase", "asciifolding", "stem_en"]},
                     "for_question": {"tokenizer": "standard", "filter": ["lowercase", "asciifolding", "syn", "stem_en"]}}}},
    mappings={"dynamic": "strict", "properties": {
        "name": {"type": "text", "analyzer": "for_text", "search_analyzer": "for_question", "fields": {"raw": {"type": "keyword"}}},
        "text": {"type": "text", "analyzer": "for_text", "search_analyzer": "for_question"},
        "meaning": {"type": "semantic_text"},
        "district": {"type": "keyword"}, "price": {"type": "scaled_float", "scaling_factor": 100}, "since": {"type": "date"}}})
es.indices.put_alias(index="tools_v1", name="tools")

def actions():
    for t in session.scalars(select(Tool).execution_options(yield_per=1000)): yield {"_index": "tools", "_id": t.id, **to_doc(t)}
ok, errors = helpers.bulk(es, actions(), raise_on_error=False)
if errors: log.error("%d of %d were not stored, first: %s", len(errors), ok + len(errors), errors[0])

r = es.search(index="tools", size=20, source=["name", "district"],
    query={"bool": {"must": [{"multi_match": {"query": text, "fields": ["name^3", "text"], "fuzziness": "AUTO", "minimum_should_match": "2<75%"}}],
                    "should": [{"match_phrase": {"name": {"query": text, "boost": 2}}}],
                    "filter": [{"term": {"district": "north"}}, {"range": {"price": {"lte": 20}}}]}},
    aggs={"districts": {"terms": {"field": "district"}}}, highlight={"fields": {"text": {}}})
for h in r["hits"]["hits"]: print(h["_score"], h["_source"]["name"], h.get("highlight"))

es.search(index="tools", retriever={"rrf": {"retrievers": [             # words and meaning together
    {"standard": {"query": {"multi_match": {"query": text, "fields": ["name^3", "text"]}}}},
    {"standard": {"query": {"semantic": {"field": "meaning", "query": text}}}}]}})

es.indices.update_aliases(actions=[{"remove": {"index": "tools_v1", "alias": "tools"}}, {"add": {"index": "tools_v2", "alias": "tools"}}])` }],
  quiz: [["What does an inverted index store?",["Document → words","Term → documents","Question → answer"],1,"So a search reads short lists instead of all texts."],["`term: {\"district\": \"North\"}` on a `text` field finds nothing. Why?",["The index contains the analyzed form “north”","term is only for numbers","The refresh is missing"],0,"term does not analyze the question. Use a keyword field."],["How do you change the analyzer of an existing field?",["With put_mapping","With a new index and an alias that is turned over","Not at all"],1,"The terms are already in the files."]],
  cheat: ["Inverted index: term → documents. Visible after the refresh (about 1 s); tests: `refresh=\"wait_for\"`.","Nothing found? `es.indices.analyze` for text and question, compare the terms.","`text` + `match` for searching, `keyword` + `term` for filters, sorting, counting. Mapping yourself, `dynamic: strict`.","`bool`: must (points), should (extra), filter (yes/no, no points), must_not. `name^3`, `fuzziness: AUTO`.","BM25: rare words, repetition less and less, short texts. Measure with real questions, `explain=True`.","`helpers.bulk` with your own `_id`; look at the errors. Client and server in the same main version.","In step: outbox + worker + nightly comparison, `version_type=\"external\"`. New mapping: new index + alias.","Hybrid: words + vectors with RRF. First try PostgreSQL: `tsvector`, `pg_trgm`."],
}),
/* == end elasticsearch-python == */
/* == caching-patterns-python == */
'caching-patterns-python': lesson({
  min: 32,
  learn: ["Decide what may be cached, and for how long it may be old","Write cache-aside correctly, including “not found”","Delete or renew copies after a change, in the right order","Prevent a stampede with jitter, a lock, and early renewal","Build keys that never show one visitor the data of another","Combine layers: process, Redis, HTTP, and measure the hit rate"],
  met: ["Input", "Operation", "Result"],
  boxes: [["app","The app","code","asks often"],["cac","The cache","layers","quick, and sometimes old"],["db","The database","db","slow, and right"],["key","The key","tag","whose copy is it?"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The ladder", h: "Why does the page still say “0 ladders free”?", 
      p: ["Mia has returned the ladder. In the database it is free, but the start page still says 0, for up to a minute. Zoe looks at the page, sees no ladder, and buys one. A cache is a **copy**, and a copy can be old. That is not a mistake in the code, it is the price for the speed. The question is only whether somebody has thought about it beforehand, and whether a minute is right here.",
          "Before every cache stand three questions. **How often** is it read for each change? With a hundred reads per change it pays off, with one read it does not. **How old** may it be: a second, an hour, a day? The number of tools in a district may be a minute old, the question “is this ladder free?” at the moment of lending must not be old at all. And **what happens without it**? If the database cannot carry the load even for a minute, the cache is no longer an extra, but a part that must not fail."],
      c: ["key","A cache is a copy that may be old. How often is it read, how old may it be, what happens without it?"], on: ["cac"], o: {"mem":{"l":"The ladder","c":["ladder returned at 10:00:05","copy from 10:00:00, valid for 60 s","wrong until 10:01:00"],"hl":[2]}},
      f: [["cac","mem","good","copy from 10:00:00, valid for 60 s"]], note: "r.set(\"free:north\", 412, ex=60)", m: ["ladder returned at 10:00:05","copy from 10:00:00, valid for 60 s","wrong until 10:01:00"] },
    { tag: "CONCEPT", n: "Cache-aside", h: "What is the usual pattern?", 
      p: ["**Cache-aside** means: the app asks the cache first. If the value is there (*hit*), it takes it. If not (*miss*), it asks the database, puts the answer into the cache with an expiry, and returns it. The cache knows nothing of the database, and only what somebody really asks for gets into it. Four lines, written once as a function or decorator, and not in thirty places: `get`, `if None: load`, `set(…, ex=…)`, `return`.",
          "Two details are often forgotten. **“Not found” is an answer as well**: if somebody asks for tool 99999 again and again, each request goes to the database. So store a mark for it, with a short expiry. And distinguish “nothing in the cache” from “the value is None”; `if value:` also treats `0` and an empty list as missing, so the emptiest districts would cost the most. If the cache itself fails, catch the error and ask the database; a cache must not bring down the page."],
      c: ["key","Ask the cache, otherwise load, store with an expiry, return. “Not found” is stored too, but briefly."], on: ["app"], o: {"mem":{"l":"Cache-aside","c":["free:south = 0","if value: … treats 0 as missing","each request goes to the database"],"hl":[2]}},
      f: [["app","mem","good","if value: … treats 0 as missing"]], note: "if (raw := r.get(key)) is not None: return json.loads(raw)", m: ["free:south = 0","if value: … treats 0 as missing","each request goes to the database"] },
    { tag: "PROBLEM", n: "After a change", h: "Why delete the copy instead of overwriting it?", 
      p: ["Mia returns the ladder: write to the database, **commit**, then delete the key. The next reader loads the new value. Why not write the new value into the cache? Because two changes at the same time can overtake each other: the database ends with 5, the cache with 4, and it stays wrong until it expires. And you would calculate values that perhaps nobody reads. Deleting is simple and can be repeated without harm.",
          "The order matters. If you delete **before** the commit, a reader may fetch the old value from the database in the gap and store it again. A small gap remains even in the right order: a slow reader read the old value before the commit and stores it after the deletion. That is rare, and this is why every copy needs an **expiry** as well, even if you delete carefully. The expiry is the net under the rope. If the process dies between commit and deletion, it is also the only help."],
      c: ["warn","First commit, then delete. And always an expiry too, for the rare cases in which the deletion is missed."], bad: ["db"], o: {"mem":{"l":"After a change","c":["delete, then commit","a reader stores the old value in the gap","wrong until the expiry"],"hl":[2]}},
      f: [["db","mem","bad","a reader stores the old value in the gap"]], note: "db.commit(); r.delete(free_key(district))", m: ["delete, then commit","a reader stores the old value in the gap","wrong until the expiry"] },
    { tag: "CONCEPT", n: "Other patterns", h: "Who writes when?", 
      p: ["**Write-through**: each change goes to the database and right away into the cache. Good if everything is read soon after writing, and you accept the danger of overtaking or prevent it with a version number. **Write-behind**: at first only to the cache, and a process writes collected changes to the database later. Very quick for counters, for example 5,000 views a minute become one UPDATE, but what is still in the cache is lost in a crash. Never for loans or money.",
          "**Refresh-ahead**: a job calculates the value every minute, and the readers never wait and never load anything. That is ideal for a few expensive values that everybody needs, such as the numbers on the start page. And **read-through** is cache-aside with the loading hidden in the cache library. Start with cache-aside, take a job for the five most expensive values, and the other patterns only when you can name the reason."],
      c: ["key","Cache-aside as a rule, a job for a few expensive values, write-behind only for what may be lost."], on: ["cac"], o: {"mem":{"l":"Other patterns","c":["5,000 views per minute","INCR in Redis, once a minute one UPDATE","crash: a minute of views is missing"],"hl":[2]}},
      f: [["cac","mem","good","INCR in Redis, once a minute one UPDATE"]], note: "# job, every 60 s: r.set(\"start\", json.dumps(calculate()), ex=300)", m: ["5,000 views per minute","INCR in Redis, once a minute one UPDATE","crash: a minute of views is missing"] },
    { tag: "PROBLEM", n: "Stampede", h: "What happens when a popular copy expires?", 
      p: ["200 visitors per second want the start page. At 10:01:00 the copy expires. Calculating takes two seconds, and in these two seconds 400 visitors find nothing, and **all of them** ask the database. It becomes slower, the calculation takes six seconds instead of two, 1,200 are waiting, and the site stands still. This is a **stampede**, also called *thundering herd*. The worst case is a cache that is suddenly empty as a whole, after a restart or `FLUSHALL`.",
          "A small version happens when many keys were written at the same moment, say after a release: they all expire in the same second. The remedy costs nothing: **jitter**, an expiry of 60 seconds plus or minus some at random. `ex=random.randint(54, 66)`. It spreads the load, but does not help with a single key that everybody wants. For that you need one of the two ways in the next step, or the job from the previous one, for which nothing ever expires."],
      c: ["warn","One popular key expires, and everybody calculates the same thing. Scatter expiry times, and let only one calculate."], bad: ["db"], o: {"mem":{"l":"Stampede","c":["200 visitors/s · 2 s of calculation","400 times the same query","the database becomes slower, even more wait"],"hl":[2]}},
      f: [["db","mem","bad","400 times the same query"]], note: "r.set(key, value, ex=random.randint(54, 66))", m: ["200 visitors/s · 2 s of calculation","400 times the same query","the database becomes slower, even more wait"] },
    { tag: "SOLUTION", n: "Only one", h: "How do you let just one visitor calculate?", 
      p: ["**Lock**: whoever finds nothing tries `r.set(key + \":lock\", me, nx=True, ex=10)`. Only one succeeds, calculates and stores; the others wait for a moment and look again, or they get an old value. Within one process the same works without Redis: a dict of running calculations, all others wait for the same `Future`. It is called *single flight*, and with 32 workers it reduces 400 queries to 32 at most.",
          "**Old but at once** (*stale-while-revalidate*): store with the value the time from which it counts as old, and let Redis keep it for much longer. Whoever finds an old value takes it immediately, and one of them, chosen by the lock, renews it in the background. Nobody ever waits, and if the database fails, the page lives on with old numbers. A third way is **renewing early at random**: the nearer the end, the more likely a reader renews ahead of time. It needs no lock and works surprisingly well."],
      c: ["key","A lock lets one calculate. Even better: hand out the old value at once and renew it in the background."], on: ["cac"], o: {"mem":{"l":"Only one","c":["old since 1 s, Redis keeps it for 1 hour","199 get the old value","1 renews"],"hl":[2]}},
      f: [["cac","mem","good","199 get the old value"]], note: "{\"value\": 412, \"fresh_until\": 1798279260}   # ex=3600", m: ["old since 1 s, Redis keeps it for 1 hour","199 get the old value","1 renews"] },
    { tag: "CONCEPT", n: "Keys", h: "What belongs in the key?", 
      p: ["**Everything** that influences the answer: the district, the page, the language, the sort order, and above all **who is asking**, if the answer depends on it. If the member is missing in the key of “my loans”, Ben sees Mia’s loans. That is the worst mistake with caches, it has happened to large companies, and it appears only under load. So: first ask whether the answer is the same for everybody, and if not, put the id of the member into the key, or do not cache it.",
          "Then a **version** of the format: `v3:free:north`. If a release changes the form of the JSON, the old and the new program use different keys and do not read each other’s things. Sort parameters before you build a key from them, or `a=1&b=2` and `b=2&a=1` become two copies. Long keys you shorten with a hash, `sha256`, and not with `hash()`, which is different in every process. And limit what strangers can choose, for otherwise somebody fills your memory with `?x=1`, `?x=2`, and so on."],
      c: ["warn","If the answer depends on the member, the member belongs in the key. Otherwise Ben sees Mia’s loans."], on: ["key"], o: {"mem":{"l":"Keys","c":["key “loans:page1”","Mia fills it, Ben reads it","Ben sees Mia’s loans"],"hl":[2]}},
      f: [["key","mem","good","Mia fills it, Ben reads it"]], note: "key = f\"v3:loans:{member.id}:{page}\"", m: ["key “loans:page1”","Mia fills it, Ben reads it","Ben sees Mia’s loans"] },
    { tag: "CONCEPT", n: "Deleting groups", h: "How do you delete everything that belongs to one tool?", 
      p: ["Tool 7 appears in its own page, in the list of the district, in the search, and in the statistics. After a change, all these copies are old. You could note for each tool which keys contain it (a set `tags:tool:7`), and delete them together. It works, but the sets have to be cared for. Simpler is a **version number in the key**: `gen:north` is a counter, the keys are called `north:g41:page1`, and after a change you only do `INCR gen:north`.",
          "At once nobody finds the old copies any more, thousands of them, with a single command. They are not deleted, but expire on their own or are pushed out. The price is one more trip to read the number, which you can put into the same pipeline. And do not exaggerate: for lists, 60 seconds of age are often fine, and then you need no deletion at all. Phil Karlton’s remark that naming and invalidating caches are the hard things is most easily answered by caching less."],
      c: ["key","A counter in the key: `INCR gen:north`, and all the old copies of this group are out of reach."], on: ["key"], o: {"mem":{"l":"Deleting groups","c":["north:g41:page1 … page80","INCR gen:north → 42","all 80 pages are loaded anew"],"hl":[2]}},
      f: [["key","mem","good","INCR gen:north → 42"]], note: "gen = r.get(\"gen:north\") or 0; key = f\"north:g{gen}:{page}\"", m: ["north:g41:page1 … page80","INCR gen:north → 42","all 80 pages are loaded anew"] },
    { tag: "CONCEPT", n: "In the process", h: "What does `lru_cache` offer, and what not?", 
      p: ["The quickest cache is a dict in the process itself: no network, 0.1 microseconds. `functools.lru_cache` and `cache` are ready for it, but they know **no expiry**, and every worker has its own. After a change, worker 1 shows the new value and worker 2 the old one, depending on who answers. The library `cachetools` has `TTLCache(maxsize=1000, ttl=5)`; with threads give `@cached` a lock. Five seconds there and a minute in Redis: these are **two layers**, and Redis is asked only rarely.",
          "Three traps. `lru_cache` hands out **the same object** to everybody: whoever changes the list changes it for all. On methods it holds on to `self`, and the object is never freed. And on an `async def` it stores the coroutine, which can be awaited only once. Good for the process are things that change with a release only, such as settings, compiled templates, or exchange rates for five seconds. With `lru_cache(maxsize=None)` on user input the memory grows until the process dies."],
      c: ["warn","Each worker has its own copy, and everybody gets the same object. No expiry in `lru_cache`."], on: ["app"], o: {"mem":{"l":"In the process","c":["member changes the name","worker 1: new, worker 2: old","with each reload another name"],"hl":[2]}},
      f: [["app","mem","good","worker 1: new, worker 2: old"]], note: "@cached(TTLCache(maxsize=1000, ttl=5), lock=threading.Lock())", m: ["member changes the name","worker 1: new, worker 2: old","with each reload another name"] },
    { tag: "CONCEPT", n: "HTTP", h: "How do you save the request itself?", 
      p: ["The best request is the one that never arrives. `Cache-Control: public, max-age=60` allows the browser and a CDN to keep the answer for a minute. For things that depend on the member take `private` or `no-store`, or else a CDN gives Mia’s page to Ben. `no-cache` does **not** mean “do not store”, but “ask before each use”. Files with a hash in their name, `app.3f9c.js`, get `max-age=31536000, immutable`, since their content never changes.",
          "**ETag**: the server sends a fingerprint along, the browser comes back with `If-None-Match`, and if nothing has changed, there is a `304` without content. That saves the transfer, though not always the calculation; if the fingerprint comes from a version number, both. `stale-while-revalidate=30` is known to HTTP as well. In Flask there is `response.add_etag()` and `make_conditional(request)`. Remember: you cannot call back a copy in the browser. So long times only for addresses that change with their content."],
      c: ["key","`public, max-age` for all, `private` or `no-store` for one member, long times only with a hash in the name."], on: ["app"], o: {"mem":{"l":"HTTP","c":["Cache-Control: public for “my loans”","the CDN stores Mia’s page","and gives it to Ben"],"hl":[2]}},
      f: [["app","mem","good","the CDN stores Mia’s page"]], note: "Cache-Control: public, max-age=60, stale-while-revalidate=30", m: ["Cache-Control: public for “my loans”","the CDN stores Mia’s page","and gives it to Ben"] },
    { tag: "CASE", n: "The restart", h: "Why did the site stand still after Redis was updated?", 
      p: ["On Sunday evening Redis is updated, which takes ten seconds. Afterwards it is empty. All the visitors go to the database, which has only carried a twentieth of the load for a year. It needs 20 seconds per query, the requests run into their time limits **before** they can store anything, and so the cache remains empty. After an hour Ben switches the site off, fills the most important keys with a script, and lets the visitors in again slowly.",
          "What helped afterwards: single flight, so that there is one query per key. Old values that Redis keeps for much longer than they are fresh. A **limit** on simultaneous calculations towards the database; whoever is over it gets a simplified page. A script that warms up the ten most important keys. And a test once per quarter: switch off the cache in the test environment and look at what the database does. Whoever does not know the answer has no cache but a second database without a backup."],
      c: ["warn","An empty cache is the hardest hour for the database. Try it out before it happens."], bad: ["db"], o: {"mem":{"l":"The restart","c":["hit rate 95 % → 0 %","twenty times as many queries","time limits, nothing gets stored, it stays empty"],"hl":[2]}},
      f: [["db","mem","bad","twenty times as many queries"]], note: "python -m tools.warm --top 10   # before the visitors come back", m: ["hit rate 95 % → 0 %","twenty times as many queries","time limits, nothing gets stored, it stays empty"] },
    { tag: "INTERVIEW", n: "Three questions", h: "What will you be asked about caching?", 
      p: ["“How do you keep cache and database the same?” Honestly: you do not, you only limit the difference. Write, commit, delete, plus an expiry; and where nothing old is allowed, you read from the database. “What is a good hit rate?” It depends on the price of a miss. The step from 90 to 95 percent halves the load on the database, which sounds like little and is a lot. Measure it per kind of key, together with the times, because one hopeless kind hides behind a good average.",
          "“When do you not cache?” If the value is read as rarely as it is changed; if it must be right, such as the balance at the moment of paying; if a missing index is the real reason; and if nobody can say how old it may be. A good candidate asks about the slow query first. A cache on a query of three seconds hides it from most, but every sixtieth visitor still waits for three seconds, and after a restart all of them do."],
      c: ["key","Limit the difference instead of promising there is none. First the index, then the cache."], on: ["cac"], o: {"mem":{"l":"Three questions","c":["hit rate 90 % → 95 %","misses 10 % → 5 %","half the queries on the database"],"hl":[2]}},
      f: [["cac","mem","good","misses 10 % → 5 %"]], note: "hits / (hits + misses)   # per kind of key, not in total", m: ["hit rate 90 % → 95 %","misses 10 % → 5 %","half the queries on the database"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["A cache is a copy with a permitted age. Cache-aside is the usual pattern, “not found” is stored briefly, and an error of the cache leads to the database. After a change: commit, delete, and an expiry in any case. Popular keys need single flight or old values that are renewed in the background, and all of them jitter. In the key stands everything that influences the answer, above all the member, and a version. Layers from the process to the browser, and a measured hit rate.",
          "The number of ladders is now deleted with each return, so Mia sees her ladder at once. The list may be a minute old, and at the moment of lending the database decides. While writing the lock for “only one calculates”, Ben used `SET … NX EX` and felt clever. Then he asked himself: what if my process pauses for eleven seconds, and the lock lasts ten? Who owns it then? That question fills the next lesson: locks, limits, and streams."],
      c: ["key","Permitted age, commit before delete, only one calculates, the member in the key, and measure."], on: ["cac"], o: {"mem":{"l":"The rules","c":["lending: ask the database","list: up to 60 s old","start page: a job, never empty"],"hl":[2]}},
      f: [["cac","mem","good","list: up to 60 s old"]], note: "hit → value · miss → load, store, return · change → commit, delete", m: ["lending: ask the database","list: up to 60 s old","start page: a job, never empty"] },
  ],
  code: { title: 'PYTHON', name: "cache_aside.py", local: "threads", src: `import json, random, threading, time
from concurrent.futures import Future, ThreadPoolExecutor

class Store:                                                  # stands for Redis
    def __init__(self): self.d, self.broken = {}, False
    def get(self, k):
        if self.broken: raise ConnectionError("cache is gone")
        v, end = self.d.get(k, (None, 0)); return v if time.monotonic() < end else None
    def set(self, k, v, ex):
        if self.broken: raise ConnectionError("cache is gone")
        self.d[k] = (v, time.monotonic() + ex)
    def delete(self, k): self.d.pop(k, None)

class Cache:
    def __init__(self, store): self.store, self.running, self.lock, self.stats = store, {}, threading.Lock(), dict(hit=0, miss=0, error=0)
    def get(self, key, load, ttl=60, ttl_missing=5):
        try: raw = self.store.get(key)
        except ConnectionError: self.stats["error"] += 1; raw = None
        if raw is not None: self.stats["hit"] += 1; return json.loads(raw)      # 0, [] and null are answers too
        self.stats["miss"] += 1
        with self.lock:                                       # single flight: one calculates, the others wait for it
            future, mine = self.running.get(key), False
            if future is None: future = self.running[key] = Future(); mine = True
        if not mine: return future.result()
        try:
            value = load()
            try: self.store.set(key, json.dumps(value), (ttl if value is not None else ttl_missing) * random.uniform(.9, 1.1))
            except ConnectionError: self.stats["error"] += 1
            future.set_result(value); return value
        except Exception as e: future.set_exception(e); raise
        finally:
            with self.lock: del self.running[key]

queries = []
def database(name, value, seconds=0.0):
    def load(): queries.append(name); time.sleep(seconds); return value
    return load

store = Store(); cache = Cache(store)
print("free ladders:", [cache.get("v1:free:south", database("south", 0)) for _ in range(3)], "queries:", len(queries))
print("tool 99999:  ", [cache.get("v1:tool:99999", database("tool", None)) for _ in range(3)], "queries:", len(queries))

queries.clear()
with ThreadPoolExecutor(50) as pool: answers = list(pool.map(lambda _: cache.get("v1:start", database("start", 412, .1)), range(50)))
print("50 visitors at once:", set(answers), "queries:", len(queries))

store.delete("v1:start")                                      # after the commit
print("after the change:", cache.get("v1:start", database("start", 413)))
store.broken = True
print("cache is gone:", cache.get("v1:start", database("start", 413)), "| errors:", cache.stats["error"])`, out: `free ladders: [0, 0, 0] queries: 1
tool 99999:   [None, None, None] queries: 2
50 visitors at once: {412} queries: 1
after the change: 413
cache is gone: 413 | errors: 2
` },
  codes: [{ title: 'PYTHON', name: "races_and_keys.py", src: `import hashlib, json
from functools import lru_cache

# 1. why commit first and then delete: one bad and one good order
def run(order):
    db, committed, cache = {"n": 0}, {"n": 0}, {"n": 0}
    steps = {"write": lambda: db.update(n=1), "commit": lambda: committed.update(db), "delete": lambda: cache.pop("n", None),
             "reader": lambda: cache.setdefault("n", committed["n"])}
    for s in order: steps[s]()
    steps["reader"](); return f"cache {cache['n']}, database {committed['n']}"
print("delete, reader, commit:", run(["write", "delete", "reader", "commit"]))
print("commit, delete, reader:", run(["write", "commit", "delete", "reader"]))

# 2. old, but at once: the reader never waits
class Stale:
    def __init__(self, clock, later): self.clock, self.later, self.d, self.busy = clock, later, {}, set()
    def get(self, key, load, fresh=60):
        def renew(): self.d[key] = (load(), self.clock() + fresh); self.busy.discard(key)
        if key not in self.d: renew()
        elif self.clock() >= self.d[key][1] and key not in self.busy: self.busy.add(key); self.later.append(renew)
        return self.d[key][0]
now, jobs, number = [0], [], [410]
s = Stale(lambda: now[0], jobs)
def load(): number[0] += 1; return number[0]
out = [s.get("start", load)]; now[0] = 61
out += [s.get("start", load) for _ in range(3)]; print("old, at once:", out, "| jobs waiting:", len(jobs))
jobs.pop()(); print("renewed in the background:", s.get("start", load))

# 3. keys: everything that matters, in a fixed order
def key(kind, member=None, **params):
    text = json.dumps(params, sort_keys=True, separators=(",", ":"))
    return f"v3:{kind}:{'all' if member is None else f'm{member}'}:{hashlib.sha256(text.encode()).hexdigest()[:10]}"
print(key("list", page=1, sort="name") == key("list", sort="name", page=1), key("loans", 5, page=1) != key("loans", 6, page=1), key("loans", 5, page=1))

# 4. a generation: one INCR makes a whole group unreachable
gen, cached = {"north": 41}, {f"north:g41:{p}": "old" for p in range(80)}
gen["north"] += 1; print("reachable after INCR:", sum(k.startswith(f"north:g{gen['north']}:") for k in cached), "of", len(cached))

# 5. the trap of lru_cache: everybody holds the same list
@lru_cache
def districts(): return ["north", "south"]
districts().append("Ben was here"); print(districts())`, out: `delete, reader, commit: cache 0, database 1
commit, delete, reader: cache 1, database 1
old, at once: [411, 411, 411, 411] | jobs waiting: 1
renewed in the background: 412
True True v3:loans:m5:70fb018558
reachable after INCR: 0 of 80
['north', 'south', 'Ben was here']
` }, { title: 'PYTHON', name: "with_redis.py", norun: true, src: `# redis-py 8, cachetools 6, Flask (not run here)
import json, random, threading, uuid
from cachetools import TTLCache, cached
import redis

r = redis.Redis.from_url(url, decode_responses=True, socket_timeout=0.2)

@cached(TTLCache(maxsize=1000, ttl=5), lock=threading.Lock())     # layer 1: 5 seconds in the process
def free_tools(district):
    key = f"v3:free:{district}"
    try: raw = r.get(key)                                          # layer 2: Redis
    except redis.RedisError: return count_free(district)          # the page lives on without a cache
    if raw is not None:
        entry = json.loads(raw)
        if entry["fresh_until"] > time.time() or not r.set(key + ":lock", uuid.uuid4().hex, nx=True, ex=10):
            return entry["value"]                                  # fresh, or somebody else is renewing it
    value = count_free(district)                                   # layer 3: the database
    r.set(key, json.dumps({"value": value, "fresh_until": time.time() + 60}), ex=random.randint(3300, 3900))
    return value

def give_back(loan):
    loan.returned_at = now(); db.session.commit()                 # first commit
    r.delete(f"v3:free:{loan.tool.district}")                      # then delete

@bp.get("/tools")                                                  # layer 0: browser and CDN
def list_tools():
    response = jsonify(service.tools())
    response.headers["Cache-Control"] = "public, max-age=60, stale-while-revalidate=30"
    response.add_etag(); return response.make_conditional(request)

@bp.get("/my/loans")
def mine():
    response = jsonify(service.loans_of(g.user)); response.headers["Cache-Control"] = "private, no-store"; return response` }],
  quiz: [["In which order after a change?",["Delete the key, then commit","Commit, then delete the key","Only wait for the expiry"],1,"Otherwise a reader stores the old value in the gap."],["A popular key expires, and 400 visitors calculate the same thing. What helps?",["A longer key","Single flight or old values renewed in the background","More threads"],1,"Only one should calculate."],["Ben sees Mia’s loans. What was wrong with the cache?",["The expiry was too short","The member was missing in the key","Redis was full"],1,"Everything that influences the answer belongs in the key."]],
  cheat: ["Before: how often read per change, how old may it be, what happens without it? First the index, then the cache.","Cache-aside: get → hit? → otherwise load → `set(ex=…)`. `is not None`, store “not found” briefly, catch errors.","Change: commit → delete the key. And always an expiry as well.","Stampede: jitter, lock (`SET NX EX`), single flight, hand out old values and renew in the background.","Key: kind, version, **member**, sorted parameters. Never `hash()`. Groups: a counter in the key, `INCR gen:north`.","`lru_cache`: per worker, no expiry, the same object for all. `cachetools.TTLCache` with a lock.","HTTP: `public, max-age` · `private`/`no-store` for one member · `no-cache` = ask each time · ETag → 304.","Measure the hit rate per kind of key. 90 → 95 % halves the queries. Test with an empty cache."],
}),
/* == end caching-patterns-python == */
/* == duckdb-embedded == */
'duckdb-embedded': lesson({
  min: 31,
  learn: ["Say what an embedded analytical database is, and when it fits","Explain why columns are faster than rows for analysis","Read Parquet and CSV files directly with SQL","Move between DuckDB, pandas, Polars, and Arrow","Understand row groups, statistics, and pushdown","Handle data larger than memory, and one writer at a time","Choose between SQLite, DuckDB, PostgreSQL, and a warehouse"],
  met: ["Input", "Operation", "Result"],
  boxes: [["py","Your program","code","Python, one process"],["en","The engine","chart","counts in batches"],["fi","The files","list","Parquet, CSV"],["di","The database file","db","one file, one writer"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "80 million lines", h: "Which searches found nothing?", 
      p: ["Mia wants to know what people typed when the search found nothing. The answer lies in the logs: 80 million lines from two years, 6 GB, in 24 files. With `csv` and a `Counter` that takes many minutes for each question, and each new question begins from the start. With pandas she would first have to load everything, and her laptop has 16 GB of memory. Ben proposes a server with a data warehouse, a loading job at night, and an invoice every month.",
          "There is something in between. **DuckDB** is an analytical database without a server: `pip install duckdb`, `import duckdb`, done. It runs inside your Python process, like SQLite, but it is built for the opposite kind of work: not fetching one row by its key, but reading millions of rows and turning them into a small table. And it reads the files where they lie, without loading them first. This lesson shows how that can be so fast."],
      c: ["key","DuckDB: SQL for analysis, inside your process, directly on files. No server, no loading."], on: ["fi"], o: {"mem":{"l":"80 million lines","c":["80 million lines in 24 files","one SQL query","a table with 10 rows"],"hl":[2]}},
      f: [["fi","mem","good","one SQL query"]], note: "duckdb.sql(\"SELECT query, count(*) FROM 'logs/*.parquet' WHERE hits = 0 GROUP BY query\")", m: ["80 million lines in 24 files","one SQL query","a table with 10 rows"] },
    { tag: "CONCEPT", n: "In the process", h: "Where is the server?", 
      p: ["There is none. The engine is a library that is loaded with `import`, and your query runs in your own process. That has two pleasant consequences. Nothing travels over a network, and a DataFrame in memory need not be copied to somewhere else, since the engine can simply look at it. And there is nothing to install, start, or guard: it works in a notebook, in a test, in a small job in the cloud, and even in the browser.",
          "`duckdb.connect()` opens a database in memory that disappears at the end. `duckdb.connect(\"shed.duckdb\")` keeps the tables in **one file**. Use a connection with `with`, then it is closed properly. The short form `duckdb.sql(…)` uses a common connection of the whole module: practical in a notebook, but not in a library or a server, where several parts would share tables and settings. There every part gets a connection of its own."],
      c: ["key","A library, not a server. `connect()` in memory, `connect(\"file\")` in one file. Own connections in real programs."], on: ["py"], o: {"mem":{"l":"In the process","c":["PostgreSQL: program → network → server","DuckDB: program and engine in one process","nothing travels"],"hl":[2]}},
      f: [["py","mem","good","DuckDB: program and engine in one process"]], note: "with duckdb.connect(\"shed.duckdb\") as con: con.sql(\"SELECT 42\").fetchall()", m: ["PostgreSQL: program → network → server","DuckDB: program and engine in one process","nothing travels"] },
    { tag: "CONCEPT", n: "Rows or columns", h: "Why is PostgreSQL slower at counting?", 
      p: ["PostgreSQL and SQLite store **rows**: everything about loan 17 side by side. That is right for “show loan 17” and for changing it. But for “average duration by district” they have to read all the rows with all twenty columns, although two are needed. DuckDB stores **columns**: all districts together, then all durations together. It reads two of the twenty and leaves the rest on the disk.",
          "Besides, columns can be packed well, because similar things stand side by side. “north” forty thousand times becomes a list with four names and tiny numbers (*dictionary*), and “the same value 900 times” becomes one entry (*run length*). So less is read, and a processor can go through an array of equal numbers very quickly. The price: to insert or change a single row, all twenty columns have to be touched. Therefore write in large portions."],
      c: ["key","Rows: fetch and change one thing. Columns: count over many. Few columns are read, and they pack well."], on: ["en"], o: {"mem":{"l":"Rows or columns","c":["20 columns, 2 needed","rows: read everything","columns: read a tenth"],"hl":[2]}},
      f: [["en","mem","good","rows: read everything"]], note: "SELECT district, avg(days) FROM loans GROUP BY district", m: ["20 columns, 2 needed","rows: read everything","columns: read a tenth"] },
    { tag: "CONCEPT", n: "Parquet", h: "What is in such a file?", 
      p: ["**Parquet** is a file format with the same idea, and pandas, Polars, Spark, and all the warehouses understand it. The rows are divided into **row groups**, in DuckDB about 122,880 rows each, and inside each group the columns lie one after the other, packed. At the end is the **footer**: names, types, and for each column of each group where it begins, and its smallest and largest value. A reader first reads the footer and then knows where to look.",
          "A CSV on the other hand knows nothing: no types, no positions, everything is text, and whoever wants the last column has to read all of it. The 6 GB of logs become about 700 MB as Parquet, often a fifth to a tenth. Parquet files are not changed but written anew, so it is a format for finished data. The conversion is a single line, and after that each question is cheaper."],
      c: ["key","Parquet: row groups, inside them columns, at the end a footer with types, positions, minimum and maximum."], on: ["fi"], o: {"mem":{"l":"Parquet","c":["CSV: 6 GB of text, no types","COPY … TO … (FORMAT parquet)","700 MB, typed, with a footer"],"hl":[2]}},
      f: [["fi","mem","good","COPY … TO … (FORMAT parquet)"]], note: "COPY (SELECT * FROM 'logs/*.csv') TO 'logs.parquet' (FORMAT parquet, COMPRESSION zstd)", m: ["CSV: 6 GB of text, no types","COPY … TO … (FORMAT parquet)","700 MB, typed, with a footer"] },
    { tag: "CONCEPT", n: "Not reading", h: "How do you save the most time?", 
      p: ["The fastest reading is the one that does not happen. **Projection pushdown**: only the columns that occur in the query are read. **Filter pushdown**: the condition travels down to the file. With `WHERE day >= '2026-12-01'` DuckDB compares the condition with the minimum and maximum of each row group, and skips those that cannot contain anything. Then there are only a few left out of 650. `EXPLAIN ANALYZE` shows how many rows were really read.",
          "That works only if similar things lie close together. If the days are mixed at random, every group contains everything from January to December, and nothing can be skipped. So **sort** when writing, by what you filter most, usually time. And avoid `SELECT *`, since it takes the greatest advantage away. Folders help too: `year=2026/month=12/`, *hive partitioning*, lets whole files be skipped. But not too fine, for thousands of tiny files are slow again."],
      c: ["key","Read only the needed columns, skip row groups by min and max. For this, sort when writing."], on: ["en"], o: {"mem":{"l":"Not reading","c":["WHERE day >= December","650 groups, min/max compared","28 are read"],"hl":[2]}},
      f: [["en","mem","good","650 groups, min/max compared"]], note: "COPY (SELECT * FROM logs ORDER BY day) TO 'logs' (FORMAT parquet, PARTITION_BY (year, month))", m: ["WHERE day >= December","650 groups, min/max compared","28 are read"] },
    { tag: "SOLUTION", n: "Files are tables", h: "How do you ask a folder?", 
      p: ["In `FROM` you simply write a path: `FROM 'logs/*.parquet'`. DuckDB sees the ending and uses `read_parquet`. With `read_csv`, `read_json`, and `read_parquet` you can say more: `union_by_name=true` if the files have different columns, `filename=true` for a column that says where a row comes from, `hive_partitioning=true` for the folders. The `httpfs` extension also reads `https://` and `s3://`, and because of the footer it fetches only the pieces it needs from there.",
          "It can also read other databases: `ATTACH 'host=… dbname=shed' AS pg (TYPE postgres)`, and then you join a table from PostgreSQL with a Parquet file in one query. That is fine for a report, but do not let it run over the production server at noon; take a read replica. If you need the same file often, create a view, or load it with `CREATE TABLE … AS`, for its own format is still quicker."],
      c: ["key","`FROM 'folder/*.parquet'`. Options with `read_parquet(…)`. Also https, S3, PostgreSQL, and SQLite."], on: ["fi"], o: {"mem":{"l":"Files are tables","c":["24 files, no import","FROM 'logs/*.parquet'","one table"],"hl":[2]}},
      f: [["fi","mem","good","FROM 'logs/*.parquet'"]], note: "SELECT * FROM read_parquet('logs/*/*.parquet', hive_partitioning=true, union_by_name=true)", m: ["24 files, no import","FROM 'logs/*.parquet'","one table"] },
    { tag: "SOLUTION", n: "DataFrames", h: "What about pandas and Polars?", 
      p: ["If you have a DataFrame called `tools`, then `duckdb.sql(\"SELECT * FROM tools\")` works: DuckDB finds no table of this name and looks among your Python variables (*replacement scan*). Back it goes with `.df()` for pandas, `.pl()` for Polars, `.arrow()` for Arrow, and `.fetchall()` for ordinary tuples. In between lies **Arrow**, a common layout of columns in memory, so that many kinds of data need not be copied at all.",
          "So it is no “either or”. Large joins and groupings in SQL, then the small result to pandas for the drawing. The finding of variables by name is convenient but invisible: rename the variable, and the query breaks, and no editor notices. In real programs register explicitly, `con.register(\"tools\", df)`. And `con.sql(…)` returns a *relation* that computes nothing yet; you can build further on it, and only fetching starts the work."],
      c: ["key","`FROM df` works. Back with `.df()`, `.pl()`, `.arrow()`. In real programs `con.register`."], on: ["py"], o: {"mem":{"l":"DataFrames","c":["df with 5 million rows","duckdb.sql(\"… FROM df GROUP BY …\")",".df() with 12 rows"],"hl":[2]}},
      f: [["py","mem","good","duckdb.sql(\"… FROM df GROUP BY …\")"]], note: "top = con.sql(\"SELECT district, count(*) AS n FROM loans GROUP BY ALL\").pl()", m: ["df with 5 million rows","duckdb.sql(\"… FROM df GROUP BY …\")",".df() with 12 rows"] },
    { tag: "CONCEPT", n: "In batches, on all cores", h: "Why is it so fast without a server?", 
      p: ["A Python loop handles one value at a time, and with each one it checks the type anew. DuckDB handles **vectors** of 2,048 values: one check, then a tight loop in C++ that fits into the fast memory of the processor. In addition each row group can be given to another core: every core counts its part, and at the end the partial results are put together. For that a count needs only a sum, and an average the sum **and** the number.",
          "And if the data does not fit into memory? Reading happens in a stream, so 100 GB with a small result are no problem. Only sorting, large joins, and groupings with many keys have to remember much; these write parts to the disk (*spilling*). By default DuckDB takes 80 % of the memory. In a container set `memory_limit` and `threads` yourself, and a `temp_directory` with enough room, or the system ends the process."],
      c: ["key","Vectors instead of single values, all cores, partial results merged. In containers set `memory_limit`."], on: ["en"], o: {"mem":{"l":"In batches, on all cores","c":["4 cores, 4 parts","(sum, number) from each","the average from the merged parts"],"hl":[2]}},
      f: [["en","mem","good","(sum, number) from each"]], note: "con.sql(\"SET memory_limit = '4GB'; SET threads = 4; SET temp_directory = '/tmp/duck'\")", m: ["4 cores, 4 parts","(sum, number) from each","the average from the merged parts"] },
    { tag: "CONCEPT", n: "Convenient SQL", h: "What does DuckDB have that others lack?", 
      p: ["Many small things that you will miss elsewhere. `GROUP BY ALL` groups by everything that is not aggregated. `SELECT * EXCLUDE (password)` leaves columns out. `FROM loans` alone is enough. `SUMMARIZE loans` shows minimum, maximum, share of NULL, and the number of different values for each column, the best first look at unknown data. `QUALIFY` filters after a window function, so that “the three most frequent per month” needs no subquery.",
          "For times there is the `ASOF JOIN`: to each event the last earlier price. For estimates `approx_count_distinct`, which counts visitors quickly with an error of a few percent. Lists and structures are ordinary types, with `unnest` you turn them into rows. All this is comfortable, but not standard: whoever wants to take a query to PostgreSQL later has to rewrite it. For analyses this rarely matters. **Values** go in as parameters here too, never into the text."],
      c: ["key","`SUMMARIZE`, `GROUP BY ALL`, `EXCLUDE`, `QUALIFY`, `ASOF JOIN`. And values always as parameters."], on: ["en"], o: {"mem":{"l":"Convenient SQL","c":["each month its three top searches","row_number() … QUALIFY … <= 3","no subquery"],"hl":[2]}},
      f: [["en","mem","good","row_number() … QUALIFY … <= 3"]], note: "con.execute(\"SELECT * FROM loans WHERE district = ? AND days > ?\", [\"north\", 7])", m: ["each month its three top searches","row_number() … QUALIFY … <= 3","no subquery"] },
    { tag: "PROBLEM", n: "One writer", h: "Why is the file locked?", 
      p: ["Ben likes DuckDB so much that he wants to put it behind the web application. Four worker processes open `shed.duckdb`, and three of them get an `IOException`: *Could not set lock on file*. A database file belongs to **one** process that writes; or several processes may read, if all of them open it with `read_only=True`. Within the process several threads can work, each with its own `con.cursor()`, and two that change the same row get a conflict error.",
          "That is no weakness but the plan: DuckDB is not meant for many small changes from many sides. Each single `INSERT` is a transaction of its own and touches all columns, a loop with `executemany` over a million rows takes very long. Load portions: from a file, from a DataFrame, or with `INSERT … SELECT`. And the lending of tools stays in PostgreSQL. DuckDB gets a copy each night as Parquet, and there everybody may ask as much as they like."],
      c: ["warn","One writing process per file, or many reading ones. Load in portions, never row by row."], bad: ["di"], o: {"mem":{"l":"One writer","c":["4 worker processes open the file","“Could not set lock”","nightly Parquet, read_only=True"],"hl":[2]}},
      f: [["di","mem","bad","“Could not set lock”"]], note: "con.execute(\"INSERT INTO loans SELECT * FROM df\")   # not a loop of single INSERTs", m: ["4 worker processes open the file","“Could not set lock”","nightly Parquet, read_only=True"] },
    { tag: "PROBLEM", n: "Guessed types", h: "Why is the postcode wrong?", 
      p: ["With CSV DuckDB guesses separators and types from a sample of 20,480 rows. Mostly that is right, but “01067” may turn into 1067, and in line 3,000,000 stands “n/a” where only numbers came before: *Conversion Error*. For anything that runs regularly give the **types** yourself: `types={'postcode': 'VARCHAR'}`, `nullstr='n/a'`. `store_rejects=true` collects bad lines in a table instead of ending, and you should look into this table, otherwise lines disappear silently.",
          "The second danger: SQL here may read **files**. If users can enter SQL or parts of it, `SELECT * FROM read_text('/etc/passwd')` is a query like any other, and `COPY … TO` can write. So never open DuckDB for foreign SQL without locking it: `enable_external_access = false`, limits for memory and threads, and `lock_configuration = true`, so that nobody turns that back. A process with few rights around it is better still."],
      c: ["warn","Give the types for CSV yourself. And foreign SQL can read files: switch external access off."], bad: ["fi"], o: {"mem":{"l":"Guessed types","c":["“01067” in the CSV","guessed as a number: 1067","types={'postcode': 'VARCHAR'}"],"hl":[2]}},
      f: [["fi","mem","bad","guessed as a number: 1067"]], note: "SET enable_external_access = false; SET lock_configuration = true", m: ["“01067” in the CSV","guessed as a number: 1067","types={'postcode': 'VARCHAR'}"] },
    { tag: "INTERVIEW", n: "Which one?", h: "When DuckDB, and when not?", 
      p: ["“SQLite, DuckDB, PostgreSQL, warehouse: when do you take which?” SQLite: embedded, many small reads and writes, in an app or a device. DuckDB: embedded, big questions over many rows, by one person or one job. PostgreSQL: many users change at the same time, with rights and backups. A warehouse such as BigQuery or Snowflake: many teams, very many terabytes, central rights. Between DuckDB and the warehouse there is much more room than most people think, as a single machine manages hundreds of gigabytes today.",
          "“And pandas or Polars?” Polars is just as fast and has expressions instead of SQL; choose what the team reads more easily. pandas for small data and everything around drawing and learning. “Your query over Parquet is slow. What do you check?” `EXPLAIN ANALYZE`: are too many columns read? Do the filters skip row groups, so is the data sorted? Thousands of small files? Is the memory running over to the disk? And does the network read from S3 each time?"],
      c: ["key","SQLite: small and many. DuckDB: large questions, one process. PostgreSQL: many writers. Warehouse: many teams."], on: ["py"], o: {"mem":{"l":"Which one?","c":["slow query on Parquet","columns? sorted? tiny files? spilling?","EXPLAIN ANALYZE"],"hl":[2]}},
      f: [["py","mem","good","columns? sorted? tiny files? spilling?"]], note: "con.sql(\"EXPLAIN ANALYZE SELECT query, count(*) FROM 'logs/*.parquet' WHERE hits = 0 GROUP BY ALL\")", m: ["slow query on Parquet","columns? sorted? tiny files? spilling?","EXPLAIN ANALYZE"] },
    { tag: "RECAP", n: "The module in one picture", h: "Which store for which question?", 
      p: ["DuckDB brings the analysis into your process. Columns instead of rows, Parquet with a footer, and the best trick is not to read: few columns, sorted data, skipped groups. Files and DataFrames are tables, the result goes back with `.df()` or `.pl()`. Load in portions, one writer per file, types given for CSV, and foreign SQL only behind locked doors.",
          "And with that the shed has a place for each question. **PostgreSQL** holds the truth. **Redis** answers what is asked a thousand times and guards limits and locks. **MongoDB** suits things of changing shape. A **search engine** finds what people mean. **DuckDB** says what it all adds up to. Each additional store costs care and has to be kept in step, so the best answer is often: PostgreSQL, and nothing else yet. Mia’s list, by the way, had “leaf blower” at the top. The shed has bought one."],
      c: ["key","PostgreSQL is the truth. Everything else is a copy for one kind of question, and has to earn its place."], on: ["di"], o: {"mem":{"l":"The module in one picture","c":["“leaf blower”, 41,000 searches without a result","one query, 2 seconds","the shed buys one"],"hl":[2]}},
      f: [["di","mem","good","one query, 2 seconds"]], note: "truth: PostgreSQL · quick: Redis · shape: MongoDB · find: search · count: DuckDB", m: ["“leaf blower”, 41,000 searches without a result","one query, 2 seconds","the shed buys one"] },
  ],
  code: { title: 'PYTHON', name: "column_file.py", src: `# A tiny Parquet: row groups, columns, dictionary, footer with min and max
import csv, io, json, random
from array import array
from collections import Counter

random.seed(7)
WORDS = ["drill", "ladder", "leaf blower", "hedge trimmer", "saw", "tile cutter"]
NAMES = ["day", "query", "hits", "ms"]
rows = []
for i in range(40_000):
    q = random.choices(WORDS, [30, 20, 9, 12, 25, 4])[0]
    rows.append((i * 365 // 40_000, q, 0 if q in ("leaf blower", "tile cutter") else random.randrange(1, 9), random.randrange(2000)))

def write(rows, size=4000):
    out, groups = bytearray(), []
    for start in range(0, len(rows), size):
        group = {}
        for name, values in zip(NAMES, zip(*rows[start:start + size])):
            different = sorted(set(values)); small = len(different) <= 256          # few values: a dictionary and 1 byte each
            data = bytes(map({w: i for i, w in enumerate(different)}.get, values)) if small else array("I", values).tobytes()
            group[name] = {"at": len(out), "size": len(data), "min": different[0], "max": different[-1], "words": different if small else None}
            out += data
        groups.append(group)
    footer = json.dumps(groups).encode()
    return bytes(out) + footer + len(footer).to_bytes(4, "little")

class File:
    def __init__(self, data): self.data, self.read, self.groups = data, 0, 0
    def get(self, at, size): self.read += size; return self.data[at:at + size]
    def scan(self, columns, column, low, high):
        n = len(self.data); size = int.from_bytes(self.get(n - 4, 4), "little")
        for g in json.loads(self.get(n - 4 - size, size)):
            if g[column]["max"] < low or g[column]["min"] > high: continue          # skipped without reading
            self.groups += 1; found = []
            for c in columns:
                raw = self.get(g[c]["at"], g[c]["size"]); words = g[c]["words"]
                found.append([words[b] for b in raw] if words else array("I", raw))
            yield from zip(*found)

def question(file):                                                                # searches without a result in December
    return Counter(q for day, q, hits in file.scan(["day", "query", "hits"], "day", 334, 364) if hits == 0 and day >= 334)

text = io.StringIO(); csv.writer(text).writerows(rows); csv_size = len(text.getvalue())
def show(title, rows):
    f = File(write(rows)); result = question(f)
    print(f"{title:9} file {len(f.data):>7,} · read {f.read:>7,} bytes = {f.read / csv_size:5.1%} of the CSV · {f.groups} of 10 groups · {result.most_common()}")
print(f"CSV       file {csv_size:>7,} · read all of it for each question")
show("sorted", rows)
mixed = rows[:]; random.shuffle(mixed); show("mixed", mixed)`, out: `CSV       file 742,414 · read all of it for each question
sorted    file 285,775 · read  17,775 bytes =  2.4% of the CSV · 1 of 10 groups · [('leaf blower', 309), ('tile cutter', 140)]
mixed     file 404,080 · read 244,080 bytes = 32.9% of the CSV · 10 of 10 groups · [('leaf blower', 309), ('tile cutter', 140)]
` },
  codes: [{ title: 'PYTHON', name: "sql_on_files.py", src: `# The same ideas with the standard library: files as tables, top per group, partial results
import csv, glob, os, sqlite3, tempfile

with tempfile.TemporaryDirectory() as folder:
    for month, lines in {"11": [("leaf blower", 0, "01067"), ("drill", 4, "01069"), ("tile cutter", 0, "01067")],
                         "12": [("leaf blower", 0, "01069"), ("leaf blower", 0, "01067"), ("saw", 2, "01067"), ("tile cutter", 0, "n/a")]}.items():
        with open(os.path.join(folder, f"2026-{month}.csv"), "w", newline="") as f:
            csv.writer(f).writerows([("query", "hits", "postcode"), *lines])

    def read_csv(db, table, pattern, types):
        db.execute(f"CREATE TABLE {table} (month TEXT, {', '.join(f'{c} {t}' for c, t in types.items())})")
        for path in sorted(glob.glob(os.path.join(folder, pattern))):
            with open(path, newline="") as f:
                db.executemany(f"INSERT INTO {table} VALUES (?{', ?' * len(types)})", ([os.path.basename(path)[5:7], *r.values()] for r in csv.DictReader(f)))

    db = sqlite3.connect(":memory:")
    read_csv(db, "logs", "*.csv", {"query": "TEXT", "hits": "INTEGER", "postcode": "TEXT"})
    read_csv(db, "guessed", "*.csv", {"query": "TEXT", "hits": "INTEGER", "postcode": "INTEGER"})
    print("postcodes given:", [r[0] for r in db.execute("SELECT DISTINCT postcode FROM logs ORDER BY 1")])
    print("and guessed:    ", [r[0] for r in db.execute("SELECT DISTINCT postcode FROM guessed ORDER BY 1")])
    top = """SELECT month, query, n FROM (SELECT month, query, count(*) AS n, row_number() OVER (PARTITION BY month ORDER BY count(*) DESC, query) AS place
             FROM logs WHERE hits = 0 GROUP BY month, query) WHERE place <= 1"""     # DuckDB: QUALIFY place <= 1, no subquery
    print("top per month:", db.execute(top).fetchall())
    db.close()

# Several cores: each counts its part, then the parts are merged
def partial(values): return len(values), sum(values)
def merge(a, b): return a[0] + b[0], a[1] + b[1]
parts = [[1, 2, 3], [10], [4, 4]]
total = (0, 0)
for p in parts: total = merge(total, partial(p))
print("average:", total[1] / total[0], "| wrong, average of averages:", round(sum(sum(p) / len(p) for p in parts) / 3, 2))`, out: `postcodes given: ['01067', '01069', 'n/a']
and guessed:     [1067, 1069, 'n/a']
top per month: [('11', 'leaf blower', 1), ('12', 'leaf blower', 2)]
average: 4.0 | wrong, average of averages: 5.33
` }, { title: 'PYTHON', name: "with_duckdb.py", norun: true, src: `# duckdb 2.0 (not run here)
import duckdb

duckdb.sql("SUMMARIZE SELECT * FROM 'logs/2026-12.csv'").show()                    # the first look

with duckdb.connect() as con:
    con.execute("SET memory_limit = '4GB'")
    con.execute("""COPY (SELECT *, year(at) AS year, month(at) AS month
                         FROM read_csv('logs/*.csv', types = {'postcode': 'VARCHAR'}, nullstr = 'n/a') ORDER BY at)
                   TO 'lake/logs' (FORMAT parquet, COMPRESSION zstd, PARTITION_BY (year, month), OVERWRITE_OR_IGNORE)""")

    con.execute("CREATE VIEW logs AS FROM read_parquet('lake/logs/*/*/*.parquet', hive_partitioning = true)")
    top = con.execute("""SELECT month, query, count(*) AS n, count(DISTINCT visitor) AS people
                         FROM logs WHERE hits = 0 AND year = ?
                         GROUP BY ALL
                         QUALIFY row_number() OVER (PARTITION BY month ORDER BY n DESC) <= 3
                         ORDER BY month, n DESC""", [2026]).df()                    # or .pl(), .arrow(), .fetchall()

    con.register("tools", tools_df)                                                # a DataFrame, named explicitly
    con.sql("SELECT t.name, count(*) AS n FROM logs l JOIN tools t ON l.clicked = t.id GROUP BY ALL").show()

    con.execute("ATTACH 'dbname=shed host=replica' AS pg (TYPE postgres, READ_ONLY)")
    con.sql("SELECT d.name, count(*) FROM logs l JOIN pg.public.districts d ON d.postcode = l.postcode GROUP BY ALL").show()
    print(con.sql("EXPLAIN ANALYZE SELECT count(*) FROM logs WHERE at >= DATE '2026-12-01'").fetchall()[0][1])

with duckdb.connect("report.duckdb", read_only=True) as con:                       # many processes may read
    cursor = con.cursor()                                                          # one for each thread` }],
  quiz: [["What kind of work is DuckDB built for?",["Many users changing single rows","Reading many rows and turning them into a small result","Passing on messages"],1,"An analytical database that runs inside your process."],["Why does it help to sort a Parquet file by day?",["The file is prettier","Then it can be changed","Row groups can be skipped by their minimum and maximum"],2,"If the days are mixed, each group contains everything."],["Four processes want to write into one `.duckdb` file. What happens?",["Only one can open it for writing","All of them write, the last one wins","It becomes a server"],0,"Or all of them open it with read_only=True."]],
  cheat: ["`duckdb.connect()` in memory, `connect(\"x.duckdb\")` one file. A library in your process, no server.","Columns: only the needed ones are read, and they pack well. Bad for changing single rows.","Parquet: row groups, columns, footer with min/max. Sort by what you filter; no `SELECT *`.","`FROM 'logs/*.parquet'`, `read_csv(…, types = {…})`, `union_by_name`, `hive_partitioning`.","`FROM df`, back with `.df()`, `.pl()`, `.arrow()`. In programs `con.register(\"name\", df)`.","`SUMMARIZE`, `GROUP BY ALL`, `EXCLUDE`, `QUALIFY`, `ASOF JOIN`, `EXPLAIN ANALYZE`.","One writing process or many with `read_only=True`; per thread `con.cursor()`. Load in portions.","Containers: `memory_limit`, `threads`, `temp_directory`. Foreign SQL: `enable_external_access = false`."],
}),
/* == end duckdb-embedded == */
};
