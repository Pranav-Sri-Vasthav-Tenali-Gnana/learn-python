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
/* == pathlib-shutil == */
'pathlib-shutil': [
  ["m", "What does `Path(\"a\") / \"b\"` do?", ["It joins the parts with the separator of the system, without touching the disk","It creates the folder b in a","It divides the text at the slash","It checks whether a/b exists"], 0, "The operator only calculates and returns a new path."],
  ["m", "What is `Path(\"/data\") / \"/etc\"`?", ["`/data/etc`","`/etc`","`/data//etc`","A `ValueError`"], 1, "An absolute right side replaces everything in front of it."],
  ["m", "What does `Path(\"x.tar.gz\").suffix` return?", ["`.tar.gz`","`tar.gz`","`.gz`","`gz`"], 2, "Only the last ending, with the dot. `suffixes` returns both."],
  ["m", "What is `PureWindowsPath` good for on Linux?", ["Opening files on Windows","Mounting drives","It is not available there","Taking apart paths that come from Windows"], 3, "Pure paths only calculate, so they work for any system everywhere."],
  ["m", "What does `resolve()` do?", ["It makes the path absolute, follows links and clears away `..`","It only puts the current folder in front","It creates missing folders","It checks the rights"], 0, "For that it asks the disk. `absolute()` does only the first part."],
  ["m", "Why does `Path(\"a/../b\")` not become `b` by itself?", ["That is an oversight in pathlib","`a` could be a link, then `a/..` is another folder","Because `..` is forbidden","Because a does not exist"], 1, "Without asking the disk that cannot be decided."],
  ["m", "How do you go through a tree without entering `node_modules`?", ["`rglob` with an `if`","`glob(\"**/[!node_modules]\")`","`walk()` and removing the name from the list of folders","`iterdir()` twice"], 2, "`rglob` visits all files first, only then you throw them away."],
  ["m", "In which order does `glob` deliver?", ["Alphabetically","By date","By size","In no guaranteed one"], 3, "It depends on the file system. Use `sorted` if it matters."],
  ["m", "Which function is right for a backup that compares times?", ["`shutil.copy2`","`shutil.copy`","`shutil.copyfile`","`shutil.copyfileobj`"], 0, "It takes the times along, so the next comparison is right."],
  ["m", "`p.rename(target)` and the target exists. What happens?", ["An error on both systems","Linux overwrites a file, Windows raises an error","Both ask first","Both overwrite"], 1, "`replace` overwrites on both and says so."],
  ["m", "Why is moving within a drive so fast?", ["The data is copied in parallel","The system compresses it","Only the entry in the folder changes, not the data","It happens later in the background"], 2, "To another drive everything has to be copied."],
  ["m", "What does `shutil.rmtree(p)` do if p is a normal folder with content?", ["It moves it to the recycle bin","It asks for each file","It fails because it is not empty","It deletes everything in it for good"], 3, "So check first that the path is really the one you mean."],
  ["m", "What is `base / \"\"`?", ["`base` itself","An error","`base/` with an empty file","`None`"], 0, "That is how an empty name turns “delete the subfolder” into “delete everything”."],
  ["m", "How do you check that a path from outside stays in `root`?", ["`\"..\" not in name`","`(root / name).resolve().is_relative_to(root.resolve())`","`str(root / name).startswith(str(root))`","`(root / name).exists()`"], 1, "As text `/data-secret` begins with `/data` too, and links can lead outside."],
  ["m", "How do you store a path in a file that is read on another system?", ["`str(p)`","`repr(p)`","`p.as_posix()`, relative to a root","`p.absolute()`"], 2, "With `\\` it would be a single strange name on Linux."],
  ["m", "Where should a program look for files that lie beside its code?", ["In `Path.cwd()`","In `Path(\".\")`","In the home folder","In `Path(__file__).parent`"], 3, "The current folder depends on where somebody starts the program."],
  ["m", "What is different with open files?", ["Windows refuses to delete them, Linux allows it","Linux refuses, Windows allows it","Both refuse","Both close them first"], 0, "On Linux the content lives on until the last one closes it."],
  ["m", "What is wrong with `if p.exists(): f = open(p)`?", ["`exists` is slow on folders","Between the two lines the file can disappear","`open` needs a str","Nothing"], 1, "Just open it and catch `FileNotFoundError`."],
  ["m", "`keep` compares size and change time. What does it not notice?", ["New files","Files that have grown","A changed file of equal size whose time was set back","Deleted files"], 2, "For certainty you need hashes, and for that every file has to be read."],
  ["m", "Why should planning and doing be two functions?", ["It saves memory","`shutil` demands it","The disk is asked less often","A dry run is possible, and the plan can be tested without copying"], 3, "The plan is a simple list."],
  ["o", `from pathlib import PurePosixPath as P
p = P("a/b.tar.gz")
print(p.stem, p.suffix, p.suffixes)`, ["b.tar .gz ['.tar', '.gz']","b .tar.gz ['.tar', '.gz']","a/b .gz ['.gz']","b.tar .tar ['.tar', '.gz']"], 0, "Only the last ending is cut off."],
  ["o", `from pathlib import PurePosixPath as P
print(P("/data") / "a" / "/b" / "c")`, ["/data/a/b/c","/b/c","/data/b/c","b/c"], 1, "An absolute part throws away everything in front of it."],
  ["o", `from pathlib import PurePosixPath as P
print(P("a//b/./c/"), P("a/../b"))`, ["a//b/./c/ a/../b","a/b/c b","a/b/c a/../b","a/b/./c b"], 2, "Double separators and `.` are cleaned up, `..` stays because of links."],
  ["o", `from pathlib import PureWindowsPath as W, PurePosixPath as P
print(W("A/x") == W("a/X"), P("A/x") == P("a/X"))`, ["True True","False False","False True","True False"], 3, "Windows paths are compared without regard to upper and lower case."],
  ["o", `from pathlib import PurePosixPath as P
print(P("/data-x/f").is_relative_to("/data"), str(P("/data-x/f")).startswith("/data"))`, ["False True","True True","False False","True False"], 0, "As a path the parts are compared, as text only the letters."],
  ["o", `from pathlib import PurePosixPath as P
p = P("photos/sea.jpg")
print(p.with_suffix(".png"), p)`, ["photos/sea.png photos/sea.png","photos/sea.png photos/sea.jpg","sea.png photos/sea.jpg","photos/sea.jpg.png photos/sea.jpg"], 1, "Paths are immutable, `with_suffix` returns a new one."],
  ["o", `from pathlib import PureWindowsPath as W
p = W(r"C:\\a\\b.txt")
print(p.name, p.as_posix(), len(p.parts))`, ["b.txt C:\\a\\b.txt 3","a\\b.txt C:/a/b.txt 2","b.txt C:/a/b.txt 3","b.txt /a/b.txt 2"], 2, "The parts are `C:\\`, `a` and `b.txt`."],
  ["o", `import tempfile
from pathlib import Path
d = Path(tempfile.mkdtemp())
(d / "a" / "b").mkdir(parents=True)
(d / "a" / "x.py").touch(); (d / "a" / "b" / "y.py").touch(); (d / "z.py").touch()
print(sorted(p.name for p in d.glob("*/*.py")), len(list(d.rglob("*.py"))))`, ["['x.py', 'y.py'] 3","['z.py'] 3","['x.py', 'z.py'] 2","['x.py'] 3"], 3, "`*` stands for exactly one folder, `rglob` goes through all depths."],
  ["o", `import tempfile
from pathlib import Path
d = Path(tempfile.mkdtemp())
for n in ("a", "skip", "skip/deep"): (d / n).mkdir()
seen = []
for folder, dirs, files in d.walk():
    dirs[:] = [x for x in dirs if x != "skip"]
    seen.append(folder.name if folder != d else ".")
print(seen)`, ["['.', 'a']","['.', 'a', 'deep']","['.', 'a', 'skip']","['.', 'a', 'skip', 'deep']"], 0, "What is no longer in the list is not entered, with everything below it."],
  ["o", `import tempfile
from pathlib import Path
d = Path(tempfile.mkdtemp())
(d / "x").mkdir()
for kw in ({}, {"exist_ok": True}):
    try:
        (d / "x").mkdir(**kw); print("ok", end=" ")
    except OSError as e:
        print(type(e).__name__, end=" ")`, ["ok ok","FileExistsError ok","FileExistsError FileExistsError","PermissionError ok"], 1, "With `exist_ok=True` an existing folder is no error."],
  ["o", `from pathlib import PurePosixPath as P
print(P("/a/b/c.txt").relative_to("/a"), P("/a/b").relative_to("/a/c", walk_up=True))`, ["/b/c.txt ../b","b/c.txt b","b/c.txt ../b","c.txt ../../b"], 2, "Without `walk_up=True` the second one would be a ValueError."],
  ["o", `from pathlib import PurePosixPath as P
paths = {P("a/b"), P("a//b"), P("a/./b"), P("a/b/")}
print(len(paths))`, ["4","3","2","1"], 3, "All four are cleaned up to the same path, and equal paths have the same hash."],
  ["t", "What are the advantages of `pathlib` over working with texts?", "A path has a structure, and `Path` knows it. Joining with `/` sets the right separator, `name`, `stem`, `suffix` and `parent` take it apart without `split`, and `with_suffix` changes only the ending and not a folder of a similar name. The same code runs on Windows and Linux. Comparisons such as `is_relative_to` work by parts instead of letters. And the operations on the disk sit on the same object. It costs a little time per object, which matters only with very many files."],
  ["t", "What is path traversal, and how do you prevent it?", "If a program builds a path from a foreign name, `../../etc/passwd` or an absolute path can lead out of the intended folder, for reading or overwriting. I do not filter characters, since that is easily bypassed. I join, call `resolve()`, which clears away `..` and follows links, and check with `is_relative_to` against the resolved root. Comparing as text is wrong, since `/data-secret` begins with `/data`. Even better, I give files my own names and keep the foreign name only as data."],
  ["t", "Compare `glob`, `rglob` and `walk`.", "`glob` finds paths by a pattern, `*` for a single level, `**` for any number. `rglob(p)` is `glob(\"**/\" + p)`. Both are convenient when I know what I am looking for, but they visit all subfolders. `walk` delivers each folder with the lists of its subfolders and files. I can change the list of subfolders and thereby leave out whole branches such as `.git` or `node_modules`, which often saves most of the time. All three work lazily and guarantee no order, so I sort if it counts."],
  ["t", "What do you have to consider when moving files?", "Within the same file system it is a change of name, fast and in one step. To another one the data has to be copied and the original deleted; it takes time and can stop halfway. `Path.rename` works only in the first case. With an existing target it overwrites on Linux and fails on Windows; `replace` overwrites on both. `shutil.move` copies when necessary. If nothing may ever be half there, I copy next to the target under a temporary name and rename at the end."],
  ["t", "How do you delete a folder tree safely?", "`shutil.rmtree` deletes for good and without a question, so the check stands before it: resolve the path, make sure that it lies below a folder that belongs to my program and is not this folder itself. This catches empty names, absolute names and `..`. I prefer to build the path from my own values, not from input. For tests I use `tmp_path`. On Windows I expect write-protected or open files and handle them with `onexc`. For empty folders `rmdir` is enough and cannot do any damage."],
  ["t", "Which differences between Windows and Linux have you met with files?", "Separators, solved by `Path` and `as_posix()` for stored paths. Upper and lower case: two files on Linux are one on Windows. Forbidden characters and reserved names such as `NUL`. Open files cannot be deleted or renamed on Windows, so forgotten `close` calls show up there first. Line endings and, up to Python 3.14, the default encoding. `rename` onto an existing target. Rights: the executable bit exists only on Linux. So the tests run in CI on both systems."],
  ["t", "How does an incremental backup recognise changed files, and how reliable is it?", "It compares size and change time with the last state, in a single `stat` per file and without reading the content. That is fast and right in practice; `rsync` and `git` do the same. It fails if a program changes the content, keeps the size and resets the time, or if the times on the target are coarser, as on FAT with two seconds. For certainty you compare hashes, but then each file must be read. A compromise is a complete check from time to time. Copies need `copy2`, so that the times match."],
  ["t", "Why is “check first, then act” dangerous with files?", "Between `exists()` and `open()` other processes can delete, create or exchange the file. This gap is called TOCTOU, time of check to time of use. The program then fails in spite of the check or overwrites something, and an attacker can exploit it with links. It is better to do the operation and handle the error: `open(p, \"x\")` creates only if nothing is there, `unlink(missing_ok=True)`, `mkdir(exist_ok=True)`. The system checks and acts in one step, and the code usually becomes shorter as well."],
  ["t", "How would you design a function that takes a path so that it is convenient and testable?", "It accepts `str` or `os.PathLike` and makes a `Path` of it in the first line, so inside there is only one type. It does not use the current folder and no global paths; the root is a parameter. Reading and processing are separated: the actual logic works on lines or open files and can be tested without a disk. The rest is tested with the real folder from `tmp_path`, since mocks do not know the peculiarities of a file system. What it returns are `Path` objects, texts only at the edges."],
  ["t", "A program has to go through ten million files. What do you pay attention to?", "It must be lazy: a generator, no list of all paths. I use `walk` or `os.scandir`, since they get the type of an entry without a further system call, and leave out unnecessary branches early. For each file at most one `stat`. If a profile shows that creating `Path` objects matters, I work with texts in this loop. Errors for single files are noted, not raised. On network drives waiting dominates, there a few threads help. And progress is saved so that a restart does not begin anew."],
  ["c", "Safe join", "Write `safe_join(root, *parts)` working only on `PurePosixPath` values (no disk). Return the cleaned path below `root`. `..` and `.` in the parts are calculated away. Raise `ValueError` if the result lies outside `root`, if a part is absolute, contains a backslash or a zero byte, or if the path leaves the root in between and comes back (`a/../../root/x`). The result may be `root` itself. `root` contains no `..`.", `from pathlib import PurePosixPath
def safe_join(root, *parts):
    p = PurePosixPath(root, *parts)
    if not str(p).startswith(str(root)):
        raise ValueError(p)
    return p`, `from pathlib import PurePosixPath as P
r = P("/srv/data")
assert safe_join(r, "a", "b.txt") == P("/srv/data/a/b.txt")
assert safe_join(r, "a/../b") == P("/srv/data/b") and safe_join(r, "x/.//y/") == P("/srv/data/x/y")
assert safe_join(r) == r and safe_join(r, "a/..") == r and safe_join("/srv/data", "..a", "b..") == P("/srv/data/..a/b..")
for bad in (["../x"], ["/etc/passwd"], ["a", "/b"], ["a/../../data/x"], ["..", "data", "x"], ["a\\\\..\\\\b"], ["a\\0b"], ["../data-secret/x"]):
    try: got = safe_join(r, *bad)
    except ValueError: continue
    raise AssertionError((bad, got))`, `from pathlib import PurePosixPath
def safe_join(root, *parts):
    out = []
    for part in parts:
        if part.startswith("/") or "\\\\" in part or "\\0" in part:
            raise ValueError(part)
        for piece in part.split("/"):
            if piece in ("", "."):
                continue
            if piece == "..":
                if not out:
                    raise ValueError(part)
                out.pop()
            else:
                out.append(piece)
    return PurePosixPath(root, *out)`],
  ["c", "Plan a mirror", "Write `plan(source, target)` for two folders (`Path`). Return a sorted list of `(action, relative path as posix text)`: `\"copy\"` if the file is missing in the target or has another size or another `int(st_mtime)`, `\"extra\"` for files that exist only in the target. Folders named `.git` are not entered on either side. If the target does not exist, everything is `\"copy\"`. Change nothing on the disk.", `def plan(source, target):
    return sorted(("copy", p.name) for p in source.rglob("*") if p.is_file())`, `import os, tempfile
from pathlib import Path
d = Path(tempfile.mkdtemp()); s, t = d / "s", d / "t"
def put(root, name, text="x", when=1000):
    p = root / name; p.parent.mkdir(parents=True, exist_ok=True); p.write_text(text); os.utime(p, (when, when))
for n in ("a.txt", "sub/b.txt", ".git/config", "sub/deep/c.txt"): put(s, n)
assert plan(s, t) == [("copy", "a.txt"), ("copy", "sub/b.txt"), ("copy", "sub/deep/c.txt")]
assert not t.exists(), "change nothing"
for n in ("a.txt", "sub/b.txt", "sub/deep/c.txt", "old/z.txt", ".git/x"): put(t, n)
assert plan(s, t) == [("extra", "old/z.txt")]
put(s, "a.txt", "yy"); put(s, "sub/b.txt", "x", 2000)
assert plan(s, t) == [("copy", "a.txt"), ("copy", "sub/b.txt"), ("extra", "old/z.txt")]`, `def plan(source, target):
    def files(root):
        found = {}
        for folder, dirs, names in root.walk():
            dirs[:] = [d for d in dirs if d != ".git"]
            for name in names:
                p = folder / name
                s = p.stat()
                found[p.relative_to(root).as_posix()] = (s.st_size, int(s.st_mtime))
        return found
    a = files(source)
    b = files(target) if target.exists() else {}
    out = [("copy", n) for n, v in a.items() if b.get(n) != v]
    out += [("extra", n) for n in b if n not in a]
    return sorted(out)`],
  ["c", "Free names", "Write `free_name(folder, name)`: return a `Path` in `folder` that does not exist yet, and create it as an empty file in the same step (no gap between checking and creating). If `name` is taken, try `stem (1).suffix`, `stem (2).suffix` and so on. With `x.tar.gz` all endings belong together: `x (1).tar.gz`. Names such as `.bashrc` have no ending: `.bashrc (1)`. `name` must be a single name; otherwise raise `ValueError` (with `/`, `\\`, empty, `.` or `..`).", `def free_name(folder, name):
    p = folder / name
    n = 1
    while p.exists():
        p = folder / f"{name} ({n})"
        n += 1
    return p`, `import tempfile
from pathlib import Path
d = Path(tempfile.mkdtemp())
got = [free_name(d, "a.txt").name for _ in range(3)]
assert got == ["a.txt", "a (1).txt", "a (2).txt"], got
assert (d / "a (2).txt").exists(), "create it"
assert [free_name(d, "x.tar.gz").name for _ in range(2)] == ["x.tar.gz", "x (1).tar.gz"]
assert [free_name(d, ".bashrc").name for _ in range(2)] == [".bashrc", ".bashrc (1)"]
assert [free_name(d, "README").name for _ in range(2)] == ["README", "README (1)"]
(d / "keep.txt").write_text("important"); free_name(d, "keep.txt")
assert (d / "keep.txt").read_text() == "important"
for bad in ("", ".", "..", "a/b", "../x", "a\\\\b"):
    try: free_name(d, bad)
    except ValueError: continue
    raise AssertionError(bad)`, `from pathlib import Path
def free_name(folder, name):
    if name in ("", ".", "..") or "/" in name or "\\\\" in name:
        raise ValueError(name)
    ending = "".join(Path(name).suffixes)
    stem = name.removesuffix(ending) if ending else name
    n = 0
    while True:
        p = folder / (name if n == 0 else f"{stem} ({n}){ending}")
        try:
            with open(p, "x"):
                return p
        except FileExistsError:
            n += 1`],
],
/* == end pathlib-shutil == */
/* == atomic-temp-files == */
'atomic-temp-files': [
  ["m", "Why is `open(\"state.json\", \"w\")` dangerous for a valuable file?", ["It is emptied before the new content exists","It cannot be read by others","It has the wrong encoding","It is written too slowly"], 0, "A crash, a full disk or an exception in between leaves nothing."],
  ["m", "What does atomic mean for `os.replace`?", ["The file is written particularly fast","Everybody sees either the old or the new version, never something in between","Only one process may run","The file cannot be deleted"], 1, "Only the name changes, in a single step."],
  ["m", "Where should the temporary file for an atomic replacement lie?", ["In `/tmp`","In the home folder","In the same folder as the target","In memory"], 2, "Renaming works only within one file system."],
  ["m", "What happens with `os.replace` over the border of two file systems?", ["It copies automatically","It waits","It creates a link","It raises an `OSError`"], 3, "`shutil.move` would copy, but this is no longer atomic."],
  ["m", "Why `os.fsync` before `os.replace`?", ["So that after a power failure the new name does not point to an empty content","So that Windows closes the file","Because replace otherwise fails","To gain speed"], 0, "The system may write names and contents in any order."],
  ["m", "What is the difference between `os.rename` and `os.replace`?", ["rename works over drives","rename fails on Windows if the target exists, replace overwrites on every system","replace is not atomic","rename copies"], 1, "On Linux both behave the same."],
  ["m", "Why is a fixed name such as `/tmp/keep.txt` a bad idea?", ["`/tmp` is slow","The name is too short","Two runs collide, and somebody else can have put a link there","Files in `/tmp` cannot be read"], 2, "`tempfile` chooses a random name and creates the file as surely new."],
  ["m", "Why should `tempfile.mktemp()` not be used?", ["It creates a folder","It needs administrator rights","It deletes the file too early","It returns only a name; between this and opening it others can create the file"], 3, "`mkstemp` or `NamedTemporaryFile` create it at once."],
  ["m", "What does `NamedTemporaryFile(delete_on_close=False)` make possible?", ["Closing the file and letting another program open it until the `with` block ends","Never deleting the file","Using it without a name","Keeping it in memory"], 0, "Important on Windows, where an open file cannot be opened a second time by others."],
  ["m", "What is `SpooledTemporaryFile` good for?", ["For printing","It stays in memory until it exceeds a size, then it moves to the disk","It is shared between processes","It compresses"], 1, "Web frameworks use it for uploads."],
  ["m", "Two processes read a state, change it, and save it atomically. What can happen?", ["The file is half written","Nothing, atomic is enough","The changes of one of them are lost","An exception"], 2, "Lost update: read, change and write belong together under a lock."],
  ["m", "Why is `open(\"keep.lock\", \"x\")` suitable as a lock?", ["It encrypts the file","The file is deleted automatically","It waits until the lock is free","Checking and creating happen in one step"], 3, "Only one of several processes can create it."],
  ["m", "What is the weak point of a lock file created with `\"x\"`?", ["After a crash it stays behind and blocks everybody","It works only on Linux","Two can create it at the same time","It needs much memory"], 0, "A lock of the system is released with the process."],
  ["m", "What happens to an `flock` when the process is killed with `kill -9`?", ["It stays until the restart","The system releases it","Another process must delete it","The file is deleted"], 1, "The lock hangs on the open file, and the system closes all files."],
  ["m", "Why should you lock `state.json.lock` instead of `state.json`?", ["The ending `.lock` is prescribed","JSON files cannot be locked","`state.json` is replaced, then each one holds a lock on another file","Because of the rights"], 2, "The lock belongs to the content, not to the name."],
  ["m", "What does `fcntl.LOCK_NB` do?", ["It locks only for reading","It locks only one block","It never releases the lock","Instead of waiting it raises an error at once if the lock is taken"], 3, "Good for scheduled jobs: end quietly if one is running already."],
  ["m", "Which rights does a file created by `tempfile.mkstemp` have on Linux?", ["Only the owner may read and write","Everybody may read","Everybody may write","The same as the target"], 0, "So take over the rights of the old file before replacing if others are to read it."],
  ["m", "`json.dump` breaks off in the middle with a `TypeError`. What is in a file opened with `\"w\"`?", ["The old content","A piece of the new content","Always nothing","Valid JSON without the wrong field"], 1, "json.dump writes piece by piece. With a temporary file the old one would be untouched."],
  ["m", "When is SQLite better than a JSON file with `atomic_write`?", ["For a configuration with ten lines","When people want to edit the file","With several writers or many entries that change singly","Never, it needs a server"], 2, "Transactions and locks between processes are built in."],
  ["m", "A journal in which lines are only appended is damaged by a crash. What is broken?", ["All entries","The first line","Nothing can ever be broken","At most the end, that is the last line"], 3, "When reading you recognise an incomplete last line and leave it out."],
  ["o", `import os, tempfile
d = tempfile.mkdtemp(); p = os.path.join(d, "a"); t = os.path.join(d, "t")
open(p, "w").close()
with open(t, "w") as f: f.write("new")
os.replace(t, p)
print(open(p).read(), os.listdir(d))`, ["new ['a']","new ['a', 't']"," ['a']","FileExistsError"], 0, "The old content is replaced, and the temporary name is gone."],
  ["o", `import os, tempfile
with tempfile.TemporaryDirectory() as d:
    open(os.path.join(d, "x"), "w").close()
    a = os.path.exists(d)
print(a, os.path.exists(d))`, ["True True","True False","False False","OSError: the folder is not empty"], 1, "At the end of the block the folder is deleted with everything in it."],
  ["o", `import os, tempfile
with tempfile.NamedTemporaryFile(delete_on_close=False) as f:
    f.close()
    a = os.path.exists(f.name)
print(a, os.path.exists(f.name))`, ["False False","True True","True False","ValueError: closed file"], 2, "Closing does not delete it, the end of the block does."],
  ["o", `import json, io
f = io.StringIO()
try:
    json.dump({"a": 1, "b": {1, 2}}, f)
except TypeError:
    print(repr(f.getvalue()))`, ["''","'{\"a\": 1}'","'{\"a\": 1, \"b\": [1, 2]}'","'{\"a\": 1, \"b\": '"], 3, "It writes piece by piece. In a real file this rest would remain."],
  ["o", `import os, tempfile
p = os.path.join(tempfile.mkdtemp(), "lock")
got = []
for who in "ab":
    try:
        with open(p, "x"): got.append(who)
    except FileExistsError:
        got.append("-")
print(got)`, ["['a', '-']","['a', 'b']","['-', '-']","['-', 'b']"], 0, "The file still exists, so the second one cannot create it."],
  ["o", `state = {"n": 100}
a = dict(state); b = dict(state)
a["n"] += 5; state = a
b["n"] += 3; state = b
print(state["n"])`, ["108","103","105","100"], 1, "The lost update in small: b started from the old state."],
  ["o", `import tempfile
f = tempfile.SpooledTemporaryFile(max_size=5, mode="w+b")
f.write(b"abc"); a = f._rolled
f.write(b"defg"); b = f._rolled
f.seek(0); print(a, b, f.read())`, ["True True b'abcdefg'","False False b'abcdefg'","False True b'abcdefg'","False True b'defg'"], 2, "From the sixth byte on it moves to the disk, for the user nothing changes."],
  ["o", `from pathlib import PurePosixPath as P
p = P("/data/state.json")
print(p.with_name("." + p.name + ".tmp"), p.with_suffix(".tmp"))`, ["/data/state.json.tmp /data/state.tmp",".state.json.tmp state.tmp","/data/.state.tmp /data/state.json.tmp","/data/.state.json.tmp /data/state.tmp"], 3, "with_name changes the last part, with_suffix only the ending. Both stay in the folder."],
  ["o", `log = '{"a": 1}\\n{"b": 2}\\n{"c": '
import json
good = []
for line in log.split("\\n"):
    try: good.append(json.loads(line))
    except ValueError: break
print(good)`, ["[{'a': 1}, {'b': 2}]","[{'a': 1}, {'b': 2}, {'c': None}]","[]","JSONDecodeError"], 0, "A crash cut off the last line of the journal, everything before it is usable."],
  ["o", `steps = []
class W:
    def __enter__(self): steps.append("tmp"); return self
    def __exit__(self, t, e, tb): steps.append("delete" if t else "replace")
for bad in (0, 1):
    try:
        with W(): 1 / (1 - bad)
    except ZeroDivisionError: steps.append("error")
print(steps)`, ["['tmp', 'replace', 'tmp', 'replace', 'error']","['tmp', 'replace', 'tmp', 'delete', 'error']","['tmp', 'replace', 'tmp', 'delete']","['tmp', 'delete', 'tmp', 'delete', 'error']"], 1, "Success swaps, an error cleans up, and the exception goes on to the caller."],
  ["o", `version, content = 1, "old"
def save(new, seen):
    global version, content
    if seen != version: return False
    version += 1; content = new
    return True
print(save("a", 1), save("b", 1), content, version)`, ["True True b 3","True False b 2","True False a 2","False False old 1"], 2, "The second writer had seen version 1, but now it is 2. It has to read again."],
  ["o", `import os, tempfile
d = tempfile.mkdtemp(); p = os.path.join(d, "s")
with open(p, "w") as f: f.write("old")
try:
    with open(p, "w") as f:
        raise RuntimeError
except RuntimeError:
    print(repr(open(p).read()))`, ["'old'","RuntimeError","None","''"], 3, "Opening alone emptied the file. That is the gap."],
  ["t", "How do you write a file so that a crash can never destroy it?", "I write the new version into a temporary file in the same folder, flush it, call `os.fsync`, and close it. Then `os.replace` puts it in the place of the old one. This step is atomic, so at each moment there is a complete version: before it the old one, after it the new one. If an exception occurs, I delete the temporary file and pass the exception on. In addition I take over the rights of the old file, since temporary files are readable only for the owner. I pack this into a context manager."],
  ["t", "Why does the temporary file have to be in the same folder as the target?", "`os.replace` changes only an entry in the file system and therefore works only within a single one. `/tmp` is often a separate one, frequently even in memory. Then the call fails with an error about a cross-device link. A move by copying would work, but the target would be incomplete for a while, and exactly this is to be avoided. In the same folder it is in addition certain that the rights to write are there and that a full disk is noticed before the swap and not after it."],
  ["t", "What does `os.fsync` add to the pattern with `os.replace`?", "`replace` protects against a crash of the program and against readers who come at the wrong moment. The operating system, however, writes contents and names to the drive later and not necessarily in this order. After a power failure the new name may point to a file whose content never arrived. `fsync` on the temporary file before the swap forces the content down first. If the change itself must also survive for certain, I call it for the folder as well. It costs milliseconds, so I leave it out for caches."],
  ["t", "What is a lost update with files, and how do you prevent it?", "Two processes read the same state, each one changes its copy and writes it back. The second writer overwrites the change of the first, although every single write was atomic. No error appears. Reading, changing and writing therefore have to be protected together: with a lock that is taken before reading and released after writing. Alternatively with a version number that is checked before writing, and a repetition if it has changed. Or by giving each process its own file. With several writers I usually take SQLite."],
  ["t", "Compare a lock file with a lock of the operating system.", "A lock file is created with mode `x`: whoever succeeds has the lock. That is simple and works everywhere, but after a crash the file remains and blocks everybody, and cleaning up automatically has its own races. A lock of the system, `flock` or `msvcrt.locking`, hangs on an open file; when the process ends, no matter how, it is released. It can wait or report at once. Both are only an agreement and unreliable on network drives. I prefer the system’s lock, usually through `filelock`."],
  ["t", "How do you ensure that a scheduled job never runs twice at the same time?", "At the start the job opens a lock file of its own and tries to take a lock of the system without waiting. If this fails, a run is still active; the job writes a line into the log and ends without an error. If it succeeds, it holds the file open until the end. If the job crashes, the system releases the lock. A lock file by existence alone would remain after a crash. If the job can run on several computers, I need a lock in the database or in the scheduler itself, since file locks do not reach over the network reliably."],
  ["t", "Which risks do temporary files have, and how does `tempfile` help?", "Folders such as `/tmp` can be written by everybody. A predictable name leads to collisions between two runs, and an attacker can put a link there beforehand, so that my program overwrites another file. In addition others could read the content. `tempfile` chooses a random name, creates the file exclusively, so that it must be new, and gives rights only to the owner. The context managers clean up, even after an exception. `mktemp` should not be used, since it returns only a name and the gap comes back."],
  ["t", "A program writes a state of 200 MB atomically every second. What do you propose?", "Atomic replacement writes everything anew for each small change; that costs time and wears out the drive. If only little changes, I append the changes to a journal, a line per change, and write the whole state anew atomically only from time to time, after which the journal begins again. At the start I read the state and then the journal, leaving out an incomplete last line. As this is in principle what a database does, I would look at SQLite first: transactions, only changed pages are written, and locks between processes."],
  ["t", "What does a reader see that opens the file while it is being replaced?", "On Linux either the old or the new version, each complete. If it had opened the file before the replacement, it keeps the old content until it closes it, since the content lives as long as somebody has it open. If it opens it anew, it gets the new one. On Windows the replacement usually fails with a `PermissionError` as long as somebody has the target open; there I try again a few times with short pauses. A program that opens the file twice can see two different versions, so it should read everything at once."],
  ["t", "How would you test `atomic_write`?", "With a real temporary folder. First the normal case: the content is new and no other file remains. Then an exception in the block: the old content is unchanged, the exception comes out, and the temporary file is gone. Then an error in `os.replace` itself, which I produce by monkeypatching, with the same expectations. In addition a missing target and the rights on Linux. For the crash I start a process that is killed in the middle of writing and check that the file is still valid. A real power failure cannot be tested in this way."],
  ["c", "Atomic for bytes", "Write `replace_bytes(path, chunks, fs)`: write all pieces from the iterable `chunks` atomically to `path`. `fs` offers `create(path)` (returns an object with `write` and `close`; error if it exists), `sync(path)`, `replace(a, b)`, `delete(path)`. The temporary name is `path + \".tmp\"`. Order: create, write, close, sync, replace. On any exception close the file (once), delete the temporary file and pass the exception on; if `create` itself fails, delete nothing.", `def replace_bytes(path, chunks, fs):
    f = fs.create(path)
    for c in chunks:
        f.write(c)
    f.close()`, `class FS:
    def __init__(self, fail=None, **files): self.files, self.log, self.fail = files, [], fail
    def _do(self, what):
        self.log.append(what)
        if what == self.fail: raise OSError(what)
    def create(self, p):
        self._do("create")
        if p in self.files: raise FileExistsError(p)
        self.files[p] = b""; fs = self
        class F:
            def write(self, b): fs._do("write"); fs.files[p] += b
            def close(self): fs._do("close")
        return F()
    def sync(self, p): self._do("sync")
    def replace(self, a, b): self._do("replace"); self.files[b] = self.files.pop(a)
    def delete(self, p): self._do("delete"); del self.files[p]
fs = FS(s=b"old"); replace_bytes("s", [b"a", b"b"], fs)
assert fs.files == {"s": b"ab"} and fs.log == ["create", "write", "write", "close", "sync", "replace"], fs.log
for step in ("write", "sync", "replace"):
    fs = FS(step, s=b"old")
    try: replace_bytes("s", [b"a"], fs)
    except OSError as e: assert str(e) == step
    else: raise AssertionError("pass it on")
    assert fs.files == {"s": b"old"} and fs.log.count("close") == 1 and fs.log[-1] == "delete", (step, fs.log)
def bad(): yield b"x"; raise KeyError("source")
fs = FS(s=b"old")
try: replace_bytes("s", bad(), fs)
except KeyError: pass
assert fs.files == {"s": b"old"} and fs.log == ["create", "write", "close", "delete"], fs.log
fs = FS(**{"s": b"old", "s.tmp": b"of somebody else"})
try: replace_bytes("s", [b"a"], fs)
except FileExistsError: pass
assert fs.files["s.tmp"] == b"of somebody else"`, `def replace_bytes(path, chunks, fs):
    tmp = path + ".tmp"
    f = fs.create(tmp)
    closed = False
    try:
        for c in chunks:
            f.write(c)
        closed = True
        f.close()
        fs.sync(tmp)
        fs.replace(tmp, path)
    except BaseException:
        if not closed:
            f.close()
        fs.delete(tmp)
        raise`],
  ["c", "A journal that survives", "Write the class `Journal(file)` for a dict that survives crashes. `file` is a text file object opened with `\"a+\"` (methods `seek`, `read`, `write`, `flush`). Each change is one JSON line: `[\"set\", key, value]` or `[\"del\", key]`. On creation read the existing lines; ignore an incomplete or invalid LAST line, but raise `ValueError` for an invalid earlier one. Methods: `set(k, v)`, `delete(k)` (KeyError if missing, writes nothing), attribute `data`. Write the line and flush before changing `data`. If the last line was cut off without a line break, begin with a line break when writing next (such a broken line in the middle is then skipped when reading, if it is directly followed by a valid line written after it: treat a line that is invalid as acceptable only if it starts with `[` and is not valid JSON; any other content is a ValueError).", `import json
class Journal:
    def __init__(self, file):
        self.file, self.data = file, {}
    def set(self, k, v): self.data[k] = v
    def delete(self, k): del self.data[k]`, `import io, json
def new(text=""):
    f = io.StringIO(); f.write(text); return f
f = new(); j = Journal(f)
j.set("a", 1); j.set("b", [2]); j.delete("a")
assert j.data == {"b": [2]}
assert [json.loads(x) for x in f.getvalue().splitlines()] == [["set", "a", 1], ["set", "b", [2]], ["del", "a"]]
try: j.delete("zz")
except KeyError: pass
else: raise AssertionError
assert f.getvalue().count("\\n") == 3
assert Journal(new(f.getvalue())).data == {"b": [2]}
g = new('["set", "a", 1]\\n["set", "b"'); k = Journal(g)
assert k.data == {"a": 1}
k.set("c", 3)
assert Journal(new(g.getvalue())).data == {"a": 1, "c": 3}, g.getvalue()
try: Journal(new('garbage\\n["set", "a", 1]\\n'))
except ValueError: pass
else: raise AssertionError("damaged")
class Full(io.StringIO):
    def write(self, s): raise OSError("disk full")
h = Journal(Full())
try: h.set("x", 1)
except OSError: pass
assert h.data == {}, "first the disk, then the memory"`, `import json
class Journal:
    def __init__(self, file):
        self.file, self.data = file, {}
        file.seek(0)
        text = file.read()
        self.cut = bool(text) and not text.endswith("\\n")
        for line in text.splitlines():
            try:
                what, key, *value = json.loads(line)
            except ValueError:
                if not line.startswith("["):
                    raise ValueError(f"damaged journal: {line!r}") from None
                continue
            if what == "set":
                self.data[key] = value[0]
            else:
                self.data.pop(key, None)
    def _write(self, entry):
        self.file.write("\\n" * self.cut + json.dumps(entry) + "\\n")
        self.file.flush()
        self.cut = False
    def set(self, k, v):
        self._write(["set", k, v])
        self.data[k] = v
    def delete(self, k):
        if k not in self.data:
            raise KeyError(k)
        self._write(["del", k])
        del self.data[k]`],
  ["c", "Change without a lock", "Write `update(store, key, change, tries=5)`. `store.get(key)` returns `(value, version)`, for a missing key `(None, 0)`. `store.put(key, value, expected)` writes only if the version is still `expected` and returns True or False. Calculate `change(value)`, try to write, and repeat with a freshly read value if somebody was faster. Return the new value. If `change` returns the same value (`==`), write nothing. After `tries` failed attempts raise `RuntimeError`.", `def update(store, key, change, tries=5):
    value, version = store.get(key)
    new = change(value)
    store.put(key, new, version)
    return new`, `class Store:
    def __init__(self, busy=0): self.d, self.busy, self.puts, self.gets = {}, busy, 0, 0
    def get(self, k): self.gets += 1; return self.d.get(k, (None, 0))
    def put(self, k, v, expected):
        self.puts += 1
        if self.busy:
            self.busy -= 1; old, n = self.d.get(k, (0, 0)); self.d[k] = ((old or 0) + 100, n + 1)
        if self.d.get(k, (None, 0))[1] != expected: return False
        self.d[k] = (v, expected + 1); return True
s = Store(); inc = lambda v: (v or 0) + 1
assert update(s, "a", inc) == 1 and update(s, "a", inc) == 2 and s.d["a"] == (2, 2)
t = Store(busy=2); assert update(t, "a", inc) == 201 and t.puts == 3 and t.gets == 3
n = s.puts; assert update(s, "a", lambda v: v) == 2 and s.puts == n
u = Store(busy=99)
try: update(u, "a", inc, tries=3)
except RuntimeError: assert u.puts == 3
else: raise AssertionError("give up")`, `def update(store, key, change, tries=5):
    for _ in range(tries):
        value, version = store.get(key)
        new = change(value)
        if new == value or store.put(key, new, version):
            return new
    raise RuntimeError(f"{key!r}: too many concurrent changes")`],
],
/* == end atomic-temp-files == */
/* == subprocess-deep == */
'subprocess-deep': [
  ["m", "Why should the command be passed to `subprocess.run` as a list?", ["Each element arrives as exactly one argument, without a shell interpreting it","A list is faster than a text","Texts are forbidden since Python 3","So that Windows can sort them"], 0, "Blanks, semicolons and `$(…)` in a name remain ordinary characters."],
  ["m", "`subprocess.run([\"false\"])` without `check`. What happens?", ["`CalledProcessError`","Nothing visible; only `returncode` is 1","The program is repeated","`OSError`"], 1, "With `check=True` a failure becomes an exception."],
  ["m", "Why does `Popen(cmd, stdout=PIPE)` followed by `p.wait()` hang with much output?", ["`wait` has an error","The child has crashed","The pipe is full, the child waits for a reader and the parent for the child","Python locks the GIL"], 2, "`communicate()` reads while it is waiting."],
  ["m", "How big is a pipe’s buffer on Linux by default?", ["512 bytes","1 GiB","Unlimited","64 KiB"], 3, "That is why tests with little output do not find the deadlock."],
  ["m", "What does `communicate()` do?", ["It serves stdin, stdout and stderr at the same time and waits for the end","It sends a signal to the child","It opens a network connection","It returns the first line"], 0, "`run` uses it internally."],
  ["m", "What does a `returncode` of `-9` mean on Linux?", ["Nine errors","The process was ended by signal 9","The program was not found","It ran for 9 seconds"], 1, "Negative numbers stand for signals. Often it was the OOM killer."],
  ["m", "Which exception comes when the program is not installed?", ["`CalledProcessError`","`TimeoutExpired`","`FileNotFoundError`","`ImportError`"], 2, "Nothing was started. `shutil.which` checks it beforehand."],
  ["m", "What protects against argument injection such as a file named `-rf`?", ["`shell=True`","`check=True`","Quotation marks around the name","`--` before the name or an absolute path"], 3, "The list keeps out the shell, but the program still interprets options."],
  ["m", "What is `shlex.quote` right for?", ["For a text that a POSIX shell will interpret, such as with ssh","For `cmd.exe`","For every list passed to `run`","For SQL"], 0, "In a list the additional quotation marks would become a part of the argument."],
  ["m", "A scheduled job hangs, by hand it runs. The child asks “overwrite?”. What helps?", ["`check=True`","`stdin=subprocess.DEVNULL`","`shell=True`","`encoding=\"utf-8\"`"], 1, "The child sees the end of the input at once instead of waiting."],
  ["m", "`run(..., shell=True, timeout=5)` returns only after minutes. Why?", ["The timeout counts in minutes","The shell ignores signals","Only the shell was killed; its children live and hold the pipe open","`run` repeats the command"], 2, "A process group reaches the whole family."],
  ["m", "How do you end a child and everything it has started, on Linux?", ["`p.kill()` twice","`os.remove(p.pid)`","`del p`","Start it with `process_group=0`, then `os.killpg`"], 3, "The signal goes to all processes of the group."],
  ["m", "What is the right order for ending?", ["`terminate()`, wait a few seconds, then `kill()`","`kill()`, then `terminate()`","Only `kill()`","`wait()`, then `terminate()`"], 0, "So the program can still clean up. On Windows both are equally hard."],
  ["m", "A program writes 5 GB to the standard output. How do you get it into a file?", ["`capture_output=True` and then write","Pass the open file as `stdout=`","`shell=True` and `>`","`print` in a loop"], 1, "The child writes directly, not a byte passes through Python."],
  ["m", "What does `stderr=subprocess.STDOUT` do?", ["It suppresses errors","It turns errors into exceptions","Both streams go into the same pipe","It swaps the two"], 2, "So there is only one pipe to read, in the right order."],
  ["m", "The lines of a child arrive only all at once at the end. Why?", ["`for line in p.stdout` waits for the end","Pipes sort lines","Python has the GIL","The child collects its output in a buffer when it writes into a pipe"], 3, "Python children: `-u`. The parent cannot change it from outside."],
  ["m", "Why do passwords not belong in the arguments of a program?", ["Other users see them in the list of processes","They are too long","Special characters are lost","The program forgets them"], 0, "Use an environment variable, stdin or a file with tight rights."],
  ["m", "Text appears on `stderr`, and `returncode` is 0. Has it failed?", ["Yes, always","No, many programs write progress and warnings there","Only on Windows","Only with `check=True`"], 1, "Only the return code decides."],
  ["m", "Which output of `git` should a program read?", ["The coloured one","That of `git status`","`git status --porcelain`","That of the help"], 2, "It is made for machines and does not change with version and language."],
  ["m", "What is the main reason for `Popen` instead of `run`?", ["It is safer","It needs no list","It checks the return code","You want to do something while the child is still running"], 3, "Reading along, several at once, a dialogue. Otherwise `run`."],
  ["o", `import shlex
print(shlex.split("cp 'my file.txt' /tmp"))`, ["['cp', 'my file.txt', '/tmp']","['cp', \"'my\", \"file.txt'\", '/tmp']","['cp', \"'my file.txt'\", '/tmp']","['cp', 'my', 'file.txt', '/tmp']"], 0, "It splits like a shell and removes the quotation marks."],
  ["o", `print("cp 'my file.txt' /tmp".split())`, ["['cp', 'my file.txt', '/tmp']","['cp', \"'my\", \"file.txt'\", '/tmp']","[\"cp 'my file.txt' /tmp\"]","['cp', 'my', 'file.txt', '/tmp']"], 1, "`str.split` knows nothing of quotation marks. So write the list yourself."],
  ["o", `import shlex
print(shlex.quote("a.txt"), shlex.quote("a; ls"))`, ["'a.txt' 'a; ls'","a.txt a\\; ls","a.txt 'a; ls'","a.txt \"a; ls\""], 2, "Only what needs it is quoted, in single quotation marks."],
  ["o", `import shlex
print(shlex.join(["echo", "a b", "$HOME"]))`, ["echo a b $HOME","echo \"a b\" \"$HOME\"","'echo' 'a b' '$HOME'","echo 'a b' '$HOME'"], 3, "Useful for the log: you can copy it into a shell."],
  ["o", `import subprocess, sys
r = subprocess.run([sys.executable, "-c", "import sys; sys.exit(3)"])
print(r.returncode)`, ["3","0","None","CalledProcessError"], 0, "No exception without `check=True`.", {"local":"starts a process"}],
  ["o", `import subprocess, sys
try:
    subprocess.run([sys.executable, "-c", "1/0"], check=True, capture_output=True, encoding="utf-8")
except subprocess.CalledProcessError as e:
    print(e.returncode, e.stderr.split()[-4:])`, ["0 []","1 ['ZeroDivisionError:', 'division', 'by', 'zero']","1 []","3 ['ZeroDivisionError:', 'division', 'by', 'zero']"], 1, "The traceback of the child stands in its stderr, and only there.", {"local":"starts a process"}],
  ["o", `import subprocess, sys
r = subprocess.run([sys.executable, "-c", "print('hi')"], capture_output=True)
print(type(r.stdout).__name__, len(r.stdout.split()))`, ["str 1","NoneType 0","bytes 1","list 1"], 2, "Without `encoding` or `text=True` you get bytes.", {"local":"starts a process"}],
  ["o", `import subprocess, sys
r = subprocess.run([sys.executable, "-c", "import sys; print(len(sys.argv[1:]))", "a b", "; ls"], capture_output=True, encoding="utf-8")
print(r.stdout.strip())`, ["4","1","3","2"], 3, "Two elements of the list, two arguments, no matter what is in them.", {"local":"starts a process"}],
  ["o", `import subprocess
try:
    subprocess.run(["surely-not-there-4711"], check=True)
except Exception as e:
    print(type(e).__name__)`, ["FileNotFoundError","CalledProcessError","ModuleNotFoundError","PermissionError"], 0, "It never ran, so there is no return code either.", {"local":"starts a process"}],
  ["o", `import subprocess, sys
code = "import sys; print('out'); print('err', file=sys.stderr)"
r = subprocess.run([sys.executable, "-c", code], stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, encoding="utf-8")
print(repr(r.stdout.strip()), r.stderr)`, ["'out' ","'out' None","'out err' None","'out' err"], 1, "What was not captured is None, not an empty text.", {"local":"starts a process"}],
  ["o", `import subprocess, sys
r = subprocess.run([sys.executable, "-c", "print(input()[::-1])"], input="abc\\n", capture_output=True, encoding="utf-8")
print(r.stdout.strip(), r.returncode)`, ["abc 0"," 1","cba 0","cba None"], 2, "`input=` goes to the standard input of the child.", {"local":"starts a process"}],
  ["o", `import subprocess, sys
p = subprocess.Popen([sys.executable, "-c", "input()"], stdin=subprocess.PIPE)
a = p.poll()
p.communicate(b"x\\n")
print(a, p.returncode)`, ["0 0","None None","0 None","None 0"], 3, "`poll` returns None as long as the child runs, afterwards the return code is known.", {"local":"starts a process"}],
  ["t", "What does a good call of an external program look like, and why?", "`subprocess.run` with a list, so that no shell interprets anything; `check=True`, so that a failure becomes an exception; a `timeout`, so that nothing hangs for ever; captured output with an explicit encoding if it is small; `stdin=DEVNULL` in jobs without a user. I catch `FileNotFoundError`, `CalledProcessError` and `TimeoutExpired` at one place and take the last lines of `stderr` into the message, since the standard text does not contain them. All of this belongs in one helper function that also logs the command and its duration."],
  ["t", "Explain the deadlock with `Popen`, `PIPE` and `wait()`.", "The output of the child goes into a pipe, a buffer of the operating system with limited space, 64 KiB on Linux. When it is full, the child’s write call blocks until somebody reads. The parent, however, is in `wait()` and waits for the child to end. Both wait for each other for ever. With small output nothing is noticed, so tests pass. `communicate()` solves it because it reads all pipes at the same time while waiting. Reading first `stdout` completely and then `stderr` has the same problem if `stderr` becomes full meanwhile."],
  ["t", "What is shell injection, and what is the right protection?", "With `shell=True` a shell interprets the text. If a part comes from outside, it can contain `;`, `|` or `$(…)` and thereby execute further commands with the rights of my program. Filtering characters is error-prone. The right protection is to use no shell: a list in which each argument stands alone and reaches the program unchanged. In addition I protect against options hidden in names, with `--` or absolute paths, and check values such as branches against permitted ones. If a remote shell is unavoidable, `shlex.quote`."],
  ["t", "A child is still running after the timeout. How does that happen, and what do you do?", "`run` kills only the process it started. If this was a shell or a tool that starts others itself, those survive, and since they have inherited the pipe, my program may even go on waiting for its end. I therefore avoid `shell=True` and start the child in a process group of its own, `process_group=0`. When the time is up I send `SIGTERM` to the group with `os.killpg`, give it a few seconds for cleaning up, and then send `SIGKILL`. On Windows I use a job object or go through the children with `psutil`."],
  ["t", "How do you show the progress of a program that runs for a long time?", "I use `Popen` with `stdout=PIPE` and `stderr=STDOUT`, so there is only a single pipe, and read it line by line in a loop. Since it is always being read, it cannot become full. After the loop I wait and check the return code myself. If lines arrive late, the child is buffering because it does not write into a terminal; for Python `-u` helps, other programs have switches. If I need both streams separately or many children at the same time, I use `asyncio.create_subprocess_exec` or a thread per stream."],
  ["t", "How do you connect two programs as in `a | b` without a shell?", "I start the first with `stdout=PIPE` and the second with `stdin=first.stdout`. Then I close `first.stdout` in my program: otherwise a reader remains, and the first one would not learn by a broken pipe that the second has stopped. Then I call `communicate()` on the second and `wait()` on the first and check both return codes. In a shell only the last one counts without `pipefail`. Often it is simpler to do one of the two steps in Python, for example filtering the lines."],
  ["t", "When do you call an external program, and when do you use a library?", "For copying, searching, packing and HTTP the standard library or a package is better: it runs on all systems, gives exceptions with details, needs no quoting and does not start a process for each file. An external program is right if it is the reference for its task, such as `git`, `ffmpeg` or `pg_dump`, if it should be separated from my process because of memory or crashes, or if there is no good library. Then I read its output for machines, JSON or porcelain, and fix the language of its messages."],
  ["t", "How do you test code that starts external programs?", "I pass the function that starts them into my code or replace it in the test. A fake notes the commands and returns prepared results, so I check quickly that the right arguments are built and how my code reacts to a failure, a timeout and strange output. Because the fake knows nothing of the real program, I add a few integration tests with the real one, which are skipped if it is missing. For testing my helper itself I start `sys.executable` with small scripts, since Python is certainly there."],
  ["t", "How do you pass secrets to a child process?", "Not as an argument: the command line can be seen by other users with `ps`, and it often ends up in logs. Environment variables are better, but they are inherited by all further children and can be read by the same user. Even better is the standard input, if the program supports it, or a file with rights only for the owner whose path I pass. In my helper I mask secrets in the log. And I give the child only the variables it needs instead of copying my whole environment."],
  ["t", "What does `check=True` not notice?", "It looks only at the return code. A program can return 0 although it did nothing useful, for example if a pattern matched no file, or it writes warnings only to `stderr`. In a shell pipeline only the last program counts, so an error in the first one stays hidden. Conversely some programs use numbers other than 0 without there being an error: `grep` returns 1 when it finds nothing, `diff` when there are differences. There I evaluate `returncode` myself. And for important results I check the result, for example whether the file exists and has a plausible size."],
  ["c", "Build a safe command", "Write `command(program, options, files)` returning a list for `subprocess`. `options` is a dict: a name with one letter becomes `-x`, a longer one `--name`; `_` in names becomes `-`. `True` only sets the switch, `False` and `None` leave it out, a list repeats the option, every other value follows as an own element (`str`), for long names as `--name=value`. Then `--` and the files as text follow, but only if there are files. Raise `ValueError` for a name that does not consist of letters, digits, `_`, or for a zero byte in any value.", `def command(program, options, files):
    out = [program]
    for k, v in options.items():
        out += ["--" + k, v]
    return out + files`, `from pathlib import PurePosixPath
assert command("tar", {"c": True, "f": "a b.tar", "v": False}, ["-rf", PurePosixPath("x/y")]) == ["tar", "-c", "-f", "a b.tar", "--", "-rf", "x/y"]
assert command("rsync", {"dry_run": True, "exclude": ["*.tmp", ".git"], "bwlimit": 100, "z": None}, []) == ["rsync", "--dry-run", "--exclude=*.tmp", "--exclude=.git", "--bwlimit=100"]
assert command("x", {"v": [True, True], "n": 0}, []) == ["x", "-v", "-v", "-n", "0"]
for o, f in (({"a b": 1}, []), ({"x;ls": True}, []), ({"": 1}, []), ({"x": "a\\0b"}, []), ({}, ["a\\0"])):
    try: command("x", o, f)
    except ValueError: continue
    raise AssertionError((o, f))`, `import re
def command(program, options, files):
    def text(v):
        v = str(v)
        if "\\0" in v:
            raise ValueError("zero byte")
        return v
    out = [program]
    for name, value in options.items():
        if not re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9_]*", name):
            raise ValueError(name)
        for v in value if isinstance(value, list) else [value]:
            if v is None or v is False:
                continue
            if len(name) == 1:
                out += ["-" + name] + ([] if v is True else [text(v)])
            else:
                flag = "--" + name.replace("_", "-")
                out.append(flag if v is True else f"{flag}={text(v)}")
    if files:
        out += ["--", *map(text, files)]
    return out`],
  ["c", "One helper for all", "Write `sh(args, timeout=10, input=None)`: start the program (a list, no shell), return its stdout as `str` (UTF-8, broken bytes replaced). Errors become `CommandError` with the attribute `kind`: `\"missing\"` (not found), `\"timeout\"`, `\"failed\"`; for `\"failed\"` also `code`, and the text of the exception contains the last line of stderr that is not empty. Without `input` the child sees an empty standard input.", `import subprocess
class CommandError(Exception):
    def __init__(self, kind, text="", code=None):
        super().__init__(text); self.kind, self.code = kind, code
def sh(args, timeout=10, input=None):
    return subprocess.run(args, capture_output=True, text=True).stdout`, `import sys
py = sys.executable
assert sh([py, "-c", "import sys; print(sys.argv[1])", "a; b"]).strip() == "a; b"
assert sh([py, "-c", "import sys; sys.stdout.buffer.write(b'\\\\xffo\\\\xc3\\\\xbc')"]) == "\\ufffdoü"
assert sh([py, "-c", "import sys; print(sys.stdin.read())"], input="ü").strip() in ("ü", "\\u00c3\\u00bc")
def kind(*a, **k):
    try: sh(*a, **k)
    except CommandError as e: return e
    raise AssertionError("CommandError expected")
assert kind(["surely-not-there-4711"]).kind == "missing"
assert kind([py, "-c", "import time; time.sleep(30)"], timeout=1).kind == "timeout"
e = kind([py, "-c", "import sys; print('first\\\\ndisk full\\\\n', file=sys.stderr); sys.exit(7)"])
assert (e.kind, e.code) == ("failed", 7) and "disk full" in str(e) and "first" not in str(e)
assert kind([py, "-c", "input()"], timeout=5).kind == "failed", "stdin must be empty"`, `import subprocess
class CommandError(Exception):
    def __init__(self, kind, text="", code=None):
        super().__init__(text); self.kind, self.code = kind, code
def sh(args, timeout=10, input=None):
    try:
        r = subprocess.run(args, capture_output=True, timeout=timeout, input=(input or "").encode("utf-8"))
    except FileNotFoundError:
        raise CommandError("missing", f"not found: {args[0]}") from None
    except subprocess.TimeoutExpired:
        raise CommandError("timeout", f"longer than {timeout} s") from None
    if r.returncode:
        lines = [l for l in r.stderr.decode("utf-8", "replace").splitlines() if l.strip()]
        raise CommandError("failed", lines[-1] if lines else "no message", r.returncode)
    return r.stdout.decode("utf-8", "replace")`, {"local":"starts processes"}],
  ["c", "The pipe as a model", "Simulate the deadlock without processes. `simulate(steps, capacity)`: `steps` is a list for the child: `(\"out\", n)` and `(\"err\", n)` write n bytes into the pipe `out` or `err`, each with room for `capacity` bytes. The function takes a third argument `reader`: `\"wait\"` (reads nothing until the child ends), `\"out first\"` (reads only `out` until the child ends, then `err`), `\"both\"` (reads both all the time). A write larger than the capacity is allowed if the pipe is being read. Return `\"done\"` or `(\"deadlock\", index of the step that blocks)`.", `def simulate(steps, capacity, reader):
    total = sum(n for _, n in steps)
    return "done" if total <= capacity else ("deadlock", len(steps) - 1)`, `s = [("out", 30), ("err", 40), ("out", 40)]
assert simulate(s, 64, "wait") == ("deadlock", 2)
assert simulate(s, 64, "out first") == "done" and simulate(s, 64, "both") == "done"
assert simulate(s, 70, "wait") == "done", "each pipe has its own room"
t = [("err", 64), ("out", 500), ("err", 1), ("out", 1)]
assert simulate(t, 64, "wait") == ("deadlock", 1)
assert simulate(t, 64, "out first") == ("deadlock", 2) and simulate(t, 64, "both") == "done"
assert simulate([], 1, "wait") == "done" and simulate([("out", 0)], 0, "wait") == "done"`, `def simulate(steps, capacity, reader):
    read = {"wait": (), "out first": ("out",), "both": ("out", "err")}[reader]
    full = {"out": 0, "err": 0}
    for i, (pipe, n) in enumerate(steps):
        if pipe in read:
            continue
        full[pipe] += n
        if full[pipe] > capacity:
            return ("deadlock", i)
    return "done"`],
],
/* == end subprocess-deep == */
/* == mmap-compression == */
'mmap-compression': [
  ["m", "Why does compressing JPEG files bring almost nothing?", ["They are already compressed, no repetitions are left","Pictures may not be compressed","They are too small","`gzip` works only with text encodings"], 0, "The result can even become a few bytes larger."],
  ["m", "Which compression is the best choice for your own large logs in Python 3.14?", ["`bz2`","`zstd`","`lzma` at the highest level","None, logs do not shrink"], 1, "Much faster than gzip at about the same or a smaller size, and in the standard library."],
  ["m", "When is `xz` (lzma) a good choice?", ["For live logs","For encrypted data","For something that is packed once and downloaded very often","For small network messages"], 2, "Packing takes long, but the file becomes the smallest."],
  ["m", "What does `gzip` level 9 compared with 6 usually bring?", ["Half the size","Faster decompression","A better checksum","Hardly any smaller files at several times the time"], 3, "That is why Python 3.15 changed its default to 6."],
  ["m", "How do you compress a file of 50 GB with little memory?", ["`gzip.open(dst, \"wb\")` and `shutil.copyfileobj`","`gzip.compress(open(src, \"rb\").read())`","`zlib.compress` in a thread","Read it with `readlines`"], 0, "The data goes through in pieces."],
  ["m", "Why is `seek` in a `.gz` file expensive?", ["The file has to be written anew","Everything before the position has to be decompressed","It needs administrator rights","gzip does not know `seek`"], 1, "Compressed data has no fixed places to jump to."],
  ["m", "What is the main difference between ZIP and `tar.gz`?", ["ZIP cannot contain folders","tar is encrypted","ZIP compresses each file alone, `tar.gz` everything together in one stream","ZIP is limited to Windows"], 2, "So ZIP can take out single files, and tar.gz shrinks small similar files better."],
  ["m", "Where does a ZIP file keep its directory?", ["At the beginning","In a second file","In each entry only","At the end"], 3, "That is why it cannot be read properly before it has arrived completely."],
  ["m", "What is “zip slip”?", ["Names such as `../../x` in an archive lead out of the target folder","A ZIP that is missing its end","Unpacking too slowly","A wrong checksum"], 0, "Check each path after resolving it, or use filters."],
  ["m", "What does `tarfile`’s `filter=\"data\"` do?", ["It unpacks only text files","It refuses paths and links that lead outside, and devices, and tames rights","It checks for viruses","It limits the size"], 1, "It has been the default only since Python 3.14. It does not limit the size."],
  ["m", "Why does looking at `info.file_size` not protect against a bomb?", ["It is always 0","It counts only folders","It is a claim by whoever made the archive","It is given in bits"], 2, "Count while unpacking and stop at your own limit."],
  ["m", "Which limits belong to unpacking foreign archives?", ["Only the size of the upload","Only the time","The length of the names","Total bytes, number of files and ratio"], 3, "Ten million empty files are also an attack."],
  ["m", "Why is an archive unpacked into a temporary folder first?", ["So that either everything or nothing becomes visible","Because it is faster","Because `zipfile` demands it","To save space"], 0, "After an error the folder simply disappears."],
  ["m", "Two archives of the same files have different hashes. What is a typical reason?", ["SHA-256 is random","Times of creation and the order of files","The compression is lossy","The files are encrypted"], 1, "Sort the names, set fixed times, `mtime=0`."],
  ["m", "What does `mmap.mmap(f.fileno(), 0, access=ACCESS_READ)` do at first?", ["It reads the whole file","It copies it to `/tmp`","It only sets up the mapping; pages are read when touched","It locks the file"], 2, "So even a huge file opens at once."],
  ["m", "When does `mmap` pay off least?", ["For a binary search in a large sorted file","When 20 processes read the same model","For an index with many jumps","When reading a file once from front to back"], 3, "There `read` in pieces is as fast and simpler."],
  ["m", "What happens if somebody shortens a file that you have mapped, and you access the missing part?", ["The process can crash with `SIGBUS`","An `IndexError`","You get zeros","The file grows again"], 0, "No Python exception, that is the danger of mmap with changing files."],
  ["m", "In which order do you compress and encrypt?", ["First encrypt, then compress","First compress, then encrypt","The order does not matter","Never both"], 1, "Encrypted data looks like chance and no longer shrinks."],
  ["m", "1000 small JSON files each compressed alone hardly shrink. Why?", ["JSON cannot be compressed","The level is too low","The repetitions lie between the files, not within one","Small files are not allowed"], 2, "Together in one stream, as in `tar.gz`, they shrink to a fraction."],
  ["m", "Which program keeps Linux rights and links completely?", ["ZIP","gzip","zlib","tar"], 3, "ZIP knows only a part of them, gzip none at all: it has just one stream."],
  ["o", `import zlib
data = b"ab" * 5000
print(len(zlib.compress(data)) < 100, zlib.decompress(zlib.compress(data)) == data)`, ["True True","False True","True False","False False"], 0, "Many repetitions, and nothing is lost."],
  ["o", `import zlib, random
noise = random.Random(1).randbytes(10_000)
print(len(zlib.compress(noise)) > len(noise))`, ["False","True","zlib.error","None"], 1, "Chance has no repetitions. The header makes it even larger."],
  ["o", `import gzip, io
raw = io.BytesIO()
with gzip.open(raw, "wt", encoding="utf-8", newline="\\n") as f:
    f.write("a\\nb\\n")
raw.seek(0)
with gzip.open(raw, "rt", encoding="utf-8") as f:
    print([line.strip() for line in f])`, ["['a\\nb\\n']","[b'a', b'b']","['a', 'b']","['a', 'b', '']"], 2, "In text mode a compressed file behaves like a normal one."],
  ["o", `import zlib
d = zlib.decompressobj()
out = d.decompress(zlib.compress(bytes(1000)), 10)
print(len(out), d.eof)`, ["1000 True","10 True","1000 False","10 False"], 3, "`max_length` limits the output, there is more to come."],
  ["o", `import io, zipfile
b = io.BytesIO()
with zipfile.ZipFile(b, "w") as z:
    z.writestr("a.txt", "one"); z.writestr("d/b.txt", "two")
with zipfile.ZipFile(b) as z:
    print(z.namelist(), z.read("d/b.txt"))`, ["['a.txt', 'd/b.txt'] b'two'","['a.txt', 'd/', 'd/b.txt'] b'two'","['a.txt', 'b.txt'] b'two'","['a.txt', 'd/b.txt'] 'two'"], 0, "A single file is read directly, as bytes. Folders need no entry of their own."],
  ["o", `import io, zipfile
b = io.BytesIO()
with zipfile.ZipFile(b, "w") as z:
    z.writestr("../x.txt", "hi")
with zipfile.ZipFile(b) as z:
    print(z.namelist())`, ["['x.txt']","['../x.txt']","[]","ValueError"], 1, "The dangerous name is really in there. Only `extract` cleans it; whoever joins it by hand is hit."],
  ["o", `import io, tarfile, tempfile
b = io.BytesIO()
with tarfile.open(fileobj=b, mode="w") as t:
    t.addfile(tarfile.TarInfo("../x"))
b.seek(0)
try:
    with tarfile.open(fileobj=b) as t: t.extractall(tempfile.mkdtemp(), filter="data")
    print("done")
except tarfile.FilterError as e:
    print(type(e).__name__)`, ["done","AbsolutePathError","OutsideDestinationError","FileNotFoundError"], 2, "The data filter refuses names that lead out of the target."],
  ["o", `import gzip
a = gzip.compress(b"x", mtime=0); b = gzip.compress(b"x", mtime=1)
print(a == b, gzip.decompress(a) == gzip.decompress(b))`, ["True True","False False","True False","False True"], 3, "The time stands in the header. The content is the same."],
  ["o", `import io, zipfile
b = io.BytesIO()
with zipfile.ZipFile(b, "w", zipfile.ZIP_DEFLATED) as z:
    z.writestr("zeros", bytes(100_000))
with zipfile.ZipFile(b) as z:
    i = z.getinfo("zeros")
    print(i.file_size, i.compress_size < 1000)`, ["100000 True","100000 False","0 True","1000 True"], 0, "More than a hundred to one. That is how a bomb works."],
  ["o", `import io, tarfile
b = io.BytesIO()
with tarfile.open(fileobj=b, mode="w") as t:
    for n in ("b", "a"):
        i = tarfile.TarInfo(n); i.size = 1; t.addfile(i, io.BytesIO(n.encode()))
b.seek(0)
with tarfile.open(fileobj=b) as t:
    print(t.getnames(), t.extractfile("a").read())`, ["['a', 'b'] b'a'","['b', 'a'] b'a'","['b', 'a'] a","['b', 'a'] None"], 1, "tar keeps the order in which files were added. For equal bytes sort yourself."],
  ["o", `import mmap, os, tempfile
p = os.path.join(tempfile.mkdtemp(), "f")
open(p, "wb").write(b"hello world")
with open(p, "rb") as f, mmap.mmap(f.fileno(), 0, access=mmap.ACCESS_READ) as m:
    print(m[0:5], m.find(b"world"), len(m))`, ["hello 6 11","b'hello' 7 11","b'hello' 6 11","b'hello' 6 4096"], 2, "A mapped file behaves like bytes and has exactly its length.", {"local":"mmap"}],
  ["o", `import mmap, os, tempfile
p = os.path.join(tempfile.mkdtemp(), "f")
open(p, "wb").write(b"abc")
with open(p, "r+b") as f, mmap.mmap(f.fileno(), 0, access=mmap.ACCESS_COPY) as m:
    m[0:1] = b"X"
    print(m[:], open(p, "rb").read())`, ["b'Xbc' b'Xbc'","b'abc' b'abc'","TypeError","b'Xbc' b'abc'"], 3, "ACCESS_COPY changes only your own view, ACCESS_WRITE would change the file.", {"local":"mmap"}],
  ["t", "How do you choose a compression method?", "By three questions: who has to read it, how often is it packed and unpacked, and what kind of data is it? For exchange with unknown partners I take gzip, since everybody knows it. For my own logs, backups and caches zstd: at a similar size much faster in both directions, in the standard library since 3.14. For something that is packed once and downloaded very often, xz may pay off. I do not compress already compressed data. I hardly ever take the highest level, and I measure with my own data before deciding."],
  ["t", "Compare ZIP and `tar.gz`.", "ZIP compresses each file separately and has a directory at the end. So single files can be listed and read quickly, and it is familiar on every system. `tar` strings files together with their rights, owners and links, and the compression goes over the whole stream. That yields smaller archives with many similar files, and it can be unpacked while it is still arriving, but for a single file everything before it must be read. For Linux backups I take tar with zstd, for downloads by users ZIP, for photos without compression."],
  ["t", "Which dangers do foreign archives hold, and how do you unpack them safely?", "First, names and links that lead out of the target folder and overwrite files. I resolve each path and check that it lies below the target, or use `filter=\"data\"` with `tarfile`. Second, bombs: small archives with huge contents or millions of entries. I limit bytes, number and ratio, and count while unpacking, because the stated sizes are claims. Third, special things such as devices, which I refuse. I unpack into an empty temporary folder and rename it only when everything was fine. The contents remain foreign afterwards too."],
  ["t", "What is a decompression bomb, and where can it hit you besides ZIP uploads?", "A small amount of data that becomes enormous when decompressed, because repetitions such as zeros can be represented extremely briefly; with gzip about a thousand to one, with others much more. It fills memory or the disk. Besides archives it hits web servers that accept compressed request bodies, HTTP clients that decompress answers automatically, image libraries, PDF and Office files, which are ZIPs themselves. The remedy is always the same: decompress in pieces with an upper limit, for example with `max_length`, and stop."],
  ["t", "How do you compress large amounts of data with constant memory?", "As a stream. `gzip.open`, `lzma.open` or `zstd.open` return file objects that compress while I write. With `shutil.copyfileobj` I push the source through in pieces. The layers can be put on top of each other: tar into the compressor, this into a file or a socket. For reading it works in the same way, in text mode even line by line. Without a file object I use `compressobj` and at the end call `flush`. Jumping is not possible in this way; if I need it, I compress in blocks and note where they begin."],
  ["t", "What does `mmap` do, and when do you use it?", "It maps a file into the address space of the process. Access works like with bytes, and the operating system loads the pages only when they are touched, and drops them again if memory is scarce. Several processes share the pages. I use it for large files that do not change, with many jumps: indices, binary search in sorted records, big matrices or models used by several workers. For reading once in order it brings nothing. Disadvantages: a file that is shortened leads to a crash, and waiting for the disk is invisible in the code."],
  ["t", "Why can two archives with the same files be different, and why does that matter?", "The formats store more than the content: times of the files and of creation, owners, the order in which the file system delivered them. In addition other versions of the compressor produce other, equally correct bytes. It matters if hashes serve to recognise changes, for caches, and for builds that others are to verify. I sort the names, set times and owners to fixed values, use `mtime=0` with gzip, and pin the tools. If only the content is of interest, I calculate the hash over the uncompressed data instead."],
  ["t", "A nightly backup takes nine hours. How do you look for the cause?", "I measure where the time goes: reading, compressing or writing. If one processor core is at 100 percent, it is the compression. Then I look at the level, since the highest costs several times as much for almost nothing, at the method, zstd instead of gzip, and at the data: photos and videos should only be stored. After that I would use several cores, zstd can do it by itself. If the disk is the limit instead, a faster compression even helps, since less is written. And only changed files should be read at all."],
  ["t", "How does compression work in principle?", "Most general methods combine two ideas. First, passages that have appeared before are replaced by a reference with distance and length. How far back the method looks and how thoroughly it searches is determined by window and level. Second, frequent symbols get short codes and rare ones long codes. Both exploit regularity, so text and logs shrink well, while already compressed, encrypted or random data does not. It is lossless: decompressing restores exactly the same bytes, unlike JPEG or MP3."],
  ["t", "How should a web service accept compressed uploads?", "It limits the size of the request itself before reading it completely. The decompression runs in pieces with an upper limit, and beyond that the request is refused with 413. The stated sizes do not count. For archives there are the checks of names, types and number, and unpacking into a temporary folder that is deleted on failure. The work belongs in a worker process with limited memory and time, not in the event loop. Results are stored under my own names, and what is delivered later gets a fixed content type."],
  ["c", "Decompress with a limit", "Write `gunzip(chunks, limit)`: `chunks` is an iterable of `bytes` pieces of a gzip stream, cut anywhere. Yield decompressed pieces (never empty ones, each at most 65536 bytes). As soon as more than `limit` bytes in total would come out, raise `ValueError` without having yielded more than `limit` bytes. Never hold more than about 64 KiB of output at once (use `max_length`). A stream that ends too early raises `EOFError`; bytes after the end are ignored.", `import gzip
def gunzip(chunks, limit):
    data = gzip.decompress(b"".join(chunks))
    if len(data) > limit:
        raise ValueError("too big")
    yield data`, `import gzip, random
data = random.Random(3).randbytes(3000) + bytes(300_000); packed = gzip.compress(data)
def cut(b, n): return [b[i:i + n] for i in range(0, len(b), n)]
for n in (1, 7, 10_000):
    got = list(gunzip(cut(packed, n), 303_000))
    assert b"".join(got) == data and all(0 < len(g) <= 65536 for g in got)
seen = 0
try:
    for piece in gunzip([gzip.compress(bytes(20_000_000))], 100_000): seen += len(piece)
except ValueError: assert seen <= 100_000
else: raise AssertionError("bomb")
try: list(gunzip(cut(packed, 50)[:-1], 10**9))
except EOFError: pass
else: raise AssertionError("cut off")
assert b"".join(gunzip([gzip.compress(b"abc") + b"rest"], 3)) == b"abc"
assert list(gunzip([gzip.compress(b"")], 0)) == []`, `import zlib
def gunzip(chunks, limit):
    d, total = zlib.decompressobj(wbits=31), 0
    for data in chunks:
        while data and not d.eof:
            piece = d.decompress(data, 65536)
            data = d.unconsumed_tail
            total += len(piece)
            if total > limit:
                raise ValueError(f"more than {limit} bytes")
            if piece:
                yield piece
        while not d.eof:
            piece = d.decompress(b"", 65536)
            if not piece:
                break
            total += len(piece)
            if total > limit:
                raise ValueError(f"more than {limit} bytes")
            yield piece
        if d.eof:
            return
    raise EOFError("the stream ends too early")`],
  ["c", "Check an archive", "Write `problems(entries, max_files, max_bytes, max_ratio)`. `entries` is a list of dicts with `name`, `kind` (`\"file\"`, `\"dir\"`, `\"link\"`, `\"device\"`), `size`, `packed`. Return a sorted list of `(name, reason)`; reasons: `\"outside\"` (absolute, a drive such as `C:`, or leaving the root by `..` at any point; `\\` counts like `/`), `\"kind\"` (link or device), `\"twice\"` (a path that already appeared, compared without regard to case after removing `.` and empty parts; reported for each repetition), `\"ratio\"` (size > max_ratio * packed, only from 1000 bytes on). For the whole archive `(\"*\", \"files\")` if there are more entries than allowed and `(\"*\", \"bytes\")` if the sum of sizes is too large.", `def problems(entries, max_files, max_bytes, max_ratio):
    return [(e["name"], "outside") for e in entries if e["name"].startswith("..")]`, `def E(name, kind="file", size=10, packed=10): return dict(name=name, kind=kind, size=size, packed=packed)
P = lambda *e, f=10, b=10**6, r=100: problems(list(e), f, b, r)
assert P(E("a/b.txt"), E("a/../c"), E("d", "dir")) == []
assert P(E("../x"), E("/etc/x"), E("a/../../b"), E("C:\\\\x"), E("a\\\\..\\\\..\\\\y")) == sorted([(n, "outside") for n in ("../x", "/etc/x", "a/../../b", "C:\\\\x", "a\\\\..\\\\..\\\\y")])
assert P(E("l", "link"), E("n", "device")) == [("l", "kind"), ("n", "kind")]
assert P(E("A/x"), E("a/./X"), E("a//x")) == [("a/./X", "twice"), ("a//x", "twice")]
assert P(E("z", size=100_000, packed=100), E("s", size=900, packed=1)) == [("z", "ratio")]
assert P(E("1"), E("2"), f=1) == [("*", "files")] and P(E("1", size=60, packed=60), E("2", size=60, packed=60), b=100) == [("*", "bytes")]
assert P(E("../l", "link")) == [("../l", "kind"), ("../l", "outside")]`, `import re
def problems(entries, max_files, max_bytes, max_ratio):
    out, seen = [], set()
    for e in entries:
        name = e["name"]
        path = name.replace("\\\\", "/")
        parts, outside = [], path.startswith("/") or bool(re.match(r"[A-Za-z]:", path))
        for p in path.split("/"):
            if p in ("", "."):
                continue
            if p == "..":
                if parts:
                    parts.pop()
                else:
                    outside = True
            else:
                parts.append(p)
        if outside:
            out.append((name, "outside"))
        if e["kind"] not in ("file", "dir"):
            out.append((name, "kind"))
        key = "/".join(parts).lower()
        if key in seen:
            out.append((name, "twice"))
        seen.add(key)
        if e["size"] >= 1000 and e["size"] > max_ratio * e["packed"]:
            out.append((name, "ratio"))
    if len(entries) > max_files:
        out.append(("*", "files"))
    if sum(e["size"] for e in entries) > max_bytes:
        out.append(("*", "bytes"))
    return sorted(out)`],
  ["c", "Blocks to jump in", "Write `pack(data, block)` and the class `Reader(packed)`. `pack` compresses `data` in blocks of `block` bytes, so that single parts can be read later, and returns one `bytes` object (choose your own format, it must contain everything). `Reader(packed).read(start, stop)` returns `data[start:stop]` (0 ≤ start, borders beyond the end are cut) and decompresses only the blocks it needs. Count the decompressed blocks in the attribute `unpacked`. `len(reader)` is the original length. Use `zlib`.", `import zlib
def pack(data, block):
    return zlib.compress(data)
class Reader:
    def __init__(self, packed): self.data, self.unpacked = zlib.decompress(packed), 1
    def __len__(self): return len(self.data)
    def read(self, start, stop): return self.data[start:stop]`, `data = "".join(f"line {i}\\n" for i in range(20_000)).encode(); p = pack(data, 4096)
assert isinstance(p, bytes) and len(p) < len(data) / 2
r = Reader(p); assert len(r) == len(data) and r.unpacked == 0
assert r.read(100_000, 100_010) == data[100_000:100_010] and r.unpacked == 1
assert r.read(4090, 4100) == data[4090:4100] and r.unpacked == 3
assert Reader(p).read(0, 10**9) == data
assert r.read(len(data) - 3, len(data) + 50) == data[-3:] and r.read(50, 50) == b"" and r.read(10**9, 10**9 + 1) == b""
assert Reader(pack(b"", 10)).read(0, 5) == b"" and len(Reader(pack(b"", 10))) == 0
q = Reader(pack(data, 4096)); q.read(4096, 8192); assert q.unpacked == 1, "exactly one block"`, `import struct, zlib
def pack(data, block):
    blocks = [zlib.compress(data[i:i + block]) for i in range(0, len(data), block)]
    head = struct.pack("<QII", len(data), block, len(blocks))
    return head + struct.pack(f"<{len(blocks)}I", *map(len, blocks)) + b"".join(blocks)
class Reader:
    def __init__(self, packed):
        self.packed, self.unpacked = packed, 0
        self.size, self.block, n = struct.unpack_from("<QII", packed)
        lengths = struct.unpack_from(f"<{n}I", packed, 16)
        self.at = [16 + 4 * n]
        for length in lengths:
            self.at.append(self.at[-1] + length)
    def __len__(self):
        return self.size
    def read(self, start, stop):
        stop = min(stop, self.size)
        if start >= stop:
            return b""
        first, last = start // self.block, (stop - 1) // self.block
        out = []
        for i in range(first, last + 1):
            out.append(zlib.decompress(self.packed[self.at[i]:self.at[i + 1]]))
            self.unpacked += 1
        skip = start - first * self.block
        return b"".join(out)[skip:skip + stop - start]`],
],
/* == end mmap-compression == */
/* == signals-exit == */
'signals-exit': [
  ["m", "`KEEP_DRY_RUN=false` is set. What does `if os.environ.get(\"KEEP_DRY_RUN\"):` do?", ["The branch is executed, since the text \"false\" is not empty","The branch is skipped","A `ValueError` is raised","It depends on the shell"], 0, "Everything in the environment is text and has to be converted."],
  ["m", "A script sets `os.environ[\"X\"] = \"1\"`. Who sees it?", ["The terminal that started it","The process itself and children it starts afterwards","All processes of the user","Only new terminals"], 1, "The environment is copied downwards, never back to the parent."],
  ["m", "What is `sys.exit(2)` in truth?", ["A system call that ends the process at once","A signal","`raise SystemExit(2)`","`os._exit(2)` with a message"], 2, "So `finally` runs, and a bare `except:` can catch it by mistake."],
  ["m", "A program without a handler gets `SIGTERM`. What is executed?", ["`finally` and `atexit`","Only `atexit`","Only `finally`","Neither of them"], 3, "The default action ends the process immediately."],
  ["m", "What does Python do by default at Ctrl+C?", ["It raises `KeyboardInterrupt` in the main thread","It calls `os._exit`","It ignores it","It ends all threads by force"], 0, "So `finally` and `with` blocks run."],
  ["m", "Which signal can no program catch?", ["`SIGTERM`","`SIGKILL`","`SIGINT`","`SIGHUP`"], 1, "The system takes the process away. Only a state that is always valid helps."],
  ["m", "Why should a signal handler only set a sign?", ["It has only one millisecond","It runs in a second thread","It interrupts the main thread anywhere, perhaps while that holds a lock","Functions cannot be called in it"], 2, "If it wants the same lock, it waits for itself."],
  ["m", "In which thread does Python call signal handlers?", ["In the one that is just running","In a thread of its own","In all of them","In the main thread"], 3, "So it must not be blocked in a long C call."],
  ["m", "What is better than `time.sleep(60)` in a service?", ["`stop.wait(60)` with an `Event`","`time.sleep(1)` sixty times","`while True: pass`","`signal.pause()` in a thread"], 0, "It wakes up as soon as the handler sets the sign."],
  ["m", "In which order does a clean shutdown go?", ["Close connections, then finish the work","Take nothing new, finish with a limit, give back the rest, close","Finish everything, no matter how long it takes","End all threads, then save"], 1, "After the time limit comes `SIGKILL`."],
  ["m", "`docker stop` always takes exactly 10 seconds. What is the reason?", ["Docker always needs that long","The image is too large","`SIGTERM` does not arrive or is ignored, then `SIGKILL` follows","The network is slow"], 2, "Often a shell is process 1, or there is no handler."],
  ["m", "What is special about process number 1 in a container?", ["It runs as another user","It has no environment","It cannot start children","Default actions of signals do not apply to it, so without a handler `SIGTERM` does nothing"], 3, "Set a handler or start with `--init`."],
  ["m", "Which form of `CMD` lets the signal reach Python?", ["`CMD [\"python\", \"-m\", \"keep\"]`","`CMD python -m keep`","`CMD sh -c \"python -m keep\"`","`CMD nohup python -m keep`"], 0, "The list form starts the program without a shell."],
  ["m", "What does exit code 137 mean?", ["137 errors","128 + 9: ended by `SIGKILL`, often because of too little memory","Wrong arguments","A Python exception"], 1, "143 would be 128 + 15, `SIGTERM`."],
  ["m", "What does `sys.exit(\"disk full\")` do?", ["Exit code 0 and the text on stdout","A `TypeError`","The text goes to stderr, the exit code is 1","The text becomes the exit code"], 2, "Handy for short messages at the end of small tools."],
  ["m", "A job logs its errors and ends normally. What does the monitoring see?", ["The errors in the log","Exit code 1","Nothing at all","Exit code 0, so a success"], 3, "Cron and CI read only the number."],
  ["m", "In which order do functions registered with `atexit` run?", ["The last one registered first","In the order of registration","At the same time","Alphabetically"], 0, "Like a stack, so that later things are cleaned up before their foundations."],
  ["m", "When does `atexit` NOT run?", ["After `sys.exit(1)`","After `os._exit(1)`","After an uncaught exception","After the last line"], 1, "It leaves at once, without cleaning up."],
  ["m", "Why should `load(environ)` get the table as a parameter?", ["`os.environ` is slow","So that it works in threads","A test can simply pass a dict","Because `os.environ` cannot be read twice"], 2, "No patching of global state, and it is clear where the settings are read."],
  ["m", "What must hold even if the clean shutdown never happens?", ["The log is complete","No temporary files are left","The exit code is 0","The stored state is valid, and jobs can be repeated"], 3, "`kill -9` and power failures ask nobody."],
  ["o", `print(bool("false"), bool(""), bool("0"))`, ["True False True","False False False","False False True","True True True"], 0, "Only the empty text is false."],
  ["o", `try:
    raise SystemExit(3)
except Exception:
    print("caught")
except BaseException as e:
    print(type(e).__name__, e.code)`, ["caught","SystemExit 3","SystemExit None","BaseException 3"], 1, "`SystemExit` is not an `Exception`, so that normal handlers let it through."],
  ["o", `import sys
def main():
    try:
        sys.exit(1)
    finally:
        print("clean", end=" ")
try:
    main()
except SystemExit as e:
    print(e.code)`, ["1","clean","clean 1","1 clean"], 2, "`sys.exit` is an exception, so `finally` runs first."],
  ["o", `import sys
try:
    sys.exit("disk full")
except SystemExit as e:
    print(repr(e.code))`, ["1","None","'SystemExit'","'disk full'"], 3, "Only at the very end it becomes a message on stderr and the code 1."],
  ["o", `import os
os.environ["KEEP_N"] = "8"
print(os.environ["KEEP_N"] * 2, int(os.environ["KEEP_N"]) * 2)`, ["88 16","16 16","88 88","TypeError"], 0, "Values are texts. Convert them once."],
  ["o", `import os
try:
    os.environ["KEEP_N"] = 8
except TypeError:
    print("text only")
else:
    print(os.environ["KEEP_N"])`, ["8","text only","'8'","KeyError"], 1, "Only `str` is allowed, there is no silent conversion."],
  ["o", `import threading
stop = threading.Event()
stop.set()
print(stop.wait(60), stop.is_set())`, ["False True","None True","True True","True False"], 2, "wait returns at once, since the sign is already set."],
  ["o", `import threading
stop, done = threading.Event(), []
for job in "abcd":
    if stop.is_set():
        break
    done.append(job)
    if job == "b":
        stop.set()
print(done)`, ["['a']","['a', 'b', 'c']","['a', 'b', 'c', 'd']","['a', 'b']"], 3, "What was begun is finished, nothing new is taken."],
  ["o", `log = []
try:
    try:
        raise KeyboardInterrupt
    except Exception:
        log.append("except")
    finally:
        log.append("finally")
except KeyboardInterrupt:
    log.append("outside")
print(log)`, ["['finally', 'outside']","['except', 'finally']","['finally']","['except', 'finally', 'outside']"], 0, "`KeyboardInterrupt` is not an `Exception` either."],
  ["o", `import subprocess, sys
code = "import atexit; atexit.register(print, 'a'); atexit.register(print, 'b'); print('end')"
r = subprocess.run([sys.executable, "-c", code], capture_output=True, encoding="utf-8")
print(r.stdout.split())`, ["['end', 'a', 'b']","['end', 'b', 'a']","['a', 'b', 'end']","['end']"], 1, "First the program, then the functions, the last registered one first.", {"local":"starts a process"}],
  ["o", `import subprocess, sys
code = "import os\\ntry:\\n    print('x'); os._exit(4)\\nfinally:\\n    print('y')"
r = subprocess.run([sys.executable, "-c", code], capture_output=True, encoding="utf-8")
print(repr(r.stdout), r.returncode)`, ["'x\\n' 4","'x\\ny\\n' 4","'' 4","'x\\ny\\n' 0"], 2, "Not even the buffer is written: the x was still waiting in it.", {"local":"starts a process"}],
  ["o", `import signal
got = []
signal.signal(signal.SIGTERM, lambda n, f: got.append(signal.Signals(n).name))
signal.raise_signal(signal.SIGTERM)
signal.raise_signal(signal.SIGTERM)
signal.signal(signal.SIGTERM, signal.SIG_DFL)
print(got)`, ["['SIGTERM']","[15, 15]","[]","['SIGTERM', 'SIGTERM']"], 3, "With a handler of your own the process lives on. The handler stays set.", {"local":"signals"}],
  ["t", "What does each way of ending a Python program still execute?", "At the last line, with `sys.exit`, with an uncaught exception and with Ctrl+C the stack is unwound: `finally` and `with` blocks run, then the `atexit` functions, and buffers are written. `sys.exit` is just the exception `SystemExit`. With `os._exit`, `SIGKILL` and a crash in C nothing of this happens. The same holds for `SIGTERM` if no handler has been set, since its default action ends the process directly. That is why a service needs a handler, and why the stored state must be valid without any cleaning up."],
  ["t", "How do you implement a graceful shutdown for a worker?", "The handler for `SIGTERM` and `SIGINT` only sets a `threading.Event`. The loop checks it before each new job and uses `stop.wait(n)` for pauses. When it is set, the worker takes no more jobs, finishes the current one within a time limit that is shorter than that of the orchestrator, and gives back what it cannot finish. Then it closes connections in `finally` blocks, empties the log and ends with 0. A second signal ends at once. Because `SIGKILL` can always come, the jobs are also repeatable."],
  ["t", "Why should a signal handler do as little as possible?", "Python calls it in the main thread between any two instructions. At this moment the program may hold a lock, for instance that of the logging module; if the handler wants the same lock, it waits for itself for ever. It can also see data structures that are half changed, and an exception raised in it appears in the middle of any line, for example within a `finally` block. So the handler only sets an event or a variable, and the normal code reacts to it at a place where everything is consistent."],
  ["t", "Your container always takes ten seconds to stop. How do you proceed?", "Ten seconds is the time limit of Docker before `SIGKILL`, so `SIGTERM` has no effect. I first look at which process is number 1. If `CMD` was written as text, it is a shell that does not pass the signal on; I change to the list form or use `exec` in the start script. Then I check whether the program sets a handler, since for number 1 the default action does not apply. If it has one and still takes long, the main thread is blocked, for instance in a `sleep` or a call without a timeout. The exit code 137 confirms the hard end."],
  ["t", "How do you handle configuration through environment variables?", "At the start one function reads all variables with my prefix, converts them into the right types and checks them. It collects all problems and ends the program with one message and a code other than 0, so that errors show up at the start and not in the middle of the work. The result is an immutable object that is passed on; no other place reads `os.environ`. Unknown names are reported because of typing errors. Secrets are left out of the repr. In tests I pass a dict. For bigger projects I take `pydantic-settings`."],
  ["t", "What do you use `atexit` for, and what not?", "For things that exist once per program and are to be done at the normal end: writing statistics, flushing a log buffer, removing a temporary working folder. Functions run in reverse order of registration. I do not use it for resources with a clear lifetime; there `with` is better, since it cleans up earlier and also in long-running services. And I do not rely on it for correct data: with `os._exit`, `SIGKILL`, a crash or a signal without a handler it does not run. At this point no new threads can be started either."],
  ["t", "Which exit codes should a command line tool return?", "0 only if the task was completely fulfilled. 1 for a general failure, 2 for wrong arguments or settings, as `argparse` does. If callers have to distinguish cases, further numbers up to about 100, documented, for example 3 for “finished, but some files were skipped”. Numbers from 128 on are used by shells for signals. `main()` returns the number, and `sys.exit(main())` stands only at the bottom, so tests can call `main` directly. Errors that are only logged must also change the code, since automatic systems read nothing else."],
  ["t", "How do signals and threads work together in Python?", "The handler is always executed in the main thread, no matter which thread is running at the moment, and `signal.signal` may be called only there. If the main thread waits in a blocking C call without a time limit, the handler is delayed, although many waiting functions of the standard library are interrupted. Other threads learn nothing of the signal; they have to look at a shared `Event`. At the end the main thread waits for all threads that are not daemons. That is why each worker loop needs a way to notice the stop sign."],
  ["t", "Why is a clean shutdown not enough for correct data?", "Because it does not always happen. `SIGKILL` from the orchestrator or the OOM killer, a crash in an extension, a failing computer: none of them gives my code a chance. So the data must be valid at every moment: files are replaced atomically, changes run in transactions, jobs are confirmed only after they are done, and can be repeated without harm. The start cleans up the remains of earlier runs. Then the graceful shutdown is an improvement: faster restarts, no lost work, no error messages. I test both, also with random `kill -9`."],
  ["t", "How do you test the shutdown of a program?", "I start it as a child process, wait until it reports that it is ready, and send `SIGTERM` with `send_signal`. Then I check that it ends within a few seconds, that the exit code is right, that a begun job is finished or was given back, and that no temporary files and locks remain. A second test kills it hard at random moments and starts it again; the state must be valid afterwards. The logic of the loop itself I test without signals, by setting the `Event` directly. On Windows the signals differ, so these tests run on Linux in CI."],
  ["c", "Settings from texts", "Write `load(environ, spec, prefix)`. `spec`: name → `(type, default)`, with type `int`, `str`, `bool` or `list` (separated by commas, blanks removed, empty parts left out); default `...` means required. Variables are called `prefix + NAME` in upper case. `bool` accepts `1 true yes on` and `0 false no off` in any case. Return a dict with all names. Collect all problems and raise one `ValueError` whose `args[0]` is a sorted list of the affected variable names (missing, not convertible, or unknown with the prefix).", `def load(environ, spec, prefix):
    return {n: t(environ.get(prefix + n.upper(), d)) for n, (t, d) in spec.items()}`, `spec = {"target": (str, ...), "workers": (int, 4), "dry": (bool, False), "skip": (list, [])}
assert load({"K_TARGET": "/d", "HOME": "x"}, spec, "K_") == {"target": "/d", "workers": 4, "dry": False, "skip": []}
got = load({"K_TARGET": "", "K_WORKERS": " 8 ", "K_DRY": "Off", "K_SKIP": "a, b,,c "}, spec, "K_")
assert got == {"target": "", "workers": 8, "dry": False, "skip": ["a", "b", "c"]}, got
assert load({"K_TARGET": "x", "K_DRY": "YES"}, spec, "K_")["dry"] is True
try: load({"K_TAGRET": "x", "K_WORKERS": "many", "K_DRY": "perhaps"}, spec, "K_")
except ValueError as e: assert e.args[0] == ["K_DRY", "K_TAGRET", "K_TARGET", "K_WORKERS"], e.args
else: raise AssertionError
a = load({"K_TARGET": "x"}, spec, "K_"); a["skip"].append(1)
assert load({"K_TARGET": "x"}, spec, "K_")["skip"] == [], "do not share the default"`, `import copy
def load(environ, spec, prefix):
    def convert(kind, text):
        if kind is bool:
            t = text.strip().lower()
            if t in ("1", "true", "yes", "on"):
                return True
            if t in ("0", "false", "no", "off"):
                return False
            raise ValueError(text)
        if kind is list:
            return [p.strip() for p in text.split(",") if p.strip()]
        return kind(text)
    names = {prefix + n.upper(): n for n in spec}
    bad = {k for k in environ if k.startswith(prefix) and k not in names}
    out = {}
    for var, name in names.items():
        kind, default = spec[name]
        if var in environ:
            try:
                out[name] = convert(kind, environ[var])
            except ValueError:
                bad.add(var)
        elif default is ...:
            bad.add(var)
        else:
            out[name] = copy.copy(default)
    if bad:
        raise ValueError(sorted(bad))
    return out`],
  ["c", "A worker that stops cleanly", "Write `work(queue, handle, stop, clock, limit)`. `queue` is a list of jobs, taken from the front. `stop.is_set()` tells whether to stop, `clock()` returns the time in seconds. Each job is a list of steps; `handle(step)` executes one. Before a new job check `stop`. If the stop sign appears during a job, go on with its steps, but only as long as less than `limit` seconds have passed since you first noticed the sign (checked before each step); otherwise put the remaining steps as a job back to the front of the queue. If `handle` raises an exception, put the whole job back at the front and pass the exception on. Return the number of finished jobs.", `def work(queue, handle, stop, clock, limit):
    n = 0
    while queue:
        for step in queue.pop(0):
            handle(step)
        n += 1
    return n`, `class Stop:
    on = False
    def is_set(self): return self.on
def run(jobs, stop_at=None, cost=1, limit=10, fail=None):
    s, t, seen = Stop(), [0], []
    def handle(x):
        if x == fail: raise RuntimeError(x)
        seen.append(x); t[0] += cost
        if x == stop_at: s.on = True
    try: n = work(jobs, handle, s, lambda: t[0], limit)
    except RuntimeError: n = "error"
    return n, seen, jobs
assert run([[1, 2], [3]]) == (2, [1, 2, 3], [])
assert run([[1, 2, 3], [4]], stop_at=1) == (1, [1, 2, 3], [[4]])
assert run([[1, 2, 3, 4], [5]], stop_at=1, limit=2) == (0, [1, 2, 3], [[4], [5]])
assert run([[1, 2], [3]], stop_at=2) == (1, [1, 2], [[3]])
assert run([[1, 2, 3], [4]], fail=2) == ("error", [1], [[1, 2, 3], [4]])
assert run([[1, 2]], stop_at=1, limit=0) == (0, [1], [[2]])`, `def work(queue, handle, stop, clock, limit):
    finished, noticed = 0, None
    while queue and not stop.is_set():
        job = queue.pop(0)
        for i, step in enumerate(job):
            if stop.is_set():
                if noticed is None:
                    noticed = clock()
                if clock() - noticed >= limit:
                    queue.insert(0, job[i:])
                    return finished
            try:
                handle(step)
            except BaseException:
                queue.insert(0, job)
                raise
        finished += 1
    return finished`],
  ["c", "Clean up in the right order", "Write the class `Cleanup` as a context manager, a small `atexit` for one block. `add(function, *args)` registers a call and returns the function. When leaving, all are called in reverse order, even if some of them raise. If the block itself raised an exception, it goes on to the outside unchanged, and errors while cleaning up are only collected in the list `errors`. If the block was fine but cleaning up raised errors, raise an `ExceptionGroup(\"cleanup\", errors)`. Functions registered during the cleaning up are executed as well. Leaving calls each function once.", `class Cleanup:
    def __init__(self): self.calls, self.errors = [], []
    def add(self, function, *args): self.calls.append((function, args))
    def __enter__(self): return self
    def __exit__(self, *exc):
        for f, a in self.calls: f(*a)`, `log = []
with Cleanup() as c:
    assert c.add(log.append, 1) == log.append; c.add(log.append, 2)
assert log == [2, 1]
def boom(x): raise ValueError(x)
log.clear()
try:
    with Cleanup() as c:
        c.add(log.append, "first"); c.add(boom, 1); c.add(boom, 2); c.add(log.append, "last")
except ExceptionGroup as g: assert [str(e) for e in g.exceptions] == ["2", "1"]
else: raise AssertionError("report the errors")
assert log == ["last", "first"]
try:
    with Cleanup() as c:
        c.add(boom, 1); raise KeyError("work")
except KeyError: assert [str(e) for e in c.errors] == ["1"]
log.clear()
with Cleanup() as c: c.add(lambda: c.add(log.append, "late"))
assert log == ["late"] and c.calls == []`, `class Cleanup:
    def __init__(self):
        self.calls, self.errors = [], []
    def add(self, function, *args):
        self.calls.append((function, args))
        return function
    def __enter__(self):
        return self
    def __exit__(self, kind, error, tb):
        while self.calls:
            function, args = self.calls.pop()
            try:
                function(*args)
            except Exception as e:
                self.errors.append(e)
        if error is None and self.errors:
            raise ExceptionGroup("cleanup", self.errors)
        return False`],
],
/* == end signals-exit == */
};
