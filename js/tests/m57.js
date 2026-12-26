export default {
/* == polars-lazy == */
'polars-lazy': [
  ["m", "What does `pl.col(\"minutes\") > 30` give you?", ["A column of True and False","An expression, a description without data","A filtered DataFrame","An error, because no table is named"], 1, "Only when a table runs it are values calculated."],
  ["m", "What is the difference between `read_parquet` and `scan_parquet`?", ["`read_` loads the data now, `scan_` gives a LazyFrame that starts a plan","`scan_` reads only the first 100 rows","`read_` works only with one file","`scan_` checks the file for errors"], 0, "With a scan the optimiser can still decide what to read."],
  ["m", "What starts the calculation of a LazyFrame?", ["`explain()`","`collect_schema()`","`filter()`","`collect()` or a `sink_…` method"], 3, "`explain` and `collect_schema` only look at the plan."],
  ["m", "What does projection pushdown mean?", ["Rows are filtered while reading","Columns are sorted by name","Only the columns that the query needs are read","Results are projected onto the disk"], 2, "The optimiser walks backwards from the result and collects the names."],
  ["m", "What does predicate pushdown mean?", ["Joins run before filters","The filter is moved as close to the file as possible","Conditions are turned into Python functions","The filter runs last"], 1, "Rows that fall out never reach the memory."],
  ["m", "Two expressions stand in the same `with_columns`, and the second uses the column created by the first. What happens?", ["It works from left to right","The second gets null","An error: the column does not exist yet, a second `with_columns` is needed","Polars changes the order"], 2, "All the expressions of one call run side by side on the old table."],
  ["m", "Which pandas construct corresponds to `.over(\"station\")`?", ["`groupby(\"station\")…transform(…)`","`groupby(\"station\").agg(…)`","`pivot_table`","`set_index(\"station\")`"], 0, "The number of rows stays, each gets the value of its group."],
  ["m", "Why does Polars have no `reset_index()`?", ["It is called `drop_index()`","The index resets itself after each step","Only LazyFrames have an index","There is no index: rows have no labels"], 3, "So calculations never align by label either."],
  ["m", "What is the default engine for `collect()` on a LazyFrame since Polars 2.0?", ["The in-memory engine","The streaming engine","The GPU engine","pandas"], 1, "In version 1 you had to ask for it with `engine=\"streaming\"`."],
  ["m", "What can silently change in a program after the update to Polars 2.0?", ["Column names become lower case","Whole numbers become decimals","The order of the rows after `group_by`, `join` or `unpivot`","Dates lose their time zone"], 2, "Batches finish in any order. Use `sort` or `maintain_order=True`."],
  ["m", "Which step needs very little memory in a streaming engine?", ["A sort of the whole table","An exact median","A join of two giant tables","A mean over few groups"], 3, "It keeps only a sum and a count for each group."],
  ["m", "Why is `map_elements` with a lambda so slow?", ["Each value leaves Rust, a Python function is called, and the GIL allows one thread","Lambdas are compiled each time","It sorts the values first","It writes to the disk"], 0, "And the optimiser cannot look into it."],
  ["m", "Which replaces `map_elements(lambda m: \"long\" if m > 30 else \"short\")`?", ["`pl.if_else(…)`","`pl.when(pl.col(\"m\") > 30).then(pl.lit(\"long\")).otherwise(pl.lit(\"short\"))`","`pl.col(\"m\").apply(\"long\", \"short\")`","`pl.case(\"m\", 30)`"], 1, "Without `pl.lit` the texts would be read as column names."],
  ["m", "A Float column contains one NaN and no null. What is `mean()` in Polars?", ["The mean of the other values","null","NaN","0"], 2, "NaN is an ordinary float value there. Only null is skipped."],
  ["m", "Which rows does `filter(pl.col(\"x\") > 30)` keep when x is null in some rows?", ["All, null counts as large","Only those where the comparison is True, so none with null","The rows with null and those over 30","It raises an error"], 1, "The comparison gives null, and null is not True."],
  ["m", "You need to write a result of 50 GB on a laptop with 16 GB. What fits?", ["`collect()` and then `write_parquet`","`to_pandas().to_parquet`","`collect().sink()`","`lf.sink_parquet(\"out.parquet\")`"], 3, "It writes batch by batch, the result is never whole in memory."],
  ["m", "How do you find out whether a filter reached the file?", ["With `lf.explain()`: it stands at the scan","With `len(lf)`","By the size of the result","It always does"], 0, "Read the plan from the bottom."],
  ["m", "When does a change from pandas to Polars bring almost nothing?", ["For joins of large tables","For queries over a few columns of wide files","For a table with 50,000 rows that is processed in a blink","For group-bys over millions of rows"], 2, "The rewriting costs more than it ever saves."],
  ["m", "What is Narwhals good for?", ["It makes pandas faster","It draws charts","It replaces Parquet","A library can accept pandas, Polars and other tables with one code"], 3, "Plotly and Altair use it."],
  ["m", "Which statement about the thread use of Polars is right?", ["It needs `multiprocessing`","Its Rust threads work without the GIL","It uses asyncio","One thread per column name"], 1, "That is why your own Python function in the middle is a brake."],
  ["o", `class E:
    def __init__(self, text): self.text = text
    def __gt__(self, n): return E(f"({self.text} > {n})")
    def __and__(self, o): return E(f"{self.text} & {o.text}")

print(((E("minutes") > 30) & (E("price") > 5)).text)`, ["(minutes > 30) & (price > 5)","True","(price > 5)","minutes > 30 & price > 5"], 0, "The operators build a description. No table is involved."],
  ["o", `class E:
    def __init__(self, text): self.text = text
    def __gt__(self, n): return E(f"({self.text} > {n})")

print(((E("minutes") > 30) and (E("price") > 5)).text)`, ["(minutes > 30) and (price > 5)","(minutes > 30)","(price > 5)","False"], 2, "`and` asks for the truth of the first object, finds it true and returns the second. The first condition is lost, so use `&`."],
  ["o", `seen = []
def source():
    for i in range(5):
        seen.append(i)
        yield i

plan = (x * 10 for x in source() if x > 1)
before = len(seen)
first = next(plan)
print(before, first, seen)`, ["5 20 [0, 1, 2, 3, 4]","0 20 [0, 1, 2]","0 0 [0]","0 20 [2]"], 1, "Lazy: nothing runs before somebody asks, and then only as much as needed."],
  ["o", `rows = [("A", 10), ("A", 20), ("A", 60), ("B", 40)]
groups = {}
for s, m in rows:
    groups.setdefault(s, []).append(m)
print([sum(groups[s]) / len(groups[s]) for s, m in rows])`, ["[30.0, 40.0]","[10.0, 20.0, 60.0, 40.0]","[32.5, 32.5, 32.5, 32.5]","[30.0, 30.0, 30.0, 40.0]"], 3, "This is `mean().over(\"station\")`: one value for each row, not for each group."],
  ["o", `batches = [[10, 20], [60]]
means = [sum(b) / len(b) for b in batches]
print(sum(means) / len(means), sum(map(sum, batches)) / sum(map(len, batches)))`, ["30.0 30.0","37.5 30.0","30.0 37.5","45.0 45.0"], 1, "The mean of the means weighs a small batch too strongly. Partial results must be sum and count."],
  ["o", `values = [10, None, 50]
def gt(x, n): return None if x is None else x > n
def le(x, n): return None if x is None else x <= n
print(len([v for v in values if gt(v, 30) is True]), len([v for v in values if le(v, 30) is True]), len(values))`, ["1 2 3","2 1 3","1 1 3","1 1 2"], 2, "The unknown value is in neither part. Polars and SQL behave like this."],
  ["o", `nan = float("nan")
values = [10.0, nan, 50.0]
total = sum(values)
print(total == total, nan == nan, max(10.0, nan))`, ["False False 10.0","True True nan","False True 50.0","True False 10.0"], 0, "One NaN spoils the sum, and NaN is not equal to itself. `max` keeps the first because the comparison with NaN is False."],
  ["o", `columns = {"station": ["A", "B"], "minutes": [10, 40], "price": [1, 4]}
def with_columns(table, **new):
    old = dict(table)
    return {**table, **{k: f(old) for k, f in new.items()}}

try:
    with_columns(columns, a=lambda t: t["price"], b=lambda t: t["a"])
    print("ok")
except KeyError as e:
    print("missing", e)`, ["ok","missing 'b'","missing 'a'","missing 'price'"], 2, "All the new columns are calculated from the old table, so they do not see each other."],
  ["o", `steps = [("with", "cents", {"price"}), ("filter", None, {"minutes"}), ("select", None, {"station", "cents"})]
needed = set()
for kind, name, uses in reversed(steps):
    if kind == "select": needed = set(uses)
    elif kind == "filter": needed |= uses
    elif name in needed: needed = (needed - {name}) | uses
print(sorted(needed))`, ["['cents', 'minutes', 'station']","['cents', 'price', 'station']","['price', 'station']","['minutes', 'price', 'station']"], 3, "Walking backwards: cents is made of price, and the filter also needs minutes. This is projection pushdown."],
  ["o", `import heapq
done = [(7, "batch 1"), (4, "batch 2"), (5, "batch 3")]
heapq.heapify(done)
print([heapq.heappop(done)[1] for _ in range(3)])`, ["['batch 1', 'batch 2', 'batch 3']","['batch 2', 'batch 3', 'batch 1']","['batch 3', 'batch 2', 'batch 1']","['batch 2', 'batch 1', 'batch 3']"], 1, "Whoever is finished first comes first. That is why a streaming engine promises no order."],
  ["o", `calls = 0
def slow(m):
    global calls
    calls += 1
    return "long" if m > 30 else "short"

minutes = [10, 40, 10, 40, 40]
a = [slow(m) for m in minutes]
lookup = {m: slow(m) for m in set(minutes)}
print(calls, a == [lookup[m] for m in minutes])`, ["7 True","5 True","10 True","7 False"], 0, "Five calls for the list and two for the distinct values. A Python function per value is expensive, so reduce the calls or avoid it."],
  ["o", `left = [(3, "c"), (1, "a"), (2, "b")]
names = {1: "one", 2: "two", 3: "three"}
joined = [(k, names[k]) for k, _ in sorted(left, reverse=True)]
print(joined[:2], sorted(joined) == sorted((k, names[k]) for k, _ in left))`, ["[(1, 'one'), (2, 'two')] True","[(3, 'three'), (1, 'one')] False","[(3, 'three'), (2, 'two')] True","[(3, 'three'), (2, 'two')] False"], 2, "The same rows in another order: the first two differ, the sorted tables are equal. Tests should compare like this."],
  ["t", "Why is Polars often faster than pandas?", "Several reasons work together. It stores and reads by column, so a query touches only the columns it needs, and values side by side can be processed several at a time by the processor. The work is done in Rust threads without the GIL, so all cores help. In lazy mode an optimiser sees the whole query, moves filters to the file, drops unused columns and calculates common parts once. And the streaming engine works in batches that fit into the cache and need little memory. For small tables this hardly matters, and Python functions inside the query destroy most of the advantage."],
  ["t", "What is an expression in Polars, and what is it good for?", "An expression such as pl.col(\"price\") / pl.col(\"minutes\") is a description of a calculation, a tree of operators, without any data. It is given to a context, that is select, with_columns, filter or group_by with agg, and only then it runs. Because it is an object, I can store it, name it, build it in functions and test it. Because it is a tree, the optimiser can read which columns it needs, find common parts and move filters. A boolean column as in pandas is a finished result and tells nothing about its origin."],
  ["t", "Explain eager and lazy execution and when you use which.", "Eager means that each call is carried out at once and leaves a complete table, as in pandas or with read_parquet in Polars. This is pleasant for looking around in a notebook. Lazy means that calls only build a plan; collect or a sink starts it. In between an optimiser reduces the work, and wrong column names are found before any data is read. For pipelines and everything large I use lazy from scan to sink. For small tables and for exploring eager is fine, and one can switch with lazy() and collect()."],
  ["t", "How do you find out why a lazy query is slow?", "First I print the plan with explain and read it from the bottom: at the scan I expect a short list of columns and the filter. If the filter stands higher up, something blocks it, often map_elements or a window function. Then I look for Python functions, for sorts and joins that see more rows than necessary, and for a collect in the middle that ends the plan too early. I check the input too: a CSV cannot be skipped in parts, Parquet can. Then I measure with a part of the data, change one thing, and compare time and result."],
  ["t", "What changes in memory use with a streaming engine, and where are its limits?", "It does not load whole columns but sends batches of rows through all the steps. A filter remembers nothing, a mean by station only a sum and a count per group, so the need depends on the number of groups and not on the rows. Limits are steps that must see everything before the first output: a sort, an exact median, a join with a large table, or grouping by an almost unique key. For these the engine writes parts to the disk, which is slower. And collect still needs room for the result, so I use a sink for large results."],
  ["t", "After an update to Polars 2.0 some tests fail. What do you look at first?", "At the order of the rows. Since 2.0 the lazy engine streams by default, and group_by, join and unpivot promise no order, because batches are finished in any order. Tests that compare tables directly or take head without a sort then fail at random. I decide for each place whether the order matters. If yes, I add a sort by a unique key or maintain_order=True; if not, I compare with check_row_order=False. After that I read the upgrade guide for removed methods and changed types and run the old and the new version side by side on real data."],
  ["t", "How do null and NaN differ in Polars, and why does it matter?", "null says that a value is missing, and it exists in every type, also for integers and strings. NaN is a value of floating-point columns, the result of an undefined calculation. Aggregations skip null, but a NaN makes sum and mean NaN. fill_null does not change NaN, there is fill_nan for it. A comparison with null gives null, and filter keeps only True, so rows with null fall out of a condition and also out of its opposite. If I take data over from pandas, where NaN often stands for missing, I convert it on purpose and count the gaps before and after."],
  ["t", "A colleague wants to rewrite all pandas code in Polars. What do you say?", "I ask what hurts. Code that works on small data gains nothing and gets new bugs, and some libraries expect pandas. I would list the jobs by time and memory, take the worst one, and first check cheap improvements: Parquet instead of CSV, fewer columns, no apply. Then I replace the heavy step by a lazy query, with from_pandas and to_pandas at the edges, and compare the results on real data. New pipelines may start in Polars directly. After two or three such steps the team knows whether it is worth going on, and nobody had to stop everything."],
  ["t", "Compare Polars, DuckDB and Spark.", "Polars and DuckDB both run in one process on one machine, store by column, optimise the query, work in parallel and can spill to disk. Polars offers a Python API with expressions, DuckDB offers SQL and a database file; both read Parquet and exchange Arrow tables without much cost, so the taste of the team decides. Spark spreads the work over a cluster. That pays off when the data or the work no longer fits one machine, but it costs start-up time, shuffles over the network and operation. Many jobs that ran on Spark ten years ago fit on a single large machine today."],
  ["t", "What happens when you put a Python function into a Polars query?", "With map_elements the engine must create a Python object for each value, call the function under the GIL and convert the result back. The other cores wait, and the optimiser cannot see what the function does, so filters stay above it. The result type should be given as well, otherwise it is guessed. I first look for an expression: when/then/otherwise, the namespaces str, dt and list, replace_strict for dictionaries. If a library function works on whole arrays, map_batches passes a column at once. For something used all the time a plugin in Rust is worthwhile."],
  ["c", "A small expression", "Write the class `Col(name)` for descriptions. `Col(\"a\") + Col(\"b\")`, `Col(\"a\") * 2` and `Col(\"a\") > 5` give new expressions. `needs()` returns the set of column names used, and `run(table)` calculates a list from a table `{name: list}`. Creating an expression must not touch any data.", `class Col:
    def __init__(self, name):
        self.name = name

    def needs(self):
        return {self.name}

    def run(self, table):
        return table[self.name]`, `t = {"a": [1, 6, 9], "b": [10, 20, 30]}
assert Col("a").run(t) == [1, 6, 9] and Col("a").needs() == {"a"}
e = Col("a") * 2 + Col("b")
assert e.run(t) == [12, 32, 48], "operators can be combined"
assert e.needs() == {"a", "b"}
assert (Col("a") > 5).run(t) == [False, True, True]
assert (Col("a") > Col("b")).run(t) == [False] * 3
missing = Col("zzz") * 3
assert missing.needs() == {"zzz"}, "no table needed for this"`, `class Expr:
    def __init__(self, needs, f):
        self._needs, self._f = needs, f

    def needs(self):
        return set(self._needs)

    def run(self, table):
        n = len(next(iter(table.values())))
        return [self._f(table, i) for i in range(n)]

    def _with(self, other, op):
        if not isinstance(other, Expr):
            value = other
            other = Expr(set(), lambda t, i: value)
        return Expr(self._needs | other._needs, lambda t, i: op(self._f(t, i), other._f(t, i)))

    def __add__(self, o): return self._with(o, lambda x, y: x + y)
    def __mul__(self, o): return self._with(o, lambda x, y: x * y)
    def __gt__(self, o): return self._with(o, lambda x, y: x > y)

class Col(Expr):
    def __init__(self, name):
        super().__init__({name}, lambda t, i: t[name][i])`],
  ["c", "Mean in batches", "Write `streamed_mean(batches)`. `batches` is an iterator of lists of pairs `(key, value)`; a value can be `None` and is then skipped. Return `{key: mean}` sorted by key. Never keep more than one batch, and take each batch only once. A key with only `None` gets `None`.", `def streamed_mean(batches):
    means = []
    for batch in batches:
        means.append(sum(v for _, v in batch) / len(batch))
    return {"all": sum(means) / len(means)}`, `import weakref
class Batch(list): pass
alive = []
def source(*parts):
    for p in parts:
        b = Batch(p)
        alive.append(weakref.ref(b))
        yield b
        del b
assert streamed_mean(source([("B", 40), ("A", 10)], [("A", 20)], [("A", 60), ("C", None)])) == {"A": 30.0, "B": 40.0, "C": None}
assert list(streamed_mean(iter([[("b", 1)], [("a", 1)]]))) == ["a", "b"], "sorted by key"
assert streamed_mean(iter([])) == {}
assert streamed_mean(iter([[("a", 0)], [("a", None)]])) == {"a": 0.0}, "0 is a value, None is not"
big = ([("k", i) for i in range(n, n + 100)] for n in range(0, 10_000, 100))
assert streamed_mean(big) == {"k": 4999.5}`, `def streamed_mean(batches):
    total = {}
    for batch in batches:
        for key, value in batch:
            part = total.setdefault(key, [0, 0])
            if value is not None:
                part[0] += value
                part[1] += 1
    return {k: (s / n if n else None) for k, (s, n) in sorted(total.items())}`],
  ["c", "Push the filter down", "A plan is a list of steps in the order of running: `(\"scan\", [columns])`, `(\"with\", name, {used})`, `(\"filter\", text, {used})`, `(\"select\", [names])`. Write `optimise(plan)`: move each filter directly behind the scan if it uses only columns of the file, in their old order. Then reduce the columns of the scan to those that are needed (in the order of the file). Without a select all the columns stay. The given plan must not be changed.", `def optimise(plan):
    return plan`, `plan = [("scan", ["a", "b", "c", "d"]), ("with", "x", {"b"}), ("filter", "x > 1", {"x"}), ("filter", "a > 5", {"a"}), ("select", ["c", "x"])]
copy = list(plan)
assert optimise(plan) == [("scan", ["a", "b", "c"]), ("filter", "a > 5", {"a"}), ("with", "x", {"b"}), ("filter", "x > 1", {"x"}), ("select", ["c", "x"])]
assert plan == copy, "do not change the argument"
assert optimise([("scan", ["a", "b"]), ("filter", "b > 1", {"b"})]) == [("scan", ["a", "b"]), ("filter", "b > 1", {"b"})]
assert optimise([("scan", ["a", "b", "c"]), ("with", "y", {"b"}), ("select", ["a"])])[0] == ("scan", ["a"]), "y is never used, so b is not needed"
assert optimise([("scan", ["a", "b"]), ("filter", "a", {"a"}), ("filter", "b", {"b"}), ("select", ["a"])])[1:3] == [("filter", "a", {"a"}), ("filter", "b", {"b"})]`, `def optimise(plan):
    (_, columns), *steps = plan
    pushed = [s for s in steps if s[0] == "filter" and s[2] <= set(columns)]
    rest = [s for s in steps if s not in pushed]
    ordered = pushed + rest
    needed = set(columns)
    for step in reversed(ordered):
        if step[0] == "select":
            needed = set(step[1])
        elif step[0] == "filter":
            needed |= step[2]
        elif step[1] in needed:
            needed = (needed - {step[1]}) | step[2]
    if any(s[0] == "select" for s in steps):
        columns = [c for c in columns if c in needed]
    return [("scan", list(columns)), *ordered]`],
],
/* == end polars-lazy == */
/* == arrow-parquet == */
'arrow-parquet': [
  ["m", "Which question is a row-oriented store best for?", ["The mean of one column over all rows","Show one order with all its fields","Count the rows per station","The maximum of a column"], 1, "All fields of a record lie together. Analysis wants columns."],
  ["m", "Why do columns compress better than rows?", ["Values of the same kind lie together and resemble each other","They contain fewer values","They are always numbers","The file leaves out null rows"], 0, "Dictionary, run length and delta use exactly this."],
  ["m", "What is a row group in Parquet?", ["All rows with the same key","One column of the file","A folder of files","A horizontal slice of the table, within which the columns lie one after the other"], 3, "So the file can be written piece by piece and read in parallel."],
  ["m", "Where are the types and the minimum and maximum of each piece stored?", ["In a separate index file","In the first line","In the footer at the end of the file","In the name of the file"], 2, "A reader therefore begins at the end."],
  ["m", "A Parquet upload was cut off at 90 %. What can you read?", ["90 % of the rows","Practically nothing, the footer is missing","All the columns except the last","Everything, the rest is repaired"], 1, "Without the footer nobody knows what lies where."],
  ["m", "What does the dictionary encoding do?", ["It stores each different value once and small numbers in the column","It sorts the values","It translates column names","It encrypts texts"], 0, "Good for columns with few different values."],
  ["m", "A filter `day == 14` reads all the row groups although only one day is wanted. Most likely reason?", ["The file is too small","Parquet cannot filter","The rows are not sorted by day, so each group covers all the days","The column is an integer"], 2, "Min and max can only rule out a group whose range does not contain the value."],
  ["m", "What can minimum and maximum of a row group tell a reader?", ["That the value is certainly in it","At which position the value stands","How often the value occurs","That the value is certainly not in it"], 3, "That is enough to skip it."],
  ["m", "What is a good column for partitioning into folders?", ["The id of the ride","The month, because nearly every query names a period and there are few values","The price","Station, day and hour together"], 1, "Few values, used often, files large enough."],
  ["m", "What is the small files problem?", ["Small files cannot be compressed","Parquet has a minimum size of 1 GB","Opening many tiny files and reading their footers takes longer than reading the data","Small files lose their schema"], 2, "Better files from about 100 MB upwards."],
  ["m", "What is Apache Arrow at its heart?", ["A specification of how columns lie in memory","A database server","A file format for archives","A replacement for NumPy written in Java"], 0, "Libraries in many languages follow it, so data can be shared."],
  ["m", "How does Arrow mark a missing value in a column of whole numbers?", ["With NaN","With -1","With the text “null”","With a 0 bit in a separate bitmap"], 3, "The type stays int64. NumPy would need floats."],
  ["m", "How does Arrow store texts?", ["As Python objects","As one block of characters with a block of offsets","As numbers of equal length","As JSON"], 1, "Text i goes from offset i to offset i + 1."],
  ["m", "What does zero copy mean?", ["The data is deleted after sending","Only the first value is copied","The receiver uses the same memory, only address, length and type are passed on","The data is compressed before copying"], 2, "The size of the table plays no role."],
  ["m", "Why is a NumPy array that was taken from Arrow without a copy read-only?", ["Others may be looking at the same memory","NumPy arrays always are","Because it lies on the disk","To save memory for the flags"], 0, "For changes you need a copy."],
  ["m", "Which column cannot go to NumPy without a copy?", ["float64 without gaps","int32 without gaps","A slice of an int64 column","int64 with null values"], 3, "NumPy has no place for null, so it becomes float64 with NaN."],
  ["m", "One monthly file has the type `null` for `discount`, another `double`. How do you avoid it?", ["Fill gaps with the text “none”","Give a fixed schema when writing","Use CSV","Delete the column in January"], 1, "Without a schema the first data decides the type."],
  ["m", "Which type fits prices in Parquet?", ["double","string","decimal128(10, 2)","int8"], 2, "Floats cannot hold most cent amounts exactly."],
  ["m", "You must change the price of single rides all day long. Which store?", ["A database such as PostgreSQL","One Parquet file","An Arrow file","A CSV per ride"], 0, "Parquet files are written once and not changed."],
  ["m", "How do you write a Parquet file that others may be reading?", ["Write directly over the old one","Delete the old one first","Lock the folder with a text file","Write to a temporary name, then rename it with `os.replace`"], 3, "Readers then see either the old or the new file, never half of one."],
  ["o", `values = ["A", "A", "B", "A"]
words = list(dict.fromkeys(values))
print(words, [words.index(v) for v in values])`, ["['A', 'B'] [0, 0, 1, 0]","['A', 'B'] [0, 1, 2, 0]","['A', 'A', 'B', 'A'] [0, 0, 2, 0]","['B', 'A'] [1, 1, 0, 1]"], 0, "This is dictionary encoding: each word once, numbers in the column."],
  ["o", `from itertools import groupby
def runs(values): return [(k, len(list(g))) for k, g in groupby(values)]
mixed = "ABABAABB"
print(len(runs(mixed)), len(runs(sorted(mixed))))`, ["2 2","8 2","6 2","4 4"], 2, "A B A B AA BB are six runs. Sorted there are only two, so sorted data packs better."],
  ["o", `groups = [(1, 6), (7, 13), (14, 20), (14, 31)]
print([i for i, (lo, hi) in enumerate(groups) if lo <= 14 <= hi])`, ["[2]","[2, 3]","[1, 2, 3]","[3]"], 1, "Both ranges could contain the 14th, so both must be read."],
  ["o", `import random
days = [d for d in range(1, 31) for _ in range(100)]
def to_read(rows, day, size=300):
    parts = [rows[i:i + size] for i in range(0, len(rows), size)]
    return sum(min(p) <= day <= max(p) for p in parts), len(parts)

a = to_read(days, 14)
random.Random(1).shuffle(days)
print(a, to_read(days, 14))`, ["(1, 30) (1, 30)","(10, 10) (10, 10)","(1, 10) (1, 10)","(1, 10) (10, 10)"], 3, "Three days per group when sorted. Shuffled, each group spans almost the whole month."],
  ["o", `chars, offsets = b"OakPineElm", [0, 3, 3, 7, 10]
known = [1, 0, 1, 1]
print([chars[offsets[i]:offsets[i + 1]].decode() if known[i] else None for i in range(4)])`, ["['Oak', None, 'Pine', 'Elm']","['Oak', '', 'Pine', 'Elm']","['Oak', 'Pine', 'Elm', None]","['Oak', None, 'Elm', 'Pine']"], 0, "The offsets give the borders, the bitmap says that the second text is null and not empty."],
  ["o", `table = [("t1", "A", 47), ("t2", "A", 12), ("t3", "B", 30)]
rows = [v for row in table for v in row]
columns = [v for col in zip(*table) for v in col]
print(rows[2::3] == columns[6:], columns[3:6])`, ["False ['A', 'A', 'B']","True ['A', 'A', 'B']","True ['t1', 't2', 't3']","False [47, 12, 30]"], 1, "By row the minutes are every third value, by column one connected piece."],
  ["o", `data = bytearray(b"47123055")
view = memoryview(data)[2:4]
data[2:4] = b"99"
print(bytes(view), view.obj is data)`, ["b'12' True","b'12' False","b'99' True","b'99' False"], 2, "A slice of a memoryview is no copy. It sees the change, because it is the same memory."],
  ["o", `view = memoryview(b"abc")
try:
    view[0] = 120
    print("changed")
except TypeError as e:
    print(e)`, ["changed","'bytes' object does not support item assignment","index out of range","cannot modify read-only memory"], 3, "bytes cannot be changed, and neither can a view of them. Arrow buffers behave alike."],
  ["o", `times = [1000, 1003, 1004, 1009]
delta = [times[0]] + [b - a for a, b in zip(times, times[1:])]
back, now = [], 0
for d in delta:
    now += d
    back.append(now)
print(delta, back == times)`, ["[1000, 3, 1, 5] True","[1000, 1003, 1004, 1009] True","[3, 1, 5] False","[1000, 3, 1, 5] False"], 0, "Growing values become small differences, and those need few bits."],
  ["o", `print(365 * 300, 12 * 1, round(4_000_000_000 / (365 * 300) / 1000), "KB")`, ["109500 12 365 KB","109500 12 37 KB","10950 12 37 KB","109500 12 370 KB"], 1, "By day and station 4 GB become files of about 37 KB. By month there are twelve files."],
  ["o", `def footer_first(file):
    size = int.from_bytes(file[-4:], "little")
    return file[-4 - size:-4]

file = b"DATA" * 3 + b"FOOT" + (4).to_bytes(4, "little")
print(footer_first(file), footer_first(file[:-1] + b"\\x00") == b"FOOT", len(file))`, ["b'DATA' False 20","b'FOOT' False 16","b'FOOT' True 20","b'FOOT' False 20"], 2, "The last four bytes give the length of the footer. The highest byte was 0 already, so the second file is the same."],
  ["o", `zips = ["01067", "80331"]
as_numbers = [int(z) for z in zips]
print([str(n) for n in as_numbers] == zips, as_numbers)`, ["True [1067, 80331]","False [01067, 80331]","True ['01067', '80331']","False [1067, 80331]"], 3, "The zero in front is lost and does not come back. Zip codes are texts, and the schema should say so."],
  ["t", "Why is Parquet so much better than CSV for analysis?", "Parquet stores columns together, so a query reads only those it needs, while a CSV must be read from the first to the last character. Equal and similar values lie side by side, so dictionary, run-length and delta encoding plus compression shrink the file, often to a fifth. The file contains types, so nothing has to be parsed from text or guessed. The footer holds minimum and maximum for each row group, so a reader can skip whole groups for a filter. CSV remains useful for people and old systems, and because it can be opened everywhere."],
  ["t", "Explain the structure of a Parquet file and how a reader uses it.", "The table is cut into row groups of perhaps a million rows. In each row group the columns lie one after the other as column chunks, and a chunk consists of pages that are encoded and compressed one by one. At the end stands the footer with the schema and, for each chunk, position, size, minimum, maximum and number of nulls. The reader first reads the footer, then decides which columns it needs and which row groups the filter can rule out, and finally fetches exactly these byte ranges, also from object storage and on several threads."],
  ["t", "What does predicate pushdown need to be effective in Parquet?", "It needs statistics that can rule something out. A reader compares the filter with minimum and maximum of each row group and skips the groups whose range does not contain the value. This works when the data is sorted or at least clustered by the filtered column, because the ranges then hardly overlap. In random order each group covers the whole range and nothing is skipped. The row groups must also not be too large, since a single one cannot be skipped in part. For ids with random values bloom filters help. And the filter must be a plain comparison, not a Python function."],
  ["t", "How would you lay out ten years of sensor data as files?", "I first ask for the most frequent queries. Mostly they name a period and then a sensor. So I partition by year and month, which gives folders with few values, and sort within the files by sensor and time, or by day and sensor, so that row groups can be skipped. I aim at files between 100 MB and 1 GB and row groups of around a million rows, with zstd and a fixed schema with real timestamps in UTC. New data is written daily into small files, and a job joins them into large ones once a week. I do not partition by sensor."],
  ["t", "What is Apache Arrow, and how does it differ from Parquet?", "Arrow is a specification for columns in memory: a block of values, a bitmap for missing values, and offsets for texts. Every value can be reached directly, so programs calculate on it without unpacking. Parquet is a file format that is encoded and compressed to be small and readable in parts; it must be decoded before calculating. They belong together: Parquet on the disk is decoded into Arrow in memory. Arrow also has a file format, IPC or Feather, which is larger than Parquet but can be mapped into memory and used at once."],
  ["t", "What does zero copy mean between libraries, and where does it end?", "Libraries that use the Arrow layout pass on only the address, length and type of a column, in Python through the PyCapsule interface with __arrow_c_stream__. So Polars, DuckDB and pyarrow can use the same memory, no matter how large the table is. It ends where the layout differs: whole numbers with null have no NumPy counterpart and become floats, texts become Python objects in classic pandas, and columns in several pieces must be joined. The shared memory is read-only, and a small slice can keep a large block alive. With zero_copy_only=True I make hidden copies visible."],
  ["t", "A query on a folder of Parquet files is slow. How do you proceed?", "I look at the layout before the engine. I count the files and their sizes, because thousands of small ones cost more in opening than in reading. I check whether the query names only the columns it needs. Then I read the metadata: if minimum and maximum of the filtered column overlap in all row groups, the data is not sorted by it. I also look whether there is only one giant row group, and whether a filter is hidden in a function. The remedy is mostly to write the data again: sorted, with reasonable sizes and partitions. After that I measure the same query again."],
  ["t", "Why should you give a schema when writing Parquet?", "Without it the types come from the values that happen to be in this batch. A month with only missing values gives the type null, zip codes turn into numbers and lose zeros, a whole number with one gap becomes a float. Such files do not fit together later, and the error appears months afterwards in a report. With a fixed schema a deviation fails on the day of writing, where it can be repaired. I use decimals for money, timestamps with a time zone, and dictionary types for texts with few values. The schema stands in the code and is reviewed like any interface."],
  ["t", "When is a database the better choice than Parquet files?", "When single rows are inserted, changed or deleted, when several writers work at the same time, when transactions, constraints or fast access by a key are needed. Parquet files are written once; a change of one value means writing the file again, and two writers can overwrite each other. A row store such as PostgreSQL finds one order with all its fields quickly. For large scans Parquet is cheaper and faster. Often both are combined: the application works on the database, and a regular export as Parquet serves the analysis without disturbing it. Table formats such as Iceberg add transactions to files."],
  ["t", "How do you choose between partitioning and sorting?", "Partitioning puts rows with the same value into a folder of their own, so other values are not even opened, and a whole partition can be replaced. It suits columns with few values that nearly every query uses, mostly a date. Each additional partition column multiplies the number of files, and with many values it produces tiny ones. Sorting works within a file: rows with near values lie together, so statistics can skip row groups, and compression improves. It suits columns with many values such as customer or station. So I partition by month and sort by the next most important filter."],
  ["c", "Dictionary and runs", "Write `encode(values)` and `decode(words, runs)`. `encode` returns `(words, runs)`: `words` contains each different value once in the order of first appearance, `runs` is a list of `(index, length)` for equal neighbours. `None` is an ordinary value here. `decode(*encode(v)) == v` must hold.", `def encode(values):
    return sorted(set(values)), [(0, len(values))]

def decode(words, runs):
    return [words[i] for i, n in runs for _ in range(n)]`, `assert encode(["B", "B", "A", "B"]) == (["B", "A"], [(0, 2), (1, 1), (0, 1)])
assert encode([]) == ([], []) and decode([], []) == []
for v in (["x"], [None, None, "a", None], list("mississippi"), [1] * 1000):
    assert decode(*encode(v)) == v, v
assert len(encode([1] * 1000)[1]) == 1
assert len(encode(sorted("mississippi"))[1]) == 4`, `def encode(values):
    number, runs = {}, []
    for v in values:
        i = number.setdefault(v, len(number))
        if runs and runs[-1][0] == i:
            runs[-1] = (i, runs[-1][1] + 1)
        else:
            runs.append((i, 1))
    return list(number), runs

def decode(words, runs):
    return [words[i] for i, n in runs for _ in range(n)]`],
  ["c", "Skip what cannot match", "`groups` is a list of dicts `{column: (min, max)}`, one per row group; `(None, None)` means that the column contains only null there. Write `candidates(groups, filters)`. `filters` is a list of `(column, op, value)` with op one of `\"==\"`, `\"<\"`, `\">\"`, all of which must hold. Return the indices of the groups that could contain a matching row. A column without statistics (not in the dict) can never rule out a group.", `def candidates(groups, filters):
    return list(range(len(groups)))`, `g = [{"day": (1, 6), "m": (5, 90)}, {"day": (7, 13), "m": (1, 30)}, {"day": (14, 20), "m": (40, 80)}, {"day": (None, None)}]
assert candidates(g, [("day", "==", 14)]) == [2]
assert candidates(g, [("day", ">", 13)]) == [2], "13 is the largest day of group 1, and 13 > 13 is false"
assert candidates(g, [("day", "<", 7)]) == [0], "the smallest day of group 1 is 7"
assert candidates(g, [("m", ">", 85)]) == [0, 3], "group 3 has no statistics for m"
assert candidates(g, [("day", ">", 5), ("m", "<", 40)]) == [0, 1]
assert candidates(g, []) == [0, 1, 2, 3]
assert candidates(g, [("day", "==", 6)]) == [0]`, `def candidates(groups, filters):
    def possible(stats, column, op, value):
        if column not in stats:
            return True
        low, high = stats[column]
        if low is None:
            return False
        return {"==": low <= value <= high, "<": low < value, ">": high > value}[op]
    return [i for i, stats in enumerate(groups) if all(possible(stats, *f) for f in filters)]`],
  ["c", "Texts in two blocks", "Write the class `Texts(values)`, a column of texts like in Arrow. It keeps only `chars` (all the texts as UTF-8, `bytes`), `offsets` (list, one longer than the column) and `known` (list of 0 and 1). `len(column)` and `column[i]` (a text or `None`, also with a negative index, `IndexError` outside) work. `column.slice(start, length)` gives a new `Texts` that shares the same `chars` object.", `class Texts:
    def __init__(self, values):
        self.values = values
    def __len__(self):
        return len(self.values)
    def __getitem__(self, i):
        return self.values[i]
    def slice(self, start, length):
        return Texts(self.values[start:start + length])`, `c = Texts(["Oak", None, "Bäume", ""])
assert c.chars == "OakBäume".encode() and c.offsets == [0, 3, 3, 9, 9] and list(c.known) == [1, 0, 1, 1]
assert len(c) == 4 and [c[i] for i in range(4)] == ["Oak", None, "Bäume", ""], "ä needs two bytes"
assert c[-1] == "" and c[-2] == "Bäume"
try: c[4]
except IndexError: pass
else: assert False, "IndexError expected"
s = c.slice(1, 2)
assert len(s) == 2 and s[0] is None and s[1] == "Bäume" and s.chars is c.chars, "no copy of the characters"
assert len(Texts([])) == 0 and Texts([]).offsets == [0]`, `class Texts:
    def __init__(self, values):
        parts = [b"" if v is None else v.encode() for v in values]
        self.chars, self.offsets = b"".join(parts), [0]
        for p in parts:
            self.offsets.append(self.offsets[-1] + len(p))
        self.known = [int(v is not None) for v in values]

    def __len__(self):
        return len(self.known)

    def __getitem__(self, i):
        n = len(self)
        if not -n <= i < n:
            raise IndexError(i)
        i %= n
        return self.chars[self.offsets[i]:self.offsets[i + 1]].decode() if self.known[i] else None

    def slice(self, start, length):
        new = object.__new__(Texts)
        new.chars = self.chars
        new.known = self.known[start:start + length]
        new.offsets = self.offsets[start:start + length + 1]
        return new`],
],
/* == end arrow-parquet == */
/* == matplotlib-seaborn == */
'matplotlib-seaborn': [
  ["m", "What is an Axes in Matplotlib?", ["The x axis","One chart with its own coordinate system on a figure","The window of the program","A list of all lines"], 1, "A figure can hold several of them. The x axis alone is called `ax.xaxis`."],
  ["m", "Where must the value axis of a bar chart begin?", ["At 0","At the smallest value","At 90 % of the smallest value","It does not matter if the numbers stand there"], 0, "A bar says its value by its length."],
  ["m", "For which chart may the axis be cut off, if it is clearly labelled?", ["Stacked bars","Bars","Histogram","Line"], 3, "A line speaks by position and slope and claims no length."],
  ["m", "What is the lie factor?", ["The number of wrong values in a chart","The share of missing data","The change in the picture divided by the change in the data","The size of the figure in inches"], 2, "It ought to be 1. Edward Tufte introduced the term."],
  ["m", "Why is `ax.set_title(…)` better than `plt.title(…)` in a function?", ["It is faster","`plt.title` writes on the hidden current axes, which may be another chart","`plt.title` is deprecated","`ax.set_title` allows longer texts"], 1, "Global state surprises you as soon as two charts exist."],
  ["m", "A job creates 300 figures with `plt.subplots()` and saves them. What is missing?", ["`plt.close(fig)` after saving","`plt.show()`","`gc.collect()`","`fig.clear_all()`"], 0, "pyplot keeps each figure until it is closed. Or use `Figure()` directly."],
  ["m", "Which chart shows the relation of two numeric quantities?", ["Pie chart","Histogram","Lying bars","Scatter plot"], 3, "One point for each observation."],
  ["m", "Why are pie charts with many slices poor?", ["They need colours","They cannot show percentages","The eye compares angles and areas badly, but lengths well","Matplotlib draws them slowly"], 2, "Sorted bars show the same better."],
  ["m", "The mean is 24 minutes, but hardly any ride takes 24 minutes. What is likely?", ["The mean was calculated wrongly","The distribution has two humps","All values are equal","The data is sorted"], 1, "Look at the histogram before trusting a mean."],
  ["m", "What does `sns.barplot(df, x=\"weather\", y=\"minutes\")` show?", ["The mean of minutes per weather with a 95 % confidence interval","The number of rows per weather","The sum of minutes per weather","The largest value per weather"], 0, "For counting there is `countplot`."],
  ["m", "What does a 95 % confidence interval of the mean say?", ["95 % of the values lie in it","The mean is 95 % right","5 % of the data is missing","How certain the mean is; it shrinks with more observations"], 3, "The spread of the values is something else."],
  ["m", "What does Seaborn expect most of the time?", ["A table with one column per month","A nested dictionary","A tidy table: one row per observation, one column per variable","A NumPy array with three dimensions"], 2, "`melt` turns a wide table into a tidy one."],
  ["m", "What is the difference between `histplot` and `displot`?", ["`displot` is the old name","`histplot` draws on a given axes, `displot` creates its own figure with a grid","`histplot` works only with integers","`displot` cannot use colours"], 1, "Axes-level and figure-level functions."],
  ["m", "Which colour scale fits “deviation from the average”?", ["A rainbow","Seven random colours","One that becomes evenly brighter","A two-sided one with the middle at 0"], 3, "For example `RdBu` with limits of equal size on both sides."],
  ["m", "Why should colour never carry the meaning alone?", ["Some readers cannot tell the colours apart, and prints may be grey","Colours make the file larger","Matplotlib knows only ten","Colours are forbidden in reports"], 0, "Add names, markers or different brightness."],
  ["m", "What is wrong with two y axes in one chart?", ["Matplotlib cannot do it","The legend disappears","By choosing the scales any two curves can be made to run together","Both axes must begin at 0"], 2, "Two charts below each other with the same time axis are honest."],
  ["m", "How does Matplotlib draw a line through data with NaN in the middle?", ["It raises an error","It interrupts the line there","It draws the value 0","It connects the neighbours"], 1, "So the gap stays visible. Dropping the rows would hide it."],
  ["m", "What is a good title?", ["“Chart 3”","“Rides by weather”","“Data 2026, final”","“Rain halves the rides at the weekend”"], 3, "The statement, not the subject."],
  ["m", "What does the backend `Agg` do?", ["It paints into memory, without a screen","It opens a faster window","It draws only in grey","It sends charts to the browser"], 0, "Right for servers, tests and jobs."],
  ["m", "How do you test a function that draws?", ["Compare the pixels with a stored picture on each computer","It cannot be tested","Hand over an axes and ask the objects: heights, title, limits","Look at it once a month"], 2, "Fonts differ between computers, the objects do not."],
  ["o", `def lie(old, new, bottom):
    picture = (new - bottom) / (old - bottom) - 1
    return round(picture / (new / old - 1))
print(lie(100, 110, 0), lie(100, 110, 90), lie(100, 110, 95))`, ["1 2 3","0 10 20","1 10 20","1 90 95"], 2, "From 0 the factor is 1. The closer the axis begins to the data, the larger the exaggeration."],
  ["o", `side = 1
value = 2
print((side * value) ** 2, round((side * value ** 0.5) ** 2, 10))`, ["4 2.0","2 2.0","4 4.0","2 4.0"], 0, "Twice as high and twice as wide is four times the area. For twice the area the side grows by the root of 2."],
  ["o", `import statistics
minutes = [10] * 8 + [90] * 2
m = statistics.mean(minutes)
print(m, statistics.median(minutes), sum(abs(x - m) < 10 for x in minutes))`, ["26 26 10","26 10.0 0","50 10.0 0","26 10.0 8"], 1, "No ride is near the mean. The median describes at least the larger group."],
  ["o", `values = [1, 9, 11, 19, 21, 29]
def bins(width):
    out = {}
    for v in values:
        out[v // width * width] = out.get(v // width * width, 0) + 1
    return list(out.values())
print(bins(10), bins(5), bins(30))`, ["[2, 2, 2] [1, 1, 1, 1, 1, 1] [3, 3]","[3, 3] [2, 2, 2] [6]","[1, 1, 1, 1, 1, 1] [2, 2, 2] [6]","[2, 2, 2] [1, 1, 1, 1, 1, 1] [6]"], 3, "The same values, three pictures. The width of the bins is a decision."],
  ["o", `class State:
    current = None
def subplots(name):
    State.current = {"name": name, "title": ""}
    return State.current
def title(text): State.current["title"] = text

a = subplots("a")
b = subplots("b")
title("Rides")
print(repr(a["title"]), repr(b["title"]))`, ["'Rides' ''","'Rides' 'Rides'","'' 'Rides'","'' ''"], 2, "This is how pyplot works: the last axes created is the current one."],
  ["o", `wide = {"sun": {"Apr": 700, "May": 800}, "rain": {"Apr": 280}}
tidy = [(w, m, n) for w, months in wide.items() for m, n in months.items()]
print(len(tidy), tidy[2])`, ["3 ('rain', 'Apr', 280)","2 ('rain', 'Apr', 280)","3 ('sun', 'May', 800)","4 ('rain', 'May', None)"], 0, "One row per observation. This is what `melt` does."],
  ["o", `def stretched(values):
    lo, hi = min(values), max(values)
    return [(v - lo) / (hi - lo) for v in values]
print(stretched([980, 1000, 1020]) == stretched([3, 50, 97]), stretched([5, 0, 10]))`, ["False [0.5, 0.0, 1.0]","True [0.5, 0.0, 1.0]","True [5.0, 0.0, 10.0]","False [1.0, 0.0, 0.5]"], 1, "On its own axis each rising curve looks alike. Two y axes prove nothing."],
  ["o", `import math
def interval(sd, n): return round(1.96 * sd / math.sqrt(n), 2)
print(interval(10, 100), interval(10, 10_000))`, ["1.96 1.96","0.2 0.02","19.6 1.96","1.96 0.2"], 3, "A hundred times as many rides, a tenth of the interval. The spread of 10 stays the same."],
  ["o", `inches, dpi = (8, 4), 150
print([side * dpi for side in inches], inches[0] / inches[1])`, ["[1200, 600] 2.0","[800, 400] 2.0","[158, 154] 2.0","[1200, 600] 0.5"], 0, "Pixels = inches × dpi. More dpi makes it sharper, the proportions stay."],
  ["o", `rides = [("sun", 30), ("rain", 10), ("sun", 50), ("sun", 40)]
count, mean = {}, {}
for w, m in rides: count.setdefault(w, []).append(m)
mean = {w: sum(v) / len(v) for w, v in count.items()}
print(mean, {w: len(v) for w, v in count.items()})`, ["{'sun': 120.0, 'rain': 10.0} {'sun': 3, 'rain': 1}","{'sun': 3, 'rain': 1} {'sun': 40.0, 'rain': 10.0}","{'sun': 40.0, 'rain': 10.0} {'sun': 3, 'rain': 1}","{'sun': 40.0, 'rain': 10.0} {'sun': 4, 'rain': 4}"], 2, "The first is what `barplot` draws, the second `countplot`. They are confused again and again."],
  ["o", `import statistics as st
x = [10, 8, 13, 9, 11, 14, 6, 4, 12, 7, 5]
y1 = [8.04, 6.95, 7.58, 8.81, 8.33, 9.96, 7.24, 4.26, 10.84, 4.82, 5.68]
y2 = [9.14, 8.14, 8.74, 8.77, 9.26, 8.10, 6.13, 3.10, 9.13, 7.26, 4.74]
print(round(st.mean(y1), 1) == round(st.mean(y2), 1), round(st.correlation(x, y1), 2), round(st.correlation(x, y2), 2))`, ["False 0.82 0.12","True 0.82 0.82","True 0.82 0.0","True 1.0 1.0"], 1, "Two of Anscombe’s tables: equal mean and correlation. One is a cloud along a line, the other a clear curve. Draw it."],
  ["o", `open_figures = []
class Figure: pass
def subplots():
    f = Figure()
    open_figures.append(f)
    return f
def close(f): open_figures.remove(f)

for i in range(5):
    fig = subplots()
    if i % 2: close(fig)
del fig
print(len(open_figures))`, ["0","2","5","3"], 3, "`del fig` does not help, for the list still holds the figure. pyplot has such a list too."],
  ["t", "Explain Figure, Axes and Artist in Matplotlib.", "The Figure is the whole sheet with its size in inches and the method savefig. An Axes is one chart on it with its own coordinate system, title and labels; a figure can contain many. Everything visible is an Artist: lines, bars, texts, the axis itself. They form a tree that is painted only at saving or showing. This is practical, since objects can still be changed after creation and be asked in tests. I create figure and axes with plt.subplots and write functions that receive an axes, so they can be used alone or as one part of a larger figure."],
  ["t", "What is the difference between the pyplot interface and the object interface?", "pyplot keeps a hidden current figure and current axes, and calls such as plt.plot or plt.title go there. This is short and useful in a notebook. In programs it is global state: when another function opens a figure, the title lands on the wrong chart, and with several threads users get each other’s content. With the object interface I hold fig and ax explicitly and call their methods. On servers I even create Figure directly without pyplot, because pyplot keeps every figure until it is closed, which fills the memory in long jobs."],
  ["t", "How do you decide which chart to use?", "I first write down the sentence that the reader should take away, and derive the question from it. Development over time gets a line, a comparison of categories gets sorted bars that start at 0, the relation of two quantities a scatter plot, and a spread a histogram or box plot. Parts of a whole I show as bars rather than as a pie. If there are many lines, I highlight one or draw small charts with a common scale. If it is only two numbers, I write a sentence. And I look at the distribution before I summarise it as a mean."],
  ["t", "When is a cut axis misleading, and when is it fine?", "With bars it is always misleading, because the length of the bar stands for the value. If the axis begins just below the smallest value, a difference of four per cent looks like a factor of five. The size of the lie can be measured as the change in the picture divided by the change in the data. For lines and points the value is read from the position, so a range that suits the topic is useful, for example body temperature from 35 degrees. Then I label it clearly. If a small difference is the message, I draw the difference itself."],
  ["t", "What do the error bars of Seaborn mean, and how can they be misunderstood?", "By default barplot and pointplot show the mean and its 95 per cent confidence interval, estimated by bootstrapping. It tells how certain the mean is, and it becomes shorter with more observations. Many readers believe that 95 per cent of the values lie in it, which is wrong; for this one shows the standard deviation or a percentile interval with errorbar=\"sd\" or (\"pi\", 95). The interval is random in the last digits, so I set seed for reproducible pictures. I always write below the chart what the line means and how many observations are behind it."],
  ["t", "What does tidy data mean, and why does Seaborn want it?", "In tidy data each row is one observation and each column one variable: weather, month, number of rides. In a wide table the months are columns, so the variable month is hidden in the names. Seaborn assigns columns to roles such as x, y, hue and col, groups by them and calculates, and this works only if each variable is a column of its own. With pandas melt turns wide into tidy, pivot goes back. For people a wide table is often easier to read, so I keep the tidy one for calculating and drawing and the wide one for display."],
  ["t", "A nightly job that writes hundreds of charts runs out of memory. What do you check?", "Most likely the figures are never closed. plt.subplots registers each figure with pyplot, which keeps it alive even if my variable is gone, and Matplotlib warns after twenty open ones. I close with plt.close(fig) in a finally block or use matplotlib.figure.Figure directly, which nobody else holds. I also check that the backend is Agg, that no axes are collected in lists, and that enormous scatter plots are reduced before drawing, since each vector file contains every point. A loop over ten stations with the number of open figures printed shows it quickly."],
  ["t", "How do you make charts accessible?", "I never let colour alone carry the meaning, because a part of the readers cannot tell red from green: names stand directly at the lines, markers and line styles differ, and the colours differ in brightness too. For ordered values I use an evenly brighter scale such as viridis, for deviations a two-sided one with a neutral middle. The text is large enough for the place where it is shown, and the contrast is sufficient. The title states the message, and on web pages I add a text alternative and offer the data as a table."],
  ["t", "How do you test and automate charts?", "I separate calculating from drawing. The numbers are tested as ordinary data. The drawing function takes an axes and the data, and in the test I give it an axes of a Figure without a window and ask the objects: heights of the bars, title, labels, whether the axis begins at 0. Comparing pixels is fragile, because fonts and versions change them, so I use it only for a few important pictures with a tolerance and fixed versions. In jobs I use Agg, fixed sizes, a seed for bootstrapped intervals, and close each figure."],
  ["t", "You are shown a chart with two y axes whose curves run in parallel. What do you say?", "The parallel course proves nothing, because the author chose both scales, and with a suitable choice any two rising curves lie on top of each other. The points where they cross mean nothing either. I ask what the message should be. To compare the development, I set both to 100 at the beginning and draw them on one axis, or I draw two charts below each other with the same time axis. To show a relation, I use a scatter plot. And I add that a correlation is no proof of a cause; the season can drive both."],
  ["c", "Honest axis", "Write `axis(kind, values)` that returns `(bottom, top)`. For `\"bar\"`: the axis contains 0 (also with negative values). For `\"line\"`: from the smallest to the largest value with a margin of 5 % of the range on both sides; if all values are equal, 1 above and below. For bars the end that is not 0 gets 5 % of the whole length as a margin, and an end that is 0 gets none. `None` values are skipped, and without values the result is `(0, 1)`.", `def axis(kind, values):
    return min(values), max(values)`, `assert axis("bar", [980, 1000]) == (0, 1050)
assert axis("bar", [-100, 100]) == (-110, 110)
assert axis("bar", [-200, -100]) == (-210, 0)
assert axis("line", [980, None, 1080]) == (975, 1085)
assert axis("line", [7, 7]) == (6, 8)
assert axis("line", [None]) == (0, 1) and axis("bar", []) == (0, 1)`, `def axis(kind, values):
    values = [v for v in values if v is not None]
    if not values:
        return 0, 1
    low, high = min(values), max(values)
    if kind == "line":
        margin = (high - low) * 5 / 100 or 1
        return low - margin, high + margin
    low, high = min(low, 0), max(high, 0)
    margin = (high - low) * 5 / 100
    return (low - margin if low else 0), (high + margin if high else 0)`],
  ["c", "Histogram with given edges", "Write `histogram(values, edges)`. Return a list with the number of values per bin. Bin i goes from `edges[i]` (included) to `edges[i + 1]` (not included); only the last bin includes its right edge too. Values outside and `None` are not counted. The function also returns how many were left out: `(counts, outside)`.", `def histogram(values, edges):
    counts = [0] * (len(edges) - 1)
    for v in values:
        counts[0] += 1
    return counts, 0`, `assert histogram([0, 4, 5, 9, 10], [0, 5, 10]) == ([2, 3], 0), "10 belongs to the last bin"
assert histogram([-1, 3, 11, None], [0, 5, 10]) == ([1, 0], 3)
assert histogram([], [0, 1, 2, 3]) == ([0, 0, 0], 0)
assert histogram([1, 2, 50, 99], [0, 10, 100]) == ([2, 2], 0), "bins may have different widths"
import random
v = [random.Random(1).random() for _ in range(1000)]
c, out = histogram(v, [0, .25, .5, .75, 1])
assert sum(c) == 1000 and out == 0`, `from bisect import bisect_right

def histogram(values, edges):
    counts, outside = [0] * (len(edges) - 1), 0
    for v in values:
        if v is None or not edges[0] <= v <= edges[-1]:
            outside += 1
        else:
            counts[min(bisect_right(edges, v) - 1, len(counts) - 1)] += 1
    return counts, outside`],
  ["c", "Tidy and back", "Write `melt(rows, id_vars)` and `pivot(rows, index, columns, values)`. `melt` turns `[{\"weather\": \"sun\", \"Apr\": 700, \"May\": 800}]` with `id_vars=[\"weather\"]` into `[{\"weather\": \"sun\", \"variable\": \"Apr\", \"value\": 700}, …]`, row by row, in the order of the columns. `pivot` goes back to one dict per index value (order of first appearance); missing combinations are `None`. Two values for the same cell raise `ValueError`.", `def melt(rows, id_vars):
    return rows

def pivot(rows, index, columns, values):
    return rows`, `wide = [{"weather": "sun", "Apr": 700, "May": 800}, {"weather": "rain", "Apr": 280, "May": 220}]
tidy = melt(wide, ["weather"])
assert tidy[0] == {"weather": "sun", "variable": "Apr", "value": 700} and len(tidy) == 4
assert tidy[2] == {"weather": "rain", "variable": "Apr", "value": 280}
assert pivot(tidy, "weather", "variable", "value") == wide
assert pivot(tidy[:3], "weather", "variable", "value")[1] == {"weather": "rain", "Apr": 280, "May": None}
try: pivot(tidy + tidy[:1], "weather", "variable", "value")
except ValueError: pass
else: assert False, "two values for one cell"`, `def melt(rows, id_vars):
    return [{**{k: row[k] for k in id_vars}, "variable": name, "value": value}
            for row in rows for name, value in row.items() if name not in id_vars]

def pivot(rows, index, columns, values):
    names = list(dict.fromkeys(r[columns] for r in rows))
    out, seen = {}, set()
    for r in rows:
        cell = (r[index], r[columns])
        if cell in seen:
            raise ValueError(f"two values for {cell}")
        seen.add(cell)
        out.setdefault(r[index], {index: r[index], **dict.fromkeys(names)})[r[columns]] = r[values]
    return list(out.values())`],
],
/* == end matplotlib-seaborn == */
};
