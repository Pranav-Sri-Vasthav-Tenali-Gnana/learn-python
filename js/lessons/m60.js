import { lesson } from '../mk.js';

export default {
/* == llm-sdk-python == */
'llm-sdk-python': lesson({
  min: 44,
  learn: ["Call a language model through an SDK, synchronously and with asyncio","Read a response safely: blocks, stop reason, usage","Stream an answer and handle a stream that breaks","Know which errors to repeat, for how long, and which never","Calculate and limit costs, and use the prompt cache","Hide the provider behind a small interface of your own"],
  met: ["Input", "Operation", "Result"],
  boxes: [["app","Your service","server","knows the customer"],["sdk","The client","tool","retries, types"],["llm","The model","llm","stateless, slow, paid"],["net","The stream","layers","piece by piece"],["bill","The meter","dollar","tokens × price"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "A slow colleague", h: "What is different about this API?", 
      p: ["The parcel service gets a new helper: it answers customers’ questions in the chat. “Where is parcel 81?” The ideas behind language models are in the AI course. This module is about the **Python around them**, for a model is, seen from your code, an HTTP API: you send JSON, and you get JSON. You already know timeouts, retries, streaming and tests. But this API has some habits that no other one has, and most mistakes come from treating it like an ordinary one.",
          "It is **slow**: seconds instead of milliseconds, and sometimes minutes. It costs money **per call**, by length of input and output. It is often full, and then it says so with 429 or 529. The same question may give a different answer tomorrow. An answer can end in the middle and still arrive with status 200. And it **remembers nothing**: with each question you send the whole conversation again. These five habits decide how your code has to look, and we go through them one after the other."],
      c: ["key","An HTTP API that is slow, costs money per call, is often busy, varies, and remembers nothing."], on: ["app"], o: {"mem":{"l":"A slow colleague","c":["question 3 in the chat","the whole conversation is sent again","the model knows what was said before"],"hl":[2]}},
      f: [["app","mem","good","the whole conversation is sent again"]], note: "slow · paid · often full · never quite the same · without a memory", m: ["question 3 in the chat","the whole conversation is sent again","the model knows what was said before"], hub: [["ai","llm-apis"]] },
    { tag: "CONCEPT", n: "The first call", h: "What does a request look like?", 
      p: ["With the SDK of Anthropic one call is enough: `client.messages.create(model=…, max_tokens=…, messages=[…])`. `messages` is the list of the conversation, alternating `user` and `assistant`. `system` contains your rules, apart from the words of the customer. `max_tokens` is the upper limit for the answer, a safety net against costs. At OpenAI the same is called `client.responses.create(model=…, instructions=…, input=…)`. The names differ, the ideas are the same.",
          "Create the client **once** per process, not per request. It holds a pool of connections, and a new one costs a new TLS handshake each time. The key does not belong in the code: the client reads it from the environment, `ANTHROPIC_API_KEY`, and there it comes from your secret store. The names of models change every few months. So put the name in the configuration, note it with each answer, and look in the documentation before you copy an example from the internet, this one included."],
      c: ["key","One client per process, the key from the environment, the model name in the configuration."], on: ["sdk"], o: {"mem":{"l":"The first call","c":["Where is parcel 81?","messages.create(model, max_tokens, system, messages)","a Message object with typed fields"],"hl":[2]}},
      f: [["sdk","mem","good","messages.create(model, max_tokens, system, messages)"]], note: "client = AsyncAnthropic(timeout=30.0, max_retries=3)", m: ["Where is parcel 81?","messages.create(model, max_tokens, system, messages)","a Message object with typed fields"] },
    { tag: "THEORY", n: "The response", h: "Why is content a list?", 
      p: ["`message.content` is a **list of blocks**, not a string. A block of the type `text` contains words. Before it there may be a `thinking` block, and there may be a `tool_use` block if the model wants to call one of your functions. Whoever writes `message.content[0].text` gets an `AttributeError` one day, because the first block was another one. So go through the blocks and take those whose `type` is `text`. The SDK gives you Pydantic objects, and your editor knows all the fields.",
          "The second field that counts is `stop_reason`. `end_turn` means finished. `max_tokens` means **cut off in the middle**, with status 200 and no exception; such an answer must not be stored as if it were complete. `tool_use` asks you for something, `refusal` declines. The third is `usage`: how many tokens went in and out. Write it into the log for each call, together with the request id. Without that you can explain neither the bill nor a complaint."],
      c: ["key","Go through the blocks, check `stop_reason`, log `usage`. Never `content[0].text`."], on: ["llm"], o: {"mem":{"l":"The response","c":["max_tokens=300, a long answer","status 200, stop_reason=\"max_tokens\"","half an answer that looks whole"],"hl":[2]}},
      f: [["llm","mem","good","status 200, stop_reason=\"max_tokens\""]], note: "text = \"\".join(b.text for b in message.content if b.type == \"text\")", m: ["max_tokens=300, a long answer","status 200, stop_reason=\"max_tokens\"","half an answer that looks whole"],
      table: [["stop_reason","meaning","what you do"],["end_turn","finished","use it"],["max_tokens","cut off","larger limit, or mark it"],["tool_use","wants a function","call it, go on"],["refusal","declined","a friendly text of your own"]] },
    { tag: "CONCEPT", n: "Waiting", h: "Sync or async?", 
      p: ["A thread that waits eight seconds for a model does nothing for eight seconds. With forty threads your service answers five customers a second, and the processor is bored. That is exactly the case for which asyncio was made: `AsyncAnthropic` has the same methods, with `await`. A single process then waits for hundreds of answers at once. In FastAPI use the async client in `async def` endpoints. The synchronous one is right for scripts, for notebooks and for workers that do one thing after the other.",
          "With waiting made so cheap, a new danger appears: `asyncio.gather` over ten thousand mails sends ten thousand requests at the same moment. The provider answers most of them with 429. So put a **semaphore** in front: at most eight at the same time, for example. And for work that has time until tomorrow there is the **batch** interface: you hand in thousands of requests at once, get the results later, usually within hours, and pay half the price."],
      c: ["key","Async for services, with a semaphore in front. Batch for everything that has time."], on: ["app"], o: {"mem":{"l":"Waiting","c":["10,000 mails, semaphore 8","eight on their way, the rest wait here","no storm of 429"],"hl":[2]}},
      f: [["app","mem","good","eight on their way, the rest wait here"]], note: "async with gate: message = await client.messages.create(...)", m: ["10,000 mails, semaphore 8","eight on their way, the rest wait here","no storm of 429"] },
    { tag: "PROBLEM", n: "Eight seconds", h: "Why do customers leave before the answer is there?", 
      p: ["A model writes word by word. Three hundred words need perhaps eight seconds. If you wait for the finished answer, the customer sees a spinning wheel for eight seconds and presses reload, which starts a second, equally expensive call. The first words, however, are often there after less than a second. So what counts for people is not the whole time but the **time to the first token**. The same answer feels quick if it appears while it is being written.",
          "There is a technical reason too. Long answers can take minutes. Proxies, load balancers and mobile networks cut a connection on which nothing happens for a minute. Then the work is paid for and the answer is lost. While streaming, something comes all the time. The SDK of Anthropic therefore refuses requests that are not streamed and that it expects to take longer than about ten minutes. So stream whenever a person is waiting, or whenever the answer may become long."],
      c: ["warn","Without streaming a person sees nothing for seconds, and long answers die in a proxy."], bad: ["net"], o: {"mem":{"l":"Eight seconds","c":["8 s until everything is there","nothing visible, reload, second call","streamed: the first words after a moment"],"hl":[2]}},
      f: [["net","mem","bad","nothing visible, reload, second call"]], note: "0.0 s ask … 0.7 s first word … 8.0 s last word", m: ["8 s until everything is there","nothing visible, reload, second call","streamed: the first words after a moment"] },
    { tag: "SOLUTION", n: "Streaming", h: "What arrives on the wire?", 
      p: ["The server sends **server-sent events**: lines with `event:` and `data:`, and an empty line after each event. First `message_start` with the input tokens, then many `content_block_delta` with a few letters each, and at the end `message_delta` with the stop reason and the output tokens. The network cuts these lines wherever it likes. Our program `llm_stream.py` therefore collects bytes in a buffer and only takes out an event when the empty line has come. The SDK does the same for you.",
          "With the SDK it reads like this: `async with client.messages.stream(…) as stream`, then `async for text in stream.text_stream`, and in the end `await stream.get_final_message()` with everything that belongs to it. Three things are left to you. The stream can **break** in the middle: then you have half a text and no stop reason. The customer can **leave**: then end the `async with`, and the connection closes and generation stops. And you can only check the text when it is complete, so show it, but act on it only afterwards."],
      c: ["key","Events with an empty line between them. Text comes at once, `stop_reason` and `usage` only at the end."], on: ["net"], o: {"mem":{"l":"Streaming","c":["bytes: …\"cel i ¦ s \"}}\\n\\n…","buffer until the empty line","one whole event: \"cel is \""],"hl":[2]}},
      f: [["net","mem","good","buffer until the empty line"]], note: "async for text in stream.text_stream: await send(text)", m: ["bytes: …\"cel i ¦ s \"}}\\n\\n…","buffer until the empty line","one whole event: \"cel is \""] },
    { tag: "CONCEPT", n: "Trying again", h: "Which errors do you repeat?", 
      p: ["Two kinds must be kept apart. **Their** fault or a moment’s crowd: 429 for too many requests, 500 and 503, 529 for overloaded, and broken connections. These pass, so repeat them. **Your** fault: 400 for a wrong field, 401 for a wrong key, 404 for an unknown model. Repeating changes nothing and only hides the mistake. The SDK already does this: by default it repeats two times, with growing pauses and a little chance in them, and it obeys the header `retry-after`.",
          "So do not write a loop of your own around it. Two loops multiply: three times three are nine attempts, and in a crisis you make the crowd worse. Rather set `max_retries` and `timeout` deliberately, because the default of ten minutes is far too long for a chat. The timeout holds **per attempt**: 30 seconds with three repetitions can take two minutes. If somebody is waiting, put `asyncio.timeout` around everything. And after that show an honest sentence: “I am overloaded just now, please try again.”"],
      c: ["key","Repeat 429, 5xx and lost connections. Never 400, 401, 404. And only one loop, that of the SDK."], on: ["sdk"], o: {"mem":{"l":"Trying again","c":["529, then 429 with retry-after: 7","wait half a second, then seven","the third attempt answers"],"hl":[2]}},
      f: [["sdk","mem","good","wait half a second, then seven"]], note: "AsyncAnthropic(timeout=30.0, max_retries=3)   # up to four attempts of 30 s each", m: ["529, then 429 with retry-after: 7","wait half a second, then seven","the third attempt answers"] },
    { tag: "THEORY", n: "The bill", h: "What does an answer cost?", 
      p: ["You pay per **token**, a piece of a word. In English a token is very roughly four characters. Input and output have different prices, and output costs about five times as much. In December 2026 Claude Opus 5.6 costs 4 dollars per million input tokens and 20 per million output tokens, Haiku 5.5 only 0.10 and 0.50. An answer with 8,200 tokens in and 300 out costs 3.9 cents with Opus, and a tenth of a cent with Haiku. With 100,000 answers a month these are 3,880 dollars or 97.",
          "Look where the money goes: here 85 % is **input**, for the rules and the conversation are sent again each time. Three levers follow. Take the smallest model that does the task well enough; measure that with examples, as the last lesson shows. Shorten what you send, above all old parts of the conversation. And use the **prompt cache**, the next step. Count tokens with `client.messages.count_tokens`, and not with a foreign library: each family of models cuts words differently."],
      c: ["key","Cost = input × price + output × price. In chats the input is usually the larger part."], on: ["bill"], o: {"mem":{"l":"The bill","c":["8,200 tokens in, 300 out","Opus 5.6: 0.0328 + 0.0060 dollars","3.9 cents per answer"],"hl":[2]}},
      f: [["bill","mem","good","Opus 5.6: 0.0328 + 0.0060 dollars"]], note: "cost = (tokens_in * 4 + tokens_out * 20) / 1_000_000", m: ["8,200 tokens in, 300 out","Opus 5.6: 0.0328 + 0.0060 dollars","3.9 cents per answer"] },
    { tag: "CONCEPT", n: "The prompt cache", h: "Why pay for the same rules 100,000 times?", 
      p: ["The beginning of your requests is always the same: tools, rules, examples. With `cache_control` the provider keeps this **beginning** ready. Writing it costs 1.25 times the normal price, reading it only a tenth or less; on Opus 5.6 it is a twentieth. The entry lives for five minutes and is renewed with each use. In our example 8,000 of 8,200 tokens come from the cache, and the answer costs 0.84 cents instead of 3.9. It also begins sooner.",
          "The condition is strict: the beginning must be **the same, byte for byte**. One clock time in the first line of the rules, `Now it is 14:03:22`, and nothing is ever found in the cache. The same happens with a customer’s name at the top, with JSON whose keys change their order, or with tools that are sorted differently each time. So first everything fixed, then the conversation, and what changes at the very end. Check it: `usage.cache_read_input_tokens` must be larger than zero from the second call on."],
      c: ["key","The fixed part first and byte for byte the same, what changes at the end. Then check `cache_read_input_tokens`."], on: ["bill"], o: {"mem":{"l":"The prompt cache","c":["“It is 14:03:22” in line 1 of the rules","every beginning is new","cache_read_input_tokens = 0, full price"],"hl":[2]}},
      f: [["bill","mem","good","every beginning is new"]], note: "system=[{\"type\": \"text\", \"text\": RULES, \"cache_control\": {\"type\": \"ephemeral\"}}]", m: ["“It is 14:03:22” in line 1 of the rules","every beginning is new","cache_read_input_tokens = 0, full price"] },
    { tag: "PROBLEM", n: "The night", h: "How do 40 dollars become 4,000?", 
      p: ["A job is to summarise mails. One mail makes the program fall over, the queue delivers it again, and each time the model is asked first and the crash comes afterwards. All night long. Or a customer lets a script ask your chat ten thousand times. Or an agent goes round in circles. With an ordinary API you would notice high load. Here you notice the **bill**, days later. An alarm at the provider is the last net, but not the first.",
          "So a meter belongs in your own code. Check **before** each call whether the budget is used up, per customer and per day, and add up afterwards from `usage`. Our program shows a subtle point: the limit is 10 cents, and 15.5 are spent, since four calls were already under way when the limit was reached. If that is not good enough, reserve the largest possible cost before the call and give back the rest after it. Write down the function too, “support” or “summary”: then you know what the money was for."],
      c: ["warn","Limit each customer, each day and each run, and check before the call. The bill comes too late."], bad: ["bill"], o: {"mem":{"l":"The night","c":["limit $0.10, four calls at the same time","all four have checked before anyone has paid","$0.1552 are spent"],"hl":[2]}},
      f: [["bill","mem","bad","all four have checked before anyone has paid"]], note: "meter.check(); message = await call(); meter.add(\"support\", model, message.usage)", m: ["limit $0.10, four calls at the same time","all four have checked before anyone has paid","$0.1552 are spent"] },
    { tag: "TRADE-OFF", n: "Another provider", h: "One interface for all of them?", 
      p: ["Next year another model may be better or cheaper. If `client.messages.create` stands in forty places, a change is a project. So write **one small interface of your own**, a `Protocol`: `ask(system, question, max_tokens)` gives an `Answer` with text, tokens, `finished` and the model’s name. Per provider there is an adapter that translates. Only what you really use belongs in it. This also makes tests easy: a fake of ten lines fulfils the same Protocol, and no test needs a key.",
          "The other way is a library that knows all providers, such as LiteLLM, or a gateway in your company through which all requests go. That saves work, and you get limits and logs in one place. The price: new features arrive later, and what makes one provider special gets lost, such as cache markers or thinking. And **exchanging** is never free: the same prompt behaves differently on another model. Only your own test set tells you whether the change is good."],
      c: ["key","A small Protocol of your own instead of the SDK in forty places. The prompt has to be tested again anyway."], on: ["sdk"], o: {"mem":{"l":"Another provider","c":["ClaudeStyle overloaded","Fallback tries ResponsesStyle","the same Answer type, another provider"],"hl":[2]}},
      f: [["sdk","mem","good","Fallback tries ResponsesStyle"]], note: "class LLM(Protocol): async def ask(self, system: str, question: str, max_tokens: int) -> Answer: ...", m: ["ClaudeStyle overloaded","Fallback tries ResponsesStyle","the same Answer type, another provider"],
      table: [["way","good","price"],["SDK directly","all features","tied to one"],["own Protocol","small, easy to test","you write adapters"],["library, gateway","many models, one place","features later"]] },
    { tag: "CASE", n: "One endpoint", h: "How does it all come together?", 
      p: ["`POST /chat` in FastAPI. First ordinary duties: who is it, how long may the text be, is there budget left? Then the conversation is loaded from the database, since the model remembers nothing. If it is too long, only the latest part and a summary are sent. The rules stand in front and are cached. Then the stream begins, and each piece goes on to the browser as an event. A `StreamingResponse` is enough for that. If the browser is gone, the generator ends and with it the call.",
          "Only when the stream is finished do you store: the answer, `stop_reason`, `usage`, the request id, the model and the duration. If it broke off, the part is marked as incomplete. Measure three times: to the first token, the total, and the time in your own code. And think of privacy: the text goes to another company. Which one, in which country, and for how long do they keep it? Leave out what the model does not need, for example the address, and write no customers’ texts into ordinary logs."],
      c: ["key","Check, load, stream, store at the end. And send only what the model needs."], on: ["app"], o: {"mem":{"l":"One endpoint","c":["the browser closes after 2 s","the generator ends, the async with closes the stream","no more tokens are written"],"hl":[2]}},
      f: [["app","mem","good","the generator ends, the async with closes the stream"]], note: "identity → budget → history → stream → stop_reason, usage, request id", m: ["the browser closes after 2 s","the generator ends, the async with closes the stream","no more tokens are written"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["One client per process, async in services, with a semaphore. Go through blocks instead of `content[0].text`. Check `stop_reason`, because half an answer also has status 200. Stream when somebody waits. Leave repeating to the SDK, and set the timeout yourself. Log `usage` for each call, calculate the price from it, and stop when the budget is used up. Put what is fixed at the beginning of the prompt, so that the cache works. And hide the SDK behind a small interface.",
          "In an interview you are often asked: “How would you build an LLM feature?” Do not begin with the prompt, begin with these habits: slow, paid, limited, varying, without a memory. For each you have an answer now. One of them is still open: the answer is text, but your program needs data, a number, a date, a choice out of four. How you get from words to a Pydantic object, reliably and with a plan for when it fails, is shown in the next lesson."],
      c: ["key","Slow: stream. Paid: meter and cache. Full: retry. Cut off: `stop_reason`. Forgetful: send the history."], on: ["sdk"], o: {"mem":{"l":"The rules","c":["“How would you build an LLM feature?”","five habits, five answers","you sound like someone who has operated one"],"hl":[2]}},
      f: [["sdk","mem","good","five habits, five answers"]], note: "stream · meter · cache · retry · stop_reason · history · small interface", m: ["“How would you build an LLM feature?”","five habits, five answers","you sound like someone who has operated one"] },
  ],
  code: { title: 'PYTHON', name: "llm_retry.py", src: `import asyncio, random

class ApiError(Exception):
    def __init__(self, status, retry_after=None):
        super().__init__(f"status {status}"); self.status, self.retry_after = status, retry_after

class FakeServer:
    """Answers from a script. No network, no key, no cost."""
    def __init__(self, script): self.script, self.calls = list(script), 0
    async def post(self, body):
        self.calls += 1
        step = self.script.pop(0)
        if isinstance(step, Exception): raise step
        return {"content": [{"type": "text", "text": step}], "stop_reason": "end_turn"}

RETRY = {408, 409, 429, 500, 502, 503, 504, 529}
rng = random.Random(1)
slept = []
async def sleep(s): slept.append(round(s, 1))                     # a test does not really wait

async def create(server, body, *, max_retries=2):
    for attempt in range(max_retries + 1):
        try: return await server.post(body)
        except ApiError as e:
            if e.status not in RETRY or attempt == max_retries: raise
            wait = min(8, 0.5 * 2 ** attempt) * rng.uniform(0.75, 1)      # doubled each time, a little random
            await sleep(e.retry_after or wait)                    # the server knows better

async def main():
    s = FakeServer([ApiError(529), ApiError(429, retry_after=7), "Your parcel is in Kiel."])
    answer = await create(s, {"messages": []})
    print(answer["content"][0]["text"], "calls:", s.calls, "second wait:", slept[1])

    s = FakeServer([ApiError(400), "never reached"])
    try: await create(s, {})
    except ApiError as e: print(e, "- calls:", s.calls)           # our mistake: repeating does not help

    s = FakeServer([ApiError(500)] * 9)
    try: await create(s, {})
    except ApiError as e: print(e, "- calls:", s.calls)           # give up after three
await main()`, out: `Your parcel is in Kiel. calls: 3 second wait: 7
status 400 - calls: 1
status 500 - calls: 3
` },
  codes: [{ title: 'PYTHON', name: "llm_stream.py", src: `import asyncio, json

WIRE = [("message_start", {"message": {"usage": {"input_tokens": 420}}}),
        ("content_block_start", {"index": 0, "content_block": {"type": "text", "text": ""}}),
        *[("content_block_delta", {"index": 0, "delta": {"type": "text_delta", "text": t}}) for t in ["Your par", "cel is ", "in Kiel."]],
        ("content_block_stop", {"index": 0}),
        ("message_delta", {"delta": {"stop_reason": "end_turn"}, "usage": {"output_tokens": 9}}),
        ("message_stop", {})]

async def wire(cut=None):
    """The bytes of a server-sent-event stream, in awkward pieces, as a network delivers them."""
    raw = "".join(f"event: {e}\\ndata: {json.dumps({'type': e} | d)}\\n\\n" for e, d in WIRE).encode()
    for i in range(0, len(raw), 50):
        if cut and i > cut: raise ConnectionError("stream broken")
        await asyncio.sleep(0); yield raw[i:i + 50]

async def events(chunks):
    buffer = b""
    async for chunk in chunks:
        buffer += chunk
        while b"\\n\\n" in buffer:                                  # an event ends with an empty line, not with a chunk
            block, buffer = buffer.split(b"\\n\\n", 1)
            data = [l[5:] for l in block.split(b"\\n") if l.startswith(b"data:")]
            yield json.loads(b"\\n".join(data))

class Stream:
    def __init__(self, chunks): self.chunks, self.text, self.stop_reason, self.usage = chunks, "", None, {}
    async def text_stream(self):
        async for e in events(self.chunks):
            match e:
                case {"type": "content_block_delta", "delta": {"text": t}}: self.text += t; yield t
                case {"type": "message_start", "message": m}: self.usage |= m["usage"]
                case {"type": "message_delta"}: self.stop_reason = e["delta"]["stop_reason"]; self.usage |= e["usage"]

async def main():
    s = Stream(wire())
    print([t async for t in s.text_stream()])
    print(s.text, s.stop_reason, s.usage)
    s = Stream(wire(cut=450))
    try:
        async for _ in s.text_stream(): pass
    except ConnectionError as e: print(e, "- kept:", repr(s.text), "finished:", s.stop_reason)
await main()`, out: `['Your par', 'cel is ', 'in Kiel.']
Your parcel is in Kiel. end_turn {'input_tokens': 420, 'output_tokens': 9}
stream broken - kept: 'Your parcel is ' finished: None
` }, { title: 'PYTHON', name: "llm_cost.py", src: `import asyncio
from dataclasses import dataclass, field
from decimal import Decimal as D

# dollars per million tokens: input, read from the cache, output (December 2026; look them up, they change)
PRICE = {"claude-opus-5-6": (D(4), D("0.20"), D(20)), "claude-sonnet-5-6": (D(2), D("0.10"), D(10)), "claude-haiku-5-5": (D("0.10"), D("0.01"), D("0.50"))}

def cost(model, usage):
    """input_tokens are only the uncached ones. Writing to the cache costs 1.25 times the input price."""
    into, read, out = PRICE[model]
    return (usage.get("input_tokens", 0) * into + usage.get("cache_creation_input_tokens", 0) * into * D("1.25")
            + usage.get("cache_read_input_tokens", 0) * read + usage.get("output_tokens", 0) * out) / 1_000_000

plain = {"input_tokens": 8_200, "output_tokens": 300}
cached = {"input_tokens": 200, "cache_read_input_tokens": 8_000, "output_tokens": 300}
for model in PRICE: print(f"{model:18} plain \${cost(model, plain):.5f}   cached \${cost(model, cached):.5f}")

class BudgetExceeded(Exception): pass

@dataclass
class Meter:
    limit: D
    spent: D = D(0)
    by_feature: dict = field(default_factory=dict)
    def check(self):
        if self.spent >= self.limit: raise BudgetExceeded(f"\${self.limit} are used up")
    def add(self, feature, model, usage):
        c = cost(model, usage); self.spent += c
        self.by_feature[feature] = self.by_feature.get(feature, D(0)) + c

async def main():
    meter, gate, running, peak = Meter(D("0.10")), asyncio.Semaphore(4), 0, 0
    async def ask(i):
        nonlocal running, peak
        async with gate:                                          # at most four at the same time
            meter.check()                                         # before the call, not after it
            running += 1; peak = max(peak, running)
            await asyncio.sleep(0.001)
            running -= 1
            meter.add("summary" if i % 3 else "support", "claude-opus-5-6", plain)
    done = await asyncio.gather(*(ask(i) for i in range(20)), return_exceptions=True)
    print("at once:", peak, "- answered:", done.count(None), "- refused:", sum(isinstance(d, BudgetExceeded) for d in done))
    print("spent:", meter.spent, {k: str(v) for k, v in meter.by_feature.items()})
await main()`, out: `claude-opus-5-6    plain $0.03880   cached $0.00840
claude-sonnet-5-6  plain $0.01940   cached $0.00420
claude-haiku-5-5   plain $0.00097   cached $0.00025
at once: 4 - answered: 4 - refused: 16
spent: 0.1552 {'support': '0.0776', 'summary': '0.0776'}
` }, { title: 'PYTHON', name: "llm_provider.py", src: `import asyncio
from dataclasses import dataclass
from typing import Protocol

@dataclass(frozen=True)
class Answer:
    text: str; input_tokens: int; output_tokens: int; finished: bool; model: str

class LLM(Protocol):                                              # our own small interface, not the union of all SDKs
    name: str
    async def ask(self, system: str, question: str, max_tokens: int) -> Answer: ...

class Overloaded(Exception): pass

class ClaudeStyle:                                                # translates the shape of the Messages API
    name = "claude"
    def __init__(self, raw): self.raw = raw
    async def ask(self, system, question, max_tokens):
        r = await self.raw(system=system, messages=[{"role": "user", "content": question}], max_tokens=max_tokens)
        text = "".join(b["text"] for b in r["content"] if b["type"] == "text")      # other blocks may come first
        return Answer(text, r["usage"]["input_tokens"], r["usage"]["output_tokens"], r["stop_reason"] == "end_turn", r["model"])

class ResponsesStyle:                                             # translates the shape of the Responses API
    name = "openai"
    def __init__(self, raw): self.raw = raw
    async def ask(self, system, question, max_tokens):
        r = await self.raw(instructions=system, input=question, max_output_tokens=max_tokens)
        text = "".join(c["text"] for o in r["output"] if o["type"] == "message" for c in o["content"])
        return Answer(text, r["usage"]["input_tokens"], r["usage"]["output_tokens"], r["status"] == "completed", r["model"])

class Fallback:
    name = "fallback"
    def __init__(self, *models: LLM): self.models = models
    async def ask(self, *args):
        for m in self.models[:-1]:
            try: return await m.ask(*args)
            except Overloaded: print(f"  {m.name} is overloaded, next one")
        return await self.models[-1].ask(*args)

async def raw_claude(**kw):
    return {"model": "fake-a", "stop_reason": "max_tokens" if kw["max_tokens"] < 5 else "end_turn", "usage": {"input_tokens": 30, "output_tokens": 6},
            "content": [{"type": "thinking", "thinking": ""}, {"type": "text", "text": "In Kiel."}]}
async def raw_openai(**kw):
    return {"model": "fake-b", "status": "completed", "usage": {"input_tokens": 28, "output_tokens": 7},
            "output": [{"type": "reasoning"}, {"type": "message", "content": [{"type": "output_text", "text": "It is in Kiel."}]}]}
async def broken(**kw): raise Overloaded

async def main():
    for llm in [ClaudeStyle(raw_claude), ResponsesStyle(raw_openai), Fallback(ClaudeStyle(broken), ResponsesStyle(raw_openai))]:
        a = await llm.ask("You help customers.", "Where is parcel 81?", 200)
        print(llm.name, "->", a.text, a.output_tokens, a.finished)
    print("cut off:", not (await ClaudeStyle(raw_claude).ask("", "Where?", 2)).finished)
await main()`, out: `claude -> In Kiel. 6 True
openai -> It is in Kiel. 7 True
  claude is overloaded, next one
fallback -> It is in Kiel. 7 True
cut off: True
` }, { title: 'PYTHON', name: "llm_real.py", norun: true, src: `import anthropic                                                  # pip install anthropic
from anthropic import AsyncAnthropic

client = AsyncAnthropic(timeout=30.0, max_retries=3)              # one per process; credentials come from the environment

async def answer(question: str, history: list[dict]) -> str:
    try:
        async with client.messages.stream(
            model="claude-opus-5-6", max_tokens=4_000,
            output_config={"effort": "low"},                      # a short answer needs little thinking
            system=[{"type": "text", "text": RULES, "cache_control": {"type": "ephemeral"}}],     # the fixed part first
            messages=[*history, {"role": "user", "content": question}],
        ) as stream:
            async for text in stream.text_stream: await send_to_browser(text)
            message = await stream.get_final_message()
    except anthropic.RateLimitError: raise Busy()                 # the SDK has already tried several times
    except anthropic.BadRequestError as e: log.error("our mistake: %s", e.message); raise
    except anthropic.APIStatusError as e: log.error("status %s", e.status_code); raise Busy()
    except anthropic.APIConnectionError: raise Busy()

    log.info("llm", extra={"request": message._request_id, "stop": message.stop_reason, **message.usage.to_dict()})
    if message.stop_reason == "max_tokens": log.warning("cut off")
    if message.stop_reason == "refusal": return "I can't help with that."
    return "".join(b.text for b in message.content if b.type == "text")

# the same with OpenAI: another shape, the same ideas
from openai import AsyncOpenAI
openai = AsyncOpenAI(timeout=30.0, max_retries=3)
r = await openai.responses.create(model="gpt-6.2-sol", instructions=RULES, input=question, max_output_tokens=4_000)
print(r.output_text, r.usage.output_tokens)` }],
  quiz: [["The answer has status 200 and `stop_reason` is `max_tokens`. What do you have?",["A complete answer","An answer that is cut off","An error of the SDK"],1,"The limit was reached in the middle. No exception tells you."],["`cache_read_input_tokens` is always 0, although the rules are marked. What is a likely reason?",["The rules contain the present time","The answers are too long","The client is async"],0,"The cache compares the beginning byte for byte."],["Which error should be repeated?",["400","401","529"],2,"529 means overloaded and passes. 400 and 401 are your mistakes and stay."]],
  cheat: ["`client = AsyncAnthropic(timeout=30, max_retries=3)`: one per process, key from the environment.","Response: go through `content` blocks, check `stop_reason`, log `usage` and `_request_id`.","Stream: `async with client.messages.stream(...) as s: async for t in s.text_stream`, then `get_final_message()`.","Repeat 429, 5xx, 529 and lost connections (the SDK does it). Never 400, 401, 404.","The timeout holds per attempt. For the whole: `asyncio.timeout`.","Cost: (in × price + out × price) / 1,000,000. Batch interface: half the price, later.","Cache: fixed part first, byte for byte the same. Check `cache_read_input_tokens`.","Own `Protocol` + adapter per provider; a semaphore and a budget in front."],
}),
/* == end llm-sdk-python == */
};
