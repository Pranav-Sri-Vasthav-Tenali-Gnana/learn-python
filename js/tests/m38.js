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
/* == mysql-python == */
'mysql-python': [
  ["m", "Which driver is written in pure Python?", ["mysqlclient","PyMySQL","MySQLdb","asyncpg"], 1, "mysqlclient (imported as `MySQLdb`) wraps the C library and is quicker with many rows."],
  ["m", "Why can a column with the character set `utf8` not store an emoji in MySQL?", ["Emojis are not Unicode","The driver removes them","This `utf8` allows at most three bytes per character, an emoji needs four","Emojis are only allowed in BLOB columns"], 2, "The complete UTF-8 is called `utf8mb4` in MySQL."],
  ["m", "Where does `utf8mb4` have to be set?", ["In the table or column and in the connection","Only in the connection","Only in the operating system","Only in the Python file"], 0, "If one of them speaks another character set, characters are lost or changed on the way."],
  ["m", "What does `ai_ci` in `utf8mb4_0900_ai_ci` mean?", ["Automatic index, case index","ASCII input, compressed index","Artificial intelligence for searching","Accents and case do not count when comparing"], 3, "So `'René' = 'rene'` is true, even for a UNIQUE index."],
  ["m", "Which collation fits a column with voucher codes, where `abC` and `ABC` are different?", ["`utf8mb4_0900_ai_ci`","`utf8mb4_bin`","`utf8mb4_general_ci`","None can do that"], 1, "`_bin` compares exactly. Also possible: `utf8mb4_0900_as_cs`."],
  ["m", "How do PyMySQL and mysqlclient pass values?", ["As prepared statements on the server","As numbered parameters `$1`","They escape them and build the finished SQL text in the client","In a second connection"], 2, "This is safe, because the driver does it by type and character set. psycopg 3 sends them separately."],
  ["m", "What does the normal cursor of PyMySQL do at `execute`?", ["It fetches all rows into the memory of the program","It fetches the first row only","It fetches 100 rows","It fetches nothing until `fetchall`"], 0, "It is buffered. For large results there is `SSCursor` or reading in packs by key."],
  ["m", "“Unread result found” with MySQL Connector. What happened?", ["The table is empty","The result was read twice","The connection timed out","Rows of an earlier query are still waiting, since the cursor is unbuffered by default"], 3, "Read the rest, or use `cursor(buffered=True)`."],
  ["m", "An export with `SSCursor` calls a slow web service for each row and dies with “Lost connection”. Why?", ["The web service closes MySQL","The server could not send its rows for longer than `net_write_timeout`","SSCursor allows only 1,000 rows","The rows are too long"], 1, "Read quickly, for example into a file first, or read packs by key."],
  ["m", "The first query every morning fails with 2006, “server has gone away”. What is the reason?", ["MySQL restarts at midnight","The password has expired","The connection was silent for longer than `wait_timeout` and was closed","The table is locked"], 2, "Eight hours by default. A pool with a check before use solves it."],
  ["m", "Which other reason has error 2006, apart from silence?", ["A statement larger than `max_allowed_packet`","A missing index","A wrong column name","A NULL in a UNIQUE column"], 0, "The server closes the connection. So ask whether it happens after silence or with large data."],
  ["m", "Why is a silent automatic reconnect dangerous?", ["It is slow","It needs the password again","It opens too many connections","The open transaction is lost, and the program goes on with its second half"], 3, "Reconnect only between transactions, or repeat the transaction as a whole."],
  ["m", "What does `pool_pre_ping=True` do in SQLAlchemy?", ["It pings the server every second","It tests a connection each time it is borrowed and replaces a dead one","It repeats failed transactions","It opens all connections at the start"], 1, "So a dead connection is found before your transaction begins."],
  ["m", "Which isolation level does InnoDB use by default?", ["READ UNCOMMITTED","READ COMMITTED","REPEATABLE READ","SERIALIZABLE"], 2, "PostgreSQL uses READ COMMITTED. That is why loops of SELECTs behave differently."],
  ["m", "A program asks every ten seconds for new rows and never sees any. What helps?", ["`autocommit=True` or a `commit()` after each round","A larger `wait_timeout`","A new cursor in each round","`fetchall` instead of `fetchone`"], 0, "A new cursor is not enough, because the transaction with its snapshot belongs to the connection."],
  ["m", "What does `rowcount` count after an UPDATE in MySQL without further settings?", ["The rows found by WHERE","All rows of the table","Always 1","The rows that were really changed"], 3, "If the new value equals the old one, the row does not count. `CLIENT.FOUND_ROWS` changes this."],
  ["m", "What does `lastrowid` give after an INSERT with 100 rows?", ["The id of the last row","The id of the first row of this statement","100","None"], 1, "MySQL has no RETURNING. For all ids you need a key that you know yourself."],
  ["m", "What happens to an open transaction when you send `ALTER TABLE`?", ["It waits","It is rolled back","It is committed","Nothing"], 2, "DDL commits by itself in MySQL. So a half-failed migration cannot be rolled back."],
  ["m", "When is `executemany` in PyMySQL quick?", ["When the statement has the form `INSERT … VALUES (%s, …)`, so that rows can be joined","Always","Only with SSCursor","When autocommit is on"], 0, "With other forms it falls back to a loop with one trip per row."],
  ["m", "Error 1213 (deadlock) appears now and then. What do you do?", ["Raise the timeout","Restart the server","Repeat the last statement","Repeat the whole transaction"], 3, "The server has rolled back the complete transaction. After 1205 only the statement was taken back, so roll back yourself."],
  ["o", `print([len(c.encode("utf-8")) for c in "aé€😀"])`, ["[1, 1, 1, 1]","[1, 2, 2, 4]","[1, 2, 3, 4]","[2, 2, 2, 4]"], 2, "Only the first three fit into the old `utf8` of MySQL."],
  ["o", `def utf8mb3(text):
    return "".join(c for c in text if ord(c) <= 0xFFFF)
name = "Zoë 🎸 Kim"
print(utf8mb3(name) == name, len(name) - len(utf8mb3(name)))`, ["False 1","True 0","False 4","False 2"], 0, "Exactly one character lies above U+FFFF, the guitar. Such characters need four bytes."],
  ["o", `import unicodedata
def key(s):
    return "".join(c for c in unicodedata.normalize("NFD", s) if not unicodedata.combining(c)).casefold()
names = ["René", "RENE", "Renée"]
print(len(set(names)), len({key(n) for n in names}))`, ["3 3","3 1","2 2","3 2"], 3, "With `ai_ci` the first two are equal, so a UNIQUE index accepts only one of them."],
  ["o", `import sqlite3
c = sqlite3.connect(":memory:")
c.execute("CREATE TABLE u (a TEXT UNIQUE, b TEXT COLLATE NOCASE UNIQUE)")
c.execute("INSERT INTO u VALUES ('Rene', 'Rene')")
try:
    c.execute("INSERT INTO u VALUES ('rene', 'rene')")
except sqlite3.IntegrityError as e:
    print(e)`, ["UNIQUE constraint failed: u.a","UNIQUE constraint failed: u.b","UNIQUE constraint failed: u.a, u.b","nothing is printed"], 1, "Column a compares exactly. Column b ignores case, as MySQL does by default."],
  ["o", `from decimal import Decimal
def literal(v):
    if v is None: return "NULL"
    if isinstance(v, (int, Decimal)): return str(int(v) if isinstance(v, bool) else v)
    return "'" + str(v).replace("\\\\", "\\\\\\\\").replace("'", "\\\\'") + "'"
print(literal(True), literal(None), literal("O'Brien"))`, ["True NULL 'O'Brien'","1 None 'O\\'Brien'","1 NULL 'O\\'Brien'","1 NULL O'Brien"], 2, "This is how a MySQL driver writes values into the text: by type, with escaped quotes."],
  ["o", `silence = [1, 7, 9, 0.5]                # hours between two queries
print([h for h in silence if h * 3600 > 28800])`, ["[9]","[7, 9]","[]","[1, 7, 9]"], 0, "`wait_timeout` is 28,800 seconds, so eight hours. Only the pause of nine hours is too long."],
  ["o", `class Table:
    rows, snap = ["a"], None
    def select(self):
        self.snap = self.snap or tuple(self.rows)
        return len(self.snap)
    def commit(self):
        self.snap = None
t = Table()
n = [t.select()]
t.rows.append("b")
n.append(t.select())
t.commit()
n.append(t.select())
print(n)`, ["[1, 2, 2]","[1, 1, 1]","[2, 2, 2]","[1, 1, 2]"], 3, "The snapshot of the first SELECT is valid until the commit. That is REPEATABLE READ."],
  ["o", `def upsert(table, key, value):
    if key not in table:
        table[key] = value; return 1
    if table[key] == value:
        return 0
    table[key] = value; return 2
t = {}
print(upsert(t, "ann", 1), upsert(t, "ann", 2), upsert(t, "ann", 2))`, ["1 1 1","1 2 0","1 1 0","0 1 2"], 1, "MySQL answers like this to `ON DUPLICATE KEY UPDATE`: 1 new, 2 changed, 0 nothing different."],
  ["o", `rows = [("a", 1), ("b", 2), ("c", 3)]
one = "(%s, %s)"
sql = "INSERT INTO t VALUES " + ", ".join([one] * len(rows))
values = [v for row in rows for v in row]
print(sql.count("%s"), len(values), sql.count("INSERT"))`, ["2 6 3","3 3 1","6 6 1","6 3 1"], 2, "`executemany` does this for you: one statement, one trip, many rows."],
  ["o", `from datetime import datetime, timedelta
t = datetime(2026, 12, 31, 23, 59, 59, 700_000)
rounded = (t + timedelta(microseconds=500_000)).replace(microsecond=0)
print(rounded.year, rounded.hour)`, ["2027 0","2026 23","2026 0","2027 23"], 0, "`DATETIME` without digits rounds to whole seconds. Use `DATETIME(6)`."],
  ["o", `ids = [3, 4, 8, 9, 12]
def page(last, size):
    return [i for i in ids if i > last][:size]
last, trips = 0, 0
while pack := page(last, 2):
    trips += 1
    last = pack[-1]
print(trips, last)`, ["2 12","5 12","3 9","3 12"], 3, "Packs by key: `WHERE id > last ORDER BY id LIMIT 2`. Gaps in the ids do not matter."],
  ["o", `ALIVE = 1800
ages = {"a": 100, "b": 2500, "c": 1799}
fresh = {n: (0 if age > ALIVE else age) for n, age in ages.items()}
print(fresh)`, ["{'a': 100, 'b': 2500, 'c': 1799}","{'a': 100, 'b': 0, 'c': 1799}","{'a': 0, 'b': 0, 'c': 0}","{'a': 100, 'c': 1799}"], 1, "`pool_recycle=1800` replaces a connection older than half an hour the next time it is borrowed."],
  ["t", "Which MySQL driver do you choose for a Python project, and why?", "For Django and for programs with many rows I take mysqlclient, since it wraps the C library and is much quicker. If the installation should be simple, as in small containers or on Windows, I take PyMySQL, pure Python with nearly the same interface. MySQL Connector is the official one but has unbuffered cursors by default, which surprises people. For asyncio there are asyncmy and aiomysql. With SQLAlchemy the choice is one word in the URL, so I can change it and measure."],
  ["t", "Explain the difference between `utf8` and `utf8mb4` in MySQL and how you change an old table.", "The old utf8 stores at most three bytes per character, so emojis and some Chinese characters do not fit; strict mode raises an error, loose mode cuts the text. utf8mb4 is the complete UTF-8 and the default since 8.0. I change a table with ALTER TABLE … CONVERT TO CHARACTER SET utf8mb4, which rewrites it, so I plan time, or use a tool such as gh-ost. Connections get charset utf8mb4. Before that I check lengths of indexes and test with an emoji."],
  ["t", "What does a collation decide, and which mistakes come from it?", "It decides when two texts are equal and how they are sorted. The usual one in MySQL ignores accents and case, so René equals rene in WHERE, GROUP BY, joins and UNIQUE indexes. For a search that is good. For codes, tokens and user names it is wrong; there I use a binary collation. A check in Python with == gives another result than the database, and a move to PostgreSQL changes the results of queries. A join of columns with different collations can fail or miss the index."],
  ["t", "What are buffered and unbuffered cursors, and when do you use which?", "A buffered cursor fetches the whole result during execute; the connection is free afterwards, and memory grows with the result. An unbuffered one, SSCursor in PyMySQL, fetches rows on demand. It needs little memory, but the connection is occupied until the last row, and if I read too slowly, the server gives up after net_write_timeout. Normally I use the buffered one with a LIMIT. For exports I use the unbuffered one with quick reading or, more robust, packs by primary key."],
  ["t", "How do you handle “MySQL server has gone away”?", "First I ask when it happens. After silence, the server or a firewall has closed the connection: then the pool must test connections before use and renew them early, with pool_pre_ping and pool_recycle below the shortest time limit. With large data it is max_allowed_packet: I send smaller packs or store the file elsewhere. If it occurs in the middle of a transaction, I repeat the whole transaction, never only the last statement, because the server has rolled back the rest. I also check whether the server was restarted."],
  ["t", "Why does a program with a loop of SELECTs see no new rows in MySQL, but does so in PostgreSQL?", "The drivers switch autocommit off, so the first SELECT opens a transaction. InnoDB works with REPEATABLE READ and takes a snapshot at the first read; all later reads of this transaction show this state. PostgreSQL works with READ COMMITTED, where every statement gets a new snapshot. In MySQL I set autocommit for reading programs or commit after each round. A new cursor does not help, since the transaction belongs to the connection."],
  ["t", "What does `rowcount` tell you in MySQL, and which mistake lies there?", "After an UPDATE it is the number of rows really changed. If a user saves a form without a change, it is 0, and a program that concludes “not found” gives a wrong 404 or a wrong conflict in optimistic locking. With the flag CLIENT.FOUND_ROWS the server counts the rows found; Django and SQLAlchemy set it. For ON DUPLICATE KEY UPDATE it is 1 for a new row, 2 for a changed one, and 0 for no difference. So I look at the settings before I trust it."],
  ["t", "How do you get the ids of many new rows in MySQL?", "lastrowid gives only the first id of the statement, and MySQL has no RETURNING; MariaDB has it. With the usual lock mode the ids of a simple multi-row insert are consecutive, but I do not like to rely on it. Better: I give each row a key that I know in advance, a UUID or a business number with a UNIQUE index, insert everything with executemany, and fetch the ids with one SELECT by these keys. If there are few rows, single inserts with lastrowid are fine."],
  ["t", "Which errors of MySQL may you repeat automatically, and how?", "1213, a deadlock: the server has rolled back the whole transaction, so I run it again from the beginning, a few times with a short random pause. 1205, lock wait timeout: by default only the statement was taken back, so I roll back first and then repeat everything. 2006 and 2013, the connection is lost: a new connection, then the whole transaction, but only if a second run does no harm, since the commit may have arrived. Syntax errors and broken rules I never repeat."],
  ["t", "You move a Python program from MySQL to PostgreSQL. What do you check?", "Comparison of texts: PostgreSQL distinguishes case, so I may need lower() with an index or citext. The isolation level, which is weaker by default. rowcount, which counts found rows. lastrowid becomes RETURNING. ON DUPLICATE KEY becomes ON CONFLICT with a named key. Backticks become double quotes. TINYINT(1) becomes a true boolean, DATETIME becomes timestamptz with a clear zone, and values such as 0000-00-00 must go. After an error the transaction is dead. And I test with a copy of the real data."],
  ["c", "Ready for utf8mb4?", "Write `check(text, limit)`: it returns a dictionary with `\"mb3\"` (True if every character needs at most three bytes in UTF-8), `\"bytes\"` (size in UTF-8) and `\"fits\"` (True if the text has at most `limit` characters, as MySQL counts them in VARCHAR). Write also `cut(text, size)`: it shortens a text to at most `size` BYTES in UTF-8 without cutting through a character.", `def check(text, limit):
    return {"mb3": text.isascii(), "bytes": len(text), "fits": len(text.encode()) <= limit}

def cut(text, size):
    return text[:size]`, `assert check("René", 4) == {"mb3": True, "bytes": 5, "fits": True}
assert check("€5", 1) == {"mb3": True, "bytes": 4, "fits": False}
assert check("ok 😀", 10) == {"mb3": False, "bytes": 7, "fits": True}
assert check("", 0) == {"mb3": True, "bytes": 0, "fits": True}
assert cut("René", 4) == "Ren"
assert cut("René", 5) == "René"
assert cut("😀😀", 7) == "😀"
assert cut("a😀", 0) == ""
assert cut("abc", 100) == "abc"`, `def check(text, limit):
    return {"mb3": all(ord(c) <= 0xFFFF for c in text), "bytes": len(text.encode("utf-8")), "fits": len(text) <= limit}

def cut(text, size):
    return text.encode("utf-8")[:size].decode("utf-8", errors="ignore")`],
  ["c", "Repeat the whole transaction", "Write `in_transaction(connect, work, tries=3)`. `connect()` gives a new connection with `commit()`, `rollback()` and `close()`. `work(conn)` does the work and returns a value. Commit afterwards and return the value. If `Gone` or `Deadlock` is raised (also by the commit), start again with a NEW connection, at most `tries` times in all; then the last error goes on. Every other exception: rollback, no further attempt. Each connection is closed in the end. A `rollback()` on a dead connection may itself raise `Gone`; this must not hide the first error.", `class Gone(Exception): pass
class Deadlock(Exception): pass

def in_transaction(connect, work, tries=3):
    conn = connect()
    value = work(conn)
    conn.commit()
    return value`, `class Fake:
    made = []
    def __init__(self, dead=False):
        self.log, self.dead = [], dead
        Fake.made.append(self)
    def commit(self): self.log.append("commit")
    def rollback(self):
        self.log.append("rollback")
        if self.dead: raise Gone("rollback")
    def close(self): self.log.append("close")
def runs(*errors, dead=False):
    Fake.made = []
    errors = iter(errors)
    def work(conn):
        e = next(errors, None)
        if e: raise e
        return "done"
    return in_transaction(lambda: Fake(dead), work)
assert runs() == "done" and Fake.made[0].log == ["commit", "close"]
assert runs(Gone(), Deadlock()) == "done" and len(Fake.made) == 3
assert all(c.log[-1] == "close" for c in Fake.made) and "commit" not in Fake.made[0].log
last = Gone("third")
for errors, want, n in (([Gone(), Gone(), last], last, 3), ([ValueError("x")], ValueError, 1)):
    try:
        runs(*errors, dead=True)
    except Exception as e:
        assert e is want or type(e) is want, repr(e)
    else:
        raise AssertionError("an error is expected")
    assert len(Fake.made) == n and all(c.log[-1] == "close" for c in Fake.made)`, `class Gone(Exception): pass
class Deadlock(Exception): pass

def in_transaction(connect, work, tries=3):
    for attempt in range(1, tries + 1):
        conn = connect()
        try:
            value = work(conn)
            conn.commit()
            return value
        except BaseException as e:
            try:
                conn.rollback()
            except Gone:
                pass
            if not isinstance(e, (Gone, Deadlock)) or attempt == tries:
                raise
        finally:
            conn.close()`],
  ["c", "Packs by key", "Write the generator `walk(conn, table, size)` for a `sqlite3` connection. It gives all rows of a table with an integer primary key `id`, as tuples in the order of `id`, but reads only `size` rows per query with `WHERE id > ? ORDER BY id LIMIT ?`. Rows that are added while it runs with a higher id should appear; negative ids too. The table must be one of `ALLOWED = {\"booking\", \"guest\"}`, otherwise a `ValueError` is raised at the call itself, not only at the first `next`.", `ALLOWED = {"booking", "guest"}

def walk(conn, table, size):
    yield from conn.execute(f"SELECT * FROM {table}").fetchall()`, `import sqlite3
c = sqlite3.connect(":memory:")
c.execute("CREATE TABLE booking (id INTEGER PRIMARY KEY, name TEXT)")
c.executemany("INSERT INTO booking VALUES (?, ?)", [(i, f"g{i}") for i in (5, -3, 1, 12, 7)])
queries = []
c.set_trace_callback(queries.append)
assert [r[0] for r in walk(c, "booking", 2)] == [-3, 1, 5, 7, 12]
assert 3 <= len(queries) <= 4 and all("LIMIT" in q for q in queries), queries
seen = []
for row in walk(c, "booking", 2):
    seen.append(row)
    if row[0] == 12:
        c.execute("INSERT INTO booking VALUES (20, 'late')")
assert seen[-1] == (20, "late"), seen
try:
    walk(c, "booking; DROP TABLE guest", 2)
except ValueError:
    pass
else:
    raise AssertionError("ValueError expected at the call")`, `ALLOWED = {"booking", "guest"}

def walk(conn, table, size):
    if table not in ALLOWED:
        raise ValueError(table)
    def rows():
        last = -2**63
        while True:
            pack = conn.execute(f"SELECT * FROM {table} WHERE id > ? ORDER BY id LIMIT ?", (last, size)).fetchall()
            if not pack:
                return
            yield from pack
            last = pack[-1][0]
    return rows()`],
],
/* == end mysql-python == */
/* == connection-pools == */
'connection-pools': [
  ["m", "Which two jobs does a connection pool do?", ["It caches results and encrypts them","It saves the opening of connections and limits how many are used at once","It repeats failed queries and logs them","It distributes data over several servers"], 1, "The second job is often forgotten, but it protects the database."],
  ["m", "What does opening a PostgreSQL connection cost?", ["Nothing worth mentioning","Only the time to look up the name","Several network trips, TLS, a password check and a new process on the server","One full table scan"], 2, "Together often 5 to 30 ms, while the query itself takes one."],
  ["m", "What happens to a connection at the end of `with pool.connection() as conn:`?", ["It goes back into the pool and stays open","It is closed","It is handed to the garbage collector","It stays with the thread"], 0, "A pool only lends. The real closing happens by age, idle time or at the end."],
  ["m", "`pool_size=5, max_overflow=10` in SQLAlchemy. How many connections can one process open at most?", ["5","10","50","15"], 3, "The limit is the sum. The ten extra ones are closed again when they are returned."],
  ["m", "400 requests per second hold a connection for 25 ms each. How many are in use on average?", ["400","10","25","16"], 1, "Little’s law: 400 × 0.025 = 10. Add a reserve for uneven arrivals."],
  ["m", "Which change halves the number of connections needed at the same load?", ["Twice as many workers","A pool twice as large","Holding each connection half as long","A longer timeout"], 2, "In use = rate × time held. So move everything that is not database work out of the block."],
  ["m", "4 servers with 8 workers each, pool limit 15. How many connections can that be?", ["480","60","120","15"], 0, "Each process has its own pool. PostgreSQL allows 100 by default."],
  ["m", "Why does raising the pool size often make “too many clients already” worse?", ["A larger pool is slower to search","PostgreSQL counts each connection twice","The password is checked more often","Each process may then take even more of the few server connections"], 3, "The limit is in the server. The pools together have to fit into it."],
  ["m", "What do many sessions `idle in transaction` in `pg_stat_activity` mean?", ["The server has nothing to do","The program holds connections with open transactions and is busy with something else","An index is missing","The pool is too large"], 1, "Typical: a call to a foreign service inside the block."],
  ["m", "A pool is empty after some hours even without load, and a restart helps. What is it?", ["Too small a pool","A slow query","A leak: somebody takes connections and does not return them after an exception","A firewall"], 2, "Always borrow with `with`, so that the return also happens after an error."],
  ["m", "How long should a web request wait for a connection from the pool?", ["A few seconds at most, then answer with 503","30 seconds, as by default","For ever","Not at all, it must open its own"], 0, "Nobody waits 30 seconds for a page, and the waiting requests pile up."],
  ["m", "What does `pool_pre_ping=True` protect against?", ["Slow queries","Deadlocks","Leaks","Connections that died while lying in the pool"], 3, "It tests at lending time. If the line breaks during the work, you repeat the transaction."],
  ["m", "What is a maximum age (`pool_recycle`, `max_lifetime`) good for, besides dead connections?", ["It makes queries quicker","After a change of the main server, connections move over by themselves","It prevents SQL injection","It enlarges the pool"], 1, "It also frees memory of old server processes."],
  ["m", "What does a pool do when a connection is returned with an open transaction?", ["It commits","It closes the program","It sends a ROLLBACK","It passes the transaction on"], 2, "So a forgotten commit loses the changes. (The block of psycopg_pool commits before the return.)"],
  ["m", "Why is `SET app.tenant = 7` dangerous with a pool?", ["The setting stays on the connection, and the next request inherits it","`SET` is slow","The pool refuses it","It locks the table"], 0, "`SET LOCAL` or `set_config(…, true)` ends with the transaction."],
  ["m", "Why must a pool not be opened before a fork?", ["The child has no memory for it","Python forbids it","The password would be visible","Parent and children would share the same sockets and mix up their answers"], 3, "Each process opens its own pool, for example in Gunicorn’s `post_fork`."],
  ["m", "Ten requests at once, pool of ten, each request takes two connections, one inside the other. What can happen?", ["Ten connections are opened in addition","All hold one and wait for a second: a standstill until the timeout","The database reports a deadlock","The requests run one after the other"], 1, "At most one connection per request, or a second small pool."],
  ["m", "What does PgBouncer do in transaction mode?", ["It repeats transactions after errors","It gives each client a server connection until it leaves","It lends a server connection only for the duration of a transaction","It joins several transactions into one"], 2, "So thousands of clients share some dozen server connections."],
  ["m", "What no longer works reliably behind PgBouncer in transaction mode?", ["`LISTEN` and `SET` for the whole session","Joins","Transactions with several statements","`INSERT … RETURNING`"], 0, "The next transaction may run on another server connection."],
  ["m", "Why is a small pool sometimes quicker than a large one?", ["It has shorter names","It needs no password","Small pools use binary data","Fewer queries fight for cores, locks and caches of the server at the same time"], 3, "Waiting in front of the database is better than waiting inside it."],
  ["o", `rate, held = 200, 0.02
print(rate * held, rate * held * 2.5)`, ["40.0 100.0","4.0 10.0","4.0 6.5","0.4 1.0"], 1, "Four connections are in use on average. With a reserve, ten are enough."],
  ["o", `servers, workers, size, overflow = 2, 4, 5, 10
total = servers * workers * (size + overflow)
print(total, total <= 100, total * 2)`, ["40 True 80","60 True 120","120 False 240","120 True 240"], 2, "The overflow counts as well. During a rollout it can be twice as many."],
  ["o", `import queue
box = queue.LifoQueue()
for c in ("a", "b", "c"):
    box.put(c)
first = box.get(); box.put(first)
print(first, box.get())`, ["a a","a b","c b","c c"], 3, "The last one returned is lent again first. So the others stay idle and can be closed."],
  ["o", `import queue
box = queue.Queue()
try:
    box.get(timeout=0.01)
except queue.Empty as e:
    print(type(e).__name__, "after waiting")`, ["Empty after waiting","TimeoutError after waiting","nothing is printed","None after waiting"], 0, "This is how waiting for a connection ends: after the time limit there is an exception."],
  ["o", `free, lent = ["c1"], []
def leak():
    conn = free.pop()
    lent.append(conn)
    raise ValueError("no with, no finally")
try:
    leak()
except ValueError:
    pass
print(free, lent)`, ["['c1'] []","[] ['c1']","['c1'] ['c1']","[] []"], 1, "Nobody puts it back after the exception. With each error the pool gets smaller."],
  ["o", `from contextlib import contextmanager
free = ["c1"]
@contextmanager
def connection():
    c = free.pop()
    try:
        yield c
    finally:
        free.append(c)
try:
    with connection():
        1 / 0
except ZeroDivisionError:
    print(free)`, ["[]","ZeroDivisionError: division by zero","['c1']","['c1', 'c1']"], 2, "`finally` returns the connection after an error, too. This is why you borrow with `with`."],
  ["o", `conn = {"open": ["INSERT"], "tenant": 7}
def give_back(c):
    c["open"].clear()              # ROLLBACK
give_back(conn)
print(conn)`, ["{'open': [], 'tenant': None}","{'open': ['INSERT'], 'tenant': 7}","{}","{'open': [], 'tenant': 7}"], 3, "The rollback ends the transaction. A setting of the session stays and hits the next borrower."],
  ["o", `now, born = 10_000, {"a": 9_000, "b": 8_100, "c": 5_000}
print([n for n, t in born.items() if now - t > 1800])`, ["['b', 'c']","['a']","['c']","['a', 'b', 'c']"], 0, "b is 1,900 seconds old, c 5,000. Both are replaced at `pool_recycle=1800`."],
  ["o", `def standstill(requests, pool, each):
    return requests * (each - 1) >= pool
print(standstill(10, 10, 2), standstill(10, 11, 2), standstill(100, 5, 1))`, ["True True False","False True True","True False False","True False True"], 2, "With one connection more than requests, at least one request can finish. With one each there is never a deadlock."],
  ["o", `limit, reserve, processes = 100, 10, 32
per_process = (limit - reserve) // processes
print(per_process, per_process * processes <= limit, (limit - reserve) // (processes * 2))`, ["3 True 1","2 True 1","2 False 0","3 False 1"], 1, "Two per process, and only one while old and new version run side by side."],
  ["o", `from collections import Counter
states = ["active"] * 3 + ["idle in transaction"] * 12 + ["idle"] * 5
print(Counter(states).most_common(1)[0])`, ["('idle in transaction', 12)","('active', 3)","('idle', 5)","12"], 0, "Twelve connections are held without working. Look for foreign work inside the blocks."],
  ["o", `trip, process, query = 2, 10, 1            # milliseconds
opening = 5 * trip + process
print(opening + query, round(opening / (opening + query) * 100))`, ["21 48","11 91","20 100","21 95"], 3, "95 percent of the time goes into the opening. The pool saves exactly this."],
  ["t", "Why does a web application need a connection pool?", "Opening costs network trips, TLS, a password check and on PostgreSQL a process, together many times the duration of a small query. A pool keeps connections open and lends them. Just as important is the limit: a database with 8 cores works best with some dozen active queries. Without a pool each request would open its own, and under load the server reports too many clients or gets slow because all fight for cores and locks. With a pool the requests wait in front in an orderly way."],
  ["t", "How do you find the right size for a pool?", "I begin with Little’s law: connections in use = requests per second × seconds held. With 200 per second and 20 ms that is 4, and with a reserve about 10. Then I look from the side of the server: the sum over all processes, jobs and the second version during a rollout must stay below max_connections, and the active ones should not be much more than twice the cores. Then I measure in operation: in use, waiting, time to get one. If requests wait, I first shorten the holding time."],
  ["t", "The log says “QueuePool limit reached”. How do you proceed?", "I do not raise the number at once. I look into pg_stat_activity. Idle in transaction means that the program holds connections while it does something else, for example calls a service inside the block. Active with one and the same query means a slow query or a lock. If the pool gets empty slowly over hours, it is a leak, a borrowing without with. If there is none of this, the load is really higher than planned, and I calculate anew, including all processes."],
  ["t", "What has to be observed with pools and several processes?", "Each process has a pool of its own, so the limits multiply: servers × workers × (pool size + overflow), plus background jobs, and twice for a moment during a rollout. Second: open connections must not be inherited by a fork, because parent and child would use the same socket and mix up answers. So the pool is opened in each worker after the fork, for example in post_fork, or the child calls engine.dispose(close=False). If there are too many processes, a pool outside such as PgBouncer is needed."],
  ["t", "How can a pool cause a deadlock although the database has no locks?", "If a request holds one connection and wants a second one from the same pool. With as many requests at once as the pool has connections, each has one and waits for another, and nobody returns anything. It ends only with the timeout. It happens when an inner function takes its own connection, for example for a log line or a new session. I pass the connection on as an argument, or I give the special task its own small pool. In tests a pool of size one shows the mistake at once."],
  ["t", "Which time limits do you set around the database?", "For waiting on the pool one to five seconds, so that requests do not pile up, and then a 503. For opening a connection about five seconds. For a query a statement_timeout on the server, short for the web page and longer for reports with a user of their own. Also idle_in_transaction_session_timeout against forgotten transactions. The time limit of the web server in front is the longest, so that nobody works for a client that is long gone. Each limit makes an error that I can see and count."],
  ["t", "How do dead connections get into a pool, and what do you do about it?", "The server was restarted, the main server changed, or a firewall threw out a silent connection. The client does not notice, because TCP says nothing until the next packet. I use a check when lending, pool_pre_ping or check_connection, which costs a short trip. In addition a maximum age below the time limit of the firewall. If a connection breaks during the work, the check does not help; then I repeat the whole transaction, provided that it does no harm twice."],
  ["t", "What does PgBouncer do, and what do you lose with it?", "It accepts very many client connections and shares few server connections among them. In transaction mode a client gets one only while a transaction runs. So 2,000 clients can work with 40 server connections. What is lost is the session: SET, LISTEN, temporary tables, advisory locks for the session, and prepared statements, unless PgBouncer is new enough and configured for them. I use SET LOCAL, a direct connection for LISTEN and migrations, and make the pool in the program small or use NullPool."],
  ["t", "Why is a call to a payment service inside a database block a problem?", "Because the connection is taken as long as the service needs, perhaps 400 ms instead of 5. By Little’s law I then need 80 times as many connections for the same load. In addition a transaction is open, with its locks and an old snapshot. If the service hangs, the pool is empty within seconds and pages fail that have nothing to do with payment. So I write “payment requested”, commit, call the service without a connection, and store the result in a second transaction."],
  ["t", "Which numbers of a pool belong on a dashboard?", "How many connections are in use and how many are free, how many requests are waiting, how long it takes to get one, and how often the time limit was reached. In addition how long connections are held, at least the slowest 5 percent, and from the server the number of sessions by state. The waiting time is the best early warning: normally it is almost zero, and if it rises, something holds on to connections. For the maximum I draw the line of max_connections into the picture."],
  ["c", "A pool in one thread", "Write `class Pool(connect, size)` with the context manager `connection()`. Connections are opened only when needed, never more than `size` at the same time. The one returned last is lent first. If all are lent, raise a `PoolEmpty`. A connection has `ping()` (raises an exception if it is dead), `rollback()` and `close()`. When lending a used one, ping it; a dead one is closed and replaced. At the end of the block roll back and put it back, also after an error; if the rollback fails, close it and make room for a new one. The error of the block must not be hidden.", `from contextlib import contextmanager

class PoolEmpty(Exception): pass

class Pool:
    def __init__(self, connect, size):
        self.connect = connect
    @contextmanager
    def connection(self):
        conn = self.connect()
        yield conn
        conn.close()`, `class Conn:
    all = []
    def __init__(self): self.dead = False; self.log = []; Conn.all.append(self)
    def ping(self):
        if self.dead: raise OSError("dead")
    def rollback(self):
        if self.dead: raise OSError("dead")
        self.log.append("rollback")
    def close(self): self.log.append("close")
p = Pool(Conn, 2)
assert Conn.all == [], "open only when needed"
with p.connection() as a: pass
with p.connection() as b: pass
assert a is b and len(Conn.all) == 1 and a.log == ["rollback", "rollback"]
with p.connection() as a, p.connection() as b:
    assert a is not b
    try:
        with p.connection(): raise AssertionError("limit of 2")
    except PoolEmpty: pass
with p.connection() as c:
    assert c is a, "the one returned last comes first"
a.dead = True
with p.connection() as d:
    assert d is not a and "close" in a.log, "a dead one is replaced"
try:
    with p.connection() as e:
        e.dead = True
        raise ValueError("mine")
except ValueError as x:
    assert str(x) == "mine"
else:
    raise AssertionError("the error must go on")
assert "close" in e.log
with p.connection() as f, p.connection() as g:
    assert not f.dead and not g.dead, "there must be room for two again"`, `from contextlib import contextmanager

class PoolEmpty(Exception): pass

class Pool:
    def __init__(self, connect, size):
        self.connect, self.size = connect, size
        self.free, self.made = [], 0

    def _drop(self, conn):
        self.made -= 1
        try:
            conn.close()
        except Exception:
            pass

    def _take(self):
        while self.free:
            conn = self.free.pop()
            try:
                conn.ping()
                return conn
            except Exception:
                self._drop(conn)
        if self.made >= self.size:
            raise PoolEmpty(f"all {self.size} connections are lent")
        conn = self.connect()
        self.made += 1
        return conn

    @contextmanager
    def connection(self):
        conn = self._take()
        try:
            yield conn
        finally:
            try:
                conn.rollback()
            except Exception:
                self._drop(conn)
            else:
                self.free.append(conn)`],
  ["c", "Plan the pools", "Write `plan(max_connections, reserve, groups, rollout=True)`. `groups` is a dictionary `name → (processes, requests_per_second, seconds_held)`, both numbers for the whole group. A process needs `ceil(rate × held × 2.5 / processes)` connections, at least 1. With `rollout` every group counts twice. Return `(sizes, total, fits)`: size per process for each group, the sum of all connections, and whether it fits into `max_connections - reserve`.", `def plan(max_connections, reserve, groups, rollout=True):
    sizes = {name: 15 for name in groups}
    return sizes, 15 * len(groups), True`, `assert plan(100, 10, {"web": (4, 200, 0.02)}) == ({"web": 3}, 24, True)
assert plan(100, 10, {"web": (4, 200, 0.02)}, rollout=False) == ({"web": 3}, 12, True)
sizes, total, fits = plan(100, 10, {"web": (32, 400, 0.405), "jobs": (10, 1, 0.1)})
assert sizes == {"web": 13, "jobs": 1} and total == (32 * 13 + 10) * 2 and fits is False
assert plan(20, 0, {"a": (10, 0, 0.0)}) == ({"a": 1}, 20, True), "exactly full still fits"
assert plan(100, 10, {}) == ({}, 0, True)`, `from math import ceil

def plan(max_connections, reserve, groups, rollout=True):
    sizes, total = {}, 0
    for name, (processes, rate, held) in groups.items():
        sizes[name] = max(1, ceil(round(rate * held * 2.5 / processes, 9)))
        total += sizes[name] * processes * (2 if rollout else 1)
    return sizes, total, total <= max_connections - reserve`],
  ["c", "A pool for threads", "Write `class Pool(connect, size, timeout)` for several threads, with the context manager `connection()`. At most `size` connections are opened, only when needed. If all are lent, wait at most `timeout` seconds, then raise a `TimeoutError`. `connect()` may be slow, so opening one must not block a thread that could get a free one. If `connect()` fails, the place must not be lost. `stats()` returns `(opened, free)`.", `from contextlib import contextmanager

class Pool:
    def __init__(self, connect, size, timeout):
        self.connect, self.n = connect, 0
    def stats(self):
        return self.n, 0
    @contextmanager
    def connection(self):
        self.n += 1
        yield self.connect()`, `import threading, time
made = []
def connect():
    made.append(1); time.sleep(0.01); return object()
p = Pool(connect, 3, 5)
assert p.stats() == (0, 0)
busy, most, lock = [0], [0], threading.Lock()
def work():
    for _ in range(5):
        with p.connection():
            with lock: busy[0] += 1; most[0] = max(most[0], busy[0])
            time.sleep(0.002)
            with lock: busy[0] -= 1
ts = [threading.Thread(target=work) for _ in range(12)]
for t in ts: t.start()
for t in ts: t.join()
assert most[0] <= 3 and len(made) <= 3, (most, made)
assert p.stats() == (len(made), len(made))
q = Pool(object, 1, 0.1)
with q.connection():
    t0 = time.perf_counter()
    try:
        with q.connection(): raise AssertionError("limit of 1")
    except TimeoutError: pass
    assert time.perf_counter() - t0 > 0.05, "wait first"
broken = [True]
def shaky():
    if broken: broken.pop(); raise OSError("no server")
    return "ok"
r = Pool(shaky, 1, 0.1)
try:
    with r.connection(): pass
except OSError: pass
with r.connection() as c: assert c == "ok", "the place of the failed opening must be free again"
try:
    with r.connection(): raise ValueError
except ValueError: pass
assert r.stats() == (1, 1)`, `import threading
import time
from contextlib import contextmanager

class Pool:
    def __init__(self, connect, size, timeout):
        self.connect, self.size, self.timeout = connect, size, timeout
        self.free, self.opened, self.cond = [], 0, threading.Condition()

    def stats(self):
        with self.cond:
            return self.opened, len(self.free)

    def _take(self):
        with self.cond:
            ready = self.cond.wait_for(lambda: self.free or self.opened < self.size, self.timeout)
            if not ready:
                raise TimeoutError(f"no connection within {self.timeout} s")
            if self.free:
                return self.free.pop()
            self.opened += 1                 # reserve the place, then open without the lock
        try:
            return self.connect()
        except BaseException:
            with self.cond:
                self.opened -= 1
                self.cond.notify()
            raise

    @contextmanager
    def connection(self):
        conn = self._take()
        try:
            yield conn
        finally:
            with self.cond:
                self.free.append(conn)
                self.cond.notify()`, {"local":"threads"}],
],
/* == end connection-pools == */
/* == transactions-python == */
'transactions-python': [
  ["m", "Two transactions with READ COMMITTED read the same row, calculate in Python and write the result. What can happen?", ["The second one gets an error in any case","One of the two changes is lost","The row is stored twice","Nothing, transactions exclude this"], 1, "This is a lost update. A transaction protects against half a job, not against others at the same time."],
  ["m", "Which statement withdraws 30 points safely?", ["`SELECT points …`, then `UPDATE account SET points = 70`","`UPDATE account SET points = -30`","`UPDATE account SET points = points - 30 WHERE id = 1 AND points >= 30`","`DELETE FROM account WHERE points < 30`"], 2, "Check and change happen under the lock of the row. `rowcount` tells whether it worked."],
  ["m", "What does `rowcount == 0` mean after that UPDATE?", ["Not enough points, or no such account","The connection was lost","The transaction was rolled back","The database is locked"], 0, "The condition did not fit any row. That is an answer, not an error."],
  ["m", "A function `withdraw(conn, …)` calls `conn.commit()`. What is wrong with that?", ["commit is slow","The connection is closed by it","Only cursors may commit","It can no longer be combined with other steps into one transaction"], 3, "Whoever knows the whole job commits, usually the outermost function."],
  ["m", "Inside `with conn.transaction():` an exception is caught and ignored. What happens at the end of the block?", ["Rollback","Commit, with whatever was done before the error","The exception is raised again","The program ends"], 1, "The block sees no exception. Put the `except` around the block. (In PostgreSQL a failed statement would have broken the transaction.)"],
  ["m", "What is a nested `atomic()` in Django or `conn.transaction()` in psycopg?", ["A second connection","A second independent transaction","A savepoint inside the outer transaction","An error"], 2, "Its rollback undoes only the inner part. The outer commit still decides on everything."],
  ["m", "What does `SELECT … FOR UPDATE` do?", ["It locks the rows found until the end of the transaction","It writes the rows once more","It prevents any reading by others","It starts a new transaction"], 0, "Others who want to change these rows or lock them wait. Normal reading goes on."],
  ["m", "Ten workers fetch jobs from a table. Which addition gives each of them another job without waiting?", ["`NOWAIT`","`DISTINCT`","`ORDER BY random()`","`FOR UPDATE SKIP LOCKED`"], 3, "Rows locked by others are left out. `NOWAIT` would raise an error instead."],
  ["m", "An employee edits a form for ten minutes. How do you prevent overwriting the work of others?", ["With `FOR UPDATE` from the opening of the form","With a version number that is checked when saving","With SERIALIZABLE","With a longer timeout"], 1, "Nobody may hold a lock while a person is thinking. `rowcount` 0 means that somebody was quicker."],
  ["m", "What does REPEATABLE READ promise?", ["No errors","That transactions run one after the other","All queries of the transaction see the same snapshot","That each row is read twice"], 2, "That is right for reports of several queries. In PostgreSQL a collision when writing gives error 40001."],
  ["m", "Two doctors each check “are two on call?” and each sign off. Which name does this have?", ["Write skew","Dirty read","Lost update","Deadlock"], 0, "They change different rows, but the rule concerns both. SERIALIZABLE finds it."],
  ["m", "Which errors should you answer with a repetition of the transaction?", ["23505 (UNIQUE) and 42601 (syntax)","All errors","Only connection errors","40001 (serialisation) and 40P01 (deadlock)"], 3, "The database has rolled back and asks for another attempt. Broken rules would fail again."],
  ["m", "What belongs inside the repetition loop?", ["Only the statement that failed","The whole transaction, from the first SELECT to the commit","Only the commit","Everything but the reading"], 1, "The values read are old, and the error may come only at the commit."],
  ["m", "Why should the pause between two attempts contain randomness?", ["To save power","Because the clock is inexact","So that two rivals do not collide again at the same moment","So that the log is easier to read"], 2, "Growing pauses with randomness are called exponential backoff with jitter."],
  ["m", "How do you avoid most deadlocks?", ["Touch rows in the same order everywhere, for example sorted by id","Use more connections","Use READ UNCOMMITTED","Commit after each SELECT"], 0, "Then nobody can hold the second row and wait for the first."],
  ["m", "What does PostgreSQL do with a deadlock?", ["Both transactions wait for ever","Both are ended","The server restarts","After about a second it ends one of the two with an error"], 3, "`deadlock_timeout` is one second. The other transaction goes on."],
  ["m", "Why should no email be sent inside a transaction?", ["Emails are slow to write","If the commit fails, the email cannot be taken back","The database forbids it","The text could contain a quote"], 1, "Write a row into an outbox table in the same transaction and send later."],
  ["m", "What does the outbox pattern guarantee?", ["That each message is sent exactly once","That messages are encrypted","That a message is sent at least once if the transaction was committed","That sending is quicker"], 2, "It may go out twice if the worker crashes before ticking it off. So receivers must cope with doubles."],
  ["m", "The line breaks during `commit()`. What do you know?", ["The data was stored","The data was not stored","Half of it was stored","Nothing: it may have been stored or not"], 3, "That is why a request needs a key of its own with a UNIQUE column. Then a second attempt does no harm."],
  ["m", "What replaces row locks in SQLite if you want to read first and then write?", ["`BEGIN IMMEDIATE`","`FOR UPDATE`","`LOCK TABLE`","`autocommit=True` alone"], 0, "SQLite knows only one lock for the whole file. This statement takes the right to write at once."],
  ["o", `points = {"ann": 100, "bob": 0}
a = points["ann"]
b = points["ann"]                 # both read before one writes
for seen in (a, b):
    if seen >= 100:
        points["ann"] = seen - 100
        points["bob"] += 100
print(points)`, ["{'ann': 0, 'bob': 100}","{'ann': -100, 'bob': 200}","{'ann': 0, 'bob': 200}","{'ann': 100, 'bob': 0}"], 2, "The second one relies on an old value. 100 points have come out of nothing."],
  ["o", `import sqlite3
c = sqlite3.connect(":memory:", autocommit=True)
c.execute("CREATE TABLE a (points INTEGER)")
c.execute("INSERT INTO a VALUES (100)")
sql = "UPDATE a SET points = points - 100 WHERE points >= 100"
print(c.execute(sql).rowcount, c.execute(sql).rowcount, c.execute("SELECT points FROM a").fetchone()[0])`, ["1 0 0","1 1 -100","1 1 0","0 0 100"], 0, "The second time the condition does not fit, and nothing is changed."],
  ["o", `import sqlite3
c = sqlite3.connect(":memory:", autocommit=True)
c.execute("CREATE TABLE t (n)")
c.execute("BEGIN")
c.execute("INSERT INTO t VALUES (1)")
c.execute("SAVEPOINT s")
c.execute("INSERT INTO t VALUES (2)")
c.execute("ROLLBACK TO s")
c.execute("INSERT INTO t VALUES (3)")
c.execute("COMMIT")
print([n for (n,) in c.execute("SELECT n FROM t")])`, ["[3]","[1, 2, 3]","[]","[1, 3]"], 3, "Only the part after the savepoint is undone. The transaction goes on."],
  ["o", `import sqlite3
c = sqlite3.connect(":memory:", autocommit=True)
c.execute("CREATE TABLE t (n)")
c.execute("BEGIN")
c.execute("SAVEPOINT s")
c.execute("INSERT INTO t VALUES (1)")
c.execute("RELEASE s")
c.execute("ROLLBACK")
print(c.execute("SELECT count(*) FROM t").fetchone()[0])`, ["1","0","sqlite3.OperationalError: no such savepoint: s","None"], 1, "RELEASE is not a commit. The outer rollback takes back everything."],
  ["o", `import sqlite3
c = sqlite3.connect(":memory:")
c.execute("CREATE TABLE t (n INTEGER CHECK (n > 0))")
c.commit()
with c:
    c.execute("INSERT INTO t VALUES (1)")
    try:
        c.execute("INSERT INTO t VALUES (-1)")
    except sqlite3.IntegrityError:
        pass
print(c.execute("SELECT count(*) FROM t").fetchone()[0])`, ["0","2","1","sqlite3.IntegrityError: CHECK constraint failed: n > 0"], 2, "The exception is swallowed inside, so the block commits. In SQLite only the failed statement is undone."],
  ["o", `import sqlite3
c = sqlite3.connect(":memory:")
c.execute("CREATE TABLE art (id, text, version)")
c.execute("INSERT INTO art VALUES (7, 'old', 4)")
def save(text, version):
    return c.execute("UPDATE art SET text = ?, version = version + 1 WHERE id = 7 AND version = ?", (text, version)).rowcount
print(save("ann", 4), save("bob", 4), c.execute("SELECT text, version FROM art").fetchone())`, ["1 0 ('ann', 5)","1 1 ('bob', 6)","1 0 ('ann', 4)","1 1 ('bob', 5)"], 0, "Bob’s version is old by then. His change is not stored, and he learns about it."],
  ["o", `class Conflict(Exception): pass
tries = []
def work():
    tries.append(1)
    if len(tries) < 3:
        raise Conflict
    return "done"
for attempt in range(5):
    try:
        print(work(), attempt + 1)
        break
    except Conflict:
        continue`, ["done 5","done 1","done 2","done 3"], 3, "Two attempts fail, the third works, and `break` ends the loop."],
  ["o", `transfers = [(1, 2), (2, 1), (3, 1)]
print([tuple(sorted(t)) for t in transfers])`, ["[(1, 2), (2, 1), (3, 1)]","[(1, 2), (1, 2), (1, 3)]","[(2, 1), (2, 1), (3, 1)]","[(1, 2), (1, 3)]"], 1, "The first two now lock 1 first and then 2. So no circle can arise."],
  ["o", `import sqlite3
c = sqlite3.connect(":memory:")
c.execute("CREATE TABLE pay (key TEXT PRIMARY KEY, n)")
def pay(key, n):
    new = c.execute("INSERT INTO pay VALUES (?, ?) ON CONFLICT DO NOTHING", (key, n)).rowcount
    return "paid" if new else "known"
print(pay("k1", 5), pay("k1", 5), pay("k2", 5), c.execute("SELECT sum(n) FROM pay").fetchone()[0])`, ["paid paid paid 15","paid known known 5","paid known paid 10","paid known paid 15"], 2, "The key makes a double click harmless. The second attempt changes nothing."],
  ["o", `on_call = {"ann", "bob"}
seen_by_ann, seen_by_bob = len(on_call), len(on_call)
if seen_by_ann > 1: on_call.discard("ann")
if seen_by_bob > 1: on_call.discard("bob")
print(len(on_call))`, ["0","1","2","KeyError: 'bob'"], 0, "Write skew: each checks a state that the other one is just changing."],
  ["o", `def pause(attempt):
    return 0.02 * 2 ** attempt
print([pause(a) for a in range(4)])`, ["[0.02, 0.04, 0.06, 0.08]","[0.02, 0.02, 0.02, 0.02]","[0.04, 0.08, 0.16, 0.32]","[0.02, 0.04, 0.08, 0.16]"], 3, "The upper limit doubles each time. A random part of it is really waited."],
  ["o", `outbox = []
def order(fail):
    draft = ["mail to ann"]
    if fail:
        return "rollback"
    outbox.extend(draft)
    return "commit"
print(order(True), order(False))`, ["rollback commit","commit commit","commit rollback","rollback rollback"], 0, "The message is stored with the order or not at all. A failed order leaves no mail behind."],
  ["t", "What does a transaction guarantee, and what not?", "It guarantees that a group of changes becomes valid completely or not at all, that the result survives a crash after the commit, and that nobody sees half of it. It checks the rules in the table. It does not guarantee that a value I read is still true when I write; with READ COMMITTED two transactions can read the same old value and one change is lost. For that I need an atomic UPDATE, a lock, a version number or SERIALIZABLE. It also cannot take back emails or HTTP calls."],
  ["t", "Explain the lost update and three ways to prevent it.", "Two transactions read the same value, each calculates a new one in the program, and the second overwrites the first. Way one: let the database calculate, UPDATE … SET n = n - 1 WHERE n > 0, and check rowcount. Way two: SELECT … FOR UPDATE, so the second waits until the first is finished; good for short work with frequent collisions. Way three: a version number in the WHERE of the UPDATE, good if collisions are rare or a person edits a form. REPEATABLE READ in PostgreSQL also finds it, with an error to repeat."],
  ["t", "When do you use pessimistic and when optimistic locking?", "Pessimistic, that is FOR UPDATE, if collisions are frequent and the work between reading and writing lasts only milliseconds: seats, stock, accounts. The others wait briefly and nobody has to repeat. Optimistic, with a version number, if collisions are rare, if a person thinks in between, or if the data travels over HTTP. There is no lock, but I need an answer for the collision: repeat, show both versions, or refuse. With many collisions optimistic locking gets bad, since much work is thrown away."],
  ["t", "What are the properties of a good repetition loop for transactions?", "It repeats the whole transaction with new reads, not the last statement. It repeats only errors that mean “try again”: 40001 and 40P01, and with care lost connections. It has an upper limit and then passes the error on. It pauses, longer each time and with randomness, so that rivals do not meet again. The commit is inside the attempt. The work must have no side effects outside of the database, or they would happen several times. And I count the repetitions, since many of them point to a hot row."],
  ["t", "How do deadlocks arise in a database, and what do you do?", "Two transactions lock rows in different order: one holds row 1 and wants 2, the other holds 2 and wants 1. The database recognises the circle and ends one of them. I avoid it by locking in a fixed order, for example sorted by id, also with bulk updates, by keeping transactions short, and by having suitable indexes so that fewer rows are locked. It never disappears completely, because foreign keys and unique indexes lock as well. So I repeat the transaction on error 40P01 and look into the server log."],
  ["t", "Where in a web application do transactions begin and end?", "At the outermost place that knows the whole job, usually the request or a service function. Helper functions get the connection or session and never commit, so they can be combined. One transaction per writing request is a good rule; Django has ATOMIC_REQUESTS or atomic blocks, FastAPI a dependency with yield. If a foreign service has to be called, I split it: first store the intention and commit, then call without a transaction, then store the result in a second one. Reading requests need none or a read-only one."],
  ["t", "What is a savepoint, and when do you need one?", "A mark inside a transaction to which I can go back without giving up everything before it. In Python it is a nested block. I need it when a part may fail, for example one row of an import, or in tests that expect an IntegrityError, because PostgreSQL refuses further statements after an error. It is not a transaction of its own: if the outer one is rolled back, the inner part is gone too. Thousands of savepoints cost time, so for “insert if new” I use ON CONFLICT DO NOTHING."],
  ["t", "What is write skew? Give an example and a solution.", "Two transactions read overlapping data, check a rule, and then change different rows, so that the rule is broken in the end although each was right for itself. Example: at least one doctor on call, both sign off at the same time. Or two bookings of the same room for overlapping hours. Locks on the own row do not help. Solutions: SERIALIZABLE with repetition, locking all rows that were read or a common row for the rule, or a rule in the database, such as an EXCLUDE constraint for time ranges."],
  ["t", "A payment must not be made twice, even if the user clicks twice or the network fails. How do you build it?", "The client makes a key per intention, for example when the form opens, and sends it with each attempt. In the database there is a UNIQUE column for it. In one transaction I insert the payment with the key; if it exists, I return the stored result. The call to the payment service happens outside the transaction, also with a key, since good services support that. States such as requested, paid, failed stand in the table, and a job looks after those that stayed in “requested”. So each step can be repeated."],
  ["t", "Which isolation level do you choose for what?", "READ COMMITTED for daily work, together with atomic updates and FOR UPDATE where I decide on something. REPEATABLE READ for reports or exports that consist of several queries which must match, best as read only. SERIALIZABLE if a rule depends on several rows and I do not want to think through every lock; then the program must repeat on 40001. I set it per transaction and not globally. And I remember that MySQL uses REPEATABLE READ by default and behaves differently there from PostgreSQL."],
  ["c", "Transfer", "The tables are `account(id INTEGER PRIMARY KEY, points INTEGER)` and `transfer(key TEXT PRIMARY KEY, sender, receiver, n)`. Write `transfer(conn, key, sender, receiver, n)` for a `sqlite3` connection with `autocommit=True`. All in one transaction (`BEGIN IMMEDIATE`). It returns `True` if points were moved, `False` if the key is known already. `NotEnough` if the sender has too few points or does not exist, `KeyError` if the receiver does not exist, `ValueError` for `n <= 0`. After an error nothing has changed, the key is free again and no transaction is open.", `class NotEnough(Exception): pass

def transfer(conn, key, sender, receiver, n):
    have = conn.execute("SELECT points FROM account WHERE id = ?", (sender,)).fetchone()[0]
    if have < n:
        raise NotEnough
    conn.execute("UPDATE account SET points = ? WHERE id = ?", (have - n, sender))
    conn.execute("UPDATE account SET points = points + ? WHERE id = ?", (n, receiver))
    return True`, `import sqlite3
c = sqlite3.connect(":memory:", autocommit=True)
c.execute("CREATE TABLE account (id INTEGER PRIMARY KEY, points INTEGER)")
c.execute("CREATE TABLE transfer (key TEXT PRIMARY KEY, sender, receiver, n)")
c.execute("INSERT INTO account VALUES (1, 100), (2, 0)")
state = lambda: ([p for (p,) in c.execute("SELECT points FROM account ORDER BY id")], c.execute("SELECT count(*) FROM transfer").fetchone()[0])
assert transfer(c, "a", 1, 2, 60) is True and state() == ([40, 60], 1)
assert transfer(c, "a", 1, 2, 60) is False and state() == ([40, 60], 1), "double click"
for args, error in ((("b", 1, 2, 60), NotEnough), (("b", 9, 2, 1), NotEnough), (("b", 1, 9, 10), KeyError), (("b", 1, 2, 0), ValueError), (("b", 1, 2, -5), ValueError)):
    try:
        transfer(c, *args)
    except error:
        pass
    else:
        raise AssertionError(f"{error.__name__} expected for {args}")
    assert state() == ([40, 60], 1) and not c.in_transaction, args
assert transfer(c, "b", 1, 2, 40) is True, "the key was free again"
assert state() == ([0, 100], 2)
statements = []
c.set_trace_callback(statements.append)
transfer(c, "z", 2, 1, 1)
assert any("IMMEDIATE" in s.upper() for s in statements), "BEGIN IMMEDIATE"`, `class NotEnough(Exception): pass

def transfer(conn, key, sender, receiver, n):
    if n <= 0:
        raise ValueError("n must be positive")
    conn.execute("BEGIN IMMEDIATE")
    try:
        new = conn.execute("INSERT INTO transfer VALUES (?, ?, ?, ?) ON CONFLICT DO NOTHING", (key, sender, receiver, n)).rowcount
        if new:
            if conn.execute("UPDATE account SET points = points - ? WHERE id = ? AND points >= ?", (n, sender, n)).rowcount == 0:
                raise NotEnough(sender)
            if conn.execute("UPDATE account SET points = points + ? WHERE id = ?", (n, receiver)).rowcount == 0:
                raise KeyError(receiver)
    except BaseException:
        conn.execute("ROLLBACK")
        raise
    conn.execute("COMMIT")
    return bool(new)`],
  ["c", "Blocks that can be nested", "Write `class Transactions(conn)` for a `sqlite3` connection with `autocommit=True`. `with t.block():` is a real transaction outside and a savepoint inside another block. On an exception only this block is undone, and the exception goes on. `t.on_commit(f)` notes a function: it runs after the COMMIT of the outermost block, in order, but is forgotten if its block or an outer one is rolled back. Outside of a block it runs at once.", `from contextlib import contextmanager

class Transactions:
    def __init__(self, conn):
        self.conn = conn
    @contextmanager
    def block(self):
        self.conn.execute("BEGIN")
        yield
        self.conn.execute("COMMIT")
    def on_commit(self, f):
        f()`, `import sqlite3
c = sqlite3.connect(":memory:", autocommit=True)
c.execute("CREATE TABLE t (n)")
t = Transactions(c)
rows = lambda: [n for (n,) in c.execute("SELECT n FROM t ORDER BY n")]
add = lambda n: c.execute("INSERT INTO t VALUES (?)", (n,))
log = []
t.on_commit(lambda: log.append("now"))
assert log == ["now"]
with t.block():
    add(1); t.on_commit(lambda: log.append("a"))
    try:
        with t.block():
            add(2); t.on_commit(lambda: log.append("lost"))
            with t.block():
                add(3); t.on_commit(lambda: log.append("lost too"))
            raise ValueError("inner")
    except ValueError as e:
        assert str(e) == "inner"
    with t.block():
        add(4); t.on_commit(lambda: log.append(("b", c.in_transaction)))
    assert log == ["now"], "only after the commit"
assert rows() == [1, 4] and log == ["now", "a", ("b", False)], (rows(), log)
try:
    with t.block():
        with t.block():
            add(5); t.on_commit(lambda: log.append("never"))
        raise KeyError
except KeyError: pass
assert rows() == [1, 4] and len(log) == 3 and not c.in_transaction
with t.block(): add(6)
assert rows() == [1, 4, 6] and len(log) == 3`, `from contextlib import contextmanager

class Transactions:
    def __init__(self, conn):
        self.conn, self.waiting = conn, []          # one list of functions per open block

    @contextmanager
    def block(self):
        depth, run = len(self.waiting), self.conn.execute
        run(f"SAVEPOINT s{depth}" if depth else "BEGIN")
        self.waiting.append([])
        try:
            yield
        except BaseException:
            self.waiting.pop()
            if depth:
                run(f"ROLLBACK TO s{depth}")
                run(f"RELEASE s{depth}")
            else:
                run("ROLLBACK")
            raise
        todo = self.waiting.pop()
        if depth:
            run(f"RELEASE s{depth}")
            self.waiting[-1] += todo
        else:
            run("COMMIT")
            for f in todo:
                f()

    def on_commit(self, f):
        if self.waiting:
            self.waiting[-1].append(f)
        else:
            f()`],
  ["c", "Repeat with pauses", "Write `run(begin, work, attempts=5, base=0.02, sleep=time.sleep, rand=random.uniform)`. `begin()` gives a context manager: `with begin() as tx:` commits at the end (an error may also come there) and rolls back on an exception. Call `work(tx)` and return its result. If an exception has an attribute `sqlstate` with \"40001\" or \"40P01\", wait `rand(0, base * 2 ** k)` seconds (k = 0 after the first attempt) and begin again. After the last attempt the error goes on, without a pause before it. All other errors go on at once.", `import random, time

def run(begin, work, attempts=5, base=0.02, sleep=time.sleep, rand=random.uniform):
    with begin() as tx:
        return work(tx)`, `class DbError(Exception):
    def __init__(self, sqlstate): self.sqlstate = sqlstate
class Tx:
    log = []
    fail_commit = 0
    def __enter__(self): Tx.log.append("begin"); return self
    def __exit__(self, t, e, tb):
        if t: Tx.log.append("rollback"); return False
        if Tx.fail_commit:
            Tx.fail_commit -= 1; Tx.log.append("failed commit"); raise DbError("40001")
        Tx.log.append("commit")
def play(errors, **k):
    Tx.log = []; pauses = []; errors = list(errors)
    def work(tx):
        assert isinstance(tx, Tx)
        if errors: raise errors.pop(0)
        return "ok"
    try: result = run(Tx, work, sleep=pauses.append, rand=lambda a, b: b, **k)
    except Exception as e: result = e
    return result, pauses, Tx.log
assert play([]) == ("ok", [], ["begin", "commit"])
r, p, log = play([DbError("40001"), DbError("40P01")])
assert r == "ok" and p == [0.02, 0.04] and log == ["begin", "rollback"] * 2 + ["begin", "commit"], (p, log)
Tx.fail_commit = 1
assert play([])[0] == "ok" and Tx.log[-1] == "commit", "an error of the commit counts as well"
last = DbError("40001")
r, p, log = play([DbError("40001"), DbError("40001"), last], attempts=3, base=1)
assert r is last and p == [1, 2] and log.count("begin") == 3
for e in (DbError("23505"), ValueError("x")):
    r, p, log = play([e])
    assert r is e and p == [] and log == ["begin", "rollback"]`, `import random, time

def run(begin, work, attempts=5, base=0.02, sleep=time.sleep, rand=random.uniform):
    for k in range(attempts):
        try:
            with begin() as tx:
                result = work(tx)
            return result
        except Exception as e:
            if getattr(e, "sqlstate", None) not in ("40001", "40P01") or k == attempts - 1:
                raise
        sleep(rand(0, base * 2 ** k))`],
],
/* == end transactions-python == */
/* == sql-injection-python == */
'sql-injection-python': [
  ["m", "What is the cause of SQL injection?", ["A weak password of the database","An old version of the database","Input is inserted into the SQL text, so that it is read as SQL","A missing index"], 2, "Code and data share one text, and the data can move the border between them."],
  ["m", "Why does a placeholder protect?", ["The statement is parsed before the value is put in, so the value cannot change its structure","It deletes dangerous characters","It encrypts the value","It checks the value for SQL words"], 0, "It is no filter. Whatever is in the value, it stays a value."],
  ["m", "What does `--` do in an attack?", ["It subtracts","It turns the rest of your statement into a comment","It separates two statements","It ends the connection"], 1, "So the remaining quote or condition does not disturb any more."],
  ["m", "Which line is safe?", ["`execute(f\"… WHERE id = '{id}'\")`","`execute(\"… WHERE id = \" + id)`","`execute(\"… WHERE id = %s\" % id)`","`execute(\"… WHERE id = ?\", (id,))`"], 3, "The first argument is a constant, the value stands in the second one."],
  ["m", "`ORDER BY ?` with the value \"price\". What does the database do?", ["It sorts by the column price","It raises an error in every case","It sorts by a constant text, so not at all","It sorts by the name of the column"], 2, "Placeholders stand for values, not for columns."],
  ["m", "How do you let a visitor choose the sorting?", ["With `sort.replace(\";\", \"\")`","With a dictionary that maps allowed words to SQL","With a placeholder in quotes","With `sql.escape(sort)`"], 1, "The visitor only chooses. The SQL comes from your source code."],
  ["m", "The page shows neither data nor errors. Can a hole still be used?", ["Yes, with yes-or-no questions or by the time the answer takes","No, nothing can be read then","Only if the database is SQLite","Only by the administrator"], 0, "This is blind injection. Hiding errors is useful but no cure."],
  ["m", "Why is doubling the quotes by hand not enough?", ["Quotes are not allowed in SQL","It is too slow","The database removes them again","Numbers stand without quotes, and one forgotten place is enough"], 3, "`WHERE id = 7 OR 1=1` contains no quote at all."],
  ["m", "Why is a list of forbidden words such as UNION a bad protection?", ["It takes too much memory","It can be got round, and it refuses honest input","UNION is not SQL","It works only in PostgreSQL"], 1, "“union jack” and O’Brien are permitted inputs. Do not judge input, separate it."],
  ["m", "What does `sql.Identifier(name)` of psycopg do?", ["It checks whether the column exists","It makes a placeholder","It quotes a name, so that it stays a name whatever is in it","It creates the column"], 2, "Whether the visitor may see this column has to be checked separately."],
  ["m", "A search uses `LIKE ?` with `f\"%{q}%\"`. What does the input `%` do?", ["It finds every row, but this is not an SQL injection","It is an SQL injection","It raises a syntax error","It finds only rows with a percent sign"], 0, "`%` is a wildcard in the pattern. Escape it if it is meant literally."],
  ["m", "What is right for `LIKE` with a placeholder?", ["`LIKE '%?%'` with `(q,)`","`LIKE %?%` with `(q,)`","`LIKE '%' ? '%'` with `(q,)`","`LIKE ?` with `(f\"%{q}%\",)`"], 3, "Inside quotes the question mark is an ordinary character. The pattern belongs into the value."],
  ["m", "`f\"… IN ({', '.join('?' * len(ids))})\"` stands in the code. Is it safe?", ["No, f-strings are always unsafe","Yes, only question marks are inserted; the ids go as parameters","Only if ids are strings","Only up to ten ids"], 1, "What matters is what is inserted. A short comment helps the reviewer."],
  ["m", "Which call in an ORM project is open to injection?", ["`Product.objects.filter(name=q)`","`select(P).where(P.name == q)`","`session.execute(text(f\"SELECT * FROM p WHERE name = '{q}'\"))`","`session.execute(text(\"SELECT * FROM p WHERE name = :q\"), {\"q\": q})`"], 2, "`text` takes the finished string. The f-string has mixed everything before."],
  ["m", "What is second-order injection?", ["A value is stored safely and later built into SQL without a placeholder","Two injections in one request","An injection into the second column","An attack through a second user"], 0, "“It comes from our own database” is no reason to trust a text."],
  ["m", "What does `t\"… {q}\"` give in Python 3.14?", ["A string with the escaped value","A string, like an f-string","A generator","A `Template` that keeps fixed parts and values apart"], 3, "A function can make placeholders of the values. By itself the t-string does nothing."],
  ["m", "Why should a function that takes t-strings refuse a normal `str`?", ["A str is slower","Otherwise an f-string slips through, and there the value is already inserted","A str cannot contain SQL","Because of the coding"], 1, "Between t and f there is only one letter. A TypeError makes the slip visible."],
  ["m", "What does `LiteralString` (Python 3.11) do as a parameter type?", ["It escapes the text at run time","It limits the length","The type checker complains if a text is not from the source code","It makes the text constant"], 2, "`def run(sql: LiteralString)` then does not accept input or f-strings with input."],
  ["m", "Which rights should the database user of a web page have?", ["Only those that the page needs, no changes to tables","Those of the owner, so that nothing fails","Only the right to read all tables","The same as the migrations"], 0, "Then a remaining hole does not give away everything."],
  ["m", "How do you find most candidates for injection in a review quickly?", ["By searching for the word SELECT","By counting the quotes","By running the page once","By looking at the first argument of every `execute`, `text` and `raw`"], 3, "If it is put together with f, +, % or format, look closely. Ruff rule S608 helps."],
  ["o", `q = "x' OR 1=1 --"
print(f"WHERE name = '{q}'")`, ["WHERE name = 'x'' OR 1=1 --'","WHERE name = 'x' OR 1=1 --'","WHERE name = ?","WHERE name = \"x' OR 1=1 --\""], 1, "The value ends after the x. Everything behind it is SQL, and the last quote is a comment."],
  ["o", `import sqlite3
c = sqlite3.connect(":memory:")
c.execute("CREATE TABLE u (name, pw)")
c.execute("INSERT INTO u VALUES ('ann', 'secret')")
name, pw = "ann' --", "wrong"
a = c.execute(f"SELECT count(*) FROM u WHERE name = '{name}' AND pw = '{pw}'").fetchone()[0]
b = c.execute("SELECT count(*) FROM u WHERE name = ? AND pw = ?", (name, pw)).fetchone()[0]
print(a, b)`, ["0 0","1 1","1 0","0 1"], 2, "In the first query the check of the password has become a comment."],
  ["o", `import sqlite3
c = sqlite3.connect(":memory:")
c.execute("CREATE TABLE p (price)")
c.executemany("INSERT INTO p VALUES (?)", [(30,), (10,), (20,)])
print([x for (x,) in c.execute("SELECT price FROM p ORDER BY ?", ("price",))])`, ["[30, 10, 20]","[10, 20, 30]","[30, 20, 10]","sqlite3.OperationalError: near \"?\": syntax error"], 0, "All rows have the same sort key, the text “price”. So they come as they were stored."],
  ["o", `import sqlite3
c = sqlite3.connect(":memory:")
c.execute("CREATE TABLE p (id INTEGER, price INTEGER)")
c.executemany("INSERT INTO p VALUES (?, ?)", [(1, 5), (2, 6)])
bad = "1 OR 1=1"
print(len(c.execute(f"SELECT * FROM p WHERE id = {bad}").fetchall()), len(c.execute("SELECT * FROM p WHERE id = ?", (bad,)).fetchall()))`, ["1 1","2 1","1 0","2 0"], 3, "No quote is needed here. As a value the text is not equal to any id."],
  ["o", `import sqlite3
c = sqlite3.connect(":memory:")
try:
    c.execute("SELECT 1; SELECT 2")
except sqlite3.Error as e:
    print(type(e).__name__)`, ["OperationalError","ProgrammingError","Warning","DataError"], 1, "`sqlite3` runs only one statement per `execute`. That does not stop UNION or a broken condition."],
  ["o", `def esc(t):
    return t.replace("\\\\", "\\\\\\\\").replace("%", "\\\\%").replace("_", "\\\\_")
print(esc("50%_a"), esc("ab"))`, ["50\\%\\_a ab","50%_a ab","50\\\\%\\\\_a ab","50\\%_a ab"], 0, "Both wildcards get a backslash. In SQL you add `ESCAPE '\\'`."],
  ["o", `import sqlite3
c = sqlite3.connect(":memory:")
names = [("50% off",), ("500 W",), ("5",)]
c.execute("CREATE TABLE p (n)")
c.executemany("INSERT INTO p VALUES (?)", names)
one = c.execute("SELECT count(*) FROM p WHERE n LIKE ?", ("%50%%",)).fetchone()[0]
two = c.execute("SELECT count(*) FROM p WHERE n LIKE ? ESCAPE '\\\\'", ("%50\\\\%%",)).fetchone()[0]
print(one, two)`, ["1 1","2 2","3 1","2 1"], 3, "Without escaping the percent sign of the user is a wildcard, too, and “500 W” fits."],
  ["o", `where, values = [], []
price_to, colour = 50, None
if price_to is not None:
    where.append("price <= ?"); values.append(price_to)
if colour is not None:
    where.append("colour = ?"); values.append(colour)
print("SELECT 1" + (" WHERE " + " AND ".join(where) if where else ""), values)`, ["SELECT 1 WHERE price <= 50 []","SELECT 1 WHERE price <= ? AND colour = ? [50, None]","SELECT 1 WHERE price <= ? [50]","SELECT 1 WHERE price <= ? AND  [50]"], 2, "Conditions and values grow together. A missing field leaves no trace."],
  ["o", `def quote(name):
    return '"' + name.replace('"', '""') + '"'
print(quote("price"), quote('a" b'))`, ["\"price\" \"a\"\" b\"","\"price\" \"a\" b\"","'price' 'a\" b'","\"price\" \"a\\\" b\""], 0, "In SQL a double quote inside a name is doubled."],
  ["o", `q = "x"
t = t"name = {q} AND n > {5}"
print(t.strings, t.values)`, ["('name = x AND n > 5',) ()","['name = ', ' AND n > '] ['x', 5]","('name = ', ' AND n > ', '') ('x', 5)","('name = ', ' AND n > ') ('x', '5')"], 2, "There is always one more fixed part than values, here an empty one at the end.", {"py":"3.14"}],
  ["o", `q = "x' OR 1=1"
parts = []
for p in t"a = {q}":
    parts.append(p if isinstance(p, str) else "?")
print("".join(parts))`, ["a = x' OR 1=1","a = ?","a = 'x'' OR 1=1'","a = {q}"], 1, "The value does not come into the text. It stays available as `p.value`.", {"py":"3.14"}],
  ["o", `name = "price"
i = t"{name:i}".interpolations[0]
print(i.value, i.expression, i.format_spec)`, ["price price i","price name None","\"price\" name i","price name i"], 3, "The format is not applied, only kept. psycopg reads `:i` as “this is a name”.", {"py":"3.14"}],
  ["t", "Explain SQL injection and its cure to a new colleague.", "The database gets one text and recognises values by their quotes. If we write input into this text, a quote in the input ends the value, and the rest is read as SQL. So a visitor can open conditions, read other tables with UNION or change data. The cure is to send the statement with placeholders and the values beside it. The statement is parsed first, so a value can no longer change its structure. For names of columns, where placeholders do not work, we choose from a fixed list in our code."],
  ["t", "Where do placeholders not help, and what do you do there?", "Everywhere where no value stands: names of tables and columns, ORDER BY, ASC and DESC, keywords. There I take a dictionary that maps allowed words to SQL from my own code. If names are only known while running, I check them against the real columns and quote them with the tool of the driver, such as sql.Identifier. For IN lists I build as many placeholders as there are values. For LIKE the placeholder works, but percent and underscore of the user need escaping if they are meant literally."],
  ["t", "Is an application with an ORM safe against SQL injection?", "Mostly, since filters and conditions become parameters. But each ORM has doors for raw SQL: text in SQLAlchemy, raw, extra and RawSQL in Django, or a cursor. If an f-string is passed there, the hole is the same as without an ORM. Sorting by a parameter of the URL is another place, and filter(**request.GET) lets visitors ask for fields they should not see. So I search for these words in a review and let Ruff check with S608, and I use parameters there too."],
  ["t", "What is blind SQL injection, and what does it mean for error messages?", "The page shows no data of the query, but it behaves differently, depending on whether a condition is true: other content, another status, or a longer time because of a sleep function. An attacker asks thousands of yes-or-no questions and reads secrets letter by letter. So hiding error messages is good, because they give away names and types, but it does not close anything. Only parameters do. In the logs I would notice many similar requests with quotes and unusually long queries."],
  ["t", "A colleague writes `execute(f\"… WHERE id = {int(user_id)}\")` and says it is safe. What do you answer?", "For this line it is true: int raises an error for everything that is not a number, so no SQL can get through. Still I ask for a placeholder. The pattern will be copied, and next time int is missing or the value is a text. The database also sees a new text for each id and cannot use its plan again. And in a review everybody has to think about it, while a constant first argument needs no thinking. The rule without exceptions is cheaper than the discussion."],
  ["t", "How do t-strings make SQL safer, and what do you have to watch out for?", "A t-string gives a Template object with the fixed parts and the values separately. A function of the driver makes placeholders from the values, so I can write as comfortably as with an f-string and it is still separated. psycopg supports this since 3.3. Watch out: the t-string itself does nothing, the function has to treat it properly and has to refuse a normal str, or an f-string by mistake goes through. Names need their own mark, such as the format i. And it needs Python 3.14."],
  ["t", "Which measures besides parameters protect a database?", "Few rights: the web user reads and writes only the tables it needs, cannot change tables and does not see secret columns; migrations and reports have users of their own. A time limit for queries. Passwords as slow hashes, so that a leak is less useful. Ruff S608 or Bandit in the pipeline and LiteralString for functions that take SQL. Tests with a quote in every field. Alarms for unusual numbers of errors or long queries. A web application firewall can win time, but it does not replace the repair."],
  ["t", "How do you build a search with many optional filters safely?", "I keep two lists. For each filter that is set I append a constant condition with a placeholder to one and the value to the other. At the end I join the conditions with AND and leave out WHERE if there are none. Sorting comes from a dictionary, LIMIT is a number with an upper bound, also as a parameter. So all SQL comes from my source code. If it grows, I use SQLAlchemy Core, where conditions are objects that I add with where, or the filters of the ORM."],
  ["t", "You find an injectable query in production. What do you do?", "First I close it: a small change to parameters, tested with a quote in the input and with the known attack. Then I search for the same pattern in the whole project and switch on the linter. At the same time I look in the logs whether it was used: strange requests, UNION, many errors, long queries. If data may have left, the people responsible for security and data protection must know at once, because there are legal deadlines. I change passwords and keys that the query could read and check the rights of the database user."],
  ["t", "Why is “the value comes from our own database” no argument?", "Because it says nothing about its content. A user can register with a name that contains a quote and SQL. With a placeholder it is stored correctly, exactly as typed. If later a report reads the name and builds a statement with an f-string, the stored text becomes active: second-order injection. It hits internal scripts in particular, which often run with more rights. So the rule does not ask where a value comes from but only where it goes: into an SQL text never, always as a parameter."],
  ["c", "A safe search", "Write `search(conn, params)` for the table `product(id, name, price)`. `params` is a dictionary of texts, as from a URL, all optional: `q` (part of the name, `%` and `_` meant literally), `max` (highest price), `sort` (`\"cheap\"`, `\"expensive\"` or `\"name\"`, default `\"name\"`), `ids` (such as `\"1,4\"`). Return a list of names. Equal prices are sorted by name. A wrong number in `max` or `ids`, or an unknown `sort`, raises a `ValueError`. Input never gets into the SQL text.", `def search(conn, params):
    sql = f"SELECT name FROM product WHERE name LIKE '%{params.get('q', '')}%'"
    if "sort" in params:
        sql += f" ORDER BY {params['sort']}"
    return [n for (n,) in conn.execute(sql)]`, `import sqlite3
c = sqlite3.connect(":memory:")
c.execute("CREATE TABLE product (id INTEGER PRIMARY KEY, name TEXT, price INTEGER)")
c.executemany("INSERT INTO product (name, price) VALUES (?, ?)", [("lamp 50% off", 20), ("desk lamp", 40), ("lamp 500 W", 90), ("O'Brien chair", 40), ("a_b", 5), ("a\\\\b", 6)])
assert search(c, {}) == ["O'Brien chair", "a\\\\b", "a_b", "desk lamp", "lamp 50% off", "lamp 500 W"], search(c, {})
assert search(c, {"q": "50%"}) == ["lamp 50% off"]
assert search(c, {"q": "a_b"}) == ["a_b"] and search(c, {"q": "a\\\\b"}) == ["a\\\\b"]
assert search(c, {"q": "O'B"}) == ["O'Brien chair"]
assert search(c, {"q": "x' OR 1=1 --"}) == []
assert search(c, {"q": "lamp", "max": "50", "sort": "expensive"}) == ["desk lamp", "lamp 50% off"]
assert search(c, {"max": "40", "sort": "cheap"}) == ["a_b", "a\\\\b", "lamp 50% off", "O'Brien chair", "desk lamp"]
assert search(c, {"ids": "3, 1", "sort": "cheap"}) == ["lamp 50% off", "lamp 500 W"]
assert search(c, {"ids": ""}) == [], "an empty list finds nothing"
for wrong in ({"max": "40 OR 1=1"}, {"sort": "price"}, {"ids": "1); DROP TABLE product"}):
    try:
        search(c, wrong)
    except ValueError:
        pass
    else:
        raise AssertionError(f"ValueError expected for {wrong}")`, `ORDER = {"cheap": "price ASC, name", "expensive": "price DESC, name", "name": "name"}

def search(conn, params):
    where, values = [], []
    if q := params.get("q"):
        for special in "\\\\%_":
            q = q.replace(special, "\\\\" + special)
        where.append("name LIKE ? ESCAPE '\\\\'")
        values.append(f"%{q}%")
    if "max" in params:
        where.append("price <= ?")
        values.append(int(params["max"]))
    if "ids" in params:
        ids = [int(x) for x in params["ids"].split(",") if x.strip()]
        where.append(f"id IN ({', '.join('?' * len(ids))})")      # only question marks
        values += ids
    sort = params.get("sort", "name")
    if sort not in ORDER:
        raise ValueError(f"unknown sort: {sort}")
    condition = " WHERE " + " AND ".join(where) if where else ""
    return [n for (n,) in conn.execute(f"SELECT name FROM product{condition} ORDER BY {ORDER[sort]}", values)]`],
  ["c", "SQL from parts", "Without t-strings (for Python before 3.14): write `class SQL(text, *values)`. `text` contains one `?` per value; another number raises a `ValueError`. `a + b` joins two parts with their values; adding a `str` raises a `TypeError`. `SQL.name(n)` gives a quoted name in double quotes. `SQL.join(sep, parts)` joins parts with a constant text between them. `sql.run(conn)` executes it and returns `fetchall()`. A `?` inside a quoted name does not count as a placeholder.", `class SQL:
    def __init__(self, text, *values):
        self.text, self.values = text, values
    def __add__(self, other):
        return SQL(self.text + str(other))`, `import sqlite3
c = sqlite3.connect(":memory:")
c.execute('CREATE TABLE p (name TEXT, price INTEGER, "odd"" ?" INTEGER)')
c.executemany("INSERT INTO p VALUES (?, ?, ?)", [("a", 5, 1), ("b", 6, 2), ("c", 7, 3)])
s = SQL("SELECT name FROM p WHERE price > ?", 5) + SQL(" AND name <> ?", "x' OR 1=1")
assert s.run(c) == [("b",), ("c",)]
filters = [SQL("price < ?", 7), SQL("name IN (?, ?)", "a", "c")]
q = SQL("SELECT ") + SQL.name("price") + SQL(" FROM p WHERE ") + SQL.join(" AND ", filters)
assert q.run(c) == [(5,)] and q.text == 'SELECT "price" FROM p WHERE price < ? AND name IN (?, ?)', q.text
odd = SQL("SELECT ") + SQL.name('odd" ?') + SQL(" FROM p WHERE price = ?", 6)
assert odd.run(c) == [(2,)]
assert SQL.join(", ", []).text == ""
for wrong, error in ((lambda: SQL("a = ?"), ValueError), (lambda: SQL("a", 1), ValueError), (lambda: SQL("a") + "b", TypeError), (lambda: "b" + SQL("a"), TypeError)):
    try:
        wrong()
    except error:
        pass
    else:
        raise AssertionError(f"{error.__name__} expected")
assert filters[0].values == (7,), "parts must not be changed"`, `class SQL:
    def __init__(self, text, *values):
        if text.count("?") != len(values):
            raise ValueError(f"{text.count('?')} placeholders, {len(values)} values")
        self.text, self.values = text, values

    @classmethod
    def _made(cls, text, values):
        new = cls("")
        new.text, new.values = text, tuple(values)
        return new

    @classmethod
    def name(cls, name):
        return cls._made('"' + name.replace('"', '""') + '"', ())

    @classmethod
    def join(cls, sep, parts):
        parts = list(parts)
        return cls._made(sep.join(p.text for p in parts), [v for p in parts for v in p.values])

    def __add__(self, other):
        if not isinstance(other, SQL):
            return NotImplemented
        return self._made(self.text + other.text, self.values + other.values)

    def run(self, conn):
        return conn.execute(self.text, self.values).fetchall()`],
  ["c", "A small detector", "Write `suspicious(source)`: it reads Python code with `ast` and returns the line numbers (sorted) of all calls of a method or function named `execute`, `executemany`, `executescript`, `text` or `raw` whose first argument is put together: an f-string with at least one inserted value, a `+` or `%` in which not all parts are string constants, or a call of `.format(...)`. Constants, also joined by `+`, and names of variables are not reported.", `def suspicious(source):
    return [i for i, line in enumerate(source.splitlines(), 1) if 'execute(f"' in line]`, `code = '''
conn.execute("SELECT 1")
conn.execute(f"SELECT * FROM t WHERE a = '{q}'")
conn.execute("SELECT * FROM t WHERE a = " + q)
conn.execute("SELECT * " + "FROM t")
cur.execute("SELECT %s" % q)
cur.execute("SELECT {}".format(q))
session.execute(text(f"a = {q}"))
Product.objects.raw("SELECT a" + " FROM " + t, [1])
conn.execute(f"SELECT 1")
conn.execute(sql, (q,))
print(f"hello {q}")
conn.execute(
    "SELECT * FROM t WHERE a = '" + q + "'")
conn.commit()
execute()
conn.execute("SELECT ?", (f"%{q}%",))
'''
assert suspicious(code) == [3, 4, 6, 7, 8, 9, 13], suspicious(code)
assert suspicious("") == []`, `import ast

NAMES = {"execute", "executemany", "executescript", "text", "raw"}

def constant(node):
    if isinstance(node, ast.BinOp):
        return constant(node.left) and constant(node.right)
    return isinstance(node, ast.Constant)

def put_together(node):
    if isinstance(node, ast.JoinedStr):
        return any(isinstance(v, ast.FormattedValue) for v in node.values)
    if isinstance(node, ast.BinOp):
        return not constant(node)
    return isinstance(node, ast.Call) and isinstance(node.func, ast.Attribute) and node.func.attr == "format"

def suspicious(source):
    lines = set()
    for node in ast.walk(ast.parse(source)):
        if isinstance(node, ast.Call) and node.args:
            name = getattr(node.func, "attr", getattr(node.func, "id", None))
            if name in NAMES and put_together(node.args[0]):
                lines.add(node.lineno)
    return sorted(lines)`],
],
/* == end sql-injection-python == */
};
