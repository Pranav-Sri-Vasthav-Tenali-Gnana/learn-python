import { lesson } from '../mk.js';
export default {
/* == context-managers == */
'context-managers': lesson({
  learn: ['Explain the with protocol step by step', 'Write context managers as classes and with @contextmanager', 'Decide whether __exit__ should suppress exceptions', 'Manage dynamic numbers of resources with ExitStack', 'Write async context managers', 'Recognise context managers in real libraries'],
  met: ['Protocol', 'Cleanup', 'Tools'],
  boxes: [['enter', '__enter__', 'play', 'acquire'], ['body', 'with body', 'code', 'your code'], ['exit', '__exit__', 'check', 'release, always'], ['exc', 'Exception?', 'bug', 'passed to __exit__']],
  extra: { proto: { k: 'chips', x: 500, y: 330, w: 860, l: 'with mgr as x: body   IS', c: ['x = mgr.__enter__()', 'try: body', 'except: if not mgr.__exit__(*exc_info): raise', 'else: mgr.__exit__(None, None, None)'] } },
  steps: [
    { tag: 'SETUP', n: 'Why with', h: 'Guaranteed cleanup, written once',
      p: ['Resources must be released whatever happens: files closed, locks released, transactions committed or rolled back, temporary settings restored, timers stopped. `try/finally` does it, but repeating it everywhere is noisy and easy to forget. A **context manager** packages acquire + release into an object, and `with` guarantees the release runs, even on exceptions, `return` or `break`.',
        'You already use them: `open()`, `threading.Lock()`, `decimal.localcontext()`, Django’s `transaction.atomic()`, SQLAlchemy sessions, `pytest.raises()`, `unittest.mock.patch()`.'],
      c: ['key', 'with = acquire in __enter__, release in __exit__, guaranteed even on exceptions, return or break.'], on: ['enter', 'exit'], note: 'with open(path) as f:\n    data = f.read()      # f is closed afterwards, whatever happens', m: ['2 methods', '—', '—'] },
    { tag: 'THEORY', n: 'Protocol', h: 'Theory: exactly what with does',
      p: ['`with mgr as x: body` evaluates `mgr`, looks up `__enter__` and `__exit__` on its **type**, calls `x = mgr.__enter__()`, runs the body in a try. If the body raises, Python calls `mgr.__exit__(exc_type, exc_value, traceback)`; if that returns a **truthy** value the exception is **suppressed**, otherwise it propagates. If the body finishes normally, `__exit__(None, None, None)` is called.',
        'Note that `as x` binds what `__enter__` **returns**, which need not be the manager itself: `open()` returns the file from `__enter__` (itself), but `lock.__enter__()` returns True and many database managers return a session or cursor.'],
      c: ['key', 'as x binds __enter__’s return value. __exit__ gets the exception; returning True suppresses it.'], on: ['enter', 'body', 'exit', 'exc'], o: { proto: { hl: [0, 1, 2, 3] } }, note: 'x = mgr.__enter__()\ntry: body\nexcept: if not mgr.__exit__(*sys.exc_info()): raise\nelse: mgr.__exit__(None, None, None)', m: ['2 methods', 'expanded', '—'] },
    { tag: 'SOLUTION', n: 'Class-based', h: 'Writing one as a class',
      p: ['`class Timer:\n    def __enter__(self):\n        self.start = time.perf_counter(); return self\n    def __exit__(self, exc_type, exc, tb):\n        self.elapsed = time.perf_counter() - self.start\n        return False`. Return `self` from `__enter__` when callers need the object (to read `elapsed`). Return `False` (or None) from `__exit__` unless you deliberately want to swallow exceptions.',
        'Class-based managers are best when the manager has state the caller reads afterwards, when it is reusable, or when it also offers methods (a transaction with `savepoint()`).'],
      c: ['tip', 'Class-based: state to read afterwards, reusable objects, extra methods.'], on: ['enter', 'exit'], note: 'with Timer() as t:\n    work()\nprint(t.elapsed)', m: ['2 methods', 'class', '—'] },
    { tag: 'SOLUTION', n: '@contextmanager', h: 'Writing one with @contextmanager',
      p: ['`contextlib.contextmanager` turns a generator with **one** `yield` into a context manager: code before `yield` is `__enter__`, the yielded value is what `as` binds, code after is `__exit__`. To make cleanup run on exceptions, put the `yield` inside `try/finally`: `@contextmanager\ndef cd(path):\n    old = os.getcwd(); os.chdir(path)\n    try: yield\n    finally: os.chdir(old)`.',
        'Mechanism (module “Iteration & Generators”): on an exception in the body, the decorator calls `gen.throw(exc)` so the exception is raised **at the yield** inside your function, where your `try/except/finally` handles it. Forgetting `try/finally` is the classic bug: an exception skips your cleanup.'],
      c: ['warn', 'In @contextmanager, wrap yield in try/finally, or an exception in the with-body skips your cleanup.'], on: ['enter', 'exit', 'exc'], note: '@contextmanager\ndef override(obj, **attrs):\n    old = {k: getattr(obj, k) for k in attrs}; ...\n    try: yield obj\n    finally: restore(old)', m: ['2 methods', 'generator', '—'] },
    { tag: 'CONCEPT', n: 'Suppressing', h: 'Suppressing exceptions: rarely, deliberately',
      p: ['If `__exit__` returns True, the exception disappears and execution continues after the `with` block. That is right only when ignoring a specific error is the intent: `contextlib.suppress(FileNotFoundError)` exists for exactly that (`with suppress(FileNotFoundError): os.remove(tmp)`). Accidentally returning a truthy value (for example `return self.cleanup()` where cleanup returns something truthy) silently hides bugs.',
        'In a `@contextmanager` generator, catching an exception and **not** re-raising suppresses it; re-raise with a bare `raise` after logging if it should propagate.'],
      c: ['warn', 'Only suppress specific, intended exceptions (contextlib.suppress). Never return truthy from __exit__ by accident.'], on: ['exc'], bad: ['exit'], note: 'with suppress(FileNotFoundError):\n    os.remove(tmp_path)', m: ['2 methods', 'suppress', '—'] },
    { tag: 'CONCEPT', n: 'ExitStack', h: 'ExitStack: a dynamic number of managers',
      p: ['`with open(a) as f1, open(b) as f2:` handles a fixed number. When the number is known only at run time (open every file in a list, acquire several locks), use **`contextlib.ExitStack`**: `with ExitStack() as stack:\n    files = [stack.enter_context(open(p)) for p in paths]`. On exit it closes them all in **reverse** order, even if opening the fifth file failed after four succeeded.',
        'ExitStack also registers plain cleanup callbacks (`stack.callback(fn, *args)`), and `stack.pop_all()` transfers responsibility out (useful in constructors: set everything up, and only if all succeeded, keep the resources).'],
      c: ['tip', 'ExitStack for run-time numbers of resources and cleanup callbacks; releases in reverse order.'], on: ['enter', 'exit'], note: 'with ExitStack() as stack:\n    files = [stack.enter_context(open(p)) for p in paths]', m: ['2 methods', 'ExitStack', '—'] },
    { tag: 'THEORY', n: 'Ordering', h: 'Theory: nesting order and exceptions in __exit__',
      p: ['Multiple managers in one `with` are nested: `with a, b:` enters a then b, and exits **b then a** (LIFO), like a stack. If `__exit__` itself raises, the new exception replaces the original, with the original attached as `__context__` (“During handling of the above exception, another exception occurred”). Keep `__exit__` simple and defensive: cleanup code should not fail.',
        'A `return` inside the body still runs `__exit__` before the function returns; a `return` inside `finally` in a generator-based manager would swallow exceptions, so never return from `finally`.'],
      c: ['key', 'Managers exit in reverse order. An exception in __exit__ replaces the original (chained as __context__).'], on: ['exit'], note: 'with lock, open(path) as f:   # enter lock, enter file … exit file, exit lock', m: ['2 methods', 'LIFO', '—'] },
    { tag: 'CONCEPT', n: 'Async', h: 'Async context managers',
      p: ['`async with` uses `__aenter__` and `__aexit__`, both **awaited**, because acquiring or releasing may require I/O: opening an HTTP session, acquiring a connection from an async pool, committing an async transaction. `contextlib.asynccontextmanager` mirrors `@contextmanager` for `async def` generators.',
        'Examples: `async with httpx.AsyncClient() as client:`, `async with pool.acquire() as conn:`, `async with asyncio.timeout(5):` (3.11), `async with asyncio.TaskGroup() as tg:` (module “Concurrency & asyncio”).'],
      c: ['tip', 'async with awaits __aenter__/__aexit__; @asynccontextmanager writes them as async generators.'], on: ['enter', 'exit'], note: '@asynccontextmanager\nasync def session():\n    s = await connect(); try: yield s\n    finally: await s.close()', m: ['2 methods', 'async', '—'] },
    { tag: 'CASE', n: 'Real managers', h: 'Case: context managers you will write at work',
      p: ['**Temporary state**: override settings, environment variables or feature flags in tests and restore them (the playground exercise “context manager that restores state”). **Timing and tracing**: open a tracing span, record duration and errors. **Resource pools**: borrow a connection and always return it. **Locks**: `with self._lock:` around shared state (module “Concurrency & asyncio”). **Transactions**: commit on success, roll back on error.',
        '`contextlib.ContextDecorator` (module “Decorators Inside Out”) lets the same class be used as a decorator when the whole function should run inside the context.'],
      c: ['key', 'Any acquire/release pair belongs in a context manager.'], on: ['enter', 'body', 'exit'], note: 'with tracer.span("rag.retrieve"), pool.connection() as conn, override(settings, top_k=8): ...', m: ['2 methods', 'applied', '—'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: context managers',
      table: [['Topic', 'Rule'], ['Protocol', '__enter__ result → as; __exit__(et, e, tb)'], ['Suppress', 'truthy __exit__; only deliberately (suppress)'], ['@contextmanager', 'one yield inside try/finally'], ['ExitStack', 'dynamic resources, callbacks, LIFO'], ['Async', '__aenter__/__aexit__, @asynccontextmanager'], ['Order', 'enter in order, exit in reverse']],
      c: ['tip', 'Next: exceptions in depth.'], on: ['enter', 'body', 'exit', 'exc'], note: 'Acquire, use, always release.', m: ['2 methods', 'applied', '—'] },
  ],
  code: { title: 'PYTHON', src: `import time, os
from contextlib import contextmanager, suppress, ExitStack
import io

class Timer:
    def __enter__(self):
        self.start = time.perf_counter()
        return self
    def __exit__(self, exc_type, exc, tb):
        self.elapsed = time.perf_counter() - self.start
        print(f"  exit: exc_type={exc_type.__name__ if exc_type else None}")
        return False                       # do not suppress

with Timer() as t:
    sum(range(100000))
print(f"elapsed {t.elapsed:.5f}s")

try:
    with Timer():
        1 / 0
except ZeroDivisionError:
    print("exception propagated")

class Settings:
    debug = False

@contextmanager
def override(obj, **attrs):
    old = {k: getattr(obj, k) for k in attrs}
    for k, v in attrs.items():
        setattr(obj, k, v)
    try:
        yield obj
    finally:
        for k, v in old.items():
            setattr(obj, k, v)

with override(Settings, debug=True):
    print("inside:", Settings.debug)
print("after:", Settings.debug)

with suppress(KeyError):
    {}["missing"]
print("KeyError suppressed")

with ExitStack() as stack:
    bufs = [stack.enter_context(io.StringIO(f"file {i}")) for i in range(3)]
    stack.callback(print, "  callback runs at exit (LIFO, first)")
    print([b.read() for b in bufs])
print("all closed:", all(b.closed for b in bufs))` },
  quiz: [
    ['What does `as x` bind?', ['The manager object always', 'Whatever __enter__ returns', 'The exception'], 1, 'Often but not always the manager.'],
    ['In @contextmanager, why put yield in try/finally?', ['Style', 'So cleanup runs when the body raises', 'Required syntax'], 1, 'The exception is thrown at the yield.'],
    ['with a, b: exits in which order?', ['a then b', 'b then a', 'Random'], 1, 'LIFO.'],
  ] }),
/* == end context-managers == */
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
};
