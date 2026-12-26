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
/* == pandas-selection == */
'pandas-selection': [
  ["m", "How do `loc` and `iloc` differ?", ["loc uses labels, iloc positions","loc reads, iloc writes","loc is for columns, iloc for rows","loc is the older name of iloc"], 0, "And a slice in loc includes its end, one in iloc does not."],
  ["m", "What does `df[[\"rent\"]]` return?", ["A Series","A list","A DataFrame with one column","A NumPy array"], 2, "The inner brackets are a list of column names."],
  ["m", "How do you combine two conditions in a mask?", ["`df[a > 1 and b < 5]`","`df[(df.a > 1) & (df.b < 5)]`","`df[df.a > 1 & df.b < 5]`","`df[df.a > 1, df.b < 5]`"], 1, "& works value by value, and it binds more strongly than comparisons, hence the brackets."],
  ["m", "Why does `if df[\"rent\"] > 0:` raise an error?", ["Because rent contains decimals","Because `>` does not work with a Series","Because `loc` is missing","A Series of many truth values has no single truth value"], 3, "Say what you mean: `.all()` or `.any()`."],
  ["m", "What does `df[mask][\"rent\"] = 0` do?", ["It writes into a temporary table, df does not change","It sets the rents of the chosen rows to 0","It deletes the rows","It raises a KeyError"], 0, "Two calls: the first creates a new table, the second writes into it."],
  ["m", "Which line surely sets the rent for Berlin to 0?", ["`df[df.city == \"Berlin\"].rent = 0`","`df[\"rent\"][df.city == \"Berlin\"] = 0`","`df.query(\"city == 'Berlin'\")[\"rent\"] = 0`","`df.loc[df.city == \"Berlin\", \"rent\"] = 0`"], 3, "One call to the table itself, in every version."],
  ["m", "Which sentence describes Copy-on-Write in pandas 3?", ["Every method copies the table at once","Tables can no longer be changed","Every result behaves like a copy of the original","Copies must be requested with `.copy()`"], 2, "The memory is copied only when somebody writes and another object still uses it."],
  ["m", "What does pandas do under Copy-on-Write with `df.rename(columns=…)`?", ["It copies all the columns","It creates a new table that shares the memory","It changes df directly","It returns a view that writes through"], 1, "The copy is made with the first write, if at all."],
  ["m", "`df[\"a\"].replace(1, 0, inplace=True)`: what happens in pandas 3?", ["df stays unchanged, there is a warning","df is changed","The program stops with a TypeError","Column a is deleted"], 0, "`df[\"a\"]` is an object of its own. Write `df[\"a\"] = df[\"a\"].replace(1, 0)`."],
  ["m", "What does `df.loc[mask, \"rnet\"] = 0` do if the column is called `rent`?", ["KeyError","It changes rent, pandas corrects the name","Nothing","It creates a new column `rnet`"], 3, "Writing with loc enlarges the table without a word. Holes stand in the other rows."],
  ["m", "How do you get a variable into `query`?", ["`query(\"rent < {limit}\")`","`query(\"rent < @limit\")`","`query(\"rent < $limit\")`","`query(\"rent < limit()\")`"], 1, "The @ takes the value from the program. No text is glued together."],
  ["m", "Why should you not build a query from the input of a user?", ["It is too slow","query knows only fixed column names","The text is evaluated as an expression and can do more than compare","The error messages are hard to read"], 2, "As with SQL: values as parameters, never as text."],
  ["m", "What does `df.sort_values(\"rent\")` on a line of its own do?", ["It creates a sorted table that is lost at once","It sorts df","It sorts only the column rent","It raises a warning"], 0, "Write `df = df.sort_values(\"rent\")`."],
  ["m", "What does `between(620, 900)` include?", ["Only the lower limit","Only the upper limit","Neither of them","Both limits"], 3, "With `inclusive=\"left\"` and others you can change it."],
  ["m", "What is the difference between `s.where(m)` and `s.mask(m)`?", ["where filters rows, mask columns","where keeps the values where m is true, mask replaces them","mask is faster","There is none"], 1, "The other places are filled with NaN, or with the second argument."],
  ["m", "Several masks in `np.select` fit one row. Which value is taken?", ["The one of the last mask","There is an error","The one of the first mask that fits","The default"], 2, "As with if and elif."],
  ["m", "What happens with values that are missing in the dictionary for `s.map({...})`?", ["They stay as they are","KeyError","They become 0","They become NaN"], 3, "`s.replace({...})` leaves unknown values as they are."],
  ["m", "Why is `np.where` better than a loop with `if` for a new column?", ["It works on whole columns in compiled code","It needs no condition","It changes the table itself","It works only with text"], 0, "The loop takes a Python step per row."],
  ["m", "`df.loc[[101, 999]]`, and there is no label 999. What happens?", ["The row 999 is filled with NaN","Only the row 101 is returned","KeyError","An empty table"], 2, "`reindex([101, 999])` would give a row of holes."],
  ["m", "How do you prepare a pandas 2 program for Copy-on-Write?", ["Add `.copy()` everywhere","Run the tests with `mode.copy_on_write = \"warn\"` or `True`","Replace loc by iloc","Switch off the warnings"], 1, "\"warn\" reports the places whose behaviour changes."],
  ["o", `import pandas as pd
s = pd.Series([1, 2, 3, 4], index=[10, 20, 30, 40])
print(len(s.loc[10:30]), len(s.iloc[0:2]), len(s.loc[15:35]))`, ["2 2 2","3 3 2","3 2 2","3 2 0"], 2, "loc includes the end. In a sorted Index the limits need not exist: 20 and 30.", {"lib":"pandas 2.2"}],
  ["o", `import pandas as pd
df = pd.DataFrame({"a": [1, 2, 3], "b": [4, 5, 6]})
print(type(df["a"]).__name__, type(df[["a"]]).__name__, type(df.loc[0]).__name__, type(df.loc[[0]]).__name__)`, ["Series DataFrame Series DataFrame","Series Series Series DataFrame","DataFrame DataFrame Series Series","Series DataFrame DataFrame DataFrame"], 0, "A list in the brackets keeps the table.", {"lib":"pandas 2.2"}],
  ["o", `import pandas as pd
df = pd.DataFrame({"a": [1, 2, 3, 4], "b": [9, 8, 7, 6]})
print(df.loc[(df["a"] > 1) & ~(df["b"] == 7), "a"].tolist(), ((df["a"] > 3) | (df["b"] > 8)).sum())`, ["[2, 3, 4] 2","[2, 4] 1","[3] 2","[2, 4] 2"], 3, "~ turns the mask round. Rows 0 and 3 fit the second condition.", {"lib":"pandas 2.2"}],
  ["o", `import pandas as pd
pd.options.mode.copy_on_write = True
df = pd.DataFrame({"a": [1, 2, 3]})
x = df["a"]
y = df
x.iloc[0] = 100
y.loc[1, "a"] = 200
print(df["a"].tolist(), x.tolist())`, ["[100, 200, 3] [100, 200, 3]","[1, 200, 3] [100, 2, 3]","[1, 2, 3] [100, 2, 3]","[1, 200, 3] [100, 200, 3]"], 1, "x is a result and behaves like a copy. y is only a second name for the same table.", {"lib":"pandas 2.2"}],
  ["o", `import pandas as pd
df = pd.DataFrame({"a": [5, 1, 3]})
df.sort_values("a")
print(df["a"].tolist(), df.sort_values("a").index.tolist(), df.sort_values("a").iloc[0, 0])`, ["[5, 1, 3] [1, 2, 0] 1","[1, 3, 5] [0, 1, 2] 1","[5, 1, 3] [0, 1, 2] 5","[1, 3, 5] [1, 2, 0] 1"], 0, "Without an assignment nothing stays. The labels move along with the rows.", {"lib":"pandas 2.2"}],
  ["o", `import pandas as pd
df = pd.DataFrame({"a": [1, 2, 3]})
df.loc[df["a"] > 1, "b"] = 7
df.loc[9] = [0, 0]
print(df["b"].tolist(), df.index.tolist())`, ["[7.0, 7.0, 7.0, 0.0] [0, 1, 2, 3]","[0, 7, 7, 0] [0, 1, 2, 9]","[nan, 7.0, 7.0, 0.0] [0, 1, 2, 9]","[nan, 7.0, 7.0] [0, 1, 2]"], 2, "A new column with holes, and a new row with the label 9.", {"lib":"pandas 2.2"}],
  ["o", `import pandas as pd
df = pd.DataFrame({"city": ["Ulm", "Bonn", "Köln"], "n": [3, 8, 5]})
limit = 4
print(df.query("n > @limit and city != 'Köln'")["city"].tolist(), df.query("3 <= n < 8")["n"].tolist())`, ["['Bonn', 'Köln'] [3, 5]","['Bonn'] [3, 8, 5]","['Ulm', 'Bonn'] [5]","['Bonn'] [3, 5]"], 3, "The @ takes the variable, and chains of comparisons are allowed.", {"lib":"pandas 2.2"}],
  ["o", `import numpy as np
import pandas as pd
s = pd.Series([5, 15, 25])
print(np.select([s > 0, s > 10], ["low", "mid"], "none").tolist(), np.where(s > 10, 1, 0).tolist())`, ["['low', 'mid', 'mid'] [0, 1, 1]","['low', 'low', 'low'] [0, 1, 1]","['none', 'low', 'mid'] [0, 1, 1]","['low', 'mid', 'none'] [0, 0, 1]"], 1, "The first mask that fits wins, and s > 0 fits always. Put the strictest one first.", {"lib":"pandas 2.2"}],
  ["o", `import pandas as pd
s = pd.Series([1, 5, 9])
print(s.where(s > 3, 0).tolist(), s.mask(s > 3, 0).tolist(), s.clip(2, 6).tolist())`, ["[0, 5, 9] [1, 0, 0] [2, 5, 6]","[1, 0, 0] [0, 5, 9] [2, 5, 6]","[5, 9] [1] [5]","[0, 5, 9] [1, 0, 0] [5]"], 0, "where keeps where the condition is true, mask replaces there, clip moves to the limits.", {"lib":"pandas 2.2"}],
  ["o", `import pandas as pd
df = pd.DataFrame({"a": [1, 2, 3, 4]}, index=list("wxyz"))
m = pd.Series([True, False, False, True], index=list("zyxw"))
print(df[m.reindex(df.index)]["a"].tolist(), df[m.to_numpy()]["a"].tolist(), m["x"])`, ["[1] [1, 4] True","[1, 4] [4] False","[1, 4] [1, 4] False","[2, 3] [1, 4] False"], 2, "By label w and z are True, by position the first and the last one too.", {"lib":"pandas 2.2"}],
  ["o", `import pandas as pd
df = pd.DataFrame({"x": [10, 20], "n": [2, 5]})
new = df.assign(per=lambda d: d["x"] / d["n"], twice=lambda d: d["per"] * 2)
print(df.columns.tolist(), new["twice"].tolist())`, ["['x', 'n', 'per', 'twice'] [10.0, 8.0]","['x', 'n'] [20, 40]","['x', 'n', 'per'] [10.0, 8.0]","['x', 'n'] [10.0, 8.0]"], 3, "assign returns a new table. Later columns may use earlier ones.", {"lib":"pandas 2.2"}],
  ["o", `import numpy as np
import pandas as pd
pd.options.mode.copy_on_write = True
df = pd.DataFrame({"a": [1, 2, 3]})
new = df.rename(columns={"a": "b"})
before = np.shares_memory(df["a"].to_numpy(), new["b"].to_numpy())
new.loc[0, "b"] = 9
after = np.shares_memory(df["a"].to_numpy(), new["b"].to_numpy())
print(before, after, df.loc[0, "a"])`, ["False False 1","True False 1","True True 9","True False 9"], 1, "Shared until the first write, then the block is copied.", {"lib":"pandas 2.2"}],
  ["t", "Explain the difference between loc, iloc and plain brackets.", "loc takes labels of rows and columns, and a slice includes its end. iloc takes positions from 0 and excludes the end, as Python lists do. Plain brackets have several meanings: a name or a list of names picks columns, a mask or a slice picks rows. That is comfortable in a notebook, but ambiguous. loc and iloc also take rows and columns in one call, which is the precondition for safe writing. For a single cell there are at and iat. In programs I write loc for almost everything and iloc only if I really mean a position, such as the first row."],
  ["t", "What is chained assignment, and why does it fail?", "It is an assignment with two indexing steps in a row on the left side, such as df[mask][\"rent\"] = 0. Python carries out the first step as a call of its own, which returns a new object, and the second one writes into that object. If it was a copy, the change is lost with the temporary object. In pandas 2 it could also be a view, and then it arrived, so the effect depended on the memory layout; that is what SettingWithCopyWarning warned about. In pandas 3 it never arrives. The solution is a single call: df.loc[mask, \"rent\"] = 0."],
  ["t", "Explain Copy-on-Write in pandas 3 and its advantages.", "Every object that you derive from a table behaves like a copy: changing it never changes the original, and the reverse. Internally the memory is shared at first. pandas records which objects use a block and copies it only when one of them writes while another one still uses it. The advantages: a clear rule without views and warnings, functions cannot damage the tables of their callers, and methods such as rename or drop no longer copy in advance, so chains need less time and memory. What breaks is code that wrote through views, for example inplace on a column."],
  ["t", "When do you use query, and when masks?", "query is short and reads well, above all in a chain of methods, where the table in the middle has no name. It allows and, or, in and chained comparisons, and takes variables with @. Masks are ordinary Python: the editor knows the names, they can be tested, stored under a name, counted with sum and combined with &. In long-lived programs I prefer named masks. I never build a query from user input, because the text is evaluated as an expression. The difference in speed matters only for very large tables, where numexpr can help query."],
  ["t", "A colleague's function changes the table that it receives. What problems does that cause, and what do you advise?", "The caller does not see in the call that the table is changed, and other parts of the program that use the same object suddenly calculate with different columns or values. In a notebook a cell gives another result when it runs a second time. Copy-on-Write does not protect here, because the parameter is only another name for the same object, not a derived one. I advise writing functions that return a new table, for example with assign, drop and a chain, and leave the input alone. With Copy-on-Write this costs hardly any extra memory, since unchanged columns are shared."],
  ["t", "Why must conditions in a mask stand in brackets and be joined with & instead of and?", "and is a keyword that asks its left operand for one truth value. A Series with many values cannot give one, so pandas raises the ValueError about the ambiguous truth value. & is an operator that pandas defines value by value. But in Python the priority of & is higher than that of comparisons, since it was made for bits. So a < 1000 & b > 1 is read as a chain a < (1000 & b) > 1, and a chain contains a hidden and, which gives the same error. Brackets around each condition solve it."],
  ["t", "What do you check before you upgrade a project from pandas 2 to pandas 3?", "I upgrade to 2.3 first and remove all the warnings. Then I run the tests with mode.copy_on_write set to warn or True and with future.infer_string on. In the code I search for two pairs of brackets in front of an equals sign, for inplace=True on a column, for writing into arrays from to_numpy or values, which are read-only then, and for comparisons of dtype with object. I also look at places that rely on nanoseconds in dates, because the default resolution has changed. Unneeded copy calls I can remove afterwards."],
  ["t", "How do you turn a column of numbers into classes, and which tools do you know for it?", "For two cases np.where is enough. For several conditions, also over several columns, np.select takes a list of masks and a list of values; the first mask that fits wins, and there is a default. If the classes are ranges of one number, pd.cut is the shortest, it gives an ordered category, and I must know which limit is included. pd.qcut makes classes of equal size from quantiles. For a mapping from value to value there is map with a dictionary, where unknown values become NaN, which I check. I avoid apply with a Python function per row, as it is much slower."],
  ["t", "Why does inplace=True not save memory in most cases?", "Most methods build the result as a new object anyway and with inplace only exchange the contents of the old one at the end. So the memory is needed for a short time in both cases. In addition such a call returns None, so it cannot stand in a chain, and on a column it does not reach the table under Copy-on-Write. Only a few methods, such as fillna or replace, can really work in the existing memory. The better way is to assign the result to the same name, so that the old object can be released."],
  ["t", "You are to correct the prices of 200 articles in a table with a million rows. How do you do that?", "I put the corrections into a Series or a small table with the article number as label and check that no number occurs twice. Then no loop is needed: new = df[\"article\"].map(corrections) gives the new price or NaN per row, and df[\"price\"] = new.fillna(df[\"price\"]) takes over where there is one. Alternatively I set the article number as index, sort it, and use df.update or loc with a Series, which is aligned by label. Before and after I count how many rows have changed, compare this with the expected number, and check that all 200 numbers were found."],
  ["c", "Find the chain", "Plain Python: write `is_chained(line)`, which reports whether an assignment has two or more indexing steps in a row on the left side. Examples: `df[m][\"a\"] = 0` → `True`, `df.loc[m, \"a\"] = 0` → `False`, `x = df[m][\"a\"]` → `False`. Use the module `ast`.", `def is_chained(line):
    return "][" in line`, `assert is_chained('df[m]["a"] = 0') is True
assert is_chained('df.loc[m, "a"] = 0') is False
assert is_chained('x = df[m]["a"]') is False, "reading is allowed"
assert is_chained('df[m] ["a"] = 0') is True, "with a space too"
assert is_chained('df["a"].loc[3] = 0') is True, "a column, then loc"
assert is_chained('df["][" ] = 1') is False, "only a strange name"
assert is_chained('print(df[m]["a"])') is False`, `import ast

def is_chained(line):
    node = ast.parse(line).body[0]
    if not isinstance(node, ast.Assign):
        return False
    for target in node.targets:
        steps = 0
        while isinstance(target, (ast.Subscript, ast.Attribute)):
            steps += isinstance(target, ast.Subscript)
            target = target.value
        if steps > 1:
            return True
    return False`],
  ["c", "Raise the rents", "Write `raise_rents(df, city, percent)`. It returns a **new** table in which the `rent` of all flats in `city` is higher by `percent` percent, rounded to 2 places. The table of the caller must not change, neither its values nor its types.", `def raise_rents(df, city, percent):
    df[df["city"] == city]["rent"] *= 1 + percent / 100
    return df`, `import warnings
import pandas as pd
warnings.simplefilter("error", FutureWarning)
df = pd.DataFrame({"city": ["Ulm", "Bonn", "Ulm"], "rent": [500, 700, 333]}, index=[7, 8, 9])
new = raise_rents(df, "Ulm", 5)
assert new["rent"].tolist() == [525.0, 700.0, 349.65], new["rent"].tolist()
assert df["rent"].tolist() == [500, 700, 333] and str(df["rent"].dtype) == "int64", "leave the original alone"
assert new.index.tolist() == [7, 8, 9] and new.columns.tolist() == ["city", "rent"]
assert raise_rents(df, "Rome", 5)["rent"].tolist() == [500, 700, 333]`, `def raise_rents(df, city, percent):
    df = df.copy()
    df["rent"] = df["rent"].astype("float64")
    here = df["city"] == city
    df.loc[here, "rent"] = (df.loc[here, "rent"] * (1 + percent / 100)).round(2)
    return df`, {"lib":"pandas 2.2"}],
  ["c", "Best offers", "Write `best(df, limit, n)`. Of the flats with `rent <= limit` and at least 2 `rooms` it returns the `n` with the lowest rent per room, as a table with the columns `city` and `per_room`, numbered from 0. If the rent per room is equal, the original order counts.", `def best(df, limit, n):
    return df[df["rent"] <= limit].head(n)`, `import pandas as pd
df = pd.DataFrame({"city": list("ABCDE"), "rent": [900, 750, 300, 1400, 1125], "rooms": [2, 2, 1, 4, 3]})
r = best(df, 1200, 2)
assert r.columns.tolist() == ["city", "per_room"] and r.index.tolist() == [0, 1]
assert r["city"].tolist() == ["B", "E"] and r["per_room"].tolist() == [375.0, 375.0]
assert best(df, 5000, 1)["city"].tolist() == ["D"]
assert len(best(df, 10, 3)) == 0
assert "per_room" not in df.columns, "leave the table of the caller alone"`, `def best(df, limit, n):
    return (df[(df["rent"] <= limit) & (df["rooms"] >= 2)]
            .assign(per_room=lambda d: d["rent"] / d["rooms"])
            .sort_values("per_room", kind="stable")
            .head(n)[["city", "per_room"]]
            .reset_index(drop=True))`, {"lib":"pandas 2.2"}],
],
/* == end pandas-selection == */
/* == pandas-cleaning == */
'pandas-cleaning': [
  ["m", "In which order do you clean best?", ["Duplicates, types, holes, text","Types, duplicates, text, holes","Holes, text, types, duplicates","The order does not matter"], 2, "Only cleaned keys are equal, so duplicates come after the text."],
  ["m", "`raw.isna().sum()` gives 0 for a column in which “n/a” stands ten times. Why?", ["isna counts only numbers","“n/a” was deleted when reading","isna works only with whole tables","For pandas it is an ordinary text"], 3, "Replace such signs by NaN first, or name them in `na_values` when reading."],
  ["m", "What does `df.dropna(subset=[\"mail\"])` delete?", ["Rows in which the mail is missing","The column mail","Rows in which any column has a hole","Rows with a double mail"], 0, "Without subset one hole in any column is enough."],
  ["m", "A table has 10 columns, in each of them 10 % are missing by chance. What share of the rows is left by `dropna()`?", ["About 90 %","About 35 %","About 10 %","About 65 %"], 1, "0.9 to the power of 10 is about 0.35."],
  ["m", "For which data does `ffill` fit?", ["For the ages of different people","For missing sales on closed days","For free text","For a state that stays until it changes, such as a price"], 3, "It carries the last known value on. For closed days 0 is right."],
  ["m", "What does `pd.to_numeric(s, errors=\"coerce\")` do with \"3,5\"?", ["3.5","35","NaN","ValueError"], 2, "The comma does not fit. Replace it first, and always list what was lost."],
  ["m", "`pd.Series([\"no\", \"False\"]).astype(bool)` gives …", ["True, True","False, False","True, False","an error"], 0, "Every text that is not empty is true. Use map with a dictionary."],
  ["m", "Why do you always give a format to `to_datetime`?", ["Otherwise the result is text","Otherwise the time zone is missing","Otherwise pandas guesses, and day and month can be swapped without an error","Without a format it does not work"], 2, "As long as all days are up to 12, nobody notices."],
  ["m", "What happens with \"1979-02-30\" and `errors=\"coerce\"`?", ["It becomes 28 February","It becomes 2 March","The program stops","It becomes NaT"], 3, "There is no such day. The value belongs on the list of open cases."],
  ["m", "What does `df.duplicated()` compare without arguments?", ["Only the first column","Whole rows, exactly","The Index","Texts without regard to capital letters"], 1, "For real duplicates you need a cleaned key."],
  ["m", "You want to keep the newest row per customer. How?", ["`sort_values(\"date\").drop_duplicates(\"customer\", keep=\"last\")`","`drop_duplicates(\"customer\", keep=\"newest\")`","`drop_duplicates(\"date\")`","`sort_values(\"customer\").head(1)`"], 0, "First and last refer to the order in the table, so sort first."],
  ["m", "Two rows without a mail address: what does `drop_duplicates(\"mail\")` do?", ["It keeps both","It deletes both","It raises an error","It keeps only one, since holes count as equal"], 3, "So take the rows without a key out of the comparison."],
  ["m", "What do you use `str.casefold()` for?", ["To put capital letters at the start of words","To compare texts without regard to capital letters","To remove blanks","To find regular expressions"], 1, "It is stricter than lower: ß becomes ss."],
  ["m", "Two texts look the same, “Süd” and “Süd”, but they are not equal. What is a probable cause?", ["One is longer in memory because of the font","pandas compares only the first letter","ü is stored once as one character and once as u plus two dots","One is a category"], 2, "`str.normalize(\"NFC\")` makes both the same."],
  ["m", "What does `s.str.contains(\"3.5\")` find?", ["Only the text 3.5","Numbers above 3.5","Nothing, the dot must be doubled","Also 355, since the dot means any character"], 3, "The pattern is a regular expression. For plain text: `regex=False`."],
  ["m", "What is a good way to treat an improbable but possible value?", ["Mark it and keep it","Delete the row","Replace it by the mean","Set it to 0"], 0, "Only impossible values become holes. Rules find candidates, people decide."],
  ["m", "Why is filling with the mean problematic?", ["The mean changes","It is not possible with decimals","The spread looks smaller, and invented values look like measured ones","It takes too much time"], 2, "In addition it is wrong if the values are not missing by chance."],
  ["m", "What do rules at the end of the cleaning achieve?", ["They repair wrong values","They stop when an assumption no longer holds","They make the program faster","They replace tests of the functions"], 1, "Today's assumptions need not hold for tomorrow's file."],
  ["m", "What does `df.pipe(f)` do?", ["It calls `f(df)` and returns the result","It calls f for each row","It calls f for each column","It writes df into a file"], 0, "So functions from table to table can be put into a chain."],
  ["m", "A runner's time is missing because slow people do not like to state it. What follows?", ["Filling with the median repairs it","dropna gives a fair sample","It does not matter, since pandas skips holes","The mean of the known times is too good, and the table alone cannot repair it"], 3, "It depends on the missing value itself. That must be said in the evaluation."],
  ["o", `import numpy as np
import pandas as pd
s = pd.Series(["a", "", "-", None, " - "])
print(s.isna().sum(), s.replace(["", "-"], np.nan).isna().sum(), s.str.strip().replace(["", "-"], np.nan).isna().sum())`, ["1 3 4","1 4 4","3 3 4","1 3 3"], 0, "\" - \" with blanks escapes the first replacement. So strip first.", {"lib":"pandas 2.2"}],
  ["o", `import numpy as np
import pandas as pd
s = pd.Series([2.0, np.nan, np.nan, 8.0, np.nan])
print(s.ffill(limit=1).tolist(), s.interpolate().tolist())`, ["[2.0, 2.0, 2.0, 8.0, 8.0] [2.0, 4.0, 6.0, 8.0, 10.0]","[2.0, 2.0, nan, 8.0, nan] [2.0, 4.0, 6.0, 8.0, nan]","[2.0, 2.0, nan, 8.0, 8.0] [2.0, 4.0, 6.0, 8.0, 8.0]","[2.0, 2.0, nan, 8.0, 8.0] [2.0, 5.0, 5.0, 8.0, 8.0]"], 2, "limit counts per gap. interpolate carries the last value on at the end.", {"lib":"pandas 2.2"}],
  ["o", `import pandas as pd
df = pd.DataFrame({"a": [1, None, 3], "b": [None, None, 6]})
print(len(df.dropna()), len(df.dropna(subset=["a"])), len(df.dropna(how="all")), len(df.dropna(thresh=2)))`, ["1 2 3 2","1 2 2 1","2 2 2 1","1 1 2 1"], 1, "how=\"all\" deletes only empty rows, thresh=2 demands two values that are there.", {"lib":"pandas 2.2"}],
  ["o", `import pandas as pd
s = pd.Series(["7", "3,5", None, "x"])
n = pd.to_numeric(s, errors="coerce")
print(n.isna().sum(), s[s.notna() & n.isna()].tolist())`, ["2 ['3,5', 'x']","3 ['3,5', None, 'x']","1 ['x']","3 ['3,5', 'x']"], 3, "Three holes, but only two of them come from the conversion.", {"lib":"pandas 2.2"}],
  ["o", `import pandas as pd
s = pd.Series(["05.02.2026", "07.03.2026"])
a = pd.to_datetime(s)
b = pd.to_datetime(s, format="%d.%m.%Y")
print(a.dt.month.tolist(), b.dt.month.tolist())`, ["[5, 7] [2, 3]","[2, 3] [2, 3]","[5, 7] [5, 7]","[2, 3] [5, 7]"], 0, "Without a format the month is assumed to come first, with no error.", {"lib":"pandas 2.2"}],
  ["o", `import pandas as pd
df = pd.DataFrame({"m": ["a@x", "A@x", "b@x", None, None]})
k = df["m"].str.casefold()
print(df.duplicated().sum(), k.duplicated().sum(), (k.duplicated() & k.notna()).sum())`, ["0 1 1","0 2 2","1 2 1","2 2 1"], 2, "Two holes count as equal, already in the raw table. With the key a@x is found as well.", {"lib":"pandas 2.2"}],
  ["o", `import pandas as pd
df = pd.DataFrame({"k": ["a", "b", "a"], "t": [3, 1, 2]})
print(df.drop_duplicates("k")["t"].tolist(), df.sort_values("t").drop_duplicates("k", keep="last")["t"].tolist(), df.drop_duplicates("k", keep=False)["t"].tolist())`, ["[3, 1] [2, 1] [1]","[3, 1] [1, 3] [1]","[1, 2] [1, 3] [3, 1]","[3, 1] [3, 1] []"], 1, "After sorting the order is 1, 2, 3. keep=False removes all that occur more than once.", {"lib":"pandas 2.2"}],
  ["o", `import pandas as pd
s = pd.Series(["  anna  BO ", "O'neil", None])
print(s.str.strip().str.replace(r"\\s+", " ", regex=True).str.title().tolist())`, ["['Anna  Bo', \"O'Neil\", None]","['Anna BO', \"O'neil\", None]","['Anna Bo', \"O'Neil\", 'None']","['Anna Bo', \"O'Neil\", None]"], 3, "Holes are skipped. title begins a new word also after the apostrophe.", {"lib":"pandas 2.2"}],
  ["o", `import pandas as pd
s = pd.Series(["1.5", "1x5", None])
print(s.str.contains("1.5", na=False).tolist(), s.str.contains("1.5", regex=False, na=False).tolist())`, ["[True, True, False] [True, False, False]","[True, False, False] [True, False, False]","[True, True, None] [True, False, None]","[True, True, False] [True, True, False]"], 0, "As a regular expression the dot fits any character.", {"lib":"pandas 2.2"}],
  ["o", `import pandas as pd
s = pd.Series(["yes", "no", "maybe"])
print(s.astype(bool).sum(), s.map({"yes": True, "no": False}).isna().sum(), s.replace({"yes": 1, "no": 0}).tolist())`, ["1 1 [1, 0, nan]","3 0 [1, 0, 'maybe']","3 1 [1, 0, 'maybe']","2 1 [1, 0, 'maybe']"], 2, "map makes unknown values into holes, replace leaves them as they are.", {"lib":"pandas 2.2"}],
  ["o", `import pandas as pd
t = pd.Series([1, 2, 3, 4, 100])
q1, q3 = t.quantile([.25, .75])
print(q1, q3, t[t > q3 + 1.5 * (q3 - q1)].tolist(), t.mean(), t.median())`, ["1.5 4.5 [100] 22.0 3.0","2.0 4.0 [100] 22.0 3.0","2.0 4.0 [4, 100] 22.0 3.0","2.0 4.0 [100] 2.5 3.0"], 1, "The limit is 4 + 1.5 · 2 = 7. The mean is pulled up, the median is not.", {"lib":"pandas 2.2"}],
  ["o", `import pandas as pd
s = pd.Series(["1.200,50 €", "80,00 €"])
n = pd.to_numeric(s.str.replace("[.€ ]", "", regex=True).str.replace(",", "."))
print(n.tolist(), n.dtype)`, ["[1.2005, 80.0] float64","['1200.50', '80.00'] object","[120050.0, 8000.0] float64","[1200.5, 80.0] float64"], 3, "First dots, blanks and the sign go away, then the comma becomes a dot.", {"lib":"pandas 2.2"}],
  ["t", "You get an unknown, dirty table. How do you proceed?", "First I ask what a row stands for, which columns make it unique, and what will be calculated with it. Then I look: shape, a sample, info, describe and value_counts with holes. I keep the raw data and write a function that cleans in a fixed order: strip blanks, turn signs for nothing into holes, make the text comparable, convert types with fixed formats, then look for duplicates by a key, and mark improbable values. At each step I count rows and holes and collect everything that could not be read. At the end rules are checked that stop the program with the next file if an assumption no longer holds."],
  ["t", "How do you decide whether to delete, fill or leave a missing value?", "I ask why it is missing and what the table is for. If missing means nothing, for instance no order, I fill with 0. For a state that continues I carry the last value on, with a limit and per group, and for even measurements I interpolate. I delete rows only if a column is missing without which the row is useless, and with subset. Otherwise I leave the hole, since pandas skips it, and say from how many values a result comes. Filled values I mark in a column. If the values are missing because of their own size, I say in the evaluation that the result is distorted."],
  ["t", "What is dangerous about `errors=\"coerce\"`, and how do you use it safely?", "It turns everything that cannot be converted into a missing value without a message. If the format changes, for example a comma instead of a dot, a whole column can become empty and the program goes on with means of the few remaining values. I use it to find the bad cells: I compare which values were there before and are missing after, write these to a log or a table of open cases, and stop if their share is above a limit. Without such a check I prefer the default, which raises an error."],
  ["t", "How do you find duplicates if the names are spelled differently?", "First I build a key: strip blanks, casefold, normalise Unicode, unify known spellings with a table. Then I look for a better criterion than the name, such as mail address, date of birth or customer number, and combine several. duplicated with keep=False shows all candidates, and I look at a sample. For similar spellings there are measures of similarity, which I compare only within small groups, for example the same postcode, as otherwise each would be compared with each. Unclear cases are decided by a person. At the end I define which row stays or how the rows are combined, and I keep the assignment."],
  ["t", "Why should cleaning be a function and not a series of manual steps?", "Manual corrections cannot be repeated: with the next delivery everything begins anew, and nobody knows afterwards what was changed. A function from raw table to clean table can be run again at any time, stands under version control, can be reviewed, and each part can be tested with a few rows. If a mistake is found, I correct one place and calculate everything anew from the raw data, which I have kept unchanged. In a notebook I also avoid the danger that cells were run in a different order or twice."],
  ["t", "Which rules would you check automatically for a table with orders?", "The expected columns and their types, a unique order number, no holes in customer, date and amount, amounts above zero and below a plausible limit, dates not in the future, only known currencies and states, and each customer number present in the customer table. In addition the size: the number of rows and the sum should not deviate much from those of the previous days, and the newest date must be recent. Some rules stop the processing, others only send a warning. The report contains the number of violations and a few examples, so that somebody can act on it."],
  ["t", "How do you treat outliers?", "I distinguish impossible from improbable values. A negative weight or a birthday in the future is an error: it becomes a missing value and goes onto the list for the source. For improbable values I use a rule, for example one and a half times the range between the quartiles, or a limit from expert knowledge, and mark them in a column of their own. I do not delete them automatically, since they can be real and are often the most interesting part. In the evaluation I use measures that withstand them, such as the median, or show the results with and without them."],
  ["t", "A column contains dates in several formats. What do you do?", "I do not let pandas guess, because day and month could be swapped without any error. I look at which patterns occur, for instance by replacing digits with a placeholder and counting. Then I read the column once per known format with errors set to coerce, and fill the holes of the first result with the next one. If formats are ambiguous, such as 03/04/2026 from two countries, only another column can decide, for example the country, or I ask the source. What remains unreadable is listed. In future the source should deliver ISO dates."],
  ["t", "What does the kind of missing mean for an evaluation?", "If values are missing by pure chance, the rest is a smaller but fair sample. If it depends on something that I know, such as the age, I can compare within groups or weight. If it depends on the missing value itself, for instance people with a high income do not state it, then every mean over the known values is distorted, and neither deleting nor filling repairs this. I check it by comparing the rows with and without the value in other columns, and I state the share of missing values together with the result."],
  ["t", "How do you test a cleaning function?", "With small tables written by hand, one per rule: a name with blanks, a mail in capitals, an impossible date, two rows without a key, an empty table. I compare with pandas.testing.assert_frame_equal, which also checks types and Index. I also check properties that always hold: a second run changes nothing, there are never more rows than before, the raw table is unchanged, and rows plus removed rows give the original number. In addition the function runs over a real old file, and I compare its key figures with the known ones."],
  ["c", "Readable dates", "Plain Python: write `read_dates(texts, formats)`. It returns two values: a list with a `date` or `None` per text, and a list of the **unreadable** texts. The formats are tried in their order. Empty texts, `-` and `None` are missing, not unreadable. Blanks at the edges do not count.", `from datetime import datetime

def read_dates(texts, formats):
    return [datetime.strptime(t, formats[0]).date() for t in texts], []`, `from datetime import date
F = ["%Y-%m-%d", "%d.%m.%Y"]
good, bad = read_dates(["1990-04-12", " 03.11.1985 ", "1979-02-30", "", None, "-"], F)
assert good == [date(1990, 4, 12), date(1985, 11, 3), None, None, None, None], good
assert bad == ["1979-02-30"], bad
assert read_dates(["03.04.2026"], ["%m.%d.%Y", "%d.%m.%Y"])[0] == [date(2026, 3, 4)], "the first format that fits"
assert read_dates([], F) == ([], [])`, `from datetime import datetime

def read_dates(texts, formats):
    good, bad = [], []
    for text in texts:
        clean, found = (text or "").strip(), None
        if clean not in ("", "-"):
            for f in formats:
                try:
                    found = datetime.strptime(clean, f).date()
                    break
                except ValueError:
                    pass
            else:
                bad.append(clean)
        good.append(found)
    return good, bad`],
  ["c", "The newest per key", "Write `newest(df)`. The table has the columns `mail` and `when`. Per mail address (without regard to capital letters and blanks at the edges) only the row with the newest `when` stays. Rows **without** a mail all stay. Keep the original order and the original columns.", `def newest(df):
    return df.drop_duplicates("mail")`, `import pandas as pd
df = pd.DataFrame({"mail": ["a@x", " A@x", "b@x", None, None, "a@X "], "when": [3, 9, 1, 5, 5, 4]})
r = newest(df)
assert r.index.tolist() == [1, 2, 3, 4], r.index.tolist()
assert r["mail"].tolist()[0] == " A@x", "show the original spelling"
assert r.columns.tolist() == ["mail", "when"] and len(df) == 6
assert len(newest(df.iloc[:0])) == 0`, `def newest(df):
    key = df["mail"].str.strip().str.casefold()
    order = df.assign(key=key).sort_values("when", kind="stable")
    older = order.duplicated("key", keep="last") & order["key"].notna()
    return df[~older.reindex(df.index)]`, {"lib":"pandas 2.2"}],
  ["c", "Convert and report", "Write `to_number(s, limit=0.1)`. It converts a text column with numbers such as `3,5` or `12` to `float64`. Holes stay holes. If more than the share `limit` of the values that are there is unreadable, raise a `ValueError`; otherwise the unreadable ones become `NaN`.", `import pandas as pd

def to_number(s, limit=0.1):
    return pd.to_numeric(s, errors="coerce")`, `import pandas as pd
r = to_number(pd.Series(["3,5", "12", None, " 7 "]))
assert r.tolist()[:2] == [3.5, 12.0] and r.tolist()[3] == 7.0 and r.isna().sum() == 1
assert str(r.dtype) == "float64"
s = pd.Series(["1"] * 9 + ["x"])
assert to_number(s).isna().sum() == 1, "exactly a tenth is still allowed"
for bad, limit in ((s, 0.05), (pd.Series(["x", None, None]), 0.5)):
    try:
        to_number(bad, limit)
    except ValueError:
        pass
    else:
        raise AssertionError("too many unreadable values")
assert len(to_number(pd.Series([], dtype=object))) == 0`, `import pandas as pd

def to_number(s, limit=0.1):
    n = pd.to_numeric(s.astype("string").str.strip().str.replace(",", ".", regex=False), errors="coerce").astype("float64")
    there = s.notna()
    lost = there & n.isna()
    if lost.sum() > limit * there.sum():
        raise ValueError(f"{lost.sum()} of {there.sum()} values unreadable, e.g. {s[lost].iloc[0]!r}")
    return n`, {"lib":"pandas 2.2"}],
],
/* == end pandas-cleaning == */
/* == pandas-groupby == */
'pandas-groupby': [
  ["m", "What has `df.groupby(\"shop\")` calculated on its own?", ["The sum per shop","A sorted copy of the table","No key figures yet, it only knows how the rows are divided","A dictionary of tables"], 2, "Only the method after it calculates."],
  ["m", "Each row is to show the mean of its group. Which method?", ["transform","agg","filter","unstack"], 0, "transform has the length and the Index of the original."],
  ["m", "What is the difference between `size` and `count`?", ["size counts columns, count rows","size is slower","There is none","size counts rows, count only values that are not missing"], 3, "`nunique` counts different values."],
  ["m", "What does named aggregation look like?", ["`agg({\"euro\": [\"sum\"]})`","`agg(total=(\"euro\", \"sum\"))`","`agg(\"total\", \"euro\", \"sum\")`","`agg(sum=\"euro\")`"], 1, "The new name on the left, a pair of column and function on the right."],
  ["m", "What happens by default with rows whose key is NaN?", ["They get a group of their own","There is an error","They are left out silently","They are added to the first group"], 2, "`dropna=False` keeps them. Compare the totals."],
  ["m", "What does `observed=True` do?", ["It lists only categories that occur in the data","It shows the progress","It keeps missing keys","It sorts by frequency"], 0, "It is the default in pandas 3. In 2.2 there is a warning if you leave it out."],
  ["m", "Why is `agg(lambda s: s.sum())` slow with many groups?", ["The sum is calculated twice","lambda functions cannot use decimals","pandas first sorts by the lambda","For each group a Series is built and Python is called"], 3, "The name \"sum\" uses a single pass in C."],
  ["m", "`df.groupby(\"shop\").max()` is to give the best sale per shop. What is wrong?", ["max works only with whole numbers","It takes the maximum of each column separately","It gives only one shop","It removes shops with one row"], 1, "Take `sort_values` + `head(1)` or `idxmax` with `loc`."],
  ["m", "How do you keep only the rows of customers with at least 3 orders, and fast?", ["`df[df.groupby(\"customer\")[\"id\"].transform(\"size\") >= 3]`","`df.groupby(\"customer\").head(3)`","`df[df[\"customer\"].count() >= 3]`","`df.groupby(\"customer\").size() >= 3`"], 0, "`filter` with a lambda gives the same, but calls Python per customer."],
  ["m", "What does `groupby([\"shop\", \"drink\"])` have as groups?", ["All possible combinations of shops and drinks","First the shops, then separately the drinks","The combinations that occur","Only shops with several drinks"], 2, "Except for categories with `observed=False`."],
  ["m", "What does `.unstack()` do after a groupby with two keys?", ["It moves the inner level of the Index into the columns","It deletes the second key","It undoes the groupby","It sorts by the second key"], 0, "Missing combinations become NaN, or what you give as `fill_value`."],
  ["m", "You have the mean per shop and want the mean over all sales. What is right?", ["The mean of the means","The largest mean","The median of the means","Weight with the number of rows, or calculate from sums and counts"], 3, "Otherwise a shop with one row counts as much as one with a thousand."],
  ["m", "How do you calculate the price per cup for each shop?", ["`mean` of the column euro / cups","Sum of the euros divided by the sum of the cups","`max(euro) / max(cups)`","`apply` with the median"], 1, "Carry sums along, divide at the end."],
  ["m", "What does `as_index=False` do?", ["The result has no order","The key is left out","The key stays an ordinary column of the result","The groups get numbers"], 2, "The same as `reset_index()` afterwards."],
  ["m", "What does `df.groupby(\"k\")[\"v\"].shift()` return?", ["For each row the value of the previous row of the same group","The previous group","The table moved down by a row","The difference between the groups"], 0, "The first row of each group gets a hole."],
  ["m", "Why can a category as the key be faster than text?", ["Categories are always sorted by size","Text cannot be grouped","Categories need no result","It already contains a small number per row, so nothing has to be hashed"], 3, "These codes are exactly what groupby needs."],
  ["m", "How do you fill holes with the median of the respective group?", ["`df.x.fillna(df.x.median())`","`df.x.fillna(df.groupby(\"g\").x.transform(\"median\"))`","`df.x.fillna(df.groupby(\"g\").x.median())`","`df.groupby(\"g\").x.agg(\"fillna\")`"], 1, "With agg the Index would be the groups, and the labels would not fit the rows."],
  ["m", "What does `df.groupby(\"shop\").head(2)` return?", ["The first two shops","The two largest values per shop","The first two rows of each shop in the order of the table","Two random rows per shop"], 2, "For the largest ones sort first."],
  ["m", "Which question do you ask first when choosing between agg, transform and filter?", ["Which shape does the result have?","How many rows has the table?","Which type has the key?","Is the table sorted?"], 0, "One row per group, one value per row, or a selection of the rows."],
  ["m", "What does `df.groupby(df[\"euro\"] > 50)` do?", ["An error, since the key must be a column","It filters the rows above 50","It groups by the value of euro","It makes two groups, True and False"], 3, "Any Series of fitting labels can be the key."],
  ["o", `import pandas as pd
df = pd.DataFrame({"k": ["b", "a", "b"], "v": [1, 2, 3]})
print(df.groupby("k")["v"].sum().to_dict(), df.groupby("k")["v"].transform("sum").tolist())`, ["{'a': 2, 'b': 4} [2, 4]","{'a': 2, 'b': 4} [4, 2, 4]","{'b': 4, 'a': 2} [4, 4, 2]","{'a': 2, 'b': 4} [1, 2, 4]"], 1, "agg: one per group, sorted. transform: one per original row.", {"lib":"pandas 2.2"}],
  ["o", `import pandas as pd
df = pd.DataFrame({"k": ["a", None, "a"], "v": [1, 2, 4]})
print(df.groupby("k")["v"].sum().sum(), df.groupby("k", dropna=False)["v"].sum().sum(), df["v"].sum())`, ["7 7 7","5 5 7","7 5 7","5 7 7"], 3, "The row without a key is missing by default.", {"lib":"pandas 2.2"}],
  ["o", `import pandas as pd
df = pd.DataFrame({"k": ["a", "a", "b"], "v": [None, 2.0, 3.0]})
g = df.groupby("k")["v"]
print(g.size().tolist(), g.count().tolist(), g.sum().tolist())`, ["[2, 1] [1, 1] [2.0, 3.0]","[1, 1] [2, 1] [2.0, 3.0]","[2, 1] [2, 1] [nan, 3.0]","[1, 1] [1, 1] [2.0, 3.0]"], 0, "size counts rows, count values, and sum skips the hole.", {"lib":"pandas 2.2"}],
  ["o", `import pandas as pd
df = pd.DataFrame({"k": ["x", "y", "x", "y"], "v": [1, 5, 3, 2]})
print(df.groupby("k")["v"].cumsum().tolist(), df.groupby("k")["v"].shift().tolist())`, ["[1, 6, 9, 11] [nan, 1.0, 5.0, 3.0]","[4, 7] [nan, nan]","[1, 5, 4, 7] [nan, nan, 1.0, 5.0]","[1, 5, 4, 7] [nan, 1.0, 5.0, 3.0]"], 2, "Both calculate within the group and keep the order of the rows.", {"lib":"pandas 2.2"}],
  ["o", `import pandas as pd
df = pd.DataFrame({"k": ["a", "a", "b"], "name": ["Ada", "Zoe", "Ben"], "v": [9, 1, 5]})
m = df.groupby("k").max()
print([m.loc["a", "name"], int(m.loc["a", "v"])], df.loc[df.groupby("k")["v"].idxmax(), "name"].tolist())`, ["['Ada', 9] ['Ada', 'Ben']","['Zoe', 9] ['Ada', 'Ben']","['Zoe', 1] ['Zoe', 'Ben']","['Zoe', 9] ['Zoe', 'Ben']"], 1, "max per column mixes Zoe with the 9 of Ada. idxmax finds the real row.", {"lib":"pandas 2.2"}],
  ["o", `import pandas as pd
df = pd.DataFrame({"s": ["N", "N", "S"], "d": ["tea", "latte", "tea"], "n": [1, 2, 3]})
u = df.groupby(["s", "d"])["n"].sum().unstack(fill_value=0)
print(u.columns.tolist(), u.values.tolist())`, ["['tea', 'latte'] [[1, 2], [3, 0]]","['N', 'S'] [[2, 0], [1, 3]]","['latte', 'tea'] [[2, 1], [3, 0]]","['latte', 'tea'] [[2, 1], [0, 3]]"], 3, "The columns are sorted. S has no latte, so 0.", {"lib":"pandas 2.2"}],
  ["o", `import pandas as pd
c = pd.DataFrame({"k": pd.Categorical(["a", "c"], ["a", "b", "c"]), "v": [1, 2]})
print(len(c.groupby("k", observed=False)["v"].sum()), len(c.groupby("k", observed=True)["v"].sum()))`, ["3 2","2 2","3 3","2 3"], 0, "b has no row and appears only with observed=False.", {"lib":"pandas 2.2"}],
  ["o", `import pandas as pd
df = pd.DataFrame({"k": ["a", "a", "a", "b"], "v": [1.0, 2.0, 3.0, 10.0]})
m = df.groupby("k")["v"].mean()
print(m.mean(), df["v"].mean())`, ["4.0 4.0","4.0 6.0","6.0 4.0","6.0 6.0"], 2, "The group b with a single row counts as much as a in the first number.", {"lib":"pandas 2.2"}],
  ["o", `import pandas as pd
df = pd.DataFrame({"k": ["b", "a", "b", "c"], "v": [1, 2, 3, 4]})
print(df[df.groupby("k")["v"].transform("size") > 1].index.tolist(), df.groupby("k", sort=False)["v"].sum().index.tolist())`, ["[1, 3] ['a', 'b', 'c']","[0, 2] ['b', 'a', 'c']","[0, 2] ['a', 'b', 'c']","[0, 1] ['b', 'a', 'c']"], 1, "Only b has two rows. Without sorting, the first appearance counts.", {"lib":"pandas 2.2"}],
  ["o", `import pandas as pd
df = pd.DataFrame({"k": ["a", "a", "b"], "v": [3, 5, 4]})
r = df.groupby("k").agg(low=("v", "min"), n=("v", "size"), span=("v", lambda s: s.max() - s.min()))
print(r.columns.tolist(), r.loc["a"].tolist())`, ["['low', 'n', 'span'] [3, 2, 2]","['v', 'v', 'v'] [3, 2, 2]","['low', 'n', 'span'] [3, 2, 5]","['min', 'size', 'lambda'] [3, 2, 2]"], 0, "A function of your own is allowed, only slow with many groups.", {"lib":"pandas 2.2"}],
  ["o", `import pandas as pd
df = pd.DataFrame({"k": ["a", "b", "a", "b"], "v": [1, 9, 5, 7]})
print(df.sort_values("v", ascending=False).groupby("k").head(1).index.tolist(), df.groupby("k").head(1).index.tolist())`, ["[2, 1] [0, 1]","[0, 1] [0, 1]","[1, 3] [0, 1]","[1, 2] [0, 1]"], 3, "head keeps the order of the sorted table: 9 (row 1) before 5 (row 2).", {"lib":"pandas 2.2"}],
  ["o", `import pandas as pd
df = pd.DataFrame({"euro": [10.0, 90.0], "cups": [1, 30]})
print((df["euro"] / df["cups"]).mean(), round(df["euro"].sum() / df["cups"].sum(), 2))`, ["3.23 3.23","3.23 6.5","6.5 3.23","6.5 6.5"], 2, "The mean of the ratios lets one single cup count as much as thirty.", {"lib":"pandas 2.2"}],
  ["t", "Explain split, apply, combine.", "Split means that the rows are divided by the value of a key. pandas turns the keys into small whole numbers for this and does not really cut the table apart. Apply means that for each group something is calculated: a number with agg, a value per row with transform, or a decision with filter. Combine puts the results together to a new object whose Index consists of the keys, or in the case of transform the original Index. groupby alone performs only the preparation. For known names such as sum the last two steps are a single pass in compiled code."],
  ["t", "When do you use agg, when transform, when filter?", "I ask for the shape of the result. If I want one row per group, for example takings per shop, I use agg, with names for the new columns. If each original row is to get a value of its group, for shares, deviations from the mean or filling holes, I use transform, since the result has the same length and Index and can be assigned as a column. If whole groups are to stay or go, there is filter, but with many groups I prefer a mask from transform(\"size\") or transform(\"sum\"), because it needs no Python call per group."],
  ["t", "How do you find the two most expensive orders per customer?", "I sort the table by amount in descending order and take groupby(\"customer\").head(2). This gives whole rows, in contrast to max, which would mix values from different rows. If equal amounts must be treated fairly, I use rank within the group, for example method=\"min\" or \"dense\", and keep the rows with rank up to 2. In that case more than two rows can remain. For a reproducible result I add a second sorting key, such as the order number. In SQL this is ROW_NUMBER or RANK with PARTITION BY customer."],
  ["t", "The total of a grouped evaluation does not match the total of the table. What do you check?", "First rows with a missing key: by default groupby leaves them out, so I count df[\"key\"].isna() and use dropna=False. If the sum is too large, rows have been doubled earlier, usually by a join over a key that is not unique; I compare the number of rows before and after. Then I look at filters that were applied in between, at types, for example text that was turned into holes, and at rounding, if I rounded before adding. In future I put a comparison of both totals as an assert into the program."],
  ["t", "Why are means of means dangerous?", "Each group gets the same weight, no matter how many rows it has. A shop with one sale then influences the result as much as one with a thousand. It is right only if I really want the average shop, or if all groups are equally large. The same goes for ratios such as price per piece or conversion rate. I therefore carry sums and counts through all the steps and divide at the end. Then the results can be combined further, from days to months and from shops to regions, without going back to the raw data."],
  ["t", "Why does it make such a difference whether you pass \"sum\" or a lambda?", "With the name pandas knows what is wanted and uses a prepared loop in compiled code, which goes through the rows once and adds each value to the place of its group. With a lambda pandas knows nothing about the content. It must collect the values of each group, build a Series from them and call Python, and this costs some ten microseconds or more per group. With five groups nobody notices, with ten thousand it was eighty times slower in our measurement. So I split tasks into columns, sums by name, and arithmetic with the results."],
  ["t", "What does a MultiIndex mean after groupby, and how do you deal with it?", "With several keys the Index of the result has one level per key, so a label is a tuple such as (\"Nord\", \"tea\"). With loc I reach a whole shop by the first level or a value by a tuple, and xs picks by an inner level. For further steps such as joins, plots or export I usually turn the levels into columns with reset_index, or say as_index=False from the start. For reading I use unstack, which moves a level into the columns. If agg was called with lists of functions, the columns also have levels, which I avoid by named aggregation."],
  ["t", "How do you calculate, for each order, the time since the previous order of the same customer?", "I sort by customer and time, then df.groupby(\"customer\")[\"time\"].diff() gives the distance to the previous row of the same group. The first order of each customer gets a missing value, which is right, since there is no previous one. With shift I could also fetch the previous time as a column. A plain shift without groupby would be wrong, because at the border between two customers it takes the time of somebody else. The result has the Index of the table, so I can assign it directly and then group further, for example the median per customer."],
  ["t", "What do you watch when grouping by categories?", "The categories may contain values that do not occur in the data. With observed=False all of them are listed, with a sum of 0 or a missing mean, which is sometimes desired in a report, for instance months without sales. With several category keys every combination is created, and the memory can explode. With observed=True only those that occur appear; that is the default from pandas 3 on, so I state it explicitly. The advantage of categories is the speed, since the codes exist already, and the order, because the result follows the order of the categories and not the alphabet."],
  ["t", "How would you replace a slow `groupby.apply`?", "I look at what the function calculates and split it. Columns that depend only on a row I calculate beforehand for the whole table. Sums, counts, minimum and so on I take from agg with names. What combines these results I calculate afterwards on the small table. Conditions such as “sum only of the rows with X” become a column that is 0 elsewhere. If each row needs a value of its group, I use transform with a name, cumsum, shift or rank. Only if an algorithm really works through the rows of a group do I keep apply or use Numba."],
  ["c", "Sums in one pass", "Plain Python: write `summary(rows)`. `rows` is an iterable of `(key, value)`; it may be a generator, so go through it only once. The result is a dictionary, sorted by key, from key to `(sum, count, mean)`. Values that are `None` are skipped, but the key must still appear; without any value the mean is `None`.", `def summary(rows):
    keys = {k for k, v in rows}
    return {k: (sum(v for q, v in rows if q == k), 0, None) for k in keys}`, `r = summary(iter([("b", 2), ("a", 1), ("b", 4), ("c", None)]))
assert r == {"a": (1, 1, 1.0), "b": (6, 2, 3.0), "c": (0, 0, None)}, r
assert list(r) == ["a", "b", "c"], "sorted by key"
assert summary([]) == {}
assert summary([("x", 0), ("x", None)]) == {"x": (0, 1, 0.0)}, "0 is a value"`, `def summary(rows):
    acc = {}
    for key, value in rows:
        entry = acc.setdefault(key, [0, 0])
        if value is not None:
            entry[0] += value
            entry[1] += 1
    return {k: (s, n, s / n if n else None) for k, (s, n) in sorted(acc.items())}`],
  ["c", "Shares and the top", "Write `top_share(df, n)`. The table has the columns `shop`, `drink`, `euro`. First add up `euro` per shop and drink. Then return, for each shop, the `n` drinks with the highest takings, as a table with `shop`, `drink`, `share` (share in the takings of the **whole** shop, rounded to 2 places), sorted by shop and then by share in descending order, with the Index 0, 1, 2 …", `def top_share(df, n):
    return df.groupby("shop").head(n)`, `import pandas as pd
df = pd.DataFrame({"shop": ["N", "S", "N", "S", "N", "N"], "drink": ["latte", "latte", "tea", "tea", "latte", "water"],
                   "euro": [120.0, 80.0, 25.0, 100.0, 80.0, 25.0]})
r = top_share(df, 1)
assert r.columns.tolist() == ["shop", "drink", "share"]
assert r.values.tolist() == [["N", "latte", 0.8], ["S", "tea", 0.56]], r.values.tolist()
assert r.index.tolist() == [0, 1]
assert len(top_share(df, 5)) == 5
assert df.columns.tolist() == ["shop", "drink", "euro"], "leave the table of the caller alone"`, `def top_share(df, n):
    s = df.groupby(["shop", "drink"], as_index=False)["euro"].sum()
    s["share"] = (s["euro"] / s.groupby("shop")["euro"].transform("sum")).round(2)
    s = s.sort_values(["shop", "euro"], ascending=[True, False], kind="stable")
    return s.groupby("shop").head(n)[["shop", "drink", "share"]].reset_index(drop=True)`, {"lib":"pandas 2.2"}],
  ["c", "Fill per group", "Write `fill_group(df, key, col)`. It returns a new table in which holes in `col` are filled with the median of the group. If a whole group is empty, take the median of the whole column. Rows with a missing key also get the median of the whole column. No `apply` and no loop over groups.", `def fill_group(df, key, col):
    return df.fillna(df[col].median())`, `import pandas as pd
n = None
df = pd.DataFrame({"g": ["a", "a", "a", "b", "b", n], "x": [1.0, n, 3.0, n, n, n], "y": [n, 1.0, 1.0, 1.0, 1.0, 1.0]}, index=[5, 6, 7, 8, 9, 10])
r = fill_group(df, "g", "x")
assert r["x"].tolist() == [1.0, 2.0, 3.0, 2.0, 2.0, 2.0], r["x"].tolist()
assert r["y"].isna().sum() == 1, "only the column asked for"
assert df["x"].isna().sum() == 4, "leave the original alone"
d2 = pd.DataFrame({"g": ["a", "a", "b", "b", "b"], "x": [1.0, n, 10.0, 20.0, n]})
assert fill_group(d2, "g", "x")["x"].tolist() == [1.0, 1.0, 10.0, 20.0, 15.0]`, `def fill_group(df, key, col):
    per_group = df.groupby(key)[col].transform("median")
    return df.assign(**{col: df[col].fillna(per_group).fillna(df[col].median())})`, {"lib":"pandas 2.2"}],
],
/* == end pandas-groupby == */
/* == pandas-merge-reshape == */
'pandas-merge-reshape': [
  ["m", "What does `a.merge(b, on=\"k\")` do with rows of `a` that have no partner?", ["They are dropped","They get holes","They raise an error","They are put at the end"], 0, "The default is how=\"inner\"."],
  ["m", "You want to keep all orders and add the name of the customer. Which call?", ["`customers.merge(orders, on=\"cust\")`","`orders.merge(customers, on=\"cust\")`","`orders.merge(customers, on=\"cust\", how=\"left\")`","`pd.concat([orders, customers])`"], 2, "left keeps all rows of the table that you count."],
  ["m", "Key 5 occurs twice on the left and four times on the right. How many rows for it does an inner join give?", ["2","8","6","4"], 1, "Each with each: 2 × 4."],
  ["m", "After a left join the sum of the takings is larger than before. What is the cause?", ["Rounding errors","Rows without a partner were added","The columns were swapped","The key occurs several times in the right table"], 3, "Fan-out: each order appears once per partner."],
  ["m", "What does `validate=\"many_to_one\"` check?", ["That each key occurs at most once on the right","That every key finds a partner","That both tables have the same length","That each key occurs at most once on the left"], 0, "Otherwise there is a MergeError."],
  ["m", "What does `indicator=True` add?", ["The number of partners","The name of the table","A column that says whether a row comes from both sides or only one","An error for missing partners"], 2, "`_merge` with both, left_only, right_only."],
  ["m", "How do you find orders whose customer does not exist?", ["`orders.merge(customers, how=\"inner\")`","`orders[~orders[\"cust\"].isin(customers[\"cust\"])]`","`orders[orders[\"cust\"].isna()]`","`customers[~customers[\"cust\"].isin(orders[\"cust\"])]`"], 1, "An anti-join. The last answer finds customers without orders."],
  ["m", "What happens in pandas when missing keys stand on both sides of a merge?", ["They never match, as in SQL","An error","They are always removed","They match each other"], 3, "So take rows without a key out beforehand."],
  ["m", "Why should you not repair a fan-out with `drop_duplicates()`?", ["The rows differ, and real equal rows would be lost","It is too slow","It changes the types","drop_duplicates works only with one column"], 0, "Repair the cause: one row per key on the right before the join."],
  ["m", "What is wrong with `df = pd.concat([df, part])` in a loop over 1,000 files?", ["concat can join only two tables","The order of the rows is lost","Everything collected so far is copied in each round","The columns are sorted"], 2, "Collect the parts in a list and call concat once."],
  ["m", "How does `pd.concat` match the columns of two tables?", ["By position","By name","By type","By the first row"], 1, "A renamed column gives two half-empty columns."],
  ["m", "What does “long form” mean?", ["A table with many columns","A table without an Index","A sorted table","Each observation is a row, each variable a column"], 3, "The month stands in a column, not in the column names."],
  ["m", "Which method turns the columns jan, feb, mar into rows?", ["melt","pivot","unstack","concat"], 0, "`id_vars` names the columns that stay."],
  ["m", "What is the difference between `pivot` and `pivot_table`?", ["pivot is the older name","pivot_table cannot have holes","pivot only rearranges, pivot_table also aggregates","pivot adds up, pivot_table takes the mean"], 2, "So pivot raises an error if a pair occurs twice."],
  ["m", "What is the default of `aggfunc` in `pivot_table`?", ["sum","mean","count","first"], 1, "It is noticed only when a pair occurs more than once."],
  ["m", "What do you use `merge_asof` for?", ["For joins without a key","For very large tables","For keys with spelling mistakes","To find the last value before or at a point in time"], 3, "Prices, exchange rates, measurements with different clocks."],
  ["m", "What must be true for `merge_asof`?", ["Both tables are sorted by the time key","Both tables have the same length","The times fit exactly","The key is the Index"], 0, "Otherwise: “left keys must be sorted”."],
  ["m", "Which statement about `orders[\"cust\"].map(customers.set_index(\"cust\")[\"name\"])` is true?", ["It can multiply rows","It drops orders without a customer","The number of rows always stays the same","It needs sorted keys"], 2, "Unknown ones become NaN, a double key in the Index raises an error."],
  ["m", "You leave out `on` in `merge`. What does pandas use as the key?", ["The Index","All columns with the same names in both tables","The first column","Nothing, it pairs each with each"], 1, "A new column in both tables then changes the join."],
  ["m", "Which check belongs after each left join?", ["Is the result sorted?","Are all columns float?","Is the Index a RangeIndex?","Are the number of rows and the sum the same as before?"], 3, "Both change with a fan-out."],
  ["o", `import pandas as pd
a = pd.DataFrame({"k": [1, 2, 3]})
b = pd.DataFrame({"k": [2, 3, 3, 4], "v": [5, 6, 7, 8]})
print([len(a.merge(b, on="k", how=h)) for h in ("inner", "left", "right", "outer")])`, ["[2, 3, 4, 5]","[3, 4, 4, 5]","[3, 3, 4, 5]","[3, 4, 4, 7]"], 1, "Key 3 has two partners. inner: 2, 3, 3. left additionally 1, right additionally 4.", {"lib":"pandas 2.2"}],
  ["o", `import pandas as pd
o = pd.DataFrame({"c": [1, 1, 2], "e": [10, 20, 30]})
t = pd.DataFrame({"c": [1, 1], "tag": ["a", "b"]})
m = o.merge(t, on="c", how="left")
print(len(m), m["e"].sum(), m["tag"].isna().sum())`, ["3 60 1","4 60 0","5 90 1","5 90 0"], 2, "The orders of customer 1 double: 2 × (10 + 20) + 30.", {"lib":"pandas 2.2"}],
  ["o", `import pandas as pd
a = pd.DataFrame({"k": [1.0, None, None], "x": [1, 2, 3]})
b = pd.DataFrame({"k": [1.0, None], "y": [7, 8]})
print(len(a.merge(b, on="k")), len(a.dropna().merge(b, on="k")))`, ["3 1","1 1","5 1","3 3"], 0, "Missing keys match each other in pandas.", {"lib":"pandas 2.2"}],
  ["o", `import pandas as pd
a = pd.DataFrame({"k": [1, 2]})
b = pd.DataFrame({"k": [1], "n": [5]})
m = a.merge(b, on="k", how="left")
print(m["n"].tolist(), m["n"].dtype, a["k"].map(b.set_index("k")["n"]).tolist())`, ["[5, nan] int64 [5, nan]","[5] int64 [5]","[5.0, 0.0] float64 [5.0, 0.0]","[5.0, nan] float64 [5.0, nan]"], 3, "The hole turns the whole numbers into decimals, with map as well.", {"lib":"pandas 2.2"}],
  ["o", `import pandas as pd
a = pd.DataFrame({"k": [1], "euro": [5]})
b = pd.DataFrame({"k": [1], "euro": [6]})
print(a.merge(b, on="k").columns.tolist(), len(a.merge(b)), a.merge(b, on="k", suffixes=("", "_b")).columns.tolist())`, ["['k', 'euro', 'euro'] 1 ['k', 'euro', 'euro_b']","['k', 'euro_x', 'euro_y'] 0 ['k', 'euro', 'euro_b']","['k', 'euro_x', 'euro_y'] 1 ['k', 'euro', 'euro_b']","['k', 'euro_x', 'euro_y'] 0 ['k', 'euro_b']"], 1, "Without on, k and euro together are the key, and 5 is not 6.", {"lib":"pandas 2.2"}],
  ["o", `import pandas as pd
a = pd.DataFrame({"x": [1, 2]})
b = pd.DataFrame({"x": [3], "y": [4]})
c = pd.concat([a, b])
print(c.index.tolist(), c["y"].isna().sum(), len(c.loc[0]))`, ["[0, 1, 0] 2 2","[0, 1, 2] 2 1","[0, 1, 0] 0 2","[0, 1, 0] 2 1"], 0, "The label 0 occurs twice, so loc[0] gives two rows.", {"lib":"pandas 2.2"}],
  ["o", `import pandas as pd
w = pd.DataFrame({"n": ["A", "B"], "q1": [1, 2], "q2": [3, 4]})
m = w.melt(id_vars="n", var_name="q", value_name="v")
print(m.shape, m["v"].tolist())`, ["(4, 3) [1, 3, 2, 4]","(2, 3) [1, 2]","(4, 3) [1, 2, 3, 4]","(4, 2) [1, 2, 3, 4]"], 2, "Column by column below each other: first all of q1, then q2.", {"lib":"pandas 2.2"}],
  ["o", `import pandas as pd
d = pd.DataFrame({"a": ["x", "x", "y"], "b": ["p", "p", "p"], "v": [2, 4, 9]})
print(d.pivot_table(index="a", columns="b", values="v")["p"].tolist(), d.pivot_table(index="a", columns="b", values="v", aggfunc="sum")["p"].tolist())`, ["[6.0, 9.0] [6, 9]","[3.0, 9.0] [6, 9]","[3.0, 9.0] [2, 9]","[2.0, 9.0] [6, 9]"], 1, "The default is the mean.", {"lib":"pandas 2.2"}],
  ["o", `import pandas as pd
d = pd.DataFrame({"m": ["jan", "feb", "mar"], "n": ["A", "A", "A"], "v": [1, 2, 3]})
print(d.pivot(index="n", columns="m", values="v").columns.tolist(), d.pivot(index="n", columns="m", values="v")[["jan", "mar"]].values.tolist())`, ["['jan', 'feb', 'mar'] [[1, 3]]","['feb', 'jan', 'mar'] [[1], [3]]","['jan', 'feb', 'mar'] [[1, 2, 3]]","['feb', 'jan', 'mar'] [[1, 3]]"], 3, "Sorted by the alphabet. With a list you give the order.", {"lib":"pandas 2.2"}],
  ["o", `import pandas as pd
s = pd.DataFrame({"t": [1, 5, 10], "q": [1, 1, 1]})
p = pd.DataFrame({"t": [2, 5, 8], "price": [20, 50, 80]})
print(pd.merge_asof(s, p, on="t")["price"].tolist())`, ["[nan, 50.0, 80.0]","[20.0, 50.0, 80.0]","[nan, 20.0, 80.0]","[nan, 50.0, nan]"], 0, "The last price before or at the time. Before 2 there is none.", {"lib":"pandas 2.2"}],
  ["o", `import pandas as pd
a = pd.DataFrame({"k": [1, 2, 2]})
b = pd.DataFrame({"k": [2, 3]})
m = a.merge(b, on="k", how="outer", indicator=True)
print(m["_merge"].value_counts().to_dict())`, ["{'both': 1, 'left_only': 1, 'right_only': 1}","{'left_only': 2, 'both': 1, 'right_only': 1}","{'both': 2, 'left_only': 1, 'right_only': 1}","{'both': 2, 'left_only': 2, 'right_only': 1}"], 2, "Both rows with 2 have found their partner.", {"lib":"pandas 2.2"}],
  ["o", `import pandas as pd
a = pd.DataFrame({"k": [1, 2]})
b = pd.DataFrame({"k": [1, 1], "v": [3, 4]})
try:
    a.merge(b, on="k", validate="m:1")
    print("fine")
except pd.errors.MergeError as e:
    print("not a many-to-one merge" in str(e), len(a.merge(b, on="k", validate="1:m")))`, ["fine","True 2","False 2","True 3"], 1, "On the right 1 occurs twice. As one-to-many the join is allowed.", {"lib":"pandas 2.2"}],
  ["t", "Explain fan-out in a join and how you avoid it.", "A join pairs each row on the left with every row on the right that has the same key. If the key occurs several times on the right, the rows on the left are multiplied, and sums over their columns become too large, without any error. I avoid it by asking before the join what one row of the right table stands for. If necessary I reduce it to one row per key, for example the newest address or a sum per customer. In the call I write validate=\"many_to_one\", and afterwards I compare the number of rows and the sum with the values before. drop_duplicates on the result is not a repair."],
  ["t", "Which kinds of join are there, and which one do you take when?", "inner keeps only rows with a partner on both sides; I use it when rows without a partner have no meaning. left keeps all rows of the left table and fills missing partners with holes; this is my usual choice when I add information to a table that I then count. right is the mirror image, which I avoid by swapping the tables. outer keeps everything and is good for comparing two tables, above all with indicator=True. An anti-join, rows without a partner, I write with isin and ~. cross pairs each with each and is rarely wanted."],
  ["t", "A left join yields empty columns for all rows. How do you look for the cause?", "I take one key from the left table and search for it in the right one, printed with repr, so that blanks and types are visible. Typical causes: leading zeros were lost when reading, one side is text and the other a number that was converted, capital letters, blanks at the end, accents in two Unicode forms, or an id in another system of numbers. I look at the dtypes, the lengths of the texts and the share with isin().mean(). Then I clean both sides with the same function before the join, and check the share again in the program so that it is noticed next time."],
  ["t", "What is tidy data, and why is it worth the effort?", "Each variable is a column, each observation is a row, and each kind of observation has a table of its own. If months or categories are column names, the names contain data, and every evaluation needs a loop over columns. In the long form the same few tools work for everything: filter, groupby, merge, plots. New months or categories are new rows and need no change in the program. The table becomes longer and repeats some values, which categories and Parquet compensate. For people I make it wide again at the end with pivot_table."],
  ["t", "How do you combine 500 CSV files into one table?", "I read each file in a function that names types and columns, check that the columns are as expected, and add a column with the name of the file so that errors can be traced. The results are collected in a list, and pd.concat is called once with ignore_index=True. Calling concat in the loop would copy everything collected so far each time. Afterwards I check the number of rows against the sum of the parts, look for unexpected new columns and for duplicates between the files. If the result does not fit into memory, I write Parquet files and evaluate them with a tool such as DuckDB or Polars."],
  ["t", "What is the difference between merge, join, concat and map?", "merge joins two tables by the values of key columns, as in SQL, and can multiply rows. join is a shorter form that uses the Index and by default is a left join. concat puts tables below or next to each other; below, columns are matched by name, next to each other the rows are matched by label. map looks up a single value per row in a Series or a dictionary, so the number of rows stays the same, and it is my choice if I need only one column. In all of them it is worth checking the keys for uniqueness beforehand."],
  ["t", "Two tables are to be compared: yesterday's and today's list of customers. How do you find what has changed?", "I first check that the customer number is unique in both. Then I do an outer join by the number with indicator=True and suffixes such as _old and _new. left_only are customers who disappeared, right_only are new ones. For both I compare column by column, taking care that two missing values count as equal, for example with ne and a condition for isna on both sides. The result is a list of number, column, old value and new value. Alternatively I set the number as index, select the common ones and use DataFrame.compare, which shows only differences."],
  ["t", "Sales have a time, exchange rates change every few hours. How do you join them?", "There are no equal keys, so an ordinary merge does not work. I want the last rate that was known at the time of the sale. For this I sort both tables by time and use pd.merge_asof with on=\"time\" and by=\"currency\", so that each currency is looked up separately. direction stays \"backward\", because a later rate was not known yet. With tolerance I exclude rates that are too old, and I check the holes that result. Both time columns must have the same time zone and resolution. In SQL a lateral join or a window function would do this."],
  ["t", "When do you aggregate before a join, and when after it?", "If I need totals of a table with several rows per key, such as the sum of orders per customer, I aggregate it first and join the result, which has one row per key. Then the join cannot multiply anything, it is smaller and faster, and I can check it with validate as one-to-one. If I want to group by a property that comes only from the other table, for example takings per city, I must join first, many-to-one, and then group. The dangerous case is two tables with several rows per key, such as orders and visits: each must be aggregated separately first."],
  ["t", "How do you explain a wrong total in a report that has worked for months?", "Something in the data has changed, not in the code. I compare the number of rows and the sum after each step with an earlier run. Often a key that used to be unique now occurs twice, for example because a customer has been given a second address, and a join multiplies the rows. Or a new spelling finds no partner and an inner join drops rows. A pivot_table without aggfunc has calculated the mean unnoticed as long as each pair occurred only once. I repair the cause and add validate, checks of the totals and an explicit aggfunc, so that it fails loudly next time."],
  ["c", "How many rows?", "Plain Python: write `join_size(left, right, how=\"inner\")`. `left` and `right` are lists of keys. Calculate, **without** carrying out the join, how many rows the result has for `\"inner\"`, `\"left\"` and `\"outer\"`. `None` never finds a partner here, as in SQL.", `def join_size(left, right, how="inner"):
    return len(set(left) & set(right))`, `L, R = [10, 11, 10, 99], [10, 10, 11, 12]
assert join_size(L, R) == 5, join_size(L, R)
assert join_size(L, R, "left") == 6
assert join_size(L, R, "outer") == 7
assert join_size([None, None], [None]) == 0
assert join_size([None, None], [None], "left") == 2 and join_size([None, None], [None], "outer") == 3
assert join_size([1] * 100_000, [1] * 100_000) == 10_000_000_000, "count, do not join"`, `from collections import Counter

def join_size(left, right, how="inner"):
    a, b = Counter(left), Counter(right)
    pairs = {k for k in a if k is not None and k in b}
    size = sum(a[k] * b[k] for k in pairs)
    if how in ("left", "outer"):
        size += sum(n for k, n in a.items() if k not in pairs)
    if how == "outer":
        size += sum(n for k, n in b.items() if k not in pairs)
    return size`],
  ["c", "Newest address", "Write `with_city(orders, addresses)`. `addresses` has the columns `cust`, `city`, `since` and can contain several addresses per customer; only the one with the newest `since` counts. The result has exactly the rows and the order of `orders`, all its columns and additionally `city`. Orders without an address stay, with a hole.", `def with_city(orders, addresses):
    return orders.merge(addresses, on="cust")`, `import pandas as pd
o = pd.DataFrame({"order": [1, 2, 3, 4], "cust": [11, 10, 10, 99], "euro": [20, 50, 30, 70]})
a = pd.DataFrame({"cust": [10, 10, 11], "city": ["Bonn", "Ulm", "Köln"], "since": [2024, 2019, 2021]})
r = with_city(o, a)
assert r.columns.tolist() == ["order", "cust", "euro", "city"], r.columns.tolist()
assert r["order"].tolist() == [1, 2, 3, 4] and r["euro"].sum() == 170
assert r["city"].tolist()[:3] == ["Köln", "Bonn", "Bonn"] and pd.isna(r["city"].tolist()[3])
assert len(a) == 3`, `def with_city(orders, addresses):
    newest = addresses.sort_values("since").drop_duplicates("cust", keep="last")[["cust", "city"]]
    return orders.merge(newest, on="cust", how="left", validate="many_to_one")`, {"lib":"pandas 2.2"}],
  ["c", "From wide to a report", "`wide` has a column `name` and further columns such as `tea_2025`, `latte_2026` with numbers or holes. Write `per_year(wide)`: a table with the drinks as Index (sorted), the years as columns (whole numbers, ascending) and the **sum** over all names. Missing combinations are 0.", `def per_year(wide):
    return wide.set_index("name").sum()`, `import pandas as pd
w = pd.DataFrame({"name": ["Ada", "Ben"], "tea_2026": [1, 2], "latte_2025": [5, None], "tea_2025": [4, 4]})
r = per_year(w)
assert r.index.tolist() == ["latte", "tea"] and r.columns.tolist() == [2025, 2026], (r.index.tolist(), r.columns.tolist())
assert r.values.tolist() == [[5, 0], [8, 3]], r.values.tolist()
assert w.shape == (2, 4)`, `def per_year(wide):
    long = wide.melt(id_vars="name", var_name="key", value_name="n")
    parts = long["key"].str.split("_", expand=True)
    long["drink"], long["year"] = parts[0], parts[1].astype(int)
    return long.pivot_table(index="drink", columns="year", values="n", aggfunc="sum", fill_value=0)`, {"lib":"pandas 2.2"}],
],
/* == end pandas-merge-reshape == */
/* == pandas-time-series == */
'pandas-time-series': [
  ["m", "What does `s.loc[\"2026-06\"]` give with a DatetimeIndex?", ["All values of June 2026","The value of 1 June 2026","An error, since the day is missing","The sum of the month"], 0, "Parts of a date stand for the whole period."],
  ["m", "How does `resample(\"h\")` differ from a groupby by hour?", ["It sorts the values by size","It can only calculate means","It also produces periods without any row","It needs no Index with moments"], 2, "These empty periods are often the interesting ones."],
  ["m", "What is the sum of an empty period with `resample(\"h\").sum()`?", ["NaN","0","the value before it","an error"], 1, "`sum(min_count=1)` keeps the hole."],
  ["m", "What does `rolling(\"2h\")` count?", ["Two rows","Two periods of the Index frequency","Two hours into the future","All rows of the last two hours, however many there are"], 3, "`rolling(2)` counts rows."],
  ["m", "Why does `center=True` not belong in a forecast?", ["The window then contains later values","It calculates more slowly","It removes the first values","It works only with even windows"], 0, "In a chart it is fine, as an input for a model it is leakage."],
  ["m", "How do you find missing hours?", ["`s.isna()`","`s.dropna()`","`pd.date_range(a, b, freq=\"h\").difference(s.index)`","`s.index.is_unique`"], 2, "Missing rows are not NaN. Compare with the Index that should exist."],
  ["m", "What does `s.asfreq(\"h\")` do with a missing hour?", ["It interpolates","It inserts a row with NaN","It raises an error","It writes 0"], 1, "After that you decide what to do with the hole."],
  ["m", "What is the difference between `tz_localize` and `tz_convert`?", ["None, convert is the newer name","localize converts to local time, convert to UTC","localize works only with UTC","localize states the zone of a naive time, convert converts a known moment"], 3, "With localize the clock stays the same."],
  ["m", "Why does `resample(\"D\")` give 23 values for 29 March 2026 in Europe/Berlin?", ["The clocks go forward, one hour does not exist","February was too short","The first hour belongs to the day before","pandas has a rounding error"], 0, "In October there is a day with 25 hours."],
  ["m", "When does pandas raise an `AmbiguousTimeError`?", ["When day and month could be swapped","When the time zone is unknown","When a local time occurs twice, as at the end of summer time","When a time does not exist"], 2, "With `ambiguous=\"infer\"` the order of the rows decides."],
  ["m", "12:00 before the clocks go forward, plus `pd.Timedelta(\"1D\")`: what is the local time then?", ["12:00","13:00","11:00","00:00"], 1, "24 real hours. `pd.DateOffset(days=1)` gives 12:00."],
  ["m", "A table contains several panels below each other. How do you get the previous value?", ["`df[\"kwh\"].shift(1)`","`df[\"kwh\"].diff()`","`df.sort_values(\"kwh\").shift(1)`","`df.groupby(\"panel\")[\"kwh\"].shift(1)`"], 3, "Without groupby the first value of a panel comes from the panel before it."],
  ["m", "What does `s.shift(1, freq=\"D\")` do?", ["It moves the times by one day, the values stay with them","It moves the values by one row","It deletes the first day","It adds up per day"], 0, "So `s - s.shift(1, freq=\"D\")` compares by time."],
  ["m", "Which label does the period from 10:00 to 12:00 get by default in `resample(\"2h\")`?", ["12:00","11:00","10:00","the first value contained"], 2, "The left edge. With `label=\"right\"` it is 12:00."],
  ["m", "A device reports at 10:00 the consumption from 9 to 10. What do you use for periods?", ["The default","`closed=\"right\", label=\"right\"`","`closed=\"left\", label=\"right\"`","`center=True`"], 1, "The time names the end, so the right edge belongs to the period."],
  ["m", "In which zone do you calculate the yield per day?", ["Always in UTC","In the zone of the server","Without a zone","In local time, after converting"], 3, "A day is a local matter. Storing takes place in UTC."],
  ["m", "What is leakage in a forecast?", ["Information from the future has got into the inputs","Rows were lost when reading","The memory grows during training","The time zone was forgotten"], 0, "In the test the model is brilliant, in operation useless."],
  ["m", "How do you divide data with a time into training and test?", ["At random","Every second row","By time: earlier data for training, later ones for the test","By the size of the values"], 2, "Otherwise the model knows the day after."],
  ["m", "What applies to `datetime64` in pandas 3?", ["Moments are stored as text","Texts are read with microseconds by default","Time zones have been removed","Only nanoseconds are possible"], 1, "Code that turns moments into whole numbers must name the unit."],
  ["m", "`s.loc[\"2026-06-01\":\"2026-06-03\"]` raises a KeyError about a non-monotonic Index. What helps?", ["`s.reset_index()`","`s.dropna()`","`s.tz_localize(\"UTC\")`","`s.sort_index()`"], 3, "Slices by label need a sorted Index."],
  ["o", `import pandas as pd
s = pd.Series([1.0, 2.0, 4.0], index=pd.to_datetime(["2026-01-01 08:00", "2026-01-01 20:00", "2026-01-03 09:00"]))
print(s.resample("D").sum().tolist(), s.resample("D").count().tolist())`, ["[3.0, 4.0] [2, 1]","[3.0, nan, 4.0] [2, 0, 1]","[3.0, 0.0, 4.0] [2, 0, 1]","[1.5, 0.0, 4.0] [2, 1, 1]"], 2, "2 January is produced as well, with the sum 0 and the count 0.", {"lib":"pandas 2.2"}],
  ["o", `import pandas as pd
s = pd.Series([1.0, 3.0, 8.0], index=pd.to_datetime(["2026-01-01 08:00", "2026-01-01 09:00", "2026-01-01 12:00"]))
print(s.rolling(2).sum().tolist(), s.rolling("2h").sum().tolist())`, ["[nan, 4.0, 11.0] [1.0, 4.0, 8.0]","[1.0, 4.0, 11.0] [1.0, 4.0, 8.0]","[nan, 4.0, 11.0] [nan, 4.0, 8.0]","[nan, 4.0, 11.0] [1.0, 4.0, 11.0]"], 0, "With a duration one value is enough, and at 12:00 the 9 o'clock value is too old.", {"lib":"pandas 2.2"}],
  ["o", `import pandas as pd
s = pd.Series([2, 4, 6, 3], index=pd.to_datetime(["2026-06-01 09:00", "2026-06-01 10:00", "2026-06-01 12:00", "2026-06-01 13:00"]))
print(s.resample("2h").sum().tolist(), s.resample("2h", closed="right", label="right").sum().tolist())`, ["[6, 9] [6, 6, 3]","[2, 4, 9] [2, 4, 9]","[6, 6, 3] [2, 4, 9]","[2, 4, 9] [6, 6, 3]"], 3, "Default 8–10, 10–12, 12–14 without the end. With closed=\"right\" 10:00 belongs to 8–10.", {"lib":"pandas 2.2"}],
  ["o", `import pandas as pd
t = pd.Timestamp("2026-01-15 12:00")
a = t.tz_localize("Europe/Berlin")
b = t.tz_localize("UTC").tz_convert("Europe/Berlin")
print(a.hour, b.hour, (b - a).total_seconds() / 3600)`, ["12 14 2.0","12 13 1.0","13 12 -1.0","12 12 0.0"], 1, "In winter Berlin is one hour ahead of UTC.", {"lib":"pandas 2.2"}],
  ["o", `import pandas as pd
s = pd.Series([10, 20, 30], index=pd.to_datetime(["2026-01-01", "2026-01-02", "2026-01-04"]))
print(s.asfreq("D").isna().sum(), s.asfreq("D").interpolate().tolist(), s.diff().tolist())`, ["1 [10.0, 20.0, 25.0, 30.0] [nan, 10.0, 10.0]","1 [10.0, 20.0, 20.0, 30.0] [nan, 10.0, 10.0]","0 [10.0, 20.0, 30.0] [nan, 10.0, 10.0]","1 [10.0, 20.0, 25.0, 30.0] [nan, 10.0, 5.0]"], 0, "diff counts rows and does not notice that two days lie between them.", {"lib":"pandas 2.2"}],
  ["o", `import pandas as pd
df = pd.DataFrame({"p": ["A", "A", "B", "B"], "v": [1, 5, 2, 9]})
print(df["v"].diff().tolist(), df.groupby("p")["v"].diff().tolist())`, ["[nan, 4.0, nan, 7.0] [nan, 4.0, nan, 7.0]","[nan, 4.0, -3.0, 7.0] [nan, 4.0, -3.0, 7.0]","[nan, 4.0, -3.0, 7.0] [nan, 4.0, nan, 7.0]","[0.0, 4.0, -3.0, 7.0] [0.0, 4.0, 0.0, 7.0]"], 2, "The −3 compares two different panels.", {"lib":"pandas 2.2"}],
  ["o", `import pandas as pd
print(pd.Timestamp("2026-01-31") + pd.DateOffset(months=1), (pd.Timestamp("2026-03-01") - pd.Timestamp("2026-02-01")).days)`, ["2026-03-03 00:00:00 28","2026-02-28 00:00:00 31","2026-03-01 00:00:00 28","2026-02-28 00:00:00 28"], 3, "DateOffset knows the calendar and stops at the end of the month.", {"lib":"pandas 2.2"}],
  ["o", `import pandas as pd
h = pd.date_range("2026-10-24", "2026-10-27", freq="h", tz="Europe/Berlin", inclusive="left")
print(pd.Series(1, index=h).resample("D").sum().tolist())`, ["[24, 24, 24]","[24, 25, 24]","[24, 23, 24]","[23, 25, 24]"], 1, "On 25 October 2026 the clocks go back.", {"lib":"pandas 2.2"}],
  ["o", `import pandas as pd
s = pd.Series([1.0, 2.0, 3.0, 4.0])
print(s.rolling(2).mean().tolist(), s.shift(1).rolling(2).mean().tolist())`, ["[nan, 1.5, 2.5, 3.5] [nan, nan, 1.5, 2.5]","[nan, 1.5, 2.5, 3.5] [nan, 1.5, 2.5, 3.5]","[1.0, 1.5, 2.5, 3.5] [nan, 1.0, 1.5, 2.5]","[nan, 1.5, 2.5, 3.5] [1.5, 2.5, 3.5, nan]"], 0, "After shift(1) the window contains only earlier values.", {"lib":"pandas 2.2"}],
  ["o", `import pandas as pd
s = pd.Series([2, 4, 5], index=pd.to_datetime(["2026-06-01 09:00", "2026-06-01 10:00", "2026-06-02 09:00"]))
d = s - s.shift(1, freq="D")
print(d.dropna().tolist(), s.groupby(s.index.hour).mean().to_dict())`, ["[2.0, 1.0] {9: 3.5, 10: 4.0}","[3.0] {9: 2.0, 10: 4.0}","[3.0] {9: 3.5, 10: 4.0}","[1.0] {9: 3.5, 10: 4.0}"], 2, "Only 2 June 9:00 has a partner the day before: 5 − 2.", {"lib":"pandas 2.2"}],
  ["o", `import pandas as pd
s = pd.Series(1, index=pd.date_range("2026-06-01", "2026-06-10"))
w = s.resample("W").sum()
print(w.tolist(), w.index[0].day_name(), w.index[0].day)`, ["[7, 3] Monday 1","[7, 3] Sunday 7","[6, 4] Sunday 7","[7, 3] Sunday 1"], 1, "1 June 2026 is a Monday. Weeks are labelled with their end, the Sunday.", {"lib":"pandas 2.2"}],
  ["o", `import pandas as pd
i = pd.DatetimeIndex(["2026-06-01T09:00Z"])
t = pd.Series(i).dt
print(t.tz_convert("Asia/Kolkata").dt.strftime("%H:%M")[0], int(t.as_unit("s").astype("int64")[0]) % 3600)`, ["09:00 0","14:30 1800","03:30 0","14:30 0"], 3, "India is 5:30 ahead of UTC. In seconds since 1970 it is a full hour in UTC.", {"lib":"pandas 2.2"}],
  ["t", "How do you prepare a table with moments for evaluation?", "I read the time with a fixed format or, if offsets are included, with utc=True, so that the column has a real type. If the times are naive, I find out in which zone they were recorded and say so with tz_localize. Then I set the time as the Index, sort it and check that it is unique. I compare it with a date_range of the expected frequency to find gaps. I also ask whether a time names the beginning or the end of a measurement. For evaluations per day I convert to local time. Only then do I use resample, rolling or shift."],
  ["t", "Explain resample and its traps.", "resample divides time into even periods and calculates one value per period, like a groupby by time. In contrast to groupby it also creates periods in which there is no row. Their sum is 0 by default, which looks like a measurement, so I use min_count=1 and always output the count. The second trap are the edges: by default the left edge belongs to the period and names it, except for weeks and ends of months. If a device reports the end of a measurement, closed and label must be set to right. The third is the time zone, since days in UTC are not local days."],
  ["t", "What is the difference between a window of 3 rows and one of 3 hours?", "rolling(3) always takes three rows, no matter how much time lies between them. If rows are missing, the window covers four or forty hours and mixes values that do not belong together; the first two results are missing. rolling(\"3h\") takes all rows whose time lies in the last three hours, whether that is one or thirty, and needs a sorted DatetimeIndex. For irregular data the duration is the right choice, with min_periods so that a mean does not rest on one value. For regular data without gaps both give the same after the beginning."],
  ["t", "How do you deal with gaps in a time series?", "First I make them visible: I compare with the expected Index or look at the differences between neighbouring times. Then I ask for the cause, since a broken sensor is different from a shop that is closed at night. With asfreq gaps become rows with NaN. Short ones I may interpolate for quantities that change evenly, with a limit, or carry forward for states; long ones stay empty. Periods with too few values are marked or left out of the evaluation, and the share of values is stated. Filled values are marked. For forecasts I do not fill with later values."],
  ["t", "Which rules do you follow for time zones?", "I store and exchange moments in UTC or with an offset, and never naive times. When reading I state the zone with tz_localize, if it is not given in the data, and I convert only at the edge, for display and for evaluations by day, weekday or hour, as these depend on the local clock. I use names such as Europe/Berlin instead of fixed offsets, since these know the changes of the clocks. For the hours that do not exist or occur twice I decide explicitly with nonexistent and ambiguous. Future appointments I store with local time and zone, because rules can change."],
  ["t", "What happens on days on which the clocks are changed, and which mistakes result?", "In spring one local hour is missing, in autumn one occurs twice, so days have 23 or 25 hours. Sums per day are then not comparable, a fixed table with 24 columns has a hole or a double entry, and grouping by the naive hour mixes two hours. Adding 24 hours is not the same as adding a day. If local times are stored without an offset, the doubled hour can no longer be assigned unambiguously. I avoid this by storing UTC, by resampling with an aware Index, by comparing means per hour, and by tests with exactly these two dates."],
  ["t", "How does leakage arise with time series, and how do you prevent it?", "Leakage means that the inputs contain information that would not yet have been known at the time of the prediction. Typical sources: a moving mean that includes the current day, centred windows, filling with later values, scaling with the mean of the whole period, a random split, or a table that was corrected later. I shift by one step before calculating a window, use only backward joins, fit all parameters on the training period only, and split by time, perhaps with several successive periods. I am suspicious if a simple model is suddenly much better than yesterday's value as a forecast."],
  ["t", "How do you compare this year with last year per day?", "I shift by time, not by rows, as gaps and leap years would otherwise lead to wrong partners. For the same date I use shift with a DateOffset of one year or join by month and day; 29 February needs a decision. In many businesses the weekday matters more, so I shift by 364 days, that is 52 weeks, and compare Monday with Monday. Holidays such as Easter move and must be marked. Then I calculate the difference and the ratio, state how many days have a partner, and smooth over 7 days, so that the weekly pattern disappears."],
  ["t", "What do you watch when storing many time series in one table?", "I use the long form with the columns series, time and value, and the combination of series and time must be unique. All methods that look at neighbouring rows, such as shift, diff, rolling, ffill and interpolate, need a groupby by the series, and the table must be sorted by series and time beforehand. After groupby with rolling the result has an additional level in the Index, which I remove before assigning. For resample I use groupby with pd.Grouper or resample after groupby. The name of the series becomes a category, and I store it as Parquet, divided by period."],
  ["t", "What changes for moments with pandas 3, and what do you check?", "Up to version 2 most moments were stored in nanoseconds, which limits the range to about 1677 to 2262. Version 3 reads texts and Python datetimes in microseconds by default, or keeps the unit of the input. Results of the usual methods stay the same, but conversions to whole numbers change: a division by ten to the power of nine no longer gives seconds. I search for astype int64 and view on such columns and name the unit with as_unit. Tests that compare the dtype exactly with datetime64[ns] fail. Also old abbreviations such as H and M for periods have to be replaced."],
  ["c", "Moving mean by time", "Plain Python: write `moving(rows, span)` as a generator. `rows` is an iterable of `(time, value)`, sorted by time (`datetime`), `span` a `timedelta`. For each row yield the mean of all values whose time lies in `(time - span, time]`. Each value may be added and removed only once.", `def moving(rows, span):
    rows = list(rows)
    for t, v in rows:
        yield sum(w for s, w in rows) / len(rows)`, `from datetime import datetime, timedelta
import time
D = datetime(2026, 6, 1)
H = lambda h: D + timedelta(hours=h)
assert list(moving([(H(9), 2), (H(10), 4), (H(12), 6), (H(13), 3)], timedelta(hours=2))) == [2, 3, 6, 4.5]
assert list(moving([], timedelta(hours=1))) == []
assert list(moving([(H(1), 1), (H(1), 3)], timedelta(hours=1))) == [1, 2], "two values at the same time"
a = time.perf_counter()
n = sum(1 for _ in moving(((H(i), 1) for i in range(20_000)), timedelta(hours=10_000)))
assert n == 20_000 and time.perf_counter() - a < 3, "do not add up the whole window each time"`, `from collections import deque

def moving(rows, span):
    window, total = deque(), 0
    for t, v in rows:
        window.append((t, v))
        total += v
        while window[0][0] <= t - span:
            total -= window.popleft()[1]
        yield total / len(window)`],
  ["c", "Honest days", "Write `per_day(s, zone, least)`. `s` is a Series of hourly values with **naive** times in UTC, possibly unsorted. The result: the sum per **local** day in `zone`, but `NaN` if the day has fewer than `least` values.", `def per_day(s, zone, least):
    return s.resample("D").sum()`, `import pandas as pd
i = pd.date_range("2026-06-01 22:00", periods=27, freq="h")
r = per_day(pd.Series(1.0, index=i).iloc[::-1], "Europe/Berlin", 20)
assert [str(t.date()) for t in r.index] == ["2026-06-02", "2026-06-03"], list(r.index)
assert r.iloc[0] == 24 and pd.isna(r.iloc[1])
assert str(r.index.tz) == "Europe/Berlin"
q = per_day(pd.Series([1.0, 2.0], index=pd.to_datetime(["2026-06-01 10:00", "2026-06-03 10:00"])), "UTC", 1)
assert len(q) == 3 and pd.isna(q.iloc[1]), "an empty day is not 0"`, `def per_day(s, zone, least):
    days = s.sort_index().tz_localize("UTC").tz_convert(zone).resample("D")
    return days.sum().where(days.count() >= max(least, 1))`, {"lib":"pandas 2.2"}],
  ["c", "Report the gaps", "Write `gaps(s, step)`. `s` has a DatetimeIndex, possibly unsorted and with double times; `step` is a text such as `\"1h\"`. Return a list of tuples `(last time before, first time after, number of missing steps)` for each gap that is larger than `step`.", `def gaps(s, step):
    return s.index[s.isna()].tolist()`, `import pandas as pd
T = pd.Timestamp
i = pd.to_datetime(["2026-06-01 12:00", "2026-06-01 09:00", "2026-06-01 10:00", "2026-06-01 10:00", "2026-06-01 16:00"])
r = gaps(pd.Series(range(5), index=i), "1h")
assert r == [(T("2026-06-01 10:00"), T("2026-06-01 12:00"), 1), (T("2026-06-01 12:00"), T("2026-06-01 16:00"), 3)], r
assert gaps(pd.Series([1, 2], index=i[1:3]), "1h") == []
assert gaps(pd.Series([], index=pd.DatetimeIndex([]), dtype=float), "1h") == []`, `import pandas as pd

def gaps(s, step):
    step = pd.Timedelta(step)
    times = s.index.unique().sort_values()
    return [(a, b, int((b - a) / step) - 1) for a, b in zip(times[:-1], times[1:]) if b - a > step]`, {"lib":"pandas 2.2"}],
],
/* == end pandas-time-series == */
/* == pandas-performance == */
'pandas-performance': [
  ["m", "What do you do first if an evaluation is too slow?", ["Install Polars","Measure which step takes the time","Convert all columns to float32","Order a larger machine"], 1, "Only the largest item is worth the effort."],
  ["m", "Why does `memory_usage()` without `deep=True` give too small values for text?", ["It counts only the pointers, not the text objects","It leaves out text columns","It counts each text only once","It rounds to megabytes"], 0, "The difference can be a factor of seven."],
  ["m", "Which column suits `category` best?", ["A unique order number per row","The fare as a decimal","The zone with six different values in a million rows","Free comments"], 2, "Each value is stored once, plus one byte per row."],
  ["m", "Two `int8` columns with 100 are added. What is the result?", ["200","an OverflowError","NaN","−56"], 3, "int8 ends at 127 and wraps round silently."],
  ["m", "What is `df.apply(f, axis=1)`?", ["A vectorised calculation","A Python loop that builds a Series per row","A calculation on all cores","The same as `df.transform(f)`"], 1, "It looks modern and is hardly better than iterrows."],
  ["m", "No column expression fits, and you need two columns per row. What do you take?", ["`df.iterrows()`","`df.apply(f, axis=1)`","`df.loc[i]` in a loop","`zip(df[\"a\"], df[\"b\"])`"], 3, "It avoids a Series per row and was about 40 times as fast as apply in our test."],
  ["m", "Why is appending with `pd.concat` in a loop so slow?", ["The whole table is copied each time","concat sorts the rows","The types are lost","The file is read again each time"], 0, "Collect the parts in a list and put them together once."],
  ["m", "What is the advantage of Parquet over CSV when reading two of forty columns?", ["Parquet is text and therefore easy to read","Parquet reads all columns, but faster","The other columns are not read at all","Parquet has no columns"], 2, "Column by column on disk. A CSV has to be gone through completely."],
  ["m", "What does `pd.read_csv(f, chunksize=100_000)` return?", ["The first 100,000 rows","A list of all tables","A table with 100,000 columns","An iterator that delivers a table with up to 100,000 rows each time"], 3, "The memory stays the same, no matter how large the file is."],
  ["m", "Which figure cannot simply be combined from chunks?", ["Sum","Median","Maximum","Count"], 1, "The median needs all the values. A mean works by sum and count."],
  ["m", "What does `total.add(part, fill_value=0)` prevent when adding up parts?", ["NaN for keys that are missing in one part","Overflow","Double counting","Rounding errors"], 0, "Alignment gives NaN without a partner."],
  ["m", "What does “lazy” mean for Polars or DuckDB?", ["They calculate only at night","They load data more slowly","They collect the steps, optimise the plan and only then calculate","They store intermediate results on disk"], 2, "So the filter can move into the reading of the file."],
  ["m", "When is staying with pandas the best choice?", ["With 500 GB of data","If the data fit into memory and the evaluation takes seconds","If several programs write at the same time","Never, newer tools are always better"], 1, "A change costs working time and brings nothing here."],
  ["m", "What is the simplest mixture for large Parquet files if you know SQL?", ["Load everything with pandas, then write SQL","Convert the files to CSV","Build a Spark cluster","DuckDB adds up directly on the files, the small result becomes a DataFrame"], 3, "`duckdb.sql(\"…\").df()`."],
  ["m", "Why is pandas slower than plain Python for tables with three rows?", ["Each operation has fixed costs for checks and labels","pandas reads from the disk","Small tables are not stored in memory","Python has special instructions for three rows"], 0, "They are worth it only with many rows."],
  ["m", "For which data is `float32` unsuitable?", ["Temperatures","Kilometres","Amounts of money and ids","Brightness values"], 2, "About seven digits. 16,777,217 can no longer be represented."],
  ["m", "You need the ten highest fares out of ten million. What is the best way?", ["`df.sort_values(\"euro\").tail(10)`","`df.nlargest(10, \"euro\")`","`df.iterrows()` with a list","`df[\"euro\"].max()` ten times"], 1, "It does not have to sort everything."],
  ["m", "`df[\"a\"] + df[\"b\"]` is unexpectedly slow. What do you check?", ["The number of columns","The time zone","Whether the Index has a name","Whether the columns have the dtype object"], 3, "Then Python's addition is called for each cell."],
  ["m", "Where do you best specify small types?", ["When reading, with `dtype=`","After grouping","When printing","Only when saving"], 0, "Then the large table never comes into being."],
  ["m", "A script took an hour, now it takes a minute and runs once a night. What now?", ["Go on until it takes a second","Rewrite it in C","Check that the result is the same, and stop","Add a cache"], 2, "More speed is of no use to anybody here."],
  ["o", `import pandas as pd
a = pd.Series([100, 50], dtype="int8")
print((a + a).tolist(), a.sum(), (a.astype("int16") + a).tolist())`, ["[200, 100] 150 [200, 100]","[-56, 100] 150 [200, 100]","[127, 100] 127 [200, 100]","[-56, 100] -106 [-56, 100]"], 1, "Adding columns stays in int8. The sum of one column is calculated in 64 bits.", {"lib":"pandas 2.2"}],
  ["o", `import pandas as pd
s = pd.Series([1, 200, 3])
print(pd.to_numeric(s, downcast="integer").dtype, pd.to_numeric(s, downcast="unsigned").dtype, pd.to_numeric(s * 1000, downcast="integer").dtype)`, ["int16 uint8 int32","int8 uint8 int16","int64 uint64 int64","int16 uint16 int32"], 0, "200 is too large for int8, but fits into uint8. 200,000 needs int32.", {"lib":"pandas 2.2"}],
  ["o", `import pandas as pd
s = pd.Series(["x", "y"] * 5000)
c = s.astype("category")
print(c.cat.codes.dtype, c.memory_usage(index=False, deep=True) < 11_000, s.memory_usage(index=False))`, ["int64 False 80000","int8 False 10000","object True 80000","int8 True 80000"], 3, "One byte per row and a small table. Without deep: 10,000 pointers of 8 bytes.", {"lib":"pandas 2.2"}],
  ["o", `import io
import pandas as pd
text = "z,e\\n" + "\\n".join(["N,1", "S,2", "N,3", "N,4", "S,5"])
parts = [p.groupby("z")["e"].sum().to_dict() for p in pd.read_csv(io.StringIO(text), chunksize=2)]
print(parts)`, ["[{'N': 1, 'S': 2}, {'N': 3, 'S': 0}, {'S': 5}]","[{'N': 8, 'S': 7}]","[{'N': 1, 'S': 2}, {'N': 7}, {'S': 5}]","[{'N': 1}, {'S': 2}, {'N': 3}, {'N': 4}, {'S': 5}]"], 2, "Three parts with 2, 2 and 1 rows. Missing keys simply do not appear.", {"lib":"pandas 2.2"}],
  ["o", `import pandas as pd
a = pd.Series({"N": 1, "S": 2})
b = pd.Series({"N": 7})
print((a + b).to_dict(), a.add(b, fill_value=0).to_dict())`, ["{'N': 8, 'S': 2} {'N': 8, 'S': 2}","{'N': 8.0, 'S': nan} {'N': 8.0, 'S': 2.0}","{'N': 8.0} {'N': 8.0, 'S': 2.0}","{'N': 8, 'S': nan} {'N': 8, 'S': 0}"], 1, "Without fill_value the zone S would be lost.", {"lib":"pandas 2.2"}],
  ["o", `import pandas as pd
parts = [pd.Series([10, 20, 30]), pd.Series([100])]
print(sum(p.mean() for p in parts) / len(parts), sum(p.sum() for p in parts) / sum(p.count() for p in parts))`, ["60.0 40.0","40.0 40.0","60.0 60.0","40.0 60.0"], 0, "The mean of the means gives the part with one row too much weight.", {"lib":"pandas 2.2"}],
  ["o", `import numpy as np
import pandas as pd
s = pd.Series([16_777_216, 16_777_217])
print(s.nunique(), s.astype("float32").nunique(), s.astype("float64").nunique())`, ["2 2 2","1 1 2","2 1 1","2 1 2"], 3, "In float32 both ids become equal. This is how joins go wrong.", {"lib":"pandas 2.2"}],
  ["o", `import pandas as pd
df = pd.DataFrame({"a": [1, 2], "b": ["x", "y"]})
calls = []
df.apply(lambda s: calls.append(type(s).__name__), axis=1)
n = len(calls)
df.apply(lambda s: calls.append(s.name))
print(n, calls[n:], [type(t).__name__ for t in df.itertuples()][0])`, ["2 ['a', 'b'] tuple","4 ['a', 'b'] Pandas","2 ['a', 'b'] Pandas","1 [0, 1] Pandas"], 2, "With axis=1 once per row, by default once per column. itertuples gives named tuples.", {"lib":"pandas 2.2"}],
  ["o", `import pandas as pd
a = pd.Series([1, 2], dtype=object)
print(a.dtype, (a + a).dtype, pd.to_numeric(a).dtype, a.sum())`, ["int64 int64 int64 3","object object int64 3","object int64 int64 3","object object float64 3.0"], 1, "object stays object, and each addition calls Python. to_numeric repairs it.", {"lib":"pandas 2.2"}],
  ["o", `import io
import pandas as pd
text = "a,b,c\\n1,x,2.5\\n3,y,4.5\\n"
df = pd.read_csv(io.StringIO(text), usecols=["c", "a"], dtype={"a": "int8", "c": "float32"})
print(df.columns.tolist(), df.dtypes.astype(str).tolist())`, ["['a', 'c'] ['int8', 'float32']","['c', 'a'] ['float32', 'int8']","['a', 'b', 'c'] ['int8', 'object', 'float32']","['a', 'c'] ['int64', 'float64']"], 0, "The order of the file counts, not that of usecols.", {"lib":"pandas 2.2"}],
  ["o", `import pandas as pd
c = pd.Series(["a", "b"], dtype="category")
d = pd.Series(["b", "c"], dtype="category")
print(pd.concat([c, d]).dtype, pd.concat([c, c]).dtype)`, ["category category","category object","object object","object category"], 3, "Different categories do not fit together, and the saving is gone. Unify them first with set_categories or union_categoricals.", {"lib":"pandas 2.2"}],
  ["o", `import pandas as pd
df = pd.DataFrame({"z": ["a", "b", "c", "d"], "e": [5, 9, 7, 9]})
print(df.nlargest(2, "e")["z"].tolist(), df.nsmallest(1, "e").index.tolist())`, ["['d', 'b'] [0]","['b', 'd'] [0]","['b', 'c'] [0]","['b', 'd'] [1]"], 1, "With equal values the order of the table counts (keep=\"first\").", {"lib":"pandas 2.2"}],
  ["t", "How do you reduce the memory of a DataFrame, step by step?", "First I measure with memory_usage(deep=True) which columns are large. Then I drop columns nobody needs, best already when reading with usecols. Text columns with few different values become category, others Arrow text. Whole numbers get the smallest type that surely holds all present and future values, and measured values become float32 if seven digits are enough; money and ids do not. The types go into the function that reads the file, so that the large version never exists. Afterwards I check sums and extreme values against the original, because small whole numbers overflow without an error."],
  ["t", "Why is iterrows slow, and which alternatives are there?", "A DataFrame is stored by columns with a type of their own. iterrows has to fetch one value per column for each row, turn them into Python objects and build a new Series with an Index, which takes tens of microseconds; the types are lost as well. The first alternative is an expression on whole columns, including np.where, np.select, map, str and dt methods. If that does not work, zip over the needed columns or itertuples avoid the Series. If the steps depend on each other, I compile a loop with Numba over arrays. apply with axis=1 is not a real alternative, as it also builds a Series per row."],
  ["t", "How do you evaluate a CSV file of 100 GB on a laptop?", "I do not load it. Either I read it in chunks with usecols and dtype, reduce each part to sums and counts per group, and add these up with fill_value=0; means are calculated at the end. Or, more comfortably, I let DuckDB evaluate the file with a GROUP BY and take only the small result into pandas. If I need the file more than once, I first convert it chunk by chunk into Parquet, divided by month, for example. For figures that cannot be combined, such as the median, I use DuckDB or an approximation. I try everything on a small part beforehand."],
  ["t", "What does Parquet do better than CSV?", "Parquet stores the types, so nothing has to be guessed and dates and categories survive. It stores the values by column, which compresses well and lets a reader load only the columns it needs. The data are divided into row groups with the smallest and largest value per column, so groups that cannot match a filter are skipped. Files can also be divided into folders by a key. CSV has the advantage that people and every program can read it, and that lines can be appended easily. So I use CSV for exchange and Parquet for everything that my own programs read again."],
  ["t", "What is the difference between eager and lazy evaluation of tables?", "With eager evaluation each instruction is carried out at once and gives a finished result, as in pandas. This is easy to follow and good for exploring, but the library does not know what comes next and does unnecessary work. With lazy evaluation the instructions first form a plan. An optimiser moves filters and the choice of columns to the source, combines steps, and spreads the work over several cores; only at the end is it calculated. Polars offers both, DuckDB and databases always work this way. The price is that errors appear later and intermediate results have to be requested explicitly."],
  ["t", "When would you replace pandas by another tool, and by which one?", "Not as long as the data fit comfortably into memory and the evaluation takes seconds. First I improve types, expressions and the reading. If the files are large and the heavy part is filtering, joining and grouping, I move just this part to DuckDB, since that is a small change and the rest stays. For a new pipeline with much computing on DataFrames I consider Polars. If several programs write or a common truth is needed, the data belong in a database. Spark I choose only if one machine is really not enough. I measure with our own data before I decide."],
  ["t", "How do you make sure that an optimisation has not changed the result?", "I keep the old version as a reference and compare both on a real part of the data, using assert_frame_equal with a tolerance for decimals, since the order of additions or float32 changes the last digits. I also compare the number of rows, sums per column, the number of missing values and the types, and test edge cases such as an empty table, missing keys and a single group. For small types I check minimum and maximum against the limits. In operation I let both versions run in parallel for a few days if the numbers are important."],
  ["t", "Your colleague wants to calculate a column with `apply` and a function with several `if`. What do you suggest?", "I look at what the conditions depend on. With one or two cases np.where is enough, with several np.select takes a list of masks and values, where the first one that fits wins. For ranges of a number there is pd.cut, for a table of values map or a merge. The masks can have names, so that it is as readable as the function. If the function is really complicated, I calculate it only for the different combinations of input values and join the result. I measure both ways on a sample and compare the results, before anybody rewrites something."],
  ["t", "Which mistakes make the running time grow with the square of the rows?", "Everything that goes through the whole table once per row or per key. Appending with concat or loc in a loop copies all previous rows each time. A mask such as df[df.id == i] in a loop over all ids searches the whole table for each. Two nested loops over rows, for instance to find pairs, belong here too, and a join on a key with many repetitions. With test data nobody notices, and with ten times the data it takes a hundred times as long. The remedy is a single pass: collect in a list, groupby, merge, or an Index with a hash table."],
  ["t", "What must be considered when working with categories over several files?", "When each file is read separately, each gets its own list of categories. If the tables are then put together, pandas gives an object column, and the saving of memory is gone. I therefore define the categories once with CategoricalDtype and pass this type when reading, or unify them with union_categoricals. New values that are not in the list become missing without a message when converting, so I count the holes afterwards. For groupby and pivot_table I set observed=True, so that unused categories do not appear. And in a merge both key columns should have the same categorical type."],
  ["c", "Combine the parts", "Plain Python: write `mean_by_key(parts)`. `parts` is an iterable of lists with `(key, value)`; only one part at a time may be in memory (it may be a generator). The result: a dictionary from key to mean, sorted by key. Values that are `None` do not count, and a key with only `None` gets `None`.", `def mean_by_key(parts):
    rows = [row for part in parts for row in part]
    return {k: sum(v for q, v in rows if q == k) / len(rows) for k, _ in rows}`, `import tracemalloc
assert mean_by_key([[("N", 10), ("S", 7), ("N", 20)], [], [("N", 60), ("A", None)]]) == {"A": None, "N": 30.0, "S": 7.0}
assert list(mean_by_key([[("b", 1)], [("a", 0)]]).items()) == [("a", 0.0), ("b", 1.0)]
assert mean_by_key([]) == {}
tracemalloc.start()
r = mean_by_key([(i % 3, float(i)) for i in range(3000)] for _ in range(60))
peak = tracemalloc.get_traced_memory()[1]
tracemalloc.stop()
assert r == {0: 1498.5, 1: 1499.5, 2: 1500.5}
assert peak < 3_000_000, "do not collect all the parts"`, `def mean_by_key(parts):
    acc = {}
    for part in parts:
        for key, value in part:
            entry = acc.setdefault(key, [0, 0])
            if value is not None:
                entry[0] += value
                entry[1] += 1
    return {k: s / n if n else None for k, (s, n) in sorted(acc.items())}`],
  ["c", "Shrink a table", "Write `shrink(df)`. It returns a new table with the same content: whole numbers get the smallest signed type that fits, text columns (`object`) with at most half as many different values as rows become `category`. Decimals and all other columns stay as they are.", `def shrink(df):
    return df.astype("category")`, `import pandas as pd
df = pd.DataFrame({"zone": ["N", "S", "N", "N"], "id": ["a", "b", "c", "d"], "p": [1, 2, 3, 4], "big": [1, 2, 3, 70_000], "euro": [1.5, 2.5, 3.5, 4.5]})
r = shrink(df)
assert r.dtypes.astype(str).to_dict() == {"zone": "category", "id": "object", "p": "int8", "big": "int32", "euro": "float64"}, r.dtypes
assert r["zone"].tolist() == df["zone"].tolist() and r["big"].tolist() == df["big"].tolist()
assert str(df["p"].dtype) == "int64" and str(df["zone"].dtype) == "object", "leave the original alone"`, `import pandas as pd

def shrink(df):
    new = {}
    for name, s in df.items():
        if pd.api.types.is_integer_dtype(s):
            s = pd.to_numeric(s, downcast="integer")
        elif s.dtype == object and s.nunique() <= len(s) / 2:
            s = s.astype("category")
        new[name] = s
    return pd.DataFrame(new, index=df.index)`, {"lib":"pandas 2.2"}],
  ["c", "Without a loop", "`fare_loop` calculates a fare per ride: 3 euros basic fare, the first 5 km at 2 euros, each further km at 1.5; at night (`hour` from 22 or before 6) 20 % more; rounded to 2 places. Write `fare(df)` with the same result as a Series, but without a loop, `apply` or `iterrows`. It must manage 200,000 rides in less than half a second.", `def fare(df):
    out = []
    for _, r in df.iterrows():
        f = 3 + 2 * min(r["km"], 5) + 1.5 * max(r["km"] - 5, 0)
        out.append(round(f * (1.2 if r["hour"] >= 22 or r["hour"] < 6 else 1), 2))
    return out`, `import time
import numpy as np
import pandas as pd
df = pd.DataFrame({"km": [2.0, 5.0, 10.0, 2.0, 2.0, 2.0], "hour": [12, 6, 21, 22, 5, 0]}, index=list("abcdef"))
r = fare(df)
assert r.round(2).tolist() == [7.0, 13.0, 20.5, 8.4, 8.4, 8.4], r.tolist()
assert r.index.tolist() == list("abcdef")
big = pd.DataFrame({"km": np.linspace(0, 30, 200_000), "hour": np.arange(200_000) % 24})
a = time.perf_counter()
fare(big)
assert time.perf_counter() - a < 0.5, "work with whole columns"
assert df.columns.tolist() == ["km", "hour"]`, `import numpy as np

def fare(df):
    km, hour = df["km"], df["hour"]
    day = 3 + 2 * km.clip(upper=5) + 1.5 * (km - 5).clip(lower=0)
    night = (hour >= 22) | (hour < 6)
    return (day * np.where(night, 1.2, 1.0)).round(2)`, {"lib":"pandas 2.2"}],
],
/* == end pandas-performance == */
};
