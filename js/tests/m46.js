export default {
/* == layered-hexagonal == */
'layered-hexagonal': [
  ["m", "In which layer does the rule “from 100 euros there is a 10 % discount” belong?", ["Domain","Entrance","Infrastructure","Composition root"], 0, "It would also hold if the shop worked with paper."],
  ["m", "What does a use case contain?", ["SQL and HTTP status codes","The order of the steps of a process","All rules of the business","The settings of the database"], 1, "Load, let the domain decide, save, announce."],
  ["m", "In which direction do imports point in a hexagonal architecture?", ["From the domain to the database","In both directions, but only once","Inwards, towards the domain","Always from top to bottom in the alphabet"], 2, "The domain itself knows nobody."],
  ["m", "What does dependency inversion mean?", ["Functions are called in reverse order","The database calls the domain","Imports are placed at the end of the file","The inside defines the interface, and the outside implements it"], 3, "The call goes outwards, the import goes inwards."],
  ["m", "Which is a good port for the payment?", ["`charge(order_id, amount) -> Receipt`","`create_payment_intent(payload: dict) -> dict`","`post(url, json)`","`execute(sql)`"], 0, "In your own words. The others repeat the technology."],
  ["m", "Must an adapter inherit from its Protocol?", ["Yes, otherwise Python raises an exception","No, it is enough if its methods fit","Only if it is async","Only for databases"], 1, "Structural typing: the type checker compares the signatures."],
  ["m", "What is the composition root?", ["The base class of all entities","The first migration","The place at the start of the program where all the parts are put together","The folder of the project"], 2, "Only there do you see concrete adapters being created."],
  ["m", "Which adapter is a driving one?", ["The PostgreSQL repository","The mail sender","The system clock","The HTTP endpoint"], 3, "It calls the application. The others are called by it."],
  ["m", "Why should the payment adapter catch `stripe.CardError`?", ["So that the inside sees only its own exceptions","Because exceptions are slow","Because Stripe demands it","So that the error stays hidden"], 0, "If the use case catches foreign exceptions, the technology has crept in."],
  ["m", "What does a repository return?", ["A database cursor","A domain object","An HTTP response","A lazy ORM object with an open session"], 1, "It translates between rows and objects."],
  ["m", "What tests a use case best?", ["A browser","A mock for each line","Fakes in memory with real behaviour","Only the production database"], 2, "They are fast, and do not check how something is called but what comes out."],
  ["m", "How do you make sure that the fake repository behaves like the real one?", ["By reading","It is not possible","By inheriting from it","Let the same tests run against both"], 3, "A parametrised fixture is enough."],
  ["m", "Where do you check that `quantity` in the request is a number?", ["At the entrance","In the domain","In the repository","In the composition root"], 0, "Form at the entrance, rules in the domain."],
  ["m", "A program only reads and writes rows, without rules. What do you advise?", ["Four layers, for the sake of order","No hexagon, a simple structure is enough","Microservices","A port for each table"], 1, "Layers that only pass on cost work and protect nothing."],
  ["m", "What does import-linter do?", ["It sorts imports","It removes unused imports","It breaks the build if an import violates the agreed layers","It speeds up importing"], 2, "A rule that nobody checks is only a wish."],
  ["m", "What is a sign that technology has crept into the use case?", ["It has a docstring","It is a class","It has three parameters","It raises `HTTPException`"], 3, "Status codes belong at the entrance."],
  ["m", "What is the greatest practical benefit of ports and adapters?", ["Fast tests and a clear place for each thing","You change the database every year","The program runs faster","Fewer files"], 0, "Databases are hardly ever changed. Tests run every day."],
  ["m", "When do you separate ORM model and domain object?", ["Always, from the first line","When the rules get interesting enough that the form of the table disturbs","Never","Only with MongoDB"], 1, "Before that the translation costs more than it brings."],
  ["m", "What do hexagonal, onion and clean architecture have in common?", ["Six layers","They need a framework","Rules inside, technology outside, imports inwards","They were made for Java only"], 2, "Three drawings of one rule."],
  ["m", "Which first step do you recommend in a function of 140 lines?", ["Write everything anew","Create eight folders","Introduce a DI framework","Pull out one rule into a pure function and test it"], 3, "From there you can go on, and often it is already enough."],
  ["o", `from typing import Protocol, runtime_checkable

@runtime_checkable
class Orders(Protocol):
    def get(self, order_id): ...

class Memory:
    def get(self, order_id): return order_id
class Mail:
    def send(self, to): ...

print(isinstance(Memory(), Orders), isinstance(Mail(), Orders), Memory.__mro__[1].__name__)`, ["True False object","False False object","True True Orders","True False Orders"], 0, "Memory fits because of its method, without inheriting."],
  ["o", `class Refused(Exception): pass
class ProviderError(Exception): pass

def adapter():
    try:
        raise ProviderError("code 51")
    except ProviderError as error:
        raise Refused("card") from error

try:
    adapter()
except Refused as error:
    print(type(error).__name__, type(error.__cause__).__name__)`, ["ProviderError Refused","Refused ProviderError","Refused NoneType","Refused Refused"], 1, "The inside sees its own exception, and the cause remains visible for the log."],
  ["o", `def discount(total): return total * 90 // 100 if total >= 10_000 else total
class Memory(dict): pass
def pay(orders, charge, order_id):
    amount = discount(orders[order_id])
    charge(amount)
    return amount

charged = []
print(pay(Memory({17: 12_000}), charged.append, 17), charged)`, ["12000 [12000]","10800 []","10800 [10800]","1200 [1200]"], 2, "A dict and a list are enough as adapters for testing the process."],
  ["o", `layers = ["entry", "adapters", "usecases", "domain"]
imports = [("entry", "usecases"), ("domain", "adapters"), ("adapters", "domain"), ("usecases", "entry")]
print([(a, b) for a, b in imports if layers.index(b) < layers.index(a)])`, ["[('entry', 'usecases'), ('adapters', 'domain')]","[]","[('domain', 'adapters')]","[('domain', 'adapters'), ('usecases', 'entry')]"], 3, "Both point outwards."],
  ["o", `class Orders:
    def __init__(self): self.rows = {}
    def save(self, order): self.rows[order["id"]] = order
    def get(self, i): return self.rows[i]

orders = Orders()
order = {"id": 1, "status": "new"}
orders.save(order)
order["status"] = "paid"                 # not saved
print(orders.get(1)["status"])`, ["paid","new","None","KeyError"], 0, "A bad fake: it keeps the same object, so a forgotten save remains unnoticed. Copy when saving and loading."],
  ["o", `calls = []
class Use:
    def __init__(self, clock): self.clock = clock
    def __call__(self): return f"valid until {self.clock() + 14}"

print(Use(lambda: 100)(), "/", Use(clock=lambda: 0)())`, ["valid until 14 / valid until 14","valid until 114 / valid until 14","valid until 100 / valid until 0","valid until 114 / valid until 114"], 1, "The clock is a driven adapter too. In the test you simply put another one in."],
  ["o", `import ast
source = "from decimal import Decimal\\nimport sqlalchemy as sa\\nfrom shop.domain import Order"
names = []
for node in ast.walk(ast.parse(source)):
    if isinstance(node, ast.ImportFrom): names.append(node.module)
    if isinstance(node, ast.Import): names += [a.name for a in node.names]
print(names)`, ["['Decimal', 'sa', 'Order']","['decimal', 'sa', 'shop.domain']","['decimal', 'sqlalchemy', 'shop.domain']","['decimal', 'sqlalchemy', 'shop']"], 2, "That is how a linter for architecture sees who knows whom."],
  ["o", `def http(use_case, body):
    try: return 200, use_case(body["id"])
    except KeyError: return 422, "id is missing"
    except ValueError as e: return 409, str(e)

def use_case(order_id):
    if order_id == 7: raise ValueError("already paid")
    return "ok"

print(http(use_case, {}), http(use_case, {"id": 7}))`, ["(409, 'id') (409, 'already paid')","(422, 'id is missing') (422, 'already paid')","(200, 'ok') (409, 'already paid')","(422, 'id is missing') (409, 'already paid')"], 3, "The entrance translates errors into status codes. The use case knows none."],
  ["o", `row = {"id": 17, "status": "P", "total_cents": 5990}
STATUS = {"N": "new", "P": "paid"}
def to_domain(r): return {"id": r["id"], "status": STATUS[r["status"]], "total": r["total_cents"] / 100}
print(to_domain(row))`, ["{'id': 17, 'status': 'paid', 'total': 59.9}","{'id': 17, 'status': 'P', 'total': 5990}","{'id': 17, 'status': 'paid', 'total': 5990}","{'id': 17, 'status': 'new', 'total': 59.9}"], 0, "The repository translates the form of the table into the form of the domain."],
  ["o", `class A:
    def send(self, to): return f"smtp {to}"
class B:
    def __init__(self): self.sent = []
    def send(self, to): self.sent.append(to)

def welcome(mail, users):
    for u in users: mail.send(u)

b = B()
welcome(b, ["ada", "bob"])
print(b.sent, hasattr(A(), "sent"))`, ["['smtp ada', 'smtp bob'] False","['ada', 'bob'] False","[] False","['ada', 'bob'] True"], 1, "The fake notes what was asked of it. The process does not notice any difference."],
  ["o", `from functools import partial
def pay(orders, payment, order_id): return payment(orders[order_id])
app = {"pay": partial(pay, {17: 60}, lambda amount: f"live {amount}")}
test = {"pay": partial(pay, {1: 5}, lambda amount: f"fake {amount}")}
print(app["pay"](17), test["pay"](1))`, ["fake 60 live 5","live 17 fake 1","live 60 fake 5","live 60 live 5"], 2, "Functions with partial are enough as well: the wiring is in one place."],
  ["o", `class Order:
    def __init__(self): self.status = "new"
    def pay(self):
        if self.status != "new": raise ValueError(self.status)
        self.status = "paid"

o, log = Order(), []
for _ in range(2):
    try: o.pay(); log.append("ok")
    except ValueError as e: log.append(f"no: {e}")
print(log)`, ["['ok', 'ok']","['no: new', 'ok']","['ok', 'no: new']","['ok', 'no: paid']"], 3, "The rule is in the object, so it holds for each entrance."],
  ["t", "Explain ports and adapters with an example from an online shop.", "Inside is the process “pay order” with its rules. It needs somebody who loads and saves orders, and somebody who collects money. It describes both itself as small Protocols, Orders and Payment; these are the ports. Outside are the adapters: a repository for PostgreSQL, a class for the payment provider, and for tests a dict and a fake. On the other side an HTTP endpoint, a command line and a worker call the same process. All imports point inwards, so rules can be tested without technology, and the technology can be exchanged without touching the rules."],
  ["t", "What does “dependencies point inwards” mean, and how do you check it?", "A dependency is an import. Modules of the domain import only the standard library and each other. Use cases import the domain, and adapters and entrances import use cases and domain. If the inside needs something from the outside, it describes an interface, and the outside fulfils it, so the import is turned round. I check it by looking at the import lines of the domain, and automatically with import-linter in CI, where the layers are written down. In addition I watch the signatures: a Request, a Session or an HTTPException in the use case is a leak too."],
  ["t", "How do you wire an application without a dependency injection framework?", "The classes get what they need as constructor arguments, and functions as parameters. One function near the start of the program, build(settings), creates the engine, clients and repositories and puts them into the use cases. In FastAPI a dependency function returns the finished use case, a Celery worker and the command line call the same build, and tests build their own version with fakes. That is ordinary Python that everybody can follow with the editor. A library is worth considering only when there are very many parts with different lifetimes."],
  ["t", "Should ORM models and domain objects be the same classes?", "It depends on how much logic there is. With few rules I use the SQLAlchemy model with some methods, and save the translation. The drawback: the domain imports the ORM, attributes may load lazily and need a session, and the form follows the table. When rules grow, I separate them: the repository translates rows into domain objects and back. This costs some code per type, but the rules can be tested in microseconds, and objects may look as the rules need them. Imperative mapping is a middle way, in which the class knows nothing of its table."],
  ["t", "Where do you put validation?", "In two places, because they are two questions. At the entrance the form is checked: is quantity a number, is the e-mail a string, does a field exist? Pydantic does that, and the answer is 422. In the domain the rules are checked: may this order still be changed, is there enough stock, is the discount allowed? That has to hold for each entrance, also for the file import and the worker, so it cannot stand in the endpoint. The use case lets the domain exception pass, and the entrance translates it, for example into 409."],
  ["t", "How do you test an application that is built like this?", "Domain rules with plain unit tests, without any fake, thousands per second. Use cases with adapters in memory: a dict as repository, a payment that notes its calls and can refuse. Here I check results and not calls. The adapters against the real technology, the repository against PostgreSQL in a container, and the payment client against a recorded or test server. The same contract tests run over the fake and the original so that they do not drift apart. At the end a few tests through the entire application by HTTP, to check the wiring."],
  ["t", "When would you not use a hexagonal architecture?", "When there are hardly any rules: an admin tool, a small CRUD service, a script or a prototype. There the layers would only pass data on, each new field would have to be entered in several places, and nobody would gain anything. I would use the framework directly, with a few functions. I also would not do it at once for everything in an existing application, but where it hurts: a rule that is hard to test, a second payment provider, a second entrance. A good sign for it is that somebody from the business discusses the rules with us."],
  ["t", "A colleague wants to import the database session in the domain “only this once”. What do you say?", "I ask what is needed. Usually the domain needs a value, for example the number of open orders of the customer. Then the use case can load it beforehand and pass it in, so the rule stays a pure function. If it must be loaded in the middle, we describe a port. With the import the rule could be tested only with a database, others would follow the example, and after a year the direction would be gone. That is why the linter breaks the build here. If the rule bothers us often, we talk about the structure, not about an exception."],
  ["t", "What is the difference between a use case and a domain object?", "A domain object knows rules about itself: an order calculates its total and refuses to be paid twice. It knows nothing of storing, time limits or mails. A use case is a process: load the order, let it be paid, charge the card, save, announce the event. It makes no business decision itself, but asks the domain. A test for it: if I read “if” in a use case with a rule that the business would formulate, it probably belongs in the domain. If I read SQL or a mail in the domain, it belongs outside."],
  ["t", "How do you bring an old application with large endpoints closer to this structure without stopping development?", "In small steps, where changes are made anyway. First tests through HTTP that hold the present behaviour. Then I pull rules out of the endpoint into pure functions, each with its own tests. Next the process becomes a function that gets repository and payment as arguments; the endpoint only translates. A port arises when a second adapter comes, and the fake counts. I note the direction in import-linter, with the existing violations as exceptions, so that no new ones are added. Endpoints that nobody touches stay as they are."],
  ["c", "Turn the dependency round", "`cancel(order_id)` uses global functions for the database, payment and mail. Write a class `CancelOrder(orders, payment, mail, today)` whose call `use(order_id)` does the same with its four parts: `orders.get(id)` returns a dict or raises KeyError, `orders.save(order)`, `payment.refund(id, total)`, `mail(customer, text)`, `today()` returns a day number. Rules: status “shipped” or “cancelled” → raise `NotAllowed`. If paid: refund, with 10 % deducted if more than 14 days have passed since `day` (whole cents, rounded down). Set the status to “cancelled”, save, then send “order 17 cancelled, refund 5990”. Return the refund. If the refund fails, nothing is saved and nothing sent.", `class NotAllowed(Exception): pass

class CancelOrder:
    def __init__(self, orders, payment, mail, today):
        pass
    def __call__(self, order_id):
        return 0`, `import copy
class Orders:
    def __init__(self, *rows): self.rows = {r["id"]: r for r in rows}
    def get(self, i): return copy.deepcopy(self.rows[i])
    def save(self, o): self.rows[o["id"]] = copy.deepcopy(o)
class Payment:
    def __init__(self, broken=False): self.log, self.broken = [], broken
    def refund(self, i, total):
        if self.broken: raise ConnectionError
        self.log.append((i, total))
def make(status, day=100, total=5990): return {"id": 17, "customer": "ada", "status": status, "day": day, "total": total}
def world(order, today=110, broken=False):
    o, p, m = Orders(order), Payment(broken), []
    return CancelOrder(o, p, lambda c, t: m.append((c, t)), lambda: today), o, p, m
use, o, p, m = world(make("paid"))
assert use(17) == 5990 and o.get(17)["status"] == "cancelled" and p.log == [(17, 5990)] and m == [("ada", "order 17 cancelled, refund 5990")]
use, o, p, m = world(make("new"))
assert use(17) == 0 and p.log == [] and m == [("ada", "order 17 cancelled, refund 0")] and o.get(17)["status"] == "cancelled"
assert world(make("paid"), today=114)[0](17) == 5990 and world(make("paid", total=5999), today=115)[0](17) == 5399
for status in "shipped", "cancelled":
    use, o, p, m = world(make(status))
    try: use(17)
    except NotAllowed: assert not p.log and not m and o.get(17)["status"] == status
    else: raise SystemExit("must raise NotAllowed")
use, o, p, m = world(make("paid"), broken=True)
try: use(17)
except ConnectionError: assert o.get(17)["status"] == "paid" and not m
else: raise SystemExit("the error must pass through")`, `class NotAllowed(Exception): pass

def refund_for(order, today):                       # the rule, pure
    if order["status"] in ("shipped", "cancelled"):
        raise NotAllowed(order["status"])
    if order["status"] != "paid":
        return 0
    late = today - order["day"] > 14
    return order["total"] * 90 // 100 if late else order["total"]

class CancelOrder:
    def __init__(self, orders, payment, mail, today):
        self.orders, self.payment, self.mail, self.today = orders, payment, mail, today

    def __call__(self, order_id):
        order = self.orders.get(order_id)
        refund = refund_for(order, self.today())
        if refund:
            self.payment.refund(order_id, refund)
        order["status"] = "cancelled"
        self.orders.save(order)
        self.mail(order["customer"], f"order {order_id} cancelled, refund {refund}")
        return refund`],
  ["c", "A linter for layers", "Write `violations(files, layers)`. `files` maps module names such as `shop.domain.order` to source code; `layers` is a list from the outside to the inside, for example `[\"entry\", \"usecases\", \"domain\"]`; the layer is the second part of the name. Return a sorted list of `(module, imported module)` for each import of a module of the same package (same first part) that lies further **outside**. Consider `import a.b`, `from a.b import c` and `from a import b` (then `a.b` is meant if the module begins with only one part). Imports in functions count too. Unknown layers are ignored.", `import ast

def violations(files, layers):
    return []`, `layers = ["entry", "usecases", "domain"]
files = {
    "shop.entry.http": "import fastapi\\nfrom shop.usecases.pay import Pay",
    "shop.usecases.pay": "from shop.domain.order import Order\\nimport shop.entry.http",
    "shop.domain.order": "import os.path, shop.usecases.pay as p\\ndef f():\\n    from shop.entry import http\\nfrom shop import domain",
    "shop.domain.x": "from shop import usecases, tools\\nfrom other.entry import y\\nfrom shop.domain import order",
    "shop.tools.t": "from shop.entry import http",
}
assert violations(files, layers) == [
    ("shop.domain.order", "shop.entry"), ("shop.domain.order", "shop.usecases.pay"),
    ("shop.domain.x", "shop.usecases"), ("shop.usecases.pay", "shop.entry.http")], violations(files, layers)
assert violations({}, layers) == [] and violations({"shop.entry.a": "from shop.domain import b"}, layers) == []`, `import ast

def targets(source):
    for node in ast.walk(ast.parse(source)):
        if isinstance(node, ast.Import):
            yield from (alias.name for alias in node.names)
        elif isinstance(node, ast.ImportFrom) and node.module:
            if "." in node.module:
                yield node.module
            else:
                yield from (f"{node.module}.{alias.name}" for alias in node.names)

def violations(files, layers):
    found = set()
    for module, source in files.items():
        package, layer = module.split(".")[:2]
        if layer not in layers:
            continue
        for target in targets(source):
            parts = target.split(".")
            if parts[0] == package and len(parts) > 1 and parts[1] in layers and layers.index(parts[1]) < layers.index(layer):
                found.add((module, target))
    return sorted(found)`],
  ["c", "A contract for repositories", "Write `check_repository(make)`. `make()` returns a new, empty repository with `add(order)`, `get(id)`, `save(order)` and `all()`; orders are dicts with `id`. Return a **sorted list of the names** of violated rules: `\"missing\"`: get of an unknown id raises KeyError. `\"roundtrip\"`: get returns what was added. `\"no save\"`: changes to a loaded order without save must not be visible. `\"save\"`: with save they are. `\"duplicate\"`: add with an existing id raises ValueError. `\"all\"`: all() returns all orders sorted by id. An unexpected exception counts as a violation of that rule.", `def check_repository(make):
    return []`, `import copy
class Good:
    def __init__(self): self.rows = {}
    def add(self, o):
        if o["id"] in self.rows: raise ValueError(o["id"])
        self.save(o)
    def get(self, i): return copy.deepcopy(self.rows[i])
    def save(self, o): self.rows[o["id"]] = copy.deepcopy(o)
    def all(self): return [self.get(i) for i in sorted(self.rows)]
class Same(Good):
    def get(self, i): return self.rows[i]
    def save(self, o): self.rows[o["id"]] = o
class Returns(Good):
    def get(self, i): return copy.deepcopy(self.rows.get(i))
class Over(Good):
    def add(self, o): self.save(o)
    def all(self): return [self.get(i) for i in self.rows]
class Forgets(Good):
    def add(self, o):
        if o["id"] in self.rows: raise ValueError
        Good.save(self, o)
    def save(self, o): pass
class Broken(Good):
    def all(self): return 1 / 0
assert check_repository(Good) == []
assert check_repository(Same) == ["no save"]
assert check_repository(Returns) == ["missing"]
assert check_repository(Over) == ["all", "duplicate"]
assert check_repository(Forgets) == ["save"]
assert check_repository(Broken) == ["all"]`, `def check_repository(make):
    def raises(error, call, *arguments):
        try:
            call(*arguments)
        except error:
            return True
        return False

    def filled(*ids):
        repo = make()
        for i in ids:
            repo.add({"id": i, "status": "new"})
        return repo

    def no_save():
        repo = filled(1)
        repo.get(1)["status"] = "paid"
        return repo.get(1)["status"] == "new"

    def save():
        repo = filled(1)
        order = repo.get(1)
        order["status"] = "paid"
        repo.save(order)
        return repo.get(1)["status"] == "paid"

    rules = {
        "missing": lambda: raises(KeyError, make().get, 1),
        "roundtrip": lambda: filled(1).get(1) == {"id": 1, "status": "new"},
        "no save": no_save,
        "save": save,
        "duplicate": lambda: raises(ValueError, filled(1).add, {"id": 1}),
        "all": lambda: [o["id"] for o in filled(3, 1, 2).all()] == [1, 2, 3],
    }
    violated = []
    for name, rule in rules.items():
        try:
            ok = rule()
        except Exception:
            ok = False
        if not ok:
            violated.append(name)
    return sorted(violated)`],
],
/* == end layered-hexagonal == */
/* == ddd-python == */
'ddd-python': [
  ["m", "What is meant by ubiquitous language?", ["Business and developers use the same words, also in the code","All programs are written in one programming language","All texts are translated into English","Comments must be complete sentences"], 0, "`order.cancel()` instead of `status = 4`."],
  ["m", "When are two value objects equal?", ["When they have the same id","When their content is equal","Never","When they were created at the same time"], 1, "5 euros are 5 euros."],
  ["m", "Which decorator suits a value object?", ["`@dataclass(eq=False)`","`@staticmethod`","`@dataclass(frozen=True)`","`@total_ordering`"], 2, "Unchangeable, comparable by content and hashable."],
  ["m", "What makes something an entity?", ["It has more than five fields","It is stored in a table","It cannot be changed","It has an identity that remains when its content changes"], 3, "Order 17 is still order 17 with a new address."],
  ["m", "Why is an ordinary `@dataclass` unsuitable for entities without further settings?", ["It compares all fields instead of the id","It cannot have methods","It is too slow","It has no `__repr__`"], 0, "`eq=False`, or an `__eq__` of your own over the id."],
  ["m", "What is an anemic model?", ["A model with too few tables","Classes only with data, while the rules stand elsewhere","A model without tests","A model with too many rules"], 1, "Then anybody can write `order.status = \"paid\"`."],
  ["m", "What is an invariant?", ["A constant","A test","A rule that must hold at any time","A column that is never NULL"], 2, "It determines what belongs in an aggregate."],
  ["m", "How is a line of an order changed from outside?", ["`order.lines[0].quantity = 5`","With an UPDATE statement","Through a repository for lines","Through a method of the order, such as `change_quantity`"], 3, "Only the root can check rules over all the lines."],
  ["m", "How does an order refer to its customer?", ["By the customer’s id","With the complete customer object","By a copy of all fields","Not at all"], 0, "They are two aggregates. This keeps both small."],
  ["m", "How many aggregates should a transaction change as a rule?", ["All that are affected","One","At least two","None"], 1, "The others follow soon, triggered by an event."],
  ["m", "What is the version number of an aggregate for?", ["For the API documentation","For migrations","It shows when somebody else has saved in the meantime","For sorting"], 2, "Optimistic locking: UPDATE … WHERE version = 3."],
  ["m", "For what do you write repositories?", ["For each table","For each query","For each endpoint","For each aggregate root"], 3, "Lines are loaded and saved with their order."],
  ["m", "You need a list with a thousand orders for an overview page. What do you do?", ["A direct query that returns simple rows","Load a thousand aggregates","A new aggregate “OrderList”","One event for each row"], 0, "There are no rules to guard when reading."],
  ["m", "What does the unit of work guarantee?", ["That each method is called only once","That everything belonging together is committed together or not at all","That tests run in parallel","That no exceptions occur"], 1, "In Python it is a context manager around the session."],
  ["m", "What is a good name for a domain event?", ["`CancelOrder`","`OrderService`","`OrderCancelled`","`order_update_2`"], 2, "In the past tense: it has already happened."],
  ["m", "Where does a mail about a cancellation belong?", ["In `Order.cancel()`","Before the commit","In the repository","In a handler that runs after the commit, best through an outbox"], 3, "A rollback does not bring a mail back."],
  ["m", "“Free postage depends on order, address and membership.” Where does this rule go?", ["Into a pure function in the domain","Into the class Address","Into the endpoint","Into the database"], 0, "A domain service. In Python a function is enough."],
  ["m", "What is a bounded context?", ["A transaction","An area in which each word has exactly one meaning","A context manager","A time limit for requests"], 1, "Product means something else in sales and in the warehouse."],
  ["m", "What does an anti-corruption layer do?", ["It checks passwords","It repairs broken files","It translates between a foreign model and your own","It prevents SQL injection"], 2, "So foreign codes and fields do not wander into your model."],
  ["m", "Where is the effort for a rich model worthwhile?", ["In the login","In sending mails","In each table","In the core, where the business differs from others"], 3, "Buy generic things and keep supporting ones simple."],
  ["o", `from dataclasses import dataclass

@dataclass(frozen=True)
class Money:
    amount: int
    currency: str = "EUR"

print(Money(5) == Money(5), Money(5) is Money(5), len({Money(5), Money(5), Money(5, "USD")}))`, ["True False 2","True True 2","False False 3","True False 3"], 0, "Equal by content, therefore also only once in a set."],
  ["o", `from dataclasses import dataclass

@dataclass
class A:
    id: int
    status: str = "new"
@dataclass(eq=False)
class B:
    id: int

a1, a2, b = A(17), A(17, "paid"), B(17)
print(a1 == a2, b == B(17), b == b)`, ["True True True","False False True","False True True","True False True"], 1, "An ordinary dataclass compares all fields. With eq=False only the same object is equal."],
  ["o", `from dataclasses import dataclass, replace

@dataclass(frozen=True)
class Address:
    city: str
    street: str

old = Address("Pune", "MG Road")
new = replace(old, city="Delhi")
print(old.city, new.city, new.street, old == new)`, ["Delhi Delhi MG Road True","Pune Delhi None False","Pune Delhi MG Road False","Pune Pune MG Road True"], 2, "A value does not change. You get a new one."],
  ["o", `class Quantity(int):
    def __new__(cls, n):
        if n < 1: raise ValueError(f"{n} is no quantity")
        return super().__new__(cls, n)

def attempt(n):
    try: return Quantity(n) + 1
    except ValueError as e: return str(e)
print(attempt(3), attempt(0))`, ["3 0 is no quantity","4 1","4 None","4 0 is no quantity"], 3, "It checks itself at birth, so no function later has to check."],
  ["o", `class Order:
    def __init__(self): self._lines = {}
    @property
    def lines(self): return tuple(self._lines)
    def put(self, sku, n):
        if sum(self._lines.values()) + n > 10: raise ValueError
        self._lines[sku] = self._lines.get(sku, 0) + n

o = Order()
o.put("cup", 6)
try: o.put("pen", 5)
except ValueError: pass
print(o.lines, hasattr(o.lines, "append"))`, ["('cup',) False","('cup', 'pen') False","('cup',) True","() False"], 0, "The root checks over all the lines and gives out only a tuple."],
  ["o", `store = {17: (3, "open")}
def save(order_id, version, status):
    if store[order_id][0] != version: return "conflict"
    store[order_id] = (version + 1, status)
    return "ok"

print(save(17, 3, "paid"), save(17, 3, "cancelled"), store[17])`, ["ok ok (5, 'cancelled')","ok conflict (4, 'paid')","ok conflict (3, 'open')","conflict conflict (3, 'open')"], 1, "The second one still had version 3, so it must load again."],
  ["o", `class Order:
    def __init__(self): self.status, self.events = "open", []
    def cancel(self):
        self.status = "cancelled"
        self.events.append("OrderCancelled")

sent = []
def commit(order, fails):
    if fails: return
    sent.extend(order.events); order.events.clear()

a, b = Order(), Order()
a.cancel(); b.cancel()
commit(a, fails=True); commit(b, fails=False)
print(sent, len(a.events), len(b.events))`, ["['OrderCancelled', 'OrderCancelled'] 0 0","[] 1 1","['OrderCancelled'] 1 0","['OrderCancelled'] 0 1"], 2, "Without a commit nobody hears of it. So no mail about something that did not happen."],
  ["o", `class Uow:
    def __init__(self, store): self.store = store
    def __enter__(self): self.work = dict(self.store); return self
    def commit(self): self.store.update(self.work)
    def __exit__(self, *e): return e[0] is ValueError

store = {"a": 1}
with Uow(store) as u: u.work["a"] = 2
with Uow(store) as u: u.work["a"] = 3; raise ValueError
with Uow(store) as u: u.work["b"] = 4; u.commit()
print(store)`, ["{'a': 3, 'b': 4}","{'a': 2, 'b': 4}","{'a': 1}","{'a': 1, 'b': 4}"], 3, "Only what was committed counts. A forgotten commit changes nothing."],
  ["o", `sales = {"sku": "cup", "price": 12}
warehouse = {"sku": "cup", "shelf": "B7", "weight": 300}
print(sales["sku"] == warehouse["sku"], sorted(set(sales) & set(warehouse)))`, ["True ['sku']","True ['cup']","False []","True ['price', 'shelf', 'sku', 'weight']"], 0, "Two models of one thing, joined only by the number."],
  ["o", `def volume(total): return total // 10 if total >= 100 else 0
def club(total): return 5
def first(total): return 0

policies = [volume, club, first]
print([max(p(t) for p in policies) for t in (40, 100, 30)])`, ["[5, 5, 5]","[5, 10, 5]","[0, 10, 0]","[5, 15, 5]"], 1, "“The best discount counts” is one line if each rule is a function."],
  ["o", `LEGACY = {"K": "cancelled", "B": "paid"}
def translate(row):
    return {"id": int(row["AUFNR"]), "status": LEGACY.get(row["STAT"], "open")}
print(translate({"AUFNR": "0017", "STAT": "B"}), translate({"AUFNR": "18", "STAT": "?"})["status"])`, ["{'id': '0017', 'status': 'B'} ?","{'id': 17, 'status': 'B'} open","{'id': 17, 'status': 'paid'} open","{'id': 17, 'status': 'paid'} ?"], 2, "An anti-corruption layer: the strange codes end here. A real one should report unknown codes."],
  ["o", `from typing import NewType
OrderId = NewType("OrderId", int)
CustomerId = NewType("CustomerId", int)
def load(order_id: OrderId): return f"order {order_id}"
print(load(CustomerId(3)), type(OrderId(3)).__name__)`, ["TypeError","order 3 OrderId","order CustomerId(3) int","order 3 int"], 3, "At runtime NewType does nothing. The mix-up is found by the type checker, not by Python."],
  ["t", "What is the difference between an entity and a value object? Give examples.", "An entity has an identity: order 17 remains the same, even if address and status change, and two orders with the same content are different ones. I compare them by their id and change them through methods. A value object is described entirely by its content: an amount of money, an address, a period. Two with the same content are equal; it is never changed but replaced, and it checks itself when created. In Python that is a frozen dataclass. The question for deciding is: does it matter which one it is, or only what it is? The same thing can be a value in one context and an entity in another."],
  ["t", "How do you decide what belongs in an aggregate?", "I look for rules that must hold at every moment and concern several objects. For an order that may not exceed 500 euros, the lines and the order belong together. Whatever no such rule needs stays outside and is referred to by its id, such as the customer or the product. So aggregates stay small: they load quickly, and two people rarely get in each other’s way. If a rule between two aggregates only has to hold soon, an event is enough. I ask the business how bad a delay of a minute would be, and mostly it is not bad at all."],
  ["t", "What is an anemic domain model, and what is bad about it?", "The classes contain only data, and the rules are in services, endpoints and scripts. Everybody can then set `order.status = \"shipped\"`, and whether this is allowed depends on each place remembering the check. Rules get copied and drift apart, and nobody can say where all of them are. In a rich model `order.ship()` contains the rule and raises an exception. There is no other way in. For pure data management without rules an anemic model is quite all right, though, and in Python small functions in the same module can also do what methods do."],
  ["t", "Explain repository and unit of work. Does one need them if one has SQLAlchemy?", "The repository gives the use case a collection of aggregates in its own words and hides how they are loaded. The unit of work brackets all changes of a process, so that they are committed together or not at all, and passes on the events. The SQLAlchemy session already does most of it: identity map, collecting changes, commit. A thin wrapper is worthwhile if I want to test use cases without a database, or want to be sure that aggregates are always loaded whole. In a simple application I use the session directly, and I go past both for reports."],
  ["t", "How do domain events work, and how do you make sure that none is lost?", "The aggregate notes in a list what has happened, for example OrderCancelled with the order number. The use case commits through the unit of work. This writes the events into an outbox table within the same transaction as the order, so either both exist or neither. A worker reads the table and passes the events to handlers or a broker, and marks them afterwards. As it can crash in between, an event can come twice, so handlers must be idempotent. The aggregate knows none of the handlers, so a new reaction needs no change in it."],
  ["t", "Two employees work on the same order at the same time. What can happen, and how do you prevent it?", "Both load the same state, both change something different, and the second save overwrites the first: a lost update. I give the aggregate a version number. When saving, the condition is that the version is still the one that was loaded, and it goes up by one. If no row is hit, somebody was faster. Then I load again and repeat the operation if it still makes sense, or show the user the new state. In SQLAlchemy version_id_col does this. With heavy contention I lock with SELECT FOR UPDATE, or ask whether the aggregate is too large."],
  ["t", "What is a bounded context? Explain with the word “customer”.", "It is an area with one consistent language and one model. In sales a customer is somebody with preferences, a basket and a history. In billing it is a debtor with a tax number and payment terms. In support it is somebody with tickets and a tone. If one class is to satisfy all of these, it gets dozens of fields, and each change concerns all teams. So each context has its own small customer model, connected by the customer number. Between them go events and ids, with a translation at the border. These borders are also candidates for later services."],
  ["t", "When would you not use DDD?", "The tactical patterns not when there are hardly any rules: managing master data, forms, a prototype. There aggregates and repositories would be ceremony, and I write CRUD with the framework. Also not for generic parts such as login, payment or sending mails, which I buy or take from a library. The common language and the clear borders I use nearly always, as they cost little. I concentrate the effort on the core, where rules are complicated, change often, and are the reason why customers come to us."],
  ["t", "How do you introduce value objects into existing code in which money is a float?", "Step by step from the border. First I write Money with amount and currency on the basis of Decimal, with rounding and tests. Then I look for the place where money enters, the endpoint and the repository, and convert there. From there I follow the type checker inwards: functions get Money in their signature, and it shows me each place that still passes a float. In the database I use a numeric column. I do this along the paths that hurt, and not everywhere in one go. On the way I usually find places where rounding was done differently."],
  ["t", "How would you explain to the business why you ask so many questions about words?", "Because each unclear word becomes a mistake in the program. If the warehouse says “sent” and means “has left the building”, but the shop means “label printed”, customers get mails about parcels that are still on the shelf. The program has to be exact, and it can only be as exact as our common words. If we agree on them, you can read the names of our tests and correct us before we have built the wrong thing. That costs an hour now, and saves weeks later on."],
  ["c", "Money", "Write the class `Money(amount, currency=\"EUR\")`: unchangeable, equal by content, usable in sets. `amount` can be int, str or Decimal and is rounded to cents (`ROUND_HALF_UP`); a float raises TypeError. `+` and `-` only with the same currency, otherwise ValueError. `*` with an int. `<` compares, with the same currency (otherwise ValueError). `split(n)` returns a list of n amounts whose sum is exactly the amount; the first ones get the remaining cents. `str(Money(\"5\"))` is `5.00 EUR`.", `class Money:
    def __init__(self, amount, currency="EUR"):
        self.amount, self.currency = amount, currency`, `from decimal import Decimal
m = Money("5")
assert str(m) == "5.00 EUR" and m == Money(5) == Money(Decimal("5.000")) and m != Money(5, "USD") and len({m, Money(5)}) == 1
assert Money("2.345").amount == Decimal("2.35")
def fails(error, f):
    try: f()
    except error: return True
    return False
assert fails(TypeError, lambda: Money(5.1)), "no floats"
assert fails(ValueError, lambda: m + Money(1, "USD")) and fails(ValueError, lambda: m < Money(1, "USD"))
assert m + Money("0.10") == Money("5.10") and m - Money(7) == Money(-2) and m * 3 == Money(15)
assert Money(1) < Money(2) and not Money(2) < Money(2) and sorted([Money(3), Money(1)])[0] == Money(1)
assert fails(Exception, lambda: setattr(m, "amount", 1))
assert Money(10).split(3) == [Money("3.34"), Money("3.33"), Money("3.33")]
assert Money("0.02").split(3) == [Money("0.01"), Money("0.01"), Money(0)] and Money(6, "USD").split(1) == [Money(6, "USD")]`, `from dataclasses import dataclass
from decimal import Decimal, ROUND_HALF_UP

@dataclass(frozen=True, slots=True)
class Money:
    amount: Decimal
    currency: str = "EUR"

    def __post_init__(self):
        if isinstance(self.amount, float):
            raise TypeError("money is never a float")
        object.__setattr__(self, "amount", Decimal(self.amount).quantize(Decimal("0.01"), ROUND_HALF_UP))

    def _same(self, other):
        if self.currency != other.currency:
            raise ValueError(f"{self.currency} and {other.currency}")
        return other.amount

    def __add__(self, other): return Money(self.amount + self._same(other), self.currency)
    def __sub__(self, other): return Money(self.amount - self._same(other), self.currency)
    def __mul__(self, count): return Money(self.amount * count, self.currency)
    def __lt__(self, other): return self.amount < self._same(other)
    def __str__(self): return f"{self.amount} {self.currency}"

    def split(self, n):
        cents, rest = divmod(int(self.amount * 100), n)
        return [Money(Decimal(cents + (i < rest)) / 100, self.currency) for i in range(n)]`],
  ["c", "An aggregate for appointments", "Write the class `Room(id, capacity)`. `book(name, start, end, people)` books a time from `start` up to but not including `end`. Rules, each violation raises `RuleBroken`: start < end, 1 ≤ people ≤ capacity, no overlap with an existing booking (end of the one = start of the other is allowed), at most 3 bookings per name. After an error the room is unchanged. `cancel(name, start)` removes a booking (does not exist: RuleBroken). `bookings` returns a tuple of `(start, end, name)`, sorted. Each success notes an event in the list `events`: `(\"booked\", id, name, start)` or `(\"cancelled\", id, name, start)`. Two rooms are equal if their id is equal.", `class RuleBroken(Exception): pass

class Room:
    def __init__(self, id, capacity):
        self.id, self.capacity, self.bookings, self.events = id, capacity, [], []
    def book(self, name, start, end, people): pass
    def cancel(self, name, start): pass`, `r = Room("A", 4)
def broken(f, *a):
    before = r.bookings, list(r.events)
    try: f(*a)
    except RuleBroken: return (r.bookings, r.events) == before
    return False
r.book("ann", 10, 12, 4); r.book("bob", 12, 13, 1); r.book("ann", 8, 10, 2)
assert r.bookings == ((8, 10, "ann"), (10, 12, "ann"), (12, 13, "bob")) and isinstance(r.bookings, tuple)
assert broken(r.book, "cid", 11, 12, 1) and broken(r.book, "cid", 9, 14, 1) and broken(r.book, "cid", 12, 13, 1)
assert broken(r.book, "cid", 15, 15, 1) and broken(r.book, "cid", 15, 14, 1)
assert broken(r.book, "cid", 15, 16, 5) and broken(r.book, "cid", 15, 16, 0)
r.book("ann", 20, 21, 1)
assert broken(r.book, "ann", 22, 23, 1), "at most three per name"
r.cancel("ann", 8); r.book("ann", 22, 23, 1)
assert broken(r.cancel, "ann", 8) and broken(r.cancel, "bob", 10)
assert r.events[0] == ("booked", "A", "ann", 10) and r.events[-2:] == [("cancelled", "A", "ann", 8), ("booked", "A", "ann", 22)] and len(r.events) == 6
assert Room("A", 1) == Room("A", 9) and Room("A", 1) != Room("B", 1) and len({Room("A", 1), Room("A", 2)}) == 1`, `class RuleBroken(Exception): pass

class Room:
    def __init__(self, id, capacity):
        self.id, self.capacity, self._bookings, self.events = id, capacity, [], []

    def __eq__(self, other): return isinstance(other, Room) and self.id == other.id
    def __hash__(self): return hash(self.id)

    @property
    def bookings(self): return tuple(sorted(self._bookings))

    def book(self, name, start, end, people):
        if start >= end: raise RuleBroken("the end must be after the start")
        if not 1 <= people <= self.capacity: raise RuleBroken(f"room for 1 to {self.capacity}")
        if any(start < e and s < end for s, e, _ in self._bookings): raise RuleBroken("already taken")
        if sum(n == name for _, _, n in self._bookings) >= 3: raise RuleBroken("at most three bookings")
        self._bookings.append((start, end, name))
        self.events.append(("booked", self.id, name, start))

    def cancel(self, name, start):
        for booking in self._bookings:
            if booking[0] == start and booking[2] == name:
                self._bookings.remove(booking)
                self.events.append(("cancelled", self.id, name, start))
                return
        raise RuleBroken("no such booking")`],
  ["c", "Unit of work with events", "Write the class `UnitOfWork(store, handlers)` as a context manager. `store` is a dict id → order (a dict with a key `\"version\"`). `get(id)` returns a **copy**, within one block always the same object. `note(event, payload)` notes an event. `commit()` checks for all loaded orders that the version in the store is still the same (otherwise raise `Conflict` and store nothing), stores copies of the **changed** ones with version + 1, and then calls `handlers[event](payload)` for each noted event (missing handlers are ignored), in order. Without commit, or in case of an exception, nothing happens; exceptions pass through.", `import copy

class Conflict(Exception): pass

class UnitOfWork:
    def __init__(self, store, handlers):
        self.store, self.handlers = store, handlers
    def __enter__(self): return self
    def __exit__(self, *error): pass
    def get(self, id): return self.store[id]
    def note(self, event, payload): pass
    def commit(self): pass`, `store = {1: {"s": "new", "l": [], "version": 5}, 2: {"s": "new", "l": [], "version": 1}}
log = []
h = {"paid": lambda p: log.append((p, store[1]["s"]))}
with UnitOfWork(store, h) as u:
    u.get(1)["s"] = "x"; u.note("paid", 1)
assert store[1]["s"] == "new" and log == [], "no commit, no effect"
with UnitOfWork(store, h) as u:
    a = u.get(1); assert a is u.get(1); u.get(2)
    a["s"] = "paid"; a["l"].append(1); u.note("paid", 17); u.note("unknown", 0)
    assert store[1]["l"] == []
    u.commit()
assert store == {1: {"s": "paid", "l": [1], "version": 6}, 2: {"s": "new", "l": [], "version": 1}}, store
assert log == [(17, "paid")], "handlers run after storing"
a["l"].append(2); assert store[1]["l"] == [1], "the store has a copy"
try:
    with UnitOfWork(store, h) as u, UnitOfWork(store, h) as v:
        u.get(1)["s"] = "u"; v.get(1)["s"] = "v"; v.get(2)["s"] = "v"; v.note("paid", 99)
        u.commit(); v.commit()
except Conflict: assert store[1]["s"] == "u" and store[2]["s"] == "new" and len(log) == 1
else: raise SystemExit("must raise Conflict")
try:
    with UnitOfWork(store, h) as u: u.get(2)["s"] = "z"; raise KeyError("k")
except KeyError: assert store[2]["s"] == "new"
else: raise SystemExit("the exception must pass through")`, `import copy

class Conflict(Exception): pass

class UnitOfWork:
    def __init__(self, store, handlers):
        self.store, self.handlers = store, handlers

    def __enter__(self):
        self.loaded, self.events = {}, []
        return self

    def __exit__(self, *error):
        self.loaded, self.events = {}, []

    def get(self, id):
        if id not in self.loaded:
            self.loaded[id] = copy.deepcopy(self.store[id])
        return self.loaded[id]

    def note(self, event, payload):
        self.events.append((event, payload))

    def commit(self):
        for id, order in self.loaded.items():
            if self.store[id]["version"] != order["version"]:
                raise Conflict(id)
        for id, order in self.loaded.items():
            if order != self.store[id]:
                order["version"] += 1
                self.store[id] = copy.deepcopy(order)
        events, self.events = self.events, []
        for event, payload in events:
            if event in self.handlers:
                self.handlers[event](payload)`],
],
/* == end ddd-python == */
/* == modular-monolith == */
'modular-monolith': [
  ["m", "What is a modular monolith?", ["One program with one deployment and clearly separated modules inside","Several services with a common database","A program without modules","A service per function"], 0, "Walls inside, but no network between them."],
  ["m", "How should the modules of a shop be cut?", ["models, views, services","sales, stock, billing, returns","a to m and n to z","Python, SQL, HTML"], 1, "By business. Then a change usually stays in one module."],
  ["m", "What does high cohesion mean?", ["Modules call each other often","All modules use the same database","What belongs together and changes together lies together","All classes inherit from one base class"], 2, "Together with loose coupling between the modules."],
  ["m", "What belongs in the public interface of a module?", ["All its classes","Its database tables","Nothing","A few functions with ids and simple data objects"], 3, "Everything else can then be changed without asking."],
  ["m", "Why should no ORM object leave a module?", ["It ties the caller to the table and an open session","ORM objects cannot be imported","It would be too small","The linter does not know it"], 0, "Pass on small frozen dataclasses."],
  ["m", "What does the underscore in `_internal` do in Python?", ["It prevents the import","Nothing by force, it is only a convention","It speeds up the module","It makes the module thread-safe"], 1, "You need a check in CI for a real wall."],
  ["m", "Which import-linter contract says that two modules do not know each other at all?", ["layers","forbidden_modules","independence","strict"], 2, "In both directions, also indirectly."],
  ["m", "An old project has 340 violations when the linter is introduced. What do you do?", ["Correct all of them first","Give up the linter","Set the contract to “warning” for ever","Note them as exceptions, forbid new ones, and shorten the list"], 3, "So the wall holds from the first day."],
  ["m", "What is bad about a circle between two modules?", ["Neither can be understood, tested or taken out alone","Python cannot import circles at all","It needs more memory","The database locks up"], 0, "In truth it is one module with two names."],
  ["m", "How do you usually break a circle?", ["With an import inside a function","By turning one of the calls into an event","By merging all files","By a second database"], 1, "The import in a function only hides it."],
  ["m", "Who may read the table `stock.items`?", ["Everybody, as long as they only read","Only the administrator","Only the stock module","Sales and stock"], 2, "One owner per table. Others ask through the interface."],
  ["m", "How can PostgreSQL itself guard the walls?", ["With triggers","With indexes","With VACUUM","With one schema and one role per module"], 3, "A foreign query then fails for lack of rights."],
  ["m", "When do you choose a direct call instead of an event?", ["When you need the answer to go on","When many are interested","When it may take long","Always"], 0, "Reserving before accepting: call. Statistics afterwards: event."],
  ["m", "What do you need for events within one process?", ["Kafka","A registry of event types and functions","A second thread for each module","Celery"], 1, "A broker is only necessary between processes."],
  ["m", "What is the drawback of listeners that run in the same transaction?", ["They never see the data","They need their own database","An error in one of them stops the whole process","They cannot be tested"], 2, "Therefore only what must hold together immediately."],
  ["m", "What is the outbox good for within a monolith?", ["It sorts mails","It replaces the database","It avoids all delays","Listeners run after the commit and are repeated one by one"], 3, "And later a module can go out without the listeners changing."],
  ["m", "The export needs a lot of CPU and slows down the website. What is the simplest solution?", ["Start the same program a second time as a worker for exports","A microservice in another language","Forbid the export","A new database"], 0, "One code base, two roles."],
  ["m", "Which is a good reason for a service of its own?", ["The folder has many files","Another team wants to deploy it independently","Microservices are modern","Two modules need each other all the time"], 1, "Or quite different needs in load, hardware or security."],
  ["m", "What is a distributed monolith?", ["A monolith on several servers","A monolith with a cache","Services that can only be changed and deployed together","A program with threads"], 2, "The disadvantages of both without the benefits."],
  ["m", "What does the strangler fig pattern describe?", ["Deleting old code at once","Two teams writing the same thing","Locking the old database","Replacing an old system step by step, with a way back"], 3, "Part after part is redirected until the old one is superfluous."],
  ["o", `files = {"sales.api": ["stock.api"], "sales.report": ["stock.models"], "stock.api": ["stock.models"]}
bad = [(a, b) for a, bs in files.items() for b in bs
       if a.split(".")[0] != b.split(".")[0] and not b.endswith(".api")]
print(bad)`, ["[('sales.report', 'stock.models')]","[('sales.api', 'stock.api'), ('sales.report', 'stock.models')]","[('stock.api', 'stock.models')]","[]"], 0, "Within its own module everything is allowed, from outside only the api."],
  ["o", `edges = {("sales", "stock"), ("sales", "billing"), ("billing", "sales"), ("returns", "sales")}
print(sorted(e for e in edges if e[::-1] in edges))`, ["[('sales', 'stock')]","[('billing', 'sales'), ('sales', 'billing')]","[]","[('returns', 'sales')]"], 1, "These two know each other."],
  ["o", `listeners = {}
def on(event):
    def register(f):
        listeners.setdefault(event, []).append(f)
        return f
    return register

log = []
@on("placed")
def invoice(i): log.append(f"invoice {i}")
@on("placed")
def mail(i): log.append(f"mail {i}")

for event, i in (("placed", 17), ("paid", 17)):
    for f in listeners.get(event, []): f(i)
print(log)`, ["['invoice 17', 'mail 17', 'invoice 17', 'mail 17']","KeyError: 'paid'","['invoice 17', 'mail 17']","['mail 17']"], 2, "Nobody listens to paid, and that is no error."],
  ["o", `stock = {"cup": 5}
orders = []
def reserve(n):
    if stock["cup"] < n: raise ValueError
    stock["cup"] -= n
def place(n):
    try: reserve(n)
    except ValueError: return "refused"
    orders.append(n); return "ok"

print(place(3), place(3), stock["cup"], orders)`, ["ok ok -1 [3, 3]","ok refused 5 [3]","refused ok 2 [3]","ok refused 2 [3]"], 3, "Here the answer is needed, so it is a call and not an event."],
  ["o", `commits = [{"sales", "billing"}, {"sales", "billing"}, {"stock"}, {"sales"}]
def together(a, b):
    both = sum({a, b} <= c for c in commits)
    any_ = sum(bool({a, b} & c) for c in commits)
    return round(both / any_, 2)
print(together("sales", "billing"), together("sales", "stock"))`, ["0.67 0.0","0.5 0.0","0.67 0.25","1.0 0.0"], 0, "Two of three commits touch both. Perhaps the border is wrong."],
  ["o", `outbox = ["invoice", "statistics", "mail"]
down = {"statistics"}
def work():
    done = [x for x in outbox if x not in down]
    outbox[:] = [x for x in outbox if x in down]
    return done
first = work(); down.clear()
print(first, work())`, ["['invoice'] ['statistics', 'mail']","['invoice', 'mail'] ['statistics']","['invoice', 'statistics', 'mail'] []","[] ['invoice', 'statistics', 'mail']"], 1, "Only the failed listener is repeated."],
  ["o", `from dataclasses import dataclass, FrozenInstanceError
@dataclass(frozen=True)
class Reservation:
    sku: str
    count: int

r = Reservation("cup", 3)
try:
    r.count = 99
except FrozenInstanceError as e:
    print("refused", r.count)`, ["99","refused 99","refused 3","3"], 2, "What leaves the module cannot be changed from outside."],
  ["o", `depends = {"sales": {"stock"}, "returns": {"sales"}, "stock": set(), "billing": set()}
def affected(changed):
    result = set(changed)
    while True:
        more = {m for m, ds in depends.items() if ds & result} - result
        if not more: return sorted(result)
        result |= more
print(affected({"stock"}), affected({"billing"}))`, ["['stock'] ['billing']","['sales', 'stock'] ['billing']","['billing', 'returns', 'sales', 'stock'] ['billing']","['returns', 'sales', 'stock'] ['billing']"], 3, "CI must test only what was changed and what depends on it."],
  ["o", `def local(x): return f"local {x}"
def remote(x): return f"http {x}"
percent = 30
def resize(image_id):
    return (remote if image_id % 100 < percent else local)(image_id)
print(resize(17), resize(77), resize(129))`, ["http 17 local 77 http 129","http 17 http 77 local 129","local 17 local 77 local 129","http 17 local 77 local 129"], 0, "30 percent of the ids take the new way, always the same ones. The callers do not notice."],
  ["o", `ns, ms = 100, 2_000_000              # one call: function / network, in nanoseconds
calls = 40
print(f"{calls * ns / 1e6:.3f} ms, {calls * ms / 1e6:.0f} ms")`, ["0.040 ms, 80 ms","0.004 ms, 80 ms","4 ms, 80 ms","0.004 ms, 8 ms"], 1, "Forty small calls that nobody noticed in one process cost 80 ms over the network."],
  ["o", `known = {("a", "b"), ("c", "d")}
found = {("a", "b"), ("x", "y")}
print(sorted(found - known), sorted(known - found))`, ["[('a', 'b')] [('c', 'd')]","[('x', 'y')] []","[('x', 'y')] [('c', 'd')]","[] [('c', 'd'), ('x', 'y')]"], 2, "On the left new violations: break the build. On the right a solved one: delete the exception."],
  ["o", `availability = 0.999
print(round(availability ** 1 * 100, 1), round(availability ** 8 * 100, 1))`, ["99.9 99.9","99.9 92.0","0.9 0.8","99.9 99.2"], 3, "If a request needs eight services that each work 99.9 % of the time, 0.8 % of the requests fail."],
  ["t", "What is a modular monolith, and why would you prefer it to microservices at the start?", "It is one program with one deployment, divided inside into modules that follow the business and use each other only through small interfaces. At the beginning nobody knows the right borders. In one program I can move them with a refactoring that the type checker supports, while between services I would need contracts, versions and several deployments. Calls are quick and reliable, transactions are possible, and there is only one thing to operate. If a part later has a real reason to stand alone, the interface and its separate data already exist, and I can take it out."],
  ["t", "How do you enforce borders between modules in Python, where everything can import everything?", "Through agreement and a check. Each module has a file api.py, and only this may be imported from outside. import-linter runs in CI with contracts: forbidden or protected for the inner parts, independence for modules that shall not know each other, layers within a module. In an existing project I note the present violations as exceptions, so that only new ones break the build. For the data I use one schema and, if possible, one database role per module. In addition CODEOWNERS makes sure that changes to an interface are seen by its owners."],
  ["t", "Two modules need data from each other. How do you solve this?", "First I ask whether the border is right: if they are always changed together, they are probably one module. If not, I look at the direction. One of them usually needs an answer to go on; this stays a call. The other wants to react to something; that becomes an event, so that the dependency disappears. If both need the same data, perhaps a third thing is hidden there that deserves its own module. What I do not do is hide the circle with an import inside a function, for then it is still there, only harder to see."],
  ["t", "How do you handle data in a modular monolith? What about reports over several modules?", "Each table belongs to exactly one module, and only this one reads and writes it; in PostgreSQL each module has its own schema. Others ask through the interface. Foreign keys across the border I avoid or use deliberately, because they tie modules together. Reports need everything together, so they get an official way: a view that the module offers and keeps stable, or a read model that is filled by events, perhaps a separate database for analysis. Free joins across all the tables I would not allow, since then no column can be changed any more."],
  ["t", "Call or event between modules? How do you decide?", "If I need the answer in order to go on, or if both have to succeed together, I make a call: is the article available, reserve it. If something has happened that interests others but does not concern my process, I announce an event: an order has been placed. Then I need not know who listens, and new listeners can be added without changing me. In the same process a simple registry is enough. Listeners that may run later get their events through an outbox after the commit, so that an error in the statistics does not prevent an order."],
  ["t", "When would you take a module out as a service of its own, and how do you proceed?", "For a reason that I can name: another team that is to deploy independently, quite different needs for hardware or scaling, or a security zone. First I make sure that everybody uses only the interface and that the data are separate. Then I exchange the implementation behind the interface for a client with a time limit, repetition and an answer for failure. I redirect a small part of the traffic with a switch, compare, and increase. The data are copied, written twice for a while, and then moved. The way back stays open until the end. Afterwards I live with this one for a few months."],
  ["t", "What does the network cost if you turn modules into services?", "Each call takes milliseconds instead of nanoseconds, and can be slow, fail, or arrive twice. So I need time limits, repetitions, circuit breakers and idempotence. A common transaction is no longer possible, and I need sagas and an outbox. Interfaces need versions, because both sides are not deployed at the same time. For finding errors I need tracing and central logs. The local environment gets heavier, and somebody is on call for more things. And availabilities multiply: eight services at 99.9 percent in a row are only 99.2 percent."],
  ["t", "How do you recognise that the modules are cut in the wrong places?", "Many changes touch two or more modules at once; the git history shows this. Two modules call each other in both directions or many times for one process. An interface grows and grows, or passes on nearly the whole table. The same word is translated back and forth at each border. Nobody can say in one sentence what a module is responsible for. Then I move the border, merge two modules or take out what belongs elsewhere. In a monolith this is a normal refactoring, and that is precisely why I do not begin with services."],
  ["t", "What belongs in a common module such as `shared` or `utils`, and what does not?", "What has nothing to do with the business and hardly changes: a clock, an event bus, a type for money, helper functions for retries. Everybody depends on it, so each change there concerns everybody. Business rules do not belong in it, not even if two modules need the same one; either it belongs to one of them, which offers it, or it only looks the same and will develop differently. A growing shared module is a sign that borders are missing. I keep it small and look at each addition with suspicion."],
  ["t", "The CI of your monolith takes forty minutes. Somebody therefore demands microservices. What do you answer?", "The pain is real, but the medicine does not suit it. First I look at where the time goes: tests that need a database although they check rules, missing parallel running, containers that are built anew every time. With modules I can run only the tests of the changed modules and of those that depend on them, and the whole set at night or before a release. That usually brings a factor of five to ten in a few weeks. Services would divide the CI, but bring contracts, several deployments and errors in the network, and the tests across services would be even slower."],
  ["c", "Affected modules", "Write `affected(depends, changed)`. `depends` maps a module to the set of modules that it uses. Return a sorted list of all modules whose tests must run: the changed ones and all that use them directly or indirectly. Circles must not lead to an endless loop. Changed modules that do not occur in `depends` count too.", `def affected(depends, changed):
    return sorted(changed)`, `d = {"sales": {"stock", "shared"}, "returns": {"sales"}, "stock": {"shared"}, "billing": {"shared"}, "shared": set(), "web": {"returns", "billing"}}
assert affected(d, {"stock"}) == ["returns", "sales", "stock", "web"]
assert affected(d, {"shared"}) == ["billing", "returns", "sales", "shared", "stock", "web"]
assert affected(d, {"web"}) == ["web"] and affected(d, set()) == [] and affected(d, {"new"}) == ["new"]
assert affected({"a": {"b"}, "b": {"a"}, "c": {"b"}, "d": set()}, {"a"}) == ["a", "b", "c"]
chain = {f"m{i}": {f"m{i - 1}"} for i in range(1, 5000)}
assert len(affected(chain, {"m0"})) == 5000
assert d["web"] == {"returns", "billing"}`, `from collections import defaultdict

def affected(depends, changed):
    used_by = defaultdict(set)
    for module, uses in depends.items():
        for other in uses:
            used_by[other].add(module)
    result, open_ = set(changed), list(changed)
    while open_:
        for module in used_by[open_.pop()] - result:
            result.add(module)
            open_.append(module)
    return sorted(result)`],
  ["c", "An event bus", "Write the class `Bus`. `on(event_type, now=False)` is a decorator that registers a function and returns it unchanged. `publish(event)` calls the listeners with `now=True` immediately, in order of registration (exceptions pass through, and then **nothing** goes into the outbox); after that the others are put into the outbox. Listeners also get events of **subclasses** of their type. `work(attempts=3)` calls each entry of the outbox once; those that fail stay for the next `work`, and after `attempts` failures they go to the list `dead` as `(function name, event)`. Return the number of successful calls.", `class Bus:
    def __init__(self):
        self.dead = []
    def on(self, event_type, now=False):
        return lambda f: f
    def publish(self, event): pass
    def work(self, attempts=3): return 0`, `class Event: pass
class Placed(Event):
    def __init__(self, id): self.id = id
bus, log = Bus(), []
@bus.on(Placed, now=True)
def reserve(e):
    if e.id < 0: raise ValueError
    log.append(("reserve", e.id))
@bus.on(Placed)
def mail(e): log.append(("mail", e.id))
@bus.on(Event)
def audit(e): log.append(("audit", getattr(e, "id", None)))
@bus.on(Placed)
def broken(e): raise ConnectionError
assert callable(mail) and mail.__name__ == "mail"
p = Placed(1)
bus.publish(p)
assert log == [("reserve", 1)], "the others only in work()"
assert bus.work() == 2 and sorted(log[1:]) == [("audit", 1), ("mail", 1)] and bus.dead == []
assert bus.work() == 0 and bus.dead == [] and bus.work() == 0 and bus.dead == [("broken", p)] and bus.work() == 0 and len(bus.dead) == 1
log.clear()
try: bus.publish(Placed(-1))
except ValueError: pass
else: raise SystemExit("the error must pass through")
assert bus.work() == 0 and log == []
bus.publish(Event()); assert bus.work() == 1 and log == [("audit", None)]`, `class Bus:
    def __init__(self):
        self.listeners, self.outbox, self.dead = [], [], []

    def on(self, event_type, now=False):
        def register(function):
            self.listeners.append((event_type, now, function))
            return function
        return register

    def publish(self, event):
        matching = [(now, f) for event_type, now, f in self.listeners if isinstance(event, event_type)]
        for now, function in matching:
            if now:
                function(event)
        self.outbox += [[function, event, 0] for now, function in matching if not now]

    def work(self, attempts=3):
        entries, self.outbox, done = self.outbox, [], 0
        for entry in entries:
            function, event, _ = entry
            try:
                function(event)
                done += 1
            except Exception:
                entry[2] += 1
                if entry[2] < attempts:
                    self.outbox.append(entry)
                else:
                    self.dead.append((function.__name__, event))
        return done`],
  ["c", "Find the circles", "Write `circles(depends)`. `depends` maps a module to the set of modules it uses. Return all groups of modules that depend on each other in a circle (directly or indirectly), each as a sorted list, the groups sorted. A module that uses itself does not count. Modules without a circle do not appear.", `def circles(depends):
    return []`, `assert circles({"a": {"b"}, "b": {"a"}, "c": {"a"}}) == [["a", "b"]]
assert circles({"a": {"b"}, "b": {"c"}, "c": {"a"}, "d": {"e"}, "e": {"d", "a"}}) == [["a", "b", "c"], ["d", "e"]]
assert circles({"a": {"b", "c"}, "b": {"d"}, "c": {"d"}, "d": set()}) == []
assert circles({"a": {"a"}}) == [] and circles({}) == [] and circles({"a": {"x"}}) == []
assert circles({"a": {"b", "c"}, "b": {"a"}, "c": {"a"}}) == [["a", "b", "c"]]
big = {f"m{i:03}": {f"m{(i + 1) % 300:03}"} for i in range(300)}
assert len(circles(big)[0]) == 300`, `def circles(depends):
    def reachable(start):
        seen, open_ = set(), [start]
        while open_:
            for other in depends.get(open_.pop(), ()):
                if other not in seen:
                    seen.add(other)
                    open_.append(other)
        return seen

    reach = {m: reachable(m) for m in depends}
    groups = {tuple(sorted(o for o in reach[m] if m in reach.get(o, ()))) for m in depends}
    return sorted(list(g) for g in groups if len(g) > 1)`],
],
/* == end modular-monolith == */
/* == resilience-python == */
'resilience-python': [
  ["m", "Why is a slow service often worse than one that is down?", ["It keeps threads and connections occupied while you wait","It costs more electricity","It sends wrong data","It cannot be restarted"], 0, "An error comes at once. Waiting uses up everything you have."],
  ["m", "Which time limit does `requests.get(url)` have by default?", ["5 seconds","None","30 seconds","60 seconds"], 1, "httpx has five seconds. Always set it yourself."],
  ["m", "What does a read timeout limit?", ["The whole request","The size of the answer","The pause between two pieces of received data","The number of redirects"], 2, "For the total duration you need a limit around it."],
  ["m", "What is the advantage of a deadline over a duration?", ["It is easier to print","It needs no clock","It is valid for ever","It is a fixed point in time, so each further step gets only the rest"], 3, "A duration would begin again with each step."],
  ["m", "Which answer should you repeat?", ["503 Service Unavailable","404 Not Found","422 Unprocessable Content","401 Unauthorized"], 0, "It can pass. The others will be the same at the next attempt."],
  ["m", "A `POST /charges` ended with a timeout. When may you repeat it?", ["Always","If it carries an idempotency key","Only after an hour","If the amount is small"], 1, "You do not know whether the money was collected."],
  ["m", "What is exponential backoff?", ["Fewer and fewer attempts per day","Doubling the time limit","Pauses between the attempts that double","Reducing the data"], 2, "0.2, 0.4, 0.8 seconds, with an upper limit."],
  ["m", "What is jitter for?", ["It measures the network","It shortens the time limit","It makes attempts faster","It spreads the repetitions over time so that not all return together"], 3, "`random.uniform(0, pause)`."],
  ["m", "Three services in a row each make up to three attempts. How many requests can the last one get out of one?", ["27","9","3","6"], 0, "They multiply. So repeat in only one layer."],
  ["m", "What does a retry budget limit?", ["The money for a provider","The share of repetitions in all the requests","The length of the pauses","The number of services"], 1, "For example 10 percent. In a storm it is used up at once, and errors are passed on."],
  ["m", "What does an open circuit breaker do with a call?", ["It lets it wait","It sends it to another server","It lets it fail at once, without touching the network","It repeats it three times"], 2, "So nobody waits, and the other side can recover."],
  ["m", "What happens in the state “half open”?", ["Half of the calls go through","The breaker is broken","All calls are repeated","A single call is let through as a test"], 3, "If it works, it closes, otherwise it stays open for another pause."],
  ["m", "Which result should a circuit breaker not count as a failure?", ["404 Not Found","Timeout","Connection refused","500 Internal Server Error"], 0, "The service works. It simply does not know this thing."],
  ["m", "What is a bulkhead in a program?", ["A firewall","A limited share of threads, connections or places for each target","A backup of the database","A second time limit"], 1, "A leak fills only one chamber."],
  ["m", "The ten places for recommendations are taken. What is best for the eleventh call?", ["Wait without a limit","Open a further place","Give up quickly and use the fallback","Restart the server"], 2, "Otherwise the queue just moves somewhere else."],
  ["m", "Who should decide what is shown when the exchange rate service is down?", ["The library","The database","The first developer who notices","The business, together with the developers, beforehand"], 3, "It is a question of risk and not of technology."],
  ["m", "In which order are retry and breaker nested?", ["The breaker is inside the retry, and if it is open, the retry stops","The retry is inside the breaker, and the breaker counts only once","The order does not matter","They must not be combined"], 0, "So each attempt is counted, and an open breaker is not repeated."],
  ["m", "Your answer needs five services in a row, each with 99.9 %. What is the best measure?", ["More attempts","Fewer dependencies in the request: queue, copy of the data, leaving out","Longer time limits","A faster programming language"], 1, "The availabilities multiply. A dependency that does not exist cannot fail."],
  ["m", "The service mesh repeats three times, and your code does too. What is the consequence?", ["The error is found faster","The mesh switches your code off","Up to nine requests out of one","Three requests, since they know each other"], 2, "Decide which layer repeats."],
  ["m", "Why must a fallback be tested regularly?", ["Because the law demands it","Because it gets slower","Because it uses memory","Because otherwise nobody notices that it no longer works until it is needed"], 3, "Switch the service off on purpose."],
  ["o", `def pauses(base, cap, attempts):
    return [min(cap, base * 2 ** a) for a in range(attempts)]
print(pauses(1, 10, 6))`, ["[1, 2, 4, 8, 10, 10]","[1, 2, 4, 8, 16, 32]","[2, 4, 8, 10, 10, 10]","[1, 1, 2, 3, 5, 8]"], 0, "Doubling, with an upper limit."],
  ["o", `timeout, attempts, base = 2, 3, 1
worst = attempts * timeout + sum(base * 2 ** a for a in range(attempts - 1))
print(worst)`, ["6","9","13","7"], 1, "Three times two seconds plus pauses of one and two. After the last attempt nobody waits."],
  ["o", `deadline, now, log = 3.0, 0.0, []
for name, limit, takes in (("a", 2, 1.8), ("b", 2, 0.9), ("c", 2, 1.0)):
    allowed = min(limit, deadline - now)
    log.append((name, round(allowed, 1), takes <= allowed))
    now += min(takes, allowed)
print(log)`, ["[('a', 2, True), ('b', 2, True), ('c', 2, True)]","[('a', 2, True), ('b', 1.2, True), ('c', 1.2, True)]","[('a', 2, True), ('b', 1.2, True), ('c', 0.3, False)]","[('a', 2, True), ('b', 1.2, False), ('c', 0.3, False)]"], 2, "For the third only 0.3 seconds are left. It should not even be begun."],
  ["o", `calls = 0
def layer(depth):
    global calls
    if depth == 0:
        calls += 1
        raise ConnectionError
    for _ in range(3):
        try: return layer(depth - 1)
        except ConnectionError: pass
    raise ConnectionError

try: layer(3)
except ConnectionError: print(calls)`, ["3","9","12","27"], 3, "3 × 3 × 3. Each layer triples it."],
  ["o", `class Breaker:
    def __init__(self): self.failures = 0
    def call(self, ok):
        if self.failures >= 3: return "open"
        if ok: self.failures = 0; return "ok"
        self.failures += 1; return "error"

b = Breaker()
print([b.call(ok) for ok in (False, False, True, False, False, False, True)])`, ["['error', 'error', 'ok', 'error', 'error', 'error', 'open']","['error', 'error', 'ok', 'error', 'open', 'open', 'open']","['error', 'error', 'ok', 'error', 'error', 'error', 'ok']","['error', 'error', 'open', 'open', 'open', 'open', 'open']"], 0, "A success resets the counter. After three failures in a row it is open, even if the call would now work."],
  ["o", `import asyncio
async def main():
    try:
        async with asyncio.timeout(0.01):
            await asyncio.sleep(10)
    except TimeoutError as e:
        return type(e).__name__, isinstance(e, OSError)
print(asyncio.run(main()))`, ["('CancelledError', False)","('TimeoutError', True)","('TimeoutError', False)","('Timeout', True)"], 1, "asyncio.timeout raises the built-in TimeoutError, which is a subclass of OSError. `except OSError` catches it as well."],
  ["o", `import asyncio
async def main():
    slots, busy, most, refused = asyncio.Semaphore(2), 0, 0, 0
    async def call():
        nonlocal busy, most, refused
        if slots.locked():
            refused += 1
            return
        async with slots:
            busy += 1; most = max(most, busy)
            await asyncio.sleep(0)
            busy -= 1
    await asyncio.gather(*(call() for _ in range(5)))
    return most, refused
print(asyncio.run(main()))`, ["(5, 0)","(2, 0)","(2, 3)","(3, 2)"], 2, "Two places, three are refused at once instead of waiting."],
  ["o", `def again(status, method, key=None):
    passes = status in (429, 502, 503, 504)
    return passes and (method in ("GET", "PUT", "DELETE") or key is not None)

print(again(503, "GET"), again(503, "POST"), again(404, "GET"), again(504, "POST", "k1"))`, ["True True False True","True False True True","True False False False","True False False True"], 3, "It must be able to pass and be allowed to happen twice."],
  ["o", `cache = {"USD": 1.08}
def rate(code, service):
    try:
        cache[code] = service(code)
        return cache[code], "fresh"
    except ConnectionError:
        return cache.get(code), "stale"

def down(code): raise ConnectionError
print(rate("USD", lambda c: 1.1), rate("USD", down), rate("CHF", down))`, ["(1.1, 'fresh') (1.1, 'stale') (None, 'stale')","(1.1, 'fresh') (1.08, 'stale') (None, 'stale')","(1.1, 'fresh') (1.1, 'fresh') (None, 'stale')","(1.1, 'fresh') (1.1, 'stale') (1.1, 'stale')"], 0, "The last known value. If there has never been one, you need another answer."],
  ["o", `hours = 30 * 24
for n in (1, 5):
    print(round((1 - 0.999 ** n) * hours, 1), end=" ")`, ["0.7 0.7 ","0.7 3.6 ","7.2 36.0 ","0.1 0.5 "], 1, "Hours of failure per month. Five dependencies in a row make 3.6 out of 0.7."],
  ["o", `import random
random.seed(1)
base = 8
same = [base for _ in range(1000)]
jitter = [random.uniform(0, base) for _ in range(1000)]
def most(pauses): return max(sum(int(p) == s for p in pauses) for s in range(9))
print(most(same), most(jitter) < 200)`, ["1000 False","125 True","1000 True","8 True"], 2, "Without jitter all thousand return in the same second, with it about 125 per second."],
  ["o", `errors = [503, 422, 200]
def call():
    return errors.pop(0)
def run():
    for attempt in range(1, 4):
        status = call()
        if status == 200: return attempt, "ok"
        if status < 500: return attempt, "final"
    return attempt, "gave up"
print(run(), errors)`, ["(3, 'ok') []","(1, 'final') [422, 200]","(3, 'gave up') []","(2, 'final') [200]"], 3, "503 is repeated, 422 ends it: the request itself is wrong."],
  ["t", "A foreign service that you call gets slow. Which measures do you take, and in which order?", "First a time limit, derived from measured times, plus a limit for the whole request, because waiting uses up threads and connections. Second a bulkhead, so that this service gets only a limited share of my resources. Third a retry, but only for errors that pass and calls that may run twice, with growing random pauses and a budget. Fourth a circuit breaker, which fails at once when nothing works. And I clarify with the business what we show instead. Before all this I ask whether the call has to be in the request at all, or could go into a queue or be replaced by a copy of the data."],
  ["t", "What is a retry storm, and how do you prevent it?", "A service is briefly overloaded, all its clients repeat, and the repetitions come on top of the normal load. So it stays overloaded, even if the original cause is long gone. With several layers that each repeat, the attempts multiply. I repeat only in one layer, with few attempts and exponentially growing pauses, to which a random part is added, so that the waves are smoothed. A budget allows at most, say, ten percent additional requests. A circuit breaker stops trying altogether. On the side of the service it helps to refuse requests early with 503 or 429 and Retry-After."],
  ["t", "Explain the states of a circuit breaker and when you use one.", "Closed is the normal state: calls go through, and failures are counted. If there are too many, it opens: all calls fail at once without the network. After a pause it is half open and lets one call through as a test; if it succeeds it closes, otherwise it stays open. It pays off with many calls to a target that sometimes fails for minutes: nobody waits for the time limit, and the target gets peace. One breaker per target, and only real failures count, no 404. It needs a fallback, or else it is merely a faster error."],
  ["t", "Which errors do you repeat, and which not? What about timeouts?", "I repeat what can pass: refused or broken connections, 502, 503, 504, and 429 after the time in Retry-After. I do not repeat what lies with the request, so 400, 401, 403, 404, 422, and not my own programming errors, which is why I never write except Exception around it. A timeout is a special case: the request may have been executed. So I repeat it only if the operation is idempotent, by its nature like GET and PUT, or through an idempotency key. If neither is the case, I have to ask the other side what has become of it."],
  ["t", "How do you choose time limits?", "From measurements and from the patience of the user. I look at the 99th or 99.9th percentile of the normal duration and set the limit somewhat above, not at 30 seconds out of a feeling of safety. Connecting gets a short limit, as it either works quickly or not at all. For the whole request there is a deadline that follows from what we promise the user, and each step gets only the rest. I calculate the worst case: attempts times limit plus pauses must fit into it. Then I watch how often the limit is hit, and adjust it."],
  ["t", "What is a bulkhead, and how do you implement it in Python?", "A limit on how much of my resources a single dependency can take, so that a leak fills only one chamber. In asyncio code I use a semaphore for each target; with threads an own ThreadPoolExecutor with few threads; for HTTP the connection limits of httpx; for the database separate pools for the website and for reports. It is important what happens when all places are taken: I wait only very briefly or refuse at once and use the fallback, since otherwise a queue would arise in front of it. The size follows from requests per second times normal duration, plus a reserve."],
  ["t", "How do you combine fallback, retry, breaker, bulkhead and time limits?", "From the outside to the inside: fallback, total limit, retry, breaker, bulkhead, limit per attempt, call. The breaker is within the retry so that it counts every attempt; when it is open the retry stops immediately. The limit per attempt must be inside, so that a hanging attempt can be followed by a second one; the total limit outside, so that the sum is bounded. I hide all of it in a client class for each foreign service, which raises my own exceptions such as PaymentDown. So the settings are in one place, and I can test the whole with a fake server."],
  ["t", "How do you test that your application survives the failure of a service?", "On three levels. Unit tests of the client class with a fake transport: 503, 503, 200 must succeed, 422 must not be repeated, a hanging answer must end within the total limit, and the breaker must open. For this the clock and the pauses are replaced, so that nothing really waits. In the test environment a proxy such as Toxiproxy that adds three seconds, cuts connections or limits bandwidth, while a load test is running. And in operation we switch off unimportant services on purpose at an agreed time, and see whether the fallback, the metrics and the alarms work."],
  ["t", "What good fallbacks are there? Give examples and their risks.", "Leaving out: no recommendations, page complete all the same. An old value: the exchange rate or product text from the cache, marked with its age; risk: a price that is too old. A simplified answer: bestsellers instead of personal suggestions. Later: accept the order and collect the money through a queue; risk: the card is refused afterwards. An honest error with a hint when to try again, if nothing may be guessed, for example for a bank balance. Which one fits is for the business to decide. And it has to be simpler than the original and be tested, or it fails together with it."],
  ["t", "Where should retries be implemented: in the client library, in the application or in a service mesh?", "In exactly one place for each call, since otherwise they multiply. The application knows the meaning: whether the operation is idempotent, how much time is left, and what the substitute is. So I put it in the client class there, for example with stamina. A mesh is good for things that are the same everywhere, such as repeating refused connections during a deployment, and for languages without good libraries. But it does not see whether a POST may run twice. I also check what the SDK of the provider does itself, because many repeat by default, and switch one of the two off."],
  ["c", "Retry with total time", "Write `retry(call, sleep, clock, *, attempts=3, base=0.1, cap=2.0, total=5.0, jitter=lambda x: x)`. Repeat only for `Temporary`. The pause after attempt n (from 0) is `jitter(min(cap, base * 2 ** n))`; if the exception has an attribute `retry_after` that is not None, the pause is at least that. If the pause would bring you to or beyond the time `start + total`, or there are no attempts left, raise the last exception **without** waiting. Return the result.", `class Temporary(Exception):
    retry_after = None

def retry(call, sleep, clock, *, attempts=3, base=0.1, cap=2.0, total=5.0, jitter=lambda x: x):
    return call()`, `class T:
    def __init__(self, *results, takes=0): self.now, self.results, self.slept, self.takes = 100.0, list(results), [], takes
    def call(self):
        self.now += self.takes
        r = self.results.pop(0)
        if isinstance(r, Exception): raise r
        return r
    def sleep(self, s): self.slept.append(round(s, 3)); self.now += s
    def run(self, **o): return retry(self.call, self.sleep, lambda: self.now, **o)
def temp(after=None):
    e = Temporary(); e.retry_after = after; return e
t = T(temp(), temp(), "ok"); assert t.run() == "ok" and t.slept == [0.1, 0.2]
t = T(temp(), temp(), last := temp(), "ok")
try: t.run()
except Temporary as e: assert e is last and t.slept == [0.1, 0.2] and t.results == ["ok"]
else: raise SystemExit("only three attempts")
t = T(*[temp() for _ in range(6)], 7); assert t.run(attempts=9, base=1, cap=3, total=99) == 7 and t.slept == [1, 2, 3, 3, 3, 3]
t = T(temp(1.5), 1); assert t.run() == 1 and t.slept == [1.5]
t = T(temp(5), 1)
try: t.run()
except Temporary: assert t.slept == []
else: raise SystemExit("5 seconds do not fit any more")
t = T(temp(), temp(), 1, takes=2.45)
try: t.run()
except Temporary: assert t.slept == [0.1]
else: raise SystemExit("total time")
t = T(ValueError(), 1)
try: t.run()
except ValueError: assert t.slept == []
t = T(temp(), 1); t.run(jitter=lambda x: x / 2); assert t.slept == [0.05]`, `class Temporary(Exception):
    retry_after = None

def retry(call, sleep, clock, *, attempts=3, base=0.1, cap=2.0, total=5.0, jitter=lambda x: x):
    deadline = clock() + total
    for attempt in range(attempts):
        try:
            return call()
        except Temporary as error:
            pause = max(jitter(min(cap, base * 2 ** attempt)), error.retry_after or 0)
            if attempt + 1 == attempts or clock() + pause >= deadline:
                raise
            sleep(pause)`],
  ["c", "A circuit breaker", "Write the class `Breaker(clock, fail_max=3, pause=30, counts=(ConnectionError, TimeoutError))`. `call(function, *args)` returns the result or passes the exception through. Only exceptions of the types in `counts` are failures; every other result, including other exceptions, resets the counter. After `fail_max` failures in a row it opens: `call` raises `Open` without calling the function. When `pause` seconds have passed since opening, **one** call is let through: success (or an uncounted exception) closes it, a failure opens it again from now on. `state` is \"closed\", \"open\" or \"half open\".", `class Open(Exception): pass

class Breaker:
    def __init__(self, clock, fail_max=3, pause=30, counts=(ConnectionError, TimeoutError)):
        self.state = "closed"
    def call(self, function, *args):
        return function(*args)`, `now, calls = [0], []
b = Breaker(lambda: now[0], fail_max=2, pause=10)
def ok(x=1): calls.append("ok"); return x
def bad(): calls.append("bad"); raise ConnectionError
def other(): calls.append("other"); raise KeyError
def do(f, *a):
    try: return b.call(f, *a)
    except Exception as e: return type(e).__name__
assert do(ok, 5) == 5 and do(bad) == "ConnectionError" and do(ok) == 1 and do(bad) == "ConnectionError" and b.state == "closed"
assert do(other) == "KeyError" and do(bad) == "ConnectionError" and b.state == "closed", "a KeyError resets the counter"
assert do(bad) == "ConnectionError" and b.state == "open"
calls.clear(); now[0] = 9.9
assert do(ok) == "Open" and calls == []
now[0] = 10; assert b.state == "half open"
assert do(bad) == "ConnectionError" and b.state == "open" and calls == ["bad"], "one failure is enough when half open"
now[0] = 19; assert do(ok) == "Open"
now[0] = 20; assert do(other) == "KeyError" and b.state == "closed"
assert do(bad) == "ConnectionError" and b.state == "closed", "the counter begins at zero"
c = Breaker(lambda: now[0], fail_max=1)
def nested():
    try: c.call(ok)
    except Open: return "second call was refused"
    return "second call went through"
try: c.call(bad)
except ConnectionError: pass
now[0] += 30
assert c.call(nested) == "second call was refused", "only ONE call as a test"`, `class Open(Exception): pass

class Breaker:
    def __init__(self, clock, fail_max=3, pause=30, counts=(ConnectionError, TimeoutError)):
        self.clock, self.fail_max, self.pause, self.counts = clock, fail_max, pause, counts
        self.failures, self.opened, self.testing = 0, None, False

    @property
    def state(self):
        if self.opened is None:
            return "closed"
        return "half open" if self.clock() - self.opened >= self.pause else "open"

    def call(self, function, *args):
        state = self.state
        if state == "open" or self.testing:
            raise Open
        self.testing = state == "half open"
        try:
            result = function(*args)
        except self.counts:
            self.failures += 1
            if state == "half open" or self.failures >= self.fail_max:
                self.opened = self.clock()
            raise
        except BaseException:
            self._close()
            raise
        else:
            self._close()
            return result
        finally:
            self.testing = False

    def _close(self):
        self.failures, self.opened = 0, None`],
  ["c", "All together, with a substitute", "Write the async function `page(sources, total, slots)`. `sources` maps a name to `(function, fallback)`; `function` is async without arguments. Load all at the same time, but at most `slots` at once. `total` seconds apply to everything together: what is not ready by then is cancelled. For each source that fails or is not ready, `fallback` is used. Return `(results, missing)`: a dict in the order of `sources`, and a sorted list of the names with a fallback.", `import asyncio

async def page(sources, total, slots):
    results = {}
    for name, (function, fallback) in sources.items():
        results[name] = await function()
    return results, []`, `import asyncio, time
async def main():
    busy = most = 0
    cancelled = []
    def source(value, seconds=0, error=None):
        async def f():
            nonlocal busy, most
            busy += 1; most = max(most, busy)
            try:
                await asyncio.sleep(seconds)
                if error: raise error
                return value
            except asyncio.CancelledError:
                cancelled.append(value); raise
            finally: busy -= 1
        return f
    r = await page({"a": (source(1), 0), "b": (source(2, error=ValueError()), "B"), "c": (source(3), 0)}, 5, 9)
    assert r == ({"a": 1, "b": "B", "c": 3}, ["b"]) and list(r[0]) == ["a", "b", "c"] and most == 3
    start = time.perf_counter()
    r = await page({"z": (source("z", 30), None), "a": (source("a", 0), 0), "h": (source("h", 30), [])}, 0.3, 9)
    assert r == ({"z": None, "a": "a", "h": []}, ["h", "z"]) and time.perf_counter() - start < 5
    assert sorted(cancelled) == ["h", "z"] and busy == 0, "hanging calls must be cancelled"
    most = 0
    r = await page({i: (source(i, 0.001), None) for i in range(8)}, 5, 2)
    assert r == ({i: i for i in range(8)}, []) and most == 2
    r = await page({"a": (source("a", 30), "A"), "b": (source("b"), "B")}, 0.2, 1)
    assert r[0]["a"] == "A" and r[1] == ["a", "b"], "b never got a place"
    assert await page({}, 1, 1) == ({}, [])
asyncio.run(main())`, `import asyncio

async def page(sources, total, slots):
    places = asyncio.Semaphore(slots)
    done = {}

    async def load(name, function):
        async with places:
            try:
                done[name] = await function()
            except Exception:
                pass                                    # the fallback is used

    try:
        async with asyncio.timeout(total):
            await asyncio.gather(*(load(name, function) for name, (function, _) in sources.items()))
    except TimeoutError:
        pass                                            # gather has cancelled the rest
    results = {name: done.get(name, fallback) for name, (_, fallback) in sources.items()}
    return results, sorted(name for name in sources if name not in done)`],
],
/* == end resilience-python == */
};
