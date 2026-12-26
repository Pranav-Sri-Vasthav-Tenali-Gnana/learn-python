export default {
/* == files-text-binary == */
'files-text-binary': [
  ["m", "What does `open(\"a.txt\", encoding=\"utf-8\")` return?", ["A `TextIOWrapper` above a buffer above a `FileIO`","A `str` with the content","A list of lines","Only the number of the file in the operating system"], 0, "Three layers: characters, collected bytes, system calls."],
  ["m", "Which mode suits copying files of unknown content?", ["Text with `errors=\"replace\"`","Binary, reading and writing","Text with `encoding=\"ascii\"`","`\"r+\"`"], 1, "Bytes that are only passed on need no decoding, and nothing can change."],
  ["m", "A file shows `MÃ¼ller` instead of `Müller`. What has happened?", ["The file is damaged","The font lacks the letter","UTF-8 bytes were read with cp1252","The line endings are wrong"], 2, "The bytes are right, the table for reading was the wrong one."],
  ["m", "Which encoding does `open()` without `encoding` use?", ["Always ASCII","Always UTF-16 on Windows","UTF-8 in all versions","Up to 3.14 that of the computer’s settings, since 3.15 UTF-8"], 3, "So name it as long as your code also runs on 3.14."],
  ["m", "What does `newline=\"\\n\"` do when writing?", ["`\\n` stays `\\n` on every system","It adds an empty line at the end","It removes all line breaks","It turns `\\n` into `\\r\\n`"], 0, "Without it Windows writes `\\r\\n`, and file sizes and hashes differ."],
  ["m", "Why does the `csv` module want `newline=\"\"`?", ["To save memory","It handles line endings itself, also those inside fields","Because commas would be lost","Because of the encoding"], 1, "Otherwise empty lines appear between the rows on Windows."],
  ["m", "When is the buffer of a file NOT emptied?", ["At `f.flush()`","At `f.close()`","At a hard kill such as `kill -9`","When it is full"], 2, "The process has no chance to do anything any more."],
  ["m", "What does `f.flush()` guarantee?", ["The data is on the drive","Other processes cannot read it","The file is closed","The operating system has the data"], 3, "It survives a crash of the program, but not surely a power failure."],
  ["m", "In which order do you secure data against a power failure?", ["`f.flush()`, then `os.fsync(f.fileno())`","`os.fsync(f.fileno())`, then `f.flush()`","Only `f.close()`","`os.sync()` before writing"], 0, "Otherwise fsync secures a state in which the buffer’s content is still missing."],
  ["m", "When does `open(p, \"w\")` empty an existing file?", ["When closing","At once, when opening","At the first `write`","Never, it writes at the end"], 1, "Even if nothing is written afterwards."],
  ["m", "What is special about mode `\"x\"`?", ["It makes the file executable","It opens the file exclusively for reading","It creates the file and fails if it exists already","It encrypts"], 2, "Checking and creating are one step, without a gap for other processes."],
  ["m", "Mode `\"a\"`, and before writing you call `f.seek(0)`. Where does the text go?", ["To the beginning","To the current position","An error is raised","To the end"], 3, "In append mode each write goes to the end."],
  ["m", "How do you read a text file of 50 GB?", ["`for line in f:`","`f.read()`","`f.readlines()`","`Path.read_text()`"], 0, "Only one line lies in memory at a time."],
  ["m", "What does `f.read(n)` return at the end of a binary file?", ["`None`","`b\"\"`","`EOFError`","`-1`"], 1, "That is false, so `while chunk := f.read(n)` ends."],
  ["m", "When does `for line in f` not help either?", ["With empty lines","With UTF-8","When the whole file is a single huge line","With files over 4 GB"], 2, "Then the one line is the whole content. Read pieces."],
  ["m", "What does `tell()` mean in text mode?", ["The number of characters read","The line number","The size of the file","An opaque value that you may only pass to `seek()`"], 3, "Characters have different numbers of bytes, so do not calculate with it."],
  ["m", "What is `buffering=1` good for in text mode?", ["Each line goes to the system at once","The buffer has one byte","The file is read by one thread","It switches the buffer off"], 0, "Good for logs that somebody follows."],
  ["m", "Which `errors` value lets strange bytes survive reading and writing back?", ["`ignore`","`surrogateescape`","`replace`","`strict`"], 1, "It hides the byte in a special character and turns it back when writing."],
  ["m", "Why does a buffer make writing faster?", ["It compresses the data","It writes in a second thread","Many small writes become a few system calls","It skips the encoding"], 2, "Each system call has fixed costs, no matter how many bytes it takes."],
  ["m", "Which functions are easiest to test?", ["Those that take a path and open it themselves","Those that read `sys.stdin` directly","Those that write into a global file","Those that take an open file or an iterable of lines"], 3, "Then a list or `io.StringIO` is enough for the test."],
  ["o", `import io
f = io.StringIO("ab\\ncd\\n")
print(repr(f.read(3)), repr(f.read()), repr(f.read()))`, ["'ab\\n' 'cd\\n' ''","'ab\\n' 'cd\\n' None","'ab\\n' 'ab\\ncd\\n' ''","'ab' 'cd' ''"], 0, "Reading moves the position. At the end there is an empty text."],
  ["o", `print("Müller".encode("utf-8").decode("cp1252"))`, ["Müller","MÃ¼ller","M?ller","UnicodeDecodeError"], 1, "Two bytes of ü are taken for two characters."],
  ["o", `import io
raw = io.BytesIO()
t = io.TextIOWrapper(raw, encoding="utf-8", newline="\\r\\n")
t.write("a\\nb"); t.flush()
print(raw.getvalue())`, ["b'a\\nb'","b'a\\n\\rb'","b'a\\r\\nb'","b'a\\r\\nb\\r\\n'"], 2, "When writing, `\\n` becomes the given ending. Nothing is added at the end."],
  ["o", `import io
raw = io.BytesIO()
t = io.TextIOWrapper(raw, encoding="utf-8")
t.write("hi")
a = raw.getvalue(); t.flush()
print(a, raw.getvalue())`, ["b'hi' b'hi'","b'' b''","'hi' b'hi'","b'' b'hi'"], 3, "Before the flush the text waits in the upper layer."],
  ["o", `import io
f = io.TextIOWrapper(io.BytesIO(b"a\\r\\nb\\rc\\n"), encoding="ascii")
print(f.readlines())`, ["['a\\n', 'b\\n', 'c\\n']","['a\\r\\n', 'b\\r', 'c\\n']","['a', 'b', 'c']","['a\\r\\n', 'b\\rc\\n']"], 0, "Without `newline` all three kinds become `\\n` when reading."],
  ["o", `import io
f = io.BytesIO(b"0123456789")
f.seek(-3, io.SEEK_END)
print(f.read(2), f.tell())`, ["b'78' 2","b'78' 9","b'789' 10","b'67' 9"], 1, "Start at 7, read two bytes, the position is then 9."],
  ["o", `import os, tempfile
p = os.path.join(tempfile.mkdtemp(), "x")
with open(p, "w") as f: f.write("old")
with open(p, "w") as f: pass
print(os.path.getsize(p))`, ["3","FileExistsError","0","4"], 2, "w empties at open, even without a write."],
  ["o", `import os, tempfile
p = os.path.join(tempfile.mkdtemp(), "x")
with open(p, "w") as f: f.write("abc")
with open(p, "r+") as f: f.write("X")
print(open(p).read())`, ["X","abcX","Xabc","Xbc"], 3, "r+ keeps the content and overwrites from the start."],
  ["o", `import io
f = io.BytesIO()
try:
    f.write("text")
except Exception as e:
    print(type(e).__name__)`, ["TypeError","UnicodeEncodeError","ValueError","AttributeError"], 0, "A binary file takes only bytes. Python does not guess an encoding."],
  ["o", `print(b"\\xef\\xbb\\xbfid".decode("utf-8-sig"), len(b"\\xef\\xbb\\xbfid".decode("utf-8")))`, ["id 2","id 3","id 5","UnicodeDecodeError"], 1, "utf-8-sig removes the mark at the front, plain utf-8 keeps it as a character."],
  ["o", `s = b"a\\xff".decode("utf-8", errors="surrogateescape")
print(len(s), s.encode("utf-8", errors="surrogateescape"))`, ["2 b'a?'","1 b'a'","2 b'a\\xff'","3 b'a\\xc3\\xbf'"], 2, "The strange byte survives the way there and back."],
  ["o", `import io
f = io.BytesIO(b"x" * 10)
sizes = []
while chunk := f.read(4):
    sizes.append(len(chunk))
print(sizes)`, ["[4, 4, 4]","[4, 4, 2, 0]","[10]","[4, 4, 2]"], 3, "The last piece is shorter, and the empty result ends the loop."],
  ["t", "What are the layers behind `open()`, and why do they exist?", "At the bottom is `FileIO`, a thin cover around the file descriptor; each call is a system call. Above it `BufferedReader` or `BufferedWriter` collects bytes, so that many small operations become a few system calls. On top `TextIOWrapper` encodes and decodes characters and translates line endings. In binary mode the top layer is missing. The separation makes the parts exchangeable: `BytesIO`, a socket or a decompressor can be used below, and the text layer works with all of them."],
  ["t", "What exactly happens between `f.write(\"x\")` and the data being on the drive?", "The text layer encodes the characters into bytes and hands them to the buffer inside my process. When this is full, or at `flush` or `close`, the system call `write` copies them into the page cache of the kernel. From now on other processes see them, and they survive a crash of my program. The kernel writes them to the drive some seconds later. Only `os.fsync` waits for it. So a killed process loses the Python buffer, a power failure loses the page cache in addition."],
  ["t", "Why should you name `encoding` and `newline`?", "Because otherwise the computer decides. Up to Python 3.14 the default encoding depends on the settings: UTF-8 on Linux, often cp1252 on Windows. The same program then writes different bytes, and umlauts appear garbled elsewhere. When writing, `\\n` becomes `\\r\\n` on Windows, so sizes, hashes and shell scripts change. With `encoding=\"utf-8\", newline=\"\\n\"` the file is the same everywhere. Since 3.15 UTF-8 is the default, but the line ending still depends on the system."],
  ["t", "How do you process a file that does not fit into memory?", "In pieces, so that the memory does not depend on the size. For text I loop over the file itself, that gives one line at a time. For bytes I read pieces of around one MiB until an empty result comes. Aggregates are kept running, such as counters or a hash with `hashlib.file_digest`. If a single line can be huge, I read pieces and split them myself. If I only need the end, I jump there with `seek` in binary mode. Generators connect the steps without collecting everything in a list."],
  ["t", "Explain the modes `w`, `a`, `x` and `r+`, with a typical use for each.", "`w` creates the file or empties it at once when opening; for results that are always generated anew. `a` creates it if necessary and always writes at the end; for logs. `x` creates it and fails with `FileExistsError` if it exists; when nothing may be overwritten, without the gap between checking and creating. `r+` needs an existing file and allows reading and changing without emptying it; for formats with fixed positions. With `b` they work with bytes."],
  ["t", "What is the difference between `flush` and `fsync`, and when do you need the latter?", "`flush` empties the buffer of Python and hands the bytes to the operating system. This protects against a crash of my program, and other processes can read the data. `os.fsync` asks the kernel to write the file to the drive and waits for it, so it also protects against power failure. It costs between a fraction of a millisecond and some milliseconds. I need it when I confirm something that must not get lost, for example a transaction or before renaming a new version over an old one."],
  ["t", "Why should files be opened with `with`, although the garbage collector closes them?", "With `with` the file is closed at a defined point, also when an exception occurs: the buffer is emptied and the descriptor given back. Without it this happens in CPython usually when the last reference disappears, but a traceback or a cycle can keep it alive for a long time, and other implementations collect later. Then the last lines are missing, on Windows the file cannot be deleted, and a server runs out of descriptors. In development mode Python warns with a `ResourceWarning`."],
  ["t", "How would you show the last ten lines of a 5 GB log?", "I open it in binary mode, jump with `seek(0, SEEK_END)` to the end, and read blocks of a few kilobytes backwards until more than ten line breaks have been found or the start has been reached. Then I split and decode the last ten lines. The effort does not depend on the size of the file. Binary is necessary since text mode allows no jumps relative to the end, and a jump could land in the middle of a character. That is why I decode only after cutting at line breaks."],
  ["t", "Two processes write into the same log file. What can go wrong?", "With mode `w` or their own positions they overwrite each other. In append mode the system sets the position to the end at each write, so on a local disk whole writes do not overwrite each other. But the buffer cuts lines at arbitrary places when it is full, so lines can be mixed. I therefore write one complete line per system call, by line buffering or `flush`. On network drives there is no guarantee. More robust is one process that collects, or writing to standard output and leaving it to the system."],
  ["t", "When do you choose text mode, when binary?", "Text mode if my program wants to understand the characters: search, split, format. Then I name the encoding. Binary mode if the content is not text, like pictures and archives, or if I only pass it on: copying, hashing, sending. There decoding would be superfluous, it could fail with foreign encodings or change line endings. Binary is also useful for text if speed matters and I search only for ASCII patterns, or if I need exact positions for `seek`."],
  ["c", "The last lines", "Write `tail(f, n, block=8)` for a binary file object `f` with `seek` and `read`. Return the last `n` lines as a list of bytes without line endings (`\\n`). A line break at the very end does not count as an additional empty line. Read from the end in steps of at most `block` bytes; never read more than one block beyond what is needed, so never call `read()` without a number.", `def tail(f, n, block=8):
    f.seek(0)
    return f.read().split(b"\\n")[-n:]`, `import io
class F(io.BytesIO):
    total = 0
    def read(self, n=-1):
        assert n is not None and 0 <= n <= 8, "read in blocks"
        self.total += n
        return super().read(n)
f = F(b"line\\n" * 1000 + b"a\\nbb\\nccc\\n")
assert tail(f, 2) == [b"bb", b"ccc"]
assert f.total <= 24, f.total
assert tail(F(b"a\\nb"), 1) == [b"b"] and tail(F(b"a\\nb"), 5) == [b"a", b"b"]
assert tail(F(b""), 3) == [] and tail(F(b"a\\n\\n"), 2) == [b"a", b""]
assert tail(F(b"x" * 30 + b"\\nend\\n"), 1) == [b"end"]
assert tail(F(b"a\\nb\\n"), 0) == []`, `def tail(f, n, block=8):
    if n <= 0:
        return []
    position = f.seek(0, 2)
    data = b""
    while position and data.count(b"\\n") <= n:
        step = min(block, position)
        position -= step
        f.seek(position)
        data = f.read(step) + data
    if data.endswith(b"\\n"):
        data = data[:-1]
    elif not data:
        return []
    return data.split(b"\\n")[-n:]`],
  ["c", "Lines from pieces", "Write the generator `lines(chunks)`: `chunks` is an iterable of `bytes` pieces cut at arbitrary places, also in the middle of a UTF-8 character. Yield complete lines as `str` without their ending; `\\n` and `\\r\\n` both end a line, a lone `\\r` does not. A last line without an ending is also yielded, but no empty one after a final line break. Yield a line as soon as it is complete.", `def lines(chunks):
    for chunk in chunks:
        yield from chunk.decode("utf-8").splitlines()`, `data = "Müller\\r\\nok\\n\\nä\\rb\\nend".encode()
want = ["Müller", "ok", "", "ä\\rb", "end"]
for size in (1, 2, 3, 7, 100):
    assert list(lines(data[i:i + size] for i in range(0, len(data), size))) == want, size
assert list(lines([])) == [] and list(lines([b"a\\n"])) == ["a"] and list(lines([b"", b"\\n"])) == [""]
def source():
    yield b"first\\nsec"
    raise AssertionError("asked for more than necessary")
assert next(lines(source())) == "first"`, `def lines(chunks):
    rest = b""
    for chunk in chunks:
        rest += chunk
        *ready, rest = rest.split(b"\\n")
        for line in ready:
            yield line.removesuffix(b"\\r").decode("utf-8")
    if rest:
        yield rest.decode("utf-8")`],
  ["c", "A writer with a buffer", "Write the class `Buffered(raw, size)`. `write(data)` takes bytes and collects them; as soon as at least `size` bytes have been collected, everything collected goes to `raw.write` in one call. `flush()` hands over the rest, but does not call `raw.write` with nothing. `close()` flushes, then calls `raw.close()`; calling it twice is harmless. `write` after `close` raises ValueError. It is a context manager. `write` returns the number of bytes taken.", `class Buffered:
    def __init__(self, raw, size):
        self.raw = raw
    def write(self, data):
        return self.raw.write(data)
    def flush(self): pass
    def close(self): self.raw.close()`, `class Raw:
    def __init__(self): self.calls, self.closed = [], 0
    def write(self, b): self.calls.append(bytes(b)); return len(b)
    def close(self): self.closed += 1
r = Raw()
with Buffered(r, 5) as b:
    assert b.write(b"ab") == 2 and b.write(b"cd") == 2 and r.calls == []
    assert b.write(b"efg") == 3 and r.calls == [b"abcdefg"]
    b.flush(); b.flush(); assert len(r.calls) == 1, "nothing to flush"
    b.write(b"h")
assert r.calls == [b"abcdefg", b"h"] and r.closed == 1
b.close(); assert r.closed == 1
try: b.write(b"x")
except ValueError: pass
else: raise AssertionError("closed")
r2 = Raw()
try:
    with Buffered(r2, 100) as c: c.write(b"z"); raise KeyError
except KeyError: pass
assert r2.calls == [b"z"] and r2.closed == 1`, `class Buffered:
    def __init__(self, raw, size):
        self.raw, self.size, self.data, self.closed = raw, size, bytearray(), False
    def write(self, data):
        if self.closed:
            raise ValueError("write to closed file")
        self.data += data
        if len(self.data) >= self.size:
            self.flush()
        return len(data)
    def flush(self):
        if self.data:
            self.raw.write(bytes(self.data))
            self.data.clear()
    def close(self):
        if not self.closed:
            try:
                self.flush()
            finally:
                self.closed = True
                self.raw.close()
    def __enter__(self):
        return self
    def __exit__(self, *exc):
        self.close()`],
],
/* == end files-text-binary == */
};
