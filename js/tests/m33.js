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
/* == parametrize-marks == */
'parametrize-marks': [
  ["m", "What is the main advantage of `parametrize` over a loop in the test?", ["Each case has its own result, and all are tried","The cases run in parallel","The cases run faster","The values are checked for their type"], 0, "A loop ends at the first failed assert."],
  ["m", "When does pytest read the table of `parametrize`?", ["When the test runs","After the fixtures have been built","While collecting, when the file is imported","At the end of the session"], 2, "So the table must not need a fixture or a database."],
  ["m", "Two `parametrize` marks with 3 and 5 values stand above a test. How many tests are collected?", ["8","15","5","3"], 1, "The product of both."],
  ["m", "What does `pytest.param(50, 0, id=\"at the limit\")` do?", ["It skips the case","It converts 50 into a string","It repeats the case 50 times","It gives this case a readable name"], 3, "The id appears in the report, and with it you can start the case alone."],
  ["m", "The body of a parametrized test contains `if should_fail:`. What is the best advice?", ["Split it into two tests with two tables","Add a second flag","Use a loop","Mark the cases with xfail"], 0, "Prices and refusals are two different questions."],
  ["m", "What does `indirect=True` do?", ["The test runs in another process","The values are chosen at random","The value goes to the fixture of the same name, as `request.param`","The test is run last"], 2, "The test then gets what the fixture yields."],
  ["m", "A test makes no sense on Windows. Which mark?", ["`xfail`","`skipif` with a reason","`parametrize`","`usefixtures`"], 1, "It would never pass there and is no bug."],
  ["m", "A known bug cannot be repaired today. How do you keep a test for it?", ["Comment it out","Skip it","Delete it and write a ticket","`xfail` with a ticket number and `strict=True`"], 3, "It runs, documents the bug, and reports when the bug has gone."],
  ["m", "What does `raises=KeyError` in `xfail` mean?", ["Only a KeyError counts as the expected failure","The test must catch a KeyError","pytest raises a KeyError","The test is skipped on a KeyError"], 0, "Any other error is reported as a real failure."],
  ["m", "Why should marks be registered?", ["Otherwise they do not work","pytest runs faster then","A slip in the name becomes an error instead of a new label","Only registered ones can stand above classes"], 2, "`markers = […]` in the configuration plus `strict_markers` or `strict`."],
  ["m", "Which call runs all tests except those marked slow?", ["`pytest -k slow`","`pytest -m \"not slow\"`","`pytest --slow=false`","`pytest -x slow`"], 1, "`-m` looks at marks, `-k` at names."],
  ["m", "300 database tests are skipped in CI since the server is configured wrongly. How do you prevent that this goes unnoticed?", ["With more tests","With `-q`","With `xfail`","In CI a missing service fails the run instead of skipping"], 3, "On a laptop a skip is friendly. In CI it is a hole."],
  ["m", "Where can you put a hook such as `pytest_collection_modifyitems`?", ["In `conftest.py` or in a plugin","In any test function","In a fixture","Only in the source of pytest"], 0, "pytest finds it by its name."],
  ["m", "Which entry point group makes an installed package a pytest plugin?", ["`pytest.plugins`","`console_scripts`","`pytest11`","`conftest`"], 2, "The name is historical and must be exactly this one."],
  ["m", "When are `subtests` better than `parametrize`?", ["If the cases are few","If the cases are known only at run time","If each case needs its own fixtures","If single cases shall be started alone"], 1, "For the other three `parametrize` is right."],
  ["m", "A list from the table is changed by a test. What can happen?", ["Nothing, pytest copies all values","pytest raises a TypeError","The table is read again","Another test that gets the same object sees the change"], 3, "Use tuples, or functions that build the object."],
  ["m", "What does `pytest -ra` add to the output?", ["The reasons for all tests that did not simply pass","The random seed","All passed tests with times","The coverage"], 0, "r stands for report, a for all except passed."],
  ["m", "Why is a generator as a table of `parametrize` a bad idea?", ["It is slower","It cannot hold tuples","It is empty after the first use, and since pytest 9.1 this is deprecated","It cannot be marked"], 2, "Give a list or a tuple."],
  ["m", "Which hook creates parameters by program, for example one case per JSON file?", ["`pytest_addoption`","`pytest_generate_tests`","`pytest_runtest_makereport`","`pytest_sessionfinish`"], 1, "It gets a `metafunc` and calls `metafunc.parametrize(…)`."],
  ["m", "How do you test your own pytest plugin?", ["Only by hand","With `unittest.mock`","That is not possible","With the fixture `pytester`, which runs pytest on small files"], 3, "`result.assert_outcomes(passed=1, skipped=1)` checks the numbers."],
  ["o", `def shipping(total):
    return 0 if total > 50 else 4.99

tried = []
try:
    for total, price in [(10, 4.99), (50, 0), (60, 0)]:
        tried.append(total)
        assert shipping(total) == price
except AssertionError:
    print("failed after", tried)`, ["failed after [10]","failed after [10, 50]","failed after [10, 50, 60]","failed after [50]"], 1, "The loop never comes to 60."],
  ["o", `import itertools
currencies, totals = ["EUR", "USD"], [0, 50, 99]
ids = [f"{c}-{t}" for c, t in itertools.product(currencies, totals)]
print(len(ids), ids[1])`, ["5 EUR-50","6 USD-0","6 EUR-50","6 EUR-99"], 2, "Two tables give the product, as with two decorators."],
  ["o", `cases = (n for n in [1, 2, 3])
first = [n for n in cases]
second = [n for n in cases]
print(len(first), len(second))`, ["3 3","0 3","3 1","3 0"], 3, "A generator is empty after the first use. That is why a table should be a list."],
  ["o", `CASES = [([], "a"), ([], "b")]
shared = []
TABLE = [(shared, "a"), (shared, "b")]
seen = []
for cart, item in TABLE:
    cart.append(item)
    seen.append(len(cart))
print(seen, len(CASES[0][0]))`, ["[1, 2] 0","[1, 1] 0","[1, 2] 2","[2, 2] 0"], 0, "Both lines hold the same list, and nobody copies it."],
  ["o", `def outcome(test, strict, raises=Exception):
    try:
        test()
    except raises:
        return "xfailed"
    except Exception:
        return "FAILED"
    return "FAILED" if strict else "xpassed"

print(outcome(lambda: 1 / 0, True), outcome(lambda: 1, True), outcome(lambda: 1, False))`, ["xfailed xpassed xpassed","FAILED xpassed FAILED","xfailed FAILED xpassed","xfailed FAILED FAILED"], 2, "The rules of xfail in ten lines: with strict an unexpected success is a failure."],
  ["o", `def outcome(test, raises):
    try:
        test()
    except raises:
        return "xfailed"
    except Exception:
        return "FAILED"
    return "xpassed"

print(outcome(lambda: {}["a"], KeyError), outcome(lambda: 1 / 0, KeyError))`, ["xfailed xfailed","xfailed FAILED","FAILED xfailed","FAILED FAILED"], 1, "`raises` keeps a new error from hiding behind an old one."],
  ["o", `def mark(name):
    def add(func):
        func.__dict__.setdefault("marks", set()).add(name)
        return func
    return add

@mark("db")
@mark("slow")
def test_a(): ...
@mark("db")
def test_b(): ...
def test_c(): ...

print([t.__name__ for t in (test_a, test_b, test_c) if "slow" not in getattr(t, "marks", ())])`, ["['test_a']","['test_b']","['test_c']","['test_b', 'test_c']"], 3, "That is `-m \"not slow\"`: tests without any mark belong to it."],
  ["o", `import unittest

class T(unittest.TestCase):
    def test_prices(self):
        for price in (5, -1, 0, 7):
            with self.subTest(price=price):
                self.assertGreater(price, 0)

result = unittest.TestResult()
T("test_prices").run(result)
print(result.testsRun, len(result.failures))`, ["1 2","4 2","1 1","4 1"], 0, "One test, but the loop went on and found both wrong prices."],
  ["o", `import unittest

class T(unittest.TestCase):
    @unittest.skip("no server")
    def test_db(self):
        self.fail()

result = unittest.TestResult()
T("test_db").run(result)
print(result.wasSuccessful(), len(result.skipped))`, ["False 1","False 0","True 1","True 0"], 2, "A skipped test leaves the run green. That is the danger."],
  ["o", `items = ["test_b", "test_slow_x", "test_a"]

def pytest_collection_modifyitems(items):
    items[:] = sorted(i for i in items if "slow" not in i)

pytest_collection_modifyitems(items)
print(items)`, ["['test_b', 'test_slow_x', 'test_a']","['test_a', 'test_b']","['test_b', 'test_a']","[]"], 1, "The hook must change the list in place, `items[:] = …`. A new list under the same name would be lost."],
  ["o", `items = [3, 1, 2]

def hook(items):
    items = sorted(items)

hook(items)
print(items)`, ["[1, 2, 3]","[]","None","[3, 1, 2]"], 3, "The assignment changes only the local name. pytest would not notice anything of it."],
  ["o", `def label(value, count):
    return str(value) if isinstance(value, (int, float, str, bool, type(None))) else f"cart{count}"

class Cart: ...

print("-".join(label(v, 3) for v in (Cart(), 4.99, None)))`, ["cart3-4.99-None","Cart-4.99-None","cart3-4.99-","cart0-4.99-None"], 0, "pytest names simple values by themselves and numbers all other objects. So give them an id."],
  ["t", "How do you decide between a table, a loop and separate tests?", "A table if several inputs ask the same question and differ only in values: each case gets a result, an id and can be started alone. Separate tests if the question differs, for example valid prices against refused input; an `if` in the body is the sign for it. A loop only if the cases become known at run time, and then with `subtests`, so that all are tried and reported. A bare loop with asserts stops at the first failure and does not say which case it was, so I avoid it."],
  ["t", "Explain the difference between `skip`, `skipif` and `xfail`, with one example for each.", "`skip` never runs the test, for example since a feature has been switched off for now; it needs a reason and a date. `skipif` leaves it out under a condition, such as a test with fork on Windows. `xfail` does run the test and expects it to fail, since the bug is known: `xfail(reason=\"#512\", raises=KeyError, strict=True)`. With strict the unexpected success is a failure, so I notice that the bug is gone. Skipping says “does not apply here”, xfail says “should work, but does not yet”."],
  ["t", "Why can a green run be worthless, and how do you protect yourself?", "Because skipped, deselected and never collected tests do not make it red. If the database is missing and the fixture skips, 300 tests vanish without a trace. I print reasons with `-ra`, let CI fail when a needed service is absent, and look at the number of tests that ran, which should not fall suddenly. Strict markers prevent a slip from moving a test into a wrong group, and strict xfail reports repaired bugs. File names matter too: pytest collects only `test_*.py`, so `tests_cart.py` would never run."],
  ["t", "What makes a good table of test cases?", "Every line has a reason, and the reason stands in the id: “exactly at the limit”, “empty cart”. The values are borders and special cases, not ten numbers from the same range. Expected results are plain values worked out by hand, not a formula that repeats the code. The body is short and has no condition. Refusals stand in a table of their own with `pytest.raises`. The values are immutable, since pytest does not copy them. And if the table needs six columns, the function under test probably has too many parameters."],
  ["t", "When do you use `indirect`, and when `params` at the fixture?", "In both cases the fixture gets the value as `request.param` and can build and clean up. With `params` at the fixture all tests that use it run in all variants, for example each database test with SQLite and PostgreSQL. This is right if the variants matter for everything. With `indirect` the single test decides: `parametrize(\"user\", [\"admin\", \"guest\"], indirect=True)` only for the tests about permissions. The table then holds simple words, and the knowledge how such a user is made stays in the fixture."],
  ["t", "How would you add an option `--slow` to pytest, without which slow tests are skipped?", "In conftest.py I write two hooks. `pytest_addoption(parser)` adds the option with `action=\"store_true\"`. `pytest_collection_modifyitems(config, items)` runs after the collection. If the option is missing, it goes through the items and adds a skip mark with a reason to all that have `get_closest_marker(\"slow\")`. The mark is registered in the configuration, so that a slip is noticed. The simpler alternative is `-m \"not slow\"` in `addopts`; the hook has the advantage that skipped tests appear in the report."],
  ["t", "What is a pytest plugin, technically?", "A module or an object with functions whose names begin with `pytest_`, the hooks, and usually some fixtures. pytest calls all registered hooks at fixed points: reading options, collecting, running, reporting. conftest.py is a local plugin for its folder. For several projects you make a package with an entry point in the group `pytest11`; after the installation pytest loads it by itself. Most of pytest is written in this way too, so `-p no:terminal` can even switch off the output. It is tested with the fixture `pytester`."],
  ["t", "What does the strict mode of pytest 9 give you?", "With `strict = true` in `[tool.pytest]` several checks are switched on together: unknown options in the configuration and unregistered marks are errors, an xfail test that passes is a failure, and duplicate ids of parameters are refused. All of them turn silent mistakes into visible ones. In a new project I set it at once. In an old one I switch on the single options one after another, since old suites usually contain some forgotten marks and xfails. If a later version adds checks, they come along, so the version of pytest should be pinned."],
  ["t", "A colleague marks a flaky test with `xfail` (not strict). What do you say?", "That makes the run quiet but solves nothing: the test may now pass or fail, and nobody looks any more, so it does not protect anything. xfail is meant for known errors that always occur. For a flaky test I look for the reason: time, order, shared state, network, threads. If that takes longer, it goes into quarantine: a mark, a ticket with an owner and a date, and its own job that does not block anybody. If nobody repairs it by then, it is better to delete it than to pretend."],
  ["t", "How do `-k`, `-m` and node ids differ when you choose tests?", "`-k` searches in names: `-k \"shipping and not refuses\"`; quick while working, but it depends on how things are called. `-m` looks at marks, that is, at groups the team has defined, such as `-m \"not slow\"`; good for CI jobs. A node id names exactly one: `tests/test_shop.py::test_shipping[at the limit]`; you copy it from the report to repeat a failure. In addition there are `--lf` for those that failed last and `--ff` for these first. All only choose. What was not chosen has not been tested."],
  ["c", "Collect the cases", "Write `collect(func, *tables)`. A table is a pair (names, cases), `names` a text such as \"a, b\", each case a tuple (also with one name). Return a list of pairs (id, arguments as a dict) for the product of all tables, the first table varying slowest. The id is `test_x[1-2-EUR]`, all values joined with “-”. If an id occurs twice, raise a ValueError. If a case has the wrong length, raise a ValueError too.", `def collect(func, *tables):
    names, cases = tables[0]
    return [(func.__name__, dict(zip(names.split(", "), case))) for case in cases]`, `def test_x(): ...
got = collect(test_x, ("a, b", [(1, 2), (3, 4)]), ("cur", [("EUR",), ("USD",)]))
assert [g[0] for g in got] == ["test_x[1-2-EUR]", "test_x[1-2-USD]", "test_x[3-4-EUR]", "test_x[3-4-USD]"], got
assert got[2][1] == {"a": 3, "b": 4, "cur": "EUR"}
assert collect(test_x, ("a,b", [(1, 2)]))[0][1] == {"a": 1, "b": 2}
def bad(*t):
    try:
        collect(test_x, *t)
    except ValueError:
        return True
assert bad(("a", [(1,), (1,)])) and bad(("a, b", [(1,)]))`, `import itertools

def collect(func, *tables):
    prepared = []
    for names, cases in tables:
        keys = [n.strip() for n in names.split(",")]
        prepared.append([dict(zip(keys, case, strict=True)) for case in cases])
    found = {}
    for combination in itertools.product(*prepared):
        args = {k: v for part in combination for k, v in part.items()}
        name = f"{func.__name__}[{'-'.join(map(str, args.values()))}]"
        if name in found:
            raise ValueError(f"duplicate id {name}")
        found[name] = args
    return list(found.items())`],
  ["c", "Rules of xfail", "Write `run(test, xfail=False, strict=False, raises=Exception)`. It calls the test without arguments and returns \"passed\", \"failed\", \"xfailed\" or \"xpassed\". Without `xfail` the last two do not occur. With `xfail`, an error of the type `raises` gives \"xfailed\", another one \"failed\". A success gives \"xpassed\", but \"failed\" with `strict`. A `KeyboardInterrupt` must always get through.", `def run(test, xfail=False, strict=False, raises=Exception):
    try:
        test()
        return "passed"
    except:
        return "xfailed" if xfail else "failed"`, `ok = lambda: None
def key(): raise KeyError("a")
def stop(): raise KeyboardInterrupt
assert run(ok) == "passed" and run(key) == "failed"
assert run(key, xfail=True) == "xfailed" and run(key, xfail=True, raises=KeyError, strict=True) == "xfailed"
assert run(key, xfail=True, raises=ValueError) == "failed"
assert run(ok, xfail=True) == "xpassed" and run(ok, xfail=True, strict=True) == "failed"
assert run(key, raises=ValueError) == "failed"
for flag in (False, True):
    try:
        run(stop, xfail=flag)
        assert False, "KeyboardInterrupt was swallowed"
    except KeyboardInterrupt:
        pass`, `def run(test, xfail=False, strict=False, raises=Exception):
    try:
        test()
    except Exception as error:
        return "xfailed" if xfail and isinstance(error, raises) else "failed"
    if not xfail:
        return "passed"
    return "failed" if strict else "xpassed"`],
  ["c", "Choose by marks", "Write `select(tests, expression)`. `tests` maps names to sets of marks. The expression knows mark names, `and`, `or`, `not` and parentheses, as with `pytest -m`. Return the names that fit, in their order. An empty expression chooses all. A mark that no test has raises a ValueError with its name (a slip), and no code from the expression may be executed: use `ast`.", `def select(tests, expression):
    return [name for name, marks in tests.items() if expression in marks]`, `T = {"a": {"slow", "db"}, "b": {"db"}, "c": set(), "d": {"slow"}}
assert select(T, "db") == ["a", "b"] and select(T, "") == ["a", "b", "c", "d"]
assert select(T, "not slow") == ["b", "c"]
assert select(T, "db and not slow") == ["b"]
assert select(T, "not (db or slow)") == ["c"] and select(T, "db or slow") == ["a", "b", "d"]
for bad in ("solw", "__import__('os')", "slow == 1"):
    try:
        select(T, bad)
        assert False, bad
    except ValueError as e:
        assert bad != "solw" or "solw" in str(e)`, `import ast

def select(tests, expression):
    if not expression.strip():
        return list(tests)
    known = set().union(*tests.values())
    tree = ast.parse(expression, mode="eval").body

    def fits(node, marks):
        match node:
            case ast.Name(id=name):
                if name not in known:
                    raise ValueError(f"unknown mark {name}")
                return name in marks
            case ast.UnaryOp(op=ast.Not(), operand=inner):
                return not fits(inner, marks)
            case ast.BoolOp(op=op, values=values):
                results = [fits(v, marks) for v in values]        # all of them, so that slips are found
                return all(results) if isinstance(op, ast.And) else any(results)
        raise ValueError(f"not allowed: {ast.unparse(node)}")

    return [name for name, marks in tests.items() if fits(tree, marks)]`],
],
/* == end parametrize-marks == */
/* == mocking-deep == */
'mocking-deep': [
  ["m", "shop.py contains `from mail import send`. Which target do you patch to test `shop.checkout`?", ["`\"shop.send\"`","`\"mail.send\"`","`\"send\"`","`\"builtins.send\"`"], 0, "The code looks the name up in the module shop."],
  ["m", "shop.py contains `import mail` and calls `mail.send(…)`. Which target works?", ["`\"shop.send\"`","`\"mail.send\"`","`\"shop.mail_send\"`","None, this cannot be patched"], 1, "The attribute is looked up in the module mail at each call."],
  ["m", "What is a fake?", ["A Mock without a spec","An object that notes its calls","A simple implementation that really works, such as a dict as a repository","An object that fills a parameter"], 2, "It can be used by many tests, and they check results."],
  ["m", "What does `create_autospec(Mailer, instance=True)` give you?", ["A real Mailer","A mock that is faster","A Mailer whose methods return None","A mock with the methods and signatures of Mailer"], 3, "Unknown names raise an AttributeError, wrong arguments a TypeError."],
  ["m", "What does a bare `Mock()` do if you call a misspelled method?", ["It returns another Mock, without a complaint","It raises an AttributeError","It returns None","It warns"], 0, "This is why tests stay green although the program is broken."],
  ["m", "`bank.charge.side_effect = [TimeoutError, \"ok\"]`. What happens at the calls?", ["Both raise","It returns the list","The first raises TimeoutError, the second returns \"ok\"","The first returns \"ok\""], 2, "A list gives one element per call, and exceptions are raised."],
  ["m", "When is it right to check an interaction and not a state?", ["Always","If the call itself is the result, such as sending a mail","If the function has a return value","If the test shall be fast"], 1, "Otherwise the test writes down how the code works inside."],
  ["m", "A test needs five patches. What does this most likely say?", ["pytest is badly configured","Mocks are too slow","autospec is missing","The code under test hides its dependencies"], 3, "Pass them in, and the patches disappear."],
  ["m", "How do you test “the token expires after 30 days” best?", ["Pass the time in and check just before, at and after the border","`time.sleep` with a short limit","Change the clock of the computer","Patch `datetime.datetime.now`"], 0, "The last one does not even work, as the type is written in C."],
  ["m", "Why is `random.seed(42)` in a test worse than `random.Random(42)`?", ["It is slower","It does not work with pytest","It changes the global generator, which others use too","It gives real randomness"], 2, "An own generator depends on nobody."],
  ["m", "What does “do not mock what you do not own” recommend?", ["Mock only builtins","Put an adapter of your own in front of the library and replace that","Never test code with foreign libraries","Copy the library into the project"], 1, "The mock of a foreign library only confirms what you believe about it."],
  ["m", "How do you keep a fake and the real implementation alike?", ["With comments","With `spec`","By generating the fake","The same contract tests run for both"], 3, "For example with a fixture that has `params=[\"fake\", \"sql\"]`."],
  ["m", "What is the difference between `monkeypatch.setattr(shop, \"send\", f)` and `shop.send = f`?", ["monkeypatch restores the old value after the test","monkeypatch copies the function","The assignment works only for modules","There is none"], 0, "An assignment stays and spoils other tests."],
  ["m", "Two decorators, `@patch(\"a.x\")` above `@patch(\"a.y\")`. Which mock is the first parameter?", ["That of a.x","That of a.y","Both in a tuple","It is random"], 1, "Decorators are applied from the bottom up."],
  ["m", "Which class do you use as a double for an `async def` method?", ["`MagicMock` with return_value","`Mock`","`AsyncMock`","`asyncio.Mock`"], 2, "Its call gives something you can await. autospec chooses it by itself for async functions."],
  ["m", "What does `ANY` mean in `assert_called_once_with(\"ann\", ANY)`?", ["Any number of calls","An argument may be missing","The type is not checked","The second argument must be there, but its value does not matter"], 3, "`unittest.mock.ANY` is equal to everything."],
  ["m", "Why does patching `time.time` not help with `def f(now=time.time)`?", ["The default value was evaluated when the function was defined","`time` is written in C","Defaults are private","patch works only with classes"], 0, "Pass the clock in the test, that is what the parameter is for."],
  ["m", "What does `patch.dict(os.environ, {\"DEBUG\": \"1\"})` do?", ["It replaces os.environ by a mock","It sets the entry for a while and restores the dict afterwards","It checks that DEBUG is set","It deletes all other variables"], 1, "With `clear=True` it would also remove the others for that time."],
  ["m", "What does a Mock store as the arguments of a call?", ["Deep copies","Their repr","References to the objects","Nothing, only the number of calls"], 2, "If the code changes the list afterwards, the mock shows the changed list."],
  ["m", "A test sets `repo.get.return_value = 5` and then checks `repo.get(1) == 5`. What does it test?", ["The repository","The database","The type of 5","Only the Mock"], 3, "No line of the program runs. Such a test can go."],
  ["o", `from unittest.mock import Mock

bank = Mock()
bank.charge.return_value = "ok"
print(bank.charge(90), bank.refund(90) == "ok", bank.charge.call_count)`, ["ok False 1","ok True 1","ok False 2","90 False 1"], 0, "refund exists too, but returns just another Mock."],
  ["o", `from unittest.mock import Mock

fetch = Mock(side_effect=[TimeoutError, "data"])
seen = []
for _ in range(2):
    try:
        seen.append(fetch())
    except TimeoutError:
        seen.append("timeout")
print(seen)`, ["['data', 'timeout']","['timeout', 'data']","['timeout', 'timeout']","[<class 'TimeoutError'>, 'data']"], 1, "Exceptions in the list are raised, other values are returned."],
  ["o", `from unittest.mock import create_autospec

class Mailer:
    def send(self, to, text): ...

mailer = create_autospec(Mailer, instance=True)
try:
    mailer.send("ann")
except TypeError as e:
    print(type(e).__name__, mailer.send.call_count)`, ["TypeError 1","AttributeError 0","TypeError 0","Nothing is printed"], 2, "The signature is checked before the call is noted."],
  ["o", `from unittest.mock import Mock

class Mailer:
    def send(self): ...

plain, strict = Mock(), Mock(spec=Mailer)
print(hasattr(plain, "sendd"), hasattr(strict, "sendd"), isinstance(strict, Mailer))`, ["True True True","False False True","True False False","True False True"], 3, "With a spec only the names of the class exist, and even isinstance fits."],
  ["o", `from unittest.mock import Mock

save = Mock()
cart = ["lamp"]
save(cart)
cart.clear()
print(save.call_args.args)`, ["([],)","(['lamp'],)","[]","None"], 0, "The mock holds a reference. The list was emptied after the call."],
  ["o", `import types
from unittest.mock import patch

mail = types.SimpleNamespace(send=lambda: "real")
shop = types.SimpleNamespace(send=mail.send)
with patch.object(mail, "send", lambda: "fake"):
    print(mail.send(), shop.send(), end=" ")
print(mail.send())`, ["fake fake real","fake real real","real fake real","fake real fake"], 1, "Two names for one function. Only one of them was turned, and afterwards it was restored."],
  ["o", `import os
from unittest.mock import patch

os.environ.pop("SHOP_MODE", None)
with patch.dict(os.environ, {"SHOP_MODE": "test"}):
    inside = os.environ.get("SHOP_MODE")
print(inside, os.environ.get("SHOP_MODE"))`, ["test test","None None","test None","None test"], 2, "After the block the environment is as before."],
  ["o", `import random

a, b = random.Random(42), random.Random(42)
random.seed(1)
x = [a.randint(1, 6) for _ in range(5)]
random.random()
y = [b.randint(1, 6) for _ in range(5)]
print(x == y)`, ["False","True","It is different each time","None"], 1, "Own generators do not care about the global one."],
  ["o", `from unittest.mock import Mock, ANY

send = Mock()
send("ann", "Order 7")
try:
    send.assert_called_once_with("bob", ANY)
    print("fine")
except AssertionError:
    print("wrong person")`, ["fine","Order 7","ann","wrong person"], 3, "ANY is equal to everything, but the first argument must still fit."],
  ["o", `from unittest.mock import MagicMock, Mock

m = MagicMock()
m.__len__.return_value = 3
try:
    len(Mock())
except TypeError:
    print(len(m), "Mock has no len")`, ["3 Mock has no len","0 Mock has no len","3","TypeError"], 0, "Only MagicMock is prepared for special methods."],
  ["o", `class FakeOrders:
    def __init__(self):
        self.rows = {}
    def add(self, id, item):
        self.rows[id] = item

def checkout(orders, items):
    for i, item in enumerate(items):
        orders.add(i, item)

orders = FakeOrders()
checkout(orders, ["lamp", "chair"])
print(list(orders.rows.values()))`, ["[0, 1]","[]","['lamp', 'chair']","{0: 'lamp', 1: 'chair'}"], 2, "The test looks at what is stored and not at the number of calls."],
  ["o", `from unittest.mock import Mock

m = Mock()
try:
    m.assert_called_onec()
    print("green")
except AttributeError:
    print("slip found")`, ["green","slip found","None","AssertionError"], 1, "Names that begin with assert are refused, since such slips were frequent. Other slips are still accepted."],
  ["t", "Explain “patch where it is looked up”.", "`from mail import send` in shop.py makes a new name in shop that points to the same function. `patch` changes where one name points, not the function itself. If I patch `mail.send`, the name in shop still points to the real one, and `checkout` looks for `send` in its own module. So the target is `shop.send`. If the code uses `import mail` and calls `mail.send()`, the attribute is looked up in mail at each call, and then `mail.send` is right. I look at the calling line and ask in which namespace its name is found."],
  ["t", "What are the differences between stub, fake, spy and mock?", "A stub gives fixed answers, so that the test reaches a certain path, such as a bank that always refuses. A fake is a working but simple implementation, for example a repository made of a dict. A spy notes calls so that the test can check them later. A mock in the strict sense has expectations and fails if they are not met. `unittest.mock.Mock` can play several of these roles. More important is what I check: with stubs and fakes the state or the result, with spies and mocks the interaction. I prefer the former."],
  ["t", "What is the danger of too many mocks?", "Tests then describe the implementation: which method is called in which order with what. They become red at a refactoring although the behaviour is the same, and stay green when the real partner has changed, since the mock still answers as told. Both make them worthless. In addition the preparation is longer than the test. I replace only the edges: network, payment, mail, time. Inside the program the real objects work together. For my own interfaces I use fakes with contract tests, and where a mock is needed, autospec."],
  ["t", "How does `autospec` protect you, and what does it not see?", "It builds the mock from the real class or function. Only existing attributes are allowed, and each call is checked against the signature, so a renamed method or a missing argument fails in the test. It does not see attributes that are created only in `__init__`, as it looks at the class. It knows nothing about values and behaviour: a wrong return value that I have set stays unnoticed. And it costs some time for large classes, as it walks through the attributes. So it checks the form and not the meaning; contract tests do the latter."],
  ["t", "How do you test code that depends on the current time?", "I make time an input. A pure function gets `now` as a value: `is_expired(token, now)`. An object that needs the time repeatedly gets a clock, a function that returns the time, with the real one as default. In tests I use a fake clock that I can move forward, and `sleep` is passed in as well and only moves this clock. Then I check the borders without waiting. If the code cannot be changed, a library such as time-machine moves the time. A real `sleep` in a test is slow, and it fails sometimes on a loaded machine."],
  ["t", "How do you test a function with retries?", "I pass in what is called, and also the `sleep`. The double has `side_effect=[TimeoutError, TimeoutError, \"ok\"]`, so I check that the result comes after three calls and that the pauses were 1 and 2 seconds, without waiting. The second test lets it fail always and checks that the last error comes through after the permitted number of attempts. The third raises an error that must not be repeated, such as a refused card, and checks that there was exactly one call. In that way success, giving up and not repeating are covered."],
  ["t", "What does “do not mock what you do not own” mean in practice?", "If I mock a foreign library, I write down how I think it behaves. If my idea is wrong, all tests are green and production fails. So I put a thin adapter in front that contains only what I need, in the language of my program: `charge` returns a receipt or raises CardRefused. The program is tested with a fake of this adapter. The adapter itself gets a few tests against the real thing, a sandbox or a recorded answer. If the library changes its interface, only this one class has to be changed."],
  ["t", "`patch` or dependency injection: how do you decide?", "If I can change the code, I pass the dependency in: as a parameter or in `__init__`. The signature then shows what is needed, the test needs no paths as text, and moving a module breaks nothing. A Protocol describes what is expected, so that the type checker looks at both sides. `patch` I use where that is not possible or not worth it: old code, environment variables, a function of the standard library in a small script. Many patches in new code are a sign to me that dependencies are hidden."],
  ["t", "How do you make sure that a fake behaves like the real thing?", "With contract tests. I write tests against the interface, such as “the same number twice is refused” and “an unknown number gives None”, and let them run through a parametrized fixture once with the fake and once with the real implementation. If the database is stricter than my dict, a test fails, and I make the fake stricter. The tests with the real one are slower, but there are only few of them. The hundreds of tests of the program then use the fake and may trust it. Without this a fake slowly drifts away."],
  ["t", "How do you recognise a test that tests nothing?", "I ask: would it become red if I broke the code? A test that sets a `return_value` and then checks exactly this value only tests the mock. The same holds if everything is replaced and only `assert_called` remains, or if there is no assert at all. I try it out: delete a line or turn a comparison and run the tests. Mutation testing does that systematically. A second sign is that the test has the same structure as the code, line for line. I either rewrite it with real objects and a result, or I delete it."],
  ["c", "A spy for functions", "Write `Spy(func)`. Calling the spy calls `func` with the same arguments and returns its result or lets its exception through. `spy.calls` is a list of tuples `(args, kwargs)` with deep copies of the arguments as they were **before** the call, so that later changes are not visible. `spy.called_with(*args, **kwargs)` says whether one call had exactly these arguments.", `class Spy:
    def __init__(self, func):
        self.func, self.calls = func, []
    def __call__(self, *args, **kwargs):
        result = self.func(*args, **kwargs)
        self.calls.append((args, kwargs))
        return result`, `def drain(cart, *, note=""):
    n = len(cart); cart.clear(); return n
spy = Spy(drain)
cart = ["lamp", "chair"]
assert spy(cart, note="x") == 2 and cart == []
assert spy.calls == [((["lamp", "chair"],), {"note": "x"})], spy.calls
assert spy.called_with(["lamp", "chair"], note="x") and not spy.called_with(["lamp", "chair"]) and not spy.called_with([], note="x")
def boom(x): raise KeyError(x)
s = Spy(boom)
try:
    s(1); assert False
except KeyError:
    pass
assert s.called_with(1)`, `import copy

class Spy:
    def __init__(self, func):
        self.func, self.calls = func, []

    def __call__(self, *args, **kwargs):
        self.calls.append(copy.deepcopy((args, kwargs)))
        return self.func(*args, **kwargs)

    def called_with(self, *args, **kwargs):
        return (args, kwargs) in self.calls`],
  ["c", "Swap for a while", "Write a context manager `swap(target, **changes)`. It sets the given attributes on `target` and restores the old state at the end, also after an exception. An attribute that did not exist is an AttributeError before anything has been changed. Attributes that `target` had only through its class must not remain on the instance afterwards.", `from contextlib import contextmanager

@contextmanager
def swap(target, **changes):
    for name, value in changes.items():
        setattr(target, name, value)
    yield target`, `class Shop:
    tax = 19
    def __init__(self): self.name = "main"
s = Shop()
with swap(s, tax=7, name="test") as t:
    assert t is s and (s.tax, s.name) == (7, "test")
assert (s.tax, s.name) == (19, "main") and vars(s) == {"name": "main"}, vars(s)
try:
    with swap(s, name="x"):
        raise ValueError
except ValueError:
    pass
assert s.name == "main"
try:
    with swap(s, name="y", nmae="z"):
        assert False
except AttributeError:
    pass
assert vars(s) == {"name": "main"}`, `from contextlib import contextmanager

@contextmanager
def swap(target, **changes):
    for name in changes:
        getattr(target, name)                 # AttributeError before anything has changed
    own = vars(target)
    old = {name: own[name] for name in changes if name in own}
    try:
        for name, value in changes.items():
            setattr(target, name, value)
        yield target
    finally:
        for name in changes:
            if name in old:
                setattr(target, name, old[name])
            elif name in vars(target):
                delattr(target, name)`],
  ["c", "A strict stand-in", "Write `strict_double(cls, **answers)`. It returns an object that has only the public methods of `cls`. Calling a method checks the arguments against its signature (TypeError), notes `(name, args, kwargs)` in the list `double.calls` and returns `answers[name]`, or None. If the answer is an exception, it is raised. Unknown names, also in `answers`, give an AttributeError.", `class strict_double:
    def __init__(self, cls, **answers):
        self.answers, self.calls = answers, []
    def __getattr__(self, name):
        return lambda *a, **k: self.answers.get(name)`, `class Bank:
    def charge(self, card, amount, *, note=""): ...
    def refund(self, receipt): ...
    def _secret(self): ...
b = strict_double(Bank, charge="r-1", refund=ValueError("too late"))
assert b.charge("4242", 90) == "r-1" and b.charge("1", amount=2, note="n") == "r-1"
assert b.calls == [("charge", ("4242", 90), {}), ("charge", ("1",), {"amount": 2, "note": "n"})], b.calls
def kind(f):
    try:
        f()
    except Exception as e:
        return type(e).__name__
assert kind(lambda: b.charge(90)) == "TypeError" and len(b.calls) == 2
assert kind(lambda: b.refund("r-1")) == "ValueError" and len(b.calls) == 3
assert kind(lambda: b.pay()) == "AttributeError" and kind(lambda: b._secret()) == "AttributeError"
assert kind(lambda: strict_double(Bank, chrage=1)) == "AttributeError"
assert strict_double(Bank).refund(1) is None`, `import inspect

class strict_double:
    def __init__(self, cls, **answers):
        self.calls = []
        methods = {n: f for n, f in inspect.getmembers(cls, inspect.isfunction) if not n.startswith("_")}
        for name in answers:
            if name not in methods:
                raise AttributeError(f"{cls.__name__} has no method {name}")
        for name, func in methods.items():
            setattr(self, name, self._method(name, inspect.signature(func), answers.get(name)))

    def _method(self, name, signature, answer):
        def call(*args, **kwargs):
            signature.bind(None, *args, **kwargs)          # None stands for self
            self.calls.append((name, args, kwargs))
            if isinstance(answer, BaseException):
                raise answer
            return answer
        return call`],
],
/* == end mocking-deep == */
/* == property-based-testing == */
'property-based-testing': [
  ["m", "What is a property in the sense of property-based testing?", ["A rule that holds for all permitted inputs","An attribute with `@property`","A list of examples with results","A setting of the test run"], 0, "The library looks for an input that breaks it."],
  ["m", "What does `@given(st.integers())` do?", ["It gives the test one fixed number","It calls the test many times with different integers","It checks the type of the argument","It creates one test per integer in the report"], 1, "By default a hundred times, reported as one test."],
  ["m", "What is a strategy?", ["A plan for the order of tests","A mock for random numbers","A description of how values look and are generated","A list of all possible values"], 2, "`st.lists(st.integers())` describes lists; values are drawn from it."],
  ["m", "A test fails with 40 numbers, and Hypothesis reports `[0, 0]`. What happened?", ["The report was cut off","The first two numbers were zero","The test was run with two numbers only","The input was shrunk to the simplest one that still fails"], 3, "And it already hints at the reason: duplicates."],
  ["m", "“The result of sort is ordered.” Why is this rule not enough?", ["A function that always returns [] fulfils it","It cannot be checked","It is wrong for duplicates","It needs a second sort"], 0, "You also need: the same elements, the same number of times."],
  ["m", "Which pattern fits for `save` and `load`?", ["Twice is like once","There and back","A changed input has a known effect","No crash"], 1, "`load(save(x)) == x`."],
  ["m", "You rewrite a slow, right function as a fast one. Which property helps?", ["The fast one is faster","Both have the same signature","Both give the same result for all inputs","The fast one does not raise"], 2, "Two ways, one result. The old version is the judge."],
  ["m", "What does the health check `filter_too_much` tell you?", ["The test is too slow","There are too many tests","The rule is wrong","Nearly all generated inputs are thrown away"], 3, "Build valid inputs with `.map` or `composite` instead."],
  ["m", "How do you keep an input that failed once as a lasting test?", ["With `@example(…)`","With `assume(…)`","With `max_examples=1`","With `@settings(deadline=None)`"], 0, "It is then tried at each run, on every machine."],
  ["m", "The end date must not lie before the start. How do you generate both best?", ["Two independent dates and `assume`","A composite strategy: draw start, then end from start on","Fixed dates","One date for both"], 1, "Dependent parts are drawn one after the other."],
  ["m", "What is compared in a stateful test?", ["Two runs with the same seed","The time of two versions","The real object and a simple model, after each of many random steps","The object before and after pickling"], 2, "In Hypothesis with `RuleBasedStateMachine`."],
  ["m", "Does Hypothesis choose all values with the same probability?", ["Yes, that is required","Yes, unless a seed is given","No, it takes only borders","No, it likes borders, empty and unusual values"], 3, "Errors sit there more often."],
  ["m", "Where are failing inputs stored?", ["In the folder `.hypothesis`, and they are tried first next time","In the test file","In `pyproject.toml`","Nowhere"], 0, "In CI the folder is usually missing, so note them as `@example`."],
  ["m", "A counterexample appears. What are the possible conclusions?", ["Always: the code is wrong","The code, the rule or the strategy is wrong","Always: the test is flaky","Hypothesis has an error"], 1, "Each of the three teaches you something about what is wanted."],
  ["m", "Why should you not calculate the expected value with the same formula as the code?", ["It is slow","Hypothesis forbids it","Both contain the same mistake, and the test is always green","The numbers get too large"], 2, "Take a relation, an inverse or an obviously right slow way."],
  ["m", "Which function is least suitable for property-based tests?", ["A parser","A price calculation","A compression","A controller that only calls three services"], 3, "It has hardly a rule of its own, and each call is slow."],
  ["m", "What does a function-scoped pytest fixture do together with `@given`?", ["It is built once for all inputs, so state can leak between them","It is built for each input","It raises a TypeError","It is ignored"], 0, "Hypothesis reports this as a health check. Build such things in the body."],
  ["m", "What does `st.integers().map(lambda n: 2 * n)` generate?", ["Integers and their doubles as pairs","Only the number 2","Even numbers","Positive numbers"], 2, "Built right, so nothing is thrown away."],
  ["m", "“Adding a product never lowers the total.” What kind of property is this?", ["There and back","A known relation between two results","An example","Twice is like once"], 1, "You need not know the total itself."],
  ["m", "How do you have more inputs tried in a nightly job?", ["More copies of the test","`pytest -n 100`","A longer strategy","A profile with a higher `max_examples`"], 3, "`settings.register_profile(\"nightly\", max_examples=5000)`."],
  ["o", `def split(total, people):
    return [round(total / people)] * people

print(sum(split(90, 3)) == 90, sum(split(100, 3)) == 100, sum(split(1, 2)) == 1)`, ["True True False","True False False","True False True","False False False"], 1, "The examples of the author were right. The others were not tried."],
  ["o", `name = "Straße"
print(name.upper().lower() == name.lower(), name.casefold() == name.upper().casefold())`, ["True True","True False","False True","False False"], 2, "upper makes SS from ß. casefold is made for comparing."],
  ["o", `import json
data = {1: "a", "t": (1, 2)}
back = json.loads(json.dumps(data))
print(back == data, back)`, ["True {1: 'a', 't': (1, 2)}","False {1: 'a', 't': [1, 2]}","True {'1': 'a', 't': [1, 2]}","False {'1': 'a', 't': [1, 2]}"], 3, "“There and back” finds it: keys become str, tuples become lists."],
  ["o", `from collections import Counter

def lazy_sort(xs):
    return sorted(set(xs))

xs = [3, 1, 3]
r = lazy_sort(xs)
print(all(a <= b for a, b in zip(r, r[1:])), Counter(r) == Counter(xs))`, ["True False","True True","False False","False True"], 0, "Ordered, but one 3 is missing. Only the second rule notices it."],
  ["o", `def fails(xs):
    return len(xs) != len(set(xs))

xs = [7, 3, 9, 3, 5]
i = 0
while i < len(xs):
    shorter = xs[:i] + xs[i + 1:]
    if fails(shorter):
        xs = shorter
    else:
        i += 1
print(xs)`, ["[]","[3, 3]","[3]","[7, 3, 3]"], 1, "Everything that is not needed for the failure is left out."],
  ["o", `def fails(n):
    return n >= 100

n = 8000
while True:
    smaller = next((c for c in (0, n // 2, n - 1) if fails(c)), None)
    if smaller is None or smaller == n:
        break
    n = smaller
print(n)`, ["0","125","100","8000"], 2, "First in halves, then in steps of one. The border itself remains."],
  ["o", `def clean(text):
    return text.replace("  ", " ")

once = clean("a    b")
print(clean(once) == once, len(once))`, ["True 3","True 4","False 3","False 4"], 3, "Four spaces become two, and a second call would make one. The rule “twice is like once” finds it."],
  ["o", `def total(xs):
    result = 0
    for x in xs:
        result += x
    return result

print(total([0.1, 0.2, 0.3]) == total([0.3, 0.2, 0.1]), total([1, 2, 3]) == total([3, 2, 1]))`, ["True True","False True","False False","True False"], 1, "“The order does not matter” is right for int but not for float. (`sum` itself corrects this since Python 3.12.)"],
  ["o", `import random

def integers(low, high):
    return lambda rng: rng.randint(low, high)

def mapped(strategy, f):
    return lambda rng: f(strategy(rng))

even = mapped(integers(0, 50), lambda n: 2 * n)
rng = random.Random(3)
values = [even(rng) for _ in range(200)]
print(all(v % 2 == 0 for v in values), max(values) <= 100, len(values))`, ["True True 200","True False 200","False True 200","True True 100"], 0, "With map every drawn value is usable."],
  ["o", `def discount(total):
    return total - 10 if total >= 100 else total

pairs = [(t, t + 1) for t in range(200) if discount(t + 1) < discount(t)]
print(pairs)`, ["[]","[(100, 101)]","[(99, 100)]","[(109, 110)]"], 2, "“Who buys more never pays less” is broken: at 100 the price falls from 99 to 90."],
  ["o", `def encode(s):
    out, i = "", 0
    while i < len(s):
        j = i
        while j < len(s) and s[j] == s[i]:
            j += 1
        out += s[i] + str(j - i)
        i = j
    return out

print(encode("aab"), encode("a11") == encode("a1" + "1"), encode(""))`, ["a2b1 False","a2b1 True 0","2a1b True","a2b1 True "], 3, "The last part is the empty text. Whether decoding works for digits is what “there and back” would ask next."],
  ["o", `model, real = [], set()
for step, x in [("add", 1), ("add", 1), ("remove", 1)]:
    if step == "add":
        model.append(x); real.add(x)
    else:
        model.remove(x); real.discard(x)
print(len(model), len(real))`, ["0 0","1 0","1 1","2 1"], 1, "Three steps show it: a set forgets how often something was added."],
  ["t", "What is property-based testing, and how does it differ from examples?", "With an example I choose an input and write down the result. With a property I describe the permitted inputs and a rule that holds for all of them, for instance that the parts of a bill add up to the total. The library generates hundreds of inputs, prefers unusual ones, and simplifies a failing one. So it finds cases that I did not think of, while examples only confirm what I had in mind. In return a rule says less about the exact value. I use both: a few examples for the reader and a property for the width."],
  ["t", "How do you find properties for a function?", "I go through patterns. Is there an inverse? Then encoding and decoding must give the original. Does something stay the same, such as the sum or the number of elements? Is doing it twice the same as once, as with cleaning? Is there a slow but obvious version, or the old implementation? Do I know how the result changes when the input changes, for example more goods never cost less? If nothing fits, at least that only documented errors are raised. Then I ask which lazy function would pass, and add a rule against it."],
  ["t", "What is shrinking, and why is it so valuable?", "The first failing input is large and full of accidental detail. Shrinking leaves out parts and makes values smaller, runs the test after each step, and keeps the step if the test still fails. What remains is needed for the failure. Instead of a list of forty numbers I see `[0, 0]` and know at once that it is about duplicates. Hypothesis shrinks the choices from which a value was generated, so it works for composed and own strategies, and the result always obeys the rules of the strategy."],
  ["t", "Are property-based tests flaky? How do you deal with it in CI?", "The inputs change from run to run, so a test may turn red without a change in the code. But then it shows an error that had been there before. Failing inputs are stored and tried first next time, so red stays red locally. In CI the storage is usually missing; I copy the printed input into `@example`, and from then on it is always tried. Who wants stable CI runs uses a profile with `derandomize=True` and searches in a nightly job with many more examples. I set the deadline generously because of slow machines."],
  ["t", "How do you test a class with a state, such as a cache?", "I compare it with a model. The model does the same in a slow and obvious way, for a cache a list of pairs. Random sequences of steps, put and get with few different keys, are applied to both, and after each step the answers must agree. With Hypothesis I write a RuleBasedStateMachine: rules are the steps, invariants are checked after each one. If they differ, the sequence is shortened, and I get about five steps that show the error. Few keys are important, or else the interesting repetitions hardly occur."],
  ["t", "When would you not use property-based testing?", "When there is no rule beyond the concrete values, for example with a table of prices that the business has set. When the code mainly connects others: a controller has little logic of its own, there integration tests are better. When each call is slow, since a hundred calls against a database take too long; then I take out the pure part and test this. And when the only rule I find repeats the code. For a team that has never done it I begin with one clear case, such as a parser or a codec."],
  ["t", "What is a property that is too weak? Give an example and the remedy.", "A rule that a wrong function fulfils as well. “The result of sort is ordered” is also true of a function that returns an empty list or removes duplicates. Together with “the same elements the same number of times” it is complete. For splitting a bill the sum is right with `[100, 0, 0]` too, so I add that the parts differ by at most one cent. I look for the laziest wrong function that passes. Mutation testing does the same by machine: a surviving mutant shows that a rule is missing."],
  ["t", "Filter or build: how do you generate valid inputs?", "I build them if I can. A sorted list comes from `.map(sorted)`, an even number from doubling, a period by drawing the start and then an end from the start on in a composite strategy. A filter or `assume` throws unsuitable values away; that is fine if it rarely happens, such as two equal numbers. If most are thrown away, Hypothesis stops with a health check, and before that it is slow. And I take care not to make the strategy too tame: empty texts and duplicates belong in if they can really occur."],
  ["t", "A counterexample turns up in production-like code: a name with “ß”. How do you proceed?", "I first understand the small input: `\"ß\".upper()` gives `\"SS\"`, so the way through upper and lower changes the text. Then I decide which of the three is wrong. If such names may occur, the code is wrong, and `casefold` is the right comparison. If the rule demanded something nobody needs, I change it. If such an input can never arrive, I narrow the strategy and make sure that the border really refuses it. In any case I keep the input as `@example`, so that the decision stays visible."],
  ["t", "How do examples and properties work together in one test file?", "At the top stand two or three examples with exact values. They explain the function to the reader and fix what the business has decided, for instance free shipping from 50 euros. Below them stands the property for the width, with known failures as `@example`. If the property fails, I look at the small input and often write a new example with a telling name. In that way the examples remain readable, and the search takes over what I cannot think of. For an error in production I first write the example, then I ask which rule would have found it."],
  ["c", "Shrink a list", "Write `shrink(xs, fails)`. `xs` is a list of whole numbers ≥ 0 for which `fails(xs)` is true. Return the simplest list that still fails: first leave out elements as long as possible, then make each number smaller (try 0, half, minus one). Repeat both until nothing changes any more. `xs` itself must not be changed.", `def shrink(xs, fails):
    for i in range(len(xs)):
        if fails(xs[:i] + xs[i + 1:]):
            return xs[:i] + xs[i + 1:]
    return xs`, `dup = lambda xs: len(xs) != len(set(xs))
xs = [7, 3, 9, 3, 5]
assert shrink(xs, dup) == [3, 3] or shrink(xs, dup) == [0, 0], shrink(xs, dup)
assert xs == [7, 3, 9, 3, 5]
assert shrink([500, 3, 80], lambda xs: any(x >= 42 for x in xs)) == [42]
assert shrink([4, 5, 6, 7], lambda xs: len(xs) >= 2) == [0, 0]
assert shrink([9], lambda xs: True) == []
assert shrink([60, 70], lambda xs: sum(xs) >= 100 and len(xs) >= 2)[0] + shrink([60, 70], lambda xs: sum(xs) >= 100 and len(xs) >= 2)[1] == 100`, `def shrink(xs, fails):
    def simpler(xs):
        for i in range(len(xs)):
            yield xs[:i] + xs[i + 1:]
        for i, x in enumerate(xs):
            for smaller in (0, x // 2, x - 1):
                if 0 <= smaller < x:
                    yield xs[:i] + [smaller] + xs[i + 1:]

    while True:
        better = next((s for s in simpler(xs) if fails(s)), None)
        if better is None:
            return list(xs)
        xs = better`],
  ["c", "Search for a counterexample", "Write `find(rule, make, tries=200, seed=0)`. `make(rng)` makes one input from a `random.Random`. Call `rule(value)` for each; a rule is broken if it raises an AssertionError or returns False (None counts as fulfilled). Return the first broken input, or None if there is none. Other exceptions go through to the caller. The same seed must give the same inputs, and the global random generator must not be touched.", `import random

def find(rule, make, tries=200, seed=0):
    random.seed(seed)
    for _ in range(tries):
        value = make(random)
        if not rule(value):
            return value`, `import random
digit = lambda rng: rng.randint(0, 9)
def small(n): assert n < 9
assert find(small, digit) == 9
assert find(lambda n: n < 9, digit) == 9 and find(lambda n: None, digit) is None
seen = []
state = random.getstate()
find(lambda n: seen.append(n), digit, tries=5, seed=4)
first = list(seen); seen.clear()
find(lambda n: seen.append(n), digit, tries=5, seed=4)
assert first == seen and len(seen) == 5
assert random.getstate() == state, "global generator was used"
try:
    find(lambda n: 1 // 0, digit)
    assert False
except ZeroDivisionError:
    pass`, `import random

def find(rule, make, tries=200, seed=0):
    rng = random.Random(seed)
    for _ in range(tries):
        value = make(rng)
        try:
            if rule(value) is False:
                return value
        except AssertionError:
            return value
    return None`],
  ["c", "Split a bill and prove it", "Write `split(total, people)`: whole cents, the parts add up to `total`, differ by at most 1, and the larger ones stand first. `people < 1` is a ValueError. Negative totals (refunds) must obey the same rules. Then write `broken(split_function)`, which tries all totals from -20 to 20 with 1 to 6 people and returns a sorted list of the names of the broken rules: \"sum\", \"fair\", \"order\", \"count\" (number of parts).", `def split(total, people):
    return [round(total / people)] * people

def broken(split_function):
    return []`, `assert split(100, 3) == [34, 33, 33] and split(1, 2) == [1, 0] and split(0, 2) == [0, 0]
assert split(-1, 2) == [0, -1], split(-1, 2)
try:
    split(5, 0); assert False
except ValueError:
    pass
assert broken(split) == []
assert broken(lambda t, p: [round(t / p)] * p) == ["sum"]
assert broken(lambda t, p: [t] + [0] * (p - 1)) == ["fair", "order"]
assert broken(lambda t, p: [t]) == ["count"]
assert broken(lambda t, p: split(t, p)[::-1]) == ["order"]`, `def split(total, people):
    if people < 1:
        raise ValueError("at least one person")
    part, rest = divmod(total, people)
    return [part + 1] * rest + [part] * (people - rest)

def broken(split_function):
    found = set()
    for total in range(-20, 21):
        for people in range(1, 7):
            parts = split_function(total, people)
            if sum(parts) != total:
                found.add("sum")
            if max(parts) - min(parts) > 1:
                found.add("fair")
            if parts != sorted(parts, reverse=True):
                found.add("order")
            if len(parts) != people:
                found.add("count")
    return sorted(found)`],
],
/* == end property-based-testing == */
/* == integration-testing == */
'integration-testing': [
  ["m", "What do integration tests find that unit tests with fakes cannot?", ["Errors between the parts, such as a wrong column name","Errors in a formula","Slow algorithms","Unused imports"], 0, "A dict as a repository has no columns."],
  ["m", "Production uses PostgreSQL. Which database do the integration tests use best?", ["SQLite in memory","PostgreSQL in the same major version","Whatever is installed","A dict"], 1, "Types, locks, `LIKE` and JSON behave differently elsewhere."],
  ["m", "What does testcontainers do?", ["It tests Docker images for errors","It packs the tests into an image","It starts containers from the test and removes them afterwards","It replaces Docker"], 2, "For example a real database with a free port."],
  ["m", "A container has started, but the first query fails now and then. What is the right repair?", ["`time.sleep(10)`","Ignore the first test","Start two containers","Wait for a condition: the database answers"], 3, "A fixed time is too long on good days and too short on bad ones."],
  ["m", "Which scope suits the fixture that starts the database container?", ["session","function","class","autouse"], 0, "Starting takes seconds, and no test changes the server itself."],
  ["m", "Why build the test database with migrations and not with `create_all`?", ["It is faster","A forgotten migration is noticed","`create_all` does not work with PostgreSQL","Migrations create test data"], 1, "`create_all` compares the models only with themselves."],
  ["m", "The code under test commits by itself. How do you still isolate the tests cheaply?", ["Restart the container after each test","Forbid commits","Let the commit be the release of a savepoint in an outer transaction","Run the tests in a fixed order"], 2, "At the end the outer transaction is rolled back."],
  ["m", "When is emptying the tables better than a rollback?", ["Always","When the tests are few","When SQLite is used","When the code uses several connections of its own"], 3, "What is not committed cannot be seen by another connection."],
  ["m", "Why should a test not check `order.id == 1`?", ["Sequences are not rolled back, so the next id may be any","Ids are text","pytest changes the ids","Ids are secret"], 0, "Compare with the id that was returned."],
  ["m", "What does `TestClient(app)` do?", ["It starts a server on port 8000","It calls the app directly, without a network, through all layers","It creates mocks for all routes","It opens a browser"], 1, "WSGI and ASGI apps are callable objects."],
  ["m", "How do you make a FastAPI route use the test session in the test?", ["By changing the import","With `monkeypatch.setenv`","With `app.dependency_overrides[get_db]`","With a global variable"], 2, "Remember to clear it afterwards."],
  ["m", "What is the advantage of `httpx.MockTransport` over mocking your function `get_rate`?", ["It is shorter","It uses the real service","It needs no response","Address, parameters, status handling and reading of the JSON run for real"], 3, "The cut is directly above the network."],
  ["m", "What does respx do with a request that no route was announced for?", ["It fails the test","It sends it to the network","It returns 200 with an empty body","It waits for a timeout"], 0, "So no test talks to the network by accident."],
  ["m", "Your mock returns `{\"rate\": 1.08}`, the real service now something else. How do you notice it?", ["Through more unit tests","Through a regular test against the sandbox, or a contract","Through autospec","Through coverage"], 1, "The invented answer only confirms your idea."],
  ["m", "What must you do with recorded HTTP answers before the commit?", ["Compress them","Convert them to YAML","Remove tokens and personal data","Sign them"], 2, "They contain real requests with real headers."],
  ["m", "Who writes the contract in consumer-driven contract testing?", ["The provider alone","The architect","A tool, from the source","The consumer: what it needs from the answer"], 3, "The provider plays it against its real service."],
  ["m", "The warehouse adds a field to its answer. What happens to the contract of the shop?", ["Nothing, it contains only what the shop uses","It breaks","It is extended by itself","The shop must release first"], 0, "Renaming or removing a used field would break it."],
  ["m", "“The discount is calculated wrongly for 50 euros.” What is the smallest test that notices it?", ["End to end","A unit test","A contract test","An integration test"], 1, "Logic without a joint."],
  ["m", "Which test run belongs to every commit, and which to the night?", ["Commit: live tests; night: unit","All at each commit","Commit: unit and integration; night: tests against foreign sandboxes","All only at night"], 2, "Foreign services must not block your commits."],
  ["m", "What is a good sign that your test fixtures are well built?", ["They are long","A new integration test needs about five lines","Each test has its own container","There are more fixtures than tests"], 1, "If tests are cheap, they get written."],
  ["o", `import sqlite3
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE t (n INTEGER)")
db.execute("INSERT INTO t VALUES ('abc')")
print(db.execute("SELECT n, typeof(n) FROM t").fetchone())`, ["(0, 'integer')","(None, 'null')","('abc', 'text')","sqlite3.IntegrityError: datatype mismatch"], 2, "PostgreSQL would refuse it. A reason not to use SQLite as a stand-in."],
  ["o", `import sqlite3
db = sqlite3.connect(":memory:")
print(db.execute("SELECT 'Ann' LIKE 'ann', 'Ann' = 'ann'").fetchone())`, ["(0, 0)","(1, 0)","(1, 1)","(0, 1)"], 1, "In SQLite LIKE ignores the case of ASCII letters. In PostgreSQL the first would be false too."],
  ["o", `import sqlite3
db = sqlite3.connect(":memory:", isolation_level=None)
db.execute("CREATE TABLE t (n INT)")
db.execute("BEGIN")
db.execute("SAVEPOINT s")
db.execute("INSERT INTO t VALUES (1)")
db.execute("RELEASE s")
a = db.execute("SELECT count(*) FROM t").fetchone()[0]
db.execute("ROLLBACK")
print(a, db.execute("SELECT count(*) FROM t").fetchone()[0])`, ["1 0","1 1","0 0","0 1"], 0, "RELEASE looks like a commit to the code, but the outer transaction still decides."],
  ["o", `import sqlite3
db = sqlite3.connect(":memory:", isolation_level=None)
db.execute("CREATE TABLE t (n INT)")
db.execute("BEGIN")
db.execute("INSERT INTO t VALUES (1)")
db.execute("COMMIT")
try:
    db.execute("ROLLBACK")
except sqlite3.OperationalError:
    print("too late,", db.execute("SELECT count(*) FROM t").fetchone()[0], "row")`, ["too late, 0 row","1 row","Nothing is printed","too late, 1 row"], 3, "If the code really commits, the rollback of the test has nothing left to do."],
  ["o", `def app(environ, start_response):
    if environ["PATH_INFO"] == "/orders" and environ["REQUEST_METHOD"] == "GET":
        start_response("200 OK", [])
        return [b"[]"]
    start_response("404 Not Found", [])
    return [b""]

def get(path):
    seen = []
    body = b"".join(app({"PATH_INFO": path, "REQUEST_METHOD": "GET"}, lambda status, headers: seen.append(status)))
    return seen[0][:3], body

print(get("/orders"), get("/nope")[0])`, ["('200 OK', b'[]') 404 Not Found","('200', b'[]') 404","('200', '[]') 404","('200', b'[]') 200"], 1, "No server and no port: a WSGI app is a function that a test can call."],
  ["o", `answers = [TimeoutError, 503, 200]

def send():
    a = answers.pop(0)
    if isinstance(a, type):
        raise a
    return a

def fetch(tries):
    for n in range(1, tries + 1):
        try:
            status = send()
        except TimeoutError:
            continue
        if status == 200:
            return f"ok after {n}"
    return "gave up"

print(fetch(2), "/", fetch(2))`, ["ok after 3 / gave up","gave up / gave up","gave up / ok after 1","ok after 2 / ok after 1"], 2, "The first call uses up timeout and 503. The second gets the 200."],
  ["o", `import json

def read_rate(body):
    try:
        return float(json.loads(body)["rate"])
    except (ValueError, KeyError) as e:
        return type(e).__name__

print(read_rate('{"rate": "1.08"}'), read_rate("<html>"), read_rate('{"rates": {}}'))`, ["1.08 JSONDecodeError KeyError","1.08 ValueError KeyError","1.08 JSONDecodeError JSONDecodeError","ValueError JSONDecodeError KeyError"], 0, "JSONDecodeError is a subclass of ValueError, therefore it is caught, but the name is its own."],
  ["o", `contract = {"amount": int, "unit": str}

def fits(answer):
    return all(isinstance(answer.get(k), t) for k, t in contract.items())

print(fits({"amount": 3, "unit": "pcs", "shelf": "A7"}), fits({"quantity": 3, "unit": "pcs"}), fits({"amount": "3", "unit": "pcs"}))`, ["True True False","False False False","True False True","True False False"], 3, "More fields are fine. A renamed field or another type breaks the agreement."],
  ["o", `import sqlite3
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE customer (id INTEGER PRIMARY KEY)")
db.execute("CREATE TABLE orders (customer INT REFERENCES customer(id))")
db.execute("INSERT INTO orders VALUES (99)")
print(db.execute("SELECT count(*) FROM orders").fetchone()[0], db.execute("PRAGMA foreign_keys").fetchone()[0])`, ["0 1","1 0","1 1","sqlite3.IntegrityError: FOREIGN KEY constraint failed"], 1, "Foreign keys are not checked by default here. PostgreSQL would have refused the row."],
  ["o", `overrides = {}

def get_db():
    return "production"

def resolve(dependency):
    return overrides.get(dependency, dependency)()

a = resolve(get_db)
overrides[get_db] = lambda: "test"
b = resolve(get_db)
overrides.clear()
print(a, b, resolve(get_db))`, ["production production production","test test production","production test production","production test test"], 2, "That is the idea of `dependency_overrides`: the function itself is the key."],
  ["o", `ready_after = 3
calls = 0

def answers():
    global calls
    calls += 1
    return calls >= ready_after

def wait_until(check, tries):
    for n in range(1, tries + 1):
        if check():
            return n
    raise TimeoutError

print(wait_until(answers, 10))`, ["3","10","2","TimeoutError"], 0, "It stops as soon as the condition holds. A fixed sleep would always wait for the worst case."],
  ["o", `import sqlite3
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE orders (customer TEXT)")           # as the migration says
model = {"table": "orders", "columns": ["customer_id"]}     # as the code says
try:
    db.execute(f"SELECT {', '.join(model['columns'])} FROM {model['table']}")
except sqlite3.OperationalError as e:
    print(e)`, ["no such table: orders","customer","no such column: customer_id","Nothing is printed"], 2, "Exactly the error of the first step. Only a real database can report it."],
  ["t", "Why not use SQLite in the tests if production uses PostgreSQL?", "Because the tests then check another program. SQLite accepts text in integer columns, does not check foreign keys by default, and compares differently with LIKE. It has no jsonb, no FOR UPDATE and other locks. So errors remain hidden that appear only in production, and good features of PostgreSQL cannot be used since the tests would fail. A container starts the right database in a few seconds, once per run. SQLite is right if production uses it. For logic without SQL I take a fake, that is faster still."],
  ["t", "How do you keep integration tests independent when the code commits by itself?", "I open a transaction on a connection before the test and give the code a session on it that works with savepoints. In SQLAlchemy this is `join_transaction_mode=\"create_savepoint\"`. The commit of the code only releases the savepoint, so it sees its own data, and at the end I roll back the outer transaction. If the code uses several connections or background workers, this does not work, since they do not see uncommitted data. Then I empty the tables after each test. With xdist each worker gets its own database."],
  ["t", "How do you test code that calls a foreign HTTP service?", "In three layers. For each commit I cut directly above the network, with httpx.MockTransport or respx. My code builds real requests and reads real responses, and I test above all the bad cases: timeout, 503, invalid JSON, a missing field, and what the retry does. The answers come from a recording, without secrets. Second, a few tests go to the sandbox every night, so that I notice when the service changes; they do not block commits. Third, if it is a service of our own company, a contract that runs in the provider’s pipeline."],
  ["t", "What is consumer-driven contract testing, and which problem does it solve?", "Two services are developed separately, and common end-to-end tests are slow and fragile. The consumer describes which requests it sends and which parts of the answers it needs. This contract serves as a stand-in in its own tests. The provider plays the same contract against its real service in its pipeline. If a used field is renamed there, the build turns red before the release, and one knows which consumer is affected. Additional fields disturb nobody. It checks form and agreement, not the business logic, and the teams must want it."],
  ["t", "Test pyramid: do you follow it?", "As a starting point. Small tests are fast and show the place of an error, large ones are slow and fail for many reasons, so there should be fewer of them. But the shape depends on the program. A calculation with many rules needs many unit tests. A service that mainly moves data between HTTP and a table has its risks in the joints, and there integration tests are worth most, while unit tests with many mocks only repeat the code. For each risk I ask what the smallest test is that would notice it. From this the shape follows by itself."],
  ["t", "How do you make sure that a forgotten migration is noticed before the release?", "The test database is not created from the models but with the real migrations, `alembic upgrade head` in a session fixture. If a column is missing there, the first integration test that uses it fails. In addition `alembic check` runs in CI and reports differences between models and migrations. A further test can go down one step and up again, if the team wants to use downgrades. For large tables the duration and the locks of the migration also matter; that is tested with a copy of realistic size and not with an empty database."],
  ["t", "A container-based test suite is slow. What do you look at?", "First whether the container really starts only once per run and not per module. Then the migrations: if there are many, I build a template database and copy it. For cleaning, a rollback is cheaper than emptying tables. I measure with `--durations=20`, and often a few tests take most of the time, with sleeps or large test data. Then parallel runs with xdist, each worker with its own database. Finally I ask whether each of these tests must be an integration test, or whether part of the logic can be tested without a database."],
  ["t", "What do you check in a test of an HTTP route?", "What the caller sees and what remains. So the status, the body in its important fields and headers such as Location, and then the state: is the order in the table, exactly once? I do not check which inner functions were called. For each route the refusals belong to it: invalid data 422, not signed in 401, no permission 403, not found 404, and that nothing was stored in these cases. The foreign data of another customer deserves a test of its own, since a forgotten check of ownership is one of the most frequent security holes."],
  ["t", "Why is `sleep` in integration tests a problem, and what do you do instead?", "A fixed time is wrong in both directions: on a fast machine it wastes time, on a loaded one it is not enough, and the test fails now and then. I wait for a condition with an upper limit: the port answers, the query succeeds, the message has arrived. That ends as soon as possible and reports clearly what was missing if the limit is reached. For containers the ready classes know the condition. For my own background work I prefer to call the worker directly in the test, so there is nothing to wait for."],
  ["t", "What belongs into recorded HTTP answers, and what does not?", "Method, address, status and body belong in, so that the test can play them back. Secrets do not: tokens in headers, cookies, keys in the address, names and mail addresses of real customers. vcrpy can filter headers and parameters, and still I look at the file before the commit. I keep recordings small, and delete what the test does not need. They carry a date, since they grow old, and a job renews them regularly. If a recording changes in this process, that is a message about the service and not a nuisance."],
  ["c", "Play back the answers", "Write a class `Replay(routes)` that stands in for the network. `routes` maps `(method, url)` to a list of answers: each is a tuple (status, body) or an exception instance. `replay.send(method, url)` returns or raises the next answer; the last one is repeated for ever. An unknown request raises a LookupError. `replay.unused()` returns the sorted keys that were never asked for.", `class Replay:
    def __init__(self, routes):
        self.routes = routes
    def send(self, method, url):
        return self.routes[(method, url)][0]
    def unused(self):
        return []`, `routes = {("GET", "/a"): [TimeoutError("slow"), (200, "ok")], ("POST", "/b"): [(201, "")], ("DELETE", "/c"): [(204, "")]}
r = Replay(routes)
try:
    r.send("GET", "/a"); assert False
except TimeoutError:
    pass
assert [r.send("GET", "/a") for _ in range(3)] == [(200, "ok")] * 3
assert r.send("POST", "/b") == (201, "") and r.unused() == [("DELETE", "/c")]
try:
    r.send("PUT", "/a"); assert False
except LookupError:
    pass
assert len(routes[("GET", "/a")]) == 2, "the routes were changed"
assert Replay(routes).unused() == [("DELETE", "/c"), ("GET", "/a"), ("POST", "/b")]`, `class Replay:
    def __init__(self, routes):
        self.routes = routes
        self.asked = dict.fromkeys(routes, 0)

    def send(self, method, url):
        key = (method, url)
        if key not in self.routes:
            raise LookupError(f"unexpected request {method} {url}")
        answers = self.routes[key]
        answer = answers[min(self.asked[key], len(answers) - 1)]
        self.asked[key] += 1
        if isinstance(answer, BaseException):
            raise answer
        return answer

    def unused(self):
        return sorted(key for key, n in self.asked.items() if n == 0)`],
  ["c", "Check a contract", "Write `problems(contract, answer)`. A contract is a dict from names to a type, a nested contract (dict), or a list with exactly one such description for all elements. Return a sorted list of texts: `missing: a.b` or `wrong type: a.b`. Elements of lists are named `a[0]`. Additional fields are allowed, and a bool is not accepted for int.", `def problems(contract, answer):
    return [f"missing: {k}" for k in contract if k not in answer]`, `C = {"amount": int, "place": {"shelf": str}, "tags": [str], "moves": [{"n": int}]}
good = {"amount": 3, "place": {"shelf": "A"}, "tags": [], "moves": [{"n": 1, "x": 0}], "new": 1}
assert problems(C, good) == []
assert problems(C, {**good, "amount": "3"}) == ["wrong type: amount"]
assert problems(C, {**good, "amount": True}) == ["wrong type: amount"]
assert problems(C, {**good, "place": {}}) == ["missing: place.shelf"]
assert problems(C, {**good, "tags": ["a", 1], "moves": [{"n": 1}, {}]}) == ["missing: moves[1].n", "wrong type: tags[1]"]
assert problems(C, {**good, "place": None, "tags": "a"}) == ["wrong type: place", "wrong type: tags"]
assert len(problems(C, {})) == 4`, `def problems(contract, answer):
    found = []

    def check(want, got, path):
        if isinstance(want, dict):
            if not isinstance(got, dict):
                found.append(f"wrong type: {path}")
                return
            for key, inner in want.items():
                name = f"{path}.{key}" if path else key
                if key not in got:
                    found.append(f"missing: {name}")
                else:
                    check(inner, got[key], name)
        elif isinstance(want, list):
            if not isinstance(got, list):
                found.append(f"wrong type: {path}")
                return
            for i, item in enumerate(got):
                check(want[0], item, f"{path}[{i}]")
        elif not isinstance(got, want) or (want is int and isinstance(got, bool)):
            found.append(f"wrong type: {path}")

    check(contract, answer, "")
    return sorted(found)`],
  ["c", "Wait for readiness", "Write `wait_until(check, *, now, sleep, limit=30, pause=0.1)`. Call `check()` again and again until it returns something true, and return that. An exception in `check` counts as “not yet”. Between two attempts call `sleep(pause)`, and double the pause up to at most 1 second. After `limit` seconds (measured with `now()`) raise a TimeoutError whose text contains the last exception, if there was one. There is at least one attempt.", `import time

def wait_until(check, *, now, sleep, limit=30, pause=0.1):
    time.sleep(5)
    return check()`, `class Clock:
    def __init__(self): self.t, self.naps = 0.0, []
    def now(self): return self.t
    def sleep(self, s): self.t += s; self.naps.append(round(s, 3))
c = Clock()
answers = [ConnectionError("refused"), None, "ready"]
def check():
    a = answers.pop(0)
    if isinstance(a, Exception): raise a
    return a
assert wait_until(check, now=c.now, sleep=c.sleep) == "ready" and c.naps == [0.1, 0.2], c.naps
c = Clock()
def never(): raise ConnectionError("port closed")
try:
    wait_until(never, now=c.now, sleep=c.sleep, limit=5); assert False
except TimeoutError as e:
    assert "port closed" in str(e)
assert c.naps[:5] == [0.1, 0.2, 0.4, 0.8, 1] and max(c.naps) == 1 and 4 <= c.t <= 6.5
c = Clock()
assert wait_until(lambda: 7, now=c.now, sleep=c.sleep, limit=0) == 7 and c.naps == []`, `def wait_until(check, *, now, sleep, limit=30, pause=0.1):
    end, last = now() + limit, None
    while True:
        try:
            if result := check():
                return result
        except Exception as error:
            last = error
        if now() >= end:
            raise TimeoutError(f"not ready after {limit} s, last error: {last!r}")
        sleep(pause)
        pause = min(pause * 2, 1)`],
],
/* == end integration-testing == */
/* == coverage-mutation == */
'coverage-mutation': [
  ["m", "What does line coverage measure?", ["Which executable lines ran during the tests","Which lines were checked by an assertion","How many errors the tests found","How many tests there are per line"], 0, "It says nothing about whether anybody looked at the result."],
  ["m", "What can you conclude with certainty from an uncovered line?", ["It contains an error","No test has ever run it","It is dead code","It is unimportant"], 1, "That is the reliable direction of the number."],
  ["m", "`if vip: price *= 0.9` without an else. Which measure notices that only VIPs were tested?", ["Line coverage","Number of tests","Branch coverage","Running time"], 2, "The jump past the block is missing, although all lines ran."],
  ["m", "Which test raises coverage and notices nearly nothing?", ["One with `pytest.raises`","One with a border value","One with a parametrized table","One without an assertion"], 3, "It fails only if the code crashes."],
  ["m", "What is a mutant?", ["The code with one small deliberate mistake","A test that sometimes fails","A copy of a test","A branch that is not covered"], 0, "The tests are run against it. At least one should turn red."],
  ["m", "A mutant “survives”. What does that mean?", ["A test failed","All tests stayed green","The program crashed","It was not run"], 1, "Nobody would notice this mistake."],
  ["m", "A mutant `>` → `>=` survives. What is the usual repair?", ["Exclude the line","Change the code","Add a test for exactly the border","Raise the coverage limit"], 2, "And look whether the code is right there at all."],
  ["m", "What is an equivalent mutant?", ["One that was already tested","Two mutants in the same line","One that crashes at once","A changed program that behaves the same for all inputs"], 3, "No test can kill it. Look at it and go on."],
  ["m", "Why does mutation testing take long?", ["The tests run again for each mutant","It needs a database","It compiles Python to C","It must read the history of git"], 0, "So only the tests that reach the changed function are run."],
  ["m", "Which module do you take first for mutation testing?", ["The largest","The one with rules and money","The one with the lowest coverage","The tests themselves"], 1, "There an unnoticed mistake costs most. With low coverage you know the gaps already."],
  ["m", "What does Python 3.12’s `sys.monitoring` change for coverage tools?", ["They need no source any more","They measure combinations","They can switch off a place after its first report and are therefore faster","They replace pytest"], 2, "`sys.settrace` is called at each line, every time."],
  ["m", "A rule says “95 % or the build is red”. What often happens?", ["The code gets faster","Nothing","Dead code disappears","Tests are written that only raise the number"], 3, "Better: the total must not fall, and changed lines are covered."],
  ["m", "What is `coverage combine` for?", ["It puts the data of several jobs or processes together","It joins two source files","It merges line and branch coverage","It compares two branches in git"], 0, "Only the sum of the Linux and the Windows job is meaningful."],
  ["m", "What can no coverage tool show?", ["A forgotten else","A case for which there is no code","An unused function","An error path without a test"], 1, "If nobody has thought of negative amounts, there is no line that could be missing."],
  ["m", "Two independent `if` statements. How many tests are enough for 100 % branch coverage, and how many paths are there?", ["4 tests, 4 paths","2 tests, 2 paths","2 tests, 4 paths","1 test, 4 paths"], 2, "Branches are covered, but two of the combinations were never tried."],
  ["m", "What is a justified use of `# pragma: no cover`?", ["A function that is hard to test","Everything that is missing for 95 %","Error paths","A block that only the type checker sees, such as `if TYPE_CHECKING:`"], 3, "Error paths deserve a test in particular."],
  ["m", "You want to know in ten seconds whether a test is worth anything. What do you do?", ["Break the line it should check and run it","Look at the coverage","Count the assertions","Ask the author"], 0, "That is mutation testing by hand."],
  ["m", "What does `mutate_only_covered_lines` do in mutmut?", ["It covers all lines","It makes no mutants where no test comes by, since they would survive anyway","It changes only comments","It deletes uncovered lines"], 1, "It saves time. You find these gaps with coverage."],
  ["m", "A survivor changes the text of a log message. What do you do?", ["Write a test for the text","Remove the log message","Nothing, or mark it with `# pragma: no mutate`","Lower the limit"], 2, "A test for it would nail down something that nobody cares about."],
  ["m", "What is meant by the coverage of a diff?", ["The difference of two percentages","The number of changed tests","Coverage of deleted lines","How many of the lines changed in the pull request ran in the tests"], 3, "New code is judged while it is fresh, and old gaps do not block anybody."],
  ["o", `def shipping(total):
    if total > 50:
        return 0
    return 4.99

tests = [shipping(10) == 4.99, shipping(200) == 0]
print(all(tests), shipping(50))`, ["True 0","False 4.99","True 4.99","False 0"], 2, "Both tests are green, all lines and branches ran, and at the border the result is wrong."],
  ["o", `def mutant(total):
    if total >= 50:
        return 0
    return 4.99

old = [(10, 4.99), (200, 0)]
new = old + [(50, 0)]
print(all(mutant(t) == p for t, p in old), all(mutant(t) == p for t, p in new))`, ["True True","True False","False True","False False"], 0, "If 50 is free as required, this “mutant” is the right program, and the original with > fails at the new case."],
  ["o", `import sys

def f(vip):
    price = 100
    if vip:
        price = 90
    return price

ran = set()
def trace(frame, event, arg):
    if frame.f_code is f.__code__ and event == "line":
        ran.add(frame.f_lineno - f.__code__.co_firstlineno)
    return trace

old = sys.gettrace()
sys.settrace(trace)
f(True)
sys.settrace(old)
print(sorted(ran))`, ["[1, 2, 4]","[1, 2, 3, 4]","[0, 1, 2, 3, 4]","[1, 2]"], 1, "One call and every line has run. That vip=False was not tried cannot be seen here."],
  ["o", `def clamp(x):
    return 0 if x < 0 else x

def mutant(x):
    return 0 if x <= 0 else x

print(any(clamp(x) != mutant(x) for x in range(-100, 101)))`, ["True","False","0","None"], 1, "For 0 both give 0. An equivalent mutant: no test can kill it."],
  ["o", `import ast
tree = ast.parse("total >= 50 and vip")
for node in ast.walk(tree):
    if isinstance(node, ast.And):
        print("and", end=" ")
    if isinstance(node, ast.GtE):
        print(">=", end=" ")
print(len([n for n in ast.walk(tree) if isinstance(n, ast.Constant)]))`, [">= and 1","and 1","and >= 1","and >= 2"], 2, "ast.walk goes level by level. Three places at which a mutation tool could change something."],
  ["o", `def total(prices):
    return sum(prices)

def mutant(prices):
    return sum(prices) + 1

def test_weak(f):
    return f([1, 2]) is not None

def test_good(f):
    return f([1, 2]) == 3

print(test_weak(mutant), test_good(mutant))`, ["False False","True True","False True","True False"], 3, "The weak test lets the mutant live. Coverage is the same for both."],
  ["o", `linux, windows = {1, 2, 3, 5}, {1, 2, 4, 5}
lines = {1, 2, 3, 4, 5}
pct = lambda ran: round(100 * len(ran & lines) / len(lines))
print(pct(linux), pct(windows), pct(linux | windows))`, ["80 80 100","80 80 80","80 80 160","100 100 100"], 0, "That is what `coverage combine` does: the union of what ran."],
  ["o", `def f(a, b):
    r = []
    if a: r.append("a")
    if b: r.append("b")
    return r

tests = [(True, True), (False, False)]
paths = {(a, b) for a in (True, False) for b in (True, False)}
print(len({(i, t[i]) for t in tests for i in (0, 1)}), len(paths - set(tests)))`, ["4 0","4 2","2 2","2 0"], 1, "All four branches are taken by two tests, and still two of four combinations are missing."],
  ["o", `import ast
source = "x = price * 2"
tree = ast.parse(source)
tree.body[0].value.op = ast.Add()
space = {"price": 2}
exec(compile(ast.fix_missing_locations(tree), "m", "exec"), space)
print(ast.unparse(tree), space["x"] == 2 * 2)`, ["x = price * 2 True","x = price + 2 False","x = price + 2 True","x = price + 2 4"], 2, "With the price 2 nobody notices the mutant. Choose test values at which the operations differ."],
  ["o", `def average(xs):
    try:
        return sum(xs) / len(xs)
    except ZeroDivisionError:
        return 0

def mutant(xs):
    try:
        return sum(xs) / len(xs)
    except ZeroDivisionError:
        return 1

cases = [[1, 2], [5]]
print(all(average(c) == mutant(c) for c in cases), average([]) == mutant([]))`, ["True True","False False","False True","True False"], 3, "The error path was not covered, so its mutant survives with certainty."],
  ["o", `code = compile("def f(x):\\n    # note\\n    return x\\n", "m", "exec")
f = code.co_consts[0]
lines = {line for _, _, line in f.co_lines() if line}
print(2 in lines, 3 in lines)`, ["False True","True True","True False","False False"], 0, "The comment makes no byte code, so it is not an executable line and cannot be missing."],
  ["o", `killed, survived, equivalent = 45, 5, 2
score = killed / (killed + survived)
best = (killed + survived - equivalent) / (killed + survived)
print(round(100 * score), round(100 * best))`, ["90 100","45 48","90 96","95 100"], 2, "Because of the equivalent ones 100 % is not even possible."],
  ["t", "Is 100 % coverage a good aim?", "It means that every line has run in a test, not that anybody has checked the result. A test without an assertion raises the number just as a good one does. The last percents are expensive and tempt people to write tests for the number. I use coverage in the reliable direction: an uncovered line was certainly never tested. I read the missing lines, with branches, and ask whether it is a missing test, dead code or a forgotten case. As a rule I agree that the total must not fall and that changed lines are covered."],
  ["t", "Explain mutation testing to somebody who knows only coverage.", "Coverage says that a line ran. Mutation testing asks whether somebody would notice if it were wrong. A tool changes one small thing in the code, such as `>` into `>=` or `+` into `-`, and runs the tests. If one turns red, the mutant is killed. If all stay green, it has survived, and I know a concrete mistake that no test finds. Then I add a border value or a stricter assertion. It costs much computing time, as the tests run for each mutant, so I use it for modules in which mistakes are expensive."],
  ["t", "What is the difference between line and branch coverage? Give an example.", "Line coverage counts executed lines, branch coverage counts jumps. In `if vip: price *= 0.9` and then `return price` one test with a VIP runs all lines, 100 %. The way past the block was never taken, and branch coverage reports it as missing. So it finds forgotten else cases and loops that never ran with an empty list. It does not count combinations of several conditions, and `a or b` in one line is one decision for it. I always switch it on, since it hardly costs anything."],
  ["t", "Your manager demands 90 % coverage. How do you react?", "I ask what is to be achieved, usually fewer errors after releases. Then I explain that the number counts only running and that a hard limit leads to tests without checks. My offer: branches are measured, the total must not fall, changed lines must be covered to about 90 %, generated code is excluded. For the modules with money I add mutation testing, since it shows whether the tests notice something. And I would look at the real errors of the last months: which test would have found them? This leads further than a percentage."],
  ["t", "How do you deal with surviving mutants?", "I go through them and sort. Many are at borders, there I add the value to a parametrized table and check whether the code is right at all. Some show weak assertions, for example `is not None` or a large tolerance; I make them stricter. Some point to superfluous code: if nobody notices the change and nobody needs the line, it goes. The rest is equivalent or unimportant, such as log texts, and I leave it or mark it. I do not try to reach 100 %, as I would then nail down details of the implementation."],
  ["t", "How does coverage.py know what ran and what is missing?", "While the program runs, it is told which lines are executed, earlier through `sys.settrace`, which calls a function for each line and is slow, in newer Python versions through `sys.monitoring`, where a place can be switched off after the first report. What could run is worked out from the source and the byte code; comments, empty lines and docstrings do not count. The difference is the list of missing lines. For branches it also notes from which line to which line it jumped, and compares with the possible jumps."],
  ["t", "What does coverage not see, even with branches at 100 %?", "First, whether a result was checked at all. Second, combinations: two independent conditions have four paths, and two tests cover all branches. Third, values: `total > 50` is covered with 10 and 200, but 50 was not tried. Fourth, code that is missing, for example a check for negative amounts that nobody thought of. Fifth, wrong requirements that were implemented correctly. For values and assertions mutants help, for combinations and forgotten inputs property-based tests, and for requirements only a talk with those who need the program."],
  ["t", "How would you bring mutation testing into a project whose tests take ten minutes?", "Not for everything. I choose one module with rules, such as prices or permissions, whose unit tests take a few seconds, and run only these against its mutants. The first run I do by hand and look at the survivors with the team; usually there is a real error among them, and that convinces more than a number. Then a weekly job for this module, or a run for changed functions in a pull request. Slow integration tests stay out. I do not make the score a condition for merging, since otherwise people work for the number again."],
  ["t", "Which tests raise coverage without being useful, and how do you find them?", "Tests without an assertion; tests that check only `is not None` or a status code although much code ran; tests in which everything is replaced by mocks and only calls are checked. In coverage they look like good ones. I find them by breaking something: I change a sign or return a wrong value and look whether they turn red. A mutation tool does this systematically. In the review I ask for each test which mistake it would notice. If nobody has an answer, it is either improved or deleted."],
  ["t", "How do you measure coverage correctly if CI consists of several jobs?", "Each job writes a data file of its own with `parallel = true`, for example Linux, Windows and two Python versions, and stores it as an artifact. A last job collects them, runs `coverage combine` and then the report, and only this one compares with the limit. A single job would be misleading, as code for Windows or for an old version is never run in the others. If paths differ between machines, `[tool.coverage.paths]` maps them. Subprocesses must be measured as well, or else code that is started by tests looks untested."],
  ["c", "Which lines ran?", "Write `covered(func, *calls)`. `calls` are tuples of arguments. Return the sorted list of line numbers in `func` that ran during the calls, relative to the `def` line (the first line of the body is 1). Exceptions from the calls are swallowed. An existing trace function must be restored afterwards. Functions called by `func` do not count.", `import sys

def covered(func, *calls):
    for args in calls:
        func(*args)
    return []`, `import sys
def helper(x):
    return x + 1
def f(x):
    if x > 0:
        y = helper(x)
        return y
    raise ValueError(x)
assert covered(f, (1,)) == [1, 2, 3], covered(f, (1,))
assert covered(f, (-1,)) == [1, 4]
assert covered(f, (1,), (-1,)) == [1, 2, 3, 4] and covered(f) == []
before = sys.gettrace()
covered(f, (-1,))
assert sys.gettrace() is before`, `import sys

def covered(func, *calls):
    ran, code = set(), func.__code__

    def trace(frame, event, arg):
        if frame.f_code is not code:
            return None
        if event == "line":
            ran.add(frame.f_lineno - code.co_firstlineno)
        return trace

    old = sys.gettrace()
    for args in calls:
        sys.settrace(trace)
        try:
            func(*args)
        except Exception:
            pass
        finally:
            sys.settrace(old)
    return sorted(ran)`],
  ["c", "Make mutants", "Write `mutants(source)`. It returns a list of new sources, each with exactly one change, in the order in which the places stand in the text: `<`↔`<=`, `>`↔`>=`, `==`↔`!=`, `+`↔`-`, `and`↔`or`. Only comparisons with a single operator count. Use `ast` and give back `ast.unparse` of the changed tree.", `def mutants(source):
    return [source.replace("<", "<=")]`, `import ast
norm = lambda s: ast.unparse(ast.parse(s))
assert mutants("x = a < b") == ["x = a <= b"] and mutants("x = 1") == []
assert mutants("y = a + b - c") == [norm("y = a - b - c"), norm("y = a + b + c")] or sorted(mutants("y = a + b - c")) == sorted([norm("y = a - b - c"), norm("y = a + b + c")])
got = mutants("def f(a, b):\\n    if a > 1 and b == 2:\\n        return a - b\\n    return 0")
assert len(got) == 4, got
assert sum("a >= 1 and b == 2" in g for g in got) == 1 and sum("a > 1 or b == 2" in g for g in got) == 1
assert sum("b != 2" in g for g in got) == 1 and "a + b" in got[-1]
assert mutants("x = a < b < c") == []`, `import ast, copy

SWAP = {ast.Lt: ast.LtE, ast.LtE: ast.Lt, ast.Gt: ast.GtE, ast.GtE: ast.Gt, ast.Eq: ast.NotEq,
        ast.NotEq: ast.Eq, ast.Add: ast.Sub, ast.Sub: ast.Add, ast.And: ast.Or, ast.Or: ast.And}

def mutants(source):
    tree, found = ast.parse(source), []
    for i, node in enumerate(ast.walk(tree)):
        changed = copy.deepcopy(tree)
        target = list(ast.walk(changed))[i]
        if isinstance(node, ast.Compare) and len(node.ops) == 1 and type(node.ops[0]) in SWAP:
            target.ops = [SWAP[type(node.ops[0])]()]
        elif isinstance(node, (ast.BinOp, ast.BoolOp)) and type(node.op) in SWAP:
            target.op = SWAP[type(node.op)]()
        else:
            continue
        found.append(((node.lineno, node.end_col_offset), ast.unparse(changed)))
    return [text for _, text in sorted(found)]`],
  ["c", "Tests that kill", "`right(total, pieces)` calculates: from 10 pieces 5 % discount, from 50 euros (after the discount) free shipping, otherwise 4.99, rounded to cents. Write `CASES`, a list of at most 6 tuples `((total, pieces), expected)`, that the right version fulfils and that notices each of the wrong versions in the tests (borders, discount, rounding, order of the steps).", `CASES = [((10, 1), 14.99), ((200, 1), 200)]`, `def make(least=10, limit=50, rate=0.05, ge=True, ship=4.99, after=True, digits=2, strict=False):
    def price(total, pieces):
        reduced = total * (1 - rate) if (pieces > least if strict else pieces >= least) else total
        base = reduced if after else total
        return round(reduced + (0 if (base >= limit if ge else base > limit) else ship), digits)
    return price
assert len(CASES) <= 6, "too many"
passes = lambda f: all(abs(f(*a) - want) < 0.001 for a, want in CASES)
assert passes(make()), "the right version must pass"
wrong = {"border shipping": make(ge=False), "border pieces": make(strict=True), "9 pieces": make(least=9), "rate": make(rate=0.04), "shipping": make(ship=5), "order": make(after=False), "rounding": make(digits=1), "limit 49": make(limit=49.5)}
alive = [name for name, f in wrong.items() if passes(f)]
assert not alive, f"survived: {alive}"`, `CASES = [
    ((50, 1), 50),              # exactly at the limit
    ((49.99, 1), 54.98),        # just below it
    ((100, 10), 95),            # exactly 10 pieces
    ((100, 9), 100),            # just below that
    ((52, 10), 54.39),          # 49.40 after the discount, so shipping is due
    ((10.01, 1), 15),           # needs the cents
]`],
],
/* == end coverage-mutation == */
/* == tdd-test-design == */
'tdd-test-design': [
  ["m", "What is the order of the steps in TDD?", ["Failing test, simplest code, tidy up","Code, test, tidy up","Tidy up, test, code","Test, tidy up, code"], 0, "Red, green, refactor."],
  ["m", "What is not allowed in the refactor step?", ["Renaming","Adding new behaviour","Changing the tests","Splitting functions"], 1, "New behaviour needs a red test first."],
  ["m", "Why is `return 180` allowed in the green step?", ["Because it is efficient","Because the first test is unimportant","It is the shortest way, and the next test will force the real calculation","It is not allowed"], 2, "Small steps. The second example makes the constant impossible."],
  ["m", "A new test is green at once, although the behaviour does not exist yet. What does that suggest?", ["You are lucky","The code is good","pytest has a cache","The test cannot fail as it is written"], 3, "For example there is no assert, or it checks the wrong thing."],
  ["m", "Free delivery from 50 euros. Which test values form a good set?", ["49.99, 50, 50.01, and one clearly below and above","1, 2, 3, 4, 5","10 random values","51 to 60"], 0, "Classes and borders."],
  ["m", "What is an equivalence class?", ["A class with `__eq__`","A set of inputs for which the program should do the same","A group of tests in one file","Two tests with the same name"], 1, "One representative per class is enough."],
  ["m", "Three yes/no conditions act together. What helps to find all cases?", ["Coverage","A mock","A decision table with eight rows","A longer name"], 2, "While filling it in you often find rows that nobody has decided."],
  ["m", "Which name helps most when a test fails at night?", ["`test_voucher_2`","`test_reduce_works`","`test_bug`","`test_expired_voucher_is_refused`"], 3, "Situation and expected behaviour."],
  ["m", "What does “act” mean in arrange, act, assert?", ["The one call whose behaviour is tested","The preparation of the data","The comparison","The cleaning up"], 0, "If you need two acts, you have two tests."],
  ["m", "You rename a private function, and twenty tests fail. What is wrong?", ["The new name","The tests hang on the implementation","The tests are too slow","Private functions must not be renamed"], 1, "Test through the public interface."],
  ["m", "A bug is reported. What is the best first step?", ["Look for the line and change it","Raise the coverage","Write a test that shows the bug","Ask for a new release"], 2, "Then you know that you have understood it, and it cannot come back unnoticed."],
  ["m", "You repaired a bug first and wrote the test afterwards. How do you check the test?", ["With coverage","By reading it again","It needs no check","Take the repair back for a moment, the test must turn red"], 3, "Otherwise it may be green for any reason."],
  ["m", "What is a flaky test?", ["One that gives different results without a change in the code","One that is very slow","One without assertions","One that fails since the requirement has changed"], 0, "Reasons: time, order, chance, network, threads."],
  ["m", "`assert list({\"Ann\", \"Bob\"}) == [\"Ann\", \"Bob\"]` fails now and then. Why?", ["Lists cannot be compared","A set of strings has no fixed order from process to process","Set literals are lazy","The test is too fast"], 1, "Compare the sets, or sort the result."],
  ["m", "A flaky test cannot be repaired today. What is the best interim solution?", ["Repeat it automatically until it is green","Delete the assertion","Quarantine: own job, a ticket with owner and date","`time.sleep(10)`"], 2, "It does not block anybody and is not forgotten."],
  ["m", "What is a spike?", ["A test for high load","A failing test","A sudden rise of the coverage","Throw-away code to learn something, before the real work begins"], 3, "Afterwards you delete it and start with a test."],
  ["m", "Why is “100 euros, 50 percent off, result 50” a weak test?", ["“Percent off” and “percent remaining” give the same result","The numbers are too large","50 is not a border","Percentages need Decimal"], 0, "Take values at which wrong versions differ, such as 200 and 10."],
  ["m", "How do you compare floats in pytest?", ["`==`","`== pytest.approx(0.3)`","`is`","`str(a) == str(b)`"], 1, "For money take Decimal or whole cents."],
  ["m", "The test for a new function needs three patches and a clock. What does TDD tell you with this?", ["Write fewer tests","Use more mocks","The design has hidden dependencies: pass them in","Test only the good case"], 2, "An awkward test is a hint about the code."],
  ["m", "What is right about repetition in tests?", ["It must be avoided at any price","It makes tests faster","It is forbidden by pytest","A little of it is fine if the test becomes easier to read"], 3, "A test should be understood from top to bottom without searching."],
  ["o", `def reduce(total):
    return 180

print(reduce(200) == 180, reduce(100) == 90)`, ["True True","True False","False True","False False"], 1, "The second test makes the constant impossible. That is how it forces the calculation."],
  ["o", `def free(total):
    return total > 50

cases = {10: False, 49.99: False, 50: True, 200: True}
print([t for t, want in cases.items() if free(t) != want])`, ["[]","[49.99]","[50]","[50, 200]"], 2, "Only the value exactly at the border shows the mistake."],
  ["o", `def off(total, percent):
    return total * percent / 100          # wrong: this is the discount and not the rest

print(off(100, 50) == 50, off(200, 10) == 180)`, ["True True","False False","False True","True False"], 3, "With 100 and 50 the mistake cannot be seen. The choice of the numbers matters."],
  ["o", `def test_vip():
    price = 100 * 0.9
    price == 95

try:
    test_vip()
    print("green")
except AssertionError:
    print("red")`, ["green","red","95","False"], 0, "The word assert is missing. This test can never fail, therefore see it red once."],
  ["o", `print(0.1 + 0.2 == 0.3, round(0.1 + 0.2, 9) == 0.3, abs(0.1 + 0.2 - 0.3) < 1e-9)`, ["True True True","False True True","False False True","False True False"], 1, "`pytest.approx` works like the last expression, with a relative tolerance."],
  ["o", `import itertools
rows = list(itertools.product([True, False], repeat=3))
decided = {(True, True, True): 0, (True, False, True): 0, (False, False, False): 5}
print(len(rows), len([r for r in rows if r not in decided]))`, ["6 3","8 3","8 5","9 6"], 2, "Three conditions give eight rows. Five of them nobody has decided yet."],
  ["o", `state = []

def test_a():
    state.append(1)
    return True

def test_b():
    return state == []

def run(*tests):
    state.clear()
    return [t() for t in tests]

print(run(test_a, test_b), run(test_b, test_a))`, ["[True, True] [True, True]","[True, True] [True, False]","[False, True] [True, True]","[True, False] [True, True]"], 3, "test_b depends on the order. In random order it would be flaky."],
  ["o", `def find(code, vouchers={"SUMMER": 10}):
    return vouchers.get(code.strip().upper())

print(find("SUMMER"), find(" summer "), find("summer x"))`, ["10 10 None","10 None None","10 10 10","None 10 None"], 0, "The regression test for the copied space, and one beside it that must stay refused."],
  ["o", `from datetime import date
until = date(2026, 12, 26)
expired = lambda today: today > until
print(expired(date(2026, 12, 25)), expired(date(2026, 12, 26)), expired(date(2026, 12, 27)))`, ["False True True","False False True","True False False","False False False"], 1, "Three tests at the border: is the last day still valid? The code must decide it, and the test writes it down."],
  ["o", `def roman(n):
    result = ""
    for value, sign in [(10, "X"), (9, "IX"), (5, "V"), (4, "IV"), (1, "I")]:
        while n >= value:
            result += sign
            n -= value
    return result

print(roman(4), roman(8), roman(19))`, ["IIII VIII XIX","IV IIX XIX","IV VIII XIX","IV VIII XVIV"], 2, "The result of many small steps: each new case has added one pair to the table."],
  ["o", `import random

def flaky(rng):
    return rng.random() < 0.9

rng = random.Random(0)
runs = [flaky(rng) for _ in range(1000)]
print(all(runs), 850 < sum(runs) < 950)`, ["True True","True False","False False","False True"], 3, "One run is green nine times out of ten. Only repeating shows what is going on."],
  ["o", `names = ["test_expired_voucher_is_refused", "test_1", "test_total_is_never_negative", "test_works"]
vague = {"works", "correct", "ok"}
bad = [n for n in names if len(n.split("_")) < 4 or vague & set(n.split("_"))]
print(bad)`, ["['test_1', 'test_works']","['test_1']","['test_works']","['test_total_is_never_negative', 'test_works']"], 0, "A name should contain situation and behaviour."],
  ["t", "Describe the TDD cycle and what each step is good for.", "Red: I write one small test for a behaviour that is missing and see it fail. So I know that it can fail, and that the message is understandable; at the same time I design the interface as its first user. Green: I write the simplest code that makes it pass, even if it is ugly, so that I quickly get back to a safe state. Refactor: with the tests as a net I improve names and structure and add no behaviour. A round takes minutes. The strict separation keeps only one thing in my head at a time."],
  ["t", "How do you choose test cases for a function?", "I divide the inputs into classes for which the same should happen, and take one representative of each. Then I add the borders between the classes, exactly at and just beside them, since `<` and `<=` are confused there. If several conditions act together, I make a decision table and look for rows that nobody has decided. In the end come the usual suspects: empty, one, many, duplicates, zero, negative, None, special characters. For rules without exceptions I also write a property. I stop when no further test could surprise me."],
  ["t", "What is the difference between testing behaviour and testing the implementation?", "A behaviour test uses the public interface and checks the result: this voucher and this total give this price. It stays green if I rebuild everything inside. An implementation test calls private functions or checks which inner functions were called in which order. It turns red with every refactoring although nothing is broken, and it can stay green although the result is wrong. I ask: when should this test turn red? Only if the behaviour is wrong. Exceptions are calls that are themselves the result, such as a mail or a payment."],
  ["t", "How do you deal with a flaky test?", "I do not simply repeat it. First I reproduce it: many runs, random order, under load. Then I go through the usual reasons: time and time zone, sleeps, shared state, results without a fixed order, chance without a seed, network, threads. The repair is mostly to pass time and chance in, to give each test fresh objects, to sort, or to wait for a condition. It may also be a real race in the program, therefore I look closely. If it takes longer, the test goes into quarantine with a ticket, an owner and a date."],
  ["t", "A bug report comes in. Describe your steps until the release.", "I reproduce it and write the smallest test that shows the bug, at the lowest level where that is possible. I see it red, with the message I expect. Then I repair the cause and not the symptom, and the test turns green together with all others. I look for other places with the same mistake and perhaps add border cases to the table. The test gets a telling name and a reference to the ticket. If I had written the repair first, I would take it back once to see the test fail."],
  ["t", "When do you not use TDD?", "When I do not know yet what I want. With a new library, a layout or an algorithm that I first have to understand, I write a spike without tests, learn from it, throw it away and then begin properly. With simple glue code an integration test afterwards is often enough. For visual things I look at the result. What I keep in any case: the tests come on the same day, I have seen each one red at least once, and bugs always begin with a test. The order is a tool and not a question of faith."],
  ["t", "What makes a test readable?", "The name says the situation and the expected behaviour. The body has three visible parts: arrange, act, assert, with only one act. In it stands only what matters for this case; everything else comes from a factory with defaults. The numbers can be checked in the head. There is no logic, no if and no loop. The failure message shows expected and actual values. I accept a little repetition, since whoever reads the test at night does not want to open four other files. If I need a comment to explain it, the name is usually bad."],
  ["t", "“An awkward test is a hint about the design.” Explain with an example.", "Suppose I want to test that an expired voucher is refused, and must patch `datetime.now`, create a database and replace a mail server. Then the function does too much and fetches its dependencies itself. If I write the test first, I notice this before the code exists, and choose `reduce(total, voucher, today)`: values in, value out. The loading and sending stand outside. This function is not only easier to test but also easier to use elsewhere. So I do not fight against an awkward test with more mocks but change the interface."],
  ["t", "How many assertions may a test have?", "As many as are needed for one behaviour. If `checkout` returns an order, I may check total, status and number of lines together, since they describe the same result. It becomes a problem if after the first check another action follows and then more checks: these are several tests, and the later part is not reached when the first fails. A sign is a name with “and”. Conversely it makes no sense to split one result over five tests with the same preparation. pytest shows for each assert the values, so a failure stays clear."],
  ["t", "Does TDD take more time? What do you say to a sceptical manager?", "The first version often takes somewhat longer, studies and experience agree on this. In return fewer errors get into later stages, where they are much more expensive, and the code can be changed later without fear. The effect depends on the team and on the kind of work. I would not promise a percentage but try it: one module with rules, a few weeks, and then compare the errors reported and the time for changes. And I would add that small steps and tests on the same day are the larger part of the benefit."],
  ["c", "Roman numerals, step by step", "Write `roman(n)` for 1 to 3999. `n` outside of the range is a ValueError, a value that is not an int (also a bool) a TypeError. Work in small steps: 1, 2, 4, 5, 9, 40, 1994, and then the refusals.", `def roman(n):
    return "I" * n`, `for n, want in {1: "I", 2: "II", 3: "III", 4: "IV", 5: "V", 8: "VIII", 9: "IX", 14: "XIV", 40: "XL", 90: "XC", 400: "CD", 1994: "MCMXCIV", 2026: "MMXXVI", 3999: "MMMCMXCIX"}.items():
    assert roman(n) == want, (n, roman(n))
def kind(x):
    try:
        roman(x)
    except Exception as e:
        return type(e).__name__
assert kind(0) == kind(4000) == kind(-1) == "ValueError"
assert kind("X") == kind(2.0) == kind(True) == "TypeError"`, `SIGNS = [(1000, "M"), (900, "CM"), (500, "D"), (400, "CD"), (100, "C"), (90, "XC"), (50, "L"),
         (40, "XL"), (10, "X"), (9, "IX"), (5, "V"), (4, "IV"), (1, "I")]

def roman(n):
    if not isinstance(n, int) or isinstance(n, bool):
        raise TypeError("whole number expected")
    if not 1 <= n <= 3999:
        raise ValueError(f"{n} is not between 1 and 3999")
    result = ""
    for value, sign in SIGNS:
        count, n = divmod(n, value)
        result += sign * count
    return result`],
  ["c", "Find the values at the borders", "Write `border_values(limits, step=1)`. `limits` are the borders of a function in any order, for example `[50, 0]`. Return the sorted list of test values without duplicates: for each limit the value just below, exactly at, and just above it; and between two neighbouring limits one representative from the middle, as well as one below all and one above all (10 steps away from the outer limits). Without limits the result is `[0]`.", `def border_values(limits, step=1):
    return sorted(limits)`, `assert border_values([50]) == [40, 49, 50, 51, 60], border_values([50])
assert border_values([50, 0]) == [-10, -1, 0, 1, 25, 49, 50, 51, 60]
assert border_values([]) == [0]
assert border_values([0, 1]) == [-10, -1, 0, 0.5, 1, 2, 11] or border_values([0, 1]) == [-10, -1, 0, 1, 2, 11], border_values([0, 1])
assert border_values([500], step=10) == [400, 490, 500, 510, 600]
assert border_values([5, 5]) == border_values([5])`, `def border_values(limits, step=1):
    limits = sorted(set(limits))
    if not limits:
        return [0]
    found = {limits[0] - 10 * step, limits[-1] + 10 * step}
    for limit in limits:
        found |= {limit - step, limit, limit + step}
    for low, high in zip(limits, limits[1:]):
        found.add((low + high) / 2)
    return sorted(found)`],
  ["c", "Find the polluter", "Some test destroys a state on which `victim` depends. Write `polluter(before, victim, run)`. `run(tests)` runs the given names in this order in a fresh state and returns the set of those that failed. `before` is the list of tests that ran before the victim, and with all of them it fails. Return the one test that alone is enough, with at most about 2·log2(n) + 2 calls of `run`. If the victim fails alone, return None.", `def polluter(before, victim, run):
    for name in before:
        if victim in run([name, victim]):
            return name`, `def make(bad):
    calls = []
    def run(tests):
        calls.append(tests)
        i = tests.index("v")
        return {"v"} if bad is None or bad in tests[:i] else set()
    return run, calls
names = [f"t{i}" for i in range(64)]
for bad in ("t0", "t37", "t63"):
    run, calls = make(bad)
    assert polluter(names, "v", run) == bad
    assert len(calls) <= 14, f"{len(calls)} calls"
run, calls = make(None)
assert polluter(names, "v", run) is None and len(calls) <= 2
run, _ = make("only")
assert polluter(["only"], "v", run) == "only"`, `def polluter(before, victim, run):
    if victim in run([victim]):
        return None
    suspects = list(before)
    while len(suspects) > 1:
        half = suspects[:len(suspects) // 2]
        suspects = half if victim in run([*half, victim]) else suspects[len(suspects) // 2:]
    return suspects[0]`],
],
/* == end tdd-test-design == */
/* == test-speed-ci == */
'test-speed-ci': [
  ["m", "A test suite has become slow. What is the first step?", ["Measure with `pytest --durations=20`","Install xdist","Delete integration tests","Buy a faster machine"], 0, "Usually a few tests or one fixture take most of the time."],
  ["m", "pytest is silent for eight seconds before the first test. What do you look at?", ["The database","Imports and collection, with `python -X importtime`","The teardown of fixtures","The number of assertions"], 1, "Each test file imports the program and everything it needs."],
  ["m", "`--durations` shows long times under `setup`. What is the likely reason?", ["The assertions are slow","The tests are too long","An expensive fixture is built too often","Python is too old"], 2, "Look at its scope: one container per session instead of one per test."],
  ["m", "What does `pytest -n auto` do?", ["It runs each test several times","It chooses the number of tests by itself","It uses threads","It starts one worker process per core and hands out the tests"], 3, "From the plugin pytest-xdist."],
  ["m", "Eight cores, and the run is only four times faster. Why is that normal?", ["Start-up, session fixtures per worker, shared resources and long single tests limit it","xdist uses only four cores","Half of the tests are skipped","The GIL"], 0, "And no run is shorter than its longest test."],
  ["m", "What does `--dist loadfile` do?", ["It loads the tests from a file","All tests of one file go to the same worker","Each file runs in its own container","It sorts files by size"], 1, "So module fixtures are built once."],
  ["m", "How do you give each xdist worker its own database?", ["With `scope=\"function\"`","With a random sleep","With the fixture `worker_id` in the name","xdist does that by itself"], 2, "`test_gw0`, `test_gw1` and so on."],
  ["m", "Two workers want to start a server on port 8000. What is the best solution?", ["One of them waits","`--dist loadfile`","Turn xdist off","Port 0: the system chooses a free one"], 3, "Then ask the server for its real port."],
  ["m", "What does `pytest --ff` do?", ["It runs the tests that failed last time first, then the rest","It stops at the first failure","It runs only failed tests","It switches off the fixtures"], 0, "Only the failed ones is `--lf`, stopping is `-x`."],
  ["m", "What does pytest-testmon use to select tests?", ["The names of the tests","Which test ran through which code","The date of the files","The size of the change"], 1, "Changes outside of the Python code remain invisible to it."],
  ["m", "When must all tests run in any case?", ["At each save","Never, if the selection is good","Before the merge into the main branch","Only before a release"], 2, "A selection may miss configuration, templates or dependencies."],
  ["m", "What is the difference between tox and nox?", ["tox is only for Windows","nox cannot create environments","tox is faster","tox is described in a configuration file, nox in Python code"], 3, "Both create environments and run commands in them."],
  ["m", "Why should a library be tested in an installed form and not from the source folder?", ["So that missing files and dependencies in the package are noticed","It is faster","pytest requires it","Otherwise coverage does not work"], 0, "In the source folder everything is always there."],
  ["m", "In which order do the stages of a pipeline stand best?", ["End to end, integration, unit, lint","Lint and unit, integration, end to end","All in one job, one after the other","By the alphabet"], 1, "Fast and frequent errors first."],
  ["m", "What is a suitable key for the cache of packages in CI?", ["The date","The name of the branch","The hash of the lock file","The number of the run"], 2, "If the lock file changes, the packages change."],
  ["m", "CI was green yesterday and is red today, without a commit. What do you suspect?", ["pytest has an error","The tests are too fast","The cache is too large","A dependency without a fixed version has been updated"], 3, "A lock file and `uv sync --locked` prevent it."],
  ["m", "What is wrong with `--reruns 2` for all tests?", ["Real races are hidden, since the second attempt is green","It does not work with xdist","It makes fixtures slower","Nothing"], 0, "If at all, then for marked tests and with a report."],
  ["m", "How do you divide tests over four machines most fairly?", ["By file name","By measured duration","By number","At random"], 1, "pytest-split does so with the durations of earlier runs."],
  ["m", "What is `cancel-in-progress` good for?", ["It stops at the first failed test","It deletes old artifacts","A new push cancels the outdated run of the same branch","It cancels slow tests"], 2, "That saves machines and waiting."],
  ["m", "Thirty cases of a price rule run through HTTP and database. What do you suggest?", ["Run them at night","Mark them as slow","Parallelise them","One test through HTTP, the thirty cases as unit tests"], 3, "The rule is checked as well, a hundred times faster."],
  ["o", `import heapq
def finish(tests, workers):
    free = [0] * workers
    for t in tests:
        heapq.heappush(free, heapq.heappop(free) + t)
    return max(free)

tests = [1, 1, 1, 1, 8]
print(finish(tests, 2), finish(sorted(tests, reverse=True), 2))`, ["8 8","10 8","12 6","10 6"], 1, "If the long one comes last, one worker waits. The longest first is better."],
  ["o", `def finish(tests, workers):
    size = -(-len(tests) // workers)
    return max(sum(tests[i:i + size]) for i in range(0, len(tests), size))

tests = [30, 30, 1, 1]
print(sum(tests), finish(tests, 2))`, ["62 31","62 32","62 60","60 60"], 2, "Both slow ones land in the same half. An equal number is not an equal time."],
  ["o", `def speedup(serial, parallel, workers):
    return round((serial + parallel) / (serial + parallel / workers), 1)

print(speedup(0, 80, 8), speedup(20, 80, 8))`, ["8.0 8.0","8.0 6.4","6.4 3.3","8.0 3.3"], 3, "20 percent that cannot be shared, such as the start, reduce the gain from 8 to 3.3."],
  ["o", `users = {"shop.price": ["shop.cart"], "shop.cart": ["shop.api", "tests.cart"], "shop.api": ["tests.api"]}

def affected(name):
    found = set()
    for user in users.get(name, []):
        found |= {user} | affected(user)
    return found

print(sorted(n for n in affected("shop.price") if n.startswith("tests")))`, ["['tests.api', 'tests.cart']","['tests.cart']","[]","['shop.cart', 'tests.cart']"], 0, "Price is used by cart, cart by api. So both tests are affected."],
  ["o", `import socket
with socket.socket() as a:
    a.bind(("127.0.0.1", 0))
    port = a.getsockname()[1]
print(port != 0, 0 < port < 65536)`, ["False False","True False","True True","OSError: [Errno 98] Address already in use"], 2, "Port 0 means: give me any free one. Afterwards you can ask for its number.", {"local":"opens a socket"}],
  ["o", `def database(worker_id):
    return "test" if worker_id == "master" else f"test_{worker_id}"

print([database(w) for w in ("master", "gw0", "gw1")])`, ["['test_master', 'test_gw0', 'test_gw1']","['test', 'test_gw0', 'test_gw1']","['test', 'test', 'test']","['master', 'gw0', 'gw1']"], 1, "Without `-n` the fixture worker_id contains the text master."],
  ["o", `failed_last = {"test_c", "test_a"}
tests = ["test_a", "test_b", "test_c", "test_d"]
ff = sorted(tests, key=lambda t: t not in failed_last)
lf = [t for t in tests if t in failed_last]
print(ff, len(lf))`, ["['test_b', 'test_d', 'test_a', 'test_c'] 2","['test_a', 'test_b', 'test_c', 'test_d'] 2","['test_c', 'test_a', 'test_b', 'test_d'] 2","['test_a', 'test_c', 'test_b', 'test_d'] 2"], 3, "`--ff` runs all, the failed ones first; `--lf` only these. sorted is stable, so the order within the groups stays."],
  ["o", `durations = {"setup": 0.0, "call": 0.0}
for phase, seconds in [("setup", 2.0), ("call", 0.1)] * 30:
    durations[phase] += seconds
once = durations["setup"] / 30 + durations["call"]
print(round(sum(durations.values())), round(once))`, ["63 5","63 33","60 3","63 2"], 0, "A fixture with 2 seconds, built once instead of thirty times."],
  ["o", `import hashlib
def key(lock):
    return hashlib.sha256(lock.encode()).hexdigest()[:8]

monday, tuesday, wednesday = "httpx==0.28.1", "httpx==0.28.1", "httpx==0.28.2"
print(key(monday) == key(tuesday), key(tuesday) == key(wednesday))`, ["True True","False False","True False","False True"], 2, "The cache is valid as long as the lock file is the same."],
  ["o", `p = 0.01
suite = lambda n: round(100 * (1 - (1 - p) ** n))
print(suite(1), suite(10), suite(100))`, ["1 10 100","1 10 63","1 1 1","1 5 50"], 1, "A hundred tests that each fail in one of a hundred runs: two of three runs are red without a reason."],
  ["o", `stages = [("lint", 10, True), ("unit", 40, False), ("integration", 240, True)]
waited = 0
for name, seconds, ok in stages:
    waited += seconds
    if not ok:
        break
print(name, waited)`, ["integration 290","unit 40","lint 10","unit 50"], 3, "The error is known after 50 seconds, and nobody pays for the four minutes behind it."],
  ["o", `class Clock:
    now = 0
    def sleep(self, s): self.now += s

def poll(done, clock, limit=60):
    while not done():
        if clock.now >= limit:
            return "gave up"
        clock.sleep(5)
    return "done"

c = Clock()
print(poll(lambda: c.now >= 20, c), c.now, poll(lambda: False, Clock()))`, ["done 20 gave up","done 25 gave up","done 60 gave up","gave up 60 gave up"], 0, "A minute of waiting is tested in microseconds, since the clock was passed in."],
  ["t", "The test suite takes an hour. How do you proceed?", "I measure first: `--durations=20` shows the slowest tests and fixtures, `--collect-only` and `-X importtime` the start. Then I remove the largest brakes: sleeps, containers per module instead of per session, real network, too much data, rules that are tested through HTTP. That often halves the time without losing a test. Then I run in parallel with xdist, with a database, files and ports per worker. If that is not enough, I divide over several machines by measured duration. In between I measure again and again. The goal is ten seconds locally and ten minutes in CI."],
  ["t", "What can go wrong with pytest-xdist, and how do you prevent it?", "The workers are separate processes, so everything outside is shared: database, files, ports, Redis. Without care the tests disturb each other and fail now and then. I give each worker its own database through `worker_id`, write only into `tmp_path` and use port 0. Session fixtures run once per worker; what may happen only once is protected by a file lock. The order is different, so hidden dependencies between tests appear; I find them beforehand with random order. And for small suites xdist is slower, since the start costs more than it saves."],
  ["t", "Describe a good CI pipeline for a Python web application.", "At each push first the fast things: format, linting, types and unit tests, in about a minute. If they are green, the integration tests follow with a database of the same version as in production, in parallel. End-to-end tests and tests against foreign sandboxes run on the main branch or at night. Packages come from a cache with the lock file as key and are installed exactly as locked. An old run is cancelled by a new push, each job has a time limit, and reports are kept after failures too. All commands can be run locally in the same way."],
  ["t", "Should CI run only the tests that a change affects?", "For the first answer on a branch it is sensible: a tool such as testmon knows which test runs through which code, and forty tests in place of twelve hundred answer within seconds. But the selection does not see everything: configuration, templates, SQL files, data and new versions of dependencies. Dynamic imports deceive it as well. So everything runs before the merge or in a merge queue. If the whole suite is fast, I leave the selection out, since it is one more part that can be wrong."],
  ["t", "How do you keep red builds meaningful?", "Red must mean that something is broken. So I treat flaky tests as errors: find the reason, or quarantine with an owner and a date. Foreign services do not take part in blocking jobs. Versions are fixed by a lock file, and updates come as pull requests of their own, so that I see which one breaks something. I do not use automatic repetition for everything, as it hides races. If the main branch is red, repairing it has priority, or the change is taken back. And I count how often a run was red without a cause."],
  ["t", "What do nox and tox do, and when do you need them?", "They create fresh virtual environments, install the package and its test dependencies and run commands, for several Python versions or variants of dependencies. tox describes this in a configuration, nox in Python functions, which is easier with conditions. For a library this is important, since it promises to work on many versions, and a job with the lowest permitted dependencies belongs to it. A second advantage is one command for laptop and CI. For an application with exactly one Python version and a lock file, `uv run pytest` is usually enough."],
  ["t", "Why should you tidy up first and only then parallelise?", "Because parallel running does not remove waste but spreads it. A sleep of two seconds remains two seconds in each worker, and a badly chosen fixture is now built in every process. The gain is limited by the longest test and by everything that cannot be shared. If I first remove sleeps, repeated setup and wrong levels, the serial run may already be a third. Parallel running then multiplies this gain. Besides, each additional worker brings complexity, such as separate databases, which I would like to need as little as possible."],
  ["t", "Which tests would you delete?", "Tests that would not turn red if the code were wrong: without assertions, or those that only check their mocks. Tests that say the same as others, for example the tenth value of the same class. Tests that hang on the implementation and break with each refactoring although nothing is wrong. Expensive end-to-end tests for something that a unit test checks more precisely. And flaky ones that nobody has repaired for months. Before deleting I ask what risk the test covers and whether another one covers it. A smaller suite that is trusted is worth more than a large one that is ignored."],
  ["t", "How do you divide a suite over several CI machines, and what does it cost?", "I start several jobs with a number and give each a part. A division by names or by number is unfair, because slow tests stand together. pytest-split stores the measured durations and makes groups of equal length. Each machine pays for its own start: source, packages, database, often a minute, so more machines help only as long as the tests take clearly longer. Coverage files are collected and combined afterwards. I set `fail-fast: false`, so that all errors are visible, and look first whether fewer or faster tests would solve the problem."],
  ["t", "How do you keep tests fast while you work on one module?", "I run only what belongs to it: the file or `-k`, with `-x --ff`, so that the last failure comes first and the run stops there. The unit tests need no database and no network, and heavy imports sit in the functions that need them, so that the start is quick. A watcher starts them at each save. The integration tests of the module I run before the commit, and everything runs in CI. If the quick run takes more than ten seconds, I look at `--durations` at once, before it becomes a habit not to run it."],
  ["c", "Divide by duration", "Write `split(durations, groups)`. `durations` maps test names to seconds. Give each test, the longest first, to the group with the smallest sum so far (the first one if equal); equal durations in the order of the names. Return a list of `groups` lists of names. Tests with the duration None (never measured) count as the average of the known ones, or 1 if none is known.", `def split(durations, groups):
    names = sorted(durations)
    return [names[i::groups] for i in range(groups)]`, `D = {"a": 9, "b": 5, "c": 4, "d": 3, "e": 3}
assert split(D, 2) == [["a", "d"], ["b", "c", "e"]], split(D, 2)
assert split({"x": 1, "y": 1, "z": 1}, 2) == [["x", "z"], ["y"]]
assert split({}, 3) == [[], [], []]
assert split({"slow": 10, "new": None, "fast": 2}, 2) == [["slow"], ["new", "fast"]]
assert split({"p": None, "q": None}, 2) == [["p"], ["q"]]
got = split({f"t{i}": i for i in range(40)}, 4)
sums = [sum(int(n[1:]) for n in g) for g in got]
assert max(sums) - min(sums) <= 3 and sum(map(len, got)) == 40, sums`, `import heapq

def split(durations, groups):
    known = [s for s in durations.values() if s is not None]
    average = sum(known) / len(known) if known else 1
    tests = sorted((-(average if s is None else s), name) for name, s in durations.items())
    result = [[] for _ in range(groups)]
    free = [(0, i) for i in range(groups)]
    for negative, name in tests:
        total, i = heapq.heappop(free)
        result[i].append(name)
        heapq.heappush(free, (total - negative, i))
    return result`],
  ["c", "Which tests are affected?", "Write `affected(imports, changed)`. `imports` maps each module to the set of modules it imports. Return the sorted list of modules whose last part begins with `test_` and that reach one of the changed modules, directly or through others, or are changed themselves. Circular imports must not lead to an endless loop. If something was changed that is not in `imports` (such as \"pyproject.toml\"), return all tests.", `def affected(imports, changed):
    return sorted(m for m, used in imports.items() if used & set(changed))`, `I = {"shop.price": set(), "shop.cart": {"shop.price", "json"}, "shop.api": {"shop.cart", "shop.mail"}, "shop.mail": {"shop.api"},
     "tests.test_price": {"shop.price"}, "tests.test_api": {"shop.api"}, "tests.test_mail": {"shop.mail"}, "tests.helper": {"shop.price"}, "tests.test_misc": {"tests.helper"}, "tests.test_none": set()}
assert affected(I, ["shop.price"]) == ["tests.test_api", "tests.test_mail", "tests.test_misc", "tests.test_price"], affected(I, ["shop.price"])
assert affected(I, ["shop.mail"]) == ["tests.test_api", "tests.test_mail"]
assert affected(I, ["tests.test_none"]) == ["tests.test_none"] and affected(I, []) == []
assert len(affected(I, ["pyproject.toml"])) == 5`, `def affected(imports, changed):
    is_test = lambda name: name.rpartition(".")[2].startswith("test_")
    if not set(changed) <= imports.keys():
        return sorted(filter(is_test, imports))
    used_by = {name: set() for name in imports}
    for name, used in imports.items():
        for other in used & imports.keys():
            used_by[other].add(name)
    seen, todo = set(changed), list(changed)
    while todo:
        new = used_by[todo.pop()] - seen
        seen |= new
        todo += new
    return sorted(filter(is_test, seen))`],
  ["c", "Where does the time go?", "Write `slowest(records, n=3, at_least=0.005)`. `records` are tuples (test, phase, seconds). Return the `n` slowest single records as texts `\"1.50s call     test_a\"` (seconds with two digits, the phase padded to 8 characters), the longest first, equal ones in the given order. Leave out those below `at_least`. Add as the last line `\"total 3.20s, setup 40%\"` for all records, also those left out; without records `\"total 0.00s, setup 0%\"`.", `def slowest(records, n=3, at_least=0.005):
    return [f"{s}s {phase} {test}" for test, phase, s in records[:n]]`, `R = [("test_a", "setup", 1.0), ("test_a", "call", 0.5), ("test_a", "teardown", 0.001), ("test_b", "call", 1.0), ("test_c", "setup", 0.25)]
assert slowest(R) == ["1.00s setup    test_a", "1.00s call     test_b", "0.50s call     test_a", "total 2.75s, setup 45%"], slowest(R)
assert slowest(R, n=10)[:-1] == ["1.00s setup    test_a", "1.00s call     test_b", "0.50s call     test_a", "0.25s setup    test_c"]
assert slowest(R, n=1, at_least=2) == ["total 2.75s, setup 45%"]
assert slowest([]) == ["total 0.00s, setup 0%"]`, `def slowest(records, n=3, at_least=0.005):
    shown = sorted((r for r in records if r[2] >= at_least), key=lambda r: -r[2])[:n]
    total = sum(s for *_, s in records)
    setup = sum(s for _, phase, s in records if phase == "setup")
    share = setup / total if total else 0
    return [f"{s:.2f}s {phase:8} {test}" for test, phase, s in shown] + [f"total {total:.2f}s, setup {share:.0%}"]`],
],
/* == end test-speed-ci == */
};
