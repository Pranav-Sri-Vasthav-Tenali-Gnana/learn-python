export default {
/* == pytest-fixtures == */
'pytest-fixtures': [
  ["m", "How does pytest know which fixture a test wants?", ["From the names of the parameters","From the type annotations","From the order of the fixtures in the file","From a list in pytest.ini"], 0, "It reads the signature and looks for fixtures with these names."],
  ["m", "When does the code after `yield` in a fixture run?", ["Only if the test has passed","After the test, also if it failed","At the end of the whole run, always","When the garbage collector finds the generator"], 1, "pytest continues the generator after the test. The scope decides when exactly."],
  ["m", "The setup of a fixture fails before its `yield`. What about its teardown?", ["It runs at once","It runs at the end of the session","It does not run","It runs only with autouse"], 2, "The generator has ended with the error. Earlier fixtures are cleaned as usual."],
  ["m", "Test and fixture `cart` both ask for the function fixture `db`. How often is it built for this test?", ["Twice","Never, since it is not used directly","It depends on the order of parameters","Once"], 3, "Within the scope the value is stored, and both get the same object."],
  ["m", "What is the default scope of a fixture?", ["function","class","module","session"], 0, "It is built anew for each test. That is the safe choice."],
  ["m", "A session fixture asks for a function fixture. What happens?", ["The function fixture is kept for the session","pytest stops with a ScopeMismatch","The session fixture is built for each test","Only a warning"], 1, "The wide one would hold something that has been cleaned already."],
  ["m", "Which thing is suitable for `scope=\"session\"`?", ["A cart that tests fill","A list to which tests append","A database server that takes four seconds to start","A mock whose calls are counted"], 2, "Expensive and not changed by tests. All the others carry state from test to test."],
  ["m", "A test passes alone and fails together with others. What do you suspect first?", ["A slow computer","A wrong Python version","Too many parameters","State shared through a wide scope or a global"], 3, "Random order helps to show such dependencies."],
  ["m", "What does a factory fixture return?", ["A function that makes objects","A class of tests","A list of all fixtures","A generator of parameters"], 0, "The test calls it, as often as needed, and names only what matters."],
  ["m", "Where do you put a fixture that all tests under `tests/api` use?", ["In each test file, by import","In `tests/api/conftest.py`","In `tests/api/__init__.py`","In `pyproject.toml`"], 1, "pytest finds it there by itself, for this folder and all below it."],
  ["m", "Why should you not import fixtures from another test file?", ["Python forbids it","They lose their docstring","They are registered a second time, and a wide scope is built twice","They become autouse"], 2, "Use a conftest.py or a plugin."],
  ["m", "Both `tests/conftest.py` and `tests/api/conftest.py` define `settings`. Which one does a test in `tests/api` get?", ["The outer one","Both, merged","pytest reports a conflict","The inner one"], 3, "The nearest definition wins. It may ask for the outer one by naming `settings` as its own parameter."],
  ["m", "What is `autouse=True` good for?", ["A protection for all tests, such as switching the network off","Test data that some tests need","Making fixtures faster","Fixtures without a name"], 0, "For data it is wrong: the test would depend on something it does not mention."],
  ["m", "A test needs only the effect of the fixture `clean_env`, not its value. What do you write?", ["`import clean_env`","`@pytest.mark.usefixtures(\"clean_env\")`","`clean_env()` in the first line","`del clean_env`"], 1, "It can stand above a class as well."],
  ["m", "`def test(a, b)`: may you rely on `a` being built before `b`?", ["Yes, always from left to right","Yes, if both are in the same file","No; if b needs a, then b must name a as a parameter","No, the order is random"], 2, "Scope, dependencies and autouse decide first."],
  ["m", "What does `request.param` hold?", ["All arguments of the test","The command line","The name of the test","The current value of a parametrized fixture"], 3, "`@pytest.fixture(params=[…])` runs every test that uses it once per value."],
  ["m", "Which command shows in which order fixtures are built?", ["`pytest --setup-show`","`pytest --fixtures`","`pytest --collect-only`","`pytest -x`"], 0, "`--fixtures` lists what is available, `--fixtures-per-test` shows the origin."],
  ["m", "In which order do teardowns run?", ["In the order of the setups","In the opposite order of the setups","Alphabetically","At the same time"], 1, "What was built last may still need what was built first."],
  ["m", "An object with some fields is needed, nothing must be closed, nothing is expensive. What is the best choice?", ["A session fixture","An autouse fixture","A plain function with arguments","A fixture in the top conftest.py"], 2, "The call is visible in the test and takes arguments."],
  ["m", "With `pytest -n 4` (xdist), how often is a session fixture built?", ["Once","Once per test","Never","Up to four times, once per worker"], 3, "Each worker is a process with its own session."],
  ["o", `def db():
    print("open", end=" ")
    yield "db"
    print("close", end=" ")

g = db()
value = next(g)
print(value, end=" ")
next(g, None)`, ["open db close","open close db","db open close","open db"], 0, "That is how pytest uses a fixture with `yield`: next, test, next."],
  ["o", `def make(name):
    print("+" + name, end=" ")
    yield name
    print("-" + name, end=" ")

stack = []
for n in ["db", "cart"]:
    g = make(n)
    next(g)
    stack.append(g)
while stack:
    next(stack.pop(), None)`, ["+db +cart -db -cart","+db +cart -cart -db","+db -db +cart -cart","+cart +db -db -cart"], 1, "The last one built is cleaned first."],
  ["o", `def server():
    print("start", end=" ")
    raise OSError("login")
    yield
    print("stop", end=" ")

try:
    g = server()
    next(g)
except OSError as e:
    print(e, end=" ")
print(next(g, "nothing left"))`, ["start login stop nothing left","start stop login","start login nothing left","login nothing left"], 2, "After the error the generator is finished. Its second half never runs."],
  ["o", `import inspect

def test_total(cart, db, *, limit=5): ...

print([n for n, p in inspect.signature(test_total).parameters.items() if p.default is p.empty])`, ["['cart', 'db', 'limit']","['limit']","[]","['cart', 'db']"], 3, "pytest looks in the same way: parameters with a default are no requests for fixtures."],
  ["o", `calls = []
cache = {}

def fixture(name):
    if name not in cache:
        calls.append(name)
        cache[name] = object()
    return cache[name]

print(fixture("db") is fixture("db"), len(calls))`, ["True 1","True 2","False 2","False 1"], 0, "One name, one object, as long as the scope lasts."],
  ["o", `CART = []

def test_add():
    CART.append("lamp")
    return len(CART) == 1

def test_empty():
    return CART == []

first = [test_add(), test_empty()]
CART.clear()
second = [test_empty(), test_add()]
print(first, second)`, ["[True, True] [True, True]","[True, False] [True, True]","[True, False] [False, True]","[False, False] [True, True]"], 1, "The result depends on the order: the tests share a state."],
  ["o", `from contextlib import contextmanager

@contextmanager
def db():
    print("open", end=" ")
    yield
    print("close", end=" ")

try:
    with db():
        raise ValueError
except ValueError:
    print("failed")`, ["open close failed","open failed close","open failed","failed"], 2, "With contextmanager the error travels into the generator, so the last line needs `finally`. In a pytest fixture it does not."],
  ["o", `DEFAULTS = {"name": "Ann", "blocked": False, "age": 30}

def make_customer(**changes):
    unknown = changes.keys() - DEFAULTS.keys()
    if unknown:
        raise TypeError(f"unknown: {sorted(unknown)}")
    return {**DEFAULTS, **changes}

print(make_customer(blocked=True), DEFAULTS["blocked"])`, ["{'blocked': True} False","{'name': 'Ann', 'blocked': True, 'age': 30} True","{'name': 'Ann', 'blocked': False, 'age': 30} False","{'name': 'Ann', 'blocked': True, 'age': 30} False"], 3, "The defaults stay as they are, the test names only the difference."],
  ["o", `from collections import ChainMap

top = {"settings": "EUR", "db": "sqlite"}
api = {"settings": "USD"}
visible = ChainMap(api, top)
print(visible["settings"], visible["db"], top["settings"])`, ["USD sqlite EUR","EUR sqlite EUR","USD sqlite USD","EUR sqlite USD"], 0, "The nearest conftest wins, the outer one stays unchanged for all others."],
  ["o", `import sqlite3

c = sqlite3.connect(":memory:", isolation_level=None)
c.execute("CREATE TABLE t (n INT)")
c.execute("BEGIN")
c.execute("INSERT INTO t VALUES (1)")
inside = c.execute("SELECT count(*) FROM t").fetchone()[0]
c.rollback()
print(inside, c.execute("SELECT count(*) FROM t").fetchone()[0])`, ["1 1","1 0","0 0","0 1"], 1, "The rollback removes what the test wrote. The table itself, created before, stays."],
  ["o", `import functools

@functools.cache
def config():
    return {"debug": False}

config()["debug"] = True
print(config())`, ["{'debug': False}","{}","{'debug': True}","{'debug': None}"], 2, "The same trap as with a session fixture: everybody gets the same dict, and one has changed it."],
  ["o", `def settings_outer():
    return {"currency": "EUR", "tax": 19}

def settings(settings):
    return {**settings, "currency": "USD"}

outer = settings_outer()
print(settings(outer)["currency"], outer["currency"], settings(outer)["tax"])`, ["USD USD 19","EUR EUR 19","USD EUR None","USD EUR 19"], 3, "An overriding fixture gets the outer value and returns a changed copy."],
  ["t", "What is the difference between fixtures and `setUp`/`tearDown`?", "`setUp` runs for each test of a class and builds everything that any of them needs, and the test does not show what it uses. A fixture is asked for by name, so the signature tells the dependencies, and only these are built. Fixtures can use other fixtures, have a scope from one test to the whole session, and can be shared through conftest.py without a base class. The cleanup stands directly behind the setup, after `yield`, and not in another method. pytest still runs unittest classes, so old tests can stay."],
  ["t", "When does the teardown of a fixture run, and when does it not?", "It runs when the scope ends: after the test for function scope, at the end of the run for session scope. A failed test changes nothing about this, and the order is the opposite of the setup. It does not run if the fixture itself failed before its `yield`, since the generator is finished then. It does not run either if the process is killed. That is why each fixture should make only one change that needs cleaning, or register the cleanup with `request.addfinalizer` directly after the change."],
  ["t", "How do you choose the scope of a fixture?", "I begin with function scope, since each test then gets a fresh object. I widen it only if building is measurably expensive and no test changes the value: a server, a container, a big read-only data set. If something is both expensive and changed, I split it: the engine has session scope, the transaction function scope. I also remember that a wide fixture cannot use narrower ones, and that with xdist a session fixture is built once per worker."],
  ["t", "A test fails only when the whole suite runs. How do you proceed?", "That smells of shared state. I run the file alone, then halve the list of tests that ran before until one culprit is left, or let a tool such as detect-test-pollution do it. Then I look for what the two share: a fixture with a wide scope, a module variable, a cache, an environment variable, rows in the database. The repair is a fresh object per test or a cleanup after the `yield`, not a fixed order. Afterwards I run the suite in random order in CI, so that the next case is noticed at once."],
  ["t", "What are factory fixtures, and what do you gain?", "The fixture returns a function, for example `make_customer(**changes)`, with sensible defaults for all fields. A test can make as many objects as it needs and names only the property that matters: `make_customer(blocked=True)`. So cause and effect stand together in the test, and a new required field is added in one place. The fixture remembers what it created and deletes it after the `yield`. Without it you get a zoo of fixtures such as blocked_customer_with_orders, whose content nobody knows."],
  ["t", "How do `conftest.py` files work, and what belongs into them?", "pytest loads a conftest.py by itself for its folder and all folders below. Fixtures and hooks defined there are available without an import. The search goes from the test outwards, and the nearest definition wins, so a folder can override a fixture. What belongs there are fixtures used by several files of the folder, plus hooks and options. What does not: helper functions that you want to import, they go to a normal module, and fixtures that only one file needs. Otherwise the top file grows and nobody knows any more what is used."],
  ["t", "When would you use `autouse`, and when not?", "For rules that apply to every test and that nobody may forget: no network, a fixed time zone, clean environment variables, resetting a cache. Then forgetting is impossible, and the tests need not mention it. I do not use it for test data. A test that finds a customer in the database without having asked for one cannot be understood by reading it, and it breaks when the fixture is moved. In that case the test should name the fixture, or use `usefixtures` if it needs only the effect."],
  ["t", "How do you test against a real database without slow tests?", "I divide by lifetime. A session fixture starts the server, often a container, and creates the tables once. A function fixture opens a transaction, gives the connection to the test and rolls it back afterwards. So every test starts empty and pays a millisecond. If the code commits itself, I use savepoints or empty the tables after the test. With xdist each worker needs its own database, for example with the worker id in the name. And I use the same database as in production, not SQLite as a replacement."],
  ["t", "When is a plain function better than a fixture?", "Whenever nothing must be cleaned, nothing is expensive and nothing must be shared. `make_order(lines=3)` stands visibly in the test, takes arguments, and the editor finds it. A fixture for this would hide the values in another file. The same holds for constants. I take a fixture for resources with a cleanup, for expensive objects with a wide scope, and if several fixtures must get the same object. A test with many fixtures is a sign that either the test or the code under test does too much."],
  ["t", "Explain how pytest could implement fixtures. What are the parts?", "It keeps a table from names to functions with their scope. For a test it reads the signature with `inspect` and builds each named fixture, first those that this fixture names itself. The value goes into a cache that belongs to the scope, so a second request gets the same object. If the function is a generator, it is advanced to the `yield`, and the generator is put on a stack. At the end of the scope the stack is emptied from the top, each generator is continued once, and the cache is cleared. A graph with names as keys, in other words dependency injection."],
  ["c", "Run a fixture safely", "Write `use(fixture, test)`. `fixture` is a generator function with one `yield`. Get its value, call `test(value)` and return \"passed\", or \"failed\" if the test raises an AssertionError. The cleanup after the `yield` must run in every case, also when another exception flies through to the caller. If the generator yields a second time, raise a RuntimeError.", `def use(fixture, test):
    value = next(fixture())
    test(value)
    return "passed"`, `log = []
def db():
    log.append("open"); yield "db"; log.append("close")
def good(v): assert v == "db"
def wrong(v): assert v == "x"
def broken(v): raise KeyError("oops")
assert use(db, good) == "passed" and log == ["open", "close"]
assert use(db, wrong) == "failed" and log[-1] == "close" and len(log) == 4
try:
    use(db, broken)
except KeyError:
    log.append("seen")
assert log[-2:] == ["close", "seen"], log
def twice():
    yield 1
    yield 2
try:
    use(twice, lambda v: None)
except RuntimeError:
    log.append("two")
assert log[-1] == "two"`, `def use(fixture, test):
    generator = fixture()
    value = next(generator)
    try:
        test(value)
        return "passed"
    except AssertionError:
        return "failed"
    finally:
        try:
            next(generator)
        except StopIteration:
            pass
        else:
            raise RuntimeError("fixture has more than one yield")`],
  ["c", "Find the build order", "`fixtures` maps a name to a pair (scope, dependencies), with the scopes \"session\", \"module\", \"function\". Write `order(fixtures, wanted)` and return the names in the order in which they are built: wide scopes first, dependencies before those who need them, otherwise in the order of asking. Raise a LookupError for an unknown name and a ValueError if a fixture needs a narrower one.", `def order(fixtures, wanted):
    return list(wanted)`, `F = {"server": ("session", []), "db": ("function", ["server"]), "cart": ("function", ["db", "user"]), "user": ("module", []), "bad": ("session", ["db"])}
assert order(F, ["cart"]) == ["server", "user", "db", "cart"], order(F, ["cart"])
assert order(F, ["db", "user"]) == ["server", "user", "db"]
assert order(F, ["user", "server"]) == ["server", "user"]
assert order(F, []) == []
def kind(names):
    try:
        order(F, names)
    except Exception as e:
        return type(e).__name__
assert kind(["nope"]) in ("LookupError", "KeyError") and kind(["bad"]) == "ValueError"`, `RANK = {"session": 0, "module": 1, "function": 2}

def order(fixtures, wanted):
    found = []
    def visit(name):
        if name in found:
            return
        if name not in fixtures:
            raise LookupError(name)
        scope, needs = fixtures[name]
        for other in needs:
            visit(other)
            if RANK[fixtures[other][0]] > RANK[scope]:
                raise ValueError(f"{name} ({scope}) needs {other} ({fixtures[other][0]})")
        found.append(name)
    for name in wanted:
        visit(name)
    return sorted(found, key=lambda n: RANK[fixtures[n][0]])      # sorted is stable`],
  ["c", "A factory that cleans up", "Write a class `Factory(create, delete, **defaults)`. Calling it, `make(**changes)`, calls `create(**fields)` with the defaults and the changes and returns the result. A field that is not in the defaults raises a TypeError. Used as a context manager it deletes all made objects at the end, the last one first, even if one `delete` fails. The first error of a `delete` is raised after all others have been tried.", `class Factory:
    def __init__(self, create, delete, **defaults):
        self.create, self.defaults = create, defaults
    def __call__(self, **changes):
        return self.create(**changes)
    def __enter__(self):
        return self
    def __exit__(self, *exc):
        return False`, `gone = []
with Factory(lambda **f: f, gone.append, name="Ann", blocked=False) as make:
    a, b = make(), make(name="Bob", blocked=True)
    assert a == {"name": "Ann", "blocked": False} and b["name"] == "Bob"
    try:
        make(nmae="x")
        assert False, "unknown field accepted"
    except TypeError:
        pass
assert gone == [b, a], gone
tried = []
def delete(x):
    tried.append(x)
    if x == 2:
        raise OSError("busy")
try:
    with Factory(lambda n: n, delete, n=0) as make:
        for i in (1, 2, 3):
            make(n=i)
    assert False, "error swallowed"
except OSError:
    pass
assert tried == [3, 2, 1], tried`, `class Factory:
    def __init__(self, create, delete, **defaults):
        self.create, self.delete, self.defaults, self.made = create, delete, defaults, []

    def __call__(self, **changes):
        unknown = changes.keys() - self.defaults.keys()
        if unknown:
            raise TypeError(f"unknown fields: {sorted(unknown)}")
        thing = self.create(**{**self.defaults, **changes})
        self.made.append(thing)
        return thing

    def __enter__(self):
        return self

    def __exit__(self, *exc):
        first = None
        while self.made:
            try:
                self.delete(self.made.pop())
            except Exception as error:
                first = first or error
        if first:
            raise first
        return False`],
],
/* == end pytest-fixtures == */
};
