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
/* == dagster-prefect == */
'dagster-prefect': lesson({
  min: 34,
  learn: ["Say how thinking in assets differs from thinking in tasks","Define assets, partitions and checks in the style of Dagster","Turn ordinary Python into a flow with Prefect","Write transformations as SELECT statements with dbt, with ref, tests and incremental models","Read lineage and rebuild only what has changed","Choose an orchestrator for a given team"],
  met: ["Input", "Operation", "Result"],
  boxes: [["asset","The asset","db","a table with a maker"],["flow","The flow","code","Python, watched"],["model","The SQL model","list","a SELECT with a name"],["team","The team","star","who runs it, who reads it"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Green tasks, old numbers", h: "Where does this number come from?", 
      p: ["The mayor points at the report: “1,284 rides at the Harbour. Where does this come from, and is it up to date?” Kim opens Airflow and sees forty green tasks with names such as `transform_2` and `load_final`. Which of them made the table `daily_rides`? Kim searches through the code for half an hour. The answer is: a task of another DAG, and it ran before the weather was corrected. All tasks were green, and the number was old all the same.",
          "Airflow knows *what was done*. The mayor asks *what is there*. Three tools begin at other points. **Dagster** puts the table into the centre and derives the steps from it. **Prefect** takes ordinary Python and watches it running, without prescribing a graph. **dbt** writes the transformations within the database as SQL files that know each other. They do not exclude each other: dbt often runs *within* Airflow or Dagster. At the end of the lesson stands a table for choosing. We build the core of two of them ourselves, since it is small."],
      c: ["key","Tasks say what was done. Assets say what is there, where it comes from and how old it is."], on: ["asset"], o: {"mem":{"l":"Green tasks, old numbers","c":["“where does 1,284 come from?”","forty green tasks","half an hour of searching"],"hl":[2]}},
      f: [["asset","mem","good","forty green tasks"]], note: "daily_rides ← clean_rides ← raw_rides      # that is what the mayor wants to see", m: ["“where does 1,284 come from?”","forty green tasks","half an hour of searching"] },
    { tag: "CONCEPT", n: "The asset", h: "What if you begin with the table?", 
      p: ["An **asset** is a piece of data that stays: a table, a file, a model. In Dagster you write a function with the name of the asset, and it says how the asset is *made*: `@dg.asset def daily_rides(clean_rides): …`. The parameter `clean_rides` names another asset, and with that the arrow is there. Nobody writes `a >> b`. The graph follows from who needs whom. To carry out the function and store its result is called **materialising**.",
          "This is the same turn as from commands to a recipe in a `Makefile`: you say what is to exist, and the tool finds out what has to be done. The page shows no list of runs but a map of the data. A click on `daily_rides` shows when it was made last, by which code, from what, with how many rows. A new colleague understands the map without having read the code. For steps that leave no data, such as sending a mail, this thinking suits less, and for them Dagster has *ops* and *jobs*."],
      c: ["key","The function carries the name of the table. Its parameters are the arrows. Running it means materialising."], on: ["asset"], o: {"mem":{"l":"The asset","c":["def daily_rides(clean_rides)","the parameter names another asset","arrow clean_rides → daily_rides"],"hl":[2]}},
      f: [["asset","mem","good","the parameter names another asset"]], note: "@dg.asset\\ndef daily_rides(clean_rides): …", m: ["def daily_rides(clean_rides)","the parameter names another asset","arrow clean_rides → daily_rides"] },
    { tag: "THEORY", n: "Fresh or stale", h: "What has to be calculated anew?", 
      p: ["As the tool knows the origin, it can answer a question that a list of tasks cannot answer: *is this still right?* An asset is **stale** if one of its sources was made later than it, or if its own code has changed since. If Kim repairs the weather, `daily_rides` and everything behind it is marked as stale, and `stations` beside it is not. So you calculate anew only what is necessary. In the program below this takes ten lines: a stored version for each asset, made of the version of the code and those of its sources.",
          "From this follows another way of scheduling. Instead of “at four o’clock” you say **under which condition** an asset shall be renewed: `AutomationCondition.eager()` means as soon as something before it is new, `on_cron` means at this time, but only when the sources have been renewed since. The question changes from “when does the job run?” to “how old may this table be?”. This is exactly the question that you can discuss with the mayor."],
      c: ["key","Stale = a source or the code is newer. The condition says how old an asset may be, not when a job runs."], on: ["asset"], o: {"mem":{"l":"Fresh or stale","c":["weather corrected","daily_rides is older than its source","stale: only this branch is made anew"],"hl":[2]}},
      f: [["asset","mem","good","daily_rides is older than its source"]], note: "@dg.asset(automation_condition=dg.AutomationCondition.eager())", m: ["weather corrected","daily_rides is older than its source","stale: only this branch is made anew"] },
    { tag: "CONCEPT", n: "Partitions and checks", h: "How do days and rules get in?", 
      p: ["With `partitions_def=DailyPartitionsDefinition(start_date=\"2026-01-01\")` an asset consists of days. The page shows a bar with green and grey days, and you see at a glance that the 3rd of March is missing. A backfill means marking the range with the mouse. The function asks for `context.partition_key` and gets the day, just what the lesson on designing pipelines demanded. If another asset has weeks, a *mapping* says which seven days belong to it.",
          "An **asset check** is a rule attached to the table: `@dg.asset_check(asset=daily_rides, blocking=True)`. It returns whether it has passed, plus numbers such as the count of rows, and these appear as a curve over time. If it is blocking, nothing behind it is calculated. Resources such as the database connection are handed in from outside, as with fixtures in pytest. In a test you call the asset simply as a function with a small table: `daily_rides(pl.DataFrame(…))`, without a server. That is one of the reasons why programmers like Dagster."],
      c: ["key","Partitions make missing days visible, checks belong to the table, and an asset is testable like a function."], on: ["asset"], o: {"mem":{"l":"Partitions and checks","c":["bar of days: 3 March is grey","click, “materialise”","exactly this day is made"],"hl":[2]}},
      f: [["asset","mem","good","click, “materialise”"]], note: "@dg.asset_check(asset=daily_rides, blocking=True)", m: ["bar of days: 3 March is grey","click, “materialise”","exactly this day is made"] },
    { tag: "CONCEPT", n: "Prefect: the flow", h: "What if you do not want to rebuild anything?", 
      p: ["Kim’s colleague has a script of eighty lines with `if`, loops and `try`. In Airflow it would have to be cut into a graph that is fixed in advance. In **Prefect** two decorators are enough: `@flow` over the main function, `@task` over the steps. Then you start it like any other script, `python rides.py`. While it runs, Prefect records each call, with state, duration and log. The graph is not drawn beforehand but **arises while running**.",
          "So everything that Python can do is allowed: an `if` upon a result, a loop until the last page has been fetched, one flow calling another. `task.submit()` starts it in the background and returns a future, `.map(stations)` does so for a list. The price of the freedom: before the run nobody knows the graph, so the page can show only afterwards what happened, and it knows less about tables. Prefect fits teams that have many scripts and want repetition, a schedule and a view of what happened without learning a new way of writing."],
      c: ["key","@flow and @task on ordinary Python. The graph arises while running, so if and while are allowed."], on: ["flow"], o: {"mem":{"l":"Prefect: the flow","c":["script with loops and try","two decorators","history, repetition, schedule, page"],"hl":[2]}},
      f: [["flow","mem","good","two decorators"]], note: "@task(retries=3, retry_delay_seconds=[10, 60, 300])", m: ["script with loops and try","two decorators","history, repetition, schedule, page"] },
    { tag: "SOLUTION", n: "Prefect in operation", h: "Where does the flow run at night?", 
      p: ["The simplest way is `rides.serve(name=\"night\", cron=\"0 2 * * *\")`: the script stays alive as a small service and starts the flow at two. For more there are *deployments* and **work pools**: the Prefect server knows the plan and puts the run into a pool, and a *worker* in your network fetches it and starts a process, a Docker container or a pod in Kubernetes. The server never reaches into your network, and your data does not pass through it. It knows only states.",
          "Useful is the **caching** of tasks: with a `cache_policy` of the inputs and the code, a task with the same inputs is not carried out again but its stored result is taken. If a flow breaks at step seven, a new start jumps over the first six. This needs a place for storing results that all workers can reach. *Automations* react to events: “if the flow `rides` has not succeeded by six, send a message” is the watch from outside from two lessons ago, ready-made."],
      c: ["key","serve() for the beginning, work pools for containers. Cached tasks make a restart cheap."], on: ["flow"], o: {"mem":{"l":"Prefect in operation","c":["broken at step 7 of 9","start again, the inputs are the same","steps 1 to 6 come from the cache"],"hl":[2]}},
      f: [["flow","mem","good","start again, the inputs are the same"]], note: "rides.serve(name=\"night\", cron=\"0 2 * * *\")", m: ["broken at step 7 of 9","start again, the inputs are the same","steps 1 to 6 come from the cache"] },
    { tag: "CONCEPT", n: "dbt: a SELECT with a name", h: "Who writes the CREATE TABLE?", 
      p: ["Most transformations are SQL anyway. In **dbt** each table is a file with just one `SELECT`: `models/daily_rides.sql`. dbt makes `CREATE TABLE AS` or `CREATE VIEW` out of it, depending on `materialized`. Other tables are not named directly but by `{{ ref('clean_rides') }}`. This little function does two things. It puts in the right name, `dev_kim.clean_rides` on Kim’s side and `prod.clean_rides` at night. And it tells dbt about the arrow, so that dbt knows the order.",
          "The double braces are Jinja, a template language, so SQL gets variables, loops and *macros*. dbt itself moves no data: it sends SQL to the database, to Snowflake, BigQuery, DuckDB or PostgreSQL. It is the T in ELT. The effect on teams was large: people who know SQL suddenly work with Git, reviews, tests and documentation. The job title for it is *analytics engineer*. Use the Jinja sparingly, though. A model with four nested loops is something nobody can read, and nobody finds the error in it."],
      c: ["key","One file = one SELECT = one table. ref() puts in the name and draws the arrow. dbt sends SQL, it moves no data."], on: ["model"], o: {"mem":{"l":"dbt: a SELECT with a name","c":["FROM {{ ref('clean_rides') }}","dbt puts in prod.clean_rides","and knows the order"],"hl":[2]}},
      f: [["model","mem","good","dbt puts in prod.clean_rides"]], note: "SELECT station, count(*) AS n FROM {{ ref('clean_rides') }} GROUP BY station", m: ["FROM {{ ref('clean_rides') }}","dbt puts in prod.clean_rides","and knows the order"] },
    { tag: "CONCEPT", n: "Tests and layers", h: "How do you keep 200 models in order?", 
      p: ["In a YAML file beside the models you write what must hold: `unique`, `not_null`, `accepted_values`, `relationships` for foreign keys. Each test becomes a query that looks for *offenders*; if it finds none, the test has passed. `dbt build` goes through the graph and tests each model directly after building it, and whatever lies behind a failed one is skipped. Then there are **unit tests** with invented input rows, for complicated calculations. The descriptions from the same file become a website with the map of all tables.",
          "For the order a convention has become usual. `staging`: one model per source table, only renaming and types. `intermediate`: joint steps. `marts`: the tables for people, by subject. Raw tables are named with `{{ source('app', 'rides') }}`, and only staging may do so. If the app renames a column, you change one file and not forty. Without this rule you get after two years 600 models of which 200 say nearly the same, and nobody dares to delete one."],
      c: ["key","Tests look for offenders. staging → intermediate → marts, and only staging touches the source."], on: ["model"], o: {"mem":{"l":"Tests and layers","c":["station IS NULL in 3 rows","the test not_null finds 3 offenders","models behind it are skipped"],"hl":[2]}},
      f: [["model","mem","good","the test not_null finds 3 offenders"]], note: "data_tests: [unique, not_null]", m: ["station IS NULL in 3 rows","the test not_null finds 3 offenders","models behind it are skipped"] },
    { tag: "SOLUTION", n: "Incremental and changed only", h: "How does it stay fast?", 
      p: ["A model with `materialized='incremental'` is built completely the first time. Afterwards `is_incremental()` is true, and a filter takes only the new rows: `WHERE updated_at > (SELECT max(updated_at) FROM {{ this }})`. With `unique_key` they are merged by the key. All the traps of the lesson on designing pipelines hold here too: late rows need an overlap, and after a change of the logic you need `--full-refresh`. The strategy `microbatch` replaces whole days instead, with a look back of a few days, and is often the more robust choice.",
          "In a pull request nobody wants to build 200 models. dbt compares with the state in production: `dbt build --select state:modified+` builds only the changed ones and what lies behind them, and `--defer` reads everything before them from production. So the check takes two minutes and not an hour. The pattern behind it is the same as with stale assets: whoever knows the graph and the versions can leave out work. Exactly that is the profit from describing instead of commanding."],
      c: ["key","Incremental: complete once, then only new rows with overlap. state:modified+ builds the changed part in the pull request."], on: ["model"], o: {"mem":{"l":"Incremental and changed only","c":["one model of 200 changed","state:modified+","1 + 6 models are built, the rest is read from production"],"hl":[2]}},
      f: [["model","mem","good","state:modified+"]], note: "dbt build --select state:modified+ --defer --state prod-artifacts/", m: ["one model of 200 changed","state:modified+","1 + 6 models are built, the rest is read from production"] },
    { tag: "VERSION", n: "How things stand", h: "Which news should you know?", v: "December 2026", 
      p: ["The market is moving together. On 1 June 2026 **Fivetran and dbt Labs** completed their merger: the loading and the transforming come from one house. dbt has been given a new engine, *Fusion*, written in Rust. It understands the SQL instead of only filling templates, finds misspelt columns before a query runs, and is much faster at reading large projects. dbt Core 2.0, based on it, was in an alpha version at the time of writing. The classic dbt Core in Python, version 1, is still what most projects use.",
          "In July 2026 **Prefect announced** that it will take over Dagster Labs. Both projects are to keep their names, licences and releases; in July there were Dagster 1.13 and Prefect 3.7. Whether that remains so for years, nobody can promise. Draw the conclusion that also helps with every other tool: keep the logic in functions and SQL files that do not know the orchestrator, and let the wrapper be thin. Then a change costs weeks and not a year. And look at the date of such news, this one included."],
      c: ["key","Fivetran + dbt, Prefect + Dagster: the owners change. Logic in plain functions and SQL survives it."], on: ["team"], o: {"mem":{"l":"How things stand","c":["orchestrator exchanged","logic in clean_rides(raw) without decorator parts","only thin wrappers are written anew"],"hl":[2]}},
      f: [["team","mem","good","logic in clean_rides(raw) without decorator parts"]], note: "@dg.asset\\ndef clean_rides(raw_rides): return clean(raw_rides)      # clean() knows nothing of Dagster", m: ["orchestrator exchanged","logic in clean_rides(raw) without decorator parts","only thin wrappers are written anew"] },
    { tag: "TRADE-OFF", n: "Which one?", h: "How does a team decide?", 
      p: ["Ask first what you have. Much SQL in one database: **dbt**, first started by a simple schedule, and an orchestrator only when more joins it. Many scripts in Python by people who are no data engineers: **Prefect**. A new platform where tables, their freshness and quality are to be in the centre, and people who like testing: **Dagster**. Hundreds of connected jobs, many foreign systems, a cloud that offers it ready-made, new colleagues who should know it: **Airflow**, which since version 3 also knows assets.",
          "Then ask what operation costs. Each of the three orchestrators needs a server and a database, or a paid cloud. Count that honestly, for a team of two a nightly GitHub Action with dbt is sometimes the best platform. Do not choose by the length of the list of functions. Build the same small pipeline with two candidates in two days, including one failure at night, one backfill and one test. After that the team usually knows. And never run two orchestrators side by side for ever: then nobody knows again who made which table."],
      c: ["key","Much SQL: dbt. Many scripts: Prefect. Tables in the centre: Dagster. Many systems and people: Airflow."], on: ["team"], o: {"mem":{"l":"Which one?","c":["two candidates, two days","the same pipeline with a failure and a backfill","a decision from experience"],"hl":[2]}},
      f: [["team","mem","good","the same pipeline with a failure and a backfill"]], note: "dbt + one orchestrator, not three", m: ["two candidates, two days","the same pipeline with a failure and a backfill","a decision from experience"],
      table: [["Tool","In the centre","The graph is"],["Airflow","the task, since 3 also assets","known before the run"],["Dagster","the asset, the table","known before the run"],["Prefect","the Python function","arises while running"],["dbt","the SQL model","from ref(), before the run"]] },
    { tag: "CASE", n: "The question again", h: "How long does it take now?", 
      p: ["Kim turns the pipeline over in three weeks. The transformations in SQL become fourteen dbt models. Loading the rides and the weather stays in Python, the functions `load(day)` are unchanged, only wrapped as assets with daily partitions. Dagster reads the dbt project and shows each model as an asset of its own, so the map goes from the app to the report without a gap. Each table has an owner, a sentence of description and between two and five checks.",
          "On Monday the mayor asks again: “1,284 rides at the Harbour, where from?” Kim clicks on `daily_rides`. Made at 4:31, from `clean_rides` of 4:24 and `weather` of 3:10, 312 rows, all checks green, and here is the SQL. It takes twenty seconds. On Wednesday the weather service corrects its data of Monday. The day turns yellow, *stale*, and is made anew with the three tables behind it, not with all fourteen. The mayor does not notice anything of it, and that is what was wanted."],
      c: ["key","The map from source to report answers “where from” and “how old” in seconds."], on: ["asset"], o: {"mem":{"l":"The question again","c":["weather of Monday corrected","the day is stale","3 tables are made anew, 11 are not"],"hl":[2]}},
      f: [["asset","mem","good","the day is stale"]], note: "raw_rides → clean_rides → daily_rides → report", m: ["weather of Monday corrected","the day is stale","3 tables are made anew, 11 are not"] },
    { tag: "RECAP", n: "Describing instead of commanding", h: "What do you take along?", 
      p: ["Assets put the table into the centre: the parameters are the arrows, and from versions the tool knows what is stale. Prefect watches ordinary Python, and its graph arises while running. dbt makes tables out of SELECT files, with `ref()` as the arrow and tests that look for offenders. All of them can leave out work because they know who needs whom. Keep the logic free of the tool, then you can change it.",
          "Spring comes, and the city buys a neighbouring network: 900 million rides per year, plus the positions of the bicycles every ten seconds. The nightly SQL on one server takes eleven hours, and Polars on Kim’s largest machine runs out of memory. The orchestrator orders the work correctly, but the work no longer fits on one machine. For the first time there is a real reason to divide it among many. The next lesson shows how Spark does this, and what it costs."],
      c: ["key","Who needs whom, and which version: from these two the tool derives everything else."], on: ["team"], o: {"mem":{"l":"Describing instead of commanding","c":["900 million rides a year","SQL on one server: 11 hours","divide the work among many machines"],"hl":[2]}},
      f: [["team","mem","good","SQL on one server: 11 hours"]], note: "raw → clean → daily, and only what is stale", m: ["900 million rides a year","SQL on one server: 11 hours","divide the work among many machines"] },
  ],
  code: { title: 'PYTHON', name: "mini_assets.py", src: `import inspect, hashlib

ASSETS, STORE, CHECKS, log = {}, {}, {}, []

def asset(f):                                                    # the name is the table, the parameters are the arrows
    ASSETS[f.__name__] = f
    return f
def check(name):
    return lambda f: CHECKS.setdefault(name, []).append(f) or f
def needs(name): return list(inspect.signature(ASSETS[name]).parameters)

def version(name):
    """What the version ought to be now: the code and the versions of the sources."""
    code = ASSETS[name].__code__
    parts = [code.co_code.hex(), repr(code.co_consts), *(version(n) for n in needs(name))]
    return hashlib.sha256("|".join(parts).encode()).hexdigest()[:8]
def stale(): return [n for n in ASSETS if n not in STORE or STORE[n][1] != version(n)]

def materialise(name):
    if name in STORE and STORE[name][1] == version(name): return STORE[name][0]
    value = ASSETS[name](*[materialise(n) for n in needs(name)])
    for rule in CHECKS.get(name, []):
        if not rule(value): raise ValueError(f"{name}: {rule.__name__} failed, nothing behind it is made")
    STORE[name] = (value, version(name)); log.append(name)
    return value

@asset
def raw_rides(): return [("Harbour", 12), ("Town hall", 7), ("Harbour", -3), ("Harbour", 25)]
@asset
def weather(): return {"rain": True}
@asset
def clean_rides(raw_rides): return [r for r in raw_rides if r[1] > 0]
@asset
def stations(raw_rides): return sorted({s for s, _ in raw_rides})
@asset
def daily_rides(clean_rides, weather): return {"Harbour": sum(s == "Harbour" for s, _ in clean_rides), **weather}
@check("clean_rides")
def not_empty(rows): return len(rows) > 0

for name in ASSETS: print(f"{name:12} <- {needs(name)}")
print("result:", materialise("daily_rides"), "| made:", log)
print("stale:", stale())                                          # nobody has asked for stations yet
log.clear(); materialise("daily_rides"); print("again:", log)

@asset
def weather(): return {"rain": False}                              # Kim corrects the weather
print("stale after the correction:", stale())
log.clear(); print(materialise("daily_rides"), "| made:", log)

@asset
def clean_rides(raw_rides): return [r for r in raw_rides if r[1] > 100]
try: materialise("daily_rides")
except ValueError as e: print(e)
print("the old table is still there:", STORE["daily_rides"][0])`, out: `raw_rides    <- []
weather      <- []
clean_rides  <- ['raw_rides']
stations     <- ['raw_rides']
daily_rides  <- ['clean_rides', 'weather']
result: {'Harbour': 2, 'rain': True} | made: ['raw_rides', 'clean_rides', 'weather', 'daily_rides']
stale: ['stations']
again: []
stale after the correction: ['weather', 'stations', 'daily_rides']
{'Harbour': 2, 'rain': False} | made: ['weather', 'daily_rides']
clean_rides: not_empty failed, nothing behind it is made
the old table is still there: {'Harbour': 2, 'rain': False}
` },
  codes: [{ title: 'PYTHON', name: "mini_dbt.py", src: `import re, sqlite3
from graphlib import TopologicalSorter

models = {                                                         # one file = one SELECT
    "stg_rides": "SELECT id AS ride_id, trim(station) AS station, day, sec / 60.0 AS minutes FROM {{ source('app', 'rides') }}",
    "daily_rides": "SELECT station, day, count(*) AS n, round(avg(minutes), 1) AS avg_min FROM {{ ref('stg_rides') }} GROUP BY station, day",
    "report": "SELECT station, sum(n) AS n FROM {{ ref('daily_rides') }} GROUP BY station ORDER BY n DESC",
    "stations": "SELECT DISTINCT station FROM {{ ref('stg_rides') }}",
}
tests = [("stg_rides", "ride_id", "unique"), ("stg_rides", "station", "not_null"), ("daily_rides", "n", "not_null")]

def parents(sql): return set(re.findall(r"ref\\('(\\w+)'\\)", sql))
def compile_(sql, schema):                                         # ref() puts in the name of the surroundings
    sql = re.sub(r"\\{\\{ ref\\('(\\w+)'\\) \\}\\}", rf"{schema}_\\1", sql)
    return re.sub(r"\\{\\{ source\\('(\\w+)', '(\\w+)'\\) \\}\\}", r"\\1_\\2", sql)

OFFENDERS = {"unique": "SELECT {c} FROM {t} GROUP BY {c} HAVING count(*) > 1", "not_null": "SELECT 1 FROM {t} WHERE {c} IS NULL"}

def build(db, schema, only=None):
    result, broken = {}, set()
    for name in TopologicalSorter({m: parents(sql) for m, sql in models.items()}).static_order():
        if only and name not in only: continue
        if parents(models[name]) & broken: result[name] = "skipped"; broken.add(name); continue
        db.execute(f"DROP TABLE IF EXISTS {schema}_{name}")
        db.execute(f"CREATE TABLE {schema}_{name} AS {compile_(models[name], schema)}")
        bad = [f"{rule}({col})" for m, col, rule in tests if m == name
               and db.execute(OFFENDERS[rule].format(c=col, t=f"{schema}_{name}")).fetchall()]
        result[name] = "ok" if not bad else "failed: " + ", ".join(bad)
        if bad: broken.add(name)
    return result

def behind(changed):                                               # state:modified+
    found = set(changed)
    while more := {m for m, sql in models.items() if parents(sql) & found} - found: found |= more
    return found

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE app_rides (id INTEGER, station TEXT, day TEXT, sec INTEGER)")
db.executemany("INSERT INTO app_rides VALUES (?, ?, ?, ?)", [(1, "Harbour ", "Mon", 720), (2, "Harbour", "Mon", 600), (3, "Town hall", "Tue", 300)])
print(compile_(models["daily_rides"], "prod"))
print(build(db, "prod"))
print(db.execute("SELECT * FROM prod_report").fetchall(), db.execute("SELECT * FROM prod_daily_rides").fetchall())
print("daily_rides changed, build only:", sorted(behind({"daily_rides"})))
db.execute("INSERT INTO app_rides VALUES (3, NULL, 'Tue', 60)")
print(build(db, "dev"))`, out: `SELECT station, day, count(*) AS n, round(avg(minutes), 1) AS avg_min FROM prod_stg_rides GROUP BY station, day
{'stg_rides': 'ok', 'daily_rides': 'ok', 'stations': 'ok', 'report': 'ok'}
[('Harbour', 2), ('Town hall', 1)] [('Harbour', 'Mon', 2, 11.0), ('Town hall', 'Tue', 1, 5.0)]
daily_rides changed, build only: ['daily_rides', 'report']
{'stg_rides': 'failed: unique(ride_id), not_null(station)', 'daily_rides': 'skipped', 'stations': 'skipped', 'report': 'skipped'}
` }, { title: 'PYTHON', name: "three_tools.py", norun: true, src: `# --- Dagster: the table is the function
import dagster as dg

days = dg.DailyPartitionsDefinition(start_date="2026-01-01")

@dg.asset(partitions_def=days, retry_policy=dg.RetryPolicy(max_retries=3))
def raw_rides(context: dg.AssetExecutionContext) -> str:
    return fetch_raw(context.partition_key)                        # the day, as text

@dg.asset(partitions_def=days, automation_condition=dg.AutomationCondition.eager())
def clean_rides(context: dg.AssetExecutionContext, raw_rides: str) -> dg.MaterializeResult:
    n = load(context.partition_key, raw_rides)
    return dg.MaterializeResult(metadata={"rows": n})              # appears as a curve on the page

@dg.asset_check(asset=clean_rides, blocking=True)
def enough_rows() -> dg.AssetCheckResult:
    n = count_rows("clean_rides")
    return dg.AssetCheckResult(passed=n > 10_000, metadata={"rows": n})

defs = dg.Definitions(assets=[raw_rides, clean_rides], asset_checks=[enough_rows])

# --- Prefect: ordinary Python, watched
from prefect import flow, task
from prefect.cache_policies import INPUTS, TASK_SOURCE

@task(retries=3, retry_delay_seconds=[10, 60, 300], cache_policy=INPUTS + TASK_SOURCE, persist_result=True)
def fetch_page(day: str, page: int) -> list[dict]: ...

@flow(log_prints=True)
def rides(day: str):
    page = 1
    while rows := fetch_page(day, page):                           # the graph arises while running
        save(day, page, rows); page += 1
    reports = make_report.map(stations(day))                       # one task per station, side by side
    reports.wait()

if __name__ == "__main__":
    rides.serve(name="night", cron="0 2 * * *")

# --- dbt: models/marts/daily_rides.sql
"""
{{ config(materialized='incremental', unique_key=['station', 'day']) }}
SELECT station, day, count(*) AS n
FROM {{ ref('stg_rides') }}
{% if is_incremental() %}
WHERE day >= (SELECT max(day) FROM {{ this }}) - INTERVAL '3 days'
{% endif %}
GROUP BY station, day
"""` }],
  quiz: [["How does Dagster know that `daily_rides` needs the table `clean_rides`?",["From the time of the runs","From the parameter `clean_rides` of the function","From a line `clean_rides >> daily_rides`"],1,"The parameters of an asset name the assets before it."],["Which tool suits a script with a `while` loop over pages of unknown number, without rebuilding it?",["dbt","Prefect","A crontab"],1,"In Prefect the graph arises while running, so any Python is allowed."],["What does `{{ ref('stg_rides') }}` do in dbt?",["It puts in the name of the table and tells dbt the order","It copies the table","It tests the table"],0,"One function, two effects: the right schema and the arrow in the graph."]],
  cheat: ["Task = what was done. Asset = what is there, from what, how old.","Dagster: `@dg.asset`, parameters = arrows; `partitions_def`, `@dg.asset_check(blocking=True)`, `AutomationCondition.eager()`.","Stale: the code or a source is newer. Only that is made anew.","Prefect: `@flow`, `@task(retries=…)`, `.submit()`, `.map()`, `flow.serve(cron=…)`, work pools for containers.","dbt: one file = one SELECT; `{{ ref('…') }}`, `{{ source('…', '…') }}`; `dbt build` builds and tests.","Layers: staging → intermediate → marts. Only staging touches the source.","Incremental: `is_incremental()`, overlap, `unique_key`; after a change of logic `--full-refresh`.","In the pull request: `dbt build --select state:modified+ --defer`."],
}),
/* == end dagster-prefect == */
/* == pyspark-basics == */
'pyspark-basics': lesson({
  min: 35,
  learn: ["Say when Spark is worth it and when it is not","Draw driver, executors, tasks and partitions","Write a DataFrame query and tell transformations from actions","Read a plan with explain() and find the shuffles","Explain why a groupBy sends less than one thinks","Choose partitions, files and caching sensibly"],
  met: ["Input", "Operation", "Result"],
  boxes: [["driver","The driver","star","plans and gives out work"],["exec","The executors","server","calculate, each its part"],["part","The partition","list","a piece of the table"],["shuffle","The shuffle","layers","everybody sends to everybody"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "900 million rides", h: "When is one machine no longer enough?", 
      p: ["The city has bought a neighbouring network. 900 million rides a year, plus a position from every bicycle every ten seconds, altogether four terabytes. The nightly calculation needs eleven hours on one server. A larger machine would help for a year. The other way: take twenty ordinary machines and give each a twentieth. That sounds simple, but it raises questions. Who gives out the work? What if a machine dies in the middle? And how do you count rides per station when the rides of one station lie on all twenty machines?",
          "**Apache Spark** answers these questions, so that you write one program and not twenty. PySpark is its interface for Python; the calculation itself is done by Spark in the Java virtual machine. But first the honest check: with a columnar format and a good engine, one machine today manages some hundred gigabytes. Polars or DuckDB is then faster, cheaper and simpler. Spark is worth it when the data does not fit, when it already lies in a cluster, or when the company runs one anyway."],
      c: ["key","Spark divides one program among many machines. Below some hundred gigabytes one machine is usually better."], on: ["exec"], o: {"mem":{"l":"900 million rides","c":["4 TB, one server: 11 hours","20 machines, each a twentieth","under an hour, if little has to be sent around"],"hl":[2]}},
      f: [["exec","mem","good","20 machines, each a twentieth"]], note: "spark = SparkSession.builder.appName(\"rides\").getOrCreate()", m: ["4 TB, one server: 11 hours","20 machines, each a twentieth","under an hour, if little has to be sent around"] },
    { tag: "THEORY", n: "Driver and executors", h: "Who does what?", 
      p: ["Your program runs in the **driver**. It holds no data. It makes a plan, cuts it into *tasks* and hands them out. The **executors** are processes on the other machines, each with some cores and some memory, and one core works on one task at a time. The table is cut into **partitions**, pieces of about 128 MB. One task works on one partition. With 4 TB there are about 32,000 pieces, and with 200 cores 200 of them are in work at the same time.",
          "If an executor dies, the driver gives its tasks to another one. That works because Spark does not store the intermediate result but the *recipe*: which steps on which piece of the source. This recipe is called *lineage*. So tasks must be repeatable, just like the steps of a pipeline. On your laptop `local[4]` starts everything in one process with four threads, and the same code runs later on the cluster. But the driver is also the weak point: if it dies, the whole application is gone."],
      c: ["key","The driver plans, executors calculate. One partition = one task = one core at a time."], on: ["driver"], o: {"mem":{"l":"Driver and executors","c":["4 TB in pieces of 128 MB","32,000 tasks","with 200 cores 160 rounds"],"hl":[2]}},
      f: [["driver","mem","good","32,000 tasks"]], note: "SparkSession.builder.master(\"local[4]\")", m: ["4 TB in pieces of 128 MB","32,000 tasks","with 200 cores 160 rounds"] },
    { tag: "CONCEPT", n: "The DataFrame", h: "How does it look in Python?", 
      p: ["Much looks familiar from Polars: `rides.filter(F.col(\"minutes\") > 0).groupBy(\"station\").agg(F.count(\"*\").alias(\"n\"))`. The functions come from `pyspark.sql.functions`, usually as `F`. `withColumn` adds a column, `select` chooses, `join` connects. Or you write SQL: `spark.sql(\"SELECT …\")`. Both become the same plan, so it does not matter for the speed. A Spark DataFrame has no index and **no order**: without an `orderBy`, `show()` gives you any rows.",
          "Think in columns, never in rows. There is no `df[5]`, and a loop over the rows would drag everything to the driver. Conditions need brackets, `(a > 1) & (b < 2)`, as in pandas. A missing value is `null`, and `null == null` is not true but null, as in SQL; use `eqNullSafe` or `isNull()`. Give the schema for CSV and JSON yourself. With `inferSchema=True` Spark reads the file twice and guesses the type, and one night it guesses differently because a file was empty."],
      c: ["key","Columns with F.col, SQL is equally fast, no index and no order. Give the schema yourself."], on: ["driver"], o: {"mem":{"l":"The DataFrame","c":["rides.show(5) twice","without orderBy","perhaps five other rows"],"hl":[2]}},
      f: [["driver","mem","good","without orderBy"]], note: "rides.groupBy(\"station\").agg(F.count(\"*\").alias(\"n\"), F.avg(\"minutes\"))", m: ["rides.show(5) twice","without orderBy","perhaps five other rows"] },
    { tag: "CONCEPT", n: "Lazy", h: "When does it calculate?", 
      p: ["`filter`, `select`, `groupBy`, `join` are **transformations**: they return at once and only extend the plan. An **action** starts the calculation: `count()`, `show()`, `collect()`, `write`. In between, the optimiser *Catalyst* looks at the whole. It pushes the filter to the source, reads only the needed columns, and chooses the kind of join. You know all this from Polars, since Spark made it widely known.",
          "Two consequences surprise beginners. First, an error in the data shows itself only at the action, perhaps fifty lines further down, and the message names the action and not the guilty line. Second, **each action calculates from the beginning**. `df.count()`, then `df.show()`, then `df.write` reads the four terabytes three times. A harmless `print(df.count())` for the log doubles the running time. And measuring the time of a `filter` measures nothing at all: it takes a millisecond because it does nothing."],
      c: ["key","Transformations plan, actions calculate. Each action begins again at the source."], on: ["driver"], o: {"mem":{"l":"Lazy","c":["count(), show(), write","three actions","the source is read three times"],"hl":[2]}},
      f: [["driver","mem","good","three actions"]], note: "rides.filter(…).groupBy(…)      # nothing has happened yet", m: ["count(), show(), write","three actions","the source is read three times"] },
    { tag: "THEORY", n: "Narrow and wide", h: "Which steps are expensive?", 
      p: ["A filter needs only its own partition: each task works alone, and nobody waits. Such steps are called **narrow**: `filter`, `select`, `withColumn`. Spark strings them together, and one task does all of them in one go. But for “rides per station” all the rows of the Harbour must come to *one* place, and they lie on all machines. Such steps are called **wide**: `groupBy`, `join`, `distinct`, `orderBy`, window functions.",
          "For a wide step data travels through the network, and that is the **shuffle**. There Spark cuts the plan into **stages**. Within a stage everybody works without the others. At the border all wait until the last one has finished. So the running time depends hardly on how many lines your query has, but on how many shuffles it has and how much goes through them. Whoever looks at a query and counts the borders can already estimate it. This one skill is most of the art of Spark."],
      c: ["key","Narrow: each piece alone. Wide: everybody sends to everybody. At each wide step a stage ends and all wait."], on: ["shuffle"], o: {"mem":{"l":"Narrow and wide","c":["filter → withColumn → groupBy → orderBy","two wide steps","three stages, two shuffles"],"hl":[2]}},
      f: [["shuffle","mem","good","two wide steps"]], note: "filter, select, withColumn   |   groupBy, join, distinct, orderBy", m: ["filter → withColumn → groupBy → orderBy","two wide steps","three stages, two shuffles"] },
    { tag: "CONCEPT", n: "The shuffle", h: "What happens in it?", 
      p: ["Each task sorts its rows into buckets: `hash(station) % 200`. The same station gets the same number everywhere. It writes the buckets **to its local disk**. Then the tasks of the next stage fetch their bucket from *every* machine: task 17 fetches bucket 17 from everybody. With 32,000 tasks before and 200 behind there are 6.4 million little pieces. That costs disk, network, and above all packing and unpacking.",
          "But Spark is clever with counting. Before sending, each task counts **for itself**: “Harbour 4,120, Town hall 3,998”. So not 28,000 rows travel per task but 300, one per station. In the plan you see this as two `HashAggregate` with an `Exchange` between them. It works for `count`, `sum`, `min`, `max`, and for `avg` as sum and count. It does not work for an exact median or for `collect_list`: there every row must travel. For the same reason `count(DISTINCT rider)` is expensive, and `approx_count_distinct` is cheap with an error of a few percent."],
      c: ["key","hash(key) % n decides the target. Sums are formed beforehand, so only one row per key and task travels."], on: ["shuffle"], o: {"mem":{"l":"The shuffle","c":["28,000 rides in a task","counted per station first","300 rows travel"],"hl":[2]}},
      f: [["shuffle","mem","good","counted per station first"]], note: "HashAggregate → Exchange hashpartitioning(station, 200) → HashAggregate", m: ["28,000 rides in a task","counted per station first","300 rows travel"] },
    { tag: "CONCEPT", n: "Reading the plan", h: "How do you see all this?", 
      p: ["`df.explain(mode=\"formatted\")` shows the plan. Read it from the bottom up, for at the bottom stands the source. Look for four things. At `FileScan parquet`: do `PartitionFilters` and `PushedFilters` contain your condition, and does `ReadSchema` contain only the needed columns? Then count the `Exchange`: each one is a shuffle. Which join is it, `BroadcastHashJoin` or `SortMergeJoin`? And does `BatchEvalPython` or `ArrowEvalPython` appear? Then Python code is running somewhere.",
          "At the top stands `AdaptiveSparkPlan`. Since version 3.2 Spark **adapts the plan while running**, for after each stage it knows the real sizes. It joins small partitions, changes to a cheaper join if a table has become small, and divides partitions that are much too large. That is why the plan before the run says `isFinalPlan=false`, and the true one stands in the web page after the run. The next lesson reads this page. For now it is enough to compare your guess of the number of shuffles with the plan."],
      c: ["key","From the bottom up: what is read, how many Exchange, which join, any Python?"], on: ["driver"], o: {"mem":{"l":"Reading the plan","c":["PushedFilters: [] in the plan","the condition contains a function on the column","everything is read"],"hl":[2]}},
      f: [["driver","mem","good","the condition contains a function on the column"]], note: "df.explain(mode=\"formatted\")", m: ["PushedFilters: [] in the plan","the condition contains a function on the column","everything is read"] },
    { tag: "CONCEPT", n: "How many partitions?", h: "What size is right?", 
      p: ["Too few partitions: some cores have nothing to do, and a large piece does not fit into memory. Too many: ten thousand tasks of twenty milliseconds, of which the administration costs more than the work. The rule of thumb is 100 to 200 MB per partition and a task that runs for seconds to a few minutes. After a shuffle there are `spark.sql.shuffle.partitions` pieces, by default 200. For 2 GB that is too many, for 2 TB far too few. The adaptive execution joins small ones, so rather choose a larger number.",
          "`repartition(n)` distributes anew, with a full shuffle, and evenly. `repartition(\"day\")` puts equal days together. `coalesce(n)` only lays neighbouring pieces together, without a shuffle, but can produce unequal ones. Beware: `coalesce(1)` before writing also makes the *steps before it* run in a single task, since there is no border between them. The eleven hours are back. If you really need one file, use `repartition(1)`, which has a border, or join the files afterwards."],
      c: ["key","100 to 200 MB per partition. repartition = shuffle, coalesce = only laying together, and coalesce(1) also slows down what comes before."], on: ["part"], o: {"mem":{"l":"How many partitions?","c":["coalesce(1).write","the whole stage in one task","199 cores look on"],"hl":[2]}},
      f: [["part","mem","good","the whole stage in one task"]], note: "spark.conf.set(\"spark.sql.shuffle.partitions\", \"2000\")", m: ["coalesce(1).write","the whole stage in one task","199 cores look on"] },
    { tag: "PROBLEM", n: "collect()", h: "Why does the driver die?", 
      p: ["`collect()` and `toPandas()` fetch the whole result to the driver, a single process with perhaps 4 GB. With 300 stations that is fine. With 900 million rides the driver runs out of memory, and with it the *whole* application ends, not just one task. It is the most frequent crash of beginners, since it always worked with the test data. The remedy: calculate until the result is small, and only then fetch it. For a look `show(20)` or `limit(1000).toPandas()` is enough.",
          "The counterpart is a loop: `for s in stations: rides.filter(F.col(\"station\") == s).count()` starts 300 jobs, one after the other, and each reads everything. One `groupBy(\"station\").count()` does it in one. If you find yourself writing a Python loop with an action in it, stop and look for the wide step that does it all at once. The same goes for `withColumn` in a loop with hundreds of columns: each call makes the plan longer, and planning takes minutes. Take one `select` with a list, or `withColumns`."],
      c: ["warn","Fetch only small results to the driver. No loop with an action in it."], bad: ["driver"], o: {"mem":{"l":"collect()","c":["rides.toPandas() with 900 million rows","everything goes into one process","the application ends"],"hl":[2]}},
      f: [["driver","mem","bad","everything goes into one process"]], note: "rides.groupBy(\"station\").count().toPandas()      # 300 rows: fine", m: ["rides.toPandas() with 900 million rows","everything goes into one process","the application ends"] },
    { tag: "CONCEPT", n: "Writing files", h: "What does the table look like afterwards?", 
      p: ["`df.write.partitionBy(\"day\").parquet(path)` makes one folder for each day, and a filter on the day later opens only one of them. But each *task* writes its own file into each folder. With 200 tasks and 365 days there are up to 73,000 files of a few kilobytes, and reading them becomes slower than calculating. So before writing: `repartition(\"day\")`, then the rows of one day lie together. If days are large, `repartition(8, \"day\")` or a limit by `maxRecordsPerFile`.",
          "`mode(\"overwrite\")` deletes by default the **whole** table and writes only what you have. If you load Tuesday, all other days are gone. With `spark.sql.sources.partitionOverwriteMode=dynamic` only those days are replaced that occur in the data. Never partition by something with many values, such as the ride number. During writing others see a half-finished table, since files appear one after the other. Table formats such as Iceberg and Delta solve that. They are the topic of the last lesson of this module."],
      c: ["key","Gather before writing, otherwise thousands of tiny files arise. overwrite deletes everything, unless dynamic."], on: ["part"], o: {"mem":{"l":"Writing files","c":["200 tasks × 365 days","up to 73,000 small files","repartition(\"day\") first: 365"],"hl":[2]}},
      f: [["part","mem","good","up to 73,000 small files"]], note: "df.repartition(\"day\").write.partitionBy(\"day\").mode(\"overwrite\").parquet(path)", m: ["200 tasks × 365 days","up to 73,000 small files","repartition(\"day\") first: 365"] },
    { tag: "VERSION", n: "Caching and news", h: "What holds in Spark 4?", v: "Spark 4.2", 
      p: ["If a DataFrame is used several times, `df.cache()` keeps it in the memory of the executors, after the first action. That pays off from the second use on, when it was expensive to make. It costs memory that the shuffles then lack, so `unpersist()` when you are finished. Caching everything “to be on the safe side” makes many jobs slower. After very long plans, in loops for instance, `checkpoint()` writes the state to disk and cuts off the recipe.",
          "**Spark 4.0** has switched on the ANSI mode: `CAST('abc' AS INT)` and an overflow now raise an error, where earlier a silent `null` came. That is safer, but breaks old jobs; `try_cast` gives the null on purpose. With *Spark Connect* your program is a light client that sends plans to a server, and it no longer needs Java beside it. Since **4.2** data goes by Arrow between the JVM and Python by default, also for ordinary Python functions. What that means for your own functions is shown in the next lesson."],
      c: ["key","cache() only for what is used several times. Spark 4: errors instead of silent nulls, try_cast for the old behaviour."], on: ["exec"], o: {"mem":{"l":"Caching and news","c":["CAST('abc' AS INT)","Spark 3: null, nobody notices","Spark 4: an error; try_cast: null"],"hl":[2]}},
      f: [["exec","mem","good","Spark 3: null, nobody notices"]], note: "base = rides.filter(…).cache();  base.count();  …;  base.unpersist()", m: ["CAST('abc' AS INT)","Spark 3: null, nobody notices","Spark 4: an error; try_cast: null"] },
    { tag: "INTERVIEW", n: "Explain it aloud", h: "What do they ask?", 
      p: ["“What happens at `df.filter(...).groupBy(\"station\").count().show()`?” A good answer goes through the levels. Nothing happens until `show`. Then the driver makes a plan, Catalyst pushes the filter to the Parquet file, and two stages arise. Stage one: one task per partition reads, filters and counts beforehand per station. Then the shuffle by the hash of the station. Stage two: add up the partial sums. The driver receives twenty rows. Name the number of tasks as well, and it is convincing.",
          "Usual further questions: the difference between `repartition` and `coalesce`; between a job, a stage and a task (action, border, partition); why `count()` in the log is expensive; what happens if an executor dies (tasks and, if needed, lost shuffle files are calculated again from the lineage); and the difference from an RDD, the older interface below. RDDs are objects without columns, so Catalyst cannot see into them. Today you need them rarely. And if somebody asks “would you take Spark here?”, first ask how much data it is."],
      c: ["key","Action → job, shuffle → stage, partition → task. Tell the story from the source to the driver."], on: ["shuffle"], o: {"mem":{"l":"Explain it aloud","c":["“what does show() do here?”","plan, stage 1, shuffle, stage 2","an answer with numbers"],"hl":[2]}},
      f: [["shuffle","mem","good","plan, stage 1, shuffle, stage 2"]], note: "job > stage > task", m: ["“what does show() do here?”","plan, stage 1, shuffle, stage 2","an answer with numbers"] },
    { tag: "RECAP", n: "One border at a time", h: "What do you take along?", 
      p: ["The driver plans, executors calculate, one task per partition. Transformations are lazy, each action starts from the beginning. Narrow steps are cheap, wide ones shuffle, and at every shuffle a stage ends. Sums are formed beforehand, so few rows travel. `explain()` shows it all: from the bottom up, count the `Exchange`. Partitions of 100 to 200 MB, gather before writing, nothing large to the driver.",
          "Kim runs the calculation on twenty machines: from eleven hours to fifty minutes. That is good, but the page of Spark shows something odd. 199 of the 200 tasks of the last stage are finished after two minutes. One has been running for 48. All the machines wait for it, and buying more of them would change nothing. This one task is called “Central station”, for a fifth of all rides begins there. In the next lesson we divide it, choose the right join, and find out what your own Python functions cost."],
      c: ["key","Count the shuffles before you buy machines."], on: ["part"], o: {"mem":{"l":"One border at a time","c":["199 tasks: 2 minutes","one task: 48 minutes","nobody waits for the average, all wait for the last"],"hl":[2]}},
      f: [["part","mem","good","one task: 48 minutes"]], note: "scan → filter → partial count ⇄ shuffle ⇄ final count", m: ["199 tasks: 2 minutes","one task: 48 minutes","nobody waits for the average, all wait for the last"] },
  ],
  code: { title: 'PYTHON', name: "mini_spark.py", src: `import random, zlib
from collections import defaultdict

bucket = lambda key, n: zlib.crc32(str(key).encode()) % n         # the same on every machine, unlike hash() of a text

class Frame:
    """A recipe: the source partitions and a tuple of steps. Nothing is calculated until an action."""
    def __init__(self, parts, steps=(), stats=None):
        self.parts, self.steps, self.stats = parts, steps, stats if stats is not None else defaultdict(int)
    def _add(self, *step): return Frame(self.parts, self.steps + (step,), self.stats)
    def filter(self, f): return self._add("filter", f)
    def with_value(self, f): return self._add("map", f)
    def count_by(self, key, n=4, combine=True): return self._add("count_by", key, n, combine)

    def explain(self):
        lines = ["Scan"]
        for kind, *arg in self.steps:
            lines += ["Exchange hash", "Aggregate"] if kind == "count_by" else [kind.capitalize()]
        stages = 1 + lines.count("Exchange hash")
        return " -> ".join(lines) + f"   ({stages} stages)"

    def collect(self):                                            # the action
        self.stats["jobs"] += 1; self.stats["rows read"] += sum(map(len, self.parts))
        parts = self.parts
        for kind, *arg in self.steps:
            if kind == "filter": parts = [[r for r in p if arg[0](r)] for p in parts]             # narrow: each alone
            elif kind == "map": parts = [[arg[0](r) for r in p] for p in parts]
            else:
                key, n, combine = arg
                out = [defaultdict(int) for _ in range(n)]
                for p in parts:                                   # one task per partition
                    pairs = [(key(r), 1) for r in p]
                    if combine:
                        local = defaultdict(int)
                        for k, c in pairs: local[k] += c
                        pairs = list(local.items())
                    self.stats["rows shuffled"] += len(pairs)
                    for k, c in pairs: out[bucket(k, n)][k] += c   # equal keys meet
                parts = [list(d.items()) for d in out]
        return [r for p in parts for r in p]

random.seed(4)
stations = ["Town hall", "Harbour", "Zoo", "Central"]
rides = [(random.choice(stations), random.randint(-1, 40)) for _ in range(20_000)]
table = Frame([rides[i::8] for i in range(8)])                    # eight partitions

query = table.filter(lambda r: r[1] > 0).count_by(lambda r: r[0])
print(query.explain()); print("before the action:", dict(table.stats))
print(sorted(query.collect())); print("after it:", dict(table.stats))
query.collect(); print("a second action:", dict(table.stats))

plain = Frame(table.parts)
plain.filter(lambda r: r[1] > 0).count_by(lambda r: r[0], combine=False).collect()
print("without counting beforehand:", plain.stats["rows shuffled"], "rows travel instead of 32")`, out: `Scan -> Filter -> Exchange hash -> Aggregate   (2 stages)
before the action: {}
[('Central', 4759), ('Harbour', 4879), ('Town hall', 4648), ('Zoo', 4782)]
after it: {'jobs': 1, 'rows read': 20000, 'rows shuffled': 32}
a second action: {'jobs': 2, 'rows read': 40000, 'rows shuffled': 64}
without counting beforehand: 19068 rows travel instead of 32
` },
  codes: [{ title: 'PYTHON', name: "partitions.py", src: `from math import ceil

MB, GB, TB = 1, 1024, 1024 * 1024
def tasks(size, piece=128 * MB): return ceil(size / piece)

for name, size in (("2 GB", 2 * GB), ("100 GB", 100 * GB), ("4 TB", 4 * TB)):
    n = tasks(size)
    print(f"{name:>6}: {n:>6} tasks, {ceil(n / 200):>4} rounds with 200 cores | "
          f"200 shuffle partitions would have {size / 200:,.0f} MB each")

def files(task_count, days, gathered): return days if gathered else task_count * days
print("files:", files(200, 365, False), "->", files(200, 365, True))

# repartition mixes evenly, coalesce lays neighbours together
sizes = [130, 5, 5, 5, 120, 130, 5, 5]
def coalesce(sizes, n):
    step = len(sizes) / n
    return [sum(sizes[int(i * step):int((i + 1) * step)]) for i in range(n)]
def repartition(sizes, n): return [round(sum(sizes) / n)] * n
print("coalesce(4):   ", coalesce(sizes, 4)); print("repartition(4):", repartition(sizes, 4))

# a stage lasts as long as its slowest task
durations = [120] * 199 + [2880]
print(f"mean {sum(durations) / 200:.0f} s, the stage lasts {max(durations)} s")

try: int("abc")                                                   # like the ANSI mode of Spark 4
except ValueError as e: print("cast:", e)`, out: `  2 GB:     16 tasks,    1 rounds with 200 cores | 200 shuffle partitions would have 10 MB each
100 GB:    800 tasks,    4 rounds with 200 cores | 200 shuffle partitions would have 512 MB each
  4 TB:  32768 tasks,  164 rounds with 200 cores | 200 shuffle partitions would have 20,972 MB each
files: 73000 -> 365
coalesce(4):    [135, 10, 250, 10]
repartition(4): [101, 101, 101, 101]
mean 134 s, the stage lasts 2880 s
cast: invalid literal for int() with base 10: 'abc'
` }, { title: 'PYTHON', name: "rides_spark.py", norun: true, src: `from pyspark.sql import SparkSession, functions as F, types as T

spark = (SparkSession.builder.appName("rides")
         .config("spark.sql.shuffle.partitions", "2000")
         .config("spark.sql.sources.partitionOverwriteMode", "dynamic")       # replace only the days in the data
         .getOrCreate())

schema = T.StructType([T.StructField("ride_id", T.LongType()), T.StructField("station", T.StringType()),
                       T.StructField("minutes", T.DoubleType()), T.StructField("day", T.DateType())])
raw = spark.read.schema(schema).json("s3://city/raw/rides/day=2026-12-15/")   # no guessing

rides = raw.filter((F.col("minutes") > 0) & F.col("station").isNotNull())     # narrow: nothing calculated yet
daily = (rides.groupBy("day", "station")                                      # wide: one shuffle
         .agg(F.count("*").alias("n"), F.round(F.avg("minutes"), 1).alias("avg_min"),
              F.approx_count_distinct("ride_id").alias("about")))

daily.explain(mode="formatted")            # from the bottom up: scan, partial aggregate, Exchange, aggregate

daily.cache()                              # used twice
daily.orderBy(F.desc("n")).show(10)        # action 1
daily.repartition("day").write.partitionBy("day").mode("overwrite").parquet("s3://city/ready/daily/")   # action 2
daily.unpersist()

small = daily.filter(F.col("station") == "Harbour").toPandas()                # small: may go to the driver
spark.stop()` }],
  quiz: [["`df.filter(…)` on four terabytes returns after a millisecond. Why?",["Spark is that fast","It has only extended the plan","The result was cached"],1,"Transformations are lazy. Only an action such as count() or write calculates."],["Which step causes a shuffle?",["withColumn","filter","groupBy"],2,"Rows with the same key lie on all machines and have to come together."],["What does `coalesce(1)` before `write` do?",["The steps before it in the same stage also run in a single task","It writes faster","It sorts the table"],0,"There is no border between them. repartition(1) has one, because it shuffles."]],
  cheat: ["Driver plans, executors calculate. Action → job, shuffle → stage, partition → task.","Lazy: `filter select withColumn groupBy join`. Action: `count show collect write`. Each action starts anew.","Wide = shuffle: `groupBy join distinct orderBy` and window functions.","`explain(mode=\"formatted\")`: from the bottom up; count `Exchange`; look at `PushedFilters` and `ReadSchema`.","100 to 200 MB per partition; `spark.sql.shuffle.partitions` (200) rather higher, AQE joins small ones.","`repartition(n)` shuffles, evenly. `coalesce(n)` without a shuffle; never `coalesce(1)` after heavy steps.","Before `partitionBy(\"day\")`: `repartition(\"day\")`. `overwrite` only with `partitionOverwriteMode=dynamic`.","Only small results to the driver: `toPandas()` after `groupBy`. No loop with an action."],
}),
/* == end pyspark-basics == */
/* == pyspark-tuning == */
'pyspark-tuning': lesson({
  min: 36,
  learn: ["Find the slow place in the Spark UI within minutes","Recognise skew and remove it by a broadcast, by AQE or by salting","Say which join Spark takes and what it costs","Prevent joins that multiply rows","Estimate what a Python function costs, and write it with Arrow","Set memory and cores without guessing"],
  met: ["Input", "Operation", "Result"],
  boxes: [["ui","The web page","chart","where is the time?"],["skew","The skew","layers","one key, half the rows"],["join","The join","list","two tables meet"],["py","Your function","code","Python beside the JVM"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "One task runs for 48 minutes", h: "What is everybody waiting for?", 
      p: ["The nightly job joins each ride with the positions of the bicycles at its station. It runs on twenty machines and takes fifty minutes. Kim’s first idea is to double the machines. The bill doubles, and the job takes 49 minutes. For the time does not lie in the *work* but in the *waiting*: 199 of 200 tasks are finished after two minutes, and one runs for 48. It is the task that got the key “Central station”.",
          "Tuning Spark seldom means turning some of its two hundred settings. It means finding the *one* place where the time goes, and there are only a few kinds: one key is too large, too much travels through the network, too much is read, the wrong join is taken, rows multiply, or Python calculates each row by itself. In this lesson each kind gets its sign in the web page and its remedy. The order is always the same: **look, then guess, then change one thing, then look again**."],
      c: ["key","A stage lasts as long as its longest task. First look where the time is, then change one thing."], on: ["skew"], o: {"mem":{"l":"One task runs for 48 minutes","c":["twice as many machines","the bill doubles","50 → 49 minutes"],"hl":[2]}},
      f: [["skew","mem","good","the bill doubles"]], note: "199 tasks: 2 min   ·   1 task: 48 min", m: ["twice as many machines","the bill doubles","50 → 49 minutes"] },
    { tag: "CONCEPT", n: "Reading the UI", h: "Where do you look first?", 
      p: ["While the application runs, its page stands on port 4040 of the driver, and later in the *history server*. Begin at **SQL / DataFrame**: there is the plan as a picture, with real numbers of rows on each arrow. Look for the place where they jump, from 900 million to 40 billion for example. Click from there to the longest **stage**. Its summary shows for the duration and the data of the tasks the minimum, the quarters, the median and the maximum. This one table answers most questions.",
          "Is the maximum much larger than the median, there is **skew**. Are all tasks equally slow and is *Shuffle Read* large, too much travels. Does *Spill (Disk)* appear, the partitions are too large for the memory. Is *GC Time* red, the memory is nearly full. Are there twenty thousand tasks of 50 milliseconds, the partitions are too small. And if there are long gaps between the stages in the timeline, it is the driver that is working, often with listing files or with your own Python loop."],
      c: ["key","SQL tab: where do the rows jump? Then the longest stage: compare the median and the maximum."], on: ["ui"], o: {"mem":{"l":"Reading the UI","c":["median 2 min, maximum 48 min","Shuffle Read: median 90 MB, maximum 21 GB","skew, not too few machines"],"hl":[2]}},
      f: [["ui","mem","good","Shuffle Read: median 90 MB, maximum 21 GB"]], note: "http://localhost:4040  →  SQL  →  longest stage  →  Summary Metrics", m: ["median 2 min, maximum 48 min","Shuffle Read: median 90 MB, maximum 21 GB","skew, not too few machines"] },
    { tag: "THEORY", n: "Skew", h: "Why does hashing not help?", 
      p: ["In a shuffle `hash(key) % 200` decides the target. That spreads the **keys** evenly, not the **rows**. If a fifth of all rides belongs to Central station, one task gets a fifth of the table, no matter how good the hash is. More partitions do not help either, because a single key cannot be divided by hashing. The same picture appears in every real data set: one large customer, one popular product, one country. And very often the largest key is `null` or an empty text.",
          "With a simple count skew does little, since each task sums up beforehand and Central station travels as one row per task. It hurts where *all* rows of a key must come together: in a join, in a window function `partitionBy(\"station\")`, with `collect_list` or `applyInPandas`. So check your keys before a big join: `groupBy(\"station\").count().orderBy(F.desc(\"count\")).show(10)`. This costs a minute, and it tells you whether one key is a thousand times larger than the middle one."],
      c: ["key","The hash divides keys, not rows. One frequent key makes one huge task, and null is often the most frequent."], on: ["skew"], o: {"mem":{"l":"Skew","c":["200 partitions, one key with 20 % of the rows","180 million rows in one task","400 partitions: still 180 million"],"hl":[2]}},
      f: [["skew","mem","good","180 million rows in one task"]], note: "rides.groupBy(\"station\").count().orderBy(F.desc(\"count\")).show(10)", m: ["200 partitions, one key with 20 % of the rows","180 million rows in one task","400 partitions: still 180 million"] },
    { tag: "SOLUTION", n: "Dividing the key", h: "How do you break up a large key?", 
      p: ["First let Spark do it. The adaptive execution recognises, for a sort-merge join, a partition as skewed when it is five times larger than the median **and** larger than 256 MB. It divides it into pieces and reads the counterpart of the other table several times. You need only leave AQE switched on. It does not help with window functions and `applyInPandas`, since there the whole group must stay together. And if one side is small, a broadcast is better; see the next step.",
          "By hand it is called **salting**. Add a random number from 0 to 19 to the large side, and copy each row of the other side twenty times, once with each number. Then join on `(station, salt)`. Central station is now twenty keys and is spread among twenty tasks. The price: the other side becomes twenty times as large. So salt only the few large keys. For null keys no salt is needed: they find no partner in a join anyway, so filter them out before, or handle them separately."],
      c: ["key","AQE divides skewed partitions in joins by itself. Salting: a random number on one side, copies on the other."], on: ["skew"], o: {"mem":{"l":"Dividing the key","c":["“Central” + 0…19","twenty keys instead of one","48 minutes become 3"],"hl":[2]}},
      f: [["skew","mem","good","twenty keys instead of one"]], note: "big.withColumn(\"salt\", (F.rand() * 20).cast(\"int\"))", m: ["“Central” + 0…19","twenty keys instead of one","48 minutes become 3"] },
    { tag: "CONCEPT", n: "The broadcast join", h: "What if one table is small?", 
      p: ["The rides have 900 million rows, the stations 300. Why send all rides through the network for that? Better: give **each** executor a copy of the station table as a dictionary in memory. Then every task looks up its rides on the spot. No shuffle of the rides, no border, no skew. This is the **broadcast hash join**, and it is by far the most effective single trick in Spark. A job of forty minutes becomes one of four, and only one word has changed.",
          "Spark does it by itself if it estimates a table at less than 10 MB (`spark.sql.autoBroadcastJoinThreshold`). But often it does not know the size, after a filter or your own function for example. Then you say it: `rides.join(F.broadcast(stations), \"station\")`. Do not exaggerate. The table is first fetched to the driver, then lies in every executor. With 2 GB and forty executors that is 80 GB of memory, and the driver may die. Up to some hundred megabytes it is mostly good."],
      c: ["key","Small table to everybody instead of the large one through the network. F.broadcast() up to some hundred MB."], on: ["join"], o: {"mem":{"l":"The broadcast join","c":["900 million rides ⨝ 300 stations","copy 300 rows to 20 machines","no shuffle of the rides, no skew"],"hl":[2]}},
      f: [["join","mem","good","copy 300 rows to 20 machines"]], note: "rides.join(F.broadcast(stations), \"station\")", m: ["900 million rides ⨝ 300 stations","copy 300 rows to 20 machines","no shuffle of the rides, no skew"] },
    { tag: "THEORY", n: "The sort-merge join", h: "What happens with two large tables?", 
      p: ["If both sides are large, both must travel. Spark distributes the two by the hash of the key, so that equal keys lie in the same partition. There it **sorts** both sides and walks through them side by side like two people comparing two sorted lists. This needs little memory, since it only ever holds the current key, and it can move what does not fit to disk. That is why Spark takes it for large tables: it is not the fastest, but it does not fall over.",
          "Costs: two shuffles and two sorts. You save them by making the sides smaller *before*: filter, choose only the needed columns, aggregate first and then join. Often the wrong order stands in the code. If you want the sum per station and the name of its district, first calculate 300 sums and join these, and not 900 million rides. If two tables are joined by the same key every night, they can be stored in **buckets** by this key, and the shuffle is paid only once, when writing."],
      c: ["key","Both sides are shuffled and sorted, then walked through. So first make them small, then join."], on: ["join"], o: {"mem":{"l":"The sort-merge join","c":["sum per station with the district","aggregate first: 300 rows","join 300 rows and not 900 million"],"hl":[2]}},
      f: [["join","mem","good","aggregate first: 300 rows"]], note: "Exchange → Sort → SortMergeJoin ← Sort ← Exchange", m: ["sum per station with the district","aggregate first: 300 rows","join 300 rows and not 900 million"] },
    { tag: "PROBLEM", n: "More rows than before", h: "Why is the sum too large?", 
      p: ["A join gives a row for **each pair**. If a station stands twice in the station table, because somebody wrote “Harbour” with an old and a new district, every Harbour ride appears twice, and the sum of minutes is doubled. Nobody sees an error. If both sides have many rows per key, 10,000 rides times 5,000 positions at the same station make fifty million rows from one key. In the UI this is the arrow on which the number jumps, and it is the most frequent reason for jobs that never finish.",
          "So check before joining that the key of the smaller side is unique, as a test and not by eye. Compare the number of rows before and after. Ask whether you need the columns at all or only want to know *whether* a partner exists: then `left_semi` is right, which never multiplies, and `left_anti` for “has no partner”. If you want the last position before each ride, you need no equality but a time window; first reduce the positions to one per bicycle and minute. And a `dropDuplicates` at the end only hides the mistake, at a high price."],
      c: ["warn","A join gives all pairs. Check that the key is unique, compare the counts, use left_semi for “exists”."], bad: ["join"], o: {"mem":{"l":"More rows than before","c":["“Harbour” twice in the station table","each ride at the Harbour twice","sum of minutes doubled, no error"],"hl":[2]}},
      f: [["join","mem","bad","each ride at the Harbour twice"]], note: "assert stations.count() == stations.select(\"station\").distinct().count()", m: ["“Harbour” twice in the station table","each ride at the Harbour twice","sum of minutes doubled, no error"] },
    { tag: "CONCEPT", n: "What a UDF costs", h: "Why is my own function so slow?", 
      p: ["The built-in functions run in the JVM, translated into machine code for the whole stage. If you write a **UDF** in Python, Spark cannot see into it. It starts a Python process beside each task, packs the rows, sends them over, Python calculates row by row, and everything goes back the same way. A function such as `lambda s: s.strip().lower()` is thus easily ten times slower than `F.lower(F.trim(\"station\"))`, which does the same thing. In the plan it stands as `BatchEvalPython`.",
          "The second price is hidden. The optimiser does not know what your function does. So a filter with a UDF cannot be pushed into the Parquet file, and everything is read. It also assumes that it may call the function several times or not at all, so side effects do not belong in it. Therefore ask in this order: is there a built-in function (there are more than 400)? Can it be done with `F.when`, `F.regexp_extract`, or with higher functions such as `F.transform` for lists? Only then your own."],
      c: ["key","A Python UDF costs the way there and back for each row, and the optimiser is blind. First look for a built-in function."], on: ["py"], o: {"mem":{"l":"What a UDF costs","c":["UDF: s.strip().lower()","rows go to Python and back","F.lower(F.trim(…)) stays in the JVM"],"hl":[2]}},
      f: [["py","mem","good","rows go to Python and back"]], note: "BatchEvalPython [clean(station)]      # the sign in the plan", m: ["UDF: s.strip().lower()","rows go to Python and back","F.lower(F.trim(…)) stays in the JVM"] },
    { tag: "CONCEPT", n: "Arrow and pandas UDFs", h: "And if it has to be Python?", v: "Spark 4.2", 
      p: ["Then send **columns** instead of rows. With `@F.pandas_udf(\"double\")` your function gets a pandas series with up to 10,000 values and returns one of the same length. The data travels in the Arrow format, which needs no unpacking of single values, and inside you calculate with NumPy. That is often five to fifty times faster than the row-wise function. For whole groups there is `groupBy(\"station\").applyInPandas(f, schema)`: a DataFrame per station goes in, one comes out, ideal for a small model per station, but the group must fit into memory.",
          "`mapInPandas` gets an iterator of batches, so you load a model once and not once per row. Since **Spark 4.2** ordinary Python UDFs also travel by Arrow by default. The packing thus becomes cheaper without a change to the code, but your function is still called once per value. The switch also has slightly different rules for converting types: a function that returns a number although a text was declared can now give another result. Therefore test before upgrading, and always return the declared type."],
      c: ["key","pandas_udf calculates per batch, with Arrow in between. Since 4.2 simple UDFs travel by Arrow too, but calculate per value."], on: ["py"], o: {"mem":{"l":"Arrow and pandas UDFs","c":["1 million values","row by row: 1 million calls","in batches of 10,000: 100 calls"],"hl":[2]}},
      f: [["py","mem","good","row by row: 1 million calls"]], note: "@F.pandas_udf(\"double\")\\ndef haversine(a: pd.Series, b: pd.Series) -> pd.Series: …", m: ["1 million values","row by row: 1 million calls","in batches of 10,000: 100 calls"] },
    { tag: "CONCEPT", n: "Memory and cores", h: "Which settings matter?", 
      p: ["Few. **Cores per executor**: four or five; with more they get in each other’s way with memory and storage. **`spark.executor.memory`**: is shared by all the cores of the executor. With 16 GB and four cores a task has about 2.4 GB for sorting and joining, since a part is reserved. If a partition needs more, Spark **spills** it to disk: slow, but no crash. So the first remedy for spilling is not more memory but **more partitions**, for then each is smaller.",
          "Python processes live *outside* this memory, in the **overhead**, by default ten percent. With pandas UDFs that is too little, the container is killed from outside, and the log says only “exit code 137” or “killed by YARN”. Then raise `spark.executor.memoryOverhead`. If the driver dies, somebody has fetched too much, or a broadcast was too large. An `OutOfMemoryError` on a single executor is mostly skew. You see: each kind of crash points to one cause, and “simply more memory” is seldom the answer."],
      c: ["key","Spilling: more partitions. Exit code 137 with Python: more overhead. Driver dead: collect or broadcast. One executor dead: skew."], on: ["ui"], o: {"mem":{"l":"Memory and cores","c":["exit code 137 during a pandas UDF","Python lives in the overhead","raise memoryOverhead, not memory"],"hl":[2]}},
      f: [["ui","mem","good","Python lives in the overhead"]], note: "--executor-cores 4 --executor-memory 16g --conf spark.executor.memoryOverhead=4g", m: ["exit code 137 during a pandas UDF","Python lives in the overhead","raise memoryOverhead, not memory"] },
    { tag: "CONCEPT", n: "Reading less", h: "What is the fastest shuffle?", 
      p: ["The one that does not take place, and the fastest gigabyte is the one that is not read. Filter on the partition column **directly**: `F.col(\"day\") == \"2026-12-15\"` opens one folder. If you write `F.date_format(\"day\", \"yyyy-MM\") == \"2026-12\"`, Spark may have to look at everything, since a function stands around the column. Take a range instead. Check it in the plan under `PartitionFilters`. Choose only the needed columns, `select(\"station\", \"minutes\")`, for Parquet reads by column.",
          "Then the files. A million files of 50 KB mean a million openings, and the driver works for minutes on the list alone before the first task begins. Join small ones regularly, to 128 MB up to 1 GB. If you filter by two columns often, sort within the files, so that the statistics of the row groups exclude whole parts. And *dynamic partition pruning* does something fine by itself: if you join with a filtered table of days, Spark uses its days to open only the matching folders of the large table."],
      c: ["key","Filter on the bare partition column, choose columns, keep files between 128 MB and 1 GB."], on: ["ui"], o: {"mem":{"l":"Reading less","c":["date_format(day) = '2026-12'","function around the column","all 365 folders; a range opens 31"],"hl":[2]}},
      f: [["ui","mem","good","function around the column"]], note: ".filter(F.col(\"day\").between(\"2026-12-01\", \"2026-12-31\")).select(\"station\", \"minutes\")", m: ["date_format(day) = '2026-12'","function around the column","all 365 folders; a range opens 31"] },
    { tag: "CASE", n: "From 50 to 6 minutes", h: "In what order does Kim proceed?", 
      p: ["**Look:** the longest stage has the median 2 and the maximum 48 minutes, with 21 GB in one task. **One:** the join with the 300 stations was a sort-merge join, because the size of the table was unknown after a UDF. `F.broadcast` instead: the first shuffle is gone, 50 → 41. **Two:** the UDF, which trimmed names, becomes `F.trim`. The filter is now pushed to the file, 41 → 30. **Three:** the join with the positions. The positions are reduced beforehand to one per bicycle and minute, instead of six: 30 → 21.",
          "**Four:** Central station still takes 18 minutes. AQE did not divide it, since a window function by station came right behind. Kim changes the window to `partitionBy(\"station\", \"day\")`, which the question needed anyway. 21 → 6 minutes. Then Kim takes ten machines instead of twenty: nine minutes at half the price, and that is good enough for the night. For each step the numbers stand in the pull request. The settings of the cluster were not touched in any of the steps."],
      c: ["key","Look, one change, measure, note. Four changes in the query, none in the settings."], on: ["ui"], o: {"mem":{"l":"From 50 to 6 minutes","c":["50 → 41 → 30 → 21 → 6 minutes","broadcast, no UDF, fewer rows, smaller groups","then half the machines: 9 minutes"],"hl":[2]}},
      f: [["ui","mem","good","broadcast, no UDF, fewer rows, smaller groups"]], note: "median 2, max 48   →   median 1, max 2", m: ["50 → 41 → 30 → 21 → 6 minutes","broadcast, no UDF, fewer rows, smaller groups","then half the machines: 9 minutes"] },
    { tag: "RECAP", n: "Look first", h: "What do you take along?", 
      p: ["In the UI: where do the rows jump, and how far apart are the median and the maximum? Skew: broadcast, AQE, salt, or a smaller group. A small table goes to everybody. Large joins get smaller sides beforehand, and the key of one side is unique. Built-in functions before pandas UDFs before simple UDFs. Spilling calls for more partitions, exit code 137 for more overhead. The cheapest work is what is not read.",
          "The job runs quickly now, and quickly it can also do nonsense. On Thursday the app sends the minutes as seconds. In six minutes, faster than ever, the wrong numbers of 900 million rides are in the table, and the correct ones have been overwritten. Nobody noticed, and nobody can go back. What is missing is a contract about what may come in, and a table that remembers its past. Pandera, data contracts, Iceberg and Delta are the subject of the last lesson of this module."],
      c: ["key","Median and maximum, broadcast, unique keys, built-in functions, more partitions. One change at a time."], on: ["ui"], o: {"mem":{"l":"Look first","c":["Thursday: minutes come as seconds","the job is fast and green","the right numbers are overwritten"],"hl":[2]}},
      f: [["ui","mem","good","the job is fast and green"]], note: "look → one change → measure → note", m: ["Thursday: minutes come as seconds","the job is fast and green","the right numbers are overwritten"] },
  ],
  code: { title: 'PYTHON', name: "skew.py", src: `import random, zlib
from collections import Counter, defaultdict

def bucket(key, n): return zlib.crc32(repr(key).encode()) % n
def summary(sizes):
    s = sorted(sizes); return f"median {s[len(s) // 2]:>5}, max {s[-1]:>6}"

random.seed(7)
names = [f"station {i}" for i in range(300)]
rides = [("Central" if random.random() < .2 else random.choice(names), i) for i in range(100_000)]
stations = [(n, "East" if i % 2 else "West") for i, n in enumerate(names)] + [("Central", "Centre")]

def shuffle(rows, key, n):
    parts = defaultdict(list)
    for r in rows: parts[bucket(key(r), n)].append(r)
    return [parts[i] for i in range(n)]

for n in (200, 400):
    print(f"{n} partitions:   ", summary(len(p) for p in shuffle(rides, lambda r: r[0], n)))
print("largest keys:     ", Counter(k for k, _ in rides).most_common(2))

SALT = 20
big = [((k, random.randrange(SALT) if k == "Central" else 0), v) for k, v in rides]            # salt only the large key
small = [((k, s), d) for k, d in stations for s in range(SALT if k == "Central" else 1)]        # copies on the other side
left, right = shuffle(big, lambda r: r[0], 200), shuffle(small, lambda r: r[0], 200)
print("with salt:        ", summary(map(len, left)), f"| other side {len(stations)} -> {len(small)} rows")

def join(left, right):
    table = defaultdict(list)
    for k, d in right: table[k].append(d)
    return [(k, v, d) for k, v in left for d in table[k]]
salted = Counter(d for l, r in zip(left, right) for _, _, d in join(l, r))
print("same result:      ", salted == Counter(d for _, _, d in join(rides, stations)), dict(salted)["Centre"])

def split(sizes, factor=5, least=1000):                                 # what AQE does with a skewed partition
    middle = sorted(sizes)[len(sizes) // 2]
    out = []
    for s in sizes:
        pieces = -(-s // max(middle, 1)) if s > factor * middle and s > least else 1
        out += [s // pieces] * pieces
    return out
sizes = [len(p) for p in shuffle(rides, lambda r: r[0], 200)]
print("like AQE:         ", summary(split(sizes)))`, out: `200 partitions:    median   286, max  20511
400 partitions:    median   252, max  20277
largest keys:      [('Central', 19999), ('station 113', 320)]
with salt:         median   479, max   1853 | other side 301 -> 320 rows
same result:       True 19999
like AQE:          median   284, max   1357
` },
  codes: [{ title: 'PYTHON', name: "joins.py", src: `def sort_merge(left, right):
    """Both sides sorted, walked through side by side. Only the current key is held in memory."""
    left, right = sorted(left), sorted(right)
    out, j = [], 0
    for key, value in left:
        while j < len(right) and right[j][0] < key: j += 1
        k = j
        while k < len(right) and right[k][0] == key:
            out.append((key, value, right[k][1])); k += 1
    return out

rides = [("Harbour", 12), ("Zoo", 7), ("Harbour", 25), ("Zoo", 3), ("Nowhere", 9)]
stations = [("Harbour", "South"), ("Zoo", "West")]
print(sort_merge(rides, stations))

twice = stations + [("Harbour", "East")]                                 # old and new district
good, bad = sort_merge(rides, stations), sort_merge(rides, twice)
print("sum of minutes:", sum(m for _, m, _ in good), "->", sum(m for _, m, _ in bad), "| rows", len(good), "->", len(bad))

def semi(left, right): keys = {k for k, _ in right}; return [r for r in left if r[0] in keys]
def anti(left, right): keys = {k for k, _ in right}; return [r for r in left if r[0] not in keys]
print("semi:", len(semi(rides, twice)), "| anti:", anti(rides, twice))

def travels(large, small, machines, small_mb):
    """Rows (large side) and MB (small side) that go through the network."""
    return {"sort-merge": (large, small_mb), "broadcast": (0, small_mb * machines)}
for name, mb in (("300 stations", 1), ("a table of 2 GB", 2048)):
    way = travels(900_000_000, 300, 40, mb)
    print(f"{name}: broadcast sends {way['broadcast'][1]:,} MB instead of {way['sort-merge'][0]:,} rides")

print("one key, 10,000 rides x 5,000 positions =", f"{10_000 * 5_000:,}", "rows")`, out: `[('Harbour', 12, 'South'), ('Harbour', 25, 'South'), ('Zoo', 3, 'West'), ('Zoo', 7, 'West')]
sum of minutes: 47 -> 84 | rows 4 -> 6
semi: 4 | anti: [('Nowhere', 9)]
300 stations: broadcast sends 40 MB instead of 900,000,000 rides
a table of 2 GB: broadcast sends 81,920 MB instead of 900,000,000 rides
one key, 10,000 rides x 5,000 positions = 50,000,000 rows
` }, { title: 'PYTHON', name: "udf_cost.py", lib: "pyarrow", src: `import pickle, time
import pyarrow as pa, pyarrow.compute as pc

n = 300_000
names = [" Harbour ", "Town hall", " Zoo"] * (n // 3)
column = pa.array(names)
def best(f): return min((lambda t: (f(), time.perf_counter() - t)[1])(time.perf_counter()) for _ in range(3))

def row_udf(size=100):                                                   # the old way: pickled rows, one call per value
    out = []
    for i in range(0, n, size):
        rows = pickle.loads(pickle.dumps([(s,) for s in names[i:i + size]]))
        out += pickle.loads(pickle.dumps([(lambda s: s.strip().lower())(s) for (s,) in rows]))
    return out

def ship(array):                                                         # to the other process and back, as Arrow
    sink = pa.BufferOutputStream()
    batch = pa.record_batch([array], names=["s"])
    with pa.ipc.new_stream(sink, batch.schema) as w: w.write_batch(batch)
    return pa.ipc.open_stream(sink.getvalue()).read_all().column("s")

def arrow_udf(): return ship(pc.utf8_lower(pc.utf8_trim_whitespace(ship(column))).combine_chunks())
def built_in(): return pc.utf8_lower(pc.utf8_trim_whitespace(column))

print("same result:", row_udf() == arrow_udf().to_pylist() == built_in().to_pylist())
slow, fast, inside = best(row_udf), best(arrow_udf), best(built_in)
print("batches with Arrow are faster than rows with pickle:", slow > 2 * fast)
print("without the way there and back it is faster still:  ", fast > inside)
print("calls:", f"{n:,} for the row-wise function,", n // 10_000, "for one with batches of 10,000")`, out: `same result: True
batches with Arrow are faster than rows with pickle: True
without the way there and back it is faster still:   True
calls: 300,000 for the row-wise function, 30 for one with batches of 10,000
` }, { title: 'PYTHON', name: "tuning_spark.py", norun: true, src: `import pandas as pd
from pyspark.sql import SparkSession, functions as F, Window

spark = (SparkSession.builder.appName("tuning")
         .config("spark.sql.adaptive.enabled", "true")                    # the default since 3.2
         .config("spark.sql.shuffle.partitions", "1000")
         .config("spark.executor.cores", "4").config("spark.executor.memory", "16g")
         .config("spark.executor.memoryOverhead", "4g")                   # Python processes live here
         .getOrCreate())

rides = (spark.read.parquet("s3://city/clean/rides/")
         .filter(F.col("day").between("2026-12-01", "2026-12-31"))         # bare column: only 31 folders
         .select("ride_id", "bike", "station", "day", "minute", "minutes", "lat", "lon"))
stations = spark.read.parquet("s3://city/clean/stations/")

rides.groupBy("station").count().orderBy(F.desc("count")).show(10)         # is there one huge key?
assert stations.count() == stations.select("station").distinct().count()   # unique, or rows multiply

named = rides.join(F.broadcast(stations), "station")                       # no shuffle of the rides

# two large tables: make one of them small beforehand
positions = (spark.read.parquet("s3://city/clean/positions/")
             .groupBy("bike", "day", "minute").agg(F.avg("lat").alias("b_lat"), F.avg("lon").alias("b_lon")))
joined = named.join(positions, ["bike", "day", "minute"], "left")

# salting by hand, if AQE cannot help
SALT = 20
left = joined.withColumn("salt", F.when(F.col("station") == "Central", (F.rand(seed=1) * SALT).cast("int")).otherwise(0))

@F.pandas_udf("double")
def distance(a: pd.Series, b: pd.Series) -> pd.Series:                     # one call per batch, not per row
    return ((a - b) ** 2) ** 0.5

gap = Window.partitionBy("station", "day").orderBy("minute")               # smaller groups than only by station
result = (joined.withColumn("off", distance("lat", "b_lat"))
          .withColumn("before", F.lag("minute").over(gap)))
result.explain(mode="formatted")                                           # BroadcastHashJoin? ArrowEvalPython? how many Exchange?

def model_per_station(df: pd.DataFrame) -> pd.DataFrame:                   # the whole group must fit into memory
    return pd.DataFrame({"station": [df.station.iloc[0]], "mean": [df.minutes.mean()]})
result.groupBy("station").applyInPandas(model_per_station, schema="station string, mean double").show()` }],
  quiz: [["In a stage the median of the tasks is 2 minutes, the maximum 48. What is the cause?",["Too few machines","One key with very many rows","Partitions that are too small"],1,"This is skew. More machines do not shorten the longest task."],["You join 900 million rides with 300 stations. What is the best way?",["Broadcast the stations","Sort both sides","Salt the stations"],0,"Each executor gets a copy, and the rides do not travel at all."],["After a join the sum of minutes is too large, without an error. What do you check first?",["The memory of the executors","Whether the key of the other table is unique","The number of partitions"],1,"A join gives a row for each pair. Double keys multiply the rows."]],
  cheat: ["UI: SQL tab (where do the rows jump?) → longest stage → median against maximum.","Skew: `broadcast`, AQE (only joins, > 5 × median and > 256 MB), salt, smaller groups, remove `null` keys.","`F.broadcast(small)`: up to some hundred MB. By itself below 10 MB.","Large join: filter, `select`, aggregate first. The key of one side must be unique. “Exists?”: `left_semi`, `left_anti`.","Built-in `F.…` > `pandas_udf` > UDF. Signs in the plan: `ArrowEvalPython`, `BatchEvalPython`.","Spill: more partitions. Exit 137: `memoryOverhead`. Driver dead: `collect` or a broadcast.","Four cores per executor. Files of 128 MB to 1 GB.","Filter on the bare partition column, no function around it."],
}),
/* == end pyspark-tuning == */
/* == data-quality-lakehouse == */
'data-quality-lakehouse': lesson({
  min: 36,
  learn: ["Check a table against a schema and report all errors at once","Divide bad rows from good ones without stopping everything","Agree on a data contract and check changes against it","Explain how a table format makes files into a table with transactions","Use time travel, merges and schema changes with Iceberg or Delta","Look after a table: compaction, expiry, deletion"],
  met: ["Input", "Operation", "Result"],
  boxes: [["check","The check","list","what may come in"],["contract","The contract","star","what both sides promise"],["snap","The snapshot","layers","one state of the table"],["file","The files","db","Parquet, never changed"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Minutes that are seconds", h: "What was missing on Thursday?", 
      p: ["On Thursday the app got a new version. Since then it sends the length of a ride in seconds and still calls the field `minutes`. The nightly job read 900 million rides in six minutes, all tasks were green, and the mayor learned that the average ride lasts twelve hours. Kim wants to go back to Wednesday. That is not possible: `overwrite` has deleted the old files. And while the job was writing, a colleague read half of the new table and half of the old one.",
          "Three things were missing. First a **check** at the entrance that says “a ride lasts at most 1,440 minutes, and the usual mean is twelve”. Second an **agreement** with the team of the app about what the fields mean and who gives notice of changes. Third a **table that remembers**, in which a write is either wholly visible or not at all, and in which yesterday can still be read. This lesson builds all three: small in plain Python, and then with Pandera, a contract, and the table formats Iceberg and Delta Lake."],
      c: ["key","A check for the data, a contract between the teams, and a table with a past."], on: ["check"], o: {"mem":{"l":"Minutes that are seconds","c":["minutes = 720 instead of 12","the job is green, the old table deleted","no way back to Wednesday"],"hl":[2]}},
      f: [["check","mem","good","the job is green, the old table deleted"]], note: "12 minutes → 720 “minutes”", m: ["minutes = 720 instead of 12","the job is green, the old table deleted","no way back to Wednesday"] },
    { tag: "CONCEPT", n: "A schema for a table", h: "What does Pandera do?", 
      p: ["Pydantic checks one object, **Pandera** a whole table. You write a class with the columns, their types and their rules: `minutes: float = pa.Field(gt=0, le=1440)`. Then `Rides.validate(df)` returns the table or raises an error. It works with pandas, Polars and PySpark; you import `pandera.pandas`, `pandera.polars` or `pandera.pyspark`. The checks run on whole columns, so they are quick, even with millions of rows.",
          "Beside rules for single values there are those for the *whole*: `unique=[\"ride_id\"]`, or a function with `@pa.dataframe_check` that compares two columns, such as end after start. With the decorator `@pa.check_types` a function checks its input and output by the annotation `DataFrame[Rides]`, and the signature finally says what is in the table. Important is `lazy=True`: without it the first error stops everything; with it you get **all** errors as a table, with column, rule, value and row. For a message to the other team that is the difference between one mail and seven."],
      c: ["key","A class describes columns, types and rules. validate(lazy=True) reports all errors at once."], on: ["check"], o: {"mem":{"l":"A schema for a table","c":["3 rules broken in 12 rows","lazy=True","one table with 12 lines, not one error after another"],"hl":[2]}},
      f: [["check","mem","good","lazy=True"]], note: "class Rides(pa.DataFrameModel):\\n    minutes: float = pa.Field(gt=0, le=1440)", m: ["3 rules broken in 12 rows","lazy=True","one table with 12 lines, not one error after another"] },
    { tag: "TRADE-OFF", n: "Stop, sort out or warn", h: "What happens to the bad rows?", 
      p: ["Of 24,000 rides three have no station. If you stop the night because of that, the mayor has no report, and after the third time somebody switches the check off. If you silently drop the three, nobody will ever know. So decide **per rule**. *Stop* if the whole is doubtful: a column is missing, the mean is sixty times as large, there are no rows. *Sort out* if single rows are broken: they go with the reason into a separate table, the **quarantine**, and the rest goes on.",
          "*Warn* if something is only odd: 8 percent fewer rides than usual, perhaps because of rain. The quarantine needs a limit, or it becomes a dustbin: more than one percent sorted out means stop. And somebody must look at it and load the rows again after a repair. Checks for single rows would not have found the seconds by the way, if the limit had been set generously. The **distribution** found them: compare mean, share of null values and number of rows with the last few weeks. Three such numbers per table find most disasters."],
      c: ["warn","Decide per rule: stop, quarantine or warn. Compare distributions, not only single values."], bad: ["check"], o: {"mem":{"l":"Stop, sort out or warn","c":["3 of 24,000 without a station","quarantine with the reason","23,997 go on; above 1 % the job stops"],"hl":[2]}},
      f: [["check","mem","bad","quarantine with the reason"]], note: "good, bad = split(rows);  assert len(bad) <= 0.01 * len(rows)", m: ["3 of 24,000 without a station","quarantine with the reason","23,997 go on; above 1 % the job stops"] },
    { tag: "CONCEPT", n: "Data contracts", h: "Who may change a column?", 
      p: ["A check at your entrance notices the error at two in the morning. It would be better if it never arose. A **data contract** is a file in Git that producer and consumer agree on: names, types and *meanings* of the fields (“minutes: duration in minutes, not negative”), how fresh the data is, who answers when something breaks, and how much notice a change needs. There is an open standard for it in YAML, the *Open Data Contract Standard*, but a small file of your own is a good beginning.",
          "It only works if a machine checks it, and at the side of the **producer**: in the pull request of the app. There the test compares the new schema with the agreed one. A new optional column is harmless. Removing, renaming, changing the type or turning a required field into an optional one breaks consumers and needs a new version, during which both exist side by side. That is the same compatibility as with an API or with messages in Kafka. The seconds in the field `minutes` would have changed only the meaning, not the type. For this there is the description, and a name such as `duration_s` that does not lie."],
      c: ["key","Fields, meaning, freshness, owner, notice, as a file in Git and checked in the producer’s pull request."], on: ["contract"], o: {"mem":{"l":"Data contracts","c":["app wants to rename “minutes”","the check in its own pull request turns red","old and new for four weeks side by side"],"hl":[2]}},
      f: [["contract","mem","good","the check in its own pull request turns red"]], note: "- name: duration_s   type: integer   required: true   unit: seconds", m: ["app wants to rename “minutes”","the check in its own pull request turns red","old and new for four weeks side by side"] },
    { tag: "THEORY", n: "What a folder cannot do", h: "Why are Parquet files not a table?", 
      p: ["A folder full of Parquet files looks like a table, but it lacks nearly everything that a database can do. If a job writes ten files and breaks off after six, readers see six. If you replace a day, it is empty for a moment. Two jobs that write at the same time overwrite each other. A row can neither be changed nor deleted without rewriting its file. A renamed column is `null` in all the old files. And to begin with, a reader must list the folder, which takes minutes with a million files.",
          "A database solves this, but it holds its data in its own format, costs per terabyte, and only it can read them. The **lakehouse** wants both: cheap open files in an object store such as S3, *and* transactions. The idea is surprisingly small. Leave the files as they are, never change one, and write beside them a **list of which files belong to the table now**. Whoever reads looks into the list and not into the folder. Everything else in this lesson follows from that."],
      c: ["key","Files alone have no transactions, no deletion, no past. The remedy: a list of which files count."], on: ["file"], o: {"mem":{"l":"What a folder cannot do","c":["job breaks off after 6 of 10 files","folder: readers see 6","with a list: the 6 are not on it, nobody sees them"],"hl":[2]}},
      f: [["file","mem","good","folder: readers see 6"]], note: "table = the current list of files, not the folder", m: ["job breaks off after 6 of 10 files","folder: readers see 6","with a list: the 6 are not on it, nobody sees them"] },
    { tag: "CONCEPT", n: "Snapshots", h: "How does a list become a transaction?", 
      p: ["Each write produces new files and then a new list, a **snapshot**: “version 8 consists of a, b and d”. Only then a single pointer is set from 7 to 8. This one step is atomic: it succeeds or it does not. Readers who began with version 7 go on reading 7 undisturbed, since its files are still there. If the job breaks off before that, there are a few orphaned files, but no broken table.",
          "And if two write at the same time? Both have begun with version 7 and both want to write 8. One is first. The other notices that the pointer no longer stands at 7, and must look: did we touch the same files? If not, it puts its change on top of 8 and writes 9. If so, it raises an error and has to calculate again. This is **optimistic locking**, which you know from databases. In the program below it takes ten lines, for the operating system can create a file “only if it does not exist yet”."],
      c: ["key","Write new files, then a new list, then move one pointer. Whoever comes too late looks and tries again."], on: ["snap"], o: {"mem":{"l":"Snapshots","c":["A and B begin with version 7","A writes 8, B wants to as well","B sees 8, puts its change on top: 9"],"hl":[2]}},
      f: [["snap","mem","good","A writes 8, B wants to as well"]], note: "open(f\"{version}.json\", \"x\")      # fails if somebody was faster", m: ["A and B begin with version 7","A writes 8, B wants to as well","B sees 8, puts its change on top: 9"] },
    { tag: "SOLUTION", n: "Time travel", h: "How does Kim get back to Wednesday?", 
      p: ["Since old lists and files remain, the past can be read. In Delta: `SELECT * FROM rides VERSION AS OF 7` or `TIMESTAMP AS OF '2026-12-16'`. In Iceberg it is the same, and `table.scan(snapshot_id=…)` in Python. Thus the repair of Thursday becomes one line: `RESTORE TABLE rides TO VERSION AS OF 7`, or in Iceberg the procedure `rollback_to_snapshot`. No file is copied. Only the pointer moves, which takes seconds, even with four terabytes.",
          "There are further uses. You compare yesterday’s state with today’s and see which rows have changed. A model for predictions notes the version of its training data and can be repeated a year later. And *write, audit, publish* becomes simple: Iceberg can write to a **branch**, there the checks run, and only then `main` is moved to it. The mayor never sees unchecked data. But time travel is **not a backup**: old versions are cleaned up after some days, and whoever deletes the folder deletes the past with it."],
      c: ["key","Old lists stay readable. Going back moves only the pointer. But it is no backup."], on: ["snap"], o: {"mem":{"l":"Time travel","c":["Thursday: version 8 is wrong","RESTORE … VERSION AS OF 7","seconds, no file copied"],"hl":[2]}},
      f: [["snap","mem","good","RESTORE … VERSION AS OF 7"]], note: "SELECT count(*) FROM rides VERSION AS OF 7", m: ["Thursday: version 8 is wrong","RESTORE … VERSION AS OF 7","seconds, no file copied"] },
    { tag: "CONCEPT", n: "Changing and deleting", h: "How do you change a file that never changes?", 
      p: ["With `MERGE INTO` you bring changes in: known keys are updated, new ones inserted, all in one transaction. Since files are never altered, there are two ways. **Copy-on-write**: every file that contains an affected row is written anew. Reading stays quick, but for one row a file of 500 MB is rewritten. **Merge-on-read**: the file stays, and beside it is noted “row 4,711 no longer counts”. Writing is quick, and reading has to look at both.",
          "The modern form of this note is a **deletion vector**, a small bitmap per file. Delta has had it for some time, and Iceberg since version 3 of its format, which also adds *row lineage*, a trace of when each row was changed last. As a rule: large nightly loads, copy-on-write; many small changes, merge-on-read plus regular tidying up. And think of it: a deleted row is still in the old file for now. If somebody demands the deletion of their data by law, you must also let the old snapshots expire."],
      c: ["key","MERGE updates and inserts in one transaction. Copy-on-write: read fast. Deletion vectors: write fast."], on: ["file"], o: {"mem":{"l":"Changing and deleting","c":["1 row of a 500 MB file deleted","copy-on-write: 500 MB written anew","deletion vector: a few bytes beside it"],"hl":[2]}},
      f: [["file","mem","good","copy-on-write: 500 MB written anew"]], note: "MERGE INTO rides t USING new s ON t.ride_id = s.ride_id WHEN MATCHED THEN UPDATE SET * WHEN NOT MATCHED THEN INSERT *", m: ["1 row of a 500 MB file deleted","copy-on-write: 500 MB written anew","deletion vector: a few bytes beside it"] },
    { tag: "CONCEPT", n: "Changing the schema", h: "What happens to the old files?", 
      p: ["Adding a column to a folder of Parquet files or renaming one means writing everything anew, or living with chaos. **Iceberg** gives each column a *number*. The name is only a label for it. If you rename `minutes` to `duration`, number 4 stays number 4, and the old files are read correctly. If you delete a column and later add another with the same name, it gets a new number, and the old values do not turn up again like ghosts. Delta can do this as well, with *column mapping* switched on.",
          "The division can change too. With Iceberg you say `PARTITIONED BY (day(started_at))`, and a filter on `started_at` finds the right files by itself; nobody has to know a column `day`. That is called **hidden partitioning**. If you later want months instead of days, the new rule holds for new files, and the old ones remain. By default a table refuses rows with foreign columns: `schema enforcement`. Extending automatically, `mergeSchema`, is comfortable and lets every typing error in as a new column, so use it on purpose only."],
      c: ["key","Columns have numbers, so renaming rewrites nothing. Hidden partitions follow from the column itself."], on: ["snap"], o: {"mem":{"l":"Changing the schema","c":["RENAME COLUMN minutes TO duration","number 4 stays 4","no file is written anew"],"hl":[2]}},
      f: [["snap","mem","good","number 4 stays 4"]], note: "ALTER TABLE rides RENAME COLUMN minutes TO duration", m: ["RENAME COLUMN minutes TO duration","number 4 stays 4","no file is written anew"] },
    { tag: "VERSION", n: "Iceberg or Delta?", h: "Which one do you choose?", v: "December 2026", 
      p: ["Technically they are close. **Delta Lake** keeps a log of numbered JSON files beside the data and comes from Databricks; version 4 brought tables that are managed by a catalogue. **Iceberg** keeps a tree of metadata files, was made at Netflix, and is supported by a particularly large number of engines: Spark, Trino, Snowflake, BigQuery, Athena, DuckDB. Version 3 of its format is spreading in 2026. Going up to it is a one-way street, so first check that all your readers can handle it. Tools such as Delta’s UniForm write the metadata of both.",
          "So decide by your surroundings: with Databricks Delta, with a mixture of engines Iceberg. More important than the format is the **catalogue**, the service that knows which snapshot is the current one and who may read what: Unity Catalog, AWS Glue, Polaris, Lakekeeper. It holds the one pointer. In Python you need no Spark for small tables: `pyiceberg` and `deltalake` read and write directly with Arrow, and Polars and DuckDB read both. For a table of ten gigabytes that is a wonderfully small platform."],
      c: ["key","Databricks: Delta. Many engines: Iceberg. The catalogue holds the pointer. pyiceberg and deltalake work without Spark."], on: ["file"], o: {"mem":{"l":"Iceberg or Delta?","c":["Spark writes, Snowflake and DuckDB read","a format that all know, one catalogue","one copy of the data for all"],"hl":[2]}},
      f: [["file","mem","good","a format that all know, one catalogue"]], note: "DeltaTable(\"s3://city/rides\", version=7).to_pyarrow_table()", m: ["Spark writes, Snowflake and DuckDB read","a format that all know, one catalogue","one copy of the data for all"] },
    { tag: "CONCEPT", n: "Looking after a table", h: "What becomes of ten thousand versions?", 
      p: ["If a stream writes every minute, after a week there are ten thousand versions and just as many small files, and reading becomes slow. So a table needs care, every night by the orchestrator. **Compaction** joins small files: `OPTIMIZE rides` in Delta, `rewrite_data_files` in Iceberg. It can sort by a column at the same time, so that the statistics exclude more files. It produces a new snapshot with the same content, so readers notice nothing.",
          "**Expiry** throws old snapshots away and with them the files that no list names any more: `VACUUM` in Delta, by default only for files that have been unneeded for more than seven days, and `expire_snapshots` in Iceberg. Not before do you save storage, and not before are deleted personal data really gone. Do not set the period too short: a query that has been running for two hours still needs its old files. And tidy up **orphaned files** of jobs that broke off. Many managed services do all this by themselves; ask before you build it."],
      c: ["key","Compact small files, let old snapshots expire, remove orphans. Only expiry really deletes data."], on: ["file"], o: {"mem":{"l":"Looking after a table","c":["a write per minute, one week","10,080 versions, small files","nightly: compact, expire after 7 days"],"hl":[2]}},
      f: [["file","mem","good","10,080 versions, small files"]], note: "OPTIMIZE rides;   VACUUM rides RETAIN 168 HOURS", m: ["a write per minute, one week","10,080 versions, small files","nightly: compact, expire after 7 days"] },
    { tag: "CASE", n: "Thursday again", h: "What happens this time?", 
      p: ["The team of the app wants to send seconds. In its pull request the contract check turns red: `minutes` removed, `duration_s` new. They agree on four weeks with both fields. A week later the app has an error after all: for one model of phone it writes seconds into the field `minutes`. The nightly job loads the day into the branch `audit`. Pandera reports 2,100 rows over 1,440 minutes. That is 8.8 percent and thus above the limit of one percent. The job stops.",
          "`main` still points to Wednesday, so the mayor sees yesterday’s numbers with yesterday’s date. In the morning Kim finds a message with a table: rule, number, three examples, all of the same phone. The app is repaired by eleven, the day is loaded again, the checks pass, and the pointer moves on. Nobody has called at night, nothing was overwritten, and nobody had to explain a wrong number. Total damage: one report was four hours late."],
      c: ["key","Contract in the pull request, check on the branch, pointer only afterwards. An error becomes a delay."], on: ["contract"], o: {"mem":{"l":"Thursday again","c":["2,100 of 24,000 rows over the limit","8.8 % > 1 %","main stays at Wednesday, message to Kim"],"hl":[2]}},
      f: [["contract","mem","good","8.8 % > 1 %"]], note: "load → branch audit → checks → main", m: ["2,100 of 24,000 rows over the limit","8.8 % > 1 %","main stays at Wednesday, message to Kim"] },
    { tag: "RECAP", n: "From the bicycle to the table", h: "What do you take along?", 
      p: ["A schema for the table reports all errors at once. Per rule you decide: stop, quarantine or warn, and distributions find what single values hide. A contract prevents errors at the producer. A table format is a list of files with an atomic pointer, and from it follow transactions, time travel, merges and renaming without rewriting. The table wants care: compact, expire, tidy up.",
          "Look back at the module. A load that may run twice, an orchestrator that knows the order and the origin, Spark for what is too large for one machine, and now data one can rely on and go back to. That is the trade of data engineering, and most of it was not a tool but a thought: *make every step repeatable, and make the visible change one single, small step*. Kim’s pipeline now runs without Kim. The next modules ask what one can learn from such data."],
      c: ["key","Repeatable steps, checked data, and one small atomic step that makes them visible."], on: ["snap"], o: {"mem":{"l":"From the bicycle to the table","c":["files + a list + one pointer","a write is visible wholly or not at all","and Wednesday is still there"],"hl":[2]}},
      f: [["snap","mem","good","a write is visible wholly or not at all"]], note: "check → write files → commit the list → expire later", m: ["files + a list + one pointer","a write is visible wholly or not at all","and Wednesday is still there"] },
  ],
  code: { title: 'PYTHON', name: "quality.py", src: `from statistics import mean

class Rule:
    def __init__(self, name, column, ok, action="quarantine"):
        self.name, self.column, self.ok, self.action = name, column, ok, action

RULES = [
    Rule("station is there", "station", lambda v: bool(v)),
    Rule("0 < minutes <= 1440", "minutes", lambda v: isinstance(v, (int, float)) and 0 < v <= 1440),
    Rule("rain is odd", "minutes", lambda v: not isinstance(v, (int, float)) or v < 300, action="warn"),
]

class Stop(Exception): pass

def check(rows, usual_mean, limit=.01):
    if not rows: raise Stop("no rows")
    missing = {r.column for r in RULES} - rows[0].keys()
    if missing: raise Stop(f"columns missing: {sorted(missing)}")
    good, bad, warnings, seen = [], [], [], set()
    for i, row in enumerate(rows):                                           # like lazy=True: collect everything
        broken = [r for r in RULES if not r.ok(row[r.column])]
        reasons = [r.name for r in broken if r.action == "quarantine"]
        if row["ride_id"] in seen: reasons.append("ride_id twice")
        seen.add(row["ride_id"])
        warnings += [(i, r.name) for r in broken if r.action == "warn" and not reasons]
        (bad if reasons else good).append(row | {"why": reasons} if reasons else row)
    share = len(bad) / len(rows)
    if share > limit: raise Stop(f"{share:.1%} of the rows are bad, e.g. {bad[0]}")
    m = mean(r["minutes"] for r in good)
    if not usual_mean / 3 < m < usual_mean * 3: raise Stop(f"mean {m:.0f} minutes, usual are {usual_mean}")
    return good, bad, warnings

rides = [{"ride_id": i, "station": "Harbour", "minutes": 5 + i % 15} for i in range(1000)]
rides[17]["station"] = None; rides[18]["minutes"] = -4; rides[19]["ride_id"] = 3; rides[20]["minutes"] = 400

good, bad, warnings = check(rides, usual_mean=12)
print(len(good), "good,", len(bad), "in quarantine:", [(b["ride_id"], b["why"]) for b in bad], "| warnings:", warnings)

def attempt(name, rows):
    try: check(rows, usual_mean=12); print(name, "-> ok")
    except Stop as e: print(name, "->", e)
attempt("empty file", [])
attempt("renamed column", [{"ride_id": 1, "station": "Zoo", "duration": 5}])
attempt("one model of phone", [r | {"minutes": r["minutes"] * 200} if r["ride_id"] % 11 == 0 else r for r in rides[100:]])
attempt("all seconds, short rides", [r | {"minutes": r["minutes"] * 60} for r in rides[100:]])

def breaking(old, new):                                                      # the contract, checked in the pull request
    out = [f"{f} removed" for f in old if f not in new]
    out += [f"{f}: {old[f][0]} -> {new[f][0]}" for f in old if f in new and new[f][0] != old[f][0]]
    out += [f"{f} no longer required" for f in old if f in new and old[f][1] and not new[f][1]]
    return out
v1 = {"ride_id": ("int", True), "minutes": ("float", True)}
print("new optional field:", breaking(v1, v1 | {"weather": ("str", False)}))
print("renamed:           ", breaking(v1, {"ride_id": ("int", True), "duration_s": ("int", True)}))`, out: `997 good, 3 in quarantine: [(17, ['station is there']), (18, ['0 < minutes <= 1440']), (3, ['ride_id twice'])] | warnings: [(20, 'rain is odd')]
empty file -> no rows
renamed column -> columns missing: ['minutes']
one model of phone -> 7.1% of the rows are bad, e.g. {'ride_id': 110, 'station': 'Harbour', 'minutes': 2000, 'why': ['0 < minutes <= 1440']}
all seconds, short rides -> mean 720 minutes, usual are 12
new optional field: []
renamed:            ['minutes removed']
` },
  codes: [{ title: 'PYTHON', name: "table_format.py", src: `import json, os, tempfile, uuid
from pathlib import Path

class Conflict(Exception): pass

class Table:
    """Data files are never changed. log/<n>.json lists the files of version n. The newest number is the pointer."""
    def __init__(self, folder):
        self.data, self.log = Path(folder, "data"), Path(folder, "log")
        self.data.mkdir(exist_ok=True); self.log.mkdir(exist_ok=True)
        if self.version() < 0: self._commit(0, [])

    def version(self): return max((int(p.stem) for p in self.log.glob("*.json")), default=-1)
    def files(self, version=None):
        return json.loads(Path(self.log, f"{self.version() if version is None else version}.json").read_text())
    def _commit(self, version, files):
        with open(self.log / f"{version}.json", "x") as f: json.dump(files, f)    # "x": only one can win

    def write(self, rows):                                                        # a file that no list names yet
        name = uuid.uuid4().hex[:8] + ".json"
        (self.data / name).write_text(json.dumps(rows)); return name
    def read(self, version=None, where=lambda r: True):
        return [r for name in self.files(version) for r in json.loads((self.data / name).read_text()) if where(r)]

    def commit(self, add=(), remove=(), based_on=None):
        base = self.version() if based_on is None else based_on
        while True:
            now = self.version()
            if now != base and set(remove) - set(self.files(now)): raise Conflict("somebody has replaced the same files")
            files = [f for f in self.files(now) if f not in remove] + list(add)
            try: self._commit(now + 1, files); return now + 1
            except FileExistsError: continue                                      # somebody was faster: look again

    def append(self, rows): return self.commit([self.write(rows)])
    def merge(self, rows, key):                                                   # copy-on-write
        base, new = self.version(), {r[key]: r for r in rows}
        add, remove = [], []
        for name in self.files(base):
            old = json.loads((self.data / name).read_text())
            hit = [r[key] for r in old if r[key] in new]
            if hit: remove.append(name); add.append(self.write([new.pop(r[key], r) for r in old]))
        if new: add.append(self.write(list(new.values())))
        return self.commit(add, remove, base)
    def restore(self, version): return self.commit(self.files(version), self.files())
    def compact(self): return self.commit([self.write(self.read())], self.files())
    def vacuum(self, keep):
        for p in sorted(self.log.glob("*.json"), key=lambda p: int(p.stem))[:-keep]: p.unlink()
        needed = {f for p in self.log.glob("*.json") for f in json.loads(p.read_text())}
        gone = [p for p in self.data.iterdir() if p.name not in needed]
        for p in gone: p.unlink()
        return len(gone)

with tempfile.TemporaryDirectory() as folder:
    t = Table(folder)
    t.append([{"id": 1, "min": 12}, {"id": 2, "min": 7}]); t.append([{"id": 3, "min": 25}])
    print("version", t.version(), t.read())
    t.write([{"id": 99, "min": 0}])                                               # the job breaks off before the commit
    print("orphaned file, readers see:", len(t.read()), "rows,", len(os.listdir(t.data)), "files in the folder")

    wednesday = t.version()
    t.merge([{"id": 2, "min": 420}, {"id": 4, "min": 600}], "id")                 # Thursday: seconds as minutes
    print("Thursday:", [r["min"] for r in t.read()], "| Wednesday:", [r["min"] for r in t.read(wednesday)])
    print("restored as version", t.restore(wednesday), [r["min"] for r in t.read()])

    base = t.version()                                                            # two jobs begin with the same version
    a = t.commit([t.write([{"id": 5, "min": 9}])], based_on=base)
    b = t.commit([t.write([{"id": 6, "min": 8}])], based_on=base)
    print("two appends:", a, b, "| rows:", len(t.read()))
    first = t.files()[0]; base = t.version()
    t.commit([t.write([{"id": 1, "min": 1}])], [first], base)
    try: t.commit([t.write([{"id": 1, "min": 2}])], [first], base)
    except Conflict as e: print("conflict:", e)

    before = sorted(r["id"] for r in t.read()); t.compact()
    print("compacted:", len(t.files()), "file, same rows:", before == sorted(r["id"] for r in t.read()))
    print("vacuum removes", t.vacuum(keep=1), "files, left:", len(os.listdir(t.data)))
    try: t.read(wednesday)
    except FileNotFoundError: print("Wednesday can no longer be read")`, out: `version 2 [{'id': 1, 'min': 12}, {'id': 2, 'min': 7}, {'id': 3, 'min': 25}]
orphaned file, readers see: 3 rows, 3 files in the folder
Thursday: [25, 12, 420, 600] | Wednesday: [12, 7, 25]
restored as version 4 [12, 7, 25]
two appends: 5 6 | rows: 5
conflict: somebody has replaced the same files
compacted: 1 file, same rows: True
vacuum removes 9 files, left: 1
Wednesday can no longer be read
` }, { title: 'PYTHON', name: "lakehouse.py", norun: true, src: `# --- the check: Pandera with Polars
import pandera.polars as pa
import polars as pl

class Rides(pa.DataFrameModel):
    ride_id: int = pa.Field(unique=True)
    station: str = pa.Field(nullable=False)
    minutes: float = pa.Field(gt=0, le=1440)

    class Config:
        strict = True                                      # no foreign columns

df = pl.read_parquet("s3://city/raw/rides/day=2026-12-17/*.parquet")
try:
    Rides.validate(df, lazy=True)                          # all errors at once
except pa.errors.SchemaErrors as e:
    print(e.failure_cases)                                 # column, rule, value, row

# --- Iceberg without Spark: check on a branch, then move main
from pyiceberg.catalog import load_catalog

table = load_catalog("city").load_table("clean.rides")
table.append(df.to_arrow())
for entry in table.history(): print(entry.snapshot_id, entry.timestamp_ms)
wednesday = table.history()[-2].snapshot_id
old = table.scan(row_filter="minutes > 60", snapshot_id=wednesday).to_arrow()
with table.update_schema() as change:
    change.rename_column("minutes", "duration")            # no file is written anew

# --- Delta without Spark
from deltalake import DeltaTable, write_deltalake

write_deltalake("s3://city/rides", df, mode="overwrite", predicate="day = '2026-12-17'")   # replaces only this day
dt = DeltaTable("s3://city/rides")
(dt.merge(df.to_arrow(), predicate="t.ride_id = s.ride_id", source_alias="s", target_alias="t")
   .when_matched_update_all().when_not_matched_insert_all().execute())
dt.restore(7); dt.optimize.compact(); dt.vacuum(retention_hours=168, dry_run=False)

# --- the same in SQL with Spark
"""
MERGE INTO clean.rides t USING updates s ON t.ride_id = s.ride_id
WHEN MATCHED AND s.updated_at > t.updated_at THEN UPDATE SET *
WHEN NOT MATCHED THEN INSERT *;

SELECT count(*) FROM clean.rides VERSION AS OF 7;
CALL city.system.rollback_to_snapshot('clean.rides', 5781947118336215154);
CALL city.system.expire_snapshots(table => 'clean.rides', older_than => TIMESTAMP '2026-12-10 00:00:00');
"""` }],
  quiz: [["Three of 24,000 rides have no station. What is mostly the best reaction?",["Stop the whole load","Put the three with the reason into quarantine and go on","Drop them silently"],1,"Single bad rows are sorted out visibly. Above a limit the load stops."],["How does a table format make a write atomic?",["It locks the folder","It writes the new files first and then moves a single pointer to the new list","It writes everything into one file"],1,"Readers go by the list. Until the last step they see the old version."],["A person demands that their data be deleted. `DELETE` has run. Is it gone?",["Yes, at once","No, old snapshots and files still contain it until they have expired","Only the name is gone"],1,"Only expire_snapshots or VACUUM removes the old files."]],
  cheat: ["Pandera: `class Rides(pa.DataFrameModel)`, `pa.Field(gt=0, le=1440)`, `validate(df, lazy=True)`.","Per rule: stop, quarantine (with a limit) or warn. Compare number, mean and null share with last week.","Contract: fields, meaning, unit, freshness, owner; checked in the producer’s pull request.","Table format = files that never change + lists (snapshots) + one atomic pointer.","Time travel: `VERSION AS OF 7`; back: `RESTORE` (Delta), `rollback_to_snapshot` (Iceberg).","`MERGE INTO … WHEN MATCHED … WHEN NOT MATCHED …`. Copy-on-write or deletion vectors.","Rename without rewriting: columns have numbers. Hidden partitions: `day(started_at)`.","Care: `OPTIMIZE` / `rewrite_data_files`, `VACUUM` / `expire_snapshots`. Time travel is no backup."],
}),
/* == end data-quality-lakehouse == */
};
