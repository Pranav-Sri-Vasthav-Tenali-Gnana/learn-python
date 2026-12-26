export default {
/* == python-docker-images == */
'python-docker-images': [
  ["m", "What does a `RUN` instruction leave behind?", ["A new layer with the files that were changed in this step","A running process","A change in the layer before","Nothing, it only runs at the start"], 0, "Layers are never changed later."],
  ["m", "You delete a file in a later `RUN`. What happens to it?", ["It is removed from the image","It is hidden, but still lies in the earlier layer","The build fails","It is moved to the last layer"], 1, "A whiteout marks it as gone. Size and secrets remain."],
  ["m", "When does Docker have to build a step again?", ["Always","Only if the text of this step changed","If the step, copied files, or any step before it changed","After 24 hours"], 2, "Each key contains the key of the step before."],
  ["m", "Why copy `uv.lock` before the code?", ["The lock file has to be at the top of the image","Code cannot be copied first","For security","So that packages are installed again only when they have changed"], 3, "Code changes often, packages seldom."],
  ["m", "Which base image suits an ordinary Python web service?", ["`python:3.14-slim-trixie`","`python:latest`","`python:3.14`","`ubuntu`"], 0, "Small, Debian with glibc, a fixed version."],
  ["m", "Why do many wheels not work on Alpine?", ["Alpine has no Python","Alpine uses musl instead of glibc, manylinux wheels do not fit","Wheels are only for Windows","Alpine is 32-bit"], 1, "Without a musllinux wheel the package has to be compiled."],
  ["m", "What is the aim of a multi-stage build?", ["Several services in one image","A faster network","Tools for building do not get into the final image","Several Python versions at once"], 2, "Only what `COPY --from` fetches gets in."],
  ["m", "You copy `.venv` from stage one to another path in stage two. What breaks?", ["Nothing","Only the bytecode","The lock file","The scripts in `.venv/bin`, which contain the absolute path"], 3, "The first line names the interpreter in the old place."],
  ["m", "What does `uv sync --no-install-project` do?", ["It installs the dependencies, but not your own package","It installs nothing","It installs only development tools","It creates a project"], 0, "So this layer does not depend on your code."],
  ["m", "What does `--locked` do in the Dockerfile?", ["It locks the image","The build stops if the lock file does not fit `pyproject.toml`","It forbids updates of Debian","It protects the cache"], 1, "Otherwise different versions could get in unnoticed."],
  ["m", "What is special about `RUN --mount=type=cache`?", ["The cache becomes the first layer","It speeds up the CPU","The folder remains between builds, but belongs to no layer","It works only with pip"], 2, "Downloads are kept without making the image larger."],
  ["m", "How do you hand a token to a build step safely?", ["`ENV TOKEN=…`","`ARG TOKEN`","`COPY token.txt` and `rm token.txt`","`RUN --mount=type=secret,id=token …`"], 3, "The others remain visible in the description or in a layer."],
  ["m", "Which `.dockerignore` is the safest?", ["`*`, and then `!src`, `!pyproject.toml`, `!uv.lock`","Only `.git`","None, COPY is careful","`*.md`"], 0, "What is not allowed stays outside, future files too."],
  ["m", "Why `USER 10001` and not `USER app`?", ["Names are slower","Kubernetes can check `runAsNonRoot` only with a number","Docker knows no names","10001 has more rights"], 1, "From a name it does not know whether it is root."],
  ["m", "What is missing in a distroless image?", ["Python","The C library","Shell and package manager","The code"], 2, "Good against attackers, unusual when searching for errors."],
  ["m", "What is the effect of `PYTHONUNBUFFERED=1`?", ["Python runs faster","Files are not cached","No bytecode is written","Lines on stdout go out at once"], 3, "Otherwise the last lines before a crash are missing."],
  ["m", "What does `CMD uvicorn app:app` without brackets start?", ["A shell that starts uvicorn","uvicorn directly","Nothing","Two instances of uvicorn"], 0, "The shell gets the stop signal and does not pass it on."],
  ["m", "The server in the container runs, but nobody can reach it. Most frequent reason?", ["Too little memory","It listens on 127.0.0.1 instead of 0.0.0.0","The image is too small","`EXPOSE` is missing"], 1, "127.0.0.1 is the container itself. `EXPOSE` is only documentation."],
  ["m", "What does a digest `@sha256:…` guarantee?", ["That there are no weaknesses","The newest version","Exactly the same bytes, always","A smaller image"], 2, "A tag can point to something else tomorrow."],
  ["m", "Why build the image only once and not separately for production?", ["Building is expensive","Registries allow only one","Because of the licence","So that exactly what was tested runs in production"], 3, "Settings come from outside, the image stays the same."],
  ["o", `import hashlib
def key(*p): return hashlib.sha256("|".join(p).encode()).hexdigest()
def keys(steps):
    last, out = "", []
    for s in steps: last = key(last, s); out.append(last)
    return out
a, b = keys(["base", "apt", "lock1", "sync", "src1"]), keys(["base", "apt", "lock2", "sync", "src1"])
print([x == y for x, y in zip(a, b)])`, ["[True, True, False, True, True]","[True, True, False, False, False]","[False, False, False, False, False]","[True, True, False, False, True]"], 1, "`sync` and `src1` have the same text, but another predecessor."],
  ["o", `GONE = None
layers = [{"python": 120}, {"gcc": 180}, {"packages": 40}, {"gcc": GONE}]
view = {}
for layer in layers: view |= layer
print(sorted(k for k, v in view.items() if v), sum(v for l in layers for v in l.values() if v))`, ["['packages', 'python'] 340","['packages', 'python'] 160","['gcc', 'packages', 'python'] 340","['packages', 'python'] 520"], 0, "The container does not see gcc, and yet it counts."],
  ["o", `layers = {"base": 120, "packages": 210, "code": 2}
def push(old, new): return sum(size for name, size in layers.items() if old.get(name) != new[name])
v1 = {"base": "a", "packages": "p1", "code": "c1"}
print(push({}, v1), push(v1, v1 | {"code": "c2"}), push(v1, v1 | {"packages": "p2", "code": "c2"}))`, ["332 332 332","332 2 210","332 2 212","2 2 212"], 2, "Only layers that the registry does not know yet are sent."],
  ["o", `import re
text = "FROM a\\nRUN apt-get update && \\\\\\n    apt-get install -y gcc\\nCMD [\\"x\\"]\\n"
steps = re.sub(r"\\\\\\n\\s*", "", text).splitlines()
print(len(steps), steps[1].count("apt-get"))`, ["4 1","3 1","4 2","3 2"], 3, "A backslash at the end continues the line, so it is one instruction and one layer."],
  ["o", `from fnmatch import fnmatch
rules = ["*", "!src", "!uv.lock"]
def ignored(name):
    out = False
    for rule in rules:
        if fnmatch(name, rule.lstrip("!")): out = not rule.startswith("!")
    return out
print([n for n in ("src", ".env", "uv.lock", ".git", "notes.md") if not ignored(n)])`, ["['src', 'uv.lock']","['.env', '.git', 'notes.md']","[]","['src', '.env', 'uv.lock']"], 0, "The last fitting rule decides. Everything is forbidden, two things are allowed again."],
  ["o", `wheel = "orjson-3.11.0-cp314-cp314-manylinux_2_28_x86_64.whl"
name, version, py, abi, platform = wheel.removesuffix(".whl").split("-")
print(py, platform.startswith("musllinux"), platform.rsplit("_", 2)[-2:])`, ["cp314 True ['x86', '64']","cp314 False ['x86', '64']","3.11.0 False ['28', 'x86']","cp314 False ['x86_64']"], 1, "The name tells for which Python and which C library it was built."],
  ["o", `def exec_form(cmd): return cmd.startswith("[")
import json
def argv(cmd): return json.loads(cmd) if exec_form(cmd) else ["/bin/sh", "-c", cmd]
print(argv('["uvicorn", "app:app"]')[0], argv("uvicorn app:app")[0], len(argv("uvicorn app:app")))`, ["uvicorn uvicorn 2","/bin/sh uvicorn 3","uvicorn /bin/sh 3","uvicorn /bin/sh 2"], 2, "Without brackets the shell is process number 1."],
  ["o", `stages = {"build": {"gcc": 180, "uv": 40, "/app/.venv": 40}, "final": {"base": 120}}
stages["final"]["/app/.venv"] = stages["build"]["/app/.venv"]
print(sum(stages["final"].values()), "gcc" in stages["final"])`, ["380 True","340 False","120 False","160 False"], 3, "Only what is fetched by COPY --from gets into the last stage."],
  ["o", `tags = {"rides:latest": "sha-1", "rides:4f2a": "sha-1"}
running = tags["rides:latest"]
tags["rides:latest"] = tags["rides:9b01"] = "sha-2"
print(running == tags["rides:latest"], running == tags["rides:4f2a"])`, ["False True","True True","True False","False False"], 0, "`latest` moved on. With the commit hash one still knows what is running."],
  ["o", `def parse(ref):
    name, _, digest = ref.partition("@")
    repo, _, tag = name.rpartition(":") if ":" in name.rsplit("/", 1)[-1] else (name, "", "latest")
    return repo, tag, bool(digest)
print(parse("python"), parse("localhost:5000/rides"), parse("python:3.14-slim@sha256:ab"))`, ["('python', 'latest', False) ('localhost', '5000/rides', False) ('python', '3.14-slim', True)","('python', 'latest', False) ('localhost:5000/rides', 'latest', False) ('python', '3.14-slim', True)","('python', '', False) ('localhost:5000/rides', '', False) ('python', '3.14-slim', True)","('python', 'latest', False) ('localhost:5000/rides', 'latest', True) ('python', '3.14-slim', False)"], 1, "Without a tag it is `latest`. The colon before a slash belongs to the port."],
  ["o", `minutes = {"packages": 5, "copy": 0.1}
builds = ["code"] * 18 + ["packages"] * 2
naive = sum(minutes["packages"] + minutes["copy"] for _ in builds)
good = sum(minutes["copy"] + (minutes["packages"] if b == "packages" else 0) for b in builds)
print(round(naive), round(good))`, ["102 102","12 102","102 12","100 10"], 2, "On a day with twenty builds the order saves an hour and a half."],
  ["o", `history = ["ENV APP=rides", "ARG INDEX_TOKEN=abc123", "RUN --mount=type=secret,id=index uv sync", "COPY src ./src"]
leaks = [h.split()[0] for h in history if "abc123" in h]
print(leaks, any("secret" in h and "abc123" in h for h in history))`, ["[] False","['ARG', 'RUN'] True","['ENV'] False","['ARG'] False"], 3, "The history shows that a secret was used, but not its value."],
  ["t", "Why does removing files in a later instruction not make an image smaller?", "An image consists of layers, and each RUN or COPY adds one that is never changed afterwards. Deleting a file in a later step writes only a whiteout into the new layer: when the layers are laid on top of each other the file is no longer visible. Its bytes still lie in the earlier layer, are stored in the registry and transferred to each server, and anyone can read them with docker save, which matters for secrets. So a file has to be created and removed in the same RUN, or better, it is created in a build stage from which only the result is copied."],
  ["t", "Explain the build cache and what it means for a Python Dockerfile.", "For each instruction a key is made from the previous key, the text of the instruction, and with COPY the content of the files. If a layer with this key exists it is used, otherwise this step and all later ones are built. So I order by frequency of change: base image, system packages, then only pyproject.toml and the lock file, the installation of the dependencies, and last the code. A changed line of code then costs seconds. apt-get update stands in the same RUN as install, because otherwise an old package list would come from the cache. In CI the cache must be stored outside, for example in the registry, since the machines are new each time."],
  ["t", "slim, Alpine or distroless: how do you choose?", "slim is my default: Debian with glibc, so all manylinux wheels fit, small enough, and with a shell for finding errors. Alpine is smaller but uses musl; packages without musllinux wheels must be compiled, and there are differences with DNS, thread stacks and the memory allocator. I take it only for small tools without C extensions. Distroless contains no shell and no package manager, which leaves little to attackers and scanners, but binds me to the Python version of its Debian and needs another way of debugging. As packages mostly make up the larger part of the image, I look there first."],
  ["t", "Describe a good multi-stage Dockerfile for a service with uv.", "The build stage starts from python slim with a fixed version, copies the uv binary from its image, sets link mode copy, bytecode compilation, and forbids Python downloads. It copies pyproject.toml and uv.lock, runs uv sync with locked, no-dev and no-install-project with a cache mount, then copies the source and runs uv sync with no-editable. The final stage starts from the same slim image, creates a user with a number, copies only the .venv to the same path, sets PATH and PYTHONUNBUFFERED, switches the user and starts the server with CMD in exec form. A test stage in between can be built with --target."],
  ["t", "How do secrets get into images, and how do you prevent it?", "Through COPY . . without a .dockerignore, which takes .env, .git or keys along; through ARG and ENV, which everybody can see with docker history; and through files that are copied and deleted in a later layer. I use a .dockerignore that forbids everything and allows single paths. For credentials that are needed only during the build I use secret mounts, which exist only during one RUN. Secrets for running are handed in by the platform at the start. A scanner for secrets runs in the pipeline. If one has got into an image that was pushed, I replace the secret; deleting the image is not enough."],
  ["t", "What does reproducible building mean, and how far do you go?", "That the same commit gives the same content, so an error can be examined later and nothing changes unnoticed. I fix the base image by its digest and Python packages by a lock file with hashes; for system packages I accept that Debian delivers repairs. A bot suggests new digests and versions as pull requests, so that updates pass through the tests. In addition images are rebuilt regularly, because fixed must not mean outdated. The tag is the commit hash, never latest, and the image is built once and then moved through all environments unchanged. Bit-for-bit identical images need still more, such as fixed time stamps, which is seldom worth it."],
  ["t", "Your image has 2 GB. How do you proceed?", "I measure first: docker history shows the size per layer and dive the files. Often I find a full base image with compiler, development dependencies, caches of pip or apt, the .git folder or test data. I switch to slim, split into two stages, install without dev groups, and write a .dockerignore. Then I look at the packages: PyTorch with CUDA in a service without GPU, two libraries for the same purpose, or pandas for a single CSV file. After that I check whether the order of layers lets the servers reuse most of it, because what is shared is transferred only once. I stop when start and deployment are quick enough."],
  ["t", "Why should a container not run as root, and what else do you restrict?", "Root in the container is, without user namespaces, the same user id as root on the host. If somebody escapes through a gap in the kernel or a mounted path, they have full rights there. So I create a user with a fixed number and use it at the end, since runAsNonRoot can check only a number. The code belongs to root and is only readable. In operation I add a read-only root file system with a small writable /tmp, drop all capabilities, and forbid privilege escalation. The service listens on a port above 1024, for which no special rights are needed. Fewer programs in the image help as well."],
  ["t", "Which Python settings belong in a container image?", "PYTHONUNBUFFERED=1, so that log lines appear at once and none are lost in a crash. Bytecode should be compiled while building, for example with UV_COMPILE_BYTECODE, as each new container would otherwise compile at its first start and cannot store it with a read-only file system. The bin folder of the virtual environment goes into PATH, which replaces activate. CMD is written as a list so that Python is process number one and gets the signals. The server has to listen on 0.0.0.0. Settings that differ between environments, such as addresses and passwords, do not belong into the image but come from outside."],
  ["t", "How do you speed up slow image builds in CI?", "The machines in CI are mostly new, so the local layer cache is empty. I store it outside, with cache-to and cache-from in the registry or in the cache of the CI system, and order the Dockerfile so that packages come before the code. uv instead of pip shortens the installation itself. A .dockerignore reduces what is sent to the builder. Wheels instead of compiling save minutes, so I avoid Alpine and force binaries. Building for a second architecture through emulation is very slow; native ARM runners are better. Finally tests need not run inside the image build if they already ran in a job of their own."],
  ["c", "The build cache", "Write `build(steps, files, cache)`. `steps` is a list of tuples `(text, paths)`: the instruction and the names of the copied files (empty for RUN). `files` maps names to contents. `cache` is a set that you extend. Return a list of `\"cached\"` or `\"built\"`, one per step. The key of a step depends on all steps before it, its text, and names and contents of its files. The order of `paths` does not matter. A path that ends in `/` means all files that begin with it. A missing file raises FileNotFoundError, and then the cache contains the steps before it.", `def build(steps, files, cache):
    out = []
    for text, paths in steps:
        out.append("cached" if text in cache else "built")
        cache.add(text)
    return out`, `F = {"uv.lock": "1", "pyproject.toml": "1", "src/a.py": "a", "src/b.py": "b", "README": "r"}
S = [("FROM x", []), ("COPY lock", ["uv.lock", "pyproject.toml"]), ("RUN sync", []), ("COPY src", ["src/"]), ("RUN x", [])]
c = set()
assert build(S, F, c) == ["built"] * 5 and build(S, F, c) == ["cached"] * 5
assert build(S, F | {"README": "new"}, c) == ["cached"] * 5
assert build(S, F | {"src/b.py": "B"}, c) == ["cached"] * 3 + ["built"] * 2
assert build(S, F | {"uv.lock": "2"}, c) == ["cached"] + ["built"] * 4
assert build(S, F, c) == ["cached"] * 5, "the old layers are still there"
assert build(S, F | {"src/c.py": ""}, c)[3:] == ["built"] * 2, "a new file in the folder"
swapped = [S[0], ("COPY lock", ["pyproject.toml", "uv.lock"])] + S[2:]
assert build(swapped, F, c) == ["cached"] * 5
moved = {k: v for k, v in F.items() if k != "src/a.py"} | {"src/z.py": "a"}
assert build(S, moved, c)[3] == "built", "names count too"
d = set()
try: build([S[0], ("COPY y", ["nothing"])], F, d)
except FileNotFoundError: pass
else: assert False
assert build(S[:1], F, d) == ["cached"]`, `import hashlib

def build(steps, files, cache):
    out, last = [], ""
    for text, paths in steps:
        names = set()
        for path in paths:
            if path.endswith("/"):
                names |= {n for n in files if n.startswith(path)}
            elif path in files:
                names.add(path)
            else:
                raise FileNotFoundError(path)
        content = repr((last, text, [(n, files[n]) for n in sorted(names)]))
        last = hashlib.sha256(content.encode()).hexdigest()
        out.append("cached" if last in cache else "built")
        cache.add(last)
    return out`],
  ["c", "Layers on top of each other", "Write `view(layers)`, `size(layers)` and `leaks(layers, words)`. A layer is a dict from path to content (text), or to None for “deleted”. A deleted path also hides everything below it (`\"app\"` hides `\"app/x\"`), but not what a **later** layer adds there. `view` returns what the container sees. `size` is the number of characters of all contents in all layers. `leaks` returns the sorted list of `(number of the layer, path)` whose content contains one of the words although the path or this version is **no longer visible** in the view.", `def view(layers):
    return layers[-1]
def size(layers):
    return sum(len(c) for c in view(layers).values())
def leaks(layers, words):
    return []`, `L = [{"os": "debian"}, {"app/x": "1", "app/y": "token=abc", "etc": "e"}, {"app": None}, {"app/x": "22", "etc": "token=no"}, {"z": None}]
assert view(L) == {"os": "debian", "app/x": "22", "etc": "token=no"}
assert size(L) == len("debian") + 1 + 9 + 1 + 2 + 8
assert leaks(L, ["token="]) == [(1, "app/y")], "etc is visible, so nothing hidden"
assert view([{"a": "1"}, {"a": None}]) == {} and view([{"ab": "1"}, {"a": None}]) == {"ab": "1"}, "ab is not below a"
assert leaks([{"n": "pw=1"}, {"n": "pw=2"}, {"n": "ok"}], ["pw="]) == [(0, "n"), (1, "n")], "overwritten versions"
assert leaks([{"b": "secret"}, {"b": None, "a": "secret"}, {"a": None}], ["pw", "secret"]) == [(0, "b"), (1, "a")]
assert view([]) == {} and size([]) == 0`, `def _apply(layers):
    seen = {}
    for number, layer in enumerate(layers):
        for path in [p for p, c in layer.items() if c is None]:
            for old in [o for o in seen if o == path or o.startswith(path + "/")]:
                del seen[old]
        for path, content in layer.items():
            if content is not None:
                seen[path] = (number, content)
    return seen

def view(layers):
    return {path: content for path, (_, content) in _apply(layers).items()}

def size(layers):
    return sum(len(c) for layer in layers for c in layer.values() if c is not None)

def leaks(layers, words):
    visible = {(number, path) for path, (number, _) in _apply(layers).items()}
    return sorted((number, path) for number, layer in enumerate(layers) for path, content in layer.items()
                  if content is not None and (number, path) not in visible and any(w in content for w in words))`],
  ["c", "Which wheel fits?", "Write `choose(files, python, system)`. `files` are names of wheels and source archives of one version, `python` is for example `\"cp314\"`, `system` is `(libc, major, minor, arch)`, for example `(\"glibc\", 2, 41, \"x86_64\")` or `(\"musl\", 1, 2, \"x86_64\")`. A wheel fits if its Python tag (parts may be joined by dots) contains `python` or `py3`, and its platform tag is `any`, or `manylinux_A_B_arch` for glibc or `musllinux_A_B_arch` for musl with the same arch and (A, B) not newer than the system. Return the best one: a wheel for `python` before `py3`, among them the newest (A, B) (`any` counts as (0, 0)). If none fits, return the first file ending in `.tar.gz`, otherwise None.", `def choose(files, python, system):
    return next((f for f in files if f.endswith(".whl")), None)`, `G, M = ("glibc", 2, 41, "x86_64"), ("musl", 1, 2, "x86_64")
A = ["p-1-cp314-cp314-manylinux_2_17_x86_64.whl", "p-1-cp314-cp314-manylinux_2_28_x86_64.whl", "p-1-cp314-cp314-manylinux_2_28_aarch64.whl",
     "p-1-cp313-cp313-manylinux_2_28_x86_64.whl", "p-1.tar.gz"]
assert choose(A, "cp314", G) == A[1]
assert choose(A, "cp314", ("glibc", 2, 20, "x86_64")) == A[0], "2.28 is too new for this system"
assert choose(A, "cp314", ("glibc", 2, 9, "x86_64")) == "p-1.tar.gz", "17 is more than 9"
assert choose(A, "cp314", M) == "p-1.tar.gz", "Alpine has to compile"
assert choose(A + ["p-1-cp314-cp314-musllinux_1_2_x86_64.whl"], "cp314", M).endswith("musllinux_1_2_x86_64.whl")
assert choose(A, "cp313", ("glibc", 2, 41, "aarch64")) == "p-1.tar.gz"
B = ["q-2-py3-none-any.whl", "q-2.tar.gz"]
assert choose(B, "cp314", M) == B[0] and choose(["q-2-py2.py3-none-any.whl"], "cp314", G) == "q-2-py2.py3-none-any.whl"
assert choose(B + ["q-2-cp314-cp314-manylinux_2_17_x86_64.whl"], "cp314", G) == "q-2-cp314-cp314-manylinux_2_17_x86_64.whl"
assert choose(["q-2-cp313-cp313-any.whl"], "cp314", G) is None`, `import re

def choose(files, python, system):
    libc, major, minor, arch = system
    prefix = {"glibc": "manylinux", "musl": "musllinux"}[libc]
    best = None
    for name in files:
        if not name.endswith(".whl"):
            continue
        tag, _, platform = name.removesuffix(".whl").split("-")[-3:]
        tags = tag.split(".")
        if python not in tags and "py3" not in tags:
            continue
        if platform == "any":
            version = (0, 0)
        else:
            m = re.fullmatch(rf"{prefix}_(\\d+)_(\\d+)_(.+)", platform)
            if not m or m[3] != arch or (int(m[1]), int(m[2])) > (major, minor):
                continue
            version = (int(m[1]), int(m[2]))
        rank = (python in tags, version)
        if best is None or rank > best[0]:
            best = (rank, name)
    if best:
        return best[1]
    return next((f for f in files if f.endswith(".tar.gz")), None)`],
],
/* == end python-docker-images == */
/* == python-in-containers == */
'python-in-containers': [
  ["m", "Which signal does a platform send first to stop a container?", ["SIGKILL","SIGTERM","SIGINT","SIGHUP"], 1, "It asks politely. SIGKILL follows only after the waiting time."],
  ["m", "How long does `docker stop` wait before SIGKILL by default?", ["1 second","30 seconds","10 seconds","For ever"], 2, "Kubernetes waits 30 seconds by default."],
  ["m", "Which cleaning up runs after SIGKILL?", ["None","`finally` blocks","`atexit` functions","Only context managers"], 0, "The kernel removes the process at once."],
  ["m", "A Python script without a signal handler runs as PID 1. What does SIGTERM do?", ["It ends the script at once","It raises KeyboardInterrupt","It restarts the script","Nothing, the kernel ignores it"], 3, "For PID 1 the default action does not apply."],
  ["m", "What is wrong with `CMD uvicorn app:app` (without brackets)?", ["Uvicorn does not start","A shell becomes PID 1 and does not pass on the signal","The port is missing","The image becomes larger"], 1, "With `CMD [\"uvicorn\", \"app:app\"]` Uvicorn is PID 1."],
  ["m", "What does `exec` do at the end of a start script?", ["It runs the program in the background","It repeats the program","The program takes the place of the shell and becomes PID 1","It checks the program"], 2, "Then the signals reach it directly."],
  ["m", "What is tini for?", ["It passes on signals and clears away zombies","It makes images smaller","It measures memory","It restarts crashed programs"], 0, "A tiny init process, for example by `docker run --init`."],
  ["m", "What should a signal handler do?", ["All the cleaning up itself","Close the database","Call `os._exit`","Only set a flag or an event"], 3, "It can interrupt the program anywhere, so it must do little."],
  ["m", "In which order does a worker end properly?", ["Close the pool, finish the jobs, fetch new ones","Fetch nothing new, finish with a limit, give back the rest, close","Finish everything in the queue, then close","Close at once, the queue will know"], 1, "And all of it in less than the waiting time of the platform."],
  ["m", "Why `stop.wait(60)` instead of `time.sleep(60)` in a worker thread?", ["It is more precise","It needs less CPU","It returns at once when the event is set","`sleep` is forbidden in threads"], 2, "Otherwise the end would be noticed up to a minute late."],
  ["m", "A task was started with `asyncio.create_task` in a request handler. What happens to it at shutdown?", ["Uvicorn waits for it","It moves to the next worker","It runs on in the background","It is cancelled unless you wait for it yourself"], 3, "The server knows requests, not your loose tasks."],
  ["m", "What does `PYTHONUNBUFFERED=1` prevent?", ["That the last printed lines are lost when the process is killed","That memory grows","That files are cached","That output appears twice"], 0, "In a pipe Python otherwise collects some kilobytes."],
  ["m", "A container may use 0.5 CPU on a server with 64. What does `os.cpu_count()` say?", ["0.5","64","1","None"], 1, "The quota is a share of time. Python does not read it."],
  ["m", "What does `PYTHON_CPU_COUNT=2` do (Python 3.13+)?", ["It binds the process to two processors","It sets the limit of the container","`os.cpu_count()` and `os.process_cpu_count()` return 2","It starts two processes"], 2, "Pools that take these numbers as a default become smaller."],
  ["m", "What is CPU throttling?", ["The processor becomes hot","The kernel kills the process","The GIL is switched off","The quota of the period is used up, and all threads wait for the next one"], 3, "It makes requests slow while the average looks harmless."],
  ["m", "A container exceeds its memory limit. What does your program notice?", ["Nothing, it is killed by SIGKILL","A MemoryError","A SIGTERM","A warning on stderr"], 0, "All that remains is exit code 137."],
  ["m", "What does exit code 143 mean?", ["Out of memory","Ended by SIGTERM (128 + 15)","Segmentation fault","Everything is fine"], 1, "137 would be SIGKILL, 139 a segmentation fault."],
  ["m", "How many worker processes suit an async service in a container with one CPU?", ["3, after the rule 2n + 1","64","1","0"], 2, "One event loop per CPU that you may use."],
  ["m", "`ZoneInfo(\"Europe/Oslo\")` fails in a slim image. Why?", ["Time zones are not possible in containers","The clock is wrong","Python is too old","There is no zone data; the package `tzdata` is missing"], 3, "Slim images leave it out."],
  ["m", "Why should the graceful timeout of Gunicorn be shorter than the waiting time of the platform?", ["Otherwise SIGKILL comes before Gunicorn has finished cleaning up","Gunicorn demands it","To save CPU","So that workers start faster"], 0, "With 30 and 30 seconds it is a race that you may lose."],
  ["o", `import signal
got = []
old = signal.signal(signal.SIGTERM, lambda number, frame: got.append(signal.Signals(number).name))
signal.raise_signal(signal.SIGTERM)
got.append("goes on")
signal.signal(signal.SIGTERM, old)
print(got, 128 + signal.SIGTERM)`, ["['goes on'] 143","['SIGTERM', 'goes on'] 143","['SIGTERM'] 143","['SIGTERM', 'goes on'] 137"], 1, "With a handler the program goes on; what happens next is your decision."],
  ["o", `names = {9: "SIGKILL", 11: "SIGSEGV", 15: "SIGTERM"}
def explain(code): return names.get(code - 128, "?") if code > 128 else f"exit {code}"
print([explain(c) for c in (0, 1, 137, 143, 139)])`, ["['exit 0', 'exit 1', 'SIGKILL', 'SIGTERM', 'SIGSEGV']","['exit 0', 'exit 1', 'SIGTERM', 'SIGKILL', 'SIGSEGV']","['?', '?', 'SIGKILL', 'SIGTERM', 'SIGSEGV']","['exit 0', 'exit 1', 'SIGSEGV', 'SIGKILL', 'SIGTERM']"], 0, "Above 128 the rest is the number of the signal."],
  ["o", `def cpus(text, host):
    quota, period = text.split()
    return host if quota == "max" else min(host, int(quota) / int(period))
print([cpus(t, 8) for t in ("50000 100000", "max 100000", "1600000 100000")])`, ["[0.5, 1.0, 16.0]","[2.0, 8, 8]","[0.5, 8, 8]","[50.0, 8, 16]"], 2, "Without a limit all of the server, and never more than it has."],
  ["o", `def workers(cpu, memory_mb, worker_mb):
    return max(1, min(int(cpu), int(memory_mb * 0.75 // worker_mb)))
print(workers(2, 1024, 180), workers(0.5, 1024, 180), workers(4, 512, 180), workers(4, 128, 180))`, ["2 0 2 0","5 1 4 1","2 1 4 1","2 1 2 1"], 3, "The smaller of the two numbers counts, and at least one."],
  ["o", `def clock(work, threads, limit=1, period=100):
    t = 0
    while work > 0:
        used = min(work, limit * period, threads * period)
        work -= used
        t += used / threads if work <= 0 else period
    return t
print(clock(200, 1), clock(200, 4), clock(100, 4))`, ["200.0 125.0 25.0","200.0 50.0 25.0","200.0 200.0 100.0","800.0 200.0 100.0"], 0, "Four threads are quick only until the quota is used up: 25 ms, 75 ms standstill, 25 ms."],
  ["o", `print([bool(v) for v in ("false", "0", "")], ["false".lower() in {"1", "true", "yes"}])`, ["[False, False, False] [False]","[True, True, False] [False]","[True, False, False] [True]","[True, True, True] [False]"], 1, "Every text that is not empty is true. Compare with a list of words."],
  ["o", `import asyncio
log = []
async def store(ride):
    try:
        await asyncio.sleep(10); log.append("stored")
    except asyncio.CancelledError:
        log.append("cancelled"); raise
task = asyncio.create_task(store(812))
await asyncio.sleep(0)
task.cancel()
await asyncio.gather(task, return_exceptions=True)
print(log, task.cancelled())`, ["['stored'] False","['cancelled', 'stored'] False","['cancelled'] True","[] True"], 2, "That is what happens to loose tasks when the loop ends."],
  ["o", `import asyncio
async def job(n, gate): await gate.wait(); return n
gates = [asyncio.Event() for _ in range(3)]
tasks = [asyncio.create_task(job(n, g)) for n, g in enumerate(gates)]
gates[0].set(); gates[2].set()
done, late = await asyncio.wait(tasks, timeout=0.2)
print(sorted(t.result() for t in done), len(late), all(t.cancelled() for t in late))
for t in late: t.cancel()
await asyncio.gather(*late, return_exceptions=True)`, ["[0, 2] 1 True","[0, 1, 2] 0 True","[0, 2] 0 False","[0, 2] 1 False"], 3, "`asyncio.wait` with a timeout cancels nothing. You have to do that yourself, and wait for it."],
  ["o", `import threading, time
stop = threading.Event(); stop.set()
start = time.perf_counter()
print(stop.wait(30), time.perf_counter() - start < 5)`, ["True True","False False","None True","True False"], 0, "It returns True at once, since the event is set."],
  ["o", `docker, kubernetes = 10, 30
def ends_well(work, limit, wait): return min(work, limit) < wait
print(ends_well(4, 20, docker), ends_well(25, 20, docker), ends_well(25, 20, kubernetes), ends_well(99, 30, kubernetes))`, ["True True True True","True False True False","True False False False","False False True True"], 1, "Your own limit has to be smaller than the waiting time."],
  ["o", `import io
class Pipe(io.RawIOBase):
    def __init__(self): self.got = b""
    def writable(self): return True
    def write(self, data): self.got += bytes(data); return len(data)
pipe = Pipe()
out = io.TextIOWrapper(io.BufferedWriter(pipe, 8192), newline="")
out.write("ride 811\\n"); a = len(pipe.got)
out.flush(); b = len(pipe.got)
print(a, b)`, ["9 9","0 0","0 9","9 18"], 2, "Before the flush nothing has left the process."],
  ["o", `children, table = {"ffmpeg": 1, "helper": "ffmpeg"}, {"ffmpeg", "helper"}
def end(name, reaped):
    for child, parent in children.items():
        if parent == name: children[child] = 1
    if reaped: table.discard(name)
end("ffmpeg", reaped=True)
end("helper", reaped=False)
print(children["helper"], table)`, ["ffmpeg {'helper'}","1 set()","ffmpeg set()","1 {'helper'}"], 3, "The orphan belongs to number 1 now. If that one does not call wait, a zombie remains."],
  ["t", "What happens in detail when a container is stopped?", "The platform sends SIGTERM to process number 1 in the container and starts a clock, 10 seconds with Docker, 30 with Kubernetes. A program with a handler stops accepting work, finishes what is running, closes its connections and exits with code 0. If it does not end in time, SIGKILL follows, which cannot be caught; neither finally nor atexit runs, and buffers are lost. The exit code is then 137. If the signal does not reach the program, because a shell is number 1 or because number 1 has no handler, every stop takes the full waiting time, and running work is cut off each time."],
  ["t", "Why is PID 1 special, and what does this mean for a Python container?", "The kernel does not apply the default action of signals to process 1: without its own handler SIGTERM is ignored, while other processes would end. Python installs a handler only for SIGINT, so a plain script as PID 1 cannot be stopped politely. In addition PID 1 inherits orphaned processes and must collect their exit codes, or zombies remain. So I write CMD in exec form, so that the program and not a shell is number 1, end start scripts with exec, install a SIGTERM handler or use a server that has one, and take tini when the service starts other programs."],
  ["t", "How do you write a worker that survives deployments without losing jobs?", "A SIGTERM handler only sets an event. The main loop checks it, waits with event.wait instead of sleep, and fetches no new job once it is set. Running jobs get a limited time, for example 20 of 30 seconds. What is not finished is given back to the queue or simply not acknowledged, so that another worker gets it. Therefore jobs have to be idempotent, since a part of the work may have been done already. Long jobs save intermediate results. At the end connections are closed and telemetry is written out. I test it by sending the signal in the middle of a job and checking that it is done exactly once in effect."],
  ["t", "os.cpu_count() returns 64, but your container has a limit of one CPU. What follows from this?", "The limit is a quota of computing time per period and does not hide processors, and Python does not read it. Everything that takes the number as a default starts far too much: process pools, thread pools of numerical libraries, workers by the rule 2n+1. That costs memory, causes many context switches and leads to throttling, because the quota is used up early in each period. I set the number explicitly: workers through WEB_CONCURRENCY, pools with max_workers, OMP_NUM_THREADS for NumPy, and since Python 3.13 PYTHON_CPU_COUNT, which changes what cpu_count and process_cpu_count return."],
  ["t", "What is CPU throttling, and how do you recognise it?", "The kernel gives a container a budget of CPU time per period, usually 100 ms. If several threads calculate at once the budget may be used up after a fraction of the period, and then all threads of the container stop until the next one, including the event loop and health checks. In averages over a minute the use looks low, but the p99 of the response time rises in steps. One recognises it by nr_throttled in cpu.stat or the corresponding metric. Remedies are fewer threads and processes, moving calculations into workers, and a higher CPU limit or none, with only a request being set."],
  ["t", "A pod is restarted again and again with exit code 137. How do you proceed?", "137 is 128 + 9, so SIGKILL. The most frequent reason is the memory limit; Kubernetes then shows OOMKilled in the last state. If it does not, the process was probably killed because it did not end in time or because a liveness probe failed. With memory I look at the curve: a slow rise means a leak or an unlimited cache, a sudden jump a large request or report. tracemalloc or memray show who allocates. Then I read data in pieces, limit the cache, reduce the workers per container, or raise the limit to a measured peak plus a reserve. As a stopgap workers can be replaced after a number of requests."],
  ["t", "One container with four processes or four containers with one process each?", "With an orchestrator I prefer one process per container. The platform then sees every process, restarts only the broken one, distributes requests, scales in small steps, and limits apply to one process. Metrics need no multiprocess mode, and logs are clearly assigned. The price is more memory, since each process loads its modules itself, and more connections to the database pool. Several processes with preload share memory by copy-on-write and are useful with very large modules or models, and on a single server without an orchestrator. An async service with less than one CPU needs only one process anyway."],
  ["t", "Why are log lines missing after a crash, and what do you do about it?", "If stdout is not a terminal but a pipe, Python collects output in a buffer of some kilobytes and writes it only when it is full or at a normal end. If the process is killed, the content is lost, and these are the lines just before the crash. PYTHONUNBUFFERED=1 or -u lets each line go out at once. The logging module flushes after each record, so it is mostly print that is affected, or a QueueHandler whose listener has not yet written. For crashes in C extensions I also set PYTHONFAULTHANDLER=1, which writes the tracebacks of all threads on a segmentation fault. Then I compare the last lines with the exit code."],
  ["t", "How does the lifespan of an ASGI application relate to stopping?", "The code before yield runs at the start, before the first request: it opens pools and loads models. After SIGTERM the server stops accepting connections, waits for running requests, and then continues the function after yield. There I wait with a limit for tasks that I started myself, close the pool and write out telemetry. The server needs a limit of its own, for example timeout-graceful-shutdown, because an open WebSocket would hold everything up. The sum of all limits must be below the time of the platform. If the process is killed, the part after yield does not run, so nothing important may depend on it alone."],
  ["t", "Which differences between laptop and container surprise Python developers most?", "Stopping: the laptop sends Ctrl+C, that is SIGINT, the platform SIGTERM. Resources: cpu_count shows the whole server, and going over the memory limit kills without an exception. Output is buffered since stdout is a pipe. The file system is temporary or read-only, and /dev/shm has only 64 MB. localhost is the container itself, and a server on 127.0.0.1 cannot be reached. Slim images lack zone data, fonts, compilers and often curl. The clock is in UTC. Settings are environment variables and thus text, so \"false\" is true. I run the container locally with the same limits, read-only, and stop it under load."],
  ["c", "Limits from the cgroup", "Write `limits(files, host_cpus, host_memory)` and `plan(files, host_cpus, host_memory, worker_bytes)`. `files` is a dict with contents such as `{\"cpu.max\": \"50000 100000\\n\", \"memory.max\": \"max\\n\"}`; a file can be missing (no limit). `limits` returns `(cpus, memory)`, never more than the server has; `cpu.max` is `quota period` or `max period`. `plan` returns the number of workers: at most one per whole CPU, all together at most 75 % of the memory, at least 1. If not even one worker fits into 75 %, raise ValueError.", `def limits(files, host_cpus, host_memory):
    return host_cpus, host_memory

def plan(files, host_cpus, host_memory, worker_bytes):
    return 2 * host_cpus + 1`, `MB = 2**20
f = {"cpu.max": "50000 100000\\n", "memory.max": f"{512 * MB}\\n"}
assert limits(f, 64, 9999 * MB) == (0.5, 512 * MB) and plan(f, 64, 9999 * MB, 180 * MB) == 1
assert limits({}, 8, 4096 * MB) == (8, 4096 * MB) and plan({}, 8, 4096 * MB, 180 * MB) == 8
assert limits({"cpu.max": "max 100000", "memory.max": "max"}, 4, MB) == (4, MB)
assert limits({"cpu.max": "1600000 100000", "memory.max": str(10**15)}, 4, 100 * MB) == (4, 100 * MB)
assert limits({"cpu.max": "20000 10000"}, 64, MB)[0] == 2, "another period"
assert plan({"cpu.max": "400000 100000", "memory.max": str(512 * MB)}, 64, 9999 * MB, 180 * MB) == 2
assert plan({"cpu.max": "250000 100000"}, 64, 9999 * MB, 180 * MB) == 2, "2.5 CPUs: two workers"
assert plan({"cpu.max": "400000 100000", "memory.max": str(400 * MB)}, 64, 9999 * MB, 100 * MB) == 3, "exactly 75 %"
try: plan({"memory.max": str(200 * MB)}, 4, 9999 * MB, 180 * MB)
except ValueError: pass
else: assert False`, `def limits(files, host_cpus, host_memory):
    quota, period = files.get("cpu.max", "max 100000").split()
    cpus = host_cpus if quota == "max" else min(host_cpus, int(quota) / int(period))
    text = files.get("memory.max", "max").strip()
    memory = host_memory if text == "max" else min(host_memory, int(text))
    return cpus, memory

def plan(files, host_cpus, host_memory, worker_bytes):
    cpus, memory = limits(files, host_cpus, host_memory)
    by_memory = int(memory * 3 // 4 // worker_bytes)
    if by_memory < 1:
        raise ValueError("not even one worker fits")
    return max(1, min(int(cpus), by_memory))`],
  ["c", "End without losing work", "Write `async def drain(tasks, patience, give_back)`. `tasks` is a dict from asyncio tasks to the names of their jobs. Wait at most `patience` seconds for them. Then cancel those that are still running, **wait until they have really ended**, and call `give_back(name)` for each of them, in the order of the dict; so also for jobs that failed with an exception. Return the list of names that finished successfully, in the order of the dict. No exception may escape. With an empty dict return `[]`. If a cancelled task finishes successfully after all, it counts as successful.", `import asyncio

async def drain(tasks, patience, give_back):
    await asyncio.sleep(patience)
    return list(tasks.values())`, `import asyncio
back, cleaned = [], []
async def quick(): return 1
async def fails(): raise RuntimeError
async def hangs():
    try: await asyncio.Event().wait()
    finally:
        await asyncio.sleep(0); cleaned.append("hangs")
async def stubborn():
    try: await asyncio.Event().wait()
    except asyncio.CancelledError: return "done after all"
loop = asyncio.get_running_loop()
tasks = {asyncio.create_task(c()): n for c, n in [(hangs, "h1"), (quick, "q1"), (fails, "f"), (stubborn, "s"), (hangs, "h2"), (quick, "q2")]}
result = await asyncio.wait_for(drain(tasks, 0.1, lambda n: back.append((n, len(cleaned)))), 5)
assert result == ["q1", "s", "q2"], result
assert [n for n, _ in back] == ["h1", "f", "h2"] and all(c == 2 for _, c in back), "give back only when all have ended"
assert all(t.done() for t in tasks)
assert await drain({}, 5, back.append) == []
start = loop.time()
assert await drain({asyncio.create_task(quick()): "q"}, 30, back.append) == ["q"] and loop.time() - start < 5, "does not wait longer than necessary"`, `import asyncio

async def drain(tasks, patience, give_back):
    if not tasks:
        return []
    _, late = await asyncio.wait(tasks, timeout=patience)
    for task in late:
        task.cancel()
    await asyncio.gather(*tasks, return_exceptions=True)
    finished = []
    for task, name in tasks.items():
        if task.cancelled() or task.exception() is not None:
            give_back(name)
        else:
            finished.append(name)
    return finished`],
  ["c", "Settings from the environment", "Write `load(env, spec)`. `spec` is a dict from the name to `(type, default)`; the default `...` (Ellipsis) means required. `env` contains only texts. Types: `str`, `int`, `float`, `bool` (`1 true yes on` and `0 false no off` in any case, nothing else) and `list` (separated by commas, blanks at the edges removed, empty parts left out). An empty text counts as missing. Defaults are returned as they are. Collect **all** errors and raise one `ValueError` whose text contains each faulty name, but never the values. Return a dict.", `def load(env, spec):
    return {name: kind(env[name]) for name, (kind, default) in spec.items()}`, `S = {"PORT": (int, 8000), "DEBUG": (bool, False), "HOSTS": (list, []), "DATABASE_URL": (str, ...), "RATE": (float, 0.1)}
assert load({"DATABASE_URL": "x"}, S) == {"PORT": 8000, "DEBUG": False, "HOSTS": [], "DATABASE_URL": "x", "RATE": 0.1}
r = load({"DATABASE_URL": "x", "PORT": "80", "DEBUG": "False", "HOSTS": " a, b,,c ", "RATE": "0.5", "OTHER": "1"}, S)
assert r == {"PORT": 80, "DEBUG": False, "HOSTS": ["a", "b", "c"], "DATABASE_URL": "x", "RATE": 0.5}
assert load({"DATABASE_URL": "x", "DEBUG": "YES", "PORT": ""}, S)["DEBUG"] is True and load({"DATABASE_URL": "x", "PORT": ""}, S)["PORT"] == 8000
try: load({"PORT": "secret99", "DEBUG": "maybe", "DATABASE_URL": "", "RATE": "1"}, S)
except ValueError as e:
    assert all(n in str(e) for n in ("PORT", "DEBUG", "DATABASE_URL")) and "RATE" not in str(e)
    assert "secret99" not in str(e) and "maybe" not in str(e), "no values"
else: assert False`, `WORDS = {"1": True, "true": True, "yes": True, "on": True, "0": False, "false": False, "no": False, "off": False}

def _convert(kind, text):
    if kind is bool:
        return WORDS[text.strip().lower()]
    if kind is list:
        return [part.strip() for part in text.split(",") if part.strip()]
    return kind(text)

def load(env, spec):
    out, errors = {}, []
    for name, (kind, default) in spec.items():
        text = env.get(name, "")
        if text == "":
            if default is ...:
                errors.append(f"{name} is missing")
            else:
                out[name] = default
            continue
        try:
            out[name] = _convert(kind, text)
        except (ValueError, KeyError):
            errors.append(f"{name} is not a valid {kind.__name__}")
    if errors:
        raise ValueError("; ".join(errors))
    return out`],
],
/* == end python-in-containers == */
/* == kubernetes-python == */
'kubernetes-python': [
  ["m", "What does a Kubernetes Service do?", ["It builds the image","It gives changing pods one fixed name and distributes connections","It stores passwords","It restarts crashed containers"], 1, "Pods come and go with new addresses, the name remains."],
  ["m", "What happens when a readiness probe fails?", ["The container is restarted","The pod is deleted","The pod gets no requests until it says yes again","The deployment is rolled back"], 2, "It goes on living and can recover."],
  ["m", "What happens when a liveness probe fails repeatedly?", ["Nothing","The pod gets fewer requests","An e-mail is sent","The container is restarted"], 3, "Therefore it should fail only when nothing else helps."],
  ["m", "Why should a liveness probe not query the database?", ["If the database is slow, all pods are restarted at once","The database does not permit it","The query costs too much CPU","Probes cannot use SQL"], 0, "A small disturbance becomes an outage."],
  ["m", "What is the startup probe for?", ["It measures the size of the image","It gives a slow start time before the other probes begin","It starts the container","It checks the settings"], 1, "Otherwise liveness would shoot the program while it is importing."],
  ["m", "What does the scheduler use to choose a server for a pod?", ["The actual use","The limits","The requests","The number of containers"], 2, "A server full of idle reservations counts as full."],
  ["m", "What does `cpu: 250m` mean?", ["250 megahertz","250 CPUs","250 milliseconds per request","A quarter of a CPU"], 3, "1000 millicores are one CPU."],
  ["m", "Which memory setting is a good default?", ["Limit equal to the request, with a reserve above the measured peak","No limit","A limit ten times the request","A request without measuring"], 0, "Memory cannot be taken back, so reserve what you need."],
  ["m", "Why do many teams set no CPU limit for their own services?", ["Because Kubernetes ignores it","To avoid throttling; when CPU is scarce, the requests decide on the share","Because Python needs no CPU","To save memory"], 1, "With a limit a pod is slowed down even on an idle server."],
  ["m", "What argues for one process per pod?", ["It needs the least memory","It is the only possibility","Kubernetes sees, restarts and scales every process separately","It needs no probes"], 2, "Several processes share memory better, but are hidden behind the parent."],
  ["m", "20 pods, 2 processes each, pool size 5. How many connections may the database see?", ["40","100","27","200"], 3, "And one more pod during a rolling update."],
  ["m", "How does the HorizontalPodAutoscaler calculate the new number of pods?", ["ceil(current × actual value / target value)","current + 1 as long as the value is too high","actual value / number of servers","It asks the scheduler"], 0, "Four pods at 90 % with a target of 60 % give six."],
  ["m", "The autoscaler scales by CPU utilisation, but the pods have no CPU request. What happens?", ["It uses the limit of the server","It cannot calculate a percentage and does not scale","It scales to the maximum","It uses 100m"], 1, "Utilisation means: percent of the request."],
  ["m", "A service mostly waits for other services. By what should it scale?", ["CPU","Memory","Requests in progress or requests per pod","Number of log lines"], 2, "While waiting it uses hardly any CPU."],
  ["m", "Why is `maxReplicas` a protection?", ["It saves logs","It speeds up the start","It prevents rolling updates","It keeps pods × pool below what the database bears"], 3, "Scaling must not overload the next bottleneck."],
  ["m", "Why a `preStop` pause of a few seconds?", ["The other servers learn only after a moment that the pod is leaving","Python needs time to load","The image has to be deleted","So that the logs are sorted"], 0, "During that time requests still arrive."],
  ["m", "What does `maxUnavailable: 0` mean in a rolling update?", ["No pod may ever fail","An old pod goes only when a new one is ready","All pods are exchanged at once","There is no update"], 1, "With `maxSurge: 1` there is one more for a moment."],
  ["m", "What does a PodDisruptionBudget protect against?", ["Bugs in the program","Too much CPU","That planned maintenance removes too many pods at the same time","Lost passwords"], 2, "`minAvailable: 2` leaves two in operation."],
  ["m", "How safe is a Kubernetes Secret as it stands in a YAML file?", ["Encrypted with the key of the cluster","Readable only by your pod","Safe as long as nobody knows the name","Not at all, it is only base64"], 3, "So it never goes into Git without additional encryption."],
  ["m", "Where does the session of a signed-in customer belong if there are several pods?", ["In Redis, the database or a signed cookie","In a global dict","In a file in /tmp","In the ConfigMap"], 0, "The next request may reach another pod."],
  ["o", `from math import ceil
def desired(pods, actual, target):
    return pods if abs(actual / target - 1) <= 0.1 else ceil(pods * actual / target)
print(desired(4, 90, 60), desired(4, 65, 60), desired(10, 30, 60), desired(3, 61, 50))`, ["6 5 5 4","6 4 5 4","6 4 5 3","5 4 5 3"], 1, "65 lies within the tolerance; 3 × 61 / 50 = 3.66 is rounded up."],
  ["o", `UNITS = {"Ki": 2**10, "Mi": 2**20, "k": 10**3, "M": 10**6}
def size(text):
    number = text.rstrip("KkMi")
    return int(number) * UNITS[text[len(number):]]
print(size("512Mi") > size("512M"), size("1Mi") - size("1M"), size("64Ki"))`, ["True 0 64000","False 48576 65536","True 48576 65536","True 24000 65536"], 2, "1 MiB has 1,048,576 bytes."],
  ["o", `def failures(answers, threshold=3):
    row = restarts = 0
    for ok in answers:
        row = 0 if ok else row + 1
        if row == threshold: restarts += 1; row = 0
    return restarts
print(failures([0, 0, 1, 0, 0]), failures([0, 0, 0]), failures([0] * 7))`, ["1 1 2","0 1 1","1 1 7","0 1 2"], 3, "Only failures in a row count. One success sets the counter to zero."],
  ["o", `def rollout(old, new=0, surge=1):
    course = []
    while old:
        if new + old < 3 + surge: new += 1
        else: old -= 1
        course.append(old + new)
    return course
print(rollout(3), min(rollout(3)))`, ["[4, 3, 4, 3, 4, 3] 3","[2, 3, 2, 3, 2, 3] 2","[4, 4, 4, 3] 3","[3, 3, 3] 3"], 0, "First one more, then one less: never fewer than three."],
  ["o", `def fits(requests, cpus):
    free, placed = cpus * 1000, 0
    for r in requests:
        if r <= free: free -= r; placed += 1
    return placed, free
print(fits([500] * 9, 4), fits([1500, 2000, 1000, 400], 4))`, ["(9, 0) (3, 100)","(8, 0) (3, 100)","(8, 0) (2, 500)","(8, 500) (4, 100)"], 1, "1500 + 2000 leave 500: the 1000 does not fit, the 400 does."],
  ["o", `class Health:
    started, stopping, pool_ok = False, False, True
    def readyz(self): return 200 if self.started and not self.stopping and self.pool_ok else 503
h = Health(); out = [h.readyz()]
h.started = True; out.append(h.readyz())
h.pool_ok = False; out.append(h.readyz())
h.pool_ok = h.stopping = True; out.append(h.readyz())
print(out)`, ["[503, 200, 200, 503]","[200, 200, 503, 503]","[503, 200, 503, 503]","[503, 200, 503, 200]"], 2, "All three conditions have to be fulfilled."],
  ["o", `suggestions = [8, 11, 9, 4, 4, 3]
window = 4
course = [max(suggestions[max(0, i - window + 1):i + 1]) for i in range(len(suggestions))]
print(course)`, ["[8, 11, 9, 4, 4, 3]","[8, 11, 11, 11, 4, 4]","[11, 11, 11, 11, 11, 11]","[8, 11, 11, 11, 11, 9]"], 3, "The highest suggestion of the window counts. That is why it goes down slowly."],
  ["o", `import base64
secret = base64.b64encode(b"pedal-42").decode()
print(secret, base64.b64decode(secret).decode())`, ["cGVkYWwtNDI= pedal-42","pedal-42 cGVkYWwtNDI=","cGVkYWwtNDI= ********","pedal-42 pedal-42"], 0, "Whoever can read a Secret can read the password."],
  ["o", `def time_ms(work, limit_m, period=100):
    quota = limit_m * period // 1000
    full, rest = divmod(work, quota)
    return full * period - (period - quota) if rest == 0 else full * period + rest
print(time_ms(60, 200), time_ms(60, 1000), time_ms(50, 200))`, ["300 60 250","220 60 210","60 60 50","220 100 210"], 1, "20 ms per period: 20, 20, 20, with two pauses of 80 ms in between."],
  ["o", `def connections(pods, workers, pool, surge=1): return (pods + surge) * workers * pool
limit = 100
print([connections(p, w, 4) <= limit for p, w in ((20, 1), (20, 4), (24, 1), (25, 1))])`, ["[True, False, False, False]","[True, True, True, False]","[True, False, True, False]","[False, False, False, False]"], 2, "84, 336, 100 and 104 connections."],
  ["o", `spec = {"preStop": 5, "drain": 20, "close": 2}
def ok(grace, **changes): return sum((spec | changes).values()) < grace
print(ok(30), ok(30, drain=25), ok(60, drain=25), spec["drain"])`, ["True True True 20","True False True 25","False False True 20","True False True 20"], 3, "5 + 25 + 2 = 32 is more than 30 seconds. The dict itself stays as it was."],
  ["o", `def pods_needed(open_requests, per_pod, low, high):
    return max(low, min(high, -(-open_requests // per_pod)))
print([pods_needed(n, 20, 3, 12) for n in (10, 61, 80, 900)])`, ["[3, 4, 4, 12]","[1, 4, 4, 45]","[3, 3, 4, 12]","[3, 4, 4, 45]"], 0, "Rounded up, but never below the minimum or above the maximum."],
  ["t", "What is the difference between liveness, readiness and startup probes, and how do you implement them in a Python service?", "Startup asks whether the start is finished and holds back the others until then. Readiness decides whether the pod gets requests; if it fails, the pod is only taken out of the Service. Liveness decides on a restart. So /livez answers 200 without asking anybody else: if the event loop still answers, the process is alive. /readyz checks what concerns this pod: start finished, not stopping, own pool usable, and it reads a value that a background task updates instead of asking the database itself. The liveness probe gets long timeouts, because a busy pod is not a dead one."],
  ["t", "Describe how a wrong liveness probe can turn a small disturbance into an outage.", "The probe asks a shared dependency, such as the database. If that becomes slow, the probe fails in all pods at the same time, and Kubernetes restarts all of them. During the restart there is no capacity, afterwards all pods open connections and fill caches at once, which puts more load on the database. It stays slow, the probes fail again, and the circle goes on. The remedy is a liveness probe that tests only its own process, with generous timeouts, while dependencies are treated by timeouts, circuit breakers and at most by readiness."],
  ["t", "How do you find sensible requests and limits for a Python service?", "I run it under a realistic load for some hours and look at the metrics: usual CPU use, peak of the memory, throttled periods. The CPU request is about the usual use at the planned load, so that the autoscaler has a useful scale. The memory request is the peak plus a quarter to a third, and the limit is equal to it, so that the pod is not evicted when memory gets scarce. I set a CPU limit only if I have to protect others, and then not below one CPU. After each larger change I look again, since libraries and models change the memory."],
  ["t", "How does the HorizontalPodAutoscaler work, and where are its limits?", "Every 15 seconds it compares a measured value with a target and calculates ceil(pods × actual / target), with a tolerance of about ten percent. Upwards it reacts at once, downwards it takes the highest suggestion of the last five minutes. With CPU the value refers to the request. It is only as good as the metric: a service that waits uses little CPU, so requests in progress are better there. It is also late by the time that measuring and starting take, so the target must leave a reserve. And it does not remove a bottleneck behind the pods; more pods can even overload the database."],
  ["t", "How many Uvicorn or Gunicorn workers do you run per pod, and why?", "For an async service one Uvicorn process per pod with a request of about one CPU. Then Kubernetes sees every process, restarts only the broken one, probes and metrics are unambiguous, and scaling is done by the number of pods. Several workers per pod make sense if memory is the narrow point, for example if a large model or many modules are shared with preload, or for synchronous frameworks with two processes and some threads. In that case the request must fit the number of workers. In all cases I check pods times processes times pool size against the limit of the database."],
  ["t", "What has to come together so that a rolling update loses no request?", "New pods must report ready only when they can really work, and maxUnavailable 0 with maxSurge 1 takes away an old pod only afterwards. When a pod ends, SIGTERM and the removal of its address run in parallel, so a preStop pause of some seconds lets it go on answering until everybody has learnt of it. Then the server stops accepting and finishes running requests within a limit. preStop, draining and cleaning up together stay below the termination grace period. In addition old and new versions must be compatible for a while, in the database schema as well as in messages."],
  ["t", "A service has 300 open requests per pod, but the autoscaler removes pods. Explain and repair it.", "It scales by CPU, and the requests are waiting for something, so the CPU use is low, below the target, and the formula gives a smaller number. First I find out what they wait for. If it is a foreign service with enough capacity, I scale by requests in progress per pod, which are exported as a gauge and brought to the autoscaler by a Prometheus adapter or KEDA. If it is the database, more pods do not help; there I shorten queries, use a cache, or limit the concurrency and refuse early with 503. Timeouts to the other side keep requests from piling up in the first place."],
  ["t", "How do settings and secrets get into the pod, and what do you watch out for?", "The image contains no settings. Harmless ones come from a ConfigMap, passwords from a Secret, as environment variables or mounted files. Variables are fixed at the start, files are updated, but the program has to read them again. A Secret is only base64, so access is restricted by RBAC, the storage of the cluster is encrypted, and in Git there are only encrypted or external references. Files are better than variables for secrets, because variables end up in crash reports and child processes. Best is workload identity with tokens that expire soon. At the start the program checks all settings and stops with a clear message if one is missing."],
  ["t", "Which properties must a Python web service have so that it can run in several copies?", "It keeps no state between requests in memory or on the disk: sessions, uploads, counters and locks belong into shared stores. Tasks on a schedule do not run inside the web process, or they would run once per copy. Caches in memory may differ between copies, so they need a short lifetime. Migrations run once before the rollout, not at the start of each copy. Operations are idempotent, since requests are repeated. It starts quickly, ends properly at SIGTERM, says honestly whether it is ready, and logs to stdout with a field for the pod."],
  ["t", "What would you check before a day on which you expect ten times the load?", "A load test with a realistic mixture of requests up to the expected number and then to double, in order to find the first bottleneck. I look at the database first: connections, slow queries, locks. Then at the numbers of the autoscaler: is maxReplicas large enough, are there enough servers or does the cluster grow in time, how long does a pod need to be ready. I raise minReplicas beforehand if the load comes suddenly. Limits of foreign services are checked, with timeouts and a behaviour for overload such as 503 or a queue. Finally alarms and a dashboard, and a feature flag to switch off expensive extras."],
  ["c", "The autoscaler", "Write `desired(pods, values, target, low, high)`. `values` is a list with the measured value of each **ready** pod, `pods` the current number (pods that are starting have no value). As in Kubernetes: the average of the values divided by `target` is the ratio; if it differs from 1 by at most 0.1, the number stays. Otherwise the new number is `ceil(len(values) * ratio)`; but pods without a value must not turn the direction: if the ratio is above 1, the result is at least `pods`, and if it is below 1 at most `pods`. With no values the number stays. At the end it is kept within `low` and `high`, always.", `from math import ceil

def desired(pods, values, target, low, high):
    return ceil(pods * sum(values) / len(values) / target)`, `assert desired(4, [90] * 4, 60, 1, 20) == 6
assert desired(4, [63, 61, 66, 64], 60, 1, 20) == 4, "tolerance"
assert desired(4, [66] * 4, 60, 1, 20) == 4 and desired(4, [54] * 4, 60, 1, 20) == 4, "exactly 10 %"
assert desired(10, [30] * 10, 60, 1, 20) == 5 and desired(10, [6] * 10, 60, 3, 20) == 3
assert desired(4, [600] * 4, 60, 1, 20) == 20
assert desired(8, [90] * 4, 60, 1, 20) == 8, "four are starting: not fewer although 6 < 8"
assert desired(5, [30] * 4, 60, 1, 20) == 2
assert desired(5, [], 60, 1, 20) == 5 and desired(2, [], 60, 3, 20) == 3 and desired(30, [60] * 30, 60, 1, 20) == 20`, `from math import ceil

def desired(pods, values, target, low, high):
    wanted = pods
    if values:
        ratio = sum(values) / len(values) / target
        if abs(ratio - 1) > 0.1 + 1e-9:
            wanted = ceil(round(len(values) * ratio, 9))
            wanted = max(wanted, pods) if ratio > 1 else min(wanted, pods)
    return max(low, min(high, wanted))`],
  ["c", "Readiness from notes", "Write `class Readiness(checks, max_age, clock)`. `checks` is a dict from the name to an async function that raises an exception if something is wrong. `async run_once()` calls all checks **at the same time**, each with at most `timeout` seconds (keyword argument of `run_once`, default 1), and notes the results; it never raises. `status()` is synchronous, calls no check and returns `(code, problems)`: 200 and `[]`, or 503 and the sorted names of the problems. A check that has never run, has failed, or whose last result is older than `max_age` seconds is a problem. After `stop()` the answer is always `(503, [\"stopping\"])`.", `import asyncio

class Readiness:
    def __init__(self, checks, max_age, clock):
        self.checks = checks

    async def run_once(self, timeout=1):
        for check in self.checks.values():
            await check()

    def status(self):
        return 200, []

    def stop(self): ...`, `import asyncio
now = [100.0]
state = {"db": None, "cache": None}
running, peak = 0, 0
def make(name):
    async def check():
        global running, peak
        running += 1; peak = max(peak, running)
        try:
            await asyncio.sleep(0)
            if state[name] == "hang": await asyncio.sleep(30)
            if state[name]: raise OSError(name)
        finally: running -= 1
    return check
r = Readiness({n: make(n) for n in state}, max_age=10, clock=lambda: now[0])
assert r.status() == (503, ["cache", "db"]), "nothing has been checked yet"
await r.run_once(); assert r.status() == (200, []) and peak == 2, "at the same time"
state["db"] = "broken"; assert r.status() == (200, []), "status asks nobody"
await r.run_once(); assert r.status() == (503, ["db"])
state["db"], state["cache"] = None, "hang"
await asyncio.wait_for(r.run_once(timeout=0.05), 5); assert r.status() == (503, ["cache"])
state["cache"] = None; await r.run_once(); now[0] += 10; assert r.status() == (200, [])
now[0] += 1; assert r.status() == (503, ["cache", "db"]), "the notes are too old"
await r.run_once(); r.stop(); assert r.status() == (503, ["stopping"])
await r.run_once(); assert r.status() == (503, ["stopping"])`, `import asyncio

class Readiness:
    def __init__(self, checks, max_age, clock):
        self.checks, self.max_age, self.clock = checks, max_age, clock
        self.good = {}
        self.stopping = False

    async def _one(self, name, check, timeout):
        try:
            await asyncio.wait_for(check(), timeout)
        except Exception:
            self.good.pop(name, None)
        else:
            self.good[name] = self.clock()

    async def run_once(self, timeout=1):
        await asyncio.gather(*(self._one(n, c, timeout) for n, c in self.checks.items()))

    def status(self):
        if self.stopping:
            return 503, ["stopping"]
        now = self.clock()
        bad = sorted(n for n in self.checks if n not in self.good or now - self.good[n] > self.max_age)
        return (503, bad) if bad else (200, [])

    def stop(self):
        self.stopping = True`],
  ["c", "Check the manifest", "Write `review(container)` for a container from a manifest (a dict, any part can be missing). Return a sorted list of codes: `\"tag\"` if the image has no tag or `latest` (an image with `@sha256:` is always fine; note that a registry can have a port, `reg:5000/rides`), `\"cpu-request\"` if the CPU request is missing, `\"memory\"` if the memory limit is missing or differs in **value** from the request (`1Gi` equals `1024Mi`), `\"liveness\"` if the liveness probe asks the same path as the readiness probe, `\"readiness\"` if this is missing. Units for memory: none, `k M G`, `Ki Mi Gi`.", `def review(container):
    codes = []
    if container["image"].endswith("latest"): codes.append("tag")
    return codes`, `def probe(path): return {"httpGet": {"path": path, "port": 8000}}
good = {"image": "reg:5000/rides:4f2", "resources": {"requests": {"cpu": "500m", "memory": "1Gi"}, "limits": {"memory": "1024Mi"}},
        "livenessProbe": probe("/livez"), "readinessProbe": probe("/readyz")}
assert review(good) == []
assert review({"image": "rides"}) == ["cpu-request", "memory", "readiness", "tag"]
for image, bad in {"rides:latest": 1, "reg:5000/rides": 1, "reg:5000/rides:1.2": 0, "rides@sha256:ab12": 0, "rides:latest@sha256:ab": 0, "rides:not-latest": 0}.items():
    assert ("tag" in review(good | {"image": image})) == bool(bad), image
assert review(good | {"livenessProbe": probe("/readyz")}) == ["liveness"]
assert review({k: v for k, v in good.items() if k != "livenessProbe"}) == [], "no liveness probe is allowed"
def mem(req, lim): return review(good | {"resources": {"requests": {"cpu": 1, "memory": req}, "limits": {"memory": lim}}})
assert mem("512M", "512Mi") == ["memory"] and mem("1000k", "1M") == [] and mem(1048576, "1Mi") == [] and mem("1G", "1Gi") == ["memory"]
assert review(good | {"resources": {"requests": {"cpu": "1"}, "limits": {"memory": "1Gi"}}}) == ["memory"]`, `UNITS = {"": 1, "k": 10**3, "M": 10**6, "G": 10**9, "Ki": 2**10, "Mi": 2**20, "Gi": 2**30}

def _bytes(text):
    text = str(text)
    number = text.rstrip("kKMGi")
    return int(number) * UNITS[text[len(number):]]

def _path(container, probe):
    return container.get(probe, {}).get("httpGet", {}).get("path")

def review(container):
    codes = []
    image = container.get("image", "")
    if "@sha256:" not in image:
        _, _, tag = image.rpartition("/")[2].partition(":")
        if tag in ("", "latest"):
            codes.append("tag")
    resources = container.get("resources", {})
    requests, limits = resources.get("requests", {}), resources.get("limits", {})
    if "cpu" not in requests:
        codes.append("cpu-request")
    if "memory" not in limits or "memory" not in requests or _bytes(limits["memory"]) != _bytes(requests["memory"]):
        codes.append("memory")
    live, ready = _path(container, "livenessProbe"), _path(container, "readinessProbe")
    if not container.get("readinessProbe"):
        codes.append("readiness")
    if live is not None and live == ready:
        codes.append("liveness")
    return sorted(codes)`],
],
/* == end kubernetes-python == */
/* == kubernetes-jobs-workers == */
'kubernetes-jobs-workers': [
  ["m", "A web service with 17 pods contains a loop that writes invoices at night. How often are they written?", ["Once","17 times","Never","It depends on the Service"], 1, "Each copy does everything the program does."],
  ["m", "Which form suits \"make each uploaded picture smaller, at any time\"?", ["A CronJob","A Job per year","A queue with workers","The startup of the web service"], 2, "Many small pieces that come at any time."],
  ["m", "How does Kubernetes know that a Job succeeded?", ["By exit code 0 of its pod","By the word \"done\" in the log","By an HTTP request","By an empty queue"], 0, "So exceptions must not be swallowed."],
  ["m", "What does `backoffLimit: 3` mean?", ["The Job runs for at most 3 minutes","Three pods run at the same time","Three Jobs are kept","After three failed repetitions the Job is considered failed"], 3, "The pauses in between grow: 10, 20, 40 seconds."],
  ["m", "What is `ttlSecondsAfterFinished` for?", ["It ends a Job that hangs","It clears away finished Jobs with their pods","It delays the start","It limits the log"], 1, "Against hanging there is `activeDeadlineSeconds`."],
  ["m", "A run of a CronJob is still working when the next one is due. What happens by default?", ["The next one waits","The old one is ended","Both run at the same time","The CronJob is switched off"], 2, "`concurrencyPolicy: Allow` is the default. `Forbid` prevents it."],
  ["m", "In which time zone does `schedule: \"0 2 * * *\"` apply without further settings?", ["In that of the control plane, mostly UTC","In that of the user","In that of the image","In that of the database"], 0, "`timeZone: Europe/Oslo` states it clearly."],
  ["m", "How do you notice that a CronJob has not run at all?", ["By the exit code","By its log","Kubernetes sends an e-mail","By an alarm on the age of the last success"], 3, "What does not run cannot report an error."],
  ["m", "What does idempotent mean for a job?", ["It runs exactly once","Running it several times has the same effect as once","It never fails","It needs no database"], 1, "Exactly once cannot be guaranteed, the same effect can."],
  ["m", "Why should the invoice job take the day as an argument instead of `date.today()`?", ["It is faster","`today()` does not work in containers","A repetition after midnight would otherwise calculate another day","For the time zone of the log"], 2, "And you can repeat any past day."],
  ["m", "What does a pod of an Indexed Job get?", ["Its number in `JOB_COMPLETION_INDEX`","A list of its customers","The address of the other pods","A database of its own"], 0, "With it the program can choose its share."],
  ["m", "Why not divide texts among pods with `hash(key) % n`?", ["hash is too slow","hash returns no numbers","n must be a prime number","The hash of a text is different in each process"], 3, "`zlib.crc32` or a hash from hashlib is stable."],
  ["m", "How many copies of Celery beat may run?", ["One per worker","Exactly one","At least two for safety","As many as there are queues"], 1, "Two would send each scheduled job twice."],
  ["m", "When does Celery confirm a message by default?", ["When the task has ended","After one hour","Before the task is executed","Never"], 2, "So a task is lost if the process is killed. `acks_late` changes this."],
  ["m", "What does Celery do at SIGTERM?", ["It fetches nothing new and finishes running tasks","It ends at once","It repeats all tasks","It ignores the signal"], 0, "The pod needs a grace period that is long enough for this."],
  ["m", "A task over Redis takes two hours, the visibility timeout is one hour, `acks_late` is on. What happens?", ["The task is aborted","Nothing special","The worker is restarted","A second worker gets the same task as well"], 3, "Without a confirmation the first one is considered dead."],
  ["m", "Why does KEDA suit workers better than scaling by CPU?", ["It needs no cluster","It scales by the length of the queue, even down to zero","It makes tasks faster","It replaces the broker"], 1, "Workers often wait, and their CPU says little."],
  ["m", "Mails arrive at 5 per second, each takes 0.8 s. How many processes are busy on average?", ["5","6.25","4","0.16"], 2, "Rate times duration, Little's law."],
  ["m", "What does a controller in Kubernetes do again and again?", ["It compares the wanted with the actual state and takes a step towards it","It copies all pods","It reads the logs","It waits for exactly one event"], 0, "So lost events do no harm."],
  ["m", "A service creates Jobs with the name `export-812`. What is the benefit of the fixed name?", ["It is easier to read in the log","Kubernetes demands numbers","The Job runs faster","A repeated request gets 409 and starts nothing twice"], 3, "The name makes the creation idempotent."],
  ["o", `import zlib
parts = [zlib.crc32(f"c{n}".encode()) % 4 for n in range(1000)]
print(sum(parts.count(i) for i in range(4)), set(parts) == {0, 1, 2, 3}, zlib.crc32(b"c7") == zlib.crc32("c7".encode()))`, ["250 True True","1000 True True","1000 False True","1000 True False"], 1, "Each belongs to exactly one part, and the value is always the same."],
  ["o", `done, mails = set(), []
def run(customers, stop=None):
    for i, c in enumerate(customers):
        if i == stop: return 137
        if (c, "25") in done: continue
        done.add((c, "25")); mails.append(c)
    return 0
print(run("abcd", stop=2), run("abcd"), "".join(mails))`, ["137 0 ababcd","0 0 abcd","137 0 abcd","137 137 ab"], 2, "The second run skips a and b."],
  ["o", `def pauses(n, first=10, most=360): return [min(first * 2**i, most) for i in range(n)]
print(pauses(7), sum(pauses(3)))`, ["[10, 20, 40, 80, 160, 320, 360] 70","[10, 20, 30, 40, 50, 60, 70] 60","[10, 20, 40, 80, 160, 320, 640] 70","[20, 40, 80, 160, 320, 360, 360] 140"], 0, "Doubled each time, but at most six minutes."],
  ["o", `import sys
def main():
    try: raise ValueError("no data")
    except Exception: pass   # "only logged"
def strict():
    raise ValueError("no data")
def exit_code(f):
    try: f(); return 0
    except SystemExit as e: return e.code
    except Exception: return 1
print(exit_code(main), exit_code(strict), exit_code(lambda: sys.exit(42)))`, ["1 1 42","0 0 42","0 1 1","0 1 42"], 3, "Swallowed means 0. Only the second and third are seen by Kubernetes."],
  ["o", `def runs(duration, every, count, policy):
    started, busy_until = [], 0
    for at in range(0, every * count, every):
        if policy == "Forbid" and at < busy_until: continue
        started.append(at); busy_until = at + duration
    return started
print(runs(70, 60, 5, "Allow"), runs(70, 60, 5, "Forbid"))`, ["[0, 60, 120, 180, 240] [0, 70, 140, 210]","[0, 60, 120, 180, 240] [0, 120, 240]","[0, 120, 240] [0, 120, 240]","[0, 60, 120, 180, 240] [0, 60, 120, 180, 240]"], 1, "With Forbid every second run is left out, it is not made up for."],
  ["o", `from datetime import datetime, timezone, timedelta
last = datetime(2026, 12, 24, 4, 28, tzinfo=timezone.utc)
now = datetime(2026, 12, 25, 7, 0, tzinfo=timezone.utc)
age = now - last
print(age > timedelta(hours=26), age)`, ["False 2:32:00","True 2:32:00","True 1 day, 2:32:00","False 1 day, 2:32:00"], 2, "26 hours and 32 minutes: today's run has not happened."],
  ["o", `from math import ceil
def workers(waiting, per_worker, most): return min(most, ceil(waiting / per_worker))
print([workers(n, 20, 8) for n in (0, 1, 40, 41, 500)])`, ["[0, 1, 2, 3, 8]","[1, 1, 2, 3, 8]","[0, 0, 2, 2, 25]","[0, 1, 2, 2, 8]"], 0, "Down to zero, and never above the maximum."],
  ["o", `def step(wanted, actual): return actual + (wanted > actual) - (wanted < actual)
state, course = 5, []
while (new := step(3, state)) != state:
    state = new; course.append(state)
course.append(step(3, state))
print(course)`, ["[4, 3]","[5, 4, 3]","[3, 3]","[4, 3, 3]"], 3, "At the goal the step changes nothing any more."],
  ["o", `class Api:
    jobs = {}
    def create(self, name, spec):
        if name in self.jobs: return 409
        self.jobs[name] = spec; return 201
api = Api()
print([api.create(f"export-{n}", {"n": i}) for i, n in enumerate([812, 813, 812])], api.jobs["export-812"])`, ["[201, 201, 201] {'n': 2}","[201, 201, 409] {'n': 0}","[201, 201, 409] {'n': 2}","[201, 409, 409] {'n': 0}"], 1, "The first one stays, the repetition is refused."],
  ["o", `from collections import deque
queue, log = deque(["report"]), []
def work(late, killed):
    task = queue.popleft()
    if killed:
        if late: queue.append(task)
        return
    log.append(task)
work(late=False, killed=True); a = len(queue)
queue.append("report"); work(late=True, killed=True); b = len(queue)
work(late=True, killed=False)
print(a, b, log)`, ["1 1 ['report']","0 0 []","0 1 ['report']","0 1 ['report', 'report']"], 2, "Confirmed before: gone. Confirmed late: it is there for the next worker."],
  ["o", `from datetime import datetime
from zoneinfo import ZoneInfo
def offset(month, day): return datetime(2026, month, day, 4, 15, tzinfo=ZoneInfo("Europe/Oslo")).astimezone(ZoneInfo("UTC")).strftime("%H:%M")
print(offset(1, 15), offset(7, 15))`, ["03:15 02:15","04:15 04:15","05:15 06:15","02:15 03:15"], 0, "With a fixed UTC time the local time would jump twice a year."],
  ["o", `jobs = {"fast": [0.5] * 4, "heavy": [300, 300]}
def last_mail(together, workers=1):
    order = (jobs["heavy"] + jobs["fast"]) if together else jobs["fast"]
    return sum(order) / workers
print(last_mail(True), last_mail(False))`, ["602.0 600.0","2.0 2.0","302.0 2.0","602.0 2.0"], 3, "In one queue the mails wait behind the reports."],
  ["t", "When do you use a worker, a Job or a CronJob?", "A worker is a Deployment without a port that takes tasks from a queue all the time; it suits many small tasks that arrive at any moment. A Job runs until its pods have ended successfully and is then finished; it suits large and rare work such as migrations or imports, with resources of its own. A CronJob creates such Jobs on a schedule. All use the same image with a different command. If steps depend on each other I take a workflow tool. In no case does this work belong into the web process, because that is copied and stopped at any time."],
  ["t", "What must a job look like so that it may be interrupted at any time?", "It is idempotent: each piece of work has a fixed key, for example customer and day, and a unique constraint in the database makes sure that it takes effect only once. Side effects such as mails go through an outbox in the same transaction. It works in small portions and saves progress, so that a repetition continues where the last one ended. Input such as the day comes as an argument and does not depend on the clock. At SIGTERM it finishes the current portion and ends. The exit code tells honestly whether everything was done, and different kinds of errors have different codes."],
  ["t", "Which settings of a CronJob do you always think about?", "The time zone, since otherwise UTC applies and the hour of the clock change makes trouble. concurrencyPolicy: Forbid, if two runs disturb each other. startingDeadlineSeconds, so that a missed start is made up for within a limit. In the Job: backoffLimit, activeDeadlineSeconds against hanging, ttlSecondsAfterFinished for cleaning up, resources of its own. Then monitoring: the program writes the time of the last success as a metric, and an alarm sounds if it is too old, because a run that did not happen produces no error. And since it may start twice, the job has to be idempotent in any case."],
  ["t", "How do you run Celery on Kubernetes so that deployments lose no tasks?", "Tasks are confirmed after the work with acks_late, and reject_on_worker_lost brings them back if the process was killed; for that they must be idempotent. The pod gets a terminationGracePeriodSeconds longer than the longest usual task, because at SIGTERM Celery finishes what is running. The prefetch multiplier is 1 for long tasks, so that no worker hoards. With Redis the visibility timeout must be longer than the longest task, or it is executed twice. Long tasks are cut into short ones. The process gets the signal directly, so exec form in the image. beat runs once with strategy Recreate."],
  ["t", "How do you decide how many workers you need?", "First by Little's law: arrival rate times duration gives the average number of busy processes. Then a reserve, since the load is not even, about 30 to 50 percent. The memory per process and the limits of the systems behind it, for example connections or the rate limit of a mail provider, set the maximum. For changing load I scale by the length of the queue or better by the waiting time, with KEDA, for expensive workers down to zero. Different kinds of tasks get queues and Deployments of their own. The alarm is set on the age of the oldest task, because this is what the customer feels."],
  ["t", "How can several pods share one large piece of work?", "Statically with an Indexed Job: each pod gets a number and takes the keys whose stable hash modulo the number of pods equals it. No coordination is needed, and a failed index is repeated alone. The hash must be the same in all processes, so crc32 or sha256 and not Python's hash on strings. If the pieces differ much in size, a queue is better: each pod fetches the next piece, for example with SELECT FOR UPDATE SKIP LOCKED or from Redis. In both cases results are written idempotently, and the division must not change while the job is running."],
  ["t", "Explain the reconcile loop, and why it is more robust than reacting to events.", "The loop reads the wanted state, observes the actual one, and takes the action that makes the difference smaller. Then it starts again. It needs no memory of what has happened, only the present state, so lost, doubled or late events do no harm, and after a crash the next instance just goes on. Every action has to be idempotent, and it is repeated until the difference is zero. Events are only used to begin a round sooner. The same pattern helps outside of Kubernetes as well, for example when synchronising subscriptions with a payment provider."],
  ["t", "When is it worthwhile to write an operator, and when not?", "An operator pays when many teams need the same composed thing repeatedly and when running it needs knowledge that a program can apply: creating, backups, failover, updates. Then a custom resource gives them a simple interface, and with kopf it can be written in Python. For a single service it is too much: a Helm chart or Kustomize describes the resources just as well, without a program that itself must be operated, tested and upgraded and has wide rights in the cluster. For databases and similar software I take an existing operator or a managed service."],
  ["t", "Your service shall start Kubernetes Jobs itself. What do you pay attention to?", "It gets a ServiceAccount of its own with a Role that permits only creating and reading Jobs in one namespace. The name of the Job follows from the business key, so a repeated request leads to 409 and not to a second run. User input goes only into arguments or environment variables, never into a shell command or the image name. The Job has limits, a deadline and a ttl, and there is an upper limit on how many may run at once, by a quota or in my own code. The normal client blocks, so in asyncio I use a thread or kubernetes_asyncio. For many small tasks I use a queue instead."],
  ["t", "A nightly Job is green, but no data has been written. What do you look for?", "First whether the exit code is honest: a broad except that only logs lets the program end with 0. The same is true of shell scripts without set -e or a pipe whose first part fails. Then whether it had anything to do: a wrong day because of UTC, an empty source, a filter that excludes everything. I would let the program check its own result, for example the number of rows compared with yesterday, and end with an error if it is implausible. In addition it reports the number and the time of the last success as metrics. A test that lets the job fail on purpose shows whether somebody is told."],
  ["c", "Progress that survives", "Write `run_job(items, key, handle, store, budget)`. `store` is a dict that survives restarts. For each item in order: if `key(item)` is already in `store`, skip it; else call `handle(item)` and note `store[key(item)] = \"done\"`. If `handle` raises an exception, note nothing, go on with the next item, and remember the failure. `budget` is the greatest number of `handle` calls in this run; when it is used up and there are still open items, stop. Return the exit code: `0` everything is done, `1` at least one failure in this run, `3` stopped because of the budget (a failure is more important). Two items with the same key are handled only once.", `def run_job(items, key, handle, store, budget):
    for item in items:
        handle(item)
    return 0`, `seen = []
def handle(x):
    seen.append(x)
    if x == "bad": raise ValueError(x)
store = {}
assert run_job(["a", "b", "c"], str, handle, store, 2) == 3 and seen == ["a", "b"]
assert run_job(["a", "b", "c"], str, handle, store, 2) == 0 and seen == ["a", "b", "c"]
assert run_job(["a", "b", "c"], str, handle, store, 0) == 0, "nothing to do, no budget needed"
seen.clear(); store = {}
assert run_job(["a", "bad", "c"], str, handle, store, 9) == 1 and seen == ["a", "bad", "c"] and set(store) == {"a", "c"}
assert run_job(["a", "bad", "c"], str, lambda x: seen.append(x), store, 1) == 0 and seen[-1] == "bad", "repeats only the failed one"
seen.clear()
assert run_job(["A", "a", "b"], str.lower, handle, {}, 9) == 0 and seen == ["A", "b"]
assert run_job(["bad", "x"], str, handle, {}, 1) == 1, "the failure counts more"
assert run_job(["a"], str, handle, {}, 1) == 0, "budget exactly used up"`, `def run_job(items, key, handle, store, budget):
    failed = False
    for item in items:
        name = key(item)
        if name in store:
            continue
        if budget <= 0:
            return 1 if failed else 3
        budget -= 1
        try:
            handle(item)
        except Exception:
            failed = True
        else:
            store[name] = "done"
    return 1 if failed else 0`],
  ["c", "A queue with a visibility timeout", "Write `class Queue(visibility)`. `put(body)`; `get(now)` returns `(id, body, attempt)` of the oldest visible message or `None`, and hides it until `now + visibility`; `ack(id)` removes it and returns whether it was still there; `release(id)` makes it visible at once (for a polite end). A message that was not confirmed becomes visible again at `now >= until`, at its **old place** in the order, and `attempt` rises by one with each `get`, beginning with 1. `size()` counts all unconfirmed messages.", `from collections import deque

class Queue:
    def __init__(self, visibility):
        self.items = deque()

    def put(self, body):
        self.items.append(body)

    def get(self, now):
        return self.items.popleft() if self.items else None

    def ack(self, id): ...

    def release(self, id): ...

    def size(self):
        return len(self.items)`, `q = Queue(60)
q.put("a"); q.put("b"); q.put("a")
one = q.get(0); assert one[1:] == ("a", 1)
two = q.get(1); assert two[1:] == ("b", 1) and one[0] != two[0]
assert q.size() == 3 and q.ack(two[0]) is True and q.ack(two[0]) is False and q.size() == 2
assert q.get(59)[1:] == ("a", 1), "the third message, a different one"
assert q.get(59.5) is None
again = q.get(60); assert again == (one[0], "a", 2), "visible again after 60 s"
q.release(again[0]); assert q.get(61) == (one[0], "a", 3), "released: at once"
assert q.ack(one[0]) and q.size() == 1 and q.get(70) is None and q.get(119)[2] == 2
q2 = Queue(10); q2.put(1); q2.put(2); q2.get(0)
assert q2.get(10)[1] == 1, "the old place in the order"
assert Queue(5).get(0) is None; q2.release(999); assert q2.size() == 2`, `from itertools import count

class Queue:
    def __init__(self, visibility):
        self.visibility, self.items, self.ids = visibility, {}, count(1)

    def put(self, body):
        self.items[next(self.ids)] = [body, 0, float("-inf")]

    def get(self, now):
        for id, item in self.items.items():
            if item[2] <= now:
                item[1] += 1
                item[2] = now + self.visibility
                return id, item[0], item[1]
        return None

    def ack(self, id):
        return self.items.pop(id, None) is not None

    def release(self, id):
        if id in self.items:
            self.items[id][2] = float("-inf")

    def size(self):
        return len(self.items)`],
  ["c", "Reconcile", "Write `plan(wanted, actual)`. Both are dicts from the name to a spec (any dict). Return a list of actions which leads from the actual to the wanted state: `(\"delete\", name)` for what is no longer wanted, `(\"create\", name, spec)`, and `(\"update\", name, changes)` with only those keys that differ; a key that disappears gets the value `None` in `changes`. Names in `actual` whose spec contains `\"owner\"` with another value than `\"us\"` belong to others and are **never** touched, not even if we want the same name (then `(\"conflict\", name)`). Compare without the key `owner`. Order: conflicts, deletes, creates, updates, each sorted by name. Change neither dict. If both agree the list is empty.", `def plan(wanted, actual):
    actions = [("delete", name) for name in actual]
    return actions + [("create", name, spec) for name, spec in wanted.items()]`, `import copy
wanted = {"web": {"image": "v2", "n": 3}, "new": {"image": "v1"}, "db": {"image": "pg"}, "same": {"n": 1}}
actual = {"web": {"image": "v1", "n": 3, "cpu": 1, "owner": "us"}, "old": {"n": 1, "owner": "us"}, "older": {"n": 1},
          "db": {"image": "x", "owner": "team-b"}, "foreign": {"owner": "team-b"}, "same": {"n": 1, "owner": "us"}}
before = copy.deepcopy((wanted, actual))
assert plan(wanted, actual) == [("conflict", "db"), ("delete", "old"), ("delete", "older"), ("create", "new", {"image": "v1"}),
                                ("update", "web", {"image": "v2", "cpu": None})], plan(wanted, actual)
assert (wanted, actual) == before
assert plan({}, {}) == [] and plan({"a": {"n": 1}}, {"a": {"n": 1}}) == []
def apply(actual, actions):
    actual = copy.deepcopy(actual)
    for kind, name, *rest in actions:
        if kind == "delete": del actual[name]
        elif kind == "create": actual[name] = dict(rest[0])
        elif kind == "update":
            for k, v in rest[0].items():
                if v is None: del actual[name][k]
                else: actual[name][k] = v
    return actual
assert plan(wanted, apply(actual, plan(wanted, actual))) == [("conflict", "db")], "the second round has nothing left to do"
assert [a[1] for a in plan({"b": {}, "a": {}}, {"d": {}, "c": {}})] == ["c", "d", "a", "b"]`, `def _bare(spec):
    return {k: v for k, v in spec.items() if k != "owner"}

def plan(wanted, actual):
    foreign = {name for name, spec in actual.items() if spec.get("owner", "us") != "us"}
    conflicts = [("conflict", name) for name in sorted(foreign & wanted.keys())]
    deletes = [("delete", name) for name in sorted(actual.keys() - wanted.keys() - foreign)]
    creates = [("create", name, dict(wanted[name])) for name in sorted(wanted.keys() - actual.keys())]
    updates = []
    for name in sorted((wanted.keys() & actual.keys()) - foreign):
        new, old = _bare(wanted[name]), _bare(actual[name])
        changes = {k: v for k, v in new.items() if k not in old or old[k] != v}
        changes |= {k: None for k in old if k not in new}
        if changes:
            updates.append(("update", name, changes))
    return conflicts + deletes + creates + updates`],
],
/* == end kubernetes-jobs-workers == */
};
