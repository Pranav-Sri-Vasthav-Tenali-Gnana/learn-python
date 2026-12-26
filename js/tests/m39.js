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
/* == session-unit-of-work == */
'session-unit-of-work': [
  ["m", "What is the identity map?", ["A table with all keys of the database","A dictionary in the session: one object for each loaded row","A cache for the whole program","A list of all sessions"], 1, "So two queries in one session give the same object for the same row."],
  ["m", "What does `session.add(obj)` send to the database?", ["Nothing, the object is only noted","An INSERT","An INSERT and a COMMIT","A SELECT for the key"], 0, "The INSERT comes with the flush."],
  ["m", "What is the difference between flush and commit?", ["There is none","Flush makes changes final, commit sends them","Flush sends SQL in the open transaction, commit makes it final","Flush is only for deletes"], 2, "A commit always flushes first."],
  ["m", "When does autoflush send your changes?", ["Every second","After each `add`","Only at the end of the program","Before each query of the session"], 3, "So the query sees your own changes."],
  ["m", "An object was made with `Dish(…)` and not added. What is its state?", ["pending","transient","persistent","detached"], 1, "The session knows nothing about it."],
  ["m", "Which state has an object after the session was closed?", ["transient","pending","detached","deleted"], 2, "The row still exists, but no session looks after the object."],
  ["m", "Why does `print(dish.name)` after a commit send a SELECT?", ["The commit expired the object, so its values are loaded again","`print` always asks the database","The name was never stored","The connection was closed"], 0, "`expire_on_commit=False` keeps the values."],
  ["m", "What causes a `DetachedInstanceError`?", ["Two objects with the same key","A wrong password","A missing primary key","A value has to be loaded, but the object has no session any more"], 3, "Expired columns and relationships that were never loaded are the usual cases."],
  ["m", "You catch an `IntegrityError` from a flush and go on with a query. What happens?", ["The query works","`PendingRollbackError`, until you call `rollback()`","The insert is repeated","The session is closed"], 1, "The session demands a decision, since part of the changes did not get through."],
  ["m", "Which kind of statement does a flush send first?", ["Deletes","Updates","Inserts, parents before children","In the order of your lines"], 2, "So replacing a unique value by delete and add needs a flush in between."],
  ["m", "How do you let only one risky step fail?", ["`with session.begin_nested():` around it","`session.commit()` before and after it","`except: pass`","With a second engine"], 0, "A savepoint takes back this step only."],
  ["m", "What does `session.merge(obj)` return?", ["None","The same object, now added","A copy without a key","The object of this session, onto which the values were copied"], 3, "The object that you passed stays outside."],
  ["m", "Who should call `commit`?", ["Every function that adds something","Whoever opened the session","The mapped class","The database"], 1, "Then a task is one transaction."],
  ["m", "May two threads share one session?", ["Yes, it has a lock","Yes, if they only write","No, each needs its own","Only with PostgreSQL"], 2, "It has one connection and one list of changes. The engine may be shared."],
  ["m", "`dish.stock -= 1` in two requests at once. What is the danger?", ["One of the changes is lost","The row is deleted","The session merges them","Both fail in every case"], 0, "Both read the same number and write the same result."],
  ["m", "What does `dish.stock = Dish.stock - 1` do on the flush?", ["It writes the number from Python","It raises a TypeError","It reads the row twice","It sends `SET stock = stock - 1`"], 3, "The database calculates, so no sale is lost."],
  ["m", "What does a `StaleDataError` tell you when a version column is used?", ["The table is old","Somebody changed the row since you loaded it","The migration is missing","The connection was idle"], 1, "The UPDATE with the old version number hit no row."],
  ["m", "Another program changed a price. You run the same `select` again in your session. What do you see in the loaded object?", ["The new price","An error","The old price, unless you refresh","None"], 2, "Loaded values are not overwritten. Use `refresh` or `populate_existing`."],
  ["m", "Why is `commit()` inside a loop over rows usually wrong?", ["A failure in the middle leaves half of the data, and it is slow","Only one commit is allowed per session","The loop ends after it","The objects lose their keys"], 0, "The rows belong together, so commit once at the end."],
  ["m", "When does a new session take a connection from the pool?", ["When it is created","With `add`","Only on commit","With the first SQL that is sent"], 3, "And it gives it back on commit, rollback or close."],
  ["o", `from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column
class Base(DeclarativeBase): pass
class Dish(Base):
    __tablename__ = "dish"
    id: Mapped[int] = mapped_column(primary_key=True)
e = create_engine("sqlite://")
Base.metadata.create_all(e)
with Session(e) as s:
    d = Dish()
    s.add(d)
    a = d.id
    s.flush()
    print(a, d.id)`, ["1 1","None 1","None None","0 1"], 1, "The key comes with the INSERT, so with the flush.", {"lib":"SQLAlchemy 2"}],
  ["o", `from sqlalchemy import create_engine, select
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column
class Base(DeclarativeBase): pass
class Dish(Base):
    __tablename__ = "dish"
    id: Mapped[int] = mapped_column(primary_key=True)
e = create_engine("sqlite://")
Base.metadata.create_all(e)
with Session(e) as s:
    s.add(Dish(id=7)); s.commit()
    x = s.get(Dish, 7)
    y = s.scalars(select(Dish)).one()
with Session(e) as t:
    z = t.get(Dish, 7)
print(x is y, x is z)`, ["True False","True True","False False","False True"], 0, "One object per row and session. Another session has its own.", {"lib":"SQLAlchemy 2"}],
  ["o", `from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column
class Base(DeclarativeBase): pass
class Dish(Base):
    __tablename__ = "dish"
    id: Mapped[int] = mapped_column(primary_key=True)
e = create_engine("sqlite://")
Base.metadata.create_all(e)
with Session(e) as s:
    s.add(Dish(id=1))
    s.flush()
with Session(e) as s:
    print(s.get(Dish, 1))`, ["1","Dish(id=1)","sqlalchemy.exc.NoResultFound","None"], 3, "The first session was closed without a commit, so the row was rolled back.", {"lib":"SQLAlchemy 2"}],
  ["o", `from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column
class Base(DeclarativeBase): pass
class Dish(Base):
    __tablename__ = "dish"
    id: Mapped[int] = mapped_column(primary_key=True)
    n: Mapped[int]
e = create_engine("sqlite://")
Base.metadata.create_all(e)
with Session(e) as s:
    a, b = Dish(n=1), Dish(n=2)
    s.add(a)
    print(len(s.new), len(s.dirty), end=" ")
    s.commit()
    a.n = 5
    s.add(b)
    print(len(s.new), len(s.dirty))`, ["1 0 2 0","1 1 1 1","1 0 1 1","0 0 1 1"], 2, "After the commit `a` is persistent and changed, `b` is new.", {"lib":"SQLAlchemy 2"}],
  ["o", `from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column
from sqlalchemy.orm.exc import DetachedInstanceError
class Base(DeclarativeBase): pass
class Dish(Base):
    __tablename__ = "dish"
    id: Mapped[int] = mapped_column(primary_key=True)
e = create_engine("sqlite://")
Base.metadata.create_all(e)
for keep in (True, False):
    with Session(e, expire_on_commit=keep) as s:
        d = Dish(); s.add(d); s.commit()
    try:
        print(d.id, end=" ")
    except DetachedInstanceError:
        print("detached", end=" ")`, ["1 2","detached 2","detached detached","1 detached"], 1, "With `expire_on_commit=False` the values stay in the object.", {"lib":"SQLAlchemy 2"}],
  ["o", `from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column
class Base(DeclarativeBase): pass
class Dish(Base):
    __tablename__ = "dish"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]
e = create_engine("sqlite://")
Base.metadata.create_all(e)
with Session(e) as s:
    s.add(Dish(id=1, name="Soup")); s.commit()
    mine = Dish(id=1, name="Stew")
    m = s.merge(mine)
    print(m is mine, mine in s, s.get(Dish, 1).name)`, ["False False Stew","True True Stew","False True Soup","False False Soup"], 0, "The values are copied onto the object of the session.", {"lib":"SQLAlchemy 2"}],
  ["o", `from sqlalchemy import create_engine
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column
class Base(DeclarativeBase): pass
class Dish(Base):
    __tablename__ = "dish"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(unique=True)
e = create_engine("sqlite://")
Base.metadata.create_all(e)
with Session(e) as s:
    old = Dish(name="Soup"); s.add(old); s.commit()
    s.delete(old)
    s.add(Dish(name="Soup"))
    try:
        s.commit(); print("fine")
    except IntegrityError:
        print("IntegrityError")`, ["fine","None","StaleDataError","IntegrityError"], 3, "The insert is sent before the delete. A flush in between helps.", {"lib":"SQLAlchemy 2"}],
  ["o", `from sqlalchemy import create_engine, inspect
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column
class Base(DeclarativeBase): pass
class Dish(Base):
    __tablename__ = "dish"
    id: Mapped[int] = mapped_column(primary_key=True)
e = create_engine("sqlite://")
Base.metadata.create_all(e)
with Session(e) as s:
    d = Dish(); s.add(d); s.flush()
    a = inspect(d).persistent
    s.rollback()
    print(a, inspect(d).persistent, inspect(d).transient)`, ["True True False","False False True","True False True","True False False"], 2, "The rollback took the row back, so the object is as it was before `add`.", {"lib":"SQLAlchemy 2"}],
  ["o", `class Session:
    def __init__(self): self.map, self.loads = {}, 0
    def get(self, key):
        if key not in self.map:
            self.loads += 1
            self.map[key] = {"id": key}
        return self.map[key]
s = Session()
a, b, c = s.get(1), s.get(1), s.get(2)
print(s.loads, a is b, a == {"id": 1})`, ["3 False True","2 True True","1 True True","2 False True"], 1, "The idea of the identity map: load once, then give the same object."],
  ["o", `log = []
class Tx:
    def __enter__(self): log.append("begin"); return self
    def __exit__(self, t, e, tb): log.append("rollback" if t else "commit")
try:
    with Tx():
        log.append("a")
        with Tx():
            1 / 0
except ZeroDivisionError:
    pass
print(log)`, ["['begin', 'a', 'begin', 'rollback', 'rollback']","['begin', 'a', 'begin', 'rollback', 'commit']","['begin', 'a', 'begin', 'commit', 'rollback']","['begin', 'a', 'rollback']"], 0, "The exception leaves both blocks. To save the outer one, catch it inside."],
  ["o", `from sqlalchemy import create_engine, event
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column
class Base(DeclarativeBase): pass
class Dish(Base):
    __tablename__ = "dish"
    id: Mapped[int] = mapped_column(primary_key=True)
    n: Mapped[int]
e = create_engine("sqlite://")
Base.metadata.create_all(e)
sent = []
with Session(e) as s:
    d = Dish(n=1); s.add(d); s.commit(); d.n
    event.listen(e, "before_cursor_execute", lambda c, cu, q, *a: sent.append(q.split()[0]))
    d.n = 2; d.n = 3
    s.flush()
    d.n = 3
    s.flush()
print(sent)`, ["['UPDATE', 'UPDATE', 'UPDATE']","['UPDATE', 'UPDATE']","[]","['UPDATE']"], 3, "One UPDATE with the last value, and none if nothing is different.", {"lib":"SQLAlchemy 2"}],
  ["o", `from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column
class Base(DeclarativeBase): pass
class Dish(Base):
    __tablename__ = "dish"
    id: Mapped[int] = mapped_column(primary_key=True)
    n: Mapped[int]
e = create_engine("sqlite://")
Base.metadata.create_all(e)
with Session(e) as s:
    d = Dish(n=5); s.add(d); s.commit()
    d.n = Dish.n - 1
    print(type(d.n).__name__, end=" ")
    s.commit()
    print(d.n)`, ["int 4","Dish 4","BinaryExpression 4","BinaryExpression 5"], 2, "Until the flush the attribute holds an expression. Then the new value is loaded.", {"lib":"SQLAlchemy 2"}],
  ["t", "What does a session do, and why is it not simply a connection?", "It is a workspace for one task. It keeps an identity map, so each row has exactly one object, and it remembers which objects are new, changed or deleted. On a flush it writes these changes in the right order, inside one transaction. It takes a connection from the pool with the first SQL and gives it back on commit, rollback or close. A connection only sends statements and knows nothing about objects. So a session is cheap, short-lived and belongs to one request or job."],
  ["t", "Describe the life of a mapped object with its states.", "After creating it is transient: an ordinary object. With add it is pending, noted but without a row and key. The flush writes the INSERT, then it is persistent, has its key and stands in the identity map; loaded objects start here. After a commit it is still persistent, but expired. delete marks it, and the flush removes the row. When the session closes, it is detached: the row exists, but nothing can be loaded any more. After a rollback a new object is transient again."],
  ["t", "Flush and commit: explain the difference, and when do you call flush yourself?", "A flush sends the collected changes as SQL, but the transaction stays open: others do not see them, and rollback is possible. A commit flushes and then makes everything final, and by default it expires the objects. Usually I do not call flush, because it happens before each query and in the commit. I call it when I need a new key, when I want to learn about a broken rule while I can still react, or between a delete and an insert with the same unique value."],
  ["t", "What is behind `DetachedInstanceError`, and how do you avoid it in a web service?", "An attribute has to be loaded, but the object no longer has a session. Usually the commit expired its values, or a relationship was never loaded, and then the session was closed. In a web service I keep one session open for the whole request, set expire_on_commit=False, load the relationships that the answer needs in advance, and turn the objects into output schemas while the session is still there. I do not solve it with a global session, because this brings old values and problems with threads."],
  ["t", "Why does a query fail with `PendingRollbackError` although it is correct?", "An earlier flush has failed, for example because of a unique rule, and the exception was caught without a rollback. The transaction is broken, and the session does not know whether the rest should be saved without the failed part. So it refuses everything until I decide with rollback. After it, all changes since the last commit are gone and objects are loaded again. If only one step may fail, I put it into begin_nested, so that only the savepoint is taken back."],
  ["t", "Where should a session be opened and closed in a web application?", "At the edge: one per request, by a dependency or a middleware, with a sessionmaker that was made once. The functions of the business logic get the session as an argument, load, change, add and at most flush. The place that opened it commits at the end or rolls back on an exception. So one request is one transaction, and the functions can be combined. Never one session for all requests, since it is not safe for threads and tasks, keeps old values, and holds its transaction open."],
  ["t", "How do you prevent lost updates when working with the ORM?", "The normal way obj.n -= 1 reads in Python and writes a number, so two requests can overwrite each other. For simple counting I assign an expression, obj.n = Cls.n - 1, and the database calculates; a CHECK rule prevents negative values. If I need to decide in Python, I load the row with with_for_update, so the second one waits. For forms that stay open for minutes I use a version column: the UPDATE checks the version, and a StaleDataError tells me that somebody was quicker."],
  ["t", "What is autoflush, why does it exist, and when does it disturb?", "Before each query the session writes its open changes, so that the result includes them. Without it I would add a dish and not find it in the next query. It disturbs when an unfinished object is already in the session: a lookup query then writes it, and a NOT NULL rule fails, with a message that seems to come from the query. The remedy is order: load what is needed, build the object, add it last. If this is not possible, no_autoflush for these few lines."],
  ["t", "Compare the unit of work of SQLAlchemy with an active record such as in Django.", "In Django each object saves itself: save sends SQL at once, and I decide about order and transactions with atomic. In SQLAlchemy objects know nothing about saving. The session notices changes, sorts them, joins equal inserts and writes everything at the flush. That saves statements and makes a task one transaction by nature, and one row is always one object. The price is that one has to know when SQL is sent, and what expired and detached mean. With Django this is more direct, but two objects can stand for the same row."],
  ["t", "A nightly job loads 500,000 rows with one session and gets slower and uses more and more memory. Why, and what do you do?", "The session keeps what I hold on to and everything that has changed or is new, and each autoflush looks through the changed objects. So the work grows with the number of objects. I would go through the rows in portions, with yield_per or by key, commit after each portion and clear the session with expunge_all, or use a new session per portion. If only a calculation is needed, an UPDATE in the database is better. For writing many rows I pass lists of dictionaries to insert instead of making objects."],
  ["c", "A tiny session", "Write `Session(db)` for a dictionary `db` of the form `{id: {\"name\": …}}`. `get(id)` returns an `Obj` with `id` and the fields as attributes, always the same object for the same id, or `None`. `add(obj)` notes a new `Obj(name=\"…\")`. `flush()` writes new objects (id = highest id + 1, starting at 1) and changed ones to `db` and returns the list of what was written, such as `[\"INSERT 3\", \"UPDATE 1\"]`, inserts first. Objects without a real difference are not written. `rollback()` takes back everything since the last `commit()`, also what has been flushed; loaded objects then have their old values again, and new ones have `id = None`. `commit()` flushes.", `class Obj:
    def __init__(self, **fields):
        self.id = None
        self.__dict__.update(fields)

class Session:
    def __init__(self, db):
        self.db = db
    def get(self, id):
        return Obj(**self.db[id])`, `db = {1: {"name": "Soup", "n": 5}, 2: {"name": "Bread", "n": 9}}
s = Session(db)
soup = s.get(1)
assert soup is s.get(1) and soup.id == 1 and soup.name == "Soup" and s.get(99) is None
assert s.flush() == []
soup.n = 4; soup.n = 3
cake = Obj(name="Cake", n=1)
s.add(cake)
assert cake.id is None and 3 not in db and db[1]["n"] == 5, "nothing is written before the flush"
assert s.flush() == ["INSERT 3", "UPDATE 1"]
assert cake.id == 3 and db[3] == {"name": "Cake", "n": 1} and db[1] == {"name": "Soup", "n": 3}
assert s.get(3) is cake and s.flush() == []
soup.n = 3
assert s.flush() == [], "no difference"
s.rollback()
assert db == {1: {"name": "Soup", "n": 5}, 2: {"name": "Bread", "n": 9}}, db
assert soup.n == 5 and cake.id is None and s.get(3) is None
s.add(cake)
soup.n = 0
s.commit()
assert db[3]["name"] == "Cake" and db[1]["n"] == 0
soup.n = 77
s.rollback()
assert soup.n == 0 and db[1]["n"] == 0 and s.get(3) is cake, "the rollback goes back to the commit"
empty = {}
t = Session(empty)
t.add(Obj(name="first"))
assert t.flush() == ["INSERT 1"] and empty == {1: {"name": "first"}}`, `class Obj:
    def __init__(self, **fields):
        self.id = None
        self.__dict__.update(fields)

def fields(obj):
    return {k: v for k, v in vars(obj).items() if k != "id"}

class Session:
    def __init__(self, db):
        self.db, self.map, self.new = db, {}, []
        self._remember()

    def _remember(self):
        self.saved = {key: dict(row) for key, row in self.db.items()}

    def get(self, id):
        if id not in self.map:
            if id not in self.db:
                return None
            obj = Obj(**self.db[id])
            obj.id = id
            self.map[id] = obj
        return self.map[id]

    def add(self, obj):
        if obj.id is None and obj not in self.new:
            self.new.append(obj)

    def flush(self):
        log = []
        for obj in self.new:
            obj.id = max(self.db, default=0) + 1
            self.db[obj.id] = fields(obj)
            self.map[obj.id] = obj
            log.append(f"INSERT {obj.id}")
        self.new = []
        for id, obj in self.map.items():
            if self.db[id] != fields(obj):
                self.db[id] = fields(obj)
                log.append(f"UPDATE {id}")
        return log

    def commit(self):
        self.flush()
        self._remember()

    def rollback(self):
        self.db.clear()
        self.db.update({key: dict(row) for key, row in self.saved.items()})
        self.new = []
        for id, obj in list(self.map.items()):
            if id in self.db:
                for name in fields(obj):
                    delattr(obj, name)
                obj.__dict__.update(self.db[id])
            else:
                del self.map[id]
                obj.id = None`],
  ["c", "Selling tickets", "There are the classes `Show(id, title, free)` and `Ticket(id, show_id, guest)`. Write `sell(session, show_id, guests)`: it sells one ticket for each name in the list and returns the list of the new ticket numbers. If the show does not exist, it raises a `LookupError`, and if there are not enough seats, a `ValueError`; then nothing is changed. The seats must be calculated **in the database** (`free = free - n`, and only if enough are free), so that two sessions do not sell a seat twice. The function does **not** commit.", `def sell(session, show_id, guests):
    show = session.get(Show, show_id)
    show.free -= len(guests)
    tickets = [Ticket(show_id=show_id, guest=g) for g in guests]
    session.add_all(tickets)
    session.commit()
    return [t.id for t in tickets]`, `import os, tempfile
from sqlalchemy import create_engine, func, select
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column
class Base(DeclarativeBase): pass
class Show(Base):
    __tablename__ = "show"
    id: Mapped[int] = mapped_column(primary_key=True)
    title: Mapped[str]
    free: Mapped[int]
class Ticket(Base):
    __tablename__ = "ticket"
    id: Mapped[int] = mapped_column(primary_key=True)
    show_id: Mapped[int]
    guest: Mapped[str]
globals().update(Show=Show, Ticket=Ticket)
engine = create_engine("sqlite:///" + os.path.join(tempfile.mkdtemp(), "t.db"))
Base.metadata.create_all(engine)
with Session(engine) as s:
    s.add(Show(id=1, title="Hamlet", free=5)); s.commit()
def state():
    with Session(engine) as x:
        return x.get(Show, 1).free, x.scalar(select(func.count()).select_from(Ticket))
with Session(engine) as s:
    ids = sell(s, 1, ["Ann", "Bob"])
    assert len(set(ids)) == 2 and all(isinstance(i, int) for i in ids), ids
    assert s.get(Show, 1).free == 3, "the session sees the new number"
    s.rollback()
assert state() == (5, 0), "sell must not commit"
with Session(engine) as a, Session(engine) as b:
    a.get(Show, 1); old = b.get(Show, 1)      # both have seen 5 free seats
    sell(a, 1, ["Ann", "Bob"]); a.commit()
    sell(b, 1, ["Cem"]); b.commit()
assert state() == (2, 3), f"a sale was lost: {state()}"
with Session(engine) as s:
    for args, error in (((1, ["x"] * 3), ValueError), ((9, ["x"]), LookupError)):
        try:
            sell(s, *args)
        except error:
            s.commit()
        else:
            raise AssertionError(f"{error.__name__} expected")
assert state() == (2, 3)
engine.dispose()`, `from sqlalchemy import update

def sell(session, show_id, guests):
    n = len(guests)
    hit = session.execute(update(Show).where(Show.id == show_id, Show.free >= n).values(free=Show.free - n))
    show = session.get(Show, show_id, populate_existing=True)
    if show is None:
        raise LookupError(f"no show {show_id}")
    if hit.rowcount == 0:
        raise ValueError(f"only {show.free} seats left")
    tickets = [Ticket(show_id=show_id, guest=g) for g in guests]
    session.add_all(tickets)
    session.flush()
    return [t.id for t in tickets]`, {"lib":"SQLAlchemy 2"}],
  ["c", "Import with savepoints", "The class `Dish(id, name, price)` has a unique `name`, and `price` must be positive in the database. Write `load(session, rows)`: for each dictionary of `rows` a dish is saved. If the name already exists, its price is changed. A row that breaks a rule of the database is skipped, the others stay. Return `{\"new\": …, \"changed\": …, \"failed\": [positions]}`; a row with the same price as before counts neither as new nor as changed. Do not commit.", `def load(session, rows):
    for row in rows:
        session.add(Dish(**row))
        session.commit()
    return {"new": len(rows), "changed": 0, "failed": []}`, `from sqlalchemy import CheckConstraint, create_engine, event, select
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column
class Base(DeclarativeBase): pass
class Dish(Base):
    __tablename__ = "dish"
    __table_args__ = (CheckConstraint("price > 0"),)
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(unique=True)
    price: Mapped[int]
globals().update(Dish=Dish)
engine = create_engine("sqlite://")
@event.listens_for(engine, "connect")
def _c(dbapi, rec): dbapi.isolation_level = None
@event.listens_for(engine, "begin")
def _b(conn): conn.exec_driver_sql("BEGIN")
Base.metadata.create_all(engine)
with Session(engine) as s:
    s.add_all([Dish(name="Soup", price=5), Dish(name="Bread", price=2)]); s.commit()
    rows = [{"name": "Cake", "price": 4}, {"name": "Soup", "price": 6}, {"name": "Tea", "price": -1}, {"name": "Bread", "price": 2}, {"name": "Bread", "price": 0}, {"name": None, "price": 3}, {"name": "Cake", "price": 7}]
    result = load(s, rows)
    assert result == {"new": 1, "changed": 2, "failed": [2, 4, 5]}, result
    now = {d.name: d.price for d in s.scalars(select(Dish))}
    assert now == {"Soup": 6, "Bread": 2, "Cake": 7}, now
    s.rollback()
    assert {d.name: d.price for d in s.scalars(select(Dish))} == {"Soup": 5, "Bread": 2}, "load must not commit"
    assert load(s, []) == {"new": 0, "changed": 0, "failed": []}`, `from sqlalchemy import select
from sqlalchemy.exc import IntegrityError

def load(session, rows):
    result = {"new": 0, "changed": 0, "failed": []}
    for i, row in enumerate(rows):
        dish = session.scalars(select(Dish).where(Dish.name == row["name"])).one_or_none()
        if dish and dish.price == row["price"]:
            continue
        try:
            with session.begin_nested():
                if dish:
                    dish.price = row["price"]
                else:
                    session.add(Dish(**row))
        except IntegrityError:
            result["failed"].append(i)
        else:
            result["changed" if dish else "new"] += 1
    return result`, {"lib":"SQLAlchemy 2"}],
],
/* == end session-unit-of-work == */
/* == orm-relationships == */
'orm-relationships': [
  ["m", "On which side does the foreign key of a one-to-many relation stand?", ["On the side of the one","On the side of the many","On both sides","In a table of its own"], 1, "Each course knows its one teacher."],
  ["m", "Does adding a `relationship` need a migration?", ["Yes, it creates a column","Yes, it creates a table","Only for lists","No, only a new foreign key does"], 3, "The relationship exists in Python only."],
  ["m", "What does `back_populates` do?", ["It keeps both sides in step, already before any SQL","It loads the children in advance","It deletes the children","It creates the foreign key"], 0, "`ann.courses.append(piano)` also sets `piano.teacher`."],
  ["m", "How do you map one to one?", ["With `uselist=True`","With two foreign keys","With a unique foreign key and a type that is not a list","With `secondary`"], 2, "The unique rule prevents a second row, the type gives one object."],
  ["m", "When is `relationship(secondary=table)` the right choice?", ["When the link has a date","When the link consists of two keys and nothing else","For one to many","For very large lists"], 1, "With data of its own the link becomes a class."],
  ["m", "What is an association object?", ["A list with two types","The object that opens a session","A relationship without a key","A class for the link between two others, with data of its own"], 3, "For example `Enrollment` with a date and an amount."],
  ["m", "What does `association_proxy(\"enrollments\", \"course\")` give?", ["The courses directly, through the enrollments","A second table","A copy of all courses","A join in the database"], 0, "So `pupil.courses` works although the link is a class."],
  ["m", "A parent is deleted, and the relationship has no cascade setting. What does the ORM do with the children?", ["It deletes them","It ignores them","It sets their foreign key to NULL","It asks the user"], 2, "With a NOT NULL column this gives an IntegrityError."],
  ["m", "What does `delete-orphan` do?", ["It deletes parents without children","It deletes a child that is taken out of the list of its parent","It deletes all children on each commit","It prevents deleting"], 1, "It fits parts that have no meaning without the whole."],
  ["m", "Where may `cascade=\"all, delete-orphan\"` stand?", ["On both sides","On the side with the foreign key","Only in many to many","On the side of the whole, with the list of parts"], 3, "On the way back it would delete the whole together with one part."],
  ["m", "Does `cascade=\"all\"` contain `delete-orphan`?", ["No, it has to be written as well","Yes","Only for one to one","Only with `passive_deletes`"], 0, "`all` means save-update, merge, refresh-expire, expunge and delete."],
  ["m", "What is the difference between `cascade` and `ondelete`?", ["There is none","`cascade` is for PostgreSQL only","`cascade` is a rule of the ORM, `ondelete` a rule in the table","`ondelete` is slower"], 2, "Only the rule in the table holds for other programs and for bulk statements."],
  ["m", "What does `passive_deletes=True` say?", ["Children are never deleted","The database deletes the children, so do not load them first","Deleting happens at night","Errors are ignored"], 1, "It belongs together with `ondelete=\"CASCADE\"`."],
  ["m", "`session.execute(delete(Order).where(…))`. What about the ORM cascade to the lines?", ["It works as usual","It works only for the first order","It raises an error in every case","It is not used; only `ondelete` in the table helps"], 3, "The statement goes directly to the database."],
  ["m", "What is needed for a tree in one table?", ["`remote_side=[id]` on the relationship to the parent","`secondary` with the same table","Two tables","`uselist=False` on the children"], 0, "SQLAlchemy has to know which direction is meant."],
  ["m", "`AmbiguousForeignKeysError` appears for a relationship. What is missing?", ["An index","`back_populates`","`foreign_keys`, because two keys point to the same table","A primary key"], 2, "For example teacher and stand-in."],
  ["m", "Why is `account.bookings.append(b)` dangerous with a normal list?", ["It commits at once","The first access loads all bookings of the account","It creates a second account","The booking gets no key"], 1, "Use `WriteOnlyMapped` or add the booking directly."],
  ["m", "You set `course.teacher_id = 3`. What about `course.teacher`, which is already loaded?", ["It changes at once","It becomes None at once","An error is raised","It stays the old object until it is loaded again"], 3, "Better assign the object: `course.teacher = ann`."],
  ["m", "With `delete-orphan`: a course is removed from one list, a query runs, then it is appended to another list. What can happen?", ["The autoflush deletes the course in between","Nothing, it is moved","The query fails","It is in both lists"], 0, "Set the new parent in one step."],
  ["m", "Which foreign keys need an index in PostgreSQL?", ["None, it makes them by itself","Only unique ones","Those that you search by, so practically all of a one-to-many list","Only those with text"], 2, "`teacher.courses` is a search by `teacher_id`."],
  ["o", `from sqlalchemy import ForeignKey
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship
class Base(DeclarativeBase): pass
class T(Base):
    __tablename__ = "t"
    id: Mapped[int] = mapped_column(primary_key=True)
    cs: Mapped[list["C"]] = relationship(back_populates="t")
class C(Base):
    __tablename__ = "c"
    id: Mapped[int] = mapped_column(primary_key=True)
    t_id: Mapped[int] = mapped_column(ForeignKey("t.id"))
    t: Mapped["T"] = relationship(back_populates="cs")
a, b, c = T(), T(), C()
a.cs.append(c)
c.t = b
print(len(a.cs), len(b.cs), c.t_id)`, ["1 1 None","0 1 None","1 0 None","0 1 1"], 1, "Both lists are kept in step. The number comes with the flush.", {"lib":"SQLAlchemy 2"}],
  ["o", `from sqlalchemy import ForeignKey
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship
class Base(DeclarativeBase): pass
class T(Base):
    __tablename__ = "t"
    id: Mapped[int] = mapped_column(primary_key=True)
    cs: Mapped[list["C"]] = relationship()
class C(Base):
    __tablename__ = "c"
    id: Mapped[int] = mapped_column(primary_key=True)
    t_id: Mapped[int] = mapped_column(ForeignKey("t.id"))
print(C.__table__.columns.keys(), T.__table__.columns.keys())`, ["['id', 't_id', 't'] ['id', 'cs']","['id'] ['id', 'cs']","['id', 't_id'] ['id']","['id', 't_id'] ['id', 'cs']"], 2, "A relationship is not a column.", {"lib":"SQLAlchemy 2"}],
  ["o", `from sqlalchemy import ForeignKey, create_engine, select, func
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column, relationship
class Base(DeclarativeBase): pass
class O(Base):
    __tablename__ = "o"
    id: Mapped[int] = mapped_column(primary_key=True)
    ls: Mapped[list["L"]] = relationship(cascade="all, delete-orphan")
class L(Base):
    __tablename__ = "l"
    id: Mapped[int] = mapped_column(primary_key=True)
    o_id: Mapped[int] = mapped_column(ForeignKey("o.id"))
e = create_engine("sqlite://"); Base.metadata.create_all(e)
with Session(e) as s:
    o = O(ls=[L(), L(), L()])
    s.add(o); s.commit()
    o.ls.pop()
    a = s.scalar(select(func.count(L.id)))
    s.delete(o)
    print(a, s.scalar(select(func.count(L.id))))`, ["2 0","3 0","2 2","3 3"], 0, "The removed one is an orphan, the others go with the order. Autoflush runs before each count.", {"lib":"SQLAlchemy 2"}],
  ["o", `from sqlalchemy import ForeignKey, create_engine
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column, relationship
class Base(DeclarativeBase): pass
class O(Base):
    __tablename__ = "o"
    id: Mapped[int] = mapped_column(primary_key=True)
    ls: Mapped[list["L"]] = relationship()
class L(Base):
    __tablename__ = "l"
    id: Mapped[int] = mapped_column(primary_key=True)
    o_id: Mapped[int | None] = mapped_column(ForeignKey("o.id"))
e = create_engine("sqlite://"); Base.metadata.create_all(e)
with Session(e) as s:
    o = O(ls=[L(id=5)])
    s.add(o); s.commit()
    s.delete(o); s.commit()
    x = s.get(L, 5)
    print(x is None, x and x.o_id)`, ["True None","False 1","True 1","False None"], 3, "Without a cascade the child stays, and its key becomes NULL.", {"lib":"SQLAlchemy 2"}],
  ["o", `from sqlalchemy import Column, ForeignKey, Table, create_engine, select, func
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column, relationship
class Base(DeclarativeBase): pass
link = Table("link", Base.metadata, Column("a", ForeignKey("a.id"), primary_key=True), Column("b", ForeignKey("b.id"), primary_key=True))
class B(Base):
    __tablename__ = "b"
    id: Mapped[int] = mapped_column(primary_key=True)
class A(Base):
    __tablename__ = "a"
    id: Mapped[int] = mapped_column(primary_key=True)
    bs: Mapped[list["B"]] = relationship(secondary=link)
e = create_engine("sqlite://"); Base.metadata.create_all(e)
with Session(e) as s:
    a = A(bs=[B(), B()]); s.add(a); s.commit()
    s.delete(a); s.commit()
    print(s.scalar(select(func.count(B.id))), s.scalar(select(func.count(link.c.a))))`, ["0 0","2 0","2 2","0 2"], 1, "The rows of the link table go, the objects on the other side stay.", {"lib":"SQLAlchemy 2"}],
  ["o", `from sqlalchemy import ForeignKey
from sqlalchemy.orm import DeclarativeBase, Mapped, configure_mappers, mapped_column, relationship
class Base(DeclarativeBase): pass
class T(Base):
    __tablename__ = "t"
    id: Mapped[int] = mapped_column(primary_key=True)
class C(Base):
    __tablename__ = "c"
    id: Mapped[int] = mapped_column(primary_key=True)
    a_id: Mapped[int] = mapped_column(ForeignKey("t.id"))
    b_id: Mapped[int] = mapped_column(ForeignKey("t.id"))
    a: Mapped["T"] = relationship()
try:
    configure_mappers()
    print("fine")
except Exception as e:
    print(type(e).__name__)`, ["fine","NoForeignKeysError","AmbiguousForeignKeysError","TypeError"], 2, "Two keys lead to `t`. `foreign_keys=[a_id]` gives the answer.", {"lib":"SQLAlchemy 2"}],
  ["o", `from sqlalchemy import ForeignKey
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship
class Base(DeclarativeBase): pass
class N(Base):
    __tablename__ = "n"
    id: Mapped[int] = mapped_column(primary_key=True)
    p_id: Mapped[int | None] = mapped_column(ForeignKey("n.id"))
    p: Mapped["N | None"] = relationship(back_populates="kids", remote_side=[id])
    kids: Mapped[list["N"]] = relationship(back_populates="p")
root = N(kids=[N(), N(kids=[N()])])
leaf = root.kids[1].kids[0]
print(leaf.p.p is root, root.p, len(leaf.kids))`, ["True None 0","False None 0","True None 1","True root 0"], 0, "The tree works in both directions, before anything is saved.", {"lib":"SQLAlchemy 2"}],
  ["o", `from sqlalchemy import ForeignKey, create_engine
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column, relationship
class Base(DeclarativeBase): pass
class T(Base):
    __tablename__ = "t"
    id: Mapped[int] = mapped_column(primary_key=True)
class C(Base):
    __tablename__ = "c"
    id: Mapped[int] = mapped_column(primary_key=True)
    t_id: Mapped[int] = mapped_column(ForeignKey("t.id"))
    t: Mapped["T"] = relationship()
e = create_engine("sqlite://"); Base.metadata.create_all(e)
with Session(e) as s:
    c = C(t=T(id=1)); s.add_all([c, T(id=2)]); s.commit()
    c.t
    c.t_id = 2
    a = c.t.id
    s.commit()
    print(a, c.t.id)`, ["2 2","1 1","2 1","1 2"], 3, "The number changes the column only. After the commit the object is loaded again.", {"lib":"SQLAlchemy 2"}],
  ["o", `class Parent:
    def __init__(self): self.kids = []
    def add(self, kid):
        if kid.parent: kid.parent.kids.remove(kid)
        kid.parent = self
        self.kids.append(kid)
class Kid:
    parent = None
a, b, k = Parent(), Parent(), Kid()
a.add(k); b.add(k); b.add(k)
print(len(a.kids), len(b.kids), k.parent is b)`, ["1 2 True","1 1 True","0 1 True","0 2 True"], 2, "This is what `back_populates` does for you: a child has one parent, and the lists agree."],
  ["o", `rows = [(1, None, "Wind"), (2, 1, "Flute"), (3, 1, "Trumpet"), (4, 2, "Piccolo")]
kids = {}
for id, parent, name in rows:
    kids.setdefault(parent, []).append((id, name))
def tree(parent=None, depth=0):
    return [d for id, name in kids.get(parent, []) for d in [(name[0], depth), *tree(id, depth + 1)]]
print(tree())`, ["[('W', 0), ('F', 1), ('T', 1), ('P', 2)]","[('W', 0), ('F', 1), ('P', 2), ('T', 1)]","[('W', 0), ('F', 0), ('T', 0), ('P', 0)]","[('P', 2), ('F', 1), ('T', 1), ('W', 0)]"], 1, "One query for all rows, and the tree is built in Python. No query per node."],
  ["o", `from sqlalchemy import ForeignKey, create_engine
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column, relationship
class Base(DeclarativeBase): pass
class T(Base):
    __tablename__ = "t"
    id: Mapped[int] = mapped_column(primary_key=True)
    cs: Mapped[list["C"]] = relationship()
class C(Base):
    __tablename__ = "c"
    id: Mapped[int] = mapped_column(primary_key=True)
    t_id: Mapped[int] = mapped_column(ForeignKey("t.id"))
e = create_engine("sqlite://"); Base.metadata.create_all(e)
with Session(e) as s:
    t = T(cs=[C()]); s.add(t); s.commit()
    s.delete(t)
    try:
        s.commit()
    except IntegrityError as x:
        print(x.orig)`, ["FOREIGN KEY constraint failed","UNIQUE constraint failed: t.id","NOT NULL constraint failed: c.t_id","c.t_id may not be deleted"], 2, "The ORM tries to set the key of the child to NULL.", {"lib":"SQLAlchemy 2"}],
  ["o", `from sqlalchemy import ForeignKey
from sqlalchemy.ext.associationproxy import association_proxy
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship
class Base(DeclarativeBase): pass
class Song(Base):
    __tablename__ = "s"
    id: Mapped[int] = mapped_column(primary_key=True)
    title: Mapped[str]
class Entry(Base):
    __tablename__ = "e"
    id: Mapped[int] = mapped_column(primary_key=True)
    s_id: Mapped[int] = mapped_column(ForeignKey("s.id"))
    p_id: Mapped[int] = mapped_column(ForeignKey("p.id"))
    song: Mapped["Song"] = relationship()
class P(Base):
    __tablename__ = "p"
    id: Mapped[int] = mapped_column(primary_key=True)
    entries: Mapped[list["Entry"]] = relationship()
    songs = association_proxy("entries", "song", creator=lambda s: Entry(song=s))
p = P()
p.songs.append(Song(title="Hey"))
print(len(p.entries), p.entries[0].song.title, len(p.songs))`, ["0 Hey 1","1 Hey 1","1 Hey 0","2 Hey 2"], 1, "The creator makes the entry, and the proxy looks through the entries.", {"lib":"SQLAlchemy 2"}],
  ["t", "Explain what a relationship is and how it differs from a foreign key.", "The foreign key is a column in the table with a rule: the value must exist in the other table. It protects the data for every program. The relationship exists in Python only. It uses the foreign key to give me objects: course.teacher is the teacher, teacher.courses a list. It keeps both sides in step, loads what is missing and sets the numbers on the flush in the right order. Every reference needs a foreign key, but not each one needs a relationship."],
  ["t", "What happens to the children when a parent is deleted? Name all the possibilities.", "Without a setting the ORM loads the children and sets their foreign key to NULL, and with NOT NULL there is an IntegrityError. With cascade \"all, delete-orphan\" the ORM deletes them. With ondelete CASCADE in the table the database does it, and passive_deletes tells the ORM not to load them first. SET NULL and RESTRICT are the other rules of the database. Before I choose, I ask what should happen: do they go along, live on, or must the deletion be refused?"],
  ["t", "What is the difference between `delete` and `delete-orphan`?", "delete concerns the parent: if it is deleted, its children are deleted as well. delete-orphan concerns the link: if a child is taken out of the list, or the list is replaced, it is deleted although the parent stays. Without it, the child would only lose its key. So delete-orphan is right for true parts such as the lines of an order. The value all does not contain it, so both are written: \"all, delete-orphan\". It stands only on the side of the whole."],
  ["t", "When do you use `secondary`, and when a class for the link?", "secondary is enough if the link consists of the two keys, such as articles and tags. The table stays invisible, and I append and remove objects. As soon as the link has something of its own, a date, an amount, a role or an order, I make a class with two foreign keys and one to many from both sides. With an association proxy the short way stays possible. Since such data nearly always comes later, I begin with the class if I am in doubt, because changing it later concerns all the code."],
  ["t", "Explain the difference between `cascade` in the ORM and `ondelete` in the table. Which do you use?", "cascade is carried out by SQLAlchemy with session.delete: it loads the children and deletes them one after the other or in packs. It knows nothing about statements such as delete(Order) or about other programs. ondelete is part of the foreign key, so the database does it for everyone, in one statement. For true parts I use both, with passive_deletes=True so that nothing is loaded unnecessarily. In SQLite I must switch on foreign keys for each connection, otherwise ondelete has no effect."],
  ["t", "Why can a relationship to a very large table be dangerous, and what do you do?", "A normal list is loaded completely at the first access, also for append, len or a test whether it is empty. With a hundred thousand rows this costs seconds and much memory, and it happens suddenly when the data grows. Either I leave out the list and only keep the reference from the child, with a query that has a limit. Or I use WriteOnlyMapped: I can add and remove, and for reading I get a select which I extend with where, order_by and limit."],
  ["t", "How do you map a tree of categories, and what are the traps?", "The table has a parent_id that points to its own key and may be NULL for the root. The relationship parent gets remote_side=[id], and children is the other side with back_populates. Traps: a loop through the children sends one query per node, so for a whole branch I use a recursive CTE or load all rows and build the tree in Python. And the database does not prevent a circle, so before moving a node I check that the new parent does not lie below it."],
  ["t", "A colleague puts `cascade=\"all, delete-orphan\"` on every relationship “so that deleting works”. What do you say?", "That is dangerous. On the way back from the part to the whole, deleting a line would delete the order, and with it all other lines. With many to many a shared object would be deleted that others still use. And where the error on deleting was right, such as for a teacher with paid courses, the cascade now removes data silently. I would go through each relation and ask whether the child is really a part. Only then does it get a cascade; the others get a check with a clear message."],
  ["t", "You get the warning that a relationship “will copy column … which conflicts with relationship(s)”. What is behind it?", "Two relationships write the same foreign key and do not know about each other. Usually back_populates is missing, so the two sides are independent. Or a link table is mapped twice, once with secondary and once as a class. The danger is that one of them overwrites what the other has set. I add back_populates on both sides, or mark one as viewonly=True if it is only for reading. I use the parameter overlaps only when I have understood why both are needed."],
  ["t", "How do you decide which relationships and lists a class should have?", "I ask which objects are changed and saved together. An order and its lines are such a unit, so there I have a list with a cascade. Between units, such as order and customer, a reference in one direction is enough. A list of all orders at the customer invites somebody to load thousands of rows, so I write a query with a name and a limit instead. Fewer relationships mean fewer hidden queries and shorter cascades, and a class remains readable."],
  ["c", "Both sides in step", "Write the descriptor idea behind `back_populates` without SQLAlchemy. `Teacher(name)` has `courses`, `Course(title, teacher=None)` has `teacher`. After each of these actions both sides agree: `course.teacher = t` (also `None`), `t.courses.append(c)`, `t.courses.remove(c)`, `t.courses = [...]` (replaces the list; those left out have no teacher any more). A course is never in two lists and never twice in one. `courses` can be used like a list (length, loop, index, `in`), and `remove` of a course that is not in it raises a `ValueError`.", `class Teacher:
    def __init__(self, name):
        self.name = name
        self.courses = []

class Course:
    def __init__(self, title, teacher=None):
        self.title = title
        self.teacher = teacher`, `ann, bob = Teacher("Ann"), Teacher("Bob")
piano, violin, flute = Course("Piano", ann), Course("Violin"), Course("Flute")
assert list(ann.courses) == [piano] and violin.teacher is None
ann.courses.append(violin)
assert violin.teacher is ann and len(ann.courses) == 2 and ann.courses[1] is violin
violin.teacher = bob
assert list(ann.courses) == [piano] and list(bob.courses) == [violin]
bob.courses.append(piano)
assert list(ann.courses) == [] and piano.teacher is bob and piano in bob.courses
bob.courses.append(piano)
piano.teacher = bob
assert len(bob.courses) == 2, "never twice"
bob.courses.remove(violin)
assert violin.teacher is None and list(bob.courses) == [piano]
try:
    bob.courses.remove(violin)
except ValueError:
    pass
else:
    raise AssertionError("ValueError expected")
ann.courses = [violin, piano]
assert [c.title for c in ann.courses] == ["Violin", "Piano"] and list(bob.courses) == [] and piano.teacher is ann
ann.courses = [flute, violin]
assert piano.teacher is None and flute.teacher is ann and list(ann.courses) == [flute, violin]
flute.teacher = None
assert list(ann.courses) == [violin]
ann.courses = []
assert violin.teacher is None and len(ann.courses) == 0`, `from collections.abc import Sequence

class Courses(Sequence):
    def __init__(self, owner):
        self._owner, self._items = owner, []
    def __len__(self):
        return len(self._items)
    def __getitem__(self, i):
        return self._items[i]
    def append(self, course):
        course.teacher = self._owner
    def remove(self, course):
        if course not in self._items:
            raise ValueError("not in the list")
        course.teacher = None

class Teacher:
    def __init__(self, name):
        self.name = name
        self._courses = Courses(self)
    @property
    def courses(self):
        return self._courses
    @courses.setter
    def courses(self, new):
        new = list(new)
        for course in list(self._courses):
            course.teacher = None
        for course in new:
            course.teacher = self

class Course:
    def __init__(self, title, teacher=None):
        self.title, self._teacher = title, None
        self.teacher = teacher
    @property
    def teacher(self):
        return self._teacher
    @teacher.setter
    def teacher(self, new):
        if new is self._teacher:
            return
        if self._teacher is not None:
            self._teacher.courses._items.remove(self)
        self._teacher = new
        if new is not None:
            new.courses._items.append(self)`],
  ["c", "Playlist and songs", "Write the classes `Playlist` (table `playlist`: `id`, `name`), `Song` (table `song`: `id`, `title`) and `Entry` (table `entry`) for the link, with a `position`. The same song may be in a playlist more than once, but a position only once. `playlist.entries` is sorted by position, `playlist.songs` gives the songs in this order, and `playlist.add(song)` puts one at the end (positions 1, 2, …). An entry taken out of `entries` is deleted, and entries go with their playlist; songs always stay. A song that is still in a playlist cannot be deleted (`IntegrityError`).", `from sqlalchemy import Column, ForeignKey, Table
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship

class Base(DeclarativeBase):
    pass

entry = Table("entry", Base.metadata, Column("playlist_id", ForeignKey("playlist.id"), primary_key=True), Column("song_id", ForeignKey("song.id"), primary_key=True))

class Song(Base):
    __tablename__ = "song"
    id: Mapped[int] = mapped_column(primary_key=True)
    title: Mapped[str]

class Playlist(Base):
    __tablename__ = "playlist"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]
    songs: Mapped[list["Song"]] = relationship(secondary=entry)
    def add(self, song):
        self.songs.append(song)`, `from sqlalchemy import create_engine, event, func, select, text
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
engine = create_engine("sqlite://")
event.listen(engine, "connect", lambda c, r: c.execute("PRAGMA foreign_keys = ON"))
Base.metadata.create_all(engine)
with Session(engine) as s:
    a, b, c = Song(title="A"), Song(title="B"), Song(title="C")
    p = Playlist(name="Run")
    for song in (a, b, a, c):
        p.add(song)
    s.add(p)
    s.commit()
    titles = lambda: [x.title for x in p.songs]
    assert titles() == ["A", "B", "A", "C"] and [e.position for e in p.entries] == [1, 2, 3, 4]
    p.entries.remove(p.entries[1])
    s.commit()
    assert titles() == ["A", "A", "C"]
    p.add(b)
    s.commit()
    assert titles() == ["A", "A", "C", "B"] and p.entries[-1].position == 5
    assert s.scalar(select(func.count()).select_from(Entry)) == 4 and s.scalar(select(func.count()).select_from(Song)) == 3
    try:
        s.execute(text("INSERT INTO entry (playlist_id, song_id, position) VALUES (:p, :s, 1)"), {"p": p.id, "s": b.id})
    except IntegrityError:
        s.rollback()
    else:
        raise AssertionError("position 1 is taken")
    s.delete(s.get(Song, a.id))
    try:
        s.commit()
    except IntegrityError:
        s.rollback()
    else:
        raise AssertionError("the song is still in use")
    s.delete(p)
    s.commit()
    assert s.scalar(select(func.count()).select_from(Entry)) == 0 and s.scalar(select(func.count()).select_from(Song)) == 3`, `from sqlalchemy import ForeignKey, UniqueConstraint
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship

class Base(DeclarativeBase):
    pass

class Song(Base):
    __tablename__ = "song"
    id: Mapped[int] = mapped_column(primary_key=True)
    title: Mapped[str]

class Entry(Base):
    __tablename__ = "entry"
    __table_args__ = (UniqueConstraint("playlist_id", "position"),)
    id: Mapped[int] = mapped_column(primary_key=True)
    playlist_id: Mapped[int] = mapped_column(ForeignKey("playlist.id", ondelete="CASCADE"))
    song_id: Mapped[int] = mapped_column(ForeignKey("song.id", ondelete="RESTRICT"), index=True)
    position: Mapped[int]
    song: Mapped["Song"] = relationship()
    playlist: Mapped["Playlist"] = relationship(back_populates="entries")

class Playlist(Base):
    __tablename__ = "playlist"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]
    entries: Mapped[list["Entry"]] = relationship(back_populates="playlist", cascade="all, delete-orphan", order_by="Entry.position")

    @property
    def songs(self):
        return [e.song for e in self.entries]

    def add(self, song):
        last = max((e.position for e in self.entries), default=0)
        self.entries.append(Entry(song=song, position=last + 1))`, {"lib":"SQLAlchemy 2"}],
  ["c", "Moving in a tree", "There is the class `Node(id, name, parent_id, parent, children)`. Write `move(session, node, new_parent)`: it hangs `node` below `new_parent` (`None` makes it a root). If this would make a circle (the new parent is the node itself or lies somewhere below it), it raises a `ValueError` and changes nothing. Also write `path(node)`, which returns the names from the root to the node, joined by `\" / \"`. No commit.", `def move(session, node, new_parent):
    node.parent = new_parent

def path(node):
    return node.name`, `from sqlalchemy import ForeignKey, create_engine
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column, relationship
class Base(DeclarativeBase): pass
class Node(Base):
    __tablename__ = "node"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]
    parent_id: Mapped[int | None] = mapped_column(ForeignKey("node.id"))
    parent: Mapped["Node | None"] = relationship(back_populates="children", remote_side=[id])
    children: Mapped[list["Node"]] = relationship(back_populates="parent")
engine = create_engine("sqlite://")
Base.metadata.create_all(engine)
with Session(engine) as s:
    s.add(Node(id=1, name="All", children=[Node(id=2, name="Wind", children=[Node(id=3, name="Flute", children=[Node(id=4, name="Piccolo")])]), Node(id=5, name="Strings")]))
    s.commit()
    n = {i: s.get(Node, i) for i in range(1, 6)}
    assert path(n[4]) == "All / Wind / Flute / Piccolo" and path(n[1]) == "All"
    for a, b in ((2, 4), (2, 2), (1, 3)):
        old = n[a].parent
        try:
            move(s, n[a], n[b])
        except ValueError:
            pass
        else:
            raise AssertionError(f"circle: {a} below {b}")
        assert n[a].parent is old and not s.dirty, "nothing may be changed"
    move(s, n[3], n[5])
    assert path(n[4]) == "All / Strings / Flute / Piccolo" and n[3] not in n[2].children
    move(s, n[2], n[3])
    assert path(n[2]) == "All / Strings / Flute / Wind", "Wind no longer contains Flute, so this is allowed"
    move(s, n[3], None)
    assert path(n[4]) == "Flute / Piccolo"
    s.flush()
    assert n[3].parent_id is None and n[2].parent_id == 3
    s.rollback()
    assert path(n[4]) == "All / Wind / Flute / Piccolo", "move must not commit"`, `def ancestors(node):
    while node is not None:
        yield node
        node = node.parent

def move(session, node, new_parent):
    if any(above is node for above in ancestors(new_parent)):
        raise ValueError(f"{node.name} cannot hang below itself")
    node.parent = new_parent

def path(node):
    return " / ".join(n.name for n in reversed(list(ancestors(node))))`, {"lib":"SQLAlchemy 2"}],
],
/* == end orm-relationships == */
/* == loading-strategies == */
'loading-strategies': [
  ["m", "What is the N+1 problem?", ["A list with one entry too many","One query for a list and then one more for each of its N entries","N users who send one query each","A key that was given twice"], 1, "Each query is quick, but every one has to travel."],
  ["m", "What does the default `lazy=\"select\"` do?", ["It loads everything with the first query","It never loads anything","It raises an error on access","It loads the relationship on the first access"], 3, "Good for a single object, bad in a loop."],
  ["m", "How does `selectinload` load the comments of 50 articles?", ["With one second query that uses `IN` with the keys","With 50 queries at the same time","With a join in the first query","With a subquery per row"], 0, "So one more query per level."],
  ["m", "How does `joinedload` load the author?", ["With a second query","From the identity map only","With a LEFT OUTER JOIN in the same query","With a view"], 2, "For a reference to one object the number of rows stays the same."],
  ["m", "Which rule for choosing is right in most cases?", ["Always joined","Joined for one object, selectin for lists","Selectin for one object, joined for lists","Always lazy"], 1, "A join over a list repeats the parent for each child."],
  ["m", "Two lists with 300 and 10 entries are loaded with `joinedload`. How many rows come for one article?", ["300","310","10","3,000"], 3, "The two lists are combined with each other."],
  ["m", "Why does SQLAlchemy 2.0 demand `.unique()` after a joined list?", ["Because the parent comes once per child, and you should notice it","Because keys may be missing","For sorting","Because of the types"], 0, "With `selectinload` no row comes twice."],
  ["m", "What does `raiseload(\"*\")` do?", ["It loads all relationships","It raises the limit of rows","An access to anything that was not loaded raises an error","It repeats failed queries"], 2, "A forgotten option shows itself at once."],
  ["m", "What is the advantage of `lazy=\"raise\"` in the mapping?", ["Queries become shorter","Nobody can cause hidden queries by accident","Lists are sorted","Objects need less memory"], 1, "Each query has to say what it needs."],
  ["m", "Why is `lazy=\"selectin\"` in the mapping often a bad idea?", ["It does not work with lists","It is slower than lazy for lists","It needs an index","It loads the relationship on every occasion, also when nobody needs it"], 3, "And such settings form chains. Decide in the query."],
  ["m", "A page only shows the number of comments. What is best?", ["`count` with `group_by`, or a stored number","`selectinload` and `len`","`joinedload` and `len`","One `count` query per article"], 0, "Do not load rows that you only count."],
  ["m", "What does `selectinload(A.comments.and_(Comment.approved))` give?", ["All comments, the approved ones first","Only articles with approved comments","All articles, with only the approved comments in the list","An error"], 2, "The list is incomplete then, so use it only for showing."],
  ["m", "What is `contains_eager` for?", ["It checks whether a list contains something","It says that your own join already contains the related object","It loads everything in the background","It replaces `where`"], 1, "So the author is not joined twice."],
  ["m", "`select(Article).join(Article.comments).limit(10)` gives fewer than ten different articles. Why?", ["`limit` is only a hint","Some articles are deleted","The session forgets some","The join makes one row per comment, and `limit` counts rows"], 3, "Use `Article.comments.any(…)` for filtering."],
  ["m", "What does `Article.comments.any(Comment.author == \"Ann\")` become in SQL?", ["An EXISTS with a subquery","A LEFT OUTER JOIN","A GROUP BY","A UNION"], 0, "So no article comes twice."],
  ["m", "For a list that is only shown, what is quickest?", ["Objects with `defer`","Objects with `lazy=\"joined\"`","`select(Article.id, Article.title)`: rows instead of objects","`session.get` for each"], 2, "No identity map, no tracking, no hidden loading."],
  ["m", "Why does a test with a single article not find N+1?", ["The test is too quick","With one article it is only one additional query","Tests do not send queries","The identity map is switched off"], 1, "Test with several articles by different authors."],
  ["m", "What should a test for N+1 check?", ["That the page takes less than a second","That no query is sent","That the result is right","That the number of queries does not grow with the number of rows"], 3, "For example the same number for 2 and for 20 articles."],
  ["m", "Ten articles have the same author and are loaded lazily. How many queries are sent for the authors?", ["1","10","0","11"], 0, "After the first one the author is in the identity map."],
  ["m", "A helper `category_of(session, id)` is called in a loop. What helps?", ["`selectinload` on the helper","A larger pool","Collect the ids, load all with one `IN`, and use a dictionary","`raiseload` in the helper"], 2, "No relationship is involved, so no loader can help."],
  ["o", `trips = lambda n: 1 + n
print(trips(50) * 20, "ms", 2 * 20, "ms")`, ["1000 ms 40 ms","1020 ms 40 ms","1020 ms 20 ms","50 ms 2 ms"], 1, "51 trips of 20 ms against two."],
  ["o", `comments = [(1, "a"), (3, "b"), (1, "c")]
by = {}
for article, text in comments:
    by.setdefault(article, []).append(text)
print([by.get(i, []) for i in (1, 2, 3)])`, ["[['a'], [], ['b']]","[['a', 'c'], ['b']]","[['a', 'c'], [], ['b']]","[['a', 'c'], None, ['b']]"], 2, "This is what `selectinload` does with the rows of the second query."],
  ["o", `articles = {1: ["c1", "c2", "c3"], 2: ["c4"], 3: []}
rows = [(a, c) for a, cs in articles.items() for c in cs]
print(len(rows), len({a for a, c in rows[:3]}))`, ["4 1","4 3","3 1","5 2"], 0, "An inner join drops article 3, and the first three rows are all article 1."],
  ["o", `from sqlalchemy import ForeignKey, create_engine, event, select
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column, relationship, selectinload
class Base(DeclarativeBase): pass
class A(Base):
    __tablename__ = "a"
    id: Mapped[int] = mapped_column(primary_key=True)
    bs: Mapped[list["B"]] = relationship()
class B(Base):
    __tablename__ = "b"
    id: Mapped[int] = mapped_column(primary_key=True)
    a_id: Mapped[int] = mapped_column(ForeignKey("a.id"))
e = create_engine("sqlite://"); Base.metadata.create_all(e)
with Session(e) as s:
    s.add_all([A(bs=[B()]) for _ in range(6)]); s.commit()
n = []
event.listen(e, "before_cursor_execute", lambda *a: n.append(1))
def count(*opts):
    n.clear()
    with Session(e) as s:
        sum(len(a.bs) for a in s.scalars(select(A).options(*opts)))
    return len(n)
print(count(), count(selectinload(A.bs)))`, ["6 1","7 1","12 2","7 2"], 3, "Lazy: 1 + 6. With `selectinload`: one per level.", {"lib":"SQLAlchemy 2"}],
  ["o", `from sqlalchemy import ForeignKey, create_engine, event, select
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column, relationship
class Base(DeclarativeBase): pass
class P(Base):
    __tablename__ = "p"
    id: Mapped[int] = mapped_column(primary_key=True)
class A(Base):
    __tablename__ = "a"
    id: Mapped[int] = mapped_column(primary_key=True)
    p_id: Mapped[int] = mapped_column(ForeignKey("p.id"))
    p: Mapped["P"] = relationship()
e = create_engine("sqlite://"); Base.metadata.create_all(e)
with Session(e) as s:
    x, y = P(), P()
    s.add_all([A(p=x), A(p=x), A(p=x), A(p=y)]); s.commit()
n = []
event.listen(e, "before_cursor_execute", lambda *a: n.append(1))
with Session(e) as s:
    [a.p.id for a in s.scalars(select(A))]
print(len(n))`, ["5","3","1","2"], 1, "One for the list and one for each different person.", {"lib":"SQLAlchemy 2"}],
  ["o", `from sqlalchemy import ForeignKey, create_engine, select
from sqlalchemy.exc import InvalidRequestError
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column, relationship
class Base(DeclarativeBase): pass
class A(Base):
    __tablename__ = "a"
    id: Mapped[int] = mapped_column(primary_key=True)
    bs: Mapped[list["B"]] = relationship(lazy="raise")
class B(Base):
    __tablename__ = "b"
    id: Mapped[int] = mapped_column(primary_key=True)
    a_id: Mapped[int] = mapped_column(ForeignKey("a.id"))
e = create_engine("sqlite://"); Base.metadata.create_all(e)
with Session(e) as s:
    s.add(A(id=1)); s.commit()
    a = s.get(A, 1)
    try:
        print(a.id, len(a.bs))
    except InvalidRequestError:
        print("not loaded")`, ["1 0","1 None","not loaded","0"], 2, "After the commit the list is expired, and loading it lazily is forbidden.", {"lib":"SQLAlchemy 2"}],
  ["o", `from sqlalchemy import ForeignKey, create_engine, select
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column, relationship
class Base(DeclarativeBase): pass
class A(Base):
    __tablename__ = "a"
    id: Mapped[int] = mapped_column(primary_key=True)
    bs: Mapped[list["B"]] = relationship()
class B(Base):
    __tablename__ = "b"
    id: Mapped[int] = mapped_column(primary_key=True)
    a_id: Mapped[int] = mapped_column(ForeignKey("a.id"))
e = create_engine("sqlite://"); Base.metadata.create_all(e)
with Session(e) as s:
    s.add_all([A(bs=[B(), B(), B()]), A(bs=[B()]), A()]); s.commit()
    j = s.scalars(select(A).join(A.bs)).all()
    w = s.scalars(select(A).where(A.bs.any())).all()
    print(len(j), len(w))`, ["4 2","2 2","3 3","4 4"], 0, "The join gives a row per child, `any` a row per parent.", {"lib":"SQLAlchemy 2"}],
  ["o", `from sqlalchemy import ForeignKey, create_engine, select
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, joinedload, mapped_column, relationship
class Base(DeclarativeBase): pass
class A(Base):
    __tablename__ = "a"
    id: Mapped[int] = mapped_column(primary_key=True)
    bs: Mapped[list["B"]] = relationship()
class B(Base):
    __tablename__ = "b"
    id: Mapped[int] = mapped_column(primary_key=True)
    a_id: Mapped[int] = mapped_column(ForeignKey("a.id"))
e = create_engine("sqlite://"); Base.metadata.create_all(e)
with Session(e) as s:
    s.add_all([A(bs=[B(), B()]), A()]); s.commit()
    q = select(A).options(joinedload(A.bs))
    try:
        print(len(s.scalars(q).all()))
    except Exception as x:
        print(type(x).__name__, len(s.scalars(q).unique().all()))`, ["3","2","InvalidRequestError 3","InvalidRequestError 2"], 3, "A joined list must be made unique, and then there are two parents.", {"lib":"SQLAlchemy 2"}],
  ["o", `from sqlalchemy import ForeignKey, create_engine, select
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column, relationship, selectinload
class Base(DeclarativeBase): pass
class A(Base):
    __tablename__ = "a"
    id: Mapped[int] = mapped_column(primary_key=True)
    bs: Mapped[list["B"]] = relationship()
class B(Base):
    __tablename__ = "b"
    id: Mapped[int] = mapped_column(primary_key=True)
    ok: Mapped[bool]
    a_id: Mapped[int] = mapped_column(ForeignKey("a.id"))
e = create_engine("sqlite://"); Base.metadata.create_all(e)
with Session(e) as s:
    s.add_all([A(bs=[B(ok=True), B(ok=False)]), A(bs=[B(ok=False)])]); s.commit()
with Session(e) as s:
    print([len(a.bs) for a in s.scalars(select(A).options(selectinload(A.bs.and_(B.ok))).order_by(A.id))])`, ["[2, 1]","[1, 0]","[1]","[1, 1]"], 1, "All parents stay, only the lists are filtered.", {"lib":"SQLAlchemy 2"}],
  ["o", `class Lazy:
    def __init__(self, f): self.f = f
    def __set_name__(self, o, n): self.n = n
    def __get__(self, obj, t=None):
        obj.__dict__[self.n] = v = self.f(obj)
        return v
log = []
class A:
    author = Lazy(lambda self: log.append("load") or "Ann")
a, b = A(), A()
print(a.author, a.author, b.author, len(log))`, ["Ann Ann Ann 3","Ann Ann Ann 1","Ann Ann Ann 2","Ann None Ann 2"], 2, "The first access loads and keeps the value in the object. Each object loads for itself."],
  ["o", `from sqlalchemy import create_engine, event, select
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, load_only, mapped_column
class Base(DeclarativeBase): pass
class A(Base):
    __tablename__ = "a"
    id: Mapped[int] = mapped_column(primary_key=True)
    t: Mapped[str]
    text: Mapped[str]
e = create_engine("sqlite://"); Base.metadata.create_all(e)
with Session(e) as s:
    s.add_all([A(t="x", text="y") for _ in range(3)]); s.commit()
n = []
event.listen(e, "before_cursor_execute", lambda *a: n.append(1))
with Session(e) as s:
    xs = s.scalars(select(A).options(load_only(A.t))).all()
    a = len(n); [x.t for x in xs]
    b = len(n); [x.text for x in xs]
    print(a, b, len(n))`, ["1 1 4","1 1 1","1 4 4","1 1 2"], 0, "The column that was left out is loaded on access, one query per object.", {"lib":"SQLAlchemy 2"}],
  ["o", `from sqlalchemy import ForeignKey, create_engine, select
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, joinedload, mapped_column, relationship, selectinload
class Base(DeclarativeBase): pass
class P(Base):
    __tablename__ = "p"
    id: Mapped[int] = mapped_column(primary_key=True)
class A(Base):
    __tablename__ = "a"
    id: Mapped[int] = mapped_column(primary_key=True)
    p_id: Mapped[int] = mapped_column(ForeignKey("p.id"))
    p: Mapped["P"] = relationship()
q = select(A)
print(["JOIN" in str(x) for x in (q, q.options(selectinload(A.p)), q.options(joinedload(A.p)))])`, ["[False, True, True]","[True, True, True]","[False, False, True]","[False, False, False]"], 2, "Only `joinedload` changes the first query. `selectinload` sends a second one.", {"lib":"SQLAlchemy 2"}],
  ["t", "Explain the N+1 problem and how you find it.", "One query fetches a list of N objects, and then an access to a relationship in the loop sends one more query for each. Every single query is quick, but each has to travel to the server and back, so 101 trips of 20 milliseconds are two seconds. On my own computer I do not notice it. I find it by echo=True or by the number of queries per request in log and traces: many equal statements with different keys. In a test I count the queries for 2 and for 20 rows; the number has to be the same."],
  ["t", "Compare `selectinload` and `joinedload`.", "selectinload sends a second query with the keys of the parents in an IN. No row comes twice, limit and order of the first query stay as they are, and it costs one more trip per level. joinedload fetches everything in one query with an outer join. For a reference to one object this is ideal, since the number of rows does not change. For lists the parent is repeated for each child, and two lists multiply each other. So: joined for one, selectin for many."],
  ["t", "What is `raiseload` good for, and where would you use it?", "It forbids lazy loading: an access to something that was not loaded raises an error instead of silently sending a query. So a forgotten option is noticed in the first test, at the line that causes it, and not months later as a slow page. In new projects I set lazy=\"raise\" for the relationships in the mapping, so that every query says what it needs. In old projects I begin with raiseload on the slowest pages. For asyncio it is useful anyway, because lazy loading fails there."],
  ["t", "Should the way of loading be set in the mapping or in the query?", "In the query, because only there it is known what is needed: the list needs the author, the detail page the comments, and renaming needs nothing. A setting in the mapping holds for every query from now on, and several of them form chains that pull half of the database along. The mapping stays careful with lazy or raise. An exception are small references that are always needed. To avoid repeating options, I give them a name or put the whole query into a function."],
  ["t", "A page shows articles with the number of their comments. Which ways are there, and which do you choose?", "Loading all comments and calling len is the worst, even with selectinload, since thousands of rows travel only to be counted. A count query per article is N+1. Good is one query with an outer join, count and group_by, or a subquery for the number. If the page is called very often, I keep the number in a column of the article, which is changed in the same transaction as the comments. A column_property or a hybrid can make the count available as an attribute."],
  ["t", "Why can a join together with `limit` give wrong pages, and how do you do it right?", "A join to a list makes one row per child, and limit counts rows. So ten rows may be only two articles, and the second page repeats some of them. If I join only to filter, I use any, which becomes EXISTS and keeps one row per article. If I want to load the list, I use selectinload, which leaves the first query alone; joinedload puts the limit into a subquery by itself. For counting I group by the article. distinct also works but gives the database more work."],
  ["t", "In which places does N+1 hide, apart from visible loops?", "In templates, which are far away from the query. In __repr__ methods that print a related object, so that each log line sends a query. In properties that look like columns but count or load something. In schemas for JSON with nested objects, which touch every attribute. And in helpers that get an id and call session.get, used in a loop. For these no loader helps: I collect the ids, load all rows with one IN, and look them up in a dictionary."],
  ["t", "When is it better to select columns instead of objects?", "Whenever something is only read: lists, exports, reports, numbers. select(Article.id, Article.title) gives rows, which are quicker to make than objects and need less memory, as there is no identity map and no tracking of changes. Large columns such as the text stay in the database. And nothing can be loaded later, so N+1 is impossible. Objects are right when I want to change something or need the methods of the class. In between there is load_only with raiseload=True."],
  ["t", "What are the risks of a filtered relationship, such as only approved comments?", "The list in the object is incomplete, but the object looks the same as always. If another function in the same session calculates with len or a sum, the result is wrong without an error. Because of the identity map it really is the same object. Replacing or changing such a list with a delete-orphan cascade is worse still. So I use it only for showing, in a session of its own, or I query the comments separately and pass them to the template as a value with a clear name."],
  ["t", "How do you write a test that protects against N+1 for good?", "I use an event before_cursor_execute on the engine to collect all statements, wrapped in a context manager. The test makes data with several parents, different references and several children each, in a separate session, so that the identity map is empty. Then it calls the function with 2 and with 20 parents and requires the same number of queries. A fixed upper limit is also good, since it shows new queries in the review. It is important to use the result completely, including the JSON, because loading happens on access."],
  ["c", "Load in packs", "Write `load_children(fetch, ids, size=500)`, the core of `selectinload`. `fetch(list_of_ids)` returns rows `(parent_id, child)` for at most `size` ids; call it as seldom as possible, never with an empty list, and never twice for the same id. The result is a dictionary in which every id from `ids` has a list, in the order of the rows, also an empty one. `ids` may be any iterable and contain duplicates; the order of the keys is that of the first occurrence.", `def load_children(fetch, ids, size=500):
    return {i: [c for p, c in fetch([i])] for i in ids}`, `calls = []
data = {i: [f"c{i}{k}" for k in range(i % 3)] for i in range(2000)}
def fetch(ids):
    calls.append(list(ids))
    return ((i, c) for i in reversed(ids) for c in data[i])
assert load_children(fetch, [4, 2, 3, 2]) == {4: ["c40"], 2: ["c20", "c21"], 3: []}
assert calls == [[4, 2, 3]], calls
assert list(load_children(fetch, iter([5, 1, 5]))) == [5, 1]
calls.clear()
got = load_children(fetch, range(1200))
assert [len(c) for c in calls] == [500, 500, 200] and got[1199] == data[1199] and len(got) == 1200
calls.clear()
assert load_children(fetch, []) == {} and calls == []
assert load_children(fetch, range(4), size=2)[2] == ["c20", "c21"] and len(calls) == 2`, `from itertools import batched

def load_children(fetch, ids, size=500):
    result = {i: [] for i in ids}
    for pack in batched(list(result), size):
        for parent, child in fetch(list(pack)):
            result[parent].append(child)
    return result`],
  ["c", "The front page", "There are the classes `Author(id, name)`, `Article(id, title, text, author_id, author, comments)` and `Comment(id, article_id, text)`. Write `front_page(session, limit=10)`: a list of dictionaries `{\"title\", \"author\", \"comments\"}` for the latest articles (highest `id` first), where `comments` is the **number** of comments (also 0). Only one query may be sent, and the column `text` must not be loaded.", `def front_page(session, limit=10):
    articles = session.scalars(select(Article).order_by(Article.id.desc()).limit(limit))
    return [{"title": a.title, "author": a.author.name, "comments": len(a.comments)} for a in articles]`, `from sqlalchemy import ForeignKey, create_engine, event, select
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column, relationship
class Base(DeclarativeBase): pass
class Author(Base):
    __tablename__ = "author"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]
class Article(Base):
    __tablename__ = "article"
    id: Mapped[int] = mapped_column(primary_key=True)
    title: Mapped[str]
    text: Mapped[str]
    author_id: Mapped[int] = mapped_column(ForeignKey("author.id"))
    author: Mapped["Author"] = relationship()
    comments: Mapped[list["Comment"]] = relationship()
class Comment(Base):
    __tablename__ = "comment"
    id: Mapped[int] = mapped_column(primary_key=True)
    article_id: Mapped[int] = mapped_column(ForeignKey("article.id"))
    text: Mapped[str]
globals().update(Author=Author, Article=Article, Comment=Comment, select=select)
engine = create_engine("sqlite://")
Base.metadata.create_all(engine)
with Session(engine) as s:
    s.add_all([Article(id=i, title=f"T{i % 4}", text="long", author=Author(name=f"P{i}"), comments=[Comment(text="c") for _ in range(i % 3)]) for i in range(1, 15)])
    s.commit()
sent = []
event.listen(engine, "before_cursor_execute", lambda c, cu, q, *a: sent.append(q))
with Session(engine) as s:
    got = front_page(s)
assert len(sent) == 1, f"{len(sent)} queries"
assert "article.text" not in sent[0]
assert got == [{"title": f"T{i % 4}", "author": f"P{i}", "comments": i % 3} for i in range(14, 4, -1)], got
with Session(engine) as s:
    assert [d["author"] for d in front_page(s, limit=2)] == ["P14", "P13"]`, `from sqlalchemy import func, select

def front_page(session, limit=10):
    stmt = (select(Article.title, Author.name.label("author"), func.count(Comment.id).label("comments"))
            .join(Article.author)
            .outerjoin(Article.comments)
            .group_by(Article.id, Article.title, Author.name)
            .order_by(Article.id.desc())
            .limit(limit))
    return [dict(row) for row in session.execute(stmt).mappings()]`, {"lib":"SQLAlchemy 2"}],
  ["c", "Count and compare", "Write two tools for tests. `count_queries(engine)` is a context manager that gives a list, into which every SQL statement sent on this engine is put; after the block nothing more is collected, also after an exception. `grows(engine, small, large)` calls the functions `small()` and `large()` one after the other and returns `True` if `large` sent more queries than `small`, that is, if there is a suspicion of N+1.", `from sqlalchemy import event

def count_queries(engine):
    sent = []
    event.listen(engine, "before_cursor_execute", lambda *a: sent.append(a[2]))
    return sent

def grows(engine, small, large):
    return False`, `from sqlalchemy import create_engine, text
engine, other = create_engine("sqlite://"), create_engine("sqlite://")
def ask(n, e=engine):
    with e.connect() as c:
        for i in range(n):
            c.execute(text(f"SELECT {i}"))
with count_queries(engine) as sent:
    ask(2)
    ask(3, other)
    assert sent == ["SELECT 0", "SELECT 1"], sent
ask(1)
assert len(sent) == 2, "after the block nothing is collected"
with count_queries(engine) as outer:
    ask(1)
    with count_queries(engine) as inner:
        ask(2)
    ask(1)
assert len(outer) == 4 and len(inner) == 2
try:
    with count_queries(engine) as failed:
        ask(1)
        raise KeyError
except KeyError:
    pass
ask(1)
assert len(failed) == 1
assert grows(engine, lambda: ask(3), lambda: ask(21)) is True
assert grows(engine, lambda: ask(3), lambda: ask(3)) is False and grows(engine, lambda: ask(3), lambda: ask(1)) is False`, `from contextlib import contextmanager
from sqlalchemy import event

@contextmanager
def count_queries(engine):
    sent = []
    def remember(conn, cursor, statement, parameters, context, executemany):
        sent.append(statement)
    event.listen(engine, "before_cursor_execute", remember)
    try:
        yield sent
    finally:
        event.remove(engine, "before_cursor_execute", remember)

def grows(engine, small, large):
    with count_queries(engine) as few:
        small()
    with count_queries(engine) as many:
        large()
    return len(many) > len(few)`, {"lib":"SQLAlchemy 2"}],
],
/* == end loading-strategies == */
/* == orm-queries == */
'orm-queries': [
  ["m", "`session.scalars(select(Runner, func.sum(Run.km))…)`. What do you get?", ["Runners with their sums","An error","Only the runners, the sums are lost","Only the sums"], 2, "`scalars` takes the first column of each row. Use `execute`."],
  ["m", "What does `select(Runner).join(Runner.runs)` use as the condition?", ["The one from the mapping of the relationship","Equal column names","The order of the tables","None, you have to add it"], 0, "The foreign key behind the relationship is enough."],
  ["m", "Why does a condition on the outer table in `where` spoil an outer join?", ["It is evaluated twice","It needs an index","It is not allowed in SQL","For rows without a partner the value is NULL, and the comparison is not true"], 3, "Put the condition into the join: `Runner.runs.and_(…)`."],
  ["m", "What is the difference between `count(Run.id)` and counting rows after an outer join?", ["There is none","`count(Run.id)` ignores NULL, so a runner without a run gets 0","`count(Run.id)` is slower","Counting rows ignores duplicates"], 1, "Counting rows would give 1 for such a runner."],
  ["m", "What does `sum` give for a group without values?", ["0","An error","NULL","An empty text"], 2, "`func.coalesce(func.sum(…), 0)` makes a 0 of it."],
  ["m", "`where` or `having`: what is right?", ["`where` filters rows before grouping, `having` groups after it","`having` is an older name for `where`","`where` works only without joins","`having` filters columns"], 0, "Conditions with `sum` or `count` belong into `having`."],
  ["m", "A query joins the runs and the medals of each runner and sums the kilometres. What is wrong?", ["Nothing","The runners are missing","The medals are lost","Each run is counted once per medal"], 3, "Aggregate each list by itself first, then join the results."],
  ["m", "What does `.subquery()` do?", ["It runs the query at once","It makes a table of the statement that can be used in another query","It stores the result in the session","It creates a view"], 1, "In the end one single query is sent."],
  ["m", "What is `scalar_subquery()` for?", ["For lists","For objects","For an inner query that gives exactly one value","For a query without a table"], 2, "For example the average, or a count per row."],
  ["m", "How do you ask for runners without any run in December?", ["`where(~Runner.runs.any(cond))`","`join(Runner.runs).where(~cond)`","`where(Runner.runs == None)`","`outerjoin(Runner.runs).where(cond)`"], 0, "It becomes NOT EXISTS."],
  ["m", "Why is `not_in(subquery)` dangerous?", ["It is not supported by SQLAlchemy","It sorts the rows","It returns duplicates","A single NULL in the subquery makes the result empty"], 3, "A comparison with an unknown value is unknown."],
  ["m", "What is the main advantage of a CTE?", ["It is always quicker","Steps of a long query get names and can be used more than once","It stays in the database after the query","It needs no columns"], 1, "Speed depends on the database."],
  ["m", "What does a recursive CTE need?", ["A loop in Python","One query per level","A start and a part that joins the next level to what is there","A table without a key"], 2, "One query for any depth. A limit on the depth protects against circles."],
  ["m", "What distinguishes a window function from `group_by`?", ["It calculates over a group but keeps the single rows","It works only with dates","It is calculated in Python","It needs a subquery for each row"], 0, "So each runner can have a place in the team."],
  ["m", "Values 50, 40, 40, 30: which places does `rank()` give?", ["1, 2, 3, 4","1, 2, 2, 3","1, 3, 3, 4","1, 2, 2, 4"], 3, "`dense_rank` would give 1, 2, 2, 3 and `row_number` 1, 2, 3, 4."],
  ["m", "Why can you not write `where(place <= 3)` directly for a window function?", ["Windows give texts","`where` is evaluated before the windows","`place` is a reserved word","Only `limit` works with windows"], 1, "Put it into a subquery and filter outside."],
  ["m", "What does `func.lag(Run.km).over(order_by=Run.day)` give?", ["The sum so far","The next value","The value of the row before","The largest value"], 2, "For the first row it is NULL."],
  ["m", "What can a `hybrid_property` do?", ["It works on an object in Python and on the class as an SQL expression","It stores a value in two tables","It loads a relationship in advance","It makes an attribute read-only"], 0, "So a rule such as “long from 21 km” is written once."],
  ["m", "You want pairs of runners from the same team. What do you need?", ["Two sessions","A second class","`group_by(team_id)`","`aliased(Runner)` as a second name for the table"], 3, "With `Runner.id < Other.id` each pair comes once."],
  ["m", "Why is paging by key quicker than a large `offset`?", ["It uses less memory in Python","The database jumps to the place with an index instead of reading and throwing away rows","It does not need an order","It loads all pages at once"], 1, "And rows do not shift between pages."],
  ["o", `import sqlite3
c = sqlite3.connect(":memory:")
c.executescript("CREATE TABLE r (id, n); CREATE TABLE k (r_id, km); INSERT INTO r VALUES (1,'Ann'),(2,'Bob'); INSERT INTO k VALUES (1, 5);")
a = c.execute("SELECT count(*) FROM r LEFT JOIN k ON k.r_id = r.id WHERE k.km > 1").fetchone()[0]
b = c.execute("SELECT count(*) FROM r LEFT JOIN k ON k.r_id = r.id AND k.km > 1").fetchone()[0]
print(a, b)`, ["2 2","1 2","1 1","2 1"], 1, "In WHERE the condition removes Bob, in ON it does not."],
  ["o", `import sqlite3
c = sqlite3.connect(":memory:")
print(c.execute("SELECT count(*) FROM (SELECT 5 AS x) WHERE x NOT IN (SELECT 1 UNION SELECT NULL)").fetchone()[0], c.execute("SELECT count(*) FROM (SELECT 5 AS x) WHERE x NOT IN (SELECT 1)").fetchone()[0])`, ["1 1","0 0","0 1","1 0"], 2, "With a NULL in the list the answer is unknown, so the row is missing."],
  ["o", `import sqlite3
c = sqlite3.connect(":memory:")
q = "SELECT rank() OVER (ORDER BY x DESC), dense_rank() OVER (ORDER BY x DESC), row_number() OVER (ORDER BY x DESC) FROM (SELECT 9 AS x UNION ALL SELECT 7 UNION ALL SELECT 7 UNION ALL SELECT 3)"
print([a for a, b, d in c.execute(q)], [b for a, b, d in c.execute(q)])`, ["[1, 2, 2, 4] [1, 2, 2, 3]","[1, 2, 3, 4] [1, 2, 2, 3]","[1, 2, 2, 3] [1, 2, 2, 4]","[1, 2, 2, 4] [1, 2, 3, 4]"], 0, "`rank` leaves a gap after equal ones, `dense_rank` does not."],
  ["o", `import sqlite3
c = sqlite3.connect(":memory:")
c.executescript("CREATE TABLE k (id INTEGER PRIMARY KEY, day, km); INSERT INTO k (day, km) VALUES (1, 5), (1, 8), (2, 3);")
a = [x for (x,) in c.execute("SELECT sum(km) OVER (ORDER BY day) FROM k")]
b = [x for (x,) in c.execute("SELECT sum(km) OVER (ORDER BY day, id) FROM k")]
print(a, b)`, ["[5, 13, 16] [5, 13, 16]","[16, 16, 16] [5, 13, 16]","[5, 13, 16] [13, 13, 16]","[13, 13, 16] [5, 13, 16]"], 3, "Rows with the same order value belong to the window together."],
  ["o", `import sqlite3
c = sqlite3.connect(":memory:")
c.executescript("CREATE TABLE run (r, km); CREATE TABLE medal (r, m); INSERT INTO run VALUES (1, 10), (1, 20); INSERT INTO medal VALUES (1, 'a'), (1, 'b'), (1, 'c');")
print(c.execute("SELECT sum(km), count(DISTINCT m) FROM run JOIN medal USING (r)").fetchone())`, ["(30, 3)","(90, 3)","(30, 6)","(60, 3)"], 1, "Each run is paired with each of the three medals."],
  ["o", `import sqlite3
c = sqlite3.connect(":memory:")
q = "WITH RECURSIVE t(n) AS (SELECT 1 UNION ALL SELECT n * 2 FROM t WHERE n < 20) SELECT n FROM t"
print([n for (n,) in c.execute(q)])`, ["[1, 2, 4, 8, 16]","[1, 2, 4, 8]","[1, 2, 4, 8, 16, 32]","[2, 4, 8, 16, 32]"], 2, "16 is smaller than 20, so one more step follows."],
  ["o", `from sqlalchemy import select
from sqlalchemy.ext.hybrid import hybrid_property
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column
class Base(DeclarativeBase): pass
class Run(Base):
    __tablename__ = "run"
    id: Mapped[int] = mapped_column(primary_key=True)
    km: Mapped[int]
    @hybrid_property
    def is_long(self):
        return self.km >= 21
print(Run(km=30).is_long, str(select(Run.id).where(Run.is_long)).split("WHERE ")[1])`, ["True run.km >= :km_1","True True","True <property object>","run.km >= 21 True"], 0, "On the object a truth value, on the class a piece of SQL.", {"lib":"SQLAlchemy 2"}],
  ["o", `from sqlalchemy import column, func, table
t = table("run", column("km"), column("r"))
print(func.rank().over(partition_by=t.c.r, order_by=t.c.km.desc()))`, ["rank(run.r) ORDER BY run.km DESC","rank() GROUP BY run.r ORDER BY run.km DESC","rank() OVER (ORDER BY run.km DESC)","rank() OVER (PARTITION BY run.r ORDER BY run.km DESC)"], 3, "`partition_by` is the group, `order_by` the order in it.", {"lib":"SQLAlchemy 2"}],
  ["o", `from sqlalchemy import create_engine, select
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, aliased, mapped_column
class Base(DeclarativeBase): pass
class R(Base):
    __tablename__ = "r"
    id: Mapped[int] = mapped_column(primary_key=True)
    team: Mapped[int]
e = create_engine("sqlite://"); Base.metadata.create_all(e)
with Session(e) as s:
    s.add_all([R(team=1), R(team=1), R(team=1), R(team=2)]); s.commit()
    O = aliased(R)
    print(s.execute(select(R.id, O.id).join(O, O.team == R.team).where(R.id < O.id).order_by(R.id, O.id)).all())`, ["[(1, 2), (2, 1), (1, 3), (3, 1), (2, 3), (3, 2)]","[(1, 2), (1, 3), (2, 3)]","[(1, 1), (2, 2), (3, 3), (4, 4)]","[(1, 2), (2, 3), (3, 4)]"], 1, "Each pair once, and runner 4 has nobody in the team.", {"lib":"SQLAlchemy 2"}],
  ["o", `from sqlalchemy import create_engine, select, tuple_
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column
class Base(DeclarativeBase): pass
class R(Base):
    __tablename__ = "r"
    id: Mapped[int] = mapped_column(primary_key=True)
    day: Mapped[int]
e = create_engine("sqlite://"); Base.metadata.create_all(e)
with Session(e) as s:
    s.add_all([R(day=d) for d in (3, 1, 3, 2)]); s.commit()
    q = select(R.id).order_by(R.day.desc(), R.id.desc())
    print(s.scalars(q).all(), s.scalars(q.where(tuple_(R.day, R.id) < (3, 3))).all())`, ["[3, 1, 4, 2] [4, 2]","[1, 3, 4, 2] [4, 2]","[3, 1, 4, 2] [1, 4, 2]","[3, 1, 4, 2] [3, 1, 4, 2]"], 2, "After the row (day 3, id 3) comes the other one of day 3, with id 1.", {"lib":"SQLAlchemy 2"}],
  ["o", `from sqlalchemy import create_engine, func, select
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column
class Base(DeclarativeBase): pass
class R(Base):
    __tablename__ = "r"
    id: Mapped[int] = mapped_column(primary_key=True)
    km: Mapped[int]
e = create_engine("sqlite://"); Base.metadata.create_all(e)
with Session(e) as s:
    s.add_all([R(km=k) for k in (5, 25, 30)]); s.commit()
    print(s.execute(select(func.count(R.id), func.count(R.id).filter(R.km > 20), func.sum(R.km))).one())`, ["(3, 2, 60)","(3, 3, 60)","(2, 2, 55)","(3, 2, 55)"], 0, "`filter` concerns this one count only.", {"lib":"SQLAlchemy 2"}],
  ["o", `rows = [("Ann", 10), ("Ann", 21), ("Ann", 12)]
prev, out = None, []
for name, km in rows:
    out.append(None if prev is None else km - prev)
    prev = km
print(out)`, ["[10, 11, -9]","[None, 11, 2]","[0, 11, -9]","[None, 11, -9]"], 3, "`km - lag(km)` does this in the database."],
  ["t", "Which mistakes lead to wrong numbers in reports, although the query runs?", "A condition on the outer table in WHERE, which removes everybody without a partner. Two joined lists, which multiply each other, so that sums are too large. Counting rows instead of the key, which gives 1 instead of 0. Grouping by the name instead of the key, which puts two people together. NOT IN with a NULL, which gives nothing. And equal values in rankings and running totals. So I test each report with somebody who has nothing, with equal values, and with several children in two lists."],
  ["t", "Explain window functions with an example, and compare them with GROUP BY.", "GROUP BY makes one row from each group, so the single rows are gone. A window function calculates over a group too but keeps all rows and writes the result beside them. For the three best runners of each team I use rank over a partition by team, ordered by kilometres downwards. Because WHERE is evaluated earlier, I put this into a subquery and filter the place outside. Others are lag for the comparison with the row before and sum with an order for a running total."],
  ["t", "When do you use a join, when EXISTS, and when a subquery?", "A join if I need columns from both tables, or want to aggregate over the other one. EXISTS, in SQLAlchemy any and has, if I only want to know whether there is a partner or none; then no row comes twice, and the database can stop at the first hit. A subquery or a CTE if I need an intermediate result, above all an aggregate per group, which I then join, so that two lists do not multiply. NOT IN with a subquery I avoid because of NULL."],
  ["t", "How do you get the latest run of each runner?", "I number the runs with row_number over a partition by runner, ordered by day downwards and by the key as a second criterion, put this into a subquery, and take the rows with number 1. With aliased I get mapped objects from it. The key in the order matters, because two runs may lie on the same day; with rank I would get both. In PostgreSQL DISTINCT ON does the same in a shorter form. A group by with max gives only the date and needs a second join for the rest."],
  ["t", "What is a hybrid property, and when do you need the separate expression?", "A method that works on two levels. On an object it calculates with the values in Python, on the class it returns an SQL expression, so I can use the same name in where and order_by. If the calculation consists of operators such as comparison or addition, one method is enough. If it uses if, len or string formatting, Python cannot translate it, and I add an expression with case or func. Both forms must agree, so I test them against each other with the same data."],
  ["t", "Why is OFFSET a problem for large tables, and what is the alternative?", "The database has to read all skipped rows and throw them away, so later pages get slower and slower. If rows are added while somebody turns the pages, some appear twice or are missed. The alternative is paging by key: I remember the order values of the last row and ask for the rows after it, with a tuple comparison and an index on the same columns. The order has to be unique, so the key belongs to it. The price is that one can only go on and not jump to a certain page."],
  ["t", "How do you load a tree of unknown depth with one query?", "With a recursive CTE. The start selects the root, or the node whose branch I want, with a depth of 0. The recursive part joins the table to the rows found so far through parent_id and adds one to the depth, until nothing new is found. From the result I select or join it with other tables, for example all runners in the teams below North. A limit on the depth protects against circles. A loop with children would send one query per node instead."],
  ["t", "Should calculations be done in the database or in Python?", "Sums, counts, comparisons and rankings over many rows belong in the database, since it is made for that and only the result has to travel. Python is right for rules that are complicated to write in SQL, for things that need other sources, and for formatting. The limit is the amount of data: with a few hundred rows that are loaded anyway, Python may be clearer. What I avoid is loading everything only to use a small part of it, and SQL that nobody in the team understands any more."],
  ["t", "How do you keep a long query readable in SQLAlchemy?", "I divide it into steps, and each becomes a CTE with a name: kilometres per month, then the best per month, then the names. In Python these are variables or functions that return a statement, so I can print and try each on its own. All calculated columns get a label. The windows used several times are defined once. Conditions that recur become hybrid properties or small functions. And the whole thing gets a function with a name and a test with a few rows whose result I can calculate by hand."],
  ["t", "What changes when you go from `session.query` to `select`?", "query was part of the session and worked for the ORM only. In 2.0 I build a select, which is the same for Core, ORM and async, and give it to the session: scalars for one entity, execute for several columns. filter becomes where, get becomes session.get, and count is written with func.count. Double objects from joined lists are no longer removed silently, I call unique. query still works, so old code can be moved step by step, but new features only come to select."],
  ["c", "The best of each group", "The table `result(runner, team, km)` is in a `sqlite3` database. Write `podium(conn, n)`: for each team the runners who are among the best `n` places by **total** kilometres. The return value is a list of tuples `(team, place, runner, km)`, sorted by team, place and name. Equal sums get the same place, and the next place leaves a gap (1, 2, 2, 4). Runners whose sum is 0 or `NULL` do not appear. The database does the work, in one query.", `def podium(conn, n):
    return conn.execute("SELECT team, 1, runner, sum(km) FROM result GROUP BY runner ORDER BY sum(km) DESC LIMIT ?", (n,)).fetchall()`, `import sqlite3
c = sqlite3.connect(":memory:")
c.execute("CREATE TABLE result (runner TEXT, team TEXT, km INTEGER)")
c.executemany("INSERT INTO result VALUES (?, ?, ?)", [
    ("Ann", "North", 10), ("Ann", "North", 30), ("Bob", "North", 25), ("Cem", "North", 20), ("Cem", "North", 5), ("Dora", "North", 7),
    ("Emil", "Coast", 3), ("Finn", "Coast", None), ("Gina", "Coast", 0), ("Ann", "Coast", 2)])
sent = []
c.set_trace_callback(sent.append)
got = podium(c, 3)
assert got == [("Coast", 1, "Emil", 3), ("Coast", 2, "Ann", 2), ("North", 1, "Ann", 40), ("North", 2, "Bob", 25), ("North", 2, "Cem", 25)], got
assert len(sent) == 1, "one query"
assert podium(c, 4)[-1] == ("North", 4, "Dora", 7)
assert podium(c, 1) == [("Coast", 1, "Emil", 3), ("North", 1, "Ann", 40)]`, `def podium(conn, n):
    return conn.execute("""
        WITH totals AS (
            SELECT team, runner, sum(km) AS km FROM result GROUP BY team, runner HAVING sum(km) > 0
        ), ranked AS (
            SELECT team, rank() OVER (PARTITION BY team ORDER BY km DESC) AS place, runner, km FROM totals
        )
        SELECT team, place, runner, km FROM ranked WHERE place <= ? ORDER BY team, place, runner
    """, (n,)).fetchall()`],
  ["c", "Pages by key", "There is the class `Run(id, day, km)`. Write `page(session, size, after=None)`. It returns `(runs, cursor)`: the `size` longest runs, sorted by `km` downwards and with equal kilometres by `id` **upwards**. `cursor` is a value to be passed as `after` to get the following page, or `None` if there is no further run. Each run comes exactly once over all pages, also with equal kilometres and if longer runs are added in between. `offset` is not allowed, and one query per page has to be enough.", `def page(session, size, after=None):
    runs = session.scalars(select(Run).order_by(Run.km.desc()).limit(size).offset(after or 0)).all()
    return runs, (after or 0) + size`, `from sqlalchemy import create_engine, event, select
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column
class Base(DeclarativeBase): pass
class Run(Base):
    __tablename__ = "run"
    id: Mapped[int] = mapped_column(primary_key=True)
    day: Mapped[int]
    km: Mapped[int]
globals().update(Run=Run, select=select)
engine = create_engine("sqlite://")
Base.metadata.create_all(engine)
with Session(engine, expire_on_commit=False) as s:
    kms = [5, 9, 9, 9, 3, 12, 9, 1, 3, 7]
    s.add_all([Run(day=1, km=k) for k in kms]); s.commit()
    want = [i for _, i in sorted((-k, i) for i, k in enumerate(kms, 1))]
    sent = []
    event.listen(engine, "before_cursor_execute", lambda c, cu, q, *a: sent.append(q))
    for size in (1, 2, 3, 5, 10, 50):
        ids, cur, n = [], None, 0
        sent.clear()
        while True:
            runs, cur = page(s, size, cur)
            ids += [r.id for r in runs]
            n += 1
            assert len(runs) <= size and n < 20
            if cur is None:
                break
        assert ids == want, (size, ids)
        assert len(sent) == n and n == -(-10 // size), f"size {size}: {len(sent)} queries for {n} pages"
    assert not any("OFFSET ?" in q and "LIMIT ? OFFSET ?" not in q for q in sent)
    runs, cur = page(s, 3)
    s.add(Run(day=2, km=99)); s.commit()
    assert [r.id for r in page(s, 3, cur)[0]] == want[3:6], "a new long run must not shift the pages"`, `from sqlalchemy import and_, or_, select

def page(session, size, after=None):
    stmt = select(Run).order_by(Run.km.desc(), Run.id).limit(size + 1)      # one more: is there a next page?
    if after is not None:
        km, id = after
        stmt = stmt.where(or_(Run.km < km, and_(Run.km == km, Run.id > id)))
    runs = session.scalars(stmt).all()
    more, runs = len(runs) > size, runs[:size]
    return runs, (runs[-1].km, runs[-1].id) if more else None`, {"lib":"SQLAlchemy 2"}],
  ["c", "A report without traps", "There are `Runner(id, name, runs, medals)`, `Run(id, runner_id, km, day)` and `Medal(id, runner_id)`. Write `report(session, start)`: a list of tuples `(name, km, runs, medals)` for **all** runners, sorted by kilometres downwards, then by `id`. `km` and `runs` count only runs with `day >= start`, `medals` counts all medals. Whoever has none gets 0. One query is allowed.", `def report(session, start):
    stmt = (select(Runner.name, func.sum(Run.km), func.count(Run.id), func.count(Medal.id))
            .outerjoin(Runner.runs).outerjoin(Runner.medals).where(Run.day >= start).group_by(Runner.name))
    return [tuple(r) for r in session.execute(stmt)]`, `from sqlalchemy import ForeignKey, create_engine, event, func, select
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column, relationship
class Base(DeclarativeBase): pass
class Runner(Base):
    __tablename__ = "runner"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]
    runs: Mapped[list["Run"]] = relationship()
    medals: Mapped[list["Medal"]] = relationship()
class Run(Base):
    __tablename__ = "run"
    id: Mapped[int] = mapped_column(primary_key=True)
    runner_id: Mapped[int] = mapped_column(ForeignKey("runner.id"))
    km: Mapped[int]
    day: Mapped[int]
class Medal(Base):
    __tablename__ = "medal"
    id: Mapped[int] = mapped_column(primary_key=True)
    runner_id: Mapped[int] = mapped_column(ForeignKey("runner.id"))
globals().update(Runner=Runner, Run=Run, Medal=Medal, func=func, select=select)
engine = create_engine("sqlite://")
Base.metadata.create_all(engine)
with Session(engine) as s:
    mk = lambda *kd: [Run(km=k, day=d) for k, d in kd]
    s.add_all([Runner(id=1, name="Ann", runs=mk((10, 1), (20, 5), (5, 9)), medals=[Medal(), Medal(), Medal()]),
               Runner(id=2, name="Bob", runs=mk((50, 1)), medals=[Medal()]), Runner(id=3, name="Ann", runs=mk((25, 5))), Runner(id=4, name="Cem")])
    s.commit()
    sent = []
    event.listen(engine, "before_cursor_execute", lambda c, cu, q, *a: sent.append(q))
    got = report(s, 5)
    assert len(sent) == 1, f"{len(sent)} queries"
    assert got == [("Ann", 25, 2, 3), ("Ann", 25, 1, 0), ("Bob", 0, 0, 1), ("Cem", 0, 0, 0)], got
    assert report(s, 0)[0] == ("Bob", 50, 1, 1)`, `from sqlalchemy import func, select

def report(session, start):
    runs = (select(Run.runner_id, func.sum(Run.km).label("km"), func.count().label("n"))
            .where(Run.day >= start).group_by(Run.runner_id).subquery())
    medals = select(Medal.runner_id, func.count().label("n")).group_by(Medal.runner_id).subquery()
    km = func.coalesce(runs.c.km, 0)
    stmt = (select(Runner.name, km, func.coalesce(runs.c.n, 0), func.coalesce(medals.c.n, 0))
            .outerjoin(runs, runs.c.runner_id == Runner.id)
            .outerjoin(medals, medals.c.runner_id == Runner.id)
            .order_by(km.desc(), Runner.id))
    return [tuple(r) for r in session.execute(stmt)]`, {"lib":"SQLAlchemy 2"}],
],
/* == end orm-queries == */
/* == bulk-performance == */
'bulk-performance': [
  ["m", "An import commits after each row. What costs the most time?", ["Creating the objects","Each commit waits for the disk and makes a trip of its own","The SQL text","The type hints"], 1, "One commit for some thousands of rows removes most of the waiting."],
  ["m", "What does `session.execute(insert(Reading), rows)` do with a list of dictionaries?", ["It creates an object for each dictionary","It sends only the first one","It writes all rows without making objects","It raises an error"], 2, "No unit of work, no tracking, so it is quicker."],
  ["m", "What is lost when you write with dictionaries instead of objects?", ["Checks such as `@validates` and cascades of relationships","The transaction","The constraints of the database","The defaults of the columns"], 0, "The database still checks its constraints, but the mapped class is not involved."],
  ["m", "What is `insertmanyvalues` for?", ["To write into several tables","To avoid a transaction","To sort the rows","To insert many rows in one statement and still get values back with RETURNING"], 3, "`executemany` alone gives no rows back."],
  ["m", "Why does SQLite get objects without an id one by one?", ["It knows no transactions","SQLAlchemy cannot assign the returned ids to the rows with certainty there","It has no RETURNING","Its driver has no `executemany`"], 1, "A sentinel column brings back the large statements. PostgreSQL does not need it."],
  ["m", "What does `sort_by_parameter_order=True` guarantee?", ["That the table is sorted","That the ids are without gaps","That the returned rows come in the order of the values that were passed","That the insert is quicker"], 2, "Only then may you combine them with the input by `zip`."],
  ["m", "How do you add 1 to a column in 9,000 rows?", ["`update(X).where(…).values(n=X.n + 1)`","Load all objects and change them in a loop","`select(X.n + 1)`","`insert(X).values(n=1)`"], 0, "One statement, and the calculation happens in the database."],
  ["m", "What does `synchronize_session` take care of?", ["Several sessions at the same time","The order of the statements","The time zone","That objects already loaded fit the rows after a mass update or delete"], 3, "With `False` they keep their old values until they expire."],
  ["m", "`session.execute(delete(Parent).where(…))`. What about `cascade=\"all, delete-orphan\"`?", ["It works as usual","It is not applied; only `ON DELETE` in the database helps","It is applied after the commit","It raises an error"], 1, "The statement goes past the unit of work."],
  ["m", "Why is “first SELECT, then INSERT” not safe?", ["SELECT locks the table","It needs two indexes","Between the two another transaction can insert the same row","INSERT ignores the result"], 2, "An upsert decides and writes in one step."],
  ["m", "What does `ON CONFLICT (station, hour)` need?", ["A unique constraint or unique index on exactly these columns","An index on any column","A primary key called `id`","A lock on the table"], 0, "Otherwise the database does not know what a conflict is."],
  ["m", "What is `excluded` in an upsert?", ["The old row","All rows without a conflict","A temporary table","The new row that could not be inserted"], 3, "`set_={\"temp\": stmt.excluded.temp}` takes over its value."],
  ["m", "What does `on_conflict_do_nothing().returning(X.id)` return for rows that already exist?", ["Their id","Nothing","NULL","An error"], 1, "So the result may be shorter than the list. Never use `zip` here."],
  ["m", "Why does the job work in portions with a commit each?", ["The database allows no other way","So that the ids are sorted","Constant memory, short transactions, and a restart loses little","So that no index is needed"], 2, "Together with an upsert the restart is harmless."],
  ["m", "What does `echo=True` show?", ["Each statement with its parameters","The plan of each query","The rows of each table","Only errors"], 0, "It switches on the logger `sqlalchemy.engine`."],
  ["m", "The log says `[cached since 3.1s ago]`. What was cached?", ["The result of the query","The connection","The object","The finished SQL text for this structure of a statement"], 3, "The query itself runs each time."],
  ["m", "What spoils the compiled cache?", ["`in_` with lists of different length","Values written into the SQL text with an f-string","Many columns","Joins"], 1, "Each value makes a new text. It is also open to SQL injection."],
  ["m", "A page is slow. What do you look at first?", ["Whether a cache can be added","The version of Python","How many queries are sent and how long each takes","The size of the pool"], 2, "Measure first, then choose the remedy."],
  ["m", "Which index suits `where(station == \"A\", hour > 100)` best?", ["`(station, hour)`","`(hour, station)`","`(temp)`","Two indexes, one of which is never used"], 0, "First the column with `=`, then the one with the range."],
  ["m", "50,000 points for a chart, only for reading. What do you fetch?", ["Entities","Entities with `joinedload`","All columns as a dictionary","Only the needed columns, `select(X.hour, X.temp)`"], 3, "Rows without identity map and history are much cheaper."],
  ["o", `import sqlite3
c = sqlite3.connect(":memory:")
c.execute("CREATE TABLE r (s, h, t, UNIQUE (s, h))")
q = "INSERT INTO r VALUES (?, ?, ?) ON CONFLICT (s, h) DO UPDATE SET t = excluded.t"
c.executemany(q, [("A", 0, 5), ("A", 1, 6), ("A", 0, 9)])
print(c.execute("SELECT * FROM r ORDER BY h").fetchall())`, ["[('A', 0, 5), ('A', 1, 6)]","[('A', 0, 9), ('A', 1, 6)]","[('A', 0, 5), ('A', 0, 9), ('A', 1, 6)]","[('A', 0, 14), ('A', 1, 6)]"], 1, "The third row meets the first one and replaces its value."],
  ["o", `import sqlite3
c = sqlite3.connect(":memory:")
c.execute("CREATE TABLE r (id INTEGER PRIMARY KEY, h UNIQUE)")
c.execute("INSERT INTO r (h) VALUES (1), (2)")
print(c.execute("INSERT INTO r (h) VALUES (1), (2), (3) ON CONFLICT DO NOTHING RETURNING h").fetchall())`, ["[(1,), (2,), (3,)]","[]","[(3,)]","[(1,), (2,)]"], 2, "Only the row that was really inserted comes back."],
  ["o", `import sqlite3
c = sqlite3.connect(":memory:")
c.execute("CREATE TABLE r (h UNIQUE, n DEFAULT 1)")
for h in (7, 7, 8, 7):
    c.execute("INSERT INTO r (h) VALUES (?) ON CONFLICT (h) DO UPDATE SET n = n + 1", (h,))
print(c.execute("SELECT * FROM r ORDER BY h").fetchall())`, ["[(7, 3), (8, 1)]","[(7, 1), (8, 1)]","[(7, 2), (8, 1)]","[(7, 1), (7, 2), (7, 3), (8, 1)]"], 0, "An upsert can count: `n` on the right is the old value of the row."],
  ["o", `from itertools import batched
print([len(p) for p in batched(range(12), 5)])`, ["[5, 5]","[5, 5, 5]","[4, 4, 4]","[5, 5, 2]"], 3, "The last portion is smaller. `batched` also works with a generator."],
  ["o", `cache, log = {}, []
def run(sql, *params):
    log.append("cached" if sql in cache else "generated")
    cache[sql] = True
for i in (1, 2):
    run("SELECT ? ", i)
for i in (1, 2):
    run(f"SELECT {i}")
print(log)`, ["['generated', 'cached', 'generated', 'cached']","['generated', 'cached', 'generated', 'generated']","['generated', 'generated', 'generated', 'generated']","['generated', 'cached', 'cached', 'cached']"], 1, "With the value in the text each statement is a new one."],
  ["o", `import sqlite3
c = sqlite3.connect(":memory:")
c.execute("CREATE TABLE r (s, h, t)")
c.execute("CREATE INDEX ix ON r (s, h)")
def plan(where):
    return c.execute("EXPLAIN QUERY PLAN SELECT t FROM r WHERE " + where).fetchone()[3].split()[0]
print(plan("s = 'A'"), plan("s = 'A' AND h > 5"), plan("h > 5"))`, ["SEARCH SEARCH SEARCH","SCAN SEARCH SCAN","SEARCH SEARCH SCAN","SEARCH SCAN SCAN"], 2, "Without the first column of the index the database reads everything."],
  ["o", `from sqlalchemy import create_engine, update
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column
class Base(DeclarativeBase): pass
class R(Base):
    __tablename__ = "r"
    id: Mapped[int] = mapped_column(primary_key=True)
    t: Mapped[int]
e = create_engine("sqlite://"); Base.metadata.create_all(e)
with Session(e) as s:
    a, b = R(t=1), R(t=5); s.add_all([a, b]); s.flush()
    n = s.execute(update(R).where(R.t < 3).values(t=R.t + 10)).rowcount
    print(n, a.t, b.t)`, ["1 11 5","1 1 5","2 11 15","1 11 15"], 0, "The loaded object is brought up to date as well.", {"lib":"SQLAlchemy 2"}],
  ["o", `from sqlalchemy import create_engine, update
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column
class Base(DeclarativeBase): pass
class R(Base):
    __tablename__ = "r"
    id: Mapped[int] = mapped_column(primary_key=True)
    t: Mapped[int]
e = create_engine("sqlite://"); Base.metadata.create_all(e)
with Session(e) as s:
    a = R(t=1); s.add(a); s.flush()
    s.execute(update(R).values(t=50).execution_options(synchronize_session=False))
    before = a.t
    s.commit()
    print(before, a.t)`, ["50 50","1 1","50 1","1 50"], 3, "Without synchronising, the object is stale until the commit expires it.", {"lib":"SQLAlchemy 2"}],
  ["o", `from sqlalchemy import column, create_engine, event, select, table
e = create_engine("sqlite://")
t = table("t", column("id"))
hits = []
event.listen(e, "after_cursor_execute", lambda c, k, q, p, x, m: hits.append(x.cache_hit.name))
with e.connect() as c:
    c.exec_driver_sql("CREATE TABLE t (id)")
    hits.clear()
    for ids in ([1], [1, 2, 3], [4, 5]):
        c.execute(select(t.c.id).where(t.c.id.in_(ids)))
print(hits)`, ["['CACHE_MISS', 'CACHE_MISS', 'CACHE_MISS']","['CACHE_MISS', 'CACHE_HIT', 'CACHE_HIT']","['CACHE_HIT', 'CACHE_HIT', 'CACHE_HIT']","['CACHE_MISS', 'CACHE_MISS', 'CACHE_HIT']"], 1, "The number of values does not belong to the structure.", {"lib":"SQLAlchemy 2"}],
  ["o", `from sqlalchemy import create_engine, event, insert
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column
class Base(DeclarativeBase): pass
class R(Base):
    __tablename__ = "r"
    id: Mapped[int] = mapped_column(primary_key=True)
    t: Mapped[int]
e = create_engine("sqlite://"); Base.metadata.create_all(e)
n = []
event.listen(e, "before_cursor_execute", lambda *a: n.append(1))
with Session(e) as s:
    s.execute(insert(R), [{"t": i} for i in range(300)])
    a = len(n)
    s.scalars(insert(R).returning(R.id), [{"t": i} for i in range(2500)]).all()
    print(a, len(n) - a)`, ["300 2500","1 1","1 3","1 2500"], 2, "With RETURNING up to 1,000 rows stand in one statement: 1,000 + 1,000 + 500.", {"lib":"SQLAlchemy 2"}],
  ["o", `from sqlalchemy import column, table
from sqlalchemy.dialects.postgresql import insert, dialect
t = table("r", column("h"), column("n"))
q = insert(t).values(h=1, n=2)
q = q.on_conflict_do_update(index_elements=["h"], set_={"n": q.excluded.n})
print(str(q.compile(dialect=dialect())).split("ON CONFLICT ")[1])`, ["(h) DO UPDATE SET n = excluded.n","(h) DO NOTHING","DO UPDATE SET n = excluded.n","(h) DO UPDATE SET n = r.n"], 0, "`excluded` stands for the row that did not get in.", {"lib":"SQLAlchemy 2"}],
  ["o", `from sqlalchemy import create_engine, insert, select
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column, validates
class Base(DeclarativeBase): pass
class R(Base):
    __tablename__ = "r"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]
    @validates("name")
    def clean(self, key, value):
        return value.strip()
e = create_engine("sqlite://"); Base.metadata.create_all(e)
with Session(e) as s:
    s.add(R(name=" a ")); s.flush()
    s.execute(insert(R), [{"name": " b "}])
    print(s.scalars(select(R.name).order_by(R.id)).all())`, ["['a', 'b']","[' a ', ' b ']","[' a ', 'b']","['a', ' b ']"], 3, "The mass insert does not touch the class, so nothing is cleaned.", {"lib":"SQLAlchemy 2"}],
  ["t", "An import of a million rows takes an hour. How do you proceed?", "First I measure where the time goes. Usually there is a commit per row, so I collect and commit once per some thousand rows. Then I replace objects by dictionaries with session.execute(insert(X), rows), in portions from a generator, so that the memory stays constant. If the job may be repeated, a unique constraint and an upsert belong to it. For even larger amounts I use COPY, first into a staging table and from there with one INSERT SELECT. Indexes can be created afterwards for a first import."],
  ["t", "What is insertmanyvalues, and which problem does it solve?", "With executemany a driver sends one statement for many sets of values, but it returns no rows, so the new ids are unknown. SQLAlchemy 2.0 therefore writes many VALUES into one INSERT with RETURNING, up to 1,000 rows by default, and gets all the ids at once. The order of the returned rows is not promised, so it sorts by the key counter on PostgreSQL or uses a sentinel column. On SQLite without a sentinel it falls back to single rows. The ORM uses it in each flush with new ids."],
  ["t", "How do you make a nightly import repeatable?", "The table gets a natural key with a unique constraint, for example station and hour. The import writes with INSERT ON CONFLICT DO UPDATE, so a second run changes rows instead of doubling them, and a condition in the WHERE leaves unchanged rows alone. I commit per portion, so that after a break only the open portion is lost, and simply start again. Duplicates within one portion are removed in Python before, because PostgreSQL does not allow the same key twice in one statement."],
  ["t", "Compare loading and changing objects with a mass update.", "With objects each row travels to Python and back, but validators, events, version counters and cascades work, and complicated rules can be written in Python. A mass update is a single statement; the calculation happens in the database and is therefore also safe if several write at the same time. But the ORM rules do not run, and loaded objects have to be synchronised, which SQLAlchemy does with synchronize_session. For a few rows I take objects, for thousands with the same rule the statement."],
  ["t", "Explain the compiled cache of SQLAlchemy.", "Building SQL text from Python expressions is expensive. So the engine keeps the finished text, 500 entries by default, with the structure of the statement as the key. Values are parameters and are not part of it, so a thousand queries with different ids need one entry. in_ also works with one entry, whatever the length. In the log generated means new and cached since means found. Text with values in f-strings destroys the effect, and own types need cache_ok. The result of a query is never cached here."],
  ["t", "How do you find out why an endpoint is slow?", "I count the queries first, with echo or an event listener. If there are dozens of the same kind, it is N+1, and loading in advance helps. If there are few, I look at the time of each and let EXPLAIN ANALYZE show the plan: full scans, wrong estimates, sorting on the disk. If the database is quick, I count rows and use a profiler: often thousands of objects are built although a few columns or a sum would do. I also check whether the request waited for a connection. Only then do I change something, and measure again."],
  ["t", "How do you choose the columns and their order in an index?", "I start from the queries, not from the table. Columns compared with equals come first, then the one with a range or the one used for sorting, since after a range the index is no longer in order for further columns. An index on station and hour also serves queries for the station alone, but not for the hour alone. Further columns may be included, so that the table is not touched at all. Each index costs time when writing, so I remove those that are never used. Foreign keys in PostgreSQL need one of their own."],
  ["t", "Which traps are there with ON CONFLICT and RETURNING?", "With DO NOTHING only inserted rows come back, so ids of existing rows are missing, and combining the result with the input by position gives wrong pairs. With DO UPDATE and a WHERE that does not apply it is the same. In PostgreSQL one statement may not hit the same row twice. The conflict target needs a fitting unique constraint, and NULL values are not equal to each other, so they never conflict by default. Numbers of a sequence are also used up when nothing is inserted, so gaps are normal."],
  ["t", "What does an ORM entity cost compared with a row, and when does it matter?", "An entity goes into the identity map, gets a state with the history of its attributes, and all its columns are loaded, also wide ones. A row is only a light tuple. For ten or a hundred things on a page this does not matter, and the methods of the class are worth it. For tens of thousands, such as charts, exports or reports, the building of objects can take longer than the query. Then I select columns, use mappings for JSON, or aggregate in the database."],
  ["t", "Which settings for logging do you use in production, and why not echo?", "echo prints everything to the console, including parameters, which may be personal data, and it costs time. In production I leave the engine logger at WARNING and set hide_parameters, so that values do not appear in error messages either. For times I use an event before and after the cursor execution, or OpenTelemetry, and log only slow queries, with the SQL text and the duration. In addition the database itself has pg_stat_statements, which adds up all calls by text and shows the most expensive ones."],
  ["c", "Repeatable import", "Write `load(conn, rows, size)` for a `sqlite3` connection with the table `reading(station, hour, temp)` and the unique constraint `(station, hour)`. `rows` is an iterable of tuples, perhaps an endless-looking generator: never hold more than `size` rows. New rows are inserted, existing ones changed. After each portion there is a `commit`. If the same key comes several times, the **last** value counts. The return value is the number of rows read.", `def load(conn, rows, size):
    rows = list(rows)
    for r in rows:
        conn.execute("INSERT INTO reading VALUES (?, ?, ?)", r)
        conn.commit()
    return len(rows)`, `import sqlite3
class Conn(sqlite3.Connection):
    commits = 0
    def commit(self):
        self.commits += 1
        super().commit()
c = sqlite3.connect(":memory:", factory=Conn)
c.execute("CREATE TABLE reading (station, hour, temp, UNIQUE (station, hour))")
taken = 0
def source(n, shift=0):
    global taken
    for i in range(n):
        taken += 1
        done = c.execute("SELECT count(*) FROM reading").fetchone()[0] if i == 25 and not shift else None
        if done is not None:
            assert done >= 15, "write portion by portion, not everything at the end"
        yield ("A", i, i + shift)
assert load(c, source(35), 10) == 35
assert c.commits == 4, f"{c.commits} commits"
assert load(c, source(35, 100), 10) == 35
assert c.execute("SELECT count(*), min(temp), max(temp) FROM reading").fetchone() == (35, 100, 134)
assert load(c, [("B", 1, 5), ("B", 1, 6), ("B", 1, 7)], 2) == 3
assert c.execute("SELECT temp FROM reading WHERE station = 'B'").fetchall() == [(7,)]
def broken():
    yield from [("C", 1, 1), ("C", 2, 2), ("C", 3, 3)]
    raise OSError("line cut")
try:
    load(c, broken(), 2)
except OSError:
    c.rollback()
assert c.execute("SELECT count(*) FROM reading WHERE station = 'C'").fetchone() == (2,), "the first portion stays"
before = c.commits
assert load(c, [], 5) == 0`, `from itertools import islice

def load(conn, rows, size):
    sql = ("INSERT INTO reading (station, hour, temp) VALUES (?, ?, ?) "
           "ON CONFLICT (station, hour) DO UPDATE SET temp = excluded.temp")
    rows, n = iter(rows), 0
    while part := list(islice(rows, size)):
        conn.executemany(sql, part)
        conn.commit()
        n += len(part)
    return n`],
  ["c", "Get or create, in bulk", "`Station(id, code)` has a unique `code`. Write `ids_for(session, codes)`: a dictionary `{code: id}` for all codes in the list, which may contain duplicates. Missing stations are created, existing ones stay as they are. At most **two** statements are allowed, no matter how many codes there are, and it must also be right if somebody else inserts at the same moment (so no “first look, then insert”). An empty list gives `{}`.", `def ids_for(session, codes):
    stmt = insert(Station).on_conflict_do_nothing().returning(Station.id)
    ids = session.scalars(stmt, [{"code": c} for c in codes]).all()
    return dict(zip(codes, ids))`, `from sqlalchemy import create_engine, event, select
from sqlalchemy.dialects.sqlite import insert
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column
class Base(DeclarativeBase): pass
class Station(Base):
    __tablename__ = "station"
    id: Mapped[int] = mapped_column(primary_key=True)
    code: Mapped[str] = mapped_column(unique=True)
globals().update(Station=Station, insert=insert, select=select)
engine = create_engine("sqlite://")
Base.metadata.create_all(engine)
sent = []
event.listen(engine, "before_cursor_execute", lambda c, k, q, *a: sent.append(q))
with Session(engine) as s:
    s.add_all([Station(id=10, code="B"), Station(id=20, code="D")]); s.commit()
    sent.clear()
    got = ids_for(s, ["A", "B", "C", "D", "A"])
    assert set(got) == {"A", "B", "C", "D"} and got["B"] == 10 and got["D"] == 20, got
    assert len(sent) <= 2, f"{len(sent)} statements"
    assert sent[0].startswith("INSERT"), "first insert, then look"
    real = dict(s.execute(select(Station.code, Station.id)).tuples().all())
    assert real == got
    sent.clear()
    many = ids_for(s, [f"S{i}" for i in range(300)])
    assert len(many) == 300 and len(sent) <= 2
    assert ids_for(s, []) == {}`, `from sqlalchemy import select
from sqlalchemy.dialects.sqlite import insert

def ids_for(session, codes):
    codes = list(dict.fromkeys(codes))
    if not codes:
        return {}
    session.execute(insert(Station).values([{"code": c} for c in codes]).on_conflict_do_nothing(index_elements=["code"]))
    rows = session.execute(select(Station.code, Station.id).where(Station.code.in_(codes)))
    return dict(rows.tuples().all())`, {"lib":"SQLAlchemy 2"}],
  ["c", "Top list of queries", "Write the class `QueryStats`. `add(sql, seconds)` records one call. Queries that differ only in white space, in numbers or in texts within `'…'` count as **the same**; numbers and texts are replaced by `?`. Digits within names such as `t1` stay. `top(n)` returns the `n` most expensive ones by **total** time as tuples `(sql, calls, total)`, `total` rounded to 3 digits, with equal totals in alphabetical order. `suspects(calls)` returns the sorted list of texts that were called at least `calls` times (N+1).", `class QueryStats:
    def __init__(self):
        self.data = {}
    def add(self, sql, seconds):
        self.data[sql] = (1, seconds)
    def top(self, n):
        return [(q, c, t) for q, (c, t) in self.data.items()][:n]
    def suspects(self, calls):
        return []`, `s = QueryStats()
for i in range(30):
    s.add(f"SELECT * FROM reading\\n  WHERE id = {i}", 0.002)
s.add("SELECT avg(temp) FROM t1 WHERE station = 'A 7'", 0.03)
s.add("SELECT avg(temp)  FROM t1 WHERE station = 'It''s'", 0.02)
s.add("SELECT 1.5", 0.001)
s.add("DELETE FROM x", 0.001)
assert s.top(2) == [("SELECT * FROM reading WHERE id = ?", 30, 0.06), ("SELECT avg(temp) FROM t1 WHERE station = ?", 2, 0.05)], s.top(2)
assert s.top(9)[2:] == [("DELETE FROM x", 1, 0.001), ("SELECT ?", 1, 0.001)]
assert s.suspects(10) == ["SELECT * FROM reading WHERE id = ?"]
assert s.suspects(2) == ["SELECT * FROM reading WHERE id = ?", "SELECT avg(temp) FROM t1 WHERE station = ?"]
assert QueryStats().top(3) == [] and QueryStats().suspects(1) == []`, `import re

class QueryStats:
    def __init__(self):
        self.data = {}

    def add(self, sql, seconds):
        key = re.sub(r"'(?:[^']|'')*'", "?", sql)
        key = re.sub(r"\\b\\d+(?:\\.\\d+)?\\b", "?", key)
        key = " ".join(key.split())
        calls, total = self.data.get(key, (0, 0.0))
        self.data[key] = calls + 1, total + seconds

    def top(self, n):
        rows = [(sql, calls, round(total, 3)) for sql, (calls, total) in self.data.items()]
        return sorted(rows, key=lambda r: (-r[2], r[0]))[:n]

    def suspects(self, calls):
        return sorted(sql for sql, (c, _) in self.data.items() if c >= calls)`],
],
/* == end bulk-performance == */
/* == repository-unit-of-work == */
'repository-unit-of-work': [
  ["m", "Who should commit in a web application?", ["Each repository method","The model","The edge, once per request","The test"], 2, "One job, one transaction, visible in one place."],
  ["m", "A helper function needs the id of a new object. What does it call?", ["`session.flush()`","`session.commit()`","`session.close()`","`session.expire_all()`"], 0, "The INSERT is sent, but the transaction stays open."],
  ["m", "`lend()` commits by itself and is called five times; the fourth call fails. What is the result?", ["Nothing has been lent","All five are lent","The first one is undone","Three loans are saved, and there is no way back to none"], 3, "That is why a commit does not belong in a function that others call."],
  ["m", "What is a repository good for?", ["Hiding that there is a database","Giving queries that have a meaning in the subject one place and a name","Making queries quicker","Replacing the transaction"], 1, "`loans.overdue(today)` reads better than the seventh copy of a `select`."],
  ["m", "Why is a general `Repository[T]` with get, list, add and filter often of little use?", ["It is not possible with type hints","It is too quick","It needs a second database","The session already offers this, and the layer becomes a worse `select`"], 3, "Write methods for queries with a name."],
  ["m", "Which object of SQLAlchemy is a unit of work?", ["The engine","The mapper","The session","The result"], 2, "It collects changes and writes them together or not at all."],
  ["m", "Where do you catch `NotPossible` so that everything is undone?", ["Outside the `with SessionLocal.begin()` block","Directly after `session.add`","In the repository","In the model"], 0, "The exception has to leave the block. If caught inside, the block commits."],
  ["m", "What should a rule such as `lend()` raise if no copy is free?", ["An HTTP error 409","`SystemExit`","Nothing, it returns a sentence","An exception of its own, which the edge translates"], 3, "So the web, the command line and a night job can use the same rule."],
  ["m", "How is a test undone although the code under test commits?", ["By deleting the database file","By an outer transaction and a session that works with savepoints","By `session.expunge_all()`","That is not possible"], 1, "`join_transaction_mode=\"create_savepoint\"`, and at the end `outer.rollback()`."],
  ["m", "What must the session of such a test be bound to?", ["To the engine","To the metadata","To the connection that holds the outer transaction","To a new pool"], 2, "With the engine it would take a connection of its own and really commit."],
  ["m", "What cannot be tested well in a transaction that is undone?", ["Two transactions that compete with each other","A simple query","A unique constraint","A factory"], 0, "The second would not see the rows of the first. Here use real commits."],
  ["m", "What does a factory do for tests?", ["It creates the tables","It replaces the database","It chooses random tests","It builds objects with sensible values, and the test names only what matters"], 3, "If a mandatory column is added, only the factory changes."],
  ["m", "Where should unique values in a factory come from?", ["From `random`","From a counter","From production","From the clock"], 1, "Then a failure can be repeated."],
  ["m", "What does a test with a mocked session really check?", ["Whether the query is right","Whether the constraint holds","Whether the code calls the methods the test expects","Whether the index is used"], 2, "A wrong query passes, a harmless change fails."],
  ["m", "What is the difference between a mock and a fake?", ["A fake is a small working implementation, a mock only plays back answers","There is none","A fake needs a network","A mock is always quicker"], 0, "A repository in memory with a dictionary is a fake."],
  ["m", "What is a contract test for?", ["To check the licence","To measure the speed","To test two services in the browser","To check the fake and the real implementation with the same expectations"], 3, "So a fake that is too kind is found."],
  ["m", "A test for `overdue(today)` contains only one overdue loan. What is missing?", ["A mock","Rows that must not appear, such as returned ones","A second database","A commit"], 1, "A forgotten condition is only noticed through them."],
  ["m", "Why does a mail not belong inside the transaction?", ["Mails need no database","SQLAlchemy forbids it","The transaction can still fail, and a slow server holds the locks","Mails are asynchronous"], 2, "Send after the commit, or write a row to an outbox."],
  ["m", "What does the outbox pattern guarantee?", ["The change and the note “send this” are saved together or not at all","That the mail comes exactly once","That mails are quicker","That no worker is needed"], 0, "A worker sends later. In rare cases a message comes twice."],
  ["m", "A small program has four tables and three endpoints. What is appropriate?", ["Seven layers, to be on the safe side","A repository per table","A mock for each table","A session as an argument and `select` directly in the endpoint"], 3, "Pull a function out when a rule or query is needed again."],
  ["o", `import sqlite3
db = sqlite3.connect(":memory:", isolation_level=None)
db.execute("CREATE TABLE loan (book)")
def lend(b):
    if b == 4: raise ValueError
    db.execute("INSERT INTO loan VALUES (?)", (b,))
def count(): return db.execute("SELECT count(*) FROM loan").fetchone()[0]
db.execute("BEGIN")
try:
    for b in (1, 2, 3, 4, 5): lend(b)
    db.execute("COMMIT")
except ValueError:
    db.execute("ROLLBACK")
print(count())`, ["3","0","4","5"], 1, "One transaction around all calls: all or none."],
  ["o", `class Tx:
    def __enter__(self): return self
    def __exit__(self, t, e, tb): print("rollback" if t else "commit", end=" ")
try:
    with Tx(): raise ValueError
except ValueError: pass
with Tx():
    try: raise ValueError
    except ValueError: pass`, ["rollback rollback","commit commit","rollback commit","commit rollback"], 2, "If the exception is caught inside, the block does not notice it and commits."],
  ["o", `import sqlite3
db = sqlite3.connect(":memory:", isolation_level=None)
db.execute("CREATE TABLE b (x)")
db.execute("BEGIN")
db.execute("SAVEPOINT s")
db.execute("INSERT INTO b VALUES (1)")
db.execute("RELEASE s")
inside = db.execute("SELECT count(*) FROM b").fetchone()[0]
db.execute("ROLLBACK")
print(inside, db.execute("SELECT count(*) FROM b").fetchone()[0])`, ["1 0","1 1","0 0","0 1"], 0, "The savepoint is finished, but the outer transaction undoes it all."],
  ["o", `from itertools import count
n = count(1)
def make_book(**values):
    return {"title": f"Book {next(n)}", "copies": 1} | values
a, b = make_book(), make_book(copies=3, title="Moor")
print(a["title"], b["title"], b["copies"], make_book()["title"])`, ["Book 1 Moor 3 Book 2","Book 1 Book 2 1 Book 3","Book 0 Moor 3 Book 1","Book 1 Moor 3 Book 3"], 3, "The default value is calculated also when it is replaced, so the counter goes on."],
  ["o", `from unittest.mock import Mock
session = Mock()
session.scalars.return_value.all.return_value = ["late loan"]
def overdue(session):
    return session.scalars("SELECT nonsense FROM nowhere").all()
print(overdue(session) == ["late loan"])`, ["True","False","An SQL error","None"], 0, "The test would pass although the query is nonsense."],
  ["o", `class Memory:
    def __init__(self): self.d = {}
    def add(self, k, v): self.d[k] = v
import sqlite3
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE t (k PRIMARY KEY, v)")
m, seen = Memory(), []
for add in (m.add, lambda k, v: db.execute("INSERT INTO t VALUES (?, ?)", (k, v))):
    try:
        add(1, "a"); add(1, "b"); seen.append("ok")
    except sqlite3.IntegrityError:
        seen.append("refused")
print(seen)`, ["['ok', 'ok']","['refused', 'refused']","['ok', 'refused']","['refused', 'ok']"], 2, "The fake is too kind. A contract test finds this."],
  ["o", `from typing import Protocol, runtime_checkable
@runtime_checkable
class Books(Protocol):
    def title(self, isbn): ...
class A:
    def title(self, isbn): return "x"
class B:
    def name(self, isbn): return "x"
print(isinstance(A(), Books), isinstance(B(), Books))`, ["True True","True False","False False","False True"], 1, "A protocol asks only for the methods, not for inheritance."],
  ["o", `outbox, sent = [("mail", 1), ("mail", 2)], []
done = set()
def worker(crash_after=None):
    for i, row in enumerate(outbox):
        if row in done: continue
        sent.append(row[1])
        if i == crash_after: return
        done.add(row)
worker(crash_after=0); worker()
print(sent)`, ["[1, 2]","[2]","[1, 2, 2]","[1, 1, 2]"], 3, "It broke off between sending and marking, so message 1 comes twice."],
  ["o", `from sqlalchemy import create_engine, func, select
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column, sessionmaker
class Base(DeclarativeBase): pass
class B(Base):
    __tablename__ = "b"
    id: Mapped[int] = mapped_column(primary_key=True)
e = create_engine("sqlite://"); Base.metadata.create_all(e)
S = sessionmaker(e)
def job(n):
    try:
        with S.begin() as s:
            for i in range(n):
                s.add(B()); s.flush()
                if i == 2: raise ValueError
    except ValueError: pass
    with S() as s: return s.scalar(select(func.count(B.id)))
print(job(2), job(5))`, ["2 7","2 4","2 2","0 0"], 2, "The second job fails and leaves nothing behind.", {"lib":"SQLAlchemy 2"}],
  ["o", `from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column
class Base(DeclarativeBase): pass
class B(Base):
    __tablename__ = "b"
    id: Mapped[int] = mapped_column(primary_key=True)
e = create_engine("sqlite://"); Base.metadata.create_all(e)
with Session(e) as s:
    b = B(); s.add(b)
    before = b.id
    s.flush()
    print(before, b.id, s.in_transaction())`, ["None 1 True","1 1 True","None 1 False","None None True"], 0, "The flush brings the id, and the transaction is still open.", {"lib":"SQLAlchemy 2"}],
  ["o", `from sqlalchemy import create_engine, event, func, select
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column
class Base(DeclarativeBase): pass
class B(Base):
    __tablename__ = "b"
    id: Mapped[int] = mapped_column(primary_key=True)
e = create_engine("sqlite://"); Base.metadata.create_all(e)
event.listen(e, "connect", lambda c, r: None)
q = select(func.count(B.id))
with e.connect() as conn:
    outer = conn.begin()
    with Session(conn) as s:
        s.add(B()); s.commit()
    inside = conn.scalar(q)
    outer.rollback()
    print(inside, conn.scalar(q))`, ["1 1","0 0","0 1","1 0"], 3, "The session joins the transaction of the connection. Its commit does not end the outer one.", {"lib":"SQLAlchemy 2"}],
  ["o", `def may_lend(open_loans, copies, lent):
    if lent >= copies: return "no copy"
    if open_loans >= 2: return "too many"
    return "ok"
print([may_lend(*c) for c in [(0, 1, 0), (0, 1, 1), (2, 5, 0), (2, 1, 1)]])`, ["['ok', 'no copy', 'too many', 'too many']","['ok', 'no copy', 'too many', 'no copy']","['ok', 'ok', 'too many', 'no copy']","['no copy', 'no copy', 'too many', 'no copy']"], 1, "A pure rule can be tested in many cases without a database."],
  ["t", "Where in a program do you open sessions and where do you commit, and why?", "At the edge: in a request through a dependency, in a command or in the handler of a message, with one begin block. All functions inside get the session as an argument, may flush, but never commit. Then one job is exactly one transaction, functions can be combined freely, and an exception undoes everything. If a helper commits, the caller can no longer decide. It also makes tests easy, because the test can hand in a session of its own and undo everything afterwards."],
  ["t", "Do you use the repository pattern with SQLAlchemy? Give reasons.", "Partly. The session already is a unit of work and offers get and add, so I do not write a general repository for each table; it would only become a worse select. But I give queries that have a meaning in the subject a method with a name, such as overdue loans, so that the condition stands in one place and is tested once. A full abstraction with an interface is worth it if the rules have to work with several stores, or if many rule tests are to run against a fake in memory."],
  ["t", "How do you isolate database tests from each other?", "Each test gets a connection with an outer transaction, and the session is bound to this connection with join_transaction_mode create_savepoint. If the code commits, only a savepoint is released, and at the end the outer transaction is rolled back. The tables are created once per run, best with the migrations. That costs about a millisecond per test. Tests for concurrency or for things that happen at a real commit cannot use this; they commit really, and the tables are emptied afterwards."],
  ["t", "Mock, fake or real database: when do you take what?", "For queries I take the real database, of the same kind as in production, since a mock only repeats how the code is written and does not notice a wrong query. For rules with many cases I prefer pure functions, or a fake repository in memory that really stores something. So that the fake does not become too kind, the same contract tests run against it and against the real one. Mocks I use for the outside world, such as a payment service, where I want to check that exactly one call was made."],
  ["t", "What makes good test data?", "Each test makes what it needs and shows only what matters, for example a book with one copy. Factories fill in the rest with sensible values, unique ones from a counter, so that failures can be repeated. They flush but do not commit. I avoid large common data sets, because tests then depend on details nobody knows, and a small change breaks many of them. For queries I always add rows that must not appear, because a missing condition shows only there."],
  ["t", "How do you turn errors in the business rules into HTTP answers?", "The rule raises an exception of its own, such as NotPossible, and knows nothing about HTTP. The exception leaves the transaction block, so everything is rolled back, and the edge translates it, in FastAPI with an exception handler, to 409 or 404 with a message for the user. The command line translates the same exception in another way. It is important not to catch it inside the block, since the block would then end normally and commit what has been done so far."],
  ["t", "After saving an order an e-mail has to be sent. How do you do it reliably?", "Not within the transaction, because it may still fail, and a slow mail server would hold the locks. The simple way is to send after the commit, but if the process dies between the two, the mail is lost. The reliable one is an outbox: in the same transaction I write a row with the message, and a worker reads such rows, sends and marks them. Then nothing is lost, but a message may be sent twice, so it carries an id by which the recipient can recognise repetitions."],
  ["t", "How do you notice that a project has too many layers?", "If a new column means changes in many files that only pass on the value. If classes have one method which calls one method of the same name. If tests consist mainly of mocks that repeat the structure. And if nobody can say which problem a layer solves today. The argument that the database could be exchanged some day is seldom real. I start with a session as an argument and queries in the endpoint, and pull out a rule or a query as soon as it is needed a second or third time."],
  ["t", "Why does a check in Python not protect against two readers taking the last copy?", "Both transactions read that one copy is free before either has written, both decide yes, and both insert. The check and the writing have to be protected together. Either I lock the row of the book with SELECT FOR UPDATE, so that the second waits and then sees the new state, or the database itself refuses, for example by a unique index over open loans per copy, and I translate the IntegrityError. A version number with a retry is a third way. A test for this needs two real transactions."],
  ["t", "Which tests would you write for a small module that lends books?", "The rule itself with many cases, as a pure function or with a fake: free, no copy, too many loans. Each query against the real database, with rows that must appear and ones that must not. One or two tests per endpoint, success, refusal and wrong input. One test that an error in the middle of several loans leaves nothing behind. One for the constraint against double loans, with two transactions. And a count of the queries for the page with the list, so that no N+1 comes in unnoticed."],
  ["c", "All or nothing", "Write the class `Job` as a context manager for a `sqlite3` connection opened with `isolation_level=None`. `with Job(conn) as job:` begins a transaction and ends it with `COMMIT` or, after an exception, `ROLLBACK`; the exception goes on. Jobs can be **nested**: an inner `Job` on the same connection makes a savepoint, and if it fails, only its own changes are undone. `job.after(function)` registers something that runs **after the successful commit of the outermost** job, in this order. If a job fails, the functions registered in it (and further inside) are dropped.", `class Job:
    def __init__(self, conn):
        self.conn = conn
    def __enter__(self):
        self.conn.execute("BEGIN")
        return self
    def __exit__(self, t, e, tb):
        self.conn.execute("COMMIT")
    def after(self, function):
        function()`, `import sqlite3
def fresh():
    c = sqlite3.connect(":memory:", isolation_level=None)
    c.execute("CREATE TABLE loan (b)")
    return c
def books(c): return [b for (b,) in c.execute("SELECT b FROM loan ORDER BY b")]
def lend(c, b): c.execute("INSERT INTO loan VALUES (?)", (b,))
c, log = fresh(), []
with Job(c) as j:
    lend(c, 1)
    j.after(lambda: log.append(("mail 1", c.in_transaction)))
    assert log == [], "only after the commit"
assert books(c) == [1] and log == [("mail 1", False)]
try:
    with Job(c) as j:
        lend(c, 2)
        j.after(lambda: log.append("never"))
        raise ValueError("x")
except ValueError:
    pass
else:
    raise AssertionError("the exception must go on")
assert books(c) == [1] and len(log) == 1 and not c.in_transaction
log.clear()
with Job(c) as outer:
    lend(c, 3)
    outer.after(lambda: log.append("a"))
    with Job(c) as inner:
        lend(c, 4)
        inner.after(lambda: log.append("b"))
    try:
        with Job(c) as inner:
            lend(c, 5)
            inner.after(lambda: log.append("no"))
            with Job(c) as deep:
                lend(c, 6)
                deep.after(lambda: log.append("no"))
            raise KeyError
    except KeyError:
        pass
    outer.after(lambda: log.append("c"))
    assert log == []
assert books(c) == [1, 3, 4] and log == ["a", "b", "c"], (books(c), log)
d = fresh()
with Job(c), Job(d):
    lend(c, 7); lend(d, 7)
assert books(d) == [7] and 7 in books(c)`, `class Job:
    open_jobs = {}

    def __init__(self, conn):
        self.conn, self.later = conn, []

    def __enter__(self):
        self.stack = Job.open_jobs.setdefault(id(self.conn), [])
        self.name = f"job{len(self.stack)}"
        self.conn.execute(f"SAVEPOINT {self.name}" if self.stack else "BEGIN")
        self.stack.append(self)
        return self

    def __exit__(self, t, e, tb):
        self.stack.pop()
        if self.stack:
            if t:
                self.conn.execute(f"ROLLBACK TO {self.name}")
            else:
                self.stack[-1].later += self.later
            self.conn.execute(f"RELEASE {self.name}")
            return
        del Job.open_jobs[id(self.conn)]
        self.conn.execute("ROLLBACK" if t else "COMMIT")
        if not t:
            for function in self.later:
                function()

    def after(self, function):
        self.later.append(function)`],
  ["c", "A repository with a contract", "There is the class `Loan(id, reader, due, returned)`, `due` is an `int` (day), `returned` a `bool`. Write two classes with the same behaviour: `MemoryLoans()` and `SqlLoans(session)`. Methods: `add(loan)` stores a loan and gives it an `id` if it has none (it must be there right afterwards; never `commit`). `overdue(day)` gives the loans not returned with `due < day`, sorted by `due`, then `id`. `readers()` gives the sorted names, each once, of those with loans not returned.", `class MemoryLoans:
    def __init__(self):
        self.items = []
    def add(self, loan):
        self.items.append(loan)
    def overdue(self, day):
        return [l for l in self.items if l.due <= day]
    def readers(self):
        return [l.reader for l in self.items]
class SqlLoans(MemoryLoans):
    def __init__(self, session):
        super().__init__()`, `from sqlalchemy import create_engine, event, func, select
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column
class Base(DeclarativeBase): pass
class Loan(Base):
    __tablename__ = "loan"
    id: Mapped[int] = mapped_column(primary_key=True)
    reader: Mapped[str]
    due: Mapped[int]
    returned: Mapped[bool] = mapped_column(default=False)
globals().update(Loan=Loan, select=select)
engine = create_engine("sqlite://")
Base.metadata.create_all(engine)
def contract(loans):
    assert loans.overdue(99) == [] and loans.readers() == []
    data = [Loan(reader="Cem", due=5, returned=False), Loan(reader="Ann", due=3, returned=False), Loan(reader="Ann", due=5, returned=False),
            Loan(reader="Bob", due=1, returned=True), Loan(reader="Dora", due=9, returned=False)]
    for l in data:
        loans.add(l)
        assert l.id is not None, "the id must be there after add"
    assert len({l.id for l in data}) == 5
    a, b, c, d, e = data
    assert loans.overdue(9) == [b, a, c], [(l.reader, l.due) for l in loans.overdue(9)]
    assert loans.overdue(3) == []
    assert loans.readers() == ["Ann", "Cem", "Dora"]
    b.returned = True
    assert loans.overdue(9) == [a, c]
    late = Loan(reader="Eva", due=0)
    late.returned = False
    loans.add(late)
    assert loans.overdue(1) == [late]
contract(MemoryLoans())
with Session(engine) as s:
    commits = []
    event.listen(s, "after_commit", lambda s: commits.append(1))
    contract(SqlLoans(s))
    assert not commits, "a repository never commits"
    assert s.scalar(select(func.count(Loan.id))) == 6
    s.rollback()
    assert s.scalar(select(func.count(Loan.id))) == 0`, `from itertools import count
from sqlalchemy import select

class MemoryLoans:
    def __init__(self):
        self.items, self.numbers = [], count(1)

    def add(self, loan):
        if loan.id is None:
            loan.id = next(self.numbers)
        self.items.append(loan)

    def overdue(self, day):
        return sorted((l for l in self.items if not l.returned and l.due < day), key=lambda l: (l.due, l.id))

    def readers(self):
        return sorted({l.reader for l in self.items if not l.returned})

class SqlLoans:
    def __init__(self, session):
        self.session = session

    def add(self, loan):
        self.session.add(loan)
        self.session.flush()

    def overdue(self, day):
        stmt = select(Loan).where(~Loan.returned, Loan.due < day).order_by(Loan.due, Loan.id)
        return list(self.session.scalars(stmt))

    def readers(self):
        return list(self.session.scalars(select(Loan.reader).where(~Loan.returned).distinct().order_by(Loan.reader)))`, {"lib":"SQLAlchemy 2"}],
  ["c", "The outbox", "Write `work(conn, send, limit=10)` for a `sqlite3` connection opened with `isolation_level=None`, with the table `outbox(id, text, tries, done)`. In the order of the `id` it takes at most `limit` rows with `done = 0` and `tries < 3` and calls `send(id, text)` for each. **No transaction may be open** while it sends. On success the row gets `done = 1`; on an exception `tries` goes up by one, and the others go on. Each row is noted **before** the next one is sent. The return value is `(sent, failed)`.", `def work(conn, send, limit=10):
    rows = conn.execute("SELECT id, text FROM outbox").fetchall()
    conn.execute("BEGIN")
    for id, text in rows:
        send(id, text)
        conn.execute("UPDATE outbox SET done = 1 WHERE id = ?", (id,))
    conn.execute("COMMIT")
    return len(rows), 0`, `import sqlite3
c = sqlite3.connect(":memory:", isolation_level=None)
c.execute("CREATE TABLE outbox (id INTEGER PRIMARY KEY, text TEXT, tries INTEGER DEFAULT 0, done INTEGER DEFAULT 0)")
c.executemany("INSERT INTO outbox (text) VALUES (?)", [("a",), ("bad",), ("c",), ("d",)])
got = []
def send(id, text):
    assert not c.in_transaction, "a transaction is open while sending"
    open_before = c.execute("SELECT count(*) FROM outbox WHERE id < ? AND done = 0 AND tries = 0", (id,)).fetchone()[0]
    assert open_before == 0, "note each row before sending the next one"
    got.append(text)
    if text == "bad": raise OSError("mail server")
assert work(c, send, 3) == (2, 1) and got == ["a", "bad", "c"], got
assert work(c, send) == (1, 1) and got[3:] == ["bad", "d"], got
assert work(c, send) == (0, 1)
assert work(c, send) == (0, 0), "after three attempts it is enough"
assert c.execute("SELECT text, tries, done FROM outbox ORDER BY id").fetchall() == [("a", 0, 1), ("bad", 3, 0), ("c", 0, 1), ("d", 0, 1)]`, `def work(conn, send, limit=10):
    rows = conn.execute("SELECT id, text FROM outbox WHERE done = 0 AND tries < 3 ORDER BY id LIMIT ?", (limit,)).fetchall()
    sent = failed = 0
    for id, text in rows:
        try:
            send(id, text)
        except Exception:
            conn.execute("UPDATE outbox SET tries = tries + 1 WHERE id = ?", (id,))
            failed += 1
        else:
            conn.execute("UPDATE outbox SET done = 1 WHERE id = ?", (id,))
            sent += 1
    return sent, failed`],
],
/* == end repository-unit-of-work == */
/* == sqlalchemy-async == */
'sqlalchemy-async': [
  ["m", "What does asynchronous database access improve?", ["The time of a single query","Other tasks can work while one waits for the database","The number of connections the database allows","The size of the results"], 1, "A single query takes just as long."],
  ["m", "A synchronous session is used inside `async def`. What happens?", ["SQLAlchemy raises an error","The query runs in a thread","The query blocks the event loop and with it all other tasks","Nothing special"], 2, "It is noticed only under load, when everybody waits."],
  ["m", "Which of these calls needs an `await`?", ["`session.commit()`","`session.add(obj)`","`select(Customer)`","`result.all()` after `await session.scalars(…)`"], 0, "Everything that sends SQL is awaited."],
  ["m", "What does `MissingGreenlet` usually mean?", ["The package greenlet is missing","The event loop is closed","The query is wrong","A query was to be sent secretly in a place without `await`"], 3, "For example an attribute that was not loaded."],
  ["m", "Why can lazy loading not work in asyncio?", ["Relationships do not exist there","An attribute access cannot be awaited","Async drivers know no joins","The session has no identity map"], 1, "So everything has to be loaded in a line with `await`."],
  ["m", "Why is `expire_on_commit=False` practically required for `AsyncSession`?", ["Commits would be slower otherwise","Otherwise nothing is saved","After a commit the next attribute access would have to load, without an `await`","It saves connections"], 2, "The values stay in the object with this setting."],
  ["m", "What does `await customer.awaitable_attrs.orders` do?", ["It loads the relationship with a visible query","It loads it in the background","It only checks whether it is loaded","It returns a copy of the session"], 0, "It needs `AsyncAttrs` in the base class. In a loop it is N+1 again."],
  ["m", "May two tasks in `asyncio.gather` share one `AsyncSession`?", ["Yes, that is what it is made for","Yes, if both only read","Only with PostgreSQL","No, a session has one connection and belongs to one task"], 3, "Sometimes it works by chance, which is worse than an error."],
  ["m", "What does `await conn.run_sync(Base.metadata.create_all)` do?", ["It starts a thread","It runs synchronous SQLAlchemy code over the asynchronous driver","It waits for all other tasks","It switches to the synchronous driver"], 1, "The function gets a normal connection and runs in a greenlet."],
  ["m", "A function calculates for two seconds. Does `session.run_sync` keep the loop free?", ["Yes, always","Yes, with asyncpg","No, only the database access is asynchronous; use `asyncio.to_thread`","No, it raises an error"], 2, "`run_sync` is not a thread."],
  ["m", "What does `session.stream_scalars` do differently from `scalars`?", ["It fetches the result in portions instead of all at once","It needs no connection","It sends one query per row","It sorts the rows"], 0, "The connection stays occupied until the end."],
  ["m", "Two tests with their own event loops share one engine. What can happen?", ["The tests become slower","The tables disappear","Nothing","Errors such as “attached to a different loop”"], 3, "Connections belong to the loop in which they were opened. `NullPool` helps."],
  ["m", "What is wrong with `await session.scalars(stmt).all()`?", ["`scalars` does not exist","`.all()` is called on the coroutine; parentheses are missing","`all` needs a number","Nothing"], 1, "Write `(await session.scalars(stmt)).all()`."],
  ["m", "You forget the `await` before `session.commit()`. What do you see?", ["An exception at once","A second commit later","Only a warning “was never awaited”, and nothing is saved","The program stops"], 2, "Turn this warning into an error in tests."],
  ["m", "A request loads a customer, waits two seconds for a payment service, and then saves, all in one session. What is the problem?", ["The connection is held while nothing happens, and the pool runs empty","The customer is deleted","The payment is made twice","The session needs a lock"], 0, "Close the session before the foreign call and open a new one after it."],
  ["m", "How do you register `before_cursor_execute` for an async engine?", ["On the session","It is not possible","On the coroutine","On `engine.sync_engine`"], 3, "Behind each async engine there is a normal one."],
  ["m", "How is a session provided in FastAPI?", ["As a global variable","By a dependency with `async with` and `yield`","By a decorator on the engine","By `gather`"], 1, "Then it is closed also after errors and cancellations."],
  ["m", "What should a background task that runs after the answer do?", ["Use the session of the request","Use a global session","Open a session of its own","Commit the session of the request"], 2, "The session of the request may already be closed."],
  ["m", "Why does `lazy=\"raise\"` help in async projects?", ["The error names the relationship that was not loaded","It loads quicker","It makes attributes awaitable","It replaces `selectinload`"], 0, "That is easier to understand than `MissingGreenlet`."],
  ["m", "1,000 tasks ask for a connection, the pool has 15. What happens?", ["1,000 connections are opened","985 tasks get an error at once","The loop stops","15 work, the others wait, and after 30 seconds they get a TimeoutError"], 3, "The pool protects the database and limits the service."],
  ["o", `import asyncio
async def scalars():
    return [1, 2]
async def main():
    try:
        print(len(await scalars()), end=" ")
        c = scalars()
        print(await c.copy())
    except AttributeError as e:
        print("AttributeError")
    c.close()
await main()`, ["2 AttributeError","2 [1, 2]","AttributeError","2 2"], 0, "The second line asks the coroutine for `copy`, not the list."],
  ["o", `import asyncio
log = []
async def query(n, t):
    log.append(f"start {n}")
    await asyncio.sleep(t)
    log.append(f"end {n}")
async def main():
    await asyncio.gather(query("a", 0.03), query("b", 0.01))
    print(log)
await main()`, ["['start a', 'end a', 'start b', 'end b']","['start a', 'start b', 'end a', 'end b']","['start a', 'start b', 'end b', 'end a']","['start b', 'end b', 'start a', 'end a']"], 2, "While a waits, b can begin and even finish."],
  ["o", `import asyncio
async def ticker(out):
    for _ in range(3):
        out.append("tick")
        await asyncio.sleep(0)
async def sync_query(out):
    sum(range(100_000))
    out.append("query")
async def main():
    out = []
    await asyncio.gather(sync_query(out), ticker(out))
    print(out)
await main()`, ["['tick', 'tick', 'tick', 'query']","['tick', 'query', 'tick', 'tick']","['query']","['query', 'tick', 'tick', 'tick']"], 3, "The calculation stands for a synchronous query: without an `await` nobody else gets a turn."],
  ["o", `import asyncio
class Session:
    busy = False
    async def scalar(self, x):
        if self.busy:
            raise RuntimeError("another operation is in progress")
        self.busy = True
        await asyncio.sleep(0.01)
        self.busy = False
        return x
async def main():
    s = Session()
    r = await asyncio.gather(s.scalar(1), s.scalar(2), return_exceptions=True)
    print([type(x).__name__ for x in r])
await main()`, ["['int', 'int']","['int', 'RuntimeError']","['RuntimeError', 'RuntimeError']","['RuntimeError', 'int']"], 1, "The first is still waiting when the second one begins on the same connection."],
  ["o", `import asyncio
from contextlib import asynccontextmanager
log = []
@asynccontextmanager
async def session():
    log.append("open")
    try:
        yield
    finally:
        log.append("close")
async def request():
    async with session():
        await asyncio.sleep(1)
        log.append("done")
async def main():
    try:
        async with asyncio.timeout(0.01):
            await request()
    except TimeoutError:
        log.append("timeout")
    print(log)
await main()`, ["['open', 'timeout']","['open', 'done', 'close', 'timeout']","['open', 'close', 'timeout']","['open', 'timeout', 'close']"], 2, "The cancellation leaves the block, so the session is closed first."],
  ["o", `import asyncio
async def main():
    pool = asyncio.Semaphore(2)
    now = top = 0
    async def request():
        nonlocal now, top
        async with pool:
            now += 1
            top = max(top, now)
            await asyncio.sleep(0.001)
            now -= 1
    await asyncio.gather(*(request() for _ in range(10)))
    print(top, now)
await main()`, ["2 0","10 0","2 2","1 0"], 0, "The pool lets only two through at the same time, no matter how many tasks there are."],
  ["o", `import asyncio
async def rows():
    for i in range(5):
        yield i
async def partitions(source, size):
    pack = []
    async for x in source:
        pack.append(x)
        if len(pack) == size:
            yield pack
            pack = []
    if pack:
        yield pack
async def main():
    print([p async for p in partitions(rows(), 2)])
await main()`, ["[[0, 1], [2, 3]]","[[0, 1, 2, 3, 4]]","[[0, 1], [2, 3], [4, None]]","[[0, 1], [2, 3], [4]]"], 3, "The last portion is smaller."],
  ["o", `import inspect
class Orders:
    def __await__(self):
        yield
class Customer:
    @property
    def orders(self): return ["o1"]
    @property
    def later(self): return Orders()
c = Customer()
print(inspect.isawaitable(c.orders), inspect.isawaitable(c.later))`, ["True True","False True","False False","True False"], 1, "An ordinary attribute gives its value at once. Only something awaitable can wait."],
  ["o", `from sqlalchemy.exc import MissingGreenlet
from sqlalchemy.util import await_only, greenlet_spawn
async def driver():
    return 7
def code():
    return await_only(driver()) + 1
async def main():
    a = await greenlet_spawn(code)
    c = driver()
    try:
        await_only(c)
    except MissingGreenlet:
        c.close()
        print(a, "MissingGreenlet")
await main()`, ["7 MissingGreenlet","MissingGreenlet MissingGreenlet","8 MissingGreenlet","8 7"], 2, "With `greenlet_spawn` outside the bridge stands, without it there is nobody to hand over to.", {"lib":"SQLAlchemy 2"}],
  ["o", `import inspect
from sqlalchemy.ext.asyncio import AsyncSession
print([inspect.iscoroutinefunction(getattr(AsyncSession, n)) for n in ("add", "commit", "scalars", "delete")])`, ["[False, True, True, True]","[True, True, True, True]","[False, True, True, False]","[False, False, True, False]"], 0, "`add` only takes a note. `delete` may have to load children for the cascade.", {"lib":"SQLAlchemy 2"}],
  ["o", `from sqlalchemy import create_engine
from sqlalchemy.ext.asyncio import create_async_engine
from sqlalchemy.exc import InvalidRequestError
try:
    create_async_engine("sqlite:///shop.db")
except InvalidRequestError as e:
    print("async driver" in str(e))`, ["False","True","None","shop.db"], 1, "“The asyncio extension requires an async driver”, such as `sqlite+aiosqlite`.", {"lib":"SQLAlchemy 2"}],
  ["o", `import asyncio, warnings
saved = []
async def commit():
    saved.append(1)
async def main():
    with warnings.catch_warnings(record=True) as w:
        warnings.simplefilter("always")
        commit()
        await asyncio.sleep(0)
        import gc; gc.collect()
        print(len(saved), w[0].category.__name__)
await main()`, ["1 RuntimeWarning","0 DeprecationWarning","1 UserWarning","0 RuntimeWarning"], 3, "The coroutine was made but never run, so nothing was saved."],
  ["t", "Why does lazy loading fail with `AsyncSession`, and what do you do instead?", "A relationship is loaded when the attribute is touched, and an attribute access contains no await. The query would have to block the event loop, so SQLAlchemy refuses with MissingGreenlet. I load what I need in advance, with selectinload for lists and joinedload for single objects. For single cases there is awaitable_attrs with AsyncAttrs, which is lazy loading with a visible await, or refresh with the names of the attributes. With lazy=\"raise\" in the mapping the error message names the relationship."],
  ["t", "Explain how SQLAlchemy can offer an async API although its core is synchronous.", "Calls such as await session.execute start the synchronous core in a greenlet, a small stack that can be paused. When the core reaches the driver, await_only hands the coroutine of the driver out to greenlet_spawn, and there it is really awaited, so the event loop is free. With the result the greenlet continues. If synchronous code is called without this outer part, for example by an attribute access, there is nobody who could await, and that is exactly what MissingGreenlet says."],
  ["t", "A service moves from threads to asyncio. What changes for the database?", "Queries do not get quicker, and the database allows no more connections than before. With threads the number of threads limited the load, now thousands of tasks may ask for a connection, so the pool becomes the limit, and the others wait until its timeout. So transactions must be short, foreign services must not be called with an open session, and the size of the pool times the number of processes has to fit the server. The gain lies in many requests that wait for something at the same time."],
  ["t", "When would you not use the async session?", "If the application is synchronous anyway, such as classic Django or Flask, a script, or an import that sends one query after the other. There is nothing to be gained, but errors are harder to read, lazy loading is missing, and tests need more care because of event loops. Also if the work is mainly calculating, asyncio does not help. In an async framework I do use it, because a synchronous session would block the loop; the alternative there is running the whole function in a thread."],
  ["t", "How do you run two queries at the same time in one request, and is it worth it?", "Each task needs its own session, since a session has one connection and one transaction. So each function opens one with async with, and gather starts them together. That costs a second connection per request, and both transactions may see different states. Under load requests can block each other if all hold one connection and wait for a second one. So I do it only if both queries are really slow and independent. Often one better query or a cache is the simpler way."],
  ["t", "How do you organise session and engine in a FastAPI application?", "The engine is made once at the start, in the lifespan function, and disposed at the end. An async_sessionmaker with expire_on_commit=False belongs to it. A dependency opens a session with async with and yields it, so each request has its own, and it is closed also after an exception or a cancellation. One place decides about the commit. Background tasks open their own session. In tests I replace the dependency by one that works on a connection which is rolled back at the end."],
  ["t", "How do you export a million rows from an async service?", "Not with scalars, which loads everything into memory and blocks the loop while it makes the objects. I use stream_scalars, or better a stream of columns, with yield_per, for example 1,000 rows, and pass on each portion as a streaming response. The connection stays busy during the whole export, so a slow client costs one place in the pool. For that I use a small separate pool, or I read by key in several short queries, or write the file in a background job and give out a link."],
  ["t", "What is `run_sync` for, and what is it not for?", "It runs synchronous SQLAlchemy code over the asynchronous driver: create_all, reflection, existing functions that expect a normal session, even with lazy loading, because inside it the greenlet bridge stands. That makes it possible to change a project step by step. It is not a thread. If the function calculates for a long time or calls a blocking library, the event loop stands still as before. For this I use asyncio.to_thread or a process, with a synchronous session of its own if needed."],
  ["t", "Which problems do you know with event loops and engines in tests?", "Connections belong to the event loop in which they were opened. If the test framework makes a new loop for each test, and the engine is shared, a later test gets a connection of a dead loop and fails with “attached to a different loop” or “event loop is closed”. Either all tests and the engine use a common loop, by the loop_scope of the fixture, or the engine uses NullPool, so nothing survives a test. I also dispose of the engine at the end, and turn warnings about coroutines that were never awaited into errors."],
  ["t", "What happens to the database when a request is cancelled in the middle of a query?", "asyncio raises CancelledError at the await. async with leaves the block, so the session is rolled back and the connection goes back to the pool or is closed. Whether the server stops the query depends on the driver; asyncpg sends a cancel request. So I also set a statement_timeout, or a query without a reader may run for minutes. I never catch CancelledError without raising it again, and I do not use the session after it but begin with a new one."],
  ["c", "The greenlet bridge with a generator", "Without greenlets the bridge can be shown with generators. “Synchronous” code is a generator that hands out coroutines with `yield` and gets their results. Write `async def spawn(generator)`: it runs the generator, awaits everything that is handed out, sends the result back in, and returns the return value of the generator. If a coroutine raises an exception, it is raised **inside** the generator at the `yield`, so that the code there can catch it. If the generator hands out something that cannot be awaited, a `TypeError` is raised inside it.", `async def spawn(generator):
    result = None
    for coroutine in generator:
        result = await coroutine
    return result`, `import asyncio
async def query(x, t=0.001):
    await asyncio.sleep(t)
    if x == "bad":
        raise ValueError("bad query")
    return x * 2
def code(a):
    x = yield query(a)
    y = yield query(x)
    return [x, y]
def careful():
    try:
        yield query("bad")
    except ValueError as e:
        z = yield query(5)
        return f"{e}, then {z}"
def careless():
    yield query("bad")
def wrong():
    try:
        yield 42
    except TypeError:
        return "not awaitable"
def nothing():
    return "no query"
    yield
async def main():
    assert await spawn(code(1)) == [2, 4]
    assert await spawn(careful()) == "bad query, then 10"
    assert await spawn(wrong()) == "not awaitable"
    assert await spawn(nothing()) == "no query"
    try:
        await spawn(careless())
    except ValueError:
        pass
    else:
        raise AssertionError("the exception has to come out")
    order = []
    def slow(n, t):
        for i in range(2):
            order.append(n)
            yield query(i, t)
    await asyncio.gather(spawn(slow("a", 0.02)), spawn(slow("b", 0.002)))
    assert order == ["a", "b", "b", "a"], order
await main()`, `import inspect

async def spawn(generator):
    try:
        item = next(generator)
        while True:
            try:
                if not inspect.isawaitable(item):
                    raise TypeError(f"cannot await {type(item).__name__}")
                result = await item
            except Exception as e:
                item = generator.throw(e)
            else:
                item = generator.send(result)
    except StopIteration as stop:
        return stop.value`],
  ["c", "One session per task", "There is an asynchronous factory: `async with new_session() as s:` gives a session with `await s.scalar(x)`. Write `async def load_all(new_session, keys, limit)`: it calls `s.scalar(key)` for each key and returns the results in the order of the keys. Each key gets **a session of its own**, at most `limit` sessions are open at the same time, and as many as possible work at once. If one query fails, the result for this key is `None`, and the others go on.", `async def load_all(new_session, keys, limit):
    async with new_session() as s:
        return [await s.scalar(k) for k in keys]`, `import asyncio
state = {"open": 0, "top": 0, "made": 0}
class S:
    busy = False
    async def __aenter__(self):
        state["open"] += 1; state["made"] += 1
        state["top"] = max(state["top"], state["open"])
        return self
    async def __aexit__(self, *a):
        state["open"] -= 1
    async def scalar(self, x):
        assert not self.busy, "one session in two tasks"
        self.busy = True
        await asyncio.sleep(0.01 if x % 2 else 0.002)
        self.busy = False
        if x == 13:
            raise ValueError("bad")
        return x * 10
async def main():
    assert await load_all(S, range(12), 4) == [i * 10 for i in range(12)]
    assert state == {"open": 0, "top": 4, "made": 12}, state
    assert await load_all(S, [1, 13, 2], 10) == [10, None, 20]
    assert state["open"] == 0
    assert await load_all(S, [], 3) == []
    state["top"] = 0
    assert await load_all(S, iter([3, 3]), 1) == [30, 30] and state["top"] == 1
await main()`, `import asyncio

async def load_all(new_session, keys, limit):
    places = asyncio.Semaphore(limit)

    async def one(key):
        async with places:
            try:
                async with new_session() as s:
                    return await s.scalar(key)
            except Exception:
                return None

    return await asyncio.gather(*(one(k) for k in keys))`],
  ["c", "Do not hold the connection", "A payment used to run with one session for everything, and the connection was held while the payment service was working. Write `async def pay(new_session, service, order_id)`. `async with new_session() as s:` gives a session with `await s.get(order_id)` (a dictionary or `None`), `await s.set(order_id, status)` and `await s.commit()`. Course: load the order; if it is missing, `LookupError`; if its status is not `\"open\"`, return it unchanged. Set the status `\"paying\"` and commit. Then call `await service(order[\"total\"])` **without an open session**. If it returns `True`, set `\"paid\"`, otherwise or on an exception `\"open\"` again, commit, and return the new status.", `async def pay(new_session, service, order_id):
    async with new_session() as s:
        order = await s.get(order_id)
        ok = await service(order["total"])
        await s.set(order_id, "paid" if ok else "open")
        await s.commit()
        return "paid" if ok else "open"`, `import asyncio
db = {1: {"total": 5, "status": "open"}, 2: {"total": 7, "status": "open"}, 3: {"total": 9, "status": "paid"}, 4: {"total": 1, "status": "open"}}
state = {"open": 0}
class S:
    async def __aenter__(self):
        state["open"] += 1; self.work = {}
        return self
    async def __aexit__(self, *a):
        state["open"] -= 1
    async def get(self, i):
        await asyncio.sleep(0)
        return dict(db[i]) if i in db else None
    async def set(self, i, status):
        self.work[i] = status
    async def commit(self):
        for i, st in self.work.items(): db[i]["status"] = st
        self.work = {}
seen = []
async def service(total):
    assert state["open"] == 0, "a session is open while the service works"
    seen.append((total, [o["status"] for o in db.values()]))
    await asyncio.sleep(0.001)
    if total == 1: raise ConnectionError
    return total != 7
async def main():
    assert await pay(S, service, 1) == "paid" and db[1]["status"] == "paid"
    assert seen[0] == (5, ["paying", "open", "paid", "open"]), "commit the status before the call"
    assert await pay(S, service, 2) == "open" and db[2]["status"] == "open"
    assert await pay(S, service, 3) == "paid" and len(seen) == 2, "not paid twice"
    assert await pay(S, service, 4) == "open" and db[4]["status"] == "open"
    try:
        await pay(S, service, 99)
    except LookupError:
        pass
    else:
        raise AssertionError("LookupError expected")
    assert state["open"] == 0
await main()`, `async def pay(new_session, service, order_id):
    async with new_session() as s:
        order = await s.get(order_id)
        if order is None:
            raise LookupError(order_id)
        if order["status"] != "open":
            return order["status"]
        await s.set(order_id, "paying")
        await s.commit()
    try:                                             # no session is open here
        ok = await service(order["total"])
    except Exception:
        ok = False
    status = "paid" if ok else "open"
    async with new_session() as s:
        await s.set(order_id, status)
        await s.commit()
    return status`],
],
/* == end sqlalchemy-async == */
/* == alembic-deep == */
'alembic-deep': [
  ["m", "What does `Base.metadata.create_all()` do with an existing table that lacks a column?", ["Nothing","It adds the column","It deletes and creates the table","It raises an error"], 0, "It only creates tables that are missing. For changes you need migrations."],
  ["m", "How does Alembic know which migrations still have to run?", ["It compares the tables with the models","It reads the dates of the files","It reads the revision in the table `alembic_version` and follows the chain","It asks Git"], 2, "It believes the number and does not look at the tables."],
  ["m", "What links the migration files with each other?", ["The file names","`down_revision`, which names the predecessor","The order in the folder","The time of creation"], 1, "So the names of the files do not matter."],
  ["m", "An existing database without a history already fits the models. What do you do?", ["Delete it and run all migrations","Run `alembic upgrade head`","Write the tables into `env.py`","`alembic stamp head` writes the revision without running anything"], 3, "From then on new migrations are applied as usual."],
  ["m", "Autogenerate suggests `op.drop_table(\"invoice\")`, but the model exists. What is the likely reason?", ["The module with the model is not imported in `env.py`","The table is empty","The database is locked","The name is too long"], 0, "Then the table is missing from `target_metadata` and looks superfluous."],
  ["m", "What does autogenerate make of a renamed column?", ["`alter_column` with the new name","Nothing","`add_column` and `drop_column`","An error"], 2, "The data would be lost. Replace it by hand with `alter_column`."],
  ["m", "Which change does autogenerate not find by default?", ["A new column","A changed `server_default`","A new index","A removed table"], 1, "For this `compare_server_default` has to be switched on. CHECK constraints are not compared either."],
  ["m", "What is a `naming_convention` good for?", ["Shorter SQL","Nicer names for columns","Quicker migrations","Constraints have the same known name everywhere, so migrations can remove them"], 3, "Otherwise each database makes up a name."],
  ["m", "“Multiple head revisions are present.” What happened?", ["Two migrations have the same predecessor","A migration ran twice","Two databases are connected","The version table has been deleted"], 0, "`alembic merge heads` joins them, or you hang one behind the other."],
  ["m", "What does the file made by `alembic merge heads` contain?", ["The operations of both branches again","A copy of the tables","Two predecessors and an empty `upgrade`","A new version table"], 2, "It only joins the ends of the history."],
  ["m", "A migration breaks off at its second step in MySQL. What is the state?", ["Everything is undone","The first step remains, the version is still the old one","The version is the new one","The table is locked for good"], 1, "DDL commits at once there. In PostgreSQL all would be undone."],
  ["m", "Why should a migration not import your models?", ["It would be too slow","Models cannot be imported","Alembic forbids it","Models go on changing, but the migration must also run later in the same way"], 3, "Describe the needed columns with `sa.table` in the file."],
  ["m", "How do you fill a new column in a table with 50 million rows?", ["With a job in portions that can be stopped and continued","With one `UPDATE` in the migration","With `create_all`","With a loop over all objects in a single transaction"], 0, "One `UPDATE` would lock all rows and run for a long time."],
  ["m", "Why can you not simply rename a column during operation?", ["The database does not allow it","It takes too long","During the deployment old and new code run at the same time, and one of them uses the wrong name","Indexes would be lost"], 2, "So the change is divided into several compatible steps."],
  ["m", "What is the right order for “expand and contract”?", ["Remove, add, copy, switch","Add, write both, copy, switch reading, remove","Copy, add, remove, switch","Switch, add, copy, remove"], 1, "After each step the version before and the one after work."],
  ["m", "Why can a very short `ALTER TABLE` stop a PostgreSQL service?", ["It rewrites the whole table","It deletes the cache","It closes all connections","It waits for a long query, and all new queries queue up behind it"], 3, "`SET lock_timeout` lets it give up after a short time."],
  ["m", "What does `batch_alter_table` do on SQLite?", ["It makes a new table, copies the rows and swaps the names","It collects several migrations","It runs the changes in parallel","It locks the database"], 0, "SQLite cannot change a type or add a constraint directly."],
  ["m", "What does a `downgrade` after `drop_column` bring back?", ["Column and data","Nothing","The column, but without data","Only the data"], 2, "In operation you usually repair forwards with a new migration."],
  ["m", "Who should run the migrations in production?", ["Each server when it starts","One separate step of the deployment, before the new version starts","The first request","Each developer from their machine"], 1, "Otherwise eight servers start eight migrations at the same time."],
  ["m", "What does `alembic check` test?", ["The syntax of the files","The speed of the migrations","Whether the server is reachable","Whether autogenerate would find a difference between models and database"], 3, "In CI it catches a forgotten migration."],
  ["o", `chain = {"a1": None, "b1": "a1", "c1": "b1"}
def upgrade(current):
    path, rev = [], "c1"
    while rev != current:
        path.append(rev)
        rev = chain[rev]
    return path[::-1]
print(upgrade(None), upgrade("a1"), upgrade("c1"))`, ["['a1', 'b1', 'c1'] ['b1', 'c1'] []","['c1', 'b1', 'a1'] ['c1', 'b1'] []","['a1', 'b1', 'c1'] ['a1', 'b1', 'c1'] ['c1']","['a1', 'b1', 'c1'] ['b1', 'c1'] ['c1']"], 0, "From the head back to the current revision, then forwards."],
  ["o", `down = {"a": (), "b": ("a",), "c": ("a",), "d": ("b", "c"), "e": ("b",)}
heads = set(down) - {p for ps in down.values() for p in ps}
print(sorted(heads))`, ["['d']","['a']","['d', 'e']","['b', 'c']"], 2, "A head is a revision that is nobody's predecessor."],
  ["o", `db = {"id", "name", "level"}
model = {"id", "full_name", "level"}
print([f"add {c}" for c in sorted(model - db)] + [f"drop {c}" for c in sorted(db - model)])`, ["['rename name']","['add full_name', 'drop name']","['add full_name']","[]"], 1, "Two sets know nothing about a renaming. Autogenerate sees the same."],
  ["o", `import sqlite3
c = sqlite3.connect(":memory:")
c.execute("CREATE TABLE m (id INTEGER PRIMARY KEY, name TEXT)")
c.execute("INSERT INTO m (name) VALUES ('Ann')")
c.execute("ALTER TABLE m RENAME COLUMN name TO full_name")
print(c.execute("SELECT full_name FROM m").fetchone(), end=" ")
c.execute("ALTER TABLE m DROP COLUMN full_name")
c.execute("ALTER TABLE m ADD COLUMN full_name TEXT")
print(c.execute("SELECT full_name FROM m").fetchone())`, ["('Ann',) ('Ann',)","(None,) (None,)","('Ann',) (None,)","(None,) ('Ann',)"], 2, "Renaming keeps the data; removing and adding does not."],
  ["o", `import sqlite3
c = sqlite3.connect(":memory:")
c.execute("CREATE TABLE m (id INTEGER PRIMARY KEY)")
c.executemany("INSERT INTO m VALUES (?)", [(1,), (2,)])
c.execute("ALTER TABLE m ADD COLUMN level INTEGER DEFAULT 3")
c.execute("ALTER TABLE m ADD COLUMN note TEXT")
print(c.execute("SELECT * FROM m").fetchall())`, ["[(1, None, None), (2, None, None)]","[(1,), (2,)]","[(1, 3, ''), (2, 3, '')]","[(1, 3, None), (2, 3, None)]"], 3, "Existing rows get the default, or NULL without one."],
  ["o", `import sqlite3
c = sqlite3.connect(":memory:")
c.execute("CREATE TABLE m (id INTEGER PRIMARY KEY, a, b)")
c.executemany("INSERT INTO m (a) VALUES (?)", [(i,) for i in range(10)])
n = 0
while c.execute("UPDATE m SET b = a WHERE id IN (SELECT id FROM m WHERE b IS NULL LIMIT 4)").rowcount:
    n += 1
print(n)`, ["3","2","4","10"], 0, "4 + 4 + 2 rows; the next pass finds nothing and ends the loop."],
  ["o", `import sqlite3
c = sqlite3.connect(":memory:")
c.execute("CREATE TABLE m (id INTEGER PRIMARY KEY, old, new)")
def v1(x): c.execute("INSERT INTO m (old) VALUES (?)", (x,))
def v2(x): c.execute("INSERT INTO m (old, new) VALUES (?, ?)", (x, x))
v1("a")
c.execute("UPDATE m SET new = old")
v2("b"); v1("c")
print([n for (n,) in c.execute("SELECT new FROM m ORDER BY id")])`, ["['a', 'b', 'c']","[None, 'b', None]","['a', 'b', None]","['a', 'b', '']"], 2, "Version 1 still ran after the copying. First all servers must write both, then copy."],
  ["o", `servers = ["v1", "v1", "v1"]
seen = []
for i in range(3):
    servers[i] = "v2"
    seen.append(len(set(servers)))
print(seen)`, ["[1, 1, 1]","[2, 2, 1]","[2, 2, 2]","[1, 2, 1]"], 1, "During a rolling deployment two versions work at the same time."],
  ["o", `from alembic.migration import MigrationContext
from alembic.operations import Operations
from sqlalchemy import Column, Integer, create_engine, inspect
e = create_engine("sqlite://")
with e.begin() as conn:
    op = Operations(MigrationContext.configure(conn))
    op.create_table("m", Column("id", Integer, primary_key=True))
    op.add_column("m", Column("level", Integer))
    op.alter_column("m", "level", new_column_name="grade")
    print([c["name"] for c in inspect(conn).get_columns("m")])`, ["['id', 'level']","['id', 'level', 'grade']","['id']","['id', 'grade']"], 3, "`new_column_name` renames the column.", {"lib":"Alembic"}],
  ["o", `from alembic.autogenerate import compare_metadata
from alembic.migration import MigrationContext
from sqlalchemy import Column, Integer, MetaData, String, Table, create_engine
e = create_engine("sqlite://")
a = MetaData(); Table("m", a, Column("id", Integer, primary_key=True), Column("name", String))
b = MetaData(); Table("m", b, Column("id", Integer, primary_key=True), Column("full_name", String))
with e.connect() as conn:
    a.create_all(conn)
    print([d[0] for d in compare_metadata(MigrationContext.configure(conn), b)])`, ["['modify_name']","['add_column', 'remove_column']","[]","['remove_table', 'add_table']"], 1, "A new name is not recognised as such.", {"lib":"Alembic"}],
  ["o", `from alembic.autogenerate import compare_metadata
from alembic.migration import MigrationContext
from sqlalchemy import CheckConstraint, Column, Integer, MetaData, Table, create_engine
e = create_engine("sqlite://")
a = MetaData(); Table("m", a, Column("n", Integer))
b = MetaData(); Table("m", b, Column("n", Integer), CheckConstraint("n > 0", name="positive"))
with e.connect() as conn:
    a.create_all(conn)
    print(compare_metadata(MigrationContext.configure(conn), b))`, ["[]","['add_constraint']","['positive']","[('add_column', 'n')]"], 0, "CHECK constraints are not compared. You have to write this migration by hand.", {"lib":"Alembic"}],
  ["o", `from sqlalchemy import Column, Integer, MetaData, Table, UniqueConstraint, create_engine
from sqlalchemy.schema import CreateTable
m = MetaData(naming_convention={"uq": "uq_%(table_name)s_%(column_0_name)s"})
t = Table("gym", m, Column("code", Integer), UniqueConstraint("code"))
print("uq_gym_code" in str(CreateTable(t)), "uq_gym_code" in str(CreateTable(Table("gym", MetaData(), Column("code", Integer), UniqueConstraint("code")))))`, ["True True","False False","True False","False True"], 2, "With the convention each constraint gets a fixed name.", {"lib":"SQLAlchemy 2"}],
  ["t", "How do you rename a column without downtime?", "One step is not enough, because during the deployment old and new code run at the same time. So I first add the new column, nullable. Then I deploy code that writes both and reads the old one. When it runs everywhere, a job copies the old rows in portions. Then comes code that reads the new column but still writes both, so that I can go back. After that code that knows only the new one, and at the end a migration that removes the old column. For an internal tool I would rather announce a short pause."],
  ["t", "What can autogenerate do, and what not?", "It compares the database with the metadata and writes added and removed tables and columns, nullable, indexes, unique constraints, foreign keys and types. It cannot recognise renames, it makes a drop and an add of them, which loses data. CHECK constraints, triggers, views, new enum values and server defaults without a switch are not found. If a model is not imported, it suggests removing its table. So the file is a draft: I read each line, and in CI alembic check makes sure that nothing is missing."],
  ["t", "Two branches each contain a migration. What happens after the merge in Git?", "Git finds no conflict, because they are different files, but both have the same down_revision, so there are two heads, and upgrade head fails. I either make a merge revision with both as predecessors, or change the down_revision of the file that has not run anywhere yet, so that the history remains a line. More important is whether the contents fit together, for example if both change the same table. A CI test that there is exactly one head finds this before the deployment."],
  ["t", "How do you handle large amounts of data in a migration?", "I separate schema and data. The migration adds the column, nullable, which is quick. The filling is done by a job in portions of some thousand rows by key, each with its own commit, with small pauses if needed, so that locks stay short and replicas keep up. It only touches rows that are not filled yet, so it can be stopped and started again. New rows are filled by the application itself. When nothing is empty any more, a later migration sets NOT NULL. A single UPDATE is only for small tables."],
  ["t", "Which migrations are dangerous in PostgreSQL because of locks?", "ALTER TABLE needs an exclusive lock and waits for running queries, and all new ones wait behind it, so I set lock_timeout and repeat the attempt. CREATE INDEX blocks writing, so I use CONCURRENTLY outside a transaction, in an autocommit block. SET NOT NULL and new foreign keys check all rows; it is better to add the constraint with NOT VALID and validate it afterwards. Changing a type often rewrites the table. Adding a nullable column or one with a constant default is quick."],
  ["t", "Why should a migration not use the ORM models of the application?", "The model shows the newest state, the migration works on a certain older one. If someone builds a new database in a year, the file runs at a point where later columns do not exist yet, and a select of the model asks for them and fails. Validators or events of the class may also have changed, so the result would be another one than before. So I describe the few columns I need with sa.table and sa.column within the file and use core statements. Then the file is finished once and for all."],
  ["t", "How do you test migrations?", "In CI a fresh database of the same kind as in production goes from empty to head, and then alembic check compares it with the models. A further test makes sure that there is exactly one head. For migrations with data I upgrade to the revision before, insert rows with the odd cases, run the step and check the result. If downgrades are to be used, I test up, down and up again. For large tables I try it on a copy of production and measure time and locks. SQLite does not replace PostgreSQL here."],
  ["t", "What do you think of `downgrade` in production?", "It is useful while developing and forces me to think about the way back. In production it is seldom the solution: removed data do not come back, and what was entered since then may get lost. So I keep changes compatible, with expand and contract, and the old code can be deployed again without touching the database. Errors in the schema I repair with a new migration. If a step cannot be undone, downgrade raises an error that says so, and before such a step there is a backup that has been tested."],
  ["t", "When and where do you run migrations in a deployment?", "As a separate step, once, before the new version starts, for example as a job in the pipeline or in Kubernetes. If it fails, the deployment stops and the old version goes on running. Not at the start of the application, because several instances would begin at the same time and a slow migration would look like a failed start. Because the old code still runs after the migration, the change has to be compatible with it. Removing steps run only after the deployment, when no old instance is left."],
  ["t", "A migration broke off in the middle. How do you proceed?", "First I find out what is really there: alembic current shows the stored revision, and I look at the tables themselves. In PostgreSQL the DDL belongs to the transaction, so usually everything has been undone, except for commands in an autocommit block, such as an invalid index that I have to drop. In MySQL the finished steps remain, so I either undo them by hand or complete the rest and stamp the revision. Then I correct the file, divide it into smaller ones, and test it on a copy."],
  ["c", "Which files have to run?", "A dictionary contains the migrations: `{revision: down_revision}`, where the predecessor is `None`, a string, or a tuple of several (merge). Write `plan(migrations, current)`, where `current` is the **set** of revisions stored in the database (empty for a new one). The result is the list of revisions still to be run, predecessors always before successors; if several are possible, the alphabetically smallest first. If there is more than one head, raise `ValueError` with all heads in the text, in alphabetical order. If `current` contains an unknown revision, raise `LookupError`. What lies behind a stored revision has already run.", `def plan(migrations, current):
    return sorted(r for r in migrations if r not in current)`, `line = {"z": None, "b": "z", "a": "b"}
assert plan(line, set()) == ["z", "b", "a"]
assert plan(line, {"b"}) == ["a"], "z lies behind b and has already run"
assert plan(line, {"a"}) == []
branch = {"r": None, "x": "r", "w": "r", "x2": "x", "m": ("w", "x2"), "n": "m"}
assert plan(branch, set()) == ["r", "w", "x", "x2", "m", "n"]
assert plan(branch, {"w"}) == ["x", "x2", "m", "n"]
assert plan(branch, {"w", "x"}) == ["x2", "m", "n"]
assert plan(branch, {"m"}) == ["n"]
try:
    plan({"r": None, "q": "r", "p": "r"}, set())
except ValueError as e:
    assert str(e).index("p") < str(e).rindex("q")
else:
    raise AssertionError("two heads: ValueError")
try:
    plan(line, {"old"})
except LookupError:
    pass
else:
    raise AssertionError("LookupError expected")
assert plan({}, set()) == []`, `def plan(migrations, current):
    parents = {r: () if d is None else (d,) if isinstance(d, str) else tuple(d) for r, d in migrations.items()}
    unknown = set(current) - set(parents)
    if unknown:
        raise LookupError(f"unknown revision {sorted(unknown)}")
    heads = sorted(set(parents) - {p for ps in parents.values() for p in ps})
    if len(heads) > 1:
        raise ValueError(f"several heads: {', '.join(heads)}")
    done, todo = set(), list(current)
    while todo:                                      # everything behind the stored ones
        r = todo.pop()
        if r not in done:
            done.add(r)
            todo += parents[r]
    result = []
    while len(done) < len(parents):
        r = min(r for r in parents if r not in done and all(p in done for p in parents[r]))
        done.add(r)
        result.append(r)
    return result`],
  ["c", "A backfill that can be stopped", "The table `member(id, name, first, last)` in a `sqlite3` database got the new columns `first` and `last`, still `NULL`. Write `backfill(conn, size, stop=lambda: False)`: it works through the rows with `last IS NULL` in portions of at most `size` rows, in the order of the key, with a `commit` after each portion. Before each portion it asks `stop()` and ends if that is true. White space at the ends and double spaces are removed. The last word becomes `last`, the rest `first`; with a single word `first` is `\"\"`; an empty or missing name gives `\"\"` for both. Rows that have already been filled stay untouched. The number of rows changed is returned.", `def backfill(conn, size, stop=lambda: False):
    rows = conn.execute("SELECT id, name FROM member").fetchall()
    for id, name in rows:
        first, last = name.split(" ")
        conn.execute("UPDATE member SET first = ?, last = ? WHERE id = ?", (first, last, id))
    conn.commit()
    return len(rows)`, `import sqlite3
class Conn(sqlite3.Connection):
    commits = 0
    def commit(self):
        self.commits += 1
        super().commit()
def fresh():
    c = sqlite3.connect(":memory:", factory=Conn)
    c.execute("CREATE TABLE member (id INTEGER PRIMARY KEY, name TEXT, first TEXT, last TEXT)")
    c.executemany("INSERT INTO member (name, first, last) VALUES (?, ?, ?)", [
        ("Ann Bell", None, None), ("  Mary  Ann   Lee ", None, None), ("Cher", None, None), ("", None, None), (None, None, None),
        ("Old Entry", "Already", "Done"), ("Uwe Öz", None, None)])
    sqlite3.Connection.commit(c)
    return c
want = [("Ann", "Bell"), ("Mary Ann", "Lee"), ("", "Cher"), ("", ""), ("", ""), ("Already", "Done"), ("Uwe", "Öz")]
c = fresh()
assert backfill(c, 2) == 6
assert c.execute("SELECT first, last FROM member ORDER BY id").fetchall() == want
assert c.commits == 3, f"{c.commits} commits"
assert backfill(c, 2) == 0, "a second run changes nothing"
c = fresh()
answers = iter([False, False, True])
assert backfill(c, 2, lambda: next(answers)) == 4
c.rollback()
assert c.execute("SELECT count(*) FROM member WHERE last IS NULL").fetchone() == (2,), "the first four are committed"
assert c.execute("SELECT last FROM member WHERE id = 7").fetchone() == (None,)
assert backfill(c, 100) == 2
assert c.execute("SELECT first, last FROM member ORDER BY id").fetchall() == want`, `def backfill(conn, size, stop=lambda: False):
    changed = 0
    while not stop():
        rows = conn.execute("SELECT id, name FROM member WHERE last IS NULL ORDER BY id LIMIT ?", (size,)).fetchall()
        if not rows:
            break
        values = []
        for id, name in rows:
            words = (name or "").split()
            values.append((" ".join(words[:-1]), words[-1] if words else "", id))
        conn.executemany("UPDATE member SET first = ?, last = ? WHERE id = ?", values)
        conn.commit()
        changed += len(rows)
    return changed`],
  ["c", "Check a draft", "Write `dangers(engine, metadata)`. It uses `compare_metadata` from Alembic and returns a sorted list of texts with the changes that would lose data: `\"drop table X\"` for a table that is missing from the models, `\"drop column X.Y\"` for a column, and, if in one table **exactly one** column is removed and **exactly one** of the same type class is added, `\"rename? X.old -> X.new\"` instead of `\"drop column …\"`. The table `alembic_version` is ignored. Harmless changes, such as new tables, do not appear.", `def dangers(engine, metadata):
    with engine.connect() as conn:
        diff = compare_metadata(MigrationContext.configure(conn), metadata)
    return sorted(d[0] for d in diff)`, `from alembic.autogenerate import compare_metadata
from alembic.migration import MigrationContext
from sqlalchemy import Column, Integer, MetaData, String, Table, create_engine
globals().update(compare_metadata=compare_metadata, MigrationContext=MigrationContext)
def T(meta, name, /, **cols):
    Table(name, meta, Column("id", Integer, primary_key=True), *(Column(c, t) for c, t in cols.items()))
engine = create_engine("sqlite://")
old, new = MetaData(), MetaData()
T(old, "alembic_version", version_num=String(32))
T(old, "member", name=String(50), level=Integer); T(new, "member", full_name=String(50), level=Integer)
T(old, "course", title=String(50), a=Integer); T(new, "course", b=Integer)
T(old, "room", size=Integer); T(new, "room", colour=String(9))
T(old, "invoice", total=Integer)
T(new, "coach", name=String(50))
T(old, "same", x=Integer); T(new, "same", x=Integer, y=Integer)
with engine.begin() as c:
    old.create_all(c)
got = dangers(engine, new)
assert got == ["drop column course.a", "drop column course.title", "drop column room.size", "drop table invoice", "rename? member.name -> member.full_name"], got
assert dangers(engine, old) == []`, `from collections import defaultdict
from alembic.autogenerate import compare_metadata
from alembic.migration import MigrationContext

def dangers(engine, metadata):
    with engine.connect() as conn:
        diff = compare_metadata(MigrationContext.configure(conn), metadata)
    result, added, removed = [], defaultdict(list), defaultdict(list)
    for d in diff:
        if d[0] == "remove_table" and d[1].name != "alembic_version":
            result.append(f"drop table {d[1].name}")
        elif d[0] in ("add_column", "remove_column"):
            (added if d[0] == "add_column" else removed)[d[2]].append(d[3])
    for table, gone in removed.items():
        new = added[table]
        if len(gone) == len(new) == 1 and gone[0].type._type_affinity is new[0].type._type_affinity:
            result.append(f"rename? {table}.{gone[0].name} -> {table}.{new[0].name}")
        else:
            result += [f"drop column {table}.{c.name}" for c in gone]
    return sorted(result)`, {"lib":"Alembic"}],
],
/* == end alembic-deep == */
};
