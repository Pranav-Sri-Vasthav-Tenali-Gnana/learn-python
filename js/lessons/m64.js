import { lesson } from '../mk.js';

export default {
/* == typer-rich == */
'typer-rich': lesson({
  min: 32,
  learn: ["Turn functions into commands with type hints","Design arguments, options and defaults people understand","Ask questions safely, and work without a person too","Show tables and progress without breaking pipes","Return the right exit code and test commands","Install a tool and give it tab completion"],
  met: ["Input", "Operation", "Result"],
  boxes: [["hint","Function","code","type hints"],["cmd","Command","tool","arguments, options"],["out","Output","chart","tables, stderr, codes"],["ship","Delivery","box","install, complete"]],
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
/* == automation-scripts == */
'automation-scripts': lesson({
  min: 32,
  learn: ["Separate the plan from the action, and get a dry run for free","Write scripts that may run twice without damage","Survive a crash in the middle of the work","Keep two runs from disturbing each other","Log so that you understand the night in the morning","Ship a script in one file with PEP 723"],
  met: ["Input", "Operation", "Result"],
  boxes: [["plan","Plan","search","only reads"],["do","Action","tool","small safe steps"],["guard","Guard","shield","lock, limits, retries"],["log","Trace","code","log, exit code"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "A script at night", h: "“What did it do at two in the morning?”", 
      p: ["A small carpenter's shop scans its receipts. The scanner puts files such as `2026-03-14_timber_212.40.pdf` into the folder `inbox`. A script of 15 lines moves them to `archive/2026/03`. On your computer it works. Then it runs every night on the server, and one morning 40 receipts are missing, the folder contains half a file, and nobody knows what happened. The script was right. It was just not made for the night.",
          "A program that you start yourself has a guard: you. You see the error, you press Ctrl+C, you do not start it twice. A script that runs alone has to bring all this along. This lesson builds the same script again, with six properties: it can **show** what it would do, may be **repeated**, survives a **crash**, never runs **twice at once**, **reports**, and brings its **packages** along."],
      c: ["key","An unattended script must do by itself what you do while watching."], on: ["plan"], o: {"mem":{"l":"A script at night","c":["15 lines that work","at night, alone","repeatable, safe, traceable"],"hl":[2]}},
      f: [["plan","mem","good","at night, alone"]], note: "2026-03-14_timber_212.40.pdf → archive/2026/03/", m: ["15 lines that work","at night, alone","repeatable, safe, traceable"] },
    { tag: "THEORY", n: "Plan, then act", h: "Why should the script first write a list?", 
      p: ["The first version runs through the folder and moves each file at once. Looking and changing are mixed. If file 23 has an odd name, 22 have already been moved. Better are two functions. `plan(inbox, archive)` **only reads** and returns a list of actions, for example `Move(source, target)`. `apply(actions)` carries out the list and decides nothing any more.",
          "From this separation you get a lot. You can test the plan without moving a file, since it is just a list to compare. You can print it, count it and stop if it looks strange. All problems are known **before** the first change. Large tools work the same way: Terraform has `plan` and `apply`, a database migration shows its SQL, `rsync` has `--dry-run`. The plan is ordinary data, so use a frozen dataclass or a tuple for each action."],
      c: ["key","One function reads and decides, another one acts. Between them lies a list you can look at."], on: ["plan"], o: {"mem":{"l":"Plan, then act","c":["plan(inbox) → [Move, Move, Move]","look, count, check","apply(moves)"],"hl":[2]}},
      f: [["plan","mem","good","look, count, check"]], note: "moves, problems = plan(inbox, archive)   # nothing has changed yet", m: ["plan(inbox) → [Move, Move, Move]","look, count, check","apply(moves)"] },
    { tag: "CONCEPT", n: "Dry run", h: "How do I try it on real data?", 
      p: ["With the plan the **dry run** is one line: `if dry_run: print the plan; return`. Compare this with the usual way, an `if not dry_run:` in front of each of the nine places that change something. One place is forgotten, and the dry run deletes. With a plan there is just one place, and the dry run shows exactly the list that would be carried out, not a second version of the logic.",
          "What should be the default? For a script that a person starts and that deletes or sends, let the dry run be the normal case, and `--apply` makes it real. For the nightly job `--apply` stands in the crontab. One limit remains: a dry run shows the world **now**. Between looking and acting a file may disappear, so `apply` must still handle errors. And a dry run finds no missing write permission, if you do not check for it."],
      c: ["warn","Many `if not dry_run` in the code: one is always forgotten. Decide once, between plan and action."], on: ["plan"], o: {"mem":{"l":"Dry run","c":["sort_scans.py","3 moves, 1 problem, nothing changed","sort_scans.py --apply"],"hl":[2]}},
      f: [["plan","mem","good","3 moves, 1 problem, nothing changed"]], note: "if not args.apply: return show(moves)", m: ["sort_scans.py","3 moves, 1 problem, nothing changed","sort_scans.py --apply"] },
    { tag: "CONCEPT", n: "Idempotence", h: "What happens if it runs twice?", 
      p: ["A job is **idempotent** if a second run changes nothing more. This is the most important property of all, because then the answer to nearly every trouble is: start it again. Describe the **state** you want, not the step. “The folder exists” instead of “create the folder”: `mkdir(parents=True, exist_ok=True)`. “The line stands in the file” instead of “append the line”. “The file is gone” instead of “delete it”: `unlink(missing_ok=True)`.",
          "Not everything has a natural state. A mail that was sent twice is there twice. Such steps need a **memory**: write the number of the invoice into a small table (`sqlite3`), with a unique key, and look there before sending. For money, pass the same key along to the service, so that it recognises the repetition itself. The lesson on idempotency in the module on distributed systems goes deeper. Test it simply: run the script twice, and the second plan has to be empty."],
      c: ["key","Describe the state, not the step. Then the cure for a broken night is: run it again."], on: ["do"], o: {"mem":{"l":"Idempotence","c":["append the line: 1, 2, 3 times","the line is there","second run: 0 actions"],"hl":[2]}},
      f: [["do","mem","good","the line is there"]], note: "folder.mkdir(parents=True, exist_ok=True); file.unlink(missing_ok=True)", m: ["append the line: 1, 2, 3 times","the line is there","second run: 0 actions"] },
    { tag: "PROBLEM", n: "Half a file", h: "What if the power fails in the middle?", 
      p: ["`shutil.copy` writes a file bit by bit. If the process dies at 60 %, the target exists, has the right name and is broken. The next run sees “already there” and skips it. So never write directly under the final name. Write to `x.pdf.part` in the **same folder** and then call `os.replace(part, target)`. The renaming is atomic: everyone sees either the old state or the complete new one, never half of it.",
          "The order matters too. First copy, then rename, then delete the source. Whenever it dies, there is at least one complete receipt, and the next run does the rest. The other way round there is a moment with none. Between two drives `os.replace` fails with an `OSError`, so the temporary file must lie beside the target, not in `/tmp`. If it has to survive a power failure, call `flush` and `os.fsync` before renaming."],
      c: ["warn","`os.replace` works only within one file system. Put the temporary file beside the target."], bad: ["do"], o: {"mem":{"l":"Half a file","c":["x.pdf.part 60 % ✗ crash","x.pdf does not exist yet","the next run begins anew"],"hl":[2]}},
      f: [["do","mem","bad","x.pdf does not exist yet"]], note: "write(part); os.replace(part, target); source.unlink()", m: ["x.pdf.part 60 % ✗ crash","x.pdf does not exist yet","the next run begins anew"] },
    { tag: "PROBLEM", n: "Two at once", h: "What if the last run is not finished yet?", 
      p: ["The job starts every ten minutes. On the last day of the month there are so many receipts that it takes twelve. Now two run at the same time, both have made the same plan, and the second finds files that are gone. So a run takes a **lock** first. The simplest is a file which only one can create: `os.open(path, os.O_CREAT | os.O_EXCL)`. If it exists, the call raises `FileExistsError`, and the script ends quietly.",
          "“First look with `exists()`, then create” is not enough, since both can look at the same moment. But a lock file has a weakness: after `kill -9` or a power failure it stays, and then the job never runs again. Locks of the operating system disappear with the process: `fcntl.flock` on Linux and macOS, `msvcrt.locking` on Windows. The package `filelock` wraps both: `with FileLock(\"sort.lock\", timeout=0):`. On several computers you need a lock in the database or in Redis."],
      c: ["warn","`exists()` and then create is a race. And a lock file without an owner blocks for ever."], bad: ["guard"], o: {"mem":{"l":"Two at once","c":["run A holds the lock","run B: busy, ends","A dies: the system frees the lock"],"hl":[2]}},
      f: [["guard","mem","bad","run B: busy, ends"]], note: "with FileLock(\"sort.lock\", timeout=0): run()", m: ["run A holds the lock","run B: busy, ends","A dies: the system frees the lock"] },
    { tag: "CONCEPT", n: "Seat belts", h: "How do I limit the damage of my own mistake?", 
      p: ["Every automation will be wrong one day. The question is how expensive that becomes. Move instead of deleting: into a folder `trash/2026-03-20`, which is emptied after 30 days. Never overwrite silently: if the target exists and has different content, this is a **problem** for a person. And check your configuration: with an empty variable, `Path(\"\") / \"archive\"` is a folder you did not mean.",
          "The strongest belt is a **limit**: if the plan wants to delete more than 20 files or more than 10 % of all, the script stops and asks for `--force`. An empty source is the classic. A drive is not connected, the folder looks empty, and a faithful synchronisation deletes everything in the target. A plan of 4,000 deletions, where there are usually three, shows this before it happens. The check costs two lines, because the plan is a list with a length."],
      c: ["key","Move instead of deleting, stop instead of overwriting, and a limit for unusual plans."], on: ["guard"], o: {"mem":{"l":"Seat belts","c":["usually 3 deletions","today 4,000, drive missing","stop, exit code 1"],"hl":[2]}},
      f: [["guard","mem","good","today 4,000, drive missing"]], note: "if len(deletions) > max(20, 0.1 * total): raise SystemExit(\"too many deletions\")", m: ["usually 3 deletions","today 4,000, drive missing","stop, exit code 1"] },
    { tag: "CONCEPT", n: "Other programs", h: "How do I call git, ffmpeg or pdftotext?", 
      p: ["`subprocess.run([\"pdftotext\", str(file), \"-\"], capture_output=True, text=True, timeout=60, check=True)`. Every part of it has a reason. The **list** instead of one text: a file called `a; rm -rf ~.pdf` stays a file name, because no shell reads it. `check=True` turns an exit code other than 0 into a `CalledProcessError`; without it the script goes on as if nothing had happened. `timeout` ends a program that hangs.",
          "Leave out `shell=True`. Pipes and wildcards you do in Python anyway, with `glob` and `input=`. In the log put the command and `e.stderr`, because the message of the exception alone only says “returned non-zero exit status 1”. A second surprise at night: cron has a very short `PATH`, so `pdftotext` is not found although it works by hand. `shutil.which(\"pdftotext\")` at the start tells you this at once and in a clear sentence."],
      c: ["warn","Without `check=True` a failed command goes unnoticed. Without `timeout` it can hang for ever."], on: ["do"], o: {"mem":{"l":"Other programs","c":["[\"pdftotext\", file, \"-\"]","exit code 1 + stderr","CalledProcessError"],"hl":[2]}},
      f: [["do","mem","good","exit code 1 + stderr"]], note: "subprocess.run([...], check=True, timeout=60, capture_output=True, text=True)", m: ["[\"pdftotext\", file, \"-\"]","exit code 1 + stderr","CalledProcessError"] },
    { tag: "CONCEPT", n: "Try again", h: "Which errors disappear by themselves?", 
      p: ["The exchange rate comes from the network, and at 2:00 the service restarts for a minute. It would be silly if the whole night failed because of that. So try again, with growing pauses: 1, 2, 4, 8 seconds, and a little chance on top, so that not all clients come back at the same moment. After five attempts give up, with the last error. A **time limit** for each attempt belongs to it, for without it the first one hangs until morning.",
          "But repeat only what can change. A timeout, a broken connection, status 503 or 429: yes. Status 404, a wrong password, a `KeyError` in your code: no, the fifth attempt gives the same answer, and five wrong passwords block the account. Repeat only what is idempotent. And look at the level: one failed receipt out of 200 should not end the run. Note it, go on, and report at the end “199 done, 1 failed”, with an exit code of 1."],
      c: ["key","Repeat what passes: timeouts, 503. Never what stays: 404, wrong password, a bug."], on: ["guard"], o: {"mem":{"l":"Try again","c":["503 → 1 s → 503 → 2 s → 200","404: stop at once","5 attempts, then an error"],"hl":[2]}},
      f: [["guard","mem","good","404: stop at once"]], note: "except (TimeoutError, ConnectionError): sleep(2 ** attempt + random())", m: ["503 → 1 s → 503 → 2 s → 200","404: stop at once","5 attempts, then an error"] },
    { tag: "CONCEPT", n: "Traces", h: "What do I need to know in the morning?", 
      p: ["`print` disappears at night, or cron sends it as a mail that nobody reads. Use `logging` with a time, a level and a file: `RotatingFileHandler(\"sort.log\", maxBytes=1_000_000, backupCount=5)` never needs more than about 6 MB. At the beginning log version, options and folders. For each **change** log one line with source and target. At the end one line with numbers: `moved=41 skipped=3 failed=1 seconds=12.4`. This line answers nine of ten questions.",
          "Take care with three things. A run number in every line keeps two runs apart in the same file. Log unexpected errors with `log.exception`, which adds the traceback. And no secrets: a password in the log is a password in the backup and in the ticket. If the script works in a container or under systemd, write to stderr instead of a file, since the system collects it there. The module on the standard library shows how to configure all this."],
      c: ["key","One line per change and one line of numbers at the end. This is your eye on the night."], on: ["log"], o: {"mem":{"l":"Traces","c":["moved 2026-03-14_timber… → archive/2026/03","run=7f3a","moved=41 skipped=3 failed=1"],"hl":[2]}},
      f: [["log","mem","good","run=7f3a"]], note: "log.info(\"run=%s moved=%d skipped=%d failed=%d\", run, 41, 3, 1)", m: ["moved 2026-03-14_timber… → archive/2026/03","run=7f3a","moved=41 skipped=3 failed=1"] },
    { tag: "CONCEPT", n: "One file, all packages", h: "How do I pass on a script that needs httpx?", 
      p: ["The colleague gets `rates.py` and sees `ModuleNotFoundError: No module named 'httpx'`. Then follow an environment, a `requirements.txt`, an explanation. For one single file that is a lot. Since **PEP 723** the script says itself what it needs, in a comment block at the top: `# /// script`, then lines in TOML with `requires-python` and `dependencies`, then `# ///`. For Python it is just a comment, so the file still runs normally.",
          "Tools read the block. `uv run rates.py` creates a matching environment in its cache, which takes a second the first time and almost nothing afterwards, and starts the script in it. `pipx run rates.py` can do it as well. `uv add --script rates.py httpx` writes the entry for you, and `uv lock --script rates.py` fixes the exact versions in a file beside it. Give the versions a lower and an upper limit, otherwise the script that nobody has touched breaks in two years."],
      c: ["key","The script carries the list of its packages itself. `uv run` builds the environment from it."], on: ["log"], o: {"mem":{"l":"One file, all packages","c":["# dependencies = [\"httpx>=0.28,<1\"]","uv run rates.py","environment in the cache"],"hl":[2]}},
      f: [["log","mem","good","uv run rates.py"]], note: "# /// script\\n# dependencies = [\"httpx>=0.28,<1\"]\\n# ///", m: ["# dependencies = [\"httpx>=0.28,<1\"]","uv run rates.py","environment in the cache"] },
    { tag: "CONCEPT", n: "A clean end", h: "How does somebody notice that it did not run?", 
      p: ["The exit code tells the caller how it was: 0 for success, everything else for failure. So `sys.exit(main())`, and `main` returns a number. Being stopped is an end too. Ctrl+C raises `KeyboardInterrupt`, and `finally` tidies up. But `systemctl stop` and `docker stop` send **SIGTERM**, and there Python ends at once, without `finally`. One line helps: a handler that calls `sys.exit(143)`, which turns the signal into an ordinary exception.",
          "An alarm on failure is not enough, because a script that **does not start at all** reports nothing. The computer is off, the crontab was deleted, and for three months there is no backup. Turn it round: after every success the script reports “I was here”, to a monitoring service or as a file with a time. The service raises the alarm when the sign of life is **missing**. This is called a dead man's switch, and it finds failures that no `except` ever sees."],
      c: ["warn","No error message does not mean that it worked. Watch for the missing sign of success."], on: ["log"], o: {"mem":{"l":"A clean end","c":["success → ping","no ping by 3:00","alarm, even if the computer is off"],"hl":[2]}},
      f: [["log","mem","good","no ping by 3:00"]], note: "signal.signal(signal.SIGTERM, lambda *_: sys.exit(143))", m: ["success → ping","no ping by 3:00","alarm, even if the computer is off"] },
    { tag: "RECAP", n: "The next night", h: "What do we keep?", 
      p: ["The carpenter's script now has 100 lines instead of 15. It plans before it acts, and shows the plan without `--apply`. It writes under a temporary name, renames, and deletes the source last. A lock keeps the second run away. If a drive is missing, the limit stops it. In the morning there is one line: `moved=41 skipped=3 failed=1`. The one was a receipt with an odd name, and a person looked at it.",
          "“How do you make a script fit for production?” is a popular interview question, because it needs no framework, only experience. Do not start with tools. Say: what happens if it runs **twice**, if it **dies in the middle**, if two run **at once**, if it does **not run at all**? Each of these questions has one answer from this lesson. Whoever asks them unprompted has cleaned up after a bad night before."],
      c: ["key","Four questions: twice, half, at once, not at all. Every script needs an answer to each."], on: ["plan"], o: {"mem":{"l":"The next night","c":["twice · half · at once · not at all","plan, replace, lock, sign of life","quiet nights"],"hl":[2]}},
      f: [["plan","mem","good","plan, replace, lock, sign of life"]], note: "plan → lock → apply → log → exit code → sign of life", m: ["twice · half · at once · not at all","plan, replace, lock, sign of life","quiet nights"],
      table: [["What if …","Answer"],["I want to see it first","plan and dry run, `--apply` for real"],["it runs twice","describe the state, second plan empty"],["it dies in the middle","temporary name, then `os.replace`"],["two run at once","a lock of the operating system, `filelock`"],["the plan is absurd","a limit, trash instead of deletion"],["the network is gone","time limit, pauses 1, 2, 4, then give up"],["it does not run at all","alarm on a missing sign of life"],["a package is missing","PEP 723 and `uv run`"]] },
  ],
  code: { title: 'PYTHON', name: "sort_scans.py", src: `import os
import re
import shutil
import tempfile
from contextlib import contextmanager
from dataclasses import dataclass
from pathlib import Path

NAME = re.compile(r"(\\d{4})-(\\d{2})-\\d{2}_.+\\.pdf")

@dataclass(frozen=True)
class Move:
    source: Path
    target: Path

def plan(inbox, archive):                                # only reads
    moves, problems = [], []
    for file in sorted(inbox.iterdir()):
        m = NAME.fullmatch(file.name)
        if not m:
            problems.append(f"{file.name}: name not understood")
            continue
        target = archive / m[1] / m[2] / file.name
        if target.exists() and target.read_bytes() != file.read_bytes():
            problems.append(f"{file.name}: a different file is already there")
        else:
            moves.append(Move(file, target))
    return moves, problems

def move(m, crash=False):                                # may be interrupted anywhere
    m.target.parent.mkdir(parents=True, exist_ok=True)
    part = m.target.with_name(m.target.name + ".part")
    shutil.copyfile(m.source, part)
    if crash:
        raise KeyboardInterrupt
    os.replace(part, m.target)                           # atomic: all or nothing
    m.source.unlink()                                    # the source goes last

class Busy(Exception):
    pass

@contextmanager
def only_one(path):
    try:
        os.close(os.open(path, os.O_CREAT | os.O_EXCL | os.O_WRONLY))
    except FileExistsError:
        raise Busy from None
    try:
        yield
    finally:
        os.unlink(path)

def run(base, apply=False, limit=20, crash_at=None):     # returns the exit code
    try:
        with only_one(base / "sort.lock"):
            moves, problems = plan(base / "inbox", base / "archive")
            for text in problems:
                print("   problem:", text)
            if len(moves) > limit:
                print(f"   {len(moves)} moves, limit is {limit}: stopped")
                return 1
            if not apply:
                print("   would move:", [m.source.name[:16] for m in moves])
                return 0
            for i, m in enumerate(moves):
                move(m, crash=i == crash_at)
            print(f"   moved={len(moves)} problems={len(problems)}")
            return 1 if problems else 0
    except Busy:
        print("   another run is still working")
        return 0

def files(folder):
    return sorted(p.name for p in folder.rglob("*") if p.is_file())

with tempfile.TemporaryDirectory() as folder:
    base = Path(folder)
    (base / "inbox").mkdir()
    for name in ("2026-03-14_timber.pdf", "2026-03-15_screws.pdf", "2026-04-01_glue.pdf", "scan0001.pdf"):
        (base / "inbox" / name).write_text("receipt " + name)
    print("dry run");                run(base)
    print("crash at the second")
    try:
        run(base, apply=True, crash_at=1)
    except KeyboardInterrupt:
        print("   archive:", files(base / "archive"), "| inbox:", len(files(base / "inbox")))
    print("run again");              print("   exit code", run(base, apply=True))
    print("   archive:", files(base / "archive"))
    (base / "inbox" / "scan0001.pdf").unlink()
    print("once more");              print("   exit code", run(base, apply=True))
    with only_one(base / "sort.lock"):
        print("while another one runs"); run(base, apply=True)
    print("limit 0, one new file")
    (base / "inbox" / "2026-04-02_oil.pdf").write_text("x")
    print("   exit code", run(base, apply=True, limit=0))`, out: `dry run
   problem: scan0001.pdf: name not understood
   would move: ['2026-03-14_timbe', '2026-03-15_screw', '2026-04-01_glue.']
crash at the second
   problem: scan0001.pdf: name not understood
   archive: ['2026-03-14_timber.pdf', '2026-03-15_screws.pdf.part'] | inbox: 3
run again
   problem: scan0001.pdf: name not understood
   moved=2 problems=1
   exit code 1
   archive: ['2026-03-14_timber.pdf', '2026-03-15_screws.pdf', '2026-04-01_glue.pdf']
once more
   moved=0 problems=0
   exit code 0
while another one runs
   another run is still working
limit 0, one new file
   1 moves, limit is 0: stopped
   exit code 1
` },
  codes: [{ title: 'PYTHON', name: "inline_metadata.py", src: `import re
import tomllib

SCRIPT = '''
# /// script
# requires-python = ">=3.12"
# dependencies = [
#     "httpx>=0.28,<1",
#     "rich",
# ]
# ///
"""Print today's exchange rates."""
import httpx
'''
BLOCK = re.compile(r"(?m)^# /// (?P<type>[a-zA-Z0-9-]+)$\\s(?P<content>(^#(| .*)$\\s)+)^# ///$")   # the pattern from PEP 723

def metadata(source):                                    # this is what uv and pipx do first
    found = [m for m in BLOCK.finditer(source) if m["type"] == "script"]
    if len(found) > 1:
        raise ValueError("more than one script block")
    if not found:
        return None
    lines = found[0]["content"].splitlines()
    return tomllib.loads("\\n".join(line[2:] if line.startswith("# ") else line[1:] for line in lines))

data = metadata(SCRIPT)
print("needs Python", data["requires-python"])
for package in data["dependencies"]:
    print("needs", package)
print("a normal script:", metadata("print('hello')"))
print("for Python it is only a comment:", compile(SCRIPT, "rates.py", "exec").co_consts[0])
try:
    metadata(SCRIPT + SCRIPT)
except ValueError as e:
    print("two blocks:", e)`, out: `needs Python >=3.12
needs httpx>=0.28,<1
needs rich
a normal script: None
for Python it is only a comment: Print today's exchange rates.
two blocks: more than one script block
` }, { title: 'PYTHON', name: "rates.py", norun: true, src: `#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.12"
# dependencies = ["httpx>=0.28,<1", "filelock>=3.17,<4"]
# ///
"""Fetch the exchange rate every night. Start: uv run rates.py --apply"""
import argparse
import logging
import os
import signal
import sys
from logging.handlers import RotatingFileHandler
from pathlib import Path

import httpx
from filelock import FileLock, Timeout

log = logging.getLogger("rates")

def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--apply", action="store_true", help="write the file (otherwise only show it)")
    parser.add_argument("--target", type=Path, default=Path("rate.txt"))
    args = parser.parse_args()
    signal.signal(signal.SIGTERM, lambda *_: sys.exit(143))      # so that finally and with still run
    logging.basicConfig(level="INFO", format="%(asctime)s %(levelname)s %(message)s",
                        handlers=[RotatingFileHandler("rates.log", maxBytes=1_000_000, backupCount=5)])
    try:
        with FileLock("rates.lock", timeout=0):                  # freed by the system if the process dies
            answer = httpx.get(os.environ["RATES_URL"], timeout=10)
            answer.raise_for_status()
            text = str(answer.json()["EUR"])
            if not args.apply:
                print("would write:", text)
                return 0
            part = args.target.with_suffix(".part")
            part.write_text(text)
            os.replace(part, args.target)
            log.info("written=%s", text)
            return 0
    except Timeout:
        log.info("another run is still working")
        return 0
    except Exception:
        log.exception("failed")
        return 1

if __name__ == "__main__":
    sys.exit(main())` }],
  quiz: [["Why does a script first make a plan and then act?",["It becomes faster","The plan can be shown, tested and limited before anything changes","Python requires it"],1,"A dry run is then a single `if` between the two."],["The process dies while copying. What prevents half a file under the final name?",["`shutil.copy` with `check=True`","Writing to a temporary name beside the target, then `os.replace`","A lock"],1,"Renaming within one file system is atomic."],["How do you notice that a nightly job does not start at all?",["By its error mail","By the alarm on a missing sign of success","By its exit code"],1,"What does not run cannot report. So watch for the missing success."]],
  cheat: ["`plan()` only reads, `apply()` only acts; dry run = show the plan.","Idempotent: `mkdir(exist_ok=True)`, `unlink(missing_ok=True)`; second plan empty.","Write `x.part` beside the target, `os.replace`, delete the source last.","`with FileLock(\"job.lock\", timeout=0):` the system frees it after a crash.","Limit unusual plans; trash instead of deletion; never overwrite silently.","`subprocess.run([...], check=True, timeout=60)`, no `shell=True`.","Repeat only what passes: 1, 2, 4 s with chance, then give up.","`# /// script` + `uv run x.py`; exit code; sign of life after success."],
}),
/* == end automation-scripts == */
};
