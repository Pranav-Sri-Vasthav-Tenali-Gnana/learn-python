import { lesson } from '../mk.js';
// Module “Complete Design Patterns” "Complete Design Patterns", part B: the 7 structural patterns.
export default {
/* == dp-composite == */
'dp-composite': lesson({
  learn: ['Recognise part–whole hierarchies and isinstance-heavy tree code', 'Name the participants: Component, Leaf, Composite, Client', 'Implement Composite with recursive operations and generators', 'Choose between transparent and safe child-management interfaces', 'Handle parent links, cycles, recursion limits and cached aggregates', 'Recognise Composite in ast, ElementTree, UI trees and sklearn pipelines'],
  met: ['Uniformity', 'Depth', 'Type checks'],
  boxes: [['client', 'Client', 'user', 'treats all alike'], ['component', 'Component', 'layers', 'size(), render()'], ['leaf', 'Leaf', 'doc', 'File'], ['composite', 'Composite', 'folder', 'Folder'], ['children', 'children', 'grid', 'list of components']],
  steps: [
    { tag: 'PROBLEM', n: 'Type checks', h: 'Problem: trees force clients to check types everywhere',
      p: ['A file system has files and folders; folders contain files and other folders. Computing a folder’s size, searching, rendering a tree, or applying permissions all need code like `if isinstance(node, File): ... else: for child in node.children: ...recurse...`. Every operation duplicates the recursion and the type checks, and adding a new node type (a symlink, a zip archive) edits all of them.',
        'The same shape appears in UI widgets inside containers, org charts, product bundles inside bundles, menus with submenus, and expression trees.'],
      c: ['warn', 'Client code that distinguishes leaves from containers duplicates recursion and isinstance checks in every operation.'], bad: ['client'], note: 'def size(node):\n    if isinstance(node, File): return node.bytes\n    return sum(size(c) for c in node.children)    # ...repeated per operation', m: ['low', 'any', 'everywhere'] },
    { tag: 'CONCEPT', n: 'Intent', h: 'Intent: treat individual objects and compositions uniformly',
      p: ['Composite composes objects into **tree structures** representing part–whole hierarchies and lets clients treat **individual objects and compositions uniformly**. Leaves and containers share one **Component** interface (`size()`, `render()`); a container implements each operation by delegating to its children and combining the results.',
        'The client calls `root.size()` and never asks what kind of node it has. Recursion lives inside the Composite, written once.'],
      c: ['key', 'Leaf and Composite share one interface; Composite implements operations by recursing over children.'], on: ['component', 'leaf', 'composite'], f: [['client', 'component', 'good', 'size()']], note: 'class Folder(Node):\n    def size(self): return sum(child.size() for child in self.children)', m: ['high', 'any', 'none'] },
    { tag: 'CONCEPT', n: 'Participants', h: 'Participants and collaborations',
      p: ['**Component**: the common interface for all objects in the tree (and optionally child management). **Leaf**: a primitive with no children (`File`), implementing operations directly. **Composite**: a node with children (`Folder`), storing them and implementing operations by forwarding to children. **Client**: manipulates objects through Component.',
        'Collaboration: a request to a leaf is handled directly; a request to a composite is forwarded to each child (possibly doing work before or after), and results are aggregated (sum, max, concatenation, any/all).'],
      c: ['tip', 'Leaves do the work; composites forward to children and aggregate (sum, max, join, any).'], on: ['client', 'component', 'leaf', 'composite', 'children'], f: [['composite', 'children', 'good', 'for child in…'], ['children', 'leaf', 'acc', 'size()']], note: 'Folder.size() = Σ child.size()   ·   Folder.render() = name + indented child renders', m: ['high', 'any', 'none'] },
    { tag: 'SOLUTION', n: 'Classic', h: 'Classic implementation',
      p: ['`Node` (ABC) declares `size()` and `render(indent=0)`. `File(name, bytes)` returns its own size and one line. `Folder(name)` keeps `children: list[Node]`, `add(node)` appends and returns `self`, `size()` sums children, and `render()` prints itself then each child with more indentation. The Build-it tab builds a project tree and prints its rendering and total size.',
        'Adding a new node type (a `Symlink` that reports 0 bytes) is one class; no client or folder code changes.'],
      c: ['tip', 'New node types are new classes; recursion and aggregation are written once in Composite.'], on: ['leaf', 'composite'], f: [['composite', 'leaf', 'good', 'render(indent+2)']], note: 'root = Folder("src").add(File("app.py", 1200)).add(Folder("tests").add(File("t.py", 300)))\nroot.size() → 1500', m: ['high', 'any', 'none'] },
    { tag: 'THEORY', n: 'Transparency vs safety', h: 'Theory: where do add() and remove() live?',
      p: ['**Transparent** design: `add`/`remove`/`children` are declared on Component, so clients treat every node identically, but calling `file.add(x)` is meaningless and must raise at run time. **Safe** design: child management exists only on Composite, so misuse is a type error (caught by mypy), but clients must know whether they hold a composite before adding.',
        'GoF leaned towards transparency; modern typed Python usually prefers **safety**: operations (size, render) on Component, child management only on Composite, with `isinstance(node, Folder)` only at construction time, not inside every operation.'],
      c: ['key', 'Transparent = uniform but runtime errors; safe = type-checked but clients must know. Typed Python favours safe.'], on: ['component', 'composite'], note: 'class Component(Protocol):\n    def size(self) -> int: ...\nclass Folder:          # only composites have add()\n    def add(self, node: Component) -> "Folder": ...', m: ['high', 'any', 'build-time only'] },
    { tag: 'SOLUTION', n: 'Traversal', h: 'Traversal with generators',
      p: ['Implement `__iter__` or a `walk()` generator on each node: a leaf yields itself; a folder yields itself and then `yield from child.walk()` for each child. Clients then use the whole toolbox: `sum(f.bytes for f in root.walk() if isinstance(f, File))`, `next(n for n in root.walk() if n.name == "t.py")`, `max(..., key=...)`.',
        'For very deep trees, recursion can hit `sys.getrecursionlimit()` (1000 by default); an explicit stack (`stack = [root]; while stack: node = stack.pop(); stack.extend(reversed(node.children))`) avoids that. Breadth-first uses a `collections.deque`.'],
      c: ['tip', 'walk() generators with yield from give search, filter and aggregate for free; use an explicit stack for very deep trees.'], on: ['composite', 'children'], note: 'def walk(self):\n    yield self\n    for child in self.children:\n        yield from child.walk()', m: ['high', 'deep: use stack', 'none'] },
    { tag: 'CONCEPT', n: 'Parents & invariants', h: 'Parent links, cycles and cached aggregates',
      p: ['Many operations need to go **up** the tree (full path, permissions inherited from parents, bubbling events). Keep a `parent` reference set by `add()` and cleared by `remove()`; use `weakref.ref` for parent links if you want children not to keep parents alive. `add()` must also prevent **cycles** (adding a folder into its own descendant) and double parenting.',
        'Aggregates such as total size can be **cached** on composites for speed, but then every change must **invalidate** the cache up the parent chain. Caching plus parent links is where most composite bugs live.'],
      c: ['warn', 'add() must reject cycles and re-parenting; cached aggregates must be invalidated up the parent chain.'], on: ['composite'], bad: ['children'], note: 'def add(self, node):\n    if node is self or self in node.ancestors(): raise ValueError("cycle")\n    node.parent = self; self.children.append(node)', m: ['high', 'any', 'none'] },
    { tag: 'THEORY', n: 'Consequences', h: 'Consequences',
      p: ['Gains: **uniformity** (clients do not care about node kinds), **open/closed** for new node types, simple clients, and natural recursive algorithms. Composite is also the data structure behind Interpreter (expression trees), Visitor (operations over trees) and many Builders (which assemble trees).',
        'Costs: the design can become **overly general** (hard to restrict which components a container accepts: “a Menu may contain MenuItems but not Users”) and type checks creep back for such constraints. Performance can suffer for large trees without caching or iterative traversal.'],
      c: ['tip', 'Uniform, recursive, extensible; constraints on allowed children need explicit checks.'], on: ['component', 'leaf', 'composite'], note: 'gain: uniform clients, OCP, natural recursion   ·   cost: hard child constraints, deep-tree performance', m: ['high', 'any', 'few'] },
    { tag: 'TRADE-OFF', n: 'Pitfalls', h: 'Pitfalls',
      p: ['**Cycles** that make recursion never end; **recursion limits** on deep trees; **shared children** (the same node added to two folders) that break parent links and double-count totals; **stale caches**; **mutable default** `children=[]` in `__init__` shared by every folder.',
        'Also beware putting too much on the Component interface: if most methods only make sense for composites, the transparent design has turned into a leaky one.'],
      c: ['warn', 'Watch cycles, deep recursion, shared children, stale caches, and def __init__(self, children=[]).'], bad: ['children'], note: 'def __init__(self, name, children=[]):   # every Folder shares ONE list!', m: ['high', 'careful', 'few'] },
    { tag: 'CASE', n: 'Real uses', h: 'Composite in real code',
      p: ['**ast**: every node (`BinOp`, `Name`, `Call`) is a component, and `ast.walk` / `NodeVisitor` traverse the composite. **xml.etree.ElementTree**: `Element` holds child elements and is iterable; `iter()` walks the tree. GUI toolkits (tkinter frames containing widgets), the browser DOM, React component trees, and Pydantic nested models are composites.',
        '**scikit-learn** `Pipeline` and `FeatureUnion` are composite estimators: they have the same `fit`/`transform` interface as a single estimator and forward to their children. LangChain runnable sequences and parallel branches work the same way.'],
      c: ['tip', 'ast nodes, ElementTree, widget trees, sklearn Pipeline: composites with uniform interfaces.'], on: ['composite', 'children'], note: 'Pipeline([("scale", StandardScaler()), ("clf", LogisticRegression())]).fit(X, y)   # composite estimator', m: ['high', 'any', 'none'] },
    { tag: 'CASE', n: 'Compare', h: 'Composite versus Decorator, Chain, Interpreter and Visitor',
      p: ['**Decorator** also wraps components with the same interface, but has exactly **one** child and adds behaviour; **Composite** has **many** children and aggregates. **Chain of Responsibility** often uses composite parent links to pass requests upward (event bubbling). **Interpreter** represents grammar rules as a composite tree. **Visitor** adds operations to a composite without changing node classes. **Iterator** traverses it. **Flyweight** can share leaf objects.',
        'Builder is commonly used to construct composites, and Prototype to duplicate subtrees.'],
      c: ['key', 'Decorator: one child, adds behaviour. Composite: many children, aggregates.'], on: ['composite'], table: [['Pattern', 'Relation to Composite'], ['Decorator', 'one child, same interface, adds behaviour'], ['Interpreter', 'grammar as a composite tree'], ['Visitor', 'new operations over the tree'], ['Iterator', 'traversal'], ['Chain', 'requests bubble up parent links']], note: 'one wrapped child → Decorator · many children → Composite', m: ['high', 'any', 'compare'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: Composite',
      table: [['Aspect', 'Summary'], ['Intent', 'tree structures; treat leaves and composites uniformly'], ['Participants', 'Component, Leaf, Composite, Client'], ['Design choice', 'transparent vs safe child management (typed: safe)'], ['Traversal', 'walk() with yield from; explicit stack for deep trees'], ['Watch', 'cycles, shared children, stale caches, mutable defaults'], ['Seen in', 'ast, ElementTree, DOM/widgets, sklearn Pipeline']],
      c: ['tip', 'Next: Decorator.'], on: ['client', 'component', 'leaf', 'composite', 'children'], note: 'one interface for a part and for the whole', m: ['high', 'any', 'none'] },
  ],
  code: { title: 'PYTHON', src: `from abc import ABC, abstractmethod

class Node(ABC):
    def __init__(self, name):
        self.name, self.parent = name, None
    @abstractmethod
    def size(self) -> int: ...
    @abstractmethod
    def walk(self): ...
    def path(self):
        return (self.parent.path() + "/" if self.parent else "") + self.name
    def render(self, indent=0):
        return " " * indent + f"{self.name} ({self.size()} B)"

class File(Node):
    def __init__(self, name, nbytes):
        super().__init__(name)
        self.nbytes = nbytes
    def size(self): return self.nbytes
    def walk(self): yield self

class Folder(Node):
    def __init__(self, name):
        super().__init__(name)
        self.children = []                 # created per instance
    def add(self, node):
        if node is self or self.has_ancestor(node):
            raise ValueError("cycle: cannot add a folder inside itself")
        if node.parent is not None:
            raise ValueError(f"{node.name} already has a parent")
        node.parent = self
        self.children.append(node)
        return self                        # fluent building
    def has_ancestor(self, node):
        p = self.parent
        while p is not None:
            if p is node: return True
            p = p.parent
        return False
    def size(self): return sum(c.size() for c in self.children)
    def walk(self):
        yield self
        for c in self.children:
            yield from c.walk()
    def render(self, indent=0):
        lines = [super().render(indent)]
        lines += [c.render(indent + 2) for c in self.children]
        return "\\n".join(lines)

tests = Folder("tests").add(File("test_app.py", 300)).add(File("conftest.py", 80))
root = Folder("project").add(File("app.py", 1200)).add(tests).add(File("README.md", 450))

print(root.render())
print("total:", root.size())
biggest = max((n for n in root.walk() if isinstance(n, File)), key=lambda f: f.size())
print("biggest file:", biggest.path())
print("python files:", [n.name for n in root.walk() if n.name.endswith(".py")])
try:
    tests.add(root)
except ValueError as e:
    print("rejected:", e)` },
  quiz: [
    ['How does a Composite implement an operation?', ['Raises NotImplementedError', 'Forwards to its children and aggregates the results', 'Copies its children'], 1, 'Recursion written once.'],
    ['“Safe” composite design puts add()/remove()…', ['on every Component', 'only on Composite', 'on the Client'], 1, 'Misuse becomes a type error.'],
    ['Which stdlib module is built on Composite?', ['ast', 'math', 'random'], 0, 'AST nodes contain nodes.'],
  ] }),
/* == end dp-composite == */
/* == dp-decorator == */
'dp-decorator': lesson({
  learn: ['Recognise subclass explosion for optional, combinable features', 'Name the participants: Component, ConcreteComponent, Decorator, ConcreteDecorator', 'Implement stackable object decorators and reason about order', 'Distinguish the Decorator pattern from Python’s @decorator syntax', 'Forward unknown attributes and keep identity/metadata issues in mind', 'Recognise decorators in io, middleware stacks and functools'],
  met: ['Classes', 'Combinations', 'Identity'],
  boxes: [['client', 'Client', 'user', 'uses Component'], ['component', 'Component', 'layers', 'interface'], ['concrete', 'ConcreteComponent', 'doc', 'core object'], ['decorator', 'Decorator', 'shield', 'wraps a Component'], ['cdec', 'ConcreteDecorators', 'sparkle', 'compress / encrypt / log']],
  steps: [
    { tag: 'PROBLEM', n: 'Explosion', h: 'Problem: optional features multiply subclasses',
      p: ['A `FileDataSource` writes and reads data. Some callers want compression, some encryption, some both, some also logging or checksums. With subclasses you need `CompressedFile`, `EncryptedFile`, `CompressedEncryptedFile`, `LoggedCompressedEncryptedFile`... **2ⁿ** combinations for n features, and the same features can not be reused for a `DatabaseDataSource`.',
        'Inheritance also fixes the combination at definition time; you cannot decide at run time (from configuration) whether a particular source should be encrypted.'],
      c: ['warn', 'n optional features via inheritance → up to 2ⁿ subclasses, fixed at definition time.'], bad: ['concrete'], note: 'class LoggedCompressedEncryptedS3DataSource(...)   # one class per combination', m: ['2ⁿ', 'static', '—'] },
    { tag: 'CONCEPT', n: 'Intent', h: 'Intent: attach responsibilities dynamically by wrapping',
      p: ['Decorator attaches additional responsibilities to an object **dynamically**, as a flexible alternative to subclassing. A decorator **implements the same interface** as the object it wraps and **holds** that object; each method does extra work before and/or after **delegating**. Because decorators are components too, they can wrap each other: `Logging(Encryption(Compression(FileDataSource("f"))))`.',
        'n features now need **n** decorator classes, and any combination is built at run time.'],
      c: ['key', 'Same interface + holds a component + extra work around delegation = stackable features at run time.'], on: ['decorator', 'component'], f: [['decorator', 'concrete', 'good', 'delegates']], note: 'source = Compression(Encryption(FileDataSource("data.bin")))\nsource.write(b"...")   # outer layer runs first on write', m: ['n', 'runtime', 'wrapped'] },
    { tag: 'CONCEPT', n: 'Participants', h: 'Participants and collaborations',
      p: ['**Component**: the interface (`write`, `read`). **ConcreteComponent**: the core object (`FileDataSource`). **Decorator**: holds a Component (`self._wrapped`) and forwards by default. **ConcreteDecorator**: overrides methods to add behaviour (`CompressionDecorator` compresses in `write` and decompresses in `read`).',
        'Collaboration: the client talks to the outermost decorator; each layer does its part and calls the next; the call reaches the concrete component and results travel back out through the layers in reverse order (like an onion).'],
      c: ['tip', 'Calls go in through every layer to the core, results come back out in reverse: an onion.'], on: ['client', 'component', 'concrete', 'decorator', 'cdec'], f: [['client', 'cdec', 'acc', 'write()'], ['cdec', 'decorator', 'good', 'super/inner'], ['decorator', 'concrete', 'good', 'write()']], note: 'write: Encrypt(Compress(data)) → file   ·   read: file → Decompress(Decrypt(bytes))', m: ['n', 'runtime', 'wrapped'] },
    { tag: 'SOLUTION', n: 'Classic', h: 'Classic implementation',
      p: ['`DataSource` (ABC) declares `write(data)` and `read()`. `FileDataSource` stores bytes (in memory for the demo). `DataSourceDecorator.__init__(self, wrapped)` stores the component and forwards both methods. `CompressionDecorator.write` does `self._wrapped.write(zlib.compress(data))`; its `read` decompresses. `EncryptionDecorator` XORs bytes with a key (a stand-in for real encryption).',
        'The Build-it tab writes through `Compression(Encryption(file))`: on `write` the **outermost** layer runs first, so the data is compressed, then encrypted, then stored; `read` unwinds in reverse and returns the original.'],
      c: ['tip', 'A base Decorator that forwards everything keeps concrete decorators small: override only what you change.'], on: ['decorator', 'cdec'], f: [['cdec', 'concrete', 'good', 'transformed data']], note: 'class CompressionDecorator(DataSourceDecorator):\n    def write(self, data): self._wrapped.write(zlib.compress(data))\n    def read(self): return zlib.decompress(self._wrapped.read())', m: ['n', 'runtime', 'wrapped'] },
    { tag: 'THEORY', n: 'Order', h: 'Theory: order matters',
      p: ['Decorators compose like functions, and composition is not commutative. Compressing then encrypting is good (plaintext compresses well); encrypting then compressing tries to compress ciphertext, which looks random and does not shrink. With object decorators the **outermost** layer sees the data **first** on `write`, so compress-then-encrypt is `Compression(Encryption(file))`, and `Encryption(Compression(file))` is the wrong order. With middleware, `Auth(RateLimit(handler))` rate-limits only authenticated calls, while `RateLimit(Auth(handler))` also protects the auth check from brute force.',
        'Write down the intended order and test it: a common production bug is a caching decorator placed **outside** an authorisation decorator, serving one user’s cached response to another.'],
      c: ['warn', 'Wrapping order changes behaviour: compress before encrypt; never cache outside authorisation.'], on: ['cdec'], bad: [], note: 'cache(auth(view))   → may serve user A’s response to user B\nauth(cache(view))   → checks permission first', m: ['n', 'order!', 'wrapped'] },
    { tag: 'CONCEPT', n: 'Pattern vs @', h: 'The Decorator pattern versus Python’s @decorator syntax',
      p: ['Python’s `@decorator` syntax is just `func = decorator(func)` at definition time (module “Decorators Inside Out”). It usually wraps **functions** (or classes) and returns a new callable with extra behaviour: `@functools.cache`, `@retry`, `@login_required`. That is the Decorator pattern applied to callables: same “interface” (callable with the same signature), extra behaviour, stackable, order-sensitive.',
        'The **pattern** is broader: it wraps **objects at run time**, chosen by configuration, as in `io` streams. The syntax is narrower: it decorates **definitions**, once, at import time. Same idea, different binding time.'],
      c: ['key', '@syntax = Decorator pattern on functions at definition time; the pattern also wraps objects at run time.'], on: ['decorator'], note: '@retry(times=3)\n@log_calls\ndef fetch(url): ...      # fetch = retry(times=3)(log_calls(fetch))', m: ['n', 'def-time', 'wrapped'] },
    { tag: 'SOLUTION', n: 'Pythonic', h: 'Pythonic object decorators: forward the rest',
      p: ['Real interfaces have many methods, and a decorator that changes one should not hand-write forwarders for twenty. Implement `__getattr__(self, name): return getattr(self._wrapped, name)` to forward everything not defined on the decorator. Remember that **special methods** (`__len__`, `__iter__`, `__enter__`) bypass `__getattr__` and must be defined explicitly.',
        'For function decorators, always use `functools.wraps` so the wrapper keeps `__name__`, `__doc__`, `__wrapped__` and the signature for introspection and tools.'],
      c: ['tip', '__getattr__ forwards ordinary attributes; define dunders explicitly; use functools.wraps for function decorators.'], on: ['decorator'], note: 'class Timing:\n    def __init__(self, inner): self._inner = inner\n    def read(self): t = time.perf_counter(); r = self._inner.read(); ...; return r\n    def __getattr__(self, name): return getattr(self._inner, name)', m: ['n', 'runtime', 'forwarded'] },
    { tag: 'THEORY', n: 'Consequences', h: 'Consequences',
      p: ['Gains: **open/closed** (new behaviour without changing the component), **single responsibility** (each decorator does one thing), **run-time composition** (build the stack from configuration), and avoidance of feature-laden base classes.',
        'Costs: many small objects that look alike, harder debugging (deep stacks of wrappers), **identity**: the decorated object is not the original (`decorated is original` is False, `isinstance(decorated, FileDataSource)` is False), and removing a specific layer from the middle of a stack is awkward.'],
      c: ['warn', 'A decorated object is a different object: identity and isinstance checks against the concrete class fail.'], on: ['cdec'], note: 'isinstance(Encryption(Compression(f)), FileDataSource)  → False   (check against the interface)', m: ['n', 'runtime', 'new identity'] },
    { tag: 'TRADE-OFF', n: 'Pitfalls', h: 'Pitfalls',
      p: ['**Forgetting to forward** a method (silently using a base implementation), **wrong order**, **state in decorators** (a caching decorator holding unbounded memory, or per-instance state shared across users), **breaking equality and hashing** (two decorators around the same object compare unequal), and **leaking the wrapped object** so callers bypass the decorators.',
        'For function decorators: losing metadata without `functools.wraps`, decorating methods with decorators that do not handle `self`, and stacking decorators that each consume arguments differently.'],
      c: ['warn', 'Forward everything, mind order, bound caches, keep the inner object private, and always use functools.wraps.'], bad: ['decorator'], note: '@functools.lru_cache(maxsize=None)   # unbounded: a memory leak on a long-running server', m: ['n', 'careful', 'new identity'] },
    { tag: 'CASE', n: 'Real uses', h: 'Decorator in real code',
      p: ['**io**: `open("f", "rb")` returns a `BufferedReader` wrapping a `FileIO`; text mode adds a `TextIOWrapper` on top; `gzip.GzipFile(fileobj=...)` wraps any file object. These are object decorators sharing a file-like interface. **Middleware** in Django, Starlette, WSGI and ASGI wraps the application callable: each layer adds sessions, auth, CORS, compression, timing.',
        '**functools** `cache`, `lru_cache`, `wraps`; `contextlib.contextmanager`; `@property`, `@staticmethod`; `unittest.mock.patch`; Flask route decorators; retry libraries such as tenacity: all apply the pattern to callables.'],
      c: ['tip', 'open() returns stacked io decorators; middleware stacks are decorators around the app callable.'], on: ['cdec', 'concrete'], note: 'f = open("data.txt")\ntype(f), type(f.buffer), type(f.buffer.raw)   # TextIOWrapper → BufferedReader → FileIO', m: ['n', 'runtime', 'wrapped'] },
    { tag: 'CASE', n: 'Compare', h: 'Decorator versus Proxy, Adapter, Composite and Strategy',
      p: ['**Proxy**: same interface but **controls access** to a subject it usually creates or manages (lazy loading, permissions); a decorator is given its component by the client and adds features, often stacked. **Adapter**: changes the interface. **Composite**: many children and aggregation; a decorator is a degenerate composite with one child. **Strategy** changes an object’s **guts** (the algorithm inside); Decorator changes its **skin** (behaviour around it). **Chain of Responsibility** looks like stacked decorators but any link may stop the request.',
        'Middleware is technically a chain of decorators that may short-circuit (return a 401 without calling the inner app), which is why it is described with both names.'],
      c: ['key', 'Decorator = skin (around), Strategy = guts (inside), Proxy = access control, Adapter = new interface.'], on: ['decorator'], table: [['Pattern', 'Wraps', 'Purpose'], ['Decorator', 'one component, same interface', 'add behaviour, stackable'], ['Proxy', 'one subject, same interface', 'control access/lifecycle'], ['Adapter', 'one adaptee', 'change interface'], ['Composite', 'many children', 'aggregate'], ['Strategy', 'nothing (is held)', 'swap algorithm inside']], note: 'skin → Decorator · guts → Strategy', m: ['n', 'runtime', 'compare'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: Decorator',
      table: [['Aspect', 'Summary'], ['Intent', 'attach responsibilities dynamically; alternative to subclassing'], ['Participants', 'Component, ConcreteComponent, Decorator, ConcreteDecorator'], ['Key facts', 'same interface, holds one component, order matters'], ['Python', '@syntax for callables; __getattr__ forwarding + explicit dunders for objects; functools.wraps'], ['Costs', 'identity/isinstance, debugging deep stacks'], ['Seen in', 'io streams, middleware, functools.cache, tenacity']],
      c: ['tip', 'Next: Facade.'], on: ['client', 'component', 'concrete', 'decorator', 'cdec'], note: 'wrap, delegate, add', m: ['n', 'runtime', 'wrapped'] },
  ],
  code: { title: 'PYTHON', src: `import functools, random, time, zlib
from abc import ABC, abstractmethod

class DataSource(ABC):
    @abstractmethod
    def write(self, data: bytes): ...
    @abstractmethod
    def read(self) -> bytes: ...

class MemoryDataSource(DataSource):          # ConcreteComponent
    def __init__(self, name):
        self.name, self._stored = name, b""
    def write(self, data): self._stored = data
    def read(self): return self._stored
    def describe(self): return f"memory:{self.name}"

class DataSourceDecorator(DataSource):       # base Decorator: forwards
    def __init__(self, wrapped: DataSource):
        self._wrapped = wrapped
    def write(self, data): self._wrapped.write(data)
    def read(self): return self._wrapped.read()
    def __getattr__(self, name):            # forward everything else
        return getattr(self._wrapped, name)

class Compression(DataSourceDecorator):
    def write(self, data): super().write(zlib.compress(data))
    def read(self): return zlib.decompress(super().read())

class Encryption(DataSourceDecorator):        # keystream XOR: a stand-in for real crypto
    SEED = 42
    def _xor(self, data):
        rnd = random.Random(self.SEED)            # same keystream for write and read
        return bytes(b ^ rnd.randrange(256) for b in data)
    def write(self, data): super().write(self._xor(data))
    def read(self): return self._xor(super().read())

core = MemoryDataSource("orders")
source = Compression(Encryption(core))        # outer runs first on write: compress, then encrypt
payload = b"order,total\\n" * 4
source.write(payload)
print("plain bytes:", len(payload), "| stored bytes:", len(core.read()))
print("round trip ok:", source.read() == payload)
print("forwarded method:", source.describe())
print("isinstance(source, MemoryDataSource):", isinstance(source, MemoryDataSource))

# order matters: compressing ciphertext barely helps
wrong = Encryption(Compression(MemoryDataSource("x")))
wrong.write(payload)
print("encrypt-then-compress stored:", len(wrong._wrapped._wrapped.read()))

# the same pattern applied to functions with @ syntax
def timed(fn):
    @functools.wraps(fn)
    def wrapper(*args, **kwargs):
        t0 = time.perf_counter()
        try:
            return fn(*args, **kwargs)
        finally:
            print(f"  {fn.__name__} took {(time.perf_counter() - t0) * 1000:.2f} ms")
    return wrapper

def retry(times):
    def deco(fn):
        @functools.wraps(fn)
        def wrapper(*args, **kwargs):
            for attempt in range(1, times + 1):
                try:
                    return fn(*args, **kwargs)
                except ConnectionError as e:
                    print(f"  attempt {attempt} failed: {e}")
            raise ConnectionError("gave up")
        return wrapper
    return deco

calls = {"n": 0}
@timed
@retry(times=3)
def fetch(url):
    calls["n"] += 1
    if calls["n"] < 3:
        raise ConnectionError("timeout")
    return f"200 OK {url}"

print(fetch("/orders"), "| name kept:", fetch.__name__)` },
  quiz: [
    ['What does a decorator share with the object it wraps?', ['Nothing', 'The same interface', 'Its class'], 1, 'That is what makes it stackable.'],
    ['Compress and encrypt: which order?', ['Encrypt then compress', 'Compress then encrypt', 'Order never matters'], 1, 'Ciphertext does not compress.'],
    ['@decorator syntax is equivalent to…', ['func = decorator(func) at definition time', 'subclassing func', 'calling decorator on every call'], 0, 'It runs once, at definition.'],
  ] }),
/* == end dp-decorator == */
/* == dp-facade == */
'dp-facade': lesson({
  learn: ['Recognise clients that orchestrate a complex subsystem themselves', 'Name the participants: Facade, subsystem classes, Client', 'Implement a facade that orchestrates without owning business rules', 'Use several focused facades instead of one god object', 'Relate Facade to service layers, modules and __all__', 'Spot facades in requests, subprocess.run, shutil and SDKs'],
  met: ['Client effort', 'Coupling', 'Hidden power'],
  boxes: [['client', 'Client', 'user', 'one call'], ['facade', 'Facade', 'grid', 'place_order()'], ['inv', 'Inventory', 'db', 'reserve()'], ['pay', 'Payments', 'dollar', 'charge()'], ['ship', 'Shipping', 'route', 'book()']],
  steps: [
    { tag: 'PROBLEM', n: 'Orchestration', h: 'Problem: every client orchestrates the whole subsystem',
      p: ['Placing an order touches inventory (reserve stock), pricing (compute totals and tax), payments (charge, maybe 3-D Secure), shipping (book a courier) and notifications (email the receipt), in the right order, with compensation when a later step fails. If the web view, the mobile API, the admin panel and a CLI each do this themselves, the sequence is duplicated four times and diverges.',
        'Each client also depends on five subsystem APIs, so a change in the shipping API breaks four callers.'],
      c: ['warn', 'Clients that orchestrate a subsystem directly duplicate the sequence and depend on every part.'], bad: ['client'], f: [['client', 'inv', 'bad', 'reserve'], ['client', 'pay', 'bad', 'charge'], ['client', 'ship', 'bad', 'book']], note: 'view: inventory.reserve(); pricing.total(); payments.charge(); shipping.book(); mailer.send()\napi:  ...the same five calls again', m: ['high', 'tight', 'all exposed'] },
    { tag: 'CONCEPT', n: 'Intent', h: 'Intent: one simple interface over a subsystem',
      p: ['Facade provides a **unified, higher-level interface** to a set of interfaces in a subsystem, making the subsystem easier to use. `OrderFacade.place_order(cart, payment_method, address)` does the five steps in the right order and returns a result; clients call one method.',
        'A facade does **not** forbid direct access: advanced clients can still use the subsystem classes when they need features the facade does not expose. It is a convenience and a decoupling layer, not a wall.'],
      c: ['key', 'Facade = a simple front door to a complex subsystem; the subsystem remains available for power users.'], on: ['facade'], f: [['client', 'facade', 'good', 'place_order()']], note: 'result = orders.place_order(cart, card, address)', m: ['low', 'loose', 'optional'] },
    { tag: 'CONCEPT', n: 'Participants', h: 'Participants and collaborations',
      p: ['**Facade**: knows which subsystem classes are responsible for a request and delegates to them. **Subsystem classes** (`Inventory`, `Payments`, `Shipping`): implement the real functionality, know nothing about the facade, and can be used directly. **Client**: talks to the facade.',
        'Collaboration: the facade translates one high-level request into a sequence of subsystem calls, possibly passing results from one to the next and handling failures (releasing reserved stock if the payment fails).'],
      c: ['tip', 'Subsystems do not know the facade exists; the facade only coordinates them.'], on: ['client', 'facade', 'inv', 'pay', 'ship'], f: [['facade', 'inv', 'good', '1 reserve'], ['facade', 'pay', 'good', '2 charge'], ['facade', 'ship', 'good', '3 book']], note: 'reserve → charge → book → notify   (release stock if charge fails)', m: ['low', 'loose', 'optional'] },
    { tag: 'SOLUTION', n: 'Classic', h: 'Classic implementation',
      p: ['`OrderFacade.__init__(self, inventory, payments, shipping, mailer)` receives the subsystem objects (injected, so tests can pass fakes). `place_order()` reserves stock, charges, books shipping, sends the email, and returns an `OrderResult`. If charging fails it calls `inventory.release(reservation)` and returns or raises a clean domain error.',
        'The Build-it tab runs a successful order and a declined one, showing the facade compensating by releasing the reservation.'],
      c: ['tip', 'Inject subsystems into the facade; put compensation (undo earlier steps) in the facade.'], on: ['facade', 'inv', 'pay'], f: [['facade', 'pay', 'bad', 'declined'], ['facade', 'inv', 'good', 'release()']], note: 'try:\n    charge = self.payments.charge(total, card)\nexcept PaymentError:\n    self.inventory.release(res); raise OrderFailed("payment declined")', m: ['low', 'loose', 'optional'] },
    { tag: 'CONCEPT', n: 'Focused facades', h: 'Several focused facades, not one god object',
      p: ['A facade that keeps growing (`place_order`, `refund`, `export_reports`, `sync_crm`, `rotate_keys`...) becomes a **god object** that changes for every reason. Split by use case or audience: `CheckoutFacade`, `RefundFacade`, `ReportingFacade`. Facades can also be **layered**: a high-level facade built on lower-level ones.',
        'Facades are a good place to define **transaction boundaries** and to translate subsystem exceptions into one clean error type for clients.'],
      c: ['warn', 'One facade per use case or audience; a facade that knows everything becomes a god object.'], on: ['facade'], bad: [], note: 'CheckoutFacade · RefundFacade · ReportingFacade   (not ShopManager with 60 methods)', m: ['low', 'loose', 'optional'] },
    { tag: 'SOLUTION', n: 'Pythonic', h: 'Pythonic facades: modules, functions and __all__',
      p: ['In Python a facade is often a **module** or a **function**, not a class. A package’s `__init__.py` re-exports a small public API (`from .client import Client`; `__all__ = [...]`) and hides dozens of internal modules: users import `mylib.fetch`, not `mylib._transport.pool.HTTPConnectionPool`.',
        'Top-level convenience functions are facades: `requests.get(url)` creates a `Session`, builds and prepares a request, sends it through adapters and connection pools, and closes the session. `json.dumps(obj)` hides `JSONEncoder`; `subprocess.run([...])` hides `Popen`, pipes, waiting and error checking.'],
      c: ['key', 'A package’s __init__ + __all__, and functions like requests.get or subprocess.run, are Pythonic facades.'], on: ['facade'], note: 'subprocess.run(["git", "status"], capture_output=True, text=True, check=True)   # facade over Popen', m: ['low', 'loose', 'optional'] },
    { tag: 'THEORY', n: 'Service layer', h: 'Facade and the application service layer',
      p: ['In layered and domain-driven architectures, the **application service** (service layer) plays the facade role: controllers, CLIs and message consumers call `OrderService.place_order(...)`, which coordinates repositories, domain objects and external gateways inside a transaction. This keeps HTTP handlers thin and reuses one use-case implementation across every entry point.',
        'Rule: facades and services **orchestrate**; **business rules** live in domain objects (a `Cart` knows how to compute its total). If the facade starts computing discounts and validating stock levels itself, logic is drifting out of the domain.'],
      c: ['tip', 'Service layer = facade over the domain for each use case; it orchestrates, the domain decides.'], on: ['facade', 'inv', 'pay', 'ship'], note: 'view → OrderService.place_order() → repository, Cart (rules), PaymentGateway', m: ['low', 'loose', 'optional'] },
    { tag: 'THEORY', n: 'Consequences', h: 'Consequences',
      p: ['Gains: **simpler clients** and a shorter learning curve, **weak coupling** between clients and subsystem internals (subsystems can be refactored behind the facade), a natural **layering** point, and one place for orchestration, transactions and error translation.',
        'Costs: the facade can **hide useful power** (callers needing an advanced option must bypass it), can become a **god object**, and adds a layer. Keep facades thin and let power users reach the subsystem.'],
      c: ['tip', 'Simpler and decoupled clients; keep the facade thin and the subsystem reachable.'], on: ['facade'], note: 'gain: simplicity, decoupling, layering   ·   cost: hidden power, god object risk', m: ['low', 'loose', 'optional'] },
    { tag: 'TRADE-OFF', n: 'Pitfalls', h: 'Pitfalls',
      p: ['**God facade** with every feature; **business logic in the facade**; **leaky facade** that returns subsystem objects so clients become coupled anyway; **inconsistent bypassing** where half the code uses the facade and half calls subsystems, so invariants (always release stock) are enforced only sometimes.',
        'Also avoid facades that are mere pass-throughs (`def charge(self, *a): return self.payments.charge(*a)`): they add a layer without simplifying anything.'],
      c: ['warn', 'No god facades, no business rules inside, no leaking subsystem types, no pure pass-through methods.'], bad: ['facade'], note: 'def charge(self, *args): return self._payments.charge(*args)   # adds a layer, simplifies nothing', m: ['low', 'careful', 'optional'] },
    { tag: 'CASE', n: 'Real uses', h: 'Facade in real code',
      p: ['Standard library: `subprocess.run` over `Popen`; `shutil.copytree`/`rmtree`/`make_archive` over `os` and `zipfile`/`tarfile`; `json.dumps`/`loads` over encoder/decoder classes; `logging.basicConfig` over handlers and formatters; `urllib.request.urlopen` over openers and handlers; `pathlib.Path` over `os.path`, `os` and `glob` functions.',
        'Libraries: `requests.get`, boto3’s `resource` API over the low-level `client`, Django’s `send_mail` over the email backend machinery, pandas `read_csv` over parsers. In AI apps, a `RagPipeline.answer(question)` facade hides retriever, reranker, prompt assembly and model calls.'],
      c: ['tip', 'requests.get, subprocess.run, shutil, basicConfig, send_mail, read_csv: facades you use daily.'], on: ['facade'], note: 'pd.read_csv("orders.csv")   # facade over tokenizers, type inference, parsers, I/O', m: ['low', 'loose', 'common'] },
    { tag: 'CASE', n: 'Compare', h: 'Facade versus Adapter, Mediator and Abstract Factory',
      p: ['**Adapter** makes **one** existing interface match an existing target; **Facade** defines a **new, simpler** interface over **many** objects. **Mediator** also centralises coordination, but colleagues **know** the mediator and talk **through** it in both directions; with a Facade, subsystems do not know it exists and communication is one-way (client → facade → subsystem).',
        '**Abstract Factory** can be used with a facade to create subsystem objects in a platform-independent way. Facades are often single instances created at the composition root.'],
      c: ['key', 'Facade: one-way, subsystems unaware. Mediator: colleagues talk through it both ways. Adapter: one interface made to fit.'], on: ['facade'], table: [['Pattern', 'Scope', 'Direction'], ['Facade', 'many subsystem objects', 'one-way, subsystems unaware'], ['Mediator', 'peer colleagues', 'two-way, colleagues know it'], ['Adapter', 'one adaptee', 'convert interface']], note: 'simplify many → Facade · coordinate peers → Mediator · fit one → Adapter', m: ['low', 'loose', 'compare'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: Facade',
      table: [['Aspect', 'Summary'], ['Intent', 'a simplified, unified interface to a subsystem'], ['Participants', 'Facade, subsystem classes, Client'], ['Does', 'orchestration, compensation, error translation, transaction boundary'], ['Does not', 'own business rules or forbid direct access'], ['Pythonic', 'package __init__ + __all__, convenience functions'], ['Seen in', 'requests.get, subprocess.run, shutil, send_mail, read_csv']],
      c: ['tip', 'Next: Flyweight.'], on: ['client', 'facade', 'inv', 'pay', 'ship'], note: 'one front door; the rooms are still there', m: ['low', 'loose', 'optional'] },
  ],
  code: { title: 'PYTHON', src: `from dataclasses import dataclass

# ---- subsystem classes (know nothing about the facade)
class OutOfStock(Exception): pass
class PaymentError(Exception): pass

class Inventory:
    def __init__(self, stock): self.stock, self.reserved = dict(stock), {}
    def reserve(self, sku, qty):
        if self.stock.get(sku, 0) < qty:
            raise OutOfStock(sku)
        self.stock[sku] -= qty
        rid = f"res-{len(self.reserved) + 1}"
        self.reserved[rid] = (sku, qty)
        return rid
    def release(self, rid):
        sku, qty = self.reserved.pop(rid)
        self.stock[sku] += qty

class Payments:
    def charge(self, amount, card):
        if card.endswith("0000"):
            raise PaymentError("card declined")
        return f"ch_{card[-4:]}_{amount}"

class Shipping:
    def book(self, address): return f"parcel to {address}"

class Mailer:
    def __init__(self): self.outbox = []
    def send(self, to, text): self.outbox.append((to, text))

# ---- the facade: one call, right order, compensation, clean errors
class OrderFailed(Exception): pass

@dataclass
class OrderResult:
    charge_id: str
    parcel: str

class CheckoutFacade:
    PRICES = {"book": 300, "pen": 20}
    def __init__(self, inventory, payments, shipping, mailer):
        self.inventory, self.payments = inventory, payments
        self.shipping, self.mailer = shipping, mailer
    def place_order(self, sku, qty, card, address, email):
        try:
            rid = self.inventory.reserve(sku, qty)
        except OutOfStock:
            raise OrderFailed(f"{sku} is out of stock") from None
        try:
            charge = self.payments.charge(self.PRICES[sku] * qty, card)
        except PaymentError as e:
            self.inventory.release(rid)          # compensate step 1
            raise OrderFailed(f"payment failed: {e}") from e
        parcel = self.shipping.book(address)
        self.mailer.send(email, f"Thanks! {qty} x {sku}")
        return OrderResult(charge, parcel)

inv, mail = Inventory({"book": 5, "pen": 1}), Mailer()
shop = CheckoutFacade(inv, Payments(), Shipping(), mail)

print(shop.place_order("book", 2, "4242424242424242", "Pune", "ada@example.com"))
try:
    shop.place_order("book", 1, "4000000000000000", "Pune", "bob@example.com")
except OrderFailed as e:
    print("failed:", e, "| stock after release:", inv.stock["book"])
try:
    shop.place_order("pen", 3, "4242424242424242", "Pune", "x@example.com")
except OrderFailed as e:
    print("failed:", e)
print("emails sent:", mail.outbox)` },
  quiz: [
    ['What does a Facade add?', ['A new, simpler interface over a subsystem', 'A matching interface for one class', 'Access control'], 0, 'Simplify many.'],
    ['Where should business rules live?', ['In the facade', 'In domain objects; the facade orchestrates', 'In the client'], 1, 'Keep facades thin.'],
    ['Facade vs Mediator?', ['Same', 'Subsystems do not know a facade; colleagues talk through a mediator', 'Mediator is one-way'], 1, 'Direction and awareness differ.'],
  ] }),
/* == end dp-facade == */
/* == dp-flyweight == */
'dp-flyweight': lesson({
  learn: ['Recognise memory blow-ups from millions of similar objects', 'Split state into intrinsic (shared) and extrinsic (per use)', 'Implement a flyweight factory with a cache and immutable flyweights', 'Use Python’s own flyweights: small ints, interning, enums, __slots__', 'Measure the saving and know the CPU/complexity cost', 'Recognise Flyweight in pandas categoricals, tokenizers and renderers'],
  met: ['Memory', 'Objects', 'Mutability'],
  boxes: [['client', 'Client', 'user', 'passes extrinsic state'], ['factory', 'FlyweightFactory', 'gear', 'get(key)'], ['pool', 'Pool', 'grid', 'cache of shared'], ['fly', 'Flyweight', 'layers', 'intrinsic, immutable'], ['context', 'Context', 'chip', 'extrinsic: x, y']],
  steps: [
    { tag: 'PROBLEM', n: 'Memory', h: 'Problem: millions of objects that are mostly the same',
      p: ['A map renders a forest of 1,000,000 trees. Each `Tree` object stores its species name, colour, texture bytes and mesh, plus its own x and y. Only x and y differ; the rest is repeated for every tree of the same species, so memory explodes. The same shape appears in text editors (a glyph per character), particle systems, map tiles, and log processing where millions of records repeat the same strings.',
        'Python objects are not cheap: an empty instance with a `__dict__` costs well over 100 bytes before any data.'],
      c: ['warn', 'Repeating identical heavy state in millions of objects wastes memory; Python objects have high per-object overhead.'], bad: ['context'], note: '1,000,000 × Tree(species, colour, texture, mesh, x, y)   # species data copied a million times', m: ['huge', '1,000,000', '—'] },
    { tag: 'CONCEPT', n: 'Intent', h: 'Intent: share fine-grained objects efficiently',
      p: ['Flyweight uses **sharing** to support large numbers of fine-grained objects efficiently. Split each object’s state into **intrinsic** state (shared, context-independent, immutable: species name, colour, texture) and **extrinsic** state (varies per use, supplied by the client: x, y). Store one flyweight per distinct intrinsic state and keep only the extrinsic state per object.',
        '1,000,000 trees of 3 species become **3** `TreeType` flyweights plus a million small `(x, y, type)` records.'],
      c: ['key', 'Intrinsic = shared + immutable (in the flyweight); extrinsic = per use (passed in or stored compactly).'], on: ['fly', 'context'], f: [['context', 'fly', 'good', 'refers to shared']], note: 'TreeType("oak", "green", texture)  ×3   +   (x, y, type_ref) ×1,000,000', m: ['small', '3 + records', 'immutable'] },
    { tag: 'CONCEPT', n: 'Participants', h: 'Participants and collaborations',
      p: ['**Flyweight**: holds intrinsic state and accepts extrinsic state as method arguments (`draw(canvas, x, y)`). **FlyweightFactory**: creates and **caches** flyweights, returning an existing one for a known key. **Context**: stores extrinsic state and a reference to its flyweight (the per-tree record). **Client**: obtains flyweights only through the factory.',
        'Collaboration: the client asks the factory for `("oak", "green")`; the factory returns the cached instance or creates and stores it; operations combine the flyweight’s intrinsic data with the context’s extrinsic data at call time.'],
      c: ['tip', 'Clients must get flyweights from the factory, never construct them, or sharing silently breaks.'], on: ['client', 'factory', 'pool', 'fly', 'context'], f: [['client', 'factory', 'acc', 'get("oak")'], ['factory', 'pool', 'good', 'cached?'], ['pool', 'fly', 'good', 'shared']], note: 'TreeFactory.get("oak", "green") is TreeFactory.get("oak", "green")  → True', m: ['small', 'few', 'immutable'] },
    { tag: 'SOLUTION', n: 'Classic', h: 'Classic implementation',
      p: ['`TreeType` is a frozen dataclass (`name`, `colour`, `texture`) with `draw(x, y)`. `TreeFactory` keeps `_types: dict[tuple, TreeType]` and `get(name, colour, texture)` returns the cached instance or creates it. `Forest.plant(x, y, name, colour, texture)` stores `Tree(x, y, type)` records whose `type` is the shared flyweight.',
        'The Build-it tab plants 30,000 trees of 3 species, proves there are only 3 `TreeType` objects, and compares the approximate memory of shared versus duplicated state.'],
      c: ['tip', 'A dict keyed by intrinsic state is the flyweight factory; frozen dataclasses make sharing safe.'], on: ['factory', 'fly'], note: 'def get(self, *key):\n    if key not in self._types: self._types[key] = TreeType(*key)\n    return self._types[key]', m: ['small', '3 + records', 'immutable'] },
    { tag: 'THEORY', n: 'Immutability', h: 'Theory: flyweights must be immutable',
      p: ['Because one flyweight is shared by thousands of contexts, **mutating** it changes all of them: recolouring one oak recolours every oak. Make flyweights immutable (`@dataclass(frozen=True)`, tuples, `__slots__` without setters) and put anything that varies per use into the extrinsic state.',
        'Immutability also makes flyweights **hashable** (usable as dict keys and set members) and **thread-safe** to share without locks.'],
      c: ['warn', 'Mutating a shared flyweight changes every context that uses it: make flyweights immutable.'], on: ['fly'], bad: ['context'], note: 'oak.colour = "red"   # would recolour EVERY oak → use frozen=True', m: ['small', 'few', 'must be'] },
    { tag: 'SOLUTION', n: 'Pythonic', h: 'Pythonic factories: cache, WeakValueDictionary, intern',
      p: ['The simplest flyweight factory is `@functools.cache` on a constructor function: `tree_type("oak", "green")` returns the same object for the same arguments. If flyweights should disappear when nobody uses them, store them in a `weakref.WeakValueDictionary`, which drops entries when the last strong reference dies.',
        'For strings, `sys.intern(s)` returns a canonical shared copy, so millions of repeated keys (column names, tags, tokens) share memory and compare by identity quickly. CPython already interns identifiers and many literal strings.'],
      c: ['key', '@functools.cache constructor, WeakValueDictionary for collectable flyweights, sys.intern for strings.'], on: ['factory', 'pool'], note: '@functools.cache\ndef tree_type(name, colour): return TreeType(name, colour)\ntag = sys.intern(raw_tag)', m: ['small', 'few', 'immutable'] },
    { tag: 'CONCEPT', n: 'Python’s own', h: 'Flyweights Python already uses',
      p: ['CPython caches **small integers** from -5 to 256: every `5` is the same object. It **interns** short identifier-like strings. `None`, `True`, `False` and **enum members** are shared instances. Empty tuples and frozensets are shared. This is why `a is b` sometimes works for small ints and fails for large ones: an implementation detail you must never rely on; compare values with `==`.',
        '**`__slots__`** complements Flyweight on the extrinsic side: the million per-tree records become much smaller without per-instance `__dict__` (module “Design Patterns in Python”). Sometimes the best extrinsic storage is not objects at all but parallel arrays (`array`, NumPy).'],
      c: ['tip', 'Small ints, interned strings, enums are flyweights; __slots__ or arrays shrink the extrinsic records.'], on: ['fly', 'context'], note: 'a = 256; b = 256; a is b → True   ·   a = 1000; b = int("1000"); a is b → False   (use ==)', m: ['small', 'few', 'immutable'] },
    { tag: 'THEORY', n: 'Consequences', h: 'Consequences and measuring',
      p: ['Gains: large **memory savings** when many objects share intrinsic state, fewer allocations, better cache locality. Costs: **CPU** to look up flyweights and to pass or recompute extrinsic state, more **complex** code (state split across objects), and a factory that must be used consistently.',
        'Measure before and after: `sys.getsizeof` for single objects, `tracemalloc` snapshots for real totals, or memory profilers. Flyweight is worth it at hundreds of thousands of objects, not hundreds.'],
      c: ['tip', 'Worth it at scale (100k+ similar objects). Measure with tracemalloc; pay in CPU and complexity.'], on: ['pool', 'context'], note: 'tracemalloc.start(); build(); current, peak = tracemalloc.get_traced_memory()', m: ['small', 'many', 'immutable'] },
    { tag: 'TRADE-OFF', n: 'Pitfalls', h: 'Pitfalls',
      p: ['**Mutable flyweights**; **clients constructing flyweights directly** (bypassing the factory, so sharing is lost); **unbounded factories** that never release entries (a memory leak of their own; use weak values or an LRU); **identity assumptions** (`is` on ints or strings that happen to be cached in tests but not in production).',
        '**Premature flyweights**: splitting state for a few thousand objects adds complexity for a saving nobody notices.'],
      c: ['warn', 'Immutable, factory-only creation, bounded caches, never rely on `is` for values, and only at real scale.'], bad: ['pool'], note: 'if user_input is "admin":   # works with interned literals, fails for runtime strings', m: ['small', 'careful', 'immutable'] },
    { tag: 'CASE', n: 'Real uses', h: 'Flyweight in real code',
      p: ['**pandas categoricals**: a column with a million repeated strings stores small integer **codes** plus one array of unique **categories**: intrinsic values shared, extrinsic codes per row (often a 10× memory reduction). **Tokenizers** map text to vocabulary ids; each token string exists once. **Font rendering** caches glyphs; game engines use instanced rendering for repeated meshes.',
        '**Django and SQLAlchemy** identity maps share one object per database row in a session (sharing by identity, a related idea). `sys.intern` is used by parsers and JSON libraries for repeated keys.'],
      c: ['tip', 'pandas category dtype, tokenizer vocabularies, glyph caches, sys.intern: flyweights at work.'], on: ['fly', 'pool'], note: 'df["country"] = df["country"].astype("category")   # codes per row + shared categories', m: ['small', 'many', 'immutable'] },
    { tag: 'CASE', n: 'Compare', h: 'Flyweight versus Singleton, Prototype and Composite',
      p: ['**Singleton**: exactly one instance of a class. **Flyweight**: one instance **per distinct intrinsic state**, possibly many, always immutable. **Prototype** **copies** objects to get independent instances; Flyweight **shares** to avoid copies. **Composite** leaves are often flyweights (characters in a document tree); the composite structure supplies the extrinsic state (position).',
        'Flyweight factories are frequently implemented as caches (Multiton keyed by intrinsic state) and combine with **State** and **Strategy** objects, which are naturally stateless and shareable.'],
      c: ['key', 'Singleton: one per class. Flyweight: one per intrinsic state, immutable. Prototype copies; Flyweight shares.'], on: ['fly'], table: [['Pattern', 'Instances', 'Goal'], ['Singleton', 'one', 'uniqueness'], ['Flyweight', 'one per intrinsic key', 'memory via sharing'], ['Prototype', 'many copies', 'cheap creation'], ['Multiton', 'one per key', 'keyed uniqueness']], note: 'share immutable state; pass the rest in', m: ['small', 'few', 'compare'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: Flyweight',
      table: [['Aspect', 'Summary'], ['Intent', 'share fine-grained objects to support huge numbers efficiently'], ['Split', 'intrinsic (shared, immutable) vs extrinsic (per use)'], ['Participants', 'Flyweight, FlyweightFactory, Context, Client'], ['Python', 'functools.cache, WeakValueDictionary, sys.intern, __slots__'], ['Rules', 'immutable, factory-only, measure first'], ['Seen in', 'small ints, interning, pandas categoricals, tokenizers']],
      c: ['tip', 'Next: Proxy.'], on: ['client', 'factory', 'pool', 'fly', 'context'], note: 'store the common part once', m: ['small', 'few', 'immutable'] },
  ],
  code: { title: 'PYTHON', noviz: true, src: `import sys, functools, weakref
from dataclasses import dataclass

@dataclass(frozen=True)              # intrinsic state: shared and immutable
class TreeType:
    name: str
    colour: str
    texture: bytes
    def draw(self, x, y):
        return f"{self.name}@({x},{y})"

class TreeFactory:                    # flyweight factory with a cache
    def __init__(self): self._types = {}
    def get(self, name, colour, texture):
        key = (name, colour, texture)
        if key not in self._types:
            self._types[key] = TreeType(name, colour, texture)
        return self._types[key]
    def count(self): return len(self._types)

class Tree:                           # context: extrinsic state only
    __slots__ = ("x", "y", "type")
    def __init__(self, x, y, type_):
        self.x, self.y, self.type = x, y, type_

factory = TreeFactory()
SPECIES = [("oak", "green", b"O" * 2000), ("pine", "dark", b"P" * 2000), ("birch", "white", b"B" * 2000)]
forest = [Tree(i % 300, i // 300, factory.get(*SPECIES[i % 3])) for i in range(30_000)]

print("trees:", len(forest), "| shared TreeType objects:", factory.count())
print(forest[0].type is forest[3].type, forest[0].type.draw(forest[0].x, forest[0].y))

shared = sum(sys.getsizeof(t.texture) for t in factory._types.values())
duplicated = len(forest) * sys.getsizeof(b"O" * 2000)
print(f"texture memory shared: {shared:,} B vs duplicated: {duplicated:,} B")

try:
    forest[0].type.colour = "red"
except Exception as e:
    print("flyweights are immutable:", type(e).__name__)

# Pythonic factory: functools.cache
@functools.cache
def tile(kind):
    return TreeType(kind, "n/a", b"")
print("cached factory shares:", tile("grass") is tile("grass"))

# collectable flyweights: WeakValueDictionary drops unused entries
class Glyph:
    def __init__(self, ch): self.ch = ch
pool = weakref.WeakValueDictionary()
def glyph(ch):
    g = pool.get(ch)
    if g is None:
        g = pool[ch] = Glyph(ch)
    return g
a = glyph("A")
print("pool size while used:", len(pool))
del a
print("pool size after release:", len(pool))

# string interning
s1 = "".join(["user", "_id"])
s2 = "".join(["user", "_id"])
print("equal:", s1 == s2, "| same object:", s1 is s2, "| interned same:", sys.intern(s1) is sys.intern(s2))` },
  quiz: [
    ['Which state goes into a flyweight?', ['Extrinsic, per-use state', 'Intrinsic, shared, immutable state', 'Everything'], 1, 'Extrinsic state is passed in.'],
    ['Why must flyweights be immutable?', ['Speed', 'A change would affect every context sharing it', 'Python requires it'], 1, 'Shared means shared.'],
    ['pandas category dtype is an example because…', ['it compresses files', 'rows store small codes pointing to shared unique values', 'it uses threads'], 1, 'Codes + categories.'],
  ] }),
/* == end dp-flyweight == */
/* == dp-proxy == */
'dp-proxy': lesson({
  learn: ['Recognise when access to an object must be controlled, deferred or remote', 'Name the participants: Subject, RealSubject, Proxy, Client', 'Implement virtual, protection, caching, logging and remote proxies', 'Write a generic proxy with __getattr__ and know the dunder trap', 'Explain transparency limits: identity, isinstance, latency', 'Recognise proxies in weakref, mock, Django lazy objects and ORMs'],
  met: ['Control', 'Transparency', 'Cost'],
  boxes: [['client', 'Client', 'user', 'uses Subject'], ['subject', 'Subject', 'layers', 'interface'], ['proxy', 'Proxy', 'shield', 'controls access'], ['real', 'RealSubject', 'server', 'expensive / remote'], ['cache', 'Cache / policy', 'lock', 'state of control']],
  steps: [
    { tag: 'PROBLEM', n: 'Access', h: 'Problem: you need control between clients and an object',
      p: ['A high-resolution image takes 2 seconds to load, but most pages never display it. A report service must be callable only by admins. A pricing API is slow and returns the same answer for an hour. An object lives on another machine. In each case clients should use the object normally, yet something must happen **around** access: delay creation, check permission, cache, log, or forward over the network.',
        'Putting that logic into the real class mixes concerns; putting it into every client duplicates it.'],
      c: ['warn', 'Lazy loading, permissions, caching and remoting do not belong in the real class or in every client.'], bad: ['client', 'real'], f: [['client', 'real', 'bad', 'load 2 s eagerly']], note: 'img = HighResImage("big.png")   # loads now, even if never displayed', m: ['none', '—', 'paid eagerly'] },
    { tag: 'CONCEPT', n: 'Intent', h: 'Intent: a surrogate that controls access to another object',
      p: ['Proxy provides a **surrogate or placeholder** for another object to control access to it. The proxy implements the **same interface** as the real subject, so clients cannot tell the difference; internally it decides when and whether to create the real subject and forward each call.',
        'The proxy usually **manages the subject’s lifecycle** (creates it lazily, connects to it remotely), which is a key difference from Decorator, where the client builds and passes in the wrapped object.'],
      c: ['key', 'Same interface as the real subject; the proxy decides when/whether/how to forward and often creates the subject.'], on: ['proxy', 'subject'], f: [['client', 'proxy', 'good', 'display()'], ['proxy', 'real', 'acc', 'forward when needed']], note: 'img = ImageProxy("big.png")   # instant\nimg.display()                 # loads on first use only', m: ['full', 'transparent', 'deferred'] },
    { tag: 'CONCEPT', n: 'Kinds', h: 'Kinds of proxy',
      p: ['**Virtual proxy**: creates an expensive object on demand (lazy loading). **Protection proxy**: checks permissions before forwarding. **Caching proxy**: stores results of expensive calls. **Remote proxy**: represents an object in another process or machine and turns calls into network messages (RPC stubs). **Logging / monitoring proxy**: records calls and timings. **Smart reference**: adds bookkeeping on access (reference counting, locking, weak references).',
        'Several kinds are often combined: a remote proxy with caching and retries is what most API client classes are.'],
      c: ['tip', 'Virtual, protection, caching, remote, logging, smart reference: same structure, different control.'], on: ['proxy', 'cache'], note: 'virtual (lazy) · protection (authz) · caching · remote (RPC) · logging · smart reference', m: ['full', 'transparent', 'varies'] },
    { tag: 'CONCEPT', n: 'Participants', h: 'Participants and collaborations',
      p: ['**Subject**: the common interface. **RealSubject**: the real object. **Proxy**: implements Subject, keeps a reference (or a way to obtain one) to the RealSubject, and controls access. **Client**: works with Subject and is unaware of the proxy.',
        'Collaboration: the client calls the proxy; the proxy performs its control step (check, look up cache, create subject, serialise a request) and then forwards to the real subject, possibly post-processing the result (storing it in the cache, logging the timing).'],
      c: ['tip', 'Control step first, then forward, then optional post-processing.'], on: ['client', 'subject', 'proxy', 'real', 'cache'], f: [['client', 'proxy', 'acc', 'request'], ['proxy', 'cache', 'good', 'check'], ['proxy', 'real', 'good', 'forward']], note: 'Client → Proxy (check/cache/create) → RealSubject', m: ['full', 'transparent', 'controlled'] },
    { tag: 'SOLUTION', n: 'Virtual', h: 'Virtual proxy: lazy loading',
      p: ['`ImageProxy(path)` stores only the path. Its `display()` creates the `HighResImage(path)` on first call (`if self._real is None: self._real = HighResImage(self._path)`) and forwards. Cheap metadata (`path`, file name) can be answered without loading at all.',
        'In Python, `functools.cached_property` is a tiny virtual proxy for one attribute. For thread safety, guard the creation with a lock (check-then-act again), as in Singleton.'],
      c: ['tip', 'Virtual proxy: hold the recipe, create the real object on first real use; lock if threads share it.'], on: ['proxy', 'real'], f: [['proxy', 'real', 'good', 'create on first use']], note: 'def display(self):\n    if self._real is None: self._real = HighResImage(self._path)\n    return self._real.display()', m: ['full', 'transparent', 'deferred'] },
    { tag: 'SOLUTION', n: 'Protection & cache', h: 'Protection and caching proxies',
      p: ['A **protection proxy** receives the current user and the real service: `ReportsProxy(service, user)`; each method checks `user.role` (or a permission policy) and raises `PermissionError` before forwarding. Authorisation lives in one place and the real service stays policy-free.',
        'A **caching proxy** keeps `{args: (value, expires_at)}` and returns cached values until they expire. It needs an **invalidation** story (TTL, explicit `invalidate()`, or event-driven) and a **bound** on size. Caches must be **keyed by everything that affects the result**, including the user when results are user-specific.'],
      c: ['warn', 'Caching proxies need TTL/invalidation, a size bound, and keys that include the user when results differ per user.'], on: ['proxy', 'cache'], note: 'key = (user.id, "monthly", month)   # forget user.id and you leak one user’s report to another', m: ['full', 'transparent', 'controlled'] },
    { tag: 'SOLUTION', n: 'Generic proxy', h: 'A generic proxy with __getattr__ (and the dunder trap)',
      p: ['To proxy **any** object, implement `__getattr__(self, name)`: fetch the attribute from the real subject and, if it is callable, wrap it (log, time, check). This forwards every method without listing them, which is how logging proxies and lazy objects are written.',
        'The trap: Python looks up **special methods on the type**, not the instance, so `len(proxy)`, `proxy[0]`, `iter(proxy)`, `with proxy:` and operators do **not** go through `__getattr__`. Libraries such as `wrapt` and Django’s `LazyObject` define the dunders explicitly for this reason.'],
      c: ['warn', '__getattr__ forwards normal attributes only; special methods (len, [], iter, with, +) must be defined on the proxy class.'], on: ['proxy'], bad: [], note: 'class LoggingProxy:\n    def __getattr__(self, name):\n        attr = getattr(self._real, name)\n        return self._wrap(name, attr) if callable(attr) else attr', m: ['full', 'mostly', 'controlled'] },
    { tag: 'THEORY', n: 'Remote', h: 'Theory: remote proxies and the fallacies of distributed computing',
      p: ['A **remote proxy** makes a network call look like a method call: `xmlrpc.client.ServerProxy(url).add(2, 3)`, gRPC stubs, `multiprocessing.Manager` proxies, ORM lazy relationships that issue SQL on attribute access. That convenience hides what makes remote calls different: **latency**, **partial failure**, **timeouts**, **retries and idempotency**, **serialisation costs**.',
        'Good remote proxies make those visible: explicit timeouts, typed errors (`RemoteUnavailable`), batch methods to avoid N chatty calls, and no remote calls hidden behind innocent-looking properties in loops (the ORM **N+1 query** problem is a remote-proxy problem).'],
      c: ['warn', 'Remote proxies hide latency and failure; expose timeouts and errors, avoid chatty calls (N+1).'], on: ['proxy', 'real'], bad: ['real'], note: 'for order in orders:\n    print(order.customer.name)   # lazy relationship: 1 SQL query per order (N+1)', m: ['full', 'leaky', 'network'] },
    { tag: 'THEORY', n: 'Consequences', h: 'Consequences and transparency limits',
      p: ['Gains: control without touching the real class or clients (open/closed), lifecycle management (lazy creation, connection handling), and a single place for cross-cutting concerns (authorisation, caching, metrics).',
        'Costs and limits: added **latency** and complexity; **identity** (`proxy is real` is False); `type()`/`isinstance` checks against the concrete class fail unless the proxy fakes `__class__`; error messages and tracebacks get an extra layer; and stale caches or hidden remote calls create surprising behaviour.'],
      c: ['tip', 'Proxies are almost transparent: identity, type checks and performance reveal them.'], on: ['proxy'], note: 'gain: control, lifecycle, cross-cutting in one place   ·   cost: latency, identity, isinstance, staleness', m: ['full', 'almost', 'added'] },
    { tag: 'CASE', n: 'Real uses', h: 'Proxy in real code',
      p: ['**weakref.proxy(obj)**: a smart reference that does not keep `obj` alive and raises `ReferenceError` after it dies. **unittest.mock.Mock/MagicMock**: stand-ins recording calls (MagicMock defines the dunders). **Django** `request.user` is a `SimpleLazyObject` (virtual proxy, loaded on first access); `django.conf.settings` is a `LazySettings` proxy. **SQLAlchemy/Django ORM** lazy-loaded relationships are virtual/remote proxies.',
        '**xmlrpc.client.ServerProxy**, gRPC stubs and `multiprocessing.managers` proxies are remote proxies. API client SDKs with retries and caching, and LLM gateways that add auth, rate limiting and caching in front of a model API, are proxies too.'],
      c: ['tip', 'weakref.proxy, Mock, SimpleLazyObject, lazy ORM relations, ServerProxy: proxies everywhere.'], on: ['proxy', 'real'], note: 'import weakref\nr = weakref.proxy(obj); r.method()   # ReferenceError once obj is gone', m: ['full', 'almost', 'controlled'] },
    { tag: 'CASE', n: 'Compare', h: 'Proxy versus Decorator, Adapter and Facade',
      p: ['**Decorator** and **Proxy** have the same structure. Proxy **controls access** and usually **manages the subject’s lifecycle** (it creates or connects to it); its relationship to the subject is typically fixed. Decorator **adds behaviour**, is given its component by the client, and is designed to be **stacked**. **Adapter** offers a **different** interface; Proxy offers the **same** one. **Facade** offers a **new, simpler** interface over **many** objects.',
        'In practice the names blur (a caching wrapper is called both); use the name that communicates intent: “controls access to” → proxy, “adds” → decorator.'],
      c: ['key', 'Proxy controls access and lifecycle; Decorator adds stackable behaviour; Adapter changes the interface.'], on: ['proxy'], table: [['Pattern', 'Interface', 'Who creates the inner object', 'Purpose'], ['Proxy', 'same', 'usually the proxy', 'control access'], ['Decorator', 'same', 'the client', 'add behaviour'], ['Adapter', 'different', 'the client', 'make it fit'], ['Facade', 'new, simpler', 'the facade', 'simplify many']], note: 'control → Proxy · enhance → Decorator · convert → Adapter · simplify → Facade', m: ['full', 'almost', 'compare'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: Proxy',
      table: [['Aspect', 'Summary'], ['Intent', 'a surrogate controlling access to another object'], ['Participants', 'Subject, RealSubject, Proxy, Client'], ['Kinds', 'virtual, protection, caching, remote, logging, smart reference'], ['Python', '__getattr__ forwarding + explicit dunders; cached_property; weakref.proxy'], ['Watch', 'dunders, identity/isinstance, stale caches, hidden remote calls'], ['Seen in', 'SimpleLazyObject, Mock, lazy ORM relations, ServerProxy']],
      c: ['tip', 'Structural patterns done. Next: Chain of Responsibility.'], on: ['client', 'subject', 'proxy', 'real', 'cache'], note: 'same interface, controlled access', m: ['full', 'almost', 'controlled'] },
  ],
  code: { title: 'PYTHON', src: `import time, weakref
from abc import ABC, abstractmethod

class Image(ABC):
    @abstractmethod
    def display(self) -> str: ...

class HighResImage(Image):                    # RealSubject: expensive to create
    def __init__(self, path):
        print(f"  loading {path} from disk (slow)")
        self.path = path
    def display(self): return f"showing {self.path}"

class ImageProxy(Image):                      # virtual proxy
    def __init__(self, path):
        self.path, self._real = path, None
    def display(self):
        if self._real is None:
            self._real = HighResImage(self.path)
        return self._real.display()

gallery = [ImageProxy(f"photo{i}.png") for i in range(3)]
print("gallery built, nothing loaded yet")
print(gallery[1].display())
print(gallery[1].display(), "(second call: no reload)")

# protection + caching proxy around a report service
class ReportService:
    def __init__(self): self.calls = 0
    def monthly(self, month):
        self.calls += 1
        return f"report for {month}"

class ReportProxy:
    def __init__(self, service, user, ttl=60):
        self._service, self._user, self._ttl, self._cache = service, user, ttl, {}
    def monthly(self, month):
        if self._user["role"] != "admin":
            raise PermissionError(f"{self._user['name']} may not read reports")
        key = (self._user["name"], month)
        hit = self._cache.get(key)
        if hit and hit[1] > time.monotonic():
            return hit[0] + " (cached)"
        value = self._service.monthly(month)
        self._cache[key] = (value, time.monotonic() + self._ttl)
        return value

svc = ReportService()
admin = ReportProxy(svc, {"name": "ada", "role": "admin"})
print(admin.monthly("2026-11"), "|", admin.monthly("2026-11"), "| real calls:", svc.calls)
try:
    ReportProxy(svc, {"name": "bob", "role": "viewer"}).monthly("2026-11")
except PermissionError as e:
    print("denied:", e)

# generic logging proxy and the dunder trap
class LoggingProxy:
    def __init__(self, real): self._real = real
    def __getattr__(self, name):
        attr = getattr(self._real, name)
        if callable(attr):
            def logged(*args, **kwargs):
                print(f"  call {name}{args}")
                return attr(*args, **kwargs)
            return logged
        return attr

items = LoggingProxy([3, 1, 2])
items.append(5)
items.sort()
print(items._real)
try:
    len(items)
except TypeError as e:
    print("len() bypasses __getattr__:", e)

# smart reference: weakref.proxy
class Session:
    def user(self): return "ada"
s = Session()
p = weakref.proxy(s)
print("via weak proxy:", p.user())
del s
try:
    p.user()
except ReferenceError as e:
    print("after the object died:", e)` },
  quiz: [
    ['What usually distinguishes a Proxy from a Decorator?', ['Different interface', 'The proxy controls access and often creates/manages the subject', 'Proxies cannot forward calls'], 1, 'Control and lifecycle.'],
    ['Why does len(proxy) fail with only __getattr__?', ['A bug in Python', 'Special methods are looked up on the type, not via __getattr__', 'len is not a method'], 1, 'Define dunders explicitly.'],
    ['The ORM N+1 query problem is caused by…', ['Caching proxies', 'Lazy (remote) proxies hiding a query per access', 'Protection proxies'], 1, 'Hidden remote calls in loops.'],
  ] }),
/* == end dp-proxy == */
/* == dp-adapter == */
'dp-adapter': lesson({
  min: 34,
  learn: ["Write down the interface your own code wants, before you look at the vendor","Translate all that crosses the border: names, units, results and errors","Choose the smallest form: a function, a wrapper object, or none at all","Know what __getattr__ forwards, and what it does not","Deal honestly with things the other side cannot do","Recognise adapters in io, functools and the web servers"],
  met: ["Input", "Operation", "Result"],
  boxes: [["client","Client","user","checkout code"],["target","Target","flag","your interface"],["adapter","Adapter","plug","translates"],["adaptee","Adaptee","server","vendor SDK, old code"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The wrong plug", h: "Two parts that work and do not fit", 
      p: ["Your checkout calls `gateway.charge(Decimal(\"12.50\"), \"inr\")` and wants the number of the payment back. Now a second provider arrives, since it is cheaper in India. Its library works well, but it was written by other people: `make_payment(1250, \"INR\", key)`. Cents instead of a decimal number, capitals, a third argument, and the answer is a dict in a dict. If something goes wrong, it raises a `ProviderError` that nobody in your program knows.",
          "You may not change the library; with the next update your change would be lost. The quickest way is an `if provider == \"x\":` in the checkout, with the conversion right there. It works, and then refunds need the same `if`, and the report, and the night job. After half a year the word `cents` stands in eleven files. You know the real solution from travelling: nobody rebuilds the hotel for a plug."],
      c: ["warn","If you call a foreign library directly, its units, its names and its errors spread through your own code."], bad: ["client"], o: {"mem":{"l":"The wrong plug","c":["charge(Decimal, \"inr\")","make_payment(cents, \"INR\", key)","same job, different shape"],"hl":[2]}},
      f: [["client","mem","bad","make_payment(cents, \"INR\", key)"]], note: "resp = sdk.make_payment(int(amount * 100), cur.upper(), key); tx = resp[\"data\"][\"id\"]   # in eleven files", m: ["charge(Decimal, \"inr\")","make_payment(cents, \"INR\", key)","same job, different shape"] },
    { tag: "CONCEPT", n: "Your words first", h: "Which side decides what the interface looks like?", 
      p: ["Yours. The interface that the checkout needs is called the **target**, and you write it down without opening the documentation of the provider: one method `charge`, an amount, a currency, a payment number. The foreign class is the **adaptee**. The **adapter** stands in between, offers the target and inside speaks the language of the other. The client knows neither of them; it only knows that it can call `charge`.",
          "The order matters. Whoever starts from the library gets a target that is its copy: `charge(cents, iso_currency, idempotency_key)`. It fits the first provider without any work, and at the second you notice that your “own” interface was a foreign one. In larger programs the idea has a name, *ports and adapters*: your core defines the sockets, and database, mail and payment are plugged in from outside. If a whole foreign model is kept out, people speak of an *anti-corruption layer*."],
      c: ["key","The target comes from the needs of your code, not from the library. Otherwise the adapter adapts nothing."], on: ["target"], o: {"mem":{"l":"Your words first","c":["checkout says what it needs","class Gateway(Protocol)","each provider gets an adapter"],"hl":[2]}},
      f: [["target","mem","good","class Gateway(Protocol)"]], note: "class Gateway(Protocol): def charge(self, amount: Decimal, currency: str) -> str: ...", m: ["checkout says what it needs","class Gateway(Protocol)","each provider gets an adapter"], hub: [["java","dp-adapter"]] },
    { tag: "SOLUTION", n: "The wrapper object", h: "How does the usual form work?", 
      p: ["It is a small class that **holds** the foreign object and passes the calls on. In the constructor `self._sdk = sdk`, and in `charge` three things happen: convert the arguments, call, convert the result. There is nothing more to see, and that is the quality of a good adapter: boring, short, and without an opinion. The book calls it *object adapter*.",
          "Since the foreign object is handed in, you gain something at once. In a test you give it a fake SDK and look at which arguments arrive there. A subclass of the SDK works as well, and so does a second instance with another key. At the place where the program is put together stands `gateway = CheapPay(Sdk(key))`, and from there on nobody knows the provider. What does *not* belong here are decisions: discounts, limits, “try another provider”. The adapter translates; an interpreter does not join in the discussion."],
      c: ["key","Hold the foreign object, convert, call, convert back. No rules of the business in between."], on: ["adapter"], o: {"mem":{"l":"The wrapper object","c":["charge(Decimal(\"12.50\"), \"inr\")","the adapter converts and calls the SDK","\"tx_k1\" comes back"],"hl":[2]}},
      f: [["adapter","mem","good","the adapter converts and calls the SDK"]], note: "class CheapPay: def __init__(self, sdk): self._sdk = sdk", m: ["charge(Decimal(\"12.50\"), \"inr\")","the adapter converts and calls the SDK","\"tx_k1\" comes back"] },
    { tag: "THEORY", n: "Money and units", h: "Why is `int(amount * 100)` a trap?", 
      p: ["Because most faults of adapters sit in the conversion. With a float, `int(19.99 * 100)` gives **1998**, as 19.99 cannot be stored exactly and `int` cuts off. So amounts come in as `Decimal`, and what has more than two places is not silently cut but refused. Then the next trap: the yen has no cents at all. Providers that count in the “smallest unit” want 500 for 500 yen, and whoever multiplies by 100 has charged a hundred times the sum.",
          "Time is just as treacherous: seconds or milliseconds, local or UTC? And then the empty cases: does the other side send `null`, an empty text, or no key at all? An adapter is the one place where all these questions are answered **once**. This is why its tests do not check “was it called?”, but use exactly the awkward values: 19.99, 0.07, yen, an hour in the night of the time change."],
      c: ["warn","Names are easy. Units, rounding, time zones and empty values are where adapters go wrong."], on: ["adapter"], o: {"mem":{"l":"Money and units","c":["19.99 as a float · 100","int() cuts off","1998 cents"],"hl":[2]}},
      f: [["adapter","mem","good","int() cuts off"]], note: "int(19.99 * 100)  # 1998        int(Decimal(\"19.99\") * 100)  # 1999", m: ["19.99 as a float · 100","int() cuts off","1998 cents"] },
    { tag: "PROBLEM", n: "Foreign errors", h: "What happens if the payment is refused?", 
      p: ["The SDK raises `ProviderError`. If the adapter lets it through, the checkout must write `except cheappay.ProviderError`, and with this it imports the library that you wanted to keep away. The interface of a method does not consist of its arguments and result only; the errors belong to it. So the adapter catches the foreign one and raises your own: `raise Declined(str(e)) from e`. With `from e` the original stays attached and appears in the log.",
          "Do not throw everything into one pot. For the checkout there are two cases that differ: *declined* (the customer must choose another card) and *not reachable* (you may try again later). The worst is a third: the time ran out, and nobody knows whether the money has moved. If the adapter makes an ordinary error of that, somebody will pay twice. For this the key exists, the third argument: with the same key the provider carries out the payment only once."],
      c: ["key","Errors are part of the interface. Translate them too, with `from e`, and keep “refused” and “unknown” apart."], bad: ["adaptee"], o: {"mem":{"l":"Foreign errors","c":["ProviderError(\"limit\")","except in the adapter","Declined(\"limit\"), cause attached"],"hl":[2]}},
      f: [["adaptee","mem","bad","except in the adapter"]], note: "except ProviderError as e: raise Declined(str(e)) from e", m: ["ProviderError(\"limit\")","except in the adapter","Declined(\"limit\"), cause attached"] },
    { tag: "SOLUTION", n: "One function", h: "Do you always need a class?", 
      p: ["If the target is a single call, then a function is enough. The sorting of Python wants a *key* function that gets one element; your old code has a *comparison* with two. `functools.cmp_to_key(compare)` turns one into the other, a ready-made adapter in the library. Often it is only the number of arguments: a button calls `on_click()` without any, you have `save(order)`, and `lambda: save(order)` or `functools.partial(save, order)` lies in between.",
          "Here the known trap with loops waits. `[lambda: save(o) for o in orders]` creates functions that all look up `o` only when they are called, and then it is the last one. `partial(save, o)` takes the value at once. For calls with two worlds of time there are adapters as well: `asyncio.to_thread(read, path)` makes something awaitable from a blocking function. You write such small adapters daily without using the word."],
      c: ["key","Target with one call: lambda, partial or a small function. cmp_to_key is an adapter of the library."], on: ["adapter"], o: {"mem":{"l":"One function","c":["compare(a, b)","cmp_to_key","key=… for sorted()"],"hl":[2]}},
      f: [["adapter","mem","good","cmp_to_key"]], note: "sorted(words, key=functools.cmp_to_key(compare))", m: ["compare(a, b)","cmp_to_key","key=… for sorted()"] },
    { tag: "THEORY", n: "Forward the rest", h: "And if only two of thirty methods are different?", 
      p: ["Then you write these two and let `__getattr__` pass on everything else: `def __getattr__(self, name): return getattr(self._inner, name)`. Python calls it only if the ordinary search has found nothing. So your own methods win, and the rest goes through. It is convenient, and it has a limit that is asked about in interviews: `len(x)`, `x[0]`, `for … in x` and `with x` do **not** go this way.",
          "For operators and built-ins Python looks for the special method on the *type*, past the instance and past `__getattr__`. So `len(adapter)` ends in a `TypeError`, although `adapter.append(3)` worked. Write such methods out. There is a second danger: `__getattr__` is called before `__init__` has set `_inner`, for instance when unpickling or copying. Then it looks for `_inner`, does not find it, calls itself, and the result is a `RecursionError`. And remember: what you forward, you have promised."],
      c: ["warn","__getattr__ does not forward special methods: len(), [], for and with look on the type."], on: ["adapter"], o: {"mem":{"l":"Forward the rest","c":["x.append(3) · len(x)","found by __getattr__ · searched on the type","works · TypeError"],"hl":[2]}},
      f: [["adapter","mem","good","found by __getattr__ · searched on the type"]], note: "def __getattr__(self, name): if name == \"_inner\": raise AttributeError(name); return getattr(self._inner, name)", m: ["x.append(3) · len(x)","found by __getattr__ · searched on the type","works · TypeError"] },
    { tag: "TRADE-OFF", n: "By inheritance", h: "Why not inherit from the foreign class?", 
      p: ["You can: `class CheapPay(Sdk)` with a method `charge` that calls `self.make_payment(…)`. The book calls this a *class adapter*. It saves the wrapper object, and you can override single methods of the SDK. Yet now the object **is** an SDK. Every one of its forty methods is visible to your code, `make_payment` included, and sooner or later somebody uses it, since the editor suggests it.",
          "It binds you more closely too. The adapter is tied to one class, not to an object that is handed in; a fake for the test does not get in any more. If the vendor adds an attribute called `charge` or `_key` in the next version, it meets yours without a warning. There is one good case: a framework asks with `isinstance` for its own class, or wants you to override exactly one hook. Otherwise hold, do not inherit. You will meet the same advice at Decorator and Bridge again."],
      c: ["warn","If the adapter inherits from the adaptee, it shows both interfaces. Your code can go past the translation."], bad: ["adapter"], o: {"mem":{"l":"By inheritance","c":["class CheapPay(Sdk)","charge() and make_payment() are visible","the border has a hole"],"hl":[2]}},
      f: [["adapter","mem","bad","charge() and make_payment() are visible"]], note: "hold: self._sdk.make_payment(…)     inherit: self.make_payment(…)", m: ["class CheapPay(Sdk)","charge() and make_payment() are visible","the border has a hole"] },
    { tag: "SOLUTION", n: "Nothing to adapt", h: "When does it fit without any adapter?", 
      p: ["More often in Python than in Java. There a class must declare that it implements an interface, and a foreign class never declared yours; so you need an adapter even if the methods match to the letter. Python asks for the method, not for the declaration. A function that calls `out.write(text)` takes a file, a `StringIO`, a socket file, or your own class with `write`. With a `Protocol` the type checker sees it the same way.",
          "So look first whether the target could be chosen in such a way that the common objects fit already. If your report only needs “something to iterate that gives dicts”, then `csv.DictReader` and a list fit without a line of code. A target of fifteen methods, on the other hand, forces everybody to write a large adapter. The smaller the interface you ask for, the fewer adapters there are. And if two things differ only in a name, one line may do: `class Log: write = logger.info`, but think of `self`."],
      c: ["key","Python needs the method, not the declaration. A small target fits many objects without an adapter."], on: ["target"], o: {"mem":{"l":"Nothing to adapt","c":["def save(out): out.write(…)","file, StringIO, own class","no adapter needed"],"hl":[2]}},
      f: [["target","mem","good","file, StringIO, own class"]], note: "class Out(Protocol): def write(self, text: str) -> object: ...", m: ["def save(out): out.write(…)","file, StringIO, own class","no adapter needed"] },
    { tag: "CASE", n: "The shape of data", h: "What does a foreign dict have to do with it?", 
      p: ["The same problem without methods. The provider calls your webhook and sends `{\"orderId\": \"o1\", \"amountCents\": 1999, \"state\": \"PAID\"}`. If this dict travels through your program, `d[\"amountCents\"] / 100` soon stands everywhere. So at the door there is a function, `from_vendor(d) -> Order`, and behind it there is only your dataclass: `id`, `total` as `Decimal`, `status` as your own enum. One function for each direction, and the foreign names live in one file.",
          "Be strict about values you do not know. Providers add new states without asking you, and one day `\"state\": \"REVERSED\"` comes. With `.get(state, \"paid\")` you have just confirmed a cancelled payment. Raise an error, or have a status `UNKNOWN` that somebody looks at. Unknown *extra fields*, on the other hand, you simply ignore, or else every harmless extension of theirs breaks your program."],
      c: ["key","Data gets an adapter as well: one function at the door. Ignore unknown fields, never guess unknown values."], on: ["adaptee"], o: {"mem":{"l":"The shape of data","c":["{\"orderId\": …, \"state\": \"PAID\"}","from_vendor(d)","Order(id, total, status)"],"hl":[2]}},
      f: [["adaptee","mem","good","from_vendor(d)"]], note: "try: status = STATES[d[\"state\"]]  except KeyError: raise UnknownState(d[\"state\"]) from None", m: ["{\"orderId\": …, \"state\": \"PAID\"}","from_vendor(d)","Order(id, total, status)"] },
    { tag: "PROBLEM", n: "It cannot do that", h: "What if the provider has no refunds?", 
      p: ["Your target has `charge` and `refund`, and the cheap provider can only do the first. No translation helps with this: what is not there cannot be translated. Bad answers are an empty `refund` that does nothing, and a `return None` that looks like success. The first customer who waits for the money will find it. If it has to fail, then loudly and early, and with a name that the caller knows: `RefundNotSupported`.",
          "Better is a target that does not promise it. Split it: `Gateway` with `charge`, and `Refunding` with `refund`. Who needs refunds asks for the second, and a provider without them does not get into that place at all; the type checker sees it before the customer does. The opposite temptation is just as real. You *could* imitate a refund by a second payment in the other direction. Then the adapter is no longer a translator, but a small system with its own rules and its own faults."],
      c: ["warn","An adapter cannot add abilities. Never pretend: split the target, or refuse loudly."], bad: ["adapter"], o: {"mem":{"l":"It cannot do that","c":["refund() is missing in the SDK","pass or return None","looks like success"],"hl":[2]}},
      f: [["adapter","mem","bad","pass or return None"]], note: "class Refunding(Protocol): def refund(self, tx: str) -> None: ...", m: ["refund() is missing in the SDK","pass or return None","looks like success"] },
    { tag: "CASE", n: "In the library", h: "Where does Python itself adapt?", 
      p: ["`io.TextIOWrapper` makes a text stream from a stream of bytes, and it is at work whenever you write `open(path, encoding=\"utf-8\")`. `io.StringIO` lets a string look like a file, so that `csv.reader` takes it. `socket.makefile()` does the same with a network connection, and `contextlib.closing(x)` makes something usable in `with` if it only has a `close()`. In the web world `asgiref` has `WsgiToAsgi`, by which an old Flask app runs on an asynchronous server.",
          "Look at who **owns** the wrapped thing, for this is often overlooked. If the `TextIOWrapper` is closed, it also closes the byte stream below, and this happens as well when the wrapper is simply cleared away at the end of a function. Suddenly the caller's stream is shut. `detach()` separates the two. In your own adapters decide it consciously: whoever created the connection closes it, and that is usually not the adapter."],
      c: ["key","TextIOWrapper, StringIO, makefile, closing, WsgiToAsgi. Always clarify who closes the wrapped object."], on: ["adapter"], o: {"mem":{"l":"In the library","c":["bytes stream","TextIOWrapper(raw, encoding=\"utf-8\")","text stream; close() closes both"],"hl":[2]}},
      f: [["adapter","mem","good","TextIOWrapper(raw, encoding=\"utf-8\")"]], note: "w = io.TextIOWrapper(raw); …; w.detach()   # raw stays open", m: ["bytes stream","TextIOWrapper(raw, encoding=\"utf-8\")","text stream; close() closes both"] },
    { tag: "CASE", n: "Is it still right?", h: "How do you test something that talks to a foreign system?", 
      p: ["In two halves. The code *behind* the target, the checkout, never sees the provider in tests; it gets a fake with `charge`, and hundreds of tests run in a second. The adapter itself is small and gets its own few tests: a fake SDK notes what arrives, and you check cents, capitals, key, and the translation of each error. Here a recorded real answer is worth more than one that you have thought up.",
          "But both halves rest on your idea of the provider, and that idea can be out of date. So there is a third kind, few in number: the same **contract tests** for all adapters, run now and then against the real test system. “Pay 12.50, get a number. Pay with the refusing test card, get `Declined`.” If a new provider is added, you write the adapter and run these tests; when they are green, the checkout does not have to know. It is the payoff of the whole pattern."],
      c: ["key","Fake the target for your code, fake the SDK for the adapter, and run a few common contract tests against the real one."], on: ["client"], o: {"mem":{"l":"Is it still right?","c":["def contract(gateway)","runs for each adapter","green = may be plugged in"],"hl":[2]}},
      f: [["client","mem","good","runs for each adapter"]], note: "@pytest.mark.parametrize(\"gateway\", [CheapPay(…), OldPay(…), FakeGateway()])", m: ["def contract(gateway)","runs for each adapter","green = may be plugged in"] },
    { tag: "INTERVIEW", n: "Five wrappers", h: "Adapter, Facade, Decorator, Proxy, Bridge: what is the difference?", 
      p: ["In the code they all look alike, an object that holds another one. So do not answer with the structure but with two questions. **Does the interface change?** With Adapter yes, into one that *already exists* because your client expects it. With Facade yes as well, but into a *new, simpler* one in front of many parts. With Decorator and Proxy no: the same interface outside and inside. **And what for?** Decorator adds something, Proxy decides about access.",
          "Bridge is the odd one, as it is planned from the beginning: two things are separated so that both can grow. Adapter comes *afterwards*, when two finished parts do not fit. Then they often ask about your own experience: “Where have you used one?” Good answers name what was translated besides the names, that is units, errors, unknown states, and who owns the connection. Whoever only says “I wrapped the class” has told them the easy tenth."],
      c: ["key","Ask: does the interface change, and what for? Adapter = fit an existing expectation, afterwards."], on: ["adapter"], o: {"mem":{"l":"Five wrappers","c":["“They all wrap an object.”","same interface or another? added, controlled, simplified?","five different intentions"],"hl":[2]}},
      f: [["adapter","mem","good","same interface or another? added, controlled, simplified?"]], note: "Adapter fits · Facade simplifies · Decorator adds · Proxy controls · Bridge separates", m: ["“They all wrap an object.”","same interface or another? added, controlled, simplified?","five different intentions"],
      table: [["Pattern","Interface outside","What for"],["Adapter","the one the client already expects","make a finished part fit"],["Facade","a new, simpler one","hide many parts"],["Decorator","the same","add behaviour"],["Proxy","the same","control the access"],["Bridge","two, planned in advance","let both sides grow"]] },
    { tag: "RECAP", n: "In short", h: "What do you take with you?", 
      p: ["The checkout has its `charge`, the provider has its `make_payment`, and thirty lines in between know both. You start from your own words, translate everything that crosses the border, errors included, and do not pretend abilities. The form is as small as possible: nothing at all if it fits, a function for one call, an object for more. The next provider is a new file, and the old ones are not opened.",
          "But look at what happens when the shop grows. There are receipts, reminders and warnings, and each goes by mail, SMS or chat. Somebody writes `MailReceipt`, `SmsReceipt`, `ChatReceipt`, `MailReminder` … Here nothing has the wrong shape, so there is nothing to adapt. Two things that have nothing to do with each other have grown into one class tree. For this you need a cut *before* building, and that is the next pattern."],
      c: ["key","Your words outside, their words inside, and the whole translation in one place."], on: ["client"], o: {"mem":{"l":"In short","c":["checkout, unchanged","one adapter per provider","a new provider is a new file"],"hl":[2]}},
      f: [["client","mem","good","one adapter per provider"]], note: "convert · call · convert back · translate errors", m: ["checkout, unchanged","one adapter per provider","a new provider is a new file"],
      table: [["Question","Answer"],["Who decides the interface?","your code, before looking at the library"],["What is translated?","names, units, results, errors, unknown values"],["Which form?","none, a function, a holding object, rarely inheritance"],["What not?","rules, imitated abilities, foreign types going through"],["Seen in","TextIOWrapper, cmp_to_key, closing, WsgiToAsgi"]] },
  ],
  code: { title: 'PYTHON', name: "main.py", src: `import functools, io
from decimal import Decimal
from typing import Protocol

# ---- your words
class Gateway(Protocol):
    def charge(self, amount: Decimal, currency: str) -> str: ...
class Declined(Exception): pass

# ---- their words: a library that you may not change
class ProviderError(Exception): pass
class Sdk:
    def make_payment(self, minor, iso, key):
        if minor > 100_000: raise ProviderError("limit exceeded")
        return {"data": {"id": f"tx_{key}", "minor": minor, "iso": iso}}

# ---- the adapter knows both
PLACES = {"JPY": 0, "KWD": 3}                             # all the others have 2
def to_minor(amount, iso):
    minor = amount.scaleb(PLACES.get(iso, 2))
    if minor != minor.to_integral_value(): raise ValueError(f"{amount} {iso} is too precise")
    return int(minor)

class CheapPay:
    def __init__(self, sdk): self._sdk, self._n = sdk, 0
    def charge(self, amount, currency):
        self._n += 1; iso = currency.upper()
        try: answer = self._sdk.make_payment(to_minor(amount, iso), iso, f"k{self._n}")
        except ProviderError as e: raise Declined(str(e)) from e
        return answer["data"]["id"]

def checkout(gateway: Gateway, total, currency="inr"):    # knows neither cents nor ProviderError
    try: return "paid " + gateway.charge(total, currency)
    except Declined as e: return f"declined: {e} (cause: {type(e.__cause__).__name__})"

shop = CheapPay(Sdk())
print(checkout(shop, Decimal("12.50")), "·", checkout(shop, Decimal("5000")))
print("float:", int(19.99 * 100), "· Decimal:", to_minor(Decimal("19.99"), "INR"), "· yen:", to_minor(Decimal("500"), "JPY"))
try: to_minor(Decimal("0.005"), "INR")
except ValueError as e: print("ValueError:", e)

# ---- one call: a function is enough
def compare(a, b): return len(a) - len(b)
print(sorted(["pear", "fig", "banana"], key=functools.cmp_to_key(compare)))
late = [lambda: n for n in range(3)]; now = [functools.partial(int, n) for n in range(3)]
print("lambda in a loop:", [f() for f in late], "· partial:", [f() for f in now])

# ---- forward the rest: __getattr__ does not see special methods
class Loud:
    def __init__(self, inner): self._inner = inner
    def append(self, x): self._inner.append(str(x).upper())
    def __getattr__(self, name):
        if name == "_inner": raise AttributeError(name)   # no endless search while copying
        return getattr(self._inner, name)
x = Loud([]); x.append("a"); x.extend(["b"])
print(x.count("A"), x._inner)
try: len(x)
except TypeError as e: print("TypeError:", e)

# ---- who closes? TextIOWrapper takes the stream below with it
raw = io.BytesIO("café".encode()); text = io.TextIOWrapper(raw, encoding="utf-8")
print(text.read()); text.close(); print("raw closed too:", raw.closed)
raw = io.BytesIO(b"abc"); io.TextIOWrapper(raw).detach(); print("after detach:", raw.closed)`, out: `paid tx_k1 · declined: limit exceeded (cause: ProviderError)
float: 1998 · Decimal: 1999 · yen: 500
ValueError: 0.005 INR is too precise
['fig', 'pear', 'banana']
lambda in a loop: [2, 2, 2] · partial: [0, 1, 2]
1 ['A', 'b']
TypeError: object of type 'Loud' has no len()
café
raw closed too: True
after detach: False
` },
  codes: [{ title: 'PYTHON', name: "contract.py", src: `# Data at the door, and one contract for all adapters
import enum
from dataclasses import dataclass
from decimal import Decimal

class Status(enum.Enum): OPEN = "open"; PAID = "paid"; CANCELLED = "cancelled"
STATES = {"PENDING": Status.OPEN, "PAID": Status.PAID, "VOID": Status.CANCELLED}
class UnknownState(Exception): pass

@dataclass(frozen=True)
class Order:
    id: str; total: Decimal; status: Status

def from_vendor(d):
    try: status = STATES[d["state"]]
    except KeyError: raise UnknownState(d["state"]) from None
    return Order(d["orderId"], Decimal(d["amountCents"]) / 100, status)     # extra fields are ignored

print(from_vendor({"orderId": "o1", "amountCents": 1999, "state": "PAID", "newField": 1}))
try: from_vendor({"orderId": "o2", "amountCents": 5, "state": "REVERSED"})
except UnknownState as e: print("UnknownState:", e)

class Declined(Exception): pass
class Fake:
    def charge(self, amount, currency):
        if amount > 1000: raise Declined("limit")
        return "tx_fake"
class Forgetful:                                          # lets the foreign dict and the foreign error through
    def charge(self, amount, currency):
        if amount > 1000: raise RuntimeError("E-4711")
        return {"data": {"id": "tx_1"}}

def contract(gateway):
    faults = []
    if not isinstance(gateway.charge(Decimal("12.50"), "inr"), str): faults.append("the result is not a number of a payment")
    try: gateway.charge(Decimal("5000"), "inr"); faults.append("no refusal")
    except Declined: pass
    except Exception as e: faults.append(f"foreign error {type(e).__name__}")
    return faults or "fits"
for g in (Fake(), Forgetful()): print(type(g).__name__, "→", contract(g))`, out: `Order(id='o1', total=Decimal('19.99'), status=<Status.PAID: 'paid'>)
UnknownState: REVERSED
Fake → fits
Forgetful → ['the result is not a number of a payment', 'foreign error RuntimeError']
` }],
  quiz: [["Who determines the interface that an adapter offers?",["The library that is wrapped","The code that uses it","The one with more methods"],1,"The target comes from the needs of the client."],["An adapter forwards everything with `__getattr__`. What does `len(adapter)` do?",["It asks the wrapped object","It raises a TypeError","It returns 0"],1,"Special methods are searched on the type."],["The provider has no refunds, but your interface has `refund`. What is best?",["Return None","Split the interface, so that nobody expects it there","Send a second payment back"],1,"An adapter cannot add abilities, and must not pretend."]],
  cheat: ["Target = the interface your code wants. Adaptee = the foreign class. The adapter knows both.","Convert, call, convert back, translate errors: `raise Mine(str(e)) from e`.","Units: `Decimal`, never `int(float * 100)`; yen has no cents; unknown states raise.","Forms: none (duck typing), a function (`cmp_to_key`, `partial`), a holding object, rarely inheritance.","`__getattr__` forwards ordinary names only. `len`, `[]`, `for`, `with` must be written out.","No business rules inside, and no imitated abilities. Split the target instead.","`TextIOWrapper.close()` closes the stream below, `detach()` separates them.","Adapter fits · Facade simplifies · Decorator adds · Proxy controls · Bridge separates."],
}),
/* == end dp-adapter == */
/* == dp-bridge == */
'dp-bridge': lesson({
  min: 32,
  learn: ["See two questions hidden in one class tree, by the names of its classes","Cut them apart: one side holds the other","Find the small operations on which the upper side is built","Handle differences such as length limits without asking for the class","Recognise the cut in logging, matplotlib, SQLAlchemy and io","Tell Bridge from Strategy and Adapter, and leave it out if there is one axis"],
  met: ["Input", "Operation", "Result"],
  boxes: [["client","Client","user","sends a message"],["abs","Notification","bell","what is said"],["refined","Kinds","flag","receipt, reminder, warning"],["impl","Channel","route","deliver(to, text)"],["cimpl","Ways","chat","mail, SMS, chat"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Nine boxes", h: "How did it come to `UrgentSmsWarning`?", 
      p: ["It began harmlessly. The shop sent receipts by mail, so there was `MailReceipt`. Then customers wanted them as an SMS: `SmsReceipt`, a copy with two lines changed. Then reminders were added, and for each way of sending one. Then warnings. Now there are three kinds and three ways, and **nine** classes stand in a table with three rows and three columns. Each was a sensible small step, and nobody has ever decided on the table.",
          "Today WhatsApp is to be added. That is not one class but three, one for each kind. Tomorrow comes a monthly statement, and that makes four. Worse than the number is the copying: the rule that a warning is repeated after five minutes stands in each of the three warning classes, and in one of them it says ten, because somebody has corrected only two. The classes are not wrong one by one. The cut is missing between them."],
      c: ["warn","If two independent things live in one class tree, every new one on this side costs a class for each on that side."], bad: ["refined"], o: {"mem":{"l":"Nine boxes","c":["3 kinds × 3 ways","9 classes","with WhatsApp 12"],"hl":[2]}},
      f: [["refined","mem","bad","9 classes"]], note: "class MailReceipt … class SmsReceipt … class ChatReceipt … class MailReminder …", m: ["3 kinds × 3 ways","9 classes","with WhatsApp 12"] },
    { tag: "THEORY", n: "One tree, one question", h: "Why does inheritance not manage that?", 
      p: ["A class tree can answer **one** question at each branch: what kind is it? If you branch by kind first, then the way of sending appears below every kind, each time anew. If you branch by way first, the kinds are repeated. Turn it as you like, one of the two questions is always asked several times. A common base class helps only one direction, since an `SmsReceipt` has something in common with the `SmsWarning` *and* with the `MailReceipt`.",
          "Several base classes seem to be the way out: `class SmsReceipt(Receipt, Sms)`. Then the code is written once, yet the nine classes remain, if only with an empty body. And the decision stands fixed in the class; a finished object cannot change from SMS to mail. You can recognise the situation by the **names**. If a class name consists of two nouns, and each of them appears in several other names, then two questions are mixed."],
      c: ["key","A class tree answers one question. The sign for two: names made of two parts that occur in every combination."], on: ["refined"], o: {"mem":{"l":"One tree, one question","c":["branch by kind, or branch by way","the other question is repeated below","same code several times"],"hl":[2]}},
      f: [["refined","mem","good","the other question is repeated below"]], note: "Sms·Receipt  Sms·Warning  Mail·Receipt  Mail·Warning   # two nouns, all combinations", m: ["branch by kind, or branch by way","the other question is repeated below","same code several times"] },
    { tag: "SOLUTION", n: "The cut", h: "What does it look like when they are separated?", 
      p: ["You make two small families. One knows **what** is said: `Receipt`, `Reminder`, `Warning`. The other knows **how** it gets there: `Mail`, `Sms`, `Chat`, each with one method `deliver(to, text)`. And the first *holds* one of the second, `self.channel`. This one attribute is the bridge. `Warning(Sms())` is created when it is needed, and nobody has to write a class for the combination.",
          "Now count again: three plus three are six, and WhatsApp is **one** new class that immediately works with all kinds, those included that will be written next year. The rule about the five minutes stands in `Warning`, once. The address format of the SMS provider stands in `Sms`, once. In the book the two sides are called *abstraction* and *implementor*. Here they are kinds and ways, and with your own words you will find the place in your own program more easily."],
      c: ["key","Two families, one attribute between them: m + n classes instead of m × n."], on: ["abs"], o: {"mem":{"l":"The cut","c":["Receipt, Reminder, Warning","self.channel","Mail, Sms, Chat"],"hl":[2]}},
      f: [["abs","mem","good","self.channel"]], note: "Warning(Sms()).send(\"+91-98…\", \"disk almost full\")", m: ["Receipt, Reminder, Warning","self.channel","Mail, Sms, Chat"], hub: [["java","dp-bridge"]] },
    { tag: "THEORY", n: "A misleading word", h: "What does “implementation” mean here?", 
      p: ["The book says that Bridge separates an *abstraction* from its *implementation*. Most people think of an abstract class and its subclass at that, and then they do not understand the pattern any more. That is not what is meant. The abstraction is the **upper half** of a job, the part that the caller deals with. The implementation is the **lower half**, which does the work on a certain platform. Both halves may have an abstract base class and subclasses of their own.",
          "Picture a remote control and a television. The remote control has buttons for people: louder, next channel, mute. The television has switches for devices: set volume to 12. There are simple and clever remote controls, and there are televisions, radios and projectors. Any of these works with any of those, as long as the plug between them stays the same. Nobody would call the television a “subclass” of the remote control, and nobody builds a remote control for each model."],
      c: ["key","Abstraction = the upper half, for the caller. Implementation = the lower half, for the platform. Not class and subclass."], on: ["impl"], o: {"mem":{"l":"A misleading word","c":["remote control: louder, mute","set_volume(n)","television, radio, projector"],"hl":[2]}},
      f: [["impl","mem","good","set_volume(n)"]], note: "remote.mute()  →  device.set_volume(0)", m: ["remote control: louder, mute","set_volume(n)","television, radio, projector"] },
    { tag: "SOLUTION", n: "Small steps below", h: "Which methods belong on the lower side?", 
      p: ["As few and as simple ones as possible, things that every platform can really do. Everything clever sits above and is composed of them. Look at `Warning.send`: it writes “WARNING” in front, calls `deliver`, and if nobody confirms, calls it again. `Digest` collects twenty messages and calls `deliver` once in the evening. Neither channel knows anything of repeating or collecting, and both abilities work with each channel at once.",
          "The counter-example is a channel with the methods `send_receipt`, `send_reminder` and `send_warning`. Then the kinds have moved down, every channel has to know them all, and you have your table back, only turned by ninety degrees. A test question helps: if I add a new **kind**, do I have to touch a channel? If I add a new **way**, do I have to touch a kind? Twice no, and the cut is in the right place."],
      c: ["key","Below: few primitive operations. Above: behaviour composed of them. A new kind must not touch a channel."], on: ["impl"], o: {"mem":{"l":"Small steps below","c":["Digest: collect 20, send once","deliver(to, text)","no channel knows about collecting"],"hl":[2]}},
      f: [["impl","mem","good","deliver(to, text)"]], note: "def send(self, to, text): self.channel.deliver(to, \"WARNING \" + text)", m: ["Digest: collect 20, send once","deliver(to, text)","no channel knows about collecting"] },
    { tag: "PROBLEM", n: "160 characters", h: "What if the ways are not equally good?", 
      p: ["An SMS holds 160 characters, and only 70 as soon as an emoji is in it. A mail holds as much as you like, and the chat can reply in a thread. The first temptation is in `Receipt`: `if isinstance(self.channel, Sms): text = short(text)`. With that the bridge is broken, since the upper side now knows the lower classes, and WhatsApp would need the next `if`. The second temptation is the smallest common size: everything gets 70 characters, the mail too.",
          "Let the channel **describe itself** instead. It has an attribute `limit`, 160 or `None`, and the receipt chooses its long or its short version by it. Nobody asks who you are, only what you can do. For rare abilities, such as the thread, there is a second small protocol, `Threaded`, and a kind that needs it demands it in its constructor. Be sparing with this: if each kind asks for five properties, the cut is probably in the wrong place."],
      c: ["warn","Do not ask “are you an SMS?” but “how long may it be?”. Otherwise every new way opens the upper side again."], bad: ["cimpl"], o: {"mem":{"l":"160 characters","c":["isinstance(channel, Sms)","channel.limit","a new channel brings its own number"],"hl":[2]}},
      f: [["cimpl","mem","bad","channel.limit"]], note: "text = self.long if self.channel.limit is None else self.short[:self.channel.limit]", m: ["isinstance(channel, Sms)","channel.limit","a new channel brings its own number"] },
    { tag: "SOLUTION", n: "Classes or values", h: "Does each side need a class tree?", 
      p: ["No. In Python the smaller side is often a function or a few values. If a channel has only the one operation `deliver`, then it *is* a function, and `Warning(send_sms)` is enough. If the kinds differ only in the prefix, the number of attempts and the waiting time, then they are not classes either but three rows: `Kind(prefix=\"WARNING \", tries=3, wait=300)` as a frozen dataclass. A new kind is then a line, and perhaps even one in a settings file.",
          "This does not weaken the idea. The bridge is the *separation*, and not the number of `class` statements. Make a class out of it when behaviour is added, something that is not a number: `Digest` must remember messages, so it needs state and a method. Both may stand side by side. Begin with values and functions, and change one of them when it demands more; the calls do not change through that."],
      c: ["key","A channel with one operation is a function, and kinds that differ in numbers are rows. The separation counts."], on: ["refined"], o: {"mem":{"l":"Classes or values","c":["Kind(\"WARNING \", tries=3)","notify(kind, deliver, to, text)","no class tree at all"],"hl":[2]}},
      f: [["refined","mem","good","notify(kind, deliver, to, text)"]], note: "WARNING = Kind(prefix=\"WARNING \", tries=3, wait=300)", m: ["Kind(\"WARNING \", tries=3)","notify(kind, deliver, to, text)","no class tree at all"] },
    { tag: "SOLUTION", n: "Swap while running", h: "The SMS provider is down. And now?", 
      p: ["Since the way is an attribute and not a base class, it can change while the program runs. An alarm that does not get through by SMS goes by mail. You could put `self.channel = mail` into the warning, but then it would have to know about the plan B. It is nicer to have a channel for this: `Fallback([sms, mail])` has `deliver` like any other, tries the first, and with an error the next.",
          "Look at what has happened there. A channel that consists of channels, and the upper side notices nothing. In the same way there can be one that sends to *all* of them, or one that only writes into a list, for the tests. This is the practical profit of the cut, often more important than the number of classes: each side can be extended, wrapped and replaced without the other. Only mind that one channel object may serve many messages at once; it should remember nothing about a single one."],
      c: ["key","The lower side is exchangeable at run time, and a channel may itself consist of channels."], on: ["cimpl"], o: {"mem":{"l":"Swap while running","c":["Warning(Fallback([sms, mail]))","sms fails → mail","the warning notices nothing"],"hl":[2]}},
      f: [["cimpl","mem","good","sms fails → mail"]], note: "for c in self.channels: try: return c.deliver(to, text) except OSError as e: errors.append(e)", m: ["Warning(Fallback([sms, mail]))","sms fails → mail","the warning notices nothing"] },
    { tag: "CASE", n: "logging, looked at closely", h: "Where have you used this for years?", 
      p: ["In `logging`. Your code talks to a **Logger**: `log.warning(\"…\")`, with names, levels, and a hierarchy. Where the line goes, the logger does not know. It holds a list of **Handlers**: to the screen, into a file that is changed daily, to a server, into a queue. Both sides have grown independently for twenty years. Libraries bring new handlers, for which no logger was ever changed, and your `log.warning` stays as it is when the operations people move the logs somewhere else.",
          "There is even a second cut. What a line looks like is decided by neither of them but by the **Formatter**, which the handler holds: plain text on the screen, JSON for the server. So three questions have got three small families: what is important, where does it go, what does it look like? Imagine it as a tree, `JsonFileDebugLogger` and its relatives. That is a good answer if somebody asks for an example in the library."],
      c: ["key","Logger × Handler × Formatter: three questions, three families, all combinations without one class for it."], on: ["abs"], o: {"mem":{"l":"logging, looked at closely","c":["log.warning(\"disk 91 %\")","StreamHandler + text · FileHandler + JSON","one call, two outputs"],"hl":[2]}},
      f: [["abs","mem","good","StreamHandler + text · FileHandler + JSON"]], note: "handler.setFormatter(JsonFormatter()); log.addHandler(handler)", m: ["log.warning(\"disk 91 %\")","StreamHandler + text · FileHandler + JSON","one call, two outputs"] },
    { tag: "CASE", n: "Drawing and storing", h: "Who else has made this cut?", 
      p: ["**matplotlib**: you build a figure from axes, lines and labels, and below there is a *backend* that can only draw simple things, a path, a text, an image. `savefig(\"a.png\")` and `savefig(\"a.svg\")` draw the same figure with two different ones. That is “small steps below” in its purest form, since a histogram is unknown to the backend. **SQLAlchemy** has the same: you write a query above, and a *dialect* for PostgreSQL or SQLite turns it into text and knows the driver.",
          "In the standard library it is **io**. `BufferedReader` can do `readline`, `peek`, and reading ahead, and it holds a *raw* stream that can hardly do more than “fill these bytes”. Whether that is a file, a socket, or something of your own, buffering works with each of them. So if you write a new kind of raw stream, with five lines and `readinto`, you get lines, iteration and text on top for nothing. Here the bridge saves not only classes, it gives you abilities."],
      c: ["key","matplotlib × backend, SQLAlchemy × dialect, BufferedReader × raw stream: rich above, simple below."], on: ["impl"], o: {"mem":{"l":"Drawing and storing","c":["a raw stream with readinto()","io.BufferedReader(raw)","readline, peek, iteration"],"hl":[2]}},
      f: [["impl","mem","good","io.BufferedReader(raw)"]], note: "class Zeros(io.RawIOBase): def readinto(self, b): …", m: ["a raw stream with readinto()","io.BufferedReader(raw)","readline, peek, iteration"] },
    { tag: "PROBLEM", n: "Cut in the wrong place", h: "How do you notice that it is not right?", 
      p: ["By the fact that changes always go **through both sides**. You want to send pictures: a new method in `Notification`, a new parameter in `deliver`, and a change in all the channels. Once is normal. If it is so with every second change, then the two sides are not independent, and the boundary only makes work. Maybe “text” was the wrong thing to hand over, and a small `Message` with text, title and attachments would have been the right one.",
          "The second sign is the growing interface. At first `deliver`, then `deliver_urgent`, `deliver_with_button`, each for one kind. The third are questions after the class. It helps to draw the two families as a table once more and to look at a cell. Does “reminder by chat” need something that is neither in reminder nor in chat? If many cells need their own text, then it really is a table, and a dict with pairs as keys is more honest than two families."],
      c: ["warn","If nearly every change goes through both sides, or many combinations are special cases, the cut is wrong."], bad: ["impl"], o: {"mem":{"l":"Cut in the wrong place","c":["add pictures","Notification, deliver(), 4 channels","six files for one wish"],"hl":[2]}},
      f: [["impl","mem","bad","Notification, deliver(), 4 channels"]], note: "SPECIAL = {(\"reminder\", \"chat\"): …}   # if cells really differ, say so", m: ["add pictures","Notification, deliver(), 4 channels","six files for one wish"] },
    { tag: "TRADE-OFF", n: "Only one axis", h: "When is the cut not worth it?", 
      p: ["If there is only one way of sending and nobody has asked for another, then `channel` is a parameter with a single possible value. You pay for it at once: two files instead of one, a jump more when reading, an interface that has been guessed. And the guess is usually wrong, since it was made from a single example. The second channel then wants something that the first did not show you, and the finished bridge is rebuilt after all.",
          "So wait for the second one on *both* sides. Two kinds and one way: an ordinary function with a parameter. One kind and three ways: a parameter with a function, and this is called Strategy. Two and two, and each side will grow: now the cut pays, and it takes an hour, because you have real examples on the table. The book calls Bridge a decision made in advance; with today's tests and tools it can be made when it becomes due."],
      c: ["key","Cut when both sides have at least two and are growing. One axis is a parameter, and no pattern."], on: ["abs"], o: {"mem":{"l":"Only one axis","c":["kinds: 1, ways: 3","pass a function","Strategy is enough"],"hl":[2]}},
      f: [["abs","mem","good","pass a function"]], note: "1 × 1 nothing · 1 × n a parameter · m × n, both growing: a bridge", m: ["kinds: 1, ways: 3","pass a function","Strategy is enough"] },
    { tag: "INTERVIEW", n: "Versus Strategy", h: "“Isn't that the same as Strategy?”", 
      p: ["In the picture, yes: an object holds another one behind an interface. Say this quietly, and then the difference. **Strategy** exchanges *one algorithm* in an object that otherwise stays as it is: the discount rule of an order. **Bridge** divides a whole task into *two families*, and both have several members and grow. With Strategy the context is one class; with Bridge there is a family on the upper side too, and the lower one offers basic operations, not a finished answer.",
          "**Adapter** has the same picture once more, but another moment: two finished things do not fit, and you mend it. Bridge is a plan, Adapter a repair. They often stand together, as the channel `Sms` is an adapter for the library of a provider. Then comes “an example, please”, and now you have `logging`. Show the count as well, m times n against m plus n, and say when you would *not* do it. That is what separates a learnt answer from an understood one."],
      c: ["key","Strategy: one algorithm varies. Bridge: two families vary. Adapter: afterwards, so that it fits."], on: ["abs"], o: {"mem":{"l":"Versus Strategy","c":["“Same as Strategy?”","the same picture, a different reason","one algorithm, or two families"],"hl":[2]}},
      f: [["abs","mem","good","the same picture, a different reason"]], note: "Order(discount=…)  ·  Warning(Sms())  ·  Sms wraps VendorSdk", m: ["“Same as Strategy?”","the same picture, a different reason","one algorithm, or two families"],
      table: [["Pattern","What varies","When"],["Strategy","one algorithm in one object","chosen by the caller"],["Bridge","two families, independent of each other","planned, when both grow"],["Adapter","nothing, something has to fit","afterwards"],["Abstract Factory","which parts belong together","at the start of the program"]] },
    { tag: "RECAP", n: "In short", h: "What do you take with you?", 
      p: ["Two questions, two families, one attribute between them. You recognise the situation by names made of two nouns, and the right cut by the fact that a new kind touches no channel and a new channel no kind. Below are simple operations, above is the cleverness. Differences are asked for as properties and not as classes. And as long as one side has just one member, you leave it.",
          "The warning now goes out by any way, by `Fallback` too. Then the head of operations comes: “Please send it to the whole team.” The team consists of Ada, Bo, and the night shift, which is a group itself and contains another group. Suddenly the receiver is sometimes one person and sometimes a whole tree, and `send` should not have to care. That one thing may consist of many of the same kind has just been hinted at by the channel made of channels. The next pattern does it properly."],
      c: ["key","Cut where two things vary independently. Simple operations below, and no question after the class."], on: ["client"], o: {"mem":{"l":"In short","c":["what is said","self.channel","how it gets there"],"hl":[2]}},
      f: [["client","mem","good","self.channel"]], note: "m × n → m + n", m: ["what is said","self.channel","how it gets there"],
      table: [["Question","Answer"],["Sign","class names made of two nouns, in all combinations"],["Structure","the upper side holds the lower one"],["Lower side","few, simple operations that all can do"],["Differences","limit, small extra protocols, never isinstance"],["Examples","Logger × Handler × Formatter, Figure × backend, BufferedReader × raw"],["Not if","only one side varies"]] },
  ],
  code: { title: 'PYTHON', name: "main.py", src: `from dataclasses import dataclass, field

# ---- the lower side: HOW it gets there. One simple operation, and a property
class Mail:
    limit = None
    def deliver(self, to, text): return f"mail → {to}: {text}"
class Sms:
    limit = 30                                            # really 160; short, so that you see it
    def deliver(self, to, text): return f"sms  → {to}: {text}"
class Broken:
    limit = 30
    def deliver(self, to, text): raise OSError("provider is down")

# ---- the upper side: WHAT is said
@dataclass
class Notification:
    channel: object                                       # this attribute is the bridge
    def fit(self, text):
        n = self.channel.limit                            # not: isinstance(self.channel, Sms)
        return text if n is None or len(text) <= n else text[:n - 1] + "…"
    def send(self, to, text): return self.channel.deliver(to, self.fit(text))
class Warning_(Notification):
    def send(self, to, text): return super().send(to, "WARNING " + text)
@dataclass
class Digest(Notification):
    items: list = field(default_factory=list)
    def add(self, text): self.items.append(text)
    def send(self, to, text="today"): return super().send(to, f"{text}: {len(self.items)} news, " + "; ".join(self.items))

for kind in (Notification, Warning_, Digest):
    for channel in (Mail(), Sms()):
        n = kind(channel)
        if kind is Digest: n.add("2 orders"); n.add("1 complaint")
        print(n.send("ops", "today" if kind is Digest else "disk 91 % full on server db-2"))

# ---- a new way is ONE class and works with every kind
class Chat:
    limit = None
    def deliver(self, to, text): return f"chat → #{to}: {text}"
print(Warning_(Chat()).send("ops", "disk full"))

# ---- a channel made of channels: the warning notices nothing
class Fallback:
    def __init__(self, *channels): self.channels = channels; self.limit = min((c.limit for c in channels if c.limit), default=None)
    def deliver(self, to, text):
        errors = []
        for c in self.channels:
            try: return c.deliver(to, text)
            except OSError as e: errors.append(e)
        raise ExceptionGroup("no channel works", errors)
print(Warning_(Fallback(Broken(), Mail())).send("ops", "disk full"))
try: Warning_(Fallback(Broken(), Broken())).send("ops", "disk full")
except* OSError as group: print(len(group.exceptions), "errors:", group.exceptions[0])

# ---- the same without a class tree: rows and a function
@dataclass(frozen=True)
class Kind: prefix: str = ""; tries: int = 1
def notify(kind, deliver, to, text):
    for attempt in range(1, kind.tries + 1):
        if deliver(to, kind.prefix + text): return attempt
answers = iter([False, False, True])
print("confirmed at attempt", notify(Kind("WARNING ", tries=3), lambda to, text: next(answers), "ops", "disk full"))`, out: `mail → ops: disk 91 % full on server db-2
sms  → ops: disk 91 % full on server db-2
mail → ops: WARNING disk 91 % full on server db-2
sms  → ops: WARNING disk 91 % full on ser…
mail → ops: today: 2 news, 2 orders; 1 complaint
sms  → ops: today: 2 news, 2 orders; 1 co…
chat → #ops: WARNING disk full
mail → ops: WARNING disk full
2 errors: provider is down
confirmed at attempt 3
` },
  codes: [{ title: 'PYTHON', name: "in_the_library.py", src: `# The same cut in logging and in io
import io, json, logging

class JsonFormatter(logging.Formatter):
    def format(self, record): return json.dumps({"level": record.levelname, "msg": record.getMessage()})

screen, file = io.StringIO(), io.StringIO()               # stand-ins for a terminal and a file
log = logging.getLogger("shop.bridge"); log.setLevel(logging.INFO); log.propagate = False
plain, as_json = logging.StreamHandler(screen), logging.StreamHandler(file)
plain.setFormatter(logging.Formatter("%(levelname)s %(message)s")); as_json.setFormatter(JsonFormatter()); as_json.setLevel(logging.WARNING)
log.handlers = [plain, as_json]
log.info("started"); log.warning("disk %d %%", 91)        # the code knows neither target nor form
print("screen:", screen.getvalue().splitlines()); print("file:  ", file.getvalue().splitlines())

class Countdown(io.RawIOBase):                            # the lower side: it can only fill bytes
    def __init__(self, n): self.n, self.calls = n, 0
    def readable(self): return True
    def readinto(self, b):
        self.calls += 1
        if not self.n: return 0
        line = f"{self.n}\\n".encode(); self.n -= 1; b[:len(line)] = line
        return len(line)
raw = Countdown(4)
rich = io.BufferedReader(raw)                             # the upper side: lines, peek, iteration
print(rich.readline(), rich.peek(1)[:1], [line.decode().strip() for line in rich], "· raw was asked", raw.calls, "times")
print(io.TextIOWrapper(io.BufferedReader(Countdown(2))).read().split())`, out: `screen: ['INFO started', 'WARNING disk 91 %']
file:   ['{"level": "WARNING", "msg": "disk 91 %"}']
b'4\\n' b'3' ['3', '2', '1'] · raw was asked 5 times
['2', '1']
` }],
  quiz: [["There are 4 kinds of message and 5 ways of sending. How many classes does Bridge need?",["20","About 9","5"],1,"m + n instead of m × n."],["An SMS may only be 160 characters long. What does the upper side do?",["isinstance(channel, Sms)","It asks channel.limit","It shortens everything for everybody"],1,"Ask for the property, not for the class."],["Which part of `logging` is the lower side of the bridge?",["The Logger","The Handler","The level"],1,"The logger holds handlers, and these know where it goes."]],
  cheat: ["Sign: class names made of two nouns, in all combinations (`SmsReceipt`, `MailReceipt`, `SmsWarning` …).","Cut: the upper side (what) holds the lower side (how): m + n instead of m × n.","“Implementation” = the lower half of the work, not a subclass.","Below: few simple operations. Above: behaviour composed of them.","Differences: `channel.limit` or a small extra protocol, never `isinstance`.","The lower side can be swapped while running, and a channel may consist of channels (`Fallback`).","Library: Logger × Handler × Formatter, `BufferedReader` × raw, matplotlib backends, SQLAlchemy dialects.","One axis only: a parameter (Strategy). Made to fit afterwards: Adapter."],
}),
/* == end dp-bridge == */
};
