export default {
/* == graphql-python == */
'graphql-python': [
  ["m", "Who decides in GraphQL which fields an answer contains?", ["The client, in its query","The server, for each address","The database","The version number of the interface"], 0, "The server only describes what there is."],
  ["m", "What does `title: String!` mean in a schema?", ["The title is important","The title must be unique","The title is never null","The title is only for staff"], 2, "Without the exclamation mark null is allowed."],
  ["m", "What does Strawberry make out of `photo: str | None`?", ["`photo: String!`","`photo: String`","`photo: [String]`","An error, unions are not allowed"], 1, "Nullable is the normal case in GraphQL, so there is simply no exclamation mark."],
  ["m", "How does a client see the Python field `starts_at` by default?", ["starts_at","StartsAt","starts-at","startsAt"], 3, "Strawberry converts names into camel case."],
  ["m", "When is a misspelt field in a query noticed?", ["Before the execution, when the query is checked against the schema","When the resolver of this field runs","Only in the client","Never, it becomes null"], 0, "Validation comes first, so nothing has run yet."],
  ["m", "What is a resolver?", ["A tool that solves merge conflicts","The function that delivers the value of a field","A part of the DNS","A type for input"], 1, "For plain attributes the library supplies one that reads the attribute."],
  ["m", "Fifty talks, each with a speaker, without a DataLoader. How many database queries?", ["1","2","50","51"], 3, "One for the list and one per talk: N+1."],
  ["m", "What does a DataLoader do?", ["It loads the schema from a file","It distributes queries among several databases","It collects keys from many resolvers and loads them with one call","It checks the rights"], 2, "And within the request it is a cache as well."],
  ["m", "Which two conditions must the result of the batch function fulfil?", ["The same length and the same order as the keys","Sorted by id and without duplicates","A dict and not empty","At most 100 entries and no None"], 0, "Therefore put the rows into a dict and build the list from the keys."],
  ["m", "A key does not exist in the database. What does the batch function return for it?", ["Nothing, the list gets shorter","None (or an exception object) in its place","An empty list for all","The next existing row"], 1, "If the list got shorter, all the following would shift."],
  ["m", "How does a DataLoader decide when to start the batch?", ["After 100 milliseconds","When 100 keys are there","It lets the event loop run it in the next round, after the ready resolvers have asked","When the client says so"], 2, "Therefore the resolvers have to run at the same time."],
  ["m", "Why should a DataLoader not be global?", ["It would be too slow","Python forbids global futures","It could only load one type","It would keep old data and give one user what another one was allowed to see"], 3, "One per request, in the context."],
  ["m", "What happens in Strawberry with an ordinary `def` resolver that blocks for 200 ms?", ["It stops the event loop for 200 ms, and with it all requests","It runs in a thread of its own","It is cancelled","Nothing, GraphQL is asynchronous"], 0, "Unlike the path functions of FastAPI, it is not moved into a thread."],
  ["m", "A nullable field fails. What does the client get?", ["HTTP 500 without data","An empty answer","The rest of the data, null for this field, and an entry in `errors` with the path","The previous value"], 2, "GraphQL can answer in part, usually with HTTP 200."],
  ["m", "How should a mutation say “sold out”?", ["As an exception with the text “sold out”","As a type of its own in the union of results","With HTTP 409","With null"], 1, "It is an expected result. The client can treat it with `... on SoldOut`."],
  ["m", "Why is a limit on requests per minute not enough for GraphQL?", ["GraphQL has no HTTP requests","Clients have no IP address","Limits work only with GET","One single request can ask for millions of objects or contain a thousand aliases"], 3, "Limit the depth, the aliases, the tokens and the cost too."],
  ["m", "What are persisted queries?", ["Queries known from the build; the client sends only their number","Queries that run again every minute","Queries whose results stay in the database","Queries of the administrator"], 0, "With an allow list the server accepts no other questions."],
  ["m", "Why do CDNs and proxies store nothing for ordinary GraphQL requests?", ["The answers are encrypted","The answers are too small","All go as POST to one address","GraphQL forbids it"], 2, "With persisted queries via GET it becomes possible again."],
  ["m", "Where do you check that only staff can see `speaker.email`?", ["At the address /graphql","At the field or in the layer that loads the data","In the app","In the name of the field"], 1, "There are many ways through the graph to the same object."],
  ["m", "In which situation is GraphQL most worthwhile?", ["One website and one backend by the same small team","A public interface for file downloads","Two Python services that exchange numbers","Several different clients that need different pieces of linked data"], 3, "Otherwise you pay for loaders, limits and rights per field without much use."],
  ["o", `async def load(ids):
    rows = [(1, "Ada"), (2, "Guido"), (3, "Grace")]     # sorted by the database
    return [name for i, name in rows if i in ids]

keys = [3, 1]
print(dict(zip(keys, await load(keys))))`, ["{3: 'Grace', 1: 'Ada'}","{1: 'Ada', 3: 'Grace'}","{3: 'Ada', 1: 'Grace'}","{3: 'Grace'}"], 2, "The classic bug: the order of the rows is not the order of the keys."],
  ["o", `async def load(ids):
    by_id = {i: n for i, n in [(1, "Ada"), (3, "Grace")]}
    return [by_id.get(i) for i in ids]

print(await load([3, 2, 1]))`, ["['Grace', None, 'Ada']","['Ada', 'Grace']","['Ada', None, 'Grace']","KeyError: 2"], 0, "Same length, same order, None in the place of the missing one."],
  ["o", `import asyncio
class Loader:
    def __init__(self): self.batches, self.waiting = [], []
    async def load(self, key):
        if not self.waiting:
            asyncio.get_running_loop().call_soon(self.dispatch)
        future = asyncio.get_running_loop().create_future()
        self.waiting.append((key, future))
        return await future
    def dispatch(self):
        self.batches.append([k for k, _ in self.waiting])
        for k, f in self.waiting: f.set_result(k * 10)
        self.waiting = []

a, b = Loader(), Loader()
await asyncio.gather(*(a.load(i) for i in (1, 2, 3)))
for i in (1, 2, 3):
    await b.load(i)
print(a.batches, b.batches)`, ["[[1, 2, 3]] [[1, 2, 3]]","[[1], [2], [3]] [[1], [2], [3]]","[[1, 2, 3]] [[1], [2], [3]]","[[1], [2], [3]] [[1, 2, 3]]"], 2, "Awaiting one after the other gives each key a round of its own."],
  ["o", `def objects(levels, first):
    total, parents = 0, 1
    for _ in range(levels):
        parents *= first
        total += parents
    return total

print(objects(1, 20), objects(3, 20), objects(5, 10))`, ["20 60 50","20 8420 111110","20 8000 100000","21 8421 111111"], 1, "20 + 400 + 8000. Each level multiplies, so the depth is what costs."],
  ["o", `def snake_to_camel(name):
    first, *rest = name.split("_")
    return first + "".join(w.capitalize() for w in rest)

print([snake_to_camel(n) for n in ("title", "starts_at", "speaker_home_page")])`, ["['Title', 'StartsAt', 'SpeakerHomePage']","['title', 'starts_at', 'speaker_home_page']","['title', 'startsat', 'speakerhomepage']","['title', 'startsAt', 'speakerHomePage']"], 3, "This is what the client sees of your Python names."],
  ["o", `calls = []
class Talk:
    def title(self): calls.append("title"); return "GIL"
    def speaker(self): calls.append("speaker"); return "Ada"

def execute(obj, fields):
    return {f: getattr(obj, f)() for f in fields}

print(execute(Talk(), ["title"]), calls)`, ["{'title': 'GIL'} ['title']","{'title': 'GIL', 'speaker': 'Ada'} ['title', 'speaker']","{'title': 'GIL'} ['title', 'speaker']","{'title': 'GIL', 'speaker': None} ['title']"], 0, "What is not asked for is not calculated."],
  ["o", `import asyncio
log = []
async def field(name, rounds):
    log.append(name)
    for _ in range(rounds): await asyncio.sleep(0)
    log.append("/" + name)

async def main():
    await asyncio.gather(field("photo", 2), field("name", 1))
    return log
print(await main())`, ["['photo', '/photo', 'name', '/name']","['photo', 'name', '/name', '/photo']","['name', '/name', 'photo', '/photo']","['photo', 'name', '/photo', '/name']"], 1, "Siblings run at the same time; the quicker one is ready first."],
  ["o", `class Null(Exception): pass
def complete(value, nullable):
    if value is None and not nullable: raise Null
    return value
def talk(photo, photo_nullable, talk_nullable):
    try: return {"photo": complete(photo, photo_nullable)}
    except Null: return complete(None, talk_nullable)

print(talk(None, True, True), talk(None, False, True), talk("p.jpg", False, True))`, ["{'photo': None} {'photo': None} {'photo': 'p.jpg'}","None None {'photo': 'p.jpg'}","{'photo': None} None {'photo': 'p.jpg'}","{'photo': None} {} {'photo': 'p.jpg'}"], 2, "If the field may not be null, its parent becomes null instead."],
  ["o", `response = {"status": 200, "data": {"talks": [{"photo": None}]}, "errors": [{"path": ["talks", 0, "photo"]}]}
def http_monitor(r): return r["status"] < 400
def graphql_monitor(r): return r["status"] < 400 and not r.get("errors")
print(http_monitor(response), graphql_monitor(response), response["errors"][0]["path"][-1])`, ["False False photo","True True photo","True False 0","True False photo"], 3, "Status 200 does not mean that everything worked. Look at `errors` too."],
  ["o", `from dataclasses import dataclass
@dataclass
class Registered: seat: int
@dataclass
class SoldOut: waiting: int

def register(free):
    return Registered(free) if free else SoldOut(12)

def app(result):
    match result:
        case Registered(seat): return f"seat {seat}"
        case SoldOut(waiting): return f"{waiting} waiting"
print(app(register(3)), "/", app(register(0)))`, ["seat 3 / 12 waiting","seat 3 / seat 0","3 waiting / 12 waiting","seat 3 / None"], 0, "An expected result is a type, and the client treats each case."],
  ["o", `import re
def aliases(query):
    return len(re.findall(r"\\w+\\s*:\\s*\\w+\\s*\\(", query))
attack = "mutation { " + " ".join(f'a{i}: login(pin: "{i:04}") {{ ok }}' for i in range(500)) + " }"
requests = 1
print(requests, aliases(attack), aliases('{ talks(first: 5) { title } }'))`, ["500 500 0","1 1 1","1 500 0","1 500 1"], 2, "One request, five hundred attempts. A limit per request does not see it."],
  ["o", `cache = {}
def load(user, key):
    if key not in cache:
        cache[key] = "secret" if user == "staff" else "hidden"
    return cache[key]

print(load("staff", "email:7"), load("guest", "email:7"))`, ["secret hidden","secret secret","hidden hidden","hidden secret"], 1, "A cache that outlives the request gives away what was loaded with other rights."],
  ["t", "What problem does GraphQL solve, and what does it cost?", "With REST a screen often needs several requests one after another and gets many fields that it does not use, or the server collects special addresses for each client. With GraphQL the client describes the shape of the answer and gets it with one request, checked against a schema with types. That suits several clients with different needs. The costs are on the server: unknown queries, the N+1 problem, limits for depth and cost, rights on each field instead of each address, no HTTP caching, monitoring that has to look into the answer. For a single client by the same team this is seldom worth it."],
  ["t", "Explain the N+1 problem in GraphQL and its solution.", "The resolver of a field is called for each parent object. If a list has 50 talks and the resolver of speaker makes a query, there are 51 queries. The resolver cannot see its neighbours, and the server does not know beforehand whether speakers are wanted at all. The solution is a DataLoader: each resolver calls load with its key and waits. In the next round of the event loop the loader calls a batch function with all the keys, which makes one query with IN. The results are handed out, so 51 becomes 2. A test that counts the queries keeps it that way."],
  ["t", "Which rules apply to the batch function of a DataLoader, and what goes wrong otherwise?", "It gets a list of keys and must return a list of exactly the same length in exactly the same order. The database promises neither: rows come in any order, and missing ones are simply absent. If I returned the rows directly, talks would get the wrong speakers without any error. So I build a dict from key to row and create the result from the keys, with None or an exception object for missing ones. For relations with many children I group the rows by key and return a list of lists. In addition the loader must live only as long as the request."],
  ["t", "How does a DataLoader know when to start its batch?", "It uses the event loop. The first load call creates a future and schedules the dispatch with call_soon, so for the next round. In the current round all other resolvers that are ready still run and register their keys, since the executor started them together with gather. Then the dispatch takes the list, calls the batch function, and fulfils the futures. It follows that it does nothing for you if you await load in a for loop, because every key gets its own round. For several keys I use load_many or gather."],
  ["t", "How do you protect a public GraphQL server against expensive queries?", "One request can ask for millions of objects, so limits per request are not enough. I limit the depth, the number of aliases and the number of tokens, in Strawberry with ready extensions. Each list has a maximum page size. A cost calculation before the execution multiplies the page sizes and refuses what is too expensive, and I can subtract the cost from a budget per user instead of counting requests. There is a time limit for the whole request and for each database query. If only our own apps are clients, I allow only persisted queries from the build, which is the safest solution."],
  ["t", "How do you treat errors in GraphQL?", "I distinguish expected and unexpected ones. Expected results such as sold out or already registered are part of the schema: the mutation returns a union, and the client has to deal with each case. Unexpected ones, such as a database failure, appear in errors with a path; an extension masks the details and I log them. Since partial answers are possible, I decide for each field whether it may be null: a failing non-null field makes its parent null, up to the whole answer. And because the status is mostly 200, the monitoring has to count the errors in the answers."],
  ["t", "Where do you check permissions in a GraphQL application?", "Not only at the entrance, since there is just one address and many ways through the graph to the same object. Authentication happens once per request: the context contains the user. Authorization stands where the data are loaded, in the service layer or in the loader, so that every way passes it; for single fields Strawberry offers permission classes. I also pay attention that a DataLoader is created per request, otherwise it would hand objects to a user that were loaded for another one. A test asks for the protected field through several paths."],
  ["t", "How do you develop a GraphQL schema further without versions?", "Adding is always possible: new types, new fields, new optional arguments, because clients get only what they ask for. Removing and renaming are breaking changes. So I add the new field beside the old one, mark the old one as deprecated with a reason, and look into the logs at who still uses it, which works well because each query names its fields. When nobody does any more, I remove it. Changes from nullable to non-null in arguments, or the other way round in results, also break clients. The exported schema lies in the repository, and a tool compares it in every pull request."],
  ["t", "How does caching work with GraphQL, compared to REST?", "With REST each resource has an address, so browsers, proxies and a CDN can store answers by Cache-Control and ETag. GraphQL sends different questions as POST to one address, which these caches do not store. So the cache moves: clients such as Apollo store objects by type and id, which is why each query should ask for the id. On the server a DataLoader avoids double loading within a request, and Redis stores objects or expensive fields. With persisted queries a GET with a hash is possible, and then a CDN can store public answers again."],
  ["t", "How do you test a GraphQL API built with Strawberry?", "Most of the logic lies in functions and services without GraphQL and gets ordinary tests. For the schema I call schema.execute with a query, variables and a context with a fake user, without any HTTP, and check data and errors. Important tests are: the number of database queries for a list, so that no N+1 creeps in, protected fields through various paths, queries that are too deep or too expensive and have to be refused, and the partial answer when one field fails. A few tests go through HTTP to check login and context. And the exported schema is compared with the stored version."],
  ["c", "A DataLoader", "Write the class `DataLoader(batch)`. `load(key)` returns something you can await with the value for the key. All keys that are requested in the same round of the event loop go to `await batch(keys)` in **one** call, each key once, in the order of the first request. The same key is loaded only once during the life of the loader. If the batch returns an exception object in one place, only the waiting code for this key gets it raised; if the lengths do not match, all get a `ValueError`. `clear(key)` forgets a key.", `import asyncio

class DataLoader:
    def __init__(self, batch):
        self.batch = batch
    async def load(self, key):
        return (await self.batch([key]))[0]
    def clear(self, key):
        pass`, `batches = []
async def batch(keys):
    batches.append(list(keys))
    await asyncio.sleep(0)
    return [KeyError(k) if k < 0 else k * 10 for k in keys]
loader = DataLoader(batch)
async def get(k): return await loader.load(k)
assert await asyncio.gather(*(get(k) for k in (3, 1, 3, 2))) == [30, 10, 30, 20]
assert batches == [[3, 1, 2]], batches
assert await get(1) == 10 and batches == [[3, 1, 2]], "the second time from the cache"
loader.clear(1)
assert await get(1) == 10 and batches[-1] == [1]
good, bad = await asyncio.gather(get(5), get(-1), return_exceptions=True)
assert good == 50 and isinstance(bad, KeyError), "only one key fails"
async def short(keys): return [1]
broken = DataLoader(short)
async def get2(k): return await broken.load(k)
results = await asyncio.gather(get2(1), get2(2), return_exceptions=True)
assert [type(r) for r in results] == [ValueError, ValueError]`, `import asyncio

class DataLoader:
    def __init__(self, batch):
        self.batch, self.futures, self.waiting, self.tasks = batch, {}, [], set()

    def load(self, key):
        if key not in self.futures:
            loop = asyncio.get_running_loop()
            future = self.futures[key] = loop.create_future()
            if not self.waiting:
                loop.call_soon(self._dispatch)
            self.waiting.append((key, future))
        return self.futures[key]

    def clear(self, key):
        self.futures.pop(key, None)

    def _dispatch(self):
        waiting, self.waiting = self.waiting, []
        task = asyncio.ensure_future(self._run(waiting))
        self.tasks.add(task)
        task.add_done_callback(self.tasks.discard)

    async def _run(self, waiting):
        try:
            values = await self.batch([key for key, _ in waiting])
            if len(values) != len(waiting):
                raise ValueError("wrong number of results")
        except Exception as error:
            values = [error] * len(waiting)
        for (_, future), value in zip(waiting, values):
            if future.done():
                continue
            if isinstance(value, Exception):
                future.set_exception(value)
            else:
                future.set_result(value)`],
  ["c", "Depth and cost", "A query is a list of fields `(name, first, children)`: `first` is None for a single value or object and a number for a list, `children` is a list of fields. Write `depth(fields)`, the number of levels (0 for an empty list), and `cost(fields)`: each field costs 1 for each time it is resolved, and a list with `first` n resolves its children n times. Write `check(fields, max_depth, max_cost)`, which raises `ValueError(\"depth\")` or `ValueError(\"cost\")` (the depth is checked first), otherwise returns the cost.", `def depth(fields):
    return 1

def cost(fields):
    return len(fields)

def check(fields, max_depth, max_cost):
    return cost(fields)`, `title = ("title", None, [])
assert depth([]) == 0 and cost([]) == 0
assert depth([title]) == 1 and cost([title]) == 1
talks = [("talks", 50, [title, ("speaker", None, [("name", None, [])])])]
assert depth(talks) == 3
assert cost(talks) == 1 + 50 * (1 + 1 + 1), cost(talks)
deep = [("a", 20, [("b", 20, [("c", 20, [title])])])]
assert cost(deep) == 1 + 20 + 400 + 8000 and depth(deep) == 4
assert depth([title, deep[0]]) == 4 and cost([title, deep[0]]) == 8422
assert check(talks, 5, 1000) == 151
def why(*a):
    try: check(*a)
    except ValueError as e: return str(e)
assert why(deep, 3, 10) == "depth" and why(deep, 4, 8000) == "cost" and why(deep, 4, 8421) is None`, `def depth(fields):
    return max((1 + depth(children) for _, _, children in fields), default=0)

def cost(fields):
    return sum(1 + (1 if first is None else first) * cost(children) for _, first, children in fields)

def check(fields, max_depth, max_cost):
    if depth(fields) > max_depth:
        raise ValueError("depth")
    total = cost(fields)
    if total > max_cost:
        raise ValueError("cost")
    return total`],
  ["c", "Execute with partial answers", "Write the async function `execute(fields, parent, resolvers, errors, path=())`. `fields` is a dict from name to child fields (a dict, or None for a value). `resolvers` maps a name to an async function that gets `parent`; without an entry take `parent[name]`. All fields of a level run **at the same time**. If a resolver raises an `Exception`, the field becomes None and `errors` gets `{\"path\": [...], \"message\": str(error)}`. For lists each element is executed, and its index is part of the path. None stays None. Return a dict in the order of `fields`.", `import asyncio

async def execute(fields, parent, resolvers, errors, path=()):
    result = {}
    for name in fields:
        result[name] = await resolvers[name](parent)
    return result`, `started = []
async def talks(p): return [{"title": "GIL", "id": 1}, {"title": "JIT", "id": 2}]
async def photo(p):
    if p["id"] == 2: raise RuntimeError("service down")
    return "p1.jpg"
async def speaker(p): return {"name": "Ada"} if p["id"] == 1 else None
R = {"talks": talks, "photo": photo, "speaker": speaker}
errors = []
answer = await execute({"talks": {"title": None, "photo": None, "speaker": {"name": None}}}, None, R, errors)
assert answer == {"talks": [{"title": "GIL", "photo": "p1.jpg", "speaker": {"name": "Ada"}}, {"title": "JIT", "photo": None, "speaker": None}]}, answer
assert errors == [{"path": ["talks", 1, "photo"], "message": "service down"}], errors
assert list(answer["talks"][0]) == ["title", "photo", "speaker"]
gate = asyncio.Event()
async def waits(p): await asyncio.wait_for(gate.wait(), 2); return 1
async def opens(p): gate.set(); return 2
errors = []
assert await execute({"waits": None, "opens": None}, None, {"waits": waits, "opens": opens}, errors) == {"waits": 1, "opens": 2} and errors == [], "at the same time"
async def tags(p): return ["a", "b"]
assert await execute({"tags": None}, None, {"tags": tags}, errors) == {"tags": ["a", "b"]}`, `import asyncio

async def execute(fields, parent, resolvers, errors, path=()):
    async def one(name, children):
        here = (*path, name)
        try:
            value = await resolvers[name](parent) if name in resolvers else parent[name]
        except Exception as error:
            errors.append({"path": list(here), "message": str(error)})
            return None
        if children is None or value is None:
            return value
        if isinstance(value, list):
            return list(await asyncio.gather(*(
                execute(children, item, resolvers, errors, (*here, i)) for i, item in enumerate(value))))
        return await execute(children, value, resolvers, errors, here)

    values = await asyncio.gather(*(one(name, children) for name, children in fields.items()))
    return dict(zip(fields, values))`],
],
/* == end graphql-python == */
/* == websockets-python == */
'websockets-python': [
  ["m", "How does a WebSocket connection begin?", ["With an HTTP GET request that has the header `Upgrade: websocket`","With a UDP packet","With a POST that contains JSON","With a DNS query"], 0, "The server answers 101 Switching Protocols, and then the protocol changes."],
  ["m", "Which status code does the server send when it accepts the handshake?", ["200","101","204","301"], 1, "Switching Protocols. After that there is no HTTP on this connection any more."],
  ["m", "What is the main difference between SSE and WebSockets?", ["SSE is encrypted, WebSockets are not","SSE is faster","SSE goes only from the server to the client, a WebSocket in both directions","WebSockets work only on phones"], 2, "For one direction SSE is simpler and reconnects by itself."],
  ["m", "What ends an event in an SSE stream?", ["A semicolon","The text END","The end of the connection","An empty line"], 3, "So a line break in the data has to become several data: lines."],
  ["m", "What does the browser send when an EventSource reconnects?", ["The header `Last-Event-ID` with the last number it saw","All events that it has already seen","Nothing","The time of the interruption"], 0, "If you numbered the events, you can deliver what was missed."],
  ["m", "Why does an auction server need two tasks for each WebSocket?", ["One for text and one for bytes","While one waits for messages from the client, the other must be able to send","One for each processor core","Python demands it"], 1, "`await receive` waits, and a bid of somebody else must not wait with it."],
  ["m", "What happens in `for ws in clients: await ws.send_text(bid)` if one client has a full buffer?", ["It is skipped","Its message is dropped","All the clients behind it wait","The server ends"], 2, "send waits until the network takes something again."],
  ["m", "A client’s queue is full, and it is about the current price. What is sensible?", ["Wait until there is space","Double the queue","Block the bidder","Throw away the old prices and keep the newest"], 3, "Nobody needs the old prices any more."],
  ["m", "A client’s queue is full, and it is a chat. What is sensible?", ["Disconnect; it comes back and fetches what it missed","Drop a message in silence","Make all the others wait","Restart the server"], 0, "No message may be missing without being noticed."],
  ["m", "What is a ping in a WebSocket good for?", ["It measures the speed of the browser","It finds dead connections and keeps idle ones alive in proxies","It transports small messages","It renews the certificate"], 1, "If no pong comes back in time, the connection is closed."],
  ["m", "What does the close code 1006 mean?", ["Normal end","Message too large","The connection broke without a farewell; nobody sends this code","The server restarts"], 2, "The browser reports it when it got no close frame."],
  ["m", "You start four workers, and part of the viewers sees no bids. Why?", ["Uvicorn supports no WebSockets with workers","The bids are too large","The browsers are too old","Each process knows only its own connections"], 3, "A common place such as Redis has to connect the processes."],
  ["m", "What does Redis Pub/Sub guarantee to a subscriber who is away for a moment?", ["Nothing, the messages of this time are lost","Delivery within a minute","Delivery after the reconnection","Exactly one delivery"], 0, "Redis Streams store entries, Pub/Sub does not."],
  ["m", "In which order do you connect a new viewer without a gap?", ["Read the state, then subscribe","Subscribe, then read the state, ignore duplicates","Only subscribe","Only read the state"], 1, "Otherwise a bid can slip in between."],
  ["m", "Why must a WebSocket server check the `Origin` header?", ["For statistics","To choose the language","A foreign page can open the connection, and the cookies of the user come along","Because it is encrypted"], 2, "The CORS rules do not protect WebSockets."],
  ["m", "Why not `wss://…?token=<token valid for a year>`?", ["Addresses may not contain a question mark","The token would be too long","WebSockets have no addresses","Addresses land in logs"], 3, "Take a ticket that works once and only for some seconds."],
  ["m", "Why do clients reconnect after a random pause?", ["So that not all return in the same second after a deployment","So that the server does not recognise them","Because the ping needs time","To save battery"], 0, "Otherwise a freshly started server meets a stampede."],
  ["m", "What is the default for `ping_interval` in the library websockets?", ["1 second","20 seconds","5 minutes","There is no ping"], 1, "And another 20 seconds for the answer."],
  ["m", "nginx in front of an SSE address passes on the events only after a long time, all at once. Why?", ["SSE does not work with nginx","The events have no number","nginx collects the answer first (buffering)","The browser is waiting"], 2, "`X-Accel-Buffering: no` or `proxy_buffering off`."],
  ["m", "The state of a parcel changes twice a day. What do you take?", ["A WebSocket","SSE with a ping every 15 seconds","Redis Streams in the browser","Polling every few minutes, with an ETag"], 3, "The simplest thing that is fast enough."],
  ["o", `import base64, hashlib
GUID = "258EAFA5-E914-47DA-95CA-C5AB0DC85B11"
def accept(key):
    return base64.b64encode(hashlib.sha1((key + GUID).encode()).digest()).decode()

a = accept("dGhlIHNhbXBsZSBub25jZQ==")
print(a == accept("dGhlIHNhbXBsZSBub25jZQ=="), len(a), len(base64.b64decode(a)))`, ["True 28 20","False 28 20","True 40 20","True 20 28"], 0, "The same key always gives the same answer: SHA-1 has 20 bytes, 28 characters in base64."],
  ["o", `def head(size, masked):
    extra = 0 if size < 126 else 2 if size < 65536 else 8
    return 2 + extra + (4 if masked else 0)

print(head(40, False), head(40, True), head(1000, False), head(100_000, True))`, ["2 2 4 10","1 5 3 13","2 6 4 14","2 6 2 6"], 2, "Two bytes at least, more for long messages, and four for the mask of the client."],
  ["o", `def xor(data, mask):
    return bytes(b ^ mask[i % 4] for i, b in enumerate(data))

mask = b"\\x01\\x02\\x03\\x04"
print(xor(b"900", mask) == b"900", xor(xor(b"900", mask), mask))`, ["True b'900'","False b'831'","True b'\\x00\\x00\\x00'","False b'900'"], 3, "Applying the mask twice gives the original again. It is no encryption: the mask stands beside it."],
  ["o", `def event(data, id=None):
    lines = [] if id is None else [f"id: {id}"]
    lines += [f"data: {x}" for x in data.split("\\n")]
    return "\\n".join(lines) + "\\n\\n"

print(repr(event("a\\nb", 7)))`, ["'id: 7\\ndata: a\\ndata: b\\n\\n'","'id: 7\\ndata: a\\nb\\n\\n'","'id: 7\\ndata: a\\n\\ndata: b\\n\\n'","'id: 7 data: a b'"], 0, "Each line of the data gets its own data:, and the empty line ends the event."],
  ["o", `import asyncio
q = asyncio.Queue(2)
for price in (900, 910, 920, 930):
    if q.full():
        while not q.empty():
            q.get_nowait()
    q.put_nowait(price)
print([q.get_nowait() for _ in range(q.qsize())])`, ["[900, 910]","[920, 930]","[930]","[910, 920, 930]"], 1, "At 920 it is full, so both old ones go. 930 fits in again."],
  ["o", `import asyncio
async def main():
    got, stuck = [], asyncio.Event()
    async def send(name, x):
        if name == "lift":
            await stuck.wait()
        got.append(name)
    async def loop():
        for name in ("a", "lift", "b"):
            await send(name, 900)
    task = asyncio.create_task(loop())
    for _ in range(5): await asyncio.sleep(0)
    before = list(got)
    stuck.set(); await task
    return before, got

print(await main())`, ["(['a', 'b'], ['a', 'b', 'lift'])","([], ['a', 'lift', 'b'])","(['a'], ['a', 'lift', 'b'])","(['a', 'lift', 'b'], ['a', 'lift', 'b'])"], 2, "b is quick, but it stands behind the slow one in the loop."],
  ["o", `clients = {"a", "b", "c"}
try:
    for c in clients:
        clients.discard("a"); clients.discard("b"); clients.add("d")
    print("ok")
except RuntimeError as e:
    print(e)`, ["ok","dictionary changed size during iteration","'a'","Set changed size during iteration"], 3, "Somebody joins or leaves while the loop waits. Go over a copy: list(clients)."],
  ["o", `class Bus:
    def __init__(self): self.subscribers = []
    def publish(self, m):
        for s in self.subscribers: s.append(m)

bus, a, b = Bus(), [], []
bus.subscribers.append(a)
bus.publish(1)
bus.subscribers.append(b)
bus.publish(2)
bus.subscribers.remove(a)
bus.publish(3)
print(a, b)`, ["[1, 2] [2, 3]","[1, 2, 3] [1, 2, 3]","[1, 2] [1, 2, 3]","[1] [2, 3]"], 0, "Pub/Sub delivers only to those who are listening at this moment."],
  ["o", `stored = [(41, "x"), (42, "y"), (43, "z")]
queue = [(43, "z"), (44, "w")]             # arrived after subscribing
def resume(last):
    out = []
    for n, m in stored + queue:
        if n > last:
            out.append(m); last = n
    return out

print(resume(42), resume(0))`, ["['z', 'z', 'w'] ['x', 'y', 'z', 'z', 'w']","['z', 'w'] ['x', 'y', 'z', 'w']","['w'] ['x', 'y', 'z', 'w']","['y', 'z', 'w'] ['x', 'y', 'z', 'w']"], 1, "43 stands in the store and in the queue. The number makes the duplicate harmless."],
  ["o", `viewers, interval = 5000, 2
print(viewers // interval, end=" ")
bids_per_second, collected = 20, 10
print(viewers * bids_per_second, viewers * collected)`, ["10000 100000 50000","2500 5000 5000","2500 100000 50000","2500 100 500"], 2, "Requests per second when polling; sends per second without and with collecting for 100 ms."],
  ["o", `ALLOWED = {"https://auction.example"}
def handshake(headers, tickets):
    if headers.get("origin") not in ALLOWED: return 1008
    if tickets.pop(headers.get("ticket"), None) is None: return 1008
    return "accept"

t = {"t1": "ada"}
good = {"origin": "https://auction.example", "ticket": "t1"}
evil = {"origin": "https://evil.example", "ticket": "t1"}
print(handshake(evil, t), handshake(good, t), handshake(good, t))`, ["1008 accept accept","accept accept 1008","1008 1008 1008","1008 accept 1008"], 3, "The foreign origin is refused before the ticket is used, and a ticket works only once."],
  ["o", `import asyncio
async def main():
    log = []
    async def read():
        await asyncio.sleep(0)
        raise ConnectionError
    async def write():
        try: await asyncio.sleep(60)
        finally: log.append("writer ended")
    try:
        async with asyncio.TaskGroup() as tg:
            tg.create_task(read()); tg.create_task(write())
    except* ConnectionError:
        log.append("disconnected")
    return log
print(await main())`, ["['disconnected']","['writer ended', 'disconnected']","['disconnected', 'writer ended']","['writer ended']"], 1, "The group ends the writer as soon as the reader fails, and only then goes on."],
  ["t", "Compare polling, Server-Sent Events and WebSockets. When do you take which?", "With polling the client asks at intervals. It is simple and robust and right for things that change seldom, especially with an ETag. SSE is an HTTP answer that stays open and in which the server sends events; login, proxies and logging work as usual, and the browser reconnects by itself with the last id. It fits prices, notifications, progress and the output of language models. A WebSocket is a channel of its own in both directions with little overhead, for chats, games and common editing. It costs more: reconnection, login, heartbeats and proxies are my business. I begin with the simplest one that is fast enough."],
  ["t", "How do you send a message to 5,000 WebSocket clients without one slow client holding up the others?", "I never await send in a loop over the clients. Each connection gets a limited queue and a writing task of its own. Publishing only calls put_nowait for each queue, which does not wait, so nobody depends on anybody else. If a queue is full, the client is too slow, and what happens then depends on the content: for prices I throw away the old values and keep the newest, for a chat I disconnect the client, which comes back and fetches the missing messages. A limit is essential, since otherwise dead clients fill the memory. For many messages I collect some for 100 milliseconds."],
  ["t", "Your WebSocket application works with one worker, but not with four. Why, and what do you do?", "The list of connections lives in the memory of one process. A message that arrives in worker A is given only to the clients of worker A. So I need a connection between the processes: each one subscribes to a channel in Redis, messages are published there, and each process passes them on to its own clients. One subscription per process is enough. Pub/Sub does not store anything, so if no message may be lost I write it to the database or a Redis Stream first and use the message as a hint. Information about who is online also moves to Redis, with an expiry time."],
  ["t", "A client loses its connection for 30 seconds. How do you make sure that it misses nothing?", "Each message has a rising number. The client remembers the last one and sends it when it reconnects, with SSE that happens automatically by Last-Event-ID. The server first subscribes to the live messages, then reads everything after this number from the store, sends it, and then goes on with the live ones. Because of this order there is no gap, but there may be duplicates, which are recognised by the number. For data where only the last state counts, such as a price, it is simpler: after connecting I send the complete state. The client waits for a random, growing time before it reconnects."],
  ["t", "How do you secure a WebSocket endpoint?", "CORS does not protect WebSockets, so I compare the Origin header with my own pages before I accept, otherwise a foreign page can use the cookies of a user. For the login I use the cookie or a ticket that was given out by HTTP and is valid once and for a few seconds; I do not put long-lived tokens into the address, because it appears in logs. After that I check the rights for each message, validate the content, and limit the size, the rate and the number of connections per user. The connection is always wss. And if the rights are withdrawn, open connections must be closed."],
  ["t", "How do you notice that a client is no longer there?", "If the client closes properly, a close frame arrives and receive raises or the loop ends. If the network disappears, TCP reports nothing for a long time. So the server sends a ping regularly, for example every 20 seconds, and closes if no pong comes back in time; the libraries do that by default. The ping also prevents proxies from cutting idle connections. In my code the removal from the hub stands in a finally block, so that it happens in every case. Entries about presence in Redis have an expiry time, because a crashed server cannot sign off its clients."],
  ["t", "What happens to WebSocket connections during a deployment, and how do you prepare for it?", "All connections of the old server end. It should stop accepting new ones, send a close frame with code 1012 or 1001, and end after a grace period. The clients reconnect, and if they all did it at once, logins and queries would overload the new servers. So they wait for a random time that grows with each attempt. After reconnecting they say what they saw last and get the rest. I replace the servers one after another, so that only a part has to reconnect at a time. And I test this, by restarting a server on purpose while a load test is running."],
  ["t", "How does SSE work technically, and which traps are there?", "The browser makes an ordinary GET, and the server answers with the type text/event-stream and does not end the answer. Events are blocks of lines with data, event and id, ended by an empty line. If the connection breaks, the EventSource reconnects and sends Last-Event-ID. Traps: proxies that buffer, so I switch that off by a header; idle connections are cut, so I send a comment line regularly; with HTTP/1.1 there are only six connections per host, so HTTP/2 is needed; EventSource cannot set headers, so the login goes by cookie; and line breaks in the data have to be split into several data lines."],
  ["t", "How do you test code with WebSockets?", "I separate the logic from the connection. The hub with its queues is an ordinary class, and I test it with fake clients: one that gets stuck, one that breaks, one that joins while something is being sent. I check that the others get everything and that the slow one is treated according to the rule. The protocol of my messages gets tests for invalid and unknown types. For the whole way I use the test client of FastAPI or a real server on a free port with a client from the library websockets. And a load test with some thousand connections shows memory, delay and what happens during a restart."],
  ["t", "How many WebSocket connections can a Python server hold, and what limits it?", "Idle connections are cheap: with asyncio each one costs some tens of kilobytes, so ten thousand per process are realistic if the limit for open files has been raised. What limits is the work: the number of messages times the number of receivers, JSON, compression and TLS, all on one core per process. 5,000 viewers and 20 bids a second are already 100,000 sends. So I encode a message only once, collect several within a short time, send only to those who are interested, switch compression off for small messages, and spread connections over several processes with Redis between them. I measure this with a load test instead of guessing."],
  ["c", "A hub with queues", "Write the class `Hub(size, latest=False)`. `join()` returns a new `asyncio.Queue(size)` and remembers it, `leave(queue)` forgets it (also if it is unknown). `publish(message)` is **not** async and puts the message into all queues. If a queue is full: with `latest=True` it is emptied first, and then gets only the new message; otherwise the client is removed, its queue is emptied, and gets a single `None` as a sign to end. It returns the number of the queues that got the message.", `import asyncio

class Hub:
    def __init__(self, size, latest=False):
        self.queues = []
    def join(self):
        self.queues.append(asyncio.Queue())
        return self.queues[-1]
    def leave(self, queue):
        self.queues.remove(queue)
    def publish(self, message):
        return 0`, `def drain(q):
    out = []
    while not q.empty(): out.append(q.get_nowait())
    return out
h = Hub(2)
a, b = h.join(), h.join()
assert h.publish(1) == 2 and h.publish(2) == 2
assert drain(a) == [1, 2]
assert h.publish(3) == 1, "b was full"
assert drain(b) == [None] and drain(a) == [3]
assert h.publish(4) == 1 and b.empty(), "b no longer belongs to it"
h.leave(b); h.leave(a)
assert h.publish(5) == 0
p = Hub(3, latest=True)
s, f = p.join(), p.join()
seen = []
for price in range(900, 950, 10):
    assert p.publish(price) == 2
    seen += drain(f)
assert seen == [900, 910, 920, 930, 940] and drain(s) == [930, 940]`, `import asyncio

class Hub:
    def __init__(self, size, latest=False):
        self.size, self.latest, self.queues = size, latest, set()

    def join(self):
        queue = asyncio.Queue(self.size)
        self.queues.add(queue)
        return queue

    def leave(self, queue):
        self.queues.discard(queue)

    def publish(self, message):
        reached = 0
        for queue in list(self.queues):
            if queue.full():
                while not queue.empty():
                    queue.get_nowait()
                if not self.latest:
                    self.queues.discard(queue)
                    queue.put_nowait(None)
                    continue
            queue.put_nowait(message)
            reached += 1
        return reached`],
  ["c", "An SSE parser", "Write the class `EventSource`. `feed(text)` gets any piece of the stream and returns the list of the events completed by it, each as `(name, data)`. Lines end with `\\n`, an event with an empty line. `data:` lines are joined with a line break, `event:` sets the name (otherwise \"message\"), `id:` sets `last_id` when the event is complete, lines beginning with `:` are ignored. One blank after the colon is removed. A block without data yields no event (but its id counts). `reset()` throws away what is incomplete, `last_id` stays.", `class EventSource:
    def __init__(self):
        self.last_id = None
    def feed(self, text):
        return []
    def reset(self):
        pass`, `e = EventSource()
assert e.feed("data: a\\n\\n") == [("message", "a")]
assert e.feed("event: bid\\nid: 7\\nda") == [] and e.last_id is None, "not complete yet"
assert e.feed("ta: 900\\n") == [] and e.feed("\\n") == [("bid", "900")] and e.last_id == "7"
assert e.feed(": ping\\n\\n") == []
assert e.feed("data: x\\ndata:  y\\ndata:z\\n\\ndata: next\\n\\n") == [("message", "x\\n y\\nz"), ("message", "next")]
assert e.feed("id: 8\\n\\n") == [] and e.last_id == "8"
assert e.feed('data: {"a": "b: c"}\\n\\n') == [("message", '{"a": "b: c"}')], "only the first colon separates"
e.feed("id: 9\\ndata: lost"); e.reset()
assert e.last_id == "8" and e.feed("data: new\\n\\n") == [("message", "new")]`, `class EventSource:
    def __init__(self):
        self.last_id, self.buffer = None, ""

    def feed(self, text):
        self.buffer += text
        events = []
        while "\\n\\n" in self.buffer:
            block, self.buffer = self.buffer.split("\\n\\n", 1)
            name, data = "message", []
            for line in block.split("\\n"):
                field, _, value = line.partition(":")
                value = value.removeprefix(" ")
                if field == "data":
                    data.append(value)
                elif field == "event":
                    name = value
                elif field == "id":
                    self.last_id = value
            if data:
                events.append((name, "\\n".join(data)))
        return events

    def reset(self):
        self.buffer = ""`],
  ["c", "Go on without a gap", "Write the async generator `follow(store, bus, last)`. `store.after(n)` (async) returns a sorted list of `(number, message)` with number > n. `bus.subscribe()` returns an `asyncio.Queue` with the live messages of the same form, where `None` means the end; `bus.unsubscribe(queue)` ends it. Deliver every message with a number > `last` exactly once and in order, also if one arrives **while** the store is being read. Unsubscribe in every case, also if the consumer stops early.", `async def follow(store, bus, last):
    for item in await store.after(last):
        yield item
    queue = bus.subscribe()
    while (item := await queue.get()) is not None:
        yield item`, `import asyncio
class Bus:
    def __init__(self): self.queues = []
    def subscribe(self): q = asyncio.Queue(); self.queues.append(q); return q
    def unsubscribe(self, q): self.queues.remove(q)
    def publish(self, m):
        for q in self.queues: q.put_nowait(m)
class Store:
    def __init__(self, bus): self.rows, self.bus = [(41, "a"), (42, "b"), (43, "c")], bus
    async def after(self, n):
        await asyncio.sleep(0)
        self.rows.append((44, "d")); self.bus.publish((44, "d"))      # arrives while reading
        result = [r for r in self.rows if r[0] > n]
        self.rows.append((45, "e")); self.bus.publish((45, "e"))      # and one just after
        self.bus.publish((46, "f")); self.bus.publish(None)
        return result
bus = Bus()
got = [x async for x in follow(Store(bus), bus, 42)]
assert got == [(43, "c"), (44, "d"), (45, "e"), (46, "f")], got
assert bus.queues == [], "unsubscribe"
bus = Bus()
stream = follow(Store(bus), bus, 0)
assert await anext(stream) == (41, "a")
await stream.aclose()
assert bus.queues == [], "also if the consumer stops early"`, `async def follow(store, bus, last):
    queue = bus.subscribe()
    try:
        for number, message in await store.after(last):
            last = number
            yield number, message
        while (item := await queue.get()) is not None:
            if item[0] > last:
                last = item[0]
                yield item
    finally:
        bus.unsubscribe(queue)`],
],
/* == end websockets-python == */
/* == webhooks-python == */
'webhooks-python': [
  ["m", "What is a webhook?", ["An HTTP request that a server sends to an address of yours when something happens","A WebSocket that stays open","A program that tests web pages","A database trigger"], 0, "You give the address, the other side calls."],
  ["m", "What stays the same when a sender repeats a message?", ["The timestamp","The id of the event","The signature","The duration"], 1, "By the id the receiver recognises doubles. Time and signature are new at each attempt."],
  ["m", "What does an HMAC signature prove?", ["That nobody could read the message","That the message arrives only once","That it comes from somebody who knows the secret and was not changed","That the receiver is online"], 2, "It hides nothing. Encryption is the job of HTTPS."],
  ["m", "Why `hmac.compare_digest(a, b)` instead of `a == b`?", ["It also compares numbers","It is shorter","It decodes base64","Its duration does not reveal how many characters were right"], 3, "`==` stops at the first difference."],
  ["m", "Over which data does the receiver calculate the HMAC?", ["Over the raw bytes of the body as they arrived","Over the parsed dict","Over `json.dumps(event)`","Over the names of the keys"], 0, "Writing the JSON again changes blanks and escapes."],
  ["m", "Why is the timestamp part of the signed content?", ["So that the message is longer","So that an attacker cannot replace it by a new one","To measure the network","HMAC demands a number"], 1, "Outside the signature it would be worthless against replays."],
  ["m", "Which age does a receiver usually accept?", ["A few milliseconds","One day","About five minutes in both directions","Any age"], 2, "Clocks differ a little, and networks have delays."],
  ["m", "Your processing takes 20 seconds, and the sender waits 10. What happens?", ["The sender waits longer","Nothing","The event is deleted","The sender counts it as failed and sends it again"], 3, "So store first, answer at once and work later."],
  ["m", "When may you answer with 2xx?", ["When the event is safely stored","Immediately on arrival, before anything else","Only after all the work","Never, always 204 after a day"], 0, "After 2xx the sender forgets the event."],
  ["m", "Your database is down. What do you answer to a webhook?", ["200, so that the sender is content","503, so that the sender tries again later","410","301 to another server"], 1, "The sender then keeps the message for you."],
  ["m", "What does “at least once” mean?", ["Each message arrives exactly once","A message can get lost","A message can arrive several times","Messages arrive in order"], 2, "The answer can get lost, so the sender must repeat."],
  ["m", "How do you recognise doubles safely, also with several servers?", ["A set in memory","SELECT, and if nothing is there, INSERT","By the time of arrival","The id as primary key and `INSERT … ON CONFLICT DO NOTHING`"], 3, "Between SELECT and INSERT the second attempt can slip in."],
  ["m", "`lot.cancelled` arrives before `lot.sold`. How do you cope?", ["Compare a version in the event and ignore older ones","Always apply the last message received","Refuse the first with 400","Sort all messages by their id"], 0, "Or take the event as a hint and fetch the current state."],
  ["m", "What is the outbox good for?", ["It makes sending faster","The event is stored in the same transaction as the change, so neither can get lost alone","It encrypts the events","It replaces the signature"], 1, "A crash between COMMIT and the POST would otherwise lose the event."],
  ["m", "Which code means by custom “never send anything here again”?", ["404","429","410","500"], 2, "Gone. Many senders switch off the address then."],
  ["m", "How do you replace a secret without lost messages?", ["Both sides switch at midnight","Switch the checks off for an hour","Send all the messages twice","The sender signs with the old and the new one for a time; one valid signature is enough"], 3, "The header can contain several signatures, separated by blanks."],
  ["m", "Why does each receiver get a secret of its own?", ["With a common one a customer could send messages to the others in your name","Because the length depends on the address","HMAC allows only one receiver per key","To save memory"], 0, "And if one leaks, only one has to be replaced."],
  ["m", "A customer enters `http://169.254.169.254/` as the address. What is this?", ["A typing error","An attempt at SSRF: your server is to call the metadata service of the cloud","A test address of Standard Webhooks","The address of a DNS server"], 1, "Allow only public addresses, and check at each sending."],
  ["m", "Why does a sender not follow redirects?", ["They are too slow","POST knows no redirects","They could lead around the check of the address, into your own network","The signature would become longer"], 2, "The first address is public, the second one localhost."],
  ["m", "What do careful receivers do in addition to webhooks?", ["They keep a second secret","They answer every event with an event","They ask the sender every second","They compare regularly with the API of the sender"], 3, "Webhooks bring speed, the comparison completeness."],
  ["o", `import json
body = b'{"amount":900,"name":"\\xc3\\x89douard"}'
again = json.dumps(json.loads(body)).encode()
print(again == body, json.loads(again) == json.loads(body), len(again) - len(body))`, ["True True 0","False False 7","False True 7","False True 3"], 2, "The same content, but other bytes: three blanks more, and É becomes \\u00c9 (six characters instead of two bytes)."],
  ["o", `import hashlib, hmac
def sign(secret, text): return hmac.new(secret, text.encode(), hashlib.sha256).hexdigest()

a = sign(b"s1", "900")
print(a == sign(b"s1", "900"), a == sign(b"s1", "901"), a == sign(b"s2", "900"), len(a))`, ["True False False 64","True True False 64","False False False 64","True False False 32"], 0, "The same secret and text always give the same value; any change gives another one. 32 bytes are 64 hex characters."],
  ["o", `def fresh(timestamp, now, tolerance=300):
    return abs(now - timestamp) <= tolerance

now = 10_000
print([fresh(t, now) for t in (10_000, 9_700, 9_699, 10_200, 13_600)])`, ["[True, True, True, True, True]","[True, True, False, False, False]","[True, False, False, True, False]","[True, True, False, True, False]"], 3, "Exactly 300 seconds still pass, and a clock that is a little fast does too."],
  ["o", `import sqlite3
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE inbox (id TEXT PRIMARY KEY)")
def receive(id):
    return db.execute("INSERT INTO inbox VALUES (?) ON CONFLICT DO NOTHING", (id,)).rowcount

print([receive(i) for i in ("e1", "e2", "e1")], db.execute("SELECT count(*) FROM inbox").fetchone())`, ["[1, 1, 1] (3,)","[1, 1, 0] (2,)","[1, 1, -1] (2,)","[1, 2, 1] (2,)"], 1, "For the double no row is added. This is how you know that there is nothing to do."],
  ["o", `state = {"value": None, "version": 0}
def apply(value, version):
    if version > state["version"]:
        state.update(value=value, version=version)

for event in [("listed", 1), ("cancelled", 3), ("sold", 2), ("cancelled", 3)]:
    apply(*event)
print(state)`, ["{'value': 'sold', 'version': 2}","{'value': 'listed', 'version': 1}","{'value': 'cancelled', 'version': 3}","{'value': 'sold', 'version': 3}"], 2, "The delayed “sold” is older than what is known and changes nothing."],
  ["o", `import ipaddress
addresses = ["10.0.0.5", "127.0.0.1", "169.254.169.254", "8.8.8.8", "192.168.1.1", "::1"]
print([a for a in addresses if ipaddress.ip_address(a).is_global])`, ["['8.8.8.8']","['169.254.169.254', '8.8.8.8']","['10.0.0.5', '8.8.8.8', '192.168.1.1']","['8.8.8.8', '::1']"], 0, "Private, local and link-local addresses must never be reached by a webhook."],
  ["o", `PAUSES = [5, 300, 1800, 7200, 18000]
def attempts(up_again):
    now = 0
    for n in range(len(PAUSES) + 1):
        if now >= up_again:
            return n + 1, now
        if n < len(PAUSES):
            now += PAUSES[n]
    return "failed"

print(attempts(0), attempts(60), attempts(100_000))`, ["(0, 0) (2, 305) failed","(1, 0) (2, 60) failed","(1, 0) (3, 300) (6, 27305)","(1, 0) (3, 305) failed"], 3, "After one minute the receiver is back, and the third attempt after 305 seconds finds it."],
  ["o", `def verify(mine, header):
    return any(m == h for h in header.split() for m in mine)

print(verify(["v1,new"], "v1,old"), verify(["v1,new"], "v1,old v1,new"), verify(["v1,old", "v1,new"], "v1,old"))`, ["False False True","False True True","True True True","False True False"], 1, "One match is enough, whichever side knows both keys."],
  ["o", `log = []
def crash_after(step):
    db, sent = {"lot": "open", "outbox": []}, []
    try:
        new = {"lot": "sold", "outbox": ["evt_81"]}
        if step == 1: raise RuntimeError
        db = new                                    # COMMIT
        if step == 2: raise RuntimeError
        sent.append("evt_81")
    except RuntimeError:
        sent += db["outbox"]                        # the worker after the restart
    return db["lot"], sent

print(crash_after(1), crash_after(2))`, ["('sold', []) ('sold', [])","('open', ['evt_81']) ('sold', ['evt_81'])","('open', []) ('sold', ['evt_81'])","('open', []) ('sold', [])"], 2, "Either nothing happened and nothing is sent, or both."],
  ["o", `import base64
secret = "whsec_" + base64.b64encode(b"k" * 24).decode()
key = base64.b64decode(secret.removeprefix("whsec_"))
print(len(key), key[:3], secret[:8])`, ["24 b'kkk' whsec_a2","32 b'kkk' whsec_kk","24 b'a2t' whsec_a2","38 b'whs' whsec_a2"], 0, "The prefix only says what kind of secret it is. The key is the decoded rest."],
  ["o", `def answer(signature_ok, stored, seen):
    if not signature_ok: return 401
    if seen: return 200
    return 202 if stored else 503

print(answer(False, True, False), answer(True, False, False), answer(True, True, False), answer(True, True, True))`, ["401 202 202 409","401 503 202 409","403 500 200 200","401 503 202 200"], 3, "A double is no error, so it gets 2xx, otherwise it would come again and again."],
  ["o", `from urllib.parse import urlsplit
def allowed(url):
    u = urlsplit(url)
    return u.scheme == "https" and u.hostname not in (None, "localhost") and u.port in (None, 443)

print([allowed(u) for u in ("https://ship.example/hook", "http://ship.example/hook", "https://localhost/", "https://ship.example:9200/", "https://user@LOCALHOST/")])`, ["[True, False, False, True, True]","[True, False, False, False, False]","[True, True, False, False, False]","[True, False, False, False, True]"], 1, "hostname is in lower case and without the user. The IP address behind the name still has to be checked."],
  ["t", "How do you verify a webhook correctly?", "I read the raw bytes of the body before anything parses them. From the headers I take id, time and signature. If the time differs by more than five minutes from now, I refuse, which prevents later replays. Then I calculate HMAC-SHA256 with the shared secret over id, time and body and compare it with compare_digest, so that the duration reveals nothing. If the header contains several signatures, one valid one is enough, which allows changing the secret. Only then do I parse the JSON. For the format I use Standard Webhooks or the library of the provider instead of my own invention."],
  ["t", "Why does the signature check often fail although the secret is right?", "Because the check is not made over the bytes that were sent. Many parse the body first and write it again with json.dumps, which changes blanks, escapes for special characters and number formats. Frameworks and middleware can change the body too. The solution is to take the raw body, in FastAPI await request.body(). Further causes are: a secret that has to be decoded from base64 first, the wrong secret of another environment, a clock that is wrong, or the timestamp and id missing from the signed text. For finding it I compare length and hash of the bytes on both sides."],
  ["t", "Design the receiver of webhooks for payments.", "The endpoint checks the signature and the time over the raw body and refuses with 401. Then it stores the event with its id as primary key in an inbox table and answers 202; if the id is already there, 200. If the database is down, it answers 503, so the sender keeps the event. A worker reads the inbox and processes each event in a transaction together with the mark that it is done. It compares versions or fetches the current state of the payment, because the order is not certain. Failed events are repeated and finally shown to people. At night a job compares all payments with the API of the provider."],
  ["t", "Design the sending side of webhooks for a platform with many customers.", "The event is written into an outbox in the same transaction as the change. A worker creates one delivery per subscribed address, with a state and the time of the next attempt. It signs with the secret of this customer, sends with a limit of ten seconds and without redirects, and only to public addresses. Anything other than 2xx is repeated with growing pauses and jitter for some days, then the delivery is marked as failed. Calls per customer are limited, so that a slow one does not occupy all workers. Customers see their deliveries, can send them again, and get a mail before an address is switched off."],
  ["t", "What is a replay attack on webhooks, and how do you prevent it?", "An attacker gets hold of a genuine message with its valid signature, for example out of a log, and sends it again to cause the effect a second time. They cannot change it, but the signature alone does not tell when it was sent. So the timestamp is part of the signed content, and the receiver accepts only messages of the last five minutes. Within this window the id helps: it is stored with a unique key, and a known id has no effect. Both together close the gap. Besides, HTTPS prevents reading along, and signatures do not belong into logs."],
  ["t", "Can webhooks be delivered exactly once and in order?", "No, not with justifiable effort. The sender only knows that a message arrived if the answer comes back; if it is lost, the sender must send again, so at least once is the best guarantee. The order gets mixed up by repetitions and parallel workers. One could hold back all later messages of an object until the first is accepted, but then a single failure blocks everything. So the receiver is built accordingly: the id as a unique key against doubles, a version number or the current state from the API against the wrong order, and operations that are harmless when repeated."],
  ["t", "What is SSRF, and what does it have to do with webhooks?", "With server-side request forgery an attacker makes a server call an address that the attacker cannot reach, such as internal services or the metadata service of the cloud. With webhooks customers enter addresses that my server will call, so it is a natural target. I allow only https, resolve the name at each sending, refuse private, local and link-local addresses, and connect to exactly the checked address, since the DNS answer may change in between. I do not follow redirects and do not show the full answer. The best protection is a network or proxy for the workers that reaches only the internet."],
  ["t", "When do you take webhooks, when polling, and when a message broker?", "Webhooks fit between systems of different owners when events are rare and should arrive quickly. Polling is simpler when the receiver has no public address, when delays do not matter, or when very many events occur and it is better to fetch them in blocks; an interface with a cursor is robust, because the receiver determines the pace. A broker such as Kafka or RabbitMQ is right within one organisation, for it stores, sorts and distributes messages without signatures and public addresses. Often I combine: webhooks as a quick hint, and an events interface with a cursor for everything that was missed."],
  ["t", "How do you replace a webhook secret without losing messages?", "There must be a time in which both secrets are valid. The sender creates the new one and signs every message with both; the header then contains two signatures. The customer enters the new secret whenever it suits them, and until then their check succeeds with the old one, afterwards with the new one. After an agreed time, for example 24 hours, the sender leaves out the old signature. If the secret was stolen, I shorten this time or end it at once and accept failures. The code of the receiver should be able to hold a list of secrets, so it also works the other way round."],
  ["t", "How do you test and debug webhooks?", "For automatic tests I store real messages with body and headers and send them to my endpoint with a fixed clock: valid, changed by one byte, too old, twice, and in the wrong order. I check the state of the database and not only the status. For trying things out on my own machine I use a tunnel or the command line tool of the provider, which passes events on to localhost. In operation I log the id, the type and the result of the check, never the secret, and measure the refused signatures and the age of the oldest event that has not been processed. The delivery log of the sender with its resend button helps a lot."],
  ["c", "Verify a signature", "Write `verify(secrets, headers, body, now, tolerance=300)`. The header names are in lower case: `webhook-id`, `webhook-timestamp` (whole seconds), `webhook-signature` (one or more values such as `v1,<base64>`, separated by blanks). The signed content is `id.timestamp.body`, HMAC-SHA256, the key is one of `secrets` (bytes). Return the parsed JSON if any `v1` signature fits with any secret. Raise `Invalid` if a header is missing, the time is not a number or is more than `tolerance` away, or nothing fits. The body is parsed only after the check.", `import base64, hashlib, hmac, json

class Invalid(Exception): pass

def verify(secrets, headers, body, now, tolerance=300):
    return json.loads(body)`, `def make(secret, id="e1", t=1000, body=b'{"a":1}'):
    return "v1," + base64.b64encode(hmac.new(secret, f"{id}.{t}.".encode() + body, hashlib.sha256).digest()).decode()
def h(signature, id="e1", t="1000"): return {"webhook-id": id, "webhook-timestamp": t, "webhook-signature": signature}
def bad(*a):
    try: verify(*a)
    except Invalid: return True
    return False
B, S, N = b'{"a":1}', b"old", b"new"
assert verify([S], h(make(S)), B, 1000) == {"a": 1}
assert verify([S], h(make(S)), B, 1300) == {"a": 1} and verify([S], h(make(S)), B, 700) == {"a": 1}
assert bad([S], h(make(S)), B, 1301) and bad([S], h(make(S)), B, 699)
assert bad([S], h(make(S)), b'{"a":2}', 1000), "changed body"
assert bad([S], h(make(S)), b'{"a": 1}', 1000), "one blank more"
assert bad([S], h(make(S), id="e2"), B, 1000) and bad([S], h(make(S), t="1001"), B, 1000), "id and time are signed too"
assert verify([N], h(make(S) + " " + make(N)), B, 1000) == {"a": 1}, "several signatures"
assert verify([N, S], h(make(S)), B, 1000) == {"a": 1}, "several secrets"
assert bad([N], h(make(S)), B, 1000) and bad([], h(make(S)), B, 1000)
assert bad([S], h("v2" + make(S)[2:]), B, 1000), "only v1"
assert bad([S], {}, B, 1000) and bad([S], h(make(S), t="soon"), B, 1000) and bad([S], h(""), B, 1000)
assert bad([S], h(make(S)), b"no json", 1000), "Invalid before the parser sees it"`, `import base64, hashlib, hmac, json

class Invalid(Exception): pass

def verify(secrets, headers, body, now, tolerance=300):
    try:
        msg_id = headers["webhook-id"]
        timestamp = int(headers["webhook-timestamp"])
        received = headers["webhook-signature"].split()
    except (KeyError, ValueError):
        raise Invalid("headers") from None
    if abs(now - timestamp) > tolerance:
        raise Invalid("time")
    content = f"{msg_id}.{timestamp}.".encode() + body
    for secret in secrets:
        mac = hmac.new(secret, content, hashlib.sha256).digest()
        expected = "v1," + base64.b64encode(mac).decode()
        if any(hmac.compare_digest(expected.encode(), r.encode()) for r in received):
            return json.loads(body)
    raise Invalid("signature")`],
  ["c", "Inbox with versions", "Write the class `Inbox` with `sqlite3`. `receive(event)` stores an event `{\"id\", \"lot\", \"state\", \"version\"}` and returns 202, or 200 if the id is already known. `work()` applies all events that are not done, in the order of arrival: the state of a lot changes only if the version is higher than the stored one. It returns the list of the ids that changed something. If `on_change(lot, state)` raises, neither the state nor the mark “done” may be stored for this event, and `work()` goes on with the next one; at the next `work()` it is tried again. `state(lot)` returns the state or None.", `import sqlite3

class Inbox:
    def __init__(self, on_change=lambda lot, state: None):
        self.db, self.on_change = sqlite3.connect(":memory:"), on_change
    def receive(self, event):
        return 202
    def work(self):
        return []
    def state(self, lot):
        return None`, `def e(id, lot, state, version): return {"id": id, "lot": lot, "state": state, "version": version}
calls, broken = [], set()
def on_change(lot, state):
    if lot in broken: raise RuntimeError("carrier is down")
    calls.append((lot, state))
box = Inbox(on_change)
assert box.receive(e("a", 7, "sold", 2)) == 202 and box.receive(e("a", 7, "sold", 2)) == 200
assert box.state(7) is None, "receiving does not work yet"
assert box.work() == ["a"] and box.state(7) == "sold" and calls == [(7, "sold")]
assert box.receive(e("a", 7, "sold", 2)) == 200 and box.work() == [] and len(calls) == 1
box.receive(e("c", 8, "cancelled", 3)); box.receive(e("b", 8, "sold", 2))
assert box.work() == ["c"] and box.state(8) == "cancelled", "the older one is ignored"
broken.add(9)
box.receive(e("d", 9, "sold", 1)); box.receive(e("f", 10, "sold", 1))
assert box.work() == ["f"] and box.state(9) is None and box.state(10) == "sold"
broken.clear()
assert box.work() == ["d"] and box.state(9) == "sold" and box.work() == []
assert calls == [(7, "sold"), (8, "cancelled"), (10, "sold"), (9, "sold")]`, `import sqlite3

class Inbox:
    def __init__(self, on_change=lambda lot, state: None):
        self.db, self.on_change = sqlite3.connect(":memory:"), on_change
        self.db.executescript("""
            CREATE TABLE inbox (n INTEGER PRIMARY KEY, id TEXT UNIQUE, lot, state, version, done DEFAULT 0);
            CREATE TABLE lot (id PRIMARY KEY, state, version);
        """)

    def receive(self, event):
        with self.db:
            added = self.db.execute(
                "INSERT INTO inbox (id, lot, state, version) VALUES (:id, :lot, :state, :version) ON CONFLICT (id) DO NOTHING",
                event).rowcount
        return 202 if added else 200

    def work(self):
        applied = []
        rows = self.db.execute("SELECT id, lot, state, version FROM inbox WHERE done = 0 ORDER BY n").fetchall()
        for id, lot, state, version in rows:
            try:
                with self.db:
                    changed = self.db.execute(
                        "INSERT INTO lot VALUES (?, ?, ?) ON CONFLICT (id) DO UPDATE SET state = excluded.state, "
                        "version = excluded.version WHERE excluded.version > lot.version", (lot, state, version)).rowcount
                    self.db.execute("UPDATE inbox SET done = 1 WHERE id = ?", (id,))
                    if changed:
                        self.on_change(lot, state)
            except Exception:
                continue
            if changed:
                applied.append(id)
        return applied

    def state(self, lot):
        row = self.db.execute("SELECT state FROM lot WHERE id = ?", (lot,)).fetchone()
        return row and row[0]`],
  ["c", "Sending with patience", "Write the class `Deliveries(post, pauses)`. `add(url, event)` plans a delivery for time 0 or later (`add(url, event, now)`). `run(now)` makes all the attempts that are due at `now` (in the order of adding) with `post(url, event)`, which returns a status or raises `ConnectionError`. 2xx: state \"delivered\". 410: \"gone\", and all other waiting deliveries to this url become \"gone\" too, without an attempt. Otherwise the next attempt is due after `pauses[n]` seconds (n = number of failures before), and when there are no pauses left the state is \"failed\". `state(url, event)` gives \"waiting\", \"delivered\", \"failed\" or \"gone\". `resend(url, event, now)` starts from the beginning, due at once.", `class Deliveries:
    def __init__(self, post, pauses):
        self.post, self.pauses = post, pauses
    def add(self, url, event, now=0):
        pass
    def run(self, now):
        pass
    def state(self, url, event):
        return "delivered"
    def resend(self, url, event, now):
        pass`, `answers, calls = {}, []
def post(url, event):
    calls.append((url, event))
    a = answers.get(url, 202)
    if a is None: raise ConnectionError
    return a
d = Deliveries(post, [5, 300])
d.add("good", "e1"); d.add("bad", "e1"); answers["bad"] = 503
assert d.state("good", "e1") == "waiting" and calls == []
d.run(0)
assert calls == [("good", "e1"), ("bad", "e1")] and d.state("good", "e1") == "delivered" and d.state("bad", "e1") == "waiting"
calls.clear(); d.run(4); assert calls == [], "not due yet"
answers["bad"] = None
d.run(6); assert calls == [("bad", "e1")]
d.run(305); assert len(calls) == 1, "300 s after the attempt at 6"
d.run(306); assert len(calls) == 2 and d.state("bad", "e1") == "failed"
d.run(99999); assert len(calls) == 2
answers["bad"] = 200
d.resend("bad", "e1", 100000); assert d.state("bad", "e1") == "waiting"
d.run(100000); assert d.state("bad", "e1") == "delivered"
calls.clear(); answers["left"] = 410
d.add("left", "e1", 100000); d.add("left", "e2", 100000); d.add("good", "e2", 100500)
d.run(100000)
assert calls == [("left", "e1")] and d.state("left", "e2") == "gone" and d.state("good", "e2") == "waiting"`, `class Deliveries:
    def __init__(self, post, pauses):
        self.post, self.pauses, self.rows = post, pauses, {}

    def add(self, url, event, now=0):
        self.rows[url, event] = {"state": "waiting", "due": now, "failures": 0}

    resend = add

    def state(self, url, event):
        return self.rows[url, event]["state"]

    def run(self, now):
        for (url, event), row in list(self.rows.items()):
            if row["state"] != "waiting" or row["due"] > now:
                continue
            try:
                status = self.post(url, event)
            except ConnectionError:
                status = 0
            if 200 <= status < 300:
                row["state"] = "delivered"
            elif status == 410:
                for (other, _), r in self.rows.items():
                    if other == url and r["state"] == "waiting":
                        r["state"] = "gone"
            elif row["failures"] >= len(self.pauses):
                row["state"] = "failed"
            else:
                row["due"] = now + self.pauses[row["failures"]]
                row["failures"] += 1`],
],
/* == end webhooks-python == */
/* == grpc-python == */
'grpc-python': [
  ["m", "What identifies a field in a protobuf message on the wire?", ["Its name","Its number","Its position in the file","Its type name"], 1, "The name is not sent. That is why renaming is harmless and renumbering is not."],
  ["m", "A proto3 field `int32 count = 2;` was not sent. What does the receiver read?", ["None","An exception is raised","0","-1"], 2, "The default value of the type. With `optional` you can ask HasField."],
  ["m", "How do you distinguish “zero pieces” from “not said”?", ["Declare the field `optional` and ask `HasField(\"count\")`","Compare the field with None","Give the field number 0","Send the number as a text"], 0, "Without optional both look the same."],
  ["m", "Which command generates the Python code?", ["python -m grpc.compile stock.proto","pip install stock.proto","python stock.proto","python -m grpc_tools.protoc … stock.proto"], 3, "It comes from the package grpcio-tools."],
  ["m", "What is a stub?", ["An empty test object","The generated client object whose methods make the calls over the network","The base class of the server","A closed connection"], 1, "It looks like an ordinary object, but each call can fail or hang."],
  ["m", "Which field numbers need only one byte together with the wire type?", ["0 to 9","1 to 127","1 to 15","1 to 31"], 2, "Three bits go to the wire type and one to “more follows”, so four bits remain."],
  ["m", "Which kind of call fits “tell me about every change of stock from now on”?", ["Server streaming","Unary","Client streaming","None, gRPC cannot do that"], 0, "One question, many answers: `returns (stream Stock)`."],
  ["m", "How long does a call wait by default if the server hangs?", ["1 second","20 seconds","60 seconds","Without end"], 3, "gRPC sets no deadline by itself. Always pass timeout."],
  ["m", "A grpc.aio method runs when the deadline of the client passes. What happens to it?", ["It runs to its end in peace","Its coroutine is cancelled","The whole server is restarted","It gets twice the time"], 1, "CancelledError arrives at the next await. In the thread server it would go on."],
  ["m", "Your server calls a third service. What do you pass as its timeout in Python?", ["Nothing, the deadline is passed on by itself","Always 30 seconds","`context.time_remaining()`, perhaps a bit less","The timeout of the client, unchanged"], 2, "In Python it does not travel by itself. The original duration would begin anew."],
  ["m", "Your method raises a KeyError that nobody catches. What does the client get?", ["The status UNKNOWN","The status NOT_FOUND","A KeyError","HTTP 500 with a stack trace"], 0, "With the text of the exception. Set a fitting code with context.abort."],
  ["m", "Which status code is the usual one for a repetition?", ["INVALID_ARGUMENT","PERMISSION_DENIED","NOT_FOUND","UNAVAILABLE"], 3, "The server was probably not reached. The others stay the same."],
  ["m", "What is a gRPC channel, and how do you use it?", ["An object per call, closed at once","A long-lived connection that is created once and used by many calls at the same time","A thread of the server","A queue between two services"], 1, "A channel per request is the most frequent performance mistake."],
  ["m", "Why does an ordinary TCP load balancer distribute gRPC badly?", ["It cannot read UDP","It changes the order of the bytes","It distributes connections, and the client keeps only one","It closes each connection at once"], 2, "You need balancing per call, by a proxy that knows HTTP/2 or in the client."],
  ["m", "How many open streams can block `grpc.server(ThreadPoolExecutor(max_workers=10))`?", ["10","1","100","None, streams need no thread"], 0, "Each stream occupies its thread as long as it lasts."],
  ["m", "Where does the token of the caller belong?", ["In the first field of each message","In the name of the method","In the .proto file","In the metadata"], 3, "Metadata are the headers of gRPC. An interceptor reads them."],
  ["m", "What does a server interceptor correspond to in a web framework?", ["To a template","To middleware","To a database session","To a route"], 1, "It sees each call before the method: login, metrics, errors."],
  ["m", "You delete the field `price = 3`. What do you write into the message?", ["Nothing","`price = 0;`","`reserved 3;`","`deleted 3;`"], 2, "So the compiler prevents that somebody gives the number a new meaning."],
  ["m", "Why can a browser not call a gRPC server directly?", ["JavaScript has no access to HTTP/2 trailers and frames, which gRPC needs","Browsers cannot send binary data","Browsers do not know HTTP/2","gRPC works only with Python"], 0, "gRPC-Web with a proxy such as Envoy translates."],
  ["m", "What is the best reason for gRPC between Python services?", ["It makes Python code faster","It needs no server","It is easier to read in the browser","A strict contract with generated code, streams and deadlines, also across languages"], 3, "The time for parsing is rarely what costs you."],
  ["o", `def varint(n):
    out = bytearray()
    while n > 127:
        out.append(n & 127 | 128)
        n >>= 7
    out.append(n)
    return out.hex(" ")

print(varint(3), "/", varint(128), "/", varint(300))`, ["03 / 80 / 12 c0","03 / 80 01 / ac 02","03 / 01 80 / 02 ac","03 / 80 00 / ac 01"], 1, "Seven bits per byte, the lowest first. The highest bit says that more follows."],
  ["o", `def tag(number, wire_type):
    return number << 3 | wire_type

print([tag(1, 0), tag(2, 2), tag(15, 0), tag(16, 0)], 0x12 >> 3, 0x12 & 7)`, ["[1, 4, 15, 16] 2 2","[8, 18, 120, 128] 1 2","[8, 18, 120, 128] 2 2","[10, 22, 150, 160] 2 2"], 2, "The number is shifted by three bits. From 16 on the tag is above 127 and needs a second byte."],
  ["o", `DEFAULTS = {"count": 0, "shelf": "", "active": False}
def receive(sent):
    return DEFAULTS | sent

print(receive({"count": 0}) == receive({}), receive({"shelf": "B1"})["active"])`, ["True False","False False","True None","False None"], 0, "Without `optional` a zero that was sent and a missing field look the same."],
  ["o", `import struct
def frame(message):
    return struct.pack(">BI", 0, len(message)) + message

data = frame(b"abc") + frame(b"") + frame(b"hello")
sizes, i = [], 0
while i < len(data):
    compressed, size = struct.unpack_from(">BI", data, i)
    sizes.append(size)
    i += 5 + size
print(sizes, len(data))`, ["[3, 5] 18","[3, 0, 5] 8","[8, 5, 10] 23","[3, 0, 5] 23"], 3, "gRPC puts five bytes in front of each message: a flag and the length. 15 + 8 = 23."],
  ["o", `def outer(handler):
    def wrapped(request): return "o(" + handler(request) + ")"
    return wrapped
def inner(handler):
    def wrapped(request): return "i(" + handler(request) + ")"
    return wrapped

handler = str.upper
for wrap in reversed([outer, inner]):
    handler = wrap(handler)
print(handler("x"))`, ["i(o(X))","o(i(X))","o(X)","i(X)"], 1, "Wrapping from the back makes the first interceptor the outermost one."],
  ["o", `import asyncio
log = []
async def method():
    try:
        log.append("begin")
        await asyncio.sleep(60)
        log.append("done")
    finally:
        log.append("clean up")

async def main():
    try:
        async with asyncio.timeout(0.05):
            await method()
    except TimeoutError:
        log.append("DEADLINE_EXCEEDED")

await main()
print(log)`, ["['begin', 'DEADLINE_EXCEEDED']","['begin', 'done', 'clean up']","['begin', 'clean up', 'DEADLINE_EXCEEDED']","['begin', 'DEADLINE_EXCEEDED', 'clean up']"], 2, "The coroutine is cancelled, its finally block runs, and then the caller sees the error."],
  ["o", `import asyncio
async def watch(product):
    for quantity in (5, 4, 0):
        yield product, quantity

async def main():
    seen = []
    async for product, quantity in watch(7):
        seen.append(quantity)
        if quantity < 5:
            break
    return seen

print(await main())`, ["[5, 4]","[5]","[5, 4, 0]","[(7, 5), (7, 4)]"], 0, "A server stream is an asynchronous generator, and the client may leave early."],
  ["o", `OLD = {1: "product_id", 3: "price"}
NEW = {1: "product_id", 3: "weight"}
def read(schema, wire):
    return {schema[n]: v for n, v in wire.items() if n in schema}

wire = {1: 7, 3: 1999, 9: "x"}
print(read(NEW, wire))`, ["{'product_id': 7, 'price': 1999}","KeyError: 9","{'product_id': 7}","{'product_id': 7, 'weight': 1999}"], 3, "The reused number gives the old value a new meaning. The unknown number 9 is skipped."],
  ["o", `RETRY = {"UNAVAILABLE"}
def call(answers, attempts=3):
    for n in range(1, attempts + 1):
        code = answers[n - 1]
        if code not in RETRY:
            break
    return code, n

print(call(["UNAVAILABLE", "OK"]), call(["NOT_FOUND", "OK"]), call(["UNAVAILABLE"] * 3))`, ["('OK', 2) ('OK', 2) ('UNAVAILABLE', 3)","('OK', 2) ('NOT_FOUND', 1) ('UNAVAILABLE', 3)","('OK', 1) ('NOT_FOUND', 1) ('UNAVAILABLE', 2)","('UNAVAILABLE', 1) ('NOT_FOUND', 1) ('UNAVAILABLE', 1)"], 1, "Only codes from the list are repeated, and at most three times."],
  ["o", `from itertools import cycle
servers = ["a", "b", "c"]
per_connection = {"client": servers[0]}
by_call = cycle(servers)

one = [per_connection["client"] for _ in range(6)]
two = [next(by_call) for _ in range(6)]
print({s: one.count(s) for s in servers}, {s: two.count(s) for s in servers})`, ["{'a': 2, 'b': 2, 'c': 2} {'a': 2, 'b': 2, 'c': 2}","{'a': 6, 'b': 0, 'c': 0} {'a': 6, 'b': 0, 'c': 0}","{'a': 6, 'b': 0, 'c': 0} {'a': 2, 'b': 2, 'c': 2}","{'a': 1, 'b': 0, 'c': 0} {'a': 2, 'b': 2, 'c': 2}"], 2, "With one long connection one server gets everything. round_robin distributes the calls."],
  ["o", `def grpc_timeout(seconds):
    ms = round(seconds * 1000)
    return f"{ms}m"

def left(header, used_ms):
    return max(0, int(header[:-1]) - used_ms)

h = grpc_timeout(0.5)
print(h, left(h, 200), left(h, 700))`, ["500m 300 0","0.5m 300 -200","500m 300 -200","500m 200 0"], 0, "The header carries the remaining time; the unit m means milliseconds, not minutes."],
  ["o", `class Abort(Exception): pass
class Context:
    code = "OK"
    def abort(self, code):
        self.code = code
        raise Abort

def get_stock(product, context):
    if product != 7:
        context.abort("NOT_FOUND")
    return 12

out = []
for product in (7, 9):
    context = Context()
    try: out.append(get_stock(product, context))
    except Abort: out.append(context.code)
print(out)`, ["[12, 12]","['OK', 'NOT_FOUND']","[12, None]","[12, 'NOT_FOUND']"], 3, "abort raises, so the line after it does not run. No return is needed."],
  ["t", "What is gRPC, and what do you get compared with JSON over HTTP?", "gRPC is a system for remote calls. A .proto file describes services, methods and messages, and a tool generates the messages, the client stub and the base class of the server for many languages. Compared with JSON over HTTP you get a contract with types that is checked, a compact binary format, many parallel calls over one HTTP/2 connection, streams in both directions, deadlines that travel along, and uniform status codes. You pay with a tool chain, traffic that you cannot read directly, and missing support in browsers, so I use it mainly between services of our own."],
  ["t", "How do you change a .proto file without breaking existing clients?", "I remember that old and new programs run at the same time, and that only the field numbers travel. Allowed are new fields with new numbers, new methods, and new names. The old side skips unknown fields, the new one sees default values, so my code has to cope with zeros. Forbidden are new meanings for old numbers, changed numbers and most changes of types, because old bytes would be read wrongly without any error. Deleted fields are reserved. A tool such as buf compares the versions in the build. For a really different contract I create a new package, for example v2, and run both for a while."],
  ["t", "How do deadlines work in gRPC, and what must you do yourself in Python?", "The client passes timeout with each call; without it there is no limit at all. gRPC turns it into a deadline and sends the remaining time in a header. When it has passed, the client gets DEADLINE_EXCEEDED, and on a grpc.aio server the coroutine is cancelled, whereas a method in the thread server runs on unless it asks context.is_active(). If my server calls others, I have to pass the rest myself with context.time_remaining(), since Python does not do this automatically. And the error does not say whether the work was done, so I repeat only idempotent methods."],
  ["t", "When do you take grpc.aio, and when the server with threads?", "It depends on the libraries in my methods. With asynchronous drivers and many open streams I take grpc.aio, because a waiting coroutine costs little, while in the thread server every open stream occupies a thread; ten workers and ten streams block all other calls. If my code uses blocking libraries, the thread server is simpler and safer, since one blocking call in asyncio would stop everything. In both cases one process uses one core, so I start several processes or pods. And I create channels and servers only after a fork."],
  ["t", "You scale from one to five gRPC servers, but only one is busy. Explain and fix it.", "A gRPC client keeps one HTTP/2 connection open and sends all its calls through it. A normal balancer or a Kubernetes Service distributes connections when they are made, so the existing one stays with the first server. There are three solutions. A proxy that understands HTTP/2 and distributes single calls, such as Envoy or a service mesh. Balancing in the client: a DNS name that yields all addresses, in Kubernetes a headless service, and the policy round_robin. Or a maximum age for connections on the server, so that clients reconnect from time to time and spread out."],
  ["t", "Which four kinds of calls are there, and how do you choose?", "Unary has one request and one answer, server streaming one request and many answers, client streaming many requests and one answer, bidirectional streaming many on both sides. I begin with unary, because it is easy to repeat, balance, limit and test. I use a server stream for changes that go on or for very large results, a client stream for large uploads, both directions for a real conversation, such as a device that reports and receives commands. For each stream I plan what happens when it breaks: the client reconnects and says from which position it wants to go on."],
  ["t", "How do errors work in gRPC? What do you do in the server and in the client?", "There are 17 status codes, such as NOT_FOUND, INVALID_ARGUMENT or UNAVAILABLE. In the server I end a call with context.abort, a code and a short text. An exception that is not caught becomes UNKNOWN and its text reaches the client, so an interceptor catches everything, logs it and sends INTERNAL without details. The client catches AioRpcError and decides by error.code(). I repeat UNAVAILABLE with growing pauses, best by a retryPolicy in the service config, and DEADLINE_EXCEEDED only for idempotent methods. For structured details there is the package grpcio-status."],
  ["t", "Why are protobuf messages smaller than JSON, and what are the disadvantages?", "Protobuf writes for each field only a tag from the number and the wire type, and then the value. Names, quotes and commas are missing, small whole numbers need one byte, and fields with default values are left out. That saves space and parsing time. The disadvantages: without the .proto file nobody can read the message, a debugger or curl shows only bytes, and a missing field cannot be told from a default value unless it is optional. Repetitive JSON with compression often comes close in size, so size alone is seldom a good reason."],
  ["t", "What belongs in an interceptor, what in metadata, and what in the message?", "In the interceptor goes what every method needs: checking the token, metrics, traces, logging, and the conversion of unexpected exceptions into a clean status. Metadata are pairs of key and text like HTTP headers; they carry the technical things that the interceptors use: token, trace id, idempotency key. The message contains what the method needs for its work, and it is described in the contract, unlike the metadata. In Python I pay attention that intercept_service runs when the handler is looked up; to measure or catch errors, I must return a handler that wraps the original one."],
  ["t", "How do you test a gRPC service in Python?", "In three layers. The logic stands in ordinary classes without gRPC, and gets ordinary unit tests. For the service I start a real grpc.aio server in the test on port 0, so that the system chooses a free port, open a channel to it, and call it through the generated stub; that takes milliseconds and checks codes, metadata, interceptors and deadlines too. Third, the contract: buf breaking or a similar comparison in the build finds changes that would break old clients. On the client side I replace the stub by a small fake class that raises errors and delays, and look at how my code reacts."],
  ["c", "Varints", "Write `encode(n)` and `decode(data)` for the whole numbers of protobuf. `encode` returns bytes: seven bits per byte, lowest first, the highest bit set if more follows; a negative number raises `ValueError`. `decode` returns `(value, rest)`, where `rest` are the bytes after the number; if the data end in the middle of a number (or are empty), raise `ValueError`.", `def encode(n):
    return bytes([n % 256])

def decode(data):
    return data[0], data[1:]`, `assert encode(0) == b"\\x00" and encode(127) == b"\\x7f", "one byte up to 127"
assert encode(128) == b"\\x80\\x01" and encode(300) == b"\\xac\\x02"
assert decode(b"\\xac\\x02abc") == (300, b"abc")
assert decode(b"\\x00") == (0, b"")
for n in (1, 255, 16383, 16384, 2 ** 40, 2 ** 63):
    assert decode(encode(n) + b"!") == (n, b"!"), n
for broken in (b"", b"\\x80", b"\\xff\\xff"):
    try: decode(broken)
    except ValueError: pass
    else: raise AssertionError("incomplete number")
try: encode(-1)
except ValueError: pass
else: raise AssertionError("negative")`, `def encode(n):
    if n < 0:
        raise ValueError("negative")
    out = bytearray()
    while n > 127:
        out.append(n & 127 | 128)
        n >>= 7
    out.append(n)
    return bytes(out)

def decode(data):
    value = 0
    for i, byte in enumerate(data):
        value |= (byte & 127) << (7 * i)
        if byte < 128:
            return value, data[i + 1:]
    raise ValueError("incomplete")`],
  ["c", "Which changes break?", "Write `breaking(old, new)`. A schema is `{\"fields\": {number: (name, type)}, \"reserved\": {numbers}}`. Return a sorted list of texts: `\"3: type changed\"` if a number exists in both with different types; `\"3: deleted, not reserved\"` if a number of `old` is neither a field nor reserved in `new`; `\"3: reserved number used\"` if `new` uses a number that is reserved in `old`. New names and new fields are fine.", `def breaking(old, new):
    return []`, `def s(fields, reserved=()): return {"fields": fields, "reserved": set(reserved)}
old = s({1: ("id", "int32"), 2: ("count", "int32"), 3: ("price", "int32")}, [4])
assert breaking(old, old) == []
assert breaking(old, s({1: ("id", "int32"), 2: ("quantity", "int32"), 3: ("price", "int32"), 5: ("shelf", "string")}, [4])) == [], "new names and new numbers are fine"
assert breaking(old, s({1: ("id", "int32"), 2: ("count", "string")}, [3, 4])) == ["2: type changed"]
assert breaking(old, s({1: ("id", "int32"), 2: ("count", "int32")}, [4])) == ["3: deleted, not reserved"]
assert breaking(old, s({1: ("id", "int32"), 2: ("count", "int32"), 3: ("price", "int32"), 4: ("x", "int32")})) == ["4: reserved number used"]
assert breaking(old, s({2: ("count", "bool"), 4: ("x", "int32")})) == ["1: deleted, not reserved", "2: type changed", "3: deleted, not reserved", "4: reserved number used"]`, `def breaking(old, new):
    found = []
    for number, (_, kind) in old["fields"].items():
        if number in new["fields"]:
            if new["fields"][number][1] != kind:
                found.append(f"{number}: type changed")
        elif number not in new["reserved"]:
            found.append(f"{number}: deleted, not reserved")
    for number in new["fields"]:
        if number in old["reserved"]:
            found.append(f"{number}: reserved number used")
    return sorted(found)`],
  ["c", "Interceptors", "Write `build(method, handler, interceptors)`. An interceptor is an async function `(request, context, proceed)`; `await proceed()` runs the next one and in the end `handler(request, context)`. The first in the list is the outermost. Then write the interceptor `clean_errors`: an `RpcError` passes unchanged, every other `Exception` is appended to `context[\"log\"]` as the name of its type and becomes `RpcError(\"INTERNAL\")`. `build` returns an async function `(request, context)` and sets `context[\"method\"]` before anything runs.", `class RpcError(Exception):
    pass

def build(method, handler, interceptors):
    return handler

async def clean_errors(request, context, proceed):
    return await proceed()`, `order = []
def named(n):
    async def interceptor(request, context, proceed):
        order.append(n)
        result = await proceed()
        order.append("/" + n)
        return result
    return interceptor
async def double(request, context):
    order.append(context["method"])
    return request * 2
call = build("Double", double, [named("a"), named("b")])
assert await call(4, {}) == 8
assert order == ["a", "b", "Double", "/b", "/a"], order
assert await call(5, {}) == 10, "it can be called again"
assert await build("Double", double, [])(1, {}) == 2
async def refuse(request, context, proceed): raise RpcError("UNAUTHENTICATED")
async def broken(request, context): return {}["x"]
async def outcome(*parts):
    context = {"log": []}
    try: await build("M", *parts)(1, context)
    except Exception as e: return type(e).__name__, str(e), context["log"]
assert await outcome(broken, [clean_errors]) == ("RpcError", "INTERNAL", ["KeyError"])
order.clear()
assert await outcome(double, [clean_errors, refuse]) == ("RpcError", "UNAUTHENTICATED", []) and order == [], "the method must not run"`, `class RpcError(Exception):
    pass

def build(method, handler, interceptors):
    async def call(request, context):
        context["method"] = method
        async def step(i):
            if i == len(interceptors):
                return await handler(request, context)
            return await interceptors[i](request, context, lambda: step(i + 1))
        return await step(0)
    return call

async def clean_errors(request, context, proceed):
    try:
        return await proceed()
    except RpcError:
        raise
    except Exception as error:
        context["log"].append(type(error).__name__)
        raise RpcError("INTERNAL") from None`],
],
/* == end grpc-python == */
/* == building-sdks == */
'building-sdks': [
  ["m", "What is the main use of a client library for an API?", ["It does the difficult things once and correctly: pages, retries, time limits, errors, types","It makes the server faster","It replaces the documentation","It hides the API from customers"], 0, "Without it every caller writes the same bugs again."],
  ["m", "Why should most parameters of a public method be keyword-only?", ["It is faster","You can add more later and change their order without breaking callers","mypy demands it","So that they are optional"], 1, "`def list(self, *, status=None, limit=50)`."],
  ["m", "Why does every call go through one function `_request`?", ["Python allows only one open connection","So that the methods are asynchronous","Login, limit, retry and error handling stand in one place","To avoid type hints"], 2, "A new header is one line then, and not sixty."],
  ["m", "What is wrong with `asyncio.run(...)` inside a sync method of the library?", ["It is not allowed in classes","It starts a thread","It returns no result","It raises RuntimeError when a loop is already running, for example in a notebook"], 3, "And each call would set up a loop and new connections."],
  ["m", "What does “sans-I/O” mean?", ["The core contains the logic but neither sends nor waits itself","The library works without a server","All the data are in memory","Input and output are switched off for tests"], 0, "Others carry the wishes out. h11 is built like this."],
  ["m", "In a sans-I/O core written as a generator, how does the response get into it?", ["By a global variable","With `steps.send(response)`, as the value of the `yield` expression","By a second generator","As the return value of `next()`"], 1, "`response = yield Request(...)`."],
  ["m", "The server adds a new field to its answer. What should your library do?", ["Raise an error so that somebody notices","Rename it","Ignore it (and keep it in the raw data)","Stop until there is an update"], 2, "Otherwise every improvement of the server breaks old versions."],
  ["m", "Why is an `Enum` risky for a field such as `state`?", ["Enums are slow","Enums cannot be compared","JSON knows no enums","A new value from the server raises ValueError in all installed versions"], 3, "`Literal[...] | str` helps the editor and lets new values through."],
  ["m", "Why do all errors of a library get a common base class?", ["A caller can catch everything from this library with one `except`","Python demands it","So that they are faster","So that they are not logged"], 0, "And subclasses for the cases to which one reacts."],
  ["m", "Why should `httpx.ReadTimeout` not reach the caller?", ["It has no message","Callers would depend on httpx, and you could never exchange it","It is not a subclass of Exception","It contains the key"], 1, "`raise ConnectionFailed(...) from error` keeps the cause visible."],
  ["m", "What is a `request_id` in an error good for?", ["For repeating the request","For the login","With it support finds exactly this call in the log of the server","It sorts the errors"], 2, "The first question of every support team."],
  ["m", "How often is an idempotency key created?", ["Once per program","Once per client","Once per attempt","Once per call, and the same one for every attempt"], 3, "With a new key per attempt the server could not recognise the repetition."],
  ["m", "What should `client.sales.list()` return?", ["Something lazy to iterate over that fetches further pages when needed","A list with all entries","Only the first page, without a hint","The number of entries"], 0, "So nobody forgets page two, and nobody loads two million entries by accident."],
  ["m", "What does `limit=50` usually mean in a method with pages?", ["At most 50 entries in total","The size of one page","50 requests","50 seconds"], 1, "Many take it for the total, so write it clearly."],
  ["m", "How does a library log?", ["With print","With logging.basicConfig(level=DEBUG)","With `logging.getLogger(\"name\")`, without handlers of its own except NullHandler","Into a file in the home directory"], 2, "The application decides what is shown and where."],
  ["m", "Which dependency specification fits a library?", ["httpx==0.28.1","httpx===0.28.1","The complete lock file","httpx>=0.27,<1"], 3, "Exact versions collide with the wishes of other packages."],
  ["m", "What is the file `py.typed` for?", ["It tells type checkers that the hints of the package are meant to be used","It contains all types","It makes Python check types at runtime","It is only for Cython"], 0, "Without it mypy treats the package as untyped."],
  ["m", "What does `stacklevel=2` do in `warnings.warn`?", ["It shows the warning twice","The warning points to the line of the caller","It turns the warning into an error","It hides the warning in production"], 1, "The line in the library would not help anybody."],
  ["m", "Which change needs a new main version (SemVer)?", ["A new optional parameter","A corrected typing error in the documentation","A public parameter is renamed without keeping the old name","A new method"], 2, "Whoever uses the old name gets a TypeError."],
  ["m", "When is a generated library the better choice?", ["For three methods","When there is no description of the API","When the names in the description are bad","For a large interface with a clean OpenAPI description and several languages"], 3, "The generator forgets no field, but it knows only what the description says."],
  ["o", `def core():
    first = yield "GET /a"
    second = yield f"GET /b?after={first}"
    return first + second

steps = core()
print(next(steps), end=" | ")
print(steps.send(3), end=" | ")
try: steps.send(4)
except StopIteration as done: print(done.value)`, ["GET /a | GET /b?after=None | 7","GET /a | GET /b?after=3 | 7","GET /a | GET /a | 7","None | GET /b?after=3 | 4"], 1, "send delivers the value of the yield expression, and the return value stands in StopIteration."],
  ["o", `from dataclasses import dataclass, fields
@dataclass(frozen=True)
class Sale:
    id: str
    amount: int
    @classmethod
    def parse(cls, data):
        known = {f.name for f in fields(cls)}
        return cls(**{k: v for k, v in data.items() if k in known})

print(Sale.parse({"amount": 900, "color": "red", "id": "s_7"}))`, ["TypeError: Sale.__init__() got an unexpected keyword argument 'color'","Sale(id=900, amount='s_7')","Sale(id='s_7', amount=900)","Sale(amount=900, id='s_7')"], 2, "Unknown fields are left out, and the order of the keys does not matter."],
  ["o", `from enum import Enum
class State(Enum):
    OPEN = "open"
    SOLD = "sold"

out = []
for value in ("open", "withdrawn"):
    try: out.append(State(value).name)
    except ValueError as e: out.append(str(e))
print(out)`, ["['OPEN', \"'withdrawn' is not a valid State\"]","['OPEN', None]","['open', 'withdrawn']","['OPEN', 'WITHDRAWN']"], 0, "One new value of the server, and the library raises. So be generous when reading."],
  ["o", `requests = []
def fetch(cursor):
    requests.append(cursor)
    return list(range(cursor, cursor + 3)), cursor + 3 if cursor < 6 else None

def everything():
    cursor = 0
    while cursor is not None:
        items, cursor = fetch(cursor)
        yield from items

for n in everything():
    if n == 4: break
print(n, requests)`, ["4 [0]","4 [0, 3, 6]","4 []","4 [0, 3]"], 3, "Two pages are enough for reaching 4. The third one is never fetched."],
  ["o", `class SdkError(Exception): pass
class StatusError(SdkError): pass
class NotFound(StatusError): pass

def catch(error):
    try: raise error
    except NotFound: return "a"
    except StatusError: return "b"
    except SdkError: return "c"

print(catch(NotFound()), catch(StatusError()), catch(SdkError()))`, ["c c c","a b c","b b c","a a a"], 1, "From the special to the general. In the other order the first one would catch all."],
  ["o", `def low():
    raise TimeoutError("read")
def high():
    try: low()
    except TimeoutError as error:
        raise ConnectionError("GET /sales") from error

try: high()
except ConnectionError as e:
    print(type(e).__name__, "|", e, "|", repr(e.__cause__))`, ["TimeoutError | read | None","ConnectionError | read | TimeoutError('read')","ConnectionError | GET /sales | TimeoutError('read')","ConnectionError | GET /sales | None"], 2, "The caller sees your error, and the cause stays visible in the traceback."],
  ["o", `import uuid
def create(attempts, per_attempt):
    key, sent = str(uuid.uuid4()), []
    for _ in range(attempts):
        if per_attempt: key = str(uuid.uuid4())
        sent.append(key)
    return len(set(sent))                      # so many sales does the server create

print(create(3, per_attempt=False), create(3, per_attempt=True))`, ["1 3","3 1","1 1","3 3"], 0, "One key per call: the server recognises the repetition."],
  ["o", `class Client:
    def __init__(self, key): self._key = key
    def __repr__(self): return f"Client('…{self._key[-4:]}')"

class Naive:
    def __init__(self, key): self.key = key

c = Client("sk_live_abcd1234")
print(f"error with {c}", "sk_live" in repr(c), "sk_live" in str(vars(Naive("sk_live_abcd1234"))))`, ["error with sk_live_abcd1234 True True","error with Client('…1234') True True","error with Client('…1234') False False","error with Client('…1234') False True"], 3, "repr appears in logs and tracebacks, so it must not show the secret."],
  ["o", `import warnings
def items(*, status=None, state=None):
    if state is not None:
        warnings.warn("state= is now status=", DeprecationWarning, stacklevel=2)
        status = state
    return status

with warnings.catch_warnings(record=True) as caught:
    warnings.simplefilter("always")
    result = items(state="open"), items(status="sold")
print(result, len(caught), caught[0].category.__name__)`, ["(None, 'sold') 1 DeprecationWarning","('open', 'sold') 1 DeprecationWarning","('open', 'sold') 2 DeprecationWarning","('open', 'sold') 0 UserWarning"], 1, "The old name goes on working and says that it will disappear."],
  ["o", `import asyncio
async def notebook():
    coroutine = asyncio.sleep(0, "sale")
    try: return asyncio.run(coroutine)
    except RuntimeError as e:
        coroutine.close()
        return type(e).__name__

print(await notebook())`, ["sale","None","RuntimeError","TimeoutError"], 2, "Where a loop is already running, asyncio.run refuses. So offer a real async client.", {"local":"the browser allows asyncio.run inside a running loop"}],
  ["o", `def f(a, *, status=None): return a, status
out = []
for args, kwargs in [((1,), {"status": "open"}), ((1, "open"), {})]:
    try: out.append(f(*args, **kwargs))
    except TypeError: out.append("TypeError")
print(out)`, ["[(1, 'open'), 'TypeError']","[(1, 'open'), (1, 'open')]","['TypeError', (1, 'open')]","[(1, None), 'TypeError']"], 0, "After the star everything has to be named, so its order can change later."],
  ["o", `def multiply(sdk_retries, own_retries):
    calls = 0
    for _ in range(own_retries + 1):
        for _ in range(sdk_retries + 1):
            calls += 1                          # always fails
    return calls

print(multiply(2, 0), multiply(2, 2), multiply(0, 2))`, ["2 4 2","3 6 3","2 9 3","3 9 3"], 3, "If the library and the caller both repeat, the attempts multiply. So make it possible to switch it off."],
  ["t", "Which properties does a good Python client library for an API have?", "It has a small and regular surface: one client, resources as attributes, the same verbs, keyword-only parameters, types for everything. Inside it does what callers forget: time limits, repetitions with growing pauses, idempotency keys, all pages. It offers sync and async with the same names. It returns typed objects and tolerates new fields and values. Its errors have one base class and useful subclasses with a request id. In the program of others it behaves quietly: standard logging, no global changes, no secrets in the output, few dependencies with wide ranges. And it follows semantic versioning with warnings before anything disappears."],
  ["t", "How do you support sync and async in one library without duplicating the logic?", "I separate the decisions from input and output. The core is a generator: it yields a request or a pause and gets the response by send; it contains retries, error handling and parsing, but no network call and no waiting. Around it I write two small drivers, one with httpx.Client and time.sleep, one with AsyncClient and asyncio.sleep. Then there are two public classes with the same resources. The core can be tested step by step without network and time. An alternative is to write the async version and generate the sync one with a tool such as unasync. What I avoid is asyncio.run inside sync methods."],
  ["t", "How do you design the errors of a client library?", "There is one base class, so that a caller can catch everything from my library. Below it I separate “no answer” from “the server refused”, because only in the first case it is unknown whether something was done. The refusals carry the status, a code, the message and the request id, and for frequent cases there are subclasses such as NotFound or RateLimited with the waiting time. Errors of the HTTP package are converted with raise from, so that the package remains a detail but the cause is visible. The messages say what was tried and never contain the key. Unknown status codes become the general class."],
  ["t", "How do you design pagination in a client library?", "The default must be right: list returns an object that can be iterated and fetches the next page when it is needed. So nobody forgets the rest, and whoever stops early has not loaded everything. For async it is an asynchronous iterator with the same name. In addition a single page with its cursor is reachable, for people who build a web page or want to go on later. I do not return a complete list without being asked, because of time and memory. The parameter for the page size is documented as such. On the server I prefer a cursor to page numbers, as entries added in between would otherwise shift the pages."],
  ["t", "What do you do so that new versions of the server do not break installed libraries?", "I read generously: unknown fields are ignored but kept in the raw data, and unknown values of a field such as state are passed through instead of raising. Therefore I use no strict enums and no Pydantic models with extra set to forbid. The library sends a fixed API version, so that the server gives it the answers it knows even when a newer format exists. On the side of the server fields are only added, never renamed or given another meaning. And tests with stored answers plus invented additional fields and values show that the library really copes with it."],
  ["t", "Which retries does a library do by itself, and what is dangerous about it?", "It repeats after connection errors, 429 and 5xx, about twice, with growing pauses and a random part, and it obeys Retry-After. It never repeats errors such as 400 or 404. Dangerous is a POST, for the first attempt may have worked; so the library creates one idempotency key per call and sends the same one with each attempt, and if the server knows no such keys it does not repeat after a timeout. A second danger is that the caller repeats as well and the attempts multiply. Therefore the number can be set to zero, for the client and for a single call, and the behaviour stands in the documentation."],
  ["t", "How do you change a public function of a library without breaking users?", "First I ask whether it can be done by adding: a new optional parameter or a new method. For a rename I accept both names, convert the old one, and emit a DeprecationWarning with stacklevel 2, so that it points to the code of the user and says what to write instead. This is a minor version. The old name disappears only with the next major version, and not before some months have passed. The changelog contains an example of before and after. A tool that compares the public interface in the build finds breaks that I did not notice, such as changed defaults or another order of positional parameters."],
  ["t", "How do you test a client library?", "On three levels. The core without input and output is stepped through directly: I give it a 503 and check that it wants a pause and then the same request again. The complete client gets httpx.MockTransport with a function that plays the server, so I can check addresses, headers, pages, broken JSON, HTML from a proxy and timeouts, without a network. Then there are a few tests against a real test environment that run every night and notice when my assumptions about the server are wrong. All of it runs on each supported Python version and with the lowest and the highest allowed version of the dependencies."],
  ["t", "What must a library pay attention to because it runs in the programs of other people?", "It shares the process with foreign code. So it changes nothing global: no logging configuration, no signals, no monkey patches, and importing costs hardly any time. It logs to a logger of its own with a NullHandler and prints nothing. It has few dependencies, with wide version ranges, because each one can conflict with another package. It names the supported Python versions and ships py.typed. Secrets do not appear in repr, logs or errors. It can be used by several threads, or says that it cannot. Connections are closed by a context manager, and the HTTP client can be passed in for proxies and tests."],
  ["t", "Do you write a client library by hand or generate it from OpenAPI?", "It depends on size and languages. For a large interface, or when several languages are needed, I generate, because no human keeps hundreds of methods up to date. The condition is a clean description with good operation names, examples and described errors; otherwise the names become unreadable, so work on the description pays off first. For a small interface I write by hand, for then I can choose a surface that feels like Python. A good middle way: types and the low level are generated, and on top there is a thin hand-written layer with pagination, retries and good names. The build checks that the generated part is up to date."],
  ["c", "A core and two drivers", "Write `call(path, retries=2)` as a **generator**. It yields `(\"send\", path)` and gets `(status, body)` or None (no answer) back. Status below 400: return the body. None, 429 and status >= 500 are repeated at most `retries` times; before each repetition it yields `(\"sleep\", 0.5 * 2 ** n)` with n = 0, 1, …. In the end or for any other status raise `ApiError(status)` (status None if no answer came). Write `drive(steps, send, sleep)` and the async function `drive_async(steps, send, sleep)`, which carry the wishes out and return the result.", `class ApiError(Exception):
    def __init__(self, status):
        super().__init__(status)
        self.status = status

def call(path, retries=2):
    status, body = yield ("send", path)
    return body

def drive(steps, send, sleep):
    return send(next(steps)[1])

async def drive_async(steps, send, sleep):
    return await send(next(steps)[1])`, `import asyncio
def run(*answers, **o):
    answers, slept, paths = list(answers), [], []
    def send(path): paths.append(path); return answers.pop(0)
    try: result = drive(call("/s", **o), send, slept.append)
    except ApiError as e: result = ("error", e.status)
    assert set(paths) == {"/s"}
    return result, slept, len(paths)
assert run((200, {"a": 1})) == ({"a": 1}, [], 1)
assert run((503, None), (200, "ok")) == ("ok", [0.5], 2)
assert run(None, (429, None), (200, "ok")) == ("ok", [0.5, 1.0], 3)
assert run((404, None), (200, "ok")) == (("error", 404), [], 1), "404 is final"
assert run(None, None, None, (200, "ok")) == (("error", None), [0.5, 1.0], 3), "no pause after the last attempt"
assert run((500, None), retries=0) == (("error", 500), [], 1)
async def both():
    answers, slept = [(502, None), (200, "ok")], []
    async def send(path): await asyncio.sleep(0); return answers.pop(0)
    async def sleep(s): slept.append(s)
    return await drive_async(call("/s"), send, sleep), slept
assert await both() == ("ok", [0.5])
g = call("/x"); assert next(g) == ("send", "/x") and g.send((503, None)) == ("sleep", 0.5) and g.send(None) == ("send", "/x")`, `class ApiError(Exception):
    def __init__(self, status):
        super().__init__(status)
        self.status = status

def call(path, retries=2):
    for attempt in range(retries + 1):
        response = yield ("send", path)
        status, body = response if response is not None else (None, None)
        if status is not None and status < 400:
            return body
        again = status is None or status == 429 or status >= 500
        if not again or attempt == retries:
            raise ApiError(status)
        yield ("sleep", 0.5 * 2 ** attempt)

def drive(steps, send, sleep):
    answer = None
    while True:
        try:
            kind, value = steps.send(answer)
        except StopIteration as done:
            return done.value
        answer = send(value) if kind == "send" else sleep(value)

async def drive_async(steps, send, sleep):
    answer = None
    while True:
        try:
            kind, value = steps.send(answer)
        except StopIteration as done:
            return done.value
        answer = await (send(value) if kind == "send" else sleep(value))`],
  ["c", "Lazy pages", "Write the class `Pages(fetch, **params)`. `fetch(params)` gets a dict and returns `{\"items\": [...], \"next\": cursor or None}`. Iterating over `Pages` yields all entries of all the pages; each page is fetched only when it is needed, and each new iteration begins from the start. `pages()` yields the pages as lists. `first()` returns the first entry or None and fetches as few pages as possible (empty pages with a `next` are possible). For the following pages the cursor is added as `params[\"cursor\"]`; the dict of the caller and earlier dicts must not be changed.", `class Pages:
    def __init__(self, fetch, **params):
        self.fetch, self.params = fetch, params
    def pages(self):
        yield self.fetch(self.params)["items"]
    def __iter__(self):
        return iter(self.fetch(self.params)["items"])
    def first(self):
        return next(iter(self))`, `seen = []
DATA = {None: ([1, 2], "b"), "b": ([], "c"), "c": ([3], None)}
def fetch(params):
    seen.append(params)
    items, after = DATA[params.get("cursor")]
    return {"items": list(items), "next": after}
p = Pages(fetch, status="open", limit=2)
assert seen == [], "nothing is loaded yet"
it = iter(p)
assert next(it) == 1 and next(it) == 2 and len(seen) == 1, "only one page so far"
assert next(it) == 3 and [s.get("cursor") for s in seen] == [None, "b", "c"], seen
assert seen[0] == {"status": "open", "limit": 2} and seen[1] == {"status": "open", "limit": 2, "cursor": "b"}, "earlier dicts are not changed"
assert list(p) == [1, 2, 3] and list(p) == [1, 2, 3], "again from the start"
assert list(p.pages()) == [[1, 2], [], [3]]
seen.clear(); assert p.first() == 1 and len(seen) == 1
def empty(params): seen.append(params); return {"items": [], "next": None if params.get("cursor") else "z"}
seen.clear(); assert Pages(empty).first() is None and len(seen) == 2
assert list(Pages(empty)) == []`, `class Pages:
    def __init__(self, fetch, **params):
        self.fetch, self.params = fetch, params

    def pages(self):
        params = dict(self.params)
        while True:
            page = self.fetch(params)
            yield page["items"]
            if page["next"] is None:
                return
            params = params | {"cursor": page["next"]}

    def __iter__(self):
        for items in self.pages():
            yield from items

    def first(self):
        return next(iter(self), None)`],
  ["c", "Errors with names", "Write the classes `ShopError(Exception)`, `StatusError(ShopError)` with `status`, `message`, `request_id`, and its subclasses `NotFound` (404), `RateLimited` (429) with `retry_after` (float or None), `ServerError` (all from 500). Write `error_from(status, headers, body)`: `headers` has lower-case names, `body` is a text that ideally contains JSON such as `{\"message\": \"…\"}`. If it is something else, the message is `\"HTTP <status>\"`. Other status codes become a plain `StatusError`. `str(error)` is `\"404: no such sale (request req_5)\"`, without the bracket if there is no `x-request-id`. A `retry-after` that is not a number becomes None.", `import json

class ShopError(Exception): pass
class StatusError(ShopError): pass
class NotFound(StatusError): pass
class RateLimited(StatusError): pass
class ServerError(StatusError): pass

def error_from(status, headers, body):
    return StatusError(json.loads(body)["message"])`, `e = error_from(404, {"x-request-id": "req_5"}, '{"message": "no such sale"}')
assert type(e) is NotFound and isinstance(e, StatusError) and isinstance(e, ShopError)
assert (e.status, e.message, e.request_id) == (404, "no such sale", "req_5") and str(e) == "404: no such sale (request req_5)", str(e)
e = error_from(502, {}, "<html>Bad Gateway</html>")
assert type(e) is ServerError and str(e) == "502: HTTP 502" and e.request_id is None, str(e)
e = error_from(429, {"retry-after": "3"}, '{"message": "slowly"}')
assert type(e) is RateLimited and e.retry_after == 3.0
assert error_from(429, {"retry-after": "Wed, 21 Oct 2026 07:28:00 GMT"}, "{}").retry_after is None
assert error_from(429, {}, "").retry_after is None
for body in ('["a"]', '"text"', "null", "{}", '{"message": null}', '{"message": 5}'):
    assert error_from(418, {}, body).message == "HTTP 418", body
assert type(error_from(418, {}, "{}")) is StatusError and type(error_from(500, {}, "")) is ServerError`, `import json

class ShopError(Exception): pass

class StatusError(ShopError):
    def __init__(self, status, message, request_id=None):
        super().__init__(f"{status}: {message}" + (f" (request {request_id})" if request_id else ""))
        self.status, self.message, self.request_id = status, message, request_id

class NotFound(StatusError): pass

class RateLimited(StatusError):
    retry_after = None

class ServerError(StatusError): pass

def error_from(status, headers, body):
    try:
        message = json.loads(body)["message"]
        if not isinstance(message, str):
            raise TypeError
    except (ValueError, KeyError, TypeError):
        message = f"HTTP {status}"
    kind = ServerError if status >= 500 else {404: NotFound, 429: RateLimited}.get(status, StatusError)
    error = kind(status, message, headers.get("x-request-id"))
    if kind is RateLimited:
        try:
            error.retry_after = float(headers["retry-after"])
        except (KeyError, ValueError):
            pass
    return error`],
],
/* == end building-sdks == */
};
