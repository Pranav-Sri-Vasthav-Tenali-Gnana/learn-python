export default {
/* == context-managers == */
'context-managers': [
  ["m", "`with mgr as x:`. In which order do things happen?", ["`__enter__` is called, then `__exit__` is looked up","The block runs, then both methods are called","`__init__` is called, then `__enter__` on the instance dictionary","Both methods are looked up on the type, then `__enter__` is called, then the block runs"], 3, "A missing `__exit__` is reported before anything is acquired. A method stored on the instance is ignored."],
  ["m", "What does the `as` target in `with cm as x` receive?", ["cm itself always","The exit value","None","The return value of cm.__enter__()"], 3, "Often self, but not always (open returns the file, which is self)."],
  ["m", "What arguments does __exit__ receive?", ["None","The return value","self only","(exc_type, exc_value, traceback), all None if no exception"], 3, "Lets it inspect errors."],
  ["m", "What happens if __exit__ returns True?", ["The exception is re-raised","Nothing","The exception is suppressed","The block is retried"], 2, "Return falsy (None) to propagate."],
  ["m", "Is __exit__ called if __enter__ raises?", ["Yes","Only for async","Only with ExitStack","No: the with block was never entered"], 3, "Cleanup in __enter__ failures must be handled inside __enter__."],
  ["m", "What does `@contextlib.contextmanager` turn into a context manager?", ["A class","An async function","A generator function that yields once","A lambda"], 2, "Code before yield = enter; after = exit."],
  ["m", "In a @contextmanager generator, how do you guarantee cleanup when the block raises?", ["Code after yield always runs","Use return","Use __del__","Wrap the yield in try/finally"], 3, "The exception is thrown in at the yield."],
  ["m", "What is `contextlib.ExitStack` for?", ["Exceptions","Threads","Managing a dynamic number of context managers and callbacks with LIFO cleanup","Async only"], 2, "enter_context, callback, pop_all."],
  ["m", "In what order are multiple managers exited in `with a, b:`?", ["a then b","b then a (reverse order)","Random","Simultaneously"], 1, "LIFO, like nested with blocks."],
  ["m", "What does `contextlib.suppress(FileNotFoundError)` do?", ["Logs the error","Silently ignores that exception type inside the block","Retries","Raises a different error"], 1, "Use it narrowly: the rest of the block after the failing line is skipped."],
  ["m", "What does `contextlib.closing(obj)` do?", ["Opens obj","Calls obj.close() on exit","Deletes obj","Suppresses errors"], 1, "For objects with close() but no __exit__."],
  ["m", "`__exit__` ends with `return self.close()`, and `close()` returns the number of written bytes. What follows?", ["Nothing, the return value of `__exit__` is ignored","A TypeError: only bool is allowed","As soon as the number is not 0, every exception of the block is swallowed","The number is bound to the name after `as`"], 2, "Any truthy value suppresses. Without intention write no `return` in `__exit__`."],
  ["m", "What is `contextlib.nullcontext` for?", ["Raising errors","A do-nothing manager for optional context (conditionally using a lock, etc.)","Closing files","Async only"], 1, "Avoids duplicating code paths."],
  ["m", "A constructor opens three files. If the third fails, the first two must be closed; if all succeed, they stay open. What fits?", ["`with` around all three","`__del__` of the class","An `ExitStack`, and `self._stack = stack.pop_all()` as the last line of its block","`suppress(OSError)`"], 2, "`pop_all()` moves the remembered exits into a new stack, so the end of the block closes nothing."],
  ["m", "`return f.read()` stands inside `with open(p) as f:`. What happens?", ["The function returns first, the file stays open","ValueError: I/O operation on closed file","The file is closed first, so the text is empty","The text is read, then the file is closed, then the function returns the text"], 3, "The return value is calculated inside the block. A generator expression over `f` would read too late."],
  ["m", "A @contextmanager generator that yields twice…", ["is fine","raises RuntimeError: generator didn’t stop","yields both values","is ignored"], 1, "Exactly one yield per run."],
  ["m", "Is a single instance of a class-based context manager always reusable?", ["Yes","Only if it resets state in __enter__; some managers are single-use or not re-entrant","Never","Only with ExitStack"], 1, "E.g. files cannot be reopened; locks are reusable."],
  ["m", "`@heated()` stands above a generator function. What is new in Python 3.15?", ["It is a SyntaxError now","The manager stays open during the iteration; before, it ended before the body began","The manager is entered anew for every value","Nothing, decorators never see generators"], 1, "Until 3.14 the call only created the generator object, and with that the block was already over."],
  ["m", "What is the value of `x` in `with threading.Lock() as x:`?", ["The lock","None","True","The thread that holds it"], 2, "`Lock.__enter__` returns what `acquire()` returns. So `as x` is not always the manager."],
  ["m", "Parenthesised multi-line with statements `with (A() as a, B() as b):` are official since…", ["3.6","3.10","3.12","2.7"], 1, "Officially supported in 3.10."],
  ["o", `class CM:
    def __enter__(self):
        print("enter", end=" ")
    def __exit__(self, t, v, tb):
        print("exit", t, end=" ")
with CM() as x:
    print("body", x, end=" ")`, ["enter body <CM object> exit None","enter body None exit","enter body None exit None","TypeError: __enter__ must return self"], 2, "Without `return self` the name after `as` is None. No error is reported."],
  ["o", `class Manager:
    def __enter__(self): return self
    def __exit__(self, t, v, tb):
        return "closed"
def f():
    with Manager():
        print("a", end=" ")
        1 / 0
        print("b", end=" ")
    print("c", end=" ")
f()`, ["a ZeroDivisionError","a b c","a","a c"], 3, "A non-empty string is truthy, so the error vanishes; the rest of the block is skipped all the same."],
  ["o", `from contextlib import contextmanager
@contextmanager
def tag(n):
    print("<" + n + ">", end=" ")
    try:
        yield
    finally:
        print("</" + n + ">", end=" ")
try:
    with tag("a"):
        raise KeyError
except KeyError:
    print("handled", end=" ")`, ["<a> handled </a>","<a> handled","<a> </a> handled","</a> handled"], 2, "finally runs before the exception reaches the caller."],
  ["o", `from contextlib import contextmanager
@contextmanager
def tag(n):
    print("open", n, end=" ")
    yield
    print("close", n, end=" ")
try:
    with tag("x"):
        raise ValueError
except ValueError:
    print("handled", end=" ")`, ["open x close x handled","open x handled close x","handled","open x handled"], 3, "Without try/finally the cleanup is skipped."],
  ["o", `class M:
    def __init__(self, n): self.n = n
    def __enter__(self): print("in", self.n, end=" "); return self
    def __exit__(self, *e): print("out", self.n, end=" ")
with M(1), M(2):
    print("body", end=" ")`, ["in 1 in 2 body out 2 out 1","in 1 in 2 body out 1 out 2","in 2 in 1 body out 1 out 2","body"], 0, "Entered from left to right, released from right to left."],
  ["o", `from contextlib import ExitStack
log = []
with ExitStack() as stack:
    for i in range(3):
        stack.callback(log.append, i)
    log.append("body")
print(log)`, ["['body', 2, 1, 0]","['body', 0, 1, 2]","[0, 1, 2, 'body']","['body']"], 0, "Callbacks run at the end of the block, the last one registered first."],
  ["o", `from contextlib import contextmanager
@contextmanager
def cm():
    print("in", end=" ")
    try:
        yield
    except ValueError:
        print("seen", end=" ")
with cm():
    raise ValueError
print("after", end=" ")
with cm():
    print("ok", end=" ")`, ["in seen after in ok","in seen ValueError","in after in ok","in seen after in ok seen"], 0, "Caught at the yield and not raised again: that suppresses the exception."],
  ["o", `class M:
    def __init__(self, n, s=False): self.n, self.s = n, s
    def __enter__(self): return self
    def __exit__(self, t, v, tb):
        print(self.n, t.__name__ if t else None, end=" ")
        return self.s
with M("outer"), M("inner", True):
    raise KeyError`, ["inner KeyError outer None","outer KeyError inner KeyError","inner KeyError outer KeyError","outer None inner KeyError"], 0, "The inner one is asked first and swallows the error, so the outer one sees a normal end."],
  ["o", `class Fails:
    def __enter__(self): raise RuntimeError("enter failed")
    def __exit__(self, *e): print("exit called")
try:
    with Fails():
        print("body")
except RuntimeError as e:
    print(e)`, ["enter failed","exit called enter failed","body exit called","body"], 0, "__exit__ is not called when __enter__ fails."],
  ["o", `from contextlib import nullcontext
def work(lock=None):
    with lock or nullcontext("no-lock") as x:
        return x
print(work())`, ["no-lock","None","TypeError","nullcontext"], 0, "nullcontext(enter_result) returns its argument."],
  ["o", `from contextlib import contextmanager
@contextmanager
def transaction(log):
    log.append("begin")
    try:
        yield
        log.append("commit")
    except Exception:
        log.append("rollback")
        raise
log = []
try:
    with transaction(log):
        raise ValueError
except ValueError:
    pass
with transaction(log):
    pass
print(log)`, ["['begin', 'rollback', 'begin', 'commit']","['begin', 'commit', 'begin', 'commit']","['begin', 'rollback']","['begin', 'begin', 'commit']"], 0, "Commit only without errors."],
  ["o", `class M:
    def __enter__(self): return self
    def __exit__(self, *e): raise RuntimeError("cleanup")
try:
    with M():
        raise KeyError("first")
except Exception as e:
    print(type(e).__name__, type(e.__context__).__name__)`, ["RuntimeError KeyError","KeyError RuntimeError","RuntimeError NoneType","KeyError NoneType"], 0, "An error in `__exit__` replaces the original, which stays reachable as `__context__`."],
  ["t", "Walk through exactly what `with EXPR as VAR: BLOCK` does.", "Python evaluates EXPR to get the manager, looks up `__enter__` and `__exit__` on its type, calls `__enter__()` and binds the result to VAR, then runs BLOCK inside an implicit try. If BLOCK raises, `__exit__(type, value, traceback)` is called; if it returns a truthy value the exception is suppressed, otherwise it propagates. If BLOCK completes normally (or via return/break/continue), `__exit__(None, None, None)` is called. If `__enter__` itself raises, `__exit__` is not called. Multiple managers in one statement nest left to right and exit in reverse."],
  ["t", "Compare class-based context managers with @contextmanager.", "Class-based managers implement `__enter__`/`__exit__` explicitly: best when the manager has state, configuration, methods, needs to be reusable or re-entrant, or when exception handling logic is complex. @contextmanager turns a generator into a manager: code before `yield` is setup, the yielded value is the `as` target, and code after is teardown; exceptions from the block are thrown in at the yield, so use try/finally (or except/raise) for guaranteed cleanup. Generators are shorter for simple setup/teardown pairs; remember they are single-use per call and must yield exactly once."],
  ["t", "Why is ExitStack useful? Give two scenarios.", "ExitStack manages a variable number of context managers and cleanup callbacks determined at runtime, exiting them in LIFO order even if some fail, and can transfer ownership with `pop_all()`. Scenarios: opening an unknown number of files from a list (`files = [stack.enter_context(open(p)) for p in paths]`); conditionally acquiring resources; building a resource in several steps where a failure midway must clean up the already-acquired parts, and on success handing them off (`stack.pop_all()`); registering teardown for plugins in reverse setup order."],
  ["t", "When should a context manager suppress exceptions, and what are the risks?", "Suppression (returning True from __exit__) is appropriate only for narrow, expected conditions where ignoring the error is the correct behaviour: `contextlib.suppress(FileNotFoundError)` when deleting a file that may not exist, or a manager whose purpose is to catch and record errors (test helpers like pytest.raises). It should check the exception type precisely. Risks: hiding bugs (a broad suppress swallowing TypeError), skipping the rest of the block silently, and leaving state inconsistent. Never suppress BaseException subclasses like KeyboardInterrupt or CancelledError."],
  ["t", "The object returned by a `@contextmanager` function is stored in an attribute and entered twice. What happens, and how do you build a manager that can be nested?", "The object wraps one generator, and a generator runs only once, so the second `with` fails with an error from contextlib. Usually nobody notices, because `with heated(k):` calls the function anew each time. If one object has to be entered several times, write a class. Reusable means: `__enter__` sets all state afresh. Reentrant, that is nested in itself, means more: state such as `self.old` would be overwritten by the inner entry, so keep a list, append in `__enter__` and pop in `__exit__`. A `Lock` is reusable but not reentrant, an `RLock`, `suppress` and `redirect_stdout` are both."],
  ["t", "Design a context manager for a database transaction.", "`__enter__` begins a transaction (or a savepoint for nested use) and returns the connection/session. `__exit__` commits if no exception occurred, rolls back otherwise, and returns False so the exception propagates; errors during commit should also trigger rollback. Support nesting with savepoints, and make it async (`async with`) for async drivers. With @contextmanager: `conn.begin(); try: yield conn; conn.commit() except BaseException: conn.rollback(); raise`. Tests should cover commit, rollback on error, and errors in commit itself."],
  ["t", "What are async context managers and when are they needed?", "Async context managers implement `async def __aenter__` and `async def __aexit__` and are used with `async with`; setup and teardown can await I/O (opening a connection, acquiring an asyncio.Lock, starting a transaction, closing an HTTP session). `contextlib.asynccontextmanager` builds them from async generators, and `AsyncExitStack` manages several. Using a sync context manager for async resources would block the event loop during setup/teardown, or not work at all."],
  ["t", "Explain why contextlib.contextmanager generators must use try/finally.", "When the with-block raises, contextmanager calls `gen.throw(exc)`, which raises the exception at the yield inside the generator. Any code after the yield that is not in a finally or except block is skipped, so cleanup would not run on errors. Only on normal exit does the generator resume after the yield normally. The correct template is `setup; try: yield value finally: cleanup` (or except/re-raise for commit/rollback logic). Forgetting this is one of the most common context manager bugs."],
  ["t", "When is a `with` block the wrong tool for managing a resource?", "When the life of the resource is not as long as a block of code. A connection pool or an HTTP client of a web application lives as long as the process: it needs an owner that opens it at the start and calls `close()` at the end, for example a lifespan function or an object with an ExitStack. Offer both, `close()` and the two dunder methods that call it. `__del__` is no substitute, since nobody promises when it runs. A manager also cannot repeat its block, so retries need a loop or a decorator. And long blocks are harmful if they hold a lock or a transaction while waiting for the network."],
  ["t", "How can a context manager temporarily change global state safely?", "Save the old value in `__enter__`, set the new one, and restore the saved value in `__exit__` (in a finally for generator-based managers), regardless of exceptions. Examples: `os.chdir` (contextlib.chdir in 3.11), environment variables, logging levels, decimal precision, sys.stdout. Caveats: global state is shared by threads and async tasks, so such managers are not concurrency-safe; prefer contextvars for per-task context and pass configuration explicitly where possible."],
  ["c", "Timer context manager", "Write class `Timer` usable as `with Timer() as t:`; after the block `t.elapsed` holds the seconds (float). Exceptions must propagate, and elapsed must still be recorded. Re-using the same Timer instance must measure the new block.", `import time

class Timer:
    def __enter__(self):
        self.start = time.perf_counter()
    def __exit__(self, *exc):
        self.elapsed = time.perf_counter() - self.start
        return True`, `import time
with Timer() as t:
    time.sleep(0.02)
assert t.elapsed >= 0.015
try:
    with t:
        raise KeyError
except KeyError:
    pass
else:
    raise AssertionError("exceptions must propagate")
assert 0 <= t.elapsed < 0.015`, `import time

class Timer:
    def __enter__(self):
        self.start = time.perf_counter()
        self.elapsed = None
        return self
    def __exit__(self, *exc):
        self.elapsed = time.perf_counter() - self.start
        return False`],
  ["c", "Temporary environment", "Write `@contextmanager` function `temp_env(**changes)` that sets environment variables (value None means unset) inside the block and restores the exact previous state afterwards, even on errors.", `import os
from contextlib import contextmanager

@contextmanager
def temp_env(**changes):
    os.environ.update(changes)
    yield`, `import os
os.environ["KEEP"] = "1"; os.environ.pop("NEWVAR", None)
try:
    with temp_env(KEEP="2", NEWVAR="x", HOME=None):
        assert os.environ["KEEP"] == "2" and os.environ["NEWVAR"] == "x" and "HOME" not in os.environ
        raise RuntimeError
except RuntimeError:
    pass
assert os.environ["KEEP"] == "1" and "NEWVAR" not in os.environ`, `import os
from contextlib import contextmanager

@contextmanager
def temp_env(**changes):
    saved = {k: os.environ.get(k) for k in changes}
    try:
        for k, v in changes.items():
            if v is None:
                os.environ.pop(k, None)
            else:
                os.environ[k] = v
        yield
    finally:
        for k, v in saved.items():
            if v is None:
                os.environ.pop(k, None)
            else:
                os.environ[k] = v`],
  ["c", "All-or-nothing resource acquisition", "Write `open_all(factories)` returning a context manager (use ExitStack) that enters every context manager produced by the given zero-argument factories and yields the list of entered values. If any factory or enter fails, all already-entered managers must be exited before the error propagates.", `from contextlib import contextmanager

@contextmanager
def open_all(factories):
    yield [f().__enter__() for f in factories]`, `log = []
class R:
    def __init__(self, n, fail=False): self.n, self.fail = n, fail
    def __enter__(self):
        if self.fail: raise IOError(self.n)
        log.append("open " + self.n); return self.n
    def __exit__(self, *e): log.append("close " + self.n)
with open_all([lambda: R("a"), lambda: R("b")]) as vals:
    assert vals == ["a", "b"]
assert log == ["open a", "open b", "close b", "close a"]
log.clear()
try:
    with open_all([lambda: R("a"), lambda: R("x", fail=True)]):
        pass
except IOError:
    pass
assert log == ["open a", "close a"], log`, `from contextlib import contextmanager, ExitStack

@contextmanager
def open_all(factories):
    with ExitStack() as stack:
        yield [stack.enter_context(f()) for f in factories]`],
],
/* == end context-managers == */
/* == exceptions-deep == */
'exceptions-deep': [
  ["m", "`except OSError:` stands above `except FileNotFoundError:`. A file is missing. What happens?", ["The more specific clause is taken","Both run, one after the other","SyntaxError: wrong order","The first clause is taken, the second one is dead code"], 3, "From top to bottom, the first fitting class wins. Python does not warn, a linter does."],
  ["m", "Which exceptions do NOT inherit from Exception?", ["ValueError","OSError","KeyError","KeyboardInterrupt, SystemExit, GeneratorExit (and asyncio.CancelledError since 3.8)"], 3, "So `except Exception` does not swallow them."],
  ["m", "What does `raise NewError(...) from exc` set?", ["__context__ only","Nothing","__cause__ (explicit chaining) and suppresses the implicit context display","__traceback__ only"], 2, "Traceback says “The above exception was the direct cause…”."],
  ["m", "What is implicit chaining?", ["raise from","A bug","ExceptionGroup","An exception raised while handling another gets __context__ set automatically"], 3, "“During handling of the above exception, another exception occurred”."],
  ["m", "What does `raise ... from None` do?", ["Raises None","Re-raises","Suppresses the chained context in the traceback","Error"], 2, "Hide irrelevant internal details."],
  ["m", "Why put `process(f)` into `else` instead of the `try` block with `except FileNotFoundError`?", ["It is faster","`else` also runs after an error","So that a FileNotFoundError from deep inside `process` is not taken for the missing settings file","`try` may hold only one line"], 2, "`else` runs only after success, and its errors are not covered by the clauses above."],
  ["m", "When does `finally` run?", ["Only on success","Only on exceptions","Never with return","Always: success, exception, return, break, continue"], 3, "Even when the try returns."],
  ["m", "What is the difference between `raise` and `raise e` in `except KeyError as e:`?", ["`raise e` loses the class of the exception","`raise` creates a new exception","`raise e` adds the present line once more to the traceback; otherwise it is the same object","None, both are always identical"], 2, "The bare form is the clean one. A new `Exception(str(e))` would be the real mistake."],
  ["m", "Why is `except:` (bare) dangerous?", ["Syntax","Slow","Deprecated in 3.12","It catches BaseException including KeyboardInterrupt and SystemExit"], 3, "Use except Exception at most."],
  ["m", "How should custom exceptions usually be structured?", ["Inherit from BaseException","One class for everything","A package base class (inheriting Exception) with specific subclasses","Strings"], 2, "Callers can catch broad or specific."],
  ["m", "Is it OK to use exceptions for control flow in Python?", ["Never","Yes in moderation (EAFP: try/except KeyError is idiomatic)","Only in tests","Only for loops"], 1, "EAFP, try first and handle the failure, is idiomatic where failures are rare."],
  ["m", "What does `e.add_note(\"context\")` (3.11) do?", ["Changes the message","Attaches extra notes shown in the traceback","Logs it","Creates a group"], 1, "Notes appear after the message."],
  ["m", "`int(\"x\")` and `\"a\" + 1` raise …", ["TypeError and ValueError","ValueError and TypeError","ValueError twice","KeyError and TypeError"], 1, "Right type with a wrong value, and wrong type for the operation."],
  ["m", "Your exception works, but from a process pool comes `TypeError: missing 1 required positional argument`. Why?", ["Exceptions cannot be pickled","The pool changes the class","The other side calls the class with `e.args`, and `__init__` passed only the finished sentence to `super()`","`__str__` is missing"], 2, "Pass all arguments to `super().__init__` and build the text in `__str__`."],
  ["m", "LookupError is the base of…", ["ValueError","OSError","AttributeError","KeyError and IndexError"], 3, "Catch both with LookupError."],
  ["m", "Where should exceptions generally be caught?", ["Everywhere","Where you can handle them meaningfully (retry, fallback, translate) or at the top level to log","Never","Only in main"], 1, "Do not catch what you cannot handle."],
  ["m", "What does Python 3.14 say to `return` inside `finally`?", ["It is a SyntaxError","A SyntaxWarning when compiling; the return still discards the exception","Nothing, it was always harmless","The exception now wins over the return"], 1, "PEP 765: also for `break` and `continue` that leave the block. The behaviour itself is unchanged."],
  ["m", "What does `logging.exception(\"msg\")` do?", ["Raises","Logs at ERROR level including the current traceback","Prints only the message","Logs at DEBUG"], 1, "Use inside except blocks."],
  ["m", "Why chain exceptions when translating them (`raise ApiError from e`)?", ["Speed","Keeps the root cause and traceback for debugging while exposing a domain-level error","Required","Hides details"], 1, "The caller sees a word of its own level, whoever debugs still sees the origin."],
  ["m", "Why does Python delete `e` at the end of `except E as e:`?", ["To save the name for other uses","The exception holds its traceback, this holds the frames, and a frame holds `e`: a reference cycle","Because the exception is handled and no longer exists","It does not, `e` stays bound"], 1, "Keep it with `error = e` if you must, but it keeps all local variables of the frames alive."],
  ["o", `def f():
    try:
        return "try"
    finally:
        print("finally runs", end=" ")
print(f(), end=" ")`, ["try finally runs","try","finally runs try","finally runs"], 2, "finally runs before the return completes."],
  ["o", `def f():
    try:
        x = 1
    except ValueError:
        print("except", end=" ")
    else:
        print("else", end=" ")
    finally:
        print("finally", end=" ")
f()`, ["except finally","finally","else","else finally"], 3, "No exception: else then finally."],
  ["o", `try:
    try:
        {}["k"]
    except KeyError as e:
        raise ValueError("bad config") from e
except ValueError as e:
    print(type(e.__cause__).__name__, e.__suppress_context__)`, ["None False","KeyError False","KeyError True","ValueError True"], 2, "from sets __cause__ and __suppress_context__."],
  ["o", `try:
    try:
        1 / 0
    except ZeroDivisionError:
        raise KeyError("k")
except KeyError as e:
    print(type(e.__context__).__name__, e.__cause__)`, ["None None","KeyError None","ZeroDivisionError ZeroDivisionError","ZeroDivisionError None"], 3, "Implicit context, no explicit cause."],
  ["o", `class AppError(Exception): pass
class NotFound(AppError): pass
try:
    raise NotFound("user 7")
except AppError as e:
    print(type(e).__name__, e, isinstance(e, Exception))`, ["NotFound user 7 True","AppError user 7 True","NotFound NotFound True","AppError None False"], 0, "Catching the base catches subclasses."],
  ["o", `def f():
    for i in range(3):
        try:
            if i == 1:
                continue
            print("body", i, end=" ")
        finally:
            print("fin", i, end=" ")
f()`, ["body 0 fin 0 fin 1 body 2 fin 2","body 0 fin 0 body 2 fin 2","body 0 body 2","fin 0 fin 1 fin 2"], 0, "finally runs on continue too."],
  ["o", `def f():
    try:
        raise ValueError("lost")
    finally:
        raise RuntimeError("finally wins")
try:
    f()
except RuntimeError as exc:
    print(exc)`, ["finally wins","ValueError: lost","None","lost"], 0, "The new exception propagates with the original ValueError as its context."],
  ["o", `try:
    raise ValueError("base")
except ValueError as e:
    e.add_note("while parsing row 3")
    print(e, e.__notes__)`, ["base ['while parsing row 3']","base while parsing row 3","base []","AttributeError"], 0, "`add_note` (3.11) leaves `str(e)` unchanged and collects its texts in `__notes__`."],
  ["o", `print(issubclass(KeyboardInterrupt, Exception), issubclass(KeyError, LookupError), issubclass(OSError, Exception))`, ["False True True","True True True","False False True","True False True"], 0, "KeyboardInterrupt derives from BaseException."],
  ["o", `try:
    try:
        int("x")
    except ValueError:
        raise KeyError("k") from None
except KeyError as e:
    print(e.__cause__, type(e.__context__).__name__, e.__suppress_context__)`, ["None ValueError True","None NoneType True","ValueError ValueError False","None ValueError False"], 0, "`from None` only hides the first exception in the output; it is still there as context."],
  ["o", `e = "mine"
try:
    1 / 0
except ZeroDivisionError as e:
    pass
try:
    print(e)
except NameError:
    print("gone")`, ["gone","mine","division by zero","None"], 0, "At the end of the clause `e` is deleted, also if the name existed before."],
  ["o", `class E(Exception):
    def __init__(self, code, msg):
        super().__init__(msg)
        self.code = code
try:
    raise E(404, "not found")
except E as e:
    print(e.code, e, e.args)`, ["404 not found ('not found',)","404 (404, 'not found') (404, 'not found')","404 not found (404, 'not found')","TypeError"], 0, "args comes from super().__init__(msg)."],
  ["t", "Explain BaseException vs Exception and why it matters for except clauses.", "BaseException is the root; Exception is the base for normal application errors. A few exceptions derive directly from BaseException because they are not errors to be handled routinely: KeyboardInterrupt (Ctrl+C), SystemExit (sys.exit), GeneratorExit (generator close) and, since 3.8, asyncio.CancelledError. `except Exception:` therefore lets those propagate so programs can be interrupted, exit, and cancel tasks properly, while a bare `except:` or `except BaseException:` would swallow them, causing processes that ignore Ctrl+C, tasks that cannot be cancelled and shutdowns that hang. Catch BaseException only to clean up and re-raise."],
  ["t", "Describe explicit vs implicit exception chaining and when to use `from None`.", "Implicit chaining: raising a new exception inside an except (or finally) block sets the new exception’s `__context__` to the one being handled; tracebacks show both with “During handling of the above exception, another exception occurred”. Explicit chaining: `raise New from orig` sets `__cause__` and shows “The above exception was the direct cause of the following exception”, signalling intentional translation. Use `from e` when translating low-level errors into domain errors (keeping the root cause). Use `from None` when the original exception is an irrelevant implementation detail that would confuse users (e.g. KeyError inside a lookup that you report as AttributeError)."],
  ["t", "How would you design an exception hierarchy for a library?", "Create one base exception per library (`class PaymentError(Exception)`) so callers can catch everything from your library in one clause, then specific subclasses for conditions callers may handle differently (`CardDeclined`, `InsufficientFunds`, `GatewayTimeout`), possibly grouped by retryability (`TransientPaymentError`). Inherit from built-ins where semantics match (`class InvalidAmount(PaymentError, ValueError)`) so generic handlers still work. Include structured attributes (error code, http status, retry_after) rather than encoding data in messages, keep messages actionable, never expose secrets, and document which exceptions each function raises."],
  ["t", "What are EAFP and LBYL? Which does Python prefer and why?", "LBYL (look before you leap) checks preconditions first: `if key in d: v = d[key]`. EAFP (easier to ask forgiveness than permission) just tries and handles failure: `try: v = d[key] except KeyError: ...`. Python generally prefers EAFP: it is often faster when failures are rare, avoids duplicated lookups, and avoids race conditions where the condition changes between check and use (file exists then deleted). LBYL is still better when failures are common (exceptions are slower than a check) or when the check is cheap and clearer."],
  ["t", "Explain the full semantics of try/except/else/finally with a return in each part.", "The try block runs; if it raises, the first matching except runs; if it does not raise, else runs; finally always runs last. A return in try or except is delayed until finally has run; if finally itself returns (or raises), it overrides the earlier return or in-flight exception (dangerous, warned about in 3.14). Put only the code that may raise the expected exception in try, the follow-up success logic in else (so its exceptions are not accidentally caught), and cleanup in finally (or better, a context manager)."],
  ["t", "Where in an application should exceptions be caught?", "Catch an exception where you can do something meaningful: retry a transient failure, fall back to a default, translate it into a domain error at a layer boundary, or add context. Everywhere else, let it propagate. At the top level of each unit of work (request handler, CLI main, worker loop, task), catch broadly, log with traceback (logging.exception), report to error tracking, and return a safe error response. Anti-patterns: catching and ignoring, catching Exception deep in library code, logging and re-raising at every level (duplicate logs), and returning None on errors."],
  ["t", "How should custom exceptions carry data?", "Pass a human-readable message to `super().__init__(message)` so str(e) and args are sensible, and store structured data as attributes (`self.code`, `self.field`, `self.retry_after`). Consider a `__str__` that formats the attributes. Keep exceptions picklable (they cross process boundaries in multiprocessing and task queues): pickling reconstructs from `self.args`, so either pass all data through args or implement `__reduce__`. Do not store large objects or open resources on exceptions, and never put secrets in messages that may be logged."],
  ["t", "What does `add_note` add, and how does it compare with chaining?", "`exc.add_note(text)` (PEP 678, 3.11) appends strings to `exc.__notes__`, which tracebacks print after the message. It enriches an exception with context (which file, row, request id, retry attempt) without changing its type or wrapping it, so existing except clauses still match. Chaining (`raise New from exc`) changes the type to a higher-level error and keeps the original as cause. Use notes to add context while propagating, chaining to translate across abstraction boundaries."],
  ["t", "Why is logging an exception and re-raising it at every layer an anti-pattern?", "Each layer logs the same failure, producing several stack traces for one error, cluttering logs, inflating alert counts and making it hard to tell how many failures actually occurred. It also mixes concerns: intermediate layers rarely have the full context to decide severity. Instead: let the exception propagate (adding context with notes or chaining where it helps) and log once at the boundary that handles it (request handler, job runner), with structured context and the traceback."],
  ["t", "Exception or return value: how do you decide, and what does each cost?", "Ask whether the caller may overlook it. A normal answer, such as “no parcel for this name”, is returned, for example as `Parcel | None`. If the caller cannot go on without it, raise: nobody can overlook an exception, and it passes the levels that have nothing to contribute. Many APIs have both under two names, `dict.get` and `d[k]`. Never return None for “failed”, because nobody can tell it from “not there”. Costs: since 3.11 an unused `try` is nearly free, as the targets lie in a table beside the code; raising and catching costs several times an `if`. So EAFP where failures are rare, `get` in hot loops with many misses."],
  ["c", "Translate errors across a boundary", "Write `load_user(store, user_id)` that returns `store[user_id]` but raises `UserNotFound(user_id)` (subclass of `AppError`, which subclasses Exception) **chained from** the original KeyError, with `e.user_id` set and message `\"user <id> not found\"`. A `TypeError` for unhashable ids must become `InvalidUserId` chained the same way.", `class AppError(Exception): pass

def load_user(store, user_id):
    return store[user_id]`, `store = {1: "ada"}
assert load_user(store, 1) == "ada"
try:
    load_user(store, 2)
except AppError as e:
    assert type(e).__name__ == "UserNotFound" and e.user_id == 2
    assert str(e) == "user 2 not found" and isinstance(e.__cause__, KeyError)
else:
    raise AssertionError("expected UserNotFound")
try:
    load_user(store, [1])
except AppError as e:
    assert type(e).__name__ == "InvalidUserId" and isinstance(e.__cause__, TypeError)`, `class AppError(Exception): pass

class UserNotFound(AppError):
    def __init__(self, user_id):
        super().__init__(f"user {user_id} not found")
        self.user_id = user_id

class InvalidUserId(AppError):
    pass

def load_user(store, user_id):
    try:
        return store[user_id]
    except KeyError as e:
        raise UserNotFound(user_id) from e
    except TypeError as e:
        raise InvalidUserId(repr(user_id)) from e`],
  ["c", "Parse with error notes", "Write `parse_rows(rows)` converting each `\"name,qty\"` string into `(name, int(qty))`. On any failure, re-raise the **original** exception type with a note `\"row N: <row>\"` (N starting at 1) using `add_note`.", `def parse_rows(rows):
    return [(r.split(",")[0], int(r.split(",")[1])) for r in rows]`, `assert parse_rows(["a,1", "b,2"]) == [("a", 1), ("b", 2)]
try:
    parse_rows(["a,1", "b,x"])
except ValueError as e:
    assert e.__notes__ == ["row 2: b,x"], e.__notes__
else:
    raise AssertionError
try:
    parse_rows(["nocomma"])
except IndexError as e:
    assert e.__notes__ == ["row 1: nocomma"]`, `def parse_rows(rows):
    out = []
    for n, row in enumerate(rows, 1):
        try:
            name, qty = row.split(",")[0], row.split(",")[1]
            out.append((name, int(qty)))
        except Exception as e:
            e.add_note(f"row {n}: {row}")
            raise
    return out`],
  ["c", "Retry only transient errors", "Write `call(fn, attempts=3)` that retries `fn()` when it raises `TransientError` (your own class), re-raises the last TransientError after the final attempt, and never retries other exceptions. KeyboardInterrupt must not be caught. Return the result on success.", `class TransientError(Exception): pass

def call(fn, attempts=3):
    for _ in range(attempts):
        try:
            return fn()
        except BaseException:
            pass`, `n = {"c": 0}
def flaky():
    n["c"] += 1
    if n["c"] < 3: raise TransientError("t")
    return "ok"
assert call(flaky) == "ok" and n["c"] == 3
def always(): raise TransientError("last")
try:
    call(always, attempts=2); raise AssertionError
except TransientError as e:
    assert str(e) == "last"
m = {"c": 0}
def bug():
    m["c"] += 1; raise KeyError
try:
    call(bug)
except KeyError:
    assert m["c"] == 1
def stop(): raise KeyboardInterrupt
try:
    call(stop); raise AssertionError
except KeyboardInterrupt:
    pass`, `class TransientError(Exception): pass

def call(fn, attempts=3):
    for i in range(attempts):
        try:
            return fn()
        except TransientError:
            if i == attempts - 1:
                raise`],
],
/* == end exceptions-deep == */
/* == exception-groups == */
'exception-groups': [
  ["m", "`BaseExceptionGroup(\"g\", [ValueError(1)])` gives …", ["a BaseExceptionGroup","a TypeError","the ValueError itself","an ExceptionGroup, because all members are ordinary Exceptions"], 3, "The constructor chooses the narrower class. With a KeyboardInterrupt inside it stays a BaseExceptionGroup."],
  ["m", "A library switches to `TaskGroup`. Your tested `except TimeoutError:` around it suddenly catches nothing. Why?", ["TaskGroup suppresses timeouts","TimeoutError was renamed","The TimeoutError now arrives inside a group, and a group is not a TimeoutError","`except` needs `await` there"], 2, "`except* TimeoutError` takes both, the naked one and the one in a group."],
  ["m", "What does `except* ValueError as eg` bind eg to?", ["A ValueError","A list","None","An ExceptionGroup containing only the matching ValueErrors"], 3, "It is always a group, even if only one member fits. The errors are in `eg.exceptions`."],
  ["m", "Can several except* clauses run for one group?", ["No, only the first","Only two","Only with else","Yes, each handles its matching part"], 3, "Unlike plain except."],
  ["m", "Exactly one task of a `TaskGroup` fails with ValueError. What leaves the `async with` block?", ["The ValueError itself","A CancelledError","Nothing, the error is logged","An ExceptionGroup with one member"], 3, "It is always a group, so callers need only one kind of handler. The other tasks are cancelled."],
  ["m", "What happens to exceptions in a group not matched by any except*?", ["Ignored","Printed only","Re-raised in a group","Converted to ValueError"], 2, "Unhandled parts propagate."],
  ["m", "What is the difference between ExceptionGroup and BaseExceptionGroup?", ["None","BaseExceptionGroup is deprecated","Size limits","ExceptionGroup can only contain Exception subclasses; BaseExceptionGroup can contain BaseExceptions"], 3, "Constructing BaseExceptionGroup with only Exceptions returns an ExceptionGroup."],
  ["m", "What does `eg.split(TypeError)` return?", ["A list","A bool","(matching_group_or_None, rest_group_or_None)","The first match"], 2, "subgroup returns only the matching part."],
  ["m", "Can you mix except and except* in the same try?", ["Yes","Only in 3.12","Only with else","No"], 3, "That is a SyntaxError: a try handles either one exception or a group."],
  ["m", "Why were exception groups added?", ["Speed","Concurrent code can have several independent failures that should all be reported","For logging","To replace chaining"], 1, "Before, all but one error was lost."],
  ["m", "Where should retries usually live in a layered app?", ["Every layer","Close to the call that can transiently fail, with bounded attempts","In the UI","Nowhere"], 1, "Avoid retry multiplication across layers."],
  ["m", "HTTP client, service and job runner each try three times. How many requests can a dead server get?", ["3","9","27","6"], 2, "3 · 3 · 3. Repeat on one level only, close to the call."],
  ["m", "An order was sent and the answer timed out. What kind of failure is it?", ["Transient: repeat at once","Permanent: never repeat","Unknown: it may have been carried out, so repeat only if it is idempotent","No failure"], 2, "With an order number of your own the other side recognises the repetition."],
  ["m", "What should accompany retries against an overloaded service?", ["More threads","Exponential backoff with jitter and a cap, honouring Retry-After","Immediate retries","Smaller payloads only"], 1, "Avoids synchronised retry storms."],
  ["m", "A batch job processing 1000 records hits 3 bad records. Robust approach?", ["Stop at the first error","Process all, collect failures with context, report them (possibly as a group)","Ignore errors","Retry the whole batch forever"], 1, "Partial failure handling."],
  ["m", "Can except* catch a naked (non-group) exception?", ["No","Yes: it is wrapped in a group for matching","Only ValueError","Only in async"], 1, "Naked exceptions are treated as a group of one."],
  ["m", "What does `ExceptionGroup(\"msg\", [])` do?", ["Creates an empty group","Raises ValueError: the list must be non-empty","Returns None","Works only in async"], 1, "Groups need at least one exception."],
  ["m", "Is `return`/`break`/`continue` allowed inside an except* block?", ["Yes","No (SyntaxError)","Only return","Only in loops"], 1, "They would make the semantics of the remaining handlers ambiguous."],
  ["m", "How do you raise several validation errors at once?", ["raise e1, e2","raise ExceptionGroup(\"invalid\", [e1, e2])","raise [e1, e2]","Not possible"], 1, "Callers can except* each type."],
  ["m", "In an `except* KeyError` block you `raise ConfigError()` while a ValueError is left over. What does the caller get?", ["Only the ConfigError","Only the ValueError","A group that contains the ConfigError and the left-over part","A SyntaxError"], 2, "Errors from the clauses are collected. For one plain exception use `except ExceptionGroup as eg:`."],
  ["o", `try:
    raise ExceptionGroup("batch", [ValueError("a"), TypeError("b"), ValueError("c")])
except* ValueError as eg:
    print("values:", [str(e) for e in eg.exceptions], end=" ")
except* TypeError as eg:
    print("types:", [str(e) for e in eg.exceptions], end=" ")`, ["values: ['a']","types: ['b']","values: ['a', 'c'] types: ['b']","values: ['a', 'c']"], 2, "Both clauses run, each with its own part of the group."],
  ["o", `try:
    try:
        raise ExceptionGroup("g", [ValueError(1), KeyError(2)])
    except* ValueError:
        print("handled values", end=" ")
except* KeyError as eg:
    print("outer got", type(eg).__name__, len(eg.exceptions), end=" ")`, ["handled values","outer got ExceptionGroup 2","KeyError","handled values outer got ExceptionGroup 1"], 3, "The unhandled KeyError propagates in a group."],
  ["o", `eg = ExceptionGroup("g", [ValueError(1), TypeError(2), ValueError(3)])
match, rest = eg.split(ValueError)
print(len(match.exceptions), len(rest.exceptions), eg.subgroup(KeyError))`, ["1 2 None","2 1 ExceptionGroup","2 1 None","3 0 None"], 2, "split partitions; subgroup returns None if nothing matches."],
  ["o", `try:
    raise ValueError("naked")
except* ValueError as eg:
    print(type(eg).__name__, eg.exceptions)`, ["ValueError naked","ExceptionGroup []","TypeError","ExceptionGroup (ValueError('naked'),)"], 3, "Naked exceptions are wrapped."],
  ["o", `import asyncio
async def ok(): return 1
async def bad(n): raise ValueError(n)
async def main():
    try:
        async with asyncio.TaskGroup() as tg:
            tg.create_task(ok())
            tg.create_task(bad("x"))
            tg.create_task(bad("y"))
    except* ValueError as eg:
        print(sorted(str(e) for e in eg.exceptions))
await main()`, ["['x', 'y']","['x']","ValueError: x","[]"], 0, "Both failures are reported."],
  ["o", `import asyncio
async def bad(n): raise ValueError(n)
async def main():
    r = await asyncio.gather(bad(1), bad(2), return_exceptions=True)
    print([type(x).__name__ for x in r])
await main()`, ["['ValueError', 'ValueError']","ValueError","[]","ExceptionGroup"], 0, "gather can return exceptions as values."],
  ["o", `try:
    try:
        raise ExceptionGroup("g", [ValueError(1), KeyError(2)])
    except ValueError:
        print("plain", end=" ")
except ExceptionGroup as e:
    print("group", len(e.exceptions), end=" ")`, ["group 2","plain","plain group 1","group 1"], 0, "A plain except does not look into the group, so it flies past complete."],
  ["o", `eg = BaseExceptionGroup("g", [ValueError(1), TypeError(2)])
print(type(eg).__name__)`, ["ExceptionGroup","BaseExceptionGroup","ValueError","TypeError"], 0, "Auto-specialises when all are Exceptions."],
  ["o", `try:
    raise ExceptionGroup("g", [OSError(1), FileNotFoundError(2)])
except* FileNotFoundError as eg:
    print("a", len(eg.exceptions), end=" ")
except* OSError as eg:
    print("b", len(eg.exceptions), end=" ")`, ["a 1 b 1","a 1 b 2","b 2","a 2 b 2"], 0, "Each member goes to the first fitting clause only, then it is gone for the others."],
  ["o", `def validate(user):
    errs = []
    if not user.get("name"): errs.append(ValueError("name required"))
    if user.get("age", 0) < 0: errs.append(ValueError("age must be >= 0"))
    if errs: raise ExceptionGroup("invalid user", errs)
try:
    validate({"age": -1})
except* ValueError as eg:
    print(len(eg.exceptions), eg.message)`, ["2 invalid user","1 name required","2 ValueError","TypeError"], 0, "Report all problems."],
  ["o", `try:
    raise ExceptionGroup("outer", [ValueError(1), ExceptionGroup("inner", [ValueError(2), KeyError(3)])])
except* ValueError as eg:
    print("values:", len(eg.exceptions), type(eg.exceptions[1]).__name__, end=" ")
except* KeyError:
    print("keys", end=" ")`, ["values: 2 ExceptionGroup keys","values: 2 ValueError keys","values: 1 ExceptionGroup","keys"], 0, "Nesting structure is preserved."],
  ["o", `def leaves(e):
    if isinstance(e, BaseExceptionGroup):
        for x in e.exceptions:
            yield from leaves(x)
    else:
        yield e
g = ExceptionGroup("a", [ValueError(1), ExceptionGroup("b", [KeyError(2), ExceptionGroup("c", [OSError(3)])])])
print(len(g.exceptions), [e.args[0] for e in leaves(g)])`, ["2 [1, 2, 3]","3 [1, 2, 3]","2 [1, 2]","3 [1]"], 0, "`exceptions` holds only the direct members; for all single errors you need recursion."],
  ["t", "Why did Python add ExceptionGroup and except*? Give real-world sources of multiple simultaneous errors.", "Concurrent and batch code can fail in several independent ways at once: several tasks in a TaskGroup, several workers in a pool, several validation rules, several cleanup callbacks in an ExitStack, several retries. Before 3.11 you could raise only one exception, so the others were lost or crammed into messages. ExceptionGroup bundles them (with nesting), tracebacks show each, and except* lets handlers deal with each type independently, while unhandled ones keep propagating. asyncio.TaskGroup, anyio and trio use them for structured concurrency."],
  ["t", "How does except* differ from except?", "A plain except matches the exception object once, first matching clause wins, and handles it entirely. except* treats the raised exception as a group (wrapping a naked exception), extracts the sub-group of exceptions matching each clause (via split), runs every clause that matches something (possibly several), and re-raises whatever remains unhandled as a new group. The bound variable is always an ExceptionGroup. Restrictions: you cannot mix except and except* in one try, and return/break/continue are not allowed in except* blocks."],
  ["t", "Compare asyncio.gather(return_exceptions=True) and TaskGroup error handling.", "gather with return_exceptions=True returns results and exceptions in input order as values; nothing is raised and sibling tasks are not cancelled, so you must inspect the list yourself. Without it, the first exception propagates while other tasks keep running. TaskGroup cancels remaining tasks when one fails and raises an ExceptionGroup of all failures (except*-friendly). Use TaskGroup when the tasks form one unit of work that should fail together; use gather(return_exceptions=True) for best-effort independent calls where partial results are useful."],
  ["t", "Where should errors be caught in a layered service, and how do you avoid retry storms?", "Translate low-level errors into domain errors at layer boundaries (repository → service), retry transient errors close to the call that failed (HTTP client, database driver), and catch everything at the outer boundary (request handler, job runner) to log once and return a safe response. Retry storms come from retrying at several layers (attempts multiply) and from synchronised immediate retries. Retry in one layer only, with exponential backoff, jitter, caps, deadlines and honouring Retry-After; add circuit breakers so a down dependency is not hammered; make operations idempotent so retries are safe."],
  ["t", "How would you report validation errors for a large batch import?", "Process every record, catching expected validation exceptions per record and collecting them with context (row number, field, raw value, message) instead of stopping at the first. At the end, either commit valid rows and report failures, or reject the batch atomically, depending on business rules. Report errors structurally (a list or ExceptionGroup with notes per row), cap the number of collected errors to avoid memory blow-ups on garbage input, and make the report actionable for users (what to fix, where)."],
  ["t", "What is the difference between split() and subgroup() on ExceptionGroup?", "`eg.subgroup(cond)` returns a new group containing only the exceptions matching the condition (a type, tuple of types, or predicate), preserving nesting, or None if nothing matches. `eg.split(cond)` returns a pair (matching, rest), each a group or None, partitioning all leaf exceptions. except* uses split internally. Both copy metadata (traceback, cause, context, notes) to the new groups via derive(), which subclasses can override to keep custom attributes."],
  ["t", "How should cleanup failures be handled when several resources must be released?", "Attempt every cleanup even if one fails, so one failing close() does not leak the others. ExitStack does this: it runs all registered callbacks in LIFO order and, if several raise, chains them (each new exception’s __context__ is the previous one), then re-raises. For explicit code, collect cleanup errors in a list and raise an ExceptionGroup at the end, or log secondary failures and raise the primary one. Never let cleanup errors hide the original exception without recording it."],
  ["t", "What makes an operation safe to retry?", "Idempotency: performing it twice has the same effect as once (GET, PUT of a full resource, DELETE of an id, upserts keyed by a client-generated id). Non-idempotent operations (POST creating a charge, incrementing a counter) can duplicate effects if the first attempt actually succeeded but the response was lost. Make them idempotent with idempotency keys stored server-side, unique constraints, or conditional writes (version checks). Also bound retries with deadlines so callers are not kept waiting."],
  ["t", "When should a library raise an ExceptionGroup, and when should it translate it?", "A group costs every caller something, since `except TimeoutError` no longer sees a TimeoutError inside it. Raise a group where several independent failures really belong side by side: tasks of one TaskGroup, the wrong rows of an import, several resources that could not be closed. At the edge of a library it is mostly better to catch it with `except ExceptionGroup as eg:` and raise one exception of your own, `raise NoPrice(parcel) from eg`, so that the details stay in the cause. If groups are part of the interface, document it and never raise sometimes one and sometimes the other. A failed optional part is no error at all: log it, with a note saying which one it was."],
  ["t", "Design error handling for a fan-out call to five microservices for one page render.", "Classify each call: required (page cannot render without it) or optional (recommendations). Run them concurrently with per-call timeouts and an overall deadline. Required calls in a TaskGroup (fail fast, cancel the rest, map the group to a 502/503 with context); optional calls wrapped individually to return fallbacks on error (empty list, cached value) and log at warning level. Add retries with backoff only for idempotent transient failures within the deadline, circuit breakers for repeatedly failing services, and metrics per dependency."],
  ["c", "Validate and raise all errors", "Write `validate(order)` that checks: `id` present and int; `qty` int >= 1; `email` contains \"@\". Collect a `ValueError` per problem (message names the field) and raise them together as `ExceptionGroup(\"invalid order\", errors)`; return True if valid.", `def validate(order):
    if not isinstance(order.get("id"), int):
        raise ValueError("id")
    return True`, `assert validate({"id": 1, "qty": 2, "email": "a@b"}) is True
try:
    validate({"qty": 0, "email": "nope"})
except* ValueError as eg:
    msgs = sorted(str(e) for e in eg.exceptions)
    assert len(msgs) == 3 and any("id" in m for m in msgs) and any("qty" in m for m in msgs) and any("email" in m for m in msgs), msgs
else:
    raise AssertionError("expected a group")`, `def validate(order):
    errors = []
    if not isinstance(order.get("id"), int):
        errors.append(ValueError("id must be an int"))
    if not (isinstance(order.get("qty"), int) and order["qty"] >= 1):
        errors.append(ValueError("qty must be an int >= 1"))
    if "@" not in str(order.get("email", "")):
        errors.append(ValueError("email must contain @"))
    if errors:
        raise ExceptionGroup("invalid order", errors)
    return True`],
  ["c", "Process a batch, collecting failures", "Write `process(items, fn)` returning `(results, failures)` where results maps index → fn(item) for successes and failures is a list of `(index, exception_type_name)`. `KeyboardInterrupt` must propagate immediately.", `def process(items, fn):
    return {i: fn(x) for i, x in enumerate(items)}, []`, `def fn(x):
    if x == "stop": raise KeyboardInterrupt
    return 10 // x
res, fails = process([1, 0, 5, "a"], fn)
assert res == {0: 10, 2: 2} and fails == [(1, "ZeroDivisionError"), (3, "TypeError")], (res, fails)
try:
    process([1, "stop", 2], fn); raise AssertionError
except KeyboardInterrupt:
    pass`, `def process(items, fn):
    results, failures = {}, []
    for i, x in enumerate(items):
        try:
            results[i] = fn(x)
        except Exception as e:
            failures.append((i, type(e).__name__))
    return results, failures`],
  ["c", "Handle a TaskGroup failure", "Write `async def fetch_all(names, fetch)` that runs `fetch(name)` for all names in an `asyncio.TaskGroup` and returns a dict name → result. If any fail with `LookupError` subclasses, catch them with `except*` and return `{\"error\": sorted list of failed names}` (each exception carries the name as its first arg). Other errors must propagate.", `import asyncio

async def fetch_all(names, fetch):
    return {n: await fetch(n) for n in names}`, `import asyncio
async def fetch(n):
    await asyncio.sleep(0.01)
    if n.startswith("missing"): raise KeyError(n)
    if n == "boom": raise RuntimeError(n)
    return n.upper()
assert await fetch_all(["a", "b"], fetch) == {"a": "A", "b": "B"}
assert await fetch_all(["a", "missing1", "missing2"], fetch) == {"error": ["missing1", "missing2"]}
try:
    await fetch_all(["boom"], fetch)
except* RuntimeError:
    pass
else:
    raise AssertionError("RuntimeError must propagate")`, `import asyncio

async def fetch_all(names, fetch):
    failed = None
    try:
        async with asyncio.TaskGroup() as tg:
            tasks = {n: tg.create_task(fetch(n)) for n in names}
    except* LookupError as eg:
        failed = sorted(e.args[0] for e in eg.exceptions)   # no return inside except*
    if failed is not None:
        return {"error": failed}
    return {n: t.result() for n, t in tasks.items()}`],
],
/* == end exception-groups == */
};
