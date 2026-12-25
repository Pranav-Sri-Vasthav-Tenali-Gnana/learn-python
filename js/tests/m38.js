export default {
/* == db-api == */
'db-api': [
  ["m", "What is PEP 249?", ["An agreement on names and behaviour that database drivers keep","A package from PyPI with drivers for all databases","The network protocol of PostgreSQL","The ORM of the standard library"], 0, "You cannot import it. Each driver module fills in `connect`, `cursor`, `execute` and the rest."],
  ["m", "Which object owns the transaction?", ["The cursor","The connection","The driver module","The table"], 1, "`commit()` and `rollback()` are methods of the connection. All its cursors share one transaction."],
  ["m", "You need two transactions that are independent of each other. What do you take?", ["Two cursors of one connection","Two calls of `execute`","One cursor and `fetchmany`","Two connections"], 3, "Cursors of one connection live in the same transaction."],
  ["m", "A loop runs over `cur`, and inside the loop the same `cur` executes another query. What happens?", ["Python raises a `ProgrammingError` at once","Both results are mixed","The rest of the outer result is lost, and the outer loop ends early","The inner query waits until the loop ends"], 2, "A cursor holds one result. Use a second cursor, or better one query with a join."],
  ["m", "What is wrong with `cur.execute(\"SELECT * FROM t WHERE name = ?\", (name))`?", ["`(name)` is only a string; the comma for a tuple is missing","The question mark needs quotes","The values must be a dictionary","Nothing"], 0, "The string counts as a sequence of letters, so the number of values does not fit. Write `(name,)`."],
  ["m", "Which line is safe with psycopg?", ["`cur.execute(\"… WHERE id = %s\" % user_id)`","`cur.execute(f\"… WHERE id = {user_id}\")`","`cur.execute(\"… WHERE id = '%s'\" % (user_id,))`","`cur.execute(\"… WHERE id = %s\", (user_id,))`"], 3, "With the comma the values travel separately. With the operator `%` Python builds the text itself."],
  ["m", "Which placeholder do you write for a date in PyMySQL?", ["`%d`","`%s`","`'%s'`","`%date`"], 1, "It is always `%s`, without quotes, for every type. It only looks like Python formatting."],
  ["m", "Why does `ORDER BY ?` with the value `\"price\"` not sort by price?", ["`ORDER BY` needs two values","The driver writes `price` in capitals","A placeholder stands for a value, so it sorts by a constant text","Placeholders are forbidden in SELECT"], 2, "Names of columns belong to the plan. Take them from a fixed list of allowed names."],
  ["m", "Why are placeholders often quicker than f-strings?", ["The text stays the same, so parsing and planning can be used again","They send no values","They switch off the transaction","They are kept in the memory of the browser"], 0, "`sqlite3` keeps 128 prepared statements for each connection; psycopg 3 prepares after five runs."],
  ["m", "What does `fetchone()` return when no row is left?", ["An empty tuple","`StopIteration`","`False`","`None`"], 3, "`fetchmany` and `fetchall` return an empty list instead."],
  ["m", "You use a normal psycopg cursor and `fetchone()` for ten million rows. How much memory does it take?", ["One row","128 rows","The whole result, since it arrives during `execute`","None, the rows stay on the disk"], 2, "The client receives everything. Use a server-side cursor for large results."],
  ["m", "What makes inserting 10,000 rows slowest?", ["Using a generator for the rows","A `commit()` after each row","`executemany` in one transaction","A prepared statement"], 1, "Each commit waits until the disk has written. One commit for all rows waits once."],
  ["m", "What does `cur.rowcount` give after a SELECT in `sqlite3`?", ["The number of rows in the table","0","The number of columns","-1, because the number is not known yet"], 3, "SQLite calculates rows while you fetch them. PEP 249 allows -1 for “unknown”."],
  ["m", "`UPDATE … WHERE id = 7` finds no row. How does your program notice it?", ["`cur.rowcount` is 0","An `IntegrityError` is raised","`cur.description` is empty","`commit()` returns False"], 0, "For the database, zero changed rows is a normal result."],
  ["m", "How do you get the new id in PostgreSQL?", ["`cur.lastrowid`","`SELECT max(id) FROM t`","`INSERT … RETURNING id`, then `fetchone()`","`conn.last_id()`"], 2, "`max(id)` can be the row of somebody else. `RETURNING` also works in SQLite since 3.35."],
  ["m", "A script inserts rows and ends without an error, but the table is empty. What is the most likely reason?", ["The cursor was not closed","`commit()` is missing","The rows had the wrong type","`fetchall()` was not called"], 1, "Closing a connection with an open transaction takes the changes back."],
  ["m", "What does the block `with conn:` NOT do in `sqlite3`?", ["Commit at the end","Roll back on an exception","Let the exception pass on","Close the connection"], 3, "Use `contextlib.closing(conn)` or `conn.close()` for that. In psycopg 3 the block also closes."],
  ["m", "A new user takes an email that exists already, and the column is UNIQUE. Which exception do you catch?", ["`IntegrityError`","`OperationalError`","`ProgrammingError`","`KeyError`"], 0, "A rule of the table was broken. This is a normal case, so answer the user politely."],
  ["m", "For which error is a second attempt reasonable?", ["`ProgrammingError`: wrong number of values","`IntegrityError`: email taken","`OperationalError`: the connection was lost","`DataError`: the number is too large"], 2, "The first ones will fail again in the same way. A lost connection or a lock may be over soon."],
  ["m", "What does `conn.row_factory = sqlite3.Row` give you?", ["Rows as pandas tables","Rows that you can read by name and by position","Rows that write changes back to the table","Rows without NULL"], 1, "`row[\"total\"]`, `row[1]` and `dict(row)` all work."],
  ["o", `import sqlite3
c = sqlite3.connect(":memory:")
print(c.execute("SELECT 2 + 3").fetchone())`, ["5","(5,)","[(5,)]","[5]"], 1, "A row is always a tuple, even with a single column."],
  ["o", `import sqlite3
c = sqlite3.connect(":memory:")
cur = c.execute("SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3")
print(cur.fetchone(), cur.fetchall(), cur.fetchone())`, ["(1,) [(1,), (2,), (3,)] None","(1,) [(2,), (3,)] ()","(1,) [(2,), (3,)] None","1 [2, 3] None"], 2, "`fetchall` gives only what is left. After that `fetchone` returns None."],
  ["o", `import sqlite3
c = sqlite3.connect(":memory:")
c.execute("CREATE TABLE t (n)")
cur = c.executemany("INSERT INTO t VALUES (?)", [(1,), (2,), (3,)])
print(cur.rowcount, c.execute("UPDATE t SET n = 0 WHERE n > 5").rowcount)`, ["1 0","3 -1","3 3","3 0"], 3, "`executemany` adds up its rows. The UPDATE hits nothing and says 0, without an error."],
  ["o", `import sqlite3
c = sqlite3.connect(":memory:")
c.execute("CREATE TABLE t (n)")
c.commit()
c.execute("INSERT INTO t VALUES (1)")
print(c.in_transaction, end=" ")
c.rollback()
print(c.in_transaction, c.execute("SELECT count(*) FROM t").fetchone()[0])`, ["True False 0","False False 1","True True 0","True False 1"], 0, "The INSERT opens a transaction by itself. The rollback takes the row back."],
  ["o", `import sqlite3
c = sqlite3.connect(":memory:")
try:
    c.execute("SELECT ?", ("ann"))
except sqlite3.Error as e:
    print(type(e).__name__)`, ["OperationalError","IntegrityError","ProgrammingError","TypeError"], 2, "`(\"ann\")` is a string with three letters, so three values arrive for one placeholder."],
  ["o", `import sqlite3
c = sqlite3.connect(":memory:")
c.execute("CREATE TABLE t (a UNIQUE)")
try:
    with c:
        c.execute("INSERT INTO t VALUES (1)")
        c.execute("INSERT INTO t VALUES (1)")
except sqlite3.IntegrityError:
    print("double", c.execute("SELECT count(*) FROM t").fetchone()[0])`, ["double 1","double 0","double 2","nothing is printed"], 1, "The `with` block rolls back everything, the first row included."],
  ["o", `import sqlite3
c = sqlite3.connect(":memory:")
cur = c.execute("SELECT 1 AS id, 'Ann' AS name")
print([d[0] for d in cur.description], len(cur.description[0]))`, ["['id', 'name'] 7","['id', 'name'] 2","[1, 'Ann'] 7","['1', \"'Ann'\"] 7"], 0, "Each column has a tuple with seven entries. Only the name is always filled in."],
  ["o", `import sqlite3
c = sqlite3.connect(":memory:")
c.row_factory = sqlite3.Row
r = c.execute("SELECT 7 AS id, 'Ann' AS name").fetchone()
print(r["name"], r[0], r.keys())`, ["Ann 7 dict_keys(['id', 'name'])","Ann id ['id', 'name']","KeyError: 'name'","Ann 7 ['id', 'name']"], 3, "`sqlite3.Row` works by name and by position. `keys()` returns a list."],
  ["o", `import sqlite3
c = sqlite3.connect(":memory:")
print(c.execute("SELECT :a + :b", {"a": 2, "b": 40}).fetchone()[0], sqlite3.paramstyle)`, ["42 named","42 qmark","240 qmark","42 format"], 1, "`sqlite3` calls itself qmark but understands names with a colon, too."],
  ["o", `import sqlite3
c = sqlite3.connect(":memory:")
cur = c.cursor()
n = 0
for row in cur.execute("SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3"):
    n += 1
    cur.execute("SELECT 9").fetchall()
print(n)`, ["3","0","1","9"], 2, "The inner `execute` throws the outer result away, so the loop ends after one round."],
  ["o", `import sqlite3
c = sqlite3.connect(":memory:")
name = "x' OR '1'='1"
c.execute("CREATE TABLE u (name)")
c.executemany("INSERT INTO u VALUES (?)", [("ann",), ("bob",)])
a = c.execute(f"SELECT count(*) FROM u WHERE name = '{name}'").fetchone()[0]
b = c.execute("SELECT count(*) FROM u WHERE name = ?", (name,)).fetchone()[0]
print(a, b)`, ["2 0","0 0","2 2","0 2"], 0, "In the text the input becomes part of the condition. As a value it is only a strange name."],
  ["o", `import sqlite3
c = sqlite3.connect(":memory:")
cur = c.execute("SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3")
print(len(cur.fetchmany(2)), len(cur.fetchmany(2)), cur.fetchmany(2))`, ["2 2 []","2 1 []","2 1 None","2 1 [None]"], 1, "The last pack is smaller, and then comes an empty list. So `while pack := cur.fetchmany(n)` ends."],
  ["t", "What does the DB-API standardise, and what does it leave open?", "It fixes the names and the behaviour of connect, connection, cursor, execute, fetch, commit and rollback, and the family of exceptions. It leaves open the placeholder style, the SQL dialect, how `connect` gets its arguments, whether threads may share a connection, how many rows are fetched in advance, and autocommit. So changing the driver keeps the structure of the code but needs work at placeholders, new ids and types. SQLAlchemy hides these differences."],
  ["t", "What is the difference between a connection and a cursor?", "The connection is a session with the database: network, login, settings and one transaction. It is expensive to open, so it is kept in a pool. A cursor is a light object on it that runs one statement and knows the position in the result. Several cursors of one connection share the transaction, so an insert through one is visible to the other before the commit. For independent work one needs a second connection."],
  ["t", "Why do placeholders protect against SQL injection?", "Because the statement and the values are never mixed into one text that the database has to interpret. With a server the driver sends the SQL with marks, the database parses it, and then the values are put in as data. A quote in the value is just a character. Some drivers such as PyMySQL do the escaping in the client, but they do it for every type in one tested place. What placeholders cannot protect are names of tables and columns, which I choose from a fixed list."],
  ["t", "How do you read ten million rows without filling the memory?", "First I ask whether the database can do the work, with a sum, a filter or a LIMIT. If I really need all rows, I read in packs: in SQLite the loop over the cursor is enough, since rows are calculated on demand. With PostgreSQL I use a named, server-side cursor, with MySQL an unbuffered one, because the normal cursor loads the whole result during execute. I process each pack and forget it, and I keep the transaction as short as possible."],
  ["t", "A colleague catches `Exception` around every database call and prints “database error”. What do you suggest?", "To catch only what can be handled. IntegrityError for a UNIQUE column is a normal answer to the user, such as “this email is taken”. OperationalError because of a lost connection or a lock may be tried again a few times, with a pause. ProgrammingError is a mistake in the code and must be visible in the log with its traceback. Everything else goes up. In each case the transaction needs a rollback, best through a with block."],
  ["t", "Rows inserted by a script are not in the database afterwards. How do you search for the reason?", "First I look for the commit: a transaction begins by itself with the first change, and closing the connection without a commit takes everything back. Then I check whether an exception ended the block before the commit and was swallowed somewhere. Then whether both programs really use the same database, since a relative path in SQLite creates a new empty file in another folder. The script itself sees its own rows, so a SELECT in the script proves nothing."],
  ["t", "How does `executemany` differ between SQLite, psycopg 3 and MySQL drivers?", "In SQLite the statement is prepared once and run in a C loop, without a network. psycopg 3 sends the statements in a pipeline and does not wait for each answer. PyMySQL and mysqlclient recognise INSERT … VALUES and join many rows into one long statement. In all of them one transaction for all rows matters most. For millions of rows I would take the special way of the database, for example COPY in PostgreSQL or LOAD DATA in MySQL."],
  ["t", "Why should code not use `SELECT *` together with positions such as `row[3]`?", "Because the meaning of the number depends on the order of the columns in the table. A migration that adds or moves a column breaks the program, or worse, it continues with the wrong value. `SELECT *` also transports columns that nobody needs and prevents index-only reads. I name the columns, use a row factory such as sqlite3.Row or dict_row, and turn rows into objects in a single function, so that the rest of the program does not know the table."],
  ["t", "What does the `with` statement do with connections in different drivers?", "In sqlite3 `with conn:` is a transaction: commit at the end, rollback on an exception, and the connection stays open. In psycopg 3 `with psycopg.connect(…) as conn` does the same and then closes the connection; for a transaction inside there is `conn.transaction()`. Drivers for MySQL differ again: in some the block only closes. So I read the documentation of the driver and write a test that opens a second connection and checks that the row is really there."],
  ["t", "When do you use the DB-API directly, and when an ORM?", "Directly for scripts, for a handful of queries, for reports with special SQL, and for tools that must not have dependencies. I see every query and pay nothing for objects. An ORM is worth it when many tables with relations are read and changed, when migrations are needed, and when several people work on it. Even then I need this layer, because the ORM uses the same connections, transactions and errors. Mixing is normal: the ORM for daily work, plain SQL for the few heavy queries."],
  ["c", "Rows as dictionaries", "Write `query(conn, sql, params=())`, which returns a list of dictionaries (column name → value) with the help of `cursor.description`. For a statement without a result (INSERT, UPDATE) it returns the number of changed rows. If two columns have the same name, raise a `ValueError` with this name in the text. Do not change `conn.row_factory`.", `def query(conn, sql, params=()):
    return conn.execute(sql, params).fetchall()`, `import sqlite3
c = sqlite3.connect(":memory:")
c.execute("CREATE TABLE t (id INTEGER, name TEXT)")
assert query(c, "INSERT INTO t VALUES (?, ?), (?, ?)", (1, "ann", 2, "bob")) == 2
assert query(c, "SELECT id, name FROM t ORDER BY id") == [{"id": 1, "name": "ann"}, {"id": 2, "name": "bob"}]
assert query(c, "SELECT count(*) AS n FROM t WHERE id > ?", (5,)) == [{"n": 0}]
assert query(c, "SELECT * FROM t WHERE id = 99") == [], "an empty result is an empty list"
assert query(c, "UPDATE t SET name = 'x' WHERE id = 99") == 0
try:
    query(c, "SELECT a.id, b.id FROM t a JOIN t b ON a.id = b.id")
except ValueError as e:
    assert "id" in str(e)
else:
    raise AssertionError("two columns called id: ValueError expected")
assert c.row_factory is None`, `def query(conn, sql, params=()):
    cur = conn.execute(sql, params)
    if cur.description is None:
        return cur.rowcount
    names = [d[0] for d in cur.description]
    for n in names:
        if names.count(n) > 1:
            raise ValueError(f"column {n} appears twice")
    return [dict(zip(names, row)) for row in cur]`],
  ["c", "Insert in packs", "Write `insert_all(conn, rows, size=1000)`. `rows` is any iterable of tuples `(name, price)`, perhaps a generator with millions of entries, so never hold more than `size` rows. Insert them into the table `book(name, price)`, `size` rows per transaction, and commit after each pack. If a row in a pack fails, this pack is rolled back completely, earlier packs stay, and the exception goes on. Return the number of inserted rows.", `def insert_all(conn, rows, size=1000):
    rows = list(rows)
    conn.executemany("INSERT INTO book VALUES (?, ?)", rows)
    return len(rows)`, `import sqlite3
c = sqlite3.connect(":memory:")
c.execute("CREATE TABLE book (name TEXT, price INTEGER CHECK (price >= 0))")
count = lambda: c.execute("SELECT count(*) FROM book").fetchone()[0]
assert insert_all(c, ((f"b{i}", i) for i in range(25)), size=10) == 25 and count() == 25
assert not c.in_transaction, "the last pack must be committed as well"
assert insert_all(c, []) == 0
seen = []
def source():
    for i in range(30):
        seen.append(i)
        yield (f"c{i}", -1 if i == 15 else i)
try:
    insert_all(c, source(), size=10)
except sqlite3.IntegrityError:
    pass
else:
    raise AssertionError("the error must go on")
assert count() == 35, "first pack stays, second one is rolled back"
assert not c.in_transaction
assert len(seen) <= 21, "do not read all rows in advance"`, `from itertools import islice

def insert_all(conn, rows, size=1000):
    rows, total = iter(rows), 0
    while pack := list(islice(rows, size)):
        with conn:
            conn.executemany("INSERT INTO book VALUES (?, ?)", pack)
        total += len(pack)
    return total`],
  ["c", "Register a user", "The table is `account(id INTEGER PRIMARY KEY, email TEXT UNIQUE NOT NULL)`. Write `register(conn, email)`: it stores the email, trimmed and in lower case, and returns the new id. If the email exists already, raise your own `EmailTaken(Exception)` with the original error as `__cause__`. Other database errors go on unchanged. After each call no transaction may be open. Write `rename(conn, id, email)` too: it raises a `KeyError` if there is no such account.", `class EmailTaken(Exception):
    pass

def register(conn, email):
    return conn.execute(f"INSERT INTO account (email) VALUES ('{email}')").lastrowid

def rename(conn, id, email):
    conn.execute("UPDATE account SET email = ? WHERE id = ?", (email, id))`, `import sqlite3
c = sqlite3.connect(":memory:")
c.execute("CREATE TABLE account (id INTEGER PRIMARY KEY, email TEXT UNIQUE NOT NULL)")
a = register(c, " Ann@Example.org ")
b = register(c, "o'brien@example.org")
assert (a, b) == (1, 2) and not c.in_transaction
assert c.execute("SELECT email FROM account WHERE id = 1").fetchone() == ("ann@example.org",)
for call in (lambda: register(c, "ANN@example.org"), lambda: rename(c, 2, "ann@example.org")):
    try:
        call()
    except EmailTaken as e:
        assert isinstance(e.__cause__, sqlite3.IntegrityError)
    else:
        raise AssertionError("EmailTaken expected")
    assert not c.in_transaction, "roll back after the error"
rename(c, 2, "bob@example.org")
assert c.execute("SELECT email FROM account WHERE id = 2").fetchone() == ("bob@example.org",)
try:
    rename(c, 99, "x@example.org")
except KeyError:
    pass
else:
    raise AssertionError("KeyError expected")
c.execute("DROP TABLE account")
try:
    register(c, "z@example.org")
except sqlite3.OperationalError:
    pass`, `import sqlite3

class EmailTaken(Exception):
    pass

def _change(conn, email, sql, params):
    try:
        with conn:
            return conn.execute(sql, params)
    except sqlite3.IntegrityError as e:
        raise EmailTaken(email) from e

def register(conn, email):
    email = email.strip().lower()
    return _change(conn, email, "INSERT INTO account (email) VALUES (?)", (email,)).lastrowid

def rename(conn, id, email):
    email = email.strip().lower()
    cur = _change(conn, email, "UPDATE account SET email = ? WHERE id = ?", (email, id))
    if cur.rowcount == 0:
        raise KeyError(id)`],
],
/* == end db-api == */
/* == sqlite-python == */
'sqlite-python': [
  ["m", "Where does the code of SQLite run?", ["In a server process that Python starts","Inside your own process, as a C library","In the kernel","In a container"], 1, "There is no server and no port. A query is a function call that reads a file."],
  ["m", "`sqlite3.connect(\"shp.db\")` with a typing mistake in the name. What happens?", ["`FileNotFoundError`","`OperationalError: no such file`","A new, empty database is created","The most similar file is opened"], 2, "The error comes later, as “no such table”. With `file:…?mode=rw` and `uri=True` the file must exist."],
  ["m", "What does `STRICT` behind `CREATE TABLE (…)` do?", ["Values of the wrong type are refused","All columns become NOT NULL","Foreign keys are checked","Only one connection may write"], 0, "Without it the type of a column is only a preference, and a text can be stored in an INTEGER column."],
  ["m", "How do you store an amount of money in SQLite?", ["As REAL","As TEXT with a currency sign","As `Decimal`, the driver does the rest","As INTEGER in the smallest unit, for example cents"], 3, "REAL has binary rounding errors, and `Decimal` is refused by the driver without an adapter."],
  ["m", "What happened to the automatic conversion of `datetime` in Python 3.12?", ["It was removed","It is deprecated; you convert yourself or register your own adapter","It now stores time zones correctly","It became quicker"], 1, "Use `isoformat()` and `fromisoformat()` at the edge of the program."],
  ["m", "For how long is `PRAGMA foreign_keys = ON` valid?", ["For ever, it is stored in the file","Until the next commit","For this one connection","For all connections of the process"], 2, "That is why one function should open all connections and set it."],
  ["m", "You send `PRAGMA foreign_keys = ON` inside an open transaction. What happens?", ["Nothing, it is ignored without a message","An `OperationalError`","The transaction is committed","It works from the next row on"], 0, "With `autocommit=False` a transaction is always open, so set the pragma before."],
  ["m", "How many connections can write to a SQLite file at the same moment?", ["As many as there are cores","One per table","Five","One"], 3, "The lock is for the whole file. So transactions must be short."],
  ["m", "What does WAL mode change?", ["Several writers are possible","Readers and the one writer no longer block each other","The data is kept in memory only","Foreign keys are checked"], 1, "Changes are appended to a second file, and each reader keeps the state of its beginning."],
  ["m", "Where must the database file NOT lie in WAL mode?", ["On an SSD","In the home folder","On a network drive used by several computers","In a temporary folder"], 2, "The processes share memory for the index of the WAL file, so they have to be on one computer."],
  ["m", "What does `timeout=10` in `sqlite3.connect` mean?", ["How long to wait for a lock before “database is locked” is raised","How long a query may run","When an idle connection is closed","How long the file is kept in the cache"], 0, "The default is five seconds. It has nothing to do with slow queries."],
  ["m", "A transaction reads first and then wants to write; the error “database is locked” comes at once. What helps?", ["A longer `timeout`","A second cursor","`PRAGMA cache_size`","Starting with `BEGIN IMMEDIATE`"], 3, "Somebody else has written in the meantime, so what was read is old and waiting is useless. Take the right to write first."],
  ["m", "What does `autocommit=False` (Python 3.12) do?", ["It commits after each statement","It keeps a transaction open all the time, as PEP 249 describes it","It switches transactions off","It is the same as `isolation_level=None`"], 1, "After `commit()` the next transaction begins at once. `isolation_level=None` is like `autocommit=True`."],
  ["m", "Before which statement does the old transaction mode of `sqlite3` NOT send a `BEGIN`?", ["`INSERT`","`UPDATE`","`SELECT`","`DELETE`"], 2, "It only does so before statements that change rows. That surprises many people."],
  ["m", "What is the simplest correct way to use SQLite from several threads?", ["One connection for each thread","One global connection with `check_same_thread=False`","One cursor for each thread","A connection for each table"], 0, "Opening costs hardly anything. A shared connection would also mean a shared transaction."],
  ["m", "Two calls of `sqlite3.connect(\":memory:\")`. What do you get?", ["Two connections to one database","An error at the second call","One database that is written to disk","Two separate, empty databases"], 3, "This is why code that opens its own connection finds no tables in a test."],
  ["m", "How do you copy a database while programs are using it?", ["`shutil.copy`","`conn.backup(target)`","Read all rows with `fetchall`","Rename the file"], 1, "A plain copy can catch a half-finished state, and in WAL mode it misses the second file."],
  ["m", "What does `conn.create_function(\"slug\", 1, f)` do?", ["It writes `f` into the database file","It translates `f` into C","It makes `f` callable in SQL, for this connection","It creates an index on `f`"], 2, "The database runs in the same process, so it can call back into Python."],
  ["m", "Your production database is PostgreSQL. Why are tests on SQLite a doubtful idea?", ["Types, locks, dates and SQL dialect differ, so green tests prove little","SQLite is too slow for tests","SQLite cannot be used with pytest","The tests would need a network"], 0, "Test on the database that runs in the end, for example in a container."],
  ["m", "When do you change from SQLite to PostgreSQL?", ["At 1 GB of data","At 100,000 rows","When joins are needed","When several computers or many writers at once need the data"], 3, "Size is rarely the limit. The way it is used is."],
  ["o", `import sqlite3
c = sqlite3.connect(":memory:")
c.execute("CREATE TABLE t (n INTEGER)")
c.executemany("INSERT INTO t VALUES (?)", [("12",), ("twelve",)])
print(c.execute("SELECT n FROM t").fetchall())`, ["[(12,), (0,)]","[('12',), ('twelve',)]","[(12,), ('twelve',)]","[(12,), (None,)]"], 2, "The column prefers numbers: “12” becomes one, “twelve” cannot and stays a text."],
  ["o", `import sqlite3
c = sqlite3.connect(":memory:")
c.execute("CREATE TABLE t (n INTEGER) STRICT")
try:
    c.execute("INSERT INTO t VALUES ('twelve')")
except sqlite3.Error as e:
    print(type(e).__name__)`, ["IntegrityError","DataError","TypeError","OperationalError"], 0, "A STRICT table treats a wrong type like any other broken rule."],
  ["o", `import sqlite3
c = sqlite3.connect(":memory:")
c.execute("CREATE TABLE a (id INTEGER PRIMARY KEY)")
c.execute("CREATE TABLE b (a_id INTEGER REFERENCES a(id))")
c.execute("INSERT INTO b VALUES (99)")
print(c.execute("SELECT * FROM b").fetchall(), c.execute("PRAGMA foreign_keys").fetchone())`, ["[] (1,)","sqlite3.IntegrityError: FOREIGN KEY constraint failed","[(None,)] (0,)","[(99,)] (0,)"], 3, "Foreign keys are not checked until you switch them on for the connection."],
  ["o", `import sqlite3
c = sqlite3.connect(":memory:")
c.execute("PRAGMA foreign_keys = ON")
c.execute("CREATE TABLE a (id INTEGER PRIMARY KEY)")
c.execute("CREATE TABLE b (a_id INTEGER REFERENCES a(id) ON DELETE CASCADE)")
c.execute("INSERT INTO a VALUES (1), (2)")
c.execute("INSERT INTO b VALUES (1), (1), (2)")
c.execute("DELETE FROM a WHERE id = 1")
print(c.execute("SELECT count(*) FROM b").fetchone()[0])`, ["3","1","0","2"], 1, "With foreign keys on, the cascade deletes both children of row 1."],
  ["o", `import sqlite3
c = sqlite3.connect(":memory:", autocommit=False)
print(c.in_transaction, end=" ")
c.commit()
print(c.in_transaction)`, ["False False","True False","True True","False True"], 2, "In this mode a transaction is always open. The commit starts the next one at once."],
  ["o", `import sqlite3
c = sqlite3.connect(":memory:", autocommit=True)
c.execute("CREATE TABLE t (n)")
c.execute("INSERT INTO t VALUES (1)")
c.rollback()
print(c.in_transaction, c.execute("SELECT count(*) FROM t").fetchone()[0])`, ["False 1","False 0","True 1","True 0"], 0, "Each statement counts at once. `rollback()` has nothing to take back."],
  ["o", `import sqlite3
a = sqlite3.connect(":memory:")
b = sqlite3.connect(":memory:")
a.execute("CREATE TABLE t (n)")
print(len(a.execute("SELECT * FROM sqlite_master").fetchall()), len(b.execute("SELECT * FROM sqlite_master").fetchall()))`, ["1 1","0 0","2 0","1 0"], 3, "Each `:memory:` connection has its own database."],
  ["o", `import sqlite3
from decimal import Decimal
c = sqlite3.connect(":memory:")
try:
    c.execute("SELECT ?", (Decimal("1.5"),))
except sqlite3.Error as e:
    print(type(e).__name__, "decimal" in str(e))`, ["DataError True","ProgrammingError True","TypeError False","IntegrityError True"], 1, "The driver knows only None, int, float, str and bytes, unless you register an adapter."],
  ["o", `import sqlite3
c = sqlite3.connect(":memory:")
print(c.execute("SELECT ?, typeof(?), typeof(NULL)", (True, 1.0)).fetchone())`, ["(True, 'real', 'null')","(1, 'integer', 'null')","(1, 'real', 'null')","('True', 'real', 'text')"], 2, "There is no boolean type: True becomes 1. Whole floats stay real."],
  ["o", `import sqlite3
c = sqlite3.connect(":memory:")
c.create_function("twice", 1, lambda x: None if x is None else x * 2)
print(c.execute("SELECT twice(21), twice('ab'), twice(NULL)").fetchone())`, ["(42, 'abab', None)","(42, 0, 0)","(42, 'abab', 0)","sqlite3.OperationalError: user-defined function raised exception"], 0, "The function gets Python values and returns Python values. NULL is None."],
  ["o", `import sqlite3
c = sqlite3.connect(":memory:")
c.execute("CREATE TABLE w (word TEXT PRIMARY KEY, n INTEGER)")
for word in "a b a a".split():
    c.execute("INSERT INTO w VALUES (?, 1) ON CONFLICT (word) DO UPDATE SET n = n + 1", (word,))
print(c.execute("SELECT * FROM w ORDER BY word").fetchall())`, ["[('a', 1), ('b', 1)]","[('a', 4), ('b', 4)]","sqlite3.IntegrityError: UNIQUE constraint failed: w.word","[('a', 3), ('b', 1)]"], 3, "The upsert inserts the first time and counts up afterwards."],
  ["o", `import sqlite3
a = sqlite3.connect(":memory:")
a.execute("CREATE TABLE t (n)")
a.execute("INSERT INTO t VALUES (1)")
a.commit()
b = sqlite3.connect(":memory:")
a.backup(b)
a.execute("INSERT INTO t VALUES (2)")
print(a.execute("SELECT count(*) FROM t").fetchone()[0], b.execute("SELECT count(*) FROM t").fetchone()[0])`, ["2 2","2 1","1 1","2 0"], 1, "The backup is a copy of that moment. Later changes do not arrive there."],
  ["t", "What does it mean that SQLite is an embedded database, and what follows from it?", "It is a C library in the process of the program, and the data is one file. So there is no network and no login: a small query costs microseconds, and many small queries are no problem. On the other hand there is no server that coordinates: all processes must be on one computer, the lock covers the whole file, only one connection writes at a time, and there are no users and rights. A crash is no problem, because a journal undoes unfinished changes at the next opening."],
  ["t", "Explain the difference between the rollback journal and WAL.", "With the rollback journal the old pages are saved to a second file, and then the main file is changed. For this the writer must be alone for a moment, so readers and the writer block each other. In WAL mode the new pages are appended to a second file and the main file stays as it is. Readers note a position and see a fixed state. So reading and writing go on side by side. A checkpoint later carries the changes over. Two writers still have to take turns."],
  ["t", "Users report “database is locked” now and then. How do you proceed?", "First I look for transactions that are open too long: a network call or user input between the first change and the commit, or a forgotten commit. Then I switch on WAL, so that readers do not count, and set a timeout of some seconds. If the error comes at once, a transaction has read first and wants to write later on an old state; there I use BEGIN IMMEDIATE. If there are really many writers, I send all writes through one thread with a queue, or I change to PostgreSQL."],
  ["t", "What does type affinity mean, and how do you get strict types?", "In a normal table the declared type is only a preference. SQLite tries to convert a value, and if this fails, it stores the value as it is, so a text can be in an INTEGER column. The type belongs to the value. The length in VARCHAR(10) is ignored, too. With STRICT behind the table definition only a few types are allowed and wrong values raise an IntegrityError. In old tables I look for strange rows with typeof(column) and add CHECK rules."],
  ["t", "Which settings does your function for opening a SQLite connection contain, and why?", "A path from a fixed place, with mode=rw if the file must exist, because otherwise an empty one is created. A timeout, so that short locks are waited for. PRAGMA foreign_keys = ON, since this is off for each new connection. PRAGMA journal_mode = WAL, so that readers and the writer do not disturb each other, perhaps with synchronous = NORMAL. A chosen transaction mode, autocommit False or True with BEGIN IMMEDIATE. And a row factory. As all this is in one place, nobody forgets it."],
  ["t", "How do you handle dates, booleans and money in SQLite?", "SQLite has only NULL, INTEGER, REAL, TEXT and BLOB. Dates I store as ISO text in UTC, because it sorts correctly and the date functions of SQLite understand it, or as Unix seconds. The automatic adapters of Python are deprecated since 3.12, so I convert with isoformat and fromisoformat in the module for the data. Booleans are 0 and 1, with a CHECK. Money is a whole number of cents, because REAL has rounding errors."],
  ["t", "May several threads use one sqlite3 connection?", "Python forbids it at first with check_same_thread. The reason is not the library, which is thread-safe in its usual build, but the transaction: it belongs to the connection. If two threads share it, a commit of one makes half-finished work of the other permanent. So each thread gets its own connection, which costs hardly anything. If I must share, I set check_same_thread=False and guard whole transactions with a lock, or one thread does all the writing."],
  ["t", "How do you use SQLite in tests, and where is the danger?", "With `:memory:` each test gets a fresh database in less than a millisecond. The database lives only in this one connection, so the code under test must receive the connection, or I use a file in tmp_path. For a large schema I keep a template and copy it with backup. The danger: if production runs on PostgreSQL, the tests check another system, with other types, locks and SQL. Then I test the data layer against a real PostgreSQL in a container."],
  ["t", "How do you make a safe backup of a SQLite database that is in use?", "Not with a simple copy of the file, because a writer may be in the middle, and in WAL mode the newest changes are in a second file. The method conn.backup(target) copies page by page and starts again if something changes, so the copy is a consistent state. With the SQL command VACUUM INTO I get a compact copy. Then I open the copy, run PRAGMA integrity_check, and store it on another computer. For continuous copies there are tools such as Litestream."],
  ["t", "A team wants to run a small web shop on one server with SQLite. What do you say?", "It can work well. Reading is very quick, since there is no network, and with WAL readers do not notice the writer. A shop writes a few orders per minute, while SQLite manages hundreds of short transactions per second. I would set WAL, a timeout, foreign keys and BEGIN IMMEDIATE, and plan backups. I would name the limits: a second server cannot use the file, long write transactions stop everybody, and an update without a pause is harder. If growth to several servers is planned, I start with PostgreSQL."],
  ["c", "A safe opening", "Write `connect(path)`: it returns a connection with `autocommit=True`, a timeout of 5 seconds, foreign keys switched on and `sqlite3.Row` as row factory. If the file does not exist, a `FileNotFoundError` is raised and no file is created. `\":memory:\"` is allowed. Write also a context manager `writing(conn)`: it begins with `BEGIN IMMEDIATE`, commits at the end, and rolls back on any exception.", `import sqlite3
from contextlib import contextmanager

def connect(path):
    return sqlite3.connect(path)

@contextmanager
def writing(conn):
    yield conn
    conn.commit()`, `import os, sqlite3, tempfile
folder = tempfile.mkdtemp()
missing = os.path.join(folder, "none.db")
try:
    connect(missing)
except FileNotFoundError:
    pass
else:
    raise AssertionError("FileNotFoundError expected")
assert not os.path.exists(missing), "no empty file may be created"
real = os.path.join(folder, "shop 1.db")
sqlite3.connect(real).close(); open(real, "a").close()
c = connect(real)
assert c.execute("PRAGMA foreign_keys").fetchone()[0] == 1
assert c.autocommit is True and c.row_factory is sqlite3.Row
c.close()
c = connect(":memory:")
c.execute("CREATE TABLE t (n INTEGER) STRICT")
with writing(c):
    assert c.in_transaction, "BEGIN IMMEDIATE is missing"
    c.execute("INSERT INTO t VALUES (1)")
assert not c.in_transaction
for error in (ValueError, KeyboardInterrupt):
    try:
        with writing(c):
            c.execute("INSERT INTO t VALUES (2)")
            raise error
    except error:
        pass
    assert not c.in_transaction, "roll back"
assert [r["n"] for r in c.execute("SELECT n FROM t")] == [1]`, `import os
import sqlite3
from contextlib import contextmanager

def connect(path):
    if path != ":memory:" and not os.path.exists(path):
        raise FileNotFoundError(path)
    conn = sqlite3.connect(path, timeout=5, autocommit=True)
    conn.execute("PRAGMA foreign_keys = ON")
    conn.row_factory = sqlite3.Row
    return conn

@contextmanager
def writing(conn):
    conn.execute("BEGIN IMMEDIATE")
    try:
        yield conn
    except BaseException:
        conn.execute("ROLLBACK")
        raise
    conn.execute("COMMIT")`],
  ["c", "Small migrations", "Write `migrate(conn, steps)`. `steps` is a list of SQL statements, one per version. SQLite has a number for you in the file: `PRAGMA user_version`. Run only the steps that are missing, each one together with its new version number in one transaction. If a step fails, its changes and its number are taken back, the earlier ones stay, and the error goes on. Return the version reached. If the file is newer than `steps`, raise a `RuntimeError`. The connection has `autocommit=True`.", `def migrate(conn, steps):
    for sql in steps:
        conn.execute(sql)
    return len(steps)`, `import sqlite3
c = sqlite3.connect(":memory:", autocommit=True)
version = lambda: c.execute("PRAGMA user_version").fetchone()[0]
steps = ["CREATE TABLE a (n INTEGER)", "INSERT INTO a VALUES (1)"]
assert migrate(c, steps) == 2 and version() == 2
assert migrate(c, steps) == 2, "a second call does nothing"
assert c.execute("SELECT count(*) FROM a").fetchone()[0] == 1
steps += ["ALTER TABLE a ADD COLUMN m INTEGER", "INSERT INTO nothing VALUES (1)", "DROP TABLE a"]
try:
    migrate(c, steps)
except sqlite3.OperationalError:
    pass
else:
    raise AssertionError("the error must go on")
assert version() == 3, version()
assert not c.in_transaction
steps[3] = "UPDATE a SET m = 5"
assert migrate(c, steps[:4]) == 4
assert c.execute("SELECT * FROM a").fetchall() == [(1, 5)]
try:
    migrate(c, steps[:2])
except RuntimeError:
    pass
else:
    raise AssertionError("the file is newer than the program")`, `def migrate(conn, steps):
    version = conn.execute("PRAGMA user_version").fetchone()[0]
    if version > len(steps):
        raise RuntimeError(f"file has version {version}, program knows {len(steps)}")
    for number in range(version, len(steps)):
        conn.execute("BEGIN IMMEDIATE")
        try:
            conn.execute(steps[number])
            conn.execute(f"PRAGMA user_version = {number + 1}")
        except BaseException:
            conn.execute("ROLLBACK")
            raise
        conn.execute("COMMIT")
    return len(steps)`],
  ["c", "Your own aggregate", "SQLite has no median. Write `add_median(conn)`, so that `SELECT median(x) FROM …` works: NULL is ignored, without values the result is NULL, and with an even number it is the mean of the two in the middle, as a float. It must also work with `GROUP BY`. Then write `medians(conn)`, which returns a dictionary `city → median price` for the table `sale(city, price)`, computed by SQL.", `def add_median(conn):
    conn.create_aggregate("median", 1, None)

def medians(conn):
    return {}`, `import sqlite3
c = sqlite3.connect(":memory:")
add_median(c)
one = lambda sql: c.execute(sql).fetchone()[0]
c.execute("CREATE TABLE sale (city TEXT, price INTEGER)")
assert one("SELECT median(price) FROM sale") is None
assert medians(c) == {}
c.executemany("INSERT INTO sale VALUES (?, ?)", [("Rome", 5), ("Oslo", 9), ("Rome", 100), ("Rome", 1), ("Oslo", None), ("Oslo", 4), ("Bonn", None)])
assert one("SELECT median(price) FROM sale WHERE city = 'Rome'") == 5
assert medians(c) == {"Rome": 5, "Oslo": 6.5, "Bonn": None}, medians(c)
assert one("SELECT median(price) FROM sale") == 5`, `from statistics import median

class Median:
    def __init__(self):
        self.values = []
    def step(self, value):
        if value is not None:
            self.values.append(value)
    def finalize(self):
        return median(self.values) if self.values else None

def add_median(conn):
    conn.create_aggregate("median", 1, Median)

def medians(conn):
    return dict(conn.execute("SELECT city, median(price) FROM sale GROUP BY city"))`],
],
/* == end sqlite-python == */
/* == postgres-psycopg == */
'postgres-psycopg': [
  ["m", "Which package do you install for a new project with psycopg 3?", ["`psycopg3`","`psycopg2-binary`","`psycopg[binary]`","`python-postgres`"], 2, "Version 3 is called `psycopg` without a number. `[binary]` brings the C library along."],
  ["m", "What does psycopg 3 send for `WHERE house = %s` with the value 7?", ["The text `WHERE house = $1` and, separately, the value 7","The text `WHERE house = 7`","The text `WHERE house = '7'`","A prepared statement with 7 in its name"], 0, "This is server-side binding. psycopg2 built the finished text in the client."],
  ["m", "`WHERE id IN %s` with a tuple worked in psycopg2. What do you write now?", ["`WHERE id IN (%s)` with a tuple","`WHERE id = ANY(%s)` with a list","`WHERE id IN {ids}` in an f-string","`WHERE id LIKE %s`"], 1, "A list becomes an array, one parameter for any number of ids, also for none."],
  ["m", "Why does `cur.execute(\"SET timezone TO %s\", (\"UTC\",))` fail?", ["`UTC` is not a time zone","Strings need quotes in SQL","`SET` works only with autocommit","Commands such as SET accept no server-side parameters"], 3, "Use the function: `SELECT set_config('timezone', %s, false)`."],
  ["m", "You pass a dict for a `jsonb` column. What happens?", ["It is stored as text","An error: psycopg cannot adapt a dict; wrap it in `Jsonb(…)`","It becomes an hstore","Only its keys are stored"], 1, "psycopg does not want to guess which type you mean. On the way back you get a dict without help."],
  ["m", "Which column type do you take for a moment in time?", ["`timestamptz`","`timestamp`","`text`","`date`"], 0, "`timestamp` loses the zone. `timestamptz` arrives as a datetime with a time zone."],
  ["m", "What does `class_row(Reading)` expect?", ["That Reading inherits from dict","That Reading has exactly one field","That the table is called reading","That the names of the columns match the parameters of Reading"], 3, "Each row is passed as keyword arguments. Use `AS` in the SQL if a name differs."],
  ["m", "Why is a row factory a function that returns a function?", ["Because Python needs it for decorators","To make it slower but safer","The names of the columns are collected once per query, the inner function runs for each row","So that it can be pickled"], 2, "The preparation happens once, and the quick part a million times."],
  ["m", "A program has only sent a SELECT and now waits. How does PostgreSQL show its session?", ["`active`","`idle in transaction`","`idle`","`closed`"], 1, "The first statement opened a transaction, a SELECT as well. End it, or use `autocommit=True`."],
  ["m", "Why is COPY much quicker than single INSERTs?", ["It switches off the disk","It uses several cores","Rows travel in one stream, without a statement and an answer for each","It stores the rows in memory only"], 2, "No waiting per row, no parsing per row."],
  ["m", "One of 2 million rows in a COPY has a wrong value. What happens?", ["The whole COPY fails, no row is stored","This row is skipped","The value becomes NULL","Only the rows after it are missing"], 0, "COPY is all or nothing. So load into a loose staging table and filter afterwards."],
  ["m", "Why load into a temporary table first?", ["Because COPY works only with temporary tables","To save memory on the client","Because it is encrypted","COPY cannot do ON CONFLICT or filtering; a single INSERT … SELECT then does the merge"], 3, "This is the staging pattern. All of it runs in one transaction and can be repeated."],
  ["m", "What makes a cursor in psycopg a server-side cursor?", ["`fetchmany`","A name: `conn.cursor(name=\"export\")`","`itersize`","`with`"], 1, "Without a name the client receives the complete result during `execute`."],
  ["m", "You read 10 million rows with a named cursor and it is slow. What do you check first?", ["The name of the cursor","The colour of the plan","`itersize`: with 100 rows per pack that is 100,000 trips","The version of Python"], 2, "With 5,000 rows per pack only 2,000 trips are left."],
  ["m", "What does pipeline mode save?", ["Waiting for each answer before the next statement is sent","Memory on the server","The planning of queries","Commits"], 0, "30 queries need about one trip instead of 30. The server still works one after the other."],
  ["m", "In a pipeline you call `execute` and at once `fetchone()`, thirty times. What is the gain?", ["30 times","15 times","It depends on the disk","None, since each fetch waits for its answer"], 3, "Send all of them first and fetch the results afterwards."],
  ["m", "“prepared statement does not exist” appears only in production. What is probably in between?", ["A firewall","PgBouncer in transaction mode, which changes the server connection","A read replica","The binary package"], 1, "Prepared statements live in one server connection. `prepare_threshold=None` helps, or a new PgBouncer with libpq 17."],
  ["m", "How do you recognise which UNIQUE rule was broken?", ["By the text of the message","By `e.args[1]`","By `e.diag.constraint_name`","By `cur.rowcount`"], 2, "The text depends on the language of the server. Class and name of the rule do not."],
  ["m", "After an error in a transaction each further statement fails with “current transaction is aborted”. What do you do?", ["Roll back, and look further up in the log for the first error","Open a second cursor","Call `commit()`","Send the statement again until it works"], 0, "PostgreSQL refuses everything until the rollback. A savepoint protects against an expected error."],
  ["m", "Thirty small queries fetch one value for each greenhouse. What do you try before a pipeline?", ["Threads","A cache with Redis","A server-side cursor","One query with `= ANY(%s)` and GROUP BY"], 3, "The best trip is the one that does not take place."],
  ["o", `trip, work = 2, 0.5
n = 10
print(n * (trip + work), trip + n * work)`, ["25.0 25.0","25.0 7.0","20.0 7.0","7.0 25.0"], 1, "One after the other each query pays for its trip. In a pipeline the trip counts about once."],
  ["o", `rows, itersize = 1_000_000, 100
print(rows // itersize, rows // 5000)`, ["10000 200","100 5000","1000 20","10000 5000"], 0, "The size of the packs decides on the number of trips."],
  ["o", `import re
n = iter(range(1, 9))
print(re.sub("%s", lambda m: "$" + str(next(n)), "a = %s AND b > %s"))`, ["a = $1 AND b > $1","a = %s AND b > %s","a = $0 AND b > $1","a = $1 AND b > $2"], 3, "This is what the server gets: numbered places, and the values beside them."],
  ["o", `row = (7, None, "a\\tb")
print(repr("\\t".join("\\\\N" if v is None else str(v).replace("\\t", "\\\\t") for v in row)))`, ["'7\\tNone\\ta\\\\tb'","'7\\t\\\\N\\ta\\tb'","'7\\t\\\\N\\ta\\\\tb'","'7\\t\\ta\\\\tb'"], 2, "COPY separates columns with a tab, writes NULL as \\N, and a tab in the text gets a backslash."],
  ["o", `from dataclasses import dataclass
@dataclass
class R:
    house: int
    temp: float
names, row = ["house", "tmp"], (7, 21.5)
try:
    print(R(**dict(zip(names, row))))
except TypeError as e:
    print("tmp" in str(e))`, ["R(house=7, temp=21.5)","True","False","R(house=7, temp=None)"], 1, "`class_row` works like this. A column with a wrong name is an unexpected keyword argument."],
  ["o", `rows = iter(range(7))
packs = []
while pack := [r for _, r in zip(range(3), rows)]:
    packs.append(pack)
print(packs)`, ["[[0, 1, 2], [3, 4, 5], [6], []]","[[0, 1, 2], [3, 4, 5], [6]]","[[0, 1, 2], [4, 5, 6]]","[[0, 1, 2, 3, 4, 5, 6]]"], 1, "zip asks the range first, so no row is lost when a pack is full."],
  ["o", `import sqlite3
c = sqlite3.connect(":memory:")
c.execute("CREATE TABLE m (k INTEGER PRIMARY KEY, v)")
c.execute("INSERT INTO m VALUES (1, 'old')")
c.executemany("INSERT INTO m VALUES (?, ?) ON CONFLICT (k) DO UPDATE SET v = excluded.v", [(1, "new"), (2, "two")])
print(c.execute("SELECT * FROM m").fetchall())`, ["[(1, 'old'), (2, 'two')]","[(1, 'old'), (1, 'new'), (2, 'two')]","[(1, 'new'), (2, 'two')]","[(2, 'two')]"], 2, "`excluded` is the row that wanted to come in. The syntax is the same in PostgreSQL."],
  ["o", `import json
info = {"model": "T4", "limits": [5, 40]}
print(json.loads(json.dumps(info)) == info, type(json.dumps(info)).__name__)`, ["True str","False str","True bytes","True dict"], 0, "`Jsonb` does this on the way in. On the way out you get the dict again."],
  ["o", `from datetime import datetime, timezone, timedelta
a = datetime(2026, 7, 1, 12, tzinfo=timezone.utc)
b = datetime(2026, 7, 1, 14, tzinfo=timezone(timedelta(hours=2)))
print(a == b, b.astimezone(timezone.utc).hour)`, ["False 14","False 12","True 14","True 12"], 3, "`timestamptz` stores the moment, not the zone. Both are the same moment."],
  ["o", `class UniqueViolation(Exception):
    constraint = "account_email_key"
TEXTS = {"account_email_key": "email taken"}
try:
    raise UniqueViolation("doppelter Schlüsselwert")
except UniqueViolation as e:
    print(TEXTS.get(e.constraint, "error"), "duplicate" in str(e))`, ["error True","email taken False","email taken True","error False"], 1, "The server may speak any language. The name of the rule stays the same."],
  ["o", `ids = []
print(any(x in ids for x in (1, 2)), "id IN (" + ", ".join("%s" for _ in ids) + ")")`, ["False id IN ()","False id IN (%s)","True id IN ()","False id IN (None)"], 0, "An empty `IN ()` is a syntax error in PostgreSQL. `= ANY(%s)` with an empty list simply finds nothing."],
  ["o", `def stream(rows):
    for r in rows:
        yield f"{r}\\n".encode()
size = 0
for data in stream(range(100)):
    size += len(data)
print(size, type(data).__name__)`, ["100 str","200 bytes","290 bytes","290 str"], 2, "`COPY … TO STDOUT` gives blocks of bytes. You write them into a file without making Python objects."],
  ["t", "What is the difference between client-side and server-side binding?", "With client-side binding, as in psycopg2, the driver builds a complete SQL text with quoted values and sends it. With server-side binding, as in psycopg 3, the text goes to the server with $1, $2 and the values travel separately with their types. This is safe by construction, allows prepared statements and binary values. The price: parameters work only where the server allows them, so not in SET or CREATE, not as a list for IN, and only one statement per call. For special cases there is ClientCursor."],
  ["t", "How do you load two million rows into PostgreSQL from Python?", "With COPY. I open `cur.copy(\"COPY t (a, b) FROM STDIN\")` and give rows from a generator to write_row, so nothing big is kept in memory. If rows may exist already or have errors, I load into a temporary table without rules and then run one INSERT … SELECT with a filter and ON CONFLICT, all in a single transaction. So the import can be repeated. For very large first imports I create indexes afterwards. At the end I run ANALYZE and compare the number of rows."],
  ["t", "Your export of a large table fails for lack of memory. Why, and what do you change?", "The normal cursor receives the complete result already in execute, and fetchone only reads from this memory. A named cursor leaves the result on the server and fetches packs; I set itersize to some thousands so that the trips do not dominate. If the rows only go into a file, COPY (SELECT …) TO STDOUT is better, since the blocks are written without making Python objects. In both cases the transaction stays open during the export, so I keep it short or read from a replica."],
  ["t", "What is pipeline mode, and when is it worth it?", "Normally the client sends a statement and waits for the answer. In a pipeline it sends many without waiting, the server works through them in order, and the answers come back in order. The gain is the travel time: with 2 ms and thirty statements about 58 ms. It is worth it for independent statements and a noticeable distance. It brings nothing if each statement needs the result of the one before. If one fails, the following ones are skipped. Before that I check whether a single query would do."],
  ["t", "What does “idle in transaction” mean, and why is it dangerous?", "The session has opened a transaction and is doing nothing. In psycopg a SELECT is enough for that. The snapshot of this transaction forces PostgreSQL to keep dead rows, so VACUUM cannot clean up and tables grow. Locks it holds block migrations, and behind a waiting ALTER TABLE all other queries wait. I use short with blocks, autocommit for reading programs, never wait for the network inside a transaction, and set idle_in_transaction_session_timeout on the server."],
  ["t", "How do you handle errors of PostgreSQL in a web application?", "I catch classes, not texts. psycopg has a class for each error code, for example errors.UniqueViolation or errors.SerializationFailure. From e.diag.constraint_name I learn which rule was broken, and a dictionary turns it into a message for the user. Serialisation errors and deadlocks I repeat, with the whole transaction. Everything else is logged and becomes a 500. After an error the transaction is dead until the rollback, so I work with blocks that do it by themselves."],
  ["t", "What do you have to watch for when PgBouncer stands in front of the database?", "In transaction mode each transaction can get another server connection. Everything that belongs to the session is then unreliable: prepared statements, SET, LISTEN, temporary tables that should outlive a transaction, and advisory locks for the session. I switch off automatic preparation with prepare_threshold=None or use a PgBouncer that follows prepared statements, together with libpq 17. Settings I make with SET LOCAL within the transaction. LISTEN gets a direct connection past the bouncer."],
  ["t", "Why does psycopg refuse a dict, although it accepts a list?", "A list has a clear counterpart, the array. A dict could be json, jsonb or hstore, and a wrong guess would show only later, for example because an index is not used. So psycopg demands that I say it: Jsonb(value) or Json(value). If my program always means jsonb, I can register a dumper for dict once, for the connection or globally. When reading there is no question, since the server says the type of the column, so json arrives as a dict."],
  ["t", "Compare psycopg 3 and asyncpg.", "psycopg 3 follows the DB-API and has the same interface for normal and async code, with COPY, pipelines, row factories and types that can be extended. Django and SQLAlchemy support it. asyncpg is only for asyncio, has its own interface with $1 in the SQL and is very quick, since it speaks the protocol itself in Cython. If I write an async service without an ORM and count every microsecond, asyncpg is attractive. For most projects one driver for scripts, web and tests is worth more, so I take psycopg."],
  ["t", "How do you find out whether your program wastes time in the network?", "I count the statements per request, with a log or a trace, and measure the travel time with SELECT 1. Statements times travel time is the waiting. In pg_stat_statements I see the time on the server; if it is small and my program still waits long, the trips are to blame. Then I combine: ANY instead of a loop, a join, executemany or COPY for writing, a pipeline for the rest. And I check that program and database stand in the same region."],
  ["c", "The format of COPY", "Write `copy_text(rows)`: it is a generator and gives one line (str) per row in the text format of COPY: a tab between columns, a line break at the end, `\\N` for None, `t` and `f` for booleans, ISO format for `datetime` and `date`, and a backslash in front of backslash, or `\\t`, `\\n`, `\\r` for the characters. Write the way back too: `parse(line)` returns a list of str and None.", `def copy_text(rows):
    for row in rows:
        yield "\\t".join(map(str, row)) + "\\n"

def parse(line):
    return line.split("\\t")`, `from datetime import datetime, date, timezone
import types
g = copy_text(iter([(7, 21.5, None)]))
assert isinstance(g, types.GeneratorType), "generator, so that nothing big is kept"
assert next(g) == "7\\t21.5\\t\\\\N\\n"
row = (True, False, date(2026, 12, 26), datetime(2026, 1, 2, 3, 4, tzinfo=timezone.utc))
assert list(copy_text([row])) == ["t\\tf\\t2026-12-26\\t2026-01-02T03:04:00+00:00\\n"]
nasty = ["a\\tb", "line\\nbreak", "back\\\\slash", "\\\\N", "", "\\r", "\\\\t", None]
line = next(copy_text([nasty]))
assert line.count("\\n") == 1 and line.endswith("\\n") and line.count("\\t") == 7, line
assert parse(line) == nasty, parse(line)`, `import re
from datetime import date

OUT = str.maketrans({"\\\\": "\\\\\\\\", "\\t": "\\\\t", "\\n": "\\\\n", "\\r": "\\\\r"})
BACK = {"t": "\\t", "n": "\\n", "r": "\\r", "\\\\": "\\\\"}

def _field(v):
    if v is None:
        return "\\\\N"
    if isinstance(v, bool):
        return "t" if v else "f"
    if isinstance(v, date):
        return v.isoformat()
    return str(v).translate(OUT)

def copy_text(rows):
    for row in rows:
        yield "\\t".join(map(_field, row)) + "\\n"

def parse(line):
    fields = line.removesuffix("\\n").split("\\t")
    return [None if f == "\\\\N" else re.sub(r"\\\\(.)", lambda m: BACK[m[1]], f) for f in fields]`],
  ["c", "Named parameters for the server", "Write `convert(sql, params)`. In `sql` stand names such as `%(house)s`, and `%%` for a percent sign. Return `(text, values)`: every name becomes `$1`, `$2`, … in the order of its first appearance, and a name that is used twice gets the same number. `values` is a list in this order. A name that is missing in `params` raises a `KeyError`. A lonely `%` raises a `ValueError`.", `def convert(sql, params):
    return sql % params, list(params.values())`, `sql, values = convert("SELECT * FROM m WHERE house = %(h)s AND (temp > %(t)s OR max_house = %(h)s)", {"t": 30, "h": 7, "unused": 1})
assert sql == "SELECT * FROM m WHERE house = $1 AND (temp > $2 OR max_house = $1)", sql
assert values == [7, 30]
assert convert("SELECT 1", {}) == ("SELECT 1", [])
assert convert("note LIKE 'a%%' AND x = %(x)s", {"x": "%(y)s"}) == ("note LIKE 'a%' AND x = $1", ["%(y)s"])
for sql, params, error in [("a = %(b)s", {}, KeyError), ("a = 5 % 2", {}, ValueError), ("a = %s", {}, ValueError), ("LIKE 'x%'", {}, ValueError)]:
    try:
        convert(sql, params)
    except error:
        pass
    else:
        raise AssertionError(f"{error.__name__} expected for {sql}")`, `import re

def convert(sql, params):
    order = {}
    def place(m):
        if m[0] == "%%":
            return "%"
        if m[1] is None:
            raise ValueError("single % in the statement")
        return f"\${order.setdefault(m[1], len(order) + 1)}"
    text = re.sub(r"%\\((\\w+)\\)s|%%|%", place, sql)
    return text, [params[name] for name in order]`],
  ["c", "Load and merge", "The table is `m(house INTEGER, at TEXT, temp REAL, PRIMARY KEY (house, at))`. Write `load(conn, rows)` for a `sqlite3` connection: load all rows into a temporary table first, then take over with a single `INSERT … SELECT`: only temperatures from -40 to 80, and existing keys get the new value. If a key appears several times in `rows`, the last one counts. Return `(read, rejected)`. A second call with the same rows changes nothing. If something fails, the table is as before.", `def load(conn, rows):
    for row in rows:
        conn.execute("INSERT INTO m VALUES (?, ?, ?)", row)
    return 0, 0`, `import sqlite3
c = sqlite3.connect(":memory:")
c.execute("CREATE TABLE m (house INTEGER, at TEXT, temp REAL, PRIMARY KEY (house, at))")
c.execute("INSERT INTO m VALUES (7, 'a', 1.0)")
c.commit()
data = [(7, "a", 2.0), (7, "b", 999.0), (8, "a", 3.0), (8, "a", 4.0), (9, "a", None), (9, "b", 80.0)]
table = lambda: c.execute("SELECT * FROM m ORDER BY house, at").fetchall()
want = [(7, "a", 2.0), (8, "a", 4.0), (9, "b", 80.0)]
assert load(c, iter(data)) == (6, 2)
assert table() == want, table()
assert load(c, data) == (6, 2) and table() == want, "repeatable"
assert not c.in_transaction
def broken():
    yield (7, "a", 5.0)
    raise OSError("connection lost")
try:
    load(c, broken())
except OSError:
    pass
else:
    raise AssertionError("the error must go on")
assert table() == want and not c.in_transaction`, `def load(conn, rows):
    with conn:
        conn.execute("CREATE TEMP TABLE IF NOT EXISTS incoming (n INTEGER PRIMARY KEY, house, at, temp)")
        conn.execute("DELETE FROM incoming")
        conn.executemany("INSERT INTO incoming (house, at, temp) VALUES (?, ?, ?)", rows)
        good = "temp BETWEEN -40 AND 80"
        read, taken = conn.execute(f"SELECT count(*), coalesce(sum({good} IS TRUE), 0) FROM incoming").fetchone()
        conn.execute(f"""INSERT INTO m SELECT house, at, temp FROM incoming WHERE {good} ORDER BY n
            ON CONFLICT (house, at) DO UPDATE SET temp = excluded.temp""")
    return read, read - taken`],
],
/* == end postgres-psycopg == */
};
