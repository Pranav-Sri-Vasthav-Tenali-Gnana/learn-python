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
};
