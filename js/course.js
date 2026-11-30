// Syllabus: Python in depth (four-years-of-experience level). Lesson content lives in js/lessons/<file>.js.
export const MODULES = [
  { g: 'The Language Core', id: 'm01', t: 'Objects & the Data Model', c: '#fbbf24', lv: 'Core', d: 'Names, objects, identity, mutability, and how Python looks things up.', ls: [
    ['names-objects', 'Names, Objects & References', 'Everything is an object; variables are names; identity, equality and mutability.'],
    ['copying-equality', 'Copying, Equality & Hashing', 'Shallow vs deep copy, __eq__ and __hash__ together, and why dict keys must be immutable.'],
    ['attribute-lookup', 'How Attribute Lookup Works', 'Instance dict, class dict, MRO, __getattr__ vs __getattribute__.'] ] },
  { g: 'The Language Core', id: 'm02', t: 'Functions & Closures', c: '#2dd4bf', lv: 'Core', d: 'Every parameter kind, scopes, closures and the functools toolbox.', ls: [
    ['parameters', 'Parameters in Full', 'Positional-only /, keyword-only *, *args, **kwargs, defaults evaluated once.'],
    ['scope-closures', 'Scope, Closures & nonlocal', 'LEGB, cells, late binding and how closures really capture variables.'],
    ['functools', 'First-class Functions & functools', 'partial, reduce, lru_cache, cache, singledispatch, total_ordering.'] ] },
  { g: 'The Language Core', id: 'm03', t: 'Decorators Inside Out', c: '#f472b6', lv: 'Advanced', d: 'From the basic wrapper to argument factories, class decorators, methods and async.', ls: [
    ['decorator-basics', 'Decorators from First Principles', 'Wrapping, functools.wraps, what @ really does, and stacking order.'],
    ['decorator-arguments', 'Decorators with Arguments', 'Factories, the optional-argument pattern, and keeping state.'],
    ['class-decorators', 'Class-based Decorators & Decorating Classes', '__call__ wrappers, the method-binding trap, and decorators applied to classes.'],
    ['decorator-patterns', 'Real-world Decorator Patterns', 'Retry, cache, register, validate, time, authorise, async-aware and signature-preserving.'] ] },
  { g: 'The Language Core', id: 'm04', t: 'Iteration & Generators', c: '#60a5fa', lv: 'Core', d: 'The iterator protocol, generators as coroutines, and lazy pipelines.', ls: [
    ['iterator-protocol', 'The Iterator Protocol', '__iter__, __next__, StopIteration, iterables vs iterators, and for loops.'],
    ['generators-deep', 'Generators in Depth', 'yield, send, throw, close, return values and yield from.'],
    ['itertools-pipelines', 'itertools & Lazy Pipelines', 'Chaining, grouping, slicing and streaming data without loading it.'] ] },
  { g: 'The Language Core', id: 'm05', t: 'Context Managers & Exceptions', c: '#38bdf8', lv: 'Core', d: 'Guaranteed cleanup and errors done properly.', ls: [
    ['context-managers', 'Context Managers', '__enter__/__exit__, contextlib, ExitStack and async with.'],
    ['exceptions-deep', 'Exceptions in Depth', 'The hierarchy, chaining with raise from, finally semantics, custom exceptions.'],
    ['exception-groups', 'Exception Groups & Robust Error Handling', 'ExceptionGroup, except*, retries, and where to catch.'] ] },
  { g: 'Object-Oriented Python', id: 'm06', t: 'OOP Foundations', c: '#a78bfa', lv: 'Core', d: 'Classes the Python way: attributes, encapsulation, inheritance, composition and SOLID.', ls: [
    ['classes-instances', 'Classes, Instances & Attributes', 'Class vs instance attributes, methods, self, classmethod and staticmethod.'],
    ['encapsulation-properties', 'Encapsulation & Properties', 'Naming conventions, name mangling, @property, validation and computed attributes.'],
    ['inheritance-mro', 'Inheritance, MRO & super()', 'Single and multiple inheritance, C3 linearisation, cooperative super and mixins.'],
    ['composition-solid', 'Composition & SOLID in Python', 'Has-a over is-a, and the five SOLID principles with Pythonic examples.'] ] },
  { g: 'Object-Oriented Python', id: 'm07', t: 'Advanced OOP', c: '#34d399', lv: 'Advanced', d: 'The machinery under classes: descriptors, slots, dataclasses, interfaces and operators.', ls: [
    ['descriptors', 'Descriptors', 'How property, methods and classmethod work; data vs non-data descriptors; __set_name__.'],
    ['slots-dataclasses', '__slots__, dataclasses & Value Objects', 'Memory, immutability, frozen dataclasses, field(), and attrs/Pydantic comparisons.'],
    ['abc-protocols', 'ABCs, Protocols & Interfaces', 'Abstract base classes, structural typing with Protocol, and duck typing.'],
    ['operator-overloading', 'Operator Overloading & Rich Protocols', 'Arithmetic and comparison dunders, containers, __bool__, __len__, and NotImplemented.'] ] },
  { g: 'Object-Oriented Python', id: 'm08', t: 'Design Patterns in Python', c: '#f87171', lv: 'Advanced', d: 'Classic patterns, when Python makes them unnecessary, and the patterns real codebases use.', ls: [
    ['creational-patterns', 'Creational Patterns', 'Factory method, abstract factory, builder, singleton and their Pythonic forms.'],
    ['structural-patterns', 'Structural Patterns', 'Adapter, decorator (the pattern), facade, proxy and composite.'],
    ['behavioural-patterns', 'Behavioural Patterns I', 'Strategy, observer, command and iterator.'],
    ['behavioural-patterns-2', 'Behavioural Patterns II', 'State, template method, chain of responsibility and visitor.'],
    ['architecture-patterns', 'Pythonic & Architecture Patterns', 'Registry/plugins, dependency injection, repository, unit of work, and anti-patterns.'] ] },
  { g: 'Object-Oriented Python', id: 'm15', f: ['m15a', 'm15b', 'm15c', 'm15d'], t: 'Complete Design Patterns', c: '#fb923c', lv: 'Advanced', d: 'All 23 Gang of Four patterns, one lesson each: the problem, intent, participants, classic and Pythonic code, consequences, pitfalls and real uses.', ls: [
    ['dp-intro', 'Thinking in Patterns', 'What a pattern is, how to read one, SOLID, UML in five minutes, and the 23-pattern map.'],
    ['dp-factory-method', 'Factory Method', 'Let subclasses (or a registry) decide which class to instantiate.'],
    ['dp-abstract-factory', 'Abstract Factory', 'Create families of related objects that must match.'],
    ['dp-builder', 'Builder', 'Construct complex objects step by step, with a director and fluent builders.'],
    ['dp-prototype', 'Prototype', 'Create objects by cloning configured instances: shallow, deep and registries.'],
    ['dp-singleton', 'Singleton', 'One instance: four implementations, thread safety, testing pain and alternatives.'],
    ['dp-adapter', 'Adapter', 'Make an incompatible interface fit: object and class adapters.'],
    ['dp-bridge', 'Bridge', 'Split abstraction from implementation so both vary independently.'],
    ['dp-composite', 'Composite', 'Treat single objects and trees of objects uniformly.'],
    ['dp-decorator', 'Decorator', 'Add responsibilities by wrapping, without subclass explosion.'],
    ['dp-facade', 'Facade', 'One simple front door to a complex subsystem.'],
    ['dp-flyweight', 'Flyweight', 'Share intrinsic state across huge numbers of objects.'],
    ['dp-proxy', 'Proxy', 'A stand-in that controls access: virtual, protection, caching, remote.'],
    ['dp-chain-of-responsibility', 'Chain of Responsibility', 'Pass a request along handlers until one deals with it.'],
    ['dp-command', 'Command', 'Turn a request into an object: queue it, log it, undo it.'],
    ['dp-interpreter', 'Interpreter', 'Represent a small language as a grammar of classes and evaluate it.'],
    ['dp-iterator', 'Iterator', 'Traverse a collection without exposing its internals.'],
    ['dp-mediator', 'Mediator', 'Centralise how many objects talk to each other.'],
    ['dp-memento', 'Memento', 'Capture and restore state without breaking encapsulation.'],
    ['dp-observer', 'Observer', 'Notify many dependents when one object changes.'],
    ['dp-state', 'State', 'Change behaviour when internal state changes, without if-soup.'],
    ['dp-strategy', 'Strategy', 'Swap interchangeable algorithms behind one interface.'],
    ['dp-template-method', 'Template Method', 'Fix an algorithm’s skeleton and let subclasses fill in steps.'],
    ['dp-visitor', 'Visitor', 'Add operations to a class hierarchy without changing it.'] ] },
  { g: 'Advanced Python', id: 'm09', t: 'Metaprogramming', c: '#fbbf24', lv: 'Expert', d: 'Code that writes and inspects code.', ls: [
    ['metaclasses', 'Metaclasses', 'type, class creation step by step, and when a metaclass is justified.'],
    ['init-subclass', '__init_subclass__ & Class Hooks', 'Registries and validation without metaclasses; __set_name__ and __class_getitem__.'],
    ['introspection', 'Introspection & Dynamic Code', 'inspect, getattr/setattr, dynamic classes, and safe use of eval/exec.'] ] },
  { g: 'Advanced Python', id: 'm10', t: 'Concurrency & asyncio', c: '#2dd4bf', lv: 'Expert', d: 'The GIL, threads, processes and asyncio, in depth.', ls: [
    ['gil-deep', 'The GIL in Depth', 'Why it exists, what it protects, 3.12 per-interpreter GIL and 3.13 free-threading.'],
    ['threads-processes', 'Threads, Processes & concurrent.futures', 'Locks, queues, races, pools and choosing the right model.'],
    ['asyncio-internals', 'asyncio Internals', 'Event loop, coroutines, tasks, futures, await, cancellation and TaskGroup.'],
    ['async-patterns', 'Async Patterns & Pitfalls', 'Semaphores, timeouts, async generators, blocking calls and sync/async bridges.'] ] },
  { g: 'Advanced Python', id: 'm11', t: 'CPython Internals & Performance', c: '#60a5fa', lv: 'Expert', d: 'What the interpreter actually does, and how to make code fast.', ls: [
    ['bytecode', 'Bytecode & the Interpreter', 'Compilation, dis, frames, the specialising interpreter (3.11+).'],
    ['memory-gc', 'Memory: Refcounts, GC & Interning', 'Reference counting, the cycle collector, small-int and string interning, weakref.'],
    ['performance', 'Profiling & Performance', 'timeit, cProfile, py-spy, data-structure choice, and when to drop to C/NumPy.'] ] },
  { g: 'Professional Python', id: 'm12', t: 'Typing', c: '#f472b6', lv: 'Advanced', d: 'Static types that help: generics, protocols and precise signatures.', ls: [
    ['typing-basics', 'Type Hints that Matter', 'Annotations, Optional, unions, TypedDict, Literal and mypy/pyright.'],
    ['generics', 'Generics, TypeVar & ParamSpec', 'Generic classes and functions, variance, and typing decorators correctly.'],
    ['runtime-validation', 'Runtime Validation: dataclasses vs Pydantic', 'Where static typing stops and validation starts.'] ] },
  { g: 'Professional Python', id: 'm13', t: 'Modules, Packaging & Testing', c: '#a78bfa', lv: 'Core', d: 'How imports work, how projects are built, and how they are tested.', ls: [
    ['import-system', 'The Import System', 'sys.path, packages, __init__, relative imports, circular imports and importlib.'],
    ['packaging', 'Packaging & Environments', 'pyproject.toml, venv, uv/Poetry, entry points and publishing.'],
    ['testing-deep', 'Testing with pytest', 'Fixtures, parametrize, mocking where things are looked up, and logging.'] ] },
  { g: 'Professional Python', id: 'm14', t: 'Interview Capstones', c: '#34d399', lv: 'Expert', d: 'The questions and builds that come up in senior Python interviews.', ls: [
    ['tricky-outputs', 'Predict the Output', 'Twenty classic trick questions, explained.'],
    ['build-lru-cache', 'Build It: an LRU Cache & a Rate Limiter', 'From scratch, with tests and complexity analysis.'],
    ['build-plugin-system', 'Build It: an Event-driven Plugin System', 'Patterns, decorators, protocols and typing together.'] ] },
];

export const LESSONS = [];
MODULES.forEach((m, mi) => m.ls.forEach(([id, t, sub], li) => LESSONS.push({ id, t, sub, m, mi, li })));
export const byId = Object.fromEntries(LESSONS.map(l => [l.id, l]));
export const files = m => m.f || [m.id];
