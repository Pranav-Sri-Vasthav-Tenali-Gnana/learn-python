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
};
