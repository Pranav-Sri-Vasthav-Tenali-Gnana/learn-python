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
};
