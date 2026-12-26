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
print(len(calls), set(out))`, ["8 {1}","8 {8}","1 {8}","1 {1}"], 3, "After waiting for the lock look once more, otherwise all eight would calculate."],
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
        return result`],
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
};
