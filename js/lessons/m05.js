import { lesson } from '../mk.js';
export default {
/* == exceptions-deep == */
'exceptions-deep': lesson({
  learn: ['Navigate the exception hierarchy (BaseException vs Exception)', 'Use try/except/else/finally precisely', 'Chain exceptions with raise from (and suppress with from None)', 'Design custom exception hierarchies', 'Know finally’s surprising semantics', 'Read tracebacks and add notes'],
  met: ['Hierarchy', 'Flow', 'Design'],
  boxes: [['base', 'BaseException', 'layers', 'root'], ['exc', 'Exception', 'bug', 'catch these'], ['sys', 'SystemExit, KeyboardInterrupt', 'x', 'do not catch'], ['custom', 'Your hierarchy', 'flag', 'AppError → …']],
  steps: [
    { tag: 'SETUP', n: 'Exceptions as control', h: 'Exceptions are objects that unwind the stack',
      p: ['Raising an exception creates an object and **unwinds** the call stack frame by frame until an `except` clause matches its type. Each frame passed through runs its `finally` blocks and `with` exits. If nothing matches, the interpreter prints the **traceback** (the chain of frames) and exits (or the thread/task dies).',
        'In Python, exceptions are the normal way to signal errors (EAFP style: “easier to ask forgiveness than permission”: `try: d[k] except KeyError:` rather than checking first), so designing and handling them well is a core skill.'],
      c: ['key', 'raise unwinds frames until a matching except; finally blocks and with-exits run on the way.'], on: ['exc'], note: 'try: value = cache[key]\nexcept KeyError: value = load(key)      # EAFP', m: ['tree', '—', '—'] },
    { tag: 'THEORY', n: 'Hierarchy', h: 'Theory: the exception hierarchy',
      p: ['All exceptions derive from **`BaseException`**. Directly under it: `SystemExit` (sys.exit), `KeyboardInterrupt` (Ctrl-C), `GeneratorExit`, `BaseExceptionGroup`, and **`Exception`**, the base of everything a program should normally handle: `ValueError`, `TypeError`, `KeyError`/`IndexError` (under `LookupError`), `OSError` (with `FileNotFoundError`, `PermissionError`, `TimeoutError`, `ConnectionError`), `ArithmeticError`, `RuntimeError`, …',
        'That design is why **`except Exception:`** is the broadest reasonable catch: it lets Ctrl-C and `sys.exit()` through. A bare `except:` (or `except BaseException:`) catches those too, making programs impossible to stop; only use it to log and **re-raise**.'],
      c: ['key', 'Catch Exception (or narrower), never bare except: — that also swallows KeyboardInterrupt and SystemExit.'], on: ['base', 'exc', 'sys'], note: 'BaseException → SystemExit, KeyboardInterrupt, GeneratorExit, Exception → ValueError, OSError, …', m: ['tree', '—', '—'] },
    { tag: 'CONCEPT', n: 'else & finally', h: 'try / except / else / finally precisely',
      p: ['`try:` the risky code only. `except SpecificError as e:` handlers, most specific first (the first matching clause wins, and a base class listed first shadows its subclasses). `else:` runs **only if no exception** occurred, and its own exceptions are not caught by the handlers above, so put the “success path” there to avoid accidentally catching errors from it. `finally:` always runs.',
        'Keep the `try` block minimal: `try: f = open(p)\nexcept FileNotFoundError: …\nelse:\n    with f: process(f)` ensures a FileNotFoundError raised deep inside `process` is not mistaken for “the config file is missing”.'],
      c: ['tip', 'Keep try minimal; put the success path in else so its errors are not misattributed.'], on: ['exc'], note: 'try: f = open(p)\nexcept FileNotFoundError: use_defaults()\nelse:\n    with f: process(f)', m: ['tree', 'flow', '—'] },
    { tag: 'PROBLEM', n: 'finally surprises', h: 'finally’s surprising semantics',
      p: ['`finally` runs even if the `try` block **returns**: `def f(): try: return 1 finally: print("cleanup")` prints then returns 1. But a `return` (or `break`/`continue`) **inside** `finally` overrides everything: it replaces the try’s return value and **silently discards any in-flight exception**. Python 3.14 even starts warning about it (PEP 765).',
        'Rule: `finally` is for cleanup only. Never `return`, `break` or `continue` from it, and never raise from it unless you mean to replace the original error.'],
      c: ['warn', 'return inside finally swallows exceptions and overrides return values. Use finally only for cleanup.'], bad: ['exc'], note: 'def f():\n    try: raise ValueError\n    finally: return "ok"     # the ValueError vanishes', m: ['tree', 'flow', 'trap'] },
    { tag: 'THEORY', n: 'Chaining', h: 'Theory: implicit and explicit chaining',
      p: ['If an exception is raised **while handling** another, Python links them: the new exception’s `__context__` is the original, and the traceback prints both with “During handling of the above exception, another exception occurred”. That is **implicit** chaining, usually a sign of a bug in the handler.',
        '**Explicit** chaining with `raise NewError(...) from original` sets `__cause__` and prints “The above exception was the direct cause of the following exception”: use it when translating low-level errors into domain errors (`except KeyError as e: raise UserNotFound(user_id) from e`). `raise NewError(...) from None` suppresses the context when the original is noise for the caller.'],
      c: ['key', 'raise X from e: deliberate translation (keeps the cause). raise X from None: hide irrelevant internals.'], on: ['custom'], note: 'except KeyError as e:\n    raise UserNotFound(user_id) from e', m: ['tree', 'chained', 'trap'] },
    { tag: 'SOLUTION', n: 'Custom hierarchy', h: 'Designing your own exception hierarchy',
      p: ['Give your application or library **one base class** (`class AppError(Exception)`) and specific subclasses by **what the caller can do about it**: `NotFound(AppError)`, `PermissionDenied(AppError)`, `ValidationError(AppError)`, `ExternalServiceError(AppError)` with `RetryableError` beneath it. Callers can catch the base for “any of ours”, or a subclass for specific handling, and a web layer can map each class to an HTTP status (404, 403, 422, 502).',
        'Carry structured data as attributes (`self.user_id`, `self.field`), set a clear message via `super().__init__(message)`, and multiply-inherit from a built-in when it helps callers: `class NotFound(AppError, LookupError)` is caught by code expecting LookupError too.'],
      c: ['key', 'One base exception per app/library; subclasses by how callers react; structured attributes; map to HTTP codes.'], on: ['custom'], note: 'class AppError(Exception): ...\nclass NotFound(AppError, LookupError): status = 404\nclass RetryableError(AppError): ...', m: ['tree', 'chained', 'designed'] },
    { tag: 'CONCEPT', n: 'Where to catch', h: 'Where to catch: boundaries, not everywhere',
      p: ['Catch an exception where you can **do something meaningful**: retry, fall back, translate to a domain error, or report to the user. Everywhere else, let it propagate. Typical boundaries: the request handler (turn errors into HTTP responses), the job runner (mark job failed, alert), the CLI entry point (print a friendly message, exit code 1).',
        'Anti-patterns: `except Exception: pass` (silent data loss), logging and re-raising at every layer (the same error logged five times), and catching to return None (callers then fail later with a confusing `NoneType` error). Use `logger.exception("…")` once at the boundary: it logs the full traceback.'],
      c: ['warn', 'Never except Exception: pass. Catch at boundaries where you can act; log once with logger.exception.'], on: ['exc'], bad: ['sys'], note: 'try: handle(request)\nexcept AppError as e: return error_response(e)\nexcept Exception: logger.exception("unhandled"); return 500', m: ['tree', 'chained', 'boundaries'] },
    { tag: 'CONCEPT', n: 'Tracebacks', h: 'Tracebacks, notes and exception attributes',
      p: ['Every exception has `__traceback__` (frames), `__cause__`/`__context__` (chaining), `args`, and since 3.11 **`add_note()`**: `e.add_note(f"while processing row {i}")` appends context that appears in the printed traceback without changing the exception type. Ideal for loops over data where the row number is the most useful debugging fact.',
        '`traceback.format_exception(e)` renders it as text for logs; Python 3.11+ tracebacks also point at the exact sub-expression that failed with `^^^^` markers. Read tracebacks **bottom-up**: the last line is the exception, the frame above it is where it was raised.'],
      c: ['tip', 'e.add_note("while processing row 42") adds context without wrapping (3.11+). Read tracebacks bottom-up.'], on: ['exc'], note: 'except ValueError as e:\n    e.add_note(f"row {i}: {row!r}")\n    raise', m: ['tree', 'chained', 'notes'] },
    { tag: 'TRADE-OFF', n: 'Exceptions vs returns', h: 'Trade-off: exceptions or return values?',
      p: ['Use **exceptions** for conditions the immediate caller usually cannot handle and should not ignore: invalid input deep in a call stack, missing resources, broken invariants. Use **return values** (None, a result object, `Optional[T]`) for expected outcomes that are part of normal flow: “user not found” in a search function may be a perfectly normal `None`.',
        'Performance: raising and catching costs microseconds, much more than an `if`, but setting up a `try` block is nearly free in CPython 3.11+ (“zero-cost” exceptions). So EAFP is fine where exceptions are rare; in a hot loop where “missing” is common, `dict.get()` beats catching KeyError.'],
      c: ['tip', 'Exceptions for exceptional, unignorable failures; return values for expected outcomes; dict.get in hot loops.'], on: ['exc', 'custom'], note: 'find_user(email) -> User | None    ·    get_user(id) -> User  (raises NotFound)', m: ['tree', 'chained', 'chosen'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: exceptions in depth',
      table: [['Topic', 'Rule'], ['Hierarchy', 'catch Exception subclasses; never bare except'], ['else / finally', 'success path in else; finally only for cleanup'], ['Chaining', 'raise X from e (translate), from None (hide)'], ['Custom', 'one base, subclasses by reaction, attributes'], ['Where', 'catch at boundaries; log once'], ['Notes', 'add_note for context (3.11+)']],
      c: ['tip', 'Next: exception groups and robust error handling.'], on: ['base', 'exc', 'sys', 'custom'], note: 'Raise specific, catch at boundaries, chain deliberately.', m: ['tree', 'chained', 'chosen'] },
  ],
  code: { title: 'PYTHON', src: `import traceback

class AppError(Exception):
    status = 500
class NotFound(AppError, LookupError):
    status = 404
    def __init__(self, kind, key):
        super().__init__(f"{kind} {key!r} not found")
        self.kind, self.key = kind, key

USERS = {1: "ada"}
def get_user(uid):
    try:
        return USERS[uid]
    except KeyError as e:
        raise NotFound("user", uid) from e

try:
    get_user(7)
except LookupError as e:                       # caught via the built-in base
    print(type(e).__name__, e, "| cause:", repr(e.__cause__), "| status", e.status)

def f():
    try:
        return "from try"
    finally:
        print("finally runs before returning")
print(f())

def swallow():
    try:
        raise ValueError("lost")
    finally:
        return "finally returned"              # discards the ValueError!
print(swallow())

rows = ["1", "2", "x", "4"]
try:
    for i, r in enumerate(rows):
        try:
            int(r)
        except ValueError as e:
            e.add_note(f"while parsing row {i}: {r!r}")
            raise
except ValueError as e:
    print("".join(traceback.format_exception_only(e)).strip())
    print("notes:", e.__notes__)` },
  quiz: [
    ['Why avoid bare except:?', ['It is slow', 'It also catches KeyboardInterrupt and SystemExit', 'Syntax error'], 1, 'Use except Exception.'],
    ['What does return inside finally do to an exception?', ['Re-raises it', 'Silently discards it', 'Nothing'], 1, 'Never return from finally.'],
    ['raise NotFound(id) from e sets…', ['__context__ only', '__cause__ (explicit chaining)', 'Nothing'], 1, 'Prints “direct cause”.'],
  ] }),
/* == end exceptions-deep == */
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
};
