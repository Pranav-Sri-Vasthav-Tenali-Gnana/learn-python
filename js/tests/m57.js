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
};
