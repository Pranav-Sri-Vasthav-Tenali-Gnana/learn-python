import { lesson } from '../mk.js';

export default {
/* == layered-hexagonal == */
'layered-hexagonal': lesson({
  min: 35,
  learn: ["Recognise when code is hard to change because everything knows everything","Name the layers of an application and what belongs in each","Explain dependency direction and turn a dependency round","Write ports as Protocol and adapters that fit them","Wire everything together in one place","Say when this structure is too much"],
  met: ["Input", "Operation", "Result"],
  boxes: [["web","Entrance","server","HTTP, command line, worker"],["app","Use cases","gear","place an order"],["dom","Domain","layers","rules, pure Python"],["infra","Adapters","database","SQL, mail, payment"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "A function of 140 lines", h: "Why does every change hurt?", 
      p: ["In the shop there is `place_order`, an endpoint of 140 lines. It reads JSON, checks the stock with SQL, works out the discount, calls the payment provider, writes three tables, and sends a mail. It works. Now three wishes arrive. Orders should also come in as a file from big customers, without HTTP. The payment provider changes. And the discount rule gets an exception, for which you want a test.",
          "Each wish touches the same 140 lines. The test for the discount needs a database, a payment account and a mail server, though it is about a multiplication. The file import copies half of the function. The problem is not the length, but that three kinds of things are mixed: *what the shop decides*, *how it is asked*, and *with what it is stored*. They change for different reasons and at different speeds. This lesson pulls them apart."],
      c: ["warn","If a rule can be tested only with a database and a mail server, the rule and the technology have grown together."], on: ["web"], o: {"mem":{"l":"A function of 140 lines","c":["discount rule changes","endpoint of 140 lines","the test needs PostgreSQL, payment and mail"],"hl":[2]}},
      f: [["web","mem","good","endpoint of 140 lines"]], note: "def place_order(request): …   # HTTP + SQL + rules + mail", m: ["discount rule changes","endpoint of 140 lines","the test needs PostgreSQL, payment and mail"] },
    { tag: "CONCEPT", n: "Four layers", h: "What belongs where?", 
      p: ["The **domain** is what would also be true if the shop worked with paper: an order has lines, a discount from 100 euros, a paid order cannot be changed. Pure Python, no import from outside. The **use cases** describe a process from beginning to end: load, let the domain decide, save, announce. They contain the order of the steps, but no rules and no SQL. One function or small class per process.",
          "The **entrance** translates the outer world into a call: an HTTP endpoint, a command line, a Celery task. It checks the form of the data, calls one use case, and translates the answer. And the **infrastructure** contains the technology: SQL, HTTP clients, mail, files, clock. A quick test for where a line belongs: would it change if we exchanged FastAPI? Entrance. PostgreSQL? Infrastructure. The price rule? Domain. The order of the steps? Use case."],
      c: ["key","Domain: rules. Use case: order of the steps. Entrance: translation. Infrastructure: technology."], on: ["app"], o: {"mem":{"l":"Four layers","c":["“10 % off from 100 euros”","true on paper too","domain, without any import"],"hl":[2]}},
      f: [["app","mem","good","true on paper too"]], note: "shop/domain  shop/usecases  shop/entrypoints  shop/adapters", m: ["“10 % off from 100 euros”","true on paper too","domain, without any import"],
      table: [["Changes with","Layer"],["a new price rule","domain"],["another process","use case"],["another web framework","entrance"],["another database","infrastructure"]] },
    { tag: "CONCEPT", n: "The direction", h: "Who may know whom?", 
      p: ["In the classical picture each layer stands on the one below: web on logic, logic on database. Then the logic imports the database module, and with it everything that this needs. Your most valuable code depends on what changes most often. The better rule is: **dependencies point inwards**. The entrance knows the use cases, these know the domain, and the domain knows nobody.",
          "“Knows” means quite simply: has an `import`. You can check this with your eyes: open `shop/domain/*.py`, and there is nothing at the top except the standard library. If there is `from sqlalchemy import …`, or `from shop.adapters import …`, the arrow points outwards. Then you cannot test the domain without a database any more, and a change of technology eats its way into the rules. This single rule brings most of the benefit; the names of folders are secondary."],
      c: ["key","Dependency = import. All of them point inwards, and the domain imports nothing of the outside."], on: ["dom"], o: {"mem":{"l":"The direction","c":["shop/domain/order.py","from sqlalchemy import … at the top","the arrow points outwards: wrong"],"hl":[2]}},
      f: [["dom","mem","good","from sqlalchemy import … at the top"]], note: "entrypoints → usecases → domain ← adapters", m: ["shop/domain/order.py","from sqlalchemy import … at the top","the arrow points outwards: wrong"] },
    { tag: "PROBLEM", n: "But the use case must save", h: "How do you call something you may not know?", 
      p: ["The use case has to store the order. Storing is infrastructure, and it may not import that. This looks like a contradiction, and here many give up. The solution: the use case does not say *who* stores, but only *what it needs*: “I need something with `get(id)` and `add(order)`”. This description belongs to the inside. On the outside, somebody fulfils it.",
          "So the call still goes from the inside to the outside, but the **import** goes the other way: the SQL class knows the description, not the use case the SQL class. That is called *dependency inversion*. The description is called a **port**, like a socket in the wall, and what fits into it is an **adapter**. Several fit into the same one: PostgreSQL in operation, a dictionary in the test. And the use case never learns which of them it has got."],
      c: ["key","The inside describes what it needs (port). The outside fulfils it (adapter). The call goes out, the import goes in."], bad: ["app"], o: {"mem":{"l":"But the use case must save","c":["use case needs storage","port Orders: get, add","PostgresOrders in operation, a dict in the test"],"hl":[2]}},
      f: [["app","mem","bad","port Orders: get, add"]], note: "call: usecase → adapter     import: adapter → port", m: ["use case needs storage","port Orders: get, add","PostgresOrders in operation, a dict in the test"] },
    { tag: "SOLUTION", n: "Ports with Protocol", h: "What does this look like in Python?", 
      p: ["A port is a `Protocol` with a few methods, written in the words of the use case: `Orders.get(order_id)`, `Payment.charge(order_id, amount)`. The adapter does not inherit from it. If its methods fit, it fits, and mypy or pyright check this at the place where you pass it in. So the adapter does not even have to import the port, and a class of a foreign library can be suitable by chance.",
          "Keep a port **small and in your own language**. `Payment.charge(...) -> Receipt` is good. `StripeClient.create_payment_intent(payload: dict)` as a port is not one, as it only repeats the provider, and with the next one you begin again. Exceptions belong to it as well: the adapter catches `stripe.CardError` and raises your own `CardRefused`. If the use case catches a foreign exception, the technology has crept in by the back door."],
      c: ["key","Port = small Protocol in your own words, including your own exceptions. Adapters need not inherit."], on: ["app"], o: {"mem":{"l":"Ports with Protocol","c":["class Payment(Protocol): def charge(…)","StripePayment, FakePayment","both fit, checked by the type checker"],"hl":[2]}},
      f: [["app","mem","good","StripePayment, FakePayment"]], note: "class Orders(Protocol): def get(self, order_id: int) -> Order: …", m: ["class Payment(Protocol): def charge(…)","StripePayment, FakePayment","both fit, checked by the type checker"] },
    { tag: "CONCEPT", n: "Hexagon, onion, clean", h: "Are these different things?", 
      p: ["Three names, one idea. **Hexagonal architecture** or *ports and adapters* (Alistair Cockburn, 2005) stresses that there is no above and below, only inside and outside. The web page and the database are both outside, one on the driving side, the other on the driven side. **Onion** draws rings with the domain in the middle. **Clean architecture** (Robert C. Martin) adds names to the rings and the rule “imports only inwards”.",
          "In an interview it is enough to say: inside the rules, outside the technology, and imports point inwards. The six corners of the hexagon mean nothing; it is only drawn like this so that there is space for several ports. More important is the distinction of the two sides. **Driving** adapters call you: HTTP, command line, a worker, a test. **Driven** adapters are called by you: database, mail, payment, clock. Only for the driven side do you need a port as a Protocol; the driving side simply calls the use case."],
      c: ["key","Hexagonal, onion, clean: rules inside, technology outside, imports inwards. Driving calls you, driven is called."], on: ["dom"], o: {"mem":{"l":"Hexagon, onion, clean","c":["HTTP, CLI, worker, test","drive the use case","database, mail, payment, clock are driven"],"hl":[2]}},
      f: [["dom","mem","good","drive the use case"]], note: "H, onion, clean = one rule, three drawings", m: ["HTTP, CLI, worker, test","drive the use case","database, mail, payment, clock are driven"], hub: [["java","clean-hexagonal"]] },
    { tag: "CONCEPT", n: "Wiring in one place", h: "Who creates the adapters?", 
      p: ["If the use case may not create `PostgresOrders()`, somebody else has to. That is the **composition root**: one place, near the start of the program, which knows everything. There settings are read, the engine is created, and use cases get their adapters, simply as arguments. `PlaceOrder(orders, payment, clock)` and nothing more. You do not need a framework for this; a function `build(settings)` with twenty lines is enough for most applications.",
          "In FastAPI this fits together with `Depends`: a function returns the finished use case, and in tests you exchange it. For a worker or a command line you call the same `build`. Libraries such as *dependency-injector* take over the wiring when there are very many parts. In return you have to look in the configuration to see what is passed where. Begin with a function. Whatever you do: nobody else calls `PostgresOrders()`, or the arrow would be reversed again."],
      c: ["key","One place knows all the parts and puts them together. Everybody else gets what they need as an argument."], on: ["web"], o: {"mem":{"l":"Wiring in one place","c":["build(settings)","engine, PostgresOrders, StripePayment","PlaceOrder(orders, payment, clock)"],"hl":[2]}},
      f: [["web","mem","good","engine, PostgresOrders, StripePayment"]], note: "def build(settings) -> UseCases: …", m: ["build(settings)","engine, PostgresOrders, StripePayment","PlaceOrder(orders, payment, clock)"] },
    { tag: "CONCEPT", n: "Two models", h: "Is the table the same as the order?", 
      p: ["Your ORM class `OrderRow` has columns, foreign keys and lazy attributes. Your domain class `Order` has rules. Are they the same? In a small application they may be: SQLAlchemy models with a few methods, and you save yourself the translation. The price is that the domain imports SQLAlchemy, needs a session for some attributes, and its form follows the table.",
          "If you separate them, the **repository**, the adapter for storing, translates: rows into an `Order`, and back again. That costs twenty lines per type and gives you a domain that can be tested in microseconds and may look different from the tables. SQLAlchemy can also map a pure class afterwards to a table (*imperative mapping*), so that the class knows nothing of it. A rule of thumb: little logic, one model. As soon as rules get interesting, two. The same goes for the entrance: what the API returns is again a form of its own."],
      c: ["key","Row, domain object and API answer are three forms. Merge them as long as they are simple, separate them when rules grow."], on: ["infra"], o: {"mem":{"l":"Two models","c":["OrderRow(status=\"P\", total_cents=5990)","repository translates","Order(status=PAID, total=Money(59.90))"],"hl":[2]}},
      f: [["infra","mem","good","repository translates"]], note: "def get(self, order_id): return to_domain(self.session.get(OrderRow, order_id))", m: ["OrderRow(status=\"P\", total_cents=5990)","repository translates","Order(status=PAID, total=Money(59.90))"] },
    { tag: "SOLUTION", n: "What you get from it", h: "How do tests look now?", 
      p: ["Domain rules: a test without anything, in microseconds. Use cases: with adapters that keep everything in memory. `MemoryOrders` is a dict, `FakePayment` notes what it was asked. So you test the whole process, including “the payment is refused”, without network, and hundreds of them run in a second. These fakes are better than mocks here, since they have real behaviour and do not check *how* something is called.",
          "The adapters you test against the real thing: the repository against PostgreSQL in a container, only a handful of tests. To make sure that fake and original behave the same, let **the same tests** run over both, with a parametrised fixture. Then a few tests through the whole application. The result is the pyramid from the testing modules: many fast ones at the bottom, few slow ones at the top. It is not discipline that brings it about, but the structure."],
      c: ["key","Domain without anything, use cases with fakes in memory, adapters against the real thing, and the same tests for fake and original."], on: ["app"], o: {"mem":{"l":"What you get from it","c":["400 tests of rules and processes","no database","under two seconds"],"hl":[2]}},
      f: [["app","mem","good","no database"]], note: "@pytest.fixture(params=[MemoryOrders, PostgresOrders])", m: ["400 tests of rules and processes","no database","under two seconds"] },
    { tag: "TRADE-OFF", n: "When is it too much?", h: "Does every program need a hexagon?", 
      p: ["A script with 200 lines does not. An admin tool that only reads and writes rows does not either: there is no domain, and four layers pass the same dict through. That is the most frequent mistake: `OrderController`, `OrderService`, `OrderManager`, `OrderRepository`, each with one line that calls the next. More files, no protection, and each new field has to be entered in five places.",
          "It is worthwhile where there are **rules** that somebody argues about, where a program lives for years, or where the outside is troublesome: several payment providers, several entrances. You can also do it in parts. Start with functions in modules. Pull out the first rule that you want to test alone, into a pure function. Introduce the first port when there is a second adapter, and the fake for the test counts. Structure should answer a pain that you have, not one that you have read about."],
      c: ["key","No rules, no hexagon. Start by pulling out pure functions, and make a port when a second adapter is needed."], on: ["dom"], o: {"mem":{"l":"When is it too much?","c":["admin tool, only reading and writing rows","four layers with one line each","cost without benefit"],"hl":[2]}},
      f: [["dom","mem","good","four layers with one line each"]], note: "“Would I notice if I left out this layer?”", m: ["admin tool, only reading and writing rows","four layers with one line each","cost without benefit"] },
    { tag: "PROBLEM", n: "How it slips away", h: "Why is it a mess again after a year?", 
      p: ["On the first day all arrows point inwards. Then somebody is in a hurry and imports the session into the domain, “only here”. Nobody notices in the review. After a year there are forty such places. A rule that nobody checks is a wish. So let it be checked: **import-linter** reads a small configuration with the layers, and breaks the build if an import goes the wrong way. Four lines, one step in CI.",
          "Other signs are quieter. Use cases that take a `Request` or return an `HTTPException`. Domain functions with `async`, because somewhere at the very bottom something is loaded. Ports with thirty methods, or one with `execute(sql)`. Objects from the ORM that come out of the repository and load something later, when the session is already closed. In all these cases technology has crept inwards, and only the import looks clean."],
      c: ["warn","Without a check the arrows turn round. import-linter in CI, and watch out for types of the technology in the signatures."], bad: ["infra"], o: {"mem":{"l":"How it slips away","c":["from shop.adapters import session in the domain","lint-imports in CI","the build breaks, not the architecture"],"hl":[2]}},
      f: [["infra","mem","bad","lint-imports in CI"]], note: "type = layers:  shop.entrypoints, shop.adapters, shop.usecases, shop.domain", m: ["from shop.adapters import session in the domain","lint-imports in CI","the build breaks, not the architecture"] },
    { tag: "INTERVIEW", n: "“What is hexagonal architecture?”", h: "Can you explain it with one example?", 
      p: ["“Inside are the rules and processes, outside the technology. The inside says what it needs with interfaces, the ports. Outside, adapters fulfil them. For example: `PlaceOrder` needs `Orders` and `Payment`, both are Protocols. In operation it gets PostgreSQL and Stripe, in the test a dict and a fake. All imports point inwards, so I can exchange the database without touching a rule, and test the rules without a database.” Then say when you would *not* do it.",
          "Further questions: “Is it not overkill?” For CRUD yes. “Where do you validate?” Form at the entrance, rules in the domain. “Where is the transaction?” Around the use case, through a unit of work. “Do you return ORM objects?” Not out of the repository. “How do you make sure that it stays like this?” import-linter. “How often do you really change the database?” Rarely; the true profit is the tests and a clear place for each thing."],
      c: ["key","Give an example, the direction of the imports, the profit in tests, and the limits."], on: ["dom"], o: {"mem":{"l":"“What is hexagonal architecture?”","c":["“How often do you change the database?”","almost never","the profit is tests and order, not exchange"],"hl":[2]}},
      f: [["dom","mem","good","almost never"]], note: "driving → [use cases + domain] → driven", m: ["“How often do you change the database?”","almost never","the profit is tests and order, not exchange"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["Rules in the domain, order of the steps in the use case, translation at the entrance, technology in adapters. Imports point inwards. What the inside needs from the outside it describes as a small Protocol in its own words. One place puts everything together. Tests become fast, because the inside runs without technology. A linter guards the direction.",
          "And do not build it in advance. One pure function that you can test alone is the first step of this architecture, and often the last one that you need. What is still open is how the inside itself looks: which objects are there, what belongs together, who may change what, and in whose language? That is what domain-driven design is about, the next lesson."],
      c: ["key","Inside rules, outside technology, imports inwards. Grown from a need, guarded by a linter."], on: ["dom"], o: {"mem":{"l":"The rules","c":["place_order, 140 lines","rules, process, ports, adapters","each wish now touches one place"],"hl":[2]}},
      f: [["dom","mem","good","rules, process, ports, adapters"]], note: "entrypoints → usecases → domain ← adapters", m: ["place_order, 140 lines","rules, process, ports, adapters","each wish now touches one place"] },
  ],
  code: { title: 'PYTHON', name: "hexagon.py", src: `from dataclasses import dataclass, field
from decimal import Decimal
from typing import Protocol

# ---- domain: true on paper too
class CardRefused(Exception): pass

@dataclass
class Order:
    id: int
    customer: str
    lines: list[tuple[str, int, Decimal]]
    status: str = "new"

    @property
    def total(self) -> Decimal:
        total = sum((count * price for _, count, price in self.lines), Decimal())
        return (total * Decimal("0.9")).quantize(Decimal("0.01")) if total >= 100 else total

    def paid(self) -> None:
        if self.status != "new":
            raise ValueError(f"order {self.id} is {self.status}")
        self.status = "paid"

# ---- use case with its ports
class Orders(Protocol):
    def get(self, order_id: int) -> Order: ...
    def save(self, order: Order) -> None: ...

class Payment(Protocol):
    def charge(self, order_id: int, amount: Decimal) -> str: ...

@dataclass
class PayOrder:
    orders: Orders
    payment: Payment

    def __call__(self, order_id: int) -> str:
        order = self.orders.get(order_id)
        order.paid()                                       # the domain decides whether it is allowed
        receipt = self.payment.charge(order.id, order.total)
        self.orders.save(order)
        return receipt

# ---- adapters: neither of them inherits from its port
class MemoryOrders:
    def __init__(self, *orders): self.rows = {o.id: vars(o) | {} for o in orders}
    def get(self, order_id): return Order(**self.rows[order_id])
    def save(self, order): self.rows[order.id] = vars(order) | {}

@dataclass
class FakePayment:
    refuse: bool = False
    charged: list = field(default_factory=list)
    def charge(self, order_id, amount):
        if self.refuse: raise CardRefused(order_id)
        self.charged.append((order_id, amount))
        return f"receipt-{order_id}"

# ---- two entrances, one use case
def http(use_case, path: str) -> tuple[int, str]:
    try:
        return 200, use_case(int(path.split("/")[-2]))
    except CardRefused: return 402, "card refused"
    except ValueError as error: return 409, str(error)

def command_line(use_case, *arguments: str) -> str:
    return "\\n".join(f"{a}: {use_case(int(a))}" for a in arguments)

orders = MemoryOrders(Order(17, "Ada", [("cup", 3, Decimal("40"))]), Order(18, "Bob", [("pen", 1, Decimal("2.50"))]))
pay = PayOrder(orders, payment := FakePayment())
print(http(pay, "/orders/17/pay"), http(pay, "/orders/17/pay"))
print(command_line(pay, "18"))
print("charged:", payment.charged)

orders = MemoryOrders(Order(17, "Ada", [("cup", 3, Decimal("40"))]))
print(http(PayOrder(orders, FakePayment(refuse=True)), "/orders/17/pay"), "-> still", orders.get(17).status)`, out: `(200, 'receipt-17') (409, 'order 17 is paid')
18: receipt-18
charged: [(17, Decimal('108.00')), (18, Decimal('2.50'))]
(402, 'card refused') -> still new
` },
  codes: [{ title: 'PYTHON', name: "arrows.py", src: `import ast

FILES = {
    "shop.domain.order": "from decimal import Decimal\\nfrom dataclasses import dataclass",
    "shop.domain.price": "from shop.adapters.db import session        # only here, in a hurry",
    "shop.usecases.pay": "from shop.domain.order import Order",
    "shop.adapters.db": "import sqlalchemy\\nfrom shop.domain.order import Order",
    "shop.entrypoints.http": "from fastapi import APIRouter\\nfrom shop.usecases.pay import PayOrder",
}
LAYERS = ["entrypoints", "adapters", "usecases", "domain"]              # outside -> inside

def imports(source):
    for node in ast.walk(ast.parse(source)):
        if isinstance(node, ast.ImportFrom): yield node.module, node.lineno
        elif isinstance(node, ast.Import): yield from ((a.name, node.lineno) for a in node.names)

broken = 0
for module, source in FILES.items():
    layer = module.split(".")[1]
    for target, line in imports(source):
        inside = target.startswith("shop.")
        if inside and LAYERS.index(target.split(".")[1]) < LAYERS.index(layer):
            broken += 1
            print(f"{module}:{line} imports {target}: {layer} must not know {target.split('.')[1]}")
        elif not inside and layer == "domain" and target in ("sqlalchemy", "fastapi", "requests"):
            broken += 1
            print(f"{module}:{line} imports {target}: technology in the domain")
print("broken contracts:", broken)`, out: `shop.domain.price:1 imports shop.adapters.db: domain must not know adapters
broken contracts: 1
` }, { title: 'PYTHON', name: "wiring.py", norun: true, src: `from functools import lru_cache
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

@lru_cache
def build() -> dict:                                                  # the only place that knows everything
    settings = Settings()
    sessions = sessionmaker(create_engine(settings.database_url))
    return {"pay": PayOrder(PostgresOrders(sessions), StripePayment(settings.stripe_key))}

def pay_order() -> PayOrder:
    return build()["pay"]

router = APIRouter()

@router.post("/orders/{order_id}/pay")
def pay(order_id: int, use_case: PayOrder = Depends(pay_order)):
    try:
        return {"receipt": use_case(order_id)}
    except CardRefused:
        raise HTTPException(402, "card refused")

class StripePayment:                                                  # adapter: foreign errors become our own
    def __init__(self, key: str): self.client = stripe.StripeClient(key)
    def charge(self, order_id: int, amount: Decimal) -> str:
        try:
            intent = self.client.v1.payment_intents.create(
                {"amount": int(amount * 100), "currency": "eur", "confirm": True},
                {"idempotency_key": f"order-{order_id}"})
        except stripe.CardError as error:
            raise CardRefused(order_id) from error
        return intent.id` }],
  quiz: [["Which import breaks the direction?",["`from shop.domain.order import Order` in the repository","`from shop.adapters.db import session` in the domain","`from shop.usecases.pay import PayOrder` in the endpoint"],1,"Imports point inwards. The domain knows nothing of the adapters."],["What is a port?",["An interface that the inside describes and an adapter fulfils","The number after the colon in a URL","A class that all adapters must inherit from"],0,"In Python a Protocol: whoever has the methods fits."],["Where are the adapters created?",["In the use case, when it needs them","In the domain","In one place at the start, which passes them on"],2,"The composition root. The others get what they need as an argument."]],
  cheat: ["Domain: rules, pure Python. Use case: order of steps. Entrance: translates. Adapter: technology.","Imports point inwards: entrypoints → usecases → domain ← adapters.","Port = small `Protocol` in your own words with your own exceptions. Adapters need not inherit.","Composition root: one function `build(settings)` puts everything together.","Repository translates between rows and domain objects, and gives out no ORM objects.","Tests: domain without anything, use cases with fakes, adapters against the real thing. Same tests for fake and original.","Guard it with import-linter (`lint-imports`) in CI.","Only CRUD and no rules: leave it out. First step: pull out one pure function."],
}),
/* == end layered-hexagonal == */
/* == ddd-python == */
'ddd-python': lesson({
  min: 35,
  learn: ["Use the words of the business in the code","Write value objects and entities in Python","Draw aggregates and keep their rules inside","Load and save aggregates with a repository and a unit of work","Announce what has happened with domain events","Divide a large system into bounded contexts"],
  met: ["Input", "Operation", "Result"],
  boxes: [["lang","Language","file","words of the business"],["agg","Aggregate","layers","order with its lines"],["val","Value objects","tag","Money, Email, Quantity"],["ctx","Contexts","branch","sales, warehouse, billing"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "“Set status to 4”", h: "Why does nobody understand the code?", 
      p: ["In the code of the shop stands `order.status = 4`, `order.flag2 = True`, `update_order(id, data)`. In the meeting the people from the warehouse say: “If an order has been picked, it cannot be cancelled any more, only returned.” Between the two sentences lies a translation that only exists in the heads of two developers. If one of them leaves, half of it is gone. And the rule itself is in three endpoints, twice right and once wrong.",
          "**Domain-driven design** starts here: the code speaks the language of the business, and the rules live at one place, with the things that they are about. `order.cancel()` raises `AlreadyPicked`. The book by Eric Evans on it is from 2003, and most of it is not technology at all but listening. In this lesson you learn the building blocks that carry it, in Python: value objects, entities, aggregates, repositories, events. And where to stop."],
      c: ["key","Code in the words of the business, and each rule in one place, with the thing it is about."], on: ["lang"], o: {"mem":{"l":"“Set status to 4”","c":["order.status = 4","order.cancel()","raises AlreadyPicked, in the words of the warehouse"],"hl":[2]}},
      f: [["lang","mem","good","order.cancel()"]], note: "if order.status not in (4, 5): …   →   order.cancel()", m: ["order.status = 4","order.cancel()","raises AlreadyPicked, in the words of the warehouse"], hub: [["java","ddd-tactical-java"]] },
    { tag: "CONCEPT", n: "One language", h: "What is ubiquitous language?", 
      p: ["Everybody uses the same words: people from the business, developers, database, code, tests. If the warehouse says “pick”, there is a method `pick`, not `process_step_2`. If nobody can say what a `CustomerWrapper` is, it should not exist. When you do not find a name, you have usually not understood the thing yet; that is a reason to ask and not to invent something.",
          "Tests are the best place to check it. `test_a_picked_order_cannot_be_cancelled` you can read aloud to somebody from the warehouse, and they say “right”, or “except for spare parts”. That one “except” is worth more than a week of refactoring. If the business changes a word, change it in the code too, at once; with an IDE that costs minutes. Write difficult words into a small glossary in the repository, with one sentence each and an example."],
      c: ["key","The same words in talk, code and tests. A missing name is a sign of missing understanding."], on: ["lang"], o: {"mem":{"l":"One language","c":["“if it has been picked …”","def cancel(self): if self.picked: raise AlreadyPicked","the sentence is in the code"],"hl":[2]}},
      f: [["lang","mem","good","def cancel(self): if self.picked: raise AlreadyPicked"]], note: "def test_a_picked_order_cannot_be_cancelled(): …", m: ["“if it has been picked …”","def cancel(self): if self.picked: raise AlreadyPicked","the sentence is in the code"] },
    { tag: "CONCEPT", n: "Value objects", h: "Why not just a float and a str?", 
      p: ["A **value object** is described by its content alone: 5 euros are 5 euros, no matter which ones. Two with the same content are equal, and they never change; a new value is a new object. In Python this is a `@dataclass(frozen=True, slots=True)`. Its strength: it checks itself when it is created. An `Email` that exists is valid. A `Quantity` is never negative. So no function after it needs to check again.",
          "With plain types mistakes are waiting: `transfer(17, 59.9)`, which one is the amount? Euros plus dollars gives a number, and nobody notices. A `Money(amount, currency)` refuses to add different currencies, rounds in one place, and is easy to test. Start with two or three where mistakes are expensive: money, quantities with a unit, identifiers. For the last a `NewType(\"OrderId\", int)` is often enough; it costs nothing at runtime, and the type checker finds mix-ups."],
      c: ["key","Frozen dataclass, equal by content, checked at birth. First for money, quantities and identifiers."], on: ["val"], o: {"mem":{"l":"Value objects","c":["Money(5, \"EUR\") + Money(5, \"USD\")","the class checks the currency","an error instead of a wrong 10"],"hl":[2]}},
      f: [["val","mem","good","the class checks the currency"]], note: "@dataclass(frozen=True, slots=True) class Money: …", m: ["Money(5, \"EUR\") + Money(5, \"USD\")","the class checks the currency","an error instead of a wrong 10"] },
    { tag: "CONCEPT", n: "Entities", h: "What stays the same if everything changes?", 
      p: ["An **entity** has an identity that outlives its content. Order 17 remains order 17, even if the address, lines and status change. Two orders with the same content are two orders. So equality goes by the id: `eq=False` for the dataclass, or an `__eq__` that compares only the id, and a matching `__hash__`. The standard dataclass compares all fields, which is wrong here.",
          "Whether something is an entity depends on the business. A banknote is a value for the shop and an entity for the central bank, which looks at the serial number. An address is usually a value: if somebody moves, they get a new one. And most of all, entities have **behaviour**. A class with only fields and setters, whose rules stand elsewhere, is called an *anemic model*. Then `order.status = \"paid\"` is possible from anywhere, and each rule is only a recommendation."],
      c: ["key","Entity: equal by identity, changes over time, has methods instead of setters."], on: ["agg"], o: {"mem":{"l":"Entities","c":["order 17 with a new address","same id","still order 17"],"hl":[2]}},
      f: [["agg","mem","good","same id"]], note: "@dataclass(eq=False) class Order: id: OrderId; …", m: ["order 17 with a new address","same id","still order 17"],
      table: [["Question","Value object","Entity"],["equal if","content equal","id equal"],["changes","never, a new one","yes, through methods"],["example","Money, Address","Order, Customer"]] },
    { tag: "CONCEPT", n: "Aggregates", h: "Who guards rules over several objects?", 
      p: ["An order has lines. The rule “at most 500 euros without approval” concerns all the lines together. If anybody may change a line directly, `line.quantity = 99`, nobody checks it. So one draws a border: order and lines are an **aggregate**, and the order is its **root**. From outside you talk only to the root: `order.change_quantity(\"cup\", 3)`. It changes the line and checks the rule. The lines go out only as a tuple or copy.",
          "A rule that must always hold is called an *invariant*. An aggregate is exactly as large as its invariants demand, and **not larger**. Does the customer belong in the order? No rule of the order needs the whole customer; the id is enough. Other aggregates are therefore referred to by id, not as an object. Small aggregates load quickly and get in each other’s way less often. The usual mistake is one that contains half of the database."],
      c: ["key","Aggregate = what must be right together. Access only through the root. Others only by their id."], on: ["agg"], o: {"mem":{"l":"Aggregates","c":["line.quantity = 99 from outside","passes the root by","instead: order.change_quantity(\"cup\", 99) raises LimitExceeded"],"hl":[2]}},
      f: [["agg","mem","good","passes the root by"]], note: "@property; def lines(self) -> tuple[Line, ...]: return tuple(self._lines)", m: ["line.quantity = 99 from outside","passes the root by","instead: order.change_quantity(\"cup\", 99) raises LimitExceeded"] },
    { tag: "CONCEPT", n: "One transaction, one aggregate", h: "What must be right immediately?", 
      p: ["Within an aggregate everything is right immediately: it is loaded whole, changed, and saved in one transaction. Between two aggregates it is enough if it is right **soon**. If an order is paid, the loyalty points of the customer may follow a second later. Ask the business: “Is it bad if the points come a minute later?” Almost always the answer is no, although all developers had assumed yes.",
          "What happens if two people change the same order at once? Both load version 3, both save. The second one would overwrite the first. So the root carries a **version number**: `UPDATE … SET version = 4 WHERE id = 17 AND version = 3`. If no row is hit, somebody was faster, and you load again and repeat. That is optimistic locking; SQLAlchemy does it with `version_id_col`. With small aggregates it rarely happens, with giant ones all the time."],
      c: ["key","One transaction changes one aggregate. Between aggregates “soon” is enough. A version number protects against overwriting."], on: ["agg"], o: {"mem":{"l":"One transaction, one aggregate","c":["two people change order 17","both have version 3","the second gets a conflict and repeats"],"hl":[2]}},
      f: [["agg","mem","good","both have version 3"]], note: "__mapper_args__ = {\"version_id_col\": version}", m: ["two people change order 17","both have version 3","the second gets a conflict and repeats"] },
    { tag: "CONCEPT", n: "Repository and unit of work", h: "How do aggregates get into the database?", 
      p: ["A **repository** behaves like a collection of aggregates: `orders.get(17)`, `orders.add(order)`. One per aggregate root, none for the lines. It loads the whole aggregate and has few methods in the words of the use case, `overdue(today)`, but no general `filter(**kwargs)`. Lists and reports do not need aggregates; for these write a query directly, which returns simple rows. This saves the most trouble with the pattern.",
          "The **unit of work** is the bracket around it: what belongs together is committed together. In Python a context manager: `with uow: order = uow.orders.get(17); order.cancel(); uow.commit()`. If an exception comes or the commit is missing, everything is rolled back. SQLAlchemy’s `Session` is such a thing already, so your class is only a thin wrapper with repositories in it. The gain is that the use case shows its transaction, and that tests get a version in memory."],
      c: ["key","Repository: one per root, whole aggregates. Unit of work: one bracket around a use case. Reports go past both."], on: ["agg"], o: {"mem":{"l":"Repository and unit of work","c":["with uow: … exception in the middle","no commit","nothing of it is stored"],"hl":[2]}},
      f: [["agg","mem","good","no commit"]], note: "with uow: uow.orders.get(17).cancel(); uow.commit()", m: ["with uow: … exception in the middle","no commit","nothing of it is stored"] },
    { tag: "CONCEPT", n: "Domain events", h: "How does the rest learn of it?", 
      p: ["Something has happened that interests others: `OrderCancelled(order_id=17, refund=…)`. A **domain event** is a small frozen object in the past tense. The aggregate does not send it, but notes it: `self.events.append(OrderCancelled(…))`. When committing, the unit of work collects the events and passes them to handlers: release the goods, send the mail, deduct the points. The `cancel` method knows none of them.",
          "Where the handler runs is a decision. In the same transaction, if it must succeed or fail together, and only for a few. Otherwise afterwards: the event goes into an outbox table within the same transaction, and a worker carries it on. Mails belong there, for a rollback does not bring back a mail. Distinguish it from the *integration event* for other systems: this is a public contract with a version, whereas the domain event is your own and may be renamed any time."],
      c: ["key","The aggregate notes what has happened, in the past tense. The unit of work passes it on, the outbox makes it safe."], on: ["ctx"], o: {"mem":{"l":"Domain events","c":["order.cancel()","notes OrderCancelled","release goods, mail, points, without cancel() knowing them"],"hl":[2]}},
      f: [["ctx","mem","good","notes OrderCancelled"]], note: "@dataclass(frozen=True) class OrderCancelled: order_id: int; refund: Money", m: ["order.cancel()","notes OrderCancelled","release goods, mail, points, without cancel() knowing them"] },
    { tag: "CONCEPT", n: "Rules without a home", h: "Where does a rule go that belongs to two?", 
      p: ["“Orders over 200 euros are free of postage, except to islands, and club members always.” Is that the business of the order, the customer or the parcel service? If a rule needs several of them and does not belong to any, it is a **domain service**. In Python this is usually simply a function: `shipping_cost(order, address, membership) -> Money`. No class with the name `ShippingCostCalculatorService` is needed. It is pure, so without loading and saving.",
          "If rules are put together or exchanged, such as discounts, a list of functions helps, each of which returns a discount or nothing, and one that chooses. In the business this is called a *policy*, so call it that in the code. Do not confuse it with the use case: that loads, saves and sends. The domain service only calculates and decides. If you find yourself writing `if` with business words in a use case, there is a function wanting to get out."],
      c: ["key","Rule over several objects: a pure function in the domain. The use case loads and saves around it."], on: ["val"], o: {"mem":{"l":"Rules without a home","c":["postage depends on order, address, membership","belongs to nobody","shipping_cost(order, address, membership)"],"hl":[2]}},
      f: [["val","mem","good","belongs to nobody"]], note: "DISCOUNTS = [volume_discount, club_discount, first_order]", m: ["postage depends on order, address, membership","belongs to nobody","shipping_cost(order, address, membership)"] },
    { tag: "CONCEPT", n: "Bounded contexts", h: "Is a “product” the same everywhere?", 
      p: ["In sales a product has a price, pictures and a description. In the warehouse it has a weight, a shelf and a stock. In billing it has a tax rate. Whoever makes one class `Product` out of it gets sixty fields, and each team is afraid to touch it. DDD says: the same word may mean different things, as long as the border is clear. Within a **bounded context** each word has exactly one meaning and one model.",
          "So there are three small `Product` classes with the same product number, in three packages. Between the contexts go ids and events, not objects. When you talk to a foreign or old system, put a translator at the border, the *anti-corruption layer*, so that its strange fields and codes do not wander into your model. Contexts often follow departments and teams. They are also the natural seams at which one can later cut a system into services."],
      c: ["key","Same word, several meanings: draw a border. Each context has its own model. Between them ids and events."], on: ["ctx"], o: {"mem":{"l":"Bounded contexts","c":["product in sales, warehouse, billing","three small classes","instead of one with sixty fields"],"hl":[2]}},
      f: [["ctx","mem","good","three small classes"]], note: "sales.Product(sku, price)   warehouse.Product(sku, weight, shelf)", m: ["product in sales, warehouse, billing","three small classes","instead of one with sixty fields"], hub: [["java","ddd-strategic"]] },
    { tag: "TRADE-OFF", n: "What is really necessary?", h: "Does everything need DDD?", 
      p: ["No. The parts of a system are of different value. In the **core** you are different from your competitors: for the shop perhaps the price calculation and the delivery promise. There rich models and long talks with the business pay off. **Supporting** parts such as the management of returns get a simple solution. **Generic** ones such as login, invoices, payment you buy or take from a library. Effort belongs in the core.",
          "The two halves are of different worth, too. Language, contexts and small aggregates help nearly every project. The patterns, repository, unit of work, domain service, are tools for complicated rules. Without rules they are ceremony. In Python they also get by with less than in the textbooks from Java: functions instead of service classes, Protocol instead of interface plus implementation, dataclasses instead of getters. If your domain consists of saving forms, save forms, and use the time elsewhere."],
      c: ["key","Core: model carefully. Supporting: simple. Generic: buy. And language and contexts help even without the patterns."], on: ["lang"], o: {"mem":{"l":"What is really necessary?","c":["login for the shop","generic","use a library, no aggregate"],"hl":[2]}},
      f: [["lang","mem","good","generic"]], note: "core → rich model    supporting → CRUD    generic → buy", m: ["login for the shop","generic","use a library, no aggregate"] },
    { tag: "INTERVIEW", n: "“How large is an aggregate?”", h: "What do they want to hear?", 
      p: ["“As large as the rules that must hold immediately, and no larger. An order with its lines, because the total limit concerns all lines. The customer is not in it, only the id. One transaction changes one aggregate, others follow by an event. If two people work on it at the same time, a version number notices it.” Whoever answers like this has understood it from use. Many recite definitions and then draw an aggregate with half of the company in it.",
          "Further questions: “Entity or value object?” Does it matter *which* one, or only *what* it is? “What is an anemic model?” Data here, rules there. “A repository for lines?” No, only for the root. “How do you make a list with a thousand orders?” With a query, past the aggregates. “Where do you raise the event?” In the aggregate, and it is sent after the commit. “Where did DDD not help you?” Have an answer ready."],
      c: ["key","As large as its invariants. Explain with a rule from the example, not with a definition."], on: ["agg"], o: {"mem":{"l":"“How large is an aggregate?”","c":["“Does the customer belong in the order?”","which rule needs it?","none, so only the customer_id"],"hl":[2]}},
      f: [["agg","mem","good","which rule needs it?"]], note: "invariant → aggregate → transaction", m: ["“Does the customer belong in the order?”","which rule needs it?","none, so only the customer_id"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["Speak the language of the business, also in the code. Values as frozen dataclasses that check themselves. Entities with identity and methods. An aggregate guards the rules that must hold immediately, is entered only through its root, stays small, and refers to others by id. One transaction per aggregate, with a version. Repositories load whole aggregates, reports go directly. Events in the past tense tell the rest.",
          "Draw borders where words change their meaning. And invest where the business is different from others, not everywhere. With contexts you now have the seams of a large system. The next question is what to do with them: a program each with a network in between? Usually not at once. Let us first see how far one gets with a single program with real walls: the modular monolith."],
      c: ["key","Language, values, small aggregates, events, borders. In the core with care, elsewhere simple."], on: ["lang"], o: {"mem":{"l":"The rules","c":["status = 4","order.cancel() raises AlreadyPicked","the rule is in one place and readable"],"hl":[2]}},
      f: [["lang","mem","good","order.cancel() raises AlreadyPicked"]], note: "value · entity · aggregate · repository · event · context", m: ["status = 4","order.cancel() raises AlreadyPicked","the rule is in one place and readable"] },
  ],
  code: { title: 'PYTHON', name: "order_aggregate.py", src: `from dataclasses import dataclass, field
from decimal import Decimal

class DomainError(Exception): pass
class LimitExceeded(DomainError): pass
class AlreadyPicked(DomainError): pass

@dataclass(frozen=True, slots=True)
class Money:
    amount: Decimal
    currency: str = "EUR"

    def __post_init__(self):
        object.__setattr__(self, "amount", Decimal(self.amount).quantize(Decimal("0.01")))

    def __add__(self, other):
        if self.currency != other.currency:
            raise DomainError(f"{self.currency} + {other.currency}")
        return Money(self.amount + other.amount, self.currency)

    def __mul__(self, count): return Money(self.amount * count, self.currency)
    def __str__(self): return f"{self.amount} {self.currency}"

@dataclass(frozen=True, slots=True)
class Line:
    sku: str
    price: Money
    quantity: int

    def __post_init__(self):
        if self.quantity < 1: raise DomainError("quantity must be at least 1")

@dataclass(frozen=True)
class OrderCancelled:
    order_id: int
    refund: Money

@dataclass(eq=False)                                  # an entity: two orders are equal only if they are the same
class Order:
    LIMIT = Money("500")
    id: int
    customer_id: int                                  # another aggregate: only its id
    status: str = "open"
    _lines: dict[str, Line] = field(default_factory=dict)
    events: list = field(default_factory=list)

    @property
    def lines(self): return tuple(self._lines.values())

    @property
    def total(self): return sum((l.price * l.quantity for l in self.lines), Money("0"))

    def put(self, line: Line):
        before = self._lines.copy()
        self._lines[line.sku] = line
        if self.total.amount > self.LIMIT.amount:     # the rule concerns all lines together
            total, self._lines = self.total, before
            raise LimitExceeded(f"{total} is more than {self.LIMIT}")

    def pick(self): self.status = "picked"

    def cancel(self):
        if self.status == "picked":
            raise AlreadyPicked(f"order {self.id} can only be returned")
        self.status = "cancelled"
        self.events.append(OrderCancelled(self.id, self.total))

def attempt(what, *arguments):
    try: what(*arguments); return "ok"
    except DomainError as error: return f"{type(error).__name__}: {error}"

print(Money("5") == Money("5.00"), Order(1, 9) == Order(1, 9), attempt(lambda: Money("5") + Money("5", "USD")))
order = Order(17, customer_id=3)
order.put(Line("cup", Money("12.50"), 4))
print(attempt(order.put, Line("lamp", Money("99"), 5)), "| still", order.total)
print(attempt(lambda: Line("pen", Money("1"), 0)))
order.cancel()
print(order.status, order.events)
order = Order(18, 3); order.pick()
print(attempt(order.cancel))`, out: `True False DomainError: EUR + USD
LimitExceeded: 545.00 EUR is more than 500.00 EUR | still 50.00 EUR
DomainError: quantity must be at least 1
cancelled [OrderCancelled(order_id=17, refund=Money(amount=Decimal('50.00'), currency='EUR'))]
AlreadyPicked: order 18 can only be returned
` },
  codes: [{ title: 'PYTHON', name: "unit_of_work.py", src: `import copy

class Conflict(Exception): pass

class UnitOfWork:
    """In memory: works on copies, commit() checks the versions and passes the events on."""
    def __init__(self, store, handlers):
        self.store, self.handlers = store, handlers

    def __enter__(self):
        self.seen = {}
        return self

    def __exit__(self, *_): self.seen = {}                       # without commit nothing has happened

    def get(self, order_id):
        return self.seen.setdefault(order_id, copy.deepcopy(self.store[order_id]))

    def commit(self):
        events = []
        for i, order in self.seen.items():
            if self.store[i]["version"] != order["version"]:
                raise Conflict(f"order {i} was changed by somebody else")
        for i, order in self.seen.items():
            events += order.pop("events", [])
            order["version"] += 1
            self.store[i] = order
        for name, order_id in events:                            # only now, after the commit
            for handler in self.handlers.get(name, []): handler(order_id)

def cancel(order):
    order["status"] = "cancelled"
    order.setdefault("events", []).append(("OrderCancelled", order["id"]))

store = {17: {"id": 17, "status": "open", "version": 1}}
handlers = {"OrderCancelled": [lambda i: print(f"  mail: order {i} cancelled"), lambda i: print(f"  release goods of {i}")]}

with UnitOfWork(store, handlers) as uow:
    cancel(uow.get(17))                                          # forgotten commit
print("without commit:", store[17]["status"])

ann, bob = UnitOfWork(store, handlers), UnitOfWork(store, handlers)
with ann, bob:
    ann.get(17)["note"] = "gift"
    cancel(bob.get(17))
    bob.commit()
    try: ann.commit()
    except Conflict as error: print("ann:", error)
print(store[17])`, out: `without commit: open
  mail: order 17 cancelled
  release goods of 17
ann: order 17 was changed by somebody else
{'id': 17, 'status': 'cancelled', 'version': 2}
` }, { title: 'PYTHON', name: "sqlalchemy_mapping.py", norun: true, src: `from sqlalchemy import Column, ForeignKey, Integer, Numeric, String, Table
from sqlalchemy.orm import registry, relationship, sessionmaker

mapper = registry()
orders = Table("orders", mapper.metadata,
    Column("id", Integer, primary_key=True), Column("customer_id", Integer, nullable=False),
    Column("status", String(20), nullable=False), Column("version", Integer, nullable=False))
lines = Table("order_lines", mapper.metadata,
    Column("id", Integer, primary_key=True), Column("order_id", ForeignKey("orders.id")),
    Column("sku", String(40)), Column("price", Numeric(10, 2)), Column("quantity", Integer))

# the classes Order and Line know nothing of SQLAlchemy; they are mapped from outside
mapper.map_imperatively(Line, lines)
mapper.map_imperatively(Order, orders, version_id_col=orders.c.version,
    properties={"_lines": relationship(Line, cascade="all, delete-orphan", lazy="selectin")})

class SqlUnitOfWork:
    def __init__(self, sessions: sessionmaker): self.sessions = sessions
    def __enter__(self):
        self.session = self.sessions()
        self.orders = SqlOrders(self.session)
        return self
    def commit(self):
        for order in self.orders.seen:
            for event in order.events:
                self.session.add(OutboxRow.of(event))          # event and order in one transaction
            order.events.clear()
        self.session.commit()                                  # StaleDataError if somebody was faster
    def __exit__(self, *_):
        self.session.close()                                   # rolls back what was not committed

def cancel_order(uow: SqlUnitOfWork, order_id: int) -> None:
    with uow:
        uow.orders.get(order_id).cancel()
        uow.commit()` }],
  quiz: [["Two `Money(5, 'EUR')` are equal, two orders with the same content are not. Why?",["Money is a value, an order has an identity","Orders are larger","Python compares classes like this by default"],0,"Values count by content, entities by id."],["What determines the size of an aggregate?",["The number of tables","The rules that must always hold together","The size of the team"],1,"And no more than that. Others are referred to by id."],["Where does `OrderCancelled` arise, and when is it passed on?",["In the endpoint, before saving","In the mail service, after sending","In the aggregate, passed on when committing"],2,"The aggregate notes it, and the unit of work passes it on."]],
  cheat: ["Same words in talk, code and tests. Methods such as `cancel()` instead of `status = 4`.","Value: `@dataclass(frozen=True)`, equal by content, checks itself at birth.","Entity: equal by id (`eq=False`), changes through methods.","Aggregate: what must be right together. Access through the root, others by id, small.","One transaction per aggregate, with a version number against overwriting.","Repository per root, whole aggregates. Reports: a direct query. Unit of work: the bracket with commit.","Events in the past tense, noted in the aggregate, sent through the outbox.","Context: a word has one meaning. Between contexts ids, events, translators."],
}),
/* == end ddd-python == */
/* == modular-monolith == */
'modular-monolith': lesson({
  min: 32,
  learn: ["Say what a modular monolith is and what it saves you","Cut modules along the business, not along the technology","Give each module a small public interface","Keep the data of the modules apart in one database","Let modules talk by call or by event","Decide when a module should become a service"],
  met: ["Input", "Operation", "Result"],
  boxes: [["mod","Modules","layers","sales, stock, billing"],["api","Public interface","tag","what others may use"],["data","Data","database","one database, separate schemas"],["cut","Split","branch","only when there is a reason"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Everything imports everything", h: "Do we need microservices?", 
      p: ["The shop has grown to 80,000 lines. A change to the tax calculation breaks the warehouse. The tests run for forty minutes. Somebody says: “We need microservices.” The hope is that networks between the parts will bring order. But whoever cuts a tangle into eight pieces gets a tangle with a network in between: each call can now fail, transactions stop at the border, and a change needs three deployments in the right order.",
          "The tangle is not there because it is **one** program, but because it has no **walls**. There is a third way between the ball of mud and services: one program, one deployment, one database, but inside clearly separated modules with doors. That is called a **modular monolith**. For most teams it is the goal and not the way station. And if a part really has to go out some day, there is already a seam at which one can cut."],
      c: ["key","The problem is missing walls, not the single program. Walls first, network only if there is a reason."], on: ["mod"], o: {"mem":{"l":"Everything imports everything","c":["tangle cut into 8 services","a tangle with a network","slower, and harder to change"],"hl":[2]}},
      f: [["mod","mem","good","a tangle with a network"]], note: "one process, one deployment, walls inside", m: ["tangle cut into 8 services","a tangle with a network","slower, and harder to change"] },
    { tag: "CONCEPT", n: "Cut along the business", h: "What becomes a module?", 
      p: ["Many projects have folders `models/`, `views/`, `services/`, `utils/`. That sorts by technology. If you add a field to the returns, you touch all four, and in each folder everything lies side by side. The other cut is by business: `sales/`, `stock/`, `billing/`, `returns/`. In each of them is everything that belongs to it, from the endpoint to the table. A change now usually stays in one folder.",
          "The measure for this is old: **high cohesion, loose coupling**. What changes together lies together, and what lies apart knows little of each other. Candidates are the bounded contexts from the previous lesson. You can also ask the history: `git log` shows which files are often changed in the same commit. If `sales` and `billing` are always changed together, the border is in the wrong place. Five to ten modules are enough at first. Too many small ones cannot be told apart from a tangle."],
      c: ["key","Folders by business, not by technology. What changes together lies together."], on: ["mod"], o: {"mem":{"l":"Cut along the business","c":["new field for returns","by technology: 4 folders","by business: only returns/"],"hl":[2]}},
      f: [["mod","mem","good","by technology: 4 folders"]], note: "shop/sales  shop/stock  shop/billing  shop/returns", m: ["new field for returns","by technology: 4 folders","by business: only returns/"] },
    { tag: "CONCEPT", n: "A door for each module", h: "What may others use?", 
      p: ["Each module has a small **public interface**, and everything else is private. In Python that is a file `shop/stock/api.py`, or the `__init__.py`, with a few functions: `reserve(sku, count, order_id)`, `available(sku)`. Others import only from there. `from shop.stock.models import StockRow` in `sales` is forbidden, as is `shop.stock._internal`. What crosses the door is simple: ids, numbers, small frozen dataclasses. No ORM objects, for with them half the table and an open session would come along.",
          "Keep it narrow, and think of it as of an API for strangers. Every function in it is a promise. Behind the door the team may rebuild everything, change tables, exchange an algorithm, without asking anybody. Exactly that is what you buy with it. If a door has forty functions, the module is either cut wrongly, or others do work that belongs inside it."],
      c: ["key","One file is the door. Only simple data passes through. Behind it everything may be changed."], on: ["api"], o: {"mem":{"l":"A door for each module","c":["from shop.stock.models import StockRow","reaches past the door","from shop.stock.api import reserve"],"hl":[2]}},
      f: [["api","mem","good","reaches past the door"]], note: "shop/stock/api.py: reserve(sku, count, order_id) -> Reservation", m: ["from shop.stock.models import StockRow","reaches past the door","from shop.stock.api import reserve"] },
    { tag: "PROBLEM", n: "Python has no walls", h: "Who prevents a forbidden import?", 
      p: ["Java has `package-private` and modules. In Python everything can import everything; an underscore is only a request. In a hurry somebody writes `from shop.stock.models import StockRow`, it works, and the wall has a hole. So the check has to come from outside: **import-linter** in CI. With a contract of the type *forbidden* or *protected* you say that only `shop.stock` itself may import `shop.stock.models`. With *independence* you say that modules do not know each other at all.",
          "Another tool is **Tach**, in which each module declares its dependencies and its interface. In an old project you will have hundreds of violations on the first day. Write them down as exceptions, let the build break only for **new** ones, and shorten the list a little every week. The second thing that has to be forbidden are circles: if `sales` imports `billing` and the other way round, they are in truth one module with two names."],
      c: ["warn","An underscore is a request. Only a check in CI makes a wall out of it. And no circles."], bad: ["api"], o: {"mem":{"l":"Python has no walls","c":["sales imports billing, billing imports sales","a circle","neither can be understood or taken out alone"],"hl":[2]}},
      f: [["api","mem","bad","a circle"]], note: "[importlinter:contract:stock]  type = protected", m: ["sales imports billing, billing imports sales","a circle","neither can be understood or taken out alone"] },
    { tag: "CONCEPT", n: "Data has walls as well", h: "May sales look into the stock table?", 
      p: ["The door is of no use if somebody goes through the cellar: `SELECT … FROM orders JOIN stock_items` in the sales module. Now sales depends on the columns of the warehouse, and no linter for imports sees it. So the rule is: each table belongs to **exactly one** module, and only this one reads and writes it. In PostgreSQL each module gets its own **schema**, `sales.orders`, `stock.items`, and if you are strict, its own role that may see only this one. Then the database itself guards the wall.",
          "Foreign keys across the border are debatable. They protect against rubbish, but tie the modules together, also when deleting and moving. Many leave them out and store only the number. And reports that need everything? They get their own way: a view that the module offers officially, or a read model that is filled by events. What they must not do is become an excuse for joins everywhere."],
      c: ["key","Each table has one owner. One schema per module, guarded by roles. No joins across the border."], on: ["data"], o: {"mem":{"l":"Data has walls as well","c":["JOIN stock.items in the sales module","tied to foreign columns","ask through stock.api instead"],"hl":[2]}},
      f: [["data","mem","good","tied to foreign columns"]], note: "CREATE SCHEMA stock;  GRANT USAGE ON SCHEMA stock TO stock_role;", m: ["JOIN stock.items in the sales module","tied to foreign columns","ask through stock.api instead"] },
    { tag: "CONCEPT", n: "Call or event", h: "How do modules talk with each other?", 
      p: ["A **direct call** through the door is the simplest: `stock.api.reserve(…)`. It is quick, has an answer, and can stand in the same transaction. Use it if you need the answer to go on. But it makes the caller dependent: sales has to know stock. If placing an order calls stock, billing, mail and statistics, sales knows everybody.",
          "With an **event** it is the other way round: sales announces `OrderPlaced`, and whoever is interested listens. Sales knows nobody any more. For that you do not need a broker; a dictionary of event types and functions in the same process is enough. The rule for choosing: do I need the answer, and is it part of my process? Call. Is it a consequence that others care about? Event. A circle between two modules can almost always be broken by turning one of the two calls into an event."],
      c: ["key","Need the answer: call. Consequence for others: event. An event in the same process needs no broker."], on: ["api"], o: {"mem":{"l":"Call or event","c":["sales calls billing, billing calls sales","circle","sales announces OrderPlaced, billing listens"],"hl":[2]}},
      f: [["api","mem","good","circle"]], note: "bus.publish(OrderPlaced(order_id=17))", m: ["sales calls billing, billing calls sales","circle","sales announces OrderPlaced, billing listens"],
      table: [["Question","Call","Event"],["answer needed","yes","no"],["who knows whom","caller knows callee","listener knows the event"],["if it fails","caller fails too","repeat later"]] },
    { tag: "PROBLEM", n: "Same transaction or not?", h: "What happens if a listener fails?", 
      p: ["An event in the same process is delivered at once, within the same transaction. That is comfortable: if the billing fails, the order is rolled back as well. But it also means that a mistake in the statistics prevents orders, and that all of them have to be quick. So one distinguishes. What must hold together immediately goes into the same transaction, and there should be very little of it. The rest runs afterwards.",
          "For the rest you use the **outbox** also within the monolith: the event is written into a table with the order, and a worker calls the listeners. If one fails, it alone is repeated. This has a second advantage: the listeners already live with delay and repetition. If a module later goes out as a service, nothing changes for them, except that the event now travels through a broker. Whoever has shared transactions across all modules cannot cut later."],
      c: ["warn","Listeners in the same transaction: one error stops all. Use the outbox for everything that may come a second later."], bad: ["data"], o: {"mem":{"l":"Same transaction or not?","c":["statistics fails","same transaction: the order is refused","outbox: the order stands, statistics is repeated"],"hl":[2]}},
      f: [["data","mem","bad","same transaction: the order is refused"]], note: "INSERT INTO outbox (type, body) VALUES ('OrderPlaced', …)", m: ["statistics fails","same transaction: the order is refused","outbox: the order stands, statistics is repeated"] },
    { tag: "SOLUTION", n: "Tests and teams", h: "What do you gain in daily work?", 
      p: ["Each module can be tested alone: `pytest shop/stock`, with fakes for the doors of the others. In CI you run only the modules that were changed, and those that depend on them, since the graph of imports is known. The forty minutes become five. In addition there are some tests through the whole program, since it is *one* program and starts in seconds: no eight containers, no contract tests between services.",
          "For people it means: a module has an owner, noted in `CODEOWNERS`. A new colleague learns `returns/`, not 80,000 lines. A refactoring across a door is one commit, checked by the type checker, and either deployed completely or not at all. In a landscape of services the same would be a project with four deployments, two of them with both versions at the same time. This ease of moving borders is the biggest advantage, for you will draw some wrongly at the beginning."],
      c: ["key","Tests per module, one owner per module, and borders can be moved with one commit."], on: ["mod"], o: {"mem":{"l":"Tests and teams","c":["border drawn in the wrong place","monolith: a refactoring","services: a project of several weeks"],"hl":[2]}},
      f: [["mod","mem","good","monolith: a refactoring"]], note: "pytest shop/stock shop/sales   # only the changed ones and their dependents", m: ["border drawn in the wrong place","monolith: a refactoring","services: a project of several weeks"] },
    { tag: "TRADE-OFF", n: "Monolith, modules or services?", h: "What does the network cost?", 
      p: ["Services solve two problems very well: **teams** that want to deploy independently, and **parts** that need something quite different, such as a GPU, a hundred times more machines, or their own security zone. In return you pay with the network: calls take milliseconds instead of nanoseconds and can fail, there are no transactions across them, you need tracing, contracts, versions, and somebody on call for eight things instead of one.",
          "A rule of thumb: with fewer than perhaps thirty developers the coordination is not the bottleneck, and one program is faster in every respect. The well-known large shops ran for years as monoliths with hundreds of developers, but with strict walls. Do not ask “which is modern?”, but “which pain do we have?”. If the deployment takes long, make the tests quicker. If one part needs more machines, start the same program several times with different roles, for example as web and as worker."],
      c: ["key","Services for independent teams and very different needs. Otherwise the network costs more than it brings."], on: ["cut"], o: {"mem":{"l":"Monolith, modules or services?","c":["“the export needs a lot of CPU”","same program, started as a worker","no service necessary"],"hl":[2]}},
      f: [["cut","mem","good","same program, started as a worker"]], note: "python -m shop web   ·   python -m shop worker", m: ["“the export needs a lot of CPU”","same program, started as a worker","no service necessary"], hub: [["java","monolith-to-microservices"],["sys","microservices"]] },
    { tag: "SOLUTION", n: "Taking out one part", h: "How do you make a service out of a module?", 
      p: ["Suppose the picture processing really must go out. With a modular monolith most of it is done: the door is there, the data are separate, others listen to events. First check that nobody goes round the door. Then replace the implementation behind the door: `images/api.py` now makes an HTTP call instead of a function call, with a time limit, repetition and an answer for the case of failure. The callers notice nothing, except that it may fail.",
          "Then move the data: copy, write to both, compare, switch over. Do it for a part of the traffic first, controlled by a switch, and keep the way back open. This gradual replacement is known as the **strangler fig** pattern, after a plant that grows round a tree until it can stand alone. Take out *one* part, live with it for some months, and only then decide about the next. Most teams stop after one or two."],
      c: ["key","Exchange the implementation behind the door, then the data, step by step with a way back. One part at a time."], on: ["cut"], o: {"mem":{"l":"Taking out one part","c":["images.api.resize(…)","function becomes an HTTP call","the callers stay the same, but can now get a time-out"],"hl":[2]}},
      f: [["cut","mem","good","function becomes an HTTP call"]], note: "if flag(\"images-service\"): return client.resize(…)   else: return local.resize(…)", m: ["images.api.resize(…)","function becomes an HTTP call","the callers stay the same, but can now get a time-out"] },
    { tag: "CASE", n: "The first week", h: "How do you begin in an existing project?", 
      p: ["Do not start with moving files, but with looking. Draw the import graph: import-linter has an interface for this in the browser, and a short script with `ast` does it too. Look in the history for files that are changed together. Then draw the modules you would like to have on paper, with the people from the business beside you. Usually two or three are clear and the rest is mud. Begin with the clearest one, which has the fewest connections.",
          "Make a folder for it, move the code, and leave the old import paths as forwarding for a while. Write `api.py` with exactly what others use today. Add the contract to the linter, with the present violations as exceptions. After a week you have one real module, a check that protects it, and an example for the others. That is worth more than a plan for all eight. The rest you do while working on it anyway: whoever touches something puts it in the right place."],
      c: ["key","One module, one door, one check. Then the next, along the work that is due anyway."], on: ["mod"], o: {"mem":{"l":"The first week","c":["340 violations on the first day","noted as exceptions","no new ones, and every week a few less"],"hl":[2]}},
      f: [["mod","mem","good","noted as exceptions"]], note: "ignored_imports = shop.sales.views -> shop.stock.models   # to be removed", m: ["340 violations on the first day","noted as exceptions","no new ones, and every week a few less"] },
    { tag: "INTERVIEW", n: "“Would you start with microservices?”", h: "What convinces?", 
      p: ["“No, with a modular monolith. At the beginning nobody knows the right borders, and in one program I can move them with a refactoring. I cut by business, each module gets a small door and its own schema, and a linter guards both. Modules talk by call if they need an answer, otherwise by event. If a part has a real reason, a different load or its own team, I take it out, as the seam is there.” This shows judgement instead of fashion.",
          "Further questions: “How do you prevent a tangle in Python?” import-linter or Tach in CI. “Shared tables?” No, one owner. “How do you do reports?” View or read model. “What about `utils`?” Small and without business; what contains business belongs in a module. “What is a distributed monolith?” Services that can only be deployed together: the disadvantages of both. “When a service?” Name two real reasons."],
      c: ["key","Modules first, services with a reason. Borders are cheaper to move inside one program."], on: ["cut"], o: {"mem":{"l":"“Would you start with microservices?”","c":["“What is a distributed monolith?”","8 services, deployed only together","costs of both, benefits of neither"],"hl":[2]}},
      f: [["cut","mem","good","8 services, deployed only together"]], note: "reason for a service: own team or quite different needs", m: ["“What is a distributed monolith?”","8 services, deployed only together","costs of both, benefits of neither"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["One program with walls. Modules follow the business, and what changes together lies together. Each has a small door through which only simple data goes. Each table has one owner. Call if you need the answer, event if others are interested, and outbox for what may come later. A linter in CI guards the walls, because Python does not. No circles.",
          "Take out a service only for a reason that you can name, and then one at a time. As soon as you do, or as soon as you call the payment provider, something new comes into play: the other side may be slow, or not answer at all. In one process a function call simply works. Over the network each call needs an answer to the question “and if not?”. That is the next lesson, resilience."],
      c: ["key","Walls first. Doors, owners for data, events, a linter. The network only when there is a reason."], on: ["mod"], o: {"mem":{"l":"The rules","c":["80,000 lines, everything knows everything","six modules with doors","a change stays in one folder"],"hl":[2]}},
      f: [["mod","mem","good","six modules with doors"]], note: "cohesion inside, few and small doors outside", m: ["80,000 lines, everything knows everything","six modules with doors","a change stays in one folder"] },
  ],
  code: { title: 'PYTHON', name: "walls.py", src: `import ast
from itertools import combinations

FILES = {
    "shop.sales.api": "from shop.stock.api import reserve\\nfrom shop.billing.api import invoice",
    "shop.sales.report": "from shop.stock.models import StockRow",
    "shop.stock.api": "from shop.stock.models import StockRow",
    "shop.stock.models": "",
    "shop.billing.api": "from shop.sales.api import get_order",
}
EXCEPTIONS = {("shop.sales.report", "shop.stock.models")}                 # known since the first day

def module(name): return name.split(".")[1]

def imports(source):
    return [n.module for n in ast.walk(ast.parse(source)) if isinstance(n, ast.ImportFrom)]

def past_the_door(files):
    """Another module may only use <module>.api and the shared events."""
    for name, source in files.items():
        for target in imports(source):
            if module(name) != module(target) and not target.endswith((".api", "shop.events")):
                yield name, target

def circles(files):
    edges = {(module(a), module(b)) for a, source in files.items() for b in imports(source) if module(a) != module(b)}
    return sorted((a, b) for a, b in edges if (b, a) in edges and a < b)

found = set(past_the_door(FILES))
print("past the door:", len(found), "| new ones:", sorted(found - EXCEPTIONS))
print("circles:", circles(FILES))

FILES["shop.billing.api"] = ""                                             # billing now listens to an event
FILES["shop.sales.api"] = "from shop.stock.api import reserve\\nfrom shop.events import publish"
FILES["shop.billing.listeners"] = "from shop.events import OrderPlaced"
FILES["shop.sales.offer"] = "from shop.stock.models import StockRow"       # somebody in a hurry
print("circles:", circles(FILES), "| new ones:", sorted(set(past_the_door(FILES)) - EXCEPTIONS))

COMMITS = [{"sales", "stock"}, {"billing"}, {"sales", "billing"}, {"stock"}, {"sales", "stock"}, {"returns", "sales"}, {"sales", "stock"}]
for a, b in combinations(["billing", "returns", "sales", "stock"], 2):
    together = sum({a, b} <= c for c in COMMITS)
    either = sum(bool({a, b} & c) for c in COMMITS)
    if together / either >= 0.4:
        print(f"{a} and {b}: changed together in {together} of {either} commits. Is the border right?")`, out: `past the door: 1 | new ones: []
circles: [('billing', 'sales')]
circles: [] | new ones: [('shop.sales.offer', 'shop.stock.models')]
sales and stock: changed together in 3 of 6 commits. Is the border right?
` },
  codes: [{ title: 'PYTHON', name: "event_bus.py", src: `from collections import defaultdict
from dataclasses import dataclass

@dataclass(frozen=True)
class OrderPlaced:
    order_id: int
    lines: tuple[tuple[str, int], ...]

class Bus:
    """Same process. now=True: within the transaction. Otherwise through the outbox, repeated one by one."""
    def __init__(self):
        self.now, self.later, self.outbox = defaultdict(list), defaultdict(list), []

    def on(self, event_type, now=False):
        def register(function):
            (self.now if now else self.later)[event_type].append(function)
            return function
        return register

    def publish(self, event):
        for listener in self.now[type(event)]: listener(event)            # an error here stops the order
        self.outbox += [(listener, event) for listener in self.later[type(event)]]

    def work(self):
        still_open = []
        for listener, event in self.outbox:
            try: listener(event)
            except Exception as error:
                print(f"  {listener.__name__}: {error!r}, again later")
                still_open.append((listener, event))
        self.outbox = still_open

bus, stock, invoices, statistics_down = Bus(), {"cup": 5}, [], True

@bus.on(OrderPlaced, now=True)
def reserve(event):                                                       # stock: must hold immediately
    for sku, count in event.lines:
        if stock[sku] < count: raise ValueError(f"only {stock[sku]} × {sku}")
        stock[sku] -= count

@bus.on(OrderPlaced)
def write_invoice(event): invoices.append(event.order_id)

@bus.on(OrderPlaced)
def statistics(event):
    if statistics_down: raise ConnectionError("statistics")

def place_order(order_id, *lines):                                        # sales knows none of the three
    try: bus.publish(OrderPlaced(order_id, lines))
    except ValueError as error: return f"order {order_id} refused: {error}"
    return f"order {order_id} placed"

print(place_order(17, ("cup", 3)))
print(place_order(18, ("cup", 3)))
bus.work()
statistics_down = False
bus.work()
print("stock", stock, "| invoices", invoices, "| still open", len(bus.outbox))`, out: `order 17 placed
order 18 refused: only 2 × cup
  statistics: ConnectionError('statistics'), again later
stock {'cup': 2} | invoices [17] | still open 0
` }, { title: 'PYTHON', name: "contracts.py", norun: true, src: `# pyproject.toml, checked in CI with:  lint-imports
"""
[tool.importlinter]
root_package = "shop"

[[tool.importlinter.contracts]]
name = "Stock is entered only through its door"
type = "forbidden"
source_modules = ["shop.sales", "shop.billing", "shop.returns"]
forbidden_modules = ["shop.stock.models", "shop.stock.service"]
allow_indirect_imports = true
ignored_imports = ["shop.sales.report -> shop.stock.models"]       # from the first day, to be removed

[[tool.importlinter.contracts]]
name = "Billing and returns do not know each other"
type = "independence"
modules = ["shop.billing", "shop.returns"]

[[tool.importlinter.contracts]]
name = "Inside a module: imports point inwards"
type = "layers"
containers = ["shop.sales", "shop.stock", "shop.billing"]
layers = ["entrypoints", "adapters", "usecases", "domain"]
"""

# shop/stock/api.py: the door. Everything else in shop/stock is private.
from dataclasses import dataclass

@dataclass(frozen=True)
class Reservation:                                                # no ORM object leaves the module
    id: int
    sku: str
    count: int

def reserve(session, sku: str, count: int, order_id: int) -> Reservation:
    from shop.stock.service import reserve_items
    row = reserve_items(session, sku, count, order_id)
    return Reservation(row.id, row.sku, row.count)` }],
  quiz: [["How do you cut a modular monolith?",["By technology: models, views, services","By business: sales, stock, billing","By size: 1000 lines each"],1,"What changes together lies together."],["Sales needs the stock of an article. Which way is right?",["A JOIN with the table of the stock module","Import `shop.stock.models`","Call `shop.stock.api.available(sku)`"],2,"Only through the door, and each table has one owner."],["When is a service of its own justified?",["If a team wants to deploy independently, or a part has quite different needs","If the program has more than 10,000 lines","If two modules call each other"],0,"Otherwise the network costs more than it brings."]],
  cheat: ["One program, one deployment, walls inside. Cut by business, not by technology.","Door: `module/api.py`, a few functions, only ids and frozen dataclasses. Everything else is private.","Guard it: import-linter (forbidden, protected, independence, layers) or Tach in CI. No circles.","Data: each table has one owner, one schema per module, no joins across the border.","Answer needed: call. Consequence for others: event, in the same process or through the outbox.","Old project: note violations as exceptions, allow no new ones, one module after the other.","Service only with a reason: own team or quite different needs. More CPU: the same program as a worker.","Taking out: exchange what is behind the door, move the data, with a switch and a way back."],
}),
/* == end modular-monolith == */
/* == resilience-python == */
'resilience-python': lesson({
  min: 36,
  learn: ["Give each call over the network a time limit, and a whole request a budget","Repeat only what can be repeated, with growing pauses and jitter","Explain retry storms and prevent them","Open a circuit breaker when the other side is down","Limit parallel calls with bulkheads","Decide what happens without the other side: fallbacks"],
  met: ["Input", "Operation", "Result"],
  boxes: [["call","The call","server","to the payment provider"],["time","Time limits","clock","per attempt and in total"],["retry","Retries","refresh","pause, jitter, budget"],["break","Breaker, bulkhead","shield","protect yourself and them"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "One slow service", h: "Why is the whole shop down?", 
      p: ["Friday evening. The service for product recommendations gets slow: 30 seconds instead of 50 milliseconds. Nobody needs it, really. But each product page calls it and waits. The 40 threads of the web server are all waiting after a few seconds. Now the payment page does not answer either, nor the health check, and the orchestrator restarts the machines. One unimportant thing has taken down everything.",
          "A service that is *down* is harmless, since the error comes at once. A **slow** one is dangerous, for it uses up your threads, connections and patience. Over the network each call can be slow, fail, or succeed without you learning of it. **Resilience** means deciding beforehand what happens then. There are a handful of tools for it: time limit, retry, circuit breaker, bulkhead, fallback. Each solves one problem and creates another one. This lesson shows both."],
      c: ["key","Slow is worse than broken. Without a limit an unimportant service takes down the important ones."], on: ["call"], o: {"mem":{"l":"One slow service","c":["recommendations take 30 s","40 threads are waiting","even the payment page does not answer"],"hl":[2]}},
      f: [["call","mem","good","40 threads are waiting"]], note: "requests.get(url)   # waits without end", m: ["recommendations take 30 s","40 threads are waiting","even the payment page does not answer"] },
    { tag: "CONCEPT", n: "Time limits", h: "How long do you wait at most?", 
      p: ["Every call over the network gets a time limit. `requests` has none by default, `httpx` five seconds. There are several: *connect* for setting up the connection, *read* for the pause between two pieces of data, *pool* for waiting for a free connection. An important detail: a read timeout of 5 seconds does **not** limit the whole duration. A server that sends one byte every four seconds keeps you for hours. The whole is limited by `asyncio.timeout(3)` around it.",
          "Which number? Look at the measured times: if 99 percent of the answers come within 400 milliseconds, one second is generous and 30 is absurd. Ask from the other side too: how long will the customer wait? Connecting is quick or does not work at all, so take one second or less. Database, cache and locks need limits as well: `statement_timeout`, `socket_timeout`, `lock.acquire(timeout=…)`. Whatever waits without a limit will one day wait for ever."],
      c: ["key","A limit for each call, derived from measured times. A read timeout does not limit the total duration."], on: ["time"], o: {"mem":{"l":"Time limits","c":["one byte every 4 s, read timeout 5 s","never reached","asyncio.timeout(3) around it ends it"],"hl":[2]}},
      f: [["time","mem","good","never reached"]], note: "httpx.AsyncClient(timeout=httpx.Timeout(2, connect=0.5))", m: ["one byte every 4 s, read timeout 5 s","never reached","asyncio.timeout(3) around it ends it"] },
    { tag: "CONCEPT", n: "A budget for the request", h: "What if five calls each take two seconds?", 
      p: ["Your page has promised an answer within three seconds. It makes four calls, each with a limit of two seconds and up to three attempts. In the worst case that is 24 seconds, and the customer has been gone for a long time. You work for somebody who no longer exists. So one gives the *request* a **deadline**: a point in time that is set at the beginning and passed on. Each call gets the smaller of its own limit and the rest of the time.",
          "If the rest is too small, do not even begin. In asyncio `asyncio.timeout_at(deadline)` does this for a whole block, and nested limits work as you would expect: the nearest one wins. Between services pass the rest on in a header, so that the next one does not go on calculating either; gRPC does this by itself. A deadline is a **point in time** and not a duration, for a duration begins anew with each step, and that is exactly the mistake."],
      c: ["key","One point in time for the whole request. Each step gets only what is left."], on: ["time"], o: {"mem":{"l":"A budget for the request","c":["3 s promised, 2.6 s used up","the next call has a limit of 2 s","it gets 0.4 s, or is not begun"],"hl":[2]}},
      f: [["time","mem","good","the next call has a limit of 2 s"]], note: "async with asyncio.timeout_at(deadline): …", m: ["3 s promised, 2.6 s used up","the next call has a limit of 2 s","it gets 0.4 s, or is not begun"] },
    { tag: "CONCEPT", n: "Repeating", h: "Which errors do you try again?", 
      p: ["Many errors pass: a connection that was cut, 503 during a deployment, 429 with too many requests. A second attempt often works. Others do not pass: 400, 401, 404, 422 are the same on the tenth attempt. So repeat only what **can** pass. And only what **may** be done twice: after a timeout you do not know whether the payment went through. `GET`, `PUT`, `DELETE` are idempotent, `POST` is only with an idempotency key.",
          "Between the attempts there must be a pause that grows: 0.2, 0.4, 0.8 seconds, *exponential backoff*. If the server says `Retry-After`, obey. And limit both the number of attempts, usually three, and the total time. In Python **tenacity** is widespread, **stamina** sits on top of it with good defaults: it demands that you name the exceptions, adds jitter, and limits attempts and time. Write no loop of your own with `except Exception`: it would also repeat your own bugs."],
      c: ["key","Only what can pass, and only what may happen twice. Growing pauses, few attempts, a total limit."], on: ["retry"], o: {"mem":{"l":"Repeating","c":["422 invalid address","three attempts, three times the same","do not repeat"],"hl":[2]}},
      f: [["retry","mem","good","three attempts, three times the same"]], note: "@stamina.retry(on=httpx.TransportError, attempts=3, timeout=5)", m: ["422 invalid address","three attempts, three times the same","do not repeat"],
      table: [["Answer","Again?"],["connection refused, 502, 503","yes"],["429","yes, after Retry-After"],["timeout","only if idempotent"],["400, 401, 404, 422","no"]] },
    { tag: "PROBLEM", n: "The retry storm", h: "Why does repeating make it worse?", 
      p: ["The payment service manages 1000 requests per second and gets 900. It stumbles for a second. All 900 fail and come again, together with the 900 new ones: 1800. It collapses, everybody repeats three times, and now it gets 3600. Even when the original cause is long gone, it does not get up again, because the repetitions alone are too many. This is called a **retry storm**. It gets really bad with several layers: if three services in a row repeat three times each, the last one gets 27 requests out of one.",
          "Three things help. **Jitter**: a random pause between zero and the calculated value, so that not everybody returns at the same instant. **Repeat in one place only**, best at the outermost or directly at the unreliable call, not in every layer. And a **budget**: at most ten percent additional requests through repetition. If this is used up, errors are passed on at once. In quiet times you repeat, in a storm you do not."],
      c: ["warn","Three layers with three attempts each make 27 requests. Jitter, one place, and a budget."], bad: ["retry"], o: {"mem":{"l":"The retry storm","c":["900 per second, all fail","three attempts each","3600 per second at a service that manages 1000"],"hl":[2]}},
      f: [["retry","mem","bad","three attempts each"]], note: "pause = random.uniform(0, min(cap, base * 2 ** attempt))", m: ["900 per second, all fail","three attempts each","3600 per second at a service that manages 1000"] },
    { tag: "CONCEPT", n: "The circuit breaker", h: "When do you stop trying?", 
      p: ["If the last 20 calls have all failed, the 21st will hardly work. Still, each one waits for two seconds until its limit. A **circuit breaker** remembers how it went. *Closed*: everything passes through, errors are counted. If there are too many, it goes to *open*: all calls fail **at once**, without touching the network. After a pause it becomes *half open*: one single call is let through as a test. If it works, it closes again; otherwise it stays open for another pause.",
          "It protects both sides: you, because nobody waits any longer, and the other service, which gets peace to recover. It needs one breaker per target, not one for everything, and it must count the right things: timeouts and 5xx, but not a 404, which is a perfectly good answer. In Python there are *pybreaker* and *purgatory*. Each process has its own state, and that is mostly good enough. And without an idea of what to do when it is open, it is only a faster way to an error."],
      c: ["key","Closed, open, half open. Fail at once instead of waiting, and leave the other side in peace."], on: ["break"], o: {"mem":{"l":"The circuit breaker","c":["20 failures in a row","open for 30 s","errors in microseconds, then one test call"],"hl":[2]}},
      f: [["break","mem","good","open for 30 s"]], note: "breaker = CircuitBreaker(fail_max=5, reset_timeout=30)", m: ["20 failures in a row","open for 30 s","errors in microseconds, then one test call"], hub: [["sys","circuit-breakers"]] },
    { tag: "CONCEPT", n: "Bulkheads", h: "How do you keep a leak in one compartment?", 
      p: ["A ship has bulkheads so that a leak fills only one chamber. In your program that means: each foreign service gets only a **limited share** of your resources. If at most ten calls at a time may go to the recommendations, then 30 of 40 threads remain for everything else, however slow it is. In asyncio that is a `Semaphore(10)`, with threads an own `ThreadPoolExecutor(10)`, for connections `httpx.Limits(max_connections=10)`.",
          "What happens with the eleventh? If it waits for a free place without a limit, you have only moved the queue. So wait briefly or not at all: “full, no recommendations today”. The same thought in the large: own database pools for the website and for reports, own workers for slow tasks, own machines for the payment. And at the entrance: whoever has more requests than they can process should refuse some with 503, quickly, instead of answering all of them too late. This is *load shedding*."],
      c: ["key","A limited share for each target, and the overflow is refused quickly instead of queued."], on: ["break"], o: {"mem":{"l":"Bulkheads","c":["recommendations hang, limit 10","10 threads are stuck","30 still serve everything else"],"hl":[2]}},
      f: [["break","mem","good","10 threads are stuck"]], note: "slots = asyncio.Semaphore(10)", m: ["recommendations hang, limit 10","10 threads are stuck","30 still serve everything else"] },
    { tag: "SOLUTION", n: "Fallbacks", h: "What do you show instead?", 
      p: ["All the tools so far make the error come quickly. The most important question remains: **what then?** That is not a technical decision. Recommendations: leave them out, or show the bestsellers from the cache. Exchange rate: the one from an hour ago, with a note. Stock: “available, delivery time will be confirmed”. Payment: accept the order and collect the money later through a queue; perhaps, if the business carries the risk. For some things there is no substitute, and then an honest error message is the right one.",
          "Discuss it beforehand and write it beside the call. Two warnings. A fallback that is never executed does not work in an emergency, so test it, best in operation as well, by switching the service off on purpose. And it must not be more difficult than the original: if the cache is down and everybody goes to the database instead, that is down next. And say in the log and in the metrics that you are running on the fallback, otherwise nobody notices for three weeks."],
      c: ["key","Decide beforehand with the business: leave out, old value, later, or honest error. And test it."], on: ["call"], o: {"mem":{"l":"Fallbacks","c":["exchange rate service down","rate of one hour ago","the shop goes on selling, a metric reports it"],"hl":[2]}},
      f: [["call","mem","good","rate of one hour ago"]], note: "except Unavailable: return cache.last_known(\"USD\"), \"stale\"", m: ["exchange rate service down","rate of one hour ago","the shop goes on selling, a metric reports it"] },
    { tag: "CONCEPT", n: "The right order", h: "How are the parts put together?", 
      p: ["From the outside to the inside: fallback, total time limit, retry, circuit breaker, bulkhead, time limit per attempt, call. Read it as a sentence: “Within three seconds try it up to three times, if the breaker allows it and a place is free, at most one second each; and if all that fails, take the substitute.” The breaker sits **inside** the retry, so it counts each attempt, and when it opens, the retry must stop at once: an open breaker is not an error that is worth repeating.",
          "The time limit per attempt must be inside the retry, or else there is only one attempt. The total limit outside, or else there is none. Put all this into **one** client class per foreign service: `PaymentClient` with `charge`, and nobody outside sees the parts. That is the adapter from the first lesson of this module. Then the settings are in one place, and a test can check them: what happens with 503, 503, 200? With a timeout? With 422?"],
      c: ["key","Fallback( total limit( retry( breaker( bulkhead( limit per attempt( call )))))). All in one client class."], on: ["retry"], o: {"mem":{"l":"The right order","c":["3 s in total, 1 s per attempt","first one hangs, second one 503, third one works","an answer after 1.5 s"],"hl":[2]}},
      f: [["retry","mem","good","first one hangs, second one 503, third one works"]], note: "an open breaker ends the retry immediately", m: ["3 s in total, 1 s per attempt","first one hangs, second one 503, third one works","an answer after 1.5 s"] },
    { tag: "PROBLEM", n: "What does not need repetition", h: "Is a direct call right at all?", 
      p: ["The best call over the network is the one that you do not make within the request. The confirmation mail does not have to be sent before the customer gets an answer: into a queue, which repeats it for hours if necessary. Product data from the other service can be kept as a copy of your own, updated by events; then the other one may be down for a day. Three calls that do not depend on each other run at the same time with `asyncio.gather`, so that the slowest counts and not the sum.",
          "Also look at the chain. If your answer needs five services in a row that each work 99.9 percent of the time, you are at 99.5 at best: 3.6 hours a month. No retry changes this fundamentally. Fewer dependencies do. For each one ask: do we need the answer *now*? Do we need it *fresh*? Do we need it *at all*? With each “no” a source of failures disappears, and with it the need for all the tools above."],
      c: ["warn","First ask whether the call has to be in the request. A queue, a copy of the data, or leaving it out beats every retry."], bad: ["call"], o: {"mem":{"l":"What does not need repetition","c":["5 services in a row, 99.9 % each","0.999 ** 5","99.5 %: 3.6 hours a month"],"hl":[2]}},
      f: [["call","mem","bad","0.999 ** 5"]], note: "now? fresh? at all?", m: ["5 services in a row, 99.9 % each","0.999 ** 5","99.5 %: 3.6 hours a month"] },
    { tag: "TRADE-OFF", n: "Library, proxy or your own?", h: "Where do these rules live?", 
      p: ["In the **code**, with tenacity or stamina, a breaker library and semaphores, they know the meaning: this call may be repeated, that one not, and this is the substitute. A **service mesh** such as Istio or Linkerd puts a proxy beside each service, which sets time limits, repeats, and opens breakers, for all languages in the same way. But it knows only status codes and no fallbacks. If both repeat, they multiply. Decide which layer does it.",
          "For the start little is enough: time limits everywhere, retry with jitter for idempotent calls, a semaphore for the unimportant ones, and an idea of what happens on failure. That covers most of it. A circuit breaker pays off when you have many calls to a target that fails for minutes. Every setting is a guess until you have measured and tried it. Slow the service down on purpose in the test environment, by three seconds, and look at what happens. *Toxiproxy* is made for this."],
      c: ["key","Limits, retry with jitter, semaphore, fallback in the code. A mesh as an addition, but only one of them repeats."], on: ["break"], o: {"mem":{"l":"Library, proxy or your own?","c":["mesh repeats 3 times, code repeats 3 times","multiplied","9 requests out of one"],"hl":[2]}},
      f: [["break","mem","good","multiplied"]], note: "toxiproxy: 3 s delay → does the shop survive?", m: ["mesh repeats 3 times, code repeats 3 times","multiplied","9 requests out of one"] },
    { tag: "INTERVIEW", n: "“A foreign service is slow. What do you do?”", h: "In which order do you answer?", 
      p: ["“First a time limit, as slow is worse than broken. Then limited parallel calls, so that it cannot take all my threads. Then retry, but only for errors that pass and calls that may run twice, with jitter and a budget. If it stays down, a circuit breaker, so that nobody waits. And with the business I clarify what we show instead. But before that I would ask whether the call has to be in the request at all.” The last sentence is the one that distinguishes you.",
          "Further questions: “Why jitter?” Otherwise all come back at the same moment. “What does a read timeout limit?” The pause between data, not the total. “What does half open mean?” One test call. “Where is the breaker, inside or outside of the retry?” Inside. “How do you find the numbers?” Measured percentiles and the patience of the customer. “How do you test it?” Fake server with delays and errors, and in the test environment a proxy that breaks things."],
      c: ["key","Limit, bulkhead, retry with jitter, breaker, fallback. And first: does the call have to be here?"], on: ["call"], o: {"mem":{"l":"“A foreign service is slow. What do you do?”","c":["“Where does the time go?”","attempts × limit + pauses","name the total, not only the parts"],"hl":[2]}},
      f: [["call","mem","good","attempts × limit + pauses"]], note: "worst case = attempts × timeout + Σ pauses", m: ["“Where does the time go?”","attempts × limit + pauses","name the total, not only the parts"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["Each call has a time limit, each request a deadline. Repeat only what can pass and may happen twice, with growing random pauses, in one place, and with a budget. Limit how much a foreign service may take from you. If it is down, stop asking for a while. And decide beforehand what the customer then sees. All this in one client class per service, with tests for the bad cases.",
          "Better than all this is one dependency less. What none of these tools solves: a process over several services that fails halfway. Order stored, money collected, and the warehouse says no. A retry does not help there, and a database transaction does not reach over the border. You need the outbox, compensation, and receivers that tolerate doubles. That is the next lesson."],
      c: ["key","Limit, repeat, protect, replace. And leave out what does not have to be there."], on: ["break"], o: {"mem":{"l":"The rules","c":["recommendations hang on Friday evening","limit 0.5 s, 10 places, bestsellers","the customers notice nothing"],"hl":[2]}},
      f: [["break","mem","good","limit 0.5 s, 10 places, bestsellers"]], note: "fallback(limit(retry(breaker(bulkhead(call)))))", m: ["recommendations hang on Friday evening","limit 0.5 s, 10 places, bestsellers","the customers notice nothing"] },
  ],
  code: { title: 'PYTHON', name: "breaker.py", src: `import random

class Unavailable(Exception): pass
class Open(Unavailable): pass

class Breaker:
    def __init__(self, clock, fail_max=3, pause=30):
        self.clock, self.fail_max, self.pause = clock, fail_max, pause
        self.failures, self.opened = 0, None

    @property
    def state(self):
        if self.opened is None: return "closed"
        return "half open" if self.clock() - self.opened >= self.pause else "open"

    def call(self, function):
        if self.state == "open": raise Open("not even tried")
        try:
            result = function()
        except Unavailable:
            self.failures += 1
            if self.state == "half open" or self.failures >= self.fail_max:
                self.opened = self.clock()
            raise
        self.failures, self.opened = 0, None
        return result

class World:
    """Simulated time. The service is down from second 10 to 75; a call to it then takes 2 s."""
    def __init__(self): self.now, self.asked = 0.0, 0
    def service(self):
        self.asked += 1
        down = 10 <= self.now < 75
        self.now += 2 if down else 0.05
        if down: raise Unavailable("timeout")
        return "tx"

def run(with_breaker):
    world = World()
    breaker = Breaker(lambda: world.now)
    waited, states = 0.0, []
    for second in range(0, 120, 2):                                   # a customer every two seconds
        world.now = max(world.now, second)
        start = world.now
        try: breaker.call(world.service) if with_breaker else world.service()
        except Unavailable: waited += world.now - start
        if not states or states[-1][1] != breaker.state: states.append((second, breaker.state))
    return world.asked, round(waited), states

for with_breaker in False, True:
    asked, waited, states = run(with_breaker)
    print(f"breaker {with_breaker!s:5}: {asked} calls, customers waited {waited} s for errors")
print(states)`, out: `breaker False: 60 calls, customers waited 66 s for errors
breaker True : 30 calls, customers waited 8 s for errors
[(0, 'closed'), (14, 'open'), (78, 'closed')]
` },
  codes: [{ title: 'PYTHON', name: "retry_storm.py", src: `import random

def storm(jitter, attempts=4, budget=None, capacity=1000, load=900, seconds=60, seed=1):
    """A service with a fixed capacity. It is completely down in the seconds 5 to 7."""
    rng, arriving, retries_in, ok, lost = random.Random(seed), {}, {}, 0, 0
    for now in range(seconds):
        waiting = [(0, load)] + sorted(arriving.pop(now, {}).items())     # (attempt, number)
        room = 0 if 5 <= now < 8 else capacity
        total = sum(n for _, n in waiting)
        if total > capacity: room = int(room * capacity / total)            # overload also costs capacity
        allowed = None if budget is None else int(load * budget)
        for attempt, number in waiting:
            served = min(number, round(room * number / total)) if total else 0
            ok += served
            failed = number - served
            again = failed if attempt + 1 < attempts else 0
            if allowed is not None:
                again = min(again, allowed); allowed -= again
            lost += failed - again
            for i in range(10 if jitter else 1):                            # ten groups with their own pause
                part = again // 10 + (i < again % 10) if jitter else again
                pause = rng.randint(1, 2 ** (attempt + 2)) if jitter else 2 ** attempt
                slot = arriving.setdefault(now + pause, {})
                slot[attempt + 1] = slot.get(attempt + 1, 0) + part
        retries_in[now] = total
    recovered = next((t for t in range(8, seconds) if all(retries_in[u] <= capacity for u in range(t, seconds))), None)
    return max(retries_in.values()), recovered, round(100 * lost / (load * seconds), 1)

# with so little reserve, jitter alone does not save the service; the budget does
print("load 900/s, capacity 1000/s, down for 3 seconds")
for name, options in {"no retry": dict(jitter=False, attempts=1), "4 attempts, no jitter": dict(jitter=False),
                      "4 attempts, jitter": dict(jitter=True), "jitter + 10 % budget": dict(jitter=True, budget=0.1)}.items():
    peak, recovered, lost = storm(**options)
    print(f"{name:22} peak {peak:5}/s, normal again at {str(recovered) + ' s':7} lost {lost} %")`, out: `load 900/s, capacity 1000/s, down for 3 seconds
no retry               peak   900/s, normal again at 8 s     lost 5.0 %
4 attempts, no jitter  peak  3076/s, normal again at None s  lost 50.7 %
4 attempts, jitter     peak  4268/s, normal again at None s  lost 34.8 %
jitter + 10 % budget   peak   990/s, normal again at 8 s     lost 4.6 %
` }, { title: 'PYTHON', name: "payment_client.py", norun: true, src: `import asyncio
import httpx, stamina

class PaymentDown(Exception): """Not reachable. The caller decides what then."""
class CardRefused(Exception): """An answer, not a failure. Never repeat."""
class _Again(Exception): pass

class PaymentClient:
    """Everything about calling the provider is in here, and nothing of it outside."""
    def __init__(self, base_url: str, breaker):
        self.http = httpx.AsyncClient(
            base_url=base_url,
            timeout=httpx.Timeout(1.0, connect=0.3, pool=0.2),            # per attempt
            limits=httpx.Limits(max_connections=20),                      # bulkhead
        )
        self.breaker = breaker

    async def charge(self, order_id: int, cents: int) -> str:
        try:
            async with asyncio.timeout(3):                                # everything together
                return await self._attempts(order_id, cents)
        except (_Again, BreakerOpen, TimeoutError) as error:
            raise PaymentDown(order_id) from error

    @stamina.retry(on=_Again, attempts=3, wait_initial=0.1, wait_max=1)   # exponential, with jitter
    async def _attempts(self, order_id, cents):
        async with self.breaker:                                          # raises BreakerOpen: not repeated
            try:
                answer = await self.http.post("/charges", json={"cents": cents},
                                              headers={"Idempotency-Key": f"order-{order_id}"})
            except httpx.TransportError as error:                         # includes the time limits
                raise _Again from error
            if answer.status_code in (429, 502, 503, 504):
                raise _Again(answer.status_code)
        if answer.status_code == 402:                                     # outside the breaker: a good answer
            raise CardRefused(order_id)
        answer.raise_for_status()
        return answer.json()["id"]` }],
  quiz: [["What does a read timeout of 5 seconds limit?",["The whole duration of the request","The pause between two pieces of data","The number of attempts"],1,"A trickling server can still hold you for hours. Put a total limit around it."],["Why random pauses when repeating?",["So that not all clients return at the same instant","So that the server does not recognise them","Because random numbers are faster"],0,"Otherwise the next wave follows with the same height."],["The breaker is open. What does the retry do?",["It repeats until it closes","It waits for 30 seconds","It stops at once, and the fallback takes over"],2,"An open breaker means: at the moment trying is useless."]],
  cheat: ["Each call: a time limit from measured times. Whole request: a deadline, `asyncio.timeout_at`.","Repeat only what passes (connection, 502, 503, 429) and may happen twice (idempotent, key).","Pause: `random.uniform(0, min(cap, base * 2 ** attempt))`. Few attempts, one layer, a budget.","Breaker: closed → open (fail at once) → half open (one test call). One per target.","Bulkhead: `Semaphore`, own pool, `httpx.Limits`. Refuse the overflow quickly.","Fallback: leave out, old value, later, honest error. Decide beforehand and test it.","Order: fallback(total limit(retry(breaker(bulkhead(limit per attempt(call)))))).","First ask: does the call have to be in the request? Queue, copy of the data, leave out."],
}),
/* == end resilience-python == */
/* == sagas-outbox-python == */
'sagas-outbox-python': lesson({
  min: 36,
  learn: ["Show why writing to a database and sending a message can never be atomic","Build a transactional outbox and its relay with SQL","Make a receiver idempotent with an inbox table","Offer an idempotency key in your own API","Compare choreography and orchestration of a saga","Handle the visible intermediate states, and reconcile"],
  met: ["Input", "Operation", "Result"],
  boxes: [["db","Order and outbox","database","one transaction"],["relay","Relay","refresh","carries events on"],["in","Receiver and inbox","server","notices doubles"],["saga","Saga","branch","steps and compensation"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Two systems, one truth", h: "What if the program dies between two lines?", 
      p: ["`db.commit()` and in the next line `broker.publish(\"order.placed\")`. If the process dies between the two, the order is there, but no other service hears of it: no parcel, no invoice. If you turn the lines round, the event is out, and then the commit fails: a parcel for an order that does not exist. A `try` around it does not help, since a process that is killed does not execute an `except`.",
          "This is called the **dual write problem**, and it appears wherever two systems have to agree: database and broker, database and search index, database and payment provider. A transaction reaches only to the border of its own system. Transactions over several systems exist (*two-phase commit*), but brokers and web APIs do not take part in them, and if the coordinator dies, everybody is locked. So we take another way: write to **one** place only, and derive the rest from it, repeatedly, until it is done."],
      c: ["key","Two systems cannot be written atomically. Write one, and derive the other from it."], on: ["db"], o: {"mem":{"l":"Two systems, one truth","c":["commit, power failure, publish","order without an event","nobody packs, and no error is seen"],"hl":[2]}},
      f: [["db","mem","good","order without an event"]], note: "db.commit()  ⚡  broker.publish(…)", m: ["commit, power failure, publish","order without an event","nobody packs, and no error is seen"] },
    { tag: "CONCEPT", n: "The outbox", h: "How do order and event get into one transaction?", 
      p: ["You do not send the event but **write it into a table** in the same database, within the same transaction as the order. This table is called `outbox`. Now the commit decides about both: either the order and its event exist, or neither. No distributed transaction, no broker needed, only one `INSERT` more. The broker may even be down at this moment; the customer notices nothing of it.",
          "In the row stand a unique id, the type, the key such as the order number, the contents as JSON, and the time. The content is what others are to receive, so a contract, and not the whole ORM object. With SQLAlchemy you do it in the unit of work: when committing, the events that the aggregates have noted go into the session as `OutboxRow`. Then nobody can forget it. What you must not do is call the broker “additionally, to be faster”, inside the transaction: then you have the old problem again."],
      c: ["key","Event as a row in the same transaction. One commit decides about both."], on: ["db"], o: {"mem":{"l":"The outbox","c":["INSERT order, INSERT outbox, COMMIT","both or neither","the event cannot be lost any more"],"hl":[2]}},
      f: [["db","mem","good","both or neither"]], note: "INSERT INTO outbox (id, type, key, body) VALUES (…)", m: ["INSERT order, INSERT outbox, COMMIT","both or neither","the event cannot be lost any more"] },
    { tag: "CONCEPT", n: "The relay", h: "Who brings the events to the broker?", 
      p: ["A process of its own, the **relay**, reads the table, publishes, waits for the confirmation of the broker, and marks the row as sent. If it dies between sending and marking, it sends the row again after its restart. So the outbox gives **at least once**, never exactly once. This is fine as long as the receivers know it. More about that in the next step but one.",
          "Asking the table once a second is quite enough for most, and the load is tiny with a partial index on the open rows. To be quicker, use `LISTEN/NOTIFY` in PostgreSQL as a wake-up call, with asking as a safety net. For large amounts there is *change data capture*: Debezium reads the log of the database and sends each new outbox row on to Kafka, without a relay of your own. Delete sent rows after some days, or keep them in partitions by day that you drop."],
      c: ["key","Read, send, wait for the confirmation, mark. Sent twice is possible, forgotten is not."], on: ["relay"], o: {"mem":{"l":"The relay","c":["relay sends, dies before marking","row still counts as open","the event goes out a second time"],"hl":[2]}},
      f: [["relay","mem","good","row still counts as open"]], note: "CREATE INDEX ON outbox (id) WHERE sent_at IS NULL", m: ["relay sends, dies before marking","row still counts as open","the event goes out a second time"], hub: [["kafka","outbox"],["kafka","debezium-cdc"]] },
    { tag: "PROBLEM", n: "Several relays and the order", h: "What goes wrong with two workers?", 
      p: ["For safety you run two relays. Both read the same ten rows, and everything goes out twice. `SELECT … FOR UPDATE SKIP LOCKED` helps: each takes rows that nobody else is holding. But now the order is gone. Relay A holds “placed”, relay B sends “cancelled” first. If the order matters, let only one be active at a time, with an *advisory lock*, or divide by key so that all events of an order go to the same relay.",
          "A second trap is nearly invisible: the numbers. A `BIGSERIAL` is assigned at the INSERT, not at the COMMIT. Transaction 100 takes long, 101 commits first. A relay that remembers “I have got everything up to 101” will **never** see row 100. So do not remember a highest number, but mark each row, `sent_at IS NULL`. Whoever needs positions has to wait until no older transaction is open any more; Debezium reads the log, in which the order of the commits is right."],
      c: ["warn","Numbers are assigned at INSERT, visible at COMMIT. “Everything after the last id” loses rows. Mark each row."], bad: ["relay"], o: {"mem":{"l":"Several relays and the order","c":["101 is committed before 100","relay remembers 101","100 is never sent"],"hl":[2]}},
      f: [["relay","mem","bad","relay remembers 101"]], note: "WHERE sent_at IS NULL ORDER BY id FOR UPDATE SKIP LOCKED LIMIT 100", m: ["101 is committed before 100","relay remembers 101","100 is never sent"] },
    { tag: "CONCEPT", n: "The inbox", h: "How does the receiver notice a double?", 
      p: ["Each event has an id. The receiver has a table `inbox` with this id as primary key. In **one** transaction it inserts the id and does its work. If the id is there already, the INSERT conflicts, and it knows: seen, confirm, done. If its work fails, the id is rolled back too, and the next attempt may try again. The mirror image of the outbox: there event and change together, here change and “seen” together.",
          "Often it works without a table, if the operation is idempotent by nature: `SET status = 'paid'` may run twice, `points = points + 10` may not. A unique column does the same, such as `UNIQUE (order_id)` on invoices. What is not enough is a check beforehand, `if not exists(id): …`, since two workers may ask at the same time. And if the work lies outside the database, for example a mail, the inbox does not cover it completely; pass on a key there, or accept a rare second mail."],
      c: ["key","Event id as primary key, in the same transaction as the work. The conflict says: already done."], on: ["in"], o: {"mem":{"l":"The inbox","c":["event 8f1c comes twice","second INSERT: conflict","confirmed without repeating the work"],"hl":[2]}},
      f: [["in","mem","good","second INSERT: conflict"]], note: "INSERT INTO inbox (event_id) VALUES (:id) ON CONFLICT DO NOTHING", m: ["event 8f1c comes twice","second INSERT: conflict","confirmed without repeating the work"] },
    { tag: "SOLUTION", n: "Idempotency keys in your API", h: "What if the customer presses twice?", 
      p: ["The app sends `POST /orders`, the network breaks, and no answer comes. Has the order been placed? The app has to be able to try again without fear. So it creates a random key **before** the first attempt and sends it in the header `Idempotency-Key`, with each repetition the same one. The server stores key, fingerprint of the request, and answer, in the same transaction as the order. If the key comes again, it returns the stored answer.",
          "Three cases need a decision. The key is known, but the body is different: 422, since the client has a bug. The first request is still running: 409, “come back in a moment”. The first one failed: with a 5xx delete the key, so that another attempt is possible. Keep keys for as long as clients may repeat, commonly 24 hours. A key belongs to one customer, so store both together, or else somebody could read a foreign answer."],
      c: ["key","The client creates the key before the first attempt. The server stores key, fingerprint and answer together with the order."], on: ["in"], o: {"mem":{"l":"Idempotency keys in your API","c":["same key, second attempt","order already exists","the same answer, no second order"],"hl":[2]}},
      f: [["in","mem","good","order already exists"]], note: "Idempotency-Key: 5e0c…   →   201 the same order", m: ["same key, second attempt","order already exists","the same answer, no second order"] },
    { tag: "CONCEPT", n: "A saga", h: "How do you undo over several services?", 
      p: ["Order, payment and warehouse are three services with three databases. A common transaction does not exist. A **saga** divides the process into local transactions, each of which is committed for itself, and gives each step a **compensation**: reserved → released, collected → refunded. If step three fails, the compensations of the earlier ones run, backwards. The end result is again right, but on the way everybody could see the intermediate state.",
          "Not every step can be undone. A mail has been read, a parcel is on the lorry. So sort the steps: first those that can be **compensated**, then the one that decides, the *pivot*, usually the payment, and after it only steps that you can **repeat** until they work. Before the pivot you go back, after it only forwards. Whoever orders it like this gets rid of most of the difficult cases. A compensation is not a rollback either, but a new business event: the refund appears on the statement."],
      c: ["key","Local transactions with a compensation each. Before the pivot backwards, after it only forwards."], on: ["saga"], o: {"mem":{"l":"A saga","c":["reserve, charge, ship","card refused at the pivot","release the goods; after a successful charge ship is repeated until it works"],"hl":[2]}},
      f: [["saga","mem","good","card refused at the pivot"]], note: "compensatable → pivot → retriable", m: ["reserve, charge, ship","card refused at the pivot","release the goods; after a successful charge ship is repeated until it works"], hub: [["sys","sagas-outbox"]] },
    { tag: "CONCEPT", n: "Choreography or orchestration", h: "Who holds the threads?", 
      p: ["**Choreography**: nobody leads. The order announces `OrderPlaced`, the warehouse hears it, reserves, and announces `StockReserved`, the payment hears that. No central place, few dependencies, pleasant with two or three steps. With seven nobody can say any more what the process is; it is spread over five services, and a circle of events is quickly built. For the question “why is order 17 stuck?” you search five logs.",
          "**Orchestration**: a process manager in the order service holds the state and sends commands: “reserve”, “charge”. The answers come back to it, and it decides. The process can be read in one place, and so can the state of each order. In return this place knows all the others and must not collect their rules. As soon as there is money in it, or more than three steps, I take this. Whether you write it yourself as a state machine with a table or take a durable workflow such as Temporal, is a question of quantity."],
      c: ["key","Two or three steps: events. More, or money: one place that holds the state."], on: ["saga"], o: {"mem":{"l":"Choreography or orchestration","c":["“why is order 17 stuck?”","choreography: five logs","orchestration: one row"],"hl":[2]}},
      f: [["saga","mem","good","choreography: five logs"]], note: "saga(order_id=17, state=\"charging\", since=\"12:03\")", m: ["“why is order 17 stuck?”","choreography: five logs","orchestration: one row"],
      table: [["Question","Choreography","Orchestration"],["where is the process","spread out","in one place"],["who knows whom","listeners know events","the leader knows all"],["suits","2 to 3 steps","many steps, money"]] },
    { tag: "PROBLEM", n: "Everybody sees the middle", h: "What happens to somebody who looks in between?", 
      p: ["A database transaction is isolated; a saga is not. Between reserve and charge the last cup is gone, and somebody else reads “sold out”. A minute later the payment fails, and the cup is back. Or: the customer cancels while the saga is still running, and two processes work on the same order at the same time. These are the cases which are forgotten in the drawing on the whiteboard.",
          "The most important remedy is an honest state: `PENDING` instead of `CONFIRMED`, visible to everybody as “we are checking your order”. This works as a *semantic lock*: whoever wants to change a pending order has to wait or is refused. Second, reserve with an expiry date rather than deduct, so that forgotten reservations free themselves. Third, read the value again before the decisive step, with a version number: is the price still the same? And fourth, calculate so that the order does not matter, `stock = stock - 3` instead of `stock = 7`."],
      c: ["warn","A saga has no isolation. An honest PENDING state, reservations that expire, and a version check before deciding."], bad: ["saga"], o: {"mem":{"l":"Everybody sees the middle","c":["customer cancels while the payment is running","order is PENDING","409, or noted and done after the saga"],"hl":[2]}},
      f: [["saga","mem","bad","order is PENDING"]], note: "UPDATE orders SET status = 'CANCELLED' WHERE id = 17 AND status <> 'PENDING'", m: ["customer cancels while the payment is running","order is PENDING","409, or noted and done after the saga"] },
    { tag: "CONCEPT", n: "When an answer is missing", h: "How does a saga notice that it is stuck?", 
      p: ["You send “charge” and no answer comes. Not after a minute, not after an hour. So the state needs a time, `waiting_since`, and a job that looks for old ones. What does it do? It must not simply compensate, because perhaps the payment went through. It must not simply repeat either, unless the command has an idempotency key. The right order: send the same command again with the **same key**. If that fails several times, **ask** the other side for the state. And if nobody answers, call a human.",
          "For that the saga needs a list “needs attention”, with a person who looks at it, and a button to continue. The same goes for compensations: they may not fail, so they are repeated until they work, and if that takes a day, somebody has to know. The most dangerous condition is not the error, but the silence. A metric “oldest saga in the state PENDING” finds more than any log."],
      c: ["key","Each waiting state has a time limit. Repeat with the same key, ask, call a human."], on: ["saga"], o: {"mem":{"l":"When an answer is missing","c":["no answer to “charge” for 5 minutes","same command, same key","the provider answers with the first result"],"hl":[2]}},
      f: [["saga","mem","good","same command, same key"]], note: "SELECT * FROM sagas WHERE state LIKE '%ing' AND since < now() - interval '5 min'", m: ["no answer to “charge” for 5 minutes","same command, same key","the provider answers with the first result"] },
    { tag: "SOLUTION", n: "Reconciliation", h: "How do you know that everything agrees?", 
      p: ["With all the care, sometimes something will not fit: a bug, a manual change in the database, a provider that loses a webhook. So compare regularly. Every night a job takes all payments of the provider and all paid orders and looks for three things: money without an order, an order without money, and different amounts. For banks this has been normal for centuries, and is called **reconciliation**.",
          "The result is a list and not an automatic repair, at least at first. If the same case occurs often, automate it. For search indexes and caches it is simpler: there the database is right, and the comparison overwrites the copy. For this you need a clear answer to the question “which system is right for this field?”. Write it down. Two systems that both believe they are right are the actual cause of many problems for which people look for a technology."],
      c: ["key","Compare every night: only here, only there, different. And say for each field which system is right."], on: ["relay"], o: {"mem":{"l":"Reconciliation","c":["provider: 1204 payments, shop: 1203 paid orders","difference found","one webhook was lost, order 881"],"hl":[2]}},
      f: [["relay","mem","good","difference found"]], note: "SELECT … FROM payments FULL OUTER JOIN orders USING (order_id) WHERE …", m: ["provider: 1204 payments, shop: 1203 paid orders","difference found","one webhook was lost, order 881"] },
    { tag: "INTERVIEW", n: "“Order stored, but no event”", h: "Can you draw it step by step?", 
      p: ["“Two systems cannot be written atomically. So I write the event into an outbox table in the same transaction as the order. A relay reads open rows, publishes with confirmation, and marks them. It can send twice, so each event has an id, and the receiver stores it in an inbox in the same transaction as its work. If the process goes over several services, it is a saga: local transactions with compensations, held by a state in one place. Each waiting state has a time limit. And at night we compare.”",
          "Further questions: “Why not two-phase commit?” Brokers and HTTP APIs do not take part, and it blocks. “Exactly once?” At least once plus idempotence gives an *effect* that happens once. “How do you keep the order?” One relay per key. “Why not remember the highest id?” Commit order. “Where does the key come from?” From the client, before the first attempt. “What if a compensation fails?” Repeat, then a human."],
      c: ["key","Dual write → outbox → at least once → inbox → saga → time limits → reconciliation."], on: ["db"], o: {"mem":{"l":"“Order stored, but no event”","c":["“Exactly once?”","delivery: no. Effect: yes","at least once + idempotent receiver"],"hl":[2]}},
      f: [["db","mem","good","delivery: no. Effect: yes"]], note: "draw: order → outbox → relay → broker → inbox → work", m: ["“Exactly once?”","delivery: no. Effect: yes","at least once + idempotent receiver"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["Never write to two systems in a row and hope. Outbox: event and change in one transaction. Relay: at least once, mark each row. Inbox: id and work in one transaction. Your own API takes an idempotency key. Processes over services are sagas: compensate before the pivot, repeat after it. The state is honest and visible, each waiting has a limit, and a nightly comparison finds what slipped through.",
          "And one more thing: each of these tools is work that you have only because the process goes over a border. If order and stock are in the same database, an ordinary transaction does all of this for free. That is the strongest argument for the modular monolith. In the outbox, by the way, you have collected something of value: a list of everything that has happened. What if that was not the by-product, but the truth itself? That is event sourcing, the last lesson of this module."],
      c: ["key","One place is written, everything else follows from it, repeatedly and without damage."], on: ["in"], o: {"mem":{"l":"The rules","c":["commit ⚡ publish","outbox, relay, inbox","the event arrives, and works once"],"hl":[2]}},
      f: [["in","mem","good","outbox, relay, inbox"]], note: "same database? then an ordinary transaction is enough", m: ["commit ⚡ publish","outbox, relay, inbox","the event arrives, and works once"] },
  ],
  code: { title: 'PYTHON', name: "outbox_inbox.py", src: `import json, sqlite3, uuid

shop, stock = sqlite3.connect(":memory:"), sqlite3.connect(":memory:")     # two services, two databases
shop.executescript("""CREATE TABLE orders (id INTEGER PRIMARY KEY, sku TEXT, count INT);
    CREATE TABLE outbox (id TEXT PRIMARY KEY, body TEXT, sent INT DEFAULT 0);""")
stock.executescript("""CREATE TABLE items (sku TEXT PRIMARY KEY, count INT CHECK (count >= 0));
    CREATE TABLE inbox (event_id TEXT PRIMARY KEY);
    INSERT INTO items VALUES ('cup', 10);""")

class PowerFailure(Exception): pass

def place(order_id, sku, count, fails=False):
    with shop:                                                              # one transaction for both
        shop.execute("INSERT INTO orders VALUES (?, ?, ?)", (order_id, sku, count))
        shop.execute("INSERT INTO outbox (id, body) VALUES (?, ?)", (uuid.uuid4().hex, json.dumps({"sku": sku, "count": count})))
        if fails: raise PowerFailure

def relay(deliver, dies_before_marking=False):
    for event_id, body in shop.execute("SELECT id, body FROM outbox WHERE sent = 0 ORDER BY rowid").fetchall():
        deliver(event_id, json.loads(body))
        if dies_before_marking: raise PowerFailure
        with shop: shop.execute("UPDATE outbox SET sent = 1 WHERE id = ?", (event_id,))

def careless(event_id, event):
    with stock: stock.execute("UPDATE items SET count = count - ? WHERE sku = ?", (event["count"], event["sku"]))

def with_inbox(event_id, event):
    with stock:                                                             # “seen” and work together
        new = stock.execute("INSERT INTO inbox VALUES (?) ON CONFLICT DO NOTHING", (event_id,)).rowcount
        if new: stock.execute("UPDATE items SET count = count - ? WHERE sku = ?", (event["count"], event["sku"]))

def number(db, sql): return db.execute(sql).fetchone()[0]

try: place(16, "cup", 1, fails=True)
except PowerFailure: pass
print("after a failure:", number(shop, "SELECT count(*) FROM orders"), "orders,", number(shop, "SELECT count(*) FROM outbox"), "events")

for order_id, receiver in (17, careless), (18, with_inbox):
    with stock: stock.execute("UPDATE items SET count = 10")
    place(order_id, "cup", 3)
    try: relay(receiver, dies_before_marking=True)
    except PowerFailure: pass
    relay(receiver)                                                         # restart: the row is still open
    print(f"{receiver.__name__:10} stock {number(stock, 'SELECT count FROM items')} (7 is right), open events {number(shop, 'SELECT count(*) FROM outbox WHERE sent = 0')}")`, out: `after a failure: 0 orders, 0 events
careless   stock 4 (7 is right), open events 0
with_inbox stock 7 (7 is right), open events 0
` },
  codes: [{ title: 'PYTHON', name: "saga_state.py", src: `STEPS = [("reserve", "release"), ("charge", None), ("ship", None)]        # charge is the pivot
PIVOT = "charge"

class Saga:
    """The state is a row in a table. Every message may come twice or not at all."""
    def __init__(self, order_id, send):
        self.order_id, self.send, self.state, self.since, self.undo = order_id, send, "new", 0, []

    def go(self, state, now, command=None):
        self.state, self.since = state, now
        if command: self.send(command, key=f"{self.order_id}-{command}")

    def start(self, now): self.go("waiting: reserve", now, "reserve")

    def answer(self, command, ok, now):
        if self.state != f"waiting: {command}":
            return "ignored (old or double)"
        names = [step for step, _ in STEPS] + ["done"]
        if ok:
            following = names[names.index(command) + 1]
            self.undo += [c for step, c in STEPS if step == command and c]
            if following == "done": self.go("confirmed", now)
            else: self.go(f"waiting: {following}", now, following)
        elif names.index(command) > names.index(PIVOT):
            self.go(self.state, now, command)                             # after the pivot only forwards
        else:
            for compensation in reversed(self.undo): self.send(compensation, key=f"{self.order_id}-{compensation}")
            self.go("cancelled", now)
        return self.state

    def look(self, now, limit=5):
        """The job that searches for silence: the same command with the same key."""
        if self.state.startswith("waiting") and now - self.since >= limit:
            self.go(self.state, now, self.state.removeprefix("waiting: "))

def play(title, *events):
    sent = []
    saga = Saga(17, lambda command, key: sent.append(command))
    saga.start(0)
    for event in events:
        result = saga.look(event) if isinstance(event, int) else saga.answer(*event)
        if result and "ignored" in result: sent.append("(ignored)")
    print(f"{title:24} {' '.join(sent):52} {saga.state}")

play("all good", ("reserve", True, 1), ("charge", True, 2), ("ship", True, 3))
play("card refused", ("reserve", True, 1), ("charge", False, 2))
play("lorry broken down", ("reserve", True, 1), ("charge", True, 2), ("ship", False, 3), ("ship", True, 9))
play("answer lost, then twice", ("reserve", True, 1), 4, 7, ("charge", True, 8), ("charge", True, 8), ("ship", True, 9))`, out: `all good                 reserve charge ship                                  confirmed
card refused             reserve charge release                               cancelled
lorry broken down        reserve charge ship ship                             confirmed
answer lost, then twice  reserve charge charge ship (ignored)                 confirmed
` }, { title: 'PYTHON', name: "relay_postgres.py", norun: true, src: `import asyncio, json
import aio_pika
from sqlalchemy import text

TAKE = text("""
    SELECT id, type, key, body FROM outbox
    WHERE sent_at IS NULL
    ORDER BY id LIMIT 100
    FOR UPDATE SKIP LOCKED""")

async def relay(engine, exchange, wake_up: asyncio.Event):
    """One active relay keeps the order: the advisory lock belongs to this connection."""
    async with engine.connect() as leader:
        await leader.execute(text("SELECT pg_advisory_lock(4711)"))
        while True:
            async with engine.begin() as db:
                rows = (await db.execute(TAKE)).all()
                for row in rows:
                    await exchange.publish(                               # waits for the confirmation
                        aio_pika.Message(json.dumps(row.body).encode(), message_id=str(row.id),
                                         delivery_mode=aio_pika.DeliveryMode.PERSISTENT),
                        routing_key=row.type)
                if rows:
                    await db.execute(text("UPDATE outbox SET sent_at = now() WHERE id = ANY(:ids)"),
                                     {"ids": [row.id for row in rows]})
            if not rows:
                try:
                    async with asyncio.timeout(1):                        # NOTIFY wakes us, otherwise ask each second
                        await wake_up.wait()
                    wake_up.clear()
                except TimeoutError:
                    pass` }],
  quiz: [["Why does the event go into a table first?",["So that it is committed together with the order","Because a table is faster than a broker","So that it can be edited by hand"],0,"One transaction decides about both. The relay sends it afterwards."],["The relay dies after sending and before marking. What happens?",["The event is lost","The event is sent a second time","The order is rolled back"],1,"At least once. That is why the receiver has an inbox."],["The payment went through, and then shipping fails. What does the saga do?",["It refunds at once","Nothing","It repeats the shipping until it works"],2,"After the pivot it only goes forwards."]],
  cheat: ["Dual write: commit and publish can never be atomic. Write one place, derive the other.","Outbox: event as a row in the same transaction. Relay: read, send, wait for confirmation, mark.","Not “id > last id”: numbers are assigned at INSERT and visible at COMMIT. Mark rows, `SKIP LOCKED`.","Inbox: `INSERT … ON CONFLICT DO NOTHING` with the event id, in the same transaction as the work.","API: `Idempotency-Key` from the client. Same body: stored answer. Different: 422. Still running: 409.","Saga: compensatable → pivot → retriable. Choreography for 2 to 3 steps, orchestration for more.","Visible state PENDING, reservations with expiry, time limit for each waiting state.","Every night: only here, only there, different. And who is right for which field?"],
}),
/* == end sagas-outbox-python == */
/* == cqrs-event-sourcing == */
'cqrs-event-sourcing': lesson({
  min: 35,
  learn: ["Separate writing and reading where they need different things","Build a read model and live with its delay","Store events instead of the state, and rebuild the state from them","Append with an expected version, and use snapshots","Change old events with upcasters, and delete personal data","Say when event sourcing is worth its price"],
  met: ["Input", "Operation", "Result"],
  boxes: [["cmd","Commands","gear","rules, few rows"],["store","Event store","layers","only appended"],["proj","Projections","refresh","turn events into tables"],["read","Read models","database","made for one page"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Where have the 40 cups gone?", h: "What does a table not know?", 
      p: ["In the warehouse table it says `cup: 12`. On the shelf there are 52. Somebody asks: “When did this go wrong?” The table does not know. It holds the last value, and each `UPDATE` has overwritten the one before. Was it a wrong delivery note, a return that was booked twice, or a bug last Tuesday? The history was there once, in the moment of each change, and has been thrown away.",
          "At the same time the overview page is slow: it joins nine tables, since they are cut for correct writing and not for quick reading. These are two different problems with two different answers, which are often mixed up. **CQRS** separates the model for writing from the one for reading. **Event sourcing** stores what has happened instead of what is. Each works without the other. In this lesson you see both, and mostly learn when *not* to use them."],
      c: ["key","A table knows the last value, not the way to it. CQRS separates reading and writing, event sourcing keeps the way."], on: ["store"], o: {"mem":{"l":"Where have the 40 cups gone?","c":["cup: 12, on the shelf 52","UPDATE has overwritten the history","nobody can say since when it is wrong"],"hl":[2]}},
      f: [["store","mem","good","UPDATE has overwritten the history"]], note: "UPDATE items SET count = 12   # and what was there before?", m: ["cup: 12, on the shelf 52","UPDATE has overwritten the history","nobody can say since when it is wrong"], hub: [["kafka","event-sourcing-cqrs"]] },
    { tag: "CONCEPT", n: "Two models", h: "Why should reading and writing look different?", 
      p: ["Writing asks: may this order be cancelled? For that you need one aggregate, all its rules, and a transaction. Reading asks: show me the last fifty orders with customer name, number of items and parcel status. For that you need no rule at all, but data from five places, sorted and quick. If one model has to do both, it does both badly: aggregates with extra fields for the page, and pages that load a thousand aggregates.",
          "**CQRS**, *command query responsibility segregation*, simply separates the two. A **command** changes something and passes through the rules. A **query** changes nothing and goes past them. The smallest form costs nothing: in the same database, use cases with aggregates for writing, and beside them functions with plain SQL that return simple rows. You have already seen it with the repositories. For most applications that is the whole of CQRS, and there is no delay, no broker and no second database in it."],
      c: ["key","Command: rules, one aggregate. Query: plain SQL past the rules. The small form needs no second database."], on: ["cmd"], o: {"mem":{"l":"Two models","c":["list with 50 orders","through aggregates: 50 × rules and lines","through a query: one SELECT"],"hl":[2]}},
      f: [["cmd","mem","good","through aggregates: 50 × rules and lines"]], note: "def order_list(session, page) -> list[OrderRow]: …   # no aggregate", m: ["list with 50 orders","through aggregates: 50 × rules and lines","through a query: one SELECT"] },
    { tag: "CONCEPT", n: "Read models", h: "What if the query gets too expensive?", 
      p: ["If the join over nine tables stays slow with indexes too, calculate beforehand. A **read model** is a table that looks exactly like the page: `order_overview(order_id, customer_name, items, total, parcel_status)`. No joins any more, one index, one millisecond. It is filled from events: with `OrderPlaced` a row is inserted, with `ParcelSent` a column is changed. The code that does so is called a **projection**.",
          "A read model contains nothing that could not be made again. If you need another column, or the projection had a bug, you drop the table and build it anew. Therefore you may have several, each for one purpose: one in PostgreSQL for the overview, one in a search engine, one in Redis for the counter on the start page. The rule: a read model belongs to one page or one question, and nobody writes to it except its projection. Before you start on this, try an index and a materialized view, as they are cheaper."],
      c: ["key","A table in the form of the page, filled by a projection, thrown away and rebuilt at any time."], on: ["read"], o: {"mem":{"l":"Read models","c":["overview: join over 9 tables, 900 ms","order_overview with one index","1 ms, and one projection more to look after"],"hl":[2]}},
      f: [["read","mem","good","order_overview with one index"]], note: "OrderPlaced → INSERT,  ParcelSent → UPDATE order_overview", m: ["overview: join over 9 tables, 900 ms","order_overview with one index","1 ms, and one projection more to look after"] },
    { tag: "PROBLEM", n: "The delay", h: "Why does the customer not see their own order?", 
      p: ["The customer presses “order”, is taken to the overview, and it is empty. The projection needs 300 milliseconds. They press again. This is called **eventual consistency**: the read model is right, but soon and not now. For other people’s data nobody notices. For what one has just done oneself everybody notices. Technicians underestimate it, and support gets the calls.",
          "There are simple remedies. Show the result of the command itself: the answer to `POST` contains the new order, and the page inserts it. Or let the command return a version, and the query waits for up to a second until the read model has reached it. Or read this one page from the write model. Or update this one read model in the same transaction as the command, then there is no delay, but writing gets slower. And measure the delay, since a projection that has stood still for an hour looks just like one that works."],
      c: ["warn","A read model lags behind. Whoever has just changed something must see it: from the answer, by waiting for the version, or from the write model."], bad: ["read"], o: {"mem":{"l":"The delay","c":["order, redirect to the overview, empty","300 ms delay","the customer orders a second time"],"hl":[2]}},
      f: [["read","mem","bad","300 ms delay"]], note: "GET /orders?after_version=42   # waits until the projection is there", m: ["order, redirect to the overview, empty","300 ms delay","the customer orders a second time"] },
    { tag: "CONCEPT", n: "Event sourcing", h: "What if the events are the truth?", 
      p: ["Now the bigger step. You no longer store the state but **only the events**: `Received(50)`, `Sold(3)`, `Sold(2)`, `Returned(1)`. The stock is not stored anywhere; it is calculated: start at zero and apply one after the other. Banks have done this for ever: your account is the list of its entries, and the balance is a sum. Nobody would delete an entry; a mistake is corrected with a further one.",
          "In Python it is a function and a loop: `apply(state, event) -> state`, and `functools.reduce(apply, events, start)`. The function contains no rules and never fails, since what has happened has happened. The rules come before that: a command loads the events, calculates the state, decides, and either appends new events or refuses. So there are two halves, *decide* and *apply*, both pure functions. That is easy to test: given these events, when this command, then those events."],
      c: ["key","Only events are stored. State = all events applied in order. Decide checks the rules, apply only calculates."], on: ["store"], o: {"mem":{"l":"Event sourcing","c":["Received 50, Sold 3, Sold 2, Returned 1","reduce(apply, events, 0)","46, and the way to it is known"],"hl":[2]}},
      f: [["store","mem","good","reduce(apply, events, 0)"]], note: "state = reduce(apply, events, Stock())", m: ["Received 50, Sold 3, Sold 2, Returned 1","reduce(apply, events, 0)","46, and the way to it is known"] },
    { tag: "CONCEPT", n: "The event store", h: "How do you append safely?", 
      p: ["A table is enough: `stream` such as `stock-cup`, `version` within this stream, type, content, time. Only `INSERT`, never `UPDATE`. The important thing is `PRIMARY KEY (stream, version)`. Somebody loads the stream up to version 41, decides, and appends 42. If two do this at the same time, both want 42, and the second one gets a conflict. This is optimistic locking without a further column. Then: load again, decide again.",
          "In PostgreSQL this works well up to many millions of events. For Python there is the library *eventsourcing*, and as a specialised database *KurrentDB*, formerly EventStoreDB. Kafka is **not** suitable as an event store for aggregates, although it is a log: it cannot check an expected version, and you cannot quickly load the events of a single order. It is right for carrying the events on afterwards. A stream belongs to one aggregate, and is best short."],
      c: ["key","Table with (stream, version) as key, only INSERT. The conflict is the lock. Kafka carries on, but is no store for aggregates."], on: ["store"], o: {"mem":{"l":"The event store","c":["two sales at version 41","both append 42","the second one gets a conflict and decides anew"],"hl":[2]}},
      f: [["store","mem","good","both append 42"]], note: "PRIMARY KEY (stream, version)", m: ["two sales at version 41","both append 42","the second one gets a conflict and decides anew"] },
    { tag: "CONCEPT", n: "Snapshots", h: "What if there are a million events?", 
      p: ["An order has perhaps twenty events, so loading them is quicker than a join. A warehouse article sold a thousand times a day has 365,000 after a year. Then you store a **snapshot** now and then: the state after version 360,000. Loading means: take the last snapshot and apply only the events after it. The snapshot is a cache; you may delete it at any time. If `apply` changes, you *must* delete it, so keep a version of the code in it.",
          "But first ask whether the stream is cut correctly. Better than snapshots are streams that **end**. Instead of “stock of the cup, for ever” a stream per month, which begins with an entry `CarriedOver(46)`, as in bookkeeping: closing the books. An order ends by itself. If a stream grows without an end, its aggregate usually has no natural border in time. Measure before you build snapshots: a few hundred small events are loaded and applied in a few milliseconds."],
      c: ["key","Snapshot = cached state at a version, deletable at any time. Streams that end are better."], on: ["store"], o: {"mem":{"l":"Snapshots","c":["365,000 events per article and year","snapshot at 360,000","only 5,000 are to be applied"],"hl":[2]}},
      f: [["store","mem","good","snapshot at 360,000"]], note: "state, version = snapshot;  events WHERE version > :version", m: ["365,000 events per article and year","snapshot at 360,000","only 5,000 are to be applied"] },
    { tag: "PROBLEM", n: "Old events for ever", h: "What if the format changes?", 
      p: ["Events are never changed. So the code must be able to read what somebody wrote three years ago: `Sold(count)` without a price, `customer` as a name instead of a number. If you put `if \"price\" in event` into each projection, you soon have twenty of them. The answer is an **upcaster**: small functions directly behind the loading, which turn version 1 into 2, and 2 into 3. All the rest of the code knows only the newest form.",
          "Choose events for the business and not for the technology: `AddressCorrected` and `CustomerMoved` are two different things, whereas `CustomerUpdated(fields)` has already lost the reason. Do not store what can be calculated. And do not hang the exact class name of Python on it, `shop.stock.events.Sold`, for then you can never rename the module: a stable text such as `\"sold\"` belongs there. If the format has been completely wrong, you copy the whole stream into a new one with a program, as with a migration."],
      c: ["warn","Events live longer than your code. Stable names, a version number, and upcasters from old to new."], bad: ["store"], o: {"mem":{"l":"Old events for ever","c":["event of 2023 without a price","upcaster v1 → v2 adds price: None","projections know only v2"],"hl":[2]}},
      f: [["store","mem","bad","upcaster v1 → v2 adds price: None"]], note: "UPCAST = {(\"sold\", 1): lambda e: e | {\"price\": None}}", m: ["event of 2023 without a price","upcaster v1 → v2 adds price: None","projections know only v2"] },
    { tag: "PROBLEM", n: "“Please delete my data”", h: "How do you delete from something that never forgets?", 
      p: ["A customer demands that their data be deleted, and by law you have to. Name and address stand in forty events that must never be changed. If you think of this only then, you have a problem. The simplest solution is prevention: **no personal data in events**, only the customer number. Name and address are in an ordinary table that can be deleted. The history remains, but nobody can be recognised in it any more.",
          "If they have to be in the event, encrypt these fields with a key per customer, and delete the key when they leave: *crypto shredding*. The events are then still there but unreadable; do not forget the projections, snapshots, backups and log files. Whether that is legally enough is to be clarified with somebody who knows about it. And there is the opposite duty as well: some entries, such as invoices, must be kept for years. So decide for each type of event before you store the first one."],
      c: ["key","Personal data outside of the events, or encrypted with a key per customer that can be deleted."], bad: ["read"], o: {"mem":{"l":"“Please delete my data”","c":["customer leaves","delete the key","40 events remain, but name and address are unreadable"],"hl":[2]}},
      f: [["read","mem","bad","delete the key"]], note: "{\"type\": \"ordered\", \"customer_id\": 381}   # no name, no address", m: ["customer leaves","delete the key","40 events remain, but name and address are unreadable"] },
    { tag: "SOLUTION", n: "Rebuilding projections", h: "What do you win with it?", 
      p: ["Now the profit. The new question “how often are cups returned within a week?” can be answered for the **past** too: write a projection, and let it run over all events from the beginning. With ordinary tables you could only start counting from today. A bug in a projection is no disaster: correct it, build it anew, done. And for the 40 cups you go through the stream and see the return that was booked twice, on Tuesday at 14:03.",
          "Practically: each projection remembers its position. A new version is built beside the old one, `order_overview_v2`, catches up, and then you switch over. While rebuilding, nothing outside may happen: whoever sends mails in a projection sends a hundred thousand of them. So keep apart: **projections** only write their table and may run again; **reactions** (*process managers*) do something, run once per event, and are never replayed. Mixing the two is the most expensive mistake with event sourcing."],
      c: ["key","New questions to old events, bugs repaired by rebuilding. Projections may run again, reactions never."], on: ["proj"], o: {"mem":{"l":"Rebuilding projections","c":["rebuild with a mail in the projection","100,000 old events","100,000 mails"],"hl":[2]}},
      f: [["proj","mem","good","100,000 old events"]], note: "projection(name=\"overview_v2\", position=0) → catch up → switch", m: ["rebuild with a mail in the projection","100,000 old events","100,000 mails"] },
    { tag: "TRADE-OFF", n: "Is it worth it?", h: "When yes, when no?", 
      p: ["The price is high. Each change of the format concerns old data. Simple questions such as “all customers in Pune” need a projection. Everybody new has to learn to think differently. Tools for ordinary tables fit poorly. And you do not get rid of it easily, since the whole of the storage depends on it. So **never for a whole system**, but for single parts in which the history is the business: accounts, stock, bookings, insurance contracts, everything that is audited.",
          "For most wishes there is something smaller. “Who changed what, and when?” An audit table, filled by the application or a trigger. “How did it look last month?” Rows with `valid_from` and `valid_to`; PostgreSQL 18 supports this with `WITHOUT OVERLAPS`. “Other services should hear of it?” An outbox. “The page is slow.” An index, a materialized view, or CQRS in the small form. Only if you want to *work* with the history and not merely look at it does event sourcing begin to pay."],
      c: ["key","Only for parts in which the history is the business. Otherwise: audit table, valid_from/valid_to, outbox."], on: ["cmd"], o: {"mem":{"l":"Is it worth it?","c":["“who has changed the price?”","an audit table","half a day instead of a new way of storing"],"hl":[2]}},
      f: [["cmd","mem","good","an audit table"]], note: "Do we want to work with the history, or only look at it sometimes?", m: ["“who has changed the price?”","an audit table","half a day instead of a new way of storing"],
      table: [["Wish","Smaller solution"],["who changed it","audit table"],["state at a time","valid_from, valid_to"],["tell others","outbox"],["quick page","index, view, read model"]] },
    { tag: "INTERVIEW", n: "“CQRS and event sourcing: the same?”", h: "Which mix-ups do they test?", 
      p: ["“No. CQRS separates the model for writing from the one for reading; the small form is two kinds of functions on one database. Event sourcing stores events instead of the state. CQRS works well without event sourcing. The other way round hardly, because you cannot query a pile of events, so you need read models.” And then: “I would use the small form of CQRS nearly everywhere, and event sourcing only where the history is the business, such as an account.”",
          "Further questions: “How do you prevent two writers?” Expected version, unique key. “How do you change an event?” Not at all: a correcting event, and upcasters for the format. “What about data protection?” No personal data, or a key per customer. “Is Kafka an event store?” Not for aggregates. “What does the user see right after the command?” The answer of the command. “Where did it go wrong?” Projections that send mails."],
      c: ["key","Two independent ideas. Say what each costs, and name a place where you would not use it."], on: ["proj"], o: {"mem":{"l":"“CQRS and event sourcing: the same?”","c":["“Is Kafka an event store?”","no check of the version, no quick loading per aggregate","for carrying on: yes"],"hl":[2]}},
      f: [["proj","mem","good","no check of the version, no quick loading per aggregate"]], note: "CQRS without ES: often. ES without CQRS: hardly.", m: ["“Is Kafka an event store?”","no check of the version, no quick loading per aggregate","for carrying on: yes"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["Writing and reading may have different models. Start with functions on the same database, and take a read model with a projection when it is really necessary; then show the user their own change without a delay. Event sourcing keeps events as the truth: decide, append with the expected version, apply. Old formats go through upcasters, personal data stays outside, and projections must have no effects outside of their table.",
          "With this the module is complete. Rules inside and technology outside. The language of the business in the code. Walls between modules before networks between services. Time limits and substitutes for everything foreign. One place that is written, and everything else derived. In all six lessons it was the same question: what may change without everything else having to change too? Whoever asks it before each decision needs few patterns."],
      c: ["key","The small form of CQRS often, event sourcing rarely and only for parts. Projections calculate, reactions act."], on: ["store"], o: {"mem":{"l":"The rules","c":["cup: 12, on the shelf 52","stream stock-cup, Tuesday 14:03","a return was booked twice"],"hl":[2]}},
      f: [["store","mem","good","stream stock-cup, Tuesday 14:03"]], note: "decide(state, command) → events;  apply(state, event) → state", m: ["cup: 12, on the shelf 52","stream stock-cup, Tuesday 14:03","a return was booked twice"] },
  ],
  code: { title: 'PYTHON', name: "event_sourcing.py", src: `from dataclasses import dataclass, replace
from functools import reduce

class Refused(Exception): pass
class Conflict(Exception): pass

@dataclass(frozen=True)
class Stock:                                                # never stored, always calculated
    count: int = 0
    returned: frozenset = frozenset()

def apply(state, event):                                    # no rules, never fails: it has already happened
    match event:
        case {"type": "received", "count": n}: return replace(state, count=state.count + n)
        case {"type": "sold", "count": n}: return replace(state, count=state.count - n)
        case {"type": "returned", "count": n, "order": order}:
            return replace(state, count=state.count + n, returned=state.returned | {order})
        case _: return state

def decide(state, command):                                 # the rules: returns new events or refuses
    match command:
        case ("receive", n): return [{"type": "received", "count": n}]
        case ("sell", n) if n > state.count: raise Refused(f"only {state.count} left")
        case ("sell", n): return [{"type": "sold", "count": n, "price": 1250}]
        case ("return", n, order) if order in state.returned: return []        # booked already
        case ("return", n, order): return [{"type": "returned", "count": n, "order": order}]

def upcast(event):                                          # events from the first year had no price
    return event | {"price": None} if event["type"] == "sold" and "price" not in event else event

class Store:
    def __init__(self): self.streams = {}
    def load(self, stream):
        events = [upcast(e) for e in self.streams.get(stream, [])]
        return events, len(events)
    def append(self, stream, expected, events):
        saved = self.streams.setdefault(stream, [])
        if len(saved) != expected: raise Conflict(f"expected version {expected}, found {len(saved)}")
        saved += events

def handle(store, stream, command):
    events, version = store.load(stream)
    new = decide(reduce(apply, events, Stock()), command)
    store.append(stream, version, new)
    return new

store = Store()
store.streams["stock-cup"] = [{"type": "received", "count": 5}, {"type": "sold", "count": 1}]     # old format
for command in ("sell", 3), ("sell", 3), ("return", 1, 17), ("return", 1, 17):
    try: print(f"{command!s:18} -> {handle(store, 'stock-cup', command)}")
    except Refused as error: print(f"{command!s:18} -> refused: {error}")

events, version = store.load("stock-cup")
print("version", version, "| stock", reduce(apply, events, Stock()).count, "| after two events", reduce(apply, events[:2], Stock()).count)
_, ann = store.load("stock-cup"); _, bob = store.load("stock-cup")
store.append("stock-cup", bob, [{"type": "sold", "count": 1, "price": 1250}])
try: store.append("stock-cup", ann, [{"type": "sold", "count": 1, "price": 1250}])
except Conflict as error: print("ann:", error)`, out: `('sell', 3)        -> [{'type': 'sold', 'count': 3, 'price': 1250}]
('sell', 3)        -> refused: only 1 left
('return', 1, 17)  -> [{'type': 'returned', 'count': 1, 'order': 17}]
('return', 1, 17)  -> []
version 4 | stock 2 | after two events 4
ann: expected version 4, found 5
` },
  codes: [{ title: 'PYTHON', name: "projections.py", src: `LOG = [("placed", 17, {"customer": 3, "total": 5990}), ("placed", 18, {"customer": 4, "total": 1200}), ("sent", 17, {}),
       ("returned", 17, {}), ("placed", 19, {"customer": 3, "total": 300}), ("sent", 19, {})]

class Projection:
    """Fills one table and remembers its position. It has no effect outside, so it may start from zero at any time."""
    def __init__(self, on): self.on, self.table, self.position = on, {}, 0
    def catch_up(self, log, limit=None):
        for type_, order, data in log[self.position:][:limit]:
            if type_ in self.on: self.on[type_](self.table, order, data)
            self.position += 1
        return self

def overview():
    return Projection({
        "placed": lambda t, i, d: t.update({i: {"total": d["total"], "status": "placed"}}),
        "sent": lambda t, i, d: t[i].update(status="sent"),
        "returned": lambda t, i, d: t[i].update(status="returned")})

page = overview().catch_up(LOG, limit=4)
def read(order, after_version):
    if page.position < after_version: page.catch_up(LOG)               # really: wait a little for the projection
    return page.table.get(order, "not there yet")
print("delay:", len(LOG) - page.position, "events |", page.table.get(19, "order 19 is not there yet"))
print("with after_version:", read(19, after_version=5))

def count(t, i, d, key, n=1): t[key] = t.get(key, 0) + n                # a new question to old events
returns = Projection({"sent": lambda t, i, d: count(t, i, d, "sent"), "returned": lambda t, i, d: count(t, i, d, "returned")})
print("new question, answered from the beginning:", returns.catch_up(LOG).table)

mails = []
def careless(t, i, d): t[i] = "sent"; mails.append(i)                   # an effect in a projection
Projection({"sent": careless}).catch_up(LOG)
Projection({"sent": careless}).catch_up(LOG)                            # rebuilt because of a small bug
print("mails sent:", mails)`, out: `delay: 2 events | order 19 is not there yet
with after_version: {'total': 300, 'status': 'sent'}
new question, answered from the beginning: {'sent': 2, 'returned': 1}
mails sent: [17, 19, 17, 19]
` }, { title: 'PYTHON', name: "event_store.py", norun: true, src: `CREATE = """
CREATE TABLE events (
    position  bigint GENERATED ALWAYS AS IDENTITY,        -- for the projections
    stream    text   NOT NULL,                            -- 'stock-cup'
    version   int    NOT NULL,                            -- 1, 2, 3 … within the stream
    type      text   NOT NULL,                            -- 'sold', a stable name and not a Python class
    format    int    NOT NULL DEFAULT 1,                  -- for the upcasters
    body      jsonb  NOT NULL,                            -- no names, no addresses
    at        timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (stream, version)                         -- this is the lock
);
REVOKE UPDATE, DELETE ON events FROM shop_app;            -- only appended
"""

def handle(session, stream: str, command, attempts: int = 3) -> int:
    for _ in range(attempts):
        rows = session.execute(LOAD, {"stream": stream}).all()
        version = rows[-1].version if rows else 0
        new = decide(reduce(apply, map(upcast, rows), Stock()), command)
        try:
            for number, event in enumerate(new, version + 1):
                session.execute(INSERT, {"stream": stream, "version": number, **event})
            session.commit()
            return version + len(new)                     # the client passes this on when reading
        except IntegrityError:                            # somebody was faster: load and decide anew
            session.rollback()
    raise Conflict(stream)` }],
  quiz: [["What is the smallest form of CQRS?",["Two databases and a broker","Use cases for writing and plain queries for reading on the same database","A log in Kafka"],1,"For most applications that is enough, and there is no delay."],["How do two writers avoid overwriting each other in an event store?",["The primary key (stream, version) refuses the second one","The events are sorted by time","Each writer has its own table"],0,"Then it loads again and decides again."],["What must a projection never do?",["Be rebuilt","Remember its position","Send mails"],2,"When it is rebuilt, all of them would be sent again."]],
  cheat: ["CQRS: command through rules, query past them. Small form: same database, plain SELECT.","Read model: table in the form of the page, filled by a projection, rebuilt at any time.","Delay: use the answer of the command, wait for the version, or read from the write model.","Event sourcing: `decide(state, command) → events`, `apply(state, event) → state`, `reduce`.","Store: only INSERT, `PRIMARY KEY (stream, version)`. Conflict: load and decide anew.","Snapshots are a cache. Better are streams that end.","Old formats: upcasters, stable type names. Mistakes: a correcting event. Personal data stays outside.","Projections may run again, reactions never. Only for parts in which the history is the business."],
}),
/* == end cqrs-event-sourcing == */
};
