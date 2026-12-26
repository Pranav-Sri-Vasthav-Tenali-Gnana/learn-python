export default {
/* == pipeline-design == */
'pipeline-design': [
  ["m", "What does idempotent mean for a load?", ["It is started only once","Running it twice leaves the same state as running it once","It never raises an error","It runs without a database"], 1, "It is about the state afterwards, not about the work."],
  ["m", "Which load is NOT idempotent?", ["`INSERT INTO rides SELECT …` without anything else","Delete the day and insert the day in a transaction","Upsert by `ride_id`","Write the whole table anew"], 0, "Each repetition appends the rows once more."],
  ["m", "Why do DELETE and INSERT of a day stand in one transaction?", ["It is faster","The database allows DELETE only there","So that two days can be loaded at once","A crash in between takes back the deletion, and nobody sees an empty day"], 3, "All or nothing: that is what transactions are for."],
  ["m", "What is the raw layer good for?", ["It is faster to read","Everything else can be calculated anew from it after an error","It contains only correct data","The mayor looks at it"], 1, "The source may have deleted its old data long ago."],
  ["m", "How do ETL and ELT differ?", ["ELT works without a database","ETL is only for files","With ELT the data is loaded raw first and transformed afterwards in the target system","There is no difference"], 2, "Cheap storage made this order the usual one."],
  ["m", "What does an upsert need?", ["A sorted table","A column with the time of loading","An empty table","A key that names the same thing for ever"], 3, "It must come from the source or from the content."],
  ["m", "What is a watermark in an incremental load?", ["The newest change that was already loaded","The number of rows of the last run","A mark in the picture","The time limit of the job"], 0, "The next run asks for what came afterwards."],
  ["m", "Why do you ask with an overlap, `updated_at > watermark - 1 hour`?", ["Because clocks run backwards","To load more data","Rows with an earlier time can become visible later than the last run","The database rounds times"], 2, "The doubles are harmless with an upsert."],
  ["m", "When is the watermark stored?", ["Before loading","In the same transaction as the loaded data","Once a day at midnight","After the report was sent"], 1, "Otherwise a crash could skip rows."],
  ["m", "A ride happened on Tuesday and arrived on Thursday. What is the event time?", ["Thursday","The time of the run","The mean of both","Tuesday"], 3, "The arrival is the processing time."],
  ["m", "Late data arrives. Which days do you calculate again?", ["The event days that occur in the newly arrived data","Only yesterday","All days since the beginning","None"], 0, "Replacing whole days makes this simple."],
  ["m", "What is wrong with `day = date.today() - timedelta(days=1)` in a job?", ["It is too slow","It fails in leap years","A repetition on another day loads another day","The type is wrong"], 2, "Pass the day as a parameter."],
  ["m", "What is a backfill?", ["Filling gaps with zeros","Calculating old days with the current code","Restoring a backup","Copying raw data into the archive"], 1, "With `load(day)` it is a loop."],
  ["m", "In what order do you often backfill three years?", ["By the size of the day","At random","The oldest first, always","The newest days first"], 3, "People look at them first. It works if the days do not depend on each other."],
  ["m", "An empty file arrives, and the job loads 0 rows without an error. What was missing?", ["A check of the number of rows before publishing","A faster network","A larger machine","A second run"], 0, "Green does not mean right."],
  ["m", "What does write, audit, publish mean?", ["Write a report about each run","Publish first, check afterwards","Load into an invisible place, check there, then exchange","Three teams work one after the other"], 2, "If the check fails, the old state stays visible."],
  ["m", "How do you notice that the scheduler itself is dead?", ["It sends an error mail","A watch from outside reports that no new data has come for too long","The database stops","You do not"], 1, "Whoever is dead cannot report it."],
  ["m", "A station changes its district. Old reports must stay as they were. Which method?", ["Overwrite the row (type 1)","Delete the station","Store the district in the code","Keep versions with valid_from and valid_to (type 2)"], 3, "The ride is joined with the version that was valid on its day."],
  ["m", "A table has 5,000 rows and changes now and then. How do you load it?", ["Completely every time","With a watermark and overlap","With Kafka","Only once"], 0, "Simple, and deletions are included by themselves."],
  ["m", "When is streaming worth its effort?", ["Always, since real time is better","When the table is small","When somebody or something acts on the data within seconds","When cron is too complicated"], 2, "For most wishes a run every quarter of an hour is enough."],
  ["o", `table = []
def append(rows): table.extend(rows)
def replace(day, rows):
    table[:] = [r for r in table if r[0] != day] + [(day, r) for r in rows]

replace("Tue", [1, 2]); replace("Tue", [1, 2])
a = len(table)
append([("Tue", 1)]); append([("Tue", 1)])
print(a, len(table))`, ["2 4","4 6","2 3","2 2"], 0, "Replacing twice leaves two rows. Each append adds one."],
  ["o", `import sqlite3
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE t (day TEXT, n INTEGER)")
db.execute("INSERT INTO t VALUES ('Tue', 5)"); db.commit()
try:
    with db:
        db.execute("DELETE FROM t WHERE day = 'Tue'")
        raise ConnectionError
except ConnectionError:
    pass
print(db.execute("SELECT * FROM t").fetchall())`, ["[]","[('Tue', 5)]","[('Tue', 0)]","[(None, None)]"], 1, "The transaction was rolled back, so the deletion never happened."],
  ["o", `rows = {}
def upsert(key, price, updated):
    if key not in rows or updated > rows[key][1]:
        rows[key] = (price, updated)

for r in [(7, 320, 10), (8, 150, 11), (7, 0, 12), (7, 320, 10)]:
    upsert(*r)
print(rows)`, ["{7: (320, 10), 8: (150, 11)}","{7: (0, 12), 8: (150, 11), 9: (320, 10)}","{7: (0, 12), 8: (150, 11)}","{8: (150, 11)}"], 2, "The last delivery is older than what is known and changes nothing."],
  ["o", `source = [("a", 10, 10), ("b", 19, 23), ("c", 20, 20), ("d", 31, 31)]
def run(mark, now, overlap):
    return [k for k, updated, visible in source if updated > mark - overlap and visible <= now]
print(run(20, 40, 0), run(20, 40, 5))`, ["['b', 'd'] ['b', 'c', 'd']","['d'] ['b', 'd']","['c', 'd'] ['b', 'c', 'd']","['d'] ['b', 'c', 'd']"], 3, "b was written with the time 19 but became visible only at 23. Without overlap nobody ever fetches it."],
  ["o", `from datetime import date, timedelta
def yesterday(today): return today - timedelta(days=1)
planned = date(2026, 12, 15)
repeated_on = date(2026, 12, 18)
print(yesterday(repeated_on) == planned, yesterday(repeated_on))`, ["True 2026-12-15","False 2026-12-17","False 2026-12-19","True 2026-12-17"], 1, "The hidden input is the clock. As a parameter the day would be the same."],
  ["o", `arrivals = [("Tue", "Wed"), ("Tue", "Thu"), ("Wed", "Thu")]
today = "Thu"
print(sorted({event for event, arrived in arrivals if arrived == today}))`, ["['Tue', 'Wed']","['Thu']","['Tue', 'Tue', 'Wed']","['Wed']"], 0, "These two event days have to be calculated again."],
  ["o", `versions = [("South", 0, 182), ("East", 182, 9999)]
def district(day): return next(d for d, start, end in versions if start <= day < end)
print(district(181), district(182), district(400))`, ["South South East","East East East","South East East","South East StopIteration"], 2, "valid_from is included, valid_to is not. So each day belongs to exactly one version."],
  ["o", `def check(count, usual): return 0.5 * usual <= count <= 1.5 * usual
usual = 24_000
print([check(n, usual) for n in (0, 12_000, 24_310, 41_000)])`, ["[False, False, True, False]","[True, True, True, False]","[False, True, True, True]","[False, True, True, False]"], 3, "0 rows and 41,000 rows are found. 12,000 is exactly at the limit and passes."],
  ["o", `done, log = {9, 8}, []
def load(day):
    if day == 4 and "4" not in log:
        log.append("4"); raise ConnectionError
    log.append(day)
def backfill(days):
    for d in reversed(days):
        if d in done: continue
        load(d); done.add(d)
try: backfill(range(3, 10))
except ConnectionError: pass
backfill(range(3, 10))
print(log)`, ["[7, 6, 5, '4', 4, 3]","[7, 6, 5, '4', 7, 6, 5, 4, 3]","[9, 8, 7, 6, 5, '4', 4, 3]","[3, '4', 4, 5, 6, 7]"], 0, "Finished days are skipped, so the second attempt goes on with day 4."],
  ["o", `delivery = [(7, 320, 10), (8, 150, 11), (7, 0, 12)]
newest = {}
for key, price, updated in sorted(delivery, key=lambda r: r[2]):
    newest[key] = price
print(newest, len(delivery) - len(newest))`, ["{7: 320, 8: 150} 1","{7: 0, 8: 150} 1","{7: 0, 8: 150} 2","{8: 150, 7: 320} 0"], 1, "Sorted by the time of change the last value wins. Do this before an upsert."],
  ["o", `import os, tempfile
with tempfile.TemporaryDirectory() as folder:
    path = os.path.join(folder, "day.csv")
    open(path, "w").write("old")
    with open(path + ".tmp", "w") as f: f.write("new")
    before = open(path).read()
    os.replace(path + ".tmp", path)
    print(before, open(path).read(), len(os.listdir(folder)))`, ["new new 1","old new 2","old new 1","old old 2"], 2, "Until the renaming everybody reads the old file, then the new one. Nobody sees half of it."],
  ["o", `source_keys, target = {1, 2, 4}, {1: "a", 2: "b", 3: "c", 4: "d"}
changed = {2: "B"}
target |= changed
print(sorted(target), sorted(set(target) - source_keys))`, ["[1, 2, 4] []","[1, 2, 3, 4] []","[1, 2, 4] [3]","[1, 2, 3, 4] [3]"], 3, "The deletion of 3 did not arrive with the changes. Comparing the keys finds it."],
  ["t", "What is an idempotent pipeline, and how do you build one?", "It leaves the same state no matter how often it runs, also after a run that broke halfway. I reach it by making each run responsible for a clearly defined part, mostly one day, and replacing this part completely: delete and insert in one transaction, or write to a temporary place and exchange it at the end. If only changes arrive, I upsert by a natural key and overwrite only with newer versions. The day is a parameter and not today’s date. I test it by running the load twice and once with an error in the middle and comparing the tables."],
  ["t", "How does incremental loading work, and what can go wrong?", "The pipeline remembers the largest change time it has loaded, the watermark, and asks the source only for newer rows. The watermark is stored in the same transaction as the data. Problems: rows whose transaction was committed late have an older time than the watermark and are skipped, so I ask with an overlap and upsert. Deleted rows never appear, so I need a mark, a comparison of keys or change data capture. The change time may be forgotten by manual corrections, so I compare counts or sums regularly. A full load remains as a repair button."],
  ["t", "Explain event time and processing time with an example.", "Event time is when something happened, processing time when my system saw it. A bicycle without a network sends Tuesday’s ride on Thursday. If I count by processing time, the numbers never change but describe my network and not the city. So I count by event time and accept that past days can change. In each run I look which event days are contained in the newly arrived data and calculate exactly these again. With the business I agree on a limit after which a period is closed, and I mark the most recent days as provisional in the report."],
  ["t", "How do you plan a backfill over three years?", "Because a run is a function of its day and replaces its partition, I use the same code as at night in a loop. First I try a few days and compare them with the old results. I note finished days so that I can continue after an interruption, limit the number of parallel runs to protect the source and the database, and mostly begin with the newest days if the days do not depend on each other. I prevent the nightly run from writing the same partition at the same time. If the schema changes, I write into a new table and exchange it at the end."],
  ["t", "Which checks do you build into a load, and where do they stand?", "They stand between writing and publishing. I load into a separate table or version, check there, and exchange only if everything holds, so users see the old state rather than a wrong one. I check that there are rows and that their number is similar to comparable days, that the key is unique, required columns are filled, values lie in sensible ranges, and foreign keys exist. Freshness I check from outside, because a dead scheduler reports nothing. Checks that only warn are separated from those that stop, otherwise people get used to red mails."],
  ["t", "What are slowly changing dimensions?", "Dimensions are tables such as customers, products or stations whose attributes change now and then. With type 1 I overwrite the value: simple, but calculating the past anew gives other results. With type 2 I keep a row for each version with valid_from and valid_to and perhaps a flag for the current one; facts are joined with the version valid at the time of the event. Which one fits is decided per attribute with the business: a corrected typing error is type 1, a changed district mostly type 2. If the history was not recorded it cannot be restored, so I store daily copies early."],
  ["t", "A run failed halfway, and you are called at night. What do you want to be able to do?", "I want to press run again without thinking. For this the run must be idempotent, its day must be fixed as a parameter, and a broken run must not have left anything visible. In the log I want to see the day, the number of rows read and written, and the step that failed. If the source is down, automatic repetitions with growing pauses should have been tried before anybody is woken. If the data is wrong, the check should have stopped before publishing, so that the old state is still shown and the repair can wait until the morning."],
  ["t", "Compare full load, incremental load and change data capture.", "A full load copies the whole table each time. It is simple, includes deletions and cannot go out of step, but becomes slow and expensive for large tables. An incremental load asks for rows changed since the last watermark; it is fast, but misses deletions and depends on a reliable change time. Change data capture reads the log of the database, for example with Debezium, and delivers every insert, update and delete in order and nearly at once, but it has to be operated and needs rights on the source. I begin with the full load and change when time or cost demands it."],
  ["t", "Why keep raw data although storage costs money?", "Because every calculation contains errors that are found later, and because requirements change. With the unchanged raw data I can delete the derived layers and calculate them again, add a column for past years, or prove what the source really delivered. The source often keeps its data only for a short time or has overwritten it. Storage as compressed files is cheap in comparison. But raw data needs rules: personal data must be protected and be deletable, there is a period after which it is removed, and it is stored by date of arrival so that runs find it easily."],
  ["t", "The business wants everything in real time. How do you react?", "I ask which decision depends on it and how much later it may be made. For reports once a day is usually enough, for controlling bicycles perhaps a few minutes. Often the same batch job every fifteen minutes satisfies the wish without new technology. True streaming with a broker and a stream processor brings state, late events, watermarks and operation around the clock, so I suggest it only where a person or a system acts within seconds. I can also combine: a small stream for the live number and a nightly batch that calculates the exact history."],
  ["c", "Replace a partition", "Write `load(db, day, rows)` for an SQLite connection with the table `rides(ride_id, day, minutes)`. `rows` is an iterator of `(ride_id, minutes)` and can raise an exception at any time. After a successful call the table contains exactly these rows for the day; other days are untouched. If something fails, the table is as before and the exception is passed on. Return the number of rows written.", `def load(db, day, rows):
    n = 0
    for ride_id, minutes in rows:
        db.execute("INSERT INTO rides VALUES (?, ?, ?)", (ride_id, day, minutes))
        db.commit()
        n += 1
    return n`, `import sqlite3
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE rides (ride_id INTEGER, day TEXT, minutes INTEGER)")
everything = lambda: sorted(db.execute("SELECT * FROM rides").fetchall())
assert load(db, "Mon", iter([(1, 10)])) == 1
assert load(db, "Tue", iter([(2, 20), (3, 30)])) == 2
assert load(db, "Tue", iter([(2, 20), (3, 30)])) == 2 and len(everything()) == 3, "twice = once"
before = everything()
def broken():
    yield (9, 99)
    raise ConnectionError("lost")
try: load(db, "Tue", broken())
except ConnectionError: pass
else: assert False, "pass the exception on"
assert everything() == before, "nothing may have changed"
assert load(db, "Tue", iter([])) == 0 and everything() == [(1, "Mon", 10)]`, `def load(db, day, rows):
    with db:
        db.execute("DELETE FROM rides WHERE day = ?", (day,))
        n = 0
        for ride_id, minutes in rows:
            db.execute("INSERT INTO rides VALUES (?, ?, ?)", (ride_id, day, minutes))
            n += 1
    return n`],
  ["c", "Incremental with overlap", "Write the class `Loader(fetch, overlap)`. `fetch(after)` returns rows `(key, value, updated)` with `updated > after`. `run()` asks with the watermark minus the overlap (before the first run with `float(\"-inf\")`), upserts into `self.table` (`{key: (value, updated)}`) only if the row is new or newer, raises the watermark to the largest `updated` seen (never lower it), and returns the sorted list of keys that really changed. If `fetch` raises, nothing changes.", `class Loader:
    def __init__(self, fetch, overlap):
        self.fetch, self.overlap, self.table, self.watermark = fetch, overlap, {}, None
    def run(self):
        rows = self.fetch(self.watermark)
        self.table = {k: (v, u) for k, v, u in rows}
        return sorted(self.table)`, `source, asked = [("a", 1, 10), ("c", 3, 20)], []
def fetch(after):
    asked.append(after)
    if after == "boom": raise ConnectionError
    return [r for r in source if r[2] > after]
l = Loader(fetch, 5)
assert l.run() == ["a", "c"] and l.watermark == 20 and asked[0] == float("-inf")
source.append(("b", 2, 19))
assert l.run() == ["b"] and asked[1] == 15, "late row found, c did not change"
assert l.watermark == 20
source += [("a", 0, 30), ("a", 1, 10)]
assert l.run() == ["a"] and l.table["a"] == (0, 30)
source += [("a", 7, 28)]
assert l.run() == [] and l.table["a"] == (0, 30), "an older version changes nothing"
l.fetch = lambda after: 1 / 0
state = dict(l.table)
try: l.run()
except ZeroDivisionError: pass
assert l.table == state and l.watermark == 30`, `class Loader:
    def __init__(self, fetch, overlap):
        self.fetch, self.overlap, self.table, self.watermark = fetch, overlap, {}, float("-inf")

    def run(self):
        rows = list(self.fetch(self.watermark - self.overlap))
        changed = set()
        for key, value, updated in rows:
            old = self.table.get(key)
            if old is None or updated > old[1]:
                self.table[key] = (value, updated)
                changed.add(key)
        self.watermark = max([self.watermark, *(r[2] for r in rows)])
        return sorted(changed)`],
  ["c", "Versions of a dimension", "Write the class `History()`. `set(key, value, day)` records that from `day` on the value holds (days come in rising order per key). The same value again opens no new version. A second value on the same day replaces the first. `at(key, day)` returns the value valid on that day or `None`. `versions(key)` returns a list of `(value, valid_from, valid_to)`; for the current one `valid_to` is `None`.", `class History:
    def __init__(self):
        self.now = {}
    def set(self, key, value, day):
        self.now[key] = value
    def at(self, key, day):
        return self.now.get(key)
    def versions(self, key):
        return [(self.now[key], 0, None)]`, `h = History()
h.set("Harbour", "South", 1); h.set("Harbour", "South", 50); h.set("Harbour", "East", 182)
assert h.versions("Harbour") == [("South", 1, 182), ("East", 182, None)]
assert [h.at("Harbour", d) for d in (0, 1, 181, 182, 400)] == [None, "South", "South", "East", "East"]
h.set("Harbour", "North", 182)
assert h.versions("Harbour") == [("South", 1, 182), ("North", 182, None)], "same day: replaced"
h.set("Harbour", "South", 182)
assert h.versions("Harbour") == [("South", 1, None)], "back to the old value on the same day: no change at all"
assert h.at("unknown", 5) is None and h.versions("unknown") == []`, `class History:
    def __init__(self):
        self.rows = {}

    def set(self, key, value, day):
        rows = self.rows.setdefault(key, [])
        if rows and rows[-1][1] == day:
            rows.pop()
        if not rows or rows[-1][0] != value:
            rows.append((value, day))

    def at(self, key, day):
        return next((v for v, start in reversed(self.rows.get(key, [])) if start <= day), None)

    def versions(self, key):
        rows = self.rows.get(key, [])
        ends = [start for _, start in rows[1:]] + [None]
        return [(v, start, end) for (v, start), end in zip(rows, ends)]`],
],
/* == end pipeline-design == */
/* == airflow == */
'airflow': [
  ["m", "What can an orchestrator do that cron cannot?", ["Start a program at two in the morning","Start a task when the ones before it have succeeded","Run Python","Calculate faster"], 1, "Cron knows only the clock, not the dependencies."],
  ["m", "What does DAG mean, and why “acyclic”?", ["A daily automatic group; acyclic means without repetition","A data graph; acyclic means it runs only once","A directed graph without a circle; in a circle no task could ever begin","A list of tasks in alphabetical order"], 2, "Each task of a circle would wait for another one of it."],
  ["m", "In a DAG file you write `report(load_rides())`. What happens at this line?", ["An arrow from load_rides to report is created","The rides are loaded","The report is calculated in the scheduler","An error, since tasks may not be nested"], 0, "The functions of the tasks run later, on a worker."],
  ["m", "Which part decides which task is due next?", ["The API server","The worker","The metadata database","The scheduler"], 3, "It looks at the time, the predecessors and the limits."],
  ["m", "Where does the state of all runs lie?", ["In the DAG file","In the metadata database","In the memory of the workers","In the log files only"], 1, "Usually PostgreSQL. If it is slow, all of Airflow is slow."],
  ["m", "What has changed for workers in Airflow 3?", ["They have to be written in Go","They may only run one task a day","They talk to the API server and no longer directly to the metadata database","They read the DAG files no more"], 2, "So code of a task cannot change the state of other pipelines."],
  ["m", "A daily run in Airflow 2 begins on the 16th at 00:00. Which logical date does it have?", ["The 15th","The 16th","The 14th","None"], 0, "It covers the interval of the 15th, which is over only at midnight."],
  ["m", "What does a plain cron expression mean by default in Airflow 3?", ["An interval that has just ended","A run every minute","Nothing, cron is no longer allowed","A moment: the logical date is the time at which the run is due"], 3, "For intervals choose `CronDataIntervalTimetable` on purpose."],
  ["m", "You switch on a DAG with a start_date three months ago and `catchup=True`. What happens?", ["Nothing until tomorrow","About 90 runs are started for the missed days","One run for the whole time","An error, for the date lies in the past"], 1, "Since 3.0 the default is False. Old days come by a backfill."],
  ["m", "A task gets an error 401, wrong password, from the source. What do you raise?", ["Nothing, retries will help","`TimeoutError`","`AirflowFailException`, so that no further attempts are made","`StopIteration`"], 2, "Waiting does not make a wrong password right."],
  ["m", "Which trigger rule fits a task that cleans up in any case?", ["all_done","all_success","one_failed","none_skipped"], 0, "It runs when all predecessors are finished, no matter how."],
  ["m", "Why can a night with a failed load look green?", ["Airflow colours at random","Because of catchup","Because retries are not counted","A last task with `all_done` has succeeded, and the last tasks decide"], 3, "Let another task report the failure."],
  ["m", "What is XCom meant for?", ["Tables up to 10 GB","Small values such as a path or a number of rows","Passwords","Log lines"], 1, "The values lie in the metadata database."],
  ["m", "Why should a task not hand over its result as a file in `/tmp`?", ["`/tmp` is too slow","Airflow forbids it","The next task may run on another machine","Files cannot be read by Python there"], 2, "Use a common store such as S3, and pass the path by XCom."],
  ["m", "20 sensors in the mode `poke` wait on 16 places. What can happen?", ["Nothing else can run, and everything waits for ever","The sensors become faster","Airflow adds places by itself","The sensors are skipped"], 0, "A sensor deadlock. Use deferrable or reschedule."],
  ["m", "Who does the waiting for a deferrable task?", ["The scheduler","The API server","A worker of its own","The triggerer, one process with an asyncio loop"], 3, "It can wait for thousands of things at the same time."],
  ["m", "What does `make_report.expand(station=stations())` do?", ["It calls one task with a list","It creates one task for each station at run time","It makes the graph larger on the page only","It repeats the task until all is well"], 1, "Each has its own log and can be repeated alone."],
  ["m", "How do you protect a database that is used by tasks of several DAGs?", ["With `retries=0`","With a sensor","With a pool of a few places","With XCom"], 2, "The limits of a single DAG do not know the others."],
  ["m", "How does a DAG start when the data of another DAG is new?", ["The task has `outlets=[rides]`, the other DAG `schedule=[rides]`","With a start time an hour later","With a sensor that reads the log","Not at all"], 0, "These are assets, called datasets in Airflow 2."],
  ["m", "Which line at the top level of a DAG file is harmful?", ["`rides = Asset(\"s3://city/rides\")`","`from airflow.sdk import dag`","`RETRIES = 3`","`stations = db.query(\"SELECT …\")`"], 3, "It runs at each reading of the file, day and night."],
  ["o", `after = {"report": ["rides", "weather"], "mail": ["report"], "rides": [], "weather": []}
done, order = set(), []
while len(done) < len(after):
    ready = sorted(t for t in after if t not in done and set(after[t]) <= done)
    order.append(ready); done |= set(ready)
print(order)`, ["[['rides'], ['weather'], ['report'], ['mail']]","[['rides', 'weather'], ['report'], ['mail']]","[['report'], ['mail'], ['rides', 'weather']]","[['mail'], ['report'], ['rides', 'weather']]"], 1, "Rides and weather need nothing and can run side by side."],
  ["o", `from graphlib import TopologicalSorter, CycleError
try:
    print(list(TopologicalSorter({"a": {"b"}, "b": {"c"}, "c": {"a"}}).static_order()))
except CycleError as e:
    print("circle", len(set(e.args[1])))`, ["['c', 'b', 'a']","['a', 'b', 'c']","circle 3","circle 2"], 2, "The standard library finds the circle of three tasks as well."],
  ["o", `calls = []
def load():
    calls.append(1)
    if len(calls) < 3: raise ConnectionError
    return "ok"

def attempt(f, retries):
    for i in range(retries + 1):
        try: return f(), i + 1
        except ConnectionError: pass
    return "failed", retries + 1
print(attempt(load, 1), attempt(load, 3))`, ["('failed', 2) ('ok', 1)","('failed', 1) ('ok', 2)","('ok', 3) ('ok', 1)","('failed', 2) ('ok', 3)"], 0, "retries=1 means two attempts. The third call, the first of the second row, succeeds."],
  ["o", `RULES = {"all_success": lambda s: all(x == "success" for x in s),
         "all_done": lambda s: True,
         "none_failed_min_one_success": lambda s: "failed" not in s and "success" in s}
before = ["success", "skipped"]
print([name for name, rule in RULES.items() if rule(before)])`, ["['all_success', 'all_done']","['all_done']","['all_success', 'all_done', 'none_failed_min_one_success']","['all_done', 'none_failed_min_one_success']"], 3, "After a branch one side is skipped. With all_success the joint step would be skipped as well."],
  ["o", `from datetime import datetime, timedelta
start = datetime(2026, 3, 1)
v2 = start - timedelta(days=1)
v3 = start
print(f"{v2:%d.%m.} {v3:%d.%m.}")`, ["01.03. 01.03.","28.02. 01.03.","29.02. 01.03.","28.02. 02.03."], 1, "2026 is no leap year. In version 2 the run at the 1st belongs to the last day of February."],
  ["o", `import json
from datetime import date
def xcom(value):
    try: return len(json.dumps(value))
    except TypeError: return "not JSON"
print(xcom("s3://city/day=1/"), xcom([0] * 1000), xcom(date(2026, 12, 15)))`, ["16 1000 12","18 3000 12","18 3000 not JSON","16 3000 not JSON"], 2, "A path stays small. 1000 zeros with commas and spaces are 3000 characters, and a million rows would be megabytes."],
  ["o", `tasks, reads = 0, 0
def database():
    global reads
    reads += 1
    return ["A", "B"]

def read_file(good):
    if not good: stations = database()
    def task(): return database()
    return task

for _ in range(10): t = read_file(good=False)
bad, reads = reads, 0
for _ in range(10): t = read_file(good=True)
t()
print(bad, reads)`, ["10 1","10 10","1 1","10 11"], 0, "At the top level the query runs at each reading. In the task it runs once, when the task runs."],
  ["o", `def places_left(places, sensors, mode):
    return max(0, places - sensors) if mode == "poke" else places
print(places_left(16, 20, "poke"), places_left(16, 10, "poke"), places_left(16, 20, "deferrable"))`, ["-4 6 16","0 6 0","0 10 16","0 6 16"], 3, "Sensors that poke occupy their places. Deferrable ones give them back."],
  ["o", `state = {"rides": "success", "weather": "failed", "report": "upstream_failed"}
def clear(state, task, behind):
    return {t: None if t == task or t in behind else s for t, s in state.items()}
again = clear(state, "weather", ["report"])
print([t for t, s in again.items() if s is None])`, ["['rides', 'weather', 'report']","['weather', 'report']","['weather']","['report']"], 1, "Clearing a task repeats it and those behind it. The finished rides stay."],
  ["o", `renewed = set()
def finish(asset, needs):
    renewed.add(asset)
    if renewed >= needs:
        renewed.clear()
        return "start"
    return "wait"
needs = {"rides", "weather"}
print([finish(a, needs) for a in ["rides", "rides", "weather", "weather"]])`, ["['wait', 'start', 'start', 'start']","['wait', 'wait', 'start', 'start']","['wait', 'wait', 'start', 'wait']","['start', 'start', 'start', 'start']"], 2, "With two assets both must be renewed. After the start the counting begins anew."],
  ["o", `stations = ["Town hall", "Harbour", "Zoo"]
state = {s: "failed" if s == "Harbour" else "success" for s in stations}
again = [s for s in stations if state[s] != "success"]
print(len(stations), again)`, ["3 ['Harbour']","3 ['Town hall', 'Harbour', 'Zoo']","1 ['Harbour']","2 ['Town hall', 'Zoo']"], 0, "That is the advantage of one task per station: only the broken one runs again."],
  ["o", `delay, pauses = 5, []
for attempt in range(4):
    pauses.append(min(delay * 2 ** attempt, 30))
print(pauses, sum(pauses))`, ["[5, 10, 15, 20] 50","[5, 10, 20, 40] 75","[10, 20, 30, 30] 90","[5, 10, 20, 30] 65"], 3, "Growing pauses with an upper limit. The source gets 65 minutes to recover."],
  ["t", "What is Airflow, and what is it not?", "Airflow is an orchestrator: in Python I describe tasks and their dependencies as a DAG, and it starts them at the right time or when data is new, repeats failed ones, limits how many run at once and shows logs and history. It is not a machine for calculating and not a streaming system. Large data should be processed by a database, Spark or a container, and Airflow only starts them and waits. It also needs seconds per task, so it does not suit web requests or work in milliseconds."],
  ["t", "Explain the components of Airflow 3.", "The DAG processor reads the files and stores the graphs. The scheduler finds runs and tasks that are due and gives them to the executor, which starts them on workers: local processes, Celery machines or Kubernetes pods. The API server delivers the web page and is the only way by which workers report their state; since version 3 they no longer access the metadata database directly. The database, usually PostgreSQL, holds all states. The triggerer waits with asyncio for deferred tasks. If the scheduler dies, running tasks finish but nothing new is started."],
  ["t", "What is the logical date, and what changed between Airflow 2 and 3?", "The logical date identifies the run and stays the same when it is repeated, so tasks take their day from it and never from the clock. In Airflow 2 a cron schedule meant intervals: the logical date was the beginning of the interval, and the run started at its end, so the run of the 15th began on the 16th. In Airflow 3 a cron string is by default a moment, and the logical date is the time at which the run is due. When migrating I either choose the interval timetable explicitly or correct the calculation of the day, otherwise the wrong day is loaded silently."],
  ["t", "What are catchup and backfill, and when do you use which?", "With catchup Airflow creates a run for every missed interval since the start date as soon as a DAG is switched on. This can overload the source, and since version 3 it is off by default. A backfill is my conscious order to calculate a range of old days, with a limit on parallel runs. Both require tasks that depend only on their logical date and replace their partition. I use catchup only when every single day must be processed even after a pause, for example for daily invoices."],
  ["t", "How do you pass data between tasks?", "Tasks may run on different machines, so I write data to a common store, S3 or a table, at a place that contains the day, and pass only the path or the number of rows by XCom. XComs lie in the metadata database, and large values make all of Airflow slow. The path has a further advantage: after a failure I can look at the intermediate result and continue from there. Local files are not suitable. Secrets never go into an XCom but come from a connection or a secrets backend."],
  ["t", "What is a sensor, and which problems can it cause?", "A sensor is a task that waits until a condition holds, such as the arrival of a file. In the mode poke it occupies a worker place the whole time; many waiting sensors can take all the places, so that the tasks they wait for can never start. With mode reschedule the place is free between two looks, and with deferrable the triggerer waits asynchronously for thousands of them. I always set a timeout. Often a sensor can be avoided: by an asset that starts the DAG or by an event sent by the sender."],
  ["t", "Name typical errors in Airflow DAGs.", "Queries or network calls at the top level, which run at every reading of the file. A start date of now(). Using today() instead of the logical date. Large tables in XCom or files in /tmp. Heavy pandas calculations in the worker instead of in the database or Spark. One giant task without partial repetition, or thousands of tiny ones. No retries and no timeouts. Tasks that append and are therefore not repeatable. An unwanted catchup. And a cleaning task with all_done at the end that lets a failed run appear green."],
  ["t", "How do you test DAGs?", "The logic lies in ordinary functions with a day as parameter, and these I test without Airflow. Second, a test in CI loads all DAG files with DagBag and checks that there are no import errors, no circles, and that rules such as an owner and retries are kept. Third, I run a DAG with dag.test() in one process against test systems. After deployment I look at the first run and compare the number of rows. DAG files come from Git through the same pipeline as other code and are not changed by hand on the server."],
  ["t", "How do you limit parallel work in Airflow?", "At several levels. max_active_runs limits the simultaneous runs of a DAG, important when days touch the same table. max_active_tasks limits its tasks, max_active_tis_per_dag a single task, for example a mapped one with 300 elements. A pool applies across all DAGs: it gets as many places as the shared database can bear, and each task that uses the database takes one or several. The executor and the number of workers form the outer limit. For protecting a source the pool is the right means."],
  ["t", "When would you not take Airflow?", "For one or two nightly jobs, cron or the scheduler of the cloud with an alert from outside is enough, because Airflow itself has to be operated: several services and a database. For background work of a web application I take a task queue, since a start must take milliseconds. For events in seconds a stream processor. For long business processes with waiting people a workflow engine such as Temporal. And if the team thinks in tables, with their origin and freshness, Dagster may fit better. For many connected batch pipelines Airflow is a good, widely known choice."],
  ["c", "A small scheduler", "Write `run(tasks, retries=0)`. `tasks` is a dictionary `{name: (function, [names before it])}`. Each function gets a dictionary with the results of its direct predecessors. Return `{name: state}` with the states `\"success\"`, `\"failed\"` and `\"upstream_failed\"`. A failing function is tried `retries` more times. Tasks behind a failed one are not called. Raise `ValueError` for a circle or an unknown predecessor **before** any task runs.", `def run(tasks, retries=0):
    state = {}
    for name, (f, before) in tasks.items():
        f({})
        state[name] = "success"
    return state`, `log = []
def ok(name, value=None):
    def f(results): log.append((name, dict(results))); return value
    return f
def bad(results): log.append(("bad", {})); raise RuntimeError
s = run({"report": (ok("report"), ["rides", "weather"]), "rides": (ok("rides", 5), []), "weather": (ok("weather", 7), [])})
assert s == {"report": "success", "rides": "success", "weather": "success"}
assert log[-1] == ("report", {"rides": 5, "weather": 7})
log.clear()
s = run({"a": (bad, []), "b": (ok("b"), ["a"]), "c": (ok("c"), ["b"]), "d": (ok("d"), [])}, retries=2)
assert s == {"a": "failed", "b": "upstream_failed", "c": "upstream_failed", "d": "success"}
assert sorted(n for n, _ in log) == ["bad", "bad", "bad", "d"]
tries = []
def flaky(results):
    tries.append(1)
    if len(tries) < 2: raise ConnectionError
assert run({"x": (flaky, [])}, retries=1) == {"x": "success"}
log.clear()
for wrong in ({"a": (ok("a"), []), "b": (ok("b"), ["c"]), "c": (ok("c"), ["b"])}, {"a": (ok("a"), []), "b": (ok("b"), ["zoo"])}):
    try: run(wrong)
    except ValueError: pass
    else: assert False, "circle or unknown name"
assert log == [], "check before the first task"`, `def run(tasks, retries=0):
    order, done = [], set()
    while len(order) < len(tasks):
        ready = [n for n, (_, before) in tasks.items() if n not in done and set(before) <= done]
        if not ready:
            raise ValueError("circle or unknown task")
        order += ready
        done |= set(ready)

    state, results = {}, {}
    for name in order:
        f, before = tasks[name]
        if any(state[b] != "success" for b in before):
            state[name] = "upstream_failed"
            continue
        state[name] = "failed"
        for _ in range(retries + 1):
            try:
                results[name] = f({b: results[b] for b in before})
                state[name] = "success"
                break
            except Exception:
                pass
    return state`],
  ["c", "Which runs are due?", "Write `due(first, now, finished, catchup)` for a daily DAG in the style of intervals. `first` and `now` are `datetime`, `first` is a midnight; `finished` is a set of dates. The run of a day can start as soon as the day is over. Return the sorted list of the days (`date`) that must be started now: with `catchup=True` all complete days without a finished run, otherwise only the newest complete day, if it is not finished.", `from datetime import datetime, date, timedelta

def due(first, now, finished, catchup):
    days = []
    day = first
    while day <= now:
        days.append(day.date())
        day += timedelta(days=1)
    return days`, `from datetime import datetime, date
first = datetime(2026, 12, 10)
D = lambda d: date(2026, 12, d)
assert due(first, datetime(2026, 12, 10, 23, 59), set(), True) == [], "the day is not over"
assert due(first, datetime(2026, 12, 11, 0, 0), set(), True) == [D(10)]
assert due(first, datetime(2026, 12, 14, 9, 0), {D(11)}, True) == [D(10), D(12), D(13)]
assert due(first, datetime(2026, 12, 14, 9, 0), {D(11)}, False) == [D(13)]
assert due(first, datetime(2026, 12, 14, 9, 0), {D(13)}, False) == []
assert due(datetime(2027, 1, 1), datetime(2026, 12, 14), set(), True) == []`, `from datetime import datetime, date, timedelta

def due(first, now, finished, catchup):
    days, day = [], first
    while day + timedelta(days=1) <= now:
        days.append(day.date())
        day += timedelta(days=1)
    if not catchup:
        days = days[-1:]
    return [d for d in days if d not in finished]`],
  ["c", "A pool", "Write the class `Pool(places)`. `start(task, needs=1)` starts the task if enough places are free and nobody waits before it; otherwise it goes to the end of the queue. It returns `True` if the task started. `finish(task)` frees its places and starts waiting tasks from the front as long as the first one fits; it returns the list of the started ones. `running` is the list of the names of running tasks in order of their start. A task that needs more places than the pool has gives `ValueError`.", `class Pool:
    def __init__(self, places):
        self.places, self.running = places, []

    def start(self, task, needs=1):
        self.running.append(task)
        return True

    def finish(self, task):
        self.running.remove(task)
        return []`, `p = Pool(3)
assert p.start("a", 2) and p.start("b")
assert not p.start("c", 2) and not p.start("d")
assert p.running == ["a", "b"]
assert p.finish("b") == [], "c is first in the queue and does not fit yet"
assert not p.start("e"), "nobody jumps the queue"
assert p.finish("a") == ["c", "d"] and p.running == ["c", "d"]
assert p.finish("c") == ["e"] and p.finish("d") == [] and p.finish("e") == []
assert p.running == [] and p.start("f", 3)
try: p.start("g", 4)
except ValueError: pass
else: assert False, "would wait for ever"`, `from collections import deque

class Pool:
    def __init__(self, places):
        self.places, self.active, self.queue = places, {}, deque()

    @property
    def running(self):
        return list(self.active)

    def free(self):
        return self.places - sum(self.active.values())

    def start(self, task, needs=1):
        if needs > self.places:
            raise ValueError("more places than the pool has")
        self.queue.append((task, needs))
        return task in self._fill()

    def finish(self, task):
        del self.active[task]
        return self._fill()

    def _fill(self):
        started = []
        while self.queue and self.queue[0][1] <= self.free():
            task, needs = self.queue.popleft()
            self.active[task] = needs
            started.append(task)
        return started`],
],
/* == end airflow == */
/* == dagster-prefect == */
'dagster-prefect': [
  ["m", "What is an asset in Dagster?", ["A run of a job","A piece of data that stays, such as a table, together with the function that makes it","A machine that calculates","A licence"], 1, "The table is in the centre and not the step."],
  ["m", "How do you tell Dagster that `daily_rides` is made from `clean_rides`?", ["By `clean_rides >> daily_rides`","By the order in the file","By a parameter with the name `clean_rides`","By a time an hour later"], 2, "The parameters of the function are the arrows."],
  ["m", "What does “to materialise an asset” mean?", ["To carry out its function and store the result","To draw it on the page","To delete its old versions","To convert it to Parquet"], 0, "Until then the asset is only described."],
  ["m", "When is an asset stale?", ["When it is older than a day","When nobody has read it","When its file is large","When its code or one of its sources is newer than itself"], 3, "The tool knows it because it knows the origin."],
  ["m", "What does `AutomationCondition.eager()` say?", ["Calculate at once and for ever","Make the asset anew as soon as something before it is new","Make it at midnight","Do not wait for the sources"], 1, "A condition for the data instead of a time for the job."],
  ["m", "What do daily partitions of an asset bring?", ["Smaller log files","Faster SQL by themselves","You see which days are missing, and can make single days anew","An own server per day"], 2, "A backfill means choosing a range of days."],
  ["m", "What happens after a failed asset check with `blocking=True`?", ["The assets behind it are not made","The table is deleted","The check is repeated for ever","Only a warning appears"], 0, "Wrong data goes no further."],
  ["m", "How do you test an asset?", ["Only in production","Only with a running server","Not at all, it is a description","You call its function with a small table"], 3, "It is an ordinary function with parameters."],
  ["m", "What is special about the graph in Prefect?", ["It must be drawn on the page","It arises while the flow is running","It may contain only ten tasks","It is written in YAML"], 1, "Therefore if, while and try are allowed."],
  ["m", "What does Prefect need in order to watch a script?", ["A new file format","A graph fixed in advance","`@flow` on the main function and `@task` on the steps","A database in the script"], 2, "You still start it like any Python script."],
  ["m", "What does `.map(stations)` do on a Prefect task?", ["It starts the task once per element, side by side","It draws the stations on a map","It calls the task once with the list","It sorts the stations"], 0, "`.submit()` does the same for a single call and returns a future."],
  ["m", "What does a worker of a work pool do?", ["It stores the results of all flows","It writes the flows","It opens your network for the server","It fetches due runs from the server and starts them in your network"], 3, "The server knows only states, not your data."],
  ["m", "A flow with cached tasks breaks at step 7. What happens at the restart?", ["Everything runs again","Steps with the same inputs take their stored result, and it goes on with step 7","Nothing runs any more","Step 7 is skipped"], 1, "The condition is a common place for stored results."],
  ["m", "What stands in a dbt model?", ["A CREATE TABLE with all its columns","A Python class","A single SELECT","A list of times"], 2, "dbt makes the table or the view of it."],
  ["m", "Which two things does `{{ ref('clean_rides') }}` do?", ["It puts in the right name of the table and tells dbt the dependency","It copies the table and deletes the old one","It tests and documents the table","It loads the table into Python and back"], 0, "So the same file works in development and in production."],
  ["m", "Which part of ELT is dbt?", ["E, extracting","L, loading","All of them","T, transforming within the database"], 3, "It moves no data but sends SQL."],
  ["m", "When has a dbt test passed?", ["When its query returns TRUE","When its query finds no offending rows","When it runs under a second","When the table has rows"], 1, "A test is a search for offenders."],
  ["m", "Which models may use `source('app', 'rides')`?", ["All","Only the marts","Only those of the layer staging","None"], 2, "If the app changes a name, only one file has to be changed."],
  ["m", "What does `dbt build --select state:modified+` do?", ["It builds the changed models and everything behind them","It builds everything except the changed ones","It builds only the changed ones","It shows the changes without building"], 0, "The plus sign stands for the models that depend on them."],
  ["m", "The logic of an incremental model has changed. What has to be done?", ["Nothing, dbt recalculates old rows by itself","Delete the project","Raise the `unique_key`","One run with `--full-refresh`, or make the old days anew"], 3, "Otherwise the old rows remain calculated by the old logic."],
  ["o", `import inspect
def raw(): ...
def weather(): ...
def clean(raw): ...
def daily(clean, weather): ...
graph = {f.__name__: list(inspect.signature(f).parameters) for f in (raw, weather, clean, daily)}
print(graph["daily"], [n for n, p in graph.items() if not p])`, ["['daily'] ['raw', 'weather']","['clean', 'weather'] ['raw', 'weather']","['clean', 'weather'] []","['raw', 'clean', 'weather'] ['raw']"], 1, "That is how the parameters become arrows. Two assets need nothing."],
  ["o", `made = {"raw": 1, "weather": 9, "clean": 2, "daily": 3, "stations": 2}
needs = {"raw": [], "weather": [], "clean": ["raw"], "stations": ["raw"], "daily": ["clean", "weather"]}
def stale(name): return any(made[n] > made[name] or stale(n) for n in needs[name])
print([n for n in made if stale(n)])`, ["['daily']","['clean', 'daily', 'stations']","['weather', 'daily']","[]"], 0, "The weather was made at 9, daily at 3. Nothing else depends on the weather."],
  ["o", `needs = {"clean": ["raw"], "daily": ["clean"], "report": ["daily"], "stations": ["raw"]}
def behind(name):
    direct = {n for n, before in needs.items() if name in before}
    return direct | {m for n in direct for m in behind(n)}
print(sorted(behind("clean")), len(behind("raw")))`, ["['daily'] 2","['daily', 'report'] 2","['daily', 'report', 'stations'] 4","['daily', 'report'] 4"], 3, "From raw one reaches clean, stations, daily and report."],
  ["o", `cache, calls = {}, []
def task(f):
    def call(*args):
        key = (f.__name__, args)
        if key not in cache:
            calls.append(key); cache[key] = f(*args)
        return cache[key]
    return call
@task
def load(day): return day * 10
@task
def total(a, b): return a + b
total(load(1), load(2)); total(load(1), load(3))
print(len(calls), len(cache))`, ["6 6","4 4","5 5","3 3"], 2, "load for 1, 2 and 3, and total for two pairs. load(1) comes from the cache the second time."],
  ["o", `pages = {1: ["a", "b"], 2: ["c"], 3: []}
log = []
def fetch(page): log.append(page); return pages[page]
page, rows = 1, []
while part := fetch(page):
    rows += part; page += 1
print(log, len(rows))`, ["[1, 2] 3","[1, 2, 3] 3","[1, 2, 3] 4","[1] 2"], 1, "The number of calls is known only while running. The third call returns the empty list and ends the loop."],
  ["o", `import re
sql = "SELECT * FROM {{ ref('stg_rides') }} JOIN {{ ref('weather') }} USING (day)"
print(re.findall(r"ref\\('(\\w+)'\\)", sql), re.sub(r"\\{\\{ ref\\('(\\w+)'\\) \\}\\}", r"prod.\\1", sql)[14:28])`, ["['stg_rides', 'weather'] prod.stg_rides","['weather'] prod.weather","[\"ref('stg_rides')\", \"ref('weather')\"] prod.stg_rides","['stg_rides', 'weather'] {{ ref('stg_ri"], 0, "From the same text come the arrows and the SQL that is sent."],
  ["o", `import sqlite3
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE t (id INTEGER)")
db.executemany("INSERT INTO t VALUES (?)", [(1,), (2,), (2,), (None,), (None,)])
unique = db.execute("SELECT id FROM t WHERE id IS NOT NULL GROUP BY id HAVING count(*) > 1").fetchall()
not_null = db.execute("SELECT count(*) FROM t WHERE id IS NULL").fetchone()[0]
print(unique, not_null)`, ["[] 2","[(2,), (None,)] 2","[(1,), (2,)] 1","[(2,)] 2"], 3, "The tests look for offenders: one double value, and two missing ones."],
  ["o", `import sqlite3
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE src (id INTEGER, t INTEGER)"); db.execute("CREATE TABLE model (id INTEGER, t INTEGER)")
def run():
    top = db.execute("SELECT coalesce(max(t), 0) FROM model").fetchone()[0]
    return db.execute("INSERT INTO model SELECT * FROM src WHERE t > ?", (top,)).rowcount
db.executemany("INSERT INTO src VALUES (?, ?)", [(1, 10), (2, 20)])
a = run()
db.executemany("INSERT INTO src VALUES (?, ?)", [(3, 15), (4, 30)])
print(a, run(), run())`, ["2 1 0","2 2 0","2 2 2","2 1 1"], 0, "Row 3 with the time 15 arrived late and is never taken. An overlap is missing."],
  ["o", `models = {"stg": "failed", "daily": None, "report": None, "other": None}
needs = {"stg": [], "daily": ["stg"], "report": ["daily"], "other": []}
for name in needs:
    if models[name] is None:
        blocked = any(models[n] in ("failed", "skipped") for n in needs[name])
        models[name] = "skipped" if blocked else "ok"
print(list(models.values()))`, ["['failed', 'ok', 'ok', 'ok']","['failed', 'skipped', 'ok', 'ok']","['failed', 'skipped', 'skipped', 'ok']","['failed', 'failed', 'failed', 'ok']"], 2, "Skipping goes on through the graph. What does not depend on it is built."],
  ["o", `days = [f"03-{d:02}" for d in range(1, 8)]
made = {"03-01", "03-02", "03-04", "03-05"}
print("".join("#" if d in made else "." for d in days), next(d for d in days if d not in made))`, ["##.##.. 03-06","##.##.. 03-03","####... 03-05","..#..## 03-01"], 1, "That is the bar of partitions. The hole on the third is seen at once."],
  ["o", `def clean(rows): return [r for r in rows if r > 0]
registry = {}
def asset(f): registry[f.__name__] = f; return f
@asset
def clean_rides(raw_rides): return clean(raw_rides)
print(clean([3, -1]), registry["clean_rides"]([3, -1]), clean_rides is registry["clean_rides"])`, ["[3] None False","[3, -1] [3] True","[3] [3] False","[3] [3] True"], 3, "The logic stands in clean(), the wrapper is one line, and both can be tested without a server."],
  ["o", `def due(policy, sources_new, clock):
    if policy == "eager": return any(sources_new)
    if policy == "on_cron": return clock and all(sources_new)
    return False
print(due("eager", [True, False], False), due("on_cron", [True, False], True), due("on_cron", [True, True], True))`, ["True True True","False False True","True False False","True False True"], 3, "Eager starts as soon as one source is new. on_cron waits at the given time until all sources have been renewed."],
  ["t", "How does thinking in assets differ from thinking in tasks?", "With tasks I describe actions and their order; the tool can tell me that they succeeded, but not which table they made. With assets I describe the data that is to exist and how each table is made from others. The dependencies follow from this, and the tool knows origin, age, partitions and quality of each table. It can say what is stale and calculate only that. For the question “where does this number come from” this is far better. For actions without lasting data, such as sending mails, tasks remain the more natural form."],
  ["t", "How does an orchestrator recognise that a table is out of date?", "It stores for each materialisation the version of the code and the versions or times of the sources that were used. If one of the sources is materialised again, or the code of the function changes, the stored state no longer matches the current one, and the asset is stale, as is everything behind it. The tool can then make only this branch anew, at once or when a condition holds. The same idea stands behind Makefiles, build caches and dbt’s selection state:modified. A change in an outside system it only learns if somebody reports it or it is observed."],
  ["t", "Explain Prefect to somebody who knows Airflow.", "In Airflow I describe a graph that is known before the run. In Prefect I put @flow and @task on ordinary Python functions and call them; the graph arises while running, so loops with an unknown end, conditions and exceptions work as usual. I can start the flow locally like a script. In operation deployments and work pools take over: a worker in my network fetches runs from the server and starts them as process or container. Retries, caching of results, schedules and automations are there. In exchange the page knows less beforehand and is less centred on tables."],
  ["t", "What is dbt, and what is it not?", "dbt organises transformations in SQL within a database. Each model is a file with a SELECT, dbt makes tables or views of it, derives the order from ref(), runs tests and creates documentation with the lineage. With it analysts work as programmers do: Git, review, environments, CI. dbt does not load data from source systems, it is not a database, and as a command line program it has no scheduler. So it is mostly started by Airflow, Dagster, a CI job or the paid dbt platform."],
  ["t", "Which layers does a dbt project have, and why?", "Staging has one model for each source table, only with renaming, types and simple cleaning; only this layer uses source(). Intermediate contains joint steps that several models need. Marts are the tables for people and tools, arranged by subject. The benefit: if a source changes, I correct one file; logic stands in one place; and readers know where to look. Staging is often a view, marts are tables or incremental. Without rules the number of nearly equal models grows, and different reports show different numbers for the same term."],
  ["t", "How do incremental dbt models work, and what are their dangers?", "On the first run the whole SELECT is carried out. Later is_incremental() is true, and a filter takes only new rows, which are appended, merged by a unique_key or exchanged by partition. Dangers: late rows older than the maximum are lost, so I look back a few days; deleted rows remain; after a change of the logic old rows keep old results until a full refresh; and first and later runs take different paths, both of which must be tested. I begin with a normal table and change only when the time for building really hurts."],
  ["t", "How do you set up CI for a dbt project with 200 models?", "For each pull request I build in a schema of its own. With state:modified+ and the stored manifest of production dbt selects only the changed models and those behind them, and with defer it reads unchanged predecessors from production, so it takes minutes. dbt build runs the data tests and unit tests along with it. In addition a linter for the SQL. Useful is a comparison of the numbers of rows and sums between the new and the old table, shown in the pull request. After merging, the same command runs against production, and the schema of the pull request is removed."],
  ["t", "When do you choose Airflow, Dagster, Prefect or dbt?", "dbt when most of the work is SQL in one database; it can be combined with each of the others. Prefect when there are many Python scripts which should get repetition, schedules and visibility with little change. Dagster for a new platform in which tables, their freshness, checks and testing are in the centre. Airflow when many systems have to be connected, experienced people are to be found, and a managed service is desired. I would build a small pipeline with two candidates including a failure and a backfill, and count the costs of operation honestly."],
  ["t", "How do you keep your pipelines independent of the orchestrator?", "I write the logic as plain functions that get everything as parameters, such as a day, a connection or a table, and return results, and transformations as SQL files. The file for the orchestrator contains only thin wrappers with names, dependencies, schedule and retries. The tests call the functions without the orchestrator. I do not use its special variables deep in the logic. Then a change of tool, for example after a takeover or a new licence, means writing wrappers anew and not rewriting the calculations. It also makes local work faster."],
  ["t", "What does data lineage help with?", "Lineage shows from which tables and columns something was made. If a number is wrong I go back step by step to the cause instead of searching through code. Before a change I see who would be hit and can inform the owners. For data protection I find where a personal field has travelled. And the tool can rebuild only the affected part. It comes nearly free if dependencies are declared by ref() or parameters, as the graph is then the code. Lineage drawn by hand is out of date after weeks. Breaks occur where data leaves the system, for example into a spreadsheet."],
  ["c", "Assets from parameters", "Write the class `Assets()`. `asset(f)` is a decorator that registers `f` under its name and returns it unchanged. `make(name)` returns the value of the asset; it first makes the assets named by the parameters, **each at most once per call of `make`**. An unknown name gives `KeyError`, a circle gives `ValueError`. After each `make`, `self.made` contains the names in the order in which they were made in this call.", `import inspect

class Assets:
    def __init__(self):
        self.f, self.made = {}, []

    def asset(self, f):
        self.f[f.__name__] = f

    def make(self, name):
        self.made.append(name)
        return self.f[name]()`, `a = Assets()
@a.asset
def raw(): return [3, -1, 4]
@a.asset
def clean(raw): return [r for r in raw if r > 0]
@a.asset
def count(clean): return len(clean)
@a.asset
def mean(clean, count): return sum(clean) / count
assert clean([1, -5]) == [1], "the function stays callable"
assert a.make("mean") == 3.5 and a.made == ["raw", "clean", "count", "mean"]
assert a.make("raw") == [3, -1, 4] and a.made == ["raw"]
@a.asset
def x(y): return 1
@a.asset
def y(x): return 1
@a.asset
def lost(nowhere): return 1
for name, error in (("x", ValueError), ("lost", KeyError), ("zoo", KeyError)):
    try: a.make(name)
    except error: pass
    else: assert False, name
assert a.make("count") == 2`, `import inspect

class Assets:
    def __init__(self):
        self.f, self.made = {}, []

    def asset(self, f):
        self.f[f.__name__] = f
        return f

    def make(self, name):
        self.made = []
        values, open_ = {}, set()

        def one(n):
            if n in values:
                return values[n]
            if n in open_:
                raise ValueError(f"circle at {n}")
            f = self.f[n]
            open_.add(n)
            values[n] = f(*[one(p) for p in inspect.signature(f).parameters])
            self.made.append(n)
            return values[n]
        return one(name)`],
  ["c", "A small dbt", "Write `build(db, models)` for an SQLite connection. `models` is `{name: sql}`; in the SQL other models are named by `{{ ref('name') }}`, with any number of spaces inside the braces. Create a table with the name of each model in the right order, replacing an existing one. Return the list of names in the order built. A `ref` to an unknown model gives `KeyError`, a circle `ValueError`, both before anything is created.", `import re

def build(db, models):
    for name, sql in models.items():
        db.execute(f"CREATE TABLE {name} AS {sql}")
    return list(models)`, `import sqlite3
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE src (s TEXT, n INTEGER)")
db.executemany("INSERT INTO src VALUES (?, ?)", [("A", 1), ("A", 2), ("B", -1)])
models = {"report": "SELECT s, sum(n) AS n FROM {{ref('clean')}} GROUP BY s", "clean": "SELECT * FROM src WHERE n > 0",
          "both": "SELECT r.s FROM {{ ref('report') }} r JOIN {{  ref('clean')  }} c ON r.s = c.s"}
order = build(db, models)
assert sorted(order) == ["both", "clean", "report"] and order.index("clean") < order.index("report") < order.index("both")
assert db.execute("SELECT * FROM report").fetchall() == [("A", 3)]
db.execute("INSERT INTO src VALUES ('B', 5)")
build(db, models)
assert db.execute("SELECT * FROM report ORDER BY s").fetchall() == [("A", 3), ("B", 5)], "replaced"
for wrong, error in (({"a": "SELECT 1", "b": "SELECT * FROM {{ ref('zoo') }}"}, KeyError),
                     ({"d": "SELECT 1", "a": "SELECT * FROM {{ ref('b') }}", "b": "SELECT * FROM {{ ref('a') }}"}, ValueError)):
    try: build(db, wrong)
    except error: pass
    else: assert False, error
tables = {n for (n,) in db.execute("SELECT name FROM sqlite_master")}
assert tables == {"src", "clean", "report", "both"}, "check first, then create"`, `import re

REF = re.compile(r"\\{\\{\\s*ref\\('(\\w+)'\\)\\s*\\}\\}")

def build(db, models):
    needs = {name: set(REF.findall(sql)) for name, sql in models.items()}
    for before in needs.values():
        for name in before:
            if name not in models:
                raise KeyError(name)
    order = []
    while len(order) < len(models):
        ready = [n for n in models if n not in order and needs[n] <= set(order)]
        if not ready:
            raise ValueError("circle")
        order += ready
    for name in order:
        db.execute(f"DROP TABLE IF EXISTS {name}")
        db.execute(f"CREATE TABLE {name} AS {REF.sub(lambda m: m[1], models[name])}")
    return order`],
  ["c", "What is stale?", "Write `plan(needs, made)`. `needs` is `{name: [sources]}` without circles, `made` is `{name: time}` for assets that were already made. An asset must be made if it was never made, if a source is newer than it, or if one of its sources must be made. Return the list of the names to be made in an order that respects the dependencies; if several are possible, take the order of `needs` as the first criterion among those that are ready.", `def plan(needs, made):
    return [n for n in needs if n not in made]`, `needs = {"report": ["daily"], "raw": [], "weather": [], "clean": ["raw"], "stations": ["raw"], "daily": ["clean", "weather"]}
made = {"raw": 1, "weather": 1, "clean": 2, "stations": 2, "daily": 3, "report": 4}
assert plan(needs, made) == []
assert plan(needs, made | {"weather": 9}) == ["daily", "report"]
assert plan(needs, made | {"raw": 9}) == ["clean", "stations", "daily", "report"]
assert plan(needs, {}) == ["raw", "weather", "clean", "stations", "daily", "report"]
without = {k: v for k, v in made.items() if k != "clean"}
assert plan(needs, without) == ["clean", "daily", "report"]`, `def plan(needs, made):
    order = []
    while len(order) < len(needs):
        order += [n for n in needs if n not in order and set(needs[n]) <= set(order)]
    todo = set()
    for name in order:
        if name not in made or any(s in todo or made[s] > made[name] for s in needs[name]):
            todo.add(name)
    result = []
    while len(result) < len(todo):
        for name in needs:
            if name in todo and name not in result and not (set(needs[name]) & todo) - set(result):
                result.append(name)
                break
    return result`],
],
/* == end dagster-prefect == */
/* == pyspark-basics == */
'pyspark-basics': [
  ["m", "When is Spark worth it?", ["As soon as a table has a million rows","When the data does not fit on one machine or already lies in a cluster","Whenever Python is used","For every nightly job"], 1, "Below some hundred gigabytes Polars or DuckDB is usually faster and simpler."],
  ["m", "What does the driver do?", ["It stores the table","It calculates the largest partitions","It makes the plan and gives tasks to the executors","It only shows the web page"], 2, "It should never hold large data itself."],
  ["m", "How many tasks does a stage have?", ["As many as it has partitions","As many as there are machines","Always 200","As many as the query has lines"], 0, "One task works on one partition, one core on one task at a time."],
  ["m", "An executor dies in the middle. What does Spark do?", ["It ends with an error at once","It ignores the lost part","It restores a backup of the memory","It calculates the lost partitions again from the recipe"], 3, "The lineage tells how each piece was made. Tasks must therefore be repeatable."],
  ["m", "Which of these is an action?", ["`df.filter(…)`","`df.count()`","`df.withColumn(…)`","`df.groupBy(\"station\")`"], 1, "Transformations only extend the plan. An action calculates."],
  ["m", "A job calls `df.count()` for the log and then `df.write`. What is the consequence?", ["Nothing, the result is remembered","The write uses the count","Everything before it is calculated twice","The count is wrong"], 2, "Each action begins at the source, unless the DataFrame is cached."],
  ["m", "Which step is wide?", ["`join` of two large tables","`select`","`filter`","`withColumn`"], 0, "Rows with the same key have to come to the same place."],
  ["m", "What does Spark do at a shuffle border?", ["It writes a report","It asks the driver for the data","It deletes the partitions","It ends the stage, and the next one starts only when all tasks before it are finished"], 3, "That is why the slowest task decides."],
  ["m", "How is it decided where a row goes in a shuffle?", ["At random","By the hash of the key, modulo the number of partitions","By the size of the row","By the alphabet"], 1, "So equal keys always meet in the same partition."],
  ["m", "Why does `groupBy(\"station\").count()` send only few rows?", ["Because Spark takes a sample","Because count is an action","Because each task counts per station first and sends only partial sums","Because the stations are sorted"], 2, "In the plan you see two HashAggregate with an Exchange between them."],
  ["m", "Which calculation cannot be reduced much before the shuffle?", ["The exact median","The sum","The maximum","The mean"], 0, "For the mean a sum and a number are enough. The median needs all values."],
  ["m", "What does `Exchange` mean in the output of `explain()`?", ["An error","Reading a file","Python code","A shuffle"], 3, "Count them, and you know the number of stages."],
  ["m", "In what order do you read a physical plan?", ["From the top down","From the bottom up, for the source stands at the bottom","By the numbers in brackets only","It has no order"], 1, "The last step stands at the top."],
  ["m", "What does adaptive execution (AQE) do?", ["It writes the code anew","It adds machines","It adapts the plan while running to the real sizes, for example by joining small partitions","It switches off shuffles"], 2, "After each stage the true sizes are known."],
  ["m", "What is the difference between `repartition(10)` and `coalesce(10)`?", ["repartition shuffles and distributes evenly, coalesce only lays neighbours together","There is none","coalesce shuffles, repartition does not","repartition works only on files"], 0, "coalesce is cheap, but can produce unequal pieces."],
  ["m", "Why is `coalesce(1).write…` after a heavy calculation a bad idea?", ["One file is not allowed","The data gets lost","It needs a sorted table","The steps before it in the same stage also run in one single task"], 3, "repartition(1) has a border before it, so the calculation stays parallel."],
  ["m", "What does `rides.toPandas()` do with 900 million rows?", ["It returns a lazy table","It fetches everything into the driver, which runs out of memory","It calculates on the executors with pandas","It takes the first 1000 rows"], 1, "Calculate first until the result is small."],
  ["m", "200 tasks write `partitionBy(\"day\")` for 365 days. How many files can arise?", ["200","365","73,000","565"], 2, "Each task writes its own file for each day. Gather by repartition(\"day\") before."],
  ["m", "You write only Tuesday with `mode(\"overwrite\")`, with the default settings. What happens?", ["The whole table is replaced; the other days are gone","Only Tuesday is replaced","Tuesday is appended","An error"], 0, "With partitionOverwriteMode=dynamic only the days in the data are replaced."],
  ["m", "What has Spark 4.0 changed about `CAST('abc' AS INT)`?", ["It gives 0","It gives null, as always","CAST was removed","It raises an error, since the ANSI mode is on by default"], 3, "try_cast gives the null on purpose."],
  ["o", `parts = [["A", "B", "A"], ["B", "B"], ["A"]]
from collections import Counter
partial = [Counter(p) for p in parts]
print(sum(len(c) for c in partial), dict(sum(partial, Counter())))`, ["6 {'A': 3, 'B': 3}","4 {'A': 3, 'B': 3}","3 {'A': 3, 'B': 3}","2 {'A': 2, 'B': 2}"], 1, "The three tasks send 2 + 1 + 1 partial sums instead of 6 rows."],
  ["o", `log = []
def source():
    log.append("read"); yield from [1, 5, 9]
plan = lambda: (x for x in source() if x > 2)
a = len(log)
n = sum(1 for _ in plan()); m = max(plan())
print(a, n, m, len(log))`, ["0 2 9 2","1 2 9 1","0 2 9 1","2 2 9 2"], 0, "Planning reads nothing. Each of the two actions reads the source again."],
  ["o", `steps = ["scan", "filter", "groupBy", "withColumn", "join", "select", "orderBy"]
wide = {"groupBy", "join", "orderBy", "distinct"}
print(1 + sum(s in wide for s in steps))`, ["3","7","5","4"], 3, "Three wide steps cut the plan into four stages."],
  ["o", `import zlib
def target(key, n): return zlib.crc32(key.encode()) % n
machine_1 = target("Harbour", 8)
machine_2 = target("Harbour", 8)
print(machine_1 == machine_2, 0 <= machine_1 < 8)`, ["False True","True True","True False","False False"], 1, "The same function gives the same target everywhere, without asking anybody."],
  ["o", `from math import ceil
sizes = {"small": 300, "large": 100_000}      # MB
for name, mb in sizes.items():
    print(name, ceil(mb / 128), end="; ")`, ["small 2; large 781;","small 300; large 100000;","small 3; large 782;","small 200; large 200;"], 2, "Pieces of 128 MB, and the last one is not full: rounding up."],
  ["o", `sizes = [100, 0, 0, 100, 0, 0]
def coalesce(s, n):
    k = len(s) // n
    return [sum(s[i:i + k]) for i in range(0, len(s), k)]
print(coalesce(sizes, 2), coalesce(sizes, 3))`, ["[100, 100] [100, 100, 0]","[200, 0] [200, 0, 0]","[100, 100] [67, 67, 66]","[100, 0] [100, 0, 0]"], 0, "Neighbours are laid together. In three pieces one stays empty: coalesce does not distribute evenly."],
  ["o", `a = [("A", 10, 2), ("B", 30, 1)]
b = [("A", 50, 1)]
total = {}
for key, s, n in a + b:
    x = total.get(key, (0, 0)); total[key] = (x[0] + s, x[1] + n)
print({k: s / n for k, (s, n) in total.items()})`, ["{'A': 27.5, 'B': 30.0}","{'A': 30.0, 'B': 30.0}","{'A': 60.0, 'B': 30.0}","{'A': 20.0, 'B': 30.0}"], 3, "The mean travels as sum and number: 60 / 3. The mean of the means 5 and 50 would be wrong."],
  ["o", `tasks = [2, 2, 2, 2, 2, 2, 2, 48]
cores = 4
print(sum(tasks) / cores, max(tasks), max(max(tasks), sum(tasks) / cores))`, ["15.5 48 15.5","15.5 48 48","62.0 48 62.0","7.75 48 48"], 1, "With perfect division it would be 15.5, but no task can be finished before 48. More cores do not help."],
  ["o", `def null_eq(a, b): return None if a is None or b is None else a == b
def null_safe(a, b): return a == b
rows = [("x", "x"), ("x", None), (None, None)]
print([null_eq(a, b) for a, b in rows], sum(null_safe(a, b) for a, b in rows))`, ["[True, False, True] 2","[True, None, None] 1","[True, None, None] 2","[True, False, False] 1"], 2, "As in SQL, null = null is null. eqNullSafe counts two missing values as equal."],
  ["o", `table = {"Mon": [1], "Tue": [2], "Wed": [3]}
new = {"Tue": [20, 21]}
static = dict(new)
dynamic = table | new
print(len(static), len(dynamic), dynamic["Tue"])`, ["1 3 [20, 21]","3 3 [2, 20, 21]","1 1 [20, 21]","3 4 [20, 21]"], 0, "Overwriting with the default setting leaves only what was written just now."],
  ["o", `reads, cache = [], {}
def action(name, cached):
    if cached and "base" in cache: return
    reads.append(name)
    if cached: cache["base"] = True
for a in ("count", "show", "write"): action(a, False)
first = len(reads)
for a in ("count", "show", "write"): action(a, True)
print(first, len(reads) - first)`, ["3 0","3 3","1 1","3 1"], 3, "Without a cache each action reads. With it only the first one does, and it fills the cache."],
  ["o", `from itertools import groupby
rows = ["A", "B", "A", "B"]
one = {k: len(list(g)) for k, g in groupby(rows)}
two = {k: len(list(g)) for k, g in groupby(sorted(rows))}
print(one, two)`, ["{'A': 2, 'B': 2} {'A': 2, 'B': 2}","{'A': 1, 'B': 1} {'A': 2, 'B': 2}","{'A': 1, 'B': 1} {'A': 1, 'B': 1}","{'A': 2, 'B': 1} {'A': 2, 'B': 2}"], 1, "Equal keys must lie together before you can group. That is what the shuffle is for."],
  ["t", "Explain the architecture of Spark: driver, executor, job, stage, task.", "My program runs in the driver, which makes plans and hands out work. Executors are processes on other machines with cores and memory. Each action starts a job. The job is cut into stages at the shuffles, and within a stage each partition is worked on by one task, which does all narrow steps in one go. One core works on one task at a time. If an executor is lost, its tasks are repeated elsewhere with the help of the lineage. If the driver dies, the application is gone."],
  ["t", "What happens at `df.filter(...).groupBy(\"station\").count().show()`?", "Up to show() only a plan is made. Then Catalyst optimises: the filter goes to the Parquet file, only the needed columns are read. In the first stage one task per partition reads, filters and counts its own rows per station. The partial sums are distributed by the hash of the station over the shuffle partitions, written to local disk and fetched by the tasks of the second stage. These add them up, and the driver gets twenty rows. Adaptive execution joins the many tiny shuffle partitions beforehand."],
  ["t", "Narrow and wide transformations: what is the difference, and why does it matter?", "With a narrow transformation each result partition depends on one input partition, for example filter, select or withColumn. Spark carries out several of them in one task without the network. With a wide one, such as groupBy, join, distinct or orderBy, rows from all partitions have to come together by key. That is a shuffle: packing, writing to disk, sending over the network, and waiting for the slowest. The number and the volume of the shuffles decide the running time, so I filter and aggregate before it and avoid unnecessary ones."],
  ["t", "What does lazy evaluation bring, and which traps does it have?", "Spark sees the whole query before calculating and can push filters to the source, omit columns and merge steps. Traps: errors in the data appear only at an action, often far from their cause. Each action calculates everything from the source again, so counts for the log are expensive. Measuring the time of a transformation says nothing. And functions with side effects or random values can give other results at the second calculation. I cache what is used several times, and give random numbers a seed."],
  ["t", "How do you choose the number of partitions?", "I aim at pieces of 100 to 200 MB and tasks which take seconds up to a few minutes. When reading, the size of the files and maxPartitionBytes decide. After a shuffle spark.sql.shuffle.partitions decides, by default 200: too many for a few gigabytes, too few for terabytes. With adaptive execution I choose the number rather high, as small ones are joined. In the web page I look at whether tasks spill to disk, then partitions are too large, or last only milliseconds, then they are too small."],
  ["t", "When do you use repartition, and when coalesce?", "repartition does a full shuffle and distributes evenly, by number or by a column. I use it before writing with partitionBy, so that not thousands of small files arise, or to divide unequal data. coalesce reduces the number without a shuffle by laying partitions together, useful after a strong filter. Since it creates no stage border, a small number also limits the parallelism of the preceding steps; so no coalesce(1) after a heavy calculation. The hints of adaptive execution, such as REBALANCE, take over part of it."],
  ["t", "Which mistakes do beginners make most often with PySpark?", "They fetch large tables to the driver by collect or toPandas. They write loops over keys with an action in each round instead of one groupBy. They call count() after each step for the log, and everything is calculated each time. They write Python functions where a built-in one exists. They let Spark guess the schema of JSON or CSV. They write with overwrite and lose old days, or produce tens of thousands of tiny files. And they rely on an order that does not exist without orderBy."],
  ["t", "How do you read the output of explain()?", "From the bottom up. At the scan I check whether my filters stand under PartitionFilters or PushedFilters and whether ReadSchema contains only needed columns. Each Exchange is a shuffle, and I compare their number with my expectation. For joins I look at whether it is a broadcast or a sort-merge join. BatchEvalPython or ArrowEvalPython shows Python code. With adaptive execution the plan before the run is only provisional; the final one with real numbers of rows stands in the SQL tab of the web page."],
  ["t", "When is caching worth it, and when does it harm?", "It is worth it when the same expensive DataFrame is used by several actions or branches, for example in iterative procedures. The first action fills the cache, the later ones save the way from the source. It harms if the DataFrame is used only once, or if it takes memory that shuffles and joins need; then Spark spills to disk or throws out blocks and calculates them anew. A cached DataFrame can also hinder filters from being pushed to the source. I check the size in the Storage tab and call unpersist."],
  ["t", "A colleague wants Spark for 50 GB of Parquet. What do you say?", "I would first try one machine. 50 GB of compressed Parquet, of which a query mostly needs a few columns and days, is read by Polars or DuckDB in seconds to minutes, without a cluster, start-up time and administration. Spark is sensible if the data will soon grow to terabytes, if it is joined with very large tables, or if the company operates Databricks or a similar platform and people know it. I would measure the real query with both. Whoever writes SQL or keeps logic in separate functions can change later."],
  ["c", "Count with partial sums", "Write `count_by_key(parts, n)`. `parts` is a list of partitions, lists of `(key, value)`. Each task first adds up its values per key. The partial sums go to `n` partitions by `bucket(key, n)`, which is given. Return `(result, sent)`: `result` is a list of `n` dictionaries `{key: sum}`, `sent` the number of partial sums that travelled.", `import zlib
def bucket(key, n): return zlib.crc32(str(key).encode()) % n

def count_by_key(parts, n):
    result = [{} for _ in range(n)]
    sent = 0
    for part in parts:
        for key, value in part:
            result[bucket(key, n)][key] = value
            sent += 1
    return result, sent`, `parts = [[("A", 1), ("B", 2), ("A", 3)], [], [("B", 5), ("B", 5)], [("C", 0)]]
result, sent = count_by_key(parts, 3)
assert len(result) == 3 and sent == 4
merged = {k: v for d in result for k, v in d.items()}
assert merged == {"A": 4, "B": 12, "C": 0}
assert all(bucket(k, 3) == i for i, d in enumerate(result) for k in d)
big = [[(i % 7, 1) for i in range(1000)] for _ in range(5)]
result, sent = count_by_key(big, 4)
assert sent == 35 and sum(sum(d.values()) for d in result) == 5000
assert count_by_key([], 2) == ([{}, {}], 0)`, `import zlib
def bucket(key, n): return zlib.crc32(str(key).encode()) % n

def count_by_key(parts, n):
    result = [{} for _ in range(n)]
    sent = 0
    for part in parts:
        local = {}
        for key, value in part:
            local[key] = local.get(key, 0) + value
        sent += len(local)
        for key, value in local.items():
            target = result[bucket(key, n)]
            target[key] = target.get(key, 0) + value
    return result, sent`],
  ["c", "A lazy table", "Write the class `Lazy(source, steps=())`. `source` is a function that returns a list. `filter(f)` and `map(f)` return a **new** `Lazy` and calculate nothing. `collect()` calls the source once and applies the steps in order; `count()` returns the number of rows. `cache()` returns a new `Lazy` whose first action stores its result; it and everything built on it afterwards read the source only once.", `class Lazy:
    def __init__(self, source, steps=()):
        self.rows = source()
    def filter(self, f):
        self.rows = [r for r in self.rows if f(r)]; return self
    def map(self, f):
        self.rows = [f(r) for r in self.rows]; return self
    def collect(self): return self.rows
    def count(self): return len(self.rows)
    def cache(self): return self`, `reads = []
def source(): reads.append(1); return [1, 2, 3, 4]
t = Lazy(source)
q = t.filter(lambda x: x > 1).map(lambda x: x * 10)
assert reads == [], "nothing calculated yet"
assert q.collect() == [20, 30, 40] and len(reads) == 1
assert q.count() == 3 and len(reads) == 2, "each action begins anew"
assert t.collect() == [1, 2, 3, 4], "t is unchanged"
reads.clear()
c = q.cache()
assert reads == [], "cache() is lazy too"
assert c.count() == 3 and c.collect() == [20, 30, 40] and c.filter(lambda x: x > 20).collect() == [30, 40]
assert len(reads) == 1
q.count()
assert len(reads) == 2, "q itself is not cached"
c.collect().append(99)
assert c.count() == 3, "nobody may damage the cache"`, `class Lazy:
    def __init__(self, source, steps=()):
        self.source, self.steps = source, steps

    def filter(self, f):
        return Lazy(self.source, self.steps + (("filter", f),))

    def map(self, f):
        return Lazy(self.source, self.steps + (("map", f),))

    def collect(self):
        rows = list(self.source())
        for kind, f in self.steps:
            rows = [r for r in rows if f(r)] if kind == "filter" else [f(r) for r in rows]
        return rows

    def count(self):
        return len(self.collect())

    def cache(self):
        store = []
        def cached():
            if not store:
                store.append(self.collect())
            return store[0]
        return Lazy(cached)`],
  ["c", "Stages of a plan", "Write `stages(steps)`. `steps` is a list of names. The steps `groupBy`, `join`, `distinct`, `orderBy` and `repartition` are wide: a new stage begins **with** them. Return a list of stages, each a list of steps. A wide step at the very beginning opens no empty stage. Also write `runtime(durations, cores)`: a stage is a list of task durations; the tasks are given in order to the core that becomes free first; the next stage begins only when all are finished. Return the total time.", `def stages(steps):
    return [[s] for s in steps]

def runtime(durations, cores):
    return sum(sum(stage) for stage in durations) / cores`, `assert stages(["scan", "filter", "groupBy", "withColumn", "orderBy"]) == [["scan", "filter"], ["groupBy", "withColumn"], ["orderBy"]]
assert stages(["join", "select"]) == [["join", "select"]]
assert stages(["groupBy", "distinct"]) == [["groupBy"], ["distinct"]] and stages([]) == []
assert runtime([[2, 2, 2, 2]], 2) == 4
assert runtime([[2, 2, 2, 10]], 4) == 10, "the slowest one decides"
assert runtime([[4, 1, 1, 1, 1]], 2) == 4
assert runtime([[3, 1], [1, 1, 1]], 2) == 5, "the second stage waits"
assert runtime([[], [5]], 3) == 5 and runtime([], 1) == 0`, `import heapq

WIDE = {"groupBy", "join", "distinct", "orderBy", "repartition"}

def stages(steps):
    result = []
    for step in steps:
        if step in WIDE or not result:
            result.append([])
        result[-1].append(step)
    return result

def runtime(durations, cores):
    total = 0
    for stage in durations:
        free = [0] * cores
        for d in stage:
            heapq.heappush(free, heapq.heappop(free) + d)
        total += max(free)
    return total`],
],
/* == end pyspark-basics == */
/* == pyspark-tuning == */
'pyspark-tuning': [
  ["m", "199 of 200 tasks are finished after 2 minutes, one runs for 48. What helps?", ["Twice as many machines","More memory for the driver","Dividing or avoiding the one large key","Fewer partitions"], 2, "The stage lasts as long as its longest task."],
  ["m", "Where in the Spark UI do you see skew most quickly?", ["In the summary of the stage: maximum far above the median","In the tab Environment","In the number of jobs","In the version of Spark"], 0, "Look at the duration and at Shuffle Read."],
  ["m", "Why do 400 instead of 200 partitions not help against skew?", ["Because Spark allows only 200","Because the hash gets worse","Because the network is too slow","Because all rows of one key still go into one partition"], 3, "The hash divides keys, not rows."],
  ["m", "Which key is very often the largest one, unnoticed?", ["The newest day","null or an empty text","The number 1","The longest name"], 1, "In a join null finds no partner anyway, so filter it out before."],
  ["m", "When does AQE divide a skewed partition by itself?", ["Always, with every step","Only with window functions","With a join, if it is much larger than the median and larger than a limit","Only after a restart"], 2, "By default more than 5 times the median and more than 256 MB."],
  ["m", "What does salting mean?", ["A random number is added to the key on one side, and the other side is copied for each number","The data is encrypted","The key is replaced by its hash","Random rows are removed"], 0, "So one large key becomes twenty smaller ones."],
  ["m", "What does a broadcast join do?", ["It sends the large table to all","It sorts both tables","It sends a message to the driver","It gives each executor a copy of the small table, so the large one does not travel"], 3, "No shuffle of the large side, and no skew either."],
  ["m", "When does Spark choose a broadcast by itself?", ["Always with fewer than 1000 rows","When it estimates one side at less than 10 MB","Never, one has to say so","When both sides are sorted"], 1, "After a UDF or a filter the estimate is often wrong. Then F.broadcast() helps."],
  ["m", "Why does Spark take the sort-merge join for two large tables?", ["It is always the fastest","It needs no shuffle","It holds only the current key in memory and can use the disk","It removes doubles"], 2, "It costs two shuffles and two sorts, but it does not fall over."],
  ["m", "You need the sum per station and the name of its district. What is the best order?", ["First the sum per station, then the join with 300 rows","First the join of all rides, then the sum","Both at the same time","It makes no difference"], 0, "Whoever makes the sides small beforehand sends less."],
  ["m", "After a join the sum is twice as large as before. What is the most likely reason?", ["A rounding error","Skew","Too many partitions","The key occurs several times on the other side"], 3, "A join gives one row for each pair."],
  ["m", "You only want to know whether a ride has a station. Which join?", ["inner","left_semi","cross","full"], 1, "It never multiplies rows. left_anti answers the opposite question."],
  ["m", "What is slow about an ordinary Python UDF?", ["Python is not installed on the machines","It may have only one argument","The rows travel to a Python process and back, and it is called once per value","It runs on the driver"], 2, "In addition the optimiser cannot look into it."],
  ["m", "Which is the best replacement for `lambda s: s.strip().lower()`?", ["`F.lower(F.trim(\"station\"))`","A pandas UDF","A loop on the driver","`df.collect()` and then Python"], 0, "A built-in function stays in the JVM and can be optimised."],
  ["m", "What does a `pandas_udf` get?", ["One value","The whole table","A path","A pandas series with a batch of values"], 3, "By default up to 10,000 at once, transferred by Arrow."],
  ["m", "What has changed for Python UDFs in Spark 4.2?", ["They were removed","They exchange their data by Arrow by default","They run in the JVM","They no longer need types"], 1, "The function itself is still called per value."],
  ["m", "A stage shows a lot of “Spill (Disk)”. What do you try first?", ["Fewer partitions","`collect()`","More partitions, so that each is smaller","Another programming language"], 2, "A partition did not fit into the memory of a task."],
  ["m", "Containers with pandas UDFs die with exit code 137. What do you raise?", ["`spark.executor.memoryOverhead`","`spark.sql.shuffle.partitions` to 10,000","The number of retries","`spark.driver.cores`"], 0, "Python lives outside the memory of the JVM."],
  ["m", "Which filter opens only the needed folders of a table partitioned by day?", ["`F.date_format(\"day\", \"yyyy-MM\") == \"2026-12\"`","`F.month(\"day\") == 12`","A UDF with the day","`F.col(\"day\").between(\"2026-12-01\", \"2026-12-31\")`"], 3, "The bare column can be compared with the names of the folders."],
  ["m", "What stands at the beginning of tuning?", ["Doubling the memory","Finding the longest stage and its reason in the UI","Rewriting everything in Scala","Salting all keys"], 1, "Look, one change, measure, note."],
  ["o", `rows = ["C"] * 60 + ["A"] * 20 + ["B"] * 20
def largest(n):
    parts = [0] * n
    for r in rows: parts["ABC".index(r) % n] += 1
    return max(parts)
print(largest(1), largest(2), largest(3), largest(100))`, ["100 60 60 60","100 80 60 60","100 50 33 1","100 80 60 1"], 1, "With two partitions A and C meet. From three on C stays alone, and never gets smaller than 60."],
  ["o", `rows = [("C", i) for i in range(8)]
salted = {}
for key, i in rows:
    salted.setdefault((key, i % 4), []).append(i)
small = [("C", "Centre")]
copies = [((k, s), d) for k, d in small for s in range(4)]
print(len(salted), max(map(len, salted.values())), len(copies))`, ["4 2 4","1 8 4","4 2 1","8 1 8"], 0, "One key became four with two rows each. The small side was copied four times."],
  ["o", `left = [("A", 1), ("A", 2), ("B", 3)]
right = [("A", "x"), ("A", "y"), ("C", "z")]
inner = [(k, v, d) for k, v in left for k2, d in right if k == k2]
print(len(inner), sum(v for _, v, _ in inner), sum(v for _, v in left))`, ["3 6 6","2 3 6","4 6 3","4 6 6"], 3, "A has two rows on both sides: four pairs. The sum is right only by accident: B is missing, A counts twice."],
  ["o", `left = [("A", 1), ("A", 2), ("B", 3), (None, 4)]
keys = {"A", "C"}
semi = [r for r in left if r[0] in keys]
anti = [r for r in left if r[0] not in keys]
print(len(semi), anti)`, ["1 [('B', 3)]","2 [('B', 3), (None, 4)]","2 [('B', 3)]","3 [(None, 4)]"], 1, "Semi never multiplies. Anti returns whatever has no partner, also the null key."],
  ["o", `median = 100
def pieces(size, factor=5, least=256):
    return -(-size // median) if size > factor * median and size > least else 1
print([pieces(s) for s in (90, 450, 600, 2150)])`, ["[1, 5, 6, 22]","[1, 1, 6, 21]","[1, 1, 6, 22]","[1, 1, 1, 22]"], 2, "450 is not more than five times the median. 2150 is divided into 22 pieces, rounded up."],
  ["o", `calls = []
def per_value(x): calls.append(1); return x * 2
def per_batch(xs): calls.append(1); return [x * 2 for x in xs]
data = list(range(25))
a = [per_value(x) for x in data]; n = len(calls); calls.clear()
b = [y for i in range(0, 25, 10) for y in per_batch(data[i:i + 10])]
print(a == b, n, len(calls))`, ["True 25 3","True 25 25","False 25 3","True 25 2"], 0, "Same result, but three calls instead of 25. That is the profit of batches."],
  ["o", `folders = [f"day=2026-12-{d:02}" for d in range(1, 32)] + [f"day=2026-11-{d:02}" for d in range(1, 31)]
bare = [f for f in folders if "day=2026-12-10" <= f <= "day=2026-12-12"]
print(len(folders), len(bare))`, ["62 2","61 2","62 3","61 3"], 3, "31 + 30 folders. The comparison with the names suffices to open only three."],
  ["o", `steps = [("start", 50), ("broadcast", 41), ("no udf", 30), ("fewer rows", 21), ("window", 6)]
gain = {b[0]: a[1] - b[1] for a, b in zip(steps, steps[1:])}
print(max(gain, key=gain.get), sum(gain.values()))`, ["broadcast 44","window 44","no udf 50","window 50"], 1, "21 → 6 saves 15 minutes, the most. Together 44 of 50 minutes."],
  ["o", `memory, reserved, cores = 16.0, 0.4, 4
def per_task(cores): return round(memory * (1 - reserved) / cores, 1)
print(per_task(4), per_task(8), per_task(2))`, ["4.0 2.0 8.0","2.4 4.8 1.2","2.4 1.2 4.8","1.6 0.8 3.2"], 2, "More cores in one executor share the same memory. So each task gets less."],
  ["o", `from bisect import bisect_right
positions = [3, 10, 25]
def last_before(t):
    i = bisect_right(positions, t)
    return positions[i - 1] if i else None
print([last_before(t) for t in (2, 3, 24, 99)])`, ["[None, 3, 10, 25]","[3, 3, 25, 25]","[None, None, 10, 25]","[3, 3, 10, 25]"], 0, "For each ride exactly one position, the last one before it. An equality join would give all pairs."],
  ["o", `import random
random.seed(1)
def job(tasks, cores): return max(max(tasks), sum(tasks) / cores)
even = [10] * 100
skewed = [5] * 99 + [505]
print(sum(even) == sum(skewed), job(even, 50), job(skewed, 50), job(skewed, 100))`, ["True 20.0 20.0 10.0","False 20.0 505 505","True 20.0 505 252.5","True 20.0 505 505"], 3, "The same amount of work. Skewed it takes 25 times as long, and more cores do not change that."],
  ["o", `big_mb, small_mb, executors = 100_000, 50, 40
sort_merge = big_mb + small_mb
broadcast = small_mb * executors
print(broadcast, broadcast < sort_merge, small_mb * executors < 1_000)`, ["50 True True","2000 True False","2000 False False","100050 True False"], 1, "2 GB travel instead of 100. The memory is needed in every executor, though."],
  ["t", "A Spark job has suddenly become slow. How do you proceed?", "First I ask what has changed: amount of data, code, cluster. Then I open the SQL tab, compare the numbers of rows on the arrows with a good run, and look for jumps. From there I go to the longest stage and compare the median and maximum of duration, shuffle read and spill. A large difference points to skew, evenly slow tasks to too much data or a changed join, thousands of short ones to small files. I form an assumption, change exactly one thing, measure again and write it down. Settings of the cluster come last."],
  ["t", "What is data skew, and which remedies are there?", "Few keys have very many rows, so after a shuffle one task gets much more than the others, and the whole stage waits for it. Remedies in my order: remove useless keys such as null beforehand; broadcast the other side if it is small; aggregate before the join; leave AQE switched on, which divides skewed partitions in joins; add a salt to the large keys and copy the other side accordingly; choose a finer key for window functions, for example station and day. More machines or partitions do not help, as one key stays in one partition."],
  ["t", "Compare the broadcast hash join and the sort-merge join.", "In the broadcast join the small table is collected at the driver and copied to each executor, where it lies as a hash table. The large side stays where it is, so there is no shuffle and no skew, but the small one must fit into memory many times. In the sort-merge join both sides are shuffled by key, sorted, and walked through side by side. It is expensive, but works for any size, because it can use the disk. Spark chooses by estimated size, and I correct it with F.broadcast if the estimate is wrong."],
  ["t", "How do you prevent a join from multiplying rows?", "I state beforehand which relation I expect, mostly many to one, and test that the key on the one side is unique, for example in a check that stops the job. After the join I compare the number of rows with that before. If I only want to know whether a partner exists, I use left_semi or left_anti. If there are several versions of a row, I choose the valid one first, with a window function or by its time of validity. A dropDuplicates after the join I avoid, since it hides the cause and costs another shuffle."],
  ["t", "Why are Python UDFs slow, and what do you do instead?", "The JVM has to send the rows to a separate Python process, there the function is called per value, and the results travel back. In addition the optimiser cannot see into the function, so filters are not pushed to the source. First I look for built-in functions, F.when, regular expressions and higher-order functions for arrays. If Python is necessary I use pandas UDFs, which work on batches transferred by Arrow, or mapInPandas for models that are loaded once. Since Spark 4.2 simple UDFs also use Arrow by default, but the call per value remains."],
  ["t", "Spilling, OutOfMemoryError, exit code 137: what do they mean?", "Spilling means that the data of a task did not fit into its share of memory and was written to disk: slow but correct, and more partitions help. An OutOfMemoryError in an executor often comes from skew, a group that is too large, or an exaggerated broadcast. Exit code 137 means the container was killed from outside because the total memory was exceeded, with Python often because the processes live in the overhead, so I raise memoryOverhead or make the batches smaller. If the driver dies, somebody has collected too much."],
  ["t", "How do you choose cores and memory of the executors?", "I begin with four or five cores per executor, so that the memory is shared by few tasks and the access to the storage works well, and with about four gigabytes per core. With Python functions I plan more overhead. The number of executors follows from the desired time, and with dynamic allocation Spark adapts it. Then I look in the UI at whether memory is used, whether there is spilling and garbage collection, and adapt. I turn these values only after the query itself is reasonable, because skew or a wrong join cannot be bought away."],
  ["t", "How do small files harm, and what do you do about them?", "Each file must be listed, opened and its footer read, and it makes tasks of its own. A million files of 50 KB therefore keep the driver and the storage busy long before anything is calculated, and compression works worse. They arise when many tasks write into many partitions, or from streams. I gather by repartition on the partition column before writing, partition more coarsely, and run a regular compaction that writes files of 128 MB to 1 GB. Table formats such as Iceberg and Delta have commands for that."],
  ["t", "When do you take applyInPandas, and what must you watch out for?", "For calculations per group that are hard to express in SQL, for example fitting a small model or an interpolation per station. Each group arrives as a pandas DataFrame and may return any number of rows with a declared schema. The whole group has to fit into the memory of one Python process, and a large key becomes the bottleneck, because AQE cannot divide it. It always causes a shuffle. So I choose fine groups, reduce the columns beforehand, raise the overhead, and test the function with an ordinary small DataFrame."],
  ["t", "How do you test Spark code?", "I write transformations as functions that take and return DataFrames, without reading or writing in them. In pytest a session with local[2] and few shuffle partitions runs once for all tests; small DataFrames are made in the test, and the result is compared with assertDataFrameEqual from pyspark.testing, which ignores the order. Particularly I test null keys, double keys, empty input and types. Speed cannot be judged this way, so I run important jobs regularly with real amounts and compare running time, shuffle volume and number of rows with the last run."],
  ["c", "Salting", "Write `salt(big, small, n, hot)`. `big` is a list `(key, value)`, `small` a list `(key, info)`, `hot` a set of keys. Return `(big2, small2)` with keys `(key, salt)`. In `big2` the rows of a hot key get the salts 0, 1, …, n-1, 0, … in turn (counted for each key), all others 0. In `small2` rows of hot keys occur once for each salt, all others once with 0. A join over the new keys must give the same as before.", `def salt(big, small, n, hot):
    big2 = [((k, i % n), v) for i, (k, v) in enumerate(big)]
    small2 = [((k, 0), info) for k, info in small]
    return big2, small2`, `def join(left, right):
    return sorted((k[0] if isinstance(k, tuple) else k, v, d) for k, v in left for k2, d in right if k == k2)
big = [("C", i) for i in range(10)] + [("A", 100), ("B", 200), ("D", 300)]
small = [("A", "a"), ("B", "b"), ("C", "c"), ("C", "cc")]
b2, s2 = salt(big, small, 4, {"C"})
assert join(b2, s2) == join(big, small)
from collections import Counter
sizes = Counter(k for k, _ in b2)
assert sizes[("C", 0)] == 3 and sizes[("C", 3)] == 2 and max(sizes.values()) == 3
assert sizes[("A", 0)] == 1 and len(s2) == 2 + 2 * 4
mixed = [("A", 0), ("C", 1), ("A", 2), ("C", 3)]
assert [k for k, _ in salt(mixed, small, 2, {"C"})[0]] == [("A", 0), ("C", 0), ("A", 0), ("C", 1)], "counted per key"
assert salt([], [], 3, set()) == ([], [])`, `def salt(big, small, n, hot):
    seen, big2 = {}, []
    for key, value in big:
        s = 0
        if key in hot:
            s = seen.get(key, 0) % n
            seen[key] = seen.get(key, 0) + 1
        big2.append(((key, s), value))
    small2 = [((key, s), info) for key, info in small for s in range(n if key in hot else 1)]
    return big2, small2`],
  ["c", "The sort-merge join", "Write `merge_join(left, right)` for two lists `(key, value)`, both already **sorted by key**. It is a generator that yields `(key, left value, right value)` for all pairs with an equal key. Double keys on both sides are possible. Walk through both lists only once; you may keep only the right rows of the current key. The inputs may be iterators. A key `None` does not occur.", `def merge_join(left, right):
    for k, a in left:
        for k2, b in right:
            if k == k2:
                yield k, a, b`, `L = [("A", 1), ("A", 2), ("C", 3), ("D", 4), ("D", 5)]
R = [("A", "x"), ("A", "y"), ("B", "z"), ("D", "w"), ("E", "v")]
expected = [("A", 1, "x"), ("A", 1, "y"), ("A", 2, "x"), ("A", 2, "y"), ("D", 4, "w"), ("D", 5, "w")]
assert list(merge_join(L, R)) == expected
assert list(merge_join(iter(L), iter(R))) == expected, "iterators can be read only once"
assert list(merge_join([], R)) == [] and list(merge_join(L, [])) == []
def endless():
    i = 0
    while True: yield (i, i); i += 1
g = merge_join(endless(), endless())
assert [next(g) for _ in range(3)] == [(0, 0, 0), (1, 1, 1), (2, 2, 2)], "lazy"`, `from itertools import groupby

def merge_join(left, right):
    groups = groupby(right, key=lambda r: r[0])
    current, rows = None, []
    finished = False
    for key, a in left:
        while not finished and (current is None or current < key):
            try:
                current, group = next(groups)
                rows = [b for _, b in group]
            except StopIteration:
                finished = True
                rows = []
        if current == key:
            for b in rows:
                yield key, a, b
        elif finished:
            return`],
  ["c", "Diagnosis of a stage", "Write `diagnose(tasks)`. `tasks` is a list of dictionaries with `seconds`, `read_mb` and `spill_mb`. Return the first word that applies: `\"empty\"` without tasks; `\"skew\"` if the largest `read_mb` is more than 5 times the median **and** over 256; `\"spill\"` if any task has spilled; `\"small\"` if there are more than 1000 tasks and the median of the seconds is under 0.2; otherwise `\"ok\"`. The median is the middle element of the sorted list, with an even number the upper one.", `def diagnose(tasks):
    reads = [t["read_mb"] for t in tasks]
    if max(reads) > 5 * sum(reads) / len(reads):
        return "skew"
    return "ok"`, `def T(seconds=60, read=100, spill=0): return {"seconds": seconds, "read_mb": read, "spill_mb": spill}
assert diagnose([]) == "empty"
assert diagnose([T()] * 10) == "ok"
assert diagnose([T()] * 3 + [T(2880, 900, 50)]) == "skew", "the mean would hide it"
assert diagnose([T(read=10)] * 5 + [T(read=200)]) == "ok", "20 times the median, but small"
assert diagnose([T(read=100)] * 5 + [T(read=500, spill=1)]) == "spill", "exactly 5 times is not more"
assert diagnose([T(0.05, 1)] * 1001) == "small" and diagnose([T(0.05, 1)] * 1000) == "ok"
assert diagnose([T(read=10), T(read=300)]) == "ok", "upper median"`, `def diagnose(tasks):
    if not tasks:
        return "empty"

    def median(name):
        values = sorted(t[name] for t in tasks)
        return values[len(values) // 2]

    largest = max(t["read_mb"] for t in tasks)
    if largest > 5 * median("read_mb") and largest > 256:
        return "skew"
    if any(t["spill_mb"] > 0 for t in tasks):
        return "spill"
    if len(tasks) > 1000 and median("seconds") < 0.2:
        return "small"
    return "ok"`],
],
/* == end pyspark-tuning == */
/* == data-quality-lakehouse == */
'data-quality-lakehouse': [
  ["m", "What does Pandera check?", ["The speed of a query","Whole tables: columns, types and rules for values","Only single JSON objects","The syntax of SQL"], 1, "For single objects Pydantic is the usual tool."],
  ["m", "What does `validate(df, lazy=True)` do?", ["It checks only the first rows","It checks later, in the background","It collects all errors and reports them together","It repairs the errors"], 2, "Without it the first error ends the check."],
  ["m", "3 of 24,000 rows have no station. What is usually sensible?", ["Put them aside with the reason and go on","Stop the whole night","Delete them silently","Enter any station"], 0, "With a limit: too many bad rows stop the load after all."],
  ["m", "Which error is hardly found by rules for single values?", ["A negative duration","A missing column","A text instead of a number","All values are shifted a little, for example another unit within the allowed range"], 3, "For that you compare the mean, the share of null and the number of rows with earlier days."],
  ["m", "Why does a quarantine need a limit?", ["Because storage is expensive","Otherwise a completely broken load would be sorted out quietly, and the job would be green","Because Parquet allows only 1 % errors","So that it stays sorted"], 1, "Above the limit the job stops and reports."],
  ["m", "What stands in a data contract?", ["The price of the data","The code of the pipeline","Fields with type and meaning, freshness, the owner and the rules for changes","The passwords of the source"], 2, "It lies in Git and is checked by a machine."],
  ["m", "Where should a contract be checked first of all?", ["In the pull request of the producer","In the dashboard","At the consumer at two in the morning","Once a year in a meeting"], 0, "There the breaking change can still be prevented."],
  ["m", "Which change of a schema is harmless for consumers?", ["Renaming a column","Changing int to text","Removing a column","A new optional column"], 3, "All others break somebody and need a new version with a time of transition."],
  ["m", "What is missing in a folder full of Parquet files compared with a table?", ["Columns with types","Transactions: readers can see half-finished writes","Compression","The possibility to read it with Python"], 1, "The table format adds a list of the valid files."],
  ["m", "How does a table format make a write visible?", ["It renames all files","It locks the readers out","It writes new files and a new list, then moves one pointer","It copies the whole table"], 2, "This last step is atomic: all or nothing."],
  ["m", "A job breaks off before the commit. What do readers see?", ["The old version, unchanged","An empty table","Half of the new data","An error"], 0, "The new files are orphans that no list names. Tidying up removes them later."],
  ["m", "Two jobs write at the same time and touch different files. What happens to the later one?", ["It overwrites the first","Its data gets lost","It waits for a lock until morning","It sees the new version, puts its change on top of it, and commits again"], 3, "That is optimistic locking. Only with the same files is there a conflict."],
  ["m", "How do you go back to yesterday’s state?", ["By copying all the files back","By setting the pointer to the old list, with RESTORE or rollback_to_snapshot","By a new load from the source","Not at all"], 1, "The old files still exist, so it takes seconds."],
  ["m", "Why is time travel not a backup?", ["It works only with small tables","It is too slow","Old versions are cleaned up, and whoever deletes the folder deletes them too","It forgets the schema"], 2, "For a backup you need a copy in another place."],
  ["m", "What does copy-on-write mean for a single changed row?", ["The whole file that contains it is written anew","Only the row is changed in the file","A note is placed beside the file","The table is locked"], 0, "Reading stays fast, small changes are expensive."],
  ["m", "What is a deletion vector?", ["An index for searching","A list of deleted tables","A command for VACUUM","A small bitmap beside a data file that says which rows no longer count"], 3, "Deleting becomes quick, and reading must look at both."],
  ["m", "Why can Iceberg rename a column without rewriting files?", ["Because Parquet has no names","Because each column has a number, and the name is only a label","Because it creates a view","It cannot"], 1, "The old files are read by the number."],
  ["m", "What is hidden partitioning?", ["Partitions that nobody may read","Encrypted folders","The table derives the partition from a column, and a filter on this column finds the files by itself","Partitions in random order"], 2, "With day(started_at) nobody needs a column of their own for the day."],
  ["m", "A stream writes every minute. What does the table need regularly?", ["Compaction of the small files and expiry of old snapshots","A new name","More columns","A daily full load"], 0, "Otherwise reading gets slower and slower."],
  ["m", "A customer’s data has to be deleted by law. `DELETE` has run. What else is needed?", ["Nothing","Renaming the table","A new contract","Let the old snapshots expire, so that the old files are really removed"], 3, "Until then the row is still readable by time travel."],
  ["o", `rules = {"min": lambda v: v > 0, "max": lambda v: v <= 1440}
values = [12, -4, 9000, 0, 1440]
errors = [(name, v) for name, ok in rules.items() for v in values if not ok(v)]
print(len(errors), errors[0], errors[-1])`, ["2 ('min', -4) ('max', 9000)","3 ('min', -4) ('max', 9000)","3 ('min', 0) ('max', 1440)","4 ('min', -4) ('max', 1440)"], 1, "-4 and 0 break the first rule, 9000 the second. All are collected."],
  ["o", `rows = [5, 7, None, 9, None, 6, 8, 7, 5, 6]
bad = [r for r in rows if r is None]
share = len(bad) / len(rows)
print(f"{share:.0%}", "stop" if share > .01 else "go on")`, ["20% stop","2% stop","20% go on","0% go on"], 0, "Two of ten rows are bad, far above one percent."],
  ["o", `from statistics import mean
usual = 12
for name, day in {"normal": [10, 14, 13], "seconds": [600, 840, 780], "short": [1, 2, 3]}.items():
    print(name, usual / 3 < mean(day) < usual * 3, end="; ")`, ["normal True; seconds True; short True;","normal True; seconds False; short True;","normal False; seconds False; short False;","normal True; seconds False; short False;"], 3, "740 is far above 36, and 2 is below 4. Each value for itself would have been allowed."],
  ["o", `old = {"id": "int", "minutes": "float"}
new = {"id": "str", "minutes": "float", "weather": "str"}
print([f for f in old if f not in new], [f for f in old if f in new and old[f] != new[f]], [f for f in new if f not in old])`, ["['id'] [] ['weather']","[] [] ['weather']","[] ['id'] ['weather']","['weather'] ['id'] []"], 2, "Nothing was removed, the type of id has changed (breaking), and weather is new (harmless if optional)."],
  ["o", `log = [[], ["a"], ["a", "b"]]
log.append([f for f in log[-1] if f != "a"] + ["c"])
log.append(list(log[2]))
print(len(log) - 1, log[-1], log[3])`, ["4 ['a', 'b'] ['b', 'c']","2 ['a', 'b'] ['b', 'c']","4 ['b', 'c'] ['a', 'b']","3 ['a', 'b'] ['b', 'c']"], 0, "Going back is a new version 4 with the old list. The wrong version 3 stays readable."],
  ["o", `import os, tempfile
with tempfile.TemporaryDirectory() as d:
    won = []
    for job in "AB":
        try:
            with open(os.path.join(d, "8.json"), "x") as f: f.write(job)
            won.append(job)
        except FileExistsError:
            won.append(job + " too late")
    print(won, open(os.path.join(d, "8.json")).read())`, ["['A', 'B'] B","['A', 'B'] AB","['A too late', 'B'] B","['A', 'B too late'] A"], 3, "The mode \"x\" creates a file only if it does not exist. So exactly one of them can write version 8."],
  ["o", `files = {"a": [1, 2, 3], "b": [4, 5]}
deleted = {"a": {1}}                    # positions
rows = [v for name, vals in files.items() for i, v in enumerate(vals) if i not in deleted.get(name, set())]
print(rows, sum(map(len, files.values())))`, ["[2, 3, 4, 5] 5","[1, 3, 4, 5] 5","[1, 3, 4, 5] 4","[1, 2, 3, 4, 5] 5"], 1, "The deletion vector hides position 1, the value 2. In the file it is still there."],
  ["o", `schema = {1: "ride_id", 4: "minutes"}
old_file = {1: 7, 4: 12}
schema[4] = "duration"
schema[5] = "minutes"
print({name: old_file.get(number) for number, name in schema.items()})`, ["{'ride_id': 7, 'duration': None, 'minutes': 12}","{'ride_id': 7, 'minutes': 12}","{'ride_id': 7, 'duration': 12, 'minutes': None}","{'ride_id': 7, 'duration': 12, 'minutes': 12}"], 2, "The old file is read by the number. The new column with the old name gets none of the old values."],
  ["o", `log = {6: {"a", "b"}, 7: {"a", "c"}, 8: {"c", "d"}}
on_disk = {"a", "b", "c", "d", "x"}
keep = [7, 8]
needed = set().union(*(log[v] for v in keep))
print(sorted(on_disk - needed))`, ["['b', 'x']","['a', 'b', 'x']","['x']","['b']"], 0, "b belongs only to the expired version 6, x is an orphan. a is still needed by version 7."],
  ["o", `target = {1: "a", 2: "b"}
source = {2: "B", 3: "C"}
updated = [k for k in source if k in target]
inserted = [k for k in source if k not in target]
target |= source
print(updated, inserted, target)`, ["[2] [3] {2: 'B', 3: 'C'}","[3] [2] {1: 'a', 2: 'B', 3: 'C'}","[2, 3] [] {1: 'a', 2: 'B', 3: 'C'}","[2] [3] {1: 'a', 2: 'B', 3: 'C'}"], 3, "That is a MERGE: known keys are updated, new ones inserted, the rest stays."],
  ["o", `writes = 7 * 24 * 60
nightly = 7
print(writes, writes // nightly, writes * 2 // 1024)`, ["1440 205 2","10080 1440 19","10080 1440 20160","168 24 0"], 1, "One write per minute for a week: 10,080 files, 1,440 per night to join, with 2 MB each altogether about 19 GB."],
  ["o", `branches = {"main": 7}
branches["audit"] = 8
def checks(ok):
    if ok: branches["main"] = branches["audit"]
    return branches["main"]
print(checks(False), checks(True), branches)`, ["8 8 {'main': 8, 'audit': 8}","7 7 {'main': 7, 'audit': 8}","7 8 {'main': 8, 'audit': 8}","7 8 {'main': 8}"], 2, "As long as the checks fail, main points to the old version. Publishing means moving the pointer."],
  ["t", "How do you make sure that a pipeline delivers right data and not only green tasks?", "I check at three places. At the entrance the schema and the values, with all errors collected, and per rule decided whether to stop, quarantine or warn. Before publishing I compare the whole with experience: number of rows, mean, share of null, uniqueness of keys, agreement of sums with the source. From outside I watch freshness. The new data is first written invisibly, for example to a branch, and only made visible after the checks. Errors I report with examples and the owner, and each incident that slipped through becomes a new rule."],
  ["t", "What is a data contract, and how do you introduce it?", "It is a machine-readable agreement between producer and consumer: fields, types, units and meaning, quality, freshness, contact person, and how breaking changes are announced. I begin with the one source that has caused the most trouble, write down with the team what is true today, and put the file into the repository of the producer. In its CI a check compares the schema with the contract and refuses breaking changes. At runtime the consumer checks the same rules. Breaking changes get a new version with a time in which both exist. Without a check in CI it stays a document."],
  ["t", "Explain how Iceberg or Delta make transactions out of files.", "Data files are never changed. Each write creates new files and new metadata that lists which files belong to the table: a snapshot. Then a single atomic step makes it the current one, by a conditional exchange of the pointer in the catalogue, or in Delta by creating the next numbered log file. Readers use the snapshot with which they began. If a job breaks off, no list names its files. If two write at once, one wins, and the other checks whether the changes touch each other and either commits on top or fails with a conflict."],
  ["t", "What is time travel good for, and where are its limits?", "I can query an earlier version by number or time, compare it with today’s, reproduce a report or the training of a model, and after a faulty load go back within seconds, because only the pointer is moved. Limits: old versions cost storage and are removed by expiry or VACUUM, by default after a few days, so it is neither an archive nor a backup. It covers a single table; several tables have to be taken back together. And it does not bring back what was already read and passed on by others."],
  ["t", "Compare copy-on-write and merge-on-read.", "With copy-on-write each file with an affected row is written anew. Reading needs no extra work, but changing few rows in large files is expensive. With merge-on-read the change is stored beside it, as deletion vectors or delete files plus new rows. Writing is fast, but every reader must put both together, and reading gets slower the more accumulates. I take copy-on-write for large nightly loads and tables that are read a lot, merge-on-read for frequent small changes from streams or change data capture, combined with regular compaction."],
  ["t", "Which maintenance does a lakehouse table need?", "Compaction joins small files to some hundred megabytes, if useful sorted by frequently filtered columns. Expiry removes old snapshots and the files only they needed, after a period that is longer than the longest query and the desired time for going back. Orphaned files of broken jobs are removed with a safety margin so as not to hit running writes. With merge-on-read, deletion vectors are worked in. With Iceberg the metadata files are tidied up as well. These tasks are started by the orchestrator, or by a managed service, and I watch the number and size of the files."],
  ["t", "How do you change the schema of a table without breaking consumers?", "I add new optional columns first; existing queries do not notice. For a rename I keep the old and the new column for a time, or a view with the old name, announce the date, and look at who still reads the old one. Technically Iceberg renames without rewriting, since columns are identified by numbers, but the queries of the consumers break all the same. Widening a type, for example int to long, is allowed, narrowing is not. Automatic extension of the schema I switch on only deliberately, since otherwise typing errors become columns."],
  ["t", "Iceberg or Delta Lake: how do you decide?", "Both offer transactions, snapshots, merges, schema changes and deletion vectors. I look at the surroundings. If the company works mainly with Databricks, Delta is the natural choice. If different engines are to read and write the same table, such as Spark, Trino, Snowflake and DuckDB, Iceberg has the widest support. I check whether all engines handle the needed version of the format, because an upgrade often cannot be undone. The choice of the catalogue matters more, as it manages the pointer and the rights. There are bridges such as UniForm, so the decision is no longer final."],
  ["t", "What do you do when wrong data has already been published?", "First I limit the damage: I set the table back to the last good version, or mark the affected days as invalid, and inform the users with time range and extent. Then I find out by lineage which tables, reports and models were made from it. I repair the cause, load the affected partitions again from the raw data and calculate everything behind them anew, with the checks before publishing. Afterwards we write down, without assigning blame, why no check caught it, and add the rule or the clause in the contract. The old version I keep as evidence for a while."],
  ["t", "Do you need Spark for a lakehouse?", "No. The table format is a description of files and metadata. For small and middle-sized tables I use pyiceberg or deltalake in Python with Arrow, or Polars and DuckDB, which read these formats and partly write them. That saves a cluster. For merges into terabytes, large compactions or many simultaneous writers, Spark or another distributed engine is sensible. The advantage of an open format is precisely that I can start small and later put a larger engine on the same table. I check which features the chosen library supports, for example deletion vectors or a certain version of the format."],
  ["c", "Check a table", "Write `validate(rows, schema)`. `schema` is `{column: (type, required, rule)}`; `rule` is a function or `None`. Return `(good, errors)`: `good` are the rows without an error, `errors` is a list `(row number, column, reason)` with **all** errors in the order of rows and columns of the schema. Reasons: `\"missing\"` (column absent or `None` although required), `\"type\"`, `\"rule\"`. An optional value that is `None` or absent is fine. After a wrong type the rule is not called. `bool` does not count as `int`.", `def validate(rows, schema):
    for i, row in enumerate(rows):
        for column, (type_, required, rule) in schema.items():
            if not isinstance(row[column], type_):
                raise ValueError(f"{i} {column}")
    return rows, []`, `schema = {"id": (int, True, None), "minutes": (float, True, lambda v: 0 < v <= 1440), "note": (str, False, lambda s: len(s) < 5)}
rows = [{"id": 1, "minutes": 5.0}, {"id": None, "minutes": -1.0, "note": "ok"}, {"id": "x", "minutes": "y", "note": "too long"},
        {"minutes": 7.0, "note": None}, {"id": True, "minutes": 1440.0}]
good, errors = validate(rows, schema)
assert good == [rows[0]]
assert errors == [(1, "id", "missing"), (1, "minutes", "rule"), (2, "id", "type"), (2, "minutes", "type"), (2, "note", "rule"),
                  (3, "id", "missing"), (4, "id", "type")], errors
assert validate([], schema) == ([], [])`, `def validate(rows, schema):
    good, errors = [], []
    for i, row in enumerate(rows):
        found = []
        for column, (type_, required, rule) in schema.items():
            value = row.get(column)
            if value is None:
                if required:
                    found.append((i, column, "missing"))
            elif not isinstance(value, type_) or (isinstance(value, bool) and type_ is not bool):
                found.append((i, column, "type"))
            elif rule and not rule(value):
                found.append((i, column, "rule"))
        errors += found
        if not found:
            good.append(row)
    return good, errors`],
  ["c", "A table with snapshots", "Write the class `Table()` in memory. `append(rows)` and `overwrite(rows)` create a new version and return its number; version 0 is empty. `read(version=None)` returns the rows of a version as a new list (`KeyError` if it does not exist or has expired). `restore(version)` creates a **new** version with the content of the old one. `expire(keep)` keeps only the newest `keep` versions. `files()` returns how many different data files are still stored; a file is what one call of `append` or `overwrite` has written, and `restore` writes none.", `class Table:
    def __init__(self):
        self.rows = []
    def append(self, rows):
        self.rows += rows; return 1
    def overwrite(self, rows):
        self.rows = rows; return 1
    def read(self, version=None): return self.rows
    def restore(self, version): return 1
    def expire(self, keep): pass
    def files(self): return 1`, `t = Table()
assert t.read() == [] and t.read(0) == [] and t.files() == 0
assert t.append([1, 2]) == 1 and t.append([3]) == 2 and t.overwrite([720]) == 3
assert t.read() == [720] and t.read(2) == [1, 2, 3] and t.files() == 3
assert t.restore(2) == 4 and t.read() == [1, 2, 3] and t.read(3) == [720] and t.files() == 3
t.read().append(99)
assert t.read() == [1, 2, 3], "nobody may change the table from outside"
t.expire(1)
assert t.read() == [1, 2, 3] and t.files() == 2, "720 is gone, the others are still needed"
for v in (0, 2, 3, 77):
    try: t.read(v)
    except KeyError: pass
    else: assert False, v
assert t.append([4]) == 5 and t.read(4) == [1, 2, 3] and t.read() == [1, 2, 3, 4]`, `class Table:
    def __init__(self):
        self.data, self.log, self.version, self.next_file = {}, {0: []}, 0, 0

    def _commit(self, files):
        self.version += 1
        self.log[self.version] = files
        return self.version

    def _write(self, rows):
        self.next_file += 1
        self.data[self.next_file] = list(rows)
        return self.next_file

    def append(self, rows):
        return self._commit(self.log[self.version] + [self._write(rows)])

    def overwrite(self, rows):
        return self._commit([self._write(rows)])

    def read(self, version=None):
        files = self.log[self.version if version is None else version]
        return [r for f in files for r in self.data[f]]

    def restore(self, version):
        return self._commit(list(self.log[version]))

    def expire(self, keep):
        for v in sorted(self.log)[:-keep]:
            del self.log[v]
        needed = {f for files in self.log.values() for f in files}
        self.data = {f: rows for f, rows in self.data.items() if f in needed}

    def files(self):
        return len(self.data)`],
  ["c", "Is the change compatible?", "Write `breaking(old, new)`. A schema is `{field: {\"type\": str, \"required\": bool}}`. Return a sorted list of messages for consumers that would break: `\"x removed\"`, `\"x: int -> str\"` for a changed type, `\"x became optional\"`. Widening `int -> long`, `int -> double`, `float -> double` is allowed. New fields and optional fields that become required are harmless. A field with a wrong type that also became optional gives both messages.", `def breaking(old, new):
    return [f"{f} removed" for f in old if f not in new] + [f"{f} is new" for f in new if f not in old]`, `F = lambda t, r=True: {"type": t, "required": r}
old = {"id": F("int"), "minutes": F("float"), "note": F("str", False)}
assert breaking(old, old) == []
assert breaking(old, old | {"weather": F("str")}) == []
assert breaking(old, old | {"id": F("long"), "minutes": F("double"), "note": F("str")}) == []
assert breaking(old, {"id": F("str", False), "note": F("str", False)}) == ["id became optional", "id: int -> str", "minutes removed"]
assert breaking({"a": F("long")}, {"a": F("int")}) == ["a: long -> int"], "narrowing breaks"
assert breaking({}, old) == []`, `WIDER = {("int", "long"), ("int", "double"), ("float", "double")}

def breaking(old, new):
    out = []
    for field, before in old.items():
        if field not in new:
            out.append(f"{field} removed")
            continue
        after = new[field]
        if before["type"] != after["type"] and (before["type"], after["type"]) not in WIDER:
            out.append(f"{field}: {before['type']} -> {after['type']}")
        if before["required"] and not after["required"]:
            out.append(f"{field} became optional")
    return sorted(out)`],
],
/* == end data-quality-lakehouse == */
};
