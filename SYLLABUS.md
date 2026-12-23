# Python course: master syllabus (draft 1, 2026-12-24)

**Dunder** (Python in depth, 3.8 → 3.15). Same family and same depth as Bytecode (learn-java), whose structure this follows.

## Rules
- Hierarchy: **Part** → **Module** → **Lesson**. New lessons have **13–15 steps**, a diagram per step, runnable Python, and a
  **Test Yourself bank of 45 questions** (20 MCQ · 12 predict-the-output · 10 theory · 3 write-the-code).
- **✔ existing** modules are written and live (10–12 steps, 45 questions). Their ids, files and lesson ids never change, so
  saved progress stays valid. The DEEPEN sessions raise them to 13–15 steps with verified output.
- Frontend (HTML/CSS/JS, React) is out, as in the Java course.
- If another hub course covers a concept in depth, link that lesson (`→ fast:lifespan-events`) and teach only the Python side.
  Course keys: java sql rest fast docker kafka ai sys. Links are checked by `node tools/gen-course.mjs`.
- Every version-specific feature names the version that introduced it (3.8 … 3.15) and whether it is final or experimental.
- Module ids are permanent. The number shown in the app comes from the order in this file, not from the id.

---

## PART A · Foundations & Toolchain

### m16 The Python Platform & Toolchain | Foundations | Where Python comes from, how a script really starts, and the tools you use every day.
1. `python-history-releases` **History, Releases & PEPs**: Yearly releases, support windows, PEPs, what “soft deprecated” means
2. `python-implementations` **CPython, PyPy & the Others**: CPython, PyPy, GraalPy, MicroPython, Pyodide, and what is language and what is implementation
3. `how-python-runs` **From Source to Running Code**: Tokens, AST, bytecode, .pyc files, the evaluation loop: the map for Part G → java:compile-interpret-bytecode
4. `running-python` **Scripts, -m, -c & __main__**: Ways to start Python, __name__, exit codes, interpreter options, environment variables
5. `repl-notebooks` **The REPL, IPython & Jupyter**: The new REPL (3.13), IPython magics, notebooks and their hidden state
6. `debugging-pdb` **Debugging: breakpoint(), pdb & IDEs**: pdb commands, post-mortem, conditional breakpoints, attaching to a running process (3.14)
7. `style-ruff` **Style, Linting & Formatting**: PEP 8, Ruff, naming, docstrings, what a linter finds and what it cannot

### m17 Numbers, Text & Bytes | Core | The basic types down to the bit: integers without limit, floats, decimals, Unicode and raw bytes.
1. `integers` **Integers without Limit**: Arbitrary precision, division and modulo of negatives, bases, bool as int, the str-digits limit
2. `floats` **Floating Point**: IEEE 754, 0.1 + 0.2, isclose, nan and inf, banker’s rounding → java:floating-point
3. `decimal-fractions` **Decimal & Fraction**: Money, contexts, quantize, exact fractions
4. `bit-operations` **Bits, Masks & Flags**: Operators on endless integers, masks, IntFlag, bit tricks
5. `string-methods` **Strings & Their Methods**: Immutability, split/partition/strip traps, join against +=, casefold
6. `string-formatting` **f-strings, Format Specs & t-strings**: The format mini-language, !r and =, __format__, template strings (3.14)
7. `unicode-encodings` **Unicode & Encodings**: Code points, normalisation, graphemes, UTF-8 by default (3.15), errors= → java:text-encoding
8. `bytes-memoryview` **bytes, bytearray & memoryview**: Buffer protocol, zero-copy slices, struct, hex and base64

### m18 Control Flow & Everyday Syntax | Core | The syntax everybody uses, with the corners nobody explains.
1. `truthiness-none` **Truthiness, None & Sentinels**: __bool__ and __len__, and/or return values, None against missing, sentinel (3.15)
2. `loops-else` **Loops, enumerate, zip & else**: for/while else, changing while iterating, zip(strict=True), break out of nested loops
3. `unpacking-walrus` **Unpacking & the Walrus**: Starred targets, merging, swap order, :=, unpacking in comprehensions (3.15)
4. `comprehensions` **Comprehensions & Generator Expressions**: Scope, nesting order, inlining (3.12), when a loop reads better
5. `pattern-matching` **match: Structural Pattern Matching**: Literal, sequence, mapping and class patterns, capture traps
6. `pattern-matching-deep` **match in Real Code**: __match_args__, guards, exhaustiveness with assert_never, parsing commands and JSON
7. `assert-del-pass` **assert, del, Ellipsis & Friends**: What -O removes, del and names, ..., global state at import

## PART B · Core Language

### m01 Objects & the Data Model ✔ existing | Core | Names, objects, identity, mutability, and how Python looks things up.
1. `names-objects` **Names, Objects & References**: Everything is an object; variables are names; identity, equality and mutability.
2. `copying-equality` **Copying, Equality & Hashing**: Shallow vs deep copy, __eq__ and __hash__ together, and why dict keys must be immutable.
3. `attribute-lookup` **How Attribute Lookup Works**: Instance dict, class dict, MRO, __getattr__ vs __getattribute__.

### m02 Functions & Closures ✔ existing | Core | Every parameter kind, scopes, closures and the functools toolbox.
1. `parameters` **Parameters in Full**: Positional-only /, keyword-only *, *args, **kwargs, defaults evaluated once.
2. `scope-closures` **Scope, Closures & nonlocal**: LEGB, cells, late binding and how closures really capture variables.
3. `functools` **First-class Functions & functools**: partial, reduce, lru_cache, cache, singledispatch, total_ordering.

### m03 Decorators Inside Out ✔ existing | Advanced | From the basic wrapper to argument factories, class decorators, methods and async.
1. `decorator-basics` **Decorators from First Principles**: Wrapping, functools.wraps, what @ really does, and stacking order.
2. `decorator-arguments` **Decorators with Arguments**: Factories, the optional-argument pattern, and keeping state.
3. `class-decorators` **Class-based Decorators & Decorating Classes**: __call__ wrappers, the method-binding trap, and decorators applied to classes.
4. `decorator-patterns` **Real-world Decorator Patterns**: Retry, cache, register, validate, time, authorise, async-aware and signature-preserving.

### m04 Iteration & Generators ✔ existing | Core | The iterator protocol, generators as coroutines, and lazy pipelines.
1. `iterator-protocol` **The Iterator Protocol**: __iter__, __next__, StopIteration, iterables vs iterators, and for loops.
2. `generators-deep` **Generators in Depth**: yield, send, throw, close, return values and yield from.
3. `itertools-pipelines` **itertools & Lazy Pipelines**: Chaining, grouping, slicing and streaming data without loading it.

### m05 Context Managers & Exceptions ✔ existing | Core | Guaranteed cleanup and errors done properly.
1. `context-managers` **Context Managers**: __enter__/__exit__, contextlib, ExitStack and async with.
2. `exceptions-deep` **Exceptions in Depth**: The hierarchy, chaining with raise from, finally semantics, custom exceptions.
3. `exception-groups` **Exception Groups & Robust Error Handling**: ExceptionGroup, except*, retries, and where to catch.

### m19 Built-in Collections in Depth | Core | How list, dict and set work inside, what they cost, and which one to take.
1. `list-internals` **list Inside**: Over-allocation, what append, insert and pop cost, copying and aliasing
2. `slicing` **Slicing in Full**: slice objects, negative steps, slice assignment and deletion, __getitem__ with slices
3. `tuples-namedtuples` **Tuples & namedtuple**: Immutability and its limits, NamedTuple, when a dataclass is better
4. `dict-internals` **dict Inside**: Compact table, hashing, probing, resize, insertion order, key sharing → java:hashmap-internals
5. `dict-techniques` **Working with dict**: setdefault, get, views as sets, merging with |, grouping, defaultdict traps
6. `sets-frozensets` **set & frozenset**: Set algebra, order is not guaranteed, hash randomisation, deduplicating in order
7. `collections-module` **deque, Counter, ChainMap & More**: deque inside, Counter arithmetic, OrderedDict today, UserDict
8. `sorting-timsort` **Sorting: key, Stability & Timsort**: key against cmp, multi-level sorting, stability, cost, sorting None
9. `heapq-bisect` **heapq, bisect & array**: Priority queues, top-k, binary search, max-heaps (3.14), compact arrays
10. `immutable-collections` **Immutable Data & frozendict**: frozendict (3.15), MappingProxyType, persistent updates, hashability

### m20 The Standard Library Toolbox | Core | The parts of the standard library that replace half of your dependencies.
1. `datetime-timezones` **Dates, Times & Time Zones**: Aware and naive, zoneinfo, DST gaps and folds, storing UTC, monotonic clocks
2. `regex-fundamentals` **Regular Expressions**: Raw strings, groups, greedy and lazy, match/search/fullmatch, flags
3. `regex-advanced` **Regular Expressions in Depth**: Lookaround, named groups, sub with functions, catastrophic backtracking, possessive (3.11)
4. `enums-deep` **Enums**: Enum, StrEnum, Flag, auto, members with behaviour, unknown values
5. `random-secrets-hashing` **Random, secrets & hashlib**: Seeds, sampling, why random is not for tokens, hashing files, hmac, uuid7 (3.14)
6. `logging-deep` **Logging Properly**: Loggers, handlers, propagation, dictConfig, lazy formatting, libraries and logging
7. `argparse-config` **Command Line & Configuration**: argparse, subcommands, environment variables, layered settings
8. `math-statistics` **math, statistics & operator**: prod, comb, dist, fsum, quantiles, itemgetter and attrgetter

## PART C · Object-Oriented Python & Patterns

### m06 OOP Foundations ✔ existing | Core | Classes the Python way: attributes, encapsulation, inheritance, composition and SOLID.
1. `classes-instances` **Classes, Instances & Attributes**: Class vs instance attributes, methods, self, classmethod and staticmethod.
2. `encapsulation-properties` **Encapsulation & Properties**: Naming conventions, name mangling, @property, validation and computed attributes.
3. `inheritance-mro` **Inheritance, MRO & super()**: Single and multiple inheritance, C3 linearisation, cooperative super and mixins.
4. `composition-solid` **Composition & SOLID in Python**: Has-a over is-a, and the five SOLID principles with Pythonic examples.

### m07 Advanced OOP ✔ existing | Advanced | The machinery under classes: descriptors, slots, dataclasses, interfaces and operators.
1. `descriptors` **Descriptors**: How property, methods and classmethod work; data vs non-data descriptors; __set_name__.
2. `slots-dataclasses` **__slots__, dataclasses & Value Objects**: Memory, immutability, frozen dataclasses, field(), and attrs/Pydantic comparisons.
3. `abc-protocols` **ABCs, Protocols & Interfaces**: Abstract base classes, structural typing with Protocol, and duck typing.
4. `operator-overloading` **Operator Overloading & Rich Protocols**: Arithmetic and comparison dunders, containers, __bool__, __len__, and NotImplemented.

### m08 Design Patterns in Python ✔ existing | Advanced | Classic patterns, when Python makes them unnecessary, and the patterns real codebases use.
1. `creational-patterns` **Creational Patterns**: Factory method, abstract factory, builder, singleton and their Pythonic forms.
2. `structural-patterns` **Structural Patterns**: Adapter, decorator (the pattern), facade, proxy and composite.
3. `behavioural-patterns` **Behavioural Patterns I**: Strategy, observer, command and iterator.
4. `behavioural-patterns-2` **Behavioural Patterns II**: State, template method, chain of responsibility and visitor.
5. `architecture-patterns` **Pythonic & Architecture Patterns**: Registry/plugins, dependency injection, repository, unit of work, and anti-patterns.

### m15 Complete Design Patterns ✔ existing [m15a m15b m15c m15d] | Advanced | All 23 Gang of Four patterns, one lesson each: the problem, intent, participants, classic and Pythonic code, consequences, pitfalls and real uses.
1. `dp-intro` **Thinking in Patterns**: What a pattern is, how to read one, SOLID, UML in five minutes, and the 23-pattern map.
2. `dp-factory-method` **Factory Method**: Let subclasses (or a registry) decide which class to instantiate.
3. `dp-abstract-factory` **Abstract Factory**: Create families of related objects that must match.
4. `dp-builder` **Builder**: Construct complex objects step by step, with a director and fluent builders.
5. `dp-prototype` **Prototype**: Create objects by cloning configured instances: shallow, deep and registries.
6. `dp-singleton` **Singleton**: One instance: four implementations, thread safety, testing pain and alternatives.
7. `dp-adapter` **Adapter**: Make an incompatible interface fit: object and class adapters.
8. `dp-bridge` **Bridge**: Split abstraction from implementation so both vary independently.
9. `dp-composite` **Composite**: Treat single objects and trees of objects uniformly.
10. `dp-decorator` **Decorator**: Add responsibilities by wrapping, without subclass explosion.
11. `dp-facade` **Facade**: One simple front door to a complex subsystem.
12. `dp-flyweight` **Flyweight**: Share intrinsic state across huge numbers of objects.
13. `dp-proxy` **Proxy**: A stand-in that controls access: virtual, protection, caching, remote.
14. `dp-chain-of-responsibility` **Chain of Responsibility**: Pass a request along handlers until one deals with it.
15. `dp-command` **Command**: Turn a request into an object: queue it, log it, undo it.
16. `dp-interpreter` **Interpreter**: Represent a small language as a grammar of classes and evaluate it.
17. `dp-iterator` **Iterator**: Traverse a collection without exposing its internals.
18. `dp-mediator` **Mediator**: Centralise how many objects talk to each other.
19. `dp-memento` **Memento**: Capture and restore state without breaking encapsulation.
20. `dp-observer` **Observer**: Notify many dependents when one object changes.
21. `dp-state` **State**: Change behaviour when internal state changes, without if-soup.
22. `dp-strategy` **Strategy**: Swap interchangeable algorithms behind one interface.
23. `dp-template-method` **Template Method**: Fix an algorithm’s skeleton and let subclasses fill in steps.
24. `dp-visitor` **Visitor**: Add operations to a class hierarchy without changing it.

### m21 Clean Code & Refactoring | Practice | Code that colleagues understand: naming, structure, smells and safe changes.
1. `pythonic-code` **What “Pythonic” Means**: Idioms with reasons, EAFP and LBYL, one obvious way, over-clever code
2. `function-design` **Designing Functions & Modules**: Size, parameters, pure core and side effects at the edge, module boundaries
3. `code-smells` **Code Smells in Python**: Mutable globals, boolean flags, god classes, deep nesting, stringly typed code
4. `refactoring-legacy` **Refactoring Legacy Code**: Characterisation tests, seams, small steps, strangler
5. `error-design` **Designing for Errors**: Exceptions or results, error hierarchies of a library, fail fast, messages that help
6. `documentation` **Docstrings, Docs & ADRs**: Docstring styles, doctest, Sphinx and MkDocs, README, decision records
7. `code-review` **Code Review**: What to look for, order of importance, tone, checklists for Python

## PART D · Modern Python

### m22 Python Version by Version | Core | Every release from 3.8 to 3.15: what came, what went, and what is worth using.
1. `python-38-39` **Python 3.8 & 3.9**: Walrus, positional-only, dict union, builtin generics, removeprefix
2. `python-310` **Python 3.10**: match, X | Y, parenthesised with, better errors, zip strict
3. `python-311` **Python 3.11**: The faster interpreter, exception groups, TaskGroup, tomllib, Self
4. `python-312` **Python 3.12**: Type parameter syntax, free f-strings, per-interpreter GIL, override, sys.monitoring
5. `python-313` **Python 3.13**: New REPL, free-threaded build, experimental JIT, removed modules, ReadOnly
6. `python-314` **Python 3.14**: Deferred annotations, t-strings, free threading supported, concurrent.interpreters, zstd
7. `python-315` **Python 3.15**: Lazy imports, frozendict, sentinel, UTF-8 by default, unpacking in comprehensions, sampling profiler
8. `upgrading-python` **Upgrading a Code Base**: Deprecation warnings, pyupgrade and Ruff, dependency check, rolling out, reading Python 2

## PART E · Files, Formats & Networking

### m23 Files, Processes & the Operating System | Core | Reading and writing without losing data, and working with other programs.
1. `files-text-binary` **Files: Text, Binary & Buffering**: Layers of io, newline, encoding, flush and fsync, reading large files
2. `pathlib-shutil` **pathlib & shutil**: Paths as objects, glob, walk, copy and move, Windows and Linux
3. `atomic-temp-files` **Temporary Files & Atomic Writes**: tempfile, write and replace, locks between processes
4. `subprocess-deep` **Running Other Programs**: run, pipes, deadlock with full pipes, timeouts, shell injection
5. `signals-exit` **Environment, Signals & Exit**: os.environ, SIGTERM, atexit, clean shutdown → docker:processes
6. `mmap-compression` **mmap, Compression & Archives**: mmap, gzip, zstd (3.14), zip and tar, path traversal in archives

### m24 Serialization & Data Formats | Core | Moving objects out of the process and back, safely.
1. `json-deep` **JSON in Depth**: Types that get lost, default and object_hook, Decimal, NaN, streaming, orjson
2. `csv-excel` **CSV & Excel Files**: Dialects, quoting, DictReader, encodings, openpyxl, formula injection
3. `pickle-copyreg` **pickle & Why It Is Dangerous**: Protocols, __reduce__, __getstate__, remote code execution, alternatives
4. `toml-yaml-ini` **TOML, YAML & INI**: tomllib, safe_load, the Norway problem, choosing a config format
5. `xml-python` **XML**: ElementTree, iterparse, namespaces, XXE and billion laughs
6. `binary-formats` **Protobuf, MessagePack & msgspec**: Schemas, evolution, size and speed compared → sys:schema-evolution

### m25 Networking & HTTP Clients | Advanced | From a raw socket to a robust HTTP client and a polite scraper.
1. `sockets-python` **Sockets**: TCP client and server, partial reads, framing, timeouts → java:networking-basics
2. `selectors-nonblocking` **Non-blocking I/O & selectors**: How one thread serves many, and what the event loop builds on
3. `http-from-scratch` **HTTP by Hand**: Request and response bytes, chunked, keep-alive → rest:http-anatomy
4. `requests-httpx` **requests & httpx**: Sessions, pools, timeouts, retries, streaming, hooks → rest:timeouts-retries
5. `aiohttp-clients` **Asynchronous HTTP Clients**: httpx and aiohttp, limits, many requests politely
6. `tls-certificates` **TLS in Python**: ssl contexts, verify, private CAs, mutual TLS → rest:dns-tcp-tls
7. `web-scraping` **Web Scraping**: BeautifulSoup, selectors, Playwright, robots.txt, rate limits, law and fairness

## PART F · Concurrency

### m10 Concurrency & asyncio ✔ existing | Expert | The GIL, threads, processes and asyncio, in depth.
1. `gil-deep` **The GIL in Depth**: Why it exists, what it protects, 3.12 per-interpreter GIL and 3.13 free-threading.
2. `threads-processes` **Threads, Processes & concurrent.futures**: Locks, queues, races, pools and choosing the right model.
3. `asyncio-internals` **asyncio Internals**: Event loop, coroutines, tasks, futures, await, cancellation and TaskGroup.
4. `async-patterns` **Async Patterns & Pitfalls**: Semaphores, timeouts, async generators, blocking calls and sync/async bridges.

### m26 Threads in Depth | Expert | Shared state, locks and what changes without the GIL.
1. `race-conditions` **Races & Atomicity**: Which operations are atomic, check-then-act, += under threads, switch interval
2. `locks-conditions` **Lock, RLock, Condition, Semaphore, Event**: Each primitive with its use, and a bounded buffer by hand
3. `queues-workers` **Queues & Worker Pools**: Producer and consumer, shutdown, back pressure, errors in workers
4. `deadlocks` **Deadlocks & Other Hangs**: Lock order, timeouts, finding the hang with faulthandler and py-spy
5. `contextvars-locals` **Thread Locals & contextvars**: Request context in threads and tasks, inheritance into threads (3.14)
6. `free-threading` **Python without the GIL**: The free-threaded build in practice: cost, thread safety, extensions, measuring

### m27 Processes & Parallelism | Expert | Using all cores: processes, shared memory and subinterpreters.
1. `multiprocessing-deep` **multiprocessing**: spawn, forkserver (default since 3.14) and fork, pickling, the __main__ guard
2. `process-pools` **Process Pools & Futures**: Chunksize, initializer, cancelled work, crashes, map and as_completed
3. `shared-memory` **Shared Memory & Managers**: SharedMemory, arrays without copying, who frees it
4. `subinterpreters` **Subinterpreters**: concurrent.interpreters (3.14), InterpreterPoolExecutor, what may be shared
5. `parallel-frameworks` **joblib, Dask & Ray**: When one machine is enough and what a cluster costs

### m28 Professional asyncio | Expert | asyncio in services: structured, cancellable, testable.
1. `structured-concurrency` **Structured Concurrency**: TaskGroup, scopes, error propagation, no lost tasks → java:structured-concurrency
2. `cancellation-timeouts` **Cancellation & Timeouts**: CancelledError, shield, uncancel, cleanup, timeout scopes
3. `async-sync-primitives` **Async Locks, Queues & Semaphores**: Races without threads, bounded queues, queue shutdown (3.13)
4. `streams-protocols` **Streams, Transports & Protocols**: A TCP server, back pressure with drain, subprocesses
5. `async-iterators-context` **Async Generators & Context Managers**: aclosing, cleanup, async pipelines
6. `asyncio-debugging` **Debugging & Testing asyncio**: Debug mode, slow callbacks, asyncio ps and pstree (3.14), pytest-asyncio
7. `anyio-trio-uvloop` **AnyIO, Trio & uvloop**: Another model, one API for both, a faster loop

## PART G · Internals & Performance

### m09 Metaprogramming ✔ existing | Expert | Code that writes and inspects code.
1. `metaclasses` **Metaclasses**: type, class creation step by step, and when a metaclass is justified.
2. `init-subclass` **__init_subclass__ & Class Hooks**: Registries and validation without metaclasses; __set_name__ and __class_getitem__.
3. `introspection` **Introspection & Dynamic Code**: inspect, getattr/setattr, dynamic classes, and safe use of eval/exec.

### m11 CPython Internals & Performance ✔ existing | Expert | What the interpreter actually does, and how to make code fast.
1. `bytecode` **Bytecode & the Interpreter**: Compilation, dis, frames, the specialising interpreter (3.11+).
2. `memory-gc` **Memory: Refcounts, GC & Interning**: Reference counting, the cycle collector, small-int and string interning, weakref.
3. `performance` **Profiling & Performance**: timeit, cProfile, py-spy, data-structure choice, and when to drop to C/NumPy.

### m29 CPython from the Inside | Expert | What a Python object is in C, and how the interpreter executes, optimises and cleans up.
1. `pyobject-layout` **Objects in C**: PyObject, type slots, reference counts, immortal objects (3.12)
2. `eval-loop-frames` **Frames & the Evaluation Loop**: Stack machine, code objects, frames, calls without C recursion
3. `adaptive-interpreter-jit` **Specialisation & the JIT**: Inline caches, adaptive instructions, copy-and-patch JIT, when it helps → java:jit-tiered
4. `memory-allocator` **pymalloc & mimalloc**: Arenas, pools, blocks, why memory is not returned
5. `gc-internals` **The Garbage Collector Inside**: Generations, tracking, gc.freeze, weakref callbacks, finalisers
6. `ast-tools` **Working with the AST**: ast, NodeVisitor, NodeTransformer, writing a lint rule and a codemod
7. `import-hooks` **Import Hooks & Lazy Imports**: Finders and loaders, a custom importer, lazy import inside (3.15)

### m30 Native Extensions | Expert | Leaving Python where it counts: C, Cython, Rust and Numba.
1. `ctypes-cffi` **ctypes & cffi**: Calling a C library, types, memory ownership, crashes
2. `c-extension` **A C Extension by Hand**: Module definition, reference counting rules, releasing the GIL, stable ABI
3. `cython` **Cython**: Typed loops, memoryviews, annotated output, building
4. `rust-pyo3` **Rust with PyO3 & maturin**: Functions, classes, errors, releasing the GIL, why many tools choose Rust
5. `numba-mypyc` **Numba & mypyc**: Compiling at run time and ahead of time, limits, comparison of all ways

### m31 Profiling & Troubleshooting | Expert | Finding out why it is slow, large or stuck, with the right instrument.
1. `benchmarking` **Benchmarking Honestly**: timeit, pyperf, noise, warm-up, comparing two versions
2. `cpu-profiling` **CPU Profiling**: cProfile, sampling with py-spy and profiling.sampling (3.15), flame graphs → java:jfr-jmc-profiling
3. `memory-profiling` **Memory Profiling & Leaks**: tracemalloc, memray, objgraph, typical leaks, cycles
4. `optimising-python` **Making Python Faster**: Algorithm first, data structures, local variables, caching, vectorising
5. `production-debugging` **Debugging in Production**: faulthandler, py-spy dump, remote pdb (3.14), core dumps, hung workers
6. `startup-time` **Start Time & Import Cost**: -X importtime, lazy imports, serverless cold starts, CLIs

## PART H · Engineering Practice

### m12 Typing ✔ existing | Advanced | Static types that help: generics, protocols and precise signatures.
1. `typing-basics` **Type Hints that Matter**: Annotations, Optional, unions, TypedDict, Literal and mypy/pyright.
2. `generics` **Generics, TypeVar & ParamSpec**: Generic classes and functions, variance, and typing decorators correctly.
3. `runtime-validation` **Runtime Validation: dataclasses vs Pydantic**: Where static typing stops and validation starts.

### m32 Advanced Typing | Advanced | A type system used seriously: narrowing, variance, overloads and strict mode.
1. `modern-type-syntax` **Type Parameter Syntax**: def f[T], type aliases, defaults (3.13), migrating from TypeVar
2. `narrowing` **Narrowing, TypeGuard & TypeIs**: isinstance, Literal, discriminated unions, assert_never
3. `variance-deep` **Variance in Depth**: Why list[Dog] is not list[Animal], Sequence, Callable, inferred variance
4. `overload-paramspec` **overload, ParamSpec & Concatenate**: Precise signatures for decorators and factories
5. `typeddict-advanced` **TypedDict, Unpack & ReadOnly**: Required, NotRequired, **kwargs typing, closed dicts
6. `annotations-runtime` **Annotations at Run Time**: Deferred evaluation (3.14), annotationlib, Annotated, how Pydantic uses it
7. `type-checkers` **mypy, Pyright & the Fast Ones**: Strict options, stubs, Any leaks, adopting types in an old project

### m13 Modules, Packaging & Testing ✔ existing | Core | How imports work, how projects are built, and how they are tested.
1. `import-system` **The Import System**: sys.path, packages, __init__, relative imports, circular imports and importlib.
2. `packaging` **Packaging & Environments**: pyproject.toml, venv, uv/Poetry, entry points and publishing.
3. `testing-deep` **Testing with pytest**: Fixtures, parametrize, mocking where things are looked up, and logging.

### m33 Testing in Depth | Practice | Tests that find errors, run fast and survive a refactoring.
1. `pytest-fixtures` **Fixtures in Depth**: Scopes, yield, factories, autouse, conftest, overriding
2. `parametrize-marks` **Parametrize, Marks & Plugins**: Ids, indirect, markers, xfail, writing a plugin
3. `mocking-deep` **Mocks & Other Doubles**: Where to patch, autospec, fakes against mocks, time and randomness
4. `property-based-testing` **Property-based Testing**: Hypothesis, strategies, shrinking, stateful tests
5. `integration-testing` **Integration Tests**: Testcontainers, databases, transactions, HTTP with respx, contract tests → rest:contract-testing
6. `coverage-mutation` **Coverage & Mutation Testing**: Branch coverage, what it does not show, mutmut
7. `tdd-test-design` **TDD & Test Design**: Red, green, refactor; boundaries; test names; flaky tests
8. `test-speed-ci` **Fast Test Suites**: xdist, selection, isolation, nox and tox, tests in CI

### m34 Packaging, Dependencies & Release | Practice | From a folder of scripts to a package others can trust.
1. `uv-workflow` **uv in Daily Use**: Projects, lock, sync, run, tools, Python versions, compared with pip and Poetry
2. `pyproject-deep` **pyproject.toml in Full**: Metadata, extras, dependency groups, src layout, tool tables
3. `dependency-resolution` **Resolving & Locking**: Version specifiers, resolver conflicts, pylock.toml, upper bounds
4. `wheels-build-backends` **Wheels, sdists & Build Backends**: Wheel tags, hatchling, setuptools, platform wheels, cibuildwheel
5. `publishing-versioning` **Versioning & Publishing**: SemVer and CalVer, changelog, trusted publishing, private indexes
6. `monorepo-workspaces` **Workspaces & Monorepos**: Shared libraries, uv workspaces, boundaries with import-linter
7. `supply-chain-python` **Supply Chain Security**: Typosquatting, hashes, pip-audit, attestations, SBOM → java:supply-chain

### m35 Data Structures & Algorithms: Foundations | Practice | The structures and techniques behind most coding rounds, in idiomatic Python.
1. `complexity-python` **Complexity in Python**: Big O, amortised cost, the hidden cost of in, + and slices
2. `arrays-two-pointers` **Arrays & Two Pointers**: Pairs, partitioning, fast and slow pointers
3. `sliding-window` **Sliding Window & Prefix Sums**: Fixed and variable windows, difference arrays
4. `hashing-problems` **Hashing Problems**: Counting, grouping, subarray sums, custom keys
5. `linked-lists` **Linked Lists**: Reversing, cycles, merging, dummy nodes
6. `stacks-queues` **Stacks, Queues & Monotonic Stacks**: Brackets, next greater element, window maximum
7. `recursion-backtracking` **Recursion & Backtracking**: Subsets, permutations, N queens, recursion limit
8. `binary-search-patterns` **Binary Search**: Boundaries, rotated arrays, searching the answer
9. `sorting-algorithms` **Sorting Algorithms**: Merge, quick, heap, counting: written and compared

### m36 Data Structures & Algorithms: Advanced | Practice | Trees, graphs, dynamic programming and the structures for special cases.
1. `trees-traversals` **Trees & Traversals**: Recursive, iterative, level order, depth, lowest common ancestor
2. `bst-balanced` **Binary Search Trees**: Insert, delete, validate, balancing idea, sortedcontainers
3. `heaps-topk` **Heaps & Top K**: k largest, merging streams, running median
4. `graphs-bfs-dfs` **Graphs: BFS & DFS**: Representations, components, cycles, grids
5. `shortest-paths` **Shortest Paths**: Dijkstra, Bellman-Ford, A*, 0-1 BFS
6. `topological-union-find` **Topological Sort, Union-Find & MST**: graphlib, course schedules, Kruskal
7. `dp-foundations` **Dynamic Programming I**: Memo and table, coins, climbing, house robber
8. `dp-advanced` **Dynamic Programming II**: Knapsack, LCS, edit distance, intervals
9. `tries-strings` **Tries & String Algorithms**: Prefix trees, KMP, rolling hash, palindromes
10. `greedy-intervals` **Greedy & Intervals**: Merging, scheduling, proof by exchange

### m37 Classic Python Coding Questions | Practice | The tasks interviewers give Python developers, solved several ways.
1. `coding-strings` **String Questions**: Anagrams, first unique, compression, palindromes
2. `coding-numbers` **Number Questions**: Primes, digits, Armstrong, roman numerals, FizzBuzz without if
3. `coding-collections` **List & dict Questions**: Flatten, group, invert, second largest, rotate, merge
4. `coding-functional` **One-liners & Itertools**: comprehension puzzles, groupby, sliding pairs, transposing
5. `coding-oop` **Class Design Questions**: Bank account, stack with minimum, iterator, custom list
6. `coding-decorators-generators` **Decorators & Generators on Demand**: Retry, memoize, chunked, infinite sequences
7. `coding-concurrency` **Concurrency Questions**: Print in order, odd and even threads, rate-limited crawler
8. `coding-files-data` **File & Data Questions**: Log analysis, top words, large file, CSV report

## PART I · Data Access

### m38 Databases from Python | Backend | The layer under every ORM: drivers, connections, transactions.
1. `db-api` **The DB-API**: Connections, cursors, parameters, fetch strategies → sql:python-drivers
2. `sqlite-python` **SQLite in Python**: In-process database, WAL, types, tests, limits
3. `postgres-psycopg` **PostgreSQL with psycopg 3**: Binding, COPY, server-side cursors, row factories, pipeline mode
4. `mysql-python` **MySQL from Python**: Drivers, charset, buffered cursors, reconnecting
5. `connection-pools` **Connection Pools**: Size, timeouts, stale connections, pools and processes, PgBouncer
6. `transactions-python` **Transactions & Locks**: Autocommit, savepoints, retries on serialisation errors → sql:isolation-levels
7. `sql-injection-python` **SQL Injection**: How it works, identifiers, LIKE, t-strings for SQL → sql:capstone-sql-injection

### m39 SQLAlchemy 2 & Alembic | Backend | Core, ORM and Session, so that you know which SQL runs and when.
1. `sqlalchemy-core` **Engine & Core**: Engine, connection, metadata, select, expressions → sql:sqlalchemy-core-orm
2. `orm-mapping` **Mapping Classes**: Mapped, mapped_column, types, dataclass mapping, naming constraints
3. `session-unit-of-work` **Session & Unit of Work**: Identity map, states, flush and commit, expire_on_commit
4. `orm-relationships` **Relationships & Cascades**: One to many, many to many, association object, cascades → fast:relationships
5. `loading-strategies` **Loading & the N+1 Problem**: lazy, selectin, joined, raiseload → rest:n-plus-one
6. `orm-queries` **Queries in Depth**: Joins, aggregates, subqueries, CTEs, window functions, hybrid properties
7. `sqlalchemy-async` **Async SQLAlchemy**: AsyncSession, MissingGreenlet, pools, streaming → fast:async-db
8. `bulk-performance` **Bulk Operations & Tuning**: insertmanyvalues, upsert, RETURNING, echo, compiled cache
9. `alembic-deep` **Alembic in Depth**: Autogenerate and its limits, branches, data migrations, zero downtime → sql:alembic-migrations
10. `repository-unit-of-work` **Repositories & Testing**: Where the session belongs, rollback per test, factories

### m40 NoSQL, Cache & Search from Python | Backend | Redis, MongoDB, search and the embedded analytics database.
1. `redis-python` **Redis**: Types, pipelines, transactions, Lua, async client
2. `caching-patterns-python` **Caching Patterns**: Cache-aside, stampede, keys, invalidation, layers → sys:cache-patterns
3. `redis-locks-limits` **Locks, Rate Limits & Streams with Redis**: Correct locks, sliding window, consumer groups
4. `mongodb-python` **MongoDB**: PyMongo sync and async, documents, indexes, aggregation, Beanie
5. `elasticsearch-python` **Search from Python**: Mapping, queries, bulk, relevance → java:elasticsearch-java
6. `duckdb-embedded` **DuckDB**: SQL on Parquet, CSV and DataFrames in the process

## PART J · Web Development

### m41 WSGI, ASGI & Servers | Backend | What happens between the socket and your view function.
1. `wsgi-deep` **WSGI**: The callable, environ, start_response, a framework in 60 lines
2. `asgi-deep` **ASGI**: Scope, receive, send, lifespan, websockets, by hand
3. `middleware-design` **Middleware**: Onion model, order, request id, streaming traps → fast:middleware
4. `gunicorn-uvicorn-granian` **Gunicorn, Uvicorn & Granian**: Worker models, count, timeouts, graceful restart → fast:uvicorn-workers
5. `starlette-internals` **Starlette & Werkzeug Inside**: Routing, request objects, context, thread pool for sync code
6. `reverse-proxy-python` **Behind a Proxy**: nginx, forwarded headers, static files, buffering, body limits

### m42 Flask | Backend | The small framework, used in a professional way.
1. `flask-app-context` **Application & Request Context**: How request can be global, g, current_app, factories
2. `flask-routing-blueprints` **Routing & Blueprints**: Converters, blueprints, structure of a larger project
3. `flask-templates-forms` **Jinja, Forms & CSRF**: Autoescape, inheritance, WTForms
4. `flask-rest-apis` **REST APIs with Flask**: Validation, error handlers, OpenAPI, versioning → rest:error-format
5. `flask-sqlalchemy` **Flask & the Database**: Session per request, migrations, pagination
6. `flask-auth` **Sessions, Login & JWT**: Signed cookies, Flask-Login, tokens → rest:sessions-tokens
7. `flask-testing-deploy` **Testing & Operating Flask**: Test client, config, Celery, async views, Quart

### m43a Django: Core | Backend | The complete framework, first half: models, queries, views, admin.
1. `django-architecture` **How Django Works**: Request path, settings, apps, MTV, start-up
2. `django-models` **Models & Fields**: Fields, constraints, Meta, managers, inheritance, database defaults
3. `django-migrations` **Migrations**: State and database, squashing, data migrations, large tables
4. `django-orm-queries` **QuerySets**: Laziness, caching, F and Q, annotate, aggregate, subqueries
5. `django-orm-performance` **ORM Performance**: select_related, prefetch_related, fetch modes (6.1), only, iterator
6. `django-transactions` **Transactions & Signals**: atomic, on_commit, select_for_update, why signals surprise
7. `django-views-urls` **URLs & Views**: Function and class-based views, mixins, async views
8. `django-forms-templates` **Forms & Templates**: ModelForm, validation, template language, partials
9. `django-admin` **The Admin**: ModelAdmin, inlines, actions, permissions, limits

### m43b Django: APIs, Security & Operation | Backend | Second half: users, REST, background tasks, tests and production.
1. `django-auth` **Users, Permissions & Sessions**: Custom user, groups, backends, password hashing
2. `django-middleware-security` **Middleware & Security**: CSRF, CSP, clickjacking, hosts, deployment checklist
3. `drf-serializers` **DRF: Serializers**: Validation, nested writing, performance
4. `drf-views-routers` **DRF: ViewSets & Routers**: Generic views, filters, pagination, throttling
5. `drf-auth-permissions` **DRF: Authentication & Permissions**: Tokens, JWT, object permissions
6. `django-caching` **Caching in Django**: Per view, fragments, keys, invalidation
7. `django-tasks-channels` **Background Tasks & Channels**: The tasks framework (6.0), Celery, websockets
8. `django-testing` **Testing Django**: TestCase and transactions, factories, query counts, pytest-django
9. `django-deployment` **Django in Production**: Settings, static files, health, multi-tenant, zero-downtime migrations

### m44 FastAPI from the Inside | Backend | The FastAPI course teaches its use; here is how it works and where it breaks.
1. `fastapi-internals` **How FastAPI Works**: From signature to schema, Annotated, Starlette and Pydantic → fast:first-app
2. `dependency-injection-deep` **Dependency Injection Inside**: Resolution, cache, yield and exceptions, own container → fast:depends-basics
3. `pydantic-core-deep` **Pydantic 2 in Depth**: Core schemas, validators, serialisers, strict mode, speed → fast:pydantic-advanced
4. `sync-async-threadpool` **def or async def**: Thread pool, blocked loop, limits, measuring → fast:async-pitfalls
5. `fastapi-large-apps` **Large FastAPI Applications**: Packages, layers, settings, events, versioning → fast:versioning-docs
6. `litestar-robyn-others` **Litestar & the Alternatives**: Framework comparison with criteria

### m45 Authentication & Web Security in Python | Backend | Identity and attacks, with the Python libraries that handle them.
1. `password-storage` **Storing Passwords**: Argon2, parameters, rehashing, timing → fast:password-hashing
2. `sessions-cookies-python` **Sessions & Cookies**: Signing, attributes, fixation, server-side sessions
3. `jwt-python` **JWT Done Right**: PyJWT, algorithms, audience, key rotation, revocation → rest:jwt
4. `oauth-oidc-python` **OAuth 2 & OpenID Connect**: Authlib, PKCE, login with Google, resource server → rest:oauth2
5. `owasp-python` **OWASP Top 10 in Python**: SSRF, injection, deserialisation, template injection, path traversal → rest:owasp-api
6. `authorization-python` **Authorisation**: RBAC, ABAC, row-level, policy engines → rest:authorization

## PART K · Distributed Systems & Integration

### m46 Architecture & Microservices in Python | Distributed | Structure for large code: domain, layers, services and failure.
1. `layered-hexagonal` **Layers & Hexagonal Architecture**: Ports and adapters with Protocol, dependency direction
2. `ddd-python` **Domain-driven Design**: Entities, value objects, aggregates, domain events → java:ddd-tactical-java
3. `modular-monolith` **The Modular Monolith**: Boundaries, public interfaces, import rules, when to split
4. `resilience-python` **Resilience**: Tenacity, timeouts, circuit breakers, bulkheads, fallbacks → sys:circuit-breakers
5. `sagas-outbox-python` **Outbox, Sagas & Idempotency**: Database and message together → sys:sagas-outbox
6. `cqrs-event-sourcing` **CQRS & Event Sourcing**: Read models, event store, versions → kafka:event-sourcing-cqrs

### m47 Background Jobs & Messaging | Distributed | Work outside the request: Celery, brokers and workflows.
1. `celery-basics` **Celery: Tasks & Workers**: Broker, backend, routing, serialisation, prefork
2. `celery-reliability` **Celery: Reliability**: acks_late, visibility timeout, retries, idempotency, poison tasks
3. `celery-workflows` **Celery: Workflows & Beat**: Chains, groups, chords, schedules, monitoring
4. `rq-dramatiq-arq` **RQ, Dramatiq, ARQ & Taskiq**: Simpler and async queues compared
5. `rabbitmq-python` **RabbitMQ from Python**: Exchanges, confirms, prefetch, dead letters → java:rabbitmq-amqp
6. `kafka-python` **Kafka from Python**: confluent-kafka and aiokafka, offsets, rebalance, exactly once → kafka:consumer-groups
7. `temporal-workflows` **Durable Workflows**: Temporal: replay, determinism, activities

### m48 API Styles beyond REST | Distributed | gRPC, GraphQL, websockets, webhooks: the Python side.
1. `grpc-python` **gRPC**: Proto, stubs, streaming, deadlines, interceptors → rest:grpc
2. `graphql-python` **GraphQL with Strawberry**: Schema, resolvers, DataLoader, limits → rest:graphql
3. `websockets-python` **WebSockets & SSE**: Connections, broadcast, scaling with Redis → fast:websockets
4. `webhooks-python` **Webhooks**: Signatures, retries, replay protection → rest:webhooks
5. `building-sdks` **Building an API Client Library**: Sync and async, pagination, errors, typing, retries

## PART L · Production, Cloud & Security

### m49 Observability | Production | Seeing what a Python service does.
1. `structured-logging` **Structured Logging**: JSON logs, structlog, correlation ids, secrets
2. `metrics-python` **Metrics**: Prometheus client, histograms, multiprocess mode, cardinality
3. `opentelemetry-python` **Tracing with OpenTelemetry**: Automatic and manual spans, propagation, sampling
4. `error-tracking` **Error Tracking & Alerts**: Sentry, grouping, noise, SLO alerts → rest:slos-monitoring

### m50 Containers & Kubernetes for Python | Production | Small, safe images and pods that stop properly.
1. `python-docker-images` **Python Images**: slim, distroless, uv in Docker, layers, multi-stage → docker:multi-stage
2. `python-in-containers` **Python in a Container**: PID 1, signals, CPU count (3.13), memory limits, unbuffered output
3. `kubernetes-python` **Kubernetes for Python Services**: Probes, resources, workers per pod, autoscaling → java:kubernetes-core
4. `kubernetes-jobs-workers` **Jobs, Workers & Operators**: Celery on Kubernetes, CronJobs, the Python client

### m51 CI/CD & Release Engineering | Production | From commit to production without fear.
1. `github-actions-python` **GitHub Actions for Python**: Matrix, uv cache, services, artefacts
2. `quality-gates-python` **Quality Gates**: Ruff, types, tests, security, pre-commit
3. `release-strategies-python` **Release Strategies**: Rolling, canary, feature flags, migrations → java:deployment-strategies
4. `iac-pulumi` **Infrastructure as Code**: Pulumi and CDK in Python, Terraform compared

### m52 AWS for Python Developers | Production | boto3 and the services a Python backend meets.
1. `boto3-deep` **boto3 in Depth**: Sessions, credentials, clients, paginators, waiters, retries → java:aws-foundations
2. `lambda-python` **Lambda in Python**: Handler, layers, cold start, SnapStart, Powertools → java:aws-compute
3. `s3-dynamodb-python` **S3 & DynamoDB**: Presigned URLs, multipart, conditions, single-table → java:aws-data
4. `sqs-eventbridge-python` **SQS, SNS & EventBridge**: Batches, partial failures, idempotency → java:aws-messaging
5. `aws-testing-python` **Testing AWS Code**: moto, LocalStack, SAM, IAM least privilege

### m53 Performance & Reliability Engineering | Production | Services that hold the load, with numbers to prove it.
1. `load-testing-python` **Load Testing with Locust**: Scenarios, open and closed model, reading results → java:perf-method
2. `capacity-workers` **Workers, Pools & Capacity**: Little’s law, sizing processes, threads, connections
3. `gc-memory-services` **Memory of Long-running Services**: Growth, max-requests, gc tuning, copy-on-write
4. `incident-python` **Incidents with Python Services**: Blocked loop, exhausted pool, leak: diagnosis and postmortem

### m54 Security Engineering in Python | Production | Cryptography, secrets and safe handling of foreign input.
1. `cryptography-python` **Cryptography**: AEAD, Fernet, signatures, key derivation, post-quantum outlook
2. `secrets-python` **Secrets Management**: Environment, files, Vault, rotation, leaks in logs
3. `safe-input` **Handling Foreign Input**: eval, archives, uploads, SSRF, resource limits
4. `sandboxing` **Running Foreign Code**: Why exec cannot be made safe, processes, containers, WebAssembly
5. `security-scanning-python` **Security Scanning**: Bandit, Semgrep, pip-audit, threat modelling

## PART M · Data & Machine Learning

### m55 NumPy | Data | The array under the whole scientific stack.
1. `ndarray-internals` **ndarray Inside**: dtype, shape, strides, views and copies
2. `numpy-indexing` **Indexing & Masks**: Basic, boolean, fancy, assignment traps
3. `broadcasting` **Broadcasting**: The rules, typical shapes, memory traps
4. `vectorisation` **Vectorising**: ufuncs, axis, where, einsum, when a loop wins
5. `numpy-random-linalg` **Random Numbers & Linear Algebra**: Generator, matmul, solve, numerical stability

### m56 pandas | Data | Tables in memory: clean, join, group, and know what is copied.
1. `pandas-foundations` **Series, DataFrame & Index**: Alignment, dtypes, Arrow strings, reading data
2. `pandas-selection` **Selecting & Assigning**: loc, iloc, query, Copy-on-Write
3. `pandas-cleaning` **Cleaning Data**: Missing values, types, duplicates, text, validation
4. `pandas-groupby` **groupby**: agg, transform, filter, several keys, speed
5. `pandas-merge-reshape` **Merge, Pivot & Reshape**: Join traps, validate, melt, pivot_table → sql:join-fanout
6. `pandas-time-series` **Time Series**: Resample, rolling, time zones, gaps
7. `pandas-performance` **Speed & Memory**: Categories, chunks, vectorised against apply, when to leave

### m57 Polars, Arrow & Visualisation | Data | The faster generation, and charts that tell the truth.
1. `polars-lazy` **Polars**: Expressions, lazy plans, streaming, compared with pandas
2. `arrow-parquet` **Arrow & Parquet**: Columnar layout, predicate pushdown, zero copy
3. `matplotlib-seaborn` **Matplotlib & Seaborn**: Figure and axes, choice of chart, honest axes
4. `interactive-dashboards` **Plotly, Streamlit & Dash**: Interactive reports, state, limits

### m58 Data Engineering | Data | Pipelines that run every night and can be repeated.
1. `pipeline-design` **Designing Pipelines**: Idempotent loads, incremental, backfill, late data → sys:batch-mapreduce
2. `airflow` **Airflow**: DAGs, scheduling interval, sensors, XCom, typical errors
3. `dagster-prefect` **Dagster, Prefect & dbt**: Assets, flows, transformations in SQL
4. `pyspark-basics` **PySpark**: DataFrame, lazy plans, partitions, shuffles
5. `pyspark-tuning` **PySpark in Practice**: Skew, joins, UDF cost, Arrow, reading the UI
6. `data-quality-lakehouse` **Data Quality & Lakehouse**: Pandera, contracts, Iceberg and Delta

### m59 Machine Learning for Backend Developers | Data | Enough ML to train, judge and operate a model.
1. `ml-workflow` **The ML Workflow**: Problem, split, leakage, baseline, metric
2. `sklearn-pipelines` **scikit-learn Pipelines**: Transformers, ColumnTransformer, own estimator
3. `model-evaluation` **Evaluating Models**: Precision, recall, ROC, calibration, cross-validation
4. `trees-boosting` **Trees & Boosting**: Forests, gradient boosting, tuning, explaining
5. `pytorch-basics` **PyTorch Basics**: Tensors, autograd, training loop, saving
6. `model-serving` **Serving Models**: ONNX, batching, versions, drift, registry → sys:design-feature-store

## PART N · AI Engineering in Python

### m60 LLM Applications in Python | AI | The ai course teaches the concepts; here is solid Python around them.
1. `llm-sdk-python` **LLM SDKs in Python**: Sync, async, streaming, retries, cost, provider abstraction → ai:llm-apis
2. `structured-output-python` **Structured Output**: Pydantic schemas, validation loops, partial results → ai:structured-output
3. `tool-calling-python` **Tools from Functions**: Schemas from signatures, dispatch, safety, parallel calls → ai:tool-calling
4. `rag-python` **A RAG Service**: Ingestion, embeddings in batches, pgvector, citations → ai:rag-pipeline
5. `mcp-python` **MCP Servers in Python**: Tools, resources, transports, authorisation, tests → ai:mcp
6. `agents-python` **Agents without & with Frameworks**: The loop by hand, state, limits, LangGraph, Pydantic AI → ai:agent-loop
7. `llm-testing-evals` **Testing LLM Code**: Fakes, recordings, evals in CI, tracing → ai:why-evals

## PART O · Design & Architecture

### m61 Low-Level Design in Python: Foundations | Design | From requirement to classes, the Python way.
1. `lld-method-python` **A Method for LLD Rounds**: Clarify, entities, interfaces, code, extend → sys:lld-interview-framework
2. `uml-modelling-python` **Modelling with UML & Types**: Class and sequence diagrams, dataclasses, Protocols → sys:uml-modelling
3. `solid-lld` **SOLID in Design Rounds**: Where each principle earns its place and where it is too much
4. `thread-safe-design` **Thread-safe Design**: Locks per aggregate, immutability, async variants
5. `api-of-a-library` **Designing a Library API**: Naming, defaults, compatibility, extension points

### m62 LLD Case Studies in Python | Design | Twelve complete designs with code, tests and extensions.
1. `py-lld-parking-lot` **Parking Lot**: Spots, tickets, pricing strategies, concurrency → sys:lld-parking-lot
2. `py-lld-elevator` **Elevator**: State, scheduling, several cars → sys:lld-elevator
3. `py-lld-splitwise` **Splitwise**: Shares, balances, simplifying debts → sys:lld-splitwise
4. `py-lld-movie-booking` **Movie Booking**: Seat holds, expiry, double booking → sys:lld-movie-booking
5. `py-lld-vending-machine` **Vending Machine**: State pattern, change, stock → sys:lld-vending-machine
6. `py-lld-rate-limiter` **Rate Limiter Library**: Four algorithms, decorator, async, Redis → sys:lld-rate-limiter
7. `py-lld-task-scheduler` **Task Scheduler**: Heap, cron, retries, worker pool
8. `py-lld-event-bus` **Event Bus**: Topics, handlers, errors, async → sys:lld-pubsub
9. `py-lld-chess` **Chess**: Pieces, moves, check, undo → sys:lld-chess
10. `py-lld-file-system` **In-memory File System**: Composite, paths, permissions → sys:lld-file-system
11. `py-lld-shopping-cart` **Shopping Cart & Discounts**: Rules, stacking, money → sys:lld-shopping-cart
12. `py-lld-mini-orm` **A Mini ORM**: Descriptors, metaclass hooks, query builder

### m63 High-Level Design for Python Engineers | Design | System design rounds with the Python consequences spelled out.
1. `hld-python-stack` **Choosing a Python Stack**: Framework, workers, queue, store: decisions with numbers → sys:interview-framework
2. `scaling-python-services` **Scaling Python Services**: Processes, pods, async, moving hot paths out → sys:stateless-tier
3. `hld-async-pipelines` **Design: an Asynchronous Processing Platform**: Uploads, queue, workers, status, retries
4. `hld-realtime-python` **Design: Realtime Updates**: Websocket tier, fan-out, presence → sys:realtime-push
5. `hld-data-platform` **Design: an Analytics Platform**: Events, lake, aggregation, API
6. `hld-ai-platform` **Design: an LLM Platform**: Gateway, RAG, limits, cost, evaluation → sys:design-llm-gateway

## PART P · Automation & Applications

### m64 Automation, CLIs & Desktop | Practice | The scripts that save hours, written so that others can use them.
1. `typer-rich` **Command-line Tools with Typer & Rich**: Commands, prompts, progress, shell completion, distribution
2. `automation-scripts` **Robust Automation Scripts**: Dry run, idempotence, locking, logging, inline metadata (PEP 723)
3. `excel-pdf-email` **Excel, PDF & Email**: openpyxl, reports, reading PDFs, sending mail
4. `scheduling-python` **Scheduling**: cron, systemd timers, APScheduler, missed runs → docker:scheduling
5. `ssh-fabric-ansible` **Remote Machines**: Paramiko, Fabric, Ansible from the Python side
6. `gui-textual` **Desktop & Terminal Interfaces**: tkinter, Qt, Textual, packaging as an executable

## PART Q · Interview Mastery

### m14 Interview Capstones ✔ existing | Expert | The questions and builds that come up in senior Python interviews.
1. `tricky-outputs` **Predict the Output**: Twenty classic trick questions, explained.
2. `build-lru-cache` **Build It: an LRU Cache & a Rate Limiter**: From scratch, with tests and complexity analysis.
3. `build-plugin-system` **Build It: an Event-driven Plugin System**: Patterns, decorators, protocols and typing together.

### m65 Python Interview Mastery | Mastery | Rapid-fire answers for every round, output puzzles and evidence for your CV.
1. `interview-core-python` **Core Python Interview**: 150 rapid-fire questions on the language
2. `interview-oop-patterns` **OOP & Patterns Interview**: Classes, MRO, descriptors, patterns
3. `interview-concurrency-internals` **Concurrency & Internals Interview**: GIL, asyncio, memory, performance
4. `interview-web-python` **Web & Data Interview**: Django, FastAPI, Flask, SQLAlchemy, Celery
5. `interview-python-output` **100 Tricky Outputs**: Predict-the-output puzzles in rising difficulty
6. `interview-python-vs-java` **Python for Java Developers & Back**: Memory, typing, concurrency, ecosystem compared
7. `interview-system-python` **System Design & Scenario Questions**: “The API is slow”, “the worker hangs”, trade-offs
8. `career-portfolio-python` **Portfolio & Open Source**: Projects, CV evidence, first contributions, staying current

## Guided projects (Projects tab, 40–60 steps each)
1. **P1 Expense tracker CLI**: Typer, SQLite, tests, packaging with uv
2. **P2 Task API**: FastAPI, SQLAlchemy async, Alembic, JWT, Docker
3. **P3 Django shop**: catalogue, cart, orders, admin, DRF, Celery mails
4. **P4 Crawler and job queue**: asyncio, back pressure, Redis, retries, metrics
5. **P5 Data pipeline and dashboard**: Polars, DuckDB, scheduled loads, data quality, Streamlit
6. **P6 RAG assistant**: ingestion, pgvector, tools, MCP server, evals
7. **P7 Capstone, multi-tenant platform**: modular monolith, events, realtime, AI feature, Kubernetes, observability

## Size
17 parts · 66 modules · 413 lessons (72 existing + 341 new) · about 18,600 questions · 7 guided projects.
