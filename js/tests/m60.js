export default {
/* == llm-sdk-python == */
'llm-sdk-python': [
  ["m", "Why does your service send the whole conversation with each question?", ["The API keeps no state between two calls","Because the prompt cache demands it","Because of the retries","To save output tokens"], 0, "The history lives with you, for example in a database."],
  ["m", "What does `stop_reason == \"max_tokens\"` tell you?", ["The budget of the account is used up","The prompt was too long and was refused","The answer is complete and has exactly this length","The answer was cut off when the limit was reached"], 3, "The status is 200 all the same."],
  ["m", "Why is `message.content[0].text` risky?", ["text exists only while streaming","The first block may be of another type, for example thinking or tool_use","The list is sorted backwards","content is a string"], 1, "Go through all blocks and take those of the type text."],
  ["m", "Where should the client object be created?", ["Once per customer","In every request","Once per process","In every retry"], 2, "It holds the pool of connections."],
  ["m", "Which status codes are worth repeating?", ["All of them","429, 500, 503, 529","400, 401, 403","Only 404"], 1, "They mean crowded or a passing fault. The others are mistakes in your request."],
  ["m", "You wrap a loop with 3 attempts around an SDK that makes 3 attempts itself. How many calls can one question cause?", ["6","4","9","3"], 2, "The loops multiply. Set max_retries instead."],
  ["m", "timeout=30 and max_retries=3. How long can one call take at most, without pauses?", ["90 seconds","30 seconds","33 seconds","120 seconds"], 3, "Four attempts of 30 seconds each. For the whole use asyncio.timeout."],
  ["m", "What does the header `retry-after` say?", ["How long the server wants you to wait before the next attempt","How often you may repeat","How long the answer will take","When the key expires"], 0, "It is better than your own estimate. The SDK obeys it."],
  ["m", "What improves most for a person when you stream?", ["The price","The number of tokens","The total time","The time until the first words are visible"], 3, "The last word comes just as late."],
  ["m", "In a stream, when do you learn the `stop_reason`?", ["Only by a second request","At the start, in message_start","At the end, in message_delta","With every piece of text"], 2, "If the stream breaks before that, you have no stop reason."],
  ["m", "Why must a parser for server-sent events keep a buffer?", ["JSON is always one line per letter","The network may cut an event anywhere","The events come in the wrong order","Because of the price"], 1, "An event ends with an empty line, not with a chunk."],
  ["m", "A chat sends 8,000 tokens of rules and history and gets 200 tokens. What do you look at first to save money?", ["The input: cache, shorter history","The output: shorter answers","The number of threads","The timeout"], 0, "Even at five times the price 200 tokens of output cost only as much as 1,000 of input."],
  ["m", "What does the prompt cache compare?", ["The meaning of the question","The beginning of the request, byte for byte","The whole request including the answer","The last message"], 1, "One changed character at the front makes everything after it new."],
  ["m", "Where does the present time belong if the model needs it?", ["In the first line of the rules","In the name of the model","As far back as possible, after the fixed part","In the description of every tool"], 2, "At the front it would destroy the cache for everything behind it."],
  ["m", "How do you check whether the prompt cache works?", ["usage.cache_read_input_tokens is larger than zero","stop_reason is \"cached\"","The SDK writes a warning","The answer is the same"], 0, "A cache that does not work makes no noise."],
  ["m", "10,000 mails are to be classified until tomorrow. What is cheapest?", ["Streaming","gather over all of them with the largest model","One after the other in a chat","The batch interface with a small model"], 3, "Batch costs half and needs no answer in seconds."],
  ["m", "Why does `asyncio.gather` over thousands of calls need a semaphore?", ["gather is limited to 100 tasks","Otherwise all requests start at once and are refused with 429","Without it the order is lost","The SDK is not safe for tasks"], 1, "At most n at the same time; the rest waits in your process."],
  ["m", "Why does a budget that is checked before each call still get exceeded with parallel calls?", ["Several calls check before any of them has been paid","Decimal rounds up","The semaphore checks twice","The provider changes the price"], 0, "For an exact limit reserve the largest possible cost first."],
  ["m", "What does your own `Protocol` for models give you?", ["Automatic streaming","The same answers from all models","Lower prices","The provider can be changed in one place, and tests use a fake"], 3, "Prompts have to be tested again when the model changes."],
  ["m", "The customer closes the browser during the stream. What should your code do?", ["Nothing, output is free","Repeat the call","Leave the stream's `async with`, so that the connection closes","Finish reading, for the cache"], 2, "Otherwise tokens go on being written and paid for."],
  ["o", `usage = {"input_tokens": 1_000_000, "output_tokens": 100_000}
price = (4, 20)
print((usage["input_tokens"] * price[0] + usage["output_tokens"] * price[1]) / 1_000_000)`, ["4.2","2.4","24.0","6.0"], 3, "4 dollars for the input and 2 for the output."],
  ["o", `content = [{"type": "thinking", "thinking": "hm"}, {"type": "text", "text": "In "}, {"type": "text", "text": "Kiel"}]
print("".join(b["text"] for b in content if b["type"] == "text"), "text" in content[0])`, ["In False","In Kiel False","hmIn Kiel True","In Kiel True"], 1, "The first block has no text at all."],
  ["o", `RETRY = {429, 500, 529}
def calls(script, max_retries=2):
    for n in range(max_retries + 1):
        status = script[n]
        if status == 200 or status not in RETRY: return n + 1, status
    return n + 1, status
print(calls([529, 200]), calls([400, 200]), calls([500, 500, 500, 200]))`, ["(2, 200) (1, 400) (3, 500)","(2, 200) (1, 400) (4, 200)","(2, 200) (2, 200) (4, 200)","(1, 529) (1, 400) (3, 500)"], 0, "400 is not repeated. After two repetitions it gives up."],
  ["o", `waits = [min(8, 0.5 * 2 ** n) for n in range(6)]
print(waits)`, ["[1, 2, 4, 8, 16, 32]","[0.5, 1.0, 1.5, 2.0, 2.5, 3.0]","[0.5, 1.0, 2.0, 4.0, 8, 8]","[0.5, 1.0, 2.0, 4.0, 8.0, 16.0]"], 2, "Doubled each time, but never more than 8."],
  ["o", `buffer, out = b"", []
for chunk in [b"data: a\\n", b"\\ndata: b\\n\\nda", b"ta: c"]:
    buffer += chunk
    while b"\\n\\n" in buffer:
        event, buffer = buffer.split(b"\\n\\n", 1)
        out.append(event.decode())
print(out, buffer)`, ["['data: a', 'data: b', 'data: c'] b''","['data: a\\n', 'data: b'] b'data: c'","['data: a'] b'data: b'","['data: a', 'data: b'] b'data: c'"], 3, "The third event has no empty line yet, so it stays in the buffer."],
  ["o", `import asyncio
running = peak = 0
async def call(gate):
    global running, peak
    async with gate:
        running += 1; peak = max(peak, running)
        await asyncio.sleep(0)
        running -= 1
async def main():
    gate = asyncio.Semaphore(3)
    await asyncio.gather(*(call(gate) for _ in range(20)))
    print(peak, running)
await main()`, ["1 0","3 0","3 3","20 0"], 1, "Never more than three inside at the same time."],
  ["o", `def cached_prefix(old, new):
    n = 0
    for a, b in zip(old, new):
        if a != b: break
        n += 1
    return n
first = ["tools", "rules", "q1"]
print(cached_prefix(first, ["tools", "rules", "q2"]), cached_prefix(["14:03", *first], ["14:04", *first]))`, ["2 0","3 3","2 3","3 0"], 0, "A different first part makes everything behind it worthless for the cache."],
  ["o", `import asyncio
closed = []
async def stream():
    try:
        for t in "abcdef":
            await asyncio.sleep(0); yield t
    finally: closed.append(True)
async def main():
    got, s = [], stream()
    async for t in s:
        got.append(t)
        if t == "c": break
    await s.aclose()
    print(got, closed)
await main()`, ["['a', 'b', 'c', 'd', 'e', 'f'] [True]","['a', 'b', 'c'] []","['a', 'b', 'c'] [True]","['a', 'b'] [True]"], 2, "aclose runs the finally: there the connection is closed."],
  ["o", `from typing import Protocol, runtime_checkable
@runtime_checkable
class LLM(Protocol):
    def ask(self, q: str) -> str: ...
class Fake:
    def ask(self, q): return "yes"
class Broken: pass
print(isinstance(Fake(), LLM), isinstance(Broken(), LLM), Fake.__mro__[1].__name__)`, ["True False LLM","True False object","True True object","False False object"], 1, "The fake need not inherit from the Protocol."],
  ["o", `history = [("user", 30), ("assistant", 200), ("user", 40), ("assistant", 150), ("user", 20)]
def fit(history, limit):
    kept, total = [], 0
    for role, n in reversed(history):
        if total + n > limit: break
        kept.append((role, n)); total += n
    kept.reverse()
    while kept and kept[0][0] != "user": kept.pop(0)
    return kept
print(fit(history, 230))`, ["[('user', 30), ('assistant', 200)]","[('assistant', 150), ('user', 20)]","[('user', 40), ('assistant', 150), ('user', 20)]","[('user', 30), ('user', 40), ('user', 20)]"], 2, "20 + 150 + 40 = 210 still fits. The 200 before it does not."],
  ["o", `import asyncio
async def slow(): await asyncio.sleep(5)
async def main():
    try:
        async with asyncio.timeout(0.01): await slow()
    except TimeoutError as e: print(type(e).__name__)
await main()`, ["TimeoutError","CancelledError","asyncio.TimeoutError","None"], 0, "The limit holds for the whole block, however many attempts happen in it."],
  ["o", `def finish(stop_reason, text):
    match stop_reason:
        case "end_turn": return text
        case "max_tokens": return text + " […]"
        case "refusal": return "I can't help with that."
        case None: return "(broken off)"
        case other: return f"unexpected: {other}"
print(finish("max_tokens", "The parcel"), finish(None, "The"), finish("tool_use", ""), sep=" / ")`, ["The parcel / The / unexpected: tool_use","The parcel […] / (broken off) / None","The parcel […] / The / I can't help with that.","The parcel […] / (broken off) / unexpected: tool_use"], 3, "None means: the stream ended before the reason came."],
  ["t", "How does an LLM API differ from an ordinary HTTP API, and what follows for your code?", "It is slow, so I use async clients and streaming. It costs money per token, so I log usage, calculate costs per feature and stop at a budget. It is often overloaded, so I rely on retries with growing pauses, a semaphore and an honest message at the end. It is not deterministic, so I test with sets of examples instead of one expected string. It keeps no state, so I send the history each time and must shorten it. And an answer may be cut off or refused with status 200, so I check the stop reason before I use the text."],
  ["t", "Which errors of an LLM API do you repeat, and how?", "I repeat what passes: 429, 500, 502, 503, 504, 529 and broken connections. I wait with growing pauses and a random part, and if the server sends retry-after, I obey it. I do not repeat 400, 401, 403 and 404, since they are mistakes in the request. The SDKs do this already, so I only set max_retries and timeout and write no second loop, because loops multiply. The timeout holds per attempt, so I put a total limit around it. For calls that trigger actions I make sure that a repetition does no harm."],
  ["t", "How does streaming work technically, and what has to be considered?", "The server sends server-sent events over an HTTP response that stays open: a start with the input tokens, many small pieces of text, and at the end stop reason and output tokens. Network chunks do not match events, so one buffers until the empty line; the SDK does that. In my service I pass the pieces on, for example by StreamingResponse. I consider a break in the middle, that is, half a text without a stop reason, a customer who leaves, where I close the stream, proxies that buffer, and that the text can only be checked when it is complete."],
  ["t", "How do you keep the costs of an LLM feature under control?", "First I make them visible: usage, model and feature for each call, summed per customer and day. Then I limit: a budget checked before the call, maximum length of input, max_tokens, and a limit on repetitions and loops. After that I save: the smallest model that passes my evaluation, prompt caching by putting the fixed part first, shorter history, only relevant documents, and the batch interface for work that has time. I alarm on unusual growth and not only on the monthly sum, because an endless loop can use up a month in one night."],
  ["t", "What is prompt caching, and which mistakes make it useless?", "The provider keeps the processed beginning of a prompt for some minutes. Later requests with exactly the same beginning pay only a small part for it and start sooner; writing costs a little more. It compares byte for byte from the front, so everything that changes must stand at the end. Typical mistakes: the time or a request id in the system prompt, the name of the customer at the top, JSON with changing order of keys, tools in changing order, or a prompt below the minimum length. I check it by cache_read_input_tokens in usage."],
  ["t", "When do you write your own abstraction over LLM providers?", "As soon as more than one place in the code calls a model. I write a small Protocol with exactly what we use, an answer type of our own and one adapter per provider. That gives tests with fakes, one place for logging, budget and fallback, and makes a change possible. I do not try to cover all features of all providers, since that becomes an SDK of its own. A library or a gateway pays off with many models or teams. In any case the prompts need a new evaluation when the model changes, because the interface does not make models equal."],
  ["t", "Sync or async client: when do you use which?", "In a web service async, because the calls consist almost only of waiting; one process can wait for hundreds of answers, whereas threads would be blocked for seconds each. Then I need a semaphore against too many calls at once and must not have blocking code in the event loop. In scripts, notebooks and simple workers the synchronous client is easier and enough. A synchronous client in an async def endpoint would be a mistake, since it stops the whole loop for the duration of the call. Work that has time goes into a queue or into the batch interface."],
  ["t", "What do you log for each LLM call, and what not?", "I log the time, the feature, the model name, the version of the prompt, the tokens of input, output and cache, the calculated cost, the time to the first token and in total, the stop reason, the number of attempts and the request id of the provider. With that I can explain costs, latency and complaints. The texts of customers do not belong in ordinary logs; if I need them for evaluation, they go into a separate store with access control, a retention period and removed personal data. Keys never appear in logs."],
  ["t", "How do you deal with a conversation that becomes too long?", "The model has a limit, and long before that the costs and the time rise, since everything is sent each time. I count tokens and keep the rules and the latest messages, cutting so that the list begins with a user message and calls of tools stay together with their results. Older parts I replace by a summary, or I store facts separately and add only those that are needed. Some providers offer compaction on the server. I weigh it against the prompt cache: each change at the front makes the cache worthless, so I cut seldom and then a larger piece."],
  ["t", "What do you consider about privacy when a service uses an external LLM?", "The texts leave the company, so I clarify the contract, the region, how long the provider keeps the data and whether they are used for training. I send only what the task needs and remove or replace names, addresses and numbers. Customers are informed, and deletion must also cover stored conversations and logs. Keys lie in the secret store, separately per environment and with limits. For especially sensitive data a model in one's own cloud or on one's own hardware may be right. This belongs into the design before the first call."],
  ["c", "Text from blocks", "Write `read(message: dict) -> str`. Join the `text` of all blocks with `type == \"text\"`. Before that look at `message[\"stop_reason\"]`: with `\"end_turn\"` return the text; with `\"max_tokens\"` raise `CutOff` with the text so far as `.text`; with `\"refusal\"` raise `Refused`; with anything else raise `ValueError`. If there is no text although it ended with `end_turn` raise `ValueError` too. Write the exception classes as well.", `class CutOff(Exception): pass
class Refused(Exception): pass

def read(message):
    return message["content"][0]["text"]`, `ok = {"stop_reason": "end_turn", "content": [{"type": "thinking", "thinking": "…"}, {"type": "text", "text": "In "}, {"type": "text", "text": "Kiel."}]}
assert read(ok) == "In Kiel."
try: read(ok | {"stop_reason": "max_tokens"})
except CutOff as e: assert e.text == "In Kiel."
else: assert False, "cut off must not look complete"
try: read({"stop_reason": "refusal", "content": []})
except Refused: pass
else: assert False
for m in [ok | {"stop_reason": "tool_use"}, {"stop_reason": "end_turn", "content": []}, ok | {"stop_reason": None}]:
    try: read(m)
    except ValueError: pass
    else: assert False, m["stop_reason"]`, `class CutOff(Exception):
    def __init__(self, text):
        super().__init__("cut off")
        self.text = text

class Refused(Exception): pass

def read(message):
    text = "".join(b["text"] for b in message["content"] if b["type"] == "text")
    match message["stop_reason"]:
        case "end_turn":
            if not text: raise ValueError("no text")
            return text
        case "max_tokens": raise CutOff(text)
        case "refusal": raise Refused()
        case other: raise ValueError(f"unexpected stop reason {other}")`],
  ["c", "Retry with respect", "Write `async def call(fn, *, retries=2, sleep)`. `await fn()` may raise `ApiError(status, retry_after)`. Repeat the statuses 429, 500, 503, 529 at most `retries` times. Before the n-th repetition (n = 0, 1, …) wait with `await sleep(...)`: `retry_after` if it is not None, otherwise `min(8, 0.5 * 2 ** n)`. Raise other errors, and the last one, unchanged. If `retry_after` is larger than 30, do not wait but raise the error at once.", `class ApiError(Exception):
    def __init__(self, status, retry_after=None): self.status, self.retry_after = status, retry_after

async def call(fn, *, retries=2, sleep):
    for n in range(retries):
        try: return await fn()
        except ApiError: await sleep(1)`, `async def run(script, **kw):
    slept, calls, script = [], [], list(script)
    async def fn():
        calls.append(1); step = script.pop(0)
        if isinstance(step, Exception): raise step
        return step
    async def sleep(s): slept.append(s)
    try: result = await call(fn, sleep=sleep, **kw)
    except ApiError as e: result = e.status
    return result, len(calls), slept
E = ApiError
assert await run(["yes"]) == ("yes", 1, [])
assert await run([E(529), E(500), "yes"]) == ("yes", 3, [0.5, 1.0])
assert await run([E(429, 7), "yes"]) == ("yes", 2, [7])
assert await run([E(429, 0), "yes"]) == ("yes", 2, [0]), "0 seconds is a value too"
assert await run([E(400), "yes"]) == (400, 1, [])
assert await run([E(503)] * 5) == (503, 3, [0.5, 1.0]), "do not sleep after the last attempt"
assert await run([E(429, 600), "yes"]) == (429, 1, []), "nobody waits ten minutes"
assert await run([E(500)] * 7 + ["yes"], retries=7) == ("yes", 8, [0.5, 1, 2, 4, 8, 8, 8])`, `class ApiError(Exception):
    def __init__(self, status, retry_after=None): self.status, self.retry_after = status, retry_after

RETRY = {429, 500, 503, 529}

async def call(fn, *, retries=2, sleep):
    for n in range(retries + 1):
        try:
            return await fn()
        except ApiError as e:
            if e.status not in RETRY or n == retries:
                raise
            wait = min(8, 0.5 * 2 ** n) if e.retry_after is None else e.retry_after
            if wait > 30:
                raise
            await sleep(wait)`],
  ["c", "Server-sent events", "Write the generator `events(chunks)`. `chunks` is an iterable of `bytes` in any pieces. An event ends with an empty line; line ends may be `\\n` or `\\r\\n`. Give a tuple `(name, data)` for each event: `name` from the line `event:` (default `\"message\"`), `data` from the `data:` lines joined with `\"\\n\"`. Remove one blank after the colon if there is one. Lines that begin with `:` are comments. Events without a `data:` line are left out, and so is an unfinished event at the end. A letter such as ü may be split over two chunks.", `def events(chunks):
    for chunk in chunks:
        for line in chunk.decode().split("\\n"):
            if line.startswith("data:"):
                yield "message", line[5:]`, `assert list(events([b"event: ping\\ndata: 1\\n\\ndata: 2\\n\\n"])) == [("ping", "1"), ("message", "2")]
raw = "event: delta\\r\\ndata: Grüße\\r\\ndata:  aus Köln\\r\\n\\r\\n: comment\\n\\nevent: empty\\n\\ndata: end\\n\\ndata: unfinished".encode()
want = [("delta", "Grüße\\n aus Köln"), ("message", "end")]
assert list(events([raw])) == want
for size in (1, 2, 3, 7, 20):
    assert list(events([raw[i:i + size] for i in range(0, len(raw), size)])) == want, size
assert list(events([])) == [] and list(events([b"\\n\\n\\n"])) == []
g = events(iter([b"data: a\\n\\n", b"data: b\\n\\n"]))
assert next(g) == ("message", "a"), "an event comes as soon as it is complete"`, `def events(chunks):
    buffer, name, data = b"", "message", []
    for chunk in chunks:
        buffer += chunk
        while b"\\n" in buffer:
            line, buffer = buffer.split(b"\\n", 1)
            line = line.removesuffix(b"\\r").decode()
            if not line:
                if data:
                    yield name, "\\n".join(data)
                name, data = "message", []
                continue
            field, _, value = line.partition(":")
            value = value.removeprefix(" ")
            if field == "event":
                name = value
            elif field == "data":
                data.append(value)`],
],
/* == end llm-sdk-python == */
};
