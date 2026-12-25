import { lesson } from '../mk.js';

export default {
/* == db-api == */
'db-api': lesson({
  min: 30,
  learn: ["Say what PEP 249 fixes for every database driver","Use connection and cursor for the right job","Pass values as parameters in each of the five styles","Choose between fetchone, fetchmany, fetchall and the loop","Read description, rowcount and lastrowid correctly","Catch the right class of database error"],
  met: ["Input", "Operation", "Result"],
  boxes: [["app","Your program","code","calls the DB-API"],["conn","Connection","server","session and transaction"],["cur","Cursor","tool","one statement, its rows"],["db","Database","db","runs the SQL"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Four databases", h: "Why does the code for four databases look the same?", 
      p: ["A book shop keeps its orders in SQLite on the laptop of the owner, in PostgreSQL on the web server, and in MySQL in the old warehouse program. Three systems by different makers, with different network protocols. And yet the Python code looks nearly the same everywhere: `connect`, `cursor`, `execute`, `fetchall`, `commit`. Whoever has learned one driver can read the code of the others at once.",
          "The reason is a small document from 1999, PEP 249, the DB-API 2.0. It is not a library, and you cannot import it. It is an agreement about names and behaviour that the makers of drivers keep. ORMs such as SQLAlchemy and the Django ORM stand on it too. So everything that goes wrong down here, such as open transactions, lost rows or wrong parameters, also appears up there. This lesson shows the layer itself."],
      c: ["key","The DB-API is an agreement, not a package. Every driver fills in the same few methods."], on: ["app"], o: {"mem":{"l":"Four databases","c":["SQLite, PostgreSQL, MySQL","PEP 249","the same five calls"],"hl":[2]}},
      f: [["app","mem","good","PEP 249"]], note: "connect → cursor → execute → fetch → commit", m: ["SQLite, PostgreSQL, MySQL","PEP 249","the same five calls"] },
    { tag: "THEORY", n: "The driver", h: "What stands between Python and the database?", 
      p: ["Your program and the database do not speak the same language. PostgreSQL waits on a TCP port and expects messages in its own binary format. The driver, for example `psycopg`, translates: it sends the SQL text, receives bytes, and makes `int`, `str`, `Decimal` and `datetime` objects out of them. Some drivers are written in pure Python, such as PyMySQL. Others wrap a C library, which is quicker with many rows.",
          "SQLite is the exception. There is no server and no port, because the whole database is a C library inside your process, and the data lies in one file. The module `sqlite3` belongs to the standard library, so all programs of this lesson run without installing anything. For us that is practical, since the calls are the same. The differences concern types, locks and placeholders, and the next lessons treat them one by one."],
      c: ["key","The driver translates between Python objects and the protocol of the database."], on: ["db"], o: {"mem":{"l":"The driver","c":["SELECT total FROM orders","driver","bytes become int, str, Decimal"],"hl":[2]}},
      f: [["db","mem","good","driver"]], note: "import sqlite3   # psycopg, pymysql, oracledb: the same idea", m: ["SELECT total FROM orders","driver","bytes become int, str, Decimal"] },
    { tag: "CONCEPT", n: "Connection", h: "What do you hold when you hold a connection?", 
      p: ["`conn = sqlite3.connect(\"shop.db\")` opens a session. With a server this costs a TCP connection, often TLS, a login, and on PostgreSQL a process of its own: a few milliseconds up to fifty. That is why web programs keep connections in a pool. The connection also owns something invisible, and that is the transaction. `commit()` and `rollback()` are methods of the connection, not of the cursor.",
          "From this follows a rule that many people miss: all cursors of one connection share the same transaction. If one cursor inserts a row and the other reads, the other sees the row before the commit. A second connection does not see it. So whoever needs two independent transactions needs two connections, not two cursors. And two threads must not simply share a connection. The attribute `threadsafety` of the module tells what the driver allows."],
      c: ["key","The transaction belongs to the connection. Cursors of one connection share it."], on: ["conn"], o: {"mem":{"l":"Connection","c":["two cursors, one connection","INSERT in the first","the second one sees the row"],"hl":[2]}},
      f: [["conn","mem","good","INSERT in the first"]], note: "conn = sqlite3.connect(\"shop.db\")", m: ["two cursors, one connection","INSERT in the first","the second one sees the row"] },
    { tag: "CONCEPT", n: "Cursor", h: "What is a cursor good for?", 
      p: ["A cursor carries one statement at a time and remembers how far its result has been read. `cur = conn.cursor()`, then `cur.execute(sql)`. For a `SELECT` the rows are now waiting, and `cur.fetchone()` moves one step further with each call. When nothing is left you get `None`. If you call `execute` again on the same cursor, the rest of the old result is thrown away without a warning.",
          "That is the classic mistake with one cursor in two loops: the outer loop runs over orders, and inside the same cursor asks for the items. After the first round the outer loop ends, because its result is gone. Take a second cursor, or fetch the outer rows first, or better, write one query with a join. `sqlite3` and psycopg 3 also offer `conn.execute(...)`, which makes a new cursor and returns it."],
      c: ["warn","A new `execute` on the same cursor throws away the rows that were not read yet."], on: ["cur"], o: {"mem":{"l":"Cursor","c":["3 orders, one cursor for both loops","inner execute","the outer loop ends after 1 round"],"hl":[2]}},
      f: [["cur","mem","good","inner execute"]], note: "cur = conn.cursor()", m: ["3 orders, one cursor for both loops","inner execute","the outer loop ends after 1 round"] },
    { tag: "PROBLEM", n: "Values in the text", h: "Why not simply build the SQL with an f-string?", 
      p: ["The customer is called O’Brien. The code says `f\"… WHERE name = '{name}'\"`, and the database receives `'O'Brien'`. For it the string ends after the O, and what follows is a syntax error. That is the harmless form. If somebody enters `x' OR '1'='1`, the condition is true for every row, and the page shows all customers. This is SQL injection, and the last lesson of this module is about it.",
          "The right way separates the text from the values: `cur.execute(\"… WHERE name = ?\", (name,))`. The question mark is a placeholder, and the values travel separately. The database first understands the statement and then receives the values, so a value can never become a command. Watch the comma in `(name,)`. Without it, `(name)` is only a string, and `sqlite3` counts its letters: “Incorrect number of bindings supplied”."],
      c: ["warn","Never put values into the SQL text yourself, not even “safe” ones. Always use placeholders."], bad: ["app"], o: {"mem":{"l":"Values in the text","c":["name = \"O'Brien\"","f-string / placeholder","syntax error / found"],"hl":[2]}},
      f: [["app","mem","bad","f-string / placeholder"]], note: "cur.execute(\"SELECT * FROM customer WHERE name = ?\", (name,))", m: ["name = \"O'Brien\"","f-string / placeholder","syntax error / found"] },
    { tag: "CONCEPT", n: "Five styles", h: "Why is it ? here and %s there?", 
      p: ["PEP 249 let the makers choose between five ways to write a placeholder, and the module says in `paramstyle` which one it is. `sqlite3` uses the question mark and also names such as `:name`. psycopg and the MySQL drivers use `%s`, or `%(name)s` with a dictionary. Oracle uses `:name`. This is the point where code really has to change when you change the driver, and one reason why people like SQLAlchemy Core, which writes the right form for each database.",
          "`%s` looks like Python formatting, but it is not. You write no quotes around it, and it is always `%s`, also for numbers and dates. `cur.execute(\"… WHERE id = %s\" % order_id)` with a percent sign instead of a comma is the insecure version again, and in a review you easily miss it. If the SQL itself contains a percent sign, for example in `LIKE`, you double it in these drivers: `%%`."],
      c: ["key","`%s` in a driver is a placeholder: no quotes, a comma after the SQL, never the operator `%`."], on: ["cur"], o: {"mem":{"l":"Five styles","c":["qmark, named, format, pyformat, numeric","paramstyle","five ways to say “a value comes here”"],"hl":[2]}},
      f: [["cur","mem","good","paramstyle"]], note: "sqlite3.paramstyle   # 'qmark'", m: ["qmark, named, format, pyformat, numeric","paramstyle","five ways to say “a value comes here”"],
      table: [["Style","Looks like","Used by"],["`qmark`","`id = ?`","`sqlite3`"],["`named`","`id = :id`","`oracledb`, also `sqlite3`"],["`format`","`id = %s`","`MySQLdb` (mysqlclient)"],["`pyformat`","`id = %(id)s`","psycopg, PyMySQL, both take `%s` too"],["`numeric`","`id = :1`","rare"]] },
    { tag: "THEORY", n: "What execute does", h: "What happens during cur.execute?", 
      p: ["Four things happen. The database takes the text apart (parse), looks for a good way through tables and indexes (plan), puts in the values (bind), and runs. Parse and plan are often the larger part for tiny queries. With placeholders the text is the same for every customer, so the work can be used again. `sqlite3` keeps the last 128 prepared statements per connection. psycopg 3 prepares a statement on the server after it has run five times.",
          "With an f-string every text is different, `id = 1`, `id = 2`, and so on. The database plans anew each time, and its statistics show thousands of statements that are in truth a single one. So placeholders are not only safer but also quicker. One thing they cannot do: a placeholder stands for a value, never for a name. `ORDER BY ?` or `FROM ?` does not work, because the plan needs to know tables and columns."],
      c: ["key","Same text, other values: the plan can be used again. Placeholders stand for values, not for names."], on: ["db"], o: {"mem":{"l":"What execute does","c":["1,000 orders, one text with ?","parse once, bind 1,000 times","one entry in the statistics"],"hl":[2]}},
      f: [["db","mem","good","parse once, bind 1,000 times"]], note: "sqlite3.connect(\"shop.db\", cached_statements=128)", m: ["1,000 orders, one text with ?","parse once, bind 1,000 times","one entry in the statistics"] },
    { tag: "CONCEPT", n: "Fetching rows", h: "fetchone, fetchmany, fetchall or a loop?", 
      p: ["`fetchone()` gives the next row or `None`. `fetchall()` gives a list of everything that is left, which is fine for twenty rows and a problem for twenty million. `fetchmany(1000)` gives the next pack and an empty list at the end. And you can simply write `for row in cur:`. A row is a tuple. A query for one number therefore returns `(3,)`, and you take it out with `cur.fetchone()[0]`.",
          "In `sqlite3` the loop really calculates row by row, so it needs hardly any memory. With PostgreSQL and MySQL this is different: the normal cursor receives the whole result already during `execute`, and `fetchone` only takes from the list in memory. The loop then looks thrifty and is not. For large results these drivers have server-side cursors, which you meet in the next lessons. The best answer is often a `LIMIT` or a `sum` in the SQL."],
      c: ["warn","With most servers the whole result arrives during `execute`. fetchone then saves no memory."], on: ["cur"], o: {"mem":{"l":"Fetching rows","c":["5 rows, fetchmany(2)","again and again","2, 2, 1, then an empty list"],"hl":[2]}},
      f: [["cur","mem","good","again and again"]], note: "while pack := cur.fetchmany(1000): work(pack)", m: ["5 rows, fetchmany(2)","again and again","2, 2, 1, then an empty list"] },
    { tag: "CONCEPT", n: "Many rows", h: "How do you insert 10,000 rows?", 
      p: ["`cur.executemany(sql, rows)` runs one statement with many sets of values. `rows` can be a list or a generator. In `sqlite3` the statement is prepared once and then runs in a tight C loop, all in one transaction, and that is why it is quick. A loop with `execute` in Python takes perhaps twice as long. But a loop with a `commit()` after each row can take a hundred times as long, since each commit waits for the disk.",
          "With a server the network matters more. Old drivers sent each row as a message of its own and waited for the answer: with one millisecond of travel time, 10,000 rows take ten seconds. psycopg 3 sends them in a pipeline without waiting, and mysqlclient and PyMySQL join `INSERT … VALUES` into one long statement. For millions of rows there is always a special way, such as `COPY` in PostgreSQL. `executemany` is for changes, not for queries."],
      c: ["key","One statement, many rows, one commit. The commit per row is what costs the most."], on: ["cur"], o: {"mem":{"l":"Many rows","c":["10,000 rows","executemany, one commit","one wait for the disk instead of 10,000"],"hl":[2]}},
      f: [["cur","mem","good","executemany, one commit"]], note: "cur.executemany(\"INSERT INTO item VALUES (?, ?)\", rows)", m: ["10,000 rows","executemany, one commit","one wait for the disk instead of 10,000"] },
    { tag: "CONCEPT", n: "What the cursor knows", h: "What do description, rowcount and lastrowid say?", 
      p: ["After a query, `cur.description` holds one tuple of seven entries per column. The first entry is the name; most drivers fill in little more. With it you build dictionaries: `names = [d[0] for d in cur.description]`. After an `INSERT` or `UPDATE` it is `None`. `cur.rowcount` tells how many rows were changed. For `UPDATE … WHERE id = ?` a 0 means: there is no such order. Check this, since the database does not regard it as an error.",
          "After a `SELECT`, PEP 249 allows -1, “I do not know”, and `sqlite3` always answers like this, because it calculates the rows only when you fetch them. `cur.lastrowid` is the number of the row that was inserted last, in SQLite and MySQL. PostgreSQL has no such thing. There you write `INSERT … RETURNING id` and fetch the row. SQLite can do that too since 3.35, and it is the better habit."],
      c: ["key","An UPDATE that hits nothing is not an error. `rowcount == 0` is the only sign."], on: ["cur"], o: {"mem":{"l":"What the cursor knows","c":["UPDATE … WHERE id = 99","rowcount","0: there was no such row"],"hl":[2]}},
      f: [["cur","mem","good","rowcount"]], note: "new_id = conn.execute(\"INSERT … RETURNING id\", v).fetchone()[0]", m: ["UPDATE … WHERE id = 99","rowcount","0: there was no such row"] },
    { tag: "PROBLEM", n: "Where are my rows?", h: "Why is the table empty after the program ended?", 
      p: ["A small script inserts 500 books, prints “done”, and ends. The next program finds an empty table. No error anywhere. The reason: by PEP 249 a transaction begins by itself with the first change, and it only becomes permanent with `conn.commit()`. If the connection is closed without it, the database takes everything back. In the same program a `SELECT` even showed the 500 rows, because a connection sees its own changes.",
          "The answer is the `with` statement. `with conn:` means in `sqlite3`: commit at the end, rollback if an exception flies. It does not close the connection, although it looks like it. psycopg 3 does both, commit and close. So read the documentation of your driver once. For closing in `sqlite3` you take `contextlib.closing(conn)`, or call `close()`; since Python 3.13 a forgotten one gives a `ResourceWarning`."],
      c: ["warn","No commit, no rows. And in `sqlite3` the `with` block ends the transaction, not the connection."], bad: ["conn"], o: {"mem":{"l":"Where are my rows?","c":["500 inserts, close()","no commit","0 rows for everybody else"],"hl":[2]}},
      f: [["conn","mem","bad","no commit"]], note: "with conn: conn.execute(\"INSERT INTO book VALUES (?)\", (title,))", m: ["500 inserts, close()","no commit","0 rows for everybody else"] },
    { tag: "CONCEPT", n: "Errors", h: "Which exception do you catch?", 
      p: ["Every driver has the same family of exceptions. At the top is `Error`, below it `DatabaseError` with its children. `IntegrityError` means: a rule of the table was broken, such as `UNIQUE` or a foreign key. `OperationalError` means trouble in operation: connection lost, database locked, in SQLite also a wrong table name. `ProgrammingError` is a mistake of yours, such as the wrong number of values. `DataError` is a value that does not fit.",
          "The difference decides what you do. An `IntegrityError` for an email that is already taken is a normal case: catch it and tell the user. A lost connection is worth a second attempt. A `ProgrammingError` should be loud and never be repeated. Note that each driver has its own classes: `sqlite3.IntegrityError` is not `psycopg.IntegrityError`. SQLAlchemy wraps them all in its own. After an error, call `rollback()` before you go on; PostgreSQL insists on it."],
      c: ["key","Integrity: tell the user. Operational: maybe try again. Programming: repair the code."], on: ["db"], o: {"mem":{"l":"Errors","c":["the same email twice","UNIQUE","IntegrityError"],"hl":[2]}},
      f: [["db","mem","good","UNIQUE"]], note: "except sqlite3.IntegrityError as e:", m: ["the same email twice","UNIQUE","IntegrityError"],
      table: [["Class","Means","What to do"],["`IntegrityError`","a rule of the table broken","answer the user"],["`OperationalError`","connection, lock, disk","perhaps try again"],["`ProgrammingError`","wrong SQL or wrong call","repair the code"],["`DataError`","value too large, wrong format","check the input"],["`InterfaceError`","the driver itself is used wrongly","repair the code"]] },
    { tag: "INTERVIEW", n: "Rows with names", h: "How do you get rid of row[3]?", 
      p: ["“What does `row[3]` mean?” is a question that nobody should have to ask in a review. `SELECT *` makes it worse: a new column in the middle moves all numbers. The first cure is to write the columns in the `SELECT`. The second is a row factory. In `sqlite3` you set `conn.row_factory = sqlite3.Row`, and then `row[\"total\"]` works, `row[1]` still too, and `dict(row)` makes a dictionary. It hardly costs anything.",
          "In an interview you can go one step further. The place where rows become objects should be one single function. Behind it the program knows `Order(id, customer, total)` and not a tuple, and the SQL stays in one module. That is a small repository, and it is the core of what an ORM does. Say also what you gain when you do it by hand: you see every query. And what you pay: you write each mapping yourself."],
      c: ["key","Name the columns in the SELECT, and turn rows into objects in one place."], on: ["cur"], o: {"mem":{"l":"Rows with names","c":["(7, \"Ann\", 1250)","sqlite3.Row","row[\"total\"] → 1250"],"hl":[2]}},
      f: [["cur","mem","good","sqlite3.Row"]], note: "conn.row_factory = sqlite3.Row", m: ["(7, \"Ann\", 1250)","sqlite3.Row","row[\"total\"] → 1250"] },
    { tag: "RECAP", n: "One connection, one job", h: "What do we keep?", 
      p: ["The book shop now has a module `orders.py`. It opens the connection, sets the row factory, and offers three functions. Every function uses placeholders. Changes stand in a `with conn:` block. An `UPDATE` checks `rowcount`. An `IntegrityError` becomes the message “this order number exists already”. When the shop moves from SQLite to PostgreSQL, three things have to change: the `connect` line, the placeholders and `lastrowid`.",
          "Remember the picture. The connection is a session with one transaction. The cursor is a finger on a result. The driver translates. All higher tools use these parts, so if an ORM behaves strangely, ask down here: which connection was that, was there a commit, which SQL with which values? In the next lesson you get to know the database that you always carry with you, SQLite, with its own surprises."],
      c: ["key","Connection = session and transaction. Cursor = one statement and the place in its result."], on: ["conn"], o: {"mem":{"l":"One connection, one job","c":["connect, execute with values, fetch, commit, close","PEP 249","works with every driver"],"hl":[2]}},
      f: [["conn","mem","good","PEP 249"]], note: "with conn: conn.execute(sql, values)", m: ["connect, execute with values, fetch, commit, close","PEP 249","works with every driver"],
      table: [["Question","Answer"],["who owns the transaction?","the connection"],["how do values get into SQL?","placeholders, never text"],["how many rows were changed?","`rowcount`"],["how do I get the new id?","`RETURNING id`"],["large result?","loop, `fetchmany`, server-side cursor"],["rows lost?","`commit()` is missing"]] },
  ],
  code: { title: 'PYTHON', name: "shop.py", src: `import sqlite3

conn = sqlite3.connect(":memory:")
conn.execute("CREATE TABLE orders (id INTEGER PRIMARY KEY, name TEXT, total INTEGER)")

rows = [("Ann", 1250), ("O'Brien", 800), ("Cem", 4100), ("Dora", 300), ("Emil", 950)]
with conn:                                              # one transaction, commit at the end
    cur = conn.executemany("INSERT INTO orders (name, total) VALUES (?, ?)", rows)
print("inserted:", cur.rowcount)

cur = conn.execute("SELECT id, total FROM orders WHERE name = ?", ("O'Brien",))
print("columns:", [d[0] for d in cur.description], "rowcount:", cur.rowcount)
print("fetchone:", cur.fetchone(), "then", cur.fetchone())

cur = conn.execute("SELECT name FROM orders ORDER BY id")
while pack := cur.fetchmany(2):
    print("pack:", [name for (name,) in pack])

changed = conn.execute("UPDATE orders SET total = 0 WHERE id = ?", (99,)).rowcount
print("changed:", changed)

new_id = conn.execute("INSERT INTO orders (name, total) VALUES (?, ?) RETURNING id", ("Finn", 10)).fetchone()[0]
print("new id:", new_id, "open transaction:", conn.in_transaction)
conn.rollback()
print("after rollback:", conn.execute("SELECT count(*) FROM orders").fetchone()[0], "rows")

conn.row_factory = sqlite3.Row
row = conn.execute("SELECT id, name, total FROM orders WHERE total > ? ORDER BY total DESC", (1000,)).fetchone()
print(row["name"], row["total"], dict(row))
conn.close()`, out: `inserted: 5
columns: ['id', 'total'] rowcount: -1
fetchone: (2, 800) then None
pack: ['Ann', "O'Brien"]
pack: ['Cem', 'Dora']
pack: ['Emil']
changed: 0
new id: 6 open transaction: True
after rollback: 5 rows
Cem 4100 {'id': 3, 'name': 'Cem', 'total': 4100}
` },
  codes: [{ title: 'PYTHON', name: "mistakes.py", src: `import os, sqlite3, tempfile

path = os.path.join(tempfile.mkdtemp(), "shop.db")
a = sqlite3.connect(path)
a.execute("CREATE TABLE customer (email TEXT UNIQUE)")
a.execute("INSERT INTO customer VALUES (?)", ("ann@example.org",))
print("own connection sees", a.execute("SELECT count(*) FROM customer").fetchone()[0])
b = sqlite3.connect(path)
print("other connection sees", b.execute("SELECT count(*) FROM customer").fetchone()[0])
a.commit()
print("after commit", b.execute("SELECT count(*) FROM customer").fetchone()[0])

def attempt(sql, values=()):
    try:
        a.execute(sql, values)
    except sqlite3.Error as e:
        print(type(e).__name__, "-", e)

attempt("INSERT INTO customer VALUES (?)", ("ann@example.org",))
attempt("SELECT * FROM custmer")
attempt("SELECT * FROM customer WHERE email = ?", ("ann"))       # the comma is missing
name = "O'Brien"
attempt(f"SELECT * FROM customer WHERE email = '{name}'")

cur = a.cursor()
rounds = 0
for (n,) in cur.execute("SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3"):
    rounds += 1
    cur.execute("SELECT 'items'").fetchall()                       # the same cursor
print("rounds of the outer loop:", rounds)
a.close(); b.close()`, out: `own connection sees 1
other connection sees 0
after commit 1
IntegrityError - UNIQUE constraint failed: customer.email
OperationalError - no such table: custmer
ProgrammingError - Incorrect number of bindings supplied. The current statement uses 1, and there are 3 supplied.
OperationalError - near "Brien": syntax error
rounds of the outer loop: 1
` }, { title: 'PYTHON', name: "postgres_version.py", norun: true, src: `import psycopg                                  # the same program with another driver

with psycopg.connect("dbname=shop") as conn:    # commits AND closes at the end
    with conn.cursor() as cur:
        cur.execute("SELECT id, total FROM orders WHERE name = %s", ("O'Brien",))
        print(cur.fetchone())
        cur.execute("INSERT INTO orders (name, total) VALUES (%s, %s) RETURNING id", ("Finn", 10))
        print(cur.fetchone()[0])` }],
  quiz: [["Two cursors of the same connection: one inserts a row, without commit. Does the other one see it?",["Yes, they share the transaction","No, only after the commit","Only in SQLite"],0,"The transaction belongs to the connection, not to the cursor."],["`UPDATE orders SET paid = 1 WHERE id = 99`, but there is no order 99. What happens?",["An IntegrityError","A ProgrammingError","No error, `rowcount` is 0"],2,"Zero changed rows is a normal result. You have to look at `rowcount`."],["What does `with conn:` do in `sqlite3`?",["It opens and closes the connection","It commits, or rolls back on an exception","It locks the file"],1,"The connection stays open afterwards. In psycopg 3 it would also be closed."]],
  cheat: ["PEP 249: `connect` → `cursor` → `execute` → `fetch…` → `commit` → `close`.","The transaction belongs to the connection; all its cursors share it.","Values: `execute(\"… = ?\", (x,))`; psycopg and MySQL: `%s`, without quotes, with a comma.","A placeholder stands for a value, never for a table or column.","`fetchone()` → row or None; `fetchmany(n)` → list, empty at the end; `for row in cur`.","`rowcount == 0` after UPDATE: nothing was hit. New id: `RETURNING id`.","`with conn:` in sqlite3: commit or rollback, no close.","`IntegrityError` → user, `OperationalError` → maybe again, `ProgrammingError` → your code."],
}),
/* == end db-api == */
};
