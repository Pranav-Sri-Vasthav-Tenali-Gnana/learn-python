import { lesson } from '../mk.js';
export default {
/* == iterator-protocol == */
'iterator-protocol': lesson({
  learn: ['Explain the iterator protocol (__iter__, __next__, StopIteration)', 'Tell iterables from iterators', 'Translate a for loop into explicit protocol calls', 'Write reusable iterable classes', 'Use iter(callable, sentinel) and the __getitem__ fallback', 'Avoid exhausted-iterator bugs'],
  met: ['Protocol', 'Reuse', 'Pitfalls'],
  boxes: [['able', 'Iterable', 'layers', 'has __iter__'], ['tor', 'Iterator', 'route', '__iter__ + __next__'], ['next', 'next()', 'play', 'one item'], ['stop', 'StopIteration', 'x', 'exhausted']],
  extra: { loop: { k: 'chips', x: 500, y: 330, w: 860, l: 'for x in items:  IS REALLY', c: ['it = iter(items)', 'while True:', 'x = next(it)', 'except StopIteration: break'] } },
  steps: [
    { tag: 'SETUP', n: 'One protocol', h: 'One protocol behind every loop',
      p: ['`for` loops, comprehensions, `list()`, `sum()`, `zip()`, unpacking `a, b = pair`, `in` on non-containers, and `yield from` all use one small protocol. An **iterable** is anything with `__iter__` that returns an **iterator**; an **iterator** has `__next__` that returns the next item or raises **`StopIteration`** when done, and its `__iter__` returns itself.',
        'Learning this protocol turns many “magic” behaviours into obvious ones, and it is the foundation for generators, `itertools`, async iteration and lazy data pipelines.'],
      c: ['key', 'Iterable: __iter__ returns an iterator. Iterator: __next__ returns items, then raises StopIteration.'], on: ['able', 'tor'], note: 'iter(iterable) → iterator · next(iterator) → item … StopIteration', m: ['2 roles', '—', '—'] },
    { tag: 'THEORY', n: 'for, expanded', h: 'Theory: what a for loop actually does',
      p: ['`for x in items: body` compiles to: call `iter(items)` once to get an iterator, then repeatedly call `next()` on it, binding the result to `x` and running the body, until `next()` raises `StopIteration`, which the loop catches silently. You can see the bytecode in module “CPython Internals & Performance”: `GET_ITER` then `FOR_ITER`.',
        'So a loop never indexes anything and never needs a length. That is why you can loop over files (line by line), database cursors, network streams and infinite generators: they only need to produce the next item on request.'],
      c: ['key', 'for = iter() once, next() repeatedly, stop on StopIteration. No indexing, no length.'], on: ['next', 'stop'], o: { loop: { hl: [0, 1, 2, 3] } }, note: 'it = iter([1, 2]); next(it) → 1; next(it) → 2; next(it) → StopIteration', m: ['2 roles', 'expanded', '—'] },
    { tag: 'CONCEPT', n: 'Iterable vs iterator', h: 'Iterables can restart; iterators are single-use',
      p: ['A **list** is iterable but not an iterator: each `iter(lst)` creates a **new** list iterator with its own position, so you can loop over a list many times, and even in nested loops over the same list. A **file object**, a **generator** or a `map` object **is** an iterator: `iter(it) is it`, and once consumed it stays empty.',
        'Test: `iter(x) is x` is True for iterators and False for re-iterable containers. API advice: accept **iterables** as input (callers can pass lists, sets, generators), and document when you return a one-shot iterator.'],
      c: ['warn', 'Iterators (generators, files, map, zip) are single-use: a second loop sees nothing.'], on: ['able', 'tor'], note: 'g = (x for x in range(3)); list(g) → [0, 1, 2]; list(g) → []', m: ['2 roles', 'expanded', 'one-shot'] },
    { tag: 'SOLUTION', n: 'Reusable class', h: 'Writing a reusable iterable class',
      p: ['Wrong: a class whose `__iter__` returns `self` and keeps the position in `self` is an iterator: it works once, then is empty, and nested loops over it interfere. Right: make the class an **iterable** whose `__iter__` returns a **fresh** iterator each time, most simply by making `__iter__` a generator: `def __iter__(self): n = self.start\n    while n > 0: yield n; n -= 1`.',
        'The playground exercise “Iterable vs iterator” starts from the wrong version (`list(c)` twice gives `[3, 2, 1]` then `[]`) and tests that `zip(c, c)` works after your fix.'],
      c: ['tip', 'Make __iter__ a generator: each loop gets a fresh, independent iterator.'], on: ['able'], note: 'class Countdown:\n    def __iter__(self):\n        n = self.start\n        while n > 0: yield n; n -= 1', m: ['2 roles', 'expanded', 'reusable'] },
    { tag: 'CONCEPT', n: 'iter() extras', h: 'Two lesser-known forms of iter()',
      p: ['**`iter(callable, sentinel)`** calls `callable()` repeatedly until it returns `sentinel`: `for chunk in iter(lambda: f.read(8192), b""): process(chunk)` reads a file in fixed-size chunks without a manual while loop. Great for queues, sockets and paginated APIs too.',
        '**The `__getitem__` fallback**: if a class has no `__iter__` but has `__getitem__`, `iter()` creates an iterator that calls `obj[0]`, `obj[1]`, … until `IndexError`. It exists for old sequence types; write `__iter__` explicitly in new code, but knowing it explains why some old classes are iterable without `__iter__`.'],
      c: ['tip', 'iter(read_chunk, b"") turns a “call until sentinel” loop into a for loop.'], on: ['tor'], note: 'for chunk in iter(lambda: f.read(8192), b""): process(chunk)', m: ['2 roles', 'iter() forms', 'reusable'] },
    { tag: 'CONCEPT', n: 'Consumers', h: 'Things that consume iterators',
      p: ['Many built-ins **consume** an iterator: `list`, `tuple`, `set`, `sum`, `min`, `max`, `sorted`, `any`, `all`, `"".join`, `in` (it stops at the first match, but leaves the iterator partly consumed). `any`/`all` and `in` short-circuit, which is efficient with generators: `any(is_error(line) for line in huge_log)` stops at the first error.',
        'Partial consumption is a trap: after `5 in gen`, the generator has skipped everything up to and including 5. If you need to look ahead without consuming, use `itertools.tee` (with care: it buffers) or materialise into a list when the data is small.'],
      c: ['warn', 'x in iterator consumes items up to the match; later loops start after it.'], on: ['next'], bad: ['stop'], note: 'g = iter(range(10)); 5 in g → True; next(g) → 6', m: ['2 roles', 'iter() forms', 'consumed'] },
    { tag: 'THEORY', n: 'StopIteration rules', h: 'Theory: StopIteration inside generators (PEP 479)',
      p: ['Before Python 3.7, a `StopIteration` raised accidentally inside a generator (for example by calling `next()` on an empty iterator) silently ended the generator, hiding bugs. **PEP 479** changed this: a StopIteration escaping a generator body is converted into **RuntimeError**. Inside generators, write `return` to finish, and catch StopIteration around `next()` calls explicitly or use `next(it, default)`.',
        '`next(it, default)` returns the default instead of raising, the clean way to “take the first item if any”: `first = next((r for r in rows if r.ok), None)`.'],
      c: ['key', 'Use return to end a generator; use next(it, default) to avoid StopIteration surprises.'], on: ['stop'], note: 'first_ok = next((r for r in rows if r.ok), None)', m: ['2 roles', 'PEP 479', 'consumed'] },
    { tag: 'CONCEPT', n: 'Async iteration', h: 'The async version: __aiter__ and __anext__',
      p: ['Async code has a parallel protocol: `async for` calls `__aiter__` and awaits `__anext__`, which raises **`StopAsyncIteration`** at the end. It exists because getting the next item may require waiting (the next page of results, the next message from a queue or a websocket). Async generators (`async def` with `yield`) implement it for you.',
        'Same rules: async iterators are single-use, and async comprehensions (`[x async for x in stream]`) consume them. Module “Concurrency & asyncio” uses these for streaming LLM tokens and paginated API calls.'],
      c: ['tip', 'async for = __aiter__ + awaited __anext__ + StopAsyncIteration. Async generators implement it.'], on: ['tor'], note: 'async for msg in websocket: ...   ·   async def pages(): ... yield page', m: ['2 roles', 'PEP 479', 'async'] },
    { tag: 'CASE', n: 'Real use', h: 'Case: a paginated API as an iterable',
      p: ['Wrap pagination so callers just loop: `class Pages:\n    def __init__(self, client, query): ...\n    def __iter__(self):\n        cursor = None\n        while True:\n            page = self.client.search(self.query, cursor=cursor)\n            yield from page.items\n            cursor = page.next_cursor\n            if not cursor: return`.',
        'Callers write `for item in Pages(client, "python")` and never see cursors; `itertools.islice(Pages(...), 50)` fetches only as many pages as 50 items need. Because `__iter__` is a generator, the object is reusable: each loop restarts from the first page.'],
      c: ['tip', 'Hide pagination behind __iter__ + yield from: callers loop, and fetch only what they consume.'], on: ['able', 'tor', 'next'], note: 'for item in Pages(client, "python"): ...   ·   islice(Pages(client, q), 50)', m: ['2 roles', 'PEP 479', 'applied'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: the iterator protocol',
      table: [['Concept', 'Rule'], ['Iterable', '__iter__ returns a fresh iterator (reusable)'], ['Iterator', '__next__ + __iter__ returning self (single-use)'], ['for loop', 'iter() once, next() until StopIteration'], ['iter(f, sentinel)', 'call f until it returns sentinel'], ['next(it, default)', 'no StopIteration'], ['Async', '__aiter__ / __anext__ / StopAsyncIteration']],
      c: ['tip', 'Next: generators in depth.'], on: ['able', 'tor', 'next', 'stop'], note: 'Every loop is iter + next + StopIteration.', m: ['2 roles', 'PEP 479', 'applied'] },
  ],
  code: { title: 'PYTHON', src: `items = [10, 20, 30]
it = iter(items)
print(next(it), next(it), next(it), next(it, "done"))
print(iter(items) is items, iter(it) is it)    # list: iterable · it: iterator

class Countdown:
    def __init__(self, start):
        self.start = start
    def __iter__(self):                        # a generator: fresh iterator each time
        n = self.start
        while n > 0:
            yield n
            n -= 1

c = Countdown(3)
print(list(c), list(c), list(zip(c, c)))

gen = (x * x for x in range(5))
print(list(gen), list(gen))                    # second pass is empty

g = iter(range(10))
print(5 in g, next(g))                         # 'in' consumed 0..5

import io
f = io.BytesIO(b"abcdefghij")
print([chunk for chunk in iter(lambda: f.read(4), b"")])

rows = [{"ok": False}, {"ok": True, "id": 7}]
print(next((r for r in rows if r["ok"]), None))` },
  quiz: [
    ['Which is an iterator (single-use)?', ['[1, 2, 3]', '(x for x in range(3))', 'range(3)'], 1, 'Generators are iterators; lists and range are iterables.'],
    ['How do you end a generator?', ['raise StopIteration', 'return', 'break'], 1, 'PEP 479 turns escaping StopIteration into RuntimeError.'],
    ['iter(f, b"") does what?', ['Iterates over f', 'Calls f() until it returns b""', 'Raises TypeError'], 1, 'The two-argument form.'],
  ] }),
/* == end iterator-protocol == */
/* == generators-deep == */
'generators-deep': lesson({
  learn: ['Explain how a generator frame is suspended and resumed', 'Use send, throw and close', 'Get a generator’s return value', 'Delegate with yield from (and know what it forwards)', 'Write coroutine-style accumulators', 'Use generators for resource handling and cleanup'],
  met: ['States', 'Two-way', 'Delegation'],
  boxes: [['created', 'Created', 'flag', 'not started'], ['running', 'Running', 'play', 'executing'], ['suspended', 'Suspended', 'clock', 'at a yield'], ['closed', 'Closed', 'x', 'returned / raised']],
  extra: { api: { k: 'chips', x: 500, y: 330, w: 860, l: 'GENERATOR API', c: ['next(g) = g.send(None)', 'g.send(v) → value of yield', 'g.throw(exc) → raise at yield', 'g.close() → GeneratorExit', 'return v → StopIteration.value'] } },
  steps: [
    { tag: 'SETUP', n: 'Pausable functions', h: 'A generator is a pausable function',
      p: ['A function containing `yield` is a **generator function**: calling it does not run its body; it returns a **generator object** holding a suspended **frame** (local variables + position). Each `next(g)` resumes the frame until the next `yield`, hands out the yielded value, and suspends again, keeping all local state. When the body returns, the generator raises StopIteration and is closed.',
        'Run “Generator pausing” in the Visualizer: the generator object shows its state and the line it is paused at, and its locals survive between `next` calls.'],
      c: ['key', 'Calling a generator function creates a suspended frame; next() runs it to the next yield.'], on: ['created', 'suspended'], note: 'def countdown(n):\n    while n > 0: yield n; n -= 1\ng = countdown(3)   # nothing ran yet', m: ['created', '—', '—'] },
    { tag: 'THEORY', n: 'States', h: 'Theory: the four generator states',
      p: ['`inspect.getgeneratorstate(g)` reports one of: **GEN_CREATED** (not started), **GEN_RUNNING** (currently executing; only visible from inside), **GEN_SUSPENDED** (paused at a yield), **GEN_CLOSED** (finished or closed). The frame is available as `g.gi_frame` while not closed (`g.gi_frame.f_lineno` is the paused line, `gi_frame.f_locals` its variables).',
        'Generators are also the historical foundation of `asyncio`: coroutines were first built on generators (`yield from`), and `async def` coroutines today use the same suspend/resume machinery in CPython.'],
      c: ['key', 'CREATED → SUSPENDED ↔ RUNNING → CLOSED. The frame and locals persist while suspended.'], on: ['created', 'running', 'suspended', 'closed'], note: 'inspect.getgeneratorstate(g) → "GEN_SUSPENDED"  ·  g.gi_frame.f_locals → {"n": 2}', f: [['created', 'running', 'good', 'next'], ['running', 'suspended', 'good', 'yield'], ['suspended', 'running', 'good', 'next/send'], ['running', 'closed', 'good', 'return']], m: ['4 states', '—', '—'] },
    { tag: 'CONCEPT', n: 'send', h: 'send(): yield is an expression',
      p: ['`yield` is an **expression** whose value is whatever the caller passes with `g.send(value)`. `next(g)` is exactly `g.send(None)`. The first resume must be `next(g)` or `g.send(None)` (“priming”), because there is no paused `yield` yet to receive a value.',
        'This makes generators **two-way**: a running average that receives numbers and yields the current mean (`x = yield avg`), a parser that receives chunks, a state machine fed events. The “Generator send” example in the Playground shows the averager.'],
      c: ['tip', 'x = yield value: yield sends value out, then receives whatever send() passes in. Prime with next().'], on: ['suspended', 'running'], o: { api: { hl: [0, 1] } }, note: 'def averager():\n    total = n = 0; avg = None\n    while True:\n        x = yield avg; total += x; n += 1; avg = total / n', m: ['4 states', 'send', '—'] },
    { tag: 'CONCEPT', n: 'throw & close', h: 'throw() and close()',
      p: ['`g.throw(exc)` raises `exc` **at the paused yield** inside the generator; the generator can catch it and continue (yielding a value back) or let it propagate. `g.close()` throws **`GeneratorExit`** at the paused yield; the generator should not yield again (doing so raises RuntimeError); `finally` blocks run. Garbage-collected generators are closed automatically.',
        'That is how generator-based context managers (`@contextmanager`, module “Context Managers & Exceptions”) re-raise an exception from the `with` block inside your function, and how a pipeline can be shut down cleanly so `finally:` releases files or connections.'],
      c: ['key', 'throw raises an exception at the yield; close raises GeneratorExit there, running finally blocks.'], on: ['suspended', 'closed'], o: { api: { hl: [2, 3] } }, note: 'def worker():\n    try:\n        while True: job = yield\n    finally:\n        print("cleanup")     # runs on g.close()', m: ['4 states', 'two-way', '—'] },
    { tag: 'THEORY', n: 'Return value', h: 'Theory: generators can return a value',
      p: ['`return value` inside a generator ends it and sets `StopIteration.value` to `value`. A `for` loop discards it, but code that drives the generator manually can read it: `try: next(g) except StopIteration as e: result = e.value`. More usefully, **`result = yield from subgen()`** captures the sub-generator’s return value automatically.',
        'This lets a generator both **stream** intermediate items and **report** a final summary (for example, stream processed rows and return the count of errors).'],
      c: ['tip', 'return v in a generator → StopIteration.value; yield from captures it as an expression value.'], on: ['closed'], o: { api: { hl: [4] } }, note: 'def sub(): yield 1; return "summary"\ndef outer(): result = yield from sub(); print(result)', m: ['4 states', 'two-way', 'return'] },
    { tag: 'THEORY', n: 'yield from', h: 'Theory: what yield from forwards',
      p: ['`yield from subgen` (PEP 380) is far more than `for x in subgen: yield x`. It establishes a **transparent channel**: values yielded by `subgen` go straight to the caller; values the caller **sends** go straight into `subgen`; exceptions **thrown** in and `close()` are forwarded to `subgen`; and when `subgen` returns, its return value becomes the value of the `yield from` expression.',
        'For plain iteration (`yield from range(3)`, flattening nested structures) it is just shorter and faster. For two-way generators it is what makes delegation correct. Before `async`/`await`, asyncio coroutines were written with `yield from`.'],
      c: ['key', 'yield from forwards yields, sends, throws and close, and returns the subgenerator’s return value.'], on: ['running', 'suspended'], note: 'def flatten(x):\n    for item in x:\n        if isinstance(item, list): yield from flatten(item)\n        else: yield item', m: ['4 states', 'delegation', 'return'] },
    { tag: 'SOLUTION', n: 'Patterns', h: 'Useful generator patterns',
      p: ['**Lazy reading**: `def read_records(path):\n    with open(path) as f:\n        for line in f: yield parse(line)` (the file stays open only while consumed; closed when the generator finishes or is closed). **Infinite sequences**: IDs, timestamps, retry delays. **Recursive traversal**: `yield from` walking trees (directories, JSON, ASTs). **Batching**: yield lists of N items for bulk database inserts.',
        'Each keeps memory constant regardless of input size, because only the current item (or batch) exists at a time. That is the property behind streaming LLM output and processing logs too big for memory.'],
      c: ['tip', 'Generators give constant memory: read lazily, batch for bulk work, recurse with yield from.'], on: ['running'], note: 'def batched(it, n):\n    batch = []\n    for x in it:\n        batch.append(x)\n        if len(batch) == n: yield batch; batch = []\n    if batch: yield batch', m: ['4 states', 'delegation', 'patterns'] },
    { tag: 'PROBLEM', n: 'Pitfalls', h: 'Generator pitfalls',
      p: ['**Lazy errors**: a generator’s body (including argument validation) runs only on first `next()`, so `g = read("missing.txt")` succeeds and the FileNotFoundError appears later, far from the call. Validate eagerly in a normal wrapper function that then returns the generator. **Single use** (previous lesson). **Resources held while suspended**: a generator paused inside `with open(...)` keeps the file open until it is exhausted or closed; close abandoned generators explicitly.',
        '**Generators and threads**: a generator cannot be advanced by two threads at once (“generator already executing”, ValueError). Hand items over with a `queue.Queue` instead.'],
      c: ['warn', 'Generator bodies run lazily: validate arguments in a regular function before returning the generator.'], bad: ['created'], note: 'def read(path):\n    if not os.path.exists(path): raise FileNotFoundError(path)   # eager check\n    return _read(path)                                              # lazy generator', m: ['4 states', 'delegation', 'careful'] },
    { tag: 'CASE', n: 'Streaming', h: 'Case: streaming LLM tokens through a pipeline',
      p: ['In a RAG or chat service, the model client yields tokens; a generator filter can redact PII or stop at a stop-sequence; another accumulates the full text for logging while still yielding each token to the client: `def tee_text(tokens, sink):\n    parts = []\n    for t in tokens: parts.append(t); yield t\n    sink("".join(parts))`.',
        'FastAPI’s `StreamingResponse` accepts such a generator (or async generator) directly, so the user sees tokens as they arrive while the server keeps memory flat. This is the same pattern as your voice and RAG assistants, built from first principles.'],
      c: ['tip', 'Chain generators for streaming: transform, filter and tee tokens without buffering the whole answer.'], on: ['running', 'suspended'], note: 'StreamingResponse(redact(tee_text(model.stream(prompt), log_answer)))', m: ['4 states', 'delegation', 'streaming'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: generators in depth',
      table: [['Feature', 'Meaning'], ['yield', 'suspend and hand out a value'], ['send(v)', 'resume; yield expression evaluates to v'], ['throw(e)', 'raise e at the paused yield'], ['close()', 'GeneratorExit at the yield; finally runs'], ['return v', 'StopIteration.value; captured by yield from'], ['yield from', 'transparent two-way delegation']],
      c: ['tip', 'Next: itertools and lazy pipelines.'], on: ['created', 'running', 'suspended', 'closed'], note: 'A generator is a frame you can pause, feed and stop.', m: ['4 states', 'delegation', 'streaming'] },
  ],
  code: { title: 'PYTHON', src: `import inspect

def averager():
    total = count = 0
    avg = None
    while True:
        x = yield avg
        total += x
        count += 1
        avg = total / count

g = averager()
print(inspect.getgeneratorstate(g))
next(g)                                  # prime
print([g.send(v) for v in (10, 20, 60)], inspect.getgeneratorstate(g))

def worker():
    try:
        while True:
            job = yield
            print("  processing", job)
    except ValueError as e:
        print("  caught", e)
        yield "recovered"
    finally:
        print("  cleanup in finally")

w = worker(); next(w)
w.send("job-1")
print(w.throw(ValueError("bad job")))
w.close()
print(inspect.getgeneratorstate(w))

def sub():
    yield 1
    yield 2
    return "sub done"

def outer():
    result = yield from sub()
    print("  sub returned:", result)
    yield 3
print(list(outer()))

def flatten(x):
    for item in x:
        if isinstance(item, list):
            yield from flatten(item)
        else:
            yield item
print(list(flatten([1, [2, [3, 4]], 5])))` },
  quiz: [
    ['What does next(g) equal?', ['g.send(0)', 'g.send(None)', 'g.throw(None)'], 1, 'next is send(None).'],
    ['Why must a generator be primed before send(value)?', ['It is a convention', 'There is no paused yield yet to receive the value', 'send only works once'], 1, 'Start with next(g).'],
    ['What does yield from do that a for/yield loop does not?', ['Nothing', 'Forwards send/throw/close and returns the subgenerator’s value', 'Runs in parallel'], 1, 'PEP 380 delegation.'],
  ] }),
/* == end generators-deep == */
/* == itertools-pipelines == */
'itertools-pipelines': lesson({
  learn: ['Build lazy pipelines from generator expressions', 'Use itertools: chain, islice, takewhile, groupby, accumulate, product, pairwise, batched', 'Avoid the groupby sorting trap', 'Use tee safely', 'Measure memory: list vs generator', 'Compose pipelines that stop early'],
  met: ['Memory', 'Laziness', 'Tools'],
  boxes: [['src', 'Source', 'doc', 'file / API / range'], ['map', 'Transform', 'gear', 'map / genexp'], ['filt', 'Filter', 'filter', 'filter / takewhile'], ['group', 'Group', 'layers', 'groupby / batched'], ['sink', 'Sink', 'check', 'sum / list / write']],
  steps: [
    { tag: 'SETUP', n: 'Pipelines', h: 'Pipelines that never hold everything in memory',
      p: ['Chain lazy steps and each item flows through the whole pipeline before the next is read: `lines = open(path)` → `records = (parse(l) for l in lines)` → `errors = (r for r in records if r.level == "ERROR")` → `first_10 = islice(errors, 10)`. Nothing runs until the sink (`list`, a for loop, `sum`) pulls items, and it stops pulling after 10 errors.',
        'Memory stays constant whether the file is 1 KB or 100 GB. This is the Unix-pipe idea in Python, and `itertools` provides the standard building blocks.'],
      c: ['key', 'Lazy pipeline: each item flows through all steps; the sink pulls; stopping early stops reading.'], on: ['src', 'map', 'filt', 'sink'], f: [['src', 'map', 'good'], ['map', 'filt', 'good'], ['filt', 'group', 'good'], ['group', 'sink', 'good']], note: 'islice((r for r in map(parse, open(path)) if r.level == "ERROR"), 10)', m: ['O(1)', 'lazy', '—'] },
    { tag: 'THEORY', n: 'Memory', h: 'Theory: list vs generator memory',
      p: ['`[x * x for x in range(10**6)]` builds a list of a million ints: the list itself is about 8 MB of pointers plus the int objects (~28 bytes each), so well over 30 MB. `(x * x for x in range(10**6))` is a generator object of about 200 bytes regardless of size. `sys.getsizeof` shows the container sizes; `tracemalloc` (module “CPython Internals & Performance”) shows total allocation.',
        'Choose lists when you need random access, `len`, multiple passes or sorting; choose generators for one pass over large or unbounded data. The comprehension syntax is the same; only `[]` vs `()` changes.'],
      c: ['key', 'List comprehension: all items now (memory ∝ n). Generator expression: one at a time (constant memory).'], on: ['map'], note: 'sys.getsizeof([x for x in range(10**6)]) ≈ 8 MB   ·   sys.getsizeof((x for x in range(10**6))) ≈ 200 B', m: ['O(1)', 'lazy', '—'] },
    { tag: 'CONCEPT', n: 'Slicing & chaining', h: 'chain, islice, takewhile, dropwhile, compress',
      p: ['`chain(a, b, c)` iterates several iterables as one (and `chain.from_iterable(list_of_lists)` flattens one level). `islice(it, start, stop, step)` slices any iterator lazily (iterators cannot be indexed). `takewhile(pred, it)` yields while the predicate holds then stops; `dropwhile(pred, it)` skips the leading items that match, then yields the rest. `compress(data, selectors)` filters by a parallel iterable of booleans.',
        '`takewhile` is the lazy “stop when condition fails”: `takewhile(lambda r: r.date < cutoff, sorted_rows)` reads only the needed prefix of sorted data.'],
      c: ['tip', 'islice for slicing iterators; takewhile to stop at the first failing item.'], on: ['filt'], note: 'chain.from_iterable([[1, 2], [3]]) → 1 2 3   ·   islice(gen, 5)   ·   takewhile(lambda x: x < 10, nums)', m: ['O(1)', 'lazy', 'slice/chain'] },
    { tag: 'PROBLEM', n: 'groupby trap', h: 'The groupby trap: it groups consecutive items',
      p: ['`itertools.groupby(data, key)` groups **consecutive** items with equal keys, like the Unix `uniq` command. On unsorted data, `["a", "b", "a"]` produces **three** groups (`a`, `b`, `a`), not two. Sort by the same key first (`sorted(data, key=key)`) when you want SQL-like grouping, or use a `defaultdict(list)` if you do not need laziness.',
        'Second trap: each group is an iterator that shares the underlying iterator; advancing to the next group invalidates the previous one. Materialise groups you want to keep: `{k: list(g) for k, g in groupby(...)}`.'],
      c: ['warn', 'groupby only merges consecutive equal keys: sort first. Consume each group before moving on.'], bad: ['group'], note: '[k for k, _ in groupby("aabaa")] → ["a", "b", "a"]   ·   groupby(sorted(rows, key=f), key=f)', m: ['O(1)', 'lazy', 'groupby'] },
    { tag: 'CONCEPT', n: 'Aggregation', h: 'accumulate, pairwise, batched',
      p: ['`accumulate(nums)` yields running totals (or any binary function: `accumulate(prices, max)` for a running maximum). `pairwise(it)` (3.10) yields overlapping pairs `(a, b), (b, c)…`, ideal for differences between consecutive readings. `batched(it, n)` (3.12) yields tuples of up to n items, ideal for bulk inserts and API calls with batch limits.',
        'These replace index arithmetic (`for i in range(1, len(xs)): xs[i] - xs[i - 1]`), work on any iterable, and stay lazy.'],
      c: ['tip', 'accumulate = running totals; pairwise = consecutive pairs; batched = chunks of n (3.12).'], on: ['group'], note: 'list(accumulate([1, 2, 3])) → [1, 3, 6]   ·   pairwise("abc") → ab bc   ·   batched(rows, 500)', m: ['O(1)', 'lazy', 'aggregate'] },
    { tag: 'CONCEPT', n: 'Combinatorics', h: 'product, permutations, combinations',
      p: ['`product(a, b)` is the Cartesian product (nested loops in one expression; `product(range(3), repeat=2)` for grids); `permutations(it, r)` yields ordered arrangements; `combinations(it, r)` unordered selections; `combinations_with_replacement` allows repeats. All are lazy, which matters because their sizes explode (permutations of 12 items: 479 million).',
        'Use them for test-case generation, grid search of hyperparameters (`product(learning_rates, batch_sizes)`), and brute-force checks in interviews, always mindful of the count.'],
      c: ['tip', 'product replaces nested loops; combinations/permutations explode in size, so keep them lazy.'], on: ['map'], note: 'for lr, bs in product([1e-3, 1e-4], [16, 32]): train(lr, bs)', m: ['O(1)', 'lazy', 'combinatorics'] },
    { tag: 'PROBLEM', n: 'tee', h: 'tee: splitting an iterator, with a cost',
      p: ['`a, b = tee(it, 2)` gives two independent iterators over one source. Internally it **buffers** every item that one copy has seen and the other has not, so if one copy runs far ahead the buffer can grow to the whole input, defeating laziness. After calling tee, never use the original iterator again.',
        'If you need two passes over large data, either re-create the source (re-open the file, re-run the query) or compute both results in **one** pass (track count and sum together in a single loop).'],
      c: ['warn', 'tee buffers the gap between its copies; never touch the original iterator afterwards.'], bad: ['src'], note: 'a, b = tee(rows); avg = mean(a); spread = max(b) - min(b)   # buffers ALL rows', m: ['O(n)!', 'lazy', 'tee'] },
    { tag: 'SOLUTION', n: 'Generator functions', h: 'When to write your own generator step',
      p: ['Generator **expressions** are perfect for one-line map/filter steps. For anything with state (deduplicating, sessionising, parsing multi-line records, enforcing a rate) write a generator **function**: `def dedupe(it, key=None):\n    seen = set()\n    for x in it:\n        k = key(x) if key else x\n        if k not in seen: seen.add(k); yield x`.',
        'Small named steps compose into readable pipelines and are trivially unit-tested with lists: `assert list(dedupe([1, 1, 2])) == [1, 2]`. The playground exercise “lazy generator pipeline” tests that your pipeline stops reading an infinite source early.'],
      c: ['tip', 'Stateful steps → small named generator functions; test them with plain lists.'], on: ['map', 'filt'], note: 'pipeline = take(10, dedupe(errors(parse(read(path)))))', m: ['O(1)', 'lazy', 'composed'] },
    { tag: 'CASE', n: 'Log analysis', h: 'Case: top error types from a huge log',
      p: ['Goal: the 5 most common error types in a 20 GB log without loading it. `lines = open(path)`; `errors = (l for l in lines if " ERROR " in l)`; `types = (l.split(" ERROR ", 1)[1].split(":", 1)[0] for l in errors)`; `Counter(types).most_common(5)`. The Counter holds one entry per **type**, not per line, so memory stays small.',
        'This is the shape of most real data-processing scripts, and of interview questions like “process a file that doesn’t fit in memory”.'],
      c: ['key', 'Stream lines, filter lazily, aggregate into a small structure (Counter) at the end.'], on: ['src', 'filt', 'sink'], note: 'Counter(err_type(l) for l in open(path) if " ERROR " in l).most_common(5)', m: ['O(types)', 'lazy', 'applied'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: itertools and pipelines',
      table: [['Tool', 'Use'], ['genexp', 'lazy map/filter'], ['chain / islice', 'join / slice iterators'], ['takewhile / dropwhile', 'stop / skip by condition'], ['groupby', 'consecutive groups: sort first'], ['accumulate / pairwise / batched', 'running totals / pairs / chunks'], ['tee', 'split, but buffers'], ['Counter', 'small aggregate at the end']],
      c: ['tip', 'Next module: context managers and exceptions.'], on: ['src', 'map', 'filt', 'group', 'sink'], note: 'Pull-based, lazy, constant memory.', m: ['O(1)', 'lazy', 'applied'] },
  ],
  code: { title: 'PYTHON', src: `import sys
from itertools import chain, islice, takewhile, groupby, accumulate, pairwise, product, tee
from collections import Counter

print(sys.getsizeof([x * x for x in range(10**5)]), sys.getsizeof((x * x for x in range(10**5))))

print(list(chain.from_iterable([[1, 2], [3], [4, 5]])))
print(list(islice((n * n for n in range(10**9)), 5)))          # lazy: instant
print(list(takewhile(lambda x: x < 10, [1, 5, 9, 12, 3])))

print([k for k, _ in groupby("aabaa")])                         # consecutive only!
rows = [("a", 1), ("b", 2), ("a", 3)]
key = lambda r: r[0]
print({k: [v for _, v in g] for k, g in groupby(sorted(rows, key=key), key=key)})

print(list(accumulate([3, 1, 4, 1, 5])), list(accumulate([3, 1, 4, 1, 5], max)))
print([b - a for a, b in pairwise([10, 13, 19, 20])])
print(list(product([1e-3, 1e-4], [16, 32])))

try:
    from itertools import batched                                # Python 3.12+
    print(list(batched(range(7), 3)))
except ImportError:
    print("batched needs Python 3.12")

log = ["x ERROR Timeout: a", "x INFO ok", "x ERROR KeyError: b", "x ERROR Timeout: c"]
types = (l.split(" ERROR ", 1)[1].split(":", 1)[0] for l in log if " ERROR " in l)
print(Counter(types).most_common(2))` },
  quiz: [
    ['groupby on ["a","b","a"] gives how many groups?', ['2', '3', '1'], 1, 'Consecutive keys only.'],
    ['Why can tee use lots of memory?', ['It copies the source', 'It buffers items one copy has seen and the other has not', 'It is eager'], 1, 'Buffer grows with the gap.'],
    ['Best structure to find the top 5 error types in a 20 GB log?', ['Read all lines into a list', 'Stream lines and update a Counter', 'Sort the file'], 1, 'Constant memory per line, small aggregate.'],
  ] }),
/* == end itertools-pipelines == */
};
