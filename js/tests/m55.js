export default {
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
};
