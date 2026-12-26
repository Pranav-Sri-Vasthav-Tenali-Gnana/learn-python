import { lesson } from '../mk.js';

export default {
/* == ndarray-internals == */
'ndarray-internals': lesson({
  min: 36,
  learn: ["Say what an array consists of: a block of bytes and a small header","Calculate the address of an element from the strides","Tell which operations make a view and which make a copy","Choose a dtype and foresee an overflow","Explain why the direction of a loop decides about its speed","Reshape and flatten without surprises"],
  met: ["Input", "Operation", "Result"],
  boxes: [["buf","The bytes","db","one block, no gaps"],["head","The header","doc","dtype, shape, strides"],["view","A view","layers","second header, same bytes"],["copy","A copy","graph","bytes of its own"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "A grey photo", h: "Why is a list too slow for a picture?", 
      p: ["A scanner delivers a grey photo as numbers: 0 is black, 255 is white. A small one has a million pixels. As a Python list this is a million pointers of 8 bytes each, and every pointer leads to an `int` object of 28 bytes somewhere in memory. Together 36 MB, although one byte per pixel would do. To make the picture brighter, Python visits each object, looks up its type, finds the method for `+` and creates a new object.",
          "A NumPy array stores the same numbers side by side in one block, all of the same type. Doubling a million of them took about 67 ms with a list comprehension on the test computer and 2.5 ms with `a * 2`. The loop still runs, but in compiled C code that knows the type in advance. This lesson opens the array and looks at what lies inside. Our photo is tiny, 3 rows with 4 pixels, so that you can count every byte yourself."],
      c: ["key","One type, one block, one compiled loop. That is why arrays are small and fast."], on: ["buf"], o: {"mem":{"l":"A grey photo","c":["1,000,000 numbers","list: 36 MB, array of int64: 8 MB","as uint8 only 1 MB"],"hl":[2]}},
      f: [["buf","mem","good","list: 36 MB, array of int64: 8 MB"]], note: "photo = np.array([[10, 20, 30, 40], …], dtype=np.uint8)", m: ["1,000,000 numbers","list: 36 MB, array of int64: 8 MB","as uint8 only 1 MB"] },
    { tag: "THEORY", n: "Bytes and header", h: "What does an array consist of?", 
      p: ["Two parts. The **data** is a plain block of bytes, without any structure: here `10 20 30 40 50 … 120`, twelve bytes in a row. The **header** is a small Python object that explains the block. It holds the address of the first element, the `dtype` (what one element is), the `shape` (how many there are in each direction) and the `strides` (how many bytes you must go for the next one). Everything you see when you print an array is this explanation applied to the bytes.",
          "The header is about a hundred bytes large, no matter whether it describes ten numbers or ten billion. That has a big consequence: many operations need not touch the data at all. They write a new header for the old block, and that takes well under a microsecond even for a huge array. Turning a photo by a mirror line, cutting out a corner, taking every second column: only the explanation changes. Keep these two parts apart in your head, and the rest of the lesson follows from it."],
      c: ["key","An array is a block of bytes plus a header: address, dtype, shape, strides."], on: ["head"], o: {"mem":{"l":"Bytes and header","c":["photo.shape, photo.dtype","read from the header","(3, 4) and uint8, the data is not touched"],"hl":[2]}},
      f: [["head","mem","good","read from the header"]], note: "photo.nbytes == photo.size * photo.itemsize   # 12 == 12 * 1", m: ["photo.shape, photo.dtype","read from the header","(3, 4) and uint8, the data is not touched"] },
    { tag: "THEORY", n: "Strides", h: "Where does photo[1, 2] lie?", 
      p: ["Memory has only one dimension, so NumPy must turn two indexes into one position. The strides tell how: `photo.strides` is `(4, 1)`. One row further means 4 bytes further, one column further means 1 byte. The element `[1, 2]` therefore lies at 1·4 + 2·1 = 6 bytes after the start, and there stands the 70. No searching, no pointer to follow, only a multiplication and an addition per dimension. It costs the same for the first and for the last pixel.",
          "With larger elements the strides grow. The same photo as `int64` has the strides `(32, 8)`: eight bytes per number, four numbers per row. The rule for a fresh array is: the last stride is the size of one element, and each stride before it is the next one times the length of that dimension. In an interview you may be asked for the strides of an array with shape `(2, 3, 4)` and `float64`. Work from the right: 8, then 4·8 = 32, then 3·32 = 96."],
      c: ["key","Address = start + i · strides[0] + j · strides[1]. Strides are counted in bytes."], on: ["head"], o: {"mem":{"l":"Strides","c":["photo[1, 2] with strides (4, 1)","1·4 + 2·1 = 6","byte 6 holds 70"],"hl":[2]}},
      f: [["head","mem","good","1·4 + 2·1 = 6"]], note: "np.zeros((2, 3, 4)).strides   # (96, 32, 8)", m: ["photo[1, 2] with strides (4, 1)","1·4 + 2·1 = 6","byte 6 holds 70"] },
    { tag: "CONCEPT", n: "New header, old bytes", h: "How can T take no time?", 
      p: ["`photo.T` swaps rows and columns. You would expect twelve bytes to be moved, but nothing moves. NumPy makes a second header with shape `(4, 3)` and the strides `(1, 4)`, both simply reversed. Row 1 of the turned picture starts one byte later and goes on in steps of four: 20, 60, 100. Such an array without data of its own is called a **view**, and its attribute `base` points to the array that owns the bytes.",
          "The same trick gives other pictures. `photo[:, ::2]` doubles the column stride: `(4, 2)`. `photo[::-1]` starts at the last row and has a **negative** stride, `(-4, 1)`, so the photo stands on its head. `photo[1:, 1:3]` starts 5 bytes later and keeps the strides. Slicing an array of 100 MB therefore costs as little as slicing our twelve pixels, whereas slicing a list copies all the pointers. This is the largest difference from a list, and the next step shows its other side."],
      c: ["key","Transposing and slicing only write a new header. The result is a view on the same bytes."], on: ["view"], o: {"mem":{"l":"New header, old bytes","c":["photo.T","shape and strides reversed","(4, 3), strides (1, 4), 0 bytes copied"],"hl":[2]}},
      f: [["view","mem","good","shape and strides reversed"]], note: "photo[::-1].strides   # (-4, 1): the start moves to the last row", m: ["photo.T","shape and strides reversed","(4, 3), strides (1, 4), 0 bytes copied"] },
    { tag: "PROBLEM", n: "The changed original", h: "Why did my photo change?", 
      p: ["A colleague cuts out a corner to try something: `corner = photo[:2, :2]`, then `corner[:] = 0`. Afterwards the original has a black corner. Nobody wrote to `photo`, and yet it is damaged. With a list this would not have happened, since a slice of a list is a new list. But `corner` is a view: it has its own header and no bytes of its own. Writing through it writes into the photo.",
          "This is intended, and often useful: `photo[0] += 5` makes exactly one row brighter, without a copy. The danger lies in functions. If you get an array as a parameter and change it in place, the caller sees the change; if you return a slice, the caller holds a window into your data. A second trap is memory: a view of ten pixels keeps the whole block of 100 MB alive, as long as the view exists. When a small piece shall live on alone, write `photo[:2, :2].copy()`."],
      c: ["warn","Writing into a view writes into the original. If a piece shall live on its own, call `.copy()`."], bad: ["view"], o: {"mem":{"l":"The changed original","c":["corner = photo[:2, :2]; corner[:] = 0","the same bytes","photo[0, 0] is 0 now"],"hl":[2]}},
      f: [["view","mem","bad","the same bytes"]], note: "corner = photo[:2, :2].copy()   # independent", m: ["corner = photo[:2, :2]; corner[:] = 0","the same bytes","photo[0, 0] is 0 now"] },
    { tag: "CONCEPT", n: "View or copy?", h: "How do I know which one I have?", 
      p: ["The question to ask is: can the result be described by a start and regular steps? If yes, NumPy gives a view. This holds for indexes with numbers and slices, for `T`, `swapaxes`, `real`, and for `np.broadcast_to`. If the picked elements lie irregularly, no stride can describe them, and a copy is made: `photo[photo > 50]` with a mask, `photo[[0, 2]]` with a list of rows. Every calculation such as `photo + 1` gives new data too, and so does `astype`.",
          "Do not guess when it matters. `np.shares_memory(a, b)` answers for sure whether two arrays have bytes in common. `b.base is None` says that `b` owns its data, but a `base` alone can mislead: the base of a view of a view is the first owner, and an array fresh from `arange(12).reshape(3, 4)` is itself already a view on a nameless block. In your own functions, write into the docstring which of the two you return. The function `ravel` is a view if possible, `flatten` always a copy."],
      c: ["key","Regular steps give a view; masks, lists of indexes and calculations give a copy. Ask `np.shares_memory`."], on: ["copy"], o: {"mem":{"l":"View or copy?","c":["photo[[0, 2]] against photo[::2]","the same numbers","copy against view"],"hl":[2]}},
      f: [["copy","mem","good","the same numbers"]], note: "np.shares_memory(photo, photo[::2])   # True", m: ["photo[[0, 2]] against photo[::2]","the same numbers","copy against view"],
      table: [["operation","result","why"],["a[1:3], a[:, 0], a[::-1]","view","start and step are enough"],["a.T, a.reshape(…), a.ravel()","view if possible","the strides may forbid it"],["a[[0, 2]], a[a > 50]","copy","irregular positions"],["a + 1, a.astype(…), a.flatten()","copy","new data"]] },
    { tag: "CONCEPT", n: "Reshape", h: "In which order are the numbers read?", 
      p: ["`photo.reshape(2, 6)` keeps the twelve numbers and divides them anew: the first six into row 0, the rest into row 1. The number of elements must stay the same, otherwise there is a `ValueError`. One length may be `-1`, and NumPy calculates it: `reshape(-1, 2)` gives six rows of two. The elements are read in **C order**, that is row by row, with the last index running fastest. So reshape never turns a picture. Whoever writes `photo.reshape(4, 3)` and expects `photo.T` gets a scrambled image.",
          "Usually reshape is a view as well. On a transposed array it cannot be: read row by row, the numbers 10, 50, 90, 20 lie at the bytes 0, 4, 8, 1, and no single step describes that. Then NumPy quietly makes a copy. Quietly is the point: code that writes into the result and hopes to change the original works until one day it gets a transposed input. Never rely on `reshape` or `ravel` being a view when you want to write."],
      c: ["key","reshape reads row by row, last index fastest. A view if the strides allow it, otherwise a silent copy."], on: ["head"], o: {"mem":{"l":"Reshape","c":["photo.reshape(4, 3)","first row 10, 20, 30","not the same as photo.T with 10, 50, 90"],"hl":[2]}},
      f: [["head","mem","good","first row 10, 20, 30"]], note: "np.shares_memory(photo, photo.T.reshape(-1))   # False", m: ["photo.reshape(4, 3)","first row 10, 20, 30","not the same as photo.T with 10, 50, 90"] },
    { tag: "CONCEPT", n: "dtype", h: "Which type should the numbers have?", 
      p: ["The dtype says how many bytes one element has and what they mean. `uint8` runs from 0 to 255, `int64` is the default for whole numbers, `float64` for decimals, `bool` takes one byte. NumPy guesses from the input: `[1, 2]` becomes `int64`, one decimal makes all of them `float64`, and one text turns the **whole** array into text, `<U21`, with which you cannot calculate. One `None` gives `object`: then the block holds pointers to Python objects again, and all the speed is gone. So look at the `dtype` first when something is slow or strange.",
          "Choose the type by range and accuracy. `float32` halves the memory and keeps about 7 digits, which is enough for pixels and neural networks but not for sums of money or long totals. If two types meet, the result has one that can hold both: `uint8` and `int8` give `int16`. The surprise is `int64` with `uint64`: no whole type covers both, so the result is `float64`, and large ids lose their last digits."],
      c: ["key","Check `a.dtype` first. `object` means pointers and slow Python loops."], on: ["buf"], o: {"mem":{"l":"dtype","c":["np.array([1, 2, None])","no common number type","dtype object"],"hl":[2]}},
      f: [["buf","mem","good","no common number type"]], note: "np.result_type(np.uint8, np.int8)   # int16", m: ["np.array([1, 2, None])","no common number type","dtype object"],
      table: [["dtype","range or accuracy","bytes"],["uint8","0 to 255","1"],["int32","about ±2.1 billion","4"],["int64","about ±9.2 · 10¹⁸","8"],["float32","about 7 digits","4"],["float64","about 15 to 16 digits","8"]] },
    { tag: "PROBLEM", n: "Overflow", h: "Why does bright become dark?", 
      p: ["You make the photo brighter: `photo + 200`. The pixel 120 should become 320, which does not fit into one byte. A Python `int` would grow. An array element cannot: only the lowest 8 bits stay, 320 − 256 = 64. The brightest pixels turn dark grey, and there is **no error and no warning** for arrays. The same happens on a larger scale: the sum of two `int64` values of 2⁶² is negative.",
          "The remedy is to calculate in a larger type and to come back afterwards with a limit: `np.clip(photo.astype(np.int16) + 200, 0, 255).astype(np.uint8)`. Mind the order, since `np.clip(photo + 200, 0, 255)` comes too late, the overflow has already happened. The typical case in practice is the difference of two photos: `a - b` with `uint8` gives 246 instead of −10. Also `astype` itself cuts without a word: 300 becomes 44, and 1.9 becomes 1, because the decimals are cut off and not rounded."],
      c: ["warn","Whole numbers in arrays wrap around silently. Enlarge the type first, then calculate, then clip."], bad: ["buf"], o: {"mem":{"l":"Overflow","c":["120 + 200 in uint8","320 mod 256","64: darker instead of brighter"],"hl":[2]}},
      f: [["buf","mem","bad","320 mod 256"]], note: "np.clip(photo.astype(np.int16) + 200, 0, 255).astype(np.uint8)", m: ["120 + 200 in uint8","320 mod 256","64: darker instead of brighter"] },
    { tag: "VERSION", n: "NumPy 2", h: "Which type has photo + 200?", v: "NumPy 2.0", 
      p: ["Until NumPy 1.x the answer depended on the **value** of the Python number: `photo + 200` stayed `uint8`, but `photo + 300` became `uint16`. One larger number in the input, and the type of the result was another one. Since NumPy 2.0 (June 2024) only the types count. A bare Python number is “weak”, it takes on the dtype of the array. So `photo + 200` is `uint8`, and `photo + 300` raises an `OverflowError`, because 300 cannot be a `uint8`. That is an improvement: the mistake is now loud.",
          "A **NumPy** scalar is not weak. `np.float32` data times `2.5` stays `float32`, but times `np.float64(2.5)` it becomes `float64` and takes twice the memory. Such scalars slip in easily, for `a.mean()` returns one. You recognise them by the new way they are printed: `np.float64(2.5)` instead of `2.5`. When upgrading old code, look for places that relied on the growth, and run `ruff check --select NPY201`, which finds the names that were removed."],
      c: ["key","Since NumPy 2 a Python number takes the dtype of the array; a NumPy scalar keeps its own."], on: ["head"], o: {"mem":{"l":"NumPy 2","c":["float32 array * 2.5","the Python number is weak","float32; with np.float64(2.5) it is float64"],"hl":[2]}},
      f: [["head","mem","good","the Python number is weak"]], note: "photo + 300   # OverflowError: Python integer 300 out of bounds for uint8", m: ["float32 array * 2.5","the Python number is weak","float32; with np.float64(2.5) it is float64"] },
    { tag: "THEORY", n: "Order and speed", h: "Why is one direction six times faster?", 
      p: ["The processor never fetches a single number from memory. It fetches a **cache line** of 64 bytes, that is eight `float64` at once, and guesses that you will need the next ones too. In an array in C order the elements of a row lie side by side, so going along a row uses every byte fetched. Going down a column jumps a whole row each time, takes one number out of 64 bytes and throws the rest away.",
          "On the test computer, adding up a table of 4,000 × 4,000 decimals took 26 ms row by row and 159 ms column by column. The same numbers, the same additions. If you must work on columns all the time, store the table in **Fortran order**, `np.asfortranarray(a)`, in which the columns lie together; many linear algebra routines expect that. More often it is enough to say `a.sum(axis=0)`: NumPy then chooses a good order of the loops itself. Only loops of your own go wrong here."],
      c: ["key","Go along the memory, not across it. In C order this means row by row."], on: ["buf"], o: {"mem":{"l":"Order and speed","c":["4,000 × 4,000 float64","along rows 26 ms, down columns 159 ms","the cache line decides"],"hl":[2]}},
      f: [["buf","mem","good","along rows 26 ms, down columns 159 ms"]], note: "a.flags.c_contiguous, a.T.flags.f_contiguous   # True True", m: ["4,000 × 4,000 float64","along rows 26 ms, down columns 159 ms","the cache line decides"] },
    { tag: "BRIDGE", n: "Shared with others", h: "How does the block get to other libraries?", 
      p: ["The bytes need not come from NumPy. `np.frombuffer(data, dtype=\"<u2\")` puts a header on bytes that came from a file or the network, without copying. The two characters matter: `<` says that the lowest byte comes first, `u2` means two bytes without a sign. If the sender uses the other byte order, you read 256 instead of 1. The array is read-only here, because `bytes` cannot be changed. `np.memmap` does the same with a file larger than your memory: the operating system loads only the parts that you touch.",
          "The other direction works too. Python has a common protocol for blocks of memory, the **buffer protocol**; `memoryview(photo)` shows the same shape and strides. Through this protocol or relatives of it, Pillow, PyTorch, Arrow and OpenCV exchange data with NumPy, often without copying. A sentence for the interview: NumPy is less a library of functions than an agreement on what a block of numbers looks like in memory. That is why the whole scientific stack builds on it."],
      c: ["key","Bytes from outside only need a header. Name the byte order, and no copy is made."], on: ["view"], o: {"mem":{"l":"Shared with others","c":["b\"\\x01\\x00\\x02\\x00\"","np.frombuffer(…, \"<u2\")","[1, 2] without a copy"],"hl":[2]}},
      f: [["view","mem","good","np.frombuffer(…, \"<u2\")"]], note: "memoryview(photo).strides   # (4, 1): the same agreement", m: ["b\"\\x01\\x00\\x02\\x00\"","np.frombuffer(…, \"<u2\")","[1, 2] without a copy"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["An array is a block of bytes and a header with address, dtype, shape and strides. Slicing and transposing write only a new header, so the result is a view, and writing into it changes the original. Masks, lists of indexes and calculations give copies. Reshape reads row by row and copies silently if it must. Whole numbers wrap around without a warning, so enlarge the type before you calculate. And go along the memory, not across it.",
          "Our photo of twelve bytes has shown it all. The corner was a view, so the original turned black. The brighter photo got dark spots, since 320 does not fit into a byte. And the turned picture cost nothing, because only two strides changed places. When an array surprises you, look at four things in this order: `dtype`, `shape`, `strides`, and `np.shares_memory` with the array it came from. The next lesson picks out elements: with slices, masks and lists of positions, and shows which of them you can write to."],
      c: ["key","dtype, shape, strides, shares_memory: four questions explain almost every surprise."], on: ["head"], o: {"mem":{"l":"The rules","c":["a result that surprises you","dtype → shape → strides → shares_memory","the cause is found"],"hl":[2]}},
      f: [["head","mem","good","dtype → shape → strides → shares_memory"]], note: "view = new header, old bytes · copy = new header, new bytes", m: ["a result that surprises you","dtype → shape → strides → shares_memory","the cause is found"] },
  ],
  code: { title: 'PYTHON', name: "photo.py", lib: "numpy 2.1", src: `import numpy as np

photo = np.array([[10, 20, 30, 40], [50, 60, 70, 80], [90, 100, 110, 120]], dtype=np.uint8)
print(photo.shape, photo.dtype, photo.strides, photo.nbytes, "bytes")

views = {"photo.T": photo.T, "photo[:, ::2]": photo[:, ::2], "photo[::-1]": photo[::-1], "photo[1:, 1:3]": photo[1:, 1:3]}
start = photo.__array_interface__["data"][0]                      # the address of the first byte
for name, v in views.items():
    offset = v.__array_interface__["data"][0] - start
    print(f"{name:15} shape {str(v.shape):7} strides {str(v.strides):8} starts at byte {offset}, shares memory: {np.shares_memory(photo, v)}")

print("\\nview or copy?")
for name, b in {"photo[::2]": photo[::2], "photo[[0, 2]]": photo[[0, 2]], "photo[photo > 50]": photo[photo > 50],
                "reshape(2, 6)": photo.reshape(2, 6), "T.reshape(-1)": photo.T.reshape(-1), "flatten()": photo.flatten()}.items():
    print(f"  {name:18} {'view' if np.shares_memory(photo, b) else 'copy'}")

corner = photo[:2, :2]
corner[:] = 0                                                     # writes into the photo
print("\\nafter corner[:] = 0\\n", photo, sep="")`, out: `(3, 4) uint8 (4, 1) 12 bytes
photo.T         shape (4, 3)  strides (1, 4)   starts at byte 0, shares memory: True
photo[:, ::2]   shape (3, 2)  strides (4, 2)   starts at byte 0, shares memory: True
photo[::-1]     shape (3, 4)  strides (-4, 1)  starts at byte 8, shares memory: True
photo[1:, 1:3]  shape (2, 2)  strides (4, 1)   starts at byte 5, shares memory: True

view or copy?
  photo[::2]         view
  photo[[0, 2]]      copy
  photo[photo > 50]  copy
  reshape(2, 6)      view
  T.reshape(-1)      copy
  flatten()          copy

after corner[:] = 0
[[  0   0  30  40]
 [  0   0  70  80]
 [ 90 100 110 120]]
` },
  codes: [{ title: 'PYTHON', name: "brighter.py", lib: "numpy 2.1", src: `import numpy as np

row = np.array([10, 60, 120, 250], dtype=np.uint8)
print("row + 200        ", row + 200)                             # wraps around, no warning
print("clip too late    ", np.clip(row + 200, 0, 255))
print("int16, then clip ", np.clip(row.astype(np.int16) + 200, 0, 255).astype(np.uint8))
print("difference       ", row[:1] - np.array([20], dtype=np.uint8), "instead of -10")

try:
    row + 300
except OverflowError as e:
    print("row + 300        ", e)

print("\\nwhich type comes out?")
f = np.array([1, 2], dtype=np.float32)
for name, r in {"float32 * 2.5": f * 2.5, "float32 * np.float64(2.5)": f * np.float64(2.5),
                "uint8 + int8": row + np.array([1], dtype=np.int8),
                "int64 + uint64": np.array([1]) + np.array([1], dtype=np.uint64),
                "[1, 2.5]": np.array([1, 2.5]), "[1, 'a']": np.array([1, "a"]), "[1, None]": np.array([1, None])}.items():
    print(f"  {name:27} {r.dtype}")

big = 2**53 + 1
print("\\nid", big, "as float64:", int(np.float64(big)))`, out: `row + 200         [210   4  64 194]
clip too late     [210   4  64 194]
int16, then clip  [210 255 255 255]
difference        [246] instead of -10
row + 300         Python integer 300 out of bounds for uint8

which type comes out?
  float32 * 2.5               float32
  float32 * np.float64(2.5)   float64
  uint8 + int8                int16
  int64 + uint64              float64
  [1, 2.5]                    float64
  [1, 'a']                    <U21
  [1, None]                   object

id 9007199254740993 as float64: 9007199254740992
` }, { title: 'PYTHON', name: "mini_array.py", src: `"""The idea of ndarray in 40 lines of plain Python: one block of bytes and several headers."""
import struct

class MiniArray:
    def __init__(self, data, shape, fmt="B", strides=None, offset=0):
        self.data, self.shape, self.fmt, self.offset = data, shape, fmt, offset
        if strides is None:                                       # C order: from the right to the left
            strides, step = [], struct.calcsize(fmt)
            for n in reversed(shape):
                strides.insert(0, step)
                step *= n
        self.strides = tuple(strides)

    def _at(self, index):
        return self.offset + sum(i * s for i, s in zip(index, self.strides))

    def __getitem__(self, index): return struct.unpack_from(self.fmt, self.data, self._at(index))[0]
    def __setitem__(self, index, value): struct.pack_into(self.fmt, self.data, self._at(index), value)

    @property
    def T(self): return MiniArray(self.data, self.shape[::-1], self.fmt, self.strides[::-1], self.offset)

    def flip(self):                                               # like a[::-1]: start at the last row, go backwards
        rows, step = self.shape[0], self.strides[0]
        return MiniArray(self.data, self.shape, self.fmt, (-step, *self.strides[1:]), self.offset + (rows - 1) * step)

    def tolist(self): return [[self[i, j] for j in range(self.shape[1])] for i in range(self.shape[0])]

photo = MiniArray(bytearray(range(10, 130, 10)), (3, 4))
print("strides", photo.strides, " photo[1, 2] =", photo[1, 2])
print("T      ", photo.T.strides, photo.T.tolist())
print("flip   ", photo.flip().strides, photo.flip().tolist())
photo.T[3, 0] = 255                                               # one block, so all the headers see it
print("photo[0, 3] =", photo[0, 3], " flipped:", photo.flip()[2, 3])
print("float64, shape (2, 3, 4):", MiniArray(bytearray(192), (2, 3, 4), "d").strides)`, out: `strides (4, 1)  photo[1, 2] = 70
T       (1, 4) [[10, 50, 90], [20, 60, 100], [30, 70, 110], [40, 80, 120]]
flip    (-4, 1) [[90, 100, 110, 120], [50, 60, 70, 80], [10, 20, 30, 40]]
photo[0, 3] = 255  flipped: 255
float64, shape (2, 3, 4): (96, 32, 8)
` }],
  quiz: [["What does `a.T` do with the data of a large array?",["It moves every element to its new place","Nothing: it creates a new header with reversed shape and strides","It creates a copy in Fortran order"],1,"The result is a view on the same bytes."],["`a` is uint8 and contains 250. What is `a + 10` there?",["260","255","4"],2,"260 mod 256 = 4, without a warning."],["Which result is a copy?",["a[::2]","a[[0, 2]]","a[:, 1]"],1,"A list of positions is not checked for a regular step: the elements are copied."]],
  cheat: ["Array = block of bytes + header (`dtype`, `shape`, `strides`, address).","Address of `a[i, j]` = start + `i * strides[0] + j * strides[1]`, in bytes.","View: slices, `T`, mostly `reshape` and `ravel`. Copy: masks, index lists, calculations, `astype`, `flatten`.","Certainty: `np.shares_memory(a, b)`. Independence: `.copy()`.","`reshape` reads row by row; `-1` is calculated; it is not the same as `T`.","Whole numbers wrap around silently: `astype` to a larger type, calculate, `np.clip`, back.","NumPy 2: Python numbers take the dtype of the array, NumPy scalars keep theirs.","C order: rows lie together, so loop along the rows. `object` dtype = slow."],
}),
/* == end ndarray-internals == */
/* == numpy-indexing == */
'numpy-indexing': lesson({
  min: 36,
  learn: ["Read rows, columns and blocks, and predict the shape of the result","Select by a condition and combine conditions correctly","Pick elements by lists of positions, as pairs or as a grid","Write to selected elements without writing into a copy","Count doubles in an index correctly","Find positions with where, argmax and argsort"],
  met: ["Input", "Operation", "Result"],
  boxes: [["plan","The seating plan","db","3 rows, 4 seats"],["basic","Slices","layers","numbers and colons"],["mask","Masks","filter","True where wanted"],["fancy","Positions","search","lists of indexes"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The seating plan", h: "Which seats shall become cheaper?", 
      p: ["A small theatre has three rows with four seats, and the prices stand in an array: 90, 95, 95, 90 in front, then 60, 65, 65, 60, and 30, 35, 35, 30 at the back. The cashier asks questions such as: what does the middle row cost, which seats cost more than 60 euros, what do my two regular guests pay? In plain Python each question is a loop with an `if`. In NumPy each one is a single expression within square brackets.",
          "There are three languages for this. **Slices** describe regular blocks: rows 0 to 1, every second seat. **Masks** describe a condition: everything above 60. **Lists of positions** name the elements one by one, in any order and as often as you like. They look alike, but they differ in two important points: which shape comes out, and whether the result is a view or a copy. Almost all the mistakes in this field come from these two questions."],
      c: ["key","Slices, masks, positions: three ways to select, with different shapes and different ownership."], on: ["plan"], o: {"mem":{"l":"The seating plan","c":["prices above 60","prices[prices > 60]","[90 95 95 90 65 65]"],"hl":[2]}},
      f: [["plan","mem","good","prices[prices > 60]"]], note: "prices = np.array([[90, 95, 95, 90], [60, 65, 65, 60], [30, 35, 35, 30]])", m: ["prices above 60","prices[prices > 60]","[90 95 95 90 65 65]"] },
    { tag: "CONCEPT", n: "Rows and seats", h: "How do you read a block?", 
      p: ["Write one index per dimension, separated by a comma: `prices[1, 2]` is row 1, seat 2. Each index may be a slice with the rules you know from lists: the end is not included, a negative number counts from the back, the step comes third. `prices[:2, 1:3]` gives the two middle seats of the two front rows, `prices[:, -1]` the last seat of each row, `prices[::-1]` the plan from the back. Missing dimensions at the end count as `:`, so `prices[1]` is the whole row 1.",
          "You could also write `prices[1][2]`. This gives the same number, but in two steps: first a row is created as an array of its own, and then you pick from it. That is slower, and in assignments it is a trap that has its own step below. With many dimensions `...` helps: `film[..., 0]` means “index 0 in the last dimension, and everything in all the others”, no matter whether the array has three or five dimensions."],
      c: ["key","One index per dimension with a comma: `a[row, column]`, not `a[row][column]`."], on: ["basic"], o: {"mem":{"l":"Rows and seats","c":["prices[:2, 1:3]","rows 0 and 1, seats 1 and 2","[[95 95] [65 65]]"],"hl":[2]}},
      f: [["basic","mem","good","rows 0 and 1, seats 1 and 2"]], note: "film[..., 0]   # the first channel, for any number of dimensions", m: ["prices[:2, 1:3]","rows 0 and 1, seats 1 and 2","[[95 95] [65 65]]"] },
    { tag: "THEORY", n: "Gone or kept", h: "Why is my column not a column?", 
      p: ["A single number removes its dimension, a slice keeps it. `prices[:, 1]` has the shape `(3,)`: a plain row of three numbers, without any memory that it once stood upright. `prices[:, 1:2]` has the same numbers and the shape `(3, 1)`: still a table, with one column. The same goes for rows: `prices[1]` is `(4,)`, `prices[1:2]` is `(1, 4)`. When you print them you see the difference by the number of brackets.",
          "Why does it matter? Because the next calculation looks at the shape. If you divide every seat by the first seat of its row, `prices / prices[:, 0]` fails with *operands could not be broadcast together with shapes (3,4) (3,)*, while `prices / prices[:, :1]` works. Libraries for machine learning demand tables of the shape `(samples, features)` even for a single feature. If a dimension is missing, add one with `None`: `prices[:, 1][:, None]` has the shape `(3, 1)` again. `np.newaxis` is only another name for `None`."],
      c: ["key","A number removes the dimension, a slice keeps it, `None` adds one."], on: ["basic"], o: {"mem":{"l":"Gone or kept","c":["prices[:, 1] against prices[:, 1:2]","the same three numbers","shape (3,) against (3, 1)"],"hl":[2]}},
      f: [["basic","mem","good","the same three numbers"]], note: "prices / prices[:, :1]   # each row divided by its first seat", m: ["prices[:, 1] against prices[:, 1:2]","the same three numbers","shape (3,) against (3, 1)"],
      table: [["expression","shape","view?"],["prices[1]","(4,)","yes"],["prices[1:2]","(1, 4)","yes"],["prices[:, [1]]","(3, 1)","no, a copy"],["prices[None]","(1, 3, 4)","yes"]] },
    { tag: "CONCEPT", n: "Masks", h: "How do you select by a condition?", 
      p: ["`prices > 60` does not give one truth value but an array of the same shape, with `True` or `False` for each seat. This array is called a **mask**, and it is itself worth something: `mask.sum()` counts the hits, since `True` counts as 1, `mask.mean()` gives their share, `mask.any()` and `mask.all()` answer yes-or-no questions. To count expensive seats, you need not pick them out at all.",
          "As an index the mask picks out all elements where it says `True`. The result is **always flat**: `prices[prices > 60]` is a row of six numbers, because the hits do not form a rectangle. It is a copy too. A mask may also be shorter and cover only the first dimension: `prices[prices[:, 0] > 50]` keeps whole rows whose first seat costs more than 50, and this result is a table. This is the usual way to filter rows. The length must fit exactly, otherwise there is an `IndexError`."],
      c: ["key","A comparison gives a mask. Count with `sum`, pick with `[mask]`; a full mask gives a flat copy."], on: ["mask"], o: {"mem":{"l":"Masks","c":["prices > 60","a mask of shape (3, 4)","sum() = 6 seats, mean() = 0.5"],"hl":[2]}},
      f: [["mask","mem","good","a mask of shape (3, 4)"]], note: "prices[prices[:, 0] > 50]   # whole rows, shape (2, 4)", m: ["prices > 60","a mask of shape (3, 4)","sum() = 6 seats, mean() = 0.5"] },
    { tag: "PROBLEM", n: "And, or, not", h: "Why is the truth value ambiguous?", 
      p: ["You want the middle price class and write `prices[prices >= 60 and prices < 90]`. The answer is a `ValueError`: *The truth value of an array with more than one element is ambiguous. Use a.any() or a.all()*. The word `and` asks its left side for one single yes or no, and an array of twelve answers cannot give that. Python does not let a library change the meaning of `and`, so NumPy uses the operators for bits instead: `&` for and, `|` for or, `~` for not.",
          "Now the second trap. These operators bind **more strongly** than comparisons. `prices > 60 & prices < 90` is read as `prices > (60 & prices) < 90`, a chained comparison, and the same error appears again. So each condition needs its own brackets: `(prices >= 60) & (prices < 90)`. And use `~` only on masks. On whole numbers it turns the bits: `~np.array([1, 0])` is `[-2, -1]`, and these are then taken as positions from the end, without any error."],
      c: ["warn","`&`, `|` and `~` instead of `and`, `or` and `not`, and every condition in brackets."], bad: ["mask"], o: {"mem":{"l":"And, or, not","c":["prices >= 60 and prices < 90","“and” wants one single answer","ValueError: ambiguous"],"hl":[2]}},
      f: [["mask","mem","bad","“and” wants one single answer"]], note: "prices[(prices >= 60) & (prices < 90)]   # [60 65 65 60]", m: ["prices >= 60 and prices < 90","“and” wants one single answer","ValueError: ambiguous"] },
    { tag: "CONCEPT", n: "Writing", h: "How do you change only some elements?", 
      p: ["Put the selection on the left side: `prices[prices < 40] = 25` sets the whole last row to 25, `prices[:, 0] -= 5` makes the aisle seats cheaper. No copy is a problem here, because Python does not first pick and then write; it calls one method, `__setitem__`, with the array, the selection and the value. NumPy then writes directly into the original. The value may be a single number, or an array whose shape fits the selection, for example one price per row.",
          "Two details cost time. The array keeps its `dtype`: if you write 2.9 into an array of whole numbers, 2 is stored, without a word. When you raise prices by 10 %, `prices * 1.1` gives a new array of decimals, while `prices *= 1.1` raises an error, since the result does not fit in. And for “otherwise keep the old value” there is a form without writing: `np.where(prices < 40, 25, prices)` creates a new array and leaves the original alone."],
      c: ["key","A selection on the left side of `=` writes into the original, with slices, masks and positions alike."], on: ["mask"], o: {"mem":{"l":"Writing","c":["prices[prices < 40] = 25","__setitem__ with the mask","four seats cost 25 now"],"hl":[2]}},
      f: [["mask","mem","good","__setitem__ with the mask"]], note: "new = np.where(prices < 40, 25, prices)   # original unchanged", m: ["prices[prices < 40] = 25","__setitem__ with the mask","four seats cost 25 now"] },
    { tag: "PROBLEM", n: "Written into nothing", h: "Why does nothing change?", 
      p: ["`prices[prices > 60][:] = 0` runs without an error and changes nothing. The same goes for `prices[[0, 2]][0] = 0`. Read it from left to right: `prices[prices > 60]` is a **reading** access. It creates a copy. Then `[:] = 0` writes into this copy, which nobody holds, and it disappears. Only the last pair of brackets writes; everything before it reads. If the reading part is a slice, it works by luck, since a slice is a view: `prices[0][1] = 7` does change the plan.",
          "So the rule is: exactly **one** pair of brackets on the left side. Rows by a mask and a certain column belong together, with a comma: `prices[prices[:, 0] > 50, 1] = 0`. In pandas the same mistake is so common that it got a warning of its own, and since pandas 3 such a chain never writes through. In NumPy nobody warns you. If a program “ignores” an assignment, look for `][` first."],
      c: ["warn","Only one pair of brackets on the left of `=`. A chain `a[mask][…] = x` writes into a copy."], bad: ["fancy"], o: {"mem":{"l":"Written into nothing","c":["prices[prices > 60][:] = 0","writes into a temporary copy","the plan is unchanged"],"hl":[2]}},
      f: [["fancy","mem","bad","writes into a temporary copy"]], note: "prices[prices[:, 0] > 50, 1] = 0   # one access with a comma", m: ["prices[prices > 60][:] = 0","writes into a temporary copy","the plan is unchanged"] },
    { tag: "CONCEPT", n: "Positions", h: "How do you pick in any order?", 
      p: ["A list of whole numbers picks elements in exactly this order: `row[[3, 0, 0]]` gives the last, the first and once more the first. For a table it picks whole rows: `prices[[2, 0]]` swaps back and front and leaves out the middle. The result has the shape of the **index**, not of the array, and it is always a copy. That is called *fancy indexing*. It does more than select. If `names = np.array([\"free\", \"sold\", \"reserved\"])` and the index is a plan of codes from 0 to 2, `names[codes]` is a plan of words: a lookup table without a loop.",
          "Its best partner is `argsort`. `np.sort(a)` gives the sorted values, `np.argsort(a)` the positions in which they lie. With these positions you can bring **other** arrays into the same order: `guests[np.argsort(points)]`. So several columns stay together. For the largest three out of a million, sorting everything is too much: `np.argpartition(a, -3)[-3:]` only puts the three largest at the end, in no particular order, and is much quicker."],
      c: ["key","The result has the shape of the index. With `argsort`, one array sorts another."], on: ["fancy"], o: {"mem":{"l":"Positions","c":["guests[np.argsort(points)]","positions of the sorted points","the guests in the same order"],"hl":[2]}},
      f: [["fancy","mem","good","positions of the sorted points"]], note: "words = np.array([\"free\", \"sold\", \"reserved\"])[codes]", m: ["guests[np.argsort(points)]","positions of the sorted points","the guests in the same order"] },
    { tag: "PROBLEM", n: "Pairs, not a grid", h: "Why do I get two numbers instead of four?", 
      p: ["You want the seats 1 and 3 of the rows 0 and 2, that is four prices. `prices[[0, 2], [1, 3]]` gives only two: 95 and 30. Two lists are walked through **side by side**, like with `zip`: (0, 1) and (2, 3). With slices it is different: `prices[0:2, 1:3]` is a block. This is no mistake, for pairs are useful: `prices[np.arange(3), best]` takes one seat from each row, with the seat number standing in `best`.",
          "If you mean the grid, say so: `prices[np.ix_([0, 2], [1, 3])]` crosses the two lists and gives a 2 × 2 table. `np.ix_` turns the first list into a column and the second into a row, so that the rules of broadcasting do the rest. Going twice, `prices[[0, 2]][:, [1, 3]]`, is fine for reading, but remember the last step: never for writing. If the lists have different lengths, you get *shape mismatch: indexing arrays could not be broadcast together*."],
      c: ["warn","Two lists of positions form pairs. For the crossing use `np.ix_`."], bad: ["fancy"], o: {"mem":{"l":"Pairs, not a grid","c":["prices[[0, 2], [1, 3]]","the pairs (0, 1) and (2, 3)","[95 30], not four values"],"hl":[2]}},
      f: [["fancy","mem","bad","the pairs (0, 1) and (2, 3)"]], note: "prices[np.ix_([0, 2], [1, 3])]   # [[95 90] [35 30]]", m: ["prices[[0, 2], [1, 3]]","the pairs (0, 1) and (2, 3)","[95 30], not four values"] },
    { tag: "PROBLEM", n: "The same place twice", h: "Why is the count wrong?", 
      p: ["Each ticket sold adds one to its row: rows 0, 0 and 2 were sold. `sold[[0, 0, 2]] += 1` should give 2, 0, 1 but gives **1, 0, 1**. Python turns the line into three steps: read `sold[[0, 0, 2]]`, which gives `[0, 0, 0]`; add one, `[1, 1, 1]`; write the three values back. Place 0 is written twice, both times with 1. The second sale was calculated from the old value and overwrites the first.",
          "There are two right ways. `np.add.at(sold, [0, 0, 2], 1)` adds one after the other, without the reading in between, and works with any function such as `np.maximum.at`. For counting and adding up, `np.bincount([0, 0, 2], minlength=3)` is better and usually the quickest; with `weights=` it adds up amounts instead of counting. Do not forget `minlength`, or else the result is too short if nobody bought in the last row. In an interview this question separates those who know the operator from those who know what it does."],
      c: ["warn","`a[index] += x` counts each place only once. Use `np.bincount` or `np.add.at`."], bad: ["fancy"], o: {"mem":{"l":"The same place twice","c":["sold[[0, 0, 2]] += 1","read, add, write back","[1 0 1] instead of [2 0 1]"],"hl":[2]}},
      f: [["fancy","mem","bad","read, add, write back"]], note: "np.bincount([0, 0, 2], minlength=3)   # [2 0 1]", m: ["sold[[0, 0, 2]] += 1","read, add, write back","[1 0 1] instead of [2 0 1]"] },
    { tag: "CONCEPT", n: "Finding places", h: "Where does the most expensive seat stand?", 
      p: ["Sometimes you need the place instead of the value. `np.where(prices > 90)` with one argument returns a tuple of two arrays: the rows `[0 0]` and the seats `[1 2]`. That is exactly the form of an index, so `prices[np.where(…)]` works, but the mask alone does the same and is shorter. For people, `np.argwhere` is easier to read: a list of pairs. With one dimension take `np.flatnonzero(mask)`, which gives a plain array.",
          "`prices.argmax()` returns 1 although the plan has two dimensions. Without an axis NumPy counts through the flat array. `np.unravel_index(1, prices.shape)` turns that into row 0, seat 1. With `argmax(axis=1)` you get the best seat of each row, here three times 1; if several are equal, the first one wins. A trap: on a mask, `argmax` gives the first `True`, but if there is no `True`, it gives 0, just as if the first element had been a hit. So ask `mask.any()` before."],
      c: ["key","`where` and `argwhere` give places, `argmax` a place in the flat array; `unravel_index` translates it."], on: ["fancy"], o: {"mem":{"l":"Finding places","c":["prices.argmax()","1, counted through the flat array","unravel_index → row 0, seat 1"],"hl":[2]}},
      f: [["fancy","mem","good","1, counted through the flat array"]], note: "row, seat = np.unravel_index(prices.argmax(), prices.shape)", m: ["prices.argmax()","1, counted through the flat array","unravel_index → row 0, seat 1"] },
    { tag: "PROBLEM", n: "Holes and nothing", h: "What if values are missing or nothing fits?", 
      p: ["A missing measurement stands in the array as `nan`, “not a number”. It is contagious: one single `nan` makes `mean()` and `max()` give `nan`. And you cannot find it by comparing, since `nan == nan` is `False`: `a == np.nan` is a mask full of `False`, and `a[a == np.nan]` is always empty. Use `np.isnan(a)`. To calculate without the holes, there are `np.nanmean`, `np.nanmax` and others, or you filter before with `a[~np.isnan(a)]`. Whole numbers have no `nan`, so an array with holes is always a decimal one.",
          "The other border case is an **empty** result. `prices[prices > 1000]` is no error but an array of the shape `(0,)`. Its `sum()` is 0, which is right. Its `mean()` is `nan` with a warning, and `max()` raises a `ValueError`: *zero-size array to reduction operation maximum which has no identity*. Such errors appear months later, on the first day without sales. Check `mask.any()`, or give a start value: `selection.max(initial=0)`."],
      c: ["warn","Find `nan` with `np.isnan`, never with `==`. And think of the day on which nothing fits."], bad: ["mask"], o: {"mem":{"l":"Holes and nothing","c":["a = [1, nan, 3]","a.mean() is nan","np.nanmean(a) is 2.0"],"hl":[2]}},
      f: [["mask","mem","bad","a.mean() is nan"]], note: "prices[prices > 1000].max(initial=0)   # 0 instead of ValueError", m: ["a = [1, nan, 3]","a.mean() is nan","np.nanmean(a) is 2.0"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["Slices give views, masks and lists of positions give copies. A single number removes a dimension, a slice keeps it, `None` adds one. Conditions are joined by `&`, `|` and `~`, each in brackets. Two lists of positions form pairs, and `np.ix_` makes a grid out of them. For writing, put everything into **one** pair of brackets on the left. If places appear twice, take `np.bincount`. And think of `nan` and of the empty selection.",
          "The cashier of the theatre is done. Seats above 60 euros: a mask. The guests sorted by points: `argsort`. The sales per row: `bincount`, since two tickets for row 0 are two tickets. Before you run a selection, say its shape out loud: the shape of the slice, the number of hits, or the shape of the index. If you are wrong, you have found a mistake before it hides in a result. In the next lesson, shapes that are *not* equal meet each other, and that is called broadcasting."],
      c: ["key","Say the shape before you run it. One pair of brackets for writing. Pairs or grid: decide."], on: ["plan"], o: {"mem":{"l":"The rules","c":["a selection","which shape, view or copy, twice, nan, empty?","five questions"],"hl":[2]}},
      f: [["plan","mem","good","which shape, view or copy, twice, nan, empty?"]], note: "a[1:3] view · a[mask] flat copy · a[[…]] copy in the shape of the index", m: ["a selection","which shape, view or copy, twice, nan, empty?","five questions"] },
  ],
  code: { title: 'PYTHON', name: "seats.py", lib: "numpy 2.1", src: `import numpy as np

prices = np.array([[90, 95, 95, 90], [60, 65, 65, 60], [30, 35, 35, 30]])

print("block       ", prices[:2, 1:3].tolist())
print("shapes      ", prices[1].shape, prices[1:2].shape, prices[:, 1].shape, prices[:, 1:2].shape, prices[:, 1][:, None].shape)

mask = prices > 60
print("above 60    ", prices[mask], "count", mask.sum(), "share", mask.mean())
print("middle class", prices[(prices >= 60) & (prices < 90)])
print("whole rows  ", prices[prices[:, 0] > 50].tolist())
try:
    prices[prices >= 60 and prices < 90]
except ValueError as e:
    print("with and     ValueError:", e)

print("pairs       ", prices[[0, 2], [1, 3]])
print("grid        ", prices[np.ix_([0, 2], [1, 3])].tolist())

guests, points = np.array(["Ada", "Ben", "Cleo", "Dan"]), np.array([40, 10, 30, 20])
print("by points   ", guests[np.argsort(points)[::-1]])
row, seat = np.unravel_index(prices.argmax(), prices.shape)
print("dearest seat", (int(row), int(seat)), "best per row", prices.argmax(axis=1))`, out: `block        [[95, 95], [65, 65]]
shapes       (4,) (1, 4) (3,) (3, 1) (3, 1)
above 60     [90 95 95 90 65 65] count 6 share 0.5
middle class [60 65 65 60]
whole rows   [[90, 95, 95, 90], [60, 65, 65, 60]]
with and     ValueError: The truth value of an array with more than one element is ambiguous. Use a.any() or a.all()
pairs        [95 30]
grid         [[95, 90], [35, 30]]
by points    ['Ada' 'Cleo' 'Dan' 'Ben']
dearest seat (0, 1) best per row [1 1 1]
` },
  codes: [{ title: 'PYTHON', name: "writing.py", lib: "numpy 2.1", src: `import numpy as np

def plan():
    return np.array([[90, 95, 95, 90], [60, 65, 65, 60], [30, 35, 35, 30]])

p = plan(); p[p > 60][:] = 0
print("chain with a mask     changed:", (p != plan()).any())
p = plan(); p[p > 60] = 0
print("one pair of brackets  changed:", (p != plan()).any(), p.tolist())
p = plan(); p[p[:, 0] > 50, 1] = 0
print("rows by mask, seat 1 ", p.tolist())

sold = np.zeros(3, dtype=int)
tickets = [0, 0, 2]
sold[tickets] += 1
print("\\nsold[tickets] += 1   ", sold)
print("bincount             ", np.bincount(tickets, minlength=3))
print("income per row       ", np.bincount(tickets, weights=[90, 95, 30], minlength=3))

a = np.array([1.0, np.nan, 3.0])
print("\\n== nan", a == np.nan, " isnan", np.isnan(a), " mean", a.mean(), " nanmean", np.nanmean(a))
nothing = plan()[plan() > 1000]
print("empty", nothing.shape, "sum", nothing.sum(), "max with initial", nothing.max(initial=0))
print("first True of a mask without one:", np.array([False, False]).argmax(), "(ask any() before)")`, out: `chain with a mask     changed: False
one pair of brackets  changed: True [[0, 0, 0, 0], [60, 0, 0, 60], [30, 35, 35, 30]]
rows by mask, seat 1  [[90, 0, 95, 90], [60, 0, 65, 60], [30, 35, 35, 30]]

sold[tickets] += 1    [1 0 1]
bincount              [2 0 1]
income per row        [185.   0.  30.]

== nan [False False False]  isnan [False  True False]  mean nan  nanmean 2.0
empty (0,) sum 0 max with initial 0
first True of a mask without one: 0 (ask any() before)
` }, { title: 'PYTHON', name: "select.py", src: `"""The three kinds of selection in plain Python: what happens behind the brackets."""

class Table:
    def __init__(self, rows): self.rows = [list(r) for r in rows]

    def __gt__(self, x): return [[v > x for v in r] for r in self.rows]          # a comparison gives a mask

    def __getitem__(self, key):
        if isinstance(key, list):                                                # a mask: always flat
            return [v for r, m in zip(self.rows, key) for v, hit in zip(r, m) if hit]
        rows, cols = key
        if isinstance(rows, list) and isinstance(cols, list):                    # two lists: pairs
            return [self.rows[i][j] for i, j in zip(rows, cols, strict=True)]
        pick = self.rows[rows] if isinstance(rows, slice) else [self.rows[rows]] # a number: one row …
        out = [r[cols] for r in pick]                                            # cols: a number or a slice
        return out if isinstance(rows, slice) else out[0]                        # … and its dimension disappears

    def __setitem__(self, mask, value):                                          # one access: writes into the original
        for r, m in zip(self.rows, mask):
            for j, hit in enumerate(m):
                if hit: r[j] = value

t = Table([[90, 95, 95, 90], [60, 65, 65, 60], [30, 35, 35, 30]])
print("block ", t[slice(0, 2), slice(1, 3)])
print("column", t[slice(None), 1])
print("mask  ", t[t > 60])
print("pairs ", t[[0, 2], [1, 3]])
t[t > 60][:] = [0]                  # writes into the list that __getitem__ returned
print("after the chain ", t.rows[0])
t[t > 60] = 0                       # __setitem__
print("after one access", t.rows[0])`, out: `block  [[95, 95], [65, 65]]
column [95, 65, 35]
mask   [90, 95, 95, 90, 65, 65]
pairs  [95, 30]
after the chain  [90, 95, 95, 90]
after one access [0, 0, 0, 0]
` }],
  quiz: [["Which shape has `a[:, 2]` if `a` has the shape (5, 4)?",["(5, 1)","(5,)","(1, 5)"],1,"A single number removes its dimension. `a[:, 2:3]` would keep it."],["`a[a > 0][0] = 9`: what happens to `a`?",["Nothing, a copy is changed","The first positive element becomes 9","An IndexError"],0,"The mask creates a copy, and the 9 is written into it."],["`n = np.zeros(3); n[[1, 1, 1]] += 1`. What is `n[1]`?",["3","0","1"],2,"Read once, add, write back three times the same. np.bincount counts correctly."]],
  cheat: ["`a[i, j]`, `a[1:3, ::2]`, `a[..., 0]`: slices give views.","A number removes the dimension, `a[:, 1:2]` keeps it, `a[:, None]` adds one.","Mask: `(a > 1) & (a < 5)`, `~mask`; `mask.sum()`, `mask.mean()`, `mask.any()`. Result flat, a copy.","`a[[2, 0]]`: any order, a copy. `a[[0, 2], [1, 3]]` = pairs, `a[np.ix_([0, 2], [1, 3])]` = grid.","Writing: `a[mask, col] = x` in ONE pair of brackets; `a[mask][…] = x` changes nothing.","Doubles: `np.bincount(i, weights=…, minlength=n)` or `np.add.at(a, i, x)`, not `a[i] += x`.","Places: `np.flatnonzero`, `np.argwhere`, `np.unravel_index(a.argmax(), a.shape)`; order: `b[np.argsort(a)]`.","`np.isnan(a)`, `np.nanmean`; empty selection: `.max(initial=0)` or `mask.any()`."],
}),
/* == end numpy-indexing == */
};
