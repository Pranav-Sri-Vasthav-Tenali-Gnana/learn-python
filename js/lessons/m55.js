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
/* == broadcasting == */
'broadcasting': lesson({
  min: 34,
  learn: ["Apply the broadcasting rule to any two shapes in your head","Combine a table with one value per column or per row","Use keepdims and None where a dimension is missing","Combine everything with everything without a loop","Recognise the two traps that give wrong results without an error","Estimate the memory of a broadcast before you run it"],
  met: ["Input", "Operation", "Result"],
  boxes: [["table","The table","db","3 stalls, 4 breads"],["small","The smaller one","doc","prices or discounts"],["rule","The rule","gear","from the right: equal or 1"],["out","The result","chart","the larger of each length"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Three stalls", h: "How do four prices meet twelve numbers?", 
      p: ["A baker has three market stalls and sells four kinds of bread. The table `sold` has the shape `(3, 4)`: one row per stall, one column per bread. The prices are a row of four numbers, shape `(4,)`. She wants to know the income per stall and bread, so each number has to be multiplied by the price of its column. In plain Python these are two nested loops. In NumPy she writes `sold * price`, although the two arrays do not have the same shape.",
          "That this works is no matter of course. Calculating element by element needs partners, and four prices are not enough for twelve cells. NumPy acts **as if** the row of prices were repeated for each stall. This stretching is called broadcasting, and there is exactly one rule for it. Whoever knows it writes short and fast code; whoever only tries until no error appears sooner or later gets a wrong result, since some mistakes run through without any message. We will see two of them."],
      c: ["key","Broadcasting stretches the smaller array until the shapes fit, by one fixed rule."], on: ["table"], o: {"mem":{"l":"Three stalls","c":["sold (3, 4) and price (4,)","the prices count for each row","income (3, 4)"],"hl":[2]}},
      f: [["table","mem","good","the prices count for each row"]], note: "income = sold * price", m: ["sold (3, 4) and price (4,)","the prices count for each row","income (3, 4)"] },
    { tag: "THEORY", n: "The rule", h: "When do two shapes fit?", 
      p: ["Write the two shapes one below the other, **aligned at the right**. If one is shorter, fill it up with ones on the left. Then compare column by column. Two lengths fit if they are equal or if one of them is 1. A length of 1 is stretched to the other one. If all columns fit, the result has the larger length in each. If a single one does not fit, there is a `ValueError`. That is the whole rule, for any number of dimensions.",
          "Try it: `(3, 4)` with `(4,)`. The short one becomes `(1, 4)`, then 4 meets 4, and 3 meets 1: the result is `(3, 4)`. And `(8, 1, 6, 1)` with `(7, 1, 5)`: from the right 1 and 5 give 5, 6 and 1 give 6, 1 and 7 give 7, 8 and nothing gives 8, so `(8, 7, 6, 5)`. A single number has the shape `()` and fits everything. You can ask without any data: `np.broadcast_shapes((3, 1), (1, 4))` returns `(3, 4)` or raises the error."],
      c: ["key","Align at the right, fill up with 1 on the left. Equal or 1: fits. Otherwise a ValueError."], on: ["rule"], o: {"mem":{"l":"The rule","c":["(3, 4) and (4,)","(4,) → (1, 4) → stretched to (3, 4)","the result is (3, 4)"],"hl":[2]}},
      f: [["rule","mem","good","(4,) → (1, 4) → stretched to (3, 4)"]], note: "np.broadcast_shapes((8, 1, 6, 1), (7, 1, 5))   # (8, 7, 6, 5)", m: ["(3, 4) and (4,)","(4,) → (1, 4) → stretched to (3, 4)","the result is (3, 4)"],
      table: [["first","second","result"],["(3, 4)","(4,)","(3, 4)"],["(3, 4)","(3, 1)","(3, 4)"],["(3, 4)","(3,)","ValueError"],["(3, 1)","(4,)","(3, 4)"],["(3, 4)","()","(3, 4)"]] },
    { tag: "CONCEPT", n: "One per column", h: "What does a flat row belong to?", 
      p: ["From the alignment at the right follows something you should learn by heart: a flat array `(n,)` always belongs to the **last** dimension. In a table these are the columns. So everything that has one value per column works directly: `sold * price`, or `sold - sold.mean(axis=0)`, which subtracts from every number the average of its bread. `mean(axis=0)` lets dimension 0, the stalls, disappear, and four averages remain, one per column. They fit.",
          "This is why tables in data work are built with one row per observation and one column per feature. Centring and scaling them is a one-liner: `(x - x.mean(axis=0)) / x.std(axis=0)`. The two reductions give `(features,)`, and both fit at the right. With pictures of the shape `(height, width, 3)` it is the same: a factor for each colour, `np.array([0.9, 1.0, 1.1])`, meets the last dimension, and the picture becomes warmer or colder. The colour channel stands last for this reason, too."],
      c: ["key","A flat array fits the last dimension: one value per column."], on: ["small"], o: {"mem":{"l":"One per column","c":["sold - sold.mean(axis=0)","(3, 4) with (4,)","each number against the average of its bread"],"hl":[2]}},
      f: [["small","mem","good","(3, 4) with (4,)"]], note: "(x - x.mean(axis=0)) / x.std(axis=0)   # standardise columns", m: ["sold - sold.mean(axis=0)","(3, 4) with (4,)","each number against the average of its bread"] },
    { tag: "PROBLEM", n: "One per row", h: "Why do three values not fit three rows?", 
      p: ["Now each stall gives a discount of its own: `discount = np.array([0, 1, 2])`, one value per row. The table has three rows, the array three values, and still `sold - discount` fails: *operands could not be broadcast together with shapes (3,4) (3,)*. Look at the rule: aligned at the right, 4 meets 3. NumPy does not search for the place where a 3 would fit. It would be guessing, and with a square table there would be two answers.",
          "So you have to say that the three values stand **upright**. `discount[:, None]` makes the shape `(3, 1)`: three rows, one column. Now 4 meets 1 and 3 meets 3, and the single column is stretched over the four breads. `discount.reshape(3, 1)` or `reshape(-1, 1)` does the same. Reading the error message is a skill of its own: the two shapes stand in it, so write them one below the other, aligned at the right, and you see at once which pair is guilty."],
      c: ["warn","A flat array never fits the rows by itself. One value per row needs the shape `(n, 1)`."], bad: ["small"], o: {"mem":{"l":"One per row","c":["sold - discount","(3, 4) with (3,): 4 meets 3","ValueError; with discount[:, None] it works"],"hl":[2]}},
      f: [["small","mem","bad","(3, 4) with (3,): 4 meets 3"]], note: "sold - discount[:, None]   # (3, 4) with (3, 1)", m: ["sold - discount","(3, 4) with (3,): 4 meets 3","ValueError; with discount[:, None] it works"] },
    { tag: "CONCEPT", n: "keepdims", h: "How do you avoid the missing dimension?", 
      p: ["The most frequent reason for a missing dimension is a reduction. The share of each bread in the sales of its stall is `sold / sold.sum(axis=1)`, one thinks. But `sum(axis=1)` removes dimension 1, `(3,)` is left, and 4 meets 3 again. You could repair it by `[:, None]`. Better is not to lose the dimension at all: `sold.sum(axis=1, keepdims=True)` has the shape `(3, 1)`. The dimension you added up over stays, with length 1, and that is exactly the length which can be stretched.",
          "The advantage shows with more than two dimensions. With `x.mean(axis=2, keepdims=True)` the result always fits `x`, no matter which axis you choose or how many there are. With `None` you would have to think each time where to put it. So make it a habit: if the result of a reduction is to meet the original again, write `keepdims=True`. The functions `min`, `max`, `std`, `any`, `argmax` and `np.linalg.norm` know it too."],
      c: ["key","If a reduction shall meet its original again: `keepdims=True`."], on: ["small"], o: {"mem":{"l":"keepdims","c":["sold.sum(axis=1, keepdims=True)","shape (3, 1) instead of (3,)","sold / total gives the shares"],"hl":[2]}},
      f: [["small","mem","good","shape (3, 1) instead of (3,)"]], note: "share = sold / sold.sum(axis=1, keepdims=True)", m: ["sold.sum(axis=1, keepdims=True)","shape (3, 1) instead of (3,)","sold / total gives the shares"] },
    { tag: "THEORY", n: "Stride 0", h: "Are the prices really copied?", 
      p: ["No. “Stretched” is only a way of speaking. From the lesson about the inside of an array you know the strides: how many bytes to go for the next element. For the stretched dimension NumPy sets the stride to **0**. Going to the next row means going 0 bytes further, so the same four prices are read again and again. `np.broadcast_to(price, (3, 4))` shows this view: it claims 96 bytes with `strides (0, 8)`, but there are only the 32 bytes of the original.",
          "Therefore `sold + price` is not only shorter than `sold + np.tile(price, (3, 1))` but also faster. For a table of 1,000 × 1,000 it was 3.8 against 6.7 ms on the test computer, because `tile` first writes a million numbers into memory. The view from `broadcast_to` is read-only, for one write would change the number in all the rows at once: *assignment destination is read-only*. Only the **result** needs memory of its own, and that can become a problem, as we will see."],
      c: ["key","Stretching costs nothing: a stride of 0 reads the same bytes again. Never use `tile` for it."], on: ["rule"], o: {"mem":{"l":"Stride 0","c":["np.broadcast_to(price, (3, 4))","strides (0, 8)","looks like 12 numbers, 4 exist"],"hl":[2]}},
      f: [["rule","mem","good","strides (0, 8)"]], note: "np.broadcast_to(price, (3, 4)).strides   # (0, 8)", m: ["np.broadcast_to(price, (3, 4))","strides (0, 8)","looks like 12 numbers, 4 exist"] },
    { tag: "CONCEPT", n: "Each with each", h: "How do you build a table out of two rows?", 
      p: ["If **both** arrays have a 1 at different places, both are stretched. `price[None, :]` has the shape `(1, 4)`, `amount[:, None]` the shape `(3, 1)`. Their product has the shape `(3, 4)` and contains every amount multiplied by every price: a table of prices for 1, 5 and 10 loaves. The left `None` may be left out, since missing dimensions are added at the left anyway: `amount[:, None] * price`.",
          "This pattern replaces two nested loops whenever each element of one set meets each element of another. Not only products: `x[:, None] - y` gives all differences, `x[:, None] == y` all comparisons, and `(x[:, None] == y).any(axis=1)` says for each x whether it occurs in y, although `np.isin` does that better. The columns tell from `amount`, the rows from `price`; if you mix them up, you get the table turned. Say it like this: *what stands upright decides about the rows*."],
      c: ["key","`a[:, None] * b` combines each element of a with each of b: shape (len(a), len(b))."], on: ["out"], o: {"mem":{"l":"Each with each","c":["amount (3, 1) with price (4,)","both are stretched","a table (3, 4) of all products"],"hl":[2]}},
      f: [["out","mem","good","both are stretched"]], note: "table = amount[:, None] * price", m: ["amount (3, 1) with price (4,)","both are stretched","a table (3, 4) of all products"] },
    { tag: "PROBLEM", n: "The square table", h: "Why was the result wrong without an error?", 
      p: ["The baker takes a fourth stall. Now `sold` has the shape `(4, 4)`, and in some old corner of the program stands `sold - sold.mean(axis=1)`, without `keepdims`. With three stalls this raised an error, and somebody would have repaired it. Now 4 meets 4, the rule is content, and the average of stall 0 is subtracted from **column** 0. Every number is wrong, and nobody says a word. The report looks plausible, because the averages are similar.",
          "Such mistakes appear when lengths are equal by chance: square tables, as many classes as samples, a test with 3 × 3 numbers. So test with shapes in which **all lengths differ**, for example `(3, 4)` and never `(3, 3)`. Check what must be true afterwards: when each row has been centred, `result.mean(axis=1)` must be 0 everywhere. And write the shape into a comment or an `assert sold.shape == (stalls, breads)` at the start of the function. It costs nothing and finds most of these errors at once."],
      c: ["warn","For square tables a forgotten `keepdims` gives wrong numbers instead of an error. Test with unequal lengths."], bad: ["out"], o: {"mem":{"l":"The square table","c":["(4, 4) minus mean(axis=1) of shape (4,)","the row averages meet the columns","wrong, no error"],"hl":[2]}},
      f: [["out","mem","bad","the row averages meet the columns"]], note: "assert np.allclose(centred.mean(axis=1), 0)", m: ["(4, 4) minus mean(axis=1) of shape (4,)","the row averages meet the columns","wrong, no error"] },
    { tag: "PROBLEM", n: "n becomes n × n", h: "Why is my error measure so large?", 
      p: ["The second silent trap is known from machine learning. The true values `y` have the shape `(1000,)`, the predictions from a model `(1000, 1)`, as many libraries return them. You calculate `((y - pred) ** 2).mean()`. One would like to see 1,000 differences. But the rule says: 1000 meets 1, 1 meets 1000, the result is `(1000, 1000)`. Each prediction is compared with **each** true value. The mean of the million numbers is a harmless-looking decimal, and the training simply does not get better.",
          "The sign is a program that suddenly takes much memory, or a loss that never falls below the variance of the data. Bring both to one shape before you calculate: `pred.squeeze(-1)` or `pred[:, 0]` removes the dimension, `y[:, None]` adds one. Avoid `squeeze()` without a number, for if there is only one sample, it removes this dimension as well. For functions that compare two arrays, `assert y.shape == pred.shape` in the first line is the best investment there is."],
      c: ["warn","`(n,)` with `(n, 1)` gives `(n, n)`. Compare the shapes before you compare the values."], bad: ["out"], o: {"mem":{"l":"n becomes n × n","c":["y (1000,) minus pred (1000, 1)","everything with everything","1,000,000 differences, a wrong mean"],"hl":[2]}},
      f: [["out","mem","bad","everything with everything"]], note: "assert y.shape == pred.shape", m: ["y (1000,) minus pred (1000, 1)","everything with everything","1,000,000 differences, a wrong mean"] },
    { tag: "CONCEPT", n: "Distances", h: "What do three dimensions look like?", 
      p: ["Five customers and three stalls stand on a map, each with x and y: `customers` is `(5, 2)`, `stalls` is `(3, 2)`. You want all 15 distances. So each customer has to meet each stall, but x only x and y only y. Put a 1 where the other one has its own dimension: `customers[:, None, :]` is `(5, 1, 2)`, `stalls` counts as `(1, 3, 2)`. The difference has the shape `(5, 3, 2)`: customer, stall, coordinate.",
          "Now add up over the last dimension: `np.sqrt((diff ** 2).sum(axis=-1))` gives `(5, 3)`, and `argmin(axis=1)` the nearest stall for each customer. Plan such expressions from the end. First write down the shape you want, `(customer, stall, coordinate)`, then give each array this order, with a 1 where it has nothing to say. This works for any problem with “each with each”, and it is a favourite question in interviews: distances of all points without a loop."],
      c: ["key","Write down the wanted shape first; every array gets a 1 for each dimension it does not have."], on: ["out"], o: {"mem":{"l":"Distances","c":["(5, 1, 2) minus (3, 2)","difference (5, 3, 2), sum over the last","distances (5, 3)"],"hl":[2]}},
      f: [["out","mem","good","difference (5, 3, 2), sum over the last"]], note: "diff = customers[:, None] - stalls", m: ["(5, 1, 2) minus (3, 2)","difference (5, 3, 2), sum over the last","distances (5, 3)"] },
    { tag: "PROBLEM", n: "Too large", h: "When does the memory explode?", 
      p: ["Broadcasting costs nothing for the inputs, but the **intermediate result** exists in full. For the distances between 5,000 points in space, `diff` has the shape `(5000, 5000, 3)`: 75 million decimals, 600 MB. The inputs together have 120 KB. With 50,000 points it would be 60 GB, and the program ends with a `MemoryError`. So multiply the lengths before you run it: number of elements times 8 bytes.",
          "There are three ways out. *Calculate differently*: |a − b|² = |a|² + |b|² − 2·a·b needs only the final table and a matrix product; that took 600 instead of 1,430 ms. Mind that rounding can give tiny negative numbers here, so put `np.maximum(…, 0)` in front of the root. *In blocks*: always 1,000 points against all, and keep only the minimum. *Another algorithm*: for nearest neighbours a tree, `scipy.spatial.cKDTree`, which does not calculate most of the distances at all."],
      c: ["warn","The stretched result needs memory for every element. Multiply the shape by 8 bytes before you run it."], bad: ["out"], o: {"mem":{"l":"Too large","c":["5,000 points, each with each, 3 coordinates","75,000,000 · 8 bytes","600 MB for an intermediate result"],"hl":[2]}},
      f: [["out","mem","bad","75,000,000 · 8 bytes"]], note: "d2 = (a**2).sum(1)[:, None] + (b**2).sum(1) - 2 * a @ b.T", m: ["5,000 points, each with each, 3 coordinates","75,000,000 · 8 bytes","600 MB for an intermediate result"] },
    { tag: "CONCEPT", n: "In place", h: "May the left side be stretched?", 
      p: ["No. `sold += extra` writes into `sold`, and an existing array cannot grow. The right side may be stretched to the shape of the left one, never the other way round. `row += table` therefore gives *non-broadcastable output operand with shape (4,) doesn't match the broadcast shape (3,4)*, although `row + table` works, since that creates a new array. The same holds for `out=` and for assignments: `table[:] = row` fills all the rows, `row[:] = table` fails.",
          "The type of the left side is fixed as well. `sold` contains whole numbers; `sold += 0.5` raises a `UFuncTypeError`, *Cannot cast ufunc 'add' output from dtype('float64') to dtype('int64')*. That is helpful, because otherwise the decimals would disappear silently. When does in-place pay off? With large arrays, because no new memory has to be fetched. But remember views: whoever has a slice of `sold` sees the change too, and so does the caller of your function."],
      c: ["key","Only the right side is stretched. Shape and type of the left side stay as they are."], on: ["out"], o: {"mem":{"l":"In place","c":["table += row works","row += table does not","non-broadcastable output operand"],"hl":[2]}},
      f: [["out","mem","good","row += table does not"]], note: "table[:] = row   # every row gets the same values", m: ["table += row works","row += table does not","non-broadcastable output operand"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["Write the shapes one below the other, aligned at the right. Equal or 1 fits, everything else is an error. A flat array belongs to the last dimension, so one value per row needs `[:, None]` or `keepdims=True`. Two arrays with a 1 at different places give each with each. Stretching costs no memory, but the result does. And two mistakes run without a message: the square table, and `(n,)` with `(n, 1)`.",
          "The baker now reads her program aloud: “sold times price, stall by bread with bread; minus discount, upright, one per stall; divided by the total, with the dimension kept.” Whoever can say the shapes like this makes hardly any mistakes. Whoever is unsure lets the computer check, with `np.broadcast_shapes` before and an `assert` after. The same rule holds in PyTorch, JAX and TensorFlow, so you learn it only once. The next lesson uses it all the time, for it shows how loops disappear altogether."],
      c: ["key","From the right: equal or 1. Say the shapes, assert the shapes."], on: ["rule"], o: {"mem":{"l":"The rules","c":["(stall, bread) · (bread,)","− (stall, 1)","/ (stall, 1): all fit"],"hl":[2]}},
      f: [["rule","mem","good","− (stall, 1)"]], note: "assert y.shape == pred.shape · keepdims=True · test with unequal lengths", m: ["(stall, bread) · (bread,)","− (stall, 1)","/ (stall, 1): all fit"] },
  ],
  code: { title: 'PYTHON', name: "stalls.py", lib: "numpy 2.1", src: `import numpy as np

sold = np.array([[10, 20, 30, 40], [12, 18, 33, 37], [8, 25, 28, 39]])      # (stall, bread)
price = np.array([4, 3, 2, 1])                                              # one per bread
discount = np.array([0, 1, 2])                                              # one per stall

print("income\\n", sold * price, sep="")
try:
    sold - discount
except ValueError as e:
    print("sold - discount:", e)
print("upright\\n", sold - discount[:, None], sep="")

total = sold.sum(axis=1)
kept = sold.sum(axis=1, keepdims=True)
print("totals", total.shape, kept.shape, " shares of stall 1:", (sold / kept)[1])

amount = np.array([1, 5, 10])
print("price list\\n", amount[:, None] * price, sep="")

view = np.broadcast_to(price, (3, 4))
print("stretched:", view.shape, "strides", view.strides, "shares memory:", np.shares_memory(view, price))
for a, b in [((3, 4), (4,)), ((3, 4), (3, 1)), ((3, 1), (4,)), ((8, 1, 6, 1), (7, 1, 5)), ((3, 4), (3,))]:
    try: print(f"  {str(a):13} {str(b):10} → {np.broadcast_shapes(a, b)}")
    except ValueError: print(f"  {str(a):13} {str(b):10} → does not fit")`, out: `income
[[40 60 60 40]
 [48 54 66 37]
 [32 75 56 39]]
sold - discount: operands could not be broadcast together with shapes (3,4) (3,) 
upright
[[10 20 30 40]
 [11 17 32 36]
 [ 6 23 26 37]]
totals (3,) (3, 1)  shares of stall 1: [0.12 0.18 0.33 0.37]
price list
[[ 4  3  2  1]
 [20 15 10  5]
 [40 30 20 10]]
stretched: (3, 4) strides (0, 8) shares memory: True
  (3, 4)        (4,)       → (3, 4)
  (3, 4)        (3, 1)     → (3, 4)
  (3, 1)        (4,)       → (3, 4)
  (8, 1, 6, 1)  (7, 1, 5)  → (8, 7, 6, 5)
  (3, 4)        (3,)       → does not fit
` },
  codes: [{ title: 'PYTHON', name: "traps.py", lib: "numpy 2.1", src: `import numpy as np

square = np.array([[1.0, 2, 3], [4, 5, 6], [7, 8, 9]])
wrong = square - square.mean(axis=1)                        # the averages of the rows meet the columns
right = square - square.mean(axis=1, keepdims=True)
print("wrong, no error:", wrong.tolist(), " row means", wrong.mean(axis=1))
print("right:          ", right.tolist(), " row means", right.mean(axis=1))

y = np.array([1.0, 2.0, 3.0, 4.0])
pred = np.array([[1.0], [2.0], [3.0], [4.0]])               # perfect predictions, shape (4, 1)
print("\\ny - pred has the shape", (y - pred).shape)
print("mean squared error:", ((y - pred) ** 2).mean(), " after squeeze:", ((y - pred.squeeze(-1)) ** 2).mean())

customers = np.array([[0, 0], [3, 4], [6, 8], [9, 1], [2, 9]])
stalls = np.array([[0, 1], [6, 6], [9, 0]])
diff = customers[:, None] - stalls                          # (customer, stall, coordinate)
dist = np.sqrt((diff ** 2).sum(axis=-1))
print("\\ndifference", diff.shape, " distances", dist.shape, " nearest stall", dist.argmin(axis=1))
d2 = (customers**2).sum(1)[:, None] + (stalls**2).sum(1) - 2 * customers @ stalls.T
print("other formula, same result:", np.allclose(np.sqrt(d2), dist))
print("5,000 points, 3 coordinates:", 5000 * 5000 * 3 * 8 // 10**6, "MB for the difference")

row = np.zeros(4)
try: row += np.ones((3, 4))
except ValueError as e: print("\\n", e, sep="")`, out: `wrong, no error: [[-1.0, -3.0, -5.0], [2.0, 0.0, -2.0], [5.0, 3.0, 1.0]]  row means [-3.  0.  3.]
right:           [[-1.0, 0.0, 1.0], [-1.0, 0.0, 1.0], [-1.0, 0.0, 1.0]]  row means [0. 0. 0.]

y - pred has the shape (4, 4)
mean squared error: 2.5  after squeeze: 0.0

difference (5, 3, 2)  distances (5, 3)  nearest stall [0 1 1 2 1]
other formula, same result: True
5,000 points, 3 coordinates: 600 MB for the difference

non-broadcastable output operand with shape (4,) doesn't match the broadcast shape (3,4)
` }, { title: 'PYTHON', name: "rule.py", src: `"""The broadcasting rule in plain Python: first the shapes, then the stretching by “stay where you are”."""
from itertools import product

def broadcast(*shapes):
    n = max(map(len, shapes))
    padded = [(1,) * (n - len(s)) + tuple(s) for s in shapes]                # fill up with ones on the left
    out = []
    for lengths in zip(*padded):
        large = {k for k in lengths if k != 1}
        if len(large) > 1: raise ValueError(f"does not fit: {' and '.join(map(str, shapes))}")
        out.append(large.pop() if large else 1)
    return tuple(out)

def strides(shape, target):
    """Steps in a flat list; a stretched dimension has the step 0."""
    steps, step = [], 1
    for n in reversed(shape):
        steps.insert(0, 0 if n == 1 else step)
        step *= n
    return [0] * (len(target) - len(shape)) + steps

def combine(f, a, sa, b, sb):
    shape = broadcast(sa, sb)
    ta, tb = strides(sa, shape), strides(sb, shape)
    at = lambda data, t, index: data[sum(i * s for i, s in zip(index, t))]
    return shape, [f(at(a, ta, i), at(b, tb, i)) for i in product(*map(range, shape))]

sold = [10, 20, 30, 40, 12, 18, 33, 37, 8, 25, 28, 39]
print("strides of (4,) in (3, 4):  ", strides((4,), (3, 4)))
print("strides of (3, 1) in (3, 4):", strides((3, 1), (3, 4)))
print("times price   ", *combine(lambda x, y: x * y, sold, (3, 4), [4, 3, 2, 1], (4,)))
print("minus discount", *combine(lambda x, y: x - y, sold, (3, 4), [0, 1, 2], (3, 1)))
print("each with each", *combine(lambda x, y: x * y, [1, 5, 10], (3, 1), [4, 3, 2, 1], (4,)))
try: combine(max, sold, (3, 4), [0, 1, 2], (3,))
except ValueError as e: print(e)`, out: `strides of (4,) in (3, 4):   [0, 1]
strides of (3, 1) in (3, 4): [1, 0]
times price    (3, 4) [40, 60, 60, 40, 48, 54, 66, 37, 32, 75, 56, 39]
minus discount (3, 4) [10, 20, 30, 40, 11, 17, 32, 36, 6, 23, 26, 37]
each with each (3, 4) [4, 3, 2, 1, 20, 15, 10, 5, 40, 30, 20, 10]
does not fit: (3, 4) and (3,)
` }],
  quiz: [["Which shape has the result of (5, 1) and (3,)?",["It is an error","(5, 3)","(5, 1)"],1,"Aligned at the right 1 meets 3, and 5 meets the added 1."],["`x` has the shape (6, 4). How do you subtract from each row its own mean?",["x - x.mean(axis=0)","x - x.mean(axis=1)","x - x.mean(axis=1, keepdims=True)"],2,"One value per row needs the shape (6, 1)."],["`y` is (100,), `p` is (100, 1). What is `y - p`?",["An array (100, 100)","An array (100,)","A ValueError"],0,"Everything with everything. That is the trap of many error measures."]],
  cheat: ["Rule: align the shapes at the right, fill up with 1 on the left; equal or 1 fits.","`(n,)` belongs to the last dimension: one value per column.","One value per row: `v[:, None]`, or `a.sum(axis=1, keepdims=True)`.","Each with each: `a[:, None] * b` → `(len(a), len(b))`.","Distances: `np.sqrt(((a[:, None] - b) ** 2).sum(-1))`.","Silent traps: square tables without `keepdims`; `(n,)` with `(n, 1)` → `(n, n)`.","Stretching is free (stride 0), the result is not: number of elements × 8 bytes.","In place only the right side is stretched. Check: `np.broadcast_shapes(…)`, `assert a.shape == b.shape`."],
}),
/* == end broadcasting == */
/* == vectorisation == */
'vectorisation': lesson({
  min: 35,
  learn: ["Say what a ufunc is and why it is fast","Choose the right axis without trying","Replace if and else by where, maximum and searchsorted","Build running totals and moving averages without a loop","Read and write an einsum expression","Recognise the cases in which a loop is better"],
  met: ["Input", "Operation", "Result"],
  boxes: [["loop","The loop","clock","one ride at a time"],["ufunc","The ufunc","bolt","all rides in compiled code"],["axis","The axis","layers","which dimension disappears"],["tmp","In between","db","arrays nobody sees"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "A million rides", h: "How do you write the bill without a loop?", 
      p: ["A city rents out bicycles. A ride costs 1.50 euros, and from the 31st minute on 10 cents more for each minute. The rides of one year stand in an array: 4, 12, 31, 65, 8 minutes and so on, a million of them. In Python you write a loop with an `if`: if the ride is at most 30 minutes, 1.50, otherwise 1.50 plus the rest. On the test computer this took 335 ms.",
          "**Vectorising** means saying the same for all the rides at once: `1.5 + 0.1 * np.maximum(minutes - 30, 0)`. That took 18 ms. No `for` and no `if` is left. The loop has not vanished; it has moved into compiled code. The difficulty is seldom the speed but the way of thinking: no longer “what do I do with this ride?” but “what do I do with the column?”. This lesson collects the building blocks for it, and at the end the cases in which a loop is the better choice."],
      c: ["key","Vectorising: describe the calculation for the whole array, and let compiled code do the loop."], on: ["loop"], o: {"mem":{"l":"A million rides","c":["1,000,000 rides","loop 335 ms, array expression 18 ms","the same sum"],"hl":[2]}},
      f: [["loop","mem","good","loop 335 ms, array expression 18 ms"]], note: "cost = 1.5 + 0.1 * np.maximum(minutes - 30, 0)", m: ["1,000,000 rides","loop 335 ms, array expression 18 ms","the same sum"] },
    { tag: "THEORY", n: "The ufunc", h: "What happens behind the plus sign?", 
      p: ["`a + b` calls `np.add`. This is a **universal function**, a ufunc: a function that works element by element and has a finished loop in C for each combination of types. NumPy looks at the types once, chooses the loop, sets up broadcasting and starts. Within the loop there are no type checks and no Python objects, and modern processors add several numbers with one instruction (SIMD). `np.sqrt`, `np.maximum`, `np.isnan` and all comparisons are ufuncs as well.",
          "Every ufunc with two inputs has methods. `np.add.reduce(a)` puts the plus between all elements, which is the sum. `np.maximum.accumulate(a)` keeps the intermediate results: `[3, 1, 4, 2]` becomes `[3, 3, 4, 4]`, the highest value so far. `np.multiply.outer(a, b)` combines each with each, and `np.add.at` you know from counting. So the functions of `math` do not help here: `math.sqrt` accepts one number, not an array."],
      c: ["key","A ufunc has a C loop per type. `reduce`, `accumulate` and `outer` come for free."], on: ["ufunc"], o: {"mem":{"l":"The ufunc","c":["np.maximum.accumulate([3, 1, 4, 2])","keeps each intermediate result","[3 3 4 4], the record so far"],"hl":[2]}},
      f: [["ufunc","mem","good","keeps each intermediate result"]], note: "np.add.reduce(a) == a.sum()", m: ["np.maximum.accumulate([3, 1, 4, 2])","keeps each intermediate result","[3 3 4 4], the record so far"] },
    { tag: "CONCEPT", n: "The axis", h: "Which number do I write for axis?", 
      p: ["A table has the shape `(3, 4)`: three stations, four weekdays. `rides.sum(axis=0)` gives four numbers, `rides.sum(axis=1)` three. Many people try until it fits. There is a sentence that always works: **the axis you name disappears**. From `(3, 4)` with `axis=0` the 3 disappears, and `(4,)` is left: one sum per day, over all stations. With `axis=1` the 4 disappears, and there is one sum per station.",
          "So do not think of “row by row” or “downwards”, for that becomes confusing with three dimensions. Think of the shape. With `(year, station, day)` and the question “total per station” the years and the days shall disappear: `sum(axis=(0, 2))`. Negative numbers count from the back, and `axis=-1` means the last dimension for any number of dimensions. The rule holds for `mean`, `max`, `any`, `argmax`. For `cumsum` and `sort` nothing disappears: there the axis is the direction in which one walks."],
      c: ["key","The axis you name disappears from the shape."], on: ["axis"], o: {"mem":{"l":"The axis","c":["rides (3, 4).sum(axis=0)","the 3 disappears","(4,): one sum per day"],"hl":[2]}},
      f: [["axis","mem","good","the 3 disappears"]], note: "rides.sum(axis=(0, 2))   # (year, station, day) → (station,)", m: ["rides (3, 4).sum(axis=0)","the 3 disappears","(4,): one sum per day"],
      table: [["expression on (3, 4)","shape","meaning"],["sum()","()","everything"],["sum(axis=0)","(4,)","per column"],["sum(axis=1)","(3,)","per row"],["sum(axis=1, keepdims=True)","(3, 1)","per row, fits the table again"],["cumsum(axis=1)","(3, 4)","running total along the row"]] },
    { tag: "CONCEPT", n: "if and else", h: "Where does the condition go?", 
      p: ["An `if` chooses for one element. For all of them there is `np.where(condition, a, b)`: where the condition is true, the value comes from `a`, otherwise from `b`. The bill becomes `np.where(minutes <= 30, 1.5, 1.5 + 0.1 * (minutes - 30))`. It reads almost like the sentence in the price list. `a` and `b` may be arrays or single numbers, and all three are stretched by broadcasting.",
          "Often it is even simpler. Many conditions are hidden minima and maxima: “the minutes above 30, but never less than 0” is `np.maximum(minutes - 30, 0)`. “At most 20 euros” is `np.minimum(cost, 20)`, and both limits together are `np.clip(x, low, high)`. A condition can also be multiplied, since `True` counts as 1: `cost + 5 * (minutes > 720)` adds a fee of 5 euros only for rides of more than twelve hours. Mind the names: `np.maximum` compares two arrays, `np.max` looks for the largest value of one."],
      c: ["key","`if … else` becomes `np.where`; limits become `maximum`, `minimum` or `clip`."], on: ["ufunc"], o: {"mem":{"l":"if and else","c":["minutes = [4, 31, 65]","maximum(minutes − 30, 0) = [0, 1, 35]","cost [1.5, 1.6, 5.0]"],"hl":[2]}},
      f: [["ufunc","mem","good","maximum(minutes − 30, 0) = [0, 1, 35]"]], note: "np.where(minutes <= 30, 1.5, 1.5 + 0.1 * (minutes - 30))", m: ["minutes = [4, 31, 65]","maximum(minutes − 30, 0) = [0, 1, 35]","cost [1.5, 1.6, 5.0]"] },
    { tag: "PROBLEM", n: "Both sides run", h: "Why does where warn about division by zero?", 
      p: ["You calculate the speed, kilometres by hours, and some rides lasted 0 minutes. You think of it: `np.where(hours > 0, km / hours, 0)`. The result is right, and still there is a warning: *invalid value encountered in divide* for 0 / 0, or *divide by zero* if the kilometres were not 0. `np.where` is an ordinary function. Python calculates **all arguments first**, so the division has been done for all rides, also for those that are thrown away later. An `if` protects what stands behind it, `np.where` does not.",
          "Mostly this is only noise, but not always: a costly calculation is done for everybody, and a function that raises an error raises it. The clean way for a division is to calculate only where it is allowed: `np.divide(km, hours, out=np.zeros_like(km), where=hours > 0)`. Here `where=` is a parameter of the ufunc, and the places left out keep the value from `out`. **Never leave out** `out=`: then the array is not initialised, and chance numbers from memory stand there."],
      c: ["warn","`np.where` calculates both sides completely. To skip elements use `where=` together with `out=`."], bad: ["ufunc"], o: {"mem":{"l":"Both sides run","c":["np.where(h > 0, km / h, 0)","km / h is calculated before","right values, but a warning"],"hl":[2]}},
      f: [["ufunc","mem","bad","km / h is calculated before"]], note: "np.divide(km, hours, out=np.zeros_like(km), where=hours > 0)", m: ["np.where(h > 0, km / h, 0)","km / h is calculated before","right values, but a warning"] },
    { tag: "CONCEPT", n: "Several levels", h: "What if there are five price classes?", 
      p: ["Up to 15 minutes “short”, up to 30 “normal”, up to 60 “long”, above that “tour”. Nested `np.where` calls soon become unreadable. `np.select([minutes <= 15, minutes <= 30, minutes <= 60], [0, 1, 2], default=3)` goes through the conditions like an `elif` chain: the first one that is true counts. It is right for any kind of conditions, but again everything is calculated.",
          "If the levels are limits on **one** scale, there is something better: `np.searchsorted([15, 30, 60], minutes)`. It finds the place of each value in a sorted list by halving the range, so even a thousand levels cost only ten steps per ride. The result is a number from 0 to 3, and with it you pick from a table: `prices[level]`. A lookup replaces the calculation. Check the edges: by default a ride of exactly 15 minutes belongs to level 0; with `side=\"right\"` it would already be level 1."],
      c: ["key","Any conditions: `np.select`. Limits on one scale: `np.searchsorted` and a table."], on: ["ufunc"], o: {"mem":{"l":"Several levels","c":["minutes = [4, 15, 16, 65]","searchsorted([15, 30, 60], …)","levels [0 0 1 3]"],"hl":[2]}},
      f: [["ufunc","mem","good","searchsorted([15, 30, 60], …)"]], note: "price = np.array([1.0, 1.5, 3.0, 8.0])[np.searchsorted([15, 30, 60], minutes)]", m: ["minutes = [4, 15, 16, 65]","searchsorted([15, 30, 60], …)","levels [0 0 1 3]"] },
    { tag: "CONCEPT", n: "Neighbours", h: "How do you use the value before?", 
      p: ["Many loops remember something: the running total, the previous value, the last seven days. For these there are fixed patterns. `np.cumsum(x)` gives all running totals. `np.diff(x)` gives the differences between neighbours, one element fewer than before. Behind it stands a trick with two slices: `x[1:] - x[:-1]`, the array against itself, moved by one. With it you find changes: `np.flatnonzero(state[1:] != state[:-1]) + 1` gives all places where the state changes.",
          "From running totals you get moving sums without adding up again for each window. The sum of the elements 5 to 11 is the running total up to 11 minus the one up to 4. So `c = np.cumsum(np.r_[0, x])`, and `c[7:] - c[:-7]` are all the sums over seven days, no matter how long the window is. For the average divide by 7. With decimals small rounding errors add up in very long rows; `np.lib.stride_tricks.sliding_window_view(x, 7).mean(axis=1)` avoids them and is slower."],
      c: ["key","Neighbours: `x[1:] - x[:-1]`. Windows: differences of running totals."], on: ["axis"], o: {"mem":{"l":"Neighbours","c":["x = [3, 1, 4, 2], window 2","c = [0, 3, 4, 8, 10], c[2:] − c[:-2]","[4 5 6]"],"hl":[2]}},
      f: [["axis","mem","good","c = [0, 3, 4, 8, 10], c[2:] − c[:-2]"]], note: "c = np.cumsum(np.r_[0, x]); c[7:] - c[:-7]", m: ["x = [3, 1, 4, 2], window 2","c = [0, 3, 4, 8, 10], c[2:] − c[:-2]","[4 5 6]"] },
    { tag: "PROBLEM", n: "np.vectorize", h: "Why is it not faster?", 
      p: ["The name promises everything: write a function for one ride, put `np.vectorize` around it, done. `np.vectorize(price)(minutes)` really does accept arrays. But it took 378 ms on the test computer, more than the loop with 335. It calls your Python function for each element, with all the costs of a call. The documentation says so openly: it is there for convenience, not for speed. The same holds for `np.apply_along_axis`, for `np.fromiter` with a generator, and for `apply` in pandas.",
          "There is one more trap in it. The type of the result comes from the **first** element. If the function returns the whole number 0 for the first ride, the result is an array of whole numbers, and all the later prices are cut off to full euros, without a message. If you must use it, give `otypes=[float]`. The test for real vectorising is simple: does a Python function of yours run once, or a million times?"],
      c: ["warn","`np.vectorize` is a loop in Python with a nice name, and the first result decides about the type."], bad: ["loop"], o: {"mem":{"l":"np.vectorize","c":["np.vectorize(f)([0, 65]) with f(0) = 0 and f(65) = 5.5","type from the first result: int","[0 5], the 0.5 is gone"],"hl":[2]}},
      f: [["loop","mem","bad","type from the first result: int"]], note: "np.vectorize(f, otypes=[float])", m: ["np.vectorize(f)([0, 65]) with f(0) = 0 and f(65) = 5.5","type from the first result: int","[0 5], the 0.5 is gone"] },
    { tag: "CONCEPT", n: "einsum", h: "How do you say which index meets which?", 
      p: ["Sometimes you need sums of products along certain dimensions, and thinking about `T`, `[:, None]` and `axis` becomes tedious. `np.einsum` lets you name the dimensions by letters. `np.einsum(\"sd,d->s\", rides, price)` reads like this: `rides` has the dimensions station and day, `price` has day, and I want one number per station. A letter that appears in both is multiplied together. A letter that is **missing on the right** is added up.",
          "With this one rule you can write almost everything: `\"ij->ji\"` turns a table, `\"ij->j\"` adds up the columns, `\"ij,jk->ik\"` is the matrix product, `\"ij,ij->i\"` multiplies row by row and adds up, `\"ii\"` is the sum of the diagonal. It is readable even with four dimensions, for the letters say what is meant. For large plain matrix products `@` is better, as it uses highly tuned libraries: 0.3 against 4.2 ms for 200 × 300 times 300 × 250. With three or more arrays give `optimize=True`."],
      c: ["key","Same letter: multiply. Letter missing on the right: add up."], on: ["axis"], o: {"mem":{"l":"einsum","c":["einsum(\"sd,d->s\", rides, price)","d is missing on the right","income per station"],"hl":[2]}},
      f: [["axis","mem","good","d is missing on the right"]], note: "np.einsum(\"ij,ij->i\", a, b)   # dot product of each pair of rows", m: ["einsum(\"sd,d->s\", rides, price)","d is missing on the right","income per station"] },
    { tag: "THEORY", n: "In between", h: "Which arrays does nobody see?", 
      p: ["`a * 2 + 1` creates two arrays: first `a * 2`, then the result. With ten million decimals each has 80 MB. The memory has to be fetched from the operating system, filled, and given back. The processor waits for the memory, not for the calculation. Such intermediate arrays are the reason why a long expression over large data is slower than one expects, and why the memory suddenly reaches three times the size of the data.",
          "If a line is worth it, write into existing memory: `np.multiply(a, 2, out=buffer)`, then `np.add(buffer, 1, out=buffer)`. This took 18 instead of 47 ms. `buffer += 1` does the same. An alternative without ugly code are **blocks**: work through 100,000 elements at a time, so that everything fits into the fast cache of the processor. The package `numexpr` does this for whole expressions, and pandas uses it if it is installed. But measure first: with small arrays none of this pays off."],
      c: ["key","Every operation creates an array. For very large data reuse memory with `out=` or work in blocks."], on: ["tmp"], o: {"mem":{"l":"In between","c":["a * 2 + 1 with 10 million numbers","47 ms, two new arrays","18 ms with out=buffer"],"hl":[2]}},
      f: [["tmp","mem","good","47 ms, two new arrays"]], note: "np.multiply(a, 2, out=buf); np.add(buf, 1, out=buf)", m: ["a * 2 + 1 with 10 million numbers","47 ms, two new arrays","18 ms with out=buffer"] },
    { tag: "TRADE-OFF", n: "When a loop wins", h: "What does not fit into this form?", 
      p: ["Three cases. First, **state**: each step depends on the result of the step before, and with a condition in it. An account that may never fall below zero: `balance = max(balance + x, 0)`. There is no ready ufunc for it, and tricks become unreadable. Second, **small** arrays. Each NumPy call costs about a microsecond before the first number is calculated. Creating and adding up 100,000 arrays of three numbers took 338 ms, `sum` over lists 21. Third, **stopping early**: `any(x > limit for x in data)` stops at the first hit, a mask always looks at everything.",
          "For the first case there is Numba: `@numba.njit` over the loop translates it into machine code, and it then runs as quickly as NumPy, state and all. Cython, or Rust by PyO3, are the larger tools. Often a mixture is best too: a Python loop over 50 stations, and within it arrays with a million rides. The loop itself then costs nothing. Vectorise the **inner**, long direction, not each and every loop."],
      c: ["key","State, tiny arrays and stopping early are cases for a loop, or for Numba."], on: ["loop"], o: {"mem":{"l":"When a loop wins","c":["balance = max(balance + x, 0)","each step needs the one before","a loop, compiled by Numba if it is slow"],"hl":[2]}},
      f: [["loop","mem","good","each step needs the one before"]], note: "for station in stations: total[station] = cost[where == station].sum()", m: ["balance = max(balance + x, 0)","each step needs the one before","a loop, compiled by Numba if it is slow"] },
    { tag: "INTERVIEW", n: "Step by step", h: "How do you get from the loop to the expression?", 
      p: ["In an interview you are given a loop and shall vectorise it. Say the shapes first: “minutes is a flat array with n rides, the result has n prices.” Then go through the body of the loop line by line and ask what each one is. A formula for one element: write it for the array. An `if`: `where`, `maximum` or a mask. A sum: a reduction with an axis. An entry in a table: fancy indexing. The value before: `diff`, `cumsum` or two slices. A second loop inside: `[:, None]` or `einsum`.",
          "Then check with a **small** example that the loop and the new version agree, with `np.allclose`, and include the borders: exactly 30 minutes, 0 minutes, an empty array. Keep the loop in the tests, for it is the readable description of what is meant. And say what you would do if it got too large: blocks. An answer that names the shapes, compares and knows the limit is worth more than a clever one-liner."],
      c: ["key","Shapes first, then one pattern per line of the loop, then compare with the loop."], on: ["ufunc"], o: {"mem":{"l":"Step by step","c":["if, sum, table, previous value, inner loop","where, axis, a[i], cumsum, [:, None]","one expression"],"hl":[2]}},
      f: [["ufunc","mem","good","where, axis, a[i], cumsum, [:, None]"]], note: "assert np.allclose(fast(minutes), [slow(m) for m in minutes])", m: ["if, sum, table, previous value, inner loop","where, axis, a[i], cumsum, [:, None]","one expression"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["Describe the calculation for the whole column. Operators are ufuncs with a compiled loop for each type. The axis you name disappears. An `if` becomes `where`, a limit becomes `maximum` or `clip`, levels become `searchsorted`, and a memory of the past becomes `cumsum` or `diff`. `np.where` calculates both sides, and `np.vectorize` is only a loop. If state, tiny arrays or an early stop are in the game, a loop is right.",
          "The city now calculates the bill of a year in 18 ms, the income per station with one `einsum`, and the seven-day sums with two running totals. Only one loop has stayed: the customer accounts that must not fall below zero. It stands there openly, with a comment. That is no defeat. Good NumPy code is not code without loops but code in which the long loops run in compiled form. The last lesson of this module brings chance and equations into play."],
      c: ["key","Whole columns, named axes, compiled inner loops, and an honest loop where one is needed."], on: ["ufunc"], o: {"mem":{"l":"The rules","c":["a loop over a million elements","which pattern is each line?","one expression, checked against the loop"],"hl":[2]}},
      f: [["ufunc","mem","good","which pattern is each line?"]], note: "if → where · limit → maximum · levels → searchsorted · before → cumsum", m: ["a loop over a million elements","which pattern is each line?","one expression, checked against the loop"] },
  ],
  code: { title: 'PYTHON', name: "bill.py", lib: "numpy 2.1", src: `import numpy as np

minutes = np.array([4, 12, 30, 31, 65, 8])

def one(m):                                                       # the readable version, kept for the comparison
    return 1.5 if m <= 30 else 1.5 + 0.1 * (m - 30)

cost = 1.5 + 0.1 * np.maximum(minutes - 30, 0)
print("cost    ", cost.round(2))
print("where   ", np.where(minutes <= 30, 1.5, 1.5 + 0.1 * (minutes - 30)).round(2))
print("agrees with the loop:", np.allclose(cost, [one(m) for m in minutes]))

level = np.searchsorted([15, 30, 60], minutes)
print("level   ", level, "→", np.array(["short", "normal", "long", "tour"])[level])

rides = np.array([[3, 5, 2, 4], [4, 0, 6, 1], [1, 1, 1, 9]])          # (station, day)
price = np.array([1, 2, 3, 1])                                       # one per day
print("\\nper day  axis=0", rides.sum(axis=0), "  per station axis=1", rides.sum(axis=1))
print("einsum sd,d->s ", np.einsum("sd,d->s", rides, price), " same as @:", rides @ price)
print("record so far  ", np.maximum.accumulate(rides.sum(axis=0)))

x = np.array([3, 1, 4, 2, 6])
c = np.cumsum(np.r_[0, x])
print("\\nrunning totals ", c, " sums of 3 days", c[3:] - c[:-3], " differences", np.diff(x))
state = np.array([0, 0, 1, 1, 1, 0])
print("state changes at", np.flatnonzero(state[1:] != state[:-1]) + 1)`, out: `cost     [1.5 1.5 1.5 1.6 5.  1.5]
where    [1.5 1.5 1.5 1.6 5.  1.5]
agrees with the loop: True
level    [0 0 1 2 3 0] → ['short' 'short' 'normal' 'long' 'tour' 'short']

per day  axis=0 [ 8  6  9 14]   per station axis=1 [14 11 12]
einsum sd,d->s  [23 23 15]  same as @: [23 23 15]
record so far   [ 8  8  9 14]

running totals  [ 0  3  4  8 10 16]  sums of 3 days [ 8  7 12]  differences [-2  3 -2  4]
state changes at [2 5]
` },
  codes: [{ title: 'PYTHON', name: "traps.py", lib: "numpy 2.1", src: `import warnings
import numpy as np

km, hours = np.array([5.0, 0.0, 12.0]), np.array([0.5, 0.0, 1.0])
with warnings.catch_warnings(record=True) as seen:
    warnings.simplefilter("always")
    speed = np.where(hours > 0, km / hours, 0)                     # km / hours runs for ALL the rides
print("where:", speed, " warning:", seen[0].message)
print("divide with where= and out=:", np.divide(km, hours, out=np.zeros_like(km), where=hours > 0))

calls = 0
def price(m):
    global calls
    calls += 1
    return 0 if m == 0 else 1.5 + 0.1 * max(m - 30, 0)             # 0 is an int, the others are floats

r = np.vectorize(price, otypes=[float])(np.array([0, 10, 65]))
print("\\nvectorize called Python", calls, "times:", r)
print("type from the first result:", np.vectorize(price)(np.array([0, 10, 65])), " with otypes:", r)

def account(moves):                                               # state: every step needs the one before
    balance, out = 0, []
    for x in moves:
        balance = max(balance + x, 0)
        out.append(balance)
    return out
moves = [5, -8, 3, -1]
print("\\nnever below zero:", account(moves), " cumsum with maximum afterwards:", np.maximum(np.cumsum(moves), 0))`, out: `where: [10.  0. 12.]  warning: invalid value encountered in divide
divide with where= and out=: [10.  0. 12.]

vectorize called Python 3 times: [0.  1.5 5. ]
type from the first result: [0 1 5]  with otypes: [0.  1.5 5. ]

never below zero: [5, 0, 3, 2]  cumsum with maximum afterwards: [5 0 0 0]
` }, { title: 'PYTHON', name: "mini_einsum.py", src: `"""einsum in plain Python: the letters say which loops there are, and what is missing on the right is added up."""
from itertools import product
from math import prod

def einsum(spec, *arrays):
    left, right = spec.split("->")
    terms, size = left.split(","), {}
    for term, a in zip(terms, arrays, strict=True):                       # the length of each letter
        for letter in term:
            if size.setdefault(letter, len(a)) != len(a): raise ValueError(f"{letter}: {size[letter]} and {len(a)}")
            a = a[0]
    letters = "".join(size)
    total = {}
    for index in product(*(range(size[k]) for k in letters)):             # one loop per letter
        at = dict(zip(letters, index))
        def value(term, a):
            for k in term: a = a[at[k]]
            return a
        key = tuple(at[k] for k in right)
        total[key] = total.get(key, 0) + prod(value(t, a) for t, a in zip(terms, arrays))
    def build(prefix, rest):                                               # back to nested lists
        return [build(prefix + (i,), rest[1:]) for i in range(size[rest[0]])] if rest else total[prefix]
    return build((), right)

rides, price = [[3, 5, 2, 4], [4, 0, 6, 1]], [1, 2, 3, 1]
print("income per station sd,d->s ", einsum("sd,d->s", rides, price))
print("sum per day        sd->d   ", einsum("sd->d", rides))
print("turned             sd->ds  ", einsum("sd->ds", rides))
a, b = [[1, 2], [3, 4]], [[5, 6], [7, 8]]
print("matrix product     ij,jk->ik", einsum("ij,jk->ik", a, b))
print("row with row       ij,ij->i ", einsum("ij,ij->i", a, b))
print("diagonal           ii->     ", einsum("ii->", a))
try: einsum("sd,d->s", rides, [1, 2])
except ValueError as e: print("wrong length:", e)`, out: `income per station sd,d->s  [23, 23]
sum per day        sd->d    [7, 5, 8, 5]
turned             sd->ds   [[3, 4], [5, 0], [2, 6], [4, 1]]
matrix product     ij,jk->ik [[19, 22], [43, 50]]
row with row       ij,ij->i  [17, 53]
diagonal           ii->      5
wrong length: d: 4 and 2
` }],
  quiz: [["`a` has the shape (5, 7, 2). Which shape has `a.sum(axis=1)`?",["(5, 2)","(7, 2)","(5, 7)"],0,"The axis you name disappears."],["What is true for `np.vectorize(f)`?",["It translates f into machine code","It calls f once for each element","It calls f once with the whole array"],1,"It is a loop in Python with broadcasting around it."],["`np.where(x > 0, np.log(x), 0)` warns for x = 0. Why?",["where checks the condition too late","0 is not allowed as a value","np.log(x) is calculated for all elements before where is called"],2,"Arguments are evaluated first. Use where= and out= of the ufunc."]],
  cheat: ["`if/else` → `np.where(c, a, b)`; limits → `np.maximum(x, 0)`, `np.minimum`, `np.clip`.","Levels: `table[np.searchsorted(limits, x)]`; any conditions: `np.select([...], [...], default=…)`.","The axis you name disappears: `(3, 4).sum(axis=0)` → `(4,)`. With `keepdims=True` it stays as 1.","Neighbours: `np.diff`, `x[1:] - x[:-1]`; windows: `c = np.cumsum(np.r_[0, x]); c[n:] - c[:-n]`.","`np.einsum(\"sd,d->s\", a, b)`: same letter = multiply, missing on the right = add up. Matrix product: `@`.","Division: `np.divide(a, b, out=np.zeros_like(a), where=b != 0)`. `np.where` calculates both sides.","`np.vectorize`, `apply_along_axis` = Python loops. Memory: `out=`, `+=`, blocks.","A loop is right for state, tiny arrays, early stop. Slow then? `numba.njit`."],
}),
/* == end vectorisation == */
/* == numpy-random-linalg == */
'numpy-random-linalg': lesson({
  min: 36,
  learn: ["Create random numbers with a Generator and repeat an experiment","Give parallel workers streams that do not overlap","Estimate a probability by simulation and say how accurate it is","Use matmul, and tell it from the product of the elements","Solve equations and fit a line without calculating an inverse","Recognise numerical instability and rewrite the formula"],
  met: ["Input", "Operation", "Result"],
  boxes: [["rng","The Generator","gear","a stream of numbers"],["sim","The simulation","chart","many tries, one mean"],["mat","The matrix","graph","a machine for vectors"],["num","The rounding","shield","16 digits, no more"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "A small café", h: "What do chance and equations have in common?", 
      p: ["A café wants to know two things. How many cakes must it bake so that they are enough on 95 of 100 days? Nobody knows tomorrow's guests, but one can **simulate** ten thousand days and count. And on an old receipt the single prices are missing: two coffees and a cake cost 11 euros, a coffee and three cakes 13. What does a coffee cost? That is a small **system of equations**. For both questions NumPy has a tool: `np.random` and `np.linalg`.",
          "They have more in common than you think. Both work on whole arrays, both are the base of statistics and machine learning, and both have the same enemy: results that *look* right. A simulation that cannot be repeated is no proof. An equation solved carelessly gives numbers with eight digits, of which none is right. This lesson shows the few habits that prevent it: a generator with a seed, `solve` instead of `inv`, and a look at the size of the numbers."],
      c: ["key","Simulate what is uncertain, solve what is linear, and check both."], on: ["sim"], o: {"mem":{"l":"A small café","c":["2 coffees + 1 cake = 11, 1 coffee + 3 cakes = 13","np.linalg.solve","coffee 4, cake 3"],"hl":[2]}},
      f: [["sim","mem","good","np.linalg.solve"]], note: "rng = np.random.default_rng(42); x = np.linalg.solve(A, b)", m: ["2 coffees + 1 cake = 11, 1 coffee + 3 cakes = 13","np.linalg.solve","coffee 4, cake 3"] },
    { tag: "CONCEPT", n: "The Generator", h: "Where do random numbers come from?", 
      p: ["`rng = np.random.default_rng(42)` creates a **Generator**. Inside is a state of a few numbers and a formula that calculates the next state from it. Nothing about it is accidental: with the same seed 42 the same numbers come in the same order. That is a gift, for an experiment can be repeated and an error searched for. Without a seed the generator takes one from the operating system, and each run is different.",
          "From this stream the methods make what you need: `rng.integers(1, 7, 10)` throws ten dice, where the end is **not** included; `rng.random(5)` gives decimals from 0 to below 1; `rng.normal(30, 5, 100)` a bell curve around 30; `rng.poisson(30, 365)` numbers of guests per day; `rng.choice(a, 3, replace=False)` draws without putting back; `rng.permutation(a)` mixes. The shape always comes last. For passwords and tokens none of this is suitable, because whoever sees some numbers can calculate the next ones: use `secrets` there."],
      c: ["key","Same seed, same numbers. `integers` excludes the end. For secrets take the module `secrets`."], on: ["rng"], o: {"mem":{"l":"The Generator","c":["np.random.default_rng(42).integers(1, 7, 5)","the state decides","[1 5 4 3 3], in every run"],"hl":[2]}},
      f: [["rng","mem","good","the state decides"]], note: "rng.integers(1, 7, size=(1000, 2))   # 1,000 throws with two dice", m: ["np.random.default_rng(42).integers(1, 7, 5)","the state decides","[1 5 4 3 3], in every run"] },
    { tag: "PROBLEM", n: "The old way", h: "What is wrong with np.random.seed?", 
      p: ["In many old programs you read `np.random.seed(0)` and then `np.random.randint(…)`. This uses **one hidden generator** for the whole program. If a library somewhere draws one number more, all your later numbers change. If two parts set the same seed, they get the same “chance”. If a test sets the seed and another one relies on it, the order of the tests decides about the result. It is a global variable with all its disadvantages.",
          "Since NumPy 1.17 the way is: create a generator **once** at the start and hand it to the functions as a parameter: `def day(rng): …`. So each function shows that it uses chance, and a test passes its own one. The new generator uses the method PCG64, which is quicker and statistically better than the old Mersenne Twister. The most common mistake with it: calling `default_rng(42)` *inside* the function. Then each call starts again from the beginning and returns the same “random” numbers."],
      c: ["warn","Never create the generator within the function that is called often. Create it once and pass it on."], bad: ["rng"], o: {"mem":{"l":"The old way","c":["def dice(): return default_rng(42).integers(1, 7)","each call starts anew","1, 1, 1, 1 …"],"hl":[2]}},
      f: [["rng","mem","bad","each call starts anew"]], note: "def day(rng): return rng.poisson(30)", m: ["def dice(): return default_rng(42).integers(1, 7)","each call starts anew","1, 1, 1, 1 …"] },
    { tag: "CONCEPT", n: "Parallel streams", h: "How do four workers get different numbers?", 
      p: ["You divide the simulation among four processes. If all start with the seed 42, they calculate the same thing four times, and the result looks four times as certain as it is. Seeds such as 42, 43, 44 are mostly fine with NumPy, since a seed is mixed thoroughly first. But if a second experiment starts with 43, the two share streams, and nobody notices.",
          "The clean way is `rng.spawn(4)`: one generator creates four children whose streams are, for all practical purposes, independent. Each worker gets one. The whole can still be repeated from the one seed, no matter in which order the workers finish. Pass the child with the **task**, not with the worker, or else the result depends on who takes which task. A limit to know: NumPy promises the same numbers for the same version. Methods such as `integers` may change with a new version, if they become better. So for a test, do not write down long lists of random numbers."],
      c: ["key","`rng.spawn(n)`: one seed, n independent streams, one per task."], on: ["rng"], o: {"mem":{"l":"Parallel streams","c":["default_rng(42).spawn(2)","two children of one seed","different streams, but the same in each run"],"hl":[2]}},
      f: [["rng","mem","good","two children of one seed"]], note: "jobs = [pool.submit(simulate, child) for child in rng.spawn(4)]", m: ["default_rng(42).spawn(2)","two children of one seed","different streams, but the same in each run"] },
    { tag: "CONCEPT", n: "Simulate", h: "How many cakes are enough?", 
      p: ["About 30 guests come per day, and each buys a cake with a probability of 40 %. How many cakes are needed so that they last on 95 % of the days? One could derive it with formulas. Simulating is easier: `guests = rng.poisson(30, 100_000)`, then `cakes = rng.binomial(guests, 0.4)`, and `np.quantile(cakes, 0.95)` gives the answer, 18. Three lines, no loop, a hundred thousand days. When the rules become more complicated, a formula soon fails, but the simulation only gets one line longer.",
          "How accurate is it? The error shrinks with the **root** of the number of tries. For an estimated share p it is about `sqrt(p * (1 - p) / n)`. With 100,000 throws of two dice the sum 7 came in 16.619 % of the cases; exact is 16.667 %, and the formula says ±0.12 percentage points. For one more digit you need a hundred times as many tries. So give this error along with the result, and do not print six digits when three are right."],
      c: ["key","Error ≈ sqrt(p·(1−p)/n): for one more digit you need 100 times as many tries."], on: ["sim"], o: {"mem":{"l":"Simulate","c":["100,000 throws, sum 7","0.16619 ± 0.0012","exact is 1/6 = 0.16667"],"hl":[2]}},
      f: [["sim","mem","good","0.16619 ± 0.0012"]], note: "np.quantile(rng.binomial(rng.poisson(30, 100_000), 0.4), 0.95)", m: ["100,000 throws, sum 7","0.16619 ± 0.0012","exact is 1/6 = 0.16667"] },
    { tag: "THEORY", n: "The matrix product", h: "What does @ do that * does not?", 
      p: ["`a * b` multiplies element by element. `a @ b` is the **matrix product**: each row of a meets each column of b, partner by partner multiplied and added up. The table of orders `(guest, product)` times the prices `(product,)` gives the bill per guest. The rule for the shapes: the **inner** lengths must be equal and disappear, the outer ones stay: `(3, 2) @ (2, 4)` gives `(3, 4)`. If they do not fit, the message is *Input operand 1 has a mismatch in its core dimension 0*.",
          "It helps to see a matrix as a machine: a vector goes in, another one comes out. Two machines one after the other are again one, and that is the product. So the order matters, `a @ b` is not `b @ a`. But the brackets may be moved, and that is worth money: `(A @ A) @ v` took 4.2 ms for 500 × 500, `A @ (A @ v)` 0.08 ms, with the same result. Always calculate from the side of the vector. With more dimensions `@` works on the last two and treats the rest as a stack, so `(5, 2, 3) @ (3, 4)` gives `(5, 2, 4)`."],
      c: ["key","`@`: rows with columns, inner lengths equal. `*`: element by element."], on: ["mat"], o: {"mem":{"l":"The matrix product","c":["[[1, 2], [3, 4]] with itself","* gives [[1, 4], [9, 16]]","@ gives [[7, 10], [15, 22]]"],"hl":[2]}},
      f: [["mat","mem","good","* gives [[1, 4], [9, 16]]"]], note: "bills = orders @ prices   # (guest, product) @ (product,) → (guest,)", m: ["[[1, 2], [3, 4]] with itself","* gives [[1, 4], [9, 16]]","@ gives [[7, 10], [15, 22]]"] },
    { tag: "CONCEPT", n: "solve", h: "What does a coffee cost?", 
      p: ["Write the receipts as a matrix: one row per receipt, one column per product. `A = [[2, 1], [1, 3]]`, the totals `b = [11, 13]`, and we look for x with `A @ x = b`. `np.linalg.solve(A, b)` gives `[4. 3.]`: a coffee costs 4 euros, a cake 3. Always do the check, it is one line: `np.allclose(A @ x, b)`. Inside, NumPy calls LAPACK, a library which has been improved for decades; it removes one unknown after the other, as at school.",
          "At school you may have learnt: x = A⁻¹·b. Do **not** calculate it like that. `np.linalg.inv(A) @ b` does more work and is less accurate. With 1,000 unknowns it took 72 ms and `solve` 21. You hardly ever need the inverse itself. If the same A comes with many different b, pass them all at once as the columns of a matrix, or keep the decomposition with `scipy.linalg.lu_factor`. “Never invert, solve” is a sentence that interviewers like to hear."],
      c: ["key","`np.linalg.solve(A, b)`, never `inv(A) @ b`. Then check: `np.allclose(A @ x, b)`."], on: ["mat"], o: {"mem":{"l":"solve","c":["A = [[2, 1], [1, 3]], b = [11, 13]","solve","x = [4. 3.]"],"hl":[2]}},
      f: [["mat","mem","good","solve"]], note: "x = np.linalg.solve(A, b)", m: ["A = [[2, 1], [1, 3]], b = [11, 13]","solve","x = [4. 3.]"] },
    { tag: "PROBLEM", n: "Almost the same", h: "When is a solution worthless?", 
      p: ["If the second receipt is just twice the first, it says nothing new. Then there are endlessly many solutions, and `solve` raises `LinAlgError: Singular matrix`. That is the good case, for it is loud. The bad one is: the second receipt is **almost** twice the first. With `[[1, 2], [2, 4.0000001]]` and the totals `[5, 10]` you get `[5, 0]`. If the second total is 10.001 instead, a rounding by a tenth of a cent, you get `[-19995, 10000]`. No error, no warning.",
          "The measure for this is the **condition number**: `np.linalg.cond(A)`, here 2.5 · 10⁸. It says by how much a small relative error in the input can grow in the result. A rule of thumb: with a condition of 10ᵏ you lose k of your 16 digits, and data that are measured to three digits allow no large k at all. The cause lies mostly in the data: two columns that say almost the same, such as length in metres and in feet. Remove one; a better algorithm does not help."],
      c: ["warn","Look at `np.linalg.cond(A)`. If it is large, small errors in the input become huge ones in the result."], bad: ["mat"], o: {"mem":{"l":"Almost the same","c":["total 10 → 10.001","condition 2.5 · 10⁸","[5, 0] becomes [−19995, 10000]"],"hl":[2]}},
      f: [["mat","mem","bad","condition 2.5 · 10⁸"]], note: "np.linalg.cond([[1, 2], [2, 4.0000001]])   # 2.5e8", m: ["total 10 → 10.001","condition 2.5 · 10⁸","[5, 0] becomes [−19995, 10000]"] },
    { tag: "CONCEPT", n: "Fitting a line", h: "What if there are more equations than unknowns?", 
      p: ["On warm days the café sells more ice cream. There are 30 days of data but only two unknowns: base and increase per degree. No line hits all the points, so one looks for the one with the smallest sum of squared distances: **least squares**. Build the matrix with a column of ones for the base and a column with the temperatures, `A = np.column_stack([np.ones_like(t), t])`, and call `np.linalg.lstsq(A, y)`. It returns four things: the solution, the sum of the squared rests, the rank, and the singular values.",
          "The textbook formula is again a trap: `inv(A.T @ A) @ A.T @ y`. Forming `A.T @ A` **squares** the condition number, so half of the digits can be lost at once. `lstsq` works with a decomposition of A itself (SVD) and copes even with columns that depend on each other. The same model hides behind `LinearRegression` in scikit-learn. After the fit look at the rests `y - A @ x`: if they show a pattern, for example an arch, a line was the wrong model, no matter how nice the numbers look."],
      c: ["key","More equations than unknowns: `lstsq`. Never by way of `A.T @ A`, that squares the condition."], on: ["mat"], o: {"mem":{"l":"Fitting a line","c":["points (1, 2), (2, 3), (3, 5)","lstsq with a column of ones","y = 0.33 + 1.5 · t"],"hl":[2]}},
      f: [["mat","mem","good","lstsq with a column of ones"]], note: "(base, slope), rest, rank, sv = np.linalg.lstsq(A, y)", m: ["points (1, 2), (2, 3), (3, 5)","lstsq with a column of ones","y = 0.33 + 1.5 · t"] },
    { tag: "THEORY", n: "Main directions", h: "What is hidden in a table of tastes?", 
      p: ["Four guests rate three cakes from 1 to 5: `[[5, 5, 1], [4, 4, 1], [1, 1, 5], [1, 1, 4]]`. That is twelve numbers, but in truth only two things are at work: a taste for fruit (cakes 1 and 2) and one for chocolate (cake 3). The **singular value decomposition** finds this: `U, s, Vt = np.linalg.svd(T, full_matrices=False)`. The values in `s` say how strong each direction is: 9.89, 5.58 and 0. The third is zero, so two directions describe the table completely, and `np.linalg.matrix_rank(T)` says 2.",
          "Keep only the strongest directions, `(U[:, :k] * s[:k]) @ Vt[:k]`, and you have the best approximation with k directions. Principal component analysis works like this (after subtracting the column means), as do compressing pictures and early recommendation systems. The relative of it for symmetric matrices are the **eigenvectors**: directions in which the machine only stretches and does not turn. `[[2, 1], [1, 2]]` turns `[1, 1]` into `[3, 3]`, so 3 is an eigenvalue. For symmetric matrices use `np.linalg.eigh`, which is quicker and more accurate than `eig`."],
      c: ["key","The SVD divides a table into directions, sorted by strength. The small ones may be left out."], on: ["mat"], o: {"mem":{"l":"Main directions","c":["a 4 × 3 table of tastes","svd: s = 9.89, 5.58, 0","two directions are enough"],"hl":[2]}},
      f: [["mat","mem","good","svd: s = 9.89, 5.58, 0"]], note: "U, s, Vt = np.linalg.svd(T, full_matrices=False)", m: ["a 4 × 3 table of tastes","svd: s = 9.89, 5.58, 0","two directions are enough"] },
    { tag: "PROBLEM", n: "Lost digits", h: "Why is the variance negative?", 
      p: ["A `float64` has about 16 digits, wherever the decimal point stands. `1e16 + 1` is `1e16` again: the one has no room. This is harmless as long as you add numbers of similar size. It becomes dangerous when you **subtract two almost equal large numbers**. The leading digits cancel each other, and what remains is the rounding error. The textbook formula for the variance, mean of the squares minus square of the mean, does exactly this. For `[1e9 + 4, 1e9 + 7, 1e9 + 13, 1e9 + 16]` it gives **−128**. A variance cannot be negative. `x.var()` gives 22.5, which is right.",
          "The remedy is to rewrite the formula: first subtract the mean, then square. NumPy has ready functions for the usual cases: `np.log1p(x)` for log(1 + x) with a tiny x, `np.expm1`, `np.hypot`, `np.logaddexp`. And the exponential function overflows early: `np.exp(1000)` is `inf`. So a *softmax* subtracts the largest value first, which does not change the result and keeps every number small. If a result is `nan`, search for `inf - inf` and `inf / inf`."],
      c: ["warn","Subtracting almost equal large numbers destroys digits. Subtract first, then square; use `log1p`, `var`, `logaddexp`."], bad: ["num"], o: {"mem":{"l":"Lost digits","c":["(x²).mean() − x.mean()² near 1e9","the leading digits cancel","−128 instead of 22.5"],"hl":[2]}},
      f: [["num","mem","bad","the leading digits cancel"]], note: "p = np.exp(v - v.max()); p /= p.sum()   # softmax without overflow", m: ["(x²).mean() − x.mean()² near 1e9","the leading digits cancel","−128 instead of 22.5"] },
    { tag: "TRADE-OFF", n: "Accurate enough", h: "How do you compare decimals, and how do you add them?", 
      p: ["`0.1 + 0.2 == 0.3` is `False` in arrays too. Compare with a tolerance: `np.allclose(a, b)`. It accepts a relative difference of 10⁻⁵ plus an absolute one of 10⁻⁸. Mind the second part: `np.allclose([1e-10], [0])` is `True`, so for tiny quantities such as atoms or probabilities you must set `atol=0`. In tests `np.testing.assert_allclose(a, b, rtol=1e-7)` is better, since it says where the difference is, and its absolute tolerance is 0 by default.",
          "How you add makes a difference as well. A million times 0.1 in `float32` gives 100000.086 with `sum()`, but 100958.34 as the last value of `cumsum()`. In the running total a small number is added to an ever larger one, and each time some digits fall off. `sum()` adds in a tree, small ones with small ones (*pairwise summation*), and so the errors stay small. With `sum(dtype=np.float64)` even the rest disappears. Use `float32` for storing, and `float64` for long sums."],
      c: ["key","`allclose` with a suitable tolerance; long sums in `float64`."], on: ["num"], o: {"mem":{"l":"Accurate enough","c":["1,000,000 · 0.1 in float32","sum() 100000.086, cumsum()[-1] 100958.34","the way of adding decides"],"hl":[2]}},
      f: [["num","mem","good","sum() 100000.086, cumsum()[-1] 100958.34"]], note: "np.testing.assert_allclose(result, expected, rtol=1e-7)", m: ["1,000,000 · 0.1 in float32","sum() 100000.086, cumsum()[-1] 100958.34","the way of adding decides"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["Create one Generator with a seed, pass it on, and split it with `spawn` for parallel work. Simulate in whole arrays, and give the error along with the result: it shrinks with the root of the number of tries. Use `@` for matrix products and calculate from the side of the vector. Solve equations by `solve`, fits by `lstsq`, and never form an inverse. Look at the condition number. Do not subtract almost equal large numbers, and compare with a tolerance.",
          "The café now bakes 18 cakes, and on 95 of 100 days they are enough. A coffee costs 4 euros. When the owner asks how sure that is, there are two answers: ±0.1 points for the simulation, and a small condition number for the receipts. With this the module ends. You know how an array looks inside, how to select, stretch and calculate without loops. In the next module the columns get names: pandas builds its tables from exactly these arrays."],
      c: ["key","One generator, `solve` instead of `inv`, and always the question: how many digits are right?"], on: ["mat"], o: {"mem":{"l":"The rules","c":["cakes: 18 for 95 % of the days","coffee: 4 euros, cake: 3","both checked"],"hl":[2]}},
      f: [["mat","mem","good","coffee: 4 euros, cake: 3"]], note: "rng = default_rng(seed) · solve(A, b) · cond(A) · allclose", m: ["cakes: 18 for 95 % of the days","coffee: 4 euros, cake: 3","both checked"] },
  ],
  code: { title: 'PYTHON', name: "cafe.py", lib: "numpy 2.1", src: `import numpy as np

rng = np.random.default_rng(42)
print("dice", rng.integers(1, 7, 5), " again with the same seed", np.random.default_rng(42).integers(1, 7, 5))
def bad_dice(): return int(np.random.default_rng(42).integers(1, 7))      # starts anew in each call
print("generator inside the function:", [bad_dice() for _ in range(5)])
a, b = np.random.default_rng(42).spawn(2)
print("two children:", a.integers(0, 100, 3), b.integers(0, 100, 3))

guests = rng.poisson(30, 100_000)                                          # 100,000 simulated days
cakes = rng.binomial(guests, 0.4)
print("\\ncakes on an average day", round(cakes.mean(), 1), " enough on 95 % of the days:", int(np.quantile(cakes, 0.95)))

for n in (1_000, 100_000):
    p = (rng.integers(1, 7, (n, 2)).sum(axis=1) == 7).mean()
    print(f"{n:7} throws: sum 7 in {p:.4f} ± {np.sqrt(p * (1 - p) / n):.4f}   exact {1 / 6:.4f}")

A = np.array([[2.0, 1.0], [1.0, 3.0]])                                     # receipts: coffees and cakes
total = np.array([11.0, 13.0])
x = np.linalg.solve(A, total)
print("\\ncoffee and cake:", x.round(6), " check:", np.allclose(A @ x, total))
orders = np.array([[1, 0], [2, 2], [0, 3]])
print("bills:", (orders @ x).round(6))`, out: `dice [1 5 4 3 3]  again with the same seed [1 5 4 3 3]
generator inside the function: [1, 1, 1, 1, 1]
two children: [49 91 58] [ 7 46 18]

cakes on an average day 12.0  enough on 95 % of the days: 18
   1000 throws: sum 7 in 0.1680 ± 0.0118   exact 0.1667
 100000 throws: sum 7 in 0.1658 ± 0.0012   exact 0.1667

coffee and cake: [4. 3.]  check: True
bills: [ 4. 14.  9.]
` },
  codes: [{ title: 'PYTHON', name: "stability.py", lib: "numpy 2.1", src: `import numpy as np

A = np.array([[1, 2], [2, 4.0000001]])                                     # the second receipt says almost nothing new
print(f"condition number {np.linalg.cond(A):.1e}")
for second in (10, 10.001):
    print(f"  second total {second}: x = {np.linalg.solve(A, [5, second]).round(1) + 0.0}")
try: np.linalg.solve([[1, 2], [2, 4]], [5, 10])
except np.linalg.LinAlgError as e: print("  exactly twice:", e)

t, y = np.array([1.0, 2.0, 3.0]), np.array([2.0, 3.0, 5.0])
M = np.column_stack([np.ones_like(t), t])
(base, slope), rest, rank, _ = np.linalg.lstsq(M, y)
print(f"\\nline: y = {base:.2f} + {slope:.2f} t, rests {(y - M @ [base, slope]).round(2)}")
print(f"condition of M {np.linalg.cond(M):.1f}, of M.T @ M {np.linalg.cond(M.T @ M):.1f}: squared")

x = np.array([1e9 + 4, 1e9 + 7, 1e9 + 13, 1e9 + 16])
print("\\nvariance by the textbook:", (x**2).mean() - x.mean()**2, " by var():", x.var())
print("log(1 + 1e-17):", np.log(1 + 1e-17), " log1p:", np.log1p(1e-17))
v = np.array([1000.0, 1001.0])
with np.errstate(over="ignore", invalid="ignore"): print("softmax direct:", np.exp(v) / np.exp(v).sum())
p = np.exp(v - v.max())
print("softmax moved: ", (p / p.sum()).round(4))

f = np.full(1_000_000, 0.1, dtype=np.float32)
print("\\na million times 0.1 in float32: sum", round(float(f.sum()), 1), " running total", round(float(np.cumsum(f)[-1])))
print("allclose([1e-10], [0]):", np.allclose([1e-10], [0]), " with atol=0:", np.allclose([1e-10], [0], atol=0))`, out: `condition number 2.5e+08
  second total 10: x = [5. 0.]
  second total 10.001: x = [-19995.  10000.]
  exactly twice: Singular matrix

line: y = 0.33 + 1.50 t, rests [ 0.17 -0.33  0.17]
condition of M 6.8, of M.T @ M 46.1: squared

variance by the textbook: -128.0  by var(): 22.5
log(1 + 1e-17): 0.0  log1p: 1e-17
softmax direct: [nan nan]
softmax moved:  [0.2689 0.7311]

a million times 0.1 in float32: sum 100000.1  running total 100958
allclose([1e-10], [0]): True  with atol=0: False
` }, { title: 'PYTHON', name: "solve.py", src: `"""What solve does: remove one unknown after the other, always with the largest pivot. Plain Python."""

def solve(A, b, pivot=True):
    M = [[*map(float, row), float(v)] for row, v in zip(A, b, strict=True)]
    n = len(M)
    for k in range(n):
        if pivot:                                              # the row with the largest number comes to the top
            best = max(range(k, n), key=lambda i: abs(M[i][k]))
            M[k], M[best] = M[best], M[k]
        if M[k][k] == 0: raise ValueError("singular matrix")
        for i in range(k + 1, n):                              # take k out of all the rows below
            f = M[i][k] / M[k][k]
            M[i] = [x - f * y for x, y in zip(M[i], M[k])]
    x = [0.0] * n
    for k in reversed(range(n)):                               # and backwards: one unknown after the other
        x[k] = (M[k][n] - sum(M[k][j] * x[j] for j in range(k + 1, n))) / M[k][k]
    return x

print("coffee, cake:", [round(v, 6) for v in solve([[2, 1], [1, 3]], [11, 13])])
print("three unknowns:", [round(v, 6) for v in solve([[0, 2, 1], [1, 1, 1], [2, 0, 3]], [7, 6, 11])])

tiny = [[1e-20, 1], [1, 1]]                                     # the solution is almost exactly [1, 1]
print("\\nwithout the largest pivot:", solve(tiny, [1, 2], pivot=False))
print("with it:                  ", solve(tiny, [1, 2]))
try: solve([[1, 2], [2, 4]], [5, 10])
except ValueError as e: print("second row = 2 · first:", e)`, out: `coffee, cake: [4.0, 3.0]
three unknowns: [1.0, 2.0, 3.0]

without the largest pivot: [0.0, 1.0]
with it:                   [1.0, 1.0]
second row = 2 · first: singular matrix
` }],
  quiz: [["Where do you create the generator?",["In each function that needs chance, with a fixed seed","Once at the start, and pass it on","Nowhere, np.random.seed is enough"],1,"In the function it would start from the beginning at each call."],["How do you solve A @ x = b?",["np.linalg.solve(A, b)","np.linalg.inv(A) @ b","b / A"],0,"Quicker and more accurate than the inverse."],["You want one more right digit from a simulation. How many tries do you need?",["10 times as many","Twice as many","100 times as many"],2,"The error shrinks with the root of the number."]],
  cheat: ["`rng = np.random.default_rng(seed)`: once, then pass it on. `integers(1, 7, n)`: end excluded.","Parallel: `rng.spawn(n)`, one child per task. Secrets: module `secrets`.","Error of a simulated share: `sqrt(p * (1 - p) / n)`.","`a @ b`: inner lengths equal; `A @ (A @ v)` instead of `(A @ A) @ v`.","`np.linalg.solve(A, b)`, check with `np.allclose(A @ x, b)`; never `inv(A) @ b`.","`np.linalg.lstsq(A, y)` for more equations than unknowns; `np.linalg.cond(A)` = growth of errors.","No difference of almost equal large numbers: `x.var()`, `np.log1p`, `np.expm1`, `np.logaddexp`.","Compare: `np.allclose(a, b, atol=…)`; long sums: `sum(dtype=np.float64)`."],
}),
/* == end numpy-random-linalg == */
};
