import { lesson } from '../mk.js';

export default {
/* == polars-lazy == */
'polars-lazy': lesson({
  min: 34,
  learn: ["Say what an expression is and in which contexts it runs","Read a lazy plan and name what the optimiser changes","Explain why a streaming engine needs little memory","Translate typical pandas code: masks, transform, apply","Name the traps: order, null and NaN, Python functions","Decide between pandas and Polars for a real project"],
  met: ["Input", "Operation", "Result"],
  boxes: [["file","The file","doc","40 million rides"],["expr","The expression","code","what to calculate"],["plan","The plan","graph","what is really done"],["engine","The engine","bolt","all cores, in batches"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "40 million rides", h: "Why does a simple mean need 20 GB?", 
      p: ["A city rents out bicycles. Every ride is one row: start, end, station, minutes, price, weather and six more columns, 40 million rows a year. The question is short: “How long are the rides over 30 minutes, for each station?” In pandas you write `read_parquet`, a mask and a `groupby`. The laptop reads all twelve columns, copies the filtered rows, and somewhere on the way the memory is full. And while it works, one core is busy and seven do nothing.",
          "**Polars** is a DataFrame library written in Rust. It answers the same question with a different idea: you do not say step by step what to do, you *describe* the result. Polars looks at the whole description first, leaves out what nobody needs, and then calculates on all cores at once. This lesson shows the three parts of it: expressions, the lazy plan, and the streaming engine. At the end you know when it is worth the change and when pandas is good enough."],
      c: ["key","pandas carries out each line at once. Polars can look at the whole question first."], on: ["file"], o: {"mem":{"l":"40 million rides","c":["12 columns, 40 million rows","the question needs 2 columns and the long rides","everything else is read in vain"],"hl":[2]}},
      f: [["file","mem","good","the question needs 2 columns and the long rides"]], note: "mean minutes per station, only rides over 30 minutes", m: ["12 columns, 40 million rows","the question needs 2 columns and the long rides","everything else is read in vain"] },
    { tag: "CONCEPT", n: "An expression", h: "What is pl.col(\"minutes\") > 30?", 
      p: ["In pandas `rides[\"minutes\"] > 30` is a result: a column of 40 million True and False values, ready in memory. In Polars `pl.col(\"minutes\") > 30` is an **expression**, a recipe. It holds no data and does not even know a table. You can store it in a variable, pass it to a function, and combine it: `pl.col(\"price\") / pl.col(\"minutes\")` is again a recipe. Only when you hand it to a table is something calculated.",
          "This is the same trick as with SQLAlchemy: the operators are overloaded, and they build a small tree instead of a number. That is why you write `&` and `|` with brackets and not `and` and `or`, which would demand a yes or no at once. The advantage comes later: a tree can be read. Polars sees which columns occur in it, finds out that two expressions share a part, and calculates that part only once. A ready column of True and False tells nothing about where it came from."],
      c: ["key","An expression describes a calculation. It has no data until a table runs it."], on: ["expr"], o: {"mem":{"l":"An expression","c":["pl.col(\"minutes\") > 30","builds a tree, reads nothing","a recipe: greater than (minutes, 30)"],"hl":[2]}},
      f: [["expr","mem","good","builds a tree, reads nothing"]], note: "long = pl.col(\"minutes\") > 30     # no table, no data", m: ["pl.col(\"minutes\") > 30","builds a tree, reads nothing","a recipe: greater than (minutes, 30)"] },
    { tag: "CONCEPT", n: "Four contexts", h: "Where do you put the recipe?", 
      p: ["There are only four places. `select(…)` gives a new table with exactly these columns. `with_columns(…)` keeps all the columns and adds or replaces some. `filter(…)` keeps the rows for which the expression is true. `group_by(…).agg(…)` calculates one value for each group. Inside, it is always the same language, so what you learn for one place works in the other three. A chain of them reads from top to bottom like a recipe.",
          "All the expressions of one call run **side by side** on several cores. So they cannot see each other’s results: a column that you create in `with_columns` exists only in the *next* call. Beginners stumble over this once. There is also no index. A row has no name, only its values, and `reset_index()`, the alignment by labels and the `SettingWithCopyWarning` do not exist. Whoever wants a row number asks for one with `with_row_index()`."],
      c: ["key","select, with_columns, filter, group_by().agg(). One language in all four, and no index."], on: ["expr"], o: {"mem":{"l":"Four contexts","c":["with_columns(a=…, b=uses a)","both run at the same time","error: a does not exist yet, use a second call"],"hl":[2]}},
      f: [["expr","mem","good","both run at the same time"]], note: "df.group_by(\"station\").agg(pl.col(\"minutes\").mean())", m: ["with_columns(a=…, b=uses a)","both run at the same time","error: a does not exist yet, use a second call"],
      table: [["You want","pandas","Polars"],["filter rows","df[df.minutes > 30]","df.filter(pl.col(\"minutes\") > 30)"],["a new column","df.assign(per_min=df.price / df.minutes)","df.with_columns(per_min=pl.col(\"price\") / pl.col(\"minutes\"))"],["value of the group in each row","groupby(…).transform(\"mean\")","pl.col(\"minutes\").mean().over(\"station\")"]] },
    { tag: "THEORY", n: "Lazy", h: "What happens between writing and running?", 
      p: ["`pl.read_parquet` reads now and gives a `DataFrame`. `pl.scan_parquet` reads only the description of the file and gives a **LazyFrame**. Everything you call on it adds a step to a plan. Nothing is calculated until `collect()`. You know the idea from generators: the pipeline is built first and runs when somebody asks for the result. The difference is that Polars does not run your steps as written. It has an **optimiser** in between.",
          "The plan also knows the names and types of all columns after each step. So a typing error in a column name is found by `collect_schema()` or at the start of `collect()`, before 40 million rows have been read, and not after ten minutes in the last line. That is why the documentation advises: work lazily by default, and use the eager `DataFrame` for looking around in a notebook. Even there each eager call is internally a small lazy plan that is collected at once."],
      c: ["key","scan → describe → collect. In between, the optimiser rewrites your steps."], on: ["plan"], o: {"mem":{"l":"Lazy","c":["a typing error in the last of ten steps","collect_schema() walks through the types only","ColumnNotFoundError before any data is read"],"hl":[2]}},
      f: [["plan","mem","good","collect_schema() walks through the types only"]], note: "lf = pl.scan_parquet(\"rides/*.parquet\")     # reads no rows", m: ["a typing error in the last of ten steps","collect_schema() walks through the types only","ColumnNotFoundError before any data is read"] },
    { tag: "THEORY", n: "Pushdown", h: "What does the optimiser change?", 
      p: ["Two changes bring the most. **Projection pushdown**: the optimiser walks backwards from the result and collects the columns that are used. Of twelve, two remain, and only those are read. **Predicate pushdown**: a filter moves as far towards the file as possible. If the filter stands at the end of your chain but uses only columns of the file, it runs while reading, and the rows that fall out never reach the memory. Parquet helps with it, as the next lesson shows.",
          "Then there is a list of smaller ones: a part used twice is calculated once, `head(10)` stops reading after ten rows, constants are calculated in advance. You see the result with `lf.explain()`: the plan as text, read from bottom to top, the file at the bottom with the columns and the filter it was given. When a query is slow, look there first. If the filter does not stand at the scan, something is in the way, mostly a Python function that the optimiser cannot look into."],
      c: ["key","Read only the needed columns and rows. `explain()` shows whether it worked."], on: ["plan"], o: {"mem":{"l":"Pushdown","c":["filter written last, 12 columns in the file","moved to the scan, 2 columns wanted","a sixth of the columns, and only the long rides"],"hl":[2]}},
      f: [["plan","mem","good","moved to the scan, 2 columns wanted"]], note: "print(lf.explain())     # bottom line: the file, its columns, its filter", m: ["filter written last, 12 columns in the file","moved to the scan, 2 columns wanted","a sixth of the columns, and only the long rides"] },
    { tag: "CONCEPT", n: "In batches", h: "How does 60 GB fit into 16 GB?", 
      p: ["The **streaming engine** does not load a column as a whole. It takes a batch of rows, sends it through all the steps, and takes the next one. A filter needs to remember nothing. A mean for each station remembers one sum and one count per station: 300 stations, 600 numbers, no matter how many rides there are. Several batches run at the same time on several cores, and at the end their partial results are added up. So it needs less memory and is often faster too.",
          "Some steps must see everything before they can give the first row: a sort, a join with a large table, a median, a group-by with a new group in almost every row. For these the engine can write parts to the disk. And do not fetch a giant result into memory: `lf.sink_parquet(\"long.parquet\")` writes it batch by batch, and `collect()` is not needed at all. The aim is that the *result* must fit into memory, not the input."],
      c: ["key","Batch by batch, with partial results. Sort, large joins and medians need the most memory."], on: ["engine"], o: {"mem":{"l":"In batches","c":["mean per station over 40 million rows","keep sum and count per station","600 numbers in memory"],"hl":[2]}},
      f: [["engine","mem","good","keep sum and count per station"]], note: "lf.sink_parquet(\"long.parquet\")     # never whole in memory", m: ["mean per station over 40 million rows","keep sum and count per station","600 numbers in memory"] },
    { tag: "VERSION", n: "Polars 2.0", h: "What changed in October 2026?", v: "Polars 2.0", 
      p: ["In version 1 `collect()` used the engine that keeps everything in memory, and you had to ask for the other one with `collect(engine=\"streaming\")`. Since **2.0** the streaming engine is the default for lazy queries, and it may write to the disk when memory gets tight. For most programs this means: less memory, same code. But one thing can change silently. With several batches at once, whichever is finished first comes first. So `group_by`, `join` and `unpivot` promise **no order of the rows**.",
          "In version 1 a join mostly kept the order of the left table, and many programs relied on it without knowing. After the update a test fails, or worse, `head(10)` shows ten other rows. If you need an order, say so: `sort(…)` at the end, or `maintain_order=True` for the step, which costs some speed. In tests compare sorted tables, or use `assert_frame_equal(a, b, check_row_order=False)`. This is not a whim of Polars: SQL has never promised an order without `ORDER BY` either."],
      c: ["warn","Since 2.0 lazy queries stream by default. Without `sort` or `maintain_order=True` the order of rows is open."], on: ["engine"], o: {"mem":{"l":"Polars 2.0","c":["group_by without sort, run twice","batches finish in a different order","same rows, different order"],"hl":[2]}},
      f: [["engine","mem","good","batches finish in a different order"]], note: "lf.group_by(\"station\").agg(pl.len()).sort(\"station\").collect()", m: ["group_by without sort, run twice","batches finish in a different order","same rows, different order"] },
    { tag: "CONCEPT", n: "Windows", h: "How does each ride get the mean of its station?", 
      p: ["“Which rides are twice as long as usual at their station?” For this each ride needs the mean of its group next to it, and no row must disappear. In pandas that is `groupby(\"station\")[\"minutes\"].transform(\"mean\")`. In Polars any expression becomes such a window by `.over(\"station\")`: `pl.col(\"minutes\").mean().over(\"station\")`. In SQL it is `avg(minutes) OVER (PARTITION BY station)`, and the word is no accident.",
          "Because it is an expression, it may stand directly in the filter: `lf.filter(pl.col(\"minutes\") > 2 * pl.col(\"minutes\").mean().over(\"station\"))`. No help column, no merge, no intermediate table. Rankings work the same way, `pl.col(\"minutes\").rank(\"dense\", descending=True).over(\"station\")`, and so does the previous ride with `shift(1)`. With `shift` the order matters, so give it: `over(\"bike\", order_by=\"start\")`. A filter on a window, however, cannot be moved to the file: to know the mean you must have read all the rides of the station."],
      c: ["key","`.over(key)` = transform in pandas = PARTITION BY in SQL. The rows stay."], on: ["expr"], o: {"mem":{"l":"Windows","c":["rides of station A: 10, 20, 60","mean().over(\"station\")","30, 30, 30 beside them; 60 is not over 60"],"hl":[2]}},
      f: [["expr","mem","good","mean().over(\"station\")"]], note: "pl.col(\"minutes\").mean().over(\"station\")", m: ["rides of station A: 10, 20, 60","mean().over(\"station\")","30, 30, 30 beside them; 60 is not over 60"] },
    { tag: "PROBLEM", n: "Python inside", h: "Why is one line a hundred times slower?", 
      p: ["You know it from pandas: `apply` with a lambda is slow. In Polars it is called `map_elements`, and the loss is larger, because the rest is so fast. For every value the engine has to leave Rust, make a Python object, call your function and check what comes back. The GIL lets only one thread do that, so seven cores wait. And the optimiser sees a black box: it does not know which values matter, so it cannot push a filter through it.",
          "First look for the expression. `when(…).then(…).otherwise(…)` replaces if and else, `.str` holds splitting, regular expressions and trimming, `.dt` the parts of dates, `.replace_strict({…})` a dictionary. `pl.concat_str`, `pl.struct` and `.list.eval` solve most of the rest. If there is really no way, use `map_batches`, which gets a whole column and can hand it to NumPy, or write a plugin in Rust. Polars itself helps: for simple lambdas it prints a warning that contains the matching expression."],
      c: ["warn","`map_elements` leaves Rust for each value, uses one core and blocks the optimiser. Look for an expression first."], bad: ["engine"], o: {"mem":{"l":"Python inside","c":["map_elements(lambda m: \"long\" if m > 30 else \"short\")","40 million calls of Python","pl.when(pl.col(\"minutes\") > 30).then(pl.lit(\"long\")).otherwise(pl.lit(\"short\"))"],"hl":[2]}},
      f: [["engine","mem","bad","40 million calls of Python"]], note: "pl.when(cond).then(a).otherwise(b)", m: ["map_elements(lambda m: \"long\" if m > 30 else \"short\")","40 million calls of Python","pl.when(pl.col(\"minutes\") > 30).then(pl.lit(\"long\")).otherwise(pl.lit(\"short\"))"] },
    { tag: "PROBLEM", n: "Null, NaN, types", h: "Why does my sum differ from pandas?", 
      p: ["Polars keeps two things apart that pandas has long mixed. **null** means “no value is known”, in every type, also in whole numbers and texts. **NaN** is a value of a floating-point column, the result of `0.0 / 0.0`. `sum()` and `mean()` skip null, but a single NaN makes the mean NaN. `fill_null(0)` does not touch NaN, for that there is `fill_nan`. In classic pandas both are the same, and a column of whole numbers with a gap silently turns into decimals.",
          "Types are strict too. `pl.col(\"minutes\") > \"30\"` is an error and not a column of False, and two tables with `Int64` and `String` as the key do not join. A comparison with null gives null, and `filter` keeps only True, so rows with an unknown value fall out both for `x > 30` and for `x <= 30`. That is the logic of SQL. It is unfamiliar for a day, and then it saves you from the silent errors that otherwise stand in a report for months."],
      c: ["warn","null = unknown and is skipped. NaN = a number that spoils a mean. A filter drops null rows on both sides."], bad: ["expr"], o: {"mem":{"l":"Null, NaN, types","c":["minutes: 10, null, 50","filter(> 30), then filter(<= 30)","1 row and 1 row: the unknown one is in neither"],"hl":[2]}},
      f: [["expr","mem","bad","filter(> 30), then filter(<= 30)"]], note: "pl.col(\"minutes\").is_null().sum()     # count the gaps first", m: ["minutes: 10, null, 50","filter(> 30), then filter(<= 30)","1 row and 1 row: the unknown one is in neither"] },
    { tag: "TRADE-OFF", n: "pandas or Polars?", h: "Do you have to change now?", 
      p: ["No. With 100,000 rows both are done before you have let go of the key. pandas has the libraries: statsmodels, GeoPandas, many plotting packages, thousands of answers and colleagues who know it. pandas 3 has also learned: a real text type, copy-on-write, and `pd.col(\"minutes\")` as a first expression. If a program works and is fast enough, a rewrite brings only new bugs. Change where it hurts: when the memory is full, the night run takes hours, or the pipeline is new anyway.",
          "It need not be all or nothing. Both understand Arrow, so `pl.from_pandas(df)` and `df.to_pandas()` cost little, and a heavy step in the middle can be Polars while the rest stays. Library authors use **Narwhals**, a thin layer that accepts both; Plotly and Altair do it that way. If your team thinks in SQL, **DuckDB** is the other strong candidate: the same ideas, columns, pushdown, spilling, but with SQL in front. And when one machine is no longer enough, there is Spark, in the next module."],
      c: ["key","Small and working: stay. Large, slow or new: Polars, step by step."], on: ["plan"], o: {"mem":{"l":"pandas or Polars?","c":["night run: read, join, group, 3 h in pandas","only the join and the group in Polars","the report code after it stays unchanged"],"hl":[2]}},
      f: [["plan","mem","good","only the join and the group in Polars"]], note: "out = heavy_step(pl.from_pandas(df)).to_pandas()", m: ["night run: read, join, group, 3 h in pandas","only the join and the group in Polars","the report code after it stays unchanged"] },
    { tag: "INTERVIEW", n: "Why is it faster?", h: "What do you answer in two minutes?", 
      p: ["“Rust” is only part of the answer. Give four reasons. One: **columns**. Only the needed ones are read, and the values of one column lie side by side, so the processor calculates several with one instruction. Two: **parallel**. The work runs in Rust threads without the GIL, over columns, groups and batches. Three: **the optimiser** leaves work out, and work that is not done is the fastest. Four: **batches** fit into the cache of the processor and need little memory.",
          "Then show that you know the limits. For small tables the difference does not matter. With Python functions inside, the advantage is gone. And one machine stays one machine. A good example from practice: a pandas job reads a CSV of 8 GB, filters, and groups. Turning it into Parquet once and using `scan_parquet` mostly brings more than any trick in the code, because afterwards the file itself can be skipped in parts. Measure before and after, with the same result compared row by row."],
      c: ["key","Columns, threads without the GIL, less work through the optimiser, batches. And know the limits."], on: ["engine"], o: {"mem":{"l":"Why is it faster?","c":["“Polars is faster because of Rust.”","better: it reads less, uses all cores and optimises","four reasons and one limit"],"hl":[2]}},
      f: [["engine","mem","good","better: it reads less, uses all cores and optimises"]], note: "columnar · parallel · optimised · streaming", m: ["“Polars is faster because of Rust.”","better: it reads less, uses all cores and optimises","four reasons and one limit"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["Describe the result with expressions, and let Polars decide how to get there. Start with `scan_…`, end with `collect` or `sink_…`, and look at `explain()` when it is slow: the filter and the few columns must stand at the file. Expressions of one call do not see each other. Use `over` for windows, `when/then` instead of Python functions, and `sort` when the order matters. Remember that null and NaN are two things, and that nobody forces you to change a program that works.",
          "The bicycle city keeps its small reports in pandas. The yearly question is now a lazy query over twelve Parquet files: two columns, the long rides only, 300 partial sums. It fits into a laptop with room to spare. The colleague at the next desk asks why the files make such a difference, why they are a fifth of the CSV and how a program can skip parts without reading them. That is the next lesson: Arrow and Parquet."],
      c: ["key","scan → expressions → collect. Few columns, filter at the file, no Python inside, sort at the end."], on: ["plan"], o: {"mem":{"l":"The rules","c":["12 columns, 40 million rides","2 columns, pushed filter, batches","300 rows, little memory, all cores"],"hl":[2]}},
      f: [["plan","mem","good","2 columns, pushed filter, batches"]], note: "scan → filter → group_by → agg → sort → collect", m: ["12 columns, 40 million rides","2 columns, pushed filter, batches","300 rows, little memory, all cores"] },
  ],
  code: { title: 'PYTHON', name: "mini_lazy.py", src: `import operator

class Expr:
    """A recipe: its text, the columns it needs, and how to calculate it for a row."""
    def __init__(self, text, needs, run): self.text, self.needs, self.run = text, needs, run
    def _with(self, sign, f, other):
        o = other if isinstance(other, Expr) else Expr(repr(other), set(), lambda row: other)
        return Expr(f"({self.text} {sign} {o.text})", self.needs | o.needs, lambda row: f(self.run(row), o.run(row)))
    def __gt__(self, o): return self._with(">", operator.gt, o)
    def __eq__(self, o): return self._with("==", operator.eq, o)
    def __mul__(self, o): return self._with("*", operator.mul, o)
    def __and__(self, o): return self._with("&", operator.and_, o)

def col(name): return Expr(name, {name}, lambda row: row[name])

class File:
    """Columns on a disk. It counts every value that is read."""
    def __init__(self, columns): self.columns, self.rows, self.read = columns, len(next(iter(columns.values()))), 0
    def get(self, name, i): self.read += 1; return self.columns[name][i]

class Lazy:
    def __init__(self, file, steps=()): self.file, self.steps = file, steps
    def filter(self, e): return Lazy(self.file, (*self.steps, ("filter", e)))
    def with_column(self, name, e): return Lazy(self.file, (*self.steps, ("with", (name, e))))
    def select(self, *names): return Lazy(self.file, (*self.steps, ("select", names)))

    def optimised(self):
        """Pull filters to the file if they need only its columns; collect the columns that are used."""
        pushed, rest, needed = [], [], set()
        for kind, x in self.steps:
            (pushed if kind == "filter" and x.needs <= set(self.file.columns) else rest).append((kind, x))
        for kind, x in reversed(rest):
            if kind == "select": needed = set(x)
            elif kind == "filter": needed |= x.needs
            elif x[0] in needed: needed = needed - {x[0]} | x[1].needs
        return [x for _, x in pushed], rest, sorted(needed)

    def explain(self):
        pushed, rest, needed = self.optimised()
        text = {"filter": lambda x: x.text, "with": lambda x: f"{x[0]} = {x[1].text}", "select": ", ".join}
        lines = [f"{kind.upper()} {text[kind](x)}" for kind, x in reversed(rest)]
        lines.append(f"SCAN columns {needed} of {len(self.file.columns)}, filter {[e.text for e in pushed]}")
        return "\\n".join("  " * i + line for i, line in enumerate(lines))

    def collect(self, optimise=True):
        pushed, rest, needed = self.optimised() if optimise else ([], self.steps, list(self.file.columns))
        out = []
        for i in range(self.file.rows):
            row = {n: self.file.get(n, i) for e in pushed for n in sorted(e.needs)}
            if not all(e.run(row) for e in pushed): continue            # the other columns are never read
            row |= {n: self.file.get(n, i) for n in needed if n not in row}
            for kind, x in rest:
                if kind == "filter" and not x.run(row): break
                if kind == "with": row[x[0]] = x[1].run(row)
                if kind == "select": row = {n: row[n] for n in x}
            else: out.append(row)
        return out

rides = File({"station": ["A", "B", "C"] * 100, "minutes": [i % 50 for i in range(300)], "price": [i % 7 for i in range(300)],
              "weather": ["sun"] * 300, "bike": list(range(300)), "note": [""] * 300})
query = (Lazy(rides).with_column("cents", col("price") * 100)
                    .select("station", "minutes", "cents")
                    .filter((col("minutes") > 45) & (col("station") == "A")))
print("the recipe:", ((col("minutes") > 45) & (col("station") == "A")).text)
print("values read so far:", rides.read)
print(query.explain())
for optimise in (False, True):
    rides.read = 0
    result = query.collect(optimise)
    print(f"optimised={optimise!s:5}  rows {len(result)}, values read {rides.read}, first {result[0]}")`, out: `the recipe: ((minutes > 45) & (station == 'A'))
values read so far: 0
SELECT station, minutes, cents
  WITH cents = (price * 100)
    SCAN columns ['minutes', 'price', 'station'] of 6, filter ["((minutes > 45) & (station == 'A'))"]
optimised=False  rows 8, values read 1800, first {'station': 'A', 'minutes': 48, 'cents': 600}
optimised=True   rows 8, values read 608, first {'station': 'A', 'minutes': 48, 'cents': 600}
` },
  codes: [{ title: 'PYTHON', name: "batches.py", src: `import random
from collections import defaultdict

def rides(n, size, seed=4):
    """A file that is too large: it only ever hands out one batch."""
    rng = random.Random(seed)
    for start in range(0, n, size):
        yield [(rng.choice("ABC"), rng.randint(1, 60)) for _ in range(min(size, n - start))]

def partial(batch):
    """What one thread calculates for its batch: sum and count, never the mean."""
    part = defaultdict(lambda: [0, 0])
    for station, minutes in batch:
        if minutes > 30: part[station][0] += minutes; part[station][1] += 1
    return part

def merge(total, part):
    for station, (s, c) in part.items(): total[station][0] += s; total[station][1] += c
    return total

total, most = defaultdict(lambda: [0, 0]), 0
for batch in rides(100_000, 5_000):
    most = max(most, len(batch))
    merge(total, partial(batch))
streamed = {k: s / c for k, (s, c) in sorted(total.items())}

everything = [r for batch in rides(100_000, 5_000) for r in batch]
at_once = {k: sum(v) / len(v) for k in "ABC" if (v := [m for s, m in everything if s == k and m > 30])}
print("rows at once:", most, "of", len(everything), "| kept between batches:", sum(len(v) for v in total.values()), "numbers")
print("same result:", streamed == at_once, {k: round(v, 2) for k, v in streamed.items()})

parts = [[60, 60], [31] * 8]                                        # two batches of different size
print("mean of the means:", sum(sum(p) / len(p) for p in parts) / 2)
print("sum / count      :", sum(map(sum, parts)) / sum(map(len, parts)))`, out: `rows at once: 5000 of 100000 | kept between batches: 6 numbers
same result: True {'A': 45.53, 'B': 45.42, 'C': 45.42}
mean of the means: 45.5
sum / count      : 36.8
` }, { title: 'PYTHON', name: "same_in_pandas.py", lib: "pandas", src: `import pandas as pd

rides = pd.DataFrame({"station": ["A", "A", "A", "B", "B", "C"], "minutes": [10, 20, 90, 40, 50, 35],
                      "price": [1, 2, 9, 4, 5, 3], "weather": ["sun"] * 6})

# eager: each line is carried out at once and leaves a complete intermediate table
long = rides[rides["minutes"] > 30]
print("intermediate table:", long.shape, "although two columns would do")
print(long.groupby("station")["minutes"].mean().to_dict())

# the window: transform in pandas, .over("station") in Polars
usual = rides.groupby("station")["minutes"].transform("mean")
print("beside each ride:", usual.tolist())
print("twice as long as usual:", rides[rides["minutes"] > 2 * usual]["minutes"].tolist())

# a gap turns whole numbers into decimals, and NaN stands for “unknown”
gap = pd.Series([10, None, 50])
print(gap.dtype, "| > 30:", (gap > 30).sum(), "| <= 30:", (gap <= 30).sum(), "| rows:", len(gap))

# the index travels along, and calculations align by it
a, b = pd.Series([1, 2, 3], index=[0, 1, 2]), pd.Series([10, 20, 30], index=[2, 1, 0])
print("aligned by label:", (a + b).tolist(), "| by position, as in Polars:", (a.to_numpy() + b.to_numpy()).tolist())`, out: `intermediate table: (4, 4) although two columns would do
{'A': 90.0, 'B': 45.0, 'C': 35.0}
beside each ride: [40.0, 40.0, 40.0, 45.0, 45.0, 35.0]
twice as long as usual: [90]
float64 | > 30: 1 | <= 30: 1 | rows: 3
aligned by label: [31, 22, 13] | by position, as in Polars: [11, 22, 33]
` }, { title: 'PYTHON', name: "rides_polars.py", norun: true, src: `import polars as pl                                                    # 2.x

rides = pl.scan_parquet("rides/2026-*.parquet")                          # LazyFrame: no row has been read

long_rides = (
    rides
    .with_columns(per_minute=pl.col("price") / pl.col("minutes"))
    .filter(pl.col("minutes") > 30)                                      # moves to the scan by itself
    .group_by("station")
    .agg(
        rides=pl.len(),
        mean=pl.col("minutes").mean(),
        p95=pl.col("minutes").quantile(0.95),
        dearest=pl.col("per_minute").max(),
        rainy=pl.col("weather").filter(pl.col("weather") == "rain").len(),   # a filter inside the aggregation
    )
    .sort("mean", descending=True)                                       # the only promise about the order
)
print(long_rides.explain())                                              # look: columns and filter at the scan
print(long_rides.collect_schema())                                       # names and types, still nothing read
top = long_rides.head(10).collect()                                      # 2.x: streaming engine by default
# version 1.x: .collect(engine="streaming")

# a window directly in the filter, and a result that is never whole in memory
usual = pl.col("minutes").mean().over("station")
rides.filter(pl.col("minutes") > 2 * usual).sink_parquet("unusual.parquet")

# instead of map_elements(lambda …)
kind = (pl.when(pl.col("minutes") > 120).then(pl.lit("tour"))
          .when(pl.col("minutes") > 30).then(pl.lit("long"))
          .otherwise(pl.lit("short")).alias("kind"))

# joins: say what you expect, and what order you need
stations = pl.scan_csv("stations.csv", schema_overrides={"zip": pl.String})
named = rides.join(stations, on="station", how="left", validate="m:1", maintain_order="left")

# in a test
from polars.testing import assert_frame_equal
assert_frame_equal(actual, expected, check_row_order=False)` }],
  quiz: [["What is `pl.col(\"minutes\") > 30`?",["A column of True and False","A filtered table","A recipe without data"],2,"An expression. Only a table that runs it produces values."],["What does predicate pushdown do?",["It runs the filter while reading the file","It sorts the rows","It moves Python functions into Rust"],0,"Rows that fall out never reach the memory."],["Since Polars 2.0 the rows of a `group_by` come in which order?",["Sorted by key","No promised order","The order of the file"],1,"The streaming engine is the default. Use sort or maintain_order=True."]],
  cheat: ["`pl.scan_parquet(…)` → expressions → `.collect()` or `.sink_parquet(…)`. `read_…` is eager.","Contexts: `select`, `with_columns`, `filter`, `group_by(…).agg(…)`. Expressions of one call do not see each other.","`lf.explain()`: columns and filter must stand at the scan. `lf.collect_schema()`: finds wrong names at once.","Window: `expr.over(\"key\")` = pandas `transform` = SQL `PARTITION BY`.","`pl.when(…).then(…).otherwise(…)`, `.str`, `.dt`, `.list` instead of `map_elements`.","null = unknown (`is_null`, `fill_null`); NaN = a float value (`is_nan`, `fill_nan`). A filter drops null.","Polars 2.0: streaming by default, row order open: `sort(…)` or `maintain_order=True`.","`pl.from_pandas(df)`, `df.to_pandas()`: change only the heavy step."],
}),
/* == end polars-lazy == */
/* == arrow-parquet == */
'arrow-parquet': lesson({
  min: 35,
  learn: ["Explain why columns are better than rows for analysis","Describe what lies in a Parquet file: row groups, pages, footer","Say how a filter skips parts of a file, and why sorting decides it","Tell Arrow in memory from Parquet on the disk","Recognise when a conversion is free and when it copies","Lay out a folder of files so that queries stay fast"],
  met: ["Input", "Operation", "Result"],
  boxes: [["rows","Rows","list","CSV: one ride after the other"],["cols","Columns","layers","all the minutes together"],["parq","Parquet","doc","on the disk, packed"],["arrow","Arrow","bolt","in memory, shared"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "One column", h: "Why does it read 4 GB for one number?", 
      p: ["The bicycle city from the last lesson stores its rides as CSV: 4 GB for a year. Somebody asks for the longest ride. The program needs one column of twelve, yet it must read all 4 GB, because in a CSV the minutes of a ride stand between its station and its price. To find the next one, you have to go through every character up to the next line. And then `\"47\"` is still a text that must be turned into a number, 40 million times.",
          "The same rides as **Parquet** take about a fifth of the space, and the question reads only a few megabytes of it. For the work in memory there is a second format with the same idea, **Arrow**, and it is the reason why pandas, Polars, DuckDB and Spark can hand each other tables without converting them. This lesson opens both and looks inside. After it you can explain why the same query takes 20 seconds on one file and half a second on another with the same content."],
      c: ["key","CSV must be read as a whole. A columnar file can be read in parts."], on: ["rows"], o: {"mem":{"l":"One column","c":["longest ride of the year, CSV 4 GB","every line is read and split","1 of 12 columns was needed"],"hl":[2]}},
      f: [["rows","mem","good","every line is read and split"]], note: "2026-05-01T08:12,A,47,3.20,sun,…     # the 47 is somewhere in the line", m: ["longest ride of the year, CSV 4 GB","every line is read and split","1 of 12 columns was needed"] },
    { tag: "THEORY", n: "Rows or columns?", h: "What lies side by side?", 
      p: ["A table has two dimensions, a file only one. So somebody must decide the order. **By row**: ride 1 with all its fields, then ride 2. That is good if you want *one ride completely*: show it, change it, add one. PostgreSQL and SQLite do it like this, since an application asks “give me order 4711”. **By column**: first all the start times, then all the stations, then all the minutes. That is good if you want *few columns of many rows*: sum, mean, group.",
          "Columns have a second advantage. Values of the same kind lie together, and they resemble each other. The station A occurs a thousand times in a row, the times grow by a few seconds. Such data can be packed far better than a mixture of time, letter, number and text. And the processor likes it: eight numbers side by side can be added by one instruction. The price is paid when writing. A new ride would have to be inserted in twelve places, so columnar files are written once, in large pieces, and not changed."],
      c: ["key","Rows for “one record completely”, columns for “few fields of many records”."], on: ["cols"], o: {"mem":{"l":"Rows or columns?","c":["sum of the minutes, 12 columns","by row: jump over 11 fields each time","by column: read one piece from start to end"],"hl":[2]}},
      f: [["cols","mem","good","by row: jump over 11 fields each time"]], note: "row:  t1 A 47 | t2 A 12 | …      column:  t1 t2 … | A A … | 47 12 …", m: ["sum of the minutes, 12 columns","by row: jump over 11 fields each time","by column: read one piece from start to end"],
      table: [["Question","Rows (SQLite, CSV)","Columns (Parquet, Arrow)"],["show ride 4711","one jump","twelve jumps"],["mean of the minutes","read everything","read one column"],["add a ride","append a line","not intended: write a new file"]] },
    { tag: "CONCEPT", n: "Inside a file", h: "What is a row group?", 
      p: ["A purely columnar file would have a problem: to write it, you would need the whole table in memory. So Parquet cuts it into **row groups**, for example of a million rows each. Within a row group the columns lie one after the other, each as a *column chunk*, and each chunk consists of *pages* of about a megabyte, which are packed one by one. So a program can write group after group, and several cores can read different groups at the same time.",
          "At the very end stands the **footer**: the names and types of all columns, and for each chunk where it begins, how long it is, and the smallest and largest value in it. A reader therefore starts at the end. It reads the footer, plans, and then jumps exactly to the pieces it needs. That also works with files in S3, by requests for a range of bytes. It is also why a Parquet file that was cut off while uploading is worthless: without the footer nobody knows what lies where."],
      c: ["key","Row groups → column chunks → pages, and at the end a footer with the position, minimum and maximum of each piece."], on: ["parq"], o: {"mem":{"l":"Inside a file","c":["file with 4 row groups and 12 columns","footer: 48 chunks with position, min and max","read 1 column = 4 pieces out of 48"],"hl":[2]}},
      f: [["parq","mem","good","footer: 48 chunks with position, min and max"]], note: "PAR1 | group 0: start… station… minutes… | group 1: … | footer | PAR1", m: ["file with 4 row groups and 12 columns","footer: 48 chunks with position, min and max","read 1 column = 4 pieces out of 48"] },
    { tag: "CONCEPT", n: "Packing", h: "How do 4 GB become 800 MB?", 
      p: ["In two stages. First the **encoding**, which knows the values. *Dictionary*: the 300 station names are stored once, and in the column stand only small numbers. *Run length*: “17 times A” instead of seventeen As. *Delta*: for growing times only the difference to the previous one. pyarrow uses the dictionary by itself and falls back to plain values when there are too many different ones. Afterwards comes the **compression**, which knows only bytes: Snappy is quick, Zstandard is a bit slower and packs clearly better.",
          "You do not have to do much: `compression=\"zstd\"` is a good choice for files that are kept. But you can help. **Sorted data packs better**, since equal values then stand together. The right type matters as well: a date as text is long and a real date is a small number. Columns with a different value in every row, such as a UUID, hardly get smaller and often make up half of the file. Look into the footer to see which column takes the space, and ask whether anybody needs it."],
      c: ["key","Encoding by meaning (dictionary, run length, delta), then compression by bytes. Sorting helps both."], on: ["parq"], o: {"mem":{"l":"Packing","c":["A A A A B B C C C","dictionary A=0, B=1, C=2, then runs","4×0 2×1 3×2"],"hl":[2]}},
      f: [["parq","mem","good","dictionary A=0, B=1, C=2, then runs"]], note: "pq.write_table(table, \"rides.parquet\", compression=\"zstd\")", m: ["A A A A B B C C C","dictionary A=0, B=1, C=2, then runs","4×0 2×1 3×2"] },
    { tag: "THEORY", n: "Skipping", h: "How can a file answer “not here”?", 
      p: ["“All rides of 14 May.” The reader looks at the footer. Row group 0 has days from 1 to 6 May: it cannot contain the 14th, so it is not read at all. Group 1, 7 to 13 May: no. Group 2, 14 to 20 May: yes, read. This is the **predicate pushdown** from the last lesson, seen from the side of the file. Minimum and maximum never say “it is in there”, but they can say “it is certainly not in there”, and that is enough to leave out most of it.",
          "This works only if the data is **ordered** by the day. If the same rides lie there in random order, each group contains days from the 1st to the 31st, each could contain the 14th, and everything is read. Same data, same query, twenty times the work. So sort by the column that is asked for most before you write. For columns like an id, where the minimum and maximum say nothing, Parquet has *bloom filters*, small bit patterns that answer “certainly not” for single values."],
      c: ["key","Min and max per row group let the reader skip. That works only if the data is sorted by the column you ask for."], on: ["parq"], o: {"mem":{"l":"Skipping","c":["day = 14, three groups: 1–6, 7–13, 14–20","14 lies only within the third","two groups are never read"],"hl":[2]}},
      f: [["parq","mem","good","14 lies only within the third"]], note: "pq.read_table(\"rides.parquet\", columns=[\"minutes\"], filters=[(\"day\", \"==\", 14)])", m: ["day = 14, three groups: 1–6, 7–13, 14–20","14 lies only within the third","two groups are never read"] },
    { tag: "CONCEPT", n: "Folders", h: "When do you need more than one file?", 
      p: ["A year of rides grows every day, and a Parquet file cannot be extended. So you write a new file each day into a folder whose **name contains the value**: `rides/month=2026-05/day=14/part-0.parquet`. This is called Hive partitioning, and pandas, Polars, DuckDB and Spark all understand it. A query for one day opens only one folder. The others are not even touched, not even their footers. And a day that was wrong is deleted and written again without touching the rest.",
          "The most frequent mistake is too much of it. If you partition by day *and* station, that makes 365 × 300 = 109,500 folders with files of a few kilobytes. Then the program spends its time opening files, and a footer is larger than the content. This is the **small files problem**. A rule of thumb: files between 100 MB and 1 GB, and partition only by columns with few values that nearly every query uses, mostly the date. For the station it is enough to sort *within* the file."],
      c: ["key","Partition by date, sort within the file by what is asked next. Better 100 large files than 100,000 small ones."], on: ["parq"], o: {"mem":{"l":"Folders","c":["partitioned by day and station","365 × 300","109,500 tiny files: slower than one large file"],"hl":[2]}},
      f: [["parq","mem","good","365 × 300"]], note: "rides/month=2026-05/part-0.parquet", m: ["partitioned by day and station","365 × 300","109,500 tiny files: slower than one large file"] },
    { tag: "CONCEPT", n: "Arrow", h: "What is it in memory?", 
      p: ["Parquet is packed for the disk, and nobody can calculate with packed data. For the memory there is **Apache Arrow**: a precise description of how a column lies in memory, the same for every language. A column of whole numbers is a plain block of values, 8 bytes each. Beside it lies a **bitmap** with one bit per value: known or null. So a column of whole numbers with gaps stays whole numbers. Every value can be reached at once, without unpacking.",
          "Texts are more interesting. Python would create 40 million objects of about 50 bytes each. Arrow puts all characters one after the other into one block and stores the **offsets** beside it: text 3 goes from byte 12 to byte 17. That is two blocks instead of 40 million objects, so nothing for the garbage collector and good for the cache. This is why pandas 3 uses Arrow for its new text type when it is installed. Arrow is not a database and not a program, but an agreement that everybody keeps to."],
      c: ["key","Arrow = the agreed layout of columns in memory: values, a bitmap for null, offsets for texts."], on: ["arrow"], o: {"mem":{"l":"Arrow","c":["[\"Oak\", null, \"Pine\"]","characters OakPine, offsets 0 3 3 7","bitmap 1 0 1"],"hl":[2]}},
      f: [["arrow","mem","good","characters OakPine, offsets 0 3 3 7"]], note: "pa.array([10, None, 50])     # stays int64", m: ["[\"Oak\", null, \"Pine\"]","characters OakPine, offsets 0 3 3 7","bitmap 1 0 1"] },
    { tag: "CONCEPT", n: "Zero copy", h: "When does handing over cost nothing?", 
      p: ["If two programs expect the same layout, they need not convert anything. Polars can hand a column to DuckDB by saying *where* it lies: an address, a length and a type. Whether it has ten rows or a billion makes no difference, for no value is copied. This is called **zero copy**. In Python objects have a method `__arrow_c_stream__` for it, the PyCapsule interface, and whoever offers it is understood by all the others. So `duckdb.sql(\"SELECT … FROM df\")` works directly on a Polars table.",
          "A slice costs nothing either: `column.slice(1000, 10)` is the same block with another beginning. And a file in the Arrow format, `.arrow` or Feather, can be mapped into memory with `memory_map`: it is “open” at once, and the operating system fetches the pages that you really touch. The other side of it: such memory belongs to several, so it is **read-only**. Whoever wants to change a value gets a copy. That is also why a small slice can keep a giant block alive."],
      c: ["key","Same layout, so only an address changes hands. In return the data cannot be changed."], on: ["arrow"], o: {"mem":{"l":"Zero copy","c":["Polars → DuckDB, a billion rows","address, length, type","no value copied"],"hl":[2]}},
      f: [["arrow","mem","good","address, length, type"]], note: "column.to_numpy(zero_copy_only=True)     # raises if a copy would be needed", m: ["Polars → DuckDB, a billion rows","address, length, type","no value copied"] },
    { tag: "PROBLEM", n: "Hidden copies", h: "Why does to_pandas need the memory twice?", 
      p: ["“Zero copy” is no promise for every step. `table.to_pandas()` can hand over columns of numbers without gaps. But classic pandas has no place for a gap in whole numbers: the column becomes decimals, so everything is copied. Texts become Python objects unless pandas uses the Arrow type. Columns that consist of several pieces must be joined first. And pandas likes to put columns of the same type into one common block. For a moment both versions exist, and so 8 GB become 16.",
          "What helps: take only the columns you need, **before** the conversion. In pandas use the Arrow types, `to_pandas(types_mapper=pd.ArrowDtype)` or `read_parquet(…, dtype_backend=\"pyarrow\")`; then the layout stays. If you want certainty, `zero_copy_only=True` raises an error instead of copying silently. And do not convert in circles. A pipeline that goes from pandas to Polars, to NumPy and back in each step has given away the advantage. Cross the border once at the beginning and once at the end."],
      c: ["warn","Gaps in whole numbers, texts and pieces force a copy. Choose the columns first, then convert."], bad: ["arrow"], o: {"mem":{"l":"Hidden copies","c":["int64 with one null → NumPy","NumPy has no null","copied into float64, null becomes NaN"],"hl":[2]}},
      f: [["arrow","mem","bad","NumPy has no null"]], note: "table.select([\"station\", \"minutes\"]).to_pandas(types_mapper=pd.ArrowDtype)", m: ["int64 with one null → NumPy","NumPy has no null","copied into float64, null becomes NaN"] },
    { tag: "PROBLEM", n: "The schema", h: "What breaks after six months?", 
      p: ["A CSV says nothing about types, and every reader guesses. Parquet stores them: `int64`, `timestamp[us, UTC]`, `decimal128(10, 2)`. This is a great gain, but the types are only as good as what you wrote. If the zip code went in as a number, the zero in front is lost for ever. In January the column `discount` contains only gaps and gets the type `null`, in February it contains decimals, and reading both files together fails. Or worse: one day `price` is a text in a single file.",
          "So do not let the data decide. Write the **schema** down once and give it when writing: `pa.schema([(\"price\", pa.decimal128(10, 2)), …])`. A deviation is then an error on the day it arises and not in the yearly report. Money is a decimal and not a float, times have a time zone, and texts with few values may be a dictionary. New columns are harmless, since old files answer with null. Renaming or a new type means: write the old files again, or use a table format that keeps track, the last lesson of the next module."],
      c: ["warn","Types come from the first data you happen to see. Give a schema when writing."], bad: ["parq"], o: {"mem":{"l":"The schema","c":["January: discount only null, February: 0.1","type null meets type double","reading the folder fails"],"hl":[2]}},
      f: [["parq","mem","bad","type null meets type double"]], note: "pq.write_table(table.cast(SCHEMA), path)", m: ["January: discount only null, February: 0.1","type null meets type double","reading the folder fails"] },
    { tag: "TRADE-OFF", n: "Which format?", h: "Is Parquet always right?", 
      p: ["**CSV** when a person must open it in Excel or an old system knows nothing else. Then document the separator, encoding and types. **JSON Lines** for events with changing fields, one object per line, easy to extend. **Parquet** for everything that is stored for analysis: small, typed, readable in parts, understood by every tool. **Arrow IPC** (Feather) for the short way: a cache between two steps or processes, larger than Parquet, but open at once.",
          "And if single rows are changed, or many people write at the same time, no file is right but a **database**. Parquet knows no UPDATE, no transactions and no locks. Two programs that write the same path at the same time leave behind one of the two versions, or half of one. So write to a temporary name first and then rename. A frequent and good arrangement is: PostgreSQL for the running business, a nightly export as Parquet, and the analysis reads only that and disturbs nobody."],
      c: ["key","CSV for people, Parquet to keep, Arrow for the short way, a database for changes."], on: ["rows"], o: {"mem":{"l":"Which format?","c":["change the price of one ride","Parquet: write the whole file again","database: UPDATE of one row"],"hl":[2]}},
      f: [["rows","mem","good","Parquet: write the whole file again"]], note: "os.replace(\"rides.tmp.parquet\", \"rides.parquet\")     # never half a file", m: ["change the price of one ride","Parquet: write the whole file again","database: UPDATE of one row"] },
    { tag: "INTERVIEW", n: "One slow query", h: "Where do you look?", 
      p: ["“The same query takes 20 seconds here and half a second there. Same rows.” Go through it in order. **How many files** are there, and how large? 50,000 small ones explain a lot. **How many columns** are read? `SELECT *` takes away the main advantage. **Is the filter used?** Look at the footer: `pq.ParquetFile(path).metadata` shows for each row group minimum and maximum. If they overlap in all the groups, the file is not sorted by this column. **How large are the row groups?** A single giant one leaves nothing to skip.",
          "Then say what you would do: write the files again, sorted by day, partitioned by month, with row groups of around a million rows and only the types that are needed. A rewritten file is often worth more than a new engine. Name the price as well: sorting costs time while writing, and you can sort by one order only. So ask first which three questions are asked most often. The layout of the data is the index of the analyst, and like any index it helps certain questions and not others."],
      c: ["key","Number of files, columns, min and max per group, size of the groups. Then rewrite the file, not the query."], on: ["parq"], o: {"mem":{"l":"One slow query","c":["all groups have days from 1 to 31","nothing can be skipped","sort by day, write again: one group of twenty is read"],"hl":[2]}},
      f: [["parq","mem","good","nothing can be skipped"]], note: "meta.row_group(0).column(3).statistics.min", m: ["all groups have days from 1 to 31","nothing can be skipped","sort by day, write again: one group of twenty is read"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["Columns for analysis, rows for single records. Parquet is the format on the disk: row groups, encoded and compressed columns, and a footer with minimum and maximum. Read few columns, filter while reading, and sort before writing by the column that is asked for. Partition by date, with files of a hundred megabytes and more. Arrow is the format in memory: values, bitmap, offsets, and it is passed on without copying as long as nobody needs another layout. Give a schema, or chance will do it.",
          "The bicycle city now writes one file a month, sorted by day. It takes 780 MB a year instead of 4 GB. The question for 14 May reads one row group of thirty. Next month the numbers are to be shown to the mayor, and nobody shows a mayor a table with 300 rows. A picture is needed, and a picture can lie more easily than a table. How to draw honest ones is the topic of the next lesson: Matplotlib and Seaborn."],
      c: ["key","Few columns, sorted data, large files, a fixed schema. Parquet on the disk, Arrow in memory."], on: ["cols"], o: {"mem":{"l":"The rules","c":["4 GB CSV, 20 s","sorted Parquet, one column, one row group","a few MB read"],"hl":[2]}},
      f: [["cols","mem","good","sorted Parquet, one column, one row group"]], note: "sort → write_table(schema, zstd) → read(columns, filters)", m: ["4 GB CSV, 20 s","sorted Parquet, one column, one row group","a few MB read"] },
  ],
  code: { title: 'PYTHON', name: "mini_parquet.py", src: `import json

def encode(values):
    """Dictionary, then runs: ['A', 'A', 'B'] -> (['A', 'B'], [[0, 2], [1, 1]])"""
    words = list(dict.fromkeys(values)); number = {w: i for i, w in enumerate(words)}; runs = []
    for v in values:
        if runs and runs[-1][0] == number[v]: runs[-1][1] += 1
        else: runs.append([number[v], 1])
    return words, runs

def decode(words, runs): return [words[i] for i, n in runs for _ in range(n)]

def write(table, group_size):
    """Row groups, in them column by column, at the end the footer. Returns bytes, like a file."""
    n, body, groups = len(next(iter(table.values()))), b"", []
    for start in range(0, n, group_size):
        chunks = {}
        for name, column in table.items():
            part = column[start:start + group_size]
            data = json.dumps(encode(part)).encode()
            chunks[name] = {"at": len(body), "size": len(data), "min": min(part), "max": max(part)}
            body += data
        groups.append(chunks)
    footer = json.dumps(groups).encode()
    return body + footer + len(footer).to_bytes(4, "little")

class Reader:
    def __init__(self, file):
        self.file, self.bytes_read = file, 0
        size = int.from_bytes(self.get(len(file) - 4, 4), "little")             # the reader begins at the end
        self.groups = json.loads(self.get(len(file) - 4 - size, size))
        self.footer_size, self.bytes_read = size, 0
    def get(self, at, size): self.bytes_read += size; return self.file[at:at + size]
    def column(self, group, name): c = group[name]; return decode(*json.loads(self.get(c["at"], c["size"])))
    def query(self, want, where, value):
        out, opened = [], 0
        for g in self.groups:
            if not g[where]["min"] <= value <= g[where]["max"]: continue          # certainly not in here
            opened += 1
            keep = [v == value for v in self.column(g, where)]
            out += [v for v, k in zip(self.column(g, want), keep) if k]
        return out, opened

days = [d for d in range(1, 31) for _ in range(40)]                              # 1,200 rides, sorted by day
table = {"day": days, "station": ["ABC"[i // 7 % 3] for i in range(1200)], "minutes": [(i * 37) % 90 for i in range(1200)]}
mixed = sorted(range(1200), key=lambda i: (i * 7919) % 1200)                       # the same rows in a wild order
shuffled = {k: [v[i] for i in mixed] for k, v in table.items()}

print("encoded:", encode(["A"] * 4 + ["B"] * 2 + ["C"] * 3))
for name, t in (("sorted", table), ("shuffled", shuffled)):
    file = write(t, 100); r = Reader(file)
    result, opened = r.query("minutes", "day", 14)
    print(f"{name:9} file {len(file):6} bytes, groups opened {opened:2} of {len(r.groups)}, "
          f"read {r.bytes_read / len(file):4.0%}, sum {sum(result)}")`, out: `encoded: (['A', 'B', 'C'], [[0, 4], [1, 2], [2, 3]])
sorted    file  19149 bytes, groups opened  1 of 12, read   7%, sum 1780
shuffled  file  35052 bytes, groups opened 12 of 12, read  73%, sum 1780
` },
  codes: [{ title: 'PYTHON', name: "real_parquet.py", lib: "pyarrow", src: `import csv, random, tempfile
from pathlib import Path
import pyarrow as pa, pyarrow.dataset as ds, pyarrow.parquet as pq

rng = random.Random(3)
N = 200_000
rides = pa.table({"day": [1 + i * 30 // N for i in range(N)],
                  "station": [f"Station {rng.randint(1, 300)}" for _ in range(N)],
                  "minutes": [rng.randint(1, 90) for _ in range(N)],
                  "weather": [rng.choice(["sun", "rain", "wind"]) for _ in range(N)]})

with tempfile.TemporaryDirectory() as folder:                                      # removed at the end
    folder = Path(folder)
    with open(folder / "rides.csv", "w", newline="") as f:
        csv.writer(f).writerows(zip(*rides.to_pydict().values()))
    order = list(range(N)); rng.shuffle(order)
    pq.write_table(rides, folder / "sorted.parquet", row_group_size=10_000, compression="zstd")
    pq.write_table(rides.take(order), folder / "shuffled.parquet", row_group_size=10_000, compression="zstd")
    csv_size = (folder / "rides.csv").stat().st_size
    print("Parquet is less than a third of the CSV:", (folder / "sorted.parquet").stat().st_size < csv_size / 3)

    meta = pq.ParquetFile(folder / "sorted.parquet").metadata
    print("rows", meta.num_rows, "| row groups", meta.num_row_groups, "| columns", meta.num_columns)
    chunk = meta.row_group(9).column(0)
    print("group 9, column", chunk.path_in_schema, "| min", chunk.statistics.min, "max", chunk.statistics.max, "|", chunk.compression)
    sizes = {meta.schema.names[c]: sum(meta.row_group(g).column(c).total_compressed_size for g in range(meta.num_row_groups)) for c in range(4)}
    print("from large to small:", sorted(sizes, key=sizes.get, reverse=True))

    for name in ("sorted", "shuffled"):
        fragment, = ds.dataset(folder / f"{name}.parquet").get_fragments()
        left = fragment.split_by_row_group(ds.field("day") == 14)                    # what the statistics cannot rule out
        table = pq.read_table(folder / f"{name}.parquet", columns=["minutes"], filters=[("day", "==", 14)])
        print(f"{name:8} groups to read: {len(left):2} of 20, rows {table.num_rows}, columns {table.column_names}")

    pq.write_to_dataset(rides, folder / "rides", partition_cols=["weather"])
    print(sorted(p.name for p in (folder / "rides").iterdir()))`, out: `Parquet is less than a third of the CSV: True
rows 200000 | row groups 20 | columns 4
group 9, column day | min 14 max 15 | ZSTD
from large to small: ['station', 'minutes', 'weather', 'day']
sorted   groups to read:  2 of 20, rows 6667, columns ['minutes']
shuffled groups to read: 20 of 20, rows 6667, columns ['minutes']
['weather=rain', 'weather=sun', 'weather=wind']
` }, { title: 'PYTHON', name: "arrow_memory.py", lib: "pyarrow", src: `import pyarrow as pa, pyarrow.compute as pc

numbers = pa.array([10, None, 50])
print(numbers.type, "nulls:", numbers.null_count, "mean:", pc.mean(numbers).as_py())

texts = pa.array(["Oak", None, "Pine"])
bitmap, offsets, chars = texts.buffers()
print("characters:", chars.to_pybytes()[:7], "| offsets:", memoryview(offsets).cast("i").tolist()[:4], "| bitmap:", f"{bitmap[0] & 7:03b}")

big = pa.array(range(1_000_000))
view = big.to_numpy(zero_copy_only=True)                                            # the same memory
part = big.slice(1000, 3)
print("same address:", view.ctypes.data == big.buffers()[1].address, "| slice:", part.to_pylist(), "| same block:", part.buffers()[1].address == big.buffers()[1].address)
try: view[0] = 99
except ValueError as e: print("change it:", e)

try: numbers.to_numpy(zero_copy_only=True)
except pa.ArrowInvalid: print("with a gap: no zero copy possible")
print("with a copy:", numbers.to_numpy(zero_copy_only=False).tolist())

stations = pa.array(["Station North"] * 1000 + ["Station South"] * 1000)
packed = stations.dictionary_encode()
print("texts:", stations.nbytes, "bytes | as a dictionary:", packed.nbytes, "bytes |", packed.dictionary.to_pylist())

schema = pa.schema([("ride", pa.int64()), ("price", pa.decimal128(8, 2))])
print("January :", pa.table({"ride": [1], "discount": [None]}).schema.field("discount").type)
print("February:", pa.table({"ride": [2], "discount": [0.1]}).schema.field("discount").type)
try: pa.Table.from_pylist([{"ride": "seven", "price": None}], schema=schema)
except (pa.ArrowInvalid, pa.ArrowTypeError) as e: print("schema:", type(e).__name__)`, out: `int64 nulls: 1 mean: 30.0
characters: b'OakPine' | offsets: [0, 3, 3, 7] | bitmap: 101
same address: True | slice: [1000, 1001, 1002] | same block: True
change it: assignment destination is read-only
with a gap: no zero copy possible
with a copy: [10.0, nan, 50.0]
texts: 34000 bytes | as a dictionary: 8034 bytes | ['Station North', 'Station South']
January : null
February: double
schema: ArrowInvalid
` }, { title: 'PYTHON', name: "one_table_many_tools.py", norun: true, src: `import duckdb, polars as pl, pyarrow as pa, pyarrow.parquet as pq

# written once, well: a fixed schema, sorted by what is asked for
SCHEMA = pa.schema([("start", pa.timestamp("us", tz="UTC")), ("day", pa.date32()), ("station", pa.dictionary(pa.int32(), pa.string())),
                    ("minutes", pa.int32()), ("price", pa.decimal128(8, 2))])
table = raw.cast(SCHEMA).sort_by([("day", "ascending"), ("station", "ascending")])
pq.write_table(table, "rides/month=2026-05/part-0.parquet", compression="zstd", row_group_size=1_000_000)

# read by anybody
duckdb.sql("SELECT station, avg(minutes) FROM 'rides/*/*.parquet' WHERE day = DATE '2026-05-14' GROUP BY station")
pl.scan_parquet("rides/", hive_partitioning=True).filter(pl.col("day") == pl.date(2026, 5, 14)).collect()

# passed on without copying: each side offers __arrow_c_stream__
df = pl.read_parquet("rides/month=2026-05/part-0.parquet", columns=["station", "minutes"])
duckdb.sql("SELECT max(minutes) FROM df")                                            # DuckDB finds the variable df
arrow = pa.table(df)                                                                 # and pyarrow accepts it as well
pandas_df = arrow.to_pandas(types_mapper=pd.ArrowDtype)                              # keeps the Arrow layout` }],
  quiz: [["A query asks for one day. When can a reader skip row groups?",["When the file is compressed","Always, Parquet has an index on all columns","When the data is sorted by day, so that the ranges of the groups do not overlap"],2,"Minimum and maximum can only rule out. In mixed data every group could contain the day."],["What is Arrow?",["A compressed file format for archives","An agreed layout of columns in memory","A faster version of pandas"],1,"Because all keep to it, tables change hands without conversion."],["You partition by day and by 300 stations. What do you get?",["More than 100,000 small files a year","The best possible speed","One file per station"],0,"Opening files then takes longer than reading. Partition by date, sort by station."]],
  cheat: ["Parquet: row groups → column chunks → pages; footer at the end with position, min, max, types.","`pq.read_table(path, columns=[…], filters=[(\"day\", \"==\", 14)])`: few columns, few groups.","Sort by the column you filter by, before writing. `compression=\"zstd\"`.","Look inside: `pq.ParquetFile(path).metadata.row_group(0).column(0).statistics`.","Folders: `month=2026-05/part-0.parquet`; files of 100 MB to 1 GB, not thousands of small ones.","Arrow: block of values + bitmap for null + offsets for texts. Read-only, passed on without a copy.","Copies arise from null → NumPy, texts → objects, several pieces. `zero_copy_only=True` makes them visible.","Give a schema: decimal for money, time zone for times. Write to a temporary name, then `os.replace`."],
}),
/* == end arrow-parquet == */
};
