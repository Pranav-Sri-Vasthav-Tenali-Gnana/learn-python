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
};
