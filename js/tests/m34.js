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
/* == dependency-resolution == */
'dependency-resolution': [
  ["m", "Why must all packages in an environment agree on one version of `render`?", ["`import render` can find only one, so an environment holds one version per package","PyPI delivers only one version per day","Two versions would need too much space","pip forbids it for safety"], 0, "Other languages can nest versions, Python cannot."],
  ["m", "Which versions does `~=2.4` allow?", ["Only 2.4","2.4 and later, but below 3","2.4 to below 2.5","2.4 and everything later"], 1, "The last number given may grow: `>=2.4, ==2.*`."],
  ["m", "Which versions does `~=2.4.1` allow?", ["From 2.4.1 to below 3","Only 2.4.1","Everything except 2.4.1","From 2.4.1 to below 2.5"], 3, "One digit more makes the wish much narrower."],
  ["m", "What does `render>=2.1,!=2.3.0` say?", ["At least 2.1, and not 2.3.0","At least 2.1 or not 2.3.0","From 2.1 to 2.3.0","2.3.0 is preferred"], 0, "The comma means “and”. `!=` leaves out one broken release."],
  ["m", "What is the right order?", ["1.0, 1.0rc1, 1.0.post1","1.0rc1, 1.0.post1, 1.0","1.0rc1, 1.0, 1.0.post1","1.0.post1, 1.0rc1, 1.0"], 2, "Release candidates come before, post-releases after the release."],
  ["m", "When does an installer take a pre-release?", ["Always, if it is the newest","If you ask for one, or nothing else fits","Never","On Mondays"], 1, "For instance with `>=2.0rc1`."],
  ["m", "What does a resolver do when no version fits any more?", ["It takes the newest anyway","It deletes the wish","It installs two versions","It goes back and tries another version of an earlier choice"], 3, "Backtracking. Only when all is exhausted does it report a conflict."],
  ["m", "What does PubGrub do better than plain trying?", ["It downloads all wheels first","It ignores upper bounds","It always takes the oldest version","It remembers why a combination failed and avoids it afterwards"], 3, "From the same reasons it makes the readable error message."],
  ["m", "A lock suddenly contains a version of `reports` from five years ago. What is the likely reason?", ["The index has deleted the newer ones","The hash was wrong","The newer ones conflict with something, and the old one had no limits","uv prefers old versions"], 2, "Set a lower bound, then the real conflict appears."],
  ["m", "Two of your packages argue over a third one. What do you try first?", ["An override","A newer version of the one that brakes","Copying the package into your project","Deleting the lock"], 1, "Often the limit has long been lifted there."],
  ["m", "What does `override-dependencies` do in uv?", ["It narrows the allowed versions further","It replaces the wishes of others for this package with yours","It renews all packages","It repairs the package"], 1, "Useful against overcautious limits, but you have to test it yourself."],
  ["m", "Why should a library avoid upper bounds without a reason?", ["They apply to all its users, and old releases keep them for ever","They are forbidden on PyPI","They make the wheel larger","pip ignores them"], 0, "A missing limit can be added by the users, a superfluous one cannot be removed."],
  ["m", "In what kind of project does an upper bound do little harm?", ["In a library with many users","In a pytest plug-in","In an application with a lock","In a framework"], 2, "Nobody depends on it, and the lock decides anyway."],
  ["m", "How do you check that the lower bounds are true?", ["Run the tests with `--resolution lowest-direct`","`pip check`","Read the changelog","`uv lock --upgrade`"], 0, "Then the direct dependencies are installed in their lowest allowed version."],
  ["m", "What does a lock file guarantee?", ["That there are no security holes","That the newest versions are installed","That the program is the same on all systems","That exactly the same files are installed, checked by hash"], 3, "Whether they are good is another question."],
  ["m", "What is `pylock.toml`?", ["The configuration of pylint","The lock of Poetry","A common lock format for all tools, PEP 751","A replacement for `pyproject.toml`"], 2, "uv can export it, pip reads it experimentally."],
  ["m", "What can go wrong with `pip install a` and, a week later, `pip install b`?", ["Nothing","b is not installed","The second call may change a common dependency so that a no longer fits","a is removed"], 2, "pip only warns. `pip check` finds such environments."],
  ["m", "Why does the resolver find another solution on Friday than on Monday, without a lock?", ["The computer is faster","New releases have appeared in between","Hashes change every day","pip chooses at random"], 1, "It takes the newest that fits. The lock freezes the result."],
  ["m", "What does `colorama>=0.4; sys_platform == \"win32\"` mean?", ["colorama is tested only on Windows","Two packages are wished for","The rest is a comment","The wish applies only on Windows"], 3, "Behind the semicolon stands a marker for the environment."],
  ["m", "Which command shows who needs `render`?", ["`uv tree --invert --package render`","`uv lock --check`","`uv sync --frozen`","`uv python list`"], 0, "The tree upside down: from the package up to your wishes."],
  ["o", `print("1.10" < "1.9", (1, 10) < (1, 9))`, ["True False","False False","True True","False True"], 0, "As text “1” comes before “9”. Compare numbers."],
  ["o", `key = lambda v: tuple(int(x) for x in v.split("."))
print(key("1.0") == key("1.0.0"), key("1.0") < key("1.0.0"))`, ["True False","False True","False False","True True"], 1, "In the specification they are equal. A simple tuple needs trailing zeros removed."],
  ["o", `def compatible(version, limit):
    v, l = version.split("."), limit.split(".")
    return [int(x) for x in v] >= [int(x) for x in l] and v[:len(l) - 1] == l[:-1]
print([compatible(v, "2.4.1") for v in ("2.4.9", "2.5", "2.4")])`, ["[True, True, False]","[True, False, True]","[False, False, False]","[True, False, False]"], 3, "`~=2.4.1`: at least 2.4.1, and the beginning 2.4 stays."],
  ["o", `versions = ["1.0", "1.0rc1", "1.0.post1"]
print(sorted(versions))`, ["['1.0rc1', '1.0', '1.0.post1']","['1.0', '1.0rc1', '1.0.post1']","['1.0', '1.0.post1', '1.0rc1']","['1.0.post1', '1.0rc1', '1.0']"], 2, "As text “.” comes before “r”. So the release candidate would look newest, which is wrong."],
  ["o", `wants = {"mailer": range(20, 99), "reports": range(0, 20)}
print([v for v in (15, 19, 20, 26) if all(v in r for r in wants.values())])`, ["[19, 20]","[15, 19]","[]","[20]"], 2, "No version is at least 20 and below 20: a conflict."],
  ["o", `def pick(versions, low, below):
    return max((v for v in versions if low <= v < below), default=None)
print(pick([15, 19, 20], 0, 20), pick([15, 19], 20, 99))`, ["20 None","19 None","19 ValueError","15 19"], 1, "The newest that fits, or None. Without `default`, max would raise."],
  ["o", `tries = []
def solve(names, chosen):
    if not names:
        return chosen
    for v in (2, 1):
        tries.append(names[0] + str(v))
        if v + sum(chosen) <= 3:
            r = solve(names[1:], chosen + [v])
            if r:
                return r
print(solve(["a", "b"], []), tries)`, ["[2, 2] ['a2', 'b2']","[1, 2] ['a2', 'b2', 'a1', 'b2']","[2, 1] ['a2', 'b1']","[2, 1] ['a2', 'b2', 'b1']"], 3, "b2 does not fit with a2, so b1 is tried. Going back to a is not necessary."],
  ["o", `import hashlib
locked = hashlib.sha256(b"wheel").hexdigest()
for data in (b"wheel", b"wheel "):
    print(hashlib.sha256(data).hexdigest() == locked, end=" ")`, ["True False","True True","False False","False True"], 0, "One more byte, another hash. The installation would stop."],
  ["o", `have = {"mailer": 30, "render": 19}
needs = {"mailer": ("render", 20), "render": ("mailer", 1)}
print([f"{n} needs {d}>={low}" for n, (d, low) in needs.items() if have.get(d, 0) < low])`, ["[]","['mailer needs render>=20']","['render needs mailer>=1']","['mailer needs render>=20', 'render needs mailer>=1']"], 1, "That is what `pip check` does with an installed environment."],
  ["o", `import re
print(re.split(r"\\s*;\\s*", 'colorama>=0.4 ; sys_platform == "win32"'))`, ["['colorama>=0.4 ', ' sys_platform == \"win32\"']","['colorama', '0.4', 'win32']","['colorama>=0.4', 'sys_platform == \"win32\"']","['colorama>=0.4 ; sys_platform == \"win32\"']"], 2, "The wish on the left, the marker on the right."],
  ["o", `a, b = ">=1.2,<2".split(","), ">=1.5".split(",")
low = max(tuple(map(int, c[2:].split("."))) for c in a + b if c.startswith(">="))
print(low)`, ["(1, 2)","(1, 5)","(2,)","1.5"], 1, "Together the highest of the lower bounds counts."],
  ["o", `releases = {"1.0": "none", "1.1": "<2", "1.2": "<2"}
usable = [v for v, limit in releases.items() if limit == "none"]
print(max(usable), len(releases) - len(usable))`, ["1.2 2","1.1 1","1.0 3","1.0 2"], 3, "If the newer ones exclude render 2, only the ancient release without a limit remains."],
  ["t", "Why can dependency conflicts happen in Python at all?", "In an environment each package exists once, since `import render` finds one folder on the path. If two of my dependencies need different versions of a third one, no choice satisfies both. In npm nested folders allow several versions side by side; Python does not have this, and it would lead to other problems, for example two classes with the same name whose objects do not fit together. So the resolver has to find one version for each package that all wishes accept, or report that there is none."],
  ["t", "Explain how a resolver works.", "It takes one open wish after the other, looks at the versions in the index that fit all known conditions, and tries the newest first. The chosen version brings its own dependencies, which are added. If a package has no fitting version left, the resolver goes back to an earlier choice and tries another one. PubGrub, used by uv, also remembers the reason for each failure, so that it does not try hopeless combinations again and can explain a conflict. The general problem is NP-complete, but in practice it is mostly solved very quickly."],
  ["t", "Your build reports an unsatisfiable requirement. How do you proceed?", "I read the message: mostly two of my packages argue over a third one. With `uv tree --invert` I see who brings the wishes. Then I try in this order: is there a newer version of the package with the limit? Can I loosen my own wish? Is the limit only caution? Then I override it, test the combination, write a comment with the reason, and open an issue at the project. If nothing helps, I replace one package or run it as a separate process with its own environment."],
  ["t", "Upper bounds for dependencies: yes or no?", "It depends on who inherits them. In an application they hardly do harm: the lock decides, and the limit prevents an upgrade from jumping over a major release unnoticed. In a library each limit applies to all users. When the new version appears, nobody can use both together until I release, even if everything would work, and old releases keep the limit for ever. So in libraries I limit only what I know to be broken, or packages that break regularly, and test early with pre-releases of important dependencies."],
  ["t", "What is the difference between `>=`, `~=` and `==`?", "`>=2.4` gives a lower bound and leaves everything above open. `~=` allows later releases in which only the last number given grows: `~=2.4` means from 2.4 to below 3, while `~=2.4.1` means from 2.4.1 to below 2.5, a difference that is easily overlooked; therefore I prefer to write both bounds. `==2.4.1` allows exactly one release and does not belong into a library, since two such libraries can hardly be combined. `==2.4.*` allows a whole series. Exact versions stand in the lock."],
  ["t", "What does a lock file give you, and what not?", "It keeps the result of one resolution: every direct and indirect package with exact version, source and hashes. An installation from it does not search, it loads exactly these files and stops if a hash is wrong. So all developers, CI and production have the same packages, on whatever day. It does not say that these versions are good or free of vulnerabilities, therefore they must be renewed regularly and scanned. And it does not cover Python itself or system libraries; for these I use a container image."],
  ["t", "Why does PEP 751 define another lock format?", "Each tool had its own: Poetry, PDM, Pipenv, uv, besides requirements files with hashes. Services and installers that only want to install had to understand all of them. `pylock.toml` is a common, readable format that contains files, hashes and markers so that an installer can work through it without resolving. uv exports it and can install from it, pip reads it since 26.1 as an experimental feature. In the project uv keeps `uv.lock`, since it stores more than the common format can express. So it is a format for handing over."],
  ["t", "How do you keep the lower bounds of a library honest?", "I develop with the newest versions, so a bound such as `>=2.0` can become wrong without anyone noticing as soon as I use something newer. Therefore CI has an additional job which resolves with `--resolution lowest-direct` and runs the tests with the lowest allowed versions of the direct dependencies. If it fails, I raise the bound, which is a normal change mentioned in the changelog. The second job uses the newest versions, so both ends of the range are tested. I do not raise bounds without need, since that costs the users freedom."],
  ["t", "How are versions ordered according to the specification?", "First the epoch, which is nearly always zero, then the numbers of the release one by one, with missing ones as zero, so 1.9 is before 1.10, and 1.0 equals 1.0.0. Within the same release the order is dev, alpha, beta, release candidate, the release, post-releases. Installers skip pre-releases unless they are asked for. As text or as decimal numbers versions give wrong results; in code I use `packaging.version.Version`. In TOML and YAML versions belong in quotes, otherwise 1.10 becomes 1.1."],
  ["t", "You take over a project with an 80-line `requirements.txt` from `pip freeze`. What do you do?", "The file mixes wishes and consequences. I look at the imports and find the direct dependencies, mostly about ten, and write them into `pyproject.toml` with sensible lower bounds, development tools into a group. Then I resolve, compare the result with the old list, and at first keep versions close to the old ones, for example by using the file as constraints, so that the change of the tool is not mixed with forty updates. Tests run, I commit the lock, and afterwards I renew in small steps. The old file goes, or is generated by an export."],
  ["c", "Order the versions", "Write `newest(versions, pre=False)`: return the newest version of a list of texts, or None. Form: numbers separated by dots, then optionally `aN`, `bN` or `rcN`, then optionally `.postN`. Trailing zeros do not count (`1.0` equals `1.0.0`; of equal ones the first in the list counts). Pre-releases are considered only with `pre=True` or if there is nothing else.", `def newest(versions, pre=False):
    return max(versions, default=None)`, `assert newest(["1.9", "1.10", "1.2"]) == "1.10"
assert newest(["1.0", "2.0rc1"]) == "1.0"
assert newest(["1.0", "2.0rc1"], pre=True) == "2.0rc1"
assert newest(["2.0a2", "2.0b1", "2.0rc1", "2.0a10"]) == "2.0rc1"
assert newest(["2.0rc1", "2.0", "2.0.post1"], pre=True) == "2.0.post1"
assert newest(["1.0", "1.0.0"]) == "1.0"
assert newest(["1.0.1", "1.0.0.post3"]) == "1.0.1"
assert newest([]) is None`, `import re
def key(v):
    release, phase, n, post = re.fullmatch(r"(\\d+(?:\\.\\d+)*)(?:(a|b|rc)(\\d+))?(?:\\.post(\\d+))?", v).groups()
    numbers = [int(x) for x in release.split(".")]
    while numbers and numbers[-1] == 0:
        numbers.pop()
    rank = ("a", "b", "rc").index(phase) if phase else 3
    return numbers, rank, int(n or 0), int(post) if post else -1

def newest(versions, pre=False):
    final = [v for v in versions if key(v)[1] == 3]
    return max(versions if pre or not final else final, key=key, default=None)`],
  ["c", "Check the environment", "Write your own `pip check`: `check(installed)` receives a dict name → `(version, wishes)`; versions are tuples such as `(2, 1)`, wishes a list of `(name, low, below)`, where `low` and `below` may be None. Return a sorted list of texts: `\"mailer: render missing\"` or `\"mailer: render 1.9 does not fit\"`.", `def check(installed):
    out = []
    for name, (version, wishes) in installed.items():
        for dep, low, below in wishes:
            if installed[dep][0] < low:
                out.append(f"{name}: {dep} does not fit")
    return out`, `env = {"reports": ((1, 4), [("render", None, (2,)), ("fonts", None, None)]),
       "mailer": ((3, 0), [("render", (2,), None)]),
       "render": ((1, 9), []), "ok": ((1,), [("render", (1, 9), (1, 10))])}
assert check(env) == ["mailer: render 1.9 does not fit", "reports: fonts missing"], check(env)
env["render"] = ((2, 0), [])
assert check(env) == ["ok: render 2.0 does not fit", "reports: fonts missing", "reports: render 2.0 does not fit"]
assert check({}) == []`, `def check(installed):
    out = []
    for name, (_, wishes) in installed.items():
        for dep, low, below in wishes:
            if dep not in installed:
                out.append(f"{name}: {dep} missing")
                continue
            have = installed[dep][0]
            if (low is not None and have < low) or (below is not None and have >= below):
                out.append(f"{name}: {dep} {'.'.join(map(str, have))} does not fit")
    return sorted(out)`],
  ["c", "A resolver", "Write `resolve(index, wishes)`. `index`: name → {version (int): list of wishes}; a wish is `(name, low, below)` with `low <= version < below`. Return a dict name → version, newest first as in depth-first search over the wishes in order (new wishes are added at the end), or None if there is no solution. Circles between packages are allowed.", `def resolve(index, wishes):
    chosen, todo = {}, list(wishes)
    while todo:
        name, low, below = todo.pop(0)
        chosen[name] = max(v for v in index[name] if low <= v < below)
        todo += index[name][chosen[name]]
    return chosen`, `index = {"mailer": {30: [("render", 20, 99)], 29: [("render", 15, 99)]},
         "reports": {14: [("render", 0, 20)], 10: []},
         "render": {15: [], 19: [], 26: []},
         "x": {1: [("y", 0, 99)]}, "y": {1: [("x", 0, 99)], 2: [("x", 5, 99)]}}
assert resolve(index, [("mailer", 0, 99)]) == {"mailer": 30, "render": 26}
assert resolve(index, [("mailer", 0, 99), ("reports", 14, 99)]) == {"mailer": 29, "reports": 14, "render": 19}
assert resolve(index, [("mailer", 0, 99), ("reports", 0, 99)]) == {"mailer": 30, "reports": 10, "render": 26}
assert resolve(index, [("mailer", 30, 99), ("reports", 14, 99)]) is None
assert resolve(index, [("x", 0, 99)]) == {"x": 1, "y": 1}
assert resolve(index, [("render", 0, 99), ("render", 0, 20)]) == {"render": 19}
assert resolve(index, [("nope", 0, 99)]) is None and resolve(index, []) == {}`, `def resolve(index, wishes):
    def solve(todo, chosen):
        if not todo:
            return chosen
        (name, low, below), rest = todo[0], todo[1:]
        if name in chosen:
            return solve(rest, chosen) if low <= chosen[name] < below else None
        for version in sorted(index.get(name, ()), reverse=True):
            if low <= version < below:
                found = solve(rest + list(index[name][version]), {**chosen, name: version})
                if found is not None:
                    return found
        return None
    return solve(list(wishes), {})`],
],
/* == end dependency-resolution == */
/* == wheels-build-backends == */
'wheels-build-backends': [
  ["m", "What is a wheel technically?", ["A ZIP file with the packages and a `dist-info` folder","A compressed folder with source code and `setup.py`","An executable program","A container image"], 0, "The content is arranged as it will stand in `site-packages`."],
  ["m", "What is the difference between a wheel and an sdist?", ["The wheel is larger","A wheel is only unpacked, an sdist has to be built first","An sdist is only for Linux","A wheel contains no metadata"], 1, "Building happens on the user’s computer if no wheel fits."],
  ["m", "Which code of the package runs when a wheel is installed?", ["`setup.py`","`__init__.py`","All entry points","None"], 3, "The installer copies files and creates the commands. With an sdist, build code does run."],
  ["m", "What does the tag `cp314-cp314-win_amd64` say?", ["CPython 3.14 on 64-bit Windows","Every Python from 3.14 on","PyPy 3.14 on Windows","Python 3.14 on any system"], 0, "Python tag, ABI tag, platform tag."],
  ["m", "Which wheel fits every Python 3 on every platform?", ["`cp3-abi3-any`","`any-any-any`","`py3-none-any`","`py3-cp3-none`"], 2, "Pure Python code without compiled parts."],
  ["m", "What does `manylinux_2_28` promise?", ["It runs on 28 distributions","It runs on Linux with glibc 2.28 or newer","It needs exactly glibc 2.28","It runs on Alpine"], 1, "Alpine uses musl and needs `musllinux` wheels."],
  ["m", "Why is `cp312-abi3` attractive?", ["It is faster","It works without the GIL","It needs no compiler to build","One wheel serves CPython 3.12 and all later versions"], 3, "The price: only the stable selection of C functions."],
  ["m", "A package compiles on free-threaded Python 3.14, although there are wheels for 3.14. Why?", ["Free-threaded Python cannot use wheels","The hash is wrong","pip is too old","The free-threaded build needs its own tag, `cp314t`"], 3, "Its ABI is different. From 3.15 on `abi3t` can serve both builds."],
  ["m", "What does the build backend do?", ["It installs the dependencies of the project","It uploads the package","It turns the source into an sdist or a wheel","It chooses the best wheel"], 2, "The front end, pip or uv, only calls it."],
  ["m", "What does PEP 517 define?", ["The format of the lock","The functions through which a front end calls a build backend","The names of the platforms","The order of versions"], 1, "`build_wheel`, `build_sdist` and a few more."],
  ["m", "Which backend fits a module written in Rust?", ["uv_build","maturin","Hatchling","meson-python"], 1, "For CMake take scikit-build-core."],
  ["m", "Why does `uv build` build the wheel out of the sdist?", ["So that a file missing in the sdist is noticed at once","Because it is faster","Because the folder is write-protected","Because PyPI demands it"], 0, "What is not in the sdist would also be missing for everyone who builds from it."],
  ["m", "A template file is missing at the user’s. Which check finds this before the release?", ["More unit tests in the source folder","A higher coverage","Installing the wheel in an empty environment and testing there","`uv lock --check`"], 2, "Listing the content of the wheel helps as well."],
  ["m", "How do you read a data file that belongs to your package?", ["`importlib.resources.files(\"postcard\") / \"templates/hello.html\"`","`open(\"postcard/templates/hello.html\")`","`open(\"../templates/hello.html\")`","Only with an absolute path"], 0, "Relative paths start from the current folder, wherever the user happens to be."],
  ["m", "Why should you compile for Linux in a manylinux container?", ["It is faster","Other systems have no compiler","Because of the licence","Code compiled against a new glibc does not run on older systems"], 3, "`GLIBC_2.38 not found` is the typical message."],
  ["m", "What does cibuildwheel do?", ["It uploads wheels to PyPI","It turns wheels into containers","It builds, repairs and tests wheels for many Python versions and platforms","It checks the licences"], 2, "It runs in CI, on Linux in the manylinux container."],
  ["m", "What does `RECORD` contain?", ["The changelog","The downloads","Each file with its hash and size","The names of the authors"], 2, "The installer checks it, and uninstalling uses it as well."],
  ["m", "How do you prevent pip from building foreign packages?", ["`--no-deps`","`--only-binary :all:`","`--upgrade`","`--dry-run`"], 1, "In uv `--no-build`. Then only wheels are accepted."],
  ["m", "What is a disadvantage of libraries that are packed into a wheel, such as OpenSSL?", ["The wheel gets no tag","They are slower","They work only on Windows","An update of the system does not repair them, the package needs a new release"], 3, "The copy lies inside the wheel."],
  ["m", "Why does Alpine often compile packages?", ["It uses musl, and many projects have no `musllinux` wheels","It has no pip","Its Python is older","It does not accept ZIP files"], 0, "With a slim Debian image the manylinux wheels fit."],
  ["o", `name = "fastrender-1.2-cp314-cp314t-manylinux_2_28_x86_64.whl"
print(name.removesuffix(".whl").split("-")[-3:])`, ["['cp314', 'cp314t', 'manylinux_2_28_x86_64']","['1.2', 'cp314', 'cp314t']","['cp314t', 'manylinux_2_28_x86', '64']","['cp314', 'cp314t', 'manylinux_2_28_x86_64.whl']"], 0, "From behind: platform, ABI, Python. A build number may stand in front."],
  ["o", `import io, zipfile
b = io.BytesIO()
with zipfile.ZipFile(b, "w") as z:
    z.writestr("a/__init__.py", "x = 1")
print(b.getvalue()[:2], zipfile.is_zipfile(b))`, ["b'WH' False","b'PK' True","b'PK' False","b'\\x1f\\x8b' True"], 1, "A wheel begins like each ZIP file."],
  ["o", `from itertools import product
tag = "py2.py3-none-any"
print(len(set(product(*(p.split(".") for p in tag.split("-"))))))`, ["1","3","2","6"], 2, "Compressed tags: py2-none-any and py3-none-any."],
  ["o", `import base64, hashlib
d = hashlib.sha256(b"").digest()
print(len(d), len(base64.urlsafe_b64encode(d).rstrip(b"=")))`, ["64 86","32 44","64 43","32 43"], 3, "In RECORD the hash stands as Base64 without the filling sign."],
  ["o", `mine = ["cp314-cp314", "cp314-abi3", "cp312-abi3", "py3-none"]
offers = ["py3-none", "cp312-abi3"]
print(next(t for t in mine if t in offers))`, ["cp312-abi3","py3-none","cp314-cp314","StopIteration"], 0, "The order of my tags decides, not the order of the offers."],
  ["o", `import io, zipfile
b = io.BytesIO()
with zipfile.ZipFile(b, "w") as z:
    z.writestr("pkg/data.txt", "hi")
with zipfile.ZipFile(b) as z:
    print(z.namelist(), z.read("pkg/data.txt"))`, ["['pkg/', 'pkg/data.txt'] b'hi'","['pkg/data.txt'] b'hi'","['data.txt'] b'hi'","['pkg/data.txt'] hi"], 1, "ZIP files need no entries for folders, and `read` returns bytes."],
  ["o", `def fits(wheel, system):
    return tuple(map(int, wheel.split("_")[1:3])) <= system
print(fits("manylinux_2_28_x86_64", (2, 39)), fits("manylinux_2_28_x86_64", (2, 17)))`, ["False True","True True","True False","False False"], 2, "The wheel names the oldest glibc that is enough."],
  ["o", `line = "a,b.py,sha256=xyz,12"
print(line.rsplit(",", 2))`, ["['a', 'b.py', 'sha256=xyz', '12']","['a', 'b.py', 'sha256=xyz,12']","['a,b.py,sha256=xyz', '12']","['a,b.py', 'sha256=xyz', '12']"], 3, "Split from the right, since a name may contain a comma. (Really RECORD is CSV with quotes.)"],
  ["o", `pythons, platforms = 5, 6
print(pythons * platforms, 1 * platforms, 1)`, ["30 6 1","11 7 1","30 5 1","30 6 0"], 0, "Compiled for each version, with abi3, and pure Python."],
  ["o", `import sys, sysconfig
name = f"cp{sys.version_info.major}{sys.version_info.minor}"
print(name.startswith("cp3"), "-" in name)`, ["True True","True False","False False","cp314 False"], 1, "The tag is written without a dot and without a hyphen, since hyphens separate the parts."],
  ["o", `import hashlib, io, zipfile
def make(year):
    b = io.BytesIO()
    with zipfile.ZipFile(b, "w") as z:
        z.writestr(zipfile.ZipInfo("a.py", (year, 1, 1, 0, 0, 0)), "x")
    return hashlib.sha256(b.getvalue()).hexdigest()
print(make(2026) == make(2026), make(2026) == make(2025))`, ["True True","False False","True False","False True"], 2, "The time stamp is part of the file. For the same bytes it must be fixed."],
  ["o", `files = ["a-1.0.tar.gz", "a-1.0-cp314-cp314-win_amd64.whl"]
def choose(tag):
    w = [f for f in files if f.endswith(tag + ".whl")]
    return w[0] if w else "build " + files[0]
print(choose("cp315-cp315-win_amd64"))`, ["a-1.0-cp314-cp314-win_amd64.whl","StopIteration","IndexError","build a-1.0.tar.gz"], 3, "For the new Python there is no wheel yet, so the source is built."],
  ["t", "What happens during `pip install fastrender`?", "pip asks the index for the files of the project, leaves out versions that do not fit my wish or whose `requires-python` excludes my Python, and chooses the newest. Among its wheels it takes the one with the best tag for my interpreter and system. It checks the hash, unpacks the file into `site-packages` and creates the commands; no code of the package runs. If no wheel fits, it loads the sdist, creates an isolated environment with the build requirements, calls the backend’s `build_wheel`, and installs the wheel that results."],
  ["t", "Explain the file name `cryptography-46.0-cp311-abi3-manylinux_2_28_x86_64.whl`.", "Project and version first. `cp311` with `abi3` means: compiled with the stable ABI of CPython 3.11, so it also runs on 3.12, 3.13 and later, but not on the free-threaded build. `manylinux_2_28` promises that glibc 2.28 or newer is enough, which most current distributions have, but not Alpine, which uses musl. `x86_64` is the processor, so an ARM server needs another file. An installer compares these tags with the list of those that it supports and takes the best one."],
  ["t", "Why should you publish both a wheel and an sdist?", "The wheel is for nearly all users: finished, quick, without running code during installation. The sdist is the source of this release. Linux distributions and conda-forge build from it, users of platforms without a wheel can at least try to build, and it is traceable what the release was made of. For compiled packages without a fitting wheel, however, the sdist leads to surprising compiler errors at the user’s, so one should offer wheels for all common platforms and describe what is needed to build."],
  ["t", "What is the difference between a build front end and a build backend?", "The front end is what I call: pip, uv or `build`. It reads `[build-system]`, creates an isolated environment, installs the requirements and calls the backend. The backend, such as Hatchling, setuptools, uv_build or maturin, knows how a folder becomes an sdist or a wheel. Between them lies a small interface, PEP 517, with `build_wheel` and `build_sdist`, and PEP 660 for editable installs. So they can be combined freely, and I can change the backend by changing a few lines."],
  ["t", "Which build backend would you choose?", "For pure Python code I take what my tool suggests, with uv that is uv_build, or Hatchling if I want the version from Git or additional build steps. An existing project with setuptools may stay as it is. With compiled code the language decides: maturin for Rust, scikit-build-core for CMake, meson-python for Meson, setuptools for Cython or simple C modules. When changing I compare the content of the old and the new wheel, since the rules for which files go along differ between the backends."],
  ["t", "Why does compiled code need so many wheels, and how do you reduce the number?", "Machine code fits one processor, one operating system and normally one minor version of CPython, because it depends on internal structures. Five versions on six platforms are thirty files. With the stable ABI, tag `abi3`, one wheel serves all later versions, so six remain; from 3.15 on `abi3t` also covers the free-threaded build. The best reduction is to have no compiled code at all, or to keep it optional. The rest is done by cibuildwheel, which builds and tests all combinations in CI."],
  ["t", "What is manylinux?", "A series of platform tags that promise on which Linux systems a compiled wheel runs. `manylinux_2_28_x86_64` means glibc 2.28 or newer. A program compiled against a newer glibc does not run on an older one, so one builds in a container with an old system, and `auditwheel` checks the result and copies further libraries into the wheel. Distributions with musl, such as Alpine, need `musllinux` wheels instead. If these are missing, the package is compiled there, which is slow and often fails."],
  ["t", "A file is missing in the released package. How do you find and prevent this?", "I list the content of the wheel, `python -m zipfile -l`, and compare it with the source. Then I look at how the backend chooses files: setuptools needs package data to be declared, Hatchling follows `.gitignore`. In the code I use `importlib.resources` instead of paths relative to the current folder. To prevent it, CI builds the wheel, installs it into an empty environment and runs the tests from another folder, so that nobody imports the source by accident. With a src layout this is hard to get wrong."],
  ["t", "Is it dangerous to install an sdist?", "It executes foreign code on my computer already during the installation: the build backend, build plug-ins, and with setuptools the `setup.py` of the package. A malicious package can read secrets at that moment, even if I never import it. A wheel only gets copied, its code runs on the first import. That is a difference in time, not in trust, but it matters for build servers, which often hold credentials. So in CI I allow only wheels, `--only-binary :all:` or `--no-build`, together with hashes from the lock."],
  ["t", "Why does the installation in an Alpine container take minutes?", "Alpine uses the C library musl instead of glibc. Wheels with a manylinux tag do not fit there. If a project offers no `musllinux` wheel, pip takes the sdist and compiles, for which it needs a compiler and header files, and the image that was supposed to be small becomes large. More and more projects do offer musllinux wheels, so I check that first. Otherwise I use `python:3.14-slim`, based on Debian, for which nearly every project has finished wheels."],
  ["c", "Choose the wheel", "Write `choose(files, supported)`: `supported` is a list of tags such as `\"cp314-cp314-win_amd64\"`, the best one first. A wheel may contain compressed tags (`py2.py3-none-any`) and a build number (`a-1.0-1-py3-none-any.whl`). Return the wheel with the best tag; with the same tag the one with the higher build number (none counts as 0). Without a fitting wheel return the `.tar.gz`, otherwise None.", `def choose(files, supported):
    for tag in supported:
        for f in files:
            if f.endswith(tag + ".whl"):
                return f`, `S = ["cp314-cp314-win_amd64", "cp314-abi3-win_amd64", "cp312-abi3-win_amd64", "py3-none-win_amd64", "py3-none-any"]
assert choose(["a-1.0-py2.py3-none-any.whl", "a-1.0.tar.gz"], S) == "a-1.0-py2.py3-none-any.whl"
assert choose(["a-1.0-py3-none-any.whl", "a-1.0-cp312-abi3-win_amd64.whl"], S) == "a-1.0-cp312-abi3-win_amd64.whl"
assert choose(["a-1.0-cp314-cp314-win32.win_amd64.whl"], S) == "a-1.0-cp314-cp314-win32.win_amd64.whl"
assert choose(["a-1.0-py3-none-any.whl", "a-1.0-10-py3-none-any.whl", "a-1.0-9-py3-none-any.whl"], S) == "a-1.0-10-py3-none-any.whl"
assert choose(["a-1.0-cp315-cp315-win_amd64.whl", "a-1.0.tar.gz"], S) == "a-1.0.tar.gz"
assert choose(["a-1.0-cp315-cp315-win_amd64.whl"], S) is None`, `from itertools import product
def choose(files, supported):
    rank = {tag: i for i, tag in enumerate(supported)}
    best = None
    for f in files:
        if not f.endswith(".whl"):
            continue
        parts = f.removesuffix(".whl").split("-")
        build = int(parts[2]) if len(parts) == 6 else 0
        tags = ("-".join(t) for t in product(*(p.split(".") for p in parts[-3:])))
        ranks = [rank[t] for t in tags if t in rank]
        if ranks and (best is None or (min(ranks), -build) < best[0]):
            best = (min(ranks), -build), f
    if best:
        return best[1]
    return next((f for f in files if f.endswith(".tar.gz")), None)`],
  ["c", "Check RECORD", "Write `check(wheel)`: `wheel` is the content of a wheel as bytes. Return a sorted list of problems: `\"changed: PATH\"` if hash or size differ from RECORD, `\"missing: PATH\"` if a listed file is not there, and `\"extra: PATH\"` if a file is not listed. The line of RECORD itself has no hash. RECORD is a CSV file (names with commas stand in quotes); the hash is SHA-256, URL-safe Base64 without `=`.", `import io, zipfile
def check(wheel):
    z = zipfile.ZipFile(io.BytesIO(wheel))
    record = next(n for n in z.namelist() if n.endswith("RECORD"))
    listed = [l.split(",")[0] for l in z.read(record).decode().splitlines()]
    return sorted("missing: " + p for p in listed if p not in z.namelist())`, `import base64, hashlib, io, zipfile
def wheel(files, record):
    b = io.BytesIO()
    with zipfile.ZipFile(b, "w") as z:
        for n, d in files.items():
            z.writestr(n, d)
        z.writestr("a-1.dist-info/RECORD", record + "a-1.dist-info/RECORD,,\\n")
    return b.getvalue()
h = lambda d: "sha256=" + base64.urlsafe_b64encode(hashlib.sha256(d).digest()).rstrip(b"=").decode()
good = f"a/x.py,{h(b'1')},1\\n\\"a/b,c.txt\\",{h(b'22')},2\\n"
assert check(wheel({"a/x.py": b"1", "a/b,c.txt": b"22"}, good)) == []
assert check(wheel({"a/x.py": b"2", "a/b,c.txt": b"22"}, good)) == ["changed: a/x.py"]
assert check(wheel({"a/x.py": b"1", "evil.pth": b"import os"}, good)) == ["extra: evil.pth", "missing: a/b,c.txt"]
assert check(wheel({"a/x.py": b"1"}, f"a/x.py,{h(b'1')},7\\n")) == ["changed: a/x.py"]`, `import base64, csv, hashlib, io, zipfile
def check(wheel):
    problems = []
    with zipfile.ZipFile(io.BytesIO(wheel)) as z:
        names = {n for n in z.namelist() if not n.endswith("/")}
        record = next(n for n in names if n.endswith(".dist-info/RECORD"))
        rows = {path: (digest, size) for path, digest, size in csv.reader(io.StringIO(z.read(record).decode()))}
        for path, (digest, size) in rows.items():
            if path not in names:
                problems.append("missing: " + path)
            elif digest:
                data = z.read(path)
                real = base64.urlsafe_b64encode(hashlib.sha256(data).digest()).rstrip(b"=").decode()
                if digest != "sha256=" + real or int(size) != len(data):
                    problems.append("changed: " + path)
    return sorted(problems + ["extra: " + n for n in names - rows.keys()])`],
  ["c", "What is missing in the wheel?", "Write `lost(source, wheel_names, ignore=())`: `source` is a list of paths in the project such as `\"src/postcard/cli.py\"`, `wheel_names` the names in the wheel. Return the sorted package files (without `src/`) that are not in the wheel. Only files under `src/` count. Left out are files in `__pycache__`, files ending in `.pyc`, and paths that match a pattern in `ignore` (`fnmatch`, applied to the path without `src/`).", `def lost(source, wheel_names, ignore=()):
    return sorted(set(source) - set(wheel_names))`, `src = ["src/postcard/__init__.py", "src/postcard/cli.py", "src/postcard/templates/hello.html", "src/postcard/__pycache__/cli.cpython-314.pyc",
       "tests/test_cli.py", "README.md", "src/postcard/notes.psd", "src/postcard/old.pyc"]
have = ["postcard/__init__.py", "postcard/cli.py", "postcard-1.4.0.dist-info/RECORD"]
assert lost(src, have) == ["postcard/notes.psd", "postcard/templates/hello.html"], lost(src, have)
assert lost(src, have, ["*.psd"]) == ["postcard/templates/hello.html"]
assert lost(src, have + ["postcard/templates/hello.html"], ("*.psd",)) == []
assert lost([], []) == []`, `from fnmatch import fnmatch
def lost(source, wheel_names, ignore=()):
    wanted = {p.removeprefix("src/") for p in source if p.startswith("src/")}
    wanted = {p for p in wanted if "__pycache__" not in p.split("/") and not p.endswith(".pyc")
              and not any(fnmatch(p, pattern) for pattern in ignore)}
    return sorted(wanted - set(wheel_names))`],
],
/* == end wheels-build-backends == */
/* == publishing-versioning == */
'publishing-versioning': [
  ["m", "You add an optional parameter with a default value. Which number goes up according to SemVer?", ["MINOR","PATCH","MAJOR","None"], 0, "Something new, and everything old still works."],
  ["m", "What does going from 1.9.3 to 2.0.0 say?", ["Many new functions have been added","Something public has changed so that existing code may break","Two years have passed","A security hole was closed"], 1, "MAJOR stands for a break, however small the change in the code may be."],
  ["m", "What does SemVer promise for versions below 1.0?", ["The same as above","That nothing works yet","That only MAJOR breaks","Nothing yet; a new MINOR version may break things too"], 3, "Whoever has users should therefore go to 1.0."],
  ["m", "Which change breaks users although positional calls still work?", ["A parameter gets a new name","A comment is improved","A private function `_x` is removed","A new function is added"], 0, "Whoever calls `send(to=…)` gets a TypeError."],
  ["m", "A function returned a list, now it returns a generator. Is this a break?", ["No, both can be iterated","Only in Python 2","Yes: `len`, indexing and a second loop fail","Only if it is documented"], 2, "Result types belong to the public interface."],
  ["m", "What is gained with `def send(to, text, /)`?", ["It is much faster","The names of the parameters are not public and may be changed","Both must be given by name","The parameters are optional"], 1, "Everything before the slash can only be passed by position."],
  ["m", "What belongs into a deprecation message?", ["Only the word “deprecated”","The name of the author","An apology","The replacement, and the version in which the old one disappears"], 3, "Otherwise users know that something is wrong, but not what to do."],
  ["m", "Why `stacklevel=2` in `warnings.warn`?", ["So that it appears twice","So that it becomes an error","So that it is more important","So that the warning points to the line of the caller"], 3, "With 1 it would point into your library, where the user can change nothing."],
  ["m", "When does CalVer fit better than SemVer?", ["For a library with many importing users","When nothing may ever break","For tools or data, where the age matters more than the question of breaks","For packages with C code"], 2, "For example certifi or pip."],
  ["m", "What does a good line in the changelog say?", ["“Refactored module x”","What changes for the user, and what they have to do","The hash of the commit","How long it took"], 1, "It is written for the person who decides whether to renew."],
  ["m", "What is trusted publishing?", ["PyPI checks the code by hand","The CI proves its identity by OIDC and gets a token valid for minutes","Only well-known people may publish","A particularly long API token"], 1, "No long-lived secret has to be stored."],
  ["m", "Which permission does the publishing job in GitHub Actions need?", ["`id-token: write`","`contents: write`","`packages: write`","All of them"], 0, "Without it GitHub hands out no identity token."],
  ["m", "Why are building and publishing separate jobs?", ["It is faster","GitHub demands it","Foreign code from tests and build must not run where publishing is allowed","So that the wheel is built twice"], 2, "The second job only loads the finished files."],
  ["m", "What happens to a yanked release?", ["Installers skip it, except when exactly this version is asked for","It is deleted","It is hidden from its owner","It is installed with a warning everywhere"], 0, "So existing locks keep working."],
  ["m", "Can you replace a file on PyPI by a corrected one with the same name?", ["Yes, within an hour","Yes, with the owner’s password","Only if you delete it first","No, a file name can never be used again"], 3, "Otherwise the content could change under a fixed number. Release a new version."],
  ["m", "A password was in a published package. What comes first?", ["Delete the release, then nothing more is necessary","Yank the release","Make the password worthless, then delete the release","Publish a new version without it"], 2, "Mirrors and scanners have copied it within minutes."],
  ["m", "What is dependency confusion?", ["Two versions in one environment","A circle between packages","A public package with the name of an internal one is installed instead","A missing lower bound"], 2, "With `--extra-index-url` pip takes the higher version, wherever it comes from."],
  ["m", "How do you bind an internal package to your own index in uv?", ["With `--upgrade`","With an index `explicit = true` and an entry in `[tool.uv.sources]`","With a higher version number","Not possible"], 1, "In addition uv by default stops at the first index that knows a name."],
  ["m", "Is dropping Python 3.11 a break for users of 3.11?", ["Yes, their program stops at once","Yes, pip deletes the package","Only with SemVer","Mostly not: `requires-python` leaves them on the last fitting release"], 3, "Many projects therefore do it in a MINOR release."],
  ["m", "What is test.pypi.org for?", ["To try out publishing without touching the real index","To run tests of other projects","To store private packages","To compare versions"], 0, "The same process, but a separate database."],
  ["o", `def bump(v, part):
    n = [int(x) for x in v.split(".")]
    n[part] += 1
    n[part + 1:] = [0] * (2 - part)
    return ".".join(map(str, n))
print(bump("1.4.2", 0), bump("1.4.2", 1), bump("1.4.9", 2))`, ["2.0.0 1.5.0 1.4.10","2.4.2 1.5.2 1.4.10","2.0.0 1.5.0 1.5.0","2.0.0 1.5.0 1.4.1"], 0, "The numbers behind go back to zero, and after 9 comes 10."],
  ["o", `def send(recipient, text): return recipient
try:
    print(send("ann", text="Hi"), end=" ")
    print(send(to="ann", text="Hi"))
except TypeError:
    print("TypeError")`, ["TypeError","ann TypeError","ann ann","ann None"], 1, "The positional call survives the renaming, the call by name does not."],
  ["o", `def f(a, b, /, *, c=1): return a + b + c
try:
    print(f(1, 2, c=3), end=" ")
    print(f(1, b=2))
except TypeError:
    print("no")`, ["no","6 4","4 no","6 no"], 3, "Before the slash names are not allowed, behind the star they are compulsory."],
  ["o", `import warnings
def old():
    warnings.warn("use new()", DeprecationWarning, stacklevel=2)
    return 1
with warnings.catch_warnings(record=True) as w:
    warnings.simplefilter("always")
    old(); old()
print(len(w), w[0].category.__name__)`, ["1 DeprecationWarning","2 UserWarning","2 DeprecationWarning","0 DeprecationWarning"], 2, "With “always” every call counts. The default would show each place only once."],
  ["o", `import inspect
old = inspect.signature(lambda a, b=1: 0)
new = inspect.signature(lambda a, b=1, *, c: 0)
P = inspect.Parameter
print([n for n, p in new.parameters.items() if n not in old.parameters and p.default is P.empty])`, ["[]","['a', 'c']","['c']","['b', 'c']"], 2, "A new parameter without a default breaks all existing calls."],
  ["o", `releases = {"1.4.0": False, "1.4.1": True}   # True: yanked
def pick(exact=None):
    if exact:
        return exact if exact in releases else None
    return max(v for v, yanked in releases.items() if not yanked)
print(pick(), pick("1.4.1"))`, ["1.4.1 1.4.1","1.4.0 1.4.1","1.4.0 None","1.4.1 None"], 1, "Yanked releases are skipped, unless exactly this one is wished for."],
  ["o", `inside, outside = {"postcard-internal": 12}, {"postcard-internal": 990}
best = max((i.get("postcard-internal", 0), name) for name, i in (("inside", inside), ("outside", outside)))
first = next(name for name, i in (("inside", inside), ("outside", outside)) if "postcard-internal" in i)
print(best[1], first)`, ["inside inside","inside outside","outside outside","outside inside"], 3, "Highest version against first index: that is the difference between pip’s extra index and uv."],
  ["o", `tag, version = "v1.5.0", "1.5.0"
print(tag.removeprefix("v") == version, tag.lstrip("v1") == ".5.0")`, ["True True","True False","False True","False False"], 0, "`lstrip` removes all the signs given, not a prefix. So use `removeprefix`."],
  ["o", `log = ["feat: preview", "fix: typo", "feat!: rename to", "docs: x"]
kinds = [m.split(":")[0] for m in log]
print("major" if any(k.endswith("!") for k in kinds) else "minor" if "feat" in kinds else "patch")`, ["minor","patch","major","feat!"], 2, "In Conventional Commits the exclamation mark stands for a break."],
  ["o", `def rows(): return [1, 2]
def rows_new(): return iter([1, 2])
a, b = rows(), rows_new()
print(sum(a) + sum(a), sum(b) + sum(b))`, ["6 6","6 3","3 3","6 0"], 1, "The second pass over an iterator is empty: a quiet break."],
  ["o", `class NotFound(LookupError): pass
def get():
    raise NotFound("x")
try:
    get()
except KeyError:
    print("old code catches")
except LookupError:
    print("not a KeyError")`, ["old code catches","NotFound","KeyError","not a KeyError"], 3, "If KeyError was raised before, the new class should inherit from it as well."],
  ["o", `versions = ["2026.1", "3.0"]
print(max(versions, key=lambda v: [int(x) for x in v.split(".")]))`, ["2026.1","3.0","2026","TypeError"], 0, "From CalVer there is no way back to small numbers without an epoch."],
  ["t", "Explain Semantic Versioning and its limits.", "MAJOR.MINOR.PATCH: PATCH for repairs, MINOR for additions that leave the old untouched, MAJOR for changes that may break existing code. Below 1.0 nothing is promised. The number is a message to users who renew automatically. The limits: nobody checks it, and even a repair can break somebody who relied on the wrong behaviour. Therefore the public interface has to be defined, for example everything documented without an underscore, and the promise is backed with tests and a comparison of the signatures."],
  ["t", "How do you remove a public function without breaking users?", "In steps. In a MINOR release I introduce the replacement, and the old function calls it and issues a DeprecationWarning that names the replacement and the version of the removal, with `stacklevel=2`, so that it points to the caller’s line. Since 3.13 the decorator `warnings.deprecated` does this and type checkers show it. It stands in the changelog under Deprecated. Users get at least one, better several releases of time. Only the next MAJOR removes it, with a hint for the change in the changelog."],
  ["t", "Which changes are breaks although they look harmless?", "Renaming a parameter, since callers may use its name; a new parameter without a default; another order of the parameters; another result type, such as an iterator instead of a list; another exception class; missing keys in a returned dict; stricter checking of the input; additional output on stdout. Public is everything that users can see and rely on. I reduce the surface by making parameters positional-only or keyword-only, by underscores, and by returning stable types. In CI a tool compares the signatures with those of the last release."],
  ["t", "What is trusted publishing, and why is it better than an API token?", "On PyPI I enter which repository, workflow and environment may publish a project. When the workflow runs, the CI provider issues a signed OIDC token that states this identity. PyPI checks it and gives a token that is valid for only a few minutes and only for this project. An API token on the other hand is long-lived, has to be stored as a secret, works from anywhere and is rarely changed; if it is stolen, others can publish in my name. In addition, attestations can be created from the same identity."],
  ["t", "Describe a safe release workflow in CI.", "A version tag starts it. The first job checks out, checks that tag and version agree, runs the tests with the locked dependencies, builds sdist and wheel once, installs the wheel in an empty environment and tests it. The files are stored as an artefact. A second job, the only one with `id-token: write` and a protected environment, loads exactly these files and publishes them. It runs no foreign build code. Actions are pinned to commits. After publishing I install the package from the index once as a check."],
  ["t", "A release on PyPI is broken. What do you do, and what not?", "I do not delete it, because projects with this version in their lock could no longer install, and the file name could not be used again anyway. I yank it with a reason: installers then skip it unless somebody asks for exactly this version. Then I repair the mistake with a new PATCH release, write a line in the changelog, and add a test that would have found it. Only secrets or illegal content justify deleting, and then the secret must first be made worthless, since copies exist."],
  ["t", "What is dependency confusion, and how do you protect a company against it?", "Internal packages have names that are free on the public index. An attacker registers such a name on PyPI with a very high version. If the tool searches both indexes and takes the highest version, as pip does with `--extra-index-url`, the foreign package is installed and its code runs in CI. Protection: one index only, which passes on public packages under control, or in uv an explicit index and `[tool.uv.sources]`, a lock with hashes, a common prefix or reserved names, and `Private :: Do Not Upload` for internal packages."],
  ["t", "SemVer or CalVer: how do you decide?", "I ask what users want to know. Those who import a library want to know whether they can renew without looking, so SemVer. For tools, data sets such as certificates or time zones, and applications the age is more interesting, and nearly every release changes something for somebody; there CalVer is more honest. Internal services need neither, a commit hash or a counter identifies the build. The scheme stands in the README and should not be changed, since going back from years to small numbers needs an epoch."],
  ["t", "What makes a good changelog?", "It is written for users, not generated from the commits without editing. For each version with a date it lists what was added, changed, deprecated, removed, repaired, and security issues, each line from the user’s point of view, with a link to the issue. Breaks stand at the top with an example of how to change the code. The line is written in the same pull request as the change, since then the knowledge is fresh; tools such as towncrier collect these pieces and avoid conflicts in one common file."],
  ["t", "How do you share Python packages inside a company?", "For few users a Git address with a tag is enough, uv and pip can install from it, but every installation then builds the package. With several teams I use a private index, for example the package registry of GitLab or Artifactory, publish wheels there from CI, and give access by short-lived tokens. Internal names are bound to this index explicitly, so that nobody can slip in a public package of the same name. If the packages always change together, a workspace in one repository is often simpler than an index."],
  ["c", "Propose the number", "Write `next_version(current, changes)`: `changes` is a list of commit messages such as `\"feat: preview\"`, `\"fix(api): typo\"`, `\"feat(api)!: rename\"`; a line `BREAKING CHANGE:` at the beginning of any line of the message also counts as a break. Breaks raise MAJOR, but below 1.0 only MINOR. `feat` raises MINOR, `fix` and `perf` PATCH. If nothing of the kind is there, return None.", `def next_version(current, changes):
    a, b, c = map(int, current.split("."))
    if any("!" in m for m in changes):
        return f"{a + 1}.{b}.{c}"
    if any(m.startswith("feat") for m in changes):
        return f"{a}.{b + 1}.{c}"
    return f"{a}.{b}.{c + 1}"`, `assert next_version("1.4.2", ["fix: a", "feat(api): b", "docs: c"]) == "1.5.0"
assert next_version("1.4.2", ["fix(api): what a day!"]) == "1.4.3"
assert next_version("1.4.2", ["perf: quick"]) == "1.4.3"
assert next_version("1.4.2", ["feat(api)!: rename"]) == "2.0.0"
assert next_version("1.4.2", ["fix: x\\n\\ntext\\nBREAKING CHANGE: to is gone"]) == "2.0.0"
assert next_version("0.4.2", ["fix!: x"]) == "0.5.0"
assert next_version("1.4.2", ["docs: x", "feature: y", "wip"]) is None
assert next_version("1.4.2", []) is None`, `import re
def next_version(current, changes):
    major, minor, patch = map(int, current.split("."))
    level = 0
    for message in changes:
        head = re.match(r"(\\w+)(\\([^)]*\\))?(!)?:", message)
        if (head and head[3]) or re.search(r"^BREAKING CHANGE:", message, re.M):
            level = 3
        elif head:
            level = max(level, {"feat": 2, "fix": 1, "perf": 1}.get(head[1], 0))
    if level == 3 and major:
        return f"{major + 1}.0.0"
    if level >= 2:
        return f"{major}.{minor + 1}.0"
    return f"{major}.{minor}.{patch + 1}" if level else None`],
  ["c", "Accept the old name", "Write the decorator `renamed(**names)`: `@renamed(to=\"recipient\")` lets the function accept `to=` as well and passes it on as `recipient`, with a DeprecationWarning that contains both names and points to the line of the caller. If both are given, a TypeError. Name and docstring of the function stay.", `import warnings
def renamed(**names):
    def decorate(f):
        def wrapper(*args, **kw):
            for old, new in names.items():
                kw[new] = kw.pop(old)
            return f(*args, **kw)
        return wrapper
    return decorate`, `import warnings
@renamed(to="recipient", txt="text")
def send(recipient, text="-"):
    "Send it."
    return recipient, text
with warnings.catch_warnings(record=True) as w:
    warnings.simplefilter("always")
    assert send("a", text="b") == ("a", "b") and send(recipient="a") == ("a", "-") and not w
    assert send(to="a", txt="b") == ("a", "b")
    assert len(w) == 2 and all(x.category is DeprecationWarning for x in w)
    assert "to" in str(w[0].message) and "recipient" in str(w[0].message)
    import sys
    line = sys._getframe().f_lineno; send(to="a")
    assert w[-1].lineno == line, "stacklevel"
    try:
        send(to="a", recipient="b")
    except TypeError:
        pass
    else:
        raise AssertionError("both names")
assert send.__name__ == "send" and send.__doc__ == "Send it."`, `import functools
import warnings
def renamed(**names):
    def decorate(f):
        @functools.wraps(f)
        def wrapper(*args, **kwargs):
            for old, new in names.items():
                if old in kwargs:
                    if new in kwargs:
                        raise TypeError(f"{f.__name__}() got both {old!r} and {new!r}")
                    warnings.warn(f"{old!r} is deprecated, use {new!r}", DeprecationWarning, stacklevel=2)
                    kwargs[new] = kwargs.pop(old)
            return f(*args, **kwargs)
        return wrapper
    return decorate`],
  ["c", "Which index?", "Write `source(name, version_wish, indexes, bound)`. `indexes` is a list of `(index name, {package: [versions as tuples]})` in order, `bound` a dict package → index name. A bound package comes only from its index; all others from the first index that knows the name and is not an index to which something is bound. `version_wish` is the lowest allowed tuple. Return `(index name, highest fitting version)` or None. If the first index has no fitting version, do not look any further.", `def source(name, version_wish, indexes, bound):
    found = [(max(p[name]), i) for i, p in indexes if name in p]
    version, index = max(found)
    return index, version`, `I = [("company", {"pc-internal": [(1, 1), (1, 2)], "httpx": [(0, 1)]}), ("pypi", {"pc-internal": [(99, 0)], "httpx": [(0, 27), (0, 28)], "render": [(2, 0)]}), ("mirror", {"render": [(3, 0)], "old": [(1,)]})]
B = {"pc-internal": "company"}
assert source("pc-internal", (1,), I, B) == ("company", (1, 2))
assert source("httpx", (0, 20), I, B) == ("pypi", (0, 28)), "an index with bound packages serves only those"
assert source("render", (1,), I, B) == ("pypi", (2, 0)), "first index, not highest version"
assert source("render", (3,), I, B) is None, "do not look any further"
assert source("pc-internal", (2,), I, B) is None
assert source("old", (0,), I, B) == ("mirror", (1,)) and source("nope", (0,), I, B) is None
assert source("httpx", (0,), I, {}) == ("company", (0, 1))`, `def source(name, version_wish, indexes, bound):
    explicit = set(bound.values())
    for index, packages in indexes:
        if name in bound:
            if index != bound[name]:
                continue
        elif index in explicit:
            continue
        if name in packages:
            fitting = [v for v in packages[name] if v >= version_wish]
            return (index, max(fitting)) if fitting else None
    return None`],
],
/* == end publishing-versioning == */
/* == monorepo-workspaces == */
'monorepo-workspaces': [
  ["m", "When does it make sense to put several packages into one repository?", ["When they nearly always change together and belong to the same people","When they have different owners","When they need contradictory versions of libraries","Always, as soon as there are two"], 0, "Then a change across packages is one commit instead of several releases."],
  ["m", "How many `uv.lock` files are there in a workspace with five members?", ["Five","One","Six","None"], 1, "All are resolved together, so each library exists in one version."],
  ["m", "What does `render = { workspace = true }` under `[tool.uv.sources]` say?", ["render is published","render is optional","render is copied","render comes from the neighbour in the workspace and not from an index"], 3, "In `dependencies` it still stands like any other package."],
  ["m", "You change a line in `libs/render`. When does the api see it?", ["At its next start, since members are installed as editable","After a release of render","After `uv lock`","After building a wheel"], 0, "That is one of the main advantages while developing."],
  ["m", "Which `requires-python` applies to the workspace?", ["That of the root alone","The lowest of all members","The intersection of all members","It is ignored"], 2, "So the strictest member decides for everybody."],
  ["m", "`render` imports `redis`, but only `worker` declares it. Why are the tests green?", ["redis is part of Python","All members share one environment, in which redis is installed","uv installs what is missing","Tests ignore imports"], 1, "Delivered without worker, it fails."],
  ["m", "How do you find such undeclared imports?", ["With `uv lock --check`","With mypy","By reading the README","By testing each member in an environment of its own, or with a tool such as deptry"], 3, "deptry compares the imports with the declared dependencies."],
  ["m", "What does a layer contract in import-linter say?", ["Each layer has its own lock","Lower layers may import higher ones","All layers know each other","Higher layers may import lower ones, never the other way round"], 3, "Indirect imports are checked as well."],
  ["m", "What does `\"api | worker\"` mean in one layer?", ["One of the two is optional","api is above worker","Both are on the same level and must not import each other","They are the same package"], 2, "The vertical bar makes siblings independent."],
  ["m", "`models` changes. Which members does CI have to test?", ["Only models","models and all that depend on it directly or indirectly","Only the applications","None, it is a library"], 1, "Follow the arrows backwards."],
  ["m", "Which change concerns all members?", ["One in the README of `api`","One in `uv.lock`","One in `apps/worker`","One in the documentation"], 1, "Another version of a library may affect everybody."],
  ["m", "Why does everything still run once a night?", ["As a safety net, if the calculation of what is affected misses something","Because CI is cheaper at night","To renew the lock","To publish all packages"], 0, "For example effects through data or configuration that no import shows."],
  ["m", "Two applications need Django 4 and Django 6. What fits?", ["A workspace with two locks","An override for both","Separate projects with path dependencies on the common library","Install Django twice"], 2, "A workspace has one lock and therefore one version."],
  ["m", "How do you add `redis` only to the member `worker`?", ["`uv add --package worker redis`","`uv add redis` in the root","`uv pip install redis`","By editing `uv.lock`"], 0, "The wish goes into `apps/worker/pyproject.toml`, the choice into the common lock."],
  ["m", "Why does the image of the api use `--no-editable`?", ["To make it smaller","Because editable is slower","Because Docker forbids links","So that the members are really in the environment and not signposts to source folders"], 3, "The source folder is not taken over into the final image."],
  ["m", "What is the difference between a monorepo and a monolith?", ["None","A monorepo is always larger","The first says where the code lies, the second how it is delivered","A monolith has no tests"], 2, "Several services can live in one repository and be deployed separately."],
  ["m", "Two libraries need the same function. Where does it go?", ["Into both, copied","Into the application","Into a third, lower package with a clear purpose","Into `common`, together with everything else"], 2, "A collection for everything soon depends on everything."],
  ["m", "import-linter finds 40 offences in an old project. How do you begin?", ["Repair all before switching it on","List the known ones as exceptions, and let the list only become shorter","Delete the contract","Run it only on Fridays"], 1, "So the structure does not get worse from today on."],
  ["m", "One application with 5,000 lines is to be tidied. What is mostly enough?", ["Eight packages in a workspace","Four repositories","A build system such as Bazel","Modules with clear boundaries, checked by import-linter"], 3, "Packages pay off when something is really used twice."],
  ["m", "What should you take along when merging repositories?", ["The history, for example with `git subtree` or `git filter-repo`","Only the newest files","All old lock files","The virtual environments"], 0, "Then `git blame` still explains why a line is there."],
  ["o", `needs = {"api": {"render"}, "worker": {"render"}, "render": {"models"}, "models": set()}
print(sorted(n for n, d in needs.items() if "render" in d))`, ["['api', 'worker']","['models']","['api', 'render', 'worker']","['render']"], 0, "The arrows backwards: who needs render?"],
  ["o", `needs = {"api": {"render"}, "render": {"models"}, "models": set()}
def below(n):
    return needs[n].union(*(below(d) for d in needs[n]))
print(sorted(below("api")), sorted(below("models")))`, ["['render'] []","['models', 'render'] []","['api', 'models', 'render'] ['models']","['models', 'render'] ['models']"], 1, "All that api needs, also across corners."],
  ["o", `from graphlib import TopologicalSorter
needs = {"api": {"render"}, "render": {"models"}, "models": set()}
print(list(TopologicalSorter(needs).static_order()))`, ["['api', 'render', 'models']","['models', 'api', 'render']","['render', 'models', 'api']","['models', 'render', 'api']"], 3, "First what the others need: a sensible order for building."],
  ["o", `from graphlib import TopologicalSorter, CycleError
try:
    list(TopologicalSorter({"api": {"render"}, "render": {"api"}}).static_order())
except CycleError as e:
    print("circle", len(e.args[1]))`, ["circle 2","['api', 'render']","circle 3","circle 1"], 2, "The error names the way, with the first one again at the end."],
  ["o", `from fnmatch import fnmatch
folders = ["apps/api", "libs/render", "docs", "libs/old"]
members = [f for f in folders if any(fnmatch(f, p) for p in ("apps/*", "libs/*")) and f != "libs/old"]
print(members)`, ["['apps/api', 'libs/render', 'libs/old']","['apps/api']","['apps/api', 'libs/render']","['docs']"], 2, "members with patterns, minus what stands in exclude."],
  ["o", `file = "libs/render2/x.py"
print(file.startswith("libs/render"), file.startswith("libs/render/"))`, ["False False","True False","True True","False True"], 1, "Without the slash a neighbour with a similar name is hit as well."],
  ["o", `import ast
tree = ast.parse("import os.path, redis\\nfrom render import html as h")
out = []
for n in ast.walk(tree):
    if isinstance(n, ast.Import):
        out += [a.name for a in n.names]
    elif isinstance(n, ast.ImportFrom):
        out.append(n.module)
print(out)`, ["['os', 'redis', 'html']","['os.path', 'redis', 'h']","['os', 'redis', 'render']","['os.path', 'redis', 'render']"], 3, "The tree shows imports without executing the code."],
  ["o", `import sys
found = {"json", "redis", "render", "tomllib"}
print(sorted(found - sys.stdlib_module_names - {"render"}))`, ["['redis']","['json', 'redis', 'tomllib']","['redis', 'tomllib']","[]"], 0, "What remains must be declared."],
  ["o", `level = {"api": 0, "worker": 0, "render": 1, "models": 2}
ok = lambda a, b: level[a] < level[b]
print(ok("api", "models"), ok("render", "api"), ok("api", "worker"))`, ["True False True","False True False","True False False","True True False"], 2, "Downwards yes, upwards no, to the side no."],
  ["o", `low = {"api": (3, 12), "worker": (3, 14), "models": (3, 10)}
print(max(low.values()))`, ["(3, 10)","(3, 14)","(3, 12)","worker"], 1, "The intersection of lower bounds is the highest one."],
  ["o", `tests = {"models": 1, "render": 4, "api": 20, "worker": 15}
def run(names): return sum(tests[n] for n in names)
print(run(tests), run(["render", "api", "worker"]), run(["worker"]))`, ["40 40 15","40 35 15","39 39 15","40 39 15"], 3, "What is saved depends on where the change lies. At the bottom hardly anything."],
  ["o", `import tomllib
t = tomllib.loads('''
[tool.uv.workspace]
members = ["apps/*"]
[[tool.importlinter.contracts]]
type = "layers"
[[tool.importlinter.contracts]]
type = "forbidden"
''')["tool"]
print([c["type"] for c in t["importlinter"]["contracts"]], "uv" in t)`, ["['layers', 'forbidden'] True","['forbidden'] True","['layers'] False","TOMLDecodeError"], 0, "Double brackets append a table to a list."],
  ["t", "What is a uv workspace?", "Several packages in one repository that are managed together. The root names the members with patterns such as `apps/*` and `libs/*`; every member has its own `pyproject.toml` and could be built alone. There is one lock and one environment for all, so each library exists in one version. Members use each other through `[tool.uv.sources]` with `workspace = true` and are installed as editable, so a change is visible at once without a release. With `--package` a command concerns a single member."],
  ["t", "One repository or many: how do you decide?", "I ask whether the parts change together, whether the same people own them, and whether they can agree on common versions. If yes, one repository: changes across packages in one commit, tested as a whole, shared code without releases, the same rules for all. If the owners and rhythms differ or outsiders use a package, separate repositories with version numbers are better, since the release is then a real agreement. The price of the monorepo is that CI must know what is affected, and that boundaries have to be guarded."],
  ["t", "Why can code run in the workspace and fail in production?", "All members share one environment. If `render` imports redis without declaring it, the import still works, because `worker` brings redis along. In production only the api with render is installed, and redis is missing. The common environment hides the missing wish. I find it by testing each member in CI in an exact environment that contains only its own dependencies, and by comparing imports with declarations, for example with deptry. In the review I look at whether a new import comes with a new line in `pyproject.toml`."],
  ["t", "How do you keep the boundaries between packages?", "I define a direction: applications above, libraries below, basic types at the bottom; imports go only downwards and applications do not know each other. This is written down as a contract for import-linter, which builds a graph from the imports, checks indirect chains too, and runs in CI. Packages with their own dependencies help as well, since each new arrow is visible as a line in the review. If two need the same thing, it moves into a lower package with a clear purpose, not into a collection called common."],
  ["t", "How do you keep CI fast in a monorepo?", "I test what a change can affect. From `git diff` I take the changed files, find the members they belong to, and follow the dependencies backwards, so that all direct and indirect users are included. Changes of the lock or of the common configuration concern everybody. The jobs run in parallel per member with the cache of uv. Every night, and before a release, everything runs, as protection against mistakes in the calculation. Only with very large repositories do Pants or Bazel pay off, since they need care themselves."],
  ["t", "What are the limits of a workspace?", "There is one lock, therefore one version of each library and a common Python range, the intersection of all members. If one application needs Django 4 and another Django 6, a workspace is impossible. Then I use separate projects with path dependencies on the common libraries, each with its own lock and environment. In addition, uv cannot prevent a member from importing something that only another one declares. And everyone with access to the repository sees everything, so different rights are difficult."],
  ["t", "How do you build a container image for one application of a workspace?", "In stages. First I copy the lock and the project files and install only the foreign dependencies of this member: `uv sync --frozen --package api --no-install-workspace --no-dev`, a layer that remains in the cache until the lock changes. Then I copy the source and run `uv sync --locked --package api --no-editable --no-dev`, so that the internal libraries are really installed and not linked to the source. The final stage takes over only the environment and starts the program directly. The worker’s dependencies are not included."],
  ["t", "What does import-linter do, and which contracts are there?", "It reads the imports of the named packages without running them and builds a graph. Contracts in the configuration say what is allowed: `layers`, higher ones may import lower ones and not the reverse; `forbidden`, certain modules must not reach others; `independence`, modules do not know each other; `protected`, only named ones may import a module directly. The command `lint-imports` fails if one is broken and shows the chain of imports. Known offences can be listed as exceptions, so that it can be introduced into an old project."],
  ["t", "How would you merge several repositories?", "Step by step. I begin with two that change together most often, take their history along with `git subtree` or `git filter-repo`, set up the workspace, and make a common lock. This shows whether the versions can be reconciled, which is usually the main work. Then a common CI that tests what is affected, and contracts for the direction of imports from the first day. The old repositories are archived with a pointer. Before the next pair I check whether the time for a change across packages has really become shorter."],
  ["t", "Is a monorepo the same as a monolith?", "No. A monorepo is a decision about where the source code lies: several projects in one repository. A monolith is a decision about delivery: one program that is deployed as a whole. In a monorepo four services can live that are built into separate images and deployed at different times. Conversely, the code of a monolith can come from ten repositories as libraries. So the questions are independent: common changes speak for one repository, independent scaling and deployment for several services."],
  ["c", "Who has to be tested?", "Write `affected(members, files, everybody=(\"uv.lock\", \"pyproject.toml\"))`. `members`: dict folder → `(name, dependencies)`; dependencies may contain foreign packages. `files` are changed paths. Return the sorted names of all changed members and of all that depend on them directly or indirectly. A file in `everybody` (path exactly the same) concerns all. A file belongs to the deepest fitting folder. Circles must not lead to an endless loop.", `def affected(members, files, everybody=("uv.lock", "pyproject.toml")):
    hit = {name for folder, (name, _) in members.items() for f in files if f.startswith(folder)}
    return sorted(hit | {name for name, deps in members.values() if hit & set(deps)})`, `M = {"apps/api": ("api", ["render", "fastapi"]), "apps/worker": ("worker", ["render"]), "libs/render": ("render", ["models"]),
     "libs/models": ("models", []), "libs/render2": ("render2", []), "libs/render/plugins/pdf": ("pdf", ["x"]), "libs/x": ("x", ["y"]), "libs/y": ("y", ["x"])}
assert affected(M, ["libs/models/a.py"]) == ["api", "models", "render", "worker"]
assert affected(M, ["libs/render2/a.py"]) == ["render2"]
assert affected(M, ["libs/render/plugins/pdf/a.py"]) == ["pdf"]
assert affected(M, ["libs/y/a.py"]) == ["pdf", "x", "y"]
assert affected(M, ["docs/a.md", "apps/api/pyproject.toml"]) == ["api"]
assert affected(M, ["docs/a.md"]) == [] and len(affected(M, ["uv.lock"])) == 8`, `def affected(members, files, everybody=("uv.lock", "pyproject.toml")):
    needs = {name: set(deps) for name, deps in members.values()}
    if any(f in everybody for f in files):
        return sorted(needs)
    hit = set()
    for f in files:
        folders = [folder for folder in members if f.startswith(folder + "/")]
        if folders:
            hit.add(members[max(folders, key=len)][0])
    todo = list(hit)
    while todo:
        name = todo.pop()
        for user, deps in needs.items():
            if name in deps and user not in hit:
                hit.add(user)
                todo.append(user)
    return sorted(hit)`],
  ["c", "Declared and imported", "Write `compare(source, declared, own, names=None)`. `source` is Python code, `declared` a list of dependencies such as `\"redis>=5\"`, `own` the name of the own package, `names` a dict package → import name if they differ (`{\"pillow\": \"PIL\"}`). Return `(missing, unused)`: sorted import names that are neither declared, own nor in the standard library, and sorted packages that are declared but never imported. Relative imports are ignored. Package names count in lower case with `-` as `_`.", `import ast
def compare(source, declared, own, names=None):
    found = {a.name for n in ast.walk(ast.parse(source)) if isinstance(n, ast.Import) for a in n.names}
    return sorted(found - set(declared)), sorted(set(declared) - found)`, `src = '''import os.path, redis.asyncio
from render.html import page
from . import near
from .far import x
def f():
    import httpx
    from PIL import Image
import typing_extensions
'''
r = compare(src, ["redis>=5", "Pillow", "typing-extensions~=4.1", "rich[all]"], "render", {"pillow": "PIL"})
assert r == (["httpx"], ["rich"]), r
assert compare("import render.x", [], "render") == ([], [])
assert compare("from json import loads", ["json5"], "a") == ([], ["json5"])`, `import ast, re, sys
def compare(source, declared, own, names=None):
    names = names or {}
    found = set()
    for node in ast.walk(ast.parse(source)):
        if isinstance(node, ast.Import):
            found |= {a.name.split(".")[0] for a in node.names}
        elif isinstance(node, ast.ImportFrom) and node.level == 0:
            found.add(node.module.split(".")[0])
    provides = {}
    for d in declared:
        package = re.match(r"[\\w.-]+", d)[0].lower()
        provides[names.get(package, package.replace("-", "_"))] = package
    missing = found - set(provides) - {own} - sys.stdlib_module_names
    return sorted(missing), sorted(p for module, p in provides.items() if module not in found)`],
  ["c", "Check the layers", "Write `broken(layers, graph)`. `layers` from top to bottom, each a text such as `\"api | worker\"`. `graph`: module → list of imported modules; the package is the part before the first dot. A module may import its own package and lower layers. Return the sorted direct offences as `\"render.util -> api.settings\"`; siblings in one layer must not know each other. Packages that stand in no layer are ignored.", `def broken(layers, graph):
    level = {name: i for i, name in enumerate(layers)}
    return [f"{a} -> {b}" for a, targets in graph.items() for b in targets if level.get(b, 0) < level.get(a, 0)]`, `L = ["api | worker", "render", "models"]
G = {"api.main": ["api.settings", "render.html", "models.letter", "fastapi"], "worker.jobs": ["api.main"],
     "render.util": ["api.settings", "render.html", "jinja2"], "models.letter": ["render"], "tools.x": ["api.main"]}
assert broken(L, G) == ["models.letter -> render", "render.util -> api.settings", "worker.jobs -> api.main"], broken(L, G)
assert broken(L, {"api.main": ["render.html"]}) == []
assert broken(["a", "b"], {"b.x": ["a.y", "a.z"]}) == ["b.x -> a.y", "b.x -> a.z"]`, `def broken(layers, graph):
    level = {name.strip(): i for i, layer in enumerate(layers) for name in layer.split("|")}
    out = []
    for module, targets in graph.items():
        me = module.split(".")[0]
        for target in targets:
            other = target.split(".")[0]
            if me != other and me in level and other in level and level[other] <= level[me]:
                out.append(f"{module} -> {target}")
    return sorted(out)`],
],
/* == end monorepo-workspaces == */
/* == supply-chain-python == */
'supply-chain-python': [
  ["m", "What does the hash in a lock file prove?", ["That the file is the same one as when it was locked","That the file contains no malicious code","That the author is known","That the version is the newest"], 0, "If the locked version was malicious, the hash confirms it just as faithfully."],
  ["m", "What is typosquatting?", ["Two packages with the same version","Registering names that look like well-known ones and arise from typing errors","A mistake in the lock","Stealing an account"], 1, "`requets` instead of `requests`."],
  ["m", "Why are package names from a chat with a language model risky?", ["They are always outdated","They are in the wrong order","pip does not accept them","Models invent plausible names, and attackers register exactly these"], 3, "Compare the name with the project’s own documentation."],
  ["m", "When can code from a wheel run although nobody imports the package?", ["At the next start of Python, through a `.pth` file with an `import` line","While the hash is calculated","Never","Only on Windows"], 0, "So “only installed, never imported” is no protection."],
  ["m", "What does `exclude-newer = \"7 days\"` do?", ["It deletes packages after a week","It renews everything every week","The resolver ignores files that are younger than a week","It warns about old packages"], 2, "Most malicious releases are discovered in this time."],
  ["m", "When should you not wait a week?", ["For a new major version","For a repair of a hole that is already being used","For development tools","On Fridays"], 1, "Allow the newer version for this one name."],
  ["m", "What do `pip-audit` and `uv audit` compare?", ["Your code with the style guide","The hashes with PyPI","The licences with a list","The installed or locked versions with a database of known holes"], 3, "They do not recognise new, unknown malicious code."],
  ["m", "Why should the audit also run by schedule?", ["The database is empty by day","Locks expire","Because CI would be bored","New holes are found in versions that you have been using for a long time"], 3, "Nothing changes on your side, and still the result is another one."],
  ["m", "Your audit shows 30 findings. Which come first?", ["The oldest ones","Those with the longest names","Those reachable from outside for which there is a repair","Those in the test tools"], 2, "The rest gets a reason and a date."],
  ["m", "What does an attestation on PyPI state?", ["The package has been checked by hand","This file was built by this workflow of this repository","The package has no known holes","The author has paid"], 1, "Origin, not quality."],
  ["m", "How do authors get attestations with the least effort?", ["With a GPG key on the laptop","By publishing with trusted publishing and the official GitHub action","By e-mail to PyPI","With `uv lock`"], 1, "They are then created automatically."],
  ["m", "Why pin a GitHub action to a full commit hash?", ["A tag such as `v3` can be moved to other code","It is faster","Tags are not allowed","So that it never needs an update"], 0, "A bot can renew the hash, with a visible diff."],
  ["m", "What should `permissions` be at the top of a workflow?", ["`write-all`","Not given","Empty, and each job gets only what it needs","`id-token: write`"], 2, "Then a manipulated tool in a test job can do little."],
  ["m", "What is an SBOM?", ["A machine-readable list of all components with versions","A test report","A kind of signature","A lock for containers"], 0, "CycloneDX and SPDX are the usual formats."],
  ["m", "When is an SBOM most useful?", ["During the build","When choosing a package","For making things faster","When a hole becomes known and you have to find out where the version is running"], 3, "A query instead of a week of searching."],
  ["m", "A malicious version ran in your CI. What is the first step?", ["Uninstall the package","Delete the CI log","Change all secrets that the job could read","Wait for a new version"], 2, "The keys have already been sent away."],
  ["m", "What does a lock not do?", ["Guarantee the same versions","Notice exchanged files","Judge whether a version is harmless","Contain hashes"], 2, "It repeats. For judging you need waiting time, scans and your own eyes."],
  ["m", "What is the best question before adding a small package?", ["How many stars does it have?","Do I need it at all?","Is it written in Rust?","Does it have a logo?"], 1, "Each package brings people, accounts and further packages along."],
  ["m", "Which job is particularly dangerous?", ["One that checks the formatting without secrets","One that builds the documentation","One without network access","One that runs `pip install` without a lock and can read secrets"], 3, "New foreign code and keys in the same place."],
  ["m", "What did the attack on xz in 2024 show?", ["A helper who seems trustworthy for a long time can build in a back door","That compression is insecure","That hashes can be forged","That only Windows is affected"], 0, "It was noticed by chance, since logins had become half a second slower."],
  ["o", `import hashlib
locked = hashlib.sha256(b"evil").hexdigest()
print(hashlib.sha256(b"evil").hexdigest() == locked)`, ["True","False","evil","ValueError"], 0, "The same is not good: the hash confirms the malicious file too."],
  ["o", `import re
normal = lambda n: re.sub(r"[-_.]+", "-", n).lower()
print(normal("Python_DateUtil") == "python-dateutil", normal("requets") == "requests")`, ["False False","True False","True True","False True"], 1, "Normalising removes different spellings, but no typing errors."],
  ["o", `import difflib
print(difflib.get_close_matches("requets", ["requests", "numpy", "httpx"], n=1))`, ["[]","['requets']","requests","['requests']"], 3, "A simple check of a new name against well-known ones."],
  ["o", `nums = lambda v: tuple(map(int, v.split(".")))
hole = ("0.10", "0.23")
print([v for v in ("0.9", "0.22", "0.23") if nums(hole[0]) <= nums(v) < nums(hole[1])])`, ["['0.9', '0.22']","['0.22', '0.23']","['0.22']","[]"], 2, "The version with the repair is no longer affected, and 0.9 comes before 0.10."],
  ["o", `from datetime import datetime, timedelta
now = datetime(2026, 12, 26)
up = {"a": datetime(2026, 12, 25), "b": datetime(2026, 12, 1)}
print([n for n, t in up.items() if now - t >= timedelta(days=7)])`, ["['a']","['a', 'b']","['b']","[]"], 2, "a is only one day old and is ignored."],
  ["o", `purl = "pkg:pypi/jinja2@3.1.5"
name, version = purl.removeprefix("pkg:pypi/").split("@")
print(name, version)`, ["pkg jinja2@3.1.5","jinja2 3.1.5","pypi/jinja2 3.1.5","jinja2@3.1.5 None"], 1, "The unique address of a component in an SBOM."],
  ["o", `env = {"PATH": "/bin", "PYPI_TOKEN": "x", "AWS_SECRET_KEY": "y", "HOME": "/root"}
print(sorted(k for k in env if any(w in k for w in ("TOKEN", "SECRET", "KEY"))))`, ["['PYPI_TOKEN']","['AWS_SECRET_KEY', 'HOME', 'PYPI_TOKEN']","[]","['AWS_SECRET_KEY', 'PYPI_TOKEN']"], 3, "That is how little code is needed to find keys. So a job should not have any that it does not need."],
  ["o", `import re
uses = ["actions/checkout@v5", "a/b@" + "0a" * 20, "c/d@main"]
print([bool(re.search(r"@[0-9a-f]{40}$", u)) for u in uses])`, ["[False, True, False]","[True, True, False]","[False, False, False]","[True, True, True]"], 0, "Only a full commit hash cannot be moved."],
  ["o", `needs = {"app": ["a", "b"], "a": ["c"], "b": ["c", "d"], "c": [], "d": ["e"], "e": []}
def all_of(n):
    return set(needs[n]).union(*map(all_of, needs[n]))
print(len(needs["app"]), len(all_of("app")))`, ["2 6","2 2","2 5","5 2"], 2, "Two wishes, five packages. The rest came along."],
  ["o", `import hmac
a, b = "2f1b", "2f1b"
print(hmac.compare_digest(a, b), hmac.compare_digest(a, "2F1B"))`, ["True True","True False","False False","False True"], 1, "Hex digits must have the same case. Secrets are compared with this function."],
  ["o", `findings = [("jinja2", True, "3.1.6"), ("pytest", False, "9.0"), ("old", True, None)]
print([n for n, reachable, fixed in findings if reachable and fixed])`, ["['jinja2', 'pytest']","['jinja2', 'old']","['old']","['jinja2']"], 3, "Reachable and repairable first. For old you need another way, such as replacing it."],
  ["o", `before = {"httpx": "0.28.1"}
after = {"httpx": "0.28.1", "helper": "0.0.1"}
print(after.keys() - before.keys())`, ["{'helper'}","{'httpx', 'helper'}","set()","{'0.0.1'}"], 0, "New names in the diff of a lock deserve a look."],
  ["t", "What belongs to the software supply chain of a Python project?", "Everything through which foreign code gets into my product: the direct dependencies and all those they bring along, their authors and accounts, the repositories, the build servers and the tools used in them, the package index, and finally my own CI with its actions, base images and secrets. An attack can start at each place: a similar name, a stolen account, a manipulated action, two indexes with the same name. So I do not only look at the code, but also at the origin and at what a malicious part could reach."],
  ["t", "What does a lock with hashes protect against, and what not?", "It guarantees the same files on each installation. An exchanged file on the way, on a mirror or in a cache is noticed, and a new malicious release does not come in by itself, since nothing is resolved anew. But it does not judge: if the version was already malicious or had a hole when it was locked, the hash confirms it. So I add a waiting time before taking over new releases, a daily comparison with known holes, and a look at the diff of the lock. And it must really be used everywhere, also in Dockerfiles."],
  ["t", "How do you check a new dependency?", "First I ask whether I need it at all or whether a few lines of my own are enough. Then I compare the name with the official documentation, because of typosquatting and invented names. On PyPI I look at the linked repository, the age, the releases, the maintainers, and whether attestations are there. I see what it brings along and which licence it has. I look into the code of small packages. Download numbers alone prove nothing. After that it goes into the lock, and the pull request states why we need it."],
  ["t", "Explain the difference between typosquatting and dependency confusion.", "Typosquatting counts on people: somebody registers a name similar to a well-known one and waits for typing errors or for names invented by language models. Protection: copy names from the documentation, check new names. Dependency confusion counts on configuration: an internal package name is registered on the public index with a higher version, and a tool that searches both indexes takes the higher one. Protection: bind internal names explicitly to one index, use a single index, and a lock that records the source of each file."],
  ["t", "What are attestations, and how do they differ from a hash?", "A hash identifies the content: the same bytes as before. An attestation is a signed statement about the origin: this file with this hash was built by this workflow in this repository from this commit. On PyPI it is made with the identity of the CI, without long-lived keys, and entered into a public log. If a release suddenly lacks it although the earlier ones had it, that is suspicious, for instance after a stolen token. Neither says that the code is good: a repository that was taken over also signs correctly."],
  ["t", "How do you secure a GitHub Actions workflow for a Python project?", "Actions are pinned to full commit hashes and renewed by a bot. `permissions` is empty at the top, each job gets only its own rights. Tests and builds have no secrets; publishing is a separate job with trusted publishing and a protected environment. Everything is installed from the lock with `--locked`. I avoid `pull_request_target` with foreign code. A tool such as zizmor checks the workflows for these patterns. For each job I ask what a malicious package could take there, and reduce it."],
  ["t", "Your scanner reports 200 vulnerabilities. How do you proceed?", "I sort instead of beginning at the top. First: is the affected function reachable, above all with input from outside, and is there evidence that the hole is being used? Is there a repaired version? These are done today, mostly by renewing one line in the lock. Tools that run only in tests come later. What does not concern us is put on an exception list with a reason and an end date. Then I look for the cause: with regular small updates the list does not grow to 200 in the first place."],
  ["t", "What is an SBOM good for?", "It is a machine-readable list of all components of a release, with name, version, hash, licence and a unique address, in CycloneDX or SPDX. It prevents no attack. When a hole becomes known, however, it answers in a minute which products and versions contain the component, also in old releases still used by customers. In addition customers and laws ask for it. I produce it automatically with each release, from the lock for the Python packages and from the image for the system packages, and store it beside the artefact."],
  ["t", "A dependency was compromised yesterday. What do you do?", "I find out whether we had this version: locks, SBOMs, CI logs, caches and images in the period in question. If yes, I regard all secrets that were readable there as stolen and change them first, from a clean computer, beginning with the most powerful. I stop deployments, rebuild from a clean lock without the cache, and check the logs of the cloud for foreign use. Then I inform those affected. Afterwards we write down without blame which measure would have made it harmless, such as a waiting time or fewer rights."],
  ["t", "Why does a waiting time for new versions help, and what does it cost?", "Malicious releases of well-known packages are mostly found within hours or a few days, because many install them and scanners look at them. If my resolver ignores everything younger than a week, I do not see most of them at all. It also saves me from ordinary broken releases. The cost: improvements arrive a week later, and for urgent security repairs I need an exception for the package. If everybody waited, some things would be found later, but automatic scanners do not depend on users."],
  ["c", "Pinned or not?", "Write `loose(workflow)` for the text of a GitHub workflow. Return a list of `(line number, action)` for each `uses:` whose reference is not a full commit hash of 40 hex digits. Local actions (`./…`) are fine; `docker://` actions are fine only with `@sha256:` and 64 hex digits. Comments behind `#` do not count, neither do lines that are entirely comments. Values may stand in quotes.", `def loose(workflow):
    return [(i, l.split("uses:")[1].strip()) for i, l in enumerate(workflow.splitlines(), 1) if "uses:" in l and "@v" in l]`, `sha, dig = "0123456789abcdef0123456789abcdef01234567", "ab" * 32
w = f"""steps:
  - uses: actions/checkout@v5
  - uses: actions/setup@{sha}  # v5
  # - uses: old/one@v1
  - name: x
    uses: "a/b@main"
  - uses: ./local
  - uses: docker://alpine:3.22
  - uses: 'docker://alpine@sha256:{dig}'
  - uses: c/d/sub@{sha[:7]} # {sha}
  - uses: e/f
"""
assert loose(w) == [(2, "actions/checkout@v5"), (6, "a/b@main"), (8, "docker://alpine:3.22"), (10, f"c/d/sub@{sha[:7]}"), (11, "e/f")], loose(w)
assert loose("") == []`, `import re
def loose(workflow):
    out = []
    for number, line in enumerate(workflow.splitlines(), 1):
        m = re.match(r"\\s*(?:-\\s+)?uses:\\s*([\\"']?)([^\\s\\"'#]+)\\1", line)
        if not m:
            continue
        action = m[2]
        if action.startswith("./"):
            continue
        pattern = r"@sha256:[0-9a-f]{64}" if action.startswith("docker://") else r"@[0-9a-f]{40}"
        if not re.search(pattern + "$", action):
            out.append((number, action))
    return out`],
  ["c", "Which holes concern us?", "Write `audit(lock, holes, ignore, today)`. `lock`: name → version (`\"3.1.5\"`). `holes`: dicts with `id`, `name`, `ranges`, a list of `(introduced, fixed)`; `fixed` may be None (no repair yet). `ignore`: id → date up to and including which it is ignored (ISO text). Return sorted tuples `(name, id, fix)` where `fix` is the repaired version of the matching range or None.", `def audit(lock, holes, ignore, today):
    return [(h["name"], h["id"], h["ranges"][0][1]) for h in holes
            if h["name"] in lock and lock[h["name"]] < h["ranges"][0][1]]`, `lock = {"jinja2": "3.1.5", "httpx": "0.9", "old": "2.0", "ok": "1.10"}
holes = [{"id": "E1", "name": "jinja2", "ranges": [("2.0", "2.11.3"), ("3.0", "3.1.6")]},
         {"id": "E2", "name": "httpx", "ranges": [("0.10", "0.23")]}, {"id": "E3", "name": "old", "ranges": [("0", None)]},
         {"id": "E4", "name": "ok", "ranges": [("1.2", "1.10")]}, {"id": "E5", "name": "absent", "ranges": [("0", None)]}]
assert audit(lock, holes, {}, "2026-12-26") == [("jinja2", "E1", "3.1.6"), ("old", "E3", None)]
assert audit(lock, holes, {"E1": "2026-12-26"}, "2026-12-26") == [("old", "E3", None)]
assert audit(lock, holes, {"E1": "2026-12-25", "E3": "2027-01-01"}, "2026-12-26") == [("jinja2", "E1", "3.1.6")]`, `def audit(lock, holes, ignore, today):
    numbers = lambda v: tuple(map(int, v.split(".")))
    out = []
    for hole in holes:
        if hole["name"] not in lock or ignore.get(hole["id"], "") >= today:
            continue
        have = numbers(lock[hole["name"]])
        for introduced, fixed in hole["ranges"]:
            if numbers(introduced) <= have and (fixed is None or have < numbers(fixed)):
                out.append((hole["name"], hole["id"], fixed))
                break
    return sorted(out, key=lambda t: t[:2])`],
  ["c", "Review the diff of a lock", "Write `review(old, new)`: both are dicts name → dict with `version`, `sha256` and `source`. Return a sorted list of texts: `\"new: NAME\"`, `\"gone: NAME\"`, `\"source: NAME\"` if the source has changed, and `\"same version, other file: NAME\"` if the version is the same but the hash is another one. A normal update (other version, same source) is not mentioned. Several texts per package are possible.", `def review(old, new):
    return sorted(["new: " + n for n in new if n not in old] + ["gone: " + n for n in old])`, `p = lambda v, h, s="pypi": {"version": v, "sha256": h, "source": s}
old = {"a": p("1", "x"), "b": p("1", "y"), "c": p("1", "z", "company"), "d": p("1", "w"), "e": p("1", "q", "company")}
new = {"a": p("2", "xx"), "b": p("1", "OTHER"), "c": p("99", "zz"), "f": p("1", "v"), "e": p("1", "r")}
assert review(old, new) == ["gone: d", "new: f", "same version, other file: b", "same version, other file: e", "source: c", "source: e"], review(old, new)
assert review(old, old) == []`, `def review(old, new):
    out = ["new: " + n for n in new.keys() - old.keys()] + ["gone: " + n for n in old.keys() - new.keys()]
    for name in old.keys() & new.keys():
        a, b = old[name], new[name]
        if a["source"] != b["source"]:
            out.append("source: " + name)
        if a["version"] == b["version"] and a["sha256"] != b["sha256"]:
            out.append("same version, other file: " + name)
    return sorted(out)`],
],
/* == end supply-chain-python == */
};
