import { lesson } from '../mk.js';

export default {
/* == uv-workflow == */
'uv-workflow': lesson({
  min: 30,
  learn: ["Say what each of the files `pyproject.toml`, `uv.lock` and `.venv` is for","Work with `uv add`, `uv run`, `uv sync` and `uv lock` every day","Explain the difference between `--locked` and `--frozen`","Run tools and single scripts without installing them into the project","Let uv manage the Python versions","Compare uv with pip and Poetry fairly"],
  met: ["Input", "Operation", "Result"],
  boxes: [["wish","pyproject.toml","doc","what you want"],["lock","uv.lock","lock","what was chosen"],["env",".venv","layers","what is installed"],["cache","Cache","db","each file only once"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The new colleague", h: "Why does it take a day until the project runs?", 
      p: ["The newsletter service `postcard` has a `requirements.txt` with 14 lines, some with a version, some without. A new colleague starts on Monday. They need the right Python, make an environment, install, and get an error: a library has released a new version on Sunday. On the computers of the others everything runs, because they installed in March. On Tuesday someone sends them the output of `pip freeze`. Now it runs, until the next one starts.",
          "Three different things have been mixed here: what we want, what was chosen, and what is installed at the moment. uv gives each of them a place of its own: `pyproject.toml`, `uv.lock` and `.venv`. And it does with one program what used to need five: pyenv for Python, venv, pip, pip-tools for the lock, pipx for tools. For the colleague that means: clone, `uv run`, done."],
      c: ["key","Wish, choice and installation are three things. Keep them apart."], on: ["env"], o: {"mem":{"l":"The new colleague","c":["requirements.txt without versions","lock the exact choice once","the same environment for everybody"],"hl":[2]}},
      f: [["env","mem","good","lock the exact choice once"]], note: "git clone …   cd postcard   uv run postcard", m: ["requirements.txt without versions","lock the exact choice once","the same environment for everybody"] },
    { tag: "THEORY", n: "Three files", h: "Which one do I edit, and which one goes into Git?", 
      p: ["`pyproject.toml` contains the wish: “httpx, from 0.27 on”. You write it, or `uv add` does. `uv.lock` contains the choice: httpx 0.28.1, and also everything that httpx itself needs, with the exact version, the source and a hash for each file. You never edit it by hand. `.venv` is the installation, a folder with real packages. It can be deleted at any time, since it can be built again from the lock.",
          "So the first two go into Git, `.venv` into `.gitignore`. A special feature of the lock: it is universal. It holds the choice for all systems and all Python versions that the project allows, with markers such as `sys_platform == 'win32'`. So the colleague with Windows and the server with Linux use the same file and still get what fits them. A `pip freeze`, in contrast, only knows the one computer on which it was made."],
      c: ["key","You write the wish, uv writes the choice, and the installation can be thrown away."], on: ["wish"], o: {"mem":{"l":"Three files","c":["httpx >= 0.27","uv lock","httpx 0.28.1 with hashes, for all platforms"],"hl":[2]}},
      f: [["wish","mem","good","uv lock"]], note: "git add pyproject.toml uv.lock", m: ["httpx >= 0.27","uv lock","httpx 0.28.1 with hashes, for all platforms"],
      table: [["File","Contains","Who writes it","Git"],["`pyproject.toml`","the wish","you, `uv add`","yes"],["`uv.lock`","the exact choice","uv","yes"],["`.python-version`","which Python","you, `uv python pin`","yes"],["`.venv`","installed packages","uv","no"]] },
    { tag: "CONCEPT", n: "A new project", h: "What does uv init create?", v: "uv 0.12", 
      p: ["`uv init postcard` creates a folder with a `pyproject.toml`, a README, a `.python-version` and the code under `src/postcard/`. Since uv 0.12 an application is a package by default as well: it has a build system and an entry under `[project.scripts]`, so that `uv run postcard` starts it. If you only want a loose `main.py` without a package, say `--no-package`. A library is created with `--lib`, and then it also gets the file `py.typed`.",
          "Older articles show another picture, a bare `hello.py` or `main.py` at the top. Do not be confused, the tool changes quickly: at the end of 2026 it is at 0.14, and before a 1.0 a new middle number may break things. So for your team write down the version, either `required-version = \">=0.14\"` under `[tool.uv]` or as a fixed version in the CI. The ideas of this lesson, however, have been stable for a long time."],
      c: ["key","Since uv 0.12 `uv init` makes a package with a src folder. `--no-package` gives you the loose form."], on: ["wish"], o: {"mem":{"l":"A new project","c":["uv init postcard","folder src/postcard, build system","uv run postcard starts it"],"hl":[2]}},
      f: [["wish","mem","good","folder src/postcard, build system"]], note: "uv init postcard   # or: uv init --lib mylib", m: ["uv init postcard","folder src/postcard, build system","uv run postcard starts it"] },
    { tag: "CONCEPT", n: "Add and remove", h: "What happens with `uv add httpx`?", 
      p: ["Four things in one command. uv writes `httpx>=0.28.1` into `pyproject.toml`, resolves all dependencies anew, writes the result into `uv.lock`, and installs the difference into `.venv`. If there is no solution, nothing is changed and you read why. `uv remove httpx` goes the opposite way, and also throws out what only httpx had needed. pip cannot do this: after `pip uninstall httpx` its five helpers stay behind for ever.",
          "What you need only for developing goes into a group: `uv add --dev pytest ruff`. It stands under `[dependency-groups]` and does not travel to the users of your package. If you want another version, you say it in the same way: `uv add \"httpx>=0.27,<1\"`. And do not install past the project with `uv pip install`. The package would then be in `.venv`, but not in the wish, and the next `uv sync` removes it again."],
      c: ["key","`uv add` changes wish, choice and installation together, or nothing at all."], on: ["lock"], o: {"mem":{"l":"Add and remove","c":["uv add httpx","wish, resolve, lock, install","three places that agree"],"hl":[2]}},
      f: [["lock","mem","good","wish, resolve, lock, install"]], note: "uv add --dev pytest ruff", m: ["uv add httpx","wish, resolve, lock, install","three places that agree"] },
    { tag: "CONCEPT", n: "uv run", h: "Why do I no longer activate anything?", 
      p: ["`uv run pytest` first checks whether the lock fits the wish, then whether `.venv` fits the lock, corrects both if necessary, and only then starts pytest in this environment. That takes a few milliseconds when nothing is to be done. So there is no “I forgot to activate”, and no “you have to install again after the pull”. Whoever changes the branch and calls `uv run` has the environment of this branch.",
          "You may still activate `.venv`, it is a normal environment. But then nobody checks any more. Two details: `uv run` installs what is missing, but does not remove superfluous packages. `uv sync` is exact and removes them too. And in the editor you choose the interpreter of `.venv` once. In containers, on the other hand, you do it without `uv run`: `uv sync` when building, and at the start call the program in `.venv/bin` directly, so that nothing is checked or loaded at the start."],
      c: ["key","`uv run` means: make sure it fits, then start."], on: ["env"], o: {"mem":{"l":"uv run","c":["git switch feature, uv run pytest","lock fits? environment fits?","the tests run with the right packages"],"hl":[2]}},
      f: [["env","mem","good","lock fits? environment fits?"]], note: "uv run pytest -q", m: ["git switch feature, uv run pytest","lock fits? environment fits?","the tests run with the right packages"] },
    { tag: "PROBLEM", n: "The build that changes the lock", h: "What is the difference between --locked and --frozen?", 
      p: ["In CI stands `uv sync`. Somebody has written a new dependency into `pyproject.toml` by hand and forgotten the lock. uv is helpful, resolves anew, and builds with versions that nobody has ever tested and that stand in no commit. Everything green. Tomorrow the same commit gives another result. Exactly this was to be prevented by the lock.",
          "So in CI you say `uv sync --locked`: if the lock does not fit the wish, it is an error, and the build stops. `--frozen` is something else: take the lock as it is and do not even look at whether it fits. That is right in a container for the step in which only the lock has been copied, and faster. If you use it everywhere, a forgotten lock goes unnoticed. The third one is `uv lock --check`, it only checks and installs nothing, good as a quick step at the beginning."],
      c: ["warn","In CI always `--locked`. Otherwise the build repairs the lock and tells nobody."], bad: ["lock"], o: {"mem":{"l":"The build that changes the lock","c":["wish changed, lock forgotten","uv sync --locked","error instead of untested versions"],"hl":[2]}},
      f: [["lock","mem","bad","uv sync --locked"]], note: "uv sync --locked && uv run pytest", m: ["wish changed, lock forgotten","uv sync --locked","error instead of untested versions"],
      table: [["Command","Lock does not fit"],["`uv sync`","is made anew"],["`uv sync --locked`","error"],["`uv sync --frozen`","is not checked, the old one counts"],["`uv lock --check`","error, installs nothing"]] },
    { tag: "CONCEPT", n: "Renew", h: "How do I get newer versions?", 
      p: ["A lock stands still, that is its purpose. `uv sync` therefore never brings you a newer httpx, and neither does `uv lock`: what is in the lock is preferred as long as it fits the wish. You renew on purpose: `uv lock --upgrade-package httpx` one, `uv lock --upgrade` all. Then you look at the diff of `uv.lock`, run the tests, and commit. `uv tree` shows who needs what, `uv tree --outdated` what could be renewed.",
          "Do this often and in small portions, for example every week through a bot such as Renovate or Dependabot, one pull request for each package. After a year without renewal you have forty updates at once, and one of them breaks something. And do not take the very newest on the day of its release. With `exclude-newer = \"7 days\"` under `[tool.uv]` uv ignores everything younger than a week. Why this is a protection is shown in the lesson on the supply chain."],
      c: ["key","The lock never moves by itself. Renew on purpose, often, in small steps."], on: ["lock"], o: {"mem":{"l":"Renew","c":["httpx 0.28.1 in the lock, 0.29 is out","uv lock --upgrade-package httpx","one line of diff, tests, commit"],"hl":[2]}},
      f: [["lock","mem","good","uv lock --upgrade-package httpx"]], note: "uv lock --upgrade-package httpx", m: ["httpx 0.28.1 in the lock, 0.29 is out","uv lock --upgrade-package httpx","one line of diff, tests, commit"] },
    { tag: "CONCEPT", n: "Tools and scripts", h: "Where do I install black, httpie and the like?", 
      p: ["Not into the project. `uvx httpie` loads the program into an environment of its own, starts it, and keeps it in the cache. `uvx ruff@0.14.1 check` takes a certain version. `uvx` is short for `uv tool run`. What you need every day you install with `uv tool install`: a separate environment for each tool, and only the command lands in the path. That is the idea of pipx. But if a tool has to import your code, as pytest and mypy do, it belongs in the dev group.",
          "And the small script that needs `rich`? It can bring its wishes along, in a comment block at the top: `# /// script`, then `# dependencies = [\"rich\"]`, then `# ///`. This is a standard, PEP 723, and pipx and others understand it too. `uv run report.py` reads the block, makes a temporary environment and starts it. `uv add --script report.py rich` writes the line for you. So a single file is a complete program that you can send to a colleague."],
      c: ["key","Tools beside the project with `uvx`, wishes of a script in the script itself."], on: ["env"], o: {"mem":{"l":"Tools and scripts","c":["report.py needs rich","# /// script block in the file","uv run report.py works everywhere"],"hl":[2]}},
      f: [["env","mem","good","# /// script block in the file"]], note: "uvx ruff check .", m: ["report.py needs rich","# /// script block in the file","uv run report.py works everywhere"] },
    { tag: "CONCEPT", n: "Python itself", h: "Where does the right Python come from?", 
      p: ["From uv as well. `uv python install 3.14` loads a finished build, without a compiler and without administrator rights, from the project python-build-standalone. `uv python pin 3.14` writes the number into `.python-version`. If you call `uv run` and this version is missing, uv fetches it by itself. `uv python list` shows which are there, also those that you installed in another way, and uses them.",
          "Note the difference between two entries. `.python-version` says with which one you develop, one single number. `requires-python = \">=3.12\"` in `pyproject.toml` is a promise to the users, a range. The resolver only takes packages that work for the whole range. So a promise that is too generous, `>=3.9`, forces you to old versions of your libraries. To test against others you write `uv run --python 3.12 pytest`, and in CI you do it with a matrix."],
      c: ["key","`.python-version`: with this one I work. `requires-python`: for these I promise it."], on: ["env"], o: {"mem":{"l":"Python itself","c":[".python-version says 3.14, it is missing","uv run fetches it","no compiler, no administrator"],"hl":[2]}},
      f: [["env","mem","good","uv run fetches it"]], note: "uv python pin 3.14", m: [".python-version says 3.14, it is missing","uv run fetches it","no compiler, no administrator"] },
    { tag: "THEORY", n: "Why it is fast", h: "What does the speed come from?", 
      p: ["Three reasons, and only one of them is “written in Rust”. First the cache: each wheel is loaded and unpacked only once per computer. When installing, uv does not copy the files but makes hard links or copy-on-write clones where the file system allows it. Ten projects with NumPy then need the space of one. If cache and project lie on different drives, this is not possible, and uv copies.",
          "Second, the information: to resolve, uv needs only the metadata of a wheel, not the whole file. It asks the index for it and loads several at the same time. Third, no Python has to start in order to install, pip on the other hand is itself a Python program. In practice an environment that is built the second time takes milliseconds instead of half a minute. The consequence matters more than the number: you can delete `.venv` without thinking, and so nobody repairs broken environments any more."],
      c: ["key","Load once, link instead of copying, read only metadata."], on: ["cache"], o: {"mem":{"l":"Why it is fast","c":["ten projects with NumPy","one copy in the cache, links in .venv","the second installation takes milliseconds"],"hl":[2]}},
      f: [["cache","mem","good","one copy in the cache, links in .venv"]], note: "rm -rf .venv && uv sync", m: ["ten projects with NumPy","one copy in the cache, links in .venv","the second installation takes milliseconds"] },
    { tag: "TRADE-OFF", n: "pip, Poetry or uv", h: "Do I have to change?", 
      p: ["pip comes with Python, is developed by the community and will always be there. It installs what you tell it. It does not manage a project, has no lock as a habit (`pip lock` is experimental), and does not remove what is superfluous. For a container that installs a finished list it is completely sufficient. Poetry has made the idea of wish and lock popular in Python, has a good reputation, and since version 2 also reads the standard table `[project]`. Whoever is content with it has no urgent reason to change.",
          "For uv speak the speed and that it is one tool for everything, also for Python itself and for workspaces. Against it: it is young, before 1.0, and belongs to a company. How bad would it be if you had to leave? Not very, since the wish stands in the standard format, and the lock can be exported: `uv export --format requirements.txt` or `pylock.toml`. For a gentle start there is `uv pip install -r requirements.txt`, the old commands, only faster."],
      c: ["key","What stands in the standard table `[project]` belongs to you, whichever tool reads it."], on: ["wish"], o: {"mem":{"l":"pip, Poetry or uv","c":["Do we leave uv one day?","[project] is a standard, the lock can be exported","the way back stays open"],"hl":[2]}},
      f: [["wish","mem","good","[project] is a standard, the lock can be exported"]], note: "uv export --format requirements.txt -o requirements.txt", m: ["Do we leave uv one day?","[project] is a standard, the lock can be exported","the way back stays open"],
      table: [["| pip","Poetry 2","uv"],["installs","yes","yes","yes"],["lock","experimental","`poetry.lock`","`uv.lock`, universal"],["Python versions","no","in the newer versions","yes"],["single tools","no","no","`uvx`"]] },
    { tag: "INTERVIEW", n: "From clone to start", h: "“How do you manage dependencies?”", 
      p: ["Do not begin with the name of a tool, begin with the three things: “I separate the wish, the exact choice and the installation. The wish stands in pyproject.toml with ranges, the choice in a lock with hashes, both in Git. The environment can be thrown away.” Then the way through the day: `uv add`, `uv run`, and in CI `--locked`, so that nobody builds with untested versions. Then the renewal: weekly, by a bot, with tests.",
          "Likely follow-ups: “Does a library need a lock too?” For developing yes, so that CI is stable, but the users never see it: for them only the ranges in `pyproject.toml` count. “What is the difference to `pip freeze`?” It writes down what happens to be there, for one platform, without hashes, and without telling wish from consequence. “What do you do in Docker?” First copy only `pyproject.toml` and the lock and install, then the code, so that the layer with the dependencies stays in the cache."],
      c: ["key","Wish, choice, installation. Then name the tool."], on: ["lock"], o: {"mem":{"l":"From clone to start","c":["“Why not pip freeze?”","one platform, no hashes, wishes and consequences mixed","a lock separates them"],"hl":[2]}},
      f: [["lock","mem","good","one platform, no hashes, wishes and consequences mixed"]], note: "uv sync --locked --no-dev", m: ["“Why not pip freeze?”","one platform, no hashes, wishes and consequences mixed","a lock separates them"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["`pyproject.toml` is the wish, `uv.lock` the choice, `.venv` the installation. The first two are committed, the third may be deleted at any time. `uv add` and `uv remove` change all three together. `uv run` makes sure that everything fits, and starts. In CI stands `--locked`, so that a forgotten lock is an error and not a surprise.",
          "Renew on purpose and often. Tools run beside the project with `uvx`, scripts bring their own wishes along, and Python itself comes from uv too. All this rests on standards, so the way to another tool stays open. In the next lesson we look at the file that carries everything, `pyproject.toml`, line by line: metadata, extras, groups, the src folder and the tables of the tools."],
      c: ["key","Wish in, lock committed, `uv run` for everything, `--locked` in CI."], on: ["lock"], o: {"mem":{"l":"The rules","c":["clone","uv run","the same versions as everybody else"],"hl":[2]}},
      f: [["lock","mem","good","uv run"]], note: "uv add · uv run · uv sync --locked · uv lock --upgrade", m: ["clone","uv run","the same versions as everybody else"],
      table: [["I want to","Command"],["start or test","`uv run postcard`, `uv run pytest`"],["a new library","`uv add httpx`, `uv add --dev pytest`"],["build in CI","`uv sync --locked`"],["renew","`uv lock --upgrade-package httpx`"],["a tool just once","`uvx ruff check .`"],["another Python","`uv run --python 3.13 …`"]] },
  ],
  code: { title: 'PYTHON', name: "three_places.py", src: `# What \`uv sync\` does, in small: wish -> choice -> installation
import hashlib
import json
import tomllib

WISH = """
[project]
name = "postcard"
dependencies = ["httpx>=2", "jinja>=3"]
[dependency-groups]
dev = ["pytest>=8"]
"""
INDEX = {                                       # name: {version: what it needs itself}
    "httpx": {1: [], 2: ["idna>=3"], 3: ["idna>=3"]},
    "jinja": {3: ["markup>=2"]},
    "idna": {3: []}, "markup": {2: []}, "pytest": {8: [], 9: []},
}
def split(wish):
    name, low = wish.split(">=")
    return name, int(low)

def fingerprint(wishes):                        # so that a changed wish is noticed
    return hashlib.sha256(json.dumps(sorted(wishes)).encode()).hexdigest()[:8]

def lock(wishes, old=None):
    chosen, todo = {}, list(wishes)
    while todo:
        name, low = split(todo.pop())
        keep = (old or {}).get("packages", {}).get(name, 0)
        version = keep if keep >= low else max(INDEX[name])    # what is locked is preferred
        if version not in INDEX[name] or version < low:
            raise LookupError(f"no {name}>={low}")
        chosen[name] = version
        todo += INDEX[name][version]
    return {"for": fingerprint(wishes), "packages": dict(sorted(chosen.items()))}

def sync(wishes, locked, env, *, mode=""):
    if locked["for"] != fingerprint(wishes):
        if mode == "--locked":
            raise SystemExit("error: the lock does not fit pyproject.toml")
        if mode != "--frozen":
            locked = lock(wishes, locked)
    want = locked["packages"]
    print("  +", sorted(set(want.items()) - set(env.items())), " -", sorted(set(env) - set(want)))
    env.clear(); env.update(want)
    return locked

data = tomllib.loads(WISH)
wishes = data["project"]["dependencies"] + data["dependency-groups"]["dev"]
locked, env = lock(wishes), {}
print(locked["packages"])
sync(wishes, locked, env)
print("again:"); sync(wishes, locked, env)
print("new pytest 10 appears, nothing moves:"); INDEX["pytest"][10] = []; sync(wishes, locked, env)
wishes.remove("jinja>=3")
for mode in ("--frozen", "--locked", ""):
    print("wish changed, uv sync", mode)
    try:
        sync(wishes, locked, env, mode=mode)
    except SystemExit as e:
        print(" ", e)`, out: `{'httpx': 3, 'idna': 3, 'jinja': 3, 'markup': 2, 'pytest': 9}
  + [('httpx', 3), ('idna', 3), ('jinja', 3), ('markup', 2), ('pytest', 9)]  - []
again:
  + []  - []
new pytest 10 appears, nothing moves:
  + []  - []
wish changed, uv sync --frozen
  + []  - []
wish changed, uv sync --locked
  error: the lock does not fit pyproject.toml
wish changed, uv sync 
  + []  - ['jinja', 'markup']
` },
  codes: [{ title: 'PYTHON', name: "script_block.py", src: `# PEP 723: a script brings its wishes along. This is how a tool reads them.
import re
import tomllib

script = '''# /// script
# requires-python = ">=3.12"
# dependencies = [
#   "rich",
#   "httpx>=0.27",
# ]
# ///
import httpx, rich
rich.print(httpx.get("https://example.org").status_code)
'''
BLOCK = re.compile(r"(?m)^# /// (?P<type>[a-zA-Z0-9-]+)$\\s(?P<content>(^#(| .*)$\\s)+)^# ///$")

def wishes(text):
    found = [m for m in BLOCK.finditer(text) if m["type"] == "script"]
    if len(found) > 1:
        raise ValueError("more than one script block")
    if not found:
        return None
    lines = found[0]["content"].splitlines()
    return tomllib.loads("\\n".join(line[2:] for line in lines))

print(wishes(script))
print(wishes("print('no block')"))`, out: `{'requires-python': '>=3.12', 'dependencies': ['rich', 'httpx>=0.27']}
None
` }, { title: 'PYTHON', name: "daily.txt", norun: true, src: `# shown only: these commands load packages from the network
uv init postcard            # pyproject.toml, src/postcard/, .python-version, README.md
uv add httpx                # wish + lock + .venv in one step
uv add --dev pytest ruff    # only for developing
uv run postcard             # make sure that everything fits, then start
uv run pytest -q
uv tree                     # who needs what?
uv lock --upgrade-package httpx
uv sync --locked            # in CI: a lock that does not fit is an error
uvx ruff check .            # a tool without installing it into the project
uv python install 3.14` }],
  quiz: [["Which files go into Git?",["pyproject.toml and uv.lock","uv.lock and .venv","Only pyproject.toml"],0,"The wish and the choice. The installation can be built again."],["Why `uv sync --locked` in CI?",["It is faster","It installs the newest versions","A lock that does not fit the wish becomes an error"],2,"Otherwise uv would resolve anew and build with untested versions."],["Where does a script with PEP 723 keep its dependencies?",["In requirements.txt","In a comment block in the file itself","In uv.lock of the project"],1,"`uv run report.py` reads the block and makes a temporary environment."]],
  cheat: ["Wish `pyproject.toml` · choice `uv.lock` · installation `.venv` (never in Git).","`uv add`, `uv remove`, `uv add --dev`: wish, lock and environment change together.","`uv run cmd`: checks lock and environment, then starts; no activating.","CI: `uv sync --locked`; `--frozen` does not check; `uv lock --check` only checks.","Renew on purpose: `uv lock --upgrade`, `--upgrade-package name`; `uv tree --outdated`.","Tools: `uvx name`, `uv tool install`; scripts: `# /// script` (PEP 723), `uv add --script`.","Python: `uv python install`, `uv python pin`; `requires-python` is the promise to users.","Way out: `[project]` is a standard, `uv export --format requirements.txt` or `pylock.toml`."],
}),
/* == end uv-workflow == */
/* == pyproject-deep == */
'pyproject-deep': lesson({
  min: 30,
  learn: ["Name the three parts of the file: build system, project, tools","Fill in the metadata that users and tools really read","Tell apart dependencies, extras and dependency groups","Define commands and plug-ins with entry points","Say why the src folder finds mistakes early","Read a foreign pyproject.toml from top to bottom"],
  met: ["Input", "Operation", "Result"],
  boxes: [["build","[build-system]","gear","who builds it"],["project","[project]","doc","what it is and needs"],["groups","[dependency-groups]","layers","what developers need"],["tool","[tool.*]","filter","settings of the tools"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Seven files", h: "Where does it say what the project needs?", 
      p: ["The project `postcard` has become a library that others install. In its folder lie `setup.py`, `setup.cfg`, `requirements.txt`, `requirements-dev.txt`, `MANIFEST.in`, `mypy.ini` and `pytest.ini`. The version stands in three of them, and in two it is wrong. Whoever wants to know what the project needs has to execute `setup.py`, a program that can do anything. And a colleague has just installed the package and gets `pytest` along with it, because somebody put it in the wrong list.",
          "Today one file is enough: `pyproject.toml`. It is not a program but data, readable for every tool without running foreign code. It has three kinds of tables: who builds the package, what the package is, and how the tools are set. In this lesson we go through it from top to bottom, and at each line we ask who reads it. Most confusion disappears with this question."],
      c: ["key","Data instead of a program, one file instead of seven."], on: ["project"], o: {"mem":{"l":"Seven files","c":["version in three files","one place in pyproject.toml","nobody has to run code to read it"],"hl":[2]}},
      f: [["project","mem","good","one place in pyproject.toml"]], note: "pyproject.toml = [build-system] + [project] + [tool.*]", m: ["version in three files","one place in pyproject.toml","nobody has to run code to read it"] },
    { tag: "THEORY", n: "Three kinds of tables", h: "Who reads which part?", 
      p: ["`[build-system]` is read by the tool that wants to build your package, for instance pip or uv. It names the build backend and what this backend needs. `[project]` describes the package itself: name, version, dependencies, commands. Its keys are laid down in a standard, so every backend understands them, whether Hatchling, setuptools or uv_build. Since these are common, you can change the backend by changing three lines.",
          "`[tool.something]` belongs to the tool with this name. The standard says nothing about the content, only that the name `tool.x` belongs to the project x on PyPI. So Ruff reads `[tool.ruff]`, pytest `[tool.pytest]`, and nobody else does. A fourth table is newer, `[dependency-groups]`: lists for developers that never get into the package. If a key does not work, first check whether it stands in the right table. TOML does not complain about a wrong place."],
      c: ["key","The builder reads the first part, everybody the second, each tool its own."], on: ["build"], o: {"mem":{"l":"Three kinds of tables","c":["[tool.ruff] line-length = 100","only Ruff reads it","pip and uv ignore it"],"hl":[2]}},
      f: [["build","mem","good","only Ruff reads it"]], note: "[build-system]  [project]  [dependency-groups]  [tool.ruff]", m: ["[tool.ruff] line-length = 100","only Ruff reads it","pip and uv ignore it"],
      table: [["Table","Read by","Standard"],["`[build-system]`","pip, uv, build","PEP 517, 518"],["`[project]`","backend, tools, PyPI","PEP 621"],["`[dependency-groups]`","uv, pip, others","PEP 735"],["`[tool.x]`","only x","decided by x"]] },
    { tag: "CONCEPT", n: "The build system", h: "What happens if these three lines are missing?", 
      p: ["`requires` lists what must be installed in order to build, and `build-backend` names the object that is called. pip and uv create a separate, empty environment for this, install only `requires` into it, call the backend, and get a wheel. So the build does not depend on what happens to be installed at your place. If your build code imports something that is not listed, it fails at the user’s, even though it works for you.",
          "If the table is missing, pip assumes setuptools, the old habit. uv in contrast takes a project without a build system as something that is not installed at all: the dependencies come into the environment, but your own code does not, and `[project.scripts]` has no effect. That is a common surprise. Give the backend a limit as well, since it is foreign code that decides what your package looks like. uv itself writes `uv_build>=0.14.0,<0.15`."],
      c: ["key","The build runs in an empty environment with exactly what stands in `requires`."], on: ["build"], o: {"mem":{"l":"The build system","c":["no [build-system] under uv","the project itself is not installed","the command postcard does not exist"],"hl":[2]}},
      f: [["build","mem","good","the project itself is not installed"]], note: "requires = [\"hatchling>=1.27\"]   build-backend = \"hatchling.build\"", m: ["no [build-system] under uv","the project itself is not installed","the command postcard does not exist"] },
    { tag: "CONCEPT", n: "Who you are", h: "Which metadata does anyone read?", 
      p: ["Only `name` and `version` are compulsory. The name on PyPI is compared in a normalised form: `Post_Card`, `post.card` and `post-card` are the same project. And it need not be the import name: you install `pillow` and import `PIL`. Users are grateful if you do not do this without need. `description` is the one line in the search results, `readme` becomes the page on PyPI, and `[project.urls]` gives the links at the side, where people look for the changelog and the bug tracker.",
          "The licence has been a short expression since PEP 639: `license = \"MIT\"`, and `license-files = [\"LICENSE*\"]` names the files. The old form with a table, `{text = \"MIT\"}`, and the `License ::` classifiers are deprecated. Classifiers such as `Programming Language :: Python :: 3.14` are for people and for the search. They prevent nothing. Only one classifier has power: `Private :: Do Not Upload`, for PyPI refuses such a package. Good for everything internal."],
      c: ["key","`name` and `version` are compulsory. The rest is written for people, except `requires-python`."], on: ["project"], o: {"mem":{"l":"Who you are","c":["internal package, somebody types publish","“Private :: Do Not Upload”","PyPI refuses it"],"hl":[2]}},
      f: [["project","mem","good","“Private :: Do Not Upload”"]], note: "license = \"MIT\"   license-files = [\"LICENSE*\"]", m: ["internal package, somebody types publish","“Private :: Do Not Upload”","PyPI refuses it"] },
    { tag: "CONCEPT", n: "requires-python", h: "What does one line decide for old Pythons?", 
      p: ["`requires-python = \">=3.12\"` is the only one of the metadata that installers obey. pip on Python 3.11 looks at all versions of postcard, skips those that do not fit, and takes the last one that does. So users of old versions keep a working package although you go on. This works only if the entry is there from the beginning. If you forget it, 3.11 gets the new package and breaks at the first new syntax.",
          "Now a temptation: `>=3.12,<3.15`, as protection against the future. Do not do it. When 3.15 appears, pip does not say “not supported”, it goes back to an old version of your package that did not have the limit yet, and installs that. In addition the resolver of every project that uses you gets this limit as well. So state the lower bound that you test, and no upper one."],
      c: ["key","Lower bound yes, it protects old users. Upper bound no, it leads new ones to old packages."], on: ["project"], o: {"mem":{"l":"requires-python","c":["Python 3.11, postcard 2.0 needs 3.12","pip takes 1.9","the old user keeps a working version"],"hl":[2]}},
      f: [["project","mem","good","pip takes 1.9"]], note: "requires-python = \">=3.12\"", m: ["Python 3.11, postcard 2.0 needs 3.12","pip takes 1.9","the old user keeps a working version"] },
    { tag: "PROBLEM", n: "Which list?", h: "Why does every user get pytest?", 
      p: ["Three lists look alike and mean different things. `dependencies`: without these the package does not run, every user gets them. `[project.optional-dependencies]`, called extras: a part for users who want more, `pip install postcard[pdf]`. They stand in the metadata of the wheel, are public, and are a promise. `[dependency-groups]`: what developers need, tests, linters, documentation. They do not get into the wheel, no user ever sees them.",
          "In our project pytest stood in `dependencies`, so every user got it, with the risk of a conflict. For years people used an extra called `dev` instead, since there was nothing better. Then `pip install postcard[dev]` is publicly possible, and PyPI shows it. Since PEP 735 the group is the right place. `uv add --dev pytest` puts it there, `uv sync` installs the group `dev` by default, and pip knows `--group dev` since 25.1."],
      c: ["warn","Ask: who needs it? Every user, some users, or only we?"], bad: ["groups"], o: {"mem":{"l":"Which list?","c":["pytest in dependencies","who needs it? only we","[dependency-groups] dev"],"hl":[2]}},
      f: [["groups","mem","bad","who needs it? only we"]], note: "uv add httpx  ·  uv add --optional pdf reportlab  ·  uv add --dev pytest", m: ["pytest in dependencies","who needs it? only we","[dependency-groups] dev"],
      table: [["List","Who gets it","In the wheel"],["`dependencies`","every user","yes"],["`optional-dependencies`","whoever writes `[pdf]`","yes, as an extra"],["`dependency-groups`","developers","no"]] },
    { tag: "CONCEPT", n: "Extras", h: "How do I offer a part that not everybody wants?", 
      p: ["postcard can produce PDF files, for which it needs `reportlab`, a large package. Most users only send e-mail. So `pdf = [\"reportlab>=4\"]` under `[project.optional-dependencies]`. In the code you import it only where it is used, and catch the error with a helpful sentence: `PDF needs an extra: pip install \"postcard[pdf]\"`. Without this sentence the user sees only `No module named 'reportlab'` and does not know what to do.",
          "An extra may refer to others: `all = [\"postcard[pdf,sms]\"]`, with its own name, saves double lists. Two traps: an extra that does not exist is only a warning in pip, not an error, so `postcard[pfd]` installs without PDF. And extras can only add. There is no way today to leave something out by an extra. A proposal for default extras, PEP 771, is still a draft. So keep the core small from the beginning."],
      c: ["key","An extra adds something. The code has to say which one is missing."], on: ["project"], o: {"mem":{"l":"Extras","c":["import reportlab fails","catch it, name the extra","the user knows the command"],"hl":[2]}},
      f: [["project","mem","good","catch it, name the extra"]], note: "[project.optional-dependencies]   pdf = [\"reportlab>=4\"]", m: ["import reportlab fails","catch it, name the extra","the user knows the command"] },
    { tag: "CONCEPT", n: "Dependency groups", h: "How do I avoid repeating myself in groups?", 
      p: ["A group is a list with a name: `test = [\"pytest>=8\", \"coverage\"]`, `docs = [\"sphinx\"]`. A group can include another one: `dev = [{include-group = \"test\"}, \"ruff\"]`. The tool puts them together, and a circle is an error. In CI the job for the documentation installs only what it needs: `uv sync --only-group docs`, without your project. That saves time, and it works for projects without a build system too, for example a folder with scripts.",
          "Before this, each tool had its own table: Poetry `[tool.poetry.group.dev]`, PDM another, uv `[tool.uv] dev-dependencies`. If you find these in older projects, they mean the same. The group is not a lock: it contains ranges, as `dependencies` does, and the exact versions stand in the lock. And whoever installs your package from PyPI cannot reach the groups. They exist only in the source code."],
      c: ["key","Groups are lists for developers, may include each other, and stay in the repository."], on: ["groups"], o: {"mem":{"l":"Dependency groups","c":["dev = [{include-group = \"test\"}, \"ruff\"]","put together, circle = error","pytest, coverage, ruff"],"hl":[2]}},
      f: [["groups","mem","good","put together, circle = error"]], note: "uv sync --group docs   ·   uv sync --only-group docs   ·   pip install --group test", m: ["dev = [{include-group = \"test\"}, \"ruff\"]","put together, circle = error","pytest, coverage, ruff"] },
    { tag: "CONCEPT", n: "Entry points", h: "How does a function become a command?", 
      p: ["`[project.scripts]` with `postcard = \"postcard.cli:main\"` means: when installing, make a small program `postcard` that imports `main` from `postcard.cli`, calls it, and hands its return value to `sys.exit`. So `main` returns None or 0 when all is well, otherwise a number or a text. On Windows a real `postcard.exe` is made. If you write the target wrongly, nobody notices when building, only at the first start.",
          "Behind it there is a general mechanism. An entry point is a name in a group which points to an object, and it stands in the metadata of the installed package. `[project.entry-points.\"postcard.senders\"]` with `sms = \"postcard_sms:Sender\"` registers a plug-in. The host asks `importlib.metadata.entry_points(group=\"postcard.senders\")` and gets all that are installed, without knowing them. pytest finds its plug-ins exactly like this. The import only happens with `.load()`, so asking costs little."],
      c: ["key","An entry point is a name in the metadata that points to an object in the code."], on: ["project"], o: {"mem":{"l":"Entry points","c":["postcard = \"postcard.cli:main\"","the installer writes a small program","sys.exit(main())"],"hl":[2]}},
      f: [["project","mem","good","the installer writes a small program"]], note: "for ep in entry_points(group=\"postcard.senders\"): ep.load()", m: ["postcard = \"postcard.cli:main\"","the installer writes a small program","sys.exit(main())"] },
    { tag: "PROBLEM", n: "The src folder", h: "Why did the tests find nothing?", 
      p: ["A new subpackage `postcard/templates` was forgotten in the wheel. All tests are green, and the user gets a `ModuleNotFoundError`. The reason is the flat layout: the folder `postcard/` lies at the top, next to `tests/`. `python -m pytest` puts the current folder at the front of `sys.path`, so the tests import the folder and never the installed package. They test something the user will not get.",
          "With the layout `src/postcard/` this is not possible, for the top folder contains nothing that could be imported. The tests only run if the package is installed, and it comes from the installation. For daily work it is installed as editable: a small entry points to `src`, and changes are effective at once. Honestly, an editable installation also sees the forgotten folder. So CI should build the wheel once, install it, and test that."],
      c: ["warn","Test what the user gets: src folder, and once the finished wheel."], bad: ["project"], o: {"mem":{"l":"The src folder","c":["flat layout, templates missing in the wheel","tests import the folder","green, and broken at the user’s"],"hl":[2]}},
      f: [["project","mem","bad","tests import the folder"]], note: "src/postcard/__init__.py   tests/test_send.py", m: ["flat layout, templates missing in the wheel","tests import the folder","green, and broken at the user’s"] },
    { tag: "TRADE-OFF", n: "One place for the version", h: "Where does the version stand?", 
      p: ["Three ways. Static in the file: `version = \"1.4.0\"`, readable for everybody, `uv version --bump minor` changes it. Simple, and enough for most. Or `dynamic = [\"version\"]`: the backend finds it, for example from `__version__` in the code. Or from the Git tag with a plug-in such as hatch-vcs or setuptools-scm: then no commit is needed for a version, but the build needs the Git history, and a shallow clone in CI gives `0.1.dev1`.",
          "Whichever you take, there must be only one source. In the code you then ask the metadata of the installed package: `importlib.metadata.version(\"postcard\")`. A key must stand either statically or in `dynamic`; both at once is an error for `version`. In general the rule is: as much static as possible, since what is static every tool can read without building the package. This makes resolving quicker too."],
      c: ["key","One source for the version. Static, if nothing speaks against it."], on: ["build"], o: {"mem":{"l":"One place for the version","c":["version in three files","one source, the code asks the metadata","never two different numbers"],"hl":[2]}},
      f: [["build","mem","good","one source, the code asks the metadata"]], note: "from importlib.metadata import version;  __version__ = version(\"postcard\")", m: ["version in three files","one source, the code asks the metadata","never two different numbers"] },
    { tag: "INTERVIEW", n: "Read this file", h: "“What does this pyproject.toml tell you?”", 
      p: ["A good way through a foreign file: first the backend, then `requires-python`, then the dependencies, looking at the bounds: are there upper limits, are there exact pins with `==`? In a library pins are a mistake, since two such libraries can hardly be installed together. Then extras and groups, and whether test tools have strayed into `dependencies`. Then the commands, since they show where the program begins. Last the tool tables: how strict are Ruff and mypy?",
          "Typical questions: “What is the difference between an extra and a group?” The extra is for users and stands in the published metadata, the group is for developers and does not. “Why not setup.py?” It has to be executed to learn the dependencies, and its result can differ from one computer to the next. It is not forbidden, for C extensions with setuptools one still finds it. “What is an editable install?” A pointer to the source instead of a copy."],
      c: ["key","Backend, Python range, dependencies with bounds, extras and groups, commands, tools."], on: ["project"], o: {"mem":{"l":"Read this file","c":["requests==2.31.0 in a library","cannot be combined with others","a range in the library, the pin in the lock"],"hl":[2]}},
      f: [["project","mem","good","cannot be combined with others"]], note: "“Who needs this line: every user, some, or only the developers?”", m: ["requests==2.31.0 in a library","cannot be combined with others","a range in the library, the pin in the lock"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["One file, three kinds of tables. `[build-system]` says who builds, `[project]` says what the package is and needs, `[tool.x]` belongs to the tool x. Of the metadata, installers obey the name, the dependencies and `requires-python`, the latter with a lower bound and without an upper one. Everything else is for people, and they are grateful for it.",
          "Sort every dependency with the question who needs it. Every user: `dependencies`. Some: an extra, with an error message that names it. Only you: a group. Commands and plug-ins are entry points. The code lies under `src`, so that the tests test the installed package, and the version has one source. Next we look at what the entries `>=2,<3` mean exactly, and how a resolver finds a solution from hundreds of them."],
      c: ["key","Who reads this line, and who needs this package? Two questions for the whole file."], on: ["build"], o: {"mem":{"l":"The rules","c":["seven files","three kinds of tables","one file every tool can read"],"hl":[2]}},
      f: [["build","mem","good","three kinds of tables"]], note: "[build-system] · [project] · [dependency-groups] · [tool.*]", m: ["seven files","three kinds of tables","one file every tool can read"],
      table: [["I want","Entry"],["a command","`[project.scripts] postcard = \"postcard.cli:main\"`"],["something optional for users","`[project.optional-dependencies]`"],["pytest and Ruff","`[dependency-groups] dev`"],["no old Pythons","`requires-python = \">=3.12\"`"],["never on PyPI","classifier `Private :: Do Not Upload`"],["settings of Ruff","`[tool.ruff]`"]] },
  ],
  code: { title: 'PYTHON', name: "read_project.py", src: `# Read a pyproject.toml like an installer, a builder and a reviewer
import re
import tomllib

TEXT = '''
[build-system]
requires = ["hatchling>=1.27"]
build-backend = "hatchling.build"

[project]
name = "Post_Card"
version = "1.4.0"
description = "Send newsletters"
requires-python = ">=3.12,<3.15"
license = "MIT"
dependencies = ["httpx>=0.27", "requests==2.31.0", "pytest>=8"]
classifiers = ["License :: OSI Approved :: MIT License"]

[project.optional-dependencies]
pdf = ["reportlab>=4"]
all = ["post-card[pdf]"]

[project.scripts]
postcard = "postcard.cli:main"

[dependency-groups]
test = ["pytest>=8", "coverage"]
dev = [{include-group = "test"}, "ruff"]

[tool.ruff]
line-length = 100
'''
data = tomllib.loads(TEXT)
project = data["project"]

def normal(name):
    return re.sub(r"[-_.]+", "-", name).lower()

def package(requirement):
    return normal(re.match(r"[A-Za-z0-9._-]+", requirement)[0])

def group(name, path=()):
    if name in path:
        raise ValueError("circle: " + " > ".join((*path, name)))
    out = []
    for entry in data["dependency-groups"][name]:
        out += group(entry["include-group"], (*path, name)) if isinstance(entry, dict) else [entry]
    return out

def extra(name):
    out = []
    for r in project["optional-dependencies"][name]:
        inner = re.search(r"\\[(.*?)\\]", r)
        if package(r) == normal(project["name"]) and inner:      # an extra of the package itself
            for e in inner[1].split(","):
                out += extra(e.strip())
        else:
            out.append(r)
    return out

print("on PyPI:", normal(project["name"]), "| built by:", data["build-system"]["build-backend"])
print("user of [all] gets:", project["dependencies"] + extra("all"))
print("developer gets also:", group("dev"))
module, _, function = project["scripts"]["postcard"].partition(":")
print(f"command postcard: from {module} import {function}; sys.exit({function}())")

print("review:")
for r in project["dependencies"]:
    if "==" in r:
        print("  pin in a library:", r)
    if package(r) in {"pytest", "ruff", "mypy", "coverage"}:
        print("  only developers need:", r)
if "<" in project["requires-python"]:
    print("  upper bound for Python leads new users to old versions")
if any(c.startswith("License ::") for c in project["classifiers"]):
    print("  licence classifiers are deprecated, \`license\` is enough")`, out: `on PyPI: post-card | built by: hatchling.build
user of [all] gets: ['httpx>=0.27', 'requests==2.31.0', 'pytest>=8', 'reportlab>=4']
developer gets also: ['pytest>=8', 'coverage', 'ruff']
command postcard: from postcard.cli import main; sys.exit(main())
review:
  pin in a library: requests==2.31.0
  only developers need: pytest>=8
  upper bound for Python leads new users to old versions
  licence classifiers are deprecated, \`license\` is enough
` },
  codes: [{ title: 'PYTHON', name: "flat_or_src.py", src: `# Why the src folder finds a forgotten subpackage: tests must see what the user gets
import importlib
import pathlib
import sys
import tempfile

root = pathlib.Path(tempfile.mkdtemp())

def write(path, text=""):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text, encoding="utf-8")

def try_import(label, *paths):
    for name in [m for m in sys.modules if m.split(".")[0] == "postcard"]:
        del sys.modules[name]
    importlib.invalidate_caches()
    old = sys.path[:]
    sys.path[:0] = [str(p) for p in paths]
    try:
        module = importlib.import_module("postcard.templates")
        print(f"{label}: green, from {pathlib.Path(module.__file__).relative_to(root).parts[0]}/")
    except ModuleNotFoundError as e:
        print(f"{label}: {e}")
    finally:
        sys.path[:] = old

for base in (root / "flat", root / "withsrc" / "src"):           # the source code
    write(base / "postcard" / "__init__.py")
    write(base / "postcard" / "templates" / "__init__.py", "HELLO = 'Dear reader'")
write(root / "installed" / "postcard" / "__init__.py")          # the wheel: templates forgotten

# pytest starts in the project folder, which stands at the front of sys.path
try_import("flat layout", root / "flat", root / "installed")
try_import("src layout ", root / "withsrc", root / "installed")
print("the user sees the second line")`, out: `flat layout: green, from flat/
src layout : No module named 'postcard.templates'
the user sees the second line
` }, { title: 'PYTHON', name: "pyproject.toml", norun: true, src: `# shown only: a complete file for a small library
[build-system]
requires = ["uv_build>=0.14.0,<0.15"]
build-backend = "uv_build"

[project]
name = "postcard"
version = "1.4.0"
description = "Send newsletters by e-mail, SMS or PDF"
readme = "README.md"
requires-python = ">=3.12"
license = "MIT"
license-files = ["LICENSE*"]
dependencies = ["httpx>=0.27"]

[project.optional-dependencies]
pdf = ["reportlab>=4"]

[project.scripts]
postcard = "postcard.cli:main"

[project.entry-points."postcard.senders"]
email = "postcard.email:Sender"

[project.urls]
Changelog = "https://example.org/postcard/changelog"

[dependency-groups]
test = ["pytest>=8", "coverage"]
dev = [{include-group = "test"}, "ruff", "mypy"]

[tool.ruff]
line-length = 100

[tool.mypy]
strict = true` }],
  quiz: [["Where does pytest belong?",["In dependencies","In [dependency-groups]","In [build-system] requires"],1,"Only developers need it, and groups do not get into the wheel."],["What happens with `requires-python = \">=3.12,<3.15\"` on Python 3.15?",["pip may take an older version of the package without this limit","pip always reports a clear error","Nothing, the entry is only for people"],0,"So give a lower bound only."],["What is the advantage of the src folder?",["Python starts faster","It is required by PyPI","Tests cannot import the source folder by accident"],2,"They see the installed package, as the user does."]],
  cheat: ["`[build-system]`: requires + build-backend; builds run in an empty environment.","`[project]`: name, version compulsory; names are compared normalised (`Post_Card` = `post-card`).","`requires-python = \">=3.12\"`: lower bound yes, upper bound no.","`dependencies` every user · `optional-dependencies` whoever asks · `dependency-groups` only developers.","Groups: `{include-group = \"test\"}`; `uv sync --only-group docs`; `pip install --group test`.","`[project.scripts] name = \"module:function\"`; plug-ins: `[project.entry-points.\"group\"]`.","`src/` layout: tests see the installed package; in CI test the finished wheel once.","One source for the version; in the code `importlib.metadata.version(\"postcard\")`."],
}),
/* == end pyproject-deep == */
/* == dependency-resolution == */
'dependency-resolution': lesson({
  min: 32,
  learn: ["Read every version specifier, also `~=`, `!=` and pre-releases","Put versions in the right order","Follow a resolver step by step, including going back","Read an error message about a conflict and solve it","Say what a lock file and `pylock.toml` guarantee","Judge upper bounds: when they help and when they harm"],
  met: ["Input", "Operation", "Result"],
  boxes: [["wishes","Wishes","doc","ranges from everybody"],["index","Index","globe","which versions exist"],["solver","Resolver","gear","looks for a common choice"],["lock","Lock","lock","keeps the result"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Two libraries, one wish", h: "Why can the resolver not simply take the newest?", 
      p: ["postcard needs `mailer` and `reports`. Both of them need `render`, the library for templates. Today someone adds `reports` and gets an error message of eight lines: “Because mailer 3.0 depends on render>=2 and reports 1.4 depends on render<2, … we can conclude that your requirements are unsatisfiable.” Yesterday everything worked. Nobody has changed render. What does the machine want to tell us?",
          "In a Python environment there is exactly one version of each package, for `import render` can only find one. In JavaScript two versions can lie side by side in different folders, in Python they cannot. So somebody has to find one version for each package that suits all who need it. That is the job of the resolver. In this lesson you read its input, the version specifiers, then you watch it work, and in the end you know how to get out of a conflict."],
      c: ["key","One environment, one version per package. So all wishes have to agree."], on: ["wishes"], o: {"mem":{"l":"Two libraries, one wish","c":["mailer wants render>=2, reports wants render<2","no version fits both","a conflict, not a bug"],"hl":[2]}},
      f: [["wishes","mem","good","no version fits both"]], note: "import render   # which one? There can be only one", m: ["mailer wants render>=2, reports wants render<2","no version fits both","a conflict, not a bug"] },
    { tag: "CONCEPT", n: "The specifiers", h: "What does ~= mean?", 
      p: ["A wish is a name and conditions, separated by commas, and all of them must hold: `render>=2.1,<3,!=2.3.0`. `>=` and `<` are clear. `!=` leaves out one broken release. `==2.4.1` allows exactly one, `==2.4.*` everything that begins with 2.4. The most confusing one is `~=`, “compatible with”: `~=2.4` means `>=2.4` and `==2.*`, so below 3. But `~=2.4.1` means `>=2.4.1` and `==2.4.*`, so below 2.5. The last number given may grow, and nothing before it.",
          "One digit more makes the wish much narrower, and this is often not intended. Many teams therefore write `>=2.4,<3`, longer but without a riddle. If you come from npm or Poetry, you know `^2.4`. The standard does not have this sign; it stands for `>=2.4,<3`. Behind a semicolon a condition for the environment may follow: `colorama>=0.4; sys_platform == \"win32\"`. Elsewhere the wish does not exist."],
      c: ["key","`~=2.4` allows 2.9, `~=2.4.1` does not. The last number may grow."], on: ["wishes"], o: {"mem":{"l":"The specifiers","c":["~=2.4.1",">=2.4.1 and ==2.4.*","2.4.9 yes, 2.5 no"],"hl":[2]}},
      f: [["wishes","mem","good",">=2.4.1 and ==2.4.*"]], note: "\"render>=2.4,<3,!=2.6.0\"", m: ["~=2.4.1",">=2.4.1 and ==2.4.*","2.4.9 yes, 2.5 no"],
      table: [["Wish","Allows","Not"],["`>=2.4`","2.4, 2.9, 3.0","2.3"],["`~=2.4`","2.4, 2.9","3.0"],["`~=2.4.1`","2.4.1, 2.4.9","2.5"],["`==2.4.*`","2.4, 2.4.7","2.5"],["`!=2.6.0`","everything else","2.6.0"]] },
    { tag: "CONCEPT", n: "The order", h: "Is 1.10 newer than 1.9?", 
      p: ["Yes, for versions are not decimal numbers. `1.10` is one and ten. They are compared number by number, missing ones count as zero, so `1.0` and `1.0.0` are equal. Then come the additions, and their order is laid down: `1.0.dev1`, `1.0a1`, `1.0b2`, `1.0rc1`, then `1.0` itself, then `1.0.post1`. So a release candidate is before the release, and a post-release, for example with corrected metadata, after it.",
          "Pre-releases are skipped by installers, unless you ask for one, for instance with `>=2.0rc1`, or nothing else fits. An epoch, `1!1.0`, is a way out for projects that change from years to small numbers: everything with `1!` is newer than everything without. You will hardly ever see it. And never compare versions as text in your code, because `\"1.10\" < \"1.9\"` is true. For this there is `packaging.version.Version`, the library that pip itself uses."],
      c: ["key","dev, a, b, rc, the release, post. And number by number, not as text."], on: ["index"], o: {"mem":{"l":"The order","c":["\"1.10\" < \"1.9\" as text","compare number by number","1.10 is newer"],"hl":[2]}},
      f: [["index","mem","good","compare number by number"]], note: "1.0.dev1 < 1.0a1 < 1.0b2 < 1.0rc1 < 1.0 < 1.0.post1 < 1.1", m: ["\"1.10\" < \"1.9\" as text","compare number by number","1.10 is newer"] },
    { tag: "THEORY", n: "The search", h: "How does the resolver find a solution?", 
      p: ["It takes a wish, looks which versions fit, and tries the newest first. This version brings wishes of its own, which join the others. Then the next package. If at some point nothing fits any more, it was wrong before: it goes back, takes the next older version there and tries again. That is called backtracking. In the worst case the number of combinations explodes; the problem belongs to the difficult ones of computer science, it is NP-complete. In everyday life it is mostly solved in milliseconds.",
          "uv uses an algorithm called PubGrub. It remembers why something did not work: “mailer 3 and reports 1.4 never go together”. This sentence saves it from trying all combinations that contain both, and out of these sentences comes the error message. pip goes back too, but learns less from it. If it writes “This is taking longer than usual”, it loads one old version after the other to look at their metadata."],
      c: ["key","Try the newest, collect wishes, go back at a contradiction, and remember the reason."], on: ["solver"], o: {"mem":{"l":"The search","c":["mailer 3 brings render>=2","contradiction with reports, go back","mailer 2.9 brings render>=1"],"hl":[2]}},
      f: [["solver","mem","good","contradiction with reports, go back"]], note: "choose → collect wishes → conflict → learn → go back", m: ["mailer 3 brings render>=2","contradiction with reports, go back","mailer 2.9 brings render>=1"] },
    { tag: "CASE", n: "Step by step", h: "What happens with our two libraries?", 
      p: ["Wishes: `mailer>=2` and `reports`. First round: mailer 3.0, the newest. It wants `render>=2`. Then reports 1.4, it wants `render<2`. For render there would have to be a version that is at least 2 and below 2. None. So back. Is there another reports? 1.3 also wants `render<2`. 1.0 has no limit at all, since nobody thought about it at the time. The resolver could take that: an ancient version, only because it promises nothing.",
          "The other way: an older mailer. 2.9 wants `render>=1.5`, which fits with reports 1.4, and render becomes 1.9. Which solution comes out depends on which package is tried first; both are valid. That is why a result can surprise you: a very old version of something in the lock is nearly always a hint at a hidden conflict. The remedy is a lower bound: `reports>=1.4`. Then the ancient version is out of the question."],
      c: ["key","A strangely old version in the lock is a conflict that solved itself silently."], on: ["solver"], o: {"mem":{"l":"Step by step","c":["reports 1.0 promises nothing","the resolver takes it","wish reports>=1.4, then mailer 2.9"],"hl":[2]}},
      f: [["solver","mem","good","the resolver takes it"]], note: "uv tree --invert --package render", m: ["reports 1.0 promises nothing","the resolver takes it","wish reports>=1.4, then mailer 2.9"] },
    { tag: "PROBLEM", n: "Read the conflict", h: "What does the long message say?", 
      p: ["“Because mailer>=3.0 depends on render>=2 and reports>=1.3 depends on render<2, mailer>=3.0 and reports>=1.3 are incompatible. And because your project depends on mailer>=3.0 and reports>=1.3, your requirements are unsatisfiable.” Read it from the end: your project wants two things. From the beginning: both meet at a third one, render. Almost every conflict has this form, a triangle: two of yours, and one below them, over which they argue.",
          "Now you have an order of ways out. First: is there a newer version of the one that brakes, here reports? Second: can you loosen your own wish, does it have to be mailer 3? Third: is the limit in reports only caution? Then you may override it: `override-dependencies = [\"render>=2\"]` under `[tool.uv]`. With that you say: I know better, and you need a test for it. Fourth: replace one of them, or run it as a program of its own."],
      c: ["warn","An override silences the resolver, not the error. Test what you have forced."], bad: ["solver"], o: {"mem":{"l":"Read the conflict","c":["mailer 3 and reports 1.4 argue over render","newer reports? older mailer? override?","the cheapest way that you can test"],"hl":[2]}},
      f: [["solver","mem","bad","newer reports? older mailer? override?"]], note: "[tool.uv]   override-dependencies = [\"render>=2\"]", m: ["mailer 3 and reports 1.4 argue over render","newer reports? older mailer? override?","the cheapest way that you can test"],
      table: [["Way out","When"],["renew the one that brakes","always look first"],["loosen your own wish","the newest is not needed"],["override","the limit is only caution, and tests exist"],["replace or separate","nobody maintains it any more"]] },
    { tag: "TRADE-OFF", n: "Upper bounds", h: "Shall I write <3?", 
      p: ["render 3 may break my code, so `render>=2,<3`. Sounds careful. In an application it does no harm, there the lock decides anyway, and the limit only prevents that an upgrade jumps over a big release unnoticed. In a library it is different. Your limit applies to everybody who uses you. When render 3 comes, and it does not concern you at all, nobody can take postcard and render 3 together until you make a release. Our triangle came about in precisely this way.",
          "And you cannot take a limit back afterwards: old releases keep theirs. Whereas if a limit is missing, users can add it themselves in their project. So for libraries: a lower bound, honest and tested, and an upper one only when you know that it breaks, for instance because the new version is announced with this change, or after you have seen it. For packages that break often, below 1.0 for example, a limit can be right even so. It is a judgement, not a religion."],
      c: ["key","Applications may limit. Libraries limit only what they know to be broken."], on: ["wishes"], o: {"mem":{"l":"Upper bounds","c":["library with render<3, render 3 appears","every user is stuck","wait for your release"],"hl":[2]}},
      f: [["wishes","mem","good","every user is stuck"]], note: "application: render>=2,<3   ·   library: render>=2", m: ["library with render<3, render 3 appears","every user is stuck","wait for your release"] },
    { tag: "CONCEPT", n: "The lower bound", h: "Is >=2.0 true?", 
      p: ["You develop with the newest version, since uv takes it. In your file stands `render>=2.0`, for that is what you started with a year ago. Meanwhile you use a function that exists only since 2.4. Nobody notices it in your project. But a user who has another package that wants `render<2.4` gets 2.3 and an `AttributeError`. Your lower bound was a promise that nobody has checked.",
          "It can be checked: `uv run --resolution lowest-direct pytest` takes for your direct dependencies the lowest version allowed and runs the tests with it. If that fails, raise the bound. In the CI of a library this is a job beside the one with the newest versions, so both ends of the range are tested. `uv add` helps too: it writes the version current today as the lower bound. For an application that is right. In a library lower it on purpose if older ones work as well."],
      c: ["key","A lower bound is a promise. Test it with `lowest-direct`."], on: ["wishes"], o: {"mem":{"l":"The lower bound","c":[">=2.0, but render.stream() came with 2.4","tests with the lowest versions","red, so >=2.4"],"hl":[2]}},
      f: [["wishes","mem","good","tests with the lowest versions"]], note: "uv run --resolution lowest-direct pytest", m: [">=2.0, but render.stream() came with 2.4","tests with the lowest versions","red, so >=2.4"] },
    { tag: "CONCEPT", n: "The lock", h: "What exactly does a lock guarantee?", 
      p: ["The resolver depends on the day: tomorrow there is a new version, and the result is another one. A lock keeps the result: for each package the version, the source, and a SHA-256 hash of each file. Whoever installs from it does not resolve at all. They load exactly these files, and if a single byte is different, the installation stops. This gives you repeatability, and in addition protection if somebody exchanges a file on the way.",
          "What it does not guarantee: that the versions are good, that they are free of known weaknesses, or that the program behaves the same on another system, for the wheel for Linux contains other machine code than the one for Windows. And system libraries such as OpenSSL do not stand in it, nor does Python itself, only the allowed range. For these you need a container image. But within Python it is the strongest tool there is against “it works on my computer”."],
      c: ["key","The lock turns a search into a list. Same files, checked by hash."], on: ["lock"], o: {"mem":{"l":"The lock","c":["resolved on Monday, installed on Friday","the lock names file and hash","no search, no surprise"],"hl":[2]}},
      f: [["lock","mem","good","the lock names file and hash"]], note: "{ url = \"…/render-2.6-py3-none-any.whl\", hash = \"sha256:9f2c…\" }", m: ["resolved on Monday, installed on Friday","the lock names file and hash","no search, no surprise"] },
    { tag: "CONCEPT", n: "pylock.toml", h: "Why one more format?", v: "PEP 751", 
      p: ["Every tool had its own lock: `poetry.lock`, `pdm.lock`, `uv.lock`, `Pipfile.lock`, and `requirements.txt` with hashes. A platform that only wants to install had to know them all. PEP 751 has defined a common one since 2025: `pylock.toml`, or `pylock.name.toml` if there are several. It contains packages with versions, markers, files, sizes and hashes, and is made so that an installer can work through it from top to bottom without resolving.",
          "uv writes it with `uv export --format pylock.toml` and installs from it with `uv pip sync pylock.toml`. In pip `pip lock` writes one, and since version 26.1 `pip install -r pylock.toml` reads it; both are still marked as experimental at the end of 2026. uv continues to use `uv.lock` in the project, because it can do more, for example one lock for several workspace members with contradicting extras. So: your tool’s own lock for working, `pylock.toml` for handing over."],
      c: ["key","`uv.lock` for working in the project, `pylock.toml` for handing over to other tools."], on: ["lock"], o: {"mem":{"l":"pylock.toml","c":["a hosting service that does not know uv","uv export --format pylock.toml","any tool can install it"],"hl":[2]}},
      f: [["lock","mem","good","uv export --format pylock.toml"]], note: "uv export --format pylock.toml -o pylock.toml", m: ["a hosting service that does not know uv","uv export --format pylock.toml","any tool can install it"] },
    { tag: "PROBLEM", n: "Old habits", h: "What is wrong with pip install after pip install?", 
      p: ["`pip install mailer`, and a week later `pip install reports`. The second call sees what is there, but only satisfies the new wish. It may lower render to 1.9 although mailer needs 2. pip prints a red line about it, “incompatible”, and nevertheless ends with 0. In the log of the CI nobody reads it. The program breaks later, at a place that has nothing to do with reports. `pip check` finds such a state, and it belongs in every build without a lock.",
          "Similar: a `requirements.txt` made with `pip freeze`. You can no longer tell what was wished and what came along. Two years later nobody dares to throw out anything. If you have such a file, take the direct wishes out of it by hand, usually it is ten of eighty lines, put them into `pyproject.toml`, let uv resolve, and compare the result with the old file. What differs, you test. It is an afternoon, and it pays off for years."],
      c: ["warn","Always resolve all wishes together. One after the other gives broken environments."], bad: ["lock"], o: {"mem":{"l":"Old habits","c":["pip install mailer, later pip install reports","render is lowered, only a warning","pip check, or better a lock"],"hl":[2]}},
      f: [["lock","mem","bad","render is lowered, only a warning"]], note: "pip check   # mailer 3.0 has requirement render>=2, but you have render 1.9", m: ["pip install mailer, later pip install reports","render is lowered, only a warning","pip check, or better a lock"] },
    { tag: "INTERVIEW", n: "The conflict", h: "“Two packages want different versions. What do you do?”", 
      p: ["First explain why it is a problem at all: one environment, one version per package. Then go through the ways in order: who brings the wish, `uv tree --invert --package render`. Is there a newer version of the one that brakes? Can we loosen our own wish? Is the limit technical, or just caution? In that case an override with a test, and a pull request to the project. And if all that fails, separate it into a process of its own. Say that you would write down why the override is there, and when it can go.",
          "Follow-ups: “Should a library pin its versions?” No, ranges, and the lock is for developing. “What does `~=1.4.2` allow?” From 1.4.2 to below 1.5. “Why is resolving difficult?” Every choice brings new wishes, and one has to be able to go back; the general problem is NP-complete. “Is the newest version always chosen?” The newest that fits everything, and what is already in the lock takes precedence."],
      c: ["key","Who wants it, why, and what is the cheapest way out that can be tested?"], on: ["solver"], o: {"mem":{"l":"The conflict","c":["“mailer wants 2, reports wants below 2”","find, renew, loosen, override, separate","an order instead of trying around"],"hl":[2]}},
      f: [["solver","mem","good","find, renew, loosen, override, separate"]], note: "uv tree --invert --package render", m: ["“mailer wants 2, reports wants below 2”","find, renew, loosen, override, separate","an order instead of trying around"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["A wish is a range, and versions are compared number by number, with pre-releases before and post-releases after. The resolver takes the newest that fits, collects the wishes it brings along, and goes back at contradictions. A conflict is mostly a triangle, and the message names its three corners. A strangely old version is a silent conflict.",
          "Libraries give honest lower bounds and few upper ones, applications may limit, and the exact versions always stand in the lock, with hashes. `pylock.toml` is the common format for handing over. If you force something with an override, you write down why, and test it. In the next lesson we open the files that are installed in the end: wheels."],
      c: ["key","Ranges in the wish, exact versions in the lock, and a reason beside every exception."], on: ["lock"], o: {"mem":{"l":"The rules","c":["wishes of all packages","one common choice","kept in the lock with hashes"],"hl":[2]}},
      f: [["lock","mem","good","one common choice"]], note: "wish → resolve → lock → install", m: ["wishes of all packages","one common choice","kept in the lock with hashes"],
      table: [["Case","Do"],["library","`render>=2.4`, tested with the lowest"],["application","`render>=2.4,<3` and a lock"],["one broken release","`!=2.6.0`"],["conflict","renew, loosen, override with a test"],["very old version in the lock","set a lower bound, look for the conflict"],["installed without a lock","`pip check`"]] },
  ],
  code: { title: 'PYTHON', name: "versions.py", src: `# Order and conditions of versions, written after the specification (use \`packaging\` in real code)
import re

FORM = re.compile(r"(?:(\\d+)!)?(\\d+(?:\\.\\d+)*)(?:(a|b|rc)(\\d+))?(?:\\.post(\\d+))?(?:\\.dev(\\d+))?")
LOW, HIGH = (-1,), (9,)

def key(text):
    epoch, release, phase, n, post, dev = FORM.fullmatch(text).groups()
    numbers = [int(x) for x in release.split(".")]
    while numbers and numbers[-1] == 0:                       # 1.0 == 1.0.0
        numbers.pop()
    if phase:
        pre = ("a b rc".split().index(phase), int(n))
    else:
        pre = LOW if dev and not post else HIGH               # 1.0.dev1 comes before 1.0a1
    return int(epoch or 0), tuple(numbers), pre, int(post) if post else -1, int(dev) if dev else 10**9

def is_pre(v):
    return bool(re.search(r"a|b|rc|dev", v))

def fits(version, wish):
    for part in wish.split(","):
        op, limit = re.fullmatch(r"\\s*(~=|==|!=|>=|<=|<|>)\\s*(\\S+)\\s*", part).groups()
        v = key(version)
        if op == "~=":
            head = limit.split(".")[:-1]
            ok = v >= key(limit) and version.split(".")[:len(head)] == head
        elif limit.endswith(".*"):
            head = limit[:-2].split(".")
            ok = (version.split(".")[:len(head)] == head) == (op == "==")
        else:
            k = key(limit)
            ok = {"==": v == k, "!=": v != k, ">=": v >= k, "<=": v <= k, "<": v < k, ">": v > k}[op]
        if not ok:
            return False
    return not is_pre(version) or is_pre(wish)

mixed = ["1.10", "1.0.post1", "1.0rc1", "1.9", "1.0", "1.0.dev1", "1!0.1", "1.0b2", "1.0a1"]
print("order:", " < ".join(sorted(mixed, key=key)))
print("as text:", sorted(["1.10", "1.9"]), "| 1.0 == 1.0.0:", key("1.0") == key("1.0.0"))
have = ["2.3", "2.4", "2.4.1", "2.4.9", "2.6.0", "2.9", "3.0rc1", "3.0"]
for wish in (">=2.4", "~=2.4", "~=2.4.1", "==2.4.*", ">=2.4,<3,!=2.6.0", ">=3.0rc1"):
    print(f"{wish:18}", [v for v in have if fits(v, wish)])`, out: `order: 1.0.dev1 < 1.0a1 < 1.0b2 < 1.0rc1 < 1.0 < 1.0.post1 < 1.9 < 1.10 < 1!0.1
as text: ['1.10', '1.9'] | 1.0 == 1.0.0: True
>=2.4              ['2.4', '2.4.1', '2.4.9', '2.6.0', '2.9', '3.0']
~=2.4              ['2.4', '2.4.1', '2.4.9', '2.6.0', '2.9']
~=2.4.1            ['2.4.1', '2.4.9']
==2.4.*            ['2.4', '2.4.1', '2.4.9']
>=2.4,<3,!=2.6.0   ['2.4', '2.4.1', '2.4.9', '2.9']
>=3.0rc1           ['3.0rc1', '3.0']
` },
  codes: [{ title: 'PYTHON', name: "resolver.py", src: `# A small resolver: newest first, collect wishes, go back at a contradiction
INDEX = {                                   # name: {version: wishes}, a wish is (name, from, below)
    "mailer": {30: [("render", 20, 99)], 29: [("render", 15, 99)]},
    "reports": {14: [("render", 0, 20)], 13: [("render", 0, 20)], 10: [("render", 0, 99)]},
    "render": {n: [] for n in (15, 19, 20, 26)},
}

def resolve(wishes, *, trace=False):
    tried = 0
    def solve(todo, chosen, depth):
        nonlocal tried
        if not todo:
            return chosen
        (name, low, below), *rest = todo
        if name in chosen:
            return solve(rest, chosen, depth) if low <= chosen[name] < below else None
        for version in sorted(INDEX[name], reverse=True):
            if low <= version < below:
                tried += 1
                if trace:
                    print("  " * depth + f"try {name} {version / 10}")
                found = solve(rest + INDEX[name][version], chosen | {name: version}, depth + 1)
                if found:
                    return found
        if trace:
            print("  " * depth + f"no {name} fits, back")
        return None
    return solve(wishes, {}, 0), tried

def show(result):
    chosen, tried = result
    print("=>", {n: v / 10 for n, v in chosen.items()} if chosen else "unsatisfiable", f"({tried} tries)\\n")

ANY = (0, 99)
print("mailer, reports:")
show(resolve([("mailer", *ANY), ("reports", *ANY)], trace=True))       # finds the ancient reports 1.0
print("with reports>=1.4:")
show(resolve([("mailer", *ANY), ("reports", 14, 99)], trace=True))
print("with mailer>=3 as well:")
show(resolve([("mailer", 30, 99), ("reports", 14, 99)]))

# why? look for the packages that both of our wishes bring along
wants = {}
for name, version in (("mailer", 30), ("reports", 14)):
    for dep, low, below in INDEX[name][version]:
        wants.setdefault(dep, []).append(f"{name} {version / 10} wants {dep} >={low / 10},<{below / 10}")
print("\\n".join(wants["render"]))`, out: `mailer, reports:
try mailer 3.0
  try reports 1.4
    try render 2.6
    try render 2.0
    no render fits, back
  try reports 1.3
    try render 2.6
    try render 2.0
    no render fits, back
  try reports 1.0
    try render 2.6
=> {'mailer': 3.0, 'reports': 1.0, 'render': 2.6} (9 tries)

with reports>=1.4:
try mailer 3.0
  try reports 1.4
    try render 2.6
    try render 2.0
    no render fits, back
  no reports fits, back
try mailer 2.9
  try reports 1.4
    try render 2.6
    try render 2.0
    try render 1.9
=> {'mailer': 2.9, 'reports': 1.4, 'render': 1.9} (9 tries)

with mailer>=3 as well:
=> unsatisfiable (4 tries)

mailer 3.0 wants render >=2.0,<9.9
reports 1.4 wants render >=0.0,<2.0
` }],
  quiz: [["What does `~=2.4.1` allow?",["Everything from 2.4.1 to below 3","Everything from 2.4.1 to below 2.5","Only 2.4.1"],1,"The last number given may grow, nothing before it."],["Why is `render<3` in a library a problem?",["The syntax is not allowed","It makes resolving slow","All users are held back, even if render 3 works"],2,"And old releases keep the limit for ever."],["A very old version of a package suddenly stands in the lock. What does it suggest?",["A hidden conflict that the resolver has got around","The index is broken","The lock was not renewed"],0,"Old releases often have no limits. Set a lower bound and look for the conflict."]],
  cheat: ["Order: `1.0.dev1 < 1.0a1 < 1.0b2 < 1.0rc1 < 1.0 < 1.0.post1 < 1.1`; `1.9 < 1.10`; `1.0 == 1.0.0`.","`~=2.4` = `>=2.4,==2.*` · `~=2.4.1` = `>=2.4.1,==2.4.*` · `!=2.6.0` leaves one out.","Marker: `colorama; sys_platform == \"win32\"`. Compare in code with `packaging.version.Version`.","Resolver: newest first, collect wishes, at a contradiction back; one version per package.","Conflict: `uv tree --invert --package x`; renew, loosen, `override-dependencies` + test, separate.","Library: honest lower bound (`--resolution lowest-direct`), upper bound only for known breaks.","Lock: exact versions, sources, hashes; `pylock.toml` (PEP 751) for handing over.","Without a lock: install all wishes in one call, then `pip check`."],
}),
/* == end dependency-resolution == */
/* == publishing-versioning == */
'publishing-versioning': lesson({
  min: 30,
  learn: ["Choose between SemVer and CalVer and say what a number promises","Recognise which changes break users","Remove something in steps, with a warning","Write a changelog that people read","Publish from CI without a stored password: trusted publishing","Repair a broken release, and use a private index safely"],
  met: ["Input", "Operation", "Result"],
  boxes: [["number","Version","doc","a promise"],["log","Changelog","layers","what changed for you"],["ci","CI","gear","builds, tests, publishes"],["pypi","Index","globe","PyPI or your own"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "A small fix", h: "Why did 1.4.1 break three companies?", 
      p: ["postcard 1.4.0 is out, 1.4.1 follows on Friday evening: “small clean-up”. In it `send(to, text)` was renamed to `send(recipient, text)`, because it reads better. On Monday there are eleven issues. Three companies call `send(to=\"ann@example.org\", …)`, and their services installed 1.4.1 automatically, since it was only the last digit. The author deletes the release, whereupon two further builds break, which had it in their lock.",
          "Three mistakes: a number that promised something false, a change that nobody had announced, and a repair that made it worse. Besides, it was uploaded from a laptop with a token that has been lying in a file for two years. In this lesson we do it differently: what the number says, how one takes something away without breaking anything, how the release gets to PyPI from CI, and what to do when it goes wrong all the same."],
      c: ["key","A version number is a promise. Users act on it automatically."], on: ["number"], o: {"mem":{"l":"A small fix","c":["send(to=…) renamed in 1.4.1","installed automatically everywhere","TypeError on Monday"],"hl":[2]}},
      f: [["number","mem","good","installed automatically everywhere"]], note: "TypeError: send() got an unexpected keyword argument 'to'", m: ["send(to=…) renamed in 1.4.1","installed automatically everywhere","TypeError on Monday"] },
    { tag: "CONCEPT", n: "SemVer", h: "What do the three numbers say?", 
      p: ["Semantic Versioning: MAJOR.MINOR.PATCH. PATCH goes up when only something was repaired, 1.4.0 to 1.4.1. MINOR when something was added and everything old still works, 1.4 to 1.5. MAJOR when something breaks, 1.x to 2.0. When a number goes up, the ones behind it go back to zero. Below 1.0 nothing is promised yet: 0.4 to 0.5 may break things. Whoever has users has a public interface, so then 1.0 is due.",
          "SemVer is a message from people to people, no guarantee. The machine does not check it, and even a bug fix breaks someone who relied on the bug. With enough users everything visible is used by somebody, this is known as Hyrum’s law. So decide what is public: what stands in the documentation and has no underscore. For these things the promise applies, and for these things you test it. For everything else you state that it can change."],
      c: ["key","PATCH repairs, MINOR adds, MAJOR breaks. For what is public."], on: ["number"], o: {"mem":{"l":"SemVer","c":["a new parameter with a default","nothing old breaks","1.4.1 becomes 1.5.0"],"hl":[2]}},
      f: [["number","mem","good","nothing old breaks"]], note: "1.4.1 → 1.4.2 repair · 1.5.0 addition · 2.0.0 break", m: ["a new parameter with a default","nothing old breaks","1.4.1 becomes 1.5.0"],
      table: [["Change","Number"],["bug repaired","PATCH"],["new function, new optional parameter","MINOR"],["something marked as deprecated","MINOR"],["parameter renamed, function removed","MAJOR"],["Python 3.11 no longer supported","mostly MINOR, `requires-python` protects"]] },
    { tag: "PROBLEM", n: "Does this break?", h: "Which changes hurt without looking like it?", 
      p: ["Removing a function, everyone sees that. The quiet ones are worse. A parameter renamed: breaks everybody who passes it by name. A new parameter without a default. The order of parameters changed. A function that returned a list and now returns a generator: `len()` fails, and the second loop is empty. A different exception: the `except KeyError` of the users no longer catches. A dict that has one key less. `print` where there was silence, and someone was reading the output.",
          "Python helps you to keep parts open. `def send(to, text, /)` makes the names private, they can be renamed. `def send(to, text, *, retry=3)` forces users to name `retry`, so you may add others and change the order. So for new functions set the star after the second parameter. A tool such as griffe compares the signatures of two releases and reports breaks, a good step in CI. It does not see changes in behaviour, though. For that you have tests, and the tests of the last release."],
      c: ["warn","Public are also names of parameters, types of results, and exceptions."], bad: ["number"], o: {"mem":{"l":"Does this break?","c":["def send(to, text) → send(recipient, text)","positional calls work, named ones do not","a break, so MAJOR"],"hl":[2]}},
      f: [["number","mem","bad","positional calls work, named ones do not"]], note: "def send(to, text, /, *, retry=3): …", m: ["def send(to, text) → send(recipient, text)","positional calls work, named ones do not","a break, so MAJOR"] },
    { tag: "SOLUTION", n: "Take away in steps", h: "How do I get rid of an old name?", 
      p: ["In three releases instead of one. In 1.5 the new name comes, the old one still works and calls the new one, with a `DeprecationWarning`: “`to` is deprecated since 1.5, use `recipient`. Will be removed in 2.0.” The message names the replacement and the date, otherwise it only annoys. In 1.6 all is as before, users have time. In 2.0 the old one disappears. Everyone who read the warning notices nothing on this day.",
          "Python hides DeprecationWarnings by default, except in `__main__`, but pytest shows them. So they reach the developers and not the customers. Set `stacklevel=2`, so that the warning points to the line of the caller and not to yours. Since 3.13 there is a decorator for whole functions and classes: `@warnings.deprecated(\"use send_mail\")`. Type checkers understand it too and strike the call through in the editor. In your own project `-W error::DeprecationWarning` in the tests is sensible, then you hear about the changes of others early."],
      c: ["key","First the new one, then the warning with replacement and date, then the removal."], on: ["number"], o: {"mem":{"l":"Take away in steps","c":["send(to=…) in 1.5","works and warns, pointing to the caller’s line","removed in 2.0, nobody is surprised"],"hl":[2]}},
      f: [["number","mem","good","works and warns, pointing to the caller’s line"]], note: "warnings.warn(\"`to` is deprecated since 1.5, use `recipient`\", DeprecationWarning, stacklevel=2)", m: ["send(to=…) in 1.5","works and warns, pointing to the caller’s line","removed in 2.0, nobody is surprised"] },
    { tag: "TRADE-OFF", n: "CalVer", h: "And what if the number is a date?", 
      p: ["Some projects count by date: Ubuntu 26.04, pip 26.3, Black 26.1. That is called CalVer. The number says how old something is, and promises nothing about breaks. It fits for things in which every release changes something for somebody: tools, data such as time zones, `certifi`, and applications which nobody imports. Nobody has to argue whether something is “major”, and it is clear when a release is so old that it should be renewed.",
          "For a library that others import SemVer is more useful, since the question of the users is: may I renew without looking? Internal services need neither: there the Git commit or a counting number is enough. Whatever you choose, write it into the README, and do not change it lightly, since from 2026.1 there is no way back to 3.0 without an epoch. Python itself is neither: 3.14 to 3.15 may remove things that were deprecated for years."],
      c: ["key","SemVer answers “does it break?”, CalVer answers “how old is it?”."], on: ["number"], o: {"mem":{"l":"CalVer","c":["certifi, a list of certificates","nothing in it can “break”","2026.11.2 says how fresh it is"],"hl":[2]}},
      f: [["number","mem","good","nothing in it can “break”"]], note: "26.3.1 = third release in 2026, first repair", m: ["certifi, a list of certificates","nothing in it can “break”","2026.11.2 says how fresh it is"],
      table: [["Project","Scheme"],["library","SemVer"],["command-line tool, data","CalVer or SemVer"],["application for customers","CalVer"],["internal service","commit or counter"]] },
    { tag: "CONCEPT", n: "The changelog", h: "What do users want to know?", 
      p: ["Not `git log`. “fix tests”, “wip”, “Merge branch” help nobody. A changelog is written for the person who asks: should I renew, and what do I have to do? Under each version with a date stand a few headings: Added, Changed, Deprecated, Removed, Fixed, Security. That is the format of keepachangelog.com. Each line says what changed for the user: “`send` retries three times with timeouts (#214)”, not “refactored retry logic”. Breaks stand at the top, with an example before and after.",
          "The best moment is the pull request: whoever makes the change writes the sentence. So that not everybody changes the same file, tools such as towncrier or scriv collect small files, one for each change, and put them together at release. Others derive number and text from commit messages in a fixed form, `feat:`, `fix:`, `feat!:`, known as Conventional Commits. That is convenient, but the text is only as good as the messages."],
      c: ["key","Written for users: what changes for you, and what do you have to do?"], on: ["log"], o: {"mem":{"l":"The changelog","c":["“refactored retry logic”","what does the user notice?","“send() now retries timeouts three times”"],"hl":[2]}},
      f: [["log","mem","good","what does the user notice?"]], note: "## 1.5.0 – 2026-12-26 / ### Deprecated / - `to` in `send()`: use `recipient`", m: ["“refactored retry logic”","what does the user notice?","“send() now retries timeouts three times”"] },
    { tag: "CONCEPT", n: "Trusted publishing", h: "How do I upload without a password?", 
      p: ["The old way: create an API token on PyPI, put it into the secrets of the CI. It is valid until someone deletes it, and whoever steals it can publish in your name from anywhere. Trusted publishing does without it. On PyPI you enter once: project postcard trusts the repository `ann/postcard`, workflow `release.yml`, environment `pypi`. When this workflow runs, GitHub gives it a signed identity card, an OIDC token. PyPI checks it and hands out a token that is valid for 15 minutes.",
          "So there is nothing that could be stolen from a drawer. In the workflow the job needs the right `id-token: write`, otherwise it gets no card. It is offered for GitHub Actions, GitLab CI/CD, Google Cloud and ActiveState. For a project that does not exist yet you create a “pending publisher”. But note: this does not reserve the name. As a bonus, with the official GitHub action signed attestations are made, more about that in the last lesson of this module."],
      c: ["key","No stored secret. The CI proves who it is and gets a token for minutes."], on: ["ci"], o: {"mem":{"l":"Trusted publishing","c":["workflow release.yml in ann/postcard","signed identity, checked by PyPI","a token for 15 minutes"],"hl":[2]}},
      f: [["ci","mem","good","signed identity, checked by PyPI"]], note: "permissions: { id-token: write }   environment: pypi", m: ["workflow release.yml in ann/postcard","signed identity, checked by PyPI","a token for 15 minutes"] },
    { tag: "CASE", n: "The release workflow", h: "What happens between tag and PyPI?", 
      p: ["A tag `v1.5.0` starts it. First job: check out, tests, does the tag fit the version in `pyproject.toml`? Then `uv build`, list the wheel, install it in an empty environment and test that. The two files are stored as an artefact. Second job: only it has the right `id-token: write` and the environment `pypi`. It loads the artefact and publishes, `uv publish` or `pypa/gh-action-pypi-publish`. It builds nothing and runs no foreign code.",
          "This separation is the point: tests and build install dozens of foreign packages, and if one of them is malicious, it must not run in the job that is allowed to publish. For the environment you can demand that a person agrees. Fix the actions to a commit, not to a tag that can be moved. Beginners first send to test.pypi.org, a playground with the same rules. And who publishes in this way never needs an upload from a laptop again."],
      c: ["key","Build in one job, publish in another. Only the second has the right."], on: ["ci"], o: {"mem":{"l":"The release workflow","c":["tag v1.5.0","test, build, test the wheel, then publish the same files","nobody uploads from a laptop"],"hl":[2]}},
      f: [["ci","mem","good","test, build, test the wheel, then publish the same files"]], note: "git tag v1.5.0 && git push origin v1.5.0", m: ["tag v1.5.0","test, build, test the wheel, then publish the same files","nobody uploads from a laptop"] },
    { tag: "CONCEPT", n: "The release candidate", h: "How do others test before it counts?", 
      p: ["For a big release your own tests are not enough, since you do not know what your users do. So first publish `2.0.0rc1`, a release candidate. It lies on PyPI like any other version, but installers skip it, unless somebody asks for it: `uv add \"postcard>=2.0.0rc1\"` or `pip install --pre postcard`. Nobody gets it by accident. Announce it, with the question: please run your tests against it, we wait two weeks.",
          "If a mistake is found, `2.0.0rc2` follows. If nothing is found, you publish the same state as `2.0.0`, without “just quickly” adding something. Before that come alphas and betas, `a1` and `b1`, when the interface is still moving. And the other way round, too: test your project in CI once a week with the pre-releases of your most important dependencies, `uv lock --prerelease allow`. Then you hear of a break weeks before it reaches your users, and can still say something."],
      c: ["key","`2.0.0rc1` is visible for those who ask, and invisible for everybody else."], on: ["pypi"], o: {"mem":{"l":"The release candidate","c":["2.0 is a big change","2.0.0rc1, two weeks of testing by users","the mistake is found before it counts"],"hl":[2]}},
      f: [["pypi","mem","good","2.0.0rc1, two weeks of testing by users"]], note: "2.0.0a1 < 2.0.0b1 < 2.0.0rc1 < 2.0.0", m: ["2.0 is a big change","2.0.0rc1, two weeks of testing by users","the mistake is found before it counts"] },
    { tag: "PROBLEM", n: "The broken release", h: "1.4.1 is broken. Delete it?", 
      p: ["No. Deleting breaks everybody who has 1.4.1 in the lock, since the file is gone. In addition PyPI never accepts the same file name twice, so there is no way to exchange it, and that is good: otherwise content could change under a fixed number. The right tool is yank, a button in the project’s administration. A yanked release is skipped by installers, unless somebody asks exactly for it with `==1.4.1`. New users get 1.4.0, existing locks keep working.",
          "Then repair forward: 1.4.2 with the old parameter name back, and a sentence in the changelog. Give a reason when yanking, users see it as a warning. When do you delete anyway? When a password or private data are in the file. But then assume that they have been read, mirrors copied them minutes ago: first make the secret worthless, then delete. A release cannot be called back, only replaced."],
      c: ["warn","Do not delete, yank. And repair with a new number."], bad: ["pypi"], o: {"mem":{"l":"The broken release","c":["1.4.1 broken","yank with a reason, release 1.4.2","locks still work, new users are safe"],"hl":[2]}},
      f: [["pypi","mem","bad","yank with a reason, release 1.4.2"]], note: "1.4.1 yanked: “renames a parameter of send() by mistake, use 1.4.2”", m: ["1.4.1 broken","yank with a reason, release 1.4.2","locks still work, new users are safe"] },
    { tag: "PROBLEM", n: "A private index", h: "How do I share packages within the company?", 
      p: ["Often a Git address is enough: `uv add git+ssh://git@example.org/team/render --tag v1.2`. With several teams an index of your own is worthwhile: a service such as Artifactory, the registry in GitLab, Google’s or Amazon’s, or simply a folder with wheels. Now there is a trap which has hit large firms: dependency confusion. Your package is called `postcard-internal`, and somebody registers this name on PyPI, version 99.0. pip with `--extra-index-url` looks at both and takes the higher number. The foreign code runs in your CI.",
          "uv is more careful here: it takes the first index that knows the name, and does not look any further. Better still, you say it explicitly: an index with `explicit = true`, and under `[tool.uv.sources]` which package comes from it. With pip use only one single index that passes PyPI on, `--index-url` instead of `--extra-index-url`. And set the classifier `Private :: Do Not Upload`, so that nobody publishes internal code by mistake."],
      c: ["warn","`--extra-index-url` is no order of precedence. The higher version wins, wherever it comes from."], bad: ["pypi"], o: {"mem":{"l":"A private index","c":["postcard-internal 1.2 inside, 99.0 on PyPI","pip takes 99.0","bind the name to one index"],"hl":[2]}},
      f: [["pypi","mem","bad","pip takes 99.0"]], note: "[tool.uv.sources]   postcard-internal = { index = \"company\" }", m: ["postcard-internal 1.2 inside, 99.0 on PyPI","pip takes 99.0","bind the name to one index"] },
    { tag: "INTERVIEW", n: "Your release", h: "“How do you release a new version?”", 
      p: ["Tell a complete round: in the pull request a line for the changelog and tests. Decide on the number: does anything public break? Raise the version, tag. CI tests, builds once, tests the wheel, publishes by trusted publishing from a separate job. Then check: install in an empty environment from PyPI. And if it goes wrong: yank and repair forward. That is one minute, and it shows that you have done it.",
          "Follow-ups: “How do you remove a function?” New one, warning with replacement, removal in the next major. “Is dropping Python 3.11 a major change?” Many projects say no, since `requires-python` leaves users of 3.11 on the old release. “Why no API token?” It lives long and works anywhere. “What is dependency confusion?” The same name inside and outside, and the higher number wins. “SemVer or CalVer?” Who asks “does it break?” needs SemVer."],
      c: ["key","Changelog, number, tag, build once, publish without a secret, repair forward."], on: ["ci"], o: {"mem":{"l":"Your release","c":["“And if the release is broken?”","yank, not delete, then 1.4.2","locks keep working"],"hl":[2]}},
      f: [["ci","mem","good","yank, not delete, then 1.4.2"]], note: "tag → test → build → test the wheel → publish → check", m: ["“And if the release is broken?”","yank, not delete, then 1.4.2","locks keep working"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["The number is a promise to people who renew without looking. PATCH repairs, MINOR adds, MAJOR breaks, and public are also parameter names, result types and exceptions. If you are not sure whether something breaks, then for somebody it does. Take things away in steps: new, warning with a replacement and a date, then removal. The changelog says what users notice and have to do.",
          "Publish from CI, with a job that builds and another that is allowed to publish, and without a stored password. A release cannot be exchanged: yank it and repair forward. Bind internal names to your own index. What if your company has not one package but thirty that belong together? That is the next lesson: workspaces and monorepos."],
      c: ["key","Promise honestly, warn early, publish without secrets, repair forward."], on: ["pypi"], o: {"mem":{"l":"The rules","c":["change","number, changelog, tag","users renew without fear"],"hl":[2]}},
      f: [["pypi","mem","good","number, changelog, tag"]], note: "PATCH · MINOR · MAJOR — yank, never replace", m: ["change","number, changelog, tag","users renew without fear"],
      table: [["Situation","Do"],["rename a parameter","accept both, warn, remove in MAJOR"],["broken release","yank with a reason, next PATCH"],["secret in the package","make it worthless first, then delete"],["upload","trusted publishing, a job of its own"],["internal package","explicit index, `Private :: Do Not Upload`"]] },
  ],
  code: { title: 'PYTHON', name: "what_breaks.py", src: `# Compare two releases of a module and propose the next number
import inspect
import types

OLD = '''
def send(to, text, retry=3): ...
def archive(day): ...
def count(folder, *, deep=False): ...
def _connect(host): ...
'''
NEW = '''
def send(recipient, text, retry=3): ...
def count(folder, *, deep=False, limit=None): ...
def preview(text): ...
def _connect(host, port): ...
'''
def public(source):
    module = types.ModuleType("m")
    exec(source, module.__dict__)
    return {n: inspect.signature(f) for n, f in vars(module).items() if inspect.isfunction(f) and n[0] != "_"}

def breaks(old, new):
    P = inspect.Parameter
    a, b = old.parameters, new.parameters
    for name in a:
        if name not in b and a[name].kind != P.POSITIONAL_ONLY:
            yield f"parameter {name!r} is gone: calls by name fail"
    for name, p in b.items():
        if name not in a and p.default is P.empty and p.kind not in (P.VAR_POSITIONAL, P.VAR_KEYWORD):
            yield f"new parameter {name!r} has no default"
    order = lambda s: [n for n, p in s.items() if p.kind == P.POSITIONAL_OR_KEYWORD]
    common = [n for n in order(a) if n in order(b)]
    if common != [n for n in order(b) if n in order(a)]:
        yield "the order has changed"

def compare(old, new):
    major = [f"{n}() was removed" for n in old if n not in new]
    for name in old.keys() & new.keys():
        major += [f"{name}(): {why}" for why in breaks(old[name], new[name])]
    minor = [f"{n}() is new" for n in new if n not in old]
    minor += [f"{n}() has more options" for n in old if n in new and str(old[n]) != str(new[n])
              and not list(breaks(old[n], new[n]))]
    return major, minor

def bump(version, major, minor):
    a, b, c = map(int, version.split("."))
    return f"{a + 1}.0.0" if major else f"{a}.{b + 1}.0" if minor else f"{a}.{b}.{c + 1}"

major, minor = compare(public(OLD), public(NEW))
print("breaks:", *major, sep="\\n  ")
print("added:", *minor, sep="\\n  ")
print("1.4.0 ->", bump("1.4.0", major, minor), "and not 1.4.1")`, out: `breaks:
  archive() was removed
  send(): parameter 'to' is gone: calls by name fail
  send(): new parameter 'recipient' has no default
added:
  preview() is new
  count() has more options
1.4.0 -> 2.0.0 and not 1.4.1
` },
  codes: [{ title: 'PYTHON', name: "rename_gently.py", src: `# Rename a parameter without breaking anybody: accept both, warn, remove later
import functools
import warnings

def renamed(old, new, *, since, removed):
    def decorate(function):
        @functools.wraps(function)
        def wrapper(*args, **kwargs):
            if old in kwargs:
                if new in kwargs:
                    raise TypeError(f"{function.__name__}() got both {old!r} and {new!r}")
                warnings.warn(f"{old!r} is deprecated since {since}, use {new!r}; it goes in {removed}",
                              DeprecationWarning, stacklevel=2)
                kwargs[new] = kwargs.pop(old)
            return function(*args, **kwargs)
        return wrapper
    return decorate

@renamed("to", "recipient", since="1.5", removed="2.0")
def send(recipient, text):
    return f"{text} -> {recipient}"

def users_code():
    print(send("ann@example.org", "Hi"))
    print(send(recipient="bob@example.org", text="Hi"))
    print(send(to="cem@example.org", text="Hi"))             # the old way still works

with warnings.catch_warnings(record=True) as seen:
    warnings.simplefilter("always")
    users_code()
for w in seen:
    print(f"{w.category.__name__}: {w.message}")

with warnings.catch_warnings():
    warnings.simplefilter("error")                          # what careful users do in their tests
    try:
        send(to="cem@example.org", text="Hi")
    except DeprecationWarning:
        print("in the tests of the user: an error, long before 2.0")`, out: `Hi -> ann@example.org
Hi -> bob@example.org
Hi -> cem@example.org
DeprecationWarning: 'to' is deprecated since 1.5, use 'recipient'; it goes in 2.0
in the tests of the user: an error, long before 2.0
` }, { title: 'PYTHON', name: "release.yml", norun: true, src: `# shown only: publish from GitHub Actions without a stored password
name: release
on:
  push:
    tags: ["v*"]
permissions: {}
jobs:
  build:
    runs-on: ubuntu-latest
    permissions: { contents: read }
    steps:
      - uses: actions/checkout@<commit>        # fixed to a commit, not to a movable tag
      - uses: astral-sh/setup-uv@<commit>
      - run: uv sync --locked && uv run pytest -q
      - run: uv build
      - run: uv run --isolated --no-project --with dist/*.whl python -c "import postcard"
      - uses: actions/upload-artifact@<commit>
        with: { name: dist, path: dist/ }
  publish:
    needs: build
    runs-on: ubuntu-latest
    environment: pypi                          # a person can be asked to agree here
    permissions: { id-token: write }           # only this job may show its identity
    steps:
      - uses: actions/download-artifact@<commit>
        with: { name: dist, path: dist/ }
      - uses: pypa/gh-action-pypi-publish@<commit>` }],
  quiz: [["You rename a parameter that users may pass by name. Which number goes up?",["PATCH","MINOR","MAJOR"],2,"Calls with the old name fail. Or accept both and warn first."],["Release 1.4.1 is broken. What do you do?",["Yank it and publish 1.4.2","Delete it and upload 1.4.1 again","Nothing, users will notice"],0,"PyPI never accepts the same file name twice, and deleting breaks locks."],["What is the advantage of trusted publishing?",["Uploads are faster","No long-lived secret that could be stolen","PyPI tests the package"],1,"The CI proves its identity and gets a token for a few minutes."]],
  cheat: ["SemVer: PATCH repairs · MINOR adds or deprecates · MAJOR breaks; below 1.0 nothing is promised.","Breaks quietly: parameter names and order, result types, exceptions, missing keys.","Keep open: `def f(a, b, /, *, option=1)`.","Removal: new one → `DeprecationWarning` with replacement, date, `stacklevel=2` → MAJOR.","Changelog: what do users notice, what must they do? Added, Changed, Deprecated, Removed, Fixed, Security.","Trusted publishing: `id-token: write`, own job, own environment, no stored token.","Broken: yank and repair forward; a file name can never be used twice.","Private index: `explicit = true` + `[tool.uv.sources]`; never `--extra-index-url` for internal names."],
}),
/* == end publishing-versioning == */
/* == monorepo-workspaces == */
'monorepo-workspaces': lesson({
  min: 28,
  learn: ["Judge when several packages belong in one repository","Set up a uv workspace with members and one common lock","Avoid the trap of dependencies that are there by accident","Draw boundaries between packages and check them with import-linter","Test only what a change can affect","Say when a workspace is the wrong choice"],
  met: ["Input", "Operation", "Result"],
  boxes: [["apps","Applications","globe","api, worker"],["libs","Shared libraries","layers","render, models"],["lock","One lock","lock","for all members"],["rules","Boundaries","shield","who may import whom"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Four repositories", h: "Why does one change need four pull requests?", 
      p: ["postcard has become a company. There are the repositories `api`, `worker`, `render` and `models`, each with its own version, its own CI and its own lock. Today a field is to be added to the class `Letter`. That means: change `models`, release 3.2, raise the version in `render`, release, raise both in `api` and `worker`, deploy. Four pull requests, two releases, half a day. And in between `worker` runs with the old field and `api` with the new one.",
          "These four are never used by anybody else, and they nearly always change together. Then they can live together: one repository, four packages, one lock. The change becomes a single pull request that is tested as a whole. That is called a monorepo, and uv supports it with workspaces. But living together needs rules, otherwise after a year everything imports everything. We take both in this lesson."],
      c: ["key","What always changes together should be able to change in one commit."], on: ["libs"], o: {"mem":{"l":"Four repositories","c":["a field in models","four pull requests and two releases","one commit in one repository"],"hl":[2]}},
      f: [["libs","mem","good","four pull requests and two releases"]], note: "api → render → models   ·   worker → render → models", m: ["a field in models","four pull requests and two releases","one commit in one repository"] },
    { tag: "CONCEPT", n: "A workspace", h: "How do I tell uv that they belong together?", 
      p: ["At the top lies a `pyproject.toml` with `[tool.uv.workspace]` and `members = [\"apps/*\", \"libs/*\"]`. Each folder that matches is a member and has a `pyproject.toml` of its own, with a name, dependencies and a `src` folder. So every member remains a complete package that could be built and published alone. `exclude` takes folders out again. The top one may itself be a package or only hold things together.",
          "There is exactly one `uv.lock` and one `.venv`, both at the top. All members are resolved together, so in the whole workspace there is one version of httpx, not four. That is the biggest gain and at the same time the condition: whoever cannot agree on one version does not fit in. The same goes for Python: `requires-python` of the workspace is the intersection of all members, so the strictest one counts for everybody."],
      c: ["key","Many packages, one lock, one environment."], on: ["lock"], o: {"mem":{"l":"A workspace","c":["members = [\"apps/*\", \"libs/*\"]","resolve all together","one version of httpx for everybody"],"hl":[2]}},
      f: [["lock","mem","good","resolve all together"]], note: "[tool.uv.workspace]   members = [\"apps/*\", \"libs/*\"]", m: ["members = [\"apps/*\", \"libs/*\"]","resolve all together","one version of httpx for everybody"] },
    { tag: "CONCEPT", n: "Members use each other", h: "How does api get the neighbour render?", 
      p: ["In two lines at two places. In `apps/api/pyproject.toml` stands `dependencies = [\"render\"]`, as for every other package. And under `[tool.uv.sources]` the note where it comes from: `render = { workspace = true }`. The first is the standard and gets into the wheel. The second is only for uv and says: do not look on PyPI, take the neighbour. Without this line uv reports an error, and that is good, since otherwise a foreign package with the same name might come.",
          "Neighbours are installed as editable. If you change a line in `libs/render`, the api sees it at its next start, without a release and without installing. `uv add --package api render` writes both lines for you. And if you do publish `render` one day, its users get the normal dependency on `models` with a version, and for that you have to state a sensible bound: a bare name without a version says nothing outside the workspace."],
      c: ["key","`dependencies` says what, `[tool.uv.sources]` says from where."], on: ["libs"], o: {"mem":{"l":"Members use each other","c":["api needs render","{ workspace = true }","the neighbour, editable, without a release"],"hl":[2]}},
      f: [["libs","mem","good","{ workspace = true }"]], note: "[tool.uv.sources]   render = { workspace = true }", m: ["api needs render","{ workspace = true }","the neighbour, editable, without a release"] },
    { tag: "CONCEPT", n: "Working in it", h: "Which commands do I need every day?", 
      p: ["At the top `uv sync` installs the root and its dependencies. `uv sync --all-packages` takes all members, which is what you want on your computer. With `--package api` you mean one: `uv run --package api pytest apps/api`, `uv add --package worker redis`, `uv build --package render`. `uv lock` always concerns the whole workspace, no matter in which folder you stand.",
          "For tools such as Ruff and mypy one configuration at the top is enough, so that everybody has the same rules. pytest is run per package, since otherwise test files with the same name such as `test_main.py` get in each other’s way; with `--import-mode=importlib` this trouble goes away. The dev tools stand once in the group `dev` of the root. So a member’s `pyproject.toml` stays short: name, version, dependencies, build system. Ten lines, and you can see at a glance what a package needs."],
      c: ["key","`--package` means one, `--all-packages` all. The lock is always common."], on: ["apps"], o: {"mem":{"l":"Working in it","c":["add redis only for the worker","uv add --package worker redis","wish in worker, lock at the top"],"hl":[2]}},
      f: [["apps","mem","good","uv add --package worker redis"]], note: "uv run --package api pytest apps/api", m: ["add redis only for the worker","uv add --package worker redis","wish in worker, lock at the top"],
      table: [["I want","Command"],["install everything","`uv sync --all-packages`"],["only what api needs","`uv sync --package api`"],["a library for the worker","`uv add --package worker redis`"],["test one member","`uv run --package render pytest libs/render`"],["build a wheel","`uv build --package render`"]] },
    { tag: "PROBLEM", n: "There by accident", h: "Why does it run here and not in production?", 
      p: ["In `render` somebody writes `import redis`. It is not in the dependencies of `render`, but in those of `worker`. As all share one `.venv`, the import works. All tests are green. In production `api` is installed alone, with `render` but without `worker`, and there it says `ModuleNotFoundError: redis`. The common environment hides a missing wish. The documentation of uv warns about it too: it cannot prevent this.",
          "Two remedies. In CI test each member in an environment that contains only what it wishes for: `uv sync --package render --exact` and then its tests. And check the imports without running anything: compare what is imported with what is declared. deptry does this, and you can write a small version yourself, this lesson’s program does. It finds both directions: imported and not declared, declared and never imported."],
      c: ["warn","“It is installed” does not mean “I have wished for it”. Test each member alone."], bad: ["lock"], o: {"mem":{"l":"There by accident","c":["render imports redis, worker brings it","common .venv: green","alone: ModuleNotFoundError"],"hl":[2]}},
      f: [["lock","mem","bad","common .venv: green"]], note: "uv sync --package render --exact && uv run --no-sync pytest libs/render", m: ["render imports redis, worker brings it","common .venv: green","alone: ModuleNotFoundError"] },
    { tag: "CONCEPT", n: "Boundaries", h: "Who may import whom?", 
      p: ["In one repository every import is only a line away. `render` quickly takes a function from `api`, and there is a circle: api needs render, render needs api. Then neither can be tested alone, understood alone or taken out. So draw a direction: applications at the top, libraries below, and the arrows only point downwards. `api` and `worker` do not know each other. `models` knows nobody.",
          "With packages part of this is enforced already: whoever wants to import something must declare it, and in the review one sees the new line in `pyproject.toml`. A question in the review such as “why does a library need an application?” then comes by itself. Second: public is what stands in `__init__.py`. Whoever imports `render._cache` from outside binds themselves to the inside. If two libraries need the same thing, it moves down into a third one, and not into one that is called `common` and collects everything."],
      c: ["key","Arrows point downwards. Applications do not know each other, libraries know no applications."], on: ["rules"], o: {"mem":{"l":"Boundaries","c":["render imports from api","a circle: nothing can be tested alone","move the common part down"],"hl":[2]}},
      f: [["rules","mem","good","a circle: nothing can be tested alone"]], note: "api, worker  →  render  →  models", m: ["render imports from api","a circle: nothing can be tested alone","move the common part down"] },
    { tag: "SOLUTION", n: "import-linter", h: "How does the direction stay right?", 
      p: ["A drawing on the wiki does not hold anybody back. import-linter reads all imports, builds a graph from them, and checks contracts that stand in `pyproject.toml`. A layer contract: `layers = [\"api | worker\", \"render\", \"models\"]`; higher ones may import lower ones, never the other way round, and with `|` the neighbours do not know each other. `forbidden`: these modules must not import those. `independence`: none of these knows another. `protected`: only these may import that.",
          "`lint-imports` runs in CI like Ruff and ends with an error if a contract is broken. It names the chain, even across corners: `render.html -> render.util -> api.settings`. Exactly the indirect ones no reviewer sees. In an old project you begin with the contracts that hold already, and enter the known offences under `ignore_imports`. The list may only become shorter. So the structure gets no worse from today on, without everything having to be repaired first."],
      c: ["key","Write the direction as a contract and let CI check it, also indirect imports."], on: ["rules"], o: {"mem":{"l":"import-linter","c":["render.util imports api.settings","layers: api above render","CI red, with the complete chain"],"hl":[2]}},
      f: [["rules","mem","good","layers: api above render"]], note: "[[tool.importlinter.contracts]]   type = \"layers\"   layers = [\"api | worker\", \"render\", \"models\"]", m: ["render.util imports api.settings","layers: api above render","CI red, with the complete chain"] },
    { tag: "PROBLEM", n: "The slow CI", h: "Do all tests have to run for every change?", 
      p: ["Thirty members, 40 minutes, for a corrected typing error in the README of one. Then nobody makes small changes any more. The way out is in the graph: if `render` changes, `render` and all who use it, directly or across corners, must be tested, that is `api` and `worker`. `models` lies below and cannot notice anything. If `models` changes, everything has to run. If `worker` changes, only `worker`.",
          "So: take the changed files from Git, `git diff --name-only origin/main...`, find the members they belong to, and follow the arrows backwards. That is thirty lines of Python, you find them below. A change of `uv.lock` or of the configuration at the top concerns everybody. Once a night everything runs, as a safety net against mistakes in this calculation. Bigger repositories use Pants or Bazel, which also store results, but these are tools that need somebody to look after them."],
      c: ["key","Changed members plus everyone who depends on them. And everything once a night."], bad: ["apps"], o: {"mem":{"l":"The slow CI","c":["render changed","follow the arrows backwards","test render, api, worker, not models"],"hl":[2]}},
      f: [["apps","mem","bad","follow the arrows backwards"]], note: "git diff --name-only origin/main...HEAD", m: ["render changed","follow the arrows backwards","test render, api, worker, not models"] },
    { tag: "CASE", n: "Into production", h: "How do I deliver only the api?", 
      p: ["The image of the api is to contain only what the api needs, not the worker’s redis. In the Dockerfile first `uv sync --frozen --package api --no-install-workspace`: that installs the foreign packages from the lock, and this layer stays in the cache as long as the lock does not change. Then copy the source and `uv sync --locked --package api --no-editable`. With `--no-editable` render is really copied into the environment and is no signpost to a source folder that does not exist in the final image.",
          "In the first step you say `--frozen` and not `--locked`, since at this moment not all `pyproject.toml` files of the members are there, and uv could not check at all whether the lock fits. In the second one it can. In the last stage of the image you take over only `.venv`. So everything is developed together and nevertheless each application is delivered alone, with its own image and at its own time."],
      c: ["key","Develop together, deliver separately."], on: ["apps"], o: {"mem":{"l":"Into production","c":["image for the api","--package api, --no-editable","without redis, without source folders"],"hl":[2]}},
      f: [["apps","mem","good","--package api, --no-editable"]], note: "uv sync --locked --package api --no-editable --no-dev", m: ["image for the api","--package api, --no-editable","without redis, without source folders"] },
    { tag: "TRADE-OFF", n: "Workspace or not?", h: "When is it the wrong choice?", 
      p: ["It fits if the same people work on the packages, they change together, and all can agree on one version of each library. It does not fit if two applications need contradictory versions, say one Django 4 and the other Django 6, because there is only one lock. Then you use path dependencies: `render = { path = \"../libs/render\", editable = true }`. Every project then keeps its own lock and its own environment, still in one repository.",
          "It fits badly too when the packages have different owners and rhythms, or when others outside use one of them: then releases with version numbers are a feature and no burden. The other extreme is just as frequent: one application with 5,000 lines, cut into eight packages, because it looks tidy. There folders with import-linter are enough. The rule: first modules, then packages when something is really used twice, then repositories when the owners differ."],
      c: ["key","One lock needs one agreement. If that is not possible: path dependencies or separate repositories."], on: ["lock"], o: {"mem":{"l":"Workspace or not?","c":["api needs Django 6, admin needs Django 4","no common solution","separate locks, path to the library"],"hl":[2]}},
      f: [["lock","mem","good","no common solution"]], note: "render = { path = \"../../libs/render\", editable = true }", m: ["api needs Django 6, admin needs Django 4","no common solution","separate locks, path to the library"],
      table: [["Situation","Form"],["one application","one package, modules, import-linter"],["several, same team, same versions","workspace"],["contradictory versions","path dependencies, own locks"],["other owners, users outside","own repository with releases"]] },
    { tag: "SOLUTION", n: "Moving together", h: "How do I get four repositories into one?", 
      p: ["Not all at once. Begin with a pair that changes together most often, `models` and `render`. Take the history along, `git subtree add` or `git filter-repo` puts a repository with all its commits into a subfolder, so that `git blame` continues to work. Then the workspace file at the top, `{ workspace = true }` for the pair, and one `uv lock`. Here you see at once whether the versions can be reconciled; plan most of the time for this.",
          "Next, one CI for both, which only tests what is affected, and the contracts of import-linter from the first day, as long as they are easily kept. The old repositories are archived with a note in the README, not deleted, since issues and links point there. Then follows the next one. If after two you find that it does not help, you have lost a week and not a quarter. Say beforehand by what you want to notice it: number of pull requests for a change, time until it is live."],
      c: ["key","Begin with one pair, take the history along, contracts from the first day."], on: ["libs"], o: {"mem":{"l":"Moving together","c":["models and render","subtree, workspace, one lock","a change is one pull request"],"hl":[2]}},
      f: [["libs","mem","good","subtree, workspace, one lock"]], note: "git subtree add --prefix=libs/render ../render main", m: ["models and render","subtree, workspace, one lock","a change is one pull request"] },
    { tag: "INTERVIEW", n: "Monorepo?", h: "“One repository or many?”", 
      p: ["Do not take a side, ask questions: who owns the code, how often does it change together, do all agree on versions? Then the gains: changes across packages in one commit, one lock, one set of rules, shared code without releases. And the price: CI has to know what is affected, boundaries have to be guarded, access rights apply to everything. Show that you know both: “I would begin with a workspace for the team, and separate what gets its own owners.”",
          "Follow-ups: “How do you prevent everything from importing everything?” Direction, own packages, import-linter in CI. “Why can something run locally and be missing in production?” The common environment hides undeclared dependencies, so test each member alone. “Is a monorepo a monolith?” No: one is about where the code lies, the other about how it is delivered. Four services may live in one repository, and a monolith may be spread over ten."],
      c: ["key","Repository means where the code lies, deployment means how it is delivered. Two questions."], on: ["rules"], o: {"mem":{"l":"Monorepo?","c":["“How do you keep it tidy?”","direction, contracts, each one tested alone","a graph without circles"],"hl":[2]}},
      f: [["rules","mem","good","direction, contracts, each one tested alone"]], note: "“Who owns it, does it change together, one version for all?”", m: ["“How do you keep it tidy?”","direction, contracts, each one tested alone","a graph without circles"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["What changes together may live together. A uv workspace consists of members with a `pyproject.toml` each, one lock and one environment. A member uses its neighbour with `{ workspace = true }`, editable and without a release. The price is one common version of everything, and an environment that hides forgotten wishes. So test each member alone as well.",
          "Draw a direction and let import-linter guard it. Test what is changed and what depends on it, and everything once a night. Deliver each application separately. And if the versions contradict each other or other people own the code, then a workspace is not the right thing. In the last lesson of this module we ask where all the foreign packages in our lock come from, and whether we can trust them."],
      c: ["key","One lock, clear direction, each member tested alone, delivered separately."], on: ["lock"], o: {"mem":{"l":"The rules","c":["four repositories, four pull requests","workspace with boundaries","one commit, tested as a whole"],"hl":[2]}},
      f: [["lock","mem","good","workspace with boundaries"]], note: "members · { workspace = true } · --package · lint-imports", m: ["four repositories, four pull requests","workspace with boundaries","one commit, tested as a whole"],
      table: [["Problem","Answer"],["one change, four pull requests","workspace"],["import works by accident","test each member alone, deptry"],["a circle between packages","layer contract, move the common part down"],["CI takes 40 minutes","test what is affected"],["contradictory versions","path dependencies with own locks"]] },
  ],
  code: { title: 'PYTHON', name: "affected.py", src: `# Which members have to be tested after a change? Follow the arrows backwards.
import tomllib

MEMBERS = {
    "apps/api": 'name = "api"\\ndependencies = ["render", "models", "fastapi>=0.120"]',
    "apps/worker": 'name = "worker"\\ndependencies = ["render", "redis"]',
    "libs/render": 'name = "render"\\ndependencies = ["models", "jinja2"]',
    "libs/models": 'name = "models"\\ndependencies = []',
}
projects = {folder: tomllib.loads("[project]\\n" + text)["project"] for folder, text in MEMBERS.items()}
names = {p["name"] for p in projects.values()}
needs = {p["name"]: {d for d in p["dependencies"] if d in names} for p in projects.values()}
folder_of = {folder: p["name"] for folder, p in projects.items()}

def affected(files):
    changed = set()
    for file in files:
        owner = next((n for folder, n in folder_of.items() if file.startswith(folder + "/")), None)
        if owner:
            changed.add(owner)
        elif file in ("uv.lock", "pyproject.toml"):          # concerns everybody
            return sorted(names)
    todo = list(changed)
    while todo:
        name = todo.pop()
        for user in names:
            if name in needs[user] and user not in changed:
                changed.add(user)
                todo.append(user)
    return sorted(changed)

for files in (["libs/render/src/render/html.py"], ["libs/models/src/models/letter.py"],
              ["apps/worker/README.md"], ["docs/index.md"], ["uv.lock"]):
    print(f"{files[0]:34} -> {affected(files) or 'nothing to test'}")`, out: `libs/render/src/render/html.py     -> ['api', 'render', 'worker']
libs/models/src/models/letter.py   -> ['api', 'models', 'render', 'worker']
apps/worker/README.md              -> ['worker']
docs/index.md                      -> nothing to test
uv.lock                            -> ['api', 'models', 'render', 'worker']
` },
  codes: [{ title: 'PYTHON', name: "boundaries.py", src: `# A small import-linter and deptry: direction, chains, undeclared imports
import ast

CODE = {
    "api.main": "import fastapi\\nfrom render import html\\nimport api.settings",
    "api.settings": "import os",
    "worker.jobs": "import redis\\nfrom render import html",
    "render.html": "import jinja2\\nfrom render import util\\nfrom models import letter",
    "render.util": "import redis\\nfrom api.settings import URL",
    "models.letter": "from dataclasses import dataclass",
}
DECLARED = {"api": {"fastapi", "render"}, "worker": {"redis", "render"}, "render": {"jinja2", "models"}, "models": set()}
LAYERS = [{"api", "worker"}, {"render"}, {"models"}]            # from top to bottom

def imports(module, source):
    for node in ast.walk(ast.parse(source)):
        if isinstance(node, ast.Import):
            yield from (a.name for a in node.names)
        elif isinstance(node, ast.ImportFrom) and node.level == 0:
            for a in node.names:                                # \`from render import html\`: a module or a name?
                full = f"{node.module}.{a.name}"
                yield full if full in CODE else node.module

graph = {m: set(imports(m, s)) - {m} for m, s in CODE.items()}
package = lambda module: module.split(".")[0]
level = {name: i for i, layer in enumerate(LAYERS) for name in layer}

def chain(start, target, path=()):
    """A way of imports from one module to a package, also across corners."""
    for nxt in sorted(graph.get(start, ())):
        if package(nxt) == target:
            return (*path, start, nxt)
        if nxt in graph and nxt not in path and package(nxt) == package(start):
            found = chain(nxt, target, (*path, start))
            if found:
                return found

print("layers:")
for module in graph:
    for other in level:
        me = package(module)
        if other != me and level[other] <= level[me] and (way := chain(module, other)):
            print("  broken:", " -> ".join(way))

print("undeclared:")
import sys
for module, found in graph.items():
    me = package(module)
    for name in sorted({package(i) for i in found} - DECLARED[me] - {me} - sys.stdlib_module_names):
        print(f"  {module} imports {name}, but {me} does not declare it")`, out: `layers:
  broken: render.html -> render.util -> api.settings
  broken: render.util -> api.settings
undeclared:
  render.util imports api, but render does not declare it
  render.util imports redis, but render does not declare it
` }, { title: 'PYTHON', name: "workspace.toml", norun: true, src: `# shown only: pyproject.toml at the top of the workspace …
[tool.uv.workspace]
members = ["apps/*", "libs/*"]

[dependency-groups]
dev = ["pytest", "ruff", "import-linter"]

[tool.importlinter]
root_packages = ["api", "worker", "render", "models"]

[[tool.importlinter.contracts]]
name = "applications above libraries"
type = "layers"
layers = ["api | worker", "render", "models"]

# … and apps/api/pyproject.toml (another file)
# [project]
# name = "api"
# version = "0.1.0"
# dependencies = ["render", "fastapi>=0.120"]
# [tool.uv.sources]
# render = { workspace = true }` }],
  quiz: [["How many lock files does a uv workspace have?",["One per member","Exactly one for all members","None"],1,"So all agree on one version of each package."],["render imports redis, which only worker declares. What happens?",["The import never works","uv adds it automatically","It works in the common environment and fails when api is installed alone"],2,"Test each member alone, or check the imports."],["models changed. What has to be tested?",["models and all members that depend on it","Only models","Only the applications"],0,"Follow the arrows backwards, also across corners."]],
  cheat: ["`[tool.uv.workspace] members = [\"apps/*\", \"libs/*\"]`: one lock, one `.venv`, many packages.","Neighbour: `dependencies = [\"render\"]` + `[tool.uv.sources] render = { workspace = true }`.","`uv sync --all-packages` · `uv run --package api …` · `uv add --package worker redis`.","The common environment hides undeclared imports: test each member alone, check with deptry.","Direction: applications → libraries → models; no circles; no `common` for everything.","import-linter: `layers`, `forbidden`, `independence`, `protected`; `lint-imports` in CI.","CI: changed members + everyone who depends on them; everything at night.","Contradictory versions: no workspace, but `{ path = \"…\", editable = true }` with own locks."],
}),
/* == end monorepo-workspaces == */
/* == supply-chain-python == */
'supply-chain-python': lesson({
  min: 30,
  learn: ["Name the places at which foreign code gets into your program","Check a package before you add it: typosquatting and other tricks","Say what hashes protect against, and what not","Scan the lock for known vulnerabilities and rank the findings","Explain attestations and provenance","Produce an SBOM and say what it is good for"],
  met: ["Input", "Operation", "Result"],
  boxes: [["author","Author and source","user","account, repository"],["build","Build","gear","CI, tokens, actions"],["index","Index","globe","PyPI"],["you","Your project","shield","lock, CI, production"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "One package too many", h: "How does a stranger get into your CI?", 
      p: ["On a Tuesday morning in March 2026 malicious versions of `litellm`, a package used a million times over, appeared on PyPI. Nobody had mistyped anything. The attackers had got hold of the publishing token through a manipulated tool in the project’s CI. The code collected passwords and keys. According to the report of PyPI it took two and a half hours until the versions were quarantined. Whoever let their CI install the newest version unseen in this time had to change all their secrets.",
          "postcard has eight direct dependencies, and 60 packages in the lock. That means hundreds of people whose accounts, computers and build servers you trust, without knowing them. This chain is called the supply chain. You cannot check everything yourself. But a few habits, most of them free, close the usual ways. We go along the chain: the name, the author, the build, the file, and your own CI."],
      c: ["key","You install not only packages but also the accounts and build servers behind them."], on: ["you"], o: {"mem":{"l":"One package too many","c":["malicious release of a well-known package","“always the newest” in CI","all secrets of the CI are gone"],"hl":[2]}},
      f: [["you","mem","good","“always the newest” in CI"]], note: "8 direct dependencies → 60 packages → hundreds of people", m: ["malicious release of a well-known package","“always the newest” in CI","all secrets of the CI are gone"], hub: [["java","supply-chain"]] },
    { tag: "THEORY", n: "Where they come in", h: "At which places can the chain be attacked?", 
      p: ["Five places. The name: a package that is called almost like the real one, and you install the wrong one. The author: a stolen account, or somebody who helps kindly for two years and then builds in a back door, as with the compression library xz in 2024. The build: a manipulated tool or an action in the CI that steals the token for publishing. The index: two sources with the same name, dependency confusion. And you: your CI runs all this with access to your secrets.",
          "What the malicious code does is almost always the same: read environment variables, `.env`, SSH keys and cloud credentials, and send them away. It runs earlier than you think. With an sdist already during the installation. With a wheel at the first import, or, by a `.pth` file with an `import` line in it, at every start of Python, without anybody importing the package. That is why “I only installed it” is no reassurance."],
      c: ["key","Name, author, build, index, your CI. Code runs at the latest at the next start of Python."], on: ["author"], o: {"mem":{"l":"Where they come in","c":["wheel with a .pth file","Python executes its import lines at the start","the package was never imported"],"hl":[2]}},
      f: [["author","mem","good","Python executes its import lines at the start"]], note: "site-packages/x.pth:  import os; …   # runs at every start", m: ["wheel with a .pth file","Python executes its import lines at the start","the package was never imported"],
      table: [["Place","Attack","Protection"],["name","typosquatting","look before adding"],["author","stolen account","wait some days, attestations"],["build","manipulated action","pin to commits, trusted publishing"],["index","dependency confusion","bind internal names"],["your CI","reads secrets","few rights, only what is locked"]] },
    { tag: "PROBLEM", n: "The wrong name", h: "What is wrong with `requets`?", 
      p: ["Typosquatting: somebody registers names that arise when typing quickly, `requets`, `python-dateutils`, `beautifulsoup`. Or names that sound right: the import is `cv2`, so somebody tries `pip install cv2`, but the package is called `opencv-python`. New is slopsquatting: language models invent package names that sound plausible, and always similar ones. Attackers register exactly these names. So a command copied from a chat deserves the same look as one from an unknown forum.",
          "Before `uv add` take a minute: open the page on PyPI. Is the link to the repository there and does it lead to a real project? How long has it existed, how many releases? Does the project’s own documentation name this very package? Do not count on download numbers, they can be faked. And ask the cheapest question of all: do I need it at all? Ten lines of your own are safer than a package with ten lines and a stranger behind it."],
      c: ["warn","Copy names from the project’s documentation, not from memory and not from a chat."], bad: ["index"], o: {"mem":{"l":"The wrong name","c":["pip install requets","one letter is missing, the package exists","foreign code with your rights"],"hl":[2]}},
      f: [["index","mem","bad","one letter is missing, the package exists"]], note: "requests ✓   requets ✗   opencv-python ✓   cv2 ✗", m: ["pip install requets","one letter is missing, the package exists","foreign code with your rights"] },
    { tag: "TRADE-OFF", n: "Each package has a price", h: "Do I need this package at all?", 
      p: ["Somebody wants to colour a line in the terminal and adds a package. It brings four others along. From now on there are five more names in the lock, five more accounts that can be stolen, five more lines in each audit, for ten years. And the benefit is one line of code. On the other hand nobody should write their own cryptography, their own time zones or their own HTTP client. There a well-kept package with many eyes on it is much safer than your own attempt.",
          "So weigh up: how difficult is the task, and how much would a mistake cost? How many packages come along, `uv tree` shows it before you commit. Is it maintained, by more than one person? How hard would it be to get rid of it again? The standard library has become big: `tomllib`, `pathlib`, `zoneinfo`, `argparse`. Once a quarter go through the direct dependencies and throw out what nobody imports any more. That is the cheapest security measure there is."],
      c: ["key","Difficult and dangerous things from a good package, small things from your own hand."], on: ["author"], o: {"mem":{"l":"Each package has a price","c":["a package for one coloured line","brings four others along","ten characters of your own are enough"],"hl":[2]}},
      f: [["author","mem","good","brings four others along"]], note: "uv add rich && uv tree --package rich", m: ["a package for one coloured line","brings four others along","ten characters of your own are enough"] },
    { tag: "CONCEPT", n: "Hashes", h: "What does the line sha256 in the lock protect against?", 
      p: ["In the lock stands a hash for every file. When installing it is calculated again, and if it is not equal, the installation stops. So you get the same bytes as on the day of locking. This protects you if a mirror, a proxy in the company, or a cache delivers something else, and if somebody were to exchange a file on the index. And it protects against a file being added later: since July 2026 PyPI itself also refuses new files for releases older than 14 days.",
          "What it does not protect against: if the version was malicious on the day you locked it, the hash faithfully confirms the malicious file. A hash says “the same”, not “good”. With pip it works through `--require-hashes` and a requirements file that uv exports with hashes. With uv it is the normal case. Commands without a lock, a quick `pip install x` in a Dockerfile, have no hash at all. Search your CI for them, there is almost always one."],
      c: ["key","A hash says “the same file as before”, not “a good file”."], on: ["you"], o: {"mem":{"l":"Hashes","c":["proxy delivers another file","compare SHA-256","the installation stops"],"hl":[2]}},
      f: [["you","mem","good","compare SHA-256"]], note: "hash = \"sha256:2f1b…\"   →   pip install --require-hashes -r requirements.txt", m: ["proxy delivers another file","compare SHA-256","the installation stops"] },
    { tag: "SOLUTION", n: "Let it rest", h: "Why should you not install the newest?", 
      p: ["Malicious releases are mostly found within hours or days, by scanners and by attentive users. PyPI then puts the project in quarantine. So whoever waits a week lets others go first. In uv one line under `[tool.uv]`: `exclude-newer = \"7 days\"`. The resolver behaves as if younger files did not exist. Renovate and Dependabot have similar settings, often called cooldown. It costs nothing but a little freshness.",
          "The exception is a security update: if there is an actively used hole in a library, you do not want to wait a week. For this there is `exclude-newer-package` for single names. And the lock is a precondition for all of it: without a lock every build takes what is the newest at the moment, and no waiting time helps. So: the lock decides, a bot proposes renewals after some days, a person looks at the diff, CI tests. Exactly the process from the first lesson."],
      c: ["key","Seven days of patience, and most malicious releases have gone before you see them."], on: ["you"], o: {"mem":{"l":"Let it rest","c":["malicious release, found after hours","exclude-newer = \"7 days\"","your resolver never saw it"],"hl":[2]}},
      f: [["you","mem","good","exclude-newer = \"7 days\""]], note: "[tool.uv]   exclude-newer = \"7 days\"", m: ["malicious release, found after hours","exclude-newer = \"7 days\"","your resolver never saw it"] },
    { tag: "SOLUTION", n: "Known holes", h: "How do I find out that httpx has one?", 
      p: ["Most of the damage comes not from malicious packages but from honest ones with an old hole. Every known hole gets an entry with a number, CVE or PYSEC, with the affected versions and the one in which it is repaired. The database OSV collects them. `pip-audit` compares your environment or requirements file with it, and newer versions of uv have `uv audit` for the lock. Run it in CI and in addition every day by schedule, since new holes are found in old versions without you changing anything.",
          "Then the list has to be read. Not everything is urgent: is the hole in a function that you use? Can somebody from outside get there? Is it a tool that runs only in the tests? First comes what is reachable from the internet and has a repair. If you put something aside, then with a reason and a date, `--ignore-vuln PYSEC-…`. A list with 200 ignored entries that nobody remembers is as good as no scan at all."],
      c: ["key","Compare the lock with OSV, every day. Reachable and repairable comes first."], on: ["you"], o: {"mem":{"l":"Known holes","c":["hole in jinja, repaired in 3.1.6","audit in CI, daily","a pull request with one line"],"hl":[2]}},
      f: [["you","mem","good","audit in CI, daily"]], note: "uv export --format requirements.txt -o req.txt && pip-audit -r req.txt", m: ["hole in jinja, repaired in 3.1.6","audit in CI, daily","a pull request with one line"] },
    { tag: "CONCEPT", n: "Attestations", h: "How do I know where a file comes from?", 
      p: ["Until now PyPI could only say: someone with the right token uploaded this. An attestation says more: this file, with this hash, was built by the workflow `release.yml` in the repository `ann/postcard`, at this commit. It is signed, but not with a key that somebody has to keep: the CI’s identity is used, as in trusted publishing, and the signature is entered into a public log, Sigstore. The format is laid down in PEP 740. PyPI checks it on upload and shows it beside the file.",
          "For authors it comes for free: whoever publishes with the official GitHub action and trusted publishing gets it automatically. For users it is good for a comparison: if the release before came from the repository and this one does not, something is wrong. A stolen token used from somebody’s computer leaves no trace of the workflow. But an attestation too says “from there”, not “good”. If the repository itself was taken over, everything is properly signed."],
      c: ["key","A hash says “the same”, an attestation says “built there, from this commit”."], on: ["build"], o: {"mem":{"l":"Attestations","c":["1.5.0 from the repository, 1.5.1 without any origin","compare the provenance","suspicious before anyone reads the code"],"hl":[2]}},
      f: [["build","mem","good","compare the provenance"]], note: "file + sha256 ← signed by: github.com/ann/postcard, release.yml, commit 8e2058", m: ["1.5.0 from the repository, 1.5.1 without any origin","compare the provenance","suspicious before anyone reads the code"] },
    { tag: "CONCEPT", n: "The SBOM", h: "What do I say when a customer asks what is in it?", 
      p: ["An SBOM, a software bill of materials, is the list of ingredients: every component with name, version, licence, hash and a unique address such as `pkg:pypi/httpx@0.28.1`. There are two formats, CycloneDX and SPDX, both are readable by machines. `uv export --format cyclonedx1.5` writes one from the lock, a feature that is still being called a preview. For container images Syft or Trivy do the same, with the system packages as well, which are missing in the lock.",
          "It protects nobody by itself. Its value shows on the day a hole becomes known: “Which of our 40 services contain jinja below 3.1.6, and in which version are they running?” With stored SBOMs that is a query, without them a week of searching. In addition customers and laws demand it more and more, in the EU the Cyber Resilience Act. So produce it with each release, automatically, and store it beside the image, not by hand once a year."],
      c: ["key","The list of ingredients does not prevent anything, but on the day it matters it answers “where?”."], on: ["you"], o: {"mem":{"l":"The SBOM","c":["a hole in jinja, 40 services","search the SBOMs","the affected three in one minute"],"hl":[2]}},
      f: [["you","mem","good","search the SBOMs"]], note: "\"purl\": \"pkg:pypi/jinja2@3.1.5\"", m: ["a hole in jinja, 40 services","search the SBOMs","the affected three in one minute"] },
    { tag: "PROBLEM", n: "Your own CI", h: "What is the weakest link?", 
      p: ["Mostly it is not PyPI, it is the workflow. `uses: some/action@v3`: `v3` is a movable tag, whoever takes over that repository can point it to something else. Exactly in this way the attack on `litellm` began, through an action for a security scanner. So pin to the full commit hash, a bot renews it. Next: `permissions: {}` at the top, and each job gets only what it needs. A test job needs no right to write and no secrets.",
          "Third: `pull_request_target` runs with your secrets, and if it checks out code from a stranger’s pull request, you have given them away. Fourth: `pip install` without a lock in a job with secrets. Fifth: the publishing token, which with trusted publishing no longer exists. The tool zizmor reads your workflows and finds these patterns. Always ask at each job: if one of the packages here were malicious, what could it take?"],
      c: ["warn","Ask at each job: what could a malicious package take here?"], bad: ["build"], o: {"mem":{"l":"Your own CI","c":["uses: scanner@v3, the tag is moved","runs with your token","malicious releases in your name"],"hl":[2]}},
      f: [["build","mem","bad","runs with your token"]], note: "uses: actions/checkout@<40-digit commit>  # v5   ·   permissions: {}", m: ["uses: scanner@v3, the tag is moved","runs with your token","malicious releases in your name"] },
    { tag: "CASE", n: "It has happened", h: "What do you do in the first hour?", 
      p: ["A message: version 1.82.7 was malicious. First question: did we have it? Search all locks and SBOMs, the logs of the CI from these hours, the caches and images. If no, note it and done. If yes: treat everything that was readable there as public. Change the secrets, beginning with those that can do most, cloud and publishing, and not from the computer that was affected. Deleting the package is not enough, the keys have long since left.",
          "Then: stop deployments, build images anew from a clean lock without the cache, check in the logs of the cloud whether the keys were used. Inform whoever has to be informed, customers and possibly the authorities. Afterwards write down without blame what would have made it harmless: a waiting time? fewer rights for this job? Then do that. Practise it once a year with an invented package, for in an emergency you will not find out in a calm way where your keys are."],
      c: ["key","Was it there? Then change the keys first, clean up afterwards."], on: ["you"], o: {"mem":{"l":"It has happened","c":["malicious version in a CI log","all secrets of this job count as stolen","change them, then rebuild"],"hl":[2]}},
      f: [["you","mem","good","all secrets of this job count as stolen"]], note: "git grep -n \"litellm\" -- \"*uv.lock\" \"*requirements*.txt\"", m: ["malicious version in a CI log","all secrets of this job count as stolen","change them, then rebuild"] },
    { tag: "INTERVIEW", n: "How safe are your packages?", h: "“How do you protect the supply chain?”", 
      p: ["Order the answer by the chain, not by tools. Choosing: few dependencies, check name and origin. Fixing: a lock with hashes, everywhere, also in the Dockerfile. Waiting: some days before taking over new versions. Watching: a daily comparison with known holes, ranked by reachability. Building: actions pinned to commits, minimal rights, trusted publishing with attestations. Knowing: an SBOM for each release. Reacting: know where secrets are and how to change them.",
          "Follow-ups: “Is a lock not enough?” It repeats the malicious version faithfully if it was locked. “What does a hash say?” The same bytes, not good ones. “We have 200 findings, what now?” Reachable from outside and repairable first, the rest with a reason and a date. “Difference between typosquatting and dependency confusion?” The first counts on typing errors, the second on two indexes with the same name. Honesty pays: say that there is no complete protection, only higher costs for attackers and less damage."],
      c: ["key","Choose, fix, wait, watch, build, know, react."], on: ["author"], o: {"mem":{"l":"How safe are your packages?","c":["“Is a lock enough?”","it repeats, it does not judge","waiting time and scan in addition"],"hl":[2]}},
      f: [["author","mem","good","it repeats, it does not judge"]], note: "“What could a malicious package take in this job?”", m: ["“Is a lock enough?”","it repeats, it does not judge","waiting time and scan in addition"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["You trust not only code but names, accounts and build servers. Look at a new package for a minute before you add it, and ask whether you need it. The lock with hashes guarantees the same files, the waiting time keeps the freshest away from you, the daily scan finds known holes. None of the three replaces another.",
          "In your own CI pin the actions, give few rights, and publish without a stored token. Attestations say where a file comes from, an SBOM says what is in your product. And if it happens all the same: change keys first. That was the module on packaging: from the wish through the lock and the wheel to publishing. You can now deliver Python code so that others can build on it, and trust it."],
      c: ["key","Same is not good, signed is not good, and new is a risk. Several thin layers together hold."], on: ["you"], o: {"mem":{"l":"The rules","c":["name, author, build, index, CI","a cheap habit for each place","an attack costs more and gets less"],"hl":[2]}},
      f: [["you","mem","good","a cheap habit for each place"]], note: "look · lock · wait · scan · pin · know · react", m: ["name, author, build, index, CI","a cheap habit for each place","an attack costs more and gets less"],
      table: [["Habit","Protects against"],["a look at PyPI and the documentation","typosquatting"],["lock with hashes","exchanged files, surprises"],["`exclude-newer = \"7 days\"`","fresh malicious releases"],["`pip-audit` or `uv audit` daily","known holes"],["actions pinned to a commit, `permissions: {}`","stolen tokens"],["SBOM for each release","long searching on the day it matters"]] },
  ],
  code: { title: 'PYTHON', name: "name_check.py", src: `# Does a new name look suspiciously like a well-known one?
import re

KNOWN = {"requests", "numpy", "pandas", "python-dateutil", "beautifulsoup4", "cryptography", "opencv-python", "httpx", "jinja2"}
IMPORT_NAMES = {"cv2": "opencv-python", "bs4": "beautifulsoup4", "dateutil": "python-dateutil", "PIL": "pillow"}

def normal(name):
    return re.sub(r"[-_.]+", "-", name).lower()

def distance(a, b):
    """Letters inserted, removed, replaced or two neighbours swapped."""
    rows = [list(range(len(b) + 1))]
    for i, x in enumerate(a, 1):
        row = [i]
        for j, y in enumerate(b, 1):
            best = min(rows[-1][j] + 1, row[-1] + 1, rows[-1][j - 1] + (x != y))
            if i > 1 and j > 1 and x == b[j - 2] and a[i - 2] == y:
                best = min(best, rows[-2][j - 2] + 1)
            row.append(best)
        rows.append(row)
    return rows[-1][-1]

def check(name):
    if name in IMPORT_NAMES:
        return f"that is the import name; the package is {IMPORT_NAMES[name]}"
    n = normal(name)
    if n in KNOWN:
        return "known"
    bare = lambda s: re.sub(r"^python-|-python$|^py|\\d+$|-", "", s)
    for k in sorted(KNOWN):
        if distance(n, k) <= (1 if len(k) < 6 else 2) or bare(n) == bare(k):
            return f"STOP: looks like {k}"
    return "unknown: open its page and its repository"

for name in ("requests", "Requests", "requets", "reqeusts", "python_dateutils", "beautifulsoup", "cv2", "pyjinja", "numpi", "postcard"):
    print(f"{name:18} {check(name)}")`, out: `requests           known
Requests           known
requets            STOP: looks like requests
reqeusts           STOP: looks like requests
python_dateutils   STOP: looks like python-dateutil
beautifulsoup      STOP: looks like beautifulsoup4
cv2                that is the import name; the package is opencv-python
pyjinja            STOP: looks like jinja2
numpi              STOP: looks like numpy
postcard           unknown: open its page and its repository
` },
  codes: [{ title: 'PYTHON', name: "audit.py", src: `# Three gates for a lock: same file? old enough? known hole? And a list of ingredients
import hashlib
import json
from datetime import datetime, timedelta, timezone

NOW = datetime(2026, 12, 26, 12, tzinfo=timezone.utc)
files = {"httpx": b"wheel of httpx", "jinja2": b"wheel of jinja2", "render": b"wheel of render, changed on the way"}
lock = [
    {"name": "httpx", "version": "0.28.1", "sha256": hashlib.sha256(b"wheel of httpx").hexdigest(), "uploaded": "2026-10-02T10:00:00+00:00"},
    {"name": "jinja2", "version": "3.1.5", "sha256": hashlib.sha256(b"wheel of jinja2").hexdigest(), "uploaded": "2025-12-21T09:00:00+00:00"},
    {"name": "render", "version": "2.6.0", "sha256": hashlib.sha256(b"wheel of render").hexdigest(), "uploaded": "2026-12-26T09:30:00+00:00"},
]
HOLES = [                                       # like entries in OSV: introduced <= version < fixed
    {"id": "EX-2026-1", "name": "jinja2", "introduced": "0", "fixed": "3.1.6", "about": "leaves the sandbox"},
    {"id": "EX-2026-2", "name": "httpx", "introduced": "0.10", "fixed": "0.23", "about": "wrong host"},
]
numbers = lambda v: tuple(map(int, v.split(".")))

def gates(p, *, rest=timedelta(days=7)):
    if hashlib.sha256(files[p["name"]]).hexdigest() != p["sha256"]:
        yield "another file than in the lock"
    age = NOW - datetime.fromisoformat(p["uploaded"])
    if age < rest:
        yield f"only {age.total_seconds() / 3600:.1f} hours old"
    for h in HOLES:
        if h["name"] == p["name"] and numbers(h["introduced"]) <= numbers(p["version"]) < numbers(h["fixed"]):
            yield f"{h['id']} {h['about']}, fixed in {h['fixed']}"

for p in lock:
    print(p["name"], p["version"], "->", "; ".join(gates(p)) or "ok")

sbom = {"bomFormat": "CycloneDX", "specVersion": "1.5", "components": [
    {"type": "library", "name": p["name"], "version": p["version"], "purl": f"pkg:pypi/{p['name']}@{p['version']}",
     "hashes": [{"alg": "SHA-256", "content": p["sha256"]}]} for p in lock]}
text = json.dumps(sbom)

# months later: which of our services contain jinja2 below 3.1.6?
services = {"api": text, "worker": text.replace("jinja2@3.1.5", "jinja2@3.1.6")}
for service, bom in services.items():
    for c in json.loads(bom)["components"]:
        name, version = c["purl"].removeprefix("pkg:pypi/").split("@")
        if name == "jinja2" and numbers(version) < (3, 1, 6):
            print("affected:", service, version)`, out: `httpx 0.28.1 -> ok
jinja2 3.1.5 -> EX-2026-1 leaves the sandbox, fixed in 3.1.6
render 2.6.0 -> another file than in the lock; only 2.5 hours old
affected: api 3.1.5
` }],
  quiz: [["What does the hash in the lock guarantee?",["That the package is harmless","That it is the same file as when it was locked","That the author is genuine"],1,"The same, not good. A malicious version is confirmed as well."],["Why does `exclude-newer = \"7 days\"` help?",["Most malicious releases are discovered within hours or days","Old versions have no holes","It makes the installation faster"],0,"You let others go first. Security updates are the exception."],["A malicious version ran in your CI. What comes first?",["Uninstall the package","Write a report","Change all secrets that this job could read"],2,"The keys have left already. Cleaning up comes afterwards."]],
  cheat: ["The chain: name → author → build → index → your CI. Code runs at the latest at the next start (`.pth`).","Before `uv add`: PyPI page, repository, name in the official documentation; do I need it?","Hash = the same file; attestation = built there; neither means “good”.","Wait: `exclude-newer = \"7 days\"`; security updates through `exclude-newer-package`.","Scan daily: `pip-audit`, `uv audit` (OSV); reachable and repairable first; exceptions with a date.","CI: actions pinned to a commit, `permissions: {}`, trusted publishing, no secrets in test jobs.","SBOM: CycloneDX or SPDX for each release, `pkg:pypi/name@version`; answers “where is it?”.","Emergency: was it there? → change secrets → rebuild from a clean lock → learn from it."],
}),
/* == end supply-chain-python == */
/* == wheels-build-backends == */
'wheels-build-backends': lesson({
  min: 32,
  learn: ["Say what is inside a wheel and what an installer does with it","Read a wheel’s file name: Python, ABI and platform tag","Explain why an sdist is built on the user’s computer, and what that means","Choose a build backend: uv_build, Hatchling, setuptools, scikit-build-core, maturin","Understand platform wheels, manylinux, abi3 and free-threaded builds","Find a file that is missing in the wheel before the users do"],
  met: ["Input", "Operation", "Result"],
  boxes: [["source","Source","code","your folder"],["backend","Build backend","gear","turns it into files"],["wheel","Wheel","layers","finished, only to unpack"],["user","User","user","installs it"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "gcc not found", h: "Why does an installation suddenly compile?", 
      p: ["postcard has a new helper package, `fastrender`, partly written in C. On your Linux computer `pip install fastrender` takes one second. A colleague with a new Mac waits two minutes and then gets 300 lines of red, somewhere in the middle `command 'clang' failed`. The same package, the same version, the same command. Why does the installation do two entirely different things?",
          "Because there are two kinds of packages. A wheel is finished: a ZIP file that is only unpacked. An sdist, a source distribution, contains the source, and somebody still has to build it, here on the user’s computer. For Linux there was a fitting wheel, for the new Mac there was none, and so pip silently took the sdist. In this lesson we open a wheel, build one ourselves, and learn to read from the file name for whom it fits."],
      c: ["key","A wheel is unpacked, an sdist is built. Without a fitting wheel the user has to build."], on: ["user"], o: {"mem":{"l":"gcc not found","c":["no wheel for this Mac","pip takes the sdist and compiles","clang is missing, 300 lines of error"],"hl":[2]}},
      f: [["user","mem","good","pip takes the sdist and compiles"]], note: "fastrender-1.2-cp314-cp314-manylinux_2_28_x86_64.whl", m: ["no wheel for this Mac","pip takes the sdist and compiles","clang is missing, 300 lines of error"] },
    { tag: "CONCEPT", n: "Open a wheel", h: "What is inside?", 
      p: ["A wheel is a ZIP file with another ending. In it lie the packages exactly as they are to stand in `site-packages`: `postcard/__init__.py`, `postcard/cli.py`. Beside them a folder `postcard-1.4.0.dist-info` with four important files. `METADATA` contains name, version, dependencies and the text of the README. `WHEEL` says with what it was built and for which tags. `entry_points.txt` lists commands and plug-ins. `RECORD` lists every file with hash and size.",
          "What is not in it: `pyproject.toml`, tests, `setup.py`, and no code that runs during installation. This is a deliberate decision: installing a wheel executes nothing of the package. The installer checks RECORD, copies files, makes the commands out of the entry points, and is done. So it takes fractions of a second. Look into your own wheel now and then: `python -m zipfile -l dist/postcard-1.4.0-py3-none-any.whl`. It is the simplest test there is."],
      c: ["key","ZIP plus `dist-info`. Installing means copying, no code of the package runs."], on: ["wheel"], o: {"mem":{"l":"Open a wheel","c":["postcard-1.4.0-py3-none-any.whl","unzip into site-packages","import postcard works"],"hl":[2]}},
      f: [["wheel","mem","good","unzip into site-packages"]], note: "python -m zipfile -l dist/*.whl", m: ["postcard-1.4.0-py3-none-any.whl","unzip into site-packages","import postcard works"],
      table: [["File in dist-info","Contains"],["`METADATA`","name, version, dependencies, README"],["`WHEEL`","tags, which backend built it"],["`RECORD`","each file with SHA-256 and size"],["`entry_points.txt`","commands and plug-ins"]] },
    { tag: "CONCEPT", n: "The file name", h: "What does cp314-cp314-manylinux_2_28_x86_64 say?", 
      p: ["The name has five parts, separated by hyphens: distribution, version, Python tag, ABI tag, platform tag. `cp314` means CPython 3.14. The ABI tag names the binary interface for which C code was compiled. The platform names the operating system and processor. `py3-none-any` is the best of all: any Python 3, no ABI, any platform. That is every package made only of Python code, and it needs just one wheel for the whole world.",
          "An installer makes a list of all the tags that its own Python accepts, sorted from the best to the least. Then it looks for the wheel with the best tag. If none is in the list, the sdist remains. That is why the message `no matching distribution found` or a sudden compiler almost always has the same reason: too new a Python, a rare processor, or Alpine Linux. `uv pip debug` or `pip debug --verbose` shows the list of your computer."],
      c: ["key","Name, version, Python, ABI, platform. `py3-none-any` fits everywhere."], on: ["wheel"], o: {"mem":{"l":"The file name","c":["cp314-cp314-win_amd64","my tags: cp314, py3, any","fits on Windows, not on Linux"],"hl":[2]}},
      f: [["wheel","mem","good","my tags: cp314, py3, any"]], note: "{name}-{version}-{python}-{abi}-{platform}.whl", m: ["cp314-cp314-win_amd64","my tags: cp314, py3, any","fits on Windows, not on Linux"],
      table: [["Tag","Means"],["`py3-none-any`","pure Python, everywhere"],["`cp314-cp314-win_amd64`","CPython 3.14, Windows, 64 bit"],["`cp314-cp314t-…`","the free-threaded build of 3.14"],["`cp312-abi3-…`","CPython 3.12 and all later ones"],["`manylinux_2_28_x86_64`","Linux with glibc 2.28 or newer"],["`musllinux_1_2_aarch64`","Alpine and others, ARM"]] },
    { tag: "THEORY", n: "The sdist", h: "Why publish the source as well?", 
      p: ["The sdist, `postcard-1.4.0.tar.gz`, is the source as it is needed for building: code, `pyproject.toml`, licence, mostly tests, and a file `PKG-INFO`. Linux distributions and conda-forge build from it, users of rare platforms have at least a chance, and later you can still see from which source a release came. So publish both. `uv build` makes the sdist first, and then builds the wheel out of the sdist, not out of your folder.",
          "That has a good reason: if a file is missing in the sdist, the wheel cannot be built, and you notice it, not the user. But keep in mind that building an sdist means executing foreign code: the backend, and in setuptools a `setup.py` that may do anything. For this reason some companies allow only wheels: `--only-binary :all:` in pip, `--no-build` in uv. In a container without a compiler you want the same, since an error is better there than an attempt."],
      c: ["key","Publish both. But whoever installs an sdist runs foreign build code."], on: ["source"], o: {"mem":{"l":"The sdist","c":["uv build","sdist from the folder, wheel from the sdist","a missing file is noticed at once"],"hl":[2]}},
      f: [["source","mem","good","sdist from the folder, wheel from the sdist"]], note: "uv build   →   dist/postcard-1.4.0.tar.gz, dist/postcard-1.4.0-py3-none-any.whl", m: ["uv build","sdist from the folder, wheel from the sdist","a missing file is noticed at once"] },
    { tag: "CONCEPT", n: "The backend", h: "Who turns the folder into a wheel?", 
      p: ["pip and uv cannot build a wheel, they only call somebody: the backend from `[build-system]`. The interface consists of a few functions, laid down in PEP 517: `build_wheel(folder)` puts a wheel into the folder and returns its name, `build_sdist(folder)` does the same for the source, and `build_editable` for the editable installation. That is all. A backend is a Python module with these functions, and in this lesson’s program you see that forty lines are enough.",
          "So the front end, pip, uv or `build`, and the backend, Hatchling, setuptools, uv_build, are independent of each other. You can build a project with Hatchling using uv. That is the difference to the time before, when `python setup.py bdist_wheel` was both at once. If a build fails, this helps you to find the culprit: did the front end not get the build environment ready, or did the backend report an error?"],
      c: ["key","Front end calls, backend builds. A handful of functions lies between them."], on: ["backend"], o: {"mem":{"l":"The backend","c":["uv build","backend.build_wheel(\"dist\")","\"postcard-1.4.0-py3-none-any.whl\""],"hl":[2]}},
      f: [["backend","mem","good","backend.build_wheel(\"dist\")"]], note: "def build_wheel(wheel_directory, config_settings=None, metadata_directory=None) -> str", m: ["uv build","backend.build_wheel(\"dist\")","\"postcard-1.4.0-py3-none-any.whl\""] },
    { tag: "CONCEPT", n: "The editable install", h: "How can a change work without installing again?", 
      p: ["While developing you do not want to build a wheel after every line. `uv sync` therefore installs your own project as editable, and pip does it with `pip install -e .`. The backend builds a special, tiny wheel for this, with `build_editable`. It contains the same metadata and commands, but instead of your code only a file with the ending `.pth`, in which stands one line: the path to `src`. Python reads such files at the start and adds the path to `sys.path`.",
          "So `import postcard` finds your folder, and every change counts at the next start. What does not come along by itself is everything in the metadata: a new command under `[project.scripts]` or a new version exists only after the next `uv sync`. Compiled code has to be built again as well. And since your folder is imported directly, a file that would be missing in the real wheel is not noticed. It is a tool for developing, no proof that the release works."],
      c: ["key","Editable means: metadata and a signpost to your folder, no copy of the code."], on: ["source"], o: {"mem":{"l":"The editable install","c":["postcard.pth contains …/postcard/src","Python adds it to sys.path","changes count at the next start"],"hl":[2]}},
      f: [["source","mem","good","Python adds it to sys.path"]], note: "site-packages/_postcard.pth  →  C:/work/postcard/src", m: ["postcard.pth contains …/postcard/src","Python adds it to sys.path","changes count at the next start"] },
    { tag: "TRADE-OFF", n: "Which backend?", h: "Hatchling, setuptools or uv_build?", 
      p: ["For pure Python code each one is good, and the change costs three lines. uv_build is what `uv init` enters: fast, strict, almost without settings, no plug-ins. Hatchling can do more: version from the Git tag, own steps in the build, a sensible choice of files by `.gitignore`. setuptools is the oldest, can do everything including C extensions, and carries the habits of twenty years with it. If it runs in your project, nothing forces you to change.",
          "With compiled code the language decides. For C and C++ with CMake take scikit-build-core, for Meson meson-python, NumPy and SciPy use that. For Rust there is maturin, which also starts a project for you. For Cython setuptools is still the usual way. Ask first, however, whether you need compiled code at all: one line of C turns one wheel for everybody into thirty, a build matrix and support for platforms that you do not own."],
      c: ["key","Pure Python: what the tool suggests. Compiled: what fits the language."], on: ["backend"], o: {"mem":{"l":"Which backend?","c":["a Rust module","maturin","wheels per platform"],"hl":[2]}},
      f: [["backend","mem","good","maturin"]], note: "build-backend = \"hatchling.build\"", m: ["a Rust module","maturin","wheels per platform"],
      table: [["Situation","Backend"],["pure Python, simple","uv_build"],["pure Python, version from Git, own steps","Hatchling"],["C or Cython, existing project","setuptools"],["C++ with CMake","scikit-build-core"],["Rust","maturin"]] },
    { tag: "PROBLEM", n: "The missing file", h: "Why does the user not find the template?", 
      p: ["postcard loads `templates/hello.html`. At your place it works, at the user’s there is `FileNotFoundError`. The file is not in the wheel. Backends decide in different ways which files go along: Hatchling takes everything in the package that Git does not ignore, uv_build everything in the package folder, setuptools needs a file for other than `.py` files to be named or known through `MANIFEST.in`. Whoever changes the backend changes the content too, without a message.",
          "The second half of the mistake is mostly in the code: `open(\"postcard/templates/hello.html\")` looks in the current folder, not in the package. Right is `importlib.resources.files(\"postcard\") / \"templates\" / \"hello.html\"`, then `.read_text()`. And the third half: look. Unpack the wheel, compare the list with the last release, install it in an empty environment and test there. A CI step of ten seconds, and it finds what no test in your folder can find."],
      c: ["warn","Files are part of the release. Look into the wheel before you publish it."], bad: ["wheel"], o: {"mem":{"l":"The missing file","c":["hello.html missing in the wheel","list the content in CI, load with importlib.resources","found before the release"],"hl":[2]}},
      f: [["wheel","mem","bad","list the content in CI, load with importlib.resources"]], note: "files(\"postcard\").joinpath(\"templates/hello.html\").read_text(encoding=\"utf-8\")", m: ["hello.html missing in the wheel","list the content in CI, load with importlib.resources","found before the release"] },
    { tag: "CONCEPT", n: "Platform wheels", h: "Why are there forty files for NumPy?", 
      p: ["Compiled code fits one combination of Python version, operating system and processor. Five Python versions times Windows, macOS on two processors, Linux with glibc and with musl on two processors, and you are at thirty to forty. On Linux one problem is added: which system? The answer is manylinux. `manylinux_2_28` promises: runs on every Linux with glibc 2.28 or newer. To keep the promise, you compile in an old system, a container, since code compiled against a new glibc does not run on an old one.",
          "Foreign libraries are copied into the wheel: `auditwheel` does that on Linux, `delocate` on macOS, `delvewheel` on Windows. It is practical, but it has a price: if a hole is found in the OpenSSL that is packed in there, the system update does not help, every package needs a new release. Alpine uses musl instead of glibc, so it needs its own `musllinux` wheels. If they are missing, it compiles. This is the main reason to prefer `python:3.14-slim` to Alpine."],
      c: ["key","One wheel per Python, system and processor. manylinux names the oldest glibc that is enough."], on: ["wheel"], o: {"mem":{"l":"Platform wheels","c":["compiled on Ubuntu 26.04","needs a new glibc, fails on older servers","build in the manylinux container"],"hl":[2]}},
      f: [["wheel","mem","good","needs a new glibc, fails on older servers"]], note: "manylinux_2_28 = glibc 2.28 or newer", m: ["compiled on Ubuntu 26.04","needs a new glibc, fails on older servers","build in the manylinux container"] },
    { tag: "CONCEPT", n: "abi3 and t", h: "Can one wheel serve several versions?", v: "Python 3.15", 
      p: ["Normally C code is bound to one minor version, because it sees the inside of objects. Whoever restricts themselves to the stable ABI, a smaller, fixed selection of functions, can say `cp312-abi3`: compiled with 3.12, runs on 3.12 and on every later one. One wheel per platform instead of five, and when a new Python appears, it works on the first day. The price is a little speed and some missing functions. `cryptography` does this, for example.",
          "The free-threaded build, without the GIL, has another ABI with a `t`: `cp314-cp314t`. A normal wheel does not fit there, and the old `abi3` does not either. For this Python 3.15 has brought `abi3t`: with the tag `cp315-abi3.abi3t` one wheel fits both builds, from 3.15 on. For 3.14t you need a wheel of its own. So if a package is suddenly compiled under free-threaded Python, now you know which tag is missing."],
      c: ["key","`abi3` serves all later versions, `t` marks the build without the GIL, `abi3t` joins both from 3.15 on."], on: ["wheel"], o: {"mem":{"l":"abi3 and t","c":["cp312-abi3-win_amd64","Python 3.12, 3.13, 3.14, 3.15","one wheel instead of four"],"hl":[2]}},
      f: [["wheel","mem","good","Python 3.12, 3.13, 3.14, 3.15"]], note: "cp315-abi3.abi3t-manylinux_2_28_x86_64", m: ["cp312-abi3-win_amd64","Python 3.12, 3.13, 3.14, 3.15","one wheel instead of four"] },
    { tag: "SOLUTION", n: "cibuildwheel", h: "Who builds all of these?", 
      p: ["Not you by hand. cibuildwheel runs in CI, on GitHub Actions for example with a job each for Linux, Windows and macOS. For each Python version it calls your backend, on Linux in the manylinux container, repairs the wheel with auditwheel, installs it in a fresh environment, and starts your tests against it. In the end the finished files lie in a folder. The configuration stands in `pyproject.toml` under `[tool.cibuildwheel]`, often three lines.",
          "The settings you need first: `build` and `skip` with patterns such as `cp31?-*`, `test-command = \"pytest {project}/tests\"`, and `test-groups`. With version 4 the free-threaded builds come along without being switched on, and Linux is built in `manylinux_2_28` unless you say otherwise. ARM is built best on ARM machines, for emulation is ten times slower. For pure Python code you need nothing of all this: `uv build`, one file, done."],
      c: ["key","Build, repair, install, test, for each combination. Never by hand."], on: ["backend"], o: {"mem":{"l":"cibuildwheel","c":["5 Pythons × 6 platforms","cibuildwheel in CI","30 tested wheels"],"hl":[2]}},
      f: [["backend","mem","good","cibuildwheel in CI"]], note: "[tool.cibuildwheel]   build = \"cp312-* cp313-* cp314-*\"   test-command = \"pytest {project}/tests\"", m: ["5 Pythons × 6 platforms","cibuildwheel in CI","30 tested wheels"] },
    { tag: "INTERVIEW", n: "Wheel or sdist", h: "“What happens during pip install?”", 
      p: ["Tell it as a way: pip asks the index for the files of the project, picks by version and `requires-python`, then looks for the wheel with the best tag. It loads it, checks the hash, unpacks it into `site-packages`, writes RECORD, and makes the commands. If there is no fitting wheel, it takes the sdist, makes an empty environment, installs `requires`, calls `build_wheel` of the backend, and then installs the wheel obtained this way. So it always ends with a wheel.",
          "Follow-ups: “Why are there many wheels for NumPy and only one for requests?” Compiled code against pure Python. “What does manylinux mean?” A promise about the oldest glibc. “Why does it compile on Alpine?” musl, and no musllinux wheel. “Can a package run code during installation?” With a wheel no, with an sdist yes, and that is a point for the safety of the supply chain. Whoever says this without being asked has understood it."],
      c: ["key","Index, best tag, hash, unpack. The sdist is the detour, and it runs code."], on: ["user"], o: {"mem":{"l":"Wheel or sdist","c":["“Why does it compile here?”","which tags does this Python accept?","no wheel fits, so the sdist"],"hl":[2]}},
      f: [["user","mem","good","which tags does this Python accept?"]], note: "pip download --only-binary :all: fastrender", m: ["“Why does it compile here?”","which tags does this Python accept?","no wheel fits, so the sdist"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["A wheel is a ZIP file whose content is copied, an sdist is source that still has to be built. The file name tells for whom it fits: Python, ABI, platform, and `py3-none-any` fits all. Front ends such as pip and uv call the backend, and the backend makes the file. Choose the one your tool suggests, as long as your code is pure Python.",
          "If a compiler starts by surprise, a tag is missing. Compile only if you must, and then with cibuildwheel, or once with the stable ABI. And before every release: list the content of the wheel, install it in an empty environment and test that. How this file gets to the users, with which number and safely, is the topic of the next lesson."],
      c: ["key","Read the name, look inside, test what is installed."], on: ["wheel"], o: {"mem":{"l":"The rules","c":["folder","backend","wheel: tested, listed, ready to publish"],"hl":[2]}},
      f: [["wheel","mem","good","backend"]], note: "uv build && python -m zipfile -l dist/*.whl", m: ["folder","backend","wheel: tested, listed, ready to publish"],
      table: [["Symptom","Cause"],["suddenly compiles","no wheel with a fitting tag"],["file missing at the user’s","not in the wheel, or `open` with a relative path"],["`GLIBC_2.38 not found`","compiled on too new a system"],["works, but not on 3.14t","`cp314t` wheel is missing"],["Alpine takes minutes","no `musllinux` wheel"]] },
  ],
  code: { title: 'PYTHON', name: "build_wheel.py", src: `# A build backend in small: folder -> wheel, and an installation that is only copying
import base64
import hashlib
import importlib
import pathlib
import sys
import tempfile
import zipfile

root = pathlib.Path(tempfile.mkdtemp())
source = {
    "postcard/__init__.py": "from importlib.resources import files\\n"
                            "def hello():\\n"
                            "    return files(__name__).joinpath('templates/hello.txt').read_text()\\n",
    "postcard/templates/hello.txt": "Dear reader",
}
for name, text in source.items():
    path = root / "src" / name
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text, encoding="utf-8", newline="\\n")      # same bytes on Windows too

def build_wheel(folder, name="postcard", version="1.4.0", tag="py3-none-any"):
    info = f"{name}-{version}.dist-info"
    files = {p.relative_to(root / "src").as_posix(): p.read_bytes()
             for p in sorted((root / "src").rglob("*")) if p.is_file()}
    files[f"{info}/METADATA"] = f"Metadata-Version: 2.4\\nName: {name}\\nVersion: {version}\\n".encode()
    files[f"{info}/WHEEL"] = f"Wheel-Version: 1.0\\nGenerator: mini 1\\nRoot-Is-Purelib: true\\nTag: {tag}\\n".encode()
    files[f"{info}/entry_points.txt"] = b"[console_scripts]\\npostcard = postcard:hello\\n"
    record = ""
    for path, data in files.items():
        digest = base64.urlsafe_b64encode(hashlib.sha256(data).digest()).rstrip(b"=").decode()
        record += f"{path},sha256={digest},{len(data)}\\n"
    files[f"{info}/RECORD"] = (record + f"{info}/RECORD,,\\n").encode()
    wheel = pathlib.Path(folder) / f"{name}-{version}-{tag}.whl"
    with zipfile.ZipFile(wheel, "w", zipfile.ZIP_DEFLATED) as z:
        for path, data in files.items():
            z.writestr(zipfile.ZipInfo(path, (2026, 1, 1, 0, 0, 0)), data)      # fixed time: same bytes
    return wheel

def install(wheel, site):
    with zipfile.ZipFile(wheel) as z:
        record = next(n for n in z.namelist() if n.endswith(".dist-info/RECORD"))
        for line in z.read(record).decode().splitlines():
            path, digest, _ = line.rsplit(",", 2)
            if digest:
                real = base64.urlsafe_b64encode(hashlib.sha256(z.read(path)).digest()).rstrip(b"=").decode()
                if digest != "sha256=" + real:
                    raise ValueError(f"{path} was changed")
        z.extractall(site)

wheel = build_wheel(root)
print(wheel.name)
with zipfile.ZipFile(wheel) as z:
    for item in z.infolist():
        print("  ", item.filename, item.file_size if "RECORD" not in item.filename else "")
again = hashlib.sha256(wheel.read_bytes()).hexdigest()
print("built twice, same bytes:", hashlib.sha256(build_wheel(root).read_bytes()).hexdigest() == again)

site = root / "site-packages"
install(wheel, site)
sys.path.insert(0, str(site))
importlib.invalidate_caches()
for name in [m for m in sys.modules if m.split(".")[0] == "postcard"]:
    del sys.modules[name]                       # forget an older copy from another program
import postcard
print("installed:", postcard.hello(), "| from site-packages:", "site-packages" in postcard.__file__)
from importlib.metadata import version
print("metadata says", version("postcard"))`, out: `postcard-1.4.0-py3-none-any.whl
   postcard/__init__.py 122
   postcard/templates/hello.txt 11
   postcard-1.4.0.dist-info/METADATA 52
   postcard-1.4.0.dist-info/WHEEL 77
   postcard-1.4.0.dist-info/entry_points.txt 44
   postcard-1.4.0.dist-info/RECORD 
built twice, same bytes: True
installed: Dear reader | from site-packages: True
metadata says 1.4.0
` },
  codes: [{ title: 'PYTHON', name: "pick_wheel.py", src: `# How an installer chooses: the first of its own tags for which there is a wheel
from itertools import product

FILES = [
    "fastrender-1.2-cp314-cp314-manylinux_2_28_x86_64.whl",
    "fastrender-1.2-cp314-cp314t-manylinux_2_28_x86_64.whl",
    "fastrender-1.2-cp312-abi3-win_amd64.whl",
    "fastrender-1.2-cp312-abi3-macosx_11_0_x86_64.whl",
    "fastrender-1.2.tar.gz",
]

def tags_of(filename):
    *_, py, abi, platform = filename.removesuffix(".whl").split("-")
    return set(product(py.split("."), abi.split("."), platform.split(".")))      # cp315-abi3.abi3t-…

def supported(minor, platforms, *, free_threaded=False):
    """All tags this Python accepts, the best one first."""
    me = f"cp3{minor}"
    abi = me + ("t" if free_threaded else "")
    for p in platforms:
        yield me, abi, p
    for m in range(minor, 1, -1):                       # stable ABI: compiled for this one or an older one
        for p in platforms:
            if not free_threaded:
                yield f"cp3{m}", "abi3", p
            if m >= 15:
                yield f"cp3{m}", "abi3t", p
    for p in (*platforms, "any"):
        yield "py3", "none", p

def glibc(minor, arch="x86_64"):                        # newer systems accept wheels for older ones
    return [f"manylinux_2_{n}_{arch}" for n in range(minor, 16, -1)]

def choose(files, tags):
    wheels = [f for f in files if f.endswith(".whl")]
    for tag in tags:
        for f in wheels:
            if tag in tags_of(f):
                return f
    return next((f for f in files if f.endswith(".tar.gz")), "nothing fits")

for who, tags in {
    "3.14, Linux with glibc 2.39": supported(14, glibc(39)),
    "3.14, Linux with glibc 2.17": supported(14, glibc(17)),
    "3.14t, Linux": supported(14, glibc(39), free_threaded=True),
    "3.15, Windows": supported(15, ["win_amd64"]),
    "3.14, Mac with ARM": supported(14, ["macosx_15_0_arm64", "macosx_11_0_arm64"]),
    "3.14, Alpine": supported(14, ["musllinux_1_2_x86_64"]),
}.items():
    found = choose(FILES, tags)
    print(f"{who:28} {found.removeprefix('fastrender-1.2')}{'   <- must be built' if found.endswith('.gz') else ''}")`, out: `3.14, Linux with glibc 2.39  -cp314-cp314-manylinux_2_28_x86_64.whl
3.14, Linux with glibc 2.17  .tar.gz   <- must be built
3.14t, Linux                 -cp314-cp314t-manylinux_2_28_x86_64.whl
3.15, Windows                -cp312-abi3-win_amd64.whl
3.14, Mac with ARM           .tar.gz   <- must be built
3.14, Alpine                 .tar.gz   <- must be built
` }],
  quiz: [["What does an installer do with a wheel?",["It runs setup.py","It compiles the source","It checks and copies files, without running code of the package"],2,"Everything is finished. Only an sdist has to be built."],["What does `py3-none-any` mean?",["Runs on any platform with Python 3, no compiled code","Runs on no platform yet","Only for testing"],0,"One wheel for all."],["`pip install` suddenly starts a compiler. What is the reason?",["The package is broken","There is no wheel with a fitting tag, so the sdist is built","The cache is full"],1,"Too new a Python, a rare processor, or Alpine."]],
  cheat: ["Wheel = ZIP: packages + `name-version.dist-info` (METADATA, WHEEL, RECORD, entry_points.txt).","Name: `{name}-{version}-{python}-{abi}-{platform}.whl`; `py3-none-any` fits everywhere.","No fitting wheel → sdist → build on the user’s computer, with foreign code and a compiler.","`uv build`: folder → sdist → wheel. Look inside: `python -m zipfile -l dist/*.whl`.","Backends: uv_build, Hatchling (pure Python), setuptools, scikit-build-core, meson-python, maturin.","`manylinux_2_28`: glibc ≥ 2.28; Alpine needs `musllinux`; `abi3`: this version and later; `t`: no GIL.","Compiled code: cibuildwheel in CI builds, repairs and tests all combinations.","Data files: `importlib.resources.files(\"postcard\")`, never a path relative to the current folder."],
}),
/* == end wheels-build-backends == */
};
