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
/* == pandas-selection == */
'pandas-selection': lesson({
  min: 35,
  learn: ["Pick rows and columns with loc, iloc and masks","Combine conditions correctly and write them with query","Write into a table so that it surely arrives","Explain chained assignment and SettingWithCopyWarning","Describe Copy-on-Write and what it changes in pandas 3","Build new columns with assign, np.select and where"],
  met: ["Input", "Operation", "Result"],
  boxes: [["df","The table","db","flat listings"],["sel","Selecting","search","loc, iloc, mask"],["wr","Writing","tool","one step"],["mem","Memory","layers","copy or shared"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Flats for rent", h: "What do we want to pick?", 
      p: ["A table of flat listings: city, rent, number of rooms, and as labels the numbers of the listings, 101 to 104. We want to answer questions such as “all flats below 1,000 euros with at least two rooms”, “only city and rent”, “the third row”. And we want to change something: correct a rent, mark a group, add the rent per room. That is daily work with pandas, and there are half a dozen ways to write each of them.",
          "Reading is harmless: whoever picks wrongly sees it. Writing is treacherous. In older versions a line such as `df[df.city == \"Berlin\"][\"rent\"] = 0` ran, printed a warning and changed **nothing**. Another, very similar line changed the table and with it a second one that nobody was thinking of. Since pandas 3 there is one simple rule for this, Copy-on-Write. In this lesson you learn one safe form for reading and one for writing, and why the others fail."],
      c: ["key","Two safe forms: `df.loc[rows, columns]` to read, `df.loc[rows, columns] = value` to write."], on: ["df"], o: {"mem":{"l":"Flats for rent","c":["which rows, which columns","df.loc[rent < 1000, [\"city\", \"rent\"]]","one step, no surprise"],"hl":[2]}},
      f: [["df","mem","good","df.loc[rent < 1000, [\"city\", \"rent\"]]"]], note: "df.loc[101, \"rent\"]   # row label, column name", m: ["which rows, which columns","df.loc[rent < 1000, [\"city\", \"rent\"]]","one step, no surprise"] },
    { tag: "CONCEPT", n: "loc and iloc", h: "Do you mean the name or the position?", 
      p: ["`df.loc[rows, columns]` works with **labels**, `df.iloc[rows, columns]` with **positions** from 0. Both take a single value, a list, a slice or a mask. `df.loc[102, \"rent\"]` is one value, `df.iloc[1, 1]` the same one here. A difference that costs many an hour: a slice in `loc` **includes** its end, one in `iloc` does not. `df.loc[101:103]` gives three rows, `df.iloc[0:2]` two. With labels that makes sense, because nobody knows which label comes after `\"Köln\"`.",
          "The shape of the result depends on your brackets. A single label gives a Series, a list gives a DataFrame: `df[\"rent\"]` is a column, `df[[\"rent\"]]` a table with one column. If a label is missing in a list, there is a `KeyError`; `df.reindex([101, 999])` instead gives a row of holes for 999. For a single cell in a loop there are `df.at[102, \"city\"]` and `df.iat[1, 0]`, which are faster than `loc`. But the loop itself is usually the mistake."],
      c: ["key","`loc` = labels, end included. `iloc` = positions, end excluded."], on: ["sel"], o: {"mem":{"l":"loc and iloc","c":["loc[101:103] against iloc[0:2]","labels with end, positions without","3 rows against 2 rows"],"hl":[2]}},
      f: [["sel","mem","good","labels with end, positions without"]], note: "df[\"rent\"]   # Series        df[[\"rent\"]]   # DataFrame", m: ["loc[101:103] against iloc[0:2]","labels with end, positions without","3 rows against 2 rows"],
      table: [["you write","you get"],["df[\"rent\"]","a column as a Series"],["df[[\"city\", \"rent\"]]","a table with two columns"],["df.loc[101]","a row as a Series"],["df.loc[[101]]","a table with one row"],["df.loc[101, \"rent\"]","one value"]] },
    { tag: "CONCEPT", n: "Masks", h: "How do you filter by content?", 
      p: ["A comparison gives a Series of truth values, one per row: `df[\"rent\"] < 1000`. If you put it into the brackets, the rows with `True` remain: `df[df[\"rent\"] < 1000]`. With `loc` you choose columns at the same time: `df.loc[df[\"rent\"] < 1000, [\"city\", \"rent\"]]`. For frequent questions there are methods: `isin([\"Köln\", \"Bonn\"])` for “one of these”, `between(620, 900)` with both limits included, `str.contains(\"Berl\")` for a part of a text, `isna()` for holes.",
          "The mask is itself a Series with labels, and it is matched **by label**. That is why a mask from another table with the same labels works, even in another order, and why one with missing labels raises an error. Give a mask a name when it becomes long: `cheap = df[\"rent\"] < 1000`, `big = df[\"rooms\"] >= 2`, then `df[cheap & big]` reads like a sentence. And `cheap.sum()` tells you at once how many rows will be left. Look at it before you delete or overwrite something."],
      c: ["key","A comparison gives a mask, the mask picks rows. `mask.sum()` counts them."], on: ["sel"], o: {"mem":{"l":"Masks","c":["rent 900, 750, 620, 1400","< 1000","True, True, True, False"],"hl":[2]}},
      f: [["sel","mem","good","< 1000"]], note: "df.loc[df[\"city\"].isin([\"Köln\", \"Bonn\"]), [\"city\", \"rent\"]]", m: ["rent 900, 750, 620, 1400","< 1000","True, True, True, False"] },
    { tag: "PROBLEM", n: "Two conditions", h: "Why does `and` not work?", 
      p: ["`df[df[\"rent\"] < 1000 and df[\"rooms\"] > 1]` raises a `ValueError`: “The truth value of a Series is ambiguous”. `and` wants to know from the left side whether it is true or false as a whole. A Series of four truth values cannot answer that: true if all are true, or if any is? So Python's `and`, `or` and `not` are useless here. Instead you calculate value by value with `&`, `|` and `~`.",
          "Then the second trap follows at once. `&` binds more strongly than `<`, so `df[\"rent\"] < 1000 & df[\"rooms\"] > 1` first calculates `1000 & df[\"rooms\"]`, and the chain of comparisons ends in the same error message. **Every condition needs its brackets**: `(df[\"rent\"] < 1000) & (df[\"rooms\"] > 1)`. The same message appears with `if df[\"rent\"] > 0:`, where you must say what you mean: `.all()` or `.any()`. And if you want to know whether a table has rows, ask `if not df.empty:`."],
      c: ["warn","`&`, `|`, `~` instead of `and`, `or`, `not`, and brackets around every condition."], bad: ["sel"], o: {"mem":{"l":"Two conditions","c":["a < 1000 & b > 1","& binds first: 1000 & b","ValueError"],"hl":[2]}},
      f: [["sel","mem","bad","& binds first: 1000 & b"]], note: "df[(df[\"rent\"] < 1000) & (df[\"rooms\"] > 1)]", m: ["a < 1000 & b > 1","& binds first: 1000 & b","ValueError"] },
    { tag: "TRADE-OFF", n: "query", h: "When is text easier to read?", 
      p: ["`df.query(\"rent < 1000 and rooms > 1\")` says the same without brackets and without the repeated name of the table. In this text `and`, `or`, `not` and `in` are allowed, chains such as `600 <= rent <= 900` too, and `@limit` takes a variable from your program. In a chain of steps this is pleasant, because there is no name for the table in the middle: `df.assign(...).query(\"per_room < 400\")`. Column names with spaces go between backticks.",
          "The price: your editor does not know the text, a typing mistake shows only at run time, and a rename of the column passes it by. And **never** build the text from something a user has typed. `query` evaluates it as an expression, so a foreign text can do more than compare. Use `@variable` for values, as with the parameters in SQL. My rule: short filters by hand in a notebook with `query`, everything in a program that lives long with named masks. Both are equally right, and the speed plays a part only with millions of rows."],
      c: ["key","`query` reads well in chains. Values come in with `@name`, never by gluing text."], on: ["sel"], o: {"mem":{"l":"query","c":["limit = 800","query(\"rent < @limit\")","rows 102 and 103"],"hl":[2]}},
      f: [["sel","mem","good","query(\"rent < @limit\")"]], note: "df.query(\"rent < @limit and city in ['Köln', 'Bonn']\")", m: ["limit = 800","query(\"rent < @limit\")","rows 102 and 103"] },
    { tag: "CONCEPT", n: "New columns", h: "How do you calculate with columns?", 
      p: ["`df[\"per_room\"] = df[\"rent\"] / df[\"rooms\"]` adds a column at the right, or replaces it if it exists. This changes the table itself. `df.assign(per_room=lambda d: d[\"rent\"] / d[\"rooms\"])` returns a **new** table and leaves the old one alone. The `lambda` receives the table as it is at that moment in the chain, so a later step can use columns that an earlier one created. Whole evaluations can be written that way, from top to bottom, one step per line in round brackets.",
          "For ordering and choosing: `sort_values(\"per_room\", ascending=False)`, several keys with a list; `nlargest(3, \"rent\")` for the top without sorting everything; `drop(columns=[\"rooms\"])`, `rename(columns={\"rent\": \"warm\"})`. All of them return a new table. If you forget the assignment, nothing happens, and that is the most frequent beginner's mistake. The parameter `inplace=True` seems to be the remedy, but it is hardly ever faster and cannot be chained. Write `df = df.drop(...)`."],
      c: ["key","Methods return a new table. Without an assignment the result is lost."], on: ["wr"], o: {"mem":{"l":"New columns","c":["df.sort_values(\"rent\") on its own line","a new table that nobody keeps","df is unchanged"],"hl":[2]}},
      f: [["wr","mem","good","a new table that nobody keeps"]], note: "df.assign(per_room=lambda d: d[\"rent\"] / d[\"rooms\"]).nlargest(2, \"per_room\")", m: ["df.sort_values(\"rent\") on its own line","a new table that nobody keeps","df is unchanged"] },
    { tag: "PROBLEM", n: "The chain", h: "Why does the assignment not arrive?", 
      p: ["`df[df[\"city\"] == \"Berlin\"][\"rent\"] = 0` looks reasonable. But Python makes two calls out of it. The first, `df[mask]`, creates a **new** table with the Berlin rows. The second writes the zeros into this new table. No name points to it, so it disappears at once, and `df` is unchanged. pandas 2 noticed that and printed the `SettingWithCopyWarning`, which many people learned to overlook or to switch off.",
          "It got worse with the order turned round: `df[\"rent\"][101] = 0`. The first call gave a view of the column, not a copy, and so the zero **did** arrive, although with a warning. The same pattern, sometimes with an effect and sometimes without, depending on the memory layout. This is called **chained assignment**. From the outside nobody can see which case it is. So never write two pairs of brackets in a row on the left side of `=`. In pandas 3 neither form arrives any more, and the warning is called `ChainedAssignmentError`."],
      c: ["warn","Two pairs of brackets before `=` write into something temporary. Never do it."], bad: ["wr"], o: {"mem":{"l":"The chain","c":["df[mask][\"rent\"] = 0","a new table gets the 0 and vanishes","df is unchanged"],"hl":[2]}},
      f: [["wr","mem","bad","a new table gets the 0 and vanishes"]], note: "df[df[\"city\"] == \"Berlin\"][\"rent\"] = 0   # wrong", m: ["df[mask][\"rent\"] = 0","a new table gets the 0 and vanishes","df is unchanged"] },
    { tag: "SOLUTION", n: "Write with loc", h: "What does the safe form look like?", 
      p: ["One pair of brackets, both details inside: `df.loc[df[\"city\"] == \"Berlin\", \"rent\"] = 0`. This is a **single** call to `df.loc.__setitem__`, and it goes to the table itself, so it surely arrives, in every version. On the right there can be a number, a list of fitting length or a Series, which is matched by label. That is handy: `df.loc[berlin, \"rent\"] = df[\"rent\"] * 1.05` takes from the right only the rows that are needed on the left.",
          "Three things to watch. A new row label or column name is **created** silently: `df.loc[mask, \"rnet\"] = 0` makes a column `rnet`, and the typing mistake shows much later. The type: writing 1.5 into an `int64` column converts it in pandas 2 with a warning, in pandas 3 it is an error, so convert first. And if you want to go on working with a **part** of the table, say so: `berlin = df[df[\"city\"] == \"Berlin\"].copy()`. Then nobody has to wonder, and pandas 2 stays quiet."],
      c: ["key","`df.loc[rows, \"column\"] = value`: one step, always arrives. For a part of your own: `.copy()`."], on: ["wr"], o: {"mem":{"l":"Write with loc","c":["df.loc[city == \"Berlin\", \"rent\"] = 0","one call to the table itself","0, 750, 620, 0"],"hl":[2]}},
      f: [["wr","mem","good","one call to the table itself"]], note: "df.loc[df[\"city\"] == \"Berlin\", \"rent\"] *= 1.05   # rent as float64", m: ["df.loc[city == \"Berlin\", \"rent\"] = 0","one call to the table itself","0, 750, 620, 0"] },
    { tag: "THEORY", n: "View or copy", h: "Why was it so confusing?", 
      p: ["From the module “NumPy” you know views: a slice of an array uses the same memory, a mask creates a copy. pandas inherited this. `df[\"rent\"]` was a view, `df[mask]` a copy, and `df.iloc[0:2]` a view as well. So up to version 2: whoever took `first = df.iloc[0:2]` and changed a rent in it changed `df` too, in our test without any warning. A function that got a table and “only cleaned it a little” could damage the table of the caller.",
          "As a protection people copied everywhere: `.copy()` in each second line, and pandas itself made careful copies inside methods such as `rename`, `reset_index` or `drop`, although only a name changed. A chain of ten steps moved the whole table ten times. So the old behaviour was at the same time dangerous and slow: dangerous because sharing was invisible, slow because of the fear of it. Both have the same root: nobody recorded who shares what with whom. Exactly this gap is closed by Copy-on-Write."],
      c: ["warn","Up to pandas 2 a change to a part could change the original, or not, depending on how the part was made."], on: ["mem"], o: {"mem":{"l":"View or copy","c":["first = df.iloc[0:2]; first.iloc[0, 1] = 0","pandas 2: the same memory","df has changed as well"],"hl":[2]}},
      f: [["mem","mem","good","pandas 2: the same memory"]], note: "first = df.iloc[0:2].copy()   # in pandas 2 the only safe form", m: ["first = df.iloc[0:2]; first.iloc[0, 1] = 0","pandas 2: the same memory","df has changed as well"] },
    { tag: "VERSION", n: "Copy-on-Write", h: "Which rule applies since pandas 3?", v: "pandas 3.0", 
      p: ["Since pandas 3.0 one sentence is enough: **every result behaves like a copy**. Whatever you get from a table by brackets, `loc`, `iloc` or a method, changing it never changes the original. The other way round too. Only a direct change to the object itself changes it, such as `df.loc[...] = ...` or `df[\"x\"] = ...`. The `SettingWithCopyWarning` no longer exists, and `.copy()` out of caution is no longer needed.",
          "What stops working is code that relied on the shared memory. `df[\"rent\"][101] = 0` never arrives. `df[\"rent\"].replace(750, 0, inplace=True)` does not either, since the column is an object of its own; write `df[\"rent\"] = df[\"rent\"].replace(750, 0)`. And `df[\"rent\"].to_numpy()` gives a **read-only** array. In pandas 2 you can switch on the new behaviour in order to test: `pd.options.mode.copy_on_write = True`, or `\"warn\"`, which reports all the places that will change. The outputs of this lesson come from pandas 2.2 with this option; in version 3 it is always on."],
      c: ["key","pandas 3: every result behaves like a copy. Only a change to the object itself changes it."], on: ["mem"], o: {"mem":{"l":"Copy-on-Write","c":["y = df[\"rent\"]; y.loc[101] = 0","pandas 2: df is changed","pandas 3: df stays as it is"],"hl":[2]}},
      f: [["mem","mem","good","pandas 2: df is changed"]], note: "pd.options.mode.copy_on_write = True   # to test in pandas 2", m: ["y = df[\"rent\"]; y.loc[101] = 0","pandas 2: df is changed","pandas 3: df stays as it is"] },
    { tag: "THEORY", n: "Copy late", h: "Does this not cost memory?", 
      p: ["“Behaves like a copy” does not mean that it is copied at once. `other = df.rename(columns={\"rent\": \"warm\"})` creates a new table with new names that points to the **same** blocks of memory. pandas records that two tables use a block. As long as both only read, it stays that way, and the step costs almost nothing, no matter how large the table is. In our test `np.shares_memory` returns `True` after `rename`.",
          "Only when somebody **writes** does pandas look: does another object use this block? If so, it is copied first and then changed; if not, it is written directly. Hence the name, copy on write. So the ten steps of a chain no longer move the table ten times. A trap remains: if you write `df2 = df.copy(deep=False)` or keep an old result in a name, the next write to `df` has to copy, since the block is still shared. Reuse the name, `df = df.rename(...)`, and the old object disappears and with it the reason for copying."],
      c: ["key","Shared while reading, copied at the first write, and only if somebody else uses the block."], on: ["mem"], o: {"mem":{"l":"Copy late","c":["rename, then a write to the new table","shared: True, then a copy of this block","shared: False, the original is unchanged"],"hl":[2]}},
      f: [["mem","mem","good","shared: True, then a copy of this block"]], note: "np.shares_memory(df[\"rent\"].to_numpy(), other[\"warm\"].to_numpy())", m: ["rename, then a write to the new table","shared: True, then a copy of this block","shared: False, the original is unchanged"] },
    { tag: "CASE", n: "Values by condition", h: "How do you sort flats into classes?", 
      p: ["Each flat is to get a class: up to 700 “cheap”, up to 1,000 “normal”, above that “dear”. With a loop and `if` it takes one Python step per row. For two cases there is `np.where(mask, \"yes\", \"no\")`, for several `np.select([m1, m2], [\"cheap\", \"normal\"], default=\"dear\")`: the **first** mask that fits wins, as with `elif`. For limits on one number `pd.cut(df[\"rent\"], [0, 700, 1000, np.inf], labels=[...])` is the shortest and gives an ordered category.",
          "Two relatives often get mixed up. `s.where(mask)` **keeps** the values where the mask is true and puts holes elsewhere, `s.mask(mask)` does the opposite. For limits use `s.clip(upper=1000)`. And for a replacement by a table use `map`: `df[\"city\"].map({\"Köln\": \"NW\", \"Bonn\": \"NW\", \"Berlin\": \"BE\"})`; what is not in the dictionary becomes `NaN`, so check with `isna().any()`. All of these work on whole columns. `df.apply(f, axis=1)` works as well, but it calls Python for each row, and in the lesson about speed we measure what that costs."],
      c: ["key","Two cases `np.where`, several `np.select`, limits `pd.cut`, a dictionary `map`."], on: ["wr"], o: {"mem":{"l":"Values by condition","c":["rent 900, 750, 620, 1400","select: < 700, < 1000, else","normal, normal, cheap, dear"],"hl":[2]}},
      f: [["wr","mem","good","select: < 700, < 1000, else"]], note: "df[\"class\"] = np.select([df[\"rent\"] < 700, df[\"rent\"] < 1000], [\"cheap\", \"normal\"], \"dear\")", m: ["rent 900, 750, 620, 1400","select: < 700, < 1000, else","normal, normal, cheap, dear"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["Say which rows and which columns in one pair of brackets: `df.loc[rows, columns]`. `loc` means labels and includes the end, `iloc` means positions. Conditions are joined by `&` and `|` and stand in brackets. Writing works only in one step, with `loc` or by assigning a whole column. Methods return a new table, so keep it. In pandas 3 every result behaves like a copy, and memory is copied only when somebody writes.",
          "Whoever keeps to these forms can use the same program with pandas 2 and 3. That is also the best preparation for the upgrade: look for `][` on the left side of an equals sign, for `inplace=True` on a column, and for functions that change a table they have received. Test with `copy_on_write = \"warn\"`. In an interview the difference between chained assignment and `loc` is one of the most popular pandas questions, and now you can also explain why. Next the real world: tables with holes, duplicates and wrong types."],
      c: ["key","`df.loc[rows, \"column\"] = value` is right in every version."], on: ["sel"], o: {"mem":{"l":"The rules","c":["read, filter, write","one pair of brackets each","works the same in pandas 2 and 3"],"hl":[2]}},
      f: [["sel","mem","good","one pair of brackets each"]], note: "df.loc[mask, \"x\"] = v · (a) & (b) · df = df.method(...)", m: ["read, filter, write","one pair of brackets each","works the same in pandas 2 and 3"] },
  ],
  code: { title: 'PYTHON', name: "select.py", lib: "pandas 2.2", src: `import numpy as np
import pandas as pd

df = pd.DataFrame({"city": ["Berlin", "Köln", "Bonn", "Berlin"], "rent": [900, 750, 620, 1400],
                   "rooms": [2, 2, 1, 4]}, index=[101, 102, 103, 104])

print("loc[101:103]:", df.loc[101:103].index.tolist(), "  iloc[0:2]:", df.iloc[0:2].index.tolist())
print("one label:", type(df.loc[101]).__name__, "  list:", type(df.loc[[101]]).__name__)

cheap, big = df["rent"] < 1000, df["rooms"] > 1
print("\\ncheap and big:", (cheap & big).sum(), "rows")
print(df.loc[cheap & big, ["city", "rent"]])
try:
    df[cheap and big]
except ValueError as e:
    print("and:", str(e)[:44])

limit = 800
print("query:", df.query("rent < @limit and city in ['Köln', 'Bonn']").index.tolist())

df["class"] = np.select([df["rent"] < 700, df["rent"] < 1000], ["cheap", "normal"], "dear")
top = df.assign(per_room=lambda d: d["rent"] / d["rooms"]).nlargest(2, "per_room")
print("\\n", top, sep="")

df["rent"] = df["rent"].astype("float64")               # first the type, then the decimals
df.loc[df["city"] == "Berlin", "rent"] *= 1.05
print("\\nafter loc:", df["rent"].round(2).tolist())`, out: `loc[101:103]: [101, 102, 103]   iloc[0:2]: [101, 102]
one label: Series   list: DataFrame

cheap and big: 2 rows
       city  rent
101  Berlin   900
102    Köln   750
and: The truth value of a Series is ambiguous. Us
query: [102, 103]

       city  rent  rooms   class  per_room
103    Bonn   620      1   cheap     620.0
101  Berlin   900      2  normal     450.0

after loc: [945.0, 750.0, 620.0, 1470.0]
` },
  codes: [{ title: 'PYTHON', name: "cow.py", lib: "pandas 2.2", src: `import warnings
import numpy as np
import pandas as pd

def table():
    return pd.DataFrame({"city": ["Berlin", "Köln", "Bonn", "Berlin"], "rent": [900, 750, 620, 1400]}, index=[101, 102, 103, 104])

def mask_chain(df): df[df["city"] == "Berlin"]["rent"] = 0
def column_chain(df): df["rent"][101] = 0
def part(df):
    first = df.iloc[0:2]
    first.iloc[0, 1] = 0
def on_column(df): df["rent"].replace(750, 0, inplace=True)
def with_loc(df): df.loc[df["city"] == "Berlin", "rent"] = 0

print(f"{'':14}{'pandas 2 as before':26}with Copy-on-Write (always in pandas 3)")
for f in (mask_chain, column_chain, part, on_column, with_loc):
    row = []
    for cow in (False, True):
        with pd.option_context("mode.copy_on_write", cow), warnings.catch_warnings():
            warnings.simplefilter("ignore")
            df = table()
            f(df)
            row.append(str(df["rent"].tolist()))
    print(f"{f.__name__:14}{row[0]:26}{row[1]}")

with pd.option_context("mode.copy_on_write", True):
    df = table()
    other = df.rename(columns={"rent": "warm"})
    shared = lambda: np.shares_memory(df["rent"].to_numpy(), other["warm"].to_numpy())
    print("\\nafter rename, shared:", shared())
    other.loc[101, "warm"] = 0
    print("after writing, shared:", shared(), "  original:", df.loc[101, "rent"])`, out: `              pandas 2 as before        with Copy-on-Write (always in pandas 3)
mask_chain    [900, 750, 620, 1400]     [900, 750, 620, 1400]
column_chain  [0, 750, 620, 1400]       [900, 750, 620, 1400]
part          [0, 750, 620, 1400]       [900, 750, 620, 1400]
on_column     [900, 0, 620, 1400]       [900, 750, 620, 1400]
with_loc      [0, 750, 620, 0]          [0, 750, 620, 0]

after rename, shared: True
after writing, shared: False   original: 900
` }, { title: 'PYTHON', name: "lazycopy.py", src: `"""Copy-on-Write in 30 lines: share while reading, copy at the first write."""

class Block:
    def __init__(self, data):
        self.data, self.users = data, 0

class Column:
    copies = 0

    def __init__(self, block):
        self.block = block
        block.users += 1                          # pandas records it with weak references

    def view(self):
        return Column(self.block)                 # costs nothing: the same block

    def __getitem__(self, i):
        return self.block.data[i]

    def __setitem__(self, i, value):
        if self.block.users > 1:                  # somebody else reads here: copy first
            self.block.users -= 1
            self.block = Block(self.block.data[:])
            self.block.users = 1
            Column.copies += 1
        self.block.data[i] = value

rent = Column(Block([900, 750, 620, 1400]))
steps = [rent.view() for _ in range(5)]
print("five results, copies so far:", Column.copies)
steps[0][0] = 0
print("one has written, copies:", Column.copies, "| the writer:", steps[0].block.data, "| original:", rent.block.data)
steps[0][1] = 0
print("it writes again, copies:", Column.copies, "(the block is its own now)")
print("the others still share:", steps[1].block is rent.block)`, out: `five results, copies so far: 0
one has written, copies: 1 | the writer: [0, 750, 620, 1400] | original: [900, 750, 620, 1400]
it writes again, copies: 1 (the block is its own now)
the others still share: True
` }],
  quiz: [["How many rows does `df.loc[101:103]` give for the labels 101, 102, 103, 104?",["2","3","4"],1,"With loc the end is included."],["`df[df.city == \"Berlin\"][\"rent\"] = 0`: what happens?",["The Berlin rents become 0","All rents become 0","`df` stays unchanged"],2,"The zero lands in a temporary table."],["What applies to every result since pandas 3?",["It behaves like a copy","It is a view","It is copied at once"],0,"The actual copy is made only when somebody writes."]],
  cheat: ["`df.loc[rows, cols]` labels, end included; `df.iloc[rows, cols]` positions, end excluded.","`df[\"a\"]` Series, `df[[\"a\"]]` DataFrame; missing labels: KeyError, or `reindex`.","`df[(df.a > 1) & (df.b < 5)]`; `~mask`; `isin`, `between`, `str.contains`; `mask.sum()`.","`df.query(\"a > @limit and b in [1, 2]\")`; never build the text from foreign input.","Write: `df.loc[mask, \"a\"] = value`. Never `df[mask][\"a\"] = value`.","pandas 3 = Copy-on-Write: results behave like copies; `df[\"a\"].replace(…, inplace=True)` has no effect on df.","`assign(new=lambda d: …)`, `sort_values`, `nlargest`, `drop`, `rename` return a new table.","`np.where`, `np.select`, `pd.cut`, `map`; `where` keeps, `mask` replaces, `clip` limits."],
}),
/* == end pandas-selection == */
/* == pandas-cleaning == */
'pandas-cleaning': lesson({
  min: 35,
  learn: ["Find hidden missing values and give them one sign","Decide between leaving, deleting and filling a hole","Convert text to numbers, dates and truth values without losing data silently","Clean text columns with the str methods","Find duplicates by a key and choose which one stays","Put rules at the end that stop a bad table"],
  met: ["Input", "Operation", "Result"],
  boxes: [["raw","The raw table","file","sign-ups by hand"],["miss","Holes","search","find, decide"],["conv","Converting","tool","types and text"],["rule","The rules","shield","checked at the end"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The sign-ups", h: "What does a table from real life look like?", 
      p: ["A city marathon collects sign-ups in a form with free text. Six rows, and nearly everything that can go wrong is in them. “ Ada Lovelace” and “ada lovelace ” are the same person, once with capital letters in the mail address. Ben's birthday is written as 03.11.1985, all the others start with the year. Cleo was born on 30 February. Missing target times appear as `n/a`, `-` or an empty field, and one club has three spellings.",
          "Whoever counts now gets six runners instead of five, and the average age is not even calculable. Cleaning is not a preliminary that one does quickly; in many projects it takes most of the time. What helps is a fixed order, and one attitude: **every** change can destroy data, so count before and after. In this lesson we build a function `clean(raw)` step by step. It leaves the raw table alone, reports what it could not read, and checks its own result at the end."],
      c: ["key","Never change the raw data. A function makes a clean table out of it, again and again in the same way."], on: ["raw"], o: {"mem":{"l":"The sign-ups","c":["6 raw rows","clean(raw): holes, text, types, duplicates, rules","5 runners and a list of open cases"],"hl":[2]}},
      f: [["raw","mem","good","clean(raw): holes, text, types, duplicates, rules"]], note: "raw = pd.read_csv(\"signups.csv\", dtype=\"string\", keep_default_na=False)", m: ["6 raw rows","clean(raw): holes, text, types, duplicates, rules","5 runners and a list of open cases"] },
    { tag: "CONCEPT", n: "Hidden holes", h: "Why does isna find only one?", 
      p: ["`raw.isna().sum()` reports a single hole, the mail address of Dan. But an empty text, `-` and `n/a` are holes for a human as well. For pandas they are ordinary texts. So the first step is to give all of them **one** sign: `raw.replace([\"\", \"-\", \"n/a\"], np.nan)`. After that isna finds 1 in `born`, 2 in `time` and 1 in `club`. When reading a file you do the same with `na_values=[\"-\", \"n/a\"]`, best per column.",
          "How do you find such signs in an unknown table? `value_counts()` of a column shows them, since they occur often: “unknown”, “999”, “1900-01-01”, “x”. Numbers are the most dangerous: an age of 999 or a price of −1 joins in every mean without an error. Also strip blanks first, or `\"- \"` escapes you. And write down what the sign meant. “Not asked”, “not applicable” and “refused” are three different things, and after replacing them nobody can tell them apart any more."],
      c: ["key","First strip blanks, then turn every sign for “nothing” into a real hole."], on: ["miss"], o: {"mem":{"l":"Hidden holes","c":["\"\", \"-\", \"n/a\"","replace([...], np.nan)","isna finds 5 instead of 1"],"hl":[2]}},
      f: [["miss","mem","good","replace([...], np.nan)"]], note: "raw.replace([\"\", \"-\", \"n/a\"], np.nan).isna().sum()", m: ["\"\", \"-\", \"n/a\"","replace([...], np.nan)","isna finds 5 instead of 1"] },
    { tag: "THEORY", n: "Why is it missing?", h: "May you simply delete the row?", 
      p: ["Before you fill or delete, ask why the value is missing. Statistics knows three cases. **By pure chance**: a sheet of paper got lost; then the rest is still a fair sample. **Depending on something you know**: older runners give a target time less often, and the age is in the table; then you can compare within age groups. **Depending on the missing value itself**: whoever expects to be slow leaves the time empty. Then the known times are too good, and no calculation on the table can repair that.",
          "So deleting is not neutral. `raw.dropna()` removes every row that has a hole **anywhere**, and with 20 columns of 5 % holes each only about a third of the rows would be left, 0.95²⁰ ≈ 36 %. Say which column matters: `dropna(subset=[\"mail\"])`. Often the best decision is to leave the hole in place. pandas skips it, and the column says honestly what is known. Add a column `time_missing` if the fact itself could be of interest."],
      c: ["key","Ask first why it is missing. `dropna()` without `subset` deletes far too much."], on: ["miss"], o: {"mem":{"l":"Why is it missing?","c":["20 columns, 5 % holes in each","dropna() keeps complete rows only","about 36 % are left"],"hl":[2]}},
      f: [["miss","mem","good","dropna() keeps complete rows only"]], note: "df.dropna(subset=[\"mail\"])   # only if the mail is really needed", m: ["20 columns, 5 % holes in each","dropna() keeps complete rows only","about 36 % are left"] },
    { tag: "TRADE-OFF", n: "Filling holes", h: "Which value do you put in?", 
      p: ["Filling means inventing, so it needs a reason. `fillna(0)` is right if missing means “nothing”, such as no order on that day. For a target time it would be nonsense: 0 minutes pulls the mean down. `ffill()` carries the last known value on, which suits a state such as a price or a room temperature; with `limit=1` it does not cross long gaps. `interpolate()` draws a line between two measurements. The median is a makeshift for models, and it makes the spread look smaller than it is.",
          "The series 3, hole, hole, 9 shows the difference: filled with 0 it becomes 3, 0, 0, 9, with `ffill` 3, 3, 3, 9, with `interpolate` 3, 5, 7, 9. Three answers to the same question, and all of them look like measurements afterwards. That is the danger. Keep a column that says which values are filled. And fill per group if there are groups: the last value of runner A does not belong to runner B, so `df.groupby(\"runner\")[\"time\"].ffill()`."],
      c: ["key","0 for “nothing there”, `ffill` for a state, `interpolate` for measurements. Otherwise leave the hole."], on: ["miss"], o: {"mem":{"l":"Filling holes","c":["3, –, –, 9","0 · ffill · interpolate","3 0 0 9 · 3 3 3 9 · 3 5 7 9"],"hl":[2]}},
      f: [["miss","mem","good","0 · ffill · interpolate"]], note: "df[\"filled\"] = df[\"time\"].isna(); df[\"time\"] = df[\"time\"].ffill(limit=1)", m: ["3, –, –, 9","0 · ffill · interpolate","3 0 0 9 · 3 3 3 9 · 3 5 7 9"] },
    { tag: "CONCEPT", n: "Text", h: "How do you make spellings equal?", 
      p: ["The `.str` methods work on the whole column and skip holes. A good order for names: `s.str.strip()` removes blanks at the edges, `s.str.replace(r\"\\s+\", \" \", regex=True)` turns several blanks into one, `s.str.title()` puts capital letters at the start. The result: `Ada Lovelace` twice, `Cleo Marsh` with one blank. But careful, `title` turns `McDonald` into `Mcdonald`. So keep the original for display, and use the cleaned form only as a **key** for comparing.",
          "For keys use `str.casefold()`, which is stricter than `lower` and knows ß, and `str.normalize(\"NFC\")`, since “ü” can be stored as one character or as two, which look the same and are not equal. Spellings that no rule covers go into a table: `replace({\"sc sued\": \"sc süd\"})`. Two traps in `str.contains` and `str.replace`: the pattern may be a regular expression, in which a dot means any character, so say `regex=False` for plain text. And for holes `contains` returns a hole again, so give `na=False` for a mask."],
      c: ["key","strip, blanks, casefold, NFC: this makes a key. Show the original."], on: ["conv"], o: {"mem":{"l":"Text","c":["\"SC Süd\", \"SC Sued\", \"lg nord\", \"LG Nord\"","casefold + table of spellings","2 clubs"],"hl":[2]}},
      f: [["conv","mem","good","casefold + table of spellings"]], note: "key = s.str.strip().str.casefold().str.normalize(\"NFC\")", m: ["\"SC Süd\", \"SC Sued\", \"lg nord\", \"LG Nord\"","casefold + table of spellings","2 clubs"] },
    { tag: "PROBLEM", n: "Numbers in text", h: "Why does the column stay object?", 
      p: ["A single cell such as `n/a` or `12 €` is enough, and the whole column is text. `astype(int)` then stops with a `ValueError`, which is good, because it shows you the problem. `pd.to_numeric(s, errors=\"coerce\")` does not stop: whatever does not fit becomes `NaN`. That is comfortable and dangerous. If somebody has written the numbers with a comma, `\"3,5\"`, **all** of them become holes, and the program goes on as if nothing had happened.",
          "So never coerce without counting: which cells were there before and are now holes? `lost = s[s.notna() & n.isna()]` shows them, and this list belongs in the log. German amounts such as `1.234,50 €` you prepare with two replacements, first delete dots and signs, then turn the comma into a dot. And truth values: `astype(bool)` turns every text that is not empty into `True`, also `\"no\"` and `\"False\"`. Here only a table helps: `s.map({\"yes\": True, \"no\": False}).astype(\"boolean\")`."],
      c: ["warn","`errors=\"coerce\"` makes holes out of everything unfit. Look at what was lost, each time."], bad: ["conv"], o: {"mem":{"l":"Numbers in text","c":["\"yes\", \"no\", \"\"","astype(bool)","True, True (!), False"],"hl":[2]}},
      f: [["conv","mem","bad","astype(bool)"]], note: "lost = s[s.notna() & pd.to_numeric(s, errors=\"coerce\").isna()]", m: ["\"yes\", \"no\", \"\"","astype(bool)","True, True (!), False"] },
    { tag: "PROBLEM", n: "Dates", h: "Is 03.11. in March or in November?", 
      p: ["`pd.to_datetime([\"03.11.1985\", \"04.12.1985\"])` works without an error, and gives 11 March and 12 April. pandas guesses the American order, month first, from the first value. If later a 25.11. follows, it stops, because there is no month 25. But if by chance all days are up to 12, nobody notices. A month swapped with a day is one of the mistakes that show only in the evaluation, when the winter has too many sign-ups.",
          "So **always** give the format: `format=\"%d.%m.%Y\"`. If two spellings occur, read twice and put them together: first `%Y-%m-%d` with `errors=\"coerce\"`, then fill the holes with the result of `%d.%m.%Y`. Ben gets 3 November. Cleo's 30 February remains `NaT`, as it does not exist, and it belongs on the list of open cases: somebody has to ask. The best date is the one that was entered unambiguously, as `2026-11-03`. Demand that at the source, in the form, not in the cleaning."],
      c: ["warn","Without `format=` pandas guesses, and a day up to 12 can become a month without any error."], bad: ["conv"], o: {"mem":{"l":"Dates","c":["\"03.11.1985\"","guessed: month first","11 March; with format=\"%d.%m.%Y\": 3 November"],"hl":[2]}},
      f: [["conv","mem","bad","guessed: month first"]], note: "pd.to_datetime(s, format=\"%d.%m.%Y\", errors=\"coerce\")", m: ["\"03.11.1985\"","guessed: month first","11 March; with format=\"%d.%m.%Y\": 3 November"] },
    { tag: "CONCEPT", n: "Duplicates", h: "When are two rows the same?", 
      p: ["`raw.duplicated().sum()` says 0 although Ada stands there twice. The method compares **whole** rows, character by character, and capital letters in the mail make a difference. First clean, then look for a **key**: which columns say who somebody is? Here the mail address in lower case. `df.duplicated(\"mail_key\", keep=False)` shows **all** rows of such groups, so that you can look at them before you delete anything.",
          "Which one stays? `drop_duplicates(\"mail_key\")` keeps the first one, and “first” only means: whichever comes first in the table. Decide it by sorting: `sort_values(\"signed_up\").drop_duplicates(\"mail_key\", keep=\"last\")` keeps the newest sign-up. If one row knows the club and the other the time, `groupby(\"mail_key\").first()` takes the first value per column that is **not** missing. And a trap: two holes count as equal. Without `dropna` first, only one of all the runners without a mail address would be left."],
      c: ["key","Clean first, then compare by a key, look at them, sort, and only then delete."], on: ["conv"], o: {"mem":{"l":"Duplicates","c":["ada@x.org and ADA@x.org","key in lower case","duplicated: False, True"],"hl":[2]}},
      f: [["conv","mem","good","key in lower case"]], note: "df.sort_values(\"signed_up\").drop_duplicates(\"mail_key\", keep=\"last\")", m: ["ada@x.org and ADA@x.org","key in lower case","duplicated: False, True"] },
    { tag: "CASE", n: "Outliers", h: "Is 42 hours a typing mistake or a record?", 
      p: ["Four runners give 3.9, 4.1, 4.2 and 4.4 hours as their goal, the fifth 42. The mean is 11.7 hours, which fits nobody; the median is 4.2. So look at `describe()` first: if the largest value is ten times the median, something is wrong or something is interesting. A usual rule marks what lies more than one and a half times the middle range outside the quartiles. Here the quartiles are 4.1 and 4.4, so the upper limit is 4.4 + 1.5 × 0.3 = 4.85 hours.",
          "Such a rule finds candidates, it does not decide. Somebody who walks the marathon in 7 hours is above the limit and quite real. So distinguish: **impossible** values, such as a negative time or a birthday in the future, become holes and go onto the list. **Improbable** ones are marked in a column of their own and stay. Whoever deletes everything unusual finds only what they already expected. And 42 is probably a forgotten decimal point, but “probably” is a question to the runner, not a reason for a correction."],
      c: ["key","Impossible: hole and list. Improbable: mark and keep. Do not delete by a rule alone."], on: ["miss"], o: {"mem":{"l":"Outliers","c":["3.9, 4.1, 4.2, 4.4, 42","limit 4.4 + 1.5 × 0.3","42 is marked, mean 11.7, median 4.2"],"hl":[2]}},
      f: [["miss","mem","good","limit 4.4 + 1.5 × 0.3"]], note: "q1, q3 = s.quantile([.25, .75]); s > q3 + 1.5 * (q3 - q1)", m: ["3.9, 4.1, 4.2, 4.4, 42","limit 4.4 + 1.5 × 0.3","42 is marked, mean 11.7, median 4.2"] },
    { tag: "SOLUTION", n: "One function", h: "How does cleaning become repeatable?", 
      p: ["Put all the steps into one function that receives the raw table and returns a new one. No cells that have to be run in the right order, no corrections by hand in Excel. If tomorrow a new file comes, you run the same function. The chain from the last lesson makes it readable: `raw.pipe(to_holes).pipe(clean_text).pipe(convert).pipe(drop_doubles)`. Each of these is a small function from table to table, and each can be tested with three rows.",
          "The order matters: first strip blanks, then recognise holes, then convert, then look for duplicates, since only cleaned keys are equal. Next to the clean table the function returns a second one, the **open cases**: row, column, original value. In our example there is one line in it: row 3, `born`, `1979-02-30`. That is the difference between “cleaned” and “made to fit”. Nobody has to believe you; everybody can look up what was not readable and what became of it."],
      c: ["key","`raw.pipe(f).pipe(g)`: small functions from table to table, plus a list of what was not readable."], on: ["conv"], o: {"mem":{"l":"One function","c":["raw","holes → text → types → duplicates","5 rows and 1 open case"],"hl":[2]}},
      f: [["conv","mem","good","holes → text → types → duplicates"]], note: "df = raw.pipe(to_holes).pipe(clean_text).pipe(convert)", m: ["raw","holes → text → types → duplicates","5 rows and 1 open case"] },
    { tag: "THEORY", n: "Rules at the end", h: "Who notices when tomorrow's file is different?", 
      p: ["Cleaning rests on assumptions: mail addresses are unique, times are between 2 and 8 hours, there are only known clubs. Today that is true. Tomorrow somebody changes the form, and the function runs without an error and delivers nonsense. So write the assumptions down as rules that are **checked** after cleaning, each time. In the simplest case these are a few `assert` lines or a function that raises a `ValueError` with the number of the violations and some examples.",
          "Useful rules: the expected columns with their types, no holes in required columns, a unique key, values within limits, only allowed categories, and the number of rows not much smaller than yesterday. Sort them by weight: some must stop the program, others only warn. For many tables there are libraries, `pandera` for schemas in code and Great Expectations for whole pipelines. But the thought is the same as with the validation at the edge of an API: check at the entrance, and trust inside."],
      c: ["key","Write assumptions as checked rules. A loud error today is cheaper than a wrong number in a month."], on: ["rule"], o: {"mem":{"l":"Rules at the end","c":["a new file, club “Nord”","rule: known clubs only","ValueError before the evaluation"],"hl":[2]}},
      f: [["rule","mem","good","rule: known clubs only"]], note: "assert df[\"mail\"].is_unique and df[\"time\"].dropna().between(2, 8).all()", m: ["a new file, club “Nord”","rule: known clubs only","ValueError before the evaluation"] },
    { tag: "INTERVIEW", n: "Typical question", h: "“Here is a dirty table. What do you do?”", 
      p: ["This question likes to come as a live exercise. Whoever starts at once with `dropna()` has lost, whoever first asks makes a good impression. What is one row, and what makes it unique? What will be calculated with it later? Where does the data come from, and can the source be repaired? Then look, aloud: `shape`, `sample`, `info`, `value_counts(dropna=False)`, `describe`. Name what you notice before you change anything.",
          "Then work in the fixed order and give your reasons: “I leave the missing times as holes, because the mean skips them, and I would say from how many values it is.” Show that you count before and after. At the end name the rules that you would check in operation, and what you would tell the people who fill in the form. Typical follow-ups: what does `errors=\"coerce\"` hide, how do you find duplicates with different spellings, when is filling with the mean harmful? You now know the answers to all of them."],
      c: ["key","First ask, then look, then change in a fixed order, count, and check rules."], on: ["rule"], o: {"mem":{"l":"Typical question","c":["“clean this table”","what is a row? what is it for?","a plan instead of dropna()"],"hl":[2]}},
      f: [["rule","mem","good","what is a row? what is it for?"]], note: "before = len(df); df = step(df); print(before, \"→\", len(df))", m: ["“clean this table”","what is a row? what is it for?","a plan instead of dropna()"] },
    { tag: "RECAP", n: "The order", h: "What do you take along?", 
      p: ["Leave the raw data alone and clean in a function. Strip blanks, give every sign for “nothing” a real hole, make text into keys with casefold and NFC. Convert numbers with `to_numeric` and dates with a **given** format, and look at everything that `coerce` has lost. Look for duplicates by a key and choose by sorting. Mark the improbable, remove the impossible. At the end stand rules that stop the program if an assumption no longer holds.",
          "The marathon has five runners now, not six. Three birthdays are readable, one is missing and one is an open case. The clubs are two, and everybody can see what was done to the data. That is the real aim: not a table without holes, but one whose holes and corrections can be explained. With such a table you can calculate, and the next lesson does exactly that: it splits a table into groups, calculates per group, and puts the results together again."],
      c: ["key","Holes → text → types → duplicates → outliers → rules. Count at each step."], on: ["rule"], o: {"mem":{"l":"The order","c":["six dirty rows","a function in a fixed order","five runners, one open case, checked rules"],"hl":[2]}},
      f: [["rule","mem","good","a function in a fixed order"]], note: "clean, open_cases = clean(raw)", m: ["six dirty rows","a function in a fixed order","five runners, one open case, checked rules"] },
  ],
  code: { title: 'PYTHON', name: "cleaning.py", lib: "pandas 2.2", src: `import numpy as np
import pandas as pd

raw = pd.DataFrame({
    "name": [" Ada Lovelace", "ada lovelace ", "Ben Oke", "Cleo  Marsh", "Dan Wu", "Eva Lind"],
    "mail": ["ada@x.org", "ADA@x.org", "ben@x.org", "cleo@x.org", None, "eva@x.org"],
    "born": ["1990-04-12", "1990-04-12", "03.11.1985", "1979-02-30", "2001-07-09", ""],
    "time": ["4:05", "4:05", "3:58", "n/a", "5:10", "-"],
    "club": ["LG Nord", "LG Nord", "lg nord", "SC Süd", "-", "SC Sued"]})

def to_holes(df):
    return df.apply(lambda s: s.str.strip()).replace(["", "-", "n/a"], np.nan)

def clean_text(df):
    return df.assign(name=df["name"].str.replace(r"\\s+", " ", regex=True).str.title(),
                     mail=df["mail"].str.casefold(),
                     club=df["club"].str.casefold().replace({"sc sued": "sc süd"}).astype("category"))

def convert(df):
    day = lambda f: pd.to_datetime(df["born"], format=f, errors="coerce")
    t = df["time"].str.extract(r"^(\\d+):(\\d\\d)$").astype("float64")
    return df.assign(born=day("%Y-%m-%d").fillna(day("%d.%m.%Y")), time=(t[0] + t[1] / 60).round(2))

def one_per_mail(df):
    return df[df["mail"].isna() | ~df.duplicated("mail")]           # two missing addresses are not one person

def check(df):
    assert df["mail"].dropna().is_unique, "a mail address twice"
    assert df["time"].dropna().between(2, 8).all(), "impossible time"
    assert df["club"].dropna().isin(["lg nord", "sc süd"]).all(), "unknown club"
    return df

print("holes before:", raw.isna().sum().sum(), "  after to_holes:", raw.pipe(to_holes).isna().sum().sum())
holes = to_holes(raw)
typed = holes.pipe(clean_text).pipe(convert)
for col in ("born", "time"):
    lost = holes.loc[holes[col].notna() & typed[col].isna(), col]
    print(f"not readable in {col}:", lost.to_dict())
clean = typed.pipe(one_per_mail).pipe(check).reset_index(drop=True)
print("rows:", len(raw), "->", len(clean), "\\n")
print(clean.to_string())`, out: `holes before: 1   after to_holes: 5
not readable in born: {3: '1979-02-30'}
not readable in time: {}
rows: 6 -> 5 

           name        mail       born  time     club
0  Ada Lovelace   ada@x.org 1990-04-12  4.08  lg nord
1       Ben Oke   ben@x.org 1985-11-03  3.97  lg nord
2    Cleo Marsh  cleo@x.org        NaT   NaN   sc süd
3        Dan Wu        None 2001-07-09  5.17      NaN
4      Eva Lind   eva@x.org        NaT   NaN   sc süd
` },
  codes: [{ title: 'PYTHON', name: "traps.py", lib: "pandas 2.2", src: `import numpy as np
import pandas as pd

s = pd.Series([3, np.nan, np.nan, 9])
print("fill 0:     ", s.fillna(0).tolist())
print("ffill:      ", s.ffill().tolist(), " limit=1:", s.ffill(limit=1).tolist())
print("interpolate:", s.interpolate().tolist())

print("\\nguessed:    ", pd.to_datetime(pd.Series(["03.11.1985", "04.12.1985"])).dt.strftime("%d %B").tolist())
print("with format:", pd.to_datetime(pd.Series(["03.11.1985", "04.12.1985"]), format="%d.%m.%Y").dt.strftime("%d %B").tolist())

answers = pd.Series(["yes", "no", ""])
print("\\nastype(bool):", answers.astype(bool).tolist(), "  map:", answers.map({"yes": True, "no": False}).tolist())

prices = pd.Series(["3,5", "12", None])
n = pd.to_numeric(prices, errors="coerce")
print("coerce:", n.tolist(), "  lost:", prices[prices.notna() & n.isna()].tolist())

euro = pd.Series(["1.234,50 €", "99,00 €"])
print("euro:", pd.to_numeric(euro.str.replace("[ €.]", "", regex=True).str.replace(",", ".")).tolist())

t = pd.Series([3.9, 4.1, 4.2, 4.4, 42.0])
q1, q3 = t.quantile([.25, .75])
print("\\nmean", round(t.mean(), 2), " median", t.median(), " limit", round(q3 + 1.5 * (q3 - q1), 2), " marked", t[t > q3 + 1.5 * (q3 - q1)].tolist())`, out: `fill 0:      [3.0, 0.0, 0.0, 9.0]
ffill:       [3.0, 3.0, 3.0, 9.0]  limit=1: [3.0, 3.0, nan, 9.0]
interpolate: [3.0, 5.0, 7.0, 9.0]

guessed:     ['11 March', '12 April']
with format: ['03 November', '04 December']

astype(bool): [True, True, False]   map: [True, False, nan]
coerce: [nan, 12.0, nan]   lost: ['3,5']
euro: [1234.5, 99.0]

mean 11.72  median 4.2  limit 4.85  marked [42.0]
` }, { title: 'PYTHON', name: "keys.py", src: `"""Clean with the standard library: keys for comparing, a list of open cases."""
import re
import unicodedata
from datetime import datetime

NOTHING = {"", "-", "n/a"}
CLUBS = {"sc sued": "sc süd"}

def key(text):
    text = re.sub(r"\\s+", " ", text.strip())
    return unicodedata.normalize("NFC", text).casefold()

def day(text):
    for f in ("%Y-%m-%d", "%d.%m.%Y"):                    # known formats, no guessing
        try:
            return datetime.strptime(text, f).date()
        except ValueError:
            pass
    return None

rows = [(" Ada Lovelace", "ada@x.org", "1990-04-12", "LG Nord"), ("ada lovelace ", "ADA@x.org", "1990-04-12", "LG Nord"),
        ("Ben Oke", "ben@x.org", "03.11.1985", "lg nord"), ("Cleo  Marsh", "cleo@x.org", "1979-02-30", "SC Süd"),
        ("Eva Lind", "eva@x.org", "", "SC Sued")]

clean, open_cases = {}, []
for i, (name, mail, born, club) in enumerate(rows):
    d = None if key(born) in NOTHING else day(born)
    if d is None and key(born) not in NOTHING:
        open_cases.append((i, "born", born))
    clean.setdefault(key(mail), (name.strip(), d, CLUBS.get(key(club), key(club))))

for mail, row in clean.items():
    print(f"{mail:11} {row[0]:14} {str(row[1]):11} {row[2]}")
print("open cases:", open_cases)
print("two ways to write ü:", "Su\\u0308d" == "Süd", key("Su\\u0308d") == key("Süd"))`, out: `ada@x.org   Ada Lovelace   1990-04-12  lg nord
ben@x.org   Ben Oke        1985-11-03  lg nord
cleo@x.org  Cleo  Marsh    None        sc süd
eva@x.org   Eva Lind       None        sc süd
open cases: [(3, 'born', '1979-02-30')]
two ways to write ü: False True
` }],
  quiz: [["What does `df.dropna()` without arguments delete?",["Columns with holes","Every row that has a hole in any column","Only completely empty rows"],1,"Use `subset=` to say which column matters."],["`pd.to_datetime([\"03.11.1985\"])` without a format gives …",["3 November","an error","11 March"],2,"The month is assumed to come first. Always give the format."],["What do you do after `errors=\"coerce\"`?",["Look at which values became holes","Delete all holes","Nothing, it is done"],0,"Otherwise data get lost silently."]],
  cheat: ["Order: holes → text → types → duplicates → outliers → rules. Count before and after.","`df.replace([\"\", \"-\", \"n/a\"], np.nan)`; when reading: `na_values=[…]`.","`dropna(subset=[…])`; `fillna(0)`, `ffill(limit=1)`, `interpolate()`: only with a reason.","Key: `s.str.strip().str.casefold().str.normalize(\"NFC\")`; `str.contains(x, regex=False, na=False)`.","`pd.to_numeric(s, errors=\"coerce\")`, then `s[s.notna() & n.isna()]` = what was lost.","`pd.to_datetime(s, format=\"%d.%m.%Y\", errors=\"coerce\")`: never without a format.","`duplicated(key, keep=False)` to look, `sort_values(…).drop_duplicates(key, keep=\"last\")` to choose.","Rules at the end: `is_unique`, `between`, `isin`, required columns. `raw.pipe(f).pipe(g)`."],
}),
/* == end pandas-cleaning == */
/* == pandas-groupby == */
'pandas-groupby': lesson({
  min: 35,
  learn: ["Explain split, apply, combine and what groupby itself calculates","Name results with agg, and calculate several at once","Decide between agg, transform and filter by the shape of the result","Group by several keys and turn the result into a table","Avoid the traps: missing keys, empty categories, means of means","Recognise the fast paths and avoid slow Python functions per group"],
  met: ["Input", "Operation", "Result"],
  boxes: [["tab","The sales","db","one row per sale"],["grp","The groups","layers","rows with one key"],["res","The result","chart","one row per group"],["fast","The speed","zap","names, not functions"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Three coffee shops", h: "Which question begins with “per”?", 
      p: ["A small chain has three shops, Nord, Süd and Hafen. Its table has one row per product and shop: shop, drink, cups sold, takings in euros. The questions of the owner nearly all contain the word **per**: takings per shop, cups per drink and shop, the best drink per shop, the share of each row in the takings of its shop. Everything behind “per” is a key by which rows are put together.",
          "You could solve it with a loop: for each shop a mask, a sum, a list. With three shops that works. With 10,000 shops the loop searches the whole table 10,000 times. `groupby` goes through it **once** and puts every row into its group. Whoever knows `GROUP BY` from SQL knows the idea already. But pandas can do more: besides one row per group it can also give a value back to **every** row, or let whole groups pass or fail. Which of the three you need is the most important question of this lesson."],
      c: ["key","“Per” in a question means groupby. What comes after “per” is the key."], on: ["tab"], o: {"mem":{"l":"Three coffee shops","c":["takings per shop","groupby(\"shop\")[\"euro\"].sum()","one number per shop"],"hl":[2]}},
      f: [["tab","mem","good","groupby(\"shop\")[\"euro\"].sum()"]], note: "df.groupby(\"shop\")[\"euro\"].sum()", m: ["takings per shop","groupby(\"shop\")[\"euro\"].sum()","one number per shop"] },
    { tag: "CONCEPT", n: "Split, apply, combine", h: "What happens inside?", 
      p: ["Three steps, one line. **Split**: `df.groupby(\"shop\")` finds out which rows belong to which key. **Apply**: `[\"euro\"].sum()` calculates one number per group. **Combine**: the numbers become a new Series whose Index are the keys. The object after the first step has not calculated anything yet; it only knows the plan. That is why `print(df.groupby(\"shop\"))` shows nothing useful. With `for key, part in df.groupby(\"shop\"):` you can look at the parts, which helps when searching for a mistake.",
          "The keys end up in the Index and are sorted. Both can be changed: `as_index=False` leaves the key as an ordinary column, which is handy for further joins, and `sort=False` keeps the order of the first appearance and saves some time. A key need not be a column. A Series of the same length works as well, for example a condition: `df.groupby(df[\"euro\"] > 50)[\"cups\"].sum()` compares large and small rows. Choose the columns **before** you calculate, or pandas works on all of them."],
      c: ["key","groupby only plans. The method after it calculates, and the keys become the Index."], on: ["grp"], o: {"mem":{"l":"Split, apply, combine","c":["6 rows, 3 shops","split by key, sum each, put together","Hafen 12, Nord 229, Süd 180"],"hl":[2]}},
      f: [["grp","mem","good","split by key, sum each, put together"]], note: "df.groupby(\"shop\", as_index=False)[\"euro\"].sum()", m: ["6 rows, 3 shops","split by key, sum each, put together","Hafen 12, Nord 229, Süd 180"] },
    { tag: "THEORY", n: "One pass", h: "Why is this so fast?", 
      p: ["Internally pandas first turns the keys into small whole numbers: Hafen 0, Nord 1, Süd 2. For this it uses a hash table, like a Python dictionary. The result is a column of **codes**, one per row: 1, 2, 1, 2, 1, 0. You can see them with `df.groupby(\"shop\").ngroup()`. Then the sum is a simple loop in C: `total[code[i]] += euro[i]`. One pass, no matter how many groups there are, and nothing has to be sorted or cut apart.",
          "That explains three things. Text as a key is slower than numbers, since every text must be hashed: in our test with a million rows 115 milliseconds against 11. A **category** already has the codes, so it took only 40. And the fast loop exists only for what pandas knows by name, such as sum, mean, min, count, std. If you pass a function of your own, pandas must really cut out every group as a Series and call Python for each, and the advantage is gone."],
      c: ["key","Keys become numbers, then one pass in C adds into the right place. Text keys cost hashing."], on: ["grp"], o: {"mem":{"l":"One pass","c":["keys Nord, Süd, Nord, Süd, Nord, Hafen","codes 1, 2, 1, 2, 1, 0","total[code] += euro"],"hl":[2]}},
      f: [["grp","mem","good","codes 1, 2, 1, 2, 1, 0"]], note: "df.groupby(\"shop\").ngroup()   # shows the codes", m: ["keys Nord, Süd, Nord, Süd, Nord, Hafen","codes 1, 2, 1, 2, 1, 0","total[code] += euro"] },
    { tag: "SOLUTION", n: "Named results", h: "How do you calculate several things at once?", 
      p: ["With `agg` you say what each new column is called, what it is made from and how: `df.groupby(\"shop\").agg(euro=(\"euro\", \"sum\"), cups=(\"cups\", \"sum\"), rows=(\"euro\", \"size\"), best=(\"euro\", \"max\"))`. On the left the new name, on the right a pair of column and function name. The result is a flat table with exactly these names, which everybody can read. This is called **named aggregation**, and it is the form that I recommend for programs.",
          "The older form `agg({\"euro\": [\"sum\", \"mean\"]})` gives columns whose names are pairs, `(\"euro\", \"sum\")`. That looks fine and is a nuisance at the next step, since every access needs both parts. Three relatives that are often mixed up: `size` counts rows, `count` counts values that are **not** missing, `nunique` different values. And before you call `df.groupby(\"shop\").sum()` on everything, look at the text columns: pandas adds texts too, and `latte` + `tea` becomes `lattetea`. `mean` raises an error there. With `numeric_only=True` or chosen columns that does not happen."],
      c: ["key","`agg(new_name=(\"column\", \"function\"))`: a flat table with names of your own."], on: ["res"], o: {"mem":{"l":"Named results","c":["3 rows of Nord","sum of euro, sum of cups, size","euro 229, cups 60, rows 3"],"hl":[2]}},
      f: [["res","mem","good","sum of euro, sum of cups, size"]], note: "df.groupby(\"shop\").agg(euro=(\"euro\", \"sum\"), rows=(\"euro\", \"size\"))", m: ["3 rows of Nord","sum of euro, sum of cups, size","euro 229, cups 60, rows 3"] },
    { tag: "CONCEPT", n: "transform", h: "How does every row get the value of its group?", 
      p: ["What share does each row have in the takings of its shop? For that the total of the shop must stand **next to each row**. `df.groupby(\"shop\")[\"euro\"].transform(\"sum\")` calculates the same three sums as before, but gives each one back to all the rows of its group: 229, 180, 229, 180, 229, 12. The result has the length and the Index of the original table, so you can calculate with it at once: `df[\"euro\"] / total` gives 0.52, 0.44, 0.11, 0.56, 0.37 and 1.0.",
          "This saves the detour “group, then join back”. Typical uses: deviation from the mean of the group, share, filling holes with the median of the group, `df[\"x\"].fillna(df.groupby(\"g\")[\"x\"].transform(\"median\"))`. Related to it are methods that give one value per row by nature: `cumsum()` for running totals, `shift()` for the row before **within** the group, `rank()`, `cumcount()` for a number within the group. Whoever knows SQL recognises the window functions, `SUM(...) OVER (PARTITION BY shop)`."],
      c: ["key","`agg` gives one row per group, `transform` one value per row of the original."], on: ["res"], o: {"mem":{"l":"transform","c":["Nord: 120, 25, 84","transform(\"sum\")","229, 229, 229 next to its rows"],"hl":[2]}},
      f: [["res","mem","good","transform(\"sum\")"]], note: "df[\"share\"] = df[\"euro\"] / df.groupby(\"shop\")[\"euro\"].transform(\"sum\")", m: ["Nord: 120, 25, 84","transform(\"sum\")","229, 229, 229 next to its rows"] },
    { tag: "CONCEPT", n: "filter and top", h: "How do you pick rows by their group?", 
      p: ["Sometimes the group decides whether a row stays: only shops with at least two rows, only customers with more than 100 euros. `df.groupby(\"shop\").filter(lambda g: len(g) >= 2)` calls the function once per group and keeps all the rows of the groups with `True`. It reads well, but it is slow with many groups. The same with a mask: `df[df.groupby(\"shop\")[\"euro\"].transform(\"size\") >= 2]`. This is the fast form, and it can be combined with other conditions.",
          "The other question is “the best **per** group”. Two ways: sort and take the first, `df.sort_values(\"euro\", ascending=False).groupby(\"shop\").head(1)`, which with `head(3)` also gives the top three. Or `df.loc[df.groupby(\"shop\")[\"euro\"].idxmax()]`, which looks up the label of the largest value. Mind the trap: `groupby(\"shop\").max()` does **not** give the best row. It takes the maximum of each column separately, and so puts together a row that never existed."],
      c: ["key","Whole rows of the best: sort + `head(1)`, or `idxmax` + `loc`. Not `max()`."], on: ["res"], o: {"mem":{"l":"filter and top","c":["Nord: latte 120, tea 25, latte 84","sorted, head(1) per shop","the complete row latte, 30, 120"],"hl":[2]}},
      f: [["res","mem","good","sorted, head(1) per shop"]], note: "df[df.groupby(\"shop\")[\"euro\"].transform(\"size\") >= 2]", m: ["Nord: latte 120, tea 25, latte 84","sorted, head(1) per shop","the complete row latte, 30, 120"],
      table: [["method","result","for"],["agg","one row per group","key figures"],["transform","one value per original row","shares, deviations"],["filter or a mask","some of the original rows","“only groups that …”"],["head, idxmax","whole rows","the best per group"]] },
    { tag: "THEORY", n: "Order in the group", h: "Which is the second highest sale per shop?", 
      p: ["Groups also have an **order**, namely that of the rows in the table. Four methods use it and give one value per row, as `transform` does. `cumsum()` adds up from the top: the cups of Nord, 30, 10, 20, become 30, 40, 60. `shift()` fetches the value of the previous row **of the same shop**: a hole, 30, 10. `diff()` subtracts it at once. `cumcount()` numbers the rows of a group from 0. Since they depend on the order, sort first, usually by time, or the result means nothing.",
          "`rank()` does not look at the order but at the size. `rank(ascending=False)` gives the largest value of each shop a 1, and with `== 2` you have the second highest sale: 84 euros in Nord, 80 in Süd. Hafen has only one row and so no second place; think of that before somebody asks. With equal values `method` decides: `\"min\"` gives both the better place and leaves the next one free, `\"dense\"` leaves no gap, `\"first\"` counts through by position. In SQL these are RANK, DENSE_RANK and ROW_NUMBER."],
      c: ["key","`cumsum`, `shift`, `diff`, `cumcount` follow the order of the rows, `rank` the size. Sort first."], on: ["grp"], o: {"mem":{"l":"Order in the group","c":["Nord: euro 120, 25, 84","rank(ascending=False) per shop","1, 3, 2, so 84 is the second highest"],"hl":[2]}},
      f: [["grp","mem","good","rank(ascending=False) per shop"]], note: "df[df.groupby(\"shop\")[\"euro\"].rank(ascending=False, method=\"dense\") == 2]", m: ["Nord: euro 120, 25, 84","rank(ascending=False) per shop","1, 3, 2, so 84 is the second highest"] },
    { tag: "CONCEPT", n: "Several keys", h: "What does shop and drink together give?", 
      p: ["`df.groupby([\"shop\", \"drink\"])[\"cups\"].sum()` makes one group per **combination that occurs**: Nord/latte 50, Nord/tea 10, Süd/latte 20, Süd/tea 40, Hafen/tea 5. The Index now has two levels, a `MultiIndex`. You reach into it with the first level, `result.loc[\"Nord\"]`, or with a tuple, `result.loc[(\"Nord\", \"tea\")]`. If you do not want that, `reset_index()` turns the levels back into ordinary columns, and that is usually the more practical form for further steps.",
          "For people a table with two directions is easier to read: `.unstack(\"drink\", fill_value=0)` moves the inner level up into the columns. Now you see at a glance that Hafen sells no latte. This combination was missing in the long form: groups without rows do not appear there at all. That is a difference in meaning, since “0 cups” and “no row” are not the same for the reader. In the next lesson `pivot_table` does both steps in one."],
      c: ["key","Several keys give a MultiIndex. `reset_index` for calculating on, `unstack` for looking at."], on: ["grp"], o: {"mem":{"l":"Several keys","c":["5 combinations in a list","unstack(\"drink\", fill_value=0)","3 shops × 2 drinks, Hafen/latte 0"],"hl":[2]}},
      f: [["grp","mem","good","unstack(\"drink\", fill_value=0)"]], note: "df.groupby([\"shop\", \"drink\"])[\"cups\"].sum().unstack(fill_value=0)", m: ["5 combinations in a list","unstack(\"drink\", fill_value=0)","3 shops × 2 drinks, Hafen/latte 0"] },
    { tag: "PROBLEM", n: "Lost and extra groups", h: "Why does the total not match?", 
      p: ["You add up the groups and get less than the total of the table. The cause is almost always a missing key: rows whose key is `NaN` are left out **silently**. In the test the values 1, 2, 4 with the keys a, missing, a gave 5 instead of 7. With `dropna=False` they get a group of their own. So compare each time: `result.sum() == df[\"euro\"].sum()`. This one line finds the most frequent mistake in evaluations.",
          "The opposite happens with categories. If the key is a `category`, pandas 2 lists **all** categories by default, also those without a single row, with the sum 0. With two such keys each combination is listed, and from 1,000 customers × 1,000 products there will be a million rows, although only a few thousand occur. The parameter is `observed`: with `True` only what really occurs. pandas 2.2 warns if you leave it out, in pandas 3 `True` is the default. Say it explicitly, then the program gives the same result in both."],
      c: ["warn","Missing keys vanish without a word. Compare the sum of the groups with the sum of the table."], bad: ["grp"], o: {"mem":{"l":"Lost and extra groups","c":["keys a, NaN, a with 1, 2, 4","groupby drops the NaN","5 instead of 7; dropna=False: 5 and 2"],"hl":[2]}},
      f: [["grp","mem","bad","groupby drops the NaN"]], note: "df.groupby(\"k\", dropna=False, observed=True)[\"v\"].sum()", m: ["keys a, NaN, a with 1, 2, 4","groupby drops the NaN","5 instead of 7; dropna=False: 5 and 2"] },
    { tag: "PROBLEM", n: "The mean of means", h: "What does the average cup cost?", 
      p: ["What are the average takings per row? If you calculate a mean per shop, 12, 76.33 and 90, and then the mean of these three, you get 59.44. The mean of all six rows is 70.17. The small Hafen shop with one row counted as much as Nord with three. Neither is wrong as a calculation, but they answer different questions: “per shop” or “per row”. A mean may be averaged further only if the groups are equally large, or if you weight.",
          "The same happens with **ratios**. The price per cup, calculated in each row and then averaged, gives 3.27 euros. All the takings divided by all the cups gives 3.37 euros, and that is what a cup really brought in. The rule: carry **sums** through all the steps, and divide only at the end: `g = df.groupby(\"shop\")[[\"euro\", \"cups\"]].sum(); g[\"euro\"] / g[\"cups\"]`. Sums can be added further to months and years, means and ratios cannot. That is why data warehouses store sums and counts."],
      c: ["warn","Do not average means or ratios. Carry sums along, divide at the end."], bad: ["res"], o: {"mem":{"l":"The mean of means","c":["price per cup","mean of the rows 3.27","sum of euros / sum of cups 3.37"],"hl":[2]}},
      f: [["res","mem","bad","mean of the rows 3.27"]], note: "g = df.groupby(\"shop\")[[\"euro\", \"cups\"]].sum(); g[\"price\"] = g[\"euro\"] / g[\"cups\"]", m: ["price per cup","mean of the rows 3.27","sum of euros / sum of cups 3.37"] },
    { tag: "TRADE-OFF", n: "Names against functions", h: "What does a lambda cost?", 
      p: ["`agg(\"sum\")` and `agg(lambda s: s.sum())` give the same result. In our test with a million rows and 10,000 groups, the name took 9 milliseconds and the lambda 740, about 80 times as long. With `transform` it was 27 milliseconds against 2.5 seconds. The reason you know: the name leads to the single pass in C, the function forces pandas to build a Series for every group and to call Python. The cost grows with the **number of groups**, not of rows. With 5 groups you notice nothing.",
          "`apply` is the most general form: your function gets a whole part of the table and may return a number, a row or a table. It is the last resort and not the first. Usually the task can be split: first new columns, then sums by name, then calculate with the results. “Takings per cup” needs no `apply`, as you have just seen. If it has to be, choose the columns before it, or write `include_groups=False`, since from pandas 3 on the key columns are no longer handed over."],
      c: ["key","Function names as text take the fast path. `apply` and lambdas pay per group."], on: ["fast"], o: {"mem":{"l":"Names against functions","c":["10,000 groups, 1,000,000 rows","agg(\"sum\") 9 ms","agg(lambda) 740 ms, apply 1,500 ms"],"hl":[2]}},
      f: [["fast","mem","good","agg(\"sum\") 9 ms"]], note: "g.agg(\"sum\")   # not g.agg(lambda s: s.sum())", m: ["10,000 groups, 1,000,000 rows","agg(\"sum\") 9 ms","agg(lambda) 740 ms, apply 1,500 ms"] },
    { tag: "CASE", n: "A weekly report", h: "How does everything play together?", 
      p: ["The owner wants one table: takings, cups and price per cup for each shop, the share of the shop in the whole, its best drink, and shops with fewer than two rows marked as uncertain. First sums with names: `agg(euro=..., cups=..., rows=...)`. Then ordinary column arithmetic on the small result: `price = euro / cups`, `share = euro / euro.sum()`. This runs on three rows, so its speed does not matter at all.",
          "The best drink per shop needs two steps, since a drink can stand in several rows. First add up per shop and drink, then take the first per shop after sorting. Nord sells 204 euros of latte in two rows. Attach it by label, because both results have the shop as Index: `report[\"best\"] = best.set_index(\"shop\")[\"drink\"]`. The alignment from the first lesson does the join here. At the end the check: the sum of the report must be the sum of the raw table, 421 euros. It is one line, and it belongs in every report."],
      c: ["key","Sums by name, then calculate on the small result, attach by label, check the total."], on: ["res"], o: {"mem":{"l":"A weekly report","c":["6 rows","sums per shop, best drink, share","3 rows, total 421 as in the raw table"],"hl":[2]}},
      f: [["res","mem","good","sums per shop, best drink, share"]], note: "assert report[\"euro\"].sum() == df[\"euro\"].sum()", m: ["6 rows","sums per shop, best drink, share","3 rows, total 421 as in the raw table"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["“Per” means groupby. Decide by the **shape** of the result: one row per group is `agg`, one value per original row is `transform`, a selection of the rows is a mask from `transform` or `head`. Name the results, and give functions as text, so that the fast path is used. Mind missing keys and categories without rows, with `dropna=False` and `observed=True`. Carry sums along and divide at the end. And compare the total before you pass a report on.",
          "In an interview the question often sounds like this: “the second highest order per customer”, “the share of each product in its category”, “customers with more than three purchases”. Behind them are `rank` or `head`, `transform`, and a mask over `transform(\"size\")`. Say first which shape the result has, then the solution almost writes itself. So far everything was in one table. In the next lesson there are several, and we join them, which is where the total can suddenly become **larger**."],
      c: ["key","Shape first: agg = one row per group, transform = one value per row."], on: ["res"], o: {"mem":{"l":"The rules","c":["a question with “per”","which shape has the answer?","agg, transform, or a mask"],"hl":[2]}},
      f: [["res","mem","good","which shape has the answer?"]], note: "groupby(key, dropna=False, observed=True).agg(name=(\"col\", \"sum\"))", m: ["a question with “per”","which shape has the answer?","agg, transform, or a mask"] },
  ],
  code: { title: 'PYTHON', name: "shops.py", lib: "pandas 2.2", src: `import pandas as pd

df = pd.DataFrame({"shop": ["Nord", "Süd", "Nord", "Süd", "Nord", "Hafen"],
                   "drink": ["latte", "latte", "tea", "tea", "latte", "tea"],
                   "cups": [30, 20, 10, 40, 20, 5], "euro": [120.0, 80.0, 25.0, 100.0, 84.0, 12.0]})

print(df.groupby("shop").agg(euro=("euro", "sum"), cups=("cups", "sum"), rows=("euro", "size"), best=("euro", "max")))
print("\\ncodes:", df.groupby("shop").ngroup().tolist())

total = df.groupby("shop")["euro"].transform("sum")
print("\\ntransform:", total.tolist())
print("share:    ", (df["euro"] / total).round(2).tolist())
print("at least 2 rows:", df[df.groupby("shop")["euro"].transform("size") >= 2].index.tolist())

print("\\n", df.groupby(["shop", "drink"])["cups"].sum().unstack(fill_value=0), sep="")

top = df.sort_values("euro", ascending=False).groupby("shop").head(1)
print("\\nbest row per shop:", top[["shop", "drink", "euro"]].values.tolist())
print("max() per column: ", df.groupby("shop").max().loc["Nord"].to_dict(), "<- this row does not exist")

price = df["euro"] / df["cups"]
print("\\nprice per cup: mean of the rows", round(price.mean(), 2), " sums divided", round(df["euro"].sum() / df["cups"].sum(), 2))`, out: `        euro  cups  rows   best
shop                           
Hafen   12.0     5     1   12.0
Nord   229.0    60     3  120.0
Süd    180.0    60     2  100.0

codes: [1, 2, 1, 2, 1, 0]

transform: [229.0, 180.0, 229.0, 180.0, 229.0, 12.0]
share:     [0.52, 0.44, 0.11, 0.56, 0.37, 1.0]
at least 2 rows: [0, 1, 2, 3, 4]

drink  latte  tea
shop             
Hafen      0    5
Nord      50   10
Süd       20   40

best row per shop: [['Nord', 'latte', 120.0], ['Süd', 'tea', 100.0], ['Hafen', 'tea', 12.0]]
max() per column:  {'drink': 'tea', 'cups': 30, 'euro': 120.0} <- this row does not exist

price per cup: mean of the rows 3.27  sums divided 3.37
` },
  codes: [{ title: 'PYTHON', name: "report.py", lib: "pandas 2.2", src: `import timeit
import numpy as np
import pandas as pd

df = pd.DataFrame({"shop": ["Nord", "Süd", "Nord", "Süd", "Nord", "Hafen"],
                   "drink": ["latte", "latte", "tea", "tea", "latte", "tea"],
                   "cups": [30, 20, 10, 40, 20, 5], "euro": [120.0, 80.0, 25.0, 100.0, 84.0, 12.0]})

report = df.groupby("shop").agg(euro=("euro", "sum"), cups=("cups", "sum"), rows=("euro", "size"))
report["price"] = (report["euro"] / report["cups"]).round(2)
report["share"] = (report["euro"] / report["euro"].sum()).round(2)
best = (df.groupby(["shop", "drink"], as_index=False)["euro"].sum()
          .sort_values("euro", ascending=False).drop_duplicates("shop"))
report["best"] = best.set_index("shop")["drink"]              # joined by label
report["uncertain"] = report["rows"] < 2
assert report["euro"].sum() == df["euro"].sum()               # 421, nothing got lost
print(report.to_string())

keys = pd.DataFrame({"k": ["a", None, "a"], "v": [1, 2, 4]})
print("\\nmissing key:", keys.groupby("k")["v"].sum().tolist(), " dropna=False:", keys.groupby("k", dropna=False)["v"].sum().tolist())
cat = pd.DataFrame({"k": pd.Categorical(["a"], ["a", "b"]), "v": [1]})
for observed in (False, True):
    print(f"observed={observed}:", cat.groupby("k", observed=observed)["v"].sum().to_dict())

rng = np.random.default_rng(1)
big = pd.DataFrame({"k": rng.integers(0, 2_000, 200_000), "v": rng.random(200_000)})
g = big.groupby("k")["v"]
ms = lambda f: min(timeit.repeat(f, number=1, repeat=3)) * 1000
name, function = ms(lambda: g.agg("sum")), ms(lambda: g.agg(lambda s: s.sum()))
print("\\nname at least ten times as fast as a lambda:", function > 10 * name)`, out: `        euro  cups  rows  price  share   best  uncertain
shop                                                    
Hafen   12.0     5     1   2.40   0.03    tea       True
Nord   229.0    60     3   3.82   0.54  latte      False
Süd    180.0    60     2   3.00   0.43    tea      False

missing key: [5]  dropna=False: [5, 2]
observed=False: {'a': 1, 'b': 0}
observed=True: {'a': 1}

name at least ten times as fast as a lambda: True
` }, { title: 'PYTHON', name: "onepass.py", src: `"""groupby in plain Python: keys become codes, then one pass adds everything up."""

def factorize(keys):
    names = sorted(set(keys))
    number = {name: i for i, name in enumerate(names)}
    return names, [number[k] for k in keys]

def group_sum(codes, values, n):
    total = [0.0] * n
    for c, v in zip(codes, values):                 # one pass, no matter how many groups
        total[c] += v
    return total

shops = ["Nord", "Süd", "Nord", "Süd", "Nord", "Hafen"]
euro = [120.0, 80.0, 25.0, 100.0, 84.0, 12.0]
cups = [30, 20, 10, 40, 20, 5]

names, codes = factorize(shops)
print("names:", names, " codes:", codes)
total = group_sum(codes, euro, len(names))
print("agg:      ", dict(zip(names, total)))
print("transform:", [total[c] for c in codes])                       # back to every row by its code

rows = group_sum(codes, [1] * len(codes), len(names))
means = [t / n for t, n in zip(total, rows)]
print("mean of the means:", round(sum(means) / len(means), 2), "  real mean:", round(sum(euro) / len(euro), 2))
print("weighted:         ", round(sum(m * n for m, n in zip(means, rows)) / sum(rows), 2))`, out: `names: ['Hafen', 'Nord', 'Süd']  codes: [1, 2, 1, 2, 1, 0]
agg:       {'Hafen': 12.0, 'Nord': 229.0, 'Süd': 180.0}
transform: [229.0, 180.0, 229.0, 180.0, 229.0, 12.0]
mean of the means: 59.44   real mean: 70.17
weighted:          70.17
` }],
  quiz: [["Each row is to get the total of its group next to it. What do you take?",["agg","transform","filter"],1,"transform returns one value per original row."],["The sum of all groups is smaller than the sum of the table. What is the usual cause?",["Rounding","Too many groups","Rows with a missing key"],2,"They are left out unless you write `dropna=False`."],["Why is `agg(\"sum\")` faster than `agg(lambda s: s.sum())`?",["One pass in C instead of a Python call per group","Text is shorter","The lambda sorts"],0,"The function needs its own Series for each group."]],
  cheat: ["`df.groupby(\"k\")[\"v\"].sum()`: keys in the Index; `as_index=False` keeps them as a column.","`agg(new=(\"column\", \"sum\"), n=(\"column\", \"size\"))`; `size` rows, `count` values, `nunique` different ones.","`transform(\"sum\")`: one value per original row. Shares, deviations, filling per group.","Pick groups: `df[df.groupby(\"k\")[\"v\"].transform(\"size\") >= 2]`.","Best row per group: `sort_values(…).groupby(\"k\").head(1)` or `loc[idxmax()]`, never `max()`.","Several keys: `reset_index()` to go on, `unstack(fill_value=0)` to look at.","`dropna=False` keeps missing keys, `observed=True` lists only categories that occur.","Do not average means: carry sums, divide at the end. Names instead of lambdas."],
}),
/* == end pandas-groupby == */
/* == pandas-merge-reshape == */
'pandas-merge-reshape': lesson({
  min: 35,
  learn: ["Join two tables with merge and choose the right kind","Predict the number of rows of a join, and notice when it grows","Check keys with validate and indicator","Put tables below each other with concat","Turn wide tables into long ones and back","Evaluate with pivot_table, and join by the nearest time"],
  met: ["Input", "Operation", "Result"],
  boxes: [["left","Orders","db","one row per order"],["right","Customers","db","one row per customer"],["join","The join","tool","merge, validate"],["form","The shape","layers","long and wide"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Orders and customers", h: "Why are the data not in one table?", 
      p: ["A shop has two tables. `orders` contains order number, customer number and amount: order 1 by customer 10 for 50 euros, order 2 by 11 for 20, order 3 by 10 again for 30, order 4 by 99 for 70. `customers` contains number and name: 10 Ada, 11 Ben, 12 Cleo. The name does not stand in the orders, since otherwise it would have to be corrected in many places if somebody changes it. Every fact stands in one place, and the customer number connects them.",
          "For an evaluation we need them together: takings per name. Joining looks like a simple step, and it is the place where most wrong numbers arise. Customer 99 is unknown; what happens to the 70 euros? Cleo has ordered nothing; does she appear? And if a customer stands in the second table twice, each of their orders suddenly counts twice. None of this gives an error. So in this lesson one question goes with every join: **how many rows do I expect?**"],
      c: ["key","Before every join, say how many rows must come out. Then count."], on: ["left"], o: {"mem":{"l":"Orders and customers","c":["4 orders, 3 customers","joined by the customer number","3, 4 or 5 rows, depending on the kind"],"hl":[2]}},
      f: [["left","mem","good","joined by the customer number"]], note: "orders.merge(customers, on=\"cust\", how=\"left\")", m: ["4 orders, 3 customers","joined by the customer number","3, 4 or 5 rows, depending on the kind"] },
    { tag: "CONCEPT", n: "merge", h: "How do you join two tables?", 
      p: ["`orders.merge(customers, on=\"cust\", how=\"left\")` reads like this: take every order, look for the row with the same `cust` in the other table, and put its columns to the right. If the columns have different names, write `left_on=\"cust\", right_on=\"id\"`. If both tables have another column with the same name, such as `euro`, the result contains `euro_x` and `euro_y`. Better choose names yourself with `suffixes=(\"\", \"_list\")`, or take only the columns you need: `customers[[\"cust\", \"name\"]]`.",
          "If you leave out `on`, pandas takes **all** columns with the same names as the key. Today that is `cust`; tomorrow somebody adds a column `note` to both tables, and suddenly hardly any row fits. So always write `on`. For a single column there is a shorter way, which can never change the number of rows: `orders[\"cust\"].map(customers.set_index(\"cust\")[\"name\"])`. It works like looking up in a dictionary, and it raises an error if the key stands there twice."],
      c: ["key","Always write `on=` and `how=`. Take along only the columns you need."], on: ["join"], o: {"mem":{"l":"merge","c":["order 1, cust 10","looks for cust 10","order 1, cust 10, 50, Ada"],"hl":[2]}},
      f: [["join","mem","good","looks for cust 10"]], note: "orders.merge(customers[[\"cust\", \"name\"]], on=\"cust\", how=\"left\")", m: ["order 1, cust 10","looks for cust 10","order 1, cust 10, 50, Ada"] },
    { tag: "CONCEPT", n: "Four kinds", h: "What happens to rows without a partner?", 
      p: ["Two rows have no partner: order 4, since customer 99 is missing, and Cleo, who has ordered nothing. `how` decides about them. `inner` drops both, 3 rows remain. `left` keeps all orders, 4 rows, and the name of order 4 is a hole. `right` does the opposite, and `outer` keeps everything, 5 rows, with holes on both sides. **The default is `inner`**, and that is dangerous: 70 euros disappear from the evaluation without a message.",
          "As a rule of thumb: the table whose rows you want to count or add up stands on the left, and you join with `how=\"left\"`. Then no row of it can get lost. If you want to know who has **no** partner, use a mask: `orders[~orders[\"cust\"].isin(customers[\"cust\"])]` finds order 4. This is called an anti-join. And remember the first lesson: holes turn whole numbers into decimals, so after a left join an `int64` column of the right table may be `float64`."],
      c: ["key","`left` keeps all rows of the left table. `inner` is the default and drops silently."], on: ["join"], o: {"mem":{"l":"Four kinds","c":["4 orders, 3 customers, 2 without a partner","inner, left, outer","3, 4, 5 rows"],"hl":[2]}},
      f: [["join","mem","good","inner, left, outer"]], note: "orders[~orders[\"cust\"].isin(customers[\"cust\"])]   # orders without a customer", m: ["4 orders, 3 customers, 2 without a partner","inner, left, outer","3, 4, 5 rows"],
      table: [["how","keeps","rows here"],["inner","only pairs","3"],["left","all orders","4"],["right","all customers","4"],["outer","everything","5"]] },
    { tag: "THEORY", n: "What a join does", h: "How many rows come out?", 
      p: ["pandas builds a hash table for the keys of one table: key → row numbers. Then it goes through the other table and looks up each key. So a join takes time in proportion to the rows of both sides plus the rows of the **result**. And here lies the point: for each key, **every** row on the left is paired with **every** row on the right. If key 10 stands twice on the left and three times on the right, 2 × 3 = 6 rows arise.",
          "So the size of an inner join is the sum over all keys of (left count × right count). In the normal case the key is unique on one side; then there is a 1 as a factor, and nothing grows. If it is unique on **neither** side, the product strikes. With 1,000 rows of the same key on each side it is a million. The most frequent cause in practice is an empty key: pandas treats missing values as equal, so all rows without a key are paired with each other. In SQL that does not happen, since there NULL never equals NULL."],
      c: ["key","Rows of the result = sum over the keys of left count × right count."], on: ["join"], o: {"mem":{"l":"What a join does","c":["key 10: 2 on the left, 3 on the right","each with each","6 rows"],"hl":[2]}},
      f: [["join","mem","good","each with each"]], note: "orders[\"cust\"].value_counts(), addresses[\"cust\"].value_counts()", m: ["key 10: 2 on the left, 3 on the right","each with each","6 rows"] },
    { tag: "PROBLEM", n: "The join trap", h: "Why are there suddenly 250 euros?", 
      p: ["We want the city as well, and join the table of addresses. Ada has moved, and both addresses are in it, Ulm and Bonn. After `orders.merge(addresses, on=\"cust\", how=\"left\")` there are six rows instead of four: each of Ada's orders appears twice, once with Ulm and once with Bonn. The sum of the takings rises from 170 to 250 euros. No error, no warning, and the table looks completely normal.",
          "This is called **fan-out**, and it is among the most expensive mistakes in evaluations, since the number is wrong by a factor that nobody can guess. Do not repair it with `drop_duplicates()` afterwards: the rows are not duplicates, they differ in the city, and two real orders with equal content would disappear. Repair the **cause**: before the join there may be only one row per key in the right table. Which one? The newest address, so sort by date and take the last one per customer. If you need totals, add up first and join afterwards."],
      c: ["warn","A key that occurs twice on the right multiplies the rows on the left, and the sum with them."], bad: ["join"], o: {"mem":{"l":"The join trap","c":["4 orders, 170 euros","join with 2 addresses of Ada","6 rows, 250 euros"],"hl":[2]}},
      f: [["join","mem","bad","join with 2 addresses of Ada"]], note: "len(orders.merge(addresses, on=\"cust\", how=\"left\"))   # 6 instead of 4", m: ["4 orders, 170 euros","join with 2 addresses of Ada","6 rows, 250 euros"], hub: [["sql","join-fanout"]] },
    { tag: "SOLUTION", n: "validate", h: "How do you make the trap impossible?", 
      p: ["Say what you expect, and let pandas check it: `orders.merge(addresses, on=\"cust\", how=\"left\", validate=\"many_to_one\")`. This means: on the left a key may occur several times, on the right only once. With Ada's two addresses there is a `MergeError`: “Merge keys are not unique in right dataset; not a many-to-one merge”. Short forms are `\"m:1\"`, `\"1:1\"` and `\"1:m\"`. It costs little and belongs in **every** join of a program that lives longer than an afternoon.",
          "The second tool is `indicator=True`. It adds a column `_merge` that says for each row whether it comes from `both`, `left_only` or `right_only`. `result[\"_merge\"].value_counts()` shows at a glance how many orders found no customer. For our tables with `outer` it is 3, 1 and 1. A sudden rise of `left_only` usually has a trivial cause, for instance customer numbers with blanks. And finally the old rule: compare the number of rows and the sum before and after."],
      c: ["key","`validate=\"many_to_one\"` stops a multiplying join. `indicator=True` shows rows without a partner."], on: ["join"], o: {"mem":{"l":"validate","c":["addresses with 10 twice","validate=\"m:1\"","MergeError instead of 250 euros"],"hl":[2]}},
      f: [["join","mem","good","validate=\"m:1\""]], note: "orders.merge(a, on=\"cust\", how=\"left\", validate=\"m:1\", indicator=True)", m: ["addresses with 10 twice","validate=\"m:1\"","MergeError instead of 250 euros"] },
    { tag: "PROBLEM", n: "Keys that do not fit", h: "Why does nothing match?", 
      p: ["The join runs, and all the names are empty. The keys look the same but are not. Text against number: `\"10\"` and `10`; here pandas helps and raises a `ValueError` if the types of the columns differ. Text against text it cannot check: `\"0010\"` and `\"10\"`, `\"A-7\"` and `\"a-7 \"`, letters with accents in two forms. So clean keys **before** the join in the same way on both sides, best with the same function, as in the last lesson but one.",
          "Decimals as keys are a trap of their own. If a hole has turned the customer numbers into `float64`, `10.0` still finds `10`, but with calculated values, such as 0.1 + 0.2 and 0.3, nothing fits. Never join by a calculated decimal; take cents as whole numbers. And missing keys: rows without a customer number find each other. Take them out first, `orders.dropna(subset=[\"cust\"])`, and treat them separately. A quick test before every join: how large is the share that finds a partner? `orders[\"cust\"].isin(customers[\"cust\"]).mean()` is 0.75 here."],
      c: ["warn","Same look is not equality. Clean keys on both sides with the same function, and look at the share of matches."], bad: ["join"], o: {"mem":{"l":"Keys that do not fit","c":["\"A-7\" and \"a-7 \"","compared character by character","no match, NaN in the name"],"hl":[2]}},
      f: [["join","mem","bad","compared character by character"]], note: "orders[\"cust\"].isin(customers[\"cust\"]).mean()   # 0.75", m: ["\"A-7\" and \"a-7 \"","compared character by character","no match, NaN in the name"] },
    { tag: "CONCEPT", n: "concat", h: "How do you put tables below each other?", 
      p: ["Twelve monthly files with the same columns do not need a join but `pd.concat([jan, feb, mar], ignore_index=True)`. The rows are put below each other, and the columns are matched **by name**. If a column is missing in a file, there are holes; if somebody has renamed `euro` to `amount`, two half-empty columns arise. So check afterwards that no column is new. Without `ignore_index=True` the old labels remain, and 0 occurs twelve times.",
          "If you need to know the origin, pass a dictionary: `pd.concat({\"jan\": jan, \"feb\": feb}, names=[\"month\"])` gives an Index level with the name. The most common mistake concerns speed: in a loop `df = pd.concat([df, part])` copies everything collected so far in each round, so with 1,000 parts about 500 times as much as necessary. Collect the parts in a **list** and call `concat` once at the end. With `axis=1` tables are put next to each other, and there alignment by label applies again."],
      c: ["key","Collect parts in a list, one `concat` at the end, with `ignore_index=True`."], on: ["form"], o: {"mem":{"l":"concat","c":["a list of 12 tables","concat once","one table, columns matched by name"],"hl":[2]}},
      f: [["form","mem","good","concat once"]], note: "pd.concat([pd.read_csv(f) for f in files], ignore_index=True)", m: ["a list of 12 tables","concat once","one table, columns matched by name"] },
    { tag: "THEORY", n: "Long and wide", h: "Which shape should a table have?", 
      p: ["A table with the columns name, jan, feb, mar is called **wide**: a variable, the month, is hidden in the column names. People like to read it. But every question about months becomes awkward: the mean per month, only months after February, a new month needs a new column. In the **long** form there is one row per name and month, with the columns name, month, n. This principle is called “tidy data”: each variable is a column, each observation a row.",
          "Almost all tools want the long form: `groupby(\"month\")`, filters, joins with a table of holidays, plotting libraries, databases. New months are new rows, and no program has to be changed. The wide form is right at the **end**, for a report or a matrix for a calculation. So the usual way is: a wide Excel file comes in, `melt` makes it long, all calculations happen in the long form, and `pivot_table` makes a wide table for people again. If you catch yourself writing a loop over column names, `melt` is probably missing."],
      c: ["key","Calculate in the long form, show in the wide one. Column names must not contain data."], on: ["form"], o: {"mem":{"l":"Long and wide","c":["name, jan, feb","the month becomes a column","name, month, n: one row per observation"],"hl":[2]}},
      f: [["form","mem","good","the month becomes a column"]], note: "wide.melt(id_vars=\"name\", var_name=\"month\", value_name=\"n\")", m: ["name, jan, feb","the month becomes a column","name, month, n: one row per observation"] },
    { tag: "CONCEPT", n: "melt and pivot", h: "How do you turn a table?", 
      p: ["`wide.melt(id_vars=\"name\", var_name=\"month\", value_name=\"n\")` keeps `name` and puts the other columns below each other. From 2 rows with 2 months there are 4 rows. An empty cell becomes a row with a hole; decide whether you want it, otherwise `.dropna(subset=[\"n\"])`. If the column names contain two things, such as `sales_2025`, split them afterwards with `str.split(\"_\", expand=True)`.",
          "Back again: `long.pivot(index=\"name\", columns=\"month\", values=\"n\")`. This is pure rearranging without calculation. So each pair of name and month may occur only once, or else pandas would not know which number to put into the cell; there is a `ValueError`: “Index contains duplicate entries, cannot reshape”. Take this message seriously. Either there are duplicates in the data, or you want to add up, and then `pivot_table` is the right tool. By the way, the columns come out sorted by the alphabet, feb before jan. Give the order yourself, or use real dates or an ordered category."],
      c: ["key","`melt` = wide to long, `pivot` = long to wide, without calculating, so every pair only once."], on: ["form"], o: {"mem":{"l":"melt and pivot","c":["Ada 5 and 6, Ben 7 and –","melt: 4 rows, one of them a hole","pivot: the same table again"],"hl":[2]}},
      f: [["form","mem","good","melt: 4 rows, one of them a hole"]], note: "long.pivot(index=\"name\", columns=\"month\", values=\"n\")[[\"jan\", \"feb\"]]", m: ["Ada 5 and 6, Ben 7 and –","melt: 4 rows, one of them a hole","pivot: the same table again"] },
    { tag: "CONCEPT", n: "pivot_table", h: "How do you get the table for the boss?", 
      p: ["`df.pivot_table(index=\"name\", columns=\"month\", values=\"n\", aggfunc=\"sum\", fill_value=0, margins=True)` groups by two keys, adds up and turns the result, in one step. It is the same as `groupby([\"name\", \"month\"])[\"n\"].sum().unstack(fill_value=0)`. `margins=True` adds a row and a column `All` with the totals. Whoever comes from Excel knows this as a pivot table, and the four fields have the same meaning.",
          "One trap has caught nearly everybody: the default of `aggfunc` is **`\"mean\"`**. If Ada has two entries for January, 1 and 2, the cell shows 1.5 and not 3. As long as each pair occurs only once, sum and mean are equal, and the mistake sleeps until the first double entry. So always write `aggfunc`. For mere counting there is `pd.crosstab(df[\"name\"], df[\"month\"])`, and with `normalize=\"index\"` it gives shares per row. And missing keys are dropped here too, as with `groupby`."],
      c: ["warn","Without `aggfunc` `pivot_table` calculates the **mean**. Always write what you want."], on: ["form"], o: {"mem":{"l":"pivot_table","c":["Ada, jan: 1 and 2","aggfunc missing","1.5; with \"sum\": 3"],"hl":[2]}},
      f: [["form","mem","good","aggfunc missing"]], note: "df.pivot_table(index=\"name\", columns=\"month\", values=\"n\", aggfunc=\"sum\", fill_value=0)", m: ["Ada, jan: 1 and 2","aggfunc missing","1.5; with \"sum\": 3"] },
    { tag: "CASE", n: "The price of the day", h: "How do you join by “the last one before”?", 
      p: ["The price of a product changes now and then: 3 euros from 1 January, 4 euros from 1 February. The sales have dates such as 15 January. No date is equal to another, so a normal join finds nothing. What is wanted is the **last price before or on** the day of the sale. For this there is `pd.merge_asof(sales, prices, on=\"day\")`: 15 January gets 3 euros, 1 February already 4, and a sale on 1 December before gets a hole, since there was no price yet.",
          "Both tables must be sorted by `day`, or there is a `ValueError`: “left keys must be sorted”. Then pandas walks through both at once, like with a zip, which is fast. With `by=\"product\"` each product is looked up separately, with `tolerance=pd.Timedelta(\"7D\")` a value that is too old does not count, and `direction=\"nearest\"` takes the nearest one in either direction. This is used for exchange rates, for measurements by two devices with different clocks, and for the question which version was active at the time of an error."],
      c: ["key","`merge_asof` takes the last value before or at the time. Both sides sorted by time."], on: ["join"], o: {"mem":{"l":"The price of the day","c":["sale on 15 January","last price before it: 1 January","3 euros"],"hl":[2]}},
      f: [["join","mem","good","last price before it: 1 January"]], note: "pd.merge_asof(sales.sort_values(\"day\"), prices, on=\"day\", by=\"product\")", m: ["sale on 15 January","last price before it: 1 January","3 euros"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["Say before each join how many rows you expect. Write `on`, `how` and `validate` each time. `left` keeps the table that you count, `inner` drops silently. A key that occurs several times on both sides multiplies the rows, and the sums become too large. Clean keys on both sides in the same way, and take out missing ones. Parts are collected in a list and put together once. Calculate in the long form and turn the table only at the end, always with `aggfunc`.",
          "Of the 170 euros nothing gets lost and nothing is added now: order 4 stands there with the note that its customer is unknown, and Ada's old address no longer doubles anything. In an interview, name fan-out by yourself as soon as the word join is mentioned; few do, and everybody who works with data has suffered from it. In the next lesson time becomes the key: resampling, moving windows, time zones and gaps."],
      c: ["key","Expect a number of rows, write `validate`, compare the sum."], on: ["join"], o: {"mem":{"l":"The rules","c":["orders 4 rows, 170 euros","left join, validate=\"m:1\"","still 4 rows and 170 euros"],"hl":[2]}},
      f: [["join","mem","good","left join, validate=\"m:1\""]], note: "assert len(result) == len(orders)", m: ["orders 4 rows, 170 euros","left join, validate=\"m:1\"","still 4 rows and 170 euros"] },
  ],
  code: { title: 'PYTHON', name: "joins.py", lib: "pandas 2.2", src: `import pandas as pd

orders = pd.DataFrame({"order": [1, 2, 3, 4], "cust": [10, 11, 10, 99], "euro": [50, 20, 30, 70]})
customers = pd.DataFrame({"cust": [10, 11, 12], "name": ["Ada", "Ben", "Cleo"]})
addresses = pd.DataFrame({"cust": [10, 10, 11], "city": ["Ulm", "Bonn", "Köln"], "since": ["2019", "2024", "2021"]})

for how in ("inner", "left", "right", "outer"):
    r = orders.merge(customers, on="cust", how=how)
    print(f"{how:6} {len(r)} rows, {r['euro'].sum():.0f} euros")

r = orders.merge(customers, on="cust", how="outer", indicator=True)
print("\\n", r.to_string(), sep="")
print("without a customer:", orders.loc[~orders["cust"].isin(customers["cust"]), "order"].tolist())

wrong = orders.merge(addresses, on="cust", how="left")
print(f"\\nfan-out: {len(orders)} -> {len(wrong)} rows, {orders['euro'].sum()} -> {wrong['euro'].sum()} euros")
try:
    orders.merge(addresses, on="cust", how="left", validate="many_to_one")
except pd.errors.MergeError as e:
    print("MergeError:", e)
newest = addresses.sort_values("since").drop_duplicates("cust", keep="last")
right = orders.merge(newest, on="cust", how="left", validate="many_to_one")
assert len(right) == len(orders)
print("newest address:", right["city"].tolist(), right["euro"].sum(), "euros")`, out: `inner  3 rows, 100 euros
left   4 rows, 170 euros
right  4 rows, 100 euros
outer  5 rows, 170 euros

   order  cust  euro  name      _merge
0    1.0    10  50.0   Ada        both
1    3.0    10  30.0   Ada        both
2    2.0    11  20.0   Ben        both
3    NaN    12   NaN  Cleo  right_only
4    4.0    99  70.0   NaN   left_only
without a customer: [4]

fan-out: 4 -> 6 rows, 170 -> 250 euros
MergeError: Merge keys are not unique in right dataset; not a many-to-one merge
newest address: ['Bonn', 'Köln', 'Bonn', nan] 170 euros
` },
  codes: [{ title: 'PYTHON', name: "shapes.py", lib: "pandas 2.2", src: `import pandas as pd

wide = pd.DataFrame({"name": ["Ada", "Ben"], "jan": [5, 7], "feb": [6, None]})
long = wide.melt(id_vars="name", var_name="month", value_name="n")
print(long.to_string(index=False))
print("\\nback again:\\n", long.pivot(index="name", columns="month", values="n")[["jan", "feb"]].to_string(), sep="")

visits = pd.DataFrame({"name": ["Ada", "Ada", "Ben"], "month": ["jan", "jan", "feb"], "n": [1, 2, 3]})
try:
    visits.pivot(index="name", columns="month", values="n")
except ValueError as e:
    print("\\npivot:", e)
print("pivot_table without aggfunc:", visits.pivot_table(index="name", columns="month", values="n").loc["Ada", "jan"])
print(visits.pivot_table(index="name", columns="month", values="n", aggfunc="sum", fill_value=0, margins=True))

day = pd.to_datetime
sales = pd.DataFrame({"day": day(["2026-01-15", "2026-02-01", "2025-12-01"]), "pieces": [1, 2, 3]})
prices = pd.DataFrame({"day": day(["2026-01-01", "2026-02-01"]), "price": [3, 4]})
print("\\n", pd.merge_asof(sales.sort_values("day"), prices, on="day").to_string(index=False), sep="")

parts = [pd.DataFrame({"month": [m], "euro": [e]}) for m, e in (("jan", 5), ("feb", 6))]
print("\\nlabels:", pd.concat(parts).index.tolist(), " ignore_index:", pd.concat(parts, ignore_index=True).index.tolist())`, out: `name month   n
 Ada   jan 5.0
 Ben   jan 7.0
 Ada   feb 6.0
 Ben   feb NaN

back again:
month  jan  feb
name           
Ada    5.0  6.0
Ben    7.0  NaN

pivot: Index contains duplicate entries, cannot reshape
pivot_table without aggfunc: 1.5
month  feb  jan  All
name                
Ada      0    3    3
Ben      3    0    3
All      3    3    6

       day  pieces  price
2025-12-01       3    NaN
2026-01-15       1    3.0
2026-02-01       2    4.0

labels: [0, 0]  ignore_index: [0, 1]
` }, { title: 'PYTHON', name: "hashjoin.py", src: `"""A join in plain Python: a hash table for the right side, then look up each left row."""
from collections import Counter, defaultdict

def join(left, right, on, how="inner", unique_right=False):
    table = defaultdict(list)
    for row in right:
        table[row[on]].append(row)
    if unique_right and any(len(rows) > 1 for rows in table.values()):
        raise ValueError("keys on the right are not unique")
    out = []
    for row in left:
        partners = table.get(row[on], [])
        out += [{**row, **p} for p in partners]               # each partner gives a row of its own
        if not partners and how == "left":
            out.append(row)
    return out

orders = [{"order": 1, "cust": 10, "euro": 50}, {"order": 2, "cust": 11, "euro": 20},
          {"order": 3, "cust": 10, "euro": 30}, {"order": 4, "cust": 99, "euro": 70}]
addresses = [{"cust": 10, "city": "Ulm"}, {"cust": 10, "city": "Bonn"}, {"cust": 11, "city": "Köln"}]

result = join(orders, addresses, "cust", "left")
print("rows:", len(orders), "->", len(result), " euros:", sum(o["euro"] for o in orders), "->", sum(r["euro"] for r in result))

a, b = Counter(o["cust"] for o in orders), Counter(x["cust"] for x in addresses)
print("inner join, predicted:", sum(a[k] * b[k] for k in a), " counted:", len(join(orders, addresses, "cust")))
try:
    join(orders, addresses, "cust", unique_right=True)
except ValueError as e:
    print("validate:", e)`, out: `rows: 4 -> 6  euros: 170 -> 250
inner join, predicted: 5  counted: 5
validate: keys on the right are not unique
` }],
  quiz: [["What is the default of `how` in `merge`?",["left","outer","inner"],2,"So rows without a partner are dropped without a message."],["Key 7 occurs 3 times on the left and 4 times on the right. How many rows does the join give for it?",["7","12","4"],1,"Each with each: 3 × 4."],["What does `pivot_table` calculate if you do not give `aggfunc`?",["The mean","The sum","The number"],0,"It shows only when a pair occurs more than once."]],
  cheat: ["`a.merge(b, on=\"k\", how=\"left\", validate=\"m:1\", indicator=True)`: write it in full each time.","inner = pairs only (default), left = all of the left table, outer = everything.","Rows = sum over keys of left count × right count. Twice on the right: rows and sums grow.","Without a partner: `a[~a[\"k\"].isin(b[\"k\"])]`. Missing keys match each other in pandas.","One column: `a[\"k\"].map(b.set_index(\"k\")[\"name\"])`. Same types and spellings on both sides.","`pd.concat(list_of_parts, ignore_index=True)`: once at the end, never in the loop.","`melt(id_vars, var_name, value_name)` to long; `pivot(index, columns, values)` to wide.","`pivot_table(…, aggfunc=\"sum\", fill_value=0, margins=True)`; `merge_asof` = last value before."],
}),
/* == end pandas-merge-reshape == */
/* == pandas-performance == */
'pandas-performance': lesson({
  min: 35,
  learn: ["Measure where time and memory go before changing anything","Shrink a table with category and smaller number types","Replace iterrows and apply with calculations on columns","Read only what you need, and use Parquet","Evaluate a file that does not fit into memory in chunks","Decide when DuckDB, Polars or a database fits better"],
  met: ["Input", "Operation", "Result"],
  boxes: [["mem","Memory","layers","bytes per column"],["cpu","Time","zap","columns, not rows"],["file","The file","file","CSV, Parquet, chunks"],["out","Other tools","tool","DuckDB, Polars"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "A million taxi rides", h: "When does pandas become slow?", 
      p: ["A table of taxi rides: zone, kilometres, passengers, fare. One million rows, one of them per ride. On disk the CSV file has 47 MB, in memory the table takes 79 MB. The evaluation runs, but it is sluggish, and next month there will be 50 million rows. Then the memory of a laptop is not enough, since pandas keeps everything in memory, and many operations need a second or third copy for a short time. As a rule of thumb you want about five times as much memory as the table takes.",
          "The usual reflex is “pandas is slow, we need a cluster”. In most cases that is wrong. The same table fits into 10 MB if the types are right, and the same calculation runs thousands of times as fast if it does not go row by row. This lesson shows the order in which you look: first measure, then types, then the calculation, then the file, and only at the end another tool. Every step is cheaper than the one after it."],
      c: ["key","Measure → types → columns instead of rows → read less → another tool."], on: ["mem"], o: {"mem":{"l":"A million taxi rides","c":["1,000,000 rides","object and 64 bits","79 MB; with suitable types 10 MB"],"hl":[2]}},
      f: [["mem","mem","good","object and 64 bits"]], note: "df.memory_usage(deep=True).sum() / 1e6", m: ["1,000,000 rides","object and 64 bits","79 MB; with suitable types 10 MB"] },
    { tag: "CONCEPT", n: "Measuring memory", h: "Which column is to blame?", 
      p: ["`df.memory_usage(deep=True)` gives the bytes per column. In our table the zone takes 55 MB and each of the three number columns 8 MB, as a million values of 8 bytes must. So one single text column needs two thirds of everything. The `deep=True` matters: without it pandas counts for `object` only the pointers, 8 bytes per row, and not the texts behind them. The column then looks harmless, and you search in the wrong place.",
          "For time: `%timeit` in a notebook for one line, `cProfile` or `line_profiler` for a program. Measure with a sample that is large enough, since with 100 rows the fixed costs of pandas dominate: every operation has some ten to a hundred microseconds of overhead for checking types and aligning labels. That is why pandas is **slower** than plain Python for tiny tables, and a loop with 100,000 small DataFrames is a bad idea. Put them together into one large table with a key column."],
      c: ["key","`memory_usage(deep=True)` for memory, `%timeit` for time. Without `deep` texts look too small."], on: ["mem"], o: {"mem":{"l":"Measuring memory","c":["zone 55 MB, km 8, passengers 8, euro 8","the text column","70 % of the memory"],"hl":[2]}},
      f: [["mem","mem","good","the text column"]], note: "df.memory_usage(deep=True).sort_values(ascending=False)", m: ["zone 55 MB, km 8, passengers 8, euro 8","the text column","70 % of the memory"] },
    { tag: "SOLUTION", n: "Smaller types", h: "How do 79 MB become 10?", 
      p: ["The zone has six different values, so `astype(\"category\")`: 55 MB become 1 MB, as there is now one byte per row plus a small table. Passengers are between 1 and 5, `pd.to_numeric(df[\"passengers\"], downcast=\"integer\")` picks `int8`, 1 MB instead of 8. Kilometres and fare as `float32` take half, 4 MB each. Together 10 MB, an eighth, and the calculations also become faster, because less has to be fetched from memory. Grouping by zone took 29 instead of 56 milliseconds.",
          "But small types have an edge. `int8` ends at 127: `100 + 100` in two `int8` columns gives **−56**, without an error. The sum of a column is calculated by pandas in 64 bits and is right, but sums of columns are not. `float32` has about seven significant digits; whole numbers above 16,777,216 are no longer all representable. So never for money or ids. And best give the types when **reading**, with `dtype=`, then the large table never comes into being."],
      c: ["key","category for few different values, small whole numbers, `float32` for measurements. Not for money and ids."], on: ["mem"], o: {"mem":{"l":"Smaller types","c":["int8 100 + int8 100","ends at 127","−56 without an error"],"hl":[2]}},
      f: [["mem","mem","good","ends at 127"]], note: "pd.read_csv(f, dtype={\"zone\": \"category\", \"passengers\": \"int8\", \"km\": \"float32\"})", m: ["int8 100 + int8 100","ends at 127","−56 without an error"],
      table: [["column","before","after"],["zone","object, 55 MB","category, 1 MB"],["passengers","int64, 8 MB","int8, 1 MB"],["km","float64, 8 MB","float32, 4 MB"],["euro","float64, 8 MB","float32, 4 MB"]] },
    { tag: "CONCEPT", n: "Text with Arrow", h: "What if every text is different?", 
      p: ["A `category` helps only if values repeat. For names, streets or comments nearly every text is different, and then the table of categories is as large as the data. Here the way of storing helps. With `object` each text is a Python object of its own with about 50 bytes of administration, plus a pointer. **Arrow** puts all the characters one after the other into a single block and notes only where each text begins. 400,000 city names took 25 MB as `object` in our test and 5 MB as `string[pyarrow]`.",
          "The second gain is the time: `.str.lower()` or `.str.contains()` can run over the block in compiled code, without visiting an object for each row. In pandas 2 you ask for it with `astype(\"string[pyarrow]\")` or when reading with `dtype_backend=\"pyarrow\"`, in pandas 3 text is stored this way by default if `pyarrow` is installed. A further advantage: Parquet, DuckDB and Polars use the same layout or a very similar one, so tables can often be handed over without translating each value."],
      c: ["key","Repeated values: `category`. Different texts: Arrow, one block of characters instead of many objects."], on: ["mem"], o: {"mem":{"l":"Text with Arrow","c":["400,000 names as object: 25 MB","one block of characters + starting points","5 MB"],"hl":[2]}},
      f: [["mem","mem","good","one block of characters + starting points"]], note: "df[\"name\"] = df[\"name\"].astype(\"string[pyarrow]\")", m: ["400,000 names as object: 25 MB","one block of characters + starting points","5 MB"] },
    { tag: "THEORY", n: "Why rows are slow", h: "What does iterrows do a hundred thousand times?", 
      p: ["You know the picture from the first lesson: a DataFrame consists of upright columns. `iterrows` cuts across them. For every row it fetches a value from each column, wraps it in a Python object, finds a common type, builds an Index and a Series, and hands it over. This takes about 50 microseconds per row, while the division itself takes less than a nanosecond when a processor works through a column. The calculation is only a tiny fraction of the time.",
          "`df[\"euro\"] / df[\"km\"]` on the other hand goes **once** from Python to C. The types are checked once, then a loop runs over two dense blocks of numbers, and the processor handles several values with one instruction. The fixed costs are spread over all the rows. So the advantage grows with the length of the table. It is not a trick of pandas but the same principle as in the module “NumPy”: bring the loop to where the types are known, and keep the data densely together."],
      c: ["key","`iterrows` builds a Series per row. A column expression checks once and then runs in C."], on: ["cpu"], o: {"mem":{"l":"Why rows are slow","c":["100,000 rows with iterrows","100,000 Series","about 5 seconds for 0.1 ms of calculation"],"hl":[2]}},
      f: [["cpu","mem","good","100,000 Series"]], note: "df[\"euro\"] / df[\"km\"]", m: ["100,000 rows with iterrows","100,000 Series","about 5 seconds for 0.1 ms of calculation"] },
    { tag: "CONCEPT", n: "The ladder", h: "How much does each step bring?", 
      p: ["The fare per kilometre for 100,000 rides, five ways, measured: `iterrows` about 4.8 seconds, `apply(..., axis=1)` 0.8 seconds, `itertuples` 94 milliseconds, a list comprehension with `zip` over two columns 21, and the column expression 0.1. Between the first and the last lies a factor of tens of thousands. Note that `apply` with `axis=1` is **not** vectorised: it is a Python loop in disguise. It looks modern and still builds a Series per row.",
          "Which way when? First look for a column expression, and that includes `np.where`, `np.select`, `.str`, `.dt`, `map` and `groupby` with names. If the logic does not fit, for example because each row calls an old function, take `zip` over exactly the columns you need; it is surprisingly good. If numbers depend on the row before, such as an account with a limit, compile the loop with Numba on arrays. `iterrows` remains for looking at a few rows. For `apply` along columns, `axis=0`, there is no objection: it calls the function once per column."],
      c: ["key","Column expression, then `zip`, then Numba. `apply(axis=1)` is a hidden loop."], on: ["cpu"], o: {"mem":{"l":"The ladder","c":["100,000 rows","iterrows 4,800 ms · apply 800 · zip 21","columns 0.1 ms"],"hl":[2]}},
      f: [["cpu","mem","good","iterrows 4,800 ms · apply 800 · zip 21"]], note: "[f(a, b) for a, b in zip(df[\"euro\"], df[\"km\"])]", m: ["100,000 rows","iterrows 4,800 ms · apply 800 · zip 21","columns 0.1 ms"] },
    { tag: "PROBLEM", n: "Hidden loops", h: "Where else does time disappear?", 
      p: ["Three patterns that look harmless. **Appending in a loop**: `df = pd.concat([df, row])` or `df.loc[len(df)] = ...` copies the whole table each time, so twice as many rows cost four times the time. Collect dictionaries in a list and make the table once at the end. **Searching in a loop**: `df[df[\"id\"] == i]` for 10,000 ids goes through the whole table 10,000 times. Use `groupby`, `merge` or an Index, which need one pass.",
          "**Small tables in a loop**: a function that builds a DataFrame for each customer spends its time on overhead. And one that is not a loop: `object` columns with numbers in them. Then `df[\"a\"] + df[\"b\"]` calls Python's addition for each cell, although it looks like a column expression. `df.dtypes` reveals it at once. A last one: sorting only to get the largest ten. `nlargest(10, \"euro\")` finds them without a complete sort. If you are looking for the cause, count how often a line goes through the **whole** table."],
      c: ["warn","Appending and searching in a loop makes the time grow with the square of the rows."], bad: ["cpu"], o: {"mem":{"l":"Hidden loops","c":["10,000 times df[df[\"id\"] == i]","each time the whole table","one merge or groupby instead"],"hl":[2]}},
      f: [["cpu","mem","bad","each time the whole table"]], note: "rows.append({...})  …  pd.DataFrame(rows)   # once at the end", m: ["10,000 times df[df[\"id\"] == i]","each time the whole table","one merge or groupby instead"] },
    { tag: "CONCEPT", n: "Read less", h: "What does the file format do?", 
      p: ["Our file as CSV: 47 MB, 0.58 seconds to read. Every number is text and has to be translated, and every line must be gone through to find the commas. `engine=\"pyarrow\"` uses several cores and needs 0.16 seconds. `usecols=[\"zone\", \"euro\"]` saves above all memory, less time, since the lines must be read all the same. As **Parquet** the same table has 17 MB and is read in 0.13 seconds, with all types, without any `dtype=` and without guessing.",
          "Parquet stores column by column, in groups of rows, and notes the smallest and largest value for each group. So a reader can skip columns it does not need, and with `filters=[(\"zone\", \"==\", \"North\")]` rows as well. If the data are divided into folders, `year=2026/month=01/`, whole files are not even opened. The best optimisation is always the work that is not done: fewer columns, fewer rows, filtered as **early** as possible. Convert a CSV that you read more than once into Parquet, and be done with it."],
      c: ["key","Load only the columns and rows you need. Parquet can do it, CSV must go through everything."], on: ["file"], o: {"mem":{"l":"Read less","c":["1,000,000 rides","CSV 47 MB, 0.58 s","Parquet 17 MB, 0.13 s, with types"],"hl":[2]}},
      f: [["file","mem","good","CSV 47 MB, 0.58 s"]], note: "pd.read_parquet(f, columns=[\"zone\", \"euro\"], filters=[(\"zone\", \"==\", \"North\")])", m: ["1,000,000 rides","CSV 47 MB, 0.58 s","Parquet 17 MB, 0.13 s, with types"] },
    { tag: "SOLUTION", n: "In chunks", h: "What if it does not fit into memory?", 
      p: ["`pd.read_csv(f, chunksize=200_000)` does not return a table but an iterator that delivers 200,000 rows at a time. You evaluate each part, keep only the small intermediate result, and the part can be forgotten. For takings per zone: `part.groupby(\"zone\")[\"euro\"].sum()` gives six numbers per part, and adding them up gives the total. The memory stays the same, no matter whether the file has one million or one billion rows. In our test it took 1.0 second with five parts.",
          "This works for everything that can be **combined**: sum, count, minimum, maximum. A mean you calculate from sum and count, as in the lesson about groupby. Never average the means of the parts. It does not work simply for the median, for the number of different values, or for sorting, since these need to see everything. For them there are approximations or tools that move data to the disk by themselves. The add needs care too: a zone may be missing in one part, so `total.add(part, fill_value=0)`, or else there is `NaN`."],
      c: ["key","Reduce each part to small sums, then combine. Works for sum, count, min, max, not for the median."], on: ["file"], o: {"mem":{"l":"In chunks","c":["part 1: North 5, South 2; part 2: North 1","add(…, fill_value=0)","North 6, South 2"],"hl":[2]}},
      f: [["file","mem","good","add(…, fill_value=0)"]], note: "for part in pd.read_csv(f, usecols=cols, chunksize=200_000): ...", m: ["part 1: North 5, South 2; part 2: North 1","add(…, fill_value=0)","North 6, South 2"] },
    { tag: "THEORY", n: "Lazy or at once", h: "Why can other tools be faster?", 
      p: ["pandas is **eager**: each line is carried out at once. If you load a table, add a column, filter and group, then it calculates the new column for all rows as well, also for those that the filter throws away in the next line. pandas cannot know what is coming. And most of its operations use only **one** core of the processor. For small tables this does not matter, and it has an advantage: you see each intermediate result.",
          "**Lazy** tools first collect the steps and build a plan. An optimiser rearranges it, as in a database: the filter moves to the front, right into the reading of the file, columns that nobody needs are not loaded, and then all cores work on it in portions. That is how Polars works with `scan_parquet(...)` … `.collect()`, and DuckDB with SQL. They can also process data larger than the memory in many cases. It is not magic: you can do the same in pandas by hand, by filtering early and choosing columns. But you must think of it each time."],
      c: ["key","Eager: each line at once, one core. Lazy: collect the plan, put the filter first, use all cores."], on: ["out"], o: {"mem":{"l":"Lazy or at once","c":["load → new column → filter → group","optimiser","load only matching rows and 2 columns → group"],"hl":[2]}},
      f: [["out","mem","good","optimiser"]], note: "pl.scan_parquet(\"rides/*.parquet\").filter(pl.col(\"zone\") == \"North\").collect()", m: ["load → new column → filter → group","optimiser","load only matching rows and 2 columns → group"] },
    { tag: "TRADE-OFF", n: "When to leave", h: "DuckDB, Polars or stay?", 
      p: ["**Stay** with pandas as long as the table fits comfortably into memory and the evaluation takes seconds. Nearly every library for charts, statistics and machine learning understands it, and everybody in the team can read it. **DuckDB** if you like SQL: it runs inside your program without a server, and reads Parquet files directly, `duckdb.sql(\"SELECT zone, sum(euro) FROM 'rides/*.parquet' GROUP BY zone\").df()`. The heavy step in SQL, the small result as a DataFrame: this mixture is often the simplest solution.",
          "**Polars** if you want to write new pipelines with DataFrames and need speed: another library with strict types, without an Index, with several cores. It is a rewrite, not a switch. **A database or Spark** if several people write at the same time, or if the data do not fit on one computer. That is rarer than people think: a single machine evaluates hundreds of gigabytes of Parquet today. We could not measure DuckDB and Polars in this lesson, since they are not installed on the test computer; so test with **your** data before you rewrite something."],
      c: ["key","Heavy step in DuckDB, small result in pandas: often the smallest change with the largest effect."], on: ["out"], o: {"mem":{"l":"When to leave","c":["50 million rides in Parquet","DuckDB adds up per zone","6 rows as a DataFrame"],"hl":[2]}},
      f: [["out","mem","good","DuckDB adds up per zone"]], note: "duckdb.sql(\"SELECT zone, sum(euro) FROM 'rides/*.parquet' GROUP BY zone\").df()", m: ["50 million rides in Parquet","DuckDB adds up per zone","6 rows as a DataFrame"],
      table: [["situation","tool"],["fits into memory, seconds","pandas"],["large files, SQL is fine","DuckDB + pandas"],["new pipeline, much computing","Polars"],["many writers, one truth","a database"],["too large for one machine","Spark or a warehouse"]] },
    { tag: "INTERVIEW", n: "Typical question", h: "“The script takes an hour. What do you do?”", 
      p: ["Do not answer with a tool, answer with a sequence. First measure: which step takes the hour? Reading, a join, a loop? A profile over a tenth of the data shows it in minutes. Then the largest item only. If reading is slow: fewer columns, Parquet. If a function per row is slow: column expressions. If a join makes the table explode: fix the keys, as this is a **mistake** and not a question of speed. If the memory is full and the computer swaps: types, chunks.",
          "Then say what you check: the result must be the same as before, so compare with the old one on a part of the data, with a tolerance for decimals. And name the point at which you stop: if it takes a minute and runs once a night, nobody gains from ten seconds. An hour of your working time costs more than a larger machine for a month. Follow-ups usually are: why is `apply` slow, what does a category do, how do you calculate a mean in chunks, what does “lazy” mean? You know all the answers."],
      c: ["key","Measure, take the largest item, compare the result, stop when it is good enough."], on: ["cpu"], o: {"mem":{"l":"Typical question","c":["“it takes an hour”","profile: 55 minutes in apply(axis=1)","a column expression: seconds"],"hl":[2]}},
      f: [["cpu","mem","good","profile: 55 minutes in apply(axis=1)"]], note: "pd.testing.assert_series_equal(old, new, rtol=1e-6)", m: ["“it takes an hour”","profile: 55 minutes in apply(axis=1)","a column expression: seconds"] },
    { tag: "RECAP", n: "The order", h: "What do you take along?", 
      p: ["First measure, with `memory_usage(deep=True)` and a profile. Then types: `category` for few different values, small numbers where they cannot overflow. Then calculate with whole columns, and if that does not work, `zip` instead of `iterrows` or `apply(axis=1)`. No appending and no searching in loops. Read only the columns you need, from Parquet. What is too large goes through in chunks with sums that can be combined. Only then change the tool, and only for the heavy step.",
          "Of the taxi rides 10 MB are left instead of 79, and the hour of waiting has become a matter of seconds, without a cluster. This closes the module: you know how labels meet, how to select and to write safely, to clean, to group, to join, to deal with time, and now also how to keep it fast. In the next module the tables leave your computer: pipelines that bring data together every day, check them, and can be repeated if something goes wrong."],
      c: ["key","Types, columns, less data, chunks, and only then another tool."], on: ["cpu"], o: {"mem":{"l":"The order","c":["79 MB, row by row","types + column expressions + Parquet","10 MB and seconds"],"hl":[2]}},
      f: [["cpu","mem","good","types + column expressions + Parquet"]], note: "memory_usage(deep=True) · astype(\"category\") · read_parquet(columns=[…])", m: ["79 MB, row by row","types + column expressions + Parquet","10 MB and seconds"] },
  ],
  code: { title: 'PYTHON', name: "taxi.py", lib: "pandas 2.2", src: `import timeit
import numpy as np
import pandas as pd

n = 200_000
rng = np.random.default_rng(1)
zones = np.array(["Airport", "Centre", "Harbour", "North", "South", "Station"], dtype=object)
df = pd.DataFrame({"zone": zones[rng.integers(0, 6, n)], "km": rng.random(n) * 20 + 0.1,
                   "passengers": rng.integers(1, 6, n), "euro": rng.random(n) * 60})

small = df.assign(zone=df["zone"].astype("category"), km=df["km"].astype("float32"), euro=df["euro"].astype("float32"),
                  passengers=pd.to_numeric(df["passengers"], downcast="integer"))
print("types:", small.dtypes.astype(str).to_dict())
mb = lambda d: d.memory_usage(deep=True).sum() / 1e6
print(f"numbers: {df['km'].memory_usage(index=False) / 1e6} MB -> {small['km'].memory_usage(index=False) / 1e6} MB")
print("whole table at least 6 times smaller:", mb(df) > 6 * mb(small))
print("deep=True shows more for text:", df["zone"].memory_usage(deep=True) > 3 * df["zone"].memory_usage())

part = df.head(5_000)
ways = {"iterrows": lambda: [r["euro"] / r["km"] for _, r in part.iterrows()],
        "apply": lambda: part.apply(lambda r: r["euro"] / r["km"], axis=1).tolist(),
        "zip": lambda: [a / b for a, b in zip(part["euro"], part["km"])],
        "columns": lambda: (part["euro"] / part["km"]).tolist()}
assert all(np.allclose(f(), ways["columns"]()) for f in ways.values())
ms = {k: min(timeit.repeat(f, number=1, repeat=2)) * 1000 for k, f in ways.items()}
print("from slow to fast:", sorted(ms, key=ms.get, reverse=True))
print("iterrows / columns more than 100:", ms["iterrows"] > 100 * ms["columns"])

a = pd.Series([100], dtype="int8")
print("\\nint8: 100 + 100 =", (a + a).tolist(), "  sum of a column:", pd.Series([100, 100], dtype="int8").sum())
print("float32 of 16777217:", int(np.float32(16_777_217)))`, out: `types: {'zone': 'category', 'km': 'float32', 'passengers': 'int8', 'euro': 'float32'}
numbers: 1.6 MB -> 0.8 MB
whole table at least 6 times smaller: True
deep=True shows more for text: True
from slow to fast: ['iterrows', 'apply', 'zip', 'columns']
iterrows / columns more than 100: True

int8: 100 + 100 = [-56]   sum of a column: 200
float32 of 16777217: 16777216
` },
  codes: [{ title: 'PYTHON', name: "chunks.py", lib: "pandas 2.2", src: `import tempfile
from pathlib import Path
import numpy as np
import pandas as pd

n = 60_000
rng = np.random.default_rng(1)
rides = pd.DataFrame({"zone": np.array(["North", "South", "Centre"])[rng.integers(0, 3, n)],
                      "km": rng.random(n).round(3), "euro": rng.integers(5, 60, n)})

with tempfile.TemporaryDirectory() as folder:
    csv, parquet = Path(folder, "rides.csv"), Path(folder, "rides.parquet")
    rides.to_csv(csv, index=False)
    rides.astype({"zone": "category"}).to_parquet(parquet)
    print("Parquet is smaller:", parquet.stat().st_size < csv.stat().st_size)
    print("types kept:", pd.read_parquet(parquet).dtypes.astype(str).to_dict())
    north = pd.read_parquet(parquet, columns=["zone", "euro"], filters=[("zone", "==", "North")])
    print("only matching rows:", len(north) == (rides["zone"] == "North").sum(), north.columns.tolist())

    total, parts = None, 0
    for part in pd.read_csv(csv, usecols=["zone", "euro"], chunksize=25_000):
        s = part.groupby("zone")["euro"].agg(["sum", "count"])       # small: one row per zone
        total = s if total is None else total.add(s, fill_value=0)
        parts += 1

total["mean"] = total["sum"] / total["count"]                        # divide only at the end
at_once = rides.groupby("zone")["euro"].mean()
print("parts:", parts, " same as at once:", np.allclose(total["mean"], at_once))`, out: `Parquet is smaller: True
types kept: {'zone': 'category', 'km': 'float64', 'euro': 'int64'}
only matching rows: True ['zone', 'euro']
parts: 3  same as at once: True
` }, { title: 'PYTHON', name: "stream.py", src: `"""Evaluate a file of any size with constant memory: read, reduce, combine."""
import csv
import io
from itertools import islice

text = "zone,euro\\n" + "\\n".join(f"{z},{e}" for z, e in [("North", 10), ("North", 20), ("North", 60), ("South", 7), ("South", 9), ("North", 30)])

def chunks(rows, size):
    while part := list(islice(rows, size)):
        yield part

def reduce_part(part):
    out = {}
    for row in part:
        s, n, top = out.get(row["zone"], (0, 0, 0))
        e = int(row["euro"])
        out[row["zone"]] = (s + e, n + 1, max(top, e))
    return out

def combine(a, b):
    merged = dict(a)
    for zone, (s, n, top) in b.items():
        s0, n0, top0 = merged.get(zone, (0, 0, 0))                   # a zone may be missing in a part
        merged[zone] = (s0 + s, n0 + n, max(top0, top))
    return merged

total, means = {}, []
for part in chunks(csv.DictReader(io.StringIO(text)), 2):
    small = reduce_part(part)
    means.append(small["North"][0] / small["North"][1])
    total = combine(total, small)
    print("part:", small)
print("total:", total)
print("mean of North:", total["North"][0] / total["North"][1], " mean of the partial means:", sum(means) / len(means))`, out: `part: {'North': (30, 2, 20)}
part: {'North': (60, 1, 60), 'South': (7, 1, 7)}
part: {'South': (9, 1, 9), 'North': (30, 1, 30)}
total: {'North': (120, 4, 60), 'South': (16, 2, 9)}
mean of North: 30.0  mean of the partial means: 35.0
` }],
  quiz: [["Which is a loop in disguise?",["`df[\"a\"] / df[\"b\"]`","`df.apply(f, axis=1)`","`np.where(m, a, b)`"],1,"It builds a Series for each row and calls Python."],["What can you not simply combine from chunks?",["The sum","The maximum","The median"],2,"It needs to see all the values."],["What does `memory_usage` count for object columns without `deep=True`?",["Only the pointers","The texts as well","Nothing"],0,"So texts look much smaller than they are."]],
  cheat: ["Order: measure → types → columns instead of rows → read less → chunks → another tool.","`df.memory_usage(deep=True)`; `astype(\"category\")`; `pd.to_numeric(s, downcast=\"integer\")`; `float32`.","Overflow: `int8` ends at 127, without an error. No float32 for money and ids.","Column expression ≫ `zip` > `itertuples` > `apply(axis=1)` > `iterrows`.","Never append or search in a loop: collect a list, use `merge` or `groupby`.","`read_csv(usecols=, dtype=, engine=\"pyarrow\")`; better `read_parquet(columns=, filters=)`.","`for part in pd.read_csv(f, chunksize=n)`: reduce, `total.add(part, fill_value=0)`, divide at the end.","DuckDB: SQL directly on Parquet, result with `.df()`. Polars: lazy, all cores, no Index."],
}),
/* == end pandas-performance == */
/* == pandas-time-series == */
'pandas-time-series': lesson({
  min: 35,
  learn: ["Use a DatetimeIndex to pick periods and parts of a date","Turn irregular values into even periods with resample","Calculate moving means by rows and by time","Find gaps and decide how to treat them","Work with time zones and the days of 23 and 25 hours","Keep the future out of a calculation with shift"],
  met: ["Input", "Operation", "Result"],
  boxes: [["ts","The series","db","a value per moment"],["res","Periods","layers","resample"],["win","Windows","chart","rolling, shift"],["tz","The clock","shield","UTC and local time"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "A solar panel", h: "What is special about time?", 
      p: ["A solar panel on a roof reports how many kilowatt-hours it has delivered in the last hour. On 1 June: 2 at 9 o'clock, 4 at 10, 6 at 12, 3 at 13. The next day 5 at 9. If you look closely, 11 o'clock is missing, because the radio link was gone. In a table with only numbers nobody would notice. Time is not just any column: it has an order, distances, days and weeks, and something can be missing **between** two rows.",
          "The questions are typical as well. How much per day? What does the course look like without the jumping? Where are gaps? How much more than an hour before? And in which time zone does “9 o'clock” apply at all? pandas was developed for exactly such questions, originally for share prices, and here it has more ready-made tools than almost any other library. The precondition is always the same: **real** moments as the Index, sorted, and with a known time zone."],
      c: ["key","First three steps: `to_datetime` with a format, `set_index`, `sort_index`."], on: ["ts"], o: {"mem":{"l":"A solar panel","c":["9, 10, 12, 13 o'clock","values 2, 4, 6, 3","11 o'clock is missing, and no row says so"],"hl":[2]}},
      f: [["ts","mem","good","values 2, 4, 6, 3"]], note: "s = df.set_index(\"time\")[\"kwh\"].sort_index()", m: ["9, 10, 12, 13 o'clock","values 2, 4, 6, 3","11 o'clock is missing, and no row says so"] },
    { tag: "CONCEPT", n: "The DatetimeIndex", h: "How do you pick a day?", 
      p: ["If the Index contains moments, `loc` understands parts of dates: `s.loc[\"2026-06-01\"]` gives all four values of the day, `s.loc[\"2026-06\"]` the whole month. A slice `s.loc[\"2026-06-01 10:00\":\"2026-06-01 12\"]` contains both ends, and an end that is only an hour or a day means the **whole** hour or day. This needs a sorted Index; if it is mixed up, there is a `KeyError` about a “non-monotonic” Index. `sort_index()` helps.",
          "The parts of a date are at hand: `s.index.hour`, `.day_name()`, `.month`; for a column with `.dt` before it: `df[\"time\"].dt.hour`. So `s.groupby(s.index.hour).mean()` gives the average day: 3.5 at 9 o'clock from two days. Calculating works too: the difference of two moments is a `Timedelta`, and `pd.DateOffset(months=1)` knows the calendar, so 31 January plus one month is 28 February. A `Period` such as `2026-06` stands for the whole month instead of a moment."],
      c: ["key","`loc` with parts of a date picks periods, `.dt` or the Index gives hour, weekday, month."], on: ["ts"], o: {"mem":{"l":"The DatetimeIndex","c":["s.loc[\"2026-06-01\"]","all moments of this day","4 values"],"hl":[2]}},
      f: [["ts","mem","good","all moments of this day"]], note: "s.groupby(s.index.hour).mean()   # the average day", m: ["s.loc[\"2026-06-01\"]","all moments of this day","4 values"] },
    { tag: "CONCEPT", n: "resample", h: "How do hours become days?", 
      p: ["`s.resample(\"D\").sum()` puts the values into even periods and calculates per period: 15 kWh on 1 June, 5 on the 2nd. It is a groupby whose key is time. The abbreviations: `\"min\"`, `\"h\"`, `\"D\"`, `\"W\"` for weeks up to Sunday, `\"MS\"` for months labelled with the first day, `\"ME\"` with the last. The old spellings `\"H\"` and `\"M\"` give a warning in pandas 2.2, and they are gone in version 3. With `agg([\"sum\", \"count\"])` you get several figures at once.",
          "The difference to groupby: resample also produces periods **without** any row. For 11 o'clock, `resample(\"h\").mean()` has a hole, and `resample(\"h\").sum()` has **0**. That is a trap: 0 kWh means “the panel delivered nothing”, but in truth nobody knows. Use `sum(min_count=1)`, then an empty period remains a hole. And always calculate the `count` with it: a day with 23 instead of 24 values has a smaller sum, not less sun."],
      c: ["key","`resample` = groupby by time, including empty periods. Their sum is 0, unless you say `min_count=1`."], on: ["res"], o: {"mem":{"l":"resample","c":["2, 4, –, 6, 3 per hour","resample(\"D\").sum()","15 kWh, from 4 instead of 5 values"],"hl":[2]}},
      f: [["res","mem","good","resample(\"D\").sum()"]], note: "s.resample(\"D\").agg([\"sum\", \"count\"])", m: ["2, 4, –, 6, 3 per hour","resample(\"D\").sum()","15 kWh, from 4 instead of 5 values"] },
    { tag: "THEORY", n: "Edges and labels", h: "Which period does 10:00 belong to?", 
      p: ["In periods of two hours, 10:00 could belong to 8 to 10 or to 10 to 12. pandas takes the left edge along by default: `[10:00, 12:00)`, the end no longer belongs to it. The label is the left edge too. So `resample(\"2h\").sum()` gives 2 at 08:00, 4 at 10:00 and 9 at 12:00. Note the first label: 08:00, although the first value is from 9 o'clock. The periods are counted from midnight, not from the first value.",
          "For our panel this is even wrong. The report at 10:00 is about the hour **before**, 9 to 10. So the right edge belongs to it: `resample(\"2h\", closed=\"right\", label=\"right\")` gives 6 at 10:00, that is, everything from 8 to 10. Only the person who knows the device can decide this; the table does not say it. The sums over the whole time are equal, but every comparison with another source is off by one period. Whole weeks, `ME` and `YE` are closed on the right by default, since they are labelled with their end."],
      c: ["key","By default the left edge belongs to the period and names it. Ask whether a time means the beginning or the end."], on: ["res"], o: {"mem":{"l":"Edges and labels","c":["the value of 10:00","default: 10–12","closed=\"right\": 8–10"],"hl":[2]}},
      f: [["res","mem","good","default: 10–12"]], note: "s.resample(\"2h\", closed=\"right\", label=\"right\").sum()", m: ["the value of 10:00","default: 10–12","closed=\"right\": 8–10"] },
    { tag: "CONCEPT", n: "Moving windows", h: "How do you smooth a jagged line?", 
      p: ["A single cloud makes a dent, and nobody sees the course any more. `s.rolling(3).mean()` lays a window over three rows and moves it along one by one. The first two results are holes, since the window is not full yet; `min_periods=1` allows smaller ones at the beginning. By default the window looks **back**: the result at 12 o'clock contains only what was known by then. With `center=True` it lies in the middle, which looks nicer in a chart, but uses values from the future.",
          "The number of rows is deceptive if some are missing: three rows can be three hours or three days. So with time say a **duration**: `s.rolling(\"2h\").mean()` takes everything from the last two hours, no matter how many rows. At 12 o'clock that is only one value, 6, since 11 is missing, while `rolling(2)` would have averaged 4 and 6. Besides windows there is `ewm(alpha=0.5)`, where older values fade away gradually, and `expanding()` for everything so far."],
      c: ["key","`rolling(3)` counts rows, `rolling(\"2h\")` time. By default the window looks only back."], on: ["win"], o: {"mem":{"l":"Moving windows","c":["12 o'clock, 11 is missing","rolling(2): (4 + 6) / 2","5; rolling(\"2h\"): only the 6"],"hl":[2]}},
      f: [["win","mem","good","rolling(2): (4 + 6) / 2"]], note: "s.rolling(\"3h\", min_periods=2).mean()", m: ["12 o'clock, 11 is missing","rolling(2): (4 + 6) / 2","5; rolling(\"2h\"): only the 6"] },
    { tag: "PROBLEM", n: "Finding gaps", h: "How do you see what is not there?", 
      p: ["A missing row is invisible: no `NaN`, no zero, the table is only shorter. A line in a chart simply runs across. Two ways make it visible. `s.index.to_series().diff()` gives the distance to the row before; everything above an hour is a gap. Here it finds 2 hours at 12 o'clock, and the 20 hours of the night. Or you build the Index that ought to exist, `pd.date_range(start, end, freq=\"h\")`, and take the `difference`: 11 o'clock is missing.",
          "`s.asfreq(\"h\")` turns gaps into rows with `NaN`. After that you can decide, as in the lesson about cleaning: leave them, interpolate short ones with `interpolate(limit=1)`, 5 kWh here, or leave out days with too many. Do this **before** you use `shift` or `rolling` with row numbers, because both count rows and not time. And look for the opposite as well: the same moment twice, for example after a second delivery. `asfreq` then raises an error, so check `s.index.is_unique`."],
      c: ["warn","Missing rows cannot be seen. Compare with the Index that should exist."], bad: ["ts"], o: {"mem":{"l":"Finding gaps","c":["9, 10, 12, 13","asfreq(\"h\")","9, 10, 11 (NaN), 12, 13"],"hl":[2]}},
      f: [["ts","mem","bad","asfreq(\"h\")"]], note: "pd.date_range(s.index[0], s.index[-1], freq=\"h\").difference(s.index)", m: ["9, 10, 12, 13","asfreq(\"h\")","9, 10, 11 (NaN), 12, 13"] },
    { tag: "CONCEPT", n: "shift and diff", h: "What has changed since yesterday?", 
      p: ["`s.shift(1)` moves the values down by one row; next to each value there is now the one before. So `s - s.shift(1)`, in short `s.diff()`, is the change, and `s.pct_change()` the change in per cent. With `shift(1, freq=\"D\")` not the values are moved but the **times**, by one day. Then `s - s.shift(1, freq=\"D\")` compares by label: 9 o'clock today with 9 o'clock yesterday, 5 − 2 = 3, no matter how many rows lie between, and what has no partner becomes a hole.",
          "With several panels in one table you need `groupby` before it: `df.groupby(\"panel\")[\"kwh\"].shift(1)`. Without it the first value of panel B gets the last one of panel A. The mistake gives no error and only one wrong number per panel, which is why it often stays undiscovered. The same goes for `diff`, `rolling` and `ffill`. Remember: as soon as a table contains several series one below the other, every method that looks at neighbouring rows needs a `groupby`."],
      c: ["key","`shift(1)` moves values by rows, `shift(1, freq=\"D\")` moves times. Several series: first `groupby`."], on: ["win"], o: {"mem":{"l":"shift and diff","c":["9 o'clock: 5 today, 2 yesterday","shift(1, freq=\"D\") aligns by time","+3 kWh"],"hl":[2]}},
      f: [["win","mem","good","shift(1, freq=\"D\") aligns by time"]], note: "s - s.shift(1, freq=\"D\")", m: ["9 o'clock: 5 today, 2 yesterday","shift(1, freq=\"D\") aligns by time","+3 kWh"] },
    { tag: "PROBLEM", n: "Time zones", h: "Which 9 o'clock?", 
      p: ["A moment without a time zone is called **naive**: 9 o'clock, but where? pandas calculates with it, until two sources come together. The panel reports in UTC, the electricity meter in local time, and in summer both are two hours apart in Germany. The noon peak appears at 10 o'clock, and the two tables fit nowhere. Two methods, which are often confused: `tz_localize(\"Europe/Berlin\")` **says** in which zone a naive time was meant, and does not change the clock. `tz_convert(\"Europe/Berlin\")` **converts** a known moment.",
          "So 9:00 in UTC becomes 11:00+02:00 with `tz_convert`. Calling `tz_convert` on a naive time is a `TypeError`, and so is comparing a naive time with an aware one, which is a blessing. The rule from the module about dates applies here too: read with `pd.to_datetime(..., utc=True)`, store and calculate in UTC, and convert to local time only for people. With one exception: a **day** is a local thing. Whoever wants the yield per day must convert first and then resample."],
      c: ["warn","`tz_localize` names the zone, `tz_convert` changes the clock. Store UTC, and calculate days in local time."], bad: ["tz"], o: {"mem":{"l":"Time zones","c":["09:00 UTC on 1 June","tz_convert(\"Europe/Berlin\")","11:00+02:00, the same moment"],"hl":[2]}},
      f: [["tz","mem","bad","tz_convert(\"Europe/Berlin\")"]], note: "s.tz_localize(\"UTC\").tz_convert(\"Europe/Berlin\").resample(\"D\").sum()", m: ["09:00 UTC on 1 June","tz_convert(\"Europe/Berlin\")","11:00+02:00, the same moment"] },
    { tag: "THEORY", n: "Changing the clocks", h: "Why does a day have 23 hours?", 
      p: ["On 29 March 2026 the clocks in Berlin jump from 2 to 3. The time 02:30 does **not exist** on this day, and `tz_localize` raises a `NonExistentTimeError`. On 25 October they go back, and 02:30 exists **twice**, first with +02:00, then with +01:00; pandas raises an `AmbiguousTimeError`. Both errors are right: the data are unclear. With `nonexistent=\"shift_forward\"` and `ambiguous=\"infer\"`, which uses the order of the rows, you can say what was meant.",
          "So a local day has 23, 24 or 25 hours, and `resample(\"D\")` with a time zone knows it: for 28 to 30 March the counts are 24, 23, 24. That also changes calculations. 28 March 12:00 plus `pd.Timedelta(\"1D\")` are 24 real hours, so 13:00 the next day. Plus `pd.DateOffset(days=1)` it is 12:00 again, one calendar day. Whoever compares days should therefore take the mean per hour rather than the sum, or the short Sunday looks like bad weather."],
      c: ["key","Local days have 23, 24 or 25 hours. `Timedelta` counts hours, `DateOffset` calendar days."], on: ["tz"], o: {"mem":{"l":"Changing the clocks","c":["28 March 12:00 + one day","Timedelta: 24 hours","13:00; DateOffset: 12:00"],"hl":[2]}},
      f: [["tz","mem","good","Timedelta: 24 hours"]], note: "s.tz_localize(\"Europe/Berlin\", ambiguous=\"infer\", nonexistent=\"shift_forward\")", m: ["28 March 12:00 + one day","Timedelta: 24 hours","13:00; DateOffset: 12:00"] },
    { tag: "CASE", n: "No look into the future", h: "Why is the forecast too good?", 
      p: ["You want to predict tomorrow's yield and take the mean of the last days as an input. In the test the forecast is excellent, in operation it is useless. The cause is nearly always **leakage**: a value from the future has got into the input. `rolling(3).mean()` contains today's value as well, which is exactly what is to be predicted. `rolling(3, center=True)` even contains tomorrow's. And filling gaps with `bfill` or `interpolate` takes a later measurement.",
          "The remedy is a habit: first `shift(1)`, then calculate. `s.shift(1).rolling(3).mean()` uses only what was known the evening before. Test by time as well: train with January to September, check with October, never divide at random, or the model learns from the day after. The same idea belongs in every evaluation with a reference date: which data did we have **at that time**? For joins there is `merge_asof` from the last lesson, which looks only backwards. In interviews about data this is one of the favourite questions."],
      c: ["key","For forecasts first `shift(1)`, then `rolling`. Divide training and test by time."], on: ["win"], o: {"mem":{"l":"No look into the future","c":["rolling(3) contains today","leakage","shift(1).rolling(3): only up to yesterday"],"hl":[2]}},
      f: [["win","mem","good","leakage"]], note: "s.shift(1).rolling(3).mean()   # known the evening before", m: ["rolling(3) contains today","leakage","shift(1).rolling(3): only up to yesterday"] },
    { tag: "INTERVIEW", n: "Typical question", h: "“The yield fell on Sunday. Why?”", 
      p: ["A chart shows a dip on 29 March, and you are asked what you make of it. A quick answer is “bad weather”. A good one first asks how the number came about. How many values are in this day? The day had only 23 hours, because the clocks changed, and perhaps some reports are missing as well. In which time zone was the day cut? In UTC, two hours of a summer day belong to the day before. Only when these things are settled is it worth looking at the weather.",
          "So you show that you look at the **count** beside the sum, that you know the difference between missing and zero, and that a day is a local thing. Then propose a fair comparison: the mean per hour instead of the sum, the same weekday a week earlier with `shift(1, freq=\"7D\")`, and a mark on days with fewer than 20 values. Typical follow-ups: how do you find gaps, what does `rolling` do at a gap, why must a forecast not see today's value? You have met all three in this lesson."],
      c: ["key","First doubt the number: count, gaps, time zone, length of the day. Then look for causes."], on: ["res"], o: {"mem":{"l":"Typical question","c":["a dip on 29 March","23 hours, missing reports, UTC day?","mean per hour, compared with last Sunday"],"hl":[2]}},
      f: [["res","mem","good","23 hours, missing reports, UTC day?"]], note: "s.resample(\"D\").agg([\"mean\", \"count\"])", m: ["a dip on 29 March","23 hours, missing reports, UTC day?","mean per hour, compared with last Sunday"] },
    { tag: "VERSION", n: "Finer and coarser", h: "What has changed with moments?", v: "pandas 3.0", 
      p: ["Up to version 2 pandas usually stored moments in **nanoseconds** since 1970, as `datetime64[ns]`. In 64 bits this is enough only for the years 1677 to 2262, so a founding date of 1492 raised an error. Since version 2 other units are possible, and since version 3 texts and Python's `datetime` are read as **microseconds** by default, `datetime64[us]`, which covers hundreds of thousands of years. For most programs nothing changes.",
          "What breaks: code that turns moments into whole numbers. `s.astype(\"int64\") // 10**9` gave seconds with nanoseconds; with microseconds it gives a number that is too small by a factor of 1,000, without an error. Say the unit first: `s.dt.as_unit(\"s\").astype(\"int64\")`, which is right in both versions. The short forms `\"H\"`, `\"M\"`, `\"Y\"` for periods are gone as well; write `\"h\"`, `\"ME\"`, `\"YE\"`. The programs of this lesson ran with pandas 2.2, and they use the new spellings already."],
      c: ["key","pandas 3 reads moments as microseconds. Before turning them into numbers, name the unit."], on: ["tz"], o: {"mem":{"l":"Finer and coarser","c":["astype(\"int64\") // 10**9","right with ns, wrong with us","as_unit(\"s\").astype(\"int64\")"],"hl":[2]}},
      f: [["tz","mem","good","right with ns, wrong with us"]], note: "s.dt.as_unit(\"s\").astype(\"int64\")   # seconds since 1970 in every version", m: ["astype(\"int64\") // 10**9","right with ns, wrong with us","as_unit(\"s\").astype(\"int64\")"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["Real moments as the Index, sorted, unique and with a time zone: then `loc`, `resample` and `rolling` work as expected. `resample` also makes empty periods, whose sum is 0 if you do not object. `rolling` with a number counts rows, with a duration it counts time. Gaps cannot be seen, so compare with the Index that should exist. With several series below each other first `groupby`. And clarify whether a time names the beginning or the end of a period.",
          "Of the panel we now know: 15 kWh on 1 June, but from four of five hours, and 11 o'clock is missing. That second half of the sentence makes the difference between a number and a reliable statement. Store in UTC, calculate days in local time, and remember that days with 23 and 25 hours exist. For forecasts nothing from the future may enter. In the last lesson of this module it is about size: what do you do if the table does not have five rows but fifty million?"],
      c: ["key","Sorted, unique, with a zone. Look for gaps. Nothing from the future."], on: ["ts"], o: {"mem":{"l":"The rules","c":["15 kWh on 1 June","from how many hours?","4 of 5, 11 o'clock is missing"],"hl":[2]}},
      f: [["ts","mem","good","from how many hours?"]], note: "s.resample(\"D\").agg([\"sum\", \"count\"])", m: ["15 kWh on 1 June","from how many hours?","4 of 5, 11 o'clock is missing"] },
  ],
  code: { title: 'PYTHON', name: "solar.py", lib: "pandas 2.2", src: `import pandas as pd

when = ["2026-06-01 09:00", "2026-06-01 10:00", "2026-06-01 12:00", "2026-06-01 13:00", "2026-06-02 09:00"]
s = pd.Series([2.0, 4.0, 6.0, 3.0, 5.0], index=pd.to_datetime(when))
first = s.loc["2026-06-01"]

print("per day:\\n", s.resample("D").agg(["sum", "count"]), sep="")
print("\\nper hour, mean:       ", first.resample("h").mean().tolist())
print("per hour, sum:        ", first.resample("h").sum().tolist(), " <- 0 is wrong here")
print("sum(min_count=1):     ", first.resample("h").sum(min_count=1).tolist())

show = lambda r: {f"{t:%H:%M}": v for t, v in r.items()}
print("\\n2h, left edge: ", show(first.resample("2h").sum()))
print("2h, right edge:", show(first.resample("2h", closed="right", label="right").sum()))

print("\\nrolling(2):   ", first.rolling(2).mean().tolist())
print("rolling('2h'):", first.rolling("2h").mean().tolist())

should = pd.date_range(first.index[0], first.index[-1], freq="h")
print("\\nmissing:", [str(t) for t in should.difference(first.index)])
print("filled: ", first.asfreq("h").interpolate(limit=1).tolist())
print("compared with yesterday:", (s - s.shift(1, freq="D")).dropna().to_dict())`, out: `per day:
             sum  count
2026-06-01  15.0      4
2026-06-02   5.0      1

per hour, mean:        [2.0, 4.0, nan, 6.0, 3.0]
per hour, sum:         [2.0, 4.0, 0.0, 6.0, 3.0]  <- 0 is wrong here
sum(min_count=1):      [2.0, 4.0, nan, 6.0, 3.0]

2h, left edge:  {'08:00': 2.0, '10:00': 4.0, '12:00': 9.0}
2h, right edge: {'10:00': 6.0, '12:00': 6.0, '14:00': 3.0}

rolling(2):    [nan, 3.0, 5.0, 4.5]
rolling('2h'): [2.0, 3.0, 6.0, 4.5]

missing: ['2026-06-01 11:00:00']
filled:  [2.0, 4.0, 5.0, 6.0, 3.0]
compared with yesterday: {Timestamp('2026-06-02 09:00:00'): 3.0}
` },
  codes: [{ title: 'PYTHON', name: "clock.py", lib: "pandas 2.2", src: `import pandas as pd

t = pd.Timestamp("2026-06-01 09:00")
print("tz_localize:", t.tz_localize("Europe/Berlin"))
print("tz_convert: ", t.tz_localize("UTC").tz_convert("Europe/Berlin"))

for text in ("2026-03-29 02:30", "2026-10-25 02:30"):
    try:
        pd.Timestamp(text).tz_localize("Europe/Berlin")
    except Exception as e:
        print(text, "->", type(e).__name__)
try:
    t < t.tz_localize("UTC")
except TypeError as e:
    print("TypeError:", e)

hours = pd.Series(1, index=pd.date_range("2026-03-28", "2026-03-31", freq="h", tz="Europe/Berlin", inclusive="left"))
print("\\nhours per local day:", hours.resample("D").sum().tolist())
print("hours per UTC day:  ", hours.tz_convert("UTC").resample("D").sum().tolist())

noon = pd.Timestamp("2026-03-28 12:00", tz="Europe/Berlin")
print("\\n+ Timedelta 1D: ", noon + pd.Timedelta("1D"))
print("+ DateOffset 1: ", noon + pd.DateOffset(days=1))

days = pd.Series([1.0, 2.0, 3.0, 10.0], index=pd.date_range("2026-06-01", periods=4))
print("\\nwith today:   ", days.rolling(3).mean().tolist())
print("without today:", days.shift(1).rolling(3).mean().tolist())`, out: `tz_localize: 2026-06-01 09:00:00+02:00
tz_convert:  2026-06-01 11:00:00+02:00
2026-03-29 02:30 -> NonExistentTimeError
2026-10-25 02:30 -> AmbiguousTimeError
TypeError: Cannot compare tz-naive and tz-aware timestamps

hours per local day: [24, 23, 24]
hours per UTC day:   [1, 24, 24, 22]

+ Timedelta 1D:  2026-03-29 13:00:00+02:00
+ DateOffset 1:  2026-03-29 12:00:00+02:00

with today:    [nan, nan, 2.0, 5.0]
without today: [nan, nan, nan, 2.0]
` }, { title: 'PYTHON', name: "window.py", src: `"""resample and a moving window by time, with the standard library."""
from collections import defaultdict, deque
from datetime import datetime, timedelta

data = [("2026-06-01T09:00", 2.0), ("2026-06-01T10:00", 4.0), ("2026-06-01T12:00", 6.0), ("2026-06-01T13:00", 3.0)]
data = [(datetime.fromisoformat(t), v) for t, v in data]

def resample(rows, step):
    groups = defaultdict(list)
    for t, v in rows:
        midnight = t.replace(hour=0, minute=0)
        groups[midnight + (t - midnight) // step * step].append(v)      # the left edge of the period
    t, last, out = min(groups), max(groups), []
    while t <= last:                                                    # also the periods without a row
        out.append((t, sum(groups[t]) if t in groups else None))
        t += step
    return out

def rolling(rows, span):
    window, total = deque(), 0.0
    for t, v in rows:
        window.append((t, v))
        total += v
        while window[0][0] <= t - span:                                 # too old: out on the left
            total -= window.popleft()[1]
        yield t, total / len(window)

for step in (timedelta(hours=1), timedelta(hours=2)):
    print(step, {f"{t:%H:%M}": v for t, v in resample(data, step)})
print("moving mean over 2h:", {f"{t:%H:%M}": m for t, m in rolling(data, timedelta(hours=2))})
gaps = [(f"{a:%H:%M}", f"{b:%H:%M}") for (a, _), (b, _) in zip(data, data[1:]) if b - a > timedelta(hours=1)]
print("gaps:", gaps)`, out: `1:00:00 {'09:00': 2.0, '10:00': 4.0, '11:00': None, '12:00': 6.0, '13:00': 3.0}
2:00:00 {'08:00': 2.0, '10:00': 4.0, '12:00': 9.0}
moving mean over 2h: {'09:00': 2.0, '10:00': 3.0, '12:00': 6.0, '13:00': 4.5}
gaps: [('10:00', '12:00')]
` }],
  quiz: [["What does `resample(\"h\").sum()` give for an hour without any row?",["NaN","The hour is left out","0"],2,"With `min_count=1` it stays a hole."],["`rolling(3)` on data with gaps: what is counted?",["Three rows","Three hours","Three days"],0,"For a duration write `rolling(\"3h\")`."],["What does `tz_localize(\"Europe/Berlin\")` do with a naive time?",["It converts it from UTC","It says that the time is meant in Berlin","It removes the time zone"],1,"The clock does not change. Converting is done by tz_convert."]],
  cheat: ["`s = df.set_index(\"time\")[\"v\"].sort_index()`; `s.loc[\"2026-06-01\"]`, `s.loc[\"2026-06\"]`.","`resample(\"D\").agg([\"sum\", \"count\"])`; `\"min\" \"h\" \"D\" \"W\" \"MS\" \"ME\"`; empty: `sum(min_count=1)`.","Edges: `closed=\"right\", label=\"right\"` if the time names the end of the period.","`rolling(3)` rows, `rolling(\"3h\")` time, `center=True` uses the future; `ewm`, `expanding`.","Gaps: `date_range(…).difference(s.index)`, `asfreq(\"h\")`, `interpolate(limit=1)`.","`shift(1)` by rows, `shift(1, freq=\"D\")` by time; several series: `groupby(…).shift(1)`.","`tz_localize` names the zone, `tz_convert` converts; days in local time have 23–25 hours.","Forecast: `s.shift(1).rolling(3).mean()`; split by time. Seconds: `dt.as_unit(\"s\").astype(\"int64\")`."],
}),
/* == end pandas-time-series == */
};
