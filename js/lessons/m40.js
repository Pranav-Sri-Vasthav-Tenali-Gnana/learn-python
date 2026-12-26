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
};
