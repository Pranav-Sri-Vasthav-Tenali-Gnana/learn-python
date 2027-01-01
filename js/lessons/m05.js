import { lesson } from '../mk.js';
export default {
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
      f: [["custom","mem","good","except LookupError / except ParcelError / table: 404"]], note: "class ParcelNotFound(ParcelError, LookupError): status = 404", m: ["ParcelNotFound(7)","except LookupError / except ParcelError / table: 404","each caller finds the net that suits it"], hub: [["rest","error-format"]] },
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
/* == exception-groups == */
'exception-groups': lesson({
  min: 34,
  learn: ["Explain why an exception can contain others","Handle the members by kind with except* and know its rules","Build, split and filter groups yourself","Report all errors of a batch at once instead of the first","Say what a TaskGroup does when several tasks fail","Sort failures into transient, permanent and unknown, and retry only where it makes sense"],
  met: ["Input", "Operation", "Result"],
  boxes: [["group","ExceptionGroup","layers","several at once"],["star","except*","filter","by kind"],["tasks","TaskGroup","graph","fail together"],["retry","Retry?","refresh","which kind is it"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Several at once", h: "Which of the three errors do you raise?", 
      p: ["The parcel counter asks five carriers for their price, all at the same time. Two answer. One does not answer at all, one has an expired certificate, one sends nonsense. That is three errors at the same moment, and `raise` can send only **one** on its way. Until Python 3.10 a program had to choose: raise the first, lose the other two. And whoever repaired the certificate learned only the next day that carrier five was broken as well.",
          "It is the same wherever several things are done independently: a CSV file with 40 wrong rows, a form with three wrong fields, a shutdown that closes five connections. Python 3.11 brought the answer in PEP 654: the `ExceptionGroup`, an exception that **contains** other exceptions, and the statement `except*`, which handles them by kind. `asyncio.TaskGroup` is built on it. This lesson shows both, and then the question that follows: which of these errors deserve a second attempt?"],
      c: ["key","One `raise` carries one object. So since 3.11 this object can be a container."], on: ["group"], o: {"mem":{"l":"Several at once","c":["5 carriers asked, 3 fail","raise ExceptionGroup(\"3 carriers failed\", errors)","all three arrive"],"hl":[2]}},
      f: [["group","mem","good","raise ExceptionGroup(\"3 carriers failed\", errors)"]], note: "ExceptionGroup(\"3 carriers failed\", [TimeoutError(), SSLError(), ValueError()])", m: ["5 carriers asked, 3 fail","raise ExceptionGroup(\"3 carriers failed\", errors)","all three arrive"] },
    { tag: "THEORY", n: "The container", h: "What is an ExceptionGroup made of?", v: "Python 3.11", 
      p: ["Of a text and a sequence: `eg.message` and `eg.exceptions`, a tuple. The group itself is a completely normal exception: it has a class, a traceback, a cause, notes, and it unwinds the stack like any other. A member may again be a group, so that a tree arises. Each member keeps its **own** traceback, and when nobody catches the group, the interpreter prints the whole tree with little lines beside it. So you see for every error where it was raised.",
          "There are two classes. `ExceptionGroup` is an `Exception` and may contain only such. `BaseExceptionGroup` may also contain `KeyboardInterrupt` or `SystemExit`, and then it is not an `Exception`, so that `except Exception` lets it pass, as it should be. You may always write the second: if all members are ordinary, Python gives you an `ExceptionGroup` by itself. An empty list is refused with a `ValueError`, because a group without errors would be an error without a reason."],
      c: ["key","A group is an exception with a text and a tuple of members, each with its own traceback."], on: ["group"], o: {"mem":{"l":"The container","c":["BaseExceptionGroup(\"x\", [ValueError()])","all members are Exceptions","the result is an ExceptionGroup"],"hl":[2]}},
      f: [["group","mem","good","all members are Exceptions"]], note: "eg.message · eg.exceptions   # a tuple, members may be groups again", m: ["BaseExceptionGroup(\"x\", [ValueError()])","all members are Exceptions","the result is an ExceptionGroup"] },
    { tag: "THEORY", n: "except*", h: "How are the members handled?", v: "Python 3.11", 
      p: ["`except* TimeoutError as eg:` reads: “take all the members of this kind out”. Three things differ from `except`. First, **several** clauses can run, one after the other, since there are several errors. Second, `eg` is **always a group**, with only the fitting members in it, even if it is just one; you go through it with `for e in eg.exceptions`. Third, what no clause takes is raised again at the end, as a smaller group.",
          "An exception that fits two clauses goes to the first one only. Members deeper in the tree are found as well, and the tree shape is kept in the extract. So `eg.exceptions` may contain groups again: to go through all the leaves, you need a small recursive function. `else` and `finally` work as usual: `else` runs if nothing was raised."],
      c: ["key","Every clause takes its kind, several may run, the rest flies on. The name after `as` is always a group."], on: ["star"], o: {"mem":{"l":"except*","c":["Timeout, SSLError, ValueError","except* OSError, except* ValueError","both clauses run, nothing is left"],"hl":[2]}},
      f: [["star","mem","good","except* OSError, except* ValueError"]], note: "except* OSError as eg: retry(eg) · except* ValueError as eg: report(eg)", m: ["Timeout, SSLError, ValueError","except* OSError, except* ValueError","both clauses run, nothing is left"] },
    { tag: "CONCEPT", n: "The rules", h: "What is forbidden with except*?", 
      p: ["`except` and `except*` cannot be mixed in one `try`: either one exception is being handled or several. An `except*` without a class does not exist. `return`, `break` and `continue` are a SyntaxError inside the block, because after it further clauses may be waiting for their turn; set a variable and return after the whole statement. And `except* ExceptionGroup` is a `TypeError` as soon as something arrives there: the question “which members are groups” makes no sense, and plain `except ExceptionGroup` does what you want.",
          "In the other direction Python is friendly: if a **naked** exception arrives, that is one without a group, `except*` wraps it into a group of one. So you can put `except*` around code that sometimes raises the one and sometimes the other, and always write the same handler. That does not hold for the way back: if nobody takes the naked exception, it flies on naked, unchanged."],
      c: ["key","Not mixed, never bare, no `return` inside. A single exception is wrapped for the handler."], on: ["star"], o: {"mem":{"l":"The rules","c":["raise ValueError(\"x\") without a group","except* ValueError as eg","eg is ExceptionGroup with one member"],"hl":[2]}},
      f: [["star","mem","good","except* ValueError as eg"]], note: "SyntaxError: 'break', 'continue' and 'return' cannot appear in an except* block", m: ["raise ValueError(\"x\") without a group","except* ValueError as eg","eg is ExceptionGroup with one member"] },
    { tag: "PROBLEM", n: "The hole", h: "Why does the old handler miss it?", 
      p: ["A library changes from `gather` to a `TaskGroup`. Your code says `except TimeoutError:`, and it is tested. From now on a `TimeoutError` arrives **inside** a group, and a group is not a `TimeoutError`. The clause does not fit, the group flies past it up to the top, and the user gets a 500 instead of “please try again”. Nothing warns you. The message in the log begins with `ExceptionGroup: unhandled errors in a TaskGroup (1 sub-exception)`, and now you know what to think of.",
          "So look at all the `except` around code that may contain a `TaskGroup`, an AnyIO task group or a Trio nursery, and write a test in which something **fails**. If you write a library, do not simply pass your change on to others. Either groups are documented as part of your interface, or you unpack them: one member, or one error of your own with the group as its cause. `except Exception` does catch an `ExceptionGroup`, by the way, for it is one."],
      c: ["warn","`except TimeoutError` does not see a TimeoutError inside a group."], bad: ["star"], o: {"mem":{"l":"The hole","c":["ExceptionGroup(\"…\", [TimeoutError()])","except TimeoutError:","does not fit, flies past"],"hl":[2]}},
      f: [["star","mem","bad","except TimeoutError:"]], note: "except* TimeoutError: …   catches both, naked and in a group", m: ["ExceptionGroup(\"…\", [TimeoutError()])","except TimeoutError:","does not fit, flies past"] },
    { tag: "CONCEPT", n: "Split", h: "How do you sort a group by hand?", 
      p: ["`eg.split(OSError)` gives a pair: a group with the fitting members and one with the rest. Either may be `None`, if it would be empty. `eg.subgroup(…)` gives only the first part. Instead of a class you can hand over a tuple of classes or a function that gets each exception and answers yes or no, for example `lambda e: e.errno == 104`, where a clause could only ask for the class. `except*` uses `split` itself, clause by clause.",
          "The parts keep what belongs to the whole: text, traceback, cause and notes. If you write a subclass with an attribute of your own, such as the file name, then give it a method `derive(self, excs)` that builds a new group of your class; without it `split` returns plain `ExceptionGroup`s, and the attribute is gone. And because `ExceptionGroup` takes its members in `__new__`, a subclass with other arguments needs `__new__` and not `__init__`."],
      c: ["key","`split` gives (fitting, rest), `subgroup` only the fitting ones. Class, tuple or function."], on: ["group"], o: {"mem":{"l":"Split","c":["[Timeout, Value, Timeout]","eg.split(TimeoutError)","a group of 2 and a group of 1"],"hl":[2]}},
      f: [["group","mem","good","eg.split(TimeoutError)"]], note: "temporary, rest = eg.split(lambda e: isinstance(e, OSError) and e.errno in RETRY)", m: ["[Timeout, Value, Timeout]","eg.split(TimeoutError)","a group of 2 and a group of 1"] },
    { tag: "CONCEPT", n: "Raise in except*", h: "What if a handler itself raises?", 
      p: ["Then that is no reason to stop, for the other clauses still have a right to their members. Python collects. A bare `raise` in an `except*` block puts its members back, and at the end they fly on **together** with those nobody took, in the shape of the original group. So “log and pass on” works as usual: `except* ValueError as eg: log(eg); raise`.",
          "If you raise something **new**, it does not replace the whole group but only its own part: the result is a new group, with your exception next to the remaining ones. So whoever translates `except* KeyError as eg: raise ConfigError(\"…\") from eg` hands over a group containing a `ConfigError`, not a `ConfigError`. Your callers would need `except*` too. If you want to hand over **one** plain exception, catch the group with an ordinary `except ExceptionGroup as eg:` and raise from there."],
      c: ["key","Errors from the clauses are collected, too. A new exception arrives inside a group."], on: ["star"], o: {"mem":{"l":"Raise in except*","c":["except* ValueError: raise RuntimeError()","KeyError is left over","group of RuntimeError and group(KeyError)"],"hl":[2]}},
      f: [["star","mem","good","KeyError is left over"]], note: "except ExceptionGroup as eg: raise QuoteError(\"no price\") from eg      # one plain exception", m: ["except* ValueError: raise RuntimeError()","KeyError is left over","group of RuntimeError and group(KeyError)"] },
    { tag: "CONCEPT", n: "TaskGroup", h: "What does a TaskGroup do with three failures?", v: "Python 3.11", 
      p: ["`async with asyncio.TaskGroup() as tg:` starts tasks and waits at the end of the block for all of them. If one fails, the group **cancels the others**, waits until they have really stopped, and raises an `ExceptionGroup` with everything that went wrong, except for the cancellations it caused itself. It raises a group even for a single failure, so that the caller does not need two kinds of handlers. No task outlives the block, and no error gets lost.",
          "`asyncio.gather` is older and looser. The first exception goes to the caller, the other tasks run on without supervision, and what they raise later may disappear. With `return_exceptions=True` nothing is raised at all: you get a list in which results and exceptions are mixed, and you have to look at every element. So: if the tasks form **one** piece of work, take the `TaskGroup`. If each result is useful by itself, as with the prices of the carriers, catch the error inside each task."],
      c: ["key","One fails: the others are cancelled, all failures come as one group. Even one alone comes in a group."], on: ["tasks"], o: {"mem":{"l":"TaskGroup","c":["5 tasks, 2 fail, 3 still running","cancel 3, wait, raise","ExceptionGroup with 2 members"],"hl":[2]}},
      f: [["tasks","mem","good","cancel 3, wait, raise"]], note: "try: async with asyncio.TaskGroup() as tg: … · except* ConnectionError as eg: …", m: ["5 tasks, 2 fail, 3 still running","cancel 3, wait, raise","ExceptionGroup with 2 members"] },
    { tag: "CASE", n: "All wrong rows", h: "How do you report 40 errors at once?", 
      p: ["Somebody uploads 10,000 parcels. At the first wrong weight the program stops: “row 17”. The user corrects it, uploads again: “row 52”. After the twentieth time he telephones. Better: go through **all** the rows, catch the expected errors of each row, write the row number on them with `add_note`, and put them into a list. At the end: `if errors: raise ExceptionGroup(f\"{len(errors)} rows are wrong\", errors)`.",
          "Catch only what you expect, `ValueError` and `KeyError`. A `MemoryError` or an error of your own code must stop the import at once. Set an upper limit, say 100, otherwise a file with the wrong separator produces a million exceptions. And decide beforehand what happens with the good rows: store them and report the rest, or store nothing. Both are right in some places, but it must be written down. The same pattern serves forms, configuration files and closing several resources."],
      c: ["key","Collect per row with a note, raise a group at the end, with an upper limit."], on: ["group"], o: {"mem":{"l":"All wrong rows","c":["10,000 rows, 3 wrong","try per row, add_note, append","one report with three row numbers"],"hl":[2]}},
      f: [["group","mem","good","try per row, add_note, append"]], note: "except ValueError as e: e.add_note(f\"row {n}\"); errors.append(e)", m: ["10,000 rows, 3 wrong","try per row, add_note, append","one report with three row numbers"] },
    { tag: "THEORY", n: "Three kinds", h: "Does it help to try again?", 
      p: ["For every failure ask this question first. **Transient**: yes, soon. A timeout while connecting, a reset connection, 429 and 503, a deadlock that the database has broken up. **Permanent**: no, never. A wrong password, 404, an invalid weight, a bug; each repetition gives the same answer and only costs time. **Unknown**: the request was sent and no answer came. Perhaps the parcel was ordered, perhaps not.",
          "The third kind is the dangerous one. Repeating a *reading* is harmless. Repeating an *order* can create a second parcel. So first make the operation **idempotent**: an order number chosen by you, which the other side recognises, or a unique key in the database. Then a repetition is safe. Write this classification into your exceptions, for example a class `Transient(ParcelError)`, so that the code that repeats need not know all the details: it catches this one class."],
      c: ["key","Transient: repeat. Permanent: report. Unknown: first make it idempotent, then repeat."], on: ["retry"], o: {"mem":{"l":"Three kinds","c":["order sent, timeout while reading the answer","ordered or not?","same order number again: never two parcels"],"hl":[2]}},
      f: [["retry","mem","good","ordered or not?"]], note: "class Transient(ParcelError): …      # 429, 503, reset, timeout while connecting", m: ["order sent, timeout while reading the answer","ordered or not?","same order number again: never two parcels"], hub: [["rest","idempotency-keys"]] },
    { tag: "SOLUTION", n: "Trying again", h: "How often, and who?", 
      p: ["A few times, with growing pauses and some chance in them: 0.5, 1, 2, 4 seconds, each multiplied by a random number (*jitter*). Without chance, all the clients that failed together come back together and knock the server down again. Put a limit on the number **and** on the total time, and obey `Retry-After` if the server sends it. After the last attempt raise the **original** error, not “retry failed”, perhaps with a note that says how often you tried.",
          "And repeat on **one** level only. If the HTTP client, the service class and the job runner each try three times, one broken carrier gets 27 requests. The right place is close to the call, where one still knows whether it is transient. If a carrier is down for an hour, repeating does not help: then a circuit breaker stops asking for a while, and you take a substitute, such as yesterday’s price. The lesson “Resilience” in the module on architecture builds that."],
      c: ["key","Few, growing, with jitter and a total limit, on exactly one level."], on: ["retry"], o: {"mem":{"l":"Trying again","c":["3 levels with 3 attempts each","3 · 3 · 3","27 requests to a carrier that is already on its knees"],"hl":[2]}},
      f: [["retry","mem","good","3 · 3 · 3"]], note: "pause = min(cap, base * 2 ** attempt) * random.uniform(0.5, 1)", m: ["3 levels with 3 attempts each","3 · 3 · 3","27 requests to a carrier that is already on its knees"], hub: [["sys","circuit-breakers"]] },
    { tag: "TRADE-OFF", n: "Group or not?", h: "When is a group too much?", 
      p: ["A group costs your callers something: every one of them must know `except*`. So raise one only where several errors **belong** side by side. If the counter needs just one price, three failed carriers are no error at all as long as one answers; collect them for the log. If all fail, one `NoPrice` with the group as its cause is friendlier than a naked group. For a form, a list of errors as a *return value* may be clearer than any exception, since wrong input is a normal result there.",
          "Closing several things is a case of its own. An `ExitStack` runs all the exits even if one fails, but then it raises the last error with the others chained in `__context__`. If you want them side by side, collect them yourself and raise a group. Groups are right between concurrent tasks and their starter, and for batch work. At the edge of your library they should mostly be translated."],
      c: ["key","Inside, among tasks and batches, a group. At the edge, one clear exception with the group as its cause."], on: ["group"], o: {"mem":{"l":"Group or not?","c":["three of five carriers fail, two answer","that is no error, log it","the cheapest of the two prices"],"hl":[2]}},
      f: [["group","mem","good","that is no error, log it"]], note: "if not prices: raise NoPrice(parcel) from ExceptionGroup(\"all carriers failed\", errors)", m: ["three of five carriers fail, two answer","that is no error, log it","the cheapest of the two prices"] },
    { tag: "CONCEPT", n: "Warnings", h: "And if it is not an error yet?", 
      p: ["Between “all is well” and an exception there is a softer channel: `warnings.warn(\"weigh() is going away, use weight()\", DeprecationWarning, stacklevel=2)`. The program goes on. `stacklevel=2` makes the message point to the line of the **caller**, who has to change something, and not into your library. Each place is reported once by default, and `DeprecationWarning` is shown only if it is caused in `__main__`; pytest shows all of them. Since 3.13 there is the decorator `@warnings.deprecated`, which type checkers understand too.",
          "In tests turn warnings into errors: `python -W error` or `filterwarnings = [\"error\"]` for pytest. Then a deprecated call fails months before the function disappears. Draw the line like this: a **warning** is for the programmer who calls you, a **log entry** for those who operate the program, an **exception** for the code that has to react. `warnings.catch_warnings(record=True)` collects them for a test."],
      c: ["key","Warning for the programmer, log for operation, exception for the code that must react."], on: ["retry"], o: {"mem":{"l":"Warnings","c":["old function is called","warn(…, DeprecationWarning, stacklevel=2)","it still works, and the caller’s line is named"],"hl":[2]}},
      f: [["retry","mem","good","warn(…, DeprecationWarning, stacklevel=2)"]], note: "@warnings.deprecated(\"use weight()\") · def weigh(p): …      # 3.13", m: ["old function is called","warn(…, DeprecationWarning, stacklevel=2)","it still works, and the caller’s line is named"] },
    { tag: "RECAP", n: "Recap", h: "What do you take along?", 
      p: ["An `ExceptionGroup` is an exception that carries others. `except*` takes them out by kind: several clauses may run, each gets a group, and what remains flies on. An ordinary `except` does not look inside, and that is the trap when a library begins to use task groups. You build groups yourself for everything in which several things can fail independently: rows, fields, tasks, connections to be closed. Each member gets a note saying which one it was.",
          "The five carriers are now asked in parallel, and each task catches its own error. Two prices arrive, three errors go to the log with the name of the carrier. The reset connection was transient, and the second attempt with a pause would have helped; the certificate is permanent and somebody must act. Only if no price came at all does the counter raise `NoPrice`, with the group as its cause. With that the module is complete: clean up, raise, and lose nothing."],
      c: ["key","Several errors: one group. By kind: `except*`. Again: only what is transient."], on: ["group"], o: {"mem":{"l":"Recap","c":["5 carriers, 3 errors","2 prices, 3 notes in the log","the parcel leaves today, and somebody renews the certificate"],"hl":[2]}},
      f: [["group","mem","good","2 prices, 3 notes in the log"]], note: "collect → note → group → except* → transient? again : report", m: ["5 carriers, 3 errors","2 prices, 3 notes in the log","the parcel leaves today, and somebody renews the certificate"],
      table: [["Topic","Rule"],["Group","ExceptionGroup(text, [errors]); never empty; may be nested"],["except*","several clauses, always a group, rest is raised again"],["Forbidden","mixing with except, return/break/continue, except* ExceptionGroup"],["Naked","is wrapped for except*; plain except does not look into groups"],["TaskGroup","cancels the others, raises all failures together"],["Batch","per row: catch, note, collect; raise at the end"],["Again?","transient yes, permanent no, unknown only if idempotent"]] },
  ],
  code: { title: 'PYTHON', name: "parcels_import.py", src: `import traceback

def check(row):
    if "to" not in row: raise KeyError("to")
    if row["kg"] <= 0: raise ValueError(f"weight {row['kg']}")
    return row

def import_all(rows, limit=100):
    good, errors = [], []
    for n, row in enumerate(rows, 1):
        try: good.append(check(row))
        except (KeyError, ValueError) as e:              # only what we expect from a row
            e.add_note(f"row {n}")
            errors.append(e)
            if len(errors) >= limit: break
    print(f"{len(good)} good rows")
    if errors: raise ExceptionGroup(f"{len(errors)} rows are wrong", errors)

rows = [{"to": "Ulm", "kg": 2}, {"to": "Bonn", "kg": -1}, {"kg": 3}, {"to": "Kiel", "kg": 0}]
try: import_all(rows)
except* ValueError as eg:
    for e in eg.exceptions: print("value:", e, e.__notes__)
except* KeyError as eg:
    print("key:  ", len(eg.exceptions), type(eg).__name__, eg.exceptions[0].__notes__)

def leaves(e):
    """All single errors, however deep the groups are nested."""
    if isinstance(e, BaseExceptionGroup):
        for x in e.exceptions: yield from leaves(x)
    else: yield e

tree = ExceptionGroup("day", [ValueError("a"), ExceptionGroup("night", [OSError("b"), ValueError("c")])])
fits, rest = tree.split(ValueError)
print("fits:", repr(fits))
print("rest:", repr(rest))
print("leaves:", [str(e) for e in leaves(tree)])
print("".join(traceback.format_exception(tree)))`, out: `1 good rows
value: weight -1 ['row 2']
value: weight 0 ['row 4']
key:   1 ExceptionGroup ['row 3']
fits: ExceptionGroup('day', [ValueError('a'), ExceptionGroup('night', [ValueError('c')])])
rest: ExceptionGroup('day', [ExceptionGroup('night', [OSError('b')])])
leaves: ['a', 'b', 'c']
  | ExceptionGroup: day (2 sub-exceptions)
  +-+---------------- 1 ----------------
    | ValueError: a
    +---------------- 2 ----------------
    | ExceptionGroup: night (2 sub-exceptions)
    +-+---------------- 1 ----------------
      | OSError: b
      +---------------- 2 ----------------
      | ValueError: c
      +------------------------------------

` },
  codes: [{ title: 'PYTHON', name: "rules.py", src: `def show(raise_it, title):
    try:
        try: raise_it()
        except* ValueError as eg: print(f"{title}: star got {eg!r}")
    except Exception as left: print(f"{title}: left over {left!r}")

def naked(): raise ValueError("single")
def other(): raise KeyError("single")
def mixed(): raise ExceptionGroup("mixed", [ValueError(1), KeyError(2)])
show(naked, "naked"); show(other, "other"); show(mixed, "mixed")

try:
    try: mixed()
    except ValueError: print("plain except caught it")
except ExceptionGroup as g: print("plain except ValueError missed", g)

try:
    try: mixed()
    except* ValueError as eg: raise RuntimeError("new one") from eg
except ExceptionGroup as g: print("raised in a clause:", repr(g))

for title, code in {"mixed kinds": "try: pass\\nexcept* ValueError: pass\\nexcept KeyError: pass",
                    "return": "def f():\\n  try: pass\\n  except* ValueError: return 1"}.items():
    try: compile(code, "x", "exec")
    except SyntaxError as e: print(f"{title}: {e.msg}")

class FileErrors(ExceptionGroup):
    def __new__(cls, text, errors, path):
        self = super().__new__(cls, text, errors)
        self.path = path
        return self
    def derive(self, errors): return FileErrors(self.message, errors, self.path)   # keeps the attribute in split
part = FileErrors("bad", [ValueError(1), KeyError(2)], "may.csv").subgroup(KeyError)
print(type(part).__name__, part.path, len(part.exceptions))`, out: `naked: star got ExceptionGroup('', (ValueError('single'),))
other: left over KeyError('single')
mixed: star got ExceptionGroup('mixed', [ValueError(1)])
mixed: left over ExceptionGroup('mixed', [KeyError(2)])
plain except ValueError missed mixed (2 sub-exceptions)
raised in a clause: ExceptionGroup('', [RuntimeError('new one'), ExceptionGroup('mixed', [KeyError(2)])])
mixed kinds: cannot have both 'except' and 'except*' on the same 'try'
return: 'break', 'continue' and 'return' cannot appear in an except* block
FileErrors may.csv 1
` }, { title: 'PYTHON', name: "carriers.py", src: `import asyncio, random

class Transient(Exception): pass
class NoPrice(Exception): pass

ANSWERS = {"ant": [7.5], "bee": [Transient("connection reset"), 6.9], "cat": [ValueError("certificate expired")]}
calls = dict.fromkeys(ANSWERS, 0)

async def ask(name):
    await asyncio.sleep(0)
    answer = ANSWERS[name][min(calls[name], len(ANSWERS[name]) - 1)]
    calls[name] += 1
    if isinstance(answer, Exception): raise answer
    return answer

async def with_retry(fn, *args, attempts=3, base=0.01, rng=random.Random(1)):
    for n in range(attempts):
        try: return await fn(*args)
        except Transient as e:                                     # permanent errors go straight through
            if n == attempts - 1: e.add_note(f"{attempts} attempts"); raise
            await asyncio.sleep(base * 2 ** n * rng.uniform(0.5, 1))

async def strict(names):
    """All or nothing: one piece of work."""
    async with asyncio.TaskGroup() as tg: tasks = {n: tg.create_task(with_retry(ask, n)) for n in names}
    return {n: t.result() for n, t in tasks.items()}

async def best(names):
    """Each answer is useful: every task catches its own error."""
    prices, errors = {}, []
    async def one(name):
        try: prices[name] = await with_retry(ask, name)
        except Exception as e: e.add_note(name); errors.append(e)
    async with asyncio.TaskGroup() as tg:
        for n in names: tg.create_task(one(n))
    if not prices: raise NoPrice("nobody answered") from ExceptionGroup("all carriers failed", errors)
    return min(prices, key=prices.get), errors

async def main():
    try: await strict(["ant", "cat"])
    except* ValueError as eg: print("strict:", repr(eg))
    winner, errors = await best(["ant", "bee", "cat"])
    print("best:", winner, "| for the log:", [(str(e), e.__notes__) for e in errors], "| calls:", calls)
    try: await best(["cat"])
    except NoPrice as e: print("NoPrice:", e, "| cause:", repr(e.__cause__))

await main()`, out: `strict: ExceptionGroup('unhandled errors in a TaskGroup', [ValueError('certificate expired')])
best: bee | for the log: [('certificate expired', ['cat'])] | calls: {'ant': 2, 'bee': 2, 'cat': 2}
NoPrice: nobody answered | cause: ExceptionGroup('all carriers failed', [ValueError('certificate expired')])
` }],
  quiz: [["Does `except ValueError` catch `ExceptionGroup(\"g\", [ValueError()])`?",["Yes, it looks inside","No, the group is not a ValueError","Only since 3.13"],1,"Use except* ValueError, which also takes a single one."],["What is `eg` in `except* ValueError as eg` if exactly one fits?",["The ValueError","A list","An ExceptionGroup with one member"],2,"Always a group. The errors are in eg.exceptions."],["An order was sent, the answer timed out. What now?",["Repeat at once","Repeat only if the operation is idempotent","Never repeat a timeout"],1,"Perhaps it was carried out. With the same order number a repetition is safe."]],
  cheat: ["`ExceptionGroup(text, [e1, e2])`: `.message`, `.exceptions` (tuple). Not empty, may be nested.","`except* A as eg`: a group of all A. Several clauses run, the rest is raised again.","Not allowed: mixing with `except`, bare `except*`, `return`/`break`/`continue` inside, `except* ExceptionGroup`.","Plain `except A` does not find an A inside a group. `except*` also takes a naked A.","`eg.split(A)` → (fitting, rest), `eg.subgroup(A or function)`; own attributes need `derive`.","`TaskGroup`: cancels the others, raises all failures as a group, even a single one.","Batch: try per row, `add_note`, collect, limit, raise one group at the end.","Again: transient only, growing pauses with jitter, on one level; unknown outcome only if idempotent."],
}),
/* == end exception-groups == */
};
