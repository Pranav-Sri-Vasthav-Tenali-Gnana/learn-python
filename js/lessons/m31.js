import { lesson } from '../mk.js';

export default {
/* == startup-time == */
'startup-time': lesson({
  min: 33,
  learn: ["Measure what a program does before its first own line","Read the output of -X importtime","Import heavy modules only when they are needed","Use lazy import in Python 3.15 and know its limits","Shorten cold starts of containers and serverless functions","Guard the start time with a test"],
  met: ["Input", "Operation", "Result"],
  boxes: [["start","The start","clock","before the first line"],["imp","The imports","layers","who brings whom along"],["lazy","Later","key","only when needed"],["cloud","Cold start","globe","container, function"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "A second for --help", h: "What does the program do before it does anything?", 
      p: ["The tram team has a small tool for the command line. `trams next Harbour` prints the next trams and needs 0.9 seconds. Even `trams --help` needs 0.9 seconds, although it only prints a text. Nobody would call that slow, but the drivers type it two hundred times a day, and the completion with the tab key calls it at every key press. A person notices a delay from about a tenth of a second on.",
          "The function that searches the trams is quick, for the profile shows 4 milliseconds. All the rest goes **before the first line of your own**: Python starts, and then it loads modules. At the top of the file stands `import pandas`, for a report that is needed once a month. This lesson shows how to measure the start, who brings what along, and how to load things only when they are needed: by hand, and with the new `lazy import` of Python 3.15."],
      c: ["key","With small programs the start is the running time. And the start is mostly imports."], bad: ["start"], o: {"mem":{"l":"A second for --help","c":["trams --help: 0.9 s","Python 0.02 s, imports 0.87 s, help 0.004 s","the imports are the program"],"hl":[2]}},
      f: [["start","mem","bad","Python 0.02 s, imports 0.87 s, help 0.004 s"]], note: "hyperfine \"trams --help\" \"python -c pass\"", m: ["trams --help: 0.9 s","Python 0.02 s, imports 0.87 s, help 0.004 s","the imports are the program"] },
    { tag: "THEORY", n: "What happens at the start", h: "What does Python do before your code?", 
      p: ["`python -c pass` needs perhaps 10 to 30 milliseconds. In this time the interpreter sets itself up, loads about 35 modules of its own, looks for the virtual environment, and reads the `.pth` files in `site-packages`. You can hardly change anything about that. Then your file is compiled, and its first lines are usually `import`. With this the actual work begins.",
          "The first `import x` does four things: search for the file in the folders of `sys.path`, read the bytecode from `__pycache__` or compile it, **execute the whole module from top to bottom**, and enter it in `sys.modules`. All further imports of x are only a look into this dict. So an import is not a declaration as in other languages, it is a *program that runs*. And it runs the imports of the module as well, and theirs, down to the last one."],
      c: ["key","An import executes the module, with all imports in it. The second time it is a look into sys.modules."], on: ["start"], o: {"mem":{"l":"What happens at the start","c":["import report","searches, loads, executes, and with it pandas → numpy → 900 modules","sys.modules has 950 entries"],"hl":[2]}},
      f: [["start","mem","good","searches, loads, executes, and with it pandas → numpy → 900 modules"]], note: "python -c \"import sys, json; print(len(sys.modules))\"", m: ["import report","searches, loads, executes, and with it pandas → numpy → 900 modules","sys.modules has 950 entries"] },
    { tag: "CONCEPT", n: "importtime", h: "Who costs how much?", 
      p: ["`python -X importtime -c \"import trams.cli\"` prints a line for each module: its own time in microseconds, the cumulative time with everything it brings along, and the name. The indentation shows who called whom. Attention, the order is unusual: a module stands **below** those that it has loaded, because it is finished after them. So read from the bottom upwards, and look for large numbers in the second column.",
          "The output goes to stderr, so `2> import.log` saves it. The tool `tuna import.log` shows it as a picture, like a flame graph. Since Python 3.14 `-X importtime=2` also shows modules that were already loaded, marked as `cached`. Run it **twice** and take the second: the first time the operating system has to fetch the files from the disk. And see it as with the profiler: the *relations* are right, the single numbers vary."],
      c: ["key","`-X importtime`: own time, cumulative time, name. Read from the bottom, the second column counts."], on: ["imp"], o: {"mem":{"l":"importtime","c":["python -X importtime -c \"import trams.cli\"","the last lines","868,000 trams.cli, below it 842,000 trams.report → pandas"],"hl":[2]}},
      f: [["imp","mem","good","the last lines"]], note: "python -X importtime -c \"import trams.cli\" 2> import.log; tuna import.log", m: ["python -X importtime -c \"import trams.cli\"","the last lines","868,000 trams.cli, below it 842,000 trams.report → pandas"] },
    { tag: "PROBLEM", n: "Who brought that along?", h: "Why does a small import load 900 modules?", 
      p: ["You import one little function: `from trams.tools import minutes`. But before this Python executes `trams/__init__.py`, and there somebody has written `from .report import *`, so that the calls look a little nicer. `report` imports pandas, pandas numpy, and so on. Every module of the package now pays for everything. An `__init__.py` should be empty or nearly empty.",
          "The second trap is **work while importing**. A line at module level such as `STOPS = load_stops()`, `db = connect()` or `re.compile` of a hundred patterns runs at each start, whether it is needed or not, also in the tests and in the tools of the editor. If the database does not answer, not even `--help` works. Put it into a function with `@functools.cache`, and it is done at the first call and then never again. Only definitions belong at module level: functions, classes, small constants."],
      c: ["warn","Importing a part executes the `__init__.py` of the whole package. At module level: definitions, no work."], bad: ["imp"], o: {"mem":{"l":"Who brought that along?","c":["from trams.tools import minutes","trams/__init__ → report → pandas","850 ms for a function with three lines"],"hl":[2]}},
      f: [["imp","mem","bad","trams/__init__ → report → pandas"]], note: "@functools.cache above def stops(): return load_stops()", m: ["from trams.tools import minutes","trams/__init__ → report → pandas","850 ms for a function with three lines"] },
    { tag: "CONCEPT", n: "Import where it is needed", h: "May an import stand in a function?", 
      p: ["Yes. `import pandas as pd` within the function `monthly_report` is executed only when somebody calls the report. The first call then pays the 0.8 seconds, and every further one only a look into `sys.modules`, well below a microsecond. For a command-line tool with many subcommands this is the most effective measure: each command loads only what it needs itself.",
          "Style guides want imports at the top, and for good reasons: one sees at once what a file needs, and a missing package is noticed at the start and not on the last day of the month. So do it only for the **heavy** ones that are rarely needed, and write a comment. For types there is a way without any cost: `if TYPE_CHECKING: import pandas as pd`. The type checker sees it, the running program does not. Since Python 3.14 annotations are only evaluated when needed, so this works without quotation marks."],
      c: ["key","Heavy and rarely needed: import inside the function. For types: `if TYPE_CHECKING`."], on: ["lazy"], o: {"mem":{"l":"Import where it is needed","c":["trams next: no pandas, 60 ms","trams report: pandas in the function, 0.9 s","everybody pays only for their own"],"hl":[2]}},
      f: [["lazy","mem","good","trams report: pandas in the function, 0.9 s"]], note: "def monthly_report(): import pandas as pd; …   # heavy: only here", m: ["trams next: no pandas, 60 ms","trams report: pandas in the function, 0.9 s","everybody pays only for their own"] },
    { tag: "VERSION", n: "lazy import", h: "What does Python 3.15 do for you?", v: "3.15", 
      p: ["Python 3.15 has a new word for it (PEP 810): `lazy import pandas as pd`, at the top of the file, where imports belong. The line loads nothing. The name `pd` stands for a promise, and only when it is **used** for the first time does Python carry out the import and put the real module in its place. `lazy from trams.report import build` works in the same way. After the first use there is no difference any more, not in the speed either.",
          "There are rules. It only works at module level, not in functions, nor in `try` or with `*`. If the package is missing, the error comes *at the first use*, with a hint at the line of the import. Whoever relies on a side effect of the import, for example a plugin that registers itself, must not make it lazy. `-X lazy_imports=all` makes all imports of a program lazy as a trial, and so you see at once what could be gained. For code that also has to run on older versions there is the list `__lazy_modules__`."],
      c: ["key","`lazy import x`: loaded at first use. Only at module level, and errors come later."], on: ["lazy"], o: {"mem":{"l":"lazy import","c":["lazy import pandas as pd","--help never touches pd","pandas is never loaded"],"hl":[2]}},
      f: [["lazy","mem","good","--help never touches pd"]], note: "python -X lazy_imports=all -m trams --help   # what could be gained?", m: ["lazy import pandas as pd","--help never touches pd","pandas is never loaded"] },
    { tag: "CONCEPT", n: "Packages", h: "How does a library stay light?", 
      p: ["You want to offer `trams.build_report` directly in the package without everybody paying for pandas. For this a module can define a function `__getattr__(name)`. Python calls it if a name is not found in the module. In it you import the submodule and return the object. SciPy and many other large libraries do this. In Python 3.15 a `lazy from .report import build_report` in the `__init__.py` is enough.",
          "The next larger step is to need less. Many tools import `requests` for a single GET, though `urllib.request` can do that, or pandas in order to read a CSV with 50 lines. `importlib.metadata.version(\"trams\")` at each start searches through the installed packages, only for `--version`. And optional parts belong in **extras**: `pip install trams[report]` brings pandas, and `pip install trams` does not."],
      c: ["key","Module `__getattr__`, or lazy from in 3.15. Optional heavy things as extras."], on: ["lazy"], o: {"mem":{"l":"Packages","c":["trams.build_report","not there → __getattr__ → import .report","loaded at the first access"],"hl":[2]}},
      f: [["lazy","mem","good","not there → __getattr__ → import .report"]], note: "def __getattr__(name): …   # in __init__.py, PEP 562", m: ["trams.build_report","not there → __getattr__ → import .report","loaded at the first access"] },
    { tag: "THEORY", n: "Bytecode", h: "What is __pycache__ good for?", 
      p: ["Before Python executes a file, it translates it into bytecode, and this takes longer than reading it. So it stores the result as a `.pyc` file in `__pycache__`, with the date and size of the source. At the next start it only checks whether they still match. Without this store, each start of a large program compiles hundreds of files again, and that can double the start time and more.",
          "This happens unnoticed in **containers**. Many Dockerfiles set `PYTHONDONTWRITEBYTECODE=1`, in order to keep the image small. Then there are no `.pyc` files, and *every* new container compiles everything anew. The same is true if the file system is read-only. The remedy is to translate while building: `python -m compileall`, `pip install --compile`, or `uv sync --compile-bytecode`, since uv does not do it by default. A few megabytes more in the image, but several tenths of a second less at each start."],
      c: ["key",".pyc saves compiling. In the image, compile while building, not at every start."], on: ["imp"], o: {"mem":{"l":"Bytecode","c":["container without .pyc","900 files compiled at each start","UV_COMPILE_BYTECODE=1: finished in the image"],"hl":[2]}},
      f: [["imp","mem","good","900 files compiled at each start"]], note: "RUN python -m compileall -q /app", m: ["container without .pyc","900 files compiled at each start","UV_COMPILE_BYTECODE=1: finished in the image"] },
    { tag: "CONCEPT", n: "Cold start", h: "Why is the first request so slow?", 
      p: ["A **serverless** function, for example with AWS Lambda, sleeps until somebody calls it. Then the provider starts an environment, fetches the package, starts Python, executes the imports, and only then your handler. This is the *cold start*, often half a second to several seconds. The next call finds the environment still warm and takes milliseconds. If ten come at the same time, ten environments start, and all of them are cold.",
          "What helps: a small package and few imports, as everywhere. Create clients and connections **once** at module level, outside the handler, since warm calls reuse them: the exception to the rule of the fourth step. More memory often makes it faster, because more processor comes with it. Providers can also keep environments warm or start from a stored *snapshot* of the memory, for example SnapStart. That costs money or has conditions: random numbers and connections from the snapshot must be renewed."],
      c: ["key","Cold = environment + package + imports + handler. Few imports, clients once outside the handler."], on: ["cloud"], o: {"mem":{"l":"Cold start","c":["cold: 1,900 ms, of which imports 1,300","pandas → csv from the standard library","cold: 600 ms, warm: 12 ms"],"hl":[2]}},
      f: [["cloud","mem","good","pandas → csv from the standard library"]], note: "client = make_client()   # once per environment, above def handler(event, context)", m: ["cold: 1,900 ms, of which imports 1,300","pandas → csv from the standard library","cold: 600 ms, warm: 12 ms"] },
    { tag: "CASE", n: "The new container", h: "Why does a deployment take so long?", 
      p: ["The planning service needs eight seconds until it answers. During this time Kubernetes already sends requests, and users see errors. The team measures: 2.1 seconds compiling, since the image has no `.pyc`. 1.6 seconds of imports, half of them for the report. 3.8 seconds for reading the timetable from the database, at module level. 0.5 seconds for everything else. Everyone had suspected the imports.",
          "The repairs, one after the other: compile in the image, 2.1 seconds less. Load the report lazily, 0.8 less. The timetable comes from a file that the nightly job writes, 0.3 instead of 3.8 seconds. Remaining: 1.6. And a *readiness probe* that says yes only when the timetable is there, so that no request arrives too early. With gunicorn `--preload` helps too: the program is loaded once, and then the workers are created as copies. But connections have to be opened afterwards, in each worker."],
      c: ["key","Measure the start in sections too. And only take requests when you are ready."], on: ["cloud"], o: {"mem":{"l":"The new container","c":["8.0 s = 2.1 compiling + 1.6 imports + 3.8 data + 0.5","three repairs","1.6 s, and no errors at a deployment"],"hl":[2]}},
      f: [["cloud","mem","good","three repairs"]], note: "readinessProbe: { httpGet: { path: /ready, port: 8000 } }", m: ["8.0 s = 2.1 compiling + 1.6 imports + 3.8 data + 0.5","three repairs","1.6 s, and no errors at a deployment"] },
    { tag: "SOLUTION", n: "It stays that way", h: "How do you guard the start time?", 
      p: ["Start time creeps back. Somebody adds an import at the top, the tests are green, and nobody notices the 300 milliseconds. A limit in the CI in milliseconds fails at random, as you know from the first lesson of this module. Better is a test that **counts**: start `python -c \"import trams.cli\"` in a new process, look at `sys.modules`, and check that pandas is *not* in it. This never fails by chance and names the guilty one at once.",
          "It has to be a new process, because in the test run pandas was loaded by another test long ago. In addition a rough limit on the number of modules, for example 150. Linters can help as well: ruff has the rule `banned-module-level-imports`, which forbids certain modules at the top of a file. And write next to the late import why it stands there. Otherwise the next tidy person moves it up again."],
      c: ["key","A test in a new process: which modules are loaded after the import? Not milliseconds, names."], on: ["start"], o: {"mem":{"l":"It stays that way","c":["import trams.cli in a new process","\"pandas\" in sys.modules?","fails as soon as somebody imports it at the top"],"hl":[2]}},
      f: [["start","mem","good","\"pandas\" in sys.modules?"]], note: "assert not {\"pandas\", \"numpy\"} & loaded(\"import trams.cli\")", m: ["import trams.cli in a new process","\"pandas\" in sys.modules?","fails as soon as somebody imports it at the top"] },
    { tag: "TRADE-OFF", n: "Is it worth it?", h: "When does the start not matter?", 
      p: ["A server that runs for a week may take three seconds to start, if the deployment replaces the instances one after the other. There, loading late is even harmful: the **first user** pays for what was put off, and a missing package is only noticed at noon. So servers rather load everything at the beginning, and only then report that they are ready. For servers the opposite of lazy is right: warm up.",
          "It matters with tools that are started often: command line, tab completion, git hooks, tests that start processes, serverless functions, and everything that scales quickly under load. If a tool has to answer in 20 milliseconds, Python is not the right choice. A tiny program in another language, or a server that is already running and is only asked, solves that. But mostly it is enough to remove one import. Measure first, as always."],
      c: ["key","Tools and functions: late and little. Servers: load everything first, then report ready."], on: ["start"], o: {"mem":{"l":"Is it worth it?","c":["server: pandas loaded at the first request","the first user waits 0.9 s","load it at the start instead"],"hl":[2]}},
      f: [["start","mem","good","the first user waits 0.9 s"]], note: "async def lifespan(app): load_everything(); yield   # only then does /ready answer yes", m: ["server: pandas loaded at the first request","the first user waits 0.9 s","load it at the start instead"] },
    { tag: "RECAP", n: "The whole module", h: "What do you take along?", 
      p: ["The start is a program like any other: measure it with `-X importtime`, look for the largest number, ask whether it is needed. Heavy and rare things go into the function or behind `lazy import`. No work at module level, `__init__.py` nearly empty, bytecode in the image. Servers warm up and then report ready. A test on `sys.modules` keeps it that way. `trams --help` now needs 60 milliseconds.",
          "With this the module ends, and it had one single thought: **look, then act**. Benchmarks tell you whether something is faster, profilers where the time or the memory goes, dumps where a program stands, importtime what happens before the first line. Guessing is quicker in none of these cases. The next part of the course leaves the inside of Python and turns to the craft around it: types, tests and tools with which a team keeps large programs in order. It begins with **advanced typing**."],
      c: ["key","Measure the start, load late, do no work while importing, and test which modules are loaded."], on: ["start"], o: {"mem":{"l":"The whole module","c":["0.9 s for --help","one import moved, __init__ emptied","0.06 s"],"hl":[2]}},
      f: [["start","mem","good","one import moved, __init__ emptied"]], note: "benchmark · profile · memory · dump · importtime: look, then act", m: ["0.9 s for --help","one import moved, __init__ emptied","0.06 s"],
      table: [["You see","Do"],["`--help` is slow","-X importtime, move heavy imports"],["container slow at each start","compile bytecode in the image"],["errors during a deployment","readiness probe"],["first request slow","warm up, clients at module level"],["it creeps back","test on sys.modules in a new process"]] },
  ],
  code: { title: 'PYTHON', name: "who.py", local: "it starts processes of its own", src: `import subprocess, sys

def import_times(statement):
    """Runs the statement in a new process with -X importtime and returns [(name, own µs, cumulative µs, depth)]."""
    r = subprocess.run([sys.executable, "-X", "importtime", "-c", statement], capture_output=True, text=True, check=True)
    rows = []
    for line in r.stderr.splitlines():
        own, _, rest = line.removeprefix("import time:").partition("|")
        total, _, name = rest.partition("|")
        if own.strip().isdigit():                             # leaves out the headline
            depth = (len(name) - len(name.lstrip()) - 1) // 2
            rows.append((name.strip(), int(own), int(total), depth))
    return rows

rows = import_times("import json")
names = [name for name, *_ in rows]
own, total, depth = next(r[1:] for r in rows if r[0] == "json")
print("json stands below its decoder:", names.index("json") > names.index("json.decoder"))
print("cumulative at least as large as own:", total >= own, "  depth of json:", depth)
print("decoder is one level deeper:", next(r[3] for r in rows if r[0] == "json.decoder") == depth + 1)

def loaded(statement):
    code = f"import sys; before = set(sys.modules); {statement}; print(*(set(sys.modules) - before))"
    return set(subprocess.run([sys.executable, "-c", code], capture_output=True, text=True, check=True).stdout.split())

few, many = loaded("import colorsys"), loaded("import asyncio")
print("colorsys brings along:", sorted(few))
print("asyncio brings more than 40 modules:", len(many) > 40, "  among them socket:", "socket" in many)`, out: `json stands below its decoder: True
cumulative at least as large as own: True   depth of json: 0
decoder is one level deeper: True
colorsys brings along: ['colorsys']
asyncio brings more than 40 modules: True   among them socket: True
` },
  codes: [{ title: 'PYTHON', name: "late.py", src: `import functools, sys, types

for name in ("colorsys", "trams", "trams.report"): sys.modules.pop(name, None)   # begin afresh

def colour(line):
    import colorsys                                           # only whoever calls this pays
    return tuple(round(x, 2) for x in colorsys.hsv_to_rgb(line / 10, 1, 1))

print("after the def:       ", "colorsys" in sys.modules)
print("the result:          ", colour(5))
print("after the first call:", "colorsys" in sys.modules)

# no work at module level: done at the first call, and only once
@functools.cache
def stops():
    print("   … reads the stops")
    return ("Harbour", "Mill")
print("not read yet"); stops(); stops(); print("read once:", stops())

# a package with a heavy part: __getattr__ of the module (PEP 562)
trams = types.ModuleType("trams")
def load(name):
    if name == "build_report":
        print("   … loads trams.report")
        trams.build_report = lambda: "report"                 # next time it is found directly
        return trams.build_report
    raise AttributeError(f"module 'trams' has no attribute {name!r}")
trams.__getattr__ = load
print(trams.build_report(), trams.build_report())
print("unknown name:", hasattr(trams, "nonsense"))`, out: `after the def:        False
the result:           (0.0, 1.0, 1)
after the first call: True
not read yet
   … reads the stops
read once: ('Harbour', 'Mill')
   … loads trams.report
report report
unknown name: False
` }, { title: 'PYTHON', name: "lazy.py", py: "3.15", src: `import sys
sys.modules.pop("colorsys", None)

lazy import colorsys                                          # loads nothing
lazy import trams_report_that_is_missing as report

print("after the line:     ", "colorsys" in sys.modules)
print("first use:          ", colorsys.hsv_to_rgb(0, 1, 1))
print("after the first use:", "colorsys" in sys.modules)

try: report.build()                                           # the error comes only now
except ImportError as e: print(type(e).__name__, "at the first use")

for code in ("def f():\\n    lazy import json", "try:\\n    lazy import json\\nexcept ImportError: pass", "lazy from json import *"):
    try: compile(code, "x.py", "exec")
    except SyntaxError as e: print("not allowed:", e.msg)`, out: `after the line:      False
first use:           (1, 0.0, 0.0)
after the first use: True
ModuleNotFoundError at the first use
not allowed: lazy import not allowed inside functions
not allowed: lazy import not allowed inside try/except blocks
not allowed: lazy from ... import * is not allowed
` }, { title: 'PYTHON', name: "test_startup.py", local: "it starts processes of its own", src: `import subprocess, sys

HEAVY = {"asyncio", "sqlite3", "unittest", "tkinter"}

def loaded(statement):
    """In a NEW process, because in this one another test may have loaded everything already."""
    code = f"import sys\\n{statement}\\nprint('\\\\n'.join(sys.modules))"
    r = subprocess.run([sys.executable, "-c", code], capture_output=True, text=True, check=True)
    return set(r.stdout.split())

def check(statement, limit=150):
    modules = loaded(statement)
    guilty = sorted(HEAVY & modules)
    return f"{'FAILS: ' + ', '.join(guilty) if guilty else 'ok'}, under {limit} modules: {len(modules) < limit}"

print("import argparse      →", check("import argparse"))
print("import json, csv     →", check("import json, csv"))
print("import unittest.mock →", check("import unittest.mock"))`, out: `import argparse      → ok, under 150 modules: True
import json, csv     → ok, under 150 modules: True
import unittest.mock → FAILS: asyncio, unittest, under 150 modules: False
` }, { title: 'PYTHON', name: "Dockerfile", norun: true, src: `FROM python:3.15-slim
WORKDIR /app
COPY --from=ghcr.io/astral-sh/uv:latest /uv /bin/uv
ENV UV_COMPILE_BYTECODE=1 PYTHONUNBUFFERED=1
# not PYTHONDONTWRITEBYTECODE=1: otherwise every start compiles everything again
COPY pyproject.toml uv.lock ./
RUN uv sync --frozen --no-dev --no-install-project
COPY trams ./trams
RUN python -m compileall -q trams
CMD ["/app/.venv/bin/gunicorn", "--preload", "--workers", "4", "trams.web:app"]` }],
  quiz: [["What does the first `import x` do?",["It only notes the name","It executes the whole module, with its own imports","It copies the file into your program"],1,"The second time it is only a look into sys.modules."],["How do you see which import is expensive?",["python -X importtime","python -m timeit","len(sys.path)"],0,"The second column is the cumulative time with everything that is brought along."],["When does `lazy import pandas` of Python 3.15 report a missing package?",["At the start of the program","Never","At the first use of the name"],2,"This is the price of loading late: errors come late as well."]],
  cheat: ["Measure: `python -X importtime -c \"import x\" 2> log`, read from the bottom, second column.","An import executes the module and all its imports, once. Then it is in `sys.modules`.","`__init__.py` nearly empty, no work at module level: `@functools.cache` around a function.","Heavy and rare: import in the function. Types: `if TYPE_CHECKING:`.","3.15: `lazy import x`, `lazy from x import y`; trial with `-X lazy_imports=all`.","Containers: `python -m compileall`, `UV_COMPILE_BYTECODE=1`, a readiness probe.","Serverless: small package, few imports, clients once outside the handler.","Test in a new process: `\"pandas\" not in sys.modules`. Servers: load everything, then report ready."],
}),
/* == end startup-time == */
/* == benchmarking == */
'benchmarking': lesson({
  min: 34,
  learn: ["Measure a small piece of code with timeit without the usual mistakes","Choose the right clock","Explain why the same code takes a different time at each run","Compare two versions so that chance does not decide","Measure how the time grows, not only how long it takes","Judge whether a faster function makes the program faster"],
  met: ["Input", "Operation", "Result"],
  boxes: [["code","The code","code","two versions"],["clock","The clock","clock","perf_counter"],["noise","The noise","chart","everything else on the computer"],["say","The verdict","scale","faster, slower or unknown"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Is it faster now?", h: "Twenty per cent faster, says who?", 
      p: ["The tram company has a page that shows the next trams at a stop. A colleague has rewritten the function `next_trams` and writes: “20 per cent faster!” They measured once before and once after, with `time.time()`, on a laptop with a video call running. You try it, and the new version is 5 per cent slower. You try again, and now it is 11 per cent faster. Who is right?",
          "Nobody knows yet, for the measurement was not good enough to see such a difference. A computer does a hundred things at once, and a time is never a fixed number but a **distribution**. Honest benchmarking means: measure the right thing, repeat it often enough, know the noise, and only then say “faster”. This lesson deals with small pieces of code. Where the time of a whole program goes is shown by the profilers in the next lesson."],
      c: ["key","One measurement is an anecdote. A time is a distribution, and you compare distributions."], on: ["say"], o: {"mem":{"l":"Is it faster now?","c":["old 100 ms, new 80 ms, each measured once","repeated twice","5 % slower, then 11 % faster"],"hl":[2]}},
      f: [["say","mem","good","repeated twice"]], note: "python -m timeit -s \"from trams import next_trams, plan\" \"next_trams(plan, 'Harbour')\"", m: ["old 100 ms, new 80 ms, each measured once","repeated twice","5 % slower, then 11 % faster"] },
    { tag: "CONCEPT", n: "timeit", h: "How do you measure something that takes a microsecond?", 
      p: ["A single call of a quick function takes less time than reading the clock. So the module **timeit** calls it many times in a loop and divides. `python -m timeit -s \"setup\" \"statement\"` first finds out how many loops are needed to reach 0.2 seconds. Then it repeats this whole measurement five times and prints the best: `100000 loops, best of 5: 2.39 usec per loop`. The setup in `-s` runs before and is not counted.",
          "In code you write `timeit.repeat(lambda: f(data), number=1000, repeat=5)` and get a list with five total times, which you divide by 1000 yourself. While measuring, timeit switches the **garbage collector** off, so that it does not strike by chance. If creating many objects belongs to your function, switch it on in the setup with `gc.enable()`. In Python 3.15 you can set the target time with `--target-time`, for quieter results."],
      c: ["key","Many loops, several repeats, setup apart. `python -m timeit` finds the number of loops by itself."], on: ["code"], o: {"mem":{"l":"timeit","c":["a call of 2 µs","100,000 loops, five times","best of 5: 2.39 usec per loop"],"hl":[2]}},
      f: [["code","mem","good","100,000 loops, five times"]], note: "min(timeit.repeat(\"f(data)\", globals=globals(), number=1000)) / 1000", m: ["a call of 2 µs","100,000 loops, five times","best of 5: 2.39 usec per loop"] },
    { tag: "THEORY", n: "The clocks", h: "Which clock is the right one?", 
      p: ["`time.time()` is the time of day. It may jump, because the computer compares itself with a server on the internet, and then a function has taken minus three milliseconds. For durations take **`time.perf_counter()`**: it only runs forward and has the finest steps the system offers, mostly below a microsecond. Its value has no meaning of its own, only the difference counts. `perf_counter_ns()` returns whole nanoseconds, without rounding.",
          "`time.process_time()` counts only the time in which your process really **calculated**, over all its threads. While it sleeps or waits for the network, this clock stands still. The comparison of the two tells a lot: one second by perf_counter but 0.05 by process_time means that the code is waiting, and a quicker algorithm would not help. On Windows its steps are rough, 15.6 milliseconds, so measure long enough with it."],
      c: ["key","perf_counter for durations, process_time for pure calculation. Never time.time()."], on: ["clock"], o: {"mem":{"l":"The clocks","c":["sleep(1), then a short calculation","perf_counter, process_time","1.05 s and 0.05 s: it waits"],"hl":[2]}},
      f: [["clock","mem","good","perf_counter, process_time"]], note: "start = time.perf_counter(); f(); print(time.perf_counter() - start)", m: ["sleep(1), then a short calculation","perf_counter, process_time","1.05 s and 0.05 s: it waits"] },
    { tag: "PROBLEM", n: "Noise", h: "Why does the same code take a different time?", 
      p: ["The code is the same, the numbers are the same, but the times are 81, 80, 95, 80, 140 milliseconds. Between them something else ran: the virus scanner, a browser tab, the operating system. The processor changes its clock speed with its temperature, and a laptop on battery is slower. Data may lie in the cache or not. All these disturbances have one thing in common: they make it **slower**, never quicker than the machine can.",
          "So for small pieces of pure calculation the **minimum** is a good value: the run with the least disturbance. The mean is pulled up by a single hiccup. For things that vary by nature, such as network calls, the minimum lies, since users do not get the best case; there take the median and high percentiles. In any case look at the spread. If the runs differ by 10 per cent, you cannot prove a gain of 5 per cent with them."],
      c: ["warn","Noise only adds time. Minimum for pure calculation, median and percentiles for everything else, and always look at the spread."], bad: ["noise"], o: {"mem":{"l":"Noise","c":["81, 80, 95, 80, 140 ms","mean, median, minimum","95.2, 81, 80"],"hl":[2]}},
      f: [["noise","mem","bad","mean, median, minimum"]], note: "statistics.median(times), min(times), max(times) - min(times)", m: ["81, 80, 95, 80, 140 ms","mean, median, minimum","95.2, 81, 80"] },
    { tag: "PROBLEM", n: "The wrong thing", h: "What do many benchmarks really measure?", 
      p: ["A benchmark always gives a number, even if it measures nonsense. `timeit(\"24 * 60 * 60\")` measures nothing: the compiler has already calculated 86400. `data.sort()` in the loop sorts once, and all further rounds receive a sorted list, the easiest case. An iterator is empty after the first round. A function with `@cache` is called once and then only looked up. And if the test data are created inside, you measure `random`.",
          "So first check that both versions deliver the **same result**, and then look at what the loop contains. Create fresh data for each round if the function changes them: `sorted(data)` or `data.copy()`, whose time you know. Use data like the real ones: the real length, real texts, as many hits and misses as in life. With ten stops everything is quick. The company has 1,200 stops and 90,000 departures a day."],
      c: ["warn","Folded constants, sorted lists, empty iterators, filled caches: check what the second round still does."], bad: ["code"], o: {"mem":{"l":"The wrong thing","c":["data.sort() a thousand times","sorted after the first round","you measure sorting a sorted list"],"hl":[2]}},
      f: [["code","mem","bad","sorted after the first round"]], note: "timeit.repeat(\"d = data.copy(); d.sort()\", globals=globals())", m: ["data.sort() a thousand times","sorted after the first round","you measure sorting a sorted list"] },
    { tag: "CONCEPT", n: "Warming up", h: "Why is the first run always slower?", 
      p: ["The first call imports modules, opens files, fills caches and creates objects that are later reused. The interpreter itself warms up as well: since Python 3.11 it replaces general instructions by **specialised** ones after a few rounds, when `a + b` has always added two ints. With a JIT, whether that of PyPy, Numba or the experimental one of CPython, the difference is even larger, for machine code is created during the first rounds.",
          "What do you want to know? For a server that runs for days, the warm state counts: run some rounds without counting, then measure. For a command-line tool or a serverless function, each start is cold, and the **first** run is the only one there is. Then measure the whole process from outside, for example with `hyperfine \"python trams.py\"`. Do not mix the two, and write in the report which one you have measured."],
      c: ["key","Warm for servers, cold for tools. Decide first, then measure, and say which."], on: ["clock"], o: {"mem":{"l":"Warming up","c":["round 1: 9 ms, from round 3 on: 2 ms","throw the first rounds away","2 ms, the warm time"],"hl":[2]}},
      f: [["clock","mem","good","throw the first rounds away"]], note: "for _ in range(10): f(data)   # warm up, not counted", m: ["round 1: 9 ms, from round 3 on: 2 ms","throw the first rounds away","2 ms, the warm time"] },
    { tag: "CONCEPT", n: "pyperf", h: "What does a tool for serious measurements do?", 
      p: ["timeit runs in one process. But some of the noise is fixed **per process**: where in memory the objects lie, and with which random seed texts are hashed. So a process can be 3 per cent slower from start to end, and all five repeats agree about the wrong number. The package **pyperf** starts 20 processes one after the other, lets each warm up, takes three values from each, and calculates mean and spread over all.",
          "`python -m pyperf timeit -s … …` works like timeit. In a file you write `pyperf.Runner().bench_func(\"next\", next_trams, plan, \"Harbour\")` and save with `-o old.json`. If the runs are too different, pyperf warns that the result may be unstable. `pyperf system tune` makes Linux quieter, with a fixed clock speed. The core developers of Python use it to compare versions, in the collection `pyperformance`."],
      c: ["key","pyperf measures in many processes, with warm-up, and warns if the result is unstable."], on: ["noise"], o: {"mem":{"l":"pyperf","c":["one process: 80 ms ± 1","20 processes","82 ms ± 3, the honest spread"],"hl":[2]}},
      f: [["noise","mem","good","20 processes"]], note: "python -m pyperf timeit -s \"from trams import *\" \"next_trams(plan, 'Harbour')\" -o old.json", m: ["one process: 80 ms ± 1","20 processes","82 ms ± 3, the honest spread"] },
    { tag: "THEORY", n: "Two versions", h: "When may you say “faster”?", 
      p: ["You have 20 times of the old and 20 of the new version. The means differ by 3 per cent. Is that the code or chance? Think the other way round: **if both were equally quick**, how often would shuffling the 40 numbers give a difference as large as this one? If it happens in 30 of 100 cases, you have shown nothing. If it happens in 1 of 1,000, chance is a bad explanation. This is a permutation test, and ten lines of Python are enough.",
          "`pyperf compare_to old.json new.json` does it for you and otherwise writes “not significant”. Two more things: measure **alternately**, old, new, old, new, or else the laptop is warm and slow when the second version has its turn. And significant does not mean important. A proven gain of 0.5 per cent is not worth code that is harder to read. Decide beforehand from which size a gain would be worth it."],
      c: ["key","Would chance produce this difference too? Measure alternately, test, and then ask whether it matters."], on: ["say"], o: {"mem":{"l":"Two versions","c":["means differ by 3 %","shuffled 1,000 times, 300 differ as much","not proven"],"hl":[2]}},
      f: [["say","mem","good","shuffled 1,000 times, 300 differ as much"]], note: "python -m pyperf compare_to old.json new.json", m: ["means differ by 3 %","shuffled 1,000 times, 300 differ as much","not proven"] },
    { tag: "CONCEPT", n: "How it grows", h: "What does one number not show?", 
      p: ["For 100 departures the old version takes 5 µs and the new one 9 µs. With 90,000 it takes 4,500 µs, and the new one 12. Whoever measured only the small case would have thrown away the better version. So measure at **several sizes** and look at how the time grows. If you double the length and the time doubles, it is linear. If it becomes four times as much, it is quadratic, and with ten times the data you wait a hundred times as long.",
          "This doubling test is also **resistant to noise**: whether the factor is 2 or 4 can be seen on any laptop, even during a video call. It is even better to count instead of measuring: how many comparisons, database queries, allocated objects? These numbers are the same at each run. You can write them into an ordinary test: `next_trams` may ask the database only once, regardless of how many stops there are."],
      c: ["key","Double the input and look at the factor: 2 is linear, 4 is quadratic. Counting has no noise."], on: ["code"], o: {"mem":{"l":"How it grows","c":["n = 10,000 → 20,000","time × 1, × 2, × 4","constant (or log), linear, quadratic"],"hl":[2]}},
      f: [["code","mem","good","time × 1, × 2, × 4"]], note: "assert calls(n=200) <= calls(n=100) + 1", m: ["n = 10,000 → 20,000","time × 1, × 2, × 4","constant (or log), linear, quadratic"] },
    { tag: "PROBLEM", n: "The whole", h: "Does the page become faster too?", 
      p: ["The function is now ten times faster, but the page still takes 200 milliseconds. How? The function took 10 of the 200. Now it takes 1, and the page 191. This is **Amdahl’s law**: if a part has the share p of the time and becomes s times faster, the whole becomes 1 / ((1 − p) + p / s) times faster. With a share of 5 per cent the most that you can gain is 5 per cent, even with an infinitely fast function.",
          "So before every benchmark comes the question of the share, and only a profiler answers it. A micro benchmark is right when you already know that this line is the hot one, or when you write a library that others call a million times. Otherwise you optimise what is easy to measure instead of what is slow. And in the end measure the whole again: the request, the job, the start of the program, under conditions like in reality."],
      c: ["warn","Ten times faster at 5 per cent of the time is 4.7 per cent for the whole. Find the share first."], bad: ["say"], o: {"mem":{"l":"The whole","c":["share 5 %, ten times faster","1 / (0.95 + 0.005)","the page is 1.047 times faster"],"hl":[2]}},
      f: [["say","mem","bad","1 / (0.95 + 0.005)"]], note: "whole = 1 / ((1 - p) + p / s)", m: ["share 5 %, ten times faster","1 / (0.95 + 0.005)","the page is 1.047 times faster"] },
    { tag: "CONCEPT", n: "Under load", h: "What do users feel?", 
      p: ["A server has no “time per request”, it has a distribution. If 99 requests take 20 ms and one takes 2 seconds, the mean is 40 ms, a number that nobody ever experienced. So one gives **percentiles**: p50 is the middle, p99 the value that 99 per cent stay below. And whoever opens a page with 50 calls meets the p99 almost every second time, because 0.99 to the power of 50 is only 0.6.",
          "When testing under load there is a famous trap, *coordinated omission*. A tool sends a request, waits for the answer and then sends the next. If the server hangs for ten seconds, the tool sends nothing in this time, and in the list stands **one** slow request instead of the thousand that real users would have sent. Tools with a fixed rate, such as k6 with arrival rate or wrk2, count from the planned time. Measure throughput and latency together, for just below the limit the queue grows."],
      c: ["key","p50, p95 and p99 instead of the mean. Send at a fixed rate, whatever the server does."], on: ["noise"], o: {"mem":{"l":"Under load","c":["99 × 20 ms and 1 × 2,000 ms","mean 39.8 ms","p50 = 20 ms, slowest 2,000 ms"],"hl":[2]}},
      f: [["noise","mem","good","mean 39.8 ms"]], note: "statistics.quantiles(times, n=100)[98]   # p99", m: ["99 × 20 ms and 1 × 2,000 ms","mean 39.8 ms","p50 = 20 ms, slowest 2,000 ms"] },
    { tag: "SOLUTION", n: "In the CI", h: "How do you notice that it got slower?", 
      p: ["Programs become slower in small steps: 2 per cent here, 3 there, and after a year the page takes twice as long. So a few benchmarks belong into the CI. But the computers there are shared, and their noise is often 10 to 20 per cent. A fixed limit in milliseconds fails at random, and after the third false alarm nobody looks any more. Better: measure the old and the new version **on the same machine in the same job**, and compare the ratio.",
          "Alarm only for clear changes, for example above 20 per cent, and draw the course over weeks. `pytest-benchmark` and `asv` store such courses. Another way is to count **instructions** instead of time, with Valgrind, as the service CodSpeed does: this is repeatable to a fraction of a per cent. And tests that count queries or calls are the cheapest guards of all, because they never fail by chance."],
      c: ["key","Old against new on the same machine, generous limits, and count wherever it is possible."], on: ["say"], o: {"mem":{"l":"In the CI","c":["limit 100 ms on a shared CI machine","sometimes 95, sometimes 130","false alarms; the ratio new / old is steadier"],"hl":[2]}},
      f: [["say","mem","good","sometimes 95, sometimes 130"]], note: "assert new_time < 1.2 * old_time   # both measured alternately in this job", m: ["limit 100 ms on a shared CI machine","sometimes 95, sometimes 130","false alarms; the ratio new / old is steadier"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["First the share: does this piece take a part worth talking about? Then check that both versions return the same. Use realistic data and several sizes. Measure with perf_counter or timeit, warm up if the program runs long, repeat, alternately, in several processes. For calculations look at the minimum, for everything else at median and percentiles. Say “faster” only if chance does not explain it, and in the end measure the whole program once more.",
          "With this the question about `next_trams` is settled. The two versions are equal within the noise: the 20 per cent were the video call. But the doubling test showed that both grow quadratically with the number of departures, because each of them searches the whole list for each tram. This was the real find. Where in the program such places lie, without testing each function, is what the profiler shows. It is the next lesson."],
      c: ["key","Share, same result, real data, repeat, compare, whole. A difference below the noise is no difference."], on: ["say"], o: {"mem":{"l":"The rules","c":["“20 per cent faster”","measured alternately, 20 processes","not significant, but both are quadratic"],"hl":[2]}},
      f: [["say","mem","good","measured alternately, 20 processes"]], note: "timeit → pyperf → compare_to → the whole program", m: ["“20 per cent faster”","measured alternately, 20 processes","not significant, but both are quadratic"],
      table: [["Question","Tool"],["Which of two lines is quicker?","python -m timeit"],["Is a gain of 3 % real?","pyperf compare_to"],["Does it calculate or wait?","perf_counter against process_time"],["How does it grow?","doubling test, or counting"],["What do users feel?","p50, p95, p99 at a fixed rate"],["What does it bring for the whole?","Amdahl: 1 / ((1 − p) + p / s)"]] },
  ],
  code: { title: 'PYTHON', name: "measure.py", src: `import timeit

class FakeClock:
    """A clock that we move ourselves, so that this program prints the same every time."""
    def __init__(self): self.now = 0.0
    def __call__(self): return self.now

def calibrate(call, clock, target=0.2):
    """What \`python -m timeit\` does: 1, 2, 5, 10, 20, 50 … loops, until it takes long enough."""
    number = 1
    while True:
        for factor in (1, 2, 5):
            n = number * factor
            start = clock()
            for _ in range(n): call()
            if clock() - start >= target: return n, (clock() - start) / n
        number *= 10

clock = FakeClock()
def costs(seconds):
    def call(): clock.now += seconds
    return call
for seconds in (0.5, 0.003, 0.0001):
    n, each = calibrate(costs(seconds), clock)
    print(f"a call of {seconds * 1000:5} ms → {n:4} loops, {each * 1000:.3g} ms per loop")

# the real thing, with a difference that no noise can hide
stops = [f"stop {i}" for i in range(20_000)]
as_set = set(stops)
slow = min(timeit.repeat(lambda: "nowhere" in stops, number=20, repeat=3))
fast = min(timeit.repeat(lambda: "nowhere" in as_set, number=20, repeat=3))
print("list and set agree:", ("nowhere" in stops) == ("nowhere" in as_set), "  set more than 10 times faster:", slow > 10 * fast)

# measuring nothing: the compiler has done the work already
print("constants of the function:", 86400 in (lambda: 24 * 60 * 60).__code__.co_consts)`, out: `a call of 500.0 ms →    1 loops, 500 ms per loop
a call of   3.0 ms →  100 loops, 3 ms per loop
a call of   0.1 ms → 5000 loops, 0.1 ms per loop
list and set agree: True   set more than 10 times faster: True
constants of the function: True
` },
  codes: [{ title: 'PYTHON', name: "waiting.py", local: "the browser counts waiting as calculation", src: `import time

def both(f):
    """The time on the wall, and the time in which this process really calculated."""
    wall, cpu = time.perf_counter(), time.process_time()
    f()
    return time.perf_counter() - wall, time.process_time() - cpu

def waits(): time.sleep(0.4)
def calculates():
    end = time.perf_counter() + 0.4
    while time.perf_counter() < end: sum(range(1000))

for f in (waits, calculates):
    wall, cpu = both(f)
    print(f"{f.__name__:10}  long on the wall: {wall > 0.35}   calculated for much of it: {cpu > 0.12}")`, out: `waits       long on the wall: True   calculated for much of it: False
calculates  long on the wall: True   calculated for much of it: True
` }, { title: 'PYTHON', name: "verdict.py", src: `import random, statistics as st

rng = random.Random(5)
def run(true_ms, n=20):
    """Simulated times: the true value, a little noise, and now and then a hiccup. Noise only adds."""
    return [true_ms + rng.expovariate(1 / 2) + (rng.uniform(20, 60) if rng.random() < 0.1 else 0) for _ in range(n)]

def report(name, times):
    print(f"{name:11} min {min(times):6.1f}   median {st.median(times):6.1f}   mean {st.mean(times):6.1f}   max {max(times):6.1f}")

def by_chance(old, new, rounds=2000):
    """Permutation test: how often do shuffled numbers differ as much as the real ones?"""
    real, pool, hits = abs(st.median(old) - st.median(new)), old + new, 0
    for _ in range(rounds):
        rng.shuffle(pool)
        hits += abs(st.median(pool[:len(old)]) - st.median(pool[len(old):])) >= real
    return hits / rounds

old, same, better = run(80), run(80), run(74)
for name, times in (("old", old), ("same code", same), ("really new", better)): report(name, times)
for name, times in (("same code", same), ("really new", better)):
    p = by_chance(old, times)
    print(f"old against {name}: chance does it in {p:.1%} of the cases → {'faster' if p < 0.01 else 'not proven'}")

def whole(share, times_faster): return 1 / ((1 - share) + share / times_faster)
print("Amdahl:", *(f"share {p:.0%}, 10 × faster → whole {whole(p, 10):.2f} ×;" for p in (0.05, 0.5, 0.95)))

latency = [20] * 99 + [2000]
print("mean", st.mean(latency), " p50", st.median(latency), " slowest", max(latency), f"  page with 50 calls hits a slow one: {1 - 0.99 ** 50:.0%}")`, out: `old         min   80.0   median   81.7   mean   82.2   max   88.1
same code   min   80.0   median   83.2   mean   96.0   max  141.8
really new  min   74.1   median   75.7   mean   82.1   max  133.8
old against same code: chance does it in 14.2% of the cases → not proven
old against really new: chance does it in 0.0% of the cases → faster
Amdahl: share 5%, 10 × faster → whole 1.05 ×; share 50%, 10 × faster → whole 1.82 ×; share 95%, 10 × faster → whole 6.90 ×;
mean 39.8  p50 20.0  slowest 2000   page with 50 calls hits a slow one: 39%
` }, { title: 'PYTHON', name: "growth.py", src: `from bisect import bisect_right
from collections import defaultdict

class Counter:
    n = 0

def next_trams_scan(departures, stop, now):
    """Looks at every departure of the day."""
    found = []
    for s, minute in departures:
        Counter.n += 1
        if s == stop and minute > now: found.append(minute)
    return sorted(found)[:3]

def make_index(departures):
    index = defaultdict(list)
    for s, minute in sorted(departures): index[s].append(minute)
    return index

def next_trams_index(index, stop, now):
    minutes = index[stop]
    def key(m): Counter.n += 1; return m                           # counts the looks of the binary search
    i = bisect_right(minutes, now, key=key)
    return minutes[i:i + 3]

def plan(n): return [(f"stop {i % 40}", (i * 7) % 1440) for i in range(n)]

print(f"{'n':>7} {'scan':>8} {'factor':>7} {'index':>6}")
before = None
for n in (2_000, 4_000, 8_000, 16_000):
    departures = plan(n)
    index = make_index(departures)
    Counter.n = 0; a = next_trams_scan(departures, "stop 7", 600); scan = Counter.n
    Counter.n = 0; b = next_trams_index(index, "stop 7", 600); looked = Counter.n
    assert a == b                                                  # first the same result, then the speed
    print(f"{n:>7} {scan:>8} {'' if before is None else format(scan / before, '.1f'):>7} {looked:>6}")
    before = scan`, out: `      n     scan  factor  index
   2000     2000              5
   4000     4000     2.0      7
   8000     8000     2.0      8
  16000    16000     2.0      9
` }, { title: 'PYTHON', name: "bench_trams.py", norun: true, src: `# python bench_trams.py -o new.json      (20 processes, warm-up, 3 values each)
# python -m pyperf compare_to old.json new.json --table
import pyperf
from trams import load_plan, next_trams

plan = load_plan("tests/real_day.csv")                              # 90,000 departures, like in reality

def fresh(loops):
    """For functions that change their data: copy outside of the measured time."""
    copies = [plan.copy() for _ in range(loops)]
    start = pyperf.perf_counter()
    for p in copies: p.sort_by_time()
    return pyperf.perf_counter() - start

runner = pyperf.Runner()
runner.bench_func("next_trams, busy stop", next_trams, plan, "Harbour")
runner.bench_func("next_trams, unknown stop", next_trams, plan, "nowhere")
runner.bench_time_func("sort_by_time", fresh)` }, { title: 'SHELL', name: "commands.sh", src: `python -m timeit -s "d = list(range(1000))" "sum(d)"          # quick look
python -m timeit --target-time 1 "sorted(range(1000, 0, -1))"   # Python 3.15: longer, quieter
python -m pyperf timeit -s "d = list(range(1000))" "sum(d)" -o old.json
python -m pyperf compare_to old.json new.json                   # or: "not significant"
sudo python -m pyperf system tune                               # Linux: fixed clock speed
hyperfine --warmup 3 "python trams.py" "python trams_new.py"   # whole processes from outside` }],
  quiz: [["Which value do you take for a pure calculation measured ten times?",["The mean","The minimum","The maximum"],1,"Noise only adds time, so the quickest run is the least disturbed one."],["perf_counter says 2 s, process_time 0.05 s. What does it mean?",["The code mostly waits","The clock is broken","The code calculates on 40 cores"],0,"A quicker algorithm would not help here."],["A function has 5 % of the time and becomes 100 times faster. How much faster is the whole?",["100 times","5 times","About 5 per cent"],2,"Amdahl: 1 / (0.95 + 0.0005) = 1.05."]],
  cheat: ["Quick: `python -m timeit -s \"setup\" \"statement\"`, in code `min(timeit.repeat(f, number=1000)) / 1000`.","Clock: `time.perf_counter()` for durations, `time.process_time()` for calculation, never `time.time()`.","Traps: folded constants, `sort()` of a sorted list, empty iterators, filled caches, data too small.","Minimum for pure calculation; median, p95 and p99 for everything with waiting.","Serious: `pyperf` (20 processes, warm-up), `compare_to` tells you if it is significant.","Doubling test: factor 2 = linear, 4 = quadratic. Counting has no noise.","Amdahl: whole = 1 / ((1 − p) + p / s). Look for the share p first.","CI: old against new in the same job, limit above 20 %, count queries and calls."],
}),
/* == end benchmarking == */
/* == cpu-profiling == */
'cpu-profiling': lesson({
  min: 36,
  learn: ["Find the slow place with cProfile and read its table","Tell own time from cumulative time","Explain how a sampling profiler works and when it is the better choice","Use py-spy and profiling.sampling of Python 3.15 on a running program","Read a flame graph","Avoid the typical wrong conclusions"],
  met: ["Input", "Operation", "Result"],
  boxes: [["code","The program","code","1,000 functions"],["trace","Tracing profiler","eye","counts every call"],["sample","Sampling profiler","clock","looks 1,000 times a second"],["graph","The picture","flag","where the time goes"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Where does the time go?", h: "Three seconds, but where?", 
      p: ["Every morning the tram company calculates its board: load the timetable, sort out the stops, calculate delays, write the page. It takes three seconds. The team has guesses: “Surely the calculation of the delays”, “No, loading the file”. Someone already rewrites the delays with NumPy. After two days they are ten times faster, and the board takes 2.9 seconds. The delays were only a tenth of a second.",
          "People guess badly about where a program spends its time, even in their own code. A **profiler** measures it. There are two kinds. A tracing profiler notes every single call, and a sampling profiler looks at regular intervals at what the program is doing right now. This lesson shows both, their pictures, and the mistakes one can make when reading them. The typical result is surprising: a few lines take nearly all the time."],
      c: ["key","Do not guess. Profile first, then change the place that takes the time."], bad: ["code"], o: {"mem":{"l":"Where does the time go?","c":["3.0 s, two days of work on the delays","profile: delays 0.1 s, find_stop 2.4 s","the work went to the wrong place"],"hl":[2]}},
      f: [["code","mem","bad","profile: delays 0.1 s, find_stop 2.4 s"]], note: "python -m cProfile -s cumtime board.py", m: ["3.0 s, two days of work on the delays","profile: delays 0.1 s, find_stop 2.4 s","the work went to the wrong place"] },
    { tag: "CONCEPT", n: "cProfile", h: "What does Python bring along?", 
      p: ["**cProfile** is in the standard library and needs no change in the code: `python -m cProfile -s cumtime board.py` runs the program and then prints a table with one line per function. In the code, for a single part, you write `with cProfile.Profile() as p:` and afterwards `pstats.Stats(p).sort_stats(\"cumtime\").print_stats(15)`. With `-o board.prof` the result goes to a file, which `snakeviz` shows as a picture.",
          "cProfile is a **tracing** profiler: the interpreter reports to it each call and each return, also those of functions written in C, such as `str.split`. So the number of calls is exact, and it is the same at each run. The price: every call costs a little extra, and a program with many tiny functions can become twice as slow. In Python 3.15 it has the new name `profiling.tracing`; `cProfile` goes on working."],
      c: ["key","`python -m cProfile -s cumtime program.py`: every call counted, no change in the code."], on: ["trace"], o: {"mem":{"l":"cProfile","c":["board.py","cProfile notes call and return","900,000 calls, one line per function"],"hl":[2]}},
      f: [["trace","mem","good","cProfile notes call and return"]], note: "with cProfile.Profile() as p: main()", m: ["board.py","cProfile notes call and return","900,000 calls, one line per function"] },
    { tag: "THEORY", n: "The table", h: "What do tottime and cumtime mean?", 
      p: ["Each line has five numbers and a name. **ncalls**: how often the function was called. **tottime**: the time in the function itself, without the functions that it calls. **cumtime**: the time from its beginning to its end, with everything it calls. `main` therefore always stands at the top by cumtime, with nearly the whole time, but with a tottime of almost zero: it does nothing itself, it only gives orders.",
          "Read in two steps. Sorted by cumtime, go from the top down: which branch takes the time? `main` 3.0, below it `match_stops` 2.5, below it `find_stop` 2.4. Then sorted by tottime: who does the work itself? If a function has a large tottime and **few** calls, its own code is slow. If it has a tiny time per call but **a million** calls, the function is innocent: the question is who calls it so often. `print_callers(\"find_stop\")` answers that."],
      c: ["key","tottime = own work. cumtime = with everything below. Many calls: look at the caller."], on: ["trace"], o: {"mem":{"l":"The table","c":["find_stop: ncalls 90,000, tottime 2.4, cumtime 2.4","27 µs per call, but 90,000 calls","who calls it so often?"],"hl":[2]}},
      f: [["trace","mem","good","27 µs per call, but 90,000 calls"]], note: "stats.sort_stats(\"tottime\").print_stats(10); stats.print_callers(\"find_stop\")", m: ["find_stop: ncalls 90,000, tottime 2.4, cumtime 2.4","27 µs per call, but 90,000 calls","who calls it so often?"] },
    { tag: "PROBLEM", n: "The profiler disturbs", h: "Can you trust the times?", 
      p: ["A tracing profiler adds a fixed cost to every call. For a function that runs for a second you do not notice it. But a small function that needs 50 nanoseconds may appear three times as expensive. So the table exaggerates code with many small calls, and undervalues long loops without calls. Whoever then writes everything into one large function has a nicer profile, and the program without the profiler is hardly faster.",
          "Two more limits: cProfile shows **functions**, not lines. In a function of 200 lines you do not see which one is slow. Line profilers such as `line_profiler` help there, for a few marked functions, at an even higher price. And by default cProfile only watches the thread in which it was started. So use its *counts*, which are exact, and take its *times* as hints. Check each improvement with a benchmark without a profiler."],
      c: ["warn","Tracing makes small functions look expensive. Counts are exact, times are hints. Check without the profiler."], bad: ["trace"], o: {"mem":{"l":"The profiler disturbs","c":["tiny(): really 50 ns, with cProfile 150 ns","× 1,000,000 calls","0.1 s too much in the table"],"hl":[2]}},
      f: [["trace","mem","bad","× 1,000,000 calls"]], note: "kernprof -l -v board.py   # line_profiler, for functions with @profile", m: ["tiny(): really 50 ns, with cProfile 150 ns","× 1,000,000 calls","0.1 s too much in the table"] },
    { tag: "CONCEPT", n: "Sampling", h: "How can you measure without touching the program?", 
      p: ["Walk past an office a hundred times a day and look in at the window. If someone is telephoning 60 times, they telephone about 60 per cent of the day. You need not note each call. So works a **sampling profiler**: a thousand times a second it looks at which functions are on the stack at this moment, and counts. The program does not notice it, or hardly, however many calls it makes.",
          "The result is a statistic. After 1,000 samples a share of 60 per cent is true to within about 3 points. Something that takes 0.01 per cent of the time may be missing entirely, but this is no loss, because it is not worth improving anyway. What you do **not** get is the number of calls: “300 samples in find_stop” can be one long call or a million short ones. For this the tracing profiler is there. The two complement each other."],
      c: ["key","Look at regular intervals and count. Hardly any overhead, shares instead of counts."], on: ["sample"], o: {"mem":{"l":"Sampling","c":["1,000 looks at the stack","800 × main → match_stops → find_stop","80 % of the time, ± 2.5 points"],"hl":[2]}},
      f: [["sample","mem","good","800 × main → match_stops → find_stop"]], note: "error of a share p with n samples ≈ 2 · √(p · (1 − p) / n)", m: ["1,000 looks at the stack","800 × main → match_stops → find_stop","80 % of the time, ± 2.5 points"] },
    { tag: "CONCEPT", n: "py-spy", h: "The server is slow NOW. What do you do?", 
      p: ["**py-spy** is a program of its own that reads the memory of another Python process from outside. The slow server need not be restarted, need not be changed and does not know anything about it. `py-spy top --pid 4711` shows live which functions are taking the time, like the task manager. `py-spy record -o profile.svg --pid 4711 --duration 30` watches for 30 seconds and draws a flame graph. `py-spy dump --pid 4711` prints once where each thread is right now.",
          "With `--gil` it counts only threads that hold the GIL, and with `--native` it also looks into C extensions. Because reading foreign memory is a strong right, it usually needs root on Linux and macOS. In a container the capability `SYS_PTRACE` is needed. And py-spy must know the inner structures of your Python version: after a new Python release first look whether it is already supported."],
      c: ["key","py-spy looks into a running process from outside: top, record, dump. No restart, no change."], on: ["sample"], o: {"mem":{"l":"py-spy","c":["server with pid 4711, 100 % CPU","py-spy top --pid 4711","78 % in find_stop, seen after 5 seconds"],"hl":[2]}},
      f: [["sample","mem","good","py-spy top --pid 4711"]], note: "py-spy record -o profile.svg --pid 4711 --duration 30", m: ["server with pid 4711, 100 % CPU","py-spy top --pid 4711","78 % in find_stop, seen after 5 seconds"] },
    { tag: "VERSION", n: "profiling.sampling", h: "What is new in Python 3.15?", v: "3.15", 
      p: ["Python 3.15 brings a sampling profiler along, in the new package **profiling**. `python -m profiling.sampling run board.py` starts and measures a program, `attach 4711` measures a running process, and `dump 4711` prints its stacks. It takes 1,000 samples per second by default, and more on request with `-r 10khz`. Like py-spy it reads from outside, so the program hardly becomes slower. Its nickname is *Tachyon*.",
          "The output is chosen by an option: a table, `--flamegraph`, `--heatmap` with the times at each source line, `--gecko` for the Firefox Profiler, `--collapsed` as plain text, or `--live` as a display that is updated all the time. `--mode cpu` leaves out waiting, `--mode gil` counts only while the GIL is held, and `--async-aware` puts the tasks of asyncio in order. The profiler and the target must have the same minor version. The old pure-Python module `profile` will disappear in 3.17."],
      c: ["key","Python 3.15: `python -m profiling.sampling run | attach | dump`, with flame graph, without a package."], on: ["sample"], o: {"mem":{"l":"profiling.sampling","c":["running process 4711","python -m profiling.sampling attach --flamegraph -o f.html 4711","the picture in the browser"],"hl":[2]}},
      f: [["sample","mem","good","python -m profiling.sampling attach --flamegraph -o f.html 4711"]], note: "python -m profiling.sampling run --flamegraph -o board.html board.py", m: ["running process 4711","python -m profiling.sampling attach --flamegraph -o f.html 4711","the picture in the browser"] },
    { tag: "CONCEPT", n: "The flame graph", h: "How do you read the picture?", 
      p: ["Every sample is a stack: `main; match_stops; find_stop`. In a **flame graph** each function is a box. It lies on (or in the other direction hangs under) the one that called it. The **width** is the share of the samples, that is, the time. All samples with the same path are put together into one box. Depth only means how deep the calls are nested, and says nothing about time. The colours usually mean nothing either.",
          "Attention: the horizontal axis is **not the course of time**. The boxes are sorted by name. Whether `load` ran before or after `render` cannot be seen. Look for broad boxes that have nothing, or little, beyond them: a **plateau** is a function that works itself. A tall thin tower is deep but cheap. If you compare before and after, a *differential* flame graph colours what has grown and what has shrunk."],
      c: ["key","Width = share of time. Look for broad plateaus. The horizontal axis is not a course of time."], on: ["graph"], o: {"mem":{"l":"The flame graph","c":["find_stop: 80 % broad, nothing beyond it","a plateau: its own work","start here"],"hl":[2]}},
      f: [["graph","mem","good","a plateau: its own work"]], note: "main;match_stops;find_stop 812", m: ["find_stop: 80 % broad, nothing beyond it","a plateau: its own work","start here"], hub: [["java","jfr-jmc-profiling"]] },
    { tag: "THEORY", n: "Wall or CPU", h: "Is it calculating at all?", 
      p: ["A page takes two seconds, and the processor is bored. A profiler that only counts **CPU time** shows nothing special, because waiting costs no CPU time. A profiler for **wall time** counts every sample, also the ones in which the thread waits for the database, a lock or `time.sleep`. Then the function that reads from the socket becomes the broadest box. Both are true. You only have to know which one you are looking at.",
          "cProfile measures wall time by default. py-spy leaves out idle threads unless you give `--idle`. profiling.sampling starts with wall and has `--mode cpu`. A rule: if the machine is at its limit, look at CPU time. If users wait and the machine is idle, look at wall time. In programs with asyncio waiting tasks are not on the stack at all, and an ordinary profiler shows only the event loop. There you need one that knows tasks, or a trace of the request."],
      c: ["key","Machine busy: CPU time. Users wait and the machine is idle: wall time."], on: ["sample"], o: {"mem":{"l":"Wall or CPU","c":["handler: 1.9 s waiting for SQL, 0.1 s calculating","CPU profile: 0.1 s in render","wall profile: 1.9 s in recv"],"hl":[2]}},
      f: [["sample","mem","good","CPU profile: 0.1 s in render"]], note: "python -m profiling.sampling run --mode cpu board.py", m: ["handler: 1.9 s waiting for SQL, 0.1 s calculating","CPU profile: 0.1 s in render","wall profile: 1.9 s in recv"] },
    { tag: "CASE", n: "From profile to repair", h: "What was it with the tram board?", 
      p: ["The profile of the board: 80 per cent of the time in `find_stop`, called 90,000 times by `match_stops`. The function runs through the list of the 1,200 stops and compares the name. Per call that is 27 microseconds, not much. But for 90,000 departures it is 2.4 seconds, and 54 million comparisons. The repair is one line: build a dict `{name: stop}` once and look it up. Then `find_stop` disappears from the profile.",
          "Now profile **again**, for the picture has changed. The whole takes 0.6 seconds, and now loading the file with 0.4 is the broadest box. Whether this is worth more work is decided by the goal: the board has to be ready in one second, so stop. This is the whole method: set a goal, profile, change the broadest thing, measure, profile again, stop at the goal. The delays with NumPy were never needed."],
      c: ["key","Goal, profile, change one thing, measure again, stop at the goal."], on: ["code"], o: {"mem":{"l":"From profile to repair","c":["find_stop in a list: 2.4 s","dict built once","0.01 s; whole 3.0 s → 0.6 s"],"hl":[2]}},
      f: [["code","mem","good","dict built once"]], note: "by_name = {s.name: s for s in stops}", m: ["find_stop in a list: 2.4 s","dict built once","0.01 s; whole 3.0 s → 0.6 s"] },
    { tag: "PROBLEM", n: "Wrong conclusions", h: "What does a profile not show?", 
      p: ["A profile shows where time goes, not whether it is **necessary**. A function that calls `json.loads` 500 times makes json look slow. The real mistake is that the same file is read 500 times. So always ask upwards: why is this called at all, and why so often? The best optimisation is often a call that no longer happens. Do not begin with the leaf, begin with the question who needs it.",
          "More traps: profiling with toy data, where start and imports dominate. Profiling the first request, in which caches are still empty. Profiling on the laptop, although the server has other data and another load. Recursion: cumtime is then hard to interpret. A mean over an hour, in which the one slow minute disappears. And the garbage collector: its time appears at whichever function just happened to create the object that set it off."],
      c: ["warn","The profile says where, not why. Ask the caller, and use real data under a real load."], bad: ["graph"], o: {"mem":{"l":"Wrong conclusions","c":["json.loads: 60 % of the time","who calls? load_config, 500 times","read it once"],"hl":[2]}},
      f: [["graph","mem","bad","who calls? load_config, 500 times"]], note: "stats.print_callers(\"loads\")", m: ["json.loads: 60 % of the time","who calls? load_config, 500 times","read it once"] },
    { tag: "TRADE-OFF", n: "Which tool?", h: "Which one do you reach for?", 
      p: ["On your own computer, with a script that you can restart, begin with cProfile or with `profiling.sampling run`. You get an overview in one minute, and exact counts from cProfile. If a single function stands out and is long, a line profiler shows the lines, or the heat map in 3.15. `pyinstrument` samples as well and prints a readable tree, and `scalene` tells Python time from C time and shows memory next to it.",
          "In production only sampling is an option, from outside, because it hardly slows anything down: py-spy, or `profiling.sampling attach` from 3.15 on. Large companies let a sampler run **all the time** on all servers at a low rate, called continuous profiling, for example with Pyroscope or Parca. Then you can ask on Tuesday what was different on Monday at 14:05. But if the problem is between services, no profiler helps, only distributed tracing."],
      c: ["key","Script: cProfile. Server: py-spy or profiling.sampling. Always on: continuous profiling. Between services: tracing."], on: ["graph"], o: {"mem":{"l":"Which tool?","c":["“slow yesterday at 14:05”","continuous profiling, compared with 13:05","a new regular expression, 30 % of the CPU"],"hl":[2]}},
      f: [["graph","mem","good","continuous profiling, compared with 13:05"]], note: "py-spy top --pid 4711   # does not disturb the server", m: ["“slow yesterday at 14:05”","continuous profiling, compared with 13:05","a new regular expression, 30 % of the CPU"] },
    { tag: "RECAP", n: "The method", h: "What do you take along?", 
      p: ["Set a goal. Look whether the machine calculates or waits. Profile with real data. Read from the top: cumtime shows the branch, tottime the worker, ncalls whether it is called too often. In a flame graph look for broad plateaus. Then ask upwards whether the work is needed at all. Change one thing, check with a benchmark without the profiler, profile again, and stop when the goal is reached.",
          "Tracing counts every call exactly and slows down. Sampling looks now and then, hardly disturbs and can look into running servers. From 3.15 on, both live in the package `profiling`. The board is ready in 0.6 seconds, thanks to one dict. But at the end of the week the server of the departures page is stopped by the operating system: not enough memory, once more. A profiler for time does not help with that. The next lesson shows the one for **memory**."],
      c: ["key","Goal → profile → broadest thing → ask the caller → change → measure → stop."], on: ["graph"], o: {"mem":{"l":"The method","c":["3.0 s","profile, one dict, measured again","0.6 s, goal reached, finished"],"hl":[2]}},
      f: [["graph","mem","good","profile, one dict, measured again"]], note: "cProfile · profiling.sampling · py-spy · line_profiler · pyinstrument", m: ["3.0 s","profile, one dict, measured again","0.6 s, goal reached, finished"],
      table: [["Question","Tool"],["Which function, and how often?","cProfile (profiling.tracing)"],["What is the running server doing?","py-spy top, or profiling.sampling attach"],["Where is the thread stuck?","py-spy dump"],["Which line?","line_profiler, or --heatmap in 3.15"],["What was yesterday at 14:05?","continuous profiling"],["Which service is slow?","distributed tracing"]] },
  ],
  code: { title: 'PYTHON', name: "table.py", src: `import cProfile, pstats

STOPS = [f"stop {i}" for i in range(400)]
DEPARTURES = [f"stop {i * 7 % 400}" for i in range(2_000)]

def same(a, b): return a == b
def find_stop(name):
    for i, stop in enumerate(STOPS):
        if same(stop, name): return i
def match_stops(): return [find_stop(d) for d in DEPARTURES]
def render(found): return ", ".join(map(str, found))
def main(): return render(match_stops())

def profile(f):
    with cProfile.Profile() as p: result = f()
    table = pstats.Stats(p).stats                    # (file, line, name) → (calls, ncalls, tottime, cumtime, callers)
    return result, {name: v for (_, _, name), v in table.items()}

before, t = profile(main)
for name in ("main", "match_stops", "find_stop", "same"):
    calls = t[name][1]
    print(f"{name:12} ncalls {calls:7,}   called by {[c[2] for c in t[name][4]]}")
print("main: hardly any own time:", t["main"][2] < 0.1 * t["main"][3], "  find_stop has most of it:", t["find_stop"][3] > 0.8 * t["main"][3])

# the repair, and a second profile
INDEX = {name: i for i, name in enumerate(STOPS)}
def find_stop(name): return INDEX[name]
after, t2 = profile(main)
print("same result:", before == after, "  calls of same():", t2.get("same", (0, 0))[1])
print("more than 10 times faster:", t["main"][3] > 10 * t2["main"][3])`, out: `main         ncalls       1   called by []
match_stops  ncalls       1   called by ['main']
find_stop    ncalls   2,000   called by ['match_stops']
same         ncalls 401,000   called by ['find_stop']
main: hardly any own time: True   find_stop has most of it: True
same result: True   calls of same(): 0
more than 10 times faster: True
` },
  codes: [{ title: 'PYTHON', name: "sampler.py", local: "it needs a second thread that looks at the first", src: `import sys, threading, time
from collections import Counter

def busy(seconds):                                          # works by the clock, so the shares are fixed
    end = time.perf_counter() + seconds
    while time.perf_counter() < end: sum(range(50))
def load(): busy(0.5)
def find_stop(): busy(1.5)
def match_stops(): find_stop()
def main(): load(); match_stops()

def sample(f, every=0.002):
    """What a sampling profiler does: look at the stack again and again, and count."""
    target, stacks, stop = threading.get_ident(), Counter(), threading.Event()
    def look():
        while not stop.wait(every):
            frame, names = sys._current_frames()[target], []
            while frame: names.append(frame.f_code.co_name); frame = frame.f_back
            names.reverse()
            if "main" in names: stacks[";".join(names[names.index("main"):])] += 1
    watcher = threading.Thread(target=look); watcher.start()
    f(); stop.set(); watcher.join()
    return stacks

stacks = sample(main)
total = sum(stacks.values())
def share(name): return sum(n for s, n in stacks.items() if name in s.split(";")) / total
print("main is in every sample:", share("main") == 1)
print("find_stop between 50 and 95 %:", 0.5 < share("find_stop") < 0.95)
print("match_stops as broad as find_stop:", abs(share("match_stops") - share("find_stop")) < 0.1)
print("load is seen, but less often:", 0 < share("load") < share("find_stop"))`, out: `main is in every sample: True
find_stop between 50 and 95 %: True
match_stops as broad as find_stop: True
load is seen, but less often: True
` }, { title: 'PYTHON', name: "flame.py", src: `from collections import Counter

SAMPLES = """main;load;parse 90
main;load;read 60
main;match_stops;find_stop;same 330
main;match_stops;find_stop 400
main;match_stops 20
main;render 100"""

def read(text):
    for line in text.splitlines():
        path, n = line.rsplit(" ", 1)
        yield path.split(";"), int(n)

def flame(stacks, width=64):
    """Adds up all samples by their path. Width = share. Sorted by name, NOT by time."""
    total, boxes, own = 0, Counter(), Counter()
    for path, n in stacks:
        total += n
        own[path[-1]] += n                                 # the last one was just working itself
        for i in range(1, len(path) + 1): boxes[tuple(path[:i])] += n
    def draw(level, prefix, start, line):
        for path in sorted(p for p in boxes if len(p) == level and p[:-1] == prefix):
            size = round(boxes[path] / total * width)
            line.setdefault(level, [" "] * width)[start:start + size] = f"[{path[-1][:size - 2]:─^{size - 2}}]"
            draw(level + 1, path, start, line)
            start += size
        return line
    for level, line in sorted(draw(1, (), 0, {}).items()): print("".join(line).rstrip())
    return total, own

total, own = flame(read(SAMPLES))
print("\\nown time (plateaus):", ", ".join(f"{name} {n / total:.0%}" for name, n in own.most_common(4)))`, out: `[─────────────────────────────main─────────────────────────────]
[──load──][─────────────────match_stops──────────────────][rend]
[pars][re][──────────────────find_stop──────────────────]
          [───────same────────]

own time (plateaus): find_stop 40%, same 33%, render 10%, parse 9%
` }, { title: 'SHELL', name: "commands.sh", src: `python -m cProfile -s cumtime board.py | head -30                 # table, every call counted
python -m cProfile -o board.prof board.py && snakeviz board.prof  # as a picture
py-spy top --pid 4711                                             # the running server, live
py-spy record -o profile.svg --pid 4711 --duration 30             # flame graph
docker run --cap-add SYS_PTRACE …                                 # otherwise py-spy may not look
# Python 3.15, without a package:
python -m profiling.sampling run --flamegraph -o board.html board.py
python -m profiling.sampling attach -d 30 --mode cpu 4711
python -m profiling.sampling run --heatmap -o lines board.py      # times at each source line` }],
  quiz: [["A function has cumtime 3.0 s and tottime 0.001 s. What does it do?",["It calculates for 3 s itself","It calls others that take the time","It waits for a lock"],1,"Its own work is nothing. Go down to what it calls."],["The production server is at 100 % CPU. Which tool can look in without a restart?",["cProfile","timeit","py-spy, or profiling.sampling attach from 3.15 on"],2,"A sampler from outside reads the stacks of the running process."],["What does the width of a box in a flame graph mean?",["The share of samples, that is time","The number of calls","When the function ran"],0,"The horizontal axis is not a course of time, and calls are not counted."]],
  cheat: ["Overview: `python -m cProfile -s cumtime x.py`; in code `with cProfile.Profile() as p:` and `pstats.Stats(p)`.","tottime = the function itself, cumtime = with all it calls, ncalls = exact number of calls.","Many cheap calls: `print_callers(name)`, the caller is the problem.","Running process: `py-spy top | record | dump --pid N`; container needs SYS_PTRACE.","3.15: `python -m profiling.sampling run | attach | dump`, `--flamegraph`, `--heatmap`, `--mode cpu`.","Flame graph: width = share, look for plateaus, not a course of time.","CPU time if the machine is busy, wall time if users wait and it is idle.","Goal → profile → broadest thing → change → benchmark without profiler → again."],
}),
/* == end cpu-profiling == */
/* == memory-profiling == */
'memory-profiling': lesson({
  min: 36,
  learn: ["Tell a leak from a high but steady need for memory","Find the growing line with tracemalloc snapshots","Ask who still holds an object","Recognise the typical leaks in Python programs","Explain what reference cycles do and when the garbage collector works","Know why the operating system does not get memory back at once"],
  met: ["Input", "Operation", "Result"],
  boxes: [["proc","The server","server","grows all day"],["trace","tracemalloc","eye","which line created it"],["refs","The holder","key","who does not let go"],["gc","The collector","filter","finds cycles"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Killed again", h: "Why does the server need more every hour?", 
      p: ["The departures page of the trams runs well in the morning, with 200 megabytes. At noon it is 900, and in the evening the operating system kills it: *OOM killed*, out of memory. It is restarted, and the next day the same happens. Nobody has written `malloc` or forgotten a `free`, for in Python objects disappear by themselves. How can a Python program lose memory at all?",
          "It does not lose it. Every object is still **reachable**, some list, some dict or some closure is still holding it. A leak in Python is nearly always a collection that only grows. So there are two questions: *which line creates the objects that remain?* That is what **tracemalloc** answers. And *who is holding them?* For this you ask the garbage collector, or the tool objgraph. This lesson goes through both, and through the usual suspects."],
      c: ["key","A leak in Python: something still holds the objects. Find the line that creates them, then the one who holds them."], bad: ["proc"], o: {"mem":{"l":"Killed again","c":["200 MB in the morning, 900 at noon","two snapshots with tracemalloc","seen.append(…) in line 40 only grows"],"hl":[2]}},
      f: [["proc","mem","bad","two snapshots with tracemalloc"]], note: "kernel: Out of memory: Killed process 4711 (python)", m: ["200 MB in the morning, 900 at noon","two snapshots with tracemalloc","seen.append(…) in line 40 only grows"] },
    { tag: "THEORY", n: "How memory goes away", h: "When does Python free an object?", 
      p: ["Each object counts how many **references** point at it. A name, a place in a list, an attribute, an argument: each one counts. If one disappears, the count falls, and at zero CPython frees the object *at once*, without waiting for a collector. `del x` therefore does not delete an object, but only a name. If someone else still holds it, it stays. That is why the question about the holder is the important one.",
          "`weakref.ref(obj)` gives a reference that does **not** count. With it you can check whether an object is still alive: when it is gone, the call returns None. This is the best tool for a test against leaks. `sys.getsizeof(x)` shows only the object itself: for a list the row of pointers, not the things in it. A list with a thousand long texts is 8 kilobytes by this measure, although it holds megabytes."],
      c: ["key","Count zero → freed at once. `del` removes a name, not the object. A weakref shows whether it is still alive."], on: ["refs"], o: {"mem":{"l":"How memory goes away","c":["stop = Stop(); board.append(stop); del stop","the list still holds it","the object lives on"],"hl":[2]}},
      f: [["refs","mem","good","the list still holds it"]], note: "w = weakref.ref(stop); del stop; print(w() is None)", m: ["stop = Stop(); board.append(stop); del stop","the list still holds it","the object lives on"] },
    { tag: "CONCEPT", n: "tracemalloc", h: "Which line needs the memory?", 
      p: ["**tracemalloc** is in the standard library. After `tracemalloc.start()` Python notes for each piece of memory in which line it was created. `take_snapshot()` photographs the present state, and `snapshot.statistics(\"lineno\")` sorts by line: size, number, average. `get_traced_memory()` returns the present and the highest value. With `start(25)` it keeps up to 25 levels of the calls, so that you can also see who called the line.",
          "For leaks one snapshot is of little use, for the largest line is often simply the timetable, which is meant to be there. The **difference** is what helps: take one after the warm-up, send a thousand requests, take a second and call `after.compare_to(before, \"lineno\")`. What has grown by a thousand objects is suspicious. The price: the program becomes noticeably slower and needs more memory itself. So switch it on for a test, or for a few minutes on one server."],
      c: ["key","Two snapshots, compare_to: what grows with the number of requests is the leak."], on: ["trace"], o: {"mem":{"l":"tracemalloc","c":["snapshot, 1,000 requests, snapshot","compare_to(before, \"lineno\")","board.py:40 +1.9 MiB, +1,000 objects"],"hl":[2]}},
      f: [["trace","mem","good","compare_to(before, \"lineno\")"]], note: "for s in after.compare_to(before, \"lineno\")[:5]: print(s)", m: ["snapshot, 1,000 requests, snapshot","compare_to(before, \"lineno\")","board.py:40 +1.9 MiB, +1,000 objects"] },
    { tag: "CONCEPT", n: "Who holds it?", h: "Which object does not let go?", 
      p: ["You know now that `Request` objects remain. But who holds them? `gc.get_referrers(obj)` lists all containers that point at an object: a dict, a list, a frame, a closure. Ask on from there until you arrive at something that you know: the module `board`, its variable `_seen`. The package **objgraph** does this for you. `objgraph.show_growth()` shows which types have increased since the last call.",
          "`objgraph.show_backrefs(obj, max_depth=5)` draws the chain of the holders as a picture. Without a package you can count types yourself: `Counter(type(o).__name__ for o in gc.get_objects())`, twice, and the difference. This only sees objects that the collector tracks, such as instances, lists and dicts, but not texts and numbers. While you search, be careful with your own variables: the name `obj` in your debugger holds the object as well."],
      c: ["key","get_referrers or objgraph lead from the object to its holder, up to a name you know."], on: ["refs"], o: {"mem":{"l":"Who holds it?","c":["Request → list → dict of the module board","get_referrers, step by step","board._seen is the holder"],"hl":[2]}},
      f: [["refs","mem","good","get_referrers, step by step"]], note: "objgraph.show_growth(); objgraph.show_backrefs(objgraph.by_type(\"Request\")[0])", m: ["Request → list → dict of the module board","get_referrers, step by step","board._seen is the holder"] },
    { tag: "PROBLEM", n: "The usual suspects", h: "What does it nearly always turn out to be?", 
      p: ["First: a **dict as a cache without a limit**. `_cache[url] = page` works splendidly, and with each new address it grows. Take `lru_cache(maxsize=1000)`, or a cache with an expiry time. Second: `@lru_cache` or `@cache` on a **method**. The key contains `self`, so the cache holds each object for ever, with everything that hangs on it. Third: a list at module level into which something is only appended, for example statistics or “the last errors”.",
          "Fourth: listeners. Whoever registers with `events.subscribe(self.update)` and never signs off is held by the event system. Fifth: a stored exception. `last_error = e` holds the traceback, this the frames, and these **all local variables** of all functions in between, even the 50 megabytes of the file just read. Sixth: threads and tasks that never end, and what they have in their `contextvars` or local variables."],
      c: ["warn","Cache without a limit, cache on a method, global list, listener, stored exception, tasks that never end."], bad: ["refs"], o: {"mem":{"l":"The usual suspects","c":["@cache on Stop.next(self, minute)","the cache holds every self","90,000 stops a day that never go"],"hl":[2]}},
      f: [["refs","mem","bad","the cache holds every self"]], note: "self._next = functools.lru_cache(maxsize=500)(self._next)   # belongs to the object and dies with it", m: ["@cache on Stop.next(self, minute)","the cache holds every self","90,000 stops a day that never go"] },
    { tag: "CONCEPT", n: "Cycles", h: "What about objects that hold each other?", 
      p: ["A stop knows its line, and the line knows its stops. If both are no longer needed, each of them is still held by the other: neither count reaches zero. For such **reference cycles** CPython has a second mechanism, the *garbage collector*. Now and then it goes through all containers, subtracts the references that come from inside the group, and frees groups at which nobody points from outside any more.",
          "So cycles are no leaks in the strict sense, they only go **later**. When exactly is not fixed: after enough new containers have been created. If a cycle contains large things, such as images, memory may rise a lot until then. You can avoid cycles: the child holds its parent only by `weakref.ref`, or a `close()` cuts the connection. Do not call `gc.collect()` regularly as a cure: it is expensive and hides the cause."],
      c: ["key","Reference counting does not see cycles, the garbage collector does, but later. weakref for the way back avoids them."], on: ["gc"], o: {"mem":{"l":"Cycles","c":["line ↔ stop, both without a name","counts stay at 1","gc.collect() frees them both"],"hl":[2]}},
      f: [["gc","mem","good","counts stay at 1"]], note: "self.line = weakref.ref(line)   # the way back does not count", m: ["line ↔ stop, both without a name","counts stay at 1","gc.collect() frees them both"] },
    { tag: "THEORY", n: "The collector", h: "When does the garbage collector run?", 
      p: ["The collector sorts objects by age into three **generations**. Most objects die young, so it checks the young ones often and the old ones seldom. `gc.get_threshold()` shows when: for example 2,000 more containers created than freed, then the youngest generation is searched. Objects that survive move up. The oldest one is searched only when it is worth it, since that can take a tenth of a second or more with millions of objects.",
          "In 3.14.0 there was an *incremental* collector, which worked in small portions, with shorter pauses. But in practice some programs needed much more memory, and so the developers took it back: 3.14.5 and 3.15 have the generations again. For servers with many workers `gc.freeze()` before the fork is useful: it takes all objects that exist out of the search. `gc.callbacks` lets you measure how long the pauses are."],
      c: ["key","Three generations: young ones often, old ones seldom. 3.14.0 tried it incrementally and 3.14.5 took it back."], on: ["gc"], o: {"mem":{"l":"The collector","c":["2,000 more containers created than freed","generation 0 is searched","survivors move to generation 1"],"hl":[2]}},
      f: [["gc","mem","good","generation 0 is searched"]], note: "gc.get_threshold(), gc.get_stats(), gc.freeze()", m: ["2,000 more containers created than freed","generation 0 is searched","survivors move to generation 1"] },
    { tag: "PROBLEM", n: "It does not go down", h: "Why does the process stay large?", 
      p: ["You free a list with a million objects, tracemalloc shows zero, and the task manager still shows 300 megabytes. Is that a leak? No. Python gets small objects in **arenas** of a megabyte and gives an arena back to the system only when it is completely empty. A single object that survives in it keeps the whole arena. The memory is free for new Python objects, but the operating system does not see it.",
          "How do you tell the two apart? Repeat the work. If memory rises to 300 MB at the first large request and **stays** there after the hundredth, it is a high-water mark, not a leak. If it is 300, 420, 540, something grows. Against the high-water mark helps: not loading everything at once but in pieces, doing the big job in a process of its own that then ends, or letting workers restart after some thousand requests."],
      c: ["warn","Memory that stays high is not yet a leak. Memory that rises again with each repetition is one."], bad: ["proc"], o: {"mem":{"l":"It does not go down","c":["after round 1, 2, 3, 4","300, 302, 301, 302 MB","high-water mark, no leak"],"hl":[2]}},
      f: [["proc","mem","bad","300, 302, 301, 302 MB"]], note: "gunicorn --max-requests 2000 --max-requests-jitter 200 board:app", m: ["after round 1, 2, 3, 4","300, 302, 301, 302 MB","high-water mark, no leak"] },
    { tag: "CONCEPT", n: "memray", h: "What if the memory is not in Python?", 
      p: ["tracemalloc only sees what goes through Python’s own memory management. NumPy reports its arrays there, but many C libraries do not: an image library may need two gigabytes, and tracemalloc shows ten megabytes. **memray** by Bloomberg hangs itself between the program and the memory functions of the system. It sees *every* request for memory, from Python as well as from C, together with both call stacks.",
          "`python -m memray run board.py` writes a file, `memray flamegraph` makes a picture of it: the width is memory here, not time. `--leaks` shows what was still occupied at the end. `memray attach PID` looks into a running process. It works on Linux and macOS, on Windows only inside WSL. `pytest --memray` with the mark `limit_memory(\"50 MB\")` makes a test fail if a function needs too much."],
      c: ["key","tracemalloc sees Python memory. memray sees everything, C libraries too, and draws a flame graph of it."], on: ["trace"], o: {"mem":{"l":"memray","c":["process 2.1 GB, tracemalloc 40 MB","memray run --native","image library: 2 GB in decode()"],"hl":[2]}},
      f: [["trace","mem","good","memray run --native"]], note: "python -m memray run -o out.bin board.py; python -m memray flamegraph out.bin", m: ["process 2.1 GB, tracemalloc 40 MB","memray run --native","image library: 2 GB in decode()"] },
    { tag: "CASE", n: "The search", h: "How was the leak found?", 
      p: ["First: is it a leak? The curve of the memory over a day rises evenly, also at night with little traffic, only more slowly. After each thousand requests there are about 2 megabytes more. So it depends on the requests. Second: reproduce it on the laptop. A small loop sends 5,000 requests to the test server, with tracemalloc, a snapshot after 1,000 and one at the end. The first line of the difference: `board.py:40`, exactly 4,000 new objects.",
          "In line 40 a `Visit` is created, for the statistics. Third: who holds it? `get_referrers` leads to a list, and this to `Stats.recent`. It was meant to contain the last hundred visits, but the line that cuts it is only run when someone opens the page for statistics. The repair: `deque(maxlen=100)`. Fourth: a test that calls the page 1,000 times and checks that the number of `Visit` objects does not rise."],
      c: ["key","Leak or not → reproduce → difference of two snapshots → holder → repair → test."], on: ["trace"], o: {"mem":{"l":"The search","c":["+4,000 Visit after 4,000 requests","held by Stats.recent, never cut","deque(maxlen=100)"],"hl":[2]}},
      f: [["trace","mem","good","held by Stats.recent, never cut"]], note: "self.recent = deque(maxlen=100)", m: ["+4,000 Visit after 4,000 requests","held by Stats.recent, never cut","deque(maxlen=100)"] },
    { tag: "SOLUTION", n: "Need less", h: "How do you save memory without a leak?", 
      p: ["Sometimes nothing leaks, and it is still too much. The largest lever is not to have everything at once: a **generator** that delivers line by line needs the same few bytes for a thousand and for a billion lines. Second: a compact form. A million floats in a list are 32 megabytes, in an `array` or NumPy array 8. Third: many small objects with `__slots__`, which leaves out the dict of each instance.",
          "Fourth: do not keep the same text many times. When reading a million rows, the name “Harbour” is created 40,000 times, and `sys.intern(name)` or a dict of your own turns them into one. Fifth: let go early. In a long function large intermediate results live until the end, unless you `del` them or move the step into a function of its own. And as always: measure first where it goes, then change the largest item."],
      c: ["key","Stream instead of collecting, arrays instead of lists of numbers, __slots__, each text only once."], on: ["proc"], o: {"mem":{"l":"Need less","c":["1,000,000 floats","list: 8 + 24 bytes each","array: 8 bytes each, a quarter"],"hl":[2]}},
      f: [["proc","mem","good","list: 8 + 24 bytes each"]], note: "total = sum(float(line) for line in file)   # one line in memory at a time", m: ["1,000,000 floats","list: 8 + 24 bytes each","array: 8 bytes each, a quarter"] },
    { tag: "TRADE-OFF", n: "Which tool?", h: "Which one do you reach for?", 
      p: ["Begin with the curve of the whole process: `psutil.Process().memory_info().rss`, or the monitoring that you already have. It tells you *whether* something grows. Then tracemalloc, since it is always there and enough for most leaks in Python code. objgraph or `gc.get_referrers` for the question about the holder. If the process grows but tracemalloc does not, it is C memory or fragmentation: memray.",
          "In production be careful. tracemalloc costs a good part of the speed, `gc.get_objects()` can hold up everything for seconds with millions of objects, and a memory dump contains the data of customers. So try it on one instance outside of the load balancer. A restart after a number of requests is an acceptable plaster until the cause has been found, but write down that it is one. Otherwise it stays for ever."],
      c: ["key","RSS says whether, tracemalloc says which line, objgraph says who holds it, memray sees C as well."], on: ["trace"], o: {"mem":{"l":"Which tool?","c":["RSS rises, tracemalloc is flat","not in Python","memray --native, or fragmentation"],"hl":[2]}},
      f: [["trace","mem","good","not in Python"]], note: "psutil.Process().memory_info().rss / 2**20   # MiB", m: ["RSS rises, tracemalloc is flat","not in Python","memray --native, or fragmentation"] },
    { tag: "RECAP", n: "The way", h: "What do you take along?", 
      p: ["Objects go when nobody holds them any more. Cycles go later, by the collector. A leak is something that still holds: a cache without a limit, a cache on a method, a global list, a listener, a stored exception. Whether it is a leak you see by repeating. Which line creates it, by the difference of two snapshots. Who holds it, by get_referrers or objgraph. And if tracemalloc sees nothing, memray looks into C.",
          "The departures page now stays at 210 megabytes, for weeks. The board is quick since the dict, and the memory is steady. Yet the team wants more: the new planning of the routes takes forty minutes and is to be finished in one. The profile shows a broad plateau in their own code, and there the question is not *where* but *how*. The next lesson goes through the means, from the largest to the smallest: **making Python faster**."],
      c: ["key","Repeat → difference → holder → repair → test. Restarting is only a plaster."], on: ["proc"], o: {"mem":{"l":"The way","c":["200 MB → 900 MB in half a day","deque(maxlen=100)","210 MB, steady for weeks"],"hl":[2]}},
      f: [["proc","mem","good","deque(maxlen=100)"]], note: "tracemalloc · gc.get_referrers · objgraph · memray · weakref", m: ["200 MB → 900 MB in half a day","deque(maxlen=100)","210 MB, steady for weeks"],
      table: [["Question","Tool"],["Does it grow at all?","RSS curve, repeat the work"],["Which line creates it?","tracemalloc, compare_to"],["Which types become more?","objgraph.show_growth"],["Who holds it?","gc.get_referrers, show_backrefs"],["Is it still alive?","weakref.ref in a test"],["Is it in C?","memray run --native"]] },
  ],
  code: { title: 'PYTHON', name: "leak.py", src: `import gc, tracemalloc, weakref
from collections import Counter

class Visit:
    def __init__(self, n): self.n, self.note = n, "visit " * 20 + str(n)

class Stats:
    def __init__(self): self.recent = []
    def add(self, visit): self.recent.append(visit)          # was to be cut somewhere else …

stats = Stats()
def handle(n):
    visit = Visit(n)
    stats.add(visit)
    return n % 7

tracemalloc.start()
for n in range(1_000): handle(n)                             # warm-up
before = tracemalloc.take_snapshot()
for n in range(4_000): handle(n)
after = tracemalloc.take_snapshot()

mine = tracemalloc.Filter(True, __file__) if "__file__" in globals() else tracemalloc.Filter(False, tracemalloc.__file__)
top = after.filter_traces([mine]).compare_to(before.filter_traces([mine]), "lineno")[0]
print("grows with the requests:", top.count_diff >= 4_000, "  more than half a megabyte:", top.size_diff > 500_000)
tracemalloc.stop()

# which type? who holds it?
kinds = Counter(type(o).__name__ for o in gc.get_objects())
print("Visit objects alive:", kinds["Visit"])
one = next(o for o in gc.get_objects() if type(o) is Visit)
lists = [r for r in gc.get_referrers(one) if type(r) is list and len(r) > 100]
owner = [r for r in gc.get_referrers(stats.recent) if r is stats or r is vars(stats)]
print("held by the list Stats.recent:", any(r is stats.recent for r in lists), "  and this by stats:", bool(owner))

# the repair, and a test for it
from collections import deque
del one, lists, owner
stats.recent = deque(maxlen=100)
for n in range(5_000): handle(n)
print("after the repair:", sum(type(o) is Visit for o in gc.get_objects()))`, out: `grows with the requests: True   more than half a megabyte: True
Visit objects alive: 5000
held by the list Stats.recent: True   and this by stats: True
after the repair: 100
` },
  codes: [{ title: 'PYTHON', name: "suspects.py", src: `import functools, gc, weakref

class Stop:
    def __init__(self, name): self.name, self.line = name, None
def alive(w): return "alive" if w() is not None else "gone"
gc.disable()                                                 # so that we see what happens without the collector

s = Stop("Harbour"); w = weakref.ref(s)
del s
print("nobody holds it:          ", alive(w))

class Board:                                                 # 1. a cache on a method holds self
    @functools.cache
    def next(self, minute): return minute + 5
b = Board(); b.next(10); w = weakref.ref(b)
del b; gc.collect()
print("cache on a method:        ", alive(w))
Board.next.cache_clear()
print("after cache_clear():      ", alive(w))

def read():                                                  # 2. an exception holds all local variables
    big = Stop("50 MB")
    try: raise ValueError("line 7")
    except ValueError as e: return weakref.ref(big), e
w, last_error = read()
print("stored exception:         ", alive(w))
last_error.__traceback__ = None
print("without its traceback:    ", alive(w))

class Line:                                                  # 3. a cycle
    def __init__(self, stop, weak): self.stop = stop; stop.line = weakref.ref(self) if weak else self
def pair(weak):
    line = Line(Stop("Mill"), weak)
    return weakref.ref(line)
w = pair(weak=False)
print("cycle, both without name: ", alive(w))
gc.collect()
print("after the collector:      ", alive(w))
print("way back as weakref:      ", alive(pair(weak=True)))
gc.enable()`, out: `nobody holds it:           gone
cache on a method:         alive
after cache_clear():       gone
stored exception:          alive
without its traceback:     gone
cycle, both without name:  alive
after the collector:       gone
way back as weakref:       gone
` }, { title: 'PYTHON', name: "less.py", src: `import sys
from array import array

n = 50_000
as_list = [i + 0.5 for i in range(n)]
as_array = array("d", as_list)
whole = sys.getsizeof(as_list) + sum(map(sys.getsizeof, as_list))
print("list with its floats is at least 2.5 times as large:", whole > 2.5 * sys.getsizeof(as_array))

lines = (f"Harbour;{i}" for i in range(n))                    # nothing exists yet
print("generator smaller than 1 KB:", sys.getsizeof(lines) < 1024, "  sum:", sum(int(l.split(";")[1]) for l in lines))

rows = [f"Harbour;{i}".split(";")[0] for i in range(1_000)]
print("the same text, separate objects:", len({id(r) for r in rows}), "  interned:", len({id(sys.intern(r)) for r in rows}))

class Plain:
    def __init__(self): self.a, self.b = 1, 2
class Slim:
    __slots__ = ("a", "b")
    def __init__(self): self.a, self.b = 1, 2
print("instance dict:", hasattr(Plain(), "__dict__"), hasattr(Slim(), "__dict__"))`, out: `list with its floats is at least 2.5 times as large: True
generator smaller than 1 KB: True   sum: 1249975000
the same text, separate objects: 1000   interned: 1
instance dict: True False
` }, { title: 'PYTHON', name: "process.py", lib: "psutil", src: `import psutil, tracemalloc

def rss(): return psutil.Process().memory_info().rss / 2**20  # what the operating system sees, in MiB

tracemalloc.start()
start = rss()
data = bytearray(80 * 2**20)                                 # 80 MiB in one piece
for i in range(0, len(data), 4096): data[i] = 1              # really use every page
print("the process has grown by at least 70 MiB:", rss() - start > 70)
print("tracemalloc sees it as well:", tracemalloc.get_traced_memory()[0] > 80 * 2**20)
del data
print("one large block goes back at once:", rss() - start < 40)
print("but the peak is remembered:", tracemalloc.get_traced_memory()[1] > 80 * 2**20)`, out: `the process has grown by at least 70 MiB: True
tracemalloc sees it as well: True
one large block goes back at once: True
but the peak is remembered: True
` }, { title: 'SHELL', name: "commands.sh", src: `python -X tracemalloc=10 board.py                            # from the first line on, 10 levels of calls
python -m memray run --native -o out.bin board.py            # Linux, macOS, WSL
python -m memray flamegraph --leaks out.bin                  # what was still occupied at the end
python -m memray attach 4711                                 # look into a running process
pytest --memray tests/                                       # with @pytest.mark.limit_memory("50 MB")
gunicorn --max-requests 2000 --max-requests-jitter 200 board:app   # a plaster, not a repair` }],
  quiz: [["What does tracemalloc's `compare_to` show?",["Which lines have more memory than in the earlier snapshot","Who holds an object","The time per line"],0,"What grows with the number of requests is the suspect."],["Why is `@functools.cache` on a method a leak?",["It switches off the garbage collector","The cache keeps self as part of the key, for ever","Methods cannot be cached"],1,"With self it holds everything that hangs on the object."],["Memory rises to 300 MB and stays there for 1,000 further requests. What is it?",["A leak","A reference cycle","A high-water mark, not a leak"],2,"Python keeps free memory for itself. A leak would go on rising."]],
  cheat: ["Leak = something still holds the objects. Repeat the work: does it rise again each time?","`tracemalloc.start()`, two snapshots, `after.compare_to(before, \"lineno\")[:5]`.","Holder: `gc.get_referrers(obj)`, `objgraph.show_growth()`, `objgraph.show_backrefs(obj)`.","Suspects: dict cache, `@cache` on methods, global lists, listeners, stored exceptions, endless tasks.","Cycle: only the collector frees it. The way back as `weakref.ref` avoids it.","Test: `w = weakref.ref(obj); del obj; assert w() is None`.","RSS rises, tracemalloc flat: C memory, use `memray run --native`.","Need less: generators, `array`/NumPy, `__slots__`, `sys.intern`, `deque(maxlen=…)`."],
}),
/* == end memory-profiling == */
/* == production-debugging == */
'production-debugging': lesson({
  min: 35,
  learn: ["Tell a loop, a wait and a deadlock apart from outside","Print the stacks of a running process with py-spy and faulthandler","Attach pdb to a running process in Python 3.14","Look into the tasks of an asyncio program","Read exit codes and core dumps after a crash","Prepare a service so that the next incident is short"],
  met: ["Input", "Operation", "Result"],
  boxes: [["proc","The process","server","hangs"],["stack","The stacks","layers","where is each thread?"],["lock","The cause","lock","waits for whom?"],["prep","Prepared","shield","timeouts, dumps, alarms"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "It hangs", h: "Do you restart it?", 
      p: ["Tuesday, 9:12. The planning service of the tram company no longer answers. The process is there, the processor is idle, the log ends at 8:47 in the middle of a normal line. No error, no traceback. The first reflex is to **restart**, and then it does run again. Until Thursday, when it hangs once more. And nobody knows more than on Tuesday, for the restart has deleted every trace.",
          "A hanging process is the best evidence there is: it knows exactly where it stands. One only has to ask it, and that takes ten seconds: save the stacks of all threads first, restart afterwards. This lesson shows the tools for it. **py-spy** and `pdb -p` ask from outside, **faulthandler** from inside. Then comes what to do if the process is already dead, and how to prepare a service so that the answer is already waiting when you get up."],
      c: ["key","First save the stacks, then restart. A restart deletes the evidence."], bad: ["proc"], o: {"mem":{"l":"It hangs","c":["9:12 hangs, 9:13 restarted","Thursday: the same again","nobody knows more than before"],"hl":[2]}},
      f: [["proc","mem","bad","Thursday: the same again"]], note: "py-spy dump --pid 4711 > hang-$(date +%s).txt   # ten seconds, then restart", m: ["9:12 hangs, 9:13 restarted","Thursday: the same again","nobody knows more than before"] },
    { tag: "THEORY", n: "Three ways to hang", h: "What does the processor say?", 
      p: ["Before you look inside, look at it from outside, with `top` or the task manager. **100 per cent of one core**: the program calculates. Either it is an endless loop, or a regular expression that has gone wild, or simply much more data than usual. **0 per cent**: it waits for something, a lock, the network, a database, another process. **A little, but no progress**: it waits and asks again and again, for example in a loop with `sleep`.",
          "Then the question is whether *all* threads hang or only one, and whether the operating system still gives it time at all. In a container with a CPU limit a process can be throttled, and then it only looks as if it were hanging. Also look at the neighbours: has the database run out of connections? Is the disk full? A great part of all “hanging” Python programs is waiting correctly, for something else that is broken."],
      c: ["key","100 % = calculates. 0 % = waits. Then ask: for whom?"], on: ["proc"], o: {"mem":{"l":"Three ways to hang","c":["CPU 0 %, 12 threads, no line in the log","waits","next: where do the threads stand?"],"hl":[2]}},
      f: [["proc","mem","good","waits"]], note: "top -H -p 4711   # one line per thread", m: ["CPU 0 %, 12 threads, no line in the log","waits","next: where do the threads stand?"] },
    { tag: "CONCEPT", n: "py-spy dump", h: "Where does each thread stand?", 
      p: ["`py-spy dump --pid 4711` prints the stack of every thread, with file, function and line, and stops the process only for a blink. Threads that hold the GIL are marked, and idle ones as well. With `--locals` it also shows the local variables, so you can see *which* address the request was for. Attention: in them there may be passwords and data of customers. Such a file does not belong in the public chat of the team.",
          "Do it **twice**, some seconds apart. If all stacks are the same, the program really stands still. If they differ but stay in the same function, it is a loop, and slow. If they are quite different, it works, and the problem is somewhere else. From Python 3.15 on `python -m profiling.sampling dump 4711` does the same without a package. Both need the right to read the memory of another process."],
      c: ["key","Dump twice: the same stacks = stands still, similar = loop, different = it works."], on: ["stack"], o: {"mem":{"l":"py-spy dump","c":["py-spy dump, 5 seconds, py-spy dump","both times: planner.py:88 acquire","really hangs, at a lock"],"hl":[2]}},
      f: [["stack","mem","good","both times: planner.py:88 acquire"]], note: "py-spy dump --pid 4711 --locals", m: ["py-spy dump, 5 seconds, py-spy dump","both times: planner.py:88 acquire","really hangs, at a lock"] },
    { tag: "CONCEPT", n: "faulthandler", h: "What if no tool is installed there?", 
      p: ["**faulthandler** is in the standard library. `faulthandler.enable()`, or `PYTHONFAULTHANDLER=1` in the environment, makes Python print the stacks of all threads when it crashes in C, for example with a segmentation fault. Otherwise only “Segmentation fault” would be in the log, and not one line of Python. It costs nothing during the run. So switch it on in *every* service.",
          "It can do more. `faulthandler.register(signal.SIGUSR1)` prints the stacks each time someone sends `kill -USR1 4711`, and the process just goes on running. This works on Linux and macOS. `faulthandler.dump_traceback_later(60)` is an alarm clock: if you do not switch it off with `cancel_…` within 60 seconds, it prints the stacks. With this you put a frame around every job that may take only a certain time. pytest does the same with `faulthandler_timeout`."],
      c: ["key","PYTHONFAULTHANDLER=1 everywhere. SIGUSR1 prints the stacks, dump_traceback_later is the alarm clock."], on: ["stack"], o: {"mem":{"l":"faulthandler","c":["job begins: dump_traceback_later(60)","hangs for 60 s","the stacks are in the log, before anybody calls"],"hl":[2]}},
      f: [["stack","mem","good","hangs for 60 s"]], note: "faulthandler.register(signal.SIGUSR1, all_threads=True)", m: ["job begins: dump_traceback_later(60)","hangs for 60 s","the stacks are in the log, before anybody calls"] },
    { tag: "THEORY", n: "Reading stacks", h: "Which line tells you the cause?", 
      p: ["A stack with 40 lines is frightening, but you need only two of them. The **innermost** says *what* it is waiting for: `recv` in a socket is the network, `acquire` a lock, `wait` in threading a condition or an event, `get` in queue an empty queue, `select` or `epoll` the event loop at rest, `sleep` is clear. The first line below it from **your own** code says *why*: `planner.py, line 88, in save_route`.",
          "Then compare the threads. Pool threads that wait in `queue.get` are not guilty, they have nothing to do. If all of the twelve workers stand in `recv` of the same address, the other side hangs. If eleven stand in `acquire` and one somewhere else, then look at this one: it has the lock. If one stands in `acquire` and holds something that another in `acquire` wants, you have found a deadlock."],
      c: ["key","Innermost line: what it waits for. First line of your own: why. Then compare the threads."], on: ["stack"], o: {"mem":{"l":"Reading stacks","c":["11 × acquire (planner.py:88), 1 × recv (geo.py:31)","the one with the lock waits for the network","a call without a timeout, with a lock held"],"hl":[2]}},
      f: [["stack","mem","good","the one with the lock waits for the network"]], note: "File \"planner.py\", line 88, in save_route   ← your line", m: ["11 × acquire (planner.py:88), 1 × recv (geo.py:31)","the one with the lock waits for the network","a call without a timeout, with a lock held"] },
    { tag: "PROBLEM", n: "Deadlock", h: "How can two threads block each other?", 
      p: ["Thread 1 takes the lock of the stop and then wants that of the line. Thread 2 takes the lock of the line and then wants that of the stop. If both have taken their first at the same moment, each one waits for the other, for ever. In tests it nearly never happens, for it needs an exact moment. In production, with a million calls a day, it comes on a Tuesday at 8:47.",
          "The remedies: always take several locks in the **same order**, for example sorted by name. Hold a lock for as short a time as possible, and never while waiting for the network. Take it with a limit, `lock.acquire(timeout=5)`, and report an error instead of hanging. There is also a deadlock with one single lock: a function that holds it calls another that wants it as well. `RLock` allows this. And a pool in which tasks wait for tasks of the same pool blocks itself in the same way."],
      c: ["warn","Two locks in a different order: sooner or later a deadlock. One fixed order, short, with a timeout."], bad: ["lock"], o: {"mem":{"l":"Deadlock","c":["T1: stop → line, T2: line → stop","each has one and wants the other","both wait for ever"],"hl":[2]}},
      f: [["lock","mem","bad","each has one and wants the other"]], note: "first, second = sorted((a, b), key=lambda k: k.name)", m: ["T1: stop → line, T2: line → stop","each has one and wants the other","both wait for ever"] },
    { tag: "VERSION", n: "A debugger from outside", h: "Can you attach pdb to a running process?", v: "3.14", 
      p: ["Since Python 3.14 it is possible, without having prepared anything: `python -m pdb -p 4711`. The debugger enters the running process, and you see the usual prompt `(Pdb)`: `where`, `p stops`, `up`, and so on. Behind it is `sys.remote_exec(pid, \"script.py\")`: it asks another Python process to execute a file at the next safe moment, in its main thread. So a small script can also write out the statistics of the cache.",
          "Two limits. The safe moment comes only when the **main thread executes Python code**. If it is stuck in a lock or in C code, nothing happens until it comes back, and for this case py-spy is better. And at the prompt the process *stands still*: all users wait while you think. So first take it out of the load balancer. It needs the same rights as a debugger. If you do not want it at all, set `PYTHON_DISABLE_REMOTE_DEBUG=1`."],
      c: ["key","Python 3.14: `python -m pdb -p PID`. It halts the process, and does not help if the main thread is stuck in C."], on: ["proc"], o: {"mem":{"l":"A debugger from outside","c":["python -m pdb -p 4711","waits for the next safe moment","(Pdb) p len(cache) → 912044"],"hl":[2]}},
      f: [["proc","mem","good","waits for the next safe moment"]], note: "sys.remote_exec(4711, \"/tmp/show_cache.py\")", m: ["python -m pdb -p 4711","waits for the next safe moment","(Pdb) p len(cache) → 912044"] },
    { tag: "CONCEPT", n: "asyncio", h: "Why does the stack show only the event loop?", 
      p: ["In an asyncio server 500 requests wait at the same time, but the stack shows one line: `select`. The waiting tasks are not on the stack, but objects somewhere in memory. Since Python 3.14 `python -m asyncio ps 4711` lists all tasks of a running process with name and place, and `pstree` shows who waits for whom, as a tree. In the program itself `asyncio.all_tasks()` and `task.print_stack()` do this, and `asyncio.print_call_graph()` since 3.14.",
          "The other illness is the opposite: the loop does **not** come back. A single `requests.get` or a long calculation within a coroutine blocks all 500 requests, and even the health check. Then the stack from py-spy shows exactly the line. In the test you find it with `asyncio.run(main(), debug=True)`: everything that holds the loop for longer than 0.1 seconds is reported. The remedy is `await asyncio.to_thread(…)`."],
      c: ["key","Tasks do not show on the stack: `python -m asyncio pstree PID`. A blocked loop is found by a dump."], on: ["stack"], o: {"mem":{"l":"asyncio","c":["500 requests, stack: select","python -m asyncio pstree 4711","480 tasks wait for pool.acquire"],"hl":[2]}},
      f: [["stack","mem","good","python -m asyncio pstree 4711"]], note: "loop.slow_callback_duration = 0.1   # with debug=True", m: ["500 requests, stack: select","python -m asyncio pstree 4711","480 tasks wait for pool.acquire"] },
    { tag: "CONCEPT", n: "It is dead", h: "What does the exit code tell you?", 
      p: ["If the process has disappeared, begin with its **exit code**. 0: it ended by itself, perhaps the loop simply ran out. 1: an exception in Python, and the traceback is in the log. Above 128 a signal ended it, and the number minus 128 says which. **137** = 9, SIGKILL: somebody has killed it, mostly the kernel because of too much memory. **143** = 15, SIGTERM: a normal request to stop, for example a deployment. **139** = 11, SIGSEGV: a crash in C code.",
          "In Python `subprocess` reports signals as negative numbers: `-9`. In Kubernetes `kubectl describe pod` shows the last state, and there it says `OOMKilled`, and `kubectl logs --previous` shows the log of the container that died. If the log ends in the middle of a sentence, think of the buffer: without `PYTHONUNBUFFERED=1` the last lines may be lost in a crash."],
      c: ["key","1 = exception, 137 = killed (memory?), 139 = crash in C, 143 = asked to stop."], on: ["proc"], o: {"mem":{"l":"It is dead","c":["exit code 137","137 − 128 = 9, SIGKILL","kubectl describe pod: OOMKilled"],"hl":[2]}},
      f: [["proc","mem","good","137 − 128 = 9, SIGKILL"]], note: "kubectl logs planner-7d9f --previous", m: ["exit code 137","137 − 128 = 9, SIGKILL","kubectl describe pod: OOMKilled"] },
    { tag: "CONCEPT", n: "Core dumps", h: "What is left after a crash in C?", 
      p: ["A segmentation fault kills the process in the middle of C code: a faulty extension, a broken library, a wrong signature in ctypes. faulthandler shows the Python line, and since 3.14 on many systems also the C stack. This is often enough, for you see which package was being called. If it is not, there is the **core dump**, a copy of the entire memory at the moment of death. `ulimit -c unlimited` allows it, and under systemd `coredumpctl` finds it.",
          "`gdb python core` opens it, and with the Python extensions of gdb `py-bt` shows the Python stack, `py-locals` the variables. That is an autopsy: you can look at everything but execute nothing any more. The file is as large as the memory of the process and contains **everything**, passwords and customers’ data as well. So it belongs on a protected disk, for a limited time. Before you go so deep, check whether an update of the package already solves it."],
      c: ["key","faulthandler shows the line, the core dump the whole memory. It contains secrets."], on: ["stack"], o: {"mem":{"l":"Core dumps","c":["exit code 139","faulthandler: geo.py:31 → geolib C code","geolib 2.1.0 is broken, 2.1.1 repairs it"],"hl":[2]}},
      f: [["stack","mem","good","faulthandler: geo.py:31 → geolib C code"]], note: "coredumpctl gdb 4711   # then: py-bt", m: ["exit code 139","faulthandler: geo.py:31 → geolib C code","geolib 2.1.0 is broken, 2.1.1 repairs it"] },
    { tag: "CASE", n: "The hanging workers", h: "What was it on Tuesday?", 
      p: ["The dump shows twelve threads. Eleven stand in `acquire`, `planner.py:88`. The twelfth stands in `recv`, `geo.py:31`, and below it is `planner.py:90`. So it has taken the lock and then asks a map service for coordinates, with `requests.get(url)` and **without a timeout**. At 8:47 a firewall was restarted and forgot the connection. No answer comes, no error either, and the thread waits for ever, with the lock in its hand.",
          "Two repairs. `timeout=(3, 10)` for each request: three seconds to connect, ten for the answer. And the call moves out of the `with lock` block: first fetch, then lock and write in briefly. Then the search for the same mistake elsewhere: one `grep` finds four more calls without a timeout. A restart would have “repaired” it each time, until the next firewall. The time from the dump to the cause was seven minutes."],
      c: ["key","A network call without a timeout, with a lock held: one lost connection stops everything."], on: ["lock"], o: {"mem":{"l":"The hanging workers","c":["11 × acquire, 1 × recv with the lock","timeout missing, call within the lock","fetch first, then lock briefly"],"hl":[2]}},
      f: [["lock","mem","good","timeout missing, call within the lock"]], note: "r = requests.get(url, timeout=(3, 10))", m: ["11 × acquire, 1 × recv with the lock","timeout missing, call within the lock","fetch first, then lock briefly"] },
    { tag: "SOLUTION", n: "Before the next time", h: "How do you prepare a service?", 
      p: ["What helps at three in the morning has to be there before. **Timeouts** everywhere: network, database, locks, subprocesses, and one for the whole request. `PYTHONFAULTHANDLER=1` and a signal that prints the stacks. A **health check** that really tests whether work gets done, instead of just answering “ok”. A supervisor that restarts a worker without a sign of life: gunicorn does this after 30 seconds, and with `SIGABRT` first, so that faulthandler can still write the stacks.",
          "In addition logs with a time and a request id, a metric for the age of the oldest job, and an alarm on it. And a **runbook**, one page: which commands, in which order, who is to be called, and as the first line “save the dump before the restart”. Try it out once, on a quiet afternoon: does py-spy have the rights in the container? Many a team first notices in an incident that it does not."],
      c: ["key","Timeouts, faulthandler, a real health check, a supervisor, a runbook. Practise it once."], on: ["prep"], o: {"mem":{"l":"Before the next time","c":["worker without a sign of life for 30 s","SIGABRT → stacks in the log → SIGKILL → new worker","the cause is in the log"],"hl":[2]}},
      f: [["prep","mem","good","SIGABRT → stacks in the log → SIGKILL → new worker"]], note: "docker run -e PYTHONFAULTHANDLER=1 -e PYTHONUNBUFFERED=1 --cap-add SYS_PTRACE planner", m: ["worker without a sign of life for 30 s","SIGABRT → stacks in the log → SIGKILL → new worker","the cause is in the log"] },
    { tag: "RECAP", n: "The order", h: "What do you take along?", 
      p: ["Look from outside: does it calculate or wait? Save the stacks, twice, before anything else. Take one instance out of the traffic and leave it running if you can, and restart the others: so the users are helped and the evidence remains. Read the innermost line and the first one of your own, compare the threads. For asyncio ask for the tasks. If it is dead, read the exit code, then the last lines, then the dump.",
          "Then repair the cause and not only the symptom, look for the same mistake elsewhere, and write down in half a page what happened, without looking for a guilty person. The planning service has run without a hang since then. One thing still annoys the team: after each deployment the new process takes eight seconds before it answers at all, and the little tool `trams` for the command line needs nearly a second for `--help`. That is about **starting**, the last lesson of this module."],
      c: ["key","Outside → dump twice → read → repair → look for the same mistake → write it down."], on: ["prep"], o: {"mem":{"l":"The order","c":["hang at 8:47","dump, eleven at the lock, one in recv","cause after seven minutes"],"hl":[2]}},
      f: [["prep","mem","good","dump, eleven at the lock, one in recv"]], note: "py-spy dump · faulthandler · pdb -p · asyncio pstree · exit code · core dump", m: ["hang at 8:47","dump, eleven at the lock, one in recv","cause after seven minutes"],
      table: [["You see","Think of"],["CPU 100 %, no progress","endless loop, regular expression, too much data"],["all in recv","the other side, a missing timeout"],["many in acquire","the one that holds the lock"],["asyncio, stack in select","python -m asyncio pstree PID"],["exit code 137","memory limit"],["exit code 139","crash in a C extension"]] },
  ],
  code: { title: 'PYTHON', name: "hang.py", local: "it starts threads", src: `import faulthandler, sys, tempfile, threading, time
from collections import Counter

plan_lock, answer = threading.Lock(), threading.Event()

def ask_map(): answer.wait()                                  # like recv without a timeout
def fetch():
    with plan_lock: ask_map()                                 # the mistake: waits with the lock in its hand
def save_route():
    with plan_lock: pass

threads = [threading.Thread(target=fetch, name="worker-0")]
threads += [threading.Thread(target=save_route, name=f"worker-{i}") for i in range(1, 6)]
for t in threads: t.start(); time.sleep(0.02)

def dump():
    """What py-spy shows from outside, asked from inside: the functions of each thread."""
    names = {t.ident: t.name for t in threading.enumerate()}
    out = {}
    for ident, frame in sys._current_frames().items():
        stack = []
        while frame: stack.append(frame.f_code.co_name); frame = frame.f_back
        out[names.get(ident, "?")] = stack
    return {k: v for k, v in out.items() if k.startswith("worker")}

first = dump(); time.sleep(0.2); second = dump()
mine = {"ask_map", "fetch", "save_route"}
where = {name: next(f for f in stack if f in mine) for name, stack in first.items()}
print("the same twice, so it stands still:", first == second)
print(Counter(where.values()))
print("look at this one:", [name for name, f in where.items() if f == "ask_map"])

with tempfile.TemporaryFile("w+") as f:                       # the same with the standard tool
    faulthandler.dump_traceback(f, all_threads=True); f.seek(0); text = f.read()
print("faulthandler sees it too:", text.count("in save_route"), "×  save_route,", text.count("in ask_map"), "×  ask_map")

answer.set()                                                  # the answer comes at last
for t in threads: t.join(5)
print("all finished:", not any(t.is_alive() for t in threads))`, out: `the same twice, so it stands still: True
Counter({'save_route': 5, 'ask_map': 1})
look at this one: ['worker-0']
faulthandler sees it too: 5 ×  save_route, 1 ×  ask_map
all finished: True
` },
  codes: [{ title: 'PYTHON', name: "alarm.py", local: "it starts processes of its own", src: `import subprocess, sys

def run(code, *options):
    r = subprocess.run([sys.executable, *options, "-c", code], capture_output=True, text=True, timeout=30)
    return r.returncode, r.stderr

# the alarm clock: hangs for longer than allowed → stacks on stderr, and it goes on running
code, err = run("""
import faulthandler, time
def job(): time.sleep(1.2)
faulthandler.dump_traceback_later(0.4)
job()
faulthandler.cancel_dump_traceback_later()
print("finished")
""")
print("alarm:", err.splitlines()[0].startswith("Timeout"), "  place:", "in job" in err, "  exit code", code)

# a crash in C: without faulthandler not a word about Python
crash = "import faulthandler\\ndef call_geolib(): faulthandler._sigsegv()\\ncall_geolib()"
code, err = run(crash)
print("crash without: exit code 0?", code == 0, "  names the function:", "call_geolib" in err)
code, err = run(crash, "-X", "faulthandler")
print("crash with:    exit code 0?", code == 0, "  names the function:", "call_geolib" in err)

# the exit codes of the others
print("exception:", run("1 / 0")[0], "  normal end:", run("pass")[0], "  sys.exit(3):", run("import sys; sys.exit(3)")[0])`, out: `alarm: True   place: True   exit code 0
crash without: exit code 0? False   names the function: False
crash with:    exit code 0? False   names the function: True
exception: 1   normal end: 0   sys.exit(3): 3
` }, { title: 'PYTHON', name: "tasks.py", src: `import asyncio

async def pool_acquire(event): await event.wait()
async def handle(n, event): await pool_acquire(event)

def report():
    """Which tasks wait, and where? The innermost await of each task."""
    places = {}
    for task in asyncio.all_tasks():
        if task.get_name().startswith("Task-"): continue      # the main task and others without a name
        coro, names = task.get_coro(), []
        while coro is not None and hasattr(coro, "cr_code"):
            names.append(coro.cr_code.co_name); coro = coro.cr_await
        places[task.get_name()] = " → ".join(names)
    return dict(sorted(places.items()))

async def main():
    free = asyncio.Event()
    async with asyncio.TaskGroup() as group:
        for n in range(3): group.create_task(handle(n, free), name=f"request-{n}")
        await asyncio.sleep(0)                                # let them begin
        for name, place in report().items(): print(name, "waits in", place)
        free.set()
    print("left over:", report())

asyncio.run(main())`, out: `request-0 waits in handle → pool_acquire → wait
request-1 waits in handle → pool_acquire → wait
request-2 waits in handle → pool_acquire → wait
left over: {}
` }, { title: 'SHELL', name: "attach.sh", src: `top -H -p 4711                                    # calculates or waits? one line per thread
py-spy dump --pid 4711 --locals > hang.txt        # attention: contains data
python -m pdb -p 4711                             # Python 3.14: debugger in the running process
python -m asyncio pstree 4711                     # Python 3.14: which task waits for which?
python -m profiling.sampling dump 4711            # Python 3.15: like py-spy dump
kill -USR1 4711                                   # if faulthandler.register(SIGUSR1) was called
kubectl logs planner-7d9f --previous              # the last words of the dead container
coredumpctl gdb 4711                              # after a crash in C, then py-bt` }],
  quiz: [["The service hangs at 0 % CPU. What do you do first?",["Restart it","Save the stacks with py-spy dump","Raise the log level"],1,"A restart deletes the evidence. The dump takes seconds."],["Eleven threads stand in `acquire`, one in `recv`. Which one do you look at?",["The one in recv: it probably holds the lock","The first in acquire","None, they all wait normally"],0,"It waits for the network with the lock in its hand."],["A container ended with exit code 137. What is likely?",["An exception in Python","A normal stop by a deployment","It was killed, mostly for too much memory"],2,"137 − 128 = 9 = SIGKILL. An exception gives 1, SIGTERM gives 143."]],
  cheat: ["First `py-spy dump --pid N` twice, then restart. 100 % CPU = loop, 0 % = waits.","Innermost line: what it waits for (`recv`, `acquire`, `get`, `select`). First own line: why.","`PYTHONFAULTHANDLER=1`; `faulthandler.register(SIGUSR1)`; `dump_traceback_later(60)`.","3.14: `python -m pdb -p PID`, `sys.remote_exec`, `python -m asyncio ps | pstree PID`.","Deadlock: a fixed order of the locks, short, `acquire(timeout=…)`, no network call inside.","Every network call with a timeout: `requests.get(url, timeout=(3, 10))`.","Exit codes: 1 exception, 137 SIGKILL (memory), 139 SIGSEGV, 143 SIGTERM.","Dumps contain secrets: store them protected, delete them soon."],
}),
/* == end production-debugging == */
/* == optimising-python == */
'optimising-python': lesson({
  min: 36,
  learn: ["Pull the levers in the right order, from the largest to the smallest","Replace a search in a list by a dict, set, heap or bisect","Recognise hidden quadratic code","Let loops run in C with built-ins and comprehensions","Use a cache correctly","Decide when NumPy, Numba or several processes are worth it"],
  met: ["Input", "Operation", "Result"],
  boxes: [["work","The work","bolt","what has to be done"],["algo","The algorithm","graph","how often"],["data","The structure","key","list, dict, heap"],["loop","The loop","cpu","Python or C"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Forty minutes", h: "How do you make a program 40 times faster?", 
      p: ["The tram company plans new routes. A program tries out for each pair of stops how one gets from one to the other: 1,200 stops, 1.4 million pairs. It takes forty minutes, and the planners want an answer while they drink a coffee. The profile shows a broad plateau in `shortest`, in pure Python. In the office the suggestions fly about: “Rust!”, “more processors!”, “local variables, they are faster!”.",
          "All three can be right, but in the wrong order they waste weeks. Local variables bring a few per cent. Eight processors bring at best a factor of eight. A better algorithm turned a similar program from hours into seconds, because it did not do the work faster but did not do it **at all**. This lesson goes through the levers from the largest to the smallest, and shows for each of them what it can bring and what it costs."],
      c: ["key","Do not do the work faster. Do less of it first."], bad: ["work"], o: {"mem":{"l":"Forty minutes","c":["40 minutes","which lever first?","algorithm ×100, processes ×8, local variables ×1.05"],"hl":[2]}},
      f: [["work","mem","bad","which lever first?"]], note: "1. not at all  2. less often  3. in C  4. at the same time", m: ["40 minutes","which lever first?","algorithm ×100, processes ×8, local variables ×1.05"] },
    { tag: "THEORY", n: "The order of the levers", h: "What brings the most?", 
      p: ["**First: leave it out.** Is the result needed at all? Has it been calculated already? Must it be for all 1,200 stops, or only for the 300 with a change of lines? **Second: a better algorithm** and a fitting data structure. This changes how the time *grows*, and the gain becomes larger with the data. **Third: fetch in one go**, instead of a thousand questions to the database one question.",
          "**Fourth: let C work**, with built-in functions, NumPy or Polars. This brings a factor of 5 to 100, but the same at every size. **Fifth: compile** the hot spot with Numba, Cython or Rust. **Sixth: distribute** to several processes. Only then come the small tricks in the line itself. Each step costs more than the one before in time, dependencies and readability. After each one measure: often you are finished after the second."],
      c: ["key","Leave out → algorithm → batch → C → compile → distribute → tricks. Measure after each step."], on: ["work"], o: {"mem":{"l":"The order of the levers","c":["40 min","a better algorithm: 90 s, NumPy: 20 s","finished, no Rust and no cluster needed"],"hl":[2]}},
      f: [["work","mem","good","a better algorithm: 90 s, NumPy: 20 s"]], note: "from n² to n · log n at n = 100,000: about 6,000 times less work", m: ["40 min","a better algorithm: 90 s, NumPy: 20 s","finished, no Rust and no cluster needed"] },
    { tag: "CONCEPT", n: "The algorithm", h: "What does “grows quadratically” cost?", 
      p: ["Two lists are to be compared: which of the 90,000 departures belong to a stop with a lift? With two nested loops that is 90,000 × 300 = 27 million comparisons. With a set built once it is 90,000 look-ups. The typical repair always looks alike: *a loop within a loop* becomes *a preparation and one pass*. Sorting, grouping in a dict, or running sums are such preparations.",
          "You recognise the growth with the doubling test from the first lesson of this module. Quadratic code is treacherous, for it is quick in the test with a hundred rows and stands still in production with a million. A good question is: “Do I calculate the same thing again?” The planning program searched for the way from each stop to each other one anew. A single run of Dijkstra delivers the ways from one stop to **all** others: 1,200 runs instead of 1.4 million."],
      c: ["key","Loop in a loop → prepare once, go through once. Ask what is calculated again and again."], on: ["algo"], o: {"mem":{"l":"The algorithm","c":["1.4 million single searches","one run delivers all targets","1,200 runs"],"hl":[2]}},
      f: [["algo","mem","good","one run delivers all targets"]], note: "with_lift = set(lifts); [d for d in departures if d.stop in with_lift]", m: ["1.4 million single searches","one run delivers all targets","1,200 runs"] },
    { tag: "CONCEPT", n: "The structure", h: "Which container answers your question quickly?", 
      p: ["Each data structure has one question that it answers quickly. “Is it in there?” and “Which one belongs to this key?”: **set** and **dict**, independent of the size. “What is the smallest?”, again and again, while new ones are added: **heapq**. “Where in this sorted sequence?”: **bisect**. “The oldest one first”: **deque**. “How often?”: `Counter`. A list answers only one question quickly: “What is at place number 17?”",
          "For all other questions the list has to look at everything. That is unnoticeable with 20 entries and a disaster with 20,000 within a loop. For example the ten nearest stops of 1,200: `sorted(stops, key=distance)[:10]` sorts all of them, `heapq.nsmallest(10, stops, key=distance)` keeps only ten. And do not build a structure anew in each round: `if x in set(items)` within a loop is even slower than the list."],
      c: ["key","“In there?” set · “belongs to?” dict · “smallest?” heapq · “where?” bisect · “oldest?” deque."], on: ["data"], o: {"mem":{"l":"The structure","c":["20,000 × “x in list”","up to 20,000 comparisons each","set: one look each"],"hl":[2]}},
      f: [["data","mem","good","up to 20,000 comparisons each"]], note: "heapq.heappush(queue, (minutes, stop)); minutes, stop = heapq.heappop(queue)", m: ["20,000 × “x in list”","up to 20,000 comparisons each","set: one look each"] },
    { tag: "PROBLEM", n: "Hidden loops", h: "Which harmless line is quadratic?", 
      p: ["Some lines look like one step and are a whole loop. `queue.pop(0)` moves all the other elements one place forward. `list.insert(0, x)` does the same. `x in some_list` searches. `items[1:]` copies everything, and in a recursive function it does so at each level. `result = result + [x]` builds a new list each time, while `append` only adds. `max(list)` within the loop goes through everything again.",
          "For texts: `text += piece` copies in principle the whole text each time. CPython has a trick for simple local names, but with attributes such as `self.text += …` it does not help. Collect in a list and call `\"\".join(parts)` at the end. In pandas `df = pd.concat([df, row])` within a loop is the same trap. When you see a line in the profile whose time per call grows with the data, you have found such a hidden loop."],
      c: ["warn","pop(0), insert(0), `in list`, slices, `a = a + [x]`, `+=` with texts: each one is a loop within your loop."], bad: ["data"], o: {"mem":{"l":"Hidden loops","c":["while queue: x = queue.pop(0)","100,000 elements, each time moving the rest","deque.popleft(): one step"],"hl":[2]}},
      f: [["data","mem","bad","100,000 elements, each time moving the rest"]], note: "from collections import deque; queue = deque(items); queue.popleft()", m: ["while queue: x = queue.pop(0)","100,000 elements, each time moving the rest","deque.popleft(): one step"] },
    { tag: "THEORY", n: "What costs time in Python?", h: "Why is a loop in Python slow?", 
      p: ["The interpreter carries out **bytecode** instructions. For `total += x * y` these are about ten: load names, check the types, create a new object for the result, count references. The multiplication itself takes a fraction of a nanosecond, and everything around it perhaps 30. So in Python not the calculating is expensive but the *administration* per step. A function call costs even more, 50 nanoseconds or so.",
          "Two rules follow. Do as **few steps** in Python as possible, and as much as possible per step: `sum(numbers)` is one step in Python with a loop in C within it. And avoid small functions in the innermost loop, but only there. Newer versions help without any work: 3.11 was about 25 per cent faster than 3.10 on average, through specialised instructions. So before rewriting anything, look at whether an update of Python is due."],
      c: ["key","Each Python step costs the administration, not the calculation. Few steps, each with much work in it."], on: ["loop"], o: {"mem":{"l":"What costs time in Python?","c":["for x in numbers: total += x","sum(numbers)","the same loop, but in C: several times faster"],"hl":[2]}},
      f: [["loop","mem","good","sum(numbers)"]], note: "python -m dis file.py   # shows the instructions", m: ["for x in numbers: total += x","sum(numbers)","the same loop, but in C: several times faster"] },
    { tag: "CONCEPT", n: "Loops in C", h: "Which built-in does it already?", 
      p: ["Many loops exist ready-made in C: `sum`, `min`, `max`, `any`, `all`, `sorted`, `\"\".join`, `str.translate`, `list.count`, `Counter`, `zip`, and everything in **itertools**. A *comprehension* is faster than a loop with `append`, for the call of the method is left out. `any(…)` with a generator stops at the first hit. For sorting, `key=itemgetter(\"name\")` is faster than a lambda, and a `key` is called only once per element.",
          "Regular expressions work in C as well: a single `re.sub` with a function can replace twenty calls of `replace`. But do not overdo it. `functools.reduce(lambda …)` calls a Python function per element and gains nothing. `map(f, x)` helps only if `f` itself is written in C, such as `map(int, texts)`. And three nested comprehensions in one line may be 10 per cent quicker, but nobody can read them any more."],
      c: ["key","sum, sorted, join, Counter, itertools, comprehensions: the loop runs in C."], on: ["loop"], o: {"mem":{"l":"Loops in C","c":["result = []; for t in texts: result.append(int(t))","list(map(int, texts))","same result, fewer steps"],"hl":[2]}},
      f: [["loop","mem","good","list(map(int, texts))"]], note: "total = sum(map(len, texts)); first = next((s for s in stops if s.lift), None)", m: ["result = []; for t in texts: result.append(int(t))","list(map(int, texts))","same result, fewer steps"] },
    { tag: "THEORY", n: "The small tricks", h: "Are local variables still worth it?", 
      p: ["Old guides say: copy globals into local names, for example `append = result.append` before the loop. The reason was right: a local name is a place with a number, and a global one has to be looked up in a dict. But since Python 3.11 the interpreter remembers where it found a global or an attribute, and most of the difference has disappeared. Today such tricks bring a few per cent in a tight loop, and otherwise nothing but strange code.",
          "What still counts is taking work **out of the loop**. `len(stops)` or `config[\"speed\"] * 60 / 1000` in each round gives the same result every time: calculate it once before. A `try` without an exception costs nothing since 3.11, but an exception that is really raised costs a lot. Attribute chains such as `self.plan.stops[i].name` in the innermost loop become readable *and* quicker with a name of their own. Always measure it. Most of these tricks are not worth a line."],
      c: ["key","Since 3.11 globals are cached. Take constant work out of the loop, but leave out the exotic tricks."], on: ["loop"], o: {"mem":{"l":"The small tricks","c":["for d in plan: d.min * cfg[\"speed\"] / 1000","factor = cfg[\"speed\"] / 1000 before the loop","one multiplication per round"],"hl":[2]}},
      f: [["loop","mem","good","factor = cfg[\"speed\"] / 1000 before the loop"]], note: "factor = cfg[\"speed\"] / 1000; [d.min * factor for d in plan]", m: ["for d in plan: d.min * cfg[\"speed\"] / 1000","factor = cfg[\"speed\"] / 1000 before the loop","one multiplication per round"] },
    { tag: "CONCEPT", n: "Caching", h: "When may you remember a result?", 
      p: ["If a function always gives the same result for the same arguments, you may remember it. `@functools.lru_cache(maxsize=10_000)` in front of it, and the second call is a look into a dict. With recursion this can change everything: the number of ways through a grid costs billions of calls without a cache, and one per field with it. This is called **memoisation**, and it is the simplest form of dynamic programming.",
          "Four conditions. The arguments must be *hashable*: no list, but a tuple. The result must not depend on anything else, neither the time nor the database. If it is a list, all callers get the same one, and a change hits them all. And the cache must have a limit, or it becomes the leak of the last lesson. `cache_info()` shows the hits: with a hit rate of 3 per cent the cache costs more than it brings."],
      c: ["key","Same arguments, same result: lru_cache. Limit it, look at the hit rate, return nothing mutable."], on: ["work"], o: {"mem":{"l":"Caching","c":["ways(16, 16) without a cache: a billion calls","with @cache: 288","an answer at once"],"hl":[2]}},
      f: [["work","mem","good","with @cache: 288"]], note: "ways.cache_info()   # CacheInfo(hits=225, misses=288, …)", m: ["ways(16, 16) without a cache: a billion calls","with @cache: 288","an answer at once"] },
    { tag: "CONCEPT", n: "Vectorising", h: "When do you let NumPy work?", 
      p: ["Are there many numbers and the same operation for all of them? Then put them into a **NumPy** array and calculate with the whole array: `np.hypot(x - px, y - py).argmin()` finds the nearest stop without a Python loop. The numbers lie close together, without objects around them, and the loop in C uses several numbers per processor instruction. A factor of 10 to 100 is usual. For tables Polars or DuckDB does the same.",
          "But it is not free. Each call from Python costs about a microsecond, whatever the size. For three numbers a list is faster. Reading single elements `a[i]` in a Python loop is even **slower** than with a list, because an object is created each time. `np.vectorize` is only a loop in disguise. And intermediate results need memory: for 1.4 million pairs that is fine, for 90,000 × 90,000 you calculate in blocks."],
      c: ["key","Whole arrays, no loop over single elements. Worth it from some hundred numbers on."], on: ["loop"], o: {"mem":{"l":"Vectorising","c":["nearest of 1,200 stops, for 1,000 people","1.2 million distances in one step","×50 against the loop"],"hl":[2]}},
      f: [["loop","mem","good","1.2 million distances in one step"]], note: "d = np.hypot(px[:, None] - sx, py[:, None] - sy); nearest = d.argmin(axis=1)", m: ["nearest of 1,200 stops, for 1,000 people","1.2 million distances in one step","×50 against the loop"] },
    { tag: "CASE", n: "One question instead of a thousand", h: "What if the time goes into waiting?", 
      p: ["The page for a line shows 40 stops with their next trams. The code asks the database for the stops, and then in the loop for the trams of each one: 41 queries of 5 milliseconds, together 0.2 seconds. This is the **N+1 problem**. No faster Python helps here, for Python only waits. One query with `WHERE stop_id = ANY(…)` or a join delivers everything in 8 milliseconds.",
          "The same pattern is found everywhere: writing single rows instead of `executemany` or COPY, single HTTP calls instead of a batch address, a file opened anew for each line. If the calls cannot be put together, let them run *at the same time*, with asyncio or a pool of threads. How do you recognise it? In the profile in wall time the broad box is `recv` or `execute`, and its number of calls grows with the data."],
      c: ["key","Many small round trips → one large one. If that is not possible, at the same time."], on: ["work"], o: {"mem":{"l":"One question instead of a thousand","c":["41 queries × 5 ms = 205 ms","one query with a join","8 ms"],"hl":[2]}},
      f: [["work","mem","good","one query with a join"]], note: "rows = db.execute(\"… WHERE stop_id = ANY(%s)\", [ids])", m: ["41 queries × 5 ms = 205 ms","one query with a join","8 ms"] },
    { tag: "TRADE-OFF", n: "When Python is not enough", h: "Compile or distribute?", 
      p: ["If the algorithm is good and it still takes too long, look at what kind of work it is. Loops over numbers: **Numba**, one line with `@njit`. Your own types or an existing C library: Cython or Rust with PyO3. Many independent pieces, for example one start stop each: a `ProcessPoolExecutor`, which gives up to a factor of the number of cores, minus the sending of the data. Free-threaded Python does the same with threads, if your packages are ready for it.",
          "And what is it worth? One hour of a server costs a few cents, an hour of a developer much more. If the report runs once a month at night, forty minutes are fine. Code that is twice as fast but understood only by one person is expensive for years. So keep the simple version next to it, as a test: both have to deliver the same results. Write down why the quick one is there, with the numbers that you measured."],
      c: ["key","Numbers in loops: Numba. Independent pieces: processes. And first ask whether it is worth it."], on: ["loop"], o: {"mem":{"l":"When Python is not enough","c":["1,200 independent starts, 8 cores","ProcessPoolExecutor.map(from_stop, stops, chunksize=20)","about 6 times faster, not 8"],"hl":[2]}},
      f: [["loop","mem","good","ProcessPoolExecutor.map(from_stop, stops, chunksize=20)"]], note: "assert fast(plan) == simple(plan)   # keep the simple version as a test", m: ["1,200 independent starts, 8 cores","ProcessPoolExecutor.map(from_stop, stops, chunksize=20)","about 6 times faster, not 8"] },
    { tag: "RECAP", n: "The planning", h: "What do you take along?", 
      p: ["What became of the forty minutes? One run of Dijkstra per start instead of one per pair, with a heap instead of a search in a list: 90 seconds. The stops as numbers and the neighbours in lists prepared once: 40 seconds. Then eight processes, one start each: 7 seconds. No Rust, no local variables, and a program that is shorter than before. The largest part came from the work that is no longer done.",
          "The order stays the same everywhere: profile, leave out, algorithm, structure, batches, C, compile, distribute. After each step comes a measurement and a test that the result is the same. The new planning now runs in production, and one morning a call comes: “It hangs.” The processor is idle, there is no error in the log, and nobody dares to restart it before the cause is known. How to look into a hanging process is shown by the next lesson, **debugging in production**."],
      c: ["key","The fastest code is the code that does not run. Then algorithm, then C, then more cores."], on: ["algo"], o: {"mem":{"l":"The planning","c":["40 min","Dijkstra per start, heap, 8 processes","7 s, and shorter than before"],"hl":[2]}},
      f: [["algo","mem","good","Dijkstra per start, heap, 8 processes"]], note: "profile → less work → better structure → C → processes, measure each time", m: ["40 min","Dijkstra per start, heap, 8 processes","7 s, and shorter than before"],
      table: [["You see","Take"],["`x in list` in a loop","set or dict"],["`pop(0)`, `insert(0, x)`","deque"],["smallest again and again","heapq"],["the same call again","lru_cache with a limit"],["a loop over many numbers","NumPy, then Numba"],["a query in a loop","one query for all"],["independent pieces","ProcessPoolExecutor"]] },
  ],
  code: { title: 'PYTHON', name: "routes.py", src: `import heapq, random
from collections import defaultdict

rng = random.Random(2)
N = 60
net = defaultdict(dict)
for a in range(N):                                           # a ring, and some cross connections
    for b in {(a + 1) % N, rng.randrange(N)} - {a}:
        net[a][b] = net[b][a] = rng.randint(1, 9)

class Work: steps = 0

def shortest(start, goal):
    """The old version: one target per search, and the next stop is searched for in a list."""
    minutes, open_, done = {start: 0}, [start], set()
    while open_:
        stop = min(open_, key=minutes.get); Work.steps += len(open_)
        open_.remove(stop); done.add(stop)
        if stop == goal: return minutes[stop]
        for other, m in net[stop].items():
            if other not in done and minutes[stop] + m < minutes.get(other, 10**9):
                minutes[other] = minutes[stop] + m
                if other not in open_: open_.append(other)

def from_stop(start):
    """One run, all targets, with a heap."""
    best, heap = {}, [(0, start)]
    while heap:
        m, stop = heapq.heappop(heap); Work.steps += 1
        if stop in best: continue
        best[stop] = m
        for other, more in net[stop].items():
            if other not in best: heapq.heappush(heap, (m + more, other))
    return best

old = {(a, b): shortest(a, b) for a in range(N) for b in range(N)}
before, Work.steps = Work.steps, 0
new = {(a, b): m for a in range(N) for b, m in from_stop(a).items()}
print("same result:", old == new, f"  {len(new):,} pairs")
print("more than 20 times fewer steps:", before > 20 * Work.steps)
print("longest way:", max(new.values()), "minutes")`, out: `same result: True   3,600 pairs
more than 20 times fewer steps: True
longest way: 26 minutes
` },
  codes: [{ title: 'PYTHON', name: "hidden.py", src: `import timeit
from collections import deque
from functools import cache, lru_cache

def best(f, number=1): return min(timeit.repeat(f, number=number, repeat=3))
n = 40_000
def with_list():
    q = list(range(n))
    while q: q.pop(0)
def with_deque():
    q = deque(range(n))
    while q: q.popleft()
print("deque more than 5 times faster than pop(0):", best(with_list) > 5 * best(with_deque))

numbers = list(range(50_000))
def loop():
    total = 0
    for x in numbers: total += x
    return total
print("same:", loop() == sum(numbers), "  sum in C more than 1.5 times faster:", best(loop, 10) > 1.5 * best(lambda: sum(numbers), 10))

class Calls: n = 0
def ways(x, y):
    Calls.n += 1
    return 1 if x == 0 or y == 0 else ways(x - 1, y) + ways(x, y - 1)
print("ways(8, 8) =", ways(8, 8), "with", f"{Calls.n:,}", "calls")
ways, Calls.n = cache(ways), 0                               # the recursion now finds the cached version
print("ways(8, 8) =", ways(8, 8), "with", Calls.n, "calls,", ways.cache_info().hits, "hits")
print("ways(16, 16) =", f"{ways(16, 16):,}")

@lru_cache(maxsize=2)
def stops_of(line): return ["Harbour", "Mill"]
stops_of(7).append("oops")                                   # all callers share the same list
print("the cache is spoilt:", stops_of(7))`, out: `deque more than 5 times faster than pop(0): True
same: True   sum in C more than 1.5 times faster: True
ways(8, 8) = 12870 with 25,739 calls
ways(8, 8) = 12870 with 80 calls, 49 hits
ways(16, 16) = 601,080,390
the cache is spoilt: ['Harbour', 'Mill', 'oops']
` }, { title: 'PYTHON', name: "vector.py", lib: "numpy", src: `import math, timeit
import numpy as np

rng = np.random.default_rng(4)
sx, sy = rng.uniform(0, 20, 1200), rng.uniform(0, 20, 1200)    # stops
px, py = rng.uniform(0, 20, 200), rng.uniform(0, 20, 200)      # people
SX, SY, PX, PY = (a.tolist() for a in (sx, sy, px, py))

def python():
    return [min(range(1200), key=lambda i: math.hypot(SX[i] - x, SY[i] - y)) for x, y in zip(PX, PY)]
def vector():
    return np.hypot(px[:, None] - sx, py[:, None] - sy).argmin(axis=1)     # 200 × 1200 distances in one step

print("same result:", python() == vector().tolist())
slow, fast = min(timeit.repeat(python, number=1, repeat=2)), min(timeit.repeat(vector, number=1, repeat=5))
print("NumPy more than 5 times faster:", slow > 5 * fast)

three = [1.0, 2.0, 3.0]; small = np.array(three)
slow, fast = min(timeit.repeat(lambda: small.sum(), number=20_000)), min(timeit.repeat(lambda: sum(three), number=20_000))
print("but for three numbers the list wins:", slow > 1.5 * fast)`, out: `same result: True
NumPy more than 5 times faster: True
but for three numbers the list wins: True
` }, { title: 'PYTHON', name: "spread.py", local: "it starts processes of its own", src: `from concurrent.futures import ProcessPoolExecutor

def from_stop(start):
    """An independent piece of work: nothing shared, a small result."""
    x = start
    for _ in range(20_000): x = (x * 1103515245 + 12345) % 2**31
    return start, x % 90

if __name__ == "__main__":                                   # needed, because each process loads this file
    stops = range(40)
    alone = [from_stop(s) for s in stops]
    with ProcessPoolExecutor(max_workers=2) as pool:
        together = list(pool.map(from_stop, stops, chunksize=10))
    print("same results in the same order:", alone == together)`, out: `same results in the same order: True
` }],
  quiz: [["What do you try first when a calculation is too slow?",["Rewriting it in Rust","Doing less work: leave it out, better algorithm","Copying globals into local names"],1,"This changes the growth. All other levers only bring a fixed factor."],["Which line hides a loop?",["d[key]","q.append(x)","q.pop(0)"],2,"All the other elements move one place forward."],["`rows` are fetched with one query per stop in a loop. What helps?",["One query for all the stops","NumPy","A faster processor"],0,"The time goes into round trips and not into calculation."]],
  cheat: ["Order: leave out → algorithm → batch → C → compile → distribute → tricks. Measure after each.","“In there?” `set`/`dict`; smallest `heapq`; sorted `bisect`; oldest `deque`; how often `Counter`.","Hidden loops: `pop(0)`, `insert(0, x)`, `x in list`, `a = a + [x]`, `s += t`, slices.","In C: `sum`, `sorted(key=…)`, `\"\".join`, `map(int, …)`, comprehensions, `itertools`.","Cache: `@lru_cache(maxsize=…)`, hashable arguments, look at `cache_info()`, return nothing mutable.","NumPy: whole arrays, never `a[i]` in a Python loop; not worth it for a few numbers.","N+1: one query for all instead of one per row.","Keep the simple version as a test for the quick one."],
}),
/* == end optimising-python == */
};
