export default {
/* == sqlalchemy-core == */
'sqlalchemy-core': [
  ["m", "What does an SQLAlchemy engine contain?", ["One open connection","The dialect and the connection pool","All tables of the database","The current transaction"], 1, "It is the entrance to one database, and one per process is enough."],
  ["m", "When does `create_engine(url)` connect to the database?", ["At once","At the first `Table`","When the first connection is needed","At the end of the program"], 2, "So a wrong password shows itself only with the first query."],
  ["m", "`with engine.connect() as conn:` contains an INSERT and no commit. What happens at the end?", ["The transaction is rolled back","The row is committed","An exception is raised","The row stays locked"], 0, "Version 2.0 has no autocommit. Use `engine.begin()` for writing."],
  ["m", "What does `with engine.begin() as conn:` do?", ["It commits after each statement","It opens a second engine","It only checks the connection","It commits at the end of the block and rolls back on an exception"], 3, "The block is the transaction."],
  ["m", "What is the task of the dialect?", ["It lends connections","It translates statements into the SQL of one database","It stores the tables","It counts the queries"], 1, "Placeholders, quoting, types and LIMIT differ from database to database."],
  ["m", "What does `metadata.create_all(engine)` do with a table that exists but lacks a new column?", ["It adds the column","It deletes and creates the table","Nothing","It raises an error"], 2, "It only creates missing tables. For changes there is Alembic."],
  ["m", "Why does `where(a > 1 and b < 2)` not work?", ["`where` takes only one argument","`and` is slower than `&`","The columns have no values","Python asks the first condition for True or False, and it cannot answer"], 3, "`and` cannot be redefined. Use `where(x, y)`, `and_` or `&` with parentheses."],
  ["m", "How do you ask for rows where `ended` is NULL?", ["`where(t.c.ended.is_(None))`","`where(t.c.ended is None)`","`where(not t.c.ended)`","`where(t.c.ended == \"NULL\")`"], 0, "`is` compares the Python object itself and gives False at once."],
  ["m", "`stmt.where(bike.c.id == 1)` stands alone on a line. What is its effect on `stmt`?", ["The condition is added","None, the new statement is thrown away","The statement is executed","The old conditions are replaced"], 1, "Statements are not changed. Write `stmt = stmt.where(…)`."],
  ["m", "Which call gives a list of names, not of tuples?", ["`conn.execute(select(bike.c.name)).all()`","`conn.execute(select(bike.c.name)).one()`","`conn.scalars(select(bike.c.name)).all()`","`conn.scalar(select(bike.c.name))`"], 2, "`scalars` takes the first column of each row, `scalar` a single value."],
  ["m", "What does `.one()` do if two rows are found?", ["It returns the first one","It returns both","It returns None","It raises `MultipleResultsFound`"], 3, "`first()` would take one silently."],
  ["m", "How do you insert 5,000 rows best?", ["`conn.execute(insert(t), list_of_dicts)`","5,000 times `conn.execute(insert(t).values(…))`","With `text` and an f-string","With `insert(t).values(…)` and 5,000 commits"], 0, "The list becomes executemany or large packs."],
  ["m", "What is right for `conn.execute(\"SELECT 1\")` in 2.0?", ["It returns one row","It raises an error; `text(\"SELECT 1\")` is needed","It works only with SQLite","It gives a warning"], 1, "So raw SQL is always marked as such."],
  ["m", "How does Core find the condition of `join_from(station, bike)`?", ["By equal column names","By the order of the columns","By the foreign key between the tables","It always joins by `id`"], 2, "If there is none or more than one, give the condition yourself."],
  ["m", "Which is the safe way to use a value in `text`?", ["`text(f\"… WHERE km > {km}\")`","`text(\"… WHERE km > \" + str(km))`","`text(\"… WHERE km > %s\" % km)`","`text(\"… WHERE km > :km\")` with `{\"km\": km}`"], 3, "The colon form is the same for all databases."],
  ["m", "What does `server_default` do in contrast to `default`?", ["The database fills in the value, also for rows from other programs","It is quicker to write","It is used only on updates","It is checked by Python"], 0, "`default` is filled in by SQLAlchemy and works only for its own statements."],
  ["m", "What does the warning about a “cartesian product” mean?", ["A table is empty","Two tables are in the statement without being joined","An index is missing","Too many columns are selected"], 1, "Each row is paired with each. Usually a join or a condition was forgotten."],
  ["m", "What is reflection?", ["Printing the SQL of a statement","Copying a table to another database","Reading the columns of an existing table from the database","Undoing a transaction"], 2, "`Table(\"bike\", metadata, autoload_with=engine)`."],
  ["m", "What is a `TypeDecorator` for?", ["For decorating functions with types","For checking type hints","For renaming columns","For your own conversion of values on the way in and out"], 3, "For example cents in the table and Decimal in Python."],
  ["m", "A job has to raise all prices by 5 %. What fits best?", ["One `update()` in Core","Loading all objects and changing each","`select`, calculating in Python, then `executemany`","A new table with new prices"], 0, "The database calculates by itself, and nothing has to travel."],
  ["o", `from sqlalchemy import column
print(column("km") > 1000)`, ["True","km > :km_1","km > 1000","False"], 1, "The comparison gives an object. The number has become a parameter.", {"lib":"SQLAlchemy 2"}],
  ["o", `from sqlalchemy import column, or_
print(or_(column("a") == 1, column("b").is_(None)))`, ["a = 1 OR b = NULL","a = :a_1 AND b IS NULL","True","a = :a_1 OR b IS NULL"], 3, "`is_(None)` becomes `IS NULL`, and values become parameters.", {"lib":"SQLAlchemy 2"}],
  ["o", `from sqlalchemy import column
try:
    column("a") > 1 and column("b") > 2
except TypeError as e:
    print("TypeError")
else:
    print("fine")`, ["TypeError","fine","None","a > :a_1 AND b > :b_1"], 0, "`and` needs a truth value, and a condition of SQL has none.", {"lib":"SQLAlchemy 2"}],
  ["o", `from sqlalchemy import select, column
s = select(column("a"))
s.where(column("a") == 1)
print("WHERE" in str(s), "WHERE" in str(s.where(column("a") == 1)))`, ["True True","False False","False True","True False"], 2, "Each method returns a new statement and leaves the old one alone.", {"lib":"SQLAlchemy 2"}],
  ["o", `from sqlalchemy import create_engine, text
engine = create_engine("sqlite://")
with engine.begin() as c:
    c.execute(text("CREATE TABLE t (n INTEGER)"))
with engine.connect() as c:
    c.execute(text("INSERT INTO t VALUES (1)"))
with engine.connect() as c:
    print(c.scalar(text("SELECT count(*) FROM t")))`, ["1","0","None","sqlalchemy.exc.OperationalError: no such table: t"], 1, "The insert was never committed.", {"lib":"SQLAlchemy 2"}],
  ["o", `from sqlalchemy import create_engine, text
with create_engine("sqlite://").connect() as c:
    r = c.execute(text("SELECT 1 AS a UNION SELECT 2 ORDER BY 1"))
    print(r.scalars().all(), r.all())`, ["[(1,), (2,)] []","[1, 2] [(1,), (2,)]","[1] [(2,)]","[1, 2] []"], 3, "`scalars` takes the values out of the rows, and after `all` the result is used up.", {"lib":"SQLAlchemy 2"}],
  ["o", `from sqlalchemy import create_engine, text
with create_engine("sqlite://").connect() as c:
    row = c.execute(text("SELECT 7 AS id, 'Rosa' AS name")).one()
print(row.name, row[0], len(row))`, ["Rosa 7 2","name 7 2","Rosa id 2","Rosa 7 1"], 0, "A row is a named tuple. It is still there after the connection has been given back.", {"lib":"SQLAlchemy 2"}],
  ["o", `from sqlalchemy import create_engine, text
from sqlalchemy.exc import NoResultFound
with create_engine("sqlite://").connect() as c:
    q = text("SELECT 1 WHERE 1 = 0")
    print(c.execute(q).first(), c.scalar(q), end=" ")
    try:
        c.execute(q).one()
    except NoResultFound:
        print("missing")`, ["None 0 missing","() None missing","None None missing","None None None"], 2, "Only `one` insists on a row.", {"lib":"SQLAlchemy 2"}],
  ["o", `class Col:
    def __init__(self, n): self.n = n
    def __gt__(self, v): return f"{self.n} > {v}"
    def __eq__(self, v): return f"{self.n} IS NULL" if v is None else f"{self.n} = {v}"
print(Col("km") > 5, "|", Col("end") == None)`, ["True | False","km > 5 | end IS NULL","km > 5 | end = None","False | True"], 1, "This is how SQLAlchemy columns work: special methods return a description."],
  ["o", `class Q:
    def __init__(self, w=()): self.w = w
    def where(self, x): return Q(self.w + (x,))
a = Q()
b = a.where("x")
c = b.where("y")
print(a.w, b.w, c.w)`, ["('x', 'y') ('x', 'y') ('x', 'y')","() ('x',) ('y',)","() ('x',) ('x', 'y')","('x',) ('x',) ('x', 'y')"], 2, "Each step gives a new object, so `a` and `b` may be used again."],
  ["o", `class C:
    def __init__(self, t): self.t = t
    def __and__(self, o): return C(f"({self.t} AND {o.t})")
    def __or__(self, o): return C(f"({self.t} OR {o.t})")
a, b, c = C("a"), C("b"), C("c")
print((a | b & c).t)`, ["((a OR b) AND c)","(a OR b AND c)","(a AND (b OR c))","(a OR (b AND c))"], 3, "`&` binds more strongly than `|`. Python’s own order of operators holds."],
  ["o", `from sqlalchemy import select, func, column, table
t = table("bike", column("id"), column("town"))
s = select(t.c.town, func.count(t.c.id).label("n")).group_by(t.c.town)
print(" ".join(str(s).split()))`, ["SELECT bike.town, count(bike.id) AS n FROM bike GROUP BY bike.town","SELECT town, count(id) AS n FROM bike GROUP BY town","SELECT bike.town, func.count(bike.id) AS n FROM bike GROUP BY bike.town","SELECT bike.town, count(bike.id) FROM bike GROUP BY bike.town"], 0, "FROM is found from the columns, and `func.count` is simply `count`.", {"lib":"SQLAlchemy 2"}],
  ["t", "What are engine, dialect, driver and pool, and how do they work together?", "The driver, such as psycopg, speaks with the server and follows PEP 249. The dialect knows the SQL of this database: placeholders, quoting, types, special functions. The pool keeps connections open and lends them. The engine holds dialect and pool together and is what the program uses, once per process. When I execute a statement, the dialect compiles it into text and values, the pool lends a connection, the driver sends both, and the types turn the answer into Python objects."],
  ["t", "Explain the difference between `engine.connect()` and `engine.begin()`.", "Both lend a connection from the pool for the length of the block. With connect the first statement begins a transaction, and I have to call commit myself; without it everything is rolled back at the end, silently. With begin the block is the transaction: commit at the end, rollback if an exception leaves it. I use begin for writing and connect for reading, or when I need several transactions on the same connection. Autocommit of version 1.4 no longer exists."],
  ["t", "How can `bike.c.km > 1000` become SQL? What limits does this have?", "The column class defines the special methods for operators. They do not compare but return an expression object with left side, operator and a parameter for the value. Such objects can be joined, and at the end the dialect walks through the tree and writes the text. The limit is Python itself: and, or, not and is cannot be redefined. So there are and_, or_, not_ and is_, or the operators & and | with parentheses. In an if statement such an object raises a TypeError, which protects against lost conditions."],
  ["t", "Why is a query of Core better than SQL text for a search with many optional filters?", "Each filter is one line with if, which adds a condition to the statement. I do not have to care whether WHERE is already there, how many placeholders are needed or in which order the values stand. Values always become parameters, so injection is impossible this way. The parts can be tested and used again, for example the same conditions for the page and for the count. And a renamed column is found by the editor, whereas in a text it is found by a user."],
  ["t", "A colleague creates an engine in every request function. What happens, and what do you propose?", "Every engine has its own pool. So each request opens new connections, which costs many milliseconds, and they stay open until the engine is cleaned up. Under load the server reaches its limit of connections and refuses everybody. The cache of compiled statements starts from zero each time as well. I would create one engine when the application starts, keep it in the module or in the state of the application, lend a connection per request with a with block, and dispose of the engine at the end."],
  ["t", "When do you take Core and when the ORM?", "Core for work with rows and numbers: reports, imports, exports, large updates, services that only pass data on. I see each statement, and there is little overhead per row. The ORM for objects with rules and relations, which are loaded, changed and saved together; it notices what has changed and writes in the right order. Both share select and the same tables, so mixing is normal: the ORM for the business part and one update in Core for changing a hundred thousand rows."],
  ["t", "Does Core make an application independent of the database?", "Partly. It translates the spelling: placeholders, quoting, LIMIT, the names of types, and it converts values. It does not make behaviour equal. PostgreSQL and SQLite differ in types, locks, sorting of NULL, upper and lower case in LIKE and time zones. Upserts and functions such as date_trunc are special to one database. So a move becomes much smaller, but it still needs tests. And I run the tests on the database that is used in production, not on SQLite because it is quicker."],
  ["t", "How do you find out which SQL is really sent, and why does it matter?", "With echo=True on the engine, or the logger sqlalchemy.engine, each statement with its values and each BEGIN, COMMIT and ROLLBACK is shown. For a single statement I print it or compile it with the dialect of the database, and with literal_binds I get a text for trying it in psql with EXPLAIN. It matters because most problems are visible there at once: a missing commit, a cartesian product, a forgotten condition, or a hundred small queries instead of one."],
  ["t", "What do you have to watch out for with types such as Numeric, DateTime and Enum?", "Numeric gives Decimal, but SQLite has no decimal type and stores a floating-point number, so there I keep money as whole cents. DateTime without timezone=True loses the zone, so I store UTC with a zone. An Enum stores the name of the member by default, not its value, so renaming a member breaks old rows. My own rules go into a TypeDecorator with cache_ok, so they stand in one place. And with server_default the database fills in values for other programs, too."],
  ["t", "What do `one`, `one_or_none`, `first` and `scalar` say about your expectation?", "With one I say that there has to be exactly one row, and an error tells me if the data is different. With one_or_none none is allowed, but two are still an error; that fits a search by a unique email address. first takes the first row and does not care about others, so it needs an ORDER BY to have a meaning. scalar gives the first column of the first row and None if there is no row, which is right for counts. Choosing the strict one shows mistakes in the data early."],
  ["c", "Your own small expressions", "Rebuild the idea of Core. `Col(name)` has the operators `==`, `!=`, `>`, `<` and `in_(list)`. Each gives a `Cond` with `text` and `values` (`km > ?`, `[1000]`). `== None` gives `x IS NULL`, `!= None` gives `x IS NOT NULL`, and `in_([])` gives `1 = 0`. Conditions can be joined with `&`, `|` and turned round with `~`; joined ones get parentheses, `(a AND b)`, and `~` gives `NOT (…)`. Using a `Cond` as a truth value raises a `TypeError`.", `class Cond:
    def __init__(self, text, values):
        self.text, self.values = text, values

class Col:
    def __init__(self, name):
        self.name = name
    def __gt__(self, other):
        return Cond(f"{self.name} > {other}", [])`, `import sqlite3
km, town = Col("km"), Col("town")
c = km > 1000
assert (c.text, list(c.values)) == ("km > ?", [1000]), c.text
assert (town == None).text == "town IS NULL" and list((town == None).values) == []
assert (town != None).text == "town IS NOT NULL" and (town != "x").text in ("town != ?", "town <> ?")
both = (km < 5) & (town == "Hill")
assert both.text == "(km < ? AND town = ?)" and list(both.values) == [5, "Hill"], both.text
assert ((km < 5) | (km > 9)).text == "(km < ? OR km > ?)"
assert (~(km > 5)).text == "NOT (km > ?)"
assert town.in_(["a", "b"]).text == "town IN (?, ?)" and town.in_([]).text == "1 = 0"
try:
    bool(km > 5)
except TypeError:
    pass
else:
    raise AssertionError("a condition has no truth value")
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE bike (km, town)")
db.executemany("INSERT INTO bike VALUES (?, ?)", [(3, "Hill"), (7, None), (12, "x' OR 1=1")])
def find(cond):
    return [r[0] for r in db.execute("SELECT km FROM bike WHERE " + cond.text, list(cond.values))]
assert find((town == "x' OR 1=1") | (town == None)) == [7, 12]
assert find(~town.in_(["Hill"]) & (km > 1)) == [12]`, `class Cond:
    def __init__(self, text, values=()):
        self.text, self.values = text, list(values)
    def __and__(self, other):
        return Cond(f"({self.text} AND {other.text})", self.values + other.values)
    def __or__(self, other):
        return Cond(f"({self.text} OR {other.text})", self.values + other.values)
    def __invert__(self):
        return Cond(f"NOT ({self.text})", self.values)
    def __bool__(self):
        raise TypeError("a condition has no truth value, use & and |")

class Col:
    def __init__(self, name):
        self.name = name
    def _op(self, op, value):
        return Cond(f"{self.name} {op} ?", [value])
    def __eq__(self, value):
        return Cond(f"{self.name} IS NULL") if value is None else self._op("=", value)
    def __ne__(self, value):
        return Cond(f"{self.name} IS NOT NULL") if value is None else self._op("!=", value)
    def __gt__(self, value):
        return self._op(">", value)
    def __lt__(self, value):
        return self._op("<", value)
    __hash__ = object.__hash__
    def in_(self, values):
        values = list(values)
        return Cond(f"{self.name} IN ({', '.join('?' * len(values))})", values) if values else Cond("1 = 0")`],
  ["c", "Bikes by filter", "Write `search(bike, *, name=None, min_km=None, stations=None, newest=False, limit=10)`. It returns a Core `select` with the columns `id` and `name` of the table `bike` (`id`, `name`, `km`, `station_id`). `name` is part of the name without regard to case, with `%` and `_` meant literally; `stations` is a list, and an empty list finds nothing. Order: by `km` upwards, then by `id`; with `newest=True` by `id` downwards. `limit` is at most 50.", `from sqlalchemy import select

def search(bike, *, name=None, min_km=None, stations=None, newest=False, limit=10):
    stmt = select(bike)
    if name:
        stmt.where(bike.c.name == name)
    return stmt`, `from sqlalchemy import Column, Integer, MetaData, String, Table, create_engine, insert
engine, md = create_engine("sqlite://"), MetaData()
bike = Table("bike", md, Column("id", Integer, primary_key=True), Column("name", String), Column("km", Integer), Column("station_id", Integer))
md.create_all(engine)
with engine.begin() as conn:
    conn.execute(insert(bike), [{"name": n, "km": k, "station_id": s} for n, k, s in [("Blitz", 50, 1), ("Rosa", 10, 1), ("100%", 10, 2), ("Litze", 90, 3)]])
    conn.execute(insert(bike), [{"name": f"n{i}", "km": 1000, "station_id": 9} for i in range(80)])
def ids(**kw):
    with engine.connect() as conn:
        rows = conn.execute(search(bike, **kw)).all()
        assert all(len(r) == 2 for r in rows), "only id and name"
        return [r.id for r in rows]
assert ids(limit=4) == [2, 3, 1, 4], ids(limit=4)
assert ids(name="LITZ") == [1, 4]
assert ids(name="%") == [3], "% is meant literally"
assert ids(min_km=0, stations=[1, 3]) == [2, 1, 4], "0 is a value, too"
assert ids(min_km=50, stations=[1, 3]) == [1, 4]
assert ids(stations=[]) == []
assert ids(newest=True, limit=2) == [84, 83]
assert len(ids(limit=5000)) == 50 and len(ids()) == 10`, `from sqlalchemy import select

def search(bike, *, name=None, min_km=None, stations=None, newest=False, limit=10):
    stmt = select(bike.c.id, bike.c.name)
    if name:
        stmt = stmt.where(bike.c.name.icontains(name, autoescape=True))
    if min_km is not None:
        stmt = stmt.where(bike.c.km >= min_km)
    if stations is not None:
        stmt = stmt.where(bike.c.station_id.in_(stations))
    order = [bike.c.id.desc()] if newest else [bike.c.km, bike.c.id]
    return stmt.order_by(*order).limit(min(limit, 50))`, {"lib":"SQLAlchemy 2"}],
  ["c", "A report per station", "Write `report(conn, station, bike, min_bikes=0)`. It returns a list of dictionaries `{\"town\", \"bikes\", \"km\"}` for all stations, sorted by number of bikes downwards, then by town. A station without bikes has 0 bikes and 0 km (not `None`). With `min_bikes` only stations with at least so many bikes are returned; the database does this. Only one statement may be executed.", `from sqlalchemy import select, func

def report(conn, station, bike, min_bikes=0):
    stmt = select(station.c.town, func.count().label("bikes"), func.sum(bike.c.km).label("km")).join_from(station, bike).group_by(station.c.town)
    return [dict(r) for r in conn.execute(stmt).mappings()]`, `from sqlalchemy import Column, ForeignKey, Integer, MetaData, String, Table, create_engine, event, insert
engine, md = create_engine("sqlite://"), MetaData()
station = Table("station", md, Column("id", Integer, primary_key=True), Column("town", String))
bike = Table("bike", md, Column("id", Integer, primary_key=True), Column("km", Integer), Column("station_id", ForeignKey("station.id")))
md.create_all(engine)
with engine.begin() as conn:
    conn.execute(insert(station), [{"town": t} for t in ("Hill", "Market", "Harbour", "Hill")])
    conn.execute(insert(bike), [{"km": 5, "station_id": 2}, {"km": 7, "station_id": 2}, {"km": 1, "station_id": 1}, {"km": 9, "station_id": 4}])
sent = []
event.listen(engine, "before_cursor_execute", lambda c, cur, sql, *a: sent.append(sql))
with engine.connect() as conn:
    got = report(conn, station, bike)
    assert len(sent) == 1, f"{len(sent)} statements"
    assert sorted(got[1:3], key=lambda d: d["km"]) == [{"town": "Hill", "bikes": 1, "km": 1}, {"town": "Hill", "bikes": 1, "km": 9}], "two stations may lie in the same town"
    assert got[0] == {"town": "Market", "bikes": 2, "km": 12} and got[3] == {"town": "Harbour", "bikes": 0, "km": 0}, got
    assert all(type(d) is dict for d in got)
    assert [d["town"] for d in report(conn, station, bike, min_bikes=2)] == ["Market"]
    assert "HAVING" in sent[-1].upper()`, `from sqlalchemy import select, func

def report(conn, station, bike, min_bikes=0):
    bikes = func.count(bike.c.id)
    stmt = (select(station.c.town, bikes.label("bikes"), func.coalesce(func.sum(bike.c.km), 0).label("km"))
            .join_from(station, bike, isouter=True)
            .group_by(station.c.id, station.c.town)
            .having(bikes >= min_bikes)
            .order_by(bikes.desc(), station.c.town))
    return [dict(r) for r in conn.execute(stmt).mappings()]`, {"lib":"SQLAlchemy 2"}],
],
/* == end sqlalchemy-core == */
/* == orm-mapping == */
'orm-mapping': [
  ["m", "What does `name: Mapped[str]` create in the table?", ["A column that may be NULL","A text column with NOT NULL","A column with an empty text as default","Nothing without `mapped_column`"], 1, "The type without `None` means that a value is required."],
  ["m", "Which annotation gives a column that may be empty?", ["`Mapped[str] = None`","`Optional[Mapped[str]]`","`Mapped[str | None]`","`Mapped[str, None]`"], 2, "Type checker and database learn it from the same place."],
  ["m", "Why does every mapped class need a primary key?", ["The ORM has to know which object belongs to which row","Databases refuse tables without one","Because of the order of the rows","For the speed of inserts"], 0, "Without a key an UPDATE for this one object could not be written."],
  ["m", "What does a Python `Enum` store by default?", ["The value of the member","The number of the member","The whole class as JSON","The name of the member"], 3, "`Kind.DOG = \"dog\"` stores 'DOG'. Use `values_callable` for the values."],
  ["m", "Which column does `Mapped[datetime]` give without further settings?", ["A time with a time zone","A time without a time zone","A text in ISO format in every database","A number of seconds"], 1, "Set `DateTime(timezone=True)` in the `type_annotation_map`."],
  ["m", "What is `type_annotation_map` in `Base` for?", ["It lists all tables","It checks types while running","It says which column a Python type becomes in the whole project","It turns off type hints"], 2, "For example `str` to `String(200)`."],
  ["m", "What is `Annotated[int, mapped_column(primary_key=True)]` good for?", ["You define a kind of column once and use it in many classes","It makes the key unique in all tables","It speeds up the import","It hides the column"], 0, "`id: Mapped[intpk]`: the checker sees an int, SQLAlchemy the rest."],
  ["m", "Why should you set a naming convention for constraints?", ["Names are required by SQL","It makes the constraints stricter","SQLite cannot work without names","Migrations can then find and change them by name"], 3, "Otherwise each database invents its own names, or none."],
  ["m", "When is the best moment for the naming convention?", ["When the first constraint has to be removed","Before the first migration","After the release","It does not matter"], 1, "Later all existing constraints have to be renamed."],
  ["m", "Where does a rule over two columns go?", ["Into `mapped_column` of the first one","Into `__init__`","Into `__table_args__`","Into `__mapper_args__`"], 2, "A tuple with `UniqueConstraint`, `CheckConstraint` or `Index`."],
  ["m", "A class checks that a chip number is free. Why is a UNIQUE rule needed as well?", ["Two requests at the same time can both see it as free","Python is too slow for the check","The class cannot read the table","It is only for documentation"], 0, "Only the database sees both and can refuse one of them."],
  ["m", "`Pet()` without a name, although the type is `Mapped[str]` (normal mapping). What happens?", ["TypeError at once","The name becomes an empty text","SQLAlchemy asks for the value","The object is created; the database complains on saving"], 3, "With `MappedAsDataclass` you would get the error at once."],
  ["m", "When is your own `__init__` of a mapped class called?", ["On creating and on loading","Only when you create an object yourself","Only on loading","Never"], 1, "Loaded objects get their data from the row."],
  ["m", "What is wrong with `mapped_column(default=datetime.now())`?", ["`default` accepts only texts","The time has no zone, nothing else","The time is calculated once, at the import, for all rows","It is calculated twice"], 2, "Pass the function without parentheses."],
  ["m", "You add a NOT NULL column to a table with a million rows. Which default helps?", ["`server_default`","`default`","`onupdate`","`default_factory`"], 0, "The existing rows get a value from the database."],
  ["m", "`pet.notes[\"x\"] = 1` on a plain JSON column, then commit. What is stored?", ["The new content","Only the key","An error is raised","The old content, the change is not noticed"], 3, "Use `MutableDict.as_mutable(JSON)` or assign a new dictionary."],
  ["m", "What does `MappedAsDataclass` give you?", ["Quicker queries","A constructor that checks its arguments at once, and a `__repr__`","Objects that cannot be changed","Tables without keys"], 1, "The database fills in the key, so that one gets `init=False`."],
  ["m", "`create_all` runs without an error, but one table is missing. What is the usual reason?", ["The table is too large","The class has no `__repr__`","The file with the class was never imported","The engine is read-only"], 2, "Classes register themselves in the metadata when they are defined."],
  ["m", "What does single-table inheritance mean?", ["All subclasses share one table with a column for the kind","Each class has only one column","Only one subclass is allowed","Each subclass has its own table"], 0, "Columns of the children may then be empty."],
  ["m", "Why is `Pet(**request_json)` dangerous?", ["It is slow","JSON has no dates","It creates two rows","The sender can set any mapped column"], 3, "For example `owner_id` or `is_admin`. Copy the allowed fields on purpose."],
  ["o", `from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column
class Base(DeclarativeBase): pass
class Pet(Base):
    __tablename__ = "pet"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]
    chip: Mapped[str | None]
print([c.nullable for c in Pet.__table__.columns])`, ["[True, False, True]","[False, False, True]","[False, True, True]","[False, False, False]"], 1, "Only the type with `None` may be empty.", {"lib":"SQLAlchemy 2"}],
  ["o", `from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column
class Base(DeclarativeBase): pass
class Pet(Base):
    __tablename__ = "pet"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]
    visits: Mapped[int] = mapped_column(default=5)
p = Pet(name="Rex")
print(p.id, p.name, p.visits)`, ["None Rex 5","1 Rex 5","None Rex None","0 Rex 0"], 2, "The default is filled in when the row is written, not here.", {"lib":"SQLAlchemy 2"}],
  ["o", `from sqlalchemy.orm import DeclarativeBase, Mapped, MappedAsDataclass, mapped_column
class Base(MappedAsDataclass, DeclarativeBase): pass
class Pet(Base):
    __tablename__ = "pet"
    id: Mapped[int] = mapped_column(primary_key=True, init=False)
    name: Mapped[str]
    visits: Mapped[int] = mapped_column(default=5)
print(Pet("Rex").visits, Pet("Rex") == Pet("Rex"))`, ["5 True","None False","5 False","None True"], 0, "It is a real dataclass: defaults at once, and `==` compares the fields.", {"lib":"SQLAlchemy 2"}],
  ["o", `from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column
class Base(DeclarativeBase): pass
class Pet(Base):
    __tablename__ = "pet"
    id: Mapped[int] = mapped_column(primary_key=True)
try:
    Pet(id=1, colour="red")
except TypeError:
    print("TypeError")
else:
    print("fine")`, ["fine","red","None","TypeError"], 3, "Only mapped names are accepted as keywords.", {"lib":"SQLAlchemy 2"}],
  ["o", `import enum
from sqlalchemy import create_engine, text
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column
class Base(DeclarativeBase): pass
class Kind(enum.Enum):
    DOG = "dog"
class Pet(Base):
    __tablename__ = "pet"
    id: Mapped[int] = mapped_column(primary_key=True)
    kind: Mapped[Kind]
e = create_engine("sqlite://")
Base.metadata.create_all(e)
with Session(e) as s:
    s.add(Pet(kind=Kind.DOG))
    s.commit()
    print(s.scalar(text("SELECT kind FROM pet")))`, ["dog","DOG","Kind.DOG","1"], 1, "By default the name of the member is stored.", {"lib":"SQLAlchemy 2"}],
  ["o", `from sqlalchemy import MetaData
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column
class Base(DeclarativeBase):
    metadata = MetaData(naming_convention={"uq": "uq_%(table_name)s_%(column_0_name)s"})
class Pet(Base):
    __tablename__ = "pet"
    id: Mapped[int] = mapped_column(primary_key=True)
    chip: Mapped[str] = mapped_column(unique=True)
print([c.name for c in Pet.__table__.constraints if c.name])`, ["['uq_chip']","['chip']","['uq_pet_chip']","[]"], 2, "The convention builds the name from table and column. The key has none here.", {"lib":"SQLAlchemy 2"}],
  ["o", `from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, validates
class Base(DeclarativeBase): pass
class Pet(Base):
    __tablename__ = "pet"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]
    @validates("name")
    def _n(self, key, value):
        return value.strip().title()
p = Pet(name=" rex ")
a = p.name
p.name = "old mia"
print(a, "/", p.name)`, ["Rex / Old Mia"," rex  / old mia","Rex / old mia"," rex  / Old Mia"], 0, "The check runs in the constructor and on each assignment.", {"lib":"SQLAlchemy 2"}],
  ["o", `from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column
class Base(DeclarativeBase): pass
class Stamped:
    created: Mapped[int]
class A(Stamped, Base):
    __tablename__ = "a"
    id: Mapped[int] = mapped_column(primary_key=True)
class B(Stamped, Base):
    __tablename__ = "b"
    id: Mapped[int] = mapped_column(primary_key=True)
print(sorted(Base.metadata.tables), A.__table__.c.created is B.__table__.c.created)`, ["['a', 'b', 'stamped'] False","['a', 'b'] True","['stamped'] True","['a', 'b'] False"], 3, "The mixin has no table. Each class gets its own copy of the column.", {"lib":"SQLAlchemy 2"}],
  ["o", `class Row:
    def __init__(self): object.__setattr__(self, "changed", [])
    def __setattr__(self, k, v):
        self.changed.append(k)
        object.__setattr__(self, k, v)
r = Row()
r.notes = {}
r.notes["a"] = 1
r.name = "Rex"
print(r.changed)`, ["['notes', 'notes', 'name']","['notes', 'name']","['name']","['notes', 'a', 'name']"], 1, "A change inside the dictionary sets no attribute. That is why the ORM misses it."],
  ["o", `import itertools
n = itertools.count(1)
class Col:
    def __init__(self, default): self.default = default
    def value(self): return self.default() if callable(self.default) else self.default
a, b = Col(next(n)), Col(lambda: next(n))
print(a.value(), a.value(), b.value(), b.value())`, ["1 2 3 4","1 1 2 2","1 1 2 3","1 2 3 3"], 2, "`default=now()` is calculated once, `default=now` for each row."],
  ["o", `from typing import Annotated
from sqlalchemy import String
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column
short = Annotated[str, mapped_column(String(8))]
class Base(DeclarativeBase): pass
class Pet(Base):
    __tablename__ = "pet"
    id: Mapped[int] = mapped_column(primary_key=True)
    code: Mapped[short]
    alt: Mapped[short | None]
c = Pet.__table__.c
print(c.code.type, c.alt.type, c.alt.nullable)`, ["VARCHAR(8) VARCHAR(8) True","VARCHAR VARCHAR True","VARCHAR(8) VARCHAR(8) False","short short True"], 0, "The note is used for both, and `None` makes the second one nullable.", {"lib":"SQLAlchemy 2"}],
  ["o", `from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column
class Base(DeclarativeBase): pass
class Pet(Base):
    __tablename__ = "pet"
    id: Mapped[int] = mapped_column(primary_key=True)
    def __init__(self, **kw):
        super().__init__(**kw)
        print("init", end=" ")
e = create_engine("sqlite://")
Base.metadata.create_all(e)
with Session(e) as s:
    s.add(Pet(id=1)); s.commit()
with Session(e) as s:
    print(s.get(Pet, 1).id)`, ["init init 1","1","init None","init 1"], 3, "The second session loads the object without calling `__init__`.", {"lib":"SQLAlchemy 2"}],
  ["t", "How does a class become a table in SQLAlchemy 2.0? What do `Mapped` and `mapped_column` do?", "All classes inherit from one Base of the project, which is a DeclarativeBase and holds the metadata. When a class is defined, SQLAlchemy reads its annotations. Mapped with a type tells it and the type checker what the attribute is, and None in the type makes the column nullable. mapped_column adds what only the database needs, such as length, key, index and defaults. The result is a Table and a mapper that knows which attribute belongs to which column."],
  ["t", "What is the difference between `default`, `server_default` and `onupdate`?", "default is filled in by SQLAlchemy when it writes the row, so the object has None before that, and other programs do not get it. server_default stands in the table definition, so the database fills it in for everybody, also for existing rows when a column is added. onupdate gives a new value on each UPDATE that goes through SQLAlchemy, for example for a time stamp, but not on changes by hand. For functions I pass the function itself, not its result."],
  ["t", "Why do you set a naming convention, and what happens without one?", "Constraints without a name get one from the database, and every system does it differently; SQLite gives none. When a migration has to drop or change a constraint, it needs the name, and it may differ between test and production. Error messages with invented names also tell nobody which rule was broken. With a convention in the metadata all names are built from table and column. It should be there before the first migration, because later all existing constraints have to be renamed."],
  ["t", "Should rules be checked in the class or in the database?", "In both. In the class I can give a friendly message early and check things that need logic. But the class is not the only way in: imports, other services and corrections by hand pass by it, and updates in Core do not call validators. Uniqueness cannot be guaranteed in Python at all, since two requests can check at the same time. So NOT NULL, UNIQUE, CHECK and foreign keys stand in the table, and I turn an IntegrityError into an understandable answer."],
  ["t", "A colleague says: “I changed the JSON field, and it is not saved.” Explain.", "The ORM notices that an attribute is set, by descriptors on the class. With pet.notes[\"a\"] = 1 the attribute is only read, and the dictionary behind it changes without the ORM knowing. So no UPDATE is sent. Solutions: assign a new dictionary, use MutableDict.as_mutable(JSON), which reports changes on the top level, or call flag_modified for deeper changes. If the inner parts are changed often, I would ask whether they should be columns or a table of their own."],
  ["t", "What are the advantages and the traps of mapped dataclasses?", "The constructor knows its parameters, so editor and type checker help, and a missing argument raises a TypeError at once instead of an IntegrityError later. Defaults are there on creating, and there is a __repr__. The traps come from dataclasses: fields with defaults must follow those without, unless I use kw_only; lists need default_factory; keys filled in by the database need init=False. And eq compares all fields and makes objects unhashable, so I usually set eq=False."],
  ["t", "How do you map a hierarchy such as animals with dogs and parrots?", "First I ask whether the behaviour is really different; often a column kind is enough. If yes, I begin with one table for all: polymorphic_on names the column of the kind, each class has an identity. Queries are quick, but columns of the children have to allow NULL. With joined tables each class has its own table, which allows NOT NULL but needs a join for loading. Asking the parent gives objects of the right class in both cases. Changing between them later means moving data."],
  ["t", "How do you organise models in many files without circular imports?", "Each file imports the one Base. Foreign keys name the table as a text, and relationships name the class as a text, with the import only under TYPE_CHECKING, so no file needs the other one while loading. An __init__ in the models package imports all files, because a class only registers itself when it is loaded; otherwise create_all and Alembic miss tables without an error. A small test calls configure_mappers and finds wrong names before the first request."],
  ["t", "Why should a mapped class not be used directly for input and output of an API?", "The table, the input and the output change for different reasons. If I return the object as it is, a new internal column becomes public by accident. If I build it from the input, the sender can set columns such as the owner or a role. Lazy relationships can also trigger queries while the JSON is written. So I use small schemas, for example Pydantic classes, for input and output and copy the allowed fields on purpose. Inside, the mapped class may well carry the business methods."],
  ["t", "What happens with an object when it is created, saved and loaded again?", "On creating, my __init__ or the general constructor runs and sets the attributes that I passed; validators run too, defaults do not yet. On saving, the mapper makes an INSERT from the attributes, fills in defaults, and the key comes back from the database. On loading, the object is made without calling __init__, and the values come from the row, converted by the column types. So initialisation that is needed after loading belongs into a property or into an event for loading."],
  ["c", "Table from a class", "Build a tiny mapper. `Column(type_sql=None, primary_key=False, default=None)`. The function `create_table(cls)` reads the annotations of a class and returns SQL in one line: `CREATE TABLE pet (id INTEGER PRIMARY KEY, name TEXT NOT NULL, chip TEXT)`. The table is called `cls.__tablename__`, or, if it is missing, like the class in lower case. `int` is `INTEGER`, `str` is `TEXT`, `float` is `REAL`; a type with `None` may be empty; `type_sql` replaces the type. An unknown type raises a `TypeError` that names the column. Class attributes that are not annotated do not count. The columns of parent classes come first.", `class Column:
    def __init__(self, type_sql=None, primary_key=False, default=None):
        self.type_sql, self.primary_key, self.default = type_sql, primary_key, default

def create_table(cls):
    cols = ", ".join(f"{n} TEXT" for n in cls.__annotations__)
    return f"CREATE TABLE {cls.__name__} ({cols})"`, `class Pet:
    __tablename__ = "pet"
    id: int = Column(primary_key=True)
    name: str
    chip: str | None
    weight: float = Column()
    legs = 4
assert create_table(Pet) == "CREATE TABLE pet (id INTEGER PRIMARY KEY, name TEXT NOT NULL, chip TEXT, weight REAL NOT NULL)", create_table(Pet)
class Stamped:
    id: int = Column(primary_key=True)
    created: str = Column("TIMESTAMP")
class Visit(Stamped):
    price: int | None = Column("NUMERIC(10, 2)")
assert create_table(Visit) == "CREATE TABLE visit (id INTEGER PRIMARY KEY, created TIMESTAMP NOT NULL, price NUMERIC(10, 2))", create_table(Visit)
import sqlite3
sqlite3.connect(":memory:").execute(create_table(Visit))
class Wrong:
    id: int = Column(primary_key=True)
    tags: list
try:
    create_table(Wrong)
except TypeError as e:
    assert "tags" in str(e)
else:
    raise AssertionError("TypeError expected")
class WithList:
    id: int = Column(primary_key=True)
    tags: list = Column("JSON")
assert create_table(WithList).endswith("tags JSON NOT NULL)")`, `from typing import get_args, get_type_hints

class Column:
    def __init__(self, type_sql=None, primary_key=False, default=None):
        self.type_sql, self.primary_key, self.default = type_sql, primary_key, default

SQL = {int: "INTEGER", str: "TEXT", float: "REAL"}

def create_table(cls):
    parts = []
    for name, hint in get_type_hints(cls).items():
        args = get_args(hint)
        nullable = type(None) in args
        if nullable:
            hint = next(a for a in args if a is not type(None))
        column = getattr(cls, name, None)
        if not isinstance(column, Column):
            column = Column()
        kind = column.type_sql or SQL.get(hint)
        if kind is None:
            raise TypeError(f"no column type for {name}: {hint}")
        rule = " PRIMARY KEY" if column.primary_key else "" if nullable else " NOT NULL"
        parts.append(f"{name} {kind}{rule}")
    table = getattr(cls, "__tablename__", cls.__name__.lower())
    return f"CREATE TABLE {table} ({', '.join(parts)})"`],
  ["c", "A mapped member", "Write `Base` and the class `Member` (table `member`). Columns: `id` (key), `email` (at most 120 characters, unique, always stored in lower case without spaces at the ends), `name` (required), `phone` (may be empty), `points` (required, the **database** fills in 0), `settings` (JSON, a new empty dictionary for each member; changes on the top level are saved). `points` must not be negative: rule `ck_member_points_positive` in the database. The unique rule is called `uq_member_email`. An email without `@` raises a `ValueError`.", `from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column

class Base(DeclarativeBase):
    pass

class Member(Base):
    __tablename__ = "member"
    id: Mapped[int] = mapped_column(primary_key=True)
    email: Mapped[str]
    name: Mapped[str | None]`, `from sqlalchemy import create_engine, inspect, text
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
engine = create_engine("sqlite://")
Base.metadata.create_all(engine)
cols = {c["name"]: c for c in inspect(engine).get_columns("member")}
assert [n for n, c in cols.items() if c["nullable"]] == ["phone"], "only phone may be empty"
assert cols["email"]["type"].length == 120
names = {c.name for c in Member.__table__.constraints}
assert {"ck_member_points_positive", "uq_member_email"} <= names, names
for wrong in ("ann", ""):
    try:
        Member(email=wrong, name="x")
    except ValueError:
        pass
    else:
        raise AssertionError("ValueError expected")
with Session(engine) as s:
    a, b = Member(email="  Ann@Example.org ", name="Ann"), Member(email="bob@example.org", name="Bob")
    s.add_all([a, b])
    s.commit()
    assert a.email == "ann@example.org" and a.points == 0 and a.settings == {}
    a.settings["dark"] = True
    s.commit()
    s.expire_all()
    assert a.settings == {"dark": True} and b.settings == {}, (a.settings, b.settings)
    s.execute(text("INSERT INTO member (email, name, settings) VALUES ('c@x', 'C', '{}')"))
    assert s.scalar(text("SELECT points FROM member WHERE name = 'C'")) == 0, "the database fills in 0"
    s.commit()
    for bad in (dict(email="ANN@example.org", name="A2"), dict(email="d@x", name="D", points=-1), dict(email="e@x")):
        s.add(Member(**bad))
        try:
            s.commit()
        except IntegrityError:
            s.rollback()
        else:
            raise AssertionError(f"IntegrityError expected: {bad}")`, `from sqlalchemy import CheckConstraint, JSON, MetaData, String
from sqlalchemy.ext.mutable import MutableDict
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, validates

class Base(DeclarativeBase):
    metadata = MetaData(naming_convention={
        "uq": "uq_%(table_name)s_%(column_0_name)s",
        "ck": "ck_%(table_name)s_%(constraint_name)s"})

class Member(Base):
    __tablename__ = "member"
    __table_args__ = (CheckConstraint("points >= 0", name="points_positive"),)
    id: Mapped[int] = mapped_column(primary_key=True)
    email: Mapped[str] = mapped_column(String(120), unique=True)
    name: Mapped[str]
    phone: Mapped[str | None]
    points: Mapped[int] = mapped_column(server_default="0")
    settings: Mapped[dict] = mapped_column(MutableDict.as_mutable(JSON), default=dict)

    @validates("email")
    def _email(self, key, value):
        value = value.strip().lower()
        if "@" not in value:
            raise ValueError("an email needs an @")
        return value`, {"lib":"SQLAlchemy 2"}],
  ["c", "A dictionary that reports changes", "Rebuild the idea of `MutableDict`. `class Tracked(dict)` calls `on_change()` after every change: `d[k] = v`, `del d[k]`, `update`, `pop`, `popitem`, `clear`, `setdefault` (only if something was added). If a value is set that is equal to the old one, nothing is reported. A method that raises an error reports nothing. `Tracked(data, on_change)` copies the data without reporting. Dictionaries inside are wrapped too, so that deep changes are reported as well, also those that are added later.", `class Tracked(dict):
    def __init__(self, data, on_change):
        super().__init__(data)
        self.on_change = on_change

    def __setitem__(self, key, value):
        super().__setitem__(key, value)
        self.on_change()`, `n = []
d = Tracked({"a": 1, "food": {"dry": 1}}, lambda: n.append(1))
def count(f):
    n.clear()
    f()
    return len(n)
assert len(n) == 0 and d == {"a": 1, "food": {"dry": 1}} and isinstance(d, dict)
assert count(lambda: d.__setitem__("b", 2)) == 1 and d["b"] == 2
assert count(lambda: d.__setitem__("b", 2)) == 0, "the same value again"
assert count(lambda: d["food"].__setitem__("dry", 5)) == 1, "deep change"
assert count(lambda: d.update({"x": {"y": 1}}, z=3)) >= 1 and d["z"] == 3
assert count(lambda: d["x"].pop("y")) == 1 and d["x"] == {}
assert count(lambda: d.update({})) == 0 and count(lambda: d.update(z=3)) == 0
assert count(lambda: d.pop("nothing", None)) == 0
assert count(lambda: d.setdefault("a", 9)) == 0 and count(lambda: d.setdefault("new", {"q": 1})) == 1
assert count(lambda: d["new"].__setitem__("q", 2)) == 1
assert d.setdefault("a", 9) == 1
def wrong():
    try:
        del d["nothing"]
    except KeyError:
        pass
assert count(wrong) == 0 and count(lambda: d.popitem()) == 1
def delete():
    del d["a"]
assert count(delete) == 1 and "a" not in d
assert count(d.clear) == 1 and count(d.clear) == 0 and d == {}`, `class Tracked(dict):
    def __init__(self, data, on_change):
        super().__init__()
        self.on_change = on_change
        for key, value in dict(data).items():
            super().__setitem__(key, self._wrap(value))

    def _wrap(self, value):
        return Tracked(value, self.on_change) if isinstance(value, dict) else value

    def __setitem__(self, key, value):
        if key in self and self[key] == value:
            return
        super().__setitem__(key, self._wrap(value))
        self.on_change()

    def __delitem__(self, key):
        super().__delitem__(key)
        self.on_change()

    def update(self, *args, **kw):
        for key, value in dict(*args, **kw).items():
            self[key] = value

    def setdefault(self, key, default=None):
        if key not in self:
            self[key] = default
        return self[key]

    def pop(self, key, *default):
        had = key in self
        value = super().pop(key, *default)
        if had:
            self.on_change()
        return value

    def popitem(self):
        item = super().popitem()
        self.on_change()
        return item

    def clear(self):
        if self:
            super().clear()
            self.on_change()`],
],
/* == end orm-mapping == */
};
