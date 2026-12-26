import { lesson } from '../mk.js';

export default {
/* == graphql-python == */
'graphql-python': lesson({
  min: 36,
  learn: ["Describe a schema with Strawberry and type hints","Explain how a query is executed, field by field","Find the N+1 problem and solve it with a DataLoader","Choose between an error and an error as data","Protect the server against queries that are too expensive","Say when REST is the better choice"],
  met: ["Input", "Operation", "Result"],
  boxes: [["query","The question","search","written by the client"],["schema","The schema","graph","types and fields"],["res","Resolvers","code","one function per field"],["load","DataLoader","layers","many keys, one query"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "One screen, eight requests", h: "Why is the app slow on the train?", 
      p: ["The conference app shows a list of talks. For each one it wants the title, the name of the speaker and their photo. The REST interface has `/talks` and `/speakers/7`. So the app first loads the talks, 40 fields each, of which it needs two. Then it loads each speaker, one request after the other. On the train every request takes 300 milliseconds. The web team solves it with a special address `/talks-for-home-screen`, and next week the tablet needs something slightly different.",
          "**GraphQL** turns the direction around. The server describes what there is, and the client writes down exactly what it wants: `{ talks { title speaker { name photo } } }`. It gets one answer in the same shape, with one request. The special addresses disappear. The price is that the server no longer knows which questions will come, and each field may cost a database query. In Python **Strawberry** is the usual library; it builds the schema from type hints."],
      c: ["key","The client chooses the fields and gets everything in one answer. The server has to cope with questions it does not know."], on: ["query"], o: {"mem":{"l":"One screen, eight requests","c":["talks, then 7 speakers one by one","{ talks { title speaker { name } } }","one request instead of eight"],"hl":[2]}},
      f: [["query","mem","good","{ talks { title speaker { name } } }"]], note: "{ talks { title speaker { name photo } } }", m: ["talks, then 7 speakers one by one","{ talks { title speaker { name } } }","one request instead of eight"] },
    { tag: "CONCEPT", n: "The schema", h: "What may a client ask?", 
      p: ["The schema is the contract: types with fields, and three entrances. `Query` for reading, `Mutation` for changing, `Subscription` for streams of news. Every field has a type. An exclamation mark means “never null”: `title: String!` always comes, `photo: String` may be missing. `[Talk!]!` is a list that is never missing and never contains a null. A query is checked against the schema **before** anything runs, so a misspelt field costs nothing but an error message.",
          "Clients can ask the schema about itself, which is called *introspection*. So editors complete the fields, and tools such as GraphQL Code Generator write typed code for the app. There are no versions as in REST: you add new fields, mark old ones with `@deprecated`, and look at who still uses them, because each query names its fields. Be generous with nullable fields that come from another system, for later you will see that a failed “never null” field takes its surroundings with it."],
      c: ["key","Types, fields, and what may be null. Queries are checked before they run, and the schema grows without versions."], on: ["schema"], o: {"mem":{"l":"The schema","c":["{ talks { titel } }","checked against the schema","an error at once, no function has run"],"hl":[2]}},
      f: [["schema","mem","good","checked against the schema"]], note: "type Talk { title: String!  speaker: Speaker  tags: [String!]! }", m: ["{ talks { titel } }","checked against the schema","an error at once, no function has run"] },
    { tag: "CONCEPT", n: "Types from hints", h: "How do you write this in Python?", 
      p: ["With Strawberry a type is a class with the decorator `@strawberry.type`, and it works like a dataclass. `title: str` becomes `title: String!`, and `photo: str | None` becomes nullable. Python names with underscores turn into camel case: `starts_at` is `startsAt` for the client. A field with a calculation is a method with `@strawberry.field`, and its parameters become the arguments of the field. Types for input get `@strawberry.input`. The schema arises from your code, which is called *code first*.",
          "Do not expose your database models directly, even though it is tempting. Then each new column would become public, and each rename would break an app in somebody’s pocket. Keep separate types, as with Pydantic models at a REST interface. Write the schema into a file with `strawberry export-schema app:schema`, put it under version control, and let a check in the build compare it. So everybody sees in the pull request what changes for the clients. Strawberry is still at version 0.x: pin the version and read the notes when you update."],
      c: ["key","Classes with hints become types. Optional means nullable, snake_case becomes camelCase. Export the schema and compare it."], on: ["schema"], o: {"mem":{"l":"Types from hints","c":["starts_at: datetime, photo: Optional[str]","@strawberry.type","startsAt: DateTime!, photo: String"],"hl":[2]}},
      f: [["schema","mem","good","@strawberry.type"]], note: "strawberry export-schema app:schema > schema.graphql", m: ["starts_at: datetime, photo: Optional[str]","@strawberry.type","startsAt: DateTime!, photo: String"],
      table: [["Python","GraphQL"],["str, int, float, bool","String!, Int!, Float!, Boolean!"],["Optional[str]","String"],["list[Talk]","[Talk!]!"],["strawberry.ID","ID!"],["datetime","DateTime!"]] },
    { tag: "THEORY", n: "Resolvers", h: "How does an answer come into being?", 
      p: ["Behind each field stands a function, the **resolver**. For plain attributes it only reads the attribute. The executor walks through the query from the top: it calls the resolver of `talks`, gets a list, and for each talk in it calls the resolvers of the chosen fields, `title` and `speaker`. For each speaker it goes on with `name`. Fields that were not asked for are never calculated. Each resolver gets its parent object (`self`), its arguments and `info` with the context of the request.",
          "Asynchronous resolvers of the same level run at the same time, so two slow fields cost only as much as the slower one. The fields of a mutation at the top level run one after the other. Beware of ordinary `def` resolvers: Strawberry calls them directly in the event loop, not in a thread as FastAPI does with its functions. A blocking database query there stops the whole server. So use `async def` with an asynchronous driver, or move the blocking part with `asyncio.to_thread`."],
      c: ["key","One function per field, from the top down, siblings at the same time. An ordinary blocking `def` stops the event loop."], on: ["res"], o: {"mem":{"l":"Resolvers","c":["{ talks { title } } with 3 talks","talks once, title three times","speaker is never calculated"],"hl":[2]}},
      f: [["res","mem","good","talks once, title three times"]], note: "async def speaker(self, info) -> Speaker: …", m: ["{ talks { title } } with 3 talks","talks once, title three times","speaker is never calculated"] },
    { tag: "PROBLEM", n: "N+1", h: "Why does one question make 51 queries?", 
      p: ["The resolver of `speaker` looks innocent: it takes `self.speaker_id` and gets the speaker from the database. For itself it is right. But the executor calls it once for **each** talk. With 50 talks there is one query for the list and 50 for the speakers; that is why it is called N+1. If each speaker has a company, 50 more are added. In your test with two talks nobody notices. The log of the database shows it: the same SELECT fifty times with a different number.",
          "In REST you know which data an address needs, and write a join. Here you do not know: the client perhaps wants the speakers, perhaps not. Always joining everything would make the simple questions slow. Could you look at `info.selected_fields` and join on demand? That works for one level, and soon it becomes a second query planner in your code. What is missing is something that **collects** the wishes of all the resolvers and answers them with a single query."],
      c: ["warn","A resolver sees only its own object. Fifty of them make fifty queries. Count the queries in a test."], bad: ["res"], o: {"mem":{"l":"N+1","c":["50 talks, each with a speaker","speaker(id) runs 50 times","1 + 50 queries"],"hl":[2]}},
      f: [["res","mem","bad","speaker(id) runs 50 times"]], note: "SELECT * FROM speaker WHERE id = 1; … = 2; … = 3; …", m: ["50 talks, each with a speaker","speaker(id) runs 50 times","1 + 50 queries"] },
    { tag: "SOLUTION", n: "The DataLoader", h: "How do 50 queries become one?", 
      p: ["The resolver no longer asks the database but a **DataLoader**: `return await info.context[\"speakers\"].load(self.speaker_id)`. The loader notes the key and gives back a promise. When all the resolvers of this level have said what they want, it calls your *batch function* once with all the keys: `load_speakers([1, 2, 3])`. There you write one query with `WHERE id IN (…)`. Every waiting resolver gets its speaker. The resolver stays as simple as before, and it does not matter how deep in the query it stands.",
          "The batch function has two strict rules. The result must have **the same length and the same order** as the keys, and the database promises neither: so put the rows into a dict and build the list from the keys. For a missing one return `None` in its place, or an exception object, and then only this one key fails. The most common bug is `return rows`: it works in the test and gives people the wrong photo in production."],
      c: ["key","Collect keys, one query, hand out. The result has exactly the order and the length of the keys."], on: ["load"], o: {"mem":{"l":"The DataLoader","c":["keys [3, 1, 3, 2]","load_speakers([3, 1, 2])","one query, each talk gets its speaker"],"hl":[2]}},
      f: [["load","mem","good","load_speakers([3, 1, 2])"]], note: "return [by_id.get(key) for key in keys]", m: ["keys [3, 1, 3, 2]","load_speakers([3, 1, 2])","one query, each talk gets its speaker"] },
    { tag: "THEORY", n: "Inside the loader", h: "How does it know that all have asked?", 
      p: ["It does not know; it uses the event loop. The first `load(3)` creates a future and asks the loop to run the dispatch **in the next round**. In the current round all other resolvers that are ready still run, and add their keys. Then comes the dispatch, takes the collected keys, and starts the batch function. When it is ready, it fulfils all the futures. So it works only if the resolvers really run at the same time. If you `await` in a `for` loop, each key gets a batch of its own.",
          "At the same time the loader is a **cache**: whoever asks for speaker 3 twice gets the same future. That is right within one request, and wrong beyond it. A loader that lives as long as the program shows old data, grows for ever, and, worst of all, gives one user what was loaded with the rights of another one. So create the loaders **anew for each request**, in the context. After a mutation remove the changed key with `clear(key)`."],
      c: ["key","The dispatch comes one round of the loop later. One loader per request, never a global one."], on: ["load"], o: {"mem":{"l":"Inside the loader","c":["for id in ids: await loader.load(id)","each load waits for its own round","one batch per key: nothing gained"],"hl":[2]}},
      f: [["load","mem","good","each load waits for its own round"]], note: "await asyncio.gather(*(loader.load(i) for i in ids))   # or loader.load_many(ids)", m: ["for id in ids: await loader.load(id)","each load waits for its own round","one batch per key: nothing gained"] },
    { tag: "CONCEPT", n: "Errors", h: "What if one field fails?", 
      p: ["GraphQL can answer in part. If the photo service fails, `photo` becomes null, the rest comes, and an entry in `errors` names the path: `[\"talks\", 3, \"photo\"]`. The HTTP status is usually 200 all the same, so monitoring that only counts status codes sees nothing. If the failed field may **not** be null, its parent becomes null instead, and so on upwards, until a nullable place comes. With exclamation marks everywhere, one broken photo empties the whole page.",
          "Distinguish two kinds. *Unexpected* errors, such as a database that is down, go into `errors`; with the extension `MaskErrors` the client sees only a general text, and the details are in your log. *Expected* results, such as “sold out” or “already registered”, are data: let the mutation return a union, `Annotated[Registered | SoldOut, strawberry.union(\"RegisterResult\")]`. The client then asks with `... on SoldOut { waitingList }`, and the type checker of the app reminds it of the case."],
      c: ["key","Unexpected goes into `errors`, expected is a type of its own. Null climbs up to the next nullable field."], on: ["res"], o: {"mem":{"l":"Errors","c":["photo: String! fails for talk 3","null climbs up: talk, list, data","the whole answer is empty"],"hl":[2]}},
      f: [["res","mem","good","null climbs up: talk, list, data"]], note: "{ \"data\": { … \"photo\": null }, \"errors\": [{ \"path\": [\"talks\", 3, \"photo\"] }] }", m: ["photo: String! fails for talk 3","null climbs up: talk, list, data","the whole answer is empty"] },
    { tag: "CONCEPT", n: "Context and rights", h: "Who may see what?", 
      p: ["For each request the server builds a **context**: the user, the database session, the loaders. In FastAPI you pass a `context_getter`, an ordinary dependency, to `GraphQLRouter`. In the resolvers it stands in `info.context`. A mistake with great effect: *one* database session for all the resolvers. They run at the same time, and an `AsyncSession` does not allow that. Give each batch function a session of its own from the pool, or put a lock around it.",
          "The rights cannot depend on the address any more, as there is only one, `/graphql`. Checking only at the entrance is not enough either: `talk { speaker { email } }` reaches the address book through a side door. So check at the **object or field**, wherever it is reached from. Strawberry has `permission_classes=[IsStaff]` for a field. For rules such as “only your own registrations” the better place is the layer below, the function that loads the data, since then each way passes it."],
      c: ["key","One context per request, with user and loaders. Check rights at the data, not at the entrance."], on: ["schema"], o: {"mem":{"l":"Context and rights","c":["{ talk(id: 7) { speaker { email } } }","the entrance allows talks","only a check at the field protects the address"],"hl":[2]}},
      f: [["schema","mem","good","the entrance allows talks"]], note: "email: str = strawberry.field(permission_classes=[IsStaff])", m: ["{ talk(id: 7) { speaker { email } } }","the entrance allows talks","only a check at the field protects the address"] },
    { tag: "PROBLEM", n: "Endless questions", h: "How do you stop an expensive query?", 
      p: ["A talk has a speaker, a speaker has talks, those have speakers. A client may write that ten levels deep. With 20 entries in each list, five levels are 3.2 million objects, and the query fits into a text message. A limit on requests per minute does not help, since it is **one** request. Another trick are aliases: `a: login(…) b: login(…)` a thousand times tries a thousand passwords in one request, past your brake for logins.",
          "So limit several things. The depth: `QueryDepthLimiter(max_depth=6)`. The aliases and the length: `MaxAliasesLimiter`, `MaxTokensLimiter`. Every list gets a compulsory limit, `first` with at most 100. A **cost** calculation multiplies the lists and refuses before anything runs. And a time limit for the whole request. If only your own apps ask, there is something better: *persisted queries*. The app sends a number instead of the text, and the server accepts only questions that it knows from the build."],
      c: ["warn","One small text can ask for millions of objects. Depth, aliases, tokens, page size, cost and time need limits."], bad: ["query"], o: {"mem":{"l":"Endless questions","c":["5 levels with 20 entries each","20 ** 5","3.2 million objects out of one short query"],"hl":[2]}},
      f: [["query","mem","bad","20 ** 5"]], note: "extensions=[QueryDepthLimiter(max_depth=6), MaxTokensLimiter(max_token_count=1000)]", m: ["5 levels with 20 entries each","20 ** 5","3.2 million objects out of one short query"] },
    { tag: "CONCEPT", n: "Pages and caches", h: "What happens to the things HTTP gave us?", 
      p: ["Lists are usually returned as *connections*, a pattern from Relay: `talks(first: 20, after: \"abc\")` gives `edges` with a `cursor` each and a `pageInfo` with `hasNextPage`. The cursor points behind the last entry, so new entries do not shift the pages as they do with `OFFSET`. For a short list that never grows, a simple list is enough. Strawberry has ready classes for it in `strawberry.relay`; you deliver the entries.",
          "The caching is harder. All queries go to one address as POST, so browsers, proxies and CDNs store nothing. The cache moves to the client: Apollo or urql keep each object under its type and its `id`, so ask for the id always. On the server you store in the loader functions, in Redis for example. With persisted queries GET is possible again, and with it the CDN. Files do not belong in here at all: give out an upload URL and let the file go straight to the storage."],
      c: ["key","Cursor pages for growing lists. HTTP caches do not help, so cache per object in the client and per key in the server."], on: ["query"], o: {"mem":{"l":"Pages and caches","c":["POST /graphql, always the same address","the CDN sees no difference","nothing is stored, each question reaches the server"],"hl":[2]}},
      f: [["query","mem","good","the CDN sees no difference"]], note: "talks(first: 20, after: \"Y3Vyc29yOjIw\") { edges { node { title } } pageInfo { hasNextPage } }", m: ["POST /graphql, always the same address","the CDN sees no difference","nothing is stored, each question reaches the server"] },
    { tag: "TRADE-OFF", n: "GraphQL or REST?", h: "When is it worth it?", 
      p: ["It is worth it when several different clients need different pieces of closely linked data, and when the people who write the clients are not those who write the server. A mobile app, a website and a tablet of the same product are the classic case. The teams then no longer wait for each other. In front of several services it can be the common entrance. If you have one website and one backend by the same five people, you pay for loaders, limits, rights per field and a client library, and gain little.",
          "For public interfaces REST is easier for strangers: `curl`, documentation, caches, rate limits per address. Between services gRPC is stricter and faster. And there are steps in between: a REST address with `?fields=title&include=speaker` covers much. In an interview do not say “GraphQL is faster”. It saves **round trips** and unneeded fields. The database works just as much, and without a DataLoader considerably more."],
      c: ["key","Many different clients and linked data: yes. One client, public interface or files: rather REST."], on: ["schema"], o: {"mem":{"l":"GraphQL or REST?","c":["“GraphQL is faster”","fewer round trips, the same rows","only true with loaders, and only over slow networks"],"hl":[2]}},
      f: [["schema","mem","good","fewer round trips, the same rows"]], note: "GET /talks?fields=title&include=speaker", m: ["“GraphQL is faster”","fewer round trips, the same rows","only true with loaders, and only over slow networks"], hub: [["rest","graphql"],["sys","api-styles"]] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["The schema is the contract; it grows by adding, and nullable is a decision. Each field has a resolver, and it sees only its own object. So everything that is loaded by key goes through a DataLoader, created anew for each request, with a batch function that keeps order and length. Unexpected errors go into `errors`, expected ones are types. Rights are checked at the data. And no server goes public without limits for depth, aliases, length, pages and time.",
          "The app on the train now sends one question and gets the talks with names and photos in 300 milliseconds. The server makes two queries for it, however long the list is, and a test counts them so that it stays like that. What GraphQL does not solve elegantly: the app would like to know at once when a talk moves to another room. Asking every five seconds is not a good idea. How a server speaks without being asked is the next lesson."],
      c: ["key","Contract, resolver, loader per request, errors as types, limits. And a test that counts the queries."], on: ["load"], o: {"mem":{"l":"The rules","c":["50 talks with speakers","1 query for talks, 1 for speakers","2 instead of 51"],"hl":[2]}},
      f: [["load","mem","good","1 query for talks, 1 for speakers"]], note: "assert db.count == 2", m: ["50 talks with speakers","1 query for talks, 1 for speakers","2 instead of 51"] },
  ],
  code: { title: 'PYTHON', name: "mini_graphql.py", src: `import asyncio, re

def parse(text):
    """'{ talks(first: 2) { title } }' -> [(alias, name, arguments, children), ...]"""
    tokens = re.findall(r"\\w+|[{}():]", text)
    take = lambda: tokens.pop(0)
    def block():
        fields = []
        while tokens[0] != "}":
            alias = name = take()
            if tokens[0] == ":": take(); name = take()
            arguments = {}
            if tokens[0] == "(":
                take()
                while tokens[0] != ")":
                    key, _, value = take(), take(), take()
                    arguments[key] = int(value)
                take()
            children = []
            if tokens[0] == "{": take(); children = block()
            fields.append((alias, name, arguments, children))
        take()
        return fields
    take()
    return block()

class DataLoader:
    def __init__(self, batch): self.batch, self.futures, self.waiting, self.tasks = batch, {}, [], set()
    def load(self, key):
        if key not in self.futures:                             # asked twice: the same future
            loop = asyncio.get_running_loop()
            self.futures[key] = loop.create_future()
            if not self.waiting: loop.call_soon(self.dispatch)  # next round, when all have asked
            self.waiting.append(key)
        return self.futures[key]
    def dispatch(self):
        keys, self.waiting = self.waiting, []
        task = asyncio.ensure_future(self.run(keys))
        self.tasks.add(task); task.add_done_callback(self.tasks.discard)
    async def run(self, keys):
        for key, value in zip(keys, await self.batch(keys), strict=True):
            self.futures[key].set_result(value)

# --- a database that writes down its queries -------------------------------------------
TALKS = [{"type": "Talk", "id": i, "title": f"Talk {i}", "speaker_id": s} for i, s in enumerate([3, 1, 3, 2], 1)]
SPEAKERS = {1: "Ada", 2: "Guido", 3: "Grace"}
log = []
async def query(text, rows):
    log.append(text)
    await asyncio.sleep(0)
    return rows

async def load_speakers(ids):
    rows = await query(f"speakers WHERE id IN {tuple(ids)}", [(i, SPEAKERS[i]) for i in sorted(ids)])   # sorted by id!
    by_id = {i: {"type": "Speaker", "id": i, "name": name} for i, name in rows}
    return [by_id.get(i) for i in ids]                          # back into the order of the keys

# --- resolvers: one function per field --------------------------------------------------
async def talks(parent, context, first=100): return await query("talks", TALKS[:first])
async def speaker_naive(parent, context):
    i = parent["speaker_id"]
    return await query(f"speakers WHERE id = {i}", {"type": "Speaker", "id": i, "name": SPEAKERS[i]})
async def speaker_loader(parent, context): return await context["speakers"].load(parent["speaker_id"])

async def execute(resolvers, kind, parent, fields, context):
    async def value_of(alias, name, arguments, children):
        resolver = resolvers.get((kind, name))
        value = await resolver(parent, context, **arguments) if resolver else parent[name]
        if children and isinstance(value, list):
            value = list(await asyncio.gather(*(execute(resolvers, v["type"], v, children, context) for v in value)))
        elif children and value is not None:
            value = await execute(resolvers, value["type"], value, children, context)
        return alias, value
    return dict(await asyncio.gather(*(value_of(*field) for field in fields)))   # siblings at the same time

async def main():
    question = parse("{ talks { title speaker { name } } }")
    for name, speaker in ("naive", speaker_naive), ("with DataLoader", speaker_loader):
        log.clear()
        resolvers = {("Query", "talks"): talks, ("Talk", "speaker"): speaker}
        answer = await execute(resolvers, "Query", None, question, {"speakers": DataLoader(load_speakers)})
        print(f"{name}: {len(log)} queries")
        for line in log: print("   ", line)
    for talk in answer["talks"]: print(talk)
    log.clear()
    print(await execute(resolvers, "Query", None, parse("{ short: talks(first: 1) { title } }"), {}), log)

await main()`, out: `naive: 5 queries
    talks
    speakers WHERE id = 3
    speakers WHERE id = 1
    speakers WHERE id = 3
    speakers WHERE id = 2
with DataLoader: 2 queries
    talks
    speakers WHERE id IN (3, 1, 2)
{'title': 'Talk 1', 'speaker': {'name': 'Grace'}}
{'title': 'Talk 2', 'speaker': {'name': 'Ada'}}
{'title': 'Talk 3', 'speaker': {'name': 'Grace'}}
{'title': 'Talk 4', 'speaker': {'name': 'Guido'}}
{'short': [{'title': 'Talk 1'}]} ['talks']
` },
  codes: [{ title: 'PYTHON', name: "limits.py", src: `def objects(fields, parents=1):
    """How many objects can this query load at most? Each list multiplies."""
    total = 0
    for name, (first, children) in fields.items():
        here = parents * first
        total += here + objects(children, here)
    return total

def depth(fields):
    return 0 if not fields else 1 + max(depth(children) for _, children in fields.values())

def nested(levels, first):
    """talks { speaker { talks { speaker … } } }: lists only, a speaker is one object"""
    if levels == 0: return {}
    return {"talks": (first, {"speaker": (1, nested(levels - 1, first))})}

class Refused(Exception): pass

def check(fields, max_depth=6, max_first=100, max_cost=5_000):
    def pages(fs):
        for name, (first, children) in fs.items():
            if first > max_first: raise Refused(f"{name}: at most {max_first} per page")
            pages(children)
    pages(fields)
    if (d := depth(fields)) > max_depth: raise Refused(f"depth {d} > {max_depth}")
    if (c := objects(fields)) > max_cost: raise Refused(f"cost {c:,} > {max_cost:,}")
    return f"allowed, depth {d}, cost {c:,}"

for name, question in {"home screen": nested(1, 50), "two levels": nested(2, 20), "three levels": nested(3, 20),
                       "five levels": nested(5, 20), "everything": nested(1, 100_000)}.items():
    try: print(f"{name:13} {check(question)}")
    except Refused as why: print(f"{name:13} refused: {why}")
print(f"five levels would have loaded {objects(nested(5, 20)):,} objects")`, out: `home screen   allowed, depth 2, cost 100
two levels    allowed, depth 4, cost 840
three levels  refused: cost 16,840 > 5,000
five levels   refused: depth 10 > 6
everything    refused: talks: at most 100 per page
five levels would have loaded 6,736,840 objects
` }, { title: 'PYTHON', name: "conference.py", norun: true, src: `from typing import Annotated
import strawberry
from fastapi import Depends, FastAPI
from strawberry.dataloader import DataLoader
from strawberry.extensions import MaskErrors, MaxAliasesLimiter, MaxTokensLimiter, QueryDepthLimiter
from strawberry.fastapi import GraphQLRouter
from strawberry.permission import BasePermission

class IsStaff(BasePermission):
    message = "Only for the organisers"
    def has_permission(self, source, info: strawberry.Info, **kwargs) -> bool:
        return info.context["user"].is_staff

@strawberry.type
class Speaker:
    id: strawberry.ID
    name: str
    photo: str | None                                                 # from another system: may be missing
    email: str = strawberry.field(permission_classes=[IsStaff])

@strawberry.type
class Talk:
    id: strawberry.ID
    title: str
    speaker_id: strawberry.Private[int]                               # not visible in the schema

    @strawberry.field
    async def speaker(self, info: strawberry.Info) -> Speaker | None:
        return await info.context["speakers"].load(self.speaker_id)   # never the database directly

@strawberry.type
class Query:
    @strawberry.field
    async def talks(self, info: strawberry.Info, first: int = 20) -> list[Talk]:
        return await info.context["repo"].talks(limit=min(first, 100))

@strawberry.type
class Registered: talk: Talk

@strawberry.type
class SoldOut: waiting_list: int                                      # expected: a type, not an error

@strawberry.type
class Mutation:
    @strawberry.mutation
    async def register(self, info: strawberry.Info, talk_id: strawberry.ID
                       ) -> Annotated[Registered | SoldOut, strawberry.union("RegisterResult")]:
        return await info.context["repo"].register(info.context["user"], int(talk_id))

async def context(user=Depends(current_user), repo=Depends(get_repo)):
    async def load_speakers(ids: list[int]) -> list[Speaker | None]:
        by_id = {int(s.id): s for s in await repo.speakers(ids)}      # one query: WHERE id IN (...)
        return [by_id.get(i) for i in ids]                            # same length, same order
    return {"user": user, "repo": repo, "speakers": DataLoader(load_fn=load_speakers)}   # new for each request

schema = strawberry.Schema(query=Query, mutation=Mutation, extensions=[
    QueryDepthLimiter(max_depth=6), MaxAliasesLimiter(max_alias_count=15), MaxTokensLimiter(max_token_count=1000), MaskErrors()])
app = FastAPI()
app.include_router(GraphQLRouter(schema, context_getter=context), prefix="/graphql")` }],
  quiz: [["What must the batch function of a DataLoader return?",["The rows as the database delivers them","A list with the same length and order as the keys","A dict from key to row"],1,"Otherwise the wrong object ends up with the wrong parent."],["Where do you create the DataLoaders?",["Once at the start of the program","In each resolver","Anew for each request, in the context"],2,"A global one shows old data, and data loaded with somebody else’s rights."],["A field with the type String! fails. What does the client get?",["The parent becomes null, and so on up to the next nullable field","An empty text","HTTP status 500"],0,"Therefore fields from foreign systems should be nullable."]],
  cheat: ["Schema: `Query`, `Mutation`, `Subscription`. `str` → `String!`, `Optional[str]` → `String`, snake_case → camelCase.","Resolver = one function per field. Siblings run at the same time. A blocking `def` stops the event loop.","N+1: one list plus one query per entry. Count the queries in a test.","DataLoader: `load(key)` collects, one batch per round of the loop. Same length, same order as the keys.","Loaders and user belong in the context, new for each request. After a change: `clear(key)`.","Errors: unexpected → `errors` (with `MaskErrors`), expected → a union type. Null climbs up to a nullable field.","Limits: depth, aliases, tokens, page size, cost, time. Own apps: persisted queries.","Rights at the object or field, not at the entrance: there are many ways to each object."],
}),
/* == end graphql-python == */
/* == websockets-python == */
'websockets-python': lesson({
  min: 36,
  learn: ["Explain how a WebSocket begins and what travels through it","Read and write at the same time on one connection","Send to thousands of clients without waiting for the slowest one","Notice dead connections and close politely","Use Server-Sent Events when only the server speaks","Spread messages over several servers with Redis and survive a reconnect"],
  met: ["Input", "Operation", "Result"],
  boxes: [["cl","The browser","globe","watches the auction"],["conn","The connection","plug","stays open"],["hub","The hub","server","knows who is watching"],["bus","Redis","db","connects the servers"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The auction", h: "How does the browser learn of a new bid?", 
      p: ["An auction house shows a painting, and 5,000 people watch the price. HTTP works in one direction: the browser asks, the server answers. So the page asks every two seconds: “Anything new?” That is 2,500 requests a second, and nearly all answers are “no”. Each one carries cookies and headers of a kilobyte, goes through login and database, and the price is still up to two seconds late. In the last seconds of an auction that is an eternity.",
          "What is needed is a connection that stays open, on which the server can speak when it has something to say. There are two standards for it. A **WebSocket** is a channel in both directions. **Server-Sent Events**, SSE for short, are an HTTP answer that never ends, from the server to the browser only. Both are easy to start in Python. The difficult part comes afterwards: slow clients, dead connections, several servers, and messages that get lost while somebody rides through a tunnel."],
      c: ["key","Polling asks in vain most of the time and is late all the same. An open connection lets the server speak."], on: ["cl"], o: {"mem":{"l":"The auction","c":["5,000 viewers ask every 2 s","2,500 requests a second","almost every answer is “nothing new”"],"hl":[2]}},
      f: [["cl","mem","good","2,500 requests a second"]], note: "setInterval(() => fetch(\"/price\"), 2000)   // the version that we replace", m: ["5,000 viewers ask every 2 s","2,500 requests a second","almost every answer is “nothing new”"] },
    { tag: "THEORY", n: "The handshake", h: "How does a WebSocket begin?", 
      p: ["It begins as an ordinary HTTP request: `GET /auction/7` with the headers `Upgrade: websocket` and `Sec-WebSocket-Key`, a random text. The server answers with `101 Switching Protocols` and a value that it calculates from the key: the key plus a fixed text from the standard, then SHA-1, then base64. This is not a protection against attackers. It only proves that the other side really knows WebSockets and is not some old proxy that answers anything.",
          "From then on the same TCP connection no longer carries HTTP. That has consequences for everything in between. Proxies must be told to pass on the `Upgrade` header, in nginx with `proxy_http_version 1.1` and two header lines. Your middleware for HTTP sees only the first request. And because it begins as HTTP, cookies come along, and login is possible exactly here, before you accept. Always use `wss://`, so with TLS: many company proxies break the unencrypted version."],
      c: ["key","An HTTP request with `Upgrade`, answered with 101. Afterwards it is a different protocol on the same connection."], on: ["conn"], o: {"mem":{"l":"The handshake","c":["Sec-WebSocket-Key from the browser","key + fixed text, SHA-1, base64","Sec-WebSocket-Accept, status 101"],"hl":[2]}},
      f: [["conn","mem","good","key + fixed text, SHA-1, base64"]], note: "base64(sha1(key + \"258EAFA5-E914-47DA-95CA-C5AB0DC85B11\"))", m: ["Sec-WebSocket-Key from the browser","key + fixed text, SHA-1, base64","Sec-WebSocket-Accept, status 101"] },
    { tag: "THEORY", n: "Frames", h: "What travels over the line?", 
      p: ["TCP delivers a stream of bytes without borders. WebSocket puts **messages** on top of it: each one is a *frame* with a small head. The first byte says whether it is text, bytes, a ping, a pong or the end. Then comes the length: up to 125 it fits into seven bits, for larger ones two or eight more bytes follow. A bid of 40 bytes costs 42 on the wire, instead of a kilobyte of headers for each question. That is the real saving.",
          "Everything that the client sends is *masked*: combined by XOR with four random bytes that stand beside it. It is no encryption, but prevents that a malicious page makes a proxy believe that a frame is an HTTP answer. You need not program any of this; the library does it. But you must know one thing: a message arrives whole or not at all, and in order. What it **means**, you decide yourself. So give every message a field `type` from the first day on."],
      c: ["key","Messages with a head of 2 to 14 bytes, whole and in order. The meaning is yours: give each one a `type`."], on: ["conn"], o: {"mem":{"l":"Frames","c":["{\"type\": \"bid\", \"amount\": 900}","30 bytes of text","32 bytes on the wire, 36 from the client"],"hl":[2]}},
      f: [["conn","mem","good","30 bytes of text"]], note: "81 1e 7b 22 …   # text, 30 bytes", m: ["{\"type\": \"bid\", \"amount\": 900}","30 bytes of text","32 bytes on the wire, 36 from the client"] },
    { tag: "CONCEPT", n: "Two directions", h: "How do you read and write at once?", 
      p: ["The usual example is an endless loop: receive a message, send an answer. It is an echo, and nothing more. In the auction the server has to speak although this client says nothing, and `await receive_text()` waits. So you need **two tasks per connection**: one reads what comes from the client, the other sends what is there for it. A `TaskGroup` holds them together: when one ends, because the browser was closed, the other has to be ended as well.",
          "In FastAPI it is `@app.websocket(\"/auction/{id}\")`, and you call `await ws.accept()` first. When the client leaves, `receive` raises `WebSocketDisconnect`; this is no error but the normal end. Put the farewell into `finally`, otherwise the hub still knows connections that have long been gone. The library **websockets**, version 17 at the end of 2026, is the choice without a web framework: `async for message in ws` ends by itself when the other side closes. Both need an asyncio program without blocking calls."],
      c: ["key","One task reads, one writes, and they end together. Sign off in `finally`."], on: ["hub"], o: {"mem":{"l":"Two directions","c":["await ws.receive_text() waits","a new bid comes from somebody else","without a second task nobody is told"],"hl":[2]}},
      f: [["hub","mem","good","a new bid comes from somebody else"]], note: "async with asyncio.TaskGroup() as tg: tg.create_task(read()); tg.create_task(write())", m: ["await ws.receive_text() waits","a new bid comes from somebody else","without a second task nobody is told"] },
    { tag: "PROBLEM", n: "The slowest one", h: "Why do all of them wait for a phone?", 
      p: ["The first version of the hub is a set of connections and a loop: `for ws in clients: await ws.send_text(bid)`. With ten colleagues in the office it works. Then somebody watches on a phone in a lift. The network takes nothing any more, the buffer of the system is full, and `await send` **waits**. It waits in the middle of the loop. The 4,000 people behind it in the set get no more bids, because one phone is slow.",
          "Two more bugs are hidden in these two lines. If a connection breaks, `send` raises, and the loop ends, so the rest get nothing. And while the loop waits, somebody new joins, the set changes, and Python says `RuntimeError: Set changed size during iteration`. `asyncio.gather` over all of them solves the order, but the caller still waits for the slowest, and the next bid cannot be sent until then. The mistake is deeper: the one who bids must not depend on those who watch."],
      c: ["warn","`await send` in a loop over the clients makes everybody wait for the slowest one, and one error ends it for all."], bad: ["hub"], o: {"mem":{"l":"The slowest one","c":["5,000 clients, one in a lift","for ws in clients: await ws.send_text(bid)","4,000 people see an old price"],"hl":[2]}},
      f: [["hub","mem","bad","for ws in clients: await ws.send_text(bid)"]], note: "RuntimeError: Set changed size during iteration", m: ["5,000 clients, one in a lift","for ws in clients: await ws.send_text(bid)","4,000 people see an old price"] },
    { tag: "SOLUTION", n: "A queue for each", h: "How do you separate them?", 
      p: ["Each client gets a small `asyncio.Queue(maxsize=100)` and a writing task of its own. Publishing means: put the message into each queue with `put_nowait`. That never waits, 5,000 queues take a few milliseconds, and nobody hinders anybody. The writer takes from its queue and sends as fast as its client can. A slow phone now fills only its own queue. The size matters: a queue without a limit collects for a dead client until the memory is full.",
          "What happens when one is full? It depends on the content. For a **price** only the last value counts: throw away the old ones and put in the new one. For a **chat** nothing may be missing: disconnect the client, it comes back and fetches what it missed. Never simply drop a message in silence. The library websockets has a ready function `broadcast(connections, message)`, which does not wait either; but it lets the buffers of slow clients grow until the ping fails, so it suits small messages."],
      c: ["key","A limited queue and a writer for each client. When full: the newest value wins, or disconnect."], on: ["hub"], o: {"mem":{"l":"A queue for each","c":["queue of 100 is full","price: keep only the newest; chat: disconnect","nobody else notices"],"hl":[2]}},
      f: [["hub","mem","good","price: keep only the newest; chat: disconnect"]], note: "queue.put_nowait(message)   # never waits; QueueFull says: too slow", m: ["queue of 100 is full","price: keep only the newest; chat: disconnect","nobody else notices"] },
    { tag: "CONCEPT", n: "Is anybody there?", h: "How do you notice a dead connection?", 
      p: ["If somebody closes the browser, the server hears it at once. If the phone loses its network, it hears **nothing**: TCP only notices when something is sent, and then after minutes. So your hub thinks that 8,000 people are watching when it is 5,000. That is what *ping* and *pong* are for: every 20 seconds the server sends a tiny frame, and if no answer comes within 20 seconds, it closes. Browser and library do this by themselves; `websockets` and Uvicorn both have 20 seconds as the default.",
          "The ping is useful for a second reason: proxies and load balancers cut connections on which nothing happens, often after 60 seconds. When you close, give a code. `1000` is the normal end, `1008` means against the rules, for example not logged in, `1011` an error in the server, `1012` a restart. You never send `1006`: the browser reports it when the connection broke without any farewell. The codes from 4000 to 4999 are free for your own meanings."],
      c: ["key","Ping every 20 seconds finds dead connections and keeps proxies awake. Close with a code that says why."], on: ["conn"], o: {"mem":{"l":"Is anybody there?","c":["phone without network","no pong for 20 s","the server closes, the hub forgets it"],"hl":[2]}},
      f: [["conn","mem","good","no pong for 20 s"]], note: "await ws.close(code=1008, reason=\"not logged in\")", m: ["phone without network","no pong for 20 s","the server closes, the hub forgets it"],
      table: [["Code","Meaning"],["1000, 1001","normal end, page left"],["1006","broke off, never sent by anybody"],["1008","against the rules"],["1011, 1012","server error, restart"],["4000 to 4999","yours"]] },
    { tag: "CONCEPT", n: "Server-Sent Events", h: "What if only the server speaks?", 
      p: ["Most viewers do not bid, they only watch. For them half a WebSocket is enough, and this is SSE: an ordinary HTTP answer with the type `text/event-stream` that does not end. Each event is a few lines, `event: bid`, `id: 42`, `data: {\"amount\": 900}`, and an **empty line** ends it. In the browser two lines suffice: `new EventSource(\"/auction/7/events\")` and a listener. If the connection breaks, the browser reconnects **by itself** and sends the last number in the header `Last-Event-ID`.",
          "In Python it is an asynchronous generator; FastAPI has had `EventSourceResponse` built in since 0.135, before that one took the package `sse-starlette`. Because it is HTTP, login, compression, logging and proxies work as ever. The traps: proxies that collect the answer before passing it on, so send `X-Accel-Buffering: no` for nginx; a comment line `: ping` every 15 seconds; and without HTTP/2 a browser allows only six connections per host, which seven tabs exceed. Answers of language models come in this way too."],
      c: ["key","SSE is an HTTP answer that does not end, with automatic reconnection. For one direction it is the simpler tool."], on: ["cl"], o: {"mem":{"l":"Server-Sent Events","c":["the server has a bid","id: 42, data: …, empty line","the browser gets an event, and remembers 42"],"hl":[2]}},
      f: [["cl","mem","good","id: 42, data: …, empty line"]], note: "id: 42 · data: {\"amount\": 900} · then an empty line", m: ["the server has a bid","id: 42, data: …, empty line","the browser gets an event, and remembers 42"], hub: [["rest","websockets-sse"],["sys","realtime-push"]] },
    { tag: "CONCEPT", n: "Several servers", h: "How does the bid reach the other half?", 
      p: ["A hub in memory knows only the connections of **its own process**. As soon as you start four workers or a second machine, a bid that arrives at server A never reaches the viewers at server B. In tests with one worker everything works, in production a part of the people sees nothing. So the servers need a common place. The simplest is **Redis Pub/Sub**: every server subscribes to the channel `auction:7`, a bid is published there, and each server hands it on to its own clients.",
          "One subscription per server and auction is enough, not one per client. Mind the promise that Pub/Sub makes: none. Who is not listening at this moment never gets the message, not even one second later. If nothing may be missing, take a **Redis Stream**, which stores the entries with numbers, or write to the database first and send only the hint. Keep state such as “who is online” in Redis too, with an expiry time, because a crashed server cannot sign anybody off."],
      c: ["key","Memory belongs to one process. Pub/Sub connects the servers but stores nothing; a stream does."], on: ["bus"], o: {"mem":{"l":"Several servers","c":["bid at server A, viewer at server B","PUBLISH auction:7","every server passes it on to its own clients"],"hl":[2]}},
      f: [["bus","mem","good","PUBLISH auction:7"]], note: "await redis.publish(f\"auction:{id}\", message)", m: ["bid at server A, viewer at server B","PUBLISH auction:7","every server passes it on to its own clients"] },
    { tag: "PROBLEM", n: "The tunnel", h: "What is missing after a reconnect?", 
      p: ["Every long connection breaks: tunnel, lift, sleeping laptop, and at the latest your next deployment, which cuts all 5,000 at once. Two things go wrong then. First, everybody returns in the same second, with login and database queries: a stampede on a server that has just started. So clients wait a random and growing time. The iterator form `async for ws in connect(url)` of `websockets` does this by itself; in the browser you write it yourself for a WebSocket, while EventSource has it built in.",
          "Second, the messages in between are **gone**. For the auction there is a simple solution: after connecting, the server first sends the whole current state and then the changes. Subscribe **before** you read the state, or else a bid slips in between. For a chat number the messages; the client says “I have up to 42”, and gets the rest from the database or a stream. Then some may arrive twice, so ignore numbers that you already know. Never build on the hope that the connection holds."],
      c: ["warn","Connections break, all at once during a deployment. Reconnect with a random pause, and begin with the state or the last number."], bad: ["conn"], o: {"mem":{"l":"The tunnel","c":["last number was 42, reconnect","subscribe, then send 43, 44 … from the store","nothing missing, duplicates ignored"],"hl":[2]}},
      f: [["conn","mem","bad","subscribe, then send 43, 44 … from the store"]], note: "?since=42   or the header Last-Event-ID: 42", m: ["last number was 42, reconnect","subscribe, then send 43, 44 … from the store","nothing missing, duplicates ignored"] },
    { tag: "CONCEPT", n: "Who may listen?", h: "How do you protect it?", 
      p: ["The rule that a page may only call its own server, CORS, does **not** apply to WebSockets. A foreign page can open a connection to you, and the browser of the victim sends the cookie along. So compare the `Origin` header with a list of your own pages before you accept; the library has the parameter `origins`. A browser cannot set an `Authorization` header here either. Do not put a long-lived token into the address, since it lands in every log. Give out a ticket by HTTP that works once and for 30 seconds.",
          "Being logged in is not enough. Each message needs the question whether this person may do *this*: join this auction, bid this amount. Check the content with Pydantic as you do for any request. Set a maximum size, a limit for messages per second and for connections per user, because an open connection is cheap for the attacker. And rights can end while the connection lives: the account is blocked, but the socket has been open since yesterday. Check again from time to time, or close it on purpose."],
      c: ["key","Check `Origin`, a ticket instead of a token in the address, rights for each message, and limits."], on: ["cl"], o: {"mem":{"l":"Who may listen?","c":["evil.example opens wss://auction…","the cookie of the victim comes along","Origin is not in the list: refused"],"hl":[2]}},
      f: [["cl","mem","good","the cookie of the victim comes along"]], note: "if ws.headers.get(\"origin\") not in ALLOWED: await ws.close(1008)", m: ["evil.example opens wss://auction…","the cookie of the victim comes along","Origin is not in the list: refused"] },
    { tag: "TRADE-OFF", n: "Which one?", h: "Polling, SSE or WebSocket?", 
      p: ["**Polling** every 30 seconds is not shameful: for the state of a parcel it is the best solution, simple and robust, and with an ETag it is cheap too. **SSE** if the server speaks often and the client seldom; it can always use an ordinary POST. News, prices, progress bars, answers of a language model. **WebSocket** if both speak often and quickly: chat with typing display, games, editing a document together. Many projects take a WebSocket and use it in one direction only, and pay for reconnection, login and proxies without need.",
          "Calculate the operation. An idle connection costs some 10 to 50 kilobytes in Python, so ten thousand per process are possible; the limit is rather the number of messages. 5,000 viewers times 20 bids a second are 100,000 sends, too much for one process, so collect bids for 100 milliseconds. The limit for open files, `ulimit -n`, has to be raised. And balancers distribute connections and not messages, so after scaling up the new server is empty at first. There are also services that take all this away from you, such as Ably or Pusher."],
      c: ["key","Polling for seldom, SSE for one direction, WebSocket for both. Then count sends, not connections."], on: ["hub"], o: {"mem":{"l":"Which one?","c":["5,000 viewers × 20 bids per second","100,000 sends","collect for 100 ms: 50,000 at most"],"hl":[2]}},
      f: [["hub","mem","good","100,000 sends"]], note: "price of a parcel: poll. Ticker: SSE. Chat: WebSocket.", m: ["5,000 viewers × 20 bids per second","100,000 sends","collect for 100 ms: 50,000 at most"], hub: [["fast","websockets"],["fast","streaming-sse"]] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["Take the simplest thing that is fast enough: polling, then SSE, then WebSocket. Two tasks per connection, one reads and one writes. Each client has a limited queue, and you decide beforehand what happens when it is full. Pings find the dead. Several processes need Redis between them. Every connection breaks, so begin after a reconnect with the state or the last number, and spread the return over time. Check origin, login and rights for every message.",
          "In the auction the viewers get SSE now, and the 40 bidders a WebSocket. A bid goes into the database, then through Redis to all servers, and from there into 5,000 queues. The phone in the lift gets only the newest price when it is back, and nobody waits for it. The auction house now also wants to tell the **bank** and the shipping company when a painting is sold. These are not browsers but other servers. How you call them reliably is the next lesson."],
      c: ["key","Simple before clever, a queue per client, Redis between the servers, and a plan for every broken connection."], on: ["bus"], o: {"mem":{"l":"The rules","c":["one phone in the lift, 4,999 others","a queue per client, the newest wins","all see the price at once"],"hl":[2]}},
      f: [["bus","mem","good","a queue per client, the newest wins"]], note: "SSE for watching, WebSocket for bidding, Redis in between", m: ["one phone in the lift, 4,999 others","a queue per client, the newest wins","all see the price at once"] },
  ],
  code: { title: 'PYTHON', name: "frames.py", src: `import base64, hashlib, struct

GUID = "258EAFA5-E914-47DA-95CA-C5AB0DC85B11"                  # the same for the whole world, from RFC 6455

def accept(key):
    return base64.b64encode(hashlib.sha1((key + GUID).encode()).digest()).decode()

TEXT, CLOSE, PING, PONG = 1, 8, 9, 10

def xor(data, mask):
    return bytes(b ^ mask[i % 4] for i, b in enumerate(data))

def encode(opcode, payload, mask=None):
    size, bit = len(payload), 128 if mask else 0
    head = bytes([128 | opcode])                                # 128: this is the last part of the message
    if size < 126: head += bytes([bit | size])
    elif size < 65536: head += bytes([bit | 126]) + struct.pack(">H", size)
    else: head += bytes([bit | 127]) + struct.pack(">Q", size)
    return head + (mask + xor(payload, mask) if mask else payload)

def decode(data):
    """-> (opcode, payload, rest), or None if the frame is not complete yet"""
    if len(data) < 2: return None
    opcode, masked, size, at = data[0] & 15, data[1] & 128, data[1] & 127, 2
    for marker, form, extra in (126, ">H", 2), (127, ">Q", 8):
        if size == marker:
            if len(data) < at + extra: return None
            size, at = struct.unpack_from(form, data, at)[0], at + extra
            break
    mask = data[at:at + 4] if masked else None
    at += 4 if masked else 0
    if len(data) < at + size: return None
    payload = data[at:at + size]
    return opcode, xor(payload, mask) if masked else payload, data[at + size:]

print("101 Switching Protocols, accept:", accept("dGhlIHNhbXBsZSBub25jZQ=="))

bid = b'{"type": "bid", "amount": 900}'
server, client = encode(TEXT, bid), encode(TEXT, bid, mask=b"\\x01\\x02\\x03\\x04")
print("from the server:", len(server), "bytes, begins", server[:4].hex(" "))
print("from the client:", len(client), "bytes, readable:", b"bid" in client)
for size in 125, 126, 70_000: print(f"{size:6} bytes of content: head of {len(encode(TEXT, b'x' * size)) - size}")

# TCP knows no borders: two and a half frames arrive in one piece
stream = client + encode(PING, b"") + server[:10]
while frame := decode(stream):
    opcode, payload, stream = frame
    print("frame", opcode, payload)
print("still waiting for the rest of", len(stream), "bytes")`, out: `101 Switching Protocols, accept: s3pPLMBiTxaQ9kYGzzhZRbK+xOo=
from the server: 32 bytes, begins 81 1e 7b 22
from the client: 36 bytes, readable: False
   125 bytes of content: head of 2
   126 bytes of content: head of 4
 70000 bytes of content: head of 10
frame 1 b'{"type": "bid", "amount": 900}'
frame 9 b''
still waiting for the rest of 10 bytes
` },
  codes: [{ title: 'PYTHON', name: "hub.py", src: `import asyncio

class Client:
    """Stands for a connection. \`stuck\`: the phone in the lift, send() waits."""
    def __init__(self, name): self.name, self.got, self.free = name, [], asyncio.Event(); self.free.set()
    async def send(self, message):
        await self.free.wait()
        self.got.append(message)

async def naive(clients, message):
    for client in clients: await client.send(message)            # everybody behind the slow one waits

class Hub:
    def __init__(self, size, full): self.size, self.full, self.members = size, full, {}

    async def serve(self, client):
        """Runs as long as the client is connected."""
        queue = self.members[client] = asyncio.Queue(self.size)
        try:
            while (message := await queue.get()) is not None: await client.send(message)
        finally:
            self.members.pop(client, None)                        # sign off, whatever happens

    def publish(self, message):                                   # no await: it cannot be held up
        for client, queue in list(self.members.items()):
            try: queue.put_nowait(message)
            except asyncio.QueueFull: self.full(self, client, queue, message)

def newest_wins(hub, client, queue, message):                     # for a price
    while not queue.empty(): queue.get_nowait()
    queue.put_nowait(message)

def disconnect(hub, client, queue, message):                      # for a chat: come back and fetch the rest
    del hub.members[client]
    while not queue.empty(): queue.get_nowait()
    queue.put_nowait(None)

async def rest():                                                 # let all the others run
    for _ in range(20): await asyncio.sleep(0)

async def main():
    fast, slow, last = Client("fast"), Client("slow"), Client("last")
    slow.free.clear()
    task = asyncio.create_task(naive([fast, slow, last], 900))
    await rest()
    print("naive loop:  ", {c.name: c.got for c in (fast, slow, last)})
    task.cancel()

    for rule in newest_wins, disconnect:
        clients = fast, slow, last = Client("fast"), Client("slow"), Client("last")
        slow.free.clear()
        hub = Hub(2, rule)
        async with asyncio.TaskGroup() as group:
            for client in clients: group.create_task(hub.serve(client))
            await rest()
            for bid in range(900, 960, 10):
                hub.publish(bid)
                await rest()
            during = {c.name: len(c.got) for c in clients}
            slow.free.set()                                       # the lift opens
            await rest()
            print(f"{rule.__name__:12} during: {during}, the slow one in the end: {slow.got}, members: {len(hub.members)}")
            for queue in hub.members.values(): queue.put_nowait(None)

await main()`, out: `naive loop:   {'fast': [900], 'slow': [], 'last': []}
newest_wins  during: {'fast': 6, 'slow': 0, 'last': 6}, the slow one in the end: [900, 950], members: 3
disconnect   during: {'fast': 6, 'slow': 0, 'last': 6}, the slow one in the end: [900], members: 2
` }, { title: 'PYTHON', name: "sse.py", src: `import json

def event(data, *, id=None, name=None):
    """One event: lines, and an empty line at the end."""
    lines = []
    if name: lines.append(f"event: {name}")
    if id is not None: lines.append(f"id: {id}")
    lines += [f"data: {line}" for line in data.split("\\n")]        # a line break must not end the event
    return "\\n".join(lines) + "\\n\\n"

class Browser:
    """What EventSource does: parse, remember the number, send it along when reconnecting."""
    def __init__(self): self.last_id, self.seen, self.buffer = None, [], ""
    def receive(self, chunk):
        self.buffer += chunk
        while "\\n\\n" in self.buffer:
            block, self.buffer = self.buffer.split("\\n\\n", 1)
            data, name = [], "message"
            for line in block.split("\\n"):
                field, _, value = line.partition(":")
                value = value.removeprefix(" ")
                if field == "data": data.append(value)
                elif field == "event": name = value
                elif field == "id": self.last_id = value
                # a line that begins with ":" has an empty field name: a comment, ignored
            if data: self.seen.append((name, "\\n".join(data)))
    def broken(self): self.buffer = ""                              # half an event is thrown away

HISTORY = [(n, {"amount": 890 + 10 * n}) for n in range(1, 6)]
def stream(last_event_id=None):
    since = int(last_event_id or 0)
    yield ": hello\\n\\n"
    for number, bid in HISTORY:
        if number > since: yield event(json.dumps(bid), id=number, name="bid")

browser = Browser()
wire = "".join(stream())
print(wire[:58])
browser.receive(wire[:115])                                         # the tunnel begins in the middle of an event
browser.broken()
print("before the tunnel:", browser.seen, "last id", browser.last_id)
for chunk in stream(browser.last_id): browser.receive(chunk)        # header Last-Event-ID
print("afterwards:       ", [json.loads(d)["amount"] for _, d in browser.seen], "last id", browser.last_id)
browser.receive(event("two\\nlines"))
print(browser.seen[-1])`, out: `: hello

event: bid
id: 1
data: {"amount": 900}

event: bi
before the tunnel: [('bid', '{"amount": 900}'), ('bid', '{"amount": 910}')] last id 2
afterwards:        [900, 910, 920, 930, 940] last id 5
('message', 'two\\nlines')
` }, { title: 'PYTHON', name: "auction.py", norun: true, src: `import asyncio, json
from contextlib import asynccontextmanager
import redis.asyncio as redis
from fastapi import Depends, FastAPI, Header, WebSocket, WebSocketDisconnect
from fastapi.sse import EventSourceResponse, ServerSentEvent           # FastAPI 0.135 and later
from pydantic import BaseModel, PositiveInt, ValidationError

ALLOWED = {"https://auction.example"}
class Bid(BaseModel): amount: PositiveInt

class Hub:
    """The connections of THIS process. Redis connects the processes."""
    def __init__(self, client): self.redis, self.queues = client, {}
    @asynccontextmanager
    async def watch(self, auction: int):
        queue = asyncio.Queue(100)
        self.queues.setdefault(auction, set()).add(queue)
        try: yield queue
        finally: self.queues[auction].discard(queue)
    async def listen(self):                                            # one subscription per process
        async with self.redis.pubsub() as channel:
            await channel.psubscribe("auction:*")
            async for message in channel.listen():
                if message["type"] != "pmessage": continue
                bid = json.loads(message["data"])
                for queue in list(self.queues.get(bid["auction"], ())):
                    while queue.full(): queue.get_nowait()             # a price: the newest wins
                    queue.put_nowait(bid)

@asynccontextmanager
async def lifespan(app):
    app.state.hub = Hub(redis.from_url("redis://localhost"))
    listener = asyncio.create_task(app.state.hub.listen())
    yield
    listener.cancel()
app = FastAPI(lifespan=lifespan)

@app.get("/auction/{auction}/events", response_class=EventSourceResponse)   # viewers: SSE
async def events(auction: int, repo=Depends(get_repo), last_event_id: int = Header(0)):
    async with app.state.hub.watch(auction) as queue:                  # subscribe first …
        for bid in await repo.bids_since(auction, last_event_id):      # … then read what is stored
            last_event_id = bid["id"]
            yield ServerSentEvent(data=bid, event="bid", id=str(bid["id"]))
        while True:
            bid = await queue.get()
            if bid["id"] > last_event_id:                              # it may come twice
                yield ServerSentEvent(data=bid, event="bid", id=str(bid["id"]))

@app.websocket("/auction/{auction}")                                   # bidders: WebSocket
async def bidding(ws: WebSocket, auction: int, ticket: str, repo=Depends(get_repo)):
    user = await repo.use_ticket(ticket)                               # works once, for 30 seconds
    if ws.headers.get("origin") not in ALLOWED or user is None:
        return await ws.close(1008)
    await ws.accept()
    async with app.state.hub.watch(auction) as queue:
        async def write():
            while True: await ws.send_json(await queue.get())
        writer = asyncio.create_task(write())
        try:
            async for text in ws.iter_text():                          # ends when the browser leaves
                try: bid = await repo.place_bid(auction, user, Bid.model_validate_json(text).amount)
                except (ValidationError, repo.TooLow) as error:
                    await ws.send_json({"type": "refused", "why": type(error).__name__})
                else: await app.state.hub.redis.publish(f"auction:{auction}", json.dumps(bid))
        finally: writer.cancel()` }],
  quiz: [["Why is `for ws in clients: await ws.send_text(x)` a bad idea?",["Sets have no order","send_text works only once","One slow client makes all the following ones wait"],2,"Give each client a limited queue and a writing task of its own."],["Only the server sends, and the browser should reconnect by itself. What do you take?",["Server-Sent Events","A WebSocket","Polling every 100 ms"],0,"EventSource reconnects by itself and sends the last id along."],["What does Redis Pub/Sub do with a message while a server is restarting?",["It keeps it for a minute","This server never gets it","It sends it twice"],1,"Pub/Sub stores nothing. Use a stream or read the state again."]],
  cheat: ["Polling: seldom. SSE: server → browser, reconnects by itself. WebSocket: both directions, often.","Handshake: HTTP GET with `Upgrade`, answer 101. Then frames: whole messages, in order.","One reading and one writing task per connection. Sign off in `finally`.","One `Queue(maxsize=…)` per client, `put_nowait`. Full: the newest wins (price) or disconnect (chat).","Ping every 20 s finds dead connections. Codes: 1000 end, 1008 rules, 1011 error, 1012 restart.","SSE: `id:`, `event:`, `data:`, empty line. `Last-Event-ID`, `X-Accel-Buffering: no`, HTTP/2.","Several processes: Redis Pub/Sub (stores nothing) or Streams. Subscribe first, then read the state.","Check `Origin`, a one-time ticket, rights and size of each message."],
}),
/* == end websockets-python == */
/* == webhooks-python == */
'webhooks-python': lesson({
  min: 36,
  learn: ["Say what a webhook is and what belongs into its message","Sign a message with HMAC and verify it correctly","Stop messages that are replayed","Receive quickly, process later, and cope with doubles and a wrong order","Send reliably with an outbox, growing pauses and an end","Protect your own network when customers enter the address"],
  met: ["Input", "Operation", "Result"],
  boxes: [["ev","The event","bell","lot 7 is sold"],["send","The sender","server","auction house"],["sig","The signature","lock","who, what and when"],["recv","The receiver","inbox","shipping company"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Sold!", h: "How does the shipping company learn of it?", 
      p: ["A painting is sold, and the shipping company has to collect it. At the moment it asks every minute: “Are there new sales?” On most days there are ten. So 1,430 of 1,440 questions are in vain, and a sale is still up to a minute late. A WebSocket would be possible, but the two servers belong to different companies, one of them is always being restarted, and nobody wants to look after an open line for ten messages a day.",
          "A **webhook** turns the question around. The shipping company tells the auction house an address: `https://ship.example/hooks/auction`. When something happens, the auction house sends an ordinary HTTP POST there. Stripe, GitHub, Shopify and Slack work like this. It sounds like five lines of code, `httpx.post(url, json=event)`, and in the first week it is. Then questions come: who guarantees that the message is genuine? What if the receiver is down? What if it comes twice? This lesson looks at both sides."],
      c: ["key","Do not call us, we call you: an HTTP POST from server to server when something happens."], on: ["ev"], o: {"mem":{"l":"Sold!","c":["1,440 questions a day, 10 sales","POST to the address of the receiver","10 messages, each within a second"],"hl":[2]}},
      f: [["ev","mem","good","POST to the address of the receiver"]], note: "POST https://ship.example/hooks/auction   {\"type\": \"lot.sold\", …}", m: ["1,440 questions a day, 10 sales","POST to the address of the receiver","10 messages, each within a second"] },
    { tag: "CONCEPT", n: "The message", h: "What belongs into it?", 
      p: ["Every event gets an envelope that always looks the same: an **id** that is unique and stays the same when the message is sent again, a **type** such as `lot.sold`, the **time** at which it happened, and the `data`. By the id the receiver recognises doubles, by the type it decides what to do. Unknown types it should ignore politely with 2xx, for you will add new ones. Let the receiver choose which types it wants, or else it gets everything.",
          "How much stands in `data`? *Everything*: the whole sale, so the receiver needs no further question, but the content can be out of date when it arrives late, and it goes through foreign logs. *Only the hint*: type and number, and the receiver fetches the current state from your API; that is always fresh and secret, but costs a call. A good compromise is a small message with what most need, and no personal data that could be spared. Fields may be added, never renamed: it is a contract like any other."],
      c: ["key","id, type, time, data. The id stays the same at each attempt. Leave out what is secret."], on: ["ev"], o: {"mem":{"l":"The message","c":["the buyer’s address in the message","lands in the logs of every receiver","send lot_id, the rest comes by the API"],"hl":[2]}},
      f: [["ev","mem","good","lands in the logs of every receiver"]], note: "{\"id\": \"evt_81\", \"type\": \"lot.sold\", \"time\": \"…\", \"data\": {\"lot_id\": 7}}", m: ["the buyer’s address in the message","lands in the logs of every receiver","send lot_id, the rest comes by the API"] },
    { tag: "THEORY", n: "The signature", h: "How does the receiver know who is calling?", 
      p: ["The address of the receiver is on the open internet. Anybody can send “lot 7 is sold, deliver it to me”. So both sides share a **secret**, a random text that was exchanged once in the settings page. The sender calculates a check value over the message with it: `hmac.new(secret, message, sha256)`. It sends the value along in a header. The receiver calculates the same with its copy of the secret and compares. Whoever does not know the secret cannot produce the value, and a changed amount gives a completely different one.",
          "Why HMAC and not simply `sha256(secret + message)`? With this construction an attacker can append something and calculate a valid value without knowing the secret; HMAC prevents it. Compare with `hmac.compare_digest` and not with `==`, which stops at the first different character and so reveals by its duration how much was right. A signature proves origin and integrity, but it hides nothing: HTTPS does that. A secret in the address, `?key=…`, is no substitute, since addresses are logged."],
      c: ["key","HMAC over the message with a shared secret, compared by `compare_digest`. It proves who and what, and it hides nothing."], on: ["sig"], o: {"mem":{"l":"The signature","c":["amount changed from 900 to 9","the receiver calculates its own HMAC","the values differ: 401"],"hl":[2]}},
      f: [["sig","mem","good","the receiver calculates its own HMAC"]], note: "hmac.compare_digest(expected, received)", m: ["amount changed from 900 to 9","the receiver calculates its own HMAC","the values differ: 401"], hub: [["rest","webhooks"]] },
    { tag: "PROBLEM", n: "The raw body", h: "Why is a genuine signature wrong?", 
      p: ["The most frequent error with webhooks: everything is right, and still the check fails. The receiver wrote `data = await request.json()` and then calculated the HMAC over `json.dumps(data)`. But the text is not the same any more. The sender wrote `{\"amount\":900}` without a blank, `json.dumps` puts one after the colon. An `é` becomes `\\u00e9`, and `1.0` or a double key may change as well. For people it is the same, for a hash each byte counts.",
          "So the check always goes over the **bytes as they arrived**: `body = await request.body()`, check first, and only then `json.loads(body)`. In Flask it is `request.get_data()`, in Django `request.body`. A Pydantic model as a parameter in FastAPI is comfortable, but then the framework has read the body before you. The order protects you too: foreign bytes reach your parser only after you know who sent them. The sender does the same: it writes the text **once**, signs it, and sends exactly these bytes with `content=body`, not with `json=data`."],
      c: ["warn","Sign and check the bytes, never a dict that was written again. First check, then parse."], bad: ["recv"], o: {"mem":{"l":"The raw body","c":["{\"amount\":900} arrives","json.dumps(json.loads(body))","{\"amount\": 900}: one blank more, another HMAC"],"hl":[2]}},
      f: [["recv","mem","bad","json.dumps(json.loads(body))"]], note: "body = await request.body(); verify(body, headers); event = json.loads(body)", m: ["{\"amount\":900} arrives","json.dumps(json.loads(body))","{\"amount\": 900}: one blank more, another HMAC"] },
    { tag: "CONCEPT", n: "Replay", h: "What if somebody sends the genuine one again?", 
      p: ["A message with a valid signature may be recorded, for example in the log of a proxy. The attacker cannot change it, but **send it again**: “refund 900 euros”, ten times. So the time belongs into the signature. The sender adds a header with the current time in seconds and signs `id.timestamp.body` together. The receiver refuses everything that is older than five minutes, or five minutes in the future, because clocks go wrong. If the time stood outside the signature, the attacker would simply enter a new one.",
          "Within these five minutes a repetition is still possible, and it is caught by the id: whoever has already seen `evt_81` does nothing any more. So the two belong together. You need not invent the format. **Standard Webhooks** describes it: the headers `webhook-id`, `webhook-timestamp` and `webhook-signature`, the last one with `v1,` in front of the base64 value. There are libraries for many languages, in Python `standardwebhooks`. At each new attempt the sender signs again with the new time, while the id stays."],
      c: ["key","Sign `id.timestamp.body`. Refuse what is older than five minutes, and catch the rest by the id."], on: ["sig"], o: {"mem":{"l":"Replay","c":["a genuine message is recorded and sent an hour later","timestamp is 3,600 s old","refused, although the signature is right"],"hl":[2]}},
      f: [["sig","mem","good","timestamp is 3,600 s old"]], note: "signed = f\"{msg_id}.{timestamp}.\".encode() + body", m: ["a genuine message is recorded and sent an hour later","timestamp is 3,600 s old","refused, although the signature is right"] },
    { tag: "CONCEPT", n: "Receiving", h: "What does the receiver do in the first second?", 
      p: ["As little as possible. The sender waits only 5 to 15 seconds, then it counts the attempt as failed. If you create the delivery note, call the carrier and send a mail during the request, it takes 20 seconds, the sender gives up and sends **again**, and now you have two deliveries. So there are three steps: check the signature, store the event in a table, answer with 202. The work is done afterwards by a worker that reads the table, with its own repetitions.",
          "The answer code is a language of its own. 2xx: I have it, never send it again. 401: the signature is wrong. 5xx or no answer: try again later. So answer 2xx only **after** the event is safely stored; if the database is down, a 503 is the right answer, because then the sender keeps the message for you. Do not use `BackgroundTasks` for the work: if the process ends, the event is gone, and the sender believes that all is well."],
      c: ["key","Check, store, answer 2xx. Work later. And 2xx only when it is really stored."], on: ["recv"], o: {"mem":{"l":"Receiving","c":["processing takes 20 s, the sender waits 10 s","timeout, second attempt","two delivery notes for one painting"],"hl":[2]}},
      f: [["recv","mem","good","timeout, second attempt"]], note: "check → INSERT INTO inbox … → 202", m: ["processing takes 20 s, the sender waits 10 s","timeout, second attempt","two delivery notes for one painting"] },
    { tag: "PROBLEM", n: "Twice and mixed up", h: "What may you rely on?", 
      p: ["On very little. Webhooks are delivered **at least once**. If your answer 202 gets lost in the network, the sender must believe that it failed, and it sends again. Doubles are therefore no error of the sender but normal. Make the id the primary key of the table: `INSERT … ON CONFLICT DO NOTHING`, and if no row was added, answer 2xx and do nothing. Do not first ask with SELECT and then insert, because two attempts can arrive at the same time on two servers.",
          "The **order** is not guaranteed either. `lot.sold` fails and is repeated after five minutes, `lot.cancelled` gets through at once. Now the cancellation comes first, and then a sale that no longer exists. Whoever simply writes the last message into the database has a wrong state for ever. Three remedies: compare a version number or the time in the event and ignore older ones; or take the event only as a hint and fetch the current state by the API; or make each event harmless by itself, such as an entry in a list."],
      c: ["warn","At least once and in any order. The id as a key against doubles, a version against older messages."], bad: ["recv"], o: {"mem":{"l":"Twice and mixed up","c":["cancelled (version 3) comes before sold (version 2)","2 < 3","the old one is stored, but not applied"],"hl":[2]}},
      f: [["recv","mem","bad","2 < 3"]], note: "INSERT INTO inbox (id, …) VALUES (…) ON CONFLICT (id) DO NOTHING", m: ["cancelled (version 3) comes before sold (version 2)","2 < 3","the old one is stored, but not applied"] },
    { tag: "SOLUTION", n: "The outbox", h: "How does no event get lost at the sender?", 
      p: ["Now the other side. The auction house writes the sale into the database and then calls `httpx.post`. Between the two lines the process can crash: sold, but nobody learns of it. The other way round is worse, for then the shipping company comes for a painting whose sale was rolled back. A database transaction and an HTTP call cannot be combined. So write **both into the database**, in one transaction: the sale and a row in the table `outbox`. Either both are there or none.",
          "A worker reads the outbox, sends, and marks what was accepted. If several receivers want an event, it creates one *delivery* for each, with its own state: the broken server of one customer must not hold up the others. And it must never send within the web request of the buyer. If the worker dies after sending and before marking, the event goes out again. That is why receivers have to cope with doubles; “exactly once” does not exist between two companies."],
      c: ["key","The event is stored in the same transaction as the change. A worker sends it, one delivery per receiver."], on: ["send"], o: {"mem":{"l":"The outbox","c":["crash after COMMIT, before the POST","the row is in the outbox","the worker sends it after the restart"],"hl":[2]}},
      f: [["send","mem","good","the row is in the outbox"]], note: "BEGIN; UPDATE lot …; INSERT INTO outbox …; COMMIT;", m: ["crash after COMMIT, before the POST","the row is in the outbox","the worker sends it after the restart"] },
    { tag: "CONCEPT", n: "Trying again", h: "How long do you keep trying?", 
      p: ["If the receiver is down, you try again with growing pauses: after 5 seconds, 5 minutes, 30 minutes, 2 hours, 5 hours, and so on, over two or three days. So it survives a weekend. Add some randomness, or else all the waiting messages hit a server that has just come back. Repeat after timeouts, connection errors, 5xx and 429, and most senders repeat after any answer other than 2xx, since a 404 is often only a broken deployment. By custom, 410 Gone means: never again.",
          "Set a short time limit, 10 seconds, and do not follow redirects. Read only the first kilobytes of the answer, for you do not know how much comes. After the last attempt the delivery goes into the state *failed*, where people can see it and **send it again** by a button. If an address has not answered for days, switch it off and write a mail to the customer, otherwise dead addresses take up your workers. And limit the parallel calls per receiver: a slow one must not occupy everything."],
      c: ["key","Growing pauses with jitter for days, then “failed” with a button. Switch off dead addresses and tell the customer."], on: ["send"], o: {"mem":{"l":"Trying again","c":["receiver is down from Friday to Saturday","attempts after 5 s, 5 min, 30 min, 2 h, 5 h, 10 h …","delivered on Saturday, nothing lost"],"hl":[2]}},
      f: [["send","mem","good","attempts after 5 s, 5 min, 30 min, 2 h, 5 h, 10 h …"]], note: "PAUSES = [5, 300, 1800, 7200, 18000, 36000, 50400, 72000, 86400]", m: ["receiver is down from Friday to Saturday","attempts after 5 s, 5 min, 30 min, 2 h, 5 h, 10 h …","delivered on Saturday, nothing lost"] },
    { tag: "CONCEPT", n: "A new secret", h: "How do you change it without a gap?", 
      p: ["One day the secret stands in a public repository and has to be replaced. If the sender switches at 12:00 and the receiver at 12:05, all the messages in between fail. So for a while **both** are valid. The sender signs each message with the old and the new secret and writes both values into the header, separated by a blank: `v1,abc… v1,def…`. The receiver accepts if **one** of them fits with one of its secrets. Then it enters the new one, in peace, and after a day the sender leaves the old one out.",
          "Generate secrets by `secrets.token_bytes(32)`, one for **each receiver**, never one for all: with a common one each customer could send messages to the others in your name. The `v1` in front of it is the version of the method. It allows a new one later without breaking old receivers. If the receivers are many and foreign, public keys are better: with Ed25519, `v1a` in the standard, only the sender can sign, and nothing secret lies with the receiver."],
      c: ["key","For a time sign with both and accept both. One secret per receiver, made by `secrets`."], on: ["sig"], o: {"mem":{"l":"A new secret","c":["webhook-signature: v1,old v1,new","the receiver has only the new one","one fits: accepted"],"hl":[2]}},
      f: [["sig","mem","good","the receiver has only the new one"]], note: "any(compare_digest(mine, theirs) for theirs in received for mine in expected)", m: ["webhook-signature: v1,old v1,new","the receiver has only the new one","one fits: accepted"] },
    { tag: "PROBLEM", n: "Foreign addresses", h: "What if the address points inwards?", 
      p: ["The address comes from the customer. An attacker enters `http://169.254.169.254/latest/meta-data/`, and your server, which stands inside your network, politely calls the metadata service of the cloud. Or `http://localhost:9200`, your search index without a password. If you show the answer in the log of deliveries, you even hand out the content. This is called **SSRF**, server-side request forgery, and webhooks are an invitation to it.",
          "So allow only `https`, resolve the name, and refuse every address that is not public: `ipaddress.ip_address(ip).is_global`. Checking when it is *entered* is not enough, since a DNS name can point somewhere else tomorrow, or between your check and the call. So connect to exactly the address that you have checked. Do not follow redirects, for they lead around the check. The safest way is outside your code: the workers run in a network of their own or go through a proxy such as *Smokescreen*, which can only reach the internet."],
      c: ["warn","An address from outside must never lead into your network. Check the IP address when sending, no redirects, a network of its own."], bad: ["send"], o: {"mem":{"l":"Foreign addresses","c":["https://hook.evil.example","DNS answers 10.0.0.5","not public: the call is not made"],"hl":[2]}},
      f: [["send","mem","bad","DNS answers 10.0.0.5"]], note: "ipaddress.ip_address(\"169.254.169.254\").is_global   # False", m: ["https://hook.evil.example","DNS answers 10.0.0.5","not public: the call is not made"] },
    { tag: "TRADE-OFF", n: "Is it enough?", h: "What do you do besides webhooks?", 
      p: ["Webhooks are quick, but they are no accounting. If your server was wrong for a week, or you answered 200 without storing, the events are gone. So serious receivers do a **reconciliation** too: once a night they ask the API for all the sales of the last two days and compare. The webhook brings speed, the comparison completeness. A sender helps with an address `/events?after=evt_81`, from which all events can be fetched in order. Whoever offers that needs far fewer attempts.",
          "If both programs belong to you, a message broker is mostly better: Kafka or RabbitMQ repeat, sort and keep, without signatures and public addresses. For development a tunnel such as ngrok or `stripe listen` leads the messages to your laptop. Keep a few real messages as files, body and headers, and send them in tests to your own receiver, with a fixed clock: valid, changed, too old, twice, in the wrong order. These five tests cover almost everything that goes wrong in operation. As a sender you can also buy it, for example from Svix or Hookdeck."],
      c: ["key","Webhooks for speed, a nightly comparison for completeness. Within your own house a broker."], on: ["recv"], o: {"mem":{"l":"Is it enough?","c":["receiver answered 200 for a week but stored nothing","GET /sales?since=… at night","the gap is found and filled"],"hl":[2]}},
      f: [["recv","mem","good","GET /sales?since=… at night"]], note: "tests: valid · changed · too old · twice · wrong order", m: ["receiver answered 200 for a week but stored nothing","GET /sales?since=… at night","the gap is found and filled"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["As a receiver: check the signature over the raw bytes, check the time, store the event under its id, answer 2xx at once, and work later. Expect doubles and a wrong order. As a sender: put the event into the outbox together with the change, sign each attempt anew, repeat for days with growing pauses, and give people a way to see and resend what failed. One secret per receiver, changeable without a gap. And never let a foreign address lead into your own network.",
          "The painting is sold on Friday evening while the shipping company is moving its servers. The auction house tries six times. On Saturday the seventh attempt gets through, the inbox stores the event, and an hour later a double arrives and changes nothing. The van comes on Monday. The shipping company would now also like to *ask* the auction house, from Python, without reading 40 pages about signatures and pages. It would like a library: `client.sales.list()`. How you build one is the last lesson of this module."],
      c: ["key","Raw bytes, time, id, store, 2xx. Outbox, pauses, resend. And a comparison at night."], on: ["sig"], o: {"mem":{"l":"The rules","c":["receiver down for 17 hours","seventh attempt, then a double","one delivery note, one painting"],"hl":[2]}},
      f: [["sig","mem","good","seventh attempt, then a double"]], note: "verify → store → 202 → work", m: ["receiver down for 17 hours","seventh attempt, then a double","one delivery note, one painting"] },
  ],
  code: { title: 'PYTHON', name: "signing.py", src: `import base64, hashlib, hmac, json

class Invalid(Exception): pass

def sign(secret, msg_id, timestamp, body):
    """The format of Standard Webhooks: id, time and raw body, joined by dots."""
    key = base64.b64decode(secret.removeprefix("whsec_"))
    mac = hmac.new(key, f"{msg_id}.{timestamp}.".encode() + body, hashlib.sha256)
    return "v1," + base64.b64encode(mac.digest()).decode()

def headers_for(secrets, msg_id, now, body):
    return {"webhook-id": msg_id, "webhook-timestamp": str(now),
            "webhook-signature": " ".join(sign(s, msg_id, now, body) for s in secrets)}

def verify(secrets, headers, body, now, tolerance=300):
    try: msg_id, timestamp = headers["webhook-id"], int(headers["webhook-timestamp"])
    except (KeyError, ValueError): raise Invalid("headers missing") from None
    if abs(now - timestamp) > tolerance: raise Invalid("too old or from the future")
    received = headers.get("webhook-signature", "").split()
    if not any(hmac.compare_digest(sign(s, msg_id, timestamp, body), r) for s in secrets for r in received):
        raise Invalid("signature does not fit")
    return json.loads(body)                                       # only now, after the check

OLD, NEW = ("whsec_" + base64.b64encode(text * 4).decode() for text in (b"painting", b"new-key!"))
NOW = 1_800_000_000
event = {"id": "evt_81", "type": "lot.sold", "data": {"lot_id": 7, "amount": 900, "artist": "Édouard"}}
body = json.dumps(event, separators=(",", ":"), ensure_ascii=False).encode()       # written ONCE, sent like this
headers = headers_for([OLD], "evt_81", NOW, body)
print(headers["webhook-signature"])

def attempt(name, secrets=(OLD,), headers=headers, body=body, now=NOW):
    try: print(f"{name:24} accepted: {verify(secrets, headers, body, now)['data']['amount']}")
    except Invalid as why: print(f"{name:24} refused: {why}")

attempt("genuine")
attempt("amount changed", body=body.replace(b"900", b"9"))
attempt("parsed, written again", body=json.dumps(json.loads(body)).encode())
attempt("replayed after an hour", now=NOW + 3600)
attempt("with a new time", headers=headers | {"webhook-timestamp": str(NOW + 3600)}, now=NOW + 3600)
attempt("receiver has the new key", secrets=[NEW])
attempt("sender signs with both", secrets=[NEW], headers=headers_for([OLD, NEW], "evt_81", NOW, body))`, out: `v1,qYXZNgE4BjeiYPBkgs0XnuP1vhFZa9SxphQwD2E1++Q=
genuine                  accepted: 900
amount changed           refused: signature does not fit
parsed, written again    refused: signature does not fit
replayed after an hour   refused: too old or from the future
with a new time          refused: signature does not fit
receiver has the new key refused: signature does not fit
sender signs with both   accepted: 900
` },
  codes: [{ title: 'PYTHON', name: "inbox.py", src: `import sqlite3

db = sqlite3.connect(":memory:")
db.executescript("""
    CREATE TABLE inbox (id TEXT PRIMARY KEY, lot INTEGER, type TEXT, version INTEGER, done INTEGER DEFAULT 0);
    CREATE TABLE lot (id INTEGER PRIMARY KEY, state TEXT, version INTEGER);
    CREATE TABLE delivery_note (lot INTEGER);
""")

def receive(event, database_up=True):
    """Runs within the request: store, answer, nothing else."""
    if not database_up: return 503                                # the sender keeps it and comes again
    with db:
        added = db.execute("INSERT INTO inbox (id, lot, type, version) VALUES (?, ?, ?, ?) ON CONFLICT (id) DO NOTHING",
                           (event["id"], event["lot"], event["type"], event["version"])).rowcount
    return 202 if added else 200                                  # a double is not an error

def work():
    """A worker, some time later. One transaction per event."""
    for id, lot, kind, version in db.execute("SELECT id, lot, type, version FROM inbox WHERE done = 0 ORDER BY rowid").fetchall():
        with db:
            changed = db.execute("""INSERT INTO lot VALUES (?, ?, ?) ON CONFLICT (id) DO UPDATE
                SET state = excluded.state, version = excluded.version WHERE excluded.version > lot.version""",
                (lot, kind.removeprefix("lot."), version)).rowcount
            if changed and kind == "lot.sold": db.execute("INSERT INTO delivery_note VALUES (?)", (lot,))
            db.execute("UPDATE inbox SET done = 1 WHERE id = ?", (id,))
        print(f"   {id} {kind:13} version {version}: {'applied' if changed else 'older than what we know, ignored'}")

sold7 = {"id": "evt_81", "lot": 7, "type": "lot.sold", "version": 2}
print("database down:", receive(sold7, database_up=False))
print("second attempt:", receive(sold7), " double:", receive(sold7))
work()
print("lot 8: the cancellation overtakes the sale")
print(receive({"id": "evt_90", "lot": 8, "type": "lot.cancelled", "version": 3}), receive({"id": "evt_89", "lot": 8, "type": "lot.sold", "version": 2}))
work()
print("lots:", db.execute("SELECT * FROM lot ORDER BY id").fetchall())
print("delivery notes for lots:", [lot for lot, in db.execute("SELECT lot FROM delivery_note")])`, out: `database down: 503
second attempt: 202  double: 200
   evt_81 lot.sold      version 2: applied
lot 8: the cancellation overtakes the sale
202 202
   evt_90 lot.cancelled version 3: applied
   evt_89 lot.sold      version 2: older than what we know, ignored
lots: [(7, 'sold', 2), (8, 'cancelled', 3)]
delivery notes for lots: [7]
` }, { title: 'PYTHON', name: "delivery.py", src: `import heapq, random

PAUSES = [5, 300, 1800, 7200, 18000, 36000, 50400, 72000, 86400]           # seconds: from 5 s up to a day
H = 3600

class Sender:
    """Simulated time. One delivery for each receiver, so a broken one holds up nobody."""
    def __init__(self, receivers, seed=1):
        self.receivers, self.rng, self.plan, self.log = receivers, random.Random(seed), [], []
        self.failures, self.off = dict.fromkeys(receivers, 0), set()

    def emit(self, event, now):
        for name in self.receivers: heapq.heappush(self.plan, (now, name, event, 0))

    def run(self):
        while self.plan:
            now, name, event, attempt = heapq.heappop(self.plan)
            if name in self.off: continue
            status = self.receivers[name](now)
            if 200 <= status < 300:
                self.log.append((name, event, "delivered", attempt + 1, now))
            elif status == 410 or attempt == len(PAUSES):                  # “Gone”, or no patience left
                self.off.add(name)
                self.log.append((name, event, "switched off" if status == 410 else "failed", attempt + 1, now))
            else:
                pause = PAUSES[attempt] * self.rng.uniform(1, 1.1)           # jitter
                heapq.heappush(self.plan, (now + pause, name, event, attempt + 1))

sender = Sender({
    "good": lambda now: 202,
    "moving house": lambda now: 503 if now < 16 * H else 202,
    "customer left": lambda now: 410,
    "dead": lambda now: 0,                                                   # no answer at all
})
sender.emit("evt_81", 0)
sender.run()
for name, event, state, attempts, when in sender.log:
    print(f"{name:14} {event} {state:13} attempts {attempts:2}, after {when / H:6.1f} h")`, out: `customer left  evt_81 switched off  attempts  1, after    0.0 h
good           evt_81 delivered     attempts  1, after    0.0 h
moving house   evt_81 delivered     attempts  7, after   18.2 h
dead           evt_81 failed        attempts 10, after   78.8 h
` }, { title: 'PYTHON', name: "both_sides.py", norun: true, src: `# ---- the receiver: FastAPI ----
from fastapi import FastAPI, HTTPException, Request, Response
from standardwebhooks.webhooks import Webhook, WebhookVerificationError

app = FastAPI()
webhook = Webhook(settings.webhook_secret)                            # "whsec_…", from the environment

@app.post("/hooks/auction")
async def receive(request: Request) -> Response:
    body = await request.body()                                       # the raw bytes, no Pydantic parameter
    if len(body) > 100_000: raise HTTPException(413)
    try: event = webhook.verify(body, dict(request.headers))          # signature and time, then json.loads
    except WebhookVerificationError: raise HTTPException(401) from None
    async with pool.connection() as db:                               # database down → 500 → the sender comes again
        await db.execute("INSERT INTO inbox (id, type, body) VALUES (%s, %s, %s) ON CONFLICT (id) DO NOTHING",
                         (request.headers["webhook-id"], event["type"], body))
    return Response(status_code=202)                                  # a worker does the rest

# ---- the sender: the sale and the event in ONE transaction ----
async def sell(db, lot_id, buyer_id, amount):
    async with db.transaction():
        await db.execute("UPDATE lot SET state = 'sold', buyer_id = %s WHERE id = %s", (buyer_id, lot_id))
        await db.execute("INSERT INTO outbox (id, type, body) VALUES (%s, 'lot.sold', %s)",
                         (new_event_id(), json.dumps({"lot_id": lot_id, "amount": amount})))

# ---- the worker of the sender ----
import ipaddress, socket
http = httpx.AsyncClient(timeout=10, follow_redirects=False)

async def public_address(host):                                       # against SSRF, at each attempt
    found = await asyncio.get_running_loop().getaddrinfo(host, 443, type=socket.SOCK_STREAM)
    addresses = {info[4][0] for info in found}
    if not all(ipaddress.ip_address(a).is_global for a in addresses): raise Forbidden(host)
    return addresses.pop()                                            # connect to exactly this one, or use a proxy

async def deliver(delivery):
    now = datetime.now(UTC)
    body = delivery.body                                              # bytes, written once
    signature = Webhook(delivery.secret).sign(delivery.event_id, now, body.decode())
    answer = await http.post(delivery.url, content=body, headers={    # content=, not json=
        "content-type": "application/json", "webhook-id": delivery.event_id,
        "webhook-timestamp": str(int(now.timestamp())), "webhook-signature": signature})
    return answer.is_success` }],
  quiz: [["Over what do you calculate the signature as a receiver?",["Over json.dumps(await request.json())","Over the raw bytes of the body, together with id and time","Over the address"],1,"Parsing and writing again changes blanks and escapes, and so the HMAC."],["When do you answer 2xx?",["As soon as the signature is right","When all the work is done","As soon as the event is safely stored"],2,"Then the sender may forget it. The work follows later."],["The same event comes twice. What is wrong?",["Nothing, that is normal: at least once","The sender has a bug","The signature is broken"],0,"An answer can get lost. The id as primary key makes the double harmless."]],
  cheat: ["Envelope: `id` (same at each attempt), `type`, `time`, `data`. No secrets, additions only.","Signature: `v1,` + base64(HMAC-SHA256(secret, `id.timestamp.body`)), compared by `hmac.compare_digest`.","Check the raw bytes: `await request.body()`. First check, then `json.loads`.","Older than 5 minutes: refuse. The rest of the doubles: id as primary key, `ON CONFLICT DO NOTHING`.","Receiver: check → store → 202 → work later. Database down: 503.","Order is not guaranteed: compare versions, or fetch the current state.","Sender: outbox in the same transaction, pauses from 5 s to a day, then “failed” + resend button.","Address of the customer: only https and public IPs, no redirects, a network of its own (SSRF)."],
}),
/* == end webhooks-python == */
/* == grpc-python == */
'grpc-python': lesson({
  min: 36,
  learn: ["Write a contract in a .proto file and change it without breaking anybody","Read the bytes that protobuf sends, and explain why they are small","Choose between the four kinds of calls","Write a server with grpc.aio and know when threads are better","Give every call a deadline and pass the rest of the time on","Put logging, login and metrics into interceptors"],
  met: ["Input", "Operation", "Result"],
  boxes: [["proto","The contract","doc","stock.proto"],["stub","Client and stub","plug","in the shop"],["wire","HTTP/2","net","one connection, many calls"],["srv","The server","server","in the warehouse"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "A renamed field", h: "Why did all products vanish?", 
      p: ["The shop asks the warehouse service for the stock of a product, 2,000 times a second, as JSON over HTTP. On Tuesday somebody in the warehouse team renames `count` to `quantity`. Their tests are green. The shop reads `data.get(\"count\", 0)`, gets a zero, and shows “sold out” for every product. No error, no alarm, only a quiet afternoon. The contract between the two programs stood nowhere, except in a wiki page from two years ago.",
          "**gRPC** begins with this contract. A small file names every method, every message and every field with its type, and from this file a tool writes the Python code for both sides. On top of it you get a compact binary format, one long-lived connection for many calls, streams in both directions, and deadlines. It was made for calls between services, where both ends are yours. This lesson builds the stock service with it, and shows where the traps are for Python."],
      c: ["warn","JSON without a checked contract breaks silently. gRPC puts the contract first and generates the code from it."], bad: ["wire"], o: {"mem":{"l":"A renamed field","c":["count is renamed to quantity","the shop reads .get(\"count\", 0)","“sold out” everywhere, no error"],"hl":[2]}},
      f: [["wire","mem","bad","the shop reads .get(\"count\", 0)"]], note: "data.get(\"count\", 0)   # 0 for every product", m: ["count is renamed to quantity","the shop reads .get(\"count\", 0)","“sold out” everywhere, no error"] },
    { tag: "CONCEPT", n: "The contract", h: "What stands in a .proto file?", 
      p: ["A `service` contains methods, each with exactly one request message and one answer message. A `message` contains fields, and every field has a type, a name and a **number**: `int32 count = 2;`. The number is what travels, the name does not. So renaming a field on Tuesday would have harmed nobody, while a changed number breaks everything. Numbers from 1 to 15 need one byte together with the type, so give them to the fields that are always there.",
          "In proto3 a field that was not sent has the default value of its type: 0, an empty text, `False`. The receiver cannot tell “zero pieces” from “not said”. If the difference matters, write `optional int32 count = 2;`, and then `answer.HasField(\"count\")` gives the answer. Lists are `repeated`, dictionaries `map<string, int32>`, points in time come from Google’s ready-made `Timestamp`. An `enum` must begin with a value 0, and by custom that one means “unspecified”."],
      c: ["key","The number of a field is its identity, the name is only for people. Use `optional` if “not sent” means something."], on: ["proto"], o: {"mem":{"l":"The contract","c":["int32 count = 2;","the name is changed, the number stays","old and new programs still understand each other"],"hl":[2]}},
      f: [["proto","mem","good","the name is changed, the number stays"]], note: "rpc GetStock(StockRequest) returns (Stock);", m: ["int32 count = 2;","the name is changed, the number stays","old and new programs still understand each other"],
      table: [["proto","in Python"],["int32, int64","int"],["double","float"],["string, bytes","str, bytes"],["repeated X","a list-like container"],["map<string, int32>","a dict-like container"]] },
    { tag: "THEORY", n: "On the wire", h: "Why are the messages so small?", 
      p: ["Protobuf writes no names and no quotes. Each field is a **tag** followed by the value. The tag is the field number, shifted by three bits, plus a wire type that says how to find the end: 0 for a number, 2 for “a length follows”. Whole numbers are *varints*: seven bits per byte, and the eighth says whether another byte follows. So 3 needs one byte and 300 needs two: `ac 02`. Fields with a default value are not written at all.",
          "This has consequences. Somebody who has no `.proto` file sees only numbers and bytes, so you cannot simply read the traffic. A receiver that does not know field 9 can still skip it, for the wire type tells how long it is; this is what makes changes possible. And a negative `int32` takes ten bytes, because it is stretched to 64 bits; use `sint32` if negative values are common. The size and speed are pleasant, but rarely the reason to choose gRPC."],
      c: ["key","Tag, value, tag, value. No names, defaults left out, unknown fields can be skipped."], on: ["wire"], o: {"mem":{"l":"On the wire","c":["count = 300 in field 2","tag, then varint","three bytes: 10, then ac 02"],"hl":[2]}},
      f: [["wire","mem","good","tag, then varint"]], note: "tag = number << 3 | wire_type", m: ["count = 300 in field 2","tag, then varint","three bytes: 10, then ac 02"], hub: [["java","ids-and-protobuf"]] },
    { tag: "CONCEPT", n: "Generated code", h: "Where do the Python classes come from?", 
      p: ["The package `grpcio-tools` contains the compiler. One command turns `stock.proto` into three files: `stock_pb2.py` with the messages, `stock_pb2.pyi` with the types for your editor and mypy, and `stock_pb2_grpc.py` with the **stub** for the client and a base class, the *servicer*, for the server. You never edit them. The stub looks like an object with ordinary methods; behind each of them a request goes over the network. Do not forget that: a call can fail or hang.",
          "Put the generated files in one package that both sides install, or generate them in the build of each side from the same `.proto` file. Do not copy them by hand. Two typical stumbling blocks: the generated file imports `stock_pb2` as a top-level module, so it breaks when it lies in a package, unless the path in `-I` is chosen to match the package. And the runtime `protobuf` must not be older than the version that generated the code."],
      c: ["key","Generate, never edit. One source for the `.proto` file, and a runtime at least as new as the generator."], on: ["proto"], o: {"mem":{"l":"Generated code","c":["stock.proto","python -m grpc_tools.protoc …","messages, type hints, stub and servicer"],"hl":[2]}},
      f: [["proto","mem","good","python -m grpc_tools.protoc …"]], note: "python -m grpc_tools.protoc -I. --python_out=. --pyi_out=. --grpc_python_out=. stock.proto", m: ["stock.proto","python -m grpc_tools.protoc …","messages, type hints, stub and servicer"] },
    { tag: "CONCEPT", n: "Four kinds of calls", h: "Who sends how much?", 
      p: ["The word `stream` in the contract decides. **Unary**: one question, one answer, `await stub.GetStock(request)`. **Server streaming**: one question, many answers; you write `async for change in stub.WatchStock(request)`, and the server writes `yield`. **Client streaming**: many questions, one answer at the end, for example an upload of 50,000 stock counts. **Bidirectional**: both sides send when they like, for example a scanner in the warehouse that reports and gets instructions back.",
          "Take unary as long as it is good enough; it can be repeated, cached, balanced and tested easily. A stream is a bond to **one** server: after a deployment it breaks, and your client has to begin it again and must know from where. Streams have a brake built in: if the reader is slow, HTTP/2 stops the sender at some point, and `yield` in the server waits. A list with 200 entries needs no stream, a `repeated` field is enough. One with 2 million does."],
      c: ["key","Unary by default. A stream for endless or very large things, and with a plan for its end."], on: ["wire"], o: {"mem":{"l":"Four kinds of calls","c":["rpc WatchStock(…) returns (stream Change)","async for change in stub.WatchStock(…)","one question, answers for hours"],"hl":[2]}},
      f: [["wire","mem","good","async for change in stub.WatchStock(…)"]], note: "rpc WatchStock(StockRequest) returns (stream Change);", m: ["rpc WatchStock(…) returns (stream Change)","async for change in stub.WatchStock(…)","one question, answers for hours"] },
    { tag: "CONCEPT", n: "The server", h: "asyncio or threads?", 
      p: ["There are two servers. `grpc.server(ThreadPoolExecutor(max_workers=10))` runs each call in a thread; ten calls that wait for the database, and the eleventh waits outside. A stream occupies its thread for as long as it lasts, so ten watchers are enough to block everything. `grpc.aio.server()` runs the methods as coroutines: thousands of open streams are no problem, but one blocking call such as `requests.get` or `time.sleep` stops them all. Choose by the libraries that you use inside.",
          "Both run in **one** process and so on one core, as with every Python server. For more cores start several processes, each with its own server; on Linux they can share the port by `SO_REUSEPORT`, or you start several pods. Stop politely: `await server.stop(grace=10)` takes no new calls and gives the running ones ten seconds. And never create a channel or a server **before** a `fork`: gunicorn with `--preload` and gRPC is a well-known way to a process that hangs."],
      c: ["key","aio for many streams and async libraries, threads for blocking ones. One process is one core. Never fork afterwards."], on: ["srv"], o: {"mem":{"l":"The server","c":["10 threads, 10 open streams","an ordinary GetStock comes","it waits until a stream ends"],"hl":[2]}},
      f: [["srv","mem","good","an ordinary GetStock comes"]], note: "server = grpc.aio.server(); await server.stop(grace=10)", m: ["10 threads, 10 open streams","an ordinary GetStock comes","it waits until a stream ends"] },
    { tag: "CONCEPT", n: "The channel", h: "One connection or many?", 
      p: ["The client opens a **channel** and creates stubs on it. A channel is expensive to set up, with TCP, TLS and HTTP/2, and cheap to use: many calls run in it at the same time. So create one at the start of the program and keep it. A new channel for each request is the most common mistake, and it makes gRPC slower than plain HTTP. If the connection is cut, the channel sets it up again by itself, with growing pauses.",
          "The long life has a downside. A normal load balancer distributes **connections**, and there is only one. You start five new servers, and all the calls still go to the old one. There are three ways out: a proxy that understands HTTP/2 and distributes single calls, such as Envoy; balancing in the client with `dns:///stock:50051` and the policy `round_robin`; or a server that closes connections after some minutes, `grpc.max_connection_age_ms`, so that clients spread anew. In Kubernetes a plain Service has just this problem."],
      c: ["key","One channel for the whole life of the program. Balance calls, not connections."], on: ["stub"], o: {"mem":{"l":"The channel","c":["5 servers behind a TCP balancer","the client has one channel","server 1 does everything, 4 are idle"],"hl":[2]}},
      f: [["stub","mem","good","the client has one channel"]], note: "grpc.aio.insecure_channel(\"dns:///stock:50051\", options=[(\"grpc.lb_policy_name\", \"round_robin\")])", m: ["5 servers behind a TCP balancer","the client has one channel","server 1 does everything, 4 are idle"] },
    { tag: "CONCEPT", n: "Deadlines", h: "How long may a call take?", 
      p: ["By default there is **no** limit: a call to a server that hangs waits for ever. So every call gets `timeout=0.5`. gRPC makes a deadline out of it and sends the remaining time along in the header `grpc-timeout`. Both sides know it now. When it is over, the client gets `DEADLINE_EXCEEDED`, and with `grpc.aio` the coroutine on the server is **cancelled**, so it does not go on working for nobody. In the thread server a method runs to its end, unless it asks `context.is_active()` in between.",
          "If the server calls a third service, the rest of the time has to go along. In Go and Java that happens through the context, in Python you do it by hand: `timeout=context.time_remaining()`, a little less for your own work. Without it, the third one calculates for two minutes for a question that has long been given up. And remember that `DEADLINE_EXCEEDED` does not tell whether the work was done. A booking may have succeeded just after the client stopped waiting."],
      c: ["key","Always give `timeout`. Pass on `context.time_remaining()`, because Python does not do it for you."], on: ["wire"], o: {"mem":{"l":"Deadlines","c":["shop gives 0.5 s, stock used 0.2 s","timeout=context.time_remaining()","the third service gets 0.3 s"],"hl":[2]}},
      f: [["wire","mem","good","timeout=context.time_remaining()"]], note: "await stub.GetStock(request, timeout=0.5)", m: ["shop gives 0.5 s, stock used 0.2 s","timeout=context.time_remaining()","the third service gets 0.3 s"] },
    { tag: "CONCEPT", n: "Errors", h: "What does the client see when it fails?", 
      p: ["gRPC has its own 17 **status codes** instead of those of HTTP. The server ends a call with `await context.abort(grpc.StatusCode.NOT_FOUND, \"no product 7\")`; this raises, so nothing after it runs. The client catches `grpc.aio.AioRpcError`, or `grpc.RpcError` for both kinds, and asks `error.code()` and `error.details()`. If your method raises some other exception, the client gets `UNKNOWN`, with the text of the exception. That tells strangers about your insides, so catch it in an interceptor.",
          "Which one may be repeated? `UNAVAILABLE` means that the server was probably not reached, so yes, with a pause. `INVALID_ARGUMENT` and `NOT_FOUND` stay the same. With `DEADLINE_EXCEEDED` only if the method is idempotent. You need not write the loop: a *service config* on the channel, a piece of JSON with a `retryPolicy`, names the methods, the attempts, the pauses and the codes. Details beyond a text, such as which field was wrong, travel as `google.rpc.Status` with the package `grpcio-status`."],
      c: ["key","`abort` with a fitting code, never a bare exception. Retry `UNAVAILABLE`, by configuration instead of a loop."], on: ["srv"], o: {"mem":{"l":"Errors","c":["the method raises KeyError","the client gets UNKNOWN","say NOT_FOUND with abort instead"],"hl":[2]}},
      f: [["srv","mem","good","the client gets UNKNOWN"]], note: "await context.abort(grpc.StatusCode.NOT_FOUND, \"no product 7\")", m: ["the method raises KeyError","the client gets UNKNOWN","say NOT_FOUND with abort instead"],
      table: [["gRPC","about like HTTP"],["INVALID_ARGUMENT","400"],["UNAUTHENTICATED, PERMISSION_DENIED","401, 403"],["NOT_FOUND, ALREADY_EXISTS","404, 409"],["RESOURCE_EXHAUSTED","429"],["UNAVAILABLE, DEADLINE_EXCEEDED","503, 504"]] },
    { tag: "CONCEPT", n: "Interceptors", h: "Where do login, log and metrics go?", 
      p: ["What every method needs does not belong into every method. A server **interceptor** gets the call before the method does: it can refuse it, measure it, or wrap the handler. It is the middleware of gRPC. Its method `intercept_service(continuation, handler_call_details)` sees the name of the method and the **metadata**, which are the headers of gRPC: pairs of a lowercase key and a text. There stand the token, the trace id and the language of the user. Things that belong to the business are fields of the message.",
          "On the client there are interceptors as well: they add the token, a default deadline if somebody forgot it, or a trace. One trap in Python: `intercept_service` runs when the method is **looked up**, not when it runs. To measure the duration or to catch exceptions you must return a new handler that calls the old one. So first look for a ready one; OpenTelemetry and Prometheus have interceptors for gRPC. Order matters here too: the first in the list is the outermost."],
      c: ["key","Interceptors are middleware. Metadata for the technical things, message fields for the business."], on: ["srv"], o: {"mem":{"l":"Interceptors","c":["metadata has no token","the interceptor stops the call","UNAUTHENTICATED, the method never runs"],"hl":[2]}},
      f: [["srv","mem","good","the interceptor stops the call"]], note: "grpc.aio.server(interceptors=[Errors(), Auth(), Metrics()])", m: ["metadata has no token","the interceptor stops the call","UNAUTHENTICATED, the method never runs"] },
    { tag: "PROBLEM", n: "Changing the contract", h: "What breaks old clients?", 
      p: ["You can never update all programs at the same instant. For minutes or months old clients speak with new servers and the other way round. **Safe** is: a new field with a new number, a new method, a new name for a field (although JSON output and Python code notice it). The old side skips what it does not know, and the new side sees the default value when the field is missing. So your code must cope with a zero in every new field.",
          "**Dangerous** is: using a number again, changing a type, changing a number. Then old bytes are read with a new meaning. If `price` had number 3 and `weight` gets 3 now, an old client sends 1999 cents and you see a package of two tons. No error appears. So when you delete a field, write `reserved 3;` and the compiler prevents it for ever. The tool **buf** compares two versions and fails the build when something breaks. For a truly different contract make a new package: `warehouse.v2`."],
      c: ["warn","Never give an old number a new meaning. Delete a field, reserve its number, and let `buf breaking` check it."], bad: ["proto"], o: {"mem":{"l":"Changing the contract","c":["field 3 was price, now it is weight","an old client sends 1999","the server believes in 1,999 kilograms"],"hl":[2]}},
      f: [["proto","mem","bad","an old client sends 1999"]], note: "reserved 3; reserved \"price\";", m: ["field 3 was price, now it is weight","an old client sends 1999","the server believes in 1,999 kilograms"] },
    { tag: "TRADE-OFF", n: "gRPC or REST?", h: "When is it worth it?", 
      p: ["gRPC is good between services of your own: a contract with types, code for many languages, streams, deadlines, small messages. It is bad where strangers or browsers call. A browser cannot speak it directly, since JavaScript has no access to the trailers of HTTP/2; you need gRPC-Web with a proxy. `curl` does not work either; you take `grpcurl`, and it needs *reflection* switched on. Caches and simple proxies do not understand it. And everybody has to learn a tool chain.",
          "So many companies do both: REST with OpenAPI outside, gRPC inside. If you have three services in Python and a hundred requests a second, FastAPI with Pydantic models and a generated client gives you nearly the same safety with fewer parts. In Python the speed is rarely the argument either, for your own code and the database take longer than the parsing. Ask instead: do we need streams, several languages, and one strict contract? With two times “yes” gRPC is a good choice."],
      c: ["key","Inside, between your own services, with several languages or streams: gRPC. Outside and for browsers: REST."], on: ["stub"], o: {"mem":{"l":"gRPC or REST?","c":["“We take gRPC because it is faster”","the database needs 20 ms, the JSON 0.1 ms","that is not the reason"],"hl":[2]}},
      f: [["stub","mem","good","the database needs 20 ms, the JSON 0.1 ms"]], note: "grpcurl -plaintext -d '{\"product_id\": 7}' stock:50051 warehouse.v1.Warehouse/GetStock", m: ["“We take gRPC because it is faster”","the database needs 20 ms, the JSON 0.1 ms","that is not the reason"], hub: [["rest","grpc"],["sys","api-styles"]] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["The contract comes first, and the field number is its core. Generate the code, never edit it. Create one channel and keep it, and make sure that calls and not connections are balanced. Every call has a `timeout`, and the server passes the rest on. Errors are status codes set with `abort`, repeated only when they are `UNAVAILABLE` or the method is idempotent. What all methods need goes into an interceptor. Old numbers are reserved, never used again.",
          "On Tuesday the warehouse team renames `count` to `quantity` once more. This time nothing happens in the shop, for number 2 still travels over the wire. And if somebody had changed the number, the build would have been red before lunch. For your own services that is worth much. For a mobile app that wants to choose its fields itself, another style fits better: GraphQL, where the client writes the question. That is the next lesson."],
      c: ["key","Contract, channel, deadline, status, interceptor. And never use a number twice."], on: ["proto"], o: {"mem":{"l":"The rules","c":["count becomes quantity, number 2 stays","buf breaking in the build","nobody notices anything, as it should be"],"hl":[2]}},
      f: [["proto","mem","good","buf breaking in the build"]], note: "int32 quantity = 2;   // was “count”", m: ["count becomes quantity, number 2 stays","buf breaking in the build","nobody notices anything, as it should be"] },
  ],
  code: { title: 'PYTHON', name: "wire.py", src: `import json

def varint(n):
    """Seven bits per byte, the eighth says: more follows."""
    out = bytearray()
    while n > 127:
        out.append(n & 127 | 128)
        n >>= 7
    out.append(n)
    return bytes(out)

def read_varint(data, i):
    value = shift = 0
    while True:
        byte = data[i]
        i += 1
        value |= (byte & 127) << shift
        if byte < 128: return value, i
        shift += 7

def encode(schema, message):
    out = b""
    for number, (name, kind) in schema.items():
        value = message.get(name, kind())
        if value == kind(): continue                       # defaults are not sent
        if kind is int:
            out += varint(number << 3 | 0) + varint(value)
        else:
            raw = value.encode()
            out += varint(number << 3 | 2) + varint(len(raw)) + raw
    return out

def decode(schema, data):
    message, i, skipped = {name: kind() for name, kind in schema.values()}, 0, []
    while i < len(data):
        tag, i = read_varint(data, i)
        number, wire = tag >> 3, tag & 7
        if wire == 0:
            value, i = read_varint(data, i)
        else:
            size, i = read_varint(data, i)
            value, i = data[i:i + size], i + size
        if number not in schema: skipped.append(number); continue
        name, kind = schema[number]
        message[name] = value if kind is int else value.decode()
    return message, skipped

V1 = {1: ("product_id", int), 2: ("count", int)}
V2 = {1: ("product_id", int), 2: ("quantity", int), 3: ("shelf", str)}      # renamed, and one new field

stock = {"product_id": 7, "quantity": 300, "shelf": "B12"}
data = encode(V2, stock)
print("bytes   ", data.hex(" "))
print("size    ", len(data), "instead of", len(json.dumps(stock)), "as JSON")
print("old client reads", decode(V1, data))
print("new client reads", decode(V2, encode(V1, {"product_id": 7, "count": 300})))
print("zero pieces     ", encode(V1, {"product_id": 7, "count": 0}).hex(" "), " <- the zero is not sent")
bad = {1: ("product_id", int), 2: ("weight", int)}
print("number 2 reused ", decode(bad, data)[0], " <- no error, only nonsense")`, out: `bytes    08 07 10 ac 02 1a 03 42 31 32
size     10 instead of 50 as JSON
old client reads ({'product_id': 7, 'count': 300}, [3])
new client reads ({'product_id': 7, 'quantity': 300, 'shelf': ''}, [])
zero pieces      08 07  <- the zero is not sent
number 2 reused  {'product_id': 7, 'weight': 300}  <- no error, only nonsense
` },
  codes: [{ title: 'PYTHON', name: "mini_rpc.py", src: `import asyncio, time

class RpcError(Exception):
    def __init__(self, code, details):
        super().__init__(f"{code}: {details}")
        self.code, self.details = code, details

class Context:
    """What the method gets besides the request: metadata, the time that is left, and abort."""
    def __init__(self, timeout, metadata):
        self.deadline, self.metadata = time.monotonic() + timeout, metadata
    def time_remaining(self): return max(0.0, self.deadline - time.monotonic())
    def abort(self, code, details): raise RpcError(code, details)

class Server:
    def __init__(self, methods, interceptors=()):
        self.methods, self.interceptors = methods, interceptors

    async def call(self, method, request, *, timeout, metadata=None):
        context = Context(timeout, metadata or {})
        handler = self.methods[method]
        for wrap in reversed(self.interceptors):               # the first in the list becomes the outermost
            handler = wrap(method, handler)
        try:
            async with asyncio.timeout(timeout):
                return await handler(request, context)
        except TimeoutError:
            raise RpcError("DEADLINE_EXCEEDED", method) from None
        except RpcError: raise
        except Exception as error:                              # as in gRPC: the text goes to the client
            raise RpcError("UNKNOWN", repr(error)) from None

# --- interceptors -------------------------------------------------------------------
calls = []
def metrics(method, handler):
    async def wrapped(request, context):
        code = "OK"
        try: return await handler(request, context)
        except RpcError as error: code = error.code; raise
        except asyncio.CancelledError: code = "CANCELLED"; raise
        except Exception: code = "UNKNOWN"; raise
        finally: calls.append((method, code))
    return wrapped

def auth(method, handler):
    async def wrapped(request, context):
        if context.metadata.get("authorization") != "Bearer shop": context.abort("UNAUTHENTICATED", "who are you?")
        return await handler(request, context)
    return wrapped

# --- the service --------------------------------------------------------------------
STOCK = {7: 12, 8: 0}
async def get_stock(request, context):
    if request["product_id"] not in STOCK: context.abort("NOT_FOUND", f"no product {request['product_id']}")
    return {"quantity": STOCK[request["product_id"]]}

async def forecast(request, context):
    left = context.time_remaining()
    print("   forecast passes on no more than it got:", 0 < left < 0.301)   # float rounding
    try: await asyncio.sleep(60)                                # the third service hangs
    except asyncio.CancelledError: print("   forecast is cancelled, nobody waits for it"); raise

async def broken(request, context): return {}["shelf"]

async def main():
    server = Server({"GetStock": get_stock, "Forecast": forecast, "Broken": broken}, [metrics, auth])
    token = {"authorization": "Bearer shop"}
    for method, request, metadata in [("GetStock", {"product_id": 7}, token), ("GetStock", {"product_id": 9}, token),
                                      ("GetStock", {"product_id": 7}, {}), ("Forecast", {}, token), ("Broken", {}, token)]:
        try: print(method, "->", await server.call(method, request, timeout=0.3, metadata=metadata))
        except RpcError as error: print(method, "->", error)
    print(calls)

await main()`, out: `GetStock -> {'quantity': 12}
GetStock -> NOT_FOUND: no product 9
GetStock -> UNAUTHENTICATED: who are you?
   forecast passes on no more than it got: True
   forecast is cancelled, nobody waits for it
Forecast -> DEADLINE_EXCEEDED: Forecast
Broken -> UNKNOWN: KeyError('shelf')
[('GetStock', 'OK'), ('GetStock', 'NOT_FOUND'), ('GetStock', 'UNAUTHENTICATED'), ('Forecast', 'CANCELLED'), ('Broken', 'UNKNOWN')]
` }, { title: 'PYTHON', name: "stock_grpc.py", norun: true, src: `# stock.proto
#   syntax = "proto3";
#   package warehouse.v1;
#   service Warehouse {
#     rpc GetStock(StockRequest) returns (Stock);
#     rpc WatchStock(StockRequest) returns (stream Stock);
#   }
#   message StockRequest { int32 product_id = 1; }
#   message Stock { int32 product_id = 1; int32 quantity = 2; string shelf = 3; }
#
# python -m grpc_tools.protoc -I. --python_out=. --pyi_out=. --grpc_python_out=. stock.proto
import asyncio, grpc
import stock_pb2 as pb, stock_pb2_grpc as rpc

# ---- server ----
class Warehouse(rpc.WarehouseServicer):
    def __init__(self, repo): self.repo = repo

    async def GetStock(self, request, context):
        row = await self.repo.find(request.product_id, timeout=context.time_remaining())
        if row is None:
            await context.abort(grpc.StatusCode.NOT_FOUND, f"no product {request.product_id}")
        return pb.Stock(product_id=row.id, quantity=row.quantity, shelf=row.shelf)

    async def WatchStock(self, request, context):
        async for row in self.repo.changes(request.product_id):      # ends by itself when the client leaves
            yield pb.Stock(product_id=row.id, quantity=row.quantity)

class Auth(grpc.aio.ServerInterceptor):
    def __init__(self, token):
        self.token = f"Bearer {token}"
        async def refuse(request, context):
            await context.abort(grpc.StatusCode.UNAUTHENTICATED, "token missing or wrong")
        self.refuse = grpc.unary_unary_rpc_method_handler(refuse)    # streams need a handler of their own kind

    async def intercept_service(self, continuation, details):
        if dict(details.invocation_metadata).get("authorization") != self.token:
            return self.refuse
        return await continuation(details)

async def serve(repo, token):
    server = grpc.aio.server(interceptors=[Auth(token)])
    rpc.add_WarehouseServicer_to_server(Warehouse(repo), server)
    server.add_insecure_port("[::]:50051")                           # inside a mesh; otherwise add_secure_port
    await server.start()
    try: await server.wait_for_termination()
    finally: await server.stop(grace=10)

# ---- client: ONE channel for the whole life of the program ----
RETRY = """{"methodConfig": [{"name": [{"service": "warehouse.v1.Warehouse", "method": "GetStock"}],
  "retryPolicy": {"maxAttempts": 3, "initialBackoff": "0.1s", "maxBackoff": "1s", "backoffMultiplier": 2,
                  "retryableStatusCodes": ["UNAVAILABLE"]}}]}"""

async def client(token):
    async with grpc.aio.insecure_channel("dns:///stock:50051", options=[
            ("grpc.service_config", RETRY), ("grpc.lb_policy_name", "round_robin")]) as channel:
        stub = rpc.WarehouseStub(channel)
        meta = [("authorization", f"Bearer {token}")]
        try:
            answer = await stub.GetStock(pb.StockRequest(product_id=7), timeout=0.5, metadata=meta)
            print(answer.quantity)
        except grpc.aio.AioRpcError as error:
            if error.code() is not grpc.StatusCode.NOT_FOUND: raise
            print("unknown product:", error.details())` }],
  quiz: [["Which change of a .proto file breaks old programs on the wire?",["A new name for a field","A new field with a new number","A deleted field whose number is given to another one"],2,"The number is the identity. Reserve it when you delete a field."],["What limit does a gRPC call have if you do not pass timeout?",["None","5 seconds","30 seconds"],0,"It waits for ever if the server hangs. Always pass timeout."],["You start four more servers, but one still does all the work. Why?",["The servers have the same name","The channel is one long connection, and the balancer distributes connections","gRPC allows only one server"],1,"Balance calls: a proxy that knows HTTP/2, or round_robin in the client."]],
  cheat: ["Field number = identity. Never change or reuse it: `reserved 3;`. Names may change.","proto3: a missing field has the default value. `optional` + `HasField` if “not sent” matters.","Kinds: unary, server stream (`yield` / `async for`), client stream, both. Unary by default.","One channel per program, created after the fork. Balance calls: `dns:///` + `round_robin`, or Envoy.","`await stub.GetStock(request, timeout=0.5)`: there is no default limit. Pass on `context.time_remaining()`.","Errors: `await context.abort(grpc.StatusCode.NOT_FOUND, \"…\")`; client: `error.code()`, `error.details()`.","Retry: `retryPolicy` in the service config, for `UNAVAILABLE`; others only if idempotent.","Interceptors: login, log, metrics, errors. Metadata = headers. Browsers need gRPC-Web."],
}),
/* == end grpc-python == */
/* == building-sdks == */
'building-sdks': lesson({
  min: 36,
  learn: ["Give a client library a shape that people can guess","Offer sync and async without writing everything twice","Turn answers into typed objects that survive new fields","Design errors that callers can react to","Build in retries, time limits and pagination","Change, test and publish the library without breaking users"],
  met: ["Input", "Operation", "Result"],
  boxes: [["user","The caller","user","writes three lines"],["api","The surface","plug","client.sales.list()"],["core","The core","gear","decides, sends nothing"],["net","The transport","net","httpx, sync or async"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Forty pages", h: "Why does every customer write the same bugs?", 
      p: ["The auction house has a good REST interface and a documentation of 40 pages. Twelve galleries use it from Python, and each has written its own little client. Eleven have no time limit. Nine read only the first page of the sales, and nobody noticed until the yearly accounts. Four repeat a payment after a timeout. When the auction house introduces a new field, three of them break. The questions all land in the same support mailbox.",
          "A **client library**, also called an *SDK*, writes these things once and correctly. The caller writes `for sale in client.sales.list(state=\"open\")` and gets objects with types, all the pages, sensible repetitions and errors with names. That is a lot of help, and a promise too: the library runs in the programs of other people, with their Python version and their other packages. You cannot repair it there. So this lesson is about two things: what goes inside, and how little of it you show."],
      c: ["key","A client library makes the right way the easy one. But it lives in foreign programs, so every public name is a promise."], on: ["user"], o: {"mem":{"l":"Forty pages","c":["12 galleries, 12 clients of their own","time limit, pages, retry each time anew","the same bugs twelve times"],"hl":[2]}},
      f: [["user","mem","good","time limit, pages, retry each time anew"]], note: "for sale in client.sales.list(state=\"open\"): print(sale.lot, sale.amount)", m: ["12 galleries, 12 clients of their own","time limit, pages, retry each time anew","the same bugs twelve times"] },
    { tag: "CONCEPT", n: "The surface", h: "What does the caller see?", 
      p: ["One class, `Auction`, and below it one attribute per kind of thing: `client.sales`, `client.lots`. The methods have the same names everywhere: `list`, `get`, `create`, `update`, `delete`. Whoever knows one knows all, and the editor completes the rest. The client is created once, holds the connections, and is closed by `with`. The key comes from a parameter or, if it is missing, from the environment variable `AUCTION_API_KEY`; if both are missing, complain at once with a sentence that helps, not later with a 401.",
          "Parameters are **keyword-only**: `def list(self, *, state=None, limit=50)`. Then you can add more later and change their order. Only the one obvious thing may be positional, `client.sales.get(\"s_7\")`. Take Python types and convert them yourself: a `datetime` and not a text in a certain format, a `Decimal` or whole cents and not a float. Reject a `datetime` without a time zone, or you will guess wrong. And everything that is not meant for others begins with an underscore, for people build on whatever they can reach."],
      c: ["key","One client, resources as attributes, the same verbs everywhere, keyword-only parameters."], on: ["api"], o: {"mem":{"l":"The surface","c":["client.sales.list(state=\"open\")","the editor suggests list, get, create","nobody opens page 23 of the documentation"],"hl":[2]}},
      f: [["api","mem","good","the editor suggests list, get, create"]], note: "def list(self, *, state: State | None = None, limit: int = 50) -> Pages[Sale]: …", m: ["client.sales.list(state=\"open\")","the editor suggests list, get, create","nobody opens page 23 of the documentation"] },
    { tag: "CONCEPT", n: "One way through", h: "Where do login, limit and log live?", 
      p: ["Every method does the same around the outside: put together the address, add the key, set the time limit, send, check the status, repeat, parse. If this stands in each of 60 methods, then 60 places have to be changed. So there is exactly **one** way out: a function `_request(method, path, …)`. The method of a resource is then three lines long: it names the address, passes on the parameters, and says which type comes back.",
          "Leave the transport to a proven package. **httpx** has the same interface for sync and async, connection pooling and time limits, and that is why most SDKs use it. Look at its state before you decide: between 0.28.1 (December 2024) and 0.29 (November 2026) lay almost two years, and meanwhile `httpx2` came up, a fork with the same interface. So hide it: your errors must not be its errors, your types not its types. Then you can change it one day without breaking anybody. But let the caller pass a ready `http_client`, for proxies, own certificates and tests."],
      c: ["key","One function through which every call goes. The HTTP package is a detail that callers do not see."], on: ["core"], o: {"mem":{"l":"One way through","c":["a new header for all 60 methods","changed in _request","one line instead of sixty"],"hl":[2]}},
      f: [["core","mem","good","changed in _request"]], note: "return self._client._request(\"GET\", f\"/sales/{sale_id}\", cast=Sale)", m: ["a new header for all 60 methods","changed in _request","one line instead of sixty"] },
    { tag: "PROBLEM", n: "Two worlds", h: "How do you offer sync and async?", 
      p: ["One gallery uses Flask, the other one FastAPI. The first wants `client.sales.get(…)`, the second `await client.sales.get(…)`. A function is either one or the other, and `async` is contagious: if the lowest function is asynchronous, all above it have to be. Three quick solutions go wrong. Only sync blocks the event loop of the second one. Only async forces the first one to build a loop. And `asyncio.run()` inside a sync method raises `RuntimeError` as soon as a loop is already running, for example in a notebook.",
          "Writing everything twice works, and many do it. But then the correction for the pause after a 429 goes into one version and is forgotten in the other. Tests have to run twice, and for 60 methods it is thousands of lines. The common shape is right all the same: two classes, `Auction` and `AsyncAuction`, with the same resources and names, so that the documentation is valid for both. The question is only how the **decisions** inside, which are what is difficult, exist just once."],
      c: ["warn","Do not hide asyncio.run in a sync method, and do not maintain the logic twice. Two surfaces, one core."], bad: ["api"], o: {"mem":{"l":"Two worlds","c":["asyncio.run(…) inside client.sales.get","called in a notebook, where a loop is running","RuntimeError"],"hl":[2]}},
      f: [["api","mem","bad","called in a notebook, where a loop is running"]], note: "class Auction: …    class AsyncAuction: …   # the same names in both", m: ["asyncio.run(…) inside client.sales.get","called in a notebook, where a loop is running","RuntimeError"] },
    { tag: "SOLUTION", n: "The core sends nothing", h: "How do you write the logic only once?", 
      p: ["Separate deciding from sending. The core never touches the network and never sleeps. It is a **generator** that says what it wants: `response = yield Request(\"GET\", \"/sales/7\")`, and `yield Sleep(0.5)`. It gets the answer, decides whether to repeat, and returns the result in the end. This style is called *sans-I/O*. The libraries `h11`, which speaks HTTP/1.1, and `websockets` are built like this inside. The core contains no `await` and no `time.sleep`, so it does not care who drives it.",
          "Around it are two small **drivers**. The sync one: a loop that takes the wish, calls `httpx.Client` or `time.sleep`, and sends the result back in. The async one is the same loop with three `await`s more. Fifteen lines each, and they never change again. The bonus: the core can be tested without any network and any waiting. You step through it by hand: “503 came, what do you want now? A pause of 0.5 seconds. Good.” Another way is `unasync`, a tool that generates the sync code from the async code by replacing names."],
      c: ["key","The core is a generator that asks for requests and pauses. Two short drivers carry the wishes out."], on: ["core"], o: {"mem":{"l":"The core sends nothing","c":["core: yield Request(…)","driver sends it, core.send(response)","the same logic for sync and async"],"hl":[2]}},
      f: [["core","mem","good","driver sends it, core.send(response)"]], note: "response = yield Request(\"GET\", \"/sales/7\")", m: ["core: yield Request(…)","driver sends it, core.send(response)","the same logic for sync and async"] },
    { tag: "CONCEPT", n: "Typed answers", h: "dict or object?", 
      p: ["A dict makes the caller guess: is it `sale[\"amount\"]` or `sale[\"price\"]`, and is it cents or euros? So return objects: `sale.amount`, with types, so that editor and mypy help. Dataclasses are enough and need no dependency; **Pydantic** converts dates and nested things by itself, but it is a dependency that has to fit the version in the program of the caller. Whatever you take, make the objects immutable, and keep the raw answer reachable for things that you have not thought of.",
          "The most important rule: be **generous when reading**. The server will send new fields, so ignore unknown ones and never raise for them. It will send new values too: if `state` was “open” or “sold” and one day “withdrawn” comes, an `Enum` raises `ValueError`, and all installed versions of your library break at the same moment, although nobody changed anything. So type it as `Literal[\"open\", \"sold\"] | str`, and let unknown values through. A missing field, on the other hand, is a true error, and it should be noticed."],
      c: ["key","Objects instead of dicts, but tolerant: ignore new fields, let new values through."], on: ["api"], o: {"mem":{"l":"Typed answers","c":["the server sends state \"withdrawn\" for the first time","State(\"withdrawn\")","ValueError in every installed version"],"hl":[2]}},
      f: [["api","mem","good","State(\"withdrawn\")"]], note: "Sale(**{k: v for k, v in data.items() if k in KNOWN})", m: ["the server sends state \"withdrawn\" for the first time","State(\"withdrawn\")","ValueError in every installed version"] },
    { tag: "CONCEPT", n: "Errors", h: "What may the caller catch?", 
      p: ["Give all your errors one common ancestor, `AuctionError`, so that one `except` is enough. Below it two branches: `ConnectionFailed`, meaning that no answer came, and `StatusError` with `status`, `message`, `code` and `request_id`. For the frequent cases there are subclasses: `NotFound`, `RateLimited` with `retry_after`, `AuthenticationError`, `Invalid` with the wrong fields. So the caller writes `except auction.NotFound` and need not compare numbers. A new status that you do not know simply becomes a `StatusError`.",
          "Never let errors of the HTTP package through: whoever catches `httpx.ReadTimeout` depends on httpx, and you can never exchange it. Use `raise … from error`, so that the cause remains visible. The message should help the person who reads it at night: what was asked, what did the server say, and the `request_id`, with which your support finds the call in the log. The key must never be in it. And `None` for “not found” is a trap, because the next line then fails with an `AttributeError`."],
      c: ["key","One common ancestor, subclasses for what one reacts to, and never the errors of the HTTP package."], on: ["api"], o: {"mem":{"l":"Errors","c":["httpx.ReadTimeout inside","raise ConnectionFailed(…) from error","the caller knows only your names"],"hl":[2]}},
      f: [["api","mem","good","raise ConnectionFailed(…) from error"]], note: "except auction.RateLimited as error: wait(error.retry_after)", m: ["httpx.ReadTimeout inside","raise ConnectionFailed(…) from error","the caller knows only your names"],
      table: [["AuctionError","everything"],["ConnectionFailed","no answer, timeout"],["StatusError","the server refused"],["NotFound, Invalid, RateLimited","subclasses of it"]] },
    { tag: "CONCEPT", n: "Retries built in", h: "What does the library do by itself?", 
      p: ["Good defaults are the largest gift of a client library, for hardly anybody changes them. A **time limit**, always, for example 30 seconds, and 5 for connecting. **Two repetitions** after connection errors, 429, and 5xx, with growing random pauses, obeying `Retry-After`. The caller can change both, for the client and for a single call: `client.with_options(timeout=5, max_retries=0)`. This matters because the caller may repeat too, and then the attempts multiply.",
          "With `POST` a repetition is dangerous: the first attempt may have worked. The library can solve this better than any caller. It creates an **idempotency key** with `uuid4()` once per call, not per attempt, and sends it along each time. The server recognises it and executes only once. So `client.sales.create(…)` is safe, and nobody needs to know why. If the server does not support this, do not repeat a `POST` after a timeout. And say in the documentation what you do: an invisible repetition can surprise people."],
      c: ["key","Time limit and two retries by default, both adjustable. One idempotency key per call makes POST safe."], on: ["core"], o: {"mem":{"l":"Retries built in","c":["POST /sales ends with a timeout","second attempt with the same Idempotency-Key","one sale, not two"],"hl":[2]}},
      f: [["core","mem","good","second attempt with the same Idempotency-Key"]], note: "headers[\"Idempotency-Key\"] = str(uuid.uuid4())   # once per call, not per attempt", m: ["POST /sales ends with a timeout","second attempt with the same Idempotency-Key","one sale, not two"] },
    { tag: "CONCEPT", n: "Pages", h: "How does nobody forget page two?", 
      p: ["The server gives out 50 sales and a cursor for the next ones. If your library returns just this page, then somebody will forget the rest; remember the nine galleries. So `list()` returns an object over which one can **iterate**, and it fetches the next page when it is needed: `for sale in client.sales.list():` runs over all of them. It is a generator: whoever stops after ten entries has loaded one page and not 4,000. For async it is the same with `async for`.",
          "Three things still belong to it. Whoever builds a web page needs a **single** page and its cursor, so offer `.page()` or `.pages()` too. Never return a plain list of everything without asking: with two million sales the program hangs for an hour and then has no memory. And think about changes in between: with a cursor nothing is missing and nothing comes twice when new sales arrive, with page numbers it does. The parameter `limit` is the size of a page, so say so clearly, since many take it for the total."],
      c: ["key","`list()` returns something lazy that fetches the next page by itself. A single page and its cursor stay reachable."], on: ["api"], o: {"mem":{"l":"Pages","c":["4,000 sales, break after 10","the generator has fetched one page","1 request instead of 80"],"hl":[2]}},
      f: [["api","mem","good","the generator has fetched one page"]], note: "yield from page.items; cursor = page.next_cursor", m: ["4,000 sales, break after 10","the generator has fetched one page","1 request instead of 80"] },
    { tag: "CONCEPT", n: "A good guest", h: "How does a library behave in a foreign program?", 
      p: ["It uses `logging.getLogger(\"auction\")` and adds no handler, sets no level, and prints nothing. It does not change global things: no `signal`, no `basicConfig`, no monkey patches. Importing does nothing that takes time or needs the network. The key does not appear in the log, not in an error, and not in `repr(client)`; show at most the last four characters. It sends a `User-Agent` such as `auction-python/1.4.0`, so that the server sees which versions are still in use. Whoever collects more than that asks beforehand.",
          "Its **dependencies** are a burden for others. Each one can contradict another package of the caller. So take few, and give wide ranges: `httpx>=0.27,<1`, never `httpx==0.28.1`. The exact versions belong into the lock file of an application. Support the Python versions that still get updates, and say it with `requires-python`. Put a file `py.typed` into the package, otherwise mypy ignores all your hints. Things that few need go into an *extra*: `pip install auction[pandas]`."],
      c: ["key","Be quiet, change nothing global, hide the key, and demand little: few dependencies with wide ranges."], on: ["core"], o: {"mem":{"l":"A good guest","c":["httpx==0.28.1 in your library","another package of the caller needs 0.27","the installer finds no solution"],"hl":[2]}},
      f: [["core","mem","good","another package of the caller needs 0.27"]], note: "logging.getLogger(\"auction\").addHandler(logging.NullHandler())", m: ["httpx==0.28.1 in your library","another package of the caller needs 0.27","the installer finds no solution"] },
    { tag: "PROBLEM", n: "Version 1.5", h: "What breaks the callers?", 
      p: ["After a year you want to rename `list(state=…)` to `list(status=…)`. For you it is a small thing, for 300 programs it is a `TypeError` on Monday morning. A change is **breaking** if it touches something that others use: names, order of positional parameters, types of return values, type of an error, defaults, and even the minimum Python version. With *semantic versioning* that means a new first number: 2.0. New methods and optional parameters are 1.5, corrections are 1.4.1.",
          "Most breaks can be avoided. Accept the old name for some time and **warn**: `warnings.warn(\"state is now status\", DeprecationWarning, stacklevel=2)`. With `stacklevel=2` the warning points at the line of the caller and not at yours. Remove it in the next main version, not earlier. A changelog says what to do. Tools such as *griffe* compare the public interface of two versions in the build. And separate the version of the library from that of the server: the library sends a fixed `API-Version`, so an old library keeps getting the old answers."],
      c: ["warn","Names, order, types, errors and defaults are all promises. Warn first, remove only with the next main version."], bad: ["api"], o: {"mem":{"l":"Version 1.5","c":["list(state=\"open\") in version 1.5","DeprecationWarning, works all the same","nobody has a broken Monday"],"hl":[2]}},
      f: [["api","mem","bad","DeprecationWarning, works all the same"]], note: "warnings.warn(\"use status=\", DeprecationWarning, stacklevel=2)", m: ["list(state=\"open\") in version 1.5","DeprecationWarning, works all the same","nobody has a broken Monday"] },
    { tag: "TRADE-OFF", n: "By hand or generated?", h: "Who writes 200 methods?", 
      p: ["If the server has a clean **OpenAPI** description, a generator can write the library: openapi-python-client, Kiota, Fern or Speakeasy, often for several languages at once. It never forgets a field, and it is up to date after each change. But it knows only what the description says: with bad names in it you get `get_sales_api_v1_sales_get`. For a large interface with several languages, generate. For ten methods and a good feeling, write by hand. In between: generated types and addresses, with a surface written by hand on top.",
          "**Test** on three levels. The core as a generator, without network and clock. The client with `httpx.MockTransport`: a function that takes a request and returns an answer, so 429, broken JSON and three pages are quickly made. And a few tests against the real server in a test environment, every night, because your fake believes the same errors as you do. Users would like to test too, so tell them how: a `http_client` that can be passed in, or a ready fake. Publish from the build with *trusted publishing*, so that no PyPI token lies around."],
      c: ["key","Generate for large interfaces and many languages, by hand for small ones. Test the core, the client and the real server."], on: ["net"], o: {"mem":{"l":"By hand or generated?","c":["MockTransport answers 503, then 200","client.sales.get(\"s_7\")","a sale, two requests, no network"],"hl":[2]}},
      f: [["net","mem","good","client.sales.get(\"s_7\")"]], note: "httpx.Client(transport=httpx.MockTransport(handler))", m: ["MockTransport answers 503, then 200","client.sales.get(\"s_7\")","a sale, two requests, no network"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["One client, resources below it, the same verbs, keyword-only parameters. Each call goes through one place. The logic is a core that sends nothing, driven by a sync and an async driver. Answers are objects that ignore what is new. Errors have one ancestor and names of your own. Time limit, retries, idempotency key and pages work without being asked for. The library is a quiet guest with few dependencies. And what is public changes only with a warning and time.",
          "Twelve galleries now write three lines. When the auction house gets a new pause rule, it stands in one function, and version 1.4.1 brings it to all. This module has shown four ways to speak with other programs: gRPC inside the house, GraphQL for clients with many wishes, WebSocket and SSE when the server has to speak, webhooks from house to house. A good library makes all of them look like ordinary Python. As a next step, watch your services at work: the module “Observability” begins with logs."],
      c: ["key","Small outside, careful inside. Whoever uses it should not have to know what can go wrong."], on: ["user"], o: {"mem":{"l":"The rules","c":["client.sales.list() in twelve programs","pages, retry and limits written once","the support mailbox gets quiet"],"hl":[2]}},
      f: [["user","mem","good","pages, retry and limits written once"]], note: "with Auction() as client: total = sum(s.amount for s in client.sales.list())", m: ["client.sales.list() in twelve programs","pages, retry and limits written once","the support mailbox gets quiet"] },
  ],
  code: { title: 'PYTHON', name: "sans_io.py", src: `import asyncio, random
from dataclasses import dataclass, field

@dataclass(frozen=True)
class Request: method: str; path: str; params: dict = field(default_factory=dict)
@dataclass(frozen=True)
class Response: status: int; body: dict; retry_after: float | None = None
@dataclass(frozen=True)
class Sleep: seconds: float

class AuctionError(Exception): pass
class ConnectionFailed(AuctionError): pass
class StatusError(AuctionError):
    def __init__(self, response):
        super().__init__(f"{response.status}: {response.body.get('message', 'no message')}")
        self.status = response.status
class NotFound(StatusError): pass
class RateLimited(StatusError): pass
KINDS = {404: NotFound, 429: RateLimited}

# ---- the core: decides everything, sends nothing, never waits ------------------------
def call(request, retries=2, rng=random.Random(1)):
    for attempt in range(retries + 1):
        response = yield request                                # “please send this”; None: no answer came
        if response is None: error = ConnectionFailed(request.path)
        elif response.status < 400: return response.body
        else: error = KINDS.get(response.status, StatusError)(response)
        again = response is None or response.status in (429, 500, 502, 503, 504)
        if not again or attempt == retries: raise error
        pause = 0.5 * 2 ** attempt * rng.uniform(0.5, 1)
        yield Sleep(round(max(pause, response.retry_after or 0) if response else pause, 2))

# ---- two drivers: they never change again ---------------------------------------------
def drive(steps, send, sleep):
    answer = None
    while True:
        try: wish = steps.send(answer)
        except StopIteration as done: return done.value
        answer = sleep(wish.seconds) if isinstance(wish, Sleep) else send(wish)

async def drive_async(steps, send, sleep):
    answer = None
    while True:
        try: wish = steps.send(answer)
        except StopIteration as done: return done.value
        answer = await (sleep(wish.seconds) if isinstance(wish, Sleep) else send(wish))

# ---- a server with a plan: what it answers one after the other -------------------------
class FakeServer:
    def __init__(self, *answers): self.answers, self.log = list(answers), []
    def send(self, request): self.log.append(request.path); return self.answers.pop(0)
    def sleep(self, seconds): self.log.append(f"sleep {seconds}")
    async def send_async(self, request): return self.send(request)
    async def sleep_async(self, seconds): self.sleep(seconds)

OK, BUSY = Response(200, {"id": "s_7", "amount": 900}), Response(429, {"message": "slowly"}, retry_after=3)
request = Request("GET", "/sales/s_7")

for name, answers in {"works": [OK], "no answer, then ok": [None, OK], "busy": [BUSY, OK],
                      "unknown": [Response(404, {"message": "no such sale"})], "down": [None] * 3}.items():
    server = FakeServer(*answers)
    try: result = drive(call(request), server.send, server.sleep)
    except AuctionError as error: result = f"{type(error).__name__}({error})"
    print(f"{name:19} {result}\\n{'':19} {server.log}")

async def main():
    server = FakeServer(BUSY, OK)
    print("async, same core:  ", await drive_async(call(request), server.send_async, server.sleep_async), server.log)
await main()

steps = call(request)                                              # a test without network and without waiting
print(next(steps)); print(steps.send(Response(503, {}))); print(steps.send(None) == request)`, out: `works               {'id': 's_7', 'amount': 900}
                    ['/sales/s_7']
no answer, then ok  {'id': 's_7', 'amount': 900}
                    ['/sales/s_7', 'sleep 0.28', '/sales/s_7']
busy                {'id': 's_7', 'amount': 900}
                    ['/sales/s_7', 'sleep 3', '/sales/s_7']
unknown             NotFound(404: no such sale)
                    ['/sales/s_7']
down                ConnectionFailed(/sales/s_7)
                    ['/sales/s_7', 'sleep 0.44', '/sales/s_7', 'sleep 0.63', '/sales/s_7']
async, same core:   {'id': 's_7', 'amount': 900} ['/sales/s_7', 'sleep 3', '/sales/s_7']
Request(method='GET', path='/sales/s_7', params={})
Sleep(seconds=0.36)
True
` },
  codes: [{ title: 'PYTHON', name: "client.py", lib: "httpx 0.28", src: `import os, uuid, warnings
from dataclasses import dataclass, field, fields
import httpx

class AuctionError(Exception): """Everything that this library raises."""
class ConnectionFailed(AuctionError): """No answer came."""
class StatusError(AuctionError):
    def __init__(self, status, message, request_id):
        super().__init__(f"{status}: {message} (request {request_id})")
        self.status, self.request_id = status, request_id
class NotFound(StatusError): pass

@dataclass(frozen=True)
class Sale:
    id: str
    amount: int                                                     # cents
    state: str = "open"                                             # new values may come: no Enum
    raw: dict = field(default_factory=dict, repr=False, compare=False)
    @classmethod
    def parse(cls, data):                                           # ignores fields that it does not know
        known = {f.name for f in fields(cls)} - {"raw"}
        return cls(**{k: v for k, v in data.items() if k in known}, raw=data)

class Sales:
    def __init__(self, client): self._client = client
    def get(self, sale_id: str) -> Sale:
        return Sale.parse(self._client._request("GET", f"/sales/{sale_id}"))
    def create(self, *, lot: int, amount: int) -> Sale:
        return Sale.parse(self._client._request("POST", "/sales", json={"lot": lot, "amount": amount}))
    def list(self, *, status=None, limit=50, state=None):
        if state is not None:
            warnings.warn("state= is now status=", DeprecationWarning, stacklevel=2)
            status = state
        return self._pages({"limit": limit} | ({"status": status} if status else {}))
    def _pages(self, params):                                       # lazy: a page is fetched when it is needed
        while True:
            page = self._client._request("GET", "/sales", params=params)
            yield from map(Sale.parse, page["items"])
            if not page.get("next"): return
            params = params | {"cursor": page["next"]}

class Auction:
    def __init__(self, api_key=None, *, base_url="https://api.auction.example/v1", timeout=30, max_retries=2, http_client=None):
        self._key = api_key or os.environ.get("AUCTION_API_KEY")
        if not self._key: raise AuctionError("No key: pass api_key= or set AUCTION_API_KEY")
        self._base, self._retries = base_url, max_retries
        self._http = http_client or httpx.Client(timeout=httpx.Timeout(timeout, connect=5))
        self.sales = Sales(self)
    def __repr__(self): return f"Auction(api_key='…{self._key[-4:]}')"
    def __enter__(self): return self
    def __exit__(self, *_): self._http.close()

    def _request(self, method, path, **options):                    # the only way out (pauses left out here)
        headers = {"Authorization": f"Bearer {self._key}", "User-Agent": "auction-python/1.4.0"}
        if method == "POST": headers["Idempotency-Key"] = str(uuid.uuid4())      # once per call, not per attempt
        for attempt in range(self._retries + 1):
            last = attempt == self._retries
            try: answer = self._http.request(method, self._base + path, headers=headers, **options)
            except httpx.TransportError as error:
                if last: raise ConnectionFailed(f"{method} {path}: {type(error).__name__}") from error
                continue
            if answer.is_success: return answer.json()
            if last or answer.status_code not in (429, 502, 503, 504): break
        try: message = answer.json()["message"]
        except (ValueError, KeyError, TypeError): message = "no message"         # HTML of a proxy, for example
        kind = NotFound if answer.status_code == 404 else StatusError
        raise kind(answer.status_code, message, answer.headers.get("x-request-id"))

# ---- the tests: a function plays the server ------------------------------------------------
seen, keys, trouble = [], set(), []
def server(request):
    seen.append(f"{request.method} {request.url.raw_path.decode().removeprefix('/v1')}")
    if trouble:
        if (t := trouble.pop(0)) == "timeout":
            keys.add(request.headers.get("idempotency-key")); raise httpx.ReadTimeout("late")
        return httpx.Response(t, text="<html>Bad Gateway</html>")
    if request.method == "POST":
        keys.add(request.headers["idempotency-key"])
        return httpx.Response(201, json={"id": "s_9", "amount": 500, "state": "open"})
    if request.url.path.endswith("/sales"):
        start = int(request.url.params.get("cursor", 0))
        return httpx.Response(200, json={"items": [{"id": f"s_{i}", "amount": i * 100} for i in range(start, start + 2)],
                                         "next": str(start + 2) if start < 4 else None})
    if request.url.path.endswith("/s_7"):
        return httpx.Response(200, json={"id": "s_7", "amount": 900, "state": "withdrawn", "brand_new_field": 1})
    return httpx.Response(404, json={"message": "no such sale"}, headers={"x-request-id": "req_5"})

with Auction("sk_live_abcd1234", http_client=httpx.Client(transport=httpx.MockTransport(server))) as client:
    print(client)
    print(client.sales.get("s_7"), client.sales.get("s_7").raw["brand_new_field"])
    seen.clear()
    print("first three:", [s.id for s, _ in zip(client.sales.list(limit=2), range(3))], seen)
    print("total of all pages:", sum(s.amount for s in client.sales.list(limit=2)))
    trouble[:] = ["timeout"]
    print(client.sales.create(lot=7, amount=500).id, "attempts with", len(keys), "key")
    for plan, sale in ([], "s_0"), ([502] * 3, "s_7"), (["timeout"] * 3, "s_7"):
        trouble[:] = plan
        try: client.sales.get(sale)
        except AuctionError as error: print(f"{type(error).__name__}: {error}; cause: {type(error.__cause__).__name__}")
    with warnings.catch_warnings(record=True) as caught:
        warnings.simplefilter("always")
        next(client.sales.list(state="open"))
    print(caught[0].category.__name__, caught[0].message)`, out: `Auction(api_key='…1234')
Sale(id='s_7', amount=900, state='withdrawn') 1
first three: ['s_0', 's_1', 's_2'] ['GET /sales?limit=2', 'GET /sales?limit=2&cursor=2']
total of all pages: 1500
s_9 attempts with 1 key
NotFound: 404: no such sale (request req_5); cause: NoneType
StatusError: 502: no message (request None); cause: NoneType
ConnectionFailed: GET /sales/s_7: ReadTimeout; cause: ReadTimeout
DeprecationWarning state= is now status=
` }],
  quiz: [["The core of the library is a generator that yields requests and pauses. What is that good for?",["It is faster than httpx","The same logic serves sync and async, and tests need no network","It saves memory for large answers"],1,"Two short drivers carry the wishes out. This style is called sans-I/O."],["The server sends a new value for state. What should an installed version do?",["Let the unknown value through","Raise ValueError","Return None"],0,"Otherwise all installed versions break at the same moment."],["Which dependency line belongs into a library?",["httpx==0.28.1","httpx","httpx>=0.27,<1"],2,"A wide range leaves the installer room. Exact versions belong into the lock file of an application."]],
  cheat: ["Surface: one client, `client.sales.list/get/create`, keyword-only parameters, key from the environment.","One `_request` for all: login, time limit, retry, status, log. The HTTP package stays hidden.","Sync and async: the logic as a generator (`yield Request`, `yield Sleep`), two short drivers. Never `asyncio.run` inside.","Answers: typed objects, ignore new fields, let new values through, keep the raw data.","Errors: one ancestor, `ConnectionFailed`, `StatusError` + subclasses, `request_id`, `raise … from`.","Defaults: time limit, two retries, one idempotency key per call. `list()` is lazy and fetches all the pages.","Good guest: `NullHandler`, no global changes, key hidden, few dependencies with wide ranges, `py.typed`.","Changes: SemVer, `DeprecationWarning` with `stacklevel=2`, remove only with the next main version."],
}),
/* == end building-sdks == */
};
