// Exercises for Module 09 "Complete Design Patterns" (same shape as exercises.js). Starters must fail their tests; solutions must pass.
export const EXERCISES3 = [
  { id: 'dp-sql-dialects', lv: 'Design Patterns', t: 'Abstract Factory: SQL dialect families', lesson: 'dp-abstract-factory',
    goal: 'Build two families that must not be mixed: `SqliteDialect` and `PostgresDialect`, each with `quoter()` and `paginator()`. Quoters have `quote(name)` (SQLite: `"name"`, Postgres: `"name"` but lower-cased). Paginators have `page(sql, limit, offset)` (SQLite: `sql LIMIT l OFFSET o`, Postgres: `sql OFFSET o ROWS FETCH NEXT l ROWS ONLY`). Write `select_page(dialect, table, limit, offset)` that uses only the dialect’s factory methods.',
    start: `class SqliteQuoter:
    def quote(self, name): return '"' + name + '"'

class PostgresPaginator:
    def page(self, sql, limit, offset):
        return f"{sql} OFFSET {offset} ROWS FETCH NEXT {limit} ROWS ONLY"

def select_page(dialect, table, limit, offset):
    sql = "SELECT * FROM " + SqliteQuoter().quote(table)
    return PostgresPaginator().page(sql, limit, offset)   # families mixed!`,
    tryit: ['Write SqliteQuoter/SqlitePaginator and PostgresQuoter/PostgresPaginator.', 'Write SqliteDialect and PostgresDialect with quoter() and paginator() returning matching products.', 'select_page must call dialect.quoter() and dialect.paginator() only.'],
    tests: `assert select_page(SqliteDialect(), "Users", 10, 20) == 'SELECT * FROM "Users" LIMIT 10 OFFSET 20'
assert select_page(PostgresDialect(), "Users", 5, 0) == 'SELECT * FROM "users" OFFSET 0 ROWS FETCH NEXT 5 ROWS ONLY'
assert type(SqliteDialect().quoter()).__name__.startswith("Sqlite")
assert type(PostgresDialect().paginator()).__name__.startswith("Postgres")`,
    sol: `class SqliteQuoter:
    def quote(self, name): return '"' + name + '"'
class SqlitePaginator:
    def page(self, sql, limit, offset): return f"{sql} LIMIT {limit} OFFSET {offset}"
class PostgresQuoter:
    def quote(self, name): return '"' + name.lower() + '"'
class PostgresPaginator:
    def page(self, sql, limit, offset):
        return f"{sql} OFFSET {offset} ROWS FETCH NEXT {limit} ROWS ONLY"

class SqliteDialect:
    def quoter(self): return SqliteQuoter()
    def paginator(self): return SqlitePaginator()
class PostgresDialect:
    def quoter(self): return PostgresQuoter()
    def paginator(self): return PostgresPaginator()

def select_page(dialect, table, limit, offset):
    sql = "SELECT * FROM " + dialect.quoter().quote(table)
    return dialect.paginator().page(sql, limit, offset)` },

  { id: 'dp-prompt-builder', lv: 'Design Patterns', t: 'Builder: an LLM prompt with a token budget', lesson: 'dp-builder',
    goal: 'Write a fluent `PromptBuilder(budget)` with `system(text)`, `context(doc)` (may be called many times), `user(text)` and `build()`. Token count = number of whitespace-separated words. `build()` returns a tuple of `(role, text)` messages in the order system, context docs (as role "context"), user; if over budget it drops context docs from the END until it fits, and raises `ValueError` if system + user alone exceed the budget or if `user()` was never called.',
    start: `class PromptBuilder:
    def __init__(self, budget):
        self.budget = budget
        self.parts = []
    def system(self, text): self.parts.append(("system", text))
    def context(self, doc): self.parts.append(("context", doc))
    def user(self, text): self.parts.append(("user", text))
    def build(self): return self.parts`,
    tryit: ['Store system, a list of docs and user separately; return self from every step.', 'In build(), count words with len(text.split()).', 'Pop docs from the end while over budget; raise if still over.'],
    tests: `p = PromptBuilder(11).system("be brief").context("doc one here").context("doc two is longer").user("what is it").build()
assert p == (("system", "be brief"), ("context", "doc one here"), ("user", "what is it"))
q = PromptBuilder(100).user("hi").system("s").build()
assert q == (("system", "s"), ("user", "hi"))
for bad in (lambda: PromptBuilder(3).system("a b").user("c d").build(), lambda: PromptBuilder(9).system("x").build()):
    try:
        bad(); raise AssertionError
    except ValueError:
        pass`,
    sol: `class PromptBuilder:
    def __init__(self, budget):
        self.budget, self._system, self._docs, self._user = budget, "", [], None
    def system(self, text): self._system = text; return self
    def context(self, doc): self._docs.append(doc); return self
    def user(self, text): self._user = text; return self
    def build(self):
        if self._user is None:
            raise ValueError("user() is required")
        words = lambda t: len(t.split())
        docs = list(self._docs)
        fixed = words(self._system) + words(self._user)
        if fixed > self.budget:
            raise ValueError("system + user exceed the budget")
        while docs and fixed + sum(map(words, docs)) > self.budget:
            docs.pop()
        msgs = [("system", self._system)] if self._system else []
        msgs += [("context", d) for d in docs]
        msgs.append(("user", self._user))
        return tuple(msgs)` },

  { id: 'dp-weather-adapters', lv: 'Design Patterns', t: 'Adapter: two weather APIs behind one interface', lesson: 'dp-adapter',
    goal: 'Your code expects `get_celsius(city) -> float`. `MetricApi.fetch(city)` returns `{"temp_c": 21.5}`; `ImperialApi.current(q)` returns `{"main": {"temp_f": 70.7}}` and raises `LookupError` for unknown cities. Write `MetricAdapter` and `ImperialAdapter` (convert °F to °C rounded to 1 decimal), both raising your own `CityNotFound` (with the original as `__cause__`) for unknown cities, then `average(adapters, city)` rounded to 1 decimal.',
    start: `class MetricApi:
    DATA = {"pune": 21.5}
    def fetch(self, city):
        if city not in self.DATA: raise KeyError(city)
        return {"temp_c": self.DATA[city]}

class ImperialApi:
    DATA = {"pune": 70.7}
    def current(self, q):
        if q not in self.DATA: raise LookupError(q)
        return {"main": {"temp_f": self.DATA[q]}}

def average(adapters, city):
    return 0`,
    tryit: ['Each adapter holds its API object and implements get_celsius.', 'C = (F − 32) × 5/9.', 'Catch the vendor error and raise CityNotFound(city) from it.'],
    tests: `apis = [MetricAdapter(MetricApi()), ImperialAdapter(ImperialApi())]
assert apis[1].get_celsius("pune") == 21.5
assert average(apis, "pune") == 21.5
for a in apis:
    try:
        a.get_celsius("atlantis"); raise AssertionError
    except CityNotFound as e:
        assert e.__cause__ is not None`,
    sol: `class MetricApi:
    DATA = {"pune": 21.5}
    def fetch(self, city):
        if city not in self.DATA: raise KeyError(city)
        return {"temp_c": self.DATA[city]}

class ImperialApi:
    DATA = {"pune": 70.7}
    def current(self, q):
        if q not in self.DATA: raise LookupError(q)
        return {"main": {"temp_f": self.DATA[q]}}

class CityNotFound(Exception): pass

class MetricAdapter:
    def __init__(self, api): self.api = api
    def get_celsius(self, city):
        try:
            return self.api.fetch(city)["temp_c"]
        except KeyError as e:
            raise CityNotFound(city) from e

class ImperialAdapter:
    def __init__(self, api): self.api = api
    def get_celsius(self, city):
        try:
            f = self.api.current(city)["main"]["temp_f"]
        except LookupError as e:
            raise CityNotFound(city) from e
        return round((f - 32) * 5 / 9, 1)

def average(adapters, city):
    temps = [a.get_celsius(city) for a in adapters]
    return round(sum(temps) / len(temps), 1)` },

  { id: 'dp-org-chart', lv: 'Design Patterns', t: 'Composite: an org chart', lesson: 'dp-composite',
    goal: 'Write `Employee(name, salary)` and `Team(name, *members)` (members are Employees or Teams). Both support `cost()` (sum of salaries), `headcount()` and `find(name)` returning the first Employee with that name or None. Add `Team.by_team()` returning a dict team name → cost for this team and every nested team.',
    start: `class Employee:
    def __init__(self, name, salary): self.name, self.salary = name, salary

class Team:
    def __init__(self, name, *members): self.name, self.members = name, members
    def cost(self):
        total = 0
        for m in self.members:
            if isinstance(m, Employee):
                total += m.salary
        return total`,
    tryit: ['Give Employee cost(), headcount() and find() too, so Team never checks types.', 'Team.cost() = sum(m.cost() for m in members).', 'by_team: start with {self.name: self.cost()} and merge nested teams’ by_team().'],
    tests: `eng = Team("eng", Employee("ada", 100), Team("ml", Employee("bo", 90), Employee("cy", 80)))
org = Team("org", Employee("ceo", 200), eng)
assert org.cost() == 470 and org.headcount() == 4
assert org.find("cy").salary == 80 and org.find("zed") is None
assert org.by_team() == {"org": 470, "eng": 270, "ml": 170}`,
    sol: `class Employee:
    def __init__(self, name, salary): self.name, self.salary = name, salary
    def cost(self): return self.salary
    def headcount(self): return 1
    def find(self, name): return self if self.name == name else None

class Team:
    def __init__(self, name, *members): self.name, self.members = name, members
    def cost(self): return sum(m.cost() for m in self.members)
    def headcount(self): return sum(m.headcount() for m in self.members)
    def find(self, name):
        for m in self.members:
            hit = m.find(name)
            if hit is not None:
                return hit
        return None
    def by_team(self):
        out = {self.name: self.cost()}
        for m in self.members:
            if isinstance(m, Team):
                out.update(m.by_team())
        return out` },

  { id: 'dp-lazy-config-proxy', lv: 'Design Patterns', t: 'Proxy: lazy, read-only settings', lesson: 'dp-proxy',
    goal: 'Write `LazySettings(loader)` that calls `loader()` (returning a dict) only on the first attribute access, then serves keys as attributes (`settings.DEBUG`). Unknown keys raise `AttributeError`. Setting attributes raises `TypeError` (read-only). `len(settings)` and `"KEY" in settings` must work (define the dunders explicitly).',
    start: `class LazySettings:
    def __init__(self, loader):
        self.data = loader()
    def __getattr__(self, name):
        return self.data[name]`,
    tryit: ['Store the loader and a _data slot set to None; load on first access.', 'Use object.__setattr__ inside __init__ because your __setattr__ will refuse writes.', 'Define __len__ and __contains__: they bypass __getattr__.'],
    tests: `calls = []
def load():
    calls.append(1)
    return {"DEBUG": True, "DB_URL": "sqlite://"}
s = LazySettings(load)
assert calls == []
assert s.DEBUG is True and s.DB_URL == "sqlite://" and calls == [1]
assert len(s) == 2 and "DEBUG" in s and "X" not in s
try:
    s.MISSING; raise AssertionError
except AttributeError:
    pass
try:
    s.DEBUG = False; raise AssertionError
except TypeError:
    pass`,
    sol: `class LazySettings:
    def __init__(self, loader):
        object.__setattr__(self, "_loader", loader)
        object.__setattr__(self, "_data", None)
    def _load(self):
        if self._data is None:
            object.__setattr__(self, "_data", dict(self._loader()))
        return self._data
    def __getattr__(self, name):
        data = self._load()
        try:
            return data[name]
        except KeyError:
            raise AttributeError(name) from None
    def __setattr__(self, name, value):
        raise TypeError("settings are read-only")
    def __len__(self): return len(self._load())
    def __contains__(self, key): return key in self._load()` },

  { id: 'dp-ticket-escalation', lv: 'Design Patterns', t: 'Chain of Responsibility: support escalation', lesson: 'dp-chain-of-responsibility',
    goal: 'Tickets are dicts with "severity" (1-5) and "topic". Build a chain: `Bot` handles severity 1 with topic "password"; `Agent` handles severity ≤ 3; `Engineer` handles topic "bug" with severity ≤ 4; `Manager` handles everything else. Each handler returns its name. `build_chain()` returns the head; `route(ticket)` returns the handler name. Adding a handler must not change the others.',
    start: `def route(ticket):
    if ticket["severity"] == 1:
        return "Bot"
    if ticket["severity"] <= 3:
        return "Agent"
    return "Manager"`,
    tryit: ['A base Handler with then(next) returning next and handle(ticket) forwarding when can_handle is False.', 'Order matters: Bot, Agent, Engineer, Manager.', 'Manager.can_handle always returns True (the default handler).'],
    tests: `head = build_chain()
assert head.handle({"severity": 1, "topic": "password"}) == "Bot"
assert head.handle({"severity": 1, "topic": "billing"}) == "Agent"
assert head.handle({"severity": 4, "topic": "bug"}) == "Engineer"
assert head.handle({"severity": 4, "topic": "billing"}) == "Manager"
assert head.handle({"severity": 5, "topic": "bug"}) == "Manager"
assert route({"severity": 2, "topic": "x"}) == "Agent"`,
    sol: `class Handler:
    def __init__(self): self._next = None
    def then(self, nxt):
        self._next = nxt
        return nxt
    def can_handle(self, t): return False
    def handle(self, t):
        if self.can_handle(t):
            return type(self).__name__
        return self._next.handle(t)

class Bot(Handler):
    def can_handle(self, t): return t["severity"] == 1 and t["topic"] == "password"
class Agent(Handler):
    def can_handle(self, t): return t["severity"] <= 3
class Engineer(Handler):
    def can_handle(self, t): return t["topic"] == "bug" and t["severity"] <= 4
class Manager(Handler):
    def can_handle(self, t): return True

def build_chain():
    head = Bot()
    head.then(Agent()).then(Engineer()).then(Manager())
    return head

def route(ticket):
    return build_chain().handle(ticket)` },

  { id: 'dp-bank-commands', lv: 'Design Patterns', t: 'Command: undoable bank transfers', lesson: 'dp-command',
    goal: 'Accounts are a dict name → balance. Write `Deposit(accounts, name, amount)` and `Transfer(accounts, src, dst, amount)` commands with `execute()`/`undo()`; `Transfer.execute` raises `ValueError` if funds are insufficient (and changes nothing). Write `Ledger` with `run(cmd)`, `undo()` and a `history` list of command descriptions like "deposit 100 to a" / "transfer 30 a->b".',
    start: `class Ledger:
    def __init__(self): self.history = []
    def run(self, cmd): cmd()

def transfer(accounts, src, dst, amount):
    accounts[src] -= amount
    accounts[dst] += amount`,
    tryit: ['Each command stores its arguments and implements execute, undo and describe.', 'Check the balance BEFORE changing anything.', 'Ledger keeps a stack: run pushes after a successful execute; undo pops, undoes and removes the description.'],
    tests: `acc = {"a": 0, "b": 0}
led = Ledger()
led.run(Deposit(acc, "a", 100))
led.run(Transfer(acc, "a", "b", 30))
assert acc == {"a": 70, "b": 30}
assert led.history == ["deposit 100 to a", "transfer 30 a->b"]
try:
    led.run(Transfer(acc, "b", "a", 999)); raise AssertionError
except ValueError:
    assert acc == {"a": 70, "b": 30} and len(led.history) == 2
led.undo()
assert acc == {"a": 100, "b": 0} and led.history == ["deposit 100 to a"]
led.undo(); led.undo()
assert acc == {"a": 0, "b": 0}`,
    sol: `class Deposit:
    def __init__(self, accounts, name, amount): self.acc, self.name, self.amount = accounts, name, amount
    def execute(self): self.acc[self.name] += self.amount
    def undo(self): self.acc[self.name] -= self.amount
    def describe(self): return f"deposit {self.amount} to {self.name}"

class Transfer:
    def __init__(self, accounts, src, dst, amount): self.acc, self.src, self.dst, self.amount = accounts, src, dst, amount
    def execute(self):
        if self.acc[self.src] < self.amount:
            raise ValueError("insufficient funds")
        self.acc[self.src] -= self.amount
        self.acc[self.dst] += self.amount
    def undo(self):
        self.acc[self.dst] -= self.amount
        self.acc[self.src] += self.amount
    def describe(self): return f"transfer {self.amount} {self.src}->{self.dst}"

class Ledger:
    def __init__(self): self.history, self._done = [], []
    def run(self, cmd):
        cmd.execute()
        self._done.append(cmd)
        self.history.append(cmd.describe())
    def undo(self):
        if self._done:
            self._done.pop().undo()
            self.history.pop()` },

  { id: 'dp-pricing-strategies', lv: 'Design Patterns', t: 'Strategy: pluggable pricing rules', lesson: 'dp-strategy',
    goal: 'A cart is a list of (sku, unit_price, qty). Write pricing strategies as plain functions taking the cart and returning a total: `regular`, `bulk(threshold, pct)` (factory returning a strategy: lines with qty ≥ threshold get pct off) and `buy_x_get_y(x, y)` (for every x+y units of a line, y are free). Write `checkout(cart, strategy=regular)` and `best_price(cart, strategies)` returning the lowest total. Round to 2 decimals.',
    start: `def checkout(cart, kind="regular"):
    total = 0
    for sku, price, qty in cart:
        if kind == "bulk" and qty >= 10:
            total += price * qty * 0.9
        else:
            total += price * qty
    return total`,
    tryit: ['regular = sum(price * qty).', 'bulk(threshold, pct) returns an inner function (a closure).', 'free = (qty // (x + y)) * y; pay for qty − free.'],
    tests: `cart = [("pen", 10.0, 12), ("book", 300.0, 1)]
assert checkout(cart) == 420.0
assert checkout(cart, bulk(10, 0.25)) == 390.0
assert checkout(cart, buy_x_get_y(2, 1)) == 380.0
assert best_price(cart, [regular, bulk(10, 0.25), buy_x_get_y(2, 1)]) == 380.0
assert checkout([], bulk(1, 0.5)) == 0`,
    sol: `def regular(cart):
    return round(sum(price * qty for _, price, qty in cart), 2)

def bulk(threshold, pct):
    def strategy(cart):
        total = 0.0
        for _, price, qty in cart:
            line = price * qty
            total += line * (1 - pct) if qty >= threshold else line
        return round(total, 2)
    return strategy

def buy_x_get_y(x, y):
    def strategy(cart):
        total = 0.0
        for _, price, qty in cart:
            free = (qty // (x + y)) * y
            total += price * (qty - free)
        return round(total, 2)
    return strategy

def checkout(cart, strategy=regular):
    return strategy(cart)

def best_price(cart, strategies):
    return min(s(cart) for s in strategies)` },

  { id: 'dp-vending-machine', lv: 'Design Patterns', t: 'State: a vending machine', lesson: 'dp-state',
    goal: 'Write `VendingMachine(price, stock)` with states Idle, HasMoney and SoldOut. `insert(amount)` (Idle/HasMoney: add to credit; SoldOut: return the coin, i.e. return amount), `select()` (HasMoney with enough credit: dispense, return change, stock −1, go to Idle or SoldOut; not enough: return None and stay), `refund()` (return credit, go Idle). Expose `state` (state name). Illegal actions return None and keep the state.',
    start: `class VendingMachine:
    def __init__(self, price, stock):
        self.price, self.stock, self.credit = price, stock, 0
    def insert(self, amount): self.credit += amount
    def select(self):
        if self.credit >= self.price:
            self.stock -= 1
            return self.credit - self.price
    def refund(self):
        return self.credit`,
    tryit: ['One small class per state with insert/select/refund methods taking the machine.', 'The machine delegates and states switch machine._state.', 'state property returns the current state class name.'],
    tests: `m = VendingMachine(price=30, stock=1)
assert m.state == "Idle" and m.select() is None
m.insert(20); assert m.state == "HasMoney" and m.select() is None and m.state == "HasMoney"
m.insert(20); assert m.select() == 10 and m.state == "SoldOut" and m.stock == 0
assert m.insert(10) == 10 and m.state == "SoldOut"
m2 = VendingMachine(30, 5)
m2.insert(25); assert m2.refund() == 25 and m2.state == "Idle" and m2.credit == 0`,
    sol: `class Idle:
    def insert(self, m, amount):
        m.credit += amount
        m._state = HAS_MONEY
    def select(self, m): return None
    def refund(self, m): return None

class HasMoney:
    def insert(self, m, amount): m.credit += amount
    def select(self, m):
        if m.credit < m.price:
            return None
        change, m.credit = m.credit - m.price, 0
        m.stock -= 1
        m._state = SOLD_OUT if m.stock == 0 else IDLE
        return change
    def refund(self, m):
        credit, m.credit = m.credit, 0
        m._state = IDLE
        return credit

class SoldOut:
    def insert(self, m, amount): return amount
    def select(self, m): return None
    def refund(self, m):
        credit, m.credit = m.credit, 0
        return credit

IDLE, HAS_MONEY, SOLD_OUT = Idle(), HasMoney(), SoldOut()

class VendingMachine:
    def __init__(self, price, stock):
        self.price, self.stock, self.credit = price, stock, 0
        self._state = IDLE if stock > 0 else SOLD_OUT
    @property
    def state(self): return type(self._state).__name__
    def insert(self, amount): return self._state.insert(self, amount)
    def select(self): return self._state.select(self)
    def refund(self): return self._state.refund(self)` },

  { id: 'dp-game-checkpoints', lv: 'Design Patterns', t: 'Memento: game save slots', lesson: 'dp-memento',
    goal: 'Write `Game` with private `_level`, `_hp` and `_inventory` (list), methods `play(level, hp_lost, item=None)`, `save()` returning an opaque immutable memento, and `load(m)`. Write `SaveSlots` (caretaker) with `save(slot, game)`, `load(slot, game)` (KeyError for empty slots) and `slots()` (sorted slot names). Loading must not let later play change saved data.',
    start: `class Game:
    def __init__(self): self.level, self.hp, self.inventory = 1, 100, []
    def play(self, level, hp_lost, item=None):
        self.level, self.hp = level, self.hp - hp_lost
        if item: self.inventory.append(item)
    def save(self): return self.__dict__
    def load(self, m): self.__dict__ = m

class SaveSlots:
    def __init__(self): self.data = {}
    def save(self, slot, game): self.data[slot] = game.save()
    def load(self, slot, game): game.load(self.data[slot])`,
    tryit: ['A frozen dataclass memento with _level, _hp and a TUPLE for inventory.', 'load() rebuilds a new list from the tuple.', 'The caretaker never looks inside mementos.'],
    tests: `g, slots = Game(), SaveSlots()
g.play(2, 10, "sword"); slots.save("a", g)
g.play(3, 50, "shield")
slots.load("a", g)
assert (g._level, g._hp, g._inventory) == (2, 90, ["sword"])
g.play(4, 5, "bow")
slots.load("a", g)
assert g._inventory == ["sword"] and slots.slots() == ["a"]
try:
    slots.load("b", g); raise AssertionError
except KeyError:
    pass
m = g.save()
try:
    m._hp = 1; raise AssertionError
except Exception as e:
    assert type(e).__name__ == "FrozenInstanceError"`,
    sol: `from dataclasses import dataclass

@dataclass(frozen=True)
class _GameMemento:
    _level: int
    _hp: int
    _inventory: tuple

class Game:
    def __init__(self): self._level, self._hp, self._inventory = 1, 100, []
    def play(self, level, hp_lost, item=None):
        self._level, self._hp = level, self._hp - hp_lost
        if item:
            self._inventory.append(item)
    def save(self): return _GameMemento(self._level, self._hp, tuple(self._inventory))
    def load(self, m): self._level, self._hp, self._inventory = m._level, m._hp, list(m._inventory)

class SaveSlots:
    def __init__(self): self._slots = {}
    def save(self, slot, game): self._slots[slot] = game.save()
    def load(self, slot, game): game.load(self._slots[slot])
    def slots(self): return sorted(self._slots)` },

  { id: 'dp-report-template', lv: 'Design Patterns', t: 'Template Method: report generators', lesson: 'dp-template-method',
    goal: 'Write abstract `Report` with a template `render(rows)` that returns `header() + body lines + footer()` joined with "\\n". `header()` is abstract, `format_row(row)` is abstract, `footer()` is a hook returning `"total: N"` (N = number of rows), and the hook `include(row)` (default True) filters rows. Write `CsvReport` (header "name,amount", rows "n,a") and `MarkdownReport` (header "| name | amount |", rows "| n | a |", and a footer override "_N rows_") plus `BigOnly(CsvReport)` that includes only rows with amount ≥ 100.',
    start: `class CsvReport:
    def render(self, rows):
        lines = ["name,amount"] + [f"{n},{a}" for n, a in rows]
        return "\\n".join(lines)

class MarkdownReport:
    def render(self, rows):
        lines = ["| name | amount |"] + [f"| {n} | {a} |" for n, a in rows]
        return "\\n".join(lines)`,
    tryit: ['Move the shared skeleton into Report.render.', 'Declare header and format_row with @abstractmethod.', 'Filter with include before formatting; count filtered rows in the footer.'],
    tests: `rows = [("ada", 120), ("bo", 50)]
assert CsvReport().render(rows) == "name,amount\\nada,120\\nbo,50\\ntotal: 2"
assert MarkdownReport().render(rows) == "| name | amount |\\n| ada | 120 |\\n| bo | 50 |\\n_2 rows_"
assert BigOnly().render(rows) == "name,amount\\nada,120\\ntotal: 1"
try:
    Report(); raise AssertionError
except TypeError:
    pass`,
    sol: `from abc import ABC, abstractmethod

class Report(ABC):
    def render(self, rows):
        kept = [r for r in rows if self.include(r)]
        lines = [self.header()] + [self.format_row(r) for r in kept] + [self.footer(kept)]
        return "\\n".join(lines)
    @abstractmethod
    def header(self): ...
    @abstractmethod
    def format_row(self, row): ...
    def include(self, row): return True
    def footer(self, rows): return f"total: {len(rows)}"

class CsvReport(Report):
    def header(self): return "name,amount"
    def format_row(self, row): return f"{row[0]},{row[1]}"

class MarkdownReport(Report):
    def header(self): return "| name | amount |"
    def format_row(self, row): return f"| {row[0]} | {row[1]} |"
    def footer(self, rows): return f"_{len(rows)} rows_"

class BigOnly(CsvReport):
    def include(self, row): return row[1] >= 100` },

  { id: 'dp-expression-visitors', lv: 'Design Patterns', t: 'Visitor: print, evaluate and simplify an AST', lesson: 'dp-visitor',
    goal: 'With dataclasses `Num(v)`, `Var(name)`, `Add(l, r)` and `Mul(l, r)`, write a base `Visitor.visit(node)` dispatching to `visit_<ClassName>`, and three visitors: `Printer` (fully parenthesised text), `Evaluator(env)` (numbers; unknown variables raise NameError) and `Simplifier` (returns a NEW tree applying x+0→x, 0+x→x, x*1→x, 1*x→x, x*0→Num(0), and folding Num op Num into a Num). Unknown node types must raise TypeError.',
    start: `from dataclasses import dataclass

@dataclass(frozen=True)
class Num:
    v: float
@dataclass(frozen=True)
class Var:
    name: str
@dataclass(frozen=True)
class Add:
    l: object
    r: object
@dataclass(frozen=True)
class Mul:
    l: object
    r: object

def show(node):
    if isinstance(node, Num): return str(node.v)
    return "?"`,
    tryit: ['Visitor.visit uses getattr(self, "visit_" + type(node).__name__, None).', 'Simplifier visits children first, then applies the rules to the simplified children.', 'Print numbers with int formatting when they are whole.'],
    tests: `e = Add(Mul(Var("x"), Num(1)), Add(Num(2), Num(3)))
assert Printer().visit(e) == "((x * 1) + (2 + 3))"
assert Evaluator({"x": 4}).visit(e) == 9
s = Simplifier().visit(e)
assert s == Add(Var("x"), Num(5)) and Printer().visit(s) == "(x + 5)"
assert Simplifier().visit(Mul(Var("y"), Num(0))) == Num(0)
assert Simplifier().visit(Add(Num(0), Var("z"))) == Var("z")
try:
    Evaluator({}).visit(Var("q")); raise AssertionError
except NameError:
    pass
try:
    Printer().visit("oops"); raise AssertionError
except TypeError:
    pass`,
    sol: `from dataclasses import dataclass

@dataclass(frozen=True)
class Num:
    v: float
@dataclass(frozen=True)
class Var:
    name: str
@dataclass(frozen=True)
class Add:
    l: object
    r: object
@dataclass(frozen=True)
class Mul:
    l: object
    r: object

class Visitor:
    def visit(self, node):
        method = getattr(self, "visit_" + type(node).__name__, None)
        if method is None:
            raise TypeError(f"cannot visit {type(node).__name__}")
        return method(node)

class Printer(Visitor):
    def visit_Num(self, n): return str(int(n.v)) if float(n.v).is_integer() else str(n.v)
    def visit_Var(self, n): return n.name
    def visit_Add(self, n): return f"({self.visit(n.l)} + {self.visit(n.r)})"
    def visit_Mul(self, n): return f"({self.visit(n.l)} * {self.visit(n.r)})"

class Evaluator(Visitor):
    def __init__(self, env): self.env = env
    def visit_Num(self, n): return n.v
    def visit_Var(self, n):
        if n.name not in self.env:
            raise NameError(n.name)
        return self.env[n.name]
    def visit_Add(self, n): return self.visit(n.l) + self.visit(n.r)
    def visit_Mul(self, n): return self.visit(n.l) * self.visit(n.r)

class Simplifier(Visitor):
    def visit_Num(self, n): return n
    def visit_Var(self, n): return n
    def visit_Add(self, n):
        l, r = self.visit(n.l), self.visit(n.r)
        if isinstance(l, Num) and isinstance(r, Num): return Num(l.v + r.v)
        if l == Num(0): return r
        if r == Num(0): return l
        return Add(l, r)
    def visit_Mul(self, n):
        l, r = self.visit(n.l), self.visit(n.r)
        if isinstance(l, Num) and isinstance(r, Num): return Num(l.v * r.v)
        if Num(0) in (l, r): return Num(0)
        if l == Num(1): return r
        if r == Num(1): return l
        return Mul(l, r)` },
];
