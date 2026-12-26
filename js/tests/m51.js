export default {
/* == github-actions-python == */
'github-actions-python': [
  ["m", "What do two jobs of the same workflow share by default?", ["The folder of the repository","Nothing, each has a fresh machine","The installed packages","The environment variables of the steps"], 1, "Files are handed on as artifacts, small values as outputs."],
  ["m", "What does `needs: [test]` do?", ["It installs pytest","It repeats the job test","The job starts only when test is green","It joins both jobs"], 2, "Without it jobs run side by side."],
  ["m", "Why is `actions/checkout` mostly the first step?", ["The runner does not have your repository at the beginning","It installs Python","It checks the rights","It cleans the machine"], 0, "The machine is empty."],
  ["m", "Your version comes from Git tags, and the pipeline calculates 0.1.dev1. What is missing?", ["A newer Python","A token","The matrix","`fetch-depth: 0`, because checkout fetches only the last commit"], 3, "Without history there are no tags."],
  ["m", "What does `uv sync --locked` do if `uv.lock` does not match `pyproject.toml`?", ["It renews the lock file","It ends with an error","It ignores the difference","It installs the newest versions"], 1, "`--frozen` would install without comparing."],
  ["m", "For which runs is `cancel-in-progress: true` wrong?", ["For tests in pull requests","For linting","For deployments","For documentation in a branch"], 2, "An interrupted update leaves half a state."],
  ["m", "What belongs into the key of a package cache?", ["System, Python version and hash of the lock file","The time","The number of the run","Only the name of the project"], 0, "Everything the content depends on, nothing that always changes."],
  ["m", "What do `restore-keys` do?", ["They delete old entries","They encrypt the cache","They restore the repository","On a miss they take the newest entry with a fitting beginning"], 3, "So only the difference has to be loaded."],
  ["m", "May a pipeline rely on the cache?", ["Yes, it always exists","No, it must be right without it, only slower","Yes, for 90 days","Only on Linux"], 1, "Results that are needed are artifacts."],
  ["m", "What does the matrix `python: [3.13, 3.14]`, `os: [linux, windows]` produce?", ["2 jobs","3 jobs","4 jobs","1 job with four steps"], 2, "Every combination is a job."],
  ["m", "Why write Python versions in the matrix in quotation marks?", ["`3.10` without them is the number 3.1","YAML knows no dots","For Windows","It makes no difference"], 0, "YAML reads 3.10 as a floating-point number."],
  ["m", "When do you switch `fail-fast` off?", ["Always when deploying","If the tests are slow","Never","If you want to know on which versions a library fails"], 3, "Otherwise the first red one cancels the rest."],
  ["m", "Tests against the PostgreSQL service sometimes fail with \"connection refused\". What helps?", ["More memory","A health check, so that the job waits until it is ready","A repetition of all tests","SQLite"], 1, "`--health-cmd pg_isready` in the options."],
  ["m", "What is the difference between an artifact and a cache?", ["None","A cache is larger","An artifact is a result others rely on, a cache only saves time","Artifacts are for images only"], 2, "A cache can be missing at any time."],
  ["m", "Why \"build once\"?", ["So that exactly the thing that was tested goes to production","To save registry space","Because builds are forbidden twice","So that the tag is shorter"], 0, "A second build may get another base image."],
  ["m", "What is dangerous about `pull_request_target`?", ["It is slow","It works only for main","It does not run tests","It has your secrets, so foreign code must never run in it"], 3, "It is meant for labels and comments."],
  ["m", "How do you use the title of a pull request in `run:` safely?", ["With `${{ }}` in quotation marks","As an environment variable, `\"$TITLE\"`","Not at all possible","With base64 in the title"], 1, "`${{ }}` is inserted before the shell reads the line."],
  ["m", "What does OIDC replace in a pipeline?", ["The runner","The lock file","Stored long-lived keys for the cloud or PyPI","The code review"], 2, "The job shows a signed certificate and gets a token for minutes."],
  ["m", "What is the risk of `uses: someone/action@v3`?", ["The tag can be moved to other code, which runs with your token","v3 is always out of date","It works only once","It needs Docker"], 0, "Fix the commit, by a workflow lock file or in full."],
  ["m", "Why keep the logic in scripts and not in the YAML?", ["YAML is not permitted for that","Scripts need no rights","GitHub limits YAML to 100 lines","You can run and test it at home"], 3, "The workflow then says only when, where and with which rights."],
  ["o", `from itertools import product
matrix = {"python": ["3.13", "3.14"], "os": ["linux", "windows"]}
jobs = [dict(zip(matrix, v)) for v in product(*matrix.values())]
exclude = {"os": "windows", "python": "3.13"}
jobs = [j for j in jobs if not exclude.items() <= j.items()]
print(len(jobs), jobs[-1])`, ["4 {'python': '3.14', 'os': 'windows'}","3 {'python': '3.14', 'os': 'windows'}","3 {'python': '3.13', 'os': 'linux'}","2 {'python': '3.14', 'os': 'linux'}"], 1, "`<=` on items asks: is it contained in the job?"],
  ["o", `print([str(v) for v in (3.9, 3.10, 3.11)], "3.10" in [str(3.10)])`, ["['3.9', '3.10', '3.11'] True","['3.9', '3.1', '3.11'] True","['3.9', '3.1', '3.11'] False","['3.9', '3.10', '3.11'] False"], 2, "That is why versions are always written as text."],
  ["o", `from hashlib import sha256
def key(lock, python="3.14"): return f"uv-{python}-{sha256(lock.encode()).hexdigest()[:8]}"
a, b = key("httpx==0.27"), key("httpx==0.28")
print(a == key("httpx==0.27"), a == b, a.startswith("uv-3.14-") and b.startswith("uv-3.14-"), a == key("httpx==0.27", "3.15"))`, ["True False True False","True True True False","False False True False","True False False True"], 0, "The same content gives the same key, everything else a new one with a common beginning."],
  ["o", `entries = ["uv-3.14-aaa", "uv-3.15-bbb", "uv-3.14-ccc"]
def restore(key, *prefixes):
    if key in entries: return key
    for p in prefixes:
        for e in reversed(entries):
            if e.startswith(p): return e
print(restore("uv-3.14-aaa", "uv-3.14-"), restore("uv-3.14-zzz", "uv-3.14-", "uv-"), restore("uv-3.13-x", "uv-3.13-"))`, ["uv-3.14-ccc uv-3.14-ccc None","uv-3.14-aaa uv-3.14-aaa None","uv-3.14-aaa uv-3.15-bbb uv-3.14-ccc","uv-3.14-aaa uv-3.14-ccc None"], 3, "The exact key first, then the newest with a fitting beginning."],
  ["o", `jobs = {"lint": (1, []), "test": (4, []), "build": (2, ["lint"]), "deploy": (1, ["test", "build"])}
end = {}
def finish(name):
    if name not in end:
        minutes, needs = jobs[name]
        end[name] = minutes + max(map(finish, needs), default=0)
    return end[name]
print(finish("deploy"), end["build"], sum(m for m, _ in jobs.values()))`, ["8 3 8","5 3 8","5 2 8","4 3 5"], 1, "The longest chain is test → deploy: 4 + 1."],
  ["o", `state = {}
def run(name, ok, needs=()):
    state[name] = "skipped" if any(state[n] != "ok" for n in needs) else "ok" if ok else "failed"
run("lint", False); run("test", True); run("build", True, ["lint", "test"]); run("deploy", True, ["build"])
print(list(state.values()))`, ["['failed', 'ok', 'ok', 'ok']","['failed', 'skipped', 'skipped', 'skipped']","['failed', 'ok', 'skipped', 'skipped']","['failed', 'ok', 'failed', 'failed']"], 2, "What depends on a red job is left out, all along the chain."],
  ["o", `p = 0.001
for tests in (10, 100, 1000):
    print(f"{1 - (1 - p) ** tests:.0%}", end=" ")`, ["1% 10% 63%","1% 10% 100%","0% 1% 10%","10% 100% 1000%"], 0, "Many slightly shaky tests make a very shaky run."],
  ["o", `import shlex
title = 'fix"; rm -rf /; "'
template = f'echo "{title}"'
print(template.count(";"), shlex.split(f"echo {shlex.quote(title)}") == ["echo", title])`, ["0 True","2 False","0 False","2 True"], 3, "Inserted as it is, two semicolons separate commands. Quoted it is one argument."],
  ["o", `def machine_minutes(pushes, minutes, cancel):
    total = 0
    for i, at in enumerate(pushes):
        later = pushes[i + 1] if i + 1 < len(pushes) else None
        total += min(minutes, later - at) if cancel and later is not None else minutes
    return total
print(machine_minutes([0, 3, 20], 6, False), machine_minutes([0, 3, 20], 6, True))`, ["18 12","18 15","18 6","23 15"], 1, "The first is cancelled after 3 minutes, the second had already finished."],
  ["o", `granted = {"contents": "read"}
def may(job, right, level):
    rights = job.get("permissions", granted)
    order = ["none", "read", "write"]
    return order.index(rights.get(right, "none")) >= order.index(level)
release = {"permissions": {"id-token": "write"}}
print(may({}, "contents", "read"), may({}, "contents", "write"), may(release, "id-token", "write"), may(release, "contents", "read"))`, ["True False True True","True True True True","True False True False","False False True False"], 2, "A job with its own `permissions` loses all that is not listed there."],
  ["o", `tests = {"a": 9, "b": 7, "c": 3, "d": 3, "e": 2}
groups = [[], [], []]
for name, seconds in sorted(tests.items(), key=lambda t: -t[1]):
    min(groups, key=lambda g: sum(tests[n] for n in g)).append(name)
print(groups, max(sum(tests[n] for n in g) for g in groups))`, ["[['a'], ['b'], ['c', 'd', 'e']] 9","[['a', 'd'], ['b', 'e'], ['c']] 12","[['a'], ['b', 'e'], ['c', 'd']] 9","[['a', 'b'], ['c', 'd'], ['e']] 16"], 0, "The longest first, always to the emptiest group. After d the groups have 9, 7 and 6 seconds, so e goes to the last one."],
  ["o", `import re
line = "uses: actions/checkout@v6"
pinned = "uses: actions/checkout@" + "a1" * 20
print([bool(re.search(r"@[0-9a-f]{40}$", s)) for s in (line, pinned, pinned[:-1])])`, ["[True, True, False]","[False, True, True]","[False, False, False]","[False, True, False]"], 3, "A full commit has 40 hexadecimal digits."],
  ["t", "Describe a good CI pipeline for a Python service.", "On each pull request and each push to main. A quick job with formatting, lint and types answers in under a minute. In parallel the tests run on the Python version of the image, against a real PostgreSQL with a health check, with packages installed by uv sync --locked and a cache keyed by the lock file. Old runs of a branch are cancelled, and there are time limits. After a merge the image is built once, pushed with the commit as its tag, and handed on by its digest. The token has only reading rights, the registry is accessed by OIDC. The logic is in scripts that also run on a laptop."],
  ["t", "How does a cache in CI work, and what mistakes are made with it?", "A folder is stored under a key and restored in the next run with the same key; an entry is never overwritten. The key contains the operating system, the Python version and the hash of the lock file, and restore keys allow the use of a similar entry. Mistakes are a key without a hash, so that the content becomes old, a key with the run number, so that there is never a hit, caching the virtual environment instead of the downloads, caching test results that depend on more than the key, and relying on the cache. It should be possible to delete it at any time without a run becoming wrong."],
  ["t", "When is a matrix useful, and how do you keep it small?", "For a library that promises several Python versions or systems, because differences only show up there. I test all versions on Linux and only the oldest and newest on Windows and macOS, plus one job with the lowest permitted versions of the dependencies, because otherwise the lower bounds are only claims. fail-fast is off so that I see all failures. For a service that runs in my own image a matrix is a waste; there one job with the version of the image is right, and perhaps one with the coming version that is allowed to fail. Versions are written as text, or 3.10 becomes 3.1."],
  ["t", "How do you bring a database into the tests of the pipeline?", "The same product and main version as in production, because SQLite differs in types, locks and SQL. Either as a service container of the job with a health check, or with testcontainers from a fixture, which works the same on a laptop. The schema is created by the real migrations, so these are tested as well. Each test runs in a transaction that is rolled back, and with parallel tests each worker gets a database of its own. For speed durability is switched off, since the data are thrown away anyway. Passwords for it are not secrets and may stand in the file."],
  ["t", "What does \"build once, deploy many\" mean, and why is it important?", "The artifact is built exactly once, after or together with the tests, and the same one passes through all stages. It is identified by something that cannot change, for images the digest. If every stage builds again, a new base image, another version of a package or a different clock can slip in, and production runs something that nobody has tested. It also makes a rollback easy: the old digest still exists. Differences between the stages come only from configuration outside the image. The pipeline hands on the digest as an output of the build job."],
  ["t", "How do you protect a pipeline against malicious pull requests?", "Code from forks runs only with pull_request, without secrets and with a reading token, and the first run of a new contributor needs approval. pull_request_target is used only for work that does not execute foreign code. Text from outside, such as titles or branch names, reaches the shell only through environment variables. There are no self-hosted runners for public repositories. Caches written by a branch are not read by main. Secrets are bound to an environment with approval. A tool such as zizmor checks the workflows, and changes to them need a review by the owners."],
  ["t", "What are the advantages of OIDC over stored access keys?", "With a stored key there is a long-lived secret that can leak in logs, by a compromised action or a former employee, and that must be rotated. With OIDC the platform issues a signed token for each run which states repository, branch, workflow and environment. The cloud checks these claims against a rule and hands out credentials for a few minutes. So nothing has to be stored, the rights can be limited to main or to an approved environment, and each access can be traced to a run. The rule must be precise, because a pattern that is too wide lets other repositories in."],
  ["t", "Third-party actions run with your token. How do you limit the risk?", "I use few of them and prefer those of known publishers or a simple command. The version is fixed to a commit, with the workflow lock file or the full hash, since tags can be moved, as happened with a widespread action in 2025. Updates come as pull requests from a bot after some days of waiting, and the difference is looked at. The token has minimal permissions per job, and jobs with secrets do not run any unnecessary action. The organisation can permit only certain actions. For critical steps, outgoing connections of the runner can be restricted or watched."],
  ["t", "Your pipeline takes fifteen minutes. How do you make it faster?", "First I measure: duration per job and step, and pytest --durations. Then the order of the profit: caching packages and image layers, running independent jobs in parallel, tests on all cores with xdist, and dividing them over several machines by their duration. Tests that sleep get a fake clock or wait for an event. Fixtures that build the schema again for each test are replaced by transactions. Quick checks get a job of their own, so that the first answer is early. Slow end-to-end tests run only after the merge or at night. Old runs of the same branch are cancelled."],
  ["t", "How do you deal with flaky tests?", "I treat them as bugs, because they destroy the trust in red. A failure without a change is recorded, and the test is moved into quarantine within a day, with a ticket and an owner, so that it does not block others. Then I look for the cause: real time, a fixed port, the order of tests, shared data, random numbers, the network, too short waiting. Running it a hundred times and in random order helps to reproduce it. Automatic repetition is at most a stopgap and must be counted, because it also hides real race conditions of the program."],
  ["c", "The matrix", "Write `expand(matrix)`: a list of jobs (dicts). All keys except `include` and `exclude` are axes with lists; the combinations come in the order of `itertools.product`. `exclude`: a list of dicts; a combination that contains all pairs of one of them is removed. Then `include`, one dict after another: it is added to every **original** combination whose axis values it would not change (if it names no axis, that is all of them); if it fits none, it becomes a job of its own at the end. Values added earlier by an include may be overwritten. A job made by an include is never extended by a later include. An include that only repeats axis values of an existing combination changes nothing. Without axes there are only the jobs from `include`.", `from itertools import product

def expand(matrix):
    axes = matrix
    return [dict(zip(axes, values)) for values in product(*axes.values())]`, `assert expand({"v": ["1", "2"], "os": ["l", "w"]}) == [{"v": "1", "os": "l"}, {"v": "1", "os": "w"}, {"v": "2", "os": "l"}, {"v": "2", "os": "w"}]
assert expand({"v": ["1", "2"], "os": ["l", "w"], "exclude": [{"v": "1", "os": "w"}, {"v": "2", "x": "?"}]}) == [{"v": "1", "os": "l"}, {"v": "2", "os": "l"}, {"v": "2", "os": "w"}]
assert expand({"v": ["1", "2"], "include": [{"color": "green"}]}) == [{"v": "1", "color": "green"}, {"v": "2", "color": "green"}]
assert expand({"v": ["1", "2"], "include": [{"color": "green"}, {"v": "2", "color": "red"}]}) == [{"v": "1", "color": "green"}, {"v": "2", "color": "red"}]
assert expand({"v": ["1"], "include": [{"v": "3"}, {"v": "3", "x": 1}]}) == [{"v": "1"}, {"v": "3"}, {"v": "3", "x": 1}]
assert expand({"v": ["1"], "include": [{"v": "1"}]}) == [{"v": "1"}]
assert expand({"include": [{"a": 1}, {"b": 2}]}) == [{"a": 1}, {"b": 2}] and expand({"v": []}) == []
m = {"v": ["1"], "include": [{"x": 1}]}; expand(m)[0]["x"] = 9
assert m == {"v": ["1"], "include": [{"x": 1}]}`, `from itertools import product

def expand(matrix):
    axes = {k: v for k, v in matrix.items() if k not in ("include", "exclude")}
    originals = [dict(zip(axes, values)) for values in product(*axes.values())] if axes else []
    originals = [o for o in originals if not any(e.items() <= o.items() for e in matrix.get("exclude", []))]
    jobs = [dict(o) for o in originals]
    extra = []
    for entry in matrix.get("include", []):
        fits = [i for i, o in enumerate(originals) if all(o[k] == v for k, v in entry.items() if k in axes)]
        for i in fits:
            jobs[i].update(entry)
        if not fits:
            extra.append(dict(entry))
    return jobs + extra`],
  ["c", "Run the jobs", "Write `simulate(jobs)`. `jobs` is a dict from the name to a dict with `minutes`, and optionally `needs` (list), `ok` (default True) and `always` (default False). Jobs without a dependency start at 0, the others as soon as **all** their `needs` have ended. If one of these did not end with `\"success\"`, the job is `\"skipped\"`, takes no time and ends when the last of its needs has ended; except with `always`, then it runs all the same. Return a dict from the name to `(state, end)` with the states `\"success\"`, `\"failure\"`, `\"skipped\"`, in the order of `jobs`. An unknown name in `needs` or a circle raises `ValueError`.", `def simulate(jobs):
    clock, out = 0, {}
    for name, job in jobs.items():
        clock += job["minutes"]
        out[name] = ("success", clock)
    return out`, `r = simulate({"deploy": {"minutes": 1, "needs": ["test", "build"]}, "lint": {"minutes": 1}, "test": {"minutes": 4}, "build": {"minutes": 2, "needs": ["lint"]}})
assert r == {"deploy": ("success", 5), "lint": ("success", 1), "test": ("success", 4), "build": ("success", 3)} and list(r) == ["deploy", "lint", "test", "build"]
r = simulate({"a": {"minutes": 2, "ok": False}, "b": {"minutes": 5}, "c": {"minutes": 9, "needs": ["a", "b"]}, "d": {"minutes": 1, "needs": ["c"]},
              "report": {"minutes": 1, "needs": ["c", "a"], "always": True}})
assert r["c"] == ("skipped", 5) and r["d"] == ("skipped", 5) and r["report"] == ("success", 6) and r["a"] == ("failure", 2)
assert simulate({}) == {}
for bad in ({"a": {"minutes": 1, "needs": ["x"]}}, {"a": {"minutes": 1, "needs": ["b"]}, "b": {"minutes": 1, "needs": ["a"]}}, {"a": {"minutes": 1, "needs": ["a"]}}):
    try: simulate(bad)
    except ValueError: pass
    else: assert False, bad
big = {f"j{i}": {"minutes": 1, "needs": [f"j{i + 1}"] if i < 3000 else []} for i in range(3001)}
assert simulate(big)["j0"] == ("success", 3001), "a long chain, the last one first"`, `from graphlib import CycleError, TopologicalSorter

def simulate(jobs):
    graph = {name: job.get("needs", []) for name, job in jobs.items()}
    if any(n not in jobs for needs in graph.values() for n in needs):
        raise ValueError("unknown job in needs")
    try:
        order = list(TopologicalSorter(graph).static_order())
    except CycleError as e:
        raise ValueError("jobs depend on each other in a circle") from e
    out = {}
    for name in order:
        job = jobs[name]
        start = max((out[n][1] for n in graph[name]), default=0)
        if not job.get("always") and any(out[n][0] != "success" for n in graph[name]):
            out[name] = ("skipped", start)
        else:
            out[name] = ("success" if job.get("ok", True) else "failure", start + job["minutes"])
    return {name: out[name] for name in jobs}`],
  ["c", "Check the workflow", "Write `audit(workflow)` for a workflow that has been read into a dict. Return a sorted list of findings without repetitions: `\"permissions\"` if neither the workflow nor **every** job has `permissions`; `\"timeout:<job>\"` if a job has no `timeout-minutes`; `\"pin:<action>\"` for each `uses` whose part after `@` is not a full commit of 40 hexadecimal digits (local actions that begin with `./` are fine; without `@` it is a finding too), with the name before the `@`; `\"injection:<job>\"` if a `run` contains an expression `${{ … }}` with `github.event.` or `github.head_ref`; `\"target:<job>\"` if the workflow starts on `pull_request_target` and the job uses `actions/checkout`. `on` can be a text, a list or a dict. Note: YAML makes the key `on` into `True`, so accept both.", `def audit(workflow):
    found = []
    for name, job in workflow["jobs"].items():
        if "timeout-minutes" not in job: found.append(f"timeout:{name}")
    return found`, `sha = "0123456789abcdef0123456789abcdef01234567"
good = {"on": ["push"], "permissions": {"contents": "read"}, "jobs": {"t": {"timeout-minutes": 5, "steps": [
    {"uses": f"actions/checkout@{sha}"}, {"uses": "./local"}, {"run": "echo \${{ github.sha }} \\"$TITLE\\"", "env": {"TITLE": "\${{ github.event.issue.title }}"}}]}}}
assert audit(good) == []
bad = {True: {"pull_request_target": None}, "jobs": {"b": {"steps": [{"uses": "actions/checkout@v6"}, {"uses": "actions/checkout@v6"}, {"uses": "x/y"}, {"run": "echo '\${{github.event.pull_request.title}}'"}]},
       "a": {"permissions": {}, "timeout-minutes": 1, "steps": [{"run": "git switch \${{ github.head_ref }}"}, {"run": "ls"}]}}}
assert audit(bad) == ["injection:a", "injection:b", "permissions", "pin:actions/checkout", "pin:x/y", "target:b", "timeout:b"], audit(bad)
assert audit({"on": "push", "jobs": {"a": {"permissions": {}, "timeout-minutes": 1}}}) == []
assert audit({"on": "pull_request_target", "permissions": {}, "jobs": {"a": {"timeout-minutes": 1, "steps": [{"uses": f"actions/checkout@{sha}"}]}}}) == ["target:a"]
assert audit({"on": "push", "permissions": {}, "jobs": {"a": {"timeout-minutes": 1, "steps": [{"run": "echo github.event.x; echo \${{ env.A }}"}, {"uses": "a/b@" + sha[:-1]}]}}}) == ["pin:a/b"]`, `import re

EXPRESSION = re.compile(r"\\$\\{\\{(.*?)\\}\\}", re.S)

def audit(workflow):
    found = set()
    jobs = workflow.get("jobs", {})
    events = workflow.get("on", workflow.get(True, []))
    events = [events] if isinstance(events, str) else list(events or [])
    if "permissions" not in workflow and not all("permissions" in job for job in jobs.values()):
        found.add("permissions")
    for name, job in jobs.items():
        if "timeout-minutes" not in job:
            found.add(f"timeout:{name}")
        for step in job.get("steps", []):
            uses = step.get("uses", "")
            if uses and not uses.startswith("./"):
                action, _, version = uses.partition("@")
                if not re.fullmatch(r"[0-9a-f]{40}", version):
                    found.add(f"pin:{action}")
                if action == "actions/checkout" and "pull_request_target" in events:
                    found.add(f"target:{name}")
            for expression in EXPRESSION.findall(step.get("run", "")):
                if "github.event." in expression or "github.head_ref" in expression:
                    found.add(f"injection:{name}")
    return sorted(found)`],
],
/* == end github-actions-python == */
/* == quality-gates-python == */
'quality-gates-python': [
  ["m", "Which place is binding for quality checks?", ["The editor","The commit hook","The pipeline with branch protection","The review"], 2, "Editor and hook can be missing or skipped."],
  ["m", "What does `ruff format --check` do in the pipeline?", ["It changes nothing and ends with 1 if a file is not formatted","It formats and commits","It checks the types","It counts lines"], 0, "The correction is made by the author, or by the hook."],
  ["m", "What is `.git-blame-ignore-revs` for?", ["Files that Git ignores","Forbidden commits","Exceptions for the linter","So that a large formatting commit does not hide the real authors"], 3, "GitHub reads this file by itself."],
  ["m", "How does a linter find problems?", ["It runs the program with random input","It looks for patterns in the syntax tree","It reads the log","It asks the type checker"], 1, "Therefore it is quick and needs no tests."],
  ["m", "Why not `select = [\"ALL\"]` in Ruff?", ["It is too slow","It works only for new projects","Rules contradict each other, and every new version adds some","It switches off the formatter"], 2, "Start with F, E, I, B, UP and extend with a reason."],
  ["m", "What is wrong with a bare `# noqa`?", ["It also hides all future findings in this line","It is a syntax error","It works only in tests","It slows Ruff down"], 0, "Name the rule and the reason."],
  ["m", "What does a type checker see that tests often miss?", ["Slow functions","Wrong business rules","Missing documentation","Paths that no test runs, such as a None in a rare case"], 3, "It looks at all branches, not only at those that were tried."],
  ["m", "What does `Any` do to type checking?", ["It makes it stricter","It switches it off for everything derived from it","Nothing","It creates tests"], 1, "`json.loads` returns Any, so convert the data into a model."],
  ["m", "A test calls a function without an assert. What about the coverage?", ["It does not count","It counts half","The lines count as covered","It lowers the coverage"], 2, "Executed is not checked."],
  ["m", "What does `branch = true` in coverage add?", ["It checks whether both ways of an `if` have been taken","It measures other Git branches","It counts asserts","It runs tests in parallel"], 0, "With lines alone an `if` without `else` is complete after one way."],
  ["m", "What does a surviving mutant mean?", ["The program is wrong","The test is too slow","The mutant is harmless in any case","A bug built in was not noticed by any test"], 3, "There a real bug would not be noticed either."],
  ["m", "Where do mutation tests belong?", ["Into the commit hook","Into a nightly run, for modules with expensive mistakes","Into every push, for the whole code","Into production"], 1, "They run the tests hundreds of times."],
  ["m", "How long may a commit hook take?", ["Five minutes","As long as the tests","A few seconds","It does not matter"], 2, "Otherwise everybody uses `--no-verify`."],
  ["m", "Hooks run on every laptop. Why does the pipeline repeat them?", ["They can be skipped or not installed","To warm up the cache","Because they give other results there","It should not repeat them"], 0, "`pre-commit run --all-files`."],
  ["m", "An access key was pushed by mistake. What comes first?", ["Rewrite the history","Delete the file","Inform the team","Revoke the key"], 3, "It may already have been copied."],
  ["m", "Why check the packages for holes at night as well?", ["Because the list is only available then","New holes become known without a change of yours","Because it is cheaper","Because the tests sleep"], 1, "Your last commit may be weeks ago."],
  ["m", "What does an SBOM help with?", ["With faster builds","With formatting","With the question which services contain a certain package","With writing tests"], 2, "A parts list for each image."],
  ["m", "What is the purpose of `exclude-newer = \"7 days\"` in uv?", ["Not to take versions that have just been uploaded, since malicious ones are often found soon","To delete old packages","To check licences","To shorten the lock file"], 0, "For urgent security updates there are exceptions."],
  ["m", "What is a ratchet for quality?", ["A test that is repeated","A tool for locks","A rule for names","Known findings are tolerated, new ones are not, and the number may only sink"], 3, "So old code gets better without a standstill."],
  ["m", "Which check should not block a merge?", ["A found secret","A hole for which there is no repaired version","A red unit test","A type error"], 1, "Nobody could do anything about it. It becomes a ticket."],
  ["o", `import ast
source = "import os, sys\\nimport json as j\\nprint(sys.path, j)"
tree = ast.parse(source)
imported = {a.asname or a.name for n in ast.walk(tree) if isinstance(n, ast.Import) for a in n.names}
used = {n.id for n in ast.walk(tree) if isinstance(n, ast.Name)}
print(sorted(imported - used))`, ["['json', 'os']","['os']","[]","['os', 'print']"], 1, "`json` is called `j` here, and is used."],
  ["o", `def add(ride, rides=[]):
    rides.append(ride)
    return rides
print(add(1), add(2), add.__defaults__)`, ["[1] [2] ([],)","[1] [1, 2] ([1, 2],)","[1, 2] [1, 2] ([1, 2],)","[1] [2] ([1, 2],)"], 2, "B006: all calls share one list. Both names show the same one when it is printed."],
  ["o", `def price(minutes, limit=30): return 1 + max(0, minutes - limit) * 0.5
def mutant(minutes, limit=31): return 1 + max(0, minutes - limit) * 0.5
def killed(cases): return any(price(m) != mutant(m) for m in cases)
print(killed([10, 20]), killed([30]), killed([10, 31]), killed([60]))`, ["False False True True","False True True True","True True True True","False False False True"], 0, "Up to 30 both are equal. From 31 the difference shows."],
  ["o", `import re
def hidden(line, code):
    m = re.search(r"# noqa(?::\\s*([A-Z0-9, ]+))?", line)
    return bool(m) and (m[1] is None or code in re.split(r"[,\\s]+", m[1]))
print(hidden("import os  # noqa: F401", "F401"), hidden("import os  # noqa: F401", "S110"), hidden("x = 1  # noqa", "S110"))`, ["True True True","False False True","True False False","True False True"], 3, "With a code only this rule is silent, without one all of them."],
  ["o", `import sys
seen = set()
def f(x):
    if x:
        x = 2
    return x
def trace(frame, event, arg):
    if frame.f_code is f.__code__ and event == "line": seen.add(frame.f_lineno - f.__code__.co_firstlineno)
    return trace
old = sys.gettrace(); sys.settrace(trace); f(1); a = len(seen); seen.clear(); f(0); sys.settrace(old)
print(a, len(seen))`, ["3 3","3 2","2 3","4 3"], 1, "f(1) covers all three lines, though the way past the `if` was never taken."],
  ["o", `from collections import Counter
baseline = Counter({"E501": 3, "B006": 1})
now = ["E501", "E501", "B006", "B006", "F401"]
new = Counter(now) - baseline
fixed = baseline - Counter(now)
print(dict(new), dict(fixed))`, ["{'F401': 1} {}","{'B006': 2, 'F401': 1} {'E501': 2}","{'B006': 1, 'F401': 1} {'E501': 1}","{'B006': 1} {'E501': 1}"], 2, "Counter subtraction keeps only positive numbers."],
  ["o", `import re
KEY = re.compile(r"\\bAKIA[0-9A-Z]{16}\\b")
texts = ["AKIA" + "X" * 16, "key=AKIA" + "1" * 16 + ";", "AKIA" + "x" * 16, "MAKIA" + "X" * 16]
print([bool(KEY.search(t)) for t in texts])`, ["[True, True, False, False]","[True, True, True, True]","[True, False, False, True]","[True, True, False, True]"], 0, "Small letters do not fit, and `\\b` demands the beginning of a word."],
  ["o", `def grade(finding):
    if not finding["fix"]: return "ticket"
    return "block" if finding["severity"] >= 7 and finding["reachable"] else "weekly"
findings = [dict(fix=True, severity=9, reachable=True), dict(fix=False, severity=10, reachable=True), dict(fix=True, severity=9, reachable=False)]
print([grade(f) for f in findings])`, ["['block', 'block', 'weekly']","['block', 'ticket', 'block']","['weekly', 'ticket', 'weekly']","['block', 'ticket', 'weekly']"], 3, "What cannot be repaired does not block, however serious it is."],
  ["o", `from datetime import date, timedelta
versions = {"1.0": date(2026, 11, 2), "1.1": date(2026, 12, 10), "1.2": date(2026, 12, 25)}
def newest(today, wait): return max(v for v, d in versions.items() if d <= today - timedelta(days=wait))
print(newest(date(2026, 12, 26), 7), newest(date(2026, 12, 26), 0), newest(date(2026, 12, 12), 7))`, ["1.2 1.2 1.1","1.1 1.2 1.0","1.1 1.1 1.0","1.0 1.2 1.0"], 1, "1.2 is one day old and has to wait."],
  ["o", `import ast
class Swap(ast.NodeTransformer):
    def visit_Compare(self, node):
        if isinstance(node.ops[0], ast.Gt): node.ops[0] = ast.GtE()
        return node
tree = Swap().visit(ast.parse("30 > 30"))
print(ast.unparse(tree), eval(ast.unparse(tree)))`, ["30 > 30 False","30 >= 30 False","30 >= 30 True","30 < 30 False"], 2, "Exactly at the limit the mutant gives another result."],
  ["o", `changed = {"price.py": {10, 11, 12, 13}, "util.py": {5}}
covered = {"price.py": {1, 2, 10, 11, 12}, "util.py": set()}
hit = sum(len(lines & covered[f]) for f, lines in changed.items())
total = sum(map(len, changed.values()))
print(f"{hit}/{total} = {hit / total:.0%}")`, ["3/5 = 60%","5/5 = 100%","3/4 = 75%","5/6 = 83%"], 0, "Only the changed lines count."],
  ["o", `def strip(x: int | None) -> int:
    return x + 1
try: result = strip("a")
except TypeError: result = "TypeError"
print(strip(1), result, strip.__annotations__["return"].__name__)`, ["2 a1 int","2 None int","2 TypeError str","2 TypeError int"], 3, "Python itself does not check types, only the type checker does."],
  ["t", "How do you arrange checks from the editor to production?", "By speed and by certainty. In the editor linter and types report while typing. At the commit a hook checks the changed files in a few seconds: format, lint, secrets. In the pull request everything quick runs on a clean machine: format, lint, types, tests with a real database, lock file. At night slow checks run: mutation tests, end-to-end tests, holes in packages and images. All use the same versions and settings from pyproject.toml. Only the pipeline is binding, by branch protection. What remains is found by a gradual release and by monitoring."],
  ["t", "What does test coverage tell you, and what does it not?", "It tells which lines or branches have run during the tests. What has not run is certainly not tested, so the report is useful for finding gaps, especially in error handling. It does not tell whether anybody checked a result or whether limits and combinations were tried; a test without an assert reaches 100 percent. As a target it leads to worthless tests. I measure branches, look at the missing places of important modules, demand coverage for changed lines, and use mutation tests or property-based tests to judge the quality."],
  ["t", "How does mutation testing work, and when is it worth it?", "A tool builds small bugs into the code, one at a time, such as another comparison, another constant or a removed return, and runs the tests for each. If a test fails, the mutant is killed; if all stay green, it survives and shows a place where a real bug would go unnoticed. It is worth it for modules in which mistakes are expensive, such as prices, rights and billing, and as a nightly run, because the effort is the number of mutants times the running time of the tests. Some survivors are equivalent to the original, so 100 percent is no goal."],
  ["t", "You are to introduce Ruff and mypy into a large old project. How do you proceed?", "First the formatter in one commit of its own, listed in git-blame-ignore-revs. Then a small set of rules, F first, since these are often real bugs. For the rest I take a baseline: present findings get an exception, new ones make the pipeline red, and the number may only sink. With mypy I begin with loose settings for everything and strict ones for new and for the most important modules, with overrides whose list gets shorter. The steps are small pull requests without other changes. I explain each rule to the team by a bug it would have prevented."],
  ["t", "What are the advantages and limits of pre-commit hooks?", "They report small mistakes before others see them, and prevent some things that can hardly be undone, such as a key in the history. They work only on changed files and are therefore quick. But they are installed voluntarily and can be skipped with --no-verify, so the pipeline must run them again. They have to stay below a few seconds, thus no tests and usually no types. Their tool versions must be the same as in the project, or hook and pipeline contradict each other; local hooks with uv run solve this."],
  ["t", "How do you secure the supply chain of a Python project?", "All versions with hashes are fixed in the lock file, and installation is done with --locked. New versions are taken only after some days, by a bot with small pull requests and tests. pip-audit or uv audit checks known holes, at each change and every night, because holes become known later. Few dependencies, and a look at who maintains a new one; watch out for names that are similar to known ones. Actions of the pipeline are fixed too. An SBOM for each image answers quickly where a package is used. Uploading is done with trusted publishing instead of tokens."],
  ["t", "A scanner reports 61 vulnerabilities. What do you do?", "I do not let all of them block, because then the scanner is soon switched off. I sort by three questions: is there a repaired version, how serious is it, and is the code reachable in our use and from outside. Serious, reachable and repairable ones are updated today. Others go into the normal weekly update. For those without a repair I look for a workaround and write an exception with a reason and an end date. A smaller base image removes many at once. Then the gate is set so that only new findings of the serious and repairable kind stop a merge."],
  ["t", "What do you do when a secret has been committed?", "I revoke the key immediately and create a new one; that comes before everything else, because the repository may have been cloned or indexed. Then I check in the logs of the provider whether it was used. After that I clean up: the secret goes into a secret store or is replaced by OIDC, and if necessary the history is rewritten, knowing that this does not reach copies. I inform the team or the security people without blame. Finally I add a hook and a check in the pipeline as well as push protection on the platform, so that it does not happen again."],
  ["t", "Which properties must a check have so that it may block a merge?", "It must be clear, that is, give the same answer each time and hardly any false alarms. It must be quick, so that nobody goes round it. And the author of the change must be able to repair the finding at once. Format, lint, types, tests and secret detection have these properties. Numbers such as coverage or complexity should inform the reviewer but not decide. Slow or uncertain checks run at night and create tickets. I look at the gates regularly and remove those that never find anything or are always skipped, because each one costs time on every change."],
  ["t", "Why do you still need code reviews when all the tools are green?", "Tools check form and known patterns. They do not know whether the change solves the right problem, whether the business rule is meant like that, whether a name is understandable, whether there is a simpler solution, or whether the design will still fit in a year. A review also spreads knowledge, so that more than one person knows the place. Because tools take over blanks, imports and simple mistakes, the reviewer can concentrate on these questions. For this the change must be small, and the description should say why it is made and how it was tried."],
  ["c", "A small linter", "Write `lint(source)`: a sorted list of `(line, code)` without repetitions. Rules: `\"F401\"` an imported name (with `as` its new name, for `import a.b` it is `a`) that is never used as a name in the file, reported at the line of the import, unless it stands in a list or tuple `__all__` of constants; `\"B006\"` a list, dict or set, also a comprehension, or a call of `list()`, `dict()` or `set()` as a default of a parameter, keyword-only ones and `lambda` included, at the line of the default; `\"E722\"` an `except:` without a type. A line with `# noqa: CODE` (several with commas) suppresses exactly these codes in this line; a bare `# noqa` suppresses all.", `import ast

def lint(source):
    return [(n.lineno, "E722") for n in ast.walk(ast.parse(source)) if isinstance(n, ast.ExceptHandler)]`, `assert lint("import os\\nimport sys\\nprint(sys.path)") == [(1, "F401")]
assert lint("import os.path\\nos.path.join('a')") == [] and lint("import json as j\\nprint(json)") == [(1, "F401")]
assert lint("from a import b, c\\nc()") == [(1, "F401")] and lint("from a import b\\n__all__ = ['b']") == []
assert lint("def f(a, b=[], *, c={}, d=()): pass") == [(1, "B006")]
assert lint("f = lambda x=set(): x\\ndef g(a=[i for i in 'a'],\\n      b=dict(), c=None, d=frozenset()): pass") == [(1, "B006"), (2, "B006"), (3, "B006")]
assert lint("try: pass\\nexcept ValueError: pass\\nexcept: pass") == [(3, "E722")]
assert lint("import os  # noqa: F401\\nimport re  # noqa: E722\\nimport sys  # noqa") == [(2, "F401")]
assert lint("def f(a=[]): pass  # noqa: E722, B006") == []
assert lint("async def f(a=[]):\\n    x = '# noqa'\\n    try: pass\\n    except: pass") == [(1, "B006"), (4, "E722")]`, `import ast
import re

NOQA = re.compile(r"# noqa(?::\\s*([A-Z]+[0-9]+(?:\\s*,\\s*[A-Z]+[0-9]+)*))?")
MUTABLE = (ast.List, ast.Dict, ast.Set, ast.ListComp, ast.DictComp, ast.SetComp)

def _mutable(node):
    return isinstance(node, MUTABLE) or (isinstance(node, ast.Call) and isinstance(node.func, ast.Name) and node.func.id in ("list", "dict", "set"))

def lint(source):
    found, imports, used = set(), {}, set()
    for node in ast.walk(ast.parse(source)):
        if isinstance(node, (ast.Import, ast.ImportFrom)):
            for alias in node.names:
                imports[(alias.asname or alias.name).split(".")[0]] = node.lineno
        elif isinstance(node, ast.Name):
            used.add(node.id)
        elif isinstance(node, ast.Assign) and any(isinstance(t, ast.Name) and t.id == "__all__" for t in node.targets):
            used |= {e.value for e in getattr(node.value, "elts", []) if isinstance(e, ast.Constant)}
        elif isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef, ast.Lambda)):
            for default in [*node.args.defaults, *node.args.kw_defaults]:
                if default is not None and _mutable(default):
                    found.add((default.lineno, "B006"))
        elif isinstance(node, ast.ExceptHandler) and node.type is None:
            found.add((node.lineno, "E722"))
    found |= {(line, "F401") for name, line in imports.items() if name not in used}
    lines = source.splitlines()
    def visible(finding):
        line, code = finding
        m = NOQA.search(lines[line - 1])
        return not m or (m[1] is not None and code not in re.split(r"\\s*,\\s*", m[1]))
    return sorted(filter(visible, found))`],
  ["c", "The ratchet", "Write `check(baseline, findings)`. `baseline` is a dict from `(file, code)` to the tolerated number, `findings` a list of `(file, line, code)`. Return `(ok, new, updated)`: `new` is the sorted list of those findings that exceed the tolerated number; since nobody knows which are the new ones, take of each `(file, code)` those with the **highest** line numbers. `ok` is True if `new` is empty. `updated` is the baseline for the future: for each key the smaller of the old number and the present one, without zeros; it never contains new keys and never larger numbers. Do not change the arguments.", `def check(baseline, findings):
    new = [f for f in findings if (f[0], f[2]) not in baseline]
    return not new, new, baseline`, `base = {("a.py", "E501"): 2, ("a.py", "B006"): 1, ("b.py", "E501"): 1}
f = [("a.py", 30, "E501"), ("a.py", 10, "E501"), ("a.py", 20, "E501"), ("c.py", 5, "F401"), ("a.py", 3, "B006")]
ok, new, updated = check(base, f)
assert not ok and new == [("a.py", 30, "E501"), ("c.py", 5, "F401")], new
assert updated == {("a.py", "E501"): 2, ("a.py", "B006"): 1}, "b.py is clean now"
assert base == {("a.py", "E501"): 2, ("a.py", "B006"): 1, ("b.py", "E501"): 1} and len(f) == 5
assert check(base, [("a.py", 1, "E501")]) == (True, [], {("a.py", "E501"): 1})
assert check({}, []) == (True, [], {}) and check({}, [("x", 2, "A"), ("x", 1, "A")]) == (False, [("x", 1, "A"), ("x", 2, "A")], {})
_, _, small = check(base, [("a.py", 1, "E501")])
assert check(small, [("a.py", 1, "E501"), ("a.py", 2, "E501")])[0] is False, "it turns in one direction only"`, `from collections import defaultdict

def check(baseline, findings):
    lines = defaultdict(list)
    for file, line, code in findings:
        lines[file, code].append(line)
    new, updated = [], {}
    for (file, code), found in lines.items():
        found.sort()
        allowed = baseline.get((file, code), 0)
        new += [(file, line, code) for line in found[allowed:]]
        if min(allowed, len(found)):
            updated[file, code] = min(allowed, len(found))
    return not new, sorted(new), updated`],
  ["c", "Kill the mutants", "Write `surviving(source, name, tests)`. `source` contains a function called `name`. Create the mutants one after another, in the order of `ast.walk` over the parsed source, **one change per mutant**: each comparison operator (all of a chain) is exchanged: `<` ↔ `<=`, `>` ↔ `>=`, `==` ↔ `!=`; each integer constant (no bool) becomes one larger; `and` ↔ `or`. `tests` is a function that receives the (mutated) function and raises an exception if something is wrong. Return the list of the sources (`ast.unparse`) of all mutants for which `tests` raises nothing. If the unchanged function already fails, raise `ValueError`.", `import ast

def surviving(source, name, tests):
    return []`, `SRC = "def price(m):\\n    if m > 30:\\n        return m - 28\\n    return 1"
def weak(p): assert p(10) == 1 and p(60) == 32
def strong(p): weak(p); assert p(30) == 1 and p(31) == 3
alive = surviving(SRC, "price", weak)
assert len(alive) == 2 and "m >= 30" in alive[0] and "m > 31" in alive[1], alive
assert "m >= 30" not in "".join(surviving(SRC, "price", strong)) and surviving(SRC, "price", lambda p: (strong(p), None)[1]) == []
assert len(surviving(SRC, "price", lambda p: p(1))) == 4, "without an assert all survive"
two = "def ok(a, b):\\n    return 0 < a < 5 and b == True"
all_alive = surviving(two, "ok", lambda f: None)
assert len(all_alive) == 6 and all(s != two for s in all_alive), all_alive
assert any("0 <= a < 5" in s for s in all_alive) and any("0 < a <= 5" in s for s in all_alive) and any("or b == True" in s for s in all_alive)
try: surviving(SRC, "price", lambda p: 1 / 0)
except ValueError: pass
else: assert False`, `import ast
import copy

SWAP = {ast.Lt: ast.LtE, ast.LtE: ast.Lt, ast.Gt: ast.GtE, ast.GtE: ast.Gt, ast.Eq: ast.NotEq, ast.NotEq: ast.Eq, ast.And: ast.Or, ast.Or: ast.And}

def _changes(node):
    if isinstance(node, ast.Compare):
        for i, op in enumerate(node.ops):
            if type(op) in SWAP:
                yield lambda n, i=i: n.ops.__setitem__(i, SWAP[type(n.ops[i])]())
    elif isinstance(node, ast.BoolOp):
        yield lambda n: setattr(n, "op", SWAP[type(n.op)]())
    elif isinstance(node, ast.Constant) and type(node.value) is int:
        yield lambda n: setattr(n, "value", n.value + 1)

def _passes(tree, name, tests):
    space = {}
    try:
        exec(compile(tree, "<mutant>", "exec"), space)
        tests(space[name])
    except Exception:
        return False
    return True

def surviving(source, name, tests):
    tree = ast.parse(source)
    if not _passes(tree, name, tests):
        raise ValueError("the tests fail without a change")
    alive = []
    for i, node in enumerate(ast.walk(tree)):
        for change in _changes(node):
            mutant = copy.deepcopy(tree)
            change(list(ast.walk(mutant))[i])
            if _passes(mutant, name, tests):
                alive.append(ast.unparse(mutant))
    return alive`],
],
/* == end quality-gates-python == */
/* == release-strategies-python == */
'release-strategies-python': [
  ["m", "What is the difference between deploying and releasing?", ["None","Releasing is for libraries only","Deploying: the code runs. Releasing: customers use the function","Deploying is done by hand"], 2, "A flag lies between the two."],
  ["m", "Which strategy has a gap without service?", ["Recreate","Rolling","Blue-green","Canary"], 0, "First all the old ones stop, then the new ones start."],
  ["m", "What is the advantage of blue-green?", ["It needs the fewest machines","Only a few customers see the new version","It needs no database","The way back is a quick switch, because the old version still runs"], 3, "The price is twice the machines for a while."],
  ["m", "What does a canary release compare?", ["The new version with yesterday","The new version with the old one at the same time","Two test environments","The code of both versions"], 1, "On another day everything may be different anyway."],
  ["m", "A ride costs 0 € by mistake, all requests end with 200. Which number shows it?", ["The error rate","The p99","A business number such as the average price","The readiness probe"], 2, "Technically everything is successful."],
  ["m", "Why does a canary need a minimum number of requests?", ["With few requests a difference can easily be chance","To warm up the cache","Because Kubernetes demands it","To save machines"], 0, "The rarer the errors, the more requests."],
  ["m", "The new version causes errors. What do you do first?", ["Look for the cause","Write a quick fix","Inform the customers","Go back to the old version"], 3, "The search comes afterwards, without pressure."],
  ["m", "Why must going back not need a new build?", ["Builds cost money","It takes time, and the result could be another one than before","Old code cannot be built","The registry forbids it"], 1, "The old image with its digest is still in the registry."],
  ["m", "Which condition is right for \"5 % of the customers\"?", ["`random() < 0.05`","`customer_id < 5`","`crc32(f\"{flag}:{customer}\") % 100 < 5`","`hash(customer) % 100 < 5`"], 2, "Stable for each customer and in every process, and different for each flag."],
  ["m", "Why does the name of the flag belong into the hash?", ["Otherwise the same customers would always be the first for everything","So that it is longer","For encryption","It does not belong there"], 0, "And experiments would influence each other."],
  ["m", "The service for the flags cannot be reached. What applies?", ["All flags on","The request fails","Chance decides","A default in the code, usually the old behaviour"], 3, "The program must be able to work without it."],
  ["m", "A flag is at 100 % for a month. What do you do?", ["Leave it, it does no harm","Remove the flag and the old way from the code","Set it to 99 %","Use it for something else"], 1, "Every flag doubles the number of possible programs."],
  ["m", "Why is renaming a column during a rolling update a problem?", ["It takes hours","PostgreSQL cannot do it","Old and new versions run at the same time, and one of the two does not fit","The index is lost"], 2, "There is no order that avoids it."],
  ["m", "What is the first step of expand and contract?", ["Add the new column so that the old code goes on working","Delete the old column","Rename the column","Stop all the pods"], 0, "It may be empty, so old code that does not know it can still insert."],
  ["m", "When may the old column be deleted?", ["Together with the new version","Before filling up","As soon as the new column exists","When no running version uses it any more and you do not want to go back"], 3, "Deleting is the step that cannot be taken back."],
  ["m", "What does `SET lock_timeout = '2s'` achieve in a migration?", ["The migration becomes faster","It gives up instead of holding up all other queries behind it","It locks the table for 2 seconds","It ends other queries"], 1, "A waiting ALTER TABLE blocks everything that comes later."],
  ["m", "How do you build an index on a large table in operation?", ["With `LOCK TABLE`","At the start of each pod","With `CREATE INDEX CONCURRENTLY`, outside of a transaction","Only at night"], 2, "Writing can go on meanwhile."],
  ["m", "Where do migrations run in a Kubernetes deployment?", ["Once, as a Job before the rollout","At the start of every pod","On the laptop","In the readiness probe"], 0, "Otherwise twenty pods would try it at the same time."],
  ["m", "A table with 50 million rows must be filled up. How?", ["One UPDATE in the migration","By a trigger on SELECT","By hand","In small portions with a commit after each, as a job"], 3, "Short locks, and it can be interrupted."],
  ["m", "A new version sends a task with an additional argument to the queue. What has to come first?", ["The senders with the new form","Workers that understand the old and the new form","Emptying the queue by hand","Nothing"], 1, "Old workers would otherwise end with a TypeError."],
  ["o", `import zlib
def on(flag, customer, percent): return zlib.crc32(f"{flag}:{customer}".encode()) % 100 < percent
ids = range(2000)
five, twenty = {c for c in ids if on("a", c, 5)}, {c for c in ids if on("a", c, 20)}
print(five <= twenty, 60 < len(five) < 140, any(on("a", c, 0) for c in ids), all(on("a", c, 100) for c in ids))`, ["True True True True","True True False True","False True False True","True False False False"], 1, "A larger percentage contains the smaller group, 0 is nobody and 100 is everybody."],
  ["o", `p = 0.005
def two_or_more(n): return 1 - (1 - p) ** n - n * p * (1 - p) ** (n - 1)
print(f"{two_or_more(100):.0%} {two_or_more(1000):.0%}")`, ["9% 96%","1% 5%","50% 100%","0% 9%"], 0, "With a thousand requests two errors are perfectly normal."],
  ["o", `def judge(new, old, minimum=500, factor=2):
    (bad_new, n_new), (bad_old, n_old) = new, old
    if n_new < minimum: return "wait"
    return "back" if bad_new / n_new > factor * bad_old / n_old else "go on"
old = (50, 10_000)
print(judge((3, 100), old), judge((4, 600), old), judge((9, 600), old))`, ["back go on back","wait back back","wait go on go on","wait go on back"], 3, "4 of 600 are 0.67 %, below twice 0.5 %; 9 of 600 are 1.5 %."],
  ["o", `import sqlite3
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE ride (id, price)")
db.execute("ALTER TABLE ride ADD COLUMN price_cents")
db.execute("INSERT INTO ride (id, price) VALUES (1, 3.1)")
print(db.execute("SELECT * FROM ride").fetchall())`, ["[(1, 3.1)]","OperationalError","[(1, 3.1, None)]","[(1, 3.1, 310)]"], 2, "The old INSERT still works, and the new column is empty."],
  ["o", `import sqlite3
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE ride (id, price)")
db.execute("ALTER TABLE ride RENAME price TO price_cents")
try:
    db.execute("SELECT price FROM ride"); print("works")
except sqlite3.OperationalError as e: print(e)`, ["works","no such column: price","None","price_cents"], 1, "That is what the old pods see after a renaming."],
  ["o", `rows = {i: None for i in range(2500)}
portions = []
while todo := [i for i, v in rows.items() if v is None][:1000]:
    for i in todo: rows[i] = 310
    portions.append(len(todo))
print(portions, None in rows.values())`, ["[2500] False","[1000, 1000] True","[1000, 1000, 500] False","[1000, 1000, 1000] False"], 2, "Each portion is a short transaction of its own."],
  ["o", `from itertools import product
flags = ["prices", "map", "login"]
states = list(product([False, True], repeat=len(flags)))
print(len(states), len(states[0]), 2 ** 10)`, ["6 3 20","9 3 1024","8 2 100","8 3 1024"], 3, "Each flag doubles the number of combinations."],
  ["o", `def handle(event, **extra): return event["price_cents"] / 100 if "price_cents" in event else event["price"]
def old_handle(event): return event["price"]
both = {"price": 3.1, "price_cents": 310}
print(handle({"price": 3.1}), handle({"price_cents": 310}), old_handle(both))`, ["3.1 3.1 3.1","3.1 310 3.1","3.1 3.1 310","KeyError"], 0, "The new reader understands both forms, and an event with both fields suits the old one."],
  ["o", `from datetime import date
flags = {"new_map": date(2026, 9, 30), "new_prices": date(2027, 1, 31), "login": date(2026, 12, 26)}
print([n for n, until in flags.items() if until < date(2026, 12, 26)])`, ["['new_map', 'login']","['new_map']","['new_prices']","[]"], 1, "On the last day itself it is not overdue yet."],
  ["o", `def damage(per_minute, share, minutes): return round(per_minute * share * minutes)
print(damage(22, 1, 130), damage(22, 0.05, 10))`, ["2860 110","143 11","2860 11","2860 1430"], 2, "Part and duration are multiplied, so both savings count."],
  ["o", `class Rollout:
    steps = [5, 20, 50, 100]
    def __init__(self): self.i, self.log = 0, [5]
    def step(self, good):
        if not good: self.log.append(0); return False
        self.i += 1; self.log.append(self.steps[self.i]); return self.steps[self.i] < 100
r = Rollout()
for good in (True, True, False, True):
    if not r.step(good): break
print(r.log)`, ["[5, 20, 50, 0]","[5, 20, 50, 0, 100]","[5, 20, 0]","[5, 20, 50, 100]"], 0, "At the first bad judgement it goes to zero, and the loop ends."],
  ["o", `versions = {"v1": {"price"}, "v2": {"price", "price_cents"}, "v3": {"price", "price_cents"}, "v4": {"price_cents"}}
schemas = {"start": {"price"}, "expanded": {"price", "price_cents"}, "contracted": {"price_cents"}}
print({s: [v for v, needs in versions.items() if needs <= have] for s, have in schemas.items()})`, ["{'start': ['v1', 'v2'], 'expanded': ['v2', 'v3'], 'contracted': ['v4']}","{'start': ['v1'], 'expanded': ['v1', 'v4'], 'contracted': ['v3', 'v4']}","{'start': [], 'expanded': ['v1', 'v2', 'v3', 'v4'], 'contracted': []}","{'start': ['v1'], 'expanded': ['v1', 'v2', 'v3', 'v4'], 'contracted': ['v4']}"], 3, "The expanded schema serves all the versions. That is why the time in between is safe."],
  ["t", "Compare rolling update, blue-green and canary.", "A rolling update exchanges the pods one after another; it needs hardly any additional resources and is the default, but reaches all customers within minutes, and going back is another rolling update. Blue-green builds up the new version completely beside the old one and switches the traffic at once; going back is immediate, but it needs twice the resources and again affects everybody at the same time. A canary gives a small part of the traffic to the new version and increases it as long as the numbers are as good as those of the old one; it limits the damage, but needs enough traffic, good metrics and tools. In all three both versions share the database."],
  ["t", "How do you judge whether a canary is good enough?", "I compare it with the old version at the same time, not with the past. The numbers are fixed beforehand: error rate, p99, and at least one business number such as completed payments or the average price. A minimum number of requests must have been reached, so that chance is unlikely; a test for two proportions or a simple limit such as twice the error rate decides. There are fixed steps with waiting times, and nobody looks every minute for a reason to stop. If it is worse, the part goes back to zero automatically and the team gets a message. With little traffic I choose another method."],
  ["t", "How do you implement a feature flag for a percentage of customers properly?", "From the name of the flag and a stable key of the customer I calculate a hash that is the same in all processes, for example crc32, take it modulo 100, and compare it with the percentage. So a customer always sees the same, and when the percentage rises nobody loses the function. The flag is asked once per request and the result is handed on. A list of customers, such as the team, can always be on. If the source of the flags fails, the last known value or the old behaviour applies. Each flag has an owner and an end date, and I log its value with the request."],
  ["t", "What dangers do feature flags have, and how do you limit them?", "They multiply the possible states of the program, so that combinations are never tested. Old flags remain, the unused way becomes outdated, and somebody switches it on by mistake. Changes of a flag act on production immediately, but often go through no review. Therefore flags get an owner and an end date, and a check reports overdue ones. The condition stands in one place that chooses between two implementations. Tests cover the present state and the coming one. Changes are logged and are limited by rights. Permissions of customers and settings are not treated as release flags."],
  ["t", "Describe renaming a column in operation without interruption.", "First a migration adds the new column, which may be empty, and all versions go on working. Then a version is deployed that writes both columns and reads the old one. A job fills the old rows in small portions. Next a version reads the new column but still writes both, so going back remains possible. After some days the code stops using the old column, and the ORM model no longer contains it. Only when this version runs everywhere does a last migration delete the column. Every step is a deployment of its own and fits the version before it."],
  ["t", "Which migrations are dangerous on a large PostgreSQL table, and what do you do instead?", "Everything that holds an exclusive lock for long: changing a type with a rewrite, SET NOT NULL with a scan, creating an index without CONCURRENTLY, a foreign key that is validated at once. Even a quick ALTER is dangerous if it has to wait behind a long query, because all others wait behind it; therefore lock_timeout and a repetition. Indexes are built concurrently outside a transaction, constraints are first created NOT VALID and validated later, new types become a new column. Data are filled in portions in a job. A linter for migrations in the pipeline and a trial on a copy of the data help."],
  ["t", "Going back is not always possible. What do you think of before a deployment?", "I ask what the old version would find if we went back after an hour. Deleted or renamed columns, data in a new format, new enum values, events in the queue that old consumers do not understand, changed caches, sent mails or payments to third parties. Such a change is divided so that each step fits the version before it: first readers that understand both, then writers, deletion at the very end. For the cache I put a version into the key. What cannot be undone at all, such as a mail to all customers, gets a flag and a small first group."],
  ["t", "Why do teams that deploy often have fewer problems?", "Each deployment contains few changes, so the risk is smaller, and if something breaks the cause is quickly found. Because it happens daily, it has to be automated and practised, including the way back. Feedback comes quickly while the author still remembers the change. Long-lived branches and large merges disappear. For this, some things are necessary: a quick and trustworthy pipeline, flags for unfinished functions, compatible changes in the database, and monitoring that reports problems within minutes. Without these, deploying often only produces trouble more often."],
  ["t", "How do migrations and code get into production together?", "They are separated in time: a migration must fit the version that is running, and the code must fit the schema before and after. The pipeline runs the migration as a single Job before the rollout, with the same image, and stops if it fails. It does not run at the start of each pod, since many would then compete and a slow one would trigger the probes. Deleting migrations come one release later than the code that no longer needs the column. Long filling is a job of its own. In the tests the migrations run from an empty and from an old state."],
  ["t", "What would you introduce first in a team that is afraid of Friday deployments?", "First a way back that is one command, and we practise it on a quiet morning. Then smaller deployments: every merge goes out automatically after the gates. A simple table for feature flags, so that new functions are released separately and first for the team. Metrics with a marker for each deployment and an alarm on error rate and one business number. For the database the rules of compatible steps and lock_timeout. A canary comes only later, when traffic and metrics are sufficient. After each incident we ask without blame which of these would have made it smaller."],
  ["c", "Flags for a percentage", "Write `class Flags(rules)`. `rules` is a dict from the name to a dict with `percent` (0 to 100, also fractions such as 0.5; default 0), and optionally `allow` and `deny` (sets of customers), and `needs` (the name of another flag that must be on for the same customer). `on(name, customer)`: unknown flags are off; `deny` beats everything, then `needs`, then `allow`, then the percentage. The decision must be stable, must be the same in every process (so no `hash()` or `random`), and raising the percentage must never exclude anybody; different flags must choose different customers. A circle in `needs` means off. `set(name, percent)` changes the percentage; outside 0 to 100 it raises `ValueError`, and with an unknown name `KeyError`.", `from random import random

class Flags:
    def __init__(self, rules):
        self.rules = rules

    def on(self, name, customer):
        return random() * 100 < self.rules[name]["percent"]

    def set(self, name, percent):
        self.rules[name]["percent"] = percent`, `ids = [f"c{i}" for i in range(20000)]
f = Flags({"a": {"percent": 5}, "b": {"percent": 5}, "team": {"allow": {"kim"}}, "x": {"percent": 100, "deny": {"bob"}, "allow": {"bob"}},
           "y": {"percent": 100, "needs": "a", "allow": {"kim"}}, "p": {"needs": "q", "percent": 100}, "q": {"needs": "p", "percent": 100}, "z": {"needs": "nope", "percent": 100}})
a = {c for c in ids if f.on("a", c)}; b = {c for c in ids if f.on("b", c)}
assert 800 < len(a) < 1200 and a == {c for c in ids if f.on("a", c)}, len(a)
assert len(a & b) < 150, "different flags, different customers"
f.set("a", 0.5); small = {c for c in ids if f.on("a", c)}; assert 40 < len(small) < 180 and small <= a, len(small)
f.set("a", 30); assert a <= {c for c in ids if f.on("a", c)}
assert f.on("team", "kim") and not f.on("team", "bob") and not f.on("nope", "kim") and not f.on("x", "bob") and f.on("x", "kim")
assert {c for c in ids if f.on("y", c)} == {c for c in ids if f.on("a", c)} and f.on("y", "kim") == f.on("a", "kim")
assert not f.on("p", "kim") and not f.on("z", "kim")
f.set("a", 0); assert not any(f.on("a", c) for c in ids); f.set("a", 100); assert all(f.on("a", c) for c in ids)
for bad in (-1, 101):
    try: f.set("a", bad)
    except ValueError: pass
    else: assert False
try: f.set("nope", 5)
except KeyError: pass
else: assert False`, `import zlib

class Flags:
    def __init__(self, rules):
        self.rules = {name: dict(rule) for name, rule in rules.items()}

    def on(self, name, customer, _seen=()):
        rule = self.rules.get(name)
        if rule is None or name in _seen or customer in rule.get("deny", ()):
            return False
        if "needs" in rule and not self.on(rule["needs"], customer, (*_seen, name)):
            return False
        if customer in rule.get("allow", ()):
            return True
        place = zlib.crc32(f"{name}:{customer}".encode()) % 10_000
        return place < rule.get("percent", 0) * 100

    def set(self, name, percent):
        rule = self.rules[name]
        if not 0 <= percent <= 100:
            raise ValueError("percent must be between 0 and 100")
        rule["percent"] = percent`],
  ["c", "The canary decides", "Write `class Canary(steps, minimum, factor)`. `weight` is the present percentage, at first `steps[0]`. `add(new, old)` receives the numbers `(errors, requests)` of both versions for one period and adds them to those of the present step. As soon as **both** versions have at least `minimum` requests in this step, it judges: if the error rate of the new one is greater than `factor` × the rate of the old one **and** the new one has at least 3 errors, the weight becomes 0 and `state` becomes `\"aborted\"`; otherwise it goes to the next step, and counting begins again from zero. After the last step (which is 100) nothing more is judged: as soon as the weight reaches the last value, `state` is `\"done\"`, before that `\"running\"`. After the end `add` changes nothing. `add` returns the weight. If the old version has no errors, three errors are enough to stop.", `class Canary:
    def __init__(self, steps, minimum, factor):
        self.steps, self.weight, self.state = steps, steps[0], "running"

    def add(self, new, old):
        self.weight = 100
        return self.weight`, `c = Canary([5, 20, 100], 1000, 2)
assert (c.weight, c.state) == (5, "running")
assert c.add((9, 100), (5, 1900)) == 5, "too few requests"
assert c.add((1, 900), (15, 9000)) == 0 and c.state == "aborted", "10 of 1000 against 20 of 10900"
assert c.add((0, 9999), (0, 9999)) == 0 and c.state == "aborted"
c = Canary([5, 20, 100], 1000, 2)
assert c.add((5, 1000), (50, 10000)) == 20 and c.state == "running"
assert c.add((0, 999), (0, 5000)) == 20, "counting has begun again"
assert c.add((0, 1), (0, 1)) == 100 and c.state == "done"
assert c.add((999, 1000), (0, 1000)) == 100 and c.state == "done"
c = Canary([10, 100], 100, 2); assert c.add((2, 100), (0, 1000)) == 100, "only two errors"
c = Canary([10, 100], 100, 2); assert c.add((3, 100), (0, 1000)) == 0
c = Canary([10, 100], 100, 2); assert c.add((10, 100), (50, 1000)) == 100, "exactly twice is still permitted"
c = Canary([90, 100], 100, 2); assert c.add((50, 900), (1, 99)) == 90, "the old one has too few requests"
c = Canary([100], 100, 2); assert c.state == "done" and c.weight == 100`, `class Canary:
    def __init__(self, steps, minimum, factor):
        self.steps, self.minimum, self.factor = list(steps), minimum, factor
        self.state = "running"
        self._enter(0)

    def _enter(self, step):
        self.step, self.weight = step, self.steps[step]
        self.new, self.old = [0, 0], [0, 0]
        if step == len(self.steps) - 1:
            self.state = "done"

    def add(self, new, old):
        if self.state != "running":
            return self.weight
        for total, part in ((self.new, new), (self.old, old)):
            total[0] += part[0]
            total[1] += part[1]
        if min(self.new[1], self.old[1]) >= self.minimum:
            errors, requests = self.new
            if errors >= 3 and errors * self.old[1] > self.factor * self.old[0] * requests:
                self.weight, self.state = 0, "aborted"
            else:
                self._enter(self.step + 1)
        return self.weight`],
  ["c", "Does the plan fit?", "Write `check(steps, versions)`. `versions` is a dict from the version to a dict with the sets `reads` and `writes` of columns. `steps` is a list: `(\"add\", column)`, `(\"add_required\", column)` (without a default: every running version must write it), `(\"drop\", column)`, `(\"deploy\", version)`. The first step is always a `deploy` on a table with the columns it reads or writes. During a `deploy` the old and the new version run at the same time; before and after only one. Return a list of `(number of the step, text)`: `\"<version> needs <column>\"` if during or after a step a running version reads or writes a column that does not exist, `\"<version> does not write <column>\"` if a running version does not write a required column. Report each problem once for the step at which it **begins** to exist, sorted within a step by text. A dropped column is no longer required.", `def check(steps, versions):
    return []`, `V = {"v1": {"reads": {"price"}, "writes": {"price"}}, "v2": {"reads": {"price"}, "writes": {"price", "cents"}},
     "v3": {"reads": {"cents"}, "writes": {"price", "cents"}}, "v4": {"reads": {"cents"}, "writes": {"cents"}}}
good = [("deploy", "v1"), ("add", "cents"), ("deploy", "v2"), ("deploy", "v3"), ("deploy", "v4"), ("drop", "price")]
assert check(good, V) == []
assert check([("deploy", "v1"), ("add", "cents"), ("drop", "price"), ("deploy", "v4")], V) == [(2, "v1 needs price")]
assert check([("deploy", "v1"), ("deploy", "v4"), ("add", "cents")], V) == [(1, "v4 needs cents")]
assert check([("deploy", "v1"), ("add_required", "cents"), ("deploy", "v2")], V) == [(1, "v1 does not write cents")]
assert check([("deploy", "v2"), ("deploy", "v1")], V) == [], "back again"
assert check([("deploy", "v4"), ("add_required", "x"), ("drop", "x"), ("deploy", "v4")], V) == [(1, "v4 does not write x")]
assert check([("deploy", "v3"), ("drop", "price"), ("drop", "cents")], V) == [(1, "v3 needs price"), (2, "v3 needs cents")]
assert check([("deploy", "v2"), ("add_required", "x"), ("deploy", "v3")], V) == [(1, "v2 does not write x"), (2, "v3 does not write x")]
assert check([("deploy", "v4"), ("deploy", "v1"), ("add", "price"), ("drop", "price")], V) == [(1, "v1 needs price"), (3, "v1 needs price")]`, `def check(steps, versions):
    first = versions[steps[0][1]]
    columns, required = first["reads"] | first["writes"], set()
    current, known, problems = steps[0][1], set(), []

    def look(running):
        found = set()
        for version in running:
            v = versions[version]
            found |= {f"{version} needs {c}" for c in (v["reads"] | v["writes"]) - columns}
            found |= {f"{version} does not write {c}" for c in required - v["writes"]}
        return found

    for number, (kind, name) in enumerate(steps):
        running = {current}
        if kind == "add":
            columns = columns | {name}
        elif kind == "add_required":
            columns, required = columns | {name}, required | {name}
        elif kind == "drop":
            columns, required = columns - {name}, required - {name}
        else:
            running.add(name)
            current = name
        during = look(running)
        problems += [(number, text) for text in sorted(during - known)]
        known = look({current})
    return problems`],
],
/* == end release-strategies-python == */
/* == iac-pulumi == */
'iac-pulumi': [
  ["m", "What is the main benefit of infrastructure as code?", ["The cloud becomes cheaper","The environment can be read, checked and built again","Nobody needs rights any more","Programs run faster"], 1, "What was clicked together, nobody can repeat exactly."],
  ["m", "What does `aws.s3.Bucket(\"invoices\")` do in a Pulumi program?", ["It creates the bucket immediately","It checks whether the name is free","It registers the wish; the engine acts later","It downloads the bucket"], 2, "Only after comparing and your approval is the cloud called."],
  ["m", "You run `pulumi up` twice without a change. What happens the second time?", ["Nothing, everything is as wanted","Everything is created twice","Everything is deleted and created","An error"], 0, "The program describes the end and not the steps."],
  ["m", "What is a stack in Pulumi?", ["A list of errors","A data structure in the program","A set of containers","An instance of the program with its own settings and state, such as test or norway"], 3, "Its settings are in `Pulumi.<stack>.yaml`."],
  ["m", "What is an `Output`?", ["A text for the log","A value that is known only when the resource exists","A file","An exception"], 1, "Work with it by `apply`, `Output.format` or `Output.all`."],
  ["m", "How does Pulumi know that the service needs the database first?", ["By the order of the lines","By the names","Because an output of the database is an input of the service","It asks the cloud"], 2, "`depends_on` is needed only when the values do not show it."],
  ["m", "What is in the state?", ["Which wish belongs to which real resource, with its last known properties","Only the version of the tool","The log of all commands","The source code"], 0, "Without it the tool would not know what belongs to it."],
  ["m", "A resource disappears from the program but is in the state. What does the plan show?", ["Nothing","Create","An error","Delete"], 3, "The state is the only place that still knows it."],
  ["m", "What does `+-` mean in a plan?", ["A small change","Replace: create a new one and delete the old one","Unchanged","A warning without consequences"], 1, "With a database this means that the content is gone."],
  ["m", "How do you protect a database from being deleted by mistake?", ["With a comment","With a longer name","With `protect=True`, and the deletion protection of the cloud","By leaving it out of the code"], 2, "Then the run is refused."],
  ["m", "You rename a resource in the program from \"invoices\" to \"bills\". What does Pulumi plan without further help?", ["Delete the old one and create a new one","Nothing","Rename it in the cloud","It asks you"], 0, "With `aliases` you say that it is the same thing."],
  ["m", "What is drift?", ["A slow network","A wrong time zone","An outdated provider","Reality has moved away from the code, for example by a click in the console"], 3, "A nightly preview with refresh finds it."],
  ["m", "What does the AWS CDK produce?", ["Terraform files","A CloudFormation template that AWS carries out","Shell scripts","Kubernetes manifests"], 1, "So AWS keeps the state as well."],
  ["m", "What is OpenTofu?", ["A library for Pulumi","A cloud provider","A free branch of Terraform under the Linux Foundation","The successor of the CDK"], 2, "It exists since the licence of Terraform changed in 2023."],
  ["m", "What about the CDK for Terraform (CDKTF)?", ["HashiCorp ended it in December 2025, begin nothing new with it","It is the recommended way with Python","It has been merged with Pulumi","It works only with OpenTofu"], 0, "`cdktf synth --hcl` helps when leaving it."],
  ["m", "What does not belong into infrastructure code?", ["Loops","Functions","Settings","The present time or random values"], 3, "The same input must give the same plan."],
  ["m", "What is the purpose of a component such as `SafeBucket`?", ["It makes the bucket faster","It contains good defaults, so that nobody has to think of each setting","It hides errors","It replaces the state"], 1, "Teams give only a name and an owner."],
  ["m", "How do you divide stacks?", ["One for everything","One per file","By how often something changes and how bad a loss would be","By the alphabet"], 2, "The database should not be in the plan of a daily change."],
  ["m", "Who carries out `pulumi up` in production?", ["The pipeline, after a plan has been read and approved","Everybody from their laptop","The cloud by itself","Nobody, only preview is used"], 0, "With short-lived rights by OIDC."],
  ["m", "Your company uses Terraform everywhere. You like Python more. What is sensible?", ["Use Pulumi for your part without telling anybody","Click in the console","Rewrite everything","Use Terraform, the common way is worth more"], 3, "The model is the same: state, plan, apply."],
  ["o", `def diff(wanted, state):
    return (sorted(wanted.keys() - state.keys()), sorted(k for k in wanted.keys() & state.keys() if wanted[k] != state[k]), sorted(state.keys() - wanted.keys()))
print(diff({"db": 200, "net": 1, "queue": 1}, {"db": 100, "net": 1, "old": 5}))`, ["(['queue'], [], ['old'])","(['queue'], ['db'], ['old'])","(['old'], ['db'], ['queue'])","(['queue'], ['db', 'net'], ['old'])"], 1, "Create, change, delete. The network is unchanged."],
  ["o", `from graphlib import TopologicalSorter
needs = {"service": ["db", "bucket"], "db": ["network"], "bucket": [], "network": []}
order = list(TopologicalSorter(needs).static_order())
print(order.index("network") < order.index("db") < order.index("service"), order[-1])`, ["False network","True bucket","True service","False service"], 2, "First what others need. For deleting it is the other way round."],
  ["o", `class Output:
    def __init__(self, get): self.get = get
    def apply(self, f): return Output(lambda: f(self.get()))
known = {}
address = Output(lambda: known["address"])
url = address.apply(lambda a: f"postgresql://{a}/rides")
known["address"] = "db-1"
print(url.get(), type(url).__name__)`, ["postgresql://db-1/rides Output","KeyError","postgresql://None/rides Output","postgresql://db-1/rides str"], 0, "The function is called only when the value is there."],
  ["o", `class Output:
    def __init__(self, value): self.value = value
    def __str__(self): return "<Output>"
address = Output("db-1")
print(f"postgresql://{address}/rides", "db-1" in f"{address}")`, ["postgresql://db-1/rides True","postgresql://db-1/rides False","TypeError","postgresql://<Output>/rides False"], 3, "An f-string calls `__str__`, and gets only the description."],
  ["o", `REPLACE = {"name", "zone"}
def sign(old, new):
    changed = {k for k in old | new if old.get(k) != new.get(k)}
    return "=" if not changed else "+-" if changed & REPLACE else "~"
a = {"name": "rides", "disk": 100}
print(sign(a, a | {"disk": 200}), sign(a, a | {"name": "x", "disk": 200}), sign(a, dict(a)), sign(a, a | {"zone": "b"}))`, ["~ ~ = ~","~ +- = +-","+- +- = +-","~ +- = ~"], 1, "One property that cannot be changed is enough. Going from no zone to \"b\" counts as well."],
  ["o", `code, state, cloud = 100, 100, 200
before = "nothing" if code == state else f"{state} → {code}"
state = cloud
after = "nothing" if code == state else f"{state} → {code}"
print(before, "|", after)`, ["nothing | nothing","100 → 200 | 200 → 100","nothing | 200 → 100","200 → 100 | nothing"], 2, "Without a refresh the tool does not see the click in the console."],
  ["o", `state = {"invoices": "invoices-7f3a"}
def plan(names, aliases={}):
    known = {aliases.get(n, n) for n in names}
    return ["+" + n for n in names if aliases.get(n, n) not in state] + ["-" + n for n in state if n not in known]
print(plan(["bills"]), plan(["bills"], {"bills": "invoices"}))`, ["['+bills', '-invoices'] []","['+bills'] []","['+bills', '-invoices'] ['+bills']","[] []"], 0, "With the alias it is recognised as the same thing."],
  ["o", `RULES = {"no team": lambda r: "team" not in r, "public": lambda r: r.get("public", False)}
resources = {"a": {"team": "x"}, "b": {"public": True}, "c": {"team": "y", "public": True}}
print([f"{n}: {rule}" for n, r in resources.items() for rule, bad in RULES.items() if bad(r)])`, ["['b: no team', 'c: public']","['a: no team', 'b: public', 'c: public']","['b: public', 'c: public']","['b: no team', 'b: public', 'c: public']"], 3, "Each rule is applied to each resource."],
  ["o", `def bucket(name, **extra): return {"name": name, "private": True, "versions": True} | extra
print(bucket("a")["private"], bucket("b", versions=False), sep=" / ")`, ["True / {'name': 'b', 'private': True, 'versions': True}","True / {'name': 'b', 'private': True, 'versions': False}","False / {'name': 'b', 'versions': False}","True / {'name': 'b', 'versions': False}"], 1, "In `|` the right side wins, so defaults can be changed on purpose."],
  ["o", `class Locked(Exception): pass
class State:
    lock = None
    def acquire(self, who):
        if self.lock: raise Locked(self.lock)
        self.lock = who
s, log = State(), []
for who in ("kim", "bo"):
    try: s.acquire(who); log.append(who)
    except Locked as e: log.append(f"{who} waits for {e}")
s.lock = None; s.acquire("bo"); log.append(s.lock)
print(log)`, ["['kim', 'bo', 'bo']","['kim', 'kim waits for bo', 'bo']","['kim', 'bo waits for kim', 'bo']","['kim', 'bo waits for kim', 'kim']"], 2, "Two runs at once would overwrite each other's state."],
  ["o", `stacks = {"test": {"size": "small", "copies": 1}, "norway": {"size": "large"}}
defaults = {"size": "small", "copies": 3}
print({name: defaults | settings for name, settings in stacks.items()}["norway"])`, ["{'size': 'large', 'copies': 3}","{'size': 'large'}","{'size': 'small', 'copies': 3}","{'size': 'large', 'copies': 1}"], 0, "The same program, only the settings differ."],
  ["o", `needs = {"network": [], "db": ["network"], "service": ["db"], "queue": []}
def affected(name):
    out = {name}
    while more := {n for n, ds in needs.items() if out & set(ds)} - out: out |= more
    return sorted(out)
print(affected("network"), affected("queue"))`, ["['network'] ['queue']","['db', 'network'] ['queue']","['db', 'network', 'queue', 'service'] ['queue']","['db', 'network', 'service'] ['queue']"], 3, "If the network is replaced, everything standing on it is affected."],
  ["t", "Explain infrastructure as code to somebody who has always used the console.", "Instead of clicking, you write into files which networks, databases and buckets are to exist, with all their settings. A tool compares this with the cloud, shows what it would change, and does it after an approval. So one can see what there is and why, because each change has an author, a reason and a review. A second environment is the same description with other settings, and after a loss everything can be built again. The console remains for looking. The price is some learning and the discipline not to change things by hand, since those changes are otherwise turned back."],
  ["t", "What is the state for, and how do you handle it safely?", "The state connects the names in the program with the real resources and holds their last known properties. From it the tool sees what it has to change or delete, and what belongs to others. It lies in a common store with versions, never on a laptop or in Git, and it is locked during a run so that two changes do not overwrite each other. It can contain passwords, so access is restricted and it is encrypted; better still, passwords are produced by the cloud and never get into it. After an interrupted run a refresh reads reality. Editing it by hand is a last resort with a backup."],
  ["t", "How do you read a plan, and what do you pay attention to?", "I begin with what deletes or replaces, because this loses data or interrupts service, and look at why: which property forces the replacement? For each such line I ask whether it is wanted. Then come changes to access rules, networks and rights, and then the rest. If the number of changes is larger than the change in the code suggests, I look for drift or a changed version of a provider. Resources with data have a protection. The plan is written into the pull request, and exactly this plan is carried out, not a new one calculated an hour later."],
  ["t", "What are outputs in Pulumi, and what mistakes are made with them?", "Many properties, such as an address or an identifier, exist only after creation. Pulumi represents them as Output, a value that comes later and remembers from which resource it comes. With apply one calculates further, with all and format several are combined, and from passing them on the engine derives the order. The most common mistake is to use an output in an f-string or an if, where only its description is seen. Another is to create resources inside apply, because they are then missing in the preview. Secret outputs remain marked as secret in everything derived from them."],
  ["t", "Compare Pulumi, AWS CDK and Terraform.", "Pulumi runs a program in Python or another language, keeps a state of its own, and works with many clouds. The CDK is also a program, but it produces a CloudFormation template; AWS keeps the state and undoes failed changes, and it works for AWS only. Terraform and its free branch OpenTofu have a simple language of their own, the widest spread and many finished modules. Programming languages bring functions, types and tests, but also the danger of code that is too clever. I would follow what the organisation already uses, and otherwise choose by cloud, by the amount of logic and by who has to read it."],
  ["t", "How do you deal with drift?", "First make it visible: a nightly preview with refresh that reports every difference. For each one I ask who changed it and why. If the change was right, for example an emergency repair, it is taken over into the code; if not, the next run turns it back. To avoid it, people have only reading rights in the console, with an emergency access that is logged. Values that are deliberately changed by others, such as the number of instances by an autoscaler, are excluded with ignore_changes. Resources created by hand are imported or deleted, so that the code is complete."],
  ["t", "How do you test infrastructure code?", "Static checks first: types, a linter, and a preview that must run without errors. Unit tests replace the cloud by mocks and check properties, for instance that each bucket is private and has an owner; they take milliseconds. Policy as code checks each plan by rules, independent of who wrote the program. An integration test creates a small stack in an account of its own, checks for example whether the service answers, and destroys it; because of time and cost this runs at night or before a release of a shared component. The real test remains the test environment, which is built by the same program as production."],
  ["t", "How do you bring an environment that was clicked together under code?", "Step by step and without changing anything. I list what there is, and begin with something harmless. With import each resource is taken into the state, and the program is adapted until the preview shows no difference. Then comes the next one. Data stores get a protection immediately. What nobody can explain is looked at: who uses it, what does it cost, may it be deleted. The structure of the stacks follows how often things change. As soon as a part is under code, the writing rights in the console are removed for it. Improvements come later as pull requests of their own."],
  ["t", "How do you divide infrastructure into stacks, and why?", "One stack for everything has long plans, always a lock, and every small mistake stands beside the database. So I divide by the frequency of changes and by the damage a loss would cause: network, data stores, platform, and one stack per service. Environments are separated as well, best in accounts of their own, so that a mistake in test cannot reach production. Upper stacks read outputs of the lower ones, never the other way round. The pipeline of a stack has only the rights it needs. Too many tiny stacks are a burden too, since changes then have to go through several in the right order."],
  ["t", "How does a change to the infrastructure get into production in your team?", "Somebody changes the program in a branch and opens a pull request. The pipeline checks types, tests and rules, and writes the plan as a comment. A second person reads the plan, first the deletions and replacements. After the merge the pipeline carries it out in the test environment, then, with an approval, in production, signed in by OIDC with rights for a few minutes. Runs of the same stack wait for each other and are never cancelled in the middle. If something fails, we go forward or revert the commit. Nobody runs it from a laptop, except in an emergency that is written down."],
  ["c", "The plan", "Write `plan(wanted, state, immutable)`. `wanted` and `state` are dicts from the name to `{\"props\": {...}, \"needs\": [...]}`; `immutable` is a set of properties that cannot be changed. Return a list of `(action, name)`. `\"create\"` what is missing, `\"update\"` if only changeable properties differ (one that is missing on one side counts as different), `\"replace\"` if an immutable one differs, `\"delete\"` what is no longer wanted. If a resource is replaced, all wanted resources that need it (also indirectly) and exist already are at least `\"update\"`. Only changed `needs` are no change. Order: first create, update, replace so that each comes after everything it needs, equal ones by name (always take the smallest name that is ready); then the deletions, with those that need others in `state` first, again the smallest ready name first.", `def plan(wanted, state, immutable):
    return [("create", n) for n in wanted if n not in state] + [("delete", n) for n in state if n not in wanted]`, `def R(needs=(), **props): return {"props": props, "needs": list(needs)}
w = {"service": R(["db", "bucket"], image="a"), "db": R(["net"], name="rides", disk=1), "bucket": R(), "net": R(range=1)}
assert plan(w, {}, set()) == [("create", n) for n in ("bucket", "net", "db", "service")]
assert plan(w, w, {"name"}) == [] and plan({}, w, set()) == [("delete", n) for n in ("service", "bucket", "db", "net")]
assert plan(w | {"db": R(["net"], name="rides", disk=2)}, w, {"name"}) == [("update", "db")]
assert plan(w | {"db": R(["net"], name="x", disk=2)}, w, {"name"}) == [("replace", "db"), ("update", "service")]
assert plan(w | {"net": R(range=2)}, w, {"range"}) == [("replace", "net"), ("update", "db"), ("update", "service")]
assert plan(w | {"net": R(range=2)}, w, set()) == [("update", "net")], "an update does not spread"
assert plan({"a": R(x=1)}, {"a": R()}, {"x"}) == [("replace", "a")] and plan({"a": R(["b"]), "b": R()}, {"a": R(), "b": R()}, set()) == []
assert plan({"a": R(["n"]), "n": R(v=2)}, {"n": R(v=1), "old": R(["n"])}, {"v"}) == [("replace", "n"), ("create", "a"), ("delete", "old")]`, `import heapq

def _order(names, needs):
    names = set(names)
    missing = {n: {m for m in needs(n) if m in names} for n in names}
    ready = [n for n, m in missing.items() if not m]
    heapq.heapify(ready)
    while ready:
        name = heapq.heappop(ready)
        yield name
        for other, m in missing.items():
            if name in m:
                m.discard(name)
                if not m:
                    heapq.heappush(ready, other)

def plan(wanted, state, immutable):
    steps, touched = [], set()
    for name in _order(wanted, lambda n: wanted[n]["needs"]):
        spread = any(m in touched for m in wanted[name]["needs"])
        action = None
        if name not in state:
            action = "create"
        else:
            new, old = wanted[name]["props"], state[name]["props"]
            changed = {k for k in new.keys() | old.keys() if k not in new or k not in old or new[k] != old[k]}
            if changed & immutable:
                action = "replace"
            elif changed or spread:
                action = "update"
        if spread or action == "replace":
            touched.add(name)
        if action:
            steps.append((action, name))
    gone = [n for n in state if n not in wanted]
    users = {n: [m for m in gone if n in state[m]["needs"]] for n in gone}
    return steps + [("delete", n) for n in _order(gone, users.__getitem__)]`],
  ["c", "Outputs", "Write `class Output`. `Output(value)` is known at once, `Output.later(source)` creates one whose value comes by `resolve(value)` (only once, otherwise `RuntimeError`); `source` is a name and is collected in the frozenset `sources`. `apply(f)` returns a new output; if `f` returns an output itself, it is unpacked. `Output.all(*values)` takes outputs and ordinary values, and gives an output with a list. `Output.format(text, *values)` uses `str.format`. `known` says whether the value is there, `get()` returns it or raises `LookupError`. The function of an `apply` runs at most once, and not before `get()` is called with the value there. `sources` contains the sources of all the inputs. `str(output)` raises `TypeError`, so that nobody uses it in an f-string by mistake.", `class Output:
    def __init__(self, value):
        self.value = value
        self.sources = frozenset()

    def apply(self, f):
        return Output(f(self.value))

    def get(self):
        return self.value`, `db, port, calls = Output.later("db"), Output.later("net"), []
url = Output.format("pg://{}:{}/{}", db, port, "rides")
size = db.apply(lambda a: calls.append(a) or len(a))
assert url.sources == {"db", "net"} and not url.known and Output(5).known and Output(5).get() == 5 and Output(1).sources == frozenset()
try: url.get()
except LookupError: pass
else: assert False
db.resolve("db-1"); assert not url.known and calls == [], "lazy"
assert size.known and size.get() == 4 and size.get() == 4 and calls == ["db-1"], "only once"
port.resolve(5432); assert url.known and url.get() == "pg://db-1:5432/rides"
try: db.resolve("x")
except RuntimeError: pass
else: assert False
assert Output(2).apply(lambda x: Output(x + 1)).get() == 3 and Output(None).apply(lambda x: x).get() is None
assert Output.all(1, Output(2), Output(3).apply(str)).get() == [1, 2, "3"] and Output.all().get() == []
try: f"{db}"
except TypeError: pass
else: assert False`, `class Output:
    def __init__(self, value):
        self._value, self._ready, self._inputs, self._make = value, True, (), None
        self.sources = frozenset()

    @classmethod
    def later(cls, source):
        out = cls(None)
        out._ready, out.sources = False, frozenset({source})
        return out

    @classmethod
    def _derived(cls, inputs, make):
        out = cls(None)
        out._ready, out._inputs, out._make = False, inputs, make
        out.sources = frozenset().union(*(i.sources for i in inputs))
        return out

    def resolve(self, value):
        if self._ready or self._make:
            raise RuntimeError("the value is already fixed")
        self._value, self._ready = value, True

    @property
    def known(self):
        return self._ready or (self._make is not None and all(i.known for i in self._inputs))

    def get(self):
        if not self._ready:
            if not self.known:
                raise LookupError(f"not known yet, needs {sorted(self.sources)}")
            value = self._make()
            self._value = value.get() if isinstance(value, Output) else value
            self._ready = True
        return self._value

    def apply(self, f):
        return self._derived((self,), lambda: f(self.get()))

    @classmethod
    def all(cls, *values):
        outputs = tuple(v if isinstance(v, Output) else cls(v) for v in values)
        return cls._derived(outputs, lambda: [o.get() for o in outputs])

    @classmethod
    def format(cls, text, *values):
        return cls.all(*values).apply(lambda parts: text.format(*parts))

    def __str__(self):
        raise TypeError("an Output is not a text, use apply or format")

    __format__ = lambda self, spec: str(self)`],
  ["c", "Rules for a plan", "Write `review(steps, rules)`. `steps` is a list of dicts with `action` (`create`, `update`, `replace`, `delete`), `kind`, `name` and `props` (may be missing). `rules` is a dict with: `\"stateful\"` (set of kinds with data), `\"required_tags\"` (set), `\"max_deletes\"` (number). Return `(decision, reasons)` with a sorted list of reasons without repetitions. Reasons: `\"data loss: <name>\"` for `replace` or `delete` of a stateful kind, except with `props[\"allow_loss\"] is True`; `\"missing tag <tag>: <name>\"` for each required tag that is missing in `props[\"tags\"]` or empty, with `create`, `update` and `replace`; `\"open to the world: <name>\"` if `props[\"allow\"]` contains `\"0.0.0.0/0\"` or `\"::/0\"` and `props[\"port\"]` is not 443 (not with `delete`); `\"too many deletions: <n>\"` if `delete` and `replace` together are more than `max_deletes`. The decision is `\"blocked\"` with a data loss or an open door, `\"approval\"` with other reasons **or** with any `delete` or `replace`, otherwise `\"ok\"`.", `def review(steps, rules):
    return "ok", []`, `rules = {"stateful": {"database", "bucket"}, "required_tags": {"team"}, "max_deletes": 2}
T = {"tags": {"team": "x"}}
def S(action, kind, name, **props): return {"action": action, "kind": kind, "name": name, "props": props}
assert review([], rules) == ("ok", []) and review([S("create", "queue", "q", **T)], rules) == ("ok", [])
assert review([S("replace", "database", "db", **T)], rules) == ("blocked", ["data loss: db"])
assert review([S("delete", "bucket", "b", allow_loss=True)], rules) == ("approval", [])
assert review([S("delete", "bucket", "b", allow_loss="yes")], rules)[0] == "blocked"
assert review([S("update", "queue", "q", tags={"team": ""}), {"action": "create", "kind": "queue", "name": "p"}], rules) == ("approval", ["missing tag team: p", "missing tag team: q"])
assert review([S("create", "firewall", "f", port=5432, allow=["10.0.0.0/8", "::/0"], **T)], rules) == ("blocked", ["open to the world: f"])
assert review([S("create", "firewall", "f", port=443, allow=["0.0.0.0/0"], **T), S("delete", "firewall", "g", port=22, allow=["0.0.0.0/0"])], rules) == ("approval", [])
assert review([S("delete", "queue", n) for n in "abc"], rules) == ("approval", ["too many deletions: 3"])
assert review([S("delete", "queue", "a"), {"action": "delete", "kind": "queue", "name": "b"}], rules) == ("approval", [])`, `def review(steps, rules):
    reasons, blocked, removals = set(), False, 0
    for step in steps:
        action, name, props = step["action"], step["name"], step.get("props") or {}
        removing = action in ("replace", "delete")
        removals += removing
        if removing and step["kind"] in rules["stateful"] and props.get("allow_loss") is not True:
            reasons.add(f"data loss: {name}")
            blocked = True
        if action == "delete":
            continue
        tags = props.get("tags") or {}
        reasons |= {f"missing tag {tag}: {name}" for tag in rules["required_tags"] if not tags.get(tag)}
        if {"0.0.0.0/0", "::/0"} & set(props.get("allow", ())) and props.get("port") != 443:
            reasons.add(f"open to the world: {name}")
            blocked = True
    if removals > rules["max_deletes"]:
        reasons.add(f"too many deletions: {removals}")
    decision = "blocked" if blocked else "approval" if reasons or removals else "ok"
    return decision, sorted(reasons)`],
],
/* == end iac-pulumi == */
};
