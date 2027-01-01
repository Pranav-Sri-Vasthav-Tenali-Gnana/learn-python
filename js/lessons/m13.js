import { lesson } from '../mk.js';
export default {
/* == import-system == */
'import-system': lesson({
  min: 36,
  learn: ["Explain what import does: finders, loaders, module objects and sys.modules","Know how sys.path is built and why scripts and -m behave differently","Use packages, __init__.py, namespace packages and relative imports correctly","Diagnose and fix circular imports","Use importlib for dynamic imports, reloads and lazy loading","Avoid import-time side effects and shadowing"],
  met: ["Input", "Operation", "Result"],
  boxes: [["stmt","import x","code","statement"],["cache","sys.modules","folder","cache: name → module"],["find","Finders","search","sys.meta_path / sys.path"],["load","Loader","gear","exec module code"],["mod","Module object","layers","namespace"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "What import does", h: "What happens behind this one line?", 
      p: ["`import json` looks simple but runs a precise algorithm (`importlib._bootstrap`): (1) look in **`sys.modules`**, the cache of already-imported modules; if found, just bind the name; (2) otherwise, for a dotted name, import the **parent package** first; (3) ask each **finder** on `sys.meta_path` for a **ModuleSpec** (where the module is and which loader can load it); (4) create the module object, **insert it into `sys.modules` before running it**; (5) the loader **executes the module’s code** in the module’s `__dict__`; (6) bind the name in the importing namespace.",
          "Two consequences matter every day. A module’s top-level code runs **once per process**, on first import; later imports are cheap dictionary lookups. And because the module is in `sys.modules` before its code finishes, a circular import sees a **partially initialised** module, which is the root of most circular-import errors. Keep these two sentences in mind, and nearly everything in this lesson follows from them."],
      c: ["key","Look in `sys.modules`, otherwise find, register, run the code and bind the name. The code runs once per process."], on: ["stmt"], o: {"mem":{"l":"What import does","c":["import json","not in sys.modules: find it and run it","the name json is bound"],"hl":[2]}},
      f: [["stmt","mem","good","not in sys.modules: find it and run it"]], note: "import json     # the second time: one look into a dict, no code runs", m: ["import json","not in sys.modules: find it and run it","the name json is bound"] },
    { tag: "CONCEPT", n: "sys.path", h: "Where does Python look for your module?", 
      p: ["The path-based finder walks `sys.path` in order: first the **directory of the script** being run (or the current directory for `-m`, `-c` and the REPL), then `PYTHONPATH` entries, then the standard library, then `site-packages` of the active environment (with `.pth` files adding more). The first match wins, which is why a file named `random.py` or `json.py` in your project **shadows** the standard library module and produces baffling errors like “module random has no attribute randint”.",
          "`python path/to/script.py` puts `path/to` on sys.path; `python -m package.module` puts the **current directory** on sys.path and runs the module with its package context, so relative imports work. That is the reason “it works with -m but not when I run the file” is such a common complaint. Print `sys.path` and `module.__file__` (or `importlib.util.find_spec(\"x\").origin`) whenever imports surprise you."],
      c: ["warn","Do not name a file like a module of the standard library. Your `random.py` comes first and covers the real one."], on: ["find"], o: {"mem":{"l":"sys.path","c":["import random","sys.path[0] is the folder of your script","your own random.py is found first"],"hl":[2]}},
      f: [["find","mem","good","sys.path[0] is the folder of your script"]], note: "python app/main.py → sys.path[0] = \"app\"      python -m app.main → sys.path[0] = the current folder", m: ["import random","sys.path[0] is the folder of your script","your own random.py is found first"] },
    { tag: "CONCEPT", n: "Packages", h: "What is __init__.py good for?", 
      p: ["A **package** is a module that can contain submodules; it has a `__path__` attribute listing where to find them. A **regular package** is a directory with `__init__.py`, which runs when the package is imported (keep it small: version, a few re-exports for a public API, `__all__`). A **namespace package** (PEP 420) has **no** `__init__.py` and can be spread across several directories (used by large organisations to split `company.*` across distributions), but it is slower to scan and easy to create by accident.",
          "Importing `pkg.sub.mod` imports `pkg`, then `pkg.sub`, then `pkg.sub.mod`, running each `__init__.py` on the way, and sets `mod` as an attribute of `pkg.sub`. Re-exporting in `__init__.py` (`from .client import Client`) gives users a stable short import path while you keep freedom to reorganise internal modules; `__all__` defines what `from pkg import *` exports and documents the public API."],
      c: ["key","A folder with `__init__.py` is a package, and the file runs on the first import. Keep it small and use it as the front door."], on: ["load"], o: {"mem":{"l":"Packages","c":["from mylib import Client","mylib/__init__.py runs","it has fetched Client from mylib/client.py"],"hl":[2]}},
      f: [["load","mem","good","mylib/__init__.py runs"]], note: "mylib/__init__.py:   from .client import Client      __all__ = [\"Client\"]", m: ["from mylib import Client","mylib/__init__.py runs","it has fetched Client from mylib/client.py"] },
    { tag: "CONCEPT", n: "Relative imports", h: "Why does it fail as soon as I start the file?", 
      p: ["Absolute: `from mylib.utils import slugify` (always clear, works anywhere). Relative: `from .utils import slugify`, `from ..core import Engine`, resolved against the importing module’s `__package__`. Relative imports only work inside a package that was imported as a package; running the file directly as a script (`python mylib/utils.py`) gives “attempted relative import with no known parent package” because `__package__` is empty.",
          "PEP 8 prefers absolute imports for clarity, with explicit relative imports acceptable within a package to avoid repeating long package names. Implicit relative imports (Python 2’s `import utils` meaning a sibling) no longer exist: in Python 3 `import utils` is always absolute. Run package code with `python -m mylib.utils` or through tests and entry points, never by path."],
      c: ["warn","`from .x import y` needs a package around it. So start with `python -m pkg.module`, not with the path of the file."], on: ["stmt"], o: {"mem":{"l":"Relative imports","c":["python mylib/utils.py","__package__ is empty","attempted relative import with no known parent package"],"hl":[2]}},
      f: [["stmt","mem","good","__package__ is empty"]], note: "python -m mylib.utils      # same file, but now it knows where it belongs", m: ["python mylib/utils.py","__package__ is empty","attempted relative import with no known parent package"] },
    { tag: "CONCEPT", n: "What a name holds", h: "import a or from a import x: does it matter?", 
      p: ["Both run the same module, but they bind different things. `import config` gives you the **module**, and `config.debug` looks the value up each time. `from config import debug` fetches the value **once** and binds it to a name of your own. If somebody later sets `config.debug = True`, you still see the old one. With functions and classes this hardly ever matters, because nobody replaces them. With settings that change at run time it does, and it produces errors that are hard to believe.",
          "This also explains a favourite in tests. The code says `from mailer import send`, the test replaces `mailer.send`, and the real mail goes out all the same. The code under test has its **own name** for the function, and this one must be replaced. So: values that change are read through the module, and with a mock you ask where the name is looked up. And do not write `from x import *`, because afterwards nobody knows where a name comes from, and a new version of x can cover one of yours."],
      c: ["key","`import a` holds the module and always sees the current value. `from a import x` holds the value from the moment of the import."], on: ["mod"], o: {"mem":{"l":"What a name holds","c":["from config import debug","config.debug = True","your debug is still False"],"hl":[2]}},
      f: [["mod","mem","good","config.debug = True"]], note: "import config      →      if config.debug: ...      # always up to date", m: ["from config import debug","config.debug = True","your debug is still False"] },
    { tag: "PROBLEM", n: "Circular imports", h: "Why is this name not there yet?", 
      p: ["`a.py` does `from b import helper`; `b.py` does `from a import Config`. Importing `a` starts running it, registers `a` in `sys.modules`, hits `from b import helper`, starts running `b`, which does `from a import Config`: `a` is in `sys.modules` but **only partially executed**, `Config` is not defined yet, and you get `ImportError: cannot import name Config from partially initialized module a (most likely due to a circular import)`.",
          "Note that `import a` (module import) followed by `a.Config` at **call time** often works, because by the time the function runs both modules are complete; `from a import Config` fails because it needs the attribute **during** import. Type-only imports cause many cycles in typed code (models referencing services and vice versa). So the circle often comes in with the annotations."],
      c: ["warn","In a circle one module gets to see the other half-finished. `from a import X` needs X at once, and it is not there yet."], bad: ["cache"], o: {"mem":{"l":"Circular imports","c":["a starts → from b import helper","b starts → from a import Config","a is registered but Config is missing: ImportError"],"hl":[2]}},
      f: [["cache","mem","bad","b starts → from a import Config"]], note: "ImportError: cannot import name 'Config' from partially initialized module 'a'", m: ["a starts → from b import helper","b starts → from a import Config","a is registered but Config is missing: ImportError"] },
    { tag: "SOLUTION", n: "Fixing cycles", h: "How do you get out of the circle?", 
      p: ["Best fix: **restructure**. A cycle usually means two modules share something that belongs in a third (move `Config` into `config.py` that both import) or that layers are mixed (domain importing from the web layer). Dependency direction should flow one way: `api → services → domain → utils`. Second: import the **module** instead of names (`import a` and use `a.Config` inside functions). Third: move the import **inside the function** that needs it (a local import runs at call time; acceptable for rarely used heavy or cyclic dependencies).",
          "For type annotations only, use `from typing import TYPE_CHECKING` and `if TYPE_CHECKING: from a import Config`, with `from __future__ import annotations` (or quoted annotations) so the name is never needed at runtime. Tools like `pydeps` or `import-linter` visualise and enforce layer rules in CI so cycles do not creep back. Since Python 3.14 the future import is no longer needed for this."],
      c: ["key","Move what both need into a third module. Only if that fails: import the module, or import inside the function, or `TYPE_CHECKING`."], on: ["cache"], o: {"mem":{"l":"Fixing cycles","c":["a ⇄ b","both need Config","a → config ← b, and no circle any more"],"hl":[2]}},
      f: [["cache","mem","good","both need Config"]], note: "if TYPE_CHECKING: from app.services import OrderService      # only the checker reads this", m: ["a ⇄ b","both need Config","a → config ← b, and no circle any more"] },
    { tag: "CONCEPT", n: "importlib", h: "What if the name is only known at run time?", 
      p: ["`importlib.import_module(\"plugins.\" + name)` imports by string (plugin loaders, settings like Django’s `INSTALLED_APPS`). `importlib.util.find_spec(name)` checks whether a module exists without importing it (optional dependencies). `importlib.util.spec_from_file_location(name, path)` + `module_from_spec` + `spec.loader.exec_module(module)` load a file from an arbitrary path. `importlib.reload(mod)` re-executes a module’s code in the **same** module object. The last one is what many tools do with a configuration file in Python.",
          "Reload is weaker than it looks: objects created from the old code (instances, functions imported elsewhere with `from mod import f`) keep pointing at the old definitions, so it is fine in a REPL and dangerous in an application. `importlib.metadata` reads installed distribution info: versions and **entry points**, the standard plugin-discovery mechanism (next lesson). The next lesson shows them."],
      c: ["key","`import_module` for a name as text, `find_spec` to ask politely, `reload` only when trying things out."], on: ["find"], o: {"mem":{"l":"importlib","c":["PLUGINS = [\"csv_export\"]","import_module(\"plugins.\" + name)","the module, as with an ordinary import"],"hl":[2]}},
      f: [["find","mem","good","import_module(\"plugins.\" + name)"]], note: "if importlib.util.find_spec(\"orjson\"): import orjson as json", m: ["PLUGINS = [\"csv_export\"]","import_module(\"plugins.\" + name)","the module, as with an ordinary import"] },
    { tag: "CONCEPT", n: "Lazy loading", h: "Why does my little tool take two seconds to start?", 
      p: ["Module top-level code runs at import, so heavy imports (pandas, torch, cloud SDKs) slow CLI start-up and serverless cold starts. Measure with `python -X importtime -c \"import app\" 2> times.txt` and sort by cumulative time. Fix with **local imports** inside rarely used functions, **module `__getattr__`** (PEP 562) to load attributes on first access, or `importlib.util.LazyLoader`.",
          "Also avoid **side effects** at import: opening database connections, reading config files, starting threads, network calls, or printing. They make imports slow, order-dependent and hard to test (just importing a module in a test connects to production?). Put such work in explicit functions (`create_app()`, `main()`) called by the entry point, and keep module level to definitions and constants."],
      c: ["warn","No connections, threads or files at import. Measure with `-X importtime`, and load heavy things only when you need them."], bad: ["mod"], o: {"mem":{"l":"Lazy loading","c":["app --help","import pandas at the very top","two seconds for a text of ten lines"],"hl":[2]}},
      f: [["mod","mem","bad","import pandas at the very top"]], note: "python -X importtime -c \"import app\" 2> times.txt", m: ["app --help","import pandas at the very top","two seconds for a text of ten lines"] },
    { tag: "VERSION", n: "lazy import", h: "Can Python do that by itself?", v: "Python 3.15", 
      p: ["Since Python 3.15 it can. With `lazy import pandas as pd` (PEP 810) the name is bound at once, but the module is **loaded only when somebody uses it**. The same goes for `lazy from json import dumps`. So the import may stay at the top of the file, where everybody looks for it, and a run that never needs pandas does not pay for it. It is allowed only at the level of the module, not inside functions or classes, and not with a star.",
          "The price: an error appears **later**. If the package is missing, the `ImportError` comes not at the start but at the first use, perhaps days later in production. The message names both places. Modules that do something when loaded, such as registering a plugin, must not be lazy, otherwise it never happens. Programs that also have to run on older versions stay with the import inside the function. The lesson “Import Hooks & Lazy Imports” in the module “CPython from the Inside” shows what goes on inside."],
      c: ["key","3.15: `lazy import x` loads at the first use. Good for heavy modules, wrong for those that register something."], on: ["stmt"], o: {"mem":{"l":"lazy import","c":["lazy import pandas as pd","pd.read_csv(…) is called","only now pandas is loaded"],"hl":[2]}},
      f: [["stmt","mem","good","pd.read_csv(…) is called"]], note: "lazy import pandas as pd        # 3.15, only at module level", m: ["lazy import pandas as pd","pd.read_csv(…) is called","only now pandas is loaded"] },
    { tag: "PROBLEM", n: "Finding errors", h: "“Module not found”, but I installed it!", 
      p: ["There are four usual reasons, and you can check them in one minute. First: **the wrong Python**. `pip` belongs to one interpreter, your program runs with another; `python -m pip install x` always hits the right one, and `sys.executable` tells you which one is running. Second: **another folder**. Print `sys.path` and see whether the folder with your package is in it. Third: the package is **called differently** from its module: you install `pillow` and import `PIL`, or `python-dateutil` and `dateutil`.",
          "Fourth: something **covers** the module. Then it is found, but the wrong one: `module 'random' has no attribute 'randint'`. Look at `random.__file__`, and you see your own file. Since 3.13 the message points this out by itself. If nothing of this helps, `python -v -c \"import x\"` shows each step of the search. What you should not do is `sys.path.append(\"../..\")` in the code. It hides the cause, depends on the folder in which you start, and breaks on the next computer. Install your project with `pip install -e .` instead."],
      c: ["key","Ask `sys.executable`, `sys.path` and `module.__file__`. In nine out of ten cases one of the three shows the reason."], on: ["find"], o: {"mem":{"l":"Finding errors","c":["ModuleNotFoundError: No module named 'PIL'","sys.executable is another Python than pip’s","python -m pip install pillow"],"hl":[2]}},
      f: [["find","mem","good","sys.executable is another Python than pip’s"]], note: "python -c \"import sys, random; print(sys.executable, random.__file__)\"", m: ["ModuleNotFoundError: No module named 'PIL'","sys.executable is another Python than pip’s","python -m pip install pillow"] },
    { tag: "CASE", n: "Hooks", h: "How does pytest get at the values in an assert?", 
      p: ["`sys.meta_path` is a list of finder objects; adding your own lets you import from anywhere: zip files (zipimport is built in), encrypted bundles, databases, URLs (dangerous), or generated code. A finder implements `find_spec(fullname, path, target)` returning a `ModuleSpec` with a loader whose `exec_module(module)` fills the module. Pytest uses an import hook to **rewrite assert statements** in test files so failures show detailed diffs.",
          "Other real uses: `six.moves`-style aliasing, lazy module proxies, coverage tools, frozen applications (PyInstaller bundles a custom importer), and the editable-install mechanism of modern build backends. You will rarely write one, but knowing they exist explains pytest’s magic asserts and how tools intercept imports. And when something strange happens during an import, you know where to look."],
      c: ["key","`sys.meta_path` is a list of finders, and you can add one. Pytest rewrites your asserts in this way while loading."], on: ["load"], o: {"mem":{"l":"Hooks","c":["import test_cart","the finder of pytest takes over","assert 3 == 4 also shows both values"],"hl":[2]}},
      f: [["load","mem","good","the finder of pytest takes over"]], note: "class Finder: def find_spec(self, name, path, target=None): ...      sys.meta_path.insert(0, Finder())", m: ["import test_cart","the finder of pytest takes over","assert 3 == 4 also shows both values"] },
    { tag: "INTERVIEW", n: "Interview angle", h: "“What happens if you import a module twice?”", 
      p: ["“What happens when you import a module twice?” The second import hits `sys.modules`; code runs once. “What is `if __name__ == \"__main__\":` for?” The module’s `__name__` is `\"__main__\"` when run as a script and the module name when imported; the guard keeps script-only code (and multiprocessing spawn children) from running on import. “How do you fix a circular import?” Move what both need into a third module, and explain why the circle fails at all: one module is registered but not yet finished.",
          "“Why does mocking `module.func` sometimes not work?” Because the code under test did `from module import func` and holds its own reference . “What is `__all__`?” The list of public names exported by `import *` and a documentation of the API. “Absolute or relative imports?” Absolute by default; relative within a package when it improves readability."],
      c: ["key","Runs once, then comes from `sys.modules`. `__name__` is `\"__main__\"` only in the file that was started."], on: ["stmt"], o: {"mem":{"l":"Interview angle","c":["started directly","__name__ == \"__main__\"","main() runs; on import it does not"],"hl":[2]}},
      f: [["stmt","mem","good","__name__ == \"__main__\""]], note: "if __name__ == \"__main__\": main()", m: ["started directly","__name__ == \"__main__\"","main() runs; on import it does not"] },
    { tag: "RECAP", n: "Recap", h: "What do you take along?", 
      p: ["An import is a look into a dict, and only if nothing is there does the work begin: search, register, run, bind. From this follows all the rest. The code of a module runs once, so a module is a good place for things that exist once. It is registered before it is finished, so a circle shows half a module. It is searched for in the order of `sys.path`, so a file with the wrong name covers the real one.",
          "In daily work four habits are enough. Start packages with `python -m`, and install your project with `pip install -e .` instead of bending `sys.path`. Let dependencies go in one direction only. Do nothing in a module but define things, and do the work in functions. And if an import surprises you, ask `module.__file__` before you guess. Next comes how to make a package out of this that others can install."],
      c: ["key","Once per process, in the order of `sys.path`, registered before it is finished. Three facts explain nearly every error."], on: ["cache"], o: {"mem":{"l":"Recap","c":["import x","sys.modules, otherwise sys.path","one module object for everybody"],"hl":[2]}},
      f: [["cache","mem","good","sys.modules, otherwise sys.path"]], note: "Know where Python looks and what runs when.", m: ["import x","sys.modules, otherwise sys.path","one module object for everybody"],
      table: [["Concept","Detail"],["sys.modules","cache; code runs once per process"],["sys.path","script dir/cwd, PYTHONPATH, stdlib, site-packages"],["Package","__init__.py runs on import; __path__"],["Relative import","needs package context (-m)"],["Cycles","partial module; extract shared code, TYPE_CHECKING"],["importlib","import_module, find_spec, reload, metadata"],["Import time","no side effects; -X importtime; lazy loading"],["from x import y","value from the moment of the import; module.y is always current"],["lazy import (3.15)","loads at the first use; errors come later as well"]] },
  ],
  code: { title: 'PYTHON', name: "main.py", src: `import importlib, importlib.util, os, sys, tempfile

root = tempfile.mkdtemp()
files = {
    "__init__.py": "print('  running shop/__init__.py')\\nfrom .money import fmt\\n",
    "money.py": "print('  running shop/money.py')\\ndef fmt(x): return f'{x:,.2f} €'\\n",
    "a.py": "from shop.b import helper\\nCONFIG = 1\\n",
    "b.py": "from shop.a import CONFIG\\ndef helper(): return CONFIG\\n",
    "c.py": "import shop.d\\nCONFIG = 1\\ndef use(): return shop.d.helper()\\n",
    "d.py": "import shop.c\\ndef helper(): return shop.c.CONFIG + 1\\n",
    "settings.py": "debug = False\\n",
}
os.makedirs(os.path.join(root, "shop"))
for name, text in files.items():
    with open(os.path.join(root, "shop", name), "w", encoding="utf-8") as f: f.write(text)
sys.path.insert(0, root)

print("first import:")
import shop
print("second import:")
import shop
print(shop.fmt(1234.5), "| registered:", sorted(m for m in sys.modules if m.startswith("shop")))

try: import shop.a                                        # from ... import in a circle
except ImportError as e: print("circle:", str(e).split(" (")[0])
import shop.c                                              # the same circle, but with whole modules
print("whole modules:", shop.c.use(), "| after the failure a is gone:", "shop.a" not in sys.modules)

from shop.settings import debug
import shop.settings
shop.settings.debug = True
print("my name:", debug, "| through the module:", shop.settings.debug)

old = shop.fmt
importlib.reload(shop.money)
print("after reload the old function is the new one:", old is shop.money.fmt)
print("json there?", importlib.util.find_spec("json") is not None, "| nope there?", importlib.util.find_spec("no_such_module"))`, out: `first import:
  running shop/__init__.py
  running shop/money.py
second import:
1,234.50 € | registered: ['shop', 'shop.money']
circle: cannot import name 'CONFIG' from partially initialized module 'shop.a'
whole modules: 2 | after the failure a is gone: True
my name: False | through the module: True
  running shop/money.py
after reload the old function is the new one: False
json there? True | nope there? None
` },
  codes: [{ title: 'PYTHON', name: "lazy.py", src: `import importlib, importlib.abc, importlib.util, sys, types

shop = types.ModuleType("shop")                           # module __getattr__ (PEP 562)
def load(name):
    if name != "reports": raise AttributeError(f"module 'shop' has no attribute {name!r}")
    print("  loading the heavy part now")
    shop.reports = types.SimpleNamespace(total=lambda xs: sum(xs))
    return shop.reports
shop.__getattr__ = load
sys.modules["shop"] = shop
import shop
print("imported, nothing loaded yet")
print(shop.reports.total([1, 2, 3]), shop.reports.total([4]))      # loads once, then it is an attribute
try: shop.nope
except AttributeError as e: print(e)

def lazy(name):                                            # the whole module at the first use
    spec = importlib.util.find_spec(name)
    spec.loader = importlib.util.LazyLoader(spec.loader)
    module = importlib.util.module_from_spec(spec)
    sys.modules[name] = module
    spec.loader.exec_module(module)
    return module
sys.modules.pop("colorsys", None)
c = lazy("colorsys")
print("loaded before use:", "rgb_to_hsv" in object.__getattribute__(c, "__dict__"))
print(c.rgb_to_hsv(1, 0, 0), "loaded after use:", "rgb_to_hsv" in vars(c))`, out: `imported, nothing loaded yet
  loading the heavy part now
6 4
module 'shop' has no attribute 'nope'
loaded before use: False
(0.0, 1.0, 1) loaded after use: True
` }, { title: 'PYTHON', name: "hook.py", src: `import importlib, importlib.abc, importlib.util, sys

TEXTS = {"greetings": "hello = 'Good morning'", "greetings_de": "hello = 'Guten Morgen'"}
class FromDict(importlib.abc.MetaPathFinder, importlib.abc.Loader):
    def find_spec(self, name, path, target=None):
        asked.append(name)
        if name in TEXTS: return importlib.util.spec_from_loader(name, self)
    def exec_module(self, module): exec(TEXTS[module.__name__], module.__dict__)

asked = []
sys.meta_path.insert(0, FromDict())                       # from now on it is asked first
import greetings, greetings_de
import greetings                                           # comes from sys.modules: nobody is asked
print(greetings.hello, "|", greetings_de.hello, "|", asked)
print(type(greetings.__loader__).__name__, greetings.__spec__.name)
try: import greetings_fr
except ModuleNotFoundError as e: print(e)
for lang in ("de", "fr"):                                  # names that come from a setting
    name = f"greetings_{lang}"
    print(lang, importlib.import_module(name).hello if name in TEXTS else "not available")
sys.meta_path.pop(0)`, out: `Good morning | Guten Morgen | ['greetings', 'greetings_de']
FromDict greetings
No module named 'greetings_fr'
de Guten Morgen
fr not available
` }],
  quiz: [["What makes a second import of the same module cheap?",[".pyc files","The sys.modules cache","The GIL"],1,"Module code runs once per process."],["python pkg/mod.py fails on \"from .x import y\" because…",["x is missing","there is no package context (__package__ empty)","the GIL"],1,"Run it with python -m pkg.mod."],["Cleanest way to import a class only for type hints in a cycle?",["import inside every function","if TYPE_CHECKING: from a import X","importlib.reload"],1,"The import never runs at runtime."]],
  cheat: ["Order: `sys.modules` → parent package → finders → register → run the code → bind the name. Once per process.","`python app/main.py`: `sys.path[0]` = app. `python -m app.main`: the current folder, and relative imports work.","`import a` always sees the current value of `a.x`. `from a import x` keeps the one from the moment of the import.","Circle: move the common part to a third module. Else `import a`, an import in the function, or `if TYPE_CHECKING:`.","Name as text: `importlib.import_module(n)`. Is it there? `importlib.util.find_spec(n)` or None.","Slow start: `python -X importtime`. Cure: import in the function, module `__getattr__`, 3.15: `lazy import x`.","Not found? `sys.executable`, `sys.path`, `module.__file__`, and `python -m pip install …`.","Only define things at module level. The work begins under `if __name__ == \"__main__\":`."],
}),
/* == end import-system == */
/* == testing-deep == */
'testing-deep': lesson({
  min: 36,
  learn: ["Write clear pytest tests with plain asserts and good structure","Use fixtures with scopes, yield-teardown and composition","Parametrize tests and generate edge cases","Mock where the name is looked up, with autospec, and prefer fakes","Test exceptions, logs, time and async code","Design a test suite: pyramid, coverage, speed and flakiness"],
  met: ["Input", "Operation", "Result"],
  boxes: [["test","Test function","check","arrange-act-assert"],["fix","Fixtures","gear","setup + teardown"],["par","parametrize","grid","many cases"],["mock","Mocks / fakes","shield","replace dependencies"],["sut","Code under test","code","the unit"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Why pytest", h: "What does a good test look like?", 
      p: ["pytest discovers files named `test_*.py`, functions named `test_*` and classes named `Test*`, and runs them. Tests are plain functions with plain `assert`: `assert total([1, 2]) == 3`. Thanks to **assertion rewriting** (an import hook), a failing assert shows both sides and a diff of lists, dicts and strings, so you never need `assertEqual` helpers. It also runs `unittest` tests unchanged, which eases migrations.",
          "Structure each test as **Arrange, Act, Assert**: set up inputs, call the code once, check outcomes. One behaviour per test, a descriptive name (`test_discount_not_applied_below_minimum`), and no logic (loops, ifs) in the test body: if you need variations, parametrize. Run with `pytest -q`, `-x` (stop at first failure), `-k pattern` (select by name), `--lf` (last failed), `-vv` for full diffs."],
      c: ["key","Prepare, call once, check. One behaviour per test, a name that says it, and an ordinary `assert`."], on: ["test"], o: {"mem":{"l":"Why pytest","c":["cart with 10 and 5","cart.total()","assert result == 15"],"hl":[2]}},
      f: [["test","mem","good","cart.total()"]], note: "def test_discount_not_applied_below_minimum(): ...      pytest -x --lf", m: ["cart with 10 and 5","cart.total()","assert result == 15"] },
    { tag: "CONCEPT", n: "Fixtures", h: "Who prepares things, and who tidies up?", 
      p: ["A **fixture** is a function decorated with `@pytest.fixture` that provides a value; tests request it by **parameter name** (introspection from module “Metaprogramming”). Fixtures can use other fixtures, so setup composes: `db` → `repo(db)` → `service(repo, clock)`. With `yield`, the code after the yield is **teardown**, run even if the test fails: `conn = connect(); yield conn; conn.close()`. Put shared fixtures in `conftest.py`, which pytest loads automatically for its directory and below.",
          "**Scopes** control reuse: `function` (default, fresh per test), `class`, `module`, `package`, `session` (once per run, for expensive things like starting a database container). Wider scope is faster but risks shared state between tests; combine a session-scoped database with a function-scoped transaction that rolls back after each test. Built-in fixtures include `tmp_path`, `monkeypatch`, `capsys`, `caplog`, and `request`."],
      c: ["key","A fixture is ordered by the name of the parameter. Before `yield` it prepares, after it it tidies up, even after a failure."], on: ["fix"], o: {"mem":{"l":"Fixtures","c":["def test_save(repo)","pytest looks for the fixture repo and runs it up to yield","after the test: repo.close()"],"hl":[2]}},
      f: [["fix","mem","good","pytest looks for the fixture repo and runs it up to yield"]], note: "@pytest.fixture  def repo(tmp_path): r = Repo(tmp_path / \"db\"); yield r; r.close()", m: ["def test_save(repo)","pytest looks for the fixture repo and runs it up to yield","after the test: repo.close()"] },
    { tag: "CONCEPT", n: "parametrize", h: "Ten cases: ten tests or a loop?", 
      p: ["`@pytest.mark.parametrize(\"raw, expected\", [(\"10\", 10), (\" 7 \", 7), (\"-3\", -3)])` runs the test once per tuple, each reported separately (`test_parse[10-10]`). Use `pytest.param(..., id=\"negative\")` for readable ids and `marks=pytest.mark.xfail` for known bugs. Stacking two parametrize decorators gives the cartesian product. Fixtures can be parametrized too (`params=[\"sqlite\", \"postgres\"]`), running every dependent test against each backend. One case that fails does not stop the others.",
          "Good parameter tables cover **boundaries and equivalence classes**: empty input, one element, the maximum, just over the maximum, negative, unicode, None. For wide input spaces, **property-based testing** with Hypothesis generates hundreds of inputs from strategies (`@given(st.lists(st.integers()))`) and shrinks failures to minimal examples; invariants like `decode(encode(x)) == x` or “sorting is idempotent” catch bugs nobody thought to write a case for."],
      c: ["key","A table instead of a loop: each row is a test of its own. Put the limits into it: 0, 1, the maximum, one more."], on: ["par"], o: {"mem":{"l":"parametrize","c":["1 to 100 are allowed","rows: 0, 1, 100, 101","four tests, and exactly the limits are checked"],"hl":[2]}},
      f: [["par","mem","good","rows: 0, 1, 100, 101"]], note: "@pytest.mark.parametrize(\"qty, ok\", [(0, False), (1, True), (100, True), (101, False)])", m: ["1 to 100 are allowed","rows: 0, 1, 100, 101","four tests, and exactly the limits are checked"] },
    { tag: "CONCEPT", n: "Reading a failure", h: "Red! What does pytest want to tell me?", 
      p: ["A failed test is a message, and pytest writes it in a fixed order. At the top stands the test with its line, marked by `>`. Below it come the lines with **E**, and there is the heart of it: what was expected, what came, and for lists and dicts also **where the first difference is**. At the very bottom is a short summary with one line per failure. Read from the bottom up: first which tests, then the E lines, and only then the code.",
          "You can help the message. `assert is_valid(order)` only says “False is not true”, whereas `assert errors(order) == []` shows the errors straight away. So compare values instead of asking for true or false. `--lf` runs only the ones that failed last time, `-x` stops at the first, and `--pdb` opens the debugger at the spot. And if a test has never been red, you do not know whether it can fail at all. Break the code on purpose once and look."],
      c: ["key","The lines with E say what came and what was expected. Compare values, then the message explains itself."], on: ["test"], o: {"mem":{"l":"Reading a failure","c":["assert errors(order) == []","E  assert ['qty too small'] == []","you know the reason without a debugger"],"hl":[2]}},
      f: [["test","mem","good","E  assert ['qty too small'] == []"]], note: "pytest --lf -x --pdb      # only the last failures, stop at the first, open the debugger", m: ["assert errors(order) == []","E  assert ['qty too small'] == []","you know the reason without a debugger"] },
    { tag: "PROBLEM", n: "Patching the wrong place", h: "I replaced it. Why does the real one run?", 
      p: ["`services.py` does `from payments import charge` and calls `charge(...)`. A test patches `payments.charge` and the real function still runs. Why? `from payments import charge` copied a **reference** into the `services` module namespace at import time; `services.charge` still points at the original function, and patching `payments.charge` only rebinds the name in `payments`. This is the single most common mocking bug.",
          "The rule: **patch where the name is looked up**, i.e. `mock.patch(\"services.charge\")`. If `services` did `import payments` and called `payments.charge(...)`, then patching `payments.charge` works, because the lookup happens through the `payments` module at call time. Understanding the import system (previous lessons) makes this obvious. You replace a name, not a function, and every module has its own names."],
      c: ["warn","Replace the name where it is **used**. With `from X import f` in module M this is `\"M.f\"`, not `\"X.f\"`."], bad: ["mock"], o: {"mem":{"l":"Patching the wrong place","c":["services: from payments import charge","patch(\"payments.charge\")","services.charge is still the real one"],"hl":[2]}},
      f: [["mock","mem","bad","patch(\"payments.charge\")"]], note: "mock.patch(\"services.charge\")      # not \"payments.charge\"", m: ["services: from payments import charge","patch(\"payments.charge\")","services.charge is still the real one"] },
    { tag: "SOLUTION", n: "Mocking well", h: "What do you replace, and with what?", 
      p: ["Use `mock.patch(\"services.charge\", autospec=True)` (or `create_autospec`): the mock copies the real signature, so calling it with wrong arguments fails, and asserting non-existent methods (`assert_called_onse`) raises instead of passing silently. Check interactions with `m.assert_called_once_with(amount=100)` and `call_args`. pytest’s `monkeypatch.setattr(services, \"charge\", fake)` and `monkeypatch.setenv` undo automatically after the test. Without `autospec` a mock agrees to everything, even to calls that the real function would refuse.",
          "Prefer **fakes** (small working in-memory implementations: `InMemoryRepo`, `FakeClock`, `FakeEmailSender` collecting sent messages) over deep mocks for your own abstractions: tests assert on **outcomes** (“an email to ada was recorded”) instead of call sequences, and they do not break on refactors. Mock at the **edges** you do not own (HTTP via `respx`/`responses`, time via `freezegun`/`time-machine`), and design code with injectable dependencies so fakes are easy to pass in."],
      c: ["key","`autospec=True` always. For your own interfaces a small fake, for foreign ones a mock at the very edge."], on: ["mock"], o: {"mem":{"l":"Mocking well","c":["checkout(cart, mailer=FakeMailer())","the fake notes what is sent","assert mail.sent == [(\"ada@x.io\", \"Receipt\")]"],"hl":[2]}},
      f: [["mock","mem","good","the fake notes what is sent"]], note: "class FakeMailer: def __init__(self): self.sent = []  def send(self, to, text): self.sent.append((to, text))", m: ["checkout(cart, mailer=FakeMailer())","the fake notes what is sent","assert mail.sent == [(\"ada@x.io\", \"Receipt\")]"] },
    { tag: "CONCEPT", n: "Exceptions & logs", h: "How do you test that something goes wrong?", 
      p: ["`with pytest.raises(ValueError, match=\"must be positive\"):` asserts an exception and checks its message with a regex; the context manager returns `excinfo` for further checks (`excinfo.value.code`). `pytest.raises(ExceptionGroup)` plus `excinfo.group_contains(...)` handles groups; `pytest.warns(DeprecationWarning)` checks warnings. `caplog` captures log records (`assert \"retrying\" in caplog.text`, or inspect `caplog.records` levels), `capsys` captures stdout/stderr. In the `with` block there should be only the one line that is meant to fail.",
          "Test the **unhappy paths** as carefully as the happy ones: invalid input, timeouts, partial failures, retries exhausted. Many production incidents live in error-handling code that never ran in tests. Also assert that logs contain the context you will need at 3 a.m. (ids, attempt numbers), not just that “something was logged”. That is where a test pays for itself."],
      c: ["key","`pytest.raises(Error, match=\"…\")` around a single line. `caplog` for logs, `capsys` for output."], on: ["sut"], o: {"mem":{"l":"Exceptions & logs","c":["Order(qty=0)","pytest.raises(ValueError, match=\"qty\")","green only if exactly this error comes"],"hl":[2]}},
      f: [["sut","mem","good","pytest.raises(ValueError, match=\"qty\")"]], note: "with pytest.raises(ValueError, match=\"qty must be >= 1\"): Order(qty=0)", m: ["Order(qty=0)","pytest.raises(ValueError, match=\"qty\")","green only if exactly this error comes"] },
    { tag: "CONCEPT", n: "Time & async", h: "How do you test “after 30 minutes”?", 
      p: ["Code that calls `datetime.now()` or `time.time()` directly is hard to test; inject a clock (`now: Callable[[], datetime] = datetime.now`) or freeze time with `time-machine`/`freezegun`. Same for randomness: inject a `random.Random(seed)`. For async code, `pytest-asyncio` (`@pytest.mark.asyncio` or `asyncio_mode = \"auto\"`) or `anyio`’s plugin run coroutine tests in a loop; async fixtures work the same way. Never use real `sleep` to “wait for” something; await the event or use fake timers.",
          "Determinism is the goal: a test that depends on the wall clock, network, ordering of dict iteration across processes, or thread timing will eventually flake. Flaky tests destroy trust in the suite; quarantine and fix them quickly rather than adding retries. A test that is red now and then is soon ignored, also on the day when it is right."],
      c: ["warn","Do not wait, but turn the clock: pass it in or freeze it. The same for chance: `random.Random(42)`."], on: ["sut"], o: {"mem":{"l":"Time & async","c":["Token(clock, ttl=1800)","clock.advance(1800)","token.expired() is True, after a microsecond"],"hl":[2]}},
      f: [["sut","mem","good","clock.advance(1800)"]], note: "def __init__(self, clock=time.monotonic): self.clock = clock", m: ["Token(clock, ttl=1800)","clock.advance(1800)","token.expired() is True, after a microsecond"] },
    { tag: "PROBLEM", n: "Isolation", h: "Alone it is green, together it is red. Why?", 
      p: ["Because tests influence each other. One leaves something behind, the next one finds it. The usual places: a **list or dict at module level**, a cache (`lru_cache`), an environment variable, a file in the working directory, rows in the database. Or a fixture with `scope=\"session\"` that somebody has changed. The reverse is nastier: a test is green only **because** another one ran before it. Then it breaks as soon as you start it alone or run the suite in parallel.",
          "To find it, change the order. `pytest path::test_name` runs one alone, and the plugin `pytest-randomly` shuffles them each time. To avoid it, each test makes its own things: `tmp_path` for files, `monkeypatch` for variables and attributes, a transaction with rollback for the database, and `cache_clear()` in a fixture with `autouse=True`. Wide scopes only for things that nobody changes. It costs a few milliseconds and saves you whole afternoons."],
      c: ["warn","No test may need another one or disturb it. Make everything new that could be changed, and shuffle the order."], bad: ["fix"], o: {"mem":{"l":"Isolation","c":["test_a: CART.append(\"x\")","test_b: assert CART == []","red, but only after test_a"],"hl":[2]}},
      f: [["fix","mem","bad","test_b: assert CART == []"]], note: "@pytest.fixture(autouse=True)  def clean(): yield; rates.cache_clear()", m: ["test_a: CART.append(\"x\")","test_b: assert CART == []","red, but only after test_a"] },
    { tag: "CONCEPT", n: "Suite design", h: "How many tests, and of which kind?", 
      p: ["The **test pyramid**: many fast unit tests (pure logic, fakes), fewer integration tests that use **real** infrastructure (a real Postgres in Docker via testcontainers, not SQLite pretending to be Postgres), and a handful of end-to-end tests of critical user journeys. Integration tests catch what mocks hide: SQL mistakes, migrations, serialisation, transaction behaviour. For this you accept that they run longer.",
          "**Coverage** (`pytest --cov=mypkg --cov-branch`) shows untested lines and branches; use it to find gaps, not as a target to game (100% coverage with weak asserts proves nothing). Keep the suite fast (parallelise with `pytest-xdist -n auto`), mark slow tests (`@pytest.mark.slow`) and run them in a separate CI stage. Mutation testing (mutmut) measures whether tests actually detect changes."],
      c: ["key","Many small ones, some with the real database, a few through everything. Coverage shows gaps, not quality."], on: ["test"], o: {"mem":{"l":"Suite design","c":["800 unit tests, 60 with Postgres, 5 in the browser","quick first, slow afterwards","an answer after one minute"],"hl":[2]}},
      f: [["test","mem","good","quick first, slow afterwards"]], note: "pytest -n auto --cov=shopkit --cov-branch -m \"not slow\"", m: ["800 unit tests, 60 with Postgres, 5 in the browser","quick first, slow afterwards","an answer after one minute"] },
    { tag: "CASE", n: "Testable design", h: "This function needs five mocks. What is wrong with it?", 
      p: ["Hard-to-test code is usually badly designed code: a function that reads config, opens a connection, calls an API, computes a price and writes a file has five reasons to change and needs five mocks. Split it: a **pure core** (compute the price from data) tested with plain asserts and parametrize, and a thin **shell** that does I/O, tested with a few integration tests (“functional core, imperative shell”). Pass dependencies in (constructor or parameters) instead of importing them inside.",
          "The program `main.py` shows this with a `PriceService` that gets its rates and its clock handed in. The tests need no patching, two small fakes are enough. In `mini_pytest.py` you see how fixtures work inside, in thirty lines. And `real_pytest.py` lets the real pytest loose on a file with a mistake, so that you can read its message."],
      c: ["key","Calculation in the middle without any I/O, I/O at the edge, dependencies handed in. Then hardly anything needs to be replaced."], on: ["sut"], o: {"mem":{"l":"Testable design","c":["one function: file, network, price, mail","price(cart, rates, day) is pure","a table of cases, no mock"],"hl":[2]}},
      f: [["sut","mem","good","price(cart, rates, day) is pure"]], note: "class PriceService: def __init__(self, rates, clock): ...", m: ["one function: file, network, price, mail","price(cart, rates, day) is pure","a table of cases, no mock"] },
    { tag: "CASE", n: "A bug becomes a test", h: "A customer reports an error. What do you do first?", 
      p: ["Not repair it, but **write a test that shows it**. It has to be red, and for the right reason. Only then do you change the code until it is green. This order has three advantages. You have understood the error, otherwise you could not write the test. You notice when you are finished. And the error cannot come back unnoticed. Make the case as small as possible: not the customer’s whole order, but the one line with quantity 0.",
          "Then look one step further. Are there relatives: quantity −1, empty, far too many? They go into the same table. And ask why no test caught it. Mostly the case was simply forgotten, and then you are finished. Sometimes the place could not be reached without five mocks, and then the code wants to be cut differently. The name of the test should say what holds, not the number of the ticket: `test_empty_cart_costs_nothing`, and the ticket goes in a comment."],
      c: ["key","First a red test for the error, then the repair. So it is understood, finished and gone for good."], on: ["test"], o: {"mem":{"l":"A bug becomes a test","c":["“Empty cart: 500”","test_empty_cart_costs_nothing is red","repair, green, and it stays that way"],"hl":[2]}},
      f: [["test","mem","good","test_empty_cart_costs_nothing is red"]], note: "def test_empty_cart_costs_nothing():  assert total([]) == 0      # ticket 4711", m: ["“Empty cart: 500”","test_empty_cart_costs_nothing is red","repair, green, and it stays that way"] },
    { tag: "INTERVIEW", n: "Interview angle", h: "“Mock, stub or fake?”", 
      p: ["“Mock vs stub vs fake?” A stub returns canned answers, a mock also records and verifies interactions, a fake is a lightweight working implementation. “Why did my patch not apply?” Patched where defined instead of where looked up. “How do you test code that calls an external API?” Inject the client and use a fake, or intercept HTTP with respx/responses; add a contract or integration test against a sandbox.",
          "“What makes a good unit test?” Fast, deterministic, independent of order, tests behaviour not implementation, one reason to fail, readable as documentation. “How do you handle a flaky test?” Reproduce (run in a loop, random order with pytest-randomly), find the shared state or timing dependency, fix it; do not paper over with retries. A repetition only hides the error."],
      c: ["key","Stub: fixed answers. Mock: checks the calls. Fake: really works, only in a small way. A good test is quick, repeatable and looks at the result."], on: ["mock"], o: {"mem":{"l":"Interview angle","c":["“My patch has no effect”","where is the name looked up?","patch it there, with autospec"],"hl":[2]}},
      f: [["mock","mem","good","where is the name looked up?"]], note: "pytest -p randomly tests/test_flaky.py      # shuffle until the dependency shows itself", m: ["“My patch has no effect”","where is the name looked up?","patch it there, with autospec"] },
    { tag: "RECAP", n: "Recap", h: "What do you take along?", 
      p: ["A test prepares something, calls it once and checks the result. Fixtures take over preparing and tidying up, a table takes over the many cases, and the lines with E tell you what was different. If you must replace something, then do it where the name is used, with the real signature, and best of all with a small fake that you hand in. And a test that cannot fail is worth nothing, so look at it once in red.",
          "Good tests come from good cuts. If the calculation is pure and the I/O is at the edge, most tests need no replacement at all. Keep them quick and independent of each other, so that everybody runs them gladly. When an error is reported, a red test comes first. Who wants to know more about property tests, contracts and mutation finds it in the module “Testing in Depth”. Next come the capstones, where all this is needed at once."],
      c: ["key","Prepare, call, check. Independent of each other, quick, and seen once in red."], on: ["test"], o: {"mem":{"l":"Recap","c":["change something","pytest, one minute","you know whether it still holds"],"hl":[2]}},
      f: [["test","mem","good","pytest, one minute"]], note: "Fast, deterministic, behavioural tests.", m: ["change something","pytest, one minute","you know whether it still holds"],
      table: [["Tool","Use"],["assert + rewriting","plain checks with rich diffs"],["fixtures (yield, scope, conftest)","composable setup/teardown"],["parametrize / Hypothesis","tables of cases / generated inputs"],["mock.patch where looked up + autospec","isolate external edges"],["fakes","outcome-based tests of your own interfaces"],["raises / caplog / capsys","errors, logs and output"],["pyramid + coverage + xdist","suite design"],["isolation","tmp_path, monkeypatch, cache_clear, shuffled order"],["a bug","first a red test, then the repair"]] },
  ],
  code: { title: 'PYTHON', name: "main.py", src: `import sys, types
from datetime import datetime
from unittest import mock

def module(name, source):
    m = types.ModuleType(name); sys.modules[name] = m
    exec(source, m.__dict__)
    return m
module("payments", "def charge(amount): return 'REAL ' + str(amount)")
services = module("services", "from payments import charge\\ndef checkout(amount): return charge(amount)")

with mock.patch("payments.charge", return_value="fake"):
    print("patch payments.charge →", services.checkout(5))
with mock.patch("services.charge", autospec=True, return_value="fake") as m:
    print("patch services.charge →", services.checkout(5))
    m.assert_called_once_with(5)
    try: services.charge(5, "EUR", "too many")
    except TypeError as e: print("autospec:", e)

class PriceService:                                        # needs no patch: everything is handed in
    def __init__(self, rates, clock, mailer): self.rates, self.clock, self.mailer = rates, clock, mailer
    def order(self, amount, currency, to):
        if currency not in self.rates: raise ValueError(f"unknown currency {currency}")
        sunday = self.clock().weekday() == 6
        price = round(amount * self.rates[currency] * (0.9 if sunday else 1), 2)
        self.mailer.send(to, f"Receipt {price}")
        return price

class FakeMailer:
    def __init__(self): self.sent = []
    def send(self, to, text): self.sent.append((to, text))
def service(day=2):
    mail = FakeMailer()
    return PriceService({"EUR": 1.0, "USD": 0.5}, lambda: datetime(2026, 3, day), mail), mail

def test_prices():
    for amount, currency, day, expected in [(100, "EUR", 2, 100.0), (3, "USD", 2, 1.5), (100, "EUR", 1, 90.0), (0, "EUR", 2, 0.0)]:
        assert service(day)[0].order(amount, currency, "a") == expected, (amount, currency, day)
def test_customer_gets_a_receipt():
    s, mail = service(); s.order(10, "EUR", "ada@x.io")
    assert mail.sent == [("ada@x.io", "Receipt 10.0")]
def test_unknown_currency_sends_nothing():
    s, mail = service()
    try: s.order(1, "XYZ", "ada@x.io")
    except ValueError as e: assert "XYZ" in str(e)
    else: raise AssertionError("no error came")
    assert mail.sent == []
for name, test in list(globals().items()):
    if name.startswith("test_"): test(); print("passed", name)`, out: `patch payments.charge → REAL 5
patch services.charge → fake
autospec: too many positional arguments
passed test_prices
passed test_customer_gets_a_receipt
passed test_unknown_currency_sends_nothing
` },
  codes: [{ title: 'PYTHON', name: "mini_pytest.py", src: `import inspect

FIXTURES, log = {}, []
def fixture(f): FIXTURES[f.__name__] = f; return f

def run(test):
    ready, cleanup = {}, []
    def get(name):                                         # a fixture may order other fixtures
        if name not in ready:
            f = FIXTURES[name]
            value = f(**{p: get(p) for p in inspect.signature(f).parameters})
            if inspect.isgenerator(value): cleanup.append(value); value = next(value)   # up to yield
            ready[name] = value
        return ready[name]
    try:
        test(**{p: get(p) for p in inspect.signature(test).parameters})
        result = "passed"
    except AssertionError as e: result = f"FAILED {e}"
    finally:
        for g in reversed(cleanup): next(g, None)          # behind yield, in reverse order
    return f"{test.__name__}: {result}"

@fixture
def db():
    log.append("open db"); yield {}; log.append("close db")
@fixture
def repo(db):
    log.append("create repo"); yield db; log.append("remove repo")

def test_save(repo, db):
    repo["a"] = 1
    assert db == {"a": 1}                                  # the same db in both
def test_is_empty(repo): assert repo == {}, repo           # fresh again
def test_wrong(repo): assert len(repo) == 1, f"len is {len(repo)}, not 1"
for t in (test_save, test_is_empty, test_wrong): print(run(t))
print(log[:4], "| after a failure as well:", log[-2:])

CART = []                                                  # shared by everybody: the classic mistake
def test_adds(): CART.append("x"); assert CART == ["x"], CART
def test_starts_empty(): assert CART == [], CART
print(run(test_starts_empty)); CART.clear()
print(run(test_adds), "|", run(test_starts_empty))         # the other order`, out: `test_save: passed
test_is_empty: passed
test_wrong: FAILED len is 0, not 1
['open db', 'create repo', 'remove repo', 'close db'] | after a failure as well: ['remove repo', 'close db']
test_starts_empty: passed
test_adds: passed | test_starts_empty: FAILED ['x']
` }, { title: 'PYTHON', name: "real_pytest.py", lib: "pytest 8.3", src: `import pathlib, subprocess, sys, tempfile

TESTS = '''
import logging, pytest
def total(items): return sum(q * p for q, p in items if q > 1)       # the mistake: > 1 and not >= 1
def valid(q):
    if q < 1: raise ValueError("qty must be >= 1")
    return q

@pytest.fixture
def cart():
    print("prepare"); yield [(2, 10.0), (1, 5.0)]; print("tidy up")

def test_total(cart): assert total(cart) == 25.0
def test_lines(): assert ["a", "b", "x"] == ["a", "b", "c"]
@pytest.mark.parametrize("q", [1, 2, pytest.param(0, id="zero")])
def test_valid(q): assert valid(q) == q
def test_refuses_zero():
    with pytest.raises(ValueError, match=">= 1"): valid(0)
def test_log(caplog):
    logging.getLogger("shop").warning("attempt %d/%d", 3, 3)
    assert "attempt 3/3" in caplog.text and caplog.records[0].levelname == "WARNING"
def test_output(capsys, monkeypatch, tmp_path):
    monkeypatch.setenv("HOME_OF_DATA", str(tmp_path)); print("hello")
    assert capsys.readouterr().out == "hello\\\\n"
'''
folder = pathlib.Path(tempfile.mkdtemp())
(folder / "test_shop.py").write_text(TESTS, encoding="utf-8")
def pytest(*options):
    return subprocess.run([sys.executable, "-m", "pytest", "-p", "no:cacheprovider", *options], cwd=folder, capture_output=True, text=True).stdout.splitlines()
for line in pytest("-v", "--tb=no"):
    if "::" in line and "%" in line: print(line.split("::")[1].rsplit("[", 1)[0].strip())
print()
for line in pytest("-q", "-k", "total or lines"):
    if line.startswith((">", "E", "tidy")): print(line.rstrip())`, out: `test_total FAILED
test_lines FAILED
test_valid[1] PASSED
test_valid[2] PASSED
test_valid[zero] FAILED
test_refuses_zero PASSED
test_log PASSED
test_output PASSED

>   def test_total(cart): assert total(cart) == 25.0
E   assert 20.0 == 25.0
E    +  where 20.0 = total([(2, 10.0), (1, 5.0)])
tidy up
>   def test_lines(): assert ["a", "b", "x"] == ["a", "b", "c"]
E   AssertionError: assert ['a', 'b', 'x'] == ['a', 'b', 'c']
E
E     At index 2 diff: 'x' != 'c'
E     Use -v to get more diff
` }],
  quiz: [["services.py does from payments import charge. What should the test patch?",["payments.charge","services.charge","builtins.charge"],1,"Patch where the name is looked up."],["What does code after yield in a fixture do?",["Nothing","Teardown, even if the test fails","Runs before the test"],1,"yield fixtures give setup + teardown."],["Why prefer a fake repository over a deep mock?",["Faster to write once and tests assert outcomes, not call sequences","Mocks are deprecated","Fakes need no code"],0,"Refactors do not break outcome-based tests."]],
  cheat: ["Prepare, call once, check. One behaviour per test, and the name says which. `assert` shows both sides.","`@pytest.fixture`: ordered by parameter name, tidies up after `yield`. Shared ones in `conftest.py`.","`@pytest.mark.parametrize(\"q, ok\", [(0, False), (1, True)])`: every row is a test of its own.","Replace where the name is used: `mock.patch(\"services.charge\", autospec=True)`.","Your own interfaces: a small fake, handed in. Check the result, not the order of calls.","`pytest.raises(E, match=\"…\")`, `caplog.text`, `capsys.readouterr().out`, `tmp_path`, `monkeypatch`.","Time and chance are handed in. No `sleep` in tests. Nothing shared that can be changed.","`pytest --lf -x --pdb`. An error: first a red test, then the repair."],
}),
/* == end testing-deep == */
/* == packaging == */
'packaging': lesson({
  min: 36,
  learn: ["Create and use virtual environments and explain what they isolate","Write a pyproject.toml with metadata, dependencies and optional extras","Pick a build backend and understand sdists vs wheels","Pin dependencies with lock files (uv, Poetry, pip-tools) and know why","Expose console scripts and plugin entry points","Publish to PyPI safely and version with SemVer"],
  met: ["Input", "Operation", "Result"],
  boxes: [["venv","Virtual env","folder","isolated site-packages"],["proj","pyproject.toml","doc","metadata + deps"],["lock","Lock file","lock","exact versions"],["build","Build backend","gear","wheel + sdist"],["pypi","PyPI / index","globe","pip / uv install"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Environments", h: "Why does every project need its own environment?", 
      p: ["Installing packages globally mixes every project’s dependencies and eventually breaks something (project A needs Django 4, project B Django 5; the OS uses Python for its own tools). A **virtual environment** (`python -m venv .venv`, or `uv venv`) is a directory with its own `site-packages` and a `python` that uses it, linked to a base interpreter. Activating it just puts its `bin/` (Scripts on Windows) first on PATH; running `.venv/bin/python` directly works without activation.",
          "Inside a venv, `sys.prefix` points to the venv while `sys.base_prefix` points to the base installation (that comparison is how tools detect a venv). Venvs are **disposable**: never commit them; recreate from the lock file. Modern distributions mark the system Python as “externally managed” (PEP 668), so `pip install` outside a venv is refused: use venvs, `pipx` for CLI tools, or `uv tool`."],
      c: ["key","One environment per project, never the Python of the system. It may be thrown away at any time, for the lock file can rebuild it."], on: ["venv"], o: {"mem":{"l":"Environments","c":["shop needs Django 5, blog Django 4","one folder .venv each","both run on the same computer"],"hl":[2]}},
      f: [["venv","mem","good","one folder .venv each"]], note: "python -m venv .venv      .venv/bin/python -m pip install -e \".[dev]\"", m: ["shop needs Django 5, blog Django 4","one folder .venv each","both run on the same computer"] },
    { tag: "CONCEPT", n: "pyproject.toml", h: "One file for everything?", 
      p: ["PEP 518/621 made `pyproject.toml` the standard project file. `[build-system]` names the **build backend** (`hatchling`, `setuptools`, `flit-core`, `poetry-core`, `uv_build`, `maturin` for Rust). `[project]` holds metadata: `name`, `version` (or `dynamic = [\"version\"]`), `requires-python = \">=3.11\"`, `dependencies = [\"httpx>=0.27\", \"pydantic>=2,<3\"]`, `[project.optional-dependencies]` extras (`dev = [\"pytest\", \"mypy\"]`), `[project.scripts]` and `[project.entry-points]`. Tools configure themselves in `[tool.*]` tables (ruff, mypy, pytest).",
          "Dependency specifiers in `[project]` should be **ranges** that express compatibility (`>=2,<3`), not exact pins: a library pinned to exact versions cannot be installed alongside anything else. Exact pins belong in the **lock file** of an application. Use the `src/` layout (`src/mypkg/`) so tests run against the installed package rather than accidentally importing from the working directory."],
      c: ["key","`[project]` says what it is and what it needs, in ranges. `[build-system]` says who builds it, and `[tool.*]` belongs to the tools."], on: ["proj"], o: {"mem":{"l":"pyproject.toml","c":["dependencies = [\"httpx>=0.27\"]","pip install .","httpx is fetched as well"],"hl":[2]}},
      f: [["proj","mem","good","pip install ."]], note: "[project] name = \"shopkit\"  requires-python = \">=3.11\"  dependencies = [\"httpx>=0.27\", \"pydantic>=2,<3\"]", m: ["dependencies = [\"httpx>=0.27\"]","pip install .","httpx is fetched as well"] },
    { tag: "THEORY", n: "Resolving", h: "Who decides which versions you get?", 
      p: ["You ask for two packages, and sixty are installed. In between, the **resolver** has been at work. It takes your ranges, reads the metadata of the candidates, finds **their** ranges, and so on. What it looks for is one version per package that suits everybody, because an environment holds only one version of each. It starts with the newest, and if that leads to a contradiction, it goes back and tries an older one. This is called backtracking, and in bad cases it means a lot of trying.",
          "If there is no solution, you read: `a requires x<2, but b requires x>=2`. This is no error in the tool but a true statement. What helps is a newer version of a or b, seldom a looser range of your own. This also explains why a library should not write `x==1.4.2`: it takes away all the resolver’s freedom, and two such libraries can never be installed together. The program `resolver.py` shows the whole procedure in thirty lines."],
      c: ["key","The resolver looks for one version per package that suits everybody. It takes the newest first and goes back when there is a conflict."], on: ["pypi"], o: {"mem":{"l":"Resolving","c":["a needs x<2, b needs x>=2","go back: an older b?","b 1.0 is content with x 1.9"],"hl":[2]}},
      f: [["pypi","mem","good","go back: an older b?"]], note: "shop → [a, b>=1]      a 2.0 → x<2      b 2.0 → x>=2      b 1.0 → x>=1      solution: a 2.0, b 1.0, x 1.9", m: ["a needs x<2, b needs x>=2","go back: an older b?","b 1.0 is content with x 1.9"] },
    { tag: "CONCEPT", n: "Lock files", h: "It worked yesterday. What has changed?", 
      p: ["Ranges in pyproject allow new versions to appear between today’s install and next week’s deploy: a transitive dependency releases a breaking change and production differs from CI. A **lock file** records the **exact** version (and hash) of every package in the resolved dependency tree, for every platform: `uv.lock` (uv), `poetry.lock` (Poetry), `pdm.lock`, or `requirements.txt` compiled by `pip-tools` (`pip-compile --generate-hashes`). Installs from the lock are reproducible and verifiable.",
          "Rule of thumb: **applications** commit a lock file and deploy from it; **libraries** publish ranges and test against a range of versions (including the latest) in CI. Update locks deliberately (`uv lock --upgrade-package httpx`), with automated PRs from Dependabot or Renovate, and run the test suite on every update. So an update is a change like any other, with a diff that you can look at and undo."],
      c: ["key","Applications put exact versions and hashes into a lock file and install only from it. Libraries give ranges."], on: ["lock"], o: {"mem":{"l":"Lock files","c":["httpx>=0.27 today and next week","uv.lock: httpx 0.27.2 + hash","the same versions in CI and production"],"hl":[2]}},
      f: [["lock","mem","good","uv.lock: httpx 0.27.2 + hash"]], note: "uv lock      # ranges → exact versions          uv sync --frozen      # exactly these, nothing else", m: ["httpx>=0.27 today and next week","uv.lock: httpx 0.27.2 + hash","the same versions in CI and production"] },
    { tag: "CONCEPT", n: "Tools", h: "pip, uv, Poetry, pipx: which one is for what?", 
      p: ["**pip** installs packages into the current environment (`pip install -e .` for an editable dev install). **uv** (Astral, written in Rust) is a fast all-in-one tool: Python version management (`uv python install 3.12`), venvs, dependency resolution and lock files (`uv add httpx`, `uv lock`, `uv sync`), running scripts with inline dependencies (`uv run script.py`), and tools (`uvx ruff`). **Poetry** offers a similar project workflow with its own lock format; **pip-tools** adds compile-to-requirements locking on top of pip; **pipx** installs CLI apps in isolated venvs.",
          "For new projects many teams now take uv, because it is fast and one single program covers everything. But an old project that runs well with pip or Poetry does not have to move. Whatever you choose, the underlying standards (pyproject.toml, wheels, PEP 440 versions, PEP 508 specifiers) are the same, so switching tools is cheap."],
      c: ["key","uv does everything in one. pip installs, Poetry manages projects, pipx gives command-line tools a place of their own."], on: ["venv"], o: {"mem":{"l":"Tools","c":["new project","uv init, uv add httpx, uv run pytest",".venv and uv.lock arise by themselves"],"hl":[2]}},
      f: [["venv","mem","good","uv init, uv add httpx, uv run pytest"]], note: "uv add httpx      uv add --dev pytest      uv run pytest      uvx ruff check", m: ["new project","uv init, uv add httpx, uv run pytest",".venv and uv.lock arise by themselves"] },
    { tag: "CONCEPT", n: "Wheels & sdists", h: "What exactly does pip download?", 
      p: ["`python -m build` (or `uv build`) asks the backend to produce two artifacts. An **sdist** (`.tar.gz`) is the source plus metadata; installing it requires running the build backend (and a compiler for C extensions). A **wheel** (`.whl`) is a pre-built zip that installers just unpack: fast and no build step. Its filename encodes compatibility tags: `shopkit-1.2.0-py3-none-any.whl` is pure Python for any platform; `orjson-3.10-cp312-cp312-manylinux_2_17_x86_64.whl` is compiled for CPython 3.12 on Linux x86-64.",
          "Packages with native code ship many wheels (one per Python version, OS and CPU), usually built in CI with `cibuildwheel`; `abi3` wheels (stable ABI) can cover several Python versions with one build. When pip cannot find a matching wheel it falls back to the sdist and tries to compile, which is the source of many “error: Microsoft Visual C++ 14.0 is required” failures."],
      c: ["key","A wheel is a ready zip: unpack it, done. An sdist is source code and must be built first. The name of the wheel says where it fits."], on: ["build"], o: {"mem":{"l":"Wheels & sdists","c":["pip install orjson","no wheel for this Python and this system","the sdist is compiled, and the compiler is missing"],"hl":[2]}},
      f: [["build","mem","good","no wheel for this Python and this system"]], note: "shopkit-1.2.0-py3-none-any.whl  =  name - version - Python - ABI - platform", m: ["pip install orjson","no wheel for this Python and this system","the sdist is compiled, and the compiler is missing"] },
    { tag: "CONCEPT", n: "Entry points", h: "How does a command called shop come into being?", 
      p: ["`[project.scripts] shop = \"shopkit.cli:main\"` makes the installer create a `shop` executable that imports `shopkit.cli` and calls `main()`. More generally, `[project.entry-points.\"shopkit.plugins\"] csv = \"shopkit_csv:CsvExporter\"` registers a named object in a **group**; any installed distribution can add to the group. At runtime `importlib.metadata.entry_points(group=\"shopkit.plugins\")` lists them and `ep.load()` imports the object. In the installed package this is a small text file, `entry_points.txt`.",
          "This is the standard, decoupled plugin mechanism: pytest plugins (`pytest11` group), Flask CLI commands, Sphinx extensions, setuptools commands, and `console_scripts` all use it. A third party extends your tool just by `pip install`ing their package, without editing your configuration, which is exactly what the capstone plugin-system lesson builds on. That lesson is called “Build It: an Event-driven Plugin System”."],
      c: ["key","`[project.scripts]` makes a command. An entry point group lets other packages register themselves with yours."], on: ["proj"], o: {"mem":{"l":"Entry points","c":["pip install shopkit-csv","entry_points(group=\"shopkit.plugins\")","your program knows csv, without one changed line"],"hl":[2]}},
      f: [["proj","mem","good","entry_points(group=\"shopkit.plugins\")"]], note: "[project.entry-points.\"shopkit.plugins\"]  csv = \"shopkit_csv:CsvExporter\"", m: ["pip install shopkit-csv","entry_points(group=\"shopkit.plugins\")","your program knows csv, without one changed line"] },
    { tag: "CONCEPT", n: "Versioning", h: "What does a version number promise?", 
      p: ["Python versions follow **PEP 440**: `1.4.2`, pre-releases `2.0.0rc1`/`b2`/`a1`, post-releases `1.0.post1`, dev releases `1.1.dev3`, local versions `1.0+cuda12`. Comparison is semantic (`1.10 > 1.9`), and pre-releases are skipped by installers unless requested. Most libraries use **SemVer** meaning: MAJOR for breaking changes, MINOR for features, PATCH for fixes; some (pip, many apps) use **CalVer** (`2025.3`). A promise it is, not a guarantee.",
          "Specifiers: `~=1.4` means `>=1.4,<2.0` (compatible release), `==1.4.*`, `!=1.4.1` to skip a broken release, and markers like `tomli>=2; python_version < \"3.11\"` for conditional dependencies. Single-source the version (`dynamic = [\"version\"]` from a VCS tag via `hatch-vcs`/`setuptools-scm`, or `__version__` read by the backend) and expose it at runtime with `importlib.metadata.version(\"shopkit\")`. So the number stands in a single place."],
      c: ["key","Breaking → MAJOR, new → MINOR, repaired → PATCH. `~=1.4` means at least 1.4 but below 2.0. Never compare versions as text."], on: ["proj"], o: {"mem":{"l":"Versioning","c":["\"1.10\" > \"1.9\" as text: False","compare (1, 10) and (1, 9)","1.10 is the newer one"],"hl":[2]}},
      f: [["proj","mem","good","compare (1, 10) and (1, 9)"]], note: "dependencies = [\"httpx~=0.27\", \"tomli>=2; python_version < '3.11'\"]", m: ["\"1.10\" > \"1.9\" as text: False","compare (1, 10) and (1, 9)","1.10 is the newer one"] },
    { tag: "VERSION", n: "Groups & pylock", h: "Where do pytest and mypy belong?", v: "PEP 735, PEP 751", 
      p: ["For a long time the tools for development were put into an **extra**: `[project.optional-dependencies] dev = [...]`. That works, but it is published together with the package, and every user sees an extra that does not concern them. PEP 735 has given this a place of its own: `[dependency-groups]`, also in `pyproject.toml`. Such a group never ends up in the wheel. uv uses it for `uv add --dev`, and pip since 25.1 understands `pip install --group dev`.",
          "So the rule is: extras are for your **users** (`pip install \"shopkit[excel]\"`), groups for your **team**. The second novelty concerns lock files. Each tool had a format of its own, so a deployment had to use the same tool. PEP 751 describes a common one, `pylock.toml`. uv can export it with `uv export --format pylock.toml`, and pip has an experimental `pip lock`. Within a uv project `uv.lock` goes on being the file that counts, the common format is for passing on."],
      c: ["key","Extras for users, `[dependency-groups]` for the team. `pylock.toml` is the common format for lock files."], on: ["lock"], o: {"mem":{"l":"Groups & pylock","c":["dev = [\"pytest\"] as an extra","[dependency-groups] dev = [\"pytest\"]","not in the wheel any more"],"hl":[2]}},
      f: [["lock","mem","good","[dependency-groups] dev = [\"pytest\"]"]], note: "[dependency-groups]  dev = [\"pytest>=8\", \"mypy\"]      pip install --group dev", m: ["dev = [\"pytest\"] as an extra","[dependency-groups] dev = [\"pytest\"]","not in the wheel any more"] },
    { tag: "CONCEPT", n: "Publishing", h: "How does a package get to others, and safely?", 
      p: ["Build, check (`twine check dist/*`), then upload (`twine upload` or `uv publish`). Publish to **TestPyPI** first. Prefer **Trusted Publishing**: PyPI trusts your GitHub Actions workflow via OpenID Connect, so no long-lived API token exists to leak; otherwise use project-scoped tokens stored as CI secrets. Enable 2FA on the account. Releases are immutable: you cannot re-upload the same version, only yank it and publish a new one.",
          "Supply-chain hygiene matters on both sides: **typosquatting** packages (`reqeusts`) steal credentials, so double-check names; pin with hashes in deploys; review new dependencies (maintenance, popularity, install scripts); use `pip-audit` or `uv`’s audit integrations to flag known vulnerabilities. Internal packages go to a private index (Artifactory, CodeArtifact, GitLab) with care to avoid dependency confusion (a public package with the same name as your internal one)."],
      c: ["warn","No long-lived token in the CI: Trusted Publishing. Look twice at the names of packages, and keep internal names off the public index."], bad: ["pypi"], o: {"mem":{"l":"Publishing","c":["pip install reqeusts","a package with this name exists, from a stranger","its code runs on your computer"],"hl":[2]}},
      f: [["pypi","mem","bad","a package with this name exists, from a stranger"]], note: "uv build && uv publish      # in GitHub Actions, without a token", m: ["pip install reqeusts","a package with this name exists, from a stranger","its code runs on your computer"] },
    { tag: "CASE", n: "Docker & deploy", h: "What belongs in the image, and in which order?", 
      p: ["A solid Docker build: a slim base image with the exact Python version; copy **only** `pyproject.toml` and the lock file first, install dependencies (cached layer that only rebuilds when dependencies change), then copy the source; run as a non-root user; set `PYTHONDONTWRITEBYTECODE=1` and `PYTHONUNBUFFERED=1` (logs appear immediately); optionally precompile with `python -m compileall`. Multi-stage builds keep compilers out of the final image.",
          "Without containers, the same principles apply: install from the lock file into a fresh venv on deploy, never `pip install --upgrade` on a server, and keep the interpreter version pinned (`.python-version`, `requires-python`). Reproducibility is the goal: what CI tested is exactly what runs in production. If both differ, a green test run tells you nothing about what the customer gets."],
      c: ["key","First the lock file, then install, then the code. So an ordinary change of code does not install anything again."], on: ["venv"], o: {"mem":{"l":"Docker & deploy","c":["one line of code changed","the layer with the packages is unchanged","the build takes seconds instead of minutes"],"hl":[2]}},
      f: [["venv","mem","good","the layer with the packages is unchanged"]], note: "COPY pyproject.toml uv.lock ./      RUN uv sync --frozen --no-dev --no-install-project      COPY src/ ./src/", m: ["one line of code changed","the layer with the packages is unchanged","the build takes seconds instead of minutes"] },
    { tag: "TRADE-OFF", n: "Choices", h: "How much of this do you need?", 
      p: ["**src layout** prevents accidentally testing the working directory instead of the installed package and catches missing files in the build; the flat layout is simpler for small scripts. **Monorepos** with several packages benefit from uv workspaces or Poetry/pdm workspace features (one lock, many packages). **Single-file scripts** can declare dependencies inline (PEP 723 `# /// script` block) and run with `uv run`, no project needed.",
          "Do not over-engineer: a small internal service needs a pyproject, a lock file, a venv and a Dockerfile. A published library additionally needs wheels for supported platforms, a CHANGELOG, CI testing a matrix of Python versions, and a deprecation policy. Pick the minimum that keeps installs reproducible. Everything beyond that should answer a question which somebody has really asked."],
      c: ["key","Script: PEP 723. Service: pyproject, lock file, image. Library: in addition wheels, changelog and several Python versions."], on: ["proj"], o: {"mem":{"l":"Choices","c":["a script of 40 lines","# /// script with dependencies","uv run fetch.py, and no project at all"],"hl":[2]}},
      f: [["proj","mem","good","# /// script with dependencies"]], note: "# /// script  # dependencies = [\"httpx\"]  # ///", m: ["a script of 40 lines","# /// script with dependencies","uv run fetch.py, and no project at all"] },
    { tag: "INTERVIEW", n: "In the interview", h: "“pip install works for me, but not in production.”", 
      p: ["This question is popular because there is no single right answer, only a good order. First: is it **the same version**? Without a lock file both sides may have got different ones, since the ranges allow it. Second: is it **the same Python and the same platform**? For another version or for ARM there may be no wheel, and then pip tries to compile. Third: is something **installed on your side that is declared nowhere**, because you once typed `pip install x` by hand? A fresh environment from the lock file shows this at once.",
          "Then say how it cannot happen again: one lock file in the repository, CI and production install only from it with `--frozen`, and the version of Python is fixed as well. Two more sentences you should have ready. “A library gives ranges, an application exact versions”, and why that is no contradiction: the library must get along with others, the application must be the same everywhere. And “a wheel is unpacked, an sdist is built”, which explains most of the error messages during installation."],
      c: ["key","Same version? Same Python and platform? Something never declared? Afterwards: lock file, `--frozen`, fixed Python."], on: ["lock"], o: {"mem":{"l":"In the interview","c":["runs for you, not in production","a fresh .venv from the lock file","the missing package shows itself on your side"],"hl":[2]}},
      f: [["lock","mem","good","a fresh .venv from the lock file"]], note: "rm -rf .venv && uv sync --frozen && uv run pytest", m: ["runs for you, not in production","a fresh .venv from the lock file","the missing package shows itself on your side"] },
    { tag: "RECAP", n: "Recap", h: "What do you take along?", 
      p: ["The chain is always the same. In `pyproject.toml` you say what you need, in ranges. The resolver finds versions that suit each other, and the lock file records them with their hashes. From there every environment is built, yours, the one in CI and the one in production. If you want to pass your work on, the build backend makes a wheel out of it, and that is nothing but a zip with a speaking name.",
          "Three sentences are worth remembering. An environment may be thrown away, a lock file may not. Libraries give ranges, applications exact versions. And every package that you install is foreign code with your rights, so look at the name before you press Enter. If you want to go deeper, the module “Packaging, Dependencies & Release” treats each of these steps in a lesson of its own. Next comes testing with pytest."],
      c: ["key","Say what you need, resolve, lock, install. So every computer gets the same."], on: ["venv"], o: {"mem":{"l":"Recap","c":["pyproject.toml","uv.lock","the same .venv everywhere"],"hl":[2]}},
      f: [["venv","mem","good","uv.lock"]], note: "Reproducible from a clean machine, every time.", m: ["pyproject.toml","uv.lock","the same .venv everywhere"],
      table: [["Concept","Detail"],["venv","per-project site-packages; disposable"],["pyproject.toml","build-system, [project], [tool.*]"],["Ranges vs pins","libraries ranges; apps lock files"],["Wheel vs sdist","prebuilt (tags) vs source"],["Entry points","console scripts and plugin groups"],["Versions","PEP 440, SemVer, ~=, markers"],["Publishing","TestPyPI, Trusted Publishing, audit deps"],["Extras vs groups","extras for users, [dependency-groups] for the team"],["Resolver","one version per package that suits everybody"]] },
  ],
  code: { title: 'PYTHON', name: "main.py", src: `import importlib, importlib.metadata as md, os, sys, tempfile, zipfile

home = tempfile.mkdtemp()
def build(name, version, files, entry_points="", requires=()):
    """A wheel is a zip: the code, and next to it a folder with the metadata."""
    path = os.path.join(home, f"{name}-{version}-py3-none-any.whl")
    info = f"{name}-{version}.dist-info"
    with zipfile.ZipFile(path, "w") as z:
        for file, text in files.items(): z.writestr(f"{name}/{file}", text)
        z.writestr(f"{info}/METADATA", f"Metadata-Version: 2.1\\nName: {name}\\nVersion: {version}\\n"
                   + "".join(f"Requires-Dist: {r}\\n" for r in requires))
        z.writestr(f"{info}/entry_points.txt", entry_points)
    return path

def install(wheel, site):
    with zipfile.ZipFile(wheel) as z: z.extractall(site)  # that is the heart of it

site = os.path.join(home, "site-packages"); os.mkdir(site)
sys.path.insert(0, site)                                   # what an environment does
shop = build("shopkit", "1.10.0", {"__init__.py": "", "cli.py": "def main(): return 'shop is running'\\n"},
             "[console_scripts]\\nshop = shopkit.cli:main\\n", ["httpx>=0.27"])
csv = build("shopkit_csv", "0.3.0", {"__init__.py": "class CsvExporter:\\n    def run(self, rows): return ';'.join(rows)\\n"},
            "[shopkit.plugins]\\ncsv = shopkit_csv:CsvExporter\\n", ["shopkit>=1.2"])

def plugins():
    importlib.invalidate_caches()
    return {ep.name: ep for ep in md.entry_points(group="shopkit.plugins")}
install(shop, site)
print(os.path.basename(shop), "→", sorted(os.listdir(site)))
print(md.version("shopkit"), md.requires("shopkit"), "| plugins:", sorted(plugins()))
command = next(ep for ep in md.entry_points(group="console_scripts") if ep.name == "shop")
print(command.value, "→", command.load()())
install(csv, site)                                         # somebody installs a second package …
print("plugins:", sorted(plugins()), "→", plugins()["csv"].load()().run(["a", "b"]))
try: md.version("reqeusts")
except md.PackageNotFoundError as e: print("not installed:", e)`, out: `shopkit-1.10.0-py3-none-any.whl → ['shopkit', 'shopkit-1.10.0.dist-info']
1.10.0 ['httpx>=0.27'] | plugins: []
shopkit.cli:main → shop is running
plugins: ['csv'] → a;b
not installed: No package metadata was found for reqeusts
` },
  codes: [{ title: 'PYTHON', name: "resolver.py", src: `INDEX = {                                                  # what the package index knows
    "a": {(2, 0): {"x": "<2"}, (1, 0): {"x": "<1"}},
    "b": {(2, 0): {"x": ">=2"}, (1, 0): {"x": ">=1"}},
    "x": {(2, 1): {}, (1, 10): {}, (1, 9): {}, (0, 9): {}},
}
def version(text): return tuple(int(p) for p in text.split("."))
def fits(v, spec):
    for part in filter(None, spec.split(",")):
        sign = part.rstrip("0123456789."); limit = version(part[len(sign):])
        ok = {">=": v >= limit, "<": v < limit, "==": v == limit, "!=": v != limit}[sign]
        if not ok: return False
    return True

def resolve(wanted, chosen=None, depth=0):
    chosen = chosen or {}
    for name, v in chosen.items():
        if not all(fits(v, s) for n, s in wanted if n == name): return None
    todo = [n for n, _ in wanted if n not in chosen]
    if not todo: return chosen
    name = todo[0]
    for v in sorted(INDEX[name], reverse=True):            # the newest first
        if not all(fits(v, s) for n, s in wanted if n == name): continue
        log.append(f"{'  ' * depth}{name} {'.'.join(map(str, v))}?")
        found = resolve(wanted + list(INDEX[name][v].items()), chosen | {name: v}, depth + 1)
        if found: return found
    return None                                            # nothing fits: one step back

def show(*wanted):
    log.clear(); r = resolve(list(wanted))
    print(r and {n: ".".join(map(str, v)) for n, v in r.items()})
log = []
show(("a", ">=1"), ("b", ">=1")); print("\\n".join(log))
show(("a", "==2.0"), ("b", "==2.0"))                       # two exact pins that contradict each other
show(("x", ">=1,<2"))
print("as text:", max(["1.9", "1.10"]), "| as version:", max(["1.9", "1.10"], key=version))`, out: `{'a': '2.0', 'b': '1.0', 'x': '1.10'}
a 2.0?
  b 2.0?
  b 1.0?
    x 1.10?
None
{'x': '1.10'}
as text: 1.9 | as version: 1.10
` }, { title: 'PYTHON', name: "project.py", src: `import re, sys, tomllib

TEXT = '''
[build-system]
requires = ["hatchling"]
build-backend = "hatchling.build"
[project]
name = "shopkit"
version = "1.2.0"
requires-python = ">=3.11"
dependencies = ["httpx>=0.27", "pydantic>=2,<3", "tomli>=2; python_version < '3.11'"]
[project.optional-dependencies]
excel = ["openpyxl>=3"]
[project.scripts]
shop = "shopkit.cli:main"
[dependency-groups]
test = ["pytest>=8"]
dev = ["mypy", {include-group = "test"}]
'''
data = tomllib.loads(TEXT)
project = data["project"]
def group(name):
    out = []
    for x in data["dependency-groups"][name]:
        out += group(x["include-group"]) if isinstance(x, dict) else [x]
    return out
def needed(line):                                          # does the marker apply here?
    marker = line.partition(";")[2]
    m = re.search(r"python_version < '(\\d+)\\.(\\d+)'", marker)
    return not m or sys.version_info[:2] < (int(m[1]), int(m[2]))

print("for everybody:   ", [d for d in project["dependencies"] if needed(d)])
print("shopkit[excel]:  ", project["optional-dependencies"]["excel"])
print("only for the team:", group("dev"))
published = {"project"}                                    # what ends up in the metadata of the wheel
print("not published:", sorted(data.keys() - published))

wheel = "orjson-3.10.7-cp312-cp312-manylinux_2_17_x86_64.whl"
name, version, python, abi, platform = wheel.removesuffix(".whl").split("-")
def fits_here(python, abi, platform): return python == "py3" and abi == "none" and platform == "any"
print(name, version, "|", python, abi, platform, "| fits everywhere:", fits_here(python, abi, platform))
print("py3-none-any fits everywhere:", fits_here("py3", "none", "any"))`, out: `for everybody:    ['httpx>=0.27', 'pydantic>=2,<3']
shopkit[excel]:   ['openpyxl>=3']
only for the team: ['mypy', 'pytest>=8']
not published: ['build-system', 'dependency-groups']
orjson 3.10.7 | cp312 cp312 manylinux_2_17_x86_64 | fits everywhere: False
py3-none-any fits everywhere: True
` }],
  quiz: [["Where should exact version pins for an application live?",["In [project] dependencies","In a committed lock file","Nowhere"],1,"Libraries publish ranges; apps lock."],["What does a py3-none-any wheel mean?",["Needs compiling","Pure Python, any platform","Windows only"],1,"Tags encode Python, ABI and platform."],["How do installed packages register plugins for your tool?",["Editing your config","Entry points in their pyproject","Copying files into site-packages"],1,"Discover with importlib.metadata.entry_points(group=...)."]],
  cheat: ["One environment per project: `python -m venv .venv` or `uv venv`. Inside it `sys.prefix != sys.base_prefix`.","`pyproject.toml`: `[project]` with ranges, `[build-system]`, `[tool.*]`, `[dependency-groups]` for the team.","Application: lock file + `uv sync --frozen`. Library: ranges such as `>=2,<3`, never `==`.","Resolver: one version per package for everybody, the newest first, back on a conflict.","Wheel: ready zip, `name-version-python-abi-platform.whl`. Sdist: must be built first.","`[project.scripts] shop = \"pkg.cli:main\"`. Plugins: `entry_points(group=\"…\")` and `ep.load()`.","`~=1.4`: at least 1.4, below 2.0. MAJOR breaks, MINOR adds, PATCH repairs. Never compare as text.","Publish with Trusted Publishing, TestPyPI first. Check names twice, and run `pip-audit`."],
}),
/* == end packaging == */
};
