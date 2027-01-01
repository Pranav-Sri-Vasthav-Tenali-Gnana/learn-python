import { lesson } from '../mk.js';
export default {
/* == creational-patterns == */
'creational-patterns': lesson({
  learn: ['Explain what creational patterns solve', 'Implement Factory Method and a registry-based factory', 'Implement Abstract Factory for families of objects', 'Implement Builder (and know when keyword arguments suffice)', 'Implement Singleton three ways and explain why modules usually win', 'Use Prototype via copy'],
  met: ['Coupling', 'Flexibility', 'Pythonic'],
  boxes: [['fm', 'Factory method', 'gear', 'create by key'], ['af', 'Abstract factory', 'layers', 'families'], ['builder', 'Builder', 'tool', 'step by step'], ['single', 'Singleton', 'key', 'one instance'], ['proto', 'Prototype', 'grid', 'clone']],
  steps: [
    { tag: 'SETUP', n: 'Why', h: 'Creational patterns: decouple “what” from “how it is built”',
      p: ['The Gang of Four (Gamma, Helm, Johnson, Vlissides, 1994) catalogued 23 design patterns in three groups: **creational** (how objects are created), **structural** (how they are composed) and **behavioural** (how they interact). Creational patterns stop client code from hard-coding concrete classes: `exporter = CsvExporter()` scattered everywhere means every new format edits every caller.',
        'Python changes the picture: classes and functions are first-class objects, so many patterns shrink to a dict or a function. This module teaches each pattern’s **intent** and its **Pythonic** form, because interviewers ask both; **The module “Complete Design Patterns”** then gives every one of the 23 patterns its own in-depth lesson.'],
      c: ['key', 'Patterns are named solutions to recurring problems. In Python many become a dict, a function or a module.'], on: ['fm', 'af', 'builder', 'single', 'proto'], note: 'GoF: 5 creational · 7 structural · 11 behavioural', m: ['high', '—', '—'] },
    { tag: 'CONCEPT', n: 'Factory method', h: 'Factory Method: create through one place',
      p: ['Intent: let a method decide **which class** to instantiate, so callers depend on an interface, not concrete classes. Classic form: a creator class with an overridable `create_exporter()` method. Pythonic form: since classes are callables, a **registry dict** maps keys to classes: `EXPORTERS = {"csv": CsvExporter, "json": JsonExporter}` and `def make_exporter(fmt): return EXPORTERS[fmt]()`.',
        'Even better, subclasses **register themselves** with `__init_subclass__` (module “Decorators Inside Out”, lesson 3): adding a format is adding a class, with no edits elsewhere (Open/Closed). The playground exercise “Factory with self-registering subclasses” builds exactly this with tests.'],
      c: ['key', 'Pythonic factory = dict of classes (or self-registering subclasses); callers ask by key.'], on: ['fm'], note: 'class Exporter:\n    registry = {}\n    def __init_subclass__(cls, fmt, **kw): Exporter.registry[fmt] = cls\nExporter.registry["csv"]()', m: ['lower', 'high', 'registry'] },
    { tag: 'CONCEPT', n: 'Abstract factory', h: 'Abstract Factory: families that belong together',
      p: ['Intent: create **families** of related objects that must match: a cloud provider family (storage client + queue client + secrets client for AWS or GCP), or a UI theme (button + dialog for light or dark). An abstract factory interface has one method per product; each concrete factory returns a consistent family, so code never mixes an AWS queue with GCP storage.',
        'Pythonic form: a small class or a module per family exposing the same functions, chosen once at startup: `provider = AWS() if env == "aws" else GCP()`, then `provider.storage()`, `provider.queue()`. With Protocols (module “Advanced OOP”) the interface is checked statically.'],
      c: ['tip', 'Abstract factory = one object per family with matching creator methods; pick the family once at startup.'], on: ['af'], note: 'class CloudFactory(Protocol):\n    def storage(self) -> Storage: ...\n    def queue(self) -> Queue: ...', m: ['lower', 'high', 'families'] },
    { tag: 'CONCEPT', n: 'Builder', h: 'Builder: complex objects step by step',
      p: ['Intent: construct a complex object step by step, separating construction from representation, especially when many parts are optional. Classic example: building an HTTP request or SQL query: `Query("orders").where("status = ?", "paid").order_by("id").limit(10).build()`. Each method returns `self` (a **fluent interface**), and `build()` validates and returns an immutable result.',
        'In Python, **keyword arguments with defaults** remove most builders (`Request(url, method="POST", timeout=5, headers=…)`). Keep builders for genuinely incremental construction: query builders (SQLAlchemy’s `select().where().order_by()`), prompt builders assembling LLM messages, and test-data builders.'],
      c: ['tip', 'Keyword arguments replace most builders; keep fluent builders for incremental construction (queries, prompts).'], on: ['builder'], note: 'q = Query("orders").where("status = ?", "paid").order_by("id").limit(10).build()', m: ['lower', 'high', 'fluent'] },
    { tag: 'THEORY', n: 'Singleton', h: 'Theory: Singleton and why it is controversial',
      p: ['Intent: a class with exactly **one** instance and a global access point (configuration, a connection pool). Three Python implementations: overriding `__new__` to return a cached instance; a metaclass that caches instances per class (module “Metaprogramming”); or simply a **module-level instance**: modules are imported once and cached in `sys.modules`, so `config = Config()` in `settings.py` is already a singleton.',
        'Singletons are **global state in disguise**: they hide dependencies, make tests order-dependent (state leaks between tests) and complicate concurrency. Prefer creating one instance in the composition root and **injecting** it (module “OOP Foundations”). If you truly need one, use a module-level instance or `functools.cache` on a factory function (`get_settings()` in FastAPI apps).'],
      c: ['warn', 'Singletons are hidden global state. Prefer one instance injected from the composition root, or a cached factory.'], on: ['single'], bad: [], note: '@functools.cache\ndef get_settings(): return Settings()      # one instance, easy to override in tests', m: ['lower', 'high', 'careful'] },
    { tag: 'CONCEPT', n: 'Prototype', h: 'Prototype: create by copying',
      p: ['Intent: create new objects by **cloning** a configured prototype instead of building from scratch: useful when construction is expensive or the configuration is complex (a pre-configured chart style, a base request template, a game entity template). In Python this is `copy.copy` / `copy.deepcopy` (module “Objects & the Data Model”), optionally customised with `__copy__`/`__deepcopy__`, or `dataclasses.replace(proto, field=…)` for frozen dataclasses.',
        'A registry of prototypes (`TEMPLATES = {"invoice": base_invoice}` then `deepcopy(TEMPLATES[kind])`) combines Prototype with Factory.'],
      c: ['tip', 'Prototype in Python: deepcopy or dataclasses.replace of a configured template.'], on: ['proto'], note: 'invoice = dataclasses.replace(TEMPLATES["invoice"], customer=c, lines=lines)', m: ['lower', 'high', 'clone'] },
    { tag: 'CONCEPT', n: 'Object pool', h: 'Object pools and lazy initialisation',
      p: ['Two creational ideas outside the GoF list are everywhere in backend code. **Object pool**: reuse expensive objects (database connections, HTTP sessions, GPU model instances) instead of creating them per request: SQLAlchemy’s connection pool, `httpx.Client` reuse. **Lazy initialisation**: create on first use (`cached_property`, a module-level `None` filled on first call), to speed startup and avoid work that may never be needed.',
        'Both are creational in spirit: they control **when** and **how many** objects exist, and both need care with threads (two threads lazily initialising at once) and cleanup (closing pooled resources at shutdown).'],
      c: ['tip', 'Pools reuse expensive objects; lazy init delays creation. Mind thread safety and shutdown.'], on: ['single', 'proto'], note: 'client = httpx.Client()   # created once, reused for every request (pooled connections)', m: ['lower', 'high', 'pooled'] },
    { tag: 'TRADE-OFF', n: 'Python changes', h: 'Trade-off: patterns Python makes unnecessary',
      p: ['Peter Norvig observed in 1996 that 16 of the 23 GoF patterns are invisible or simpler in dynamic languages. In Python: classes are factories (`cls()`), functions are strategies, modules are singletons, `copy` is prototype, keyword arguments replace builders, iterators/generators replace the Iterator pattern, decorators (the syntax) cover much of the Decorator pattern.',
        'So the interview answer is two-part: explain the classic intent and structure, then show the idiomatic Python version and say why you would choose it. Over-applying Java-style patterns in Python (AbstractFactoryFactory classes) is a recognised anti-pattern.'],
      c: ['key', 'Know the classic pattern AND its Python form; do not port Java ceremony into Python.'], on: ['fm', 'builder', 'single'], note: 'cls() = factory · function = strategy · module = singleton · copy = prototype · kwargs ≈ builder', m: ['lower', 'high', 'Pythonic'] },
    { tag: 'CASE', n: 'In a RAG app', h: 'Case: creational patterns in an AI service',
      p: ['An LLM service picks a model client from configuration (**factory** keyed by provider: `CLIENTS["anthropic"](settings)`), builds prompts incrementally (**builder**: system message, retrieved context, conversation history, user question, with token budget checks in `build()`), keeps one HTTP client per provider (**pool**), loads the tokenizer lazily (**lazy init** with `cache`), and clones a base request template per call (**prototype**).',
        'None of these require a framework; each is a few lines. Recognising them helps you read frameworks like LangChain, which use exactly these patterns.'],
      c: ['tip', 'Factory for providers, builder for prompts, pool for clients, lazy init for tokenizers.'], on: ['fm', 'builder', 'proto'], note: 'client = CLIENTS[cfg.provider](cfg) · prompt = PromptBuilder(budget=8000).system(...).context(docs).user(q).build()', m: ['lower', 'high', 'applied'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: creational patterns',
      table: [['Pattern', 'Pythonic form'], ['Factory method', 'dict of classes / __init_subclass__ registry'], ['Abstract factory', 'one object per family, Protocol interface'], ['Builder', 'kwargs; fluent builder for queries/prompts'], ['Singleton', 'module instance or cached factory; prefer injection'], ['Prototype', 'deepcopy / dataclasses.replace'], ['Pool / lazy', 'reuse clients; cache / cached_property']],
      c: ['tip', 'Next: structural patterns.'], on: ['fm', 'af', 'builder', 'single', 'proto'], note: 'Decide what to build in one place; let callers just ask.', m: ['lower', 'high', 'applied'] },
  ],
  code: { title: 'PYTHON', src: `import copy, functools
from dataclasses import dataclass, replace

class Exporter:
    registry = {}
    def __init_subclass__(cls, fmt, **kw):
        super().__init_subclass__(**kw)
        Exporter.registry[fmt] = cls
    @classmethod
    def create(cls, fmt):
        return cls.registry[fmt]()

class CsvExporter(Exporter, fmt="csv"):
    def export(self, rows): return "\\n".join(",".join(map(str, r)) for r in rows)
class JsonExporter(Exporter, fmt="json"):
    def export(self, rows):
        import json; return json.dumps(rows)
print(Exporter.create("csv").export([[1, 2], [3, 4]]), Exporter.create("json").export([[1]]))

class Query:
    def __init__(self, table): self._table, self._where, self._order, self._limit = table, [], None, None
    def where(self, cond, *params): self._where.append((cond, params)); return self
    def order_by(self, col): self._order = col; return self
    def limit(self, n): self._limit = n; return self
    def build(self):
        sql = f"SELECT * FROM {self._table}"
        params = []
        if self._where:
            sql += " WHERE " + " AND ".join(c for c, _ in self._where)
            for _, p in self._where: params.extend(p)
        if self._order: sql += f" ORDER BY {self._order}"
        if self._limit: sql += f" LIMIT {int(self._limit)}"
        return sql, tuple(params)
print(Query("orders").where("status = ?", "paid").where("total > ?", 100).order_by("id").limit(10).build())

class Settings:
    def __init__(self): print("  loading settings once"); self.timeout = 5
@functools.cache
def get_settings(): return Settings()
print(get_settings() is get_settings())

@dataclass(frozen=True)
class Invoice:
    template: str
    customer: str = ""
    currency: str = "INR"
BASE = Invoice("standard")
print(replace(BASE, customer="Ada"), copy.deepcopy([BASE])[0] == BASE)` },
  quiz: [
    ['Most Pythonic simple factory?', ['An AbstractFactory class hierarchy', 'A dict mapping keys to classes', 'A singleton'], 1, 'Classes are callables.'],
    ['Why are singletons criticised?', ['They are slow', 'Hidden global state: hard to test and reason about', 'Python forbids them'], 1, 'Prefer injection.'],
    ['What usually replaces Builder in Python?', ['Keyword arguments with defaults', 'Metaclasses', 'Inheritance'], 0, 'Keep fluent builders for incremental construction.'],
  ] }),
/* == end creational-patterns == */
/* == structural-patterns == */
'structural-patterns': lesson({
  learn: ['Implement Adapter to fit incompatible interfaces', 'Distinguish the Decorator pattern from @decorator syntax', 'Implement Facade to simplify subsystems', 'Implement Proxy (lazy, protective, caching, remote)', 'Implement Composite for tree structures', 'Choose between them'],
  met: ['Interfaces', 'Wrapping', 'Trees'],
  boxes: [['adapter', 'Adapter', 'route', 'convert interface'], ['decor', 'Decorator', 'layers', 'add behaviour, same interface'], ['facade', 'Facade', 'grid', 'simple front'], ['proxy', 'Proxy', 'shield', 'control access'], ['comp', 'Composite', 'graph', 'tree of parts']],
  steps: [
    { tag: 'SETUP', n: 'Composition', h: 'Structural patterns: composing objects',
      p: ['Structural patterns describe how objects are **wrapped** and **combined** to form larger structures while keeping interfaces clean. Four of them (Adapter, Decorator, Proxy, Facade) are all “an object holding another object”, and they differ in **intent**: change the interface, add behaviour, control access, or simplify.',
        'Knowing the intent lets you name what you are building in code reviews (“this is an adapter around the vendor SDK”), which makes designs easier to discuss.'],
      c: ['key', 'Adapter changes the interface, Decorator adds behaviour, Proxy controls access, Facade simplifies.'], on: ['adapter', 'decor', 'facade', 'proxy'], note: 'All four: an object that holds another object; the intent differs.', m: ['wrap', '—', '—'] },
    { tag: 'CONCEPT', n: 'Adapter', h: 'Adapter: make an incompatible interface fit',
      p: ['Intent: convert the interface of a class into the one clients expect. Your code expects `Embedder.embed(texts) -> list[list[float]]`; a vendor SDK offers `client.create_embeddings(input=…, model=…).data[i].embedding`. An adapter wraps the SDK and exposes your interface: `class VendorEmbedder:\n    def __init__(self, client, model): …\n    def embed(self, texts): r = self.client.create_embeddings(input=texts, model=self.model); return [d.embedding for d in r.data]`.',
        'Adapters isolate third-party APIs: when the vendor changes their SDK or you switch vendors, only the adapter changes. This is the “anti-corruption layer” idea from Domain-Driven Design.'],
      c: ['key', 'Adapter wraps a foreign API to match YOUR interface, isolating vendor changes in one class.'], on: ['adapter'], note: 'class VendorEmbedder:\n    def embed(self, texts): return [d.embedding for d in self.client.create_embeddings(input=texts).data]', m: ['wrap', 'adapted', '—'] },
    { tag: 'THEORY', n: 'Decorator pattern', h: 'Theory: the Decorator pattern vs @decorator syntax',
      p: ['The GoF **Decorator** pattern wraps an object with another object that has the **same interface** and adds behaviour, and wrappers can stack: `CachingRepo(LoggingRepo(SqlRepo()))`. Each layer implements `get`/`add`, does its extra work, and delegates to the inner object. Callers cannot tell how many layers exist.',
        'Python’s `@decorator` **syntax** (module “Decorators Inside Out”) applies the same idea to **functions** at definition time. The pattern works at run time on **objects**, can be configured dynamically, and wraps whole interfaces. Same intent, different mechanics: say so in interviews, because candidates often conflate them.'],
      c: ['key', 'Decorator pattern: wrapper object with the same interface, stackable at run time. @syntax: the same idea for functions.'], on: ['decor'], f: [['decor', 'proxy', 'good', 'delegates']], note: 'repo = CachingRepo(RetryingRepo(LoggingRepo(SqlRepo(engine))))', m: ['wrap', 'adapted', 'stacked'] },
    { tag: 'CONCEPT', n: 'Facade', h: 'Facade: a simple front for a complex subsystem',
      p: ['Intent: provide one simple interface to a set of complex components. A RAG answer requires a retriever, a re-ranker, a prompt builder, an LLM client, a citation formatter and a cache. A facade `Assistant.answer(question, user)` hides that orchestration; callers (an API endpoint, a CLI, a Slack bot) use one method.',
        'Facades reduce coupling and duplication (every caller would otherwise reimplement the orchestration). The risk is a facade growing into a “god object”; keep it thin, delegating real work to the components, which remain usable directly.'],
      c: ['tip', 'Facade: one simple method over an orchestration of components; keep it thin.'], on: ['facade'], note: 'class Assistant:\n    def answer(self, q, user): docs = self.retriever.search(q, user); …; return self.llm.complete(prompt)', m: ['wrap', 'simplified', 'stacked'] },
    { tag: 'CONCEPT', n: 'Proxy', h: 'Proxy: control access to an object',
      p: ['A proxy has the same interface as the real object and controls access to it: a **virtual proxy** creates the expensive object lazily on first use; a **protection proxy** checks permissions; a **caching proxy** returns stored results; a **remote proxy** represents an object in another process (RPC stubs). In Python, `__getattr__` delegation (module “Objects & the Data Model”) makes generic proxies tiny: forward every attribute the proxy does not define.',
        '`unittest.mock.Mock` objects, SQLAlchemy lazy-loaded relationships and `weakref.proxy` are proxies you already use.'],
      c: ['tip', 'Proxy: same interface, controlled access (lazy, protected, cached, remote); __getattr__ makes it short.'], on: ['proxy'], note: 'class LazyModel:\n    def __getattr__(self, name):\n        if self._model is None: self._model = load_model()\n        return getattr(self._model, name)', m: ['wrap', 'controlled', 'stacked'] },
    { tag: 'CONCEPT', n: 'Composite', h: 'Composite: treat parts and wholes uniformly',
      p: ['Intent: compose objects into **trees** and let clients treat single objects and groups the same way. A `Folder` and a `File` both implement `size()`; a folder’s `size()` sums its children’s. Menus, organisation charts, UI widgets, nested product bundles, and expression trees (an AST: `Add(Num(1), Mul(Num(2), Num(3)))` with `evaluate()`) are composites.',
        'Recursion does the work; the client calls `root.size()` and never checks whether it holds a leaf or a branch. Generators with `yield from` (module “Iteration & Generators”) make traversal (`walk()`) elegant.'],
      c: ['key', 'Composite: leaves and branches share an interface; branches delegate recursively to children.'], on: ['comp'], note: 'class Folder:\n    def size(self): return sum(child.size() for child in self.children)', m: ['wrap', 'controlled', 'tree'] },
    { tag: 'CONCEPT', n: 'Bridge & Flyweight', h: 'Bridge and Flyweight, briefly',
      p: ['**Bridge** separates an abstraction from its implementation so both can vary independently: a `Notification` (urgent, digest) using a `Channel` (email, SMS, Slack) through composition, instead of a class for every combination (`UrgentEmailNotification`…). It is composition over inheritance (module “OOP Foundations”) with a name.',
        '**Flyweight** shares immutable state between many objects to save memory: Python already does this for small ints and interned strings (module “CPython Internals & Performance”), and you apply it by sharing immutable objects (a frozen `Style` used by thousands of cells) or with `__slots__`-based records.'],
      c: ['tip', 'Bridge = two hierarchies joined by composition. Flyweight = share immutable state across many objects.'], on: ['decor', 'comp'], note: 'Notification(kind=Urgent(), channel=Slack(webhook))   ·   shared frozen Style objects', m: ['wrap', 'controlled', 'tree'] },
    { tag: 'TRADE-OFF', n: 'Which wrapper', h: 'Trade-off: telling the wrappers apart',
      p: ['Ask what the wrapper **changes**. Different interface out than in → **Adapter**. Same interface, extra behaviour, stackable → **Decorator**. Same interface, decides whether/when/how the real object is reached → **Proxy**. New, simpler interface over many objects → **Facade**.',
        'In code they can look identical (a class holding `self.inner`); the names communicate intent to readers. Choosing the right one also keeps responsibilities single: a caching layer should not also translate the vendor API.'],
      c: ['key', 'Different interface → Adapter. Same + behaviour → Decorator. Same + access control → Proxy. Simpler → Facade.'], on: ['adapter', 'decor', 'facade', 'proxy'], note: 'What changes? interface / behaviour / access / simplicity', m: ['wrap', 'named', 'tree'] },
    { tag: 'CASE', n: 'Stack', h: 'Case: a resilient repository stack',
      p: ['`repo = CachingRepo(RetryingRepo(MetricsRepo(SqlRepo(engine)), times=3), ttl=60)`: each class implements the same `Repo` protocol (`get`, `add`), does one job and delegates. Tests use `SqlRepo` replaced by `InMemoryRepo`; production toggles caching by configuration; metrics wrap the real calls only.',
        'Combined with an **adapter** for a vendor search API and a **facade** `CatalogService` used by the endpoints, you have a clean, testable architecture built from a handful of small classes.'],
      c: ['tip', 'Stack single-purpose decorators behind one protocol; swap layers by configuration or in tests.'], on: ['decor', 'proxy', 'adapter'], note: 'CachingRepo(RetryingRepo(MetricsRepo(SqlRepo(engine))))', m: ['wrap', 'named', 'applied'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: structural patterns',
      table: [['Pattern', 'Intent'], ['Adapter', 'foreign interface → your interface'], ['Decorator', 'same interface + behaviour, stackable'], ['Facade', 'simple front for a subsystem'], ['Proxy', 'same interface, controlled access'], ['Composite', 'uniform leaves and trees'], ['Bridge / Flyweight', 'independent variation / shared immutable state']],
      c: ['tip', 'Next: behavioural patterns I.'], on: ['adapter', 'decor', 'facade', 'proxy', 'comp'], note: 'Wrap with intent; name what you build.', m: ['wrap', 'named', 'applied'] },
  ],
  code: { title: 'PYTHON', src: `import time

class VendorSDK:                                   # a foreign API we cannot change
    def create_embeddings(self, input, model):
        class R: pass
        r = R(); r.data = [type("D", (), {"embedding": [len(t), 0.5]})() for t in input]
        return r

class VendorEmbedder:                              # Adapter
    def __init__(self, sdk, model="v1"): self.sdk, self.model = sdk, model
    def embed(self, texts): return [d.embedding for d in self.sdk.create_embeddings(input=texts, model=self.model).data]

print(VendorEmbedder(VendorSDK()).embed(["hi", "hello"]))

class InMemoryRepo:
    def __init__(self): self.rows = {}
    def get(self, key): time.sleep(0.01); return self.rows.get(key)
    def add(self, key, value): self.rows[key] = value

class LoggingRepo:                                 # Decorator (same interface + behaviour)
    def __init__(self, inner): self.inner = inner
    def get(self, key): print(f"  get {key}"); return self.inner.get(key)
    def add(self, key, value): print(f"  add {key}"); self.inner.add(key, value)

class CachingRepo:                                 # Decorator / caching proxy
    def __init__(self, inner): self.inner, self.cache = inner, {}
    def get(self, key):
        if key not in self.cache: self.cache[key] = self.inner.get(key)
        return self.cache[key]
    def add(self, key, value): self.cache.pop(key, None); self.inner.add(key, value)

repo = CachingRepo(LoggingRepo(InMemoryRepo()))
repo.add("a", 1); print(repo.get("a"), repo.get("a"))   # second get hits the cache: no log

class LazyModel:                                   # Virtual proxy via __getattr__
    def __init__(self, loader): self._loader, self._model = loader, None
    def __getattr__(self, name):
        if self._model is None:
            print("  loading model now"); self._model = self._loader()
        return getattr(self._model, name)
m = LazyModel(lambda: type("M", (), {"predict": lambda self, x: x * 2})())
print(m.predict(21), m.predict(1))

class File:
    def __init__(self, name, size): self.name, self._size = name, size
    def size(self): return self._size
class Folder:                                      # Composite
    def __init__(self, name, *children): self.name, self.children = name, list(children)
    def size(self): return sum(c.size() for c in self.children)
root = Folder("root", File("a.txt", 10), Folder("src", File("app.py", 30), File("util.py", 5)))
print(root.size())` },
  quiz: [
    ['A wrapper that converts a vendor SDK to your interface is…', ['Facade', 'Adapter', 'Proxy'], 1, 'Interface conversion.'],
    ['Difference between the Decorator pattern and @decorator?', ['None', 'Pattern wraps objects at run time with the same interface; @ wraps functions at definition', 'Pattern is faster'], 1, 'Same idea, different level.'],
    ['Folder.size() summing children’s size() is…', ['Composite', 'Bridge', 'Builder'], 0, 'Uniform leaves and branches.'],
  ] }),
/* == end structural-patterns == */
/* == behavioural-patterns == */
'behavioural-patterns': lesson({
  learn: ['Implement Strategy with functions and with classes', 'Implement Observer / pub-sub safely', 'Implement Command with undo and queues', 'Implement Iterator with generators', 'Choose between them', 'Avoid observer memory leaks'],
  met: ['Flexibility', 'Decoupling', 'Pythonic'],
  boxes: [['strategy', 'Strategy', 'route', 'swap algorithm'], ['observer', 'Observer', 'eye', 'notify subscribers'], ['command', 'Command', 'play', 'action as object'], ['iterator', 'Iterator', 'layers', 'traverse']],
  steps: [
    { tag: 'SETUP', n: 'Behaviour', h: 'Behavioural patterns: who does what, and who tells whom',
      p: ['Behavioural patterns assign responsibilities and define how objects communicate. The four most used in Python backends: **Strategy** (choose an algorithm at run time), **Observer** (notify many listeners of events), **Command** (turn an action into an object you can queue, log or undo), and **Iterator** (traverse without exposing internals).',
        'Python’s first-class functions shrink several of them dramatically, which is the main thing to demonstrate in interviews.'],
      c: ['key', 'Strategy, Observer, Command, Iterator: the behavioural patterns you will use weekly.'], on: ['strategy', 'observer', 'command', 'iterator'], note: 'pricing(strategy) · bus.publish(event) · queue.put(command) · for item in collection', m: ['high', '—', '—'] },
    { tag: 'CONCEPT', n: 'Strategy', h: 'Strategy: interchangeable algorithms',
      p: ['Intent: define a family of algorithms, encapsulate each, and make them interchangeable. Classic form: a `DiscountStrategy` interface with `apply(total)`, concrete classes per rule, and a context holding one. Pythonic form: **a function is a strategy**: `def checkout(total, discount=no_discount): return discount(total)` with `festive = lambda t: t * 0.9`. Choose by configuration: `STRATEGIES = {"festive": festive, "bulk": bulk}`.',
        'Use classes when a strategy needs configuration or state (`PercentOff(10)`, implementing `__call__`, module “Advanced OOP”) or several related methods. The “Strategy pattern” example in the Playground shows the function version.'],
      c: ['key', 'In Python a Strategy is usually just a function (or a callable object when it needs config).'], on: ['strategy'], note: 'def checkout(total, discount=no_discount): return round(discount(total), 2)\ncheckout(1500, STRATEGIES[plan])', m: ['high', 'swap', '—'] },
    { tag: 'CONCEPT', n: 'Observer', h: 'Observer: notify subscribers of events',
      p: ['Intent: when one object changes, notify dependents automatically, without the subject knowing who they are. Form: a subject keeps a list of callbacks; `subscribe(fn)` adds, `publish(event)` calls each. An **event bus** generalises it with event names: `bus.subscribe("order_paid", send_receipt)`; the order code publishes `order_paid` and does not import email, invoicing or analytics.',
        'This decoupling is how Django signals, GUI frameworks, webhooks and message brokers (Kafka, at the system level) work. The playground exercise “Observer (event bus)” has tests for ordering, unsubscribe and empty events.'],
      c: ['key', 'Observer/event bus: publishers do not know subscribers; new reactions = new subscribers.'], on: ['observer'], note: 'bus.subscribe("order_paid", send_receipt)\nbus.subscribe("order_paid", update_analytics)\nbus.publish("order_paid", order_id=101)', m: ['high', 'swap', 'decoupled'] },
    { tag: 'PROBLEM', n: 'Observer pitfalls', h: 'Observer pitfalls: leaks, errors, order',
      p: ['**Memory leaks**: a subscriber list holding bound methods keeps the subscriber objects alive forever (the “lapsed listener” problem). Use `weakref.WeakMethod`/`WeakSet` or explicit unsubscribe. **Error isolation**: one failing subscriber should not stop the others; catch, log and continue (or collect errors in an ExceptionGroup, module “Context Managers & Exceptions”). **Ordering and re-entrancy**: subscribers that publish events can cause loops; iterate over a **copy** of the list so subscribing during publish is safe.',
        '**Synchronous by default**: a slow subscriber delays the publisher; move heavy work to a queue or background task. In distributed systems the same pattern becomes pub/sub over a broker, with delivery guarantees to think about.'],
      c: ['warn', 'Observers leak via strong references, propagate errors, and can block publishers. Use weakrefs, isolation, queues.'], on: ['observer'], bad: [], note: 'for fn in list(self._subs[event]):\n    try: fn(**data)\n    except Exception: log.exception("subscriber failed")', m: ['high', 'swap', 'careful'] },
    { tag: 'CONCEPT', n: 'Command', h: 'Command: actions as objects',
      p: ['Intent: encapsulate a request as an object, so you can **queue** it, **log** it, **retry** it, **undo** it, or **send** it elsewhere. A command has `execute()` (and optionally `undo()`) and carries its parameters: `AddItem(cart, sku, qty)`. An invoker runs commands and keeps history for undo/redo.',
        'Backend versions: background job payloads (`{"task": "send_invoice", "order_id": 101}` handled by a worker), CQRS commands (`PlaceOrder(customer_id, lines)` handled by a handler), and LLM **tool calls** (the model emits a command name + JSON arguments; your code dispatches it). In Python a command can be a dataclass plus a handler registry, or simply a `functools.partial`.'],
      c: ['key', 'Command = action + parameters as an object: queue, log, retry, undo, or send it to a worker.'], on: ['command'], note: '@dataclass\nclass AddItem: sku: str; qty: int\n    def execute(self, cart): …; def undo(self, cart): …', m: ['high', 'queued', 'careful'] },
    { tag: 'SOLUTION', n: 'Undo', h: 'Undo/redo with a command history',
      p: ['Keep two stacks: `done` and `undone`. Executing a command pushes it on `done` and clears `undone`; `undo()` pops from `done`, calls `command.undo()`, pushes onto `undone`; `redo()` does the reverse. Each command stores whatever it needs to reverse itself (the previous value, the inserted row id).',
        'This is how editors, design tools and database migrations (upgrade/downgrade, module 14 of the SQL course) work. Commands that cannot be reversed (sending an email) should say so (`reversible = False`) rather than pretending.'],
      c: ['tip', 'Undo/redo = two stacks of commands that know how to reverse themselves.'], on: ['command'], note: 'history.execute(AddItem("lamp", 2)); history.undo(); history.redo()', m: ['high', 'undoable', 'careful'] },
    { tag: 'CONCEPT', n: 'Iterator', h: 'Iterator: traversal without exposing internals',
      p: ['Intent: access the elements of a collection sequentially without exposing its representation. Python builds this into the language (module “Iteration & Generators”): implement `__iter__` (ideally as a generator) and any `for` loop, comprehension or `sum` can traverse your structure. A tree can offer several traversals as methods returning generators: `tree.depth_first()`, `tree.breadth_first()`.',
        'So the GoF Iterator pattern is “invisible” in Python: you rarely write an iterator class by hand. That is one of Norvig’s examples of patterns absorbed by the language.'],
      c: ['tip', 'Python absorbed Iterator: implement __iter__ as a generator; offer extra traversals as generator methods.'], on: ['iterator'], note: 'def breadth_first(self):\n    queue = deque([self])\n    while queue: node = queue.popleft(); yield node; queue.extend(node.children)', m: ['high', 'undoable', 'built-in'] },
    { tag: 'CONCEPT', n: 'Mediator & memento', h: 'Mediator and Memento, briefly',
      p: ['**Mediator** centralises communication between many objects so they do not reference each other directly: a chat room relaying messages, an orchestrator coordinating services in a workflow (LangGraph’s graph runner mediates between agent nodes). It trades many-to-many coupling for a hub.',
        '**Memento** captures an object’s state so it can be restored later without exposing internals: snapshots for undo, checkpoints of a long-running job or agent state (LangGraph checkpointers are mementos). In Python, a memento is often a frozen dataclass or a deep copy of state.'],
      c: ['tip', 'Mediator = hub that coordinates peers. Memento = saved state snapshot for restore/undo.'], on: ['observer', 'command'], note: 'checkpoint = snapshot(agent_state)  …  restore(checkpoint)', m: ['high', 'undoable', 'built-in'] },
    { tag: 'CASE', n: 'LLM tools', h: 'Case: LLM tool calling as Command + Strategy',
      p: ['An agent receives a tool call from the model: `{"name": "search_orders", "arguments": {"customer_id": 7}}`. Your code maps the name to a handler (a **registry** of commands), validates arguments (Pydantic), executes, and logs the command for auditing; failed transient calls are retried. The model choice (Claude, local model) is a **strategy** injected into the agent; tool results are **published** as events to observers (tracing, cost tracking).',
        'Patterns are not academic here: they are exactly the structure of production agent frameworks.'],
      c: ['key', 'Tool calls are commands dispatched by registry; model choice is a strategy; tracing is observers.'], on: ['strategy', 'observer', 'command'], note: 'TOOLS[call.name](**Args.model_validate(call.arguments).model_dump())', m: ['high', 'composed', 'applied'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: behavioural patterns I',
      table: [['Pattern', 'Pythonic form'], ['Strategy', 'pass a function / callable object'], ['Observer', 'event bus with callbacks; weakrefs, isolation'], ['Command', 'dataclass + handler; queue, log, undo'], ['Iterator', '__iter__ as generator (built in)'], ['Mediator', 'hub/orchestrator'], ['Memento', 'state snapshots']],
      c: ['tip', 'Next: State, Template Method, Chain of Responsibility and Visitor.'], on: ['strategy', 'observer', 'command', 'iterator'], note: 'Functions as strategies, events as decoupling, actions as data.', m: ['high', 'composed', 'applied'] },
  ],
  code: { title: 'PYTHON', src: `from collections import defaultdict
from dataclasses import dataclass, field

def no_discount(t): return t
def festive(t): return t * 0.9
class PercentOff:                                  # strategy with configuration
    def __init__(self, pct): self.pct = pct
    def __call__(self, t): return t * (1 - self.pct / 100)
def checkout(total, discount=no_discount): return round(discount(total), 2)
print([checkout(1000, s) for s in (no_discount, festive, PercentOff(25))])

class EventBus:                                    # observer
    def __init__(self): self._subs = defaultdict(list)
    def subscribe(self, event, fn): self._subs[event].append(fn)
    def publish(self, event, **data):
        results = []
        for fn in list(self._subs[event]):
            try:
                results.append(fn(**data))
            except Exception as e:
                results.append(f"subscriber failed: {e}")
        return results

bus = EventBus()
bus.subscribe("order_paid", lambda **d: f"receipt for {d['order_id']}")
bus.subscribe("order_paid", lambda **d: 1 / 0)
bus.subscribe("order_paid", lambda **d: f"analytics {d['order_id']}")
print(bus.publish("order_paid", order_id=101))

@dataclass
class Cart:
    items: dict = field(default_factory=dict)

@dataclass
class AddItem:                                     # command with undo
    sku: str
    qty: int
    def execute(self, cart): cart.items[self.sku] = cart.items.get(self.sku, 0) + self.qty
    def undo(self, cart):
        cart.items[self.sku] -= self.qty
        if cart.items[self.sku] == 0: del cart.items[self.sku]

class History:
    def __init__(self, cart): self.cart, self.done, self.undone = cart, [], []
    def execute(self, cmd): cmd.execute(self.cart); self.done.append(cmd); self.undone.clear()
    def undo(self): cmd = self.done.pop(); cmd.undo(self.cart); self.undone.append(cmd)
    def redo(self): cmd = self.undone.pop(); cmd.execute(self.cart); self.done.append(cmd)

h = History(Cart())
h.execute(AddItem("lamp", 2)); h.execute(AddItem("desk", 1))
h.undo(); print(h.cart.items); h.redo(); print(h.cart.items)` },
  quiz: [
    ['Simplest Strategy in Python?', ['An abstract class per algorithm', 'Pass a function', 'A singleton'], 1, 'Functions are first-class.'],
    ['Classic observer memory leak?', ['Too many events', 'Subscriber list holding strong references to listeners', 'Recursion'], 1, 'Use weakrefs or unsubscribe.'],
    ['Which pattern makes undo/redo natural?', ['Command', 'Facade', 'Singleton'], 0, 'Commands know how to reverse themselves.'],
  ] }),
/* == end behavioural-patterns == */
/* == behavioural-patterns-2 == */
'behavioural-patterns-2': lesson({
  learn: ['Implement the State pattern (and the table-driven alternative)', 'Implement Template Method with hooks', 'Implement Chain of Responsibility (middleware)', 'Implement Visitor with singledispatch', 'Choose between state classes and transition tables', 'Recognise these patterns in frameworks'],
  met: ['States', 'Flow', 'Dispatch'],
  boxes: [['state', 'State', 'flag', 'behaviour per state'], ['template', 'Template method', 'layers', 'skeleton + hooks'], ['chain', 'Chain of resp.', 'route', 'pass along'], ['visitor', 'Visitor', 'eye', 'ops over a structure']],
  extra: { fsm: { k: 'chips', x: 500, y: 330, w: 860, l: 'ORDER LIFECYCLE', c: ['pending', '→ pay → paid', '→ ship → shipped', '→ deliver → delivered', 'pending/paid → cancel → cancelled'] } },
  steps: [
    { tag: 'SETUP', n: 'More patterns', h: 'Patterns for lifecycles, workflows and pipelines',
      p: ['This lesson covers four patterns behind lifecycles and processing pipelines. **State**: objects whose behaviour depends on their current state (orders, payments, documents, agents). **Template Method**: an algorithm skeleton with overridable steps. **Chain of Responsibility**: a request passed along handlers (middleware). **Visitor**: new operations over a structure without changing its classes.',
        'Each removes a different kind of tangled `if/elif` code.'],
      c: ['key', 'State, Template Method, Chain of Responsibility, Visitor: four ways to untangle conditionals.'], on: ['state', 'template', 'chain', 'visitor'], note: 'order.pay() · Exporter.export() · middleware(request) · render(ast_node)', m: ['—', '—', '—'] },
    { tag: 'PROBLEM', n: 'If soup', h: 'The problem: status checks everywhere',
      p: ['An `Order` with `if self.status == "pending": … elif self.status == "paid": …` in every method (`pay`, `ship`, `cancel`, `refund`) scatters the lifecycle rules across the class. Adding a status (“on_hold”) means editing every method; forgetting one creates an illegal transition, like shipping an unpaid order.',
        'The rules of a lifecycle are a **finite state machine**: states, events, and allowed transitions. Making that machine explicit is the goal.'],
      c: ['warn', 'Status ifs in every method scatter the lifecycle and allow illegal transitions.'], bad: ['state'], note: 'def ship(self):\n    if self.status == "paid": …\n    elif self.status == "pending": raise …   # repeated in every method', m: ['scattered', '—', '—'] },
    { tag: 'SOLUTION', n: 'Table', h: 'Solution 1: a transition table',
      p: ['When states differ only in **which transitions are allowed**, a table is the simplest correct design: `TRANSITIONS = {("pending", "pay"): "paid", ("paid", "ship"): "shipped", ("shipped", "deliver"): "delivered", ("pending", "cancel"): "cancelled", ("paid", "cancel"): "cancelled"}`. One `_transition(event)` method looks up `(self.status, event)` or raises `InvalidTransition`.',
        'The table is data: easy to read, test exhaustively, render as a diagram, and even store in configuration. The playground exercise “State pattern: an order lifecycle” uses it.'],
      c: ['key', 'If states only change allowed transitions, use a transition table: rules as data, one lookup.'], on: ['state'], o: { fsm: { hl: [0, 1, 2, 3, 4] } }, note: 'self.status = TRANSITIONS[(self.status, "pay")]   # KeyError → InvalidTransition', m: ['table', '—', '—'] },
    { tag: 'SOLUTION', n: 'State classes', h: 'Solution 2: the State pattern with classes',
      p: ['When states have different **behaviour** (not just transitions), give each state a class: `class Pending: def pay(self, order): order.state = Paid(); def ship(self, order): raise InvalidTransition`. The context (`Order`) delegates: `def pay(self): self.state.pay(self)`. Each state class holds the logic for that state; adding a state is adding a class.',
        'Choose the table for simple lifecycles, state classes when each state has significant logic (different pricing, notifications, validation). Libraries such as `transitions` or `python-statemachine` provide callbacks and diagrams when lifecycles grow.'],
      c: ['tip', 'State classes when each state has real behaviour; the context delegates to its current state object.'], on: ['state'], note: 'class Order:\n    def pay(self): self.state.pay(self)      # Pending.pay sets order.state = Paid()', m: ['classes', '—', '—'] },
    { tag: 'CONCEPT', n: 'Template method', h: 'Template Method: skeleton in the base, steps in subclasses',
      p: ['Intent: define an algorithm’s skeleton in a base class method and let subclasses override specific steps. `class Importer:\n    def run(self, path):\n        rows = self.parse(self.read(path))\n        valid = [r for r in rows if self.validate(r)]\n        self.save(valid); self.after_import(len(valid))` where `read`/`parse`/`save` are abstract and `validate`/`after_import` are **hooks** with defaults.',
        'It guarantees every importer follows the same flow (validation can’t be skipped) while varying the details. The Pythonic alternative passes the varying steps as **functions** (strategies) to a single `run_import(read, parse, save)` function; choose inheritance when the steps share state and there are many of them.'],
      c: ['key', 'Template method: base class owns the flow; subclasses fill steps; hooks have defaults.'], on: ['template'], note: 'class CsvImporter(Importer):\n    def read(self, p): …   def parse(self, text): …   def save(self, rows): …', m: ['classes', 'skeleton', '—'] },
    { tag: 'CONCEPT', n: 'Chain', h: 'Chain of Responsibility: middleware',
      p: ['Intent: pass a request along a chain of handlers; each handler either handles it, modifies it, or passes it to the next. Web **middleware** is the canonical example: authentication → rate limiting → logging → the view, each wrapping `next(request)`. Also: support-ticket escalation, validation pipelines, LLM guardrails (input filter → PII redactor → prompt-injection detector → model).',
        'Pythonic implementation: a list of functions each taking `(request, next_handler)`, composed with `functools.reduce` into one callable, the same structure as ASGI/Starlette middleware and Django’s middleware stack.'],
      c: ['key', 'Chain of responsibility = middleware: each handler acts or calls next.'], on: ['chain'], f: [['chain', 'visitor', 'good', 'next']], note: 'def auth(req, nxt): if not req.user: return 401; return nxt(req)\napp = build_chain([auth, rate_limit, log], view)', m: ['classes', 'skeleton', 'pipeline'] },
    { tag: 'CONCEPT', n: 'Visitor', h: 'Visitor: new operations over a fixed structure',
      p: ['Intent: add operations over a structure of different node types (an AST, a document, a product catalogue) without editing the node classes. Classic form: double dispatch with `node.accept(visitor)` calling `visitor.visit_Number(node)`. Python’s `ast.NodeVisitor` uses name-based dispatch (`visit_` + class name).',
        'The most Pythonic form is **`functools.singledispatch`** (module “Functions & Closures”): `@singledispatch def evaluate(node): …` with `@evaluate.register def _(n: Add): return evaluate(n.left) + evaluate(n.right)`. Each operation (evaluate, pretty-print, type-check) is a separate dispatch function; node classes stay plain data. Python 3.10’s `match` statement with class patterns is another option.'],
      c: ['tip', 'Visitor in Python: singledispatch functions or match/case over node classes; nodes stay plain data.'], on: ['visitor'], note: '@singledispatch\ndef evaluate(node): raise TypeError(node)\n@evaluate.register\ndef _(n: Add): return evaluate(n.left) + evaluate(n.right)', m: ['classes', 'skeleton', 'dispatch'] },
    { tag: 'THEORY', n: 'match', h: 'Theory: structural pattern matching as a pattern tool',
      p: ['Python 3.10 added `match`/`case` (PEP 634) with **structural patterns**: `case Add(left=l, right=r): …`, `case {"type": "order", "id": int(oid)}: …`, `case [first, *rest]: …`. Class patterns check `isinstance` and extract attributes (positional matching uses `__match_args__`, which dataclasses generate). It is ideal for **parsing** messages, JSON events, tool calls and ASTs.',
        'It complements rather than replaces polymorphism: use methods when behaviour belongs to the type; use `match` when you destructure data from outside (events, JSON) or implement an operation over many types in one place (a visitor).'],
      c: ['key', 'match/case destructures objects, dicts and sequences: great for events, JSON and ASTs.'], on: ['visitor'], note: 'match event:\n    case {"type": "order_paid", "id": int(oid)}: handle_paid(oid)\n    case {"type": "refund", **rest}: handle_refund(rest)', m: ['classes', 'skeleton', 'match'] },
    { tag: 'CASE', n: 'Agent loop', h: 'Case: an agent as a state machine with middleware',
      p: ['A support agent moves through states: `gathering_info → searching → answering → escalated` (State with a transition table), every user message passes a chain of guardrails (Chain of Responsibility), each tool-call result is handled by `match` on its type (Visitor-style dispatch), and every subclass of `Workflow` follows the same `run()` skeleton with hooks for logging (Template Method).',
        'Frameworks like LangGraph make these patterns explicit (graph = state machine, nodes = handlers), and knowing the patterns makes such frameworks easy to learn.'],
      c: ['tip', 'Agent frameworks are state machines + middleware chains + dispatch; patterns make them readable.'], on: ['state', 'chain', 'visitor', 'template'], note: 'state = TRANSITIONS[(state, event)] · msg = guardrails(msg) · match result: case ToolError(): …', m: ['classes', 'skeleton', 'applied'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: behavioural patterns II',
      table: [['Pattern', 'Pythonic form'], ['State', 'transition table, or state classes with delegation'], ['Template method', 'base class run() + abstract steps + hooks'], ['Chain of responsibility', 'list of (request, next) handlers = middleware'], ['Visitor', 'singledispatch / match-case over node types'], ['match/case', 'destructure events, JSON, ASTs']],
      c: ['tip', 'Next: Pythonic and architecture patterns.'], on: ['state', 'template', 'chain', 'visitor'], note: 'Make lifecycles, flows and dispatch explicit.', m: ['classes', 'skeleton', 'applied'] },
  ],
  code: { title: 'PYTHON', src: `from dataclasses import dataclass
from functools import singledispatch, reduce

class InvalidTransition(Exception): pass

class Order:
    TRANSITIONS = {("pending", "pay"): "paid", ("paid", "ship"): "shipped",
                   ("shipped", "deliver"): "delivered",
                   ("pending", "cancel"): "cancelled", ("paid", "cancel"): "cancelled"}
    def __init__(self): self.status = "pending"
    def _go(self, event):
        try:
            self.status = self.TRANSITIONS[(self.status, event)]
        except KeyError:
            raise InvalidTransition(f"cannot {event} when {self.status}") from None
        return self
    def pay(self): return self._go("pay")
    def ship(self): return self._go("ship")
    def cancel(self): return self._go("cancel")

o = Order()
print(o.pay().ship().status)
try: o.cancel()
except InvalidTransition as e: print("InvalidTransition:", e)

def auth(req, nxt):
    return {"status": 401} if not req.get("user") else nxt(req)
def log(req, nxt):
    print("  ->", req["path"]); res = nxt(req); print("  <-", res["status"]); return res
def view(req):
    return {"status": 200, "body": f"hello {req['user']}"}
def build_chain(middlewares, endpoint):
    return reduce(lambda nxt, mw: (lambda req, mw=mw, nxt=nxt: mw(req, nxt)), reversed(middlewares), endpoint)
app = build_chain([log, auth], view)
print(app({"path": "/me", "user": "ada"}), app({"path": "/me"}))

@dataclass
class Num: value: float
@dataclass
class Add: left: object; right: object
@dataclass
class Mul: left: object; right: object

@singledispatch
def evaluate(node): raise TypeError(node)
@evaluate.register
def _(n: Num): return n.value
@evaluate.register
def _(n: Add): return evaluate(n.left) + evaluate(n.right)
@evaluate.register
def _(n: Mul): return evaluate(n.left) * evaluate(n.right)

def show(node):
    match node:
        case Num(value=v): return str(v)
        case Add(left=l, right=r): return f"({show(l)} + {show(r)})"
        case Mul(left=l, right=r): return f"{show(l)} * {show(r)}"
tree = Add(Num(1), Mul(Num(2), Num(3)))
print(show(tree), "=", evaluate(tree))` },
  quiz: [
    ['Order states differ only in allowed transitions. Best design?', ['State classes', 'A transition table', 'More ifs'], 1, 'Rules as data.'],
    ['Web middleware is an example of…', ['Visitor', 'Chain of Responsibility', 'Builder'], 1, 'Each handler acts or passes on.'],
    ['Pythonic Visitor implementation?', ['accept() on every node', 'functools.singledispatch or match/case', 'Global variables'], 1, 'Nodes stay plain data.'],
  ] }),
/* == end behavioural-patterns-2 == */
/* == architecture-patterns == */
'architecture-patterns': lesson({
  learn: ['Build registries and plugin systems', 'Apply dependency injection and a composition root', 'Implement Repository and Unit of Work', 'Use the Service Layer to orchestrate use cases', 'Recognise common Python anti-patterns', 'Connect patterns to a clean architecture'],
  met: ['Layers', 'Testability', 'Smells'],
  boxes: [['api', 'API / CLI', 'globe', 'thin adapters'], ['svc', 'Service layer', 'gear', 'use cases'], ['domain', 'Domain model', 'layers', 'rules'], ['repo', 'Repository', 'db', 'persistence'], ['uow', 'Unit of work', 'shield', 'transaction']],
  steps: [
    { tag: 'SETUP', n: 'Architecture', h: 'Patterns at the scale of an application',
      p: ['Beyond the GoF catalogue, a few patterns shape whole Python backends. Harry Percival and Bob Gregory’s *Architecture Patterns with Python* (“Cosmic Python”, 2020) popularised them: a **domain model** with the business rules, a **repository** for persistence, a **unit of work** for transactions, a **service layer** for use cases, thin **adapters** (FastAPI routes, CLI commands, message handlers) at the edges, and **dependency injection** to wire it together.',
        'The goal is the same as SOLID: business rules that do not depend on frameworks or databases, so they are easy to test and change.'],
      c: ['key', 'Domain model + repository + unit of work + service layer + thin adapters + DI.'], on: ['api', 'svc', 'domain', 'repo', 'uow'], f: [['api', 'svc', 'good'], ['svc', 'domain', 'good'], ['svc', 'uow', 'good'], ['uow', 'repo', 'good']], note: 'FastAPI route → service.place_order(...) → domain rules → uow.orders.add(...) → uow.commit()', m: ['layered', '—', '—'] },
    { tag: 'CONCEPT', n: 'Registry & plugins', h: 'Registries and plugin systems',
      p: ['A **registry** maps names to implementations, filled by decorators (`@register("csv")`, module “Decorators Inside Out”) or `__init_subclass__` (module “Metaprogramming”). A **plugin system** extends this across packages: third-party packages declare **entry points** in `pyproject.toml` (`[project.entry-points."myapp.exporters"] pdf = "myapp_pdf:PdfExporter"`), and the host discovers them with `importlib.metadata.entry_points(group="myapp.exporters")`. That is how pytest plugins, Flask extensions and many CLIs load add-ons.',
        'Registries are Open/Closed in practice: new capability without editing the core. The module “Interview Capstones” capstone builds an event-driven plugin system.'],
      c: ['tip', 'In-process: decorator/__init_subclass__ registries. Cross-package: entry points + importlib.metadata.'], on: ['svc'], note: 'for ep in entry_points(group="myapp.exporters"): EXPORTERS[ep.name] = ep.load()', m: ['layered', 'plugins', '—'] },
    { tag: 'CONCEPT', n: 'Repository', h: 'Repository: a collection-like persistence interface',
      p: ['Intent: give the domain a simple, collection-like interface for storing and retrieving aggregates (`repo.add(order)`, `repo.get(order_id)`, `repo.list_by_customer(id)`), hiding the ORM or SQL behind it. The domain and service code depend on the `Repository` **protocol**; implementations are `SqlAlchemyOrderRepo`, `InMemoryOrderRepo` (for tests), maybe `DynamoOrderRepo`.',
        'Benefits: tests run without a database, persistence technology can change, and queries live in one place instead of being sprinkled through views. Keep repositories focused on aggregates; complex reporting queries can bypass them (read models).'],
      c: ['key', 'Repository: collection-like add/get/list interface; SQL hidden behind it; in-memory fake for tests.'], on: ['repo'], note: 'class OrderRepo(Protocol):\n    def add(self, order: Order) -> None: ...\n    def get(self, order_id: int) -> Order: ...', m: ['layered', 'repo', '—'] },
    { tag: 'CONCEPT', n: 'Unit of Work', h: 'Unit of Work: one transaction per use case',
      p: ['Intent: track changes during a business operation and commit them **atomically** (or roll back). As a context manager: `with uow:\n    order = uow.orders.get(order_id)\n    order.pay(amount)\n    uow.commit()`. On exceptions, `__exit__` rolls back (module “Context Managers & Exceptions”). The UoW owns the session/connection and exposes repositories that share it, so all changes in one use case are in one transaction.',
        'SQLAlchemy’s `Session` is itself a unit of work; wrapping it gives you a framework-free interface and an easy `FakeUnitOfWork` for tests (with a `committed` flag to assert on).'],
      c: ['key', 'Unit of Work = context manager owning the transaction and the repositories that share it.'], on: ['uow', 'repo'], note: 'with uow:\n    order = uow.orders.get(101); order.pay(499); uow.commit()', m: ['layered', 'repo + uow', '—'] },
    { tag: 'CONCEPT', n: 'Service layer', h: 'Service layer: one function per use case',
      p: ['A service layer exposes the application’s **use cases** (`place_order`, `cancel_order`, `allocate_stock`) as functions or methods that take primitive inputs and collaborators: `def place_order(customer_id, lines, uow, payments): with uow: …`. It orchestrates domain objects, repositories, external services and events; it contains no HTTP and no SQL.',
        'Then every adapter is thin: the FastAPI route parses the request (Pydantic), calls the service, maps domain exceptions to status codes; a CLI or a queue consumer calls the same service. Each use case is tested once, at the service level, with fakes.'],
      c: ['tip', 'Service functions = use cases. Routes, CLIs and consumers become thin adapters calling them.'], on: ['svc', 'api'], note: '@app.post("/orders")\ndef create(body: OrderIn, uow=Depends(get_uow)): return {"id": services.place_order(body.customer_id, body.lines, uow)}', m: ['layered', 'service', '—'] },
    { tag: 'THEORY', n: 'Dependency rule', h: 'Theory: the dependency rule',
      p: ['Clean/hexagonal architecture (Robert Martin, Alistair Cockburn’s “ports and adapters”) reduces to one rule: **source code dependencies point inward**. The domain imports nothing from the outer layers; the service layer imports the domain and **abstract ports** (repository and gateway protocols); adapters (SQLAlchemy, Stripe, FastAPI) implement the ports and import inward. A **composition root** (`bootstrap()` / `create_app()`) is the only place that knows every concrete class.',
        'Check it with a simple test: can you run your domain and service tests with no database, no network and no web framework installed? If yes, the rule holds.'],
      c: ['key', 'Dependencies point inward; adapters implement ports; one composition root wires concretes.'], on: ['domain', 'svc'], note: 'domain ← services ← adapters (sql, http, stripe)      bootstrap() wires everything', m: ['inward', 'service', '—'] },
    { tag: 'PROBLEM', n: 'Anti-patterns', h: 'Common Python anti-patterns',
      p: ['**God object / god module**: `utils.py` with 3,000 lines, or a `Manager` class that does everything. **Anemic domain + fat views**: all rules in route handlers, models as plain bags of fields. **Hidden globals**: module-level clients and settings read everywhere (hard to test). **Java-isms**: getters/setters, interfaces with one implementation, factories for everything. **Catch-all exception handling** that hides failures. **Inheritance for reuse** (module “OOP Foundations”).',
        'Also: **circular imports** between layers (a sign the dependency rule is broken, module “Modules, Packaging & Testing”), and **premature patterns**: adding a repository, UoW and service layer to a 200-line script.'],
      c: ['warn', 'God modules, fat views, hidden globals, Java-isms, catch-all handlers and premature patterns.'], bad: ['api', 'domain'], note: 'utils.py (3,000 lines) · views with SQL + rules + HTTP · global client everywhere', m: ['tangled', 'smells', '—'] },
    { tag: 'TRADE-OFF', n: 'How much', h: 'Trade-off: how much architecture?',
      p: ['A CRUD admin with few rules is perfectly served by Django or FastAPI + SQLAlchemy directly in the routes. Add a service layer when the same use case is reached from several adapters or rules grow; add repositories and a unit of work when tests need to run without a database or persistence may change; add events and a message bus when side effects multiply.',
        'Introduce each pattern when its pain appears, and say this explicitly in design interviews: it shows you can match architecture to the problem.'],
      c: ['tip', 'Add layers when their pain appears: service layer, then repository + UoW, then events.'], on: ['svc', 'repo', 'uow'], note: 'CRUD → direct; growing rules → services; testing pain → repo + UoW; many side effects → events', m: ['matched', 'judged', '—'] },
    { tag: 'CASE', n: 'Your platform', h: 'Case: restructuring a workforce platform',
      p: ['Imagine a Django platform with submission processing inside views (slow, hard to test). Restructured: `services.submit_timesheet(employee_id, entries, uow, bus)` validates through the domain (`Timesheet.add_entry` enforces rules), saves through `uow.timesheets`, commits, and publishes `TimesheetSubmitted`; a background consumer handles heavy processing. Views become ten-line adapters; tests use `FakeUnitOfWork` and a recording bus.',
        'That is the same move as a “move processing out of the request” performance fix, done at the design level, with patterns from this module doing each job.'],
      c: ['tip', 'Service + domain + repo/UoW + events turns fat views into thin adapters and fast tests.'], on: ['api', 'svc', 'domain', 'repo', 'uow'], note: 'view → services.submit_timesheet(…) → domain rules → uow.commit() → bus.publish(TimesheetSubmitted)', m: ['inward', 'tested', 'applied'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: Pythonic and architecture patterns',
      table: [['Pattern', 'Role'], ['Registry / plugins', 'extend without editing (entry points)'], ['Repository', 'collection-like persistence port'], ['Unit of Work', 'transaction boundary (context manager)'], ['Service layer', 'use cases; adapters stay thin'], ['Dependency rule', 'inward dependencies + composition root'], ['Anti-patterns', 'god objects, fat views, globals, Java-isms']],
      c: ['tip', 'Do the pattern exercises in the Playground. Next module: metaprogramming.'], on: ['api', 'svc', 'domain', 'repo', 'uow'], note: 'Rules in the middle, frameworks at the edges.', m: ['inward', 'tested', 'applied'] },
  ],
  code: { title: 'PYTHON', src: `from dataclasses import dataclass, field
from typing import Protocol

class OutOfStock(Exception): pass

@dataclass
class Product:                                     # domain model with a rule
    sku: str
    stock: int
    def allocate(self, qty):
        if qty > self.stock:
            raise OutOfStock(self.sku)
        self.stock -= qty

class ProductRepo(Protocol):
    def get(self, sku: str) -> Product: ...
    def add(self, product: Product) -> None: ...

class InMemoryRepo:
    def __init__(self, products): self._p = {p.sku: p for p in products}
    def get(self, sku): return self._p[sku]
    def add(self, product): self._p[product.sku] = product

class FakeUnitOfWork:                              # unit of work as a context manager
    def __init__(self, products):
        self.products = InMemoryRepo(products)
        self.committed = False
    def __enter__(self): return self
    def __exit__(self, et, e, tb):
        if et: self.rollback()
        return False
    def commit(self): self.committed = True
    def rollback(self): print("  rolled back")

@dataclass
class RecordingBus:
    events: list = field(default_factory=list)
    def publish(self, name, **data): self.events.append((name, data))

def allocate(sku, qty, uow, bus):                 # service layer: one use case
    with uow:
        product = uow.products.get(sku)
        product.allocate(qty)
        uow.commit()
    bus.publish("allocated", sku=sku, qty=qty)
    return product.stock

uow, bus = FakeUnitOfWork([Product("DESK", 3)]), RecordingBus()
print(allocate("DESK", 2, uow, bus), uow.committed, bus.events)
try:
    allocate("DESK", 5, FakeUnitOfWork([Product("DESK", 1)]), bus)
except OutOfStock as e:
    print("OutOfStock:", e)` },
  quiz: [
    ['What does a Unit of Work guarantee?', ['Faster queries', 'All changes of a use case commit or roll back together', 'Caching'], 1, 'Transaction boundary.'],
    ['Where do routes fit in this architecture?', ['They hold business rules', 'Thin adapters calling the service layer', 'They are the domain'], 1, 'Rules stay in the middle.'],
    ['How do third-party packages register plugins with your app?', ['Editing your code', 'Entry points discovered via importlib.metadata', 'Environment variables'], 1, 'Like pytest plugins.'],
  ] }),
/* == end architecture-patterns == */
};
