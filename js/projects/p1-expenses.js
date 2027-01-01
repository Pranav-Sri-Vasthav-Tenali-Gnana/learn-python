// Guided project P1: an expense tracker for the terminal, from an empty folder to an installable package.
const F = (s, ...v) => String.raw(s, ...v);   // the sources keep their backslashes; no backticks or ${ inside

/* ---------- the finished project (tools/verify-projects.mjs runs its tests as a whole) ---------- */
const files = {
  'pyproject.toml': F`[project]
name = "spend"
version = "1.0.0"
description = "Keep track of what you spend, in the terminal."
readme = "README.md"
requires-python = ">=3.12"
dependencies = ["typer>=0.24"]

[project.scripts]
spend = "spend.cli:main"

[dependency-groups]
dev = ["pytest>=9"]

[build-system]
requires = ["uv_build>=0.12.24,<0.13"]
build-backend = "uv_build"

[tool.pytest.ini_options]
testpaths = ["tests"]
addopts = "--strict-markers"
`,
  'README.md': F`# spend

Keep track of what you spend, in the terminal.

    spend add 450 food --note "team lunch"
    spend report
    spend budget food 6000
    spend import bank.csv

Your data is one SQLite file. "spend where" prints its path; set SPEND_DB to use another one.
`,
  'src/spend/cli.py': F`"""The terminal: turns words into calls of the Ledger, and results into text. No rules in here."""
import os
import sys
from contextlib import contextmanager
from datetime import date, datetime
from pathlib import Path
from typing import Annotated

import typer
from rich.console import Console
from rich.markup import escape
from rich.table import Table

from spend.config import data_file
from spend.csvio import read_expenses, write_expenses
from spend.errors import SpendError
from spend.model import Month
from spend.money import format_amount, parse_amount
from spend.service import Ledger
from spend.sqlite_store import open_store

app = typer.Typer(help="Keep track of what you spend.", no_args_is_help=True)

Amount = Annotated[int, typer.Argument(parser=parse_amount, metavar="AMOUNT", help="Like 450 or 1,299.50")]
Day = Annotated[datetime | None, typer.Option("--day", formats=["%Y-%m-%d"], help="Default: today")]
MonthOption = Annotated[Month | None, typer.Option("--month", parser=Month.parse, metavar="YYYY-MM", help="Default: this month")]
Category = Annotated[str, typer.Argument(help="Like food or rent")]


def _path() -> Path:
    return data_file(os.environ, sys.platform, Path.home())


@contextmanager
def _ledger():
    with open_store(_path()) as store:
        yield Ledger(store)


def _as_date(day: datetime | None) -> date | None:
    return day.date() if day else None


@app.command()
def add(amount: Amount, category: Category, note: Annotated[str, typer.Option("--note", "-n")] = "", day: Day = None):
    """Write down an expense."""
    with _ledger() as ledger:
        e = ledger.add(amount, category, _as_date(day), note)
    typer.echo(f"#{e.id}  {e.day}  {format_amount(e.amount)}  {e.category}")


@app.command()
def edit(number: int, amount: Annotated[int | None, typer.Option(parser=parse_amount, metavar="AMOUNT")] = None,
         category: Annotated[str | None, typer.Option()] = None,
         note: Annotated[str | None, typer.Option("--note", "-n")] = None, day: Day = None):
    """Change an expense. What you do not name stays as it is."""
    given = {"amount": amount, "category": category, "note": note, "day": _as_date(day)}
    with _ledger() as ledger:
        e = ledger.edit(number, **{k: v for k, v in given.items() if v is not None})
    typer.echo(f"#{e.id}  {e.day}  {format_amount(e.amount)}  {e.category}")


@app.command()
def remove(number: int):
    """Delete an expense."""
    with _ledger() as ledger:
        e = ledger.remove(number)
    typer.echo(f"removed #{e.id}: {format_amount(e.amount)} for {e.category} on {e.day}")


@app.command("list")
def list_(month: MonthOption = None, category: Annotated[str | None, typer.Option("--category", "-c")] = None):
    """Show the expenses of a month."""
    with _ledger() as ledger:
        expenses = ledger.month(month, category)
    table = Table("#", "day", "category", "note")
    table.add_column("amount", justify="right")
    for e in expenses:
        table.add_row(str(e.id), str(e.day), escape(e.category), escape(e.note), format_amount(e.amount))
    _show(table, expenses)


@app.command()
def report(month: MonthOption = None):
    """Totals per category, and what is left of the budgets."""
    with _ledger() as ledger:
        lines = ledger.report(month)
    table = Table("category", show_footer=True)
    table.columns[0].footer = "total"
    table.add_column("count", str(sum(line.count for line in lines)), justify="right")
    table.add_column("spent", format_amount(sum(line.total for line in lines)), justify="right")
    table.add_column("left", justify="right")
    for line in lines:
        left = "" if line.left is None else format_amount(line.left)
        over = line.left is not None and line.left < 0
        table.add_row(escape(line.category), str(line.count), format_amount(line.total), f"[red]{left}[/red]" if over else left)
    _show(table, lines)


@app.command()
def budget(category: Category, amount: Amount):
    """Set how much a category may cost per month."""
    with _ledger() as ledger:
        ledger.set_budget(category, amount)
    typer.echo(f"{category}: {format_amount(amount)} per month")


@app.command("import")
def import_(file: Annotated[Path, typer.Argument(exists=True, dir_okay=False)]):
    """Read expenses from a CSV file. Running it twice does no harm."""
    with file.open(encoding="utf-8-sig", newline="") as f:
        expenses, problems = read_expenses(f)
    with _ledger() as ledger:
        new, known = ledger.add_new(expenses)
    typer.echo(f"{len(new)} new, {known} already there, {len(problems)} not readable")
    for problem in problems:
        typer.echo(f"  {problem}", err=True)
    if problems:
        raise typer.Exit(1)


@app.command()
def export(month: MonthOption = None):
    """Write the expenses of a month as CSV to the standard output."""
    with _ledger() as ledger:
        write_expenses(sys.stdout, ledger.month(month))


@app.command()
def where():
    """Print where the data is kept."""
    typer.echo(_path())


def _show(table: Table, rows: list) -> None:
    if rows:
        Console().print(table)
    else:
        typer.echo("nothing there")


def main() -> None:
    try:
        app()
    except SpendError as error:
        typer.echo(f"spend: {error}", err=True)
        sys.exit(1)
`,
  'src/spend/config.py': F`from collections.abc import Mapping
from pathlib import Path


def data_file(env: Mapping[str, str], platform: str, home: Path) -> Path:
    """SPEND_DB if it is set, otherwise the usual place for data of this system."""
    if env.get("SPEND_DB"):
        return Path(env["SPEND_DB"])
    if platform == "win32":
        base = Path(env.get("LOCALAPPDATA") or home / "AppData" / "Local")
    elif platform == "darwin":
        base = home / "Library" / "Application Support"
    else:
        base = Path(env.get("XDG_DATA_HOME") or home / ".local" / "share")
    return base / "spend" / "spend.db"
`,
  'src/spend/csvio.py': F`import csv
from collections.abc import Iterable
from datetime import date
from typing import TextIO

from spend.errors import BadInput
from spend.model import Expense
from spend.money import format_amount, parse_amount

COLUMNS = ["day", "amount", "category", "note"]


def read_expenses(file: TextIO) -> tuple[list[Expense], list[str]]:
    """Gives the good lines and, for each bad one, a message with its line number."""
    reader = csv.DictReader(file)
    missing = [c for c in COLUMNS[:3] if c not in (reader.fieldnames or [])]
    if missing:
        raise BadInput(f"the file has no column {', '.join(missing)}")
    good, problems = [], []
    for row in reader:
        try:
            good.append(Expense(amount=parse_amount(row["amount"] or ""), category=row["category"] or "",
                                day=_day(row["day"] or ""), note=row.get("note") or ""))
        except BadInput as error:
            problems.append(f"line {reader.line_num}: {error}")
    return good, problems


def write_expenses(file: TextIO, expenses: Iterable[Expense]) -> None:
    writer = csv.writer(file, lineterminator="\n")
    writer.writerow(COLUMNS)
    writer.writerows([e.day.isoformat(), format_amount(e.amount).replace(",", ""), e.category, e.note]
                     for e in expenses)


def _day(text: str) -> date:
    try:
        return date.fromisoformat(text.strip())
    except ValueError:
        raise BadInput(f"not a day: {text!r} (write it like 2026-12-31)") from None
`,
  'src/spend/errors.py': F`class SpendError(Exception):
    """What the user asked for is not possible. The message is written for them."""


class BadInput(SpendError):
    """A value that cannot be used."""


class NotFound(SpendError):
    def __init__(self, expense_id: int):
        super().__init__(f"there is no expense number {expense_id}")
`,
  'src/spend/model.py': F`from dataclasses import dataclass
from datetime import date
from typing import Self

from spend.errors import BadInput


def clean_category(text: str) -> str:
    """Food, food and "  FOOD " are one category."""
    category = " ".join(text.split()).casefold()
    if not category:
        raise BadInput("a category is needed")
    return category


@dataclass(frozen=True, slots=True, kw_only=True)
class Expense:
    """One expense. If an instance exists, it is valid. id None means: not stored yet."""
    amount: int                 # paise
    category: str
    day: date
    note: str = ""
    id: int | None = None

    def __post_init__(self):
        if self.amount <= 0:
            raise BadInput("an amount has to be more than zero")
        object.__setattr__(self, "category", clean_category(self.category))
        object.__setattr__(self, "note", self.note.strip())


@dataclass(frozen=True, slots=True, order=True)
class Month:
    year: int
    number: int

    @classmethod
    def parse(cls, text: str) -> Self:
        try:
            first = date.fromisoformat(f"{text}-01")
        except ValueError:
            raise BadInput(f"not a month: {text!r} (write it like 2026-12)") from None
        return cls.of(first)

    @classmethod
    def of(cls, day: date) -> Self:
        return cls(day.year, day.month)

    @property
    def first(self) -> date:
        return date(self.year, self.number, 1)

    @property
    def after(self) -> date:
        """The first day that no longer belongs to this month."""
        return date(self.year + self.number // 12, self.number % 12 + 1, 1)

    def __str__(self) -> str:
        return f"{self.year}-{self.number:02}"
`,
  'src/spend/money.py': F`"""Amounts are whole numbers of paise. Only this module knows how they look as text."""
import re

from spend.errors import BadInput

_AMOUNT = re.compile(r"([0-9][0-9,]*)(?:\.([0-9]{1,2}))?")


def parse_amount(text: str) -> int:
    match = _AMOUNT.fullmatch(text.strip())
    if not match:
        raise BadInput(f"not an amount: {text!r} (write it like 450 or 1,299.50)")
    whole, part = match.groups(default="")
    paise = int(whole.replace(",", "")) * 100 + int(part.ljust(2, "0"))
    if paise == 0:
        raise BadInput("an amount has to be more than zero")
    return paise


def format_amount(paise: int) -> str:
    sign = "-" if paise < 0 else ""
    whole, part = divmod(abs(paise), 100)
    return f"{sign}{whole:,}.{part:02}"
`,
  'src/spend/reports.py': F`"""Pure calculations: expenses in, numbers out. No database, no printing, no clock."""
from collections.abc import Iterable, Mapping
from dataclasses import dataclass

from spend.model import Expense


@dataclass(frozen=True, slots=True)
class Line:
    category: str
    count: int
    total: int
    budget: int | None = None

    @property
    def left(self) -> int | None:
        return None if self.budget is None else self.budget - self.total


def by_category(expenses: Iterable[Expense], budgets: Mapping[str, int] = {}) -> list[Line]:
    """One line per category that has expenses or a budget, the largest total first."""
    totals = {category: [0, 0] for category in budgets}
    for e in expenses:
        entry = totals.setdefault(e.category, [0, 0])
        entry[0] += 1
        entry[1] += e.amount
    lines = [Line(c, count, total, budgets.get(c)) for c, (count, total) in totals.items()]
    return sorted(lines, key=lambda line: (-line.total, line.category))
`,
  'src/spend/service.py': F`from collections import Counter
from collections.abc import Callable, Iterable
from dataclasses import replace
from datetime import date, timedelta

from spend.errors import BadInput
from spend.model import Expense, Month, clean_category
from spend.reports import Line, by_category
from spend.store import Store


class Ledger:
    """The rules of the program. Knows neither the terminal nor the database."""

    def __init__(self, store: Store, today: Callable[[], date] = date.today):
        self._store = store
        self._today = today

    def add(self, amount: int, category: str, day: date | None = None, note: str = "") -> Expense:
        expense = Expense(amount=amount, category=category, day=day or self._today(), note=note)
        self._check_day(expense)
        return self._store.add_all([expense])[0]

    def edit(self, expense_id: int, **changes) -> Expense:
        expense = replace(self._store.get(expense_id), **changes)
        self._check_day(expense)
        self._store.update(expense)
        return expense

    def remove(self, expense_id: int) -> Expense:
        expense = self._store.get(expense_id)
        self._store.remove(expense_id)
        return expense

    def month(self, month: Month | None = None, category: str | None = None) -> list[Expense]:
        month = month or Month.of(self._today())
        return self._store.find(month.first, month.after, clean_category(category) if category else None)

    def report(self, month: Month | None = None) -> list[Line]:
        return by_category(self.month(month), self._store.budgets())

    def set_budget(self, category: str, amount: int) -> None:
        if amount <= 0:
            raise BadInput("a budget has to be more than zero")
        self._store.set_budget(clean_category(category), amount)

    def add_new(self, expenses: Iterable[Expense]) -> tuple[list[Expense], int]:
        """Stores what is not there yet, all or nothing. Gives the new ones and how many were known."""
        expenses = list(expenses)
        if not expenses:
            return [], 0
        days = [e.day for e in expenses]
        known = Counter(map(_same, self._store.find(min(days), max(days) + timedelta(days=1))))
        new = []
        for e in expenses:
            if known[_same(e)]:
                known[_same(e)] -= 1
            else:
                self._check_day(e)
                new.append(e)
        return self._store.add_all(new), len(expenses) - len(new)

    def _check_day(self, expense: Expense) -> None:
        if expense.day > self._today():
            raise BadInput(f"{expense.day} is in the future")


def _same(e: Expense) -> tuple:
    return e.day, e.amount, e.category, e.note
`,
  'src/spend/sqlite_store.py': F`import sqlite3
from contextlib import closing, contextmanager
from datetime import date
from pathlib import Path

from spend.errors import NotFound, SpendError
from spend.model import Expense

# Never change a step that was released: add the next one. user_version counts the steps that were done.
MIGRATIONS = [
    """CREATE TABLE expense (
           id       INTEGER PRIMARY KEY AUTOINCREMENT,
           amount   INTEGER NOT NULL CHECK (amount > 0),
           category TEXT    NOT NULL,
           day      TEXT    NOT NULL,
           note     TEXT    NOT NULL DEFAULT ''
       ) STRICT""",
    "CREATE INDEX expense_day ON expense (day)",
    "CREATE TABLE budget (category TEXT PRIMARY KEY, amount INTEGER NOT NULL CHECK (amount > 0)) STRICT",
]


def migrate(db: sqlite3.Connection) -> None:
    done = db.execute("PRAGMA user_version").fetchone()[0]
    if done > len(MIGRATIONS):
        raise SpendError("this data was written by a newer version of spend: please update")
    for number, step in enumerate(MIGRATIONS[done:], start=done + 1):
        with db:                                   # the step and its number together, or neither
            db.execute(step)
            db.execute(f"PRAGMA user_version = {number}")


@contextmanager
def open_store(path: Path):
    path.parent.mkdir(parents=True, exist_ok=True)
    with closing(sqlite3.connect(path, autocommit=False)) as db:
        migrate(db)
        yield SqliteStore(db)


class SqliteStore:
    def __init__(self, db: sqlite3.Connection):
        self._db = db

    def add_all(self, expenses):
        sql = "INSERT INTO expense (amount, category, day, note) VALUES (?, ?, ?, ?) RETURNING id"
        saved = []
        with self._db:
            for e in expenses:
                (new_id,) = self._db.execute(sql, (e.amount, e.category, e.day.isoformat(), e.note)).fetchone()
                saved.append(Expense(id=new_id, amount=e.amount, category=e.category, day=e.day, note=e.note))
        return saved

    def get(self, expense_id):
        row = self._db.execute("SELECT id, amount, category, day, note FROM expense WHERE id = ?",
                               (expense_id,)).fetchone()
        if row is None:
            raise NotFound(expense_id)
        return _expense(row)

    def update(self, expense):
        with self._db:
            done = self._db.execute(
                "UPDATE expense SET amount = ?, category = ?, day = ?, note = ? WHERE id = ?",
                (expense.amount, expense.category, expense.day.isoformat(), expense.note, expense.id))
            if done.rowcount == 0:
                raise NotFound(expense.id)

    def remove(self, expense_id):
        with self._db:
            if self._db.execute("DELETE FROM expense WHERE id = ?", (expense_id,)).rowcount == 0:
                raise NotFound(expense_id)

    def find(self, start, end, category=None):
        sql = "SELECT id, amount, category, day, note FROM expense WHERE day >= ? AND day < ?"
        values = [start.isoformat(), end.isoformat()]
        if category is not None:
            sql += " AND category = ?"
            values.append(category)
        return [_expense(row) for row in self._db.execute(sql + " ORDER BY day, id", values)]

    def set_budget(self, category, amount):
        with self._db:
            self._db.execute("INSERT INTO budget VALUES (?, ?) "
                             "ON CONFLICT (category) DO UPDATE SET amount = excluded.amount", (category, amount))

    def budgets(self):
        return dict(self._db.execute("SELECT category, amount FROM budget"))


def _expense(row) -> Expense:
    expense_id, amount, category, day, note = row
    return Expense(id=expense_id, amount=amount, category=category, day=date.fromisoformat(day), note=note)
`,
  'src/spend/store.py': F`"""What the program needs from a store, and the simplest store that can do it."""
from collections.abc import Iterable
from dataclasses import replace
from datetime import date
from typing import Protocol

from spend.errors import NotFound
from spend.model import Expense


class Store(Protocol):
    def add_all(self, expenses: Iterable[Expense]) -> list[Expense]:
        """Store all of them, or none if one fails. Gives them back with their ids."""
    def get(self, expense_id: int) -> Expense: ...
    def update(self, expense: Expense) -> None: ...
    def remove(self, expense_id: int) -> None: ...
    def find(self, start: date, end: date, category: str | None = None) -> list[Expense]:
        """From start up to, but not including, end. Ordered by day, then id."""
    def set_budget(self, category: str, amount: int) -> None: ...
    def budgets(self) -> dict[str, int]: ...


class MemoryStore:
    def __init__(self):
        self._rows: dict[int, Expense] = {}
        self._budgets: dict[str, int] = {}
        self._next = 1

    def add_all(self, expenses):
        new = list(expenses)                       # a failing generator fails here, before anything is stored
        saved = [replace(e, id=self._next + i) for i, e in enumerate(new)]
        self._rows |= {e.id: e for e in saved}
        self._next += len(saved)
        return saved

    def get(self, expense_id):
        try:
            return self._rows[expense_id]
        except KeyError:
            raise NotFound(expense_id) from None

    def update(self, expense):
        self.get(expense.id)
        self._rows[expense.id] = expense

    def remove(self, expense_id):
        self.get(expense_id)
        del self._rows[expense_id]

    def find(self, start, end, category=None):
        hits = [e for e in self._rows.values()
                if start <= e.day < end and category in (None, e.category)]
        return sorted(hits, key=lambda e: (e.day, e.id))

    def set_budget(self, category, amount):
        self._budgets[category] = amount

    def budgets(self):
        return dict(self._budgets)
`,
  'src/spend/__init__.py': F`"""spend: keep track of what you spend, in the terminal."""
`,
  'src/spend/__main__.py': F`from spend.cli import main

main()
`,
  'tests/conftest.py': F`from datetime import date

import pytest

from spend.service import Ledger
from spend.sqlite_store import open_store
from spend.store import MemoryStore


@pytest.fixture(params=["memory", "sqlite"])
def store(request, tmp_path):
    """Every test that asks for a store runs twice: both have to behave the same."""
    if request.param == "memory":
        yield MemoryStore()
    else:
        with open_store(tmp_path / "test.db") as s:
            yield s


@pytest.fixture
def ledger():
    return Ledger(MemoryStore(), today=lambda: date(2026, 12, 15))
`,
  'tests/test_cli.py': F`import pytest
from typer.testing import CliRunner

from spend import cli
from spend.errors import NotFound


@pytest.fixture
def run(tmp_path, monkeypatch):
    monkeypatch.setenv("SPEND_DB", str(tmp_path / "test.db"))
    return lambda *words, **more: CliRunner().invoke(cli.app, words, **more)


def test_add_then_report(run):
    added = run("add", "450", "food", "--day", "2026-12-03", "--note", "lunch")
    assert (added.exit_code, added.output) == (0, "#1  2026-12-03  450.00  food\n")
    assert "450.00" in run("report", "--month", "2026-12").output


def test_a_note_is_shown_as_it_was_written(run):
    run("add", "450", "food", "--day", "2026-12-03", "--note", "[red]lunch[/red]")
    assert "[red]lunch[/red]" in run("list", "--month", "2026-12").output


def test_a_command_used_wrongly(run):
    assert run("add", "450").exit_code == 2


def test_an_error_of_ours_reaches_main(run):
    assert isinstance(run("remove", "7").exception, NotFound)


def test_main_prints_one_line_and_exits_with_1(run, monkeypatch, capsys):
    monkeypatch.setattr("sys.argv", ["spend", "remove", "7"])
    with pytest.raises(SystemExit) as stop:
        cli.main()
    assert stop.value.code == 1
    assert capsys.readouterr().err == "spend: there is no expense number 7\n"


def test_import_reports_bad_lines(run, tmp_path):
    file = tmp_path / "bank.csv"
    file.write_text("day,amount,category\n2026-12-01,120,coffee\n2026-12-02,?,coffee\n", encoding="utf-8")
    result = run("import", str(file))
    assert result.exit_code == 1
    assert "1 new, 0 already there, 1 not readable" in result.output
`,
  'tests/test_money.py': F`import pytest

from spend.errors import BadInput
from spend.money import format_amount, parse_amount


@pytest.mark.parametrize("text, paise", [
    ("450", 45000), ("1,299.50", 129950), ("0.05", 5), (" 12.5 ", 1250), ("1,00,000", 10000000)])
def test_reads_amounts(text, paise):
    assert parse_amount(text) == paise


@pytest.mark.parametrize("text", ["", "abc", "-5", "0", "0.00", "1.234", "1e5", "nan", "5 000"])
def test_refuses_everything_else(text):
    with pytest.raises(BadInput):
        parse_amount(text)


@pytest.mark.parametrize("paise, text", [(5, "0.05"), (129950, "1,299.50"), (-129950, "-1,299.50")])
def test_writes_amounts(paise, text):
    assert format_amount(paise) == text
`,
  'tests/test_service.py': F`import io
from datetime import date

import pytest

from spend.csvio import read_expenses, write_expenses
from spend.errors import BadInput
from spend.model import Month


def test_today_is_the_default_and_tomorrow_is_refused(ledger):
    assert ledger.add(45000, "food").day == date(2026, 12, 15)
    with pytest.raises(BadInput, match="future"):
        ledger.add(45000, "food", date(2026, 12, 16))


def test_edit_changes_only_what_is_named(ledger):
    lunch = ledger.add(45000, "Food", note="lunch")
    changed = ledger.edit(lunch.id, amount=50000)
    assert (changed.amount, changed.category, changed.note) == (50000, "food", "lunch")


def test_report_with_budgets(ledger):
    ledger.add(45000, "food")
    ledger.add(65000, " FOOD ")
    ledger.add(99000, "food", date(2026, 11, 30))
    ledger.set_budget("food", 100000)
    ledger.set_budget("books", 50000)
    assert [(x.category, x.count, x.total, x.left) for x in ledger.report()] == [
        ("food", 2, 110000, -10000), ("books", 0, 0, 50000)]


def test_december_ends_with_the_year():
    assert Month.parse("2026-12").after == date(2027, 1, 1)
    with pytest.raises(BadInput):
        Month.parse("2026-13")


CSV = """day,amount,category,note
2026-12-01,120,coffee,
2026-12-01,120,coffee,
2026-12-02,12o,coffee,typo
2026-12-03,"1,299.50",books,"Fluent, second edition"
"""


def test_import_twice_adds_nothing(ledger):
    expenses, problems = read_expenses(io.StringIO(CSV))
    assert problems == ["line 4: not an amount: '12o' (write it like 450 or 1,299.50)"]
    assert (len(ledger.add_new(expenses)[0]), ledger.add_new(expenses)) == (3, ([], 3))


def test_export_can_be_read_again(ledger):
    ledger.add_new(read_expenses(io.StringIO(CSV))[0])
    file = io.StringIO()
    write_expenses(file, ledger.month())
    file.seek(0)
    assert ledger.add_new(read_expenses(file)[0]) == ([], 3)
`,
  'tests/test_store.py': F`import sqlite3
from datetime import date

import pytest

from spend import sqlite_store
from spend.errors import NotFound, SpendError
from spend.model import Expense

LUNCH = Expense(amount=45000, category="food", day=date(2026, 12, 3), note="lunch")
RENT = Expense(amount=1800000, category="rent", day=date(2026, 12, 1))


def december(store, category=None):
    return store.find(date(2026, 12, 1), date(2027, 1, 1), category)


def test_gives_ids_and_finds_in_order(store):
    lunch, rent = store.add_all([LUNCH, RENT])
    assert (lunch.id, rent.id) == (1, 2)
    assert december(store) == [rent, lunch]
    assert december(store, "food") == [lunch]
    assert store.find(date(2026, 12, 1), date(2026, 12, 3)) == [rent]


def test_update_and_remove(store):
    [lunch] = store.add_all([LUNCH])
    dinner = Expense(id=lunch.id, amount=90000, category="food", day=date(2026, 12, 3))
    store.update(dinner)
    assert store.get(lunch.id) == dinner
    store.remove(lunch.id)
    with pytest.raises(NotFound):
        store.get(lunch.id)
    with pytest.raises(NotFound):
        store.update(dinner)


def test_an_id_is_never_used_again(store):
    [first] = store.add_all([LUNCH])
    store.remove(first.id)
    [second] = store.add_all([LUNCH])
    assert second.id == 2


def test_all_or_nothing(store):
    def breaks():
        yield LUNCH
        raise RuntimeError("the file ends here")
    with pytest.raises(RuntimeError):
        store.add_all(breaks())
    assert december(store) == []


def test_budgets_are_replaced(store):
    store.set_budget("food", 600000)
    store.set_budget("food", 500000)
    assert store.budgets() == {"food": 500000}


def test_old_data_survives_an_update(tmp_path, monkeypatch):
    path = tmp_path / "old.db"
    with monkeypatch.context() as old:
        old.setattr(sqlite_store, "MIGRATIONS", sqlite_store.MIGRATIONS[:1])
        with sqlite_store.open_store(path) as store:
            store.add_all([LUNCH])
    with sqlite_store.open_store(path) as store:
        assert [e.note for e in december(store)] == ["lunch"]
        assert store.budgets() == {}


def test_refuses_data_from_the_future(tmp_path):
    db = sqlite3.connect(tmp_path / "new.db")
    db.execute("PRAGMA user_version = 99")
    db.close()
    with pytest.raises(SpendError, match="newer version"):
        with sqlite_store.open_store(tmp_path / "new.db"):
            pass
`,
};

// hole(file, from, to, text): the file with the part from `from` up to and including `to` replaced: the starter of a task
const hole = (f, from, to, text) => { const s = files[f], a = s.indexOf(from), b = s.indexOf(to, a); if (a < 0 || b < 0) throw Error(`hole: ${f}: ${from}`); return s.slice(0, a) + text + s.slice(b + to.length); };
const ERR = 'src/spend/errors.py', MON = 'src/spend/money.py', MOD = 'src/spend/model.py', STO = 'src/spend/store.py', SQL = 'src/spend/sqlite_store.py', REP = 'src/spend/reports.py', CSV = 'src/spend/csvio.py', SER = 'src/spend/service.py', CFG = 'src/spend/config.py', CLI = 'src/spend/cli.py';

const steps = [
  /* ---------- 1 the problem ---------- */
  { ph: 'The problem', n: 'The list', tag: 'SETUP', h: 'A note on the phone is not a ledger',
    p: ['Maya writes down what she spends in a note: “coffee 120”, “Lunch 450 (team)”, “food 1.299,50??”. At the end of the month she wants one number per category, and every month it takes an hour and is wrong.',
      'The note takes anything, so the work of understanding it comes later, when nobody remembers. We build `spend`, a command line tool that understands each line **when it is written**, keeps it safely, and answers questions in a second. It is small enough to finish and real enough to need every layer of a professional program.'],
    c: ['key', 'Check data at the moment it enters. Later there is nobody left to ask.'], m: ['nothing', 'a note', '0', '0'] },
  { ph: 'The problem', n: 'The goal', h: 'This is the finished tool at work',
    p: ['These commands were really run with the program you are going to build. Notice what it does without being told: “Food” and “food” are one category, a month is a question, and a mistake gives one clear line instead of a traceback.',
      'The tool keeps its data in one SQLite file. No server, no account, and it still survives a power cut in the middle of a write.'],
    code: { run: ['spend add 450 Food --note "team lunch" --day 2026-12-03', 'spend add 1,299.50 books --day 2026-12-05', 'spend add 300 food --day 2026-12-09', 'spend budget food 700', 'spend report --month 2026-12', 'spend add 12x coffee'], out: "$ spend add 450 Food --note \"team lunch\" --day 2026-12-03\n#1  2026-12-03  450.00  food\n$ spend add 1,299.50 books --day 2026-12-05\n#2  2026-12-05  1,299.50  books\n$ spend add 300 food --day 2026-12-09\n#3  2026-12-09  300.00  food\n$ spend budget food 700\nfood: 700.00 per month\n$ spend report --month 2026-12\n┌──────────┬───────┬──────────┬────────┐\n│ category │ count │    spent │   left │\n├──────────┼───────┼──────────┼────────┤\n│ books    │     1 │ 1,299.50 │        │\n│ food     │     2 │   750.00 │ -50.00 │\n├──────────┼───────┼──────────┼────────┤\n│ total    │     3 │ 2,049.50 │        │\n└──────────┴───────┴──────────┴────────┘\n$ spend add 12x coffee\nspend: not an amount: '12x' (write it like 450 or 1,299.50)" },
    c: ['tip', 'Write the commands before the code. If a command is awkward to type, no architecture will save it.'] },
  { ph: 'The problem', n: 'Version one', h: 'What belongs in the first version?',
    p: ['Maya has many ideas. A good first version is the smallest one that replaces the note completely: if one daily need is missing, she keeps the note as well, and then the tool has lost.'],
    task: { k: 'multi', q: 'Which of these does version one need so that Maya can throw the note away?', opts: ['Write down an expense quickly', 'Correct or delete a wrong entry', 'Totals per category for a month', 'Synchronise between phone and laptop', 'Recognise receipts from photos'], ans: [0, 1, 2],
      learn: [['b', 'typer-rich'], ['b', 'layered-hexagonal']], hint: 'Ask for each one: without it, would she open the note again in the first week?',
      answer: 'Writing down, correcting, and the monthly totals. People forget **correcting** most often, and it is the reason why users edit the database by hand later. Synchronising and photos are real wishes, but the note could not do them either, so their absence sends nobody back.' } },
  { ph: 'The problem', n: 'Build order', h: 'In which order do we build it?',
    p: ['The program will have six parts. Each uses some of the others, and there is an order in which **every part can be tested on the day it is written**, without waiting for the rest.'],
    task: { k: 'order', q: 'Put the parts in an order in which each one only needs parts that exist already.', items: ['Amounts: text to number and back', 'The expense, which consists of an amount, a category and a day', 'A store that keeps expenses', 'The ledger: rules that use the store', 'The commands of the terminal, which call the ledger'],
      learn: [['b', 'layered-hexagonal'], ['b', 'tdd-test-design']], hint: 'Start with what knows nothing of the others. What can you call with a plain string and check at once?',
      answer: 'Amounts, expense, store, ledger, terminal: from the inside to the outside. The arrows of the imports point the same way: `money` imports nothing but the errors, `cli` imports everything. If you ever need an import in the other direction, a rule has landed in the wrong layer.' } },

  /* ---------- 2 the folder ---------- */
  { ph: 'The project folder', n: 'pyproject.toml', h: 'One file describes the project',
    p: ['`uv init --package spend` creates a folder like this. `[project]` is the standard part that every tool reads: name, version, the Python it needs, its dependencies. `[build-system]` names the program that makes the package; we use `uv_build`, the one that belongs to uv.',
      '`[dependency-groups]` is for the people who **develop** the tool. Somebody who installs `spend` gets Typer, but not pytest.'],
    code: { file: 'pyproject.toml', title: 'TOML' }, c: ['key', 'Dependencies are what users need to run it. Dependency groups are what you need to work on it.'],
    learn: [['b', 'pyproject-deep'], ['b', 'uv-workflow']], m: ['a package', 'a note', '0', '0'] },
  { ph: 'The project folder', n: 'src layout', h: 'Why does the package sit in src/?',
    p: ['The code is in `src/spend/`, the tests in `tests/`. Many projects put the package directly into the main folder instead, and it works for months. Then a file is forgotten in the package configuration: all tests are green, and the installed tool crashes with `ModuleNotFoundError`.'],
    task: { k: 'mcq', q: 'How does the src layout uncover that mistake?', opts: ['Tests can only import the package if it was really installed', 'Python starts faster because it searches fewer folders', 'The build tool refuses folders that are not called src', 'Files in src are compiled before the tests start'], ans: 0,
      why: { 1: 'The number of folders on the path does not change in a way you could measure.', 2: 'Every build tool can handle both layouts.', 3: 'Compiling does not depend on the folder.' },
      learn: [['b', 'packaging'], ['b', 'import-system']], hint: 'The folder you start Python in is usually on `sys.path`. What lies in it with the flat layout, and what with `src`?',
      answer: 'With the flat layout `import spend` finds the folder next to the tests, whether it was packaged correctly or not. With `src/` it is not on the path by accident: the tests run against the **installed** package, the same thing your users get. (`uv sync` installs it in editable form, so you need not reinstall after each change.)' } },
  { ph: 'The project folder', n: 'The command', h: 'How does “spend” become a command?',
    p: ['Maya should type `spend add 450 food`, not `python src/spend/cli.py add 450 food`. One line in `pyproject.toml` does it: `spend = "spend.cli:main"` under `[project.scripts]`.'],
    task: { k: 'mcq', q: 'What does the installer make out of this line?', opts: ['A small program called spend that imports spend.cli and calls main()', 'A copy of cli.py that is called spend, with its imports resolved', 'An alias in the settings of the shell that starts python cli.py', 'A background service that waits for the word spend'], ans: 0,
      why: { 1: 'Nothing is copied. Otherwise an update of the package would not change the command.', 2: 'It does not touch your shell; the command also works from other programs.', 3: 'Nothing runs until you start it.' },
      learn: [['b', 'pyproject-deep'], ['b', 'running-python']], hint: 'The text has two halves, separated by a colon: a module and something inside it.',
      answer: 'It writes a tiny start program into the `bin` (Windows: `Scripts`) folder of the environment. That program imports the module before the colon and calls the function after it. `__main__.py` is the second door: it makes `python -m spend` work, also where the folder with the commands is not on the `PATH`.' } },

  /* ---------- 3 money and model ---------- */
  { ph: 'Money and model', n: 'Floats lose money', tag: 'PROBLEM', h: 'Ten coffees, and the total is wrong',
    p: ['A `float` is a binary fraction. 0.1 has no exact binary form, just as 1/3 has no exact decimal one, so each amount is off by a tiny bit and sums collect the error. Rounding for display hides it, until two totals are compared.',
      'The last line is the real damage: a check that should be true is false. In a ledger such a “sometimes” is worse than a crash, because nobody notices.'],
    code: { name: 'float_money.py', src: 'total = 0.0\nfor _ in range(10):\n    total += 0.10\nprint(total)\nprint(f"{total:.2f}")\nprint("budget of 1.00 kept exactly:", total == 1.00)\n\npaise = sum(10 for _ in range(10))\nprint(paise, paise == 100)', out: "0.9999999999999999\n1.00\nbudget of 1.00 kept exactly: False\n100 True" },
    learn: [['b', 'floats']], m: ['a package', 'a note', '0', '0'] },
  { ph: 'Money and model', n: 'Storing amounts', h: 'So what type is an amount?',
    p: ['We add, compare and sort amounts, and SQLite has to store them and add them up as well. We never divide them: no interest, no currency exchange, always two decimals.'],
    task: { k: 'mcq', q: 'Which form fits this program best?', opts: ['int, counted in paise', 'Decimal, stored as REAL in SQLite', 'float, rounded after each addition', 'str, exactly as it was typed'], ans: 0,
      why: { 1: '`REAL` is a binary float again: the exactness of Decimal is lost at the door of the database.', 2: 'Rounding after each step hides most errors and not all of them.', 3: 'Then "90" sorts after "1000", and every sum begins with parsing.' },
      learn: [['b', 'decimal-fractions'], ['b', 'sqlite-python']], hint: 'SQLite has INTEGER, REAL, TEXT and BLOB, and no exact decimal type. Which of them adds exactly?',
      answer: 'Whole numbers of the smallest unit. Exact in Python, exact in SQLite’s `SUM`, sortable, small. `Decimal` is the right choice as soon as you divide or multiply by rates; then you need rounding rules. Our price: every place that shows an amount has to format it. So we do it in **one** module, `money.py`.' } },
  { ph: 'Money and model', n: 'Reading an amount', h: 'parse_amount: from text to paise',
    p: ['Maya types `450`, `1,299.50` or `12.5`. Everything else is refused with a sentence that says how to write it. `Decimal("1e5")` and `float("nan")` are valid numbers for Python and nonsense here, so we describe what is **allowed** with a pattern instead of collecting what is forbidden.'],
    task: { k: 'code', q: 'Write `parse_amount(text)`. It returns paise as an `int`: `"450"` gives 45000, `"12.5"` gives 1250. Spaces around the text are fine. Anything else, and zero, raises `BadInput`. Do not use `float`.',
      learn: [['b', 'regex-fundamentals'], ['b', 'error-design']], hint: '`_AMOUNT.fullmatch(text.strip())` gives the two groups. The second can be `None`, `"5"` or `"50"`: `ljust(2, "0")` makes two digits out of each.',
      answer: 'The two parts stay text until they are whole numbers, so no float ever exists. `fullmatch` matters: `match` would accept `12x` and silently drop the x. The pattern uses `[0-9]`, because `\\d` also matches the digits of other scripts.',
      code: { at: MON, given: [ERR], starter: hole(MON, '    match = _AMOUNT', '    return paise', '    return int(float(text) * 100)      # wrong in several ways'), solution: files[MON],
        tests: `from spend.errors import BadInput
from spend.money import parse_amount
same(parse_amount("450"), 45000, "whole amounts")
same(parse_amount("1,299.50"), 129950, "thousands separator and two decimals")
same(parse_amount(" 12.5 "), 1250, "one decimal means 50 paise, spaces are fine")
same(parse_amount("0.29"), 29, "0.29 is exactly 29 paise")
check(type(parse_amount("450")) is int, "the result is an int")
for text in ["", "abc", "-5", "0", "0.00", "1.234", "1e5", "nan", "12x"]:
    fails(BadInput, lambda: parse_amount(text), f"{text!r} is refused")` } } },
  { ph: 'Money and model', n: 'Showing an amount', h: 'format_amount: and back again',
    p: ['Reports show what is **left** of a budget, and that can be negative. Integer division in Python rounds down, towards minus infinity: `-150 // 100` is `-2`. So a function that works for every positive amount can be wrong for the first overspent budget.'],
    task: { k: 'code', q: 'Write `format_amount(paise)`: 129950 gives `1,299.50`, 5 gives `0.05`, and -150 gives `-1.50`.',
      learn: [['b', 'integers'], ['b', 'string-formatting']], hint: 'Take the sign away first, work with `abs(paise)`, and put it back at the end.',
      answer: 'Separate the sign, then `divmod(abs(paise), 100)`. In the format string `:,` adds the separators and `:02` the leading zero; without it 1205 paise would become `12.5`.',
      code: { at: MON, given: [ERR], starter: hole(MON, '    sign = "-"', '{part:02}"', '    return f"{paise // 100}.{paise % 100}"'), solution: files[MON],
        tests: `from spend.money import format_amount, parse_amount
same(format_amount(129950), "1,299.50", "thousands separator")
same(format_amount(5), "0.05", "leading zeros")
same(format_amount(1205), "12.05", "12.05 and not 12.5")
same(format_amount(-150), "-1.50", "minus one and a half")
same(format_amount(-5), "-0.05", "a small negative amount")
for paise in (1, 99, 100, 101, 12345678):
    same(parse_amount(format_amount(paise)), paise, "there and back")` } } },
  { ph: 'Money and model', n: 'The expense', h: 'An object that cannot be wrong',
    p: ['`Expense` is a frozen dataclass with slots. Its `__post_init__` checks and tidies the values, so an invalid expense cannot exist, wherever it comes from: the terminal, a CSV file, the database, a test. No other part has to check again.',
      '`frozen=True` blocks normal assignment even inside `__post_init__`, which is why the tidy value goes in with `object.__setattr__`. `kw_only=True` prevents swapped arguments: `Expense(450, 3, ...)` is not possible. To change one you make a new one with `dataclasses.replace`, and that runs the checks again.'],
    code: { name: 'try_expense.py', given: [ERR, MOD], src: 'from dataclasses import replace\nfrom datetime import date\nfrom spend.errors import BadInput\nfrom spend.model import Expense\n\ne = Expense(amount=45000, category="  Food ", day=date(2026, 12, 3))\nprint(e)\nprint(replace(e, amount=50000).amount, e.amount)\ntry:\n    replace(e, category="   ")\nexcept BadInput as error:\n    print("refused:", error)\ntry:\n    e.amount = 1\nexcept AttributeError as error:\n    print(type(error).__name__, error)', out: "Expense(amount=45000, category='food', day=datetime.date(2026, 12, 3), note='', id=None)\n50000 45000\nrefused: a category is needed\nFrozenInstanceError cannot assign to field 'amount'" },
    learn: [['b', 'slots-dataclasses'], ['b', 'immutable-collections']], m: ['amounts, expense', 'a note', '0', '0'] },
  { ph: 'Money and model', n: 'One category', h: '“Food”, “food” and “  FOOD ” are one thing',
    p: ['The category decides which line of the report an expense lands in. Two spellings are two lines, and the budget counts only one of them. So there is one function that turns any spelling into **the** spelling, and `Expense` uses it for itself.'],
    task: { k: 'code', q: 'Write `clean_category(text)`: small letters, no spaces at the ends, one space between words. An empty category raises `BadInput`.',
      learn: [['b', 'string-methods'], ['b', 'encapsulation-properties']], hint: '`text.split()` without an argument splits at any run of white space and drops the ends. Join it again. For small letters that also work for `ß` there is a method made for comparing.',
      answer: '`" ".join(text.split()).casefold()`. Because the class calls it, a search for `-c " FOOD"` can use the same function, and there is no second version of the rule that could drift away.',
      code: { at: MOD, given: [ERR], starter: hole(MOD, '    category = " ".join', '    return category', '    return text'), solution: files[MOD],
        tests: `from datetime import date
from spend.errors import BadInput
from spend.model import Expense, clean_category
same(clean_category("Food"), "food", "small letters")
same(clean_category("  eating   out "), "eating out", "spaces")
same(clean_category("STRASSE"), clean_category("straße"), "casefold, not lower")
fails(BadInput, lambda: clean_category("   "), "an empty category")
same(Expense(amount=1, category=" FOOD", day=date(2026, 12, 1)).category, "food", "Expense uses it")` } } },
  { ph: 'Money and model', n: 'Our own errors', h: 'Which mistakes get a class of their own?',
    p: ['`BadInput` and `NotFound` both inherit from `SpendError`. The sentence in them is written for Maya. At the very edge, `main()` catches `SpendError`, prints that sentence and ends with exit code 1. Everything else is a bug and keeps its traceback.'],
    code: { file: ERR },
    task: { k: 'mcq', q: 'A colleague suggests `except Exception` in `main()`, “then users never see a traceback”. What is the strongest objection?', opts: ['A real bug would look like a mistake of the user, and nobody could find it', 'except Exception is slower than a class of your own', 'Python does not allow except Exception around a whole program', 'Typer would then no longer print its help texts'], ans: 0,
      why: { 1: 'Speed plays no role when a program ends.', 2: 'It is allowed, which is the problem.', 3: 'Typer ends with `SystemExit`, which is not an `Exception`.' },
      learn: [['b', 'exceptions-deep'], ['b', 'error-design']], hint: 'Think of an `AttributeError` in our code. What would Maya read, and what would she send you?',
      answer: 'A base class of our own draws the line between “you cannot do that” and “we made a mistake”. The first deserves a friendly sentence, the second a loud traceback. With `except Exception` both become `spend: \'NoneType\' object has no attribute …`.' } },
  { ph: 'Money and model', n: 'A month', h: 'When does December end?',
    p: ['“Everything in December” sounds like `day <= 31 December`. Then somebody writes the last day by hand for each month and February breaks. We describe a month by its first day and **the first day after it**, and ask for `first <= day < after`. Neighbouring months then touch without gap or overlap.'],
    task: { k: 'code', q: 'Write the property `after` of `Month`: the first day that no longer belongs to the month.',
      learn: [['b', 'datetime-timezones'], ['b', 'slicing']], hint: 'Only December is special: the year grows by one and the month is 1 again. `12 // 12` is 1, `12 % 12` is 0.',
      answer: '`date(self.year + self.number // 12, self.number % 12 + 1, 1)`. For months 1 to 11 the division gives 0; for 12 it gives 1 and the remainder 0. It is the same half-open interval as in `range` and in slices, and it also stays right if `day` gets a time of day one day.',
      code: { at: MOD, given: [ERR], starter: hole(MOD, '        return date(self.year + self.number // 12', ', 1)', '        return date(self.year, self.number + 1, 1)'), solution: files[MOD],
        tests: `from datetime import date, timedelta
from spend.errors import BadInput
from spend.model import Month
same(Month(2026, 11).after, date(2026, 12, 1), "November")
same(Month(2026, 12).after, date(2027, 1, 1), "December")
same(Month(2028, 2).after - timedelta(days=1), date(2028, 2, 29), "the last day of February 2028")
for n in range(1, 12):
    same(Month(2026, n).after, Month(2026, n + 1).first, "no gap between two months")
same(str(Month.parse("2026-12")), "2026-12", "parse still works")
fails(BadInput, lambda: Month.parse("2026-13"), "month 13")` } } },

  /* ---------- 4 the store ---------- */
  { ph: 'Keeping it', n: 'The interface', h: 'First say what a store has to do',
    p: ['The rules need something that keeps expenses. They do not need to know that it is SQLite. So we write down the methods as a `Protocol`: a class fits if it has these methods, without inheriting from anything.',
      'The comments are part of the contract. “All of them, or none”, “up to, but not including, end” and “ordered by day, then id” are promises that every store has to keep, and that we are going to test.'],
    code: { name: 'store.py (the contract)', src: files[STO].slice(files[STO].indexOf('class Store'), files[STO].indexOf('class MemoryStore')).trim() },
    learn: [['b', 'abc-protocols'], ['b', 'repository-unit-of-work']], c: ['key', 'The inner layer says what it needs. The outer layer fits itself to that.'], m: ['amounts, expense', 'an interface', '0', '0'] },
  { ph: 'Keeping it', n: 'All or none', h: 'The simplest store that keeps its promises',
    p: ['`MemoryStore` needs no file and no setup, so the tests of the rules run in microseconds. But it is only useful if it behaves like the real one, also when something goes wrong: a CSV import that breaks at line 300 must not leave 299 lines behind.'],
    task: { k: 'code', q: 'Write `MemoryStore.add_all(expenses)`. It gives each expense the next id, stores them and returns them with their ids. `expenses` may be a generator that fails in the middle: then nothing is stored.',
      learn: [['b', 'generators-deep'], ['b', 'slots-dataclasses']], hint: 'Do everything that can fail first, on the side. Touch `self._rows` only when nothing can go wrong any more.',
      answer: '`list(expenses)` runs the generator to its end before anything has changed. Then ids, and one `|=` at the end. This pattern, prepare first and commit last, is a transaction in miniature; the SQLite version gets the same promise from the database.',
      code: { at: STO, given: [ERR, MOD], starter: hole(STO, '        new = list(expenses)', '        return saved', '        saved = []\n        for e in expenses:\n            saved.append(e)\n            self._rows[self._next] = e\n            self._next += 1\n        return saved'), solution: files[STO],
        tests: `from datetime import date
from spend.model import Expense
from spend.store import MemoryStore
one = Expense(amount=100, category="food", day=date(2026, 12, 1))
two = Expense(amount=200, category="rent", day=date(2026, 12, 2))
s = MemoryStore()
same([e.id for e in s.add_all([one, two])], [1, 2], "ids 1 and 2")
same([e.id for e in s.add_all(e for e in [one])], [3], "the next id, from a generator")
same(s.get(2).amount, 200, "get finds it")
same(s.get(2).id, 2, "the stored expense knows its id")
def breaks():
    yield one
    raise RuntimeError("line 300 is broken")
fails(RuntimeError, lambda: s.add_all(breaks()), "the error comes out")
same(len(s.find(date(2026, 1, 1), date(2027, 1, 1))), 3, "nothing of the broken import was stored")` } } },
  { ph: 'Keeping it', n: 'The table', h: 'A table that defends itself',
    p: ['The checks in `Expense` protect our program. The table is a second line of defence, for the day when somebody opens the file with another tool. `STRICT` makes SQLite respect the column types (normally it would put the text `"abc"` into an INTEGER column), `NOT NULL` and `CHECK` refuse the rest.',
      'Days are stored as text in ISO form. `2026-12-03` sorts like a date, compares like a date, and everybody can read it. SQLite has no date type of its own.'],
    code: { name: 'strict.py', src: 'import sqlite3\n\ndb = sqlite3.connect(":memory:")\ndb.execute("CREATE TABLE loose (amount INTEGER)")\ndb.execute("CREATE TABLE tight (amount INTEGER NOT NULL CHECK (amount > 0)) STRICT")\ndb.execute("INSERT INTO loose VALUES (\'abc\')")\nprint("loose:", db.execute("SELECT amount FROM loose").fetchall())\nfor value in ("abc", -5, None):\n    try:\n        db.execute("INSERT INTO tight VALUES (?)", (value,))\n    except sqlite3.IntegrityError as error:\n        print("tight:", error)', out: "loose: [('abc',)]\ntight: cannot store TEXT value in INTEGER column tight.amount\ntight: CHECK constraint failed: amount > 0\ntight: NOT NULL constraint failed: tight.amount" },
    learn: [['b', 'sqlite-python'], ['h', 'sql', 'constraints-keys']], m: ['amounts, expense', 'SQLite', '0', '0'] },
  { ph: 'Keeping it', n: 'Values and SQL', h: 'A note with an apostrophe',
    p: ['Maya writes the note `mum\'s birthday`. A first version built its SQL like this: `f"INSERT … VALUES (\'{note}\')"`. The apostrophe ends the text early, and SQLite reports a syntax error near `s`.'],
    task: { k: 'mcq', q: 'What is the right repair?', opts: ['Put ? into the SQL and pass the note as a separate value', 'Replace every apostrophe in the note by two apostrophes', 'Refuse notes that contain an apostrophe', 'Put the note between double quotes instead'], ans: 0,
      why: { 1: 'It works for this one character in this one database. The next person forgets it in the next query.', 2: 'The note is fine. The program is not.', 3: 'Then `"` breaks it, and in SQL double quotes mean a column name.' },
      learn: [['b', 'sql-injection-python'], ['b', 'db-api']], hint: 'The problem is that text of the user becomes part of the program text. How do you keep the two apart?',
      answer: 'A placeholder: the SQL is compiled first, and the value is put in afterwards, as a value. It can contain anything. The same door is called SQL injection when the text comes from an attacker: `\'); DROP TABLE expense; --`. In your own tool it “only” loses data.' } },
  { ph: 'Keeping it', n: 'find', h: 'One query, sometimes with a category',
    p: ['`find` takes a range of days and perhaps a category. The SQL text changes with the question, the values never become part of it. That is the one legal way of putting SQL together: **fixed pieces** of text, chosen by the program.'],
    task: { k: 'code', q: 'Write `SqliteStore.find(start, end, category=None)`: from `start` up to, but not including, `end`; only the category if one is given; ordered by day, then id; as `Expense` objects (`_expense(row)` makes one).',
      learn: [['b', 'sqlite-python'], ['h', 'sql', 'where-filtering']], hint: 'Begin with the SQL for the range and a list with two values. If there is a category, add `" AND category = ?"` to the one and the category to the other.',
      answer: 'SQL and list of values grow together, so each `?` has its value. The store turns rows into `Expense` objects at once: nobody outside this file knows the order of the columns, and every row passes the checks of the class again.',
      code: { at: SQL, given: [ERR, MOD], starter: hole(SQL, '        sql = "SELECT id, amount, category, day, note FROM expense WHERE day >= ?', 'ORDER BY day, id", values)]', '        sql = "SELECT id, amount, category, day, note FROM expense"\n        return [_expense(row) for row in self._db.execute(sql)]'), solution: files[SQL],
        tests: `import pathlib
from datetime import date
from spend.model import Expense
from spend.sqlite_store import open_store
def day(n, amount=100, category="food"):
    return Expense(amount=amount, category=category, day=date(2026, 12, n))
with open_store(pathlib.Path("data/t.db")) as s:
    s.add_all([day(9), day(3, 200), day(3, 300, "rent"), day(31)])
    got = s.find(date(2026, 12, 3), date(2026, 12, 31))
    same([(e.day.day, e.id) for e in got], [(3, 2), (3, 3), (9, 1)], "range and order; the 31st does not belong to it")
    same([e.amount for e in s.find(date(2026, 12, 1), date(2027, 1, 1), "rent")], [300], "only rent")
    same(s.find(date(2026, 12, 1), date(2027, 1, 1), "x' OR '1'='1"), [], "a category is a value, not SQL")
    check(isinstance(got[0], Expense), "Expense objects")` } } },
  { ph: 'Keeping it', n: 'New versions', tag: 'PROBLEM', h: 'The file is older than the program',
    p: ['Version 1.1 gets budgets and needs a second table. Maya updates, and her file from last month does not have it: `no such table: budget`. Deleting the file is not an answer, because the data is the reason why the tool exists.',
      'So the program carries the **list of all steps** that build the schema. SQLite reserves a number in the file for exactly this, `PRAGMA user_version`. We store how many steps were done; at each start the missing ones run. A new file simply runs all of them.'],
    code: { name: 'sqlite_store.py (the steps)', src: files[SQL].slice(files[SQL].indexOf('# Never change'), files[SQL].indexOf('def migrate')).trim() },
    learn: [['b', 'alembic-deep'], ['b', 'sqlite-python']], c: ['warn', 'Never change a step that somebody has already run. Their file will not run it again. Add a new step.'] },
  { ph: 'Keeping it', n: 'migrate', h: 'Bring any file up to date',
    p: ['A migration can be interrupted too. If the table was created but the number was not yet raised, the next start creates the table again and fails, forever. In SQLite even `CREATE TABLE` and `user_version` are part of a transaction, so step and number can be saved together.'],
    task: { k: 'code', q: 'Write `migrate(db)`. Read `user_version`, run the missing steps, and raise the number with each one, both in one transaction (`with db:`). If the number is larger than the list, raise `SpendError`: the file belongs to a newer program.',
      learn: [['b', 'transactions-python'], ['b', 'context-managers']], hint: '`for number, step in enumerate(MIGRATIONS[done:], start=done + 1)`. A PRAGMA takes no `?`; here the value is our own integer, so an f-string is safe.',
      answer: 'The connection was opened with `autocommit=False` (Python 3.12+), so a transaction is always open and `with db:` ends it: commit at the end of the block, rollback on an exception. The old default opened a transaction only before INSERT, UPDATE, DELETE and REPLACE, and a `CREATE TABLE` would have been saved on its own.',
      code: { at: SQL, given: [ERR, MOD], starter: hole(SQL, '    done = db.execute("PRAGMA', 'user_version = {number}")', '    for step in MIGRATIONS:\n        db.execute(step)'), solution: files[SQL],
        tests: `import sqlite3
from spend import sqlite_store
from spend.errors import SpendError
def version(db):
    return db.execute("PRAGMA user_version").fetchone()[0]
db = sqlite3.connect(":memory:", autocommit=False)
sqlite_store.migrate(db)
same(version(db), 3, "a new file runs all steps")
sqlite_store.migrate(db)
same(version(db), 3, "a second start changes nothing")
old = sqlite3.connect(":memory:", autocommit=False)
with old:
    old.execute(sqlite_store.MIGRATIONS[0])
    old.execute("PRAGMA user_version = 1")
    old.execute("INSERT INTO expense (amount, category, day) VALUES (100, 'food', '2026-12-01')")
sqlite_store.migrate(old)
same(version(old), 3, "an old file gets the missing steps")
same(old.execute("SELECT count(*) FROM expense").fetchone()[0], 1, "and keeps its data")
broken = sqlite3.connect(":memory:", autocommit=False)
sqlite_store.MIGRATIONS = [sqlite_store.MIGRATIONS[0], "CREATE TABLE oops ("]
fails(sqlite3.Error, lambda: sqlite_store.migrate(broken), "a broken step")
broken.rollback()
same(version(broken), 1, "the good step is saved with its number, the broken one is not")
newer = sqlite3.connect(":memory:", autocommit=False)
newer.execute("PRAGMA user_version = 99")
fails(SpendError, lambda: sqlite_store.migrate(newer), "a file of a newer program")` } } },
  { ph: 'Keeping it', n: 'A power cut', h: 'What is in the file after a crash?',
    p: ['The import has written two of three rows when the program dies. Without a transaction two rows would stay, and the next import would have to guess which. With `with db:` the block is one unit: the commit comes after the last row, and until then nobody else sees anything.',
      'Here an exception plays the power cut. After a real one SQLite does the same work when the file is opened the next time: it finds the journal and takes the unfinished transaction back.'],
    code: { name: 'crash.py', src: 'import sqlite3\n\ndb = sqlite3.connect(":memory:", autocommit=False)\nwith db:\n    db.execute("CREATE TABLE expense (amount INTEGER) STRICT")\n\ntry:\n    with db:\n        for amount in (100, 200, "broken"):\n            db.execute("INSERT INTO expense VALUES (?)", (amount,))\n            print("written", amount, "- rows now:", db.execute("SELECT count(*) FROM expense").fetchone()[0])\nexcept sqlite3.IntegrityError as error:\n    print("crash:", error)\nprint("rows afterwards:", db.execute("SELECT count(*) FROM expense").fetchone()[0])', out: "written 100 - rows now: 1\nwritten 200 - rows now: 2\ncrash: cannot store TEXT value in INTEGER column expense.amount\nrows afterwards: 0" },
    learn: [['b', 'transactions-python'], ['h', 'sql', 'acid']] },
  { ph: 'Keeping it', n: 'Used numbers', h: 'Number 7 was deleted. Who is number 7 now?',
    p: ['Maya sees `#7` in the list, deletes it, adds another expense, and types `spend edit 7` from her notes. An `INTEGER PRIMARY KEY` of SQLite normally gives the largest existing id plus one. If 7 was the last one, the new expense is 7 again.'],
    task: { k: 'mcq', q: 'What does `AUTOINCREMENT` change about that?', opts: ['SQLite remembers the highest id ever given and never uses one twice', 'Without it there would be no automatic ids at all', 'It makes inserting faster because no id has to be looked for', 'It fills the gaps left by deleted rows first'], ans: 0,
      why: { 1: 'An `INTEGER PRIMARY KEY` gets its ids automatically anyway.', 2: 'It is a little slower: a second table, `sqlite_sequence`, is updated each time.', 3: 'That would be the worst choice for numbers that people write down.' },
      learn: [['b', 'sqlite-python'], ['h', 'sql', 'constraints-keys']], hint: 'The SQLite documentation advises against it “if not strictly needed”. What does our user do with the numbers that makes it needed?',
      answer: 'People keep the numbers in their heads and notes, so an old number has to fail with “there is no expense number 7” instead of changing somebody else’s lunch. That is worth the small extra write. `MemoryStore` counts upwards only, so both stores behave the same.' } },

  /* ---------- 5 the rules ---------- */
  { ph: 'The rules', n: 'The ledger', h: 'The middle of the program',
    p: ['`Ledger` holds what Maya would call the rules: today is the default day, the future is refused, an edit changes only what was named. It receives a store and does not create one. It returns objects and prints nothing.',
      'That sounds strict for a small tool, and it pays at once: the tests below need no terminal and no file. If a web page is wanted later, it calls the same class.'],
    code: { name: 'use_ledger.py', given: [ERR, MOD, STO, REP, SER], src: 'from datetime import date\nfrom spend.errors import BadInput\nfrom spend.service import Ledger\nfrom spend.store import MemoryStore\n\nledger = Ledger(MemoryStore(), today=lambda: date(2026, 12, 15))\nprint(ledger.add(45000, "food"))\ntry:\n    ledger.add(45000, "food", date(2026, 12, 16))\nexcept BadInput as error:\n    print("refused:", error)\nprint(len(ledger.month()), "expense in December")', out: "Expense(amount=45000, category='food', day=datetime.date(2026, 12, 15), note='', id=1)\nrefused: 2026-12-16 is in the future\n1 expense in December" },
    learn: [['b', 'layered-hexagonal'], ['b', 'composition-solid']], m: ['rules', 'SQLite', '0', '0'] },
  { ph: 'The rules', n: 'What day is it?', h: 'Why does the ledger get a function for “today”?',
    p: ['The signature is `today: Callable[[], date] = date.today`. It would be shorter to call `date.today()` where it is needed. It would also be shorter to write `today: date = date.today()` as a default value.'],
    task: { k: 'mcq', q: 'What goes wrong with the default value `today: date = date.today()`?', opts: ['It is computed once, when the module is loaded, and then stays that day', 'It is computed at each call and makes the program slow', 'A date is mutable, so all ledgers share one that can change', 'The type checker refuses calls in default values'], ans: 0,
      why: { 1: 'It is the other way round: default values are not computed again.', 2: 'Dates are immutable. This is not the trap with `[]`.', 3: 'No type checker refuses it, though a linter may warn.' },
      learn: [['b', 'parameters'], ['b', 'mocking-deep']], hint: 'When does Python run the expression behind the `=` in a `def` line?',
      answer: 'Default values are computed when `def` runs. A program that is open over midnight would stay on yesterday. Passing the **function** asks the clock each time, and a test can pass its own: `today=lambda: date(2026, 12, 15)` makes “the future” a fixed place, without patching anything.' } },
  { ph: 'The rules', n: 'Editing', h: 'Change only what was named',
    p: ['`spend edit 7 --amount 500` must keep the note, the day and the category. And the changed expense has to pass the same checks as a new one: no amount of zero, no day in the future.'],
    task: { k: 'code', q: 'Write `Ledger.edit(expense_id, **changes)`. It loads the expense, makes a changed copy, checks the day, stores it and returns it. An unknown number raises `NotFound`; a refused change leaves the stored one as it was.',
      learn: [['b', 'slots-dataclasses'], ['b', 'parameters']], hint: '`dataclasses.replace(expense, **changes)` builds a new object through `__init__`, so `__post_init__` runs as well.',
      answer: '`get`, `replace`, check, `update`. The order is the point: everything that can refuse comes before the store is touched. A misspelled field (`ammount=`) is a `TypeError` from `replace`, a bug in our code and not an error of the user.',
      code: { at: SER, given: [ERR, MOD, STO, REP], starter: hole(SER, '        expense = replace(self._store.get(expense_id), **changes)', '        return expense', '        expense = self._store.get(expense_id)\n        return expense'), solution: files[SER],
        tests: `from datetime import date
from spend.errors import BadInput, NotFound
from spend.service import Ledger
from spend.store import MemoryStore
ledger = Ledger(MemoryStore(), today=lambda: date(2026, 12, 15))
ledger.add(45000, "food", date(2026, 12, 3), "lunch")
got = ledger.edit(1, amount=50000, category=" Eating  OUT ")
same((got.amount, got.category, got.note, got.day.day), (50000, "eating out", "lunch", 3), "changed and kept values")
same(ledger.month()[0], got, "the change is stored")
fails(BadInput, lambda: ledger.edit(1, day=date(2026, 12, 16)), "a day in the future")
fails(BadInput, lambda: ledger.edit(1, amount=0), "zero")
same(ledger.month()[0], got, "a refused change changes nothing")
fails(NotFound, lambda: ledger.edit(9, amount=1), "an unknown number")` } } },
  { ph: 'The rules', n: 'Totals', h: 'One line per category',
    p: ['The report is a **pure function**: expenses and budgets in, lines out. SQL could do it with `GROUP BY`, and for a million rows it should. A month of private spending has a hundred rows, and one place for the calculation that works with both stores is worth more.'],
    task: { k: 'code', q: 'Write `by_category(expenses, budgets)`. One `Line(category, count, total, budget)` per category that has expenses **or** a budget, the largest total first, equal totals by name.',
      learn: [['b', 'dict-techniques'], ['b', 'sorting-timsort']], hint: 'Start the dictionary with the budget categories and zeros. For the order use a tuple as key: `(-line.total, line.category)`.',
      answer: 'Starting with the budgets is easy to forget: an untouched budget of 500 would otherwise be missing from the report, and that is good news Maya wants to see. The key tuple sorts by two criteria in one pass; the minus turns only the number around.',
      code: { at: REP, given: [ERR, MOD], starter: hole(REP, '    totals = {category', 'line.category))', '    return [Line(e.category, 1, e.amount, budgets.get(e.category)) for e in expenses]'), solution: files[REP],
        tests: `from datetime import date
from spend.model import Expense
from spend.reports import by_category
def e(amount, category):
    return Expense(amount=amount, category=category, day=date(2026, 12, 1))
lines = by_category([e(300, "food"), e(900, "rent"), e(400, "food"), e(700, "books")], {"food": 500, "travel": 1000})
same([(x.category, x.count, x.total) for x in lines],
     [("rent", 1, 900), ("books", 1, 700), ("food", 2, 700), ("travel", 0, 0)], "lines and their order")
same([x.left for x in lines], [None, None, -200, 1000], "what is left of each budget")
same(by_category([]), [], "an empty month")
same(by_category(iter([e(1, "a")]))[0].total, 1, "any iterable will do")` } } },
  { ph: 'The rules', n: 'The budget', h: 'How much is left?',
    p: ['Maya’s budget for food is 6,000. In December she wrote down 450.00, 1,299.50 and 2,075.25 for food, 1,800.00 for books, and on 30 November another 990.00 for food.'],
    task: { k: 'num', q: 'How many **paise** of the food budget are left in the December report?', calc: '600000 - 45000 - 129950 - 207525', tol: 0, unit: 'paise',
      learn: [['b', 'integers'], ['b', 'decimal-fractions']], hint: 'Three amounts count. Which of the five belong to food **and** to December?',
      answer: '600,000 − 45,000 − 129,950 − 207,525 = **217,525** paise, so 2,175.25. Books are another category, and 30 November lies before `Month.first`. Nowhere in the calculation is there anything to round.' } },

  /* ---------- 6 the terminal ---------- */
  { ph: 'The terminal', n: 'Typer', h: 'A function becomes a command',
    p: ['Typer reads the signature. A parameter without a default is an argument, one with a default becomes an option, the type decides how the text is converted, and the docstring is the help text. This little program is all it takes.',
      'You could do it with `argparse` from the standard library, without any dependency. For nine commands with options Typer is shorter, and you get shell completion and tidy help as well.'],
    code: { run: ['python hello.py greet --help', 'python hello.py greet maya --times 2', 'python hello.py greet maya --times x'], lib: 'Typer', given: [ERR], extra: { 'hello.py': 'import typer\n\napp = typer.Typer()\n\n\n@app.callback()\ndef tool():\n    """A first tool."""\n\n\n@app.command()\ndef greet(name: str, times: int = 1):\n    """Say hello."""\n    for _ in range(times):\n        typer.echo(f"hello {name}")\n\n\napp()\n' }, out: "$ python hello.py greet --help\nUsage: hello.py greet [OPTIONS] {name}\n\n Say hello.\n\n┌─ Arguments ───────────────────────────────────────────────────────────────┐\n│ *    name      <str>  [required]                                          │\n└───────────────────────────────────────────────────────────────────────────┘\n┌─ Options ─────────────────────────────────────────────────────────────────┐\n│ --times        <int>   [default: 1]                                       │\n│ --help         <bool>  Show this message and exit.                        │\n└───────────────────────────────────────────────────────────────────────────┘\n$ python hello.py greet maya --times 2\nhello maya\nhello maya\n$ python hello.py greet maya --times x\nUsage: hello.py greet [OPTIONS] {name}\nTry 'hello.py greet --help' for help.\n┌─ Error ───────────────────────────────────────────────────────────────────┐\n│ Invalid value for '--times': Input should be a valid integer, unable to   │\n│ parse string as an integer                                                │\n└───────────────────────────────────────────────────────────────────────────┘", name: 'TERMINAL · hello.py is the program from the text' },
    table: [['In hello.py', 'In the terminal'], ['`def greet(...)` with `@app.command()`', 'the command `greet`'], ['`name: str`', 'an argument that is needed'], ['`times: int = 1`', 'the option `--times`, default 1'], ['the docstring', 'the help text']],
    learn: [['b', 'typer-rich'], ['b', 'argparse-config']], m: ['rules', 'SQLite', '0', '1'] },
  { ph: 'The terminal', n: 'The first command', h: 'add: translate, call, print',
    p: ['A command does three things: take the translated words, call the ledger, print the result. If you find an `if` with a rule in it, it belongs one layer down.'],
    task: { k: 'code', q: 'Write the command `budget` in a small app: `budget CATEGORY AMOUNT` calls `ledger.set_budget(category, amount)` and prints for example `food: 6,000.00 per month`. The amount is converted by `parse_amount`.',
      learn: [['b', 'typer-rich'], ['b', 'annotations-runtime']], hint: '`Annotated[int, typer.Argument(parser=parse_amount, metavar="AMOUNT")]` tells Typer how to convert the word.',
      answer: 'The `parser` runs before the function, so `amount` is already a number of paise. `typer.echo` prints to stdout, and with `err=True` to stderr. Note what the command does **not** do: check, normalise, or open SQL.',
      code: { at: 'budget_cli.py', lib: 'Typer', given: [ERR, MON, MOD, STO, REP, SER],
        starter: `from typing import Annotated

import typer

from spend.money import format_amount, parse_amount
from spend.service import Ledger
from spend.store import MemoryStore

app = typer.Typer()
ledger = Ledger(MemoryStore())


@app.callback()
def tool():
    """Budgets."""


@app.command()
def budget(category: str, amount: int):
    """Set how much a category may cost per month."""
`, solution: `from typing import Annotated

import typer

from spend.money import format_amount, parse_amount
from spend.service import Ledger
from spend.store import MemoryStore

app = typer.Typer()
ledger = Ledger(MemoryStore())


@app.callback()
def tool():
    """Budgets."""


@app.command()
def budget(category: str, amount: Annotated[int, typer.Argument(parser=parse_amount, metavar="AMOUNT")]):
    """Set how much a category may cost per month."""
    ledger.set_budget(category, amount)
    typer.echo(f"{category}: {format_amount(amount)} per month")
`,
        tests: `from typer.testing import CliRunner
from budget_cli import app, ledger
r = CliRunner().invoke(app, ["budget", "food", "6000"])
same(r.exit_code, 0, "the command succeeds")
same(r.output.strip(), "food: 6,000.00 per month", "what it prints")
same([(x.category, x.budget) for x in ledger.report()], [("food", 600000)], "the ledger knows the budget in paise")
check(CliRunner().invoke(app, ["budget", "food", "12x"]).exit_code != 0, "a bad amount fails")
same(CliRunner().invoke(app, ["budget", "food"]).exit_code, 2, "a missing word is a usage error")` } } },
  { ph: 'The terminal', n: 'Types at the door', h: 'Inside, there is no more text',
    p: ['`Amount`, `Day`, `MonthOption` and `Category` are named types for the command line: what the value is inside, and how it is read outside. Each command just uses the name, so `--month` works the same in `list`, `report` and `export`.',
      'After this border a month is a `Month` and an amount is an `int` of paise. No function further in ever asks “is this text still unchecked?”.'],
    code: { name: 'cli.py (the border)', src: files[CLI].slice(files[CLI].indexOf('Amount ='), files[CLI].indexOf('def _path')).trim() + '\n\n\n' + files[CLI].slice(files[CLI].indexOf('@app.command()\ndef add'), files[CLI].indexOf('@app.command()\ndef edit')).trim(), norun: true },
    learn: [['b', 'typing-basics'], ['b', 'annotations-runtime']], c: ['key', 'Parse, don’t validate: turn text into a type that can only hold good values, once, at the door.'], m: ['rules', 'SQLite', '0', '9'] },
  { ph: 'The terminal', n: 'Exit codes', h: 'How does a script notice that it failed?',
    p: ['Maya puts `spend import bank.csv && rm bank.csv` into a script. The shell reads no English. It looks at the exit code of the first program: 0 means success, and only then the file is deleted. Typer itself uses 2 for wrong usage.'],
    task: { k: 'mcq', q: 'The import stored 41 lines, and 2 could not be read. What should the program do?', opts: ['Report the 2 lines on stderr and end with code 1', 'Report the 2 lines on stdout and end with code 0', 'End with code 0, because most lines were stored', 'Show a traceback, so that the script stops'], ans: 0,
      why: { 1: 'Then the script deletes the file, and the two lines are gone.', 2: 'The same: “mostly” does not exist for a script.', 3: 'The code would be right, but a bad line is not a bug of the program.' },
      learn: [['b', 'signals-exit'], ['b', 'running-python']], hint: 'What happens to `bank.csv` in each case? And where should messages go if somebody redirects the output into a file?',
      answer: 'Code 1, and the messages on `stderr`. Results go to `stdout`, so that `spend export > december.csv` contains data only; everything meant for people who wait goes to `stderr`. Because an import can be repeated (soon), Maya corrects the two lines and runs it again.' } },
  { ph: 'The terminal', n: 'Foreign text', tag: 'PROBLEM', h: 'A note that colours the table',
    p: ['Rich draws the tables, and it reads `[red]…[/red]` in any text as a colour. Our notes come from people and from CSV files of a bank. A note like `[refund] shoes` loses a word on the screen, and the data is fine, which makes it a strange bug to hunt.',
      '`escape()` tells Rich to take the text as it is. It is the same family as SQL with an apostrophe and HTML with `<script>`: text from outside has to be wrapped for the language it is put into.'],
    code: { name: 'markup.py', lib: 'Rich', src: 'from rich.console import Console\nfrom rich.markup import escape\n\nconsole = Console()\nnote = "[refund] shoes [/b"\nconsole.print(note)\nconsole.print("[bold]" + "[red]shoes[/red]" + "[/bold]")\nconsole.print("[bold]" + escape("[red]shoes[/red]") + "[/bold]")', out: "shoes [/b\nshoes\n[red]shoes[/red]" },
    learn: [['b', 'typer-rich'], ['b', 'safe-input']] },
  { ph: 'The terminal', n: 'A session', h: 'The whole tool, by hand',
    p: ['Before the automatic tests we use it ourselves, mistakes included. Look at the numbers after `remove`: number 2 does not come back. And look at the last command: a wrong month is answered with an example of a right one.'],
    code: { run: ['spend add 450 food --day 2026-12-03', 'spend add 99 cofee --day 2026-12-04', 'spend edit 2 --category coffee --note "with Ravi"', 'spend list --month 2026-12', 'spend remove 2', 'spend add 120 coffee --day 2026-12-05', 'spend remove 2', 'spend report --month december'], out: "$ spend add 450 food --day 2026-12-03\n#1  2026-12-03  450.00  food\n$ spend add 99 cofee --day 2026-12-04\n#2  2026-12-04  99.00  cofee\n$ spend edit 2 --category coffee --note \"with Ravi\"\n#2  2026-12-04  99.00  coffee\n$ spend list --month 2026-12\n┌───┬────────────┬──────────┬───────────┬────────┐\n│ # │ day        │ category │ note      │ amount │\n├───┼────────────┼──────────┼───────────┼────────┤\n│ 1 │ 2026-12-03 │ food     │           │ 450.00 │\n│ 2 │ 2026-12-04 │ coffee   │ with Ravi │  99.00 │\n└───┴────────────┴──────────┴───────────┴────────┘\n$ spend remove 2\nremoved #2: 99.00 for coffee on 2026-12-04\n$ spend add 120 coffee --day 2026-12-05\n#3  2026-12-05  120.00  coffee\n$ spend remove 2\nspend: there is no expense number 2\n$ spend report --month december\nspend: not a month: 'december' (write it like 2026-12)" },
    c: ['tip', 'An error message answers three questions: what was wrong, which value, and how to write it correctly.'] },

  /* ---------- 7 CSV ---------- */
  { ph: 'The bank’s file', n: 'Reading CSV', h: 'Somebody else’s file',
    p: ['The bank offers a CSV export. Two details are typical: Excel puts an invisible mark (BOM) at the start of a UTF-8 file, and texts with a comma stand in quotes. `line.split(",")` breaks on the second one, and the first one turns the column `day` into `\\ufeffday`.',
      '`encoding="utf-8-sig"` removes the mark if it is there. `csv.DictReader` knows the quotes, and its `line_num` tells us later **where** something was wrong, also when a quoted text runs over two lines.'],
    code: { name: 'bank.py', src: 'import csv, pathlib\n\npath = pathlib.Path("bank.csv")\npath.write_text(\'day,amount,category,note\\n2026-12-03,"1,299.50",books,"Fluent, second edition"\\n\', encoding="utf-8-sig")\n\nline = path.read_text("utf-8").splitlines()[1]\nprint(len(line.split(",")), "parts with split")\nwith path.open(encoding="utf-8", newline="") as f:\n    print(ascii(csv.DictReader(f).fieldnames[0]))\nwith path.open(encoding="utf-8-sig", newline="") as f:\n    for row in csv.DictReader(f):\n        print(row)', out: "6 parts with split\n'\\ufeffday'\n{'day': '2026-12-03', 'amount': '1,299.50', 'category': 'books', 'note': 'Fluent, second edition'}" },
    learn: [['b', 'csv-excel'], ['b', 'unicode-encodings']] },
  { ph: 'The bank’s file', n: 'Bad lines', h: 'Line 4 is wrong. And the other 99?',
    p: ['A file of a hundred lines has one typo. Stopping there means: correct, start, next typo, correct, start. Skipping silently means wrong totals. So we read everything and return **both**: the good expenses, and a list of problems with line numbers.'],
    task: { k: 'code', q: 'Write `read_expenses(file)`. It returns `(good, problems)`. A problem looks like `line 4: not an amount: \'12o\' (…)`. If a needed column is missing, the whole file is refused with `BadInput`.',
      learn: [['b', 'csv-excel'], ['b', 'exceptions-deep']], hint: 'The `try` stands inside the loop, around one row. `_day`, `parse_amount` and `Expense` all raise `BadInput` with a good message already.',
      answer: 'We catch `BadInput` and nothing else: a `KeyError` or `AttributeError` here would be our bug. `row["amount"] or ""` is needed because `DictReader` fills short lines with `None`. All checks come from the model; this file adds only the line number.',
      code: { at: CSV, given: [ERR, MON, MOD], starter: hole(CSV, '    good, problems = [], []', '    return good, problems', '    good = [Expense(amount=parse_amount(row["amount"]), category=row["category"],\n                    day=_day(row["day"]), note=row["note"]) for row in reader]\n    return good, []'), solution: files[CSV],
        tests: `import io
from spend.csvio import read_expenses
from spend.errors import BadInput
good, problems = read_expenses(io.StringIO("day,amount,category,note\\n2026-12-01,120,coffee,\\n2026-12-02,12o,coffee,typo\\n2026-12-33,10,x,\\n2026-12-03,5\\n2026-12-04,30,Tea,ok\\n"))
same([(e.amount, e.category, e.note) for e in good], [(12000, "coffee", ""), (3000, "tea", "ok")], "the good lines")
same([p.split(":")[0] for p in problems], ["line 3", "line 4", "line 5"], "the numbers of the bad lines")
check("12o" in problems[0] and "2026-12-33" in problems[1], "the message names the value")
same(len(read_expenses(io.StringIO("day,amount,category\\n2026-12-01,1,a\\n"))[0]), 1, "the column note may be missing")
fails(BadInput, lambda: read_expenses(io.StringIO("date,sum\\n1,2\\n")), "a file with other columns")` } } },
  { ph: 'The bank’s file', n: 'Twice the same file', h: 'Maya runs the import again',
    p: ['She corrects the two bad lines and imports the **whole** file again. The 41 good lines are already stored. The file has no ids, only day, amount, category and note. And on 1 December she really did buy two coffees for 120.'],
    task: { k: 'text', q: 'How can the import recognise what is already there, without doubling the 41 lines **and** without losing the second coffee? Describe the rule in two or three sentences.',
      learn: [['b', 'collections-module'], ['b', 'hashing-problems'], ['b', 'celery-reliability']], hint: 'A set answers “is it there?”. Two equal coffees need the question “**how many** of these are there?”.',
      answer: 'Two expenses are “the same” if day, amount, category and note are equal. We **count** how many of each kind the store has. For each line of the file: if the count is above zero, this line is known, and the count goes down by one; otherwise it is new. With two coffees in the file and two stored, nothing is added; with two in the file and one stored, one is added. An operation that may run twice is called **idempotent**. The remaining gap: a third real coffee, entered by hand, hides one from a later file. Without an id from the bank nobody can know better.' } },
  { ph: 'The bank’s file', n: 'Counting the known', h: 'add_new: only what is missing',
    p: ['`Counter` from the standard library is a dictionary that counts. It gives 0 for a key it does not know, without storing it. We ask the store only for the days that occur in the file, not for the whole history.'],
    task: { k: 'code', q: 'Write the loop in `Ledger.add_new(expenses)`. It returns the newly stored expenses and the number of known ones. `_same(e)` gives the key for comparing.',
      learn: [['b', 'collections-module'], ['b', 'sets-frozensets']], hint: '`known = Counter(map(_same, …))` over what the store has between the first and the last day. `find` excludes the end, so add one day.',
      answer: 'The count goes down with each match, and that is what lets the second coffee through. The day check also applies to imported lines, and because it runs before `add_all`, one refused line means that nothing is stored. `add_all` itself is a single transaction.',
      code: { at: SER, given: [ERR, MOD, STO, REP], starter: hole(SER, '        days = [e.day for e in expenses]', 'len(expenses) - len(new)', '        return self._store.add_all(expenses), 0'), solution: files[SER],
        tests: `from datetime import date
from spend.errors import BadInput
from spend.model import Expense
from spend.service import Ledger
from spend.store import MemoryStore
def e(day, amount=12000, category="coffee", note=""):
    return Expense(amount=amount, category=category, day=date(2026, 12, day), note=note)
ledger = Ledger(MemoryStore(), today=lambda: date(2026, 12, 15))
file = [e(1), e(1), e(3, note="x")]
new, known = ledger.add_new(file)
same((len(new), known), (3, 0), "the first import: both coffees are new")
same(ledger.add_new(file), ([], 3), "the same file again adds nothing")
new, known = ledger.add_new([e(1), e(1), e(1), e(3)])
same((len(new), known), (2, 2), "a third coffee and an entry without the note are new")
same(ledger.add_new([]), ([], 0), "an empty file")
fails(BadInput, lambda: ledger.add_new([e(5), e(16)]), "a day in the future")
same(len(ledger.month()), 5, "and then nothing of that file is stored")` } } },
  { ph: 'The bank’s file', n: 'The import', h: 'Import, correct, import again',
    p: ['This is the finished command with a file that has one typo. The first run stores what it can and ends with code 1. Maya corrects the line; the second run adds exactly the missing one. The third shows that repeating is harmless.'],
    code: { run: ['spend import bank.csv', 'spend import bank_fixed.csv', 'spend import bank_fixed.csv', 'spend export --month 2026-12'], extra: { 'bank.csv': 'day,amount,category,note\n2026-12-01,120,coffee,\n2026-12-01,120,coffee,\n2026-12-02,12o,coffee,typo\n2026-12-03,"1,299.50",books,"Fluent, second edition"\n', 'bank_fixed.csv': 'day,amount,category,note\n2026-12-01,120,coffee,\n2026-12-01,120,coffee,\n2026-12-02,120,coffee,typo\n2026-12-03,"1,299.50",books,"Fluent, second edition"\n' }, out: "$ spend import bank.csv\n3 new, 0 already there, 1 not readable\n  line 4: not an amount: '12o' (write it like 450 or 1,299.50)\n$ spend import bank_fixed.csv\n1 new, 3 already there, 0 not readable\n$ spend import bank_fixed.csv\n0 new, 4 already there, 0 not readable\n$ spend export --month 2026-12\nday,amount,category,note\n2026-12-01,120.00,coffee,\n2026-12-01,120.00,coffee,\n2026-12-02,120.00,coffee,typo\n2026-12-03,1299.50,books,\"Fluent, second edition\"" },
    c: ['key', 'Make operations repeatable. “Just run it again” is the best error handling there is.'], learn: [['b', 'pipeline-design']] },

  /* ---------- 8 tests ---------- */
  { ph: 'Tests', n: 'One test, two stores', h: 'The contract, checked twice',
    p: ['The rules are tested with `MemoryStore`, and Maya uses `SqliteStore`. That is only honest if both keep the same promises. So the fixture `store` has two parameters, and pytest runs each test that asks for it once per store.',
      'The fixture uses `yield`: what comes after it is the cleaning up, here the end of the `with` block that closes the file. `tmp_path` is a fresh folder for each test, so no test ever touches your own data.'],
    code: { file: 'tests/conftest.py', norun: true }, learn: [['b', 'pytest-fixtures'], ['b', 'parametrize-marks'], ['b', 'integration-testing']], m: ['everything', 'SQLite', '41', '9'] },
  { ph: 'Tests', n: 'Where it runs', h: 'The test passed in memory and failed in SQLite',
    p: ['A new test stores two expenses of the same day and expects them in the order of their ids. It passes with `MemoryStore`. With `SqliteStore` somebody had written `ORDER BY day` and nothing else, and the test passes there too. Today.'],
    task: { k: 'mcq', q: 'Why can this missing `, id` stay unnoticed for a long time?', opts: ['SQL promises no order among equal days, but it often happens to fit', 'SQLite always sorts by id as well, so the line is not needed', 'pytest sorts lists before it compares them', 'The test does not run for SQLite without a marker'], ans: 0,
      why: { 1: 'It is not promised. Another index or another plan changes it.', 2: '`==` compares lists with their order.', 3: 'The parameter of the fixture makes it run for both.' },
      learn: [['b', 'integration-testing'], ['h', 'sql', 'btree-indexes']], hint: 'What exactly does `ORDER BY day` say about two rows with the same day?',
      answer: 'Nothing. SQLite may return equal days in any order, and with a small table it is usually the order of insertion. A new index or an update of SQLite changes that, and a report jumps around. A test can only show that an order came out, not that it was promised, so this one is caught by **reading**: each `ORDER BY` that people rely on needs a unique last column.' } },
  { ph: 'Tests', n: 'Test the test', h: 'Would your test notice?',
    p: ['A test that never failed has proved nothing yet. One way to check it: break the code on purpose and see whether the test complains. Tools such as mutmut do this automatically; here you do it by hand for `parse_amount`.'],
    task: { k: 'code', q: 'Write `is_correct(parse_amount)`. It calls the function with examples of your choice and returns `True` only if all results are right. The hidden tests pass the real function and **five broken ones**; you have to reject all five.',
      learn: [['b', 'coverage-mutation'], ['b', 'tdd-test-design']], hint: 'Think of borders instead of ordinary values: one decimal, a separator, `0.29`, zero, text after the number, and whether a wrong input really **raises**.',
      answer: 'Each example is there for one mistake: `12.5` for the missing zero, `0.29` for a detour over `float` (`0.29 * 100` is 28.999999999999996), `1,299.50` for the separator, `0` for the limit, `12x` for `match` instead of `fullmatch`. Ordinary values like 450 catch none of the five.',
      code: { at: 'checker.py', given: [ERR, MON], starter: `from spend.errors import BadInput


def is_correct(parse_amount):
    return parse_amount("450") == 45000
`, solution: `from spend.errors import BadInput

GOOD = {"450": 45000, "12.5": 1250, "0.29": 29, "1,299.50": 129950, "0.05": 5}
BAD = ["0", "", "12x", "-5", "1.234"]


def is_correct(parse_amount):
    try:
        if any(parse_amount(text) != paise for text, paise in GOOD.items()):
            return False
    except Exception:
        return False
    for text in BAD:
        try:
            parse_amount(text)
        except BadInput:
            continue
        except Exception:
            return False
        return False
    return True
`,
        tests: `import re
from spend.errors import BadInput
from spend.money import parse_amount
from checker import is_correct
same(is_correct(parse_amount), True, "the real function is accepted")
def via_float(t):
    parse_amount(t)
    return int(float(t.replace(",", "")) * 100)
def no_padding(t):
    parse_amount(t)
    a, _, b = t.strip().replace(",", "").partition(".")
    return int(a) * 100 + int(b or 0)
def no_separator(t):
    if "," in t:
        raise BadInput(t)
    return parse_amount(t)
def zero_is_fine(t):
    return 0 if t == "0" else parse_amount(t)
def rest_is_ignored(t):
    m = re.match(r"[0-9][0-9,]*(\\.[0-9]{1,2})?", t)
    if not m:
        raise BadInput(t)
    return parse_amount(m[0])
for broken in (via_float, no_padding, no_separator, zero_is_fine, rest_is_ignored):
    same(is_correct(broken), False, f"the broken version {broken.__name__} is rejected")` } } },
  { ph: 'Tests', n: 'All green', h: 'The whole suite in under two seconds',
    p: ['41 tests: the amounts with their borders, both stores against one contract, the rules with a fixed day, an old file that is brought up to date, and the commands through Typer’s `CliRunner`, which calls the app without starting a new process.',
      'Look at the proportions. Most tests check small functions and need no file. A few go through the terminal and check only what happens there: words to values, output, exit code.'],
    code: { run: ['pytest -q', 'pytest -q -k sqlite --collect-only'], out: "$ pytest -q\n.........................................                              [100%]\n41 passed in …s\n$ pytest -q -k sqlite --collect-only\ntests/test_store.py::test_gives_ids_and_finds_in_order[sqlite]\ntests/test_store.py::test_update_and_remove[sqlite]\ntests/test_store.py::test_an_id_is_never_used_again[sqlite]\ntests/test_store.py::test_all_or_nothing[sqlite]\ntests/test_store.py::test_budgets_are_replaced[sqlite]\n\n5/41 tests collected (36 deselected) in …s" }, learn: [['b', 'testing-deep'], ['b', 'test-speed-ci']] },

  /* ---------- 9 shipping ---------- */
  { ph: 'Shipping', n: 'Where data lives', h: 'The data does not belong in the current folder',
    p: ['A first version opened `spend.db` in the folder where Maya happened to be. On Monday all expenses were gone: she had started it somewhere else. Each system has a place for the data of programs, and a variable lets tests and experts choose another.'],
    task: { k: 'code', q: 'Write `data_file(env, platform, home)`. `SPEND_DB` wins if it is set and not empty. Otherwise: `win32` uses `LOCALAPPDATA` (default `home/AppData/Local`), `darwin` uses `home/Library/Application Support`, all others `XDG_DATA_HOME` (default `home/.local/share`); then `spend/spend.db` below it.',
      learn: [['b', 'pathlib-shutil'], ['b', 'argparse-config']], hint: '`env.get("LOCALAPPDATA") or home / "AppData" / "Local"`: with `or`, a variable that is set but empty counts as missing.',
      answer: 'The function gets the environment, the platform and the home folder as **arguments**. So it can be tested for three systems on one machine, without patching `os.environ` or `sys.platform`; only `cli._path()` reads the real ones. The package `platformdirs` does the same with more special cases.',
      code: { at: CFG, given: [ERR], starter: hole(CFG, '    if env.get("SPEND_DB")', '"spend.db"', '    return Path("spend.db")'), solution: files[CFG],
        tests: `from pathlib import Path
from spend.config import data_file
home = Path("/home/maya")
same(data_file({"SPEND_DB": "x/my.db"}, "linux", home), Path("x/my.db"), "SPEND_DB wins")
same(data_file({}, "linux", home), home / ".local/share/spend/spend.db", "Linux")
same(data_file({"XDG_DATA_HOME": "/data"}, "linux", home), Path("/data/spend/spend.db"), "Linux with XDG_DATA_HOME")
same(data_file({}, "darwin", home), home / "Library/Application Support/spend/spend.db", "macOS")
same(data_file({"LOCALAPPDATA": "/local"}, "win32", home), Path("/local/spend/spend.db"), "Windows")
same(data_file({"SPEND_DB": "", "LOCALAPPDATA": ""}, "win32", home), home / "AppData/Local/spend/spend.db", "empty variables count as missing")` } } },
  { ph: 'Shipping', n: 'Building', h: 'From the folder to a file that installs',
    p: ['`uv sync` creates the environment from `uv.lock`, `uv run` starts something in it. `uv build` makes two files: the **sdist** (sources) and the **wheel**, a zip that only has to be unpacked. `uv tool install` puts the command into an environment of its own, so it cannot quarrel with other tools.',
      'These commands are shown, not run here: this course installs and downloads nothing. On your machine they need uv and, for the first `sync`, the internet.'],
    code: { title: 'SHELL', name: 'on your machine', norun: true, src: 'uv sync                                   # environment + uv.lock\nuv run pytest\nuv run spend --help\n\nuv build                                  # writes dist/spend-1.0.0.tar.gz and dist/spend-1.0.0-py3-none-any.whl\nuv tool install ./dist/spend-1.0.0-py3-none-any.whl\nspend where\n\nuv publish                                # only if the whole world should have it' },
    learn: [['b', 'uv-workflow'], ['b', 'wheels-build-backends'], ['b', 'publishing-versioning']], c: ['warn', 'Test the wheel in an empty environment once before you publish. It is the only test that sees a file you forgot to package.'] },
  { ph: 'Shipping', n: 'Range and lock', h: 'typer>=0.24, or exactly one version?',
    p: ['`pyproject.toml` says `typer>=0.24`. `uv.lock` names one exact version of Typer and of everything below it, with checksums. Both are in the repository, and they speak to different readers.'],
    task: { k: 'mcq', q: 'Somebody runs `uv tool install spend` from PyPI. What decides which Typer they get?', opts: ['The range in the package; the lock file does not travel with it', 'The lock file, because it is more exact than the range', 'Both have to agree, otherwise the installation fails', 'The version that was installed on the developer’s machine'], ans: 0,
      why: { 1: 'The lock file stays in the repository. It is not part of the wheel.', 2: 'The installer never sees the lock.', 3: 'It knows nothing about that machine.' },
      learn: [['b', 'dependency-resolution'], ['b', 'uv-workflow']], hint: 'Which of the two files ends up as metadata in the wheel?',
      answer: 'The range. That is why it has to be honest: `>=0.24` claims that later versions work as well. The lock file makes **your** machine, the CI and your colleagues identical. An application that you deploy yourself (the Task API, the next project) is installed from the lock file; a published package is not.' } },
  { ph: 'Shipping', n: 'The release', h: 'What happens between “done” and “published”?',
    p: ['A release is a small assembly line. Its order follows one rule: what cannot be taken back comes last. On PyPI a version number can be used only once, even if you delete the file.'],
    task: { k: 'order', q: 'Bring the steps of a release into a safe order.', items: ['Linter and tests run on every supported Python', 'Raise the version and write the changelog', 'Build sdist and wheel', 'Install the wheel in an empty environment and run spend --help', 'Publish to PyPI'],
      learn: [['b', 'publishing-versioning'], ['b', 'github-actions-python'], ['b', 'supply-chain-python']], hint: 'The version is baked into the wheel. And which step cannot be repeated?',
      answer: 'Check, version, build, try the built file, publish. The fourth step is the one that is usually missing. In a CI job `uv publish` can use “trusted publishing”: PyPI trusts the workflow of this repository, and no password is stored anywhere.' } },
  { ph: 'Shipping', n: 'A question from a friend', h: '“Why so many files for such a small tool?”',
    p: ['Ravi looks at the repository. “I do this in one file with 80 lines: read the arguments, run the SQL, print.” He is not wrong: his version would work this afternoon.'],
    task: { k: 'text', q: 'Answer as you would in an interview: what did the layers buy us **in this project**? Name two or three concrete places, and say when Ravi would be right.',
      learn: [['b', 'layered-hexagonal'], ['b', 'solid-lld'], ['b', 'career-portfolio-python']], hint: 'Go back through the steps: where did a test need no terminal? Where was a rule used from two sides? What was swapped without touching the rest?',
      answer: 'Concrete places: (1) the same checks serve the terminal, the CSV import and the database, because they live in `Expense` and `money.py`; (2) the rules are tested with a fixed day and a store in memory, without a single file; (3) the import could use `find` and `add_all` and became repeatable without any new SQL. The price is real: about ten files, and a new field passes through four of them. Ravi is right for a script that one person runs for a week. The line is crossed when other people’s data is in it, or when you are afraid to change it.' } },
  { ph: 'Shipping', n: 'What you built', tag: 'RECAP', h: 'A small program with everything a big one needs',
    p: ['You have a tool that understands its input, keeps its data through crashes and updates, says what is wrong in one line, is tested in under two seconds, and installs with one command. None of the decisions was special to expenses.',
      'In the next project the same inner layers get a new outside. The **Task API** has many users at the same time, so the store becomes asynchronous, the schema is managed by Alembic, and every request has to prove who is asking.'],
    table: [['Decision', 'Reason'], ['Amounts are int paise', 'exact sums in Python and SQL'], ['Checks in the constructor', 'no wrong object can exist'], ['Half-open months', 'no gap, no overlap'], ['`user_version` and a list of steps', 'old files survive updates'], ['Store and clock are passed in', 'fast tests without tricks'], ['Import counts what is known', 'running it twice is harmless'], ['Exit code 1 and stderr', 'scripts can rely on it']],
    c: ['key', 'Check at the door, keep the rules in the middle, and make every operation safe to repeat.'], m: ['+everything', '+SQLite', '+41', '+9'] },
];

export default {
  min: 300, ref: 'Typer · sqlite3 · pytest · uv', lib: 'Typer and pytest', env: { SPEND_DB: 'data/spend.db' }, commands: {},
  brief: 'Maya notes her expenses on the phone: “coffee 120”, “Lunch 450 (team)”, “food 1.299,50??”. Every month it takes an hour to turn that into totals, and the result is never quite right. She wants to type `spend add 450 food` and ask `spend report`. Her bank also offers a CSV file. You build the tool from an empty folder to a package that she can install, and it has to keep her data safe through typing mistakes, crashes and updates.',
  met: ['Finished', 'Kept in', 'Tests', 'Commands'],
  files, steps,
};
