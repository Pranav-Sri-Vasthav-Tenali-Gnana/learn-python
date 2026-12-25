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
};
