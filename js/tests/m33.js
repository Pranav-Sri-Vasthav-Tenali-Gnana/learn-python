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
};
