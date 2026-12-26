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
};
