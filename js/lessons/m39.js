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
};
