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
};
