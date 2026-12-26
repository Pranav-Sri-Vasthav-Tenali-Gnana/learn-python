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
/* == excel-pdf-email == */
'excel-pdf-email': [
  ["m", "What is an `.xlsx` file technically?", ["A binary file that only Excel can read","A CSV file with colours","A zip archive with XML files","A SQLite database"], 2, "That is why Python can read and write it without Excel."],
  ["m", "How does Excel store the date 14 March 2026?", ["As the number 46095 with a number format for dates","As the text `2026-03-14`","As a type of its own with a time zone","As seconds since 1970"], 0, "It counts days since the end of 1899. Without the format you only see the number."],
  ["m", "You write `\"27,00\"` as text into the column with amounts. What is the consequence?", ["Excel converts it on opening","openpyxl raises a TypeError","The file becomes damaged","`SUM` ignores the cell, although it looks right"], 3, "Give a number and set the look with `number_format`."],
  ["m", "What does `load_workbook(path)[\"March\"][\"D6\"].value` return for a formula cell?", ["The result","The formula as text, for example `=SUM(D2:D5)`","`None`","A function"], 1, "For the stored result there is `data_only=True`."],
  ["m", "You open a workbook with `data_only=True` and save it under the same name. What happens?", ["Nothing","All formulas are recalculated","The formulas are lost, only the values remain","An exception"], 2, "With this option openpyxl never knew the formulas."],
  ["m", "What is lost when openpyxl loads and saves a foreign file?", ["Things it does not know, for example drawn shapes","All number formats","All formulas","Every sheet but the first"], 0, "So compare the first result with the original, and never overwrite the template."],
  ["m", "Why are named cells in a template better than `ws[\"C5\"]`?", ["They are faster","They are encrypted","openpyxl can only write named cells","They still point to the right cell when somebody inserts a row"], 3, "The program does not depend on the layout."],
  ["m", "How do you find the header row in a supplier's list?", ["It is always row 1","By looking for the row that contains the expected column names","By its colour","By the largest font"], 1, "Logos and titles often stand above it, and their number changes."],
  ["m", "Cells `A1:C1` are merged and contain “March”. What do you read in `B1`?", ["“March”","An empty text","`None`","An exception"], 2, "Only the upper left cell holds the value."],
  ["m", "A file with 500,000 rows needs too much memory. What helps first?", ["`load_workbook(path, read_only=True)` and `iter_rows(values_only=True)`","Renaming it to `.zip`","`data_only=True`","`ws.max_row = 1000`"], 0, "It then reads row by row."],
  ["m", "Why is getting a table out of a PDF difficult?", ["PDFs are always encrypted","The tables are stored as Excel files inside","Python has no library for it","A PDF only says which character is drawn where, and knows no rows or columns"], 3, "Libraries have to guess the table from positions and lines."],
  ["m", "`extract_text()` returns `''` for every page. What do you do?", ["Call it again","Convert the PDF to Word","Use OCR, since the pages are probably pictures","Use `data_only=True`"], 2, "With a scan there is no text in the file."],
  ["m", "Which tool fits a designed invoice as a PDF, if your team knows CSS?", ["pypdf","HTML with a template and WeasyPrint","openpyxl","pdfplumber"], 1, "pypdf and pdfplumber read and rearrange PDFs, they do not design any."],
  ["m", "You have read net, tax and total from an invoice. What next?", ["Book it immediately","Round it to whole euros","Read it a second time with the same library","Check that net + tax = total, and give it to a person if not"], 3, "What comes from a PDF is a guess."],
  ["m", "Which class do you use for a new mail with an attachment?", ["`email.message.EmailMessage`","`MIMEBase` with `encode_base64`","`smtplib.Message`","A text with `\\r\\n` that you put together yourself"], 0, "It builds the structure and encodes special characters itself."],
  ["m", "Why does a mail need a plain text in addition to the HTML?", ["SMTP can only transmit text","Otherwise the attachment is missing","For screen readers and previews, and because HTML alone looks like spam","So that it becomes smaller"], 2, "`set_content` for the text, `add_alternative` for the HTML."],
  ["m", "What does `smtp.starttls(context=ssl.create_default_context())` do?", ["It encrypts the attachment","It switches the connection to encryption and checks the certificate of the server","It signs the mail","It logs the user in"], 1, "Without a context the certificate is not checked."],
  ["m", "One of three recipients is refused by the server. How do you learn this from `send_message`?", ["By an exception","Not at all","From the subject","From the returned dict with the refused addresses"], 3, "An exception comes only if all are refused."],
  ["m", "How do you test code that sends mails?", ["With your own address in the code","With an object that takes the place of the server and collects the messages","With a server that does not exist","Not at all"], 1, "Then you can check recipient, subject and attachment in the test."],
  ["m", "Why do you write the invoice number to a table right after each mail and not at the end?", ["The table would become too large","SQLite allows only one row at a time","After a crash in the middle it is then known who has already got a mail","To send faster"], 2, "Otherwise a restart sends the first ones again."],
  ["o", `from datetime import date, timedelta
start = date(1899, 12, 30)
print((date(2026, 3, 14) - start).days, start + timedelta(days=46023))`, ["46095 2025-12-31","46096 2026-01-01","46095 2026-01-01","45000 2026-01-01"], 2, "This is how the numbers in the file become dates."],
  ["o", `def number(text):
    text = text.replace("€", "").strip()
    return float(text.replace(".", "").replace(",", "."))
print(number("1.234,50 €"), number("27,00"))`, ["1234.5 27.0","1.2345 27.0","1234.5 2700.0","ValueError"], 0, "First remove the points for thousands, then the comma becomes a point."],
  ["o", `from email.message import EmailMessage
m = EmailMessage()
kinds = []
m.set_content("hello"); kinds.append(m.get_content_type())
m.add_alternative("<p>hello</p>", subtype="html"); kinds.append(m.get_content_type())
m.add_attachment(b"%PDF", maintype="application", subtype="pdf"); kinds.append(m.get_content_type())
print(*kinds)`, ["text/plain text/html application/pdf","text/plain multipart/mixed multipart/mixed","text/plain multipart/alternative multipart/alternative","text/plain multipart/alternative multipart/mixed"], 3, "Each call wraps what is there into the fitting container."],
  ["o", `from email.message import EmailMessage
m = EmailMessage()
try:
    m["Subject"] = "Hello\\nBcc: all@example.com"
except ValueError:
    print("refused", m["Subject"], m["Bcc"])`, ["refused Hello all@example.com","refused None None","refused Hello None","Nothing is printed"], 1, "A line break in a header would allow strangers to add recipients."],
  ["o", `from email.message import EmailMessage
m = EmailMessage()
m["To"] = "a@example.com"
try:
    m["To"] = "b@example.com"
except ValueError:
    pass
print(m["To"], len(m.get_all("To")))`, ["b@example.com 1","a@example.com 2","a@example.com 1","a@example.com, b@example.com 1"], 2, "Assigning adds a header instead of replacing it, and `To` may exist only once. Several addresses go into one text, separated by commas."],
  ["o", `import base64
data = bytes(3000)
print(len(base64.b64encode(data)), len(base64.b64encode(data)) / len(data) > 1.3)`, ["4000 True","3000 False","6000 True","4000 False"], 0, "Three bytes become four characters, so attachments grow by a third."],
  ["o", `import re
text = "Net 346.64\\nTax 65.86\\nTotal 412.50"
v = {k: round(float(x) * 100) for k, x in re.findall(r"(\\w+) ([\\d.]+)", text)}
print(v["Net"] + v["Tax"] == v["Total"], v["Total"])`, ["True 412.5","False 41250","False 412","True 41250"], 3, "In cents the comparison is exact."],
  ["o", `rows = [["Price list"], [], ["Item", "Price"], ["bell", 9], ["lamp", 30], ["Total", 39]]
head = next(i for i, r in enumerate(rows) if {"Item", "Price"} <= set(r))
items = {}
for r in rows[head + 1:]:
    if r[0] == "Total":
        break
    items[r[0]] = r[1]
print(head, items, sum(items.values()) == r[1])`, ["3 {'bell': 9, 'lamp': 30} True","2 {'bell': 9, 'lamp': 30} True","2 {'bell': 9, 'lamp': 30, 'Total': 39} False","0 {} False"], 1, "The header is found by its words, and the row “Total” becomes a check."],
  ["o", `from openpyxl import Workbook
ws = Workbook().active
ws.append(["a", "b"])
ws["C3"] = 5
print(ws.max_row, ws.max_column, ws["A1"].value, ws.cell(2, 1).value)`, ["2 2 a None","3 3 a b","3 3 a None","3 3 None a"], 2, "Rows and columns count from 1, and an empty cell is `None`.", {"lib":"openpyxl"}],
  ["o", `from io import BytesIO
from openpyxl import Workbook, load_workbook
f, wb = BytesIO(), Workbook()
wb.active["A1"], wb.active["A2"] = 2, "=A1*10"
wb.save(f)
print(load_workbook(f).active["A2"].value, load_workbook(f, data_only=True).active["A2"].value)`, ["=A1*10 None","20 20","=A1*10 20","=A1*10 0"], 0, "Nobody has calculated the formula yet.", {"lib":"openpyxl"}],
  ["o", `from openpyxl.utils import get_column_letter as letter, column_index_from_string as index
print(letter(1), letter(26), letter(27), index("AB"))`, ["A Z BA 28","B AA AB 27","A Z AA 27","A Z AA 28"], 3, "After Z come two letters.", {"lib":"openpyxl"}],
  ["o", `from io import BytesIO
from pypdf import PdfReader, PdfWriter
w = PdfWriter()
for width in (100, 200):
    w.add_blank_page(width, 50)
f = BytesIO()
w.write(f)
pages = PdfReader(f).pages
print(len(pages), int(pages[1].mediabox.width), repr(pages[0].extract_text()))`, ["2 200 None","2 200 ''","1 100 ''","2 100 ''"], 1, "A page without text, for example a scan, gives an empty text and no error.", {"lib":"pypdf"}],
  ["t", "A monthly report is made by hand in Excel. How do you automate it?", "First I watch how it is made and write down sources, rules and checks. Then the program reads the data from the source, not from last month's file, and checks it, for example against a known total. The calculation lives in tested functions. For the output I fill the existing template with openpyxl, with real numbers and dates, and formulas where people want to change something. The result gets a new name. For one or two months both ways run side by side, and I compare. Sending comes last, with a dry run and a person who gives the go-ahead."],
  ["t", "Why does openpyxl return None for a cell that shows a number in Excel, and what can you do?", "openpyxl reads and writes files but does not calculate. A formula cell holds the formula and, beside it, the last result that a spreadsheet program has stored. With `data_only=True` I get this result, but if the file was created by a program and never saved in Excel, there is none, so `None`. I either calculate the value in Python from the raw data, which is best, or let LibreOffice open and save the file without a window. I must not save a workbook that was loaded with `data_only=True` over the original, for its formulas would be gone."],
  ["t", "Which problems do you expect when reading Excel files that people made, and how do you deal with them?", "Titles above the header, inserted columns, merged cells, numbers and dates as text, different spellings, rows with totals, and seemingly endless empty rows. I look for the header by its column names and address columns by name. Every cell is converted by a strict function that knows the permitted forms. Errors are collected with row and column and reported all together, so that the sender can correct them in one go. Rows with totals I use as a check. And in the long run I offer a template with fixed choices or an input form, because that removes the cause."],
  ["t", "How do you read data from PDF invoices, and how reliable is that?", "First I look at what kind of PDF it is. If it contains text, pypdf gives the text and pdfplumber finds tables by lines and positions; if it is a scan, it needs OCR. Then I look for number, date and amounts, with rules for each supplier or a general recognition. The result is always a guess, so I check: net plus tax equals total, plausible date, known supplier, number not booked yet. What fails goes to a person, together with the file. And I ask whether there is a structured source, such as CSV or an electronic invoice with XML, which makes the guessing unnecessary."],
  ["t", "reportlab or HTML to PDF: how do you decide?", "With reportlab I say in Python what stands where. That is exact, fast, and needs no further programs, so it fits labels, tickets, forms and very many documents. With HTML and CSS I describe the page like a website and let WeasyPrint or a browser without a window convert it. Designers can work on the template, tables and page breaks come from CSS, and the same template can serve as a web page. The price is heavier dependencies and more time per document. For invoices and reports I usually take HTML. In both cases the fonts must be on the server."],
  ["t", "How is a mail with text, HTML and an attachment built?", "It is a tree of parts. Outside stands `multipart/mixed`: contents that belong together, namely the message and the attachments. The message itself is `multipart/alternative` with two forms of the same content, first plain text, then HTML, and the mail program shows the last form it understands. The attachment has a type, a file name and is encoded in Base64, which makes it a third larger. In Python `EmailMessage` builds this tree with `set_content`, `add_alternative` and `add_attachment`, so I hardly have to know the names."],
  ["t", "What do you do so that automatic mails do not end up in spam?", "The technical basis lies with the domain: SPF lists the servers allowed to send, DKIM signs the messages, and DMARC says how to treat those that fail. So I send through the mail server of the domain or through a mail service, never directly from a script on some computer. The sender address is real and can be answered. The mail has a text form, not only HTML, no strange links, and a clear subject. For many recipients I send slowly, offer a way to unsubscribe, and remove addresses that bounce, because bounces spoil the reputation of the domain."],
  ["t", "How do you prevent customers from getting an invoice twice or getting somebody else's?", "For the first there is a table with the invoice number as a key. Before each mail I look there, and right after sending I write it down, so that a restart after a crash goes on with the rest. A small gap remains between sending and writing, which a mail service with its own idempotency key can close. For the second I build address, text and attachment from one object for one invoice, never from lists that lie side by side. A check before sending compares the number in the PDF with the one in the mail. And large runs start with a dry run and a few samples."],
  ["t", "Where do you keep the password for the mail server, and what do you use instead of it if possible?", "Not in the code and not in the repository, but in an environment variable or a secret store that the process gets at the start. It should be an account of its own that may only send, so that it can be blocked without affecting a person. With large providers one needs an app password or, better, OAuth with tokens that expire. On a cloud platform I prefer the mail service with a role of the machine, because then there is no password at all. It must never appear in logs, so I do not log the settings as a whole, and I switch off `set_debuglevel` in operation."],
  ["t", "What is formula injection in Excel files or CSV, and what do you do about it?", "If a field that a stranger filled in begins with `=`, and also with `+`, `-` or `@` in CSV files, the spreadsheet program treats it as a formula when somebody opens the file. This can lead to external links that send data away, or in old settings even start programs. It concerns every export of user data. In xlsx files I store such values explicitly as text, by setting the type of the cell, for openpyxl otherwise makes a formula of a text with `=`. In CSV files one often puts an apostrophe or a tab in front, which however changes the data, so xlsx is the better format for people."],
  ["c", "Read a list made by people", "Write `read_items(rows)`. `rows` is a list of lists as they come from a sheet (`None` for empty cells, rows of different length). The header is the first row that contains both `Item` and `Price` (compare without blanks around it and without regard to upper and lower case); the columns may stand anywhere. After it come the items until a row whose item is empty or `None`, or until a row with the item `Total` (any case). Prices are numbers or texts such as `\"1.234,50 €\"`, `\"27,5\"`, `\"30\"`. Return `(items, errors)`: `items` is a list of `(item, cents)` with the price in whole cents, `errors` a list of texts `\"row N: …\"` with the number of the row counted from **1**, in which the faulty text also occurs. If there is a row `Total` with a price, compare it with the sum of the items, and if it differs, add an error with its row. Without a header raise `ValueError`.", `def read_items(rows):
    items = [(r[0], int(r[1] * 100)) for r in rows[1:]]
    return items, []`, `rows = [["Rad & Tat", None], [], [None, " item ", "Colour", "PRICE"], ["x", "bell ", "red", 9], ["x", "frame", None, "1.234,50 €"], ["x", "lamp", "", "27,5"],
        [None, "total", None, 1271], ["x", "ghost", None, 5]]
items, errors = read_items(rows)
assert items == [("bell", 900), ("frame", 123450), ("lamp", 2750)], items
assert errors == [], errors
rows = [["Item", "Price"], ["a", "on request"], ["b", 0.29], ["c"], ["d", 1.1], [None, 3], ["e", 1]]
items, errors = read_items(rows)
assert items == [("b", 29), ("d", 110)], items
assert len(errors) == 2 and errors[0].startswith("row 2: ") and "on request" in errors[0] and errors[1].startswith("row 4: "), errors
items, errors = read_items([["Price", "Item"], ["30", "a"], [31, "Total"]])
assert items == [("a", 3000)] and len(errors) == 1 and errors[0].startswith("row 3: "), errors
assert read_items([["Item", "Price"], ["a", 1], ["Total", None]]) == ([("a", 100)], []), "a total without a price is no error"
try:
    read_items([["Name", "Cost"], ["a", 1]])
except ValueError:
    pass
else:
    raise AssertionError("no header")`, `def cents(value):
    if isinstance(value, str):
        text = value.replace("€", "").strip()
        value = float(text.replace(".", "").replace(",", "."))
    elif value is None:
        raise ValueError("empty")
    return round(value * 100)

def read_items(rows):
    names = [[str(c).strip().lower() if c is not None else "" for c in row] for row in rows]
    head = next((i for i, row in enumerate(names) if "item" in row and "price" in row), None)
    if head is None:
        raise ValueError("no header with Item and Price")
    at_item, at_price = names[head].index("item"), names[head].index("price")
    get = lambda row, i: row[i] if i < len(row) else None
    items, errors = [], []
    for number, row in enumerate(rows[head + 1:], start=head + 2):
        item, price = str(get(row, at_item) or "").strip(), get(row, at_price)
        if not item:
            break
        is_total = item.lower() == "total"
        if is_total and price is None:
            break
        try:
            value = cents(price)
        except ValueError:
            errors.append(f"row {number}: {price!r} is not a price")
            value = None
        if is_total:
            if value is not None and value != sum(c for _, c in items):
                errors.append(f"row {number}: total {price} does not match")
            break
        if value is not None:
            items.append((item, value))
    return items, errors`],
  ["c", "Build the message", "Write `build(sender, to, subject, text, html=None, files={})`. It returns an `EmailMessage`. `to` is a list of addresses that all stand in **one** header `To`; an empty list is a `ValueError`. `text` is the simple form, `html` an optional second form. `files` is a dict name → bytes: `.pdf` gets the type `application/pdf`, `.png` `image/png`, `.csv` `text/csv`, everything unknown `application/octet-stream`. Line breaks in the subject become a blank (so no error and no extra header). If all files together have more than 20,000,000 bytes, raise `ValueError`.", `from email.message import EmailMessage
def build(sender, to, subject, text, html=None, files={}):
    msg = EmailMessage()
    for address in to:
        msg["To"] = address
    msg["Subject"] = subject
    msg.set_content(text)
    return msg`, `from email import message_from_bytes, policy
def back(msg):
    return message_from_bytes(msg.as_bytes(), policy=policy.default)
m = back(build("a@example.com", ["b@example.com", "c@example.com"], "März\\nBcc: x@example.com", "Hello €"))
assert m["To"] == "b@example.com, c@example.com" and m["From"] == "a@example.com"
assert m["Subject"] == "März Bcc: x@example.com" and m["Bcc"] is None, m["Subject"]
assert m.get_content_type() == "text/plain" and m.get_content().strip() == "Hello €"
m = back(build("a@example.com", ["b@example.com"], "s", "plain", "<b>rich</b>", {"r.pdf": b"%PDF", "Übersicht.png": b"\\x89PNG", "d.csv": b"a;b\\n", "x.weird": b"\\x00\\xff"}))
assert m.get_body(("plain",)).get_content().strip() == "plain" and m.get_body(("html",)).get_content().strip() == "<b>rich</b>"
got = [(p.get_filename(), p.get_content_type(), p.get_payload(decode=True)) for p in m.iter_attachments()]
assert got == [("r.pdf", "application/pdf", b"%PDF"), ("Übersicht.png", "image/png", b"\\x89PNG"), ("d.csv", "text/csv", b"a;b\\n"), ("x.weird", "application/octet-stream", b"\\x00\\xff")], got
for args in ((["b@example.com"], {"a.pdf": bytes(12_000_000), "b.pdf": bytes(8_000_001)}), ([], {})):
    try:
        build("a@example.com", args[0], "s", "t", files=args[1])
    except ValueError:
        pass
    else:
        raise AssertionError("this message must be refused")`, `from email.message import EmailMessage

TYPES = {".pdf": ("application", "pdf"), ".png": ("image", "png"), ".csv": ("text", "csv")}

def build(sender, to, subject, text, html=None, files={}):
    if not to:
        raise ValueError("no recipient")
    if sum(map(len, files.values())) > 20_000_000:
        raise ValueError("the files are too large, send a link")
    msg = EmailMessage()
    msg["From"] = sender
    msg["To"] = ", ".join(to)
    msg["Subject"] = " ".join(subject.splitlines())
    msg.set_content(text)
    if html is not None:
        msg.add_alternative(html, subtype="html")
    for name, data in files.items():
        dot = name.rfind(".")
        maintype, subtype = TYPES.get(name[dot:].lower() if dot >= 0 else "", ("application", "octet-stream"))
        msg.add_attachment(data, maintype=maintype, subtype=subtype, filename=name)
    return msg`],
  ["c", "A workbook with totals", "Write `make_report(rentals)` with openpyxl. `rentals` is a list of `(date, bike, hours, amount)`. Return the workbook as `bytes`. It has a sheet `Rentals` with the bold header `Date, Bike, Hours, Amount`, fixed at `A2`, then the rows with real types, amounts with the number format `#,##0.00`, and below them a row with `Total` in column A and a formula `=SUM(…)` in D over exactly the rows with data. A bike name that begins with `=` must stay **text**. A second sheet `Bikes` has the header `Bike, Amount` and for each bike the sum calculated in Python (rounded to 2 digits), the largest first, if equal by name.", `from io import BytesIO
from openpyxl import Workbook
def make_report(rentals):
    wb = Workbook()
    ws = wb.active
    for r in rentals:
        ws.append([str(x) for x in r])
    f = BytesIO()
    wb.save(f)
    return f.getvalue()`, `from datetime import date
from io import BytesIO
from openpyxl import load_workbook
data = [(date(2026, 3, 14), "City 7", 4.5, 27.1), (date(2026, 3, 15), "=1+1", 2, 24), (date(2026, 3, 20), "City 7", 1, 6.2), (date(2026, 3, 21), "Ant", 1, 24)]
wb = load_workbook(BytesIO(make_report(data)))
assert wb.sheetnames == ["Rentals", "Bikes"], wb.sheetnames
ws = wb["Rentals"]
assert [c.value for c in ws[1]] == ["Date", "Bike", "Hours", "Amount"] and all(c.font.bold for c in ws[1])
assert ws.freeze_panes == "A2"
assert ws["A2"].is_date and ws["A2"].value.date() == date(2026, 3, 14), "a real date"
assert ws["C2"].value == 4.5 and ws["D3"].value == 24 and ws["D3"].number_format == "#,##0.00"
assert ws["B3"].value == "=1+1" and ws["B3"].data_type == "s", "foreign text must not become a formula"
assert ws["A6"].value == "Total" and ws["D6"].value == "=SUM(D2:D5)", ws["D6"].value
assert list(wb["Bikes"].values) == [("Bike", "Amount"), ("City 7", 33.3), ("=1+1", 24), ("Ant", 24)], list(wb["Bikes"].values)
assert wb["Bikes"]["A3"].data_type == "s"`, `from collections import defaultdict
from io import BytesIO
from openpyxl import Workbook
from openpyxl.styles import Font

def make_report(rentals):
    wb = Workbook()
    ws = wb.active
    ws.title = "Rentals"
    ws.append(["Date", "Bike", "Hours", "Amount"])
    sums = defaultdict(float)
    for row in rentals:
        ws.append(row)
        ws.cell(ws.max_row, 2).data_type = "s"
        ws.cell(ws.max_row, 4).number_format = "#,##0.00"
        sums[row[1]] += row[3]
    for cell in ws[1]:
        cell.font = Font(bold=True)
    ws.freeze_panes = "A2"
    ws.append(["Total", None, None, f"=SUM(D2:D{len(rentals) + 1})"])
    bikes = wb.create_sheet("Bikes")
    bikes.append(["Bike", "Amount"])
    for bike, amount in sorted(sums.items(), key=lambda x: (-round(x[1], 2), x[0])):
        bikes.append([bike, round(amount, 2)])
        bikes.cell(bikes.max_row, 1).data_type = "s"
    file = BytesIO()
    wb.save(file)
    return file.getvalue()`, {"lib":"openpyxl"}],
],
/* == end excel-pdf-email == */
/* == scheduling-python == */
'scheduling-python': [
  ["m", "In which order do the five fields of a cron line stand?", ["Hour, minute, day, month, weekday","Minute, hour, day of month, month, day of week","Second, minute, hour, day, month","Weekday, month, day, hour, minute"], 1, "From small to large, and the day of the week at the end."],
  ["m", "When does `* 5 * * *` run?", ["Once at 5:00","Every five minutes","In every minute from 5:00 to 5:59","On the fifth of each month"], 2, "`*` in the first field means every minute. For 5:00 write `0 5 * * *`."],
  ["m", "When does `*/45 * * * *` run?", ["At minute 0 and 45 of each hour","Every 45 minutes, evenly","45 times an hour","Only at minute 45"], 0, "The steps begin anew in each hour, so the pauses are 45 and 15 minutes."],
  ["m", "When does `0 9 13 * 5` run in cron?", ["Only on Friday the 13th","Never","On 13 May","On every 13th and on every Friday"], 3, "If day of month and day of week are both restricted, one of them is enough."],
  ["m", "A command works in the terminal but not in cron. What is the most common reason?", ["cron runs only at night","cron has a different environment: short PATH, no variables, another folder","cron cannot start Python","The file is too large"], 1, "Write complete paths and load the variables explicitly."],
  ["m", "How do you use a virtual environment in a cron line?", ["With `source activate` in an extra line","It is not possible","With `pip install` before each run","By calling its Python directly: `/srv/app/.venv/bin/python script.py`"], 3, "This Python finds its packages by itself, without activating."],
  ["m", "What is `Persistent=true` in a systemd timer good for?", ["A run missed while the computer was off is caught up after the start","The service is never stopped","The output is kept for ever","The timer survives its deletion"], 0, "systemd stores the last run on disk."],
  ["m", "A systemd timer fires while its service is still running. What happens?", ["A second process starts","The running one is stopped","Nothing, the service is already active","The timer is switched off"], 2, "So overlapping is impossible by itself."],
  ["m", "Where do you find the output of a job started by a systemd timer?", ["In a mail","With `journalctl -u name.service`","In `/tmp/cron.out`","Nowhere, it is thrown away"], 1, "With cron you have to redirect it yourself."],
  ["m", "What is the default `concurrencyPolicy` of a Kubernetes CronJob?", ["`Forbid`","`Replace`","`Allow`, so runs may overlap","There is none"], 2, "For most jobs you want `Forbid`."],
  ["m", "When is APScheduler the right choice rather than cron?", ["When the program itself keeps the times, for example because users set them","When the job must run although the program is not running","When the server has only one processor","Always, because it is Python"], 0, "The scheduler lives only as long as its process."],
  ["m", "You use a job store in APScheduler, and after each restart the job exists once more. What is missing?", ["`coalesce=True`","`max_instances=1`","A second job store","A fixed `id` and `replace_existing=True`"], 3, "Without an id each start creates a new job."],
  ["m", "What does `misfire_grace_time=3600` mean?", ["The job may run for one hour at most","A run may still start up to one hour late","The job runs every hour","After an error it waits one hour"], 1, "The default is one second, so a late run is skipped."],
  ["m", "A job “fetch the newest exchange rate” was missed 24 times. What do you want?", ["24 runs in a row","No run until tomorrow","One run, with `coalesce=True`","24 parallel runs"], 2, "Only the newest state counts. For results per hour it would be different."],
  ["m", "Why does an overlap of runs get worse by itself?", ["cron starts more and more often","Both runs share the resources, get slower, and so overlap with the next ones too","The log becomes too large","Python shares the GIL between processes"], 1, "After an hour ten of them may be running."],
  ["m", "What does `flock -n /tmp/x.lock command` do in a crontab?", ["It locks the crontab","It waits until the other one is finished","It repeats the command","It starts the command only if nobody else holds the lock, otherwise it ends at once"], 3, "`-n` means: do not wait."],
  ["m", "What happens to a daily job at 2:30 in Berlin on the day the clock jumps forward?", ["2:30 does not exist on that day, so depending on the scheduler the run is missing","It runs at 1:30","It runs twice","Nothing special"], 0, "In autumn 2:30 comes twice. So schedule nothing between 1:00 and 3:00."],
  ["m", "The bread list must arrive at 5:30 local time all year. Which zone do you give the scheduler?", ["UTC","UTC+1","`Europe/Berlin`","The zone of the server, whatever it is"], 2, "A fixed offset or UTC would shift the time by an hour for half the year."],
  ["m", "Four web workers each start a scheduler. How do you make sure that a job runs only once?", ["`max_instances=1`","A table with a unique key on job and planned time; only one can insert it","`coalesce=True`","A `threading.Lock`"], 1, "The options and the lock only work within one process."],
  ["m", "Why should a job get its planned time as an argument instead of asking for `date.today()`?", ["It is faster","`today()` is not allowed in cron","So that the log becomes shorter","So that a repeated or late run works on the right day"], 3, "This makes catching up a simple loop."],
  ["o", `def field(text, low, high):
    part, _, step = text.partition("/")
    a, b = (low, high) if part == "*" else map(int, part.split("-"))
    return list(range(a, b + 1, int(step or 1)))
print(field("*/25", 0, 59), field("1-5", 0, 7), field("8-18/5", 0, 23))`, ["[25, 50] [1, 2, 3, 4, 5] [8, 13, 18]","[0, 25, 50] [1, 2, 3, 4] [8, 13]","[0, 25, 50] [1, 2, 3, 4, 5] [8, 13, 18]","[0, 25, 50, 75] [1, 2, 3, 4, 5] [8, 13, 18]"], 2, "Steps begin at the lower limit, and ranges include their end."],
  ["o", `from datetime import date, timedelta
d, hits = date(2026, 3, 1), []
while d.month == 3:
    if d.day == 13 or d.isoweekday() == 5:
        hits.append(d.day)
    d += timedelta(1)
print(hits)`, ["[13]","[6, 13, 20, 27]","[13, 20]","[1, 13, 27]"], 1, "The OR rule of cron. In March 2026 the 13th is itself a Friday."],
  ["o", `now, planned = 0, 0
sleeping, rule = [], []
for _ in range(4):
    sleeping.append(now)
    now += 3 + 60
    rule.append(planned)
    planned += 60
print(sleeping, rule)`, ["[0, 63, 126, 189] [0, 60, 120, 180]","[0, 60, 120, 180] [0, 60, 120, 180]","[0, 63, 126, 189] [0, 63, 126, 189]","[3, 66, 129, 192] [0, 60, 120, 180]"], 0, "With `sleep` the 3 seconds of work are added in each round."],
  ["o", `import heapq
heap = [(5, "bread"), (2, "backup")]
heapq.heapify(heap)
done = []
while len(done) < 4:
    t, job = heapq.heappop(heap)
    done.append(f"{t}{job[1]}")
    heapq.heappush(heap, (t + {"bread": 5, "backup": 4}[job], job))
print(done)`, ["['5r', '2a', '6a', '10r']","['2a', '6a', '5r', '10a']","['2a', '5r', '10r', '6a']","['2a', '5r', '6a', '10a']"], 3, "Always the earliest first. At 10 the name decides, and “backup” comes before “bread”."],
  ["o", `from datetime import datetime, timedelta, timezone
from zoneinfo import ZoneInfo
z = ZoneInfo("Europe/Berlin")
hits = []
for day, month in ((29, 3), (25, 10)):
    t = datetime(2026, month, day, tzinfo=z).astimezone(timezone.utc)
    hits.append(sum((t + timedelta(minutes=m)).astimezone(z).strftime("%H:%M") == "02:30" for m in range(1440)))
print(hits)`, ["[1, 1]","[0, 1]","[0, 2]","[2, 0]"], 2, "In spring 2:30 is missing, in autumn it comes twice."],
  ["o", `from datetime import datetime, timezone
from zoneinfo import ZoneInfo
z = ZoneInfo("Europe/Berlin")
print([datetime(2026, m, 1, 5, 30, tzinfo=z).astimezone(timezone.utc).hour for m in (1, 7)])`, ["[4, 3]","[5, 5]","[4, 4]","[6, 7]"], 0, "The same time on the wall is another hour in UTC in summer. So a job for people needs the zone."],
  ["o", `import sqlite3
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE runs (job TEXT, slot TEXT, PRIMARY KEY (job, slot))")
got = [db.execute("INSERT INTO runs VALUES ('bread', ?) ON CONFLICT DO NOTHING", (s,)).rowcount for s in ("05:30", "05:30", "05:31")]
print(got)`, ["[1, 1, 1]","[1, 0, 1]","[1, 0, 0]","IntegrityError"], 1, "`rowcount` shows who has won the slot."],
  ["o", `planned = {f"03-{d}" for d in range(16, 21)}
finished = {"03-16", "03-17", "03-19"}
print(sorted(planned - finished))`, ["['03-16', '03-17', '03-19']","['03-20']","['03-18', '03-19', '03-20']","['03-18', '03-20']"], 3, "Catching up means: planned times without the finished ones."],
  ["o", `def starts(now, missed, grace, coalesce):
    slots = missed[-1:] if coalesce else missed
    return [s for s in slots if now - s <= grace]
missed = [10, 20, 30, 40]
print(starts(45, missed, 1, False), starts(45, missed, 30, False), starts(45, missed, 30, True))`, ["[] [20, 30, 40] [40]","[40] [20, 30, 40] [40]","[] [10, 20, 30, 40] [40]","[] [20, 30, 40] [20]"], 0, "First the grace time decides, and with `coalesce` only the last one is left."],
  ["o", `interval, work = 5, 7
running, peak = [], 0
for t in range(0, 40, interval):
    running = [end for end in running if end > t]
    running.append(t + work * (1 + len(running)))
    peak = max(peak, len(running))
print(peak)`, ["1","2","5","8"], 2, "Each run gets slower by those already there, so more and more overlap."],
  ["o", `import datetime as dt
class Clock:
    def __init__(self, now): self.t = now
    def now(self): return self.t
def overdue(last, clock, limit=dt.timedelta(hours=25)):
    return clock.now() - last > limit
c = Clock(dt.datetime(2026, 3, 21, 5, 30))
last = dt.datetime(2026, 3, 20, 5, 30)
a = overdue(last, c)
c.t += dt.timedelta(hours=2)
print(a, overdue(last, c))`, ["True True","False True","False False","True False"], 1, "With a clock that you pass in, the test needs no waiting."],
  ["o", `from datetime import date, timedelta
def report(day=None):
    return (day or date(2026, 3, 23)) - timedelta(1)     # stands for date.today()
print(report().day, report(date(2026, 3, 21)).day)`, ["20 20","22 21","23 21","22 20"], 3, "Started two days late, the first form calculates a different day. With an argument it stays the right one."],
  ["t", "You have to run a job every night. How do you proceed?", "I take the scheduler that already exists in the environment: a systemd timer or cron on a server, a CronJob in Kubernetes, the scheduler of the cloud. Then I clarify five points: who starts it after a reboot, what happens with missed runs, what with overlapping ones, which time zone applies, and what if several servers have the same plan. The job itself gets its planned time as an argument, is repeatable, has a time limit, and writes a log. After success it gives a sign of life, and a monitor raises the alarm if this is missing."],
  ["t", "cron or systemd timers: which are the differences in practice?", "cron is everywhere and needs one line. But it has a poor environment, forgets missed runs, allows overlaps, and its output goes into a mail that often nobody gets. A systemd timer needs two files, but offers a complete description of the environment, logs in the journal, a time limit, catching up with `Persistent=true`, a random delay, and no second start while the service is running. I can also start the service by hand under exactly the same conditions. On a Linux server I therefore take the timer, and cron for simple cases or where there is no systemd, for example in small containers."],
  ["t", "What are misfire, grace time and coalescing?", "A misfire is a run that could not start at its planned time, because the program was off or busy. The grace time says how late it may still start; what is older is skipped. In APScheduler it is one second by default, which is why jobs silently fail to run in busy programs. Coalescing is about several missed runs of the same job: with it they become a single one, without it each is started. For jobs that fetch the current state one is enough. For jobs that calculate a separate result for each period, each has to run, with its own planned time as an argument."],
  ["t", "How do you prevent a job from running several times if the application runs on three servers?", "The cleanest way is not to have the scheduler in the application at all, but once outside, and it calls one server or puts a message into a queue. If each server has its own scheduler, they must agree. I use a table with a unique key on job name and planned time: each tries to insert the row, exactly one succeeds and works. The planned time matters, since the current time differs a little on each server. A lock in Redis or an advisory lock in the database works too, but one must consider that it can expire or that a server dies while holding it. The job should be idempotent anyway."],
  ["t", "What can go wrong with scheduled jobs when the clocks change?", "In zones with summer time an hour is missing in spring, and one comes twice in autumn. A daily job at 2:30 local time then does not run on one day, or runs twice on another, and tools differ in how they treat this. Jobs with intervals are not affected if they calculate in UTC. I schedule technical jobs in UTC. Jobs that must fit people's time get an explicit zone, such as Europe/Berlin, and no time between 1:00 and 3:00. For calculations “per day” I remember that a day can have 23 or 25 hours, so I calculate the limits of the day in the zone and not with 24 hours."],
  ["t", "Why does a job run by hand but not in cron, and how do you find the reason?", "Usually it is the environment. cron does not read my shell files, has a short PATH, starts in the home folder, and has neither my variables nor an active virtual environment. Then there are rights, if it runs as another user, and the percent sign, which cron takes for a line break. I first redirect stdout and stderr to a file, look in the system log whether it was started at all, and print the environment from a test job. Then I start the command with `env -i` under the same conditions. The cure is complete paths, the Python of the environment, and variables from a file."],
  ["t", "A job every five minutes sometimes takes ten. What do you do?", "First I prevent the overlap, for otherwise the runs slow each other down and pile up: `flock -n` with cron, `Forbid` in Kubernetes, or `max_instances=1` in APScheduler. A time limit makes sure that a hanging run does not block everything. Then I decide what happens with the skipped run: if the next one takes along all open work, nothing is lost. After that I look for the cause: a slow query, a growing table, a foreign service. If the amount of work is simply too large, a queue with several workers is the better model than a schedule. And I watch the duration as a metric."],
  ["t", "How do you test code that depends on time?", "I separate three things. The job is a function that gets its time as an argument, so I can test it for any day, including the end of the month, 29 February and the clock change. The rule I test by calculating the next times and comparing them with a list written by hand. My own logic, such as grace times or alarms, gets a clock as an object or a function; in the test I set it and move it on, without `sleep`. Libraries such as freezegun or time-machine help if old code calls `datetime.now()` directly. Whether the scheduler itself works I do not test, only its configuration once in a test environment."],
  ["t", "Celery beat, APScheduler, cron: when do you use which?", "cron or a systemd timer when a script should start at fixed times and no application needs to be involved. APScheduler when a single program manages its own times, for instance because users set them, and a second system would be too much. Celery beat when there is already Celery with workers: beat only puts messages into the queue at the right time, and the workers share the work, with repetition and monitoring. Beat itself may run only once. For chains of jobs with dependencies, repetition for past days and an overview I take a tool such as Airflow, Dagster or Prefect."],
  ["t", "How do you design a job so that missed periods can be calculated later?", "The period is an argument, for example the day, and never derived from the current time. The job reads only data of this period and replaces its result for it completely, for instance by deleting and inserting in one transaction, so that a repetition adds nothing twice. A table notes which periods are finished. Catching up is then a loop over planned minus finished, if necessary with a limit on how many run at once, so that they do not overload the database. Problematic are sources that only give the present state; there I save a raw copy each day, for otherwise the past cannot be calculated again."],
  ["c", "Does this minute fit?", "Write `fits(line, t)`: does the `datetime` `t` match the cron line? Fields: minute 0–59, hour 0–23, day of month 1–31, month 1–12, day of week 0–7 (0 and 7 are Sunday). Allowed in every field: `*`, numbers, ranges `a-b`, lists with commas, and steps `/n` after `*` or a range. If **both** day fields are something else than `*`, one of them is enough, otherwise all must fit. Wrong lines (not five fields, no numbers, outside the limits, `a > b`, step 0) raise `ValueError`.", `from datetime import datetime
def fits(line, t):
    minute, hour, *_ = line.split()
    return t.minute == int(minute) and t.hour == int(hour)`, `from datetime import datetime
D = datetime
assert fits("30 5 * * 1-5", D(2026, 3, 20, 5, 30)) and not fits("30 5 * * 1-5", D(2026, 3, 21, 5, 30))
assert [m for m in range(60) if fits("*/25 * * * *", D(2026, 1, 1, 0, m))] == [0, 25, 50]
assert [m for m in range(60) if fits("5,10-20/5,59 * * * *", D(2026, 1, 1, 0, m))] == [5, 10, 15, 20, 59]
march = lambda line: [d for d in range(1, 32) if fits(line, D(2026, 3, d, 9, 0))]
assert march("0 9 10 * 5") == [6, 10, 13, 20, 27], march("0 9 10 * 5")
assert march("0 9 10 * *") == [10] and march("0 9 * * 5") == [6, 13, 20, 27]
assert march("0 9 * * 0") == march("0 9 * * 7") == [1, 8, 15, 22, 29], "0 and 7 are Sunday"
assert march("0 9 * * 5-7") == [1, 6, 7, 8, 13, 14, 15, 20, 21, 22, 27, 28, 29]
assert march("0 9 * 4 *") == []
for bad in ("* * * *", "60 * * * *", "* 24 * * *", "* * 0 * *", "* * * 13 *", "* * * * 8", "5-1 * * * *", "*/0 * * * *", "x * * * *", "", "1,, * * * *", "-5 * * * *"):
    try:
        fits(bad, D(2026, 1, 1))
    except ValueError:
        pass
    else:
        raise AssertionError(f"{bad!r} must be refused")`, `from datetime import datetime

LIMITS = [(0, 59), (0, 23), (1, 31), (1, 12), (0, 7)]

def field(text, low, high):
    allowed = set()
    for part in text.split(","):
        span, slash, step = part.partition("/")
        step = int(step) if slash else 1
        if span == "*":
            first, last = low, high
        else:
            a, dash, b = span.partition("-")
            first = int(a)
            last = int(b) if dash else first
        if step < 1 or not low <= first <= last <= high:
            raise ValueError(f"wrong field: {text!r}")
        allowed.update(range(first, last + 1, step))
    return allowed

def fits(line, t):
    parts = line.split()
    if len(parts) != 5:
        raise ValueError("a cron line has five fields")
    minute, hour, day, month, weekday = (field(p, *limit) for p, limit in zip(parts, LIMITS))
    on_day = t.day in day
    on_weekday = t.isoweekday() % 7 in {d % 7 for d in weekday}
    both = parts[2] != "*" and parts[4] != "*"
    right_day = (on_day or on_weekday) if both else (on_day and on_weekday)
    return right_day and t.minute in minute and t.hour in hour and t.month in month`],
  ["c", "Which runs are due?", "Write `due(last, now, every, grace, coalesce=False)`. `last` is the planned time of the last run that was started, `every` the interval (`timedelta`). The planned times after it are `last + every`, `last + 2 * every`, and so on. Return a pair `(start, new_last)`: `start` is the list of the planned times up to and including `now` that should be started now, oldest first. What is **more than** `grace` late is skipped. With `coalesce=True` at most one is left, the newest. `new_last` is the newest planned time up to `now`, even if it was skipped, and `last` if there is none. An `every` of 0 or less is a `ValueError`. It must be quick even if `last` is ten years ago and `every` is one second, as long as `grace` is small.", `from datetime import datetime, timedelta
def due(last, now, every, grace, coalesce=False):
    slots = []
    t = last + every
    while t < now:
        slots.append(t)
        t = t + every
    return slots, now`, `from datetime import datetime, timedelta
import time
T = lambda h, m=0, s=0: datetime(2026, 3, 20, h, m, s)
H, M, S = timedelta(hours=1), timedelta(minutes=1), timedelta(seconds=1)
assert due(T(1), T(1, 59), H, H) == ([], T(1))
assert due(T(1), T(2), H, S) == ([T(2)], T(2)), "exactly now is due"
assert due(T(1), T(2, 0, 1), H, S) == ([T(2)], T(2)), "exactly at the limit still starts"
assert due(T(1), T(2, 0, 2), H, S) == ([], T(2)), "too late: skipped, but not forgotten"
assert due(T(1), T(5, 10), H, 24 * H) == ([T(2), T(3), T(4), T(5)], T(5))
assert due(T(1), T(5, 10), H, 24 * H, True) == ([T(5)], T(5))
assert due(T(1), T(5, 10), H, 90 * M) == ([T(4), T(5)], T(5))
assert due(T(1), T(5, 10), H, M, True) == ([], T(5))
begin = time.perf_counter()
start, new = due(datetime(2016, 1, 1), T(5), S, 2 * S)
assert start == [T(4, 59, 58), T(4, 59, 59), T(5)] and new == T(5)
assert time.perf_counter() - begin < 1, "calculate, do not count"
for bad in (timedelta(0), -H):
    try:
        due(T(1), T(2), bad, H)
    except ValueError:
        pass
    else:
        raise AssertionError("every must be positive")`, `from datetime import datetime, timedelta

def due(last, now, every, grace, coalesce=False):
    if every <= timedelta(0):
        raise ValueError("every must be positive")
    count = (now - last) // every
    if count < 1:
        return [], last
    newest = last + count * every
    start, slot = [], newest
    while slot > last and now - slot <= grace:
        start.append(slot)
        if coalesce:
            break
        slot -= every
    return start[::-1], newest`],
  ["c", "Only one of many", "Several servers share an SQLite database. Write `run_once(db, job, slot, server, work)`. It makes sure that for each pair of `job` and `slot` (text) the work is successfully done only **once**. Create the table yourself if it is missing. Who gets the slot calls `work(slot)` and returns `\"done\"`. If somebody already has the slot (still running or finished), return `\"taken\"` without calling `work`. If `work` raises an exception, free the slot again, so that the next server may try, and return `\"failed\"`. After success the slot stays taken for ever. Also write `finished(db, job)`: a sorted list of pairs `(slot, server)` of the runs that were **successful**; one still running does not belong to it.", `def run_once(db, job, slot, server, work):
    work(slot)
    return "done"
def finished(db, job):
    return []`, `import sqlite3
db = sqlite3.connect(":memory:")
calls = []
assert finished(db, "bread") == []
assert run_once(db, "bread", "05:30", "A", calls.append) == "done"
assert run_once(db, "bread", "05:30", "B", calls.append) == "taken" and calls == ["05:30"]
assert run_once(db, "bread", "05:31", "B", calls.append) == "done"
assert run_once(db, "backup", "05:30", "B", calls.append) == "done", "another job has its own slots"
def broken(slot):
    assert run_once(db, "bread", slot, "C", calls.append) == "taken", "while one is running, nobody else may start"
    assert ("05:32", "A") not in finished(db, "bread"), "running is not finished"
    raise RuntimeError("no network")
assert run_once(db, "bread", "05:32", "A", broken) == "failed"
assert [s for s, _ in finished(db, "bread")] == ["05:30", "05:31"]
assert run_once(db, "bread", "05:32", "C", calls.append) == "done", "after an error the slot is free"
assert finished(db, "bread") == [("05:30", "A"), ("05:31", "B"), ("05:32", "C")], finished(db, "bread")
assert calls == ["05:30", "05:31", "05:30", "05:32"]
assert not db.in_transaction, "commit, so that the other servers see it"`, `def table(db):
    with db:
        db.execute("CREATE TABLE IF NOT EXISTS slots (job TEXT, slot TEXT, server TEXT, done INTEGER, PRIMARY KEY (job, slot))")

def run_once(db, job, slot, server, work):
    table(db)
    with db:
        won = db.execute("INSERT INTO slots VALUES (?, ?, ?, 0) ON CONFLICT DO NOTHING", (job, slot, server)).rowcount == 1
    if not won:
        return "taken"
    try:
        work(slot)
    except Exception:
        with db:
            db.execute("DELETE FROM slots WHERE job = ? AND slot = ?", (job, slot))
        return "failed"
    with db:
        db.execute("UPDATE slots SET done = 1 WHERE job = ? AND slot = ?", (job, slot))
    return "done"

def finished(db, job):
    table(db)
    return db.execute("SELECT slot, server FROM slots WHERE job = ? AND done = 1 ORDER BY slot", (job,)).fetchall()`],
],
/* == end scheduling-python == */
/* == ssh-fabric-ansible == */
'ssh-fabric-ansible': [
  ["m", "What does the host key of an SSH server prove?", ["That you may log in","That you are talking to the right machine","That the password is correct","That the software is up to date"], 1, "Your own key proves who you are, the host key proves who the server is."],
  ["m", "Which part of your key pair lies on the server in `authorized_keys`?", ["The public one","The private one","Both","Neither, only a hash of the password"], 0, "The private part never leaves your computer."],
  ["m", "Why does a script use `ssh -o BatchMode=yes`?", ["It compresses the data","It runs several commands at once","It switches off the check of the host key","ssh then never asks for a password but fails at once"], 3, "Otherwise a nightly script waits for an answer for ever."],
  ["m", "`ssh pi1 station-check` ends with exit code 255. What does it probably mean?", ["The check found 255 errors","Everything is fine","The connection itself failed","The command does not exist"], 2, "All other codes come from the remote command."],
  ["m", "Paramiko: `client.exec_command(\"false\")`. What happens?", ["`CalledProcessError`","No exception; the exit code must be asked for with `recv_exit_status()`","The connection is closed","It returns `False`"], 1, "The call returns at once with three objects similar to files."],
  ["m", "Why read `stdout` before calling `recv_exit_status()`?", ["With much output the buffer fills up, and both sides wait for each other","Otherwise the exit code is wrong","The output is deleted by the call","Python requires this order"], 0, "The command cannot end as long as nobody takes its output."],
  ["m", "What does `set_missing_host_key_policy(AutoAddPolicy())` mean?", ["Keys are created automatically","Your key is copied to the server","Changed keys are repaired","Any unknown machine is accepted without a check"], 3, "Somebody who redirects the connection is then believed as well."],
  ["m", "A **known** host key has suddenly changed. What do you do?", ["Delete the line at once","Use `AutoAddPolicy`","Find out why, for example a new installation, and only then replace it","Restart the server"], 2, "It may also be an attack."],
  ["m", "`exec_command(\"cd /srv\")` and then `exec_command(\"pwd\")` prints the home folder. Why?", ["`cd` needs root rights","Every command gets its own new shell","`pwd` is wrong","`/srv` does not exist"], 1, "Write `cd /srv && pwd` in one command."],
  ["m", "`subprocess.run([\"ssh\", \"pi1\", \"rm\", \"old data.txt\"])`. What arrives?", ["An exact list of arguments","An error, as lists are forbidden","Only `rm`","The text `rm old data.txt`, which the shell there splits into two files"], 3, "ssh joins the parts with blanks. Use `shlex.join`."],
  ["m", "How does Fabric behave if a command run by `c.run()` fails?", ["It raises `UnexpectedExit`, unless you say `warn=True`","It ignores it","It repeats it three times","It returns `None`"], 0, "With `warn=True` you look at `result.ok` yourself."],
  ["m", "You read `from fabric.api import run, env` in an article. What do you conclude?", ["This is the newest version","This is Ansible","The article is about Fabric 1, which has a different interface","`fabric.api` must be installed separately"], 2, "Today you use `from fabric import Connection`."],
  ["m", "Why should you upload a configuration under a temporary name first?", ["Because SFTP cannot overwrite","So that a break in the connection leaves no half file, and you can test it before","To save time","Because of the rights of the user"], 1, "Then `posix_rename` replaces it at once."],
  ["m", "How do you bring a risky change to 50 servers?", ["To all at once, so that they are the same","By hand, one after the other","At night, when nobody looks","To one first, check its effect, then in groups, and stop on errors"], 3, "A mistake then hits one machine and not 50."],
  ["m", "What is drift?", ["Machines that should be the same slowly become different","Delay in the network","A clock that runs slow","The loss of a connection"], 0, "It comes from changes by hand and from machines that were off during a change."],
  ["m", "What has to be installed on a Linux machine that Ansible manages?", ["An Ansible agent","Docker","Only Python and access through SSH","The same version of Ansible"], 2, "Ansible sends its modules over and runs them there."],
  ["m", "What is a handler in Ansible?", ["A machine in the inventory","A task that runs at the end, once, and only if another one has reported a change","A module for errors","The user with root rights"], 1, "Typical: restart the service if its configuration has changed."],
  ["m", "Why does a task with `ansible.builtin.command` always report `changed`?", ["Because of an error in Ansible","Because it always runs as root","Because it has no exit code","Because a command does not know whether it has changed something"], 3, "Say it with `changed_when` or `creates`, or use a proper module."],
  ["m", "What does `ansible-playbook … --check --diff` do?", ["It shows what would be changed, without changing it","It checks only the YAML syntax","It compares two playbooks","It undoes the last run"], 0, "Your own modules must support it with `supports_check_mode=True`."],
  ["m", "Servers run from images that are built automatically. How do you change a setting on them?", ["With Fabric on each machine","By hand with ssh","You build a new image and replace the machines","With `AutoAddPolicy`"], 2, "A machine that is never changed cannot drift."],
  ["o", `import shlex
args = ["rm", "old data.txt"]
print(len(shlex.split(" ".join(args))), len(shlex.split(shlex.join(args))))`, ["2 2","3 2","2 3","3 3"], 1, "Without quotes the shell makes two file names of it."],
  ["o", `import shlex
print(shlex.quote("pi1.log"), shlex.quote("a b"), shlex.quote("x; reboot"))`, ["'pi1.log' 'a b' 'x; reboot'","pi1.log \"a b\" \"x; reboot\"","pi1.log a\\ b x\\;\\ reboot","pi1.log 'a b' 'x; reboot'"], 3, "Only what needs it is put into quotes."],
  ["o", `def ensure(lines, wanted):
    if wanted in lines:
        return lines, False
    return [*lines, wanted], True
state, log = [], []
for _ in range(3):
    state, changed = ensure(state, "interval=300")
    log.append(changed)
print(len(state), log)`, ["1 [True, False, False]","3 [True, True, True]","1 [True, True, True]","0 [False, False, False]"], 0, "Idempotent: only the first run changes something."],
  ["o", `def policy(known, host, key, auto):
    if host in known:
        return known[host] == key
    if auto:
        known[host] = key
    return auto
known = {}
print(policy(known, "pi1", "A", False), policy(known, "pi1", "B", True), policy(known, "pi1", "A", True))`, ["False True True","True True False","False True False","False False False"], 2, "With auto-add the wrong key B was accepted, and now the real one, A, is refused."],
  ["o", `hosts = ["pi1", "pi2", "pi3", "pi4", "pi5"]
serial, groups = [1, 2], []
while hosts:
    n = serial[min(len(groups), len(serial) - 1)]
    groups.append(hosts[:n])
    hosts = hosts[n:]
print([len(g) for g in groups])`, ["[1, 2]","[1, 2, 2]","[1, 2, 1, 1]","[2, 2, 1]"], 1, "The last number of `serial` is repeated until all are done."],
  ["o", `def run(host):
    if host == "pi3":
        raise TimeoutError("off")
    return "ok"
result = {}
for h in ("pi1", "pi3", "pi5"):
    try:
        result[h] = run(h)
    except TimeoutError as e:
        result[h] = str(e)
print(result)`, ["TimeoutError: off","{'pi1': 'ok'}","{'pi1': 'ok', 'pi5': 'ok'}","{'pi1': 'ok', 'pi3': 'off', 'pi5': 'ok'}"], 3, "Collect errors for each machine, and go on with the others."],
  ["o", `import base64, hashlib
fp = "SHA256:" + base64.b64encode(hashlib.sha256(b"key").digest()).decode().rstrip("=")
print(len(fp), fp.startswith("SHA256:"), fp.endswith("="))`, ["50 True False","51 True True","71 True False","39 True False"], 0, "32 bytes become 43 characters without the filling, plus 7 for the name."],
  ["o", `text = "[stations]\\npi1 ansible_host=10.0.0.11\\npi2 ansible_host=10.0.0.12\\n"
lines = [line.split() for line in text.splitlines() if not line.startswith("[")]
hosts = {name: var.split("=")[1] for name, var in lines}
print(list(hosts), hosts["pi2"])`, ["['[stations]', 'pi1', 'pi2'] 10.0.0.12","['pi1', 'pi2'] ansible_host","['pi1', 'pi2'] 10.0.0.12","['pi1', 'pi2'] 10.0.0.11"], 2, "A simple inventory: the name of the machine first, then its variables."],
  ["o", `runs = [{"changed": True}, {"changed": False}, {"changed": True}]
restarts = 0
for result in runs:
    if result["changed"]:
        notified = True
if notified:
    restarts += 1
print(restarts, sum(r["changed"] for r in runs))`, ["2 2","1 2","1 1","3 2"], 1, "Two tasks have reported a change, but the handler runs only once at the end."],
  ["o", `import difflib
before, after = "a=1\\ninterval=600\\n", "a=1\\ninterval=300\\n"
d = [x for x in difflib.unified_diff(before.splitlines(), after.splitlines(), lineterm="", n=0) if x[0] in "+-" and x[:3] not in ("+++", "---")]
print(d)`, ["['-a=1', '-interval=600', '+a=1', '+interval=300']","['+interval=600', '-interval=300']","['interval=300']","['-interval=600', '+interval=300']"], 3, "This is what `--diff` shows before you say yes."],
  ["o", `from concurrent.futures import ThreadPoolExecutor
def check(host):
    if host == "pi2":
        raise ConnectionError("off")
    return host.upper()
with ThreadPoolExecutor(3) as pool:
    futures = {h: pool.submit(check, h) for h in ("pi1", "pi2", "pi3")}
print([str(f.exception() or f.result()) for f in futures.values()])`, ["['PI1', 'off', 'PI3']","ConnectionError: off","['PI1', 'PI3', 'off']","['PI1', 'None', 'PI3']"], 0, "Each future keeps its own error, and the order is that of the dict.", {"local":"starts threads"}],
  ["o", `class Result:
    def __init__(self, exited): self.exited = exited
    ok = property(lambda s: s.exited == 0)
def run(code, warn=False):
    if code and not warn:
        raise RuntimeError(f"exit {code}")
    return Result(code)
try:
    print(run(3, warn=True).ok, end=" ")
    print(run(0).ok, end=" ")
    print(run(3).ok, end=" ")
except RuntimeError as e:
    print(e)`, ["False True False","exit 3","False True exit 3","True True exit 3"], 2, "This is how Fabric behaves: an exception by default, a result with `warn=True`."],
  ["t", "What happens when an SSH connection is set up?", "Client and server agree on procedures and create a common key for the session, so everything after it is encrypted. The server signs with its host key, and the client compares this key with known_hosts; that way it knows it is talking to the right machine. Then the user proves their identity, usually with a key pair: the server knows the public part from authorized_keys, and the client signs with the private one, which never leaves the computer or the agent. In the finished connection several channels can be opened, for commands, for files with SFTP, or for forwarded ports."],
  ["t", "Paramiko, Fabric, Ansible or simply subprocess with ssh: how do you choose?", "For one command on one machine `subprocess` with the ssh program is enough; it uses my config, keys and agent. I take Paramiko if SSH is part of a program, for example a service that fetches files, or if I need several channels or output while it is still coming. Fabric is for actions on several machines, such as restarting or fetching logs, with short code and sensible errors. As soon as machines should have a certain state for a long time, I take Ansible, because it is idempotent, can show the differences beforehand, and the description lies in Git. And if the machines come from images, I rather change the image."],
  ["t", "Why should you never use AutoAddPolicy in operation, and what is the alternative?", "The host key is the only proof that the machine that answers is the right one. With AutoAddPolicy each unknown key is accepted, so an attacker who redirects the connection receives commands, files and perhaps passwords for sudo, and the wrong key is even remembered. The alternative is to distribute the keys beforehand: read them when setting up the machine, from the console of the provider or within a closed network, compare the fingerprint, and put them in a known_hosts file that is kept in the repository. With many machines a certificate authority for host keys is better, then clients trust one signature."],
  ["t", "What do you pay attention to when a program runs commands on a remote machine?", "That a shell reads the text over there, so I build commands with `shlex.join` and never put foreign values in with an f-string. Each command starts in a new shell, so folder and variables must be part of the command, and paths should be complete. I set time limits for the connection and for the command. I read the output before I ask for the exit code, and I check this code, because Paramiko raises no exception. The connection is reused for several commands. And the user on the other side has only the rights that this task needs."],
  ["t", "What does idempotent mean in configuration management, and why is it important?", "A run brings the machine into the described state, no matter what it was before, and a second run changes nothing. For this each step first reads the actual state, compares it, and only acts on a difference. It is important, because runs are often repeated: a machine was off, a run stopped half-way, a new one is added. With commands such as “append this line” each repetition does damage; with states it is safe. It also makes the report meaningful: `changed=0` means that everything is as described, and an unexpected change shows that somebody has changed something by hand."],
  ["t", "How does Ansible work technically?", "It reads the inventory with the machines and the playbook with the tasks. For each task it packs the module, a small Python program, together with its arguments, sends it over SSH to the machine, runs it there and gets the result as JSON, with `changed`, possibly `failed`, and further data. Nothing but Python has to be on the target. By default it does each task on several machines in parallel, five with the standard setting, and only then goes to the next task. Handlers run at the end if something reported a change. With `serial` it goes through the machines in groups instead."],
  ["t", "How do you write a module of your own for Ansible?", "It is a Python file in the folder `library` or in a collection. `AnsibleModule` gets the description of the arguments with types and required fields, and `supports_check_mode=True`. Then I read the present state, calculate the wanted one in a pure function, and compare. If they differ and check mode is off, I change it, with a temporary file and `atomic_move`. At the end stands `exit_json` with an honest `changed` and a diff, or `fail_json` with a clear message. The pure function I test with pytest, the module as a whole with a container. Since it runs with the Python of the target, I use only the standard library."],
  ["t", "How do you roll out a change to many servers without a big failure?", "The change is in Git and has been reviewed. A dry run with a diff shows whether exactly what I expect would change. Then it goes to one machine, and I check the effect from outside, for example whether requests are answered or values arrive, not only whether the process is running. After that come groups that get larger, with the same check after each one and a stop as soon as too many fail. Machines behind a load balancer are taken out before and put back afterwards. The old configuration is kept, so that going back is one command. At the end there is a report for each machine, including those not reached."],
  ["t", "How do you protect SSH access used by automation?", "Every automation has its own user and its own key, so that one can block it without affecting others. In authorized_keys I restrict it to an address and, if possible, to a single command. With sudo it may only do what it needs. The private key lies in a secret store and not in the repository, and it is changed regularly; better are certificates that are valid only for hours. Login with a password and as root is switched off. Access goes through a jump host that logs. Secrets for the playbooks are encrypted, for example with Ansible Vault, and tasks that use them do not print them."],
  ["t", "When would you not use Ansible or SSH to change servers?", "If the servers are containers or virtual machines from an image. Then I change the image, build it automatically, test it, and replace the old machines with new ones; going back means starting the old image. So there is no drift, and nobody needs access to production by SSH. In Kubernetes the cluster itself keeps the described state. For creating the infrastructure, such as networks and databases in the cloud, Terraform or OpenTofu fits better, because it knows the dependencies and the state. Ansible stays useful for physical devices, for building the images, and for machines that cannot simply be replaced."],
  ["c", "One line, exactly once", "Write `set_option(text, key, value)` for files with lines `key=value`. It returns the pair `(new_text, changed)`. Afterwards the key stands there exactly once with this value, as `key=value` without blanks, in the place of its **first** occurrence; further ones are removed. A line counts as this key if the part before the first `=` without blanks around it is equal to the key. If the key is missing, append the line at the end. Everything else stays exactly the same: comments (lines that begin with `#`, also `#key=…`), empty lines, other keys. The result ends with exactly one `\\n` after the last line if something was changed. If the text already contains the option once in the form `key=value`, return the text unchanged and `False`.", `def set_option(text, key, value):
    return text + f"{key}={value}\\n", True`, `t = "# station\\nschool=3\\ninterval = 600\\n\\n#interval=5\\nurl=http://x/?a=b\\n"
new, changed = set_option(t, "interval", 300)
assert new == "# station\\nschool=3\\ninterval=300\\n\\n#interval=5\\nurl=http://x/?a=b\\n" and changed is True, new
assert set_option(new, "interval", 300) == (new, False), "the second run changes nothing"
assert set_option(new, "interval", "300") == (new, False)
assert set_option("a=1\\nb=2\\na=3\\nc=4\\na=1", "a", 9) == ("a=9\\nb=2\\nc=4\\n", True)
assert set_option("a=1\\na=1\\n", "a", 1) == ("a=1\\n", True), "twice is drift too"
assert set_option("", "a", 1) == ("a=1\\n", True)
assert set_option("b=2", "a", 1) == ("b=2\\na=1\\n", True), "the last line had no line end"
assert set_option("a=1", "a", 1) == ("a=1", False), "nothing to do: do not touch the file"
assert set_option("interval_max=9\\n", "interval", 3) == ("interval_max=9\\ninterval=3\\n", True)
assert set_option(t, "url", "http://y/?c=d")[0].endswith("url=http://y/?c=d\\n")
assert set_option("a\\nb=1\\n", "a", 2) == ("a\\nb=1\\na=2\\n", True), "a line without = is no option"`, `def set_option(text, key, value):
    wanted, lines, found = f"{key}={value}", [], False
    for line in text.splitlines():
        name, equals, _ = line.partition("=")
        if equals and name.strip() == key:
            if not found:
                lines.append(wanted)
            found = True
        else:
            lines.append(line)
    if not found:
        lines.append(wanted)
    if lines == text.splitlines():
        return text, False
    return "\\n".join(lines) + "\\n", True`],
  ["c", "First one, then the rest", "Write `rollout(hosts, apply, healthy, sizes=(1, 2), max_failed=0)`. The hosts are done in groups; `sizes` gives the size of the first, second, … group, and the last number is repeated. For each host of a group first call `apply(host)`. A `ConnectionError` means `\"unreachable\"`; that does not count as a failure, and `healthy` is not called for it. Any other exception from `apply` means `\"failed\"`. After `apply` has been called for the whole group, call `healthy(host)` for the hosts where it worked: true means `\"ok\"`, false or an exception `\"failed\"`. If after a group **more than** `max_failed` hosts have failed in total, stop. All hosts that were not touched get `\"skipped\"`. Return a dict host → result in the order of `hosts`.", `def rollout(hosts, apply, healthy, sizes=(1, 2), max_failed=0):
    for host in hosts:
        apply(host)
    return {host: "ok" for host in hosts}`, `def go(bad=(), off=(), broken=(), odd=(), **kw):
    log = []
    def apply(h):
        log.append("a" + h)
        if h in off: raise ConnectionResetError(h)
        if h in broken: raise ValueError(h)
    def healthy(h):
        log.append("h" + h)
        if h in odd: raise TimeoutError(h)
        return h not in bad
    return rollout(list("12345"), apply, healthy, **kw), log
r, log = go()
assert r == dict.fromkeys("12345", "ok") and list(r) == list("12345")
assert log == ["a1", "h1", "a2", "a3", "h2", "h3", "a4", "a5", "h4", "h5"], log
r, log = go(bad="1")
assert r == {"1": "failed", "2": "skipped", "3": "skipped", "4": "skipped", "5": "skipped"} and log == ["a1", "h1"]
r, log = go(off="13")
assert r == {"1": "unreachable", "2": "ok", "3": "unreachable", "4": "ok", "5": "ok"} and "h3" not in log
r, log = go(broken="2", odd="4", max_failed=1, sizes=(2, 1))
assert r == {"1": "ok", "2": "failed", "3": "ok", "4": "failed", "5": "skipped"} and "h2" not in log, r
r, log = go(bad="2")
assert r == {"1": "ok", "2": "failed", "3": "ok", "4": "skipped", "5": "skipped"}, "the group itself is finished"
assert rollout([], None, None) == {}`, `def rollout(hosts, apply, healthy, sizes=(1, 2), max_failed=0):
    result = dict.fromkeys(hosts, "skipped")
    start = step = 0
    while start < len(hosts):
        size = sizes[min(step, len(sizes) - 1)]
        group = hosts[start:start + size]
        start, step = start + size, step + 1
        to_check = []
        for host in group:
            try:
                apply(host)
                to_check.append(host)
            except ConnectionError:
                result[host] = "unreachable"
            except Exception:
                result[host] = "failed"
        for host in to_check:
            try:
                result[host] = "ok" if healthy(host) else "failed"
            except Exception:
                result[host] = "failed"
        if list(result.values()).count("failed") > max_failed:
            break
    return result`],
  ["c", "A safe remote command", "Write `ssh_command(host, args, folder=None, env=None, user=None, port=22, jump=None)`. It returns the list for `subprocess.run`: `[\"ssh\", \"-o\", \"BatchMode=yes\", \"-o\", \"ConnectTimeout=5\"]`, then `\"-p\", \"2222\"` only if the port is not 22, `\"-J\", jump` only if there is one, then `host` or `user@host`, and as the **last** element one text with the command for the shell over there. `args` is a list of texts that must arrive exactly like this. With `env` (a dict) the command begins with `env NAME=value …`, sorted by name, the values quoted. With `folder` `cd FOLDER && ` stands in front of everything. A host, user or jump that begins with `-` is a `ValueError` (it would be taken for an option), and so are an empty `args` and names in `env` that are no valid identifiers.", `def ssh_command(host, args, folder=None, env=None, user=None, port=22, jump=None):
    return ["ssh", host, " ".join(args)]`, `import shlex
base = ["ssh", "-o", "BatchMode=yes", "-o", "ConnectTimeout=5"]
assert ssh_command("pi1", ["uptime"]) == [*base, "pi1", "uptime"]
c = ssh_command("pi1", ["rm", "--", "old data.txt", "x; reboot", "$HOME", "it's", ""])
assert len(c) == 7 and shlex.split(c[-1]) == ["rm", "--", "old data.txt", "x; reboot", "$HOME", "it's", ""], c[-1]
assert "'$HOME'" in c[-1], "the shell must not replace the variable"
c = ssh_command("pi1", ["ls"], folder="/srv/my data", user="station", port=2222, jump="gate")
assert c == [*base, "-p", "2222", "-J", "gate", "station@pi1", "cd '/srv/my data' && ls"], c
c = ssh_command("pi1", ["run", "a b"], env={"Z": "1", "A": "x y; reboot"}, folder="/srv")
assert c[-1] == "cd /srv && env A='x y; reboot' Z=1 run 'a b'" or shlex.split(c[-1]) == ["cd", "/srv", "&&", "env", "A=x y; reboot", "Z=1", "run", "a b"], c[-1]
for args, kw in ((("-oProxyCommand=x", ["ls"]), {}), (("pi1", ["ls"]), {"user": "-x"}), (("pi1", ["ls"]), {"jump": "-x"}), (("pi1", []), {}), (("pi1", ["ls"]), {"env": {"A B": "1"}}), (("pi1", ["ls"]), {"env": {"A;reboot": "1"}})):
    try:
        ssh_command(*args, **kw)
    except ValueError:
        pass
    else:
        raise AssertionError(f"{args} {kw} must be refused")`, `import shlex

def ssh_command(host, args, folder=None, env=None, user=None, port=22, jump=None):
    if any(name is not None and name.startswith("-") for name in (host, user, jump)):
        raise ValueError("a name must not begin with -")
    if not args:
        raise ValueError("no command")
    command = shlex.join(args)
    if env:
        if not all(name.isidentifier() for name in env):
            raise ValueError("wrong name of a variable")
        command = "env " + " ".join(f"{name}={shlex.quote(env[name])}" for name in sorted(env)) + " " + command
    if folder:
        command = f"cd {shlex.quote(folder)} && {command}"
    result = ["ssh", "-o", "BatchMode=yes", "-o", "ConnectTimeout=5"]
    if port != 22:
        result += ["-p", str(port)]
    if jump:
        result += ["-J", jump]
    return [*result, f"{user}@{host}" if user else host, command]`],
],
/* == end ssh-fabric-ansible == */
/* == gui-textual == */
'gui-textual': [
  ["m", "What does `root.mainloop()` do?", ["It draws the window once","It starts a thread for each widget","It waits for events and calls the functions registered for them, until the window is closed","It repeats the whole program"], 2, "Every toolkit has such a loop."],
  ["m", "What is wrong with `Button(root, text=\"Start\", command=start())`?", ["`start` is called at once while building the window, and the button gets its result","The brackets are missing around `root`","`command` is only allowed in Qt","Nothing"], 0, "Pass the function itself: `command=start`."],
  ["m", "You have created a label, but it does not appear. What is probably missing?", ["`label.show()`","`label.draw()`","A colour","`label.grid(...)` or `label.pack()`"], 3, "Only a layout manager gives it a place in the window."],
  ["m", "What happens if you use `pack` and `grid` for widgets in the same container?", ["`grid` wins","tkinter reports an error","Both are applied one after the other","The window becomes twice as large"], 1, "In different frames you may use different managers."],
  ["m", "A callback runs a loop with `time.sleep(1)` and changes the label each time. What do you see?", ["The numbers count down nicely","An exception","The window is frozen, and at the end you see only the last value","The label flickers"], 2, "Drawing happens in the loop, which is only reached again after the callback."],
  ["m", "What does `root.after(200, tick)` do?", ["It registers `tick` for a call in about 200 ms and comes back at once","It waits 200 ms and then calls `tick`","It calls `tick` 200 times","It calls `tick` every 200 ms for ever"], 0, "For a repetition `tick` must call `after` again."],
  ["m", "Why should a countdown calculate `end - time.monotonic()` instead of subtracting 0.2 on each tick?", ["Because floats are not allowed","Because `after` is too quick","Because it saves memory","Because ticks come later than planned, and the errors would add up"], 3, "`after` promises only “not before”."],
  ["m", "Why `time.monotonic()` and not `time.time()` for the timer?", ["It is more exact to the nanosecond","It does not jump when the clock of the computer is set","It works without an import","It returns whole seconds"], 1, "For durations always take the monotonic clock."],
  ["m", "How long may a callback take at most, as a rule of thumb?", ["5 seconds","1 second","About 50 ms","1 microsecond"], 2, "Above about 100 ms a person feels the delay."],
  ["m", "Who may change widgets?", ["Only the thread in which the event loop runs","Every thread that has a lock","Only the thread that is a daemon","All threads, since the GIL protects them"], 0, "This holds for tkinter, Qt and Textual."],
  ["m", "Why is `root.update()` in the middle of long work a risky tip?", ["It deletes the widgets","It is slower than `sleep`","It ends the main loop","It also carries out clicks, so the same function can be started again while it is running"], 3, "A thread together with a disabled button is the clean solution."],
  ["m", "What is the advantage of a model without any line about the interface?", ["The window opens faster","It can be tested without a screen and used with several interfaces","It needs no classes","The toolkit requires it"], 1, "In the lesson three interfaces use the same `TeaTimer`."],
  ["m", "What does `button.clicked.connect(self.start)` do in Qt?", ["It clicks the button","It opens a network connection","It connects a signal with a slot, which is then called on each click","It creates a thread"], 2, "A signal can have many receivers."],
  ["m", "For which case does Textual fit best?", ["A tool for administrators who work on servers through SSH","A picture editor","A game with 3D graphics","An application for phones"], 0, "It draws in the terminal and needs no window system."],
  ["m", "An `async` method in Textual calls `requests.get(...)`, which takes four seconds. What happens?", ["Textual moves it into a thread","A `SyntaxError`","Nothing, because it is async","The whole interface stands still for four seconds"], 3, "The call blocks the loop. Use `@work(thread=True)` or an async library."],
  ["m", "What does `@work(exclusive=True)` do in Textual?", ["Only one user may use the application","It runs in the background and cancels the previous worker of this kind","It locks the file","It runs before all other callbacks"], 1, "Good for a search field: only the last answer counts."],
  ["m", "How do you test a Textual application without a terminal?", ["It cannot be tested","With `root.update()`","With `async with app.run_test() as pilot:` and `pilot.click(...)`","With `selenium`"], 2, "`pilot.press(\"s\")` presses keys."],
  ["m", "What does PyInstaller put into the finished program?", ["Python itself, your modules and the libraries they import","Only your source code","A link to a Python on the internet","Machine code compiled from C"], 0, "So the user needs no Python. Nuitka is the tool that translates to C."],
  ["m", "The finished program does not find `bell.wav`. What is the most probable cause?", ["WAV is not supported","The file is too large","The signature is missing","The file was not named with `--add-data`, or is looked for in the current folder"], 3, "Find it with `Path(__file__).parent / \"bell.wav\"`."],
  ["m", "Where do the settings of a user belong?", ["Beside the program file","In the folder for the user's settings, for example from `platformdirs.user_config_dir`","Into the source code","To `C:\\`"], 1, "Users often may not write beside the program."],
  ["o", `calls = []
def start():
    calls.append("start")
def button(command):
    return command
a = button(command=start)
b = button(command=start())
print(calls, callable(a), callable(b))`, ["[] True True","['start', 'start'] True False","['start'] True False","['start'] True True"], 2, "With brackets the function runs at once, and the button gets `None`."],
  ["o", `from collections import deque
events, log = deque(["a", "b"]), []
def handle(e):
    log.append(e)
    if e == "a":
        events.append("c")
while events:
    handle(events.popleft())
print("".join(log))`, ["abc","acb","ab","cab"], 0, "What a callback adds goes to the end of the queue."],
  ["o", `import heapq
now, timers, shown = 0, [], []
def tick():
    shown.append(now)
    heapq.heappush(timers, (now + 200, 1))
def slow():
    global now
    now += 700
heapq.heappush(timers, (0, 1)); heapq.heappush(timers, (300, 2))
while timers[0][0] <= 1300:
    at, kind = heapq.heappop(timers)
    now = max(now, at)
    tick() if kind == 1 else slow()
print(shown)`, ["[0, 200, 400, 600, 800, 1000, 1200]","[0, 200, 1000, 1000, 1000, 1200]","[0, 200, 900, 1100, 1300]","[0, 200, 1000, 1200]"], 3, "While `slow` runs from 300 to 1000, no tick can happen. The missed ones are not made up for."],
  ["o", `def text(left):
    m, s = divmod(int(-(-left // 1)), 60)
    return f"{m}:{s:02}"
print(text(120), text(119.2), text(59.99), text(0.1), text(0))`, ["2:00 1:59 0:59 0:00 0:00","2:00 2:00 1:00 0:01 0:00","2:00 1:59 1:00 0:01 0:00","2:0 2:0 1:0 0:1 0:0"], 1, "Rounded up, so that 0:00 appears only when the tea is really ready."],
  ["o", `ticks = [0.2, 0.23, 0.2, 0.31, 0.26]
counted = 120 - 0.2 * len(ticks)
real = 120 - sum(ticks)
print(round(counted, 2), round(real, 2))`, ["119.0 119.0","118.8 119.0","119.0 118.8","120.0 118.8"], 2, "Whoever counts ticks believes there is more time left than there really is."],
  ["o", `class Signal:
    def __init__(self): self.slots = []
    def connect(self, f): self.slots.append(f)
    def emit(self, *a):
        for f in self.slots: f(*a)
out, s = [], Signal()
s.connect(out.append)
s.connect(lambda x: out.append(x * 2))
s.emit(3)
s.emit(1)
print(out)`, ["[3, 6, 1, 2]","[3, 1, 6, 2]","[6, 2]","[3, 6]"], 0, "All receivers are called for each signal, in the order in which they were connected."],
  ["o", `class App:
    log = []
    def __init__(self): self.__dict__["left"] = 0
    def __setattr__(self, name, value):
        old = getattr(self, name)
        self.__dict__[name] = value
        if old != value:
            self.log.append((old, value))
a = App()
for v in (5, 5, 4):
    a.left = v
print(a.log)`, ["[(0, 5), (5, 5), (5, 4)]","[(5, 5), (5, 4)]","[(0, 5)]","[(0, 5), (5, 4)]"], 3, "This is how `reactive` works: the watcher is called only for a real change."],
  ["o", `import queue
q, log = queue.Queue(), []
def look():
    try:
        log.append(q.get_nowait())
    except queue.Empty:
        log.append("nothing yet")
look()
q.put("teas")
look(); look()
print(log)`, ["['teas', 'nothing yet', 'nothing yet']","['nothing yet', 'teas', 'nothing yet']","['nothing yet', 'teas', 'teas']","queue.Empty"], 1, "`get_nowait` never waits, so the loop is not blocked."],
  ["o", `buttons = []
for tea in ("green", "black"):
    buttons.append(lambda: tea)
fixed = [lambda t=tea: t for tea in ("green", "black")]
print([b() for b in buttons], [b() for b in fixed])`, ["['green', 'black'] ['green', 'black']","['black', 'black'] ['black', 'black']","['black', 'black'] ['green', 'black']","['green', 'green'] ['green', 'black']"], 2, "The classic with buttons made in a loop: the lambda looks up `tea` only on the click."],
  ["o", `import asyncio
async def main():
    log = []
    async def search(word):
        await asyncio.sleep(0.05)
        log.append(word)
    task = None
    for word in ("g", "gr", "gre"):
        if task:
            task.cancel()
        task = asyncio.create_task(search(word))
        await asyncio.sleep(0)
    await task
    print(log)
await main()`, ["['gre']","['g', 'gr', 'gre']","['g']","[]"], 0, "This is how `exclusive=True` works: the new search cancels the old one."],
  ["o", `import tkinter as tk
root = tk.Tk(); root.withdraw()
v, log = tk.StringVar(value="2:00"), []
b = tk.Button(root, command=lambda: v.set("1:59"))
log.append(v.get())
b.invoke()
log.append(v.get())
b.config(state="disabled")
v.set("x")
b.invoke()
log.append(v.get())
root.destroy()
print(log)`, ["['2:00', '1:59', '1:59']","['2:00', '1:59', 'x']","['2:00', '2:00', 'x']","['1:59', '1:59', '1:59']"], 1, "A disabled button does nothing, not even with `invoke`.", {"local":"opens a window"}],
  ["o", `import tkinter as tk
root = tk.Tk(); root.withdraw()
log = []
root.after(0, log.append, "after")
log.append("next line")
root.update()
root.destroy()
print(log)`, ["['after', 'next line']","['next line']","['next line', 'after']","['after']"], 2, "`after` only registers. It is called when the loop has its turn.", {"local":"opens a window"}],
  ["t", "Why does a window freeze during long work, and what do you do about it?", "An interface has a single event loop that takes clicks, calls callbacks and draws, all in one thread. While my callback runs, the loop does nothing else, so nothing is drawn and clicks wait in the queue. A callback should therefore take less than about 50 ms. Longer work that waits, such as network or files, goes into a thread, and calculation goes into a process, because of the GIL. Meanwhile I disable the button and show progress. The result comes back through a queue, a signal or `call_from_thread`, so that only the loop changes widgets. The same thinking applies to asyncio."],
  ["t", "Why may only one thread change widgets, and how does a result get there from another thread?", "Toolkits keep a lot of common state about widgets, layout and drawing, and for reasons of speed and simplicity they do not protect it with locks. If two threads change it at once, the result is wrong drawings, crashes or deadlocks, often only seldom and on other computers. So the thread hands over data only. In tkinter it puts it into a `queue.Queue`, and a function called with `after` collects it. In Qt it sends a signal, which Qt delivers to the thread of the receiver. In Textual one uses `call_from_thread`. Errors must be handed over in the same way, for otherwise the interface waits for ever."],
  ["t", "How do you structure a program with an interface so that it can be tested?", "I separate a model from the interface. The model contains data and rules, for example start, pause, remaining time, and knows no widget. It gets external things such as clock, files or network as arguments, so the test can replace them. The interface is thin: it passes on events and shows the state. Changes are reported by callbacks or signals, or the interface asks regularly. Then most tests are ordinary unit tests without a screen. For the interface I write a few tests that press buttons, with `invoke`, pytest-qt or the pilot of Textual, and check whether the parts are connected properly."],
  ["t", "tkinter, Qt, Textual or web: how do you decide?", "I ask who uses it and where. For a small tool on a few computers tkinter is enough, since it is included and packs small. For a large desktop program with tables, docked windows and good looks I take Qt with PySide6 and accept the size and the learning. If the users work in the terminal or on servers, Textual is quick to build and works through SSH. As soon as many people on different systems should use it, or data is shared, I take a web application: nothing has to be installed, updated or signed. The logic is separate in each case, so that a change remains possible."],
  ["t", "How do you build a countdown in a graphical interface correctly?", "At the start I store the end time, `monotonic()` plus the duration. A function `tick` calculates the rest from it, shows it and registers itself again with `after`, `QTimer` or `set_interval`, about five times a second. So the loop stays free, and delays of single ticks do not add up. I take the monotonic clock, because the normal one can be changed by the user or by synchronisation. When the rest is zero, I stop the timer, so that it rings only once. On a new start I cancel the old timer first, for otherwise two run at the same time. In the test the clock is passed in and moved by hand."],
  ["t", "What are signals and slots, and which pattern stands behind them?", "It is the observer pattern. An object announces with a signal that something has happened, for example `clicked` or a signal of its own with data. Any number of functions, the slots, can be connected with it and are called. The sender does not know its receivers, so the parts are loosely coupled and can be replaced or tested alone. In Qt signals are also the safe way between threads: if sender and receiver live in different threads, the call is put into the event queue of the receiver. One must watch that connections are removed or their objects disappear, for otherwise functions of old windows are still called."],
  ["t", "How do you deliver a Python program to people who have no Python?", "With PyInstaller I pack interpreter, modules and libraries into a folder or a single file. Data files and dynamically imported modules I have to name myself. I build on each target system separately, usually in the CI, and test the result on a clean machine without Python. The programs are signed, for otherwise Windows and macOS warn; on the Mac notarisation is added. An installer creates the entry in the menu. Settings and logs go to the user's folders. And I plan from the start how updates arrive and how I get an error report, because there is no console in which somebody could see a traceback."],
  ["t", "What does Textual do differently from older libraries for the terminal such as curses?", "curses gives access to positions and characters, and everything else, such as buttons, scrolling or a mouse, you build yourself, and it is missing in Python on Windows. Textual offers finished widgets, a layout and a look described in a kind of CSS, colours and mouse on all systems. Events arrive as messages to methods, attributes can be reactive and draw anew on a change. Underneath runs asyncio, so background work and network fit in naturally. There are developer tools with a console and live CSS, tests without a terminal through `run_test`, and the same application can be served in the browser."],
  ["t", "Which errors occur typically only after packing with PyInstaller?", "Files that are found in the development folder but not in the package, because they were not added or are looked for relative to the current folder. Modules that are only imported by name, such as plugins or database drivers. With `--windowed` there is no stdout, so a `print` or a library that writes to it can fail, and error messages are invisible. Programs with multiprocessing start themselves again and again without `freeze_support()`. A single file starts slowly, as it unpacks itself, and virus scanners suspect it. So I test the package itself, on a computer without Python, and write a log file from the first version."],
  ["t", "How are the event loop of an interface and that of asyncio related, and can one use both?", "Both are the same idea: one thread, a queue of things that are ready, and short pieces of work one after the other. That is why the same rule holds in both, never block. Textual is built on asyncio, so handlers can be `async`. tkinter has a loop of its own, and two loops cannot run in the same thread at the same time. There one either lets asyncio run in a second thread and hands over work with `run_coroutine_threadsafe` and results through a queue, or calls one loop regularly from the other. For Qt there is `PySide6.QtAsyncio`, which lets asyncio run on the loop of Qt."],
  ["c", "The model of the timer", "Write `TeaTimer(clock)`. `clock` is a function without arguments that returns seconds as a number. Methods: `start(seconds)` starts anew (even if one is running), `pause()` stops the time, `resume()` lets it go on; both do nothing if they do not fit. `remaining()` gives the seconds left, never below 0, and 0 before the first start. `text()` gives `M:SS`, **rounded up** to whole seconds. `ringing()` returns `True` exactly **once** for each start, on the first call after the time is over, otherwise `False`. During a pause the time stands still, no matter how long it takes.", `class TeaTimer:
    def __init__(self, clock):
        self.clock = clock
        self.left = 0
    def start(self, seconds): self.left = seconds
    def pause(self): pass
    def resume(self): pass
    def remaining(self): return self.left
    def text(self): return str(self.left)
    def ringing(self): return self.left == 0`, `now = [1000.0]
t = TeaTimer(lambda: now[0])
assert t.remaining() == 0 and t.text() == "0:00" and t.ringing() is False, "nothing started yet"
t.pause(); t.resume()
t.start(120)
assert t.text() == "2:00" and t.ringing() is False
now[0] += 30.5
assert t.remaining() == 89.5 and t.text() == "1:30"
t.pause()
now[0] += 5000
assert t.remaining() == 89.5 and t.ringing() is False, "the time stands still"
t.pause(); t.resume(); t.resume()
now[0] += 89
assert t.remaining() == 0.5 and t.text() == "0:01" and not t.ringing()
now[0] += 7
assert t.remaining() == 0 and t.text() == "0:00"
assert [t.ringing(), t.ringing()] == [True, False], "it rings once"
t.start(605)
assert t.text() == "10:05" and t.ringing() is False
now[0] += 10
t.start(60)
now[0] += 60
assert t.ringing() is True, "exactly at the end"
t.start(10); t.pause(); t.start(20)
now[0] += 5
assert t.remaining() == 15, "a new start ends the pause"`, `import math

class TeaTimer:
    def __init__(self, clock):
        self.clock = clock
        self.end = self.paused = None                    # paused: the seconds left during a pause
        self.rang = True

    def start(self, seconds):
        self.end, self.paused, self.rang = self.clock() + seconds, None, False

    def pause(self):
        if self.end is not None and self.paused is None:
            self.paused = self.remaining()

    def resume(self):
        if self.paused is not None:
            self.end, self.paused = self.clock() + self.paused, None

    def remaining(self):
        if self.paused is not None:
            return self.paused
        return 0 if self.end is None else max(0, self.end - self.clock())

    def text(self):
        minutes, seconds = divmod(math.ceil(self.remaining()), 60)
        return f"{minutes}:{seconds:02}"

    def ringing(self):
        if self.rang or self.paused is not None or self.remaining() > 0:
            return False
        self.rang = True
        return True`],
  ["c", "A small event loop", "Write the class `Loop` with a time of its own, `now` (in ms, begins at 0). `after(ms, callback, *args)` registers a call and returns an id. `cancel(id)` removes it; unknown or finished ids are ignored. `work(ms)` is called by a callback and means that it takes so long: `now` grows. `run(until)` carries out everything that is due up to and including `until`, in the order of the due time, and for equal times in the order of registering. If the due time lies in the future, `now` jumps there; it never goes back. If a callback raises an exception, append it to the list `errors` and go on. At the end `now` is at least `until`. Callbacks may call `after` and `cancel`.", `class Loop:
    def __init__(self):
        self.now, self.errors, self.todo = 0, [], []
    def after(self, ms, callback, *args):
        callback(*args)
    def cancel(self, id): pass
    def work(self, ms): pass
    def run(self, until): pass`, `loop, log = Loop(), []
note = lambda name: log.append((loop.now, name))
b = loop.after(20, note, "b")
loop.after(10, note, "a")
c = loop.after(20, note, "c")
d = loop.after(30, note, "d")
loop.cancel(c); loop.cancel(c); loop.cancel(12345)
loop.run(20)
assert log == [(10, "a"), (20, "b")] and loop.now == 20, log
loop.run(25)
assert loop.now == 25 and len(log) == 2
loop.cancel(b)
loop.run(30)
assert log[-1] == (30, "d")
loop, log = Loop(), []
def tick():
    log.append(loop.now)
    loop.after(100, tick)
loop.after(0, tick)
loop.after(150, loop.work, 400)
loop.run(800)
assert log == [0, 100, 550, 650, 750], f"during the work nothing else runs: {log}"
assert loop.now == 800
loop, log = Loop(), []
e = ValueError("x")
def broken(): raise e
loop.after(5, broken)
z = loop.after(9, log.append, "never")
loop.after(6, loop.cancel, z)
loop.after(7, log.append, 7)
loop.run(10)
assert log == [7] and loop.errors == [e]`, `import heapq

class Loop:
    def __init__(self):
        self.now, self.errors = 0, []
        self._timers, self._calls, self._n = [], {}, 0

    def after(self, ms, callback, *args):
        self._n += 1
        self._calls[self._n] = (callback, args)
        heapq.heappush(self._timers, (self.now + ms, self._n))
        return self._n

    def cancel(self, id):
        self._calls.pop(id, None)

    def work(self, ms):
        self.now += ms

    def run(self, until):
        while self._timers and self._timers[0][0] <= until:
            at, id = heapq.heappop(self._timers)
            if id not in self._calls:
                continue
            callback, args = self._calls.pop(id)
            self.now = max(self.now, at)
            try:
                callback(*args)
            except Exception as e:
                self.errors.append(e)
        self.now = max(self.now, until)`],
  ["c", "Attributes that report changes", "Write the descriptor `reactive(default)`, similar to the one in Textual. `left = reactive(120)` in a class: each object has its own value, and before the first assignment the default. On an assignment, first a method `validate_left(self, value)` of the object is called if there is one, and its result is stored. If the stored value then differs from the old one, call `watch_left(self, old, new)` if there is one, **after** storing. If it is equal, call nothing. Access through the class (`App.left`) returns the descriptor itself. Two reactive attributes and two objects must not disturb each other. The class may not need any base class.", `class reactive:
    def __init__(self, default):
        self.value = default
    def __get__(self, obj, owner=None):
        return self.value
    def __set__(self, obj, value):
        self.value = value`, `class App:
    left = reactive(120)
    tea = reactive("green")
    def __init__(self): self.log = []
    def validate_left(self, value): return max(0, value)
    def watch_left(self, old, new): self.log.append((old, new, self.left))
a, b = App(), App()
assert a.left == 120 and a.tea == "green" and a.log == []
a.left = 119
assert a.log == [(120, 119, 119)], "stored first, then reported"
a.left = 119
assert len(a.log) == 1, "no change, no report"
assert b.left == 120 and b.log == [], "each object has its own value"
a.left = -5
assert a.left == 0 and a.log[-1] == (119, 0, 0)
a.left = -9
assert len(a.log) == 2, "after validating it is the same value"
b.left = 120
assert b.log == [], "the default counts as the old value"
a.tea = "black"
assert a.tea == "black" and a.left == 0 and b.tea == "green" and len(a.log) == 2
assert isinstance(App.left, reactive)
class Chain:
    x, y = reactive(1), reactive(2)
    def watch_x(self, old, new): self.y = new * 2
c = Chain(); c.x = 5
assert (c.x, c.y) == (5, 10)`, `class reactive:
    def __init__(self, default):
        self.default = default

    def __set_name__(self, owner, name):
        self.name, self.key = name, "_reactive_" + name

    def __get__(self, obj, owner=None):
        if obj is None:
            return self
        return obj.__dict__.get(self.key, self.default)

    def __set__(self, obj, value):
        old = self.__get__(obj)
        validate = getattr(obj, "validate_" + self.name, None)
        if validate:
            value = validate(value)
        obj.__dict__[self.key] = value
        watch = getattr(obj, "watch_" + self.name, None)
        if watch and value != old:
            watch(old, value)`],
],
/* == end gui-textual == */
};
