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
};
