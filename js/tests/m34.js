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
};
