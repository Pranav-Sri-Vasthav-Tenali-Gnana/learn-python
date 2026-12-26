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
};
