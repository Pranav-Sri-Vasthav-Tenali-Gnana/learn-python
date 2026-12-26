import { lesson } from '../mk.js';

export default {
/* == typer-rich == */
'typer-rich': lesson({
  min: 32,
  learn: ["Turn functions into commands with type hints","Design arguments, options and defaults people understand","Ask questions safely, and work without a person too","Show tables and progress without breaking pipes","Return the right exit code and test commands","Install a tool and give it tab completion"],
  met: ["Input", "Operation", "Result"],
  boxes: [["hint","Function","code","type hints"],["cmd","Command","terminal","arguments, options"],["out","Output","chart","tables, stderr, codes"],["ship","Delivery","box","install, complete"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "A tool called plants", h: "“Which plant needs water today?”", 
      p: ["You have 14 plants and a script. It is called `plants_final2.py`, and to change something you edit line 8. Your flatmate should water while you are away. They ask: “Where do I enter the date? What does `TypeError: 'NoneType'` mean?” A script that only its author can use saves the author's time, once. A **command-line tool** saves everybody's time: `plants due`, `plants water monstera`, and with `plants --help` it explains itself.",
          "In the module on the standard library we built such tools with `argparse`. That works, but you describe each argument twice: once as a parameter of the function, once with `add_argument`. **Typer** reads the function itself. Its type hints become checks, its defaults become options, its docstring becomes the help text. Underneath works **Click**, a proven library. **Rich** makes the output readable. In this lesson `plants` grows from one function into an installed tool."],
      c: ["key","A script saves its author time. A tool with commands and help saves everybody time."], on: ["cmd"], o: {"mem":{"l":"A tool called plants","c":["python plants_final2.py, edit line 8","plants due","plants water monstera"],"hl":[2]}},
      f: [["cmd","mem","good","plants due"]], note: "plants --help   # the tool explains itself", m: ["python plants_final2.py, edit line 8","plants due","plants water monstera"] },
    { tag: "CONCEPT", n: "Functions become commands", h: "How does Typer know what my command needs?", 
      p: ["Typer looks at the signature with `inspect.signature` and the type hints. A parameter **without** a default value becomes an **argument**: it must be given, and its position counts. A parameter **with** a default becomes an **option**: `days: int = 7` turns into `--days 7`, may be left out, and its place does not matter. `bool` becomes a switch with two forms, `--dry-run/--no-dry-run`. An underscore in the name becomes a hyphen.",
          "The type decides about checking. `int` converts `\"7\"` and refuses `\"seven\"`, with a message that names the option, and exit code 2. An `Enum` allows only its values and lists them in the help. `Path` can demand that the file exists. So the function itself only sees correct values, and needs not a single line of checking. The second program builds this mechanism in 40 lines on top of `argparse`, so that nothing about it remains magic."],
      c: ["key","No default: argument. Default: option. The type hint checks and converts."], on: ["hint"], o: {"mem":{"l":"Functions become commands","c":["def due(days: int = 7)","plants due --days 3","days is the int 3"],"hl":[2]}},
      f: [["hint","mem","good","plants due --days 3"]], note: "@app.command()\\ndef due(days: int = 7): …", m: ["def due(days: int = 7)","plants due --days 3","days is the int 3"] },
    { tag: "CONCEPT", n: "More than a type", h: "Where do help texts and limits go?", 
      p: ["A hint says `int`, but not “at least 1” and not what the number means. For this there is `Annotated`: `days: Annotated[int, typer.Option(help=\"Look ahead\", min=1)] = 7`. The type stays the type, the extra information is for Typer, and the default stands where it always stands. So you can still call the function normally in a test: `due(days=3)`. In older code you see `days: int = typer.Option(7, min=1)`. There a direct call without the argument receives an `OptionInfo` object instead of 7, a well-known trap.",
          "`typer.Argument` does the same for arguments. Useful extras: a short form, `typer.Option(\"--days\", \"-d\")`, a value from the environment, `envvar=\"PLANTS_FILE\"`, a hidden option. The order in which a value is looked for is always the same: command line, then environment, then default. Write the help from the user's point of view: not “int, days”, but “Show plants that are due within this many days”."],
      c: ["warn","The old form `= typer.Option(7)` hands an `OptionInfo` object to a direct call. Use `Annotated`."], on: ["hint"], o: {"mem":{"l":"More than a type","c":["Annotated[int, typer.Option(min=1, help=…)] = 7","type, rules, default","due() still works in tests"],"hl":[2]}},
      f: [["hint","mem","good","type, rules, default"]], note: "days: Annotated[int, typer.Option(\"--days\", \"-d\", min=1)] = 7", m: ["Annotated[int, typer.Option(min=1, help=…)] = 7","type, rules, default","due() still works in tests"] },
    { tag: "CONCEPT", n: "Several commands", h: "How do git-like tools come about?", 
      p: ["With one `@app.command()` the program is the command itself. As soon as there is a second, the name comes first: `plants add`, `plants water`. This surprises many: a tool with one command called `due` is started as `plants`, not as `plants due`, until the second one is there. A `callback` changes this at once, because it belongs to the program itself. In it stand options for all commands, such as `--file` or `--verbose`, **before** the name of the command.",
          "What the callback has prepared, it puts into `ctx.obj`, and each command gets it through its parameter `ctx: typer.Context`. This is better than a global variable, since every call in a test then has its own state. Groups arise with `app.add_typer(rooms, name=\"rooms\")`, so `plants rooms list`. Name commands with verbs, and name them the same everywhere: `add`, `list`, `remove`. Whoever knows one of your tools then knows all of them."],
      c: ["key","One command: no name. Two or more: name first. A callback carries the common options."], on: ["cmd"], o: {"mem":{"l":"Several commands","c":["plants --file my.json water monstera","callback: ctx.obj = file","water(ctx, \"monstera\")"],"hl":[2]}},
      f: [["cmd","mem","good","callback: ctx.obj = file"]], note: "@app.callback()\\ndef main(ctx: typer.Context, file: Path = Path(\"plants.json\")): ctx.obj = file", m: ["plants --file my.json water monstera","callback: ctx.obj = file","water(ctx, \"monstera\")"] },
    { tag: "CONCEPT", n: "Asking questions", h: "When may a tool ask a person?", 
      p: ["`typer.prompt(\"Which room?\")` asks and waits, `typer.confirm(\"Delete 3 plants?\", abort=True)` stops at “no”. Pleasant for a person, deadly in a script: at night, in a cron job, nobody sits there, the program waits for ever or dies with `Abort`. So one rule: everything that can be asked can **also** be given as an option. `room: Annotated[str, typer.Option(prompt=True)]` does exactly this: if `--room` is given, it is not asked.",
          "For dangerous things there is the pair of question and `--yes`: `plants clear` asks, `plants clear --yes` does it. Make “no” the default. Passwords are asked with `hide_input=True` and never expected as an argument, because arguments are visible to every user of the machine in the list of processes, and stay in the history of the shell. Take them from the environment, from a file, or from the key store of the system."],
      c: ["warn","A question nobody answers hangs for ever. Each question needs an option that answers it."], on: ["cmd"], o: {"mem":{"l":"Asking questions","c":["plants clear","“Delete 14 plants? [y/N]”","in a script: plants clear --yes"],"hl":[2]}},
      f: [["cmd","mem","good","“Delete 14 plants? [y/N]”"]], note: "if not yes: typer.confirm(\"Delete all?\", abort=True)", m: ["plants clear","“Delete 14 plants? [y/N]”","in a script: plants clear --yes"] },
    { tag: "CONCEPT", n: "Tables and colour", h: "How does the output become readable?", 
      p: ["`print` of a list of tuples is readable for a programmer. With **Rich** you build a `Table`, add columns and rows, and `console.print(table)` calculates widths, breaks long texts and draws lines. Colours come from small marks in the text: `[red]due[/red]`. A trap lies here: if a plant is called `Rose [old]`, Rich takes `[old]` for a mark and may swallow it. Text from outside goes through `rich.markup.escape`, or you switch off marks with `markup=False`.",
          "Use colour as an **extra**, never as the only information. About 8 % of men cannot tell red and green apart well, and in a file there is no colour at all. So write “due” and colour it. Rich notices by itself if the output is not a terminal and then leaves out the colours. It also respects the variable `NO_COLOR`. And think about width: in a pipe Rich assumes 80 columns and cuts long cells, which is good for eyes and bad for programs."],
      c: ["warn","Text from outside goes through `escape`. `[old]` in a name is otherwise taken for a mark."], on: ["out"], o: {"mem":{"l":"Tables and colour","c":["(\"monstera\", 3)","Table","readable, coloured, cut to the width"],"hl":[2]}},
      f: [["out","mem","good","Table"]], note: "table.add_row(escape(name), \"[red]due[/red]\")", m: ["(\"monstera\", 3)","Table","readable, coloured, cut to the width"] },
    { tag: "PROBLEM", n: "People and programs", h: "Why does the pipe get rubbish?", 
      p: ["`plants due | wc -l` counts 9 plants, though only 3 are due: the lines of the table and the message “Reading file …” were counted too. A command has two outputs. **stdout** is the result, which the next program reads. **stderr** is for people: progress, hints, warnings, errors. So `Console(stderr=True)` for everything that is not the result, or `typer.echo(text, err=True)`. Then `plants due > list.txt` contains only the list, and the messages remain visible on the screen.",
          "For programs offer a form of their own: `--json`. Tables change when you make them more beautiful, and then somebody's script breaks at night. JSON is a promise: add fields, do not rename any. A good pattern is one function that **calculates** and returns data, and two that show it, one as a table, one as JSON. The calculation can then be tested without looking at a single line of output."],
      c: ["key","Result to stdout, everything else to stderr. `--json` for programs, the table for eyes."], bad: ["out"], o: {"mem":{"l":"People and programs","c":["plants due --json → stdout → jq","“Reading …” → stderr → the screen","nothing is mixed"],"hl":[2]}},
      f: [["out","mem","bad","“Reading …” → stderr → the screen"]], note: "err = Console(stderr=True); err.print(\"Reading file …\")", m: ["plants due --json → stdout → jq","“Reading …” → stderr → the screen","nothing is mixed"] },
    { tag: "CONCEPT", n: "Progress", h: "How do you show that something is happening?", 
      p: ["Watering is quick, but `plants photos` compares 2,000 pictures and takes three minutes. After ten seconds without a sign of life people press Ctrl+C. The simplest: `for photo in track(photos, description=\"Comparing\"):`. Rich draws a bar with the remaining time. If the number is unknown, a `console.status(\"Looking …\")` turns. With several bars at once you use `Progress` with one task each.",
          "Three rules. The bar belongs on **stderr**, because it is not a result. If the output is not a terminal, there must be no bar, otherwise the log contains thousands of lines or control characters; Rich notices this itself, home-made ones with `\\r` do not. And do not `print` while a bar is running, since that tears it apart; `progress.console.print` puts lines above it. Drawing costs time too: Rich draws at most ten times a second, no matter how often you advance."],
      c: ["key","From two seconds on, show progress. On stderr, and only if a person is watching."], on: ["out"], o: {"mem":{"l":"Progress","c":["for p in track(photos)","terminal: a bar","log file: no control characters"],"hl":[2]}},
      f: [["out","mem","good","terminal: a bar"]], note: "for photo in track(photos, description=\"Comparing\"): compare(photo)", m: ["for p in track(photos)","terminal: a bar","log file: no control characters"] },
    { tag: "PROBLEM", n: "Exit codes", h: "How does the caller know that it failed?", 
      p: ["A script calls `plants check && git push`. The check finds a mistake and prints it in red. The push happens nevertheless, for the program ended with code **0**, and that means “all is well”. Shell, cron, CI and every other program see only this number. 0 is success, everything else is not: 1 for “it did not work”, 2 for “called wrongly”, which Typer uses itself. In Typer: `raise typer.Exit(code=1)`. A plain `return False` changes nothing.",
          "For expected errors show **one sentence** and no traceback: “Plant ‘monstrea’ not found. Did you mean ‘monstera’?” on stderr, and code 1. For unexpected ones keep the traceback, for otherwise nobody can find the bug. Typer's own beautiful tracebacks can show the values of local variables, with passwords among them, so set `pretty_exceptions_show_locals=False` before such a log is sent to somebody. And Ctrl+C ends with a short “Aborted!”, not with 30 lines."],
      c: ["warn","Red text is not an error. Only the exit code tells the caller, and `return False` gives 0."], bad: ["out"], o: {"mem":{"l":"Exit codes","c":["check fails, code 0","&& git push runs","raise typer.Exit(1): it stops"],"hl":[2]}},
      f: [["out","mem","bad","&& git push runs"]], note: "err.print(\"not found\"); raise typer.Exit(code=1)", m: ["check fails, code 0","&& git push runs","raise typer.Exit(1): it stops"] },
    { tag: "CONCEPT", n: "Testing", h: "How do you test a command?", 
      p: ["Most of it is not tested through the command at all. The function that calculates which plants are due knows neither Typer nor output, and gets a normal test. For the thin shell around it there is `CliRunner`: `result = runner.invoke(app, [\"water\", \"monstera\"])`. It runs the program in the same process, without a new shell, and catches output and exit code: `result.exit_code`, `result.output`, `result.exception`.",
          "Answers to questions are given with `input=\"y\\n\"`, variables with `env={…}`. Test for each command: the good case, a wrong value (code 2), an expected error (code 1). Do not compare whole tables character by character, since every change in the look breaks that; check for the content or use `--json`. The most frequent confusion: `result.exit_code == 1` without an output usually is a normal exception in the code. Look into `result.exception`, or call `invoke` with `catch_exceptions=False`."],
      c: ["key","Test the calculation without the command, and the command with `CliRunner`: code and content."], on: ["hint"], o: {"mem":{"l":"Testing","c":["runner.invoke(app, [\"water\", \"x\"])","exit_code 1","“not found” in the output"],"hl":[2]}},
      f: [["hint","mem","good","exit_code 1"]], note: "result = runner.invoke(app, [\"clear\"], input=\"n\\n\");  assert result.exit_code == 1", m: ["runner.invoke(app, [\"water\", \"x\"])","exit_code 1","“not found” in the output"] },
    { tag: "CONCEPT", n: "Delivery", h: "How does it get onto another computer?", 
      p: ["In `pyproject.toml` stands: `[project.scripts]` and below it `plants = \"plants.cli:app\"`. On installation a small program `plants` is created, which imports this object and calls it. Nobody types `python -m` any more. Install tools with `uv tool install plants` or `pipx install plants`: each gets its **own** environment, so its dependencies do not disturb any other tool, and still the command is available everywhere. `uvx plants` runs it once without leaving anything behind.",
          "If Python itself is missing on the other computer, there are two ways: `uv` brings it along, or you build a file with PyInstaller, which contains everything, 20 to 60 MB. More about this in the lesson on desktop programs. Give the tool a `--version`, taken from `importlib.metadata.version(\"plants\")`, not typed in a second time. The first question about every report of a bug is: “Which version do you have?”"],
      c: ["key","`[project.scripts]` makes the command, `uv tool install` or `pipx` gives it an environment of its own."], on: ["ship"], o: {"mem":{"l":"Delivery","c":["plants = \"plants.cli:app\"","uv tool install .","plants due, in every folder"],"hl":[2]}},
      f: [["ship","mem","good","uv tool install ."]], note: "[project.scripts]\\nplants = \"plants.cli:app\"", m: ["plants = \"plants.cli:app\"","uv tool install .","plants due, in every folder"] },
    { tag: "CONCEPT", n: "Tab completion", h: "How does the shell know my options?", 
      p: ["`plants wa` and Tab gives `plants water`. For this you call `plants --install-completion` once. It writes a small function into the start file of the shell. On every Tab the shell calls the program itself, with a special variable in the environment such as `_PLANTS_COMPLETE`, and passes on what has been typed so far. The program does not run the command then, but prints the possible continuations and ends. So the completion always fits the installed version.",
          "Your own suggestions are possible: `typer.Argument(autocompletion=names)`, a function that gets the beginning and returns matching plants. Because it runs on each Tab, it must be **quick**. And this shows a general point: a tool whose start takes 0.8 seconds, because `pandas` is imported at the top, feels tough at every `--help`. Import large libraries inside the command that needs them. `python -X importtime` shows who is slow."],
      c: ["warn","Every Tab starts the program. Import heavy libraries only in the command that needs them."], on: ["ship"], o: {"mem":{"l":"Tab completion","c":["plants wa⇥","the program is started with _PLANTS_COMPLETE","“water”"],"hl":[2]}},
      f: [["ship","mem","good","the program is started with _PLANTS_COMPLETE"]], note: "def names(incomplete: str): return [n for n in load() if n.startswith(incomplete)]", m: ["plants wa⇥","the program is started with _PLANTS_COMPLETE","“water”"] },
    { tag: "RECAP", n: "plants 1.0", h: "What do we keep?", 
      p: ["From `plants_final2.py` a tool has come: three commands from three functions, checks from type hints, help from docstrings. Results go to stdout, the rest to stderr, `--json` for programs. Dangerous things ask, and `--yes` answers. It returns 0 only if it worked, is tested with `CliRunner`, and is installed with one line. The flatmate typed `plants due`, watered three plants, and asked nothing.",
          "In an interview you are rarely asked about Typer, but often: “How would you build a tool for the team?” Then name the things people notice only when they are missing: exit codes, stdout and stderr, working without a terminal, `--dry-run`, a version, one environment per tool. And when to use what: `argparse` if nothing may be installed, Click if you need full control, Typer for nearly everything else. A tool is finished when somebody else uses it without asking you."],
      c: ["key","Hints check, docstrings explain, exit codes report. Finished is it when nobody has to ask you."], on: ["ship"], o: {"mem":{"l":"plants 1.0","c":["function + hints → command → stdout / stderr / code → installed","the flatmate waters","no questions"],"hl":[2]}},
      f: [["ship","mem","good","the flatmate waters"]], note: "argparse: nothing to install · Click: full control · Typer: the rest", m: ["function + hints → command → stdout / stderr / code → installed","the flatmate waters","no questions"],
      table: [["You want","Take"],["a required value","parameter without a default"],["an option with limits","`Annotated[int, typer.Option(min=1)]`"],["common options","`@app.callback()` and `ctx.obj`"],["a question","`confirm`, plus `--yes`"],["to report failure","`raise typer.Exit(code=1)`"],["output for programs","`--json` on stdout, the rest on stderr"],["a command everywhere","`[project.scripts]`, `uv tool install`"]] },
  ],
  code: { title: 'PYTHON', name: "plants_cli.py", lib: "typer", src: `import json
import tempfile
from datetime import date, timedelta
from enum import Enum
from io import StringIO
from pathlib import Path
from typing import Annotated

import typer
from rich.console import Console
from rich.markup import escape
from rich.table import Table
from typer.testing import CliRunner

TODAY = date(2026, 3, 20)

class Room(str, Enum):
    kitchen = "kitchen"
    bath = "bath"

def due_plants(plants, today, days):                     # calculates; knows nothing of commands or output
    rows = [(name, date.fromisoformat(p["last"]) + timedelta(p["every"])) for name, p in plants.items()]
    return sorted([(day, name) for name, day in rows if day <= today + timedelta(days)])

app = typer.Typer(help="Remember when each plant was watered.")

@app.callback()
def main(ctx: typer.Context, file: Annotated[Path, typer.Option(envvar="PLANTS_FILE")] = Path("plants.json")):
    ctx.obj = file                                       # common for all commands

def load(file):
    return json.loads(file.read_text()) if file.exists() else {}

@app.command()
def add(ctx: typer.Context, name: str, every: Annotated[int, typer.Option(min=1, help="Water every so many days")] = 7, room: Room = Room.kitchen):
    """Add a plant."""
    ctx.obj.write_text(json.dumps(load(ctx.obj) | {name: {"every": every, "room": room.value, "last": "2026-03-10"}}))
    typer.echo(f"added {name}", err=True)                # a message, not a result

@app.command()
def water(ctx: typer.Context, name: str):
    """Note that a plant was watered today."""
    plants = load(ctx.obj)
    if name not in plants:
        typer.echo(f"{name!r} not found", err=True)
        raise typer.Exit(code=1)
    plants[name]["last"] = TODAY.isoformat()
    ctx.obj.write_text(json.dumps(plants))

@app.command()
def due(ctx: typer.Context, days: int = 0, as_json: Annotated[bool, typer.Option("--json")] = False):
    """Show the plants that need water."""
    found = due_plants(load(ctx.obj), TODAY, days)
    if as_json:
        return typer.echo(json.dumps([{"name": n, "due": d.isoformat()} for d, n in found]))
    table = Table("plant", "due")
    for day, name in found:
        table.add_row(escape(name), day.isoformat())
    out = StringIO()
    Console(file=out, width=60).print(table)             # no terminal, so no colours
    typer.echo(out.getvalue().rstrip())

@app.command()
def clear(ctx: typer.Context, yes: bool = False):
    """Remove all plants."""
    if not yes:
        typer.confirm(f"Remove {len(load(ctx.obj))} plants?", abort=True)
    ctx.obj.unlink()

with tempfile.TemporaryDirectory() as folder:
    env = {"PLANTS_FILE": str(Path(folder) / "p.json")}
    run = lambda *args, **kw: CliRunner().invoke(app, list(args), env=env, **kw)
    for args in (["add", "monstera"], ["add", "Rose [old]", "--every", "10"], ["add", "cactus", "--every", "30", "--room", "bath"],
                 ["add", "fern", "--every", "0"], ["add", "fern", "--room", "garage"], ["water", "monstrea"], ["water", "monstera"]):
        print(f"plants {' '.join(args):<40} exit code {run(*args).exit_code}")
    print(run("due").output)
    print(run("due", "--days", "10", "--json").output)
    print("clear, answer n:", run("clear", input="n\\n").exit_code, "| clear --yes:", run("clear", "--yes").exit_code)`, out: `plants add monstera                             exit code 0
plants add Rose [old] --every 10                exit code 0
plants add cactus --every 30 --room bath        exit code 0
plants add fern --every 0                       exit code 2
plants add fern --room garage                   exit code 2
plants water monstrea                           exit code 1
plants water monstera                           exit code 0
┌────────────┬────────────┐
│ plant      │ due        │
├────────────┼────────────┤
│ Rose [old] │ 2026-03-20 │
└────────────┴────────────┘

[{"name": "Rose [old]", "due": "2026-03-20"}, {"name": "monstera", "due": "2026-03-27"}]

clear, answer n: 1 | clear --yes: 0
` },
  codes: [{ title: 'PYTHON', name: "tiny_typer.py", src: `import argparse
import enum
import inspect
import sys
from typing import Annotated, get_args, get_origin, get_type_hints

class Option:                                            # what stands in Annotated
    def __init__(self, help="", min=None):
        self.help, self.min = help, min

class Tiny:
    def __init__(self):
        self.commands = {}

    def command(self, f):
        self.commands[f.__name__.replace("_", "-")] = f
        return f                                         # the function remains a normal function

    def parser(self, name, f):
        p = argparse.ArgumentParser(prog=f"plants {name}", description=inspect.getdoc(f))
        hints = get_type_hints(f, include_extras=True)
        for key, par in inspect.signature(f).parameters.items():
            kind, extra = hints.get(key, str), Option()
            if get_origin(kind) is Annotated:
                kind, extra = get_args(kind)[:2]
            if par.default is inspect.Parameter.empty:   # no default: argument
                p.add_argument(key, type=kind, help=extra.help)
            elif kind is bool:                           # bool: a switch
                p.add_argument("--" + key.replace("_", "-"), action=argparse.BooleanOptionalAction, default=par.default)
            else:                                        # default: option
                p.add_argument("--" + key.replace("_", "-"), type=self.check(kind, extra), default=par.default, help=extra.help)
        return p

    def check(self, kind, extra):
        def convert(text):
            value = kind(text)
            if extra.min is not None and value < extra.min:
                raise argparse.ArgumentTypeError(f"{value} is less than {extra.min}")
            return value
        convert.__name__ = kind.__name__
        return convert

    def run(self, line):                                 # returns the exit code
        name, *rest = line.split()
        if name not in self.commands:
            print(f"no command {name!r}; there are: {', '.join(self.commands)}")
            return 2
        try:
            f = self.commands[name]
            f(**vars(self.parser(name, f).parse_args(rest)))
        except SystemExit as e:                          # argparse reports wrong values like this
            return e.code
        return 0

app = Tiny()

class Room(enum.Enum):
    kitchen = "kitchen"
    bath = "bath"

@app.command
def add(name: str, every: Annotated[int, Option("days between watering", min=1)] = 7, room: Room = Room.kitchen, dry_run: bool = False):
    """Add a plant."""
    print(f"   {name}: every {every!r} days, {room}, dry_run={dry_run}")

@app.command
def water(name: str):
    if name != "monstera":
        raise SystemExit(1)
    print("   watered")

sys.stderr = sys.stdout                                  # only so that the messages appear here
for line in ("add monstera", "add fern --every 3 --room bath --dry-run", "add fern --every 0", "water monstera", "water monstrea", "wter x"):
    print(f"$ plants {line}")
    print("   exit code", app.run(line))
add("called directly")                                   # and in a test just a function`, out: `$ plants add monstera
   monstera: every 7 days, Room.kitchen, dry_run=False
   exit code 0
$ plants add fern --every 3 --room bath --dry-run
   fern: every 3 days, Room.bath, dry_run=True
   exit code 0
$ plants add fern --every 0
usage: plants add [-h] [--every EVERY] [--room ROOM]
                  [--dry-run | --no-dry-run]
                  name
plants add: error: argument --every: 0 is less than 1
   exit code 2
$ plants water monstera
   watered
   exit code 0
$ plants water monstrea
   exit code 1
$ plants wter x
no command 'wter'; there are: add, water
   exit code 2
   called directly: every 7 days, Room.kitchen, dry_run=False
` }],
  quiz: [["What does Typer make of `days: int = 7`?",["A required argument","An option `--days` with the default 7, checked as an int","A question to the user"],1,"A default makes an option, no default an argument."],["A check fails and prints a red message, but `plants check && git push` pushes. Why?",["Red goes to stderr","The program ended with exit code 0","The shell ignores Python"],1,"Use `raise typer.Exit(code=1)`. The caller only sees the number."],["Where do progress bars and hints belong?",["On stdout","On stderr","Into a file"],1,"stdout is for the result, so that pipes and files stay clean."]],
  cheat: ["Without a default: argument. With a default: option. Hint: check.","`Annotated[int, typer.Option(min=1, help=\"…\")] = 7`.","Common options in `@app.callback()`, state in `ctx.obj`.","Every question needs an option that answers it: `--yes`.","Result → stdout, the rest → stderr, `--json` for programs.","`raise typer.Exit(code=1)`; `return False` gives 0.","`CliRunner().invoke(app, [...], input=\"y\\n\")` → `exit_code`, `output`.","`[project.scripts]` + `uv tool install`; heavy imports inside the command."],
}),
/* == end typer-rich == */
};
