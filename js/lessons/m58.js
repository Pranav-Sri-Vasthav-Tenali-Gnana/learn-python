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
};
