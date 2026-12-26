export default {
/* == numpy-indexing == */
'numpy-indexing': [
  ["m", "`a` has the shape (5, 4). Which shape has `a[2:3]`?", ["(4,)","(1, 4)","(5, 1)","(2, 4)"], 1, "A slice keeps the dimension, even with only one row."],
  ["m", "Why does `a[a > 2 and a < 8]` fail?", ["`and` asks the array for one single truth value","Arrays cannot be compared with numbers","The comparison has to be written as `2 < a < 8`","Masks work only with one dimension"], 0, "Use `&` with brackets. The chained form fails for the same reason."],
  ["m", "Which condition is correct?", ["`a > 2 & a < 8`","`a > 2 && a < 8`","`not (a <= 2) and (a < 8)`","`(a > 2) & (a < 8)`"], 3, "`&` binds more strongly than `<`, so the brackets are needed."],
  ["m", "What shape has `a[mask]` if `a` and `mask` are both (3, 4) and 5 values are True?", ["(3, 4)","(3, 5)","(5,)","(1, 5)"], 2, "The hits form no rectangle, so the result is flat."],
  ["m", "`mask.sum()` of a boolean array gives …", ["a TypeError","the number of True","True if all are True","the position of the first True"], 1, "True counts as 1. `mean()` gives the share."],
  ["m", "`a[a > 60][:] = 0` changes nothing in `a`. Why?", ["`a[a > 60]` is a copy, and the zeros are written into it","`[:]` selects nothing","Masks are read-only","0 is not a valid value"], 0, "Only the last pair of brackets writes. `a[a > 60] = 0` is right."],
  ["m", "`a[[0, 2], [1, 3]]` on a two-dimensional array gives …", ["a 2 × 2 table","the rows 0 and 2","an IndexError","the two elements (0, 1) and (2, 3)"], 3, "Lists of positions are paired. For the crossing there is `np.ix_`."],
  ["m", "What does `np.ix_([0, 2], [1, 3])` do?", ["It sorts the two lists","It forms all pairs with the same place","It prepares the lists so that they select a grid","It removes the rows 0 and 2"], 2, "It makes a column and a row out of them, and broadcasting crosses them."],
  ["m", "`n[[1, 1, 1]] += 1` on an array of zeros. What is `n[1]` afterwards?", ["3","1","0","2"], 1, "Read once, add, write back the same value three times."],
  ["m", "Which function counts how often each number from 0 to n−1 occurs?", ["`np.bincount(x, minlength=n)`","`np.where(x)`","`np.argsort(x)`","`np.cumsum(x)`"], 0, "With `weights=` it adds up amounts per number."],
  ["m", "What does `np.argsort(a)` return?", ["The sorted values","The rank of each element","True where the array is sorted","The positions that would sort the array"], 3, "`b[np.argsort(a)]` brings another array into the same order."],
  ["m", "How do you find missing values in a decimal array?", ["`a == np.nan`","`a is np.nan`","`np.isnan(a)`","`a == None`"], 2, "nan is not equal to itself, so `==` finds nothing."],
  ["m", "What does `a[:, None]` do with an array of the shape (3,)?", ["It deletes the array","It gives a view of the shape (3, 1)","It gives a copy filled with None","It raises an IndexError"], 1, "None is the same as `np.newaxis`: a new dimension of length 1."],
  ["m", "Which selection gives a view?", ["`a[1:, ::2]`","`a[[1, 2]]`","`a[a > 0]`","`a[np.array([0, 1])]`"], 0, "Slices have a start and regular steps."],
  ["m", "You write `whole[1] = 2.9` into an `int64` array. What is stored?", ["2.9","3","an error is raised","2"], 3, "The array keeps its type and cuts off the decimals."],
  ["m", "`a.argmax()` of a (3, 4) array returns 6. Which element is it?", ["Row 0, column 6","Row 6","Row 1, column 2","Row 2, column 1"], 2, "The flat position 6 = 1 · 4 + 2. `np.unravel_index(6, (3, 4))` calculates it."],
  ["m", "`mask.argmax()` returns 0. What do you know?", ["The first element is True","Either the first element is True or there is no True at all","All the elements are False","The mask is empty"], 1, "So ask `mask.any()` before."],
  ["m", "What does `np.where(a < 0, 0, a)` do?", ["It returns a new array with 0 in place of the negative values","It changes `a` directly","It returns the positions of the negative values","It removes the negative values"], 0, "With one argument, `np.where(cond)` returns positions instead."],
  ["m", "`film` has the shape (100, 480, 640, 3). What is `film[..., 0]`?", ["The first picture","The first row of each picture","An error, because dimensions are missing","The first colour channel of all the pictures, shape (100, 480, 640)"], 3, "`...` stands for as many colons as are needed."],
  ["m", "What is `a[a > 1000].max()` if nothing is above 1000?", ["0","nan","A ValueError","None"], 2, "The maximum of nothing does not exist. `max(initial=0)` gives a start value."],
  ["o", `import numpy as np
a = np.arange(12).reshape(3, 4)
print(a[1].shape, a[1:2].shape, a[:, [1]].shape, a[None].shape)`, ["(4,) (4,) (3,) (3, 4)","(4,) (1, 4) (3, 1) (1, 3, 4)","(1, 4) (1, 4) (3, 1) (3, 4, 1)","(4,) (1, 4) (3,) (1, 3, 4)"], 1, "A number removes the dimension, a slice or a list keeps it, None adds one in front.", {"lib":"numpy 2.1"}],
  ["o", `import numpy as np
a = np.array([5, 1, 8, 3])
m = a > 2
print(m.sum(), a[m].tolist(), a[~m].tolist())`, ["3 [5, 8, 3] [1]","16 [5, 8, 3] [1]","3 [3, 5, 8] [1]","3 [0, 2, 3] [1]"], 0, "sum counts the True. The order of the elements stays.", {"lib":"numpy 2.1"}],
  ["o", `import numpy as np
a = np.array([[1, 2], [3, 4]])
a[0][1] = 20
a[[1]][0] = 0
print(a.tolist())`, ["[[1, 2], [3, 4]]","[[1, 20], [0, 0]]","[[1, 2], [0, 0]]","[[1, 20], [3, 4]]"], 3, "`a[0]` is a view, so the first chain writes through. `a[[1]]` is a copy, so the second one is lost.", {"lib":"numpy 2.1"}],
  ["o", `import numpy as np
a = np.arange(9).reshape(3, 3)
print(a[[0, 1, 2], [0, 1, 2]].tolist(), a[np.ix_([0, 2], [0, 2])].tolist())`, ["[[0, 1, 2], [3, 4, 5], [6, 7, 8]] [[0, 2], [6, 8]]","[0, 4, 8] [0, 8]","[0, 4, 8] [[0, 2], [6, 8]]","[0, 1, 2] [[0, 2], [6, 8]]"], 2, "Two lists give pairs, here the diagonal. np.ix_ gives the four corners.", {"lib":"numpy 2.1"}],
  ["o", `import numpy as np
n = np.zeros(4, dtype=int)
i = [3, 1, 3, 3]
n[i] += 1
print(n.tolist(), np.bincount(i).tolist())`, ["[0, 1, 0, 3] [0, 1, 0, 3]","[0, 1, 0, 1] [0, 1, 0, 3]","[0, 1, 0, 1] [1, 3]","[0, 1, 0, 3] [1, 3]"], 1, "`+=` reads once and writes the same 1 three times to place 3.", {"lib":"numpy 2.1"}],
  ["o", `import numpy as np
names = np.array(["Ada", "Ben", "Cleo"])
age = np.array([41, 19, 30])
print(names[np.argsort(age)].tolist(), names[age > 25].tolist())`, ["['Ben', 'Cleo', 'Ada'] ['Ada', 'Cleo']","['Ada', 'Cleo', 'Ben'] ['Ada', 'Cleo']","['Ben', 'Cleo', 'Ada'] ['Cleo', 'Ada']","['Ada', 'Ben', 'Cleo'] ['Ada', 'Cleo']"], 0, "argsort: from young to old. The mask keeps the original order.", {"lib":"numpy 2.1"}],
  ["o", `import numpy as np
a = np.array([1.0, np.nan, 3.0])
print((a == a).tolist(), (a > 0).sum(), np.nanmax(a), a.max())`, ["[True, True, True] 3 3.0 3.0","[True, False, True] 2 3.0 3.0","[True, True, True] 2 3.0 nan","[True, False, True] 2 3.0 nan"], 3, "nan is not equal to itself, every comparison with it is False, and max passes it on.", {"lib":"numpy 2.1"}],
  ["o", `import numpy as np
a = np.array([[3, 9, 2], [7, 1, 9]])
print(a.argmax(), a.argmax(axis=0).tolist(), a.argmax(axis=1).tolist())`, ["5 [1, 0, 1] [1, 2]","1 [1, 2] [1, 0, 1]","1 [1, 0, 1] [1, 2]","(0, 1) [1, 0, 1] [1, 2]"], 2, "Without an axis: a place in the flat array, and the first 9 wins. axis=0 looks down the columns.", {"lib":"numpy 2.1"}],
  ["o", `import numpy as np
a = np.array([1, 0, 1])
v = np.array([10, 20, 30])
print(v[a].tolist(), v[a.astype(bool)].tolist())`, ["[10, 30] [10, 30]","[20, 10, 20] [10, 30]","[10, 30] [20, 10, 20]","[20, 10, 20] [20, 10, 20]"], 1, "Whole numbers are positions, booleans are a mask. 0 and 1 are therefore not a mask.", {"lib":"numpy 2.1"}],
  ["o", `import numpy as np
a = np.arange(6)
b = a[::2]
c = a[[0, 2, 4]]
a[:] = -1
print(b.tolist(), c.tolist())`, ["[-1, -1, -1] [0, 2, 4]","[0, 2, 4] [0, 2, 4]","[-1, -1, -1] [-1, -1, -1]","[0, 2, 4] [-1, -1, -1]"], 0, "The slice looks at the bytes of a, the list has made its own copy.", {"lib":"numpy 2.1"}],
  ["o", `import numpy as np
a = np.array([4, -1, 7, -3])
b = np.where(a < 0, 0, a)
a[a < 0] = 100
print(b.tolist(), a.tolist(), np.flatnonzero(b).tolist())`, ["[0, 0, 0, 0] [4, 100, 7, 100] [0, 2]","[4, 0, 7, 0] [4, -1, 7, -3] [1, 3]","[4, 100, 7, 100] [4, 100, 7, 100] [0, 1, 2, 3]","[4, 0, 7, 0] [4, 100, 7, 100] [0, 2]"], 3, "where creates a new array, the assignment with a mask changes a. flatnonzero gives the places that are not 0.", {"lib":"numpy 2.1"}],
  ["o", `import numpy as np
grid = np.zeros((2, 3), dtype=int)
grid[:, 1] = [5, 6]
grid[1] = 9
grid[0, [0, 2]] = [7, 8]
print(grid.tolist())`, ["[[7, 5, 8], [9, 6, 9]]","[[7, 8, 0], [9, 9, 9]]","[[7, 5, 8], [9, 9, 9]]","[[7, 5, 8], [0, 9, 0]]"], 2, "First the middle column, then row 1 completely, then two places of row 0.", {"lib":"numpy 2.1"}],
  ["t", "What are the three kinds of indexing in NumPy, and how do they differ?", "Basic indexing uses numbers and slices, describes a regular block and gives a view, so writing into it changes the original. Boolean indexing uses a mask of the same shape, picks all elements where it is True and gives a flat copy; with one truth value per row it picks whole rows. Integer or fancy indexing uses lists of positions, allows any order and repetitions, and returns a copy in the shape of the index. On the left side of an assignment all three write into the original, as long as only one pair of brackets is used."],
  ["t", "Why does an assignment such as `a[mask][0] = 5` have no effect?", "Python evaluates it in two steps. a[mask] is a call of __getitem__, and since the hits of a mask lie irregularly, NumPy returns a copy. Then [0] = 5 calls __setitem__ on this copy, which nobody keeps. The original never learns of it, and there is no warning. With a slice in the first step it would work by chance, because slices are views. The right way is a single access, for example a[np.flatnonzero(mask)[0]] = 5 or a[mask, column] = 5 for tables."],
  ["t", "Explain the error “The truth value of an array with more than one element is ambiguous”.", "Somewhere Python needs a single yes or no, and gets an array. This happens with if a > 0, with and, or and not, with chained comparisons such as 0 < a < 5, and with x in a list of arrays. NumPy refuses to guess whether any or all is meant. For conditions per element I use &, | and ~ with brackets around each comparison. For a decision about the whole array I write (a > 0).any() or (a > 0).all() explicitly, depending on what I mean."],
  ["t", "How do you add up sales per shop if you have an array of shop numbers and an array of amounts?", "With np.bincount(shops, weights=amounts, minlength=number_of_shops). The obvious totals[shops] += amounts is wrong, because it reads all the values first, adds, and writes back, so that for shops occurring several times only the last amount counts. np.add.at(totals, shops, amounts) is right too and works for other functions such as maximum. minlength makes sure that shops without sales at the end get a zero. If the shops are names, I first turn them into numbers with np.unique(names, return_inverse=True), or use pandas groupby."],
  ["t", "What does it mean that a single index removes a dimension, and why does it lead to errors?", "a[:, 0] of a table with the shape (n, m) has the shape (n,), a flat row of numbers, whereas a[:, :1] keeps the shape (n, 1). In the next calculation this decides: subtracting (n,) from (n, m) compares the last dimensions n and m and fails or, if n equals m by chance, calculates the wrong thing without an error. Machine learning libraries demand a table even for one feature. So I keep the dimension with a slice, or put it back with [:, None], and I use keepdims=True in reductions."],
  ["t", "How do you sort a table by one column, or several arrays in the same way?", "With argsort. order = np.argsort(table[:, 2]) gives the positions of the rows in the wanted order, and table[order] applies them to whole rows; other arrays of the same length can be ordered with the same positions. np.sort(table, axis=0) would sort every column on its own and so tear the rows apart, a typical mistake. For several keys there is np.lexsort, where the last key is the most important. If equal elements must keep their order, I pass stable=True. For the largest k of many elements argpartition is quicker."],
  ["t", "What is the difference between `a[[0, 2], [1, 3]]` and `a[0:3:2, 1:4:2]`?", "The first is integer indexing with two lists. They are combined element by element, so it returns the two values at (0, 1) and (2, 3) as a new array of the shape (2,). The second uses slices. Each dimension is selected on its own, so the result is the block of the rows 0 and 2 and the columns 1 and 3 with the shape (2, 2), and it is a view. If I want this block with arbitrary lists, I write a[np.ix_([0, 2], [1, 3])], which gives a copy."],
  ["t", "Which problems does nan cause when selecting and calculating?", "nan is not equal to anything, not even to itself, so a == np.nan finds nothing; np.isnan is needed. All comparisons with nan are False, so such values disappear silently from a selection like a > 0, but also from its opposite a <= 0. In reductions nan is contagious: sum, mean and max become nan. The functions nansum, nanmean and nanmax leave them out, but then I should say how many were missing. Whole number arrays cannot contain nan, so data with gaps becomes float, or I use a separate mask."],
  ["t", "You need to count elements that fulfil a condition in a very large array. How do you do it, and what do you avoid?", "I build the mask and count it: np.count_nonzero(a > limit) or (a > limit).sum(). I avoid len(a[a > limit]), because it copies all the hits into a new array only to measure its length. The mask itself needs one byte per element, so for 10 million numbers 10 MB instead of 80. If even that is too much, I go through the array in blocks and add up the counts. The share of the hits is simply the mean of the mask."],
  ["t", "How would you use an index as a lookup table?", "If categories are stored as small whole numbers, for example 0, 1 and 2 for free, sold and reserved, I create an array with the three words and write words[codes]. The result has the shape of codes, whatever that is, and contains the word for each place. It runs in compiled code without a loop or a dictionary. The same works for colours of pixels, a palette, or for prices per category. The way back is np.unique with return_inverse=True, which returns the distinct values and the code for each element."],
  ["c", "Clean the measurements", "Write `clean(values, low, high)`. `values` is a one-dimensional array of decimals. Return a new array without `nan` and without values outside `low` to `high` (both ends are allowed). The order stays, and the input must not change.", `import numpy as np

def clean(values, low, high):
    return values[values != np.nan]`, `import numpy as np
a = np.array([20.5, np.nan, -999.0, 21.0, 40.0, 40.1])
b = clean(a, -20, 40)
assert b.tolist() == [20.5, 21.0, 40.0], b
assert len(a) == 6 and np.isnan(a[1]), "the input must stay as it is"
assert clean(np.array([np.nan]), 0, 1).shape == (0,)
assert clean(np.array([0.0, 1.0]), 0, 1).tolist() == [0.0, 1.0]`, `import numpy as np

def clean(values, low, high):
    return values[(values >= low) & (values <= high)]`, {"lib":"numpy 2.1"}],
  ["c", "Sales per row", "Write `income(tickets, prices, rows)`. `tickets` is an array of shape (n, 2) with row and seat of each ticket sold, `prices` the price table, `rows` the number of rows. Return an array with the income per row (length `rows`, 0 if nothing was sold). No Python loop.", `import numpy as np

def income(tickets, prices, rows):
    total = np.zeros(rows)
    total[tickets[:, 0]] += prices[tickets[:, 0], tickets[:, 1]]
    return total`, `import numpy as np
p = np.array([[90, 95, 95, 90], [60, 65, 65, 60], [30, 35, 35, 30]])
t = np.array([[0, 0], [0, 1], [2, 3], [0, 0]])
r = income(t, p, 3)
assert r.shape == (3,), r.shape
assert r.tolist() == [275, 0, 30], f"three tickets in row 0 are 90 + 95 + 90, got {r}"
assert income(np.array([[0, 0]]), p, 3).tolist() == [90, 0, 0], "length 3 even without sales at the back"`, `import numpy as np

def income(tickets, prices, rows):
    row, seat = tickets.T
    return np.bincount(row, weights=prices[row, seat], minlength=rows)`, {"lib":"numpy 2.1"}],
  ["c", "The best of each group", "Plain Python, without NumPy: write `take_pairs(table, rows, cols)`, which works like `a[rows, cols]` (pairs, `ValueError` for different lengths), and `take_grid(table, rows, cols)`, which works like `a[np.ix_(rows, cols)]`. `table` is a list of lists.", `def take_pairs(table, rows, cols):
    return [[table[i][j] for j in cols] for i in rows]

def take_grid(table, rows, cols):
    return [table[i][j] for i, j in zip(rows, cols)]`, `t = [[90, 95, 95, 90], [60, 65, 65, 60], [30, 35, 35, 30]]
assert take_pairs(t, [0, 2], [1, 3]) == [95, 30]
assert take_pairs(t, [0, 0], [0, 0]) == [90, 90], "repetitions are allowed"
assert take_grid(t, [0, 2], [1, 3]) == [[95, 90], [35, 30]]
assert take_grid(t, [1], [0, 1, 2]) == [[60, 65, 65]]
assert take_pairs(t, [-1], [-1]) == [30]
try:
    take_pairs(t, [0, 1], [0])
except ValueError:
    pass
else:
    raise AssertionError("different lengths should raise ValueError")`, `def take_pairs(table, rows, cols):
    return [table[i][j] for i, j in zip(rows, cols, strict=True)]

def take_grid(table, rows, cols):
    return [[table[i][j] for j in cols] for i in rows]`],
],
/* == end numpy-indexing == */
/* == broadcasting == */
'broadcasting': [
  ["m", "How are two shapes compared?", ["From the left, equal lengths only","From the right, each pair equal or one of them 1","By their number of elements","By their number of dimensions"], 1, "Missing dimensions count as 1 on the left."],
  ["m", "Which shape has the result of (6, 1) and (1, 5)?", ["(6, 1)","(1, 5)","an error","(6, 5)"], 3, "Both are stretched: each with each."],
  ["m", "Which pair does NOT fit?", ["(3, 4) and (3,)","(3, 4) and (4,)","(3, 4) and (3, 1)","(3, 4) and (1,)"], 0, "Aligned at the right, 4 meets 3."],
  ["m", "`table` is (10, 3). What does `table - table.mean(axis=0)` do?", ["It subtracts from each row the mean of the row","It raises a ValueError","It subtracts from each number the mean of its column","It subtracts the mean of the whole table"], 2, "axis=0 lets the rows disappear; three column means remain and fit at the right."],
  ["m", "How do you turn a flat array `v` of length 5 into a column?", ["`v.T`","`v[:, None]`","`v[None, :]`","`v.flatten()`"], 1, "`T` of a flat array changes nothing. `v[None, :]` is a row, (1, 5)."],
  ["m", "What does `keepdims=True` do in a reduction?", ["It keeps the original array in memory","It adds up over all the dimensions","It prevents a copy","The reduced dimension stays with length 1"], 3, "So the result can be combined with the original again."],
  ["m", "How does NumPy stretch an array internally?", ["With a stride of 0, without copying","By calling `np.tile`","By a Python loop","By sorting the smaller array"], 0, "The same bytes are read again for each step in this dimension."],
  ["m", "Why is the array from `np.broadcast_to` read-only?", ["Because it is stored in a file","Because it contains whole numbers","Because one write would change many elements at once","Because it is empty"], 2, "All the repeated elements lie at the same address."],
  ["m", "`y` has the shape (50,), `p` the shape (50, 1). Which shape has `y - p`?", ["(50,)","(50, 1)","an error","(50, 50)"], 3, "A typical trap when model and data have different shapes."],
  ["m", "Why is a (4, 4) table a bad test for code that needs `keepdims`?", ["It is too small","A forgotten `keepdims` gives no error but wrong numbers","Square tables cannot be stretched","The mean of a square table is always 0"], 1, "4 fits 4, so the row means are applied to the columns."],
  ["m", "How do you get all differences between `a` (n,) and `b` (m,) as an (n, m) table?", ["`a[:, None] - b`","`a - b`","`a - b[:, None]`","`np.diff(a, b)`"], 0, "The third one gives (m, n), the table turned."],
  ["m", "`points` is (1000, 2). How large is `points[:, None] - points`?", ["(1000, 2)","(1000, 1000)","(1000, 1000, 2)","(2, 1000, 1000)"], 2, "(1000, 1, 2) with (1, 1000, 2): 2 million numbers."],
  ["m", "How much memory does an intermediate result of shape (10000, 10000, 3) in float64 need?", ["300 MB","24 MB","800 MB","2.4 GB"], 3, "300 million elements · 8 bytes."],
  ["m", "`row` is (4,), `table` is (3, 4). What does `row += table` do?", ["It adds up all the rows","It raises a ValueError","`row` becomes a table","It adds only the first row"], 1, "The left side cannot grow. `row + table` would create a new array."],
  ["m", "What is the shape of a single Python number in broadcasting?", ["(), so it fits everything","(1, 1)","(0,)","It has none and must be converted"], 0, "All its dimensions are filled up with 1."],
  ["m", "A picture is (480, 640, 3), `factor` is (3,). What does `picture * factor` do?", ["It fails, because 640 is not 3","It scales the first three rows","It multiplies each colour channel by its own factor","It gives (3, 480, 640)"], 2, "The flat array meets the last dimension, the colours."],
  ["m", "A batch is (32, 3, 224, 224) with the colours in dimension 1. Which shape does an array with one factor per colour need?", ["(3,)","(32, 3)","(1, 3)","(3, 1, 1)"], 3, "Aligned at the right: 224 with 1, 224 with 1, 3 with 3."],
  ["m", "What does `np.broadcast_shapes((2, 1), (3,))` return?", ["An error","(2, 3)","(3, 2)","(2, 1)"], 1, "It checks shapes without any data."],
  ["m", "Why is `a + np.tile(b, (1000, 1))` worse than `a + b`?", ["It writes a large copy into memory first","It gives another result","`tile` sorts the rows","It works only with whole numbers"], 0, "Broadcasting reads the row again and again without copying."],
  ["m", "How do you add an array `w` of shape (n,) as weights to the rows of `x` with shape (n, m)?", ["`x * w`","`x * w.T`","`x * w[:, None]`","`x * w[None]`"], 2, "One value per row has to stand upright: (n, 1)."],
  ["o", `import numpy as np
a = np.array([[1, 2, 3], [4, 5, 6]])
print((a * np.array([1, 10, 100])).tolist(), (a * np.array([[1], [10]])).tolist())`, ["[[1, 20, 300], [4, 50, 600]] [[1, 2, 3], [40, 50, 60]]","[[1, 2, 3], [40, 50, 60]] [[1, 20, 300], [4, 50, 600]]","[[1, 20, 300], [4, 50, 600]] [[1, 20, 3], [4, 50, 6]]","[[1, 20, 300], [40, 500, 6000]] [[1, 2, 3], [40, 50, 60]]"], 0, "The flat array counts per column, the upright one per row.", {"lib":"numpy 2.1"}],
  ["o", `import numpy as np
print(np.broadcast_shapes((5, 1, 4), (3, 1)), (np.ones((2, 1)) + np.ones(3)).shape)`, ["(5, 3, 1) (2, 3)","(5, 1, 4) (2, 1)","(5, 3, 4) (2, 3)","(5, 3, 4) (3, 2)"], 2, "From the right: 4 and 1 → 4, 1 and 3 → 3, 5 and nothing → 5.", {"lib":"numpy 2.1"}],
  ["o", `import numpy as np
x = np.array([[1.0, 3.0], [10.0, 30.0]])
print((x - x.mean(axis=1)).tolist())`, ["[[-1.0, 1.0], [-10.0, 10.0]]","[[-1.0, -17.0], [8.0, 10.0]]","ValueError","[[-4.5, -13.5], [4.5, 13.5]]"], 1, "The row means 2 and 20 hit the columns: 1−2, 3−20, 10−2, 30−20. With keepdims the first answer would come out.", {"lib":"numpy 2.1"}],
  ["o", `import numpy as np
y = np.array([0.0, 2.0])
p = np.array([[0.0], [2.0]])
print((y - p).tolist(), ((y - p) ** 2).mean())`, ["[0.0, 0.0] 0.0","[[0.0], [0.0]] 0.0","[[0.0, 2.0], [2.0, 0.0]] 2.0","[[0.0, 2.0], [-2.0, 0.0]] 2.0"], 3, "Everything with everything. The prediction is perfect, and the error is 2.0.", {"lib":"numpy 2.1"}],
  ["o", `import numpy as np
v = np.array([1, 2, 3])
print(v.T.shape, v[:, None].shape, v[None].shape, (v[:, None] * v).trace())`, ["(3,) (3, 1) (1, 3) 14","(3, 1) (3, 1) (1, 3) 14","(3,) (1, 3) (3, 1) 14","(3,) (3, 1) (1, 3) 6"], 0, "T of a flat array does nothing. The diagonal of the table of products is 1 + 4 + 9.", {"lib":"numpy 2.1"}],
  ["o", `import numpy as np
a = np.zeros((2, 3), dtype=int)
a += np.array([1, 2, 3])
a[:] += np.array([[10], [20]])
print(a.tolist())`, ["[[1, 2, 3], [21, 22, 23]]","ValueError","[[11, 12, 13], [21, 22, 23]]","[[11, 22, 33], [11, 22, 33]]"], 2, "First per column, then per row, both in place.", {"lib":"numpy 2.1"}],
  ["o", `import numpy as np
row = np.arange(3)
wide = np.broadcast_to(row, (2, 3))
row[0] = 7
print(wide.tolist(), wide.flags.writeable)`, ["[[0, 1, 2], [0, 1, 2]] False","[[7, 1, 2], [7, 1, 2]] False","[[7, 1, 2], [0, 1, 2]] True","[[7, 1, 2], [7, 1, 2]] True"], 1, "Both rows are the same bytes. A change of the original is seen in both.", {"lib":"numpy 2.1"}],
  ["o", `import numpy as np
x, y = np.array([1, 5, 9]), np.array([5, 9, 13, 1])
print((x[:, None] == y).any(axis=1).tolist(), (x[:, None] == y).any(axis=0).tolist())`, ["[True, True, True] [True, True, False, True]","[True, True, False, True] [True, True, True]","[False, False, False] [False, False, False, False]","[True, True, True] [True, True, True, True]"], 0, "axis=1: does this x occur in y? axis=0: does this y occur in x? 13 does not.", {"lib":"numpy 2.1"}],
  ["o", `import numpy as np
t = np.arange(6).reshape(2, 3)
for v in (np.ones(2), np.ones(3), np.ones((2, 1)), np.ones((3, 1))):
    try: print((t + v).shape, end=" ")
    except ValueError: print("error", end=" ")`, ["(2, 3) (2, 3) (2, 3) (2, 3)","(2, 3) error (2, 3) error","error (2, 3) error (2, 3)","error (2, 3) (2, 3) error"], 3, "(2,) meets 3 at the right, and (3, 1) meets the 2 with a 3.", {"lib":"numpy 2.1"}],
  ["o", `import numpy as np
s = np.array([[2, 2], [1, 3]])
print((s / s.sum(axis=1, keepdims=True)).tolist(), s.sum(axis=1).shape)`, ["[[0.5, 0.5], [0.25, 0.75]] (2, 1)","[[0.66, 0.4], [0.33, 0.6]] (2,)","[[0.5, 0.5], [0.25, 0.75]] (2,)","[[0.25, 0.25], [0.125, 0.375]] (2,)"], 2, "Each row divided by its sum 4. Without keepdims the shape is (2,).", {"lib":"numpy 2.1"}],
  ["o", `import numpy as np
p = np.array([[0, 0], [3, 4]])
d = p[:, None] - p
print(d.shape, np.sqrt((d ** 2).sum(axis=-1)).tolist())`, ["(2, 2) [[0.0, 5.0], [5.0, 0.0]]","(2, 2, 2) [[0.0, 5.0], [5.0, 0.0]]","(2, 1, 2) [[0.0], [5.0]]","(2, 2, 2) [[0.0, 7.0], [7.0, 0.0]]"], 1, "Point, point, coordinate. The last dimension is added up.", {"lib":"numpy 2.1"}],
  ["o", `import numpy as np
print((np.ones((0, 3)) + np.ones(3)).shape, (np.ones((4, 1)) * np.ones((1, 0))).shape)`, ["(0, 3) (4, 0)","ValueError","(1, 3) (4, 1)","(0, 3) (4, 1)"], 0, "Zero is a length like any other: 0 with 1 gives 0. So empty tables need no special case.", {"lib":"numpy 2.1"}],
  ["t", "Explain the broadcasting rule with an example.", "The two shapes are aligned at the right, and the shorter one is filled up with ones on the left. Then each pair of lengths must be equal, or one of them must be 1; a 1 is stretched to the other length. The result has the larger length in each place. For example a table (3, 4) and a row (4,): the row becomes (1, 4) and is used for all three rows. With (3,) it fails, because 4 meets 3; I would have to write v[:, None] to get (3, 1). Nothing is copied, the stretched dimension has a stride of 0."],
  ["t", "How do you normalise each row of a matrix so that its sum is 1?", "x / x.sum(axis=1, keepdims=True). The sum over axis 1 gives one value per row, and keepdims keeps the shape (n, 1), so that it is stretched over the columns. Without keepdims the shape would be (n,), which fits the columns instead: for n different from m that raises an error, for a square matrix it silently gives wrong numbers. I would also think of rows whose sum is 0, since the division gives nan or inf there, for example with np.where or the where argument of np.divide. A test checks that all sums are 1."],
  ["t", "Which broadcasting errors give no error message, and how do you protect yourself?", "Two are typical. In a square table row values without keepdims are applied to the columns, because the lengths are equal by chance. And (n,) combined with (n, 1) gives an (n, n) table, for example when true values and predictions of a model have different shapes; the mean of it looks like a plausible loss. I protect myself with assertions of the shapes at the start of a function, with tests in which all lengths differ, with keepdims as a habit, and by checking properties of the result, for example that the row means are zero after centring."],
  ["t", "How do you calculate all distances between two sets of points without a loop, and what are the limits?", "With a of shape (n, d) and b of shape (m, d) I write diff = a[:, None] - b, which has the shape (n, m, d), and take the root of the sum of the squares over the last axis. The limit is the memory: for 5,000 by 5,000 points with three coordinates the difference takes 600 MB. Then I use the formula |a|² + |b|² − 2ab with a matrix product, limit tiny negative values to zero, or go through a in blocks. If only the nearest neighbours are needed, a tree such as cKDTree from SciPy is better."],
  ["t", "What does it cost to broadcast, and what does it not cost?", "The stretching itself costs neither memory nor copying: NumPy sets the stride of the stretched dimension to zero and reads the same bytes repeatedly. So a + row is faster than a + np.tile(row, …), which writes a full copy first. But the result and every intermediate result exist completely. Combining two arrays of 10,000 elements each with each gives 100 million elements, that is 800 MB in float64. So I multiply the lengths of the result before running it, and choose blocks, float32 or another formula if it is too much."],
  ["t", "What is the difference between `v`, `v[:, None]` and `v[None, :]` for a flat array?", "v has the shape (n,) and is neither a row nor a column; in broadcasting it behaves like a row, because missing dimensions are added on the left. v[:, None] is a view with the shape (n, 1), a column, and gives one value per row of a table. v[None, :] is (1, n), an explicit row. v.T does not help, since transposing a single dimension changes nothing. With the column and the row together, v[:, None] * v gives the table of all products. All of them share the memory of v."],
  ["t", "Why does `row += table` fail although `row + table` works?", "row + table creates a new array, whose shape is the broadcast shape of both, so (3, 4). row += table shall store the result in row, and an existing array cannot change its shape by that; NumPy reports a non-broadcastable output operand. Only the right side may be stretched to the shape of the left. The same holds for the dtype: an int64 array += 0.5 raises an error, because the decimals would not fit in. In-place operations save memory for large arrays, but everybody who holds a view sees the change."],
  ["t", "How do you plan an expression with three or more dimensions?", "I start from the result: which shape do I need in between, for example (customer, stall, coordinate)? Then I bring each input into this order and insert a dimension of length 1 with None where it has nothing to contribute. Customers become (5, 1, 2), stalls (1, 3, 2) or simply (3, 2). Afterwards I reduce over the axis that shall disappear, preferably with a negative number such as axis=-1. I write the shapes as comments next to each line, and I try it with small lengths that all differ, so that mistakes show as errors."],
  ["t", "What is standardising a table, and how is it written?", "From each column its mean is subtracted, and the result is divided by its standard deviation, so that all features have the mean 0 and the spread 1 and can be compared. In NumPy: (x - x.mean(axis=0)) / x.std(axis=0). Both reductions let the rows disappear and give one value per column, which fits the last dimension without any help. For columns with the same value everywhere the deviation is 0, and there I replace it by 1. In machine learning mean and deviation come only from the training data and are then used for the test data too."],
  ["t", "When would you rather not use broadcasting?", "When the intermediate result becomes too large, for example all pairs of 100,000 elements; then I work in blocks or change the algorithm. When only a few of the combinations are needed, since broadcasting calculates all of them. When the expression becomes so clever that nobody understands the shapes any more; then np.einsum with named indexes or a short loop over the smaller dimension is more readable. A loop with ten steps over large arrays costs hardly anything, because each step runs in compiled code."],
  ["c", "The rule itself", "Plain Python, without NumPy: write `broadcast(a, b)`, which takes two shapes as tuples and returns the shape of the result as a tuple, or raises a `ValueError`.", `def broadcast(a, b):
    return tuple(max(x, y) for x, y in zip(a, b))`, `assert broadcast((3, 4), (4,)) == (3, 4), "align at the right"
assert broadcast((8, 1, 6, 1), (7, 1, 5)) == (8, 7, 6, 5)
assert broadcast((), (2, 3)) == (2, 3)
assert broadcast((3, 1), (1, 4)) == (3, 4)
assert broadcast((0, 3), (1, 3)) == (0, 3), "0 is a length like any other"
for bad in [((3, 4), (3,)), ((2, 3), (3, 3)), ((0,), (2,))]:
    try:
        broadcast(*bad)
    except ValueError:
        pass
    else:
        raise AssertionError(f"{bad} should not fit")`, `def broadcast(a, b):
    n = max(len(a), len(b))
    a, b = (1,) * (n - len(a)) + tuple(a), (1,) * (n - len(b)) + tuple(b)
    out = []
    for x, y in zip(a, b):
        if x != y and 1 not in (x, y):
            raise ValueError(f"{x} does not fit {y}")
        out.append(y if x == 1 else x)
    return tuple(out)`],
  ["c", "Standardise", "Write `standardise(x, axis)` for an array with any number of dimensions. Subtract the mean along `axis` and divide by the standard deviation along `axis`. Where the deviation is 0, the result is 0. The shape stays the same.", `import numpy as np

def standardise(x, axis):
    return (x - x.mean(axis=axis)) / x.std(axis=axis)`, `import numpy as np
x = np.array([[1.0, 2, 3, 6], [5, 5, 5, 5], [0, 10, 20, 30]])
r = standardise(x, 1)
assert r.shape == x.shape
assert np.allclose(r.mean(axis=1), 0) and np.allclose(r[[0, 2]].std(axis=1), 1)
assert r[1].tolist() == [0, 0, 0, 0], "all equal: 0, not nan"
c = standardise(x, 0)
assert np.allclose(c.mean(axis=0), 0) and np.allclose(c.std(axis=0), 1)
t = np.arange(24.0).reshape(2, 3, 4)
assert np.allclose(standardise(t, 1).mean(axis=1), 0) and standardise(t, 1).shape == (2, 3, 4)`, `import numpy as np

def standardise(x, axis):
    spread = x.std(axis=axis, keepdims=True)
    return (x - x.mean(axis=axis, keepdims=True)) / np.where(spread == 0, 1, spread)`, {"lib":"numpy 2.1"}],
  ["c", "Nearest stall", "Write `nearest(customers, stalls)`. `customers` has the shape (n, 2), `stalls` (m, 2). Return two arrays of the shape (n,): the number of the nearest stall and the distance to it. No Python loop.", `import numpy as np

def nearest(customers, stalls):
    d = np.sqrt(((customers - stalls) ** 2).sum(axis=-1))
    return d.argmin(), d.min()`, `import numpy as np
c = np.array([[0, 0], [3, 4], [9, 1], [6, 8]])
s = np.array([[0, 5], [9, 0], [6, 0]])
who, far = nearest(c, s)
assert who.shape == (4,) and far.shape == (4,)
assert who.tolist() == [0, 0, 1, 0], who
assert np.allclose(far, [5, np.sqrt(10), 1, np.sqrt(45)]), far
who, far = nearest(np.array([[1, 1], [2, 2], [3, 3]]), np.array([[2, 2]]))
assert who.tolist() == [0, 0, 0] and np.allclose(far, [np.sqrt(2), 0, np.sqrt(2)])`, `import numpy as np

def nearest(customers, stalls):
    d = np.sqrt(((customers[:, None] - stalls) ** 2).sum(axis=-1))
    return d.argmin(axis=1), d.min(axis=1)`, {"lib":"numpy 2.1"}],
],
/* == end broadcasting == */
/* == vectorisation == */
'vectorisation': [
  ["m", "What does “vectorising” mean?", ["Turning lists into tuples","Writing a calculation for whole arrays, so that the loop runs in compiled code","Spreading a loop over several processes","Removing all functions"], 1, "The loop still exists, but without type checks and Python objects."],
  ["m", "What is a ufunc?", ["A function without a name","A function that sorts arrays","A function written by the user","A function that works element by element, with a C loop per type"], 3, "`a + b` calls `np.add`."],
  ["m", "`a` has the shape (2, 5, 3). Which shape has `a.max(axis=1)`?", ["(2, 3)","(5,)","(5, 3)","(2, 5)"], 0, "The axis you name disappears."],
  ["m", "`sales` is (year, shop, month). How do you get one total per shop?", ["`sales.sum(axis=1)`","`sales.sum(axis=0)`","`sales.sum(axis=(0, 2))`","`sales.sum()`"], 2, "Year and month shall disappear."],
  ["m", "What is the difference between `np.maximum` and `np.max`?", ["None","`maximum` compares two arrays element by element, `max` reduces one array","`max` is faster than `maximum`","`maximum` works only with decimals"], 1, "A trap: the second argument of `np.max(a, 0)` is the axis."],
  ["m", "How do you write “the minutes above 30, never negative”?", ["`np.maximum(minutes - 30, 0)`","`np.max(minutes - 30, 0)`","`minutes - 30 or 0`","`max(minutes - 30, 0)`"], 0, "The built-in `max` and `or` want a single truth value."],
  ["m", "Why does `np.where(b != 0, a / b, 0)` warn?", ["where checks the condition only at the end","0 has the wrong type","b must not be an array","`a / b` is calculated for all elements before where is called"], 3, "Arguments are evaluated first. `np.divide(…, where=…, out=…)` skips the places."],
  ["m", "What stands in the places left out if you use `where=` without `out=`?", ["0","nan","Whatever was in memory by chance","The first input"], 2, "The result array is not initialised."],
  ["m", "What does `np.vectorize(f)` do?", ["It compiles `f`","It calls `f` once per element from a loop","It calls `f` once with the whole array","It starts a thread per element"], 1, "Convenient, not fast. The documentation says so."],
  ["m", "`np.vectorize(f)` returns whole numbers although `f` returns decimals. Why?", ["The type comes from the first result, and that was an int","vectorize always rounds","The input contained whole numbers","numpy knows no decimals here"], 0, "`otypes=[float]` names the type."],
  ["m", "Which function sorts values into levels with limits on one scale?", ["`np.select`","`np.cumsum`","`np.unique`","`np.searchsorted`"], 3, "It halves the range, so many limits cost little. The result indexes a table."],
  ["m", "What does `np.diff([3, 7, 4])` return?", ["[3, 4, -3]","[4, 3]","[4, -3]","[3, 10, 14]"], 2, "Differences of neighbours, one element fewer."],
  ["m", "How do you get sums over 7 neighbouring values from the running totals `c` (with a leading 0)?", ["`c[7:] + c[:-7]`","`c[7:] - c[:-7]`","`c[::7]`","`np.diff(c)`"], 1, "Total up to the end minus total before the beginning, for any window."],
  ["m", "What does `np.einsum(\"ij->i\", a)` calculate?", ["The sum of each row","The sum of each column","The diagonal","The transpose"], 0, "j is missing on the right, so it is added up."],
  ["m", "Which einsum is the matrix product?", ["`\"ij,ij->ij\"`","`\"ij,kl->il\"`","`\"ij,ij->i\"`","`\"ij,jk->ik\"`"], 3, "The common j is multiplied and added up. In practice write `a @ b`."],
  ["m", "Why can `a * 2 + 1` be slow for very large arrays?", ["The addition is done in Python","Whole numbers have to be converted","An intermediate array has to be created in memory and thrown away","NumPy sorts first"], 2, "`out=` or `+=` reuses the memory."],
  ["m", "Which loop can NOT be replaced by a simple array expression?", ["Adding up a column","`b = max(b + x, 0)`, where each step needs the step before","Counting values above a limit","Subtracting the mean"], 1, "State with a condition. Numba is a good tool for it."],
  ["m", "100,000 times an array of 3 elements is added up. What do you expect?", ["NumPy is slower than `sum` on small lists","NumPy is a hundred times faster","Both are equal","NumPy runs out of memory"], 0, "Each call costs about a microsecond before the first number."],
  ["m", "What does `np.maximum.accumulate(x)` give?", ["The maximum of x","The sorted x","The positions of the maxima","The highest value up to each place"], 3, "accumulate keeps every intermediate result."],
  ["m", "How do you check a vectorised version?", ["By comparing the times","By looking at the first value","By comparing it with the plain loop by `np.allclose`, also at the borders","By running it twice"], 2, "The loop is the readable description of what is meant."],
  ["o", `import numpy as np
a = np.array([[1, 2, 3], [4, 5, 6]])
print(a.sum(axis=0).tolist(), a.sum(axis=1).tolist(), a.cumsum(axis=1).tolist())`, ["[5, 7, 9] [6, 15] [[1, 3, 6], [4, 9, 15]]","[6, 15] [5, 7, 9] [[1, 3, 6], [4, 9, 15]]","[5, 7, 9] [6, 15] [[1, 2, 3], [5, 7, 9]]","[5, 7, 9] [6, 15] [6, 15]"], 0, "axis=0 lets the rows disappear. For cumsum nothing disappears, it walks along the row.", {"lib":"numpy 2.1"}],
  ["o", `import numpy as np
x = np.array([-2, 3, -1, 4])
print(np.where(x < 0, 0, x).tolist(), np.maximum(x, 0).tolist(), np.clip(x, -1, 3).tolist())`, ["[0, 3, 0, 4] [4, 4, 4, 4] [-1, 3, -1, 3]","[-2, 0, -1, 0] [0, 3, 0, 4] [-1, 3, -1, 3]","[0, 3, 0, 4] [0, 3, 0, 4] [-1, 3, -1, 3]","[0, 3, 0, 4] [0, 3, 0, 4] [0, 3, 0, 3]"], 2, "where and maximum say the same here. clip limits on both sides.", {"lib":"numpy 2.1"}],
  ["o", `import numpy as np
limits = [10, 20]
x = [5, 10, 11, 20, 99]
print(np.searchsorted(limits, x).tolist(), np.searchsorted(limits, x, side="right").tolist())`, ["[0, 1, 1, 2, 2] [0, 0, 1, 1, 2]","[0, 0, 1, 1, 2] [0, 1, 1, 2, 2]","[0, 0, 1, 1, 2] [0, 0, 1, 1, 2]","[1, 1, 2, 2, 3] [1, 2, 2, 3, 3]"], 1, "By default a value equal to the limit stays below it, with side=\"right\" it goes above.", {"lib":"numpy 2.1"}],
  ["o", `import numpy as np
f = np.vectorize(lambda m: 0 if m < 10 else m * 0.5)
print(f(np.array([5, 11, 15])).tolist(), f(np.array([11, 5, 15])).tolist())`, ["[0.0, 5.5, 7.5] [5.5, 0.0, 7.5]","[0, 5, 7] [5, 0, 7]","[0, 6, 8] [5.5, 0.0, 7.5]","[0, 5, 7] [5.5, 0.0, 7.5]"], 3, "The first result decides about the type. 0 is an int, so the decimals are cut off.", {"lib":"numpy 2.1"}],
  ["o", `import numpy as np
x = np.array([2, 4, 1, 5])
c = np.cumsum(np.r_[0, x])
print(c.tolist(), (c[2:] - c[:-2]).tolist())`, ["[0, 2, 6, 7, 12] [6, 5, 6]","[2, 6, 7, 12] [5, 6]","[0, 2, 6, 7, 12] [6, 7, 12]","[0, 2, 4, 1, 5] [1, -3, 4]"], 0, "Sums of two neighbours: 2+4, 4+1, 1+5.", {"lib":"numpy 2.1"}],
  ["o", `import numpy as np
a = np.array([[1, 2], [3, 4]])
b = np.array([10, 1])
print(np.einsum("ij,j->i", a, b).tolist(), np.einsum("ij,i->j", a, b).tolist(), np.einsum("ii", a))`, ["[13, 24] [12, 34] 5","[12, 34] [12, 34] 5","[12, 34] [13, 24] 5","[12, 34] [13, 24] 10"], 2, "First each row with b, then each column with b, then the diagonal 1 + 4.", {"lib":"numpy 2.1"}],
  ["o", `import numpy as np
a, b = np.array([6.0, 1.0, 8.0]), np.array([2.0, 0.0, 4.0])
print(np.divide(a, b, out=np.full(3, -1.0), where=b != 0).tolist())`, ["[3.0, inf, 2.0]","[3.0, -1.0, 2.0]","[3.0, 0.0, 2.0]","[3.0, nan, 2.0]"], 1, "Where the condition is false, the value from out stays, here -1.", {"lib":"numpy 2.1"}],
  ["o", `import numpy as np
s = np.array([1, 1, 0, 0, 0, 1])
print((np.flatnonzero(s[1:] != s[:-1]) + 1).tolist(), np.diff(s).tolist())`, ["[1, 4] [0, -1, 0, 0, 1]","[2, 5] [0, 1, 0, 0, 1]","[2, 5] [1, 0, 0, 0, 1]","[2, 5] [0, -1, 0, 0, 1]"], 3, "The state changes at the places 2 and 5. diff shows the direction as well.", {"lib":"numpy 2.1"}],
  ["o", `import numpy as np
x = np.array([3, 1, 4, 1, 5])
print(np.add.reduce(x), np.maximum.accumulate(x).tolist(), np.multiply.reduce(x[:3]))`, ["14 [3, 3, 4, 4, 5] 12","14 [3, 1, 4, 1, 5] 12","14 [5, 5, 5, 5, 5] 8","[3, 4, 8, 9, 14] [3, 3, 4, 4, 5] 12"], 0, "reduce gives one value, accumulate all the steps.", {"lib":"numpy 2.1"}],
  ["o", `import numpy as np
m = np.array([5, 31, 800])
print((1.5 + 5 * (m > 720)).tolist(), np.select([m <= 15, m <= 60], [0, 1], default=9).tolist())`, ["[6.5, 6.5, 6.5] [0, 1, 9]","[1.5, 1.5, 6.5] [0, 0, 9]","[1.5, 1.5, 6.5] [0, 1, 9]","[1.5, 1.5, 6.5] [1, 1, 9]"], 2, "True counts as 1. In select the first true condition decides.", {"lib":"numpy 2.1"}],
  ["o", `import numpy as np
moves = np.array([4, -6, 5])
b, loop = 0, []
for x in moves.tolist():
    b = max(b + x, 0)
    loop.append(b)
print(loop, np.maximum(np.cumsum(moves), 0).tolist())`, ["[4, 0, 5] [4, 0, 5]","[4, 0, 5] [4, 0, 3]","[4, -2, 3] [4, 0, 3]","[4, 0, 3] [4, 0, 5]"], 1, "The loop starts again at 0 after the limit. The running total has forgotten the limit.", {"lib":"numpy 2.1"}],
  ["o", `import numpy as np
a = np.array([1.0, 2.0])
b = a
b = b * 2
a += 1
c = a
c *= 10
print(a.tolist(), b.tolist())`, ["[2.0, 3.0] [2.0, 4.0]","[20.0, 30.0] [4.0, 6.0]","[2.0, 3.0] [20.0, 40.0]","[20.0, 30.0] [2.0, 4.0]"], 3, "`b * 2` creates a new array, `*=` writes into the common one.", {"lib":"numpy 2.1"}],
  ["t", "Why is an array expression faster than a Python loop, although both do the same calculations?", "In the loop the interpreter takes one element after the other, creates a Python object for it, looks up its type, finds the method for the operator and creates an object for the result. The calculation itself is the smallest part. In an array expression NumPy looks at the types once and then starts a compiled loop on plain values that lie side by side. There are no objects and no checks, the cache is used well, and SIMD instructions handle several values at once. In my example a million elements took 335 against 18 ms. For tiny arrays the start costs more than it saves."],
  ["t", "How do you decide which axis to use?", "I write down the shape with names, for example (station, day), and ask which dimension shall disappear. This number is the axis. For a sum per day the stations disappear, so axis=0, and the result has the shape (day,). This works for three and more dimensions and for several axes at once, such as axis=(0, 2). If the result has to meet the original again, I add keepdims=True. For functions like cumsum or sort nothing disappears; there the axis is the direction of walking. A quick check of the shape of the result finds mistakes."],
  ["t", "A colleague used `np.vectorize` and wonders why it is still slow. What do you explain?", "np.vectorize does not translate anything. It calls the Python function for each element and collects the results, so all costs of the loop remain and the function calls come on top. It is useful for broadcasting a function written for single numbers. It has a trap: the type of the result comes from the first value, unless otypes is given. For speed the body has to be expressed by array operations, with where, maximum, searchsorted or indexing. If that is not possible because of state, Numba can compile the loop."],
  ["t", "How do you replace a chain of if, elif and else over an array?", "For two cases I use np.where. If the condition is really a limit, np.maximum, np.minimum or np.clip is shorter. For several limits on one scale, such as price classes, np.searchsorted gives the number of the level and an array of prices is indexed with it, which is quick and keeps the limits in data instead of code. For any other conditions np.select takes a list of conditions and a list of values, and the first true one counts. In all these forms every branch is calculated for all the elements, so branches must not fail for values that belong elsewhere."],
  ["t", "How do you calculate a moving average without a loop?", "With running totals: c = np.cumsum(np.r_[0, x]), then (c[n:] - c[:-n]) / n. Each window is the difference of two totals, so the work does not depend on the length of the window. The result has n−1 elements fewer than x, and I must decide what happens at the edges. With long rows of decimals rounding errors add up in the totals; then np.convolve or sliding_window_view with mean is more accurate but slower. If the data have gaps or irregular times, I use rolling in pandas instead."],
  ["t", "When is a loop the right choice in code with NumPy?", "When a step depends on the result of the step before in a way for which no accumulate function exists, for example a balance that must not fall below zero. When the arrays are tiny, because every NumPy call costs about a microsecond. When the search can stop early. And when the loop runs over few, large pieces: 50 stations with a million rides each cost 50 iterations, which is nothing. If a loop with state is too slow, I compile it with Numba or move it to Cython or Rust. I keep it readable and write down why it is a loop."],
  ["t", "Explain einsum to somebody who does not know it.", "Each dimension of each input gets a letter, and after the arrow stand the letters of the result. If the same letter appears in several inputs, the elements with the same index are multiplied. If a letter does not appear on the right, it is added up. So \"sd,d->s\" with a table station by day and a price per day gives the income per station. \"ij->ji\" transposes, \"ij,jk->ik\" is the matrix product. The advantage is that the meaning of the dimensions is visible. For plain large matrix products I use @, which calls an optimised library."],
  ["t", "How can you reduce the memory that a long array expression needs?", "Every operation creates a new array, so an expression with five operators on 1 GB of data moves several gigabytes. I can write into existing memory with += or the parameter out=, but only if nobody else needs the old values. I can choose a smaller type such as float32. Best for very large data is to work in blocks: calculate 100,000 rows at a time and store or add up the result; this also fits into the cache of the processor. numexpr does this automatically for whole expressions. Before all that I measure whether memory is the problem at all."],
  ["t", "What is the problem with `np.where(x > 0, np.log(x), 0)`, and how do you do it better?", "np.where is an ordinary function, so np.log(x) is calculated for all elements before where is called. For zero and negative values that gives -inf or nan with warnings, although these places are replaced afterwards. The result is right, but the warnings hide real ones, and unnecessary work is done. Better: np.log(x, out=np.zeros_like(x), where=x > 0), which calculates only the wanted places. out must be given, or random values stand in the others. Alternatively I use a mask and assign only to the selected elements."],
  ["t", "You are to vectorise a function with two nested loops over a and b that counts pairs with |a − b| < 1. How do you go about it?", "The straightforward way is broadcasting: (np.abs(a[:, None] - b) < 1).sum(). The table has len(a) times len(b) elements, so I first estimate the memory; for 10,000 by 10,000 that is 800 MB. Then I would work in blocks of a. Better is another algorithm: sort b, and with np.searchsorted find for each a where a − 1 (side right) and a + 1 (side left) would stand; the difference of the positions is the number of partners. That needs n log n instead of n squared and hardly any memory. I compare all versions on small random data."],
  ["c", "The bill", "Write `bill(minutes)` for an array of whole minutes. 0 minutes cost nothing. Otherwise a ride costs 1.50, from the 31st minute on 0.10 more for each minute, but never more than 20 in total. Return an array of decimals of the same shape, without a Python loop.", `import numpy as np

def bill(minutes):
    return np.where(minutes <= 30, 1.5, 0.1 * minutes)`, `import numpy as np
m = np.array([0, 1, 30, 31, 65, 215, 216, 5000])
r = bill(m)
assert r.shape == m.shape and r.dtype == float
assert np.allclose(r, [0, 1.5, 1.5, 1.6, 5.0, 20, 20, 20]), r
assert bill(np.array([[10], [40]])).shape == (2, 1)
assert bill(np.array([], dtype=int)).shape == (0,)`, `import numpy as np

def bill(minutes):
    cost = np.minimum(1.5 + 0.1 * np.maximum(minutes - 30, 0), 20)
    return np.where(minutes == 0, 0.0, cost)`, {"lib":"numpy 2.1"}],
  ["c", "The longest run", "Write `longest_run(flags)`. `flags` is a one-dimensional boolean array. Return as an `int` the length of the longest run of neighbouring `True`, 0 if there is none. No Python loop. Hint: put a False at both ends and look for the changes.", `import numpy as np

def longest_run(flags):
    return int(flags.sum())`, `import numpy as np
f = lambda s: np.array([c == "1" for c in s], dtype=bool)
assert longest_run(f("0110111010")) == 3
assert longest_run(f("111")) == 3, "a run may touch both ends"
assert longest_run(f("0000")) == 0
assert longest_run(f("")) == 0
assert longest_run(f("1011")) == 2 and longest_run(f("1101")) == 2
assert type(longest_run(f("10"))) is int`, `import numpy as np

def longest_run(flags):
    x = np.r_[0, flags.astype(int), 0]
    change = np.diff(x)
    starts, ends = np.flatnonzero(change == 1), np.flatnonzero(change == -1)
    return int((ends - starts).max(initial=0))`, {"lib":"numpy 2.1"}],
  ["c", "Moving sums", "Plain Python, without NumPy: write `moving_sums(x, n)`, which returns the list of all sums over n neighbouring elements. It must work through running totals (`itertools.accumulate`), so that the time does not depend on n. If n is larger than the length, return an empty list; for n < 1 raise a `ValueError`.", `def moving_sums(x, n):
    return [sum(x[i:i + n]) for i in range(len(x))]`, `assert moving_sums([3, 1, 4, 2, 6], 3) == [8, 7, 12]
assert moving_sums([3, 1, 4], 1) == [3, 1, 4]
assert moving_sums([3, 1, 4], 3) == [8] and moving_sums([3, 1, 4], 4) == [] and moving_sums([], 2) == []
try:
    moving_sums([1], 0)
except ValueError:
    pass
else:
    raise AssertionError("n = 0 should raise ValueError")
import time
start = time.perf_counter()
assert moving_sums([1] * 100_000, 50_000)[-1] == 50_000
assert time.perf_counter() - start < 2, "use running totals"`, `from itertools import accumulate

def moving_sums(x, n):
    if n < 1:
        raise ValueError("n must be at least 1")
    c = [0, *accumulate(x)]
    return [b - a for a, b in zip(c, c[n:])]`],
],
/* == end vectorisation == */
/* == ndarray-internals == */
'ndarray-internals': [
  ["m", "What does a NumPy array consist of?", ["A list of Python objects with a common type","A block of bytes and a header that explains it","One small array per row","A dictionary from index to value"], 1, "The header holds address, dtype, shape and strides."],
  ["m", "What do the `strides` of an array say?", ["How many bytes to go for the next element in each dimension","How many elements each dimension has","How many threads calculate at the same time","How many bytes the whole array takes"], 0, "The numbers of elements are in the shape. Strides are counted in bytes."],
  ["m", "A fresh array has the shape (5, 10) and dtype `float64`. What are its strides?", ["(8, 80)","(10, 1)","(80, 8)","(40, 8)"], 2, "Last dimension: 8 bytes. One row further: 10 · 8 = 80 bytes."],
  ["m", "Why does `a.T` take the same time for 10 and for 10 million elements?", ["Because it runs on several cores","Because the result is calculated only when printed","Because arrays are always square","Because only a new header with reversed shape and strides is made"], 3, "No element is moved. The result is a view."],
  ["m", "What is a view?", ["A read-only copy","An array with a header of its own on the bytes of another array","The printed form of an array","A compressed array"], 1, "Writing into it changes the other array too."],
  ["m", "Which expression gives a copy?", ["`a[2:5]`","`a[:, 0]`","`a[a > 0]`","`a[::-1]`"], 2, "The hits of a mask lie irregularly, so no stride can describe them."],
  ["m", "How do you find out for sure whether two arrays use the same bytes?", ["`np.shares_memory(a, b)`","`a is b`","`a == b`","`a.dtype == b.dtype`"], 0, "`is` only compares the headers, and two headers can describe one block."],
  ["m", "A function cuts ten values out of an array of 1 GB and returns `big[:10]`. What is the problem?", ["The slice contains only the first value","Slices cannot be returned","The slice has the dtype object","The view keeps the whole gigabyte alive"], 3, "`.copy()` lets the large block go."],
  ["m", "How does `a.reshape(4, 3)` read a 3 × 4 array?", ["Column by column","Row by row, with the last index running fastest","In the order in which it was filled","As its transpose"], 1, "C order. That is why the result differs from `a.T`."],
  ["m", "When does `reshape` make a copy?", ["Always","Never","When no strides can describe the new shape on the old bytes","When one length is -1"], 2, "For example on a transposed array, and it does so without a word."],
  ["m", "What is the difference between `ravel()` and `flatten()`?", ["`ravel` gives a view if possible, `flatten` always a copy","`ravel` sorts the elements","`flatten` works only with two dimensions","There is none"], 0, "Write into the result only if you know which one you have."],
  ["m", "`np.array([1, 2, None])` has which dtype?", ["`int64`","`float64`","`<U21`","`object`"], 3, "The block then holds pointers to Python objects, and the speed is gone."],
  ["m", "What happens with `int32` when a calculation exceeds the largest value?", ["An `OverflowError` is raised","It wraps around without a warning","The array becomes `int64`","The value stays at the maximum"], 1, "Arrays of whole numbers have a fixed width, unlike a Python `int`."],
  ["m", "How do you make a `uint8` picture brighter correctly?", ["`np.clip(a + 50, 0, 255)`","`a + 50`","`np.clip(a.astype(np.int16) + 50, 0, 255).astype(np.uint8)`","`(a + 50).astype(np.int16)`"], 2, "Enlarge first. After the overflow it is too late."],
  ["m", "In NumPy 2, `a` is `uint8`. What does `a + 300` do?", ["It raises an `OverflowError`","It gives a `uint16` array","It gives `a + 44` without a warning","It gives `float64`"], 0, "A Python number takes the dtype of the array, and 300 is no `uint8`."],
  ["m", "`f` is a `float32` array. Which product becomes `float64`?", ["`f * 2`","`f * 2.5`","`f * f`","`f * np.float64(2.5)`"], 3, "Python numbers are weak, NumPy scalars bring their own type."],
  ["m", "Why is adding up along the rows faster than down the columns (C order)?", ["Rows are always shorter","The elements of a row lie side by side and share a cache line","Columns have to be sorted first","Rows are calculated by the graphics card"], 1, "The processor fetches 64 bytes at once. Across the rows it uses only 8 of them."],
  ["m", "What does `np.frombuffer(data, dtype=\"<i4\")` do?", ["It copies the file into a list","It converts text into numbers","It puts a header on existing bytes: 4-byte whole numbers, lowest byte first","It reserves an empty buffer"], 2, "No copy is made. For `bytes` the result is read-only."],
  ["m", "`int64` plus `uint64` gives which type?", ["`float64`","`int64`","`uint64`","`int128`"], 0, "No whole type covers both ranges. Above 2⁵³ digits get lost."],
  ["m", "How does an element of a list differ from an element of an array in memory?", ["There is no difference","The array stores pointers, the list values","Lists store everything as text","The list stores a pointer to an object, the array the value itself"], 3, "So one million numbers take 36 MB in a list and 8 MB as `int64`."],
  ["o", `import numpy as np
a = np.arange(12, dtype=np.int32).reshape(3, 4)
print(a.strides, a.T.strides, a[:, ::2].strides)`, ["(4, 1) (1, 4) (4, 2)","(16, 4) (4, 16) (16, 8)","(16, 4) (16, 4) (16, 4)","(4, 16) (16, 4) (8, 16)"], 1, "int32 has 4 bytes: the next column is 4 bytes away, the next row 16. Every second column doubles the 4.", {"lib":"numpy 2.1"}],
  ["o", `import numpy as np
a = np.array([1, 2, 3, 4])
b = a[1:3]
b[0] = 99
c = a[[1, 2]]
c[1] = 77
print(a.tolist())`, ["[1, 2, 3, 4]","[1, 99, 77, 4]","[1, 99, 3, 4]","[1, 2, 77, 4]"], 2, "The slice is a view, the list of positions gives a copy.", {"lib":"numpy 2.1"}],
  ["o", `import numpy as np
a = np.array([100, 200, 250], dtype=np.uint8)
print((a + 10).tolist(), (a + a).tolist())`, ["[110, 210, 4] [200, 144, 244]","[110, 210, 260] [200, 400, 500]","[110, 210, 255] [200, 255, 255]","[110, 210, 4] [200, 400, 500]"], 0, "Everything is taken modulo 256: 260 → 4, 400 → 144, 500 → 244.", {"lib":"numpy 2.1"}],
  ["o", `import numpy as np
print(np.array([1, 2]).dtype, np.array([1, 2.0]).dtype, np.array([True, 2]).dtype, np.array([1, None]).dtype)`, ["int64 int64 bool object","int64 float64 bool float64","int64 float64 int64 float64","int64 float64 int64 object"], 3, "The type that can hold all the elements wins. For None there is only object.", {"lib":"numpy 2.1"}],
  ["o", `import numpy as np
a = np.arange(6).reshape(2, 3)
print(a.reshape(3, 2).tolist(), a.T.tolist())`, ["[[0, 3], [1, 4], [2, 5]] [[0, 3], [1, 4], [2, 5]]","[[0, 1], [2, 3], [4, 5]] [[0, 3], [1, 4], [2, 5]]","[[0, 1], [2, 3], [4, 5]] [[0, 1], [2, 3], [4, 5]]","[[0, 3], [1, 4], [2, 5]] [[0, 1], [2, 3], [4, 5]]"], 1, "reshape reads row by row, T swaps rows and columns.", {"lib":"numpy 2.1"}],
  ["o", `import numpy as np
a = np.arange(6).reshape(2, 3)
print(np.shares_memory(a, a.T), np.shares_memory(a, a.reshape(-1)), np.shares_memory(a, a.T.reshape(-1)), np.shares_memory(a, a + 0))`, ["True True True False","True False False False","True True False False","False True False False"], 2, "Flattening the turned array has no regular step, so it is copied. A calculation always gives new data.", {"lib":"numpy 2.1"}],
  ["o", `import numpy as np
print(np.array([1.9, -1.9, 2.5]).astype(int).tolist(), np.array([300, -1]).astype(np.uint8).tolist())`, ["[1, -1, 2] [44, 255]","[2, -2, 2] [255, 0]","[1, -2, 2] [44, 255]","[2, -2, 3] [44, 1]"], 0, "astype cuts the decimals off (towards zero) and wraps whole numbers around.", {"lib":"numpy 2.1"}],
  ["o", `import numpy as np
words = np.array(["ab", "abc"])
words[0] = "umbrella"
print(words.dtype, words.tolist())`, ["<U8 ['umbrella', 'abc']","object ['umbrella', 'abc']","<U3 ['ab', 'abc']","<U3 ['umb', 'abc']"], 3, "The width was fixed at creation: 3 characters. Longer text is cut off silently.", {"lib":"numpy 2.1"}],
  ["o", `import numpy as np
f = np.ones(2, dtype=np.float32)
print((f * 2).dtype, (f * 2.5).dtype, (f * np.float64(2.5)).dtype, (f * np.ones(2)).dtype)`, ["float32 float64 float64 float64","float32 float32 float64 float64","float32 float32 float32 float64","float64 float64 float64 float64"], 1, "Python numbers take the type of the array. NumPy scalars and arrays bring their own.", {"lib":"numpy 2.1"}],
  ["o", `import numpy as np
data = b"\\x01\\x00\\x00\\x01"
print(np.frombuffer(data, dtype="<u2").tolist(), np.frombuffer(data, dtype=">u2").tolist())`, ["[1, 256] [1, 256]","[256, 1] [1, 256]","[1, 256] [256, 1]","[1, 0, 0, 1] [1, 0, 0, 1]"], 2, "`<`: the first byte is the lowest. 01 00 is 1, and 00 01 is 256.", {"lib":"numpy 2.1"}],
  ["o", `import numpy as np
def first_row_zero(table):
    table[0] = 0
    table = table + 1
    return table

t = np.ones((2, 2), dtype=int)
u = first_row_zero(t)
print(t.tolist(), u.tolist())`, ["[[0, 0], [1, 1]] [[1, 1], [2, 2]]","[[1, 1], [1, 1]] [[1, 1], [2, 2]]","[[1, 1], [2, 2]] [[1, 1], [2, 2]]","[[0, 0], [1, 1]] [[0, 0], [1, 1]]"], 0, "table[0] = 0 writes into the array of the caller. table + 1 creates a new one, and only the local name moves.", {"lib":"numpy 2.1"}],
  ["o", `import numpy as np
a = np.arange(24, dtype=np.uint8).reshape(2, 3, 4)
print(a.strides, a.nbytes, a[1, 2, 3], 1 * 12 + 2 * 4 + 3)`, ["(2, 3, 4) 24 23 23","(4, 12, 1) 24 23 23","(12, 4, 1) 192 23 23","(12, 4, 1) 24 23 23"], 3, "From the right: 1, then 4 · 1, then 3 · 4. Index times stride gives the byte, and byte 23 holds 23.", {"lib":"numpy 2.1"}],
  ["t", "What happens inside when you create an array and then write `a.T`?", "An array consists of a block of bytes and a small header with the address of the first element, the dtype, the shape and the strides. For a.T NumPy creates only a second header on the same block, with shape and strides reversed. No element is moved, so it takes the same short time for any size. The result is a view: writing into it changes a as well. In memory a.T then lies in Fortran order, so a loop of my own along its rows jumps through memory and is slower."],
  ["t", "How do you decide whether an operation gives a view or a copy?", "I ask whether the result can be described by a start and constant steps. Slices, single indexes, transposing and mostly reshape can be described like this, so they give views. A mask or a list of positions picks irregular elements, so NumPy copies. Calculations and astype produce new data anyway. If it matters, for instance because I want to write, I check with np.shares_memory or call copy explicitly. For example a[::2] is a view, while a[[0, 2]] with the same rows is a copy."],
  ["t", "Why is NumPy so much faster than a Python loop over a list?", "In a list every element is a pointer to an object somewhere in memory. The interpreter must follow it, check the type, find the method and create a new object for the result. An array holds the plain values of one type side by side, so one compiled loop can run over them without type checks. The processor loads neighbouring values together in a cache line and can calculate several at once with SIMD instructions. On my computer doubling a million numbers took 67 ms in a list and 2.5 ms in an array. With dtype object the advantage disappears."],
  ["t", "A picture has strange dark spots after it was made brighter. What do you suspect?", "An overflow. Pictures are mostly uint8, and that type only goes up to 255. If a pixel of 120 gets 200 added, only the lowest eight bits remain, 64, so a bright place becomes dark, and NumPy gives no warning for arrays. I would convert to int16 or float32 first, calculate, limit the result by np.clip to 0 to 255 and then convert back. The order matters, since clipping after the overflow finds nothing to cut. The same error often appears when two pictures are subtracted."],
  ["t", "What changed with type promotion in NumPy 2?", "Before, the value of a Python number influenced the type of the result: uint8 plus 200 stayed uint8, uint8 plus 300 became uint16. Since version 2.0 only the types count. Python numbers are weak and take the dtype of the array, so uint8 plus 300 raises an OverflowError. NumPy scalars are not weak: a float32 array times np.float64(2.5) becomes float64, whereas before it stayed float32. When upgrading I look for code that relied on automatic growth and for scalars such as the result of mean that make float32 data double in size."],
  ["t", "Explain strides with an example, and what they make possible.", "Strides say how many bytes one must go in memory to reach the next element of each dimension. A 3 by 4 array of float64 has the strides 32 and 8, so the element 1, 2 lies at 32 plus 16 equals 48 bytes after the start. Because the address is only a small calculation, other views need nothing but other strides: transposing swaps them, every second column doubles one, reversing makes one negative, and broadcasting uses a stride of zero, so that the same bytes are read again and again. All this without copying data."],
  ["t", "What does C order against Fortran order mean, and when does it matter?", "In C order the rows lie together in memory, the last index runs fastest; in Fortran order the columns lie together. It matters because the processor loads 64 bytes at a time. Going along the memory uses all of them, going across uses a single value of each load. For a table of 4,000 by 4,000 numbers I measured 26 against 159 milliseconds. NumPy functions with axis choose a good order themselves, so it concerns mostly my own loops and libraries for linear algebra that expect columns. With np.asfortranarray I can change the layout, which costs one copy."],
  ["t", "Why can a small slice cause a memory problem?", "A slice is a view, and a view keeps a reference to the array that owns the bytes. If a function loads a measurement of one gigabyte and returns only the first ten values as a slice, the whole block stays in memory as long as someone holds the slice. In a cache with many such results the memory fills, although each entry looks tiny; nbytes even reports only the size of the slice. The remedy is result.copy(), so that the large block can be freed. I can see it by looking at the base attribute."],
  ["t", "Which dtype would you choose for ids, for money and for the input of a neural network?", "For ids int64, or a text type if they have leading zeros; never float64, since above two to the power of 53 not every whole number exists there and two ids can become equal. For money whole cents as int64, or Decimal outside of NumPy, because decimals such as 0.1 are not exact in binary. For a neural network float32 or less, since about seven digits are enough and half the memory means twice the data per cache line and on the graphics card. In any case I set the dtype explicitly when reading instead of letting it be guessed."],
  ["t", "How can two libraries share an array without copying?", "They agree on the layout. Python has the buffer protocol: an object offers the address of its memory together with format, shape and strides, and memoryview or np.asarray can use it directly. NumPy adds the array interface, and for tensors on graphics cards there is DLPack. With np.frombuffer I can put an array on bytes from a file or the network, naming the type and the byte order. The result shares the memory, so changes are seen on both sides, and the owner must live as long as somebody uses it. With bytes it is read-only."],
  ["c", "Address of an element", "Write `strides_of(shape, itemsize)`, which returns the strides of a fresh array in C order as a tuple, and `address(index, strides, offset=0)`, which returns the byte position of an element. Plain Python, without NumPy.", `def strides_of(shape, itemsize):
    return tuple(itemsize for _ in shape)

def address(index, strides, offset=0):
    return offset`, `assert strides_of((3, 4), 1) == (4, 1)
assert strides_of((2, 3, 4), 8) == (96, 32, 8), "from the right: 8, 4*8, 3*32"
assert strides_of((5,), 4) == (4,)
assert strides_of((), 8) == ()
assert address((1, 2), (4, 1)) == 6
assert address((1, 2), (32, 8)) == 48
assert address((2, 0), (-4, 1), offset=8) == 0, "a negative stride goes backwards"`, `def strides_of(shape, itemsize):
    strides = []
    for n in reversed(shape):
        strides.append(itemsize)
        itemsize *= n
    return tuple(reversed(strides))

def address(index, strides, offset=0):
    return offset + sum(i * s for i, s in zip(index, strides))`],
  ["c", "Brighter without overflow", "Write `brighter(photo, amount)`. `photo` is a `uint8` array of any shape, `amount` a whole number that may be negative and larger than 255. The result is a new `uint8` array in which every value is limited to 0 to 255. The input must not change.", `import numpy as np

def brighter(photo, amount):
    photo += np.uint8(amount % 256)
    return photo`, `import numpy as np
p = np.array([[10, 60], [120, 250]], dtype=np.uint8)
q = brighter(p, 200)
assert p.tolist() == [[10, 60], [120, 250]], "the input must stay as it is"
assert q.tolist() == [[210, 255], [255, 255]], q
assert q.dtype == np.uint8 and q.shape == p.shape
assert brighter(p, -50).tolist() == [[0, 10], [70, 200]]
assert brighter(p, 1000).min() == 255 and brighter(p, -1000).max() == 0
assert not np.shares_memory(p, brighter(p, 0))`, `import numpy as np

def brighter(photo, amount):
    return np.clip(photo.astype(np.int64) + amount, 0, 255).astype(np.uint8)`, {"lib":"numpy 2.1"}],
  ["c", "Tiles without copying", "Write `tiles(photo, n)`. It divides a two-dimensional array into square tiles of n × n and returns an array of the shape (rows of tiles, columns of tiles, n, n). The result must be a view, so that writing into a tile changes the photo. If the shape is not divisible by n, raise a `ValueError`. Hint: `reshape`, then `swapaxes`.", `import numpy as np

def tiles(photo, n):
    rows, cols = photo.shape
    return photo.reshape(rows // n, cols // n, n, n)`, `import numpy as np
p = np.arange(24).reshape(4, 6)
t = tiles(p, 2)
assert t.shape == (2, 3, 2, 2)
assert t[0, 0].tolist() == [[0, 1], [6, 7]], t[0, 0]
assert t[1, 2].tolist() == [[16, 17], [22, 23]]
assert np.shares_memory(p, t), "it should be a view"
t[0, 1] = -1
assert p[0].tolist() == [0, 1, -1, -1, 4, 5]
try:
    tiles(p, 5)
except ValueError:
    pass
else:
    raise AssertionError("4 is not divisible by 5")`, `import numpy as np

def tiles(photo, n):
    rows, cols = photo.shape
    if rows % n or cols % n:
        raise ValueError(f"{photo.shape} is not divisible by {n}")
    return photo.reshape(rows // n, n, cols // n, n).swapaxes(1, 2)`, {"lib":"numpy 2.1"}],
],
/* == end ndarray-internals == */
/* == numpy-random-linalg == */
'numpy-random-linalg': [
  ["m", "What does `np.random.default_rng(42)` guarantee?", ["That every number is really accidental","The same stream of numbers in each run (with the same version of NumPy)","That no number appears twice","That other programs cannot use the seed"], 1, "The numbers are calculated from a state, and the seed sets the state."],
  ["m", "Which numbers can `rng.integers(1, 7)` return?", ["1 to 7","0 to 6","1 to 6","1.0 to 7.0"], 2, "The end is not included, unless you say `endpoint=True`."],
  ["m", "Why should `default_rng(42)` not stand inside a function that is called often?", ["Each call would start the stream again and return the same numbers","It takes several seconds","Functions cannot hold a generator","The seed may be used only once"], 0, "Create it once and pass it as a parameter."],
  ["m", "What is the problem with `np.random.seed(0)`?", ["It works only with whole numbers","It is slower with every call","It was removed in NumPy 2","It sets one hidden generator that the whole program shares"], 3, "Every foreign draw changes your later numbers."],
  ["m", "How do you give eight parallel workers independent streams?", ["All get the seed 42","Each calls `np.random.seed()`","`rng.spawn(8)`, one child per task","They share one generator without a lock"], 2, "One seed repeats everything, and the streams do not overlap in practice."],
  ["m", "What do you use for a password reset token?", ["The module `secrets`","`np.random.default_rng()`","`random.random()`","`np.random.seed(time)`"], 0, "The numbers of NumPy can be calculated from earlier ones."],
  ["m", "You simulate 10,000 tries. How many do you need for an error a tenth as large?", ["20,000","100,000","1,000,000","10,000,000"], 2, "The error shrinks with the root, so 100 times as many."],
  ["m", "What does `rng.choice(a, 3, replace=False)` do?", ["It replaces three elements","It draws three elements without putting them back","It draws the first three elements","It draws three elements and may repeat them"], 1, "With replace=True, the default, an element can come several times."],
  ["m", "Which shape has `np.ones((3, 2)) @ np.ones((2, 5))`?", ["(2, 2)","(3, 2, 5)","an error","(3, 5)"], 3, "The inner lengths are equal and disappear."],
  ["m", "What is the difference between `a * b` and `a @ b` for two matrices?", ["`*` multiplies element by element, `@` is the matrix product","`@` is only a newer form of `*`","`*` is the matrix product","`@` works only with vectors"], 0, "With `*` broadcasting applies, with `@` the inner lengths must fit."],
  ["m", "Why is `A @ (B @ v)` quicker than `(A @ B) @ v`?", ["Because it uses less exact numbers","Because brackets are calculated in parallel","Because only products of a matrix with a vector are needed","It is not quicker"], 2, "A matrix times a matrix costs n³ steps, times a vector n²."],
  ["m", "How do you solve `A @ x = b`?", ["`np.linalg.inv(A) @ b`","`np.linalg.solve(A, b)`","`b / A`","`np.linalg.det(A) * b`"], 1, "Quicker and more accurate than by the inverse."],
  ["m", "What does a condition number of 10¹⁰ mean?", ["The matrix has 10¹⁰ elements","The solution takes 10¹⁰ steps","The matrix is singular","Relative errors of the input can grow by a factor of up to 10¹⁰"], 3, "About ten of the 16 digits can be lost."],
  ["m", "When does `solve` raise `LinAlgError: Singular matrix`?", ["When a row is exactly a combination of the others","When b contains zeros","When the solution is negative","When A is larger than b"], 0, "Almost singular matrices give a worthless result without an error."],
  ["m", "There are 100 measurements and 3 unknowns. Which function?", ["`np.linalg.solve`","`np.linalg.det`","`np.linalg.lstsq`","`np.linalg.eig`"], 2, "No exact solution exists, so the smallest squared distances are looked for."],
  ["m", "Why is `inv(A.T @ A) @ A.T @ y` a bad way for a fit?", ["It gives a table instead of a vector","`A.T @ A` squares the condition number","It works only for square A","It needs the seed"], 1, "Half of the digits can be lost. lstsq works on A itself."],
  ["m", "`(x**2).mean() - x.mean()**2` gives a negative variance. Why?", ["x contains negative numbers","`mean` rounds to whole numbers","`**` has the wrong priority","Two almost equal large numbers are subtracted, and only rounding error remains"], 3, "Subtract the mean first, then square, as `x.var()` does."],
  ["m", "How do you prevent an overflow in softmax?", ["Subtract the largest value before `exp`","Use `np.log` instead","Sort the values","Divide the result by 1,000"], 0, "exp(1000) is inf. Moving all the values does not change the shares."],
  ["m", "`np.allclose([1e-12], [0])` is `True`. Why?", ["Both are rounded to whole numbers","1e-12 is stored as 0","The absolute tolerance is 10⁻⁸ by default","allclose compares only the types"], 2, "For tiny quantities set `atol=0` or a suitable value."],
  ["m", "What do the singular values from `np.linalg.svd(T)` say?", ["How many rows T has","How strong each of the directions in the table is","Which elements are missing","The mean of each column"], 1, "Directions with values near 0 can be left out."],
  ["o", `import numpy as np
a, b = np.random.default_rng(7), np.random.default_rng(7)
x = a.random(3)
y = b.random(3)
print((x == y).all(), a.random() == b.random(), (a.random(3) == x).all())`, ["False False False","True False False","True True False","True True True"], 2, "Same seed, same stream. But the stream goes on: the next three are others.", {"lib":"numpy 2.1"}],
  ["o", `import numpy as np
def dice():
    return int(np.random.default_rng(3).integers(1, 7))

rng = np.random.default_rng(3)
one = [dice() for _ in range(50)]
two = [int(rng.integers(1, 7)) for _ in range(50)]
print(len(set(one)), len(set(two)), max(two))`, ["1 6 6","6 6 6","1 6 7","1 1 6"], 0, "The function starts anew in each call. The common generator throws all six faces, and never a 7.", {"lib":"numpy 2.1"}],
  ["o", `import numpy as np
a = np.array([[1, 2], [3, 4]])
print((a * a).tolist(), (a @ a).tolist())`, ["[[7, 10], [15, 22]] [[1, 4], [9, 16]]","[[1, 4], [9, 16]] [[1, 4], [9, 16]]","[[2, 4], [6, 8]] [[7, 10], [15, 22]]","[[1, 4], [9, 16]] [[7, 10], [15, 22]]"], 3, "The star squares each element. The first element of the matrix product is 1·1 + 2·3 = 7.", {"lib":"numpy 2.1"}],
  ["o", `import numpy as np
print((np.ones((4, 2, 3)) @ np.ones((3, 5))).shape, (np.ones((2, 3)) @ np.ones(3)).shape, np.ones(3) @ np.ones(3))`, ["(4, 2, 5) (2, 1) 3.0","(4, 2, 5) (2,) 3.0","(4, 3, 5) (2,) [1. 1. 1.]","(2, 5) (2,) 3.0"], 1, "The front dimension is a stack. A flat vector loses its length, and two of them give a number.", {"lib":"numpy 2.1"}],
  ["o", `import numpy as np
A = np.array([[3.0, 1.0], [1.0, 2.0]])
x = np.linalg.solve(A, [9, 8])
print(x.round(6).tolist(), np.allclose(A @ x, [9, 8]))`, ["[2.0, 3.0] True","[3.0, 2.0] True","[3.0, 4.0] False","[2.0, 3.0] False"], 0, "3·2 + 3 = 9 and 2 + 2·3 = 8.", {"lib":"numpy 2.1"}],
  ["o", `import numpy as np
print(1e16 + 1 - 1e16, 1e16 - 1e16 + 1, 2.0**53 + 1 == 2.0**53)`, ["1.0 1.0 False","0.0 0.0 True","0.0 1.0 True","1.0 1.0 True"], 2, "In 1e16 + 1 the one has no room. The order of the steps decides.", {"lib":"numpy 2.1"}],
  ["o", `import numpy as np
v = np.array([1000.0, 1000.0])
with np.errstate(all="ignore"):
    print(np.exp(v) / np.exp(v).sum(), np.exp(v - v.max()) / np.exp(v - v.max()).sum())`, ["[0.5 0.5] [0.5 0.5]","[inf inf] [0.5 0.5]","[0. 0.] [1. 1.]","[nan nan] [0.5 0.5]"], 3, "inf / inf is nan. After moving, exp(0) = 1 stands everywhere.", {"lib":"numpy 2.1"}],
  ["o", `import numpy as np
print(np.isclose(0.1 + 0.2, 0.3), 0.1 + 0.2 == 0.3, np.allclose([1e-9], [2e-9]), np.allclose([1e-9], [2e-9], atol=0))`, ["True False False False","True False True False","True True True True","False False True False"], 1, "With the default the absolute tolerance swallows tiny values, although one is twice the other.", {"lib":"numpy 2.1"}],
  ["o", `import numpy as np
A = np.column_stack([np.ones(3), [0, 1, 2]])
(base, slope), rest, rank, _ = np.linalg.lstsq(A, [1, 3, 5])
print(round(float(base), 6), round(float(slope), 6), rank)`, ["0.0 1.0 3","2.0 1.0 2","1.0 2.0 2","1.0 2.0 3"], 2, "The points lie exactly on y = 1 + 2t. Two columns that do not depend on each other: rank 2.", {"lib":"numpy 2.1"}],
  ["o", `import numpy as np
T = np.outer([1, 2, 3], [1, 10])
s = np.linalg.svd(T, compute_uv=False)
print(T.tolist(), np.linalg.matrix_rank(T), len(s), bool(s[1] < 1e-9))`, ["[[1, 10], [2, 20], [3, 30]] 1 2 True","[[1, 10], [2, 20], [3, 30]] 2 2 False","[[1, 2, 3], [10, 20, 30]] 1 3 True","[[1, 10], [2, 20], [3, 30]] 3 2 True"], 0, "All rows are multiples of [1, 10]: one single direction, so the second value is practically 0.", {"lib":"numpy 2.1"}],
  ["o", `import numpy as np
rng = np.random.default_rng(0)
p = (rng.random(100_000) < 0.25).mean()
error = np.sqrt(p * (1 - p) / 100_000)
print(round(float(error), 4), bool(abs(p - 0.25) < 5 * error))`, ["0.1369 True","0.0014 True","0.0014 False","0.4330 True"], 1, "sqrt(0.25 · 0.75 / 100,000) ≈ 0.0014, that is 0.14 percentage points.", {"lib":"numpy 2.1"}],
  ["o", `import numpy as np
try:
    print(np.linalg.solve([[1, 2], [2, 4]], [3, 6]))
except np.linalg.LinAlgError as e:
    print(e, "|", np.linalg.matrix_rank([[1, 2], [2, 4]]))`, ["[3. 0.]","[1. 1.]","Singular matrix | 2","Singular matrix | 1"], 3, "There are endlessly many solutions, for the second row says nothing new. Rank 1.", {"lib":"numpy 2.1"}],
  ["t", "How do you make an experiment with random numbers repeatable?", "I create one generator with np.random.default_rng(seed) at the start, write the seed into the log, and pass the generator to every function that needs chance. I do not use np.random.seed, because that is a hidden global state which any library can change. For parallel work I create children with spawn, one per task, so that the order of finishing does not matter. I also note the version of NumPy, since the methods may produce other numbers in a new version. For tests I check properties and tolerances instead of long lists of random values."],
  ["t", "Why should one not calculate the inverse of a matrix to solve a system of equations?", "solve decomposes the matrix once and then substitutes; the inverse solves the same system for every column of the identity matrix and then needs a further multiplication. With 1,000 unknowns I measured 21 against 72 ms. It is also less accurate, especially for badly conditioned matrices, because more rounding errors come together. If the same matrix is used with many right sides, I pass them together to solve or keep the LU decomposition. The inverse itself is needed only rarely, for example when its elements have a meaning, as with a covariance matrix."],
  ["t", "What is the condition number, and what do you do if it is large?", "It says how strongly a relative error in the input can appear in the result of a system of equations. With 10 to the power of k, up to k of the 16 digits of a float64 are lost. In my example a change of the right side by a tenth of a cent turned the solution from 5 and 0 into minus 19,995 and 10,000. The cause mostly lies in the data: columns that say almost the same or have very different scales. So I scale the columns, remove duplicates, or use lstsq or a regularisation such as ridge. A more careful algorithm alone cannot add information."],
  ["t", "Explain why the order of additions matters for decimals.", "A float64 stores about 16 significant digits. If a small number is added to a very large one, its last digits, or all of them, have no room. In a running total the sum becomes ever larger, so more and more is lost with each step. In float32 a million times 0.1 gave 100,958 as a running total. NumPy’s sum adds pairwise, in the form of a tree, so numbers of similar size meet, and the result was 100,000.09. For exact sums there is math.fsum. The practical rule is to use float64 for long sums and not to subtract nearly equal large numbers."],
  ["t", "How do you estimate by simulation the probability that at least two of 23 people share a birthday?", "I create days = rng.integers(0, 365, (n, 23)), one row per try. I sort each row, np.sort(days, axis=1), and check whether two neighbours are equal: (np.diff(sorted, axis=1) == 0).any(axis=1). The mean of this mask is the estimate, about 0.507. The error is the root of p times one minus p by n, so with 100,000 tries about 0.0016, and I state it together with the result. For more accuracy I need a hundred times as many tries per digit, or the exact formula, with which I check the simulation."],
  ["t", "What does least squares mean, and how do you do it in NumPy?", "With more equations than unknowns there is mostly no exact solution. One looks for the x for which the sum of the squared differences between A @ x and y is the smallest. For a line the matrix has a column of ones for the base and a column with the input. np.linalg.lstsq(A, y) returns solution, sum of the squared rests, rank and singular values. The formula with the inverse of A.T @ A is worse, because it squares the condition number. Afterwards I look at the rests: a pattern in them says that the model is wrong."],
  ["t", "What is the difference between `np.dot`, `*` and `@`?", "The star multiplies element by element with broadcasting, so the shapes must fit from the right or be 1. The @ operator is the matrix product by np.matmul: the last dimension of the left one and the second to last of the right one must be equal, and further dimensions in front are treated as a stack. np.dot does the same for one and two dimensions, but for more it combines each with each, which is rarely wanted. For vectors both give the scalar product. I write @ because its meaning is clear to every reader."],
  ["t", "How do you use random numbers in a program with several processes?", "Each process needs its own stream. The same seed everywhere gives the same numbers, so four processes would only repeat one experiment and the result would look more certain than it is. I create one generator in the main program and call spawn(n), which derives independent children from one seed sequence. Each task gets a child as an argument. If I gave it to the worker instead, the result would depend on which worker takes which task. In this way one seed repeats the whole run. A generator must not be shared between threads without a lock, either."],
  ["t", "What is the SVD good for? Give an example.", "The singular value decomposition writes a matrix as a product of directions on the left, strengths and directions on the right, sorted by strength. If only few strengths are large, the table is in truth simpler than it looks. By keeping the first k one gets the best approximation with rank k. This is used for principal component analysis, for compressing pictures, for removing noise and in recommendation systems, where the directions can be read as tastes. lstsq uses it too, so that columns depending on each other cause no crash. With np.linalg.svd I pass full_matrices=False, or it creates unnecessarily large matrices."],
  ["t", "A test compares calculated decimals with `==` and fails from time to time. How do you repair it?", "Decimals are rounded in binary, and the result depends on the order of the steps, the processor and the library. So I compare with a tolerance: np.testing.assert_allclose(result, expected, rtol=1e-7), which also reports where the difference is. I choose the relative tolerance by the accuracy of the method and an absolute one only if values near zero are expected, because the default of np.allclose, 1e-8, hides real errors for tiny quantities. If the test uses random numbers, I fix the seed and allow for the error of the simulation. For amounts of money I would use whole cents or Decimal instead."],
  ["c", "Two dice", "Write `chance(rng, total, n)`. It throws two dice `n` times with the generator `rng` and returns the pair (share of throws whose sum is `total`, estimated error `sqrt(p·(1−p)/n)`), both as Python `float`. No Python loop, and no generator of its own.", `import numpy as np

def chance(rng, total, n):
    rng = np.random.default_rng(0)
    p = (rng.integers(1, 6, n) + rng.integers(1, 6, n) == total).mean()
    return p, 0.0`, `import numpy as np
r = np.random.default_rng(1)
p, e = chance(r, 7, 200_000)
assert type(p) is float and type(e) is float
assert abs(p - 6 / 36) < 5 * e and abs(e - 0.000833) < 1e-4, (p, e)
q, e = chance(r, 12, 200_000)
assert abs(q - 1 / 36) < 5 * e and q > 0, "a 6 must be possible"
assert chance(np.random.default_rng(5), 7, 1000) == chance(np.random.default_rng(5), 7, 1000)
assert len({chance(r, 7, 1000)[0] for _ in range(8)}) > 1, "use the generator that was passed"
assert chance(r, 13, 100) == (0.0, 0.0)`, `import numpy as np

def chance(rng, total, n):
    p = (rng.integers(1, 7, (n, 2)).sum(axis=1) == total).mean()
    return float(p), float(np.sqrt(p * (1 - p) / n))`, {"lib":"numpy 2.1"}],
  ["c", "Prices from receipts", "Write `prices(counts, totals)`. `counts` has the shape (receipts, products), `totals` (receipts,). Return the prices per product. With as many receipts as products solve exactly, with more by least squares. Raise a `ValueError` if there are fewer receipts than products or if the condition number of `counts` is above 10⁸.", `import numpy as np

def prices(counts, totals):
    return np.linalg.inv(counts) @ totals`, `import numpy as np
assert np.allclose(prices(np.array([[2, 1], [1, 3]]), np.array([11, 13])), [4, 3])
r = prices(np.array([[1, 0], [1, 0], [0, 1]]), np.array([3.9, 4.1, 3.0]))
assert np.allclose(r, [4, 3]), "more receipts: the mean of 3.9 and 4.1"
for c, t in [([[1, 1]], [7]), ([[1, 2], [2, 4]], [5, 10]), ([[1, 2], [2, 4.00000001]], [5, 10])]:
    try:
        prices(np.array(c), np.array(t))
    except ValueError:
        pass
    else:
        raise AssertionError(f"{c} should be refused")`, `import numpy as np

def prices(counts, totals):
    m, n = counts.shape
    if m < n:
        raise ValueError("not enough receipts")
    if np.linalg.cond(counts) > 1e8:
        raise ValueError("the receipts say almost the same")
    return np.linalg.lstsq(counts, totals)[0] if m > n else np.linalg.solve(counts, totals)`, {"lib":"numpy 2.1"}],
  ["c", "Variance in one pass", "Plain Python, without NumPy: write `variance(numbers)` for an iterator that can be run through only once. Use Welford's method: for each x, `n += 1`, `d = x - mean`, `mean += d / n`, `s += d * (x - mean)`. Return `s / n`; raise a `ValueError` if there is nothing. The naive formula (mean of the squares minus square of the mean) is too inaccurate.", `def variance(numbers):
    numbers = list(numbers)
    n = len(numbers)
    return sum(x * x for x in numbers) / n - (sum(numbers) / n) ** 2`, `assert abs(variance(iter([1, 2, 3, 4])) - 1.25) < 1e-12
assert variance([5]) == 0
big = [1e9 + x for x in (4, 7, 13, 16)]
assert abs(variance(iter(big)) - 22.5) < 1e-6, variance(iter(big))
assert abs(variance([1e9 + x % 2 for x in range(1000)]) - 0.25) < 1e-6
try:
    variance([])
except ValueError:
    pass
else:
    raise AssertionError("empty should raise ValueError")`, `def variance(numbers):
    n, mean, s = 0, 0.0, 0.0
    for x in numbers:
        n += 1
        d = x - mean
        mean += d / n
        s += d * (x - mean)
    if not n:
        raise ValueError("no numbers")
    return s / n`],
],
/* == end numpy-random-linalg == */
};
