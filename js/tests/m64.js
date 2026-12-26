export default {
/* == typer-rich == */
'typer-rich': [
  ["m", "What does Typer make of a parameter without a default value?", ["A required argument","An option","A question","An error"], 0, "With a default value it becomes an option."],
  ["m", "What becomes of `dry_run: bool = False`?", ["`--dry_run=False`","An argument that takes `true` or `false`","A switch `--dry-run/--no-dry-run`","Nothing, `bool` is not supported"], 2, "Underscores become hyphens, and `bool` becomes a pair of switches."],
  ["m", "A user gives `--days seven` for `days: int = 7`. What happens?", ["`days` is the text “seven”","Typer reports the wrong value and ends with exit code 2","`days` becomes 7","The function gets a `ValueError`"], 1, "The function only ever sees correct values."],
  ["m", "Why is `Annotated[int, typer.Option(min=1)] = 7` better than `int = typer.Option(7, min=1)`?", ["It is shorter","It is faster","Only this form knows `min`","A direct call without the argument gets 7 and not an `OptionInfo` object"], 3, "So the function can be tested like any other."],
  ["m", "A program has exactly one `@app.command()` called `due`. How is it started?", ["`plants`, without the name of the command","`plants due`","`plants --due`","`due plants`"], 0, "Only with a second command, or with a callback, does the name appear."],
  ["m", "Where do options such as `--file` go that apply to all commands?", ["Into each command again","Into a global variable","Into the function with `@app.callback()`, which passes them on in `ctx.obj`","Into the docstring"], 2, "They stand before the name of the command."],
  ["m", "In which order does Typer look for the value of an option with `envvar`?", ["Environment, command line, default","Command line, environment, default","Default, environment, command line","Only the environment"], 1, "What stands nearest to the call wins."],
  ["m", "A tool asks “Delete everything? [y/N]”. What must it also offer?", ["A second question","A sound","A longer text","An option such as `--yes` that answers the question"], 3, "In cron or CI nobody sits there to answer."],
  ["m", "Why should a password not be an argument?", ["Arguments are visible in the list of processes and in the history of the shell","Arguments may only be numbers","It would be too long","Typer would print it"], 0, "Use the environment, a file, or a question with `hide_input=True`."],
  ["m", "A plant is called `Rose [old]`. What do you do before printing it with Rich?", ["Delete the brackets","Print it twice","`rich.markup.escape(name)`","Nothing at all"], 2, "Otherwise `[old]` may be taken for a mark."],
  ["m", "What belongs on stdout?", ["Progress bars","The result of the command","Warnings","“Reading file …”"], 1, "Everything else goes to stderr, so that pipes stay clean."],
  ["m", "Why offer `--json` in addition to a table?", ["Tables cannot be printed","JSON is more beautiful","Rich requires it","Programs can rely on it, while the look of a table may change"], 3, "Fields may be added, not renamed."],
  ["m", "When should no progress bar be drawn?", ["When the output is not a terminal","When it takes longer than a minute","When the number of steps is known","On Windows"], 0, "In a log file it would leave thousands of lines or control characters."],
  ["m", "A command function ends with `return False`. Which exit code does the program have?", ["1","2","0","-1"], 2, "Use `raise typer.Exit(code=1)` to report failure."],
  ["m", "What does exit code 2 usually mean?", ["Success with warnings","The command was called wrongly","The program was interrupted","Two errors occurred"], 1, "Typer, Click and argparse use it for wrong arguments."],
  ["m", "What does `CliRunner().invoke(app, [\"due\"])` do?", ["It opens a new terminal","It installs the program","It shows only the help","It runs the command in the same process and returns output and exit code"], 3, "Good for testing the thin shell around the calculation."],
  ["m", "A test shows `result.exit_code == 1` and an empty output. Where do you look first?", ["`result.exception`","In the README","In the terminal","`result.returncode`"], 0, "`CliRunner` catches exceptions of the code."],
  ["m", "What does `plants = \"plants.cli:app\"` under `[project.scripts]` do?", ["It renames the package","It starts the program on login","On installation it creates a command `plants` that calls `app`","It creates an alias in the shell"], 2, "Nobody has to type `python -m` any more."],
  ["m", "Why install tools with `uv tool install` or `pipx`?", ["Because `pip` cannot install programs","Each tool gets its own environment and is still available everywhere","Because then no Python is needed","So that they start automatically"], 1, "The dependencies of different tools cannot disturb each other."],
  ["m", "`plants --help` takes 0.8 seconds. What is the usual cause?", ["Too many commands","The help is too long","The terminal is slow","A heavy library is imported at the top of the file"], 3, "Import it inside the command that needs it. Each Tab starts the program too."],
  ["o", `import inspect
def due(name, days: int = 7, *, json=False): ...
for p in inspect.signature(due).parameters.values():
    print("argument" if p.default is p.empty else "option", end=" ")`, ["option option option","argument option option","argument argument option","argument option argument"], 1, "Only `name` has no default value."],
  ["o", `from typing import Annotated, get_args, get_type_hints
def f(days: Annotated[int, "min 1"] = 7): ...
print(get_type_hints(f)["days"], get_args(get_type_hints(f, include_extras=True)["days"])[1])`, ["<class 'int'> min 1","typing.Annotated[int, 'min 1'] min 1","<class 'int'> <class 'int'>","min 1 <class 'int'>"], 0, "Without `include_extras` the additional information is removed."],
  ["o", `import contextlib, io, sys
pipe, screen = io.StringIO(), io.StringIO()
with contextlib.redirect_stdout(pipe), contextlib.redirect_stderr(screen):
    print("result")
    print("hint", file=sys.stderr)
print(pipe.getvalue().split(), screen.getvalue().split())`, ["['result', 'hint'] []","[] ['result', 'hint']","['hint'] ['result']","['result'] ['hint']"], 3, "A pipe only passes on the first one."],
  ["o", `def main():
    return False
try:
    raise SystemExit(main())
except SystemExit as e:
    print(e.code, int(e.code))`, ["True 1","False 0","None 0","False 1"], 1, "`False` counts as 0, so as success."],
  ["o", `import enum
class Room(enum.Enum):
    kitchen = "k"
    bath = "b"
def convert(text):
    try:
        return Room(text).name
    except ValueError:
        return f"choose from {[r.value for r in Room]}"
print(convert("b"), "|", convert("bath"))`, ["bath | bath","b | choose from ['k', 'b']","bath | choose from ['k', 'b']","bath | choose from ['kitchen', 'bath']"], 2, "The values count, not the names."],
  ["o", `import argparse
p = argparse.ArgumentParser()
p.add_argument("--dry-run", action=argparse.BooleanOptionalAction, default=False)
print(p.parse_args([]).dry_run, p.parse_args(["--dry-run"]).dry_run, p.parse_args(["--dry-run", "--no-dry-run"]).dry_run)`, ["False True False","False True True","None True False","False False False"], 0, "The last one given wins."],
  ["o", `names = ["water", "add", "wash", "due"]
def complete(incomplete):
    return sorted(n for n in names if n.startswith(incomplete))
print(complete("wa"), complete("x"), len(complete("")))`, ["['water', 'wash'] [] 4","['wash', 'water'] ['x'] 4","['wash', 'water'] [] 0","['wash', 'water'] [] 4"], 3, "With nothing typed, all are possible."],
  ["o", `import difflib
plants = ["monstera", "cactus", "fern"]
print(difflib.get_close_matches("monstrea", plants), difflib.get_close_matches("xyz", plants))`, ["['monstera', 'fern'] ['cactus']","['monstera'] []","[] []","['monstera'] ['fern']"], 1, "This makes “did you mean …?” possible in one line."],
  ["o", `import typer
from typer.testing import CliRunner
app = typer.Typer()
@app.command()
def check(fail: bool = False):
    if fail:
        raise typer.Exit(code=3)
    return False
run = CliRunner().invoke
print(run(app, []).exit_code, run(app, ["--fail"]).exit_code, run(app, ["--what"]).exit_code)`, ["1 3 2","0 3 1","0 3 2","0 1 2"], 2, "The return value does not count. A wrong option gives 2.", {"lib":"typer"}],
  ["o", `import typer
from typer.testing import CliRunner
app = typer.Typer()
@app.command()
def clear(yes: bool = False):
    if not yes:
        typer.confirm("Sure?", abort=True)
    print("cleared")
r = [CliRunner().invoke(app, a, input=i) for a, i in [([], "n\\n"), ([], "y\\n"), (["--yes"], None)]]
print([(x.exit_code, "cleared" in x.output) for x in r])`, ["[(1, False), (0, True), (0, True)]","[(0, False), (0, True), (0, True)]","[(1, False), (1, True), (0, True)]","[(2, False), (0, True), (0, True)]"], 0, "`abort=True` ends with code 1 if the answer is no.", {"lib":"typer"}],
  ["o", `import typer
def old(days: int = typer.Option(7, min=1)):
    return type(days).__name__
print(old(), old(3))`, ["int int","int OptionInfo","OptionInfo OptionInfo","OptionInfo int"], 3, "This is the trap of the old form. With `Annotated`, `old()` would get 7.", {"lib":"typer"}],
  ["o", `from io import StringIO
from rich.console import Console
from rich.markup import escape
out = StringIO()
c = Console(file=out, width=40)
c.print("[bold]due[/bold]", escape("Rose [red]"))
print(out.getvalue().strip())`, ["[bold]due[/bold] Rose [red]","due Rose [red]","due Rose","due Rose \\[red]"], 1, "Marks are removed, escaped text stays. Without a terminal there are no colours.", {"lib":"rich"}],
  ["t", "How would you build a command-line tool that a whole team uses?", "The calculation goes into normal functions, and around them comes a thin layer with Typer, where type hints and `Annotated` give arguments, options, limits and help. Results go to stdout, everything else to stderr, and there is `--json` for programs. Dangerous commands ask, but have `--yes`, and there is a dry run. Errors give one clear sentence and an exit code other than 0. I test the functions directly and the commands with `CliRunner`. It is delivered as a package with an entry point, installed with uv or pipx, and has `--version`."],
  ["t", "How does Typer derive a command line from a function?", "It reads the signature with `inspect` and the type hints including the extra information in `Annotated`. Parameters without a default become required arguments, those with a default become options with the same name and hyphens, `bool` becomes a pair of switches. The type decides how the text is converted and checked, for example `int`, `Path` or an `Enum` with its values. The docstring becomes the help text. From all this Click objects are built, which take apart the command line, report errors with code 2, and finally call the function with the converted values."],
  ["t", "Why are stdout, stderr and the exit code so important for a tool?", "They are its interface to other programs. A pipe or a redirection passes on stdout only, so it may contain nothing but the result. Progress, hints and errors go to stderr, where a person sees them without disturbing the data. The exit code is the only thing by which a shell, cron or CI knows whether it worked: 0 means success, everything else failure, and 2 a wrong call. A tool that prints an error in red but ends with 0 lets the next step run although it should have stopped."],
  ["t", "What do you consider so that a tool also works without a person, in cron or CI?", "No question without an option that answers it, and a clear error if a value is missing instead of waiting. No progress bars or colours if the output is not a terminal. Configuration by environment variables or a file. Exit codes that are right, and messages with a time on stderr or in a log. The call may be repeated without damage, and a second one running at the same time is prevented. Timeouts for the network, so that it does not hang all night. And a mode `--json`, if another step reads the result."],
  ["t", "How do you test a command-line tool?", "I keep the logic in functions without Typer and test them like any other code. For the commands I use `CliRunner`, which runs them in the same process and gives me exit code and output. For each command there is a good case, a wrong value with code 2 and an expected error with code 1. Files go to a temporary folder that is passed by an option or variable, answers through `input`. I check for the content or the JSON form, not for the exact look of a table. One test after installing the package checks that the entry point really starts."],
  ["t", "argparse, Click or Typer: which do you take?", "argparse is part of Python and is right for scripts that must run without installing anything, or for a tool with very few options. Click describes commands with decorators, is very mature and gives full control, also for unusual cases and extensions. Typer builds on Click and takes what it needs from type hints, so there is little to write twice, and editors and type checkers help. For a new tool with several commands I take Typer and fall back on Click where something special is needed. An existing tool with Click I would not rewrite."],
  ["t", "How do you distribute a Python tool to colleagues?", "As a package with an entry point under `[project.scripts]`, so that a command is created on installation. Colleagues install it with `uv tool install` or `pipx`, from the internal package index or directly from the Git repository; each tool then has its own environment, and updating is one command. For people without Python I build a single file with PyInstaller or let uv bring Python along. The version comes from the metadata of the package and is shown by `--version`, and there is a list of changes."],
  ["t", "What makes a command-line tool feel slow, and what do you do about it?", "Mostly the start: imports at the top of the module that only one command needs, such as pandas or a cloud library. I find them with `python -X importtime` and move them into the command. Tab completion starts the program on every press, so this matters twice. The next cause is network calls or reading large files before anything is shown, even for `--help`. For real work a sign of life after about two seconds helps, with a bar if the amount is known. And repeated results can be cached in a folder of the user."],
  ["t", "How do you treat errors in a tool for users?", "I distinguish expected and unexpected ones. Expected are a missing file, an unknown name, no connection: they get one sentence that says what is wrong and what one can do, on stderr, and an exit code other than 0, without a traceback. Unexpected ones are bugs. There I keep the traceback, at best in a log file with a hint where it lies, because otherwise nobody can find the cause. Local variables are not shown, since they might contain secrets. An interruption with Ctrl+C ends quietly and tidies up temporary files."],
  ["t", "How does tab completion work technically?", "On installation a small function is written into the start file of the shell. When Tab is pressed, the shell calls it, and it starts the program itself with a special environment variable and the text typed so far. The program sees the variable, does not run any command, but determines which commands, options or values fit, prints them and ends. So the suggestions always fit the installed version, and own functions can add values such as names from a file. The price is that the program starts on each Tab, so it has to start quickly."],
  ["c", "A small command line from type hints", "Without Typer: write `call(function, args)`. `args` is a list of texts. Parameters **without** a default are arguments in their order, those **with** a default are options `--name value` (underscores become hyphens), which may stand anywhere. `bool` options are switches: `--name` gives `True`, `--no-name` gives `False`, without a value. Texts are converted with the type hint (`int`, `float`, `str`, or an `Enum` by its value; without a hint `str`). Return the result of the function. For everything wrong (unknown option, missing value, wrong type, too many or too few arguments) raise `Usage` with a text that contains the name of the parameter or the wrong text. The function must then not be called.", `class Usage(Exception):
    pass
def call(function, args):
    return function(*args)`, `import enum
class Room(enum.Enum):
    kitchen = "kitchen"
    bath = "bath"
calls = []
def add(name: str, amount: int, every: int = 7, room: Room = Room.kitchen, dry_run: bool = False, note="-", fast: bool = True):
    calls.append(name)
    return name, amount, every, room, dry_run, note, fast
assert call(add, ["fern", "2"]) == ("fern", 2, 7, Room.kitchen, False, "-", True)
assert call(add, ["--every", "3", "fern", "--dry-run", "2", "--room", "bath", "--note", "5", "--no-fast"]) == ("fern", 2, 3, Room.bath, True, "5", False)
assert call(add, ["fern", "2", "--dry-run", "--no-dry-run"])[4] is False, "the last one wins"
assert call(add, ["fern", "2", "--note", "--every"])[5] == "--every", "an option takes the next text as its value"
calls.clear()
for args, word in ((["fern"], "amount"), (["fern", "two"], "amount"), (["fern", "2", "x9"], "x9"), (["fern", "2", "--evry", "3"], "evry"),
                   (["fern", "2", "--every"], "every"), (["fern", "2", "--room", "attic"], "room"), (["fern", "2", "--no-every"], "no-every"), (["fern", "2", "--every", "x"], "every")):
    try:
        call(add, args)
    except Usage as e:
        assert word in str(e), f"{args}: {e}"
    else:
        raise AssertionError(f"{args} must be refused")
assert calls == [], "the function must not be called"
def broken(): raise ValueError("inside")
try:
    call(broken, [])
except ValueError:
    pass`, `import inspect
from typing import get_type_hints

class Usage(Exception):
    pass

def call(function, args):
    hints = get_type_hints(function)
    pars = inspect.signature(function).parameters
    needed = [n for n, p in pars.items() if p.default is p.empty]
    options = {n.replace("_", "-"): n for n in pars if n not in needed}
    values, rest, args = {}, [], iter(args)

    def convert(name, text):
        try:
            return hints.get(name, str)(text)
        except ValueError:
            raise Usage(f"{name}: wrong value {text!r}") from None

    for text in args:
        if not text.startswith("--"):
            rest.append(text)
            continue
        key = text[2:]
        off = key.startswith("no-") and hints.get(options.get(key[3:])) is bool
        name = options.get(key[3:] if off else key)
        if name is None:
            raise Usage(f"unknown option {text}")
        if hints.get(name) is bool:
            values[name] = not off
        else:
            value = next(args, None)
            if value is None:
                raise Usage(f"{name}: value is missing")
            values[name] = convert(name, value)
    if len(rest) < len(needed):
        raise Usage(f"missing: {needed[len(rest)]}")
    if len(rest) > len(needed):
        raise Usage(f"too much: {rest[len(needed)]}")
    values |= {name: convert(name, text) for name, text in zip(needed, rest)}
    return function(**values)`],
  ["c", "A table that fits", "Write `table(heads, rows, width)` without Rich. It returns the lines as a list of texts. Columns are as wide as their longest entry (head included) and separated by **two** blanks. Columns in which all values are `int` or `float` are aligned to the right (the head too), others to the left; without rows everything goes to the left. If a line would be longer than `width`, the **widest** column is made narrower by 1 again and again (if equal, the leftmost of them) until it fits, but never below 3. Entries that are too long are cut and end with `…`. No line ends with blanks. The second line consists of `-` in the width of each column.", `def table(heads, rows, width):
    return ["  ".join(str(v) for v in row) for row in [heads, *rows]]`, `got = table(["plant", "days"], [["fern", 3], ["monstera", 12]], 80)
assert got == ["plant     days", "--------  ----", "fern         3", "monstera    12"], got
got = table(["plant", "days"], [["fern", 3], ["monstera deliciosa", 12]], 16)
assert got == ["plant       days", "----------  ----", "fern           3", "monstera …    12"], got
assert all(len(line) <= 16 for line in got)
got = table(["a", "b"], [["x" * 9, "y" * 9]], 14)
assert got == ["a       b", "------  ------", "xxxxx…  yyyyy…"], got
got = table(["a", "b"], [["x" * 9, "y" * 9]], 13)
assert got[1] == "-----  ------", "if equal, the leftmost is made narrower"
assert table(["n", "note"], [[1, "ok"], ["?", ""]], 80) == ["n  note", "-  ----", "1  ok", "?"], "mixed values go to the left"
assert table(["n", "x"], [], 80) == ["n  x", "-  -"]
got = table(["aaaaa", "bbbbb"], [[1, 2]], 5)
assert got == ["aa…  bb…", "---  ---", "  1    2"], "never narrower than 3"
assert table(["v"], [[1.5], [10]], 80) == [" v".rjust(3), "---", "1.5", " 10"]`, `def table(heads, rows, width):
    columns = list(zip(heads, *rows))
    sizes = [max(len(str(v)) for v in column) for column in columns]
    right = [bool(rows) and all(type(v) in (int, float) for v in column[1:]) for column in columns]
    while sum(sizes) + 2 * (len(sizes) - 1) > width and max(sizes) > 3:
        sizes[sizes.index(max(sizes))] -= 1

    def cell(value, size, to_right):
        text = str(value)
        if len(text) > size:
            text = text[:size - 1] + "…"
        return text.rjust(size) if to_right else text.ljust(size)

    def line(row):
        return "  ".join(cell(v, s, r) for v, s, r in zip(row, sizes, right)).rstrip()

    return [line(heads), "  ".join("-" * s for s in sizes), *map(line, rows)]`],
  ["c", "A tool with exit codes", "Build a Typer app `app` for a shopping list in a file. For all commands there is `--file` (default `list.json`, also from the variable `SHOP_FILE`). `add ITEM --count N` (default 1, at least 1) adds the number to an existing item. `show` prints a line `N × ITEM` for each item, sorted by name; with `--json` a JSON object `{item: number}` instead. `remove ITEM` deletes an item; if it does not exist, it prints a message on **stderr** and ends with code 1. `clear` asks before deleting everything (“no” leaves all as it is and ends with code 1), `--yes` does not ask. A missing file is an empty list.", `import typer
app = typer.Typer()
@app.command()
def add(item: str, count: int = 1):
    print("added", item)
@app.command()
def show():
    print("nothing")`, `import json, os, tempfile
from typer.testing import CliRunner
with tempfile.TemporaryDirectory() as folder:
    path = os.path.join(folder, "s.json")
    def run(*args, input=None, env={"SHOP_FILE": path}):
        r = CliRunner(mix_stderr=False).invoke(app, list(args), input=input, env=env)
        if r.exception and not isinstance(r.exception, SystemExit): raise r.exception
        return r
    assert run("show").exit_code == 0 and run("show").stdout.strip() == ""
    assert run("add", "milk").exit_code == 0 and run("add", "eggs", "--count", "6").exit_code == 0 and run("add", "milk", "--count", "2").exit_code == 0
    assert run("show").stdout.split("\\n")[:2] == ["6 × eggs", "3 × milk"], run("show").stdout
    assert json.loads(run("show", "--json").stdout) == {"eggs": 6, "milk": 3}
    assert run("add", "x", "--count", "0").exit_code == 2
    r = run("remove", "butter")
    assert r.exit_code == 1 and r.stdout == "" and "butter" in r.stderr, "the message belongs on stderr"
    assert run("remove", "eggs").exit_code == 0 and json.loads(run("show", "--json").stdout) == {"milk": 3}
    r = run("clear", input="n\\n")
    assert r.exit_code == 1 and json.loads(run("show", "--json").stdout) == {"milk": 3}
    assert run("clear", "--yes").exit_code == 0 and json.loads(run("show", "--json").stdout) == {}
    other = os.path.join(folder, "o.json")
    assert run("--file", other, "add", "tea").exit_code == 0
    assert json.loads(run("--file", other, "show", "--json").stdout) == {"tea": 1} and json.loads(run("show", "--json").stdout) == {}`, `import json
from pathlib import Path
from typing import Annotated
import typer

app = typer.Typer()

@app.callback()
def main(ctx: typer.Context, file: Annotated[Path, typer.Option(envvar="SHOP_FILE")] = Path("list.json")):
    ctx.obj = file

def load(file):
    return json.loads(file.read_text()) if file.exists() else {}

def save(file, items):
    file.write_text(json.dumps(items))

@app.command()
def add(ctx: typer.Context, item: str, count: Annotated[int, typer.Option(min=1)] = 1):
    items = load(ctx.obj)
    items[item] = items.get(item, 0) + count
    save(ctx.obj, items)

@app.command()
def show(ctx: typer.Context, as_json: Annotated[bool, typer.Option("--json")] = False):
    items = load(ctx.obj)
    if as_json:
        typer.echo(json.dumps(items))
    else:
        for name in sorted(items):
            typer.echo(f"{items[name]} × {name}")

@app.command()
def remove(ctx: typer.Context, item: str):
    items = load(ctx.obj)
    if item not in items:
        typer.echo(f"{item} is not on the list", err=True)
        raise typer.Exit(code=1)
    del items[item]
    save(ctx.obj, items)

@app.command()
def clear(ctx: typer.Context, yes: bool = False):
    if not yes:
        typer.confirm("Delete the whole list?", abort=True)
    save(ctx.obj, {})`, {"lib":"typer"}],
],
/* == end typer-rich == */
};
