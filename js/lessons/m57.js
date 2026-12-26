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
};
