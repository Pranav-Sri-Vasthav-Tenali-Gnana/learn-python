export default {
/* == redis-python == */
'redis-python': [
  ["m", "Why is a single command in Redis atomic?", ["One thread carries out the commands one after the other","Every key has a lock","The client waits for all others","Commands are written to the disk first"], 0, "So nobody can get in between one command."],
  ["m", "What is dangerous about `KEYS *` in production?", ["It deletes the keys","It returns only 100 keys","It goes through all the keys and blocks every client meanwhile","It changes the expiry"], 2, "`SCAN` returns small portions and lets others in between."],
  ["m", "Which type fits “the ten members with the most loans”?", ["List","Sorted set","Set","String"], 1, "ZINCRBY to count, ZREVRANGE for the best."],
  ["m", "When is a hash better than JSON in a string?", ["Always","If the object is larger than 1 MB","If you need lists inside","If single fields are read or changed separately"], 3, "With JSON you would have to read, change and write back the whole object."],
  ["m", "What does `r.get(\"name\")` return without `decode_responses=True`?", ["bytes","str","A Redis object","A list"], 0, "So the comparison with a text is False."],
  ["m", "What happens at `r.set(\"lent\", True)`?", ["\"True\" is stored","1 is stored","`DataError`","The key is deleted"], 2, "Only bytes, str, int and float can be sent."],
  ["m", "When does `redis.Redis(host=\"wrong\")` show the mistake?", ["At once","At the first command","Never","At import"], 1, "So a `ping()` at the start is useful."],
  ["m", "What does a pipeline with `transaction=False` give you?", ["Rollback","Several threads","Compression","Fewer trips through the network"], 3, "Other clients may get in between, though."],
  ["m", "What do MULTI and EXEC promise?", ["No other client gets in between the commands","A rollback after errors","That results can be used on the way","That nothing is lost in a crash"], 0, "Errors do not stop the other commands."],
  ["m", "“If more than 0 are free, take one away.” What is the right way?", ["GET, then `if` in Python, then DECR","MULTI, GET, DECR, EXEC","A Lua script, or WATCH","A pipeline without a transaction"], 2, "In a pipeline you get the answers only at the end, so you cannot decide in between."],
  ["m", "What does WatchError mean?", ["The key does not exist","Somebody changed the watched key, and nothing has been carried out","The server is too slow","The script has a mistake"], 1, "Read again, decide again, try again."],
  ["m", "Why should values go to ARGV and not into the text of the script with an f-string?", ["ARGV is typed","Otherwise the script is read only","Lua knows no texts","Otherwise each call is a new script, and foreign text becomes code"], 3, "Redis stores each different script text."],
  ["m", "`r.set(\"free\", 5, ex=60)` and afterwards `r.set(\"free\", 4)`. What about the expiry?", ["It is gone, the key stays for ever","It begins anew at 60","It goes on running","An error is raised"], 0, "`keepttl=True` keeps it."],
  ["m", "What does `ttl(key)` return if the key does not exist?", ["0","None","-2","-1"], 2, "-1 means: exists, without an expiry."],
  ["m", "Memory is full, and the policy is `noeviction`. What happens?", ["The oldest keys are deleted","Write commands fail with an error","Redis stops","Redis writes to the disk"], 1, "That is the default. For caches choose allkeys-lru or allkeys-lfu."],
  ["m", "Why should cache and queue not share one Redis instance?", ["They need different clients","Queues need more threads","The names would clash","The cache may throw things away, the queue must not, and the policy holds for the whole instance"], 3, "Two instances with two settings."],
  ["m", "The default settings write snapshots only. What can be lost in a crash?", ["The changes since the last snapshot, perhaps minutes","Nothing","At most one command","All the data always"], 0, "AOF with everysec reduces it to about one second."],
  ["m", "What are the curly brackets for in `{tool:7}:free`?", ["They mark JSON","They make the key temporary","In a cluster only that part decides on the slot, so related keys stay together","They are a placeholder"], 2, "Scripts and transactions need all their keys in one slot."],
  ["m", "How many clients does a web application create?", ["One per request","One per process, with a pool behind it","One per key","One per command"], 1, "Making new connections all the time costs more than the commands."],
  ["m", "Which setting protects the site when Redis hangs?", ["decode_responses","maxmemory","appendonly","socket_timeout"], 3, "Without a limit all threads wait, although it was only the cache."],
  ["o", `d = {}
def incr(k): d[k] = str(int(d.get(k, "0")) + 1); return int(d[k])
a = incr("n"); incr("n")
print(type(a).__name__, type(d["n"]).__name__, d["n"] == 2, d["n"] == "2")`, ["int int True False","str str False True","int str False True","int str True False"], 2, "INCR returns a number, GET returns text."],
  ["o", `def pipeline(d, commands):
    out = []
    for op, k, *a in commands:
        try:
            if op == "set": d[k] = a[0]; out.append(True)
            else: d[k] = int(d[k]) + 1; out.append(d[k])
        except ValueError as e: out.append("ERR")
    return out
d = {}
print(pipeline(d, [("set", "a", 1), ("set", "n", "Drill"), ("incr", "n"), ("incr", "a")]), d)`, ["[True, True, 'ERR', 2] {'a': 2, 'n': 'Drill'}","[True, True, 'ERR'] {'a': 1, 'n': 'Drill'}","['ERR'] {}","[True, True, 'ERR', 'ERR'] {'a': 1, 'n': 'Drill'}"], 0, "The error does not stop the others, and nothing is rolled back."],
  ["o", `def ms(commands, trips, way=0.5, work=0.002): return round(trips * way + commands * work, 1)
print(ms(1000, 1000), ms(1000, 1), ms(1000, 10))`, ["502.0 502.0 502.0","2.0 2.5 7.0","500.0 0.5 5.0","502.0 2.5 7.0"], 3, "Ten portions of 100 are nearly as good as one, and gentler on the memory."],
  ["o", `end, d, now = {}, {}, 0
def set_(k, v, ex=None):
    d[k] = v; end.pop(k, None)
    if ex: end[k] = now + ex
def ttl(k): return -2 if k not in d else end[k] - now if k in end else -1
set_("a", 1, ex=60); now = 10; x = ttl("a"); set_("a", 2)
print(x, ttl("a"), ttl("b"))`, ["50 50 -2","50 -1 -2","50 -1 None","60 0 -1"], 1, "The second SET deletes the expiry."],
  ["o", `z = {}
for who in ["mia", "ben", "mia", "zoe", "ben", "mia"]: z[who] = z.get(who, 0) + 1
top = sorted(z, key=lambda m: (z[m], m), reverse=True)
print(top[:2], top.index("zoe"))`, ["['ben', 'mia'] 0","['mia', 'zoe'] 1","['mia', 'ben'] 2","['mia', 'ben'] 3"], 2, "ZREVRANGE and ZREVRANK; the ranks begin with 0."],
  ["o", `north, south = {"mia", "ben", "zoe"}, {"ben", "zoe", "tom"}
print(len(north & south), sorted(north - south), "tom" in north, len(north | south))`, ["2 ['mia'] False 4","2 ['tom'] False 6","4 ['mia'] True 2","2 ['mia', 'tom'] False 4"], 0, "SINTER, SDIFF, SISMEMBER and SUNION do that in the server."],
  ["o", `from collections import deque
q = deque()
for x in ("a", "b", "c"): q.appendleft(x)
first = q.pop(); q.appendleft("d")
print(first, list(q), len(q))`, ["c ['d', 'b', 'a'] 3","a ['c', 'b', 'd'] 3","c ['d', 'c', 'b'] 3","a ['d', 'c', 'b'] 3"], 3, "LPUSH on the left and RPOP on the right: first in, first out."],
  ["o", `state = {"free": 1, "version": 1}
def take(read_version, free):
    if state["version"] != read_version: return "WatchError"
    if free < 1: return "none left"
    state["free"] -= 1; state["version"] += 1; return "got it"
mia = (state["version"], state["free"]); ben = (state["version"], state["free"])
print(take(*mia), take(*ben), take(state["version"], state["free"]))`, ["got it got it none left","got it WatchError none left","got it none left none left","WatchError WatchError got it"], 1, "Ben tries again and then sees that nothing is free."],
  ["o", `def tag(key):
    a = key.find("{"); b = key.find("}", a + 1)
    return key[a + 1:b] if a >= 0 and b > a + 1 else key
print(tag("{tool:7}:free") == tag("{tool:7}:queue"), tag("tool:7:free"), tag("x{}y"))`, ["True 7 x{}y","False tool:7:free {}","True tool:7:free x{}y","True tool:7:free"], 2, "An empty pair of brackets does not count, then the whole name decides."],
  ["o", `from collections import OrderedDict
class Lru(OrderedDict):
    def read(self, k): self.move_to_end(k); return self[k]
    def write(self, k, v, limit=3):
        self[k] = v; self.move_to_end(k)
        if len(self) > limit: self.popitem(last=False)
c = Lru()
for k in "abc": c.write(k, 1)
c.read("a"); c.write("d", 1); c.write("e", 1)
print(list(c))`, ["['a', 'd', 'e']","['c', 'd', 'e']","['a', 'b', 'e']","['b', 'd', 'e']"], 0, "What was read last stays. b and c have not been used for the longest time."],
  ["o", `def encode(*args): return b"*%d\\r\\n" % len(args) + b"".join(b"$%d\\r\\n%s\\r\\n" % (len(a), a) for a in (str(x).encode() for x in args))
print(encode("GET", "ä"))`, ["b'*2\\r\\n$3\\r\\nGET\\r\\n$1\\r\\n\\xc3\\xa4\\r\\n'","b'GET \\xc3\\xa4\\r\\n'","b'*3\\r\\n$3\\r\\nGET\\r\\n$2\\r\\n\\xc3\\xa4\\r\\n'","b'*2\\r\\n$3\\r\\nGET\\r\\n$2\\r\\n\\xc3\\xa4\\r\\n'"], 3, "The protocol states lengths in bytes, and ä has two. So values may contain anything."],
  ["o", `import redis
r = redis.Redis(host="nowhere.invalid")
p = r.pipeline()
a = p.set("a", 1).incr("a")
print(a is p, len(p), p.explicit_transaction, bool(p.transaction))`, ["False 0 False True","True 2 False True","True 0 True True","True 2 True False"], 1, "No connection yet: the commands are only collected. transaction=True is the default.", {"lib":"redis 6.2"}],
  ["t", "What is Redis good for, and what is it not good for?", "For everything that has to be quick, is simple in its structure, and may be calculated anew: caches, counters, ranked lists, sessions, limits, short queues, locks for a while. One command takes microseconds, and there are finished structures with atomic operations. It is not good as the only place for important data, because after a crash some of it may be missing and replicas lag behind. Queries over several fields, relations and reports belong in a relational database. Everything has to fit into memory, which is more expensive than the disk. So the truth stands in PostgreSQL, and Redis is the quick copy beside it."],
  ["t", "Explain the difference between a pipeline, a transaction and a Lua script.", "A pipeline collects commands and sends them in one trip; it saves time, but others may get in between. A transaction with MULTI and EXEC runs its commands in one piece without anybody in between; but there is no rollback after errors, and I cannot decide by an answer, because the answers come only at the end. With WATCH I can read first, and the transaction is refused if the key has changed, then I repeat. A Lua script runs in the server as one command, may read and decide, and needs one trip. It must be short, since everybody waits meanwhile."],
  ["t", "How do you find out why Redis code in an application is slow?", "First I count the trips per request, since the way through the network costs a hundred times more than the command. A loop with single GETs becomes MGET or a pipeline. Then I look at the SLOWLOG in the server for commands that go through many elements, such as KEYS, SMEMBERS or HGETALL on large keys, and for long scripts, because they hold up all the others. I look for very large keys and values. Then I check whether the client is created per request instead of once with a pool, and whether the memory is full so that Redis is busy with throwing things away."],
  ["t", "What do you have to bear in mind about expiry times?", "Every key that may be forgotten gets one, otherwise the memory fills up over the months. A SET without an expiry deletes the old one, while INCR and HSET leave it alone. Counters with a window need INCR and EXPIRE in one transaction or in a script, otherwise the counter may live for ever after a crash. If many keys are written at the same time, I scatter the times a little, so that they do not all end in the same second. TTL shows -1 for no expiry and -2 for a missing key. Expired keys are removed at access and little by little in the background."],
  ["t", "Which data can be lost with Redis, and how do you deal with that?", "With snapshots alone everything since the last one is lost, that may be many minutes. With the append-only file and fsync every second it is about one second. Replication is asynchronous, so when the main server fails, confirmed commands may be missing on the new one; WAIT reduces that but does not exclude it. And with an eviction policy keys disappear on purpose. So I write important things to the database first and see to it that Redis can be filled again. If it holds something of its own, such as sessions or a queue, I choose AOF, noeviction and a replica, and I test the restart."],
  ["t", "How do you choose the right type in Redis?", "I start from the question that has to be answered. A single value or counter: string. An object of which I need single fields: hash. A queue, first in first out: list, or a stream if several readers must confirm. “Is it in there?” and intersections: set. Order by a number, ranked lists, time windows, appointments: sorted set. Counting many distinct visitors roughly: HyperLogLog. I look at the effort of the commands, avoid collections with millions of entries, and think about the expiry, which normally holds for the whole key."],
  ["t", "How do you name keys, and why does that matter?", "Redis has no tables, so the names carry the order. I write from the general to the special with colons, for example app, kind, number, part, and I build the names in one place with functions. For cached things I include a version, so that a new format does not meet old values. Never do I take unchecked user input without a limit on its length. In a cluster I put the common part into curly brackets, so that keys used together in a script or a transaction lie on the same server. With a prefix I can find and count keys by SCAN, but I never delete with KEYS."],
  ["t", "How do you use redis-py properly in a web application?", "I create one client per process at the start; behind it is a pool that threads may share. I set decode_responses for text, short timeouts for connection and answer, and a sensible number of repetitions. In an async application I take redis.asyncio and close it at the end. Pipelines and PubSub objects are not shared. Blocking commands get their own client with a longer limit. I catch RedisError at places where the application can do without the answer, and count it. In tests I use a real Redis in a container, or a fake one for simple cases."],
  ["t", "What does `maxmemory-policy` do, and what do you choose?", "It decides what happens when the limit of the memory is reached. With noeviction, the default, write commands fail, and nothing is lost: right for queues, sessions and locks. allkeys-lru throws away what has not been used for the longest time, allkeys-lfu what is used most rarely: right for a cache. The volatile variants only consider keys with an expiry. As the setting holds for the whole instance, I separate cache and permanent data into two instances. I watch the number of evicted keys and the hit rate, because if much is thrown away early, the cache is too small."],
  ["t", "Redis works with one thread. What follows for you as a developer?", "Every command and every script is atomic, so counters and conditional writes need no locks of their own. But no command may take long, because everybody else waits. I avoid commands over large collections, take SCAN instead of KEYS, UNLINK instead of DEL for large keys, and keep scripts short. One core is the limit, so for more throughput I distribute the keys over a cluster, and then related keys need a common part in brackets. More threads in my program do not make Redis faster, but fewer trips do. Newer versions use additional threads for the network, but the commands remain one after the other."],
  ["c", "A pipeline with portions", "Write `fetch(keys, send, size=500)`. `send(keys)` stands for one trip: it takes a list of at most `size` keys and returns their values (or None) in the same order. `fetch` returns a dict from key to value, **only for keys that exist** (value not None), in the order of the first appearance in `keys`. Each key is asked for only once, even if it occurs several times. `keys` may be any iterable. No trip if there is nothing to ask. If `send` returns the wrong number of answers, raise `RuntimeError`.", `def fetch(keys, send, size=500):
    return {k: send([k])[0] for k in keys}`, `db = {f"k{i}": i for i in range(0, 1200, 2)}
trips = []
def send(keys): assert isinstance(keys, list) and len(keys) <= 500; trips.append(len(keys)); return [db.get(k) for k in keys]
r = fetch((f"k{i}" for i in range(1200)), send)
assert trips == [500, 500, 200], trips
assert len(r) == 600 and r["k0"] == 0 and "k1" not in r and list(r)[:3] == ["k0", "k2", "k4"]
trips.clear(); assert fetch([], send) == {} and trips == []
assert list(fetch(["k4", "k2", "k4", "x", "k2"], send)) == ["k4", "k2"] and trips == [3]
trips.clear(); fetch([f"k{i}" for i in range(500)], send); assert trips == [500], "no empty trip at the end"
trips.clear(); assert fetch(["k0", "k2", "k4"], send, size=2) == {"k0": 0, "k2": 2, "k4": 4} and trips == [2, 1]
try: fetch(["a", "b"], lambda ks: [1]); assert False
except RuntimeError: pass`, `def fetch(keys, send, size=500):
    unique = list(dict.fromkeys(keys))
    result = {}
    for start in range(0, len(unique), size):
        part = unique[start:start + size]
        values = send(part)
        if len(values) != len(part):
            raise RuntimeError(f"{len(part)} keys, but {len(values)} answers")
        result.update((k, v) for k, v in zip(part, values) if v is not None)
    return result`],
  ["c", "A small key-value store", "Write the class `Store(clock)` with `set(k, v, ex=None, nx=False, xx=False, keepttl=False)`, `get(k)`, `incr(k, by=1)`, `ttl(k)`, `delete(*keys)`. Values are stored as text. `set` returns True, or None if `nx` (only if missing) or `xx` (only if present) prevents it. It accepts only str, int and float, but not bool, otherwise `TypeError`. A new value removes the expiry unless `keepttl` is true or `ex` is given. A key has expired when `clock() >= end`; then it behaves in every respect as if it were missing. `incr` returns an int, begins at 0, keeps the expiry, and raises `ValueError` if the value is not a whole number (nothing changes). `ttl`: -2 missing, -1 without an expiry, otherwise the remaining seconds. `delete` returns how many existed.", `class Store:
    def __init__(self, clock): self.clock, self.data = clock, {}
    def set(self, k, v, ex=None, nx=False, xx=False, keepttl=False): self.data[k] = v; return True
    def get(self, k): return self.data.get(k)
    def incr(self, k, by=1): self.data[k] = self.data.get(k, 0) + by; return self.data[k]
    def ttl(self, k): return -1
    def delete(self, *keys): return len(keys)`, `now = [0]; s = Store(lambda: now[0])
assert s.set("a", 5) is True and s.get("a") == "5" and s.get("x") is None and s.ttl("a") == -1 and s.ttl("x") == -2
assert s.incr("a") == 6 and s.get("a") == "6" and s.incr("new", 3) == 3 and s.incr("new", -5) == -2
assert s.set("a", 1, nx=True) is None and s.set("b", 1, xx=True) is None and s.get("b") is None and s.get("a") == "6"
for bad in (True, None, {}, b"x"[0:0] or []):
    try: s.set("t", bad); assert False, bad
    except TypeError: pass
s.set("t", 1, ex=10); now[0] = 4
assert s.ttl("t") == 6 and s.incr("t") == 2 and s.ttl("t") == 6, "INCR keeps the expiry"
s.set("t", 3, keepttl=True); assert s.ttl("t") == 6
s.set("t", 3); assert s.ttl("t") == -1
s.set("t", 3, ex=6); now[0] = 9; assert s.get("t") == "3"
now[0] = 10; assert s.get("t") is None and s.ttl("t") == -2 and s.delete("t") == 0
s.set("u", 8, ex=1); now[0] = 11
assert s.set("u", 1, xx=True) is None and s.set("u", 1, nx=True) is True and s.ttl("u") == -1
s.set("u", 8, ex=1); now[0] = 12; assert s.incr("u") == 1 and s.ttl("u") == -1, "a new key without the old expiry"
s.set("w", 8, ex=1); now[0] = 13; s.set("w", 9, keepttl=True); assert s.get("w") == "9" and s.ttl("w") == -1
s.set("n", "Drill")
try: s.incr("n"); assert False
except ValueError: assert s.get("n") == "Drill"
assert s.delete("a", "n", "n", "zzz") == 2`, `class Store:
    def __init__(self, clock):
        self.clock, self.data = clock, {}

    def _entry(self, k):
        entry = self.data.get(k)
        if entry and entry[1] is not None and self.clock() >= entry[1]:
            del self.data[k]
            return None
        return entry

    def set(self, k, v, ex=None, nx=False, xx=False, keepttl=False):
        if isinstance(v, bool) or not isinstance(v, (str, int, float)):
            raise TypeError(f"cannot store {type(v).__name__}")
        old = self._entry(k)
        if (nx and old) or (xx and not old):
            return None
        end = old[1] if keepttl and old else None
        if ex is not None:
            end = self.clock() + ex
        self.data[k] = (str(v), end)
        return True

    def get(self, k):
        entry = self._entry(k)
        return entry[0] if entry else None

    def incr(self, k, by=1):
        text, end = self._entry(k) or ("0", None)
        number = int(text) + by
        self.data[k] = (str(number), end)
        return number

    def ttl(self, k):
        entry = self._entry(k)
        if entry is None:
            return -2
        return -1 if entry[1] is None else entry[1] - self.clock()

    def delete(self, *keys):
        return sum(1 for k in keys if self._entry(k) and self.data.pop(k))`],
  ["c", "Optimistic change", "Write `change(store, key, f, tries=5)`. `store.watch(key)` returns `(value, version)`; `store.commit(key, version, value)` returns True, or False if somebody else has changed the key since (then nothing is written). `change` reads, calculates `new = f(value)`, and commits, and starts again from the reading if the commit is refused, at most `tries` attempts in all. Return `new`. If `f` returns `None`, nothing is written, and the result is None. After the last failed attempt raise `Conflict` with the key in the text. Exceptions from `f` pass through at once. `tries < 1` is a `ValueError`, before anything is read.", `class Conflict(Exception): pass

def change(store, key, f, tries=5):
    value, version = store.watch(key)
    store.commit(key, version, f(value))`, `class S:
    def __init__(self, v, disturb=0): self.v, self.n, self.disturb, self.reads, self.commits = v, 0, disturb, 0, 0
    def watch(self, key): self.reads += 1; return self.v, self.n
    def commit(self, key, n, v):
        self.commits += 1
        if self.disturb: self.disturb -= 1; self.v += 100; self.n += 1
        if n != self.n: return False
        self.v = v; self.n += 1; return True
s = S(5); assert change(s, "k", lambda v: v - 1) == 4 and s.v == 4 and s.reads == 1
s = S(5, disturb=2); assert change(s, "k", lambda v: v - 1) == 204 and s.v == 204 and s.reads == 3, "calculate anew from the new value"
s = S(0); assert change(s, "k", lambda v: v - 1 if v > 0 else None) is None and s.commits == 0 and s.reads == 1
s = S(5, disturb=9)
try: change(s, "tool:7", lambda v: v, tries=3); assert False
except Conflict as e: assert "tool:7" in str(e) and s.reads == 3 == s.commits
s = S(5, disturb=4); assert change(s, "k", lambda v: v) == 405 and s.reads == 5
s = S(5)
try: change(s, "k", lambda v: 1 / 0); assert False
except ZeroDivisionError: assert s.reads == 1 and s.commits == 0
for bad in (0, -1):
    try: change(s, "k", lambda v: v, tries=bad); assert False
    except ValueError: assert s.reads == 1
s = S(5); assert change(s, "k", lambda v: 0) == 0 and s.v == 0, "0 is a value"`, `class Conflict(Exception): pass

def change(store, key, f, tries=5):
    if tries < 1:
        raise ValueError("at least one try")
    for _ in range(tries):
        value, version = store.watch(key)
        new = f(value)
        if new is None:
            return None
        if store.commit(key, version, new):
            return new
    raise Conflict(f"{key} was changed {tries} times by others")`],
],
/* == end redis-python == */
/* == redis-locks-limits == */
'redis-locks-limits': [
  ["m", "`if not r.get(\"job\"): r.set(\"job\", 1)`. What is wrong with it?", ["get returns bytes","Another process can get in between the two commands","The value must be a text","Nothing at all"], 1, "Looking and writing have to be one command: SET with NX."],
  ["m", "What does `ex=30` protect against in a lock?", ["A holder that dies and never releases it","Two holders at the same time","Other keys","Slow networks"], 0, "Without an expiry the lock would remain for ever."],
  ["m", "Why not `SETNX` and then `EXPIRE`?", ["EXPIRE does not work on it","It is not allowed in a cluster","A crash between them leaves a lock without an end","SETNX is slower"], 2, "`SET key token NX EX 30` does both at once."],
  ["m", "What is the token in the lock for?", ["For encryption","For sorting the waiting processes","For the statistics","So that only the owner releases it"], 3, "After an expiry the lock may belong to somebody else."],
  ["m", "How must a lock be released?", ["Compare the token and delete, in one atomic step","Simply DEL","GET, compare in Python, DEL","Not at all"], 0, "Between a GET in Python and the DEL it could expire and change hands."],
  ["m", "A process pauses for 40 seconds, its lock lasts 30. What can happen?", ["Redis stops the process","Two processes believe they hold the lock","The lock is extended automatically","Nothing, the token prevents it"], 1, "No lock with an expiry can exclude that."],
  ["m", "What is a fencing token?", ["A password for Redis","A random text","A growing number that is sent along with each write, and the storage refuses smaller ones","A second lock"], 2, "So the one who wakes up late cannot overwrite anything."],
  ["m", "“Two members want the last ladder.” What is the best protection?", ["A Redis lock around the page","Pub/Sub","A longer expiry","`UPDATE … WHERE free > 0` in the database"], 3, "The rule belongs where the data are."],
  ["m", "For which purpose is a simple Redis lock right?", ["To avoid double work that would only be a waste","To transfer money","To make a unique number for an invoice","To replace constraints"], 0, "If it fails once, nobody comes to harm."],
  ["m", "What does a watchdog do for a lock?", ["It deletes foreign locks","It renews the expiry as long as the work goes on","It counts the attempts","It reports to the administrator"], 1, "If the process dies, the renewing ends too, and the lock becomes free soon."],
  ["m", "What is the weakness of the fixed window?", ["It needs much memory","It is not atomic","At the border up to double the number gets through in a short time","It works only with one server"], 2, "Five at the end of the minute and five at the beginning of the next one."],
  ["m", "Which limit allows short peaks but keeps the average?", ["Fixed window","Sliding log","Pub/Sub","Token bucket"], 3, "The bucket holds a supply, and it is refilled steadily."],
  ["m", "What does the exact sliding log cost?", ["One entry per request in memory","One Redis server per member","Accuracy","A second per request"], 0, "A sorted set with the times of all the requests in the window."],
  ["m", "Which answer fits a request over the limit?", ["403","500","429 with Retry-After","200 with an empty list"], 2, "So good clients know when to come back."],
  ["m", "What is the difference between a stream and a list as a queue?", ["A list keeps the order, a stream does not","In a stream entries stay until they are confirmed, and several groups can read it","Streams are only for numbers","There is none"], 1, "With BRPOP the entry is gone as soon as somebody has fetched it."],
  ["m", "What does `>` mean in XREADGROUP?", ["All entries","Only entries greater than 0","The last entry","Entries that nobody in this group has got yet"], 3, "With a number instead you get your own unconfirmed ones."],
  ["m", "A worker dies after XREADGROUP and before XACK. What happens to its entries?", ["They stay in the PEL until somebody claims them","They are lost","They go back to the beginning of the stream","Redis delivers them again by itself at once"], 0, "XAUTOCLAIM or XREADGROUP with CLAIM takes them over."],
  ["m", "Why does a stream need MAXLEN?", ["Otherwise XADD fails","For the order","XACK does not remove entries, so it would grow for ever","For the groups"], 2, "With `~` Redis cuts whole blocks, which is quicker."],
  ["m", "What do you do with an entry that crashes every worker?", ["Deliver it for ever","After a few attempts put it into a dead stream, confirm it and raise an alarm","Delete the stream","Restart Redis"], 1, "The number of deliveries stands in XPENDING."],
  ["m", "What happens to a Pub/Sub message if nobody is listening?", ["It waits for an hour","It is stored in the PEL","It is delivered at the next connection","It is lost"], 3, "Good for “please reload”, wrong for work."],
  ["o", `d = {}
def set_nx(k, v): return d.setdefault(k, v) == v
print([set_nx("job", s) for s in ("a", "b", "c")], d["job"])`, ["[True, False, False] a","[True, True, True] c","[False, False, True] c","[True, False, False] c"], 0, "Exactly one succeeds, and the others see that it is taken."],
  ["o", `lock = {"owner": "ben"}
def careless(me): lock["owner"] = None; return True
def careful(me):
    if lock["owner"] != me: return False
    lock["owner"] = None; return True
a = careful("mia"); x = lock["owner"]; b = careless("mia")
print(a, x, b, lock["owner"])`, ["True None True None","False ben True None","False None False ben","False ben False ben"], 1, "Without the comparison Mia deletes the lock of Ben."],
  ["o", `row = {"body": "", "fence": 0}
def write(body, fence):
    if fence <= row["fence"]: return 0
    row.update(body=body, fence=fence); return 1
print(write("Ben", 34), write("Mia", 33), write("Zoe", 35), row["body"])`, ["1 1 1 Zoe","1 1 0 Mia","1 0 1 Zoe","1 0 0 Ben"], 2, "The number 33 comes too late and changes no row."],
  ["o", `def fixed(times, limit=3, window=10):
    c, out = {}, []
    for t in times:
        k = t // window; c[k] = c.get(k, 0) + 1
        out.append(c[k] <= limit)
    return out
print(sum(fixed([8, 9, 9, 9, 10, 10, 11, 12])))`, ["3","4","8","6"], 3, "Three from the first window and three from the second, six within four seconds."],
  ["o", `from collections import deque
def log(times, limit=3, window=10):
    q, out = deque(), []
    for t in times:
        while q and q[0] <= t - window: q.popleft()
        ok = len(q) < limit
        if ok: q.append(t)
        out.append(ok)
    return out
print(log([0, 1, 2, 3, 10, 11, 11]))`, ["[True, True, True, False, True, True, False]","[True, True, True, False, True, True, True]","[True, True, True, False, False, True, True]","[True, True, True, True, False, False, False]"], 0, "At 10 the entry of 0 has left the window, at 11 that of 1. The second one at 11 is too many."],
  ["o", `def bucket(times, size=3, every=10):
    n, last, out = size, 0, []
    for t in times:
        n = min(size, n + (t - last) / every); last = t
        ok = n >= 1; n -= ok; out.append(int(ok))
    return out
print(bucket([0, 0, 0, 0, 10, 15, 20, 100, 100, 100, 100]))`, ["[1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1]","[1, 1, 1, 0, 1, 0, 1, 1, 1, 1, 0]","[1, 1, 1, 0, 0, 0, 1, 1, 1, 1, 0]","[1, 0, 0, 0, 1, 0, 1, 1, 0, 0, 0]"], 1, "One token per ten seconds, and never more than three in the bucket."],
  ["o", `def estimate(previous, current, elapsed, window=60): return previous * (1 - elapsed / window) + current
print(estimate(80, 10, 15), estimate(80, 10, 60), estimate(80, 0, 0))`, ["90.0 10.0 0.0","30.0 10.0 80.0","70.0 10.0 80.0","70.0 90.0 0.0"], 2, "After 15 seconds, 75 percent of the previous minute still counts."],
  ["o", `stream, nxt, pel = ["a", "b", "c"], 0, {}
def read(who):
    global nxt
    if nxt == len(stream): return None
    pel[nxt] = who; nxt += 1; return nxt - 1
i, j, k = read("w1"), read("w2"), read("w1")
pel.pop(j); print(read("w2"), {stream[n]: w for n, w in pel.items()}, len(stream))`, ["a {'b': 'w2'} 2","None {} 0","b {'a': 'w1'} 3","None {'a': 'w1', 'c': 'w1'} 3"], 3, "Nothing new is left, two are unconfirmed, and the stream still has all three."],
  ["o", `seen, sent = set(), []
def send_once(key, text):
    if key in seen: return "seen"
    seen.add(key); sent.append(text); return "sent"
print([send_once(k, k) for k in ("4", "5", "4", "4")], len(sent))`, ["['sent', 'sent', 'seen', 'seen'] 2","['sent', 'sent', 'sent', 'sent'] 4","['sent', 'seen', 'seen', 'seen'] 1","['sent', 'sent', 'seen', 'seen'] 4"], 0, "Delivered at least once, but the effect happens once."],
  ["o", `def life(work, ttl, renew=None):
    end, t = ttl, 0
    while t < work:
        t += 1
        if t > end: return f"lost at {t}"
        if renew and t % renew == 0: end = t + ttl
    return "kept"
print(life(20, 30), life(40, 30), life(120, 30, 10), life(120, 30, 40))`, ["kept lost at 31 kept kept","kept kept kept lost at 31","kept lost at 31 kept lost at 31","lost at 20 lost at 31 kept lost at 40"], 2, "Renewing every 40 seconds is too late for a lock of 30 seconds."],
  ["o", `import heapq
later = []
for at, what in ((18, "mail"), (6, "report"), (12, "count")): heapq.heappush(later, (at, what))
def due(now):
    out = []
    while later and later[0][0] <= now: out.append(heapq.heappop(later)[1])
    return out
print(due(5), due(12), due(12), len(later))`, ["[] ['count'] [] 2","[] ['report', 'count'] [] 1","['report'] ['count'] [] 1","[] ['report', 'count'] ['report', 'count'] 1"], 1, "Like a sorted set with the time as the number: everything up to now, once."],
  ["o", `import random
random.seed(1)
def waits(n, base=0.1, cap=2.0): return [random.uniform(0, min(cap, base * 2 ** i)) for i in range(n)]
w = waits(8)
print(all(x <= min(2.0, 0.1 * 2 ** i) for i, x in enumerate(w)), max(w) <= 2.0, len(set(w)))`, ["False True 8","True False 1","True True 1","True True 8"], 3, "Longer pauses each time, limited, and with chance, so that not all come back together."],
  ["t", "Describe a correct lock with Redis, from taking to releasing.", "I take it with one command: SET with the name, a random token, NX and an expiry. NX makes sure that exactly one succeeds, the expiry frees it after a crash, and the token says who holds it. If the work takes longer, a second thread renews it regularly, and if that fails, I stop the work. I release it with a small script that deletes only if the token is still mine, since after an expiry it may belong to somebody else. In redis-py the class Lock does all of that. And I know its limit: after a long pause two processes may be inside, so for correctness I need something else too."],
  ["t", "Why is a distributed lock with an expiry never completely safe, and what do you do?", "A process may pause at any place, for instance because the computer is overloaded, and does not notice that its lock has expired. Meanwhile another one gets it properly, and both write. A check before the writing does not help, because the pause may come right after it. The failure of the main server before the copying to the replica can have the same effect. The remedy is at the target: a growing number per lock that is sent along, and the storage refuses smaller ones. Or a condition in the database that decides on its own, or work that does no harm if done twice."],
  ["t", "Which ways of limiting requests do you know, and when do you take which?", "The fixed window counts per minute; it needs one number, but at the border double the amount may pass. The sliding log stores each time in a sorted set and is exact, but costs memory per request; suitable for small limits such as logins. The sliding counter mixes this and the previous window by share and is nearly exact with two numbers. The token bucket allows short peaks and keeps the average, which fits APIs and apps. All of them need a counter shared by all servers and one atomic step. I answer with 429 and Retry-After, and decide what happens if Redis is down."],
  ["t", "When do you take a lock in the database instead of Redis?", "Whenever correctness depends on it. The data lie there, so the rule can be checked in the same transaction: a unique constraint, a conditional UPDATE, SELECT FOR UPDATE, or an exclusion constraint for periods. In PostgreSQL there are also advisory locks that end with the transaction or the connection and therefore need no expiry. That saves me an additional system and the problem with the pause, because a connection that has been cut can no longer write. I take Redis if it is only about saving double work, if there is no common database, or if very many short locks would burden it."],
  ["t", "How do consumer groups in Redis Streams work?", "Producers append entries with XADD, and each gets a growing number. A group remembers how far it has been read and divides new entries among its members; with XREADGROUP and the sign > each member gets others. Until XACK an entry stands in the list of unfinished ones with owner, time and number of deliveries. If a worker dies, another takes over after a while with XAUTOCLAIM. Several groups read the same stream independently. Entries remain after the confirmation, so I limit the length. Every entry arrives at least once, therefore the receiver has to recognise repetitions, and poison goes to a dead stream after some attempts."],
  ["t", "What do “at most once”, “at least once” and “exactly once” mean?", "At most once: the message is confirmed before the work; if the worker crashes, it is lost, as with Pub/Sub or BRPOP. At least once: it is confirmed after the work; if the worker crashes in between, it comes again, so perhaps twice. Exactly once cannot be promised for the delivery over a network, because the confirmation itself can get lost. What can be achieved is the effect exactly once: delivery at least once, and the receiver stores the key of the message in the same transaction as the effect. If the key is there already, it does nothing and confirms."],
  ["t", "A daily job runs on three servers and must start only once. How do you solve that?", "Each server tries at six o’clock to set a key with the date and NX, for example job:2026-12-26, with an expiry of several hours. One succeeds, the others leave without waiting. I do not delete the key at the end, for otherwise a server whose clock is a little behind would start a second time. If the server crashes in the middle, the work must be able to continue: for each member it is stored whether the mail has gone out. A job later in the evening checks whether everything was finished. If there is a database anyway, a row with a unique date does the same and stays as a record."],
  ["t", "Which is right: Pub/Sub, list, stream, or a table as a queue?", "Pub/Sub reaches only those who are listening at the moment, so it is for hints such as “please reload”. A list is simple and quick, but a fetched entry is lost if the worker crashes. A stream keeps entries until they are confirmed, divides them among workers and lets several groups read; that fits most work in Redis. A table with FOR UPDATE SKIP LOCKED is right if the job must be created in the same transaction as the data, since otherwise a crash leaves one without the other. For many services, long history or a very high rate I take Kafka or RabbitMQ."],
  ["t", "What do you have to watch out for when waiting for a lock?", "I do not ask in a tight loop, since that burdens Redis and the processor. Between the attempts I wait longer each time, up to a limit, and with some chance so that not all those waiting come back at the same moment. There is a total time after which I give up and say so, instead of blocking a request for ever. Often waiting is wrong altogether: if somebody else is already calculating the cache, I hand out the old value, and if the job is running, I leave. Locks in Redis are not fair, so whoever waits longest need not be next. And with two locks I always take them in the same order."],
  ["t", "Redis with your limits fails. What should the application do?", "That depends on what the limit is for, and I decide it beforehand. If it protects against overload or shares something fairly, I let requests through, count that and raise an alarm, because a missing limiter should not switch off the service. If it protects against guessing passwords or against costs, I rather refuse or use a rough limit in each process as a substitute. In any case a short time limit is important, or else every request waits for a Redis that does not answer. After some failures I stop asking for a few seconds. I also test this case, since otherwise the exception ends as an error 500."],
  ["c", "A lock with an owner", "Write the class `Locks(clock)`. `acquire(name, ttl)` returns a lock object or None if the name is taken by a lock that has not ended (`clock() >= end` means ended). Each lock object has `token` (random text, different each time) and `fence` (a whole number; for each name it begins with 1 and grows with each successful `acquire`, also after releasing). `release(lock)` returns True only if this lock still holds, otherwise False, and changes nothing then. `extend(lock, ttl)` sets the end to `clock() + ttl` under the same condition and returns True or False. `ttl <= 0` is a `ValueError`.", `class Locks:
    def __init__(self, clock): self.clock, self.held = clock, {}
    def acquire(self, name, ttl):
        if name in self.held: return None
        self.held[name] = True; return True
    def release(self, lock): self.held.clear(); return True
    def extend(self, lock, ttl): return True`, `now = [0]; L = Locks(lambda: now[0])
a = L.acquire("job", 30)
assert a and a.fence == 1 and isinstance(a.token, str) and len(a.token) >= 16 and L.acquire("job", 30) is None
b = L.acquire("other", 30); assert b.fence == 1 and b.token != a.token
now[0] = 29; assert L.acquire("job", 30) is None
now[0] = 30; c = L.acquire("job", 30); assert c and c.fence == 2 and c.token != a.token
assert L.release(a) is False and L.extend(a, 30) is False and L.acquire("job", 30) is None, "a must not touch c’s lock"
now[0] = 50; assert L.extend(c, 30) is True
now[0] = 79; assert L.acquire("job", 5) is None
assert L.release(c) is True and L.release(c) is False
d = L.acquire("job", 5); assert d.fence == 3, "the number grows after a release too"
now[0] = 84; assert L.extend(d, 5) is False and L.release(d) is False, "ended is ended, even if nobody else has it"
assert L.acquire("job", 1).fence == 4
for bad in (0, -1):
    try: L.acquire("new", bad); assert False
    except ValueError: pass
assert L.acquire("new", 1).fence == 1`, `import secrets
from dataclasses import dataclass

@dataclass(frozen=True)
class Lock:
    name: str
    token: str
    fence: int

class Locks:
    def __init__(self, clock):
        self.clock, self.held, self.fences = clock, {}, {}

    def _owns(self, lock):
        token, end = self.held.get(lock.name, (None, 0))
        return token == lock.token and self.clock() < end

    def acquire(self, name, ttl):
        if ttl <= 0:
            raise ValueError("ttl must be positive")
        if name in self.held and self.clock() < self.held[name][1]:
            return None
        self.fences[name] = self.fences.get(name, 0) + 1
        lock = Lock(name, secrets.token_hex(16), self.fences[name])
        self.held[name] = (lock.token, self.clock() + ttl)
        return lock

    def release(self, lock):
        if not self._owns(lock):
            return False
        del self.held[lock.name]
        return True

    def extend(self, lock, ttl):
        if not self._owns(lock):
            return False
        self.held[lock.name] = (lock.token, self.clock() + ttl)
        return True`],
  ["c", "Token bucket", "Write the class `Bucket(size, per_second, clock)` with `take(who, n=1)`. Each `who` has a bucket of their own that begins full. Before each request it is refilled by `per_second` tokens for each second that has passed, never above `size`. If there are at least `n` tokens, take them out and return `(True, 0)`. Otherwise nothing is taken, and the result is `(False, wait)`, with `wait` as the whole number of seconds, rounded up, after which `n` tokens would be there. `n > size` or `n < 1` is a `ValueError`. If the clock goes backwards, nothing is refilled or taken away. `cleanup()` forgets all buckets that are full again and returns how many.", `class Bucket:
    def __init__(self, size, per_second, clock): self.size, self.rate, self.clock, self.d = size, per_second, clock, {}
    def take(self, who, n=1):
        self.d[who] = self.d.get(who, self.size) - n
        return self.d[who] >= 0, 0
    def cleanup(self): return 0`, `now = [100.0]; b = Bucket(4, 0.5, lambda: now[0])
assert [b.take("mia")[0] for _ in range(5)] == [True] * 4 + [False] and b.take("ben") == (True, 0)
assert b.take("mia") == (False, 2) and b.take("mia", 4) == (False, 8)
now[0] = 101; assert b.take("mia") == (False, 1)
now[0] = 102; assert b.take("mia") == (True, 0) and b.take("mia") == (False, 2), "refused requests cost nothing"
now[0] = 103.5; assert b.take("mia") == (False, 1), "rounded up"
now[0] = 90; assert b.take("mia")[0] is False and b.take("ben") == (True, 0)
now[0] = 1000; assert b.take("mia", 4) == (True, 0) and b.take("mia") == (False, 2), "never more than the size"
for bad in (0, -1, 5):
    try: b.take("mia", bad); assert False
    except ValueError: pass
assert b.cleanup() == 1 and b.cleanup() == 0
now[0] = 1007.9; assert b.cleanup() == 0
now[0] = 1008; assert b.cleanup() == 1 and b.take("mia", 4) == (True, 0)`, `import math

class Bucket:
    def __init__(self, size, per_second, clock):
        self.size, self.rate, self.clock, self.d = size, per_second, clock, {}

    def _refill(self, who):
        now = self.clock()
        tokens, last = self.d.get(who, (self.size, now))
        if now > last:
            tokens, last = min(self.size, tokens + (now - last) * self.rate), now
        return tokens, last

    def take(self, who, n=1):
        if not 1 <= n <= self.size:
            raise ValueError(f"n must be between 1 and {self.size}")
        tokens, last = self._refill(who)
        ok = tokens >= n
        self.d[who] = (tokens - n if ok else tokens, last)
        return (True, 0) if ok else (False, math.ceil((n - tokens) / self.rate))

    def cleanup(self):
        full = [who for who in self.d if self._refill(who)[0] >= self.size]
        for who in full:
            del self.d[who]
        return len(full)`],
  ["c", "A consumer group", "Write the class `Group(clock, idle=60, most=3)`. `add(data)` appends and returns the number of the entry (from 0). `read(who)` returns `(number, data)` or None: first the entry with the **smallest number** that has been unconfirmed for at least `idle` seconds since its last delivery, then a new one. An entry that has already been delivered `most` times is not delivered again when its time is over but moves to `self.dead` (a list of `(number, data)`), and `read` looks further. `ack(number, who)` returns True only if the entry is unconfirmed and was last delivered to `who`. `pending()` returns a dict `{number: (who, deliveries)}`.", `class Group:
    def __init__(self, clock, idle=60, most=3): self.clock, self.items, self.dead = clock, [], []
    def add(self, data): self.items.append(data); return len(self.items)
    def read(self, who): return self.items.pop(0) if self.items else None
    def ack(self, number, who): return True
    def pending(self): return {}`, `now = [0]; g = Group(lambda: now[0])
assert g.read("w1") is None and [g.add(x) for x in "abc"] == [0, 1, 2]
assert g.read("w1") == (0, "a") and g.read("w2") == (1, "b") and g.pending() == {0: ("w1", 1), 1: ("w2", 1)}
assert g.ack(1, "w1") is False and g.ack(1, "w2") is True and g.ack(1, "w2") is False and g.ack(9, "w1") is False
now[0] = 59; assert g.read("w2") == (2, "c") and g.read("w2") is None
now[0] = 60; assert g.read("w2") == (0, "a") and g.pending()[0] == ("w2", 2)
assert g.ack(0, "w1") is False, "it belongs to w2 now"
now[0] = 118; assert g.read("w3") is None
now[0] = 119; g.add("d"); assert g.read("w3") == (2, "c"), "old ones before new ones"
now[0] = 120; assert g.read("w3") == (0, "a") and g.pending()[0] == ("w3", 3)
now[0] = 180; assert g.read("w1") == (2, "c") and g.dead == [(0, "a")], "after three deliveries it is put aside"
assert g.read("w1") == (3, "d") and g.read("w1") is None and g.pending() == {2: ("w1", 3), 3: ("w1", 1)}
assert g.ack(2, "w1") and g.ack(3, "w1") and g.pending() == {} and g.ack(0, "w3") is False`, `class Group:
    def __init__(self, clock, idle=60, most=3):
        self.clock, self.idle, self.most = clock, idle, most
        self.items, self.next, self.open, self.dead = [], 0, {}, []

    def add(self, data):
        self.items.append(data)
        return len(self.items) - 1

    def read(self, who):
        now = self.clock()
        for number in sorted(self.open):
            _, since, deliveries = self.open[number]
            if now - since < self.idle:
                continue
            if deliveries >= self.most:
                del self.open[number]
                self.dead.append((number, self.items[number]))
                continue
            self.open[number] = (who, now, deliveries + 1)
            return number, self.items[number]
        if self.next == len(self.items):
            return None
        number = self.next
        self.next += 1
        self.open[number] = (who, now, 1)
        return number, self.items[number]

    def ack(self, number, who):
        if number not in self.open or self.open[number][0] != who:
            return False
        del self.open[number]
        return True

    def pending(self):
        return {n: (who, deliveries) for n, (who, _, deliveries) in self.open.items()}`],
],
/* == end redis-locks-limits == */
/* == mongodb-python == */
'mongodb-python': [
  ["m", "When do documents fit better than tables?", ["If a thing is read as a whole and the forms differ greatly","If everything is linked with everything","If rules between many tables must hold","If the questions of tomorrow are unknown"], 0, "And PostgreSQL with jsonb is often a good middle way."],
  ["m", "What should be embedded in a document?", ["Everything that refers to it","What is read together, stays small and has one parent","What grows without limit","What many documents share"], 1, "Growing lists make every change slower, up to the limit of 16 MB."],
  ["m", "`find_one({\"_id\": \"66f1a…\"})` returns None although the document exists. Why?", ["The index is missing","find_one needs a list","The `_id` is an ObjectId, and a text is never equal to it","The connection is closed"], 2, "Types are compared strictly, without an error message."],
  ["m", "What happens at `db.tolls.insert_one(doc)` if the collection is called `tools`?", ["An exception","A question","The document goes to tools","A new collection `tolls` is created silently"], 3, "Collections come into being with the first writing."],
  ["m", "What does `insert_one(doc)` do to your dict?", ["It adds `_id` to it","Nothing","It empties it","It converts it to JSON"], 0, "So inserting the same dict twice raises a DuplicateKeyError."],
  ["m", "A login builds the filter `{\"name\": body[\"name\"]}` from JSON. What is dangerous?", ["Names may be too long","The value may be a dict such as `{\"$ne\": null}`","JSON knows no texts","The index is not used"], 1, "Check that the value is a text. This is NoSQL injection."],
  ["m", "`{\"ratings.by\": \"mia\", \"ratings.stars\": 5}`: which documents are found?", ["Only those in which Mia gave 5 stars","None, dots are not allowed","Also those in which Mia gave 1 star and somebody else 5","Only those with one rating"], 2, "`$elemMatch` demands both of the same element."],
  ["m", "What does `find()` return?", ["A list","A dict","A number","A cursor that loads in portions and can be used once"], 3, "`to_list` or `list(…)` loads everything into memory."],
  ["m", "Why `$inc` instead of reading, calculating and saving?", ["Otherwise a change by somebody else in between is lost","It is shorter","Because of the index","MongoDB cannot replace documents"], 0, "Send the change and not the result."],
  ["m", "`update_one` found nothing. How do you notice?", ["By an exception","By `matched_count == 0`","By None","Not at all"], 1, "An empty match is no error, so look at the result."],
  ["m", "“Lend it only if one is free.” What is right?", ["find_one, then update_one","A Redis lock","`free: {\"$gt\": 0}` in the filter of update_one, with `$inc`","A TTL index"], 2, "A change to one document is atomic, including its condition."],
  ["m", "In a transaction, one command has no `session=`. What happens?", ["An error","The transaction ends","The session is added automatically","The command runs outside of the transaction, without a warning"], 3, "After a rollback its effect remains."],
  ["m", "Filter by district (equal) and price (range), sort by name. Which index?", ["district, name, price","price, district, name","name, price, district","district, price, name"], 0, "ESR: equality, sort, range."],
  ["m", "`explain` shows 40,000 examined and 20 returned documents. What does it mean?", ["Everything is fine","A suitable index is missing","The documents are too large","The cursor is too slow"], 1, "Both numbers should be close together."],
  ["m", "What does a TTL index do?", ["It limits the time of a query","It sorts by time","It deletes documents some time after the date in a field","It speeds up writing"], 2, "It checks about once a minute, so not to the second."],
  ["m", "Where does `$match` belong in a pipeline?", ["At the end","After $group","After $lookup","As far to the front as possible"], 3, "Only there can it use an index, and everything afterwards has less to do."],
  ["m", "What does `\"$price\"` mean in `{\"$avg\": \"$price\"}`?", ["The value of the field price","The text $price","A variable of Python","An operator"], 0, "Without the dollar sign it would be a constant text."],
  ["m", "Which client do you take for FastAPI today?", ["Motor","`AsyncMongoClient` from PyMongo","MongoClient in each request","requests"], 1, "Motor reached the end of its life in May 2026."],
  ["m", "With the async client: what is awaited?", ["`find()`, but not `aggregate()`","Both","`aggregate()`, but not `find()`","Neither"], 2, "`async for d in await coll.aggregate(…)`, but `async for d in coll.find(…)`."],
  ["m", "“MongoDB has no schema.” What is true?", ["Then no rules are needed","The database guesses the types","All documents must be the same","The schema lies in the code, and somebody has to check it there"], 3, "Pydantic at the edge, a validator in the database, a version in the document."],
  ["o", `docs = [{"n": 7}, {"n": "7"}, {}]
def eq(d, v): return "n" in d and type(d["n"]) is type(v) and d["n"] == v
print(len([d for d in docs if eq(d, 7)]), len([d for d in docs if eq(d, "7")]), len([d for d in docs if d.get("n") is None]))`, ["1 1 1","2 2 1","2 2 0","1 1 0"], 0, "Types are strict, and a missing field counts like null."],
  ["o", `ratings = [{"by": "mia", "stars": 1}, {"by": "ben", "stars": 5}]
careless = any(r["by"] == "mia" for r in ratings) and any(r["stars"] == 5 for r in ratings)
elem = any(r["by"] == "mia" and r["stars"] == 5 for r in ratings)
print(careless, elem)`, ["True True","False False","True False","False True"], 2, "Without $elemMatch each condition may be fulfilled by another element."],
  ["o", `def update(doc, change):
    for k, v in change.get("$set", {}).items(): doc[k] = v
    for k, v in change.get("$inc", {}).items(): doc[k] = doc.get(k, 0) + v
    for k, v in change.get("$addToSet", {}).items():
        if v not in doc.setdefault(k, []): doc[k].append(v)
    return doc
d = {"free": 2, "tags": ["heavy"]}
update(d, {"$inc": {"free": -1, "lent": 1}, "$addToSet": {"tags": "heavy"}})
print(d)`, ["{'free': 1, 'tags': ['heavy', 'heavy'], 'lent': 1}","{'free': -1, 'tags': ['heavy'], 'lent': 1}","{'free': 1, 'tags': ['heavy']}","{'free': 1, 'tags': ['heavy'], 'lent': 1}"], 3, "$inc begins with 0 for a missing field, and $addToSet adds nothing twice."],
  ["o", `doc = {"_id": 2, "free": 1, "holders": []}
def lend(who):
    if not doc["free"] > 0: return 0
    doc["free"] -= 1; doc["holders"].append(who); return 1
print([lend(w) for w in ("mia", "ben", "zoe")], doc["free"], doc["holders"])`, ["[1, 1, 1] -2 ['mia', 'ben', 'zoe']","[1, 0, 0] 0 ['mia']","[1, 0, 0] 1 ['mia']","[0, 0, 1] 0 ['zoe']"], 1, "The condition is part of the change, so nobody gets in between."],
  ["o", `from collections import Counter
loans = [{"kind": "tent", "tags": ["a", "b"]}, {"kind": "drill", "tags": ["a"]}, {"kind": "book", "tags": []}]
unwound = [l | {"tags": t} for l in loans for t in l["tags"]]
print(len(unwound), Counter(u["tags"] for u in unwound).most_common(1), "book" in {u["kind"] for u in unwound})`, ["3 [('a', 2)] False","3 [('a', 2)] True","4 [('a', 2)] True","2 [('b', 2)] False"], 0, "$unwind drops documents with an empty list, unless you ask it to keep them."],
  ["o", `def usable(index, equal):
    n = 0
    for field in index:
        if field not in equal: break
        n += 1
    return n
i = ["district", "kind", "name"]
print(usable(i, {"district"}), usable(i, {"district", "name"}), usable(i, {"kind", "name"}))`, ["1 2 2","1 1 1","1 1 0","1 2 0"], 2, "An index helps from the left, without gaps."],
  ["o", `import struct
oid = "694e8d00" + "a1b2c3d4e5" + "000001"
seconds = struct.unpack(">I", bytes.fromhex(oid[:8]))[0]
later = f"{seconds + 60:08x}" + "0000000000" + "000000"
print(len(bytes.fromhex(oid)), later > oid, isinstance(oid, bytes))`, ["24 True False","12 True False","12 False False","12 True True"], 1, "An ObjectId begins with the time, so later ones are larger."],
  ["o", `doc = {"v": 1, "nr_persons": 4}
def upgrade(d):
    d = dict(d)
    if d.get("v", 1) == 1: d["persons"] = d.pop("nr_persons", None); d["v"] = 2
    return d
a = upgrade(doc); b = upgrade(a)
print(a == b, a, "persons" in doc)`, ["False {'v': 2, 'persons': 4} True","True {'v': 1, 'persons': 4} False","True {'v': 2, 'nr_persons': 4} False","True {'v': 2, 'persons': 4} False"], 3, "Converting while reading: new documents stay as they are."],
  ["o", `def cursor(docs):
    for d in docs: yield d
c = cursor([1, 2, 3])
print(next(c), list(c), list(c))`, ["1 [2, 3] []","1 [1, 2, 3] [1, 2, 3]","1 [2, 3] [2, 3]","1 [1, 2, 3] []"], 0, "A cursor behaves like a generator: used up is used up."],
  ["o", `def push_slice(items, new, keep): return (items + [new])[-keep:]
last = []
for i in range(1, 8): last = push_slice(last, i, 3)
print(last)`, ["[1, 2, 3]","[7]","[5, 6, 7]","[1, 2, 3, 4, 5, 6, 7]"], 2, "$push with $slice: -3 keeps the last three, so the list never grows."],
  ["o", `from datetime import datetime, timezone
t = datetime(2026, 12, 26, 18, 0, 0, 123456, tzinfo=timezone.utc)
stored = t.replace(microsecond=t.microsecond // 1000 * 1000, tzinfo=None)
print(stored.microsecond, stored.tzinfo, stored == t)`, ["123456 UTC True","123000 UTC False","123 None False","123000 None False"], 3, "Without tz_aware=True a naive time comes back, cut to milliseconds. It is not equal to the original."],
  ["o", `body = {"name": {"$ne": None}}
def safe(b):
    if not isinstance(b.get("name"), str): return "400"
    return {"name": b["name"]}
print(safe(body), safe({"name": "mia"}), safe({}))`, ["{'name': {'$ne': None}} {'name': 'mia'} 400","400 {'name': 'mia'} 400","400 400 400","400 {'name': 'mia'} {}"], 1, "Only texts become part of the filter."],
  ["t", "How do you decide between embedding and referring?", "I ask what is read together. Something that is always shown with the parent, remains small and belongs to exactly one parent is embedded, for then one read is enough and changes are atomic. What grows without limit, is shared by several, or is asked for on its own gets a collection with a reference. Between these there are mixtures: a copy of the name beside the id, or the last five entries embedded and all of them outside. Copies must be cared for, and I decide whether an old value is allowed to remain. The limit of 16 MB is not the goal: documents of a few kilobytes are healthy."],
  ["t", "Which guarantees of atomicity does MongoDB give?", "A change to a single document is atomic, including all embedded fields and lists. With a condition in the filter, such as free greater than zero, it replaces read-and-check, and by modified_count I see whether it worked. For several documents there are transactions on replica sets; in PyMongo I use with_transaction, which repeats after temporary conflicts, and pass the session to every command. They cost more, so I design documents such that I seldom need them. With write concern majority a confirmed change survives the failure of the primary; reading from secondaries may return old values."],
  ["t", "How do you find out why a MongoDB query is slow?", "I look at explain with executionStats. COLLSCAN means that no index is used; otherwise I compare the number of examined documents and keys with the returned ones. If they are far apart, the order of the index does not fit: equality first, then sorting, then range. A SORT stage in memory shows that the index does not deliver the order. Then I check whether a projection saves loading large documents, whether skip with a large number is involved, and whether a loop asks one by one instead of using $in. The profiler and the slow query log show which queries matter at all."],
  ["t", "What does an aggregation pipeline do, and how do you keep it quick and readable?", "It is a list of stages through which documents flow: filter, take lists apart, group, sort, limit, join. I put $match at the front so that an index is used and little flows on, and I project only necessary fields. $lookup needs an index on the other collection. Before $unwind I filter, because it multiplies the documents. In Python I build stages from small functions with names and test them with a few documents. If a stage needs more than 100 MB, it writes to the disk, which is slow. If I constantly need several $lookups, the model does not fit, and a relational database would be better."],
  ["t", "What has changed for asynchronous MongoDB code in Python?", "In the past one used the library Motor, which carried out PyMongo in threads. Now PyMongo brings its own AsyncMongoClient that works directly with asyncio; it has been stable since version 4.13, and Motor reached its end of life in May 2026. The names are largely the same. find returns a cursor without await and is gone through with async for, whereas aggregate has to be awaited. The client belongs to one event loop and is not safe for threads, so I create it in the lifespan of the application and close it at the end. Libraries such as Beanie build on it since version 2."],
  ["t", "How do you keep order without a fixed schema?", "The schema exists anyway, namely in the code that reads the documents. So I write it down: Pydantic models at the edge check when reading and writing, for different kinds with a discriminator. In the database a validator with JSON Schema refuses wrong documents, also from other programs. A unique index protects against duplicates. Each document carries a version; old ones are converted when read, and a job converts the rest, so that the old form disappears from the code one day. I look regularly for unexpected fields with an aggregation. Without all that, after a year there are three spellings of the same field."],
  ["t", "What is NoSQL injection, and how do you prevent it?", "Filters are dicts, and values from JSON can be dicts as well. If somebody sends {\"$ne\": null} instead of a name, my comparison becomes the operator “not equal to null” and matches every document, so a login may succeed without a password. With $regex information can be guessed character by character, and with $where even code was possible. I check every input for its type before it gets into a filter, best with a Pydantic model that demands a text, and I never pass on a whole object from the request. Field names for sorting come from a fixed list. In addition the account of the application has only the necessary rights."],
  ["t", "When do you recommend PostgreSQL instead of MongoDB?", "If data are linked in many ways, if rules between them must be guaranteed, if new questions keep appearing, or if the team knows SQL well. That holds for most business applications: members, loans, invoices. If only some fields vary, I take a jsonb column with a GIN index beside fixed columns, then I have both. MongoDB I recommend for documents that are read as a whole and differ greatly, for contents and events, and if the data must be spread over many servers by a clear key. The decisive points are the questions, the rules and the amounts, not the fashion."],
  ["t", "Which mistakes with PyMongo do you see most often?", "A client is created for each request instead of once per process, which costs connections and time. An id is passed as a text instead of an ObjectId and nothing is found. A document is read, changed and replaced as a whole, and somebody else’s change is lost. Nobody looks at matched_count. A cursor is turned into a list although it contains a million documents. The session is missing in one command of a transaction. Times come back without a zone and are compared with aware ones. A typing error in the name of a collection creates a new one. And indexes exist only on the developer’s machine, because nobody creates them in the deployment."],
  ["t", "Explain the ESR rule for compound indexes.", "It says in which order the fields should stand in the index: first those that are compared for equality, then those by which the result is sorted, last those with a range. Equality narrows the index to one connected part. In it the entries are already sorted by the next field, so MongoDB can read in the desired order and stop after the limit, without sorting in memory. If the range came before the sorting, the entries would be sorted only within each value, and everything would have to be collected and sorted. It is a rule of thumb: if the range is extremely narrow and the limit large, the other order may win, and explain decides."],
  ["c", "A matcher for filters", "Write `match(doc, query)`. `query` maps field names to a value (equality) or to a dict of operators: `$gt`, `$gte`, `$lt`, `$lte`, `$ne`, `$in`, `$exists`. All conditions must hold, and an empty query matches everything. A dot leads into nested dicts (`\"shed.street\"`). If the value in the document is a **list**, equality, comparisons, and `$in` hold if one element fulfils them (equality also if the whole list is equal); `$ne` is the opposite of equality. A missing field counts as None, but `$exists` distinguishes it from a stored None. Comparisons between values of different types are False and never raise. `True` and `1` count as different, `1` and `1.0` as equal. An unknown operator is a `ValueError`.", `def match(doc, query):
    return all(doc.get(k) == v for k, v in query.items())`, `d = {"n": 4, "name": "Tent", "tags": ["heavy", "summer"], "shed": {"street": "Mill", "no": None}, "ok": True, "sizes": [1, 9]}
assert match(d, {}) and match(d, {"n": 4, "name": "Tent"}) and not match(d, {"n": 4, "name": "x"}) and not match(d, {"n": "4"})
assert match(d, {"n": {"$gte": 4, "$lt": 5}}) and not match(d, {"n": {"$gt": 4}}) and match(d, {"n": {"$lte": 4.0}}) and match(d, {"n": 4.0})
assert match(d, {"shed.street": "Mill"}) and not match(d, {"shed.street.x": "Mill"}) and match(d, {"shed": {"street": "Mill", "no": None}})
assert match(d, {"tags": "heavy"}) and match(d, {"tags": ["heavy", "summer"]}) and not match(d, {"tags": ["heavy"]})
assert match(d, {"tags": {"$in": ["x", "summer"]}}) and not match(d, {"tags": {"$ne": "heavy"}}) and match(d, {"tags": {"$ne": "x"}})
assert match(d, {"sizes": {"$gt": 5}}) and match(d, {"sizes": {"$gt": 5, "$lt": 3}}), "two elements may fulfil the two conditions"
assert match(d, {"missing": None}) and match(d, {"shed.no": None}) and match(d, {"missing": {"$ne": 3}})
assert match(d, {"missing": {"$exists": False}}) and match(d, {"shed.no": {"$exists": True}}) and not match(d, {"shed.x": {"$exists": True}})
assert not match(d, {"name": {"$gt": 3}}) and not match(d, {"missing": {"$lt": 3}}) and not match(d, {"ok": 1}) and match(d, {"ok": True}) and not match(d, {"ok": {"$gt": 0}})
assert match(d, {"n": {"$in": [1, 4]}}) and not match(d, {"n": {"$in": []}}) and not match(d, {"ok": {"$in": [1]}})
try: match(d, {"n": {"$foo": 1}}); assert False
except ValueError: pass`, `import operator

COMPARE = {"$gt": operator.gt, "$gte": operator.ge, "$lt": operator.lt, "$lte": operator.le}
MISSING = object()

def reach(doc, path):
    for part in path.split("."):
        if not isinstance(doc, dict) or part not in doc:
            return MISSING
        doc = doc[part]
    return doc

def same(a, b):
    return isinstance(a, bool) == isinstance(b, bool) and a == b

def compare(op, a, b):
    if isinstance(a, bool) != isinstance(b, bool):
        return False
    try:
        return op(a, b)
    except TypeError:
        return False

def holds(value, op, arg):
    if op == "$exists":
        return (value is not MISSING) == bool(arg)
    value = None if value is MISSING else value
    options = [value, *value] if isinstance(value, list) else [value]
    if op == "$eq":
        return any(same(v, arg) for v in options)
    if op == "$ne":
        return not holds(value, "$eq", arg)
    if op == "$in":
        return any(same(v, a) for v in options for a in arg)
    if op in COMPARE:
        return any(compare(COMPARE[op], v, arg) for v in options)
    raise ValueError(f"unknown operator {op}")

def match(doc, query):
    for path, want in query.items():
        value = reach(doc, path)
        operators = isinstance(want, dict) and want and all(str(k).startswith("$") for k in want)
        for op, arg in (want.items() if operators else [("$eq", want)]):
            if not holds(value, op, arg):
                return False
    return True`],
  ["c", "Update operators", "Write `update(doc, change)` for `$set`, `$unset`, `$inc`, `$push`, `$addToSet` and `$pull`. It returns a **new** document; the old one remains unchanged, also in nested things. The names may contain dots (`\"shed.no\"`), and `$set`, `$inc`, `$push` and `$addToSet` create missing dicts on the way. `$unset` and `$pull` do nothing if something is missing. `$inc` begins with 0, `$push` and `$addToSet` with an empty list, `$pull` removes all equal elements. If a name does not begin with `$`, or the operator is unknown, or `_id` would be changed: `ValueError`. If `$inc` meets something that is not a number or a list operator something that is not a list: `TypeError`.", `def update(doc, change):
    for op, fields in change.items():
        for k, v in fields.items(): doc[k] = v
    return doc`, `d = {"_id": 7, "free": 2, "tags": ["a", "b", "a"], "shed": {"no": 1}, "name": "Tent"}
import copy; before = copy.deepcopy(d)
r = update(d, {"$inc": {"free": -1, "lent": 1, "shed.no": 2}, "$set": {"shed.street": "Mill", "x.y.z": 5}, "$push": {"tags": "c", "log": 1}})
assert r == {"_id": 7, "free": 1, "lent": 1, "tags": ["a", "b", "a", "c"], "shed": {"no": 3, "street": "Mill"}, "x": {"y": {"z": 5}}, "name": "Tent", "log": [1]}
assert d == before, "the old document stays as it is"
assert update(d, {"$addToSet": {"tags": "a", "new": 1}}) == before | {"new": [1]} and update(d, {"$pull": {"tags": "a", "none": 1}})["tags"] == ["b"]
assert update(d, {"$unset": {"name": "", "shed.no": "", "q.w": ""}}) == {"_id": 7, "free": 2, "tags": ["a", "b", "a"], "shed": {}}
for bad in ({"free": 1}, {"$foo": {"a": 1}}, {"$set": {"_id": 8}}, {"$inc": {"_id": 1}}):
    try: update(d, bad); assert False, bad
    except ValueError: pass
for bad in ({"$inc": {"name": 1}}, {"$push": {"name": 1}}, {"$pull": {"free": 1}}):
    try: update(d, bad); assert False, bad
    except TypeError: pass
assert update(d, {}) == d == before and update(d, {}) is not d
value = [1]; r = update(d, {"$set": {"v": value}}); r["v"].append(2); assert value == [1]`, `import copy

def parent(doc, path, create):
    *way, last = path.split(".")
    for part in way:
        if part not in doc:
            if not create:
                return None, last
            doc[part] = {}
        doc = doc[part]
    return doc, last

def as_list(value):
    if not isinstance(value, list):
        raise TypeError("not a list")
    return value

def update(doc, change):
    new = copy.deepcopy(doc)
    for op, fields in change.items():
        if op not in ("$set", "$unset", "$inc", "$push", "$addToSet", "$pull"):
            raise ValueError(f"unknown operator {op}")
        for path, value in fields.items():
            if path.split(".")[0] == "_id":
                raise ValueError("_id cannot be changed")
            value = copy.deepcopy(value)
            place, name = parent(new, path, create=op not in ("$unset", "$pull"))
            if place is None:
                continue
            if op == "$set":
                place[name] = value
            elif op == "$unset":
                place.pop(name, None)
            elif op == "$inc":
                old = place.get(name, 0)
                if isinstance(old, bool) or not isinstance(old, (int, float)):
                    raise TypeError("not a number")
                place[name] = old + value
            elif op == "$pull":
                if name in place:
                    place[name] = [v for v in as_list(place[name]) if v != value]
            else:
                items = as_list(place.setdefault(name, []))
                if op == "$push" or value not in items:
                    items.append(value)
    return new`],
  ["c", "Group and sum", "Write `group(docs, by, **fields)` as `$group`. `by` is the name of a field or a list of names; the result is a list of dicts in the order in which the groups first appear. Each has `_id`: the value, or for a list a dict `{name: value}`. A missing field counts as None. `fields` maps new names to `(operation, field)` with `\"sum\"`, `\"avg\"`, `\"min\"`, `\"max\"`, `\"first\"`, or `\"push\"`, or to `\"count\"`. None and missing values are ignored by sum, avg, min and max; sum of nothing is 0, the others give None. `first` takes the value of the first document, even None, and `push` collects all values that are not missing (None too). `docs` may be a generator. An unknown operation is a `ValueError`, also when there are no documents.", `def group(docs, by, **fields):
    out = {}
    for d in docs: out.setdefault(d[by], []).append(d)
    return [{"_id": k, "n": len(v)} for k, v in out.items()]`, `L = [{"k": "tent", "d": 7, "w": "mia"}, {"k": "drill", "d": 1}, {"k": "tent", "d": None, "w": None}, {"d": 4}, {"k": "tent", "d": 5}]
r = group((x for x in L), "k", n="count", days=("sum", "d"), avg=("avg", "d"), lo=("min", "d"), hi=("max", "d"))
assert [g["_id"] for g in r] == ["tent", "drill", None], r
assert r[0] == {"_id": "tent", "n": 3, "days": 12, "avg": 6.0, "lo": 5, "hi": 7} and r[2]["days"] == 4
r = group(L, "k", f=("first", "w"), all=("push", "w"), s=("sum", "w2"), a=("avg", "w2"), m=("max", "w2"))
assert r[0] == {"_id": "tent", "f": "mia", "all": ["mia", None], "s": 0, "a": None, "m": None} and r[1]["f"] is None and r[1]["all"] == []
r = group([{"a": 1, "b": 2}, {"a": 1, "b": 3}, {"b": 2, "a": 1}, {"a": 1}], ["a", "b"], n="count")
assert r == [{"_id": {"a": 1, "b": 2}, "n": 2}, {"_id": {"a": 1, "b": 3}, "n": 1}, {"_id": {"a": 1, "b": None}, "n": 1}]
assert group([], "k", n="count") == [] and group(L, "k")[0] == {"_id": "tent"}
for bad in (("median", "d"), "total"):
    for docs in ([], L):
        try: group(docs, "k", x=bad); assert False
        except ValueError: pass`, `def average(values):
    return sum(values) / len(values) if values else None

CALC = {
    "sum": sum,
    "avg": average,
    "min": lambda v: min(v, default=None),
    "max": lambda v: max(v, default=None),
}

def calculate(how, docs):
    if how == "count":
        return len(docs)
    operation, field = how
    if operation == "first":
        return docs[0].get(field)
    if operation == "push":
        return [d[field] for d in docs if field in d]
    return CALC[operation]([d[field] for d in docs if d.get(field) is not None])

def group(docs, by, **fields):
    for how in fields.values():
        if how != "count" and (isinstance(how, str) or how[0] not in (*CALC, "first", "push")):
            raise ValueError(f"unknown operation {how!r}")
    names = [by] if isinstance(by, str) else list(by)
    groups = {}
    for d in docs:
        groups.setdefault(tuple(d.get(n) for n in names), []).append(d)
    result = []
    for key, members in groups.items():
        id = key[0] if isinstance(by, str) else dict(zip(names, key))
        result.append({"_id": id} | {name: calculate(how, members) for name, how in fields.items()})
    return result`],
],
/* == end mongodb-python == */
/* == elasticsearch-python == */
'elasticsearch-python': [
  ["m", "What does an inverted index contain?", ["The documents in reverse order","For each term the list of documents in which it occurs","For each document its size","The most frequent questions"], 1, "Like the index at the back of a textbook."],
  ["m", "Why does “drills” find a document with “Drill”?", ["Elasticsearch guesses","Because of the ranking","Text and question go through the same analyzer and become the same term","Because of the alias"], 2, "Both become `drill`."],
  ["m", "A document has just been stored, but the search does not find it. Most likely reason?", ["The next refresh has not happened yet","The document is lost","The alias is wrong","BM25 is switched off"], 0, "By default it takes about a second. In tests use refresh=\"wait_for\"."],
  ["m", "Which field type is right for filtering and sorting by district?", ["text","date","semantic_text","keyword"], 3, "It is stored unchanged as one term."],
  ["m", "`term: {\"name\": \"Drill\"}` on a `text` field finds nothing. Why?", ["term needs two words","term does not analyze the question, and the index contains “drill”","text fields cannot be searched","The name is too short"], 1, "For text take match."],
  ["m", "Why define the mapping yourself?", ["Otherwise nothing can be stored","Because it is faster to write","Otherwise types are guessed from the first document, sometimes wrongly","Because of the licence"], 2, "With dynamic strict, unknown fields are refused at once."],
  ["m", "Where does the condition “district = north” belong in a bool query?", ["filter","must","should","must_not"], 0, "Yes or no, without points, and it can be cached."],
  ["m", "What does `name^3` mean in a multi_match?", ["Only names with three words","Three typing errors are allowed","The first three hits","Hits in the name count three times as much"], 3, "A weight for the field."],
  ["m", "What does `fuzziness: \"AUTO\"` do?", ["It translates words","It allows typing errors, depending on the length of the word","It sorts at random","It searches for synonyms"], 1, "None up to 2 letters, one from 3 to 5, two from 6 on."],
  ["m", "Which word counts most in BM25?", ["The longest","The first one","One that occurs in few documents","One that occurs everywhere"], 2, "Rare words tell documents apart."],
  ["m", "What does a score of 7.2 say?", ["72 percent match","A very good hit","That seven words match","Nothing by itself, it only sorts within this search"], 3, "Scores of different questions cannot be compared."],
  ["m", "How do you improve a ranking sensibly?", ["Collect real questions with the wanted results and measure after each change","Raise all the weights","By feeling","With more shards"], 0, "What helps one question may harm others."],
  ["m", "Why take your own id as `_id` when loading?", ["It is shorter","Repeating overwrites instead of creating duplicates","Elasticsearch requires it","For the ranking"], 1, "So a bulk run can simply be repeated."],
  ["m", "A bulk request returns status 200. Is everything stored?", ["Yes, always","Yes, after the refresh","Not necessarily, single documents may have failed","No, never"], 2, "Look at `errors`, or at the list that the helper returns."],
  ["m", "How do you change the analyzer of a field with 10 million documents?", ["With an UPDATE","By restarting the server","By changing the setting in the running index","New index, fill it, check it, turn the alias over"], 3, "The old terms are already in the files."],
  ["m", "Why does the application use only the alias `tools`?", ["Then the index behind it can be exchanged in one step","Aliases are quicker","Because of the rights","Otherwise no filter is possible"], 0, "And turned back just as quickly."],
  ["m", "The commit in PostgreSQL succeeds, indexing fails. What is the robust solution?", ["Ignore it","A note in the same transaction (outbox) that a worker processes and repeats","First index, then commit","A longer time limit"], 1, "In addition a nightly comparison of the ids."],
  ["m", "What is vector search weaker at than word search?", ["Similar meaning","Long questions","Exact names and numbers such as “GSB 18V-55”","Other languages"], 2, "That is why both are combined."],
  ["m", "What does Reciprocal Rank Fusion use?", ["The scores of both lists","The places in both lists","The length of the documents","The number of clicks"], 1, "Scores of different methods cannot be compared, but places can."],
  ["m", "For 40,000 tools in PostgreSQL with a simple search: what do you try first?", ["A cluster with three servers","A vector database","LIKE with % on both sides","The full-text search of PostgreSQL, with pg_trgm for typing errors"], 3, "No second system that has to be kept in step."],
  ["o", `from collections import defaultdict
ix = defaultdict(set)
for id, text in {1: "impact drill", 2: "drill stand", 3: "wall paint"}.items():
    for w in text.split(): ix[w].add(id)
print(sorted(ix["drill"]), ix["drill"] & ix["stand"], sorted(ix["drill"] | ix["wall"]))`, ["[1, 2] {2} [1, 2, 3]","[1, 2] {1, 2} [1, 2, 3]","[1] {2} [1, 3]","[1, 2, 3] {2} [1, 2]"], 0, "AND is the intersection of the lists, OR the union."],
  ["o", `import re
STOP = {"the", "for"}
def analyze(t): return [w.rstrip("s") for w in re.findall(r"\\w+", t.lower()) if w not in STOP]
print(analyze("The Drills for Walls"), analyze("glass"))`, ["['the', 'drill', 'for', 'wall'] ['glass']","['Drill', 'Wall'] ['glass']","['drill', 'wall'] ['gla']","['drill', 'wall'] ['glas']"], 2, "rstrip removes every s at the end. Real stemmers know such exceptions."],
  ["o", `import math
def rare(n, total): return round(math.log(1 + (total - n + .5) / (n + .5)), 1)
print(rare(1, 1000) > rare(500, 1000), rare(500, 1000), rare(1000, 1000))`, ["False 0.7 0.0","True 0.0 -7.6","True 5.5 0.7","True 0.7 0.0"], 3, "A word in all documents counts for nothing, a rare one for much."],
  ["o", `def part(n, k=1.2): return round(n * (k + 1) / (n + k), 2)
print([part(n) for n in (1, 2, 10, 1000)])`, ["[1.0, 2.0, 10.0, 1000.0]","[1.0, 1.38, 1.96, 2.2]","[1.0, 0.69, 0.2, 0.0]","[2.2, 2.2, 2.2, 2.2]"], 1, "Repetition brings less and less, and never more than k + 1."],
  ["o", `def allowed(word): return 0 if len(word) < 3 else 1 if len(word) < 6 else 2
print([allowed(w) for w in ("tv", "saw", "drill", "ladder", "concrete")])`, ["[0, 0, 1, 1, 2]","[1, 1, 1, 2, 2]","[0, 1, 1, 2, 2]","[0, 1, 2, 2, 2]"], 2, "AUTO: short words need to be exact, or else nearly everything would match."],
  ["o", `docs = [("drill", "north", 5), ("drill", "south", 9), ("saw", "north", 7)]
hits = [(s, n) for n, d, s in docs if d == "north" and n == "drill"]
no_filter = max(s for _, _, s in docs)
print(hits, no_filter)`, ["[(5, 'drill')] 9","[(5, 'drill'), (9, 'drill')] 9","[(5, 'drill'), (7, 'saw')] 7","[] 9"], 0, "A filter excludes, but it changes no score."],
  ["o", `def rrf(*lists, k=60):
    s = {}
    for l in lists:
        for p, x in enumerate(l, 1): s[x] = s.get(x, 0) + 1 / (k + p)
    return sorted(s, key=s.get, reverse=True)
print(rrf(["a", "b", "c"], ["d", "b", "e"])[0], rrf(["a", "b"], ["a", "c"])[0])`, ["a a","d a","a b","b a"], 3, "Second in both lists is better than first in only one."],
  ["o", `store = {}
def bulk(docs):
    return [store.update({d["_id"]: d}) or 200 if isinstance(d["price"], int) else 400 for d in docs]
r = bulk([{"_id": 1, "price": 5}, {"_id": 2, "price": "soon"}, {"_id": 1, "price": 6}])
print(r, len(store), store[1]["price"])`, ["[200, 400, 200] 2 5","[200, 400, 200] 1 6","[400, 400, 400] 0 6","[200, 200, 200] 2 6"], 1, "One is refused, and the same id overwrites."],
  ["o", `state = {"v": 0, "name": None}
def index(v, name):
    if v <= state["v"]: return 409
    state.update(v=v, name=name); return 200
print([index(v, f"n{v}") for v in (1, 3, 2, 3, 4)], state["name"])`, ["[200, 200, 409, 409, 200] n4","[200, 200, 200, 409, 200] n4","[200, 200, 409, 200, 200] n4","[200, 409, 200, 200, 200] n3"], 0, "The older change comes too late and is refused."],
  ["o", `alias = {"tools": "tools_v1"}
data = {"tools_v1": 100, "tools_v2": 0}
def count(): return data[alias["tools"]]
a = count(); data["tools_v2"] = 100; b = count(); alias["tools"] = "tools_v2"; data["tools_v1"] = 0
print(a, b, count())`, ["100 0 0","100 100 0","100 100 100","100 200 100"], 2, "Whoever asks through the alias notices nothing of the change."],
  ["o", `wanted = {"q1": 7, "q2": 3, "q3": 9}
found = {"q1": [7, 1, 2], "q2": [1, 2, 4, 3], "q3": [1, 9]}
at3 = sum(w in found[q][:3] for q, w in wanted.items()) / 3
mrr = sum(1 / (found[q].index(w) + 1) for q, w in wanted.items()) / 3
print(round(at3, 2), round(mrr, 2))`, ["1.0 0.58","0.67 1.0","0.33 0.58","0.67 0.58"], 3, "MRR takes into account how far up the wanted one is: 1, 1/4, 1/2."],
  ["o", `def swap(a, b):
    return sum(x != y for x, y in zip(a, b)) + abs(len(a) - len(b))
print(swap("dirll", "drill"), swap("dril", "drill"), sorted("dirll") == sorted("drill"))`, ["1 1 True","2 1 True","2 2 False","0 1 True"], 1, "Two swapped letters are two differences here. Lucene counts such a swap as one."],
  ["t", "How does a full-text search work internally?", "When storing, an analyzer cuts the text into words, makes them lower case, removes stop words and reduces the forms to a stem. For each resulting term the inverted index stores a list with the documents, the number and the positions. The question goes through the same analyzer. Then the lists of its terms are fetched and joined, and for each document a score is calculated, normally with BM25: rare terms count more, repetition less and less, and short texts more. The best ones are returned. Because the files are not changed but only added, new documents are visible only after a refresh."],
  ["t", "What is the difference between `text` and `keyword`, and when do you need both?", "A text field is analyzed, so taken apart into terms, and is meant for searching with match. A keyword field is stored as one unchanged term, for exact filters with term, for sorting and for counting in aggregations. If I search names and also want to sort by them, I give the field a subfield, for example name and name.raw. The typical mistake is a term query on a text field: the question remains “North”, but the index contains “north”, so nothing is found. If I define no mapping, texts get both, which costs space and guesses types wrongly, so I define it."],
  ["t", "A document is not found although it should be. How do you proceed?", "First I fetch it directly by its id, to see whether it is in the index at all and in its current state; perhaps the synchronisation is lagging, or it was refused in the bulk run. Then I send the text and the question through the analyze interface and compare the terms; often a stem or a character is missing. Next I check the filters one by one, and whether term was used on a text field. With the explain interface for exactly this document I see why it does not match or gets few points. If it is only too far down, it is a question of the ranking, which I improve with measured examples."],
  ["t", "How do you keep Elasticsearch and the database in step?", "The database is the truth, and there is no common transaction. Therefore I write a note into an outbox table in the same transaction as the change. A worker reads it, loads the current state of the row and indexes it under the same id; if this fails, it repeats. Since the whole state is always sent, repetitions do no harm, and an external version prevents an older one from overtaking. Deletions are notes as well. At night a job compares ids and versions and repairs differences. If necessary, I can rebuild the index completely from the database, and I try that out regularly."],
  ["t", "How do you change the mapping of a large index without interruption?", "The application only knows an alias. I create a new index with the new mapping and a version number in the name, and fill it from the database or with reindex. Changes that arrive meanwhile are written to both, or are processed once more afterwards. Then I compare numbers and samples and let my collection of real questions run against the new index. If everything is fine, I turn over the alias in one single request that removes the old and adds the new assignment. The old index stays for a few days, so I can go back within a second. Then I delete it."],
  ["t", "How do you improve the relevance of a search?", "With measuring instead of feeling. I collect real questions from the logs, above all frequent ones and those without a result, and note the wanted documents. From this comes a number, for example the share with the right result among the first three, or the mean reciprocal rank. Then I change one thing at a time: the analyzer for the language, weights of the fields, tolerance for typing errors, synonyms, extra points for phrases, for popularity or freshness, and finally vectors in addition. After each change I measure all questions, since an improvement for one often harms others. Later I compare clicks of visitors."],
  ["t", "What are vector search and hybrid search, and when do they help?", "In vector search a model turns texts and questions into lists of numbers, and neighbours in this space are similar in meaning. So “thing to cut hedges” finds a hedge trimmer without a common word, and it works across languages. It is weaker with names, numbers and rare technical terms, because the model does not know them; there the word search is strong. Hybrid search runs both and joins the lists, simply by places with Reciprocal Rank Fusion, because the scores cannot be compared. It costs calculations for the vectors and more memory. Whether it is worth it I decide with my collection of real questions."],
  ["t", "When is the full-text search of PostgreSQL enough, and when not?", "It is enough for up to some millions of rows, one or two languages and a reasonable ranking: tsvector with a GIN index knows stems, stop words and weights, and pg_trgm finds similar spellings. The great advantage is that everything lies in one transaction and there is no second system. Elasticsearch pays off for very large amounts, if the ranking is a core of the product, for facets over many fields with quick numbers, for many languages, compounds and synonyms, or for logs. Then I need memory, monitoring and a plan for keeping both in step. I begin with PostgreSQL and change when a measured limit has been reached."],
  ["t", "What do you have to watch out for when loading many documents?", "I use the bulk helper with a generator, so that not everything lies in memory, and with my own ids, so that repeating creates no duplicates. A bulk request can partly fail although it returns 200, therefore I look at the errors and log them; with 429 I slow down and repeat. Portions of a few megabytes are good. For a first load I switch off the refresh and the replicas and switch them on again afterwards. The rows I read from the database in portions too. At the end I compare the numbers. And I load into a new index behind an alias, so nobody sees a half-full one."],
  ["t", "How do you page through many search results?", "With from and size only for the first pages, because each server has to collect and sort all the results up to there; by default it ends at 10,000. For going on I use search_after: I pass on the sort values of the last hit, with a unique field at the end so that nothing is skipped or doubled, and a point in time, so that changes in between do not disturb. For exporting everything this is the way too. For people I ask whether they need deep pages at all: hardly anybody looks beyond the third, so better filters and a better ranking help more than a quick page fifty."],
  ["c", "An inverted index", "Write the class `Index` with `add(id, text)`, `remove(id)` and `search(question, mode=\"or\")`. Terms are the words (`\\w+`) in lower case. `add` with a known id replaces the document. `search` returns a list of ids: with `\"and\"` those that contain all terms, with `\"or\"` those that contain at least one. Order: more **different** terms of the question first, then higher total number of occurrences of these terms, then the smaller id. A term that occurs several times in the question counts once. A question without terms gives `[]`. `remove` of an unknown id does nothing. In `self.terms` (dict: term → …) nothing may remain of documents that have been removed. Another mode is a `ValueError`.", `import re

class Index:
    def __init__(self): self.docs, self.terms = {}, {}
    def add(self, id, text): self.docs[id] = text
    def remove(self, id): del self.docs[id]
    def search(self, question, mode="or"):
        return [id for id, t in self.docs.items() if question in t]`, `ix = Index()
for i, t in {3: "Impact drill for walls", 1: "Drill, drill and drill again", 2: "Wall paint", 5: "drill the wall: a WALL drill"}.items(): ix.add(i, t)
assert ix.search("Drill") == [1, 5, 3] and ix.search("wall") == [5, 2] and ix.search("walls") == [3]
assert ix.search("drill wall") == [5, 1, 2, 3], ix.search("drill wall")
assert ix.search("drill wall", mode="and") == [5] and ix.search("drill nothing", "and") == [] and ix.search("drill nothing") == [1, 5, 3]
assert ix.search("drill drill DRILL", "and") == [1, 5, 3] and ix.search("") == [] == ix.search("?!", "and") == ix.search("dril")
ix.add(1, "only a saw"); assert ix.search("drill") == [5, 3] and ix.search("saw") == [1] and "again" not in ix.terms
ix.remove(5); ix.remove(5); ix.remove(99); assert ix.search("wall") == [2]
for i in (1, 2, 3): ix.remove(i)
assert not ix.terms and ix.search("drill") == []
try: ix.search("x", "xor"); assert False
except ValueError: pass`, `import re
from collections import Counter

def analyze(text):
    return re.findall(r"\\w+", text.lower())

class Index:
    def __init__(self):
        self.terms, self.docs = {}, {}

    def add(self, id, text):
        self.remove(id)
        self.docs[id] = Counter(analyze(text))
        for term, n in self.docs[id].items():
            self.terms.setdefault(term, {})[id] = n

    def remove(self, id):
        for term in self.docs.pop(id, ()):
            del self.terms[term][id]
            if not self.terms[term]:
                del self.terms[term]

    def search(self, question, mode="or"):
        if mode not in ("and", "or"):
            raise ValueError(f"unknown mode {mode!r}")
        wanted = set(analyze(question))
        different, total = Counter(), Counter()
        for term in wanted:
            for id, n in self.terms.get(term, {}).items():
                different[id] += 1
                total[id] += n
        hits = [id for id in different if mode == "or" or different[id] == len(wanted)]
        return sorted(hits, key=lambda id: (-different[id], -total[id], id))`],
  ["c", "Typing errors", "Write `distance(a, b)`: the smallest number of steps to turn `a` into `b`, where a step inserts, deletes or replaces one letter, **or swaps two neighbouring letters** (each place is changed only once). And `suggest(word, words, limit=3)`: a list of the known words that are close enough, the nearest first, if equal alphabetically, at most `limit`. Allowed distance by the length of `word`: 0 up to 2 letters, 1 for 3 to 5, 2 from 6 on. For words of 3 letters or more the **first letter** must be right as well. Upper and lower case do not matter for comparing, but the words are returned as they stand in `words`; duplicates only once.", `def distance(a, b):
    return sum(x != y for x, y in zip(a, b))

def suggest(word, words, limit=3):
    return sorted(w for w in words if distance(word, w) <= 2)[:limit]`, `assert [distance(*p) for p in (("", ""), ("a", ""), ("", "abc"), ("drill", "drill"), ("dril", "drill"), ("dirll", "drill"), ("concreet", "concrete"))] == [0, 1, 3, 0, 1, 1, 2 - 1]
assert distance("kitten", "sitting") == 3 and distance("ca", "abc") == 3 and distance("ab", "ba") == 1 and distance("saw", "was") == 2
W = ["Drill", "drills", "grill", "Ladder", "adder", "saw", "was", "TV", "concrete", "saw"]
assert suggest("dril", W) == ["Drill"] and suggest("drill", W) == ["Drill", "drills"]
assert suggest("LADER", W) == ["Ladder"] and suggest("laddre", W) == ["Ladder"] and suggest("concreet", W) == ["concrete"]
assert suggest("saw", W) == ["saw"] and suggest("tv", W) == ["TV"] and suggest("tb", W) == [] and suggest("", W) == [] and suggest("xyz", W) == []
assert suggest("aaaaaa", ["aaaaab", "aaaabb", "aaaaaa", "aaaaac", "aaaaad"]) == ["aaaaaa", "aaaaab", "aaaaac"]
assert suggest("aaaaaa", ["aaaaab", "aaaaaa"], limit=1) == ["aaaaaa"]
import time; t = time.perf_counter(); distance("a" * 300, "b" * 300); assert time.perf_counter() - t < 3`, `def distance(a, b):
    before, row = None, list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        new = [i]
        for j, y in enumerate(b, 1):
            best = min(row[j] + 1, new[j - 1] + 1, row[j - 1] + (x != y))
            if i > 1 and j > 1 and x == b[j - 2] and a[i - 2] == y:
                best = min(best, before[j - 2] + 1)
            new.append(best)
        before, row = row, new
    return row[-1]

def suggest(word, words, limit=3):
    w = word.lower()
    allowed = 0 if len(w) < 3 else 1 if len(w) < 6 else 2
    found = []
    for known in dict.fromkeys(words):
        k = known.lower()
        if len(w) >= 3 and k[:1] != w[0]:
            continue
        if abs(len(k) - len(w)) <= allowed:
            d = distance(w, k)
            if d <= allowed:
                found.append((d, known))
    return [known for _, known in sorted(found)[:limit]]`],
  ["c", "BM25", "Write `rank(docs, question, k=1.2, b=0.75)`. `docs` maps ids to lists of terms, `question` is a list of terms. The score of a document is the sum over the **different** terms of the question of `idf * n * (k + 1) / (n + k * (1 - b + b * length / average))`; `n` is how often the term occurs in the document, `length` its number of terms, `average` the average length of all documents, `idf = ln(1 + (N - df + 0.5) / (df + 0.5))` with `N` documents of which `df` contain the term. Return a list of `(id, score)` with a score > 0, scores rounded to 3 places, the highest first; if the **unrounded** scores are equal, the smaller id. No documents or an empty question: `[]`. Empty documents are allowed.", `def rank(docs, question, k=1.2, b=0.75):
    return sorted(((i, sum(t.count(q) for q in question)) for i, t in docs.items()), key=lambda x: -x[1])`, `import math
D = {1: "drill for wall".split(), 2: "drill drill drill and stand and box".split(), 3: "wall paint".split(), 4: "saw".split()}
r = rank(D, ["drill"]); assert [i for i, _ in r] == [2, 1], r
idf = math.log(1 + (4 - 2 + .5) / 2.5); avg = 13 / 4
assert r[1][1] == round(idf * 2.2 / (1 + 1.2 * (.25 + .75 * 3 / avg)), 3)
assert rank(D, ["drill", "drill"]) == r and rank(D, ["nothing"]) == [] == rank({}, ["a"]) == rank(D, [])
assert [i for i, _ in rank(D, ["drill", "wall"])][0] == 1, "both terms"
assert rank(D, ["saw"])[0][1] > rank(D, ["wall"])[0][1], "rare and short"
assert rank({2: ["a"], 1: ["a"], 3: []}, ["a"])[0][0] == 1 and len(rank({2: ["a"], 1: ["a"], 3: []}, ["a"])) == 2
assert rank({1: [], 2: []}, ["a"]) == []
flat = rank({1: ["a"] * 5, 2: ["a"] + ["x"] * 9}, ["a"], b=0); assert flat[0][0] == 1
assert rank({1: ["a"], 2: ["a"] + ["x"] * 9}, ["a"], b=0)[0][1] == rank({1: ["a"], 2: ["a"] + ["x"] * 9}, ["a"], b=0)[1][1], "b = 0: the length does not matter"`, `import math

def rank(docs, question, k=1.2, b=0.75):
    terms = set(question)
    total = sum(len(t) for t in docs.values())
    if not terms or not total:
        return []
    average = total / len(docs)
    scores = dict.fromkeys(docs, 0.0)
    for term in sorted(terms):
        counts = {id: t.count(term) for id, t in docs.items() if term in t}
        idf = math.log(1 + (len(docs) - len(counts) + 0.5) / (len(counts) + 0.5))
        for id, n in counts.items():
            norm = 1 - b + b * len(docs[id]) / average
            scores[id] += idf * n * (k + 1) / (n + k * norm)
    hits = sorted((-s, id) for id, s in scores.items() if s > 0)
    return [(id, round(-s, 3)) for s, id in hits]`],
],
/* == end elasticsearch-python == */
/* == caching-patterns-python == */
'caching-patterns-python': [
  ["m", "When does a cache pay off most?", ["If a value is read much more often than it changes","If a value is changed at each read","If the value must always be exactly right","If nobody knows how old it may be"], 0, "A hundred reads per change save ninety-nine calculations."],
  ["m", "What does cache-aside do at a miss?", ["It returns None","It waits for the next change","The app loads from the database, stores the value with an expiry and returns it","The database writes into the cache"], 2, "The cache itself knows nothing of the database."],
  ["m", "Somebody asks for tool 99999 again and again. It does not exist. What helps?", ["A longer expiry for all","An index","Deleting the key","Storing a mark for “not found” with a short expiry"], 3, "Otherwise every request goes to the database."],
  ["m", "Why is `if value:` dangerous after reading from the cache?", ["0 and empty lists are treated as missing","It is slow","It deletes the value","None becomes True"], 0, "Ask with `is not None`."],
  ["m", "What is the right order after a change?", ["Delete the key, write, commit","Write, commit, delete the key","Write, delete the key, commit","Write the cache, then the database"], 1, "Before the commit a reader could store the old value once more."],
  ["m", "Why still an expiry although keys are deleted carefully?", ["Redis demands it","It makes reading faster","It replaces the commit","Rare races and crashes between commit and deletion leave old copies"], 3, "The expiry limits every mistake in time."],
  ["m", "Why is it better to delete the key than to write the new value?", ["Deleting is quicker in Redis","Redis cannot overwrite","Two changes at the same time could overtake each other, and the wrong one would stay","Because of the hit rate"], 2, "And values that nobody reads would be calculated for nothing."],
  ["m", "What is write-behind suitable for?", ["Counters of which a few may be lost","Loans","Payments","Passwords"], 0, "What is not yet in the database is lost in a crash."],
  ["m", "What is a stampede?", ["Many different keys in memory","A very long key","A popular key expires, and many calculate the same value at the same time","An attack with passwords"], 2, "The database becomes slower, and even more of them wait."],
  ["m", "What does jitter do?", ["It makes the values more exact","It deletes at random","It sorts the keys","It scatters expiry times so that not all keys end in the same second"], 3, "It does not help with a single key that everybody wants."],
  ["m", "What does stale-while-revalidate mean?", ["Nobody gets old values","The old value is handed out at once and renewed in the background","The cache is switched off","Values never expire"], 1, "Nobody waits, and only one calculates."],
  ["m", "Ben sees Mia’s loans. What is the most likely mistake in the cache?", ["The id of the member is missing in the key","The expiry is too long","Redis has too little memory","The value is stored as JSON"], 0, "It is noticed only when two members ask shortly after each other."],
  ["m", "Why does a version such as `v3:` belong in the key?", ["For sorting","To save memory","After a release with another format, old and new programs do not read each other’s values","Because of the cluster"], 2, "Otherwise the new code fails on old JSON, or the other way round."],
  ["m", "How do you make 80 cached pages of a district invalid with one command?", ["KEYS and DEL","FLUSHALL","EXPIRE on all","A counter is part of the key, and it is increased by one"], 3, "The old ones are out of reach and expire on their own."],
  ["m", "Why not build a cache key for Redis with `hash()`?", ["It is too long","For texts it is different in every process","It is secret","It works only for numbers"], 1, "Take hashlib.sha256 instead."],
  ["m", "What does `functools.lru_cache` NOT offer?", ["A limited size","Counting the hits","Clearing","An expiry after some time"], 3, "`cachetools.TTLCache` has one."],
  ["m", "A list from an `lru_cache` function is changed by a caller. What happens?", ["All later callers see the changed list","Nothing, everybody gets a copy","An exception","The cache is cleared"], 0, "Return tuples or copies."],
  ["m", "What does `Cache-Control: no-cache` mean?", ["The answer must not be stored","The CDN is switched off","It may be stored, but must be checked before each use","The cookie is deleted"], 2, "`no-store` forbids the storing."],
  ["m", "Which header fits the page “my loans”?", ["public, max-age=3600","private, no-store","public, immutable","s-maxage=60"], 1, "Otherwise a CDN could hand Mia’s page to Ben."],
  ["m", "The hit rate rises from 90 to 95 percent. What does the database notice?", ["5 % fewer queries","Nothing","95 % fewer queries","Half as many queries"], 3, "The misses count: from 10 to 5 percent."],
  ["o", `cache, queries = {}, 0
def get(k, load):
    global queries
    v = cache.get(k)
    if v: return v
    queries += 1; cache[k] = load(); return cache[k]
for _ in range(3): get("a", lambda: 5); get("b", lambda: 0)
print(queries)`, ["2","3","4","6"], 2, "Once for a, three times for b, since 0 counts as missing."],
  ["o", `MISSING = object()
cache, queries = {}, 0
def get(k, load):
    global queries
    v = cache.get(k, MISSING)
    if v is not MISSING: return v
    queries += 1; cache[k] = load(); return cache[k]
print([get("x", lambda: None) for _ in range(3)], queries)`, ["[None, None, None] 1","[None, None, None] 3","[None] 1","KeyError"], 0, "With a mark of its own, None is an answer that can be stored."],
  ["o", `def run(order):
    db, cache = 0, {"n": 0}
    for step in order:
        if step == "commit": db = 1
        elif step == "delete": cache.pop("n", None)
        else: cache.setdefault("n", db)
    return cache["n"], db
print(run(["delete", "read", "commit", "read"]), run(["commit", "delete", "read"]))`, ["(1, 1) (1, 1)","(0, 0) (0, 1)","(1, 1) (0, 1)","(0, 1) (1, 1)"], 3, "In the first order the old value gets back into the cache."],
  ["o", `from functools import lru_cache
@lru_cache(maxsize=2)
def f(x): return x * x
for x in (1, 2, 1, 3, 2): f(x)
i = f.cache_info(); print(i.hits, i.misses, i.currsize)`, ["2 3 3","1 4 2","2 3 2","0 5 2"], 1, "The 3 pushes out the 2, for the 1 was used more recently."],
  ["o", `from functools import lru_cache
@lru_cache
def names(): return ["mia"]
a = names(); a.append("ben")
print(names(), names() is a)`, ["['mia'] False","['mia'] True","['mia', 'ben'] True","['mia', 'ben'] False"], 2, "The cache hands out the object itself and no copy."],
  ["o", `import json
def key(**p): return json.dumps(p, sort_keys=True)
def careless(**p): return json.dumps(p)
print(key(a=1, b=2) == key(b=2, a=1), careless(a=1, b=2) == careless(b=2, a=1))`, ["True False","True True","False False","False True"], 0, "Without sorting the same question gets two copies."],
  ["o", `import threading, time
from concurrent.futures import ThreadPoolExecutor
calls, lock, cache = [], threading.Lock(), {}
def get(k):
    if k in cache: return cache[k]
    with lock:
        if k not in cache: calls.append(k); time.sleep(.02); cache[k] = len(calls)
        return cache[k]
with ThreadPoolExecutor(8) as p: out = list(p.map(get, ["a"] * 8))
print(len(calls), set(out))`, ["8 {1}","8 {8}","1 {8}","1 {1}"], 3, "After waiting for the lock look once more, otherwise all eight would calculate.", {"local":"threads"}],
  ["o", `gen, cache = {"north": 1}, {}
def get(page, load):
    k = f"north:g{gen['north']}:{page}"
    if k not in cache: cache[k] = load()
    return cache[k]
a = get(1, lambda: "old"); gen["north"] += 1
print(a, get(1, lambda: "new"), len(cache))`, ["old old 1","old new 1","old new 2","new new 2"], 2, "The old copy is still there, but nobody asks for it any more."],
  ["o", `def load_per_second(visitors, hit): return round(visitors * (100 - hit) / 100)
print([load_per_second(2000, h) for h in (0, 90, 95, 99)])`, ["[2000, 200, 100, 20]","[2000, 1800, 1900, 1980]","[0, 90, 95, 99]","[2000, 200, 190, 180]"], 0, "The step from 0 on the left is what happens after a restart of the cache."],
  ["o", `class T:
    def __init__(self): self.now, self.d = 0, {}
    def get(self, k, load, fresh, keep):
        v = self.d.get(k)
        if v and self.now < v[1]: return v[0], "fresh"
        if v and self.now < v[2]: self.d[k] = (load(), self.now + fresh, self.now + keep); return v[0], "old"
        self.d[k] = (load(), self.now + fresh, self.now + keep); return self.d[k][0], "waited"
t = T(); n = iter(range(1, 9)); out = []
for t.now in (0, 5, 12, 13, 500): out.append(t.get("k", lambda: next(n), 10, 100))
print([f"{a}{b[0]}" for a, b in out])`, ["['1w', '1f', '2w', '2f', '3w']","['1w', '1f', '1o', '2f', '3w']","['1w', '1f', '1o', '1o', '1o']","['1w', '1f', '2f', '2f', '3w']"], 1, "At 12 the old value is returned at once, and at 13 the renewed one is there."],
  ["o", `import hashlib
def answer(etag_client, version):
    etag = hashlib.sha256(f"list:{version}".encode()).hexdigest()[:8]
    return (304, "") if etag_client == etag else (200, etag)
s1, tag = answer(None, 1); s2, _ = answer(tag, 1); s3, tag3 = answer(tag, 2)
print(s1, s2, s3, tag == tag3)`, ["200 200 200 False","200 304 304 True","200 304 200 False","304 304 200 False"], 2, "The same fingerprint gives a 304 without content."],
  ["o", `import random
random.seed(4)
same = {60 for _ in range(1000)}
spread = [round(60 * random.uniform(.9, 1.1)) for _ in range(1000)]
print(len(same), min(spread) >= 54, max(spread) <= 66, len(set(spread)) > 8)`, ["1 False True True","1000 True True True","1 True True False","1 True True True"], 3, "A thousand keys no longer expire in the same second."],
  ["t", "Explain cache-aside with its details.", "The application asks the cache first. If the value is there, it is returned; otherwise the application loads it from the database, stores it with an expiry and returns it. Details that matter: I check with `is not None`, so that zero and empty lists count as answers. “Not found” is stored too, with a short time. If the cache fails, I catch the error, count it, and ask the database. The expiry is scattered a little. After a change I delete the key following the commit. And I write that once as a function, not at every place, with a measured hit rate per kind of key."],
  ["t", "How do you keep cache and database consistent?", "Completely it is not possible without giving up the advantages, so I limit the difference. After writing I commit and then delete the key, so the next reader loads the new value. Deleting before the commit would let a reader store the old value again. Because rare races and crashes remain, every key has an expiry too, which is the upper limit for the age. If a deletion must not be missed, I write it as an event in the same transaction and carry it out from there. Where nothing old is allowed, for example at the moment of lending or paying, I read directly from the database."],
  ["t", "What is a cache stampede, and what do you do about it?", "A popular value expires, and until it has been calculated anew, all requests find nothing and start the same expensive query. That makes the database slower, so even more requests arrive meanwhile. I scatter the expiry times so that many keys do not end at once. For a single popular key I let only one calculate: within a process by a shared future, over several processes by a short lock in Redis. Even better is handing out the old value and renewing it in the background. For very few expensive values a job calculates them regularly, so that they never expire at all."],
  ["t", "What belongs in a cache key?", "Everything that influences the answer: kind of data, parameters in a fixed order, language, and rights. If the answer depends on the member, their id has to be in it, otherwise one member sees the data of another; that is the worst possible mistake. In addition a version of the format, so that an old and a new release do not read each other’s values. I shorten long parameters with sha256, not with hash(), because that differs between processes. I limit what visitors can choose freely, as otherwise they fill the memory. And the key is built in one single function that writer and deleter both use."],
  ["t", "When do you decide against a cache?", "When the value changes as often as it is read, when it must be exactly right, or when nobody can say how old it may be. Also when a missing index or an N+1 problem is the real reason, for a cache only hides that, and each miss is as slow as before. If the application would no longer work without the cache, I think twice, for then I have a second system that must not fail. A cache costs memory, additional code, and mistakes that are hard to reproduce. So I measure first, improve the query, and then cache a few things with a clear reason."],
  ["t", "What layers of caches are there in a web application, and what is each one good for?", "In the browser and at a CDN by Cache-Control and ETag: the request does not arrive at all, but I cannot call the copy back. In the process with lru_cache or TTLCache: extremely quick, but separate for each worker, so only for things that hardly change or for a few seconds. In Redis: shared by all workers, can be deleted, costs a trip through the network. And the database itself keeps pages in memory, and has materialized views. The ages add up over the layers, so I keep the times short at the front, and for data of one member I use private or no-store."],
  ["t", "What traps does `functools.lru_cache` have in a web application?", "Each process has its own cache, so after a change different workers give different answers. There is no expiry, only a size, and with maxsize None the memory grows without limit if visitors choose the parameters. All callers get the same object, so nobody may change it. On methods it also keeps self alive, so objects are never released. On async functions it stores a coroutine that can be awaited only once. Arguments must be hashable. It is well suited to pure functions and things that change only with a release. For a few seconds of age I take TTLCache with a lock."],
  ["t", "Redis restarts, and the cache is empty. How do you prepare for this?", "I assume that it will happen. Single flight makes sure that each key is calculated only once. A limit on the number of simultaneous calculations protects the database, and whoever is over it gets a simplified answer or a 503 with Retry-After. A script warms up the most important keys before visitors are let in, or the traffic is raised slowly. In the test environment I switch off the cache regularly and look at whether the database survives. Time limits must allow a calculation to finish and be stored, or else the cache stays empty for ever. And the values themselves need no backup, because they can be calculated anew."],
  ["t", "How do you delete all cached things that belong to one object?", "If it is only a few keys, I build them with the same functions as when writing and delete them together. If they are unknown or many, I put a generation into the key: a counter per group which I read along, and after a change I increase it by one. All old copies are then out of reach and expire by themselves. An alternative is tags: a set per object with the keys that contain it; that is more exact but has to be cared for. Searching with KEYS is out of the question. And often a short expiry is enough, then I need no deleting at all."],
  ["t", "Which numbers do you watch for a cache?", "The hit rate per kind of key and not only in total, since one bad kind disappears in a good average. The duration of a miss, because it shows what is really expensive, and the number of queries that arrive at the database. In Redis the memory used, the number of keys that were pushed out, and those that expired; if many are pushed out, the cache is too small or the times are too long. Errors and time limits of the client. And the age of the values handed out. From 90 to 95 percent the load on the database halves, so small steps at the top matter."],
  ["c", "Cache with “not found”", "Write the class `Cache(clock)` with `get(key, load, ttl=60, ttl_none=5)` and `delete(key)`. `get` returns the stored value if it is still valid, otherwise it calls `load()`, stores the result for `ttl` seconds, or `ttl_none` seconds if it is `None`, and returns it. A value has expired when `clock() >= end`, and the time counts from **after** the loading. If `load` raises an exception, it passes through; nothing is stored, but an **expired** old value, if there is one, is returned instead of the exception. `delete` removes the value completely, so that afterwards no old one is returned either. `stats` is a dict with `hit`, `miss` and `stale` (old value returned after an error; it counts as a miss too).", `class Cache:
    def __init__(self, clock): self.clock, self.d, self.stats = clock, {}, {"hit": 0, "miss": 0, "stale": 0}
    def get(self, key, load, ttl=60, ttl_none=5):
        if self.d.get(key): return self.d[key]
        self.d[key] = load(); return self.d[key]
    def delete(self, key): del self.d[key]`, `now, calls = [0], []
c = Cache(lambda: now[0])
def give(v, takes=0):
    def load(): calls.append(v); now[0] += takes; return v
    return load
def boom(): calls.append("boom"); raise OSError("database is gone")
assert [c.get("z", give(0)) for _ in range(3)] == [0, 0, 0] and calls == [0], "0 is a value"
assert [c.get("n", give(None)) for _ in range(2)] == [None, None] and calls == [0, None]
now[0] = 5; c.get("n", give(None)); assert calls == [0, None, None]
now[0] = 59; assert c.get("z", boom) == 0
now[0] = 60; assert c.get("z", give(7, takes=3)) == 7 and now[0] == 63
now[0] = 122; assert c.get("z", boom) == 7 and calls[-1] == 7, "the time counts from after the loading"
now[0] = 123; assert c.get("z", boom) == 7 and calls[-1] == "boom", "better old than nothing"
assert c.get("z", give(8)) == 8, "the old value has not become fresh again"
assert c.stats == {"hit": 5, "miss": 6, "stale": 1}, c.stats
c.delete("z"); c.delete("never")
try: c.get("z", boom); assert False
except OSError: pass`, `class Cache:
    def __init__(self, clock):
        self.clock, self.d = clock, {}
        self.stats = {"hit": 0, "miss": 0, "stale": 0}

    def get(self, key, load, ttl=60, ttl_none=5):
        entry = self.d.get(key)
        if entry is not None and self.clock() < entry[1]:
            self.stats["hit"] += 1
            return entry[0]
        self.stats["miss"] += 1
        try:
            value = load()
        except Exception:
            if entry is None:
                raise
            self.stats["stale"] += 1
            return entry[0]
        self.d[key] = (value, self.clock() + (ttl_none if value is None else ttl))
        return value

    def delete(self, key):
        self.d.pop(key, None)`],
  ["c", "Single flight", "Write the class `Flight` with `do(key, work)`. If nobody is working on `key` at the moment, `work()` is called in the caller’s thread, and its result is returned. Whoever calls `do` with the same key meanwhile does not start anything, but waits and gets the same result, or the same exception. Different keys do not hinder each other. When the work is finished, the key is forgotten: the next call works again. Nothing may remain in `running` (a dict), even after an exception.", `import threading

class Flight:
    def __init__(self): self.running = {}
    def do(self, key, work):
        return work()`, `import time
from concurrent.futures import ThreadPoolExecutor
f, calls, here = Flight(), [], []
def wait_for(n):
    end = time.monotonic() + 5
    while len(here) < n and time.monotonic() < end: time.sleep(.005)
    time.sleep(.2)
def slow(): calls.append("a"); wait_for(12); return "a"
def enter(_): here.append(1); return f.do("a", slow)
with ThreadPoolExecutor(12) as p: out = list(p.map(enter, range(12)))
assert out == ["a"] * 12 and calls == ["a"], calls
assert f.running == {} and f.do("a", lambda: "again") == "again", "finished work is forgotten"
meet = threading.Barrier(4, timeout=5)
def together(k): return f.do(k, lambda: meet.wait() >= 0 and k)
with ThreadPoolExecutor(4) as p: assert list(p.map(together, "wxyz")) == list("wxyz"), "different keys at the same time"
def bad(): calls.append("bad"); wait_for(5); raise OSError("gone")
calls.clear(); here.clear()
def attempt(_):
    here.append(1)
    try: f.do("b", bad)
    except OSError as e: return str(e)
with ThreadPoolExecutor(5) as p: assert list(p.map(attempt, range(5))) == ["gone"] * 5
assert calls == ["bad"] and f.running == {} and f.do("b", lambda: None) is None`, `import threading
from concurrent.futures import Future

class Flight:
    def __init__(self):
        self.running, self.lock = {}, threading.Lock()

    def do(self, key, work):
        with self.lock:
            future = self.running.get(key)
            mine = future is None
            if mine:
                future = self.running[key] = Future()
        if not mine:
            return future.result()
        try:
            result = work()
        except BaseException as e:
            with self.lock:
                del self.running[key]
            future.set_exception(e)
            raise
        with self.lock:
            del self.running[key]
        future.set_result(result)
        return result`, {"local":"threads"}],
  ["c", "Keys and generations", "Write the class `Keys(version)`. `key(kind, group, member=None, **params)` returns a text `v{version}:{kind}:{group}:g{generation}:{who}:{hash}`; `who` is `all` or `m{member}` (member 0 is a member), `hash` the first 12 characters of the SHA-256 hex value of the parameters. The order of the parameters does not matter, but the types do: `1` and `\"1\"` give different keys. Parameters with the value `None` are left out. `clear(group)` increases the generation of this group (it starts with 0) for all kinds and returns the new one. If `kind` or `group` contains anything other than lower-case letters, digits, `-` and `_`, or is empty, raise `ValueError`.", `class Keys:
    def __init__(self, version): self.version = version
    def key(self, kind, group, member=None, **params):
        return f"v{self.version}:{kind}:{group}:{member or 'all'}:{hash(str(params))}"
    def clear(self, group): return 1`, `import subprocess, sys
k = Keys(3)
a = k.key("list", "north", page=1, sort="name")
assert a.startswith("v3:list:north:g0:all:") and len(a.rsplit(":", 1)[1]) == 12 and a == k.key("list", "north", sort="name", page=1)
assert a != k.key("list", "north", page="1", sort="name") and a != k.key("list", "north", page=2, sort="name")
assert k.key("list", "north", page=1, sort="name", q=None) == a and k.key("list", "north") != a
assert ":m5:" in k.key("loans", "north", 5) and ":m0:" in k.key("loans", "north", 0) and k.key("loans", "north", 5) != k.key("loans", "north", 6)
s = k.key("list", "south")
assert k.clear("north") == 1 and k.key("list", "north", page=1, sort="name") != a and ":g1:" in k.key("loans", "north", 5)
assert k.key("list", "south") == s and k.clear("north") == 2 and k.clear("south") == 1
for bad in ("", "a:b", "North", "a b", "ä", "a\\n"):
    for args in ((bad, "north"), ("list", bad)):
        try: k.key(*args); assert False, args
        except ValueError: pass
import hashlib, json
assert Keys(3).key("x", "y") == Keys(3).key("x", "y") and Keys(4).key("x", "y").startswith("v4:")`, `import hashlib, json, re

class Keys:
    def __init__(self, version):
        self.version, self.generations = version, {}

    def key(self, kind, group, member=None, **params):
        for part in (kind, group):
            if not re.fullmatch(r"[a-z0-9_-]+", part):
                raise ValueError(f"not allowed in a key: {part!r}")
        text = json.dumps({k: v for k, v in params.items() if v is not None}, sort_keys=True)
        digest = hashlib.sha256(text.encode()).hexdigest()[:12]
        who = "all" if member is None else f"m{member}"
        return f"v{self.version}:{kind}:{group}:g{self.generations.get(group, 0)}:{who}:{digest}"

    def clear(self, group):
        self.generations[group] = self.generations.get(group, 0) + 1
        return self.generations[group]`],
],
/* == end caching-patterns-python == */
/* == duckdb-embedded == */
'duckdb-embedded': [
  ["m", "Where does DuckDB run?", ["On a server that you have to start","As a library inside your own process","Only in the cloud","Inside PostgreSQL"], 1, "There is nothing to start or to guard, and nothing travels over a network."],
  ["m", "What do SQLite and DuckDB have in common?", ["Both store columns","Both are made for analysis","Both are embedded and keep a database in one file","Both need a password"], 2, "But SQLite is built for many small accesses, DuckDB for large questions."],
  ["m", "Why is a column store quick for `SELECT district, avg(days) … GROUP BY district`?", ["It reads only the two columns that are needed","It has an index on everything","It stores the answer in advance","It leaves out rows at random"], 0, "A row store has to read past all the other columns as well."],
  ["m", "What is a column store bad at?", ["Counting","Averages","Reading a few columns","Changing or inserting many single rows"], 3, "Each row touches all columns. So load in large portions."],
  ["m", "Why do columns pack better than rows?", ["They are shorter","Similar values stand side by side","Text is left out","They are sorted automatically"], 1, "Dictionary and run length make use of the repetition."],
  ["m", "What is in the footer of a Parquet file?", ["The last rows","A signature of the author","Types, positions of the columns, minimum and maximum for each row group","An index for each word"], 2, "A reader reads it first and then knows where to look."],
  ["m", "What is projection pushdown?", ["Only the columns in the query are read","Only matching rows are read","The query runs on a graphics card","The result is shown on a screen"], 0, "For this reason `SELECT *` costs so much on wide files."],
  ["m", "What does filter pushdown do with row groups?", ["It sorts them","It deletes them","It puts them together","It skips those whose minimum and maximum exclude a match"], 3, "The best reading is the one that does not happen."],
  ["m", "You filter mostly by day, but all row groups are read. Why, most likely?", ["Parquet has no dates","The rows are not sorted by day, so each group contains all days","The file is too small to skip","DuckDB needs an index on the day"], 1, "Write the file with ORDER BY day."],
  ["m", "How do you ask all the Parquet files of a folder?", ["Load each one into a table","With a loop and concat","`FROM 'logs/*.parquet'`","That does not work"], 2, "The path may contain wildcards, and the files become one table."],
  ["m", "Files from different years have different columns. What helps?", ["`union_by_name = true`","`filename = true`","`SELECT *`","`threads = 1`"], 0, "Columns are matched by name, and missing ones become NULL."],
  ["m", "`duckdb.sql(\"SELECT * FROM tools\")` works although no table exists. Why?", ["DuckDB creates an empty table","It asks PostgreSQL","The name is ignored","It finds the DataFrame in the Python variable `tools`"], 3, "That is called a replacement scan. In programs use con.register."],
  ["m", "How does a result become a Polars DataFrame?", ["`.df()`","`.pl()`","`.show()`","`.fetchall()`"], 1, ".df() gives pandas and .arrow() gives Arrow."],
  ["m", "Several cores calculate an average. What does each have to return?", ["Its average","Its largest value","Its sum and its number","All its values"], 2, "The average of averages is wrong if the parts have different sizes."],
  ["m", "A large sort does not fit into memory. What does DuckDB do?", ["It writes parts to the disk and merges them","It returns the first million","It always ends with an error","It buys memory in the cloud"], 0, "That is called spilling. It needs a temp_directory with enough room."],
  ["m", "In a container with 2 GB the process is killed. What do you set first?", ["`union_by_name`","`nullstr`","`filename`","`memory_limit`, and fewer threads"], 3, "The engine may otherwise aim at more memory than the container has."],
  ["m", "Four web processes open the same file for writing. What happens?", ["All of them write in turn","One succeeds, the others get an error about the lock","The file is copied four times","DuckDB starts a server"], 1, "One writing process, or many with read_only=True."],
  ["m", "What is the quick way to load a million rows?", ["executemany with single INSERTs","One transaction for each row","`INSERT INTO t SELECT * FROM df`, or directly from a file","Text with a million VALUES"], 2, "Portions suit columns, single rows do not."],
  ["m", "The postcode 01067 has become 1067. What do you do?", ["Give the type VARCHAR for the column when reading","Add zeros in the report","Leave out the column","Use more threads"], 0, "CSV has no types, so they are guessed from a sample."],
  ["m", "Users may enter their own SQL. What is the danger with DuckDB?", ["None, it only reads tables","The queries become too short","Their SQL is not standard","The SQL can read and write files of the machine"], 3, "enable_external_access = false, limits, lock_configuration, and few rights."],
  ["o", `rows = [("north", 3, "a"), ("south", 5, "b"), ("north", 7, "c")]
district, days, who = map(list, zip(*rows))
print(days, sum(days) / len(days), who[1])`, ["[3, 5, 7] 5.0 a","[3, 5, 7] 5.0 b","(3, 5, 7) 5 b","[3, 5] 4.0 b"], 1, "zip turns rows into columns, and the average needs only one of them."],
  ["o", `from itertools import groupby
def pack(values): return [(v, len(list(g))) for v, g in groupby(values)]
x = ["n", "s", "n", "n", "s"]
print(len(pack(x)), len(pack(sorted(x))), pack(sorted(x))[0])`, ["2 2 ('n', 3)","5 2 ('n', 3)","4 5 ('n', 1)","4 2 ('n', 3)"], 3, "Run length encoding profits from sorted data."],
  ["o", `values = ["north", "south", "north", "east"]
words = sorted(set(values))
codes = [words.index(v) for v in values]
print(words, codes, words[codes[1]])`, ["['east', 'north', 'south'] [1, 2, 1, 0] south","['north', 'south', 'east'] [0, 1, 0, 2] south","['east', 'north', 'south'] [1, 2, 1, 0] north","['east', 'north', 'south'] [0, 1, 2, 1] south"], 0, "A dictionary: each word once, and small numbers in the column."],
  ["o", `groups = [(1, 30), (31, 60), (61, 90)]
def read(low, high): return [i for i, (a, b) in enumerate(groups) if b >= low and a <= high]
print(read(50, 70), read(91, 99), read(30, 30))`, ["[1] [] [0]","[1, 2] [2] [0]","[1, 2] [] [0]","[0, 1, 2] [] [0, 1]"], 2, "A group is skipped if its range does not touch the one that is wanted."],
  ["o", `mixed = [5, 1, 9, 2, 8, 3]
def ranges(v): return [(min(v[i:i + 2]), max(v[i:i + 2])) for i in range(0, 6, 2)]
hit = lambda v: sum(a <= 5 <= b for a, b in ranges(v))
print(ranges(mixed), hit(mixed), hit(sorted(mixed)))`, ["[(1, 5), (2, 9), (3, 8)] 1 1","[(1, 5), (2, 9), (3, 8)] 3 1","[(5, 1), (9, 2), (8, 3)] 0 1","[(1, 5), (2, 9), (3, 8)] 3 3"], 1, "Mixed, every group might contain the 5. Sorted, only one can."],
  ["o", `parts = [[2, 4], [9]]
right = sum(map(sum, parts)) / sum(map(len, parts))
wrong = sum(sum(p) / len(p) for p in parts) / len(parts)
print(right, wrong)`, ["5.0 5.0","6.0 5.0","7.5 5.0","5.0 6.0"], 3, "Merge sums and numbers, not averages."],
  ["o", `import csv, io
f = io.StringIO("code,n\\n01067,3\\n01069,n/a\\n")
rows = list(csv.DictReader(f))
print(int(rows[0]["code"]), rows[0]["code"], rows[1]["n"].isdigit())`, ["1067 01067 False","01067 01067 False","1067 1067 False","1067 01067 True"], 0, "As a number the zero is lost. A CSV contains only text."],
  ["o", `import sqlite3
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE t (m, q, n)")
db.executemany("INSERT INTO t VALUES (?, ?, ?)", [(1, "a", 5), (1, "b", 9), (2, "c", 1), (2, "a", 4)])
sql = "SELECT m, q FROM (SELECT *, row_number() OVER (PARTITION BY m ORDER BY n DESC) AS p FROM t) WHERE p = 1 ORDER BY m"
print(db.execute(sql).fetchall())`, ["[(1, 'b')]","[(1, 'a'), (2, 'c')]","[(1, 'b'), (2, 'a')]","[(1, 'b'), (1, 'a')]"], 2, "The best in each group. In DuckDB QUALIFY saves the subquery."],
  ["o", `read = []
def scan():
    for i in range(1000):
        read.append(i); yield i
from itertools import islice
query = (x * 2 for x in scan() if x % 2)
a = len(read); first = list(islice(query, 2))
print(a, first, len(read))`, ["1000 [2, 6] 1000","0 [2, 6] 4","0 [2, 6] 1000","0 [0, 4] 3"], 1, "Like a relation: nothing happens until it is fetched, and then only as much as needed."],
  ["o", `import heapq
runs = [sorted(p) for p in ([5, 1], [4, 2], [3])]
merged = heapq.merge(*runs)
print(next(merged), next(merged), list(merged))`, ["5 4 [3, 2, 1]","1 5 [2, 4, 3]","1 2 [5, 4, 3]","1 2 [3, 4, 5]"], 3, "Sort parts, put them on the disk, and merge them: sorting beyond the memory."],
  ["o", `from bisect import bisect_right
prices = [(1, 5.0), (10, 6.0), (20, 7.5)]
def asof(day):
    i = bisect_right([d for d, _ in prices], day)
    return prices[i - 1][1] if i else None
print([asof(d) for d in (0, 1, 15, 99)])`, ["[None, 5.0, 6.0, 7.5]","[5.0, 5.0, 6.0, 7.5]","[None, None, 6.0, 7.5]","[None, 5.0, 7.5, 7.5]"], 0, "The idea of the ASOF JOIN: the last price that was valid at that time."],
  ["o", `columns, width, rows = 20, 8, 1_000_000
row_store = columns * width * rows
column_store = 2 * width * rows
print(row_store // 1_000_000, column_store // 1_000_000, row_store / column_store)`, ["160 16 0.1","20 2 10.0","160 16 10.0","160 40 4.0"], 2, "Two of twenty columns: a tenth of the bytes, even before packing."],
  ["t", "What is DuckDB, and how does it differ from SQLite?", "Both are libraries that run inside my process, without a server, and keep a database in one file. SQLite stores rows and is built for many small reads and changes, for example in an app. DuckDB stores columns and is built for analysis: large scans, joins and groupings over millions of rows, processed in vectors and on all cores. It also reads Parquet, CSV and JSON files directly, as well as DataFrames from pandas and Polars. In exchange it is slow at many single changes, and only one process can write to a file. I use SQLite for the state of an application and DuckDB for questions about data."],
  ["t", "Why are column stores faster for analyses?", "An analysis usually needs a few columns of very many rows. A row store has to read all the columns of each row, whereas a column store reads only those that are needed. The values of a column are of the same type and similar to each other, so they can be packed well with dictionaries and run lengths, and less has to come from the disk. Minimum and maximum of each block allow whole blocks to be skipped. And the processor works through arrays of equal values quickly, in vectors instead of one by one. The price is paid when changing single rows, because each one touches all the columns."],
  ["t", "How is a Parquet file built, and what follows from it for writing?", "The rows are divided into row groups of perhaps a hundred thousand rows. In each group the columns lie one after another, packed and compressed. At the end the footer contains the schema, the positions, and statistics such as minimum and maximum for each column and group. A reader can therefore fetch only the needed columns and skip groups, even over a network. So I sort when writing by the column that is filtered most, avoid thousands of tiny files and tiny row groups, and divide into folders by something with few values, such as the month. Changing in place is not possible, one writes new files."],
  ["t", "A query over Parquet files on S3 is slow. What do you look at?", "First EXPLAIN ANALYZE, to see how many rows and columns are really read. If there is a SELECT star, I name the columns. If the filter skips nothing, the data is not sorted by it, or a function around the column prevents the comparison. Many tiny files mean many requests, then I combine them. With folders for year and month I check whether the filter uses these columns. After that I look at memory: is it spilling to the disk? And at the distance: does the program run in the same region as the bucket? If the same data is asked often, I load it once into a local table."],
  ["t", "How do DuckDB, pandas and Polars work together?", "DuckDB finds DataFrames by the name of their Python variable or, better in programs, by registering them explicitly. With df, pl or arrow the result comes back. Between them lies Arrow as a common layout in memory, so that many columns need not be copied. I do large joins, filters and groupings in SQL, directly on the files, and hand over the small result to pandas or Polars for further steps and drawings. Polars is similarly fast and offers expressions instead of SQL, so the choice is mostly one of taste and of the team. What I avoid is loading everything into pandas first and only then filtering."],
  ["t", "Can you use DuckDB as the database of a web application?", "Not as the main one, if several processes change data. Only one process can open the file for writing, single small changes are slow, and there are no users with rights as on a server. For that I take PostgreSQL. For analyses within an application it is fine: a job writes Parquet files or a finished database file at night, and the web processes open it with read only. Each thread gets its own cursor, memory and threads are limited, and long queries do not run in the event loop but in a thread. The new file is put in place under a new name, so that readers never see a half-written one."],
  ["t", "What do you watch out for when reading CSV files with DuckDB?", "CSV has no types, so separators and types are guessed from a sample. For anything that runs regularly I give the types, the format of dates and the text for missing values explicitly. Postcodes, phone numbers and article numbers have to be text, otherwise leading zeros disappear. A value that does not fit far down in the file causes a conversion error; I can collect such lines in a table of rejects, but then I check and report their number. If the files have different columns, I match by name. And then I convert once to Parquet, sorted, so that later questions are quick and typed."],
  ["t", "What does DuckDB do if the data is larger than memory?", "Reading happens in a stream: row groups are loaded, processed and dropped again. So filtering and grouping with few keys work with any size. Operations that have to remember much, such as sorting, joins with two large sides, or groupings with many keys, write parts to a temporary folder and merge them later. This is slower, but it works. By default the limit is about 80 percent of the memory of the machine. In a container I set memory limit, threads and temp directory myself, because fewer threads also need less memory. And I check whether an earlier filter or fewer columns makes the problem disappear."],
  ["t", "What security questions come with DuckDB?", "Its SQL can read and write files, load extensions and reach addresses on the internet. If parts of a query come from users, an attacker can read secrets of the machine. So values always go in as parameters, and names of columns come from a fixed list. If users really may write their own SQL, I switch off external access, lock the configuration, limit memory and threads, set a time limit from outside, and run it in a process or container with few rights and only the data that this user may see. DuckDB itself knows no users with different rights, so I have to separate the data beforehand."],
  ["t", "How do you decide between PostgreSQL alone and additional stores?", "I start with PostgreSQL, because it can do more than many think: JSON, full-text search, queues and reasonable analyses. An additional store has to solve a measured problem: Redis for things that are asked very often and for limits, a search engine for a forgiving search with a ranking, documents for data of changing shape, DuckDB for large analyses that would slow down the production database. Each one costs operation, monitoring and knowledge, and above all its data has to be kept in step. PostgreSQL remains the truth, and the others are copies that I can rebuild. If I cannot rebuild it, I have made a mistake."],
  ["c", "Skip the row groups", "Write `prune(groups, conditions)`. `groups` is a list of dicts: column → `(min, max)`. `conditions` is a list of `(column, op, value)`, joined with AND; `op` is one of `= < <= > >=`. Return the indexes of the groups that **may** contain a matching row, in order. If a group has no entry for the column, it has to be read. If the entry is `None`, the column consists only of NULL there, and nothing can match. No conditions: all groups. An unknown `op` is a `ValueError`, even if there are no groups.", `def prune(groups, conditions):
    return [i for i, g in enumerate(groups) if all(g[c][0] <= v <= g[c][1] for c, op, v in conditions)]`, `G = [{"day": (1, 30), "ms": (5, 90)}, {"day": (31, 60), "ms": (2, 2000)}, {"day": (61, 90)}, {"day": None, "ms": (1, 1)}]
assert prune(G, []) == [0, 1, 2, 3] and prune([], [("day", "=", 1)]) == []
assert prune(G, [("day", "=", 31)]) == [1] and prune(G, [("day", "=", 30)]) == [0] and prune(G, [("day", "=", 99)]) == []
assert prune(G, [("day", "<", 31)]) == [0] and prune(G, [("day", "<=", 31)]) == [0, 1]
assert prune(G, [("day", ">", 60)]) == [2] and prune(G, [("day", ">=", 60)]) == [1, 2]
assert prune(G, [("day", ">", 0)]) == [0, 1, 2], "greater than something below the minimum"
assert prune(G, [("ms", ">", 1000)]) == [1, 2], "no statistics: read it"
assert prune(G, [("day", ">", 10), ("ms", ">", 1000)]) == [1, 2] and prune(G, [("day", "<", 20), ("ms", ">", 1000)]) == []
assert prune([{"q": ("drill", "ladder")}], [("q", "=", "hammer")]) == [0] and prune([{"q": ("drill", "ladder")}], [("q", "=", "saw")]) == []
for g in (G, []):
    try: prune(g, [("day", "!=", 3)]); assert False
    except ValueError: pass`, `MAY = {
    "=": lambda low, high, v: low <= v <= high,
    "<": lambda low, high, v: low < v,
    "<=": lambda low, high, v: low <= v,
    ">": lambda low, high, v: high > v,
    ">=": lambda low, high, v: high >= v,
}

def prune(groups, conditions):
    for _, op, _ in conditions:
        if op not in MAY:
            raise ValueError(f"unknown operator {op!r}")

    def may_match(group):
        for column, op, value in conditions:
            if column not in group:
                continue                      # no statistics: cannot be excluded
            if group[column] is None:
                return False                  # only NULL
            if not MAY[op](*group[column], value):
                return False
        return True

    return [i for i, group in enumerate(groups) if may_match(group)]`],
  ["c", "Guess the type", "Write `guess(values, null=(\"\",))` for the texts of a CSV column. Return `\"BIGINT\"`, `\"DOUBLE\"`, `\"DATE\"` or `\"VARCHAR\"`. Values in `null` are ignored; if nothing remains, it is `\"VARCHAR\"`. BIGINT: digits with an optional minus. **Leading zeros** make it VARCHAR (`01067`, `-07`, also `007.5`), but `0` and `0.5` are numbers. DOUBLE: digits, a point, digits, with an optional minus; integers and decimals mixed are DOUBLE. DATE: `YYYY-MM-DD`, and the day has to exist. Everything else, any other mixture, and spaces: VARCHAR. Only the digits 0 to 9 count.", `def guess(values, null=("",)):
    try: [int(v) for v in values]; return "BIGINT"
    except ValueError: pass
    try: [float(v) for v in values]; return "DOUBLE"
    except ValueError: return "VARCHAR"`, `assert guess(["1", "20", "-3", "0"]) == "BIGINT" and guess(["1", "2.5"]) == guess(["0.5", "-0.25", "10.0"]) == "DOUBLE"
assert guess(["01067", "01069"]) == guess(["1", "007"]) == guess(["-07"]) == guess(["007.5"]) == "VARCHAR"
assert guess(["2026-12-26", "2024-02-29"]) == "DATE" and guess(["2026-02-29"]) == guess(["2026-1-5"]) == guess(["20261226", "2026-12-26"]) == "VARCHAR"
assert guess(["1", "", "3"]) == "BIGINT" and guess(["1", "n/a"]) == "VARCHAR" and guess(["1", "n/a", ""], null=("n/a", "")) == "BIGINT"
assert guess([]) == guess(["", ""]) == "VARCHAR" and guess(["1", ""], null=()) == "VARCHAR"
assert guess(["nan"]) == guess(["inf"]) == guess(["1e5"]) == guess(["1_000"]) == guess([" 1"]) == guess(["+1"]) == guess(["1."]) == guess([".5"]) == guess(["1\\n"]) == "VARCHAR"
assert guess(["٣"]) == "VARCHAR", "only 0 to 9"
assert guess(v for v in ["1", "2"]) == "BIGINT", "an iterator can be used once"`, `import re
from datetime import date

def kind(value):
    if re.fullmatch(r"-?(0|[1-9][0-9]*)", value):
        return "BIGINT"
    if re.fullmatch(r"-?(0|[1-9][0-9]*)\\.[0-9]+", value):
        return "DOUBLE"
    if re.fullmatch(r"[0-9]{4}-[0-9]{2}-[0-9]{2}", value):
        try:
            date.fromisoformat(value)
            return "DATE"
        except ValueError:
            pass
    return "VARCHAR"

def guess(values, null=("",)):
    kinds = {kind(v) for v in values if v not in null}
    if kinds == {"BIGINT", "DOUBLE"}:
        return "DOUBLE"
    return kinds.pop() if len(kinds) == 1 else "VARCHAR"`],
  ["c", "Partial results", "Several cores group their part each, then the parts are merged. Write `partial(rows)`, `merge(a, b)` and `final(p)`. `rows` are pairs `(key, value)`; a value may be `None` (NULL). `final(partial(rows))` is a dict key → `(count, count_values, sum, min, max, avg)`: `count` counts all the rows of the key, `count_values` only those without `None`; the rest ignores `None`, and if there are no values, `sum`, `min`, `max` and `avg` are `None`. `merge` must change neither `a` nor `b`, and the order of merging must not matter. What a partial result looks like is up to you.", `def partial(rows):
    out = {}
    for k, v in rows: out.setdefault(k, []).append(v)
    return {k: sum(v) / len(v) for k, v in out.items()}
def merge(a, b): return {k: (a.get(k, 0) + b.get(k, 0)) / 2 for k in a | b}
def final(p): return p`, `import copy, random
R = [("n", 3), ("s", 5), ("n", None), ("n", 7), ("e", None), ("s", 0)]
F = {"n": (3, 2, 10, 3, 7, 5.0), "s": (2, 2, 5, 0, 5, 2.5), "e": (1, 0, None, None, None, None)}
assert final(partial(R)) == F and final(partial([])) == {}
a, b, c = partial(R[:2]), partial(R[2:3]), partial(R[3:])
before = copy.deepcopy((a, b, c))
assert final(merge(merge(a, b), c)) == F == final(merge(c, merge(b, a))) == final(merge(merge(partial([]), a), merge(c, b)))
assert (a, b, c) == before, "merge must change nothing"
m = merge(a, partial([])); merge(m, a); assert final(a) == {"n": (1, 1, 3, 3, 3, 3.0), "s": (1, 1, 5, 5, 5, 5.0)} and (a, b, c) == before
assert final(partial([("x", -4), ("x", 0)])) == {"x": (2, 2, -4, -4, 0, -2.0)}
rnd = random.Random(1); big = [(rnd.choice("abc"), rnd.choice([None, *range(-9, 9)])) for _ in range(500)]
parts = [partial(big[i:i + 37]) for i in range(0, 500, 37)]; rnd.shuffle(parts); total = partial([])
for p in parts: total = merge(total, p)
assert final(total) == final(partial(big))`, `def combine(x, y):
    """count, count_values, sum, min, max"""
    if not x[1] or not y[1]:                      # one side has no values
        rest = x if x[1] else y
        return (x[0] + y[0], *rest[1:])
    return x[0] + y[0], x[1] + y[1], x[2] + y[2], min(x[3], y[3]), max(x[4], y[4])

def merge(a, b):
    out = dict(a)
    for key, state in b.items():
        out[key] = combine(out[key], state) if key in out else state
    return out

def partial(rows):
    out = {}
    for key, v in rows:
        state = (1, 0, None, None, None) if v is None else (1, 1, v, v, v)
        out[key] = combine(out[key], state) if key in out else state
    return out

def final(p):
    return {k: (*s, s[2] / s[1] if s[1] else None) for k, s in p.items()}`],
],
/* == end duckdb-embedded == */
};
