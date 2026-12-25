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
};
