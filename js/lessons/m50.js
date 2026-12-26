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
};
