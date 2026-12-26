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
};
