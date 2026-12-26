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
};
