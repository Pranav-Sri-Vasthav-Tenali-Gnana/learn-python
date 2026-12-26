export default {
/* == pandas-foundations == */
'pandas-foundations': [
  ["m", "What does a Series consist of?", ["A list of tuples","An array of values and an Index of the same length","A dictionary of columns","A sorted array"], 1, "The labels in the Index decide which values meet in calculations."],
  ["m", "`a + b` for two Series: which values are added?", ["Those with the same label","Those in the same position","Those with the same dtype","The sorted values"], 0, "Alignment: first the labels, then the calculation."],
  ["m", "Label `x` occurs only in `a`. What stands in `a + b` at `x`?", ["The value from a","0","Nothing, x is missing","NaN"], 3, "pandas cannot know what a missing partner means. `fill_value=0` says it."],
  ["m", "Why does an `int64` column often become `float64` after a left join?", ["Joins always calculate with decimals","To save memory","Holes appear, and NaN is a decimal number","The Index contains decimals"], 2, "The type `Int64` can have holes and stays whole."],
  ["m", "What does `4 in s` check for a Series?", ["Whether 4 is a label in the Index","Whether 4 is one of the values","Whether the Series has four elements","Whether the fourth value is true"], 0, "For values: `s.isin([4]).any()`."],
  ["m", "You filter a table. What happens with the labels of the rows?", ["They are numbered anew from 0","They are deleted","They become text","The remaining rows keep their old labels"], 3, "`reset_index(drop=True)` numbers them anew."],
  ["m", "Why is `df.iterrows()` slow?", ["It sorts the table first","For each row a new Series is built from all the columns","It reads the file again","It copies the whole table for each row"], 1, "In addition the types get lost: a row with text and numbers is object."],
  ["m", "Which dtype suits a column with 5 million rows and 12 different countries?", ["object","float64","category","datetime64[ns]"], 2, "Each name is stored once, plus a small number per row."],
  ["m", "How do you find missing values of any kind?", ["`s.isna()`","`s == None`","`s == np.nan`","`s.empty`"], 0, "isna knows NaN, None, NaT and NA. Comparing does not work."],
  ["m", "What does `len(s) - s.count()` say?", ["The number of different values","The number of zeros","The length of the Index","The number of missing values"], 3, "count counts only the values that are there."],
  ["m", "What does a text column have as its dtype in pandas 3?", ["object","str","category","string[python]"], 1, "Since version 3.0 (January 2026). In 2.x it was object."],
  ["m", "How do you recognise a text column in a way that works with pandas 2 and 3?", ["`s.dtype == object`","`s.dtype == \"O\"`","`pd.api.types.is_string_dtype(s)`","`type(s) is str`"], 2, "The comparison with object is False in pandas 3."],
  ["m", "A CSV contains the telephone number 0301234. What does `read_csv` make of it without further details?", ["The whole number 301234","The text \"0301234\"","NaN","An error"], 0, "It looks like a number. `dtype={\"phone\": \"string\"}` keeps it."],
  ["m", "A country column contains `NA` for Namibia. What happens by default?", ["It becomes the text \"Namibia\"","It is an error","It stays \"NA\"","It becomes a missing value"], 3, "NA is in the list of signs for missing. `keep_default_na=False` with your own `na_values` helps."],
  ["m", "What does `pd.to_numeric(s, errors=\"coerce\")` do with the cell “abc”?", ["It raises a ValueError","It becomes NaN","It becomes 0","It stays “abc”"], 1, "Count the holes before and after, or data get lost silently."],
  ["m", "What is the sum of a float column that contains only NaN?", ["NaN","an error","0.0","None"], 2, "With `min_count=1` the result is NaN."],
  ["m", "You want to add two Series by position, not by label. How?", ["`a.to_numpy() + b.to_numpy()`","`a + b`","`a.add(b)`","`a.align(b)`"], 0, "Plain arrays have no labels. Afterwards you attach an Index yourself."],
  ["m", "Which statement about CSV and Parquet is true?", ["Both store the types","CSV is always smaller","Parquet can be read only as a whole","Parquet stores the types and can read single columns"], 3, "CSV is only text and has to be guessed each time."],
  ["m", "What does `df.set_index(\"id\", verify_integrity=True)` do?", ["It sorts by id","It raises an error if an id occurs twice","It deletes double rows","It turns id into text"], 1, "So a double id is found at the entrance and not in a wrong sum."],
  ["m", "`df[\"x\"] = [1, 2, 3]` and `df[\"x\"] = pd.Series([1, 2, 3])` differ. How?", ["The first one is slower","The second one copies the table","The list is placed by position, the Series by label","There is no difference"], 2, "After filtering, the labels are often no longer 0, 1, 2."],
  ["o", `import pandas as pd
a = pd.Series({"x": 1, "y": 2})
b = pd.Series({"y": 10, "z": 20})
print((a + b).to_dict())`, ["{'y': 12}","{'x': 11, 'y': 22}","{'x': 1.0, 'y': 12.0, 'z': 20.0}","{'x': nan, 'y': 12.0, 'z': nan}"], 3, "Union of the labels. Only y has a partner, and the holes turn everything into decimals.", {"lib":"pandas 2.2"}],
  ["o", `import pandas as pd
s = pd.Series([10, 20, 30], index=[2, 0, 1])
print(s[0], s.loc[0], s.iloc[0], 10 in s)`, ["20 20 10 False","10 20 10 True","10 10 10 True","20 20 10 True"], 0, "With whole numbers as labels `s[0]` means the label. iloc counts positions, and `in` asks the labels.", {"lib":"pandas 2.2"}],
  ["o", `import pandas as pd
print(pd.Series([1, 2]).dtype, pd.Series([1, None]).dtype, pd.Series([1, None], dtype="Int64").dtype, pd.Series([1, 2.5]).dtype)`, ["int64 object Int64 float64","int64 int64 Int64 float64","int64 float64 Int64 float64","int64 float64 Int64 object"], 2, "None becomes NaN, a decimal. The type with the capital letter keeps whole numbers.", {"lib":"pandas 2.2"}],
  ["o", `import pandas as pd
df = pd.DataFrame({"a": [5, 6, 7]})
part = df[df["a"] != 6].copy()
part["b"] = pd.Series([1, 2])
part["c"] = [1, 2]
print(part["b"].tolist(), part["c"].tolist())`, ["[1.0, 2.0] [1, 2]","[1.0, nan] [1, 2]","[1.0, nan] [1.0, nan]","[nan, nan] [1, 2]"], 1, "The labels are 0 and 2. The Series has a 0 and a 1, the list has no labels.", {"lib":"pandas 2.2"}],
  ["o", `import pandas as pd
s = pd.Series([4.0, None, 8.0])
print(s.mean(), s.count(), len(s), s.sum(skipna=False))`, ["4.0 3 3 12.0","6.0 2 3 12.0","nan 2 3 nan","6.0 2 3 nan"], 3, "The hole is skipped unless skipna=False is given.", {"lib":"pandas 2.2"}],
  ["o", `import pandas as pd
a = pd.Series([1, 2], index=["k", "k"])
b = pd.Series([10, 20], index=["k", "m"])
print((a + b).tolist())`, ["[11.0, 12.0, nan]","[11, 22]","[11.0, 22.0]","[11.0, 12.0, 21.0, 22.0]"], 0, "Both k meet the one k of b. m has no partner.", {"lib":"pandas 2.2"}],
  ["o", `import io
import pandas as pd
text = "id,plz\\n1,01067\\n2,80331\\n"
print(pd.read_csv(io.StringIO(text))["plz"].tolist(), pd.read_csv(io.StringIO(text), dtype={"plz": "string"})["plz"].tolist())`, ["['01067', '80331'] ['01067', '80331']","[1067.0, 80331.0] ['01067', '80331']","[1067, 80331] ['01067', '80331']","[1067, 80331] ['1067', '80331']"], 2, "Without details the postcode is guessed to be a number.", {"lib":"pandas 2.2"}],
  ["o", `import io
import pandas as pd
text = "land\\nDE\\nNA\\nnull\\n"
a = pd.read_csv(io.StringIO(text))
b = pd.read_csv(io.StringIO(text), keep_default_na=False)
print(a["land"].isna().sum(), b["land"].isna().sum())`, ["0 0","2 0","1 0","2 2"], 1, "NA and null are on the default list of signs for missing.", {"lib":"pandas 2.2"}],
  ["o", `import numpy as np
import pandas as pd
print(np.nan == np.nan, pd.isna(None), pd.isna(pd.NaT), pd.NA is pd.NA, pd.Series([None, None], dtype=float).sum())`, ["True True True True nan","False False True True 0.0","False True True False nan","False True True True 0.0"], 3, "Compare with isna, not with ==. The sum of nothing is 0.", {"lib":"pandas 2.2"}],
  ["o", `import pandas as pd
df = pd.DataFrame({"name": ["Ada", "Ben"], "age": [41, 19]})
print(df.loc[0].dtype, df["age"].dtype, df[["age"]].loc[0].dtype)`, ["object int64 int64","int64 int64 int64","object object int64","object int64 object"], 0, "A row across text and number needs object. If only whole numbers stand in it, the type stays.", {"lib":"pandas 2.2"}],
  ["o", `import pandas as pd
s = pd.Series(["7", "x", "9"])
n = pd.to_numeric(s, errors="coerce")
print(n.tolist(), n.dtype, n.isna().sum())`, ["[7, 0, 9] int64 0","[7.0, 'x', 9.0] object 0","[7.0, nan, 9.0] float64 1","[7, 9] int64 0"], 2, "The unfit cell becomes a hole, and the hole makes decimals.", {"lib":"pandas 2.2"}],
  ["o", `import pandas as pd
c = pd.Series(["b", "a", "b"], dtype="category")
print(c.cat.codes.tolist(), c.cat.categories.tolist(), (c == "b").tolist())`, ["[0, 1, 0] ['b', 'a'] [True, False, True]","[1, 0, 1] ['a', 'b'] [True, False, True]","[1, 0, 1] ['b', 'a', 'b'] [True, False, True]","['b', 'a', 'b'] ['a', 'b'] [1, 0, 1]"], 1, "The categories are sorted, and each row stores only the number.", {"lib":"pandas 2.2"}],
  ["t", "What is alignment, and why is it both useful and dangerous?", "Before each calculation between two pandas objects the labels are compared. The result has the union of the labels, and values with the same label meet, no matter in which order they stand. That prevents the typical mistake with arrays, namely that wrong partners are combined after sorting or filtering. It is dangerous when the labels have no meaning any more, for example after filtering, because then holes appear although the lengths are equal, and because holes turn whole numbers into decimals. With double labels each is combined with each. I reset the index or use to_numpy if positions are meant."],
  ["t", "How do you proceed with an unknown CSV file?", "I read the first thousand rows and look at shape, sample, info, describe and value_counts of the important columns. Then I write a loading function that names what is known: separator, decimal sign, encoding, the columns I need, text for ids, postcodes and telephone numbers, Int64 for whole numbers with holes, a format for dates, and which signs mean missing. At the end it checks rules, such as unique ids and positive prices, and fails if they are broken. The checked table I store as Parquet, so that the types are kept and nothing has to be guessed again."],
  ["t", "Which kinds of missing values does pandas know, and how do they behave?", "NaN is a decimal number and stands in float columns and in text, NaT stands in date columns, None can stand in object columns, and pd.NA belongs to the types Int64, Float64, boolean and string. isna finds all of them. NaN is not equal to itself, comparisons with it are False, whereas comparisons with NA give NA again. Reductions skip missing values, so a mean may rest on few values; I look at count as well. A single NaN turns an int64 column into float64, which can damage large ids."],
  ["t", "What has changed for text columns in pandas 3, and what do you watch when upgrading?", "Text is now recognised as a dtype of its own, str, instead of object. If pyarrow is installed, the text is stored in Arrow form, which saves memory and makes string methods faster. The missing value is NaN. Code that compares dtype with object or uses select_dtypes with object no longer finds text columns, and writing a number into such a column raises an error. I upgrade to 2.3 first, remove the warnings, switch on the option future.infer_string for the tests, and use is_string_dtype for checks. Other large changes are Copy-on-Write and the resolution of dates."],
  ["t", "Why should you avoid loops over rows in pandas?", "A DataFrame stores each column together, with its own type. A row has to be collected from all the columns, and iterrows creates a new Series for each row, in which different types become Python objects. That costs a hundred times more than the calculation itself. An expression on whole columns, such as df.price * df.stock, runs in compiled code. If a loop is unavoidable, itertuples is much faster than iterrows, because it only makes light tuples; or I take the columns out as lists or arrays. For groups there are groupby and transform."],
  ["t", "What is the category type, and when does it do harm?", "It stores each different value once, and per row a small whole number that points to it. With few different values and many rows this saves most of the memory, and grouping, sorting and comparing become faster, because numbers are compared. Categories can also have an order, such as small, medium, large. It does harm when nearly every value is different, for instance names or ids, since then the table of categories is as large as the data. Traps: new values must be added as categories first, joining two different category types gives object, and groupby can list unused categories unless observed=True."],
  ["t", "Why is a column of ids as float64 a problem, and how does it come about?", "As soon as a hole enters an int64 column, for instance by an empty cell in a CSV or by a left join, pandas 2 turns it into float64, because NaN is a decimal number. Above two to the power of 53 a float64 can no longer represent every whole number, so two different ids can become equal, and joins hit the wrong rows. The ids are also printed as 17.0. I avoid it by reading ids as text or as Int64, which has a real missing value, and by checking the dtypes after each join."],
  ["t", "Explain the difference between `s[\"a\"]`, `s.loc[\"a\"]` and `s.iloc[0]`.", "loc looks for the label in the Index, iloc counts positions from 0 and does not look at labels at all. The plain brackets guess: with a label they behave like loc, with a boolean mask they filter, with a slice of whole numbers they count positions. For a Series with whole numbers as labels s[0] means the label 0, which can stand anywhere. In older versions s[0] with text labels counted positions; pandas 3 has removed that. So I write loc and iloc explicitly, because then the reader knows what is meant and nothing depends on the kind of the Index."],
  ["t", "What is the Index good for, apart from naming rows?", "It finds rows by label quickly, since it builds a hash table on the first search, so many lookups by loc do not search the whole column each time. It decides which rows meet in calculations and assignments, and it is the key for joins with join and for concat along the columns. As a DatetimeIndex it allows slices such as df.loc[\"2026-01\"] and resampling. On the other hand I do not have to use it: many people keep all the data in columns and leave the RangeIndex, which is simpler. I only set an Index if its labels are unique and mean something."],
  ["t", "How do you find out why a table takes so much memory, and what do you do?", "df.memory_usage(deep=True) shows the bytes per column; deep is needed, because for object columns otherwise only the pointers are counted. Mostly text columns are the reason. Columns with few different values become category, others Arrow text, which is the default in pandas 3. Whole numbers I make smaller with pd.to_numeric(downcast=\"integer\"), and decimals become float32 if seven digits are enough. The largest saving is not to load columns at all, with usecols or columns in Parquet. If it still does not fit, I read in chunks or change to DuckDB or Polars."],
  ["c", "Alignment", "Plain Python, without pandas: write `add(a, b, fill=None)`. `a` and `b` are dictionaries from label to number. The result is a dictionary with all labels in sorted order. If a partner is missing, use `fill` for it; if `fill` is `None`, the result there is `None`.", `def add(a, b, fill=None):
    return {k: a[k] + b[k] for k in a if k in b}`, `s, d = {"plums": 7, "apples": 10, "pears": 4}, {"pears": 6, "apples": 2, "figs": 1}
r = add(s, d)
assert r == {"apples": 12, "figs": None, "pears": 10, "plums": None}, r
assert list(r) == ["apples", "figs", "pears", "plums"], "sorted labels"
assert add(s, d, 0) == {"apples": 12, "figs": 1, "pears": 10, "plums": 7}
assert add({"x": 0}, {"x": 0}) == {"x": 0}, "0 is a value, not a hole"
assert add({}, {}) == {}`, `def add(a, b, fill=None):
    out = {}
    for k in sorted({*a, *b}):
        x, y = a.get(k, fill), b.get(k, fill)
        out[k] = None if x is None or y is None else x + y
    return out`],
  ["c", "Load with types", "Write `load(source)`, which reads a CSV with the columns `id`, `plz`, `stock`, `day` separated by `;`. `plz` must stay text (dtype `string`), `stock` is a whole number that may be missing (`Int64`), `day` a date in the form `03.01.2026`. If an `id` occurs twice, raise a `ValueError`.", `import pandas as pd

def load(source):
    return pd.read_csv(source, sep=";")`, `import io
import pandas as pd
df = load(io.StringIO("id;plz;stock;day\\n1;01067;5;03.01.2026\\n2;80331;;04.02.2026\\n"))
assert df["plz"].tolist() == ["01067", "80331"]
assert str(df["stock"].dtype) == "Int64" and df["stock"].isna().tolist() == [False, True]
assert df["day"].tolist() == [pd.Timestamp(2026, 1, 3), pd.Timestamp(2026, 2, 4)], "day before month"
try:
    load(io.StringIO("id;plz;stock;day\\n1;1;1;03.01.2026\\n1;2;1;03.01.2026\\n"))
except ValueError:
    pass
else:
    raise AssertionError("double id")`, `import pandas as pd

def load(source):
    df = pd.read_csv(source, sep=";", dtype={"plz": "string", "stock": "Int64"},
                     parse_dates=["day"], date_format="%d.%m.%Y")
    if not df["id"].is_unique:
        raise ValueError("double id")
    return df`, {"lib":"pandas 2.2"}],
  ["c", "Overview", "Write `overview(df)`. It returns a DataFrame with one row per column of `df` (its Index are the column names) and the columns `dtype` (as text), `missing` (number of holes) and `different` (number of different values without holes).", `import pandas as pd

def overview(df):
    return pd.DataFrame({"dtype": df.dtypes, "missing": 0, "different": len(df)})`, `import pandas as pd
df = pd.DataFrame({"n": [1, 1, 2], "x": [1.5, None, None], "t": ["a", "b", None]})
o = overview(df)
assert o.index.tolist() == ["n", "x", "t"] and o.columns.tolist() == ["dtype", "missing", "different"]
assert o["missing"].tolist() == [0, 2, 1]
assert o["different"].tolist() == [2, 1, 2]
assert o["dtype"].tolist()[:2] == ["int64", "float64"], "as text"
assert overview(df.iloc[:0])["missing"].tolist() == [0, 0, 0]`, `import pandas as pd

def overview(df):
    return pd.DataFrame({"dtype": df.dtypes.astype(str), "missing": df.isna().sum(), "different": df.nunique()})`, {"lib":"pandas 2.2"}],
],
/* == end pandas-foundations == */
};
