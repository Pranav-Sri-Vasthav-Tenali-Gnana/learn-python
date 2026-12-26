import { lesson } from '../mk.js';

export default {
/* == pipeline-design == */
'pipeline-design': lesson({
  min: 35,
  learn: ["Explain idempotence and test a load for it","Replace a partition or upsert by key, both in a transaction","Load incrementally with a watermark and an overlap","Handle events that arrive late","Write a run as a function of its date and backfill safely","Check data before it is published"],
  met: ["Input", "Operation", "Result"],
  boxes: [["src","The source","db","the bicycles send rides"],["raw","Raw data","doc","as it arrived, never changed"],["load","The load","gear","one run for one day"],["tab","The table","chart","what the mayor sees"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Twice in the table", h: "Why does a restart do harm?", 
      p: ["Every night at two o’clock a job of the bicycle city fetches the rides of the day before and appends them to a table. On Tuesday the connection breaks halfway through. Kim sees the red mail at seven, presses “run again”, and all is green. At nine the mayor calls: Tuesday had 41,000 rides, almost twice as many as usual. The first half of the day is in the table twice, for the second run began again from the start and *appended* once more.",
          "Kim did nothing wrong. A pipeline **will** be run again: after a crash, after a correction in the code, because somebody clicked twice. If that does harm, every error becomes two errors, and each repair needs a person who thinks along at seven in the morning. This lesson shows how to build a load so that “run it again” is always the right answer. It is a question of design and not of the tool; Airflow and the others, which come afterwards, only start what you have written."],
      c: ["key","A pipeline will be repeated. Build it so that a repetition does no harm."], on: ["load"], o: {"mem":{"l":"Twice in the table","c":["24,000 rides, crash after 17,000","the second run appends all 24,000","41,000 rows in the table"],"hl":[2]}},
      f: [["load","mem","good","the second run appends all 24,000"]], note: "INSERT INTO rides SELECT …     # append: each run adds", m: ["24,000 rides, crash after 17,000","the second run appends all 24,000","41,000 rows in the table"], hub: [["sys","batch-mapreduce"]] },
    { tag: "CONCEPT", n: "Three layers", h: "Where does the data lie on its way?", 
      p: ["Most pipelines have the same three stations. **Raw**: exactly what the source delivered, unchanged, with the time of arrival, as files or in a table. **Clean**: right types, no doubles, uniform names, one row per ride. **Ready**, often called *mart*: sums and tables made for one question, such as rides per day and station. Some call them bronze, silver and gold. Each layer is calculated only from the one before it, never from itself.",
          "The classic order was *ETL*: extract, transform, load, for storage was expensive and only the finished result was kept. Today it is mostly *ELT*: load first, transform afterwards in the database, because storage is cheap. The gain is large. If you find an error in the calculation after three months, you throw away the clean and the ready layer and calculate them again from the raw one. Without raw data you would have to ask the source, and it deleted the old rides long ago."],
      c: ["key","raw → clean → ready. Never change raw data. Everything else can be calculated again."], on: ["raw"], o: {"mem":{"l":"Three layers","c":["error in the calculation since October","delete clean and ready, calculate anew from raw","history repaired without the source"],"hl":[2]}},
      f: [["raw","mem","good","delete clean and ready, calculate anew from raw"]], note: "raw/rides/arrived=2026-12-15/part-0.json", m: ["error in the calculation since October","delete clean and ready, calculate anew from raw","history repaired without the source"] },
    { tag: "THEORY", n: "Idempotent", h: "What does this word really demand?", 
      p: ["An operation is **idempotent** if doing it twice leaves the same state as doing it once. `x = 5` is, `x += 5` is not. The switch of a lift is: whoever presses again changes nothing. For a load it means: after one run, after two, and after a run that broke halfway plus another one, exactly the same rows are in the table. It is about the *state*, not about the work. The second run may well calculate everything again.",
          "Three kinds of loads fulfil it. **Everything anew**: delete the table and write it completely, simple and right as long as it is small enough. **Replace a part**: throw away the day and write the day. **Upsert**: insert each row by its key, or overwrite it if it is there already. A bare append never does. The test is short and belongs into every project: run the load twice, compare the table, and then once with a crash in the middle. Few tests find so much for so little."],
      c: ["key","Twice must give the same as once. Test: run it, run it again, compare."], on: ["load"], o: {"mem":{"l":"Idempotent","c":["DELETE day; INSERT day — run twice","the second run first deletes its own rows","24,000 rows, as after the first"],"hl":[2]}},
      f: [["load","mem","good","the second run first deletes its own rows"]], note: "run(day); a = snapshot(); run(day); assert snapshot() == a", m: ["DELETE day; INSERT day — run twice","the second run first deletes its own rows","24,000 rows, as after the first"] },
    { tag: "SOLUTION", n: "Replace a day", h: "How do you write a day safely?", 
      p: ["The simplest safe pattern: the load is responsible for a **partition**, mostly a day, and replaces it completely. `DELETE FROM rides WHERE day = :day`, then `INSERT` all the rows of this day. Both stand in **one transaction**. If the connection breaks in between, the database takes back the deletion too, and the old state remains. Without a transaction there would be a moment, or after a crash a whole day, in which Tuesday is empty.",
          "With files it works the same way without a database. Write the day into a temporary folder and rename it at the end, for renaming is one step and writing is not. In a store such as S3 there is no real renaming, so table formats like Iceberg are used there, where a new version becomes visible all at once. The condition of the pattern is that a run knows **all** rows of its day. If only a few changed ones arrive, replacing would delete the rest, and then you need an upsert."],
      c: ["key","One run = one partition, replaced as a whole in a transaction. Nobody ever sees half a day."], on: ["tab"], o: {"mem":{"l":"Replace a day","c":["crash between DELETE and INSERT","the transaction is rolled back","the old Tuesday is still there"],"hl":[2]}},
      f: [["tab","mem","good","the transaction is rolled back"]], note: "BEGIN; DELETE … WHERE day = :day; INSERT …; COMMIT;", m: ["crash between DELETE and INSERT","the transaction is rolled back","the old Tuesday is still there"] },
    { tag: "CONCEPT", n: "Upsert", h: "What if only changes arrive?", 
      p: ["A ride is corrected afterwards: the customer complained, the price sinks. The source delivers only this one ride. Now you need a **key** that names the ride for ever, here `ride_id`. `INSERT … ON CONFLICT (ride_id) DO UPDATE SET …` inserts new rides and overwrites known ones; in warehouses the command is called `MERGE`. Whoever sends the same row three times still has it once. The key must come from the source or be calculated from the content. A number that you assign while loading is a new one at each run, and nothing would ever match.",
          "Two traps. If the same ride is contained twice in one delivery, the database must know which row wins, so first keep the newest per key. And an *older* version may arrive after a newer one; so overwrite only if the new row is newer, `WHERE excluded.updated_at > rides.updated_at`. A ride that was deleted at the source does not arrive at all: you have to ask for deletions separately, by a mark such as `deleted_at` or by comparing the keys now and then."],
      c: ["key","Upsert by a natural key, only with newer data. Deletions do not come by themselves."], on: ["tab"], o: {"mem":{"l":"Upsert","c":["ride 7 arrives with 3.20, later with 0.00","ON CONFLICT (ride_id) DO UPDATE","one row, 0.00"],"hl":[2]}},
      f: [["tab","mem","good","ON CONFLICT (ride_id) DO UPDATE"]], note: "… DO UPDATE SET price = excluded.price WHERE excluded.updated_at > rides.updated_at", m: ["ride 7 arrives with 3.20, later with 0.00","ON CONFLICT (ride_id) DO UPDATE","one row, 0.00"] },
    { tag: "CONCEPT", n: "Only what is new", h: "How does a run know where to go on?", 
      p: ["Fetching all 40 million rides every night would be safe and slow. **Incremental** means: only what has changed since the last time. For this the pipeline remembers a **watermark**, the largest `updated_at` that it has seen, and next time asks for `updated_at > :watermark`. The watermark is stored in the same transaction as the data. If it were stored before, a crash would skip rows for ever; if after, in another transaction, some would come twice, which an upsert forgives.",
          "It has a hole that is found late. A transaction of the source sets `updated_at` to 02:00:00 but is committed only at 02:00:05. Your query at 02:00:03 does not see it, takes 02:00:02 as the watermark, and next time asks only for what is later. The row with 02:00:00 is never fetched. So ask with an **overlap**: `updated_at > watermark - 1 hour`. The doubles do no harm, since you upsert. And once a week compare the number of rows with the source, for a column `updated_at` that somebody forgets to set when correcting by hand is no rarity."],
      c: ["key","Watermark = the newest thing seen, stored together with the data. Ask with an overlap and upsert."], on: ["src"], o: {"mem":{"l":"Only what is new","c":["watermark 02:00, a row with 01:59 becomes visible later","without overlap it is never fetched","with one hour of overlap it comes next time"],"hl":[2]}},
      f: [["src","mem","good","without overlap it is never fetched"]], note: "WHERE updated_at > :watermark - interval '1 hour'", m: ["watermark 02:00, a row with 01:59 becomes visible later","without overlap it is never fetched","with one hour of overlap it comes next time"] },
    { tag: "PROBLEM", n: "Late rides", h: "To which day does this ride belong?", 
      p: ["A bicycle was in a tunnel on Tuesday, and sends its ride only on Thursday. There are two times: when it **happened**, *event time*, and when it **arrived**, *processing time*. The mayor asks for the rides *on* Tuesday, so the table has to be grouped by the event time. But whoever calculated Tuesday on Wednesday night did not know this ride. With the time of arrival the numbers would never change again, and they would be wrong: after a network failure Thursday would have twice as many rides.",
          "So store both times. The raw data lies by arrival, the tables count by event. Each night the job looks which *event days* occur in the newly arrived data, and calculates exactly these days anew, today mostly yesterday and a few before. That is why replacing a whole day is so practical. And set a limit with the business: “after seven days a month is closed”, what comes later goes into a separate report. Say it openly in the dashboard: “the last two days are provisional”."],
      c: ["warn","Event time is not arrival time. Count by event, find the affected days by arrival, calculate them anew."], bad: ["src"], o: {"mem":{"l":"Late rides","c":["ride on Tuesday, arrives on Thursday","days touched by the arrivals of Thursday: Wed, Tue","Tuesday is calculated again: +1"],"hl":[2]}},
      f: [["src","mem","bad","days touched by the arrivals of Thursday: Wed, Tue"]], note: "SELECT DISTINCT date(started_at) FROM raw WHERE arrived = :run_day", m: ["ride on Tuesday, arrives on Thursday","days touched by the arrivals of Thursday: Wed, Tue","Tuesday is calculated again: +1"] },
    { tag: "CONCEPT", n: "A run has a date", h: "What is wrong with now()?", 
      p: ["Many jobs contain a line such as `day = date.today() - timedelta(days=1)`. On normal nights it is right. If the run of Tuesday is repeated on Friday, it loads Thursday, and Tuesday stays broken. So a run gets its day **as a parameter**: `load(day)`. The scheduler passes it in, and everything within depends only on it: which files are read, which rows are deleted, what the target is called. Then “Tuesday again” is one call, and it does the same on Friday as it would have on Tuesday.",
          "In a wider sense this is a pure function: same day, same raw data, same code, same result. So avoid other hidden inputs too: `now()` in the SQL, a table of prices that has been changed since, the “current” version of a file. If prices change, store from when to when each one was valid. The time of the run may be noted in a column `loaded_at`, but nothing may be calculated with it. For days also say which time zone they are in, for “Tuesday” begins at different times in different places."],
      c: ["key","The day is a parameter, never `today()`. Same day, same raw data, same result."], on: ["load"], o: {"mem":{"l":"A run has a date","c":["repeat Tuesday’s run on Friday, with today() - 1","loads Thursday","with load(day): Tuesday"],"hl":[2]}},
      f: [["load","mem","good","loads Thursday"]], note: "def load(day: date) -> None: …", m: ["repeat Tuesday’s run on Friday, with today() - 1","loads Thursday","with load(day): Tuesday"] },
    { tag: "CONCEPT", n: "Backfill", h: "How do you fill three years?", 
      p: ["A **backfill** is the calculation of old days: because a table is new, because an error was corrected, or because a column is added. If runs are functions of their day and replace their partition, it is just a loop: `for day in days: load(day)`. No second program, no special path, exactly the code that also runs at night. That is the reward for the last three steps. Many teams have a separate “history script”, and its numbers always differ a little from the nightly ones.",
          "1,000 days still need care. Note which days are done so that you can go on after an interruption. Run several at once, but not so many that the source goes down for the customers, and best begin with the newest days, for people look at those first. Try three days first and compare them with the old result. And do not let the nightly run and the backfill write the same day at the same time: one of the two must wait, by a lock on the partition or by a limit of the scheduler."],
      c: ["key","A backfill is the nightly run in a loop over old days. Newest first, limited in parallel, resumable."], on: ["load"], o: {"mem":{"l":"Backfill","c":["1,000 days, interruption after 400","the list of finished days is stored","goes on with day 401"],"hl":[2]}},
      f: [["load","mem","good","the list of finished days is stored"]], note: "for day in reversed(days): if day not in done: load(day); done.add(day)", m: ["1,000 days, interruption after 400","the list of finished days is stored","goes on with day 401"] },
    { tag: "PROBLEM", n: "Wrong but green", h: "Who notices that data is missing?", 
      p: ["The worst nights are the green ones. The source delivered an empty file, the job loaded 0 rows without an error, and the mayor’s curve goes to zero. Or a column was renamed, and all prices are null. So a run needs **checks**: are there rows at all? As many as on similar days, plus or minus half? Is the key unique? Are required columns filled? Is the newest ride from yesterday? They cost seconds and are written in SQL or by a library, more about it in the lesson Data Quality & Lakehouse.",
          "The order is decisive: check **before** anybody sees the data. *Write, audit, publish*: load into a separate table or version, run the checks there, and only if they hold, exchange it for the visible one. If not, yesterday’s state stays visible, and Kim gets a message. Old numbers with a date are better than wrong ones without. And measure the *freshness* from outside: an alarm “no new data for 26 hours” also fires if the scheduler itself is dead and nobody reports an error any more."],
      c: ["warn","Write → check → publish. An empty file is no success, and a dead scheduler sends no mail."], bad: ["tab"], o: {"mem":{"l":"Wrong but green","c":["0 rows arrive, normally 24,000","the check fails before publishing","yesterday’s state stays, Kim gets a message"],"hl":[2]}},
      f: [["tab","mem","bad","the check fails before publishing"]], note: "assert 0.5 * usual <= count <= 1.5 * usual", m: ["0 rows arrive, normally 24,000","the check fails before publishing","yesterday’s state stays, Kim gets a message"] },
    { tag: "CONCEPT", n: "History", h: "Which district did the station belong to?", 
      p: ["On 1 July the station “Harbour” was moved from the district South to East. The table of stations knows only today’s state, so if you calculate June anew, all its rides suddenly count for East. The report that the mayor printed in June does not match any more, though nobody touched a ride. Tables of this kind, stations, customers, products, are called *dimensions*, and they change slowly. The name of the problem is therefore **slowly changing dimension**, and you will meet it in interviews.",
          "Type 1 overwrites: simple, and the past changes along with it. That is right for correcting a typing error. **Type 2** keeps each version as a row of its own with `valid_from` and `valid_to`. When something changes, the old row is closed and a new one is opened. A ride is then joined with the version that was valid *on its day*. Decide per column which of the two the business wants, and ask before you begin, for a history that nobody recorded cannot be calculated later. A daily copy of the small table is a cheap way to have it anyway."],
      c: ["key","Type 1 overwrites, type 2 keeps versions with valid_from and valid_to. Join by the day of the event."], on: ["tab"], o: {"mem":{"l":"History","c":["ride on 10 June, station moved on 1 July","join with the version valid on 10 June","South, also when calculated today"],"hl":[2]}},
      f: [["tab","mem","good","join with the version valid on 10 June"]], note: "ON s.id = r.station AND r.day >= s.valid_from AND r.day < s.valid_to", m: ["ride on 10 June, station moved on 1 July","join with the version valid on 10 June","South, also when calculated today"] },
    { tag: "TRADE-OFF", n: "Batch or stream?", h: "Must it be every second?", 
      p: ["“We need the data in real time.” Ask what somebody will do differently at 14:03 than at 15:00. For the mayor’s curve once a night is enough. For the question where bicycles are missing right now it is not. In between lies a lot: the same batch job every fifteen minutes, a so-called *micro batch*, satisfies most wishes and stays as simple as before. Real streaming with Kafka and Flink or Spark brings state, watermarks and operation around the clock, and somebody has to get up at night for it.",
          "For small tables choose the simplest way: everything anew each time. It cannot go out of step, deletions come along by themselves, and it needs no watermark. Change to incremental when the time or the money hurts, and keep the full load as a repair button. For copying a whole database there are finished tools, *change data capture* such as Debezium, which reads the log of the database and also sees the deletions. The rule is as always: each step towards “faster” is paid for by complexity."],
      c: ["key","Full load while it is small, incremental when it hurts, streaming only if somebody acts within seconds."], on: ["load"], o: {"mem":{"l":"Batch or stream?","c":["5,000 stations, changed now and then","load all of them every night, 2 s","no watermark, no lost deletions"],"hl":[2]}},
      f: [["load","mem","good","load all of them every night, 2 s"]], note: "full → incremental → micro batch → streaming", m: ["5,000 stations, changed now and then","load all of them every night, 2 s","no watermark, no lost deletions"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["Every run is repeated some day, so make it idempotent: replace a partition in a transaction, or upsert by a natural key. The day comes in as a parameter. Keep the raw data unchanged, then everything else can be calculated anew. Incremental loads need a watermark, an overlap and a comparison now and then. Count by event time, and calculate the days anew that late data touches. Backfill with the same code. Check before you publish, and watch the freshness from outside.",
          "Kim rebuilds the job in an afternoon. The next crash comes in January: half of the day is loaded, the transaction takes it back, the second run replaces the day, and nobody calls. But meanwhile there are eleven jobs, some depend on others, and they are started by cron at times that somebody once guessed: “at three the load is surely finished”. On the first of the month it was not. Something is needed that knows the order. That is the next lesson: Airflow."],
      c: ["key","Parameter day → raw → transaction → check → publish. Then “run it again” is always right."], on: ["tab"], o: {"mem":{"l":"The rules","c":["crash in the middle of the night","rollback, second run replaces the day","24,000 rides, nobody calls"],"hl":[2]}},
      f: [["tab","mem","good","rollback, second run replaces the day"]], note: "load(day) twice == load(day) once", m: ["crash in the middle of the night","rollback, second run replaces the day","24,000 rides, nobody calls"] },
  ],
  code: { title: 'PYTHON', name: "idempotent.py", src: `import sqlite3
from datetime import date

RIDES = {date(2026, 12, 15): [(i, "Town hall" if i % 3 else "Harbour", 10 + i % 50) for i in range(24)]}

class Crash(Exception): pass

def source(day, break_at=None):
    for n, ride in enumerate(RIDES[day]):
        if n == break_at: raise Crash(f"connection lost after {n} rides")
        yield ride

def database():
    db = sqlite3.connect(":memory:", isolation_level=None)                      # we write BEGIN and COMMIT ourselves
    db.execute("CREATE TABLE rides (ride_id INTEGER, day TEXT, station TEXT, minutes INTEGER)")
    return db

def append(db, day, break_at=None):
    for ride in source(day, break_at):
        db.execute("INSERT INTO rides VALUES (?, ?, ?, ?)", (ride[0], day.isoformat(), *ride[1:]))

def replace(db, day, break_at=None):
    db.execute("BEGIN")
    try:
        db.execute("DELETE FROM rides WHERE day = ?", (day.isoformat(),))
        append(db, day, break_at)
    except BaseException:
        db.execute("ROLLBACK"); raise
    db.execute("COMMIT")

def night(load):
    """The first run breaks, the second gets through, and then somebody clicks once more."""
    db, seen, day = database(), [], date(2026, 12, 15)
    for break_at in (17, None, None):
        try: load(db, day, break_at); state = "ok"
        except Crash as e: state = str(e)
        seen.append(db.execute("SELECT count(*) FROM rides").fetchone()[0])
        print(f"  {load.__name__:8} {state:33} rows {seen[-1]}")
    return seen

night(append)
night(replace)`, out: `  append   connection lost after 17 rides    rows 17
  append   ok                                rows 41
  append   ok                                rows 65
  replace  connection lost after 17 rides    rows 0
  replace  ok                                rows 24
  replace  ok                                rows 24
` },
  codes: [{ title: 'PYTHON', name: "late_and_incremental.py", src: `import sqlite3
from collections import Counter

db = sqlite3.connect(":memory:")
db.executescript("""
    CREATE TABLE rides (ride_id INTEGER PRIMARY KEY, started TEXT, price INTEGER, updated INTEGER);
    CREATE TABLE watermark (name TEXT PRIMARY KEY, value INTEGER);
    CREATE TABLE per_day (day TEXT PRIMARY KEY, rides INTEGER, income INTEGER);
""")
# (id, day of the ride, price in cents, changed at, visible to others from): some commits become visible late
SOURCE = [(1, "Tue", 320, 10, 10), (2, "Tue", 150, 19, 23), (3, "Wed", 200, 20, 20), (4, "Tue", 280, 31, 31), (1, "Tue", 0, 33, 33)]

def run(now, overlap):
    with db:                                                                        # data and watermark in one transaction
        mark = (db.execute("SELECT value FROM watermark WHERE name = 'rides'").fetchone() or (0,))[0]
        new = [r[:4] for r in SOURCE if r[3] > mark - overlap and r[4] <= now]
        for ride in new:
            db.execute("""INSERT INTO rides VALUES (?, ?, ?, ?) ON CONFLICT (ride_id) DO UPDATE
                          SET price = excluded.price, updated = excluded.updated WHERE excluded.updated > rides.updated""", ride)
        if new: db.execute("INSERT OR REPLACE INTO watermark VALUES ('rides', ?)", (max(mark, max(r[3] for r in new)),))
        for day in sorted({r[1] for r in new}):                                       # only the days that were touched
            db.execute("INSERT OR REPLACE INTO per_day SELECT started, count(*), sum(price) FROM rides WHERE started = ? GROUP BY started", (day,))
    return [r[0] for r in new]

for overlap in (0, 5):
    db.executescript("DELETE FROM rides; DELETE FROM watermark; DELETE FROM per_day")
    print(f"overlap {overlap}:", [run(now, overlap) for now in (20, 30, 40)], db.execute("SELECT * FROM per_day").fetchall())

before = db.execute("SELECT * FROM per_day").fetchall()
run(40, 5); run(40, 1000)                                                            # again, and once from the beginning
print("the same after more runs:", db.execute("SELECT * FROM per_day").fetchall() == before)

# event time and arrival time
arrivals = [("Tue", "Tue"), ("Tue", "Tue"), ("Tue", "Thu"), ("Wed", "Thu"), ("Thu", "Thu")]   # (ride on, arrived on)
print("by arrival:", dict(Counter(a for _, a in arrivals)), "| by event:", dict(Counter(e for e, _ in arrivals)))
print("days to calculate again on Thursday:", sorted({e for e, a in arrivals if a == "Thu"}))`, out: `overlap 0: [[1, 3], [], [4, 1]] [('Wed', 1, 200), ('Tue', 2, 280)]
overlap 5: [[1, 3], [2, 3], [2, 3, 4, 1]] [('Tue', 3, 430), ('Wed', 1, 200)]
the same after more runs: True
by arrival: {'Tue': 2, 'Thu': 3} | by event: {'Tue': 3, 'Wed': 1, 'Thu': 1}
days to calculate again on Thursday: ['Thu', 'Tue', 'Wed']
` }, { title: 'PYTHON', name: "backfill.py", src: `from datetime import date, timedelta

raw = {date(2026, 12, 1) + timedelta(days=i): [10 * i + k for k in range(3)] for i in range(10)}
table, done, order = {}, set(), []

def load(day, rows):
    """A function of the day alone: replaces the partition, after a check."""
    new = {"rides": len(rows), "minutes": sum(rows)}
    if not rows: raise ValueError(f"{day}: no rows, the old state stays")             # write → check → publish
    table[day] = new

def backfill(first, last, limit=None):
    days = [first + timedelta(days=i) for i in range((last - first).days + 1)]
    for day in reversed(days):                                                         # the newest first
        if day in done: continue
        if limit is not None and len(order) >= limit: return "interrupted"
        load(day, raw[day]); done.add(day); order.append(day.day)
    return "finished"

print(backfill(date(2026, 12, 1), date(2026, 12, 10), limit=4), order)
print(backfill(date(2026, 12, 1), date(2026, 12, 10)), order)
copy = dict(table); load(date(2026, 12, 5), raw[date(2026, 12, 5)])
print("5 December again, table unchanged:", table == copy)

raw[date(2026, 12, 6)] = []                                                            # the source delivers an empty file
try: load(date(2026, 12, 6), raw[date(2026, 12, 6)])
except ValueError as e: print(e, "→", table[date(2026, 12, 6)])

def yesterday(today): return today - timedelta(days=1)                                  # the hidden input
print("Tuesday’s run, repeated on Friday, loads:", yesterday(date(2026, 12, 18)).strftime("%A"))`, out: `interrupted [10, 9, 8, 7]
finished [10, 9, 8, 7, 6, 5, 4, 3, 2, 1]
5 December again, table unchanged: True
2026-12-06: no rows, the old state stays → {'rides': 3, 'minutes': 153}
Tuesday’s run, repeated on Friday, loads: Thursday
` }, { title: 'PYTHON', name: "nightly.py", norun: true, src: `# one run = one day; started by the scheduler as: python nightly.py 2026-12-15
import sys
from datetime import date
import polars as pl, psycopg

def load(day: date) -> None:
    raw = f"s3://city/raw/rides/arrived={day}/"
    save_unchanged(fetch_from_source(day), raw)                       # 1. raw, exactly as it came
    touched = pl.scan_ndjson(raw + "*.json").select(pl.col("started_at").dt.date().unique()).collect().to_series()

    with psycopg.connect(DSN) as db, db.transaction():                 # 2. all or nothing
        db.execute("SELECT pg_advisory_xact_lock(hashtext('rides'))")   # no backfill at the same time
        for event_day in touched:                                       # late rides touch older days
            clean = (pl.scan_ndjson("s3://city/raw/rides/**/*.json")
                       .filter(pl.col("started_at").dt.date() == event_day)
                       .sort("updated_at").unique("ride_id", keep="last", maintain_order=True)
                       .collect())
            check(clean, event_day)                                     # 3. raises: nothing gets visible
            db.execute("DELETE FROM rides WHERE day = %s", (event_day,))
            with db.cursor().copy("COPY rides FROM STDIN") as copy:
                for row in clean.iter_rows(): copy.write_row(row)

def check(rides: pl.DataFrame, day: date) -> None:
    usual = usual_number(day)                                           # the same weekday, the last four weeks
    if not 0.5 * usual <= len(rides) <= 1.5 * usual: raise ValueError(f"{day}: {len(rides)} rides, usually {usual}")
    if rides["price"].null_count(): raise ValueError(f"{day}: price is missing")

if __name__ == "__main__":
    load(date.fromisoformat(sys.argv[1]))                               # never date.today() in here` }],
  quiz: [["What makes a load idempotent?",["It runs only once a day","Running it again leaves the same state as running it once","It never fails"],1,"Replace a partition or upsert by a key. A bare append does not do it."],["A ride of Tuesday arrives on Thursday. To which day does it count?",["To Tuesday, and Tuesday is calculated again","To Thursday, since it arrived then","To no day, it is too late"],0,"Count by event time. The arrivals tell which days are touched."],["Why does a run get its day as a parameter?",["It is faster than today()","The database demands it","Then a repetition days later still loads the right day"],2,"And a backfill becomes a simple loop."]],
  cheat: ["Idempotent: twice = once. Test it: run, run again, compare, and once with a crash.","Replace a partition: `BEGIN; DELETE … WHERE day = :day; INSERT …; COMMIT;`","Upsert: `ON CONFLICT (ride_id) DO UPDATE … WHERE excluded.updated_at > rides.updated_at`.","Layers: raw (unchanged) → clean → ready. Calculate anew from raw.","Incremental: watermark in the same transaction, ask with an overlap, compare counts now and then.","Event time for counting, arrival time for finding the days to calculate again.","`load(day)`, no `today()`. Backfill = loop over old days, newest first, list of finished days.","Write → check → publish. Alarm on freshness from outside."],
}),
/* == end pipeline-design == */
/* == airflow == */
'airflow': lesson({
  min: 36,
  learn: ["Describe a pipeline as a DAG and name the parts of Airflow","Say which date a run gets, in Airflow 2 and in Airflow 3","Use catchup, backfill, retries and trigger rules on purpose","Pass small values by XCom and large ones by a path","Wait without blocking a worker","Avoid the typical errors, and test a DAG"],
  met: ["Input", "Operation", "Result"],
  boxes: [["dag","The DAG file","code","which task after which"],["sched","The scheduler","clock","what is due now?"],["work","The workers","server","run the tasks"],["meta","The database","db","state of every run"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Eleven lines of cron", h: "Why did the report show old numbers?", 
      p: ["The bicycle city has eleven nightly jobs in a crontab. At two the rides are loaded, at three the weather, at four the report is calculated from both. The times are guesses. On the first of the month there are more rides, the load takes until twenty past four, and the report calculates with the numbers of the day before. No program has failed. Cron knows only the clock: it does not know that the report needs the rides, and it does not notice when a job never ran.",
          "What is missing is an **orchestrator**: a program that knows the order, starts a task when the ones before it have succeeded, repeats what failed, and shows on a page what happened when. **Apache Airflow** is the best known one, written in Python, begun at Airbnb in 2014. It does not calculate anything itself. It says “now you” to jobs that do the work elsewhere, in a database, in Spark, in a container. This lesson uses Airflow 3 and says where version 2, which you will still meet in many companies, differs."],
      c: ["key","Cron knows the time. An orchestrator knows the dependencies, repeats, and remembers."], on: ["sched"], o: {"mem":{"l":"Eleven lines of cron","c":["load ends at 4:20, report starts at 4:00","cron looks only at the clock","report with yesterday’s numbers"],"hl":[2]}},
      f: [["sched","mem","good","cron looks only at the clock"]], note: "0 2 * * * load   ·   0 4 * * * report     # and hope", m: ["load ends at 4:20, report starts at 4:00","cron looks only at the clock","report with yesterday’s numbers"] },
    { tag: "CONCEPT", n: "The DAG", h: "How do you write down an order?", 
      p: ["You describe the tasks and arrows in a Python file: `load_rides >> report`. The whole is a **DAG**, a directed acyclic graph: arrows have a direction, and no way leads back to its beginning, because otherwise nobody could start. With the decorators `@dag` and `@task` it looks like ordinary Python. If you call `report(load_rides())`, no ride is loaded yet: the call creates an arrow. Airflow reads the file, notes the graph, and starts the tasks later, each on its own, perhaps on different computers.",
          "This is the thought that beginners miss: the file is a **description** and not the program that runs at night. Code in the function of a task runs in the night on a worker. Code outside, at the top level, runs each time Airflow reads the file, and that is about every thirty seconds. Tasks share no memory. A variable that one task sets does not exist in the next. Every task should be a whole, repeatable step: if it breaks, only it is started again and not everything before it."],
      c: ["key","The file describes the graph. Task functions run later, each alone. Top-level code runs at every reading."], on: ["dag"], o: {"mem":{"l":"The DAG","c":["report(load_rides()) in the DAG file","creates an arrow, loads nothing","load_rides → report"],"hl":[2]}},
      f: [["dag","mem","good","creates an arrow, loads nothing"]], note: "[load_rides(), load_weather()] >> report()", m: ["report(load_rides()) in the DAG file","creates an arrow, loads nothing","load_rides → report"] },
    { tag: "THEORY", n: "The parts", h: "Who does what?", 
      p: ["Five parts work together. The **DAG processor** reads the files. The **scheduler** looks what is due and whose predecessors are finished, and gives these tasks to the *executor*. The **workers** run them: as processes on the same machine (`LocalExecutor`), on fixed machines with a queue (Celery), or each in a pod of its own (Kubernetes). The **API server** shows the page and answers the workers. And the **metadata database**, PostgreSQL, holds the state of every run and every task. A fifth helper, the *triggerer*, waits; more about it later.",
          "Since Airflow 3 workers no longer talk to the metadata database but only to the API server. So foreign code in a task can no longer change the state of all pipelines, and workers may even stand in another network. For you it means that old tricks which read Airflow’s tables from a task do not work any more. In interviews draw this picture and add what happens when one part dies: if the scheduler is down, running tasks finish, but nothing new begins. That is the reason for a watch from outside, as in the last lesson."],
      c: ["key","Processor reads, scheduler decides, worker runs, database remembers, API server shows. The triggerer waits."], on: ["meta"], o: {"mem":{"l":"The parts","c":["the scheduler dies at 2:30","running tasks finish, nothing new starts","no error mail: watch it from outside"],"hl":[2]}},
      f: [["meta","mem","good","running tasks finish, nothing new starts"]], note: "api-server · scheduler · dag-processor · triggerer · workers", m: ["the scheduler dies at 2:30","running tasks finish, nothing new starts","no error mail: watch it from outside"] },
    { tag: "THEORY", n: "The date of a run", h: "Which day is Tuesday’s run?", 
      p: ["Every run has a **logical date**, and in templates `{{ ds }}` is this date as text. It is *not* the time of the clock: if you repeat the run of the 15th in January, it stays the 15th. Exactly this is the parameter `day` of the last lesson. The confusion comes from the question *which* date. In Airflow 2 a daily run stood for an **interval**. The run for the 15th covered the 15th from midnight to midnight, so it could begin only when the day was over: at 00:00 on the *16th*, with the logical date 15.",
          "In Airflow 3 a cron expression means by default simply a moment. The run that begins on the 16th at 00:00 has the logical date **16**. After an upgrade the same `{{ ds }}` suddenly names another day, and a job loads the empty new day instead of the full old one, without any error. So say what you mean: either choose the interval on purpose, with `CronDataIntervalTimetable`, and use `data_interval_start`; or take the moment and calculate the day before. And a run that was started by hand or by data may have no logical date at all."],
      c: ["key","Airflow 2: logical date = start of the interval, the run begins at its end. Airflow 3: logical date = moment of the start."], on: ["sched"], o: {"mem":{"l":"The date of a run","c":["daily run that starts on 16 December at 00:00","{{ ds }} in Airflow 2: 2026-12-15","in Airflow 3 by default: 2026-12-16"],"hl":[2]}},
      f: [["sched","mem","good","{{ ds }} in Airflow 2: 2026-12-15"]], note: "schedule=CronDataIntervalTimetable(\"0 0 * * *\", timezone=\"Europe/Berlin\")", m: ["daily run that starts on 16 December at 00:00","{{ ds }} in Airflow 2: 2026-12-15","in Airflow 3 by default: 2026-12-16"] },
    { tag: "CONCEPT", n: "Catchup and backfill", h: "What happens with missed days?", 
      p: ["A DAG has a `start_date`. If it lies three months back and `catchup=True`, Airflow starts a run for every missed day at once, 90 of them. That was the default until version 2, and many a team has shot down its own database by switching on a new DAG. Since **3.0 the default is `catchup=False`**: only the newest run starts. If you *want* the old days, ask for a **backfill**, on the page or by `airflow backfill create --dag-id rides --from-date … --to-date …`, and say how many runs may go at the same time.",
          "This only works if tasks take their day from the context and replace their partition. Then the backfill is the loop from the last lesson, and Airflow keeps the list of finished days. `max_active_runs=1` prevents two days from running side by side when they touch the same table. With `depends_on_past=True` a day waits for the success of the day before. That is sometimes necessary, for a running balance for example, but one red day then stops everything after it, so use it rarely."],
      c: ["key","`catchup=False` is the default since 3.0. Old days come by a backfill, with a limit."], on: ["sched"], o: {"mem":{"l":"Catchup and backfill","c":["start_date three months ago, catchup=True","90 runs at once","the source goes down"],"hl":[2]}},
      f: [["sched","mem","good","90 runs at once"]], note: "@dag(schedule=\"@daily\", start_date=datetime(2026, 9, 1), catchup=False, max_active_runs=1)", m: ["start_date three months ago, catchup=True","90 runs at once","the source goes down"] },
    { tag: "CONCEPT", n: "When a task fails", h: "Repeat, skip or go on?", 
      p: ["Most errors at night are short: the source is just being restarted. So give each task `retries=3` and `retry_delay=timedelta(minutes=5)`, with `retry_exponential_backoff=True` the pauses grow. An `execution_timeout` ends a task that hangs, for without it a dead connection blocks a place for ever. If an error cannot get better by waiting, such as a wrong password or a broken file, raise `AirflowFailException`: then there are no further attempts and Kim learns of it at once.",
          "If a task finally fails, those behind it become `upstream_failed` and do not run. The **trigger rule** decides it. The default is `all_success`. Cleaning up should run in any case: `all_done`. A joint step after a branch, where one side was skipped, needs `none_failed_min_one_success`, otherwise it is skipped as well, a classic. Beware of a cleaning task with `all_done` at the end: the result of a run is decided by its last tasks, so it can make a failed night green. Then the failure must be reported by another task."],
      c: ["key","retries + timeout for what passes, AirflowFailException for what does not. The trigger rule says when a task runs."], on: ["work"], o: {"mem":{"l":"When a task fails","c":["load fails three times","report: upstream_failed, clean-up with all_done: runs","the run is green although nothing was loaded"],"hl":[2]}},
      f: [["work","mem","good","report: upstream_failed, clean-up with all_done: runs"]], note: "@task(retries=3, retry_delay=timedelta(minutes=5), execution_timeout=timedelta(hours=1))", m: ["load fails three times","report: upstream_failed, clean-up with all_done: runs","the run is green although nothing was loaded"] },
    { tag: "PROBLEM", n: "XCom", h: "How does a table get to the next task?", 
      p: ["Not at all. What a `@task` function returns goes as an **XCom** into the metadata database and is given to the next one, turned into JSON. That is meant for small things: a path, a number of rows, a date. Whoever returns a DataFrame with a million rows fills the database that Airflow itself lives on, and the page becomes slow for everybody. In small tests it works wonderfully, and that makes it so treacherous.",
          "So: put data into a store and pass on the **address**. The task writes `s3://city/clean/rides/day=2026-12-15/` and returns this path. This has a second advantage: if the next task fails, the data lies there, can be looked at, and need not be calculated again. Do not write into `/tmp` either, since the next task may run on another machine. There is an XCom *backend* that moves large values to a store by itself. It makes life easier, but the clear way is to name the place yourself. And secrets never belong into an XCom, for everybody can read it on the page."],
      c: ["warn","XCom is for addresses and numbers, not for tables. Tasks may run on different machines."], bad: ["meta"], o: {"mem":{"l":"XCom","c":["return df with 1 million rows","becomes JSON in the metadata database","Airflow slow for all: return the path"],"hl":[2]}},
      f: [["meta","mem","bad","becomes JSON in the metadata database"]], note: "return f\"s3://city/clean/rides/day={day}/\"", m: ["return df with 1 million rows","becomes JSON in the metadata database","Airflow slow for all: return the path"] },
    { tag: "CONCEPT", n: "Waiting", h: "How do you wait for a file?", 
      p: ["The weather service delivers its file between one and five o’clock. A **sensor** is a task that looks again and again until something is there. In the mode `poke` it occupies a place on a worker the whole time, for four hours of doing nothing. With sixteen places and twenty waiting sensors nothing else runs any more, and if they wait for tasks that cannot start *because of it*, everything stands still for ever. That is called a sensor deadlock.",
          "Two remedies. `mode=\"reschedule\"` gives the place back between two looks. Better still is **deferrable**: the task hands its waiting to the *triggerer* and ends. This is a single process with an asyncio loop, and it can wait for thousands of things at once, as you know from the lesson on asyncio. When the file is there, the task goes on. Always set a `timeout`, because the default is seven days. And ask first whether you need to wait at all: if the sender can report, or another DAG produces the file, there is a better way, two steps further on."],
      c: ["key","A sensor in the mode poke blocks a worker. Use deferrable=True or reschedule, and always a timeout."], on: ["work"], o: {"mem":{"l":"Waiting","c":["16 places, 20 sensors in the mode poke","all places wait","nothing can start any more: deadlock"],"hl":[2]}},
      f: [["work","mem","good","all places wait"]], note: "S3KeySensor(task_id=\"weather\", bucket_key=\"…\", deferrable=True, timeout=4 * 3600)", m: ["16 places, 20 sensors in the mode poke","all places wait","nothing can start any more: deadlock"] },
    { tag: "CONCEPT", n: "Many at once", h: "How do 300 stations run side by side?", 
      p: ["For each station a small report: 300 times the same task with another value. `make_report.expand(station=stations())` creates one task per element, and the number is known only at run time. This is **dynamic task mapping**. Each one has its own log and its own repetitions. If number 217 fails, only 217 is started again. A `for` loop within one task would be shorter, but would begin with station 1 again after an error. A loop at the top level that asks the database for the stations would ask at every reading of the file.",
          "Then the brakes, for 300 simultaneous questions kill a database. `max_active_tis_per_dag=10` limits this task. A **pool**, for example “city database, 5 places”, limits all tasks of all DAGs that use it, and that is the right tool for protecting a shared source. Do not exaggerate the splitting either: each task costs a few seconds of start-up and several rows in the database. 40 million rides are not 40 million tasks. The rule of thumb: a task should work for minutes and not for milliseconds."],
      c: ["key","`.expand()` makes one task per element, each repeatable on its own. Pools protect shared sources."], on: ["work"], o: {"mem":{"l":"Many at once","c":["300 stations, one fails","with mapping","1 task again instead of 300"],"hl":[2]}},
      f: [["work","mem","good","with mapping"]], note: "make_report.partial(day=day).expand(station=stations())", m: ["300 stations, one fails","with mapping","1 task again instead of 300"] },
    { tag: "VERSION", n: "Assets", h: "Must it always be the clock?", v: "Airflow 3.0", 
      p: ["The report should not run at four but **when the rides are new**. So name the data: `rides = Asset(\"s3://city/clean/rides\")`. The loading task declares `outlets=[rides]`, and the DAG of the report has `schedule=[rides]`. When the loading task succeeds, the asset counts as renewed, and the report starts. With two assets it waits for both; with `|` one is enough. This connects DAGs of different teams without one having to know the times of the other. In version 2 it was called *Dataset*.",
          "Airflow does not look into the store. It believes the task that says “I have renewed this”. If somebody copies a file there by hand, nothing happens, unless an *asset watcher* listens to a queue for it. Version 3 has turned the idea into a style of its own: `@asset(schedule=\"@daily\")` above a function makes a DAG with one task that produces exactly this piece of data. Since 3.2 an asset can be renewed in **partitions**, so that only the changed day is calculated again. So Airflow comes closer to Dagster, the topic of the next lesson."],
      c: ["key","`outlets=[asset]` and `schedule=[asset]`: a DAG starts when its data is new. Airflow believes the report of the task."], on: ["dag"], o: {"mem":{"l":"Assets","c":["load finishes at 4:20","asset rides renewed","the report starts at 4:20, not at 4:00"],"hl":[2]}},
      f: [["dag","mem","good","asset rides renewed"]], note: "@dag(schedule=[rides, weather])     # waits for both", m: ["load finishes at 4:20","asset rides renewed","the report starts at 4:20, not at 4:00"] },
    { tag: "PROBLEM", n: "Typical errors", h: "What goes wrong in nearly every team?", 
      p: ["**Work at the top level.** `stations = query(\"SELECT …\")` beside the DAG runs every thirty seconds, day and night, and if the database is down the whole DAG disappears from the page. Put it into a task, and heavy imports such as pandas into the function. **A moving start:** `start_date=datetime.now()` never works, as the first interval never ends. Give a fixed date with a time zone. **The clock in the task:** `date.today()` instead of the logical date makes every repetition wrong, you know that.",
          "**Airflow as the calculating machine.** A worker with 4 GB that loads 40 million rides into pandas dies, and with it the neighbours on the same machine. Let the database or Spark calculate and Airflow only start it. **One giant task**, `run_everything`, which gives up all advantages. **Variables and connections** read at the top level: again a query per reading; use the template `{{ var.value.x }}`. And **changing a DAG while it runs**: since version 3 Airflow stores versions of a DAG, so a run is shown as it was; in version 2 the past looked as if it had always had the new tasks."],
      c: ["warn","No queries at the top level, a fixed start_date, no today(), no heavy calculation in the worker."], bad: ["dag"], o: {"mem":{"l":"Typical errors","c":["SELECT at the top level of the file","2 readings a minute, 24 h","2,880 queries a day for nothing"],"hl":[2]}},
      f: [["dag","mem","bad","2 readings a minute, 24 h"]], note: "start_date=pendulum.datetime(2026, 1, 1, tz=\"Europe/Berlin\")", m: ["SELECT at the top level of the file","2 readings a minute, 24 h","2,880 queries a day for nothing"] },
    { tag: "INTERVIEW", n: "Test and compare", h: "How do you know that it works?", 
      p: ["Three layers. The logic stands in ordinary functions, `load(day)`, without Airflow, and has ordinary tests. Then a test that all DAG files can be **read**: it loads them and checks that there are no import errors, no circle, an owner and retries everywhere. It takes seconds and finds most of what otherwise breaks after deployment. And `dag.test()` runs a whole DAG in one process without a scheduler, good for the debugger. In operation the DAG files come from Git, never by hand onto the server.",
          "And when *not* Airflow? For one job at night cron or a cloud scheduler is enough, plus a watch from outside. For steps within a web request take a task queue such as Celery, since Airflow needs seconds to start a task. For long business processes that wait for people, Temporal. If your team thinks in tables rather than in tasks, look at Dagster. Airflow’s strength is its age: there is a ready *provider* for nearly every system, every cloud offers it as a service, and you will find people who know it."],
      c: ["key","Logic without Airflow, a test that reads all DAGs, dag.test() for the whole. Not for single jobs and not for milliseconds."], on: ["dag"], o: {"mem":{"l":"Test and compare","c":["a typing error in an import","the test reads all DAG files","red in the pull request, not at two in the night"],"hl":[2]}},
      f: [["dag","mem","good","the test reads all DAG files"]], note: "assert not DagBag(include_examples=False).import_errors", m: ["a typing error in an import","the test reads all DAG files","red in the pull request, not at two in the night"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["A DAG file describes tasks and arrows; it is read all the time, so nothing heavy belongs at the top level. Every run has a logical date, and tasks take their day only from it. Know whether your version means the beginning of the interval or the moment of the start. `catchup=False`, and old days by a backfill. Repetitions, timeouts and suitable trigger rules. XCom for addresses, data into a store. Wait deferrable, protect sources by pools, start by assets instead of guessed times.",
          "The eleven lines of cron have become four DAGs. On the first of the month the load again takes until twenty past four. The report waits, starts at 4:21, and the mayor sees the right numbers at eight. Kim is content, but notices something: when somebody asks “where does this number come from, and is it up to date?”, Airflow shows green *tasks* and not *data*. There are tools that begin with the table instead of the task. The next lesson looks at Dagster, Prefect and dbt."],
      c: ["key","Arrows instead of times, a logical date instead of today(), addresses instead of tables."], on: ["work"], o: {"mem":{"l":"The rules","c":["first of the month, load until 4:20","report waits for it","right numbers at eight"],"hl":[2]}},
      f: [["work","mem","good","report waits for it"]], note: "load(day) → check → publish, and Airflow only says “now you”", m: ["first of the month, load until 4:20","report waits for it","right numbers at eight"] },
  ],
  code: { title: 'PYTHON', name: "mini_airflow.py", src: `from datetime import date

class Fail(Exception): "no further attempts"

class Dag:
    """Tasks, arrows, attempts, trigger rules: what a scheduler decides."""
    def __init__(self): self.tasks = {}
    def task(self, after=(), retries=0, rule="all_success"):
        def register(f): self.tasks[f.__name__] = (f, tuple(after), retries, rule); return f
        return register

    def order(self):
        done, order = set(), []
        while len(order) < len(self.tasks):
            ready = [t for t, (_, after, *_) in self.tasks.items() if t not in done and set(after) <= done]
            if not ready: raise ValueError(f"circle: {sorted(set(self.tasks) - done)}")
            order += ready; done |= set(ready)
        return order

    def run(self, day, state=None):
        state, xcom = dict(state or {}), {}
        for name in self.order():
            f, after, retries, rule = self.tasks[name]
            if state.get(name) == "success": continue                           # finished earlier, not again
            before = [state[a] for a in after]
            if rule == "all_success" and any(s != "success" for s in before):
                state[name] = "upstream_failed"; continue
            for attempt in range(1, retries + 2):
                try: xcom[name] = f(day, xcom); state[name] = "success"; break
                except Fail: state[name] = f"failed after {attempt}"; break
                except Exception: state[name] = f"failed after {attempt}"
        return state

dag, tries = Dag(), []

@dag.task(retries=3)
def load_rides(day, xcom):
    tries.append(day)
    if len(tries) < 3: raise ConnectionError                                     # the source is just being restarted
    return f"s3://city/clean/rides/day={day}/"                                    # the address, not the table

@dag.task(retries=3)
def load_weather(day, xcom):
    if day.day == 16: raise Fail("wrong password")                               # waiting would not help
    return "weather.json"

@dag.task(after=["load_rides", "load_weather"])
def report(day, xcom): return "report from " + xcom["load_rides"]

@dag.task(after=["report"], rule="all_done")
def clean_up(day, xcom): return "cleaned"

print("order:", dag.order())
print("15 December:", dag.run(date(2026, 12, 15)), "| attempts to load:", len(tries))
night = dag.run(date(2026, 12, 16))
print("16 December:", night)
print("the last task decides, so the run looks", "green" if night["clean_up"] == "success" else "red")

circle = Dag()
@circle.task(after=["b"])
def a(day, xcom): pass
@circle.task(after=["a"])
def b(day, xcom): pass
try: circle.order()
except ValueError as e: print(e)`, out: `order: ['load_rides', 'load_weather', 'report', 'clean_up']
15 December: {'load_rides': 'success', 'load_weather': 'success', 'report': 'success', 'clean_up': 'success'} | attempts to load: 3
16 December: {'load_rides': 'success', 'load_weather': 'failed after 1', 'report': 'upstream_failed', 'clean_up': 'success'}
the last task decides, so the run looks green
circle: ['a', 'b']
` },
  codes: [{ title: 'PYTHON', name: "dates.py", src: `from datetime import datetime, timedelta

DAY = timedelta(days=1)

def airflow_2(start):
    """The run covers an interval and begins when it is over. Its date is the beginning of the interval."""
    return {"starts at": start, "logical date": start - DAY, "interval": (start - DAY, start)}

def airflow_3(start):
    """A cron expression is a moment by default (CronTriggerTimetable)."""
    return {"starts at": start, "logical date": start, "interval": (start, start)}

start = datetime(2026, 12, 16)
for version in (airflow_2, airflow_3):
    run = version(start)
    print(f"{version.__name__}: starts {run['starts at']:%d %b %H:%M}, ds = {run['logical date']:%Y-%m-%d}, "
          f"interval {run['interval'][0]:%d %b} to {run['interval'][1]:%d %b}")

def runs(first, now, catchup):
    """Which runs start when a DAG with an old start_date is switched on?"""
    due, t = [], first + DAY
    while t <= now: due.append(t); t += DAY
    return due if catchup else due[-1:]

first, now = datetime(2026, 9, 17), datetime(2026, 12, 16, 9)
print("catchup=True:", len(runs(first, now, True)), "runs at once | catchup=False:", len(runs(first, now, False)))

# places on the workers: sensors that wait and occupy, or that hand over their waiting
def simulate(places, sensors, arrives, work, deferrable):
    """Each sensor waits for a file; \`work\` tasks of one hour produce it. Returns the hour in which all is finished."""
    waiting, todo, hour = sensors, work, 0
    while waiting or todo:
        free = places if deferrable else places - min(places, waiting)
        if not free and todo: return "deadlock"
        todo -= min(free, todo); hour += 1
        if not todo and hour >= arrives: waiting = 0
    return f"finished after {hour} h"
print("16 places, 20 sensors | poke:", simulate(16, 20, 2, 32, False), "| deferrable:", simulate(16, 20, 2, 32, True))
print("queries by a SELECT at the top level, read every 30 s:", 24 * 60 * 2, "a day")`, out: `airflow_2: starts 16 Dec 00:00, ds = 2026-12-15, interval 15 Dec to 16 Dec
airflow_3: starts 16 Dec 00:00, ds = 2026-12-16, interval 16 Dec to 16 Dec
catchup=True: 90 runs at once | catchup=False: 1
16 places, 20 sensors | poke: deadlock | deferrable: finished after 2 h
queries by a SELECT at the top level, read every 30 s: 2880 a day
` }, { title: 'PYTHON', name: "rides_dag.py", norun: true, src: `# Airflow 3: dags/rides.py
from datetime import timedelta
import pendulum
from airflow.sdk import Asset, dag, task
from airflow.timetables.interval import CronDataIntervalTimetable

rides, weather = Asset("s3://city/clean/rides"), Asset("s3://city/clean/weather")

@dag(
    schedule=CronDataIntervalTimetable("0 2 * * *", timezone="Europe/Berlin"),       # the interval, on purpose
    start_date=pendulum.datetime(2026, 1, 1, tz="Europe/Berlin"),
    catchup=False, max_active_runs=1,
    default_args={"retries": 3, "retry_delay": timedelta(minutes=5), "retry_exponential_backoff": True,
                  "execution_timeout": timedelta(hours=1), "owner": "kim"},
)
def load_rides():
    @task
    def fetch(data_interval_start=None) -> str:
        from city.rides import fetch_raw                                            # heavy imports within the task
        return fetch_raw(data_interval_start.date())                                # returns the path

    @task(pool="city_database", outlets=[rides])
    def load(path: str, data_interval_start=None) -> int:
        from city.rides import load
        return load(data_interval_start.date(), path)                               # replaces the day, checks, publishes

    @task(trigger_rule="all_done")
    def clean_up(): ...

    n = load(fetch())
    n >> clean_up()

@dag(schedule=[rides, weather], start_date=pendulum.datetime(2026, 1, 1), catchup=False)
def reports():
    @task
    def stations() -> list[str]: ...

    @task(max_active_tis_per_dag=10)
    def make_report(station: str): ...

    make_report.expand(station=stations())                                          # one task per station

load_rides(); reports()

# tests/test_dags.py
def test_all_dags_can_be_read():
    from airflow.dag_processing.dagbag import DagBag                            # airflow.models in older versions
    bag = DagBag("dags", include_examples=False)
    assert not bag.import_errors
    assert all(t.retries >= 1 for d in bag.dags.values() for t in d.tasks)` }],
  quiz: [["A daily run starts on 16 December at 00:00. What is `{{ ds }}` in Airflow 3 with a plain cron schedule?",["2026-12-15","2026-12-16","The date of today, whenever it is repeated"],1,"The moment is the logical date. In Airflow 2 it was the beginning of the interval, the 15th."],["What do you return from a task that has written a table with a million rows?",["The path to it","The DataFrame","A list of rows"],0,"XComs lie in the metadata database. Data belongs into a store."],["A query stands at the top level of a DAG file. When does it run?",["Once when Airflow starts","When the task is started","At each reading of the file, about every 30 seconds"],2,"The file is read again and again. Put the query into a task."]],
  cheat: ["`@dag(schedule=…, start_date=fixed, catchup=False, max_active_runs=1)`, `@task(retries=3, execution_timeout=…)`.","Logical date: Airflow 2 = start of the interval, Airflow 3 = moment of the start. Never `today()`.","Old days: `airflow backfill create --dag-id … --from-date … --to-date …`.","Trigger rules: `all_success` (default), `all_done` (clean up), `none_failed_min_one_success` (after a branch).","XCom: paths and numbers. Data into S3 or a table.","Sensors: `deferrable=True` or `mode=\"reschedule\"`, with a `timeout`.","`.expand(station=…)`: one task per element; `pool=` protects a source.","Assets: `outlets=[rides]` → `schedule=[rides]`. Test: no `import_errors`, `dag.test()`."],
}),
/* == end airflow == */
};
