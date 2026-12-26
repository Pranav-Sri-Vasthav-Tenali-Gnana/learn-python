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
      f: [["app","mem","good","StripePayment, FakePayment"]], note: "class Orders(Protocol):\\n    def get(self, order_id: int) -> Order: …", m: ["class Payment(Protocol): def charge(…)","StripePayment, FakePayment","both fit, checked by the type checker"] },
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
      f: [["infra","mem","bad","lint-imports in CI"]], note: "[importlinter:contract:layers]\\ntype = layers\\nlayers =\\n    shop.entrypoints\\n    shop.adapters\\n    shop.usecases\\n    shop.domain", m: ["from shop.adapters import session in the domain","lint-imports in CI","the build breaks, not the architecture"] },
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
};
