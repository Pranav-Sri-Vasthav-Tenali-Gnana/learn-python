export default {
/* == uv-workflow == */
'uv-workflow': [
  ["m", "What does `uv.lock` contain?", ["The exact versions of all direct and indirect dependencies, with hashes","Only the packages you named yourself","The installed files","The list of allowed Python versions of your computer"], 0, "It is the choice. The wish stands in `pyproject.toml`."],
  ["m", "Which of these does not belong into Git?", ["`pyproject.toml`","`uv.lock`","`.venv`","`.python-version`"], 2, "The installation can be rebuilt from the lock at any time."],
  ["m", "What happens when `uv add httpx` finds no solution?", ["httpx is installed anyway","Nothing is changed, and uv explains the conflict","The lock is deleted","The oldest version is taken"], 1, "Wish, lock and environment change together or not at all."],
  ["m", "What does “universal lock” mean?", ["All tools can read it","It is valid for all your projects","It contains no versions","It holds the choice for all platforms and Python versions the project allows"], 3, "Markers such as `sys_platform == 'win32'` say what applies where."],
  ["m", "What does `uv run pytest` do before it starts pytest?", ["It makes sure that the lock fits the wish and the environment fits the lock","It renews all packages","It deletes `.venv`","It activates the environment of the shell"], 0, "That is why nobody has to activate or reinstall after a pull."],
  ["m", "How do `uv sync` and `uv run` differ regarding superfluous packages?", ["Both remove them","Neither removes them","`uv sync` removes them, `uv run` leaves them","`uv run` removes them, `uv sync` leaves them"], 2, "sync is exact. run only makes sure that nothing is missing."],
  ["m", "`pyproject.toml` was changed by hand, the lock was forgotten. What does `uv sync --locked` do?", ["It resolves anew","It stops with an error","It uses the old lock without a word","It removes the new dependency"], 1, "Right for CI: a forgotten lock must be noticed."],
  ["m", "And what does `uv sync --frozen` do in the same situation?", ["It stops with an error","It resolves anew","It installs nothing","It uses the lock as it is and does not check whether it fits"], 3, "Useful in a container step, dangerous as a habit."],
  ["m", "httpx 0.29 has been released. When does your project get it?", ["When somebody runs `uv lock --upgrade` or `--upgrade-package httpx`","At the next `uv sync`","At the next `uv run`","As soon as the cache is empty"], 0, "What is locked is preferred as long as it fits the wish."],
  ["m", "Where does pytest belong?", ["Into `[project] dependencies`","Nowhere, it is part of Python","Into the dev group: `uv add --dev pytest`","Into `.python-version`"], 2, "It has to import your code, but your users do not need it."],
  ["m", "What is `uvx ruff check .`?", ["It installs Ruff into `.venv`","It runs Ruff from a separate, cached environment (`uv tool run`)","It checks uv itself","It is the same as `uv run ruff`"], 1, "The project does not learn about it."],
  ["m", "How does a single script tell `uv run` its dependencies?", ["With `import` lines","With a `requirements.txt` in the same folder","Not at all","With a comment block `# /// script` as defined in PEP 723"], 3, "Other tools such as pipx understand it too."],
  ["m", "What is the difference between `.python-version` and `requires-python`?", ["The first names the version you develop with, the second the range you promise to users","They mean the same","The first is for uv, the second for Git","The second is only for Windows"], 0, "The resolver takes only packages that work for the whole promised range."],
  ["m", "Why does a second project with NumPy need hardly any additional disk space?", ["NumPy is compressed","uv installs NumPy globally","The files are linked from the cache, if the file system allows it","The second project uses the `.venv` of the first"], 2, "Hard links or copy-on-write clones. Across drives uv has to copy."],
  ["m", "Why does resolving not need whole wheels?", ["Versions are guessed","The metadata is enough, and the index offers it separately","The lock already contains everything","Wheels have no dependencies"], 1, "Only what was chosen is loaded completely."],
  ["m", "What does `uv init` create for an application since version 0.12?", ["Only a `main.py`","A `setup.py`","A Docker image","A package with a `src` folder and a build system"], 3, "With `--no-package` you get the loose form."],
  ["m", "You installed a package with `uv pip install rich` into the project environment. What happens at the next `uv sync`?", ["It is removed, since it does not stand in the wish","It is added to `pyproject.toml`","It is renewed","Nothing"], 0, "Use `uv add`, so that all three places agree."],
  ["m", "What do users of your published library see of your `uv.lock`?", ["All versions are forced on them","Only the hashes","Nothing: for them only the ranges in `pyproject.toml` count","They get it as a recommendation"], 2, "The lock makes your own development and CI stable."],
  ["m", "What is wrong with `pip freeze` as a lock?", ["It cannot be stored in a file","It lists what one computer happens to have, without hashes, and mixes wishes with consequences","It lists only direct dependencies","It is slower than a lock"], 1, "And it knows only one platform."],
  ["m", "How can a team leave uv again?", ["Not at all","Only with the help of its makers","By copying `.venv`","The wish stands in the standard `[project]` table, and the lock can be exported"], 3, "`uv export` writes `requirements.txt` or `pylock.toml`."],
  ["o", `import tomllib
t = tomllib.loads("""
[project]
dependencies = ["httpx>=0.27"]
[dependency-groups]
dev = ["pytest"]
""")
print(t["project"]["dependencies"], list(t))`, ["['httpx>=0.27'] ['project', 'dependency-groups']","httpx>=0.27 ['project']","['httpx>=0.27'] ['project', 'dev']","KeyError: 'dependency-groups'"], 0, "Groups stand beside `[project]`, not in it."],
  ["o", `want = {"httpx": 2, "idna": 3}
env = {"httpx": 1, "rich": 5}
print(sorted(set(want.items()) - set(env.items())), sorted(set(env) - set(want)))`, ["[('idna', 3)] ['rich']","[('httpx', 2)] ['rich']","[('httpx', 2), ('idna', 3)] ['rich']","[('httpx', 2), ('idna', 3)] ['httpx', 'rich']"], 2, "That is an exact sync: install or change two, remove one."],
  ["o", `locked = {"httpx": 2}
index = {"httpx": [1, 2, 3], "idna": [3, 4]}
def choose(name, low):
    v = locked.get(name, 0)
    return v if v >= low else max(index[name])
print(choose("httpx", 1), choose("httpx", 3), choose("idna", 3))`, ["3 3 4","2 3 4","2 2 3","1 3 3"], 1, "What is locked stays as long as it fits. Only a new wish moves it."],
  ["o", `line = '#   "rich",'
print(repr(line[2:]), repr("#"[2:]))`, ["'\"rich\",' ''","'  \"rich\",' '#'","' \"rich\",' IndexError","'  \"rich\",' ''"], 3, "PEP 723: remove `#` and one space. A line with only `#` becomes empty."],
  ["o", `wishes = ["b>=1", "a>=2"]
before = hash(tuple(sorted(wishes)))
wishes.reverse()
same = hash(tuple(sorted(wishes))) == before
wishes.append("c>=1")
print(same, hash(tuple(sorted(wishes))) == before)`, ["True False","False False","True True","False True"], 0, "The order of the wishes does not matter, a new wish does. So a tool notices an old lock."],
  ["o", `need = {"httpx": ["idna", "certifi"], "jinja": ["markup"], "idna": [], "certifi": [], "markup": []}
def closure(roots):
    seen, todo = set(), list(roots)
    while todo:
        n = todo.pop()
        if n not in seen:
            seen.add(n)
            todo += need[n]
    return seen
print(sorted(closure(["httpx", "jinja"]) - closure(["jinja"])))`, ["['httpx']","['certifi', 'idna']","['certifi', 'httpx', 'idna']","['httpx', 'markup']"], 2, "That is what `uv remove httpx` throws out: the package and what only it needed."],
  ["o", `import tomllib
try:
    tomllib.loads('dependencies = ["rich"')
except tomllib.TOMLDecodeError as e:
    print(type(e).__name__, isinstance(e, ValueError))`, ["TOMLDecodeError False","TOMLDecodeError True","SyntaxError False","KeyError False"], 1, "The error class inherits from ValueError."],
  ["o", `import tomllib
print(tomllib.loads('''
[tool.uv]
exclude-newer = "7 days"
[tool.uv.sources]
shared = { workspace = true }
''')["tool"]["uv"]["sources"]["shared"])`, ["\"workspace\"","True","{workspace: true}","{'workspace': True}"], 3, "An inline table becomes a dict, true becomes True."],
  ["o", `import tomllib, io
try:
    tomllib.load(io.StringIO("a = 1"))
except TypeError:
    print("TypeError")
else:
    print("fine")`, ["TypeError","fine","{'a': 1}","TOMLDecodeError"], 0, "`tomllib.load` wants a file opened in binary mode, `loads` a str."],
  ["o", `rows = [("colorama", "win32"), ("httpx", None), ("uvloop", "linux")]
def pick(platform):
    return [n for n, only in rows if only in (None, platform)]
print(pick("win32"), pick("linux"))`, ["['colorama'] ['uvloop']","['httpx'] ['httpx']","['colorama', 'httpx'] ['httpx', 'uvloop']","['colorama', 'httpx', 'uvloop'] ['httpx', 'uvloop']"], 2, "One lock for all platforms: each takes the rows whose marker fits."],
  ["o", `def sync(fits, mode):
    if fits or mode == "--frozen":
        return "install"
    return "error" if mode == "--locked" else "lock, install"
print([sync(False, m) for m in ("", "--locked", "--frozen")])`, ["['install', 'error', 'install']","['lock, install', 'error', 'install']","['lock, install', 'install', 'error']","['error', 'error', 'install']"], 1, "Three ways to treat a lock that does not fit."],
  ["o", `text = "a==1\\nb==2 ; sys_platform == 'win32'\\n# c==3\\n"
rows = [l.partition(";") for l in text.splitlines() if l and not l.startswith("#")]
print([(a.strip(), m.strip()) for a, _, m in rows])`, ["[('a==1', None), ('b==2', \"sys_platform == 'win32'\")]","[('a==1', ''), ('b==2', '')]","[('a==1', ''), ('b==2 ; sys_platform', \"'win32'\")]","[('a==1', ''), ('b==2', \"sys_platform == 'win32'\")]"], 3, "The marker stands behind the semicolon."],
  ["t", "Explain the difference between wish, choice and installation.", "The wish stands in `pyproject.toml`: the direct dependencies with ranges, such as httpx from 0.27 on. The choice stands in the lock: one exact version for each direct and indirect package, with source and hash, the result of one resolution. The installation is the environment `.venv` with the real files. I edit the wish, the tool writes the lock, both are committed. The environment is disposable, since it can be rebuilt from the lock. Mixing them, as with an unpinned requirements file, makes every installation different."],
  ["t", "What does `uv run` do, and why is activating no longer needed?", "It checks whether `uv.lock` fits `pyproject.toml` and whether `.venv` fits the lock, corrects both if needed, and then starts the command in this environment. If nothing is to be done, this takes milliseconds. So after a pull or a change of branch the right packages are there, and a forgotten activation cannot lead to the wrong Python. Activating still works, but then nothing is checked. In production containers I start the program from `.venv` directly, so that nothing is resolved at the start."],
  ["t", "`--locked`, `--frozen` or nothing: when do you use which?", "Without a flag uv updates the lock when the wish has changed; that is comfortable on my computer. In CI I use `--locked`: if the lock does not fit, it is an error, so nobody builds with versions that no commit contains. `--frozen` takes the lock without checking whether it fits. I use it where the check is not possible or not needed, for example in a Docker layer in which only some of the files are present. As a general habit it would hide a forgotten lock."],
  ["t", "How do you keep dependencies up to date?", "The lock never moves by itself, so renewal is a deliberate act. A bot such as Renovate opens a pull request for each package, every week, the tests run, and the diff of the lock is small. For one package by hand I use `uv lock --upgrade-package`. I do not take releases on their first day but wait some days, for example with `exclude-newer`, because broken or malicious releases are mostly discovered quickly. Security fixes are the exception and go first. Waiting for a year makes forty updates at once."],
  ["t", "Does a library need a lock file?", "For its own development yes: the team and CI work with the same versions, and a failure comes from our change and not from a release overnight. But the lock is not part of the package. Users install the library together with others, and for them only the ranges in `pyproject.toml` count. So a library needs wide, honest ranges, and CI should additionally test with the lowest and with the newest allowed versions, in uv with `--resolution lowest-direct` and with an upgraded lock."],
  ["t", "Compare uv with pip.", "pip is an installer: it comes with Python, installs what I name, and leaves the project, the environment and the lock to me; its own `pip lock` is still experimental. It does not remove what is no longer needed. uv manages the project: wish, universal lock, environment, groups, tools, Python versions, workspaces, and it is much faster thanks to its cache and parallel loading. On the other side uv is young, below 1.0, and comes from a company. For installing a finished list in a container pip is enough."],
  ["t", "Why is uv so fast?", "Not only because it is written in Rust. Each wheel is loaded and unpacked only once per computer and then linked into the environments by hard links or copy-on-write, instead of being copied. For resolving it reads only the metadata, which the index offers separately, and loads several at the same time. And no Python interpreter has to be started to install something. The practical effect: environments become disposable. I delete `.venv` rather than repair it, and CI spends its time on tests."],
  ["t", "Where do development tools belong: into the project or outside?", "Tools that import my code or whose version decides about results for the whole team belong into the dev group: pytest, mypy with its plug-ins, mostly also Ruff, so that all have the same rules. They stand under `[dependency-groups]`, are locked, and do not reach the users. Tools that have nothing to do with the project, such as an HTTP client or a generator for new projects, I run with `uvx` or install with `uv tool install`, each in its own environment, so that their dependencies cannot collide with mine."],
  ["t", "How do you use uv in a Docker image?", "I copy only `pyproject.toml` and `uv.lock` first and run `uv sync --locked --no-install-project --no-dev`, so the layer with the dependencies stays in the cache as long as the lock does not change. Then I copy the source code and sync again, which only adds the project. In a second stage I take over only the finished `.venv` and start the program directly from `.venv/bin`, without uv, so that nothing is checked or downloaded at start. The version of uv itself is fixed too."],
  ["t", "A script needs two packages. How do you hand it to a colleague?", "I write the wishes into the file, in the comment block defined by PEP 723: `# /// script`, then `requires-python` and `dependencies` as commented TOML, then `# ///`. `uv add --script report.py rich` does it for me. My colleague calls `uv run report.py`; the tool reads the block, builds a temporary environment, uses the cache, and starts the script. No project, no manual environment and no README with installation steps are needed. If it has to be reproducible, `uv lock --script` adds a lock beside it."],
  ["c", "What has to be done?", "Write `plan(want, have)` for an exact sync: two dicts name → version. Result: a dict with `install` (names only in want), `change` (triples name, old, new) and `remove` (names only in have), all sorted. Names are compared normalised as Python packages are: lower case, and runs of `-`, `_`, `.` count as one `-`; the result uses the normalised names.", `def plan(want, have):
    return {"install": sorted(set(want) - set(have)),
            "change": [(n, have[n], want[n]) for n in want if n in have],
            "remove": []}`, `r = plan({"Flask": "3.1", "typing_extensions": "4.12", "idna": "3.10"}, {"flask": "3.0", "typing-extensions": "4.12", "Old.Thing": "1"})
assert r == {"install": ["idna"], "change": [("flask", "3.0", "3.1")], "remove": ["old-thing"]}, r
assert plan({}, {}) == {"install": [], "change": [], "remove": []}
assert plan({"a__b": "1"}, {"A.-b": "1"}) == {"install": [], "change": [], "remove": []}`, `import re
def normal(packages):
    return {re.sub(r"[-_.]+", "-", name).lower(): version for name, version in packages.items()}

def plan(want, have):
    want, have = normal(want), normal(have)
    return {"install": sorted(want.keys() - have.keys()),
            "change": sorted((n, have[n], want[n]) for n in want.keys() & have.keys() if want[n] != have[n]),
            "remove": sorted(have.keys() - want.keys())}`],
  ["c", "Read the script block", "Write `script_block(text)` according to PEP 723: it returns the content of the block `# /// script` … `# ///` as a dict, None if there is none, and raises a ValueError if there are two. Inside, each line is `#` or begins with `# `; remove `#` and one space. Blocks with other names, such as `# /// tool`, are ignored.", `import tomllib
def script_block(text):
    lines = [l.strip("# ") for l in text.splitlines() if l.startswith("#")]
    return tomllib.loads("\\n".join(l for l in lines if "///" not in l))`, `t = '''# a comment
# /// script
# dependencies = [
#   "rich>=13",  # colours
# ]
#
# [tool.uv]
# exclude-newer = "7 days"
# ///
# another comment
print(1)
'''
assert script_block(t) == {"dependencies": ["rich>=13"], "tool": {"uv": {"exclude-newer": "7 days"}}}
assert script_block("# only a comment\\nprint(1)") is None
assert script_block("# /// tool\\n# a = 1\\n# ///\\n") is None
assert script_block("# /// tool\\n# a = 1\\n# ///\\n" + t)["dependencies"] == ["rich>=13"]
try:
    script_block(t + t)
except ValueError:
    pass
else:
    raise AssertionError("two blocks")`, `import tomllib
def script_block(text):
    blocks, current, name = [], None, None
    for line in text.splitlines():
        if current is None:
            if line.startswith("# /// "):
                current, name = [], line[6:].strip()
        elif line == "# ///":
            if name == "script":
                blocks.append("\\n".join(current))
            current = None
        elif line == "#" or line.startswith("# "):
            current.append(line[2:])
        else:
            current = None
    if len(blocks) > 1:
        raise ValueError("more than one script block")
    return tomllib.loads(blocks[0]) if blocks else None`],
  ["c", "Who needs it?", "`uv tree --invert`: write `why(package, roots, needs)`. `needs` is a dict name → list of names, `roots` the direct wishes. Return all paths from a root to the package as strings such as `\"httpx > idna\"`, sorted. A root that is the package itself gives `\"idna\"`. Circles in the graph must not lead to an endless loop, and no name appears twice in a path.", `def why(package, roots, needs):
    return [f"{r} > {package}" for r in roots if package in needs[r]]`, `needs = {"app-http": ["httpx"], "httpx": ["idna", "anyio"], "anyio": ["idna", "sniffio"], "idna": [], "sniffio": [], "a": ["b"], "b": ["a", "idna"]}
assert why("idna", ["httpx"], needs) == ["httpx > anyio > idna", "httpx > idna"]
assert why("idna", ["idna", "a"], needs) == ["a > b > idna", "idna"]
assert why("sniffio", ["app-http"], needs) == ["app-http > httpx > anyio > sniffio"]
assert why("rich", ["httpx", "a"], needs) == []`, `def why(package, roots, needs):
    found = []
    def walk(path):
        if path[-1] == package:
            found.append(" > ".join(path))
            return
        for name in needs.get(path[-1], ()):
            if name not in path:
                walk(path + [name])
    for root in roots:
        walk([root])
    return sorted(found)`],
],
/* == end uv-workflow == */
/* == pyproject-deep == */
'pyproject-deep': [
  ["m", "Who reads the table `[build-system]`?", ["Tools that build the package, such as pip and uv","Only PyPI","The Python interpreter at every import","Ruff and mypy"], 0, "It names the backend and what must be installed for the build."],
  ["m", "What does a build tool do with `requires`?", ["It adds it to the dependencies of the users","It installs it into a separate, empty environment for the build","It checks that it is already installed","It writes it into the lock"], 1, "So the build does not depend on what you happen to have."],
  ["m", "A project managed by uv has no `[build-system]`. What follows?", ["It cannot have dependencies","uv uses Poetry","The tests do not run","The project itself is not installed, and its commands do not exist"], 3, "Its dependencies are installed, but not your own code."],
  ["m", "Which entries of `[project]` are always needed?", ["name, version, license","name and dependencies","name and version (the version may be dynamic)","name, description, readme"], 2, "Everything else is optional, although much of it is useful."],
  ["m", "Are `Post_Card` and `post-card` two projects on PyPI?", ["No, names are compared in a normalised form","Yes, capital letters count","Yes, `_` and `-` are different","Only if the version differs"], 0, "Lower case, and runs of `-`, `_`, `.` become one `-`."],
  ["m", "What does pip do on Python 3.11 when the newest version says `requires-python = \">=3.12\"`?", ["It installs it with a warning","It takes the newest version that still allows 3.11","It installs Python 3.12","It always fails"], 1, "That is why the entry protects users of old Pythons."],
  ["m", "Why should a library not write `requires-python = \">=3.12,<3.15\"`?", ["The syntax is not allowed","It makes the wheel larger","PyPI refuses it","On 3.15 installers go back to an old release without the limit, and all dependents inherit it"], 3, "State what you test as the lower bound, and leave the top open."],
  ["m", "What is an extra?", ["An optional set of dependencies that users ask for, such as `postcard[pdf]`","A list for developers only","A second package on PyPI","A setting of the build backend"], 0, "It stands in the published metadata."],
  ["m", "What is the difference between an extra and a dependency group?", ["None, only the name","Groups are faster","An extra is published for users, a group stays in the repository for developers","Extras can contain only one package"], 2, "Groups come from PEP 735 and do not get into the wheel."],
  ["m", "What does pip do with an extra that does not exist, `postcard[pfd]`?", ["It stops with an error","It warns and installs postcard without the extra","It installs all extras","It asks which one is meant"], 1, "A typing error is easily overlooked."],
  ["m", "What does `dev = [{include-group = \"test\"}, \"ruff\"]` mean?", ["test is installed into another environment","ruff is part of test","dev replaces test","dev contains everything from test, and ruff"], 3, "Groups may include each other, circles are an error."],
  ["m", "What happens at `[project.scripts] postcard = \"postcard.cli:main\"`?", ["The file `cli.py` is copied into the path","`main` runs once during installation","Python looks for `postcard.sh`","The installer creates a command that calls `main` and passes the result to `sys.exit`"], 3, "So `main` returns None or 0 when all is well."],
  ["m", "How does a program find plug-ins of other packages?", ["It searches all folders for Python files","It reads PyPI","It asks `importlib.metadata.entry_points(group=\"…\")`","The plug-ins have to be imported by hand"], 2, "The names stand in the metadata; `.load()` imports the object."],
  ["m", "All tests are green, but the user misses a subpackage. What was probably the cause?", ["pytest was too old","With a flat layout the tests imported the folder instead of the installed package","The version was wrong","The licence was missing"], 1, "With `src/` and a test of the finished wheel this is noticed."],
  ["m", "What is an editable installation?", ["A copy that you may change","A pointer to the source, so that changes are effective at once","An installation without dependencies","An installation for all users"], 1, "uv does this for your own project by default."],
  ["m", "How do you write the licence today?", ["`license = \"MIT\"`, an SPDX expression","`license = {text = \"MIT\"}`","Only as a classifier","Only in the README"], 0, "PEP 639. The table form and the licence classifiers are deprecated."],
  ["m", "What does the classifier `Private :: Do Not Upload` do?", ["It hides the package on PyPI","It encrypts the wheel","PyPI refuses the upload","It has no effect at all"], 2, "Good protection for internal packages."],
  ["m", "Which version bound belongs into the `dependencies` of a library?", ["A range, for example `requests>=2.31`","`requests==2.31.0`","None at all, never","The one from the lock"], 0, "Pins in two libraries can hardly be combined. Exact versions belong into the lock."],
  ["m", "The version comes from the Git tag. What can go wrong in CI?", ["Tags are not allowed there","The wheel gets no name","Nothing","A shallow clone without tags gives a wrong version"], 3, "Fetch the history and tags for the build."],
  ["m", "Who defines the content of `[tool.ruff]`?", ["The Python Packaging Authority","The build backend","Ruff alone","PEP 621"], 2, "The standard only reserves the table for the project of that name."],
  ["o", `import tomllib
d = tomllib.loads("""
[project]
name = "a"
[project.scripts]
run = "a.cli:main"
[tool.ruff.lint]
select = ["B"]
""")
print(list(d), list(d["project"]))`, ["['project', 'tool'] ['name', 'scripts']","['project', 'project.scripts', 'tool.ruff.lint'] ['name']","['project', 'tool'] ['name']","['project', 'scripts', 'tool'] ['name']"], 0, "Dots in the table name mean nesting."],
  ["o", `import tomllib
try:
    tomllib.loads('[project]\\nname = "a"\\nname = "b"')
except tomllib.TOMLDecodeError:
    print("error")
else:
    print("b wins")`, ["b wins","error","a","['a', 'b']"], 1, "In TOML a key may be set only once."],
  ["o", `import re
def normal(n): return re.sub(r"[-_.]+", "-", n).lower()
print(normal("Post__Card"), normal("zope.interface") == normal("Zope_Interface"))`, ["post--card True","post_card False","Post-Card True","post-card True"], 3, "So nobody can register a name that differs only in signs."],
  ["o", `target = "postcard.cli:main"
module, sep, attr = target.partition(":")
print(module, attr, "postcard.cli".rpartition("."))`, ["postcard cli:main ('postcard', '.', 'cli')","postcard.cli main ('postcard.cli', '', '')","postcard.cli main ('postcard', '.', 'cli')","postcard.cli main ['postcard', 'cli']"], 2, "The colon separates the module from the object."],
  ["o", `import sys
def main():
    print("sent", end=" ")
try:
    sys.exit(main())
except SystemExit as e:
    print(e.code)`, ["sent 0","sent None","sent 1","None"], 1, "None counts as success; the process then ends with 0."],
  ["o", `import tomllib
g = tomllib.loads('dev = [{include-group = "test"}, "ruff"]')["dev"]
print([type(x).__name__ for x in g], g[0])`, ["['dict', 'str'] {'include-group': 'test'}","['str', 'str'] test","['dict', 'str'] test","['list', 'str'] ['test']"], 0, "That is how a tool recognises the include."],
  ["o", `import tomllib
t = tomllib.loads("""
version = "1.10"
num = 1.10
""")
print(t["version"], t["num"])`, ["1.10 1.10","1.1 1.1","1.1 1.10","1.10 1.1"], 3, "Therefore versions stand in quotes. As a number 1.10 becomes 1.1."],
  ["o", `from importlib.metadata import version, PackageNotFoundError
try:
    print(version("postcard-not-there"))
except PackageNotFoundError as e:
    print(isinstance(e, ImportError), "missing")`, ["False missing","0.0.0","True missing","None"], 2, "PackageNotFoundError inherits from ModuleNotFoundError, and that is an ImportError."],
  ["o", `from importlib.metadata import EntryPoint
ep = EntryPoint(name="up", value="textwrap:dedent", group="demo")
print(ep.module, ep.attr, repr(ep.load()("  a")))`, ["textwrap dedent 'a'","textwrap:dedent None 'a'","demo up '  a'","textwrap dedent '  a'"], 0, "`.load()` imports the module and returns the object."],
  ["o", `data = {"dynamic": ["version"], "name": "a", "version": "1"}
print([k for k in data["dynamic"] if k in data])`, ["[]","['version']","['name', 'version']","['dynamic']"], 1, "Static and dynamic at once: a backend reports an error here."],
  ["o", `fits = lambda py, low: tuple(map(int, py.split("."))) >= tuple(map(int, low.split(".")))
print(fits("3.9", "3.12"), "3.9" >= "3.12")`, ["False False","True True","True False","False True"], 3, "As text “9” is greater than “1”. Versions are compared number by number."],
  ["o", `extras = {"pdf": ["reportlab"], "sms": ["twilio"], "all": ["postcard[pdf,sms]"]}
def get(name):
    out = []
    for r in extras[name]:
        if r.startswith("postcard["):
            for e in r[9:-1].split(","):
                out += get(e)
        else:
            out.append(r)
    return out
print(get("all"))`, ["['postcard[pdf,sms]']","['pdf', 'sms']","['reportlab', 'twilio']","[]"], 2, "An extra may refer to others of the same package."],
  ["t", "What are the parts of `pyproject.toml`, and who reads them?", "`[build-system]` is read by tools that build, such as pip and uv: which backend, and what it needs. `[project]` is the standard description of the package, understood by every backend and most tools: name, version, Python range, dependencies, extras, commands, links. `[dependency-groups]` holds lists for developers. `[tool.x]` belongs to the tool x alone. If a setting has no effect, I first check whether it stands in the table of the tool that should read it, since TOML does not complain about a wrong place."],
  ["t", "Explain dependencies, extras and dependency groups.", "I ask who needs the package. Every user: `dependencies`, such as httpx for a library that sends requests. Some users: an extra in `[project.optional-dependencies]`, installed with `postcard[pdf]`; it is published and therefore a promise, and the code should name the extra when the import fails. Only the developers: a group in `[dependency-groups]`, for tests, linting and documentation; it is not part of the wheel. A `dev` extra was the old workaround, because groups were standardised only with PEP 735."],
  ["t", "Why do many projects use the `src` layout?", "With a flat layout the package folder lies in the project folder, which is often at the front of `sys.path` during tests. So the tests import the source and not what was installed, and a subpackage or data file missing in the wheel goes unnoticed. With `src/` nothing can be imported by accident; the package must be installed. An editable installation still points to the source, therefore CI should additionally build the wheel, install it into a fresh environment and run the tests against it."],
  ["t", "Why did Python move from `setup.py` to `pyproject.toml`?", "`setup.py` is a program. To learn the dependencies, a tool had to execute foreign code, and to execute it, it already needed setuptools and perhaps other packages, a circle. The result could also differ from one computer to the next. `pyproject.toml` is data: readable without execution, it says first what the build needs, and allows other backends than setuptools. In addition, the tools share one file. `setup.py` is still possible, mostly for compiled extensions, but not for metadata."],
  ["t", "How do you choose `requires-python`?", "As a lower bound for the versions that I test, for example `>=3.12`. Installers respect it: users of older Pythons get the last release that fits them. It must be right in every release, since a missing entry lets old Pythons install a package that breaks. I do not set an upper bound. A new Python mostly works, and with the limit installers go back to an old release that did not have it, while every project that depends on mine inherits the limit. I raise the lower bound with a normal release and mention it in the changelog."],
  ["t", "What are entry points?", "Names in the metadata of an installed package that point to an object in the code, sorted in groups. `[project.scripts]` is the best-known case: from `postcard = \"postcard.cli:main\"` the installer makes a command that imports `main`, calls it and hands the result to `sys.exit`. With groups of one’s own a program offers plug-ins: other packages register themselves, and the host finds them with `importlib.metadata.entry_points(group=…)` without knowing them. The import happens only with `load()`. pytest uses this for its plug-ins."],
  ["t", "Where should the version of a package stand?", "In exactly one place. Mostly I write it statically into `[project]`, since every tool can then read it without a build, and I raise it with a command such as `uv version --bump minor`. Alternatively it comes from the Git tag with a plug-in of the backend, declared under `dynamic`; then the tag is the only truth, but the build needs the history and the tags, which a shallow clone in CI does not have. In the code I do not repeat it, but ask `importlib.metadata.version`."],
  ["t", "How do you offer an optional feature with a heavy dependency?", "I define an extra, for instance `pdf = [\"reportlab>=4\"]`, and import the library only in the function or module that needs it, so that `import postcard` works without it. If the import fails, I raise an error that names the command: `pip install \"postcard[pdf]\"`. In the tests I check both, with the extra and without it, since the case without is easily forgotten. An extra can only add, so the core has to be small from the beginning. The extra is public; renaming it is a breaking change."],
  ["t", "What is an isolated build, and which mistakes does it find?", "The tool creates an empty environment, installs only what stands in `[build-system] requires`, and calls the backend there. If the build needs something that is not listed, such as Cython or NumPy, it fails, even if I have it installed. That is good, since it would fail at every user’s as well. In addition, the build does not depend on the versions in my environment. For a reproducible release I also give the backend a range, since another version of it could produce another package."],
  ["t", "You open an unknown project. What do you learn from its `pyproject.toml`?", "First the backend and `requires-python`: how is it built, for which versions. Then the dependencies and their bounds: pins in a library or upper limits everywhere point to later conflicts, test tools among the dependencies to disorder. Extras and groups show which parts there are and how the developers work. `[project.scripts]` leads me to the beginning of the program. The tables of Ruff, mypy and pytest show how strict the project is. Then I look whether there is a lock, and what CI does with it."],
  ["c", "Put the groups together", "Write `group(groups, name)` for `[dependency-groups]`: `groups` is a dict name → list whose entries are texts or `{\"include-group\": other}`. Return all requirements in order without repetitions. Group names are compared normalised (lower case, runs of `-_.` as one `-`). An unknown group is a LookupError, a circle a ValueError. The same group may be included twice in different places.", `def group(groups, name):
    out = []
    for entry in groups[name]:
        if isinstance(entry, dict):
            out += groups[entry["include-group"]]
        else:
            out.append(entry)
    return out`, `g = {"Test": ["pytest>=8", "coverage"], "docs": ["sphinx"], "dev": [{"include-group": "test"}, "ruff", {"include-group": "all_docs"}, {"include-group": "TEST"}],
     "all-docs": [{"include-group": "docs"}, "coverage"], "a": [{"include-group": "b"}], "b": ["x", {"include-group": "a"}]}
assert group(g, "dev") == ["pytest>=8", "coverage", "ruff", "sphinx"], group(g, "dev")
assert group(g, "ALL.docs") == ["sphinx", "coverage"]
for bad, error in (("nope", LookupError), ("a", ValueError)):
    try:
        group(g, bad)
    except error:
        pass
    else:
        raise AssertionError(bad)`, `import re
def group(groups, name):
    normal = lambda n: re.sub(r"[-_.]+", "-", n).lower()
    table = {normal(k): v for k, v in groups.items()}
    def walk(key, path):
        key = normal(key)
        if key in path:
            raise ValueError("circle: " + " > ".join((*path, key)))
        if key not in table:
            raise LookupError(key)
        for entry in table[key]:
            if isinstance(entry, dict):
                yield from walk(entry["include-group"], (*path, key))
            else:
                yield entry
    return list(dict.fromkeys(walk(name, ())))`],
  ["c", "Check the file", "Write `problems(text)` for the text of a `pyproject.toml`. Return a sorted list with these codes: `\"no-name\"` (no `[project] name`), `\"no-version\"` (version neither static nor in `dynamic`), `\"version-twice\"` (both), `\"python-upper\"` (`requires-python` contains `<`), `\"pin:NAME\"` for each dependency with `==`, NAME as written before the first sign that is not part of a name, and `\"bad-script:NAME\"` for each entry in `[project.scripts]` which is not of the form `module.path:object`, with identifiers separated by dots.", `import tomllib
def problems(text):
    p = tomllib.loads(text)["project"]
    out = []
    if "name" not in p:
        out.append("no-name")
    if "version" not in p:
        out.append("no-version")
    return out`, `assert problems('[project]\\nname="a"\\nversion="1"') == []
assert problems('[project]\\nname="a"\\ndynamic=["version"]') == []
assert problems('[tool.x]\\na=1') == ["no-name", "no-version"]
r = problems("""[project]
name = "a"
version = "1"
dynamic = ["version"]
requires-python = ">=3.12,<4"
dependencies = ["requests[socks] == 2.31", "httpx>=0.27", "idna==3.10"]
[project.scripts]
good = "a.cli:main"
deep = "a.cli:App.run"
bad = "a/cli.py"
worse = "a.cli"
""")
assert r == ["bad-script:bad", "bad-script:worse", "pin:idna", "pin:requests", "python-upper", "version-twice"], r`, `import re
import tomllib
def problems(text):
    p = tomllib.loads(text).get("project", {})
    out = []
    if "name" not in p:
        out.append("no-name")
    static, dynamic = "version" in p, "version" in p.get("dynamic", [])
    if static and dynamic:
        out.append("version-twice")
    elif not static and not dynamic:
        out.append("no-version")
    if "<" in p.get("requires-python", ""):
        out.append("python-upper")
    out += ["pin:" + re.match(r"[\\w.-]+", d)[0] for d in p.get("dependencies", []) if "==" in d]
    path = r"[^\\W\\d]\\w*(\\.[^\\W\\d]\\w*)*"
    out += ["bad-script:" + n for n, t in p.get("scripts", {}).items() if not re.fullmatch(f"{path}:{path}", t)]
    return sorted(out)`],
  ["c", "Load an entry point", "Write `load(value)` for values such as `\"textwrap:dedent\"`, `\"collections:OrderedDict.fromkeys\"` and `\"json\"` (only the module). Surrounding spaces are allowed, also around the colon. If the module or the object does not exist, raise a `LookupError` whose text contains the whole value and whose `__cause__` is the original error.", `def load(value):
    module, name = value.split(":")
    return getattr(__import__(module), name)`, `import textwrap, json, collections, os.path
assert load("textwrap:dedent") is textwrap.dedent
assert load(" textwrap : dedent ") is textwrap.dedent
assert load("json") is json
assert load("os.path:join") is os.path.join
assert load("collections:OrderedDict.fromkeys")("ab") == collections.OrderedDict.fromkeys("ab")
for bad, cause in (("textwrap:nope", AttributeError), ("no_such_module_x:main", ImportError)):
    try:
        load(bad)
    except LookupError as e:
        assert bad in str(e) and isinstance(e.__cause__, cause)
    else:
        raise AssertionError(bad)`, `import importlib
from functools import reduce
def load(value):
    module, _, path = value.partition(":")
    try:
        target = importlib.import_module(module.strip())
        return reduce(getattr, path.strip().split("."), target) if path.strip() else target
    except (ImportError, AttributeError) as e:
        raise LookupError(f"cannot load {value!r}") from e`],
],
/* == end pyproject-deep == */
};
