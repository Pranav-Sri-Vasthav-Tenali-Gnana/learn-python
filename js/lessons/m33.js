import { lesson } from '../mk.js';

export default {
/* == pytest-fixtures == */
'pytest-fixtures': lesson({
  min: 30,
  learn: ["Say what pytest does with a parameter of a test function","Clean up safely with `yield`, also when a test or a setup fails","Choose the right scope and avoid state that leaks between tests","Write factories, so that a test shows what matters for it","Place, override and find fixtures with `conftest.py`","Tell when a plain function is better than a fixture"],
  met: ["Input", "Operation", "Result"],
  boxes: [["test","Test","code","def test_total(cart): …"],["fixture","Fixture","box","builds and cleans up"],["cache","Scope","layers","function, module, session"],["conf","conftest.py","doc","fixtures for a folder"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Forty tests, one shop", h: "Who builds the things a test needs?", 
      p: ["Our shop has forty tests, and nearly all begin with the same six lines: open a database, create the tables, add a customer, make a cart. At the end they close the database, at least those that got so far. If the constructor of `Cart` gets a new argument, somebody changes forty places. And when a test fails in the middle, its last line, `db.close()`, is never reached, and the next test finds a locked file.",
          "Older frameworks answer with `setUp` and `tearDown`: one method that builds everything for all tests of a class. It works, but each test gets everything, also what it does not need, and the reader cannot see what a test depends on. pytest turns this round. A test names what it wants, as a parameter, and a **fixture** with this name delivers it. This lesson shows how that works inside and where it goes wrong."],
      c: ["key","A test asks for what it needs by naming it. A fixture builds it and cleans it up."], on: ["test"], o: {"mem":{"l":"Forty tests, one shop","c":["def test_total(cart)","pytest looks for a fixture called cart","the test gets a finished Cart"],"hl":[2]}},
      f: [["test","mem","good","pytest looks for a fixture called cart"]], note: "def test_total(cart): assert cart.total() == 0", m: ["def test_total(cart)","pytest looks for a fixture called cart","the test gets a finished Cart"] },
    { tag: "CONCEPT", n: "A parameter is a request", h: "How does the cart get into the test?", 
      p: ["`@pytest.fixture` above `def cart(db): return Cart(db)` registers a function under its name. When pytest collects `test_total(cart)`, it reads the signature with `inspect`, finds the name `cart` and looks for a fixture called that. This one wants a `db`, so that one is built first. The result is a small graph of dependencies, solved for each test. You call nothing yourself. `cart()` in a test is even an error: “Fixture \"cart\" called directly”.",
          "Each fixture is built once per test, however many ask for it. If both `cart` and the test want `db`, both get the same object. This is what makes fixtures more useful than functions: the test can put a product into the same database that the cart reads. It is dependency injection with the name as the key. The price is that a name appears out of nowhere. `pytest --fixtures-per-test` shows where each one comes from."],
      c: ["key","pytest reads the names of the parameters. Within one test, one name is one object."], on: ["fixture"], o: {"mem":{"l":"A parameter is a request","c":["test_total(cart, db)","cart also wants db","db is built once, and both get the same one"],"hl":[2]}},
      f: [["fixture","mem","good","cart also wants db"]], note: "@pytest.fixture;  def cart(db): return Cart(db)", m: ["test_total(cart, db)","cart also wants db","db is built once, and both get the same one"] },
    { tag: "CONCEPT", n: "Clean up with yield", h: "Who closes the database when the test fails?", 
      p: ["A fixture with `yield` has two halves. What stands before it is the setup, the value behind `yield` goes to the test, and what follows is the teardown. pytest runs the first half, keeps the generator, runs the test and then continues the generator. It does so also if the test has failed, since the failure does not travel into the fixture. That is a difference to `@contextmanager`: you need no `try … finally` around the `yield` for a failing test.",
          "The teardowns run in the opposite order of the setups, like plates on a stack. `db` was built before `cart`, so `cart` is cleaned first, while the database is still open. A `with` block fits in nicely: `with connect() as db: yield db`. If an error occurs in the teardown itself, pytest reports an ERROR in addition to the result, and the remaining teardowns still run. Exactly one `yield` is allowed, a second one is an error."],
      c: ["key","Before `yield` is setup, after it teardown. It runs after a failed test too, in the opposite order."], on: ["fixture"], o: {"mem":{"l":"Clean up with yield","c":["test_total fails","pytest continues the generators","cart is cleaned, then db is closed"],"hl":[2]}},
      f: [["fixture","mem","good","pytest continues the generators"]], note: "db = connect(\":memory:\"); yield db; db.close()", m: ["test_total fails","pytest continues the generators","cart is cleaned, then db is closed"] },
    { tag: "PROBLEM", n: "The setup breaks", h: "What if the error comes before the yield?", 
      p: ["A fixture does three things: it creates a folder, starts a server and logs in. The login fails. The generator never reached its `yield`, so pytest has nothing to continue, and the second half does not run. The server stays, the port is taken, and the following tests fail with a message that has nothing to do with them. Such chains cost hours, since the first error stands far above the ones you look at.",
          "The rule is: one fixture, one thing that needs cleaning. Split it into `folder`, `server(folder)` and `session(server)`. If the login fails now, `server` and `folder` have already passed their `yield` and are cleaned in the right order. The report says ERROR at setup of the test and not FAILED, which tells you at once that the code under test was never reached. If splitting is impossible, `request.addfinalizer(stop)` directly after the start registers the cleanup before the next line can fail."],
      c: ["warn","What fails before the `yield` is not cleaned up. So: one fixture, one state change."], bad: ["fixture"], o: {"mem":{"l":"The setup breaks","c":["login fails in a big fixture","no yield reached","the server keeps running; with three fixtures it is stopped"],"hl":[2]}},
      f: [["fixture","mem","bad","no yield reached"]], note: "def session(server): token = server.login(); yield token; server.logout(token)", m: ["login fails in a big fixture","no yield reached","the server keeps running; with three fixtures it is stopped"] },
    { tag: "THEORY", n: "Five scopes", h: "Must the database really be built forty times?", 
      p: ["By default a fixture lives for one test. With `@pytest.fixture(scope=\"session\")` it is built once and kept until the end of the run. Between them are `class`, `module` and `package`. pytest stores the value for each scope and gives it to all tests within it. Starting PostgreSQL takes four seconds. Per test that would be nearly three minutes for our forty tests, per session it is four seconds in total.",
          "A rule follows from the lifetimes. A fixture may only ask for others that live at least as long. If a session fixture wants the function fixture `tmp_path`, this one would be cleaned after the first test while the big one still holds it. pytest refuses with a ScopeMismatch. For temporary folders there is therefore `tmp_path_factory`, which has session scope. And with pytest-xdist each worker process has a session of its own, so “once per session” then means once per worker."],
      c: ["key","The scope says how long the value is kept. A wide fixture cannot use a narrower one."], on: ["cache"], o: {"mem":{"l":"Five scopes","c":["scope=\"session\" wants tmp_path","it lives longer than the folder","ScopeMismatch; take tmp_path_factory"],"hl":[2]}},
      f: [["cache","mem","good","it lives longer than the folder"]], note: "@pytest.fixture(scope=\"session\")", m: ["scope=\"session\" wants tmp_path","it lives longer than the folder","ScopeMismatch; take tmp_path_factory"],
      table: [["Scope","Built again for","Fits for"],["`function`","each test","everything that a test changes"],["`class`","each test class","steps that belong together"],["`module`","each file","data that is only read"],["`session`","each run","servers, containers, clients"]] },
    { tag: "PROBLEM", n: "The shared cart", h: "Why does a test fail only when all of them run?", 
      p: ["Somebody makes the `cart` faster and gives it `scope=\"module\"`. The first test adds a lamp and is green. The second one expects an empty cart and finds a lamp. Alone it passes, in the group it fails, and in another order another test fails. This is the most frequent damage that fixtures cause: a wide scope for something that tests change. The test has not become faster, it has become dependent on its neighbours.",
          "Two ways lead out. Share only what nobody changes: a server, a compiled pattern, a tuple with test data. Or share the expensive part and give each test a fresh, cheap one on top. The connection lives for the session, the transaction for one test. The cart lives for one test anyway, since building it costs microseconds. To find such dependencies, run the tests in random order, for example with the plugin pytest-randomly. What fails then was never independent."],
      c: ["warn","Never widen the scope of something that tests change. Share the expensive part, not the state."], bad: ["cache"], o: {"mem":{"l":"The shared cart","c":["cart with scope=\"module\"","test A adds a lamp","test B finds it: green alone, red in the group"],"hl":[2]}},
      f: [["cache","mem","bad","test A adds a lamp"]], note: "expensive: scope=\"session\"; what changes: a fresh one per test", m: ["cart with scope=\"module\"","test A adds a lamp","test B finds it: green alone, red in the group"] },
    { tag: "SOLUTION", n: "Factories", h: "What if a test needs three customers?", 
      p: ["A fixture `customer` delivers one customer. The next test needs two, one of them blocked. Then `blocked_customer`, `old_customer` and `customer_with_orders` appear, and nobody knows any more what is in which. A factory solves this. The fixture does not return a customer but a function that makes some: `make_customer(name=\"Ann\", blocked=False)`. Everything has a default, and the test states only what matters for it: `make_customer(blocked=True)`.",
          "The fixture keeps a list of what it made and cleans it after the `yield`. So the test may call it as often as it likes. The reading gain is even bigger than the writing gain. `make_customer(blocked=True)` followed by `assert not can_order(customer)` contains cause and effect in two lines. With `blocked_customer` you would have to look the cause up in another file. For large models the library factory_boy does the same with declarations; for most projects a small function is enough."],
      c: ["key","The fixture returns a function with sensible defaults. The test names only what matters."], on: ["fixture"], o: {"mem":{"l":"Factories","c":["make_customer(blocked=True)","all other fields have defaults","the reason stands in the test"],"hl":[2]}},
      f: [["fixture","mem","good","all other fields have defaults"]], note: "def make(**changes): c = Customer(**{**DEFAULTS, **changes}); made.append(c); return c", m: ["make_customer(blocked=True)","all other fields have defaults","the reason stands in the test"] },
    { tag: "THEORY", n: "Order and autouse", h: "In which order is everything built?", 
      p: ["Three rules decide. First the wider scope: session before module before function. Second, within a scope, what others depend on comes earlier. Third, `autouse` fixtures come first within their scope. Only if nothing of that applies does the order of the parameters count. So do not rely on `def test(a, b)` building `a` first. If `b` needs the effect of `a`, then `b` must name it as a parameter, even if it does not use the value.",
          "`autouse=True` means: applies to every test it can reach, without being named. That is right for a protection that nobody may forget: no real network, a fixed time zone, a clean environment. For data it is wrong, since the test then depends on something it does not mention. If you need only the effect of a fixture and not its value, write `@pytest.mark.usefixtures(\"no_network\")` above the test or the class. `pytest --setup-show` prints the actual order."],
      c: ["key","Wide before narrow, dependencies before dependents, autouse first. A needed order is written as a parameter."], on: ["cache"], o: {"mem":{"l":"Order and autouse","c":["test(cart, server) with server for the session","wider scope wins","server is built first"],"hl":[2]}},
      f: [["cache","mem","good","wider scope wins"]], note: "@pytest.fixture(autouse=True);  def no_network(monkeypatch): ...", m: ["test(cart, server) with server for the session","wider scope wins","server is built first"] },
    { tag: "CONCEPT", n: "conftest.py", h: "Where do fixtures live that many files use?", 
      p: ["A fixture in a test file belongs to this file. If others shall use it, it goes to `conftest.py` in the same folder. pytest loads this file by itself and offers its fixtures to all tests in the folder and below it. You do not import them, and you should not: an imported fixture is registered a second time, and with a wide scope you suddenly have two databases. `tests/conftest.py` holds what everybody needs, `tests/api/conftest.py` holds the HTTP client.",
          "The search goes from inside to outside: class, module, the folder’s `conftest.py`, those of the parent folders, and finally plugins and the built-in ones. The nearest wins. That keeps the big `conftest.py` small, if you use it: things that only the API tests need do not belong at the top. `pytest --fixtures tests/api` lists all that can be seen there, with their docstrings. So one sentence of docstring per fixture is worth it."],
      c: ["key","`conftest.py` offers its fixtures to its folder and all below. No import, and the nearest one wins."], on: ["conf"], o: {"mem":{"l":"conftest.py","c":["tests/api/test_login.py wants client","module, then api/conftest.py","found, without an import"],"hl":[2]}},
      f: [["conf","mem","good","module, then api/conftest.py"]], note: "tests/conftest.py: db, make_customer;  tests/api/conftest.py: client", m: ["tests/api/test_login.py wants client","module, then api/conftest.py","found, without an import"] },
    { tag: "SOLUTION", n: "Overriding", h: "How do I change a fixture for one folder?", 
      p: ["Because the nearest one wins, you can replace a fixture without touching its users. At the top `settings` delivers the normal test settings. In `tests/payments/conftest.py` stands another `settings`, and all fixtures that ask for it, such as `client`, now get the new one, for tests in this folder. The overriding fixture may even name its own name as a parameter: `def settings(settings)`. Then it gets the outer value and can change a copy of it.",
          "The same works for a single module or class, and with `@pytest.mark.parametrize(\"settings\", […])` for a single test: the parameter replaces the fixture of the same name. This is a strong tool with a risk. If the same name means something else in three places, readers go astray. Override only values of the same kind: other settings are fine, a `db` that is suddenly a mock is not. Give that one its own name."],
      c: ["key","A fixture nearer to the test replaces the outer one, and it may ask for the outer one by its own name."], on: ["conf"], o: {"mem":{"l":"Overriding","c":["payments/conftest.py defines settings(settings)","gets the outer value","client uses the changed copy"],"hl":[2]}},
      f: [["conf","mem","good","gets the outer value"]], note: "@pytest.fixture;  def settings(settings): return {**settings, \"currency\": \"USD\"}", m: ["payments/conftest.py defines settings(settings)","gets the outer value","client uses the changed copy"] },
    { tag: "CONCEPT", n: "The request object", h: "How does a fixture learn who is asking?", 
      p: ["Every fixture may take a parameter `request`. It describes the test that is being built. `request.node.name` is the name of the test, good for file names and logs. `request.config.getoption(\"--db\")` reads an option of the command line. `request.node.get_closest_marker(\"slow\")` finds a marker, so a test can pass settings to its fixture. And `request.param` holds the current value if the fixture is parametrized: `@pytest.fixture(params=[\"sqlite\", \"postgres\"])` runs all its users twice.",
          "With `request.getfixturevalue(\"db\")` you get a fixture by a name that is known only at run time. Use it rarely, since the dependency then stands in no signature, and call it in the setup: since pytest 9.1 it is deprecated during the teardown. Besides these there are finished fixtures you should know before you write your own: `tmp_path` for files, `monkeypatch` for environment and attributes, `capsys` for output, `caplog` for log messages. All of them clean up by themselves."],
      c: ["key","`request` knows the test: name, markers, options and `request.param`."], on: ["fixture"], o: {"mem":{"l":"The request object","c":["params=[\"sqlite\", \"postgres\"]","request.param","each test that uses db runs twice"],"hl":[2]}},
      f: [["fixture","mem","good","request.param"]], note: "@pytest.fixture(params=[\"sqlite\", \"postgres\"]);  def db(request): ...", m: ["params=[\"sqlite\", \"postgres\"]","request.param","each test that uses db runs twice"] },
    { tag: "TRADE-OFF", n: "Fixture or function?", h: "Must everything be a fixture now?", 
      p: ["No. A fixture is worth it if something must be cleaned up, if it is expensive and shared, or if several fixtures need the same object. If none of that holds, a plain function is better: `order = make_order(lines=3)`. You see the call, the editor jumps to it, and the arguments stand where they matter. Constants need no fixture either. `VAT = Decimal(\"0.19\")` at the top of the file is easier than a fixture `vat` with one line.",
          "A warning sign is a test with seven parameters, whose fixtures use nine more. To understand it, you open four files. Often the cause lies in the code under test, which needs too much to do anything at all. The second sign is a fixture that is used by one test only: move its lines into the test. And the third is a check inside a fixture that belongs to a test. A test should be readable from top to bottom: arrange, act, assert."],
      c: ["key","Fixture: cleanup, expensive, shared. Otherwise a normal function, visible in the test."], on: ["test"], o: {"mem":{"l":"Fixture or function?","c":["an order with three lines, no cleanup","nothing to share","make_order(lines=3), a plain function"],"hl":[2]}},
      f: [["test","mem","good","nothing to share"]], note: "order = make_order(lines=3)   # visible, with arguments", m: ["an order with three lines, no cleanup","nothing to share","make_order(lines=3), a plain function"],
      table: [["Situation","Take"],["must be closed or deleted","fixture with `yield`"],["takes seconds to start","fixture with a wide scope"],["several fixtures share it","fixture"],["a value with some fields","function or factory"]] },
    { tag: "CASE", n: "One database, clean tests", h: "How do I get fast and independent at once?", 
      p: ["The shop tests against a real database. Three fixtures divide the work. `engine`, scope session, starts the server and creates the tables, once. `db`, scope function, begins a transaction, yields the connection and rolls back afterwards. `make_customer` uses `db`. Each test sees an empty database, writes what it likes, and the rollback removes it in a millisecond. Forty tests take five seconds instead of three minutes.",
          "This works because the expensive part, server and tables, is never changed, and the part that changes is thrown away. It has a limit: if the code under test commits itself, there is nothing left to roll back. Then you give it a savepoint in place of a real commit, SQLAlchemy has a setting for this, or you empty the tables after each test. The second program below plays the whole pattern with SQLite. The lesson about integration tests goes on from here."],
      c: ["key","Session scope for server and tables, function scope for a transaction that is always rolled back."], on: ["cache"], o: {"mem":{"l":"One database, clean tests","c":["test adds a customer","db rolls back after the test","the next test sees an empty table"],"hl":[2]}},
      f: [["cache","mem","good","db rolls back after the test"]], note: "connection.execute(\"BEGIN\"); yield connection; connection.rollback()", m: ["test adds a customer","db rolls back after the test","the next test sees an empty table"] },
    { tag: "INTERVIEW", n: "“What is a fixture?”", h: "What does a good answer contain?", 
      p: ["Start with the idea, not with the decorator. “A fixture gives a test something it needs and cleans up afterwards. The test asks for it by the name of a parameter, pytest resolves the dependencies, and the scope says how long the value lives.” Then the comparison: `setUp` builds everything for everybody, fixtures are asked for one by one and can use each other. That already shows that you know why pytest is built so.",
          "The next questions are nearly always the same. “When does the teardown run?” After the test, also a failed one, in the opposite order, but not if the setup itself failed before the `yield`. “When do you use session scope?” For expensive things that no test changes. “How do you find a test that depends on others?” Random order, and then look at wide scopes. If you can tell of a leaking fixture that you have found yourself, tell it. It is worth more than a definition."],
      c: ["key","Name, dependencies, scope, cleanup. And one story about state that leaked."], on: ["test"], o: {"mem":{"l":"“What is a fixture?”","c":["“When do you use session scope?”","expensive and never changed","server yes, cart no"],"hl":[2]}},
      f: [["test","mem","good","expensive and never changed"]], note: "pytest --setup-show shows which fixture is built when", m: ["“When do you use session scope?”","expensive and never changed","server yes, cart no"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["A test names what it needs. A fixture builds one thing, hands it over with `yield` and cleans up afterwards, in the opposite order. Its scope is as wide as possible for what is expensive and unchanged, and one test for everything that is changed. Factories keep the reason for a test inside the test. Shared fixtures live in the `conftest.py` nearest to their users.",
          "Be sparing with `autouse`, and write a needed order as a parameter. If a test fails only in company, look for shared state. If a test needs seven fixtures, look at the code it tests. And before you write a fixture, ask whether a function would do. In the next lesson one test becomes many: with parameters, with marks and with a small plugin of our own."],
      c: ["key","One fixture, one thing, one cleanup. Share what is expensive, never what changes."], on: ["fixture"], o: {"mem":{"l":"The rules","c":["a new thing the tests need","cleanup, expensive or shared?","fixture; otherwise a function"],"hl":[2]}},
      f: [["fixture","mem","good","cleanup, expensive or shared?"]], note: "pytest --fixtures-per-test -v   # who builds what, and where it is defined", m: ["a new thing the tests need","cleanup, expensive or shared?","fixture; otherwise a function"],
      table: [["You want","You write"],["clean up safely","`yield` in the fixture"],["start only once","`scope=\"session\"`"],["many variants of an object","a factory as fixture"],["only the effect","`@pytest.mark.usefixtures(\"…\")`"],["another value in one folder","the same name in its `conftest.py`"]] },
  ],
  code: { title: 'PYTHON', name: "mini_fixtures.py", src: `import inspect

FIXTURES = {}

def fixture(scope="function"):
    def register(func):
        FIXTURES[func.__name__] = (func, scope)
        return func
    return register

class Runner:
    """The heart of pytest's fixtures: names, a cache per scope, generators for the cleanup."""
    def __init__(self):
        self.stacks = {"session": {}, "function": {}}              # scope -> name -> (value, generator)

    def value(self, name):
        func, scope = FIXTURES[name]
        store = self.stacks[scope]
        if name not in store:
            args = [self.value(p) for p in inspect.signature(func).parameters]    # dependencies first
            result = func(*args)
            generator = result if inspect.isgenerator(result) else None
            store[name] = (next(generator) if generator else result, generator)
        return store[name][0]

    def finish(self, scope):
        store = self.stacks[scope]
        while store:
            name, (_, generator) = store.popitem()                 # last in, first out
            if generator:
                next(generator, None)

    def run(self, *tests):
        for test in tests:
            try:
                test(*[self.value(p) for p in inspect.signature(test).parameters])
                print(f"    {test.__name__}: passed")
            except AssertionError:
                print(f"    {test.__name__}: FAILED")
            finally:
                self.finish("function")
        self.finish("session")

@fixture("session")
def server():
    print("start server")
    yield "server"
    print("stop server")

@fixture()
def db(server):
    print("  open db")
    yield []
    print("  close db")

@fixture()
def cart(db):
    db.append("cart")
    return db

def test_same_object(cart, db):
    assert cart is db

def test_wrong(cart):
    assert len(cart) == 2                                          # fails, the cleanup runs all the same

Runner().run(test_same_object, test_wrong)`, out: `start server
  open db
    test_same_object: passed
  close db
  open db
    test_wrong: FAILED
  close db
stop server
` },
  codes: [{ title: 'PYTHON', name: "rollback.py", lib: "pytest", src: `import pathlib, tempfile, pytest

TESTS = '''
import sqlite3, pytest

@pytest.fixture(scope="session")
def engine():
    print("start: create tables")
    connection = sqlite3.connect(":memory:", isolation_level=None)
    connection.execute("CREATE TABLE customer (name TEXT, blocked INT)")
    yield connection
    connection.close()
    print("stop")

@pytest.fixture
def db(engine):
    engine.execute("BEGIN")
    yield engine
    engine.rollback()

@pytest.fixture
def make_customer(db):
    def make(name="Ann", blocked=False):
        db.execute("INSERT INTO customer VALUES (?, ?)", (name, blocked))
        return name
    return make

def count(db):
    return db.execute("SELECT count(*) FROM customer").fetchone()[0]

def test_two_customers(db, make_customer):
    make_customer(); make_customer("Bob", blocked=True)
    assert count(db) == 2

def test_starts_empty(db):
    assert count(db) == 0

def test_without_setup(nobody_knows_this):
    pass
'''

class Report:                                      # a tiny plugin instead of the normal output
    def pytest_runtest_logreport(self, report):
        if report.when == "call" or report.failed:
            print(f"  {report.nodeid.split('::')[-1]}: {report.when} {report.outcome}")

with tempfile.TemporaryDirectory() as folder:
    file = pathlib.Path(folder, "test_shop.py")
    file.write_text(TESTS, encoding="utf-8")
    code = pytest.main(["-s", "-p", "no:terminal", "-p", "no:cacheprovider", str(file)], plugins=[Report()])
print(code.name)`, out: `start: create tables
  test_two_customers: call passed
  test_starts_empty: call passed
  test_without_setup: setup failed
stop
TESTS_FAILED
` }, { title: 'PYTHON', name: "conftest.py", norun: true, src: `import pytest

@pytest.fixture(scope="session")
def server():
    """The shop server, started once per run (with xdist: once per worker)."""
    with start_server() as server:
        yield server

@pytest.fixture(autouse=True)
def no_network(monkeypatch):
    """No test may talk to the internet by accident."""
    def refuse(*args, **kwargs):
        raise RuntimeError("network is switched off in tests")
    monkeypatch.setattr("socket.socket.connect", refuse)

@pytest.fixture
def make_order(db):
    """make_order(lines=3, paid=True) saves an order and deletes it afterwards."""
    made = []
    def make(lines=1, paid=False):
        order = Order(lines=[Line("lamp", 1)] * lines, paid=paid)
        db.add(order)
        made.append(order)
        return order
    yield make
    for order in reversed(made):
        db.delete(order)` }],
  quiz: [["A fixture starts a server and then logs in, before its `yield`. The login fails. What happens to the server?",["pytest stops it in the teardown","It keeps running, since the second half never runs","The fixture is started again"],1,"There is no `yield` reached, so nothing to continue. Two fixtures would have solved it."],["A session fixture asks for `tmp_path`. What does pytest say?",["Nothing, it works","It makes tmp_path a session fixture","ScopeMismatch, since tmp_path lives shorter"],2,"A wide fixture may only use others that live at least as long. Take `tmp_path_factory`."],["`cart` and the test both ask for `db`. What do they get?",["The same object","Two equal objects","A copy for the test"],0,"Within its scope a fixture is built once and stored."]],
  cheat: ["A test names its fixtures as parameters. pytest builds the dependencies first, each one once per scope.","Before `yield` is setup, after it teardown. It runs after failed tests too, in the opposite order.","If the setup fails before the `yield`, this fixture is not cleaned. One fixture, one thing.","Scopes: `function`, `class`, `module`, `package`, `session`. A wide one cannot use a narrower one: ScopeMismatch.","Never share what tests change. Share server and tables, give each test its own transaction.","A factory fixture returns a function with defaults: `make_customer(blocked=True)`.","`conftest.py` serves its folder and all below, without an import. The nearest fixture wins and may override.","`pytest --setup-show` shows the order, `--fixtures-per-test` the origin, `@pytest.mark.usefixtures` asks for the effect only."],
}),
/* == end pytest-fixtures == */
/* == parametrize-marks == */
'parametrize-marks': lesson({
  min: 28,
  learn: ["Turn one test into many cases, each with its own result","Give cases readable names, marks and reasons","Send parameters through a fixture with `indirect`","Tell `skip`, `skipif` and `xfail` apart, and keep them honest","Register markers and choose tests with `-m` and `-k`","Write a small plugin with hooks"],
  met: ["Input", "Operation", "Result"],
  boxes: [["cases","Cases","table","input and expected value"],["collect","Collection","search","one function, many items"],["mark","Marks","tag","slow, skip, xfail"],["plugin","Plugin","gear","hooks: pytest_…"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "A loop in the test", h: "What does a loop hide?", 
      p: ["Shipping is free from 50 euros, costs 4.99 below that, and an empty cart is refused. Somebody writes a test with a list of six carts and a `for` loop. The third one is wrong. The test stops there, and the report says `assert 0 == 4.99`. Which cart was it? And what about the fourth, fifth and sixth? They were never tried. You repair the third, start again, and find the next one. The loop has packed six questions into one answer.",
          "Six copied functions would give six answers, but six times the same text, and copies drift apart. pytest offers the middle way: one function and a table of cases. Each line of the table becomes a test of its own, with a name, a result and a place in the report. This lesson is about such tables, about the marks you can attach to tests, and about the hooks with which you extend pytest itself."],
      c: ["key","A loop stops at the first error and hides which case it was. A table gives each case its own result."], on: ["cases"], o: {"mem":{"l":"A loop in the test","c":["six carts in a for loop","the third one fails","cases four to six were never tried"],"hl":[2]}},
      f: [["cases","mem","good","the third one fails"]], note: "for total, price in CASES: assert shipping(total) == price   # better not", m: ["six carts in a for loop","the third one fails","cases four to six were never tried"] },
    { tag: "CONCEPT", n: "parametrize", h: "How does one function become six tests?", 
      p: ["`@pytest.mark.parametrize(\"total, price\", [(10, 4.99), (50, 0), (49.99, 4.99)])` stands above `def test_shipping(total, price)`. The first argument names the parameters, the second gives one tuple per case. While collecting, pytest makes an item from each: `test_shipping[10-4.99]`, `test_shipping[50-0]` and so on. The text in the brackets is the id. Each item gets its own fixtures, its own result, and can be started alone: `pytest \"test_shop.py::test_shipping[50-0]\"`.",
          "With one parameter no tuples are needed: `parametrize(\"word\", [\"a\", \"b\"])`. Two details save time later. The table is read when the file is imported, before any fixture exists, so it must not need a database. And give it a list, not a generator: since pytest 9.1 other iterables than collections are deprecated here, because a generator is empty after the first use. The rest of the test stays as it was."],
      c: ["key","The table is read at collection. Each line becomes a test with an id, its own fixtures and its own result."], on: ["collect"], o: {"mem":{"l":"parametrize","c":["3 tuples","pytest collects the function","test_shipping[10-4.99], [50-0], [49.99-4.99]"],"hl":[2]}},
      f: [["collect","mem","good","pytest collects the function"]], note: "@pytest.mark.parametrize(\"total, price\", [(10, 4.99), (50, 0)])", m: ["3 tuples","pytest collects the function","test_shipping[10-4.99], [50-0], [49.99-4.99]"] },
    { tag: "SOLUTION", n: "Names for the cases", h: "What does test_shipping[cart3-None] mean?", 
      p: ["For numbers and short texts the automatic id is good. For objects pytest can only count: `cart0`, `cart1`, `cart2`. In the report of the night that is worth nothing. With `pytest.param(50, 0, id=\"exactly at the limit\")` a case gets a name that says why it exists. For many cases of the same kind take `ids=` with a list or a function: `ids=lambda cart: f\"{len(cart)} items\"`.",
          "The id is more than decoration. With it you repeat a single case, `--lf` stores it for the next run, and CI compares it with yesterday. So it should be stable: no dates, no memory addresses, no random numbers. Duplicate ids get a number at the end, and in the strict mode of pytest 9 they are an error. A good rule: if you cannot find a name for a case, you do not know why it is in the table, and then it can go."],
      c: ["key","`pytest.param(…, id=\"why this case exists\")`. The name stands in the report and starts a single case."], on: ["cases"], o: {"mem":{"l":"Names for the cases","c":["a Cart object as parameter","pytest cannot name it","cart3; with id= “exactly at the limit”"],"hl":[2]}},
      f: [["cases","mem","good","pytest cannot name it"]], note: "pytest.param(50, 0, id=\"exactly at the limit\")", m: ["a Cart object as parameter","pytest cannot name it","cart3; with id= “exactly at the limit”"] },
    { tag: "TRADE-OFF", n: "A good table", h: "When does a table become a trap?", 
      p: ["A table is right if all lines ask the same question with other values. The body then has two or three lines and no `if`. The trap begins with a parameter such as `should_fail`. Then the body says `if should_fail: with pytest.raises(…)`, and two tests live in one function. Split them: `test_shipping` for the prices and `test_shipping_refuses` for the errors. Each table gets simpler, and the names say more.",
          "The second trap is the calculated expectation: `price = 0 if total >= 50 else 4.99` in the test repeats the code, and with it the mistake. Write the results as plain values, worked out by hand. The third is the pointless mass. Ten values between 1 and 49 check one path ten times. Better are the borders: 0, 49.99, 50, 50.01. Which values are worth it is a topic of the lessons about property-based tests and test design."],
      c: ["warn","An `if` in the body of a parametrized test means: these are two tests."], on: ["cases"], o: {"mem":{"l":"A good table","c":["parametrize(\"total, price, should_fail\")","if in the body","two tables: prices and refusals"],"hl":[2]}},
      f: [["cases","mem","good","if in the body"]], note: "assert shipping(total) == price   # the whole body", m: ["parametrize(\"total, price, should_fail\")","if in the body","two tables: prices and refusals"] },
    { tag: "THEORY", n: "Two decorators", h: "What happens with several tables at once?", 
      p: ["If you put two `parametrize` above a function, pytest forms the product. Three currencies and four amounts give twelve tests. That is right if every combination is really of interest. It grows fast, though: with a third table of five values there are sixty, and each costs time. If only certain combinations matter, write them down as tuples in one table. A mark on a whole class applies to all its methods, and `pytestmark = pytest.mark.parametrize(…)` to a whole module.",
          "There is one more trap in the values themselves. pytest passes the objects of the table directly and does not copy them. If a test appends to a list from the table, the next test that uses the same object finds it changed, for example in a product with a second table. So use tuples and other immutable values, or let the table hold a function that builds the object: `parametrize(\"make_cart\", [empty_cart, full_cart])`."],
      c: ["key","Two tables give the product. The values are not copied, so take immutable ones."], on: ["collect"], o: {"mem":{"l":"Two decorators","c":["3 currencies × 4 amounts","two decorators","12 tests"],"hl":[2]}},
      f: [["collect","mem","good","two decorators"]], note: "@pytest.mark.parametrize(\"currency\", [\"EUR\", \"USD\"]);  @pytest.mark.parametrize(\"total\", [0, 50])", m: ["3 currencies × 4 amounts","two decorators","12 tests"] },
    { tag: "CONCEPT", n: "indirect", h: "How does a parameter reach a fixture?", 
      p: ["Sometimes the parameter is not the value itself but an instruction for a fixture. The test shall run with SQLite and PostgreSQL, and a fixture must open and close the database. With `indirect=True` pytest does not give the value to the test but to the fixture of the same name, as `request.param`. The fixture builds what is needed, yields it and cleans up. The test gets the finished object: `parametrize(\"db\", [\"sqlite\", \"postgres\"], indirect=True)`.",
          "If only some of the names go through a fixture, give a list: `indirect=[\"db\"]`. The alternative is `params=` at the fixture itself. The difference is who decides. With `params` every test that uses the fixture runs in all variants. With `indirect` the single test chooses. A frequent use is a fixture `user` that gets a role: `parametrize(\"user\", [\"admin\", \"guest\"], indirect=True)`. The table holds simple words, the fixture knows how such a user is made."],
      c: ["key","`indirect=True`: the value goes to the fixture as `request.param`, the test gets what the fixture yields."], on: ["cases"], o: {"mem":{"l":"indirect","c":["\"postgres\"","fixture db reads request.param","the test gets an open connection"],"hl":[2]}},
      f: [["cases","mem","good","fixture db reads request.param"]], note: "@pytest.mark.parametrize(\"db\", [\"sqlite\", \"postgres\"], indirect=True)", m: ["\"postgres\"","fixture db reads request.param","the test gets an open connection"] },
    { tag: "CONCEPT", n: "skip and skipif", h: "When may a test be left out?", 
      p: ["`@pytest.mark.skip(reason=\"…\")` leaves a test out, always. `@pytest.mark.skipif(sys.platform == \"win32\", reason=\"needs fork\")` does it under a condition that is known at collection. Inside a test or a fixture there is `pytest.skip(\"no Docker here\")`, if you find out only at run time. And `pytest.importorskip(\"numpy\")` skips a file whose library is missing. In a table a mark can be attached to one line: `pytest.param(…, marks=pytest.mark.skip(…))`.",
          "A skipped test tests nothing, but the line in CI is green. That is the danger. Say you skip all database tests if the server does not answer. One day the server in CI is configured wrongly, 300 tests are skipped, and nobody notices it for weeks. So the reason must be printed, `-ra` shows it, and in CI a missing service should be an error: `if os.environ.get(\"CI\"): pytest.fail(…)`. An unconditional skip needs a ticket number, or else it stays for ever."],
      c: ["warn","Skipped is not passed. Show the reasons with `-ra`, and let CI fail if a needed service is missing."], on: ["mark"], o: {"mem":{"l":"skip and skipif","c":["Docker is not running","skip in the fixture","300 tests green without having run"],"hl":[2]}},
      f: [["mark","mem","good","skip in the fixture"]], note: "@pytest.mark.skipif(sys.platform == \"win32\", reason=\"needs fork\")", m: ["Docker is not running","skip in the fixture","300 tests green without having run"] },
    { tag: "CONCEPT", n: "xfail", h: "How do I write a test for a known error?", 
      p: ["Someone reports a bug that you cannot repair today. You write the test for it and mark it with `@pytest.mark.xfail(reason=\"#512\", raises=ZeroDivisionError)`. The test runs and is expected to fail. If it does, it counts as `xfailed` and does not disturb the run. So the bug is documented by a program and not only in a ticket. `raises=` says which error is expected; any other is a real failure.",
          "If the test passes unexpectedly, it is called `xpassed`. By default that is no failure, and so nobody notices that the bug is gone. With `strict=True` it becomes one, and you must remove the mark. Set this for the whole project: `strict_xfail = true`, or the strict mode of pytest 9, which switches on this and other checks together. For a flaky test, one that sometimes fails, xfail is the wrong tool. It only hides that you do not know the reason."],
      c: ["key","xfail runs the test and expects the error. With `strict` an unexpected success is a failure."], on: ["mark"], o: {"mem":{"l":"xfail","c":["bug #512 is repaired","the xfail test passes","strict: FAILED, please remove the mark"],"hl":[2]}},
      f: [["mark","mem","good","the xfail test passes"]], note: "@pytest.mark.xfail(reason=\"#512\", raises=ZeroDivisionError, strict=True)", m: ["bug #512 is repaired","the xfail test passes","strict: FAILED, please remove the mark"],
      table: [["Mark","Runs?","Meaning"],["`skip`","no","does not make sense here"],["`skipif`","depends","not on this system"],["`xfail`","yes","known error, expected to fail"],["`xfail(run=False)`","no","would crash the process"]] },
    { tag: "CONCEPT", n: "Your own marks", h: "How do I start only the fast tests?", 
      p: ["A mark is a label: `@pytest.mark.slow`. It does nothing alone, but you can choose with it. `pytest -m \"not slow\"` leaves out the slow ones, `-m \"db and not slow\"` combines. `-k \"shipping and not refuses\"` searches in the names instead. Many teams have three groups: everything without a mark runs at each save, `db` needs a service, and `slow` runs in CI. Marks can carry arguments, `@pytest.mark.timeout(5)`, which a fixture or a plugin reads.",
          "A slip such as `@pytest.mark.solw` would silently make a new label, and the test would run in the wrong group. So register your marks in the configuration: `markers = [\"slow: takes longer than a second\"]` below `[tool.pytest]` (pytest 9; before `[tool.pytest.ini_options]`). With `strict_markers = true` an unknown one is an error. `pytest --markers` lists all of them with their descriptions, which serves as documentation for the team."],
      c: ["key","Marks are labels to choose by: `-m \"not slow\"`. Register them, and let unknown ones be errors."], on: ["mark"], o: {"mem":{"l":"Your own marks","c":["@pytest.mark.solw","strict_markers = true","error at collection, not a wrong group"],"hl":[2]}},
      f: [["mark","mem","good","strict_markers = true"]], note: "markers = [\"slow: takes longer than a second\", \"db: needs PostgreSQL\"]", m: ["@pytest.mark.solw","strict_markers = true","error at collection, not a wrong group"] },
    { tag: "VERSION", n: "subtests", h: "And if the cases are known only at run time?", v: "Pytest 9.0", 
      p: ["A table must be ready at collection. Sometimes the cases come only later: all products from a fixture, all files in an archive that the test itself has unpacked. For this pytest 9.0 has the fixture `subtests`, which was a plugin before. `with subtests.test(msg=\"price\", product=p.name):` surrounds a check. If it fails, the failure is noted with its label, and the loop goes on. At the end the test counts as failed, and the report shows each failed part.",
          "Subtests do not replace tables. They share the fixtures and the state of the one test, they cannot be started alone, and `--lf` knows only the whole test. If the cases are known beforehand, take `parametrize`. A second good use is one expensive result with many independent checks: status, header and body of a single response. unittest has had the same as `self.subTest(…)` for a long time, and pytest now understands this one too."],
      c: ["key","`parametrize` for cases known beforehand, `subtests` for those found at run time."], on: ["collect"], o: {"mem":{"l":"subtests","c":["for p in catalogue:","with subtests.test(product=p.name)","all failures are reported, not only the first"],"hl":[2]}},
      f: [["collect","mem","good","with subtests.test(product=p.name)"]], note: "with subtests.test(product=p.name): assert p.price > 0", m: ["for p in catalogue:","with subtests.test(product=p.name)","all failures are reported, not only the first"] },
    { tag: "CONCEPT", n: "Hooks", h: "How can I change pytest itself?", 
      p: ["pytest is made of plugins, and each step of a run calls hooks: functions with fixed names that begin with `pytest_`. Put one into your `conftest.py`, and it is called too. `pytest_addoption(parser)` adds an option. `pytest_collection_modifyitems(config, items)` gets the list of all collected tests and may sort it, shorten it or add marks. `pytest_runtest_makereport` sees each result. As with fixtures you name only the arguments you need.",
          "A classic: slow tests shall run only on request. `pytest_addoption` adds `--slow`. In `pytest_collection_modifyitems` you walk through the items, and those with `item.get_closest_marker(\"slow\")` get a skip mark if the option is missing. That is ten lines. With `pytest_generate_tests(metafunc)` you can even create the table by program, for example one case for each JSON file in a folder. Hooks are powerful and invisible, so keep them few and write a sentence above each."],
      c: ["key","Functions named `pytest_…` in conftest.py are hooks. pytest calls them at fixed points of the run."], on: ["plugin"], o: {"mem":{"l":"Hooks","c":["pytest without --slow","pytest_collection_modifyitems","tests marked slow get a skip"],"hl":[2]}},
      f: [["plugin","mem","good","pytest_collection_modifyitems"]], note: "def pytest_collection_modifyitems(config, items): ...", m: ["pytest without --slow","pytest_collection_modifyitems","tests marked slow get a skip"] },
    { tag: "CASE", n: "A plugin for all projects", h: "How do three projects get the same hooks?", 
      p: ["The hooks for `--slow` and the fixture `no_network` are useful in three repositories. Copying `conftest.py` means three versions within a year. Make a package instead: the module `pytest_shop.py` with hooks and fixtures, and in its `pyproject.toml` an entry point in the group `pytest11`. After the installation pytest finds it by itself, in each project. The name of the group is historical and must be written exactly so.",
          "Plugins are tested with pytest too. The built-in plugin `pytester` provides a fixture of the same name: it writes a small test file, runs pytest on it and lets you check the numbers, `result.assert_outcomes(passed=1, skipped=1)`. Before you write something, look whether it exists: there are more than a thousand plugins. But each one is a dependency that must keep up with new versions of pytest. `pytest --trace-config` shows what is loaded, and `-p no:name` switches one off."],
      c: ["key","A package with an entry point in the group `pytest11` is a plugin. Test it with `pytester`."], on: ["plugin"], o: {"mem":{"l":"A plugin for all projects","c":["pytest_shop is installed","entry point pytest11","--slow and no_network exist in every project"],"hl":[2]}},
      f: [["plugin","mem","good","entry point pytest11"]], note: "[project.entry-points.pytest11];  shop = \"pytest_shop\"", m: ["pytest_shop is installed","entry point pytest11","--slow and no_network exist in every project"] },
    { tag: "INTERVIEW", n: "“skip or xfail?”", h: "Which questions come about this?", 
      p: ["The most frequent one is about the difference. “`skip` does not run the test, because it makes no sense here, such as a Unix test on Windows. `xfail` runs it and expects a failure, because the bug is known. With `strict` I notice when the bug has gone.” Whoever adds that skipped tests make the line green although nothing was checked has understood the danger and not only the words.",
          "The second is: “How do you test ten inputs?” Not only “with parametrize”, but also: with ids that give the reason, borders instead of any ten numbers, errors in a table of their own, results written by hand. The third concerns the size: “Your suite takes twenty minutes, what do you do?” Marks to separate fast from slow are the first answer, and the last lesson of this module gives the others. For seniors there is often: “Have you written a plugin?” The option `--slow` is a good small example."],
      c: ["key","skip: does not make sense here. xfail: known bug. And: green does not mean that it ran."], on: ["mark"], o: {"mem":{"l":"“skip or xfail?”","c":["“Why is the suite green?”","-ra shows 300 skipped","nobody had started the database"],"hl":[2]}},
      f: [["mark","mem","good","-ra shows 300 skipped"]], note: "pytest -ra   # a short reason for everything that did not simply pass", m: ["“Why is the suite green?”","-ra shows 300 skipped","nobody had started the database"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["Several inputs for the same question: a table with `parametrize`. Each line gets an id that says why it exists. No `if` in the body, no calculated results, no mutable values. If the cases appear only at run time, take `subtests`. If a parameter needs building and cleaning, send it through a fixture with `indirect`.",
          "Marks sort tests into groups. Register them and let unknown ones fail. Skip only with a reason and look at the skipped ones; write xfail with a ticket number and `strict`. If you need a rule for all tests, write a hook in `conftest.py`, and if several projects need it, a plugin. pytest 9 has a strict mode that switches on the sensible checks together; use it in new projects. The next lesson is about the parts of a test that are not real: mocks and other doubles."],
      c: ["key","One question, one table, one name per case. And honest marks."], on: ["cases"], o: {"mem":{"l":"The rules","c":["a new input to check","same question?","a line in the table; otherwise a new test"],"hl":[2]}},
      f: [["cases","mem","good","same question?"]], note: "[tool.pytest];  strict = true   # pytest 9", m: ["a new input to check","same question?","a line in the table; otherwise a new test"],
      table: [["You want","You write"],["many inputs","`@pytest.mark.parametrize`"],["a name for a case","`pytest.param(…, id=\"…\")`"],["parameter for a fixture","`indirect=True`"],["known bug","`xfail(reason=…, strict=True)`"],["only fast tests","`pytest -m \"not slow\"`"]] },
  ],
  code: { title: 'PYTHON', name: "mini_parametrize.py", src: `import itertools

def parametrize(names, cases):
    names = [n.strip() for n in names.split(",")]
    def mark(func):
        func.__dict__.setdefault("tables", []).append((names, cases))
        return func
    return mark

def param(*values, id=None):
    return {"values": values, "id": id}

def collect(func):
    """One function with tables becomes many items: (name, arguments)."""
    tables = []
    for names, cases in func.tables:
        lines = []
        for case in cases:
            case = case if isinstance(case, dict) else param(*(case if len(names) > 1 else [case]))
            label = case["id"] or "-".join(map(str, case["values"]))
            lines.append((label, dict(zip(names, case["values"], strict=True))))
        tables.append(lines)
    for combination in itertools.product(*tables):                 # several tables: every combination
        label = "-".join(name for name, _ in combination)
        yield f"{func.__name__}[{label}]", {k: v for _, args in combination for k, v in args.items()}

def shipping(total):
    if total <= 0:
        raise ValueError("empty cart")
    return 0 if total > 50 else 4.99                               # the mistake: > instead of >=

@parametrize("total, price", [(10, 4.99), param(50, 0, id="exactly at the limit"), (50.01, 0)])
def test_shipping(total, price):
    assert shipping(total) == price

@parametrize("currency", ["EUR", "USD"])
@parametrize("total", [0, 50])
def test_product(total, currency): ...

for name, args in collect(test_shipping):
    try:
        test_shipping(**args)
        print("passed", name)
    except AssertionError:
        print("FAILED", name)
print(*[name for name, _ in collect(test_product)], sep="\\n")`, out: `passed test_shipping[10-4.99]
FAILED test_shipping[exactly at the limit]
passed test_shipping[50.01-0]
test_product[0-EUR]
test_product[0-USD]
test_product[50-EUR]
test_product[50-USD]
` },
  codes: [{ title: 'PYTHON', name: "slow_option.py", lib: "pytest", src: `import pathlib, tempfile, pytest

TESTS = '''
import pytest

@pytest.fixture
def user(request):
    return {"name": "Ann", "role": request.param}

@pytest.mark.parametrize("user, allowed", [("admin", True), ("guest", False)], indirect=["user"])
def test_delete(user, allowed):
    assert (user["role"] == "admin") == allowed

@pytest.mark.slow
def test_everything(): ...

@pytest.mark.xfail(reason="#512", raises=ZeroDivisionError, strict=True)
def test_average_of_nothing():
    sum([]) / len([])

@pytest.mark.xfail(reason="#98", strict=True)
def test_already_repaired(): ...
'''

class Plugin:
    """The same functions could stand in conftest.py."""
    def pytest_addoption(self, parser):
        parser.addoption("--slow", action="store_true", help="run slow tests too")
    def pytest_configure(self, config):
        config.addinivalue_line("markers", "slow: takes longer than a second")
    def pytest_collection_modifyitems(self, config, items):
        if not config.getoption("--slow"):
            for item in items:
                if item.get_closest_marker("slow"):
                    item.add_marker(pytest.mark.skip(reason="needs --slow"))
    def pytest_runtest_logreport(self, report):
        if report.when == "call" or report.skipped:
            word = ("xfailed" if report.skipped else "xpassed") if hasattr(report, "wasxfail") else report.outcome
            print(f"  {word:8}{report.nodeid.split('::')[-1]}")

with tempfile.TemporaryDirectory() as folder:
    file = pathlib.Path(folder, "test_shop.py")
    file.write_text(TESTS, encoding="utf-8")
    for extra in [], ["--slow", "-k", "everything"]:
        print("pytest", *extra)
        pytest.main(["-s", "-p", "no:terminal", "-p", "no:cacheprovider", *extra, str(file)], plugins=[Plugin()])`, out: `pytest
  passed  test_delete[admin-True]
  passed  test_delete[guest-False]
  skipped test_everything
  xfailed test_average_of_nothing
  failed  test_already_repaired
pytest --slow -k everything
  passed  test_everything
` }, { title: 'PYTHON', name: "pyproject.toml", norun: true, src: `[tool.pytest]                          # pytest 9; before: [tool.pytest.ini_options]
minversion = "9.0"
testpaths = ["tests"]
addopts = ["-ra"]                      # show the reason for everything that was skipped or xfailed
strict = true                          # unknown marks, xpassed tests, duplicate ids: all errors
markers = [
    "slow: takes longer than a second",
    "db: needs PostgreSQL",
]

[project.entry-points.pytest11]        # only in the package that is a plugin
shop = "pytest_shop"` }],
  quiz: [["A test loops over six cases, and the third fails. What do you know about the last three?",["They are right","Nothing, they were not tried","They fail as well"],1,"The assert ends the function. With `parametrize` each case gets its own result."],["An `xfail` test with `strict=True` passes. What does pytest report?",["passed","xpassed, no failure","FAILED"],2,"The bug is gone, so the mark must go too. Without strict nobody would notice."],["Two `parametrize` decorators with 3 and 4 values. How many tests?",["12","7","4"],0,"Every combination. If only some matter, write them as tuples in one table."]],
  cheat: ["`@pytest.mark.parametrize(\"a, b\", [(1, 2), …])`: each line becomes a test with an id, fixtures and a result of its own.","`pytest.param(…, id=\"reason\", marks=…)` names a case or marks it. No `if` in the body, no calculated results.","Two tables give the product. Values are not copied, so use immutable ones.","`indirect=True` sends the value to the fixture as `request.param`.","`skip`/`skipif`: does not run. `xfail`: runs, expects the known error; with `strict` a success is a failure.","Register marks, `strict = true` (pytest 9). Choose with `-m \"not slow\"` and `-k name`. `-ra` shows reasons.","`subtests.test(…)` (pytest 9) for cases that are found only at run time.","Hooks named `pytest_…` in conftest.py change the run. Entry point group `pytest11` makes a package a plugin."],
}),
/* == end parametrize-marks == */
/* == mocking-deep == */
'mocking-deep': lesson({
  min: 30,
  learn: ["Name the five kinds of doubles and say what each is for","Patch a name where it is looked up, and explain why","Keep mocks honest with `autospec`","Replace time, randomness and the network without tricks","Decide between a fake and a mock","Recognise a test that only repeats the code"],
  met: ["Input", "Operation", "Result"],
  boxes: [["code","Code under test","code","checkout(cart, mailer)"],["double","Double","copy","stub, fake, spy, mock"],["patch","patch","gear","swaps a name for a while"],["real","Real thing","server","mail, time, bank"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "A test that sends mail", h: "How do I test checkout without a customer getting mail?", 
      p: ["`checkout(cart)` calculates the total, charges a card, saves the order and sends a mail. You want to test that a refused card saves no order. But running the function charges a real card, needs the network, takes three seconds, and the bank does not refuse on request. So the test needs something that stands in for the bank: it behaves as the test needs it, and it remembers what was asked of it.",
          "Such a stand-in is called a **test double**, like the stunt double in a film. Python makes it very easy, since every name can be replaced at run time. That is the danger as well. A mock agrees to everything. If you misspell a method, it answers politely, and the test is green while the program is broken. This lesson shows how to use doubles so that a green test still means something."],
      c: ["key","A double stands in for what is slow, expensive or not controllable. It must not agree to nonsense."], on: ["code"], o: {"mem":{"l":"A test that sends mail","c":["checkout(cart) with a refusing bank","the double raises CardRefused","we check: no order was saved"],"hl":[2]}},
      f: [["code","mem","good","the double raises CardRefused"]], note: "def test_refused(): checkout(cart, bank=RefusingBank(), orders=orders)", m: ["checkout(cart) with a refusing bank","the double raises CardRefused","we check: no order was saved"] },
    { tag: "CONCEPT", n: "Five kinds of doubles", h: "Is everything a mock?", 
      p: ["In everyday speech all are called mock, but the words mean different things. A **dummy** only fills a parameter. A **stub** gives fixed answers: this bank always refuses. A **fake** really works, only more simply: a dict in place of the database. A **spy** notes what happened, and the test asks it afterwards. A **mock** in the strict sense knows in advance which calls it expects, and fails by itself if they do not come.",
          "Behind this stands a more important difference. You can check a **state**: after `checkout` there is one order in the store. Or you can check an **interaction**: `mailer.send` was called once with this address. State is the better evidence, since it does not ask how the code got there. Interaction is right if the call itself is the result, as with a mail or a payment. `unittest.mock.Mock` can be stub, spy and dummy at the same time, therefore the confusion."],
      c: ["key","Stub: gives answers. Fake: works more simply. Spy: remembers. Check state where you can."], on: ["double"], o: {"mem":{"l":"Five kinds of doubles","c":["after checkout()","orders.all() == [order] is state, mailer.send.assert_called_once() is interaction","state survives a refactoring"],"hl":[2]}},
      f: [["double","mem","good","orders.all() == [order] is state, mailer.send.assert_called_once() is interaction"]], note: "class RefusingBank: def charge(self, card, amount): raise CardRefused", m: ["after checkout()","orders.all() == [order] is state, mailer.send.assert_called_once() is interaction","state survives a refactoring"],
      table: [["Double","Can do","Example"],["dummy","nothing","`object()` as a logger that is not used"],["stub","fixed answers","a bank that always refuses"],["fake","works, but simply","a repository made of a dict"],["spy","notes the calls","a mailer with a list `sent`"]] },
    { tag: "CONCEPT", n: "What a Mock does", h: "Why can it do everything?", 
      p: ["`Mock()` is an object with two abilities. Each attribute you ask for appears at once and is a Mock itself. And it can be called, notes the arguments, and returns `return_value`, by default a Mock again. So `bank.charge(\"4242\", 90).receipt.number` works without any preparation. With `side_effect` you control more: an exception is raised, a list gives one answer after the other, and a function is called with the same arguments.",
          "Afterwards you ask: `bank.charge.assert_called_once_with(\"4242\", 90)`, `call_count`, `call_args`, `mock_calls`. With `ANY` you say that a value does not matter. `MagicMock` can also do the special methods, such as `len()`, `with` and `[]`, and is what `patch` puts in. `AsyncMock` returns something for `await`. A detail that surprises: the arguments are stored by reference. If the code changes a list after the call, the mock shows the changed list."],
      c: ["key","Every attribute and every call exists. `side_effect`: raise, give in turn, or calculate."], on: ["double"], o: {"mem":{"l":"What a Mock does","c":["bank.charge.side_effect = [Timeout, \"ok\"]","first call, second call","raises Timeout, then returns \"ok\""],"hl":[2]}},
      f: [["double","mem","good","first call, second call"]], note: "bank = Mock();  bank.charge.side_effect = CardRefused(\"no money\")", m: ["bank.charge.side_effect = [Timeout, \"ok\"]","first call, second call","raises Timeout, then returns \"ok\""] },
    { tag: "PROBLEM", n: "The obliging mock", h: "Why is the test green and production broken?", 
      p: ["The test says `mailer.send_mail.assert_called_once()`. In the real class the method was renamed to `send` last week. The code still calls `send_mail`, the mock accepts it, the test is green, and in production there is an AttributeError. The same with arguments: `bank.charge(90)` without a card is fine for a mock. It knows nothing about the class it stands for. The more you replace, the more your tests describe a world that does not exist.",
          "`create_autospec(Mailer, instance=True)` builds a mock from the real class. It has only the attributes of the class, and it checks the signature of each call: `send_mail` gives an AttributeError, too few arguments a TypeError. With `patch` you write `autospec=True`. The weaker `spec=Mailer` checks only the names. Attributes that are created in `__init__` are not visible on the class, and so autospec does not know them; annotate them in a dataclass or set them on the mock by hand."],
      c: ["warn","A bare `Mock()` accepts every slip. Take `create_autospec` or `patch(…, autospec=True)`."], bad: ["double"], o: {"mem":{"l":"The obliging mock","c":["mailer.send_mail(…) after the renaming","Mock() accepts it, autospec looks at the class","AttributeError in the test instead of in production"],"hl":[2]}},
      f: [["double","mem","bad","Mock() accepts it, autospec looks at the class"]], note: "mailer = create_autospec(Mailer, instance=True)", m: ["mailer.send_mail(…) after the renaming","Mock() accepts it, autospec looks at the class","AttributeError in the test instead of in production"] },
    { tag: "THEORY", n: "Patch where it is looked up", h: "Why does my patch have no effect?", 
      p: ["`shop.py` begins with `from mail import send`. The test patches `\"mail.send\"`, and still the real mail goes out. The import has made a second name: `shop.send` and `mail.send` point to the same function. `patch` does not change the function, it changes where one name points. If you turn `mail.send`, `shop.send` still points to the old one. And `checkout` looks for `send` in its own module.",
          "So the rule is: patch the name in the module that uses it, `\"shop.send\"`. If the code says `import mail` and calls `mail.send(…)`, the name is looked up in `mail` at each call, and then `\"mail.send\"` is right. Think of the line that makes the call: which name does it look up, and in which namespace? There it must be swapped. The same thought explains why a default value such as `def f(now=time.time)` cannot be patched: it was evaluated at the definition."],
      c: ["key","Patch the name where the code looks it up, not where the function was defined."], on: ["patch"], o: {"mem":{"l":"Patch where it is looked up","c":["shop.py: from mail import send","patch(\"mail.send\") turns the wrong name","patch(\"shop.send\")"],"hl":[2]}},
      f: [["patch","mem","good","patch(\"mail.send\") turns the wrong name"]], note: "with patch(\"shop.send\", autospec=True) as send: checkout(cart)", m: ["shop.py: from mail import send","patch(\"mail.send\") turns the wrong name","patch(\"shop.send\")"],
      table: [["The code says","You patch"],["`from mail import send` … `send()`","`\"shop.send\"`"],["`import mail` … `mail.send()`","`\"mail.send\"`"],["`self.mailer.send()`","nothing: pass a double"]] },
    { tag: "CONCEPT", n: "patch in detail", h: "How long does the swap last?", 
      p: ["`patch` replaces an attribute and puts the old one back afterwards, also after an error. As a `with` block it applies inside the block, as a decorator during the test. Several decorators are applied from the bottom up, so the lowest one is the first parameter, which is a classic for confusion. `patch.object(shop, \"send\")` takes the object and not a text, so a renaming tool finds it. `patch.dict(os.environ, {\"DEBUG\": \"1\"})` changes a dict for a while.",
          "pytest has `monkeypatch` for the same purpose: `monkeypatch.setattr(shop, \"send\", fake)`, `setenv`, `delenv`, `chdir`. It creates no mock but puts in what you give it, and it cleans up at the end of the test. For values and simple functions this is clearer. For calls you want to check, use `patch` with autospec, or the plugin pytest-mock, whose fixture `mocker` saves the nesting. Never swap by simple assignment, `shop.send = fake`: nobody turns it back."],
      c: ["key","`patch` and `monkeypatch` restore the old value, always. An assignment does not."], on: ["patch"], o: {"mem":{"l":"patch in detail","c":["monkeypatch.setenv(\"DEBUG\", \"1\")","the test ends or fails","the environment is as before"],"hl":[2]}},
      f: [["patch","mem","good","the test ends or fails"]], note: "monkeypatch.setattr(shop, \"send\", sent.append)", m: ["monkeypatch.setenv(\"DEBUG\", \"1\")","the test ends or fails","the environment is as before"] },
    { tag: "SOLUTION", n: "Pass it in", h: "Must I patch at all?", 
      p: ["Every `patch(\"shop.mail.client.send\")` in a test says something about the code: the dependency is hidden. If `checkout(cart, bank, mailer)` receives its helpers as parameters, the test simply passes others. No text with a path that breaks when a file is moved, no question about the right namespace. This is dependency injection, and in Python it needs no framework: a parameter, perhaps with a sensible default, or an attribute set in `__init__`.",
          "So that both fit, describe what the code needs with a Protocol: `class Mailer(Protocol): def send(self, to: str, text: str) -> None: ...`. The real class and the double both fulfil it, and the type checker reports it if one of them drifts away. That is autospec for the hand-written double. `patch` stays the tool for places you cannot change: old code, a library, `os.environ`. A test that needs five patches is a review comment on the code."],
      c: ["key","What comes in as a parameter need not be patched. A Protocol keeps the real one and the double alike."], on: ["code"], o: {"mem":{"l":"Pass it in","c":["checkout(cart, bank, mailer)","the test passes a fake","no patch, no paths as text"],"hl":[2]}},
      f: [["code","mem","good","the test passes a fake"]], note: "def checkout(cart: Cart, bank: Bank, mailer: Mailer) -> Order: ...", m: ["checkout(cart, bank, mailer)","the test passes a fake","no patch, no paths as text"] },
    { tag: "CONCEPT", n: "Time", h: "How do I test “expires after 30 days”?", 
      p: ["`if datetime.now(UTC) - token.created > timedelta(days=30)` can hardly be tested: you would have to wait a month. The best repair is to let the time come in. Either as a value, `is_expired(token, now)`, which makes the function pure, or as a clock, `now: Callable[[], datetime]`, for objects that need the time again and again. In the test the clock is a small object with a method `tick(days=31)`. No patch, no surprise.",
          "`patch(\"datetime.datetime.now\")` does not work, since `datetime` is written in C and its attributes cannot be set. If the code cannot be changed, libraries such as time-machine or freezegun move the time for everything in the process. With `asyncio` the event loop has its own clock. And never write `time.sleep(1)` into a test in order to see something expire: it is slow and still fails on a loaded machine. Test the borders: just before, exactly at, just after."],
      c: ["key","Let the time come in, as a value or as a clock. Then a month passes in a microsecond."], on: ["real"], o: {"mem":{"l":"Time","c":["is_expired(token, now=created + 30 days)","exactly at the border","the test decides what time it is"],"hl":[2]}},
      f: [["real","mem","good","exactly at the border"]], note: "def is_expired(token, now: datetime) -> bool: return now - token.created > MONTH", m: ["is_expired(token, now=created + 30 days)","exactly at the border","the test decides what time it is"] },
    { tag: "CONCEPT", n: "Randomness", h: "How do I test what is different each time?", 
      p: ["A voucher code comes from `random`, an order number from `uuid4()`. For chance the same holds as for time: let it come in. `def make_code(rng: random.Random)` gets a generator, and the test passes `random.Random(42)`. With the same seed it gives the same sequence. Do not call `random.seed(42)` for the whole process: every other user of `random` then moves the sequence, and the test depends on what ran before.",
          "Better than comparing one exact code is checking the property: ten characters, only allowed ones, no two equal among a thousand. That stays true if somebody changes the algorithm, whereas a fixed expected value breaks. Python guarantees the same sequence for a seed only for `random()` itself, not for methods such as `shuffle` in all versions. For ids pass a function: `new_id=lambda: \"order-1\"`. And for secrets the real code takes `secrets`, never a generator with a seed."],
      c: ["key","Pass in `random.Random(seed)`, and check properties rather than one lucky value."], on: ["real"], o: {"mem":{"l":"Randomness","c":["make_code(random.Random(42))","same seed","same code each time, without touching the global generator"],"hl":[2]}},
      f: [["real","mem","good","same seed"]], note: "def make_code(rng): return \"\".join(rng.choices(ALPHABET, k=10))", m: ["make_code(random.Random(42))","same seed","same code each time, without touching the global generator"] },
    { tag: "TRADE-OFF", n: "Fake or mock?", h: "What is better for a repository?", 
      p: ["With mocks a test for `checkout` looks so: `orders.get.return_value = None`, `orders.add.assert_called_once_with(ANY)`, `orders.commit.assert_called_once()`. It writes down which methods are called in which order. If you turn two calls into one, `add_all`, the behaviour is the same and the test is red. A fake, a class with a dict and the methods `add` and `get`, needs fifteen lines once. Afterwards all tests read like the program: put in, call, look at what is there.",
          "The risk of a fake: it can behave differently from the real one. The dict accepts two orders with the same number, the database does not. The answer is a common test for both, a contract test: the same test function runs with the fake and with the real thing, by a parametrized fixture. In general: a fake for what you own and use often, a stub for a certain answer, a mock for calls that are themselves the result."],
      c: ["key","A fake costs fifteen lines once, and all tests read better. A shared test keeps it honest."], on: ["double"], o: {"mem":{"l":"Fake or mock?","c":["refactoring: add() twice becomes add_all()","mock test red, fake test green","the fake checks results and not steps"],"hl":[2]}},
      f: [["double","mem","good","mock test red, fake test green"]], note: "class FakeOrders: def __init__(self): self.rows = {}", m: ["refactoring: add() twice becomes add_all()","mock test red, fake test green","the fake checks results and not steps"] },
    { tag: "CASE", n: "Do not mock what you do not own", h: "How do I test code that uses a payment library?", 
      p: ["The library `payments` has forty methods, and you use three. If you mock it in fifty tests, you write down fifty times how you believe it behaves. Perhaps the real `charge` returns an object with a status `\"declined\"` and raises nothing at all. All tests are green, and the first refused card counts as paid. The mock has only confirmed your belief. That is the meaning of the rule “do not mock what you do not own”.",
          "Instead put a thin class of your own in front, an adapter: `Bank.charge(card, amount)` returns a receipt or raises `CardRefused`. The program knows only this one, and in the tests you replace it with a fake. The adapter itself is tested for real, against the sandbox of the provider or a recorded answer, with few tests that may be slow. If the library changes, one class changes. This is also the pattern that makes changing the provider possible."],
      c: ["key","Your own thin adapter in front. Fake the adapter, test the adapter itself against the real thing."], on: ["code"], o: {"mem":{"l":"Do not mock what you do not own","c":["payments.charge returns status \"declined\"","the mock was told to raise","all green, and refused cards count as paid"],"hl":[2]}},
      f: [["code","mem","good","the mock was told to raise"]], note: "class StripeBank: def charge(self, card, amount) -> Receipt: ...   # the only place that knows Stripe", m: ["payments.charge returns status \"declined\"","the mock was told to raise","all green, and refused cards count as paid"] },
    { tag: "INTERVIEW", n: "“What do you mock?”", h: "Which answer shows experience?", 
      p: ["“As little as possible, and at the edges.” That is a good beginning. The program’s own logic runs for real, including its own small classes. What is replaced is what is slow, costs money, or cannot be controlled: network, mail, payment, time. “I prefer to pass doubles in rather than to patch, and a fake rather than a mock. If I use a mock, then with autospec.” In four sentences you have named the edge, injection, fakes and honesty.",
          "Then practical questions follow. “The patch has no effect, why?” Wrong namespace; explain it with the two names after `from … import`. “What is the danger of too many mocks?” Tests that repeat the implementation: green although it is broken, and red although it is right. “How do you test a retry?” `side_effect` with a list: two errors and then a success, and in addition a fake `sleep`, so that the test does not wait. This last one is worth practising, it comes often."],
      c: ["key","At the edges, passed in, rather a fake, with autospec. And know why a patch has no effect."], on: ["double"], o: {"mem":{"l":"“What do you mock?”","c":["“How do you test a retry?”","side_effect = [Timeout, Timeout, \"ok\"]","three calls, and sleep is passed in too"],"hl":[2]}},
      f: [["double","mem","good","side_effect = [Timeout, Timeout, \"ok\"]"]], note: "fetch = Mock(side_effect=[TimeoutError, TimeoutError, \"ok\"])", m: ["“How do you test a retry?”","side_effect = [Timeout, Timeout, \"ok\"]","three calls, and sleep is passed in too"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["Replace what lies outside of your program, and let the inside run for real. First pass the double in, and only if that is impossible patch, and then the name where it is looked up. Check the state where there is one, and the call only if the call is the result. Mocks are made from the real class with `create_autospec`, so that slips are noticed.",
          "Time and chance are parameters. For your own interfaces a fake pays off, with a common test against the real one. Do not mock foreign libraries directly but put an adapter in front. And read each test once with this question: could it be green although the program is broken? If it checks only that the mock returns what you told it, delete it. In the next lesson the computer invents the test data itself."],
      c: ["key","Double at the edge, honest through autospec, rather a fake than a mock."], on: ["double"], o: {"mem":{"l":"The rules","c":["a test full of return_value and assert_called","would it notice a bug?","if not, away with it"],"hl":[2]}},
      f: [["double","mem","good","would it notice a bug?"]], note: "create_autospec(Mailer, instance=True)", m: ["a test full of return_value and assert_called","would it notice a bug?","if not, away with it"],
      table: [["Situation","Double"],["needs a certain answer","stub or `side_effect`"],["own repository, many tests","fake with a dict"],["the mail is the result","spy with a list, or autospec mock"],["time and chance","parameter: clock, `random.Random(seed)`"],["foreign library","adapter, and fake the adapter"]] },
  ],
  code: { title: 'PYTHON', name: "where_to_patch.py", src: `import types
from unittest.mock import create_autospec, patch

mail = types.ModuleType("mail")
exec('''
class Mailer:
    def send(self, to: str, text: str) -> None:
        print("  REAL mail to", to)

def send(to, text):
    print("  REAL mail to", to)
''', mail.__dict__)

shop = types.ModuleType("shop")                       # as if shop.py began with: from mail import send
shop.send = mail.send
exec('''
def checkout(customer):
    send(customer, "Thank you")                       # looked up in shop, at every call
''', shop.__dict__)

print("patch mail.send:")
with patch.object(mail, "send"):
    shop.checkout("ann@example.org")

print("patch shop.send:")
with patch.object(shop, "send", autospec=True) as send:
    shop.checkout("ann@example.org")
send.assert_called_once_with("ann@example.org", "Thank you")
print("  nothing sent,", send.call_count, "call noted")
print("restored:", shop.send is mail.send)

mailer = create_autospec(mail.Mailer, instance=True)
mailer.send("ann@example.org", "hi")
for slip in lambda: mailer.send_mail("ann@example.org", "hi"), lambda: mailer.send("hi"):
    try:
        slip()
    except (AttributeError, TypeError) as error:
        print(f"{type(error).__name__}: {error}")`, out: `patch mail.send:
  REAL mail to ann@example.org
patch shop.send:
  nothing sent, 1 call noted
restored: True
AttributeError: Mock object has no attribute 'send_mail'
TypeError: missing a required argument: 'text'
` },
  codes: [{ title: 'PYTHON', name: "retry_fake.py", src: `from datetime import UTC, datetime, timedelta
from unittest.mock import Mock

class Clock:
    """A fake for time: sleep moves the clock, nobody waits."""
    def __init__(self):
        self.now = datetime(2026, 12, 24, tzinfo=UTC)
        self.naps = []
    def __call__(self):
        return self.now
    def sleep(self, seconds):
        self.naps.append(seconds)
        self.now += timedelta(seconds=seconds)

def fetch_with_retry(fetch, *, now, sleep, limit=timedelta(seconds=20)):
    end, pause = now() + limit, 1
    while True:
        try:
            return fetch()
        except TimeoutError:
            if now() + timedelta(seconds=pause) > end:
                raise
            sleep(pause)
            pause *= 2

clock = Clock()
fetch = Mock(side_effect=[TimeoutError, TimeoutError, "price list"])
print(fetch_with_retry(fetch, now=clock, sleep=clock.sleep), fetch.call_count, clock.naps)

clock = Clock()
fetch = Mock(side_effect=TimeoutError("no answer"))
try:
    fetch_with_retry(fetch, now=clock, sleep=clock.sleep)
except TimeoutError as error:
    print("gave up:", error, "after", fetch.call_count, "calls and", sum(clock.naps), "seconds that nobody waited")`, out: `price list 3 [1, 2]
gave up: no answer after 5 calls and 15 seconds that nobody waited
` }, { title: 'PYTHON', name: "test_contract.py", norun: true, src: `import pytest

class FakeOrders:
    def __init__(self):
        self.rows = {}
    def add(self, order):
        if order.id in self.rows:
            raise DuplicateOrder(order.id)       # the fake must be as strict as the database
        self.rows[order.id] = order
    def get(self, order_id):
        return self.rows.get(order_id)

@pytest.fixture(params=["fake", "sql"])
def orders(request):
    if request.param == "fake":
        return FakeOrders()
    return SqlOrders(request.getfixturevalue("db"))

def test_same_id_twice_is_refused(orders):       # runs for both: the contract
    orders.add(Order(1))
    with pytest.raises(DuplicateOrder):
        orders.add(Order(1))

def test_unknown_id_gives_none(orders):
    assert orders.get(99) is None` }],
  quiz: [["shop.py says `from mail import send`. What do you patch?",["`mail.send`","`shop.send`","both, to be sure"],1,"`checkout` looks up the name `send` in its own module. The import has made a second name."],["A method was renamed, and the test with `Mock()` is still green. What would have helped?",["`return_value`","`assert_called_once`","`create_autospec`"],2,"The mock then has only the methods of the real class and checks their signatures."],["Which double suits a repository used by fifty tests?",["A fake with a dict","A Mock with return_value in each test","The production database"],0,"It checks results rather than steps. A shared contract test keeps it honest."]],
  cheat: ["Stub: fixed answers. Fake: works, but simply. Spy: notes calls. Mock: checks calls. Prefer checking the state.","Patch the name where it is looked up: `from mail import send` in shop.py means `patch(\"shop.send\")`.","`create_autospec(Cls, instance=True)` or `patch(…, autospec=True)`: slips in names and arguments are errors.","`side_effect`: an exception is raised, a list gives one after the other, a function is called.","Better than patching: pass it in. A Protocol keeps the real thing and the double alike.","Time and chance are parameters: `now`, a clock, `random.Random(42)`. No `sleep` in tests.","Do not mock what you do not own: thin adapter in front, fake the adapter, test it once for real.","`monkeypatch.setattr / setenv` and `patch` restore the old value; an assignment does not."],
}),
/* == end mocking-deep == */
/* == property-based-testing == */
'property-based-testing': lesson({
  min: 30,
  learn: ["Say what a property is and find one for your own functions","Describe test data with strategies","Read a shrunk counterexample and turn it into a lasting test","Compare a class with a simple model through random steps","Keep such tests fast and repeatable","Know when plain examples are better"],
  met: ["Input", "Operation", "Result"],
  boxes: [["prop","Property","check","true for every input"],["gen","Strategy","shuffle","how the inputs look"],["shrink","Shrinking","filter","the smallest failing case"],["code","Code under test","code","split(total, people)"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The bill for three", h: "Which inputs did I not think of?", 
      p: ["`split(total, people)` divides a bill in cents. The tests say: 90 for 3 gives 30 each, 100 for 4 gives 25 each. All green. Then three friends pay 100 cents, each gets 33, and one cent is missing in the books. Nobody had tried a sum that cannot be divided evenly. That is the weakness of examples: they come from the same head as the code. What the author forgot in one place is forgotten in the other as well.",
          "A **property-based test** does not name inputs. It names a rule that must hold for all of them: “the parts add up to the total”. A library then invents hundreds of inputs, also unpleasant ones, such as zero, huge numbers and empty lists. If one breaks the rule, it looks for the smallest that still does, and shows you this one. In Python the library is called Hypothesis. This lesson uses it and builds a small one, so that you see how it works."],
      c: ["key","An example says: this input, this result. A property says: whatever the input, this holds."], on: ["code"], o: {"mem":{"l":"The bill for three","c":["split(100, 3)","rule: the parts add up to the total","99 is not 100, a cent is missing"],"hl":[2]}},
      f: [["code","mem","good","rule: the parts add up to the total"]], note: "assert sum(split(total, people)) == total", m: ["split(100, 3)","rule: the parts add up to the total","99 is not 100, a cent is missing"] },
    { tag: "CONCEPT", n: "A first test", h: "What does it look like with Hypothesis?", 
      p: ["`@given(total=st.integers(0, 10**6), people=st.integers(1, 50))` stands above `def test_split(total, people)`. The body checks the rule for one pair. At each run Hypothesis calls it a hundred times with other values. `st` is the module `hypothesis.strategies`. A strategy is not a value but a description of values. For pytest it is a single test: one line in the report, however many inputs were tried.",
          "If one fails, the output says `Falsifying example: test_split(total=1, people=2)`. It is not the first input that failed, which was perhaps `total=771203, people=38`, but a simplified one. You can calculate it in your head: 0.5 is rounded to 0, twice 0 is 0, one cent is gone. With `@example(total=100, people=3)` you add inputs that shall always be tried. So known bugs stay in the same place as the rule."],
      c: ["key","`@given` describes the inputs, the body checks the rule for one of them, and it runs a hundred times."], on: ["prop"], o: {"mem":{"l":"A first test","c":["@given(integers, integers)","100 calls","Falsifying example: total=1, people=2"],"hl":[2]}},
      f: [["prop","mem","good","100 calls"]], note: "@given(st.integers(0, 10**6), st.integers(1, 50))", m: ["@given(integers, integers)","100 calls","Falsifying example: total=1, people=2"] },
    { tag: "CONCEPT", n: "Finding properties", h: "How do I test without knowing the result?", 
      p: ["That is the real difficulty, and there are patterns for it. **There and back**: `decode(encode(x)) == x`, for all pairs that save and load. **Invariant**: something stays the same, such as the length and the elements when sorting. **Doing it twice** changes nothing: `clean(clean(text)) == clean(text)`. **Two ways, one result**: the fast version against a slow, obvious one, or the new against the old before a rewrite.",
          "Two more help if nothing else fits. **A changed input has a known effect**: whoever adds a product must not get a lower total. You do not know the total, but you know the relation. And the weakest: **it does not crash**, or only with the errors you have promised. For a parser this is already valuable. Never calculate the expected value with the same formula as the code, since then both make the same mistake. If you find no rule at all, perhaps it is not clear what the function should do."],
      c: ["key","There and back, invariant, twice is like once, two ways, a known relation, no crash."], on: ["prop"], o: {"mem":{"l":"Finding properties","c":["sort(xs)","ordered, and the same elements","complete, without a second sort"],"hl":[2]}},
      f: [["prop","mem","good","ordered, and the same elements"]], note: "assert json.loads(json.dumps(x)) == x", m: ["sort(xs)","ordered, and the same elements","complete, without a second sort"],
      table: [["Pattern","Example"],["there and back","`decode(encode(x)) == x`"],["invariant","the parts add up to the total"],["twice is like once","`clean(clean(t)) == clean(t)`"],["two ways","fast version against the obvious one"],["relation","more goods, never a lower price"],["no crash","only `ParseError`, nothing else"]] },
    { tag: "PROBLEM", n: "A property that is too weak", h: "When does a rule let nonsense through?", 
      p: ["For `sort` somebody writes: “the result is ordered”. A function that always returns an empty list fulfils this perfectly. So one rule is often not enough. The second is “the same elements as before, the same number of times”, `Counter(result) == Counter(xs)`. Only both together describe sorting. For `split` too: the sum alone is also right for `[100, 0, 0]`. The second rule says that no two parts differ by more than one cent.",
          "A good test for your rules: think of the laziest wrong function that still passes. Returns the input unchanged? Returns nothing? Always the same? If you find one, a rule is missing. Mutation testing, two lessons further on, does this by machine. And look at the inputs as well: if your strategy only makes lists without duplicates, the rule about duplicates was never tested. `hypothesis.event(…)` or `--hypothesis-show-statistics` tells you what was really tried."],
      c: ["warn","Ask which lazy function would pass your rule. If there is one, a second rule is missing."], bad: ["prop"], o: {"mem":{"l":"A property that is too weak","c":["“the result is ordered”","def sort(xs): return []","passes; so also compare the elements"],"hl":[2]}},
      f: [["prop","mem","bad","def sort(xs): return []"]], note: "assert Counter(result) == Counter(xs)", m: ["“the result is ordered”","def sort(xs): return []","passes; so also compare the elements"] },
    { tag: "CONCEPT", n: "Strategies", h: "How do I describe an order?", 
      p: ["Small strategies are built into larger ones. `st.lists(st.integers(1, 9), min_size=1)` makes lists, `st.text()` texts from all of Unicode, `st.sampled_from([\"EUR\", \"USD\"])` chooses. `st.none() | st.integers()` allows both. `st.builds(Order, customer=st.text(min_size=1), lines=…)` calls a class with generated arguments, and `st.from_type(Order)` reads them from the annotations. `.map(f)` changes each value: `st.integers().map(lambda n: 2 * n)` gives only even numbers.",
          "If parts depend on each other, such as an end after the start, write a function with `@st.composite`. It gets `draw` and draws one value after the other: `start = draw(st.dates())`, then `end = draw(st.dates(min_value=start))`. Hypothesis does not choose evenly. It likes borders, zero, empty texts, duplicates and strange characters, as errors sit there. So it often finds in a hundred attempts what a million evenly drawn numbers would miss."],
      c: ["key","Strategies are building blocks: `lists`, `builds`, `|`, `.map`, and `composite` for dependent parts."], on: ["gen"], o: {"mem":{"l":"Strategies","c":["end must not be before start","draw start first, then end from start on","only valid periods"],"hl":[2]}},
      f: [["gen","mem","good","draw start first, then end from start on"]], note: "st.lists(st.sampled_from([\"lamp\", \"chair\"]), min_size=1, max_size=5)", m: ["end must not be before start","draw start first, then end from start on","only valid periods"] },
    { tag: "TRADE-OFF", n: "Filter or build?", h: "Why does Hypothesis complain about my filter?", 
      p: ["You need two different numbers. `assume(a != b)` in the body, or `.filter(…)` at the strategy, throws unsuitable inputs away. That is fine as long as few are thrown away. If you demand a sorted list with a filter, nearly all are wrong, and Hypothesis stops with the health check `filter_too_much`. In the time in which it looks for suitable inputs it does not test.",
          "Better build the right thing at once. A sorted list: `st.lists(st.integers()).map(sorted)`. An even number: draw any one and double it. Different numbers: `st.lists(…, unique=True, min_size=2, max_size=2)`. A valid tax number: draw the digits and calculate the check digit. Behind this is a general thought: generating is easier than checking. And do not make the strategy too tame. If you leave out empty texts because they are annoying, you hide the very bug you were looking for."],
      c: ["key","Filter only the rare exception. Otherwise build the input so that it is right."], on: ["gen"], o: {"mem":{"l":"Filter or build?","c":["lists(integers()).filter(is_sorted)","almost everything is thrown away",".map(sorted) hits every time"],"hl":[2]}},
      f: [["gen","mem","good","almost everything is thrown away"]], note: "st.lists(st.integers()).map(sorted)", m: ["lists(integers()).filter(is_sorted)","almost everything is thrown away",".map(sorted) hits every time"] },
    { tag: "THEORY", n: "Shrinking", h: "How does 771203 become 1?", 
      p: ["The first input that fails is usually large and full of accidents. A list of forty numbers says little about the reason. So Hypothesis begins to simplify: leave out half of the list, leave out single elements, make numbers smaller, replace letters by “a”. After each attempt it runs the test again. If it still fails, the smaller input is the new starting point. If not, the step is taken back. When no step works any more, you see the result.",
          "What is left contains only what is needed for the error, and often it names the reason. `[0, 0]` means: duplicates. `\"\"` means: the empty case. `\"ß\"` means: upper case makes two letters of it. Older tools needed a shrinking function for each type. Hypothesis simplifies the sequence of choices from which the value was built. Therefore it works for your own strategies as well, and a simplified value always obeys the rules by which it was built."],
      c: ["key","Make it smaller, run again, keep it if it still fails. What remains shows the reason."], on: ["shrink"], o: {"mem":{"l":"Shrinking","c":["a list of 40 numbers fails","leave out, make smaller, try again","[0, 0]: it is the duplicates"],"hl":[2]}},
      f: [["shrink","mem","good","leave out, make smaller, try again"]], note: "Falsifying example: test_unique(xs=[0, 0])", m: ["a list of 40 numbers fails","leave out, make smaller, try again","[0, 0]: it is the duplicates"] },
    { tag: "CASE", n: "A real find", h: "What turns up in ordinary code?", 
      p: ["A shop makes a key from a name: `key = name.upper().lower()`, and compares keys to find duplicate customers. The rule is: `key(name) == key(name.lower())`. It looks harmless, and with Ann and Bob it is right. Hypothesis tries all of Unicode and shows after a moment a name with a German “ß”: `\"ß\".upper()` is `\"SS\"`, and from this `lower` makes `\"ss\"`. Two spellings of one customer get different keys.",
          "The answer is not always “repair the code”. There are three possibilities. The code is wrong: here `casefold()` is right, which was made for comparing. The rule is wrong: perhaps you demanded something that nobody needs. Or the input can never occur: then the strategy is too wide, and the check at the border should be written down. Each of the three teaches something. That is why teams report that such tests often find gaps in the specification and not only in the code."],
      c: ["key","A counterexample means: code wrong, rule wrong, or input not permitted. Decide which it is."], on: ["code"], o: {"mem":{"l":"A real find","c":["name = \"ß\"","upper gives SS, lower gives ss","two keys for one customer; casefold() repairs it"],"hl":[2]}},
      f: [["code","mem","good","upper gives SS, lower gives ss"]], note: "assert key(name) == key(name.lower())", m: ["name = \"ß\"","upper gives SS, lower gives ss","two keys for one customer; casefold() repairs it"] },
    { tag: "SOLUTION", n: "Compare with a model", h: "How do I test something with a state?", 
      p: ["A cache, a cart, a file system: here the error does not lie in one call but in the order of several. The idea: do the same random steps with the real thing and with a model that is so simple that it is obviously right. For a cache with 1000 fast lines of code, a dict and a list are enough as a model. After each step both must give the same answer. If they differ, shrinking finds the shortest sequence of steps.",
          "In Hypothesis you write a class based on `RuleBasedStateMachine`. Methods with `@rule(key=…)` are the possible steps, `@invariant()` is checked after each one, and `@precondition` says when a step is allowed. The result reads like a small program: put a, put b, get a, put c, get a. The second program below builds this by hand and finds a typical error in an LRU cache. Such tests have found bugs in databases that had been in use for years."],
      c: ["key","Random steps, once in the real thing and once in a simple model. After each step both agree."], on: ["prop"], o: {"mem":{"l":"Compare with a model","c":["put a, put b, get a, put c, get a","cache says None, model says 1","reading did not refresh a"],"hl":[2]}},
      f: [["prop","mem","good","cache says None, model says 1"]], note: "class CacheMachine(RuleBasedStateMachine): @rule(key=keys) ...", m: ["put a, put b, get a, put c, get a","cache says None, model says 1","reading did not refresh a"] },
    { tag: "CONCEPT", n: "Repeatable", h: "Is a test with random values not flaky?", 
      p: ["The fear is justified: today green, tomorrow red, although nobody has changed anything. But the red one is then a real error that was there all the time. Hypothesis stores each failing input in the folder `.hypothesis` and tries it first at the next run. So a red test stays red until it is repaired. For CI, where the folder is missing, it prints the input, and you put it into the code as `@example(…)`. From then on it is an ordinary test.",
          "Whoever wants the same inputs in each CI run sets `derandomize=True` in a profile, and lets a nightly job search with other values and `max_examples=5000`. Profiles are registered in `conftest.py` with `settings.register_profile(\"nightly\", …)`. The `deadline` of 200 milliseconds per input can fail on a slow machine; set it higher or to None. Really flaky it becomes only if your code itself uses time or chance. Then Hypothesis reports that the same input gave different results."],
      c: ["key","Failing inputs are stored and tried first. For good, put them into `@example`."], on: ["shrink"], o: {"mem":{"l":"Repeatable","c":["red in CI: total=1, people=2","@example(total=1, people=2)","tried at every run from now on"],"hl":[2]}},
      f: [["shrink","mem","good","@example(total=1, people=2)"]], note: "settings.register_profile(\"ci\", derandomize=True)", m: ["red in CI: total=1, people=2","@example(total=1, people=2)","tried at every run from now on"] },
    { tag: "TRADE-OFF", n: "Limits", h: "When are plain examples better?", 
      p: ["Properties do not replace examples. `assert shipping(50) == 0` tells the reader more than any rule, and it checks the exact number that the business has decided on. Good is both together: two or three examples to understand, one property for the width. For code that mainly calls others, a controller or a form, there is hardly a rule, and there examples and integration tests are better.",
          "Then the cost. A hundred calls per test mean that each one must be fast. So test the pure function and not the way through the database. pytest fixtures with function scope are built once for all hundred calls and not each time; Hypothesis reports this as a health check, since the state would leak from one input into the next. Build such things in the body. And the first property in a project takes half a day, since you must learn to think in rules. After the third it goes quickly."],
      c: ["key","Examples explain, properties search. Best for pure functions with clear rules."], on: ["gen"], o: {"mem":{"l":"Limits","c":["a parser, a price calculation, a codec","clear rules, fast","properties; a controller: examples"],"hl":[2]}},
      f: [["gen","mem","good","clear rules, fast"]], note: "two examples for the reader + one property for the width", m: ["a parser, a price calculation, a codec","clear rules, fast","properties; a controller: examples"] },
    { tag: "INTERVIEW", n: "“What is property-based testing?”", h: "Which example convinces?", 
      p: ["Have a small one ready that you can explain in a minute. “For splitting a bill I do not test 90 by 3 but the rule: the parts add up to the total, and no two differ by more than a cent. The library tries hundreds of inputs and shows me the smallest that fails, here one cent for two people.” In this there are property, generating and shrinking, and nobody needs a definition any more.",
          "Then expect: “How do you find properties?” Name three patterns: there and back, invariants, comparison with a slow version. “Are such tests not flaky?” Failing inputs are stored, and I add them as `@example`. “When do you not use it?” Where there is no rule or each call is slow. Seniors are often asked about stateful tests: the comparison with a model. And if you say that one property is often too weak, “ordered” is fulfilled by an empty list too, you show that you have done it."],
      c: ["key","A small example with rule, search and simplification. Then three patterns."], on: ["prop"], o: {"mem":{"l":"“What is property-based testing?”","c":["“Give me a property of sort”","ordered and the same elements","one of them alone is not enough"],"hl":[2]}},
      f: [["prop","mem","good","ordered and the same elements"]], note: "sum(parts) == total and max(parts) - min(parts) <= 1", m: ["“Give me a property of sort”","ordered and the same elements","one of them alone is not enough"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["Look for a rule that holds for all inputs. Take the patterns as a help: there and back, invariants, twice is like once, two ways, relations. Ask which lazy function would pass, and add a rule against it. Describe inputs with strategies, and build them right instead of filtering. Do not leave out the unpleasant ones.",
          "Read the simplified counterexample slowly, it usually names the reason. Then decide whether the code, the rule or the strategy is wrong, and keep the input as `@example`. For things with a state compare random steps with a simple model. And keep examples for the reader. In the next lesson the opposite of all this comes: not one pure function with a thousand inputs, but many real parts together."],
      c: ["key","Rule instead of result, search instead of guess, and the smallest failure as a gift."], on: ["prop"], o: {"mem":{"l":"The rules","c":["a function with a clear rule","@given and one assert","hundreds of inputs that you did not invent"],"hl":[2]}},
      f: [["prop","mem","good","@given and one assert"]], note: "@given(st.text());  def test_round_trip(t): assert decode(encode(t)) == t", m: ["a function with a clear rule","@given and one assert","hundreds of inputs that you did not invent"],
      table: [["You want","You write"],["whole numbers in a range","`st.integers(0, 100)`"],["objects of a class","`st.builds(Order, …)`"],["dependent parts","`@st.composite` with `draw`"],["a fixed input as well","`@example(…)`"],["more attempts","`@settings(max_examples=1000)`"],["a state","`RuleBasedStateMachine`"]] },
  ],
  code: { title: 'PYTHON', name: "mini_hypothesis.py", src: `import random

def integers(low, high):
    return lambda rng: rng.choice([low, high, rng.randint(low, high)])        # likes the borders

def smaller(args):
    """Simpler versions of the arguments: one number at a time."""
    for i, n in enumerate(args):
        for candidate in (0, 1, n // 2, n - 1):
            if 0 <= candidate < n:
                yield (*args[:i], candidate, *args[i + 1:])

def fails(rule, args, allowed):
    if not allowed(*args):
        return False
    try:
        rule(*args)
        return False
    except AssertionError:
        return True

def check(rule, *strategies, allowed=lambda *a: True, examples=100):
    rng = random.Random(1)
    for _ in range(examples):
        args = tuple(draw(rng) for draw in strategies)
        if fails(rule, args, allowed):
            steps = 0
            while simpler := next((s for s in smaller(args) if fails(rule, s, allowed)), None):
                args, steps = simpler, steps + 1
            return f"{rule.__name__}: falsified by {args}" + " after shrinking" * (steps > 0)
    return f"{rule.__name__}: held for {examples} inputs"

def split_wrong(total, people):
    return [round(total / people)] * people

def split_lazy(total, people):
    return [total] + [0] * (people - 1)

def split(total, people):
    part, rest = divmod(total, people)
    return [part + 1] * rest + [part] * (people - rest)

BILL = integers(0, 1_000_000), integers(1, 50)
at_least_one = lambda total, people: people >= 1

for function in split_wrong, split_lazy, split:
    def adds_up(total, people):
        assert sum(function(total, people)) == total
    def is_fair(total, people):
        parts = function(total, people)
        assert max(parts) - min(parts) <= 1
    print(function.__name__)
    for rule in adds_up, is_fair:
        print("  ", check(rule, *BILL, allowed=at_least_one))`, out: `split_wrong
   adds_up: falsified by (1, 2) after shrinking
   is_fair: held for 100 inputs
split_lazy
   adds_up: held for 100 inputs
   is_fair: falsified by (2, 2) after shrinking
split
   adds_up: held for 100 inputs
   is_fair: held for 100 inputs
` },
  codes: [{ title: 'PYTHON', name: "model_test.py", src: `import random
from collections import OrderedDict

class Cache:
    """Keeps the last \`size\` keys that were used. Contains a typical mistake."""
    def __init__(self, size):
        self.size, self.data = size, OrderedDict()
    def put(self, key, value):
        self.data[key] = value
        self.data.move_to_end(key)
        if len(self.data) > self.size:
            self.data.popitem(last=False)
    def get(self, key):
        return self.data.get(key)                      # forgot: self.data.move_to_end(key)

class Model:
    """The same, slow and obvious: a list of pairs, the newest at the end."""
    def __init__(self, size):
        self.size, self.pairs = size, []
    def put(self, key, value):
        self.pairs = [p for p in self.pairs if p[0] != key] + [(key, value)]
        self.pairs = self.pairs[-self.size:]
    def get(self, key):
        for pair in self.pairs:
            if pair[0] == key:
                self.pairs.remove(pair)
                self.pairs.append(pair)
                return pair[1]

def differ(steps):
    real, model = Cache(2), Model(2)
    return any(getattr(real, name)(*args) != getattr(model, name)(*args) for name, *args in steps)

def shrink(steps):
    i = 0
    while i < len(steps):
        shorter = steps[:i] + steps[i + 1:]
        steps, i = (shorter, 0) if differ(shorter) else (steps, i + 1)
    return steps

rng = random.Random(7)
for attempt in range(1000):
    steps = [rng.choice([("put", rng.choice("abc"), 1), ("get", rng.choice("abc"))]) for _ in range(30)]
    if differ(steps):
        break
short = shrink(steps)
print(f"{len(steps)} steps fail, {len(short)} are enough:")
kinds = [name for name, *_ in short]
print(kinds, "- keys used:", len({key for _, key, *_ in short}))`, out: `30 steps fail, 5 are enough:
['put', 'put', 'get', 'put', 'get'] - keys used: 3
` }, { title: 'PYTHON', name: "test_shop.py", norun: true, src: `from hypothesis import assume, example, given, settings, strategies as st

@given(total=st.integers(0, 10**6), people=st.integers(1, 50))
@example(total=100, people=3)                        # the bug from last spring
def test_split(total, people):
    parts = split(total, people)
    assert sum(parts) == total
    assert max(parts) - min(parts) <= 1

lines = st.builds(Line, name=st.text(min_size=1), price=st.integers(1, 99_999), amount=st.integers(1, 20))

@given(st.lists(lines), lines)
def test_more_goods_never_cost_less(cart, extra):
    assert total([*cart, extra]) >= total(cart)

@st.composite
def periods(draw):
    start = draw(st.dates())
    return start, draw(st.dates(min_value=start))

@given(periods())
@settings(max_examples=500)
def test_length_is_never_negative(period):
    start, end = period
    assert nights(start, end) >= 0` }],
  quiz: [["Which rules describe sorting completely?",["The result is ordered","Ordered, and the same elements as before","The first element is the smallest"],1,"An empty list is ordered too. Only with the elements is the lazy solution excluded."],["What does shrinking do?",["It shortens the running time","It removes unnecessary tests","It looks for the simplest input that still fails"],2,"So you see `total=1, people=2` in place of two large random numbers."],["You need sorted lists as input. What do you write?",["`st.lists(st.integers()).map(sorted)`","`st.lists(st.integers()).filter(is_sorted)`","`assume(xs == sorted(xs))`"],0,"Build the input right. The other two throw nearly everything away."]],
  cheat: ["A property holds for all inputs: `assert sum(split(total, people)) == total`.","Patterns: there and back, invariant, twice is like once, two ways, a known relation, no crash.","`@given(st.integers(0, 100))` runs the body 100 times. Strategies: `lists`, `text`, `sampled_from`, `builds`, `|`, `.map`.","Dependent parts: `@st.composite` and `draw`. Build valid inputs, filter only rare exceptions.","Shrinking shows the smallest failing input. Then decide: code, rule or strategy wrong?","Keep a found input with `@example(…)`. Hypothesis tries stored failures first.","State: random steps against a simple model, `RuleBasedStateMachine`.","Ask which lazy function would pass the rule. Keep two or three examples for the reader."],
}),
/* == end property-based-testing == */
/* == integration-testing == */
'integration-testing': lesson({
  min: 32,
  learn: ["Say what an integration test can find that a unit test cannot","Start a real database for tests and wait until it is ready","Keep tests apart, also when the code commits by itself","Answer HTTP calls without a network and test the unpleasant answers","Check the agreement between two services with contract tests","Decide how many tests of which kind you need"],
  met: ["Input", "Operation", "Result"],
  boxes: [["test","Test","check","pytest"],["app","Your app","code","code, routes, SQL"],["db","Database","db","the same as in production"],["ext","Other service","cloud","HTTP, not yours"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "All green, nothing works", h: "What do unit tests not see?", 
      p: ["The shop has 400 unit tests, all green. After the release no order can be saved. The model says `customer_id`, the table in the database says `customer`. The repository was a fake in the tests, a dict, and a dict has no columns. Each part was right by itself. The error sat between the parts: in the SQL, in the mapping, in the configuration, in the format of the time stamp that the other service expects.",
          "**Integration tests** run several real parts together: your code with a real database, your routes with real serialisation, your HTTP client with real responses. They are slower and need a server, so there are fewer of them. But they find what no unit test can find. This lesson shows how to start such partners, how tests stay independent of each other, and what to do with services that do not belong to you."],
      c: ["key","Unit tests check the parts, integration tests the joints. Many errors sit in the joints."], on: ["app"], o: {"mem":{"l":"All green, nothing works","c":["model: customer_id, table: customer","the fake repository was a dict","400 green tests, no order saved"],"hl":[2]}},
      f: [["app","mem","good","the fake repository was a dict"]], note: "pytest -m integration   # fewer, slower, with a real database", m: ["model: customer_id, table: customer","the fake repository was a dict","400 green tests, no order saved"] },
    { tag: "TRADE-OFF", n: "How many of which?", h: "Why not only integration tests?", 
      p: ["A unit test takes a millisecond and shows the place of the error. An integration test takes 20 to 200 milliseconds and shows that something is wrong somewhere between the route and the table. An end-to-end test with a browser takes seconds and fails for many reasons, including some that have nothing to do with you. So the old picture of the pyramid still holds: many small ones below, fewer in the middle, a handful at the top.",
          "But the shape follows from the program. A price calculation has much logic: many unit tests. A service that reads JSON, stores a row and answers has little logic and many joints: here the middle is the most important layer, and unit tests with five mocks per function would only repeat the code. Ask of each risk: what is the smallest test that would notice it? A wrong sum: unit. A wrong column: integration. The button does nothing: end to end."],
      c: ["key","For each risk the smallest test that would notice it. The shape follows from the program."], on: ["test"], o: {"mem":{"l":"How many of which?","c":["“the discount is wrong” or “the column is missing”","which is the smallest test that notices it?","unit; integration"],"hl":[2]}},
      f: [["test","mem","good","which is the smallest test that notices it?"]], note: "300 unit tests: 2 s;  60 integration tests: 9 s;  5 end to end: 40 s", m: ["“the discount is wrong” or “the column is missing”","which is the smallest test that notices it?","unit; integration"],
      table: [["Test","Finds","Costs"],["unit","wrong logic","1 ms"],["integration","wrong SQL, mapping, format","20 to 200 ms"],["contract","another service has changed","few seconds"],["end to end","nothing is connected","seconds, often fragile"]] },
    { tag: "PROBLEM", n: "SQLite as a stand-in", h: "Why not simply take SQLite for the tests?", 
      p: ["It is tempting: no server, always there, fast. But SQLite is a different database. By default it accepts a text in an integer column. `LIKE` ignores upper and lower case for ASCII letters, in PostgreSQL it does not. Foreign keys are not checked unless you switch them on. There is no `SELECT … FOR UPDATE`, no `jsonb`, and two writers block each other differently. So the test checks a program that will never run in production.",
          "The errors go in both directions. What is green with SQLite breaks with PostgreSQL. And you avoid good features of your database, since the tests could not run them. The rule is: test with the same database in the same major version as in production. SQLite is right if production uses SQLite. For logic without SQL take a fake. What used to be an argument, that a server is troublesome, has been solved by containers."],
      c: ["warn","Another database is another program. Test with the one that production uses, in the same major version."], bad: ["db"], o: {"mem":{"l":"SQLite as a stand-in","c":["INSERT 'abc' into an INT column","SQLite accepts it, PostgreSQL refuses","green in the test, an error in production"],"hl":[2]}},
      f: [["db","mem","bad","SQLite accepts it, PostgreSQL refuses"]], note: "postgres:18 in production means postgres:18 in the tests", m: ["INSERT 'abc' into an INT column","SQLite accepts it, PostgreSQL refuses","green in the test, an error in production"] },
    { tag: "SOLUTION", n: "Testcontainers", h: "Where does the real database come from?", 
      p: ["The library testcontainers starts a Docker container from the test and removes it at the end. `with PostgresContainer(\"postgres:18\") as pg: yield pg.get_connection_url()` in a session fixture is all. The port is chosen freely, so two runs on one machine do not disturb each other. There are ready classes for Redis, Kafka, MongoDB and many more. A small helper container clears up even if the test process is killed.",
          "Two details decide whether it works reliably. First waiting: “the container has started” does not mean “the database answers”. The ready classes know when it does; for your own images give a condition, such as a line in the log or a port that answers, and never `sleep(5)`. Second the time: starting takes some seconds, so do it once per session. In CI you may instead use a service that the pipeline starts. Then the fixture only reads the address from an environment variable."],
      c: ["key","One container per run, a free port, wait for readiness and not for a time."], on: ["db"], o: {"mem":{"l":"Testcontainers","c":["PostgresContainer(\"postgres:18\")","session fixture, about 3 s","a real, empty database with a free port"],"hl":[2]}},
      f: [["db","mem","good","session fixture, about 3 s"]], note: "with PostgresContainer(\"postgres:18\") as pg: yield pg.get_connection_url()", m: ["PostgresContainer(\"postgres:18\")","session fixture, about 3 s","a real, empty database with a free port"] },
    { tag: "CONCEPT", n: "The schema", h: "Who creates the tables?", 
      p: ["Two ways are usual. `metadata.create_all(engine)` creates the tables from the models. That is fast, but it checks the models only against themselves. If the migration is missing, the test does not notice it, and that was exactly the error at the beginning. The other way: run the real migrations, `alembic upgrade head`, once per session. This costs a second or two and tests at each run that an empty database can be built from the migrations.",
          "Then let one more test compare both: `alembic check` reports if the models and the migrated database differ. With this a forgotten migration is red in CI and not at night in production. If there are hundreds of migrations and it takes too long, build a template database once, and let PostgreSQL copy it: `CREATE DATABASE test_3 TEMPLATE base`. That takes a fraction of a second and also gives each xdist worker a database of its own."],
      c: ["key","Build the test database with the real migrations, once per run. `create_all` hides a missing one."], on: ["db"], o: {"mem":{"l":"The schema","c":["new field, migration forgotten","create_all: green; alembic upgrade head: the column is missing","noticed in CI"],"hl":[2]}},
      f: [["db","mem","good","create_all: green; alembic upgrade head: the column is missing"]], note: "command.upgrade(alembic_config, \"head\")   # in the session fixture", m: ["new field, migration forgotten","create_all: green; alembic upgrade head: the column is missing","noticed in CI"] },
    { tag: "SOLUTION", n: "Rollback after each test", h: "And if the code commits by itself?", 
      p: ["The pattern from the first lesson: open a transaction before the test, roll back afterwards. It costs a millisecond. The problem: `checkout` calls `commit()` itself. Then the row is stored for good, and the next test finds it. The way out is a **savepoint**. The test opens the outer transaction. What the code takes for its transaction is only a savepoint within it, and its `commit` only releases this savepoint. At the end the outer one is rolled back, and everything is gone.",
          "SQLAlchemy does this with `Session(bind=connection, join_transaction_mode=\"create_savepoint\")`. Where this does not work, for example if the code opens several connections, or if you want to see what another connection sees, empty the tables after the test: `TRUNCATE a, b RESTART IDENTITY CASCADE`. That takes some milliseconds more. Sequences are not rolled back, by the way: the next id may be 8 although the table is empty. So never compare with fixed ids."],
      c: ["key","The commit of the code becomes the release of a savepoint. The outer rollback clears everything."], on: ["app"], o: {"mem":{"l":"Rollback after each test","c":["checkout() calls commit()","inside: RELEASE SAVEPOINT","after the test: ROLLBACK, the table is empty"],"hl":[2]}},
      f: [["app","mem","good","inside: RELEASE SAVEPOINT"]], note: "Session(bind=connection, join_transaction_mode=\"create_savepoint\")", m: ["checkout() calls commit()","inside: RELEASE SAVEPOINT","after the test: ROLLBACK, the table is empty"] },
    { tag: "CONCEPT", n: "Through the front door", h: "How do I test a route without a server?", 
      p: ["A web app in Python is a callable object. WSGI and ASGI define how it is called, and so the test can do it directly, without a port and without a network. FastAPI and Starlette have `TestClient(app)`, Flask has `app.test_client()`, Django its `Client`. `client.post(\"/orders\", json={…})` runs through routing, validation, your code, the database and the serialisation. That is much for one line, and it takes a few milliseconds.",
          "Check what the caller sees: status, body, important headers, and then the state, whether the order is there. For FastAPI you replace dependencies with `app.dependency_overrides[get_db] = lambda: session`, so that the route uses the session with the rollback. Test the refusals too: missing field 422, not signed in 401, not allowed 403, unknown 404. These paths are the ones that attackers and clumsy clients take, and they are forgotten most often."],
      c: ["key","The app is a callable object. A test client calls it directly: all layers, no network."], on: ["app"], o: {"mem":{"l":"Through the front door","c":["client.post(\"/orders\", json={})","routing, validation, code, database","422 and no new row"],"hl":[2]}},
      f: [["app","mem","good","routing, validation, code, database"]], note: "client = TestClient(app);  app.dependency_overrides[get_db] = lambda: session", m: ["client.post(\"/orders\", json={})","routing, validation, code, database","422 and no new row"] },
    { tag: "CONCEPT", n: "HTTP to others", h: "How do I test my client without the other service?", 
      p: ["Your code asks an exchange rate service with httpx. The test must not depend on whether it is available. You could mock your function `get_rate`, but then you do not test the address, the parameters and the reading of the JSON, where the errors are. Better cut directly above the network: your real code builds a real request, and a transport of yours answers. In httpx this is built in, `httpx.Client(transport=httpx.MockTransport(handler))`. The handler gets the request and returns a response.",
          "The library **respx** makes it more comfortable: `respx.get(\"https://rates.example/EUR\").mock(return_value=httpx.Response(200, json={…}))`. A request that nobody has announced is an error, and so no test sneaks into the network. For `requests` there is the library `responses`. Now you can produce what the real service hardly ever does at your wish: a 503, an empty body, HTML instead of JSON, a timeout. With `side_effect=[httpx.ConnectTimeout, httpx.Response(200, …)]` you test the retry."],
      c: ["key","Cut directly above the network. Your code builds real requests, you invent the answers."], on: ["ext"], o: {"mem":{"l":"HTTP to others","c":["GET /EUR?to=USD","MockTransport or respx answers 503","your code must raise RatesUnavailable"],"hl":[2]}},
      f: [["ext","mem","good","MockTransport or respx answers 503"]], note: "respx.get(\"https://rates.example/EUR\").mock(return_value=httpx.Response(503))", m: ["GET /EUR?to=USD","MockTransport or respx answers 503","your code must raise RatesUnavailable"] },
    { tag: "PROBLEM", n: "The answer is invented", h: "What if the real service answers differently?", 
      p: ["In your test the service returns `{\"rate\": 1.08}`, because you wrote it so. In reality it has returned `{\"rates\": {\"USD\": \"1.08\"}}` since the last version. All tests are green, as you have tested your own idea. Recorded answers are better: the library vcrpy calls the real service once, stores request and response in a file, and plays them back from then on. Look into such files before the commit, they like to contain tokens and names.",
          "But a recording grows old as well. So a few tests must ask the real service or its sandbox from time to time, not at each commit but every night, and not blocking the others. If such a test turns red, the message is: the world has changed, renew the recording and adapt the client. In this way you have fast tests for each commit and an alarm for the drift. The next step shows a stricter solution for services within one company."],
      c: ["warn","A test with an invented answer checks your idea of the service. Record it, and compare regularly."], bad: ["ext"], o: {"mem":{"l":"The answer is invented","c":["service returns {\"rates\": …} since Monday","your mock still says {\"rate\": …}","green, and broken in production"],"hl":[2]}},
      f: [["ext","mem","bad","your mock still says {\"rate\": …}"]], note: "@pytest.mark.live   # nightly against the sandbox", m: ["service returns {\"rates\": …} since Monday","your mock still says {\"rate\": …}","green, and broken in production"] },
    { tag: "CONCEPT", n: "Contract tests", h: "How do two teams notice that they no longer fit?", 
      p: ["The shop calls the warehouse service of another team. Common end-to-end tests of both would be slow and fragile. Instead the consumer writes down what it needs: “if I ask for GET /stock/7, I expect 200 and a JSON with `amount` as a whole number”. This is the **contract**. In the shop’s tests a stand-in answers according to the contract. In the warehouse’s pipeline the same contract is played against the real service. If somebody there renames `amount`, their pipeline turns red, before the release.",
          "The well-known tool for this is Pact, which also has a library for Python. The contract contains only what the consumer uses, so the warehouse may add fields as it likes. A simpler relative is a common OpenAPI description: the provider checks with a tool such as Schemathesis that the service keeps to it, and the consumer generates its client from it. Both need agreement between the teams more than technology."],
      c: ["key","The consumer writes down what it needs. The provider plays it against the real service, in its own pipeline."], on: ["ext"], o: {"mem":{"l":"Contract tests","c":["warehouse renames amount to quantity","the shop’s contract runs in their CI","red there, before anybody notices it"],"hl":[2]}},
      f: [["ext","mem","good","the shop’s contract runs in their CI"]], note: "GET /stock/7 → 200, {\"amount\": int}", m: ["warehouse renames amount to quantity","the shop’s contract runs in their CI","red there, before anybody notices it"], hub: [["rest","contract-testing"]] },
    { tag: "CASE", n: "A test folder that works", h: "What does it look like in a real project?", 
      p: ["The shop has three folders. `tests/unit` needs nothing and runs at each save in two seconds. `tests/integration` has a `conftest.py` with `engine` (container and migrations, session), `db` (transaction, function) and `client` (test client with the session put in). `tests/live` has four tests against sandboxes and runs at night. A hook gives each test in the integration folder its mark, so nobody forgets it.",
          "One test there reads like this: `make_customer()` stores a customer, `client.post(\"/orders\", …)` is the action, and then status, body and row in the table are checked. The test sees nothing of containers and savepoints. That is the aim: all the effort sits in three fixtures, and a new test costs five lines. When it is that cheap, people write it. If one needs thirty lines of preparation, nobody does, whatever the rules of the team say."],
      c: ["key","The effort goes into three fixtures: engine, db, client. A single test then takes five lines."], on: ["test"], o: {"mem":{"l":"A test folder that works","c":["a new route","make_customer, client.post, three asserts","five lines, 30 ms, real database"],"hl":[2]}},
      f: [["test","mem","good","make_customer, client.post, three asserts"]], note: "tests/unit, tests/integration, tests/live", m: ["a new route","make_customer, client.post, three asserts","five lines, 30 ms, real database"] },
    { tag: "INTERVIEW", n: "“How do you test against a database?”", h: "What do they want to hear?", 
      p: ["“With the same database as in production, from a container that starts once per run. The tables come from the migrations. Each test runs in a transaction that is rolled back; as the code commits itself, it works in a savepoint.” In four sentences you have shown that you know the three difficulties: the wrong stand-in, the time and the independence. The question “why not SQLite?” is almost certain, so have one example ready, such as `LIKE` or the types.",
          "The second subject is foreign services: “How do you test the call to a payment provider?” Cut above the network, test errors and timeouts, a few nightly tests against the sandbox, contracts between your own teams. Do not say that you mock everything, and do not say that you test everything end to end. What counts is the sentence with the smallest test that would notice the risk. It shows that you decide and not only follow a picture of a pyramid."],
      c: ["key","Same database, container once, migrations, savepoint. For others: cut above the network, plus contracts."], on: ["db"], o: {"mem":{"l":"“How do you test against a database?”","c":["“Why not SQLite?”","types, LIKE, locks","another database is another program"],"hl":[2]}},
      f: [["db","mem","good","types, LIKE, locks"]], note: "“the smallest test that would notice this risk”", m: ["“Why not SQLite?”","types, LIKE, locks","another database is another program"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["Test the joints with the real parts that belong to you: database, routes, serialisation. Take the same database as in production, start it once per run, build it with the migrations, and clear each test away with a rollback, with a savepoint if the code commits. Go through the front door with a test client, and check status, body and state, also for the refusals.",
          "What does not belong to you is answered directly above the network, with httpx’s MockTransport or respx, and there you test above all the bad days: 503, timeout, nonsense in the body. Since invented answers grow old, compare them regularly with the real service, or agree on a contract. And choose for each risk the smallest test that would notice it. How you find out whether your tests notice anything at all is the subject of the next lesson."],
      c: ["key","Real where it is yours, answered above the network where it is not, and a contract in between."], on: ["test"], o: {"mem":{"l":"The rules","c":["a new risk","the smallest test that would notice it","unit, integration, contract or end to end"],"hl":[2]}},
      f: [["test","mem","good","the smallest test that would notice it"]], note: "engine (session) → db (rollback) → client → five lines of test", m: ["a new risk","the smallest test that would notice it","unit, integration, contract or end to end"],
      table: [["Situation","Take"],["real database","testcontainers, session fixture"],["the code commits itself","savepoint in an outer transaction"],["your own routes","`TestClient(app)`"],["HTTP to others","`httpx.MockTransport`, respx"],["another team’s service","contract test"]] },
  ],
  code: { title: 'PYTHON', name: "savepoint.py", src: `import sqlite3

def checkout(db, customer, total):
    """Application code: it commits and rolls back by itself."""
    db.begin()
    db.execute("INSERT INTO orders (customer, total) VALUES (?, ?)", (customer, total))
    if total <= 0:
        db.rollback()
        return False
    db.commit()
    return True

class Inner:
    """What the code takes for its transaction is only a savepoint."""
    def __init__(self, connection):
        self.connection, self.depth = connection, 0
    def execute(self, sql, args=()):
        return self.connection.execute(sql, args)
    def begin(self):
        self.depth += 1
        self.execute(f"SAVEPOINT s{self.depth}")
    def commit(self):
        self.execute(f"RELEASE s{self.depth}")
        self.depth -= 1
    def rollback(self):
        self.execute(f"ROLLBACK TO s{self.depth}")
        self.commit()

engine = sqlite3.connect(":memory:", isolation_level=None)                    # once per run
engine.execute("CREATE TABLE orders (id INTEGER PRIMARY KEY, customer TEXT, total INT CHECK (total < 1000000))")

def count(db):
    return db.execute("SELECT count(*) FROM orders").fetchone()[0]

def test_order_is_saved(db):
    assert checkout(db, "Ann", 90) and count(db) == 1

def test_refused_order_leaves_nothing(db):
    assert not checkout(db, "Bob", 0) and count(db) == 0

def test_starts_empty_although_others_committed(db):
    assert count(db) == 0

for test in test_order_is_saved, test_refused_order_leaves_nothing, test_starts_empty_although_others_committed:
    engine.execute("BEGIN")                                                   # the fixture: before …
    try:
        test(Inner(engine))
        print("passed", test.__name__)
    finally:
        engine.execute("ROLLBACK")                                            # … and after
print("rows at the end:", count(engine))`, out: `passed test_order_is_saved
passed test_refused_order_leaves_nothing
passed test_starts_empty_although_others_committed
rows at the end: 0
` },
  codes: [{ title: 'PYTHON', name: "rates_client.py", lib: "httpx", src: `import httpx

class RatesUnavailable(Exception): ...

def get_rate(client, base, to):
    """The code under test: address, parameters, status, JSON. All of this runs for real."""
    for attempt in 1, 2:
        try:
            response = client.get(f"https://rates.example/{base}", params={"to": to})
            response.raise_for_status()
            return float(response.json()["rate"])
        except httpx.TimeoutException:
            continue
        except (httpx.HTTPStatusError, ValueError, KeyError) as error:
            raise RatesUnavailable(type(error).__name__) from error
    raise RatesUnavailable("timeout, twice")

def client_with(*answers):
    """Answers in place of the network, one after the other. Notes the requests."""
    seen, queue = [], list(answers)
    def handler(request):
        seen.append(f"{request.method} {request.url.raw_path.decode()}")
        answer = queue.pop(0)
        if isinstance(answer, type):
            raise answer("no answer", request=request)
        return answer
    return httpx.Client(transport=httpx.MockTransport(handler)), seen

DAYS = {
    "good day": [httpx.Response(200, json={"rate": "1.08"})],
    "slow, then good": [httpx.ReadTimeout, httpx.Response(200, json={"rate": 1.08})],
    "service is down": [httpx.Response(503)],
    "HTML in place of JSON": [httpx.Response(200, text="<h1>Welcome to the hotel Wi-Fi</h1>")],
    "new format": [httpx.Response(200, json={"rates": {"USD": "1.08"}})],
    "never an answer": [httpx.ReadTimeout, httpx.ReadTimeout],
}
for day, answers in DAYS.items():
    client, seen = client_with(*answers)
    try:
        result = get_rate(client, "EUR", "USD")
    except RatesUnavailable as error:
        result = f"RatesUnavailable: {error}"
    print(f"{day:22} {len(seen)} x {seen[0]}  ->  {result}")`, out: `good day               1 x GET /EUR?to=USD  ->  1.08
slow, then good        2 x GET /EUR?to=USD  ->  1.08
service is down        1 x GET /EUR?to=USD  ->  RatesUnavailable: HTTPStatusError
HTML in place of JSON  1 x GET /EUR?to=USD  ->  RatesUnavailable: JSONDecodeError
new format             1 x GET /EUR?to=USD  ->  RatesUnavailable: KeyError
never an answer        2 x GET /EUR?to=USD  ->  RatesUnavailable: timeout, twice
` }, { title: 'PYTHON', name: "conftest.py", norun: true, src: `import pytest
from alembic import command
from alembic.config import Config
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session
from testcontainers.postgres import PostgresContainer

from shop.api import app, get_db

@pytest.fixture(scope="session")
def engine():
    with PostgresContainer("postgres:18", driver="psycopg") as pg:       # free port, waits until it answers
        url = pg.get_connection_url()
        config = Config("alembic.ini")
        config.set_main_option("sqlalchemy.url", url)
        command.upgrade(config, "head")                                  # the real migrations
        engine = create_engine(url)
        yield engine
        engine.dispose()

@pytest.fixture
def db(engine):
    with engine.connect() as connection, connection.begin() as outer:
        with Session(bind=connection, join_transaction_mode="create_savepoint") as session:
            yield session
        outer.rollback()

@pytest.fixture
def client(db):
    app.dependency_overrides[get_db] = lambda: db
    with TestClient(app) as client:
        yield client
    app.dependency_overrides.clear()

def pytest_collection_modifyitems(items):
    for item in items:
        if "integration" in item.path.parts:
            item.add_marker(pytest.mark.integration)` }],
  quiz: [["The column is called differently in the model and in the table. Which test finds it?",["A unit test with a fake repository","An integration test with the migrated database","A type checker"],1,"The error sits in the joint. A dict has no columns."],["The code under test calls `commit()`. How does the test still leave nothing behind?",["That is impossible","It waits until the end of the session","The commit only releases a savepoint, the outer transaction is rolled back"],2,"In SQLAlchemy: `join_transaction_mode=\"create_savepoint\"`."],["Where do you cut when testing a client for a foreign HTTP service?",["Directly above the network, with a transport of your own","At your function `get_rate`","Not at all, the test calls the service"],0,"So address, parameters and the reading of the answer run for real."]],
  cheat: ["Unit tests check parts, integration tests joints: SQL, mapping, serialisation, configuration.","Same database and major version as in production. SQLite is another program.","testcontainers: `with PostgresContainer(\"postgres:18\") as pg`, once per session. Wait for readiness, never `sleep`.","Tables from the real migrations: `alembic upgrade head`. `alembic check` finds a forgotten one.","Each test in a transaction with rollback; own commits become savepoints: `join_transaction_mode=\"create_savepoint\"`.","`TestClient(app)` runs through all layers without a network. Check status, body and state, also 401, 403, 404, 422.","HTTP to others: `httpx.MockTransport` or respx. Test 503, timeouts and nonsense. Compare regularly with the real service.","Contract test: the consumer writes down what it needs, the provider checks it in its own CI."],
}),
/* == end integration-testing == */
/* == coverage-mutation == */
'coverage-mutation': lesson({
  min: 30,
  learn: ["Explain how coverage is measured and what line and branch coverage mean","Say what 100 % coverage does not prove","Find untested places without chasing a number","Explain mutation testing and read its result","Use both sensibly in CI","Recognise tests that only raise the number"],
  met: ["Input", "Operation", "Result"],
  boxes: [["code","Code","code","if total >= 50: …"],["tests","Tests","check","what do they notice?"],["cover","Coverage","eye","which lines ran"],["mutant","Mutant","dice","the code with a small mistake"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "100 percent and still wrong", h: "What does a green bar tell me?", 
      p: ["The team is proud: 96 % coverage, and the rule says at least 95. Then customers with exactly 50 euros pay for shipping although it should be free. The line `if total > 50` had been covered, by two tests even, one with 10 and one with 200 euros. Both passed through it. Nobody had asked about 50. And one of the two tests had no `assert` at all, it had been written on a Friday to get over the 95.",
          "Coverage says which lines have **run** during the tests. It does not say whether anybody looked at the result. For that there is a second tool, with a surprising idea: make small mistakes in the code on purpose and see whether the tests notice. This is **mutation testing**. In this lesson you build both in a few lines, learn what the numbers mean, and how to use them without them using you."],
      c: ["key","Coverage: this line has run. Mutation testing: somebody would notice if it were wrong."], on: ["cover"], o: {"mem":{"l":"100 percent and still wrong","c":["if total > 50","tests with 10 and 200","100 % covered, and 50 is wrong all the same"],"hl":[2]}},
      f: [["cover","mem","good","tests with 10 and 200"]], note: "coverage run -m pytest;  coverage report -m", m: ["if total > 50","tests with 10 and 200","100 % covered, and 50 is wrong all the same"] },
    { tag: "THEORY", n: "How it is measured", h: "How does the tool know which lines ran?", 
      p: ["Python can report each executed line. For a long time this went through `sys.settrace`, a function that is called at each line. It works everywhere and makes the program two to several times slower. Since Python 3.12 there is `sys.monitoring`: a tool asks only for the events that it needs, and can switch off a place after the first report. For coverage that is ideal, once is enough for each line. coverage.py uses it by default from Python 3.14 on, if the settings allow.",
          "What is missing is found by comparison. From the source the tool works out which lines are executable at all: no comments, no empty lines, no docstrings. All of them minus those that ran are the gaps. `coverage run -m pytest` collects, `coverage report -m` lists the missing line numbers, and `coverage html` colours the source. With pytest-cov it is one option: `pytest --cov=shop --cov-report=term-missing`."],
      c: ["key","Executable lines minus lines that ran are the gaps. `sys.monitoring` makes measuring cheap."], on: ["cover"], o: {"mem":{"l":"How it is measured","c":["lines 1, 2, 3, 5 can run","1, 2, 5 have run","missing: 3"],"hl":[2]}},
      f: [["cover","mem","good","1, 2, 5 have run"]], note: "pytest --cov=shop --cov-branch --cov-report=term-missing", m: ["lines 1, 2, 3, 5 can run","1, 2, 5 have run","missing: 3"] },
    { tag: "CONCEPT", n: "Lines and branches", h: "What does line coverage miss?", 
      p: ["`if customer.vip: price = price * 0.9` followed by `return price`. One test with a VIP runs through all lines: 100 %. What happens for everybody else was never tried. In the source there is no line for it, since the `else` is missing. **Branch coverage** counts the jumps instead: from the `if` into the block and from the `if` past it. Here one of two is missing. You switch it on with `branch = true` or `--cov-branch`.",
          "Always switch it on, it costs little. It finds forgotten `else` cases, loops that never ran with an empty list, and `except` blocks nobody has reached. But it does not count combinations. Two independent `if` have four paths, and two tests can cover all branches. And several conditions in one line, `if a or b`, count as one branch only. A line such as `return x if ok else y` is not split up either. So a limit remains, even at 100 %."],
      c: ["key","Branch coverage counts jumps, not lines. It notices the `else` that is not written."], on: ["cover"], o: {"mem":{"l":"Lines and branches","c":["if vip: price *= 0.9","one test, with a VIP","lines 100 %, branches 50 %"],"hl":[2]}},
      f: [["cover","mem","good","one test, with a VIP"]], note: "[tool.coverage.run];  branch = true", m: ["if vip: price *= 0.9","one test, with a VIP","lines 100 %, branches 50 %"],
      table: [["Measure","Sees","Does not see"],["lines","code that never ran","a missing `else`"],["branches","both ways of an `if`","combinations, `a or b`"],["mutation","whether anybody checks the result","wrong requirements"]] },
    { tag: "PROBLEM", n: "What the number hides", h: "Which tests are covered but worthless?", 
      p: ["`def test_report(): build_report(orders)` has no assertion. It covers 80 lines and notices only a crash. `assert result is not None` is hardly better. A test with mocks that checks the calls covers the code and confirms how it is written. An integration test runs through half the program and checks a status code, and all these lines count as covered. In all four cases the bar is green and nobody has looked.",
          "Then there is what coverage cannot see in principle: code that is missing. If nobody has thought of negative amounts, there is no line for them, and nothing is uncovered. Wrong requirements are covered as well as right ones. So the low number says something certain: here nobody has ever tested. The high number says little. Read it like a smoke detector. If it beeps, go and look. If it is silent, that does not prove that the house is well built."],
      c: ["warn","Low coverage proves a gap. High coverage proves nothing. It counts running, not checking."], bad: ["tests"], o: {"mem":{"l":"What the number hides","c":["test_report() without an assert","80 lines ran","80 lines “covered”, nothing checked"],"hl":[2]}},
      f: [["tests","mem","bad","80 lines ran"]], note: "def test_report(): build_report(orders)   # raises the number, notices nothing", m: ["test_report() without an assert","80 lines ran","80 lines “covered”, nothing checked"] },
    { tag: "SOLUTION", n: "Reading the gaps", h: "What do I do with the list?", 
      p: ["Do not look at the number but at the list of missing lines, and there first at the important files. What is it? An error path, `except ConnectionError`: write a test, these paths break in the worst moment. A branch that no input reaches: dead code, delete it. A forgotten case: often there is a bug in it, as nobody has thought about it. Or something that cannot be tested sensibly, such as a branch for another operating system.",
          "For the last kind there are exclusions: `# pragma: no cover` at a line, or patterns in the configuration, `exclude_also = [\"if TYPE_CHECKING:\", \"raise NotImplementedError\"]`. Each exclusion should have a reason that you could say aloud. The best moment for all this is the review: a tool shows the coverage of the changed lines, for example `diff-cover`. New code without a test is noticed there, while it is still fresh, and nobody needs to chase old gaps."],
      c: ["key","Read the missing lines: missing test, dead code, forgotten case or a justified exception."], on: ["cover"], o: {"mem":{"l":"Reading the gaps","c":["except ConnectionError: … is missing","an error path without a test","write a test with side_effect"],"hl":[2]}},
      f: [["cover","mem","good","an error path without a test"]], note: "coverage report -m --skip-covered", m: ["except ConnectionError: … is missing","an error path without a test","write a test with side_effect"] },
    { tag: "TRADE-OFF", n: "How much is enough?", h: "Should CI enforce 90 percent?", 
      p: ["A fixed limit has a known effect: people reach the number, not the aim. The last ten percent are the hardest, and what is written for them is often a test without a check. On the other hand it is useful that a project does not slowly get worse. A good compromise: the total must not fall, and changed lines must be covered, for example at 90 %. `fail_under` in the configuration makes this a rule; raise it when the project has got better.",
          "The right height depends on the code. A price calculation deserves all branches and mutation testing on top. For scripts and glue code 60 % can be right. Generated code does not count at all. If somebody asks for a number, 80 to 90 % with branches is a usual range for an application. But say at once what it does not mean. A team with 85 % and good assertions is better off than one with 100 % and a wall of mocks."],
      c: ["key","Do not let the total fall, require it for changed lines, and look closely where it hurts."], on: ["cover"], o: {"mem":{"l":"How much is enough?","c":["rule “95 %, otherwise red”","the last gaps on a Friday evening","tests without assert"],"hl":[2]}},
      f: [["cover","mem","good","the last gaps on a Friday evening"]], note: "[tool.coverage.report];  fail_under = 85", m: ["rule “95 %, otherwise red”","the last gaps on a Friday evening","tests without assert"] },
    { tag: "CONCEPT", n: "Mutants", h: "How do I test my tests?", 
      p: ["Take the code and change one small thing: `>` into `>=`, `+` into `-`, `and` into `or`, `50` into `51`, `return x` into `return None`. That is a **mutant**. Now run the tests. If at least one turns red, the mutant is **killed**: somebody has noticed. If all stay green, it has **survived**. Then there is a mistake that could stand in your code, and no test would tell you. In our example `total > 50` becomes `total >= 50`, and nothing turns red.",
          "A survivor is a very concrete piece of work: file, line, change. Usually a test for the border is missing, or an assertion is too weak. The quotient of killed and all mutants is the mutation score. The idea assumes that real errors resemble such small ones, or are at least found by the same tests. Studies support this quite well. The question is no longer “did the line run?” but “would it matter to anybody if it were wrong?”."],
      c: ["key","A mutant is the code with one small mistake. If it survives, a test is missing."], on: ["mutant"], o: {"mem":{"l":"Mutants","c":["total > 50 becomes total >= 50","all tests stay green","survived: nobody tests exactly 50"],"hl":[2]}},
      f: [["mutant","mem","good","all tests stay green"]], note: ">  →  >=     +  →  -     and  →  or     50  →  51", m: ["total > 50 becomes total >= 50","all tests stay green","survived: nobody tests exactly 50"] },
    { tag: "CONCEPT", n: "mutmut", h: "How do I do it in Python?", 
      p: ["The usual tool is mutmut: `mutmut run` reads the source, produces the mutants for all functions, and runs for each one the tests that touch this function. `mutmut results` lists the survivors, `mutmut show <name>` prints the difference as a patch, and `mutmut browse` leads through them. In `[tool.mutmut]` you name the package, `source_paths`, and the files to change, `only_mutate`. Everything is stored, so a second run looks only at what has changed.",
          "It takes time: a thousand mutants times one second of tests is a quarter of an hour. So the tests must be fast, and only those that reach the function are run. `mutate_only_covered_lines` skips what is not covered anyway, as such a mutant always survives. Under Windows it works too, more slowly, since a new process is needed for each mutant. As an alternative there is cosmic-ray. For a first impression one important module is enough."],
      c: ["key","Run it for one important module first. Survivors are listed with their patch."], on: ["mutant"], o: {"mem":{"l":"mutmut","c":["mutmut run","mutants × tests of this function","212 killed, 9 survived: look at the nine"],"hl":[2]}},
      f: [["mutant","mem","good","mutants × tests of this function"]], note: "mutmut run;  mutmut results;  mutmut show shop.price.x_shipping__mutmut_3", m: ["mutmut run","mutants × tests of this function","212 killed, 9 survived: look at the nine"] },
    { tag: "PROBLEM", n: "Equal mutants", h: "Must I kill all of them?", 
      p: ["Some mutants cannot be killed since they do the same as the original. `while i < n` becomes `while i != n`: if `i` grows by one each time, there is no difference. `max(0, x)` with `if x < 0` or `x <= 0`: at zero both give zero. These are **equivalent mutants**, and no program can recognise all of them. You look at it, understand it, and go on. Others are different but unimportant: a changed text in a log message, a time limit of 31 in place of 30 seconds.",
          "So 100 % is no aim here either. If you chase every survivor, you write tests that nail down the implementation, such as `assert logger.info.called_with(\"saved order\")`. Then each harmless change breaks them. Mark such places with `# pragma: no mutate`, or leave them. The valuable ones are those at which you are startled: “If somebody turned this round, we would not notice?” In a price calculation there are usually three or four of them in the first hour."],
      c: ["warn","Not every survivor is a gap: some do the same, some do not matter. Look for those that startle you."], bad: ["mutant"], o: {"mem":{"l":"Equal mutants","c":["if x < 0 becomes if x <= 0 in max(0, x)","for 0 both give 0","equivalent, no test can kill it"],"hl":[2]}},
      f: [["mutant","mem","bad","for 0 both give 0"]], note: "TIMEOUT = 30  # pragma: no mutate", m: ["if x < 0 becomes if x <= 0 in max(0, x)","for 0 both give 0","equivalent, no test can kill it"] },
    { tag: "CASE", n: "One hour with a price module", h: "What comes out of it?", 
      p: ["`price.py` has 60 lines, 100 % branch coverage and twelve tests. mutmut finds nine survivors. Three are at borders: 50 euros for shipping, 10 pieces for the discount, 0 for an empty cart. Three new lines in a parametrized table kill them, and at the 10 pieces it turns out that the code had it wrong. Two show that the rounding was never checked, since all test prices were whole numbers. One comes from a test that compares a price with a tolerance of 1 instead of 0.01.",
          "One is an equivalent mutant, one changes a log text, and the last is a default parameter that nobody uses: it is deleted. The result of one hour: one real bug, five better tests, one line less. That is typical, and it also shows the best use: for code with rules and money, now and then, by hand or once a week. Not at each commit for the whole program."],
      c: ["key","Nine survivors: one bug, five weak tests, one piece of dead code, two that do not matter."], on: ["tests"], o: {"mem":{"l":"One hour with a price module","c":["100 % branches, 12 tests","mutmut: 9 survivors","borders, rounding and a tolerance nobody had checked"],"hl":[2]}},
      f: [["tests","mem","good","mutmut: 9 survivors"]], note: "@pytest.mark.parametrize(\"pieces, rate\", [(9, 0), (10, 5), (11, 5)])", m: ["100 % branches, 12 tests","mutmut: 9 survivors","borders, rounding and a tolerance nobody had checked"] },
    { tag: "TRADE-OFF", n: "In CI", h: "What runs when?", 
      p: ["Coverage belongs into each run: it costs little and shows new gaps. If the tests run in parallel or on several Python versions, each job writes its own file. `parallel = true` gives them different names, and `coverage combine` puts them together afterwards. Only the sum is meaningful, since code for Windows is covered only by the Windows job. If your tests start other processes, `patch = [\"subprocess\"]` in the configuration measures those too.",
          "Mutation testing for everything takes hours. Two forms work: weekly for the whole project with a report that nobody has to pass, or at each pull request only for the changed functions. The second is worth it for libraries and calculations. Never make a high mutation score a condition, or else the same game begins as with coverage. The numbers are for the team that wrote the code and not for a table that compares teams."],
      c: ["key","Coverage in each run and combined over all jobs. Mutation weekly, or for the changed code only."], on: ["cover"], o: {"mem":{"l":"In CI","c":["Linux job 82 %, Windows job 79 %","coverage combine","91 % together, that is the real value"],"hl":[2]}},
      f: [["cover","mem","good","coverage combine"]], note: "coverage combine && coverage report", m: ["Linux job 82 %, Windows job 79 %","coverage combine","91 % together, that is the real value"] },
    { tag: "INTERVIEW", n: "“Is 100 percent coverage good?”", h: "How do you answer without a slogan?", 
      p: ["“It means that every line has run in a test, not that anybody has checked the result. I use it in one direction: a line that is missing was certainly never tested. With branch coverage I also see missing `else` cases. If I want to know how good the tests are, I look at mutants or simply break a line and see whether something turns red.” This contains the difference, the sensible use and an experiment that everybody can do at once.",
          "Often there follows: “Your boss demands 90 %. What do you do?” Do not refuse and do not simply obey. Agree on the changed lines, do not let the total fall, and exclude generated code. And say what you offer in addition: mutation testing for the two modules with money in them. If somebody asks for a limit of coverage, name the code that is missing. Nobody can cover a case that nobody has thought of."],
      c: ["key","Low means a gap for sure. High means nothing for sure. Break a line and see."], on: ["tests"], o: {"mem":{"l":"“Is 100 percent coverage good?”","c":["“Is 100 % good?”","run is not the same as checked","then mutation testing as a proof"],"hl":[2]}},
      f: [["tests","mem","good","run is not the same as checked"]], note: "change > to >= by hand and run the tests: that takes ten seconds", m: ["“Is 100 % good?”","run is not the same as checked","then mutation testing as a proof"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["Measure coverage with branches, in every run, and read the missing lines rather than the number. Each gap is a missing test, dead code, a forgotten case or a justified exception. Do not demand 100 %, but do not let it get worse, and look at the changed lines in the review. Low is a warning, high is no proof.",
          "For code with rules and money ask further: would somebody notice? Mutants answer this. A survivor is a border without a test, a weak assertion or a piece of superfluous code, sometimes also nothing. You can do it without a tool at any time: change a sign, run the tests, change it back. Whoever does this for a while writes other tests, namely such that notice something. How you get there from the beginning, by writing the test first, is shown in the next lesson."],
      c: ["key","Coverage finds what was never tested. Mutants find what was tested badly."], on: ["cover"], o: {"mem":{"l":"The rules","c":["a new test is green","break the code on purpose","red? good; green? then the test is worthless"],"hl":[2]}},
      f: [["cover","mem","good","break the code on purpose"]], note: "coverage for all, mutation for the code that must not be wrong", m: ["a new test is green","break the code on purpose","red? good; green? then the test is worthless"],
      table: [["Question","Tool"],["which code was never run?","`--cov-branch`, missing lines"],["is new code tested?","coverage of the changed lines"],["do my tests notice errors?","`mutmut run`"],["is this single test good?","break the line by hand"]] },
  ],
  code: { title: 'PYTHON', name: "mini_coverage.py", src: `import dis, sys

SOURCE = '''\\
def shipping(total, vip=False):
    price = 4.99
    if total > 50:
        price = 0
    if vip:
        price = price / 2
    return price
'''

def executable(code):
    """Line numbers that can run, taken from the byte code. Functions inside count too."""
    found = {line for _, line in dis.findlinestarts(code) if line}
    for constant in code.co_consts:
        if hasattr(constant, "co_code"):
            found |= executable(constant)
    return found

def measure(calls):
    code, ran, jumps, last = compile(SOURCE, "shop.py", "exec"), set(), set(), [None]
    def trace(frame, event, arg):
        if frame.f_code.co_filename != "shop.py":
            return None
        if event == "line":
            ran.add(frame.f_lineno)
            jumps.add((last[0], frame.f_lineno))
            last[0] = frame.f_lineno
        return trace
    old = sys.gettrace()
    sys.settrace(trace)
    try:
        space = {}
        exec(code, space)
        for args in calls:
            space["shipping"](*args)
    finally:
        sys.settrace(old)
    return executable(code) - ran, {(3, 4), (3, 5), (5, 6), (5, 7)} - jumps

for calls in [(10,)], [(200, True)], [(200, True), (10,)]:
    lines, branches = measure(calls)
    print(f"calls {calls}\\n   lines missing: {sorted(lines) or 'none'}   branches missing: {sorted(branches) or 'none'}")`, out: `calls [(10,)]
   lines missing: [4, 6]   branches missing: [(3, 4), (5, 6)]
calls [(200, True)]
   lines missing: none   branches missing: [(3, 5), (5, 7)]
calls [(200, True), (10,)]
   lines missing: none   branches missing: none
` },
  codes: [{ title: 'PYTHON', name: "mini_mutmut.py", src: `import ast, copy

SOURCE = '''
def shipping(total):
    if total < 0:
        raise ValueError("negative")
    if total >= 50 or total == 0:
        return 0
    return 4.99
'''
SWAP = {ast.Lt: ast.LtE, ast.GtE: ast.Gt, ast.Eq: ast.NotEq, ast.Or: ast.And}

def mutants(tree):
    """Copies of the program with exactly one small mistake each."""
    for i, node in enumerate(ast.walk(tree)):
        changed = copy.deepcopy(tree)
        target = list(ast.walk(changed))[i]
        match node:
            case ast.Compare(ops=[op]) if type(op) in SWAP:
                target.ops = [SWAP[type(op)]()]
            case ast.BoolOp(op=op):
                target.op = SWAP[type(op)]()
            case ast.Constant(value=int() | float() as n):
                target.value = n + 1
            case _:
                continue
        yield f"line {node.lineno}: {ast.unparse(node)}  ->  {ast.unparse(target)}", changed

def survives(tree, tests):
    space = {}
    exec(compile(ast.fix_missing_locations(tree), "mutant", "exec"), space)
    try:
        return all(test(space["shipping"]) for test in tests)
    except Exception:
        return False                                          # a crash is noticed as well

def refuses(shipping, total):
    try:
        shipping(total)
    except ValueError:
        return True

weak = [lambda s: s(10) == 4.99, lambda s: s(200) == 0]                    # every branch but one
strong = [*weak, lambda s: s(50) == 0, lambda s: s(49.99) == 4.99, lambda s: s(0) == 0, lambda s: s(0.5) == 4.99, lambda s: refuses(s, -0.01)]

tree = ast.parse(SOURCE)
for name, tests in ("weak", weak), ("strong", strong):
    assert survives(tree, tests), "the original must pass"
    everything = list(mutants(tree))
    alive = [text for text, mutant in everything if survives(mutant, tests)]
    print(f"{name} tests: {len(everything) - len(alive)} of {len(everything)} killed")
    print(*(f"   survived  {text}" for text in alive), sep="\\n", end="\\n" if alive else "")`, out: `weak tests: 4 of 9 killed
   survived  line 3: total < 0  ->  total <= 0
   survived  line 3: 0  ->  1
   survived  line 5: total >= 50  ->  total > 50
   survived  line 5: 50  ->  51
   survived  line 5: 0  ->  1
strong tests: 9 of 9 killed
` }, { title: 'PYTHON', name: "pyproject.toml", norun: true, src: `[tool.coverage.run]
branch = true
source = ["shop"]
parallel = true                         # one file per process, then: coverage combine
patch = ["subprocess"]                  # measure started Python processes too

[tool.coverage.report]
show_missing = true
skip_covered = true
fail_under = 85                         # raise it when the project gets better
exclude_also = [
    "if TYPE_CHECKING:",
    "raise NotImplementedError",
    "@overload",
]

[tool.mutmut]
source_paths = ["shop"]                 # copied for the run, so name the whole package
only_mutate = ["shop/price.py"]         # the module with the money
mutate_only_covered_lines = true` }],
  quiz: [["A line is covered. What do you know for sure?",["It is right","It has run during a test","Its result was checked"],1,"Running and checking are two things. Only the opposite is certain: an uncovered line was never tested."],["`if vip: price *= 0.9`, one test with a VIP. What does branch coverage say?",["100 %","nothing, there is no else","One of two branches is missing"],2,"The jump past the block was never taken. Line coverage shows 100 %."],["A mutant `>` → `>=` survives. What does that usually mean?",["No test looks exactly at the border","The code is wrong","The tool has an error"],0,"Add the border value to the table. Sometimes a bug appears."]],
  cheat: ["Coverage counts what ran, not what was checked. Low means a gap for sure, high means nothing for sure.","Always with branches: `pytest --cov=shop --cov-branch --cov-report=term-missing`.","Read the missing lines: missing test, dead code, forgotten case, justified exception (`# pragma: no cover`).","In CI: do not let the total fall, look at changed lines, `coverage combine` over all jobs.","A mutant is the code with one small mistake. Killed: a test turned red. Survived: nobody notices.","Survivors: border not tested, weak assertion, superfluous code, or equivalent (does the same).","`mutmut run`, `mutmut results`, `mutmut show`: first for the module with the money, not for everything.","Without a tool: break a line, run the tests, put it back."],
}),
/* == end coverage-mutation == */
/* == tdd-test-design == */
'tdd-test-design': lesson({
  min: 30,
  learn: ["Work in small steps: red, green, refactor","Find the few inputs that are worth a test","Give tests names and a form that explain a failure","Tell a test of behaviour from a test of the implementation","Find the reason of a flaky test and repair it","Say honestly when TDD helps and when it does not"],
  met: ["Input", "Operation", "Result"],
  boxes: [["red","Red","bolt","a test that fails"],["green","Green","check","the simplest code"],["refac","Refactor","gear","tidy up, tests stay green"],["design","Test design","layers","which inputs, which name"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Tests at the end", h: "Why is testing afterwards so tiresome?", 
      p: ["The voucher function is finished, 60 lines, and now “only the tests” are missing. It opens the database itself, looks at the clock, and calculates in the middle of it. Each test needs three patches. So two tests are written, for the case that works, and the rest is postponed. A test that is written afterwards also has a quiet weakness: the author knows the code and tests what it does, not what it should do.",
          "**Test-driven development** turns the order round. First you write a test for a behaviour that does not exist yet. It fails. Then you write just enough code for it to pass. Then you tidy up. The result is not only a set of tests. Whoever begins with the test begins as the user of the function: what is it called, what does it need, what does it return? In this lesson you do this with a voucher and learn which tests are worth writing at all."],
      c: ["key","The test first: you become the first user of your function before you write it."], on: ["design"], o: {"mem":{"l":"Tests at the end","c":["60 finished lines with database and clock","write tests now","three patches per test, only the good case"],"hl":[2]}},
      f: [["design","mem","good","write tests now"]], note: "def test_voucher_of_ten_percent(): assert reduce(200, TEN_PERCENT) == 180", m: ["60 finished lines with database and clock","write tests now","three patches per test, only the good case"] },
    { tag: "CONCEPT", n: "Red, green, refactor", h: "How small is one step?", 
      p: ["**Red**: write one small test and see it fail. That is important. A test that you have never seen red may be unable to fail at all, for example because of a wrong name. Also look at the message: is it understandable? **Green**: make it pass, by the shortest way, even if it is ugly. `return 180` is allowed. **Refactor**: now that everything is green, tidy up, code and tests, and stay green. Then the next test.",
          "A round takes one to ten minutes. The strict separation of the last two steps is what helps. In green you may not beautify, in refactor you may not add any behaviour. So there is always only one thing in your head. If something goes wrong, the last green state is a few minutes away, and `git checkout` costs less than searching. If a step takes half an hour, it was too large: take the test back and look for a smaller one."],
      c: ["key","Red: fails for the right reason. Green: shortest way. Refactor: only the form, never new behaviour."], on: ["red"], o: {"mem":{"l":"Red, green, refactor","c":["a new behaviour","test, code, tidy up","a few minutes, then the next one"],"hl":[2]}},
      f: [["red","mem","good","test, code, tidy up"]], note: "pytest -x --lf   # the last failure first, stop at once", m: ["a new behaviour","test, code, tidy up","a few minutes, then the next one"] },
    { tag: "CASE", n: "The voucher, step by step", h: "What does this look like in real life?", 
      p: ["First test: 10 percent of 200 leaves 180. The function does not exist, red. `def reduce(total, voucher): return 180`, green. Silly? The second test, 100 becomes 90, forces the calculation: `total * (100 - voucher.percent) / 100`. Third test: a voucher of 5 euros. An `if` for the kind is added. Fourth: 5 euros off 3 euros gives 0 and not -2. `max(0, …)`. Each test has demanded exactly one line.",
          "Now the tidying: two kinds with an `if` are fine, but the date is still missing. Fifth test: an expired voucher raises `VoucherExpired`. Here you notice while writing that the test needs a date, and so you give it to the function: `reduce(total, voucher, today)`. Nobody has to patch a clock later. That is the design effect of TDD, a function that is easy to test since the test was there first. The first program below runs through all these states."],
      c: ["key","Each test demands exactly one new line. And what is awkward in the test is changed in the design."], on: ["green"], o: {"mem":{"l":"The voucher, step by step","c":["test 5: expired voucher","the test needs a date","today becomes a parameter, no patch needed"],"hl":[2]}},
      f: [["green","mem","good","the test needs a date"]], note: "with pytest.raises(VoucherExpired): reduce(200, OLD, today=date(2026, 12, 26))", m: ["test 5: expired voucher","the test needs a date","today becomes a parameter, no patch needed"] },
    { tag: "THEORY", n: "Which inputs?", h: "How many tests does a function need?", 
      p: ["You cannot try all totals from 0 to a million, and you need not. Divide the inputs into **classes** for which the function should do the same: below 50 euros, from 50 on, negative, not a number. One representative per class is enough, as the others would only confirm it. Then take the **borders** between the classes, since `<` and `<=` are confused there: 49.99, 50, 50.01. Together that makes six or seven cases and not a million.",
          "If several conditions act together, a **decision table** helps: one column per condition, one row per combination, and the last column says what shall happen. VIP or not, voucher or not, from 50 or below, that makes eight rows. While filling it in, people regularly find that nobody has decided one of the rows. The table goes straight into `parametrize`. And do not forget the usual suspects: empty, one, many, duplicates, `None`, zero, very long, umlauts and emoji."],
      c: ["key","One value per class, all borders, and a table if conditions act together."], on: ["design"], o: {"mem":{"l":"Which inputs?","c":["free shipping from 50","classes: below, from 50, invalid","10, 49.99, 50, 200, 0, -1"],"hl":[2]}},
      f: [["design","mem","good","classes: below, from 50, invalid"]], note: "empty, one, many, duplicate, zero, negative, None, \"ß\", very long", m: ["free shipping from 50","classes: below, from 50, invalid","10, 49.99, 50, 200, 0, -1"],
      table: [["Technique","Question","Finds"],["classes","where does it behave the same?","superfluous tests"],["borders","exactly at, just beside","`<` or `<=`"],["decision table","which combinations are there?","undecided cases"],["experience","what broke last time?","the usual suspects"]] },
    { tag: "CONCEPT", n: "Names and form", h: "What does a failure at three in the night tell you?", 
      p: ["`test_voucher_2 FAILED` says nothing. `test_expired_voucher_is_refused FAILED` says what is broken before you have opened a file. A good name contains the situation and the expected behaviour, not the name of the function and not “works” or “correct”. If you cannot find a name without “and”, there are two tests in it. The list of names then reads like a description of the voucher: `pytest --collect-only -q` prints it.",
          "The form is always the same: **arrange**, prepare what is needed; **act**, one call; **assert**, look at the result. With an empty line between them everybody finds their way. One act per test: if after the check another call follows and another check, the second part is never reached when the first fails. Several asserts about the same result are fine. And no logic in the test, no `if`, no loop with calculations, because who tests the test?"],
      c: ["key","Name = situation + expected behaviour. Form = arrange, act, assert, with only one act."], on: ["design"], o: {"mem":{"l":"Names and form","c":["test_expired_voucher_is_refused FAILED","you read only the name","and know already where to look"],"hl":[2]}},
      f: [["design","mem","good","you read only the name"]], note: "test_voucher_never_makes_the_total_negative", m: ["test_expired_voucher_is_refused FAILED","you read only the name","and know already where to look"] },
    { tag: "PROBLEM", n: "Tests that hinder", h: "Why does each refactoring break twenty tests?", 
      p: ["You rename a private helper and split a function in two. The behaviour is the same, but twenty tests are red. They had called `_apply_percent` directly, or checked with mocks which inner function was called in which order. Such tests hang on the **implementation**. They cost twice: at each change they must be adapted, and whoever adapts them each time soon does so without thinking. Then they find nothing any more.",
          "Test the **behaviour** through the public interface: this voucher and this total give this result. Then you can rebuild everything inside. If a private function is so complicated that you want to test it directly, it perhaps deserves to be a module of its own, with a public interface. The practical question for each test: when should it turn red? If the answer is “when the behaviour is wrong”, it is good. If it is “when somebody changes the code”, it is a brake."],
      c: ["warn","A test should turn red when the behaviour is wrong, and not when somebody tidies up."], bad: ["refac"], o: {"mem":{"l":"Tests that hinder","c":["_apply_percent is renamed","behaviour the same","20 red tests that hang on the inside"],"hl":[2]}},
      f: [["refac","mem","bad","behaviour the same"]], note: "assert reduce(200, TEN_PERCENT, today) == 180   # and not: _apply_percent was called", m: ["_apply_percent is renamed","behaviour the same","20 red tests that hang on the inside"] },
    { tag: "CONCEPT", n: "A bug is a missing test", h: "What do you do first with a bug report?", 
      p: ["A customer reports that the voucher “SUMMER” does not work. Do not look for the line at once. First write a test that shows the bug: `reduce_by_code(\"summer \", …)`, with the space the customer copied along. See it fail. Now you know that you have understood the error and not something similar. Then repair it, green. The test stays, and this bug cannot come back unnoticed. That is called a **regression test**.",
          "The order matters. If you repair first and write the test afterwards, you do not know whether it would have noticed the bug at all. You can still check it: take the repair back for a moment, `git stash` for the source file, and the test must turn red. Afterwards ask one more question: which other places have the same problem? Perhaps the codes for gift cards are compared with spaces too. A bug seldom comes alone, and now you know what to look for."],
      c: ["key","First a test that shows the bug, then the repair. A test never seen red proves nothing."], on: ["red"], o: {"mem":{"l":"A bug is a missing test","c":["code \"summer \" with a space","test red, repair, test green","the bug cannot come back unnoticed"],"hl":[2]}},
      f: [["red","mem","good","test red, repair, test green"]], note: "def test_code_with_spaces_and_lower_case_is_accepted(): ...", m: ["code \"summer \" with a space","test red, repair, test green","the bug cannot come back unnoticed"] },
    { tag: "PROBLEM", n: "Flaky tests", h: "Why does it fail only sometimes?", 
      p: ["A test that turns out differently without any change in the code is called **flaky**. The usual reasons: time, for example midnight, time zones, or a `sleep` that is just too short. Order and shared state. Unsorted results, from a set or from SQL without `ORDER BY`. Chance without a seed. Network. Parallel threads. And floating-point numbers compared with `==`. A real error may be behind it too: a race that sometimes happens to customers as well.",
          "The damage goes beyond this test. After the third “just run it again” nobody believes a red build any more, and the real error is waved through with the rest. So take it seriously. Repeat the test a hundred times and in random order in order to see it, with time and chance passed in. If you cannot repair it today, move it into **quarantine**: a mark, a ticket with a name and a date, its own job. Automatic repetition hides it, and with it perhaps the race."],
      c: ["warn","“Just run it again” trains everybody to ignore red. Look for the reason or put it into quarantine with a date."], bad: ["design"], o: {"mem":{"l":"Flaky tests","c":["red once in thirty runs","time, order, chance, network, threads?","pass it in, sort it, wait for a condition"],"hl":[2]}},
      f: [["design","mem","bad","time, order, chance, network, threads?"]], note: "assert sorted(names) == [\"Ann\", \"Bob\"]   # a set has no order", m: ["red once in thirty runs","time, order, chance, network, threads?","pass it in, sort it, wait for a condition"] },
    { tag: "TRADE-OFF", n: "When does TDD help?", h: "Must I always write the test first?", 
      p: ["It helps most where the expected result is clear and the way there is not: rules, prices, parsers, algorithms, and with each bug. There you win twice, a safety net and a good interface. It helps less when you do not know yet what you want. If you try out a new library or a layout, write a **spike**: throw-away code to learn something. Then delete it and start properly, with a test.",
          "Studies find fewer errors with TDD and a somewhat longer time for the first version; how much depends on the team. Some of the benefit comes from the small steps and not from the order. So you need not be dogmatic. What remains right in any case: no behaviour is finished without a test, you have seen each test red once, and the test does not come a week later. Whether it was written two minutes before or two minutes after the code matters less than people argue."],
      c: ["key","Clear expectation: test first. Unclear one: spike, throw away, then test. Never a week later."], on: ["green"], o: {"mem":{"l":"When does TDD help?","c":["“how does this API behave at all?”","spike without tests","learned, deleted, then red, green, refactor"],"hl":[2]}},
      f: [["green","mem","good","spike without tests"]], note: "small steps + seen red + the same day", m: ["“how does this API behave at all?”","spike without tests","learned, deleted, then red, green, refactor"] },
    { tag: "CONCEPT", n: "Testing refusals", h: "How do I check that something must fail?", 
      p: ["Half of a function is what it refuses. `with pytest.raises(VoucherExpired):` is green only if exactly this error or a subclass of it comes. Two slips make it worthless. The first: `pytest.raises(Exception)` also accepts the NameError of your own typing mistake. So name the most precise type, and with `match=\"expired on\"` a part of the message. The second: too many lines in the block. If the preparation already raises a ValueError, the test is green, and the function was never called. Only the one call belongs inside.",
          "After a refusal check the state as well: was nothing stored, no mail sent, is the cart as before? A function that raises and has done half of its work is worse than one that does not raise at all. And test the neighbour that must **not** be refused, the voucher on its last valid day. Otherwise a function that refuses everything would pass all your tests for refusals. For warnings there is `pytest.warns` with the same rules."],
      c: ["key","The precise type, only the one call in the block, afterwards the state, and the neighbour that is allowed."], on: ["red"], o: {"mem":{"l":"Testing refusals","c":["with pytest.raises(Exception): redcue(…)","NameError by a slip","green, although nothing was tested"],"hl":[2]}},
      f: [["red","mem","good","NameError by a slip"]], note: "with pytest.raises(VoucherExpired, match=\"expired on\"): reduce(200, OLD, today)", m: ["with pytest.raises(Exception): redcue(…)","NameError by a slip","green, although nothing was tested"] },
    { tag: "CONCEPT", n: "Good test data", h: "Which numbers do you put into a test?", 
      p: ["Numbers tell something or hide something. `reduce(200, 10 percent) == 180` can be checked in your head; `reduce(1734.56, …)` cannot. But beware of values with which a mistake makes no difference: with 100 euros and 50 percent, “percent off” and “percent remaining” give the same result. With 2 the operations `x + x`, `x * x` and `x ** 2` agree. Choose values that tell wrong versions apart: 200 and 10.",
          "Only what matters belongs in the test. If the name of the customer is irrelevant, it should not appear, so use a factory with defaults. If it is relevant, name it in a telling way: `expired`, `vip`, not `c1`, `c2`. Repeating a few lines is fine: in tests readability is worth more than avoiding repetition. For money take `Decimal` or whole cents, for floats `pytest.approx(0.3)`. And never real customer data, not even “for the moment”."],
      c: ["key","Values you can check in your head and that tell wrong versions apart. Nothing superfluous in the test."], on: ["design"], o: {"mem":{"l":"Good test data","c":["100 euros, 50 percent off","percent off and percent remaining give 50","the mistake stays hidden; take 200 and 10"],"hl":[2]}},
      f: [["design","mem","good","percent off and percent remaining give 50"]], note: "assert total == pytest.approx(0.3)   # floats never with ==", m: ["100 euros, 50 percent off","percent off and percent remaining give 50","the mistake stays hidden; take 200 and 10"] },
    { tag: "INTERVIEW", n: "Pair programming in the interview", h: "What do they look at in a TDD exercise?", 
      p: ["Often it is a small task with 45 minutes: a price calculator, bowling, Roman numerals. It is not about finishing. It is about how you work. Ask first, two or three questions about unclear cases. Write a list of the tests that you see. Start with the simplest one, let it fail visibly, make it green, and say aloud when you tidy up. Large leaps are the usual mistake: a complete solution with one test afterwards.",
          "Questions for this: “Why see it red first?” Since otherwise you do not know whether the test can fail. “How many tests are enough?” One per class of input, the borders, and each bug; I stop when no new test would surprise me. “What about private methods?” Through the public interface. “What do you do with a flaky test?” Reason, repair, or quarantine with a date. And if you say when you do not use TDD, you sound like someone who has really used it."],
      c: ["key","Ask, make a list, small steps, tidy up aloud. The way counts, not the finished solution."], on: ["red"], o: {"mem":{"l":"Pair programming in the interview","c":["45 minutes, Roman numerals","I → 1, II → 2, IV → 4 …","five small rounds and one tidy-up beat a big leap"],"hl":[2]}},
      f: [["red","mem","good","I → 1, II → 2, IV → 4 …"]], note: "TODO list: 1, 2, 4, 9, 40, invalid, empty", m: ["45 minutes, Roman numerals","I → 1, II → 2, IV → 4 …","five small rounds and one tidy-up beat a big leap"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["Small steps: a test that fails, the shortest code, tidy up. Whatever is awkward in the test is a hint about the design, so listen to it. Choose inputs with classes, borders and tables and not by feeling. Name each test after situation and behaviour, build it as arrange, act, assert, and check what comes out and not how it is made.",
          "A bug first gets a test and then a repair. A flaky test gets a reason or a quarantine with a date, never just a second attempt. And stay relaxed about the order, as long as you have seen each test red and it is written on the same day. Now you have many good tests. If the run takes twenty minutes, nobody starts it any more. How it becomes fast again is the last lesson of this module."],
      c: ["key","Red, green, tidy up. Behaviour and not implementation. And no test without having seen it red."], on: ["refac"], o: {"mem":{"l":"The rules","c":["a new requirement","list of cases: classes, borders","one small test after the other"],"hl":[2]}},
      f: [["refac","mem","good","list of cases: classes, borders"]], note: "test_<situation>_<expected behaviour>", m: ["a new requirement","list of cases: classes, borders","one small test after the other"],
      table: [["Situation","Do"],["new rule","red, green, refactor"],["bug report","test that shows it, then repair"],["many conditions","decision table → `parametrize`"],["unknown library","spike, delete, then test"],["fails sometimes","find the reason or quarantine with a date"]] },
  ],
  code: { title: 'PYTHON', name: "voucher_tdd.py", src: `from datetime import date
from typing import NamedTuple

class Voucher(NamedTuple):
    kind: str
    value: int
    until: date

class VoucherExpired(Exception): ...

TODAY = date(2026, 12, 26)
TEN = Voucher("percent", 10, TODAY)                       # the last valid day is a border: today
FIVE = Voucher("euro", 5, TODAY)
OLD = Voucher("percent", 10, date(2026, 12, 25))

def refused(reduce, *args):
    try:
        reduce(*args)
    except VoucherExpired:
        return True

TESTS = [
    ("ten percent off", lambda f: f(200, TEN, TODAY) == 180),
    ("percentage depends on the total", lambda f: f(100, TEN, TODAY) == 90),
    ("fixed amount off", lambda f: f(30, FIVE, TODAY) == 25),
    ("total never becomes negative", lambda f: f(3, FIVE, TODAY) == 0),
    ("expired voucher is refused", lambda f: refused(f, 200, OLD, TODAY)),
]

def v0(total, voucher, today): return None
def v1(total, voucher, today): return 180
def v2(total, voucher, today): return total * (100 - voucher.value) / 100
def v3(total, voucher, today):
    return total - voucher.value if voucher.kind == "euro" else v2(total, voucher, today)
def v4(total, voucher, today): return max(0, v3(total, voucher, today))
def v5(total, voucher, today):
    if today > voucher.until:
        raise VoucherExpired(voucher.until)
    off = total * voucher.value / 100 if voucher.kind == "percent" else voucher.value    # tidied up
    return max(0, total - off)

for step, code in enumerate([v0, v1, v2, v3, v4, v5]):
    marks = "".join("." if test(code) else "F" for _, test in TESTS[:step + 1])
    now = TESTS[step][0] if step < len(TESTS) else "all green, tidied up"
    print(f"{code.__name__}  {marks:6}  {'red:  ' if 'F' in marks else 'green:'} {now}")`, out: `v0  F       red:   ten percent off
v1  .F      red:   percentage depends on the total
v2  ..F     red:   fixed amount off
v3  ...F    red:   total never becomes negative
v4  ....F   red:   expired voucher is refused
v5  .....   green: all green, tidied up
` },
  codes: [{ title: 'PYTHON', name: "find_polluter.py", src: `import random

STATE = {"currency": "EUR"}

def test_total(): assert STATE["currency"] == "EUR"
def test_names(): assert sorted({"Bob", "Ann"}) == ["Ann", "Bob"]
def test_dollar():
    STATE["currency"] = "USD"                             # forgets to put it back
    assert STATE["currency"] == "USD"
def test_empty(): assert sum([]) == 0

TESTS = [test_total, test_names, test_dollar, test_empty]

def failures(tests):
    STATE["currency"] = "EUR"                             # like a fresh process
    failed = []
    for test in tests:
        try:
            test()
        except AssertionError:
            failed.append(test)
    return failed

print("usual order:", [t.__name__ for t in failures(TESTS)] or "all green")

rng, runs, red = random.Random(3), 200, 0
for _ in range(runs):
    order = rng.sample(TESTS, len(TESTS))
    if bad := failures(order):
        red, victim, before = red + 1, bad[0], order[:order.index(bad[0])]
print(f"random order: red in {red / runs:.0%} of the runs, victim: {victim.__name__}")

while len(before) > 1:                                    # halve the tests that ran before the victim
    half = before[:len(before) // 2]
    before = half if victim in failures([*half, victim]) else before[len(before) // 2:]
print("polluter:", before[0].__name__)`, out: `usual order: all green
random order: red in 45% of the runs, victim: test_total
polluter: test_dollar
` }, { title: 'PYTHON', name: "test_shipping.py", norun: true, src: `import pytest

@pytest.mark.parametrize("vip, voucher, total, expected", [
    # VIP    voucher  total   what the shop has decided
    (False, False,   49.99,  4.99),
    (False, False,   50,     0),
    (False, True,    49.99,  4.99),
    (False, True,    50,     4.99),      # with a voucher: only from 60 (nobody had decided this)
    (True,  False,   0.01,   0),
    (True,  True,    0.01,   0),
])
def test_shipping_follows_the_decision_table(vip, voucher, total, expected):
    assert shipping(total, vip=vip, voucher=voucher) == expected

def test_voucher_code_ignores_spaces_and_case():
    code = " summer "                                    # arrange: as copied from the mail (bug 512)

    voucher = find_voucher(code)                         # act

    assert voucher.value == 10                           # assert` }],
  quiz: [["Why should you see a new test fail first?",["So that the statistics are right","Since otherwise you do not know whether it can fail at all","pytest demands it"],1,"A wrong name or a missing assert makes a test that is always green."],["Free shipping from 50 euros. Which values are most important?",["10, 20, 30","0 to 100 in steps of one","49.99, 50, 50.01"],2,"At the border `<` and `<=` differ. In addition one value from each class."],["A test fails once in thirty runs. What is the worst reaction?",["Run it again each time until it is green","Move it into quarantine with a date","Look for shared state"],0,"Then everybody learns to ignore red, and a real race stays hidden."]],
  cheat: ["Red: one small test, see it fail. Green: shortest way. Refactor: tidy up, no new behaviour.","Inputs: one value per class, all borders, a decision table for combined conditions, the usual suspects.","Name: situation + expected behaviour. Form: arrange, act, assert, one act per test.","Test the behaviour through the public interface, not private functions and orders of calls.","Bug: first a test that shows it, then the repair. Take the repair back to check the test.","Flaky: time, order, unsorted results, chance, network, threads. Repair, or quarantine with a date.","Values you can check in your head and that tell wrong versions apart: 200 and 10 %, not 100 and 50 %.","Unclear task: spike, throw away, then begin with a test."],
}),
/* == end tdd-test-design == */
/* == test-speed-ci == */
'test-speed-ci': lesson({
  min: 30,
  learn: ["Find out where the time of a test run goes","Remove the usual brakes: sleeps, imports, setup","Run tests in parallel with xdist, and know what must be separate","Choose the right tests while working, without losing any in CI","Test several Python versions with nox or tox","Build a CI pipeline that reports errors in minutes"],
  met: ["Input", "Operation", "Result"],
  boxes: [["suite","Test suite","check","1,200 tests"],["time","Time","timer","--durations=20"],["workers","Workers","cpu","pytest -n auto"],["ci","CI","cloud","each push"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Twenty minutes", h: "What happens when tests are slow?", 
      p: ["The shop has 1,200 tests, and the run takes twenty minutes. So nobody starts it any more before a push. Errors appear in CI, when you are already busy with something else. You repair, push, and wait another twenty minutes. Because waiting is annoying, changes get larger, and in large changes errors are harder to find. Slow tests thus cost more than the time on the clock. They change how a team works.",
          "Two times are worth a goal. While working, the tests for the module you are changing should take under ten seconds, since then you start them by yourself. In CI a push should have an answer in under ten minutes. The way there is always the same: measure, remove the largest brakes, then run in parallel, and only then choose. Who begins with parallel runs spreads the sleeps over eight processors."],
      c: ["key","Under ten seconds while working, under ten minutes in CI. First measure, then speed up."], on: ["suite"], o: {"mem":{"l":"Twenty minutes","c":["20 minutes per run","nobody starts it locally","errors come late, changes get larger"],"hl":[2]}},
      f: [["suite","mem","good","nobody starts it locally"]], note: "pytest --durations=20", m: ["20 minutes per run","nobody starts it locally","errors come late, changes get larger"] },
    { tag: "CONCEPT", n: "Measure", h: "Where do the twenty minutes go?", 
      p: ["`pytest --durations=20` lists the twenty slowest parts, separated into `setup`, `call` and `teardown`. Nearly always the same picture appears: a few tests take most of the time. If there is much under `setup`, a fixture is built too often. If `call` is long, look for sleeps, real network and large test data. Add `--durations-min=0.5` to hide the small ones.",
          "What does not appear in the list is the start. If pytest is silent for eight seconds before the first dot, collecting is slow: `pytest --collect-only -q` measures it. The reason is usually an import, since each test file imports the program, and this imports pandas although only one function needs it. `python -X importtime -c \"import shop\"` shows which module costs how much. For everything else a profiler helps: a slow test is a normal slow program."],
      c: ["key","`--durations` for tests and fixtures, `--collect-only` and `-X importtime` for the start."], on: ["time"], o: {"mem":{"l":"Measure","c":["1,200 tests, 20 minutes","--durations=20","15 tests take 11 minutes of it"],"hl":[2]}},
      f: [["time","mem","good","--durations=20"]], note: "python -X importtime -c \"import shop\"", m: ["1,200 tests, 20 minutes","--durations=20","15 tests take 11 minutes of it"] },
    { tag: "SOLUTION", n: "The usual brakes", h: "What can I remove without losing anything?", 
      p: ["First **sleeps**. `time.sleep(2)` until something is finished becomes waiting for a condition, or time is passed in and nobody waits. Second **setup that is repeated**: a container or a client per test instead of per session. Third **real network**: answers above the network. Fourth **oversized data**: 10,000 rows, although three show the same. Fifth **expensive functions with a purpose**: hashing passwords is slow on purpose, so take a lower cost in the test settings.",
          "Sixth, tests on the wrong level. If thirty cases of a price rule run through HTTP and database, one integration test is enough for the way, and thirty unit tests check the rule in a tenth of a second. That is often the largest gain, and the tests even become clearer. Go through the list from the top and measure after each step. In most suites half of the time disappears within a day, without a single test being lost."],
      c: ["key","Sleeps, repeated setup, network, large data, costly hashes, and tests on the wrong level."], on: ["time"], o: {"mem":{"l":"The usual brakes","c":["30 price cases through HTTP: 9 s","1 through HTTP, 30 directly","0.4 s, and the same is checked"],"hl":[2]}},
      f: [["time","mem","good","1 through HTTP, 30 directly"]], note: "PASSWORD_ROUNDS = 4   # only in the test settings", m: ["30 price cases through HTTP: 9 s","1 through HTTP, 30 directly","0.4 s, and the same is checked"],
      table: [["Brake","Instead"],["`sleep(2)`","wait for a condition, or a fake clock"],["container per module","per session, plus rollback"],["real network","respx, MockTransport"],["10,000 rows","three"],["30 cases through HTTP","1 through HTTP, 30 unit tests"]] },
    { tag: "CONCEPT", n: "In parallel with xdist", h: "How do eight cores help me?", 
      p: ["`pytest -n auto` from the plugin pytest-xdist starts one worker process per core. Each collects all tests, and the main process hands them out. Twenty minutes do not become two and a half, though. Starting the workers costs time, each builds its own session fixtures, and the database is the same for all. A factor of three to five with eight cores is a good result. For a suite of five seconds it is not worth it: it becomes slower.",
          "How the tests are handed out is decided by `--dist`. `load` gives work to whoever is free. `loadscope` and `loadfile` keep the tests of a class, a module or a file together, so that an expensive module fixture is built only once. `worksteal` begins with equal parts, and whoever is finished takes from the others, which is good for very different durations. The longest single test sets the limit: if one takes three minutes, the run cannot be shorter."],
      c: ["key","One process per core. The gain is limited by setup per worker, shared resources and the longest test."], on: ["workers"], o: {"mem":{"l":"In parallel with xdist","c":["8 workers, 20 minutes","handed out by --dist","about 5 minutes, not 2.5"],"hl":[2]}},
      f: [["workers","mem","good","handed out by --dist"]], note: "pytest -n auto --dist worksteal", m: ["8 workers, 20 minutes","handed out by --dist","about 5 minutes, not 2.5"] },
    { tag: "PROBLEM", n: "What workers share", h: "Why does it fail only with -n 8?", 
      p: ["Workers are processes, so they do not share variables. But they share everything outside: the database, files, ports, the Redis. Test A in worker 1 empties the table in which test B in worker 3 has just written. Alone everything is green. Such errors depend on chance and are therefore flaky. The remedy: each worker gets its own things. The fixture `worker_id` contains `gw0`, `gw1` and so on, and from it a name is made, `test_gw3`.",
          "Then write only into `tmp_path`, never into a fixed file. Let the system choose ports: port 0 means “any free one”. And if something may really be done only once for all, such as building a template database, protect it with a file lock; the documentation of xdist shows a recipe for it. If your tests are already independent in random order, only this outer part is missing. If they are not, xdist will tell you so, because the order is different every time."],
      c: ["warn","A session fixture exists once per worker. Database, files and ports must be separate too."], bad: ["workers"], o: {"mem":{"l":"What workers share","c":["gw1 empties orders, gw3 counts orders","the same database","red now and then; test_gw1 and test_gw3 separate them"],"hl":[2]}},
      f: [["workers","mem","bad","the same database"]], note: "def database(worker_id): name = f\"test_{worker_id}\"", m: ["gw1 empties orders, gw3 counts orders","the same database","red now and then; test_gw1 and test_gw3 separate them"] },
    { tag: "CONCEPT", n: "Choosing while you work", h: "Must I always run everything?", 
      p: ["No, while working you choose. `pytest tests/test_price.py` or `-k voucher` for the subject. `--lf` runs only those that failed last time, `--ff` these first and then the rest. `-x` stops at the first error, and `--sw` (stepwise) stops too and goes on there next time. Together, `pytest -x --ff`, this gives the shortest way from a repair to an answer. A watcher such as pytest-watcher starts the run at each save.",
          "A step further goes the selection by change. pytest-testmon remembers which test ran through which lines and runs only those that are touched by your change. That works very well locally. In CI be careful: a change in a configuration file, a template or a dependency is not seen by such tools. So at least before the merge everything runs. The second program below shows the idea with the import graph: who imports the changed module, directly or through others?"],
      c: ["key","Locally choose, `-x --ff`. Before the merge everything runs."], on: ["suite"], o: {"mem":{"l":"Choosing while you work","c":["changed: shop/price.py","which tests reach it?","40 of 1,200 at once, all before the merge"],"hl":[2]}},
      f: [["suite","mem","good","which tests reach it?"]], note: "pytest -x --ff -k voucher", m: ["changed: shop/price.py","which tests reach it?","40 of 1,200 at once, all before the merge"] },
    { tag: "CONCEPT", n: "nox and tox", h: "How do I test on five Python versions?", 
      p: ["A library promises Python 3.11 to 3.15. So its tests must run on each, in a fresh environment, with the installed package and not with the source folder. **tox** describes this in a configuration file: a list of environments and the commands for each. **nox** does the same with a Python file: functions with `@nox.session(python=[\"3.11\", \"3.15\"])` that install and run. Both create virtual environments, reuse them, and can use uv for it, which makes it much faster.",
          "The second benefit is the same command everywhere. `nox -s tests` does on your laptop what CI does. Thus “it works on my machine” disappears, and the CI file becomes short. Further sessions are for linting, types and documentation. For an application that runs on exactly one version you hardly need it; there `uv run pytest` is enough. But one job with the lowest permitted versions of the dependencies is valuable for every library."],
      c: ["key","tox: configuration, nox: Python code. Both: fresh environments, several versions, the same command as CI."], on: ["ci"], o: {"mem":{"l":"nox and tox","c":["nox -s tests","one environment per Python version","3.11 to 3.15, each with the installed package"],"hl":[2]}},
      f: [["ci","mem","good","one environment per Python version"]], note: "@nox.session(python=[\"3.11\", \"3.14\", \"3.15\"], venv_backend=\"uv\")", m: ["nox -s tests","one environment per Python version","3.11 to 3.15, each with the installed package"] },
    { tag: "CONCEPT", n: "The pipeline", h: "What runs in CI, and in which order?", 
      p: ["Order by speed and by probability. First linting and format, 10 seconds: whoever forgot a comma should not wait for ten minutes. At the same time types and unit tests. Then integration tests with a database as a service. Last, only on the main branch or at night, end-to-end tests, all Python versions and live tests. Each stage that fails saves the following ones. But let the tests within one stage run to the end, so that you see all errors at once and not only the first.",
          "Then the small things that save minutes each time. Cache the packages, with the lock file as the key. Cancel the old run when a new push to the same branch arrives. Set a time limit, `timeout-minutes: 15`, or else a hanging test blocks a machine for hours. Store reports as artifacts even after a failure. And let the main branch be green always: whoever breaks it repairs it at once or takes the change back."],
      c: ["key","Fast and frequent errors first. Cache by lock file, cancel old runs, set a time limit."], on: ["ci"], o: {"mem":{"l":"The pipeline","c":["git push","lint 10 s, unit 40 s, integration 4 min","the usual error is reported in under a minute"],"hl":[2]}},
      f: [["ci","mem","good","lint 10 s, unit 40 s, integration 4 min"]], note: "concurrency: {group: ci-${{ github.ref }}, cancel-in-progress: true}", m: ["git push","lint 10 s, unit 40 s, integration 4 min","the usual error is reported in under a minute"] },
    { tag: "TRADE-OFF", n: "Split over machines", h: "What if one machine is no longer enough?", 
      p: ["If the suite is still too slow in parallel, distribute it over several machines. CI starts four jobs, each gets a number and runs a quarter. By file names it is unfair: one gets all slow ones and the others wait. So divide by measured time, with pytest-split: `pytest --splits 4 --group 1` reads the durations of earlier runs and makes groups of equal length. The first program below shows how large the difference is.",
          "Each machine costs money and its own start: fetching the source, installing packages, starting the database, often a minute. With four machines you pay this four times. So it is worth it only if the tests themselves clearly take longer than the start. The coverage must be put together afterwards, `coverage combine`. And ask first whether a suite that needs ten machines contains tests that nobody would miss. Deleting is also a way of speeding up."],
      c: ["key","Divide by measured time and not by file name. Every machine pays for its own start."], on: ["workers"], o: {"mem":{"l":"Split over machines","c":["4 machines, sorted by name","one gets all slow ones: 9 min","by time: 5 min each"],"hl":[2]}},
      f: [["workers","mem","good","one gets all slow ones: 9 min"]], note: "pytest --splits 4 --group ${{ matrix.group }}", m: ["4 machines, sorted by name","one gets all slow ones: 9 min","by time: 5 min each"] },
    { tag: "PROBLEM", n: "Red without a reason", h: "How do I keep CI trustworthy?", 
      p: ["CI is only useful if red means “something is broken”. Three things destroy this. **Flaky tests**: count them, and put them into quarantine with a date, as in the last lesson. **Foreign services**: a package server that does not answer, a sandbox with maintenance; so a cache, recorded answers, and live tests in a job that does not block. **Updates by themselves**: yesterday green, today red without a commit, because a dependency released a new version. A lock file prevents this.",
          "Automatic repetition, `--reruns 2`, is tempting. It makes the line green and hides that every tenth order gets lost in a race. If you use it, then only for marked tests, and write a report of what was repeated. And look once a month at the numbers: how long does the run take, how often is it red without a cause, which tests have never failed in two years and take a minute? A test suite needs care like any other program."],
      c: ["warn","Red must mean “broken”. Quarantine, lock file, no foreign services, no silent repetition."], bad: ["ci"], o: {"mem":{"l":"Red without a reason","c":["--reruns 2 for everything","green at the second attempt","the race in production stays undiscovered"],"hl":[2]}},
      f: [["ci","mem","bad","green at the second attempt"]], note: "uv sync --locked   # the same versions as yesterday", m: ["--reruns 2 for everything","green at the second attempt","the race in production stays undiscovered"] },
    { tag: "CASE", n: "From twenty minutes to four", h: "Which step brought how much?", 
      p: ["The shop goes through it in two days. Measuring: 15 tests take 11 minutes, eight of them with sleeps. Fake clock and waiting for conditions: minus 7 minutes. The database container started per module, now per session with rollback: minus 4. Thirty price cases moved from HTTP to unit tests, and a lower cost for password hashes: minus 1.5. The import of pandas moved into the one function that needs it: minus half a minute. Seven minutes are left, without parallel runs.",
          "Then `-n 4` on the CI machine: a database per worker, two hidden dependencies found by the way and repaired. Three minutes, and with installation from the cache four in all. Locally the unit tests take six seconds and run at each save. The order was right: whoever had begun with `-n 4` would have had six minutes, with sleeps in four processes, and would have believed that nothing more was possible."],
      c: ["key","20 → 7 by tidying up, 7 → 3 by parallel runs. In this order."], on: ["time"], o: {"mem":{"l":"From twenty minutes to four","c":["20 min","sleeps −7, container −4, level −1.5, import −0.5","7 min, then -n 4: 3 min"],"hl":[2]}},
      f: [["time","mem","good","sleeps −7, container −4, level −1.5, import −0.5"]], note: "measure → remove → parallel → choose", m: ["20 min","sleeps −7, container −4, level −1.5, import −0.5","7 min, then -n 4: 3 min"] },
    { tag: "INTERVIEW", n: "“The tests take an hour”", h: "What do you do first?", 
      p: ["Do not begin with “xdist”. Begin with “I measure”. “With `--durations` I see whether it is a few tests, the fixtures or the start. Typical are sleeps, containers per module, and rules that are tested through HTTP. Only then do I run in parallel, with a database per worker, and then over several machines, divided by time.” The order shows that you have done it. If you add that locally ten seconds count, and in CI ten minutes, there is a goal as well.",
          "Follow-up questions: “What goes wrong with xdist?” Shared databases, files, ports, and hidden dependencies between tests. “What does your pipeline look like?” Fast checks first, cache, cancelled old runs, time limit. “How do you deal with flaky tests in CI?” Quarantine instead of repetition. “Would you run only the affected tests in CI?” On a branch yes, for a quick answer, but everything before the merge. For seniors the cost counts too: which test would you delete?"],
      c: ["key","Measure, remove brakes, then parallel, then machines. And a goal: 10 seconds, 10 minutes."], on: ["time"], o: {"mem":{"l":"“The tests take an hour”","c":["“xdist makes it flaky, why?”","shared database, files, ports","one of each per worker"],"hl":[2]}},
      f: [["time","mem","good","shared database, files, ports"]], note: "“First I would look at --durations=20.”", m: ["“xdist makes it flaky, why?”","shared database, files, ports","one of each per worker"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["Measure first, and take the largest brakes away: sleeps, repeated setup, network, data, wrong level. Then use all cores, with a database, files and ports of its own for each worker. While working you choose with `-x --ff` and `-k`, before the merge everything runs. In CI the fast checks come first, versions are locked, old runs are cancelled, and each job has a time limit.",
          "With this the module ends. You can build fixtures, turn one test into many, use doubles honestly, let the computer search for inputs, test joints for real, measure whether the tests notice anything, and work in small steps. All of it serves one aim: that you can change code without fear. The next module is about how this code gets to others: packages, versions and dependencies, and releases that nobody has to be afraid of."],
      c: ["key","Fast tests get started. Tests that get started find errors."], on: ["suite"], o: {"mem":{"l":"The rules","c":["a suite that is too slow","measure → remove → parallel → choose","10 seconds locally, 10 minutes in CI"],"hl":[2]}},
      f: [["suite","mem","good","measure → remove → parallel → choose"]], note: "pytest -x --ff   locally;   pytest -n auto --cov   in CI", m: ["a suite that is too slow","measure → remove → parallel → choose","10 seconds locally, 10 minutes in CI"],
      table: [["Question","Command"],["what is slow?","`pytest --durations=20`"],["slow start?","`python -X importtime -c \"import shop\"`"],["all cores","`pytest -n auto`"],["last failures first","`pytest -x --ff`"],["several Python versions","`nox -s tests`"]] },
  ],
  code: { title: 'PYTHON', name: "spread.py", src: `import heapq

FILES = {                                                   # seconds per test, as measured by --durations
    "test_a_checkout.py": [60, 55, 50, 45],
    "test_b_import.py": [90],
    "test_c_price.py": [1] * 30,
    "test_d_search.py": [20, 20, 20],
    "test_e_users.py": [5] * 12,
    "test_f_mail.py": [30, 10],
}
TESTS = [seconds for tests in FILES.values() for seconds in tests]

def by_name(tests, workers):
    """The list cut into pieces with the same number of tests."""
    size = -(-len(tests) // workers)
    return [sum(tests[i:i + size]) for i in range(0, len(tests), size)]

def load(tests, workers):
    """Whoever is free gets the next one."""
    free = [0] * workers
    for seconds in tests:
        heapq.heappush(free, heapq.heappop(free) + seconds)
    return free

def report(name, times):
    print(f"{name:32} ready after {max(times):3} s, idle {sum(max(times) - t for t in times):3} s")

print(f"{len(TESTS)} tests, one after the other: {sum(TESTS)} s")
report("4 parts of equal number", by_name(TESTS, 4))
report("whole files, to whoever is free", load([sum(t) for t in FILES.values()], 4))
report("single tests, to whoever is free", load(TESTS, 4))
report("the longest first", load(sorted(TESTS, reverse=True), 4))
report("16 workers", load(sorted(TESTS, reverse=True), 16))
print("The longest single test is the limit:", max(TESTS), "s")`, out: `52 tests, one after the other: 490 s
4 parts of equal number          ready after 308 s, idle 742 s
whole files, to whoever is free  ready after 210 s, idle 350 s
single tests, to whoever is free ready after 135 s, idle  50 s
the longest first                ready after 123 s, idle   2 s
16 workers                       ready after  90 s, idle 950 s
The longest single test is the limit: 90 s
` },
  codes: [{ title: 'PYTHON', name: "affected.py", src: `import ast

FILES = {
    "shop.price": "from decimal import Decimal",
    "shop.cart": "from shop.price import total\\nimport json",
    "shop.mail": "import smtplib",
    "shop.api": "from shop import cart, mail",
    "tests.test_price": "from shop.price import total",
    "tests.test_cart": "from shop.cart import Cart",
    "tests.test_api": "from shop.api import app",
    "tests.test_mail": "import shop.mail",
}

def imports(source):
    for node in ast.walk(ast.parse(source)):
        if isinstance(node, ast.Import):
            yield from (alias.name for alias in node.names)
        elif isinstance(node, ast.ImportFrom):
            yield node.module
            yield from (f"{node.module}.{alias.name}" for alias in node.names)

USED_BY = {name: set() for name in FILES}
for name, source in FILES.items():
    for used in imports(source):
        if used in FILES:
            USED_BY[used].add(name)

def affected(changed):
    """Tests that reach a changed module, directly or through others."""
    if not set(changed) <= FILES.keys():
        return sorted(n for n in FILES if n.startswith("tests."))     # pyproject.toml & co.: run everything
    seen, todo = set(changed), list(changed)
    while todo:
        new = USED_BY[todo.pop()] - seen
        seen |= new
        todo += new
    return sorted(n for n in seen if n.startswith("tests."))

for change in ["shop.mail"], ["shop.price"], ["tests.test_cart"], ["pyproject.toml"]:
    print(f"{change[0]:16} -> {', '.join(n.removeprefix('tests.') for n in affected(change))}")`, out: `shop.mail        -> test_api, test_mail
shop.price       -> test_api, test_cart, test_price
tests.test_cart  -> test_cart
pyproject.toml   -> test_api, test_cart, test_mail, test_price
` }, { title: 'PYTHON', name: "noxfile.py", norun: true, src: `import nox

nox.options.default_venv_backend = "uv"
nox.options.sessions = ["lint", "tests"]

@nox.session
def lint(session):
    session.install("ruff")
    session.run("ruff", "check", ".")
    session.run("ruff", "format", "--check", ".")

@nox.session(python=["3.11", "3.12", "3.13", "3.14", "3.15"])
def tests(session):
    session.install(".[test]")                       # the built package, not the source folder
    session.run("pytest", "-n", "auto", *session.posargs)` }, { title: 'PYTHON', name: "ci.yml", norun: true, src: `name: ci
on: [push, pull_request]
concurrency:
  group: ci-\${{ github.ref }}
  cancel-in-progress: true                           # a new push makes the old run pointless
jobs:
  fast:
    runs-on: ubuntu-latest
    timeout-minutes: 5
    steps:
      - uses: actions/checkout@v6
      - uses: astral-sh/setup-uv@v7
        with: { enable-cache: true }                 # key: uv.lock
      - run: uv sync --locked
      - run: uv run ruff check .
      - run: uv run pytest tests/unit -n auto
  integration:
    needs: fast
    runs-on: ubuntu-latest
    timeout-minutes: 15
    strategy:
      fail-fast: false                               # show all errors, not only the first
      matrix: { group: [1, 2, 3] }
    steps:
      - uses: actions/checkout@v6
      - uses: astral-sh/setup-uv@v7
        with: { enable-cache: true }
      - run: uv sync --locked
      - run: uv run pytest tests/integration --splits 3 --group \${{ matrix.group }} --durations=20` }],
  quiz: [["The suite takes twenty minutes. What do you do first?",["`pytest -n auto`","`pytest --durations=20`","Rent more machines"],1,"Measure first. Otherwise you spread the sleeps over all cores."],["With `-n 8` tests fail now and then that are green alone. What is the likely reason?",["xdist is broken","Too little memory","Workers share a database, files or ports"],2,"Give each worker its own, with the fixture `worker_id`."],["May CI run only the tests affected by a change?",["For a quick answer yes, but everything before the merge","Yes, always","No, never"],0,"Changes in configuration, data or dependencies are not seen by the selection."]],
  cheat: ["First measure: `--durations=20`, `--collect-only`, `python -X importtime`.","Brakes: sleeps, setup per test, real network, large data, costly hashes, rules tested through HTTP.","`pytest -n auto` (xdist): one process per core; `--dist loadfile`, `loadscope`, `worksteal`.","Separate per worker: database (`worker_id`), files (`tmp_path`), ports (0). Session fixtures exist once per worker.","While working: `-x --ff`, `--lf`, `--sw`, `-k name`. Before the merge everything.","nox (Python) or tox (configuration): fresh environments for several versions, the same command as CI.","CI: fast checks first, cache by lock file, cancel old runs, `timeout-minutes`, `fail-fast: false`.","Red must mean broken: quarantine, `uv sync --locked`, no silent `--reruns`."],
}),
/* == end test-speed-ci == */
};
