import { lesson } from '../mk.js';

export default {
/* == python-docker-images == */
'python-docker-images': lesson({
  min: 36,
  learn: ["Say what a layer is and why deleting later saves nothing","Order a Dockerfile so that a code change is built in seconds","Choose a base image: full, slim, Alpine or distroless","Separate building and running with a multi-stage build","Use uv in a Dockerfile","Keep secrets, root rights and surprises out of the image"],
  met: ["Input", "Operation", "Result"],
  boxes: [["file","The Dockerfile","doc","the recipe"],["layer","The layer","layers","files of one step"],["cache","The cache","clock","what need not be built again"],["img","The image","server","what runs everywhere"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "1.4 gigabytes", h: "Why does a small service need so much?", 
      p: ["A bike rental company runs a Python service with 3,000 lines of code. Its first Dockerfile has five lines and works: `FROM python:3.14`, copy everything, `pip install`, start. The image has 1.4 GB. After each change of a single line the build takes six minutes, because all packages are installed again. Sending it to the registry takes three more, and a new server needs two minutes before the first request, since it has to load the image.",
          "The security scanner then reports 312 known weaknesses, most of them in programs the service never uses: a C compiler, Git, Perl, header files. And a colleague finds the password of the private package index in the image, although it was deleted in the next line. All of these are the same misunderstanding: the Dockerfile was read as a script for one computer. In truth each line leaves a **layer**, and what lies in a layer stays there. Whoever knows this gets 160 MB, eight seconds and no password."],
      c: ["key","An image is no small computer but a pile of layers. Size, build time and secrets follow from that."], on: ["img"], o: {"mem":{"l":"1.4 gigabytes","c":["FROM python:3.14, COPY . ., pip install","one changed line of code","1.4 GB, 6 minutes, 312 warnings"],"hl":[2]}},
      f: [["img","mem","good","one changed line of code"]], note: "goal: 160 MB · 8 s after a code change · no compiler, no secret", m: ["FROM python:3.14, COPY . ., pip install","one changed line of code","1.4 GB, 6 minutes, 312 warnings"] },
    { tag: "THEORY", n: "Layers", h: "What does one line of the Dockerfile leave behind?", 
      p: ["`FROM` takes over the layers of another image. Each `RUN`, `COPY` and `ADD` then produces a new layer: an archive with the files that were added or changed in this step. `ENV`, `WORKDIR`, `USER` and `CMD` change only the description of the image and take no space. At the start the layers are laid on top of each other, and the container sees the topmost version of each file. For its own changes it gets a thin writable layer, which disappears with the container.",
          "A layer is never changed afterwards. If you delete a file in a later step, the new layer only contains a mark, a *whiteout*: this file is not to be seen any more. The bytes still lie further down and are transferred each time. So `RUN apt-get install gcc` and later `RUN apt-get remove gcc` makes the image **larger** and not smaller. Whatever is to disappear has to disappear in the same `RUN`, or, better, never get into the final image at all."],
      c: ["key","Every RUN and COPY is a layer for ever. Deleting later hides, it does not remove."], on: ["layer"], o: {"mem":{"l":"Layers","c":["layer 3: + gcc 180 MB","layer 5: delete gcc","image still contains the 180 MB"],"hl":[2]}},
      f: [["layer","mem","good","layer 5: delete gcc"]], note: "RUN apt-get update && apt-get install -y gcc && … && apt-get purge -y gcc   # one layer", m: ["layer 3: + gcc 180 MB","layer 5: delete gcc","image still contains the 180 MB"], hub: [["docker","dockerfile-basics"]] },
    { tag: "THEORY", n: "The build cache", h: "Which steps are done again?", 
      p: ["For each step Docker calculates a key: the key of the step before, the text of the instruction, and for `COPY` the content of the copied files. If a layer with this key exists already, it is taken over. As soon as **one** step does not fit, all the steps after it are built anew, since each key contains the one before. This is the whole rule, and from it follows the right order: what changes seldom goes to the top, what changes often to the bottom.",
          "With Python that means: first copy only `pyproject.toml` and the lock file, install the packages, and copy the code **after** that. Then a changed line of code only touches the last small layer, and the 200 MB of packages stay as they are, in the build, in the registry and on each server. For `RUN` Docker looks only at the text and not at the result: `RUN apt-get update` alone in a line can be months old. Therefore write it together with `apt-get install` in one step."],
      c: ["key","One changed step rebuilds everything below it. Lock file first, code last."], on: ["cache"], o: {"mem":{"l":"The build cache","c":["COPY . . before pip install","a changed comment in app.py","all packages again: 6 minutes"],"hl":[2]}},
      f: [["cache","mem","good","a changed comment in app.py"]], note: "COPY pyproject.toml uv.lock ./  →  RUN uv sync …  →  COPY src ./src", m: ["COPY . . before pip install","a changed comment in app.py","all packages again: 6 minutes"] },
    { tag: "CONCEPT", n: "The base image", h: "Which Python do you take?", 
      p: ["`python:3.14` contains Debian with compilers and many libraries, about 1 GB unpacked; it is meant for building. **`python:3.14-slim`** is the same Debian and the same Python without these extras, some 120 MB, and is the right choice for almost every service. `python:3.14-alpine` is smaller still, some 50 MB, but it uses another C library, which is the subject of the next step. *Distroless* images have not even a shell. Write the name of the Debian version as well, `3.14-slim-trixie`, or else the system changes under you some day.",
          "Two more ways: `debian:trixie-slim` with a Python that uv has downloaded, or a hardened image from Chainguard or Docker, in which known weaknesses are repaired quickly. Do not compare the sizes in the wrong place. If ten services use the same base, each server loads it only once, so the size of *your* layers counts more. And measure before you choose: with the packages for numbers, NumPy, SciPy and pandas, 250 MB come from the packages, and a base that is 70 MB smaller hardly matters."],
      c: ["key","`python:3.14-slim-trixie` is the normal case: small, Debian, all wheels fit."], on: ["img"], o: {"mem":{"l":"The base image","c":["python:3.14 → -slim","without compiler, Git, headers","about 1 GB → about 120 MB"],"hl":[2]}},
      f: [["img","mem","good","without compiler, Git, headers"]], note: "FROM python:3.14-slim-trixie", m: ["python:3.14 → -slim","without compiler, Git, headers","about 1 GB → about 120 MB"],
      table: [["base","size, about","for what"],["python:3.14","1 GB","building, with compiler"],["python:3.14-slim","120 MB","the normal case"],["python:3.14-alpine","50 MB","small tools without C packages"],["distroless python3","50 MB","no shell, no pip: only as the last stage"]] },
    { tag: "PROBLEM", n: "Alpine", h: "Why is the smallest one often the slowest?", 
      p: ["Python packages with C code come as **wheels**, ready-made files for one system. A wheel for ordinary Linux is called `manylinux` and was built against the C library *glibc*. Alpine uses *musl*, and these wheels do not fit there. Many projects now also publish `musllinux` wheels, but not all. If one is missing, pip takes the source and tries to compile it. That needs gcc, header files and twenty minutes, and in the end the image is larger than the slim one.",
          "Then there are fine differences while running: a smaller stack for threads, other behaviour with DNS names, sometimes a slower memory allocator for programs that create many small objects, and debugging tools that expect glibc. Nobody thanks you for the 70 MB saved when a query fails only in production. Alpine is good for a small tool in pure Python. If you do use it, test there as well, and force wheels with `--only-binary :all:`, then a missing one becomes a clear error at build time instead of twenty minutes of compiling."],
      c: ["warn","Alpine means musl: another C library, other wheels. Saved megabytes against lost hours."], bad: ["img"], o: {"mem":{"l":"Alpine","c":["a package without a musllinux wheel","pip compiles from source","needs gcc, 20 minutes, larger image"],"hl":[2]}},
      f: [["img","mem","bad","pip compiles from source"]], note: "manylinux_2_28_x86_64  ≠  musllinux_1_2_x86_64", m: ["a package without a musllinux wheel","pip compiles from source","needs gcc, 20 minutes, larger image"] },
    { tag: "SOLUTION", n: "Multi-stage", h: "How do you leave the workshop behind?", 
      p: ["For building you need tools that have no business in operation. So use two images in one Dockerfile. The first stage, `FROM python:3.14-slim-trixie AS build`, installs compiler, uv and header files and creates a complete virtual environment in `/app/.venv`. The second stage begins afresh with a clean base and fetches only the result: `COPY --from=build /app/.venv /app/.venv`. Everything else of the first stage, including its layers, does not get into the final image at all.",
          "Two conditions. The path has to be **the same** in both stages, because the scripts in `.venv/bin` contain the absolute path of the Python in their first line. And both stages need the same Python version and the same system, or else a compiled package does not find its library. Libraries that a package needs while *running*, such as `libpq5` for a psycopg you compiled yourself, must be installed in the second stage too, without the `-dev` package. A third stage for tests costs nothing: `docker build --target test .` builds only up to there."],
      c: ["key","Build in the first stage, copy only .venv and code into the second. Same path, same Python."], on: ["file"], o: {"mem":{"l":"Multi-stage","c":["stage 1: gcc, uv, cache = 900 MB","COPY --from=build /app/.venv","stage 2: slim + 40 MB"],"hl":[2]}},
      f: [["file","mem","good","COPY --from=build /app/.venv"]], note: "COPY --from=build /app /app", m: ["stage 1: gcc, uv, cache = 900 MB","COPY --from=build /app/.venv","stage 2: slim + 40 MB"], hub: [["docker","multi-stage"],["fast","docker-fastapi"]] },
    { tag: "CONCEPT", n: "uv in Docker", h: "How do packages get in quickly?", 
      p: ["uv comes as a single program, and you copy it from its own image: `COPY --from=ghcr.io/astral-sh/uv:0.9 /uv /bin/`, with a fixed version. Then `uv sync` in two steps: first `--locked --no-dev --no-install-project`, for which only the lock file is needed, so this layer remains until the packages change. After the code has been copied, `uv sync --locked --no-dev --no-editable` installs your own project. `--locked` stops with an error if the lock file does not fit `pyproject.toml`.",
          "Three variables belong to it. `UV_LINK_MODE=copy`, since the cache lies on another file system and links would fail there with a warning. `UV_COMPILE_BYTECODE=1` writes the `.pyc` files while building, so the first start is faster. `UV_PYTHON_DOWNLOADS=0` makes it use the Python of the image and not fetch another one. With a **cache mount**, `RUN --mount=type=cache,target=/root/.cache/uv`, the downloads remain between builds without ever getting into a layer. The same works with pip and `/root/.cache/pip`."],
      c: ["key","Packages first with --no-install-project, the project after it. The download cache is a mount, not a layer."], on: ["file"], o: {"mem":{"l":"uv in Docker","c":["one package added to the lock file","layer is new, but the cache mount is full","3 s instead of 90 s"],"hl":[2]}},
      f: [["file","mem","good","layer is new, but the cache mount is full"]], note: "RUN --mount=type=cache,target=/root/.cache/uv uv sync --locked --no-dev --no-install-project", m: ["one package added to the lock file","layer is new, but the cache mount is full","3 s instead of 90 s"] },
    { tag: "PROBLEM", n: "Secrets", h: "Why is the password still in there?", 
      p: ["`COPY . .` copies **everything**: `.env` with the passwords of your laptop, the `.git` folder with the whole history, `.venv` with packages for Windows, test data with real customers. The remedy is a `.dockerignore`, best the wrong way round: first forbid all with `*`, then allow single things, `!src`, `!pyproject.toml`, `!uv.lock`. This makes builds faster as well, as less is sent to the builder, and a changed README no longer spoils the cache.",
          "Passwords that are needed *while building* are the second case, for example for a private package index. `ARG TOKEN` and `ENV TOKEN` stand in the description of the image, and `docker history` shows them to anyone. A file that was copied and deleted later lies in its layer. The right way is a **secret mount**: `RUN --mount=type=secret,id=index_token …` shows the file only during this one step and never stores it. Passwords for running do not belong into the image anyway; the platform hands them in at the start. If one got in, replace it."],
      c: ["warn","What was copied once stays in a layer. Allow single files, and use secret mounts for building."], bad: ["layer"], o: {"mem":{"l":"Secrets","c":["COPY .netrc … then RUN rm .netrc","whiteout in the next layer","docker save shows the file"],"hl":[2]}},
      f: [["layer","mem","bad","whiteout in the next layer"]], note: "RUN --mount=type=secret,id=index_token,env=UV_INDEX_PRIVATE_PASSWORD uv sync --locked", m: ["COPY .netrc … then RUN rm .netrc","whiteout in the next layer","docker save shows the file"] },
    { tag: "CONCEPT", n: "Less rights", h: "Who runs in the container?", 
      p: ["Without another instruction the program runs as **root**. That root is locked in, but if a gap in the kernel or a mounted folder lets somebody out, they are root outside as well. Two lines are enough: `RUN useradd --system --uid 10001 app` and, at the end, `USER 10001`. Take the *number*, because Kubernetes can check only a number with `runAsNonRoot`. The code belongs to root and is only readable, so that an attacker cannot change it. A port below 1024 is not necessary: listen on 8000.",
          "A step further goes **distroless**: `gcr.io/distroless/python3-debian13:nonroot` contains Debian’s Python 3.13 and nothing else, no shell, no package manager. An attacker finds no tools, and the scanner almost nothing to report. The price: you are bound to the Python version of Debian, and `docker exec … sh` does not work. For searching errors there is the tag `:debug` or `kubectl debug`, which puts a second container beside it. For many teams slim with an ordinary user is the sensible middle."],
      c: ["key","USER with a number, code only readable. Distroless if nobody needs a shell."], on: ["img"], o: {"mem":{"l":"Less rights","c":["attacker can run a command","slim: shell, apt, pip","distroless: nothing to go on with"],"hl":[2]}},
      f: [["img","mem","good","slim: shell, apt, pip"]], note: "USER 10001:10001", m: ["attacker can run a command","slim: shell, apt, pip","distroless: nothing to go on with"] },
    { tag: "CONCEPT", n: "The small settings", h: "What does Python need in a container?", 
      p: ["`PYTHONUNBUFFERED=1` writes each line to stdout at once; without it, lines wait in a buffer, and after a crash the last and most important ones are missing. `PYTHONDONTWRITEBYTECODE=1` is found in many templates. It prevents `.pyc` files, which makes sense only if they were written during the build; otherwise each start compiles everything anew. `PATH=\"/app/.venv/bin:$PATH\"` replaces `activate`, which would only be valid for one `RUN`. And `WORKDIR /app` creates the folder and changes into it.",
          "For the start there are two spellings. `CMD [\"uvicorn\", \"rides.app:app\", \"--host\", \"0.0.0.0\"]` in square brackets starts the program **directly**. `CMD uvicorn rides.app:app` without brackets starts a shell, which starts the program, and this shell does not pass on the stop signal. Why this costs you bookings is shown in the next lesson. Also `--host 0.0.0.0` is needed, for on 127.0.0.1 the server is reachable only within the container, the most frequent reason for “works on my machine, but not in Docker”."],
      c: ["key","Unbuffered output, bytecode at build time, .venv in PATH, CMD in square brackets, 0.0.0.0."], on: ["file"], o: {"mem":{"l":"The small settings","c":["CMD uvicorn app:app","/bin/sh -c \"uvicorn app:app\"","the stop signal reaches the shell, not Python"],"hl":[2]}},
      f: [["file","mem","good","/bin/sh -c \"uvicorn app:app\""]], note: "ENV PYTHONUNBUFFERED=1 PATH=\"/app/.venv/bin:$PATH\"", m: ["CMD uvicorn app:app","/bin/sh -c \"uvicorn app:app\"","the stop signal reaches the shell, not Python"] },
    { tag: "CONCEPT", n: "The same tomorrow", h: "Is the image the same when you build it again?", 
      p: ["Not by itself. `python:3.14-slim` is a *name* that points to something else next week. That is good for security patches and bad if you search for an error. A **digest** is fixed: `python:3.14-slim-trixie@sha256:…` always means exactly these bytes. With the lock file of uv, which contains the hash of each package, the most important parts are nailed down. A bot such as Renovate or Dependabot changes digest and lock file by a pull request, so that each update passes through your tests.",
          "Fixed must not mean old. Build the image anew at least once a week, even if the code has not changed, since the base gets its repairs only in this way. Mark each image with the hash of its commit and never use `latest` in operation, or else nobody knows what is running, and there is nothing to go back to. And build **once**: the same image goes to testing and then to production, with other settings from outside. Whoever builds again for production has tested something else."],
      c: ["key","Digest and lock file fix it, a bot keeps it fresh. Build once, carry the same image through all stages."], on: ["cache"], o: {"mem":{"l":"The same tomorrow","c":["python:3.14-slim today and in a month","the same name, other bytes","“but nothing was changed”"],"hl":[2]}},
      f: [["cache","mem","good","the same name, other bytes"]], note: "FROM python:3.14-slim-trixie@sha256:…", m: ["python:3.14-slim today and in a month","the same name, other bytes","“but nothing was changed”"] },
    { tag: "TRADE-OFF", n: "How small?", h: "When do you stop optimising?", 
      p: ["Look first where the megabytes are: `docker history rides` shows the size of each layer, and the program *dive* the files in it. In Python images it is nearly always the packages. Do you really need pandas for one CSV file? PyTorch for a service without a graphics card needs the CPU variant, which saves several gigabytes. Development tools do not belong in there: `--no-dev`. After that, the base image and the compiler. The last ten megabytes are not worth an afternoon.",
          "What small images bring: a quicker start on a new server, which counts when you scale up suddenly, less transfer, fewer programs with weaknesses. What they cost: tools you miss at night. Let a scanner such as Trivy or Grype run in the pipeline and stop only for serious weaknesses for which a repair *exists*; otherwise nobody looks at it after a week. If your laptop has an ARM processor and the server does not, build for both: `docker buildx build --platform linux/amd64,linux/arm64`."],
      c: ["key","Measure first, then packages, then the base. Stop when the start is quick enough."], on: ["img"], o: {"mem":{"l":"How small?","c":["docker history rides","packages 210 MB, base 120 MB, code 2 MB","look at the packages first"],"hl":[2]}},
      f: [["img","mem","good","packages 210 MB, base 120 MB, code 2 MB"]], note: "docker history --no-trunc rides:4f2a91c", m: ["docker history rides","packages 210 MB, base 120 MB, code 2 MB","look at the packages first"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["Each line is a layer, and nothing in it disappears again. Order by how often things change: base, system packages, Python packages, code. Take slim, and Alpine only with good reason. Build in one stage, and copy the finished `.venv` into a second one. uv with lock file, cache mount and bytecode. A `.dockerignore` that allows single files, secret mounts for the build. An ordinary user with a number, output without a buffer, CMD in brackets. Digest instead of `latest`, one image for all stages.",
          "The bike rental company needed an afternoon. The image went from 1.4 GB to 165 MB, a changed line is built and sent in eight seconds, and of 312 warnings nine are left. The password was replaced. Then came the first deployment with the new image, and support got calls: each time a new version goes live, about twenty rides are not ended properly, and customers go on paying. The image is fine. What is wrong is how the program *stops*. That is the next lesson."],
      c: ["key","Layers, order, slim, two stages, no secrets, no root, one image for all."], on: ["img"], o: {"mem":{"l":"The rules","c":["1.4 GB, 6 minutes, 312 warnings","order + slim + two stages + .dockerignore","165 MB, 8 s, 9 warnings"],"hl":[2]}},
      f: [["img","mem","good","order + slim + two stages + .dockerignore"]], note: "base → packages → code · build → run", m: ["1.4 GB, 6 minutes, 312 warnings","order + slim + two stages + .dockerignore","165 MB, 8 s, 9 warnings"] },
  ],
  code: { title: 'PYTHON', name: "layer_cache.py", src: `import hashlib

def key(*parts): return hashlib.sha256("|".join(parts).encode()).hexdigest()[:8]

COST = {"apt": 40, "packages": 300, "copy": 1, "project": 6}                 # seconds

def build(dockerfile, files, cache):
    """Like Docker: the key of a step contains the step before, the text, and the copied content."""
    seconds, last, log = 0, "base", []
    for text, copied, kind in dockerfile:
        last = key(last, text, *(f"{name}={files[name]}" for name in copied))
        if last in cache: log.append("cached")
        else: cache.add(last); seconds += COST[kind]; log.append(f"{COST[kind]} s")
    return seconds, log

EVERYTHING = ["pyproject.toml", "uv.lock", "src", "README.md"]
naive = [("COPY . .", EVERYTHING, "copy"), ("RUN pip install .", [], "packages")]
good = [("RUN apt-get …", [], "apt"),
        ("COPY pyproject.toml uv.lock ./", ["pyproject.toml", "uv.lock"], "copy"),
        ("RUN uv sync --no-install-project", [], "packages"),
        ("COPY src ./src", ["src"], "copy"),
        ("RUN uv sync", [], "project")]

for name, dockerfile in ("naive", naive), ("good", good):
    files, cache = dict.fromkeys(EVERYTHING, "v1"), set()
    print(name)
    for what, change in [("first build", {}), ("nothing changed", {}), ("README changed", {"README.md": "v2"}),
                         ("code changed", {"src": "v2"}), ("package added", {"uv.lock": "v2"}), ("code as before", {"src": "v1", "uv.lock": "v1"})]:
        files |= change
        seconds, log = build(dockerfile, files, cache)
        print(f"  {what:16} {seconds:4} s   {log}")`, out: `naive
  first build       301 s   ['1 s', '300 s']
  nothing changed     0 s   ['cached', 'cached']
  README changed    301 s   ['1 s', '300 s']
  code changed      301 s   ['1 s', '300 s']
  package added     301 s   ['1 s', '300 s']
  code as before      0 s   ['cached', 'cached']
good
  first build       348 s   ['40 s', '1 s', '300 s', '1 s', '6 s']
  nothing changed     0 s   ['cached', 'cached', 'cached', 'cached', 'cached']
  README changed      0 s   ['cached', 'cached', 'cached', 'cached', 'cached']
  code changed        7 s   ['cached', 'cached', 'cached', '1 s', '6 s']
  package added     308 s   ['cached', '1 s', '300 s', '1 s', '6 s']
  code as before      0 s   ['cached', 'cached', 'cached', 'cached', 'cached']
` },
  codes: [{ title: 'PYTHON', name: "whiteout.py", src: `GONE = object()                                                     # the mark “not to be seen any more”

class Image:
    def __init__(self): self.layers = []
    def run(self, name, add=(), delete=()):
        self.layers.append((name, dict(add) | dict.fromkeys(delete, GONE))); return self
    def files(self):                                               # what the container sees: the topmost version wins
        view = {}
        for _, layer in self.layers: view |= layer
        return {path: v for path, v in view.items() if v is not GONE}
    def size(self): return sum(mb for _, layer in self.layers for mb in layer.values() if mb is not GONE)
    def search(self, path): return [name for name, layer in self.layers if layer.get(path, GONE) is not GONE]

base = {"python": 120}
separate = (Image().run("FROM", base).run("apt install gcc", {"gcc": 180}).run("COPY .netrc", {".netrc": 0})
            .run("pip install", {"packages": 40}).run("rm", delete=["gcc", ".netrc"]))
print("deleted later:  sees", sorted(separate.files()), " size", separate.size(), "MB")
print("                .netrc still lies in the layer", separate.search(".netrc"))

one_step = Image().run("FROM", base).run("install, build and purge gcc", {"packages": 40})
print("in one RUN:     sees", sorted(one_step.files()), " size", one_step.size(), "MB")

build = Image().run("FROM", base).run("apt install gcc", {"gcc": 180}).run("secret + uv sync", {"packages": 40, "cache": 90})
final = Image().run("FROM", base).run("COPY --from=build", {"packages": build.files()["packages"]})
print("two stages:     sees", sorted(final.files()), " size", final.size(), "MB,  build stage", build.size(), "MB stays behind")`, out: `deleted later:  sees ['packages', 'python']  size 340 MB
                .netrc still lies in the layer ['COPY .netrc']
in one RUN:     sees ['packages', 'python']  size 160 MB
two stages:     sees ['packages', 'python']  size 160 MB,  build stage 430 MB stays behind
` }, { title: 'PYTHON', name: "check_dockerfile.py", src: `import re

def instructions(text):
    text = re.sub(r"\\\\\\n", " ", re.sub(r"^\\s*#.*\\n", "", text, flags=re.M))
    return [(line.split(None, 1)[0].upper(), line.split(None, 1)[1].strip()) for line in text.splitlines() if line.strip()]

def check(text):
    steps, found, user, copied_all = instructions(text), [], None, False
    for name, rest in steps:
        if name == "FROM":
            user, copied_all, image = None, False, rest.split()[0]
            if "@sha256:" not in image and (":" not in image or image.endswith(":latest")): found.append(f"{image}: no version")
        if name == "USER": user = rest
        if name == "COPY" and "--from" not in rest and rest.split()[0] == ".": copied_all = True
        if name == "RUN" and re.search(r"(pip install|uv sync)", rest) and copied_all: found.append("packages after COPY . .: no cache for them")
        if name == "RUN" and "apt-get install" in rest and "apt-get update" not in rest: found.append("apt-get install without update in the same step")
        if name in ("ARG", "ENV") and re.search(r"(?i)token|password|secret", rest): found.append(f"{name} {rest.split('=')[0].split()[0]}: visible in docker history")
        if name == "CMD" and not rest.startswith("["): found.append("CMD without brackets: a shell gets the signals")
    if user in (None, "root", "0"): found.append("runs as root")
    elif not user.split(":")[0].isdigit(): found.append("USER is a name, runAsNonRoot needs a number")
    return found

FIRST = """
FROM python
ARG INDEX_TOKEN
COPY . .
RUN apt-get install -y gcc
RUN pip install .
CMD uvicorn rides.app:app
"""
BETTER = """
FROM python:3.14-slim-trixie AS build
COPY pyproject.toml uv.lock ./
RUN --mount=type=secret,id=index_token \\\\
    uv sync --locked --no-dev --no-install-project
COPY src ./src
RUN uv sync --locked --no-dev --no-editable
FROM python:3.14-slim-trixie
COPY --from=build /app/.venv /app/.venv
USER 10001
CMD ["uvicorn", "rides.app:app", "--host", "0.0.0.0"]
"""
for name, text in ("first", FIRST), ("better", BETTER): print(name, *check(text) or ["nothing found"], sep="\\n   ")`, out: `first
   python: no version
   ARG INDEX_TOKEN: visible in docker history
   apt-get install without update in the same step
   packages after COPY . .: no cache for them
   CMD without brackets: a shell gets the signals
   runs as root
better
   nothing found
` }, { title: 'PYTHON', name: "Dockerfile", norun: true, src: `# syntax=docker/dockerfile:1
FROM python:3.14-slim-trixie AS build
COPY --from=ghcr.io/astral-sh/uv:0.9 /uv /bin/
ENV UV_LINK_MODE=copy UV_COMPILE_BYTECODE=1 UV_PYTHON_DOWNLOADS=0
WORKDIR /app
COPY pyproject.toml uv.lock ./
RUN --mount=type=cache,target=/root/.cache/uv \\
    --mount=type=secret,id=index_token,env=UV_INDEX_PRIVATE_PASSWORD \\
    uv sync --locked --no-dev --no-install-project
COPY src ./src
RUN --mount=type=cache,target=/root/.cache/uv uv sync --locked --no-dev --no-editable

FROM build AS test
RUN --mount=type=cache,target=/root/.cache/uv uv sync --locked
COPY tests ./tests
RUN /app/.venv/bin/pytest -q

FROM python:3.14-slim-trixie
RUN useradd --system --uid 10001 app
WORKDIR /app
COPY --from=build /app/.venv /app/.venv
ENV PATH="/app/.venv/bin:$PATH" PYTHONUNBUFFERED=1
USER 10001
EXPOSE 8000
CMD ["uvicorn", "rides.app:app", "--host", "0.0.0.0", "--port", "8000"]

# .dockerignore:   *   !src   !tests   !pyproject.toml   !uv.lock   !README.md   **/__pycache__
# build:  docker build --secret id=index_token,env=INDEX_TOKEN -t registry.example/rides:$(git rev-parse --short HEAD) .
# look:   docker history rides:4f2a91c` }],
  quiz: [["You install gcc in one RUN and remove it in the next. What happens to the size?",["It is as before the installation","gcc still counts, it is only hidden","The image is rebuilt without gcc"],1,"A layer never changes afterwards. Use one RUN or two stages."],["Why is the lock file copied before the code?",["So a changed line of code does not install all packages again","Docker demands it","For security"],0,"One changed step rebuilds everything after it."],["How do you hand over a password that is needed only while building?",["ARG","COPY and delete later","RUN --mount=type=secret"],2,"It is visible during this one step only and is never stored in a layer."]],
  cheat: ["Each `RUN`/`COPY` = one layer, for ever. Deleting later only hides.","Order: base → apt → `pyproject.toml` + lock → packages → code. One new step rebuilds all below it.","`python:3.14-slim-trixie` is the normal case. Alpine = musl = other wheels.","Two stages: `COPY --from=build /app/.venv /app/.venv`, same path, same Python.","uv: `--locked --no-dev --no-install-project`, then code, then `--no-editable`; cache mount.","`.dockerignore`: `*`, then allow. Secrets: `RUN --mount=type=secret`, never `ARG` or `COPY`.","`USER 10001`, `PYTHONUNBUFFERED=1`, `CMD [\"…\"]` in brackets, `--host 0.0.0.0`.","Digest + lock file + bot. Tag = commit hash, never `latest`. Build once for all stages."],
}),
/* == end python-docker-images == */
/* == python-in-containers == */
'python-in-containers': lesson({
  min: 36,
  learn: ["Explain what happens when a container is stopped","Say why process number 1 is special and how signals get lost","Let a Python service end without losing work","Find out how much CPU and memory you really have","Choose the number of workers in a container","Read exit codes 137 and 143"],
  met: ["Input", "Operation", "Result"],
  boxes: [["plat","The platform","server","starts and stops"],["pid","Process 1","gear","your program"],["work","The work","clock","rides that are open"],["lim","The limits","shield","CPU and memory"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Twenty rides", h: "Who pays for the bicycle in the cellar?", 
      p: ["The bike rental company puts a new version into operation four times a day. Each time about twenty customers complain: they locked their bicycle, but the ride goes on and costs money. In the log of the old container the entry `ride 812: end requested` is the last one. No error, no traceback, simply nothing more. Whoever tests on the laptop finds nothing, since there nobody stops the program in the middle of its work.",
          "At a deployment the platform starts the new version and stops the old one. For your program that is an ordinary event which happens every day, and not an accident: a server is being emptied, the load falls, a version is replaced. So a service needs not only a good start but also a good **end**. In addition the container has less than it seems: Python sees 64 processors although it may use only one, and it gets no warning before the memory runs out. This lesson is about both."],
      c: ["key","To be stopped is normal operation. Whoever does not deal with it loses work at every deployment."], on: ["work"], o: {"mem":{"l":"Twenty rides","c":["ride 812: end requested","the container is stopped","the end is never stored"],"hl":[2]}},
      f: [["work","mem","good","the container is stopped"]], note: "four deployments a day × 20 open rides = 80 complaints", m: ["ride 812: end requested","the container is stopped","the end is never stored"] },
    { tag: "THEORY", n: "The stop", h: "What exactly happens when it is stopped?", 
      p: ["The platform sends the signal **SIGTERM** to the first process in the container. It means: please finish. Then it waits, Docker 10 seconds, Kubernetes 30. If the process is still there afterwards, **SIGKILL** follows. This one cannot be caught, the kernel removes the process at once: no `finally`, no `atexit`, no closing of files. So all depends on what your program does in the time between the two.",
          "Without a handler, SIGTERM ends a Python process immediately, and `finally` blocks do not run then either, because no exception is raised. Only for SIGINT, that is Ctrl+C, does Python have a handler of its own, which raises `KeyboardInterrupt`. This explains why the end works on the laptop and not on the server: you press Ctrl+C, the platform sends SIGTERM. Web servers such as Uvicorn and Gunicorn install handlers for both. Your own worker does not, until you write it."],
      c: ["key","SIGTERM = please finish. After 10 or 30 seconds SIGKILL follows, which nobody survives."], on: ["plat"], o: {"mem":{"l":"The stop","c":["docker stop rides","SIGTERM … 10 s … SIGKILL","whatever is not stored by then is lost"],"hl":[2]}},
      f: [["plat","mem","good","SIGTERM … 10 s … SIGKILL"]], note: "signal.signal(signal.SIGTERM, handler)", m: ["docker stop rides","SIGTERM … 10 s … SIGKILL","whatever is not stored by then is lost"] },
    { tag: "PROBLEM", n: "Process number 1", h: "Why does the signal not arrive at all?", 
      p: ["In the container your program has the process number **1**, and this one is special in Linux. For all others the default action applies when they have no handler: SIGTERM ends them. The kernel protects number 1 from that, because a normal system would fall down without it. So a signal without a handler is simply **ignored** there. A small Python script as process 1 therefore does not react to `docker stop`, waits ten seconds, and is then killed hard. If each stop takes exactly ten seconds, this is the reason.",
          "The second case is the shell. `CMD uvicorn rides.app:app` without brackets makes `/bin/sh` number 1 and Uvicorn its child. The signal goes to the shell, which does not pass it on, and your handler is never called. The same happens with a start script whose last line is `uvicorn …`; write `exec uvicorn …`, so that the program takes the place of the shell. And always write CMD in square brackets."],
      c: ["warn","PID 1 ignores signals without a handler, and a shell in between swallows them."], bad: ["pid"], o: {"mem":{"l":"Process number 1","c":["CMD uvicorn app:app","sh is PID 1, uvicorn PID 7","SIGTERM ends at the shell, SIGKILL after 10 s"],"hl":[2]}},
      f: [["pid","mem","bad","sh is PID 1, uvicorn PID 7"]], note: "CMD [\"uvicorn\", \"rides.app:app\"]   ·   entrypoint.sh: exec uvicorn rides.app:app", m: ["CMD uvicorn app:app","sh is PID 1, uvicorn PID 7","SIGTERM ends at the shell, SIGKILL after 10 s"], hub: [["java","jvm-in-containers"],["docker","container-lifecycle"]] },
    { tag: "CONCEPT", n: "A small init", h: "Do you need tini?", 
      p: ["Number 1 has a second duty. If a process ends whose parent is gone already, number 1 inherits it and has to fetch its exit code with `wait`. If it does not, an entry remains in the process table, a **zombie**. Python does not do that by itself for foreign children. If your service starts other programs, such as `ffmpeg` or a browser that has helpers of its own, hundreds of zombies may gather in a week, until no new process can be started.",
          "A tiny program solves both: **tini**. It is number 1, passes on every signal, and clears away zombies. `docker run --init` puts it in, or you install it in the image and write `ENTRYPOINT [\"tini\", \"--\"]`. A web service that starts no other programs does not need it if CMD is in brackets and the server treats the signals. Gunicorn as number 1 looks after its own workers. With several processes in one container tini is worth it always; better still is one process per container."],
      c: ["key","tini passes on signals and buries zombies. Useful when your service starts other programs."], on: ["pid"], o: {"mem":{"l":"A small init","c":["ffmpeg has started a helper, ffmpeg ends","the helper goes to PID 1","without wait(): a zombie"],"hl":[2]}},
      f: [["pid","mem","good","the helper goes to PID 1"]], note: "ENTRYPOINT [\"tini\", \"--\"]  CMD [\"python\", \"-m\", \"rides.worker\"]", m: ["ffmpeg has started a helper, ffmpeg ends","the helper goes to PID 1","without wait(): a zombie"] },
    { tag: "SOLUTION", n: "A good end", h: "What does the program do with the time?", 
      p: ["Four steps, always in this order. **First** accept nothing new: the server stops listening, the worker fetches no further message. **Second** finish what is running, but with a limit: `asyncio.wait(tasks, timeout=20)`. **Third** give back what does not get finished: put the job back into the queue, so that another worker does it. **Fourth** clean up: write out logs and spans, close the pool, leave with code 0. All together must be shorter than the time of the platform, 20 or 25 of 30 seconds.",
          "The handler itself does almost nothing. It may be called between any two instructions of your program, perhaps in the middle of a lock, so it only sets a flag or an event. In asyncio use `loop.add_signal_handler(signal.SIGTERM, stop.set)`; it runs as a normal callback within the loop. In a thread worker it is a `threading.Event`. A loop with `time.sleep(60)` would notice it too late; `stop.wait(60)` waits just as long, but wakes up at once."],
      c: ["key","Take nothing new → finish with a limit → give back the rest → clean up. The handler only sets an event."], on: ["work"], o: {"mem":{"l":"A good end","c":["SIGTERM with 3 open rides","2 finish within 20 s, 1 goes back into the queue","exit code 0, nothing lost"],"hl":[2]}},
      f: [["work","mem","good","2 finish within 20 s, 1 goes back into the queue"]], note: "loop.add_signal_handler(signal.SIGTERM, stop.set)", m: ["SIGTERM with 3 open rides","2 finish within 20 s, 1 goes back into the queue","exit code 0, nothing lost"] },
    { tag: "CONCEPT", n: "Web servers", h: "What do Uvicorn and Gunicorn do for you?", 
      p: ["Uvicorn handles SIGTERM: it stops accepting connections, waits for running requests, and then runs the end of your *lifespan* function, the part after `yield`. It waits without a limit, unless you set `--timeout-graceful-shutdown 20`; a single open WebSocket or a long download would otherwise hold everything up until SIGKILL. Gunicorn tells its workers to finish and waits for `--graceful-timeout`, 30 seconds by default. That is as long as the time of Kubernetes, so make it shorter.",
          "What no server knows are your background tasks. `BackgroundTasks` of FastAPI belong to the request and are waited for. A task that you started with `asyncio.create_task` is cancelled when the loop ends, in the middle of the work. This was the mistake with the bicycles: the end of the ride was answered with 202, and the storing ran in such a task. Put it into a queue that survives the process, or keep the tasks in a set and wait for them after the `yield`. A `TaskGroup` in the lifespan does this by itself."],
      c: ["key","The server waits for requests, not for your tasks. After `yield` in lifespan you have to wait for them."], on: ["plat"], o: {"mem":{"l":"Web servers","c":["create_task(store(ride)), then SIGTERM","the loop ends","CancelledError in the middle of storing"],"hl":[2]}},
      f: [["plat","mem","good","the loop ends"]], note: "uvicorn rides.app:app --timeout-graceful-shutdown 20", m: ["create_task(store(ride)), then SIGTERM","the loop ends","CancelledError in the middle of storing"] },
    { tag: "PROBLEM", n: "The last lines", h: "Why is the log empty after a crash?", 
      p: ["In a terminal Python writes each line at once. If stdout is a pipe, as in a container, it collects some 8 kilobytes first, because this is faster. When the process ends normally, the rest is written. When it is killed, by SIGKILL, by the memory limit or by a crash in a C library, the buffer is gone, and with it exactly the lines that would explain the death. In addition the lines seem to arrive in bursts, minutes after they were written.",
          "`PYTHONUNBUFFERED=1` or `python -u` writes each line immediately. The `logging` module is not affected: its `StreamHandler` calls `flush()` after each record and writes to stderr by default, so mostly only `print` is concerned. The price is small, a system call per line. For crashes in C code there is `PYTHONFAULTHANDLER=1`: on a segmentation fault Python writes the traceback of all threads before it dies. Both belong into the image as `ENV`."],
      c: ["warn","What lies in the buffer when the process is killed was never written."], bad: ["pid"], o: {"mem":{"l":"The last lines","c":["print(\"booked 812\"), then SIGKILL","8 KB buffer not full","the line is missing in the log"],"hl":[2]}},
      f: [["pid","mem","bad","8 KB buffer not full"]], note: "ENV PYTHONUNBUFFERED=1 PYTHONFAULTHANDLER=1", m: ["print(\"booked 812\"), then SIGKILL","8 KB buffer not full","the line is missing in the log"] },
    { tag: "THEORY", n: "How many CPUs?", h: "Why does Python believe it has 64?", 
      p: ["A container is not a small computer but a group of processes with limits, **cgroups**. A limit of *half a CPU* does not mean that the others are hidden. It says: 50 milliseconds of computing time in each period of 100, on all processors together. `os.cpu_count()` therefore goes on reporting the 64 of the server. `os.process_cpu_count()`, new in 3.13, knows which processors the process may use (*affinity*), but not the quota either. Python reads the cgroup nowhere.",
          "This has consequences, since many libraries take this number as a default: `ProcessPoolExecutor()` starts 64 processes, NumPy 64 threads, a build with `-j` 64 compilers. They share half a CPU and as many times the memory. So since 3.13 you can set it from outside: `PYTHON_CPU_COUNT=2` or `python -X cpu_count=2` changes what both functions return. For NumPy it is `OMP_NUM_THREADS`. The real limit stands in the file `/sys/fs/cgroup/cpu.max`, for example `50000 100000`."],
      c: ["key","cpu_count sees the server, not your quota. Set PYTHON_CPU_COUNT, or calculate from cpu.max."], on: ["lim"], o: {"mem":{"l":"How many CPUs?","c":["limit 0.5 CPU on a server with 64","os.cpu_count()","64, so 64 processes for half a CPU"],"hl":[2]}},
      f: [["lim","mem","good","os.cpu_count()"]], note: "PYTHON_CPU_COUNT=2 python -c \"import os; print(os.cpu_count())\"   # 2", m: ["limit 0.5 CPU on a server with 64","os.cpu_count()","64, so 64 processes for half a CPU"] },
    { tag: "PROBLEM", n: "Throttling", h: "Why is a service slow at 30 % CPU?", 
      p: ["The limit is counted in short periods. With one CPU you have 100 ms in each period of 100 ms. If four threads calculate at the same time, they have used up these 100 ms after 25, and then **everything** in the container stands still for the other 75 ms, the event loop and the answer to the health check as well. This is called *throttling*. In the picture of the average over a minute it looks harmless, 30 %, while single requests take three times as long.",
          "You see it in `/sys/fs/cgroup/cpu.stat`: `nr_throttled` counts the periods in which this happened. Remedies: not more threads and processes than CPUs that you may use, calculation outside of the web process, and a higher limit, or none at all. Many teams on Kubernetes set only a *request* for the CPU and no limit; the next lesson weighs this up. For Python with its GIL one process uses at most one CPU anyway, so for a web process a limit below 1 hurts directly."],
      c: ["warn","Used up is used up: until the next period everything stands still, although the average looks low."], bad: ["lim"], o: {"mem":{"l":"Throttling","c":["limit 1 CPU, four threads calculate","100 ms used up after 25 ms","75 ms standstill, in each period"],"hl":[2]}},
      f: [["lim","mem","bad","100 ms used up after 25 ms"]], note: "cat /sys/fs/cgroup/cpu.stat   # nr_periods 6000 · nr_throttled 1840", m: ["limit 1 CPU, four threads calculate","100 ms used up after 25 ms","75 ms standstill, in each period"] },
    { tag: "PROBLEM", n: "Memory", h: "Who shot my process?", 
      p: ["Memory cannot be throttled. If the group exceeds its limit, `memory.max`, the kernel looks for a process in it and kills it with SIGKILL, the *OOM killer*. Your program gets no `MemoryError`, no signal and no chance to log anything. All you see is the exit code **137** and, on Kubernetes, `OOMKilled`. If only a Gunicorn worker is hit, the container goes on and there is a line `Worker (pid:23) was sent SIGKILL! Perhaps out of memory?`.",
          "Python returns memory to the system reluctantly. After a peak, for example a report with 200,000 rows, the process stays large, because each arena may still contain a living object. So avoid the peak: read in pieces, generators instead of lists, large work in a separate process that ends afterwards. `--max-requests 1000 --max-requests-jitter 100` lets Gunicorn replace its workers regularly, an honest plaster for small leaks. And set the limit about a third above the usual peak, measured under load and not guessed."],
      c: ["warn","Over the limit means SIGKILL without a traceback. Code 137 and an empty log: think of memory first."], bad: ["lim"], o: {"mem":{"l":"Memory","c":["4 workers × 180 MB, limit 512 MB","720 MB are needed","OOMKilled, exit code 137"],"hl":[2]}},
      f: [["lim","mem","bad","720 MB are needed"]], note: "137 = 128 + 9 (SIGKILL)   ·   143 = 128 + 15 (SIGTERM)", m: ["4 workers × 180 MB, limit 512 MB","720 MB are needed","OOMKilled, exit code 137"] },
    { tag: "TRADE-OFF", n: "How many workers?", h: "What do you start in the container?", 
      p: ["The old rule `2 × CPU + 1` comes from the time of whole servers and gives 129 workers for 64 processors. In a container start from what you may use. An **async** service: one process per CPU that you have been given. With one CPU that is one process, and Gunicorn is not needed at all. A **synchronous** one that waits for the database: one or two processes with some threads each, for while waiting they need no CPU. Then multiply by the memory of a worker, for that is mostly the narrower limit.",
          "Better one container with four processes or four containers with one? With an orchestrator mostly the second: the platform sees each process, restarts only the broken one, distributes the load, and scales in small steps. Metrics need no multiprocess mode. The first saves memory, since `--preload` lets the workers share loaded modules, and it is right on a single server with Docker Compose. In any case the number belongs into the settings: Uvicorn and Gunicorn read `WEB_CONCURRENCY`."],
      c: ["key","Workers = CPUs you may use, checked against memory. With an orchestrator: one process per container."], on: ["lim"], o: {"mem":{"l":"How many workers?","c":["2 CPUs, 1 GB, worker 180 MB","min(2, 1024 × 0.75 // 180 = 4)","2 workers"],"hl":[2]}},
      f: [["lim","mem","good","min(2, 1024 × 0.75 // 180 = 4)"]], note: "WEB_CONCURRENCY=2", m: ["2 CPUs, 1 GB, worker 180 MB","min(2, 1024 × 0.75 // 180 = 4)","2 workers"] },
    { tag: "CONCEPT", n: "More traps", h: "What else is different in there?", 
      p: ["The file system is temporary: what you write is gone after the restart, and many run with a read-only one. Python needs `/tmp`, so mount a small `tmpfs` there; it counts as memory. `/dev/shm` has only 64 MB with Docker, and `multiprocessing.shared_memory` or PyTorch with several loaders fail there with a *Bus error*; `--shm-size=1g` helps. Gunicorn, on the other hand, should have its heartbeat file there, `--worker-tmp-dir /dev/shm`, because a slow disk otherwise lets healthy workers seem dead.",
          "The time zone is UTC, and slim images contain no zone data at all: `ZoneInfo(\"Europe/Oslo\")` raises `ZoneInfoNotFoundError` until you install the package `tzdata`. The language setting is C.UTF-8, sorting by `locale` does not work as at home. `localhost` is the container itself, the database on your laptop is reached by `host.docker.internal`. And settings come as environment variables, all of them text: `bool(\"false\")` is `True`. Read them once at the start, check them, and stop with a clear message if one is missing."],
      c: ["key","Files disappear, /dev/shm is small, zone data is missing, localhost is yourself, settings are text."], on: ["plat"], o: {"mem":{"l":"More traps","c":["ZoneInfo(\"Europe/Oslo\") in a slim image","no zone data","ZoneInfoNotFoundError until tzdata is installed"],"hl":[2]}},
      f: [["plat","mem","good","no zone data"]], note: "docker run --read-only --tmpfs /tmp --shm-size=256m rides:4f2a91c", m: ["ZoneInfo(\"Europe/Oslo\") in a slim image","no zone data","ZoneInfoNotFoundError until tzdata is installed"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["Being stopped is daily business. Your program is process 1, CMD stands in brackets, a start script ends with `exec`. At SIGTERM: nothing new, finish with a limit, give back the rest, clean up, all of it in less than the time the platform gives. Output without a buffer. Python sees neither CPU quota nor memory limit, so tell it: number of workers, `PYTHON_CPU_COUNT`, a limit with a reserve. 137 means killed, mostly by memory, 143 means ended by SIGTERM without a handler.",
          "At the bike rental company it took two changes. The Dockerfile had `CMD uvicorn …` without brackets, so the signal never arrived. And the end of a ride was stored in a loose task; now it is stored within the request, and the invoice goes into a queue. Since then forty deployments have been made without a complaint. On sunny Saturdays, though, ten times as many people ride. One container is not enough for that, and somebody has to start more of them and distribute the load. This somebody is Kubernetes."],
      c: ["key","PID 1 · SIGTERM · finish within the time · know your limits."], on: ["work"], o: {"mem":{"l":"The rules","c":["CMD in brackets + storing before the answer","40 deployments","0 rides lost"],"hl":[2]}},
      f: [["work","mem","good","40 deployments"]], note: "SIGTERM → stop listening → drain → give back → close → exit 0", m: ["CMD in brackets + storing before the answer","40 deployments","0 rides lost"] },
  ],
  code: { title: 'PYTHON', name: "graceful.py", local: "signals", src: `import asyncio, signal
from collections import deque

async def worker(queue, stop, log, patience):
    """Fetches jobs until SIGTERM, then finishes what is running and gives back the rest."""
    running = {}
    async def job(name, gate):
        await gate.wait()                                          # the work: here we decide when it is done
        log.append(f"{name} stored")

    while not stop.is_set():
        if queue:
            name, gate = queue.popleft()
            running[asyncio.create_task(job(name, gate))] = (name, gate)
        await asyncio.sleep(0)
    log.append(f"SIGTERM: {sum(not t.done() for t in running)} jobs are running, {len(queue)} wait, nothing new any more")

    done, late = await asyncio.wait(running, timeout=patience)     # less than the time of the platform
    for task in late:
        task.cancel(); queue.appendleft(running[task])             # another worker will do it
        log.append(f"{running[task][0]} given back")
    await asyncio.gather(*late, return_exceptions=True)
    log.append("pool closed, exit code 0")

async def main():
    loop, stop, log = asyncio.get_running_loop(), asyncio.Event(), []
    old = signal.signal(signal.SIGTERM, lambda number, frame: loop.call_soon_threadsafe(stop.set))    # Linux: loop.add_signal_handler
    try:
        gates = {f"ride {n}": asyncio.Event() for n in (811, 812, 813)}
        queue = deque(gates.items())
        task = asyncio.create_task(worker(queue, stop, log, patience=0.3))
        while queue: await asyncio.sleep(0)
        gates["ride 811"].set(); await asyncio.sleep(0.05)
        signal.raise_signal(signal.SIGTERM)                        # what docker stop does
        while not stop.is_set(): await asyncio.sleep(0)
        gates["ride 812"].set()                                    # finishes in time, 813 hangs
        await task
    finally: signal.signal(signal.SIGTERM, old)
    print(*log, sep="\\n"); print("still in the queue:", [name for name, _ in queue])

await main()`, out: `ride 811 stored
SIGTERM: 2 jobs are running, 0 wait, nothing new any more
ride 812 stored
ride 813 given back
pool closed, exit code 0
still in the queue: ['ride 813']
` },
  codes: [{ title: 'PYTHON', name: "know_your_limits.py", src: `import tempfile
from pathlib import Path

def cpus(root, host):
    """CPUs you may use: quota divided by period, or those of the server if there is no limit."""
    quota, period = (Path(root) / "cpu.max").read_text().split()
    return host if quota == "max" else min(host, int(quota) / int(period))

def memory(root, host):
    text = (Path(root) / "memory.max").read_text().strip()
    return host if text == "max" else min(host, int(text))

def workers(root, worker_mb, host_cpus=64, host_mb=256 * 1024):
    by_cpu = max(1, int(cpus(root, host_cpus)))
    by_memory = max(1, int(memory(root, host_mb * 2**20) / 2**20 * 0.75 // worker_mb))       # a quarter as reserve
    return by_cpu, by_memory, min(by_cpu, by_memory)

print("limits             CPUs   by CPU, by memory, workers     old rule 2n+1")
for name, cpu, mem in [("half a CPU, 512M", "50000 100000", 512 * 2**20), ("2 CPUs, 1G", "200000 100000", 2**30),
                       ("4 CPUs, 512M", "400000 100000", 512 * 2**20), ("no limit, 2G", "max 100000", 2 * 2**30)]:
    with tempfile.TemporaryDirectory() as root:                    # in a container: /sys/fs/cgroup
        (Path(root) / "cpu.max").write_text(cpu + "\\n"); (Path(root) / "memory.max").write_text(f"{mem}\\n")
        print(f"{name:18} {cpus(root, 64):4}   {workers(root, 180)}                      {2 * 64 + 1}")

def duration(work_ms, threads, limit, period=100):
    """How long does calculating take under a quota? Each thread wants a CPU of its own."""
    clock = 0
    while work_ms > 0:
        used = min(work_ms, limit * period, threads * period)      # what this period permits
        work_ms -= used
        clock += used / threads if work_ms <= 0 else period        # used up: wait for the next period
    return clock

print("\\n200 ms of work with a limit of 1 CPU:")
for threads in (1, 4): print(f"  {threads} threads: {duration(200, threads, 1):.0f} ms, standstill per full period {100 - 100 / threads:.0f} ms")`, out: `limits             CPUs   by CPU, by memory, workers     old rule 2n+1
half a CPU, 512M    0.5   (1, 2, 1)                      129
2 CPUs, 1G          2.0   (2, 4, 2)                      129
4 CPUs, 512M        4.0   (4, 2, 2)                      129
no limit, 2G         64   (64, 8, 8)                      129

200 ms of work with a limit of 1 CPU:
  1 threads: 200 ms, standstill per full period 0 ms
  4 threads: 125 ms, standstill per full period 75 ms
` }, { title: 'PYTHON', name: "two_surprises.py", local: "starts processes", src: `import os, signal, subprocess, sys

def run(*args, code, **env):
    return subprocess.run([sys.executable, *args, "-c", code], capture_output=True, text=True, env=os.environ | env)

if __name__ == "__main__":
    crash = "import os; print('ride 811 stored'); print('ride 812 stored'); os._exit(137)"      # killed, nothing is flushed
    print("with a buffer:   ", run(code=crash).stdout.split("\\n")[:-1])
    print("PYTHONUNBUFFERED:", run(code=crash, PYTHONUNBUFFERED="1").stdout.split("\\n")[:-1])

    ask = """import os; from concurrent.futures import ProcessPoolExecutor as P
print(os.cpu_count() == int(os.environ['REAL']), P()._max_workers == os.process_cpu_count(), os.process_cpu_count())"""
    print("-X cpu_count=2:  ", run("-X", "cpu_count=2", code=ask, REAL="2").stdout.strip())
    print("PYTHON_CPU_COUNT:", run(code=ask, REAL="3", PYTHON_CPU_COUNT="3").stdout.strip())
    for code in (137, 143, 139): print(code, "=", 128, "+", code - 128, {9: "SIGKILL", 15: "SIGTERM", 11: "SIGSEGV"}[code - 128])`, out: `with a buffer:    []
PYTHONUNBUFFERED: ['ride 811 stored', 'ride 812 stored']
-X cpu_count=2:   True True 2
PYTHON_CPU_COUNT: True True 3
137 = 128 + 9 SIGKILL
143 = 128 + 15 SIGTERM
139 = 128 + 11 SIGSEGV
` }, { title: 'PYTHON', name: "service.py", norun: true, src: `# ---- rides/app.py ----
from contextlib import asynccontextmanager

@asynccontextmanager
async def lifespan(app):
    app.state.pool = await asyncpg.create_pool(settings.database_url, max_size=5)
    app.state.tasks = set()                                        # what still has to be finished
    yield
    # SIGTERM has arrived, no new requests, running ones are done
    if app.state.tasks: await asyncio.wait(app.state.tasks, timeout=10)
    await app.state.pool.close()
    tracer_provider.shutdown()                                     # the last spans

app = FastAPI(lifespan=lifespan)

@app.post("/rides/{id}/end")
async def end(id: int, request: Request):
    async with request.app.state.pool.acquire() as db, db.transaction():      # first store …
        await db.execute("UPDATE ride SET ended = now() WHERE id = $1 AND ended IS NULL", id)
        await db.execute("INSERT INTO outbox (type, ride) VALUES ('invoice', $1)", id)
    return {"ended": id}                                           # … then answer

# ---- a worker without asyncio ----
stop = threading.Event()
signal.signal(signal.SIGTERM, lambda *_: stop.set())
while not stop.is_set():
    if job := fetch_job(): handle(job)
    else: stop.wait(5)                                             # not time.sleep: wakes up at once

# ---- Dockerfile ----
# ENV PYTHONUNBUFFERED=1 PYTHONFAULTHANDLER=1
# CMD ["uvicorn", "rides.app:app", "--host", "0.0.0.0", "--timeout-graceful-shutdown", "20"]
# try it:  docker run --rm --cpus 0.5 --memory 512m --read-only --tmpfs /tmp rides    and in a second window:  time docker stop …` }],
  quiz: [["`docker stop` takes exactly ten seconds each time. What is the most likely reason?",["The image is too large","The program never gets or never handles SIGTERM, so SIGKILL follows","The database is slow"],1,"CMD without brackets, a script without exec, or process 1 without a handler."],["Your container may use half a CPU on a server with 64. What does os.cpu_count() return?",["64","1","0.5"],0,"Python does not read the quota. Set PYTHON_CPU_COUNT or the number of workers."],["Exit code 137, no traceback in the log. Where do you look first?",["In the network","At the version of Python","At the memory limit"],2,"137 = 128 + 9: SIGKILL, mostly from the OOM killer."]],
  cheat: ["Stop = SIGTERM, 10 s (Docker) or 30 s (Kubernetes), then SIGKILL.","PID 1 ignores signals without a handler. `CMD [\"…\"]` in brackets, start script with `exec`.","At the end: nothing new → finish with a limit → give back the rest → close → exit 0.","Handler only sets an event: `loop.add_signal_handler(SIGTERM, stop.set)`; `stop.wait(5)` instead of `sleep(5)`.","Uvicorn `--timeout-graceful-shutdown 20`, Gunicorn `--graceful-timeout 25`. Own tasks: wait after `yield`.","`os.cpu_count()` does not know the quota: `PYTHON_CPU_COUNT`, `WEB_CONCURRENCY`, `OMP_NUM_THREADS`.","137 = SIGKILL (memory), 143 = SIGTERM, 139 = segmentation fault (`PYTHONFAULTHANDLER=1`).","`PYTHONUNBUFFERED=1`, `/tmp` as tmpfs, `tzdata` installed, one process per container."],
}),
/* == end python-in-containers == */
/* == kubernetes-python == */
'kubernetes-python': lesson({
  min: 37,
  learn: ["Say what pod, Deployment and Service do for a Python service","Write the three probes correctly","Set requests and limits for CPU and memory","Decide on the number of workers per pod","Calculate what the autoscaler will do","Deploy without a single failed request"],
  met: ["Input", "Operation", "Result"],
  boxes: [["cl","Cluster","server","starts and distributes"],["pod","The pod","gear","your container"],["probe","Probes","eye","alive? ready?"],["scale","Scaling","chart","more or fewer"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "A sunny Saturday", h: "What if ten times as many come?", 
      p: ["On a rainy Tuesday the bike rental company has 40 requests per second. On the first warm Saturday it is 400, within half an hour. The single container calculates without a pause, answers take nine seconds, and people stand in front of locked bicycles. A colleague starts three more by hand and enters their addresses in the load balancer. On Sunday evening they forget to switch them off again.",
          "**Kubernetes** does this work: you describe the state that you want, \"between 3 and 20 copies of this image, reachable under this name\", and the cluster takes care that it is so. If a server fails, it starts the copies elsewhere. The course *Java & Backend* explains the parts of Kubernetes one after another. Here the question is what a **Python** service must bring along, for most troubles come from a few numbers and three small addresses that are copied from the net without a thought."],
      c: ["key","You describe the wanted state. The cluster compares it with reality, and corrects the difference."], on: ["scale"], o: {"mem":{"l":"A sunny Saturday","c":["40 → 400 requests per second in 30 minutes","1 container, by hand","nine seconds of waiting"],"hl":[2]}},
      f: [["scale","mem","good","1 container, by hand"]], note: "replicas: 3   # and Kubernetes makes sure that there are three", m: ["40 → 400 requests per second in 30 minutes","1 container, by hand","nine seconds of waiting"], hub: [["java","kubernetes-core"],["docker","intro-kubernetes"]] },
    { tag: "CONCEPT", n: "Three terms", h: "What do you need to know at the least?", 
      p: ["A **pod** is the smallest unit: one container, sometimes with a helper beside it, with its own address. Pods are mortal. They are never repaired but replaced, and the new one has another address. A **Deployment** says which image, how many copies, and with what settings. If you change the image, it exchanges the pods one after another, the *rolling update*. A **Service** gives the changing pods one fixed name, `http://rides`, and distributes connections to those which are ready.",
          "So your program must not remember anything that the next request needs: no session in a dict, no uploaded file on the disk, no counter in a variable. The next request goes to another pod. What has to remain belongs into the database, into Redis or into object storage. The same is true of tasks that run once an hour within the web process: with ten pods they run ten times. The next lesson has a better place for them."],
      c: ["key","Pods are exchangeable. State outside, one image, one name in front of it."], on: ["cl"], o: {"mem":{"l":"Three terms","c":["session in a dict, three pods","the second request goes to another pod","\"please sign in again\""],"hl":[2]}},
      f: [["cl","mem","good","the second request goes to another pod"]], note: "kubectl set image deployment/rides web=registry.example.com/rides:4f2a91c", m: ["session in a dict, three pods","the second request goes to another pod","\"please sign in again\""] },
    { tag: "CONCEPT", n: "Three probes", h: "What does Kubernetes ask your program?", 
      p: ["A process that runs is not necessarily one that works. So the kubelet on each server asks regularly. **startupProbe**: have you finished starting? Until the answer is yes the two others keep still. **readinessProbe**: may I send you requests? If not, the pod is taken out of the Service, but goes on living, and comes back as soon as it says yes. **livenessProbe**: are you beyond help? If it fails several times, 3 by default, the container is restarted.",
          "The difference is the consequence, no requests or a restart. A full queue, a missing connection to the database, a warming cache: those are cases for *readiness*, because they pass. Only a program that never recovers by itself, for example a deadlock, needs *liveness*. Many good services have no liveness probe at all, since a Python process that crashes ends anyway and is then started again. A wrong one does more harm than a missing one, as the next step shows."],
      c: ["key","Startup: wait. Readiness: no requests now. Liveness: restart. Only the last one destroys something."], on: ["probe"], o: {"mem":{"l":"Three probes","c":["the pool is full for 20 seconds","readiness says no","others take over, afterwards it returns"],"hl":[2]}},
      f: [["probe","mem","good","readiness says no"]], note: "startupProbe: failureThreshold 30 × periodSeconds 2 = up to 60 s for starting", m: ["the pool is full for 20 seconds","readiness says no","others take over, afterwards it returns"], hub: [["java","probes-scaling"],["fast","health-observability"]] },
    { tag: "PROBLEM", n: "The chain", h: "Why did all the pods restart at once?", 
      p: ["On Saturday the database becomes slow: two seconds instead of five milliseconds. `/health` runs a `SELECT 1` and is entered as a liveness probe with `timeoutSeconds: 1`. So the probe fails in **all** pods at the same time. After three failures Kubernetes restarts all of them. Now everybody has to open new connections and fill the caches, the database gets even more to do, and the probes fail again. A slow quarter of an hour has become an outage of two hours.",
          "The second way there leads through the event loop. A `def` instead of `async def`, or a calculation of four seconds in an `async` function, holds everything up, the answer to the probe included. The pod is healthy, only busy, and is shot in the middle of work. Therefore a liveness probe never asks others, only itself, and has patience: `timeoutSeconds: 5`, `failureThreshold: 6`. And calculations do not belong into the event loop, with or without Kubernetes."],
      c: ["warn","Liveness must not depend on the database. Otherwise a slow database shoots all of your pods."], bad: ["probe"], o: {"mem":{"l":"The chain","c":["SELECT 1 takes 2 s, timeout 1 s","3 failures in all pods","everything restarts at the same time"],"hl":[2]}},
      f: [["probe","mem","bad","3 failures in all pods"]], note: "livenessProbe → /livez (only itself)   ·   readinessProbe → /readyz", m: ["SELECT 1 takes 2 s, timeout 1 s","3 failures in all pods","everything restarts at the same time"] },
    { tag: "SOLUTION", n: "Good answers", h: "What stands behind /livez and /readyz?", 
      p: ["`/livez` returns 200 and does nothing else. If the loop is alive, the answer comes. `/readyz` answers whether this pod can do its work: start finished, not stopping at the moment, its own pool usable. Shall it check the database? Only with care. If the database is gone, all pods are \"not ready\", the Service is empty, and the customer sees an unfriendly 503 from the proxy instead of your well-made error message. Many teams therefore check only what concerns this one pod.",
          "If you do check something shared, then in the background: a task asks every few seconds and notes the result, the probe only reads the note. Then the probe is always quick, and a hundred pods do not send a hundred extra queries per second. At SIGTERM `/readyz` returns 503 at once, while running requests are finished. Both addresses stay out of the access log and out of the metrics, and need no sign-in, but reveal nothing about versions or hosts either."],
      c: ["key","/livez: always 200. /readyz: started, not stopping, my pool usable. Read a note, do not ask others."], on: ["probe"], o: {"mem":{"l":"Good answers","c":["a task checks every 5 s and notes the result","the probe reads the note in 1 ms","quick even when the database is slow"],"hl":[2]}},
      f: [["probe","mem","good","the probe reads the note in 1 ms"]], note: "@app.get(\"/readyz\", include_in_schema=False)", m: ["a task checks every 5 s and notes the result","the probe reads the note in 1 ms","quick even when the database is slow"] },
    { tag: "THEORY", n: "Requests and limits", h: "What do you ask the cluster for?", 
      p: ["Two numbers for each resource. The **request** is a reservation: the scheduler looks for a server with so much free, and counts only these numbers, not the actual use. The **limit** is the ceiling, enforced by the kernel as in the last lesson: with CPU you are throttled, with memory killed. `500m` means 500 *millicores*, half a CPU. `512Mi` are 512 × 1024² bytes, `512M` are 512 million, some 5 % fewer.",
          "Requests that are too large waste money, because servers seem full and do nothing. Requests that are too small pack too much on one server, and when memory becomes scarce there, those pods are thrown out first which use more than they reserved. So measure: the usual value for the CPU, the peak plus a reserve for memory. For Python that means after some hours under load, since a process grows at the beginning. Since version 1.35 the numbers can be changed in a running pod without a restart."],
      c: ["key","Request = reservation for the scheduler. Limit = ceiling of the kernel. Measure both, never guess."], on: ["pod"], o: {"mem":{"l":"Requests and limits","c":["request 500m, server with 4 CPUs","8 pods fit, whatever they really use","the ninth stays Pending"],"hl":[2]}},
      f: [["pod","mem","good","8 pods fit, whatever they really use"]], note: "resources: {requests: {cpu: 500m, memory: 384Mi}, limits: {memory: 384Mi}}", m: ["request 500m, server with 4 CPUs","8 pods fit, whatever they really use","the ninth stays Pending"] },
    { tag: "TRADE-OFF", n: "CPU limit?", h: "Should there be a ceiling for the CPU?", 
      p: ["For memory: yes, and equal to the request. Memory cannot be taken back, and a pod with a leak should fall itself and not its neighbours. For the CPU many teams set only the request. If the server has CPU to spare, the pod may use it, for example for a quick start with its imports; if everybody wants some, the kernel shares according to the requests. No throttling, no waste. For your own services in your own cluster this is a good default.",
          "A limit is right where others must not suffer from you or where it has to be the same each time: a cluster with foreign customers, a measurement, a contract by CPU. Then not below 1 CPU for a web process, because with `limits.cpu: 200m` a request that needs 60 ms of computing takes more than 200, and the import of a large application half a minute. Without a limit remember the number of processors: libraries see all 64 and start as many threads, so set `OMP_NUM_THREADS` and `PYTHON_CPU_COUNT`."],
      c: ["key","Memory: limit = request. CPU: request yes, a limit only with a reason, and not below 1."], on: ["pod"], o: {"mem":{"l":"CPU limit?","c":["60 ms of computing with limit 200m","20 ms per 100 ms period","the answer takes more than 200 ms"],"hl":[2]}},
      f: [["pod","mem","good","20 ms per 100 ms period"]], note: "env: [{name: OMP_NUM_THREADS, value: \"1\"}, {name: PYTHON_CPU_COUNT, value: \"1\"}]", m: ["60 ms of computing with limit 200m","20 ms per 100 ms period","the answer takes more than 200 ms"] },
    { tag: "TRADE-OFF", n: "Workers per pod", h: "One process or four?", 
      p: ["The simplest rule: **one process per pod**, `uvicorn` without Gunicorn, request about one CPU. Kubernetes sees each process, restarts exactly the broken one, and scales in steps of one. The metrics of a pod are those of its process, and a blocked event loop concerns only this pod. With a synchronous framework such as Django it is one process with some threads, or two processes, so that one long calculation does not hold everything up.",
          "Several processes per pod pay when memory is the bottleneck: with `--preload` four workers share the loaded modules or a model of 2 GB, instead of loading it four times. The price: the kubelet sees only the parent, probes reach some worker or other, and if the kernel kills one, Kubernetes hardly notices. Whichever you choose, count the **connections**: pods × processes × pool size, and during a rolling update for a moment even more. PostgreSQL allows 100 by default. A pooler such as PgBouncer in between helps."],
      c: ["key","Default: one process per pod. And always calculate pods × processes × pool against the database."], on: ["pod"], o: {"mem":{"l":"Workers per pod","c":["20 pods × 4 workers × pool of 10","800 connections, the database allows 100","\"too many clients already\""],"hl":[2]}},
      f: [["pod","mem","good","800 connections, the database allows 100"]], note: "CMD [\"uvicorn\", \"rides.app:app\", \"--host\", \"0.0.0.0\"]", m: ["20 pods × 4 workers × pool of 10","800 connections, the database allows 100","\"too many clients already\""] },
    { tag: "CONCEPT", n: "Settings and secrets", h: "How does the address of the database get in?", 
      p: ["The same image runs in test and in production, only the settings differ. A **ConfigMap** holds the harmless ones, a **Secret** passwords and keys. Both arrive as environment variables or as files. Variables are read once at the start, so a change needs a restart; mounted files are exchanged after about a minute, but your program has to read them again. With `pydantic-settings` one class reads both: variables, and files through `secrets_dir`.",
          "A Secret is not encrypted, only written in base64, and whoever may read it in the namespace has it. So it never goes into Git as it is; use *Sealed Secrets*, *External Secrets* with a vault, or better no password at all: with *workload identity* the pod gets a token of its own which the cloud accepts and which expires after an hour. Prefer files to variables for secrets, since variables show up in crash reports and are inherited by child processes. A checksum of the ConfigMap in the pod's annotations triggers a rollout on each change."],
      c: ["key","Settings outside the image. base64 is not encryption. Best is a secret that you do not have."], on: ["cl"], o: {"mem":{"l":"Settings and secrets","c":["DATABASE_URL in the image","the same image in test and production","impossible, and everybody can read it"],"hl":[2]}},
      f: [["cl","mem","good","the same image in test and production"]], note: "envFrom: [{configMapRef: {name: rides}}]   ·   volumes: [{secret: {secretName: rides-db}}]", m: ["DATABASE_URL in the image","the same image in test and production","impossible, and everybody can read it"], hub: [["java","kubernetes-config"]] },
    { tag: "THEORY", n: "The autoscaler", h: "How many pods will it be?", 
      p: ["The **HorizontalPodAutoscaler** calculates every 15 seconds: *new number = ceil(current number × measured value / target value)*. With the CPU the value is a percentage of the **request**, averaged over the pods. Four pods at 90 % with a target of 60 % give ceil(4 × 90 / 60) = 6. If the value is within 10 % of the target, nothing happens. Upwards it reacts quickly, at most doubling or four pods more within 15 seconds; downwards it takes the highest suggestion of the last five minutes, so that it does not jump to and fro.",
          "From this follow two rules. Without a CPU request there is no percentage and no scaling. And the target leaves room for the time until new pods are ready: measuring, deciding, starting, loading the image, importing take perhaps a minute. If the load doubles within a minute, a target of 50 % just suffices, one of 80 % does not. A quick start is thus worth money in Python: slim image, few imports, no migration at the start."],
      c: ["key","ceil(pods × actual / target). The percentage refers to the request. Leave room for the starting time."], on: ["scale"], o: {"mem":{"l":"The autoscaler","c":["4 pods at 90 %, target 60 %","ceil(4 × 90 / 60)","6 pods"],"hl":[2]}},
      f: [["scale","mem","good","ceil(4 × 90 / 60)"]], note: "kubectl autoscale deployment rides --min=3 --max=20 --cpu=60%", m: ["4 pods at 90 %, target 60 %","ceil(4 × 90 / 60)","6 pods"] },
    { tag: "PROBLEM", n: "The wrong number", h: "Why does it not scale although everybody waits?", 
      p: ["The service mostly waits: for the database, for the lock at the bicycle, for the payment provider. A pod with 300 open requests uses 25 % of its CPU. The autoscaler sees a pod with nothing to do, and even takes some away. For programs that wait, the CPU is the wrong measure. Take **requests per pod** or **requests in progress**, the gauge from the lesson on metrics; an adapter for Prometheus or **KEDA** brings such numbers to the autoscaler.",
          "The opposite is just as bad. If the database is the bottleneck, more pods bring more connections and make it slower. The latency rises, the autoscaler starts more, until the maximum is reached and the database down. So never scale by latency alone, and choose `maxReplicas` so that the database survives it. Scaling moves the bottleneck, it does not remove it. Before the Saturday comes, a load test shows where it is: with Locust or k6, up to the number that you expect, and then double."],
      c: ["warn","CPU says nothing about waiting. And more pods do not help when the database is the bottleneck."], bad: ["scale"], o: {"mem":{"l":"The wrong number","c":["300 open requests, CPU 25 %","target 60 %","the autoscaler takes pods away"],"hl":[2]}},
      f: [["scale","mem","bad","target 60 %"]], note: "metrics: [{type: Pods, pods: {metric: {name: http_inflight}, target: {averageValue: \"20\"}}}]", m: ["300 open requests, CPU 25 %","target 60 %","the autoscaler takes pods away"] },
    { tag: "SOLUTION", n: "Without a gap", h: "How do you deploy without failed requests?", 
      p: ["A rolling update starts new pods and stops old ones. `maxUnavailable: 0` and `maxSurge: 1` mean: first a new one, and only when its readiness says yes an old one goes. At the end of a pod two things happen **at the same time**: SIGTERM, and the message to all servers that this address is no longer valid. The message takes a moment. If your program closes at once, requests still arrive at a closed door.",
          "So the pod waits a little before it stops: `preStop: {sleep: {seconds: 5}}`. During these seconds it goes on working as usual while the others learn of it. Then comes SIGTERM, and the draining of the last lesson. The sum of preStop, draining and cleaning up must be less than `terminationGracePeriodSeconds`. A **PodDisruptionBudget** with `minAvailable: 2` sees to it that the maintenance of servers does not take all pods at once, and `topologySpreadConstraints` distributes them over several servers and zones."],
      c: ["key","New one ready → old one goes. preStop 5 s, then drain, all of it shorter than the grace period."], on: ["cl"], o: {"mem":{"l":"Without a gap","c":["SIGTERM and \"address no longer valid\" at the same time","requests arrive for another 2 s","preStop sleep 5 bridges the gap"],"hl":[2]}},
      f: [["cl","mem","good","requests arrive for another 2 s"]], note: "preStop 5 + drain 20 + clean up 2 = 27 < 30", m: ["SIGTERM and \"address no longer valid\" at the same time","requests arrive for another 2 s","preStop sleep 5 bridges the gap"] },
    { tag: "RECAP", n: "The Saturday", h: "What do you take along?", 
      p: ["A Python service for Kubernetes keeps nothing to itself, answers `/livez` without asking others and `/readyz` honestly. It has a CPU request, memory with request equal to limit, and one process per pod. The autoscaler calculates with a number that really describes the load, up to a maximum that the database bears. preStop, draining and a budget make deployments invisible. None of this is much code. But each number has a reason, and you should be able to name it.",
          "The next warm Saturday: at ten the load rises, ten minutes later there are 17 pods instead of 3, in the evening 3 again. Nobody has done anything. Only the invoices are still made by a loop inside the web process, and since there are several pods, some customers received the same invoice seventeen times. Work that is not a request needs a place of its own: a job, a schedule or a worker. That is the next lesson."],
      c: ["key","Honest probes, measured numbers, one process per pod, a maximum that the database bears."], on: ["scale"], o: {"mem":{"l":"The Saturday","c":["400 requests per second","3 → 17 → 3 pods","nobody had to do anything"],"hl":[2]}},
      f: [["scale","mem","good","3 → 17 → 3 pods"]], note: "next: Jobs, CronJobs, workers, and Kubernetes from Python", m: ["400 requests per second","3 → 17 → 3 pods","nobody had to do anything"] },
  ],
  code: { title: 'PYTHON', name: "autoscaler.py", src: `from math import ceil

def desired(pods, actual, target, low=3, high=20):
    """The formula of the HorizontalPodAutoscaler, with 10 % tolerance and the brake upwards."""
    if abs(actual / target - 1) <= 0.1: return pods
    wanted = ceil(pods * actual / target)
    return max(low, min(high, wanted, max(pods * 2, pods + 4)))

print("4 pods at 90 %, target 60 % →", desired(4, 90, 60), "| at 63 % →", desired(4, 63, 60), "| at 20 % →", desired(4, 20, 60))

PER_POD = 40                                                       # requests per second at 100 % of the CPU request
def saturday(load, target, start_steps):
    """One step = 15 s. New pods need start_steps until they are ready. Down only after 20 calm steps."""
    ready, starting, history, lost, course = 3, [], [], 0, []
    for step, requests in enumerate(load):
        ready += sum(n for at, n in starting if at == step)
        starting = [(at, n) for at, n in starting if at > step]
        lost += max(0, requests - ready * PER_POD) * 15
        total = ready + sum(n for _, n in starting)
        history = (history + [desired(total, 100 * requests / (total * PER_POD), target)])[-20:]
        goal = max(history)                                        # the highest suggestion of the last five minutes
        if goal > total: starting.append((step + start_steps, goal - total))
        elif goal < total and not starting: ready = goal
        course.append(ready)
    return course, lost

load = [60] * 4 + [60 + 340 * i // 20 for i in range(20)] + [400] * 20 + [60] * 40       # 60 → 400 within five minutes
print("\\ntarget  start    pods (every 2 minutes)                       too much for the pods")
for target, start in [(60, 1), (60, 6), (90, 6)]:
    course, lost = saturday(load, target, start)
    print(f"{target:4} %  {start * 15:3} s    {str(course[::8]):45} {lost:6.0f} requests")

print("\\nmany wait: 300 open requests, CPU 25 %")
print("by CPU:             ", desired(6, 25, 60), "pods")
print("by open requests/20:", desired(6, 300 / 6, 20), "pods")`, out: `4 pods at 90 %, target 60 % → 6 | at 63 % → 4 | at 20 % → 3

target  start    pods (every 2 minutes)                       too much for the pods
  60 %   15 s    [3, 5, 11, 15, 17, 17, 17, 17, 3, 3, 3]            0 requests
  60 %   90 s    [3, 3, 7, 13, 17, 17, 17, 17, 3, 3, 3]          3210 requests
  90 %   90 s    [3, 3, 5, 8, 12, 12, 12, 12, 3, 3, 3]          18720 requests

many wait: 300 open requests, CPU 25 %
by CPU:              3 pods
by open requests/20: 12 pods
` },
  codes: [{ title: 'PYTHON', name: "probes.py", src: `import asyncio

class Health:
    """Notes what the probes read. A probe never asks the database itself."""
    def __init__(self): self.started, self.stopping, self.pool_ok = False, False, True
    def livez(self): return 200
    def readyz(self): return 200 if self.started and not self.stopping and self.pool_ok else 503

class Pod:
    """A pod as the kubelet sees it: three failures in a row of the liveness probe mean a restart."""
    def __init__(self, liveness): self.liveness, self.failures, self.restarts = liveness, 0, 0
    def ask(self, database_ms):
        ok = self.liveness(database_ms)
        self.failures = 0 if ok else self.failures + 1
        if self.failures == 3: self.restarts += 1; self.failures = 0

database = [5] * 3 + [2000] * 12 + [5] * 3                         # milliseconds per query, one entry per round
for name, probe in [("SELECT 1 with timeout 1 s", lambda ms: ms < 1000), ("only itself", lambda ms: True)]:
    pods = [Pod(probe) for _ in range(10)]
    for ms in database:
        for pod in pods: pod.ask(ms)
    print(f"liveness = {name:26} restarts: {sum(p.restarts for p in pods)}")

async def checker(health, ping, rounds):
    for _ in range(rounds):                                        # in reality: while True, with a pause of 5 s
        try: await asyncio.wait_for(ping(), 0.05); health.pool_ok = True
        except (TimeoutError, OSError): health.pool_ok = False
        await asyncio.sleep(0)

async def main():
    h = Health(); print("\\nstarting:        ", h.livez(), h.readyz())
    async def good(): pass
    async def hangs(): await asyncio.sleep(9)
    h.started = True; await checker(h, good, 1); print("ready:           ", h.livez(), h.readyz())
    await checker(h, hangs, 1);                  print("database hangs:  ", h.livez(), h.readyz(), " no requests, no restart")
    await checker(h, good, 1); h.stopping = True; print("SIGTERM arrived: ", h.livez(), h.readyz())

await main()`, out: `liveness = SELECT 1 with timeout 1 s  restarts: 40
liveness = only itself                restarts: 0

starting:         200 503
ready:            200 200
database hangs:   200 503  no requests, no restart
SIGTERM arrived:  200 503
` }, { title: 'PYTHON', name: "check_manifest.py", lib: "PyYAML", src: `import yaml

UNITS = {"m": 0.001, "": 1, "k": 1e3, "M": 1e6, "G": 1e9, "Ki": 2**10, "Mi": 2**20, "Gi": 2**30}
def amount(text):
    text = str(text); number = text.rstrip("mkMGi")
    return float(number) * UNITS[text[len(number):]]

def check(manifest, pool, max_pods, db_limit):
    """The rules of this lesson as a program, for the pipeline."""
    spec = manifest["spec"]["template"]["spec"]; c = spec["containers"][0]
    res = c.get("resources", {}); req, lim = res.get("requests", {}), res.get("limits", {})
    live, ready = (c.get(p, {}).get("httpGet", {}).get("path") for p in ("livenessProbe", "readinessProbe"))
    pre = c.get("lifecycle", {}).get("preStop", {}).get("sleep", {}).get("seconds", 0)
    workers = next((int(e["value"]) for e in c.get("env", []) if e["name"] == "WEB_CONCURRENCY"), 1)
    if ":" not in c["image"] or c["image"].endswith(":latest"): yield "image without a fixed tag"
    if "cpu" not in req: yield "no CPU request: the autoscaler cannot calculate"
    if "memory" not in lim or amount(lim["memory"]) != amount(req.get("memory", 0)): yield "memory: limit and request differ"
    if amount(lim.get("cpu", 1)) < 1: yield f"CPU limit {lim['cpu']}: throttling"
    if not ready: yield "no readiness probe"
    if live and live == ready: yield f"liveness and readiness ask the same address {live}"
    if not pre: yield "no preStop: requests are lost at each deployment"
    if (n := (max_pods + 1) * workers * pool) > db_limit: yield f"{n} connections possible, {db_limit} allowed"

BAD = """
spec: {template: {spec: {containers: [{image: "rides:latest", env: [{name: WEB_CONCURRENCY, value: "4"}],
  resources: {limits: {cpu: 200m, memory: 512Mi}, requests: {memory: 512M}},
  livenessProbe: {httpGet: {path: /health}}, readinessProbe: {httpGet: {path: /health}}}]}}}"""
GOOD = """
spec: {template: {spec: {containers: [{image: "rides:4f2a91c",
  resources: {requests: {cpu: 500m, memory: 384Mi}, limits: {memory: 384Mi}},
  livenessProbe: {httpGet: {path: /livez}}, readinessProbe: {httpGet: {path: /readyz}},
  lifecycle: {preStop: {sleep: {seconds: 5}}}}]}}}"""
for name, text in (("bad", BAD), ("good", GOOD)):
    found = list(check(yaml.safe_load(text), pool=4, max_pods=20, db_limit=100))
    print(f"{name}: {len(found)} findings", *found, sep="\\n  - ")`, out: `bad: 7 findings
  - image without a fixed tag
  - no CPU request: the autoscaler cannot calculate
  - memory: limit and request differ
  - CPU limit 200m: throttling
  - liveness and readiness ask the same address /health
  - no preStop: requests are lost at each deployment
  - 336 connections possible, 100 allowed
good: 0 findings
` }, { title: 'PYTHON', name: "rides.yaml", norun: true, src: `apiVersion: apps/v1
kind: Deployment
metadata: {name: rides}
spec:
  selector: {matchLabels: {app: rides}}
  strategy: {rollingUpdate: {maxUnavailable: 0, maxSurge: 1}}       # first the new one, then the old one goes
  template:
    metadata: {labels: {app: rides}}
    spec:
      terminationGracePeriodSeconds: 30
      containers:
        - name: web
          image: registry.example.com/rides:4f2a91c
          ports: [{containerPort: 8000}]
          envFrom: [{configMapRef: {name: rides}}]
          resources: {requests: {cpu: 500m, memory: 384Mi}, limits: {memory: 384Mi}}
          startupProbe:   {httpGet: {path: /livez, port: 8000}, periodSeconds: 2, failureThreshold: 30}
          readinessProbe: {httpGet: {path: /readyz, port: 8000}, periodSeconds: 5, timeoutSeconds: 2}
          livenessProbe:  {httpGet: {path: /livez, port: 8000}, periodSeconds: 10, timeoutSeconds: 5, failureThreshold: 6}
          lifecycle: {preStop: {sleep: {seconds: 5}}}
          securityContext: {runAsNonRoot: true, readOnlyRootFilesystem: true, allowPrivilegeEscalation: false}
          volumeMounts: [{name: tmp, mountPath: /tmp}]
      volumes: [{name: tmp, emptyDir: {sizeLimit: 64Mi}}]
---
apiVersion: v1
kind: Service
metadata: {name: rides}
spec: {selector: {app: rides}, ports: [{port: 80, targetPort: 8000}]}
---
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata: {name: rides}
spec:
  scaleTargetRef: {apiVersion: apps/v1, kind: Deployment, name: rides}
  minReplicas: 3
  maxReplicas: 20                                                   # 21 × 1 process × pool of 4 = 84 connections
  metrics: [{type: Resource, resource: {name: cpu, target: {type: Utilization, averageUtilization: 60}}}]
---
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata: {name: rides}
spec: {minAvailable: 2, selector: {matchLabels: {app: rides}}}` }],
  quiz: [["The database is slow for ten minutes. Which probe must not notice this?",["readinessProbe","livenessProbe","startupProbe"],1,"Otherwise all pods are restarted, which makes it worse."],["Four pods run at 90 % of their CPU request, the target is 60 %. How many will there be?",["5","8","6"],2,"ceil(4 × 90 / 60) = 6."],["Requests fail for a second at every deployment. What is missing most likely?",["A preStop pause, so that all learn of the end before the door closes","A larger memory limit","A second container"],0,"SIGTERM and the change of the addresses run at the same time."]],
  cheat: ["Pods are exchangeable: no state in memory or on the disk, one image for all environments.","`/livez` asks only itself, `/readyz`: started, not stopping, own pool usable. Startup probe for a slow start.","Memory: limit = request. CPU: request always, a limit only with a reason and ≥ 1.","One process per pod. Connections = pods × processes × pool, below the limit of the database.","HPA: `ceil(pods × actual / target)`, tolerance 10 %, CPU in percent of the **request**, down after 5 minutes.","Services that wait: scale by requests in progress, not by CPU. `maxReplicas` protects the database.","Rollout: `maxUnavailable: 0`, `preStop: {sleep: {seconds: 5}}`, preStop + drain < grace period, PodDisruptionBudget.","Secret = base64, not encrypted. Prefer files and workload identity."],
}),
/* == end kubernetes-python == */
/* == kubernetes-jobs-workers == */
'kubernetes-jobs-workers': lesson({
  min: 36,
  learn: ["Choose between worker, Job and CronJob","Write jobs that may run twice","Know the traps of schedules in a cluster","Run Celery on Kubernetes without losing tasks","Scale workers by the length of the queue","Talk to the cluster from Python and understand operators"],
  met: ["Input", "Operation", "Result"],
  boxes: [["work","The work","doc","invoices, mails"],["queue","The queue","inbox","waiting jobs"],["job","Job & CronJob","clock","once or on time"],["ctrl","Controller","eye","wanted = real?"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Seventeen invoices", h: "Why did one customer get the same letter so often?", 
      p: ["Every night at two o'clock the bike rental company writes the invoices of the day. This was done by a small loop in the web service: sleep until two, then write. As long as there was one container it worked. On the warm Saturday there were seventeen pods, and each of them had the loop. The first complaint came on Sunday at eight, and by noon there were four thousand.",
          "Not all work is a request. Some things happen at a time of day, some take an hour, some are to be done soon but not while the customer waits. They do not belong into a web process, which is copied, stopped and moved at will. Kubernetes has a form of its own for each of these: the **worker** which runs all the time, the **Job** that is done once, and the **CronJob** that starts Jobs on a schedule. In all of them the same rule applies, and it was broken here: whatever may run twice will some day run twice."],
      c: ["key","Work without a request needs a place of its own. In a copied web process it runs once per copy."], on: ["work"], o: {"mem":{"l":"Seventeen invoices","c":["a loop \"at two write invoices\"","17 pods","17 times the same invoice"],"hl":[2]}},
      f: [["work","mem","good","17 pods"]], note: "while True: await sleep_until(2); write_invoices()   # in each pod", m: ["a loop \"at two write invoices\"","17 pods","17 times the same invoice"] },
    { tag: "CONCEPT", n: "Three forms", h: "Worker, Job or CronJob?", 
      p: ["A **worker** is a Deployment like the web service, only without a port: it fetches jobs from a queue, day and night. Good for many small things that come at any time: send a mail, make a picture smaller. A **Job** starts one or more pods, waits until they end with exit code 0, and is finished. Good for something large and rare: a migration, an import, the training of a model. A **CronJob** creates a new Job at given times, like the old `cron`, but in the cluster.",
          "Take the same image for all of them, with another command: `python -m rides.worker`, `python -m rides.invoices --day 2026-12-25`. So the code fits together, and there is only one thing to build and check. The request for resources differs, though: the nightly report may take 4 GB for ten minutes, and the web service does not have to reserve them the whole day. This separation alone is often worth the move."],
      c: ["key","Always and small: worker. Once and large: Job. On time: CronJob. One image, different commands."], on: ["job"], o: {"mem":{"l":"Three forms","c":["migration before the rollout","Job: one pod, exit code 0","finished, the pod is gone"],"hl":[2]}},
      f: [["job","mem","good","Job: one pod, exit code 0"]], note: "args: [\"python\", \"-m\", \"rides.invoices\", \"--day\", \"2026-12-25\"]", m: ["migration before the rollout","Job: one pod, exit code 0","finished, the pod is gone"] },
    { tag: "THEORY", n: "The Job", h: "What happens when it fails?", 
      p: ["Only the exit code counts. 0 means done, everything else failed. An exception that nobody catches ends Python with 1, which is right. A `try … except: log` around everything ends with 0, and the Job seems fine although nothing was done. After a failure a new pod is started, with growing pauses of 10, 20, 40 seconds, up to six minutes. `backoffLimit`, 6 by default, says how often. Then the Job stays *Failed*, and somebody should be told.",
          "Three more numbers belong to each Job. `activeDeadlineSeconds` ends one that hangs. `ttlSecondsAfterFinished` clears away the finished one with its pods, otherwise they pile up for years. And with `podFailurePolicy` you distinguish: if your program ends with 42 for \"the data are wrong\", repeating is useless and the Job fails at once; if the server was taken away, it does not count as an attempt. So give your errors different exit codes, `sys.exit(42)`."],
      c: ["key","Exit code 0 = done. Swallowed exceptions make a failed Job green. Always set a deadline and a ttl."], on: ["job"], o: {"mem":{"l":"The Job","c":["except Exception: log.error(…)","exit code 0","\"Completed\", but no invoice was written"],"hl":[2]}},
      f: [["job","mem","good","exit code 0"]], note: "backoffLimit: 3 · activeDeadlineSeconds: 3600 · ttlSecondsAfterFinished: 86400", m: ["except Exception: log.error(…)","exit code 0","\"Completed\", but no invoice was written"] },
    { tag: "CONCEPT", n: "The CronJob", h: "Which traps does a schedule have?", 
      p: ["`schedule: \"0 2 * * *\"` means at two o'clock, in the time zone of the control plane, mostly UTC. With `timeZone: \"Europe/Oslo\"` it is what you mean. But 02:30 does not exist on one day in March and comes twice on one in October, so avoid the time between two and three. If the last run still goes on, the next one starts beside it by default, `concurrencyPolicy: Allow`. For invoices take `Forbid`: then the new one is left out. `Replace` ends the old one.",
          "The documentation says openly that a CronJob starts *about* once: in rare cases twice or not at all, for example when the control plane is just being replaced. `startingDeadlineSeconds: 3600` permits it to catch up for an hour. And a run that did not happen makes no noise. So let the program report success, with a metric `last_success_timestamp` or a call to a monitoring service, and raise an alarm when this is **older** than 26 hours."],
      c: ["key","timeZone, concurrencyPolicy: Forbid, startingDeadlineSeconds. And an alarm when nothing happened."], on: ["job"], o: {"mem":{"l":"The CronJob","c":["the run takes 70 minutes, schedule every hour","Allow","two at a time, then three …"],"hl":[2]}},
      f: [["job","mem","good","Allow"]], note: "timeZone: Europe/Oslo · schedule: \"15 4 * * *\" · concurrencyPolicy: Forbid", m: ["the run takes 70 minutes, schedule every hour","Allow","two at a time, then three …"] },
    { tag: "PROBLEM", n: "Twice", h: "What happens if the Job is killed in the middle?", 
      p: ["After 1,900 of 4,000 invoices the server is taken away. Kubernetes starts a new pod, which begins at the front: 1,900 customers get a second invoice. No setting of the cluster prevents this, since the cluster does not know what an invoice is. The program must be **idempotent**: running twice has the same effect as running once. For this each piece of work needs a name that is always the same, here the customer and the day.",
          "A unique key in the database does the rest: `INSERT … ON CONFLICT (customer, day) DO NOTHING`. Whoever writes the row may send the mail, and best through the outbox, in the same transaction. In addition save in small portions, so that a new start does not begin at zero. And take the day as an argument, never `date.today()`: a repetition at half past midnight would otherwise calculate another day, and you could not repeat last Tuesday at all."],
      c: ["warn","Every job runs twice some day. Without a fixed name for each piece of work the customer notices it."], bad: ["work"], o: {"mem":{"l":"Twice","c":["killed after 1,900 of 4,000, started again","without a key: 1,900 double invoices","with a key: 0"],"hl":[2]}},
      f: [["work","mem","bad","without a key: 1,900 double invoices"]], note: "INSERT INTO invoice (customer, day, …) VALUES (…) ON CONFLICT DO NOTHING RETURNING id", m: ["killed after 1,900 of 4,000, started again","without a key: 1,900 double invoices","with a key: 0"] },
    { tag: "SOLUTION", n: "Divide the work", h: "How do ten pods share one Job?", 
      p: ["4,000 invoices of two seconds each take over two hours. With `parallelism: 10` ten pods run at the same time. How do they know who does what? The simplest way is `completionMode: Indexed`: each pod gets a number, `JOB_COMPLETION_INDEX`, from 0 to `completions` − 1, and takes the customers with `id % 10 == index`. No queue, no agreement, and if pod 7 fails, only a new number 7 is started.",
          "Do not use Python's `hash()` on texts for that: it is different in each process, on purpose, so that nobody can attack dicts. Two pods would then divide differently, and some customers would be done twice and others not at all. `zlib.crc32(key.encode()) % n` is the same everywhere. If the pieces are of very different sizes, one pod works for an hour while nine are finished. Then a queue is better, from which each fetches the next: `SELECT … FOR UPDATE SKIP LOCKED` in PostgreSQL is enough for this."],
      c: ["key","Indexed Job: number from JOB_COMPLETION_INDEX, division by a stable remainder. Never by hash()."], on: ["job"], o: {"mem":{"l":"Divide the work","c":["4,000 invoices × 2 s = 133 min","completions 10, parallelism 10","about 14 min, since the shares are not quite equal"],"hl":[2]}},
      f: [["job","mem","good","completions 10, parallelism 10"]], note: "mine = zlib.crc32(customer.encode()) % total == int(os.environ[\"JOB_COMPLETION_INDEX\"])", m: ["4,000 invoices × 2 s = 133 min","completions 10, parallelism 10","about 14 min, since the shares are not quite equal"] },
    { tag: "CONCEPT", n: "Celery in the cluster", h: "Which Deployments do you need?", 
      p: ["Three. The **worker**, as many copies as the load demands. **beat**, the clock of Celery, exactly one: two of them would send each job twice. So `replicas: 1` and `strategy: Recreate`, which stops the old one before the new one starts; or do without it, and let CronJobs put the jobs into the queue. And, if you want, **Flower** or an exporter for the metrics. The broker, Redis or RabbitMQ, is better run by somebody else than by yourself.",
          "One Deployment **per queue** pays: mails in `fast` with many greenlets and little memory, reports in `heavy` with one process and 4 GB. Otherwise ten reports block all the mails. `--concurrency` must be set, since Celery takes the number of processors as its default, and you know from the second lesson that this is 64. Leave the liveness probe out, or build it with a file that the worker touches at regular intervals: `celery inspect ping` starts a whole Python each time and is slow under load."],
      c: ["key","Worker n times, beat exactly once with Recreate, one Deployment per queue, concurrency set by hand."], on: ["queue"], o: {"mem":{"l":"Celery in the cluster","c":["reports and mails in one queue","10 reports of 5 minutes","the password mail waits 5 minutes"],"hl":[2]}},
      f: [["queue","mem","good","10 reports of 5 minutes"]], note: "celery -A rides worker -Q heavy --concurrency=1 --prefetch-multiplier=1", m: ["reports and mails in one queue","10 reports of 5 minutes","the password mail waits 5 minutes"] },
    { tag: "PROBLEM", n: "The lost task", h: "What happens to a task during a deployment?", 
      p: ["At SIGTERM Celery stops politely: it fetches nothing new and finishes what is running, without a limit. If the report takes ten minutes and the grace period is 30 seconds, SIGKILL comes. And since Celery confirms a message **before** the work by default, it is gone: no report, no error. With `acks_late=True` it confirms afterwards, and with `task_reject_on_worker_lost=True` the task comes back even if its process was killed. Of course only for tasks that may run twice.",
          "Give the pod the time it needs: `terminationGracePeriodSeconds: 900` for `heavy`. Since Celery 5.5 there is also a *soft shutdown*, `worker_soft_shutdown_timeout`: it waits so long and then puts unfinished tasks back. With Redis there is one more number, the **visibility timeout** of one hour: whoever has not confirmed by then is considered dead, and the task is given to a second worker, although the first is still working on it. So keep tasks short. A task of two hours is better cut into a hundred small ones."],
      c: ["warn","Confirmed before the work + SIGKILL = task lost. Confirmed afterwards = perhaps twice. Choose afterwards."], bad: ["queue"], o: {"mem":{"l":"The lost task","c":["report 10 min, grace period 30 s, default settings","SIGKILL","the task has vanished without an error"],"hl":[2]}},
      f: [["queue","mem","bad","SIGKILL"]], note: "@app.task(acks_late=True, reject_on_worker_lost=True)", m: ["report 10 min, grace period 30 s, default settings","SIGKILL","the task has vanished without an error"] },
    { tag: "THEORY", n: "Scale by the queue", h: "How many workers do you need?", 
      p: ["CPU is the wrong measure here too: a worker that sends mails waits. Take the length of the queue. **KEDA** asks Redis, RabbitMQ, SQS or Kafka and gives the number to the autoscaler: with `listLength: 20` there is one worker per 20 waiting jobs. At night, when the queue is empty, it goes down to **zero**, which the normal autoscaler does not do by itself. With expensive machines, such as those with a GPU, this decides about the bill.",
          "Better than the length is the **waiting time**: a thousand jobs of 10 ms are harmless, ten of ten minutes are not. Calculate it: jobs per second × seconds per job = processes that are busy on average, by Little's law. With 5 mails per second of 0.8 seconds each that is 4 processes, and with a reserve 6. If the load is above that for long, the queue grows without limit, and no patience helps. An alarm belongs on the age of the oldest job, not on the length."],
      c: ["key","Workers = jobs per second × seconds per job, plus a reserve. Alarm on the age of the oldest job."], on: ["queue"], o: {"mem":{"l":"Scale by the queue","c":["5 mails/s × 0.8 s","4 processes busy","6 with a reserve, 3 pods with 2 each"],"hl":[2]}},
      f: [["queue","mem","good","4 processes busy"]], note: "triggers: [{type: redis, metadata: {listName: fast, listLength: \"20\"}}]", m: ["5 mails/s × 0.8 s","4 processes busy","6 with a reserve, 3 pods with 2 each"], hub: [["java","probes-scaling"]] },
    { tag: "SOLUTION", n: "From Python", h: "How does your program start a Job?", 
      p: ["A customer clicks *Export all my rides*, which takes ten minutes and 2 GB. Instead of keeping a worker of that size ready, the service can start a Job itself. The package `kubernetes` speaks with the API of the cluster: `config.load_incluster_config()` takes the token which every pod can have, `BatchV1Api().create_namespaced_job(…)` creates it. A manifest is nothing but a nested dict. For asyncio there is `kubernetes_asyncio`, since the normal package blocks.",
          "Three things to look out for. The pod needs a **ServiceAccount** with a Role that permits exactly `create` on `jobs` in this namespace, never `cluster-admin`; whoever breaks into the web service otherwise owns the cluster. Give the Job a name that follows from the order, `export-812`: if the request is repeated, the API answers 409 *Conflict*, and nothing runs twice. And no user input in `command`, only in arguments or variables. For many small jobs a queue remains cheaper, because each pod takes seconds to start."],
      c: ["key","A manifest is a dict. A fixed name makes creating idempotent. The smallest role possible."], on: ["ctrl"], o: {"mem":{"l":"From Python","c":["POST /exports twice for order 812","Job name export-812","201, then 409: only one runs"],"hl":[2]}},
      f: [["ctrl","mem","good","Job name export-812"]], note: "BatchV1Api().create_namespaced_job(\"rides\", body=job)", m: ["POST /exports twice for order 812","Job name export-812","201, then 409: only one runs"] },
    { tag: "THEORY", n: "The controller loop", h: "How does Kubernetes itself work?", 
      p: ["All of it, from the Deployment to the CronJob, is built upon one idea. A *controller* reads the **wanted** state, looks at the **actual** one, and takes a step in the direction of the difference. Then it begins again, forever. It reacts to levels and not to events: if a message is lost, or the controller itself crashes, the next round repairs it. This is called *reconcile*, and you can use it in any Python program which keeps two systems in agreement.",
          "An **operator** is such a loop for things of your own. You define a new kind, *CustomResourceDefinition*, for example `kind: Station` with a town and a number of docks, and your program creates all that belongs to it. In Python **kopf** makes this easy: a function with `@kopf.on.create(\"stations\")`. For well-known software there are finished ones: CloudNativePG for PostgreSQL, the Prometheus operator. Writing your own pays only if many teams need the same thing again and again; for one service a Helm chart is enough."],
      c: ["key","Read wanted, read actual, one step towards it, again. Idempotent, and lost events do no harm."], on: ["ctrl"], o: {"mem":{"l":"The controller loop","c":["wanted 3, actual 5","reconcile","2 are stopped, and in the next round there is nothing to do"],"hl":[2]}},
      f: [["ctrl","mem","good","reconcile"]], note: "@kopf.on.create(\"stations\") def create(spec, name, **_): …", m: ["wanted 3, actual 5","reconcile","2 are stopped, and in the next round there is nothing to do"] },
    { tag: "TRADE-OFF", n: "Which one?", h: "And if you have no Kubernetes?", 
      p: ["Begin small. If you need \"every night at four\" and \"send a mail afterwards\" and have one server, then `cron` with `docker compose run` and a worker beside the web service are perfectly right. Cloud services offer the same without a cluster: Cloud Run Jobs, ECS tasks, a scheduler with a queue. Kubernetes pays when many teams run many services, and it costs: updates several times a year, know-how, somebody who is on call.",
          "In the cluster: something at a fixed time is a CronJob. Many small things are a queue with workers. One large thing is a Job. If steps depend on each other, \"import, then calculate, then send, and repeat only what failed\", take a workflow tool instead of building it from CronJobs with guessed distances: Airflow, Prefect or Argo Workflows for data, Temporal for business processes that last for days. The chain of CronJobs \"at 2, 3 and 4\" breaks on the day on which the first one takes 70 minutes."],
      c: ["key","Fixed time → CronJob. Many small → queue. One large → Job. Steps with dependencies → workflow tool."], on: ["job"], o: {"mem":{"l":"Which one?","c":["import at 2, calculate at 3","the import takes 70 minutes","half the data is calculated, without an error"],"hl":[2]}},
      f: [["job","mem","good","the import takes 70 minutes"]], note: "one server, one team: cron + docker compose is a good solution", m: ["import at 2, calculate at 3","the import takes 70 minutes","half the data is calculated, without an error"] },
    { tag: "RECAP", n: "The night", h: "What do you take along?", 
      p: ["Work without a request does not live in the web process. A worker for the many small things, a Job for the large one, a CronJob for the clock, all from the same image. Every piece of work has a fixed name, so that twice does no harm. The exit code tells the truth, there is a deadline, and an alarm sounds when nothing has happened. Workers confirm afterwards, get enough time at the end, and are scaled by the queue. And under all of it runs one simple loop: wanted, actual, one step.",
          "In the bike rental company a CronJob starts at a quarter past four, ten pods with a number, 14 minutes, a unique key on customer and day. In the last weeks the server was taken away twice in the middle, and nobody noticed. The four parts of this module are now one picture: a small image, a program that can stop, a cluster with honest numbers, and work in its right place. One question is left: who builds, checks and deploys all that forty times a week? No human being. That is the next module."],
      c: ["key","Worker, Job, CronJob · a fixed name for each piece of work · confirm afterwards · alarm on silence."], on: ["work"], o: {"mem":{"l":"The night","c":["04:15, 10 pods, one of them killed","started again, the key prevents doubles","4,000 invoices, each exactly once"],"hl":[2]}},
      f: [["work","mem","good","started again, the key prevents doubles"]], note: "next module: CI/CD & release engineering", m: ["04:15, 10 pods, one of them killed","started again, the key prevents doubles","4,000 invoices, each exactly once"] },
  ],
  code: { title: 'PYTHON', name: "invoices.py", src: `import sqlite3, zlib

class ServerGone(Exception): "the server was taken away"

def run(db, customers, day, index=0, total=1, dies_after=None, key=True):
    """One pod of the Job: its own share, one short transaction per invoice."""
    written = 0
    for customer in customers:
        if zlib.crc32(customer.encode()) % total != index: continue
        with db:                                                   # invoice and mail together, or neither
            if key and not db.execute("INSERT INTO invoice VALUES (?, ?) ON CONFLICT DO NOTHING RETURNING 1", (customer, day)).fetchall():
                continue                                           # was there already
            db.execute("INSERT INTO outbox VALUES (?, ?)", (customer, day))
        written += 1
        if written == dies_after: raise ServerGone
    return written

def job(db, *args, backoff_limit=3, dies=(), **kw):
    """Kubernetes: a new pod until one ends with exit code 0."""
    for attempt in range(backoff_limit + 1):
        try: run(db, *args, dies_after=dies[attempt] if attempt < len(dies) else None, **kw); return attempt + 1
        except ServerGone: pass
    raise RuntimeError("BackoffLimitExceeded")

customers = [f"customer-{n}" for n in range(4000)]
for key in (False, True):
    db = sqlite3.connect(":memory:")
    db.executescript("CREATE TABLE invoice (customer, day, PRIMARY KEY (customer, day)); CREATE TABLE outbox (customer, day);")
    pods = job(db, customers, "2026-12-25", dies=[1900], key=key)
    mails, different = db.execute("SELECT count(*), count(DISTINCT customer) FROM outbox").fetchone()
    print(f"{'with' if key else 'without'} a unique key: {pods} pods, {mails} mails to {different} customers, {mails - different} double")

shares = [run(db, customers, "2026-12-26", index=i, total=10) for i in range(10)]
print("\\nten pods share it:", shares, "together", sum(shares))
print("with 2 s per invoice:", f"alone {4000 * 2 / 60:.0f} min, ten pods {max(shares) * 2 / 60:.0f} min")`, out: `without a unique key: 2 pods, 5900 mails to 4000 customers, 1900 double
with a unique key: 2 pods, 4000 mails to 4000 customers, 0 double

ten pods share it: [378, 385, 434, 403, 368, 404, 389, 395, 431, 413] together 4000
with 2 s per invoice: alone 133 min, ten pods 14 min
` },
  codes: [{ title: 'PYTHON', name: "lost_task.py", src: `from heapq import heappop, heappush

def simulate(jobs, grace, late, visibility=3600, deploy_at=100):
    """One worker, one deployment. Does the task get done, and how often? Times in seconds."""
    result = {}
    for name, seconds in jobs.items():
        done, events = [], [(deploy_at - 20, "start", 1)]          # the first worker begins 20 s before the deployment
        while events:
            at, what, attempt = heappop(events)
            if what == "start":
                end = at + seconds
                killed = attempt == 1 and end > deploy_at + grace
                if killed and late: heappush(events, (deploy_at + grace, "start", 2))        # back into the queue
                if not killed: done.append(end)
                if late and seconds > visibility and attempt < 3 and not killed:
                    heappush(events, (at + visibility, "start", attempt + 1))                # considered dead
        result[name] = len(done)
    return result

jobs = {"mail 2 s": 2, "report 10 min": 600, "export 2 h": 7200}
print(f"{'settings':42}", *(f"{n:>14}" for n in jobs))
for text, kw in [("default: confirm before, 30 s", dict(grace=30, late=False)), ("acks_late, 30 s", dict(grace=30, late=True)),
                 ("acks_late, 900 s", dict(grace=900, late=True)), ("acks_late, 3 h (visibility timeout 1 h!)", dict(grace=10800, late=True))]:
    print(f"{text:42}", *(f"{['lost', 'once', 'twice', '3 × or more'][n]:>14}" for n in simulate(jobs, **kw).values()))

print("\\nHow many processes? jobs per second × seconds per job")
for name, rate, seconds in [("mails", 5, 0.8), ("pictures", 2, 6), ("reports", 0.01, 300)]:
    busy = rate * seconds
    print(f"  {name:9} {busy:5.1f} busy → {int(-(-busy * 1.4 // 1))} with a reserve")`, out: `settings                                         mail 2 s  report 10 min     export 2 h
default: confirm before, 30 s                        once           lost           lost
acks_late, 30 s                                      once           once          twice
acks_late, 900 s                                     once           once          twice
acks_late, 3 h (visibility timeout 1 h!)             once           once    3 × or more

How many processes? jobs per second × seconds per job
  mails       4.0 busy → 6 with a reserve
  pictures   12.0 busy → 17 with a reserve
  reports     3.0 busy → 5 with a reserve
` }, { title: 'PYTHON', name: "reconcile.py", src: `from itertools import count

class Cluster:
    """A tiny cluster: names of pods with their image."""
    def __init__(self): self.pods, self.number = {}, count(1)
    def start(self, image): name = f"rides-{next(self.number)}"; self.pods[name] = image; return f"start {name} ({image})"
    def stop(self, name): del self.pods[name]; return f"stop {name}"

def reconcile(wanted, cluster, surge=1):
    """One step from the actual to the wanted state. None = nothing to do."""
    new = [n for n, image in cluster.pods.items() if image == wanted["image"]]
    old = [n for n in cluster.pods if n not in new]
    if len(new) < wanted["replicas"] and len(cluster.pods) < wanted["replicas"] + surge: return cluster.start(wanted["image"])
    if old: return cluster.stop(old[0])
    if len(new) > wanted["replicas"]: return cluster.stop(new[-1])

def until_calm(wanted, cluster):
    steps = []
    while step := reconcile(wanted, cluster): steps.append(step)
    return steps

cluster, wanted = Cluster(), {"image": "v1", "replicas": 3}
print("first start: ", until_calm(wanted, cluster))
print("once more:   ", until_calm(wanted, cluster), "← idempotent")
del cluster.pods["rides-2"]                                        # a server fails, nobody sends a message
print("a pod is gone:", until_calm(wanted, cluster))
wanted["image"] = "v2"
reconcile(wanted, cluster); reconcile(wanted, cluster)             # the controller itself crashes in the middle …
print("new version: ", until_calm(wanted, cluster))                # … and the next one simply goes on
wanted["replicas"] = 1
print("fewer:       ", until_calm(wanted, cluster), "| left:", cluster.pods)`, out: `first start:  ['start rides-1 (v1)', 'start rides-2 (v1)', 'start rides-3 (v1)']
once more:    [] ← idempotent
a pod is gone: ['start rides-4 (v1)']
new version:  ['start rides-6 (v2)', 'stop rides-3', 'start rides-7 (v2)', 'stop rides-4']
fewer:        ['stop rides-7', 'stop rides-6'] | left: {'rides-5': 'v2'}
` }, { title: 'PYTHON', name: "jobs.yaml", norun: true, src: `# ---- CronJob: ten pods with a number ----
apiVersion: batch/v1
kind: CronJob
metadata: {name: invoices}
spec:
  schedule: "15 4 * * *"
  timeZone: Europe/Oslo
  concurrencyPolicy: Forbid
  startingDeadlineSeconds: 3600
  jobTemplate:
    spec:
      completionMode: Indexed                                      # JOB_COMPLETION_INDEX = 0 … 9
      completions: 10
      parallelism: 10
      backoffLimit: 3
      activeDeadlineSeconds: 3600
      ttlSecondsAfterFinished: 86400
      podFailurePolicy: {rules: [{action: FailJob, onExitCodes: {operator: In, values: [42]}}]}      # wrong data: do not repeat
      template:
        spec:
          restartPolicy: Never
          containers: [{name: main, image: "registry.example.com/rides:4f2a91c", args: [python, -m, rides.invoices]}]
---
# ---- workers for one queue, scaled by its length (KEDA) ----
apiVersion: keda.sh/v1alpha1
kind: ScaledObject
metadata: {name: worker-heavy}
spec:
  scaleTargetRef: {name: worker-heavy}
  minReplicaCount: 0
  maxReplicaCount: 8
  triggers: [{type: redis, metadata: {address: "redis:6379", listName: heavy, listLength: "2"}}]
---
# ---- the same cluster from Python (package kubernetes) ----
# config.load_incluster_config()
# def start_export(order: int):
#     job = {"apiVersion": "batch/v1", "kind": "Job", "metadata": {"name": f"export-{order}"},
#            "spec": {"backoffLimit": 2, "ttlSecondsAfterFinished": 3600, "template": {"spec": {"restartPolicy": "Never",
#                     "containers": [{"name": "main", "image": IMAGE, "args": ["python", "-m", "rides.export", str(order)]}]}}}}
#     try: client.BatchV1Api().create_namespaced_job("rides", body=job)
#     except client.ApiException as e:
#         if e.status != 409: raise                                # 409: it exists already, that is fine` }],
  quiz: [["A Job catches all exceptions, logs them, and ends normally. What does Kubernetes see?",["A failure, since something is in the log","Exit code 0, so success","A timeout"],1,"Only the exit code counts. Let the exception through."],["Celery with default settings: a worker is killed in the middle of a task. What happens to the task?",["It is repeated at once","It waits in the queue","It is lost, for it was confirmed before the work"],2,"`acks_late` and `reject_on_worker_lost` bring it back."],["How should ten pods divide texts among themselves?",["By zlib.crc32(key) % 10","By hash(key) % 10","By random.choice"],0,"hash() of a text is different in each process."]],
  cheat: ["Worker (Deployment without port), Job (once), CronJob (on time). One image, different commands.","Job: exit code decides. `backoffLimit`, `activeDeadlineSeconds`, `ttlSecondsAfterFinished`, `podFailurePolicy`.","CronJob: `timeZone`, `concurrencyPolicy: Forbid`, `startingDeadlineSeconds`. Alarm if the last success is too old.","Idempotent: fixed key per piece of work, `ON CONFLICT DO NOTHING`, day as an argument instead of `today()`.","Sharing: `completionMode: Indexed` + `crc32(key) % n`, or a queue with `SKIP LOCKED`.","Celery: one Deployment per queue, set `--concurrency`, beat once with `Recreate`, `acks_late`, long grace period.","Processes = jobs/s × seconds per job × reserve. KEDA scales by queue length, down to 0.","Controller: read wanted, read actual, one step. Repeating does no harm."],
}),
/* == end kubernetes-jobs-workers == */
};
