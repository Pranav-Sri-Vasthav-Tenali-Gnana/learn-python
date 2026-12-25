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
/* == sqlite-python == */
'sqlite-python': lesson({
  min: 32,
  learn: ["Explain what it means that SQLite runs in your process","Protect yourself from loose types with STRICT and CHECK","Store dates and money without surprises","Switch on foreign keys and WAL for each program","Explain “database is locked” and prevent it","Say when SQLite is enough and when you need a server"],
  met: ["Input", "Operation", "Result"],
  boxes: [["app","Your process","code","Python and the SQLite library"],["conn","Connection","server","settings live here"],["file","One file","db","all tables, all indexes"],["wal","WAL file","clock","changes that wait"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "A workshop", h: "Is a database without a server a toy?", 
      p: ["A bicycle workshop wants a program for its invoices. Two computers, one user at a time, perhaps 50 invoices a day. A colleague suggests PostgreSQL in a container, with backups and a password. The other one says: `import sqlite3`, done. Who is right? SQLite is the most widespread database in the world. It is in every phone, every browser, and also in your Python installation. A toy it is certainly not.",
          "But it is different from the servers, and whoever does not know this falls into the same five holes: a text in a number column, a foreign key that nobody checks, dates that come back as strings, “database is locked” in the second week, and a test database that is suddenly empty. None of it is a bug. Each has a reason and a line of code that prevents it. We go through them one by one."],
      c: ["key","SQLite does not replace PostgreSQL. It replaces `open()` and self-made file formats."], on: ["app"], o: {"mem":{"l":"A workshop","c":["50 invoices a day, one place","sqlite3","no server, no password, one file"],"hl":[2]}},
      f: [["app","mem","good","sqlite3"]], note: "import sqlite3", m: ["50 invoices a day, one place","sqlite3","no server, no password, one file"] },
    { tag: "THEORY", n: "In your process", h: "Where does the database run?", 
      p: ["With PostgreSQL a query is a journey: from your process into the network, to another process, and back. That is half a millisecond even in the same data centre. SQLite is a library in C that is loaded into your process. A query is a function call. It reads pages of 4 KB from a file or from the cache, and a small lookup takes some microseconds. That is a hundred times quicker, without any tuning.",
          "This turns some rules around. A hundred small queries in a loop are bad with a server, and with SQLite they are fine. A connection costs hardly anything. On the other hand nobody else watches over the data. If your process is killed in the middle, no server cleans up. SQLite does it itself: at the next opening it finds a journal and takes back what was not finished. That is why a crash does not damage the file."],
      c: ["key","No network, no second process. A query costs microseconds instead of a journey."], on: ["app"], o: {"mem":{"l":"In your process","c":["100 small queries","function calls / network","under 1 ms / 50 ms and more"],"hl":[2]}},
      f: [["app","mem","good","function calls / network"]], note: "conn.execute(\"SELECT 1\")   # a C function in your own process", m: ["100 small queries","function calls / network","under 1 ms / 50 ms and more"] },
    { tag: "CONCEPT", n: "One file", h: "What does connect really do?", 
      p: ["`sqlite3.connect(\"shop.db\")` opens the file, and if there is none, it creates one. This is comfortable and dangerous: a typing mistake in the path gives no error but an empty database, and only later comes “no such table”. A relative path depends on the folder in which the program was started. So build the path from a fixed place. With a URI you can say what you mean: `mode=rw` opens only an existing file, `mode=ro` forbids writing.",
          "All tables, indexes and settings are in this one file. You can send it by mail, open it on another system, and read it in twenty years, for the format is promised to stay. Copying it while a program is writing is not safe, though, because you can catch a half-finished state. Use `conn.backup(target)`, which copies page by page while others go on working, or the SQL command `VACUUM INTO 'copy.db'`."],
      c: ["warn","A wrong path creates a new, empty database. Use `mode=rw` if the file has to exist."], on: ["file"], o: {"mem":{"l":"One file","c":["connect(\"shp.db\") by mistake","file is created","“no such table: invoice”"],"hl":[2]}},
      f: [["file","mem","good","file is created"]], note: "sqlite3.connect(\"file:shop.db?mode=rw\", uri=True)", m: ["connect(\"shp.db\") by mistake","file is created","“no such table: invoice”"] },
    { tag: "PROBLEM", n: "Loose types", h: "Why is there a text in the number column?", 
      p: ["You write `total INTEGER`, and somebody inserts `\"twelve\"`. PostgreSQL would refuse. SQLite stores the text. A column has no type here, only a preference, called affinity: SQLite tries to make a number of `\"12\"`, and if that fails, it keeps what it got. The type belongs to each single value. Months later `sum(total)` counts the text as 0, and nobody knows why the balance is wrong. `VARCHAR(10)` does not limit the length either.",
          "Since version 3.37 there is a cure: write `STRICT` behind the closing bracket of `CREATE TABLE`. Then only `INTEGER`, `REAL`, `TEXT`, `BLOB` and `ANY` are allowed as types, and a wrong value raises an `IntegrityError`. For further rules there is `CHECK (total >= 0)`. In older tables you find the culprits with `typeof(total)`. Make STRICT your habit for each new table; it costs nothing."],
      c: ["warn","Without `STRICT` the type of a column is only a wish."], bad: ["file"], o: {"mem":{"l":"Loose types","c":["\"twelve\" into INTEGER","normal / STRICT","stored as text / IntegrityError"],"hl":[2]}},
      f: [["file","mem","bad","normal / STRICT"]], note: "CREATE TABLE invoice (id INTEGER PRIMARY KEY, total INTEGER) STRICT", m: ["\"twelve\" into INTEGER","normal / STRICT","stored as text / IntegrityError"] },
    { tag: "CONCEPT", n: "Dates and money", h: "How do you store what SQLite does not know?", 
      p: ["SQLite knows five kinds of values: NULL, INTEGER, REAL, TEXT, BLOB. There is no date, no boolean and no exact decimal number. `True` becomes 1. For dates `sqlite3` used to have an automatic conversion, but it is deprecated since Python 3.12, because it was hidden and handled time zones badly. So decide yourself: `moment.isoformat()` when writing, `datetime.fromisoformat(text)` when reading. ISO texts in UTC even sort correctly.",
          "For money take whole cents as INTEGER. `REAL` is a binary fraction with the known rounding errors, and a `Decimal` is refused with “type 'decimal.Decimal' is not supported”. If you want conversions in one place, there is a pair of functions: `register_adapter(Decimal, str)` for the way in, and `register_converter` with `detect_types` for the way out. They apply to the whole program, so a library should not do this secretly."],
      c: ["key","Dates as ISO text in UTC, money as whole cents. Convert at the edge of the program."], on: ["conn"], o: {"mem":{"l":"Dates and money","c":["datetime(2026, 12, 26, 9, 30)","isoformat()","'2026-12-26T09:30:00' as TEXT"],"hl":[2]}},
      f: [["conn","mem","good","isoformat()"]], note: "datetime.fromisoformat(row[\"paid_at\"])", m: ["datetime(2026, 12, 26, 9, 30)","isoformat()","'2026-12-26T09:30:00' as TEXT"] },
    { tag: "PROBLEM", n: "Sleeping rules", h: "Why does the foreign key not work?", 
      p: ["The table says `customer_id INTEGER REFERENCES customer(id)`. You delete the customer, and the invoice stays, pointing to nobody. No error. For historical reasons SQLite reads foreign keys but does not check them, because old programs would otherwise break. You have to switch it on: `PRAGMA foreign_keys = ON`. This setting is not stored in the file. It holds for one connection only, and the next connection begins with OFF again.",
          "So every program needs one function that opens connections and does all of this at one place, and nobody else calls `sqlite3.connect`. The pragma works only outside a transaction; inside one it is ignored without a word. Check old data with `PRAGMA foreign_key_check`, which lists all rows that point nowhere. In Django and in many templates for SQLAlchemy exactly this function already exists."],
      c: ["warn","`PRAGMA foreign_keys = ON` for each new connection, before the first change."], bad: ["conn"], o: {"mem":{"l":"Sleeping rules","c":["DELETE the customer of an invoice","OFF / ON","an orphan / IntegrityError"],"hl":[2]}},
      f: [["conn","mem","bad","OFF / ON"]], note: "conn.execute(\"PRAGMA foreign_keys = ON\")", m: ["DELETE the customer of an invoice","OFF / ON","an orphan / IntegrityError"] },
    { tag: "THEORY", n: "One writer", h: "Who may read and write at the same time?", 
      p: ["SQLite locks the whole file, not single rows. In the normal mode it works like this: many may read together. Whoever wants to write first reserves the right, prepares the changes, and before the commit waits until all readers are finished. Then for a short moment it is alone. Before that it has saved the old pages into a file called `shop.db-journal`, so that a crash can be undone.",
          "For a web page this means: a long report blocks each commit, and a commit blocks each reader. There is always at most one writer in the whole file. That sounds terrible, but look at the numbers. A write transaction with one row lasts a few milliseconds, most of it waiting for the disk. So a few hundred transactions per second are possible, one after the other. The workshop needs fifty a day."],
      c: ["key","One writer for the whole file. What counts is how short the transactions are."], on: ["file"], o: {"mem":{"l":"One writer","c":["a report reads for 3 s","meanwhile a commit","waits, both at the same file"],"hl":[2]}},
      f: [["file","mem","good","meanwhile a commit"]], note: "shop.db + shop.db-journal", m: ["a report reads for 3 s","meanwhile a commit","waits, both at the same file"] },
    { tag: "CONCEPT", n: "Write ahead", h: "What does WAL change?", 
      p: ["`PRAGMA journal_mode = WAL` turns the principle around. The changes no longer go into the main file. They are appended to a second file, `shop.db-wal`. A reader notes at its start how far this file is valid, and up to there it reads. So it sees a fixed state, however long it takes. Readers no longer block the writer, and the writer no longer blocks readers. Only two writers still exclude each other.",
          "From time to time, normally after 1,000 pages, the changes are carried over into the main file: a checkpoint. WAL is stored in the file, so you set it once. With `PRAGMA synchronous = NORMAL` commits get quicker still; if the power fails, the last commits may be missing, but the file stays whole. Two limits: all processes must be on the same computer, never on a network drive, and a copy needs all the files together."],
      c: ["key","WAL: readers and the writer no longer disturb each other. Set it for every program with more than one connection."], on: ["wal"], o: {"mem":{"l":"Write ahead","c":["a report reads, a commit arrives","WAL","both go on, the report sees the old state"],"hl":[2]}},
      f: [["wal","mem","good","WAL"]], note: "conn.execute(\"PRAGMA journal_mode = WAL\")   # returns ('wal',)", m: ["a report reads, a commit arrives","WAL","both go on, the report sees the old state"] },
    { tag: "PROBLEM", n: "Database is locked", h: "Where does the most famous error come from?", 
      p: ["“OperationalError: database is locked” means: somebody else is writing, and you did not get a turn. `sqlite3` waits for up to five seconds, and you set this with `timeout=30`. If it still happens, some transaction is open for too long. Typical culprits: an HTTP call between `INSERT` and `commit`, a forgotten commit, a tool such as DB Browser with unsaved changes. The cure is a short transaction, not a longer time limit.",
          "There is a second, nastier form in which the error comes at once, without waiting. A transaction begins with a `SELECT` and wants to write later. Meanwhile somebody else has written. Then what was read is out of date, and waiting does not help. So say at the beginning that you are going to write: `BEGIN IMMEDIATE` takes the right to write at once, and there the time limit works. Rule: first read and then write means `BEGIN IMMEDIATE`."],
      c: ["warn","First read, then write in one transaction: begin with `BEGIN IMMEDIATE`."], bad: ["conn"], o: {"mem":{"l":"Database is locked","c":["SELECT, others commit, UPDATE","BEGIN / BEGIN IMMEDIATE","locked at once / waits for its turn"],"hl":[2]}},
      f: [["conn","mem","bad","BEGIN / BEGIN IMMEDIATE"]], note: "conn.execute(\"BEGIN IMMEDIATE\")", m: ["SELECT, others commit, UPDATE","BEGIN / BEGIN IMMEDIATE","locked at once / waits for its turn"] },
    { tag: "CONCEPT", n: "Who begins?", h: "What does autocommit change since Python 3.12?", v: "Python 3.12", 
      p: ["In its old way `sqlite3` looks at your SQL. Before `INSERT`, `UPDATE`, `DELETE` and `REPLACE` it sends a `BEGIN` by itself, but not before a `SELECT` or `CREATE TABLE`. So reading is outside the transaction, against PEP 249, and nobody remembers the exceptions. Since 3.12 there is the parameter `autocommit`. With `autocommit=False` a transaction is always open, from the first moment, and `commit()` immediately opens the next one. This is what the documentation recommends.",
          "With `autocommit=True` every statement counts at once, and you write `BEGIN` and `COMMIT` yourself. That is what you want for `BEGIN IMMEDIATE`. Many programs have used `isolation_level=None` for this for years, and it means the same. In this mode `commit()` does nothing, and a `with conn:` block protects nothing. The default is still the old way. Choose one of them on purpose, in your function that opens connections."],
      c: ["key","`autocommit=False` as PEP 249 wants it, or `True` with your own `BEGIN`. But choose."], on: ["conn"], o: {"mem":{"l":"Who begins?","c":["connect(…, autocommit=False)","in_transaction","True right from the start"],"hl":[2]}},
      f: [["conn","mem","good","in_transaction"]], note: "sqlite3.connect(\"shop.db\", autocommit=False)", m: ["connect(…, autocommit=False)","in_transaction","True right from the start"] },
    { tag: "CONCEPT", n: "Threads", h: "May two threads share a connection?", 
      p: ["Try it, and `sqlite3` says: “SQLite objects created in a thread can only be used in that same thread”. This is a protective grid by Python. You can remove it with `check_same_thread=False`, but then you have to take care that never two threads work in the same transaction. The commit of one would otherwise make the half-finished work of the other permanent. The library itself is thread-safe, your logic is not.",
          "The simple way: each thread opens its own connection, since this costs almost nothing. A `threading.local()` or a small pool is enough. For writing, many programs have one single thread that takes jobs from a queue; then nobody ever has to wait for a lock. In asyncio code the calls block the event loop for a short time. The package `aiosqlite` puts each connection into a thread of its own. After a `fork` a child must open its own connection."],
      c: ["key","One connection per thread. `check_same_thread=False` only with a lock of your own."], on: ["conn"], o: {"mem":{"l":"Threads","c":["connection from thread 1","used in thread 2","ProgrammingError"],"hl":[2]}},
      f: [["conn","mem","good","used in thread 2"]], note: "local = threading.local()   # local.conn = connect()", m: ["connection from thread 1","used in thread 2","ProgrammingError"] },
    { tag: "CONCEPT", n: "Python in SQL", h: "How can a query call your function?", 
      p: ["Since the database runs in your process, it can call back. `conn.create_function(\"slug\", 1, slugify, deterministic=True)`, and from then on `SELECT slug(title) FROM article` works. In the same way you make your own sums with `create_aggregate`: a class with `step` and `finalize`. An order for umlauts comes in with `create_collation`. No data has to travel, so this is quicker than you think, though much slower than a function built in.",
          "Before you write one yourself, look at what is there. JSON functions, `json_extract(data, '$.city')` or `data ->> 'city'`. Full text search with FTS5. Window functions, CTEs, and `INSERT … ON CONFLICT DO UPDATE`, the upsert. The functions you add live only as long as the connection. If an index uses such a function, no other program can write to the table any more, because it does not know the function."],
      c: ["key","`create_function` makes a Python function part of SQL, for this connection."], on: ["app"], o: {"mem":{"l":"Python in SQL","c":["SELECT slug(title)","your Python function","'red-bicycle'"],"hl":[2]}},
      f: [["app","mem","good","your Python function"]], note: "conn.create_function(\"slug\", 1, slugify, deterministic=True)", m: ["SELECT slug(title)","your Python function","'red-bicycle'"] },
    { tag: "CONCEPT", n: "Tests in memory", h: "Why is my test database empty?", 
      p: ["`sqlite3.connect(\":memory:\")` makes a database without a file. It lives as long as its connection. For tests that is wonderful: each test gets a fresh one in less than a millisecond, and nothing needs to be cleaned up. The trap: a second `connect(\":memory:\")` opens a second, empty database. If your code opens a connection by itself, it finds no tables. So give the connection to the code as an argument, or use a file in `tmp_path`.",
          "A template saves time: create the schema once, and copy it into each new connection with `template.backup(conn)`. And one warning that is worth a lot: do not test with SQLite what runs on PostgreSQL in production. Types, locks, `ON CONFLICT`, dates and the search for upper and lower case are different. Such tests are green and prove little. They are right if SQLite is also what runs in the end."],
      c: ["warn","Each `:memory:` connection is its own database. Test on the database that you use in production."], on: ["conn"], o: {"mem":{"l":"Tests in memory","c":["connect(\":memory:\") twice","CREATE TABLE in the first","“no such table” in the second"],"hl":[2]}},
      f: [["conn","mem","good","CREATE TABLE in the first"]], note: "template.backup(conn)", m: ["connect(\":memory:\") twice","CREATE TABLE in the first","“no such table” in the second"] },
    { tag: "TRADE-OFF", n: "When is it enough?", h: "Where are the limits of SQLite?", 
      p: ["Size is not the limit: 281 terabytes are allowed, and some hundred gigabytes work well. The limit is the way it is used. One computer, because the file must lie on a local disk. One writer at a time, so not dozens of processes that write all the time. No users and rights inside the database. No replication without an additional tool such as Litestream. Whoever runs his web program on three servers needs a database server.",
          "On the other hand there is a lot of space below this limit. Programs on the desktop and on phones, tools for the command line, tests, caches, analysis of a few million rows, files for the exchange of data. And yes, also websites on one server with mostly reading visitors. Django has had good defaults for this since version 5.1. The change later is not free, since types and SQL differ, but a clean module for the data keeps it small."],
      c: ["key","One computer, few writers, short transactions: SQLite. Several servers or many writers: PostgreSQL."], on: ["file"], o: {"mem":{"l":"When is it enough?","c":["3 web servers, one file on a network drive","locks do not work reliably","damaged data"],"hl":[2]}},
      f: [["file","mem","good","locks do not work reliably"]], note: "one machine → SQLite, several → PostgreSQL", m: ["3 web servers, one file on a network drive","locks do not work reliably","damaged data"],
      table: [["Question","SQLite","PostgreSQL"],["several computers","no","yes"],["writers at the same time","one","many, locks per row"],["installation","none","server, users, backup"],["small query","microseconds","a trip over the network"],["strict types","with `STRICT`","always"]] },
    { tag: "RECAP", n: "One function", h: "What does a good opening look like?", 
      p: ["The workshop takes SQLite. The whole knowledge of this lesson fits into one function `connect(path)` with five decisions: a path that must exist, a timeout, foreign keys on, WAL on, and a clear way of handling transactions. All tables are `STRICT`, totals are cents, times are ISO texts in UTC. At night a `backup()` copies the file to another disk. Nobody has to look after a server.",
          "In an interview you now have a better answer than “SQLite is for tests”. Say what it is, a library with a file, and what follows from this: no network, one writer, one computer. Then name the switches: `foreign_keys`, `journal_mode`, `timeout`, `BEGIN IMMEDIATE`. And say from where on you would change to PostgreSQL. The next lesson is about exactly that database, with a driver that can do much more."],
      c: ["key","One function opens all connections. It holds all five decisions."], on: ["conn"], o: {"mem":{"l":"One function","c":["path, timeout, foreign keys, WAL, transactions","connect()","the five holes are closed"],"hl":[2]}},
      f: [["conn","mem","good","connect()"]], note: "conn = connect(\"shop.db\")", m: ["path, timeout, foreign keys, WAL, transactions","connect()","the five holes are closed"],
      table: [["Hole","Line that closes it"],["text in a number column","`STRICT`"],["orphans","`PRAGMA foreign_keys = ON`"],["readers block the writer","`PRAGMA journal_mode = WAL`"],["locked at once","`BEGIN IMMEDIATE`"],["empty test database","one connection for `:memory:`"],["copy while writing","`conn.backup(target)`"]] },
  ],
  code: { title: 'PYTHON', name: "workshop.py", src: `import os, sqlite3, tempfile
from datetime import datetime, UTC
from decimal import Decimal

def connect(path):
    conn = sqlite3.connect(path, timeout=10, autocommit=False)
    conn.commit()                       # a pragma works only outside a transaction …
    conn.autocommit = True              # … so leave this mode for a moment
    conn.execute("PRAGMA foreign_keys = ON")
    conn.autocommit = False
    conn.row_factory = sqlite3.Row
    return conn

conn = connect(os.path.join(tempfile.mkdtemp(), "workshop.db"))
print("foreign keys:", conn.execute("PRAGMA foreign_keys").fetchone()[0], "in transaction:", conn.in_transaction)

with conn:
    conn.execute("CREATE TABLE loose (total INTEGER)")
    conn.execute("CREATE TABLE customer (id INTEGER PRIMARY KEY, name TEXT NOT NULL) STRICT")
    conn.execute("""CREATE TABLE invoice (id INTEGER PRIMARY KEY, paid_at TEXT,
        customer_id INTEGER NOT NULL REFERENCES customer(id),
        cents INTEGER NOT NULL CHECK (cents >= 0)) STRICT""")

def attempt(sql, values=()):
    try:
        with conn:
            conn.execute(sql, values)
        print("ok")
    except sqlite3.Error as e:
        print(type(e).__name__, "-", e)

for v in ("12", "twelve", 12.5):
    conn.execute("INSERT INTO loose VALUES (?)", (v,))
print([tuple(r) for r in conn.execute("SELECT total, typeof(total) FROM loose")])

now = datetime(2026, 12, 26, 9, 30, tzinfo=UTC).isoformat()
attempt("INSERT INTO customer VALUES (1, 'Ann')")
attempt("INSERT INTO invoice VALUES (1, ?, 1, ?)", (now, "twelve"))
attempt("INSERT INTO invoice VALUES (1, ?, 1, ?)", (now, 1250))
attempt("INSERT INTO invoice VALUES (2, ?, 7, ?)", (now, 1250))
attempt("DELETE FROM customer WHERE id = 1")
attempt("INSERT INTO invoice VALUES (3, ?, 1, ?)", (now, Decimal("12.50")))
row = conn.execute("SELECT * FROM invoice").fetchone()
print(datetime.fromisoformat(row["paid_at"]).year, row["cents"] / 100)

conn.create_function("slug", 1, lambda s: s.lower().replace(" ", "-"), deterministic=True)
print(conn.execute("SELECT slug('Red Bicycle'), json_extract('{\\"city\\": \\"Rome\\"}', '$.city')").fetchone()[:])
conn.close()`, out: `foreign keys: 1 in transaction: True
[(12, 'integer'), ('twelve', 'text'), (12.5, 'real')]
ok
IntegrityError - cannot store TEXT value in INTEGER column invoice.cents
ok
IntegrityError - FOREIGN KEY constraint failed
IntegrityError - FOREIGN KEY constraint failed
ProgrammingError - Error binding parameter 2: type 'decimal.Decimal' is not supported
2026 12.5
('red-bicycle', 'Rome')
` },
  codes: [{ title: 'PYTHON', name: "locks.py", local: "WAL needs shared memory", src: `import os, sqlite3, tempfile, threading

path = os.path.join(tempfile.mkdtemp(), "shop.db")

def connect():
    return sqlite3.connect(path, timeout=0.2, autocommit=True)     # we write BEGIN ourselves

a, b = connect(), connect()
print(a.execute("PRAGMA journal_mode = WAL").fetchone())
a.execute("CREATE TABLE stock (n INTEGER) STRICT")
a.execute("INSERT INTO stock VALUES (10)")

print("a report reads while somebody writes:")
a.execute("BEGIN")
print("  report:", a.execute("SELECT n FROM stock").fetchone()[0])
b.execute("UPDATE stock SET n = 9")                                 # not blocked
print("  report again:", a.execute("SELECT n FROM stock").fetchone()[0], "others:", b.execute("SELECT n FROM stock").fetchone()[0])

try:
    a.execute("UPDATE stock SET n = n - 1")                         # wants to write now, on an old state
except sqlite3.OperationalError as e:
    print("  report wants to write:", e)
a.execute("ROLLBACK")

a.execute("BEGIN IMMEDIATE")                                        # the right to write, at once
try:
    b.execute("BEGIN IMMEDIATE")
except sqlite3.OperationalError as e:
    print("second writer after 0.2 s:", e)
n = a.execute("SELECT n FROM stock").fetchone()[0]
a.execute("UPDATE stock SET n = ?", (n - 1,))
a.execute("COMMIT")
print("stock:", b.execute("SELECT n FROM stock").fetchone()[0])

def other_thread():
    try:
        a.execute("SELECT 1")
    except sqlite3.ProgrammingError as e:
        print(str(e).split(". ")[0])
t = threading.Thread(target=other_thread); t.start(); t.join()

copy = sqlite3.connect(":memory:")
b.backup(copy)
print("copy:", copy.execute("SELECT n FROM stock").fetchone()[0])
for c in (a, b, copy):
    c.close()`, out: `('wal',)
a report reads while somebody writes:
  report: 10
  report again: 10 others: 9
  report wants to write: database is locked
second writer after 0.2 s: database is locked
stock: 8
SQLite objects created in a thread can only be used in that same thread
copy: 8
` }],
  quiz: [["`total INTEGER` in a normal SQLite table gets the value `\"twelve\"`. What happens?",["The text is stored","An IntegrityError","0 is stored"],0,"Without `STRICT` the type of a column is only a preference."],["`PRAGMA foreign_keys = ON` was sent yesterday. Is it still valid today in a new connection?",["Yes, it is stored in the file","No, it holds for one connection only","Only in WAL mode"],1,"`journal_mode = WAL` is stored in the file, `foreign_keys` is not."],["What does WAL make possible?",["Several writers at the same time","Reading and writing at the same time","Databases on a network drive"],1,"Readers see a fixed state while one writer appends. Two writers still exclude each other."]],
  cheat: ["SQLite = a C library in your process plus one file; no network, one writer.","`CREATE TABLE … STRICT`: wrong types raise an error.","`PRAGMA foreign_keys = ON` for each connection, outside a transaction.","`PRAGMA journal_mode = WAL`: readers and writer do not block each other; stored in the file.","“database is locked”: short transactions, `timeout`, `BEGIN IMMEDIATE` for read-then-write.","Money as whole cents, times as ISO text in UTC.","`:memory:` = one database per connection; `src.backup(dst)` copies safely.","Several computers or many writers → PostgreSQL."],
}),
/* == end sqlite-python == */
/* == postgres-psycopg == */
'postgres-psycopg': lesson({
  min: 32,
  learn: ["Choose the right package of psycopg 3","Explain server-side binding and what it forbids","Map Python types to PostgreSQL types, JSON and arrays included","Load millions of rows with COPY","Read large results with a server-side cursor","Save round trips with pipeline mode"],
  met: ["Input", "Operation", "Result"],
  boxes: [["app","Your program","code","psycopg 3"],["net","Network","globe","each trip costs time"],["pg","PostgreSQL","db","parses, plans, runs"],["copy","COPY","bolt","rows in one stream"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The greenhouse", h: "40 million measurements: where does it get slow?", 
      p: ["A nursery measures temperature and moisture in twenty greenhouses, every ten seconds, and keeps it all in PostgreSQL. After two years that is far more than a hundred million rows. Three jobs are too slow. The nightly import of 2 million rows runs for forty minutes. The export for the research institute kills the program for lack of memory. And the page with the latest values sends thirty small queries, each of which waits for the network.",
          "All three have the same reason: the program speaks to the database as if it were a list in memory. In truth there is a cable between them, and a server with abilities of its own. psycopg 3 is the usual driver for PostgreSQL in Python, and for each of the three jobs it has its own tool: COPY, server-side cursors and pipeline mode. Before that we look at how it sends values, because there it differs from its predecessor."],
      c: ["key","Import: COPY. Export: server-side cursor. Many small queries: pipeline."], on: ["app"], o: {"mem":{"l":"The greenhouse","c":["2 million rows, a loop with execute","2 million trips at 1 ms","about 33 minutes of waiting"],"hl":[2]}},
      f: [["app","mem","good","2 million trips at 1 ms"]], note: "2_000_000 * 0.001 / 60   # minutes in the network alone", m: ["2 million rows, a loop with execute","2 million trips at 1 ms","about 33 minutes of waiting"] },
    { tag: "CONCEPT", n: "The right package", h: "psycopg2, psycopg, or psycopg[binary]?", 
      p: ["The names cause confusion. `psycopg2` is the old driver, still widespread, and nobody develops new functions for it. `psycopg` without a number is version 3, a new program with async, COPY for rows, pipelines and types you can extend. It stands on the C library `libpq`. `pip install \"psycopg[binary]\"` brings it all along, ready to use. `psycopg[c]` builds the quick part on your computer, against your own libpq, which many prefer for production. Without an addition you get pure Python that looks for a libpq on the system.",
          "The pool is a package of its own, `psycopg[pool]`, and it is the topic of a later lesson. The second well-known driver is `asyncpg`: only for asyncio, very quick, with its own interface instead of the DB-API. SQLAlchemy and Django support psycopg 3, so for new projects it is the normal choice. We cannot start a server here, so our programs show the same mechanisms in plain Python, and the last tab shows the real calls."],
      c: ["key","New project: `psycopg[binary]` to begin with, `psycopg[c]` for production if you like. psycopg2 only for old code."], on: ["app"], o: {"mem":{"l":"The right package","c":["psycopg2 / psycopg / asyncpg","old / DB-API and async / async only","psycopg for new projects"],"hl":[2]}},
      f: [["app","mem","good","old / DB-API and async / async only"]], note: "pip install \"psycopg[binary,pool]\"", m: ["psycopg2 / psycopg / asyncpg","old / DB-API and async / async only","psycopg for new projects"] },
    { tag: "THEORY", n: "Values go separately", h: "How do the values reach the server?", 
      p: ["psycopg2 put the values into the text in your program, carefully quoted, and sent one finished string. psycopg 3 really separates them. From `WHERE house = %s AND temp > %s` it makes `WHERE house = $1 AND temp > $2`, sends this text, and beside it a list of values with their types. PostgreSQL first understands the statement and then puts in the values. So an injection by a value is impossible, not only prevented by careful quoting.",
          "In addition values can travel in binary form, and a statement that comes often can be prepared. After the fifth run of the same text, psycopg does this by itself: the server keeps the plan under a name, and from then on only the name and the values travel. The number is called `prepare_threshold`. If you want to see the old behaviour or need it for a special case, there is `ClientCursor`, whose `mogrify` shows the finished text."],
      c: ["key","`%s` becomes `$1`. The text and the values are two separate parts of the message."], on: ["pg"], o: {"mem":{"l":"Values go separately","c":["\"temp > %s\", (30,)","psycopg 3","text \"temp > $1\" + value 30"],"hl":[2]}},
      f: [["pg","mem","good","psycopg 3"]], note: "cur.execute(\"SELECT * FROM m WHERE house = %s\", (7,))", m: ["\"temp > %s\", (30,)","psycopg 3","text \"temp > $1\" + value 30"] },
    { tag: "PROBLEM", n: "What no longer works", h: "Why does IN %s give a syntax error?", 
      p: ["Whoever comes from psycopg2 meets three surprises. The first is `WHERE id IN %s` with a tuple. The client used to make `(1, 2, 3)` out of it, but the server knows no parameter that is a list in brackets. Write `WHERE id = ANY(%s)` and pass a list; it arrives as an array. This is even better, since the text stays the same for three or three hundred numbers. An empty list works as well, and then nothing is found.",
          "The second: parameters only work in `SELECT`, `INSERT`, `UPDATE`, `DELETE` and a few others, not in `SET`, `NOTIFY` or `CREATE`. For settings there is a function, `SELECT set_config(%s, %s, true)`, and for `NOTIFY` there is `pg_notify`. The third: with values you can send only one statement per `execute`. And sometimes the server cannot guess a type, as in `%s IS NULL`. Then you help it with a cast: `%s::text IS NULL`."],
      c: ["warn","`IN %s` → `= ANY(%s)` with a list. Commands such as `SET` take no parameters."], bad: ["pg"], o: {"mem":{"l":"What no longer works","c":["ids = [1, 2, 3]","WHERE id = ANY(%s)","one parameter, an array"],"hl":[2]}},
      f: [["pg","mem","bad","WHERE id = ANY(%s)"]], note: "cur.execute(\"SELECT * FROM m WHERE id = ANY(%s)\", (ids,))", m: ["ids = [1, 2, 3]","WHERE id = ANY(%s)","one parameter, an array"],
      table: [["Old habit","With psycopg 3"],["`IN %s` with a tuple","`= ANY(%s)` with a list"],["`SET timezone TO %s`","`SELECT set_config('timezone', %s, false)`"],["`NOTIFY ch, %s`","`SELECT pg_notify('ch', %s)`"],["two statements with values","two `execute` calls"],["`%s IS NULL`","`%s::text IS NULL`"]] },
    { tag: "CONCEPT", n: "Types", h: "What becomes of list, dict and datetime?", 
      p: ["Most of it happens by itself. `numeric` arrives as `Decimal`, `timestamptz` as `datetime` with a time zone, `uuid` as `UUID`, `bytea` as `bytes`. A Python list becomes an array, and an array becomes a list. Time ranges have their own class `Range`. Take `timestamptz` for each moment, never `timestamp`, since otherwise the zone is lost. A `datetime` without a zone would be read in the time zone of the session, and that is a guess.",
          "A dict is refused: “cannot adapt type 'dict'”. psycopg does not want to guess whether you mean `json`, `jsonb` or `hstore`. So wrap it: `Jsonb({\"sensor\": \"T4\"})`. On the way back it is a dict without any help. For your own classes you register a dumper and a loader, for the whole program or only for one connection. Thus a money type or numpy numbers can be taught, at one place in the code."],
      c: ["key","Lists are arrays, dicts need `Jsonb(…)`, moments need `timestamptz`."], on: ["app"], o: {"mem":{"l":"Types","c":["Jsonb({\"sensor\": \"T4\"})","column jsonb","a dict again when reading"],"hl":[2]}},
      f: [["app","mem","good","column jsonb"]], note: "from psycopg.types.json import Jsonb", m: ["Jsonb({\"sensor\": \"T4\"})","column jsonb","a dict again when reading"] },
    { tag: "CONCEPT", n: "Row factories", h: "How do rows become objects?", 
      p: ["By default a row is a tuple. A row factory changes this, for the connection or for a single cursor. `dict_row` gives dictionaries. `class_row(Reading)` calls your dataclass with the columns as keyword arguments, so names have to match. `scalar_row` returns only the first column, ideal for `SELECT count(*)`. A type checker understands this: with `class_row(Reading)` it knows that `fetchone()` returns a `Reading` or None.",
          "Writing your own is easy as well. A factory is a function that gets the cursor, looks at its `description` once, and returns a second function that is called for each row. This division in two is the trick. The slow part, collecting names, happens once per query, and the quick part a million times. The same idea in `sqlite3` is a bit simpler: there the factory gets the cursor and the row, every time."],
      c: ["key","`row_factory=class_row(Reading)`: the names of the columns must match the fields."], on: ["app"], o: {"mem":{"l":"Row factories","c":["(7, 21.5) + names","class_row(Reading)","Reading(house=7, temp=21.5)"],"hl":[2]}},
      f: [["app","mem","good","class_row(Reading)"]], note: "conn.cursor(row_factory=class_row(Reading))", m: ["(7, 21.5) + names","class_row(Reading)","Reading(house=7, temp=21.5)"] },
    { tag: "PROBLEM", n: "Idle in transaction", h: "Why can’t the table be cleaned?", 
      p: ["A program reads the latest values and then waits an hour for the next job. `pg_stat_activity` shows its session as `idle in transaction`. psycopg keeps to PEP 249: the first statement opens a transaction, and a `SELECT` is a statement as well. As long as it is open, PostgreSQL has to keep old versions of rows for it. VACUUM cannot remove them, tables swell, and an `ALTER TABLE` waits for its lock and stops everybody behind it.",
          "There are two clean ways. Short work in a block, `with conn.transaction():`, or `with pool.connection()`, which ends the transaction at the end. Or `autocommit=True` for the connection, with a `conn.transaction()` block wherever several statements belong together. The second is a good choice for programs that mostly read. As an emergency brake the server has a setting, `idle_in_transaction_session_timeout`, that ends such sessions after a time."],
      c: ["warn","A single `SELECT` opens a transaction. Without a commit or rollback it stays open."], bad: ["pg"], o: {"mem":{"l":"Idle in transaction","c":["SELECT, then an hour of waiting","no commit","old row versions cannot be removed"],"hl":[2]}},
      f: [["pg","mem","bad","no commit"]], note: "psycopg.connect(dsn, autocommit=True)", m: ["SELECT, then an hour of waiting","no commit","old row versions cannot be removed"] },
    { tag: "CONCEPT", n: "COPY", h: "How do 2 million rows get in?", 
      p: ["`COPY m FROM STDIN` opens a stream into a table. In Python: `with cur.copy(\"COPY m (house, temp) FROM STDIN\") as copy:`, and inside `copy.write_row((7, 21.5))` for each row. The rows travel one behind the other in large packets, and nobody waits for an answer. The server parses no statement per row. That is often ten to fifty times quicker than single inserts. Our import of forty minutes shrinks to well under one.",
          "`write_row` takes a tuple, and psycopg does the formatting. Whoever builds the text himself must know the rules: a tab between the columns, `\\N` for NULL, and a backslash in front of tabs and line breaks within a text. A finished CSV file can be sent in blocks with `copy.write(data)` and `FORMAT csv`. COPY is all or nothing: one bad row ends all of it, with the number of the line in the message."],
      c: ["key","`cur.copy(...)` with `write_row`: one stream, no waiting per row, all or nothing."], on: ["copy"], o: {"mem":{"l":"COPY","c":["2,000,000 rows","one COPY","seconds instead of half an hour"],"hl":[2]}},
      f: [["copy","mem","good","one COPY"]], note: "with cur.copy(\"COPY m (house, temp) FROM STDIN\") as copy: …", m: ["2,000,000 rows","one COPY","seconds instead of half an hour"] },
    { tag: "SOLUTION", n: "Load, then merge", h: "COPY knows no ON CONFLICT. What now?", 
      p: ["COPY can only append. But the import file contains rows that are already there, and some with nonsense. So go in two steps. First `CREATE TEMP TABLE incoming (LIKE m) ON COMMIT DROP`, and load everything into it with COPY. This table has no indexes and no rules, so it is quick. Then one single SQL statement does the rest: `INSERT INTO m SELECT … FROM incoming WHERE temp BETWEEN -40 AND 80 ON CONFLICT (house, at) DO UPDATE SET …`.",
          "All of it stands in one transaction, so nobody sees half an import, and a second run gives the same result. The pattern is called a staging table, and you find it in nearly every data platform. If the source has the same key twice, use `SELECT DISTINCT ON (house, at)`, because one `ON CONFLICT DO UPDATE` must not touch a row twice. In the end you compare the numbers: read, taken over, rejected."],
      c: ["key","COPY into a temporary table, then one `INSERT … SELECT … ON CONFLICT`."], on: ["copy"], o: {"mem":{"l":"Load, then merge","c":["file with old and new rows","incoming → m","each key once, and repeatable"],"hl":[2]}},
      f: [["copy","mem","good","incoming → m"]], note: "INSERT INTO m SELECT * FROM incoming ON CONFLICT (house, at) DO UPDATE …", m: ["file with old and new rows","incoming → m","each key once, and repeatable"] },
    { tag: "CONCEPT", n: "Large results", h: "How do you export 100 million rows?", 
      p: ["A normal cursor fetches the whole result during `execute` and keeps it in the memory of your program. For the export that would be many gigabytes. A server-side cursor leaves the result with PostgreSQL: `with conn.cursor(name=\"export\") as cur:`. The name makes the difference. Now `for row in cur` fetches packs of `itersize` rows, 100 by default. With 100 million rows set it higher, 5,000 perhaps, or the network trips will cost more than the reading.",
          "Such a cursor lives only within a transaction, and during this time the export holds a snapshot of the data, with the consequences of the step “Idle in transaction”. So write quickly and compute later. For a pure export COPY is again the better way: `COPY (SELECT …) TO STDOUT` streams everything without a cursor, and `for data in copy` gives blocks that you write into a file at once, without making Python objects."],
      c: ["key","A name makes a server-side cursor. Then set `itersize`."], on: ["net"], o: {"mem":{"l":"Large results","c":["100,000,000 rows, itersize 5,000","named cursor","20,000 trips, 5,000 rows in memory"],"hl":[2]}},
      f: [["net","mem","good","named cursor"]], note: "with conn.cursor(name=\"export\") as cur: cur.itersize = 5000", m: ["100,000,000 rows, itersize 5,000","named cursor","20,000 trips, 5,000 rows in memory"] },
    { tag: "CONCEPT", n: "Pipeline", h: "Thirty queries, one wait?", 
      p: ["The page with the latest values sends thirty queries. The server needs 0.1 ms for each, the way there and back takes 2 ms. So of 63 ms, 60 are waiting. In pipeline mode the client does not wait for the answer: `with conn.pipeline():`, and inside the normal `execute` calls. They go out one after the other, the server works through them in order, and the answers come back in the same order. Thirty queries need about one trip.",
          "You read a result with `fetchone()` as usual, and then the client waits until exactly this answer is there. So send first, fetch later, or the gain is gone. If one statement fails, the server skips all following ones up to the next synchronisation point, and they raise `PipelineAborted`. `executemany` uses a pipeline by itself. But before you build one: often a single better query, with `ANY` or a join, replaces all thirty."],
      c: ["key","Send first, fetch later. The gain is the number of trips saved."], on: ["net"], o: {"mem":{"l":"Pipeline","c":["30 queries, 2 ms trip, 0.1 ms work","one after the other / pipeline","63 ms / 5 ms"],"hl":[2]}},
      f: [["net","mem","good","one after the other / pipeline"]], note: "with conn.pipeline(): cursors = [conn.execute(q, p) for q, p in jobs]", m: ["30 queries, 2 ms trip, 0.1 ms work","one after the other / pipeline","63 ms / 5 ms"] },
    { tag: "TRADE-OFF", n: "PgBouncer in between", h: "Why “prepared statement does not exist”?", 
      p: ["In front of many PostgreSQL servers stands PgBouncer, which shares a few server connections among many clients. In the mode “transaction” you get another connection for each transaction. But a prepared statement lives in one server connection. psycopg prepares it after the fifth run, and the sixth lands on another connection, where nobody knows the name. The error appears only under load and never on your laptop. That makes it so unpleasant.",
          "The old cure is `prepare_threshold=None`: never prepare. The new one: PgBouncer since 1.21 can follow prepared statements itself if `max_prepared_statements` is set, and psycopg works with it when it uses a libpq of version 17 or later. Everything that belongs to a session has the same problem: `SET`, `LISTEN`, temporary tables across transactions, and advisory locks that last for the session. So ask early what stands between you and the server."],
      c: ["warn","Behind PgBouncer in transaction mode, nothing may depend on the session."], on: ["net"], o: {"mem":{"l":"PgBouncer in between","c":["prepared on connection 1","the next transaction gets connection 2","statement does not exist"],"hl":[2]}},
      f: [["net","mem","good","the next transaction gets connection 2"]], note: "psycopg.connect(dsn, prepare_threshold=None)", m: ["prepared on connection 1","the next transaction gets connection 2","statement does not exist"] },
    { tag: "INTERVIEW", n: "Reading errors", h: "How do you know which rule was broken?", 
      p: ["“How do you turn a database error into a good answer?” Whoever searches in the text of the message has a problem as soon as the server speaks German. PostgreSQL gives every error a code of five characters, and psycopg makes a class of each: `psycopg.errors.UniqueViolation` is code 23505 and a child of `IntegrityError`. In `e.diag.constraint_name` stands the name of the broken rule, such as `account_email_key`. A small dictionary turns names into texts for the user.",
          "After an error in a transaction PostgreSQL refuses everything that follows: “current transaction is aborted, commands ignored until end of transaction block”. In the logs of a program this message often covers the real cause, which stands further up. If you want to go on after an expected error, you need a savepoint, that is an inner `with conn.transaction():`. For a mere “insert if new”, `ON CONFLICT DO NOTHING` is the simplest, for then there is no error at all."],
      c: ["key","Ask for class and `constraint_name`, never for the text of the message."], on: ["pg"], o: {"mem":{"l":"Reading errors","c":["23505, account_email_key","errors.UniqueViolation","“This email is taken”"],"hl":[2]}},
      f: [["pg","mem","good","errors.UniqueViolation"]], note: "except psycopg.errors.UniqueViolation as e: e.diag.constraint_name", m: ["23505, account_email_key","errors.UniqueViolation","“This email is taken”"] },
    { tag: "RECAP", n: "The greenhouse is quick", h: "What do we keep?", 
      p: ["The nursery changed three places. The import streams into a temporary table with COPY and merges with one statement: 25 seconds. The export runs as `COPY … TO STDOUT` directly into a file and needs hardly any memory. The page asks for all greenhouses in one query with `ANY`, and the few that remain run in a pipeline. The server was not changed, and nobody bought a larger one.",
          "The common idea: count the trips. Every call in Python can be a journey, and what the database can do on its own side it should do there. The rest are habits: `= ANY` instead of `IN`, `Jsonb` for dictionaries, `timestamptz` for moments, short transactions, and error classes instead of message texts. The next lesson shows the same with MySQL, where the driver behaves differently in important points."],
      c: ["key","Count the round trips. Then choose: one better query, a pipeline, or COPY."], on: ["pg"], o: {"mem":{"l":"The greenhouse is quick","c":["import, export, page","COPY, COPY TO, ANY + pipeline","no more waiting for the network"],"hl":[2]}},
      f: [["pg","mem","good","COPY, COPY TO, ANY + pipeline"]], note: "trips × travel time + work", m: ["import, export, page","COPY, COPY TO, ANY + pipeline","no more waiting for the network"],
      table: [["Job","Tool"],["a few rows","`execute` with `%s`"],["a few thousand rows","`executemany` (pipeline inside)"],["many rows into a table","`COPY … FROM STDIN`, `write_row`"],["large result, row by row","`conn.cursor(name=…)`, `itersize`"],["large result into a file","`COPY (SELECT …) TO STDOUT`"],["several independent queries","`conn.pipeline()`"]] },
  ],
  code: { title: 'PYTHON', name: "greenhouse.py", src: `import re
from dataclasses import dataclass

# 1. Server-side binding: what psycopg 3 makes of your text
def to_server(sql, params):
    numbers = iter(range(1, len(params) + 1))
    text = re.sub("%s|%%", lambda m: "%" if m[0] == "%%" else f"\${next(numbers)}", sql)
    return text, params

print(*to_server("SELECT temp FROM m WHERE house = %s AND note LIKE 'a%%' AND temp > %s", (7, 30)))

# 2. The text format of COPY: one line per row
def copy_line(row):
    special = str.maketrans({"\\\\": "\\\\\\\\", "\\t": "\\\\t", "\\n": "\\\\n", "\\r": "\\\\r"})
    return "\\t".join("\\\\N" if v is None else str(v).translate(special) for v in row) + "\\n"

print(repr(copy_line((7, 21.5, None, "dry\\tplant\\nwater!"))))

# 3. A row factory in two parts: names once, objects often
@dataclass
class Reading:
    house: int
    temp: float

class FakeCursor:
    description = [("house",), ("temp",)]

def class_row(cls):
    def once_per_query(cursor):
        names = [d[0] for d in cursor.description]
        return lambda values: cls(**dict(zip(names, values)))
    return once_per_query

make = class_row(Reading)(FakeCursor())
print([make(row) for row in [(7, 21.5), (8, 30.25)]])

# 4. Count the trips: 2 ms on the way, 0.1 ms of work
def one_by_one(n, trip=2.0, work=0.1):
    return n * (trip + work)

def pipeline(n, trip=2.0, work=0.1):
    return trip + n * work

print("30 queries:", round(one_by_one(30), 1), "ms or", round(pipeline(30), 1), "ms")

# 5. A named cursor: packs instead of everything
trips = 0
def server_cursor(rows, itersize):
    global trips
    source = iter(rows)
    while pack := [r for _, r in zip(range(itersize), source)]:
        trips += 1
        yield from pack

print("sum:", sum(server_cursor(range(10_000), 100)), "in", trips, "trips of 100")
trips = 0
sum(server_cursor(range(10_000), 5000))
print("and", trips, "trips of 5000")`, out: `SELECT temp FROM m WHERE house = $1 AND note LIKE 'a%' AND temp > $2 (7, 30)
'7\\t21.5\\t\\\\N\\tdry\\\\tplant\\\\nwater!\\n'
[Reading(house=7, temp=21.5), Reading(house=8, temp=30.25)]
30 queries: 63.0 ms or 5.0 ms
sum: 49995000 in 100 trips of 100
and 2 trips of 5000
` },
  codes: [{ title: 'PYTHON', name: "staging.py", src: `import sqlite3                              # the pattern “load, then merge”, here with SQLite

conn = sqlite3.connect(":memory:")
conn.execute("CREATE TABLE m (house INTEGER, at TEXT, temp REAL, PRIMARY KEY (house, at)) STRICT")
conn.execute("INSERT INTO m VALUES (7, '09:00', 20.0)")
conn.commit()

file = [(7, "09:00", 20.5), (7, "09:10", 21.0), (8, "09:00", 999.0), (8, "09:10", 18.5)]

def load(rows):
    with conn:
        conn.execute("CREATE TEMP TABLE IF NOT EXISTS incoming (house, at, temp)")
        conn.execute("DELETE FROM incoming")
        conn.executemany("INSERT INTO incoming VALUES (?, ?, ?)", rows)     # psycopg: COPY
        merged = conn.execute("""INSERT INTO m SELECT * FROM incoming WHERE temp BETWEEN -40 AND 80
            ON CONFLICT (house, at) DO UPDATE SET temp = excluded.temp""").rowcount
    return len(rows), merged

print("read, taken over:", load(file))
print("a second run:", load(file))
print(conn.execute("SELECT * FROM m ORDER BY house, at").fetchall())`, out: `read, taken over: (4, 3)
a second run: (4, 3)
[(7, '09:00', 20.5), (7, '09:10', 21.0), (8, '09:10', 18.5)]
` }, { title: 'PYTHON', name: "real_calls.py", norun: true, src: `import psycopg
from psycopg.rows import class_row, scalar_row
from psycopg.types.json import Jsonb

with psycopg.connect("dbname=nursery") as conn:
    with conn.cursor(row_factory=class_row(Reading)) as cur:
        cur.execute("SELECT house, temp FROM m WHERE house = ANY(%s)", ([7, 8],))
        for reading in cur:
            print(reading.temp)

    conn.execute("INSERT INTO sensor (house, info) VALUES (%s, %s)", (7, Jsonb({"model": "T4"})))

    with conn.cursor() as cur:                                       # load
        cur.execute("CREATE TEMP TABLE incoming (LIKE m) ON COMMIT DROP")
        with cur.copy("COPY incoming (house, at, temp) FROM STDIN") as copy:
            for row in rows:
                copy.write_row(row)

    with conn.cursor() as cur, open("m.csv", "wb") as f:             # export
        with cur.copy("COPY (SELECT * FROM m) TO STDOUT (FORMAT csv, HEADER)") as copy:
            for data in copy:
                f.write(data)

    with conn.pipeline():                                            # send first, fetch later
        cursors = [conn.execute("SELECT max(temp) FROM m WHERE house = %s", (h,)) for h in range(20)]
        highest = [c.fetchone()[0] for c in cursors]` }],
  quiz: [["What replaces `WHERE id IN %s` in psycopg 3?",["`WHERE id IN (%s)` with a tuple","`WHERE id = ANY(%s)` with a list","An f-string"],1,"The list arrives as an array, one parameter for any length."],["What makes a cursor a server-side cursor?",["The parameter `name`","`fetchmany` instead of `fetchall`","`autocommit=True`"],0,"`conn.cursor(name=\"export\")`. Without a name the whole result arrives during `execute`."],["30 queries take 2 ms on the way each and 0.1 ms of work. How long in a pipeline?",["About 63 ms","About 5 ms","About 0.1 ms"],1,"One trip of 2 ms plus 30 × 0.1 ms of work."]],
  cheat: ["`pip install \"psycopg[binary,pool]\"`; psycopg2 only for old code.","`%s` → `$1`: text and values travel separately.","`= ANY(%s)` with a list; `Jsonb(d)` for dicts; `timestamptz` for moments.","`row_factory=class_row(Cls)`, `dict_row`, `scalar_row`.","`with cur.copy(\"COPY t (a, b) FROM STDIN\") as c: c.write_row(row)`.","Merge: COPY into a temp table, `INSERT … SELECT … ON CONFLICT`.","`conn.cursor(name=\"x\")` + `itersize` for large results; `conn.pipeline()` against waiting.","Errors: `errors.UniqueViolation`, `e.diag.constraint_name`; a SELECT opens a transaction."],
}),
/* == end postgres-psycopg == */
/* == mysql-python == */
'mysql-python': lesson({
  min: 30,
  learn: ["Choose between mysqlclient, PyMySQL and MySQL Connector","Store every character with utf8mb4 and pick a collation","Tell buffered and unbuffered cursors apart","Handle “MySQL server has gone away” without losing work","Explain why a long-running program sees old rows","Read rowcount and lastrowid as MySQL means them"],
  met: ["Input", "Operation", "Result"],
  boxes: [["app","Your program","code","booking.py"],["drv","Driver","tool","PyMySQL, mysqlclient"],["net","Connection","globe","sleeps, breaks"],["db","MySQL","db","InnoDB tables"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The hotel", h: "Why does the old booking program lose guests?", 
      p: ["A hotel has kept its bookings in MySQL for fifteen years. Now you look after the Python program. Four complaints lie on the desk. A guest whose name contains an emoji cannot be saved. Every morning the first booking fails. A program that shows new bookings on a screen shows none until it is restarted. And René was told that his account exists already, although only Rene has one.",
          "None of it is a bug of MySQL. It is the way MySQL works, and whoever comes from SQLite or PostgreSQL does not expect it. The Python side is the DB-API that you know: `connect`, `cursor`, `execute`, `%s`. Only the behaviour behind it differs. This lesson takes the complaints one after the other. No MySQL server runs here, so our programs rebuild each effect in plain Python, and the last tab shows the real calls."],
      c: ["key","The calls are the same as everywhere. Characters, cursors, connections and snapshots are different."], on: ["app"], o: {"mem":{"l":"The hotel","c":["emoji, morning, screen, René","four complaints","four properties of MySQL"],"hl":[2]}},
      f: [["app","mem","good","four complaints"]], note: "import pymysql   # connect, cursor, execute, commit", m: ["emoji, morning, screen, René","four complaints","four properties of MySQL"] },
    { tag: "CONCEPT", n: "Three drivers", h: "Which driver do you take?", 
      p: ["`mysqlclient` is a wrapper around the C library of MySQL. You import it as `MySQLdb`, it is quick, and Django recommends it. For installing it you often need a compiler and the header files, for example in a slim container. `PyMySQL` is written in pure Python, needs nothing else, and has nearly the same interface. With many rows it is several times slower, because each value is taken apart in Python. For normal web pages you hardly notice.",
          "The third is `mysql-connector-python` by Oracle itself. It is official and has some habits of its own, which we will meet with cursors. For asyncio there are `aiomysql` and `asyncmy`. All of them also talk to MariaDB, which began as a copy of MySQL and has since gone its own ways, for example with `INSERT … RETURNING`, which MySQL does not have. Under SQLAlchemy the choice is a word in the URL: `mysql+pymysql://`."],
      c: ["key","`mysqlclient` for speed, `PyMySQL` for a simple installation. The code is nearly the same."], on: ["drv"], o: {"mem":{"l":"Three drivers","c":["mysql+mysqldb / mysql+pymysql","SQLAlchemy URL","another driver, same program"],"hl":[2]}},
      f: [["drv","mem","good","SQLAlchemy URL"]], note: "pip install pymysql", m: ["mysql+mysqldb / mysql+pymysql","SQLAlchemy URL","another driver, same program"],
      table: [["Driver","Import","Character"],["`mysqlclient`","`MySQLdb`","C, quick, needs a compiler"],["`PyMySQL`","`pymysql`","pure Python, simple"],["`mysql-connector-python`","`mysql.connector`","by Oracle, unbuffered by default"],["`asyncmy`, `aiomysql`","same name","for asyncio"]] },
    { tag: "PROBLEM", n: "utf8 is not UTF-8", h: "Why can’t the emoji be saved?", 
      p: ["UTF-8 needs one to four bytes for a character: `a` one, `é` two, `€` three, `😀` four. When MySQL introduced its character set `utf8`, it allowed only three bytes. Emojis, some Chinese names and mathematical letters do not fit. In strict mode you get “Incorrect string value: '\\xF0\\x9F\\x98\\x80'”. In the old loose mode the text is cut off at this place, without an error, and the rest is lost.",
          "The real UTF-8 is called `utf8mb4`, “at most 4 bytes”. It has been the default since MySQL 8.0, but tables keep what they were made with. Three places must agree: the column, the connection with `charset=\"utf8mb4\"`, and the source of the text. To change a table you use `ALTER TABLE guest CONVERT TO CHARACTER SET utf8mb4`, which rewrites the whole table. Plan time for that. An index over a long column can become too large in very old formats."],
      c: ["warn","In MySQL `utf8` means three bytes at most. Always use `utf8mb4`, in the table and in the connection."], bad: ["db"], o: {"mem":{"l":"utf8 is not UTF-8","c":["\"😀\"","utf8 / utf8mb4","error or cut text / saved"],"hl":[2]}},
      f: [["db","mem","bad","utf8 / utf8mb4"]], note: "pymysql.connect(host=\"db\", charset=\"utf8mb4\")", m: ["\"😀\"","utf8 / utf8mb4","error or cut text / saved"] },
    { tag: "THEORY", n: "Equal names", h: "Why is René the same as Rene?", 
      p: ["How texts are compared and sorted is decided by a collation. The usual one is `utf8mb4_0900_ai_ci`. The ending says it all: `ai` means accent insensitive, `ci` case insensitive. So `'René' = 'rene'` is true, for `WHERE`, for `GROUP BY`, and for a `UNIQUE` index as well. PostgreSQL and SQLite compare byte by byte, unless you say otherwise. The same Python program therefore finds different rows, depending on the database.",
          "For names in a search box that is pleasant. For codes, tokens or user names it is a trap: `ABC` and `abc` are then the same voucher. Give such columns another collation: `utf8mb4_0900_as_cs`, or `utf8mb4_bin`, which compares the characters exactly. And note the consequence for Python. `if name in names_from_db` compares exactly, while the database did not. A check in Python before the insert therefore does not replace the rule in the database."],
      c: ["key","`ai_ci`: accents and case do not count, not even for `UNIQUE`. For codes use `_bin` or `_as_cs`."], on: ["db"], o: {"mem":{"l":"Equal names","c":["'René' = 'rene'","utf8mb4_0900_ai_ci / _bin","true / false"],"hl":[2]}},
      f: [["db","mem","good","utf8mb4_0900_ai_ci / _bin"]], note: "code VARCHAR(20) COLLATE utf8mb4_bin UNIQUE", m: ["'René' = 'rene'","utf8mb4_0900_ai_ci / _bin","true / false"] },
    { tag: "CONCEPT", n: "Where the values go", h: "Is %s safe in PyMySQL?", 
      p: ["Yes, but it works differently from psycopg 3. PyMySQL and mysqlclient put the values into the text in your program. For each type they know how to write it: numbers as they are, texts in quotes with the special characters escaped, dates as `'2026-12-26'`. The server receives one finished statement. It is safe, as the driver does this carefully and knows the character set of the connection. That is one more reason to pass `charset`, and never to change it later by `SET NAMES`.",
          "What follows from it? `IN %s` with a tuple works here, since text is built. A percent sign in your SQL has to be doubled as soon as there are values. Prepared statements on the server are not used; only MySQL Connector offers them with `cursor(prepared=True)`. And `cursor.mogrify(sql, values)` of PyMySQL shows the finished text, which helps a lot when you look for a mistake. Do not use its result to build further SQL."],
      c: ["key","The driver builds the finished text, carefully. You still use `%s` and never quotes of your own."], on: ["drv"], o: {"mem":{"l":"Where the values go","c":["\"O'Brien\"","driver escapes","'O\\'Brien' in the text"],"hl":[2]}},
      f: [["drv","mem","good","driver escapes"]], note: "cur.mogrify(\"SELECT %s\", (\"O'Brien\",))", m: ["\"O'Brien\"","driver escapes","'O\\'Brien' in the text"] },
    { tag: "CONCEPT", n: "Two kinds of cursors", h: "Where do the rows wait?", 
      p: ["With PyMySQL and mysqlclient the normal cursor is buffered: `execute` fetches all rows into your memory. That is simple, `len` and `rowcount` are known, and the connection is free at once. With ten million rows the memory is full. For this there is the unbuffered cursor, `SSCursor`, or `SSDictCursor` for dictionaries. It fetches rows only when you ask, and the rest waits on the way, in the server and in the buffers of the network.",
          "MySQL Connector does it the other way round. Its normal cursor is unbuffered, and `cursor(buffered=True)` fetches everything. This is the reason for its most famous message: “Unread result found”. You have read one row with `fetchone()`, one more is still waiting, and now you want to execute something else. The connection cannot carry two things at once. Read the rest, close the cursor, or use a buffered one."],
      c: ["warn","PyMySQL buffers by default, MySQL Connector does not. The same code can therefore fail there."], on: ["drv"], o: {"mem":{"l":"Two kinds of cursors","c":["fetchone(), then a second execute","unbuffered","“Unread result found”"],"hl":[2]}},
      f: [["drv","mem","good","unbuffered"]], note: "conn.cursor(pymysql.cursors.SSCursor)", m: ["fetchone(), then a second execute","unbuffered","“Unread result found”"] },
    { tag: "CASE", n: "The export", h: "What are the rules for an unbuffered cursor?", 
      p: ["The hotel exports eight million old bookings with `SSCursor`. The first try breaks off after some minutes: “Lost connection to MySQL server during query”. What happened? For each row the program called a web service. Meanwhile the server wanted to send, and nobody fetched. After `net_write_timeout`, 60 seconds by default, it gives up and closes the connection. With an unbuffered cursor you therefore have to read quickly.",
          "Three rules follow. Read without slow work in between, for example first into a file. Do not use this connection for anything else until the last row has been read; whoever wants to write at the same time opens a second one. And do not break off in the middle, for closing the cursor reads all the remaining rows. A good alternative without all this is reading in packs by key: `WHERE id > %s ORDER BY id LIMIT 5000`, again and again."],
      c: ["key","Unbuffered: read quickly, read to the end, nothing else on this connection. Or packs by key."], on: ["net"], o: {"mem":{"l":"The export","c":["SSCursor, 100 ms per row","the server waits 60 s to send","connection lost"],"hl":[2]}},
      f: [["net","mem","good","the server waits 60 s to send"]], note: "WHERE id > %s ORDER BY id LIMIT 5000", m: ["SSCursor, 100 ms per row","the server waits 60 s to send","connection lost"] },
    { tag: "PROBLEM", n: "The first booking", h: "What does “server has gone away” mean?", 
      p: ["At night nobody books anything. MySQL closes connections that were silent for `wait_timeout` seconds, by default 28,800, so eight hours. It does not tell the program. In the morning the program sends its `INSERT` through a dead connection and gets error 2006, “MySQL server has gone away”, or 2013, “Lost connection”. The second guest is lucky, because by then the program has opened a new one. Firewalls and cloud networks cut silent connections too, often after a few minutes.",
          "The same message has a second reason that has nothing to do with time: a statement larger than `max_allowed_packet`, 64 MB on newer servers. An image in a BLOB or a huge `INSERT` is enough. The server closes the connection, and the program believes it was a timeout. So look first whether it happens after silence or with large data. Raising `wait_timeout` to a week is no solution, since it only hides connections that nobody closes."],
      c: ["warn","2006 and 2013: the connection is dead. After silence it was the timeout, with large data the packet size."], bad: ["net"], o: {"mem":{"l":"The first booking","c":["8 hours of silence","wait_timeout = 28800","error 2006 for the first query"],"hl":[2]}},
      f: [["net","mem","bad","wait_timeout = 28800"]], note: "SHOW VARIABLES LIKE 'wait_timeout'", m: ["8 hours of silence","wait_timeout = 28800","error 2006 for the first query"] },
    { tag: "SOLUTION", n: "Connect again", h: "When may you connect again by yourself?", 
      p: ["“Catch 2006, connect, repeat” sounds good and is dangerous. Imagine a transaction: the room is reserved, then the connection breaks, and the program connects again in silence and writes the invoice. The server has rolled back the reservation long ago, for it belonged to the old connection. What remains is an invoice without a room. That is why mysqlclient has removed its automatic reconnect, and `conn.ping(reconnect=True)` in PyMySQL belongs only between two transactions.",
          "The right place for the test is the moment when a connection is borrowed from the pool. SQLAlchemy does this with `pool_pre_ping=True`, a tiny ping before each use, and with `pool_recycle=1800` no connection gets older than half an hour. If the line breaks in the middle, you repeat the whole transaction from the beginning, never only the last statement. And you need to know whether a second run does harm, because the `commit` itself may have arrived although the answer was lost."],
      c: ["key","Test a connection when you borrow it, never in the middle of a transaction. Repeat only whole transactions."], on: ["net"], o: {"mem":{"l":"Connect again","c":["reserve, line breaks, silent reconnect, invoice","first half rolled back","half a booking"],"hl":[2]}},
      f: [["net","mem","good","first half rolled back"]], note: "create_engine(url, pool_pre_ping=True, pool_recycle=1800)", m: ["reserve, line breaks, silent reconnect, invoice","first half rolled back","half a booking"] },
    { tag: "THEORY", n: "The frozen screen", h: "Why does the program see no new bookings?", 
      p: ["The program for the screen asks every ten seconds: `SELECT * FROM booking WHERE id > %s`. It never sees a new row. When it is restarted, all are there. The reason consists of two halves. The drivers switch autocommit off, as PEP 249 wants, so the first `SELECT` opens a transaction. And InnoDB works with `REPEATABLE READ`: the first read takes a snapshot, and all further reads in the same transaction show exactly this state.",
          "In PostgreSQL the default is `READ COMMITTED`, where each statement sees the newest state, so the same loop works there. For MySQL there are three ways: a `commit()` after each round, `autocommit=True` when connecting, or `READ COMMITTED` for the session. For programs that only watch, autocommit is the simplest. A very old snapshot also harms the server, because InnoDB has to keep all old versions that it might still need."],
      c: ["warn","Autocommit off + REPEATABLE READ: a loop of SELECTs always sees the state of the first one."], on: ["db"], o: {"mem":{"l":"The frozen screen","c":["SELECT at 9:00, new booking 9:05, SELECT 9:10","same transaction","the state of 9:00"],"hl":[2]}},
      f: [["db","mem","good","same transaction"]], note: "pymysql.connect(..., autocommit=True)", m: ["SELECT at 9:00, new booking 9:05, SELECT 9:10","same transaction","the state of 9:00"] },
    { tag: "CONCEPT", n: "Counting differently", h: "What does rowcount say in MySQL?", 
      p: ["`UPDATE guest SET town = 'Rome' WHERE id = 7`, and `rowcount` is 0. Does guest 7 not exist? Perhaps he does, but already lives in Rome. MySQL counts rows that were really changed, while other databases count rows that were found. Whoever builds a “not found” on it will report a false 404. With the flag `CLIENT.FOUND_ROWS` MySQL counts like the others; Django and SQLAlchemy set it, your own `connect` does not.",
          "There are two further surprises. An upsert, `INSERT … ON DUPLICATE KEY UPDATE`, answers with 1 for a new row, 2 for a changed one, and 0 if nothing was different. And `lastrowid` after an `INSERT` with many rows is the id of the first row, not of the last. MySQL has no `RETURNING`. For the ids of many rows you therefore need a key that you know yourself, such as a UUID or the booking number, and a `SELECT` afterwards."],
      c: ["key","MySQL counts changed rows, not found ones. `CLIENT.FOUND_ROWS` makes it count like the others."], on: ["db"], o: {"mem":{"l":"Counting differently","c":["SET town = 'Rome', is Rome already","rowcount","0, although the guest exists"],"hl":[2]}},
      f: [["db","mem","good","rowcount"]], note: "client_flag=pymysql.constants.CLIENT.FOUND_ROWS", m: ["SET town = 'Rome', is Rome already","rowcount","0, although the guest exists"] },
    { tag: "CONCEPT", n: "Many rows and types", h: "What should you know about bulk inserts and types?", 
      p: ["`executemany` is quick here if the driver can recognise the form `INSERT INTO t (a, b) VALUES (%s, %s)`. It then joins many rows into one long statement. If the values stand in another form, it falls back to a loop with one trip per row, without telling you. Give the statement its simple form and measure. For millions of rows there is `LOAD DATA LOCAL INFILE`, which has to be allowed on both sides, because it reads files of the client.",
          "Some types come back differently from how they went in. `BOOLEAN` is a `TINYINT(1)`, so `True` returns as `1`. `DATETIME` has no time zone: agree on UTC and add the zone in Python. Without `DATETIME(6)` fractions of a second are rounded, and 23:59:59.7 becomes the next day. JSON arrives as text. And each `CREATE` or `ALTER` commits by itself, so a half-failed migration cannot be rolled back."],
      c: ["warn","`ALTER TABLE` commits your open transaction. One change per migration, please."], on: ["drv"], o: {"mem":{"l":"Many rows and types","c":["True, 23:59:59.7","TINYINT(1), DATETIME","1, 00:00:00 of the next day"],"hl":[2]}},
      f: [["drv","mem","good","TINYINT(1), DATETIME"]], note: "at DATETIME(6), paid BOOLEAN   -- TINYINT(1)", m: ["True, 23:59:59.7","TINYINT(1), DATETIME","1, 00:00:00 of the next day"] },
    { tag: "INTERVIEW", n: "MySQL or PostgreSQL", h: "What would you say about the differences?", 
      p: ["“You know PostgreSQL. What do you watch for in our MySQL project?” A strong answer names behaviour, not taste. The default isolation is `REPEATABLE READ`, with locks on gaps between rows, so deadlocks occur in places where you do not expect them: error 1213, and then you repeat the transaction. A lock that lasts too long gives 1205, and there by default only the statement is taken back, not the transaction. So roll back yourself.",
          "Then: text comparison without case and accents, `utf8mb4`, counting changed rows, no `RETURNING`, DDL that commits. Names of tables depend on upper and lower case on Linux but not on Windows. Say too what is good: replication is simple and tested, reading by primary key is very quick because InnoDB stores the rows in its order, and the knowledge is everywhere. Then ask for the version, since 5.7 and 8.4 are nearly two products."],
      c: ["key","Name isolation, locks, collation, row counts, DDL. And ask which version is running."], on: ["db"], o: {"mem":{"l":"MySQL or PostgreSQL","c":["1213 deadlock / 1205 lock timeout","whole transaction / statement rolled back","repeat / roll back yourself"],"hl":[2]}},
      f: [["db","mem","good","whole transaction / statement rolled back"]], note: "except pymysql.err.OperationalError as e: code = e.args[0]", m: ["1213 deadlock / 1205 lock timeout","whole transaction / statement rolled back","repeat / roll back yourself"] },
    { tag: "RECAP", n: "Four answers", h: "What do we keep?", 
      p: ["The hotel is quiet again. The tables were converted to `utf8mb4`, and the connection says so as well. The pool checks a connection before it is used and renews it after half an hour. The program for the screen runs with autocommit. The user name got the collation `utf8mb4_bin`, while the search for guests stays tolerant, for that is what reception wants. Each repair was one line, and finding it was the work.",
          "Collect these lines in one function that opens connections or creates the engine, as with SQLite. Then nobody has to remember them. If you see a strange effect with MySQL, ask in this order: which character set and collation, which kind of cursor, how old is the connection, and since when has this transaction been open? The next lesson looks at the place where most of these connections live, the pool."],
      c: ["key","One place that opens connections: charset, autocommit or commit, FOUND_ROWS, a pool with a check."], on: ["app"], o: {"mem":{"l":"Four answers","c":["charset, autocommit, flags, pool","one function","four complaints solved"],"hl":[2]}},
      f: [["app","mem","good","one function"]], note: "conn = connect()   # your own function, everywhere", m: ["charset, autocommit, flags, pool","one function","four complaints solved"],
      table: [["Complaint","Reason","Line"],["emoji not saved","`utf8` has 3 bytes","`utf8mb4`"],["first booking fails","`wait_timeout`","`pool_pre_ping`, `pool_recycle`"],["screen is frozen","snapshot of the first SELECT","`autocommit=True`"],["René = Rene","collation `ai_ci`","`COLLATE utf8mb4_bin`"],["rowcount 0","counts changes","`CLIENT.FOUND_ROWS`"]] },
  ],
  code: { title: 'PYTHON', name: "hotel.py", src: `import unicodedata

# 1. How many bytes does a character need?
for ch in "aé€😀":
    n = len(ch.encode("utf-8"))
    print(ch, n, "fits into utf8" if n <= 3 else "needs utf8mb4", end="; ")
print()

# 2. The collation ai_ci: accents and case do not count
def ai_ci(text):
    letters = unicodedata.normalize("NFD", text)
    return "".join(c for c in letters if not unicodedata.combining(c)).casefold()

print("René" == "rene", ai_ci("René") == ai_ci("rene"))

# 3. A connection that carries one unbuffered result at a time
class Connection:
    def __init__(self):
        self.waiting = 0
    def execute(self, rows, buffered):
        if self.waiting:
            raise RuntimeError("Unread result found")
        self.waiting = 0 if buffered else len(rows)
        return iter(rows)
    def fetch(self, result):
        self.waiting = max(0, self.waiting - 1)
        return next(result, None)

for buffered in (True, False):
    conn = Connection()
    first = conn.execute([1, 2, 3], buffered)
    conn.fetch(first)
    try:
        conn.execute(["x"], buffered)
        print("buffered:", buffered, "-> ok")
    except RuntimeError as e:
        print("buffered:", buffered, "->", e)

# 4. The snapshot of the first SELECT
class Table:
    def __init__(self):
        self.rows, self.snapshot = ["Ann"], None
    def select(self):
        if self.snapshot is None:
            self.snapshot = list(self.rows)         # REPEATABLE READ
        return self.snapshot
    def commit(self):
        self.snapshot = None

t = Table()
print(t.select(), end=" ")
t.rows.append("Bob")                                # somebody else books
print(t.select(), end=" ")
t.commit()
print(t.select())

# 5. What MySQL counts
def update(rows, id, town, found_rows=False):
    hit = [r for r in rows if r["id"] == id]
    changed = [r for r in hit if r["town"] != town]
    for r in hit:
        r["town"] = town
    return len(hit if found_rows else changed)

guests = [{"id": 7, "town": "Rome"}]
print("rowcount:", update(guests, 7, "Rome"), "with FOUND_ROWS:", update(guests, 7, "Rome", True))`, out: `a 1 fits into utf8; é 2 fits into utf8; € 3 fits into utf8; 😀 4 needs utf8mb4; 
False True
buffered: True -> ok
buffered: False -> Unread result found
['Ann'] ['Ann'] ['Ann', 'Bob']
rowcount: 0 with FOUND_ROWS: 1
` },
  codes: [{ title: 'PYTHON', name: "reconnect.py", src: `class Gone(Exception):
    pass

class Server:                                        # forgets silent connections and their open work
    def __init__(self, wait_timeout=28800):
        self.now, self.wait_timeout, self.stored = 0, wait_timeout, []

class Connection:
    def __init__(self, server):
        self.server, self.last, self.open = server, server.now, []
    def execute(self, what):
        if self.server.now - self.last > self.server.wait_timeout:
            raise Gone(2006, "MySQL server has gone away")
        self.last = self.server.now
        self.open.append(what)
    def commit(self):
        self.server.stored += self.open
        self.open = []

def booking(connect, conn, hours, reconnect):
    for step in ("reserve room", "write invoice"):
        try:
            conn.execute(step)
        except Gone as e:
            print("  error", e.args[0], "at:", step)
            conn = connect()
            if reconnect == "whole transaction":
                return booking(connect, conn, 0, reconnect)
            conn.execute(step)                        # goes on as if nothing had happened
        conn.server.now += hours * 3600
    conn.commit()

for way in ("silent", "whole transaction"):
    server = Server()
    connect = lambda: Connection(server)
    print(way)
    booking(connect, connect(), 9, way)               # nine hours between the two steps
    print("  stored:", server.stored)`, out: `silent
  error 2006 at: write invoice
  stored: ['write invoice']
whole transaction
  error 2006 at: write invoice
  stored: ['reserve room', 'write invoice']
` }, { title: 'PYTHON', name: "real_calls.py", norun: true, src: `import pymysql
from pymysql.constants import CLIENT

def connect():
    return pymysql.connect(
        host="db", user="hotel", password=read_secret(), database="hotel",
        charset="utf8mb4", autocommit=False, connect_timeout=5, read_timeout=30,
        client_flag=CLIENT.FOUND_ROWS, cursorclass=pymysql.cursors.DictCursor)

with connect() as conn:                               # closes at the end, does NOT commit
    with conn.cursor() as cur:
        cur.execute("INSERT INTO guest (name, town) VALUES (%s, %s)", ("René 😀", "Rome"))
        print(cur.lastrowid)
        cur.execute("""INSERT INTO visit (guest_id, n) VALUES (%s, 1)
                       ON DUPLICATE KEY UPDATE n = n + 1""", (7,))
        print(cur.rowcount)                           # 1 new, 2 changed
    conn.commit()

    last = 0
    while True:                                       # packs by key instead of SSCursor
        with conn.cursor() as cur:
            cur.execute("SELECT * FROM booking WHERE id > %s ORDER BY id LIMIT 5000", (last,))
            pack = cur.fetchall()
        if not pack:
            break
        last = pack[-1]["id"]` }],
  quiz: [["Which character set stores every Unicode character in MySQL?",["`utf8`","`utf8mb4`","`latin1`"],1,"`utf8` ends at three bytes, an emoji needs four."],["A loop of SELECTs with PyMySQL never sees new rows. Why?",["The rows are cached in the cursor","The first SELECT opened a transaction with a fixed snapshot","MySQL needs FLUSH first"],1,"Autocommit is off and the level is REPEATABLE READ. A commit per round or autocommit helps."],["`UPDATE … SET town = 'Rome' WHERE id = 7` returns rowcount 0. What do you know?",["There is no guest 7","Nothing was changed; perhaps he already lives in Rome","The connection is dead"],1,"MySQL counts changed rows. With `CLIENT.FOUND_ROWS` it counts found ones."]],
  cheat: ["Drivers: `mysqlclient` (C, `MySQLdb`), `PyMySQL` (pure Python), `mysql-connector-python`.","`utf8mb4` for tables and connection; `utf8` stops at three bytes.","Collation `ai_ci`: René = rene, also for UNIQUE; codes: `utf8mb4_bin`.","PyMySQL buffers everything; `SSCursor` streams: read quickly and to the end.","2006 and 2013: dead connection → `pool_pre_ping=True`, `pool_recycle=1800`.","Reconnect only between transactions; repeat whole transactions.","Loop of SELECTs: commit each round or `autocommit=True`.","rowcount = changed rows; upsert: 1 new, 2 changed; DDL commits."],
}),
/* == end mysql-python == */
/* == connection-pools == */
'connection-pools': lesson({
  min: 30,
  learn: ["Say what opening a connection costs and what a pool saves","Calculate a pool size with Little’s law","Add up connections over workers, servers and jobs","Find the reason for an exhausted pool","Keep dead and dirty connections out","Say what PgBouncer adds and what it forbids"],
  met: ["Input", "Operation", "Result"],
  boxes: [["req","Requests","user","threads or tasks"],["pool","Pool","layers","lends connections"],["db","Database","db","max_connections"],["bounce","PgBouncer","gear","a pool for all"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Ten o’clock", h: "Why does the ticket office fall over when the sale begins?", 
      p: ["A concert hall sells its tickets online. At ten the sale begins, and at two seconds past ten the page is dead. The log shows “FATAL: sorry, too many clients already”, and later “QueuePool limit of size 5 overflow 10 reached, connection timed out”. The team raises the pool to 50. The next sale fails even earlier. What went wrong? The database had a normal load, only 20 percent. What was scarce were the connections.",
          "A connection pool seems to be a detail of the configuration. But it is the narrowest place between a web program with hundreds of requests and a database that likes to do some dozen things at the same time. This lesson answers four questions: how large should a pool be, how many are there really, why does it get empty, and what comes back out of it? With a small calculation you will predict what happens at ten o’clock."],
      c: ["key","A pool does two jobs: it saves the opening, and it limits how many work at the same time."], on: ["req"], o: {"mem":{"l":"Ten o’clock","c":["300 requests, 15 connections","the rest waits","after 30 s: an error"],"hl":[2]}},
      f: [["req","mem","good","the rest waits"]], note: "create_engine(url, pool_size=5, max_overflow=10)   # the defaults of SQLAlchemy", m: ["300 requests, 15 connections","the rest waits","after 30 s: an error"] },
    { tag: "THEORY", n: "The price of opening", h: "What does a new connection cost?", 
      p: ["Look at PostgreSQL. First a TCP connection, one trip there and back. Then TLS, one or two trips and some computing. Then the login, again two trips, with a password check that is slow on purpose. Then the server starts a process of its own for you, which takes a few megabytes. In the same data centre all this lasts perhaps 5 to 30 milliseconds, and across regions a multiple of it. The query afterwards needs one millisecond.",
          "So a program that opens a connection for each request spends most of its time saying hello. MySQL is a bit quicker here because it uses threads. SQLite needs no pool for this reason, since opening is a function call. But in the second task of a pool, limiting, time does not matter at all: a server with 8 cores does not get quicker if 400 processes want to calculate at the same time. It gets slower."],
      c: ["key","Opening costs trips, a password check and a process on the server. The query is often the smaller part."], on: ["db"], o: {"mem":{"l":"The price of opening","c":["TCP + TLS + login + process, 1 ms query","per request","20 ms instead of 1 ms"],"hl":[2]}},
      f: [["db","mem","good","per request"]], note: "5 trips × 2 ms + start of the process", m: ["TCP + TLS + login + process, 1 ms query","per request","20 ms instead of 1 ms"] },
    { tag: "CONCEPT", n: "Lend and return", h: "How does a pool work?", 
      p: ["A pool is a box of open connections with a lock. `with pool.connection() as conn:` takes one out, and at the end of the block it goes back. It is not closed. If the box is empty and the limit has not been reached, the pool opens a new one. If the limit has been reached, the caller waits until somebody returns one, and after the time limit there is an error. That is all, and you can write it with a queue in thirty lines.",
          "Look at how long a connection is away. It is not the time of the query but the time of the block. If you calculate, call a payment service or render a page inside the block, the connection is taken and does nothing. So take it late, give it back early. With an ORM you have to look closely: a SQLAlchemy session takes a connection at the first query and keeps it until `commit`, `rollback` or `close`."],
      c: ["key","What counts is not the time of the query but the time until the connection comes back."], on: ["pool"], o: {"mem":{"l":"Lend and return","c":["query 5 ms, payment service 400 ms, one block","taken for 405 ms","80 times too long"],"hl":[2]}},
      f: [["pool","mem","good","taken for 405 ms"]], note: "with pool.connection() as conn: conn.execute(...)", m: ["query 5 ms, payment service 400 ms, one block","taken for 405 ms","80 times too long"] },
    { tag: "CONCEPT", n: "The numbers in the call", h: "What do min_size, max_size and max_overflow mean?", 
      p: ["Two families, two ways of counting. In `psycopg_pool` you say `min_size=4, max_size=10`: four are always ready, up to ten are opened under load, and those not needed go away again after `max_idle` seconds. In SQLAlchemy you say `pool_size=5, max_overflow=10`. Five are kept, but only opened when needed. Ten more may be added, and each of these is closed as soon as it is returned. The upper limit is therefore the sum, 15.",
          "A large overflow looks generous, but under steady load it opens and closes connections all the time, exactly what the pool should prevent. So rather choose a suitable `pool_size` and a small overflow for peaks. psycopg opens its connections in the background, in threads of its own, so the pool must be opened and closed: `with ConnectionPool(...) as pool:`, or `open()` at the start of the program. Set the maximum on purpose. Defaults know neither your server nor your number of processes."],
      c: ["key","SQLAlchemy: the maximum is `pool_size + max_overflow`. psycopg: `max_size`."], on: ["pool"], o: {"mem":{"l":"The numbers in the call","c":["pool_size=5, max_overflow=10","limit","15 per process"],"hl":[2]}},
      f: [["pool","mem","good","limit"]], note: "ConnectionPool(dsn, min_size=4, max_size=10, timeout=5)", m: ["pool_size=5, max_overflow=10","limit","15 per process"] },
    { tag: "THEORY", n: "How large?", h: "How do you calculate the size?", 
      p: ["There is a law for all waiting rooms, by John Little: number in use = arrivals per second × time of stay. If 200 requests per second each need a connection for 20 milliseconds, then on average `200 × 0.02 = 4` are in use. As requests do not arrive evenly, take two to three times as many, so about 10. Not 100. If you halve the time of stay, you need half the connections. That is why the holding time matters more than the size.",
          "From above the server sets a limit. A rule from the PostgreSQL world says: active connections about twice the number of cores plus the number of disks. With 8 cores that is some 20, for all programs together. If more work at the same time, they fight for cores, locks and caches, and everybody gets slower. Then it is better to wait in front of the database than inside it. A small pool with a short queue often answers quicker than a large one."],
      c: ["key","In use = requests per second × seconds held. Then a reserve, and an eye on the cores of the server."], on: ["pool"], o: {"mem":{"l":"How large?","c":["200 per second × 0.02 s","Little’s law","4 in use, choose about 10"],"hl":[2]}},
      f: [["pool","mem","good","Little’s law"]], note: "size = rate * seconds_held * 2.5", m: ["200 per second × 0.02 s","Little’s law","4 in use, choose about 10"] },
    { tag: "PROBLEM", n: "The sum counts", h: "Who else has a pool?", 
      p: ["The pool lives in one process. The ticket office runs on 4 servers, each with 8 Gunicorn workers. Every worker is a process with a pool of its own, up to 15 connections. Makes 480. Then come 10 Celery workers, two cron jobs, and the BI tool of the finance department. PostgreSQL allows 100 by default. This is the reason why the higher value made it worse: with 50 per pool even two or three workers are enough to take everything.",
          "So calculate from the other end. `max_connections` minus a reserve for you and for maintenance, divided by the number of processes, is what one pool may take at most. Do not forget the rollout: for a moment the old and the new version run side by side, and that doubles the number. Autoscaling multiplies it too. If the result is less than two per process, you need a pool outside of the processes, and that is PgBouncer."],
      c: ["warn","Pool size × processes × servers, twice during a rollout. This has to fit into `max_connections`."], bad: ["db"], o: {"mem":{"l":"The sum counts","c":["4 servers × 8 workers × 15","480 connections wanted","100 allowed"],"hl":[2]}},
      f: [["db","mem","bad","480 connections wanted"]], note: "(100 - 10) // (4 * 8 * 2)   # → 1 per process", m: ["4 servers × 8 workers × 15","480 connections wanted","100 allowed"] },
    { tag: "PROBLEM", n: "The empty pool", h: "Where did all the connections go?", 
      p: ["“Pool limit reached” has three causes, and only one of them is the size. First: a leak. Somebody takes a connection without `with`, an exception flies, and it never comes back. After some hours the pool is empty, although nothing is going on. A restart helps, for some hours. Second: somebody holds it for too long, because a slow query or a foreign service stands inside the block. Third: really more load than calculated.",
          "You can tell them apart. Look at the database, at `pg_stat_activity`. Many sessions `idle in transaction`: they are held while the program does something else. Many `active` with the same query: that one is slow, perhaps an index is missing. Many `idle` and still an empty pool: a leak, or other processes hold them. In SQLAlchemy `engine.pool.status()` shows the numbers, and with a time limit for borrowing you see the place in the traceback."],
      c: ["warn","Before you raise the size, look at what the borrowed connections are doing."], bad: ["pool"], o: {"mem":{"l":"The empty pool","c":["idle in transaction / active / idle","reason","held too long / slow query / leak"],"hl":[2]}},
      f: [["pool","mem","bad","reason"]], note: "SELECT state, count(*) FROM pg_stat_activity GROUP BY state", m: ["idle in transaction / active / idle","reason","held too long / slow query / leak"] },
    { tag: "CONCEPT", n: "Three time limits", h: "Which timeout is which?", 
      p: ["In front of the pool: how long does a request wait for a connection? The default is 30 seconds, and that is too long, since nobody waits that long for a page. Meanwhile the waiting requests pile up, each with its memory and its thread. Take one to five seconds, then answer with 503. The rest of the program stays alive. At the opening: `connect_timeout`, about 5 seconds, or a dead server keeps you for minutes.",
          "And for the query itself: `statement_timeout` in PostgreSQL, `max_execution_time` in MySQL. A query of the web page may take 5 seconds, a report perhaps 5 minutes, so give the report a user of its own with another limit. The three have an order. The limit of the web server in front must be the largest, for otherwise it gives up while your program still works for nobody. Each of these limits turns a standstill into an error that you can count."],
      c: ["key","Wait for the pool, for the opening, for the query: three limits, all short, all set on purpose."], on: ["req"], o: {"mem":{"l":"Three time limits","c":["pool 3 s, connect 5 s, statement 5 s","web server 30 s","errors instead of a standstill"],"hl":[2]}},
      f: [["req","mem","good","web server 30 s"]], note: "connect_args={\"options\": \"-c statement_timeout=5000\"}", m: ["pool 3 s, connect 5 s, statement 5 s","web server 30 s","errors instead of a standstill"] },
    { tag: "PROBLEM", n: "Dead connections", h: "Why does the first query after lunch fail?", 
      p: ["A connection in the box can die without anybody noticing. The server was restarted, the standby has taken over, a firewall throws out silent connections after ten minutes. TCP does not tell. The pool lends the corpse, and the request fails. There are two medicines. The check when lending: `pool_pre_ping=True` in SQLAlchemy, `check=ConnectionPool.check_connection` in psycopg_pool. It costs one short trip, often less than a millisecond.",
          "The second is a maximum age: `pool_recycle=1800` or `max_lifetime=3600`. Each connection is replaced after this time, a bit staggered. This has one more advantage: after a change of the main server the connections move over by themselves, and the memory of old server processes is freed. The check does not protect you if the line breaks in the middle of the work. Then you repeat the whole transaction, as in the lesson on MySQL."],
      c: ["key","Test when lending, and renew by age. Both together, since each covers another case."], bad: ["pool"], o: {"mem":{"l":"Dead connections","c":["firewall cuts after 10 min","pre-ping","the corpse is replaced before the work"],"hl":[2]}},
      f: [["pool","mem","bad","pre-ping"]], note: "create_engine(url, pool_pre_ping=True, pool_recycle=1800)", m: ["firewall cuts after 10 min","pre-ping","the corpse is replaced before the work"] },
    { tag: "CONCEPT", n: "Clean return", h: "What does the next borrower find?", 
      p: ["A borrowed connection comes back with everything you did to it. An open transaction with locks would be a disaster for the next one, so every pool sends a `ROLLBACK` at the return. For you this means: whoever forgets `commit` loses his changes, silently. psycopg_pool is kinder here, because its block commits at the end by itself. In SQLAlchemy `with engine.connect()` rolls back, and `with engine.begin()` commits.",
          "What a rollback does not take back are settings of the session made outside of a transaction: `SET search_path`, `SET timezone`, a role with `SET ROLE`, advisory locks, temporary tables. If a program with many customers sets the customer by `SET app.tenant = 7`, the next request could see the data of customer 7. Use `SET LOCAL` within the transaction, which ends with it. Or give the pool a `reset` function that sends `DISCARD ALL`."],
      c: ["warn","`SET` survives the return and hits the next one. `SET LOCAL` ends with the transaction."], on: ["pool"], o: {"mem":{"l":"Clean return","c":["SET app.tenant = 7, return","next request","sees the data of customer 7"],"hl":[2]}},
      f: [["pool","mem","good","next request"]], note: "SELECT set_config('app.tenant', %s, true)   -- true = like SET LOCAL", m: ["SET app.tenant = 7, return","next request","sees the data of customer 7"] },
    { tag: "PROBLEM", n: "After the fork", h: "Why do answers get mixed up?", 
      p: ["Gunicorn can load the program first and then divide itself, `--preload`. If the pool was opened before, all children inherit the same network connections, the same numbers of the same sockets. Two processes write into one line, and each reads the answer that comes first. The errors look absurd: “lost synchronization with server”, results of other queries, data of another customer. Because it is a race, tests do not show it.",
          "The rule: open the pool only after the fork. In Gunicorn this is the hook `post_fork`, in Celery the signal `worker_process_init`. In SQLAlchemy you call `engine.dispose(close=False)` in the child: the child forgets the inherited connections without closing them, for they still belong to the parent. FastAPI opens it in the `lifespan`, which runs in every worker. `multiprocessing` with `spawn` does not have the problem, because the child starts empty, and since Python 3.14 `fork` is no longer the default anywhere."],
      c: ["warn","Never take open connections across a fork. Each process opens its own pool."], bad: ["req"], o: {"mem":{"l":"After the fork","c":["one socket, two processes","both send a query","each may read the answer of the other"],"hl":[2]}},
      f: [["req","mem","bad","both send a query"]], note: "def post_fork(server, worker): engine.dispose(close=False)", m: ["one socket, two processes","both send a query","each may read the answer of the other"] },
    { tag: "CASE", n: "Two per request", h: "Why does the pool lock itself?", 
      p: ["A function takes a connection and calls a second function, which writes a log line and takes a connection of its own from the same pool. In a test that works. At ten o’clock ten requests arrive with a pool of ten. Each gets its first connection. Then each wants a second one. The pool is empty, and nobody gives anything back, since all wait. After 30 seconds everybody gets an error. The database does nothing in the meantime.",
          "This is a deadlock without any lock in the database. The simplest rule is: at most one connection per request at any time. Pass the connection on as an argument instead of taking a new one inside. If a second one is really needed, for example for a log line that must survive a rollback, give it a small pool of its own. Or make the pool larger than the calculation “requests at the same time × (connections each − 1) + 1”."],
      c: ["warn","Whoever holds one connection must not wait for a second one from the same pool."], bad: ["pool"], o: {"mem":{"l":"Two per request","c":["10 requests, pool of 10, two each","all wait for the second","standstill until the timeout"],"hl":[2]}},
      f: [["pool","mem","bad","all wait for the second"]], note: "def write_log(conn, text): conn.execute(...)   # pass it on", m: ["10 requests, pool of 10, two each","all wait for the second","standstill until the timeout"] },
    { tag: "TRADE-OFF", n: "PgBouncer", h: "When do you need a pool outside?", 
      p: ["If the sum over all processes is too large, you put a small program in between. PgBouncer accepts thousands of connections from your workers, for they cost it almost nothing, and shares some dozen real ones among them. In the mode `session` a client keeps its server connection until it leaves, which helps little. In the mode `transaction` it gets one only for the duration of a transaction, and that is the usual choice. `statement` allows no transactions at all.",
          "The price is the session. In transaction mode everything that should outlive a transaction is unreliable: `SET`, `LISTEN`, prepared statements in older versions, advisory locks for the session. In your program the pool then becomes small, or you switch it off with `NullPool`, so that only one waits. In the cloud the same thing is called RDS Proxy or Supavisor. For functions such as AWS Lambda it is a must, because each running function opens a connection of its own."],
      c: ["key","PgBouncer in transaction mode: thousands of clients, few server connections, but no session."], on: ["bounce"], o: {"mem":{"l":"PgBouncer","c":["2,000 clients","transaction mode, 40 server connections","works, without SET and LISTEN"],"hl":[2]}},
      f: [["bounce","mem","good","transaction mode, 40 server connections"]], note: "pool_mode = transaction; default_pool_size = 40", m: ["2,000 clients","transaction mode, 40 server connections","works, without SET and LISTEN"] },
    { tag: "RECAP", n: "Ten o’clock again", h: "What do we keep?", 
      p: ["The concert hall has calculated. 400 requests per second, each holds a connection for 15 ms, since the payment service was moved out of the block: 6 in use, over all processes. The pools now have 2 connections each, plus 1 for peaks. In front of the database stands PgBouncer with 30 real connections. Whoever waits for more than 3 seconds gets “please try again” instead of a white page. The sale begins at ten, and at five past everything is sold.",
          "The most important sentence for an interview: a larger pool is seldom the solution. First ask what the connections do while they are away. Then add up over all processes. Then set short time limits. And write the numbers down where they can be seen: in use, waiting, time to get one. If the waiting time rises, you know minutes before your users do that something holds on to connections."],
      c: ["key","Hold briefly, add up everything, wait briefly. Only then change the size."], on: ["pool"], o: {"mem":{"l":"Ten o’clock again","c":["rate × time held, sum over processes, max_connections","three numbers","a pool that fits"],"hl":[2]}},
      f: [["pool","mem","good","three numbers"]], note: "in use, waiting, wait time   # on the dashboard", m: ["rate × time held, sum over processes, max_connections","three numbers","a pool that fits"],
      table: [["Symptom","First look at"],["too many clients already","sum over all processes"],["pool limit reached, database quiet","leak, slow work inside the block"],["first query after a pause fails","`pool_pre_ping`, maximum age"],["foreign settings or data","`SET` instead of `SET LOCAL`"],["mixed answers","pool opened before the fork"],["standstill at a peak","two connections per request"]] },
  ],
  code: { title: 'PYTHON', name: "tickets.py", src: `import math

def in_use(per_second, seconds_held):
    """Little: number in the room = arrivals x time of stay"""
    return per_second * seconds_held

for text, held in (("query and payment service", 0.405), ("only the query", 0.005)):
    n = in_use(200, held)
    print(f"{text}: {n:.0f} in use, pool about {math.ceil(n * 2.5)}")

servers, workers, per_pool = 4, 8, 5 + 10
print("wanted:", servers * workers * per_pool, "of 100")
print("possible per process:", (100 - 10) // (servers * workers), "and during a rollout:", (100 - 10) // (servers * workers * 2))

class Pool:
    """A pool without threads, to look at what is lent and returned."""
    def __init__(self, connect, size):
        self.connect, self.size, self.free, self.made = connect, size, [], 0
    def get(self):
        while self.free:
            conn = self.free.pop()
            if conn["alive"]:                      # pre-ping
                return conn
            self.made -= 1
        if self.made == self.size:
            raise TimeoutError(f"pool limit of size {self.size} reached")
        self.made += 1
        return self.connect()
    def put(self, conn):
        conn["open"] = []                          # ROLLBACK
        self.free.append(conn)

numbers = iter(range(1, 100))
pool = Pool(lambda: {"id": next(numbers), "alive": True, "open": [], "tenant": None}, size=2)

a = pool.get()
a["open"].append("INSERT ticket")                  # no commit …
a["tenant"] = 7                                    # … and a setting of the session
pool.put(a)
b = pool.get()
print("next borrower gets", b)
b["alive"] = False                                 # the firewall cuts the line
pool.put(b)
c = pool.get()
print("after the ping: connection", c["id"])
d = pool.get()
try:
    pool.get()                                     # c and d were never returned: a leak
except TimeoutError as e:
    print(e)`, out: `query and payment service: 81 in use, pool about 203
only the query: 1 in use, pool about 3
wanted: 480 of 100
possible per process: 2 and during a rollout: 1
next borrower gets {'id': 1, 'alive': True, 'open': [], 'tenant': 7}
after the ping: connection 2
pool limit of size 2 reached
` },
  codes: [{ title: 'PYTHON', name: "threads.py", local: "threads", src: `import queue, threading, time
from contextlib import contextmanager

class Pool:
    def __init__(self, connect, size, timeout):
        self.box, self.timeout = queue.LifoQueue(), timeout
        self.connect, self.lock, self.left = connect, threading.Lock(), size
    def _take(self):
        try:
            return self.box.get_nowait()
        except queue.Empty:
            pass
        with self.lock:
            if self.left:
                self.left -= 1
                return self.connect()                  # a new one, as long as the limit allows
        try:
            return self.box.get(timeout=self.timeout)  # wait until somebody returns one
        except queue.Empty:
            raise TimeoutError("pool is exhausted") from None
    @contextmanager
    def connection(self):
        conn = self._take()
        try:
            yield conn
        finally:
            self.box.put(conn)                         # also after an exception

opened = []
def connect():
    opened.append(1)
    return object()

def run(requests, work):
    errors = []
    def request():
        try:
            work()
        except TimeoutError as e:
            errors.append(str(e))
    ts = [threading.Thread(target=request) for _ in range(requests)]
    for t in ts: t.start()
    for t in ts: t.join()
    return errors

pool = Pool(connect, size=3, timeout=5)
def good():
    with pool.connection():
        time.sleep(0.01)
print("30 requests, errors:", run(30, good), "opened:", len(opened))

pool = Pool(connect, size=4, timeout=0.5)
all_have_one = threading.Barrier(4)
def two_each():
    with pool.connection():
        all_have_one.wait()
        with pool.connection():                        # a second one from the same pool
            pass
print("two per request:", sorted(set(run(4, two_each))), "in the pool again:", pool.box.qsize())`, out: `30 requests, errors: [] opened: 3
two per request: ['pool is exhausted'] in the pool again: 4
` }, { title: 'PYTHON', name: "real_calls.py", norun: true, src: `from psycopg_pool import ConnectionPool
from sqlalchemy import create_engine

pool = ConnectionPool(
    DSN, min_size=2, max_size=5, timeout=3, max_lifetime=1800, max_idle=300,
    check=ConnectionPool.check_connection, open=False)

# FastAPI: one pool per worker process, opened after the start
@asynccontextmanager
async def lifespan(app):
    pool.open(wait=True, timeout=10)
    yield
    pool.close()

with pool.connection() as conn:           # commit at the end, rollback on an error, then back
    conn.execute("UPDATE seat SET sold = true WHERE id = %s", (7,))

engine = create_engine(
    URL, pool_size=2, max_overflow=1, pool_timeout=3, pool_recycle=1800, pool_pre_ping=True,
    connect_args={"connect_timeout": 5, "options": "-c statement_timeout=5000"})` }],
  quiz: [["300 requests per second hold a connection for 10 ms each. How many are in use on average?",["300","30","3"],2,"Little: 300 × 0.01 = 3. With a reserve you choose about 8 to 10."],["The pool is exhausted, and the database is almost idle. What do you do first?",["Double the pool size","Look at what the borrowed connections are doing","Restart the database"],1,"Probably a leak or slow foreign work inside the block. More connections only postpone it."],["When does a pool have to be opened in a program with several worker processes?",["Before the fork, so that all share it","After the fork, in each process"],1,"Inherited sockets are shared, and answers get mixed up."]],
  cheat: ["In use = requests per second × seconds held; then ×2 to 3 as a reserve.","Sum = pool × processes × servers (twice in a rollout) < `max_connections`.","SQLAlchemy: limit = `pool_size + max_overflow`; psycopg_pool: `max_size`.","Take late, return early: no foreign services inside the block.","`pool_pre_ping=True` + `pool_recycle`: no dead connections.","Return = ROLLBACK; `SET` stays, `SET LOCAL` ends with the transaction.","Open the pool after the fork; at most one connection per request.","PgBouncer (transaction mode): thousands of clients, but no session."],
}),
/* == end connection-pools == */
/* == transactions-python == */
'transactions-python': lesson({
  min: 34,
  learn: ["Say who begins and who ends a transaction","Put the commit at the right place in a program","Undo a part of the work with a savepoint","Recognise a lost update and prevent it in three ways","Repeat a transaction after a serialisation error","Keep emails and payments out of a transaction"],
  met: ["Input", "Operation", "Result"],
  boxes: [["app","Your code","code","begin, work, commit"],["tx","Transaction","layers","all or nothing"],["row","Rows & locks","lock","who may write?"],["again","Repeat","clock","the whole block again"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Two clicks", h: "How can 100 points become 200?", 
      p: ["In a bonus program customers can send points to each other. Ann has 100 points and presses “send 100 to Bob” twice, because the page is slow. Two requests arrive at nearly the same time, in two workers. Both read “Ann has 100”, both find that this is enough, both write “Ann has 0” and give Bob 100. In the end Bob has 200 points. The code had been tested, and each of the two transactions was correct for itself.",
          "There are two dangers here. One is the crash in the middle: Ann’s points are gone and Bob’s not yet there. The transaction protects against that. The other is somebody else at the same time, and against that a transaction alone does not protect, although many believe it. This lesson first shows how you hold transactions properly in Python, and then three ways to protect a “read, decide, write” from other people."],
      c: ["key","A transaction protects against half a job. Against others at the same time you need more."], on: ["app"], o: {"mem":{"l":"Two clicks","c":["Ann 100, two requests at once","read, check, write","Bob 200"],"hl":[2]}},
      f: [["app","mem","good","read, check, write"]], note: "SELECT points → if points >= 100 → UPDATE", m: ["Ann 100, two requests at once","read, check, write","Bob 200"] },
    { tag: "THEORY", n: "All or nothing", h: "What does the database promise?", 
      p: ["Between `BEGIN` and `COMMIT` stands a group of changes. The database promises: all of them become valid, or none. If your program crashes, the power fails, or you say `ROLLBACK`, it is as if nothing had been written. After a successful `COMMIT` the data is on the disk and survives the next failure. And as long as you have not committed, nobody else sees your half-finished state. That is three of the four letters in ACID.",
          "The missing letter, C for consistency, is mostly your own job. The database checks the rules that you gave it: `CHECK (points >= 0)`, `UNIQUE`, foreign keys. It does not know that the sum of all points must stay equal. So give it as many rules as possible. In our example the `CHECK` would have stopped the second withdrawal if the code had subtracted instead of writing a 0. A rule in the table also protects against programs you have never seen."],
      c: ["key","All or nothing, and permanent after the commit. Write rules into the table, not only into the code."], on: ["tx"], o: {"mem":{"l":"All or nothing","c":["−100 for Ann, crash, +100 for Bob","ROLLBACK by the database","nothing has happened"],"hl":[2]}},
      f: [["tx","mem","good","ROLLBACK by the database"]], note: "points INTEGER NOT NULL CHECK (points >= 0)", m: ["−100 for Ann, crash, +100 for Bob","ROLLBACK by the database","nothing has happened"] },
    { tag: "CONCEPT", n: "Who begins?", h: "When does a transaction start, and when does it end?", 
      p: ["Three habits exist. By PEP 249 the first statement begins a transaction by itself, and you end it with `commit()` or `rollback()`: psycopg, PyMySQL and `sqlite3` with `autocommit=False` do this. With autocommit each statement is a small transaction of its own, and for a group you write a block. Django works like that. SQLAlchemy begins by itself too, and calls it “autobegin”.",
          "In all three cases a block is the best form: `with conn.transaction():` in psycopg, `with engine.begin() as conn:` in SQLAlchemy, `with transaction.atomic():` in Django, `with conn:` in `sqlite3`. Commit at the end, rollback on an exception, and you cannot forget either. Watch out for `except` inside the block: whoever catches the exception there and goes on gets a commit with half the work. Catch it outside."],
      c: ["warn","An exception that you swallow inside the block leads to a commit."], on: ["app"], o: {"mem":{"l":"Who begins?","c":["with block: change 1, error caught inside","end of the block","COMMIT with half the work"],"hl":[2]}},
      f: [["app","mem","good","end of the block"]], note: "with conn.transaction(): …   # try/except belongs around it", m: ["with block: change 1, error caught inside","end of the block","COMMIT with half the work"] },
    { tag: "CONCEPT", n: "Where to commit", h: "Which function may commit?", 
      p: ["A module has the functions `withdraw(conn, …)` and `deposit(conn, …)`. If each commits by itself, a transfer cannot be built from them any more, since after the first commit there is no way back. So the rule is: small functions get the connection as an argument, work on it, and never commit. The transaction belongs to the one that knows the whole job, that is the outermost function: the request, the command, the message from the queue.",
          "In web programs this place is easy to find. One request, one transaction, and this fits in most cases. Django has `ATOMIC_REQUESTS` for it, and FastAPI programs use a dependency with `yield`. Two limits: reading requests do not need it, and a request that waits for foreign services must not hold a transaction meanwhile. Then you make two short ones, and in between the state “waiting” stands in a table, visible to everybody."],
      c: ["key","Whoever knows the whole job commits. Helper functions never do."], on: ["app"], o: {"mem":{"l":"Where to commit","c":["withdraw() commits, deposit() fails","too late for a rollback","100 points are gone"],"hl":[2]}},
      f: [["app","mem","good","too late for a rollback"]], note: "def transfer(conn, a, b, n): with conn.transaction(): withdraw(…); deposit(…)", m: ["withdraw() commits, deposit() fails","too late for a rollback","100 points are gone"] },
    { tag: "CONCEPT", n: "Savepoints", h: "How do you undo only a part?", 
      p: ["An import reads 500 rows in one transaction, and row 317 breaks a rule. You want to skip it and keep the rest. In PostgreSQL that does not simply work, for after an error the transaction accepts nothing more. A savepoint is a mark within it: `SAVEPOINT s`, then try, then either `RELEASE s` or `ROLLBACK TO s`. What came before the mark stays. The transaction itself goes on, and its commit still decides on everything.",
          "In Python you nest the blocks. The outer `conn.transaction()` is a real transaction, an inner one becomes a savepoint, likewise `atomic()` in Django and `begin_nested()` in SQLAlchemy. Here the `except` stands around the inner block. Savepoints are not free: thousands of them in one transaction make PostgreSQL noticeably slower. For “insert if new” use `ON CONFLICT DO NOTHING`, and for a large import check the rows beforehand or in a staging table."],
      c: ["key","A nested block is a savepoint. Its rollback undoes only the inner part."], on: ["tx"], o: {"mem":{"l":"Savepoints","c":["500 rows, no. 317 is bad","savepoint around each","499 rows stay"],"hl":[2]}},
      f: [["tx","mem","good","savepoint around each"]], note: "SAVEPOINT s; …; ROLLBACK TO s", m: ["500 rows, no. 317 is bad","savepoint around each","499 rows stay"] },
    { tag: "PROBLEM", n: "The lost update", h: "Why does a transaction not help against two clicks?", 
      p: ["Look at the order. A reads 100. B reads 100. A writes 0 and commits. B writes 0 and commits. Both transactions are complete, nothing crashed, and yet one of the two withdrawals is lost. The value that B relied on was old when it was used. This pattern, read, calculate in Python, write the result, is called read-modify-write, and it is the most frequent error with databases that no test finds.",
          "With `READ COMMITTED`, the default in PostgreSQL, this is allowed. You find the pattern by its form: a `SELECT`, then an `if` or a calculation, then an `UPDATE` with a finished value. `points = row.points - 100; row.save()` is exactly this. Stock numbers, counters, seats in a hall, states of an order: everywhere the same. The more successful your page is, the more often it happens, and mostly somebody else notices it first, namely the accountant."],
      c: ["warn","SELECT, calculate in Python, UPDATE with the result: this loses changes made in between."], bad: ["row"], o: {"mem":{"l":"The lost update","c":["A and B both read 100","both write 0","two transfers, one withdrawal"],"hl":[2]}},
      f: [["row","mem","bad","both write 0"]], note: "points = get(); points -= 100; set(points)   # wrong", m: ["A and B both read 100","both write 0","two transfers, one withdrawal"] },
    { tag: "SOLUTION", n: "In one statement", h: "What is the simplest cure?", 
      p: ["Let the database calculate: `UPDATE account SET points = points - 100 WHERE id = 1 AND points >= 100`. The row is locked for this one statement. The second request waits a moment, then the condition is checked again with the new value, 0, and it does not fit. No row is changed. Your code looks at `rowcount`: 1 means done, 0 means “not enough points”. No lock written by you, no repetition, one trip.",
          "This covers more cases than you think. A counter: `n = n + 1`. A seat: `SET sold = true WHERE id = 7 AND NOT sold`. A state: `SET state = 'paid' WHERE id = 9 AND state = 'open'`. Insert or count up: `ON CONFLICT DO UPDATE SET n = visit.n + 1`. The condition in the `WHERE` replaces the `if` in Python. Only when the decision needs more than one row, or logic that SQL cannot express, do you need one of the next two ways."],
      c: ["key","Put the check into the `WHERE` and look at `rowcount`."], on: ["row"], o: {"mem":{"l":"In one statement","c":["UPDATE … WHERE points >= 100, twice","rowcount","1, then 0"],"hl":[2]}},
      f: [["row","mem","good","rowcount"]], note: "ok = cur.rowcount == 1", m: ["UPDATE … WHERE points >= 100, twice","rowcount","1, then 0"] },
    { tag: "CONCEPT", n: "FOR UPDATE", h: "How do you reserve a row?", 
      p: ["Sometimes you have to read first and calculate in Python, for example a discount by complicated rules. Then lock while reading: `SELECT * FROM account WHERE id = 1 FOR UPDATE`. Whoever asks for the same row in the same way waits until your transaction ends. Between reading and writing nobody can interfere. This is called pessimistic locking. It is right if collisions are frequent and the work takes only a short time. Normal reading is not disturbed by it.",
          "Two additions are useful. `NOWAIT` raises an error at once instead of waiting; good for a page that says “somebody else is editing this”. `SKIP LOCKED` leaves out locked rows, and with it a table becomes a queue: ten workers ask for `… WHERE state = 'open' LIMIT 1 FOR UPDATE SKIP LOCKED`, and each gets a different job. SQLite has no such row locks. There `BEGIN IMMEDIATE` locks the whole database for writing."],
      c: ["key","`FOR UPDATE` locks from reading until the commit. `SKIP LOCKED` makes a queue."], on: ["row"], o: {"mem":{"l":"FOR UPDATE","c":["A: SELECT … FOR UPDATE, B: the same","B waits","B reads the new value"],"hl":[2]}},
      f: [["row","mem","good","B waits"]], note: "SELECT * FROM job WHERE state = 'open' LIMIT 1 FOR UPDATE SKIP LOCKED", m: ["A: SELECT … FOR UPDATE, B: the same","B waits","B reads the new value"] },
    { tag: "CONCEPT", n: "Version number", h: "What if a person thinks for ten minutes?", 
      p: ["An employee opens a form, drinks coffee, and saves. You cannot lock a row for so long. So give the table a column `version`. The form remembers the version it was made from, say 4. When saving: `UPDATE article SET text = …, version = 5 WHERE id = 7 AND version = 4`. If in the meantime somebody has saved, the version is 5, `rowcount` is 0, and you say: “The article has been changed by somebody else.” Nothing is lost.",
          "This is optimistic locking: no lock, but a check at the end. It fits when collisions are rare or a person sits in between, and also over HTTP, where the version travels as an `ETag` and comes back with `If-Match`. SQLAlchemy does it with `version_id_col`. What happens after a collision is a decision of the business: show both versions, repeat automatically, or let the last one win. The last one should be a decision, though, and not an accident."],
      c: ["key","`WHERE version = 4`, then look at `rowcount`. 0 means that somebody was quicker."], on: ["row"], o: {"mem":{"l":"Version number","c":["two people open version 4","the first saves: 5","the second gets rowcount 0"],"hl":[2]}},
      f: [["row","mem","good","the first saves: 5"]], note: "UPDATE article SET …, version = version + 1 WHERE id = ? AND version = ?", m: ["two people open version 4","the first saves: 5","the second gets rowcount 0"] },
    { tag: "THEORY", n: "Isolation levels", h: "How much do you see of the others?", 
      p: ["`READ COMMITTED`: each statement sees what is committed at its beginning. Two equal `SELECT`s in one transaction can give different answers. `REPEATABLE READ`: the whole transaction sees one snapshot. If you want to change a row that somebody has changed since then, PostgreSQL raises an error, “could not serialize access due to concurrent update”. MySQL does not raise it, but simply goes on with the newest value. `SERIALIZABLE`: the result is as if all had run one after the other.",
          "For the daily work `READ COMMITTED` with atomic updates is enough. For a report of many queries that have to match each other, take `REPEATABLE READ`, for reading only. For rules over several rows, `SERIALIZABLE` is the safest choice, but you must be ready to repeat. You set the level per transaction, before its first statement: `conn.isolation_level = IsolationLevel.SERIALIZABLE` in psycopg, `execution_options(isolation_level=…)` in SQLAlchemy."],
      c: ["key","The higher the level, the fewer surprises, and the more often you have to repeat."], on: ["tx"], o: {"mem":{"l":"Isolation levels","c":["the same SELECT twice, a commit in between","READ COMMITTED / REPEATABLE READ","two answers / the same one"],"hl":[2]}},
      f: [["tx","mem","good","READ COMMITTED / REPEATABLE READ"]], note: "conn.isolation_level = psycopg.IsolationLevel.SERIALIZABLE", m: ["the same SELECT twice, a commit in between","READ COMMITTED / REPEATABLE READ","two answers / the same one"],
      table: [["Level (PostgreSQL)","Another commit in between","Lost update","Rule over several rows"],["`READ COMMITTED`","visible","possible","can break"],["`REPEATABLE READ`","not visible","error 40001","can break"],["`SERIALIZABLE`","not visible","error 40001","error 40001"]] },
    { tag: "CASE", n: "Two doctors", h: "What can go wrong although each changes another row?", 
      p: ["In a hospital at least one doctor has to be on call. Ann and Bob are both on call, and both feel ill. Ann’s transaction counts: two on call, so one may leave. It sets Ann to “off”. Bob’s runs at the same time, also counts two, and sets Bob to “off”. Nobody has overwritten anything, since they are two different rows. `FOR UPDATE` on your own row does not help, nor does a version number. And now nobody is on call.",
          "This is called write skew. The rule concerns several rows, and each one relied on something that the other has just changed. Three answers: `SERIALIZABLE`, and one of the two gets an error and must start again. Or lock all rows that were counted, `SELECT … WHERE on_call FOR UPDATE`. Or lock one common row that stands for the rule, such as the row of the shift. Booking a room without overlaps is the same case; for that PostgreSQL even has its own rule, `EXCLUDE`."],
      c: ["warn","If a rule depends on several rows, locks on single rows do not protect it."], bad: ["row"], o: {"mem":{"l":"Two doctors","c":["2 on call, both check, both leave","READ COMMITTED","nobody is on call"],"hl":[2]}},
      f: [["row","mem","bad","READ COMMITTED"]], note: "SELECT count(*) … → if > 1 → UPDATE own row", m: ["2 on call, both check, both leave","READ COMMITTED","nobody is on call"] },
    { tag: "SOLUTION", n: "Once more", h: "How do you repeat a transaction properly?", 
      p: ["Errors 40001 (serialisation) and 40P01 (deadlock) are not a disaster but an invitation: “try again”. The database has rolled back everything. A good loop has five properties. It repeats the whole transaction, reading included, because the old values are worthless. It repeats only these errors. It has a limit, perhaps five attempts. It waits a bit longer each time, with some randomness, so that two rivals do not meet again. And it logs how often this happens.",
          "For this the work must be a function that can run several times: `run(conn, work)`. It must not have changed anything outside, no list, no email. The commit belongs inside the attempt, since with `SERIALIZABLE` the error may come only there. If you use a decorator or `tenacity`, place it around the block with the transaction, not inside. A repetition inside an open, broken transaction can only fail again."],
      c: ["key","Repeat the whole block with new reads, only for 40001 and 40P01, limited, with random pauses."], on: ["again"], o: {"mem":{"l":"Once more","c":["attempt 1: 40001, attempt 2: ok","pause 20 ms ±","done, logged"],"hl":[2]}},
      f: [["again","mem","good","pause 20 ms ±"]], note: "time.sleep(random.uniform(0, 0.02 * 2 ** attempt))", m: ["attempt 1: 40001, attempt 2: ok","pause 20 ms ±","done, logged"] },
    { tag: "PROBLEM", n: "Deadlock", h: "Why do two transfers block each other?", 
      p: ["Ann sends to Bob, and at the same time Bob sends to Ann. The first transaction locks Ann’s row and then wants Bob’s. The second has locked Bob’s and wants Ann’s. Each waits for the other, for ever. PostgreSQL looks after one second, `deadlock_timeout`, recognises the circle, and ends one of the two with error 40P01. The other one goes on. No data is damaged, but a request has failed or taken more than a second.",
          "The cure is the same as with locks in threads: always lock in the same order. Sort by id before you touch them: `SELECT … WHERE id IN (1, 2) ORDER BY id FOR UPDATE`. Then nobody can hold the second and wait for the first. The same is true for bulk updates: sort the rows before `executemany`. And keep transactions short. Since foreign keys and indexes also take locks, you never get rid of deadlocks completely, so the repetition stays."],
      c: ["key","Lock in a fixed order, by id. And keep the repetition for the rest."], bad: ["row"], o: {"mem":{"l":"Deadlock","c":["1 → 2 and 2 → 1","deadlock / both 1 → 2","error after 1 s / one waits briefly"],"hl":[2]}},
      f: [["row","mem","bad","deadlock / both 1 → 2"]], note: "for id in sorted((sender, receiver)): lock(id)", m: ["1 → 2 and 2 → 1","deadlock / both 1 → 2","error after 1 s / one waits briefly"] },
    { tag: "CASE", n: "Emails and payments", h: "What does not belong into a transaction?", 
      p: ["An email cannot be rolled back. If you send it inside and the commit fails, the customer has a confirmation without an order. If you send it after the commit and the program crashes in between, the order exists without an email. The answer is an outbox: in the same transaction you write a row into a table `outbox`. A second program reads it, sends, and ticks it off. It may happen twice but is never lost. Django’s `transaction.on_commit` is the light version, with the small gap.",
          "And if the answer to the commit gets lost? The line breaks, you do not know whether it was stored. Repeating could withdraw twice. For this each request gets a key of its own, made by the client, and a `UNIQUE` column for it: the second attempt hits the rule, and you answer with the first result. This idempotency key is also the real answer to Ann’s double click. Both requests carry the same key, and only one of them counts."],
      c: ["warn","No email, no HTTP call, no payment inside a transaction. Write a row and do it later."], bad: ["tx"], o: {"mem":{"l":"Emails and payments","c":["order + outbox row, one commit","worker sends","at least once, never lost"],"hl":[2]}},
      f: [["tx","mem","bad","worker sends"]], note: "INSERT INTO transfer (request_key, …) VALUES (…) ON CONFLICT DO NOTHING", m: ["order + outbox row, one commit","worker sends","at least once, never lost"] },
    { tag: "RECAP", n: "Two clicks again", h: "What do we keep?", 
      p: ["The transfer now looks like this. The page sends a key, made when the form was opened. One transaction: insert the transfer with this key, and if it exists already, answer with the old result. Then two updates in the order of the ids, the withdrawal with `points >= n` in the `WHERE`. A `CHECK` in the table as a last guard. Around it a loop for 40001 and 40P01. The confirmation goes into the outbox.",
          "In interviews this question comes in many forms: tickets, stock, wallets, likes. Always go the same way. First say what goes wrong, with two timelines side by side. Then the simplest cure, one atomic statement. Then when it is not enough, `FOR UPDATE` or a version, or `SERIALIZABLE` with repetition. And in the end the double click, with a key. Whoever draws the timelines is rarely wrong."],
      c: ["key","Atomic UPDATE first. Then FOR UPDATE, version or SERIALIZABLE. Repeat whole transactions. A key against double clicks."], on: ["app"], o: {"mem":{"l":"Two clicks again","c":["key, sorted updates, CHECK, repeat, outbox","one short transaction","Ann 0, Bob 100"],"hl":[2]}},
      f: [["app","mem","good","one short transaction"]], note: "draw two timelines first", m: ["key, sorted updates, CHECK, repeat, outbox","one short transaction","Ann 0, Bob 100"],
      table: [["Situation","Way"],["number goes up or down","one `UPDATE` with a condition"],["calculate in Python, short","`FOR UPDATE`"],["a person edits a form","version number"],["rule over several rows","`SERIALIZABLE` + repeat"],["table as a queue","`FOR UPDATE SKIP LOCKED`"],["double click, lost answer","idempotency key + `UNIQUE`"]] },
  ],
  code: { title: 'PYTHON', name: "points.py", src: `import sqlite3
from contextlib import contextmanager

conn = sqlite3.connect(":memory:", autocommit=True)               # we write BEGIN ourselves
conn.execute("CREATE TABLE account (id INTEGER PRIMARY KEY, points INTEGER CHECK (points >= 0)) STRICT")
conn.execute("CREATE TABLE transfer (key TEXT PRIMARY KEY, n INTEGER) STRICT")
conn.execute("INSERT INTO account VALUES (1, 100), (2, 0)")
points = lambda: [p for (p,) in conn.execute("SELECT points FROM account ORDER BY id")]

# The lost update: two requests, both read before one of them writes
a = conn.execute("SELECT points FROM account WHERE id = 1").fetchone()[0]
b = conn.execute("SELECT points FROM account WHERE id = 1").fetchone()[0]
for seen in (a, b):
    if seen >= 100:
        conn.execute("UPDATE account SET points = ? WHERE id = 1", (seen - 100,))
        conn.execute("UPDATE account SET points = points + 100 WHERE id = 2")
print("read, check, write:", points())
conn.execute("UPDATE account SET points = CASE id WHEN 1 THEN 100 ELSE 0 END")

class NotEnough(Exception):
    pass

depth = 0
@contextmanager
def transaction():
    """Outer block: a transaction. Inner block: a savepoint."""
    global depth
    begin, commit, undo = (("BEGIN IMMEDIATE", "COMMIT", "ROLLBACK") if depth == 0 else
                           (f"SAVEPOINT s{depth}", f"RELEASE s{depth}", f"ROLLBACK TO s{depth}"))
    conn.execute(begin)
    depth += 1
    try:
        yield
    except BaseException:
        conn.execute(undo)
        raise
    else:
        conn.execute(commit)
    finally:
        depth -= 1

def withdraw(id, n):                                               # no commit in here
    if conn.execute("UPDATE account SET points = points - ? WHERE id = ? AND points >= ?", (n, id, n)).rowcount == 0:
        raise NotEnough(id)

def transfer(key, sender, receiver, n):
    with transaction():
        if conn.execute("INSERT INTO transfer VALUES (?, ?) ON CONFLICT DO NOTHING", (key, n)).rowcount == 0:
            return "known already"
        conn.execute("UPDATE account SET points = points + ? WHERE id = ?", (n, receiver))
        withdraw(sender, n)                                        # if this fails, the line above is undone, too
    return "done"

print("first click:", transfer("k1", 1, 2, 100), points())
print("second click:", transfer("k1", 1, 2, 100), points())
try:
    transfer("k2", 1, 2, 100)
except NotEnough:
    print("another transfer: not enough", points(), "transfers:", conn.execute("SELECT count(*) FROM transfer").fetchone()[0])

with transaction():                                                # an import that skips bad rows
    for id, n in ((3, 5), (4, -1), (5, 7)):
        try:
            with transaction():
                conn.execute("INSERT INTO account VALUES (?, ?)", (id, n))
        except sqlite3.IntegrityError:
            print("skipped:", id)
print("after the import:", points())

def save(id, new, version_seen):                                   # optimistic: check at the end
    return conn.execute("UPDATE article SET text = ?, version = version + 1 WHERE id = ? AND version = ?",
                        (new, id, version_seen)).rowcount == 1
conn.execute("CREATE TABLE article (id INTEGER PRIMARY KEY, text TEXT, version INTEGER)")
conn.execute("INSERT INTO article VALUES (7, 'old', 4)")
print("two editors:", save(7, "from Ann", 4), save(7, "from Bob", 4), conn.execute("SELECT * FROM article").fetchone())`, out: `read, check, write: [0, 200]
first click: done [0, 100]
second click: known already [0, 100]
another transfer: not enough [0, 100] transfers: 1
skipped: 4
after the import: [0, 100, 5, 7]
two editors: True False (7, 'from Ann', 5)
` },
  codes: [{ title: 'PYTHON', name: "repeat.py", src: `import random

class SerializationFailure(Exception):
    sqlstate = "40001"

class Store:
    """A tiny database with snapshots: the first one to commit wins."""
    def __init__(self, **data):
        self.data, self.version = data, 0

class Transaction:
    def __init__(self, store):
        self.store, self.start, self.snapshot, self.writes = store, store.version, dict(store.data), {}
    def read(self, key):
        return self.writes.get(key, self.snapshot[key])
    def write(self, key, value):
        self.writes[key] = value
    def commit(self):
        if self.store.version != self.start:               # somebody was quicker (very strict)
            raise SerializationFailure("could not serialize access")
        self.store.data.update(self.writes)
        self.store.version += 1

REPEAT = {"40001", "40P01"}

def run(store, work, attempts=5, sleep=lambda s: None):
    for attempt in range(attempts):
        tx = Transaction(store)                            # begin again: new reads
        try:
            result = work(tx)
            tx.commit()                                    # the error may come only here
            return result, attempt + 1
        except Exception as e:
            if getattr(e, "sqlstate", None) not in REPEAT or attempt == attempts - 1:
                raise
            sleep(random.uniform(0, 0.02 * 2 ** attempt))  # pause with randomness

# Two doctors on call; at least one has to stay
def leave(name, meanwhile=None):
    def work(tx):
        on_call = tx.read("ann") + tx.read("bob")
        if meanwhile:
            meanwhile.pop()()                              # the other one is quicker, once
        if on_call < 2:
            return "has to stay"
        tx.write(name, 0)
        return "may leave"
    return work

store = Store(ann=1, bob=1)
bob = lambda: print("Bob:", run(store, leave("bob")))
class Once(list):
    def pop(self):
        return super().pop() if self else (lambda: None)
print("Ann:", run(store, leave("ann", Once([bob]))))
print(store.data)`, out: `Bob: ('may leave', 1)
Ann: ('has to stay', 2)
{'ann': 1, 'bob': 0}
` }, { title: 'PYTHON', name: "real_calls.py", norun: true, src: `import psycopg, random, time
from psycopg import IsolationLevel, errors

def run(pool, work, attempts=5):
    for attempt in range(attempts):
        try:
            with pool.connection() as conn:                  # commit at the end, else rollback
                conn.isolation_level = IsolationLevel.SERIALIZABLE
                return work(conn)
        except (errors.SerializationFailure, errors.DeadlockDetected):
            if attempt == attempts - 1:
                raise
            time.sleep(random.uniform(0, 0.02 * 2 ** attempt))

def discount(conn, customer):                                # calculate in Python: lock while reading
    with conn.transaction():
        row = conn.execute("SELECT * FROM account WHERE id = %s FOR UPDATE", (customer,)).fetchone()
        conn.execute("UPDATE account SET rate = %s WHERE id = %s", (complicated_rules(row), customer))

def next_job(conn):                                          # a table as a queue
    return conn.execute("""UPDATE job SET state = 'running' WHERE id = (
        SELECT id FROM job WHERE state = 'open' ORDER BY id LIMIT 1 FOR UPDATE SKIP LOCKED)
        RETURNING id""").fetchone()` }],
  quiz: [["Two requests read 100, both write 0. Each ran in its own transaction with READ COMMITTED. What happened?",["One of them got an error","A lost update","A deadlock"],1,"A transaction protects against half a job, not against others who read the same old value."],["What must be repeated after error 40001?",["The last statement","The whole transaction, reading included","Only the commit"],1,"The database has rolled back everything, and the values read are old."],["What is the simplest protection for “withdraw only if enough is there”?",["`UPDATE … WHERE points >= n`, then look at rowcount","A SELECT before the UPDATE","A longer timeout"],0,"Check and change happen in one statement, under the lock of the row."]],
  cheat: ["Block instead of commit and rollback by hand; `except` outside the block.","Whoever knows the whole job commits; helper functions never do.","Nested block = savepoint: undoes only the inner part.","Lost update: `UPDATE … SET n = n - ? WHERE n >= ?` and `rowcount`.","Read, calculate, write: `FOR UPDATE`; people with forms: `version`.","Rule over several rows: `SERIALIZABLE`, repeat on 40001 and 40P01.","Lock in a fixed order (by id) against deadlocks.","No email or HTTP call inside: outbox; double click: key + `UNIQUE`."],
}),
/* == end transactions-python == */
/* == sql-injection-python == */
'sql-injection-python': lesson({
  min: 32,
  learn: ["Explain how data turns into SQL","Recognise injectable code in a review, also in ORM code","Pass values, lists and LIKE patterns safely","Let users choose columns and sorting without risk","Build SQL with t-strings (Python 3.14)","Add further walls: rights, checks, limits"],
  met: ["Input", "Operation", "Result"],
  boxes: [["input","Input","user","search text, sorting"],["code","Your code","code","builds the SQL"],["db","Database","db","parses and runs"],["wall","Walls","shield","rights, lists, linters"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The search box", h: "What can a search box give away?", 
      p: ["A shop for lamps has a search box. Whoever types `lamp` sees lamps. The code behind it is one line: `f\"SELECT name, price FROM product WHERE name LIKE '%{q}%'\"`. One day somebody types a text with a quote in it, and instead of lamps the page shows the email addresses and password hashes of all customers. No server was broken into and no password guessed. The database did exactly what it was told, and it was told by the visitor.",
          "SQL injection has been known since 1998, has a simple and complete cure, and still appears every year in the lists of the most frequent holes. Not because people do not know placeholders. The holes are in the places where a placeholder does not fit: sorting, column names, `LIKE`, lists, raw SQL in an ORM. This lesson shows how the attack works, so that you recognise it, and then goes through all these places in our shop."],
      c: ["key","Injection is not a trick against the database. It is your program that lets the visitor write SQL."], on: ["input"], o: {"mem":{"l":"The search box","c":["a text with a quote","f-string","the visitor writes SQL"],"hl":[2]}},
      f: [["input","mem","good","f-string"]], note: "f\"… WHERE name LIKE '%{q}%'\"   # the hole", m: ["a text with a quote","f-string","the visitor writes SQL"] },
    { tag: "THEORY", n: "Data becomes code", h: "What exactly goes wrong?", 
      p: ["The database receives a text and takes it apart into words: `SELECT`, names, operators, values. What is a value, it sees by the quotes around it. If the input contains a quote, the value ends there, and everything after it is read as SQL. With `--` the attacker makes the rest of your statement a comment, so that it does not disturb. The database cannot know which part came from you and which from the visitor, since it only sees one text.",
          "That is the heart of the matter: two languages in one string, and the border between them is a character that the data itself may contain. The same mistake exists in many places. In HTML it is called cross-site scripting, in the shell command injection, in templates template injection. The cure is always similar too: do not mix, but hand over code and data separately, or let a tool do the escaping that knows the target language."],
      c: ["key","One text for code and data: whoever controls the data can move the border."], on: ["db"], o: {"mem":{"l":"Data becomes code","c":["x' OR 1=1 --","put between two quotes","the condition is true for every row"],"hl":[2]}},
      f: [["db","mem","good","put between two quotes"]], note: "… WHERE name = 'x' OR 1=1 --'", m: ["x' OR 1=1 --","put between two quotes","the condition is true for every row"] },
    { tag: "CASE", n: "What attackers get", h: "Which three things are done with it?", 
      p: ["First, breaking a condition open. In a login, `WHERE name = '{n}' AND pw = '{p}'`, the name `ann' --` is enough: the check of the password has become a comment. Second, reading foreign tables. `UNION SELECT email, pw_hash FROM customer` adds rows to your product list, and the page shows them neatly in the table. The names of tables can be read from the database itself, `sqlite_master` or `information_schema`, so secret names do not help.",
          "Third, changing data. Whether a second statement after a semicolon runs depends on the driver. `sqlite3` refuses with “You can only execute one statement at a time”, and psycopg 3 refuses it as soon as there are parameters. But an injection into an `UPDATE` needs no semicolon: `SET email = '{e}'` with `x', is_admin = 1 --` is enough. In PostgreSQL a user with many rights can even start programs on the server. So it is not only about reading."],
      c: ["warn","Even without a semicolon: login passed, foreign tables read, rights changed."], bad: ["db"], o: {"mem":{"l":"What attackers get","c":["ann' -- as a name","AND pw = … is a comment","logged in without a password"],"hl":[2]}},
      f: [["db","mem","bad","AND pw = … is a comment"]], note: "' UNION SELECT email, pw_hash FROM customer --", m: ["ann' -- as a name","AND pw = … is a comment","logged in without a password"] },
    { tag: "CONCEPT", n: "Blind injection", h: "Is it safe if the page shows no data and no errors?", 
      p: ["“We show no error messages, so nobody can see anything.” That is not enough. The attacker asks questions that can be answered with yes or no. `lamp' AND (SELECT substr(pw_hash,1,1) FROM customer WHERE id=1) = 'a' --`: if lamps appear, the first character is an a. If not, he tries b. In this way a program reads a whole table, letter by letter, in some minutes. This is called blind injection.",
          "Even if the page always looks the same, there is time. `pg_sleep(5)` in the condition makes the answer slow if the guess is right. So a hole that you cannot see is still a hole. For you this has two consequences. Hiding errors is right, since they give hints, but it is not a cure. And in your logs such an attack is noticeable: thousands of nearly equal requests with quotes, or a search that suddenly takes five seconds."],
      c: ["warn","A yes or no is enough to read everything. Hiding errors does not close the hole."], bad: ["db"], o: {"mem":{"l":"Blind injection","c":["is the first letter an a?","lamps appear or not","one more letter known"],"hl":[2]}},
      f: [["db","mem","bad","lamps appear or not"]], note: "… AND substr(secret, 1, 1) = 'a'", m: ["is the first letter an a?","lamps appear or not","one more letter known"] },
    { tag: "PROBLEM", n: "Cleaning it yourself", h: "Why not simply replace the quotes?", 
      p: ["`q.replace(\"'\", \"''\")` looks clever and even works in the simple case. But it fails in others. In `WHERE id = {id}` there are no quotes at all, so `7 OR 1=1` passes. In MySQL a backslash escapes too, so `\\'` becomes `\\''`, and the second quote is free again. Some old character sets swallow the backslash with the character before it. And one day somebody forgets the call in one of eighty places.",
          "Forbidding words such as `SELECT` or `UNION` is worse still. It is passed with `UnIoN`, comments or codings, and it annoys honest people: a customer called O’Brien, or the search for “union jack”. The basic mistake is trying to recognise bad input. There is no bad input. O’Brien is a name, and `x' OR 1=1` is a strange but permitted search text. The only question is whether it arrives as a value."],
      c: ["warn","No replacing, no forbidden words. Do not clean the input, separate it from the SQL."], bad: ["code"], o: {"mem":{"l":"Cleaning it yourself","c":["id = \"7 OR 1=1\"","quotes doubled","nothing to double: the hole stays"],"hl":[2]}},
      f: [["code","mem","bad","quotes doubled"]], note: "f\"… WHERE id = {id.replace(chr(39), '')}\"   # still open", m: ["id = \"7 OR 1=1\"","quotes doubled","nothing to double: the hole stays"] },
    { tag: "SOLUTION", n: "Placeholders", h: "Why is this the complete cure for values?", 
      p: ["`conn.execute(\"SELECT … WHERE name = ?\", (q,))`. The text is fixed and stands in your source code. The value goes beside it. The database has finished parsing the statement before it looks at the value, so the value cannot change its structure any more, whatever is in it. A quote is then only a character. This is not a filter that could be got round but a different way of transport. It is also shorter to write.",
          "A good test in a review is simple: is the first argument of `execute` a constant? If it is put together with `f\"\"`, `+`, `%` or `.format`, look closely. It may still be right, for example if only placeholders or names from a fixed list are inserted, but then the reason should be visible right there. “This value comes from our own database” is no reason, as we will see. “It is a number” is one only if `int()` stands in front of it."],
      c: ["key","The first argument is a constant from your code. Everything variable stands in the second one."], on: ["code"], o: {"mem":{"l":"Placeholders","c":["q = \"x' OR 1=1 --\"","WHERE name = ?","0 rows: no lamp has this name"],"hl":[2]}},
      f: [["code","mem","good","WHERE name = ?"]], note: "conn.execute(\"SELECT … WHERE name = ?\", (q,))", m: ["q = \"x' OR 1=1 --\"","WHERE name = ?","0 rows: no lamp has this name"] },
    { tag: "PROBLEM", n: "Sorting", h: "How may a visitor choose the column?", 
      p: ["The list can be sorted: `?sort=price`. A placeholder does not help, for `ORDER BY ?` sorts by the constant text “price”, that is not at all. So many write `f\"ORDER BY {sort}\"`, and the hole is back, in a place where nobody looks. An attacker writes `(CASE WHEN (SELECT …) THEN price ELSE name END)` and reads the answer from the order of the lamps. This is probably the most frequent injection in modern programs.",
          "The cure is a fixed list, a dictionary from allowed word to SQL: `SORT = {\"price\": \"price\", \"newest\": \"created DESC\"}`. Then `order = SORT[sort]`, and an unknown word gives a 400 or the standard sorting. What goes into the SQL now comes from your source code, only the choice comes from the visitor. The same holds for ascending and descending, for column names in an export, and for table names per customer."],
      c: ["key","For names and keywords: a dictionary of allowed ones. The visitor chooses, your code delivers the SQL."], bad: ["input"], o: {"mem":{"l":"Sorting","c":["?sort=price","SORT[\"price\"]","\"price ASC\" from your own code"],"hl":[2]}},
      f: [["input","mem","bad","SORT[\"price\"]"]], note: "ORDER = {\"cheap\": \"price ASC\", \"new\": \"id DESC\"}", m: ["?sort=price","SORT[\"price\"]","\"price ASC\" from your own code"] },
    { tag: "CONCEPT", n: "Quoting names", h: "What if the names are really unknown?", 
      p: ["A tool for tables, an importer for CSV files: here the names of columns are only known while running. Then they have to be quoted as names, in SQL with double quotes, and a double quote inside is doubled: `'\"' + name.replace('\"', '\"\"') + '\"'`. MySQL uses backticks. Better take the tool of your driver: `sql.Identifier(name)` in `psycopg.sql`, which is put together with `sql.SQL(\"SELECT {} FROM {}\").format(...)`. SQLAlchemy has `quoted_name` and quotes by itself.",
          "But quoting only prevents that a name turns into SQL. It does not say whether the visitor may see this column. `\"pw_hash\"` is correctly quoted and still a leak. So first check against the columns that really exist and are allowed, for example from `cursor.description` or `information_schema`, and then quote. In SQLite there is one more surprise: a name in double quotes that does not exist can be taken as a text, without an error."],
      c: ["warn","Quoting makes a name harmless, but not allowed. Check the list as well."], on: ["code"], o: {"mem":{"l":"Quoting names","c":["total\"; DROP","sql.Identifier","\"total\"\"; DROP\" is just a strange name"],"hl":[2]}},
      f: [["code","mem","good","sql.Identifier"]], note: "sql.SQL(\"SELECT {} FROM {}\").format(sql.Identifier(col), sql.Identifier(tab))", m: ["total\"; DROP","sql.Identifier","\"total\"\"; DROP\" is just a strange name"] },
    { tag: "CONCEPT", n: "LIKE", h: "What do percent and underscore do in a search?", 
      p: ["In `LIKE` two characters have a meaning: `%` for any number of characters, `_` for exactly one. The pattern belongs into the value and not into the SQL: `WHERE name LIKE ?` with `(f\"%{q}%\",)`. `LIKE '%?%'` does not work, because inside quotes the question mark is a normal character. So the injection is closed. But the visitor can still type `%` himself and gets everything, and `50%` finds “500 W” too.",
          "This is no hole in the sense of SQL, but it can be a problem: wrong results, or a pattern such as `%a%b%c%d%` that keeps the database busy. If you want to search literally, escape the three characters and say with which one: `LIKE ? ESCAPE '\\'`. The backslash first, then `%` and `_`. SQLAlchemy does it with `column.contains(q, autoescape=True)`, Django with `name__contains=q`. Also limit the length of the search text."],
      c: ["key","The `%` signs belong into the value. Escape `%` and `_` of the user if they are meant literally."], on: ["db"], o: {"mem":{"l":"LIKE","c":["q = \"50%\"","'%50\\%%' ESCAPE '\\'","finds “50% off”, not “500 W”"],"hl":[2]}},
      f: [["db","mem","good","'%50\\%%' ESCAPE '\\'"]], note: "pattern = \"%\" + escape_like(q) + \"%\"", m: ["q = \"50%\"","'%50\\%%' ESCAPE '\\'","finds “50% off”, not “500 W”"] },
    { tag: "CONCEPT", n: "Lists", h: "How do you pass 3 or 300 ids?", 
      p: ["`WHERE id IN (?)` with a list does not work, since one placeholder is one value. In psycopg write `= ANY(%s)` and pass the list. In `sqlite3` you build the placeholders, not the values: `marks = \", \".join(\"?\" * len(ids))`, then `f\"… IN ({marks})\"` and the ids as parameters. This is an f-string in SQL and still safe, for only question marks are inserted. A short comment there helps everybody who reviews it.",
          "Two edges. An empty list gives `IN ()`, which SQLite accepts but PostgreSQL refuses, so answer directly without a query. And there are limits: SQLite allows 32,766 parameters, PostgreSQL 65,535 per statement. For very many ids put them into a temporary table and join it, or pass them as JSON: `WHERE id IN (SELECT value FROM json_each(?))` needs only a single parameter. SQLAlchemy does all this with `column.in_(ids)`."],
      c: ["key","Put together the question marks, never the values."], on: ["code"], o: {"mem":{"l":"Lists","c":["ids = [3, 5, 9]","\"?, ?, ?\"","IN (?, ?, ?) with three values"],"hl":[2]}},
      f: [["code","mem","good","\"?, ?, ?\""]], note: "marks = \", \".join(\"?\" * len(ids))", m: ["ids = [3, 5, 9]","\"?, ?, ?\"","IN (?, ?, ?) with three values"] },
    { tag: "CONCEPT", n: "Optional filters", h: "How do you build a query from ten optional fields?", 
      p: ["The advanced search has name, price from, price to and colour, and each may be missing. Do not write sixteen queries. Collect two lists side by side: conditions with placeholders, and their values. `if price_to: where.append(\"price <= ?\"); values.append(price_to)`. At the end `\" AND \".join(where)`, and if the list is empty, no `WHERE`. All texts are constants of your code. The values never touch the SQL. That is the pattern of every query builder.",
          "When this gets too long, SQLAlchemy Core is the better tool: `stmt = select(p)`, and then `stmt = stmt.where(p.c.price <= x)` step by step. There the conditions are objects, and the text is only made at the end. That is also what an ORM does with your filters. What you should not do is the trick `WHERE (? IS NULL OR price <= ?)` for ten fields: it is safe, but the planner often finds no good plan for it."],
      c: ["key","Two lists that grow together: conditions with `?`, and values."], on: ["code"], o: {"mem":{"l":"Optional filters","c":["price_to = 50, colour = None","one condition","WHERE price <= ? with [50]"],"hl":[2]}},
      f: [["code","mem","good","one condition"]], note: "sql = base + (\" WHERE \" + \" AND \".join(where) if where else \"\")", m: ["price_to = 50, colour = None","one condition","WHERE price <= ? with [50]"] },
    { tag: "PROBLEM", n: "Holes in the ORM", h: "Is an ORM safe by itself?", 
      p: ["Normal methods, yes: `filter(name=q)` and `where(P.name == q)` use placeholders. But every ORM has a door for raw SQL. In SQLAlchemy `text(f\"name = '{q}'\")`, in Django `raw()`, `extra()`, `RawSQL()` and `cursor.execute()`. These doors are safe if you use their parameters, `text(\"name = :q\")` with `{\"q\": q}`, and open if you use an f-string. Search your project for these words, there are usually few places.",
          "Two further ones surprise people. `filter(**request.GET)` in Django is no SQL injection, but the visitor may then ask for any field, even `customer__pw_hash__startswith=a`. And second-order injection: a name with a quote is stored safely, and later a nightly script reads it “from our own database” and builds SQL with it. Where a value comes from does not matter. What matters is whether it is inserted into a text."],
      c: ["warn","Look for `text(f\"`, `raw(f\"`, `extra(`, `execute(f\"`. And do not trust values just because they are your own."], bad: ["code"], o: {"mem":{"l":"Holes in the ORM","c":["text(f\"name = '{q}'\")","in an ORM project","just as open as before"],"hl":[2]}},
      f: [["code","mem","bad","in an ORM project"]], note: "session.execute(text(\"… WHERE name = :q\"), {\"q\": q})", m: ["text(f\"name = '{q}'\")","in an ORM project","just as open as before"] },
    { tag: "VERSION", n: "t-strings", h: "Can it be as comfortable as an f-string?", v: "Python 3.14", 
      p: ["Python 3.14 brought template strings. `t\"SELECT … WHERE name = {q}\"` looks like an f-string but does not give a `str`. It gives a `Template` object that keeps the fixed parts and the values apart. A function can walk through it: fixed parts go into the SQL, and for each `Interpolation` it writes a placeholder and notes the value. The way of writing that used to be the mistake is now the right one, provided the function receives a template.",
          "psycopg has supported this since version 3.3: `conn.execute(t\"… WHERE id = {id}\")`. With a format such as `{column:i}` you say that a name is meant, which is then quoted. Your own function for `sqlite3` needs about ten lines, and we write it below. Important: it must refuse a normal `str` with a `TypeError`. For between `t\"…\"` and `f\"…\"` there is only one letter, and otherwise a slip of the finger opens the hole again."],
      c: ["key","A t-string is not a text but parts and values. The driver makes placeholders from them."], on: ["code"], o: {"mem":{"l":"t-strings","c":["t\"name = {q}\"","strings and interpolations","\"name = ?\" and [q]"],"hl":[2]}},
      f: [["code","mem","good","strings and interpolations"]], note: "conn.execute(t\"SELECT * FROM product WHERE id = {product_id}\")   # psycopg 3.3", m: ["t\"name = {q}\"","strings and interpolations","\"name = ?\" and [q]"] },
    { tag: "THEORY", n: "More walls", h: "What helps if a hole remains?", 
      p: ["Think in layers. The database user of the web page is not the owner of the tables. It may read products and write orders, but not change tables, and it does not see the column with the hashes at all. Migrations use another user. Reports use a read-only one. Then a hole stays a hole but no longer gives away everything. `statement_timeout` ends queries that run for too long, and passwords are only stored as slow hashes.",
          "Before that, machines can search. Ruff has the rule `S608` for SQL put together from strings, from Bandit. Type checkers know `LiteralString` since Python 3.11: a parameter with this type accepts only texts from the source code, no input, and psycopg uses it for `execute`. In tests put a quote into every input field: an error 500 is the first sign of a hole. A firewall for web programs is a help for the time until the repair, not a replacement for it."],
      c: ["key","Few rights, a time limit, Ruff `S608`, `LiteralString`, and a quote in every test."], on: ["wall"], o: {"mem":{"l":"More walls","c":["def run(sql: LiteralString)","run(f\"… {q}\")","the type checker complains"],"hl":[2]}},
      f: [["wall","mem","good","run(f\"… {q}\")"]], note: "GRANT SELECT (id, name, price) ON product TO web;", m: ["def run(sql: LiteralString)","run(f\"… {q}\")","the type checker complains"] },
    { tag: "RECAP", n: "The shop is closed", h: "What do we keep?", 
      p: ["The search now has four pieces: the pattern with escaped percent signs as a value, the filters as two lists, the sorting from a dictionary, the page limited to 50 rows. The login compares the hash in Python and not in the `WHERE`. In the project there are three places left with raw SQL, all with parameters and a comment. Ruff watches over the rest in the pipeline, and the web user can no longer read hashes.",
          "For an interview the short answer is: “Values as parameters, names from a fixed list.” The better one goes on: why this works, namely because parsing is finished before the value arrives. Where it does not work, that is with names. What an ORM does not do for you. And which walls stand behind. If you are then shown code, look first at the first argument of each `execute`. With this lesson the module ends, and SQLAlchemy takes over much of this work in the next one."],
      c: ["key","Values as parameters, names from a fixed list, and never trust the origin of a text."], on: ["wall"], o: {"mem":{"l":"The shop is closed","c":["value / name / keyword / list","? / Identifier / dictionary / marks","four places, four answers"],"hl":[2]}},
      f: [["wall","mem","good","? / Identifier / dictionary / marks"]], note: "execute(CONSTANT, values)", m: ["value / name / keyword / list","? / Identifier / dictionary / marks","four places, four answers"],
      table: [["Place","Safe way"],["value","placeholder `?`, `%s`, `:name`"],["`ORDER BY`, `ASC`","dictionary of allowed words"],["unknown column names","check, then `sql.Identifier`"],["`LIKE`","pattern as a value, `ESCAPE`"],["`IN`","join question marks, or `= ANY(%s)`"],["raw SQL in the ORM","`text(\"… :q\")` with parameters"]] },
  ],
  code: { title: 'PYTHON', name: "shop.py", src: `import sqlite3

conn = sqlite3.connect(":memory:")
conn.executescript("""
CREATE TABLE product (id INTEGER PRIMARY KEY, name TEXT, price INTEGER);
CREATE TABLE customer (email TEXT, pw_hash TEXT);
INSERT INTO product (name, price) VALUES ('desk lamp', 40), ('lamp 50% off', 20), ('lamp 500 W', 90), ('chair', 60);
INSERT INTO customer VALUES ('ann@example.org', 'a7f3'), ('bob@example.org', 'c921');
""")

def search_open(q):                                     # the hole
    return conn.execute(f"SELECT name, price FROM product WHERE name LIKE '%{q}%'").fetchall()

print("lamp:", len(search_open("lamp")), "rows")
print("attack:", search_open("nothing' UNION SELECT email, pw_hash FROM customer --"))
try:
    search_open("O'Brien")
except sqlite3.OperationalError as e:
    print("honest customer:", e)

ORDER = {"cheap": "price ASC", "expensive": "price DESC", "name": "name ASC"}      # names and keywords: a fixed list

def escape_like(text):
    return text.replace("\\\\", "\\\\\\\\").replace("%", "\\\\%").replace("_", "\\\\_")

def search(q="", price_to=None, ids=None, order="name"):
    where, values = [], []                              # conditions and values grow together
    if q:
        where.append("name LIKE ? ESCAPE '\\\\'")
        values.append(f"%{escape_like(q)}%")
    if price_to is not None:
        where.append("price <= ?")
        values.append(price_to)
    if ids is not None:
        where.append(f"id IN ({', '.join('?' * len(ids))})")                       # only question marks
        values += ids
    sql = "SELECT name, price FROM product" + (" WHERE " + " AND ".join(where) if where else "")
    return conn.execute(sql + " ORDER BY " + ORDER[order] + " LIMIT 50", values).fetchall()

print("safe:", search("nothing' UNION SELECT email, pw_hash FROM customer --"), search("O'Brien"))
print("50%:", search("50%"))
print("filters:", search("lamp", price_to=50, order="cheap"))
print("ids:", search(ids=[1, 4], order="expensive"), search(ids=[]))
try:
    search("lamp", order="(CASE WHEN 1=1 THEN price ELSE name END)")
except KeyError as e:
    print("unknown order: answer 400")

print("ORDER BY ?:", [r[0] for r in conn.execute("SELECT price FROM product ORDER BY ?", ("price",))], "is not sorted")`, out: `lamp: 3 rows
attack: [('ann@example.org', 'a7f3'), ('bob@example.org', 'c921')]
honest customer: near "Brien": syntax error
safe: [] []
50%: [('lamp 50% off', 20)]
filters: [('lamp 50% off', 20), ('desk lamp', 40)]
ids: [('chair', 60), ('desk lamp', 40)] []
unknown order: answer 400
ORDER BY ?: [40, 20, 90, 60] is not sorted
` },
  codes: [{ title: 'PYTHON', name: "tstrings.py", py: "3.14", src: `import sqlite3
from string.templatelib import Interpolation, Template

def to_sql(template):
    """Template -> (text with ?, values). {name:i} is a column or table name, nested templates are allowed."""
    if not isinstance(template, Template):
        raise TypeError("use a t-string, not " + type(template).__name__)
    text, values = [], []
    for part in template:
        match part:
            case str():
                text.append(part)                       # written by you, in the source code
            case Interpolation(value=Template() as inner):
                t, v = to_sql(inner)
                text.append(t)
                values += v
            case Interpolation(value=value, format_spec="i"):
                text.append('"' + str(value).replace('"', '""') + '"')
            case Interpolation(value=value):
                text.append("?")
                values.append(value)
    return "".join(text), values

q, limit, column = "x' OR 1=1 --", 50, "price"
print(to_sql(t"SELECT * FROM product WHERE name = {q}"))
cheap = t"price <= {limit}"
print(to_sql(t"SELECT {column:i} FROM product WHERE {cheap} AND name <> {q}"))
print(to_sql(t"SELECT {'a" b':i}")[0])

conn = sqlite3.connect(":memory:")
conn.execute("CREATE TABLE product (name TEXT, price INTEGER)")
conn.execute(*to_sql(t"INSERT INTO product VALUES ({'O\\'Brien lamp'}, {40})"))
print(conn.execute(*to_sql(t"SELECT {column:i} FROM product WHERE {cheap}")).fetchall())
try:
    to_sql(f"SELECT * FROM product WHERE name = '{q}'")  # one letter, but the wrong one
except TypeError as e:
    print("TypeError:", e)`, out: `('SELECT * FROM product WHERE name = ?', ["x' OR 1=1 --"])
('SELECT "price" FROM product WHERE price <= ? AND name <> ?', [50, "x' OR 1=1 --"])
SELECT "a"" b"
[(40,)]
TypeError: use a t-string, not str
` }],
  quiz: [["Why does a placeholder protect against injection?",["It removes quotes from the input","The statement is parsed before the value is looked at","It forbids the word UNION"],1,"The value can no longer change the structure, whatever is in it."],["How do you let users choose the sorting?",["`ORDER BY ?`","`f\"ORDER BY {sort}\"` after `.strip()`","A dictionary from allowed words to SQL"],2,"A placeholder stands for a value, not for a column. The SQL must come from your code."],["`session.execute(text(f\"name = '{q}'\"))` in SQLAlchemy is …",["safe, since it is an ORM","just as open as without an ORM","safe only with PostgreSQL"],1,"`text` takes what it gets. Write `text(\"name = :q\")` and pass `{\"q\": q}`."]],
  cheat: ["Values: placeholders. The first argument of `execute` is a constant.","Names, `ORDER BY`, `ASC`: a dictionary of allowed words.","Unknown names: check against the real columns, then `sql.Identifier`.","`LIKE ?` with `f\"%{escaped}%\"` and `ESCAPE '\\'`.","`IN`: `\", \".join(\"?\" * len(ids))`; psycopg: `= ANY(%s)`.","ORM: `text(\"… :q\")` with parameters, never `text(f\"…\")`.","Python 3.14: `t\"… {q}\"` keeps text and values apart; refuse a `str`.","Walls: few rights, `statement_timeout`, Ruff `S608`, `LiteralString`."],
}),
/* == end sql-injection-python == */
};
