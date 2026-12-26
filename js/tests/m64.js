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
/* == automation-scripts == */
'automation-scripts': [
  ["m", "What is the main advantage of separating `plan()` and `apply()`?", ["The script needs less memory","All decisions are known as a list before anything is changed","The files are moved in parallel","No tests are needed any more"], 1, "The list can be shown, counted, limited and tested."],
  ["m", "A script has `if not dry_run:` in front of nine places. What is the danger?", ["It becomes slow","`dry_run` could be `None`","One place is forgotten, and the dry run changes something","Python allows only one such check"], 2, "With a plan there is a single place where it is decided."],
  ["m", "What does idempotent mean?", ["A second run changes nothing more","It runs only once","It never fails","It needs no input"], 0, "So after trouble you can simply start it again."],
  ["m", "Which call is idempotent?", ["`open(\"list.txt\", \"a\").write(\"x\\n\")`","`counter += 1`","`os.mkdir(\"out\")`","`Path(\"out\").mkdir(parents=True, exist_ok=True)`"], 3, "It describes the state “the folder exists”. `os.mkdir` raises an error the second time."],
  ["m", "How do you make sending an invoice by mail repeatable?", ["Send it twice on purpose","Remember the number of the invoice in a table with a unique key, and look there first","Wait one minute before sending","Use `exist_ok=True`"], 1, "A sent mail has no state you could look at, so the script needs a memory."],
  ["m", "Why do you write to `x.pdf.part` and then call `os.replace`?", ["It saves disk space","`os.replace` compresses the file","Under the final name there is never half a file","So that two processes can write"], 2, "Renaming within a file system is atomic."],
  ["m", "Why must the temporary file lie beside the target and not in `/tmp`?", ["`/tmp` is always full","Because of the file extension","`/tmp` is readable by all","Renaming only works within one file system"], 3, "Otherwise `os.replace` raises an `OSError`, or it would have to copy after all."],
  ["m", "You move a file by copying. What is the safest order?", ["Copy to a temporary name, rename, then delete the source","Delete the source, copy, rename","Rename the source, delete it, copy","Copy to the final name, delete the source at the same time"], 0, "At any moment there is at least one complete copy."],
  ["m", "Why is `if not lock.exists(): lock.touch()` not a safe lock?", ["`touch` does not create files","Two processes can both look before either of them creates it","`exists` is too slow","It works only on Linux"], 1, "`os.O_CREAT | os.O_EXCL` looks and creates in one step."],
  ["m", "What is the advantage of `fcntl.flock` or `filelock` over a file made with `O_EXCL`?", ["It works across the internet","It needs no file","It is visible to people","The operating system frees the lock when the process dies"], 3, "A plain lock file stays after `kill -9`, and the job never runs again."],
  ["m", "The drive with the source is not connected. What does a synchronisation without a limit do?", ["It waits","It reports an error in any case","It takes the source for empty and deletes everything in the target","Nothing, because there is no source"], 2, "A limit for unusual plans stops this."],
  ["m", "Why do you pass a list and not a text to `subprocess.run`?", ["No shell reads it, so odd file names stay file names","A list is faster to type","Text is only allowed on Windows","So that the output is a list too"], 0, "Otherwise a name such as `a; rm -rf ~` becomes dangerous together with `shell=True`."],
  ["m", "What happens without `check=True` if the called program fails?", ["Python ends","The program is started again","A warning appears","Nothing: `returncode` is set, and the script goes on"], 3, "With `check=True` you get a `CalledProcessError`."],
  ["m", "Which error is worth trying again?", ["404 Not Found","503 Service Unavailable","A wrong password","A `KeyError` in your own code"], 1, "Repeat only what can pass by itself."],
  ["m", "Why is a little chance added to the pauses between attempts?", ["To confuse attackers","Because `sleep` is inexact","So that many clients do not all come back at the same moment","So that the log becomes more readable"], 2, "Otherwise the service that has just restarted is overrun at once."],
  ["m", "One of 200 receipts cannot be read. What does a good nightly script do?", ["It notes the problem, does the other 199 and ends with an exit code other than 0","It stops at once and leaves the rest","It ignores the problem and ends with 0","It deletes the receipt"], 0, "The work is done, and still somebody hears of the problem."],
  ["m", "Which single line in the log helps most in the morning?", ["“Started”","The value of all variables","“Everything ok”","A summary such as `moved=41 skipped=3 failed=1 seconds=12.4`"], 3, "Numbers show what is unusual, even if no error occurred."],
  ["m", "What does the block `# /// script` do when you start the file with `python rates.py`?", ["Python installs the packages","Nothing, it is only a comment","A SyntaxError","Python creates an environment"], 1, "Only tools such as `uv run` or `pipx run` read it."],
  ["m", "`docker stop` sends SIGTERM. What happens in a Python script without a handler?", ["`KeyboardInterrupt` is raised","All `finally` blocks run","The process ends at once, without `finally`","The signal is ignored"], 2, "A handler that calls `sys.exit` makes an ordinary exception of it."],
  ["m", "What is a dead man's switch in monitoring?", ["A button that ends the script","An alarm when the regular sign of success is missing","An alarm on every error","A second script that starts the first one again"], 1, "It also notices jobs that did not start at all."],
  ["o", `import os, tempfile
path = os.path.join(tempfile.mkdtemp(), "job.lock")
def take():
    try:
        os.close(os.open(path, os.O_CREAT | os.O_EXCL))
        return "mine"
    except FileExistsError:
        return "busy"
first, second = take(), take()
os.unlink(path)
print(first, second, take())`, ["mine mine mine","mine busy mine","mine busy busy","busy busy mine"], 1, "After the file is removed, the lock is free again."],
  ["o", `import tempfile
from pathlib import Path
f = Path(tempfile.mkdtemp()) / "a.txt"
for _ in range(2):
    lines = f.read_text().splitlines() if f.exists() else []
    if "on=1" not in lines:
        lines.append("on=1")
    f.write_text("\\n".join(lines))
print(f.read_text().count("on=1"))`, ["1","2","0","3"], 0, "“The line is there” instead of “append the line”."],
  ["o", `import tempfile
from pathlib import Path
d = Path(tempfile.mkdtemp())
(d / "a").write_text("x")
for _ in range(2):
    (d / "a").unlink(missing_ok=True)
try:
    (d / "a").unlink()
except OSError as e:
    print(type(e).__name__, list(d.iterdir()))`, ["OSError []","FileNotFoundError ['a']","PermissionError []","FileNotFoundError []"], 3, "With `missing_ok=True` the second deletion is no error."],
  ["o", `import os, tempfile
d = tempfile.mkdtemp()
a, b = os.path.join(d, "a"), os.path.join(d, "b")
open(a, "w").write("new")
open(b, "w").write("old")
os.replace(a, b)
print(open(b).read(), os.path.exists(a), len(os.listdir(d)))`, ["old True 2","new True 2","new False 1","FileExistsError"], 2, "`os.replace` replaces an existing target on every system."],
  ["o", `wanted, actual = {"a": 1, "b": 2, "c": 3}, {"b": 2, "c": 9, "d": 4}
plan = [("create", k) for k in sorted(wanted.keys() - actual.keys())]
plan += [("update", k) for k in sorted(wanted.keys() & actual.keys()) if wanted[k] != actual[k]]
plan += [("delete", k) for k in sorted(actual.keys() - wanted.keys())]
print(plan)`, ["[('create', 'a'), ('update', 'c'), ('delete', 'd')]","[('create', 'a'), ('update', 'b'), ('update', 'c'), ('delete', 'd')]","[('create', 'd'), ('update', 'c'), ('delete', 'a')]","[('create', 'a'), ('delete', 'd')]"], 0, "`b` is already right and does not appear in the plan."],
  ["o", `delays, wait = [], 1
for attempt in range(6):
    delays.append(min(wait, 10))
    wait *= 2
print(delays, sum(delays))`, ["[1, 2, 4, 8, 16, 32] 63","[2, 4, 8, 10, 10, 10] 44","[1, 2, 4, 8, 10, 10] 35","[1, 2, 3, 4, 5, 6] 21"], 2, "The pause doubles up to an upper limit of 10."],
  ["o", `calls = []
def fetch():
    calls.append(1)
    if len(calls) < 3:
        raise TimeoutError
    return "ok"
for attempt in range(5):
    try:
        result = fetch()
        break
    except TimeoutError:
        result = "gave up"
print(result, len(calls), attempt)`, ["ok 5 4","ok 3 2","gave up 3 2","ok 3 3"], 1, "The third call succeeds, and `break` ends the loop. Counting began at 0."],
  ["o", `from contextlib import contextmanager
log = []
@contextmanager
def lock():
    log.append("take")
    try:
        yield
    finally:
        log.append("free")
try:
    with lock():
        log.append("work")
        raise KeyboardInterrupt
except KeyboardInterrupt:
    log.append("stop")
print(*log)`, ["take work stop free","take work stop","take free work stop","take work free stop"], 3, "`finally` runs before the exception reaches the caller."],
  ["o", `from pathlib import PurePosixPath as P
folder = ""
print(P(folder) / "archive", P("/data") / "/archive", P("/data") / folder)`, ["archive /archive /data","/archive /data/archive /data","archive /data/archive /data","archive /archive /data/"], 0, "An empty text means “here”, and an absolute part throws away everything before it. So check the configuration."],
  ["o", `import re
block = "# /// script\\n# dependencies = [\\"rich\\"]\\n# ///\\nimport rich\\n"
m = re.search(r"(?m)^# /// script$\\s((?:^#(?:| .*)$\\s)+)^# ///$", block)
print([line[2:] for line in m[1].splitlines()])`, ["['/// script', 'dependencies = [\"rich\"]']","['dependencies = [\"rich\"]', '///']","['dependencies = [\"rich\"]']","['import rich']"], 2, "The tool takes the lines between the marks, removes `# ` and reads the rest as TOML."],
  ["o", `import logging, io
out = io.StringIO()
log = logging.getLogger("q-auto"); log.propagate = False
log.addHandler(logging.StreamHandler(out)); log.setLevel("INFO")
log.debug("look"); log.info("moved=%d", 3)
try:
    1 / 0
except ZeroDivisionError:
    log.exception("failed")
text = out.getvalue()
print("look" in text, "moved=3" in text, "Traceback" in text)`, ["True True True","False True True","False True False","False False True"], 1, "`debug` lies below the level, and `exception` adds the traceback."],
  ["o", `import subprocess, sys
r = subprocess.run([sys.executable, "-c", "import sys; print('a;b'); sys.exit(3)"], capture_output=True, text=True)
try:
    r.check_returncode()
except subprocess.CalledProcessError as e:
    print(r.stdout.strip(), r.returncode, e.returncode)`, ["a 3 3","a;b 0 3","a;b 3 1","a;b 3 3"], 3, "`check=True` calls exactly this check for you.", {"local":"starts a process"}],
  ["t", "How do you make a script fit to run every night without supervision?", "I ask four questions. What if it runs twice: it describes states instead of steps, so a second run has nothing to do. What if it dies in the middle: it writes under a temporary name and renames, and deletes sources last. What if two run at once: it takes a lock that the system frees after a crash. What if it does not run at all: it gives a sign of life after success, and the alarm comes when that is missing. On top come a plan with a dry run, limits, a log with a summary, time limits for the network and correct exit codes."],
  ["t", "Explain idempotence with an example, and what you do if a step cannot be idempotent by nature.", "An operation is idempotent if doing it again changes nothing more. “Append this line” is not, “make sure this line is in the file” is. So you compare the wanted state with the actual one and only do the difference. Sending a mail or booking money has no state that you can look at. Then I store a key for the action, for example the invoice number, in a table with a unique constraint and check it first. If the other side supports it, I send the key along, so that it recognises repetitions even if my process died between sending and storing."],
  ["t", "How do you write a file so that a crash never leaves a broken one?", "I write the content to a temporary file in the same folder, close it, and then rename it with `os.replace` to the final name. Within one file system the renaming is atomic, so a reader sees either the complete old file or the complete new one. If it must also survive a power failure, I call `flush` and `os.fsync` before renaming. If writing fails, I delete the temporary file. It must not lie on another drive, because then renaming fails or becomes copying, and the guarantee is gone."],
  ["t", "Which ways are there to prevent two runs of a script at the same time, and what are their weaknesses?", "A file created with `O_CREAT | O_EXCL` is simple and free of races, but it stays after a hard crash, so one must check whether its owner is still alive. Locks of the operating system, `flock` or `msvcrt.locking`, or the package filelock, disappear with the process and are my normal choice on one computer. systemd does not start a service again while it is still running, so there it is solved already. With several computers I need a common place, such as an advisory lock in PostgreSQL or a key with an expiry in Redis, and there one has to consider that the lock can expire while the work is still going on."],
  ["t", "What belongs in the log of an automation script and what does not?", "At the start the version, the options and the important folders. For each change one line with what and from where to where, so that one can trace it or undo it. Expected problems as warnings, unexpected errors with the traceback. At the end a line of numbers with done, skipped, failed and the duration, so that unusual nights stand out. A run number keeps parallel or successive runs apart. What does not belong there: passwords, tokens, complete personal data, and thousands of lines about things that did not change. And the log must be limited, by rotation or by the system."],
  ["t", "When do you repeat a failed call, and how?", "Only if the error can pass by itself: a timeout, a broken connection, 429 or 503. Errors such as 400, 401, 404 or a bug in my code stay the same. Also only if a repetition does no harm, so the call is idempotent or carries a key. The pauses grow, for example 1, 2, 4, 8 seconds, with an upper limit and a random part, so that not all clients return at once; if the server sends `Retry-After`, I follow it. Each attempt has a time limit, and after a fixed number I give up and pass on the last error."],
  ["t", "What do you pay attention to when calling other programs from Python?", "I use `subprocess.run` with a list of arguments and without a shell, so that file names with blanks or special characters cause no trouble and nobody can inject commands. `check=True` makes a failure visible, `timeout` ends a hanging program, and with `capture_output` I put stderr into the log, because it holds the real reason. At the start I check with `shutil.which` whether the program is there, since cron has a shorter PATH than my shell. Large outputs I send into a file instead of into memory. And if a good library exists, I prefer it to parsing text."],
  ["t", "What is PEP 723, and when do you use it instead of a project with `pyproject.toml`?", "PEP 723 defines a comment block at the top of a script that contains, in TOML, the required Python version and the packages. Python itself ignores it, tools such as `uv run` or `pipx run` read it, build a matching environment in a cache and start the script there. I use it for single files: helpers for the team, reproductions of a bug, small nightly jobs. As soon as there are several modules, tests, or others import the code, I make a proper project with `pyproject.toml` and an entry point. For repeatable results I add limits or a lock file with `uv lock --script`."],
  ["t", "How do you protect yourself against a script that deletes too much?", "First it does not delete, it moves to a dated trash folder that is emptied later. Second it works with a plan, and the plan has a limit: more than a fixed number or a share of all files stops the run and needs an explicit option. This catches the classic case of an empty source because a drive was missing. Third it checks its configuration, for example that no folder is empty or the root, and that a marker file exists in the source. A dry run is the default for people. And there is a backup whose restoring I have really tried."],
  ["t", "A script has not run for three months and nobody noticed. How do you prevent this?", "Alarms on errors do not help here, because a job that does not start sends no error. I turn the check round: after every success the job reports to a monitoring service, or writes the time of its last success as a metric or a file. The monitoring knows how often it is expected and raises the alarm if the sign is missing, with some tolerance. I also check the result itself, for example that the newest backup is less than a day old and not much smaller than the last one. The monitor should run on a different computer from the job."],
  ["c", "Write safely", "Write `write_lines(path, lines)`. `lines` is an iterable of texts and may be a generator that **fails in the middle**. Each text becomes a line that ends with `\\n`. Under `path` there must always be either the old complete content or the new complete one: if there is an exception, it is passed on, the old file is unchanged, and no other file is left in the folder. Missing parent folders are created. If the content is already exactly the same, do **not** replace the file. Return `True` if the file was written, otherwise `False`.", `def write_lines(path, lines):
    with open(path, "w") as f:
        for line in lines:
            f.write(line + "\\n")
    return True`, `import os, tempfile
from pathlib import Path
d = Path(tempfile.mkdtemp())
p = d / "deep" / "er" / "a.txt"
assert write_lines(p, ["one", "two"]) is True and p.read_text(encoding="utf-8") == "one\\ntwo\\n"
assert [x.name for x in p.parent.iterdir()] == ["a.txt"], "no temporary file may be left"
def broken():
    yield "new"
    raise ValueError("line 2")
try:
    write_lines(p, broken())
except ValueError:
    pass
else:
    raise AssertionError("pass the exception on")
assert p.read_text(encoding="utf-8") == "one\\ntwo\\n", "the old content must stay"
assert [x.name for x in p.parent.iterdir()] == ["a.txt"], "tidy up after an error too"
real, calls = os.replace, []
os.replace = lambda a, b, **k: (calls.append(1), real(a, b, **k))[1]
try:
    before = p.stat().st_mtime_ns
    assert write_lines(p, iter(["one", "two"])) is False and p.stat().st_mtime_ns == before, "same content: do not write"
    assert write_lines(str(p), ["é"]) is True and p.read_text(encoding="utf-8") == "é\\n"
finally:
    os.replace = real
assert write_lines(d / "empty.txt", []) is True and (d / "empty.txt").read_text() == ""`, `import os
from pathlib import Path

def write_lines(path, lines):
    path = Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    part = path.with_name(path.name + ".part")
    try:
        with open(part, "w", encoding="utf-8", newline="\\n") as f:
            for line in lines:
                f.write(line + "\\n")
        if path.exists() and path.read_bytes() == part.read_bytes():
            return False
        os.replace(part, path)
        return True
    finally:
        part.unlink(missing_ok=True)`],
  ["c", "Plan with a limit", "Write `plan(source, target, limit)` and `apply(actions, source, target)`. `source` and `target` are dicts name → content. `plan` changes nothing and returns a list of tuples: first `(\"copy\", name)` for names that are missing in the target or have different content, sorted by name, then `(\"delete\", name)` for names that are only in the target, sorted. If **more than** `limit` deletions would be needed, or if `source` is empty although `target` is not, raise `TooMuch` with the number of deletions in its text. `apply` carries out the actions on `target`. An action that no longer fits (the source has disappeared, the target is already deleted) is skipped. It returns the number of actions really carried out.", `class TooMuch(Exception):
    pass
def plan(source, target, limit):
    return [("copy", name) for name in source]
def apply(actions, source, target):
    for kind, name in actions:
        target[name] = source[name]`, `s, t = {"b": 2, "a": 1, "c": 3}, {"c": 3, "b": 9, "z": 0, "y": 0}
s0, t0 = dict(s), dict(t)
p = plan(s, t, 2)
assert p == [("copy", "a"), ("copy", "b"), ("delete", "y"), ("delete", "z")], p
assert (s, t) == (s0, t0), "a plan changes nothing"
assert apply(p, s, t) == 4 and t == s
assert plan(s, t, 0) == [], "the second plan is empty"
for source, target, limit, number in (({"a": 1}, {"a": 1, "x": 1, "y": 1}, 1, "2"), ({}, {"x": 1}, 10, "1")):
    try:
        plan(source, target, limit)
    except TooMuch as e:
        assert number in str(e)
    else:
        raise AssertionError("this plan must be refused")
assert plan({}, {}, 0) == []
s, t = {"a": 1, "b": 2}, {"x": 0, "y": 0}
p = plan(s, t, 5)
del s["a"]; del t["x"]
assert apply(p, s, t) == 2 and t == {"b": 2}, "what no longer fits is skipped"`, `class TooMuch(Exception):
    pass

def plan(source, target, limit):
    gone = sorted(target.keys() - source.keys())
    if len(gone) > limit or (target and not source):
        raise TooMuch(f"{len(gone)} deletions")
    missing = object()
    changed = sorted(n for n in source if target.get(n, missing) != source[n])
    return [("copy", n) for n in changed] + [("delete", n) for n in gone]

def apply(actions, source, target):
    done = 0
    for kind, name in actions:
        if kind == "copy" and name in source:
            target[name] = source[name]
        elif kind == "delete" and name in target:
            del target[name]
        else:
            continue
        done += 1
    return done`],
  ["c", "Patient, but not stubborn", "Write `retry(call, attempts=5, sleep=time.sleep, chance=random.random)`. It calls `call()` and returns the result. For `TimeoutError` and `ConnectionError` (and their subclasses) it tries again, at most `attempts` calls in all. Before the next attempt it waits `min(2 ** n, 10) + chance()` seconds, where `n` is 0 before the second call, 1 before the third, and so on. If the exception has an attribute `retry_after` that is not `None`, exactly this value is waited instead. All other exceptions are passed on at once. After the last failure do not wait any more, but raise the **last** exception. `attempts` below 1 is a `ValueError`.", `import random, time
def retry(call, attempts=5, sleep=time.sleep, chance=random.random):
    while True:
        try:
            return call()
        except Exception:
            sleep(1)
            return None`, `def run(script, attempts=5):
    slept, todo = [], list(script)
    def call():
        x = todo.pop(0)
        if isinstance(x, BaseException):
            raise x
        return x
    try:
        result = retry(call, attempts, sleep=slept.append, chance=lambda: 0.5)
    except Exception as e:
        result = e
    return result, slept, len(todo)
assert run(["ok"]) == ("ok", [], 0)
assert run([TimeoutError(), ConnectionResetError(), None]) == (None, [1.5, 2.5], 0), "None is a result too"
last = TimeoutError("last")
r, slept, left = run([TimeoutError() for _ in range(5)] + [last, "never"], 6)
assert r is last and slept == [1.5, 2.5, 4.5, 8.5, 10.5] and left == 1, slept
bug = KeyError("x")
assert run([bug, "never"]) == (bug, [], 1), "a bug does not pass by itself"
busy = ConnectionError(); busy.retry_after = 0
long = TimeoutError(); long.retry_after = 30
unknown = TimeoutError(); unknown.retry_after = None
assert run([busy, long, unknown, "ok"]) == ("ok", [0, 30, 4.5], 0)
assert isinstance(run([], 0)[0], ValueError)
r, slept, left = run([last, "never"], 1)
assert r is last and slept == []`, `import random
import time

def retry(call, attempts=5, sleep=time.sleep, chance=random.random):
    if attempts < 1:
        raise ValueError("at least one attempt")
    for n in range(attempts):
        try:
            return call()
        except (TimeoutError, ConnectionError) as e:
            if n == attempts - 1:
                raise
            wait = getattr(e, "retry_after", None)
            sleep(min(2 ** n, 10) + chance() if wait is None else wait)`],
],
/* == end automation-scripts == */
};
