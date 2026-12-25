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
};
