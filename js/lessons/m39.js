import { lesson } from '../mk.js';

export default {
/* == sqlalchemy-core == */
'sqlalchemy-core': lesson({
  min: 34,
  learn: ["Say what engine, dialect, pool and connection do","Use transactions with connect and begin","Describe tables with MetaData","Build statements from Python expressions","Read results in the right shape","See the SQL for every database"],
  met: ["Input", "Operation", "Result"],
  boxes: [["table","Tables","code","MetaData, Table, Column"],["stmt","Statement","code","select, insert, update"],["engine","Engine","server","dialect and pool"],["db","Database","db","SQLite, PostgreSQL"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Bikes for rent", h: "Why not simply go on with SQL text?", 
      p: ["A town rents out bicycles. A small program keeps stations, bikes and their kilometres in SQLite, with SQL as text and question marks. It works, and then the wishes come. The search gets six optional filters, so strings are put together with `AND`. The town wants PostgreSQL, so `?` becomes `%s`, and `INSERT OR REPLACE` no longer exists. Somebody renames a column, and nobody finds all the texts in which it occurs.",
          "SQLAlchemy Core solves exactly these three things. Tables are described once in Python, statements are put together from objects, and the text for the particular database is made at the end. It is not an ORM: there are no classes of your own and no hidden queries. You write what you mean in SQL, only with Python as the language. And everything the ORM does later rests on this layer, so it is worth knowing well."],
      c: ["key","Core is SQL as Python objects: built step by step, translated for each database."], on: ["stmt"], o: {"mem":{"l":"Bikes for rent","c":["select(bike).where(bike.c.km > 1000)","compile","SELECT … WHERE bike.km > ?"],"hl":[2]}},
      f: [["stmt","mem","good","compile"]], note: "stmt = select(bike.c.name).where(bike.c.km > 1000)", m: ["select(bike).where(bike.c.km > 1000)","compile","SELECT … WHERE bike.km > ?"] },
    { tag: "THEORY", n: "Four layers", h: "Who does what when a query runs?", 
      p: ["At the bottom is the driver, `sqlite3` or psycopg, with the methods of PEP 249. Above it is the dialect. It knows how this database speaks: which placeholders, how to quote names, what `LIMIT` is called, which types exist. Then the pool, which lends connections. The engine holds dialect and pool together and is the one object your program knows. Core stands on top, and the ORM is a further layer on Core.",
          "So a statement goes this way: your objects are compiled by the dialect to a text and a set of values, the pool lends a connection, the driver sends both. The answer comes back as rows, and types such as `Numeric` or `DateTime` turn the raw values into Python objects. The compiled text is kept in a cache, so the same statement form costs almost nothing the second time. If something is odd, ask in which of these layers it happens."],
      c: ["key","Engine = dialect + pool. The driver below, Core above, the ORM on top of Core."], on: ["engine"], o: {"mem":{"l":"Four layers","c":["statement","dialect","text + values for the driver"],"hl":[2]}},
      f: [["engine","mem","good","dialect"]], note: "engine.dialect.name, engine.pool, engine.driver", m: ["statement","dialect","text + values for the driver"] },
    { tag: "CONCEPT", n: "The engine", h: "How many engines does a program need?", 
      p: ["`create_engine(\"postgresql+psycopg://app:secret@db/bikes\")` reads like this: dialect, driver, user, password, host, database. For SQLite it is `sqlite:///bikes.db` with three slashes, and `sqlite://` is a database in memory. The call does not connect yet. The first connection is opened when you need it, so a wrong password shows itself later. If the password has special characters, build the address with `URL.create(...)`, which escapes them.",
          "You need exactly one engine per process and database, made at the start and kept. Since it contains the pool, an engine per request means a new pool per request, with new connections each time, and after some minutes the server refuses. The engine may be used by all threads. After a `fork`, each worker needs its own connections: make the engine in the worker, or call `engine.dispose(close=False)` there first."],
      c: ["warn","One engine for the whole process. An engine per request is a pool per request."], on: ["engine"], o: {"mem":{"l":"The engine","c":["create_engine(url)","no connection yet","the first connect() opens one"],"hl":[2]}},
      f: [["engine","mem","good","no connection yet"]], note: "engine = create_engine(\"sqlite:///bikes.db\", echo=True)", m: ["create_engine(url)","no connection yet","the first connect() opens one"] },
    { tag: "CONCEPT", n: "Connection and transaction", h: "Who commits?", 
      p: ["There is no autocommit in 2.0. `with engine.connect() as conn:` lends a connection, and the first statement begins a transaction by itself. At the end of the block it is rolled back, unless you called `conn.commit()`. This is called “commit as you go”. The other form is `with engine.begin() as conn:`, where the block is the transaction: commit at the end, rollback on an exception. For everything that writes, the second form is usually the better one.",
          "Coming from 1.4 this is the most frequent surprise. There an `INSERT` was committed immediately. In 2.0 the program runs without an error, and the row is missing afterwards. With `echo=True` you see it: at the end there is `ROLLBACK`. Reading works in both forms. If one step inside may fail, `with conn.begin_nested():` gives a savepoint, so that only this step is taken back and the rest of the block remains."],
      c: ["warn","`connect()` without `commit()` loses your changes silently. For writing take `engine.begin()`."], on: ["db"], o: {"mem":{"l":"Connection and transaction","c":["engine.connect(), INSERT, end of block","no commit","ROLLBACK, the row is gone"],"hl":[2]}},
      f: [["db","mem","good","no commit"]], note: "with engine.begin() as conn: conn.execute(insert(bike), rows)", m: ["engine.connect(), INSERT, end of block","no commit","ROLLBACK, the row is gone"] },
    { tag: "CONCEPT", n: "Tables in Python", h: "What does MetaData know?", 
      p: ["`metadata = MetaData()` is a collection of tables. Each `Table(\"bike\", metadata, Column(\"id\", Integer, primary_key=True), ...)` puts itself into it. You get columns by `bike.c.km`, where `c` stands for columns. Types are given in a neutral way: `String(40)`, `Numeric(8, 2)`, `DateTime(timezone=True)`, `JSON`. The dialect chooses the right word for each. `ForeignKey(\"station.id\")` takes the name as a text, so the order of the definitions does not matter.",
          "`metadata.create_all(engine)` creates all tables that are missing, in the right order because of the foreign keys. It never changes an existing table, so a new column does not arrive that way. For that there is Alembic. If the tables exist already, `Table(\"bike\", metadata, autoload_with=engine)` reads the columns from the database. That is called reflection, and it is useful for foreign databases, where you do not want to write everything down."],
      c: ["key","Describe a table once. `create_all` creates what is missing but changes nothing."], on: ["table"], o: {"mem":{"l":"Tables in Python","c":["Table(\"bike\", metadata, …)","metadata.create_all(engine)","CREATE TABLE bike (…)"],"hl":[2]}},
      f: [["table","mem","good","metadata.create_all(engine)"]], note: "Column(\"station_id\", ForeignKey(\"station.id\"), nullable=False)", m: ["Table(\"bike\", metadata, …)","metadata.create_all(engine)","CREATE TABLE bike (…)"] },
    { tag: "THEORY", n: "Expressions", h: "What is bike.c.km > 1000?", 
      p: ["Not `True` and not `False`. The columns define the comparison operators, and each gives an object that remembers left side, operator and right side. `print(bike.c.km > 1000)` shows `bike.km > :km_1`. The number has become a parameter, so injection is ruled out. Out of such objects you build larger ones: `+`, `==`, `in_`, `like`, `between`, `is_(None)`, `desc()`. It is the same trick with special methods that you know from the data model.",
          "Python does not let you redefine `and`, `or` and `not`. So conditions are joined with `&`, `|` and `~`, and because these bind more strongly than comparisons, each part needs parentheses. More readable are `and_(a, b)` and `or_(a, b)`, or several arguments in `where(a, b)`, which means AND. Whoever writes `a and b` gets a `TypeError`: “Boolean value of this clause is not defined”. This error is a friend, since otherwise half of the condition would be lost."],
      c: ["key","A comparison of columns builds a piece of SQL. It decides nothing in Python."], on: ["stmt"], o: {"mem":{"l":"Expressions","c":["bike.c.km > 1000","__gt__","an object: bike.km > :km_1"],"hl":[2]}},
      f: [["stmt","mem","good","__gt__"]], note: "where(or_(bike.c.km > 1000, bike.c.broken.is_(True)))", m: ["bike.c.km > 1000","__gt__","an object: bike.km > :km_1"] },
    { tag: "CONCEPT", n: "select", h: "How does a statement grow?", 
      p: ["`select(bike.c.name, bike.c.km)` names the columns, `select(bike)` takes them all. Then methods follow: `.where(...)`, `.order_by(bike.c.km.desc())`, `.limit(10)`. Each returns a new statement and leaves the old one unchanged. That is why optional filters are so simple: `if station: stmt = stmt.where(bike.c.station_id == station)`. Several calls of `where` are joined with AND. The table in `FROM` is found by itself from the columns.",
          "The new object is also the source of a small mistake. `stmt.where(...)` on a line of its own does nothing, since the result is thrown away. And a warning about “cartesian product” means that two tables are in the statement but are not joined, so each row is paired with each. Nothing is sent to the database as long as you only build. Only `conn.execute(stmt)` does that, and you may execute the same statement as often as you like."],
      c: ["warn","`stmt.where(…)` returns a new statement. Without `stmt =` in front, the condition is lost."], on: ["stmt"], o: {"mem":{"l":"select","c":["stmt",".where(…).limit(10)","a new statement, the old one stays"],"hl":[2]}},
      f: [["stmt","mem","good",".where(…).limit(10)"]], note: "if station: stmt = stmt.where(bike.c.station_id == station)", m: ["stmt",".where(…).limit(10)","a new statement, the old one stays"] },
    { tag: "CONCEPT", n: "Results", h: "Rows, values or dictionaries?", 
      p: ["`conn.execute(stmt)` gives a `Result`. When you go through it you get `Row` objects: a named tuple, so `row.name`, `row[0]` and `name, km = row` all work. If only one column is wanted, `conn.scalars(stmt)` gives the values themselves instead of tuples with one element. `conn.scalar(stmt)` gives a single value, for example for a count. With `result.mappings()` each row is a dictionary, which suits JSON.",
          "For the number of rows there are words that say what you expect. `.one()` raises an error if there are none or several. `.one_or_none()` allows none. `.first()` takes the first and closes the rest, without complaining if there were more. Choose `one` where the number is a rule, because then a mistake in the data shows itself. A result can be read only once, like a generator, and after the end of the connection block it is too late."],
      c: ["key","`scalars` for one column, `mappings` for dictionaries, `one` if there has to be exactly one."], on: ["db"], o: {"mem":{"l":"Results","c":["select(bike.c.name)","conn.scalars(stmt).all()","[\"Blitz\", \"Rosa\"]"],"hl":[2]}},
      f: [["db","mem","good","conn.scalars(stmt).all()"]], note: "total = conn.scalar(select(func.count()).select_from(bike))", m: ["select(bike.c.name)","conn.scalars(stmt).all()","[\"Blitz\", \"Rosa\"]"] },
    { tag: "CONCEPT", n: "Writing", h: "insert, update, delete", 
      p: ["`conn.execute(insert(bike).values(name=\"Rosa\", km=0))` writes one row, and `result.inserted_primary_key` holds its new key. For many rows pass a list of dictionaries as the second argument: `conn.execute(insert(bike), rows)`. The driver then uses `executemany`, or SQLAlchemy puts them together in large packs. `update(bike).where(bike.c.id == 7).values(km=bike.c.km + 12)` calculates in the database, so two riders at the same time do not lose anything.",
          "With `.returning(bike.c.id, bike.c.km)` PostgreSQL and SQLite since 3.35 give the changed rows back at once, which saves a second query. `result.rowcount` says how many rows were hit, and for an `UPDATE` you should look at it: 0 means that nothing was found, and that is no error. An `update` or `delete` without `where` hits the whole table. SQLAlchemy does not ask, just as the database does not."],
      c: ["key","Many rows: a list as the second argument. Calculate in the database, and look at `rowcount`."], on: ["db"], o: {"mem":{"l":"Writing","c":["values(km=bike.c.km + 12)","one UPDATE","no lost kilometres"],"hl":[2]}},
      f: [["db","mem","good","one UPDATE"]], note: "conn.execute(update(bike).where(bike.c.id == 7).values(km=bike.c.km + 12).returning(bike.c.km))", m: ["values(km=bike.c.km + 12)","one UPDATE","no lost kilometres"] },
    { tag: "CONCEPT", n: "Joins and groups", h: "How do you ask over two tables?", 
      p: ["`select(station.c.town, func.count(bike.c.id)).join_from(station, bike).group_by(station.c.town)`. The condition of the join comes from the foreign key, so you do not repeat it. If there are several ways, or none, give it yourself as the last argument. `isouter=True` makes a `LEFT JOIN`, so stations without bikes appear with 0. Here count `bike.c.id` and not `*`, otherwise an empty station has one bike.",
          "`func` makes any function of the database: `func.sum`, `func.lower`, `func.date_trunc`. The name is not checked, so a slip of the pen is only noticed by the database. `.label(\"bikes\")` gives a name, which then stands in `row.bikes` and in `order_by(\"bikes\")`. Conditions on groups go into `.having(...)`. If you need the same table twice, `other = bike.alias()` makes a second name. So everything you know from SQL has its counterpart, and the order of the calls is nearly free."],
      c: ["key","The join knows its condition from the foreign key. `func.x` becomes `x(…)` in SQL."], on: ["stmt"], o: {"mem":{"l":"Joins and groups","c":["station, bike","join_from + group_by","(\"Harbour\", 3), (\"Station\", 0)"],"hl":[2]}},
      f: [["stmt","mem","good","join_from + group_by"]], note: "select(station.c.town, func.count(bike.c.id).label(\"bikes\")).join_from(station, bike, isouter=True)", m: ["station, bike","join_from + group_by","(\"Harbour\", 3), (\"Station\", 0)"] },
    { tag: "CASE", n: "One statement, two databases", h: "What does the dialect change?", 
      p: ["`print(stmt)` shows a neutral form with `:km_1`. For a certain database write `stmt.compile(dialect=postgresql.dialect())`. Then you see `%(km_1)s`, other names of types and other functions. The values are in `.params`. With `compile_kwargs={\"literal_binds\": True}` the values are written into the text, which is handy for trying a query in `psql`. It is only for looking, never for executing with foreign values.",
          "Not everything is translated. An `ON CONFLICT` for PostgreSQL and SQLite stands in `sqlalchemy.dialects.postgresql.insert` and `…sqlite.insert`, while MySQL has its own form `on_duplicate_key_update`. Case in `LIKE`, sorting of `NULL` and time zones differ, too. So Core takes away the different spellings, not the different behaviour. If production runs on PostgreSQL, the tests should do so as well, even if SQLite would be quicker to set up."],
      c: ["warn","The dialect translates the spelling. It does not make two databases behave alike."], on: ["engine"], o: {"mem":{"l":"One statement, two databases","c":["the same select","compile(dialect=…)","? in SQLite, %(km_1)s in psycopg"],"hl":[2]}},
      f: [["engine","mem","good","compile(dialect=…)"]], note: "print(stmt.compile(engine, compile_kwargs={\"literal_binds\": True}))", m: ["the same select","compile(dialect=…)","? in SQLite, %(km_1)s in psycopg"] },
    { tag: "CONCEPT", n: "text()", h: "When is SQL text the right choice?", 
      p: ["Sometimes the text is there already: a long report from the database team, or a command such as `VACUUM`. `text(\"SELECT name FROM bike WHERE km > :km\")` takes named parameters with a colon, the same for all databases, and the values go as a dictionary: `conn.execute(stmt, {\"km\": 1000})`. A list needs `bindparam(\"ids\", expanding=True)`. A colon that belongs to SQL, such as `::date` in PostgreSQL, is recognised, and otherwise you escape it with a backslash.",
          "A plain `str` is not accepted: `conn.execute(\"SELECT 1\")` raises `ObjectNotExecutableError`. That is on purpose, so that raw SQL is always recognisable. In a review you look for `text(f\"`, since an f-string opens the injection again. You can mix as well: `select(bike).where(text(\"km > :km\"))`. But a query of text cannot be extended, has no types for its columns, and a renamed column is not found by your editor. So use it where it is shorter, not out of habit."],
      c: ["key","`text(\":name\")` with a dictionary. Never an f-string inside."], on: ["stmt"], o: {"mem":{"l":"text()","c":["conn.execute(\"SELECT 1\")","plain str","ObjectNotExecutableError"],"hl":[2]}},
      f: [["stmt","mem","good","plain str"]], note: "conn.execute(text(\"SELECT name FROM bike WHERE km > :km\"), {\"km\": 1000})", m: ["conn.execute(\"SELECT 1\")","plain str","ObjectNotExecutableError"] },
    { tag: "PROBLEM", n: "Types", h: "What do you get back, and what goes in?", 
      p: ["A type works in both directions. `Numeric(8, 2)` gives `Decimal`, `DateTime` gives `datetime`, `JSON` a dictionary, `Enum(State)` the member of your enum. In SQLite, dates are really texts and SQLAlchemy converts them. There is no decimal type at all, which is why it warns about `Numeric`: the value is stored as a floating-point number. For money in SQLite it is better to store whole cents. A `DateTime` without `timezone=True` loses the zone in PostgreSQL.",
          "For your own rules there is `TypeDecorator`: `process_bind_param` changes the value on the way in, `process_result_value` on the way out. So “always UTC” or “cents as Decimal” stands in one place and not in every query. Set `cache_ok = True` in such a class, or SQLAlchemy warns and does not keep the compiled statements. And with `default=` Python fills in a value, with `server_default=` the database does, also for rows that other programs insert."],
      c: ["warn","`default` works only for rows from this program, `server_default` for all of them."], bad: ["table"], o: {"mem":{"l":"Types","c":["Decimal(\"2.50\")","TypeDecorator: cents","250 in the table, Decimal again on reading"],"hl":[2]}},
      f: [["table","mem","bad","TypeDecorator: cents"]], note: "Column(\"created\", DateTime(timezone=True), server_default=func.now())", m: ["Decimal(\"2.50\")","TypeDecorator: cents","250 in the table, Decimal again on reading"] },
    { tag: "THEORY", n: "Core or ORM?", h: "Which one should you take?", 
      p: ["They are not opponents. In 2.0 both use the same `select`, and in one program you often find both. Core is good for reports, imports, large changes and services that only move rows. You see each statement, and nothing happens by itself. The ORM is good where objects have a life: loaded, changed according to rules, saved together. It takes care of which rows have changed, and in which order they have to be written.",
          "A frequent mistake is loading ten thousand objects with the ORM only to add up a column, or to raise a price. That is one statement in Core and runs in the database. The opposite mistake is writing an ORM yourself on top of Core, with a list of changed fields and nested results. If you begin to write a function `row_to_order` with sub-lists, the ORM is probably the better choice. The next lessons show how it maps classes to these same tables."],
      c: ["key","Rows and numbers: Core. Objects with rules and relations: the ORM. Mixing is normal."], on: ["stmt"], o: {"mem":{"l":"Core or ORM?","c":["raise all prices by 5 %","one update() in Core","no object is loaded"],"hl":[2]}},
      f: [["stmt","mem","good","one update() in Core"]], note: "conn.execute(update(bike).values(price=bike.c.price * 1.05))", m: ["raise all prices by 5 %","one update() in Core","no object is loaded"] },
    { tag: "RECAP", n: "The rental again", h: "What has changed?", 
      p: ["The six filters are now six lines with `if`, and none of them touches a text. The columns are written down once, and a renamed one is found by the editor. The move to PostgreSQL changed the address of the engine and two special statements. Each writing job stands in `engine.begin()`. And when somebody asks what is really sent, `echo=True` or `print(stmt)` gives the answer. That is a good habit in the ORM too.",
          "In an interview you will often be asked what happens with `select(...).where(...)`. The answer goes through the layers: expression objects, new statement each time, compiled by the dialect, cached, values separate, connection from the pool, rows back with types. Then add the two traps of 2.0: no autocommit, and no plain strings. Whoever can say this has understood why the ORM above it is not magic."],
      c: ["key","One engine, `begin()` for writing, statements as objects, and look at the SQL."], on: ["stmt"], o: {"mem":{"l":"The rental again","c":["objects","dialect + pool + driver","rows with Python types"],"hl":[2]}},
      f: [["stmt","mem","good","dialect + pool + driver"]], note: "with engine.begin() as conn: …", m: ["objects","dialect + pool + driver","rows with Python types"],
      table: [["You want","Core"],["write safely","`with engine.begin() as conn`"],["a single column","`conn.scalars(stmt)`"],["exactly one row","`.one()`"],["AND, OR","`where(a, b)`, `or_(a, b)`"],["many rows in","`conn.execute(insert(t), rows)`"],["see the SQL","`echo=True`, `print(stmt)`"]] },
  ],
  code: { title: 'PYTHON', name: "bikes.py", lib: "SQLAlchemy 2", src: `from sqlalchemy import (Column, ForeignKey, Integer, MetaData, String, Table, create_engine, func, insert, or_, select, text, update)

engine = create_engine("sqlite://")                      # in memory; nothing is opened yet
metadata = MetaData()
station = Table("station", metadata, Column("id", Integer, primary_key=True), Column("town", String(40), nullable=False))
bike = Table("bike", metadata,
    Column("id", Integer, primary_key=True),
    Column("name", String(40), nullable=False),
    Column("km", Integer, nullable=False, server_default="0"),
    Column("station_id", ForeignKey("station.id")))
metadata.create_all(engine)

with engine.begin() as conn:                             # one transaction: commit at the end of the block
    conn.execute(insert(station), [{"town": "Harbour"}, {"town": "Market"}, {"town": "Hill"}])
    conn.execute(insert(bike), [
        {"name": "Blitz", "km": 1200, "station_id": 1}, {"name": "Rosa", "km": 300, "station_id": 1},
        {"name": "Turtle", "km": 2500, "station_id": 2}])

print(bike.c.km > 1000, type(bike.c.km > 1000).__name__)

def search(name=None, min_km=None, station_id=None):
    stmt = select(bike.c.name, bike.c.km).order_by(bike.c.km.desc())
    if name:
        stmt = stmt.where(bike.c.name.icontains(name, autoescape=True))
    if min_km is not None:
        stmt = stmt.where(bike.c.km >= min_km)
    if station_id:
        stmt = stmt.where(bike.c.station_id == station_id)
    return stmt

with engine.connect() as conn:
    print(conn.execute(search(min_km=1000)).all())
    print(conn.scalars(search(name="r")).all(), conn.scalar(select(func.count()).select_from(bike)))
    row = conn.execute(select(bike).where(bike.c.id == 2)).one()
    print(row.name, row[2], dict(row._mapping))
    per_station = (select(station.c.town, func.count(bike.c.id).label("bikes"), func.sum(bike.c.km).label("km"))
                   .join_from(station, bike, isouter=True).group_by(station.c.town).order_by(station.c.town))
    for r in conn.execute(per_station):
        print("  ", r.town, r.bikes, r.km)

with engine.begin() as conn:
    changed = conn.execute(update(bike).where(bike.c.id == 2).values(km=bike.c.km + 12).returning(bike.c.name, bike.c.km))
    print("after a ride:", changed.one())
    print("unknown bike:", conn.execute(update(bike).where(bike.c.id == 99).values(km=0)).rowcount, "rows")

with engine.connect() as conn:                           # no commit
    conn.execute(insert(bike).values(name="Ghost"))
with engine.connect() as conn:
    print("Ghost:", conn.scalar(select(func.count()).where(bike.c.name == "Ghost")), "rows, it was rolled back")`, out: `bike.km > :km_1 BinaryExpression
[('Turtle', 2500), ('Blitz', 1200)]
['Turtle', 'Rosa'] 3
Rosa 300 {'id': 2, 'name': 'Rosa', 'km': 300, 'station_id': 1}
   Harbour 2 1500
   Hill 0 None
   Market 1 2500
after a ride: ('Rosa', 312)
unknown bike: 0 rows
Ghost: 0 rows, it was rolled back
` },
  codes: [{ title: 'PYTHON', name: "look_inside.py", lib: "SQLAlchemy 2", src: `from decimal import Decimal
from sqlalchemy import Column, Integer, MetaData, String, Table, TypeDecorator, create_engine, func, insert, select, text
from sqlalchemy.dialects import mysql, postgresql, sqlite
from sqlalchemy.exc import ObjectNotExecutableError

class Cents(TypeDecorator):
    """Decimal in Python, whole cents in the database."""
    impl, cache_ok = Integer, True
    def process_bind_param(self, value, dialect):
        return None if value is None else int(value * 100)
    def process_result_value(self, value, dialect):
        return None if value is None else Decimal(value) / 100

metadata = MetaData()
bike = Table("bike", metadata, Column("id", Integer, primary_key=True), Column("name", String(40)), Column("price", Cents))
stmt = select(bike.c.name).where(bike.c.price > Decimal("2.50"), bike.c.name.ilike("b%")).limit(5)

for module in (sqlite, postgresql, mysql):
    sql = str(stmt.compile(dialect=module.dialect()))
    print(module.__name__.split(".")[-1] + ":", " ".join(sql.split()))
print("values:", stmt.compile().params)

older = select(bike.c.name)
older.where(bike.c.id == 1)                              # the result is thrown away
print("lost condition:", "WHERE" not in str(older))
try:
    bike.c.id == 1 and bike.c.price > 2
except TypeError as e:
    print("TypeError:", e)

engine = create_engine("sqlite://")
metadata.create_all(engine)
with engine.begin() as conn:
    conn.execute(insert(bike).values(name="Blitz", price=Decimal("2.75")))
    print(conn.scalar(select(bike.c.price)), "| stored as", conn.scalar(text("SELECT price FROM bike")))
    print(conn.scalars(text("SELECT name FROM bike WHERE price > :p"), {"p": 100}).all())
    try:
        conn.execute("SELECT 1")
    except ObjectNotExecutableError as e:
        print("ObjectNotExecutableError:", e)

seen = Table("bike", MetaData(), autoload_with=engine)   # reflection: read the columns from the database
print("reflected:", [(c.name, str(c.type)) for c in seen.columns])`, out: `sqlite: SELECT bike.name FROM bike WHERE bike.price > ? AND lower(bike.name) LIKE lower(?) LIMIT ? OFFSET ?
postgresql: SELECT bike.name FROM bike WHERE bike.price > %(price_1)s AND bike.name ILIKE %(name_1)s LIMIT %(param_1)s
mysql: SELECT bike.name FROM bike WHERE bike.price > %s AND lower(bike.name) LIKE lower(%s) LIMIT %s
values: {'price_1': Decimal('2.50'), 'name_1': 'b%', 'param_1': 5}
lost condition: True
2.75 | stored as 275
['Blitz']
ObjectNotExecutableError: Not an executable object: 'SELECT 1'
reflected: [('id', 'INTEGER'), ('name', 'VARCHAR(40)'), ('price', 'INTEGER')]
` }],
  quiz: [["`with engine.connect() as conn: conn.execute(insert(bike).values(name=\"X\"))` in SQLAlchemy 2.0. What is in the table afterwards?",["The row","Nothing: without `commit()` it is rolled back","An error is raised"],1,"There is no autocommit in 2.0. Use `engine.begin()` for writing."],["What does `bike.c.km > 1000` return?",["`True` or `False`","The matching rows","An object that stands for a piece of SQL"],2,"The operator is redefined. The number becomes a parameter."],["How many engines does a web service need for one database?",["One per process","One per request","One per table"],0,"The engine contains the connection pool."]],
  cheat: ["`create_engine(url)`: once per process, connects only when needed.","`with engine.begin() as conn:` commit at the end, rollback on an error.","`Table(\"bike\", metadata, Column(…))`, columns by `bike.c.km`.","`select(…).where(a, b).order_by(…).limit(n)`: each call gives a new statement.","`or_`, `and_`, `is_(None)`, `in_([…])`; never `and`, `or`.","`scalars`, `scalar`, `mappings`, `one`, `one_or_none`, `first`.","`conn.execute(insert(t), [dict, …])`; `.returning(…)`; `rowcount`.","`print(stmt)`, `stmt.compile(engine)`, `echo=True` show the SQL."],
}),
/* == end sqlalchemy-core == */
/* == orm-mapping == */
'orm-mapping': lesson({
  min: 33,
  learn: ["Write mapped classes with type hints","Decide which column a type becomes","Use Annotated and mixins against repetition","Give every constraint a name","Know what defaults do and when","Choose between plain classes and dataclasses"],
  met: ["Input", "Operation", "Result"],
  boxes: [["cls","Class","code","Mapped, mapped_column"],["map","Mapper","layers","joins class and table"],["table","Table","db","columns, constraints"],["obj","Object","user","a row in memory"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The vet", h: "How does a class become a table?", 
      p: ["A vet keeps a list of animals: name, kind, weight, birthday, owner. With Core we would describe the table and get rows. But here there are rules: a weight must be positive, the age is calculated, a dead animal gets no reminder for vaccinations. Such rules want to stand next to the data, so in a class. The ORM joins both. A class describes the table, and each object of the class is one row.",
          "That sounds simple, and the first class takes two minutes. The trouble comes later, and it comes from small things in the mapping. A column that may be empty although nobody wanted it. A rule in the table that has no name, so that nobody can drop it. An enum that stores something else than expected. This lesson builds the classes of the practice in such a way that these surprises do not happen. How objects are loaded and saved is the topic of the next one."],
      c: ["key","One class, one table. One object, one row. Rules stand next to the data."], on: ["cls"], o: {"mem":{"l":"The vet","c":["class Pet(Base)","mapping","table pet, and Pet objects for its rows"],"hl":[2]}},
      f: [["cls","mem","good","mapping"]], note: "class Pet(Base): __tablename__ = \"pet\"", m: ["class Pet(Base)","mapping","table pet, and Pet objects for its rows"] },
    { tag: "CONCEPT", n: "The first class", h: "What do Mapped and mapped_column do?", 
      p: ["All classes inherit from one `Base` of your own: `class Base(DeclarativeBase): pass`. Then `class Pet(Base)`, a `__tablename__`, and the columns as annotations: `id: Mapped[int] = mapped_column(primary_key=True)` and `name: Mapped[str]`. `Mapped[str]` tells two readers something. The type checker learns that `pet.name` is a text. SQLAlchemy learns that a `VARCHAR` is needed. `mapped_column(...)` adds what a type cannot say: length, key, index, default.",
          "`Base` holds the `metadata` with all tables, so `Base.metadata.create_all(engine)` works as in Core, and `Pet.__table__` is an ordinary `Table`. At least one primary key is necessary, since the ORM has to know which object belongs to which row. In old code you see `Column(Integer)` without annotations and `declarative_base()`. That still works, but type checkers understand little of it. For new code take the form with `Mapped`."],
      c: ["key","`Mapped[type]` says what it is in Python. `mapped_column` adds what only the database needs."], on: ["cls"], o: {"mem":{"l":"The first class","c":["name: Mapped[str] = mapped_column(String(40))","mapping","name VARCHAR(40) NOT NULL"],"hl":[2]}},
      f: [["cls","mem","good","mapping"]], note: "id: Mapped[int] = mapped_column(primary_key=True)", m: ["name: Mapped[str] = mapped_column(String(40))","mapping","name VARCHAR(40) NOT NULL"] },
    { tag: "CONCEPT", n: "Empty or not", h: "Where does NOT NULL come from?", 
      p: ["From the type. `Mapped[str]` becomes `NOT NULL`, and `Mapped[str | None]` allows `NULL`. That is the nicest thing about the new form: the type checker now warns if you use `pet.chip.upper()` without looking for `None`, and the database refuses what must not be missing. Both come from one place. In the old form with `Column`, empty was allowed by default, and that is why old databases are full of columns in which `NULL` was never intended.",
          "You can separate the two with `mapped_column(nullable=False)` for a type with `None`. Sometimes this makes sense, for example while an object is being built step by step. Usually it is a lie to one of the two readers. Also think about what empty means: `chip = None` may mean “has none” or “we do not know”. If the difference matters for the program, it needs a column of its own. And an empty text is something else than `NULL`, so decide on one of them."],
      c: ["key","`Mapped[str]` is NOT NULL, `Mapped[str or None]` may be empty. One place for both readers."], on: ["table"], o: {"mem":{"l":"Empty or not","c":["chip: Mapped[str or None]","mapping","chip VARCHAR, may be NULL"],"hl":[2]}},
      f: [["table","mem","good","mapping"]], note: "chip: Mapped[str | None] = mapped_column(String(15), unique=True)", m: ["chip: Mapped[str or None]","mapping","chip VARCHAR, may be NULL"] },
    { tag: "CONCEPT", n: "Types", h: "Which column does a type become?", 
      p: ["There is a table for it: `int` becomes `INTEGER`, `str` a `VARCHAR` without a length, `float`, `bool`, `bytes`, `Decimal` a `NUMERIC`, `date`, `datetime`, `UUID`. Two of these are often not what you want. `VARCHAR` without a length is right for PostgreSQL, but MySQL refuses the table. And `datetime` becomes a time without a zone. So change the table for your whole project: `type_annotation_map = {str: String(200), datetime: DateTime(timezone=True)}` in `Base`.",
          "An `enum.Enum` works too, and here is a trap. By default the **name** of the member is stored, so `DOG` and not `\"dog\"`. In PostgreSQL a type of its own is created, and a new member needs a migration. If you want the values, write `Enum(Kind, values_callable=lambda e: [m.value for m in e])`, and `native_enum=False` gives a simple text column. Lists and dictionaries have no automatic type: say `mapped_column(JSON)`."],
      c: ["warn","`datetime` has no zone by default, and an Enum stores the names of its members."], on: ["map"], o: {"mem":{"l":"Types","c":["Kind.DOG = \"dog\"","Enum by default","the column contains 'DOG'"],"hl":[2]}},
      f: [["map","mem","good","Enum by default"]], note: "type_annotation_map = {str: String(200), datetime: DateTime(timezone=True)}", m: ["Kind.DOG = \"dog\"","Enum by default","the column contains 'DOG'"] },
    { tag: "SOLUTION", n: "Annotated", h: "How do you avoid writing the same thing twenty times?", 
      p: ["Every table has the same key, many have a money column. With `Annotated` you give such a column a name: `intpk = Annotated[int, mapped_column(primary_key=True)]`, and then `id: Mapped[intpk]`. For money `Money = Annotated[Decimal, mapped_column(Numeric(10, 2))]` and `price: Mapped[Money]`. The type checker still sees `int` and `Decimal`. SQLAlchemy takes the rest from the note, and `Mapped[Money | None]` works as well.",
          "What belongs together as a group goes into a mixin: a normal class without `Base`, for example `class Stamped` with `created` and `updated`. `class Pet(Stamped, Base)` gets both columns. Foreign keys and relationships in a mixin need `@declared_attr`, because each class must get one of its own. Do not go too far with this. Three small mixins are practical, but a table whose columns are spread over six classes can no longer be read by anyone."],
      c: ["key","`Annotated` for one kind of column, a mixin for a group of columns."], on: ["cls"], o: {"mem":{"l":"Annotated","c":["Mapped[Money]","Annotated[Decimal, mapped_column(Numeric(10, 2))]","NUMERIC(10, 2) NOT NULL"],"hl":[2]}},
      f: [["cls","mem","good","Annotated[Decimal, mapped_column(Numeric(10, 2))]"]], note: "intpk = Annotated[int, mapped_column(primary_key=True)]", m: ["Mapped[Money]","Annotated[Decimal, mapped_column(Numeric(10, 2))]","NUMERIC(10, 2) NOT NULL"] },
    { tag: "PROBLEM", n: "Rules without names", h: "Why should every constraint have a name?", 
      p: ["`unique=True`, `ForeignKey(...)`, `CheckConstraint(...)`: if you give no name, the database invents one, each in its own way, or SQLite none at all. You only notice when you want to change something. To remove a rule, Alembic needs its name, and it stops with “Constraint must have a name”. In the error message `pet_check1` tells nobody which rule was broken. Later repair is laborious, because the names in test and production differ.",
          "The remedy is four lines at the very beginning: a `naming_convention` in the `MetaData` of your `Base`. It says how names are built: `uq_%(table_name)s_%(column_0_name)s` for unique, `fk_…`, `ix_…`, `pk_…`. For `ck` your own part is needed, so `CheckConstraint(\"weight > 0\", name=\"weight_positive\")` becomes `ck_pet_weight_positive`. Do this before the first migration. Afterwards all existing rules have to be renamed."],
      c: ["warn","Set the naming convention before the first migration. Afterwards it is hard work."], bad: ["table"], o: {"mem":{"l":"Rules without names","c":["unique=True on chip","naming_convention","uq_pet_chip, the same everywhere"],"hl":[2]}},
      f: [["table","mem","bad","naming_convention"]], note: "metadata = MetaData(naming_convention={\"uq\": \"uq_%(table_name)s_%(column_0_name)s\", …})", m: ["unique=True on chip","naming_convention","uq_pet_chip, the same everywhere"] },
    { tag: "CONCEPT", n: "Rules over several columns", h: "Where do checks and indexes go?", 
      p: ["What concerns one column stands with the column: `unique=True`, `index=True`. What concerns several goes into `__table_args__`, a tuple: `UniqueConstraint(\"owner_id\", \"name\")`, `CheckConstraint(\"weight > 0\", name=\"weight_positive\")`, `Index(\"ix_pet_kind_born\", \"kind\", \"born\")`. The comma at the end matters if there is only one entry, or it is not a tuple. Options for the table may stand at the end as a dictionary, for example the schema.",
          "Why rules in the database, if the class can check as well? Because the class is not the only way in. An import, a second service, a correction by hand in `psql`: they all pass by your Python. And two requests at the same time can both check “is this chip number free?” and both get a yes. Only the unique rule in the table can really prevent this. So check in Python for a friendly message, and in the database for the truth."],
      c: ["key","The class checks for good messages, the database for the truth. You need both."], on: ["table"], o: {"mem":{"l":"Rules over several columns","c":["two requests, the same chip","UNIQUE","one of them gets an IntegrityError"],"hl":[2]}},
      f: [["table","mem","good","UNIQUE"]], note: "__table_args__ = (UniqueConstraint(\"owner_id\", \"name\"), CheckConstraint(\"weight > 0\", name=\"weight_positive\"))", m: ["two requests, the same chip","UNIQUE","one of them gets an IntegrityError"] },
    { tag: "CONCEPT", n: "Objects", h: "What can an instance do before it is saved?", 
      p: ["Without anything further you may write `Pet(name=\"Rex\", weight=12)`. The base class accepts every mapped name as a keyword and raises a `TypeError` for others. What you leave out is not checked: `Pet()` works, and `pet.name` is then `None`, although the type says `str`. The complaint comes only from the database when it is saved. Your own `__init__` is allowed, and it is **not** called when an object is loaded, because then the data comes from the row.",
          "You add methods and properties as in every class: `@property def age(self)`, `def vaccinate(self, day)`. For checks when setting a value there is `@validates(\"weight\")`: the function gets the name and the value, and returns the value or raises an error. It is called for the constructor and for assignments, but not on loading and not in an `update()` of Core. Write a `__repr__` too, or your logs will be full of `<Pet object at 0x…>`."],
      c: ["warn","`Pet()` without a name is accepted. `__init__` does not run when a row is loaded."], on: ["obj"], o: {"mem":{"l":"Objects","c":["Pet(weight=-3)","@validates(\"weight\")","ValueError, before the database is asked"],"hl":[2]}},
      f: [["obj","mem","good","@validates(\"weight\")"]], note: "@validates(\"weight\")   def _check(self, key, value): …", m: ["Pet(weight=-3)","@validates(\"weight\")","ValueError, before the database is asked"] },
    { tag: "PROBLEM", n: "Defaults", h: "Why is the value still None?", 
      p: ["`created: Mapped[datetime] = mapped_column(default=now)` does not work as in a dataclass. The default is filled in when the row is written, not when the object is made. `Pet(name=\"Rex\").created` is `None` until the flush. This confuses many tests. If you need the value at once, set it in the constructor, or use the dataclass form. Pass a function without parentheses: `default=now()` would be calculated once at the start, and every row would get the same time.",
          "There are three places. `default=` is filled in by SQLAlchemy when it writes. `server_default=func.now()` stands in the table and holds for every program. `onupdate=` gives a new value on each `UPDATE` through SQLAlchemy, but not for a change by hand. When you add a column that must not be empty to a full table, only `server_default` helps, since the existing rows need a value as well. After the flush the object fetches such values from the database."],
      c: ["warn","`default` works on saving, not on creating. And pass the function, not its result."], bad: ["obj"], o: {"mem":{"l":"Defaults","c":["Pet(name=\"Rex\").created","default=utcnow","None, until the flush"],"hl":[2]}},
      f: [["obj","mem","bad","default=utcnow"]], note: "created: Mapped[datetime] = mapped_column(server_default=func.now())", m: ["Pet(name=\"Rex\").created","default=utcnow","None, until the flush"] },
    { tag: "CONCEPT", n: "Dataclasses", h: "What does MappedAsDataclass add?", 
      p: ["`class Base(MappedAsDataclass, DeclarativeBase)`, and every mapped class becomes a real dataclass, with `__init__`, `__repr__` and `__eq__`. The constructor then knows its parameters. The editor suggests them, and a missing name raises a `TypeError` immediately instead of an error in the database. For columns that the database fills in, you say `init=False`: `id: Mapped[intpk] = mapped_column(init=False)`. `default=` now works on creating the object, as in a dataclass.",
          "The price: the rules of dataclasses hold as well. Fields without a default have to stand before those with one, unless you use `kw_only=True`. A list needs `default_factory=list`. And `__eq__` compares all fields, so two objects of the same row may be unequal, and the objects are no longer hashable; with `eq=False` it stays as usual. For new projects this form is worth a try. In an old one you can also use it for single classes."],
      c: ["key","A mapped dataclass checks the arguments at once. Use `init=False` for keys, `kw_only=True` against trouble with the order."], on: ["cls"], o: {"mem":{"l":"Dataclasses","c":["Pet(weight=12)","MappedAsDataclass","TypeError: missing argument 'name'"],"hl":[2]}},
      f: [["cls","mem","good","MappedAsDataclass"]], note: "class Base(MappedAsDataclass, DeclarativeBase, kw_only=True, eq=False): …", m: ["Pet(weight=12)","MappedAsDataclass","TypeError: missing argument 'name'"] },
    { tag: "CONCEPT", n: "Changes inside a value", h: "Why is my JSON not saved?", 
      p: ["`pet.notes[\"allergy\"] = \"nuts\"` on a JSON column: no error, and after the commit nothing is in the table. The ORM notices when an attribute is **set**. Here the attribute stays the same dictionary, only its content changes, and the ORM does not see that. It is the old theme of name and object. You can put in a new dictionary, `pet.notes = {**pet.notes, \"allergy\": \"nuts\"}`, and this is always noticed.",
          "Or you tell the column that its value may change: `mapped_column(MutableDict.as_mutable(JSON))`. The dictionary then reports its changes to the object. This works for the top level only. A change deeper inside, `pet.notes[\"food\"][\"dry\"] = 2`, is lost again. For such cases call `flag_modified(pet, \"notes\")`. And if you often need to change or search something deep in the JSON, then it is probably not JSON, but a table that nobody has made yet."],
      c: ["warn","The ORM notices assignments, not changes inside a dictionary. `MutableDict` helps for the top level."], bad: ["obj"], o: {"mem":{"l":"Changes inside a value","c":["pet.notes[\"a\"] = 1","plain JSON column","no UPDATE at all"],"hl":[2]}},
      f: [["obj","mem","bad","plain JSON column"]], note: "notes: Mapped[dict] = mapped_column(MutableDict.as_mutable(JSON), default=dict)", m: ["pet.notes[\"a\"] = 1","plain JSON column","no UPDATE at all"] },
    { tag: "CONCEPT", n: "Several kinds in one hierarchy", h: "How do you map inheritance?", 
      p: ["A dog has a tax number, a parrot a wing span. For subclasses SQLAlchemy knows three ways. One table for all, with a column that names the kind: `polymorphic_on` in the parent, `polymorphic_identity=\"dog\"` in the child. The columns of the children must be allowed to be empty, but every query is quick. One table per class, joined by the key: clean, with a join for each load. And separate tables without a common one, which is seldom useful.",
          "Asking the parent, `select(Pet)`, gives objects of the right subclass. That is convenient, if you really have different behaviour. Often you do not: then a column `kind` and a dictionary are enough. Inheritance in a database is a decision for years, because changing it later means moving data. Begin with a single table, and take the joined form if the children have many columns of their own that must not be empty."],
      c: ["key","Start with one table and a `kind` column. Take several tables only if the children have many columns of their own."], on: ["table"], o: {"mem":{"l":"Several kinds in one hierarchy","c":["select(Pet)","polymorphic_on kind","Dog and Parrot objects in one list"],"hl":[2]}},
      f: [["table","mem","good","polymorphic_on kind"]], note: "__mapper_args__ = {\"polymorphic_on\": \"kind\", \"polymorphic_identity\": \"pet\"}", m: ["select(Pet)","polymorphic_on kind","Dog and Parrot objects in one list"] },
    { tag: "CASE", n: "Several files", h: "Why does SQLAlchemy not find my table?", 
      p: ["In a larger project each class has its own file. Then two errors appear that puzzle everyone once. The first: `create_all` runs without an error, and tables are missing. A class only gets into the `metadata` when its file has been imported. So import all models in `models/__init__.py`, and let Alembic import this package. The second: “expression 'Owner' failed to locate a name”. A name in quotes is looked up on first use, and the file with `Owner` has not been loaded.",
          "Two files that import each other are avoided with names as text: `ForeignKey(\"owner.id\")` for the table, and for relationships `Mapped[\"Owner\"]` with an import under `if TYPE_CHECKING:`. There must be only one `Base`, or the tables lie in two collections and do not find each other. `configure_mappers()` in a test checks all classes at once. This test costs one line and finds such errors before the first request does."],
      c: ["warn","A class exists for SQLAlchemy only after its file is imported. Import all of them in one place."], bad: ["map"], o: {"mem":{"l":"Several files","c":["models/owner.py not imported","create_all","table owner is missing, without an error"],"hl":[2]}},
      f: [["map","mem","bad","create_all"]], note: "from sqlalchemy.orm import configure_mappers; configure_mappers()", m: ["models/owner.py not imported","create_all","table owner is missing, without an error"] },
    { tag: "PROBLEM", n: "One class for everything?", h: "Is the mapped class also your answer in JSON?", 
      p: ["It is tempting to use `Pet` everywhere: for the table, for the form, for the answer of the API. Then someone adds a column `internal_note`, and it appears in the public answer. Or a form sends `owner_id`, and `Pet(**data)` accepts it. The table, what comes in and what goes out change for different reasons. So use small classes for the edge, for example with Pydantic, and copy the fields on purpose.",
          "That does not have to mean ten layers. In a small program the mapped class may well be the class of the business logic; this is what it is good at. Only the way in and out needs its own form. If the logic is large and has to work without any database, you can keep it in plain classes and map them from outside with `registry.map_imperatively`. That is rare. Most teams do well with mapped classes that have methods."],
      c: ["warn","Never build an object directly from foreign input: `Pet(**request.json)` lets everyone set every column."], on: ["obj"], o: {"mem":{"l":"One class for everything?","c":["{\"name\": \"Rex\", \"owner_id\": 1}","Pet(**data)","a foreign owner was set"],"hl":[2]}},
      f: [["obj","mem","good","Pet(**data)"]], note: "PetOut.model_validate(pet, from_attributes=True)", m: ["{\"name\": \"Rex\", \"owner_id\": 1}","Pet(**data)","a foreign owner was set"] },
    { tag: "RECAP", n: "The practice in classes", h: "What do we keep?", 
      p: ["A `Base` with a table of types and a naming convention. `Annotated` for keys and money, one mixin for the time stamps. Every column says by its type whether it may be empty. The rule “weight is positive” stands in the class for the message and in the table for the truth. Times have a zone, the enum stores its values, and the JSON column reports changes. All of this is about twenty lines, written once at the start.",
          "In an interview the questions are often about the border: where does `NOT NULL` come from, when does a default work, why does `__init__` not run on loading, why was a change in the JSON lost? They all have the same answer. The object and the row are two things, and the mapper copies between them at certain moments. When exactly these moments are is decided by the session. That comes next."],
      c: ["key","Object and row are two things. The mapping says how they belong together, the session says when."], on: ["map"], o: {"mem":{"l":"The practice in classes","c":["class with types","mapper","table with named rules"],"hl":[2]}},
      f: [["map","mem","good","mapper"]], note: "class Base(DeclarativeBase): metadata = MetaData(naming_convention=NAMES)", m: ["class with types","mapper","table with named rules"],
      table: [["You write","It means"],["`Mapped[str]`","NOT NULL"],["`Mapped[str or None]`","may be NULL"],["`default=f`","filled in on saving, by SQLAlchemy"],["`server_default=…`","filled in by the database, for everybody"],["`__table_args__`","rules over several columns"],["`naming_convention`","same names everywhere"]] },
  ],
  code: { title: 'PYTHON', name: "clinic.py", lib: "SQLAlchemy 2", src: `import enum
from datetime import date, datetime
from decimal import Decimal
from typing import Annotated
from sqlalchemy import CheckConstraint, DateTime, Enum, JSON, MetaData, Numeric, String, UniqueConstraint, create_engine, func, select, text
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.mutable import MutableDict
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column, validates
from sqlalchemy.schema import CreateTable

NAMES = {"ix": "ix_%(column_0_label)s", "uq": "uq_%(table_name)s_%(column_0_name)s", "ck": "ck_%(table_name)s_%(constraint_name)s",
         "fk": "fk_%(table_name)s_%(column_0_name)s_%(referred_table_name)s", "pk": "pk_%(table_name)s"}

class Base(DeclarativeBase):
    metadata = MetaData(naming_convention=NAMES)
    type_annotation_map = {str: String(200), datetime: DateTime(timezone=True)}

intpk = Annotated[int, mapped_column(primary_key=True)]
Money = Annotated[Decimal, mapped_column(Numeric(10, 2, asdecimal=True))]

class Stamped:                                           # a mixin: a group of columns
    created: Mapped[datetime] = mapped_column(server_default=func.now())

class Kind(enum.Enum):
    DOG = "dog"
    CAT = "cat"

class Pet(Stamped, Base):
    __tablename__ = "pet"
    __table_args__ = (UniqueConstraint("owner", "name"), CheckConstraint("weight > 0", name="weight_positive"))
    id: Mapped[intpk]
    name: Mapped[str] = mapped_column(String(40))
    owner: Mapped[str]
    kind: Mapped[Kind] = mapped_column(Enum(Kind, native_enum=False, length=10, values_callable=lambda e: [m.value for m in e]))
    weight: Mapped[float]
    born: Mapped[date | None]
    chip: Mapped[str | None] = mapped_column(String(15), unique=True)
    notes: Mapped[dict] = mapped_column(MutableDict.as_mutable(JSON), default=dict)

    @validates("weight")
    def _check_weight(self, key, value):
        if value is not None and value <= 0:
            raise ValueError(f"{key} must be positive")
        return value

    def age(self, today):
        return today.year - self.born.year - ((today.month, today.day) < (self.born.month, self.born.day))

    def __repr__(self):
        return f"Pet({self.id}, {self.name!r})"

print(str(CreateTable(Pet.__table__)).strip().replace("\\t", "    "))

engine = create_engine("sqlite://")
Base.metadata.create_all(engine)
rex = Pet(name="Rex", owner="Ann", kind=Kind.DOG, weight=12, born=date(2020, 12, 31), chip="A1")
print("before saving:", rex, rex.created, rex.notes, "| age", rex.age(date(2026, 12, 26)))
try:
    Pet(name="Tiny", weight=-3)
except ValueError as e:
    print("ValueError:", e)

with Session(engine) as session:
    session.add(rex)
    session.commit()
    print("after saving:", rex, type(rex.created).__name__, rex.notes)
    rex.notes["allergy"] = "nuts"                        # noticed, thanks to MutableDict
    session.commit()
    print("stored:", session.execute(text("SELECT kind, notes FROM pet")).one())
    session.add(Pet(name="Mia", owner="Bob", kind=Kind.CAT, weight=4, chip="A1"))
    try:
        session.commit()
    except IntegrityError as e:
        print("IntegrityError:", e.orig)`, out: `CREATE TABLE pet (
    id INTEGER NOT NULL, 
    name VARCHAR(40) NOT NULL, 
    owner VARCHAR(200) NOT NULL, 
    kind VARCHAR(10) NOT NULL, 
    weight FLOAT NOT NULL, 
    born DATE, 
    chip VARCHAR(15), 
    notes JSON NOT NULL, 
    created DATETIME DEFAULT now() NOT NULL, 
    CONSTRAINT pk_pet PRIMARY KEY (id), 
    CONSTRAINT uq_pet_owner UNIQUE (owner, name), 
    CONSTRAINT ck_pet_weight_positive CHECK (weight > 0), 
    CONSTRAINT uq_pet_chip UNIQUE (chip)
)
before saving: Pet(None, 'Rex') None None | age 5
ValueError: weight must be positive
after saving: Pet(1, 'Rex') datetime {}
stored: ('dog', '{"allergy": "nuts"}')
IntegrityError: UNIQUE constraint failed: pet.chip
` },
  codes: [{ title: 'PYTHON', name: "as_dataclass.py", lib: "SQLAlchemy 2", src: `from sqlalchemy import create_engine, select
from sqlalchemy.orm import DeclarativeBase, Mapped, MappedAsDataclass, Session, mapped_column

class Base(MappedAsDataclass, DeclarativeBase, kw_only=True, eq=False):
    pass

class Pet(Base):                                         # one table for all kinds
    __tablename__ = "pet"
    id: Mapped[int] = mapped_column(primary_key=True, init=False)
    kind: Mapped[str] = mapped_column(init=False)
    name: Mapped[str]
    visits: Mapped[int] = mapped_column(default=0)
    __mapper_args__ = {"polymorphic_on": "kind", "polymorphic_identity": "pet"}

class Dog(Pet):
    tax_number: Mapped[str | None] = mapped_column(default=None)
    __mapper_args__ = {"polymorphic_identity": "dog"}
    def sound(self):
        return "wuff"

class Parrot(Pet):
    words: Mapped[int | None] = mapped_column(default=None)
    __mapper_args__ = {"polymorphic_identity": "parrot"}
    def sound(self):
        return f"{self.words} words"

try:
    Dog(tax_number="T7")
except TypeError as e:
    print("TypeError:", e)
print(Dog(name="Rex"))                                   # the default is there at once

engine = create_engine("sqlite://")
Base.metadata.create_all(engine)
with Session(engine) as session:
    session.add_all([Dog(name="Rex", tax_number="T7"), Parrot(name="Coco", words=30)])
    session.commit()
    for pet in session.scalars(select(Pet).order_by(Pet.id)):
        print(type(pet).__name__, pet.name, pet.sound())
    print("only parrots:", str(select(Parrot.name)).split("WHERE")[1].strip())
print("one table:", Pet.__table__.columns.keys())`, out: `TypeError: __init__() missing 1 required keyword-only argument: 'name'
Dog(id=None, kind='dog', name='Rex', visits=0, tax_number=None)
Dog Rex wuff
Parrot Coco 30 words
only parrots: pet.kind IN (__[POSTCOMPILE_kind_1])
one table: ['id', 'kind', 'name', 'visits', 'tax_number', 'words']
` }],
  quiz: [["`chip: Mapped[str | None]`. What does the column look like?",["NOT NULL","It may be NULL","It has an empty text as default"],1,"The type decides: with `None` the column may be empty."],["`pet = Pet(name=\"Rex\")`, and `created` has `default=utcnow` (normal mapping, no dataclass). What is `pet.created` now?",["The current time","The time when the program started","`None`"],2,"The default is filled in when the row is written."],["Why set a `naming_convention` at the very beginning?",["Queries become faster","Constraints get known names, so migrations can change them","It is required by SQLAlchemy"],1,"Without a name a rule cannot be dropped by Alembic, and names differ between databases."]],
  cheat: ["`class Base(DeclarativeBase)` with `metadata` and `type_annotation_map`.","`Mapped[str]` is NOT NULL, `Mapped[str | None]` may be NULL.","`Annotated[int, mapped_column(primary_key=True)]` for repeated columns.","`naming_convention` before the first migration.","`__table_args__ = (UniqueConstraint(…), CheckConstraint(…, name=…))`.","`default` on saving, `server_default` in the table, `onupdate` on changing.","`MutableDict.as_mutable(JSON)` or assign a new dictionary.","`MappedAsDataclass`: `init=False`, `kw_only=True`, `eq=False`."],
}),
/* == end orm-mapping == */
/* == session-unit-of-work == */
'session-unit-of-work': lesson({
  min: 34,
  learn: ["Say what a session remembers","Name the state of any object","Keep flush and commit apart","Predict when SQL is sent","Avoid DetachedInstanceError","Give each request its own session"],
  met: ["Input", "Operation", "Result"],
  boxes: [["obj","Objects","user","transient, pending, persistent"],["sess","Session","layers","identity map, changes"],["tx","Transaction","lock","flush, commit, rollback"],["db","Database","db","rows"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The restaurant", h: "Who carries the order to the kitchen?", 
      p: ["In a restaurant the waiter does not run to the kitchen for each word of a guest. They write everything on a pad, correct it, and take it there in one go. The kitchen gets a list in a sensible order. The session of SQLAlchemy is such a waiter. You change objects, and it remembers what has changed. At the right moment it writes all of it to the database, in the right order and in one transaction.",
          "Our program keeps dishes with price and stock, and orders. The first version works, but it puzzles its authors. A `print` after the commit sends a query. Two queries give the same object. After the block, `dish.name` raises an error with a long name. An error in one place makes the next, quite innocent query fail. None of this is accidental. If you know what the session remembers and when it writes, all four can be explained."],
      c: ["key","The session collects changes and writes them together. This is the unit of work."], on: ["sess"], o: {"mem":{"l":"The restaurant","c":["dish.stock -= 1, a new Order","session.commit()","UPDATE and INSERT in one transaction"],"hl":[2]}},
      f: [["sess","mem","good","session.commit()"]], note: "with Session(engine) as session: …; session.commit()", m: ["dish.stock -= 1, a new Order","session.commit()","UPDATE and INSERT in one transaction"] },
    { tag: "THEORY", n: "What is in a session", h: "What does this object remember?", 
      p: ["Three things. First the **identity map**, a dictionary from key to object: `(Dish, 7)` gives this one `Dish`. Second the list of changes: which objects are new, which have changed, which are to be deleted. You see them in `session.new`, `session.dirty` and `session.deleted`. Third a transaction with a connection from the pool. It is not taken when the session is made but with the first SQL, and it is given back on commit, rollback or close.",
          "So a session is not a connection and not a cache for the whole program. It is a workspace for one task: a request, a job, a command. It is cheap to make, so make a new one each time. If it lives too long, it holds old values, and its open transaction disturbs the database. If two threads use it at once, everything gets mixed up. Remember it as a pad for one table in the restaurant, not as the book of the house."],
      c: ["key","Identity map, list of changes, transaction. A workspace for one task, not a store for the program."], on: ["sess"], o: {"mem":{"l":"What is in a session","c":["Session(engine)","first query","takes a connection and begins a transaction"],"hl":[2]}},
      f: [["sess","mem","good","first query"]], note: "session.new, session.dirty, session.deleted, session.identity_map", m: ["Session(engine)","first query","takes a connection and begins a transaction"] },
    { tag: "CONCEPT", n: "Identity map", h: "Why do two queries give the same object?", 
      p: ["`a = session.get(Dish, 7)` and, somewhere else, `b = session.scalars(select(Dish).where(Dish.name == \"Soup\")).one()`. If it is the same row, then `a is b`. In one session there is exactly one object for each row. That is important, because otherwise you could change the price in one and the stock in the other, and the second save would overwrite the first. `session.get` even looks in the map first and saves the query if the object is there.",
          "A `select` always goes to the database, for only there can it be decided which rows fit. But if a row belongs to an object that is already loaded, the object **keeps its values**, and the fresh ones from the row are ignored. So within a session you do not see what others have changed in the meantime. If you need the new state: `session.refresh(dish)`, or `.execution_options(populate_existing=True)` for a whole query."],
      c: ["warn","One row, one object. A second query does not overwrite loaded values."], on: ["sess"], o: {"mem":{"l":"Identity map","c":["get(Dish, 7) twice","identity map","one SELECT, the same object"],"hl":[2]}},
      f: [["sess","mem","good","identity map"]], note: "session.get(Dish, 7) is session.get(Dish, 7)   # True", m: ["get(Dish, 7) twice","identity map","one SELECT, the same object"] },
    { tag: "CONCEPT", n: "Four states", h: "Does this object belong to the session?", 
      p: ["`Dish(name=\"Soup\")` is **transient**: an ordinary object of which nobody knows. After `session.add(dish)` it is **pending**: noted, but without a row and without a key. After the flush it is **persistent**: it has a row and a key and stands in the identity map. Objects from a query are persistent from the start. And when the session is closed, they become **detached**: the row exists, but nobody looks after the object any more.",
          "With `session.delete(dish)` an object is marked, and with the flush the row disappears. `inspect(dish)` shows the state: `.transient`, `.pending`, `.persistent`, `.detached`. You rarely need this in the program, but in your head always. Almost every strange message of the ORM comes down to the question of the state. “Why is `dish.id` still `None`?” It is pending. “Why is my change not saved?” It is detached, or was never added."],
      c: ["key","transient → add → pending → flush → persistent → close → detached."], on: ["obj"], o: {"mem":{"l":"Four states","c":["Dish(\"Soup\"), session.add","pending","id is None until the flush"],"hl":[2]}},
      f: [["obj","mem","good","pending"]], note: "from sqlalchemy import inspect; inspect(dish).persistent", m: ["Dish(\"Soup\"), session.add","pending","id is None until the flush"] },
    { tag: "CONCEPT", n: "Flush", h: "When is SQL sent?", 
      p: ["A flush writes the noted changes to the database, but inside the open transaction. Others do not see them yet, and they can still be rolled back. After it, new objects have their key. You seldom call `session.flush()` yourself. It happens by itself in the commit and also **before every query**, which is called autoflush. That makes sense: if you have just added a dish and then ask for all dishes, it should be among them.",
          "Call flush yourself when you need something from the database now: the new key, a value filled in by it, or the certainty that a unique rule is not broken while you can still react. If you change an attribute three times between two flushes, only one `UPDATE` with the last value is sent. And if you set it to the value it had before, none at all. The session compares and only writes what is really different."],
      c: ["key","Flush = send SQL in the open transaction. Commit = flush and then make it final."], on: ["tx"], o: {"mem":{"l":"Flush","c":["session.add(dish), then a select","autoflush","INSERT first, then SELECT"],"hl":[2]}},
      f: [["tx","mem","good","autoflush"]], note: "session.add(order); session.flush(); print(order.id)", m: ["session.add(dish), then a select","autoflush","INSERT first, then SELECT"] },
    { tag: "THEORY", n: "The right order", h: "Who sorts the INSERTs?", 
      p: ["You add an order with three items, change the stock of two dishes and delete a table reservation, in any order. On the flush the session sorts: first inserts, parents before children, since the item needs the key of the order. Then updates, then deletes, children before parents. It takes the new key of the order and puts it into the items. Equal inserts are sent together as a pack. You write down what should be, and not in which order it has to happen.",
          "This also has a limit that surprises people. If you delete an object with a unique name and add a new one with the same name, then the insert comes first and fails with an `IntegrityError`. In such a case a `session.flush()` after the delete helps, or simply change the old object. And as soon as you use `session.execute(update(...))`, you bypass this sorting: that is sent at once, after an autoflush."],
      c: ["warn","Inserts come before deletes. Delete and new with the same unique value: flush in between."], on: ["sess"], o: {"mem":{"l":"The right order","c":["order + 3 items + stock","flush","INSERT order, INSERT items, UPDATE dish"],"hl":[2]}},
      f: [["sess","mem","good","flush"]], note: "session.delete(old); session.flush(); session.add(new)", m: ["order + 3 items + stock","flush","INSERT order, INSERT items, UPDATE dish"] },
    { tag: "PROBLEM", n: "After the commit", h: "Why does a print send a query?", 
      p: ["After `session.commit()` all objects are **expired**: their values are thrown away. The next access to `dish.name` loads the row again. This is careful, for after the end of the transaction others may have changed the row. But it is often a surprise. A loop over 100 objects after a commit sends 100 queries. And an access after the end of the session fails, because no session is there that could load anything.",
          "With `expire_on_commit=False` the values stay. For web services this is the usual choice: change, commit, build the answer from the object, done. The session ends directly afterwards anyway, so old values are no danger. For asyncio it is even necessary, because a hidden query is not allowed there. In a long-running session, however, the default is right. Values that the database calculated in an `UPDATE` have to be loaded in any case."],
      c: ["key","Commit throws away the loaded values. For web requests set `expire_on_commit=False`."], bad: ["sess"], o: {"mem":{"l":"After the commit","c":["commit, then dish.name","expired","a new SELECT for this row"],"hl":[2]}},
      f: [["sess","mem","bad","expired"]], note: "SessionLocal = sessionmaker(engine, expire_on_commit=False)", m: ["commit, then dish.name","expired","a new SELECT for this row"] },
    { tag: "PROBLEM", n: "DetachedInstanceError", h: "Why does the object not work any more outside?", 
      p: ["“Instance <Dish> is not bound to a Session; attribute refresh operation cannot proceed.” A function opens a session, loads a dish, commits, closes and returns the object. Outside, `dish.name` wants to load the row again, but the session is gone. With a relationship it is the same: `order.items` was never loaded, and nobody can do it now. The object is not broken. It is only detached, and what was not loaded is missing.",
          "Three ways out. Do the work with the object while the session is open; that is the best one, so open the session further out, around the whole request. Or load everything that is needed in advance and set `expire_on_commit=False`. Or return no mapped object at all but a small dataclass with the values. A bad way is making the session global “so that it stays open”. This exchanges a clear error for unclear ones."],
      c: ["warn","Not loaded and no session: error. Open the session further out, or return plain values."], bad: ["obj"], o: {"mem":{"l":"DetachedInstanceError","c":["return dish, session closed","dish.name (expired)","DetachedInstanceError"],"hl":[2]}},
      f: [["obj","mem","bad","dish.name (expired)"]], note: "with SessionLocal() as session: return DishOut(name=dish.name, price=dish.price)", m: ["return dish, session closed","dish.name (expired)","DetachedInstanceError"] },
    { tag: "PROBLEM", n: "After an error", h: "Why does the next query fail as well?", 
      p: ["An `INSERT` breaks a unique rule. The flush raises an `IntegrityError`, you catch it and go on. The next query says `PendingRollbackError`: “This Session's transaction has been rolled back due to a previous exception during flush.” The session is protecting you here. Part of your changes did not get through, and the rest would now be saved without them. So it demands a decision: call `session.rollback()`.",
          "After that the workspace is clean. New objects are transient again, loaded ones are expired and get their values from the database. All changes since the last commit are gone, not just the last one. If only one step may fail, put it into a savepoint: `with session.begin_nested():`. Then only this step is taken back. And never catch exceptions of the database in the middle of a function without a rollback or a savepoint."],
      c: ["warn","After a failed flush, `rollback()` is needed. For a single risky step take `begin_nested()`."], bad: ["tx"], o: {"mem":{"l":"After an error","c":["IntegrityError caught, go on","next query","PendingRollbackError"],"hl":[2]}},
      f: [["tx","mem","bad","next query"]], note: "with session.begin_nested(): session.add(Dish(name=\"Soup\"))", m: ["IntegrityError caught, go on","next query","PendingRollbackError"] },
    { tag: "CONCEPT", n: "Autoflush", h: "Why is there an INSERT in the middle of a query?", 
      p: ["`order = Order(guest=\"Ann\"); session.add(order)`, and before setting `order.table` you look up the table with a query. Autoflush now writes the half-finished order first, `table_id` is missing, `IntegrityError`. The message even says it: “raised as a result of Query-invoked autoflush”. The cause is not the query but the order of your lines. First collect what you need, then build the object, and add it last.",
          "If that is not possible, there is `with session.no_autoflush:` for a few lines. Turning autoflush off altogether is seldom a good idea, for then queries do not see your own changes, and you calculate with old numbers. By the way, an object can get into the session without `add`: if you hang a new item on a loaded order, it is noted as well. That is the cascade of the relationship, and it is useful, but it also explains some inserts that nobody has written."],
      c: ["warn","Load first, then build, then `add`. An unfinished object in the session is written by the next query."], on: ["tx"], o: {"mem":{"l":"Autoflush","c":["add(unfinished), then a select","autoflush","IntegrityError from a query"],"hl":[2]}},
      f: [["tx","mem","good","autoflush"]], note: "with session.no_autoflush: table = session.scalars(stmt).one()", m: ["add(unfinished), then a select","autoflush","IntegrityError from a query"] },
    { tag: "CONCEPT", n: "get, refresh, merge", h: "Which tool for which wish?", 
      p: ["`session.get(Dish, 7)` loads by key and gives `None` if nothing is there. `session.refresh(dish)` reads the row again and throws away changes that were not saved. `session.expire(dish)` only marks it, and loading happens at the next access. `session.expunge(dish)` takes the object out of the session, for example before handing it on. And `session.expunge_all()` empties the pad, which helps in long imports.",
          "`session.merge(obj)` is for objects from outside: detached, or built by you with a known key. It loads the row, copies **all** set values to the object of this session, and returns this one. The object that you passed stays outside. The most frequent mistake is going on with the old one. And if your object has only half of the fields, take care with what is `None`. Usually it is clearer to load the row and set the fields that really should change."],
      c: ["key","`merge` returns another object, and only this one belongs to the session."], on: ["sess"], o: {"mem":{"l":"get, refresh, merge","c":["merged = session.merge(foreign)","copy onto the loaded object","merged is not foreign"],"hl":[2]}},
      f: [["sess","mem","good","copy onto the loaded object"]], note: "dish = session.get(Dish, 7); dish.price = data.price", m: ["merged = session.merge(foreign)","copy onto the loaded object","merged is not foreign"] },
    { tag: "SOLUTION", n: "One session per task", h: "Where do you make it, and who closes it?", 
      p: ["`SessionLocal = sessionmaker(engine, expire_on_commit=False)` once, next to the engine. Then for each task `with SessionLocal() as session:`, or `with SessionLocal.begin() as session:`, which commits at the end and rolls back on an exception. In a web program a dependency or a middleware does that, once per request. The functions below get the session as an argument. They add, load and change, and at most flush, but they do **not** commit. Whoever opened the session ends it.",
          "A session must not be used by two threads, nor by two asyncio tasks at the same time. It has one connection and one list of changes. In older code you find `scoped_session`, which gives each thread its own, hidden behind a global name. That works, but it hides who opens and who closes. In a script or a worker, make a new one per job, not one for the whole night. Otherwise the transaction stays open and the identity map grows."],
      c: ["key","Whoever opens the session ends it. The functions below only work with it."], on: ["sess"], o: {"mem":{"l":"One session per task","c":["a request","SessionLocal.begin()","one transaction, commit or rollback at the end"],"hl":[2]}},
      f: [["sess","mem","good","SessionLocal.begin()"]], note: "def order_dish(session: Session, dish_id: int) -> Order: …   # no commit here", m: ["a request","SessionLocal.begin()","one transaction, commit or rollback at the end"] },
    { tag: "CONCEPT", n: "Two at the same time", h: "What if two waiters sell the last soup?", 
      p: ["`dish.stock -= 1` reads in Python and writes a number: `UPDATE dish SET stock = 0`. If two requests do this at once, one sale is lost, exactly as in the lesson on transactions. The session does not protect you here. Three tools do. `dish.stock = Dish.stock - 1` makes an expression, so the database calculates. `session.get(Dish, 7, with_for_update=True)` locks the row until the commit. Both are short and clear.",
          "The third is a version number: `__mapper_args__ = {\"version_id_col\": version}`. Then each `UPDATE` has `WHERE id = 7 AND version = 3`, and if nobody is hit, there is a `StaleDataError`. This suits forms in which a person thinks for ten minutes. For a change of many rows, `session.execute(update(Dish).where(...))` is right. It tries to bring the loaded objects into line as well, and `synchronize_session=False` turns this off."],
      c: ["warn","`dish.stock -= 1` can lose a sale. Let the database calculate, lock, or use a version number."], on: ["db"], o: {"mem":{"l":"Two at the same time","c":["dish.stock = Dish.stock - 1","flush","UPDATE dish SET stock = stock - 1"],"hl":[2]}},
      f: [["db","mem","good","flush"]], note: "dish = session.get(Dish, 7, with_for_update=True)", m: ["dish.stock = Dish.stock - 1","flush","UPDATE dish SET stock = stock - 1"] },
    { tag: "CASE", n: "Watch it work", h: "How do you see what the session does?", 
      p: ["Set `echo=True` once and run a small task slowly. You see `BEGIN (implicit)` with the first query, not when the session is made. You see that `add` sends nothing. You see the `INSERT` just before the `SELECT`, and after the commit a `SELECT` for a single `print`. Ten minutes of this teach more than any text. In tests you can count: an event `before_cursor_execute` collects each statement, and an `assert len(sent) == 2` protects against later surprises.",
          "Look at three things in a review. Does a `commit` stand deep inside a helper? Then the caller has lost control of their transaction. Is there a `commit` in a loop? Then half of the data is saved if the seventh row fails, and it is slow. Is a session kept in an object that lives long, or in a global variable? Then somebody will sooner or later see old values and a connection that is “idle in transaction”."],
      c: ["key","`echo=True` shows when SQL is sent. In tests count the statements."], on: ["tx"], o: {"mem":{"l":"Watch it work","c":["commit in a loop","row 7 fails","six are saved, the rest is missing"],"hl":[2]}},
      f: [["tx","mem","good","row 7 fails"]], note: "event.listen(engine, \"before_cursor_execute\", remember)", m: ["commit in a loop","row 7 fails","six are saved, the rest is missing"] },
    { tag: "RECAP", n: "Four riddles solved", h: "What do we keep?", 
      p: ["The `print` with a query: the commit had expired the object. The same object twice: the identity map. The error outside: detached, and nothing there to load with. The innocent query that fails: the transaction had been broken before. And the general picture is short. The session remembers objects and changes, the flush writes them in a sensible order, the commit makes it final, and at the end the workspace is cleared.",
          "In an interview you can tell this along the life of an object: transient, pending, persistent, detached. Say at each step what is sent. Then add the rules of the house: one session per task, whoever opens commits, no sharing between threads, `expire_on_commit=False` for web services with the reason why. If you are asked about the difference to an active record as in Django: there each object saves itself with `save()`, here one place saves all of them together."],
      c: ["key","Objects change, the session remembers, the flush writes, the commit decides."], on: ["sess"], o: {"mem":{"l":"Four riddles solved","c":["transient → pending","flush, commit","persistent → detached"],"hl":[2]}},
      f: [["sess","mem","good","flush, commit"]], note: "with SessionLocal.begin() as session: order_dish(session, 7)", m: ["transient → pending","flush, commit","persistent → detached"],
      table: [["Message or effect","Reason"],["`DetachedInstanceError`","expired or not loaded, no session"],["`PendingRollbackError`","a flush failed, `rollback()` is missing"],["SELECT after commit","`expire_on_commit=True`"],["INSERT before a SELECT","autoflush"],["old values in a query","identity map keeps them, `refresh`"],["`StaleDataError`","version number no longer fits"]] },
  ],
  code: { title: 'PYTHON', name: "restaurant.py", lib: "SQLAlchemy 2", src: `from sqlalchemy import create_engine, event, inspect, select, update
from sqlalchemy.exc import IntegrityError, PendingRollbackError
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column, sessionmaker
from sqlalchemy.orm.exc import DetachedInstanceError

class Base(DeclarativeBase):
    pass

class Dish(Base):
    __tablename__ = "dish"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(unique=True)
    stock: Mapped[int]

engine = create_engine("sqlite://")
Base.metadata.create_all(engine)
sent = []
event.listen(engine, "before_cursor_execute", lambda conn, cur, sql, *rest: sent.append(sql.split()[0]))

def show(title):
    print(f"{title:32}", " ".join(sent) or "-")
    sent.clear()

def state(obj):
    i = inspect(obj)
    return next(s for s in ("transient", "pending", "persistent", "deleted", "detached") if getattr(i, s))

soup = Dish(name="Soup", stock=5)
print(state(soup), soup.id)
session = Session(engine)
session.add(soup)
print(state(soup), soup.id)
show("add sends")
session.scalars(select(Dish)).all()
show("a query flushes first")
print(state(soup), soup.id)

soup.stock = 4; soup.stock = 3
session.flush()
show("two changes, one flush")
soup.stock = 3
session.commit()
show("commit without a difference")
soup.name
show("reading after the commit")
print("same object:", session.get(Dish, 1) is soup, session.scalars(select(Dish)).one() is soup)
show("get and select")

with engine.begin() as other:                             # somebody else
    session.commit()
    soup.stock
    other.execute(update(Dish).values(stock=1)); sent.clear()
    session.scalars(select(Dish)).one()
    print("loaded values stay:", soup.stock, end="; ")
    session.refresh(soup)
    print("after refresh:", soup.stock)

session.add(Dish(name="Soup", stock=1))
try:
    session.flush()
except IntegrityError as e:
    print("IntegrityError:", e.orig)
try:
    session.scalars(select(Dish)).all()
except PendingRollbackError:
    print("PendingRollbackError: decide first")
session.rollback()
print("after rollback:", len(session.scalars(select(Dish)).all()), "dish")
session.commit()
session.close()
print(state(soup), end=": ")
try:
    soup.name
except DetachedInstanceError as e:
    print("DetachedInstanceError")`, out: `transient None
pending None
add sends                        -
a query flushes first            INSERT SELECT
persistent 1
two changes, one flush           UPDATE
commit without a difference      -
reading after the commit         SELECT
same object: True True
get and select                   SELECT
loaded values stay: 3; after refresh: 1
IntegrityError: UNIQUE constraint failed: dish.name
PendingRollbackError: decide first
after rollback: 1 dish
detached: DetachedInstanceError
` },
  codes: [{ title: 'PYTHON', name: "per_task.py", lib: "SQLAlchemy 2", src: `import os, tempfile
from sqlalchemy import ForeignKey, create_engine
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column, sessionmaker
from sqlalchemy.orm.exc import StaleDataError

class Base(DeclarativeBase):
    pass

class Dish(Base):
    __tablename__ = "dish"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(unique=True)
    stock: Mapped[int]
    version: Mapped[int] = mapped_column()
    __mapper_args__ = {"version_id_col": version}

class Order(Base):
    __tablename__ = "orders"
    id: Mapped[int] = mapped_column(primary_key=True)
    guest: Mapped[str]
    dish_id: Mapped[int] = mapped_column(ForeignKey("dish.id"))

class SoldOut(Exception):
    pass

def order_dish(session, guest, dish_id):                 # works with the session, does not commit
    dish = session.get(Dish, dish_id)
    if dish is None or dish.stock == 0:
        raise SoldOut(dish_id)
    dish.stock -= 1
    order = Order(guest=guest, dish_id=dish.id)
    session.add(order)
    session.flush()                                      # the key is needed now
    return order

path = os.path.join(tempfile.mkdtemp(), "kitchen.db")
engine = create_engine(f"sqlite:///{path}")
Base.metadata.create_all(engine)
SessionLocal = sessionmaker(engine, expire_on_commit=False)

with SessionLocal.begin() as session:
    session.add_all([Dish(name="Soup", stock=1), Dish(name="Bread", stock=9)])

with SessionLocal.begin() as session:                    # commit at the end
    order = order_dish(session, "Ann", 1)
print("outside:", order.id, order.guest)                 # no error: the values have stayed

try:
    with SessionLocal.begin() as session:
        order_dish(session, "Bob", 2)
        order_dish(session, "Bob", 1)
except SoldOut:
    with SessionLocal() as session:
        print("all or nothing: bread", session.get(Dish, 2).stock, "| orders", session.query(Order).count())

with SessionLocal() as a, SessionLocal() as b:           # two at the same time
    da, db = a.get(Dish, 2), b.get(Dish, 2)
    da.stock -= 1
    a.commit()
    db.stock -= 1
    try:
        b.commit()
    except StaleDataError:
        b.rollback()
        print("StaleDataError: start again with", db.stock)

with SessionLocal.begin() as session:
    for name in ("Salad", "Soup", "Cake"):
        try:
            with session.begin_nested():                 # a savepoint for each risky step
                session.add(Dish(name=name, stock=3))
        except IntegrityError:
            print("already there:", name)
with SessionLocal() as session:
    print(sorted(d.name for d in session.query(Dish)))
engine.dispose()`, out: `outside: 1 Ann
all or nothing: bread 9 | orders 1
StaleDataError: start again with 8
already there: Soup
['Bread', 'Cake', 'Salad', 'Soup']
` }],
  quiz: [["What does `session.flush()` do?",["It makes the changes final","It sends the changes to the database in the open transaction","It empties the identity map"],1,"Others do not see it yet, and a rollback is still possible."],["After `session.commit()` you print 100 loaded objects. How many queries are sent with the default settings?",["None","One","Up to 100"],2,"The commit expires all objects, and each is loaded again on access."],["A helper function adds an object to the session it was given. Who should commit?",["The helper, directly after `add`","Whoever opened the session","Nobody, the engine does it"],1,"Otherwise the caller loses control of what belongs together."]],
  cheat: ["`transient` → `add` → `pending` → flush → `persistent` → close → `detached`.","One row, one object per session; `refresh` for fresh values.","Flush sends SQL, commit makes it final. Every query flushes first.","Inserts before updates before deletes; flush in between if needed.","`sessionmaker(engine, expire_on_commit=False)`, `with SessionLocal.begin() as s:`.","After a failed flush: `rollback()`; for one step: `begin_nested()`.","`obj.n = Cls.n - 1`, `with_for_update=True` or `version_id_col`.","One session per task, never shared by threads or tasks."],
}),
/* == end session-unit-of-work == */
/* == orm-relationships == */
'orm-relationships': lesson({
  min: 34,
  learn: ["Map one to many from both sides","Say what is deleted together and what is not","Choose between secondary and an association object","Map trees and two keys to the same table","Handle very large collections","Find the trap in a cascade"],
  met: ["Input", "Operation", "Result"],
  boxes: [["one","One side","user","teacher.lessons"],["many","Many side","layers","lesson.teacher, foreign key"],["link","Link table","link","many to many"],["cas","Cascade","warning","what goes along"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The music school", h: "How do objects know each other?", 
      p: ["A music school has teachers, courses and pupils. A teacher gives several courses. Pupils attend several courses, and for each attendance the school notes when it began and what is paid. In the tables these are foreign keys and a table in between. In Python we would like to write `teacher.courses` and `course.teacher`, without a join each time. For that there is `relationship`. It turns numbers in columns into objects and lists.",
          "The school also has two bad memories. Once a teacher was deleted, and with them all courses, including the payments. Another time a course was taken out of a list, and it remained in the table without a teacher, invisible in every list. Both were done by the same small word, `cascade`, once too much and once too little. So this lesson shows how to map each kind of relation, and then, with great care, what happens on deleting."],
      c: ["key","The foreign key joins rows. `relationship` joins objects. You need both."], on: ["one"], o: {"mem":{"l":"The music school","c":["course.teacher_id = 3","relationship","course.teacher is the teacher object"],"hl":[2]}},
      f: [["one","mem","good","relationship"]], note: "courses: Mapped[list[\"Course\"]] = relationship(back_populates=\"teacher\")", m: ["course.teacher_id = 3","relationship","course.teacher is the teacher object"] },
    { tag: "CONCEPT", n: "One to many", h: "Where does the foreign key stand?", 
      p: ["Always on the side of the many. A course has one teacher, so `Course` gets `teacher_id: Mapped[int] = mapped_column(ForeignKey(\"teacher.id\"))`. After it come the two relationships, one in each class: `teacher: Mapped[\"Teacher\"] = relationship(back_populates=\"courses\")` and `courses: Mapped[list[\"Course\"]] = relationship(back_populates=\"teacher\")`. SQLAlchemy sees from the type whether it is one object or a list. It finds the condition from the foreign key.",
          "`relationship` creates no column and does not appear in the table. So a new relationship needs no migration, but a new foreign key does. If a course may be without a teacher, both must allow it: `Mapped[int | None]` for the key and `Mapped[\"Teacher | None\"]` for the object. And give the foreign key an index, `index=True`. PostgreSQL does not make one by itself, and without it `teacher.courses` reads the whole table of courses."],
      c: ["key","The key stands on the side of the many. Give it an index."], on: ["many"], o: {"mem":{"l":"One to many","c":["Course.teacher_id","ForeignKey(\"teacher.id\")","teacher.courses and course.teacher"],"hl":[2]}},
      f: [["many","mem","good","ForeignKey(\"teacher.id\")"]], note: "teacher_id: Mapped[int] = mapped_column(ForeignKey(\"teacher.id\"), index=True)", m: ["Course.teacher_id","ForeignKey(\"teacher.id\")","teacher.courses and course.teacher"] },
    { tag: "CONCEPT", n: "Both sides", h: "What does back_populates do?", 
      p: ["`teacher.courses.append(course)` sets `course.teacher` in the same moment, still before any SQL. In the other direction `course.teacher = teacher` puts the course into the list. The two names refer to each other, and that is what `back_populates` declares. Without it there are two relationships that know nothing about each other. You append to the list, `course.teacher` remains `None`, and SQLAlchemy warns that relationships “overlap”, since both write the same column.",
          "Work with objects, not with numbers. `Course(title=\"Piano\", teacher=ann)` works even if Ann has no key yet, because the flush takes care of the order. If you set `course.teacher_id = 3` instead, the column is changed, but `course.teacher` remains the old one until the object is loaded again. Both ways are allowed. But do not mix them for the same object in the same function. In old code you see `backref=\"…\"`, which makes the second side by itself, invisible to type checkers."],
      c: ["key","`back_populates` on both sides keeps list and object in step, before any SQL."], on: ["one"], o: {"mem":{"l":"Both sides","c":["ann.courses.append(piano)","back_populates","piano.teacher is ann"],"hl":[2]}},
      f: [["one","mem","good","back_populates"]], note: "session.add(Teacher(name=\"Ann\", courses=[Course(title=\"Piano\")]))", m: ["ann.courses.append(piano)","back_populates","piano.teacher is ann"] },
    { tag: "CONCEPT", n: "One to one", h: "How do you prevent a list?", 
      p: ["A teacher has exactly one contract. That is one to many with a rule: the foreign key is unique. `teacher_id: Mapped[int] = mapped_column(ForeignKey(\"teacher.id\"), unique=True)` in `Contract`, and `contract: Mapped[\"Contract | None\"] = relationship(back_populates=\"teacher\")` in `Teacher`. Since the type is not a list, SQLAlchemy gives one object. Without `unique` the database would allow two contracts, and the ORM would take one of them with a warning.",
          "On which side does the key go? On the side that cannot exist without the other. A teacher without a contract is possible, a contract without a teacher is not. Often you should ask first whether two tables are needed at all. One to one is right if the second part is rare, large, or seen by few people, for example bank data. If it is always needed together, put the columns into the same table and save yourself the join."],
      c: ["key","One to one = foreign key with `unique=True`, and no list in the type."], on: ["one"], o: {"mem":{"l":"One to one","c":["contract: Mapped[\"Contract or None\"]","unique foreign key","one object, not a list"],"hl":[2]}},
      f: [["one","mem","good","unique foreign key"]], note: "teacher_id: Mapped[int] = mapped_column(ForeignKey(\"teacher.id\"), unique=True)", m: ["contract: Mapped[\"Contract or None\"]","unique foreign key","one object, not a list"] },
    { tag: "CONCEPT", n: "Many to many", h: "When is secondary enough?", 
      p: ["A course needs several instruments, and each instrument is used in several courses. In between lies a table with two foreign keys, which together form the key. If this table knows nothing else, you never see it in Python. You define it with Core, `Table(\"course_instrument\", Base.metadata, Column(\"course_id\", ForeignKey(\"course.id\"), primary_key=True), ...)`, and write `instruments: Mapped[list[\"Instrument\"]] = relationship(secondary=course_instrument)`.",
          "`course.instruments.append(piano)` writes a row into the table in between, and `remove` deletes it. The instrument itself stays. For the other direction add `back_populates` with the same `secondary` there. The two keys as the common primary key prevent a double entry. A `set` often fits better than a list: `Mapped[set[\"Instrument\"]]`. This form is comfortable, but it ends as soon as somebody asks “since when?”. For then the table in between has a column of its own."],
      c: ["key","Two keys and nothing else: `secondary`. The link table stays invisible."], on: ["link"], o: {"mem":{"l":"Many to many","c":["course.instruments.append(piano)","secondary table","a row (course 1, instrument 4)"],"hl":[2]}},
      f: [["link","mem","good","secondary table"]], note: "instruments: Mapped[set[\"Instrument\"]] = relationship(secondary=course_instrument)", m: ["course.instruments.append(piano)","secondary table","a row (course 1, instrument 4)"] },
    { tag: "SOLUTION", n: "Association object", h: "What if the link itself has data?", 
      p: ["Pupils attend courses, and we want to know since when and how much was paid. The link has become a thing of its own, so it gets a class: `Enrollment` with `pupil_id`, `course_id`, `since`, `paid`. The pupil then has `enrollments`, and so does the course. You write `Enrollment(pupil=ben, course=piano, paid=40)`. It is simply one to many, twice. In practice most many-to-many relations end here sooner or later, so begin with a class if you are in doubt.",
          "Often you still want to write `pupil.courses`. That is what the proxy is for: `courses: AssociationProxy[list[\"Course\"]] = association_proxy(\"enrollments\", \"course\")`. It goes through the enrollments and takes the course from each. With a `creator` you can even append. What you should not do: map the same table a second time with `secondary` for writing. Two relationships write the same rows then, and one of them does not know what the other has done. If you must, give it `viewonly=True`."],
      c: ["key","The link has a date or a price: give it a class. This is the normal case."], on: ["link"], o: {"mem":{"l":"Association object","c":["Enrollment(pupil=ben, course=piano, paid=40)","association object","one row with data"],"hl":[2]}},
      f: [["link","mem","good","association object"]], note: "courses: AssociationProxy[list[\"Course\"]] = association_proxy(\"enrollments\", \"course\")", m: ["Enrollment(pupil=ben, course=piano, paid=40)","association object","one row with data"] },
    { tag: "PROBLEM", n: "Deleting without a cascade", h: "What happens to the courses if the teacher goes?", 
      p: ["`session.delete(ann)`. Without further settings SQLAlchemy loads her courses and sets `teacher_id = NULL` in each. If the column allows this, the courses stay behind without a teacher, and nobody notices. If it is `NOT NULL`, you get an `IntegrityError`: “NOT NULL constraint failed: course.teacher_id”. The message points to the course although you wanted to delete the teacher. Many then look for a cascade in order to get rid of the error.",
          "Stop here and ask first. What **should** happen? There are three honest answers. The parts belong to the whole and go with it: an order and its lines. The parts live on: a course gets a new teacher. Or it must not be deleted: a teacher with paid courses. For the third case the error is exactly right, and what you need is a friendly check before it, or a column `left_at` instead of deleting. The cascade is only the answer to the first case."],
      c: ["warn","The error on deleting is often correct. First decide what should happen, then choose the cascade."], bad: ["cas"], o: {"mem":{"l":"Deleting without a cascade","c":["session.delete(ann)","no cascade, NOT NULL","IntegrityError on course.teacher_id"],"hl":[2]}},
      f: [["cas","mem","bad","no cascade, NOT NULL"]], note: "# goes along?  lives on?  forbidden?", m: ["session.delete(ann)","no cascade, NOT NULL","IntegrityError on course.teacher_id"] },
    { tag: "CONCEPT", n: "delete and delete-orphan", h: "What belongs to the whole?", 
      p: ["`cascade=\"all, delete-orphan\"` stands on the side of the one, that is with the list. `delete` means: if the parent is deleted, so are the children. `delete-orphan` means: if a child is taken out of the list, it is deleted as well. `order.lines.remove(line)` then removes the row, instead of setting its key to `NULL`. That is what you want for true parts, which have no meaning on their own. `order.lines = new_lines` also replaces the old ones completely.",
          "The default is `save-update, merge`: whoever hangs on a saved object is saved too. `all` contains these two and `delete`, but **not** `delete-orphan`, so you write both. Never put a cascade with `delete` on the side of the many: `course.teacher` with `cascade=\"all\"` would delete the teacher together with a course, and with them all other courses. And on many to many it would delete the instrument that other courses still use."],
      c: ["warn","`delete` belongs only on the side of the whole, never on the reference back to it."], on: ["cas"], o: {"mem":{"l":"delete and delete-orphan","c":["order.lines.remove(line)","delete-orphan","DELETE FROM line WHERE id = 5"],"hl":[2]}},
      f: [["cas","mem","good","delete-orphan"]], note: "lines: Mapped[list[\"Line\"]] = relationship(back_populates=\"order\", cascade=\"all, delete-orphan\")", m: ["order.lines.remove(line)","delete-orphan","DELETE FROM line WHERE id = 5"] },
    { tag: "CONCEPT", n: "The database deletes", h: "Who does the work with 50,000 children?", 
      p: ["The cascade of the ORM first loads all children and then sends a `DELETE` for them. With 50,000 rows this takes a long time and much memory. The database can do it by itself: `ForeignKey(\"order.id\", ondelete=\"CASCADE\")`. Then say `passive_deletes=True` in the relationship, so that SQLAlchemy does not load the children first but relies on the database. Then a single `DELETE` for the parent is enough. This rule also holds for deletions that do not come from your program.",
          "Keep the two apart. `cascade=` is a rule of the ORM and works only with `session.delete` and on objects. `ondelete=` is a rule in the table and works for everybody, also for `session.execute(delete(Order).where(...))`, which does not know the ORM cascade at all. `ondelete=\"SET NULL\"` and `\"RESTRICT\"` are the other answers from before. And in SQLite foreign keys have to be switched on for each connection, or `ondelete` does nothing."],
      c: ["warn","`delete(Order)` as a statement ignores the ORM cascade. Only `ondelete` in the table helps there."], on: ["cas"], o: {"mem":{"l":"The database deletes","c":["session.delete(order), 50,000 lines","ondelete + passive_deletes","one DELETE"],"hl":[2]}},
      f: [["cas","mem","good","ondelete + passive_deletes"]], note: "relationship(cascade=\"all, delete-orphan\", passive_deletes=True)", m: ["session.delete(order), 50,000 lines","ondelete + passive_deletes","one DELETE"] },
    { tag: "CONCEPT", n: "Trees", h: "Can a table point to itself?", 
      p: ["Categories with subcategories, or an employee with a boss: the foreign key points to the same table. `parent_id: Mapped[int | None] = mapped_column(ForeignKey(\"category.id\"))`. SQLAlchemy cannot see which direction is meant, so you mark the side of the one with `remote_side`: `parent: Mapped[\"Category | None\"] = relationship(back_populates=\"children\", remote_side=[id])`. The list `children` needs nothing further. The root has no parent, so the key may be empty.",
          "Going down through a tree with `node.children` in a loop sends one query per node. For a whole branch, a recursive query is better: `select(...).cte(recursive=True)`. It is shown in the lesson on queries. Nobody prevents a circle either: A below B, and B below A. The foreign key allows this, and your loop never ends. So check when moving a node that the new parent does not lie below it."],
      c: ["key","A key to the same table, and `remote_side=[id]` on the side of `parent`."], on: ["many"], o: {"mem":{"l":"Trees","c":["Category(\"Wind\").children","the same table","[Flute, Trumpet]"],"hl":[2]}},
      f: [["many","mem","good","the same table"]], note: "parent: Mapped[\"Category | None\"] = relationship(back_populates=\"children\", remote_side=[id])", m: ["Category(\"Wind\").children","the same table","[Flute, Trumpet]"] },
    { tag: "PROBLEM", n: "Two ways to the same table", h: "Who is the teacher, who the stand-in?", 
      p: ["A course has a `teacher_id` and a `standin_id`, both pointing to `teacher`. Now SQLAlchemy says `AmbiguousForeignKeysError`: “Could not determine join condition … there are multiple foreign key paths”. It wants to know which one is meant. Answer with `foreign_keys`: `teacher = relationship(foreign_keys=[teacher_id])` and `standin = relationship(foreign_keys=[standin_id])`. For the lists on the other side the same key is named, as a text: `foreign_keys=\"Course.teacher_id\"`.",
          "For stranger conditions there is `primaryjoin`, for example “only the active courses”: `relationship(primaryjoin=\"and_(Teacher.id == Course.teacher_id, Course.active)\", viewonly=True)`. Give it `viewonly=True`, since otherwise it would also try to write. Such special lists are tempting, but each one is one more name that has to be explained. Often a normal query in a function with a good name is clearer than a fourth relationship."],
      c: ["key","Two keys to one table: `foreign_keys` says which one. Filtered lists only with `viewonly=True`."], bad: ["link"], o: {"mem":{"l":"Two ways to the same table","c":["teacher_id and standin_id","relationship without details","AmbiguousForeignKeysError"],"hl":[2]}},
      f: [["link","mem","bad","relationship without details"]], note: "standin: Mapped[\"Teacher | None\"] = relationship(foreign_keys=[standin_id])", m: ["teacher_id and standin_id","relationship without details","AmbiguousForeignKeysError"] },
    { tag: "PROBLEM", n: "Very large lists", h: "What does account.bookings.append cost?", 
      p: ["`account.bookings.append(Booking(...))` looks harmless. But the first access to `account.bookings` loads the list, all 800,000 entries, only to append one. The same happens with `len(account.bookings)`. A relationship as a list is meant for a manageable number: the lines of an order, the courses of a teacher. For bookings, measurements or log entries it is not. Simply write `Booking(account=account, ...)` and `session.add`, or do without the list completely.",
          "If you want to keep the name, there is the write-only form: `bookings: WriteOnlyMapped[\"Booking\"] = relationship()`. Then you may `add` and `remove`, but not go through it. For reading, `account.bookings.select()` gives a statement that you extend with `where` and `limit` and execute as usual. That way nobody can load everything by accident. In old code you see `lazy=\"dynamic\"`, which had the same aim but does not fit asyncio."],
      c: ["warn","A list relationship loads everything. For large amounts take `WriteOnlyMapped`, or no list at all."], bad: ["one"], o: {"mem":{"l":"Very large lists","c":["account.bookings.append(b)","normal list","SELECT of 800,000 rows first"],"hl":[2]}},
      f: [["one","mem","bad","normal list"]], note: "session.scalars(account.bookings.select().order_by(Booking.id.desc()).limit(20))", m: ["account.bookings.append(b)","normal list","SELECT of 800,000 rows first"] },
    { tag: "CASE", n: "Moving and replacing", h: "How does a course change its teacher?", 
      p: ["With `course.teacher = bob` the course moves: it disappears from `ann.courses` and appears in `bob.courses`, and the flush sends one `UPDATE`. With `delete-orphan` this works as well, because the course has a new parent before the flush. But `ann.courses.remove(course)`, then a query, then `bob.courses.append(course)` is a trap: the query triggers the autoflush, the course is an orphan at this moment, and it is deleted. So set the new parent in one step.",
          "Replacing a whole list deserves attention, too. `order.lines = [Line(...), ...]` with `delete-orphan` deletes all old rows and inserts new ones, even if only one number has changed. That is short, but keys change, and with a unique rule the inserts come before the deletes. For forms it is better to compare: change what is there, append what is new, remove what is missing. It is ten lines more, and history and keys remain."],
      c: ["warn","Do not remove first and append later. Set the new parent in one step."], on: ["many"], o: {"mem":{"l":"Moving and replacing","c":["course.teacher = bob","back_populates","out of ann.courses, into bob.courses"],"hl":[2]}},
      f: [["many","mem","good","back_populates"]], note: "course.teacher = bob   # one UPDATE, both lists are right", m: ["course.teacher = bob","back_populates","out of ann.courses, into bob.courses"] },
    { tag: "THEORY", n: "How much of it?", h: "Does every foreign key need a relationship?", 
      p: ["No. A foreign key belongs to every reference, since it protects the data. A relationship is a convenience for the program. Map the directions that you really use. A teacher has courses, fine. But does a country need a list of its two million customers? Each list invites somebody to load it. And each relationship can send hidden queries, as the next lesson shows. A class with fifteen of them can no longer be understood by looking at it.",
          "A helpful question comes from the design of larger systems: what is changed and saved together? An order with its lines is a unit, so a list with `all, delete-orphan`. The customer is another unit, so a reference from the order to the customer is enough, with no list in the opposite direction. Between units you load on purpose, by a query with a name. This keeps cascades short, and nobody deletes half of the database with a single line."],
      c: ["key","Lists and cascades inside a unit, only references between units."], on: ["one"], o: {"mem":{"l":"How much of it?","c":["order and lines / order and customer","saved together?","list with cascade / reference only"],"hl":[2]}},
      f: [["one","mem","good","saved together?"]], note: "# Order.lines: cascade;  Order.customer: reference;  Customer.orders: usually not", m: ["order and lines / order and customer","saved together?","list with cascade / reference only"] },
    { tag: "RECAP", n: "The school is in order", h: "What do we keep?", 
      p: ["The teacher has a list of courses without a delete cascade. If somebody wants to delete a teacher with courses, there is a clear message. Enrollments are a class with a date and an amount, and they go with the course only if nothing has been paid, which a function checks. Instruments hang on `secondary`. The table of bookings has no list at all. And every foreign key has an index and a decision about `ondelete` that somebody has thought about.",
          "In interviews three questions come again and again. The difference between `cascade` and `ondelete`: the ORM or the database. The difference between `delete` and `delete-orphan`: the parent goes, or the child is taken out. And `secondary` or a class: does the link have data of its own? If you then add that the default sets the key to `NULL`, and why that is seldom what one wants, you have shown that you have really worked with it."],
      c: ["key","First decide: goes along, lives on, or forbidden. Then write the cascade."], on: ["cas"], o: {"mem":{"l":"The school is in order","c":["parent deleted","which rule?","child deleted, set to NULL, or refused"],"hl":[2]}},
      f: [["cas","mem","good","which rule?"]], note: "cascade=\"all, delete-orphan\" + ondelete=\"CASCADE\" + passive_deletes=True", m: ["parent deleted","which rule?","child deleted, set to NULL, or refused"],
      table: [["Relation","Mapping"],["one to many","foreign key on the many side, `back_populates`"],["one to one","foreign key with `unique=True`"],["many to many, plain","`secondary=table`"],["many to many with data","a class of its own"],["tree","`remote_side=[id]`"],["very many","`WriteOnlyMapped`"]] },
  ],
  code: { title: 'PYTHON', name: "school.py", lib: "SQLAlchemy 2", src: `from datetime import date
from sqlalchemy import Column, ForeignKey, Table, create_engine, func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.associationproxy import AssociationProxy, association_proxy
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column, relationship

class Base(DeclarativeBase):
    def __repr__(self):
        return getattr(self, "name", None) or type(self).__name__

course_instrument = Table("course_instrument", Base.metadata,      # nothing but two keys
    Column("course_id", ForeignKey("course.id"), primary_key=True),
    Column("instrument_id", ForeignKey("instrument.id"), primary_key=True))

class Teacher(Base):
    __tablename__ = "teacher"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]
    courses: Mapped[list["Course"]] = relationship(back_populates="teacher", order_by="Course.name")

class Instrument(Base):
    __tablename__ = "instrument"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]

class Course(Base):
    __tablename__ = "course"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]
    teacher_id: Mapped[int] = mapped_column(ForeignKey("teacher.id"), index=True)
    teacher: Mapped["Teacher"] = relationship(back_populates="courses")
    instruments: Mapped[set["Instrument"]] = relationship(secondary=course_instrument)
    enrollments: Mapped[list["Enrollment"]] = relationship(back_populates="course", cascade="all, delete-orphan")

class Pupil(Base):
    __tablename__ = "pupil"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]
    enrollments: Mapped[list["Enrollment"]] = relationship(back_populates="pupil", cascade="all, delete-orphan")
    courses: AssociationProxy[list["Course"]] = association_proxy("enrollments", "course")

class Enrollment(Base):                                            # the link has data of its own
    __tablename__ = "enrollment"
    pupil_id: Mapped[int] = mapped_column(ForeignKey("pupil.id"), primary_key=True)
    course_id: Mapped[int] = mapped_column(ForeignKey("course.id"), primary_key=True)
    since: Mapped[date]
    paid: Mapped[int] = mapped_column(default=0)
    pupil: Mapped["Pupil"] = relationship(back_populates="enrollments")
    course: Mapped["Course"] = relationship(back_populates="enrollments")

engine = create_engine("sqlite://")
Base.metadata.create_all(engine)
with Session(engine) as session:
    def count(cls):
        return session.scalar(select(func.count()).select_from(cls))

    ann, bob = Teacher(name="Ann"), Teacher(name="Bob")
    piano, violin = Course(name="Piano", teacher=ann), Course(name="Violin")
    ann.courses.append(violin)
    print("before any SQL:", ann.courses, violin.teacher, violin.teacher_id)
    piano.instruments |= {Instrument(name="Grand piano"), Instrument(name="Metronome")}
    ben = Pupil(name="Ben")
    for course in (piano, violin):
        Enrollment(pupil=ben, course=course, since=date(2026, 9, 1), paid=40)
    session.add_all([ann, bob, ben])                               # everything that hangs on them goes along
    session.commit()
    print("after the commit:", violin.teacher_id, ben.courses, count(Enrollment), "enrollments")

    violin.teacher = bob                                           # one step: both lists are right
    print("moved:", ann.courses, bob.courses)
    session.commit()

    ben.enrollments.remove(ben.enrollments[0])                     # delete-orphan
    piano.instruments.clear()                                      # only the links go
    session.commit()
    print("removed:", count(Enrollment), "enrollment,", count(Instrument), "instruments,", session.scalar(select(func.count()).select_from(course_instrument)), "links")

    try:
        session.delete(ann)
        session.commit()
    except IntegrityError as e:
        session.rollback()
        print("teacher with courses:", e.orig)
    session.delete(violin)
    session.commit()
    print("course deleted:", count(Enrollment), "enrollments,", count(Pupil), "pupil,", count(Teacher), "teachers")`, out: `before any SQL: [Piano, Violin] Ann None
after the commit: 1 [Piano, Violin] 2 enrollments
moved: [Piano] [Violin]
removed: 1 enrollment, 2 instruments, 0 links
teacher with courses: NOT NULL constraint failed: course.teacher_id
course deleted: 0 enrollments, 1 pupil, 2 teachers
` },
  codes: [{ title: 'PYTHON', name: "who_deletes.py", lib: "SQLAlchemy 2", src: `from sqlalchemy import ForeignKey, create_engine, delete, event, func, select
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, WriteOnlyMapped, mapped_column, relationship

class Base(DeclarativeBase):
    pass

class Order(Base):
    __tablename__ = "orders"
    id: Mapped[int] = mapped_column(primary_key=True)
    lines: Mapped[list["Line"]] = relationship(cascade="all, delete-orphan", passive_deletes=True)
    notes: Mapped[list["Note"]] = relationship(cascade="all, delete-orphan")
    events: WriteOnlyMapped["Event"] = relationship(cascade="all, delete-orphan", passive_deletes=True, order_by="Event.id")

class Line(Base):
    __tablename__ = "line"
    id: Mapped[int] = mapped_column(primary_key=True)
    order_id: Mapped[int] = mapped_column(ForeignKey("orders.id", ondelete="CASCADE"), index=True)

class Note(Base):
    __tablename__ = "note"
    id: Mapped[int] = mapped_column(primary_key=True)
    order_id: Mapped[int] = mapped_column(ForeignKey("orders.id"), index=True)

class Event(Base):
    __tablename__ = "event"
    id: Mapped[int] = mapped_column(primary_key=True)
    order_id: Mapped[int] = mapped_column(ForeignKey("orders.id", ondelete="CASCADE"), index=True)

class Category(Base):                                    # a tree in one table
    __tablename__ = "category"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]
    parent_id: Mapped[int | None] = mapped_column(ForeignKey("category.id"))
    parent: Mapped["Category | None"] = relationship(back_populates="children", remote_side=[id])
    children: Mapped[list["Category"]] = relationship(back_populates="parent")

engine = create_engine("sqlite://")
event.listen(engine, "connect", lambda dbapi, record: dbapi.execute("PRAGMA foreign_keys = ON"))
Base.metadata.create_all(engine)
sent = []
event.listen(engine, "before_cursor_execute", lambda c, cur, sql, *rest: sent.append(" ".join(sql.split()[:3])))

with Session(engine) as session:
    order = Order(lines=[Line() for _ in range(1000)], notes=[Note()])
    session.add(order)
    session.flush()
    order.events.add_all([Event() for _ in range(5)])
    session.commit()
    sent.clear()
    print("last events:", len(session.scalars(order.events.select().limit(2)).all()), "of 5 loaded")
    session.commit(); order.id; sent.clear()
    session.delete(order)
    session.commit()
    print(*sent, sep=" | ")                              # notes are loaded, lines and events are not
    print("left:", [session.scalar(select(func.count()).select_from(t)) for t in (Line, Note, Event)])

    wind = Category(name="Wind", children=[Category(name="Flute"), Category(name="Trumpet")])
    session.add(wind)
    session.commit()
    print(wind.children[0].parent is wind, [c.name for c in wind.children], wind.parent)

    session.add(Order(notes=[Note()]))
    session.commit()
    try:
        session.execute(delete(Order))                   # a statement does not know the ORM cascade
    except Exception as e:
        print(type(e).__name__ + ":", e.orig)`, out: `last events: 2 of 5 loaded
SELECT note.id AS | DELETE FROM note | DELETE FROM orders
left: [0, 0, 0]
True ['Flute', 'Trumpet'] None
IntegrityError: FOREIGN KEY constraint failed
` }],
  quiz: [["A teacher has courses, `course.teacher_id` is NOT NULL, and the relationship has no cascade setting. What does `session.delete(teacher)` do?",["It deletes the courses as well","It fails: the ORM tries to set `teacher_id` to NULL","It deletes only the teacher"],1,"The default for a deleted parent is setting the foreign key to NULL."],["What does `delete-orphan` add to `delete`?",["The child is deleted, too, when it is taken out of the list","The parent is deleted when the list is empty","The database does the deleting"],0,"So it fits true parts such as the lines of an order."],["Pupils attend courses, and the date of the start has to be stored. How do you map it?",["`secondary` with a table of two keys","A class `Enrollment` with two foreign keys and a date","A JSON column in `Pupil`"],1,"A link with data of its own is a thing of its own."]],
  cheat: ["Foreign key on the many side, `index=True`; `back_populates` on both sides.","One to one: `unique=True` on the key, no list in the type.","Plain link: `secondary=table`; link with data: a class, plus `association_proxy`.","Default on deleting the parent: the key becomes NULL.","True parts: `cascade=\"all, delete-orphan\"` on the side of the list.","`ondelete=\"CASCADE\"` + `passive_deletes=True`: the database deletes.","Tree: `remote_side=[id]`; two keys: `foreign_keys=[…]`.","Huge lists: `WriteOnlyMapped`, or no list."],
}),
/* == end orm-relationships == */
/* == loading-strategies == */
'loading-strategies': lesson({
  min: 32,
  learn: ["Recognise N+1 in a log and in code","Choose between selectin and joined loading","Forbid hidden queries with raiseload","Load only a part of a relationship","Leave large columns out","Protect the number of queries with a test"],
  met: ["Input", "Operation", "Result"],
  boxes: [["code","Your loop","code","article.author.name"],["load","Loader","layers","lazy, selectin, joined"],["net","Round trips","route","each costs time"],["db","Database","db","rows"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The slow front page", h: "Why does a page with 50 articles take two seconds?", 
      p: ["A news site shows its 50 latest articles, each with the name of the author and the number of comments. On the computer of the developer it takes 40 milliseconds. In production it takes two seconds, although the database is bored. The log solves the riddle: 101 queries for one page. One for the articles, 50 for the authors, 50 for the comments. Each is quick, but each travels through the network and back, 20 milliseconds in this case.",
          "This is the N+1 problem, the most frequent reason for slow programs with an ORM. It is easily made, because the code looks innocent: `{{ article.author.name }}` in a template. And it is easily overlooked, because with SQLite on your own computer the way is so short. This lesson shows how it comes about, which ways of loading there are, and, most important, how you make sure that it does not come back unnoticed."],
      c: ["warn","1 query for the list and N for the parts. Not the database is slow, but the travelling."], bad: ["net"], o: {"mem":{"l":"The slow front page","c":["50 articles","article.author, article.comments","101 queries"],"hl":[2]}},
      f: [["net","mem","bad","article.author, article.comments"]], note: "for a in articles: print(a.author.name, len(a.comments))", m: ["50 articles","article.author, article.comments","101 queries"] },
    { tag: "THEORY", n: "Lazy loading", h: "What happens on article.author?", 
      p: ["A relationship is loaded when you touch it for the first time. This is called lazy, and it is the default. `article.author` looks in the object, finds nothing, and asks the session: `SELECT … FROM author WHERE id = 7`. After it the value is there, and the second access costs nothing. For a single article this is ideal, since only what is needed gets loaded. In a loop over many it becomes one query per round.",
          "A small consolation: with a reference to one object, the session looks into the identity map first. If ten articles have the same author, only one query is sent for them. So the damage is N queries for N **different** authors. With lists, such as `comments`, there is no such help, and each article asks for its own. And if the session is closed, lazy loading cannot work at all: then you get the `DetachedInstanceError` from the lesson on the session."],
      c: ["key","Lazy means: load on first access. Good for one object, bad in a loop."], on: ["load"], o: {"mem":{"l":"Lazy loading","c":["article.author","not loaded yet","SELECT … WHERE author.id = 7"],"hl":[2]}},
      f: [["load","mem","good","not loaded yet"]], note: "relationship()   # lazy=\"select\" is the default", m: ["article.author","not loaded yet","SELECT … WHERE author.id = 7"] },
    { tag: "SOLUTION", n: "selectinload", h: "How do you load all comments with one query?", 
      p: ["`select(Article).options(selectinload(Article.comments))`. First the articles are loaded. Then a second query follows: `SELECT … FROM comment WHERE article_id IN (1, 2, 3, …)` with all the keys. SQLAlchemy distributes the comments among the articles, and the loop sends nothing more. 51 queries have become two, no matter how many articles there are. With more than 500 keys it makes several portions, which hardly matters.",
          "This is the best choice for lists, and a good one for everything else. The first query remains as it is, so `limit`, `order_by` and conditions work without surprises. No row comes twice. The options may be chained along a path: `selectinload(Article.comments).selectinload(Comment.author)` loads the authors of the comments as well, with a third query. One query per level, not one per object, that is the rule to remember."],
      c: ["key","`selectinload`: one more query per level, with `IN`. The first choice for lists."], on: ["load"], o: {"mem":{"l":"selectinload","c":["50 articles + comments","selectinload","2 queries instead of 51"],"hl":[2]}},
      f: [["load","mem","good","selectinload"]], note: "select(Article).options(selectinload(Article.comments).selectinload(Comment.author))", m: ["50 articles + comments","selectinload","2 queries instead of 51"] },
    { tag: "CONCEPT", n: "joinedload", h: "When is a join better?", 
      p: ["`joinedload(Article.author)` fetches the author in the same query, with a `LEFT OUTER JOIN`. For a reference to one object this is ideal: there is exactly one author per article, so the number of rows stays the same, and there is only a single trip. If the reference must not be empty, `innerjoin=True` makes a normal join, which the database can plan more freely. The join is anonymous, so you cannot use it in `where`. It only serves for loading.",
          "With a list the picture changes. An article with 300 comments then comes 300 times, each time with its whole text. SQLAlchemy sorts that out again, but the rows have travelled. That is why 2.0 demands `.unique()` before the result, so that you notice. With two lists it is worse: 300 comments and 10 tags give 3,000 rows for one article. So joined for “one”, selectin for “many”. This rule fits in nearly all cases."],
      c: ["warn","`joinedload` for a list multiplies the rows. With two lists they are multiplied by each other."], on: ["load"], o: {"mem":{"l":"joinedload","c":["1 article, 300 comments, 10 tags","two joinedloads","3,000 rows"],"hl":[2]}},
      f: [["load","mem","good","two joinedloads"]], note: "select(Article).options(joinedload(Article.author), selectinload(Article.comments))", m: ["1 article, 300 comments, 10 tags","two joinedloads","3,000 rows"] },
    { tag: "CASE", n: "In numbers", h: "What does the front page cost with each way?", 
      p: ["With 20 milliseconds per trip: lazy needs 101 trips, so two seconds. With `joinedload` for the author and `selectinload` for the comments it is two trips, 40 milliseconds. If you load everything with joins, it is a single trip, but 50 articles with 40 comments each are 2,000 rows, each with the full text of the article. That can be slower than two trips. What counts is not the number of queries alone, but trips **and** amount of data.",
          "And one question should come first: do we need the comments at all? The page only shows their **number**. For this a query with `count` and `group_by` is right, or a column that is kept up to date. Loading 2,000 comments to call `len` is the wrong work, even if it is done with two queries. So before you choose a way of loading, look at what the page really shows. The quickest row is the one that is not loaded."],
      c: ["key","Trips times distance plus amount of data. And only load what is shown."], on: ["net"], o: {"mem":{"l":"In numbers","c":["50 × 40 comments","len(article.comments)","better: count(*) … GROUP BY"],"hl":[2]}},
      f: [["net","mem","good","len(article.comments)"]], note: "select(Article, func.count(Comment.id)).outerjoin(Article.comments).group_by(Article.id)", m: ["50 × 40 comments","len(article.comments)","better: count(*) … GROUP BY"] },
    { tag: "SOLUTION", n: "raiseload", h: "How do you forbid hidden queries?", 
      p: ["`select(Article).options(joinedload(Article.author), raiseload(\"*\"))`: what is not named explicitly may not be loaded. An access to `article.comments` then raises an `InvalidRequestError` instead of silently sending a query. That sounds strict, and it is a relief. The error shows up while writing, in the first test, at the line that causes it. Without it, it shows up after months, as a slow page that nobody can explain.",
          "You can set this as the default in the mapping, too: `relationship(lazy=\"raise\")`. Then each query has to say what it needs. For new projects many teams do this, and for asyncio it is practically necessary, since lazy loading does not work there anyway. `lazy=\"raise_on_sql\"` is a milder form. It allows what is already in the identity map and only refuses if a query would really be needed. For old code start with the queries of the slowest pages."],
      c: ["key","Better an error while writing than a hundred queries in production."], bad: ["load"], o: {"mem":{"l":"raiseload","c":["article.comments, not named","raiseload(\"*\")","InvalidRequestError at this line"],"hl":[2]}},
      f: [["load","mem","bad","raiseload(\"*\")"]], note: "comments: Mapped[list[\"Comment\"]] = relationship(lazy=\"raise\")", m: ["article.comments, not named","raiseload(\"*\")","InvalidRequestError at this line"] },
    { tag: "CONCEPT", n: "Where do you set it?", h: "In the mapping or in the query?", 
      p: ["In the mapping, `relationship(lazy=\"selectin\")`, it holds for every query from now on. That is tempting: written once, and N+1 is gone. But then the comments are loaded on every occasion, also when somebody only wants to change the title. And if the comments load their authors in the same way, and these their articles, one `get` pulls half of the database with it. Such chains grow over the years, and nobody dares to remove them.",
          "So decide in the query, since only there it is known what is needed. The mapping keeps the careful default, lazy or raise. An exception are small references that are really always needed, such as the currency of an account, there `lazy=\"joined\"` is all right. So that the options do not stand in thirty places, give them a name: `FOR_LIST = (joinedload(Article.author),)`, or write a function `latest_articles(session)` that contains the whole query."],
      c: ["key","The query knows what is needed, so the options belong there. The mapping stays careful."], on: ["load"], o: {"mem":{"l":"Where do you set it?","c":["lazy=\"selectin\" everywhere","session.get(Article, 1)","six queries for one title"],"hl":[2]}},
      f: [["load","mem","good","session.get(Article, 1)"]], note: "FOR_LIST = (joinedload(Article.author).load_only(Author.name), raiseload(\"*\"))", m: ["lazy=\"selectin\" everywhere","session.get(Article, 1)","six queries for one title"] },
    { tag: "CONCEPT", n: "Only a part", h: "How do you load only the approved comments?", 
      p: ["Conditions can be given to the loader: `selectinload(Article.comments.and_(Comment.approved))`. The list then contains only the approved ones. That is practical, but consider: the list in the object is now incomplete, and the object does not know it. If the same object is used elsewhere in the session, `len(article.comments)` is wrong. So use such lists for showing, not for calculating or changing. With `delete-orphan` and an assignment it would even be dangerous.",
          "The second way is `contains_eager`. If you join yourself in order to filter, `select(Article).join(Article.author).where(Author.country == \"NO\")`, then the author is already in the join. `.options(contains_eager(Article.author))` says: take it from there, do not load it again. That avoids a double join. For a whole program there is `with_loader_criteria`, for example “never deleted rows”. It is powerful, and it is invisible, so write it down where everybody finds it."],
      c: ["warn","A filtered list is incomplete, and the object does not know it. Only for showing."], on: ["load"], o: {"mem":{"l":"Only a part","c":["comments.and_(approved)","selectinload","only 2 of 5 comments in the list"],"hl":[2]}},
      f: [["load","mem","good","selectinload"]], note: "select(Article).join(Article.author).options(contains_eager(Article.author)).where(Author.country == \"NO\")", m: ["comments.and_(approved)","selectinload","only 2 of 5 comments in the list"] },
    { tag: "CONCEPT", n: "Columns", h: "Why load the text for a list of titles?", 
      p: ["An article has a title of 60 characters and a text of 30,000. For the front page only the title is needed. `load_only(Article.title, Article.published)` loads these columns and the key, the rest on access. The other way round, `defer(Article.text)` leaves out one. In the mapping, `mapped_column(deferred=True)` makes this the default for a column, and `undefer(Article.text)` fetches it where it is needed. But here the same trap waits: a loop over `article.text` then sends one query per article.",
          "Against that, `load_only(..., raiseload=True)` helps. If you only want to show something, do not load objects at all: `select(Article.id, Article.title)` gives rows, without identity map, without tracking changes. That is noticeably quicker with thousands of rows, and nothing can be loaded by accident. For everything that is only read, lists, exports, reports, this is often the best way, and it is surprisingly often forgotten."],
      c: ["key","For showing, select columns instead of objects. Then nothing can be loaded later."], on: ["db"], o: {"mem":{"l":"Columns","c":["select(Article) / select(Article.id, Article.title)","50 rows","1.5 MB / 4 KB"],"hl":[2]}},
      f: [["db","mem","good","50 rows"]], note: "select(Article).options(load_only(Article.title, raiseload=True))", m: ["select(Article) / select(Article.id, Article.title)","50 rows","1.5 MB / 4 KB"] },
    { tag: "PROBLEM", n: "limit and lists", h: "Why does the page show only three articles?", 
      p: ["You want ten articles with their comments and write your own join: `select(Article).join(Article.comments).limit(10)`. The join makes one row per comment. If the first article has eight comments, then ten rows are only two or three articles. The `limit` counts rows, not articles. With `selectinload` this cannot happen, for the first query only knows articles. `joinedload` is careful too: SQLAlchemy puts the `limit` into a subquery and joins outside.",
          "Your own join is right if you want to **filter**, “articles with a comment by Ann”. But then use `.where(Article.comments.any(Comment.author == \"Ann\"))`, which becomes an `EXISTS` and doubles nothing. Or `.distinct()`, which is more work for the database. The rule: a join to a list changes the number of rows. If you only want to know whether something exists, ask with `any`. If you want to load it, take a loader. If you want to count, `group_by`."],
      c: ["warn","`limit` counts rows. A join to a list turns ten articles into three."], bad: ["db"], o: {"mem":{"l":"limit and lists","c":["join(comments).limit(10)","8 comments per article","2 articles"],"hl":[2]}},
      f: [["db","mem","bad","8 comments per article"]], note: "select(Article).where(Article.comments.any(Comment.author == \"Ann\")).limit(10)", m: ["join(comments).limit(10)","8 comments per article","2 articles"] },
    { tag: "CASE", n: "Hidden places", h: "Where does N+1 hide?", 
      p: ["Rarely in a loop that you see. Often in the template, far away from the query. In a `__repr__` that prints `self.author.name`, so that every log line sends a query. In a property such as `article.is_popular`, which counts the comments. In a Pydantic schema with a nested list, which touches every attribute while it is being built. And in a helper function called per article which does `session.get` for the category.",
          "The last kind has nothing to do with relationships, and no loader helps. There you collect the keys first and load all of them with one query: `select(Category).where(Category.id.in_(ids))`, then a dictionary. In GraphQL this pattern is called a data loader. In a review, ask of each attribute with a dot in a loop: where does it come from? And of each function that takes an id and a session: is it called in a loop? These two questions find most of it."],
      c: ["warn","Templates, `__repr__`, properties, schemas, helpers with an id: look there."], bad: ["code"], o: {"mem":{"l":"Hidden places","c":["for a in articles: category_of(a.category_id)","one get each","collect ids, one query with IN"],"hl":[2]}},
      f: [["code","mem","bad","one get each"]], note: "by_id = {c.id: c for c in session.scalars(select(Category).where(Category.id.in_(ids)))}", m: ["for a in articles: category_of(a.category_id)","one get each","collect ids, one query with IN"] },
    { tag: "SOLUTION", n: "Counting in tests", h: "How do you prevent it from coming back?", 
      p: ["A test that only looks at the result does not notice N+1, since the result is right. So count the queries. An event `before_cursor_execute` on the engine collects each statement. A small context manager wraps this: `with count_queries(engine) as sent:`, call the function, `assert len(sent) <= 3`. It is important that the test has several articles with **different** authors and comments. With one article N+1 looks like 1+1.",
          "Better still, run it with 2 and with 20 articles and require the same number. This says exactly what you want: the number of queries must not depend on the number of rows. In production, measure as well: write the number of queries per request into the log or into the traces and set an alarm for more than 30. Tools such as the Django debug toolbar have shown how helpful a visible number is. What is visible gets repaired."],
      c: ["key","The number of queries must not grow with the number of rows. That can be tested."], on: ["net"], o: {"mem":{"l":"Counting in tests","c":["2 articles, 20 articles","count_queries","3 queries both times"],"hl":[2]}},
      f: [["net","mem","good","count_queries"]], note: "with count_queries(engine) as sent: front_page(session); assert len(sent) <= 3", m: ["2 articles, 20 articles","count_queries","3 queries both times"] },
    { tag: "PROBLEM", n: "After a commit and across sessions", h: "Why is a loaded list loaded again?", 
      p: ["Loading in advance holds for the objects of this query. After a `commit` everything is expired, columns as well as lists, and the next access is lazy again. For a web service `expire_on_commit=False` helps. If the object was in the session before, a loader option does fill in a list that was missing, but does not renew one that is already loaded. For this there is `populate_existing`. And `session.refresh(article, [\"comments\"])` loads a single list anew.",
          "If you already have objects and only notice now that you need the comments, you do not have to go through them one by one: run a query with `selectinload` for the same keys. Because of the identity map you get the same objects, now with their lists. In a cache, for example Redis, do not put mapped objects but plain data. An object from a cache has no session, and each attribute that was not loaded becomes an error at a place where nobody expects it."],
      c: ["key","A loader belongs to one query. After a commit the lists are expired as well."], on: ["load"], o: {"mem":{"l":"After a commit and across sessions","c":["selectinload, then commit","expired","the next access is lazy again"],"hl":[2]}},
      f: [["load","mem","good","expired"]], note: "session.scalars(select(Article).where(Article.id.in_(ids)).options(selectinload(Article.comments))).all()", m: ["selectinload, then commit","expired","the next access is lazy again"] },
    { tag: "RECAP", n: "The page in 40 milliseconds", h: "What do we keep?", 
      p: ["The front page now selects title, date and the name of the author, and a number from `count`. That is one query with 50 small rows. The detail page loads the article with `joinedload` for the author and `selectinload` for comments and their authors: three queries, for five comments or five hundred. The relationships are set to `raise`, so a forgotten option is an error in the test. And two tests hold the number of queries.",
          "In an interview, explain N+1 with a small calculation: trips times distance. Then name the two ways and when each fits: joined for one, selectin for many. Then what most people leave out: that a join on two lists multiplies, that `limit` counts rows, and that one should first ask whether the objects are needed at all. If you then say how you prevent it, with `raiseload` and a test that counts, the subject is dealt with."],
      c: ["key","One: joined. Many: selectin. Only showing: columns. Forgotten: raise."], on: ["load"], o: {"mem":{"l":"The page in 40 milliseconds","c":["what is shown?","choose the way in the query","the number of queries stays the same"],"hl":[2]}},
      f: [["load","mem","good","choose the way in the query"]], note: "options(joinedload(Article.author), selectinload(Article.comments), raiseload(\"*\"))", m: ["what is shown?","choose the way in the query","the number of queries stays the same"],
      table: [["You need","Take"],["one object per row","`joinedload`"],["a list per row","`selectinload`"],["only a number","`count` with `group_by`"],["only to know if there is one","`any(…)`"],["some columns","`select(A.id, A.title)`"],["no surprises","`raiseload(\"*\")`, `lazy=\"raise\"`"]] },
  ],
  code: { title: 'PYTHON', name: "news.py", lib: "SQLAlchemy 2", src: `from contextlib import contextmanager
from sqlalchemy import ForeignKey, create_engine, event, func, select
from sqlalchemy.exc import InvalidRequestError
from sqlalchemy.orm import (DeclarativeBase, Mapped, Session, contains_eager, joinedload, load_only, mapped_column, raiseload,
                            relationship, selectinload)

class Base(DeclarativeBase):
    pass

class Author(Base):
    __tablename__ = "author"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]

class Article(Base):
    __tablename__ = "article"
    id: Mapped[int] = mapped_column(primary_key=True)
    title: Mapped[str]
    text: Mapped[str]
    author_id: Mapped[int] = mapped_column(ForeignKey("author.id"), index=True)
    author: Mapped["Author"] = relationship()
    comments: Mapped[list["Comment"]] = relationship(order_by="Comment.id")

class Comment(Base):
    __tablename__ = "comment"
    id: Mapped[int] = mapped_column(primary_key=True)
    article_id: Mapped[int] = mapped_column(ForeignKey("article.id"), index=True)
    author_id: Mapped[int] = mapped_column(ForeignKey("author.id"))
    approved: Mapped[bool]
    author: Mapped["Author"] = relationship()

engine = create_engine("sqlite://")
Base.metadata.create_all(engine)
with Session(engine) as s:
    people = [Author(name=f"P{i}") for i in range(50)]
    s.add_all([Article(title=f"A{i}", text="x" * 5000, author=people[i],
                       comments=[Comment(author=people[-k], approved=k % 2 == 0) for k in range(5)]) for i in range(50)])
    s.commit()

@contextmanager
def count_queries(engine):
    sent = []
    def remember(conn, cursor, sql, *rest):
        sent.append(sql)
    event.listen(engine, "before_cursor_execute", remember)
    try:
        yield sent
    finally:
        event.remove(engine, "before_cursor_execute", remember)

def page(*options, n=50):
    with Session(engine) as session, count_queries(engine) as sent:
        articles = session.scalars(select(Article).options(*options).limit(n)).unique().all()
        for a in articles:
            a.author.name, len(a.comments)
    return len(sent)

print("lazy:                ", page(), "queries")
print("joined + selectin:   ", page(joinedload(Article.author), selectinload(Article.comments)), "queries")
print("the same for 2 and 50:", page(joinedload(Article.author), selectinload(Article.comments), n=2))

with Session(engine) as session:
    rows = session.connection().execute(select(Article.id).join(Article.comments)).all()
    print("rows with a join over the list:", len(rows), "for 50 articles")
    print("own join with limit 10:", len(set(session.scalars(select(Article).join(Article.comments).limit(10)))), "articles")
    print("any with limit 10:", len(session.scalars(select(Article).where(Article.comments.any()).limit(10)).all()), "articles")

with Session(engine) as session:
    a = session.scalars(select(Article).options(joinedload(Article.author), raiseload("*")).limit(1)).one()
    print(a.author.name, end=" ")
    try:
        a.comments
    except InvalidRequestError as e:
        print("| InvalidRequestError:", e)

with Session(engine) as session, count_queries(engine) as sent:      # only a part of the list
    a = session.scalars(select(Article).where(Article.id == 1).options(
        selectinload(Article.comments.and_(Comment.approved)).joinedload(Comment.author))).one()
    print(len(a.comments), "approved,", [c.author.name for c in a.comments], len(sent), "queries")

with Session(engine) as session, count_queries(engine) as sent:      # what the front page really needs
    stmt = (select(Article.title, Author.name, func.count(Comment.id).label("comments"))
            .join(Article.author).outerjoin(Article.comments).group_by(Article.id, Author.name).order_by(Article.id.desc()).limit(50))
    first = session.execute(stmt).first()
    print(first.title, first.name, first.comments, "|", len(sent), "query")`, out: `lazy:                 101 queries
joined + selectin:    2 queries
the same for 2 and 50: 2
rows with a join over the list: 250 for 50 articles
own join with limit 10: 2 articles
any with limit 10: 10 articles
P0 | InvalidRequestError: 'Article.comments' is not available due to lazy='raise'
3 approved, ['P0', 'P48', 'P46'] 2 queries
A49 P49 5 | 1 query
` },
  codes: [],
  quiz: [["50 articles by 50 different authors are loaded, and the loop prints `a.author.name`. How many queries are sent with lazy loading?",["1","2","51"],2,"One for the list and one for each author."],["Which way of loading fits a list such as `article.comments` best?",["`joinedload`","`selectinload`","`lazy=\"select\"`"],1,"One more query with `IN`, and no row comes twice."],["What does `raiseload(\"*\")` do?",["It loads everything in advance","An access to something that was not loaded raises an error","It repeats a query that has failed"],1,"So a forgotten option shows itself in the first test."]],
  cheat: ["N+1: 1 query for the list, N for the parts. Trips cost time.","`selectinload(A.items)`: one more query per level, for lists.","`joinedload(A.owner)`: a join, for one object per row.","Two joined lists multiply their rows.","`raiseload(\"*\")` or `relationship(lazy=\"raise\")`: no hidden queries.","`load_only`, `defer`; for showing: `select(A.id, A.title)`.","`limit` counts rows: filter with `A.items.any(…)`.","Test: the number of queries does not grow with the number of rows."],
}),
/* == end loading-strategies == */
/* == orm-queries == */
'orm-queries': lesson({
  min: 35,
  learn: ["Join over relationships and with your own conditions","Count and group without wrong numbers","Use subqueries, EXISTS and CTEs","Rank rows with window functions","Write hybrid properties for Python and SQL","Page through large tables by key"],
  met: ["Input", "Operation", "Result"],
  boxes: [["q","select","code","entities or columns"],["part","Parts","layers","subquery, cte, alias"],["fn","Functions","chart","sum, rank, lag"],["db","Database","db","does the work"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The running club", h: "Why does the list of the best take so long?", 
      p: ["A running club stores runners, their teams and every run with kilometres and date. The chairwoman wishes for lists: kilometres per runner, the three best of each team, everybody's progress against the last run, all who have not run for four weeks. The first version loads all runs into Python and calculates there with dictionaries. With 200 runs this was fine. With 300,000 it takes half a minute, and the server has no memory left.",
          "All these questions are questions to the database. It can group, compare and rank without sending a single row that is not needed. The ORM does not prevent that; everything SQL can do can be written with `select`. This lesson goes from the simple join to the window function, and for each it shows the point where wrong numbers come about without an error message. For a query that fails is harmless. One that counts too much is not."],
      c: ["key","Calculate where the data lies. Python gets the result, not the raw material."], on: ["q"], o: {"mem":{"l":"The running club","c":["300,000 runs","group_by in the database","40 rows"],"hl":[2]}},
      f: [["q","mem","good","group_by in the database"]], note: "select(Runner.name, func.sum(Run.km)).join(Runner.runs).group_by(Runner.id)", m: ["300,000 runs","group_by in the database","40 rows"] },
    { tag: "CONCEPT", n: "What comes back", h: "Objects, values or both?", 
      p: ["`select(Runner)` gives objects, best read with `session.scalars(...)`. `select(Runner.name, Run.km)` gives rows with values. And `select(Runner, func.sum(Run.km))` gives rows with an object **and** a number: `for runner, km in session.execute(stmt)`. The most frequent mistake is `session.scalars` with two columns. It takes only the first one of each row, silently, and the sum is gone. So: one thing with `scalars`, several with `execute`.",
          "In old code you find `session.query(Runner).filter(...)`. That is the style of 1.x. It still works, but it is no longer developed, and it knows some peculiarities, for example the removal of double objects without being asked. The new style is the same for Core, ORM and async, and that is the reason for changing. `filter_by(name=\"Ann\")` exists in both, a short form with keywords for simple equality."],
      c: ["warn","`scalars` takes only the first column. For several take `execute`."], on: ["q"], o: {"mem":{"l":"What comes back","c":["select(Runner, func.sum(Run.km))","session.scalars","only the runners, the sums are lost"],"hl":[2]}},
      f: [["q","mem","good","session.scalars"]], note: "for runner, km in session.execute(stmt): …", m: ["select(Runner, func.sum(Run.km))","session.scalars","only the runners, the sums are lost"] },
    { tag: "CONCEPT", n: "Joins", h: "How do you say how two tables belong together?", 
      p: ["Along a relationship: `select(Runner).join(Runner.runs)`. The condition comes from the mapping, and the reader sees which way is meant. Further conditions of the join are attached with `Runner.runs.and_(Run.km > 10)`. Without a relationship: `.join(Team, Team.id == Runner.team_id)`. For all runners, also those without a run, take `.outerjoin(...)` or `isouter=True`. The start is the first table in `select`; if it is not clear, say it with `select_from`.",
          "With an outer join there is a classic trap. `outerjoin(Runner.runs).where(Run.day >= start)` throws the runners without a run out again, because for them `Run.day` is `NULL`, and a comparison with `NULL` is never true. The outer join has turned into an inner one, unnoticed. The condition belongs into the join: `outerjoin(Runner.runs.and_(Run.day >= start))`. Then everyone stays, and those without a run in this time get a 0."],
      c: ["warn","A condition on the outer table in `where` makes an inner join of it. Put it into the join."], on: ["q"], o: {"mem":{"l":"Joins","c":["outerjoin(runs), where(Run.day >= …)","NULL >= … is not true","runners without a run are missing"],"hl":[2]}},
      f: [["q","mem","good","NULL >= … is not true"]], note: ".outerjoin(Runner.runs.and_(Run.day >= start))", m: ["outerjoin(runs), where(Run.day >= …)","NULL >= … is not true","runners without a run are missing"] },
    { tag: "CONCEPT", n: "Counting and grouping", h: "Why is the sum too large?", 
      p: ["`select(Runner.name, func.count(Run.id), func.sum(Run.km)).outerjoin(Runner.runs).group_by(Runner.id)`. Group by the key, not by the name, since two people may be called Ann. `count(Run.id)` counts runs, `count()` would count rows, so 1 for somebody without a run. `sum` over nothing is `NULL`, so `func.coalesce(func.sum(Run.km), 0)`. `where` filters rows before grouping, `having` groups after it, so “more than 100 kilometres in total” belongs into `having`.",
          "Then the expensive mistake: two lists in one query. Runner, runs **and** medals: each run is paired with each medal. With 10 runs and 3 medals the kilometres are counted three times. There is no error, only a number that is too high. Remedy: aggregate each list by itself in a subquery and join the results. And if you want several counts with different conditions, `func.count(Run.id).filter(Run.km > 20)` does it in one query without a second join."],
      c: ["warn","Two lists joined in one query multiply each other. The sums are too large, without an error."], on: ["fn"], o: {"mem":{"l":"Counting and grouping","c":["10 runs × 3 medals","sum(km)","three times too much"],"hl":[2]}},
      f: [["fn","mem","good","sum(km)"]], note: "func.count(Run.id).filter(Run.km >= 21).label(\"long_runs\")", m: ["10 runs × 3 medals","sum(km)","three times too much"] },
    { tag: "CONCEPT", n: "Subqueries", h: "How do you use a result as a table?", 
      p: ["`totals = select(Run.runner_id, func.sum(Run.km).label(\"km\")).group_by(Run.runner_id).subquery()`. This is now a table that exists only in this query, with columns in `totals.c.km`. You join it like any other: `select(Runner, totals.c.km).join(totals, totals.c.runner_id == Runner.id)`. Names matter here, for without `label` the column has a name that you have to guess. Nothing runs in advance. It is one single query in the end.",
          "If the inner query gives exactly one value, `scalar_subquery()` is right, and it may stand among the columns: the number of runs per runner. If it mentions `Runner.id` from outside, it is correlated and is calculated for each row. SQLAlchemy recognises this by itself. For “runners above the average”: `where(totals.c.km > select(func.avg(totals.c.km)).scalar_subquery())`. This is short to write. For long lists compare it with the join, though, because per row can mean slow."],
      c: ["key","`subquery()` is a table for this query, `scalar_subquery()` a single value."], on: ["part"], o: {"mem":{"l":"Subqueries","c":["sum per runner",".subquery()","a table with runner_id and km"],"hl":[2]}},
      f: [["part","mem","good",".subquery()"]], note: "totals = select(Run.runner_id, func.sum(Run.km).label(\"km\")).group_by(Run.runner_id).subquery()", m: ["sum per runner",".subquery()","a table with runner_id and km"] },
    { tag: "CONCEPT", n: "Exists", h: "Who has not run for four weeks?", 
      p: ["“Has at least one” and “has none” are not questions for a join. A join doubles the runner for each run. `where(Runner.runs.any(Run.day >= start))` becomes `EXISTS (SELECT 1 FROM run WHERE …)`. The database stops at the first hit, and each runner comes once. `~Runner.runs.any(...)` means “none”. For a reference to one object it is called `has`: `Runner.team.has(Team.name == \"North\")`. Without a relationship write `exists().where(...)` or `select(...).exists()`.",
          "Avoid `not_in` with a subquery. `Runner.id.not_in(select(Run.runner_id))` gives **no** row at all if a single `NULL` is among the numbers. That is not a bug but the logic of SQL: “is 5 different from an unknown value?” is unknown. `NOT EXISTS` does not have this problem. This trap has cost many an afternoon, since the query works for months, until the first empty value arrives."],
      c: ["warn","`NOT IN` with a NULL in the list finds nothing at all. Take `~….any()`."], on: ["part"], o: {"mem":{"l":"Exists","c":["not_in([1, NULL])","5 <> NULL is unknown","no rows"],"hl":[2]}},
      f: [["part","mem","good","5 <> NULL is unknown"]], note: "select(Runner).where(~Runner.runs.any(Run.day >= four_weeks_ago))", m: ["not_in([1, NULL])","5 <> NULL is unknown","no rows"] },
    { tag: "CONCEPT", n: "CTE", h: "How does a long query stay readable?", 
      p: ["A CTE is a subquery with a name that stands in front: `WITH monthly AS (…) SELECT …`. In SQLAlchemy you write `.cte(\"monthly\")` instead of `.subquery()`, everything else is the same. The advantage is order. First the kilometres per month, then the best per month, then the names. Each step has a name and can be tried on its own. And you may use it several times in the query without writing it again, for example to compare each month with the average.",
          "How quick it is depends on the database. PostgreSQL has built CTEs into the main query since version 12, if they are used once. If it is used several times, the result is calculated once and kept. You can force both, with `.prefix_with(\"MATERIALIZED\")` on the CTE. In Python the steps become normal variables, and a function may return such a step. So a long report is made of parts with names, and that is the real gain."],
      c: ["key","`.cte(\"name\")` gives a step a name. Long reports become readable from top to bottom."], on: ["part"], o: {"mem":{"l":"CTE","c":["monthly → best → names","three CTEs","one query in three steps"],"hl":[2]}},
      f: [["part","mem","good","three CTEs"]], note: "monthly = select(…).group_by(…).cte(\"monthly\")", m: ["monthly → best → names","three CTEs","one query in three steps"] },
    { tag: "CONCEPT", n: "Recursion", h: "How do you fetch a whole branch of a tree?", 
      p: ["Teams have sub-teams. For “everything below North” you do not know how many levels there are. A recursive CTE begins with the start, `tree = select(Team.id, Team.name, literal(0).label(\"depth\")).where(Team.id == 1).cte(\"tree\", recursive=True)`, and adds the next level as long as there is one: `tree = tree.union_all(select(Team.id, Team.name, tree.c.depth + 1).join(tree, Team.parent_id == tree.c.id))`. Then you select from `tree`, or join it with the runners.",
          "That is one query, no matter how deep the tree is, instead of one per node. Protect yourself against circles: with `union` instead of `union_all` a row that is already there is not added again, but only if all its columns are equal, so not with a `depth`. A limit, `.where(tree.c.depth < 20)`, helps always. The same form works for parts lists, for replies to comments and for “who reports to whom”."],
      c: ["key","Start, then `union_all` with the next level. One query for any depth."], on: ["part"], o: {"mem":{"l":"Recursion","c":["North","recursive CTE","North, its sub-teams, their sub-teams …"],"hl":[2]}},
      f: [["part","mem","good","recursive CTE"]], note: "tree = tree.union_all(select(Team.id, Team.name, tree.c.depth + 1).join(tree, Team.parent_id == tree.c.id))", m: ["North","recursive CTE","North, its sub-teams, their sub-teams …"] },
    { tag: "SOLUTION", n: "Window functions", h: "How do you get the three best of each team?", 
      p: ["`GROUP BY` makes one row per team, and the individual runners are gone. A window function calculates over a group and **keeps** the rows. `func.rank().over(partition_by=Runner.team_id, order_by=totals.c.km.desc())` gives each runner their place in the team. `partition_by` is the group, `order_by` the order inside it. Since `where` runs before the windows, you cannot filter by it directly. So put the query into a subquery, and outside `where(ranked.c.place <= 3)`.",
          "There are three sisters. `row_number` numbers without gaps, also equal ones. `rank` gives equal ones the same place and then leaves a gap: 1, 2, 2, 4. `dense_rank` leaves none: 1, 2, 2, 3. “The latest run of each runner” is also a window: `row_number` by day downwards, and then number 1. If you take `rank` for it, and there were two runs on one day, you get two. Which one is right is a question to the chairwoman, not to the database."],
      c: ["key","A window calculates over a group and keeps the rows. Filter by it in an outer query."], on: ["fn"], o: {"mem":{"l":"Window functions","c":["km per runner","rank() OVER (PARTITION BY team ORDER BY km DESC)","place 1, 2, 2, 4 in each team"],"hl":[2]}},
      f: [["fn","mem","good","rank() OVER (PARTITION BY team ORDER BY km DESC)"]], note: "place = func.rank().over(partition_by=Runner.team_id, order_by=totals.c.km.desc()).label(\"place\")", m: ["km per runner","rank() OVER (PARTITION BY team ORDER BY km DESC)","place 1, 2, 2, 4 in each team"] },
    { tag: "CONCEPT", n: "Neighbours and running totals", h: "How much better than last time?", 
      p: ["`func.lag(Run.km).over(partition_by=Run.runner_id, order_by=Run.day)` fetches the value from the row before, `lead` from the one after. `Run.km - lag` is then the progress, and for the first run it is `NULL`. Without windows you would join the table with itself and search for the largest smaller date, slow and hard to read. A sum with an order becomes a running total: `func.sum(Run.km).over(partition_by=..., order_by=Run.day)`.",
          "Here a detail lurks. With an order the window reaches from the beginning to the current row, **including all rows with the same value**. If two runs lie on the same day, both show the sum of the whole day. If you want to count row by row, add the key to the order, or say `rows=(None, 0)`. For an average over the last seven rows `rows=(-6, 0)`. And write a name for a window that you use several times, then nobody has to compare whether three long lines are really the same."],
      c: ["warn","A running total includes all rows with the same order value. Add the key to the order."], on: ["fn"], o: {"mem":{"l":"Neighbours and running totals","c":["5, 8, 3","sum() OVER (ORDER BY day, id)","5, 13, 16"],"hl":[2]}},
      f: [["fn","mem","good","sum() OVER (ORDER BY day, id)"]], note: "func.sum(Run.km).over(partition_by=Run.runner_id, order_by=(Run.day, Run.id))", m: ["5, 8, 3","sum() OVER (ORDER BY day, id)","5, 13, 16"] },
    { tag: "CONCEPT", n: "Hybrid properties", h: "One rule for Python and SQL?", 
      p: ["`is_long`: a run is long from 21 kilometres. In Python you would write a property. But `select(Run).where(Run.is_long)` cannot work with that, since a property on the class is only a property. `@hybrid_property` can do both: `def is_long(self): return self.km >= 21`. For an object, `self` is the run, and the result is `True` or `False`. On the class, `self` is the class itself, `Run.km >= 21`, and that is an SQL expression. One rule, written once.",
          "If the calculation in Python cannot be translated, for example with `if`, `len` or f-strings, give the SQL form separately: `@is_long.inplace.expression` with a `@classmethod`. There you use `case(...)`, `func.lower(...)` and so on. Both forms have to give the same, and this can and should be tested. A `column_property` is something else: it is always loaded with the object, such as a count as a subquery. It costs something with each query, so use it sparingly."],
      c: ["key","A hybrid works on the object in Python and on the class as SQL."], on: ["q"], o: {"mem":{"l":"Hybrid properties","c":["run.is_long / Run.is_long","the same method","True / run.km >= 21"],"hl":[2]}},
      f: [["q","mem","good","the same method"]], note: "@hybrid_property   def is_long(self) -> bool: return self.km >= 21", m: ["run.is_long / Run.is_long","the same method","True / run.km >= 21"] },
    { tag: "PROBLEM", n: "The same table twice", h: "How do you compare runners with each other?", 
      p: ["“Pairs from the same team”: you need the table `runner` twice. `select(Runner, Runner)` does not work, since both are the same. `Other = aliased(Runner)` gives it a second name: `select(Runner.name, Other.name).join(Other, Other.team_id == Runner.team_id).where(Runner.id < Other.id)`. The `<` prevents that each pair comes twice, and that a runner is paired with themselves. The same goes for parents and children in a tree, and for two references to the same table.",
          "`aliased` also turns a subquery back into objects: `aliased(Run, ranked)` takes the rows of `ranked` as `Run` objects. That is the last building block for “the latest run of each runner as an object”: number the runs in a subquery, `Latest = aliased(Run, ranked)`, `select(Latest).where(ranked.c.nr == 1)`. If you forget the connection between alias and table, the warning about a cartesian product appears. Take it seriously, always."],
      c: ["warn","Forgetting the condition gives each with each: 1,000 × 1,000 rows and a warning."], bad: ["part"], o: {"mem":{"l":"The same table twice","c":["Runner and aliased(Runner)","same team, id < other id","each pair once"],"hl":[2]}},
      f: [["part","mem","bad","same team, id < other id"]], note: "Latest = aliased(Run, ranked); select(Latest).where(ranked.c.nr == 1)", m: ["Runner and aliased(Runner)","same team, id < other id","each pair once"] },
    { tag: "PROBLEM", n: "Paging", h: "Why is page 5,000 slow?", 
      p: ["`.order_by(Run.day).limit(20).offset(100_000)` lets the database read 100,020 rows and throw away 100,000. Page 1 is quick, page 5,000 is not. Besides, rows shift: if a new run arrives while somebody turns the page, they see one twice. And if the order is not unique, because many runs lie on the same day, the database may even arrange them differently each time. So the key always belongs into the order: `order_by(Run.day.desc(), Run.id.desc())`.",
          "Better is paging by key. Remember the last row and ask for what comes after it: `where(tuple_(Run.day, Run.id) < (last_day, last_id))`. With an index on both columns the database jumps there directly, and page 5,000 is as quick as page 1. The price: you cannot jump to page 312, only go on. For feeds, exports and APIs that is enough. The total number for “page 1 of 5,000” is often the most expensive part of all, so ask whether anybody needs it."],
      c: ["key","Page by key instead of `offset`: “after the last one I have seen”. The order must be unique."], bad: ["db"], o: {"mem":{"l":"Paging","c":["offset(100000)","100,020 rows read","tuple_(day, id) < last: 20 rows read"],"hl":[2]}},
      f: [["db","mem","bad","100,020 rows read"]], note: ".where(tuple_(Run.day, Run.id) < (day, id)).order_by(Run.day.desc(), Run.id.desc()).limit(20)", m: ["offset(100000)","100,020 rows read","tuple_(day, id) < last: 20 rows read"] },
    { tag: "RECAP", n: "The lists for the chairwoman", h: "What do we keep?", 
      p: ["Kilometres per runner: an outer join, grouped by the key, the condition inside the join. The three best: a sum as a CTE, `rank` over the teams, filtered outside. The progress: `lag`. Who has not run: `~any`. Each is one query that takes milliseconds, and Python only prints. The queries stand in functions with names, and for each there is a test with a runner without runs, two with equal kilometres and two runs on one day.",
          "These three cases are also the best advice for an interview. When you write a query on a whiteboard, ask aloud: what about those who have none? What about equal ones? Can rows double? With these questions you find nearly all errors in reports. And if somebody asks whether an ORM is not too limited for this: no, but you have to know SQL. SQLAlchemy only translates; it does not think for you."],
      c: ["key","Those with none, equal ones, doubled rows: test these three cases for each report."], on: ["fn"], o: {"mem":{"l":"The lists for the chairwoman","c":["question","join, group, window","one query, a few rows"],"hl":[2]}},
      f: [["fn","mem","good","join, group, window"]], note: "ranked = select(…, func.rank().over(…).label(\"place\")).subquery()", m: ["question","join, group, window","one query, a few rows"],
      table: [["Question","Tool"],["number, sum per group","`group_by`, `func`, `filter`"],["has one, has none","`any`, `~any`"],["best three per group","`rank().over(partition_by=…)`"],["compared with the one before","`lag().over(order_by=…)`"],["a tree of any depth","`cte(recursive=True)`"],["the same table twice","`aliased(…)`"]] },
  ],
  code: { title: 'PYTHON', name: "club.py", lib: "SQLAlchemy 2", src: `from datetime import date, timedelta
from sqlalchemy import ForeignKey, create_engine, func, literal, select, tuple_
from sqlalchemy.ext.hybrid import hybrid_property
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, aliased, mapped_column, relationship

class Base(DeclarativeBase):
    pass

class Team(Base):
    __tablename__ = "team"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]
    parent_id: Mapped[int | None] = mapped_column(ForeignKey("team.id"))

class Runner(Base):
    __tablename__ = "runner"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]
    team_id: Mapped[int] = mapped_column(ForeignKey("team.id"))
    team: Mapped["Team"] = relationship()
    runs: Mapped[list["Run"]] = relationship()

class Run(Base):
    __tablename__ = "run"
    id: Mapped[int] = mapped_column(primary_key=True)
    runner_id: Mapped[int] = mapped_column(ForeignKey("runner.id"))
    day: Mapped[date]
    km: Mapped[int]

    @hybrid_property
    def is_long(self) -> bool:
        return self.km >= 21

engine = create_engine("sqlite://")
Base.metadata.create_all(engine)
day = lambda n: date(2026, 12, 1) + timedelta(n)
with Session(engine) as s:
    s.add_all([Team(id=1, name="Club"), Team(id=2, name="North", parent_id=1), Team(id=3, name="Coast", parent_id=2)])
    for name, team, kms in [("Ann", 2, [10, 21, 12]), ("Bob", 2, [30]), ("Cem", 2, [5, 5]), ("Dora", 2, [20, 10]), ("Emil", 3, [42]), ("Finn", 3, [])]:
        s.add(Runner(name=name, team_id=team, runs=[Run(km=k, day=day(i * 7)) for i, k in enumerate(kms)]))
    s.commit()

    km = func.coalesce(func.sum(Run.km), 0)
    stmt = (select(Runner.name, func.count(Run.id), km, func.count(Run.id).filter(Run.is_long))
            .outerjoin(Runner.runs).group_by(Runner.id).order_by(km.desc(), Runner.name))
    print("name, runs, km, long:", *s.execute(stmt).tuples(), sep="\\n  ")

    start = day(7)
    wrong = select(Runner.name).outerjoin(Runner.runs).where(Run.day >= start).group_by(Runner.id)
    right = select(Runner.name, func.count(Run.id)).outerjoin(Runner.runs.and_(Run.day >= start)).group_by(Runner.id)
    print("condition in where:", len(s.execute(wrong).all()), "runners, in the join:", len(s.execute(right).all()))
    print("no run since then:", s.scalars(select(Runner.name).where(~Runner.runs.any(Run.day >= start))).all())

    totals = select(Run.runner_id, func.sum(Run.km).label("km")).group_by(Run.runner_id).cte("totals")
    ranked = (select(Team.name.label("team"), Runner.name, totals.c.km,
                     func.rank().over(partition_by=Runner.team_id, order_by=totals.c.km.desc()).label("place"))
              .join(Runner.team).join(totals, totals.c.runner_id == Runner.id).subquery())
    print("best two per team:", s.execute(select(ranked).where(ranked.c.place <= 2).order_by(ranked.c.team, ranked.c.place)).all())

    w = dict(partition_by=Run.runner_id, order_by=(Run.day, Run.id))
    steps = select(Run.km, (Run.km - func.lag(Run.km).over(**w)).label("diff"), func.sum(Run.km).over(**w).label("total")).join(Runner, Runner.id == Run.runner_id).where(Runner.name == "Ann")
    print("Ann: km, difference, total:", s.execute(steps).all())

    nr = select(Run, func.row_number().over(partition_by=Run.runner_id, order_by=(Run.day.desc(), Run.id.desc())).label("nr")).subquery()
    Latest = aliased(Run, nr)
    print("latest runs:", [(r.runner_id, r.km, r.is_long) for r in s.scalars(select(Latest).where(nr.c.nr == 1).order_by(Latest.runner_id))])

    tree = select(Team.id, Team.name, literal(0).label("depth")).where(Team.id == 1).cte("tree", recursive=True)
    tree = tree.union_all(select(Team.id, Team.name, tree.c.depth + 1).join(tree, Team.parent_id == tree.c.id).where(tree.c.depth < 20))
    print("tree:", s.execute(select(tree.c.name, tree.c.depth)).all())

    def page(after=None, size=4):                        # by key, not by offset
        stmt = select(Run).order_by(Run.day.desc(), Run.id.desc()).limit(size)
        if after:
            stmt = stmt.where(tuple_(Run.day, Run.id) < (after.day, after.id))
        return s.scalars(stmt).all()
    first = page()
    print("pages:", [r.id for r in first], [r.id for r in page(first[-1])])`, out: `name, runs, km, long:
  ('Ann', 3, 43, 1)
  ('Emil', 1, 42, 1)
  ('Bob', 1, 30, 1)
  ('Dora', 2, 30, 0)
  ('Cem', 2, 10, 0)
  ('Finn', 0, 0, 0)
condition in where: 3 runners, in the join: 6
no run since then: ['Bob', 'Emil', 'Finn']
best two per team: [('Coast', 'Emil', 42, 1), ('North', 'Ann', 43, 1), ('North', 'Bob', 30, 2), ('North', 'Dora', 30, 2)]
Ann: km, difference, total: [(10, None, 10), (21, 11, 31), (12, -9, 43)]
latest runs: [(1, 12, False), (2, 30, True), (3, 5, False), (4, 10, False), (5, 42, True)]
tree: [('Club', 0), ('North', 1), ('Coast', 2)]
pages: [3, 8, 6, 2] [9, 7, 5, 4]
` },
  codes: [],
  quiz: [["`select(Runner).outerjoin(Runner.runs).where(Run.day >= start)`. What happens to runners without any run?",["They appear with NULL","They are missing","They raise an error"],1,"`NULL >= start` is not true. Put the condition into the join."],["You want the three best runners of each team. What do you use?",["`limit(3)` with `group_by`","A window function with `partition_by`, filtered in an outer query","Three queries per team"],1,"The window keeps the rows and gives each a place in its group."],["Why is `offset(100000).limit(20)` slow?",["The database reads the 100,000 rows and throws them away","`limit` does not use an index","The session keeps the pages"],0,"Page by key instead: everything after the last row that was seen."]],
  cheat: ["One thing: `session.scalars`; several columns: `session.execute`.","`join(A.items)`, `outerjoin(A.items.and_(cond))`.","Group by the key; `count(B.id)`, `coalesce(sum(…), 0)`, `.filter(cond)`.","Two lists in one query multiply: aggregate each on its own first.","`A.items.any(…)`, `~A.items.any(…)`; no `NOT IN` with NULLs.","`func.rank().over(partition_by=…, order_by=…)`, filter outside.","`@hybrid_property`: one rule for objects and for SQL.","Pages: `tuple_(day, id) < (last_day, last_id)`."],
}),
/* == end orm-queries == */
/* == sqlalchemy-async == */
'sqlalchemy-async': lesson({
  min: 32,
  learn: ["Say when async database access is worth it","Set up engine, session and models for asyncio","Explain MissingGreenlet and avoid it","Give each task its own session","Read large results as a stream","Call synchronous code safely"],
  met: ["Input", "Operation", "Result"],
  boxes: [["loop","Event loop","route","many tasks, one thread"],["async","AsyncSession","layers","await for each query"],["bridge","Greenlet","link","sync core, async driver"],["db","Database","db","asyncpg, aiosqlite"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The shop goes async", h: "What changes if the API runs on asyncio?", 
      p: ["The API of a shop runs on FastAPI with `async def`. Each request asks the database and two other services. With the normal session, each query blocks the event loop. While the database thinks for 30 milliseconds, all other requests stand still, even those that have nothing to do with the database. So the database access has to become asynchronous as well: during the waiting time the loop can serve others.",
          "SQLAlchemy has been able to do this since 1.4, and in 2.0 it is a matter of course. The models, `select` and all that you have learned stay the same. New are an `await` before everything that talks to the database, and one rule that surprises everybody at the beginning: hidden queries are forbidden. Whoever understands why will have no trouble with it. Whoever does not will search for `MissingGreenlet` on the internet at night. This lesson is about this one difference."],
      c: ["key","Same models, same `select`. New: `await` before each query, and no hidden queries."], on: ["loop"], o: {"mem":{"l":"The shop goes async","c":["await session.scalars(stmt)","the loop is free","other requests go on"],"hl":[2]}},
      f: [["loop","mem","good","the loop is free"]], note: "async with SessionLocal() as session: result = await session.scalars(select(Customer))", m: ["await session.scalars(stmt)","the loop is free","other requests go on"] },
    { tag: "THEORY", n: "Is it worth it?", h: "Does async make the database quicker?", 
      p: ["No. A single query takes just as long, a little longer even. What gets better is the number of things that can wait at the same time in one thread. If your service mainly waits, for other services, for many slow clients, for websockets, then this is a gain. If it does one query after the other and calculates, then it is not. The database has just as many connections as before, and they remain the bottleneck. A thousand tasks with a pool of ten are ten that work and 990 that wait.",
          "So decide by the rest of the program. If the framework is asynchronous and you call other services, take the asynchronous session too. If you have a classic Django or Flask application, or a script that imports data, stay with the normal one. It is simpler, and errors are easier to read. What does not work is half of it: a synchronous session within `async def`. That blocks the loop, and it is noticed only under load."],
      c: ["warn","Async does not make queries quicker. It lets others work while you wait."], bad: ["db"], o: {"mem":{"l":"Is it worth it?","c":["1,000 tasks, pool of 10","10 work, 990 wait","the pool is still the limit"],"hl":[2]}},
      f: [["db","mem","bad","10 work, 990 wait"]], note: "# sync session inside async def: blocks everybody", m: ["1,000 tasks, pool of 10","10 work, 990 wait","the pool is still the limit"] },
    { tag: "CONCEPT", n: "Setting it up", h: "What do you need?", 
      p: ["An asynchronous driver and four names. The driver stands in the address: `postgresql+asyncpg://` or `postgresql+psycopg://` (psycopg 3 can do both), `mysql+asyncmy://`, `sqlite+aiosqlite://`. Then `engine = create_async_engine(url)` and `SessionLocal = async_sessionmaker(engine, expire_on_commit=False)`. A session is used with `async with SessionLocal() as session:`, or with `SessionLocal.begin()`, which commits at the end. SQLAlchemy also needs the package `greenlet`, so install it as `sqlalchemy[asyncio]`.",
          "`expire_on_commit=False` is not a matter of taste here. After a commit the values would be gone, and the next access to `customer.name` would have to load them, without an `await`. That is not possible, so it fails. One engine per process holds here too, and additionally: **one per event loop**. Connections belong to the loop in which they were opened. If a test framework makes a new loop for each test, then a common engine causes errors such as “attached to a different loop”."],
      c: ["key","`create_async_engine`, `async_sessionmaker(expire_on_commit=False)`, one engine per event loop."], on: ["async"], o: {"mem":{"l":"Setting it up","c":["postgresql+asyncpg://…","create_async_engine","AsyncSession with await"],"hl":[2]}},
      f: [["async","mem","good","create_async_engine"]], note: "SessionLocal = async_sessionmaker(engine, expire_on_commit=False)", m: ["postgresql+asyncpg://…","create_async_engine","AsyncSession with await"] },
    { tag: "CONCEPT", n: "Where does await go?", h: "Which calls talk to the database?", 
      p: ["Everything that sends SQL is awaited: `await session.execute(stmt)`, `scalars`, `scalar`, `get`, `flush`, `commit`, `rollback`, `refresh`, and also `await session.delete(obj)`, because it may have to load children. Everything that only takes notes is not: `session.add(obj)`, `add_all`, building statements. So before reading on you can always ask yourself: does this go to the database? If yes, `await`.",
          "With results it is simpler than expected. `result = await session.scalars(stmt)` has already loaded everything, and `result.all()` needs no `await`. The typical slip is `(await session.scalars(stmt)).all()` without the parentheses: `await session.scalars(stmt).all()` raises an `AttributeError`, since a coroutine has no `all`. And if you forget the `await` before `commit()`, nothing is saved. Python only gives a `RuntimeWarning: coroutine … was never awaited`. Turn this warning into an error in your tests."],
      c: ["warn","A forgotten `await` before `commit()` saves nothing, and there is only a warning."], on: ["async"], o: {"mem":{"l":"Where does await go?","c":["await session.scalars(stmt).all()","a coroutine has no .all","AttributeError"],"hl":[2]}},
      f: [["async","mem","good","a coroutine has no .all"]], note: "customers = (await session.scalars(stmt)).all()", m: ["await session.scalars(stmt).all()","a coroutine has no .all","AttributeError"] },
    { tag: "PROBLEM", n: "MissingGreenlet", h: "Why does an attribute raise an error?", 
      p: ["`customer = await session.get(Customer, 1)`, then `customer.orders`. In the synchronous world this would load the orders. Here you get: “MissingGreenlet: greenlet_spawn has not been called; can't call await_only() here”. An attribute access cannot be awaited. There is no `await` in this line, so the program could not give control back to the loop while the query runs. SQLAlchemy would have to block, and it refuses to do so.",
          "The message sounds like a missing package, but it nearly always means: **here something wanted to load secretly**. There are four usual places. A relationship that was not loaded in advance. An attribute after a commit with `expire_on_commit=True`. A column that the database has calculated in an `UPDATE`, or one with `deferred`. And a Pydantic schema that touches a relationship while building the answer. In all four cases the remedy is the same: load earlier, in a line with `await`."],
      c: ["warn","`MissingGreenlet` means: a hidden query in a place without `await`. Load it earlier."], bad: ["bridge"], o: {"mem":{"l":"MissingGreenlet","c":["customer.orders","not loaded, no await","MissingGreenlet"],"hl":[2]}},
      f: [["bridge","mem","bad","not loaded, no await"]], note: "# not the package is missing, but a selectinload", m: ["customer.orders","not loaded, no await","MissingGreenlet"] },
    { tag: "SOLUTION", n: "Load in advance", h: "How do you say what you need?", 
      p: ["The first way is the loader from the lesson on loading: `select(Customer).options(selectinload(Customer.orders))`. In asyncio this is not optimisation but duty. Set `lazy=\"raise\"` in the mapping, and the message becomes clearer: “'Customer.orders' is not available due to lazy='raise'” tells you what is missing, while `MissingGreenlet` does not. It also shows itself when the relationship happens to be touched in a synchronous test.",
          "The second way is for single cases. If `Base` inherits from `AsyncAttrs`, you can write `orders = await customer.awaitable_attrs.orders`. That is lazy loading with an `await`, honest and visible. In a loop it is N+1 again, only this time in full view. The third is `await session.refresh(customer, [\"orders\"])`, which loads named attributes, handy after saving something new. For values from the database after an `UPDATE`, `eager_defaults=True` in the mapper fetches them with `RETURNING`."],
      c: ["key","`selectinload` as the rule, `awaitable_attrs` for single cases, `refresh` after saving."], on: ["async"], o: {"mem":{"l":"Load in advance","c":["await customer.awaitable_attrs.orders","AsyncAttrs","the orders, one visible query"],"hl":[2]}},
      f: [["async","mem","good","AsyncAttrs"]], note: "class Base(AsyncAttrs, DeclarativeBase): …", m: ["await customer.awaitable_attrs.orders","AsyncAttrs","the orders, one visible query"] },
    { tag: "THEORY", n: "The bridge", h: "How can synchronous code await?", 
      p: ["SQLAlchemy has a hundred thousand lines of synchronous code. It was not written a second time. Instead there is a bridge made of greenlets, small stacks that can be stopped and continued. `await session.execute(...)` starts the normal, synchronous code in a greenlet. Deep down, when the driver has to wait, the greenlet stops and hands the coroutine of the driver outwards. There stands a real `await`. When the answer is here, the greenlet goes on with it, as if nothing had happened.",
          "Now the error message can be read. `await_only()` is the place deep down that wants to hand something outwards. `greenlet_spawn` is the outer part that would have to take it. If you simply write `customer.orders`, nobody stands outside, so there is nobody to hand it to: “greenlet_spawn has not been called”. So it is not a bug and not a missing installation. In the second program you see this bridge rebuilt in twenty lines."],
      c: ["key","Outside a real `await`, inside normal code. If nobody stands outside, `MissingGreenlet`."], on: ["bridge"], o: {"mem":{"l":"The bridge","c":["sync code wants to wait","greenlet switches out","the coroutine is awaited outside"],"hl":[2]}},
      f: [["bridge","mem","good","greenlet switches out"]], note: "await greenlet_spawn(sync_function, …) … await_only(coroutine)", m: ["sync code wants to wait","greenlet switches out","the coroutine is awaited outside"] },
    { tag: "PROBLEM", n: "One session, two tasks", h: "May gather share a session?", 
      p: ["`await asyncio.gather(load_customer(session), load_orders(session))` looks like the reward for all the effort: two queries at the same time. But a session has **one** connection, and on one connection only one query can run at a time. SQLAlchemy usually notices: “This session is provisioning a new connection; concurrent operations are not permitted”, or the driver complains, “another operation is in progress”. Sometimes it works by chance, and that is the worst case, because then it fails only under load.",
          "If you really want to run queries at the same time, each task needs its own session: `async with SessionLocal() as session:` inside the function. But consider two things. Two sessions are two transactions, so they may see different states, and neither sees unsaved changes of the other. And each request then takes two connections from the pool. With many requests this can lead to a standstill, if all hold one and wait for the second. Often one query after the other is simply good enough."],
      c: ["warn","One session belongs to one task. Never pass it to `gather` or `create_task`."], bad: ["async"], o: {"mem":{"l":"One session, two tasks","c":["gather(a(session), b(session))","one connection","InvalidRequestError, or luck"],"hl":[2]}},
      f: [["async","mem","bad","one connection"]], note: "async def total_of(id): async with SessionLocal() as session: …", m: ["gather(a(session), b(session))","one connection","InvalidRequestError, or luck"] },
    { tag: "CONCEPT", n: "In a web application", h: "Where do you open the session?", 
      p: ["In FastAPI a dependency does it: `async def get_session(): async with SessionLocal() as session: yield session`. Each request gets its own. It is closed when the answer is finished, also after an error. Whether the dependency commits or the function does is a matter for the team, but it should be the same everywhere. The engine is made at the start of the application and closed at the end with `await engine.dispose()`, in the `lifespan` function.",
          "Two traps lie here. Background tasks that run after the answer must not use the session of the request, since it may already be closed. They open their own. And if a client breaks off the connection, asyncio cancels the task in the middle of a query. `async with` then still closes the session properly. If you open it by hand and close it only in the normal course, a connection is lost each time, and after some days the pool is empty."],
      c: ["key","A dependency with `async with` and `yield`. Background tasks open their own session."], on: ["loop"], o: {"mem":{"l":"In a web application","c":["request","Depends(get_session)","one session, closed also after a cancellation"],"hl":[2]}},
      f: [["loop","mem","good","Depends(get_session)"]], note: "async def get_session(): async with SessionLocal() as session: yield session", m: ["request","Depends(get_session)","one session, closed also after a cancellation"] },
    { tag: "CONCEPT", n: "Large results", h: "How do you read a million rows?", 
      p: ["`await session.scalars(stmt)` fetches the whole result before it goes on. For an export with a million orders this fills the memory, and turning a million rows into objects blocks the loop for seconds, although an `await` stands there. `await session.stream_scalars(stmt)` opens a cursor on the server and fetches portions: `async for order in result:`. With `.execution_options(yield_per=1000)` you decide on the size of a portion, and `result.partitions()` gives whole packs.",
          "Between two portions the loop can serve others. The price is that the connection and the transaction stay occupied for the whole export. If the client reads slowly, this may be minutes, and the pool has one connection less. So for very long exports a separate small pool is worth it, or reading by key in several short queries. `selectinload` works together with `yield_per`, it then loads per portion. `joinedload` for lists does not."],
      c: ["warn","`scalars` loads everything first. `stream_scalars` with `yield_per` keeps memory small but holds the connection."], on: ["db"], o: {"mem":{"l":"Large results","c":["1,000,000 orders","stream_scalars, yield_per=1000","1,000 portions, small memory"],"hl":[2]}},
      f: [["db","mem","good","stream_scalars, yield_per=1000"]], note: "async for order in await session.stream_scalars(stmt): …", m: ["1,000,000 orders","stream_scalars, yield_per=1000","1,000 portions, small memory"] },
    { tag: "CONCEPT", n: "run_sync", h: "What about code that cannot await?", 
      p: ["`Base.metadata.create_all(engine)` is synchronous and does not know an async engine. For such cases there is `await conn.run_sync(Base.metadata.create_all)`: the function runs in a greenlet, gets a normal, synchronous connection and may do everything with it. `await session.run_sync(function, arg)` does the same with a session. Inside, even lazy loading works, because the bridge stands. So existing functions can be used without rewriting them, which is a great help when changing over.",
          "Do not confuse this with a thread. `run_sync` makes the **database access** in the function asynchronous, not its calculations. If it calculates for two seconds or calls `requests.get`, the loop stands still. For that there is `asyncio.to_thread`. And events, such as `before_cursor_execute`, are registered on `engine.sync_engine`, since behind each asynchronous engine there is a normal one. Alembic also works this way; there is a finished template for it: `alembic init -t async`."],
      c: ["key","`run_sync` lets synchronous SQLAlchemy code run over the bridge. It is not a thread."], on: ["bridge"], o: {"mem":{"l":"run_sync","c":["metadata.create_all","await conn.run_sync(…)","runs over the async driver"],"hl":[2]}},
      f: [["bridge","mem","good","await conn.run_sync(…)"]], note: "event.listen(engine.sync_engine, \"before_cursor_execute\", remember)", m: ["metadata.create_all","await conn.run_sync(…)","runs over the async driver"] },
    { tag: "CASE", n: "The pool", h: "How many connections does an async service need?", 
      p: ["With threads, the number of threads limits how many queries run at the same time. With asyncio this limit is missing: 2,000 requests arrive, and 2,000 tasks ask for a connection. The pool gives out `pool_size + max_overflow`, normally 15, the others wait, and after 30 seconds they get a `TimeoutError`. So the pool becomes the valve of the whole service. That is good, for the database is protected. But then requests should hold their connection as briefly as possible.",
          "The most frequent mistake: load a customer, then `await` the payment service for two seconds, then save. The connection is held the whole time and does nothing, “idle in transaction”. Fifteen such requests stop the service. So: load, close the session, call the foreign service, open a new session, save. With PgBouncer in front and asyncpg you also have to take care of prepared statements, `statement_cache_size=0`, or errors appear that nobody can explain."],
      c: ["warn","Do not `await` a foreign service while the session is open. The connection stays occupied."], on: ["db"], o: {"mem":{"l":"The pool","c":["load → 2 s payment service → save","session open","15 requests stop everything"],"hl":[2]}},
      f: [["db","mem","good","session open"]], note: "async with SessionLocal() as s: …   # then the service, then a new session", m: ["load → 2 s payment service → save","session open","15 requests stop everything"] },
    { tag: "PROBLEM", n: "Tests and cancelling", h: "What is different in tests?", 
      p: ["In a test you want all tests to share one engine and roll back their changes. With pytest-asyncio each test function normally has its own event loop. An engine from the first test then has connections that belong to a loop that no longer exists. Either you give engine and tests a common loop, with the `loop_scope` of the fixture, or you use `poolclass=NullPool` in tests, so that no connection survives. The second is simpler, the first quicker.",
          "A second difference is cancellation. `asyncio.timeout(2)` around a query breaks off your **waiting**. Whether the database stops as well depends on the driver: asyncpg sends a request to cancel, others simply close the connection. After a cancellation, do not go on using the session. Leave the `async with` block and start with a new one. And set a `statement_timeout` in PostgreSQL additionally, so that a query without a reader does not run for another ten minutes."],
      c: ["key","Tests: one loop for all, or `NullPool`. After a cancellation: a new session."], bad: ["loop"], o: {"mem":{"l":"Tests and cancelling","c":["engine from test 1, loop of test 2","“attached to a different loop”","NullPool or a common loop"],"hl":[2]}},
      f: [["loop","mem","bad","“attached to a different loop”"]], note: "create_async_engine(url, poolclass=NullPool)", m: ["engine from test 1, loop of test 2","“attached to a different loop”","NullPool or a common loop"] },
    { tag: "RECAP", n: "The API after the change", h: "What do we keep?", 
      p: ["The models are the same as before, only with `AsyncAttrs` and `lazy=\"raise\"`. Each request gets a session through a dependency. Every query names what it loads. Foreign services are called while no session is open. The export streams with portions of 1,000 and has a small pool of its own. The old report functions still run, through `run_sync`. And a test turns forgotten coroutines into errors. All this is less than it seemed at the beginning.",
          "In an interview, answer the question “why does lazy loading not work with asyncio?” with one sentence: because an attribute access cannot be awaited. Then explain the bridge, and why the message is called what it is called. If you are asked about speed, say honestly that single queries do not get quicker. And add the rule about tasks: one session, one task, one connection. These three points show whether somebody has only used it or has understood it."],
      c: ["key","An attribute cannot be awaited, so everything must be loaded before. One session per task."], on: ["async"], o: {"mem":{"l":"The API after the change","c":["await outside","greenlet bridge","the same SQLAlchemy inside"],"hl":[2]}},
      f: [["async","mem","good","greenlet bridge"]], note: "customers = (await session.scalars(select(Customer).options(selectinload(Customer.orders)))).all()", m: ["await outside","greenlet bridge","the same SQLAlchemy inside"],
      table: [["You see","Reason and remedy"],["`MissingGreenlet`","hidden query: `selectinload`, `expire_on_commit=False`"],["“never awaited”","`await` is missing, nothing was saved"],["“concurrent operations are not permitted”","one session in two tasks"],["“attached to a different loop”","engine from another event loop"],["`TimeoutError` of the pool","connections are held too long"],["the loop stands still","sync session or calculation in `async def`"]] },
  ],
  code: { title: 'PYTHON', name: "async_shop.py", lib: "SQLAlchemy 2", src: `import asyncio, os, sqlite3, sys, tempfile, types
from sqlalchemy import ForeignKey, func, select
from sqlalchemy.exc import MissingGreenlet
from sqlalchemy.ext.asyncio import AsyncAttrs, async_sessionmaker, create_async_engine
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship, selectinload

# --- a small stand-in for the package aiosqlite: the same methods, but as coroutines around sqlite3 ---
class Wrapped:
    def __init__(self, real):
        self.real = real
    def __getattr__(self, name):
        value = getattr(self.real, name)
        if not callable(value):
            return value
        async def call(*args, **kw):
            await asyncio.sleep(0.001)                   # the way to the database: others may run
            result = value(*args, **kw)
            return Wrapped(result) if isinstance(result, sqlite3.Cursor) else result
        return call

class Connecting(Wrapped):
    def __init__(self, *args, **kw):
        super().__init__(sqlite3.connect(*args, **kw))
    def __await__(self):
        yield from asyncio.sleep(0.001).__await__()
        return self

fake = types.ModuleType("aiosqlite")
fake.__dict__.update({k: v for k, v in vars(sqlite3).items() if not k.startswith("__")}, connect=Connecting)
sys.modules["aiosqlite"] = fake
# --- from here on it is ordinary SQLAlchemy ---

class Base(AsyncAttrs, DeclarativeBase):
    pass

class Customer(Base):
    __tablename__ = "customer"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]
    orders: Mapped[list["Order"]] = relationship()

class Order(Base):
    __tablename__ = "orders"
    id: Mapped[int] = mapped_column(primary_key=True)
    customer_id: Mapped[int] = mapped_column(ForeignKey("customer.id"))
    total: Mapped[int]

async def main():
    path = os.path.join(tempfile.mkdtemp(), "shop.db")
    engine = create_async_engine(f"sqlite+aiosqlite:///{path}")
    SessionLocal = async_sessionmaker(engine, expire_on_commit=False)
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)    # synchronous code inside the asynchronous engine

    async with SessionLocal.begin() as session:
        session.add_all([Customer(name=n, orders=[Order(total=t) for t in ts]) for n, ts in [("Ann", [5, 7]), ("Bob", [9])]])

    async with SessionLocal() as session:
        ann = await session.get(Customer, 1)
        print("loaded:", ann.name)
        try:
            ann.orders                                   # lazy loading would have to wait here
        except MissingGreenlet as e:
            print("MissingGreenlet:", str(e).split(".")[0])
        print("awaitable:", len(await ann.awaitable_attrs.orders), "orders")

    async with SessionLocal() as session:
        stmt = select(Customer).options(selectinload(Customer.orders)).order_by(Customer.id)
        print("in advance:", [(c.name, [o.total for o in c.orders]) for c in await session.scalars(stmt)])

    async def total_of(customer_id):                     # one session for each task
        async with SessionLocal() as session:
            return await session.scalar(select(func.sum(Order.total)).where(Order.customer_id == customer_id))
    print("at the same time:", await asyncio.gather(total_of(1), total_of(2)))

    await engine.dispose()                               # so that the next session needs a new connection
    async with SessionLocal() as shared:                 # one session for two tasks: wrong
        results = await asyncio.gather(*(shared.scalar(select(func.sum(Order.total)).where(Order.customer_id == i)) for i in (1, 2)), return_exceptions=True)
        print("one session for both:", [type(r).__name__ for r in results])

    async with SessionLocal() as session:
        result = await session.stream_scalars(select(Order.total).order_by(Order.id).execution_options(yield_per=2))
        print("in portions:", [list(p) async for p in result.partitions()])
    await engine.dispose()

await main()`, out: `loaded: Ann
MissingGreenlet: greenlet_spawn has not been called; can't call await_only() here
awaitable: 2 orders
in advance: [('Ann', [5, 7]), ('Bob', [9])]
at the same time: [12, 9]
one session for both: ['int', 'InvalidRequestError']
in portions: [[5, 7], [9]]
` },
  codes: [{ title: 'PYTHON', name: "bridge.py", lib: "SQLAlchemy 2", src: `import asyncio
from greenlet import getcurrent, greenlet

class Bridge(greenlet):
    pass

async def spawn(function, *args):                        # outside: a real coroutine
    inner = Bridge(function)
    value = inner.switch(*args)                          # run normal code until it ends or wants to wait
    while not inner.dead:
        print("   outside: await for the inner code")
        try:
            result = await value
        except Exception as e:
            value = inner.throw(e)
        else:
            value = inner.switch(result)
    return value

def wait_for(coroutine):                                 # inside: called from normal code
    me = getcurrent()
    if not isinstance(me, Bridge):
        coroutine.close()
        raise RuntimeError("nobody stands outside who could await this")
    return me.parent.switch(coroutine)

async def driver(sql):                                   # the asynchronous driver
    await asyncio.sleep(0.01)
    return f"rows of [{sql}]"

def old_synchronous_code(name):                          # no async, no await
    first = wait_for(driver(f"SELECT {name}"))
    second = wait_for(driver("SELECT orders"))
    return [first, second]

async def other_task():
    for i in range(2):
        print("   other task works", i)
        await asyncio.sleep(0.004)

async def main():
    result, _ = await asyncio.gather(spawn(old_synchronous_code, "customer"), other_task())
    print(result)
    try:
        old_synchronous_code("customer")                 # called directly: like customer.orders
    except RuntimeError as e:
        print("RuntimeError:", e)

await main()`, out: `   outside: await for the inner code
   other task works 0
   other task works 1
   outside: await for the inner code
['rows of [SELECT customer]', 'rows of [SELECT orders]']
RuntimeError: nobody stands outside who could await this
` }],
  quiz: [["`customer.orders` raises `MissingGreenlet` in an async service. What is the usual reason?",["The package greenlet is not installed","The relationship was not loaded, and an attribute access cannot be awaited","The customer does not exist"],1,"Load it in advance with `selectinload`, or use `awaitable_attrs`."],["`await asyncio.gather(a(session), b(session))`. What is wrong?",["`gather` needs a list","One session has one connection and belongs to one task","Nothing, this is the purpose of async"],1,"Each task needs a session of its own."],["Does asyncio make a single query quicker?",["Yes, always","No, but others can work while it runs","Only with PostgreSQL"],1,"The gain lies in the waiting time of many tasks."]],
  cheat: ["`create_async_engine(url)`, `async_sessionmaker(engine, expire_on_commit=False)`.","`await` before execute, scalars, get, flush, commit, refresh, delete; not before `add`.","`(await session.scalars(stmt)).all()`: mind the parentheses.","`MissingGreenlet` = a hidden query. `selectinload`, `awaitable_attrs`, `refresh`.","One session per task; one engine per event loop.","`stream_scalars` with `yield_per` for large results.","`await conn.run_sync(Base.metadata.create_all)`; events on `engine.sync_engine`.","No foreign services while the session is open."],
}),
/* == end sqlalchemy-async == */
/* == bulk-performance == */
'bulk-performance': lesson({
  min: 33,
  learn: ["Write many rows with few statements","Explain insertmanyvalues and RETURNING","Update and delete without loading objects","Write an upsert that is safe under load","Read echo and the marks of the compiled cache","Find the slow place before changing anything"],
  met: ["Input", "Operation", "Result"],
  boxes: [["py","Python","code","objects, dictionaries"],["session","Session","layers","unit of work, bulk"],["cache","Compiled cache","chart","SQL text, once built"],["db","Database","db","rows, index, plan"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The weather stations", h: "Why does the import take an hour?", 
      p: ["Four hundred weather stations send their readings: station, hour, temperature. Each night a job takes over about a million rows. The first version makes an object for each line, calls `session.add` and then `session.commit()`. It runs for more than an hour, and in the morning the forecast starts with half of the data. Nobody wrote anything wrong. Each line is correct, there are only too many trips to the database, and each commit waits for the disk.",
          "In this lesson the job gets quick, step by step: fewer commits, fewer statements, no objects where none are needed. Then the job is run twice by mistake, and that must not do harm either. At the end you learn to look under the bonnet: what does SQLAlchemy send, how often, and does it have to build the SQL text anew each time? For the most important rule about speed is: measure first. Most people optimise the wrong place."],
      c: ["key","Time is lost on the way: a million small trips instead of a thousand large ones."], on: ["py"], o: {"mem":{"l":"The weather stations","c":["1,000,000 × add + commit","1 trip and 1 disk wait each","more than an hour"],"hl":[2]}},
      f: [["py","mem","good","1 trip and 1 disk wait each"]], note: "for line in file: session.add(Reading(**line)); session.commit()", m: ["1,000,000 × add + commit","1 trip and 1 disk wait each","more than an hour"] },
    { tag: "CONCEPT", n: "Four ways to write", h: "How many statements does an import need?", 
      p: ["From slow to quick. **One**: `add` and `commit` for each row, a transaction each time. **Two**: `add_all(objects)` and one commit at the end. The unit of work collects and sends in groups, but you pay for each object: creating, tracking, sorting. **Three**: `session.execute(insert(Reading), list_of_dictionaries)`. No objects, no tracking, only the statement and the values. **Four**: the bulk command of the database, `COPY` in PostgreSQL, past SQLAlchemy through the driver.",
          "The step from one to two brings the most, often a factor of fifty, for the waiting for the disk is gone. From two to three it is perhaps a factor of three to five, since Python does less. Four is worth it from millions of rows on. In exchange you lose something with each step. With way three no `relationship` cascades, no `@validates` runs, and events of the mapper stay silent. What the class normally checks, you now have to check yourself."],
      c: ["key","One commit for many rows first. Then dictionaries instead of objects. `COPY` last."], on: ["session"], o: {"mem":{"l":"Four ways to write","c":["add + commit per row → add_all → insert(…), list → COPY","fewer trips, fewer objects","quicker, but with fewer checks"],"hl":[2]}},
      f: [["session","mem","good","fewer trips, fewer objects"]], note: "session.execute(insert(Reading), [{\"station\": \"A\", \"hour\": 0, \"temp\": 7}, …])", m: ["add + commit per row → add_all → insert(…), list → COPY","fewer trips, fewer objects","quicker, but with fewer checks"] },
    { tag: "CONCEPT", n: "insertmanyvalues", h: "How do you get a thousand new ids at once?", 
      p: ["With `executemany` the driver sends one statement and many sets of values. That is quick, but no rows come back, so you do not learn the new ids. SQLAlchemy 2.0 solves this in another way: `INSERT INTO reading (…) VALUES (…), (…), (…) RETURNING id`. Up to 1,000 rows stand in one statement. This is called **insertmanyvalues**, and it is used by itself as soon as something is to be returned, so also for `add_all`, since each object needs its id.",
          "There is one difficulty: which id belongs to which row? The database does not promise the order of `RETURNING`. On PostgreSQL SQLAlchemy can sort by the counter of the key. On SQLite it cannot, and there it sends such rows **one by one** to be safe. The program shows it: 1,000 calls. The remedy is an extra column, `orm_insert_sentinel()`, that carries a number per row. If the order does not matter, `returning(Reading.id)` without sorting is enough."],
      c: ["warn","On SQLite `add_all` with generated ids sends each row on its own. Do not measure there for PostgreSQL."], on: ["session"], o: {"mem":{"l":"insertmanyvalues","c":["1,000 objects without id","VALUES (…), (…), … RETURNING id","1 or 2 statements, all ids known"],"hl":[2]}},
      f: [["session","mem","good","VALUES (…), (…), … RETURNING id"]], note: "insert(Reading).returning(Reading.id, sort_by_parameter_order=True)", m: ["1,000 objects without id","VALUES (…), (…), … RETURNING id","1 or 2 statements, all ids known"] },
    { tag: "CONCEPT", n: "Changing many rows", h: "Why load what you only want to change?", 
      p: ["All readings of station B are one degree too low. The loop loads 9,000 objects, changes them, and the flush sends 9,000 rows of `UPDATE`. `session.execute(update(Reading).where(Reading.station == \"B\").values(temp=Reading.temp + 1))` is one statement, and nothing travels. `result.rowcount` tells how many rows were hit. The same with `delete(...)`. The calculation `Reading.temp + 1` happens in the database, so it is also right if somebody else is writing at the same moment.",
          "But what about objects that the session already holds? With `synchronize_session=\"auto\"`, the standard, SQLAlchemy checks the condition in Python and changes the loaded ones too. If it cannot do this, it asks for the keys. With `False` it does nothing, and the objects keep the old value until they expire. The second form, `session.execute(update(Reading), [{\"id\": 1, \"temp\": 90}, …])`, is for many rows with **different** values: each dictionary contains the key."],
      c: ["warn","`delete()` as a statement does not know the ORM cascade. Only `ON DELETE` in the database helps then."], on: ["session"], o: {"mem":{"l":"Changing many rows","c":["9,000 objects","update().where().values()","1 statement, rowcount 9000"],"hl":[2]}},
      f: [["session","mem","good","update().where().values()"]], note: "session.execute(update(Reading).where(…).values(temp=Reading.temp + 1))", m: ["9,000 objects","update().where().values()","1 statement, rowcount 9000"] },
    { tag: "CONCEPT", n: "Upsert", h: "What if the job runs twice?", 
      p: ["The night job broke off and was started again. Half of the rows already exist. “First look, then insert or change” fails, because between looking and inserting somebody else can come. The database can do it in one step: `INSERT … ON CONFLICT (station, hour) DO UPDATE SET temp = excluded.temp`. `excluded` is the row that did not get in. The condition is a unique constraint on exactly these columns. Without it there is no conflict, only double rows.",
          "Since the syntax differs, `insert` comes from the dialect: `from sqlalchemy.dialects.postgresql import insert`, just the same for `sqlite`. Then `stmt.on_conflict_do_update(index_elements=[\"station\", \"hour\"], set_={\"temp\": stmt.excluded.temp})`. MySQL has `on_duplicate_key_update`. Add `where=Reading.temp != stmt.excluded.temp`, and unchanged rows are not written again, which spares the disk and triggers. In PostgreSQL the same key must not come twice **within one** statement, so remove duplicates in Python first."],
      c: ["warn","“First SELECT, then INSERT” has a gap between the two. An upsert has none."], bad: ["db"], o: {"mem":{"l":"Upsert","c":["(A, 0) exists","ON CONFLICT DO UPDATE","changed instead of an error"],"hl":[2]}},
      f: [["db","mem","bad","ON CONFLICT DO UPDATE"]], note: "stmt.on_conflict_do_update(index_elements=[…], set_={\"temp\": stmt.excluded.temp})", m: ["(A, 0) exists","ON CONFLICT DO UPDATE","changed instead of an error"] },
    { tag: "PROBLEM", n: "RETURNING and its surprises", h: "Why is a row missing from the answer?", 
      p: ["`RETURNING` gives back what was written, with ids, defaults and calculated columns, and spares a `SELECT` afterwards. With an upsert there is a trap. `on_conflict_do_nothing().returning(Reading.id)` returns only the rows that were really **inserted**. For those that already existed nothing comes. Whoever takes the ids from there has fewer than expected, and `zip` with the list assigns them wrongly, without an error. The same goes for an update with a `where` that did not apply.",
          "So either fetch the missing ids with a second query by the natural key, `where(tuple_(station, hour).in_(...))`, or use `do_update` with a harmless assignment such as `set_={\"station\": stmt.excluded.station}`. Then each row comes back, but each is also written. With the ORM, `returning(Reading)` gives complete objects. If they are already in the session, they keep their old values, unless you add `.execution_options(populate_existing=True)`."],
      c: ["warn","`DO NOTHING … RETURNING` is silent about rows that already existed. Never `zip` the result."], on: ["db"], o: {"mem":{"l":"RETURNING and its surprises","c":["3 rows, 2 exist","do_nothing().returning(id)","1 id"],"hl":[2]}},
      f: [["db","mem","good","do_nothing().returning(id)"]], note: "stmt.returning(Reading).execution_options(populate_existing=True)", m: ["3 rows, 2 exist","do_nothing().returning(id)","1 id"] },
    { tag: "SOLUTION", n: "Portions", h: "How large should a portion be?", 
      p: ["A million dictionaries in one list are perhaps 400 MB. So the job reads the file as a generator and works in portions: `for part in itertools.batched(rows, 5000): session.execute(insert(Reading), part)`. Larger portions bring little more, since the trip is no longer what costs. But they need more memory, and a statement may only have a limited number of parameters, 65,535 in PostgreSQL. SQLAlchemy takes care of that itself and divides if necessary.",
          "And the commit? One at the end means all or nothing, but a long transaction with locks, and after an error at row 990,000 everything begins again. A commit per portion means short transactions, but after a break half is there. Together with an upsert this is no problem: simply start again. If you work with objects, call `session.flush()` and `session.expunge_all()` after each portion, otherwise everything that is still referenced somewhere stays in the session."],
      c: ["key","Portions of some thousands, a commit per portion, and an upsert so that a restart is harmless."], on: ["py"], o: {"mem":{"l":"Portions","c":["generator","batched(rows, 5000)","200 statements, constant memory"],"hl":[2]}},
      f: [["py","mem","good","batched(rows, 5000)"]], note: "for part in batched(rows, 5000): session.execute(stmt, part); session.commit()", m: ["generator","batched(rows, 5000)","200 statements, constant memory"] },
    { tag: "CONCEPT", n: "echo", h: "What is really sent?", 
      p: ["`create_engine(url, echo=True)` prints each statement with its parameters. That is the quickest way to see an N+1, a missing `where` or an unexpected `SELECT` after a commit. `echo` is only a shortcut for the logger `sqlalchemy.engine` at the level `INFO`. In a real application set the logger itself, then the lines go where the others go. With `DEBUG` the result rows come too, and then your customers' data stand in the log.",
          "Parameters may contain passwords and addresses, so `hide_parameters=True` belongs in production. It also hides them in error messages. For one single place there is `execution_options(logging_token=\"import\")` on a connection, which writes a word in front of each line. And there is the event `before_cursor_execute`, the best place for counting in tests and for measuring times. You can sum up by SQL text: a query that takes 2 ms but comes 3,000 times is the real problem."],
      c: ["key","`echo` shows it by eye, the logger in operation, the event in tests."], on: ["cache"], o: {"mem":{"l":"echo","c":["statement","logger sqlalchemy.engine","SQL, parameters, a mark in brackets"],"hl":[2]}},
      f: [["cache","mem","good","logger sqlalchemy.engine"]], note: "create_engine(url, echo=True, hide_parameters=True)", m: ["statement","logger sqlalchemy.engine","SQL, parameters, a mark in brackets"] },
    { tag: "THEORY", n: "The compiled cache", h: "What does “cached since” mean?", 
      p: ["Building the SQL text from the Python expression costs more time than you would think, often more than a small query itself. So the engine keeps the finished text: a dictionary with up to 500 entries, `query_cache_size`. The key is the **structure** of the statement: which columns, which joins, which conditions. The values do not belong to it, they are parameters. In the log you read `[generated in 0.0003s]` the first time and `[cached since 2.1s ago]` from then on.",
          "`in_([1, 2, 3])` is also stored only once, no matter how many values it has, because the question marks are filled in only at the end. The cache is spoiled by whatever puts values into the text: `text(f\"id = {i}\")` or `literal_column`. Then each statement is new, the cache fills up, and useful entries are thrown out. The mark `[no key]` means that a part, often a type you wrote yourself, cannot be stored: `cache_ok = True` is missing there."],
      c: ["warn","Values in an f-string give a new SQL text each time. The cache is useless, and SQL injection is possible."], on: ["cache"], o: {"mem":{"l":"The compiled cache","c":["select … where id == 1, id == 2","same structure","generated once, then cached"],"hl":[2]}},
      f: [["cache","mem","good","same structure"]], note: "[cached since 0.0007s ago] ('A', 2, 0)", m: ["select … where id == 1, id == 2","same structure","generated once, then cached"] },
    { tag: "PROBLEM", n: "Where is the time?", h: "What do you do before optimising?", 
      p: ["“The ORM is slow” is seldom the right finding. Measure in this order. **How many** queries does a request send? Fifty are N+1, and no index helps. **How long** does each take in the database? One of 800 ms needs a better plan. **How many rows** come, and what happens to them? If the query takes 10 ms and the line 400 ms, it is the building of objects. A profiler such as `cProfile` shows this at a glance: much time in `loading.py` means too many objects.",
          "For each finding there is another remedy. Many queries: load in advance, or collect. A slow query: read the plan, set an index, change the query. Many objects: fetch columns instead of entities, `select(Reading.hour, Reading.temp)`, or aggregate in the database. And waiting for a connection: transactions are too long or the pool is too small. If you begin without measuring, you usually put in a cache, and then you have two problems."],
      c: ["key","Count the queries, then time them, then count the rows. Only then change something."], bad: ["cache"], o: {"mem":{"l":"Where is the time?","c":["400 ms per request","50 queries? slow plan? 20,000 objects?","three findings, three remedies"],"hl":[2]}},
      f: [["cache","mem","bad","50 queries? slow plan? 20,000 objects?"]], note: "python -m cProfile -s cumtime import_job.py", m: ["400 ms per request","50 queries? slow plan? 20,000 objects?","three findings, three remedies"] },
    { tag: "CONCEPT", n: "The plan and the index", h: "How does the database find the rows?", 
      p: ["`EXPLAIN` in front of a query shows the plan: `SCAN reading` means reading everything, `SEARCH … USING INDEX` a jump to the place. In PostgreSQL take `EXPLAIN (ANALYZE, BUFFERS)`, which really runs the query and shows the estimated and actual number of rows. If the two are far apart, statistics are missing. In the model you write an index as `Index(\"ix_station_hour\", \"station\", \"hour\")` in `__table_args__`, or `index=True` on a column.",
          "The order of the columns matters: first those with `=`, then the one with a range or the sorting. An index on `(station, hour)` helps for “station A” and for “station A since yesterday”, but not for “all since yesterday”. Each index makes writing slower, since it has to be kept up to date. For a very large first import it is worth creating the indexes afterwards. And a foreign key gets no index of its own in PostgreSQL: that is the one most often forgotten."],
      c: ["warn","PostgreSQL does not create an index for a foreign key. Without it each join and each delete reads the whole table."], on: ["db"], o: {"mem":{"l":"The plan and the index","c":["where station = 'A' and temp > 25","index (station, temp)","SEARCH instead of SCAN"],"hl":[2]}},
      f: [["db","mem","good","index (station, temp)"]], note: "__table_args__ = (Index(\"ix_station_hour\", \"station\", \"hour\"),)", m: ["where station = 'A' and temp > 25","index (station, temp)","SEARCH instead of SCAN"] },
    { tag: "CONCEPT", n: "Reading quickly", h: "What if you only need numbers?", 
      p: ["An entity costs: identity map, state, a history for changes. For a chart with 50,000 points you need none of this. `session.execute(select(Reading.hour, Reading.temp))` gives light rows, several times quicker than objects. `result.mappings()` makes dictionaries of them for JSON, and `result.tuples()` helps the type checker. For reading only, a session without autoflush is enough, or directly a connection of the engine. And of course: `select(func.avg(...)).group_by(...)`, if in the end only the average is shown.",
          "Wide columns are the second point. If a table has a column with 200 KB of raw data, then `select(Reading)` fetches it with each row. `deferred` in the mapping, or `load_only(Reading.hour, Reading.temp)` in the query, leaves it out until somebody touches it. In a loop this would be N+1 again, so use `raiseload=True`. And for results that are too large for the memory: `yield_per=1000`, as in the lesson on loading."],
      c: ["key","Entities for changing, columns for showing, aggregates for summing up."], on: ["py"], o: {"mem":{"l":"Reading quickly","c":["50,000 points for a chart","select(columns)","rows without tracking"],"hl":[2]}},
      f: [["py","mem","good","select(columns)"]], note: "session.execute(select(Reading.hour, Reading.temp)).mappings()", m: ["50,000 points for a chart","select(columns)","rows without tracking"] },
    { tag: "RECAP", n: "The job after the change", h: "What do we keep?", 
      p: ["The job reads the file as a generator, removes duplicates within a portion, and sends 5,000 rows each with an upsert. It commits per portion. If it breaks off, it is started again, and nothing happens twice. From more than an hour it has come down to about a minute, with constant memory. A test counts the statements, so that nobody brings back the loop by mistake. The night shift no longer gets any calls.",
          "In an interview tell it in this order: first the commit in the loop, then the number of statements, then the objects, last the special command. Explain `insertmanyvalues` with the question of how to get the ids. For “the job must be repeatable” say unique constraint and upsert. And with every question about speed, begin with the same sentence: “I would first measure how many queries there are and how long each one takes.” This is what the other person wants to hear."],
      c: ["key","Measure, collect, no objects for mass data, upsert against repetition."], on: ["session"], o: {"mem":{"l":"The job after the change","c":["file","batched → upsert → commit","a minute, repeatable"],"hl":[2]}},
      f: [["session","mem","good","batched → upsert → commit"]], note: "for part in batched(rows, 5000): session.execute(upsert, part); session.commit()", m: ["file","batched → upsert → commit","a minute, repeatable"],
      table: [["Task","Tool"],["insert many rows","`session.execute(insert(X), rows)`"],["with new ids","`.returning(X.id, sort_by_parameter_order=True)`"],["change many in the same way","`update(X).where(…).values(…)`"],["change many differently","`update(X)` with a list including keys"],["insert or change","`on_conflict_do_update`"],["see what happens","`echo`, events, `EXPLAIN`"]] },
  ],
  code: { title: 'PYTHON', name: "stations.py", lib: "SQLAlchemy 2", src: `from sqlalchemy import UniqueConstraint, create_engine, event, insert, select, update
from sqlalchemy.dialects.sqlite import insert as upsert
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column, orm_insert_sentinel

class Base(DeclarativeBase):
    pass

class Reading(Base):
    __tablename__ = "reading"
    __table_args__ = (UniqueConstraint("station", "hour"),)
    id: Mapped[int] = mapped_column(primary_key=True)
    station: Mapped[str]
    hour: Mapped[int]
    temp: Mapped[int]

class Marked(Base):                                      # the same with a helper column
    __tablename__ = "marked"
    id: Mapped[int] = mapped_column(primary_key=True)
    temp: Mapped[int]
    _nr: Mapped[int] = orm_insert_sentinel()

engine = create_engine("sqlite://", insertmanyvalues_page_size=500)
Base.metadata.create_all(engine)
sent = []                                                # (number of calls to the driver, executemany?)

@event.listens_for(engine, "before_cursor_execute")
def remember(conn, cursor, sql, params, context, many):
    sent.append((" ".join(sql.split())[:34], many))

def show(title):
    print(f"{title:<22}{len(sent):>5} calls  executemany={sent[-1][1]}")
    sent.clear()

def rows(station, n=1000):
    return [{"station": station, "hour": h, "temp": h % 30} for h in range(n)]

with Session(engine) as s:
    for r in rows("A"):                                  # each row on its own
        s.add(Reading(**r))
        s.flush()
    show("flush in the loop")

    s.add_all([Reading(**r) for r in rows("B")])         # objects, one flush
    s.flush()
    show("add_all, one flush")

    s.add_all([Marked(temp=r["temp"]) for r in rows("B")])
    s.flush()
    show("the same + sentinel")

    s.execute(insert(Reading), rows("C"))                # dictionaries, no objects
    show("insert with a list")

    ids = s.scalars(insert(Reading).returning(Reading.id), rows("D")).all()
    show("list + returning")
    print("   ids:", min(ids), "to", max(ids))
    s.commit()

    b0 = s.scalars(select(Reading).where(Reading.station == "B", Reading.hour == 0)).one()
    sent.clear()
    result = s.execute(update(Reading).where(Reading.station == "B").values(temp=Reading.temp + 1))
    show("update with where")
    print("   changed:", result.rowcount, "rows, the loaded object knows:", b0.temp)
    s.execute(update(Reading), [{"id": 1, "temp": 90}, {"id": 2, "temp": 91}])
    show("update by key")

    new = [{"station": "A", "hour": 0, "temp": 5}, {"station": "A", "hour": 1, "temp": 91}, {"station": "A", "hour": 5000, "temp": 7}]
    stmt = upsert(Reading).values(new)
    stmt = stmt.on_conflict_do_update(index_elements=["station", "hour"], set_={"temp": stmt.excluded.temp},
                                      where=Reading.temp != stmt.excluded.temp).returning(Reading.hour, Reading.temp)
    print("upsert, really changed:", s.execute(stmt).all())
    same = upsert(Reading).values(new).on_conflict_do_nothing().returning(Reading.id)
    print("do nothing returns:", s.execute(same).all())
    s.commit()`, out: `flush in the loop      1000 calls  executemany=False
add_all, one flush     1000 calls  executemany=True
the same + sentinel       2 calls  executemany=True
insert with a list        1 calls  executemany=True
list + returning          2 calls  executemany=True
   ids: 3001 to 4000
update with where         1 calls  executemany=False
   changed: 1000 rows, the loaded object knows: 1
update by key             1 calls  executemany=True
upsert, really changed: [(0, 5), (5000, 7)]
do nothing returns: []
` },
  codes: [{ title: 'PYTHON', name: "under_the_bonnet.py", lib: "SQLAlchemy 2", src: `import logging, re, sys, time
from sqlalchemy import column, create_engine, event, func, select, table, text

engine = create_engine("sqlite://", echo=False)
reading = table("reading", column("id"), column("station"), column("temp"))
with engine.begin() as c:
    c.execute(text("CREATE TABLE reading (id INTEGER PRIMARY KEY, station TEXT, temp INTEGER)"))
    c.execute(reading.insert(), [{"station": "ABCD"[i % 4], "temp": i % 30} for i in range(20_000)])

compiled = []
event.listen(engine, "after_cursor_execute", lambda conn, cur, sql, p, ctx, many: compiled.append(ctx.cache_hit.name))

def hits(title, statements):
    compiled.clear()
    with engine.connect() as c:
        for stmt in statements:
            c.execute(stmt).all()
    print(f"{title:<28}", {k: compiled.count(k) for k in dict.fromkeys(compiled)})

hits("value as a parameter", [select(reading.c.id).where(reading.c.id == i) for i in range(50)])
hits("in_ with 1 to 50 values", [select(reading.c.id).where(reading.c.id.in_(range(n))) for n in range(1, 51)])
hits("f-string in text()", [select(reading.c.id).where(text(f"id = {i}")) for i in range(50)])

# --- a stopwatch for every query ---
stats = {}

@event.listens_for(engine, "before_cursor_execute")
def start(conn, cursor, sql, params, context, many):
    context.started = time.perf_counter()

@event.listens_for(engine, "after_cursor_execute")
def stop(conn, cursor, sql, params, context, many):
    n, total = stats.get(sql, (0, 0.0))
    stats[sql] = n + 1, total + time.perf_counter() - context.started

with engine.connect() as c:
    for i in range(300):
        c.execute(select(reading.c.temp).where(reading.c.id == i)).all()
    for s in "ABCD":
        c.execute(select(func.avg(reading.c.temp)).where(reading.c.station == s)).all()
for sql, (n, total) in sorted(stats.items(), key=lambda kv: -kv[1][0]):
    print(f"{n:>4} times  {' '.join(sql.split())}")

def plan(stmt):
    sql = str(stmt.compile(engine, compile_kwargs={"literal_binds": True}))
    with engine.connect() as c:
        return c.execute(text("EXPLAIN QUERY PLAN " + sql)).all()[0][-1]
query = select(func.count()).select_from(reading).where(reading.c.station == "A", reading.c.temp > 25)
print("before:", plan(query))
with engine.begin() as c:
    c.execute(text("CREATE INDEX ix_station_temp ON reading (station, temp)"))
print("after: ", plan(query))

# --- what echo prints ---
log = logging.getLogger("sqlalchemy.engine.Engine")
handler = logging.StreamHandler(sys.stdout)
handler.format = lambda r: re.sub(r"\\d[\\d.e-]*s", "…s", "   " + " ".join(r.getMessage().split()))    # one line, without the times
handler.addFilter(lambda r: not r.getMessage().startswith(("BEGIN", "ROLLBACK")))
log.addHandler(handler); log.setLevel(logging.INFO); log.propagate = False
with engine.connect() as c:
    for i in (1, 2):
        c.execute(select(reading.c.temp).where(reading.c.station == "A").limit(i))`, out: `value as a parameter         {'CACHE_MISS': 1, 'CACHE_HIT': 49}
in_ with 1 to 50 values      {'CACHE_MISS': 1, 'CACHE_HIT': 49}
f-string in text()           {'CACHE_MISS': 50}
 300 times  SELECT reading."temp" FROM reading WHERE reading.id = ?
   4 times  SELECT avg(reading."temp") AS avg_1 FROM reading WHERE reading.station = ?
before: SCAN reading
after:  SEARCH reading USING COVERING INDEX ix_station_temp (station=? AND temp>?)
   SELECT reading."temp" FROM reading WHERE reading.station = ? LIMIT ? OFFSET ?
   [generated in …s] ('A', 1, 0)
   SELECT reading."temp" FROM reading WHERE reading.station = ? LIMIT ? OFFSET ?
   [cached since …s ago] ('A', 2, 0)
` }],
  quiz: [["An import calls `session.commit()` after each of 100,000 rows. What helps most?",["A larger pool","One commit for many rows","An index"],1,"Each commit waits for the disk. That waiting disappears first."],["`insert(…).on_conflict_do_nothing().returning(X.id)` for three rows, two already exist. How many ids come back?",["Three","One","None"],1,"Only rows that were really inserted are returned."],["The log shows `[generated in …]` for each query of a loop, never `[cached since …]`. What is the likely reason?",["Values are written into the SQL text","The database is slow","The session was closed"],0,"The key of the cache is the structure. Values belong in parameters."]],
  cheat: ["`session.execute(insert(X), rows)`: many rows, no objects.","`returning(X.id, sort_by_parameter_order=True)`: ids in the right order.","`update(X).where(…).values(n=X.n + 1)`: one statement, `rowcount`.","Upsert: `insert` of the dialect, unique constraint, `stmt.excluded`.","`DO NOTHING … RETURNING` leaves out rows that already existed.","`batched(rows, 5000)`, a commit per portion.","`echo=True`; `[generated in]` new, `[cached since]` from the cache.","First count queries, then time them, then count rows."],
}),
/* == end bulk-performance == */
/* == alembic-deep == */
'alembic-deep': lesson({
  min: 34,
  learn: ["Explain revisions, heads and the version table","Read what autogenerate finds and what it misses","Merge two branches","Move data safely in a migration","Change a schema without stopping the service","Test migrations before they run in production"],
  met: ["Input", "Operation", "Result"],
  boxes: [["model","Models","code","what should be"],["mig","Migrations","layers","steps with a parent"],["db","Database","db","alembic_version"],["app","Service","route","old and new version"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The gym", h: "Who changed the table?", 
      p: ["A gym has a member administration with 80,000 members. The developer adds a column `email` to the model, starts the program at home, and it works, since they typed the `ALTER TABLE` by hand there. In production the column is missing, and each request fails. On the test system there is a column called `mail`, and nobody knows from whom. Three databases, three states, and the code knows only one.",
          "`Base.metadata.create_all()` does not help here. It creates missing tables but never changes an existing one. What is needed is a history: each change to the schema is a file, has a number, lies in Git beside the code, and is applied everywhere in the same order. This is Alembic, made by the author of SQLAlchemy. This lesson shows how it works inside, where its automatic part ends, and how to change a table while 80,000 members use it."],
      c: ["key","The schema is code. Each change is a file in Git and runs everywhere in the same order."], on: ["db"], o: {"mem":{"l":"The gym","c":["home, test, production","ALTER by hand","three different states"],"hl":[2]}},
      f: [["db","mem","good","ALTER by hand"]], note: "# create_all() never changes an existing table", m: ["home, test, production","ALTER by hand","three different states"] },
    { tag: "CONCEPT", n: "Revisions", h: "How does Alembic know what is missing?", 
      p: ["A migration is a Python file with `revision = \"b1\"`, `down_revision = \"a1\"`, a function `upgrade()` and a function `downgrade()`. Through `down_revision` each points at its predecessor, so the files form a chain, no matter what they are called. The newest one without a successor is the **head**. In the database there is a small table, `alembic_version`, usually with one row: the revision that was applied last. `alembic upgrade head` goes from there to the head, file by file.",
          "So Alembic does **not** look at your tables. It believes the version table. If somebody has added a column by hand, the next migration fails with “duplicate column”, or the state is quietly different. For an existing database without a history there is `alembic stamp head`: it only writes the number and runs nothing. `alembic current` shows the state of the database, `alembic history` the chain, `alembic heads` the ends."],
      c: ["key","A chain of files, and one row in the database that says how far it is."], on: ["mig"], o: {"mem":{"l":"Revisions","c":["alembic_version = a1","upgrade head","b1, then c1, then version = c1"],"hl":[2]}},
      f: [["mig","mem","good","upgrade head"]], note: "alembic revision -m \"add email\"; alembic upgrade head; alembic current", m: ["alembic_version = a1","upgrade head","b1, then c1, then version = c1"] },
    { tag: "CONCEPT", n: "Autogenerate", h: "How does the computer write the migration?", 
      p: ["`alembic revision --autogenerate -m \"email\"` compares two things: the real database and the `metadata` of your models. The difference is written as operations. For this `env.py` needs `target_metadata = Base.metadata`, and **all** modules with models must be imported there. If one is missing, Alembic believes that its tables are superfluous and suggests `op.drop_table`. That is the most common shock for beginners, and the reason why nobody runs such a file unread.",
          "It finds new and removed tables and columns, `nullable`, indexes, unique constraints with names, foreign keys, and changed types as well, since 1.12 by default. It is a **suggestion**, as the line “please adjust!” in the file says. Read each line, add what is missing, and delete what is wrong. A good check in CI is `alembic check`: it fails if the models and the migrations do not fit together, so if somebody forgot to write one."],
      c: ["warn","`drop_table` in a generated file usually means: a model was not imported in `env.py`."], on: ["model"], o: {"mem":{"l":"Autogenerate","c":["models","compare with the database","op.add_column, op.create_index …"],"hl":[2]}},
      f: [["model","mem","good","compare with the database"]], note: "target_metadata = Base.metadata; alembic revision --autogenerate -m \"email\"; alembic check", m: ["models","compare with the database","op.add_column, op.create_index …"] },
    { tag: "PROBLEM", n: "What it does not see", h: "Where is autogenerate wrong?", 
      p: ["The model used to say `name`, now it says `full_name`. For you this is a new name. Autogenerate sees that one column is missing and another is too many: `add_column(\"full_name\")` and `drop_column(\"name\")`. If you run this, **80,000 names are gone**, and there is no error message. Correct is `op.alter_column(\"member\", \"name\", new_column_name=\"full_name\")`. The same goes for renamed tables. No tool can guess this, since both cases look the same from outside.",
          "It also does not see: `CHECK` constraints, changes of `server_default` unless `compare_server_default` is on, new values of a PostgreSQL `ENUM`, triggers, views, functions, rights. And without names for constraints you cannot remove them later, because each database invents its own. So give the metadata a `naming_convention` right at the start of a project. Changing it later means renaming all of them in all databases."],
      c: ["warn","A new name looks like “delete and add”. Whoever runs that loses the data."], bad: ["model"], o: {"mem":{"l":"What it does not see","c":["name → full_name","autogenerate","add_column + drop_column: data lost"],"hl":[2]}},
      f: [["model","mem","bad","autogenerate"]], note: "op.alter_column(\"member\", \"name\", new_column_name=\"full_name\")", m: ["name → full_name","autogenerate","add_column + drop_column: data lost"] },
    { tag: "CONCEPT", n: "Two heads", h: "What if two people make a migration?", 
      p: ["Ann and Ben both start from `a1`. Ann makes `b1` with `email`, Ben makes `b2` with `phone`. Git merges both without a conflict, since they are two different files. Then `alembic upgrade head` says: “Multiple head revisions are present”. The chain has two ends, and Alembic does not know which one you mean. `alembic merge heads -m \"merge\"` makes a file with `down_revision = (\"b1\", \"b2\")` and an empty `upgrade`. It joins the two ends, nothing more.",
          "The other way is to change `down_revision` of the newer file to `\"b1\"`, as long as it has not run anywhere yet. The history then stays a straight line. In both cases think about the contents: if both change the same column, then a merge without an error does not help. A test in CI that there is exactly one head catches this before the deployment, not during it. Real, lasting branches with `branch_labels` exist too, for plugins with tables of their own; you will seldom need them."],
      c: ["key","Two heads: `alembic merge heads`, or hang the newer file behind the other one."], on: ["mig"], o: {"mem":{"l":"Two heads","c":["a1 → b1, a1 → b2","merge heads","c1 with down_revision = (\"b1\", \"b2\")"],"hl":[2]}},
      f: [["mig","mem","good","merge heads"]], note: "alembic heads; alembic merge heads -m \"email and phone\"", m: ["a1 → b1, a1 → b2","merge heads","c1 with down_revision = (\"b1\", \"b2\")"] },
    { tag: "PROBLEM", n: "Broken off halfway", h: "Is a migration a transaction?", 
      p: ["In PostgreSQL, yes. `CREATE TABLE` and `ALTER TABLE` belong to the transaction. If the third step fails, the first two are undone, and the version stays as it was. In MySQL and Oracle, each such command commits at once. If the third step fails, the first two **remain**, but the version table still shows the old number. The next attempt fails at step one with “duplicate column”. SQLite with the usual driver settings behaves the same, and the program shows it: the version is `c1`, but the column `level` is there.",
          "So keep migrations small: one change per file, and schema and data apart. With `transaction_per_migration=True` in `env.py` each file gets its own transaction instead of one for all. In PostgreSQL some commands are not allowed in a transaction at all, above all `CREATE INDEX CONCURRENTLY`. For these there is `with op.get_context().autocommit_block():`. After a break in such a place, look at the database first, and repair by hand, before you start again."],
      c: ["warn","In MySQL a broken migration leaves half of it behind. One change per file."], bad: ["db"], o: {"mem":{"l":"Broken off halfway","c":["add_column ok, UPDATE fails","no transaction for DDL","column there, version old"],"hl":[2]}},
      f: [["db","mem","bad","no transaction for DDL"]], note: "with op.get_context().autocommit_block(): op.create_index(…, postgresql_concurrently=True)", m: ["add_column ok, UPDATE fails","no transaction for DDL","column there, version old"] },
    { tag: "CONCEPT", n: "Moving data", h: "How do you fill the new column?", 
      p: ["Often the schema is only half of it: the new column has to be filled with values from the old one. Do **not** import your models for this. The migration has to run in two years as well, and by then `Member` has other columns, so that `select(Member)` asks for things that do not exist yet at this point. Describe in the file itself what you need: `member = sa.table(\"member\", sa.column(\"id\"), sa.column(\"name\"))`, and work with `op.get_bind()` or `op.execute(...)`.",
          "Small tables are changed with one `UPDATE`. In large ones that is a transaction of minutes which locks all rows and fills the log. So work in portions by key, a few thousand at a time, with a commit each. That does not fit well into a migration, which is a transaction itself. Therefore large amounts of data are moved by a separate script or a background job that can be stopped and started again. The migration only prepares the place."],
      c: ["warn","Never import models into a migration. They change, the file must stay as it is."], on: ["mig"], o: {"mem":{"l":"Moving data","c":["sa.table(\"member\", …) in the file","UPDATE in portions","runs in two years too"],"hl":[2]}},
      f: [["mig","mem","good","UPDATE in portions"]], note: "member = sa.table(\"member\", sa.column(\"id\"), sa.column(\"name\"), sa.column(\"full_name\"))", m: ["sa.table(\"member\", …) in the file","UPDATE in portions","runs in two years too"] },
    { tag: "THEORY", n: "Without a pause", h: "Why is a correct migration dangerous?", 
      p: ["During a deployment the old and the new version of the service run **at the same time**, for minutes, if there are several servers. The database exists only once. If the migration renames `name` to `full_name`, the old version fails at once. If you deploy the code first, the new version fails until the migration has run. There is no right order for this one step. It has to be divided into steps, each of which suits the version before **and** the version after.",
          "A rule results from this: a migration must be compatible with the code that is running at the moment. Adding is harmless: a new table, a new column that may be `NULL` or has a default. Removing and renaming are not. And going back is part of it too: if the new version has an error, you want to put the old one back without undoing the database. This works only if everything is still there that the old one needs."],
      c: ["warn","Old and new code run at the same time against one database. A rename breaks one of the two."], bad: ["app"], o: {"mem":{"l":"Without a pause","c":["rename in one step","old version: SELECT name","error until the last server is new"],"hl":[2]}},
      f: [["app","mem","bad","old version: SELECT name"]], note: "# add: harmless; rename, drop, NOT NULL: in several steps", m: ["rename in one step","old version: SELECT name","error until the last server is new"] },
    { tag: "SOLUTION", n: "Expand and contract", h: "How do you rename without a pause?", 
      p: ["**Expand**: a migration adds `full_name`, nullable. The old code notices nothing. **Write both**: version 2 writes to `name` and `full_name` and still reads `name`. **Backfill**: a job copies the old rows in portions. **Switch**: version 3 reads `full_name`, but still writes both, so that you can go back. **Contract**: version 4 no longer knows `name`, and only when it runs everywhere does the last migration remove the column.",
          "That is five deployments for one name, and it often takes a week. For a table with 80,000 members that all use the service, it is worth it. For an internal tool with a maintenance window on Sunday it is not: announce ten minutes and do it in one step. The second program plays it through, with an old and a new version working after each step. Sometimes the best answer is not to rename at all: `mapped_column(\"name\")` gives the attribute a new name in Python only."],
      c: ["key","Add, write both, copy, switch, remove. After each step old and new code both work."], on: ["app"], o: {"mem":{"l":"Expand and contract","c":["name","expand → backfill → contract","full_name, no failed request"],"hl":[2]}},
      f: [["app","mem","good","expand → backfill → contract"]], note: "full_name: Mapped[str] = mapped_column(\"name\")   # new name in Python only", m: ["name","expand → backfill → contract","full_name, no failed request"] },
    { tag: "CONCEPT", n: "Locks", h: "Why did a tiny ALTER stop everything?", 
      p: ["In PostgreSQL `ALTER TABLE` needs the strongest lock. Adding a column takes milliseconds, but it has to wait until all running queries on this table are finished. And while it waits, **all new queries queue up behind it**. A report that runs for ten minutes, plus a tiny `ALTER`, and the service stands still for ten minutes. So set `SET lock_timeout = '2s'` at the beginning: rather let the migration fail and try again later.",
          "Some commands also hold the lock for a long time. `CREATE INDEX` blocks writing, `CONCURRENTLY` does not. `SET NOT NULL` checks all rows. It is gentler to add a `CHECK (… IS NOT NULL) NOT VALID` first, then `VALIDATE CONSTRAINT`, which allows reading and writing. For foreign keys it is just the same. A new column with a constant default is quick since PostgreSQL 11. With a default such as `random()` the whole table is rewritten."],
      c: ["warn","A waiting `ALTER TABLE` holds up all queries that come after it. Set `lock_timeout`."], on: ["db"], o: {"mem":{"l":"Locks","c":["long report, then ALTER, then 500 requests","all wait in line","standstill"],"hl":[2]}},
      f: [["db","mem","good","all wait in line"]], note: "op.execute(\"SET lock_timeout = '2s'\")", m: ["long report, then ALTER, then 500 requests","all wait in line","standstill"] },
    { tag: "CONCEPT", n: "SQLite and batch", h: "What if the database cannot change a column?", 
      p: ["SQLite knows only a few forms of `ALTER TABLE`. It can add, rename and, in newer versions, remove columns. It cannot change a type or add a constraint. Alembic goes around this with `with op.batch_alter_table(\"member\") as batch:`. It creates a new table with the wanted form, copies all rows over, deletes the old table and gives the new one its name. With `render_as_batch=True` in `env.py`, autogenerate writes this form by itself.",
          "This matters if you test on SQLite and work on PostgreSQL. That is tempting, since SQLite needs no server. But then you test other SQL than the one that runs later: other types, other locks, batch instead of `ALTER`. For migrations take the same database in tests as in operation, in a container for example. SQLite is right if your program really runs on SQLite, such as an app on a phone or a small tool."],
      c: ["key","`batch_alter_table`: new table, copy, delete, rename. Test migrations on the real kind of database."], on: ["db"], o: {"mem":{"l":"SQLite and batch","c":["change a type in SQLite","batch_alter_table","_alembic_tmp_member, copied, renamed"],"hl":[2]}},
      f: [["db","mem","good","batch_alter_table"]], note: "with op.batch_alter_table(\"member\") as batch: batch.alter_column(\"level\", type_=sa.String(10))", m: ["change a type in SQLite","batch_alter_table","_alembic_tmp_member, copied, renamed"] },
    { tag: "CONCEPT", n: "Down again", h: "Is downgrade a safety net?", 
      p: ["Each file has a `downgrade`. While developing it is very practical: up, down, change, up again. In production it is seldom the way out. What `drop_column` has removed is not brought back by `add_column`; the column is there, the data are not. And what members have entered since the change would get lost. So the usual way in operation is **forwards**: a new migration that repairs. And before a contract step, a backup that somebody has restored for a test.",
          "So why write it anyway? Because it forces you to think: if there is no way back, you know that this step needs special care. In that case write `raise NotImplementedError(\"the names are gone\")` honestly instead of an empty function that pretends all is well. With expand and contract you need it less, for you can always put the old code back without touching the database. That is the real safety net."],
      c: ["warn","`downgrade` brings back the column, not the data."], on: ["mig"], o: {"mem":{"l":"Down again","c":["drop_column → downgrade","add_column","the column is there, empty"],"hl":[2]}},
      f: [["mig","mem","good","add_column"]], note: "def downgrade(): raise NotImplementedError(\"the old names are gone\")", m: ["drop_column → downgrade","add_column","the column is there, empty"] },
    { tag: "CONCEPT", n: "Running and testing", h: "Who runs the migrations?", 
      p: ["Not the application at startup. If eight servers start at the same time, all eight run `upgrade head`. One wins, the others fail or wait. Better a separate step in the deployment, once, before the new version starts. If it fails, the old one simply goes on running. With `alembic upgrade head --sql` you get the SQL as text without a connection, for places where only a database administrator may touch production.",
          "Three tests catch nearly everything. **From empty to head**: all files run through. **Model equals schema**: `alembic check`, nothing is missing. **Exactly one head**. A fourth is worth it for changes to data: go to the revision before, insert rows with the odd cases, no name, two spaces, umlauts, then migrate and look at the result. The package `pytest-alembic` brings the first three ready-made. And for large tables: try it on a copy of production, and measure the time."],
      c: ["key","One separate step in the deployment. Tests: empty to head, `alembic check`, one head."], on: ["app"], o: {"mem":{"l":"Running and testing","c":["8 servers start","upgrade in each","race; better once, before"],"hl":[2]}},
      f: [["app","mem","good","upgrade in each"]], note: "alembic upgrade head --sql > change.sql", m: ["8 servers start","upgrade in each","race; better once, before"] },
    { tag: "RECAP", n: "The gym today", h: "What do we keep?", 
      p: ["Each change is a small file in Git. Autogenerate writes the draft, a person reads each line, above all those with `drop`. CI checks that there is one head and that the models fit. Data are moved by a job in portions. What must not stop is changed with expand and contract. The rename of `name` took a week, and not a single member noticed. The column `mail` on the test system is gone as well, since the test database is now built from the migrations.",
          "In an interview the question is usually: “How do you rename a column without downtime?” Say first **why** one step is not enough: old and new code run at the same time. Then the five steps. Add the two traps, locks in PostgreSQL and the transaction that MySQL does not have. And if you are asked about autogenerate: it is a good draft writer that knows nothing about your intentions. This is also true for other tools."],
      c: ["key","Small files, read before running, always compatible with the code that is running."], on: ["mig"], o: {"mem":{"l":"The gym today","c":["expand","write both, backfill, switch","contract"],"hl":[2]}},
      f: [["mig","mem","good","write both, backfill, switch"]], note: "alembic upgrade head   # once, before the new version starts", m: ["expand","write both, backfill, switch","contract"],
      table: [["Situation","What to do"],["old database without a history","`alembic stamp head`"],["two heads","`alembic merge heads`"],["rename","`alter_column`, or expand and contract"],["large table to fill","job in portions, not in the migration"],["index in operation","`CONCURRENTLY`, `autocommit_block`"],["models and schema differ","`alembic check` in CI"]] },
  ],
  code: { title: 'PYTHON', name: "gym_migrations.py", lib: "SQLAlchemy 2", src: `import pathlib, tempfile
from alembic import command
from alembic.autogenerate import produce_migrations, render_python_code
from alembic.config import Config
from alembic.migration import MigrationContext
from alembic.script import ScriptDirectory
from sqlalchemy import Column, Integer, MetaData, String, Table, create_engine, inspect, text

folder = pathlib.Path(tempfile.mkdtemp())
engine = create_engine(f"sqlite:///{(folder / 'gym.db').as_posix()}")
(folder / "versions").mkdir()
(folder / "env.py").write_text("""
from alembic import context
context.configure(connection=context.config.attributes["connection"], transaction_per_migration=True)
with context.begin_transaction():
    context.run_migrations()
""")
cfg = Config()
cfg.set_main_option("script_location", folder.as_posix())
cfg.set_main_option("path_separator", "os")

def alembic(function, *args):                            # like "alembic upgrade head" on the command line
    with engine.connect() as conn:
        cfg.attributes["connection"] = conn
        function(cfg, *args)

def revision(rev, down, up, back="pass"):
    (folder / "versions" / f"{rev}.py").write_text(
        f"from alembic import op\\nimport sqlalchemy as sa\\nrevision = {rev!r}\\ndown_revision = {down!r}\\n"
        f"def upgrade():\\n    {up}\\ndef downgrade():\\n    {back}\\n")

def state():
    with engine.connect() as conn:
        now = MigrationContext.configure(conn).get_current_heads()
    return now, [c["name"] for c in inspect(engine).get_columns("member")] if inspect(engine).has_table("member") else None

revision("a1", None, "op.create_table('member', sa.Column('id', sa.Integer, primary_key=True), sa.Column('name', sa.String(50)))", "op.drop_table('member')")
alembic(command.upgrade, "head")
print("after a1:", *state())

# --- what does autogenerate see? The model now says: ---
meta = MetaData()
Table("member", meta, Column("id", Integer, primary_key=True), Column("full_name", String(50)), Column("email", String(80), index=True))
with engine.connect() as conn:
    migration = produce_migrations(MigrationContext.configure(conn), meta)
print("autogenerate suggests:")
print("\\n".join("   " + line.strip() for line in render_python_code(migration.upgrade_ops).splitlines() if "op." in line))

# --- two people make a migration at the same time ---
revision("b1", "a1", "op.add_column('member', sa.Column('email', sa.String(80)))", "op.drop_column('member', 'email')")
revision("b2", "a1", "op.add_column('member', sa.Column('phone', sa.String(30)))", "op.drop_column('member', 'phone')")
print("heads:", sorted(ScriptDirectory.from_config(cfg).get_heads()))
try:
    alembic(command.upgrade, "head")
except Exception as e:
    print(type(e).__name__, "-", str(e).split(";")[0])
revision("c1", ("b1", "b2"), "pass")                     # alembic merge heads
alembic(command.upgrade, "head")
print("after the merge:", *state())
alembic(command.downgrade, "a1")
print("back to a1:", *state())

# --- an error in the middle: is half of it done? ---
revision("d1", "c1", "op.add_column('member', sa.Column('level', sa.Integer)); op.execute('UPDATE nowhere SET x = 1')")
try:
    alembic(command.upgrade, "head")
except Exception as e:
    print(type(e).__name__, "- version", *state())`, out: `after a1: ('a1',) ['id', 'name']
autogenerate suggests:
   op.add_column('member', sa.Column('full_name', sa.String(length=50), nullable=True))
   op.add_column('member', sa.Column('email', sa.String(length=80), nullable=True))
   op.create_index(op.f('ix_member_email'), 'member', ['email'], unique=False)
   op.drop_column('member', 'name')
heads: ['b1', 'b2']
CommandError - Multiple head revisions are present for given argument 'head'
after the merge: ('c1',) ['id', 'name', 'phone', 'email']
back to a1: ('a1',) ['id', 'name']
OperationalError - version ('c1',) ['id', 'name', 'phone', 'email', 'level']
` },
  codes: [{ title: 'PYTHON', name: "expand_contract.py", src: `import sqlite3
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE member (id INTEGER PRIMARY KEY, name TEXT)")
db.executemany("INSERT INTO member (name) VALUES (?)", [(f"Member {i}",) for i in range(1, 10)])

# --- four versions of the service, all against the same database ---
class V1:
    def add(self, name): db.execute("INSERT INTO member (name) VALUES (?)", (name,))
    def last(self): return db.execute("SELECT name FROM member ORDER BY id DESC").fetchone()[0]

class V2(V1):                                            # writes both, reads the old one
    def add(self, name): db.execute("INSERT INTO member (name, full_name) VALUES (?, ?)", (name, name))

class V3(V2):                                            # writes both, reads the new one
    def last(self): return db.execute("SELECT full_name FROM member ORDER BY id DESC").fetchone()[0]

class V4(V3):                                            # knows only the new one
    def add(self, name): db.execute("INSERT INTO member (full_name) VALUES (?)", (name,))

def deploy(title, *versions):                            # during a deployment two versions run at once
    failed = []
    for writer in versions:
        try:
            writer().add("Zoe")
        except sqlite3.OperationalError as e:
            failed.append(f"{writer.__name__} writes: {e}")
            continue
        for reader in versions:                          # each has to see what the other one wrote
            try:
                if reader().last() != "Zoe":
                    failed.append(f"{reader.__name__} sees no name")
            except sqlite3.OperationalError as e:
                failed.append(f"{reader.__name__} reads: {e}")
    db.execute("DELETE FROM member WHERE coalesce(name, '') = 'Zoe'" if "name" in columns() else "DELETE FROM member WHERE full_name = 'Zoe'")
    print(f"{title:<30}", " + ".join(v.__name__ for v in versions), "|", "; ".join(failed) or "all requests fine")

def columns():
    return [c[1] for c in db.execute("PRAGMA table_info(member)")]

def backfill(size):                                      # a job, not a migration: may stop and go on
    portions = 0
    while db.execute("UPDATE member SET full_name = name WHERE id IN "
                     "(SELECT id FROM member WHERE full_name IS NULL LIMIT ?)", (size,)).rowcount:
        db.commit()
        portions += 1
    return portions

print("--- in one step ---")
db.execute("ALTER TABLE member RENAME COLUMN name TO full_name")
deploy("rename, then deploy", V1, V4)
db.execute("ALTER TABLE member RENAME COLUMN full_name TO name")

print("--- expand and contract ---")
db.execute("ALTER TABLE member ADD COLUMN full_name TEXT")
deploy("1 expand: add the column", V1)
deploy("2 write both", V1, V2)
print("3 backfill:", backfill(4), "portions, still empty:", db.execute("SELECT count(*) FROM member WHERE full_name IS NULL").fetchone()[0])
deploy("4 read the new one", V2, V3)
deploy("5 no longer write the old one", V3, V4)
db.execute("ALTER TABLE member DROP COLUMN name")
deploy("6 contract: remove the column", V4)
print(columns(), db.execute("SELECT count(*), min(full_name) FROM member").fetchone())`, out: `--- in one step ---
rename, then deploy            V1 + V4 | V1 writes: table member has no column named name; V1 reads: no such column: name
--- expand and contract ---
1 expand: add the column       V1 | all requests fine
2 write both                   V1 + V2 | all requests fine
3 backfill: 3 portions, still empty: 0
4 read the new one             V2 + V3 | all requests fine
5 no longer write the old one  V3 + V4 | all requests fine
6 contract: remove the column  V4 | all requests fine
['id', 'full_name'] (9, 'Member 1')
` }],
  quiz: [["You rename an attribute from `name` to `full_name` and let autogenerate write the migration. What does it suggest?",["`alter_column` with a new name","`add_column` and `drop_column`, the data would be lost","Nothing"],1,"From outside a new name looks like one column less and one more."],["`alembic upgrade head` says “Multiple head revisions are present”. What is the reason?",["Two migrations have the same predecessor","The database is locked","A model is missing"],0,"Two people started from the same revision. `alembic merge heads` joins them."],["Why is renaming a column in one step dangerous even if the migration is correct?",["It takes hours","Old and new versions of the service run at the same time","SQLite cannot do it"],1,"One of the two always looks for a name that does not exist."]],
  cheat: ["`alembic revision --autogenerate -m \"…\"`: a draft, read every line.","`alembic upgrade head`, `current`, `heads`, `history`, `stamp head`.","Rename: `op.alter_column(t, \"old\", new_column_name=\"new\")`.","Two heads: `alembic merge heads -m \"…\"`.","No models in migrations: `sa.table(…)` and `op.execute`.","Expand → write both → backfill → switch → contract.","PostgreSQL: `lock_timeout`, `CREATE INDEX CONCURRENTLY`, `NOT VALID`.","CI: empty to head, `alembic check`, exactly one head."],
}),
/* == end alembic-deep == */
/* == repository-unit-of-work == */
'repository-unit-of-work': lesson({
  min: 34,
  learn: ["Decide who opens the session and who commits","Write repositories that are worth it","Explain the unit of work","Undo every test, even after a commit","Build test data with factories","Say when a fake is enough"],
  met: ["Input", "Operation", "Result"],
  boxes: [["edge","Edge","route","request, job, command"],["rules","Rules","code","what is allowed"],["repo","Repository","layers","queries with names"],["db","Database","db","one transaction"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The town library", h: "Why does nobody dare to change anything?", 
      p: ["A town library lends books with a program that has grown over years. The function `lend` opens a session, searches for the book, writes a loan and commits. `remind` does the same, with a commit of its own. Now a new function is to lend five books at once: it calls `lend` five times. At the fourth an error occurs. Three books have been lent, two have not, and the reader stands at the desk without a receipt.",
          "The tests are no help either. They write into a shared database and depend on what the previous test has left there. Run on their own they pass, all together they fail. So hardly anybody runs them. Both problems have the same root: nobody has decided **who the transaction belongs to**. This lesson decides it. With that, functions can be combined, and each test can be undone in milliseconds, even if the code it tests commits."],
      c: ["key","First question of every database program: who opens the session, and who commits?"], bad: ["rules"], o: {"mem":{"l":"The town library","c":["lend() commits by itself","five calls, error at the fourth","three books lent, no way back"],"hl":[2]}},
      f: [["rules","mem","bad","five calls, error at the fourth"]], note: "def lend(book_id, reader): session = Session(engine); …; session.commit()", m: ["lend() commits by itself","five calls, error at the fourth","three books lent, no way back"] },
    { tag: "CONCEPT", n: "Where the session belongs", h: "Who commits?", 
      p: ["The transaction belongs to the **edge** of the program, where a job begins and ends: a request, a command, a message from a queue. There stands `with SessionLocal.begin() as session:`. Everything inside gets the session as an argument, works with it and never calls `commit`. If something fails, the exception goes out through the block, and everything is undone. One job, one transaction, and it can be seen in one place.",
          "If a function further inside needs the new id, it calls `session.flush()`. That sends the `INSERT` but does not finish anything. So `lend` can be called once or five times, and either all five are lent or none. What must not be: `Session(engine)` within a rule, a global session, or a `commit` in a helper function. A quick search for `commit(` in the project tells you a lot. In a well-ordered one there are two or three places."],
      c: ["warn","A `commit` in a helper function takes the decision away from all who call it."], on: ["edge"], o: {"mem":{"l":"Where the session belongs","c":["request","with SessionLocal.begin() as session","lend(session, …) five times, one commit"],"hl":[2]}},
      f: [["edge","mem","good","with SessionLocal.begin() as session"]], note: "with SessionLocal.begin() as session: for id in ids: lend(session, id, reader)", m: ["request","with SessionLocal.begin() as session","lend(session, …) five times, one commit"] },
    { tag: "CONCEPT", n: "Repository", h: "What is it good for?", 
      p: ["The same query, “open loans of a reader”, stands in seven places, and in two of them the condition `open` is missing. A repository collects such queries: a class `Loans` with a session and methods with names from the subject, `open_for(reader)`, `lent(book)`, `overdue(today)`. The rules then read like sentences. If the condition changes, there is one place. And whoever reads the class sees what is asked of this table, and which index it needs.",
          "But SQLAlchemy already is a good part of this. `session.get(Book, 5)` and `session.add(book)` need no wrapper. A general `Repository[T]` with `get`, `list`, `add`, `delete` and `filter(**kwargs)` for each table brings only one more layer, and soon it gets parameters for sorting, loading and paging, until it is a worse `select`. So write a method when a query has a **name in the subject**. For all others the session is good enough."],
      c: ["key","A repository gives queries names. It is not a second ORM."], on: ["repo"], o: {"mem":{"l":"Repository","c":["select(Loan).where(…) in seven places","Loans(session).open_for(reader)","one place, one meaning"],"hl":[2]}},
      f: [["repo","mem","good","Loans(session).open_for(reader)"]], note: "class Loans: def open_for(self, reader): return self.session.scalars(…).all()", m: ["select(Loan).where(…) in seven places","Loans(session).open_for(reader)","one place, one meaning"] },
    { tag: "CONCEPT", n: "Unit of work", h: "Why does the session already do it?", 
      p: ["“Unit of work” means: collect everything that belongs together, and write it at once or not at all. That is precisely what the `Session` is. In books you often find a class of your own with `__enter__`, `commit` and `rollback`, which holds the repositories: `with uow: uow.loans.add(...); uow.commit()`. It is worth it if the rules must not know about SQLAlchemy at all, for example since there is a second store, or because you want to test with a fake in memory.",
          "In most applications the class only passes on what the session can do already. Then leave it out and give the rules the session directly. A middle way is a small data class that holds the session and the repositories, so that you need not pass three arguments. What always holds: **one** object per job that stands for the transaction, and it is passed on, not fetched from somewhere. Whoever sees a function's arguments then knows whether it touches the database."],
      c: ["key","The session is a unit of work. A class of your own is worth it only for a second store."], on: ["repo"], o: {"mem":{"l":"Unit of work","c":["uow.loans.add, uow.books.get","uow.commit()","session.add, session.get, session.commit()"],"hl":[2]}},
      f: [["repo","mem","good","uow.commit()"]], note: "with SessionLocal.begin() as session:   # this is the unit of work", m: ["uow.loans.add, uow.books.get","uow.commit()","session.add, session.get, session.commit()"] },
    { tag: "SOLUTION", n: "Rules apart from the edge", h: "Who turns an error into 409?", 
      p: ["`lend(session, book_id, reader)` checks whether a copy is free and whether the reader has room, and raises `NotPossible`. It knows no HTTP, no JSON, no command line. The edge catches the exception and translates: the web answers with 409, the command line with a red sentence, the night job with a line in the log. So the same rule serves three doors, and it can be tested without a web server.",
          "Pay attention to where you catch. The `try` stands **outside** the `with SessionLocal.begin()`. If you catch inside, the block ends normally and commits what has been done so far. This is the most common error in this structure, and it does not show at first, since most rules fail before they write. And for two readers who want the last copy at the same moment, the check needs a lock, `with_for_update=True`, or a condition in the database. A check in Python alone is not enough."],
      c: ["warn","Catch **outside** the transaction. Inside, half of the job would be committed."], on: ["rules"], o: {"mem":{"l":"Rules apart from the edge","c":["NotPossible","goes through the with block: rollback","409 outside"],"hl":[2]}},
      f: [["rules","mem","good","goes through the with block: rollback"]], note: "try: with SessionLocal.begin() as s: lend(s, …)   except NotPossible: return 409", m: ["NotPossible","goes through the with block: rollback","409 outside"] },
    { tag: "PROBLEM", n: "Tests that disturb each other", h: "How do you get a clean database for each test?", 
      p: ["Creating all tables anew for each test is clean but slow: 300 tests times half a second. Emptying all tables afterwards is quicker, but if a test breaks off, dirt remains. The best way: open a transaction before the test and **undo** it afterwards. Nothing was ever there. That takes a millisecond, and with PostgreSQL several tests can even run side by side, because none sees the rows of the other.",
          "There is one catch: the code under test commits. Then there would be nothing left to undo. The remedy is `join_transaction_mode=\"create_savepoint\"`. The test opens a connection and an outer transaction, and the session is bound to this **connection**, not to the engine. If the code commits, only a savepoint is finished. For the code everything looks real, also a `rollback`. At the end of the test the outer transaction is undone, and with it everything. The first program does precisely this."],
      c: ["key","Outer transaction, session with savepoints, undone at the end. Even a commit leaves no trace."], bad: ["db"], o: {"mem":{"l":"Tests that disturb each other","c":["code calls commit()","only the savepoint ends","outer.rollback() removes everything"],"hl":[2]}},
      f: [["db","mem","bad","only the savepoint ends"]], note: "sessionmaker(conn, join_transaction_mode=\"create_savepoint\")", m: ["code calls commit()","only the savepoint ends","outer.rollback() removes everything"] },
    { tag: "CONCEPT", n: "As a fixture", h: "What does this look like in pytest?", 
      p: ["Two fixtures. `engine` with `scope=\"session\"`: creates the test database once and applies the migrations. `session` with the scope of a function: `with engine.connect() as conn: outer = conn.begin(); with Session(conn, join_transaction_mode=\"create_savepoint\") as s: yield s; outer.rollback()`. A test that takes `session` as an argument is clean. For a web application you also replace the dependency that provides the session, `app.dependency_overrides[get_session]`, so that the request and the test see the same transaction.",
          "What this does not cover: code that opens connections of its own past the fixture, threads, and everything that happens only after a real commit, for example triggers with `DEFERRED` or two transactions that wait for each other. For such tests take a real commit and empty the tables afterwards. A handful of these is enough. With `sqlite3` you also need two small events, so that savepoints work properly at all. They stand in the program and in the documentation of SQLAlchemy."],
      c: ["warn","Two transactions against each other cannot be tested in one that is undone. Use real commits there."], on: ["db"], o: {"mem":{"l":"As a fixture","c":["pytest","engine once, transaction per test","300 tests in seconds"],"hl":[2]}},
      f: [["db","mem","good","engine once, transaction per test"]], note: "@pytest.fixture def session(engine): … yield s … outer.rollback()", m: ["pytest","engine once, transaction per test","300 tests in seconds"] },
    { tag: "CONCEPT", n: "Factories", h: "Where do the test data come from?", 
      p: ["A test for the limit of two books needs three books. It does not matter what they are called. If in each test ten lines of preparation stand before the one line that counts, nobody sees any more what is being tested. A factory fills in sensible values: `make_book(session, copies=1)`. Only what matters for this test is named. If `Book` gets a new mandatory column tomorrow, you change the factory and not 200 tests.",
          "Three pieces of advice. Values that must be unique come from a counter, not from `random`, so that a failure can be repeated. A factory calls `flush`, so that ids exist, but not `commit`. And avoid a large file with example data for all tests: at some point a test depends on “reader 17 has three loans”, and nobody dares to change the file any more. The package `factory_boy` does the same with classes, and also builds the objects belonging to it."],
      c: ["key","A factory gives everything sensible values. The test names only what it is about."], on: ["rules"], o: {"mem":{"l":"Factories","c":["make_book(session, copies=1)","default values + counter","the test is three lines long"],"hl":[2]}},
      f: [["rules","mem","good","default values + counter"]], note: "def make_book(session, **values): book = Book(**{\"title\": f\"Book {next(n)}\"} | values)", m: ["make_book(session, copies=1)","default values + counter","the test is three lines long"] },
    { tag: "PROBLEM", n: "Mock, fake or real", h: "May a test do without a database?", 
      p: ["Replacing the session by a `Mock` is a waste of time. `session.scalars.return_value.all.return_value = [...]` only repeats how the code is written. If you change `scalars` to `execute`, the test fails although all is well. If the query is wrong, it passes. A **fake** is better: a small real implementation with a dictionary that offers the same methods. With it, rules with many cases run in microseconds. This needs a repository as a boundary, and that is the second good reason for having one.",
          "But a fake knows no unique constraint, no foreign key, no `NULL` rules. So it accepts what the database refuses. The remedy is a **contract test**: the same tests run against the fake and the real thing. The second program does this and catches a fake that is too kind. For the queries themselves only the real database counts, and it should be the same kind as in production, since SQLite sorts, compares and locks in another way than PostgreSQL."],
      c: ["warn","A mocked session tests how the code is written, not whether the query is right."], bad: ["repo"], o: {"mem":{"l":"Mock, fake or real","c":["fake accepts two equal numbers","contract test against both","the difference is found"],"hl":[2]}},
      f: [["repo","mem","bad","contract test against both"]], note: "@pytest.mark.parametrize(\"store\", [MemoryBooks, SqlBooks])", m: ["fake accepts two equal numbers","contract test against both","the difference is found"] },
    { tag: "THEORY", n: "Which tests, how many?", h: "What is tested where?", 
      p: ["Three groups. **Rules** without a database, if they can be written as pure functions: `may_lend(open_loans, copies, lent)`. Many cases, all quick. **Queries** against the real database: each method of a repository gets a test with rows that must appear and with rows that must **not** appear. The second half is the important one, because a forgotten condition is noticed only there. **Edges**: a few tests per endpoint, once good, once refused, once with wrong input.",
          "In addition there are two small ones that are worth a lot. A test that counts the queries of an important page, so that no N+1 creeps in. And the test that the models and migrations fit together. What you do not test: that SQLAlchemy can save. `add`, `commit`, `get`, and then compare whether the name is the same, this checks the library, not your program. But a constraint that you rely on is worth a test: that the second loan of the same copy is refused."],
      c: ["key","Rules quickly without a database, queries with one, edges a few. Also rows that must not appear."], on: ["edge"], o: {"mem":{"l":"Which tests, how many?","c":["overdue(today)","one overdue, one not, one returned","exactly one comes back"],"hl":[2]}},
      f: [["edge","mem","good","one overdue, one not, one returned"]], note: "assert Loans(session).overdue(day) == [late]", m: ["overdue(today)","one overdue, one not, one returned","exactly one comes back"] },
    { tag: "CASE", n: "After the commit", h: "When may the mail go out?", 
      p: ["On lending, the reader gets an e-mail. If `lend` sends it itself, two things can go wrong. The mail is out, and then the transaction fails: the reader has a receipt for a book they do not have. Or the mail server takes ten seconds, and the transaction holds its lock for as long. The mail does not belong in the transaction. The simplest solution: `lend` returns what has to be done, and the edge does it **after** the block.",
          "If the program crashes exactly between the two, the mail is missing. If that is not acceptable, there is the **outbox**: in the same transaction a row is written to a table `outbox`, “mail to Ann about loan 5”. A small worker reads the table, sends, and marks the row as done. Either both are there or neither. The mail may then come twice in rare cases, so the recipient has to be able to cope with that. This pattern comes back in the modules on queues."],
      c: ["warn","Do not send mails within a transaction. It can still fail."], on: ["edge"], o: {"mem":{"l":"After the commit","c":["loan + outbox row","one transaction","a worker sends afterwards"],"hl":[2]}},
      f: [["edge","mem","good","one transaction"]], note: "session.add(Outbox(kind=\"mail\", loan_id=loan.id))   # the same transaction", m: ["loan + outbox row","one transaction","a worker sends afterwards"] },
    { tag: "CONCEPT", n: "In moderation", h: "When is this too much?", 
      p: ["A program with four tables and three endpoints needs neither repositories nor services. An endpoint with a session, a `select` and a `return` is good to read, and good tests exist for this too. Structure pays off when a rule is needed in a second place, or when a query appears for the third time. Then pull it out, with a name. This is done in ten minutes, if the session has been passed as an argument from the beginning. That one habit is what keeps all ways open.",
          "You recognise too much structure when a new column means changes in seven files: model, schema, entity, mapper, repository, service, endpoint. Or when a repository has one method that calls one method. And be careful with the argument “so that we can exchange the database”. That hardly ever happens, and if it does, the problem is the data and the special SQL, not the imports. The honest reason for a layer is that it makes something easier to read or to test today."],
      c: ["key","Pass the session as an argument from the first day on. Everything else, when it hurts."], on: ["rules"], o: {"mem":{"l":"In moderation","c":["4 tables, 3 endpoints","session + select in the endpoint","enough"],"hl":[2]}},
      f: [["rules","mem","good","session + select in the endpoint"]], note: "@app.get(\"/books/{id}\") def book(id: int, session: SessionDep): return session.get(Book, id)", m: ["4 tables, 3 endpoints","session + select in the endpoint","enough"] },
    { tag: "RECAP", n: "The library today", h: "What do we keep?", 
      p: ["At the edge stands one `with SessionLocal.begin()` per job. The rules take a session, raise their own exceptions and never commit. Five books at once is a loop around `lend`, all or none. The queries with names are in two small repositories. Mails go out after the commit. Each test runs in a transaction that is undone, with data from factories, and the 300 tests take eight seconds. Since then they are run before every change.",
          "With this you have the whole way of this module: engine and pool, mapping, session, relationships, loading, queries, asyncio, bulk, migrations and now the place for all of it in a program. In interviews, architecture is often asked for with a small sentence: “Where do you commit?” Your answer: once, at the edge, and nowhere else. Then explain what follows from this, functions that can be combined, and tests without traces. This convinces more than any name of a pattern."],
      c: ["key","One commit, at the edge. From this follow combinable functions and clean tests."], on: ["edge"], o: {"mem":{"l":"The library today","c":["edge: begin","rules → repository → session","commit or rollback, once"],"hl":[2]}},
      f: [["edge","mem","good","rules → repository → session"]], note: "with SessionLocal.begin() as session: lend(session, book_id, reader)", m: ["edge: begin","rules → repository → session","commit or rollback, once"],
      table: [["Question","Answer"],["who commits?","the edge, once per job"],["I need the id","`session.flush()`"],["a query for the third time","method of a repository"],["test although the code commits","`join_transaction_mode=\"create_savepoint\"`"],["test data","factory with default values"],["mail, message","after the commit, or outbox"]] },
  ],
  code: { title: 'PYTHON', name: "library.py", lib: "SQLAlchemy 2", src: `from contextlib import contextmanager
from sqlalchemy import ForeignKey, create_engine, event, func, select
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column, relationship, sessionmaker
from sqlalchemy.pool import StaticPool

class Base(DeclarativeBase):
    pass

class Book(Base):
    __tablename__ = "book"
    id: Mapped[int] = mapped_column(primary_key=True)
    title: Mapped[str]
    copies: Mapped[int] = mapped_column(default=1)
    loans: Mapped[list["Loan"]] = relationship(back_populates="book")

class Loan(Base):
    __tablename__ = "loan"
    id: Mapped[int] = mapped_column(primary_key=True)
    book_id: Mapped[int] = mapped_column(ForeignKey("book.id"))
    reader: Mapped[str]
    open: Mapped[bool] = mapped_column(default=True)
    book: Mapped["Book"] = relationship(back_populates="loans")

class NotPossible(Exception):
    pass

# --- queries with a name; they never commit ---
class Loans:
    def __init__(self, session):
        self.session = session
    def open_for(self, reader):
        return self.session.scalars(select(Loan).where(Loan.reader == reader, Loan.open).order_by(Loan.id)).all()
    def lent(self, book):
        return self.session.scalar(select(func.count(Loan.id)).where(Loan.book == book, Loan.open))

# --- the rules; they do not commit either ---
def lend(session, book_id, reader):
    loans, book = Loans(session), session.get(Book, book_id, with_for_update=True)
    if book is None or loans.lent(book) >= book.copies:
        raise NotPossible("no copy free")
    if len(loans.open_for(reader)) >= 2:
        raise NotPossible("two books are enough")
    loan = Loan(book=book, reader=reader)
    session.add(loan)
    session.flush()                                      # the id is needed, the commit comes from outside
    return loan

# --- the edge: one request, one transaction ---
def request(SessionLocal, book_id, reader):
    try:
        with SessionLocal.begin() as session:
            return 201, lend(session, book_id, reader).id
    except NotPossible as e:
        return 409, str(e)

engine = create_engine("sqlite://", poolclass=StaticPool)

@event.listens_for(engine, "connect")                    # so that SAVEPOINT works with sqlite3
def manual(connection, record):
    connection.isolation_level = None

@event.listens_for(engine, "begin")
def begin(conn):
    conn.exec_driver_sql("BEGIN")

Base.metadata.create_all(engine)

# --- in tests: everything is undone, even what was committed ---
@contextmanager
def rolled_back():
    with engine.connect() as conn:
        outer = conn.begin()
        yield sessionmaker(conn, join_transaction_mode="create_savepoint", expire_on_commit=False)
        outer.rollback()

numbers = iter(range(1, 1000))
def make_book(session, **values):                        # a factory: sensible values, only the special one is named
    book = Book(**{"title": f"Book {next(numbers)}"} | values)
    session.add(book)
    session.flush()
    return book

def test_lend(SessionLocal):
    with SessionLocal.begin() as s:
        book = make_book(s, copies=1).id
    assert request(SessionLocal, book, "Ann")[0] == 201
    assert request(SessionLocal, book, "Ben") == (409, "no copy free")

def test_limit(SessionLocal):
    with SessionLocal.begin() as s:
        ids = [make_book(s).id for _ in range(3)]
    assert [request(SessionLocal, i, "Ann")[0] for i in ids] == [201, 201, 409]

def test_unknown(SessionLocal):
    assert request(SessionLocal, 99, "Ann")[0] == 409

for test in (test_lend, test_limit, test_unknown):
    with rolled_back() as SessionLocal:
        test(SessionLocal)
        with SessionLocal() as s:
            inside = s.scalar(select(func.count(Book.id)))
    with Session(engine) as s:
        print(f"{test.__name__:<13} passed, books in the test: {inside}, afterwards: {s.scalar(select(func.count(Book.id)))}")`, out: `test_lend     passed, books in the test: 1, afterwards: 0
test_limit    passed, books in the test: 3, afterwards: 0
test_unknown  passed, books in the test: 0, afterwards: 0
` },
  codes: [{ title: 'PYTHON', name: "contract.py", src: `import sqlite3
from typing import Protocol

class Refused(Exception):
    pass

class Books(Protocol):                                   # what the rules need, no more
    def add(self, isbn: str, title: str) -> None: ...
    def title(self, isbn: str) -> str | None: ...
    def find(self, word: str) -> list[str]: ...

class SqlBooks:
    def __init__(self):
        self.db = sqlite3.connect(":memory:")
        self.db.execute("CREATE TABLE book (isbn TEXT PRIMARY KEY, title TEXT NOT NULL)")
    def add(self, isbn, title):
        try:
            self.db.execute("INSERT INTO book VALUES (?, ?)", (isbn, title))
        except sqlite3.IntegrityError as e:
            raise Refused(str(e)) from e
    def title(self, isbn):
        row = self.db.execute("SELECT title FROM book WHERE isbn = ?", (isbn,)).fetchone()
        return row and row[0]
    def find(self, word):
        return [t for (t,) in self.db.execute("SELECT title FROM book WHERE title LIKE ? ORDER BY title", (f"%{word}%",))]

class TooKind:                                           # a first fake, quickly written
    def __init__(self):
        self.books = {}
    def add(self, isbn, title):
        self.books[isbn] = title
    def title(self, isbn):
        return self.books[isbn]
    def find(self, word):
        return [t for t in self.books.values() if word in t]

class MemoryBooks(TooKind):                              # corrected with the help of the contract
    def add(self, isbn, title):
        if isbn in self.books or title is None:
            raise Refused(isbn)
        self.books[isbn] = title
    def title(self, isbn):
        return self.books.get(isbn)
    def find(self, word):
        return sorted(t for t in self.books.values() if word.lower() in t.lower())

# --- the contract: the same expectations for every implementation ---
def refuses(books, *args):
    try:
        books.add(*args)
    except Refused:
        return True
    return False

def filled(make):
    books = make()
    books.add("2", "Wild Sea"); books.add("1", "The sea"); books.add("3", "Moor")
    return books

contract = {
    "gives the title": lambda b: b.title("3") == "Moor",
    "unknown is None": lambda b: b.title("9") is None,
    "no number twice": lambda b: refuses(b, "3", "Other") and b.title("3") == "Moor",
    "no empty title": lambda b: refuses(b, "4", None),
    "finds, sorted, ignores case": lambda b: b.find("sea") == ["The sea", "Wild Sea"],
    "finds nothing": lambda b: b.find("xyz") == [],
}
for make in (SqlBooks, TooKind, MemoryBooks):
    failed = []
    for name, check in contract.items():
        try:
            ok = check(filled(make))
        except Exception as e:
            ok, name = False, f"{name} ({type(e).__name__})"
        if not ok:
            failed.append(name)
    print(f"{make.__name__:<12}", "keeps the contract" if not failed else failed)

# --- the rule knows only the protocol, so the quick fake is enough for its tests ---
def label(books: Books, isbn: str) -> str:
    title = books.title(isbn)
    return f"{isbn}: {title.upper()}" if title else f"{isbn}: not in the library"

print(label(filled(MemoryBooks), "1"), "|", label(filled(SqlBooks), "7"))`, out: `SqlBooks     keeps the contract
TooKind      ['unknown is None (KeyError)', 'no number twice', 'no empty title', 'finds, sorted, ignores case']
MemoryBooks  keeps the contract
1: THE SEA | 7: not in the library
` }],
  quiz: [["Which part of a program should call `commit`?",["Each function that writes","The edge, once per request or job","The repository"],1,"Then functions can be combined, and either everything is saved or nothing."],["A test is to be undone, but the code under test calls `commit()`. What helps?",["Mock the session","An outer transaction and `join_transaction_mode=\"create_savepoint\"`","Delete the commit in the code"],1,"The commit then only ends a savepoint. The outer rollback removes everything."],["Why does the `except NotPossible` stand outside `with SessionLocal.begin()`?",["Because of the indentation","So that the exception leaves the block and causes a rollback","So that the session stays open"],1,"If it were caught inside, the block would end normally and commit."]],
  cheat: ["One `with SessionLocal.begin()` per job, at the edge.","Rules: session as an argument, `flush` allowed, `commit` never.","Repository: queries with names from the subject, not a second ORM.","Catch exceptions outside the transaction.","Test: outer transaction + `create_savepoint` + `rollback`.","Factory: default values, counter, `flush`; the test names what matters.","Contract test: the same expectations for the fake and the real store.","Mails after the commit, or through an outbox."],
}),
/* == end repository-unit-of-work == */
};
