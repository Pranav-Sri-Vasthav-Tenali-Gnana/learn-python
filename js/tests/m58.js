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
};
