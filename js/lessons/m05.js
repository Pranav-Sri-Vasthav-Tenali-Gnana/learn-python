import { lesson } from '../mk.js';
export default {
/* == exception-groups == */
'exception-groups': lesson({
  learn: ['Explain why ExceptionGroup exists', 'Handle groups with except*', 'Raise and split exception groups', 'Handle errors from concurrent tasks (TaskGroup)', 'Design retry and fallback strategies', 'Validate many inputs and report all errors at once'],
  met: ['Groups', 'Concurrency', 'Strategy'],
  boxes: [['group', 'ExceptionGroup', 'layers', 'many errors'], ['star', 'except*', 'filter', 'handle by type'], ['tasks', 'TaskGroup', 'graph', 'concurrent failures'], ['retry', 'Retry / fallback', 'bolt', 'strategies']],
  steps: [
    { tag: 'SETUP', n: 'Many errors', h: 'When several things fail at once',
      p: ['A normal exception represents **one** failure. But concurrent code can have several tasks fail together, a validation pass can find ten invalid fields, and a cleanup routine can hit errors in several resources. Before Python 3.11, you had to pick one error and lose the rest, or invent a custom container.',
        '**PEP 654** (Python 3.11) added `ExceptionGroup` (a group of exceptions that is itself an exception) and the **`except*`** syntax to handle the members by type, plus `asyncio.TaskGroup`, which raises a group when several tasks fail.'],
      c: ['key', 'ExceptionGroup carries several exceptions at once; except* handles its members by type (3.11+).'], on: ['group'], note: 'raise ExceptionGroup("validation failed", [ValueError("age"), TypeError("email")])', m: ['many', '—', '—'] },
    { tag: 'THEORY', n: 'except*', h: 'Theory: how except* matches',
      p: ['`try: ... except* ValueError as eg: ... except* TypeError as eg: ...` works differently from `except`: **each** `except*` clause takes the **subgroup** of matching exceptions (`eg` is an ExceptionGroup containing only those), and **several clauses can run** for the same group. Anything not matched by any clause is re-raised as a smaller group automatically.',
        'Plain `except ValueError` does **not** catch an ExceptionGroup containing ValueErrors (the group is not a ValueError). You must use `except*` or catch `ExceptionGroup` and inspect `eg.exceptions`. Groups can nest (a group inside a group), and `except*` matches leaves at any depth.'],
      c: ['key', 'Each except* receives the matching subgroup; several clauses can run; unmatched members are re-raised.'], on: ['group', 'star'], note: 'except* ValueError as eg: print(eg.exceptions)\nexcept* TypeError as eg: ...', m: ['many', 'except*', '—'] },
    { tag: 'CONCEPT', n: 'Split', h: 'Building and splitting groups by hand',
      p: ['Create a group with a message and a list: `ExceptionGroup("3 rows invalid", errors)` (use `BaseExceptionGroup` if members may include non-Exception types). `eg.split(ValueError)` returns `(matching, rest)` subgroups (either may be None); `eg.subgroup(pred)` filters with a predicate. `except*` is built on `split`.',
        'This is useful outside concurrency: validate a whole form or CSV and raise **all** problems at once, instead of making the user fix one error per submission.'],
      c: ['tip', 'Collect errors in a list and raise ExceptionGroup to report all problems at once.'], on: ['group'], note: 'errors = [validate(r) for r in rows if ...]\nif errors: raise ExceptionGroup("invalid rows", errors)', m: ['many', 'split', '—'] },
    { tag: 'CONCEPT', n: 'TaskGroup', h: 'Errors from concurrent tasks',
      p: ['`async with asyncio.TaskGroup() as tg: tg.create_task(a()); tg.create_task(b())` waits for all tasks. If one fails, the TaskGroup **cancels the others** and, after they finish, raises an `ExceptionGroup` with every non-cancellation failure. That is structured concurrency: no task outlives its group and no error is lost.',
        'Compare `asyncio.gather(..., return_exceptions=False)`: the first exception propagates to the caller, other tasks keep running unsupervised, and their errors may be lost. With TaskGroup, handle failures with `except* TimeoutError:` / `except* ConnectionError:` around the `async with` block (module “Concurrency & asyncio” goes deeper).'],
      c: ['key', 'TaskGroup cancels siblings on failure and raises an ExceptionGroup of all failures: no lost errors.'], on: ['tasks', 'group'], note: 'try:\n    async with asyncio.TaskGroup() as tg: ...\nexcept* ConnectionError as eg: retry_later(eg)', m: ['many', 'split', 'structured'] },
    { tag: 'THEORY', n: 'Error taxonomy', h: 'Theory: transient vs permanent errors',
      p: ['Robust handling starts by classifying failures. **Transient**: may succeed if retried (timeouts, connection resets, 429 rate limits, 503 overloaded, deadlocks). **Permanent**: will fail again (validation errors, 404, permission denied, bugs). **Unknown outcome**: a timeout on a write may have succeeded on the server.',
        'Retry only transient errors, with back-off and jitter and a total time budget; never retry permanent errors; for unknown outcomes make the operation **idempotent** (an idempotency key, upsert by ID) before retrying. Encode the classification in your exception hierarchy (`RetryableError`), so the retry decorator (module “Decorators Inside Out”) can simply catch that base class.'],
      c: ['key', 'Classify: transient (retry with back-off), permanent (fail fast), unknown outcome (make idempotent first).'], on: ['retry'], note: 'class RetryableError(AppError): ...   @retry(exceptions=(RetryableError,), times=4)', m: ['many', 'split', 'classified'] },
    { tag: 'SOLUTION', n: 'Fallbacks', h: 'Fallbacks, timeouts and circuit breakers',
      p: ['**Fallback**: when a call fails, use a degraded alternative (cached data, a default, a cheaper model). **Timeout**: bound every external call (`requests.get(url, timeout=5)`, `asyncio.timeout(5)`); an unbounded wait is a hidden outage. **Circuit breaker**: after N consecutive failures, stop calling the dependency for a cool-down period and fail fast (or fall back), then allow a trial call; this stops your service drowning while a dependency is down.',
        'These are classic patterns from Michael Nygard’s “Release It!” and appear in every system design interview; in Python they are usually small decorators or context managers.'],
      c: ['tip', 'Every external call: timeout + classified retry + fallback; add a circuit breaker for flaky dependencies.'], on: ['retry'], note: 'with breaker("embeddings"):\n    vecs = embed(texts, timeout=5)\n# on BreakerOpen: use cached vectors', m: ['many', 'split', 'resilient'] },
    { tag: 'PROBLEM', n: 'Pitfalls', h: 'Pitfalls with groups and handlers',
      p: ['**Mixing `except` and `except*`** in one try statement is a SyntaxError. **`break`/`continue`/`return` inside `except*`** is not allowed. **Catching too broadly**: `except* Exception` swallows every member, including bugs. **Losing tracebacks**: when converting a group into a response, log `traceback.format_exception(eg)` so each member’s traceback is kept.',
        'And remember that libraries you call may now raise groups (asyncio TaskGroup, anyio, Trio); a plain `except ConnectionError` around them silently stops matching. Test failure paths, not just success paths.'],
      c: ['warn', 'Plain except does not match members of a group. Code around TaskGroup needs except* or ExceptionGroup handling.'], bad: ['star'], note: 'except ConnectionError: ...   # does NOT catch ExceptionGroup([ConnectionError()])', m: ['many', 'split', 'careful'] },
    { tag: 'CASE', n: 'Batch import', h: 'Case: a batch import that reports every bad row',
      p: ['Import 10,000 rows: validate each, collect `ValueError`s with `add_note(f"row {i}")`, import the valid rows, and at the end raise `ExceptionGroup("142 invalid rows", errors)` if any failed. The caller uses `except* ValueError as eg:` to write an error report (`for e in eg.exceptions: report(e.__notes__, e)`), while a `MemoryError` or a bug still propagates normally.',
        'Users get one complete report instead of fixing errors one at a time, and the code stays honest about what failed.'],
      c: ['tip', 'Collect per-row errors with notes, raise one group, handle with except* at the boundary.'], on: ['group', 'star'], note: 'except* ValueError as eg:\n    write_report([(e.__notes__, str(e)) for e in eg.exceptions])', m: ['many', 'split', 'applied'] },
    { tag: 'CONCEPT', n: 'Warnings', h: 'Warnings: the softer channel',
      p: ['Not every problem should stop execution. `warnings.warn("x is deprecated, use y", DeprecationWarning, stacklevel=2)` reports without raising; `stacklevel=2` points the message at the **caller’s** line. Warnings are filtered (DeprecationWarning is hidden by default except in `__main__` and test runners), can be turned into errors in tests (`-W error` or pytest’s `filterwarnings`), and are captured with `warnings.catch_warnings()`.',
        'Use warnings for deprecations and suspicious-but-legal usage in libraries; use logging for operational messages; use exceptions for failures.'],
      c: ['tip', 'warnings.warn(..., DeprecationWarning, stacklevel=2) for deprecations; turn warnings into errors in tests.'], on: ['retry'], note: 'warnings.warn("load() is deprecated; use read()", DeprecationWarning, stacklevel=2)', m: ['many', 'split', 'applied'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: exception groups and robust handling',
      table: [['Tool', 'Use'], ['ExceptionGroup', 'report several failures together'], ['except*', 'handle members by type; several clauses run'], ['split / subgroup', 'manual filtering'], ['TaskGroup', 'structured concurrency, no lost errors'], ['Classification', 'transient / permanent / unknown outcome'], ['Resilience', 'timeouts, retries, fallbacks, circuit breakers']],
      c: ['tip', 'Next module: object-oriented Python.'], on: ['group', 'star', 'tasks', 'retry'], note: 'Many failures, none lost.', m: ['many', 'split', 'applied'] },
  ],
  code: { title: 'PYTHON', src: `import asyncio

def validate(rows):
    errors = []
    for i, r in enumerate(rows):
        try:
            if not isinstance(r.get("age"), int):
                raise TypeError("age must be an int")
            if r["age"] < 0:
                raise ValueError("age must be >= 0")
        except (TypeError, ValueError) as e:
            e.add_note(f"row {i}: {r}")
            errors.append(e)
    if errors:
        raise ExceptionGroup(f"{len(errors)} invalid rows", errors)

rows = [{"age": 30}, {"age": -1}, {"age": "x"}, {"age": -5}]
try:
    validate(rows)
except* ValueError as eg:
    print("ValueErrors:", [(str(e), e.__notes__) for e in eg.exceptions])
except* TypeError as eg:
    print("TypeErrors:", [(str(e), e.__notes__) for e in eg.exceptions])

eg = ExceptionGroup("mixed", [ValueError(1), KeyError(2), ValueError(3)])
match, rest = eg.split(ValueError)
print(len(match.exceptions), rest.exceptions)

try:
    raise ExceptionGroup("g", [ConnectionError("down")])
except ConnectionError:
    print("not reached")
except ExceptionGroup as g:
    print("plain except missed it; caught the group:", g.exceptions)

async def ok():
    await asyncio.sleep(0.05); return "ok"
async def fails(msg):
    await asyncio.sleep(0.01); raise ConnectionError(msg)

async def main():
    try:
        async with asyncio.TaskGroup() as tg:
            tg.create_task(ok()); tg.create_task(fails("db")); tg.create_task(fails("cache"))
    except* ConnectionError as eg:
        print("TaskGroup failures:", sorted(str(e) for e in eg.exceptions))

await main()` },
  quiz: [
    ['Does except ValueError catch ExceptionGroup([ValueError()])?', ['Yes', 'No: use except* or catch ExceptionGroup', 'Only in 3.12'], 1, 'The group is not a ValueError.'],
    ['How many except* clauses can run for one group?', ['Only one', 'Several (one per matching type)', 'None'], 1, 'Each takes its subgroup.'],
    ['What does TaskGroup do when one task fails?', ['Ignores it', 'Cancels siblings and raises an ExceptionGroup', 'Restarts it'], 1, 'Structured concurrency.'],
  ] }),
/* == end exception-groups == */
/* == context-managers == */
'context-managers': lesson({
  min: 34,
  learn: ["Explain the with protocol step by step, including every way out of the block","Write context managers as classes and with @contextmanager","Decide whether __exit__ should suppress an exception","Manage a changing number of resources with ExitStack and hand them over","Say which managers can be used twice or nested","Write async context managers and use managers as decorators"],
  met: ["Input", "Operation", "Result"],
  boxes: [["enter","__enter__","play","switch on"],["body","with body","code","your code"],["exit","__exit__","check","switch off, always"],["exc","Exception?","bug","handed to __exit__"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Why with", h: "Who switches the kiln off?", 
      p: ["A pottery has a kiln that is controlled by Python: `kiln.on()`, then the firing program, then `kiln.off()`. One day a sensor fails in the middle, an exception flies out of the function, and the last line never runs. The kiln stays hot all night. The same thing happens, less visibly, with files that stay open, locks that are never released, transactions without an end and test settings that leak into the next test.",
          "`try/finally` solves it, but every caller has to remember it, every time. A **context manager** puts both halves into one object: switching on and switching off. The `with` statement then guarantees the second half, whether the block ends normally, by `return`, `break` or an exception. You use such objects every day: `open()`, `threading.Lock()`, `decimal.localcontext()`, `transaction.atomic()` in Django, `pytest.raises()`, `unittest.mock.patch()`. This lesson shows how they work and how you write your own."],
      c: ["key","A context manager is acquire and release in one object, and `with` guarantees the release."], on: ["enter"], o: {"mem":{"l":"Why with","c":["an exception in the middle of the firing","the with statement calls __exit__","the kiln is off"],"hl":[2]}},
      f: [["enter","mem","good","the with statement calls __exit__"]], note: "with heated(kiln, 1200): fire(pots)      # off afterwards, whatever happens", m: ["an exception in the middle of the firing","the with statement calls __exit__","the kiln is off"] },
    { tag: "THEORY", n: "Protocol", h: "What exactly does with do?", 
      p: ["For `with mgr as x:` Python first evaluates `mgr`. Then it looks up **both** methods, `__enter__` and `__exit__`, on the **type** and not on the instance, and complains at once if one is missing. Now it calls `__enter__()` and binds the **return value** to `x`. Then the block runs. If it ends without an error, `__exit__(None, None, None)` is called. If it raises, `__exit__` gets the three parts of the exception: type, value and traceback.",
          "So `x` is whatever `__enter__` returns, and that need not be the manager. `open()` returns the file, which is its own manager. But `with lock as x` gives `True`, and `decimal.localcontext()` gives the context. Forgetting `return self` in your own class is a popular mistake: `x` is then `None`. If `__enter__` itself raises, the block was never entered, so `__exit__` is **not** called: what `__enter__` had already acquired, it must release itself."],
      c: ["key","`as x` binds what `__enter__` returns. `__exit__` gets three Nones or the exception."], on: ["enter"], o: {"mem":{"l":"Protocol","c":["with Kiln() as x","x = type(mgr).__enter__(mgr)","x is the return value, not necessarily the kiln"],"hl":[2]}},
      f: [["enter","mem","good","x = type(mgr).__enter__(mgr)"]], note: "x = mgr.__enter__() → body → mgr.__exit__(None, None, None)  or  mgr.__exit__(type, value, traceback)", m: ["with Kiln() as x","x = type(mgr).__enter__(mgr)","x is the return value, not necessarily the kiln"] },
    { tag: "CONCEPT", n: "Class-based", h: "How do you write one as a class?", 
      p: ["A class with the two methods is all you need, no base class, no registration. `__enter__` acquires and returns what the caller needs, mostly `self`. `__exit__(self, exc_type, exc, tb)` releases. If you do not care about the exception, write `def __exit__(self, *exc_info)`. Give back nothing or `False`, so that exceptions go on. What the block has produced can be read afterwards: the name from `as` still exists after the block, only the resource behind it is closed.",
          "Choose a class when the manager has state to read afterwards, such as the seconds of a `Timer`, when it has further methods, such as `savepoint()` of a transaction, or when one object is used many times, such as a lock. Keep `__init__` cheap and without side effects: acquire in `__enter__`, or else a manager that is created but never entered leaves something open. `open()` breaks this rule for historical reasons: the file is open before `with` starts."],
      c: ["key","Acquire in `__enter__`, not in `__init__`. Return `self` if the caller needs the object."], on: ["enter"], o: {"mem":{"l":"Class-based","c":["with Timer() as t: fire()","__exit__ writes self.elapsed","t.elapsed can be read after the block"],"hl":[2]}},
      f: [["enter","mem","good","__exit__ writes self.elapsed"]], note: "def __exit__(self, exc_type, exc, tb): self.elapsed = perf_counter() - self.start", m: ["with Timer() as t: fire()","__exit__ writes self.elapsed","t.elapsed can be read after the block"] },
    { tag: "CONCEPT", n: "@contextmanager", h: "How do you write one with a generator?", 
      p: ["For a simple pair a class is a lot of text. `contextlib.contextmanager` makes a manager out of a generator function with **one** `yield`. What stands before the `yield` is the enter part, the value of the `yield` goes to `as`, what stands after it is the exit part. The generator pauses while the block runs, so local variables such as the old setting simply stay there. That makes “save, change, restore” three short lines.",
          "What happens when the block raises? The decorator calls `gen.throw(exc)`: the exception appears **at the yield** inside your function, as if the `yield` itself had raised. So it obeys the usual rules, and here lies the classic mistake. Without `try/finally` around the `yield` the rest of the function is skipped and the kiln stays on, and only in the case of an error, which nobody has tested. The module “Iteration & Generators” explains `throw` in detail."],
      c: ["warn","Put the `yield` into `try/finally`, or an exception in the block skips your cleanup."], on: ["enter"], o: {"mem":{"l":"@contextmanager","c":["ValueError in the block","gen.throw(ValueError) at the yield","finally runs, then the error goes on"],"hl":[2]}},
      f: [["enter","mem","good","gen.throw(ValueError) at the yield"]], note: "@contextmanager · def heated(kiln, t): kiln.on(t); try: yield kiln; finally: kiln.off()", m: ["ValueError in the block","gen.throw(ValueError) at the yield","finally runs, then the error goes on"] },
    { tag: "CONCEPT", n: "Suppressing", h: "When may __exit__ swallow an exception?", 
      p: ["If `__exit__` returns something **truthy**, the exception is gone, and the program goes on **after** the block. The rest of the block is not made up for. That is right only if ignoring this one error is the purpose: `with suppress(FileNotFoundError): os.remove(tmp)`. `pytest.raises` works like this too: it swallows the expected error and complains if none came. In a `@contextmanager` function you suppress by catching the exception at the `yield` and not raising it again.",
          "The danger is the accident. `return self.close()` at the end of `__exit__` hands over whatever `close` returns, and if that is a number of bytes, all errors disappear from now on. So write no `return` at all. And keep the block under `suppress` to **one** line: everything after the failing line is silently skipped. Since Python 3.12 `suppress` also takes matching errors out of an `ExceptionGroup`. Never swallow `KeyboardInterrupt` or `CancelledError`."],
      c: ["warn","A truthy return value from `__exit__` makes every exception disappear. Without intention: no `return`."], bad: ["exit"], o: {"mem":{"l":"Suppressing","c":["return self.close()  →  17","17 is truthy","a TypeError in the block vanishes without a trace"],"hl":[2]}},
      f: [["exit","mem","bad","17 is truthy"]], note: "with suppress(FileNotFoundError): os.remove(tmp_path)", m: ["return self.close()  →  17","17 is truthy","a TypeError in the block vanishes without a trace"] },
    { tag: "THEORY", n: "All exits", h: "Do return and break get past it?", 
      p: ["No. A `with` block has five ways out: the end, `return`, `break`, `continue` and an exception. The compiler puts a call of `__exit__` on each of them. With `return value` the value is calculated first, **inside** the block while the resource is still open, then `__exit__` runs, and only then does the function return. That is why `return f.read()` in a `with` is fine, while `return (line for line in f)` is not: the generator reads later, when the file is closed.",
          "What gets past it? Only what ends the process without cleaning up: `os._exit()`, `kill -9`, a power cut. `sys.exit()` is harmless, for it is an exception. A generator that is paused inside a `with` block holds the resource until it is exhausted, closed or collected. So for things outside the process, such as a lock file, a kiln or a lease in a database, you need a second net: a time limit on the other side."],
      c: ["key","Every exit from the block passes `__exit__`. The return value is calculated before that."], on: ["exit"], o: {"mem":{"l":"All exits","c":["return f.read() inside with","read, then close, then return","the text, and a closed file"],"hl":[2]}},
      f: [["exit","mem","good","read, then close, then return"]], note: "with open(p) as f: return (line for line in f)   # ValueError later: I/O operation on closed file", m: ["return f.read() inside with","read, then close, then return","the text, and a closed file"] },
    { tag: "THEORY", n: "Order", h: "In what order do several managers end?", 
      p: ["`with a, b:` means the same as two nested blocks: enter a, enter b, run, exit **b**, exit **a**. Last in, first out, as on a stack, because b may depend on a: first the connection, then the transaction on it. If b fails on entering, a is released nevertheless. Since Python 3.10 the official grammar allows parentheses around the list, so long lines can be broken without a backslash, with a trailing comma if you like.",
          "An inner manager sees the exception first. If it suppresses it, the outer one is told that all is well. And if an `__exit__` raises an error of its own, this new one replaces the old one on its way out, while the original hangs on it as `__context__`, and the traceback shows both: “During handling of the above exception, another exception occurred”. The outer managers still get their turn. Keep cleanup code short, for nobody expects an error there, and it can hide the real one."],
      c: ["key","Entered from left to right, released from right to left. An error in `__exit__` replaces the original."], on: ["exit"], o: {"mem":{"l":"Order","c":["with lock, file:","enter lock, file · exit file, lock","the file is closed while the lock is still held"],"hl":[2]}},
      f: [["exit","mem","good","enter lock, file · exit file, lock"]], note: "with (pool.connection() as conn, conn.transaction(), timer(\"fire\") as t,): …", m: ["with lock, file:","enter lock, file · exit file, lock","the file is closed while the lock is still held"] },
    { tag: "SOLUTION", n: "ExitStack", h: "What if the number is known only at run time?", 
      p: ["Five kilns from a configuration file: you cannot write five names into the `with`. An `ExitStack` is a manager that collects others. `stack.enter_context(cm)` enters one and remembers its exit; `stack.callback(fn, *args)` remembers a plain function. At the end everything runs in reverse order, even if number four failed on entering: one to three are released. That is the difference to a list of open files in a loop, which leaks the first three.",
          "Its second talent is **handing over**. A constructor opens three things. If the third fails, the first two must be closed; if all succeed, they must stay open. So open them in a `with ExitStack() as stack:` and write `self._stack = stack.pop_all()` as the last line. `pop_all` moves the whole list into a new stack, and the old one has nothing left to do at the end of the block. Later `self._stack.close()` releases everything. For async managers there is `AsyncExitStack`."],
      c: ["key","`enter_context` and `callback` collect, the end releases in reverse. `pop_all()` hands the duty over."], on: ["exit"], o: {"mem":{"l":"ExitStack","c":["4 kilns, the fourth does not start","the stack unwinds 3, 2, 1","nothing stays on"],"hl":[2]}},
      f: [["exit","mem","good","the stack unwinds 3, 2, 1"]], note: "with ExitStack() as stack: kilns = [stack.enter_context(heated(k, 1200)) for k in names]", m: ["4 kilns, the fourth does not start","the stack unwinds 3, 2, 1","nothing stays on"] },
    { tag: "PROBLEM", n: "Use it twice?", h: "Can you enter the same object again?", 
      p: ["It depends on the kind, and the documentation of `contextlib` names three. **Single use**: a file, or the object that a `@contextmanager` function returns; the second `with` fails, because the generator is used up. **Reusable**: a `Lock` or your `Timer` can be entered again, but only one after the other. **Reentrant**: an `RLock`, `suppress` or `redirect_stdout` can even be entered while it is already active. A normal `Lock` in this situation waits for itself for ever.",
          "In your own class it is a question of where the state lives. `self.old = …` in `__enter__` is overwritten by a nested second entry, and then the wrong value is restored. Keep the old values in a **list**: `append` on entering, `pop` on leaving. Or avoid the question: let a function create a fresh manager each time. `with heated(kiln, 900):` calls the function anew, so a `@contextmanager` is safe in daily use; only the stored object is single use."],
      c: ["warn","The object from a `@contextmanager` function works once. Call the function again instead of storing it."], bad: ["enter"], o: {"mem":{"l":"Use it twice?","c":["cm = heated(kiln, 900)","with cm: … with cm: …","second time: AttributeError from contextlib"],"hl":[2]}},
      f: [["enter","mem","bad","with cm: … with cm: …"]], note: "self._old.append(current) … current = self._old.pop()      # safe when nested", m: ["cm = heated(kiln, 900)","with cm: … with cm: …","second time: AttributeError from contextlib"] },
    { tag: "CONCEPT", n: "As a decorator", h: "Can it wrap a whole function?", v: "Python 3.15", 
      p: ["Every manager made with `@contextmanager` is also a decorator, and a class becomes one by inheriting from `contextlib.ContextDecorator`. `@heated(kiln, 900)` above a function means: put its whole body into the `with`. For each call the generator is created anew, so calling the function ten times is no problem. The price: there is no `as`, because the function has no name for the value. If you need it, write the `with`.",
          "One trap was closed only in **Python 3.15**. If the decorated function is a generator or `async def`, a call returns at once with an object whose body has not run yet. Until 3.14 the manager was therefore entered and left **before** the first line of the body: the time was zero, the lock was open. Since 3.15 `ContextDecorator` recognises generators, coroutines and async generators and keeps the block open until the iteration or the `await` ends. In older versions put the `with` inside."],
      c: ["key","`@manager()` puts the whole body into the `with`. For generators and coroutines only from 3.15 on."], on: ["body"], o: {"mem":{"l":"As a decorator","c":["@heated(…) above a generator function, 3.14","on, off, then the body","3.15: on, body, off"],"hl":[2]}},
      f: [["body","mem","good","on, off, then the body"]], note: "@timed(\"fire\") · def fire(pots): …      # the same as: with timed(\"fire\"): …", m: ["@heated(…) above a generator function, 3.14","on, off, then the body","3.15: on, body, off"] },
    { tag: "CONCEPT", n: "Async", h: "Why is there an async with?", 
      p: ["Opening a connection or ending a transaction sends something through the network, and an async program must be able to work on something else in the meantime. An ordinary `__exit__` cannot `await`. So there is a second pair, `__aenter__` and `__aexit__`, both coroutines, and `async with` awaits them. The rules are the same: binding, reverse order, suppression. `@asynccontextmanager` builds one from an async generator with one `yield` in `try/finally`.",
          "Examples are `async with httpx.AsyncClient() as client`, `async with asyncio.timeout(5)` and `async with asyncio.TaskGroup() as tg`, both since 3.11. Mixing them up is reported clearly: `with` on an async manager gives a TypeError that since 3.14 asks “Did you mean to use 'async with'?”. Cleanup while a task is being cancelled is an art of its own, and the module “Professional asyncio” has a lesson on async generators and context managers."],
      c: ["key","`async with` awaits `__aenter__` and `__aexit__`. Otherwise all the rules stay the same."], on: ["enter"], o: {"mem":{"l":"Async","c":["async with connect() as conn","await enter … await exit","other tasks run while waiting"],"hl":[2]}},
      f: [["enter","mem","good","await enter … await exit"]], note: "@asynccontextmanager · async def session(): s = await connect(); try: yield s; finally: await s.close()", m: ["async with connect() as conn","await enter … await exit","other tasks run while waiting"] },
    { tag: "CASE", n: "The toolbox", h: "Which ones are there already?", 
      p: ["Look into `contextlib` before you write one. `suppress(E)` ignores one kind of error. `closing(x)` calls `x.close()` for objects that are no managers, `aclosing` does it for async generators. `redirect_stdout(buffer)` catches what `print` writes. `chdir(path)`, since 3.11, changes the directory and back. `nullcontext(value)` does nothing at all, which is useful when a manager is optional: `with lock if shared else nullcontext():` saves you from writing the block twice.",
          "At work you will mostly write four kinds. **Temporary state**: settings, environment variables, feature flags in tests. **Measuring**: a timer or a span for tracing. **Lending**: take a connection from the pool and always give it back. **All or nothing**: commit after success, roll back after an error. Note that the last one treats the two cases differently, and so it needs `except`, `else` and a bare `raise`. And remember: `chdir`, `redirect_stdout` and environment variables belong to the whole process, not to one thread."],
      c: ["key","First `contextlib`: suppress, closing, chdir, nullcontext, redirect_stdout. Then write your own."], on: ["body"], o: {"mem":{"l":"The toolbox","c":["lock only if several threads work","with lock if shared else nullcontext():","one block instead of two"],"hl":[2]}},
      f: [["body","mem","good","with lock if shared else nullcontext():"]], note: "try: yield conn  ·  except BaseException: conn.rollback(); raise  ·  else: conn.commit()", m: ["lock only if several threads work","with lock if shared else nullcontext():","one block instead of two"] },
    { tag: "TRADE-OFF", n: "When not", h: "When is with the wrong tool?", 
      p: ["`with` ties the life of a resource to a block of **text**. If the resource lives longer, for example the connection pool of a web application, somebody else has to close it: a method `close()`, a lifespan function of the framework, or an `ExitStack` in the object. Offer both, as files do: a `close()` for long-lived owners and `__enter__`/`__exit__` that calls it. Do not rely on `__del__` instead. When it runs is not promised, in a reference cycle or on PyPy much later, and at the end of the program perhaps never.",
          "A manager should also do nothing surprising. Whoever reads `with` expects something to be ended at the bottom. A manager that repeats its block does not even work, because the block runs exactly once: for repeating you need a loop or a decorator. One that hides errors, or holds a lock while the block waits for the network, is formally correct and still harmful. Keep the block short: the shorter it is, the shorter the lock, the transaction or the connection is occupied."],
      c: ["key","`with` for a life as long as a block. Longer lives need an owner with `close()`, never `__del__`."], on: ["exit"], o: {"mem":{"l":"When not","c":["a pool for the whole application","open at the start, close() at the end","no with around each request’s pool"],"hl":[2]}},
      f: [["exit","mem","good","open at the start, close() at the end"]], note: "def __enter__(self): return self  ·  def __exit__(self, *exc): self.close()", m: ["a pool for the whole application","open at the start, close() at the end","no with around each request’s pool"] },
    { tag: "RECAP", n: "Recap", h: "What do you take along?", 
      p: ["The kiln is now safe. `heated(kiln, 1200)` switches it on and gives it to the block, and on each of the five ways out it is switched off. The block may fail: the exception goes to `__exit__`, or appears at the `yield`, and then goes on to whoever can handle it. Several kilns stand in an `ExitStack`, and if the fourth does not start, three are switched off again. Nobody has to remember anything.",
          "In an interview you will be asked for three things: to write a timer as a class and as a generator, to say what `return True` in `__exit__` does, and why the `yield` belongs into `try/finally`. Say the reason along with it: the exception is thrown **into** the generator. What exceptions are made of, how they are chained, and why `finally` sometimes swallows one, comes in the next lesson."],
      c: ["key","Enter, use, always release. Exceptions pass through unless you mean to stop them."], on: ["exit"], o: {"mem":{"l":"Recap","c":["5 kilns, one sensor fails","the stack releases in reverse order","all off, and the error is reported"],"hl":[2]}},
      f: [["exit","mem","good","the stack releases in reverse order"]], note: "acquire → try: use → finally: release", m: ["5 kilns, one sensor fails","the stack releases in reverse order","all off, and the error is reported"],
      table: [["Topic","Rule"],["Protocol","the result of __enter__ goes to as; __exit__(type, value, traceback)"],["Suppress","truthy return value; only on purpose, with suppress()"],["@contextmanager","one yield inside try/finally"],["Order","enter in order, exit in reverse"],["ExitStack","changing number, callbacks, pop_all() hands over"],["Twice","file and generator manager once; Lock again; RLock nested"],["Async","__aenter__ and __aexit__, @asynccontextmanager"]] },
  ],
  code: { title: 'PYTHON', name: "kiln.py", src: `import time
from contextlib import ExitStack, contextmanager, suppress

class Kiln:
    def __init__(self, name, broken=False): self.name, self.broken = name, broken
    def on(self, degrees):
        if self.broken: raise OSError(f"{self.name} does not start")
        print(f"  {self.name} on, {degrees} °C")
    def off(self): print(f"  {self.name} off")

@contextmanager
def heated(kiln, degrees):
    kiln.on(degrees)
    try: yield kiln                                   # the block runs here; its exception appears here
    finally: kiln.off()

print("normal end")
with heated(Kiln("big"), 1200) as k: print("  firing in", k.name)

print("return inside the block")
def fire():
    with heated(Kiln("big"), 900): return "glazed"
print(" ", fire())

print("an exception")
try:
    with heated(Kiln("big"), 1200): raise ValueError("sensor lost")
except ValueError as e: print("  reported:", e)

print("three kilns, the third is broken")
try:
    with ExitStack() as stack:
        stack.callback(print, "  lights out")
        for k in (Kiln("A"), Kiln("B"), Kiln("C", broken=True)):
            stack.enter_context(heated(k, 1000))
except OSError as e: print("  reported:", e)

class Timer:
    def __enter__(self):
        self.start = time.perf_counter()
        return self
    def __exit__(self, exc_type, exc, tb):
        self.elapsed = time.perf_counter() - self.start
        self.failed = exc_type is not None            # no return: the exception goes on

with suppress(KeyError), Timer() as t:
    time.sleep(0.05); {}["pot"]
print("measured:", t.elapsed > 0.04, " failed:", t.failed)`, out: `normal end
  big on, 1200 °C
  firing in big
  big off
return inside the block
  big on, 900 °C
  big off
  glazed
an exception
  big on, 1200 °C
  big off
  reported: sensor lost
three kilns, the third is broken
  A on, 1000 °C
  B on, 1000 °C
  B off
  A off
  lights out
  reported: C does not start
measured: True  failed: True
` },
  codes: [{ title: 'PYTHON', name: "by_hand.py", src: `import sys

def run_with(mgr, body):
    """What \`with mgr as x: body(x)\` does, written out."""
    enter, leave = type(mgr).__enter__, type(mgr).__exit__      # looked up on the type, both before entering
    x = enter(mgr)                                              # if this raises, leave is never called
    try:
        body(x)
    except BaseException:
        if not leave(mgr, *sys.exc_info()): raise               # falsy: the exception goes on
    else:
        leave(mgr, None, None, None)

class Show:
    def __init__(self, name, swallow=False): self.name, self.swallow = name, swallow
    def __enter__(self): print("enter", self.name); return self.name.upper()
    def __exit__(self, exc_type, exc, tb):
        print("exit", self.name, "with", exc_type.__name__ if exc_type else None)
        return self.swallow

def good(x): print("body got", x)
def bad(x): 1 / 0

run_with(Show("a"), good)
run_with(Show("b", swallow=True), bad)
print("still here")
try: run_with(Show("c"), bad)
except ZeroDivisionError as e: print("came out:", e)

class Patched(Show): pass
p = Patched("d"); p.__enter__ = lambda: print("never called")   # on the instance: ignored, as with every dunder
with p as x: print("body got", x)`, out: `enter a
body got A
exit a with None
enter b
exit b with ZeroDivisionError
still here
enter c
exit c with ZeroDivisionError
came out: division by zero
enter d
body got D
exit d with None
` }, { title: 'PYTHON', name: "transaction.py", src: `import sqlite3
from contextlib import closing, contextmanager

@contextmanager
def transaction(db):
    """Commit after success, roll back after any error, savepoints when nested."""
    nested = db.in_transaction
    db.execute("SAVEPOINT inner_part" if nested else "BEGIN")
    try:
        yield db
    except BaseException:
        db.execute("ROLLBACK TO inner_part" if nested else "ROLLBACK")
        raise                                                   # without it the error would be swallowed
    else:
        db.execute("RELEASE inner_part" if nested else "COMMIT")

with closing(sqlite3.connect(":memory:", isolation_level=None)) as db:
    db.execute("CREATE TABLE pot (name TEXT)")
    def names(): return [n for n, in db.execute("SELECT name FROM pot")]

    with transaction(db): db.execute("INSERT INTO pot VALUES ('vase')")
    print("committed:", names())
    try:
        with transaction(db):
            db.execute("INSERT INTO pot VALUES ('bowl')")
            raise RuntimeError("cracked")
    except RuntimeError as e: print("rolled back after:", e, names())
    with transaction(db):
        db.execute("INSERT INTO pot VALUES ('cup')")
        try:
            with transaction(db):                               # only this part is undone
                db.execute("INSERT INTO pot VALUES ('jug')")
                raise RuntimeError("cracked too")
        except RuntimeError: pass
    print("outer part kept:", names())
try: db.execute("SELECT 1")
except sqlite3.ProgrammingError as e: print("afterwards:", e)`, out: `committed: ['vase']
rolled back after: cracked ['vase']
outer part kept: ['vase', 'cup']
afterwards: Cannot operate on a closed database.
` }, { title: 'PYTHON', name: "decorator.py", py: "3.15", src: `from contextlib import contextmanager

@contextmanager
def heated():
    print("on", end=" ")
    try: yield
    finally: print("off", end=" ")

@heated()
def plain(): print("firing", end=" ")

@heated()
def steps():
    print("firing", end=" "); yield 600
    print("hotter", end=" "); yield 1200

plain(); plain(); print("| a fresh block for each call")
list(steps()); print("| 3.15: open during the whole iteration (3.14: on off firing hotter)")`, out: `on firing off on firing off | a fresh block for each call
on firing hotter off | 3.15: open during the whole iteration (3.14: on off firing hotter)
` }],
  quiz: [["What does `as x` bind?",["Always the manager object","Whatever __enter__ returns","The exception"],1,"Often that is the manager itself, but a lock gives True."],["Why does the yield in a @contextmanager function stand in try/finally?",["It is required by the syntax","The exception of the block is thrown in at the yield","So that it can yield twice"],1,"Without finally the code after the yield is skipped exactly when something goes wrong."],["with a, b: and the block raises. Who is told first?",["a","Both at the same time","b"],2,"Last in, first out. If b suppresses the error, a gets three Nones."]],
  cheat: ["`with mgr as x:` x = the result of `__enter__`; `__exit__(type, value, tb)` runs on every way out.","Truthy from `__exit__`: the exception is gone, the program goes on after the block. So no `return` there.","`@contextmanager`: one `yield` in `try/finally`. All or nothing: `except BaseException: rollback; raise` / `else: commit`.","`with a, b:` leaves b first. Error in `__enter__`: no `__exit__` for this one.","`ExitStack`: `enter_context`, `callback`, reverse order, `pop_all()` to hand over.","Once: file, generator manager. Again: `Lock`. Nested: `RLock`, `suppress`, `redirect_stdout`.","Ready-made: `suppress`, `closing`, `chdir` (3.11), `nullcontext`, `redirect_stdout`.","As a decorator: `@manager()`; generators and coroutines stay open only from 3.15 on."],
}),
/* == end context-managers == */
/* == exceptions-deep == */
'exceptions-deep': lesson({
  min: 36,
  learn: ["Say what happens on the stack when something is raised","Navigate the hierarchy and write except clauses in the right order","Use else and finally precisely and avoid the trap in finally","Chain exceptions on purpose, with from and from None","Design exceptions of your own that carry data and survive pickling","Read tracebacks, add notes, and choose between exception and return value"],
  met: ["Input", "Operation", "Result"],
  boxes: [["base","BaseException","layers","the root"],["exc","Exception","bug","catch these"],["sys","Exit, Ctrl-C","x","let them pass"],["custom","Your own","flag","ParcelError → …"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Unwinding", h: "Where does an error go?", 
      p: ["A parcel counter: `serve()` calls `find_parcel(7)`, and this looks into the dictionary of the shelf. Number 7 is not there. In some languages the dictionary would now return a special value, and each caller would have to check it. Python **raises**: an object of the class `KeyError` is created, the normal flow stops, and the interpreter looks for somebody who feels responsible, first in the same function, then in its caller, and so on.",
          "This search is called *unwinding the stack*. Every function on the way is left for good; its `finally` blocks and `with` exits run as it goes. The first `except` whose class fits ends the search, and the program goes on **after** that `try` statement, never back at the place of the error. If nobody fits, the interpreter prints the traceback and the program ends; in a thread or a task only this one ends."],
      c: ["key","`raise` leaves one function after the other until an `except` fits. There is no way back to the line."], on: ["exc"], o: {"mem":{"l":"Unwinding","c":["shelf[7] in find_parcel","no except there, none in serve","caught in main, the program goes on there"],"hl":[2]}},
      f: [["exc","mem","good","no except there, none in serve"]], note: "main() → serve() → find_parcel() → shelf[7]  ✗ KeyError: 7", m: ["shelf[7] in find_parcel","no except there, none in serve","caught in main, the program goes on there"] },
    { tag: "THEORY", n: "Hierarchy", h: "What may except Exception not catch?", 
      p: ["At the top stands `BaseException`. Directly below it are four classes that are no errors of the program: `SystemExit` (from `sys.exit()`), `KeyboardInterrupt` (Ctrl-C), `GeneratorExit` (a generator is being closed) and, since 3.8, `asyncio.CancelledError`. Besides them there is `Exception`, and below it everything you normally handle. Learn a few families: `LookupError` with `KeyError` and `IndexError`, `OSError` with `FileNotFoundError`, `PermissionError`, `TimeoutError` and `ConnectionError`, `ArithmeticError` with `ZeroDivisionError`.",
          "From this follows the widest sensible net: `except Exception`. It lets Ctrl-C and a cancelled task through. A bare `except:` means `except BaseException:`; a loop with it cannot be stopped with Ctrl-C any more, and a task cannot be cancelled. The wide form is right only for cleaning up, and then it ends with `raise`. The difference between the two best-known: `TypeError` means the wrong type, `\"a\" + 1`, and `ValueError` the right type with a wrong value, `int(\"x\")`."],
      c: ["key","`except Exception` at most. What stands beside it wants to end something: let it pass."], on: ["base"], o: {"mem":{"l":"Hierarchy","c":["while True: try: work() except: pass","Ctrl-C raises KeyboardInterrupt","swallowed: the program cannot be stopped"],"hl":[2]}},
      f: [["base","mem","good","Ctrl-C raises KeyboardInterrupt"]], note: "BaseException → SystemExit · KeyboardInterrupt · GeneratorExit · CancelledError · Exception → …", m: ["while True: try: work() except: pass","Ctrl-C raises KeyboardInterrupt","swallowed: the program cannot be stopped"] },
    { tag: "CONCEPT", n: "Which clause", h: "Which except is taken?", v: "Python 3.14", 
      p: ["The clauses are tried from top to bottom, and the **first** one that fits wins; the others are not looked at. “Fits” means: the class of the exception is the named class or a subclass. So the special one has to stand above the general one. If `except OSError` comes first, `except FileNotFoundError` below it is dead code, and Python does not warn about it; a linter does. Only real inheritance counts: a class registered with an ABC does not match.",
          "Several classes stand in a tuple: `except (KeyError, IndexError) as e:`. Since Python 3.14 the parentheses may be left out, but only **without** `as`: `except KeyError, IndexError:`. In Python 2 the same line meant “catch KeyError and call it IndexError”, so older readers will stop at it. The expression is evaluated only when something was raised, which is why a misspelt name after `except` may stay undiscovered for years."],
      c: ["key","From top to bottom, the first fitting class wins. Subclasses above their base class."], on: ["exc"], o: {"mem":{"l":"Which clause","c":["FileNotFoundError is raised","except OSError stands first","taken; the special clause below is dead"],"hl":[2]}},
      f: [["exc","mem","good","except OSError stands first"]], note: "except (KeyError, IndexError) as e: …      except KeyError, IndexError: …   # 3.14, without as", m: ["FileNotFoundError is raised","except OSError stands first","taken; the special clause below is dead"] },
    { tag: "CONCEPT", n: "else & finally", h: "What belongs into try, and what not?", 
      p: ["Only the line that may fail in the expected way. `try: f = open(path)` with `except FileNotFoundError: use_defaults()` is fine. If the processing also stands in the `try`, and deep inside it a completely different file is missing, your handler says “no settings, I take the defaults” and hides a real error. What should happen after success belongs into `else`: it runs only if nothing was raised, and its errors are **not** caught by the clauses above.",
          "`finally` runs in every case: after success, after a handled error, after an unhandled one on its way out, and even if the `try` block returns or a loop is left by `break`. A `return value` in the `try` is calculated first, then `finally` runs, then the function returns. So `finally` is the place for releasing things. If there is a context manager for it, `with` is shorter, and you cannot forget it."],
      c: ["key","`try` small, success into `else`, release in `finally` or better in `with`."], on: ["exc"], o: {"mem":{"l":"else & finally","c":["open works, a file deep inside is missing","the error comes from else","it flies on instead of “use the defaults”"],"hl":[2]}},
      f: [["exc","mem","good","the error comes from else"]], note: "try: f = open(p) · except FileNotFoundError: defaults() · else: with f: process(f)", m: ["open works, a file deep inside is missing","the error comes from else","it flies on instead of “use the defaults”"] },
    { tag: "PROBLEM", n: "The finally trap", h: "How can an exception vanish without except?", v: "Python 3.14", 
      p: ["A `return` in `finally` has the last word. It replaces the return value of the `try` block, and it also **throws away an exception** that is on its way out. No `except`, no message, the function simply returns something. `break` and `continue` in a `finally` do the same. That was always legal, and it always was a source of errors that somebody searched for days. In a loop over jobs it turns a failed job into a silent one.",
          "Python 3.14 finally reacts (PEP 765): these three now give a `SyntaxWarning` when they leave a `finally` block. It appears when the file is compiled, so you see it once and not again while the `.pyc` file exists; let your tests run with `-W error::SyntaxWarning` and you cannot miss it. A `raise` in `finally` is not affected: there the new exception replaces the old one, but the old one stays visible as its context."],
      c: ["warn","No `return`, `break` or `continue` in `finally`: they silently discard the exception."], bad: ["exc"], o: {"mem":{"l":"The finally trap","c":["raise ValueError, then finally: return \"ok\"","return wins","the caller gets \"ok\" and learns nothing"],"hl":[2]}},
      f: [["exc","mem","bad","return wins"]], note: "SyntaxWarning: 'return' in a 'finally' block", m: ["raise ValueError, then finally: return \"ok\"","return wins","the caller gets \"ok\" and learns nothing"] },
    { tag: "THEORY", n: "The name e", h: "Why is e gone after the block?", 
      p: ["After `except KeyError as e:` the name `e` does not exist any more: Python deletes it at the end of the clause, as if `del e` stood there. Whoever wants to use the exception later must give it a second name: `error = e`. It also deletes an `e` that you had before, for example a variable of your own with the same name, and then you get an `UnboundLocalError` or a `NameError` three lines further down.",
          "The reason is memory. The exception holds its traceback, the traceback holds all the frames it came through, and each frame holds its local variables. One of these is `e` itself: a circle that only the garbage collector could break, and until then a big DataFrame from `load()` stays in memory. So do not collect exceptions in a list for long. If you need only the text, keep `str(e)` or `traceback.format_exception(e)`, or take off the frames with `e.with_traceback(None)`."],
      c: ["key","`e` is deleted at the end of the clause, since an exception keeps all frames and their variables alive."], on: ["exc"], o: {"mem":{"l":"The name e","c":["except KeyError as e: … ; print(e)","del e at the end of the clause","NameError"],"hl":[2]}},
      f: [["exc","mem","good","del e at the end of the clause"]], note: "e → e.__traceback__ → tb_frame → f_locals → e", m: ["except KeyError as e: … ; print(e)","del e at the end of the clause","NameError"] },
    { tag: "THEORY", n: "Chaining", h: "What do the two sentences in the traceback mean?", 
      p: ["If an exception is raised **while another is being handled**, Python remembers the first one as `__context__` of the second. The traceback shows both, and in between: “During handling of the above exception, another exception occurred”. That happens by itself, and it often means that the handler itself is broken. With `raise ParcelNotFound(7) from e` you say that it is intended: `__cause__` is set, and the sentence reads “The above exception was the direct cause of the following exception”.",
          "So translate at the border of a layer. The caller of `find_parcel` should not have to know that there is a dictionary inside; tomorrow it is a database, and the `KeyError` becomes something else. It catches `ParcelNotFound`, and whoever searches the cause still finds the `KeyError` with its line. `from None` hides the first exception in the output, which is right when it is a mere detail and would only confuse. It remains readable in `__context__`."],
      c: ["key","`from e` for a translation, `from None` for a detail that disturbs. Without either it looks like an accident."], on: ["custom"], o: {"mem":{"l":"Chaining","c":["KeyError: 7 in the shelf","raise ParcelNotFound(7) from e","the caller sees its own word, the cause is kept"],"hl":[2]}},
      f: [["custom","mem","good","raise ParcelNotFound(7) from e"]], note: "__context__: set automatically · __cause__: set by from · __suppress_context__: set by from", m: ["KeyError: 7 in the shelf","raise ParcelNotFound(7) from e","the caller sees its own word, the cause is kept"] },
    { tag: "CONCEPT", n: "Raise again", h: "raise or raise e?", 
      p: ["Sometimes you only want to look at an exception: log it, count it, add something, and then pass it on. For this there is the bare `raise`: it sends the current exception on, with the traceback it already has. `raise e` does nearly the same, but adds the present line once more, so the traceback shows your function twice. Worse is `raise type(e)(str(e))` or `raise Exception(f\"failed: {e}\")`: that is a new exception of a weaker class, and a caller who caught `KeyError` does not catch it any more.",
          "A bare `raise` works only while an exception is being handled, and also in a function that the handler calls. Elsewhere it gives `RuntimeError: No active exception to reraise`. If a handler catches too much because the class is too coarse, look at the details and send the rest on: `except OSError as e: if e.errno != errno.ENOSPC: raise`. For many such cases there are classes by now: `FileExistsError` instead of `EEXIST`."],
      c: ["key","Send it on with a bare `raise`: same object, same class, clean traceback."], on: ["exc"], o: {"mem":{"l":"Raise again","c":["except KeyError: log(); raise","the same object goes on","find_parcel appears once in the traceback, with raise e twice"],"hl":[2]}},
      f: [["exc","mem","good","the same object goes on"]], note: "except OSError as e: · if e.errno != errno.ENOSPC: raise · make_room()", m: ["except KeyError: log(); raise","the same object goes on","find_parcel appears once in the traceback, with raise e twice"] },
    { tag: "CONCEPT", n: "Your own", h: "How do you cut your own exceptions?", 
      p: ["A library or an application gets **one** base class: `class ParcelError(Exception)`. Below it stand classes sorted not by the place where they arise but by **what the caller can do**: `ParcelNotFound` (say so, 404), `NotAllowed` (403), `BadInput` (correct it, 422), `CarrierDown` (try again later, 503). So a caller can catch one kind, or with the base class everything that comes from you, and a web layer needs one table from class to status.",
          "Data belongs into attributes, not into the text: `e.number` can be used, whereas a number in a sentence would have to be cut out again. Inherit additionally from a built-in class if it really fits: `class ParcelNotFound(ParcelError, LookupError)` is then caught by code that knows nothing of you. Do not overdo it: three to eight classes are enough for most programs. If nobody will ever catch a class separately, a `ValueError` with a good text does the job."],
      c: ["key","One base class, a few kinds according to the reaction, data as attributes."], on: ["custom"], o: {"mem":{"l":"Your own","c":["ParcelNotFound(7)","except LookupError / except ParcelError / table: 404","each caller finds the net that suits it"],"hl":[2]}},
      f: [["custom","mem","good","except LookupError / except ParcelError / table: 404"]], note: "class ParcelNotFound(ParcelError, LookupError): status = 404", m: ["ParcelNotFound(7)","except LookupError / except ParcelError / table: 404","each caller finds the net that suits it"], hub: [["rest","error-responses"]] },
    { tag: "PROBLEM", n: "args and pickle", h: "Why does it break only in the process pool?", 
      p: ["Your exception works everywhere, until it crosses a process border: in a `ProcessPoolExecutor`, in Celery, in pytest-xdist. There it is pickled, and the other side creates it anew by calling the class with `e.args`. `args` is what reached `BaseException`. If your `__init__(self, number, shelf)` only passes one finished sentence to `super().__init__(text)`, then the other side calls it with one argument instead of two, and instead of your message you get `TypeError: missing 1 required positional argument`.",
          "The simplest way out: pass **all** the arguments on and build the sentence only in `__str__`. `super().__init__(number, shelf)` and `def __str__(self): return f\"parcel {self.number} …\"`. Now `args` is complete, copying and pickling work, and nobody has to remember anything. The alternative is `__reduce__`. And put nothing into an exception that cannot be pickled or should not be seen: no open connection, no password, for the text ends up in logs."],
      c: ["warn","`args` must be what `__init__` needs. Pass everything to `super().__init__` and build the text in `__str__`."], bad: ["custom"], o: {"mem":{"l":"args and pickle","c":["args == (\"parcel 7 not in B\",)","ParcelNotFound(*args)","TypeError: one argument is missing"],"hl":[2]}},
      f: [["custom","mem","bad","ParcelNotFound(*args)"]], note: "super().__init__(number, shelf)  ·  def __str__(self): return f\"parcel {self.number} not in {self.shelf}\"", m: ["args == (\"parcel 7 not in B\",)","ParcelNotFound(*args)","TypeError: one argument is missing"] },
    { tag: "CONCEPT", n: "Traceback & notes", h: "How do you read 40 lines of traceback?", v: "Python 3.11", 
      p: ["From the bottom. The last line says **what**: class and text. Above it stands **where** it was raised, and further up who called whom, with the oldest on top, “most recent call last”. Now look for the lowest line that belongs to *your* code; below it there is often only library. Since 3.11 markers show the exact part of the line: in `order[\"address\"][\"city\"]` you see which of the two was `None`. With chained exceptions read the **first** block: there it began.",
          "Also since 3.11 you can write something on an exception without changing it: `e.add_note(f\"line {n} of {path}\")`, then `raise`. The note is printed below the message and lies in `e.__notes__`. It is ideal where the function at the bottom knows what is wrong but only the loop further up knows *with which record*. Class and `str(e)` stay the same, so every `except` still works, and each level may add its own note."],
      c: ["key","Read from the bottom; the first block of a chain is the origin. `add_note` adds what only the upper level knows."], on: ["exc"], o: {"mem":{"l":"Traceback & notes","c":["ValueError: invalid literal for int(): 'x'","add_note(\"line 3 of parcels.csv\")","the same error, and you know where to look"],"hl":[2]}},
      f: [["exc","mem","good","add_note(\"line 3 of parcels.csv\")"]], note: "except ValueError as e: e.add_note(f\"line {n}: {row!r}\"); raise", m: ["ValueError: invalid literal for int(): 'x'","add_note(\"line 3 of parcels.csv\")","the same error, and you know where to look"] },
    { tag: "CASE", n: "Where to catch", h: "Who should catch it?", 
      p: ["The one who can **do** something: try again, take a substitute, translate it, or tell a person. All others let it pass. In a service that is mostly the border of a unit of work: the request handler makes an answer out of it, the worker marks the job as failed, `main()` of a command prints a sentence and ends with code 1. There `except Exception` is right, together with one `logger.exception(\"…\")`, which writes the whole traceback.",
          "Three habits cost the most time. `except Exception: pass` makes errors invisible, and you find them weeks later in the data. Logging and raising again at **each** level gives five reports of one error. And `return None` in the handler moves the problem: later something fails with `'NoneType' object has no attribute …`, far away from the cause. How layers should divide this among themselves is the subject of “Designing for Errors” in the module on clean code."],
      c: ["key","Catch where you can act, and at the border of a unit of work. Log once, there."], on: ["custom"], o: {"mem":{"l":"Where to catch","c":["error in the shelf, 4 levels up","three let it pass, the handler catches","one log entry, one answer 404"],"hl":[2]}},
      f: [["custom","mem","good","three let it pass, the handler catches"]], note: "except ParcelError as e: answer(e.status, str(e))  ·  except Exception: logger.exception(\"unexpected\"); answer(500)", m: ["error in the shelf, 4 levels up","three let it pass, the handler catches","one log entry, one answer 404"] },
    { tag: "TRADE-OFF", n: "Or return None?", h: "Exception or return value?", 
      p: ["Ask whether the caller may overlook it. An exception cannot be overlooked; a `None` can. “The customer asks whether there is a parcel for him” has two normal answers, so `find(name)` returns `Parcel or None`. “Hand out parcel 7” cannot go on without parcel 7, so `get(7)` raises. Many libraries have both, with different names: `dict.get` and `d[k]`, `str.find` and `str.index`. What you should not do is return `None` for *failed*: nobody can tell it from *not there*.",
          "The price: a `try` that nothing happens in costs practically nothing since 3.11, as the jump targets lie in a table beside the code. Raising and catching takes well below a microsecond at best and grows with the depth of the stack, several times as much as an `if`. That is why trying first (EAFP) pays when failures are rare, and it avoids the gap between “the file exists” and opening it. In a hot loop where every second key is missing, take `dict.get`."],
      c: ["key","A normal answer is returned, a failure is raised. `try` is nearly free, raising is not."], on: ["exc"], o: {"mem":{"l":"Or return None?","c":["every second key is missing, a million times","d.get(k) instead of try/except KeyError","several times faster"],"hl":[2]}},
      f: [["exc","mem","good","d.get(k) instead of try/except KeyError"]], note: "find(name) -> Parcel | None      ·      get(number) -> Parcel   # raises ParcelNotFound", m: ["every second key is missing, a million times","d.get(k) instead of try/except KeyError","several times faster"] },
    { tag: "RECAP", n: "Recap", h: "What do you take along?", 
      p: ["An exception is an object that leaves one function after the other until an `except` fits, and on its way `finally` and `with` do their work. You catch the narrowest class that says what you mean, keep the `try` small, and let everything through that wants to end the program. In `finally` you only clean up. Translate at the borders with `from e`, send on with a bare `raise`, and add with `add_note` what only you know.",
          "At the parcel counter it now looks like this: the shelf raises `KeyError`, `find_parcel` makes `ParcelNotFound` with the number out of it, `serve` has nothing to contribute and lets it pass, and the counter says “I have no parcel 7”. In the log stands one entry with both tracebacks. One question is left open: what if ten carriers are asked at the same time, and three of them fail? One `raise` carries only one exception. That is the subject of the next lesson."],
      c: ["key","Raise precisely, catch where you can act, lose nothing on the way."], on: ["base"], o: {"mem":{"l":"Recap","c":["shelf[7]","KeyError → ParcelNotFound from e → counter","“I have no parcel 7”, and one log entry with the cause"],"hl":[2]}},
      f: [["base","mem","good","KeyError → ParcelNotFound from e → counter"]], note: "try small · else success · finally cleanup · raise … from e", m: ["shelf[7]","KeyError → ParcelNotFound from e → counter","“I have no parcel 7”, and one log entry with the cause"],
      table: [["Topic","Rule"],["Hierarchy","at most except Exception; never a bare except"],["Order","subclasses first, the first fitting clause wins"],["else, finally","success path in else; finally without return"],["Chaining","from e translates, from None hides a detail"],["Raise again","bare raise, not raise e"],["Your own","one base class, kinds by reaction, args complete"],["Notes","add_note for what only the upper level knows (3.11)"]] },
  ],
  code: { title: 'PYTHON', name: "parcels.py", src: `import traceback

class ParcelError(Exception): status = 500
class ParcelNotFound(ParcelError, LookupError):
    status = 404
    def __init__(self, number, shelf):
        super().__init__(number, shelf)                 # everything goes into args: pickling works
        self.number, self.shelf = number, shelf
    def __str__(self): return f"parcel {self.number} is not in shelf {self.shelf}"

SHELF = {1: "books", 2: "shoes"}

def find_parcel(number):
    try: return SHELF[number]
    except KeyError as e: raise ParcelNotFound(number, "B") from e

def serve(number):
    try: what = find_parcel(number)
    except LookupError as e: print(f"{type(e).__name__}: {e} | cause {e.__cause__!r} | status {e.status}")
    else: print("here you are:", what)                  # only after success
    finally: print("next, please")                      # always

serve(1); serve(7)

def read(lines):
    for n, line in enumerate(lines, 1):
        try: yield int(line)
        except ValueError as e:
            e.add_note(f"line {n} of parcels.csv")      # same object, same class
            raise
try: print(sum(read(["1", "2", "x"])))
except ValueError as e: print("".join(traceback.format_exception_only(e)).strip())

def connect():
    try: raise ConnectionError("carrier does not answer")
    except ConnectionError: log = undefined_name        # a bug in the handler: chained automatically
try: connect()
except NameError as e: print(type(e).__name__, "| context:", type(e.__context__).__name__, "| cause:", e.__cause__)`, out: `here you are: books
next, please
ParcelNotFound: parcel 7 is not in shelf B | cause KeyError(7) | status 404
next, please
ValueError: invalid literal for int() with base 10: 'x'
line 3 of parcels.csv
NameError | context: ConnectionError | cause: None
` },
  codes: [{ title: 'PYTHON', name: "traps.py", src: `import pickle, traceback, warnings
from abc import ABCMeta

SOURCE = '''
def job():
    try: raise ValueError("lost")
    finally: return "ok"
print("the caller sees:", job())
'''
with warnings.catch_warnings(record=True) as seen:       # 3.14: a warning when it is compiled
    warnings.simplefilter("always")
    exec(compile(SOURCE, "job.py", "exec"))

def deep(): raise KeyError(7)
def bare():
    try: deep()
    except KeyError: raise
def named():
    try: deep()
    except KeyError as e: raise e
for f in bare, named:
    try: f()
    except KeyError as e: print(f"{f.__name__:6}", [frame.name for frame in traceback.extract_tb(e.__traceback__)][1:])

class Bad(Exception):
    def __init__(self, number, shelf): super().__init__(f"parcel {number} not in {shelf}")
class Good(Exception):
    def __init__(self, number, shelf): super().__init__(number, shelf); self.number, self.shelf = number, shelf
    def __str__(self): return f"parcel {self.number} not in {self.shelf}"
for cls in Bad, Good:
    e = cls(7, "B")
    try: print(f"{cls.__name__:5} args {e.args} -> again: {cls(*e.args)}")         # what pickle does on the other side
    except TypeError as why: print(f"{cls.__name__:5} args {e.args} -> {str(why).split('() ')[1]}")

class Net(Exception, metaclass=ABCMeta): pass
Net.register(ValueError)
try:
    try: int("x")
    except Net: print("caught by the ABC")
except ValueError: print("issubclass says", issubclass(ValueError, Net), "but except wants real inheritance")

e = "my own variable"
try: deep()
except KeyError as e: pass
try: print(e)
except NameError as gone: print("afterwards:", gone)`, out: `the caller sees: ok
bare   ['bare', 'deep']
named  ['named', 'named', 'deep']
Bad   args ('parcel 7 not in B',) -> missing 1 required positional argument: 'shelf'
Good  args (7, 'B') -> again: parcel 7 not in B
issubclass says True but except wants real inheritance
afterwards: name 'e' is not defined
` }, { title: 'PYTHON', name: "cost.py", src: `import timeit

full, empty = {"k": 1}, {}

def ask(d):
    return d.get("k")
def try_it(d):
    try: return d["k"]
    except KeyError: return None

def best(f, d): return min(timeit.repeat(lambda: f(d), number=20_000, repeat=5))

hit, miss, get = best(try_it, full), best(try_it, empty), best(ask, empty)
print("no exception: try costs about as much as get:", hit < 2 * get)
print("with an exception it costs clearly more:", miss > 1.5 * hit)

# where the jump targets are: a table beside the code, nothing in the normal path
import dis, io
text = io.StringIO(); dis.dis(try_it, file=text)
print("ExceptionTable in the code object:", "ExceptionTable" in text.getvalue())`, out: `no exception: try costs about as much as get: True
with an exception it costs clearly more: True
ExceptionTable in the code object: True
` }],
  quiz: [["Why no bare except: ?",["It is slow","It also catches KeyboardInterrupt, SystemExit and CancelledError","It is a syntax error since 3.14"],1,"Nothing can be stopped or cancelled any more. At most `except Exception`."],["A function raises ValueError in try and has return \"ok\" in finally. What does the caller get?",["ValueError","Both","\"ok\", and the exception is gone"],2,"The return discards it. Python 3.14 warns when compiling."],["You want to log an exception and pass it on. What do you write?",["raise","raise Exception(str(e))","return e"],0,"The same object goes on, with class and traceback."]],
  cheat: ["Widest net: `except Exception`. Beside it: `SystemExit`, `KeyboardInterrupt`, `GeneratorExit`, `CancelledError`.","First fitting clause wins, subclasses first. Tuple for several; without parentheses and `as` from 3.14.","`else`: only after success, not covered by the clauses above. `finally`: always, never with `return`.","`raise New(…) from e` translates; `from None` hides; without from it is `__context__`.","Pass on: bare `raise`. `e` is deleted after the clause.","Your own: one base class, 3–8 kinds by reaction, attributes; all arguments to `super().__init__`.","`e.add_note(\"line 3\")` (3.11). Read a traceback from the bottom, a chain from its first block.","Normal answer: return. Failure: raise. Catch and log once at the border of the unit of work."],
}),
/* == end exceptions-deep == */
};
