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
/* == sagas-outbox-python == */
'sagas-outbox-python': [
  ["m", "What is the dual write problem?", ["Two systems have to be written, and a crash in between leaves them different","Two users write the same row","A table has two primary keys","A file is opened twice"], 0, "`commit()` and `publish()` can never be atomic."],
  ["m", "Does `try/except` around `publish` solve the dual write problem?", ["Yes, if it catches Exception","No, a killed process executes no except","Yes, with a second attempt","Only in asyncio"], 1, "And even if it runs, the broker may be down for longer."],
  ["m", "Where is the outbox table?", ["In the broker","In a database of its own","In the same database as the data that are changed","At the receiver"], 2, "Only then can one transaction cover both."],
  ["m", "Which delivery does an outbox with a relay guarantee?", ["At most once","Exactly once","None","At least once"], 3, "The relay can die between sending and marking."],
  ["m", "When may the relay mark a row as sent?", ["After the broker has confirmed the message","Before sending","When reading it","After an hour"], 0, "Otherwise a message could be lost after all."],
  ["m", "What does Debezium do with an outbox table?", ["It deletes it","It reads new rows from the log of the database and sends them to Kafka","It replaces the database","It checks the JSON"], 1, "Change data capture: no polling and the right order of commits."],
  ["m", "Why is “read all rows with id > last id” dangerous?", ["Ids can be negative","It is too slow","A smaller id can be committed later than a larger one","The broker does not know ids"], 2, "The sequence gives out the number at INSERT, but a row is visible only after COMMIT."],
  ["m", "What does `FOR UPDATE SKIP LOCKED` do?", ["It deletes locked rows","It locks the whole table","It waits for all locks","It takes only rows that no other transaction is holding"], 3, "So several workers share a table without getting in each other’s way."],
  ["m", "Two relays run in parallel. What can be lost?", ["The order of events","Events","The database","Nothing at all"], 0, "With one active relay, or division by key, it is kept."],
  ["m", "What is stored in an inbox table?", ["All mails","The ids of the events already processed","Failed requests","The passwords of the senders"], 1, "In the same transaction as the work."],
  ["m", "Which operation is idempotent by nature?", ["`points = points + 10`","`INSERT INTO invoices …` without a unique column","`UPDATE orders SET status = 'paid' WHERE id = 17`","Sending a mail"], 2, "Executed twice it gives the same result."],
  ["m", "Who creates the idempotency key for `POST /orders`?", ["The database","The server with the answer","The load balancer","The client, before the first attempt"], 3, "Only then can it send the same one again if it has received no answer."],
  ["m", "A known idempotency key comes with a different body. What do you answer?", ["422, because the client has made a mistake","201 with a new order","200 with the old answer","500"], 0, "The key belongs to exactly one request."],
  ["m", "What is a compensation?", ["A database rollback","A new business operation that offsets the effect of an earlier one","Damages paid to the customer","A second attempt"], 1, "The refund appears on the statement as an entry of its own."],
  ["m", "What does “pivot” mean in a saga?", ["The first step","The slowest step","The step after which there is no going back","The coordinator"], 2, "Before it you compensate, after it you repeat until it works."],
  ["m", "When is orchestration better than choreography?", ["With exactly one step","Never","When no broker is available","With many steps, or when money is involved, and one has to see the state"], 3, "In one place stands what the process is and where each order is at the moment."],
  ["m", "What does a saga lack compared with a database transaction?", ["Isolation: others see the intermediate states","Durability","A beginning","Speed only"], 0, "Therefore an honest state such as PENDING."],
  ["m", "A saga has been waiting for the payment’s answer for an hour. What is the first sensible thing to do?", ["Refund at once","Send the same command again with the same idempotency key","Delete the order","Mark it as paid"], 1, "You do not know whether it went through. With the key a repetition is harmless."],
  ["m", "What is reconciliation?", ["Resetting a database","An apology to the customer","A regular comparison of two systems that finds differences","Merging two tables"], 2, "Only here, only there, different amounts."],
  ["m", "Order and stock are in the same database. What do you need for consistency?", ["A saga","An outbox","Two-phase commit","An ordinary transaction"], 3, "All the effort of this lesson arises only across a border."],
  ["o", `orders, broker = [], []
def place(i, crash):
    orders.append(i)
    if crash: return
    broker.append(i)

place(17, False); place(18, True); place(19, False)
print([i for i in orders if i not in broker])`, ["[18]","[]","[17, 19]","[18, 19]"], 0, "Order 18 exists, but nobody hears of it."],
  ["o", `import sqlite3
db = sqlite3.connect(":memory:")
db.executescript("CREATE TABLE orders (id INT); CREATE TABLE outbox (id INT);")
try:
    with db:
        db.execute("INSERT INTO orders VALUES (17)")
        db.execute("INSERT INTO outbox VALUES (17)")
        raise RuntimeError
except RuntimeError:
    pass
print(db.execute("SELECT (SELECT count(*) FROM orders), (SELECT count(*) FROM outbox)").fetchone())`, ["(1, 1)","(0, 0)","(1, 0)","(0, 1)"], 1, "One transaction: both or neither."],
  ["o", `import sqlite3
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE inbox (id TEXT PRIMARY KEY)")
print([db.execute("INSERT INTO inbox VALUES (?) ON CONFLICT DO NOTHING", (i,)).rowcount for i in "aba"])`, ["[1, 1, 1]","[1, 0, 1]","[1, 1, 0]","[0, 0, 1]"], 2, "rowcount 0 means: seen before, so do not repeat the work."],
  ["o", `committed = [101]                       # transaction 100 is still running
last, sent = 0, []
def poll():
    global last
    for i in sorted(i for i in committed if i > last):
        sent.append(i); last = i
poll()
committed.append(100)
committed.append(102)
poll()
print(sent)`, ["[101, 100, 102]","[100, 101, 102]","[101]","[101, 102]"], 3, "100 was committed later and is never sent."],
  ["o", `seen, points = set(), 0
def handle(event_id, n):
    global points
    if event_id in seen: return
    seen.add(event_id); points += n
for e in (("a", 10), ("b", 10), ("a", 10)): handle(*e)
print(points)`, ["20","30","10","0"], 0, "The repetition of a has no effect."],
  ["o", `store = {}
def post(key, body):
    if key in store:
        old_body, answer = store[key]
        return answer if old_body == body else 422
    store[key] = body, f"order {len(store) + 1}"
    return store[key][1]

print(post("k1", "cup"), post("k1", "cup"), post("k1", "pen"), post("k2", "cup"))`, ["order 1 order 2 422 order 3","order 1 order 1 422 order 2","order 1 order 1 order 1 order 2","order 1 422 422 order 2"], 1, "Same key and body: the same answer. Different body: an error of the client."],
  ["o", `def saga(steps, fails):
    log, undo = [], []
    for step, back in steps:
        if step == fails:
            return log + undo[::-1]
        log.append(step); undo.append(back)
    return log

print(saga([("reserve", "release"), ("coupon", "return coupon"), ("charge", "refund")], "charge"))`, ["['reserve', 'coupon', 'refund', 'return coupon', 'release']","['reserve', 'coupon', 'release', 'return coupon']","['reserve', 'coupon', 'return coupon', 'release']","['reserve', 'coupon']"], 2, "Backwards. Here refused was a clear answer, so the charge itself needs no compensation."],
  ["o", `ours = {17: 5990, 18: 1200, 19: 300}
theirs = {17: 5990, 18: 1250, 20: 800}
print(sorted(ours.keys() - theirs), sorted(theirs.keys() - ours), [i for i in ours.keys() & theirs.keys() if ours[i] != theirs[i]])`, ["[19] [20] []","[18, 19] [18, 20] []","[20] [19] [18]","[19] [20] [18]"], 3, "Only here, only there, different: the three results of each comparison."],
  ["o", `status = {17: "PENDING", 18: "CONFIRMED"}
def cancel(i):
    if status[i] == "PENDING": return 409
    status[i] = "CANCELLED"
    return 200
print(cancel(17), cancel(18), status[17])`, ["409 200 PENDING","200 200 CANCELLED","409 200 CANCELLED","409 409 PENDING"], 0, "PENDING works as a semantic lock while the saga is running."],
  ["o", `stock, reserved = 5, {}
def reserve(order, n, now):
    free = stock - sum(c for c, until in reserved.values() if until > now)
    if free < n: return False
    reserved[order] = (n, now + 15)
    return True
print(reserve(1, 4, 0), reserve(2, 3, 10), reserve(3, 3, 20))`, ["True False False","True False True","True True False","True True True"], 1, "At minute 20 the reservation has expired and frees itself, even if the saga has died."],
  ["o", `events = ["placed", "paid", "cancelled"]
state = "new"
order = {"new": 0, "placed": 1, "paid": 2, "cancelled": 3}
for e in ("placed", "cancelled", "paid"):       # arrived in the wrong order
    if order[e] > order[state]: state = e
print(state)`, ["paid","new","cancelled","placed"], 2, "With a rank or a version number a late event can do no harm."],
  ["o", `sagas = [(17, "waiting: charge", 3), (18, "confirmed", 1), (19, "waiting: ship", 58)]
now = 60
print([i for i, state, since in sagas if state.startswith("waiting") and now - since >= 5])`, ["[17, 19]","[17, 18]","[19]","[17]"], 3, "Only 17 has been silent for too long. The finished one does not count."],
  ["t", "Explain the transactional outbox pattern from beginning to end.", "The problem is that the change in the database and the message to the broker cannot be made atomic. So I write the event as a row into an outbox table, in the same transaction as the change. Either both are committed or neither. A relay reads the open rows in order, publishes them, waits for the confirmation of the broker, and marks them as sent. If it dies in between, it sends some again; so delivery is at least once, and each event has an id by which receivers notice doubles. Instead of a relay of my own, Debezium can read the log of the database."],
  ["t", "How do you make a receiver of events idempotent?", "The best way is an operation that is idempotent by nature, such as setting a status instead of adding something, or a unique column such as the order number on the invoice. If that is not possible, I use an inbox table with the event id as primary key. In one transaction I insert the id with ON CONFLICT DO NOTHING and do the work only if the row was new. If the work fails, the id is rolled back as well, and the repetition can succeed. For effects outside the database, for example payments, I pass the id on as an idempotency key."],
  ["t", "How do you implement an idempotency key for `POST /orders`?", "The client creates a random key before the first attempt and sends it with every repetition. The server has a table with customer, key, a hash of the body, status and answer. At the beginning it inserts the key; if this conflicts, somebody was there before. If the answer is finished and the hash is the same, it returns the stored answer. If the hash is different, 422. If the first one is still running, 409. Order and answer are stored in one transaction. After a server error the key is released again. Old keys are deleted after, for example, 24 hours."],
  ["t", "Choreography or orchestration? Explain with an order.", "With choreography each service reacts to events: the warehouse hears OrderPlaced, reserves, and announces StockReserved, whereupon the payment charges. Nobody knows the whole, which is pleasant with two or three steps and loose coupling. With more steps the process becomes invisible, and errors are hard to follow. With orchestration one service holds the state of the process and sends commands. It can be read in one place, time limits and compensations are there, and I can show the state of each order. With money or more than three steps I choose this, taking care that no rules of the other services wander into it."],
  ["t", "What does the pivot in a saga mean, and how does it influence the order of the steps?", "The pivot is the step at which it is decided that the process will be completed, often the payment. In front of it I put all steps that can be compensated, for example reserving goods and a coupon. If one of them or the pivot fails, I go back. Behind it come only steps that will succeed sooner or later by repetition, such as creating the parcel or sending the invoice. If they fail, I do not go back but try again. This order avoids having to undo things that cannot be undone, such as a mail that has been read."],
  ["t", "Why does a saga have no isolation, and how do you live with it?", "Each step is committed on its own, so others see the state in between: reserved goods, an order that will perhaps be cancelled. I make this state explicit: PENDING, which the customer sees as “is being checked” and which prevents other changes, like a semantic lock. Reservations have an expiry time, so that they free themselves if something gets stuck. Before the decisive step I read values again and compare versions. And I write changes so that their order does not matter, thus differences instead of absolute values. I discuss with the business which intermediate states are bearable."],
  ["t", "Why should a relay not simply remember the highest id that it has sent?", "Because ids are assigned when inserting, but rows become visible when committing. A transaction with id 100 can take longer than one with 101. The relay sees 101, remembers it, and will skip 100 for ever when it appears a moment later. It is a rare error that nobody finds in tests. So I mark each single row as sent and search for unmarked ones, with a partial index for speed. If I need a position, I must wait until all older transactions are finished, or read the log of the database, in which the order of the commits is stored."],
  ["t", "A step of a saga gives no answer. What do you do?", "Every waiting state has a time, and a job looks for those that have been waiting for too long. I do not compensate immediately, since the step may have succeeded, and only the answer got lost. First I send the same command again with the same idempotency key, a few times with growing pauses. Then I ask the other service for the state of this operation. If that brings nothing either, the saga goes into a list for people, with an alarm and a possibility of continuing or cancelling it. In addition I measure the age of the oldest open saga, as silence is otherwise noticed only by the customer."],
  ["t", "What is reconciliation, and why do you need it although you have outbox and inbox?", "It is a regular comparison of two systems that are supposed to agree, for example payments at the provider and paid orders with us. I look for entries that exist only on one side, and for different amounts. Outbox and inbox prevent the known errors, but not a bug in the code, a manual change in the database, a lost webhook or a wrong mapping. The comparison finds the unknown ones. Its result is at first a list for a person; cases that occur often I automate. This requires that for each field it is clear which system is right."],
  ["t", "When do you need neither outbox nor saga?", "When everything takes place in one database: then an ordinary transaction gives atomicity and isolation for free. That is a strong reason to keep closely connected parts in one program. I also need no outbox if the loss of a message does no harm, such as a statistics event or the invalidation of a cache that expires anyway. And if the second system can be derived completely from the first at any time, a periodic comparison may be enough. I introduce these patterns where money, goods or promises to customers cross a border between systems."],
  ["c", "An outbox without gaps", "Complete `Outbox(db)` with sqlite3. `add(type, body)` inserts into the outbox (id is assigned automatically) **without** committing; the caller decides. `relay(send, limit=100)` reads open rows in order of id and calls `send(id, type, body)` (body as a dict) for each. After each success the row is marked as sent and committed. If `send` raises an exception, stop (the order must be kept) and return; it is not passed on. Return the number sent. `open()` returns the number of open rows, `clean(keep)` deletes sent rows except for the `keep` newest ones.", `import json, sqlite3

class Outbox:
    def __init__(self, db):
        self.db = db
        db.execute("CREATE TABLE outbox (id INTEGER PRIMARY KEY AUTOINCREMENT, type TEXT, body TEXT, sent INT NOT NULL DEFAULT 0)")
        db.commit()
    def add(self, type, body): pass
    def relay(self, send, limit=100): return 0
    def open(self): return 0
    def clean(self, keep): pass`, `import sqlite3
db = sqlite3.connect(":memory:"); o = Outbox(db)
db.execute("CREATE TABLE orders (id INT)"); db.commit()
def place(i, fail=False):
    with db:
        db.execute("INSERT INTO orders VALUES (?)", (i,)); o.add("placed", {"id": i})
        if fail: raise KeyError
place(1)
try: place(2, fail=True)
except KeyError: pass
assert o.open() == 1 and db.execute("SELECT count(*) FROM orders").fetchone()[0] == 1, "add must not commit"
place(3); place(4); got = []
def send(i, t, b):
    if b["id"] == 3 and not got.count("tried"): got.append("tried"); raise ConnectionError
    got.append((t, b["id"]))
assert o.relay(send) == 1 and got == [("placed", 1), "tried"] and o.open() == 2, "stop at an error"
assert not db.in_transaction
assert o.relay(send, limit=1) == 1 and o.relay(send) == 1 and got[2:] == [("placed", 3), ("placed", 4)] and o.relay(send) == 0
place(5); o.clean(1)
assert db.execute("SELECT count(*) FROM outbox").fetchone()[0] == 2 and o.open() == 1
def dies(i, t, b): got.append(b["id"]); raise SystemExit
try: o.relay(dies)
except SystemExit: pass
assert o.open() == 1, "not marked, so it will be sent again"`, `import json, sqlite3

class Outbox:
    def __init__(self, db):
        self.db = db
        db.execute("CREATE TABLE outbox (id INTEGER PRIMARY KEY AUTOINCREMENT, type TEXT, body TEXT, sent INT NOT NULL DEFAULT 0)")
        db.commit()

    def add(self, type, body):
        self.db.execute("INSERT INTO outbox (type, body) VALUES (?, ?)", (type, json.dumps(body)))

    def relay(self, send, limit=100):
        rows = self.db.execute("SELECT id, type, body FROM outbox WHERE sent = 0 ORDER BY id LIMIT ?", (limit,)).fetchall()
        count = 0
        for id, type, body in rows:
            try:
                send(id, type, json.loads(body))
            except Exception:
                break
            with self.db:
                self.db.execute("UPDATE outbox SET sent = 1 WHERE id = ?", (id,))
            count += 1
        return count

    def open(self):
        return self.db.execute("SELECT count(*) FROM outbox WHERE sent = 0").fetchone()[0]

    def clean(self, keep):
        with self.db:
            self.db.execute("""DELETE FROM outbox WHERE sent = 1 AND id NOT IN
                               (SELECT id FROM outbox WHERE sent = 1 ORDER BY id DESC LIMIT ?)""", (keep,))`],
  ["c", "Idempotency keys", "Write the class `Idempotent(clock, keep=86400)`. `handle(customer, key, body, work)` returns `(status, answer)`. New key: call `work(body)`, which returns `(status, answer)`, and store the result. The same key of the same customer with the same body: stored result, without calling `work`. With a different body: `(422, \"key was used for another request\")`. If the first call is still running (`work` itself calls `handle` with the same key): `(409, \"still running\")`. Results with status 500 or above, and exceptions from `work` (these pass through), are not stored. After `keep` seconds a key counts as new. Without a key (None) `work` is always called.", `class Idempotent:
    def __init__(self, clock, keep=86400):
        pass
    def handle(self, customer, key, body, work):
        return work(body)`, `now, n = [0], [0]
def work(body):
    n[0] += 1
    return 201, f"order {n[0]}"
api = Idempotent(lambda: now[0], keep=100)
assert api.handle("ann", "k", {"a": 1}, work) == (201, "order 1") == api.handle("ann", "k", {"a": 1}, work) and n == [1]
assert api.handle("ann", "k", {"a": 2}, work) == (422, "key was used for another request") and n == [1]
assert api.handle("bob", "k", {"a": 2}, work) == (201, "order 2"), "keys belong to a customer"
assert api.handle("ann", None, {}, work)[1] == "order 3" and api.handle("ann", None, {}, work)[1] == "order 4"
inner = []
def nested(body):
    inner.append(api.handle("ann", "n", body, work)); return 201, "outer"
assert api.handle("ann", "n", {}, nested) == (201, "outer") and inner == [(409, "still running")]
answers = [(503, "busy"), (400, "no")]
flaky = lambda b: answers.pop(0)
assert api.handle("ann", "f", {}, flaky) == (503, "busy") and api.handle("ann", "f", {}, flaky) == (400, "no") == api.handle("ann", "f", {}, flaky)
def crash(b): raise OSError
try: api.handle("ann", "c", {}, crash)
except OSError: pass
else: raise SystemExit("the exception must pass through")
assert api.handle("ann", "c", {}, work)[0] == 201
now[0] = 99; assert api.handle("ann", "k", {"a": 1}, work)[1] == "order 1"
now[0] = 100; assert api.handle("ann", "k", {"a": 9}, work) == (201, "order 6")`, `class Idempotent:
    def __init__(self, clock, keep=86400):
        self.clock, self.keep, self.entries = clock, keep, {}

    def handle(self, customer, key, body, work):
        if key is None:
            return work(body)
        entry = self.entries.get((customer, key))
        if entry and self.clock() - entry["since"] < self.keep:
            if entry["body"] != body:
                return 422, "key was used for another request"
            return entry["result"] or (409, "still running")
        entry = self.entries[customer, key] = {"body": body, "result": None, "since": self.clock()}
        try:
            result = work(body)
            if result[0] < 500:
                entry["result"] = result
            return result
        finally:
            if entry["result"] is None:
                del self.entries[customer, key]`],
  ["c", "Reconcile", "Write `reconcile(orders, payments, today, grace=1)`. `orders` is a list of `(order_id, cents, status, day)`, `payments` a list of `(payment_id, order_id, cents)`; several payments per order are added up (refunds are negative). Expected: status \"paid\" → sum = cents; every other status → sum = 0. Return a dict with sorted lists of order numbers: `\"unpaid\"`: expected money, but sum 0; `\"wrong amount\"`: expected money, but another sum than 0 and than expected; `\"unexpected\"`: money although none is expected; `\"unknown\"`: payments for an order that does not exist with a sum other than 0. Orders from the last `grace` days (`today - day < grace`) are left out completely, also when they have payments.", `def reconcile(orders, payments, today, grace=1):
    return {"unpaid": [], "wrong amount": [], "unexpected": [], "unknown": []}`, `orders = [(1, 100, "paid", 1), (2, 200, "paid", 1), (3, 300, "paid", 1), (4, 400, "cancelled", 1), (5, 500, "cancelled", 2),
          (6, 600, "paid", 9), (7, 700, "paid", 10), (8, 800, "open", 1), (9, 900, "paid", 3)]
payments = [("a", 1, 100), ("b", 3, 100), ("c", 3, 150), ("d", 4, 400), ("e", 4, -400), ("f", 5, 500), ("g", 99, 70),
            ("h", 98, 5), ("i", 98, -5), ("j", 9, 450), ("k", 9, 450), ("l", 7, 1)]
assert reconcile(orders, payments, 10) == {"unpaid": [2, 6], "wrong amount": [3], "unexpected": [5], "unknown": [99]}
assert reconcile(orders, payments, 10, grace=2)["unpaid"] == [2] and reconcile(orders, payments, 10, grace=0)["wrong amount"] == [3, 7]
assert reconcile([], [], 1) == {"unpaid": [], "wrong amount": [], "unexpected": [], "unknown": []}
assert reconcile([(2, 5, "paid", 0), (1, 5, "paid", 0)], [], 5)["unpaid"] == [1, 2]`, `from collections import Counter

def reconcile(orders, payments, today, grace=1):
    result = {"unpaid": [], "wrong amount": [], "unexpected": [], "unknown": []}
    received = Counter()
    for _, order_id, cents in payments:
        received[order_id] += cents
    known = set()
    for order_id, cents, status, day in orders:
        known.add(order_id)
        if today - day < grace:
            continue
        got = received[order_id]
        if status == "paid" and got == 0:
            result["unpaid"].append(order_id)
        elif status == "paid" and got != cents:
            result["wrong amount"].append(order_id)
        elif status != "paid" and got != 0:
            result["unexpected"].append(order_id)
    result["unknown"] = [i for i, cents in received.items() if i not in known and cents]
    return {name: sorted(ids) for name, ids in result.items()}`],
],
/* == end sagas-outbox-python == */
/* == cqrs-event-sourcing == */
'cqrs-event-sourcing': [
  ["m", "What does CQRS separate?", ["The model for changing from the model for reading","Frontend and backend","Python and SQL","Events and messages"], 0, "Commands pass through the rules, queries go past them."],
  ["m", "Does CQRS need two databases?", ["Yes, always","No, the smallest form is two kinds of functions on one database","Only with PostgreSQL","Yes, and a broker too"], 1, "A second model is a question of the form, not of the server."],
  ["m", "What is a read model?", ["A Pydantic class for requests","A copy of the entire database","A table or similar in the form that one page needs","A read-only user"], 2, "Without joins, and rebuilt from the events at any time."],
  ["m", "What does a projection do?", ["It draws diagrams","It checks the rules","It encrypts events","It goes through events and updates a read model with them"], 3, "It remembers its position in the log."],
  ["m", "A customer orders and does not see the order in the overview. What is the likely reason?", ["The read model lags a little behind","The order was refused","The browser is too old","The event was deleted"], 0, "Eventual consistency. Use the answer of the command or wait for the version."],
  ["m", "What does event sourcing store?", ["The state after each request as a copy","The events from which the state is calculated","Only errors","The SQL statements"], 1, "Like the entries of an account. The balance is a sum."],
  ["m", "What may `apply(state, event)` not do?", ["Return a new state","Ignore unknown events","Refuse an event because of a rule","Be a pure function"], 2, "It has already happened. Rules are checked in decide."],
  ["m", "How do you correct a wrong event?", ["With UPDATE","With DELETE","By restoring a backup","With a further event that offsets it"], 3, "As in bookkeeping. The mistake remains visible."],
  ["m", "What protects against two simultaneous writers in an event store?", ["A unique key made of stream and version","The time stamp","A longer pause","Kafka"], 0, "Both want version 42, and only one gets it."],
  ["m", "What do you do after such a conflict?", ["Append with version 43 without looking","Load again, decide again, append again","Give up and return 500","Delete the other event"], 1, "The state has changed, so the decision can turn out differently."],
  ["m", "What is a snapshot?", ["A backup of the server","A picture of the page","A stored state at a certain version, so that fewer events have to be applied","The first event of a stream"], 2, "A cache. It can be deleted at any time."],
  ["m", "Which is often better than snapshots for long streams?", ["Fewer events per day","A faster processor","Deleting old events","Streams that end, for example one per month with a carried-over balance"], 3, "Closing the books, as in accounting."],
  ["m", "What is an upcaster?", ["A function that turns old event formats into the newest one when loading","A projection for customers","A larger server","A command with higher rights"], 0, "Only it knows the old forms. The rest of the code does not."],
  ["m", "Which is the best name for an event type in the store?", ["`shop.stock.events.Sold`","`sold`","`Event42`","`CustomerUpdated`"], 1, "Stable, short, from the business. A Python path would prevent any renaming."],
  ["m", "How do you make sure that personal data can be deleted?", ["Overwrite the events every night","Do nothing, events are exempt from it","Do not write them into events, or encrypt them with a key per customer","Delete the entire stream table"], 2, "When the key is deleted, the fields are unreadable: crypto shredding."],
  ["m", "Why must a projection not send mails?", ["Mails are too slow","It has no access to the network","The order would be lost","When it is rebuilt, all the old mails would go out again"], 3, "Reactions are kept apart and never replayed."],
  ["m", "Is Kafka suitable as an event store for aggregates?", ["Hardly: no check of an expected version, and no quick loading of a single stream","Yes, it is a log","Yes, with one topic per order","Only with compaction"], 0, "For carrying the events on to others it is very suitable."],
  ["m", "“Who changed the price, and when?” What is the most sensible solution?", ["Event sourcing for the whole shop","An audit table","A read model in Redis","Kafka with endless retention"], 1, "Half a day of work instead of a new kind of storage."],
  ["m", "For which part does event sourcing suit best?", ["The list of countries","The login page","Accounts and bookings that are audited","The product pictures"], 2, "There the history is the business itself."],
  ["m", "What is a real advantage of event sourcing over an ordinary table?", ["It needs less memory","It is easier for beginners","Queries need no preparation","New questions can be asked of the past as well"], 3, "A new projection runs over all events from the beginning."],
  ["o", `from functools import reduce
events = [("received", 50), ("sold", 3), ("sold", 2), ("returned", 1)]
def apply(count, event):
    kind, n = event
    return count - n if kind == "sold" else count + n
print(reduce(apply, events, 0), reduce(apply, events[:2], 0))`, ["46 47","56 53","46 50","44 47"], 0, "The second value is the state after two events: a look into the past."],
  ["o", `stream = ["e1", "e2"]
def append(expected, event):
    if len(stream) != expected: return "conflict"
    stream.append(event); return len(stream)
version = len(stream)
print(append(version, "ann"), append(version, "bob"), stream[-1])`, ["3 4 bob","3 conflict ann","conflict conflict e2","3 conflict bob"], 1, "Both had loaded version 2. Bob has to load and decide again."],
  ["o", `UPCAST = {1: lambda e: e | {"v": 2, "price": None}, 2: lambda e: e | {"v": 3, "currency": "EUR"}}
def upcast(e):
    while e["v"] in UPCAST: e = UPCAST[e["v"]](e)
    return e
print(upcast({"v": 1, "n": 3}))`, ["{'v': 2, 'n': 3, 'price': None}","{'v': 3, 'n': 3, 'currency': 'EUR'}","{'v': 3, 'n': 3, 'price': None, 'currency': 'EUR'}","{'v': 1, 'n': 3}"], 2, "From 1 to 2 and from 2 to 3. Everything else only knows version 3."],
  ["o", `log = [("placed", 1), ("placed", 2), ("sent", 1)]
table, position = {}, 0
def catch_up(limit):
    global position
    for kind, i in log[position:position + limit]:
        table[i] = kind; position += 1
catch_up(2)
before = dict(table)
catch_up(9)
print(before, table, position)`, ["{1: 'placed', 2: 'placed'} {1: 'placed', 2: 'placed'} 2","{1: 'sent', 2: 'placed'} {1: 'sent', 2: 'placed'} 3","{1: 'placed', 2: 'placed'} {1: 'sent', 2: 'placed'} 11","{1: 'placed', 2: 'placed'} {1: 'sent', 2: 'placed'} 3"], 3, "First behind, then up to date. The position goes only as far as events exist."],
  ["o", `events = list(range(1, 1001))
snapshot = (sum(events[:900]), 900)
applied = 0
state, version = snapshot
for e in events[version:]:
    state += e; applied += 1
print(state == sum(events), applied)`, ["True 100","True 1000","False 100","True 900"], 0, "The same result with a tenth of the work."],
  ["o", `mails = []
def projection(log):
    table = {}
    for i in log:
        table[i] = "sent"
        mails.append(i)
    return table
a = projection([1, 2]); b = projection([1, 2])
print(a == b, len(mails))`, ["True 2","True 4","False 4","True 0"], 1, "The table is the same after rebuilding. But the mails went out twice."],
  ["o", `def decide(balance, command, n):
    if command == "withdraw" and n > balance: raise ValueError("not enough")
    return [(command, n)]
def apply(balance, e): return balance + e[1] if e[0] == "deposit" else balance - e[1]

events = []
for c, n in (("deposit", 10), ("withdraw", 7), ("withdraw", 7)):
    balance = 0
    for e in events: balance = apply(balance, e)
    try: events += decide(balance, c, n)
    except ValueError: pass
print(len(events), balance)`, ["3 -4","2 10","2 3","3 3"], 2, "The third command was refused with a balance of 3, so no event arises."],
  ["o", `keys = {3: "k3", 4: "k4"}
events = [{"customer": 3, "name": "enc:k3:Ada"}, {"customer": 4, "name": "enc:k4:Bob"}]
def name(e):
    key = keys.get(e["customer"])
    return e["name"].removeprefix(f"enc:{key}:") if key else "[deleted]"
del keys[3]
print([name(e) for e in events], len(events))`, ["['Ada', 'Bob'] 2","['Bob'] 1","['[deleted]', '[deleted]'] 2","['[deleted]', 'Bob'] 2"], 3, "Crypto shredding: the event stays, but nobody can read the name any more."],
  ["o", `write = {"version": 7}
read = {"version": 5}
def query(after):
    waited = 0
    while read["version"] < after and waited < 5:
        read["version"] += 1; waited += 1      # the projection catches up
    return read["version"], waited
print(query(0), query(write["version"]), query(6))`, ["(5, 0) (7, 2) (7, 0)","(7, 2) (7, 0) (7, 0)","(5, 0) (5, 0) (6, 1)","(5, 0) (7, 2) (6, 0)"], 0, "Whoever has just written waits for their version. Everybody else reads at once."],
  ["o", `from collections import Counter
log = [("sold", "cup"), ("returned", "cup"), ("sold", "pen"), ("sold", "cup"), ("returned", "cup")]
c = Counter(log)
print({sku: c["returned", sku] / c["sold", sku] for sku in ("cup", "pen")})`, ["{'cup': 0.5, 'pen': 0.0}","{'cup': 1.0, 'pen': 0.0}","{'cup': 2.0, 'pen': 1.0}","{'cup': 1.0, 'pen': None}"], 1, "A new question answered afterwards from old events."],
  ["o", `may = [("carried over", 46), ("sold", 3)]
june = [("carried over", 43), ("received", 20)]
def balance(events): return sum(-n if k == "sold" else n for k, n in events)
print(balance(may), balance(june), june[0][1] == balance(may))`, ["49 63 False","46 43 True","43 63 True","43 20 False"], 2, "Each month begins with the balance of the one before. So streams stay short."],
  ["o", `rows = {"cup": 12}
history = []
def update(sku, count, who):
    history.append((sku, rows[sku], count, who))
    rows[sku] = count
update("cup", 9, "ann"); update("cup", 40, "bob")
print(rows["cup"], [who for _, old, new, who in history if new > old])`, ["40 ['ann', 'bob']","9 ['bob']","40 ['ann']","40 ['bob']"], 3, "An audit table: the state is stored as usual, and the history lies beside it."],
  ["t", "Explain CQRS and event sourcing. How are they connected?", "CQRS separates changing from reading: commands go through aggregates with rules, queries go directly to data in the form that a page needs. The smallest form is two kinds of functions on the same database; larger ones have their own read models. Event sourcing is a way of storing: not the state but the events are stored, and the state is calculated from them. They are independent. CQRS without event sourcing is common and sensible. Event sourcing nearly always needs CQRS, since one cannot ask a stream of events “all customers in Pune”, so projections have to build tables for that."],
  ["t", "What happens in an event-sourced system when a command is executed?", "The events of the stream are loaded, passed through the upcasters, and applied in order, so that the current state arises. The pure function decide gets state and command, checks the rules, and returns new events or refuses. These are appended with the next version numbers. If somebody has been faster, the unique key of stream and version is violated; then everything begins again with the new state. After the commit, projections pick up the events and update read models, and reactions trigger mails or further commands. The state itself is not stored, except perhaps as a snapshot."],
  ["t", "How do you handle the delay between command and read model?", "First I measure it, and clarify with the business where it disturbs. Other people’s data may usually be some hundred milliseconds old. For the user’s own change I use the answer of the command and insert it into the page, or I give the version back, and the query waits briefly until the projection has reached it. Single critical pages read directly from the write model, or their read model is updated in the same transaction. I also have an alarm on the delay in seconds, since a projection that stands still produces no errors but only old data."],
  ["t", "How do you change the format of events when there are already millions of them?", "I do not change the stored ones. New events get a higher format number, and when loading, upcasters turn old ones into the new form, step by step from version to version. All other code knows only the newest one. New fields for which old events have no value get an honest “unknown” and not an invented one. If the meaning changes, I introduce a new event type instead of bending the old one. Only if there is no other way do I copy the streams into new ones with a program. A test loads examples of every old format, so that this keeps working."],
  ["t", "How does the right to deletion fit with events that are never deleted?", "It has to be planned beforehand. My first choice: no personal data in events but only a customer number; name and address are in an ordinary table, and are deleted there. If an event needs them, I encrypt the fields with a key per customer, and deleting the key makes them unreadable. In both cases I also have to think of projections, snapshots, backups, logs and copies at other services. At the same time some records have to be kept by law. So I note for each type of event which data it contains and how long they are allowed or required to remain, and clarify this with somebody responsible for data protection."],
  ["t", "When would you use event sourcing, and when advise against it?", "I would use it for limited parts in which the history itself is what matters: accounts, stock movements, bookings, contracts that are audited, or where one wants to try out new evaluations on old data. I would advise against it for a whole system, for master data, content and everything that is just displayed and edited. The costs are old formats for ever, projections for each question, delay and training. If only a history of changes is wanted, an audit table does it; for states at certain times rows with validity periods; for informing others an outbox."],
  ["t", "What is the difference between a projection and a reaction (process manager), and why does it matter?", "A projection turns events into a table and has no other effect. So it may be thrown away and rebuilt from the first event, for example after a bug. A reaction does something: it sends a mail, triggers a payment, starts another command. It must happen once for each event and never again when rebuilding. If one mixes them, a harmless correction of a table sends a hundred thousand old mails. So I keep them in separate components with their own positions; the reactions remember handled events, use idempotency keys, and begin with new events only."],
  ["t", "How do you rebuild a read model without the application standing still?", "I build a new version beside the old one, `overview_v2`, with its own position from zero. The old one goes on being updated and read. The new projection goes through the history in large batches, which may take minutes or hours, and finally catches up with the present. Then I compare a sample of both, and switch reading over with a setting. The old one stays for a few days as a way back and is then deleted. Conditions for this are that the projection has no effects outside and that events of old formats can still be read, so upcasters are in place."],
  ["t", "Your colleague wants to use Kafka as an event store for orders. What do you say?", "Kafka is a log, so the idea is natural, but two things are missing for aggregates. I cannot say “append only if the stream is still at version 41”, so two simultaneous commands could both succeed although their rules contradict each other. And I cannot quickly load the twenty events of order 17, since they lie in a partition among those of all other orders. So I would store the events in PostgreSQL with stream and version as a key, or in a specialised event store, and carry them on to Kafka through an outbox or change data capture, for the other services and evaluations."],
  ["t", "A page with an overview takes 900 ms because of nine joins. Which steps do you take before building a read model?", "First EXPLAIN ANALYZE: is an index missing, are too many rows loaded, does the ORM cause N+1 queries? Then the page itself: does it need all columns and the exact total number? A query with plain SQL past the aggregates often solves it already. Next would be a materialized view that is refreshed every few minutes, or a cache with a short lifetime, if the data may be somewhat old. Only if that is not enough do I build a read model with a projection, since then I have a further component that can lag behind, has to be monitored, and must be rebuilt after changes."],
  ["c", "Decide and apply", "An account is event-sourced. Write `apply(state, event)` and `decide(state, command)`. State: `{\"open\": bool, \"balance\": int}`, the start is `START`. Events: `(\"opened\",)`, `(\"deposited\", n)`, `(\"withdrawn\", n)`, `(\"closed\",)`; unknown ones do not change the state; `apply` returns a **new** dict. Commands: `(\"open\",)`, `(\"deposit\", n)`, `(\"withdraw\", n)`, `(\"close\",)`. `decide` returns a list of events or raises `Refused`: opening an open account; everything else on one that is not open; n < 1; withdrawing more than the balance. When closing with a remaining balance, first `(\"withdrawn\", balance)` and then `(\"closed\",)`. A closed account can be opened again.", `class Refused(Exception): pass

START = {"open": False, "balance": 0}

def apply(state, event):
    return state

def decide(state, command):
    return []`, `from functools import reduce
def run(*commands):
    events, refused = [], 0
    for c in commands:
        try: events += decide(reduce(apply, events, START), c)
        except Refused: refused += 1
    return events, refused, reduce(apply, events, START)
assert run(("open",), ("deposit", 10), ("withdraw", 7)) == ([("opened",), ("deposited", 10), ("withdrawn", 7)], 0, {"open": True, "balance": 3})
assert run(("deposit", 1), ("open",), ("open",), ("withdraw", 1), ("deposit", 0), ("deposit", -5))[1:] == (5, {"open": True, "balance": 0})
e, r, s = run(("open",), ("deposit", 10), ("close",), ("deposit", 1), ("close",), ("open",))
assert e == [("opened",), ("deposited", 10), ("withdrawn", 10), ("closed",), ("opened",)] and r == 2 and s == {"open": True, "balance": 0}
assert run(("open",), ("close",))[0] == [("opened",), ("closed",)]
assert START == {"open": False, "balance": 0}, "apply must not change the old state"
s = {"open": True, "balance": 5}
assert apply(s, ("renamed", "x")) == s and apply(s, ("withdrawn", 9))["balance"] == -4, "apply checks no rules"
assert run(("open",), ("deposit", 5), ("withdraw", 5))[2]["balance"] == 0`, `class Refused(Exception): pass

START = {"open": False, "balance": 0}

def apply(state, event):
    match event:
        case ("opened",): return state | {"open": True}
        case ("closed",): return state | {"open": False}
        case ("deposited", n): return state | {"balance": state["balance"] + n}
        case ("withdrawn", n): return state | {"balance": state["balance"] - n}
        case _: return state

def decide(state, command):
    if command == ("open",):
        if state["open"]:
            raise Refused("already open")
        return [("opened",)]
    if not state["open"]:
        raise Refused("not open")
    match command:
        case ("deposit", n) if n >= 1:
            return [("deposited", n)]
        case ("withdraw", n) if 1 <= n <= state["balance"]:
            return [("withdrawn", n)]
        case ("close",):
            rest = [("withdrawn", state["balance"])] if state["balance"] else []
            return rest + [("closed",)]
    raise Refused(command)`],
  ["c", "An event store with snapshots", "Write the class `Store(apply, start, every=100)`. `append(stream, expected, events)` appends and returns the new version; if the current version is not `expected`, raise `Conflict` and append nothing. `load(stream)` returns `(state, version)`; an unknown stream gives `(start, 0)`. After loading, store a snapshot if at least `every` events had to be applied, and start from the last snapshot next time. `at(stream, version)` returns the state at an earlier version (also without a suitable snapshot). `drop_snapshots()` deletes all snapshots. States are unchangeable.", `class Conflict(Exception): pass

class Store:
    def __init__(self, apply, start, every=100):
        self.apply, self.start, self.streams = apply, start, {}
    def append(self, stream, expected, events): return 0
    def load(self, stream): return self.start, 0
    def at(self, stream, version): return self.start
    def drop_snapshots(self): pass`, `n = [0]
def add(s, e): n[0] += 1; return s + (e,)
s = Store(add, (), every=5)
assert s.load("a") == ((), 0) and s.append("a", 0, [1, 2, 3]) == 3 and s.append("a", 3, []) == 3
try: s.append("a", 2, [9])
except Conflict: pass
else: raise SystemExit("must raise Conflict")
assert s.load("a") == ((1, 2, 3), 3) and s.append("b", 0, [7]) == 1 and s.load("b") == ((7,), 1)
n[0] = 0; s.load("a"); assert n[0] == 3, "three events are too few for a snapshot"
s.append("a", 3, [4, 5, 6]); n[0] = 0
assert s.load("a") == ((1, 2, 3, 4, 5, 6), 6) and n[0] == 6
s.append("a", 6, [7]); n[0] = 0
assert s.load("a") == (tuple(range(1, 8)), 7) and n[0] == 1, "only one event after the snapshot"
assert s.at("a", 2) == (1, 2) and s.at("a", 0) == () and s.at("a", 7) == tuple(range(1, 8))
s.drop_snapshots(); n[0] = 0; assert s.load("a")[1] == 7 and n[0] == 7
given = [1]; s.append("c", 0, given); given.append(2); assert s.load("c") == ((1,), 1), "store a copy"`, `from functools import reduce

class Conflict(Exception): pass

class Store:
    def __init__(self, apply, start, every=100):
        self.apply, self.start, self.every = apply, start, every
        self.streams, self.snapshots = {}, {}

    def append(self, stream, expected, events):
        saved = self.streams.setdefault(stream, [])
        if len(saved) != expected:
            raise Conflict(f"{stream}: expected {expected}, found {len(saved)}")
        saved.extend(events)
        return len(saved)

    def load(self, stream):
        state, version = self.snapshots.get(stream, (self.start, 0))
        events = self.streams.get(stream, [])[version:]
        result = reduce(self.apply, events, state), version + len(events)
        if len(events) >= self.every:
            self.snapshots[stream] = result
        return result

    def at(self, stream, version):
        return reduce(self.apply, self.streams.get(stream, [])[:version], self.start)

    def drop_snapshots(self):
        self.snapshots.clear()`],
  ["c", "A projection with a position", "Events are dicts with `\"position\"` (ascending, starting at 1, gaps are possible), `\"type\"`, and further data. Write the class `Overview` with `handle(event)`, which updates `self.rows` and `self.position`. Events with a position that is not greater than the last one are ignored (double delivery). `placed` (order, customer, cents): new row `{\"customer\", \"cents\", \"status\": \"placed\"}`. `sent` (order): status \"sent\". `cancelled` (order): the row disappears. `customer_renamed` (old, new): in all rows. Other types only move the position. `totals()` returns a dict customer → sum of cents. The class method `rebuild(events)` returns a new, complete projection; the events may be in any order there.", `class Overview:
    def __init__(self):
        self.rows, self.position = {}, 0
    def handle(self, event): pass
    def totals(self): return {}
    @classmethod
    def rebuild(cls, events): return cls()`, `E = lambda p, t, **d: {"position": p, "type": t, **d}
log = [E(1, "placed", order=17, customer="ann", cents=100), E(2, "placed", order=18, customer="bob", cents=50),
       E(4, "sent", order=17), E(5, "login", user="x"), E(6, "customer_renamed", old="ann", new="Ann"),
       E(7, "placed", order=19, customer="Ann", cents=5), E(9, "cancelled", order=18)]
o = Overview()
for e in log[:3]: o.handle(e)
assert o.rows == {17: {"customer": "ann", "cents": 100, "status": "sent"}, 18: {"customer": "bob", "cents": 50, "status": "placed"}} and o.position == 4
o.handle(log[0]); assert o.rows[17]["status"] == "sent" and o.position == 4, "ignore a double"
o.handle(log[3]); assert o.position == 5
for e in log[4:]: o.handle(e)
assert o.totals() == {"Ann": 105} and set(o.rows) == {17, 19} and o.position == 9
r = Overview.rebuild(reversed(log))
assert r.rows == o.rows and r.position == 9 and isinstance(r, Overview) and r is not o
o.handle(E(10, "sent", order=18)); assert set(o.rows) == {17, 19} and o.position == 10, "sent for a cancelled order"
assert Overview().totals() == {} and Overview.rebuild([]).position == 0
assert log[0] == E(1, "placed", order=17, customer="ann", cents=100)`, `from collections import Counter

class Overview:
    def __init__(self):
        self.rows, self.position = {}, 0

    def handle(self, event):
        if event["position"] <= self.position:
            return
        self.position = event["position"]
        match event:
            case {"type": "placed", "order": order, "customer": customer, "cents": cents}:
                self.rows[order] = {"customer": customer, "cents": cents, "status": "placed"}
            case {"type": "sent", "order": order} if order in self.rows:
                self.rows[order]["status"] = "sent"
            case {"type": "cancelled", "order": order}:
                self.rows.pop(order, None)
            case {"type": "customer_renamed", "old": old, "new": new}:
                for row in self.rows.values():
                    if row["customer"] == old:
                        row["customer"] = new

    def totals(self):
        sums = Counter()
        for row in self.rows.values():
            sums[row["customer"]] += row["cents"]
        return dict(sums)

    @classmethod
    def rebuild(cls, events):
        projection = cls()
        for event in sorted(events, key=lambda e: e["position"]):
            projection.handle(event)
        return projection`],
],
/* == end cqrs-event-sourcing == */
};
