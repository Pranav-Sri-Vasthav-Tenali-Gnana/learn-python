import { lesson } from '../mk.js';

export default {
/* == pandas-foundations == */
'pandas-foundations': lesson({
  min: 35,
  learn: ["Say what Series, DataFrame and Index consist of","Predict the result of a calculation between two Series","Explain where NaN comes from and why whole numbers become decimals","Name the dtypes, and what changes for text with pandas 3","Read a file without losing zeros, dates or a country","Get an overview of an unknown table in five calls"],
  met: ["Input", "Operation", "Result"],
  boxes: [["ser","The Series","doc","values and labels"],["df","The DataFrame","db","columns with one index"],["idx","The Index","search","finds and aligns"],["file","The file","tool","CSV, Parquet"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "A fruit stall", h: "What does an array not know?", 
      p: ["A fruit stall keeps three lists: names, prices and what is in stock. As NumPy arrays these are three separate things. If you sort the prices, the names stay where they are. If tomorrow the pears are missing, all the positions behind them move, and `price[2]` is suddenly another fruit. An array knows positions, but it does not know what stands there. It also has only **one** type, so names and prices do not fit into the same table.",
          "pandas adds exactly that: names for rows and columns, and a type of its own for each column. The table is called `DataFrame`, a single column `Series`, and the labels at the edge `Index`. Inside there are still arrays, so everything from the module “NumPy” stays true, including the speed. But the labels are more than decoration. pandas uses them in **every** calculation, also when you do not think of it, and that is the source of its strength and of its most frequent surprises."],
      c: ["key","pandas = arrays with labels, and every calculation goes by the labels."], on: ["df"], o: {"mem":{"l":"A fruit stall","c":["names, prices, stock as three arrays","one table with labels","df.loc[\"pears\", \"price\"]"],"hl":[2]}},
      f: [["df","mem","good","one table with labels"]], note: "df = pd.DataFrame({\"price\": [2.5, 3, 4], \"stock\": [10, 4, 7]}, index=[\"apples\", \"pears\", \"plums\"])", m: ["names, prices, stock as three arrays","one table with labels","df.loc[\"pears\", \"price\"]"] },
    { tag: "CONCEPT", n: "The Series", h: "What is a single column?", 
      p: ["A Series is a pair: an array of values and an Index of the same length. `s = pd.Series({\"apples\": 10, \"pears\": 4, \"plums\": 7})` makes the keys of the dictionary into labels. `s[\"pears\"]` finds the 4 by its label, `s.iloc[1]` by its position. `s.index` and `s.to_numpy()` give the two halves. Without labels of your own you get a `RangeIndex`: 0, 1, 2 and so on, which is stored only as start, stop and step.",
          "It behaves like a mixture of an array and a dictionary. Like an array: `s * 2`, `s[s > 5]`, `s.sum()` work on all the values at once. Like a dictionary: `\"pears\" in s` asks for the **label**, not the value. Whoever wants to know whether a value occurs writes `(s == 4).any()` or `s.isin([4])`. This confuses many people in the beginning: `4 in s` is `False` here, although a 4 stands in it, since there is no label 4."],
      c: ["key","Series = values + Index. `in` looks at the labels."], on: ["ser"], o: {"mem":{"l":"The Series","c":["4 in s","asks the labels apples, pears, plums","False, although a value is 4"],"hl":[2]}},
      f: [["ser","mem","good","asks the labels apples, pears, plums"]], note: "s[\"pears\"], s.iloc[1]   # by label, by position: both 4", m: ["4 in s","asks the labels apples, pears, plums","False, although a value is 4"] },
    { tag: "CONCEPT", n: "The DataFrame", h: "How are the columns connected?", 
      p: ["Think of a DataFrame as a dictionary of columns that share **one** Index. `df[\"price\"]` takes out a column as a Series, `df[\"value\"] = df[\"price\"] * df[\"stock\"]` adds one. Every column has a type of its own: prices are `float64`, the stock `int64`, names are text. The values of a column lie together in memory. So everything that goes along a column is fast: sums, comparisons, calculations between two columns.",
          "A row is something else. `df.loc[\"pears\"]` has to pick one value from each column and put them into a new Series. If names, prices and numbers stand in it, only the type `object` fits them all, that is, Python objects. This is why a loop with `df.iterrows()` is so slow: for each row a new Series is created and all types get lost. Remember the picture: a table made of **upright** strips. Work with whole strips, and do not cut across them unless you want to look at one row."],
      c: ["key","A DataFrame is a dictionary of columns with a common Index. Columns are cheap, rows are expensive."], on: ["df"], o: {"mem":{"l":"The DataFrame","c":["df.loc[1] with text and numbers","one Series for all types","dtype object"],"hl":[2]}},
      f: [["df","mem","good","one Series for all types"]], note: "df.dtypes   # one type per column", m: ["df.loc[1] with text and numbers","one Series for all types","dtype object"] },
    { tag: "THEORY", n: "Alignment", h: "How do two Series meet?", 
      p: ["In the morning there are 10 apples, 4 pears and 7 plums. A delivery brings 6 pears, 2 apples and a fig, in this order. With arrays, `stock + delivery` would add apples to pears. pandas first looks at the labels: it forms the union of both Indexes, brings both Series into this order, and only then adds. So apples meet apples: 12, and pears meet pears: 10. The order in which the data arrived plays no part.",
          "This is called **alignment**, and it happens in every operation between two pandas objects: with `+`, with comparisons through methods such as `.gt`, when a column is assigned, and between tables in both directions, rows and columns. It protects you from the error that is hardest to find with arrays: wrong partners. Its price: labels must be compared, which costs time, and where a partner is missing, there is a hole. If you do **not** want it, take the plain values: `stock.to_numpy() + delivery.to_numpy()` goes by positions."],
      c: ["key","pandas adds by label, not by position. The result has the union of the labels."], on: ["idx"], o: {"mem":{"l":"Alignment","c":["apples 10, pears 4 with pears 6, apples 2","same labels meet","apples 12, pears 10"],"hl":[2]}},
      f: [["idx","mem","good","same labels meet"]], note: "stock + delivery   # aligned; .to_numpy() switches it off", m: ["apples 10, pears 4 with pears 6, apples 2","same labels meet","apples 12, pears 10"] },
    { tag: "THEORY", n: "Finding a label", h: "How does `loc` know where a row stands?", 
      p: ["`df[df[\"id\"] == 5]` compares every row, a million comparisons for one hit. An Index works differently. On the first search it builds a **hash table**, as in a Python dictionary: from each label to its position. After that a search needs only one look, no matter how long the table is. In our test with a million rows in mixed order, the mask took about 900 microseconds, `loc` on the Index about 11. The first call was the expensive one, 28 milliseconds, because the table had to be built.",
          "If the labels are sorted, there is a second way: halving, as in a telephone book. That makes **ranges** possible: `loc[15:30]` on the labels 10, 20, 30 returns 20 and 30, although there is no 15. In an unsorted Index the same call raises a `KeyError`, since nobody can say where 15 would stand. So an Index pays if you look things up often or want ranges, for instance of dates. For a single filter it does not pay, and a mask on a column is easier to read."],
      c: ["key","One hash table per Index: slow once, then one look per search. Sorted labels allow ranges."], on: ["idx"], o: {"mem":{"l":"Finding a label","c":["loc[5] in 1,000,000 rows","hash table: label → position","about 11 µs, the mask about 900 µs"],"hl":[2]}},
      f: [["idx","mem","good","hash table: label → position"]], note: "d = df.set_index(\"id\").sort_index(); d.loc[15:30]", m: ["loc[5] in 1,000,000 rows","hash table: label → position","about 11 µs, the mask about 900 µs"] },
    { tag: "PROBLEM", n: "The holes", h: "Why have the plums disappeared?", 
      p: ["In the sum there is `NaN` for the plums, although 7 are in stock, and for the figs too. A partner is missing, so pandas does not know the result and says so. It is right to be careful: it cannot know whether “not in the list” means “nothing” or “unknown”. For a delivery it means zero, and you say that explicitly: `stock.add(delivery, fill_value=0)`. All operators have such a method: `sub`, `mul`, `div`, `gt` and others.",
          "A second look: the 12 has become `12.0`. `NaN` is a decimal number, whole numbers in NumPy know no hole, and so the **whole column** turns into `float64`. This happens not only when adding but whenever holes appear: in a left join, in `reindex`, when reading a file with an empty cell. With ids it is dangerous, since above 2⁵³ decimals no longer hit every whole number. The remedy is the type `Int64` with a capital I, which comes in two steps."],
      c: ["warn","A label without a partner gives `NaN`, and one `NaN` turns whole numbers into decimals."], bad: ["ser"], o: {"mem":{"l":"The holes","c":["plums 7 + (not in the delivery)","no partner","NaN; with fill_value=0 it is 7"],"hl":[2]}},
      f: [["ser","mem","bad","no partner"]], note: "stock.add(delivery, fill_value=0)", m: ["plums 7 + (not in the delivery)","no partner","NaN; with fill_value=0 it is 7"] },
    { tag: "PROBLEM", n: "The index stays", h: "Why is the new column full of holes?", 
      p: ["You filter the table, `cheap = df[df[\"price\"] < 4]`, and want to add a column from a list that you calculated elsewhere: `cheap[\"rank\"] = pd.Series([1, 2])`. If the rows 0 and 1 are left, it fits by luck. If 0 and 2 are left, the rank of row 2 is `NaN`. Filtering **keeps** the old labels, and they are no longer 0, 1, 2. The new Series has labels 0 and 1, and alignment looks for a 2. A list or an array has no labels and is placed by position, so `= [1, 2]` would have worked.",
          "If the old labels mean nothing, number them anew: `cheap = df[…].reset_index(drop=True)`. The second trap are **double** labels. pandas allows them, and `df.loc[\"pears\"]` then returns two rows instead of one. If both sides contain a label twice, an addition of unequal Indexes pairs each with each, 2 × 2 = 4 rows. So check after loading: `df.index.is_unique`, or demand it when setting: `df.set_index(\"id\", verify_integrity=True)`."],
      c: ["warn","Filtering and sorting keep the labels. Use `reset_index(drop=True)` when they mean nothing any more."], bad: ["idx"], o: {"mem":{"l":"The index stays","c":["rows 0 and 2 left, Series with labels 0 and 1","label 2 has no partner","NaN in the last row"],"hl":[2]}},
      f: [["idx","mem","bad","label 2 has no partner"]], note: "cheap = df[df[\"price\"] < 4].reset_index(drop=True)", m: ["rows 0 and 2 left, Series with labels 0 and 1","label 2 has no partner","NaN in the last row"] },
    { tag: "CONCEPT", n: "The types", h: "What stands in a column?", 
      p: ["`df.dtypes` is the first thing to look at. The types from NumPy you know: `int64`, `float64`, `bool`, and `datetime64[ns]` for moments. `object` means: Python objects of any kind, mostly text, sometimes a mixture, which is slow and large. Then pandas has types of its own. `category` stores each different value once and a small number per row, good for columns with few different values such as countries. `Int64`, `Float64` and `boolean` with a capital letter know a real hole, `pd.NA`.",
          "The memory shows the difference. 400,000 city names, four different ones, took 25 MB as `object` in the test, 5 MB as Arrow text and 0.4 MB as `category`. You change a type with `astype`: `df[\"city\"].astype(\"category\")`. If a cell does not fit, there is an error, and that is good. `pd.to_numeric(s, errors=\"coerce\")` turns the unfit ones into `NaN` instead; count them afterwards, or else you lose data without noticing."],
      c: ["key","`object` is a warning sign. Few different values: `category`. Whole numbers with holes: `Int64`."], on: ["ser"], o: {"mem":{"l":"The types","c":["400,000 cities, 4 different","object 25 MB, Arrow 5 MB, category 0.4 MB","the same content"],"hl":[2]}},
      f: [["ser","mem","good","object 25 MB, Arrow 5 MB, category 0.4 MB"]], note: "df[\"city\"] = df[\"city\"].astype(\"category\")", m: ["400,000 cities, 4 different","object 25 MB, Arrow 5 MB, category 0.4 MB","the same content"],
      table: [["dtype","for","hole"],["int64","whole numbers","none possible"],["Int64","whole numbers with holes","pd.NA"],["float64","decimals","NaN"],["datetime64[ns]","moments","NaT"],["category","few different values","NaN"],["object","anything, slow","None or NaN"]] },
    { tag: "VERSION", n: "Text in pandas 3", h: "Why is text no longer object?", v: "pandas 3.0", 
      p: ["Until pandas 2 a column of text had the type `object`: pointers to Python strings, in which a number could hide as well. Since pandas 3.0 (January 2026) text is recognised as a type of its own, `str`. It is stored by Arrow if the package `pyarrow` is installed: all the characters in one block and a list of starting points. That needs much less memory, and methods such as `.str.upper()` run in compiled code. Only text and holes fit in, and the hole is still `NaN`.",
          "What breaks when you upgrade? Tests such as `df[\"name\"].dtype == object` are now `False`; use `pd.api.types.is_string_dtype`. Writing a number into a text column raises an error instead of quietly mixing. `df.select_dtypes(\"object\")` no longer means “the text columns”. The programs of this lesson ran with pandas 2.2, where text is `object`. You can try the new behaviour in 2.3 with `pd.options.future.infer_string = True`, and the documentation advises to go to 2.3 first and remove all the warnings."],
      c: ["key","pandas 3: text is `str`, not `object`. Do not test for `object` any more."], on: ["ser"], o: {"mem":{"l":"Text in pandas 3","c":["pd.Series([\"a\", \"b\"]).dtype","pandas 2: object","pandas 3: str"],"hl":[2]}},
      f: [["ser","mem","good","pandas 2: object"]], note: "pd.api.types.is_string_dtype(df[\"name\"])   # right in both versions", m: ["pd.Series([\"a\", \"b\"]).dtype","pandas 2: object","pandas 3: str"] },
    { tag: "CONCEPT", n: "The hole", h: "What is the difference between NaN, None and NA?", 
      p: ["Four signs for “not there”. `NaN` is a decimal number and stands in `float64` and in text columns. `NaT` is the same for moments. `None` is Python's nothing and may stand in `object` columns. `pd.NA` belongs to the types with a capital letter. For all of them there is **one** question: `s.isna()`. Never compare with `==`, since `NaN == NaN` is `False`. And `pd.NA == 1` is neither true nor false but `NA` again, “unknown”.",
          "Reductions skip holes: `s.sum()` and `s.mean()` calculate with what is there. This is comfortable and dangerous, because a mean over 3 of 1,000 values looks like any other. `s.count()` says how many there really are, `len(s)` how many rows. Two more traps: the sum of a column that contains **only** holes is 0, unless you write `min_count=1`. And `groupby` leaves out rows whose key is a hole, unless you say `dropna=False`. We look at cleaning in a lesson of its own."],
      c: ["key","Ask with `isna()`, count with `count()`. Sums and means skip the holes silently."], on: ["ser"], o: {"mem":{"l":"The hole","c":["[5, NaN, 7].mean()","the hole is skipped","6.0 from 2 values, not from 3"],"hl":[2]}},
      f: [["ser","mem","good","the hole is skipped"]], note: "s.isna().sum()   # how many are missing?", m: ["[5, NaN, 7].mean()","the hole is skipped","6.0 from 2 values, not from 3"] },
    { tag: "PROBLEM", n: "Reading a file", h: "Why does the postcode lose its zero?", 
      p: ["`pd.read_csv(\"stalls.csv\")` guesses the type of each column from its content. Usually it guesses well, and sometimes it destroys data. The postcode `01067` of Dresden looks like a number, so it becomes 1067. The stock with one empty cell becomes `float64`. The date stays text. The country code of Namibia, `NA`, becomes a hole, since `NA`, `null`, `None`, `n/a` and empty cells are taken as missing by default. None of this gives a warning.",
          "So say what you know: `dtype={\"plz\": \"string\", \"stock\": \"Int64\"}`, `parse_dates=[\"day\"]`, and `keep_default_na=False, na_values=[\"\"]` if `NA` can be a value. With `usecols=` you read only what you need, which saves the most time and memory, and `nrows=1000` is enough for a first look. German files need `sep=\";\"` and `decimal=\",\"`. Write these details into the program once, in one function that loads the file, and check at its end that the columns and types are as expected."],
      c: ["warn","`read_csv` guesses. Ids, postcodes and telephone numbers are text: say so with `dtype=`."], bad: ["file"], o: {"mem":{"l":"Reading a file","c":["01067 in the file","guessed as a number","1067; with dtype string it stays 01067"],"hl":[2]}},
      f: [["file","mem","bad","guessed as a number"]], note: "pd.read_csv(f, dtype={\"plz\": \"string\", \"stock\": \"Int64\"}, parse_dates=[\"day\"])", m: ["01067 in the file","guessed as a number","1067; with dtype string it stays 01067"] },
    { tag: "TRADE-OFF", n: "First look", h: "What do you do with an unknown table?", 
      p: ["Five calls, always the same. `df.shape`: how many rows and columns? `df.head()` and better `df.sample(5)`: what does it look like, also in the middle? `df.info()`: types and number of values that are there, per column. `df.describe()`: smallest, largest, mean; a price of −1 or an age of 999 shows at once. `df[\"city\"].value_counts(dropna=False)`: which values occur how often, and how many are missing? Only then start to calculate.",
          "And where should the table live? CSV is readable everywhere, but it forgets all types, is large and slow to read. **Parquet** stores columns with their types, compressed, and reads single columns: `df.to_parquet(\"stalls.parquet\")`, `pd.read_parquet(\"stalls.parquet\", columns=[\"price\"])`. Take CSV to exchange with people and Parquet for everything your own programs read again. Load a CSV once, check it, store it as Parquet, and all the trouble with guessed types happens only once. The next module looks inside this format."],
      c: ["key","shape, sample, info, describe, value_counts. Then store it as Parquet, which keeps the types."], on: ["file"], o: {"mem":{"l":"First look","c":["a foreign CSV","load with types, look, check","Parquet for all further steps"],"hl":[2]}},
      f: [["file","mem","good","load with types, look, check"]], note: "df.info(); df[\"city\"].value_counts(dropna=False)", m: ["a foreign CSV","load with types, look, check","Parquet for all further steps"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["A Series is an array with labels, a DataFrame a dictionary of columns with a common Index. Two pandas objects always meet by label. Without a partner there is `NaN`, and `NaN` turns whole numbers into decimals, unless you use `Int64`. Filtering keeps the labels. A column is cheap, a row expensive. When reading, name the types yourself. And in pandas 3 text is a type of its own, `str`, no longer `object`.",
          "The stall now knows its stock: 12 apples, 10 pears, 7 plums and a fig, because the labels met correctly and `fill_value=0` said what a missing line means. The postcode has kept its zero. If a result surprises you, look at three things: the dtypes, the two Indexes, and the number of holes. Most riddles in pandas are solved there. The next lesson picks rows and columns out of the table and writes to them, and it explains why pandas 3 has changed the rules for that."],
      c: ["key","dtypes, Index, holes: look there first when a result is strange."], on: ["idx"], o: {"mem":{"l":"The rules","c":["a strange result","dtypes → index → isna().sum()","the cause is found"],"hl":[2]}},
      f: [["idx","mem","good","dtypes → index → isna().sum()"]], note: "stock.add(delivery, fill_value=0) · reset_index(drop=True) · dtype=", m: ["a strange result","dtypes → index → isna().sum()","the cause is found"] },
  ],
  code: { title: 'PYTHON', name: "stall.py", lib: "pandas 2.2", src: `import pandas as pd

stock = pd.Series({"apples": 10, "pears": 4, "plums": 7})
delivery = pd.Series({"pears": 6, "apples": 2, "figs": 1})

print("by label:", stock["pears"], " by position:", stock.iloc[1], " 'pears' in stock:", "pears" in stock, " 4 in stock:", 4 in stock)
print("\\nstock + delivery\\n", stock + delivery, sep="")
print("\\nwith fill_value=0\\n", stock.add(delivery, fill_value=0).astype("int64"), sep="")

df = pd.DataFrame({"fruit": ["apples", "pears", "plums"], "price": [2.5, 5.0, 4.0], "stock": [10, 4, 7]})
df["value"] = df["price"] * df["stock"]
print("\\n", df, sep="")
print("a column:", df["stock"].dtype, "  a row:", df.loc[1].dtype)

cheap = df[df["price"] < 5].copy()                      # the labels 0 and 2 stay
cheap["rank"] = pd.Series([1, 2])
print("\\nrank by label\\n", cheap[["fruit", "rank"]], sep="")
cheap = cheap.reset_index(drop=True)
cheap["rank"] = pd.Series([1, 2])
print("after reset_index\\n", cheap[["fruit", "rank"]], sep="")

twice = pd.Series([1, 2], index=["a", "a"])
other = pd.Series([10, 20, 30], index=["a", "a", "b"])
print("\\ndouble labels:", (twice + other).tolist())`, out: `by label: 4  by position: 4  'pears' in stock: True  4 in stock: False

stock + delivery
apples    12.0
figs       NaN
pears     10.0
plums      NaN
dtype: float64

with fill_value=0
apples    12
figs       1
pears     10
plums      7
dtype: int64

    fruit  price  stock  value
0  apples    2.5     10   25.0
1   pears    5.0      4   20.0
2   plums    4.0      7   28.0
a column: int64   a row: object

rank by label
    fruit  rank
0  apples   1.0
2   plums   NaN
after reset_index
    fruit  rank
0  apples     1
1   plums     2

double labels: [11.0, 21.0, 12.0, 22.0, nan]
` },
  codes: [{ title: 'PYTHON', name: "reading.py", lib: "pandas 2.2", src: `import io
import pandas as pd

text = """id;plz;land;stock;price;day
1;01067;DE;5;2,50;03.01.2026
2;80331;DE;;3,10;04.01.2026
3;10005;NA;7;1,90;05.01.2026
"""

guessed = pd.read_csv(io.StringIO(text), sep=";")
print(guessed, "\\n")
print(guessed.dtypes.to_string())

def load(source):
    df = pd.read_csv(source, sep=";", decimal=",", keep_default_na=False, na_values=[""],
                     dtype={"plz": "string", "land": "category", "stock": "Int64"},
                     parse_dates=["day"], date_format="%d.%m.%Y")
    assert df["id"].is_unique and df["price"].gt(0).all()             # check once, at the entrance
    return df

df = load(io.StringIO(text))
print("\\n", df, "\\n", sep="")
print(df.dtypes.to_string())
print("\\nmissing:", df.isna().sum()[lambda n: n > 0].to_dict(), " mean stock", df["stock"].mean(), "from", df["stock"].count(), "of", len(df))`, out: `   id    plz land  stock price         day
0   1   1067   DE    5.0  2,50  03.01.2026
1   2  80331   DE    NaN  3,10  04.01.2026
2   3  10005  NaN    7.0  1,90  05.01.2026 

id         int64
plz        int64
land      object
stock    float64
price     object
day       object

   id    plz land  stock  price        day
0   1  01067   DE      5    2.5 2026-01-03
1   2  80331   DE   <NA>    3.1 2026-01-04
2   3  10005   NA      7    1.9 2026-01-05

id                int64
plz      string[python]
land           category
stock             Int64
price           float64
day      datetime64[ns]

missing: {'stock': 1}  mean stock 6.0 from 2 of 3
` }, { title: 'PYTHON', name: "align.py", src: `"""Alignment in plain Python: a Series is a list of labels and a list of values."""

NAN = float("nan")

class Series:
    def __init__(self, data):
        self.index, self.values = list(data), list(data.values())

    def get(self, label, default):
        return self.values[self.index.index(label)] if label in self.index else default

    def combine(self, other, f, fill=None):
        labels = sorted({*self.index, *other.index})                  # the union of the labels
        out = {}
        for k in labels:
            a, b = self.get(k, fill), other.get(k, fill)
            out[k] = NAN if a is None or b is None else f(a, b)       # no partner: a hole
        if any(v != v for v in out.values()):                         # one hole, and all become decimals
            out = {k: float(v) for k, v in out.items()}
        return Series(out)

    def __add__(self, other): return self.combine(other, lambda a, b: a + b)
    def add(self, other, fill_value): return self.combine(other, lambda a, b: a + b, fill_value)
    def __repr__(self): return "  ".join(f"{k}: {v}" for k, v in zip(self.index, self.values))

stock = Series({"apples": 10, "pears": 4, "plums": 7})
delivery = Series({"pears": 6, "apples": 2, "figs": 1})
print("by position (wrong):", [a + b for a, b in zip(stock.values, delivery.values)])
print("by label:           ", stock + delivery)
print("with fill_value:    ", stock.add(delivery, fill_value=0))`, out: `by position (wrong): [16, 6, 8]
by label:            apples: 12.0  figs: nan  pears: 10.0  plums: nan
with fill_value:     apples: 12  figs: 1  pears: 10  plums: 7
` }],
  quiz: [["`a` has the labels x, y, `b` the labels y, z. Which labels has `a + b`?",["Only y","x, y, z","x, y"],1,"The union. x and z have no partner and become NaN."],["A postcode column loses its leading zeros. What do you do?",["Add the zeros later","Read it as float","`dtype={\"plz\": \"string\"}` when reading"],2,"Then nothing is guessed and nothing is lost."],["Which dtype has a text column in pandas 3?",["str","object","category"],0,"Since 3.0 text is recognised as a type of its own."]],
  cheat: ["Series = values + Index; DataFrame = dictionary of columns with one Index.","Calculations go by label: union of the labels, `NaN` without a partner; `a.add(b, fill_value=0)`.","Filter and sort keep the labels: `reset_index(drop=True)`. Double labels: `index.is_unique`.","Types: `Int64` (whole numbers with holes), `category` (few values), `object` = warning sign.","pandas 3: text is `str`; test with `pd.api.types.is_string_dtype(s)`.","Holes: `isna()`, never `==`; `count()` against `len()`; sums skip holes.","`pd.read_csv(f, dtype=…, parse_dates=[…], usecols=[…], na_values=[…])`; ids and postcodes as text.","First look: `shape`, `sample(5)`, `info()`, `describe()`, `value_counts(dropna=False)`. Store as Parquet."],
}),
/* == end pandas-foundations == */
};
