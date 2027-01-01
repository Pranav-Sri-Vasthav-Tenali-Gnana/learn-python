export default {
/* == import-system == */
'import-system': [
  ["m", "What does Python check first on `import x`?", ["sys.path","sys.modules cache","the current directory","site-packages"], 1, "If the name is registered there, no search takes place and no code runs."],
  ["m", "How many times does a module’s top-level code run per process (normally)?", ["Every import","Twice","Never","Once, on first import"], 3, "Afterwards the finished module comes from sys.modules, for every importer."],
  ["m", "Why does a file named `random.py` in your project break `import random`?", ["sys.path puts the script directory first, so your file shadows the stdlib module","Syntax","Permissions","Caching"], 0, "Look at `random.__file__`, and you see your own file."],
  ["m", "What does `python -m pkg.mod` do differently from `python pkg/mod.py`?", ["Nothing","Compiles to C","Runs the module with package context (relative imports work) and puts cwd on sys.path","Skips imports"], 2, "With the path of the file `__package__` stays empty, and `from .x` fails."],
  ["m", "What is a namespace package?", ["A package with __init__.py","A module alias","A zip file","A package without __init__.py, possibly spanning several directories"], 3, "PEP 420. It also arises by accident when somebody forgets the __init__.py."],
  ["m", "Why does a circular `from a import X` fail while `import a` might work?", ["Speed","from-import needs X during a’s partial initialisation; module import only binds the (partial) module","Random","Syntax"], 1, "The name a exists already, but X is only defined further down."],
  ["m", "Best fix for a circular import in most cases?", ["Local imports everywhere","importlib.reload","Restructure: move shared code to a third module / enforce one-way layers","sys.path hacks"], 2, "A circle mostly shows that two modules share something that belongs to neither."],
  ["m", "What is `if TYPE_CHECKING:` used for?", ["Imports needed only for type hints, never executed at runtime","Tests","Debug mode","Speed"], 0, "The checker takes it for true, the running program for false."],
  ["m", "What does `importlib.import_module(\"plugins.\" + name)` do?", ["Reads a file as text","Imports a module by dotted name string","Reloads","Installs"], 1, "For names that only come from a setting or a list of plugins."],
  ["m", "Python 3.15: what does `lazy import pandas as pd` do?", ["It loads pandas in a second thread","It loads pandas only in the type checker","It hides errors when pandas is missing","It binds the name and loads pandas only at the first use"], 3, "So the start stays fast. But a missing package is noticed only at the first use."],
  ["m", "What is the limitation of `importlib.reload(mod)`?", ["Objects created from the old code (and names imported with from) keep the old definitions","It is slow","It deletes the module","It reloads all modules"], 0, "Instances and names from `from x import y` go on pointing to the old things."],
  ["m", "What does `if __name__ == \"__main__\":` guard?", ["Imports","Tests","Code that should run only when the module is executed as a script","Classes"], 2, "When the file is imported, `__name__` is the name of the module."],
  ["m", "What does module-level `__getattr__` (PEP 562) enable?", ["Faster imports","Private modules","Circular imports","Lazy or deprecated module attributes"], 3, "It is called only for names that the module does not have."],
  ["m", "How do you measure import time?", ["time.time()","python -X importtime","pip","dis"], 1, "It writes the time of each single module to stderr."],
  ["m", "What is `sys.meta_path`?", ["Path list","A cache","A list of finder objects consulted for imports","Environment"], 2, "Each finder is asked in turn, and the first one that answers wins."],
  ["m", "Pytest’s assertion rewriting is implemented with…", ["an import hook that rewrites test modules","eval","monkeypatching assert","C code"], 0, "So `assert a == b` can also show the values of a and b."],
  ["m", "What does `__all__` define?", ["Private names","Names exported by `from module import *` (public API)","Imports","Dependencies"], 1, "It also tells the reader what belongs to the public part."],
  ["m", "Relative import `from ..core import x` resolves against…", ["the cwd","sys.path[0]","site-packages","the module’s __package__"], 3, "If the file was started by its path, this is empty and the import fails."],
  ["m", "Side effects at import time (DB connections, network calls) cause…", ["slow, order-dependent imports and hard-to-test modules","nothing","faster startup","better caching"], 0, "Whoever only wants to test a function then needs a database."],
  ["m", "Which is true about `from module import func` and mocking?", ["Patching module.func affects all users","Mocks cannot patch functions","The importer holds its own reference; patch where it is looked up","It copies the function"], 2, "So replace `importer.func`, the name that the code really uses."],
  ["o", `import sys, types
m = types.ModuleType("cfg")
m.value = 1
sys.modules["cfg"] = m
import cfg
cfg.value += 1
import cfg as again
print(again.value, again is m)`, ["1 True","2 False","ModuleNotFoundError","2 True"], 3, "There is only one object, and both names point to it."],
  ["o", `import importlib.util
print(importlib.util.find_spec("json") is not None, importlib.util.find_spec("surely_missing_mod"))`, ["True False","True None","False None","ModuleNotFoundError"], 1, "It asks without importing. Good for packages that may be missing."],
  ["o", `import types, sys
lazy = types.ModuleType("lazy")
exec("def __getattr__(name):\\n    if name == 'answer':\\n        return 42\\n    raise AttributeError(name)", lazy.__dict__)
sys.modules["lazy"] = lazy
import lazy as L
print(L.answer)
try:
    L.missing
except AttributeError as e:
    print("AttributeError", e)`, ["42","AttributeError missing","42\nAttributeError missing","None"], 2, "PEP 562: the function is asked for every name that is not there."],
  ["o", `import sys, types
a = types.ModuleType("a"); b = types.ModuleType("b")
sys.modules["a"], sys.modules["b"] = a, b
exec("import b\\ndef use(): return b.helper()", a.__dict__)
exec("import a\\ndef helper(): return 'ok'", b.__dict__)
print(a.use())`, ["ok","ImportError","AttributeError","None"], 0, "Both are registered, and helper is looked up only when use() is called."],
  ["o", `import sys, types
config = types.ModuleType("config")
config.debug = False
sys.modules["config"] = config
from config import debug
import config
config.debug = True
print(debug, config.debug)`, ["True True","False True","False False","ImportError"], 1, "from … import fetches the value once. Through the module you always see the current one."],
  ["o", `import importlib
json_mod = importlib.import_module("json")
dumps = getattr(importlib.import_module("json"), "dumps")
print(json_mod.__name__, dumps([1]))`, ["json.dumps [1]","None [1]","ImportError","json [1]"], 3, "import_module returns the module, and getattr fetches the function."],
  ["o", `import sys
before = "colorsys" in sys.modules
import colorsys
print(before, "colorsys" in sys.modules)`, ["False True","True True","False False","True False"], 0, "The module is registered only when it is imported for the first time."],
  ["o", `import os, tempfile, sys
root = tempfile.mkdtemp()
os.makedirs(os.path.join(root, "pkgx"))
open(os.path.join(root, "pkgx", "__init__.py"), "w").write("from .util import twice\\n__all__ = ['twice']\\n")
open(os.path.join(root, "pkgx", "util.py"), "w").write("def twice(x): return x * 2\\n")
sys.path.insert(0, root)
import pkgx
print(pkgx.twice(4), pkgx.__all__, hasattr(pkgx, "util"))`, ["8 ['twice'] False","TypeError","8 ['twice'] True","8 [] True"], 2, "Importing a submodule also makes it an attribute of its package."],
  ["o", `import os, tempfile, sys
root = tempfile.mkdtemp()
os.makedirs(os.path.join(root, "cyc"))
open(os.path.join(root, "cyc", "__init__.py"), "w").write("")
open(os.path.join(root, "cyc", "a.py"), "w").write("from cyc.b import B\\nA = 1\\n")
open(os.path.join(root, "cyc", "b.py"), "w").write("from cyc.a import A\\nB = 2\\n")
sys.path.insert(0, root)
try:
    import cyc.a
except ImportError as e:
    print("partially initialized" in str(e))`, ["False","","ModuleNotFoundError","True"], 3, "a is registered but has not got as far as A = 1."],
  ["o", `import sys, types
runs = []
class Finder:
    def find_spec(self, name, path, target=None):
        runs.append(name)
        return None
sys.meta_path.insert(0, Finder())
for _ in range(2):
    try:
        import not_there_at_all
    except ModuleNotFoundError as e:
        runs.append(e.name)
import sys
sys.meta_path.pop(0)
print(len(runs), set(runs))`, ["2 {'not_there_at_all'}","4 {'not_there_at_all'}","5 {'not_there_at_all', 'sys'}","ModuleNotFoundError"], 1, "A failure is not remembered, so the finder is asked again. And sys is registered already."],
  ["o", `import importlib.metadata as md
ep = md.EntryPoint(name="dumps", value="json:dumps", group="demo")
print(ep.module, ep.attr, ep.load()({"a": 1}))`, ["json:dumps None {\"a\": 1}","demo dumps {\"a\": 1}","json dumps {\"a\": 1}","ImportError"], 2, "The text has the form module:attribute, and load() imports it."],
  ["o", `from typing import TYPE_CHECKING
if TYPE_CHECKING:
    from nonexistent_module import Thing
def f(x: "Thing") -> int: return 1
print(TYPE_CHECKING, f(None))`, ["False 1","True 1","ModuleNotFoundError","False None"], 0, "At run time TYPE_CHECKING is False, so the missing module is never looked for."],
  ["t", "Walk through what happens on `import pkg.sub`.", "Python first checks `sys.modules[\"pkg.sub\"]`. If missing, it imports the parent `pkg` (running `pkg/__init__.py` once and caching it), then asks the finders on `sys.meta_path` (using `pkg.__path__` for submodules) for a ModuleSpec for `pkg.sub`. It creates a module object from the spec, inserts it into `sys.modules` before executing it, runs the module’s code in the module’s namespace via the loader, and sets `sub` as an attribute on `pkg`. Finally the name `pkg` is bound in the importing namespace. Because module code runs once and modules are registered before execution, repeated imports are cheap and circular imports see partially initialised modules."],
  ["t", "How is sys.path constructed, and what problems does it cause?", "sys.path starts with the directory of the script being run (or the current directory for -m, -c and the REPL), then entries from PYTHONPATH, then the standard library paths, then site-packages of the active environment (plus .pth file additions). Imports search it in order and the first match wins. Problems: local files shadow stdlib or third-party modules (random.py, test.py, requests.py); running files directly vs with -m changes what is importable and breaks relative imports; manual sys.path manipulation in code makes imports fragile. Use packages, install your project in editable mode, and run with -m."],
  ["t", "Explain circular imports and list the ways to fix them.", "A cycle exists when module A imports B (directly or indirectly) and B imports A. During import, A is registered in sys.modules before finishing; when B tries `from A import X` and X is not defined yet, ImportError (“partially initialized module”) occurs. Even `import A` may fail later if B uses A’s attributes at import time. Fixes in order: restructure (move shared definitions to a third module, enforce a one-directional dependency graph), use `import A` and access attributes at call time, move the import inside the function that needs it, or for type hints only use `if TYPE_CHECKING:` with postponed annotations. Tools like import-linter prevent regressions."],
  ["t", "What are packages, __init__.py and namespace packages?", "A package is a module with a `__path__` that can contain submodules. A regular package is a directory with `__init__.py`, which runs on first import and typically defines the public API (re-exports, `__all__`, version). A namespace package (PEP 420) has no `__init__.py` and can be split across several directories or distributions (e.g. company.plugins provided by different packages); Python composes its `__path__` from all locations. Keep `__init__.py` light (heavy imports there slow every import of any submodule) and avoid accidental namespace packages (forgotten `__init__.py`) which can hide errors."],
  ["t", "How do you load plugins dynamically and safely?", "Options: entry points (`importlib.metadata.entry_points(group=\"myapp.plugins\")`) for installed distributions; an explicit configuration list of module paths imported with `importlib.import_module`; scanning a package with `pkgutil.iter_modules`. Load each plugin inside try/except, log failures with the plugin name, validate the loaded object against the expected interface (Protocol/ABC, api_version), and keep loading order deterministic. Never import code from untrusted locations: importing executes code with full permissions."],
  ["t", "What should and should not happen at import time?", "Import time should define things: functions, classes, constants, lightweight registrations (decorators adding to registries), and cheap configuration defaults. It should not open database or network connections, read large files, start threads or event loops, call external services, mutate global state of other modules, or print. Side effects at import make modules slow to import, order-dependent, impossible to import in tests or tools without the environment, and cause surprises in multiprocessing children. Put them in explicit `init()`, `create_app()` or `main()` functions."],
  ["t", "How can you reduce application start-up time caused by imports?", "Measure with `python -X importtime` to find heavy modules. Then: defer rarely used heavy imports into the functions that need them; use module-level `__getattr__` for lazy attributes or `importlib.util.LazyLoader`; avoid importing large frameworks just for a helper; keep package `__init__.py` files light; precompile bytecode in deployment images; and remove unused dependencies. For CLIs and serverless functions, start-up time directly affects user experience and cost."],
  ["t", "Why does `from module import name` matter for mocking and reloading?", "It copies the current object reference into the importing module’s namespace at import time. Later changes to `module.name` (monkeypatching, reload, reassignment) do not affect the importer, which still uses its own reference. So `mock.patch(\"module.name\")` does not affect code that did `from module import name`; you must patch `importer.name` instead (patch where it is looked up). With `import module` and `module.name()` at call time, the lookup happens through the module object, so patches and reloads are visible."],
  ["t", "What are import hooks and real-world uses?", "Import hooks are finder/loader objects added to `sys.meta_path` (or path hooks on `sys.path_hooks`) that customise how modules are found and loaded. A finder’s `find_spec` returns a ModuleSpec with a loader whose `exec_module` populates the module. Uses: pytest rewrites assert statements in test modules; zipimport loads from archives; PyInstaller/frozen apps load bundled modules; editable installs map packages to source directories; coverage tools; lazy loaders; importing from databases or generated code. They are powerful but rarely needed in application code."],
  ["t", "How do absolute and relative imports compare, and what is the recommended style?", "Absolute imports (`from myapp.services import billing`) are explicit, work from any location and are recommended by PEP 8. Explicit relative imports (`from .billing import charge`, `from ..core import Config`) are resolved against `__package__`; they keep imports short inside a package and make renaming the top-level package easier, but fail when a module is executed as a script. Common style: absolute imports across packages, relative imports within a package if the team prefers; never use implicit relative imports (removed in Python 3) and avoid sys.path manipulation."],
  ["c", "Plugin loader with discovery", "Write `load_plugins(package_name)` that imports every module in the given package (using `pkgutil.iter_modules(pkg.__path__)` and `importlib.import_module`), collects objects named `plugin` from each module into a dict module_name → plugin, skips modules without `plugin`, and records import errors as module_name → exception type name in a second dict. Return `(plugins, errors)`.", `import importlib

def load_plugins(package_name):
    return {}, {}`, `import os, sys, tempfile
root = tempfile.mkdtemp()
os.makedirs(os.path.join(root, "myplugins"))
files = {"__init__.py": "", "upper.py": "plugin = str.upper\\n", "rev.py": "plugin = lambda s: s[::-1]\\n", "helper.py": "X = 1\\n", "broken.py": "import does_not_exist\\n"}
for name, src in files.items():
    with open(os.path.join(root, "myplugins", name), "w") as f: f.write(src)
sys.path.insert(0, root)
plugins, errors = load_plugins("myplugins")
assert sorted(plugins) == ["rev", "upper"] and plugins["upper"]("a") == "A" and plugins["rev"]("ab") == "ba"
assert errors == {"broken": "ModuleNotFoundError"}, errors`, `import importlib, pkgutil

def load_plugins(package_name):
    pkg = importlib.import_module(package_name)
    plugins, errors = {}, {}
    for info in sorted(pkgutil.iter_modules(pkg.__path__), key=lambda i: i.name):
        try:
            mod = importlib.import_module(f"{package_name}.{info.name}")
        except Exception as e:
            errors[info.name] = type(e).__name__
            continue
        if hasattr(mod, "plugin"):
            plugins[info.name] = mod.plugin
    return plugins, errors`],
  ["c", "Lazy module attributes", "Write `make_lazy_module(name, factories)` returning a new module object (registered in `sys.modules[name]`) whose attributes are created on first access by calling `factories[attr]()`, then cached on the module (factory called once). Unknown attributes raise AttributeError. `dir(module)` must include the factory names.", `import types

def make_lazy_module(name, factories):
    return types.ModuleType(name)`, `import sys
calls = []
m = make_lazy_module("heavy_stuff", {"model": lambda: calls.append("m") or "MODEL", "db": lambda: "DB"})
import heavy_stuff
assert heavy_stuff is m and calls == []
assert m.model == "MODEL" and m.model == "MODEL" and calls == ["m"]
assert "db" in dir(m) and "model" in dir(m)
try:
    m.nope; raise AssertionError
except AttributeError:
    pass`, `import sys, types

def make_lazy_module(name, factories):
    mod = types.ModuleType(name)
    def __getattr__(attr):
        if attr in factories:
            value = factories[attr]()
            setattr(mod, attr, value)
            return value
        raise AttributeError(f"module {name!r} has no attribute {attr!r}")
    def __dir__():
        return sorted(set(vars(mod)) | set(factories))
    mod.__getattr__ = __getattr__
    mod.__dir__ = __dir__
    sys.modules[name] = mod
    return mod`],
  ["c", "Detect import cycles", "Given a dict module → list of modules it imports, write `find_cycle(graph)` returning one cycle as a list like `[\"a\", \"b\", \"a\"]` (starting at the alphabetically first module in the cycle), or None if the graph is acyclic.", `def find_cycle(graph):
    return None`, `assert find_cycle({"a": ["b"], "b": ["c"], "c": []}) is None
assert find_cycle({"a": ["b"], "b": ["c"], "c": ["a"]}) == ["a", "b", "c", "a"]
assert find_cycle({"x": ["y"], "y": ["x"], "a": ["x"]}) == ["x", "y", "x"]
assert find_cycle({"m": ["m"]}) == ["m", "m"]`, `def find_cycle(graph):
    state, stack = {}, []
    def visit(node):
        state[node] = "active"
        stack.append(node)
        for nxt in graph.get(node, []):
            if state.get(nxt) == "active":
                cycle = stack[stack.index(nxt):]
                i = cycle.index(min(cycle))
                cycle = cycle[i:] + cycle[:i]
                return cycle + [cycle[0]]
            if nxt not in state:
                found = visit(nxt)
                if found:
                    return found
        stack.pop()
        state[node] = "done"
        return None
    for node in sorted(graph):
        if node not in state:
            found = visit(node)
            if found:
                return found
    return None`],
],
/* == end import-system == */
/* == packaging == */
'packaging': [
  ["m", "What does a virtual environment isolate?", ["The OS","Installed packages (site-packages) per project","Source code","Python syntax"], 1, "It is a folder with its own site-packages, linked to a base interpreter."],
  ["m", "How do you detect a venv at runtime?", ["os.environ[\"VENV\"] only","sys.version","platform","sys.prefix != sys.base_prefix"], 3, "In the environment prefix is the folder .venv, outside both are equal."],
  ["m", "Where do pytest and mypy belong in `pyproject.toml` if only your team needs them (PEP 735)?", ["In `[dependency-groups]`","In `[project] dependencies`","In `[build-system] requires`","In `[project.scripts]`"], 0, "A group is never published with the package. Extras are meant for your users."],
  ["m", "Where should exact pins for an application live?", ["[project] dependencies","README","A committed lock file (uv.lock, poetry.lock, compiled requirements)","Nowhere"], 2, "So CI and production get the same versions. Libraries give ranges."],
  ["m", "Why should libraries avoid exact pins in dependencies?", ["Speed","Security","Size","They would conflict with other packages’ requirements in users’ environments"], 3, "Two libraries with different exact versions could never be installed together."],
  ["m", "What is a wheel?", ["Source archive","A pre-built distribution installed by unpacking","A venv","A lock file"], 1, "Its name says for which Python, ABI and platform it is made."],
  ["m", "What does `py3-none-any` in a wheel name mean?", ["Python 3 only on Linux","Needs compiling","Pure Python, any ABI, any platform","Deprecated"], 2, "No compiled code in it, so a single file is enough for everybody."],
  ["m", "What happens when no compatible wheel exists?", ["pip builds from the sdist (may need a compiler)","Install fails always","Uses a random wheel","Downloads Python"], 0, "From here come most of the messages about a missing compiler."],
  ["m", "`[project.scripts] mycli = \"pkg.cli:main\"` creates…", ["A module","A console command calling pkg.cli.main","A test","A dependency"], 1, "The installer writes a small program that imports pkg.cli and calls main()."],
  ["m", "How do installed packages register plugins for your app?", ["Copy files","Env vars","Monkeypatching","Entry point groups in their pyproject.toml"], 3, "Your program finds them with `entry_points(group=...)` and loads them."],
  ["m", "`~=1.4` means…", [">=1.4, <2.0","==1.4",">=1.4.0, <1.5","any"], 0, "The last number may rise, the one before it stays. With `~=1.4.2` it is below 1.5."],
  ["m", "Is `\"1.10\" > \"1.9\"` correct as a version comparison?", ["Yes","Only in 3.12","No: string comparison gives False; use packaging.version or tuple parsing","Always True"], 2, "As text the 1 comes before the 9. Compare tuples of numbers."],
  ["m", "What is PEP 668 (“externally managed environment”)?", ["A lock format","Wheel tags","Entry points","Distros mark system Python so pip refuses to install outside a venv"], 3, "So pip cannot damage the tools of the operating system."],
  ["m", "What is Trusted Publishing on PyPI?", ["A paid plan","CI publishes via OIDC without long-lived API tokens","Code signing","Private index"], 1, "There is no token that could be stolen, for each run gets a short-lived one."],
  ["m", "What is dependency confusion?", ["Version conflicts","Circular imports","A public package with the same name as an internal one gets installed instead","Lock drift"], 2, "Fix for each internal package from which index it may come."],
  ["m", "What does `pip install -e .` do?", ["Editable install: the environment points at your source tree","Installs from PyPI","Encrypts","Exports"], 0, "Changes in the source take effect at once, without installing again."],
  ["m", "Why use the src/ layout?", ["Style only","Tests import the installed package, catching packaging mistakes","Speed","Required"], 1, "So a file that is missing in the package is noticed in the tests."],
  ["m", "Environment markers like `; python_version < \"3.11\"` do what?", ["Comments","Pin Python","Nothing","Make a dependency conditional on the environment"], 3, "Here the package is needed only on versions before 3.11."],
  ["m", "Which tool is an all-in-one fast Python package and project manager written in Rust?", ["uv","pipenv","tox","twine"], 0, "It manages Python versions, environments, lock files and tools."],
  ["m", "PEP 723 inline script metadata lets you…", ["type-check scripts","sign scripts","declare dependencies in a comment block of a single-file script","compile scripts"], 2, "`uv run script.py` reads the block and installs what is needed."],
  ["o", `index = {"b": {"2.0": {"x": 2}, "1.0": {"x": 1}}}
have_x = 1
rejected = []
def newest(name):
    for v in sorted(index[name], reverse=True):
        if index[name][v]["x"] <= have_x:
            return v
        rejected.append(v)
print(newest("b"), rejected)`, ["2.0 []","1.0 []","None ['2.0', '1.0']","1.0 ['2.0']"], 3, "The resolver tries the newest first, and goes back when it does not fit."],
  ["o", `import tomllib
cfg = tomllib.loads('''
[project]
name = "shopkit"
version = "1.2.0"
dependencies = ["httpx>=0.27", "pydantic>=2,<3"]
[project.optional-dependencies]
dev = ["pytest"]
''')
print(cfg["project"]["name"], len(cfg["project"]["dependencies"]), cfg["project"]["optional-dependencies"]["dev"])`, ["shopkit 1 ['pytest']","shopkit 2 ['pytest']","1.2.0 2 []","TOMLDecodeError"], 1, "tomllib is part of the standard library since 3.11 and only reads."],
  ["o", `print("1.10" > "1.9", tuple(map(int, "1.10".split("."))) > tuple(map(int, "1.9".split("."))))`, ["True True","True False","False True","False False"], 2, "Text goes letter by letter, and “1” comes before “9”."],
  ["o", `import re
spec = "pydantic>=2,<3; python_version >= '3.9'"
name = re.match(r"[A-Za-z0-9_.-]+", spec).group()
req, _, marker = spec.partition(";")
print(name, req[len(name):].strip(), marker.strip())`, ["pydantic >=2,<3 python_version >= '3.9'","pydantic>=2,<3 '' ''","pydantic 2 3","TypeError"], 0, "Name, range, condition. In real code take packaging.requirements."],
  ["o", `import importlib.metadata as md
ep = md.EntryPoint(name="cli", value="json.tool:main", group="console_scripts")
print(ep.module, ep.attr, ep.group)`, ["json tool.main console_scripts","json.tool main console_scripts","cli main console_scripts","ImportError"], 1, "A console command is an entry point in the group console_scripts."],
  ["o", `def compatible(v, spec):
    base = tuple(map(int, spec.split(".")))
    ver = tuple(map(int, v.split(".")))
    upper = base[:-1][:-1] + (base[-2] + 1,) if len(base) > 1 else (base[0] + 1,)
    return base <= ver[:len(base)] and ver[:len(upper)] < upper
print([compatible(v, "1.4") for v in ["1.4.0", "1.9.2", "2.0.0", "1.3.9"]])`, ["[True, False, False, False]","[True, True, True, False]","TypeError","[True, True, False, False]"], 3, "1.9.2 still belongs to 1, but 2.0.0 does not."],
  ["o", `wheel = "orjson-3.10.7-cp312-cp312-manylinux_2_17_x86_64.whl"
name, version, py, abi, plat = wheel[:-4].split("-")
print(name, version, py, plat.split("_")[-2] + "_" + plat.split("_")[-1])`, ["orjson 3.10.7 cp312 x86_64","orjson 3.10.7 py3 any","orjson cp312 3.10.7 x86_64","ValueError"], 0, "Name, version, Python, ABI and platform, separated by hyphens."],
  ["o", `deps = {"httpx": ">=0.27", "pydantic": ">=2,<3"}
lock = {"httpx": "0.27.2", "pydantic": "2.9.1", "anyio": "4.6.0"}
print(sorted(set(lock) - set(deps)), all(k in lock for k in deps))`, ["[] True","['anyio'] False","['anyio'] True","['httpx'] True"], 2, "anyio is not named by you, but httpx needs it. The lock file holds this too."],
  ["o", `import importlib.metadata as md
try:
    md.version("definitely-not-installed-pkg")
except md.PackageNotFoundError:
    print("not installed")`, ["0.0.0","None","ImportError","not installed"], 3, "With this you can also ask for a package that may be missing."],
  ["o", `script = '''# /// script
# requires-python = ">=3.11"
# dependencies = ["httpx"]
# ///
import httpx'''
block = [l[2:] for l in script.splitlines() if l.startswith("# ") and "///" not in l]
print(block)`, ["['script']","['requires-python = \">=3.11\"', 'dependencies = [\"httpx\"]']","[]","['httpx']"], 1, "The block is a comment for Python, and a tool reads it as TOML."],
  ["o", `groups = {"test": ["pytest"], "dev": ["mypy", {"include-group": "test"}]}
def expand(name):
    out = []
    for item in groups[name]:
        if isinstance(item, dict):
            out += expand(item["include-group"])
        else:
            out.append(item)
    return out
print(expand("dev"), len(groups["dev"]))`, ["['mypy', 'test'] 2","['mypy'] 1","['mypy', 'pytest'] 2","RecursionError"], 2, "A group may include another one. So you need not write anything twice."],
  ["o", `import json
lock = {"package": [{"name": "a", "version": "1.0", "hash": "sha256:abc"}]}
pinned = [f"{p['name']}=={p['version']} --hash={p['hash']}" for p in lock["package"]]
print(pinned)`, ["['a==1.0 --hash=sha256:abc']","['a>=1.0']","['a']","KeyError"], 0, "pip then refuses every file whose hash does not match."],
  ["t", "Explain virtual environments and why system-wide installs are discouraged.", "A virtual environment is a directory containing its own site-packages and a python executable linked to a base interpreter; activating it just puts its bin/Scripts first on PATH. Each project gets isolated dependencies, so conflicting versions between projects (Django 4 vs 5) do not clash, and the OS’s own Python tools are not broken by upgrades. System-wide installs mix dependencies across projects, require admin rights, and are now refused on many distros (PEP 668). Use venvs per project (python -m venv, uv venv), pipx/uv tool for global CLI apps, and treat venvs as disposable, recreated from lock files."],
  ["t", "What goes into pyproject.toml, and how do ranges differ from lock files?", "pyproject.toml declares the build system ([build-system] requires/build-backend), project metadata ([project]: name, version or dynamic version, requires-python, dependencies with compatible ranges, optional extras, scripts, entry points, readme, license, classifiers) and tool configuration ([tool.ruff], [tool.mypy], [tool.pytest.ini_options]). Ranges express what versions are compatible (`pydantic>=2,<3`) so the package can coexist with others; lock files record the exact resolved versions (and hashes) of every transitive dependency for reproducible application deployments. Libraries publish ranges; applications commit locks."],
  ["t", "Compare wheels and sdists and explain platform tags.", "An sdist is a source archive with metadata; installing it requires running the build backend (and a C compiler for extensions). A wheel is a built archive that installers just unpack, fast and without build tools. Wheel filenames encode compatibility: `{name}-{version}-{python tag}-{abi tag}-{platform tag}.whl`, e.g. `py3-none-any` (pure Python), `cp312-cp312-manylinux_2_17_x86_64` (CPython 3.12, Linux glibc 2.17+, x86-64), or `cp39-abi3-…` (stable ABI for 3.9+). Packages with native code publish many wheels built in CI (cibuildwheel); missing wheels force source builds, a common installation failure."],
  ["t", "How do entry points work and what are they used for?", "Entry points are named references (`module:attr`) registered in a distribution’s metadata under groups. `[project.scripts]` (group console_scripts) makes installers generate executable wrappers that import and call the target; custom groups like `[project.entry-points.\"myapp.plugins\"]` let any installed distribution advertise plugins. At runtime `importlib.metadata.entry_points(group=\"myapp.plugins\")` lists them and `ep.load()` imports the object. They decouple a host application from its plugins (pytest plugins, Flask commands, Sphinx extensions): installing a package is enough to extend the host."],
  ["t", "What tools exist for dependency management, and how do you choose?", "pip installs packages; pip-tools compiles requirement files into hashed locks; Poetry and PDM manage projects with their own lock formats and build backends; uv (Rust) covers Python installation, venvs, dependency resolution, locking (`uv lock`), syncing (`uv sync`), script running and tools at high speed; pipx/uv tool install CLI applications in isolated environments; hatch provides environments and builds. Choose based on team needs and ecosystem; today uv is a strong default for new projects due to speed and scope. The underlying standards (pyproject.toml, PEP 440, PEP 508, wheels) keep projects portable between tools."],
  ["t", "How do you publish a Python package safely?", "Set up metadata and a build backend in pyproject.toml, build with `python -m build` or `uv build`, validate with `twine check`, test installation from TestPyPI, then publish to PyPI using Trusted Publishing from CI (OIDC; no long-lived token) or a project-scoped API token stored as a CI secret. Enable 2FA, sign tags, keep a changelog, follow SemVer, and never re-use version numbers (releases are immutable; yank broken ones). For internal packages use a private index and protect against dependency confusion (namespaced names, index configuration)."],
  ["t", "What does a reproducible Python deployment look like?", "Pin the interpreter version (`.python-version`, requires-python, base image tag). Resolve dependencies into a committed lock file with hashes. In CI and deployment, create a fresh environment and install exactly from the lock (`uv sync --frozen`, `pip install --require-hashes -r requirements.txt`). Build artefacts (wheels, Docker images) once and promote the same artefact through environments. In Docker, copy lock files before source to cache dependency layers, run as non-root, and avoid `pip install --upgrade` at runtime. Update dependencies deliberately via automated PRs with tests."],
  ["t", "Explain PEP 440 versions and version specifiers.", "PEP 440 defines version syntax: release segments (1.4.2), pre-releases (2.0a1, 2.0b2, 2.0rc1), post-releases (1.0.post1), dev releases (1.1.dev3), epochs (1!2.0) and local versions (1.0+cuda12). Comparisons are semantic (1.10 > 1.9; pre-releases sort before the release and are excluded by default). Specifiers: ==, !=, <, <=, >, >=, ~= (compatible release: ~=1.4 means >=1.4,<2.0; ~=1.4.2 means >=1.4.2,<1.5), and === (arbitrary equality). Combine with commas. Environment markers (PEP 508) make requirements conditional (`; python_version < \"3.11\"`, `; sys_platform == \"win32\"`)."],
  ["t", "What supply-chain risks affect Python projects and how do you mitigate them?", "Typosquatting (malicious packages with names close to popular ones), dependency confusion (public package shadows an internal name), compromised maintainer accounts publishing malicious releases, malicious install-time code in sdists (setup.py runs on install), and known vulnerabilities in dependencies. Mitigations: lock with hashes and review lock diffs; prefer wheels; use private indexes correctly (no public fallback for internal names); scan with pip-audit/OSV; limit and review new dependencies (popularity, maintenance, permissions); enable 2FA and Trusted Publishing for your own packages; pin CI actions; and run builds in isolated environments."],
  ["t", "How should a monorepo with several Python packages be organised?", "Each package gets its own pyproject.toml (and src/ layout) with explicit dependencies on sibling packages; a workspace tool (uv workspaces, Poetry/PDM workspaces, pants/bazel at larger scale) manages a shared lock file and editable installs of local packages. CI runs tests only for affected packages and their dependents. Shared tooling configuration (ruff, mypy) lives at the root. Define dependency direction between packages (shared libraries never import applications), enforce it with import-linter, and version/publish packages independently when they are consumed outside the repo."],
  ["c", "Parse requirement strings", "Write `parse_requirement(s)` returning a dict with `name` (normalised: lower-case, runs of `_`/`.`/`-` replaced by `-`), `extras` (sorted list), `specifier` (string, may be empty) and `marker` (string or None) for inputs like `\"Pydantic[email,dotenv]>=2,<3; python_version >= '3.9'\"`. Raise ValueError for empty names.", `def parse_requirement(s):
    return {"name": s, "extras": [], "specifier": "", "marker": None}`, `r = parse_requirement("Pydantic[email,dotenv]>=2,<3; python_version >= '3.9'")
assert r == {"name": "pydantic", "extras": ["dotenv", "email"], "specifier": ">=2,<3", "marker": "python_version >= '3.9'"}, r
assert parse_requirement("typing_extensions") == {"name": "typing-extensions", "extras": [], "specifier": "", "marker": None}
assert parse_requirement("zope.interface ~= 6.0")["specifier"] == "~=6.0"
try:
    parse_requirement(">=1.0"); raise AssertionError
except ValueError:
    pass`, `import re

def parse_requirement(s):
    req, _, marker = s.partition(";")
    m = re.match(r"\\s*([A-Za-z0-9][A-Za-z0-9._-]*)\\s*(\\[([^\\]]*)\\])?\\s*(.*)$", req)
    if not m:
        raise ValueError("missing project name: " + s)
    name = re.sub(r"[-_.]+", "-", m.group(1)).lower()
    extras = sorted(e.strip() for e in (m.group(3) or "").split(",") if e.strip())
    spec = m.group(4).replace(" ", "")
    return {"name": name, "extras": extras, "specifier": spec, "marker": marker.strip() or None}`],
  ["c", "Version comparison", "Write `Version(s)` supporting releases like `1.10.2`, pre-releases `2.0a1`/`2.0b2`/`2.0rc1` and comparisons (`<`, `==`, sorting) following PEP 440 ordering (pre-releases before the final release, a < b < rc; missing trailing zeros are equal: `1.0 == 1.0.0`).", `class Version:
    def __init__(self, s):
        self.s = s
    def __lt__(self, other):
        return self.s < other.s
    def __eq__(self, other):
        return self.s == other.s`, `vs = ["1.10.0", "1.9", "2.0rc1", "2.0", "2.0a1", "2.0b2", "1.0.0"]
assert [str(v.s) for v in sorted(Version(x) for x in vs)] == ["1.0.0", "1.9", "1.10.0", "2.0a1", "2.0b2", "2.0rc1", "2.0"]
assert Version("1.0") == Version("1.0.0") and Version("2.0rc1") < Version("2.0")`, `import re
from functools import total_ordering

@total_ordering
class Version:
    _pre_rank = {"a": 0, "b": 1, "rc": 2}
    def __init__(self, s):
        self.s = s
        m = re.fullmatch(r"(\\d+(?:\\.\\d+)*)(?:(a|b|rc)(\\d+))?", s)
        if not m:
            raise ValueError("invalid version " + s)
        release = [int(x) for x in m.group(1).split(".")]
        while len(release) > 1 and release[-1] == 0:
            release.pop()
        pre = (self._pre_rank[m.group(2)], int(m.group(3))) if m.group(2) else (3, 0)
        self.key = (tuple(release), pre)
    def __eq__(self, other):
        return self.key == other.key
    def __lt__(self, other):
        return self.key < other.key
    def __hash__(self):
        return hash(self.key)`],
  ["c", "Lock file drift checker", "Write `check_lock(declared, lock)` where declared maps package → simple specifier (`\">=1.2\"`, `\"<3\"`, `\"==2.0\"`, or comma-separated combinations) and lock maps package → exact version. Return a sorted list of problems: `\"missing: X\"` for declared packages absent from the lock, `\"violates: X 1.0 not >=1.2\"` for locked versions that do not satisfy the specifier. Compare versions numerically.", `def check_lock(declared, lock):
    return []`, `declared = {"httpx": ">=0.27,<1", "pydantic": ">=2,<3", "rich": ">=13"}
lock = {"httpx": "0.26.0", "pydantic": "2.9.1", "anyio": "4.0"}
assert check_lock(declared, lock) == ["missing: rich", "violates: httpx 0.26.0 not >=0.27"], check_lock(declared, lock)
assert check_lock({"a": "==1.0"}, {"a": "1.0.0"}) == []`, `import operator, re

OPS = {">=": operator.ge, "<=": operator.le, ">": operator.gt, "<": operator.lt, "==": operator.eq, "!=": operator.ne}

def _v(s):
    parts = [int(x) for x in s.split(".")]
    while len(parts) > 1 and parts[-1] == 0:
        parts.pop()
    return tuple(parts)

def check_lock(declared, lock):
    problems = []
    for name, spec in declared.items():
        if name not in lock:
            problems.append("missing: " + name)
            continue
        for clause in spec.split(","):
            m = re.match(r"\\s*(>=|<=|==|!=|>|<)\\s*(\\S+)", clause)
            op, ver = m.group(1), m.group(2)
            if not OPS[op](_v(lock[name]), _v(ver)):
                problems.append(f"violates: {name} {lock[name]} not {op}{ver}")
                break
    return sorted(problems)`],
],
/* == end packaging == */
/* == testing-deep == */
'testing-deep': [
  ["m", "How does pytest discover tests by default?", ["Decorators","Files test_*.py / *_test.py, functions test_*, classes Test*","All functions","A config list"], 1, "You can change the patterns in pyproject.toml, but hardly anybody does."],
  ["m", "Why can pytest use plain assert with rich failure messages?", ["Magic","It wraps assert in try","Python 3.12 feature","Assertion rewriting via an import hook"], 3, "While loading, pytest rewrites each assert so that it knows both values."],
  ["m", "What is a fixture?", ["A function providing setup (and teardown) injected by parameter name","A test","A mock","A plugin"], 0, "The test names it as a parameter, and pytest hands the value in."],
  ["m", "Code after `yield` in a fixture runs…", ["never","before the test","as teardown after the test, even if it failed","only on success"], 2, "Like a context manager: in front of it you prepare, behind it you tidy up."],
  ["m", "Fixture scope \"session\" means…", ["per test","per module","per class","created once for the whole test run"], 3, "Good for a database container. But nobody may change it for the others."],
  ["m", "Where do shared fixtures go?", ["__init__.py","conftest.py","setup.cfg","pytest.ini"], 1, "It holds for its folder and all below it, and nobody has to import it."],
  ["m", "What does @pytest.mark.parametrize do?", ["Marks slow tests","Skips tests","Runs the same test with several argument sets","Mocks"], 2, "So a failure in one row does not stop the other rows."],
  ["m", "Patch target rule?", ["Where the name is looked up by the code under test","Where the object is defined","Always builtins","Anywhere"], 0, "`from X import f` in M has made a name of its own there: patch \"M.f\"."],
  ["m", "What does `autospec=True` add?", ["Speed","The mock enforces the real signature and attributes","Auto-assertions","Async support"], 1, "So a call with wrong arguments fails, as with the real function."],
  ["m", "Mock vs fake?", ["Same","Fakes are slower","Mocks need databases","A mock records/verifies interactions; a fake is a working lightweight implementation"], 3, "With a fake you check the result, so the test survives a refactoring."],
  ["m", "How do you assert an exception and its message?", ["with pytest.raises(ValueError, match=\"regex\")","try/except/pass","assert raises","mock.raises"], 0, "match is a regular expression and is searched for in the message."],
  ["m", "Which fixture captures log records?", ["capsys","tmp_path","caplog","monkeypatch"], 2, "`caplog.text` is the whole text, `caplog.records` the single entries."],
  ["m", "Which fixture gives a temporary directory as a Path?", ["tmpdir only","tempfile","os.tmp","tmp_path"], 3, "Each test gets one of its own, so nobody finds the files of another."],
  ["m", "monkeypatch differs from mock.patch in that…", ["It is slower","It is a pytest fixture that undoes changes automatically at teardown","It cannot set attributes","It patches C code"], 1, "It has setattr, setenv, delitem, chdir and more."],
  ["m", "How should time-dependent code be tested?", ["Sleep","Run at midnight","Inject a clock or freeze time (time-machine/freezegun)","Skip it"], 2, "Then “after 30 minutes” is one line, and nobody waits."],
  ["m", "What is the test pyramid?", ["Many fast unit tests, fewer integration tests, few end-to-end tests","A file layout","Test priorities","A coverage target"], 0, "The small ones are quick and cheap, the big ones check the interplay."],
  ["m", "Is 100% line coverage proof of correctness?", ["Yes","No; weak assertions can execute every line without checking behaviour","Only with branches","Only in Python"], 1, "A line that has run is not a line that has been checked."],
  ["m", "What does pytest-xdist do?", ["Coverage","Mocking","Async tests","Runs tests in parallel across processes"], 3, "For this the tests must be independent of each other."],
  ["m", "Hypothesis is a…", ["property-based testing library that generates inputs and shrinks failures","mocking library","coverage tool","linter"], 0, "You say what always holds, and it looks for a counterexample."],
  ["m", "A flaky test should be…", ["retried until green","deleted","investigated and fixed (shared state, timing, ordering), quarantined meanwhile","ignored"], 2, "A test that is red now and then is soon no longer believed."],
  ["o", `from unittest import mock
m = mock.Mock(return_value=5)
print(m(1, k=2), m.call_count, m.call_args)`, ["5 0 None","None 1 call(1, k=2)","TypeError","5 1 call(1, k=2)"], 3, "Each call is noted, with all its arguments."],
  ["o", `from unittest import mock
m = mock.Mock(side_effect=[1, ValueError("boom"), 3])
out = [m()]
try:
    m()
except ValueError as e:
    out.append(str(e))
out.append(m())
print(out)`, ["[1, 3]","[1, 'boom', 3]","[1, ValueError, 3]","StopIteration"], 1, "An exception in the list is raised instead of returned."],
  ["o", `from unittest import mock
def charge(amount, currency="INR"): pass
m = mock.create_autospec(charge)
m(10)
try:
    m(1, 2, 3)
except TypeError:
    print("signature enforced")
m.assert_called_once_with(10)`, ["","AssertionError","signature enforced","TypeError"], 2, "With three arguments the real function would fail as well. The bad call is not recorded."],
  ["o", `from unittest import mock
m = mock.Mock()
m.asssert_called_once()
print("typo silently passed")
s = mock.create_autospec(lambda: None)
try:
    s.asssert_called_once()
except AttributeError:
    print("autospec caught the typo")`, ["typo silently passed\nautospec caught the typo","AttributeError","typo silently passed","autospec caught the typo"], 0, "An ordinary mock has every attribute you ask for. Only names beginning with assert are refused."],
  ["o", `import sys, types
from unittest import mock
pay = types.ModuleType("pay"); exec("def charge(a): return 'REAL'", pay.__dict__); sys.modules["pay"] = pay
svc = types.ModuleType("svc"); exec("from pay import charge\\ndef buy(a): return charge(a)", svc.__dict__); sys.modules["svc"] = svc
with mock.patch("pay.charge", return_value="FAKE"):
    a = svc.buy(1)
with mock.patch("svc.charge", return_value="FAKE"):
    b = svc.buy(1)
print(a, b)`, ["FAKE FAKE","REAL FAKE","REAL REAL","FAKE REAL"], 1, "svc has a name of its own for charge, and this one must be replaced."],
  ["o", `from unittest import mock
class Repo:
    def get(self, id): return "real"
with mock.patch.object(Repo, "get", return_value="patched"):
    inside = Repo().get(1)
print(inside, Repo().get(1))`, ["patched patched","real real","TypeError","patched real"], 3, "At the end of the with block the real method is back."],
  ["o", `import os
from unittest import mock
with mock.patch.dict(os.environ, {"APP_MODE": "test"}):
    inside = os.environ["APP_MODE"]
print(inside, os.environ.get("APP_MODE"))`, ["test None","test test","None None","KeyError"], 0, "Afterwards the environment is the same as before."],
  ["o", `from unittest import mock
m = mock.MagicMock()
m.__len__.return_value = 3
m.__getitem__.side_effect = lambda i: i * 10
print(len(m), m[4], bool(m))`, ["0 40 True","3 None True","3 40 True","TypeError"], 2, "A MagicMock also knows the double-underscore methods. It is true because len is 3."],
  ["o", `import inspect
from unittest import mock
am = mock.AsyncMock(return_value="data")
print(inspect.iscoroutinefunction(am), await am(1))
am.assert_awaited_once_with(1)`, ["False data","True <coroutine>","TypeError","True data"], 3, "AsyncMock can be awaited, and it notes that as well."],
  ["o", `class FakeClock:
    def __init__(self, t): self.t = t
    def now(self): return self.t
    def advance(self, s): self.t += s
class Token:
    def __init__(self, clock, ttl): self.clock, self.expires = clock, clock.now() + ttl
    def expired(self): return self.clock.now() >= self.expires
c = FakeClock(100)
t = Token(c, 30)
r1 = t.expired(); c.advance(30); r2 = t.expired()
print(r1, r2)`, ["True True","False True","False False","TypeError"], 1, "You turn the clock yourself, and the test takes no time."],
  ["o", `CART = []
def test_adds():
    CART.append("x")
    return CART == ["x"]
def test_starts_empty():
    return CART == []
one = [test_starts_empty(), test_adds()]
CART.clear()
two = [test_adds(), test_starts_empty()]
print(one, two)`, ["[True, True] [True, True]","[False, True] [True, False]","[True, True] [True, False]","[True, False] [True, False]"], 2, "Both share one list. So the result depends on the order, and that is how tests become flaky."],
  ["o", `import io, unittest
class T(unittest.TestCase):
    def test_ok(self): self.assertEqual(1 + 1, 2)
    def test_bad(self): self.assertIn("x", "abc")
r = unittest.TextTestRunner(stream=io.StringIO()).run(unittest.defaultTestLoader.loadTestsFromTestCase(T))
print(r.testsRun, len(r.failures), r.wasSuccessful())`, ["2 1 False","2 0 True","1 1 False","2 2 False"], 0, "Two tests ran, and one check failed: there is no x in abc."],
  ["t", "What makes a good unit test?", "It tests one behaviour through the public interface, is fast (milliseconds), deterministic (no real time, randomness, network or shared state), independent of other tests and execution order, has a descriptive name, follows Arrange-Act-Assert with a clear assertion of the outcome, and fails for exactly one reason. It reads as documentation of the expected behaviour. It avoids asserting implementation details (private calls, internal state), which make tests break on harmless refactors, and it avoids logic in the test body (loops/ifs) in favour of parametrisation."],
  ["t", "Explain pytest fixtures: injection, scopes, teardown and conftest.", "Fixtures are functions decorated with @pytest.fixture; tests (and other fixtures) request them by naming them as parameters, and pytest builds the dependency graph and injects values. A fixture with `yield` provides setup before and teardown after, which runs even if the test fails. Scopes (function, class, module, package, session) control how often a fixture is created; wider scopes are faster but share state. Fixtures defined in conftest.py are available to all tests in that directory and below; autouse=True applies them automatically. Built-ins include tmp_path, monkeypatch, capsys, caplog and request (for parametrised fixtures and finalizers)."],
  ["t", "Explain “patch where it is looked up” with an example.", "Patching replaces a name in a specific namespace for the duration of the patch. If `orders.py` does `from payments import charge` and calls `charge(...)`, the function object is bound to the name `orders.charge` at import time. Patching `payments.charge` changes only the `payments` module’s attribute; `orders.charge` still refers to the original, so the real payment code runs. Patching `orders.charge` replaces the name the code actually uses. If `orders.py` instead did `import payments` and called `payments.charge(...)`, the lookup happens on the `payments` module at call time, so patching `payments.charge` works."],
  ["t", "When should you use mocks, and when fakes or real dependencies?", "Mocks (with autospec) are appropriate at system edges you do not own and where interactions matter: verifying that an email was sent with certain arguments, simulating error responses from an HTTP API, or forcing rare exceptions. Fakes (in-memory repositories, fake clocks, fake mailers recording messages) are better for your own interfaces: tests assert outcomes, survive refactors, and stay readable. Real dependencies (a real Postgres in a container, a real filesystem in tmp_path) belong in integration tests that verify the adapters themselves. Over-mocking produces tests that pass while the real integration is broken."],
  ["t", "How do you test asynchronous code?", "Use pytest-asyncio (mark tests with @pytest.mark.asyncio or set asyncio_mode = \"auto\") or anyio’s pytest plugin to run coroutine tests inside an event loop; async fixtures work the same way. Replace I/O with fakes or AsyncMock (assert_awaited_*), avoid real sleeps by injecting clocks or using short timeouts, and test cancellation and timeouts explicitly (asyncio.timeout around calls, task.cancel and expecting CancelledError). Also test concurrency behaviour (bounded concurrency with a semaphore) by instrumenting fakes to record maximum in-flight calls."],
  ["t", "How do you design code to be testable?", "Separate pure logic from side effects (functional core, imperative shell); inject dependencies (repositories, clients, clocks, random generators) through constructors or parameters instead of creating them inside; depend on small interfaces (Protocols) that fakes can implement; avoid global state and import-time side effects; keep functions small with clear inputs and outputs; and return values instead of printing. Testable code is usually better designed: lower coupling, explicit dependencies, and smaller units."],
  ["t", "What is property-based testing and when is it useful?", "Instead of hand-picked examples, you describe input strategies (`st.lists(st.integers())`) and properties that must always hold, and Hypothesis generates hundreds of inputs, including edge cases, and shrinks any failure to a minimal counterexample. Typical properties: round trips (decode(encode(x)) == x), invariants (sorted output is ordered and a permutation of the input), idempotence (normalise twice = once), equivalence with a simpler reference implementation (differential testing). It is especially useful for parsers, serialisers, data structures, and algorithms with large input spaces."],
  ["t", "How do you deal with flaky tests?", "First reproduce: run the test repeatedly (pytest --count or a loop), in random order (pytest-randomly), and in parallel (xdist) to expose order dependence and races. Common causes: shared mutable state between tests (globals, caches, database rows), reliance on wall-clock time or sleeps, unawaited tasks, network calls, dict/set ordering assumptions, and timezone/locale differences. Fix the root cause (isolation via fixtures, injected clocks, fakes, explicit waits on conditions). Quarantine with a tracking issue only as a temporary measure; do not hide flakiness with automatic retries."],
  ["t", "How do coverage and mutation testing complement each other?", "Coverage measures which lines and branches the tests execute; it finds untested code but cannot tell whether assertions are meaningful. Mutation testing (mutmut, cosmic-ray) introduces small changes to the code (flip a comparison, remove a call) and checks that some test fails; surviving mutants reveal weak assertions or missing cases. Use branch coverage as a gap-finder in CI (with sensible thresholds on changed code), and mutation testing periodically on critical modules to evaluate test quality."],
  ["t", "Describe a testing strategy for a service with a database and external APIs.", "Unit tests for domain logic and services with in-memory fakes (repositories, clocks, API clients) and parametrisation for business rules; integration tests for repositories against a real database (testcontainers or a CI service) with transactions rolled back per test; contract or recorded-HTTP tests (respx/vcrpy) for external API adapters, plus a small set of tests against sandbox environments; a few end-to-end tests for critical journeys. Run unit tests on every commit (fast, parallel), integration tests in CI, and keep test data builders/fixtures shared to make tests readable."],
  ["c", "Fake repository + service tests", "Implement `InMemoryUsers` (methods `add(user)`, `get(email)` returning dict or None, `all()` sorted by email) and `register(repo, email, clock)` that lowercases/strips the email, rejects duplicates (ValueError), stores `{\"email\", \"created\": clock()}` and returns it. The hidden tests exercise both with a fake clock.", `class InMemoryUsers:
    def __init__(self): self.rows = []
    def add(self, u): self.rows.append(u)

def register(repo, email, clock):
    u = {"email": email}
    repo.add(u)
    return u`, `repo = InMemoryUsers()
u = register(repo, "  Ada@X.io ", clock=lambda: 42)
assert u == {"email": "ada@x.io", "created": 42} and repo.get("ada@x.io") == u
try:
    register(repo, "ADA@x.io", clock=lambda: 43); raise AssertionError
except ValueError:
    pass
register(repo, "bo@x.io", clock=lambda: 50)
assert [r["email"] for r in repo.all()] == ["ada@x.io", "bo@x.io"] and repo.get("zz") is None`, `class InMemoryUsers:
    def __init__(self):
        self._rows = {}
    def add(self, user):
        self._rows[user["email"]] = user
    def get(self, email):
        return self._rows.get(email)
    def all(self):
        return [self._rows[k] for k in sorted(self._rows)]

def register(repo, email, clock):
    email = email.strip().lower()
    if repo.get(email) is not None:
        raise ValueError("already registered: " + email)
    user = {"email": email, "created": clock()}
    repo.add(user)
    return user`],
  ["c", "Test with mocks correctly", "Write `test_checkout()` that patches the payment gateway **where it is looked up** (`shop.gateway_charge`) with `autospec=True` returning \"ok\", calls `shop.checkout(cart_total=120)`, asserts it returns \"paid\" and that the charge was called once with `120` and `currency=\"INR\"`. Return the mock. (The modules are created for you in the starter.)", `import sys, types
from unittest import mock
gw = types.ModuleType("gw")
exec("def charge(amount, currency='INR'):\\n    raise RuntimeError('real charge!')", gw.__dict__)
sys.modules["gw"] = gw
shop = types.ModuleType("shop")
exec("from gw import charge as gateway_charge\\ndef checkout(cart_total):\\n    return 'paid' if gateway_charge(cart_total, currency='INR') == 'ok' else 'failed'", shop.__dict__)
sys.modules["shop"] = shop

def test_checkout():
    with mock.patch("gw.charge", return_value="ok") as m:
        assert shop.checkout(cart_total=120) == "paid"
        return m`, `m = test_checkout()
m.assert_called_once_with(120, currency="INR")
try:
    m(1, 2, 3, 4); raise AssertionError("autospec required")
except TypeError:
    pass
try:
    shop.checkout(1); raise AssertionError("patch must be undone")
except RuntimeError:
    pass`, `import sys, types
from unittest import mock
gw = types.ModuleType("gw")
exec("def charge(amount, currency='INR'):\\n    raise RuntimeError('real charge!')", gw.__dict__)
sys.modules["gw"] = gw
shop = types.ModuleType("shop")
exec("from gw import charge as gateway_charge\\ndef checkout(cart_total):\\n    return 'paid' if gateway_charge(cart_total, currency='INR') == 'ok' else 'failed'", shop.__dict__)
sys.modules["shop"] = shop

def test_checkout():
    with mock.patch("shop.gateway_charge", autospec=True, return_value="ok") as m:
        assert shop.checkout(cart_total=120) == "paid"
        m.assert_called_once_with(120, currency="INR")
        return m`],
  ["c", "Mini test runner with fixtures", "Write `run_tests(namespace)` that finds functions named `test_*` in the dict `namespace`, injects arguments by parameter name from functions named `fixture_<name>` in the same namespace (call the fixture per test; if it is a generator, use its yielded value and run teardown after the test), runs each test, and returns `{\"passed\": [...], \"failed\": [...]}` (names, sorted). AssertionError or any exception marks failure.", `def run_tests(namespace):
    passed = [n for n in namespace if n.startswith("test_")]
    return {"passed": sorted(passed), "failed": []}`, `log = []
def fixture_db():
    log.append("setup"); yield {"users": ["ada"]}; log.append("teardown")
def fixture_number(): return 41
def test_users(db): assert db["users"] == ["ada"]
def test_math(number): assert number + 1 == 42
def test_fails(db): assert db["users"] == []
def helper(): pass
r = run_tests({k: v for k, v in dict(globals()).items() if k.startswith(("test_", "fixture_", "helper"))})
assert r == {"passed": ["test_math", "test_users"], "failed": ["test_fails"]}, r
assert log == ["setup", "teardown", "setup", "teardown"], log`, `import inspect

def run_tests(namespace):
    passed, failed = [], []
    for name, fn in sorted(namespace.items()):
        if not (name.startswith("test_") and callable(fn)):
            continue
        teardowns, kwargs = [], {}
        try:
            for param in inspect.signature(fn).parameters:
                fixture = namespace["fixture_" + param]
                value = fixture()
                if inspect.isgenerator(value):
                    gen = value
                    value = next(gen)
                    teardowns.append(gen)
                kwargs[param] = value
            fn(**kwargs)
            passed.append(name)
        except Exception:
            failed.append(name)
        finally:
            for gen in reversed(teardowns):
                next(gen, None)
    return {"passed": sorted(passed), "failed": sorted(failed)}`],
],
/* == end testing-deep == */
};
