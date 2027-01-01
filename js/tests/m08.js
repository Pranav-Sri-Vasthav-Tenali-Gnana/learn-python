export default {
/* == creational-patterns == */
'creational-patterns': [
  ["m", "A web server runs with four worker processes. The ticket numbers come from a singleton counter. What happens?", ["All numbers are unique","Only the first process can sell","Python shares the object between the processes","Each process has its own counter, so numbers occur several times"], 3, "“Only one” holds per process. Numbers for the whole system belong in the database."],
  ["m", "What is the simplest Pythonic factory?", ["An abstract factory class","A metaclass","A function or a dict mapping names to classes/callables","A singleton"], 2, "Classes are callables already."],
  ["m", "What distinguishes the classic factory method from a dict of classes?", ["It is faster","It works without classes","It always returns the same object","The subclass decides by overriding a gap in a process; the dict decides by a value"], 3, "Choose by the class of the creator, or by a key at run time."],
  ["m", "Abstract Factory creates…", ["one object","singletons","families of related objects that must be used together (e.g. a UI theme’s widgets)","copies"], 2, "Consistency across products."],
  ["m", "Builder is useful when…", ["objects are tiny","you need one instance","cloning","construction has many optional steps or parameters and should read clearly"], 3, "Fluent step-by-step construction."],
  ["m", "Why is Builder less needed in Python than Java?", ["Python has no classes","It is deprecated","Keyword arguments with defaults and dataclasses cover many cases","GIL"], 2, "Telescoping constructors are rare."],
  ["m", "The most Pythonic singleton is…", ["A metaclass","A class decorator","Borg","A module-level instance (modules are imported once)"], 3, "Simple and explicit."],
  ["m", "Main problem with singletons?", ["Speed","Memory","Hidden global state that complicates testing and coupling","They cannot have methods"], 2, "Prefer dependency injection."],
  ["m", "`copy.copy(template).notes.append(\"x\")`. What does the template look like afterwards?", ["Unchanged","It is empty","A TypeError is raised","It has the new note too: the inner list is the same one"], 3, "A flat copy shares inner lists. A frozen template and `replace` avoid that."],
  ["m", "Borg (monostate) pattern shares…", ["the instance","methods","state: all instances share one __dict__","nothing"], 2, "Instances differ but state is shared."],
  ["m", "A self-registering factory typically uses…", ["global variables only","__init_subclass__ or a registration decorator","eval","reflection over files"], 1, "Open/closed extension."],
  ["m", "Which built-in is an example of an alternative constructor?", ["len","print","id","dict.fromkeys"], 3, "Also datetime.fromisoformat, int.from_bytes."],
  ["m", "A singleton stores its object in `__new__` and sets `self.next = 1` in `__init__`. What does the second call of the class do?", ["It returns the object unchanged","It raises","It returns the same object, but `__init__` runs again and resets `next`","It creates a second object"], 2, "After `__new__` Python calls `__init__` each time the result is an instance of the class."],
  ["m", "What is the price of creating the database connection only at the first use?", ["More memory","A wrong password is noticed only by the first user, not at the start","It works only with threads","None"], 1, "Servers often create early on purpose, in order to fail early."],
  ["m", "Why is `cls(...)` in a classmethod factory better than hard-coding the class?", ["Shorter","Subclasses inherit the factory and get instances of their own type","Faster","Required"], 1, "Polymorphic construction."],
  ["m", "In tests, factories help by…", ["slowing down tests","centralising test data creation with sensible defaults (factory_boy style)","removing asserts","nothing"], 1, "make_user(name=\"x\")."],
  ["m", "Which is a sign you need a factory?", ["One class with one constructor","if/elif chains choosing classes based on configuration in many places","Pure functions","Constants"], 1, "Centralise the decision."],
  ["m", "Dependency injection containers mainly automate…", ["testing","object creation and wiring of dependencies","logging","caching"], 1, "Construction concerns."],
  ["m", "`functools.partial(Connection, timeout=5)` acts as…", ["a singleton","a pre-configured factory","a builder","a prototype"], 1, "Callable that creates configured objects."],
  ["m", "A metaclass-based singleton overrides…", ["__new__ of the class","__call__ of the metaclass","__init__","__del__"], 1, "Intercepts every instantiation."],
  ["o", `class Csv:
    def export(self, rows): return "csv:" + str(len(rows))
class Json:
    def export(self, rows): return "json:" + str(len(rows))
EXPORTERS = {"csv": Csv, "json": Json}
def make(kind): return EXPORTERS[kind]()
print(make("json").export([1, 2]), make("csv").export([]))`, ["csv:2 json:0","KeyError","json:2 csv:0","json:2 json:0"], 2, "A dict-based factory."],
  ["o", `class Shape:
    registry = {}
    def __init_subclass__(cls, kind, **kw):
        super().__init_subclass__(**kw)
        Shape.registry[kind] = cls
    @classmethod
    def create(cls, kind, *a): return Shape.registry[kind](*a)
class Circle(Shape, kind="circle"):
    def __init__(self, r): self.r = r
print(type(Shape.create("circle", 2)).__name__, list(Shape.registry))`, ["Shape ['circle']","KeyError","Circle []","Circle ['circle']"], 3, "Self-registering subclasses."],
  ["o", `class Query:
    def __init__(self): self.parts = []
    def select(self, *c): self.parts.append("SELECT " + ", ".join(c)); return self
    def where(self, cond): self.parts.append("WHERE " + cond); return self
    def build(self): return " ".join(self.parts)
print(Query().select("id", "name").where("age > 18").build())`, ["SELECT id name WHERE age > 18","WHERE age > 18 SELECT id, name","SELECT id, name WHERE age > 18","TypeError"], 2, "Each method returns `self`, so that the calls can be chained."],
  ["o", `class One:
    _obj = None
    def __new__(cls, *a):
        if cls._obj is None: cls._obj = super().__new__(cls)
        return cls._obj
    def __init__(self, n=0): self.n = n
a = One(5)
b = One()
print(a is b, a.n)`, ["True 5","False 5","TypeError","True 0"], 3, "The same object, but `__init__` runs again with the default 0."],
  ["o", `class Single(type):
    _inst = {}
    def __call__(cls, *a):
        if cls not in cls._inst:
            cls._inst[cls] = super().__call__(*a)
        return cls._inst[cls]
class Db(metaclass=Single):
    def __init__(self, url): self.url = url
a, b = Db("x"), Db("y")
print(a is b, b.url)`, ["True x","False y","True y","TypeError"], 0, "Second call returns the cached instance (url unchanged)."],
  ["o", `class Borg:
    _shared = {}
    def __init__(self): self.__dict__ = self._shared
a, b = Borg(), Borg()
a.x = 1
print(b.x, a is b)`, ["1 False","1 True","AttributeError","None False"], 0, "Shared state, distinct instances."],
  ["o", `import copy
class Doc:
    def __init__(self, tags): self.tags = tags
proto = Doc(["draft"])
d1 = copy.copy(proto); d2 = copy.deepcopy(proto)
d1.tags.append("x"); d2.tags.append("y")
print(proto.tags, d2.tags)`, ["['draft', 'x'] ['draft', 'y']","['draft'] ['draft', 'y']","['draft', 'x', 'y'] ['draft', 'y']","TypeError"], 0, "Prototype: shallow copies share the list."],
  ["o", `class Animal:
    def speak(self): return self.make_sound().upper()
    def make_sound(self): raise NotImplementedError
class Dog(Animal):
    def make_sound(self): return "woof"
print(Dog().speak())`, ["WOOF","woof","NotImplementedError","TypeError"], 0, "Factory-method-like hook."],
  ["o", `from functools import partial
class Conn:
    def __init__(self, host, timeout=1): self.host, self.timeout = host, timeout
fast = partial(Conn, timeout=0.5)
c = fast("db")
print(c.host, c.timeout, type(c).__name__)`, ["db 0.5 Conn","db 1 Conn","db 0.5 partial","TypeError"], 0, "partial as a factory."],
  ["o", `class Pool:
    def __init__(self, make, size):
        self.free = [make() for _ in range(size)]
    def acquire(self): return self.free.pop()
    def release(self, x): self.free.append(x)
made = []
p = Pool(lambda: made.append(1) or len(made), 2)
x = p.acquire(); p.release(x); y = p.acquire()
print(len(made), x == y)`, ["2 True","3 False","2 False","1 True"], 0, "Objects are reused, not recreated."],
  ["o", `KINDS = {}
def kind(name):
    def enter(cls):
        KINDS[name] = cls
        return cls
    return enter
@kind("day")
class Day: pass
@kind("day")
class Evening: pass
print(len(KINDS), KINDS["day"].__name__)`, ["1 Evening","2 Day","1 Day","ValueError"], 0, "The second entry quietly replaces the first. A good decorator refuses it."],
  ["o", `class Theme:
    def button(self): raise NotImplementedError
    def checkbox(self): raise NotImplementedError
class Dark(Theme):
    def button(self): return "dark-button"
    def checkbox(self): return "dark-checkbox"
def render(theme): return [theme.button(), theme.checkbox()]
print(render(Dark()))`, ["['dark-button', 'dark-checkbox']","NotImplementedError","['dark-button']","[]"], 0, "Abstract factory producing a consistent family."],
  ["t", "Compare Factory Method, Abstract Factory and a simple factory function in Python.", "A simple factory is a function (or dict lookup) that returns an instance of the right class given input: `make_exporter(\"csv\")`. Factory Method puts creation in an overridable method so subclasses decide the concrete product (`Dialog.create_button()`), useful in frameworks with template methods. Abstract Factory is an object providing several creation methods for a family of related products that must match (all widgets of one theme, all clients of one cloud provider). In Python, because classes are first-class callables, simple factories (functions, dicts, partials, classmethods) cover most needs; use the heavier patterns when variation comes in families or is decided by subclasses."],
  ["t", "Why are singletons discouraged, and what are better alternatives in Python?", "Singletons are global mutable state in disguise: hidden dependencies (any code can reach them), shared state between tests, difficulty substituting fakes, and concurrency issues. Enforcing “only one instance” in the class also conflates lifecycle management with behaviour. Alternatives: create one instance in the composition root and pass it where needed (dependency injection); a module-level instance when a single process-wide object is natural (logging config, a settings object), with a way to override it in tests; or a factory function with caching (`functools.cache`) that can be cleared."],
  ["t", "When is the Builder pattern still useful in Python?", "When construction is a multi-step process with validation between steps, when the object being built is immutable but assembled incrementally, or when building a domain-specific language: SQL/query builders (SQLAlchemy select().where()), HTTP request builders, test data builders, document/report generators, configuration of complex pipelines. For objects that only need many optional parameters, keyword arguments with defaults, dataclasses and `dataclasses.replace` are simpler."],
  ["t", "Explain self-registering factories and their trade-offs.", "Each implementation registers itself with a central registry at definition time, typically via `__init_subclass__` (with a class keyword like `kind=\"csv\"`) or a decorator (`@register(\"csv\")`). The factory then looks up the registry by key, so adding a new type requires no changes to the factory (open/closed). Trade-offs: registration only happens if the module is imported (needs an explicit import list or entry points), registry keys must be unique (check for duplicates), and implicit registration is harder to trace; tests may need isolated registries."],
  ["t", "How does the Prototype pattern map to Python, and what are the pitfalls?", "Prototype creates objects by cloning a configured template: in Python via `copy.copy` (shallow) or `copy.deepcopy`, or `dataclasses.replace` for dataclasses, optionally customised with `__copy__`/`__deepcopy__`. Pitfalls: shallow copies share mutable nested data (changing one clone’s list changes the prototype), deep copies can be expensive or fail on resources (locks, sockets), and identity-based data (ids, timestamps) must often be regenerated after cloning. Immutable prototypes avoid most issues."],
  ["t", "How would you implement lazy initialisation safely in a multi-threaded program?", "Use double-checked locking: check whether the resource exists; if not, acquire a lock, check again, create it and store it. `functools.cache` on a zero-argument factory function is also thread-safe for the cache structure but may call the factory twice under contention. For per-instance lazy attributes, cached_property is not locked since 3.12, so add a lock if creation must happen once. For module-level heavy objects, module `__getattr__` or an explicit `get_client()` function with a lock works well."],
  ["t", "What is an object pool and when should you use one?", "An object pool keeps a set of reusable, expensive-to-create objects (database connections, HTTP connections, threads, large buffers): callers acquire one, use it, and release it back instead of creating and destroying objects each time. Pools bound concurrency (max size) and amortise creation cost. Use existing pools (DB drivers, SQLAlchemy, httpx clients, ThreadPoolExecutor) rather than writing your own; when you must, handle validation of returned objects, timeouts on acquire, maximum size, and resetting state between users. Release with a context manager to avoid leaks."],
  ["t", "Compare a metaclass singleton, a module-level instance and dependency injection.", "Metaclass singleton: guarantees one instance per class by overriding metaclass `__call__`; heavy machinery, hides the constraint, complicates subclassing and tests (state persists). Module-level instance: simple and explicit (`settings = Settings()`), naturally single per process; tests can monkeypatch the module attribute, but code reaching for the global remains coupled. Dependency injection: create one instance in the composition root and pass it to whoever needs it; the “single” is a wiring decision, tests pass fakes, no global access. Prefer DI for application services, module instances for simple configuration."],
  ["t", "How do classmethods implement alternative constructors, and how do they relate to factories?", "A classmethod receives the class (`cls`) and returns `cls(...)` built from another representation: `Date.fromisoformat`, `User.from_dict`, `Config.from_env`. They are factories attached to the type, discoverable and polymorphic: subclasses inherit them and get instances of their own type. Use them for conversion and parsing; keep `__init__` as the canonical constructor taking already-validated parts. For choosing between different classes, use a separate factory function or registry."],
  ["t", "How do factories improve testability?", "Code that creates its dependencies internally (`self.db = PostgresDb(url)`) cannot be tested without a real database. Receiving a factory or an instance (`def __init__(self, db_factory=PostgresDb)`) lets tests substitute fakes. Test-data factories (factory_boy, or simple `make_user(**overrides)` helpers) produce valid objects with sensible defaults, so tests specify only what matters. Factories also centralise construction logic, so changes (new required field) are made once."],
  ["c", "Registry-based factory", "Implement `Notifier` base with `__init_subclass__(cls, channel)` registering subclasses by channel, and `Notifier.create(channel, **config)` returning an instance (ValueError for unknown channels, listing known ones). Provide `Email(channel=\"email\")` and `Sms(channel=\"sms\")` storing their config. Duplicate channels must raise TypeError at definition time.", `class Notifier:
    @classmethod
    def create(cls, channel, **config):
        if channel == "email":
            return Email(**config)
        return Sms(**config)

class Email(Notifier):
    def __init__(self, **config): self.config = config
class Sms(Notifier):
    def __init__(self, **config): self.config = config`, `e = Notifier.create("email", host="smtp")
assert type(e).__name__ == "Email" and e.config == {"host": "smtp"}
assert type(Notifier.create("sms")).__name__ == "Sms"
try:
    Notifier.create("pigeon"); raise AssertionError
except ValueError as err:
    assert "email" in str(err) and "sms" in str(err)
try:
    class Email2(Notifier, channel="email"):
        pass
    raise AssertionError("duplicate must raise")
except TypeError:
    pass`, `class Notifier:
    _registry = {}
    def __init_subclass__(cls, /, channel, **kw):
        super().__init_subclass__(**kw)
        if channel in Notifier._registry:
            raise TypeError("duplicate channel " + channel)
        Notifier._registry[channel] = cls
    def __init__(self, **config):
        self.config = config
    @classmethod
    def create(cls, channel, **config):
        try:
            klass = Notifier._registry[channel]
        except KeyError:
            raise ValueError(f"unknown channel {channel!r}; known: {sorted(Notifier._registry)}") from None
        return klass(**config)

class Email(Notifier, channel="email"):
    pass
class Sms(Notifier, channel="sms"):
    pass`],
  ["c", "Fluent, validated builder", "Write `RequestBuilder(url)` with chainable `method(m)`, `header(k, v)`, `json(data)` and `build()` returning a dict `{\"url\", \"method\", \"headers\", \"body\"}`. Defaults: method \"GET\", headers {}, body None. `json()` sets body to a JSON string and adds header \"Content-Type: application/json\". `build()` raises ValueError if a GET has a body. Builders must not share header dicts.", `class RequestBuilder:
    headers = {}
    def __init__(self, url):
        self.url = url
    def header(self, k, v):
        self.headers[k] = v`, `r = RequestBuilder("/x").method("POST").header("X-Id", "1").json({"a": 1}).build()
assert r == {"url": "/x", "method": "POST", "headers": {"X-Id": "1", "Content-Type": "application/json"}, "body": '{"a": 1}'}, r
assert RequestBuilder("/y").build() == {"url": "/y", "method": "GET", "headers": {}, "body": None}
try:
    RequestBuilder("/z").json({}).build(); raise AssertionError
except ValueError:
    pass`, `import json as _json

class RequestBuilder:
    def __init__(self, url):
        self._url, self._method, self._headers, self._body = url, "GET", {}, None
    def method(self, m):
        self._method = m.upper()
        return self
    def header(self, k, v):
        self._headers[k] = v
        return self
    def json(self, data):
        self._body = _json.dumps(data)
        self._headers["Content-Type"] = "application/json"
        return self
    def build(self):
        if self._method == "GET" and self._body is not None:
            raise ValueError("GET requests cannot have a body")
        return {"url": self._url, "method": self._method, "headers": dict(self._headers), "body": self._body}`],
  ["c", "Lazy, cached, resettable provider", "Write `Provider(factory)` exposing `get()` that calls `factory()` only on first use and returns the same object afterwards, `reset()` to drop it, and `override(obj)` (a context manager) that temporarily returns `obj` from `get()` (for tests), restoring afterwards even on error.", `class Provider:
    def __init__(self, factory):
        self.factory = factory
    def get(self):
        return self.factory()`, `made = []
p = Provider(lambda: made.append(1) or object())
a = p.get(); b = p.get()
assert a is b and len(made) == 1
with p.override("fake"):
    assert p.get() == "fake"
assert p.get() is a
try:
    with p.override("x"):
        raise RuntimeError
except RuntimeError:
    pass
assert p.get() is a
p.reset()
assert p.get() is not a and len(made) == 2`, `from contextlib import contextmanager

class Provider:
    _MISSING = object()
    def __init__(self, factory):
        self.factory = factory
        self._value = self._MISSING
        self._overrides = []
    def get(self):
        if self._overrides:
            return self._overrides[-1]
        if self._value is self._MISSING:
            self._value = self.factory()
        return self._value
    def reset(self):
        self._value = self._MISSING
    @contextmanager
    def override(self, obj):
        self._overrides.append(obj)
        try:
            yield obj
        finally:
            self._overrides.pop()`],
],
/* == end creational-patterns == */
/* == structural-patterns == */
'structural-patterns': [
  ["m", "What does the Adapter pattern do?", ["Adds behaviour","Creates objects","Caches","Converts one interface into another that clients expect"], 3, "Wrap the incompatible object."],
  ["m", "An adapter passes on `None` when the old archive does not find a picture, while your program expects `NotFound`. What is wrong?", ["Nothing, None is clear","Adapters must not return values","The old archive has to be changed","The foreign convention leaks through; the error shows up later, somewhere else"], 3, "Errors, units and empty results belong to the interface and have to be translated too."],
  ["m", "`Cached(Guarded(store))`: Eva has the right to see the picture, Max has not. Eva asks first. What does Max get?", ["A PermissionError","None","The picture: the cache answers without asking the guard","An empty picture"], 2, "The outer layer sees every call first. The permission check belongs outside the cache."],
  ["m", "`Logged(Cached(store))` or `Cached(Logged(store))`. Three requests for the same picture. How many lines are in the log?", ["3 and 3","1 and 3","3 and 1","1 and 1"], 2, "Outside, the log sees every request; inside, only those the cache lets through."],
  ["m", "Composite pattern lets you…", ["cache results","share state","adapt APIs","treat individual objects and groups uniformly through a common interface (trees)"], 3, "Like files and folders: both have a size, and the folder asks its contents."],
  ["m", "Difference between Adapter and Decorator?", ["None","Decorator changes the interface","Adapter changes the interface; Decorator keeps it and adds behaviour","Adapter adds caching"], 2, "The code may look the same; the purpose is another one."],
  ["m", "Difference between Proxy and Decorator?", ["None","Proxy changes interface","Decorator is lazy","Proxy controls access to the same object (often managing its lifecycle); Decorator adds responsibilities and can be stacked"], 3, "Similar structure, different intent."],
  ["m", "Python mechanism for transparent delegation in proxies?", ["__call__","__slots__","__getattr__ forwarding","__new__"], 2, "Plus explicit dunders for operators."],
  ["m", "Flyweight pattern aims to…", ["add behaviour","simplify APIs","control access","share intrinsic state across many objects to save memory"], 3, "String interning is a flyweight."],
  ["m", "Bridge pattern separates…", ["interface from client","objects from classes","an abstraction from its implementation so both vary independently","data from code"], 2, "E.g. Shape × Renderer."],
  ["m", "Which Python feature makes Adapter trivial for single methods?", ["Metaclasses","Slots","Generators","Passing a function or lambda adapting the call"], 3, "Callables adapt easily."],
  ["m", "A caching proxy should be careful about…", ["nothing","staleness, invalidation and thread safety","naming","imports"], 1, "Classic cache problems."],
  ["m", "In a Composite, a leaf and a composite share…", ["nothing","the same component interface (e.g. size(), render())","only names","only parents"], 1, "The caller does not have to ask which of the two he has."],
  ["m", "Which is a real-world Facade in Python?", ["list","pathlib.Path wrapping os/os.path operations","int","dict"], 1, "It hides several calls of `os` and `os.path` behind one easy object."],
  ["m", "Stacking decorators (logging + retry + cache) around a service object illustrates…", ["Singleton","the Decorator pattern composition","Builder","Visitor"], 1, "Each wrapper adds one concern."],
  ["m", "What is an anti-corruption layer?", ["A security module","An adapter layer translating an external/legacy model into your domain model","A cache","A database"], 1, "Protects your domain from foreign concepts."],
  ["m", "Why prefer explicit adapter classes over monkeypatching third-party code?", ["Faster","Explicit, testable, does not break other users of the library, survives upgrades better","Required","Smaller"], 1, "Monkeypatching is global."],
  ["m", "An album contains itself, by a detour. What does the recursive `size()` do?", ["It returns 0","It counts the album once","It ends in a RecursionError","It raises ValueError by itself"], 2, "Nobody checks for circles by itself. `add` has to refuse them."],
  ["m", "Which special methods must a transparent proxy define explicitly?", ["None","Dunders like __len__, __iter__, __eq__ because implicit lookups bypass __getattr__","Only __init__","Only __call__"], 1, "wrapt.ObjectProxy handles this."],
  ["m", "Composite operations are usually implemented with…", ["loops over globals","recursion over children","threads","metaclasses"], 1, "The whole asks its parts, and these ask theirs."],
  ["o", `class OldPrinter:
    def print_text(self, t): return "OLD:" + t
class PrinterAdapter:
    def __init__(self, old): self.old = old
    def write(self, t): return self.old.print_text(t)
def report(writer): return writer.write("hi")
print(report(PrinterAdapter(OldPrinter())))`, ["hi","AttributeError","OLD:hi","OLD:"], 2, "Adapter maps write → print_text."],
  ["o", `class Service:
    def get(self, k): return k.upper()
class Logged:
    def __init__(self, inner, log): self.inner, self.log = inner, log
    def get(self, k):
        self.log.append(k)
        return self.inner.get(k)
log = []
s = Logged(Logged(Service(), log), log)
print(s.get("a"), log)`, ["A ['a']","a ['a', 'a']","TypeError","A ['a', 'a']"], 3, "Two stacked decorators."],
  ["o", `class Heavy:
    def __init__(self): print("loading", end=" ")
    def data(self): return 42
class LazyProxy:
    def __init__(self, factory): self._f, self._obj = factory, None
    def __getattr__(self, name):
        if self._obj is None: self._obj = self._f()
        return getattr(self._obj, name)
p = LazyProxy(Heavy)
print("created", end=" ")
print(p.data(), p.data(), end=" ")`, ["loading created 42 42","created 42 42","created loading 42 42","created loading loading 42 42"], 2, "Virtual proxy loads on first use."],
  ["o", `class File:
    def __init__(self, n, s): self.name, self.s = n, s
    def size(self): return self.s
class Folder:
    def __init__(self, n, *kids): self.name, self.kids = n, kids
    def size(self): return sum(k.size() for k in self.kids)
root = Folder("root", File("a", 10), Folder("sub", File("b", 5), File("c", 1)))
print(root.size(), root.kids[1].size())`, ["10 6","16 5","TypeError","16 6"], 3, "Composite: uniform size()."],
  ["o", `class Proxy:
    def __init__(self, target): self._t = target
    def __getattr__(self, n): return getattr(self._t, n)
p = Proxy([1, 2, 3])
print(p.count(2), end=" ")
try:
    len(p)
except TypeError:
    print("len not forwarded", end=" ")`, ["1 len not forwarded","1 3","TypeError","1"], 0, "Dunders bypass __getattr__."],
  ["o", `class Cache:
    def __init__(self, inner): self.inner, self.store, self.hits = inner, {}, 0
    def get(self, k):
        if k in self.store:
            self.hits += 1
        else:
            self.store[k] = self.inner.get(k)
        return self.store[k]
class Slow:
    calls = 0
    def get(self, k):
        Slow.calls += 1
        return k * 2
c = Cache(Slow())
[c.get(x) for x in [1, 2, 1, 1]]
print(Slow.calls, c.hits)`, ["2 2","4 0","2 1","3 1"], 0, "A caching proxy: the second call is answered from the store, without asking inside."],
  ["o", `class Guarded:
    def __init__(self, inner, user): self.inner, self.user = inner, user
    def delete(self, x):
        if self.user != "admin": return "denied"
        return self.inner.delete(x)
class Repo:
    def delete(self, x): return "deleted " + x
print(Guarded(Repo(), "bob").delete("a"), Guarded(Repo(), "admin").delete("b"))`, ["denied deleted b","deleted a deleted b","denied denied","TypeError"], 0, "A protecting proxy: it checks the user before the real object is called."],
  ["o", `class Disk:
    def get(self, n): return n.upper()
    def get_all(self, ns): return [self.get(n) for n in ns]
class Logged:
    def __init__(self, inner): self.inner, self.lines = inner, []
    def get(self, n): self.lines.append(n); return self.inner.get(n)
    def __getattr__(self, name): return getattr(self.inner, name)
log = Logged(Disk())
print(log.get("a"), log.get_all(["b", "c"]), log.lines)`, ["A ['B', 'C'] ['a']","A ['B', 'C'] ['a', 'b', 'c']","A ['B', 'C'] []","AttributeError"], 0, "Inside `get_all`, `self` is the disk. Its own calls do not go through the wrapper."],
  ["o", `class Shop:
    def __init__(self): self.log = []
    def _reserve(self, i): self.log.append("reserve " + i)
    def _charge(self, amt): self.log.append(f"charge {amt}")
    def _ship(self, i): self.log.append("ship " + i)
    def buy(self, item, amt):
        self._reserve(item); self._charge(amt); self._ship(item)
        return self.log
print(Shop().buy("book", 10))`, ["['reserve book', 'charge 10', 'ship book']","['ship book']","['charge 10']","TypeError"], 0, "Facade coordinating steps."],
  ["o", `def celsius_sensor(): return 25
def to_fahrenheit(read):
    return lambda: read() * 9 / 5 + 32
f_sensor = to_fahrenheit(celsius_sensor)
print(f_sensor())`, ["77.0","25","TypeError","45.0"], 0, "The adapter is a plain function here: it wraps the reading and converts the unit."],
  ["o", `class Item:
    def lines(self, depth=0): return ["." * depth + self.name]
class Leaf(Item):
    def __init__(self, n): self.name = n
class Menu(Item):
    def __init__(self, n, *items): self.name, self.items = n, items
    def lines(self, depth=0):
        return super().lines(depth) + [x for i in self.items for x in i.lines(depth + 1)]
print(*Menu("File", Leaf("Open"), Menu("Recent", Leaf("a.py"))).lines())`, ["File .Open .Recent ..a.py","File Open Recent a.py","File .Open .Recent .a.py","TypeError"], 0, "Each menu asks its parts with a depth that is one greater."],
  ["o", `class Renderer:
    def circle(self, r): raise NotImplementedError
class Svg(Renderer):
    def circle(self, r): return f"<circle r={r}>"
class Text(Renderer):
    def circle(self, r): return f"circle({r})"
class Circle:
    def __init__(self, r, renderer): self.r, self.renderer = r, renderer
    def draw(self): return self.renderer.circle(self.r)
print(Circle(2, Svg()).draw(), Circle(3, Text()).draw())`, ["<circle r=2> circle(3)","circle(2) <circle r=3>","NotImplementedError","TypeError"], 0, "Bridge: shape × renderer."],
  ["t", "Explain Adapter with a realistic Python example.", "An adapter wraps an object whose interface does not match what your code expects and translates calls. Example: your code depends on a `Storage` protocol with `save(key, data)` and `load(key)`; an S3 client exposes `put_object(Bucket=..., Key=..., Body=...)` and `get_object(...)[\"Body\"].read()`. An `S3Storage` adapter implements save/load by calling the client, translating parameters, return values and exceptions (ClientError NoSuchKey → your NotFound). Adapters keep third-party types out of your domain (anti-corruption layer), make testing easy (fake Storage), and localise changes when the library changes."],
  ["t", "How does the GoF Decorator pattern relate to Python’s @decorator syntax?", "The GoF Decorator wraps an object implementing an interface with another object implementing the same interface, adding behaviour before/after delegating (logging, caching, retries, authorization), and wrappers can be stacked. Python’s @ syntax applies the same idea to functions: a wrapper function with the same calling convention adds behaviour around the original. Object-level decorators remain useful for wrapping services at runtime (choosing a caching repository in production, a logging one in debug), configured in the composition root rather than at definition time."],
  ["t", "When would you use a Facade, and what are its risks?", "Use a Facade to give clients a simple, task-oriented API over a complex subsystem: a `PaymentGateway.charge(order)` hiding tokenisation, fraud checks, retries and the provider SDK; a library’s top-level functions hiding internal modules. It reduces coupling (clients depend on the facade only) and centralises orchestration. Risks: it can grow into a god object, hide important options (provide escape hatches to the underlying system), or become a leaky abstraction if callers need many details. Keep it focused on common use cases."],
  ["t", "Describe kinds of proxies and how to build one in Python.", "Virtual proxy: delays creation of an expensive object until first use. Protection proxy: checks permissions before forwarding. Remote proxy: represents an object in another process or service (RPC stubs). Caching proxy: stores results. Smart reference: counts accesses or manages locking. In Python, implement the same interface explicitly or forward with `__getattr__` (remembering that special methods need explicit definitions), keep the real object private, and make sure exceptions and return values behave identically. Libraries like `wrapt` provide robust transparent proxies."],
  ["t", "Explain the Composite pattern and where it appears in Python codebases.", "Composite defines a common component interface implemented by both leaves and containers, where containers hold children (components) and implement operations by delegating to them recursively. Clients treat single objects and trees uniformly. Examples: filesystem entries (files and directories with size()), UI widget trees, AST nodes (ast.NodeVisitor walks them), HTML/XML DOM, organisation charts, nested pricing bundles, test suites containing tests and suites (unittest). Watch for deep recursion limits and cycles."],
  ["t", "What is the Bridge pattern and when does it beat inheritance?", "Bridge separates two dimensions of variation into independent hierarchies connected by composition: an abstraction (Shape: Circle, Square) holds an implementor (Renderer: SVG, Canvas, Text). Without it, you would need a subclass for every combination (SvgCircle, CanvasCircle, …), an explosion of classes. In Python, the implementor is often just an injected object or callable. Use Bridge when two aspects vary independently and you want to add new options on either side without touching the other."],
  ["t", "What is Flyweight, and what Python features embody it?", "Flyweight saves memory by sharing immutable intrinsic state among many objects, keeping extrinsic (context-specific) state outside. Python examples: small-int caching, string interning (`sys.intern`), the empty tuple singleton, Enum members, and caching factories returning shared immutable instances (functools.cache on a constructor function). Use it when you have millions of objects with repeated immutable values (e.g. interning column values while parsing large CSVs). Ensure shared objects are truly immutable."],
  ["t", "Why is __getattr__-based delegation not enough for a fully transparent wrapper?", "Implicit special method lookups (len(), iteration, operators, context managers, comparisons, hashing, format) go directly to the type and bypass `__getattr__`, so a wrapper forwarding only through `__getattr__` breaks those operations. `isinstance` also reports the wrapper’s type, and introspection (repr, dir) shows the wrapper. For transparency define the needed dunders explicitly, override `__class__` via a property if isinstance must pass (wrapt does this), and forward `__repr__`/`__dir__`. Often an explicit, narrower interface is better than full transparency."],
  ["t", "How do structural patterns support testability?", "Adapters isolate third-party APIs so tests use fakes implementing your interface. Decorators/proxies separate cross-cutting concerns (caching, retries, auth), so core services are tested without them and each wrapper is tested in isolation with a stub inner object. Facades give integration tests a single entry point. Composite structures can be built with in-memory leaves. The common thread: components depend on interfaces, and behaviour is assembled by composition, which tests can rearrange."],
  ["t", "Compare wrapping (decorator/proxy) with subclassing for adding behaviour.", "Subclassing adds behaviour statically to one class hierarchy: every combination of behaviours needs its own subclass (LoggingCachedRepo, CachedLoggingRepo…), and it depends on base class internals. Wrapping composes behaviours at runtime around any implementation of the interface, in any order, without touching the wrapped class, and each wrapper has one responsibility. Wrapping costs an extra delegation layer and requires implementing (or forwarding) the whole interface. Prefer wrapping for cross-cutting concerns, subclassing for genuine specialisation."],
  ["c", "Adapter for a legacy API", "Your code expects objects with `send(to, body) -> bool`. A legacy client offers `LegacyMailer.deliver(message_dict)` returning a status string (\"OK\"/\"FAIL\") and raising `KeyError` for bad addresses. Write `MailerAdapter(legacy)` translating: message dict `{\"recipient\": to, \"text\": body}`, return True for \"OK\", False otherwise, and convert KeyError into `ValueError(\"invalid address\")`.", `class MailerAdapter:
    def __init__(self, legacy):
        self.legacy = legacy
    def send(self, to, body):
        return self.legacy.deliver(to, body)`, `class LegacyMailer:
    def __init__(self): self.sent = []
    def deliver(self, m):
        if "@" not in m["recipient"]: raise KeyError(m["recipient"])
        self.sent.append(m)
        return "FAIL" if m["text"] == "" else "OK"
legacy = LegacyMailer()
a = MailerAdapter(legacy)
assert a.send("x@y", "hi") is True and a.send("x@y", "") is False
assert legacy.sent[0] == {"recipient": "x@y", "text": "hi"}
try:
    a.send("nope", "hi"); raise AssertionError
except ValueError as e:
    assert "invalid address" in str(e)`, `class MailerAdapter:
    def __init__(self, legacy):
        self.legacy = legacy
    def send(self, to, body):
        try:
            status = self.legacy.deliver({"recipient": to, "text": body})
        except KeyError as e:
            raise ValueError("invalid address") from e
        return status == "OK"`],
  ["c", "Stackable service decorators", "Given a repository with `get(id)`, write `CachingRepo(inner)` (caches by id, exposes `hits`) and `RetryingRepo(inner, attempts)` (retries on `ConnectionError`, re-raising after the last attempt). Both must expose the same `get` interface so they can be stacked in any order.", `class CachingRepo:
    def __init__(self, inner):
        self.inner = inner
class RetryingRepo:
    def __init__(self, inner, attempts):
        self.inner = inner`, `class Flaky:
    def __init__(self): self.calls = 0
    def get(self, id):
        self.calls += 1
        if self.calls % 2: raise ConnectionError
        return {"id": id}
inner = Flaky()
repo = CachingRepo(RetryingRepo(inner, 3))
assert repo.get(1) == {"id": 1} and repo.get(1) == {"id": 1} and repo.hits == 1 and inner.calls == 2
class Down:
    def get(self, id): raise ConnectionError("down")
try:
    RetryingRepo(Down(), 2).get(1); raise AssertionError
except ConnectionError:
    pass`, `class CachingRepo:
    def __init__(self, inner):
        self.inner, self._cache, self.hits = inner, {}, 0
    def get(self, id):
        if id in self._cache:
            self.hits += 1
            return self._cache[id]
        value = self._cache[id] = self.inner.get(id)
        return value

class RetryingRepo:
    def __init__(self, inner, attempts):
        self.inner, self.attempts = inner, attempts
    def get(self, id):
        for i in range(self.attempts):
            try:
                return self.inner.get(id)
            except ConnectionError:
                if i == self.attempts - 1:
                    raise`],
  ["c", "Composite pricing", "Model a shop catalogue with `Product(name, price)` and `Bundle(name, items, discount=0.0)` both providing `price()` and `names()`. A bundle’s price is the sum of its items’ prices times `(1 - discount)`, rounded to 2 decimals; `names()` returns a flat list of product names in order. Bundles can nest.", `class Product:
    def __init__(self, name, price):
        self.name, self._price = name, price
class Bundle:
    def __init__(self, name, items, discount=0.0):
        self.name, self.items, self.discount = name, items, discount`, `kb, mouse, pad = Product("kb", 50), Product("mouse", 20), Product("pad", 10)
desk = Bundle("desk", [kb, Bundle("combo", [mouse, pad], discount=0.5)], discount=0.1)
assert pad.price() == 10 and desk.price() == 58.5, desk.price()
assert desk.names() == ["kb", "mouse", "pad"]
assert Bundle("empty", []).price() == 0`, `class Product:
    def __init__(self, name, price):
        self.name, self._price = name, price
    def price(self):
        return self._price
    def names(self):
        return [self.name]

class Bundle:
    def __init__(self, name, items, discount=0.0):
        self.name, self.items, self.discount = name, list(items), discount
    def price(self):
        return round(sum(i.price() for i in self.items) * (1 - self.discount), 2)
    def names(self):
        return [n for i in self.items for n in i.names()]`],
],
/* == end structural-patterns == */
/* == behavioural-patterns == */
'behavioural-patterns': [
  ["m", "In an undo/redo system the user undoes two steps and then does something new. What happens to the redo stack?", ["It stays as it is","It is carried out first","It has to be emptied","Only the last entry is removed"], 2, "The undone actions belonged to another course of events; redo would mix the two."],
  ["m", "Most Pythonic Strategy implementation?", ["Abstract class hierarchy always","Metaclass","Global flag","Passing a function (or callable) as a parameter"], 3, "Just as with `sorted(key=...)`: a function fills the gap in a finished process."],
  ["m", "`bus.subscribe(TooHot, window.on_heat)`; the window is closed and forgotten. What happens?", ["The window is released, and the entry disappears","The next publish raises","The list holds the bound method, and this holds the window: it lives on and reacts","The bus notices it by itself"], 2, "Every subscription needs an end. Forgotten ones are the classic leak."],
  ["m", "Common Observer pitfall?", ["Too fast","No pitfall","Requires threads","Observers never unsubscribed keep objects alive (leaks) and run unexpectedly"], 3, "Use weak references or explicit unsubscribe."],
  ["m", "Command pattern encapsulates…", ["a class hierarchy","iteration","a request as an object (with execute, and often undo)","state"], 2, "Queues, undo stacks, macros."],
  ["m", "`weakref.ref(window.on_heat)` is to prevent a leak. What goes wrong?", ["Methods have no references","It holds the window strongly","It works only in threads","The bound method is created anew at each access, so the reference is dead at once"], 3, "`weakref.WeakMethod` is made for this; it holds object and function separately."],
  ["m", "Which supports undo in a Command design?", ["Global variables","Deleting objects","Storing commands with an undo() method in a history stack","Copying the whole app"], 2, "Take the top one from the stack and call its undo."],
  ["m", "What is the difference between Observer and a message queue?", ["None","Queues are faster","Observer is distributed","Observer is in-process and usually synchronous; queues decouple in time/process and persist messages"], 3, "A queue survives a crash and works later; an observer runs in the same call."],
  ["m", "Which Python stdlib features relate to Observer?", ["math","itertools","logging handlers (multiple handlers receive records)","dataclasses"], 2, "Also signals in frameworks (Django signals, blinker)."],
  ["m", "A strategy that needs configuration and multiple methods is best as…", ["a lambda","a small class or object implementing a Protocol","a global","a decorator"], 1, "Functions for single operations, objects for richer behaviour."],
  ["m", "Command objects are useful for job queues because…", ["They are fast","They can be serialised, queued, retried and logged","They have no state","They are singletons"], 1, "Celery tasks are commands."],
  ["m", "Weak references in Observer help by…", ["speeding notifications","letting observers be garbage-collected without explicit unsubscribe","ordering observers","nothing"], 1, "weakref.WeakSet / WeakMethod."],
  ["m", "Which is a Strategy example in the stdlib?", ["len","print","open","sorted(key=...) and max(key=...)"], 3, "Key functions are strategies."],
  ["m", "Event handlers raising exceptions in Observer…", ["are always ignored","can stop other observers from running unless the subject isolates them","are retried","crash Python"], 1, "Decide on error policy."],
  ["m", "`for fn in subs: fn(event)`, and a subscriber removes itself from `subs`. What is the result?", ["RuntimeError: list changed size","The next subscriber is skipped without an error","All of them are called twice","Nothing, lists are protected"], 1, "Lists do not complain as dicts do. Go through a copy: `for fn in list(subs)`."],
  ["m", "functools.partial objects can serve as…", ["Singletons","Proxies","Commands (pre-bound requests)","Composites"], 2, "A callable with stored arguments."],
  ["m", "Strategy selection by name from config is typically a…", ["metaclass","singleton","visitor","dict lookup of strategies"], 3, "Combine with a registry."],
  ["m", "Observer notification order should…", ["always be random","be documented/deterministic if it matters (priorities)","be alphabetical","not exist"], 1, "Hidden ordering dependencies cause bugs."],
  ["m", "Which is an anti-pattern related to Observer?", ["Pub/sub","Event chains so long that control flow becomes impossible to follow","Unsubscribe","Weak references"], 1, "Too much indirection."],
  ["m", "Command vs Strategy?", ["Same","Command packages a request to execute later; Strategy chooses how an algorithm runs now","Strategy has undo","Command is stateless"], 1, "Command: what is to be done, and when. Strategy: how something is calculated."],
  ["o", `def by_length(w): return len(w)
def by_last(w): return w[-1]
words = ["pear", "fig", "banana"]
print(sorted(words, key=by_length), sorted(words, key=by_last))`, ["['fig', 'pear', 'banana'] ['pear', 'fig', 'banana']","['banana', 'fig', 'pear'] ['fig', 'pear', 'banana']","['fig', 'pear', 'banana'] ['banana', 'fig', 'pear']","TypeError"], 2, "Key functions as strategies."],
  ["o", `class Subject:
    def __init__(self): self.obs = []
    def subscribe(self, fn): self.obs.append(fn); return lambda: self.obs.remove(fn)
    def emit(self, e): return [fn(e) for fn in self.obs]
s = Subject()
unsub = s.subscribe(lambda e: "a:" + e)
s.subscribe(lambda e: "b:" + e)
print(s.emit("x"), end=" ")
unsub()
print(s.emit("y"), end=" ")`, ["['a:x', 'b:x'] ['a:y', 'b:y']","['a:x'] ['b:y']","TypeError","['a:x', 'b:x'] ['b:y']"], 3, "subscribe returns an unsubscribe function."],
  ["o", `class Add:
    def __init__(self, doc, text): self.doc, self.text = doc, text
    def execute(self): self.doc.append(self.text)
    def undo(self): self.doc.pop()
doc, history = [], []
for t in ["a", "b", "c"]:
    cmd = Add(doc, t); cmd.execute(); history.append(cmd)
history.pop().undo()
print(doc)`, ["['a', 'b', 'c']","['b', 'c']","['a', 'b']","[]"], 2, "Each command knows its opposite, and undo takes away what execute added."],
  ["o", `import weakref
class Listener:
    def on(self, e): return "got " + e
class Subject:
    def __init__(self): self.obs = weakref.WeakSet()
    def emit(self, e): return [o.on(e) for o in self.obs]
s = Subject()
l = Listener()
s.obs.add(l)
print(s.emit("x"), end=" ")
del l
import gc; gc.collect()
print(s.emit("y"), end=" ")`, ["['got x'] ['got y']","[] []","TypeError","['got x'] []"], 3, "Weak references drop dead observers."],
  ["o", `class Countdown:
    def __init__(self, n): self.n = n
    def __iter__(self):
        return (i for i in range(self.n, 0, -1))
print(list(Countdown(3)), max(Countdown(5)))`, ["[3, 2, 1] 5","[1, 2, 3] 5","[3, 2, 1] 1","TypeError"], 0, "Iterator via generator."],
  ["o", `from functools import partial
queue = []
def send(to, msg): return f"{to}<-{msg}"
queue.append(partial(send, "ada", "hi"))
queue.append(partial(send, "bo", msg="yo"))
print([cmd() for cmd in queue])`, ["['ada<-hi', 'bo<-yo']","['hi<-ada', 'yo<-bo']","TypeError","[]"], 0, "partials as commands."],
  ["o", `STRATS = {"none": lambda t: t, "festive": lambda t: t * 0.9, "bulk": lambda t: t - 100 if t > 1000 else t}
def checkout(total, strategy="none"): return STRATS[strategy](total)
print(checkout(2000, "bulk"), checkout(100, "festive"), checkout(50))`, ["1900 90.0 50","2000 90.0 50","1900 100 50","KeyError"], 0, "The name chooses the rule from a dict; without a name \"none\" is used."],
  ["o", `class Bus:
    def __init__(self): self.h = []
    def on(self, fn): self.h.append(fn)
    def emit(self, e):
        out = []
        for fn in self.h:
            try:
                out.append(fn(e))
            except Exception as ex:
                out.append("error:" + type(ex).__name__)
        return out
b = Bus()
b.on(lambda e: e * 2)
b.on(lambda e: 1 / 0)
b.on(lambda e: e + 1)
print(b.emit(5))`, ["[10, 'error:ZeroDivisionError', 6]","[10]","ZeroDivisionError","[10, 6]"], 0, "Each handler is called in its own try, so one error does not stop the others."],
  ["o", `class Macro:
    def __init__(self, *cmds): self.cmds = cmds
    def execute(self): return [c() for c in self.cmds]
m = Macro(lambda: "save", lambda: "close")
print(m.execute())`, ["['save', 'close']","['close', 'save']","save","TypeError"], 0, "A macro is a command made of commands, carried out in order."],
  ["o", `it = iter([1, 2, 3])
class Peekable:
    def __init__(self, it): self.it, self.buf = iter(it), []
    def peek(self):
        if not self.buf: self.buf.append(next(self.it))
        return self.buf[0]
    def __iter__(self): return self
    def __next__(self): return self.buf.pop() if self.buf else next(self.it)
p = Peekable(it)
print(p.peek(), p.peek(), list(p))`, ["1 1 [1, 2, 3]","1 2 [3]","1 1 [2, 3]","StopIteration"], 0, "Iterator with lookahead."],
  ["o", `log = []
class Model:
    def __init__(self): self._v, self.watchers = 0, []
    @property
    def v(self): return self._v
    @v.setter
    def v(self, new):
        old, self._v = self._v, new
        for w in self.watchers: w(old, new)
m = Model()
m.watchers.append(lambda o, n: log.append((o, n)))
m.v = 3; m.v = 5
print(log)`, ["[(0, 3), (3, 5)]","[(3, 5)]","[]","[(0, 5)]"], 0, "Observable property."],
  ["o", `def compress(data, strategy): return strategy(data)
rle = lambda s: "".join(f"{len(list(g))}{k}" for k, g in __import__("itertools").groupby(s))
print(compress("aaabcc", rle), compress("aaabcc", str.upper))`, ["3a1b2c AAABCC","aaabcc AAABCC","3a1b2c aaabcc","TypeError"], 0, "Swappable compression strategies."],
  ["t", "How is the Strategy pattern expressed idiomatically in Python?", "In classic OOP, Strategy is an interface with several implementations injected into a context object. In Python, functions are first-class, so a strategy is usually just a callable parameter: `sorted(items, key=...)`, `checkout(total, discount=festive)`, `retry(backoff=exponential)`. A dict maps names to strategies when chosen from configuration. Use classes (implementing a Protocol) when the strategy needs configuration, state, or several related methods (e.g. a pricing strategy with `price()` and `describe()`). Either way, the context depends only on the interface, making new strategies addable without modification."],
  ["t", "Design an in-process event bus (Observer). What decisions matter?", "Decide: how handlers subscribe (methods, decorators) and unsubscribe (returned token or function, weak references); event typing (strings vs event classes, inheritance-aware dispatch); ordering (priorities, registration order); synchronous vs async handlers; error policy (isolate failures per handler, log, collect, or fail fast); re-entrancy (events emitted during emission); and threading (locks around subscriber lists, copy the list before iterating). Also consider observability (log which handlers ran), testing (fresh bus per test), and when to move to a real message queue (cross-process, persistence, retries)."],
  ["t", "Explain the Command pattern and three real uses.", "Command turns a request into an object holding the action and its parameters, with a uniform `execute()` (and optionally `undo()`). This decouples the invoker (button, queue worker, scheduler) from the receiver. Uses: undo/redo stacks in editors (store executed commands and call undo in reverse); job queues (Celery tasks are serialisable commands executed by workers, with retries and logging); macros and transactions (composite commands executed together, rolled back on failure); CLI subcommands; audit logs of actions. In Python, simple commands are often `functools.partial` objects or closures."],
  ["t", "What memory and correctness issues can Observer cause, and how do you prevent them?", "Memory: a subject holding strong references to observers keeps them alive (and everything they reference) even after the rest of the program dropped them; bound methods also keep their instances alive. Correctness: forgotten subscriptions keep reacting to events, observers run in surprising order, an exception in one observer stops others, and observers modifying the subscriber list during notification cause skipped handlers. Prevent with explicit unsubscribe (return a token/context manager), weak references (WeakSet, weakref.WeakMethod for bound methods), iterating over a copy, per-handler error isolation, and documented ordering."],
  ["t", "How does Python’s iterator protocol implement the Iterator pattern, and what does it give you for free?", "The GoF Iterator separates traversal from the collection. Python builds it into the language: `__iter__` returns an iterator with `__next__`, raising StopIteration at the end; generators make writing iterators trivial; for loops, comprehensions, unpacking and all itertools functions consume any iterator. You get lazy evaluation, composition with itertools, multiple independent traversals (when `__iter__` returns a fresh iterator), and compatibility with the whole standard library just by implementing one method."],
  ["t", "Compare Strategy with simple if/elif dispatch. When is each fine?", "An if/elif on a type or option string is fine when there are two or three stable variants, all owned by the same module, and the logic is short. It becomes a problem when variants grow, when each branch has substantial logic, when the same dispatch is repeated in several places, or when third parties need to add variants. Strategy (functions in a dict, or Protocol implementations) localises each variant, makes adding one a local change (open/closed), and allows testing each independently. Do not introduce it for a single binary choice."],
  ["t", "How would you implement undo/redo with commands?", "Keep two stacks. Executing a new command runs `execute()`, pushes it onto the undo stack and clears the redo stack. Undo pops from the undo stack, calls `undo()`, and pushes onto redo. Redo pops from redo, calls `execute()` (or a dedicated `redo()`), and pushes back onto undo. Each command stores what it needs to reverse itself (previous values, inserted positions). Group related commands into composite commands for single undo steps, cap stack sizes for memory, and make sure commands referencing objects remain valid (ids rather than direct references after reloads)."],
  ["t", "What are synchronous vs asynchronous observers, and why does it matter?", "Synchronous observers run inside the emit call, in the caller’s thread: simple, ordered, exceptions can propagate, but slow observers slow down the emitter and errors can break the main operation. Asynchronous observers are scheduled (tasks, thread pool, queue) and run later: the emitter is not blocked, but ordering, error reporting and consistency (observer sees a later state) become harder. Choose per event: “before save” validators must be synchronous; “send welcome email” should be asynchronous, ideally via a durable queue."],
  ["t", "How do callbacks, Observer and generators relate in Python event handling?", "Callbacks are the simplest observers: functions registered to be called on events. Observer formalises multiple subscribers with subscribe/unsubscribe. Generators (and async generators) invert control: instead of the producer pushing events to callbacks, the consumer pulls events in a loop (`async for event in stream`), which keeps logic sequential and readable and makes backpressure natural. Modern Python code often prefers pull-based async iteration for streams and Observer/callbacks for in-process notifications."],
  ["t", "How do these behavioural patterns improve testability?", "Strategy makes algorithms injectable, so tests pass simple deterministic strategies. Observer decouples side effects (emails, metrics) from core logic; tests subscribe a recording observer or run without observers. Command objects can be executed in isolation and asserted on before/after state, including undo. Iterators allow feeding test data lazily without real I/O. In each case behaviour is an object or function passed in, which tests can replace."],
  ["c", "Event bus with unsubscribe and isolation", "Write `Bus` with `subscribe(event, fn)` returning an unsubscribe callable, and `publish(event, payload)` that calls handlers in subscription order, isolates failures (collects `(handler_name, exception_type_name)` in `bus.errors`) and returns the list of successful results. Handlers subscribing or unsubscribing during publish must not break the current iteration.", `class Bus:
    def __init__(self):
        self.handlers = {}
    def subscribe(self, event, fn):
        self.handlers.setdefault(event, []).append(fn)
    def publish(self, event, payload):
        return [fn(payload) for fn in self.handlers[event]]`, `bus = Bus()
def double(x): return x * 2
def boom(x): raise ValueError
unsub = bus.subscribe("n", double)
bus.subscribe("n", boom)
def self_remove(x):
    unsub2()
    return "removed"
unsub2 = bus.subscribe("n", self_remove)
assert bus.publish("n", 2) == [4, "removed"] and bus.errors == [("boom", "ValueError")]
unsub()
assert bus.publish("n", 3) == [] and bus.publish("other", 1) == []`, `class Bus:
    def __init__(self):
        self.handlers = {}
        self.errors = []
    def subscribe(self, event, fn):
        self.handlers.setdefault(event, []).append(fn)
        def unsubscribe():
            if fn in self.handlers.get(event, []):
                self.handlers[event].remove(fn)
        return unsubscribe
    def publish(self, event, payload):
        results = []
        for fn in list(self.handlers.get(event, [])):
            try:
                results.append(fn(payload))
            except Exception as e:
                self.errors.append((fn.__name__, type(e).__name__))
        return results`],
  ["c", "Undo/redo editor", "Write `Editor` with `text` (str), `insert(pos, s)`, `delete(pos, n)`, `undo()`, `redo()` implemented with command objects. A new edit clears the redo stack. Undo/redo on empty stacks do nothing.", `class Editor:
    def __init__(self):
        self.text = ""
    def insert(self, pos, s):
        self.text = self.text[:pos] + s + self.text[pos:]
    def delete(self, pos, n):
        self.text = self.text[:pos] + self.text[pos + n:]
    def undo(self): pass
    def redo(self): pass`, `e = Editor()
e.insert(0, "hello"); e.insert(5, " world"); e.delete(0, 1)
assert e.text == "ello world"
e.undo(); assert e.text == "hello world"
e.undo(); assert e.text == "hello"
e.redo(); assert e.text == "hello world"
e.insert(0, ">"); e.redo()
assert e.text == ">hello world"
e.undo(); e.undo(); e.undo(); e.undo(); e.undo()
assert e.text == ""`, `class Insert:
    def __init__(self, pos, s): self.pos, self.s = pos, s
    def do(self, t): return t[:self.pos] + self.s + t[self.pos:]
    def undo(self, t): return t[:self.pos] + t[self.pos + len(self.s):]

class Delete:
    def __init__(self, pos, n): self.pos, self.n, self.removed = pos, n, ""
    def do(self, t):
        self.removed = t[self.pos:self.pos + self.n]
        return t[:self.pos] + t[self.pos + self.n:]
    def undo(self, t): return t[:self.pos] + self.removed + t[self.pos:]

class Editor:
    def __init__(self):
        self.text, self._undo, self._redo = "", [], []
    def _run(self, cmd):
        self.text = cmd.do(self.text)
        self._undo.append(cmd)
        self._redo.clear()
    def insert(self, pos, s): self._run(Insert(pos, s))
    def delete(self, pos, n): self._run(Delete(pos, n))
    def undo(self):
        if self._undo:
            cmd = self._undo.pop()
            self.text = cmd.undo(self.text)
            self._redo.append(cmd)
    def redo(self):
        if self._redo:
            cmd = self._redo.pop()
            self.text = cmd.do(self.text)
            self._undo.append(cmd)`],
  ["c", "Pluggable pricing strategies", "Write `price(cart, strategy=\"standard\")` where strategies are registered with `@strategy(\"name\")` and receive the cart (list of `(price, qty)`) returning a total. Implement \"standard\" (sum), \"bogo\" (for each line, pay for ceil(qty/2) units), and \"cap\" factory: `strategy(\"cap\")` registered as a function taking the cart and returning min(standard, 100). Unknown strategy names raise ValueError.", `def price(cart, strategy="standard"):
    total = sum(p * q for p, q in cart)
    if strategy == "bogo":
        return total / 2
    return total`, `cart = [(10, 3), (5, 2)]
assert price(cart) == 40 and price(cart, "bogo") == 25 and price(cart, "cap") == 40
assert price([(60, 2)], "cap") == 100
@strategy("free")
def free(cart): return 0
assert price(cart, "free") == 0
try:
    price(cart, "nope"); raise AssertionError
except ValueError:
    pass`, `import math
STRATEGIES = {}

def strategy(name):
    def deco(fn):
        STRATEGIES[name] = fn
        return fn
    return deco

@strategy("standard")
def standard(cart): return sum(p * q for p, q in cart)

@strategy("bogo")
def bogo(cart): return sum(p * math.ceil(q / 2) for p, q in cart)

@strategy("cap")
def cap(cart): return min(standard(cart), 100)

def price(cart, strategy="standard"):
    if strategy not in STRATEGIES:
        raise ValueError("unknown strategy " + strategy)
    return STRATEGIES[strategy](cart)`],
],
/* == end behavioural-patterns == */
/* == behavioural-patterns-2 == */
'behavioural-patterns-2': [
  ["m", "Two requests read the status “estimated” at the same time; one starts the repair, one cancels. Both are allowed by the table. What helps?", ["A bigger table","State classes instead of a table","An Enum for the states","Writing with a condition: `UPDATE … WHERE id = 7 AND status = 'estimated'`, and checking the number of rows"], 3, "Checking and writing have to be one step. Only one of the two changes a row."],
  ["m", "Template Method defines…", ["a template string","a decorator","the skeleton of an algorithm in a base method, with steps overridden by subclasses","a factory"], 2, "The order is written once; subclasses fill in required steps and hooks."],
  ["m", "In a chain, `None` means “not my business”. A handler looks up a setting and finds that it is really `None`. What happens?", ["The chain ends with None","A TypeError is raised","The handler is called again","The next one is asked although the answer is already there"], 3, "“Not mine” needs a sign of its own, such as `PASS = object()`."],
  ["m", "`match state:` with the single case `case READY: return \"ready!\"`. What does it return for the state \"in pieces\"?", ["None","It raises a NameError","\"ready!\": a plain name catches every value","It raises a TypeError"], 2, "To compare, a dotted name such as `State.READY` is needed."],
  ["m", "Python’s ast.NodeVisitor dispatches on…", ["string comparison","isinstance chains","visit_<ClassName> method names","metaclasses"], 2, "getattr-based double dispatch."],
  ["m", "Which tool gives type-based dispatch without Visitor boilerplate?", ["property","partial","reduce","functools.singledispatch"], 3, "One function per type is registered; Python chooses by the class of the first argument."],
  ["m", "Main benefit of the State pattern?", ["Speed","Less memory","Each state’s rules live in one place; illegal transitions are explicit","Thread safety"], 2, "No scattered conditionals."],
  ["m", "Python 3.10 feature that simplifies some state/visitor code?", ["walrus","f-strings","decorators","structural pattern matching (match/case)"], 3, "Match on types and shapes."],
  ["m", "Web framework middleware is an example of…", ["Visitor","Singleton","Chain of Responsibility (each layer may handle or pass on)","Builder"], 2, "Also logging filters."],
  ["m", "A Template Method hook is…", ["a required abstract step","a decorator","a global","an optional step with a default (often no-op) that subclasses may override"], 3, "E.g. setUp/tearDown in unittest."],
  ["m", "Hollywood principle (“don’t call us, we’ll call you”) relates to…", ["Singleton","Adapter","Template Method / frameworks calling your hooks","Prototype"], 2, "Inversion of control."],
  ["m", "Visitor’s weakness?", ["Cannot add operations","Slow","No recursion","Adding a new node type requires updating every visitor"], 3, "Trade-off vs adding operations."],
  ["m", "In a chain of responsibility, what should happen if no handler handles the request?", ["Silent ignore always","A defined default: fallback handler, error, or None, documented","Crash","Restart"], 1, "Make the end explicit."],
  ["m", "A finite state machine’s transitions are best represented as…", ["scattered ifs","a table/dict mapping (state, event) → next state, or state classes","globals","strings in comments"], 1, "Data-driven transitions."],
  ["m", "Why prefer composition (a list of handler callables) over subclassing for a chain?", ["Speed","Handlers can be reordered/added at runtime and tested independently","Required","Memory"], 1, "A list can be changed while the program runs; classes are fixed."],
  ["m", "unittest.TestCase.setUp/tearDown illustrate…", ["Visitor","Template Method hooks","Observer","Proxy"], 1, "The runner calls your hooks."],
  ["m", "Double dispatch means…", ["calling twice","the operation depends on the runtime types of two objects (visitor and node)","two threads","recursion"], 1, "Visitor implements it."],
  ["m", "A hook of a template method contains an important action, and a subclass overrides the hook. What can go wrong?", ["Python calls both versions","Without `super()` the action is missing, and nothing reports it","The subclass cannot be created","The order of the steps changes"], 1, "Important actions belong in the template itself; hooks should be empty by default."],
  ["m", "Which signals a need for the State pattern?", ["One status field","Many methods each starting with if self.status == ... elif ...","Pure functions","Small classes"], 1, "Scattered state conditionals."],
  ["m", "match/case with class patterns calls which attribute to map positional sub-patterns?", ["__slots__","__match_args__","__dict__","__annotations__"], 1, "Dataclasses generate it."],
  ["o", `class Draft:
    def next(self, o): o.state = Review(); return "submitted"
class Review:
    def next(self, o): o.state = Published(); return "approved"
class Published:
    def next(self, o): return "already published"
class Doc:
    def __init__(self): self.state = Draft()
    def advance(self): return self.state.next(self)
d = Doc()
print([d.advance() for _ in range(4)])`, ["['submitted', 'submitted', 'submitted', 'submitted']","['approved', 'approved']","['submitted', 'approved', 'already published', 'already published']","TypeError"], 2, "State objects drive transitions."],
  ["o", `T = {("new", "pay"): "paid", ("paid", "ship"): "shipped", ("new", "cancel"): "cancelled"}
def step(state, event):
    return T.get((state, event), "invalid")
s = "new"
out = []
for e in ["ship", "pay", "ship", "cancel"]:
    nxt = step(s, e)
    out.append(nxt)
    if nxt != "invalid": s = nxt
print(out, s)`, ["['invalid', 'paid', 'shipped', 'cancelled'] cancelled","['paid', 'shipped'] shipped","KeyError","['invalid', 'paid', 'shipped', 'invalid'] shipped"], 3, "What is not in the table is not allowed."],
  ["o", `class Report:
    def render(self): return self.header() + self.body() + self.footer()
    def header(self): return "["
    def footer(self): return "]"
    def body(self): raise NotImplementedError
class Sales(Report):
    def body(self): return "sales"
class Loud(Sales):
    def header(self): return "<<"
print(Sales().render(), Loud().render())`, ["[sales] [sales]","<<sales] <<sales]","[sales] <<sales]","NotImplementedError"], 2, "Template method with hooks."],
  ["o", `def auth(req, nxt): return "401" if not req.get("user") else nxt(req)
def log(req, nxt): return "log>" + nxt(req)
def handler(req): return "200"
def build(chain, final):
    def call(req, i=0):
        if i == len(chain): return final(req)
        return chain[i](req, lambda r: call(r, i + 1))
    return call
app = build([log, auth], handler)
print(app({"user": "a"}), app({}))`, ["200 401","log>200 401","TypeError","log>200 log>401"], 3, "The outer layer sees the answer of the inner one, also a refusal."],
  ["o", `import ast
class Names(ast.NodeVisitor):
    def __init__(self): self.found = []
    def visit_Name(self, node): self.found.append(node.id)
v = Names()
v.visit(ast.parse("total = price * qty + tax"))
print(v.found)`, ["['total', 'price', 'qty', 'tax']","['price', 'qty', 'tax']","['total']","[]"], 0, "Visitor over the AST."],
  ["o", `from functools import singledispatch
from dataclasses import dataclass
@dataclass
class Num: v: int
@dataclass
class Add: l: object; r: object
@singledispatch
def ev(n): raise TypeError(n)
@ev.register
def _(n: Num): return n.v
@ev.register
def _(n: Add): return ev(n.l) + ev(n.r)
print(ev(Add(Num(1), Add(Num(2), Num(3)))))`, ["6","123","TypeError","None"], 0, "Visitor-like dispatch on types."],
  ["o", `from dataclasses import dataclass
@dataclass
class Circle: r: float
@dataclass
class Rect: w: float; h: float
def area(s):
    match s:
        case Circle(r): return round(3.14159 * r * r, 1)
        case Rect(w, h): return w * h
        case _: return None
print(area(Circle(1)), area(Rect(2, 3)), area("x"))`, ["3.1 6 None","3.14159 6 None","TypeError","3.1 5 None"], 0, "match/case with dataclass patterns."],
  ["o", `def up_to(limit, name): return lambda n: name if n <= limit else None
chain = [up_to(50, "mechanic"), up_to(300, "master"), up_to(5000, "owner")]
def ask(chain, n): return next((a for h in chain if (a := h(n)) is not None), "nobody")
print(ask(chain, 240), ask(chain, 9000), ask(chain[::-1], 30))`, ["master nobody owner","master owner mechanic","mechanic nobody owner","master nobody mechanic"], 0, "The first who answers wins. In reverse order the owner gets everything."],
  ["o", `from enum import Enum
class S(Enum):
    IDLE = "idle"
    RUN = "run"
ALLOWED = {S.IDLE: {S.RUN}, S.RUN: {S.IDLE}}
def go(cur, new):
    if new not in ALLOWED[cur]: raise ValueError(f"{cur.value}->{new.value}")
    return new
s = go(S.IDLE, S.RUN)
try:
    go(s, S.RUN)
except ValueError as e:
    print(s.name, e)`, ["RUN run->run","IDLE idle->run","RUN","ValueError"], 0, "Guarded transitions."],
  ["o", `class Shape:
    def accept(self, v): return getattr(v, "visit_" + type(self).__name__)(self)
class Sq(Shape):
    def __init__(self, s): self.s = s
class Ci(Shape):
    def __init__(self, r): self.r = r
class AreaVisitor:
    def visit_Sq(self, n): return n.s ** 2
    def visit_Ci(self, n): return 3 * n.r ** 2
class NameVisitor:
    def visit_Sq(self, n): return "square"
    def visit_Ci(self, n): return "circle"
shapes = [Sq(2), Ci(1)]
print([s.accept(AreaVisitor()) for s in shapes], [s.accept(NameVisitor()) for s in shapes])`, ["[4, 3] ['square', 'circle']","[4, 3]","AttributeError","[2, 1] ['square', 'circle']"], 0, "Classic visitor with double dispatch."],
  ["o", `class Pipeline:
    steps = []
    def run(self, data):
        for s in self.steps:
            data = s(data)
        return data
class Clean(Pipeline):
    steps = [str.strip, str.lower]
class CleanSplit(Clean):
    steps = Clean.steps + [str.split]
print(Clean().run("  Hello World "), CleanSplit().run(" A B "))`, ["hello world ['a', 'b']","Hello World ['A', 'B']","hello world a b","TypeError"], 0, "Steps declared per subclass."],
  ["o", `def retry_handler(req, nxt):
    for i in range(3):
        try:
            return nxt(req)
        except ConnectionError:
            req["attempts"] = i + 1
    return "gave up"
calls = {"n": 0}
def flaky(req):
    calls["n"] += 1
    if calls["n"] < 3: raise ConnectionError
    return "ok"
req = {}
print(retry_handler(req, flaky), req)`, ["ok {'attempts': 2}","ok {}","gave up {'attempts': 3}","ConnectionError"], 0, "A chain link that retries."],
  ["t", "Explain the State pattern with an order lifecycle example and compare it with a transition table.", "An Order can be New, Paid, Shipped, Cancelled. With the State pattern, each state is a class implementing the same methods (`pay`, `ship`, `cancel`), each allowing or rejecting the action and setting the next state; the Order delegates to its current state object. Behaviour per state is localised and illegal transitions raise explicit errors. A transition table (`{(state, event): next_state}` with an Enum for states) is more compact and data-driven, ideal when states differ only in allowed transitions. Use state classes when behaviour (not just the next state) varies substantially per state."],
  ["t", "What is the Template Method pattern and how do frameworks use it?", "A base class defines the algorithm’s skeleton in one method and calls abstract or hook methods for the variable steps; subclasses override only those steps, not the overall flow. This inverts control: the framework calls your code. Examples: unittest.TestCase (setUp/test/tearDown called by the runner), Django class-based views (dispatch → get/post → get_context_data), socketserver handlers, threading.Thread.run, logging.Handler.emit. The risk is deep inheritance and fragile coupling; composition with callables (passing step functions) is a lighter alternative."],
  ["t", "How is Chain of Responsibility used in web frameworks and logging?", "Requests pass through middleware layers; each can handle the request (return early, e.g. auth failure, cached response), modify it, or pass it to the next layer and post-process the response. WSGI/ASGI middleware, Django middleware and FastAPI dependencies follow this. In logging, a record propagates from a logger through its handlers and up to parent loggers, with filters able to stop it. Benefits: concerns are separated and reorderable. Risks: order dependencies, hard-to-trace flow, and performance cost of many layers."],
  ["t", "Explain the Visitor pattern, double dispatch, and the Pythonic alternatives.", "Visitor moves operations out of a class hierarchy into visitor objects: each node has `accept(visitor)` calling `visitor.visit_<NodeType>(self)`, so the executed code depends on both the node type and the visitor type (double dispatch). Adding a new operation means writing a new visitor without touching node classes. Pythonic alternatives: dispatch by method name with getattr (ast.NodeVisitor), functools.singledispatch functions registered per node type, or structural pattern matching (`match node: case BinOp(...)`). The trade-off is the same: easy to add operations, harder to add node types."],
  ["t", "When does structural pattern matching replace classic patterns?", "`match` with class patterns, mapping patterns and guards expresses type-and-shape-based dispatch directly: interpreting ASTs, handling message variants, parsing JSON-like structures, implementing state machines on (state, event) tuples. It can replace Visitor or isinstance chains in one function, with exhaustiveness checks by type checkers using `assert_never`. It does not replace polymorphism when behaviour belongs with the types or when third parties must add variants without editing the match statement."],
  ["t", "How would you design a robust finite state machine for an order workflow?", "Represent states with an Enum, define allowed transitions in one table (with optional guards and side-effect hooks), and expose a single `transition(event)` method that validates, applies the change, records history (who/when/why) and emits events. Persist the state with an optimistic lock (version) to avoid concurrent conflicting transitions. Test every allowed and forbidden transition, generate a diagram from the table for documentation, and keep side effects (emails, refunds) outside the transition itself, triggered by events or a transactional outbox."],
  ["t", "Compare Template Method with Strategy.", "Template Method uses inheritance: the base class owns the algorithm and subclasses fill in steps; behaviour is chosen when you pick the subclass. Strategy uses composition: the algorithm (or its variable part) is an object or function passed in; behaviour is chosen at runtime per call or instance. Strategy composes better (mix several strategies, swap at runtime, test independently) and avoids hierarchies; Template Method fits frameworks where the flow must be fixed and enforced. In Python, Strategy via callables is usually the lighter default."],
  ["t", "What problems arise in long handler chains and how do you mitigate them?", "Problems: unclear which handler handled a request, order-dependent bugs (auth after caching leaks data), performance overhead, swallowed errors, and difficulty testing combinations. Requests can fall off the end silently. Mitigate with an explicit, centrally configured order, logging/tracing per handler, small single-purpose handlers with tests, a clear terminal handler or error when unhandled, and documentation of each handler’s contract (may it short-circuit? may it mutate the request?)."],
  ["t", "How do these behavioural patterns appear in the Python standard library?", "State: socket and protocol state machines, asyncio Future states. Template Method: unittest.TestCase, threading.Thread.run, socketserver.BaseRequestHandler, logging.Handler. Chain of Responsibility: logging handler/filter propagation, WSGI middleware. Visitor: ast.NodeVisitor and NodeTransformer; singledispatch as an alternative. Iteration and context managers are patterns turned into protocols. Recognising them helps you extend the library correctly (override the right hook, return the right value)."],
  ["t", "When should you not use these patterns?", "When the problem is small and stable: a two-state flag does not need state classes; a single variation does not need a template hierarchy; a function with three if branches does not need a chain of handlers; a small AST with two operations may be clearer as a match statement. Patterns add indirection, and indirection has a reading cost. Introduce them when variation grows, when the same conditional logic repeats in several places, or when extension by others is required."],
  ["c", "Order state machine", "Write `Order` with states from Enum `St` (NEW, PAID, SHIPPED, CANCELLED) and methods `pay()`, `ship()`, `cancel()`. Allowed: NEW→PAID, PAID→SHIPPED, NEW→CANCELLED, PAID→CANCELLED. Invalid transitions raise `InvalidTransition` (subclass of Exception) mentioning both states. Record history as a list of `(from, to)` tuples of state names.", `from enum import Enum

class St(Enum):
    NEW = 1; PAID = 2; SHIPPED = 3; CANCELLED = 4

class Order:
    def __init__(self):
        self.state = St.NEW
    def pay(self): self.state = St.PAID
    def ship(self): self.state = St.SHIPPED
    def cancel(self): self.state = St.CANCELLED`, `o = Order(); o.pay(); o.ship()
assert o.state is St.SHIPPED and o.history == [("NEW", "PAID"), ("PAID", "SHIPPED")]
try:
    o.cancel(); raise AssertionError
except InvalidTransition as e:
    assert "SHIPPED" in str(e) and "CANCELLED" in str(e)
p = Order(); p.cancel()
for bad in (p.pay, p.ship):
    try:
        bad(); raise AssertionError
    except InvalidTransition:
        pass
q = Order()
try:
    q.ship(); raise AssertionError
except InvalidTransition:
    pass`, `from enum import Enum

class St(Enum):
    NEW = 1; PAID = 2; SHIPPED = 3; CANCELLED = 4

class InvalidTransition(Exception):
    pass

ALLOWED = {
    St.NEW: {St.PAID, St.CANCELLED},
    St.PAID: {St.SHIPPED, St.CANCELLED},
    St.SHIPPED: set(),
    St.CANCELLED: set(),
}

class Order:
    def __init__(self):
        self.state = St.NEW
        self.history = []
    def _go(self, new):
        if new not in ALLOWED[self.state]:
            raise InvalidTransition(f"{self.state.name} -> {new.name}")
        self.history.append((self.state.name, new.name))
        self.state = new
    def pay(self): self._go(St.PAID)
    def ship(self): self._go(St.SHIPPED)
    def cancel(self): self._go(St.CANCELLED)`],
  ["c", "Expression visitor", "Given dataclasses `Num(v)`, `Var(name)`, `Add(l, r)`, `Mul(l, r)`, write `evaluate(node, env)` and `to_str(node)` using `match`/`case` (to_str adds parentheses around every Add/Mul: `\"(x + (2 * y))\"`). Unknown node types raise TypeError; missing variables raise NameError.", `from dataclasses import dataclass

@dataclass
class Num: v: float
@dataclass
class Var: name: str
@dataclass
class Add: l: object; r: object
@dataclass
class Mul: l: object; r: object

def evaluate(node, env):
    return 0

def to_str(node):
    return ""`, `e = Add(Var("x"), Mul(Num(2), Var("y")))
assert evaluate(e, {"x": 1, "y": 3}) == 7
assert to_str(e) == "(x + (2 * y))", to_str(e)
try:
    evaluate(Var("z"), {}); raise AssertionError
except NameError:
    pass
try:
    evaluate("bad", {}); raise AssertionError
except TypeError:
    pass`, `from dataclasses import dataclass

@dataclass
class Num: v: float
@dataclass
class Var: name: str
@dataclass
class Add: l: object; r: object
@dataclass
class Mul: l: object; r: object

def evaluate(node, env):
    match node:
        case Num(v): return v
        case Var(name):
            if name not in env:
                raise NameError(name)
            return env[name]
        case Add(l, r): return evaluate(l, env) + evaluate(r, env)
        case Mul(l, r): return evaluate(l, env) * evaluate(r, env)
        case _: raise TypeError(f"unknown node {node!r}")

def to_str(node):
    match node:
        case Num(v): return str(v)
        case Var(name): return name
        case Add(l, r): return f"({to_str(l)} + {to_str(r)})"
        case Mul(l, r): return f"({to_str(l)} * {to_str(r)})"
        case _: raise TypeError(f"unknown node {node!r}")`],
  ["c", "Middleware chain", "Write `build(middlewares, handler)` returning `app(request)` where each middleware is `mw(request, next)` and may short-circuit. Implement `auth_mw` (returns `{\"status\": 401}` if `request` has no \"user\"), `timing_mw` (adds `\"timed\": True` to the response dict), and order matters: `build([timing_mw, auth_mw], handler)` must mark even 401 responses as timed.", `def build(middlewares, handler):
    return handler

def auth_mw(req, nxt):
    return nxt(req)

def timing_mw(req, nxt):
    return nxt(req)`, `def handler(req): return {"status": 200, "user": req["user"]}
app = build([timing_mw, auth_mw], handler)
assert app({"user": "ada"}) == {"status": 200, "user": "ada", "timed": True}
assert app({}) == {"status": 401, "timed": True}
app2 = build([auth_mw, timing_mw], handler)
assert app2({}) == {"status": 401}
assert build([], handler)({"user": "x"}) == {"status": 200, "user": "x"}`, `def build(middlewares, handler):
    def app(req, i=0):
        if i == len(middlewares):
            return handler(req)
        return middlewares[i](req, lambda r: app(r, i + 1))
    return app

def auth_mw(req, nxt):
    if not req.get("user"):
        return {"status": 401}
    return nxt(req)

def timing_mw(req, nxt):
    resp = dict(nxt(req))
    resp["timed"] = True
    return resp`],
],
/* == end behavioural-patterns-2 == */
/* == architecture-patterns == */
'architecture-patterns': [
  ["m", "A rule “at most three loans” stands in the middle of a web function, between two SQL calls. What helps most with the least effort?", ["A test database in a container","A microservice for loans","Taking the decision out: `decide(loans, today)` with arguments only","A repository with forty methods"], 2, "A decision without input and output can be tested with a list and a date."],
  ["m", "Unit of Work coordinates…", ["logging","threads","imports","a set of changes committed (or rolled back) atomically as one business transaction"], 3, "SQLAlchemy Session implements it."],
  ["m", "`with uow:` adds a loan, and somebody has forgotten `uow.commit()`. What should happen on leaving the block?", ["The data is saved all the same","The next use case saves it","Python raises a SyntaxError","Everything is rolled back"], 3, "Nothing without an explicit commit: that is the safe default."],
  ["m", "A plugin registry is typically filled by…", ["manual editing of a core file","eval","decorators, __init_subclass__ or entry points","environment variables only"], 2, "New kinds sign themselves up; the rest of the program is not changed."],
  ["m", "A repository returns an ORM query, and the template goes through it. What can go wrong?", ["Nothing, queries are lists","The query is carried out twice as fast","The repository has to commit","The database is asked only in the template, perhaps per row, or after the session is closed"], 3, "Return finished lists of ordinary objects, no open queries."],
  ["m", "What is a “fat model / anemic model” debate about?", ["Database size","Memory","Whether behaviour lives in domain objects or in services operating on data-only objects","Typing"], 2, "With few rules either works; with many, rules outside the objects end up scattered."],
  ["m", "Which is an anti-pattern?", ["Dependency injection","Repository","Unit of work","God object / service locator everywhere / circular dependencies between layers"], 3, "All of them tie parts together that should not know each other."],
  ["m", "Hexagonal (ports and adapters) architecture keeps…", ["UI in the core","SQL in domain","the domain core independent of frameworks; I/O happens in adapters implementing ports","no tests"], 2, "Dependencies point inward."],
  ["m", "Why use an in-memory fake repository in tests?", ["Production speed","Required by pytest","Memory","Fast, deterministic unit tests of services without a database"], 3, "Contract tests ensure parity."],
  ["m", "The transactional outbox pattern solves…", ["slow queries","caching","atomically saving state and recording events to publish later, avoiding lost or phantom messages","auth"], 2, "State and event are written in one transaction, so neither exists without the other."],
  ["m", "CQRS separates…", ["code and tests","commands (writes) from queries (reads), possibly with different models","threads","modules"], 1, "Useful at scale; overkill for CRUD."],
  ["m", "A service locator differs from DI because…", ["it is faster","objects pull dependencies from a global registry, hiding them","it is explicit","it is typed"], 1, "Often considered an anti-pattern."],
  ["m", "Where should database transactions usually be controlled?", ["In repositories per call","At the use-case/service level (unit of work around the whole operation)","In templates","Never"], 1, "One business operation, one transaction."],
  ["m", "Which is a sign of a leaky abstraction in a repository?", ["Returning domain objects","Callers passing raw SQL or ORM query objects through it","Using methods like add/get","Tests with fakes"], 1, "Then the callers know the tables after all, and nothing is hidden."],
  ["m", "The commit has succeeded, and the program crashes before the mail is sent. Which solution loses no mail?", ["Sending the mail before the commit","Catching every exception","Writing the event into an outbox table in the same transaction","A longer timeout"], 2, "A worker sends it from the table later. It may come twice, so the receiver must bear that."],
  ["m", "Event-driven architecture inside a monolith often uses…", ["Kafka only","in-process domain events dispatched after commit","globals","threads"], 1, "Decouple side effects."],
  ["m", "Which anti-pattern is “pass a dict everywhere instead of types”?", ["DI","Repository","UoW","Primitive obsession / stringly typed data"], 3, "Use dataclasses/value objects."],
  ["m", "What does “functional core, imperative shell” recommend?", ["Use only lambdas","Pure decision logic in the core; I/O at the edges","No classes","Global state"], 1, "Decisions with arguments only are easy to test; the shell stays thin."],
  ["m", "Why avoid circular dependencies between modules/layers?", ["Style","They cause import errors and indicate tangled responsibilities","Speed","Memory"], 1, "Enforce layering (import-linter)."],
  ["m", "Plugin discovery across installed packages uses…", ["os.walk","importlib.metadata entry points","sys.path hacks","eval"], 1, "Packages name their classes in pyproject.toml, and your program looks up the group."],
  ["o", `class InMemoryRepo:
    def __init__(self): self._rows = {}
    def add(self, u): self._rows[u["id"]] = u
    def get(self, id): return self._rows.get(id)
    def list(self): return sorted(self._rows.values(), key=lambda u: u["id"])
r = InMemoryRepo()
r.add({"id": 2, "n": "b"}); r.add({"id": 1, "n": "a"})
print([u["n"] for u in r.list()], r.get(9))`, ["['b', 'a'] None","KeyError","['a', 'b'] None","['a', 'b'] {}"], 2, "A dict is enough as a repository in tests; an unknown id gives None."],
  ["o", `class UoW:
    def __init__(self, store): self.store, self.pending, self.committed = store, [], False
    def __enter__(self): return self
    def __exit__(self, t, v, tb):
        if t is None:
            self.store.extend(self.pending); self.committed = True
        self.pending.clear()
        return False
store = []
with UoW(store) as u:
    u.pending += ["a", "b"]
try:
    with UoW(store) as u:
        u.pending.append("c"); raise ValueError
except ValueError:
    pass
print(store)`, ["['a', 'b', 'c']","[]","['c']","['a', 'b']"], 3, "Commit on success, discard on failure."],
  ["o", `class Service:
    def __init__(self, repo, clock): self.repo, self.clock = repo, clock
    def register(self, name):
        u = {"name": name, "at": self.clock()}
        self.repo.append(u)
        return u
s = Service([], lambda: 42)
print(s.register("ada"), len(s.repo))`, ["{'name': 'ada'} 1","TypeError","{'name': 'ada', 'at': 42} 1","None 0"], 2, "Injected repo and clock."],
  ["o", `PLUGINS = {}
def plugin(name):
    def deco(cls): PLUGINS[name] = cls; return cls
    return deco
@plugin("upper")
class Upper:
    def run(self, s): return s.upper()
@plugin("rev")
class Rev:
    def run(self, s): return s[::-1]
def apply(names, s):
    for n in names: s = PLUGINS[n]().run(s)
    return s
print(apply(["upper", "rev"], "abc"))`, ["ABC","cba","KeyError","CBA"], 3, "The decorator enters each class in the dict, and the names choose the order."],
  ["o", `def decide(balance, amount):
    if amount <= 0: return ("reject", "invalid")
    if amount > balance: return ("reject", "insufficient")
    return ("approve", balance - amount)
def shell(db, acct, amount):
    verdict, value = decide(db[acct], amount)
    if verdict == "approve": db[acct] = value
    return verdict
db = {"a": 100}
print(shell(db, "a", 30), shell(db, "a", 500), db)`, ["approve reject {'a': 70}","approve approve {'a': -430}","reject reject {'a': 100}","TypeError"], 0, "Functional core, imperative shell."],
  ["o", `events, outbox = [], []
def place_order(db, order):
    db.append(order)
    outbox.append({"type": "OrderPlaced", "id": order["id"]})
def relay():
    while outbox:
        events.append(outbox.pop(0))
db = []
place_order(db, {"id": 1}); place_order(db, {"id": 2})
relay()
print(len(db), [e["id"] for e in events], outbox)`, ["2 [1, 2] []","2 [] [{'type': 'OrderPlaced', 'id': 1}]","0 [1, 2] []","2 [2, 1] []"], 0, "Outbox relayed after commit."],
  ["o", `class Container:
    def __init__(self): self.providers, self.cache = {}, {}
    def register(self, name, factory): self.providers[name] = factory
    def resolve(self, name):
        if name not in self.cache:
            self.cache[name] = self.providers[name](self)
        return self.cache[name]
c = Container()
c.register("config", lambda c: {"url": "db://x"})
c.register("db", lambda c: "conn to " + c.resolve("config")["url"])
print(c.resolve("db"), c.resolve("db") is c.resolve("db"))`, ["conn to db://x True","conn to db://x False","KeyError","db True"], 0, "Tiny DI container with singletons."],
  ["o", `from dataclasses import dataclass
@dataclass(frozen=True)
class OrderPlaced:
    order_id: int
handlers = {OrderPlaced: [lambda e: f"email {e.order_id}", lambda e: f"stats {e.order_id}"]}
def dispatch(e): return [h(e) for h in handlers.get(type(e), [])]
print(dispatch(OrderPlaced(7)), dispatch("other"))`, ["['email 7', 'stats 7'] []","['email 7'] []","KeyError","[] []"], 0, "The type of the event chooses the handlers; unknown types have none."],
  ["o", `class Reads:
    def __init__(self, db): self.db = db
    def top(self, n): return sorted(self.db, key=lambda r: -r["score"])[:n]
class Writes:
    def __init__(self, db): self.db = db
    def add(self, name, score): self.db.append({"name": name, "score": score})
db = []
w, r = Writes(db), Reads(db)
for n, s in [("a", 5), ("b", 9), ("c", 7)]: w.add(n, s)
print([x["name"] for x in r.top(2)])`, ["['b', 'c']","['a', 'b']","['c', 'b']","[]"], 0, "Separated commands and queries."],
  ["o", `class Settings:
    def __init__(self, env): self.debug = env.get("DEBUG") == "1"
def create_app(env):
    settings = Settings(env)
    return {"settings": settings, "mode": "dev" if settings.debug else "prod"}
print(create_app({"DEBUG": "1"})["mode"], create_app({})["mode"])`, ["dev prod","prod prod","dev dev","KeyError"], 0, "App factory (composition root)."],
  ["o", `import importlib
spec = {"json": "json:dumps", "missing": "nope_mod:x"}
loaded, errors = {}, []
for name, target in spec.items():
    mod, attr = target.split(":")
    try:
        loaded[name] = getattr(importlib.import_module(mod), attr)
    except ImportError:
        errors.append(name)
print(sorted(loaded), errors, loaded["json"]({"a": 1}))`, ["['json'] ['missing'] {\"a\": 1}","['json', 'missing'] [] {\"a\": 1}","[] ['json', 'missing'] None","ImportError"], 0, "Loading plugins by entry-point-style strings."],
  ["o", `class Uow:
    def __init__(self): self.saved = []
    def __enter__(self): self.new = []; return self
    def commit(self): self.saved += self.new; self.new = []
    def __exit__(self, t, e, tb): self.new = []; return t is ValueError
uow = Uow()
with uow: uow.new.append("a"); uow.commit()
with uow: uow.new.append("b")
with uow: uow.new.append("c"); raise ValueError
print(uow.saved)`, ["['a']","['a', 'b']","['a', 'b', 'c']","ValueError"], 0, "Without commit() nothing is kept, neither after an error nor after forgetting it."],
  ["t", "Explain the Repository and Unit of Work patterns and how they fit together.", "A Repository presents aggregates as if they were in an in-memory collection (`add`, `get`, `list`), hiding persistence details (SQL, ORM sessions, HTTP APIs) behind domain-oriented methods. A Unit of Work tracks the changes made during one business operation and commits them atomically (or rolls back), and typically gives access to the repositories that share its transaction. Together: a service function opens a UoW (`with uow:`), uses `uow.orders.get(id)` and modifies domain objects, then `uow.commit()`. Tests swap in fake repositories and a fake UoW, so business logic is tested without a database. SQLAlchemy’s Session already implements UoW and identity map."],
  ["t", "What is dependency injection in Python, and how is it different from a service locator?", "DI passes dependencies into objects (constructor or function parameters) from the outside, usually wired in a composition root. Dependencies are explicit in signatures, easy to substitute in tests, and the dependency graph is visible. A service locator is a global registry that objects query for their dependencies (`registry.get(\"db\")`); it hides dependencies inside method bodies, makes tests rely on global state, and fails at runtime when something is missing. Frameworks may use containers internally, but application classes should receive dependencies, not look them up."],
  ["t", "How would you structure a medium-sized Python service (layers and dependencies)?", "Layers: an API/adapters layer (HTTP handlers, CLI, message consumers) that parses input and calls services; a service/application layer with use cases orchestrating transactions and domain calls; a domain layer with entities, value objects and domain logic (no framework imports); and infrastructure adapters (repositories, external clients) implementing ports defined by the inner layers. Dependencies point inward (API → services → domain; infrastructure implements domain/service interfaces), wiring happens in a composition root, and import-linter can enforce layering. Keep it proportional: small services may merge layers."],
  ["t", "What is the transactional outbox pattern and why is it needed?", "When a service must update its database and publish a message (e.g. OrderPlaced to a broker), doing both directly risks inconsistency: the DB commit succeeds but publishing fails (lost event), or publishing succeeds but the transaction rolls back (phantom event). With an outbox, the event is written to an outbox table in the same database transaction as the state change; a separate relay process reads unpublished rows, publishes them, and marks them sent. This gives at-least-once delivery, so consumers must be idempotent (dedupe by event id)."],
  ["t", "Name common architecture anti-patterns in Python codebases and their fixes.", "God objects and god modules (split by responsibility); circular imports between layers (extract shared code, enforce one-way dependencies); business logic in views/handlers or ORM signals (move to services/domain); passing dicts and strings everywhere instead of types (dataclasses/value objects); global singletons and service locators (inject dependencies); copy-pasted logic across services (extract libraries); overusing inheritance (composition); premature microservices (modular monolith first). Fixes are incremental refactors guarded by tests and architecture checks."],
  ["t", "How do plugin architectures stay maintainable?", "Define a small, versioned plugin interface (Protocol or ABC with an api_version), register plugins explicitly (decorators, __init_subclass__, entry points), load them deterministically with clear logging, isolate failures (a bad plugin must not take down the host), and give plugins a limited context object instead of access to internals. Provide a contract test suite plugins can run, document lifecycle hooks (setup/teardown), deprecate interface changes gradually, and avoid letting plugins depend on each other implicitly."],
  ["t", "What does “functional core, imperative shell” mean in practice?", "Separate pure decision logic (given inputs, compute outputs or decisions with no I/O) from the shell that performs I/O (database, HTTP, files, time) and applies the decisions. Example: `decide_refund(order, policy, now) -> RefundDecision` is pure; the shell loads the order, calls decide, then writes and notifies. The core is trivially unit-testable with plain data and parametrised tests; the shell is thin and covered by a few integration tests. Time and randomness become inputs to the core."],
  ["t", "When is CQRS worth it, and when is it overkill?", "CQRS splits writes (commands validating invariants on a write model) from reads (queries served by read-optimised models, possibly denormalised or in a different store). It helps when read and write workloads or shapes differ greatly (complex domains with heavy reporting), when reads need to scale independently, or with event sourcing. For typical CRUD applications it adds complexity (two models, eventual consistency, synchronisation) without benefit. A lightweight version (separate query functions returning DTOs instead of loading full aggregates) gives many benefits cheaply."],
  ["t", "How do you keep a domain model independent from Django/SQLAlchemy?", "Options: use the ORM models as the domain model (simplest; accept coupling) or keep plain domain classes (dataclasses) and map them to persistence in repositories (SQLAlchemy classical/imperative mapping, or explicit conversion functions). Define repository interfaces in the domain/service layer and implement them in infrastructure. The benefit is fast tests and freedom to change persistence; the cost is mapping code. Choose per project: rich domains with complex rules benefit; simple CRUD apps may not."],
  ["t", "How do you introduce architecture patterns into an existing messy codebase?", "Start where the pain is: add characterisation tests around critical flows; introduce a service layer for one use case and move logic out of views; wrap external dependencies with adapters to enable fakes; replace globals with injected dependencies one module at a time; enforce new boundaries with import-linter so they do not erode. Avoid a big-bang rewrite. Measure improvement (test speed, change lead time, bug rates) and keep the patterns proportional to the problem."],
  ["c", "Repository + unit of work + service", "Implement `FakeRepo` (add/get/list), `FakeUoW` (context manager with `.products` repo; `commit()` sets committed=True; leaving the block without commit rolls back by discarding added products), and service `add_product(uow, sku, price)` that rejects duplicate SKUs (ValueError) and non-positive prices, adds the product dict and commits.", `class FakeRepo:
    def __init__(self): self.items = {}
class FakeUoW:
    def __init__(self): self.products = FakeRepo()
def add_product(uow, sku, price):
    uow.products.items[sku] = {"sku": sku, "price": price}`, `uow = FakeUoW()
add_product(uow, "A1", 10)
assert uow.committed and uow.products.get("A1") == {"sku": "A1", "price": 10}
for bad in [("A1", 5), ("B2", 0)]:
    try:
        add_product(uow, *bad); raise AssertionError
    except ValueError:
        pass
assert [p["sku"] for p in uow.products.list()] == ["A1"]
u2 = FakeUoW()
with u2:
    u2.products.add({"sku": "X", "price": 1})
assert u2.products.get("X") is None and not u2.committed`, `class FakeRepo:
    def __init__(self):
        self._items, self._pending = {}, {}
    def add(self, p):
        self._pending[p["sku"]] = p
    def get(self, sku):
        return self._items.get(sku)
    def list(self):
        return [self._items[k] for k in sorted(self._items)]
    def _commit(self):
        self._items.update(self._pending); self._pending.clear()
    def _rollback(self):
        self._pending.clear()

class FakeUoW:
    def __init__(self):
        self.products = FakeRepo()
        self.committed = False
    def __enter__(self):
        return self
    def __exit__(self, *exc):
        self.products._rollback()
        return False
    def commit(self):
        self.products._commit()
        self.committed = True

def add_product(uow, sku, price):
    with uow:
        if price <= 0:
            raise ValueError("price must be positive")
        if uow.products.get(sku) is not None:
            raise ValueError("duplicate sku " + sku)
        uow.products.add({"sku": sku, "price": price})
        uow.commit()`],
  ["c", "A tiny DI container", "Write `Container` with `register(name, factory, singleton=True)` (factory receives the container), `resolve(name)` (caches singletons, creates new instances otherwise, raises `LookupError` for unknown names, and raises `RuntimeError(\"cycle: a -> b -> a\")` for circular dependencies), and `override(name, value)` for tests.", `class Container:
    def __init__(self):
        self.factories = {}
    def register(self, name, factory, singleton=True):
        self.factories[name] = factory
    def resolve(self, name):
        return self.factories[name](self)`, `c = Container()
c.register("config", lambda c: {"url": "x"})
c.register("db", lambda c: ["db", c.resolve("config")["url"]])
c.register("req", lambda c: object(), singleton=False)
assert c.resolve("db") == ["db", "x"] and c.resolve("db") is c.resolve("db")
assert c.resolve("req") is not c.resolve("req")
c.override("config", {"url": "test"})
assert c.resolve("config") == {"url": "test"}
try:
    c.resolve("nope"); raise AssertionError
except LookupError:
    pass
c.register("a", lambda c: c.resolve("b")); c.register("b", lambda c: c.resolve("a"))
try:
    c.resolve("a"); raise AssertionError
except RuntimeError as e:
    assert "a -> b -> a" in str(e), e`, `class Container:
    def __init__(self):
        self._factories, self._singletons, self._cache, self._resolving = {}, set(), {}, []
    def register(self, name, factory, singleton=True):
        self._factories[name] = factory
        if singleton:
            self._singletons.add(name)
        self._cache.pop(name, None)
    def override(self, name, value):
        self._factories[name] = lambda c: value
        self._singletons.add(name)
        self._cache[name] = value
    def resolve(self, name):
        if name in self._cache:
            return self._cache[name]
        if name not in self._factories:
            raise LookupError(name)
        if name in self._resolving:
            chain = self._resolving[self._resolving.index(name):] + [name]
            raise RuntimeError("cycle: " + " -> ".join(chain))
        self._resolving.append(name)
        try:
            value = self._factories[name](self)
        finally:
            self._resolving.pop()
        if name in self._singletons:
            self._cache[name] = value
        return value`],
  ["c", "Functional core for refunds", "Write pure `decide_refund(order, today)` returning `(\"full\", amount)` if within 14 days of `order[\"delivered\"]` (a date) and not used, `(\"partial\", round(amount * 0.5, 2))` if within 30 days, else `(\"none\", 0)`; orders not yet delivered (`delivered` None) get `(\"full\", amount)`. Then write shell `process_refund(db, order_id, today, pay)` that loads the order, decides, calls `pay(order_id, amount)` when amount > 0, stores `order[\"refund\"]`, and returns the decision.", `def decide_refund(order, today):
    return ("full", order["amount"])

def process_refund(db, order_id, today, pay):
    return decide_refund(db[order_id], today)`, `from datetime import date
o = {"amount": 100.0, "delivered": date(2026, 1, 1), "used": False}
assert decide_refund(o, date(2026, 1, 10)) == ("full", 100.0)
assert decide_refund(o, date(2026, 1, 20)) == ("partial", 50.0)
assert decide_refund(o, date(2026, 3, 1)) == ("none", 0)
assert decide_refund({**o, "used": True}, date(2026, 1, 2)) == ("partial", 50.0)
assert decide_refund({**o, "delivered": None}, date(2026, 9, 9)) == ("full", 100.0)
paid = []
db = {7: dict(o)}
assert process_refund(db, 7, date(2026, 1, 5), lambda i, a: paid.append((i, a))) == ("full", 100.0)
assert paid == [(7, 100.0)] and db[7]["refund"] == ("full", 100.0)
process_refund(db, 7, date(2026, 5, 5), lambda i, a: paid.append((i, a)))
assert len(paid) == 1`, `def decide_refund(order, today):
    amount = order["amount"]
    if order["delivered"] is None:
        return ("full", amount)
    days = (today - order["delivered"]).days
    if days <= 14 and not order.get("used"):
        return ("full", amount)
    if days <= 30:
        return ("partial", round(amount * 0.5, 2))
    return ("none", 0)

def process_refund(db, order_id, today, pay):
    order = db[order_id]
    decision = decide_refund(order, today)
    if decision[1] > 0:
        pay(order_id, decision[1])
    order["refund"] = decision
    return decision`],
],
/* == end architecture-patterns == */
};
