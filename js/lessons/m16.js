import { lesson } from '../mk.js';

export default {
/* == python-history-releases == */
'python-history-releases': lesson({
  min: 28,
  learn: ["Read a version number and compare it correctly","Know the yearly rhythm and the five years of support","Say what a PEP is and who decides","Tell hard from soft deprecation","Choose a version for a project"],
  met: ["Input", "Operation", "Result"],
  boxes: [["server","Your server","server","runs one version"],["release","Releases","clock","one each October"],["pep","PEPs","doc","proposals"],["team","Your project","shield","chooses and tests"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The forgotten version", h: "Why is there no fix for the invoice server?", 
      p: ["The invoice server of a small company runs on Python 3.10. It has worked for years, and nobody touches it. In November 2026 a security hole in the standard library becomes known. For 3.11 to 3.15 there are fixes within days. For 3.10 there is none: its five years ended in October 2026, and the core developers no longer publish anything for it.",
          "Now the company has to change the version under pressure, together with all libraries that have moved on in the meantime. The code itself was not the problem. Nobody had written down when the version ends. This date is known on the day a version appears, so an upgrade can be planned like the inspection of a car. For that you have to know how Python releases work."],
      c: ["warn","A version that still runs is not a version that still gets fixes."], bad: ["server"], o: {"mem":{"l":"The forgotten version","c":["Python 3.10","November 2026","no more fixes"],"hl":[2]}},
      f: [["server","mem","bad","November 2026"]], note: "python --version   # Python 3.10.19", m: ["Python 3.10","November 2026","no more fixes"] },
    { tag: "THEORY", n: "Four dates", h: "Why did the step from 2 to 3 take twelve years?", 
      p: ["Guido van Rossum published the first Python in 1991. Python 2.0 came in 2000. Python 3.0 followed in December 2008 and broke with old code on purpose: text and bytes became separate types, and `print` became a function. A program for 2 did not run on 3 without changes, and libraries had to support both. The last Python 2 lost its support only on 1 January 2020.",
          "This experience shapes every decision today. There is no plan for a Python 4 with another great break. Changes come in small steps, one version at a time, with warnings before anything disappears. When you find old code with `print \"x\"` or `except Error, e`, it is Python 2. It does not even compile on a modern version, which is at least an honest failure."],
      c: ["key","The long way from 2 to 3 is the reason why Python changes in small steps now."], on: ["release"], o: {"mem":{"l":"Four dates","c":["Python 2 code","Python 3.0, 2008","support for 2 until 2020"],"hl":[2]}},
      f: [["release","mem","good","Python 3.0, 2008"]], note: "print \"invoice\"   # Python 2: SyntaxError today", m: ["Python 2 code","Python 3.0, 2008","support for 2 until 2020"] },
    { tag: "CONCEPT", n: "Three numbers", h: "What does the 2 in 3.14.2 promise?", 
      p: ["In 3.14.2 the 3 is the major version, 14 the feature version and 2 the bugfix release. Going from 3.14.1 to 3.14.2 brings corrections only: no new functions, and compiled packages for 3.14 still fit. You should install such a release soon and without a big project. Going from 3.13 to 3.14 brings new syntax and new modules, and a few old things are removed. That needs a test run.",
          "So Python does not follow semantic versioning strictly: a feature version may remove something although the first number stays 3. Packages with C code are built for one feature version, visible as `cp314` in the file name of a wheel, unless they use the stable ABI. That is why each version gets its own virtual environment, and why an old environment cannot simply be used with a new Python."],
      c: ["key","The last number brings fixes. The middle one brings new things and may take some away."], on: ["release"], o: {"mem":{"l":"Three numbers","c":["3.14.1","3.14.2","fixes only"],"hl":[2]}},
      f: [["release","mem","good","3.14.2"]], note: "sys.version_info[:3]   # (3, 14, 2)", m: ["3.14.1","3.14.2","fixes only"] },
    { tag: "PROBLEM", n: "Ten is less than nine", h: "Why does the check refuse Python 3.10?", 
      p: ["The start script of the invoice tool contains `if platform.python_version() < \"3.9\": raise SystemExit(\"too old\")`. On 3.10 it stops with “too old”. Both sides are texts, and texts are compared character by character: `3`, `.`, and then `1` against `9`. The 1 is smaller, so `\"3.10.4\"` counts as smaller than `\"3.9\"`. For ten years the check seemed right, because the middle number had only one digit.",
          "Compare numbers with numbers. `sys.version_info` is a tuple-like object, and `sys.version_info >= (3, 9)` compares 3 with 3 and then 10 with 9. For version texts of packages use `Version` from the `packaging` library, which also knows that `2.0rc1` comes before `2.0`. Often the check is not needed at all: `requires-python = \">=3.11\"` in `pyproject.toml` lets the installer refuse, before any code runs."],
      c: ["warn","Never compare versions as text."], bad: ["team"], o: {"mem":{"l":"Ten is less than nine","c":["\"3.10.4\"","< \"3.9\"","True, “too old”"],"hl":[2]}},
      f: [["team","mem","bad","< \"3.9\""]], note: "sys.version_info >= (3, 9)", m: ["\"3.10.4\"","< \"3.9\"","True, “too old”"] },
    { tag: "CONCEPT", n: "A year of work", h: "When is it too late for a new feature?", v: "Python 3.9", 
      p: ["Since Python 3.9 there is a new feature version every October. The work on it takes about seventeen months and overlaps with the version before. First come the alpha releases, in which features are added and may disappear again. With beta 1 in May comes the freeze: nothing new is accepted, only corrections. In the last two months there are release candidates, which should be nearly identical to the final version.",
          "For you the beta is the interesting moment. The features are fixed, and there are still five months to report that your program breaks. With the first release candidate the binary interface is fixed too, so package authors can build their wheels. A project that tests against the beta in summer has no surprise in October. Whoever waits for the final version finds the same problems, but later and alone."],
      c: ["key","Beta 1 freezes the features. That is the time to test."], on: ["release"], o: {"mem":{"l":"A year of work","c":["alpha: new features","beta 1 in May","only fixes"],"hl":[2]}},
      f: [["release","mem","good","beta 1 in May"]], note: "3.15.0a1 → 3.15.0b1 → 3.15.0rc1 → 3.15.0", m: ["alpha: new features","beta 1 in May","only fixes"] },
    { tag: "CONCEPT", n: "Five years", h: "What happens to 3.13 after two years?", 
      p: ["Every feature version gets fixes for five years. Starting with 3.13, the first two years bring full support: about every two months a bugfix release with installers. Then come three years with security fixes only. They are published as source code when needed, without installers. Version 3.13 appeared in October 2024, so normal bugs are no longer repaired there since October 2026, and in October 2029 it ends completely.",
          "Versions up to 3.12 had one and a half years of full support, then three and a half of security fixes; the sum is the same. Two rules of thumb follow. The end is the October five years after the first release. And at any time about five versions are alive. A library normally supports exactly these. Linux distributions and cloud services keep their own calendars and sometimes patch longer, but that is their promise and not Python’s."],
      c: ["key","Two years of all fixes, three years of security fixes, then nothing."], on: ["server"], o: {"mem":{"l":"Five years","c":["3.13, October 2024","2 + 3 years","end: October 2029"],"hl":[2]}},
      f: [["server","mem","good","2 + 3 years"]], note: "end = first_release + 5 years", m: ["3.13, October 2024","2 + 3 years","end: October 2029"] },
    { tag: "THEORY", n: "An idea becomes Python", h: "What stands in a PEP?", 
      p: ["Larger changes start as a PEP, a Python Enhancement Proposal. This is a document that explains the problem, the new rule, its consequences and the ideas that were rejected. PEP 572, for example, introduced `:=`. There are three kinds: Standards Track for features and common standards, Informational for guidelines, and Process for the way of working. PEP 8 for style and PEP 602 for the yearly releases belong to the last kind.",
          "In daily work a PEP answers the question “why is it like this?”. The section “Rejected Ideas” often contains exactly the proposal you were going to make. It is not the manual, however. A PEP describes the state at the time of the decision, and later changes are not always added. For how something works today, read docs.python.org, and use the PEP for the reasons."],
      c: ["key","The PEP explains why, the documentation explains how it is now."], on: ["pep"], o: {"mem":{"l":"An idea becomes Python","c":["“assign inside if?”","PEP 572",":= in Python 3.8"],"hl":[2]}},
      f: [["pep","mem","good","PEP 572"]], note: "https://peps.python.org/pep-0572/", m: ["“assign inside if?”","PEP 572",":= in Python 3.8"] },
    { tag: "CONCEPT", n: "Who decides", h: "Who said yes to the last new syntax?", 
      p: ["For almost thirty years Guido van Rossum had the last word. After the heated discussion about `:=` he gave up this role in July 2018. Since 2019 a Steering Council of five people decides. The core developers elect it anew after each feature release. The council accepts or rejects a PEP, or hands the decision to a delegate who knows the subject better.",
          "Most changes never need a PEP. A new parameter or a faster function is discussed in the issue tracker and merged by a core developer. What needs a PEP is new syntax, a change with wide consequences or a standard for the whole ecosystem. The Python Software Foundation is something else again: it owns the name, runs PyPI and pays for the infrastructure, but it does not decide about the language."],
      c: ["key","Five elected people decide about the language. The foundation takes care of money and servers."], on: ["pep"], o: {"mem":{"l":"Who decides","c":["PEP","Steering Council","accepted or rejected"],"hl":[2]}},
      f: [["pep","mem","good","Steering Council"]], note: "PEP 13: Python Language Governance", m: ["PEP","Steering Council","accepted or rejected"] },
    { tag: "PROBLEM", n: "Gone after the upgrade", h: "Who had warned about `import distutils`?", 
      p: ["The invoice tool uses `import distutils`. It runs on 3.11, and on 3.12 it dies with `ModuleNotFoundError`. The module had been announced as deprecated in 3.10, with a warning on import. The rule says that a warning must be there for at least two versions before something is removed, and five years are preferred. Python 3.13 removed nineteen further old modules, among them `cgi` and `telnetlib`.",
          "Why did nobody see the warning? By default Python shows a `DeprecationWarning` only if the code in `__main__` causes it. In an imported module it stays hidden, so that users are not bothered with it. Turn it on where developers look: `python -W default`, or in tests, where pytest shows such warnings at the end. With `-W error::DeprecationWarning` the test run fails, and that is the best notice you can get."],
      c: ["warn","The warning was there for two versions. It was only hidden."], bad: ["team"], o: {"mem":{"l":"Gone after the upgrade","c":["3.10, 3.11: hidden warning","3.12","ModuleNotFoundError"],"hl":[2]}},
      f: [["team","mem","bad","3.12"]], note: "python -W error::DeprecationWarning -m pytest", m: ["3.10, 3.11: hidden warning","3.12","ModuleNotFoundError"] },
    { tag: "CONCEPT", n: "Softly out of date", h: "Do you have to replace every `os.popen`?", 
      p: ["Since Python 3.14 `os.popen` is “soft deprecated”. That means: do not use it in new code, but existing code may stay. It is still documented and tested, but gets no new features. There is no warning at run time and no plan to remove it. `subprocess` is the recommended way. In 3.15 even `re.match` got this label, because the clearer name `re.prefixmatch` was added.",
          "A normal, “hard” deprecation is something else. It gives a `DeprecationWarning`, and the removal is planned, usually with a version number in the documentation. The difference decides about your work. Hard means: put it on the list for the next upgrade. Soft means: change it when you are working at that place anyway. Whoever replaces everything softly deprecated at once risks new mistakes and gains nothing."],
      c: ["key","Hard: a warning, then removal. Soft: only advice for new code."], on: ["pep"], o: {"mem":{"l":"Softly out of date","c":["os.popen","soft deprecated in 3.14","keeps working"],"hl":[2]}},
      f: [["pep","mem","good","soft deprecated in 3.14"]], note: "os.popen(\"ls\")   # no warning", m: ["os.popen","soft deprecated in 3.14","keeps working"] },
    { tag: "SOLUTION", n: "Choose a version", h: "Which version does a new project take in December 2026?", 
      p: ["The newest version is 3.15, two months old. For a new project 3.14 is usually the calm choice: it has a year of bugfixes behind it, nearly all libraries offer finished wheels, and it lives until October 2030. 3.15 is possible if a quick test shows that all dependencies install. Not a good idea is 3.11, only because it is already on the server: ten months later it is over.",
          "A library decides differently, because others choose the version. It supports all versions that are alive, and the tests run on the oldest and the newest one. `requires-python = \">=3.11\"` says this to the installer. Do not write an upper limit such as `<3.15` as a precaution: installers then look for older releases of your library that had no limit, and users get old code without noticing."],
      c: ["key","An application takes one young, settled version. A library supports all that are alive."], on: ["team"], o: {"mem":{"l":"Choose a version","c":["December 2026","3.15 new, 3.11 nearly over","take 3.14"],"hl":[2]}},
      f: [["team","mem","good","3.15 new, 3.11 nearly over"]], note: "requires-python = \">=3.11\"", m: ["December 2026","3.15 new, 3.11 nearly over","take 3.14"] },
    { tag: "INTERVIEW", n: "Planning upgrades", h: "“When do you move to a new Python version?”", 
      p: ["“Once a year, as a small routine. In summer the test run gets a second line with the beta, which may fail. After the release in October we wait for the wheels of our dependencies and for one or two bugfix releases, and then change the application. So we are never more than one or two versions behind, and each step is small. The end of support is in the calendar in any case.”",
          "Good candidates also name the order: turn on deprecation warnings, update the libraries, change the tests, then one server, then all of them. And they say why it is worth the work: security fixes, faster versions since 3.11, and libraries that drop old versions. Somebody who skips five versions does not save four upgrades. All removed modules and changed defaults come at once, and nobody knows which one broke the program."],
      c: ["key","Small steps every year are cheaper than one big step every five years."], on: ["team"], o: {"mem":{"l":"Planning upgrades","c":["3.14 now","each year, one step","never more than two behind"],"hl":[2]}},
      f: [["team","mem","good","each year, one step"]], note: "CI: 3.14 and 3.15, plus the beta from May", m: ["3.14 now","each year, one step","never more than two behind"] },
    { tag: "RECAP", n: "The calendar on the wall", h: "What does the invoice team know now?", 
      p: ["The invoice server now runs on 3.14. On the wall hangs a small table: first release October 2025, all fixes until October 2027, end in October 2030. Bugfix releases such as 3.14.2 are installed within days, because they contain only corrections. In May a colleague lets the tests run with the new beta and reads “What’s New”, above all the sections “Removed” and “Porting”.",
          "Deprecation warnings are errors in the test run, so `import distutils` could not surprise anybody again. Softly deprecated functions stay where they are. Version checks compare numbers. And when somebody asks why Python has a certain rule, the answer is in a PEP and not in a rumour. The next security hole will come too, but this time a fix will already be waiting."],
      c: ["key","Know the end date, take small steps, let the tests see the warnings."], on: ["team"], o: {"mem":{"l":"The calendar on the wall","c":["3.14","table on the wall","fixes until 2030"],"hl":[2]}},
      f: [["team","mem","good","table on the wall"]], note: "python -W error::DeprecationWarning -m pytest", m: ["3.14","table on the wall","fixes until 2030"],
      table: [["Question","Answer"],["when is the next version?","every October"],["how long are fixes made?","5 years, the first 2 complete (since 3.13)"],["which number brings only fixes?","the last one"],["how do I compare?","`sys.version_info >= (3, 11)`"],["who decides?","the Steering Council"],["soft deprecated?","fine in old code, not for new code"]] },
  ],
  code: { title: 'PYTHON', name: "support.py", src: `from datetime import date

RELEASED = {(3, 10): date(2021, 10, 4), (3, 11): date(2022, 10, 24),
            (3, 12): date(2023, 10, 2), (3, 13): date(2024, 10, 7),
            (3, 14): date(2025, 10, 7), (3, 15): date(2026, 10, 9)}

def status(version, today):
    first = RELEASED[version]
    months = (today.year - first.year) * 12 + today.month - first.month
    full = 24 if version >= (3, 13) else 18     # PEP 602
    if months < 0:
        return "not released"
    if months < full:
        return "all fixes"
    return "security fixes only" if months < 60 else "end of life"

today = date(2026, 12, 1)
for version in RELEASED:
    name = ".".join(map(str, version))
    print(f"{name:5} {status(version, today):20} ends October {RELEASED[version].year + 5}")

print(sorted(["3.9", "3.10", "3.2"]))
print(sorted(["3.9", "3.10", "3.2"], key=lambda t: tuple(map(int, t.split(".")))))`, out: `3.10  end of life          ends October 2026
3.11  security fixes only  ends October 2027
3.12  security fixes only  ends October 2028
3.13  security fixes only  ends October 2029
3.14  all fixes            ends October 2030
3.15  all fixes            ends October 2031
['3.10', '3.2', '3.9']
['3.2', '3.9', '3.10']
` },
  codes: [{ title: 'PYTHON', name: "warnings_on.py", src: `import sys
import warnings

def old_total(prices):
    """A hard deprecation of our own: a warning now, removal later."""
    warnings.warn("old_total is removed in version 3; use sum",
                  DeprecationWarning, stacklevel=2)
    return sum(prices)

with warnings.catch_warnings(record=True) as seen:
    warnings.simplefilter("always")
    print(old_total([10, 20]))
print(seen[0].category.__name__, "-", seen[0].message)

with warnings.catch_warnings():
    warnings.simplefilter("error", DeprecationWarning)   # as in a strict test run
    try:
        old_total([10, 20])
    except DeprecationWarning:
        print("the test run fails here")

print(sys.version_info >= (3, 9), (3, 14, 2) > (3, 14))  # a longer tuple is greater
print("too old" if "3.10.4" < "3.9" else "ok")            # compared as text`, out: `30
DeprecationWarning - old_total is removed in version 3; use sum
the test run fails here
True True
too old
` }],
  quiz: [["Python 3.14 appeared in October 2025. When does it end?",["October 2027","October 2030","Never, as long as 3.x exists"],1,"Five years after the first release: two with all fixes, three with security fixes."],["What does “soft deprecated” mean?",["It is removed in two versions","It gives a warning on each use","Not for new code, but old code may stay"],2,"There is no warning at run time and no plan to remove it."],["How do you check for at least Python 3.9?",["`sys.version_info >= (3, 9)`","`platform.python_version() >= \"3.9\"`","`sys.version > \"3.9\"`"],0,"Tuples of numbers are compared correctly; as text 3.10 is less than 3.9."]],
  cheat: ["A new feature version every October; beta 1 in May freezes the features.","Five years of support: since 3.13 two years of all fixes, three of security fixes.","`3.14.2`: major, feature, bugfix. Only the last number is harmless.","Compare `sys.version_info` with a tuple, never texts.","PEP = why; docs.python.org = how it is today.","Hard deprecation: a warning for at least two versions, then removal. Soft: only advice.","`-W error::DeprecationWarning` in tests makes hidden warnings visible.","Applications take a young, settled version; libraries support all that are alive."],
}),
/* == end python-history-releases == */
/* == python-implementations == */
'python-implementations': lesson({
  min: 28,
  learn: ["Separate the language from the program that runs it","Say what a JIT can and cannot speed up","Write code that does not depend on CPython details","Choose between CPython, PyPy, GraalPy, MicroPython and Pyodide","Recognise a CPython detail when you see one"],
  met: ["Input", "Operation", "Result"],
  boxes: [["code","Your code","code","one text file"],["lang","Language","doc","the promises"],["impl","Implementation","gear","runs the code"],["world","Surroundings","globe","server, chip, browser"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "One script, five places", h: "Is there more than one Python?", 
      p: ["A weather project has a small script that reads temperatures and calculates means. It runs on a server. Now it should also run inside a Java program, on a chip with 256 kB of memory in the garden, and in the browser of the visitors. The text of the script is the same everywhere. But the program that reads and executes it is a different one in nearly every place.",
          "When you type `python`, you normally start CPython, a program written in C. It is so common that most people call it simply “Python”. Others are PyPy, GraalPy and MicroPython. They read the same language and are built quite differently inside. Whoever knows only one of them easily takes its habits for rules of the language. Then the script breaks when it moves, although no line is wrong for CPython."],
      c: ["key","Python is a language. CPython is the program that most people use to run it."], on: ["code"], o: {"mem":{"l":"One script, five places","c":["mean.py","server, Java, chip, browser","different programs run it"],"hl":[2]}},
      f: [["code","mem","good","server, Java, chip, browser"]], note: "python mean.py   # usually CPython", m: ["mean.py","server, Java, chip, browser","different programs run it"] },
    { tag: "THEORY", n: "Promise or habit", h: "Who says what Python has to do?", 
      p: ["The Python Language Reference describes what every implementation must do: the syntax, the order of evaluation, what `for` calls, that dictionaries keep the insertion order. Everything else is left open. In the documentation you find notes marked “CPython implementation detail”. They describe what this one program does today, and they may change in the next version without a deprecation, because it was never a promise.",
          "The dictionary order shows the way from one to the other. In CPython 3.6 the order was a side effect of a new, more compact layout. Code that relied on it was lucky. With Python 3.7 it became part of the language, and since then every implementation must follow. Until such a decision is made, treat what you observe as a habit. An experiment shows what happens, never what is promised."],
      c: ["key","The reference makes promises. An experiment only shows habits."], on: ["lang"], o: {"mem":{"l":"Promise or habit","c":["dict order","3.6: detail of CPython","3.7: promised by the language"],"hl":[2]}},
      f: [["lang","mem","good","3.6: detail of CPython"]], note: "CPython implementation detail: …", m: ["dict order","3.6: detail of CPython","3.7: promised by the language"] },
    { tag: "CONCEPT", n: "CPython", h: "What does the usual Python do with your file?", 
      p: ["CPython translates the script into bytecode, small instructions such as “load a”, “add”. A loop written in C executes them one after the other. Each object carries a counter of its references. When the counter falls to zero, the object is deleted immediately. A second mechanism, the cyclic garbage collector, looks from time to time for groups of objects that only refer to each other.",
          "Its greatest strength is its neighbourhood. Extensions such as NumPy are written in C against CPython’s C API and work directly with its objects. New features appear here first, so CPython is called the reference implementation. Since 3.11 it adapts instructions to the types it sees, and since 3.13 it contains an experimental JIT compiler. In pure loops it is still much slower than C, and nobody hides that."],
      c: ["key","Bytecode, a loop in C, reference counts, and a huge number of C extensions."], on: ["impl"], o: {"mem":{"l":"CPython","c":["a + b","LOAD, LOAD, BINARY_OP","loop in C"],"hl":[2]}},
      f: [["impl","mem","good","LOAD, LOAD, BINARY_OP"]], note: "import dis; dis.dis(\"a + b\")", m: ["a + b","LOAD, LOAD, BINARY_OP","loop in C"] },
    { tag: "CONCEPT", n: "PyPy", h: "How can the same loop be ten times faster?", 
      p: ["The station’s script calculates ten million values in a plain loop. PyPy starts like CPython, instruction by instruction, but it counts how often each loop runs. A hot loop is recorded and compiled to machine code for exactly the types it has seen. If later a text comes instead of a number, a check notices it, and execution returns to the slow way. This is a just-in-time compiler, JIT for short.",
          "This explains when it helps. Long calculations in pure Python become several times faster; the project names a factor of about three as the average of its tests. A script that runs for half a second is finished before the compiler has warmed up. And if the time is spent in the database or in NumPy, there is no Python loop to speed up. PyPy currently follows Python 3.12, so it is some versions behind."],
      c: ["key","A JIT speeds up long-running loops in pure Python, and nothing else."], on: ["impl"], o: {"mem":{"l":"PyPy","c":["10 million rounds","JIT compiles the hot loop","machine code"],"hl":[2]}},
      f: [["impl","mem","good","JIT compiles the hot loop"]], note: "pypy3 mean.py", m: ["10 million rounds","JIT compiles the hot loop","machine code"] },
    { tag: "PROBLEM", n: "The empty file", h: "Why is the report empty on PyPy?", 
      p: ["The script contains `open(\"report.txt\", \"w\").write(text)`, without closing. On CPython this works. After this line nothing refers to the file object any more. Its counter falls to zero, it is deleted, and deleting closes the file. So the text is on the disk immediately. Generations of programmers have learned from this that closing is not necessary.",
          "PyPy does not count references. Its garbage collector clears up when memory gets scarce, perhaps much later. Until then the text is in the buffer, and the next program reads an empty file. A server that opens many sockets in this way runs out of file handles. The language only promises that `with open(...) as f:` closes at the end of the block. This is right everywhere, and also on CPython when an exception or a cycle holds the object."],
      c: ["warn","Immediate closing is a habit of CPython. `with` is the promise."], bad: ["impl"], o: {"mem":{"l":"The empty file","c":["open(…).write(text)","PyPy: no reference count","file still empty"],"hl":[2]}},
      f: [["impl","mem","bad","PyPy: no reference count"]], note: "with open(\"report.txt\", \"w\") as f:", m: ["open(…).write(text)","PyPy: no reference count","file still empty"] },
    { tag: "PROBLEM", n: "Two equal numbers", h: "Is `a is b` true for 1000?", 
      p: ["Two sensors both report 1000: `a = int(\"1000\")` and `b = int(\"1000\")`. `a == b` is true. `a is b` asks something else, namely whether both names refer to the same object. On CPython 3.14 the answer is False, because only the numbers from −5 to 256 are kept ready and shared. On CPython 3.15 it is True: there the range goes up to 1024. On PyPy it is always True for whole numbers.",
          "Three correct Pythons, three answers, and none of them is a bug, because the language makes no promise about this. The same is true for texts that sometimes are the same object, and for `id()`, which in CPython happens to be the memory address. Compare values with `==`. Keep `is` for `None` and for your own marker objects, of which there is only one by definition. Python even warns about `x is 1000`."],
      c: ["warn","`is` on numbers and texts asks the implementation, not the language."], bad: ["lang"], o: {"mem":{"l":"Two equal numbers","c":["1000 and 1000","a is b","3.14: False, 3.15: True"],"hl":[2]}},
      f: [["lang","mem","bad","a is b"]], note: "a is b   # never for numbers", m: ["1000 and 1000","a is b","3.14: False, 3.15: True"] },
    { tag: "CONCEPT", n: "The C question", h: "Why does not everybody use PyPy?", 
      p: ["The weather project later uses NumPy and pandas. These packages contain compiled C code that reaches directly into CPython’s objects, for example into the reference counter. PyPy has no such counter. It must build a copy of the expected structure for every object that crosses the border. Many extensions work that way, but each crossing costs time, and a program that mostly calls C can become slower than before.",
          "In addition someone has to build the packages for PyPy. If there is no finished wheel on PyPI, the installer tries to compile, and that often fails. So the first question is not “how fast is it?” but “do all my packages run on it?”. Extensions written with `cffi` or with modern layers fare better, because they do not depend on CPython’s internals. Pure Python packages have no problem at all."],
      c: ["key","C extensions tie a program to CPython. Look at the dependencies before the speed."], on: ["world"], o: {"mem":{"l":"The C question","c":["NumPy, pandas","built for CPython’s C API","slow or missing on PyPy"],"hl":[2]}},
      f: [["world","mem","good","built for CPython’s C API"]], note: "pip install --only-binary :all: -r requirements.txt", m: ["NumPy, pandas","built for CPython’s C API","slow or missing on PyPy"] },
    { tag: "CONCEPT", n: "Inside Java", h: "How does the script get into a Java program?", 
      p: ["The customer’s system is written in Java, and the script should run inside it, without a second process. GraalPy is a Python for the Java machine. Java calls the function `mean` with its own objects and gets the result back in the same process. With GraalVM’s compiler hot code is compiled at run time, as in PyPy. The current version follows Python 3.13.",
          "You will still meet two older names. Jython also ran on the Java machine, but its last version stayed at Python 2.7. IronPython belongs to .NET and follows Python 3.4. Both show the risk of this way: the language moves on every year, and a small project has to follow. Before choosing one, look at the version it supports and the date of its last release. If C extensions matter, test those as well."],
      c: ["key","GraalPy brings Python into the Java machine. Jython stayed at 2.7."], on: ["world"], o: {"mem":{"l":"Inside Java","c":["Java program","GraalPy","mean(…) in the same process"],"hl":[2]}},
      f: [["world","mem","good","GraalPy"]], note: "context.eval(\"python\", source);", m: ["Java program","GraalPy","mean(…) in the same process"] },
    { tag: "CONCEPT", n: "On a chip", h: "What is left of Python in 256 kB?", 
      p: ["The sensor in the garden contains a microcontroller: 256 kB of memory, no operating system, a battery. CPython alone needs many megabytes. MicroPython was written new for such devices. It understands the syntax of Python 3.4 plus `async`/`await` and parts of later versions, and it adds modules such as `machine`, with which the script reads a pin or a temperature directly.",
          "The price is a smaller world. The standard library contains only the most necessary parts, often reduced, and pip packages from PyPI mostly do not run. Some details differ as well, for example floats often have 32 bits and are therefore less exact. The documentation has a complete list of differences. So the calculation is written in simple Python and tested on the computer, and only the thin part that touches the hardware needs the device."],
      c: ["key","MicroPython is a new, small Python with direct access to the hardware."], on: ["world"], o: {"mem":{"l":"On a chip","c":["256 kB, no system","MicroPython","reads the pin itself"],"hl":[2]}},
      f: [["world","mem","good","MicroPython"]], note: "from machine import ADC, Pin", m: ["256 kB, no system","MicroPython","reads the pin itself"] },
    { tag: "CONCEPT", n: "In the browser", h: "Which Python runs on this page?", 
      p: ["When you press “Run” in this course, no server calculates. Pyodide is CPython itself, compiled to WebAssembly, a format that every browser executes. So it is not a new implementation but the usual one in another place. `sys.implementation.name` says `cpython`, and even NumPy and pandas have been compiled for it. The first start takes some seconds, because the interpreter has to be downloaded.",
          "The browser sets the limits. A page may not start other programs, so `subprocess` does not work. Threads are missing in the normal build, and with them everything that needs them. Network requests go through the browser and must follow its rules. The files live in a virtual folder and disappear with the page. The code runs several times slower than on the desktop, which nobody notices with small examples."],
      c: ["key","Pyodide is CPython in the browser: the same behaviour, but no processes and no threads."], on: ["world"], o: {"mem":{"l":"In the browser","c":["“Run” on this page","CPython as WebAssembly","runs in your browser"],"hl":[2]}},
      f: [["world","mem","good","CPython as WebAssembly"]], note: "sys.implementation.name   # 'cpython'", m: ["“Run” on this page","CPython as WebAssembly","runs in your browser"] },
    { tag: "THEORY", n: "Which is which", h: "How do you recognise a CPython detail?", 
      p: ["Four questions help. Does it depend on when an object disappears? Does it depend on whether two equal values are the same object? Does it concern memory sizes, bytecode or the depth of recursion? Does it rely on the GIL, for example on two threads calling `append` on one list without a lock? In all these cases you see CPython and not Python. Names that begin with `sys._` say it openly.",
          "On the other side there are firm promises that you may build on: the order of dictionaries, evaluation from left to right, short-circuiting with `and` and `or`, that `list.sort` is stable, that whole numbers have no limit, that `with` runs `__exit__`. If you are unsure, search the language or library reference for the sentence. If you find only a blog article with an experiment, treat it as a habit that may end next October."],
      c: ["key","Lifetime, identity, sizes, bytecode, GIL: details. Order and rules in the reference: promises."], on: ["lang"], o: {"mem":{"l":"Which is which","c":["append from two threads","relies on the GIL","no promise"],"hl":[2]}},
      f: [["lang","mem","good","relies on the GIL"]], note: "sys.getrefcount(x)   # only CPython", m: ["append from two threads","relies on the GIL","no promise"] },
    { tag: "INTERVIEW", n: "Faster, please", h: "“The service is slow. Should we switch to PyPy?”", 
      p: ["“First I measure where the time goes. If the service waits for the database, no interpreter helps. If the time is in NumPy or in another C library, PyPy will hardly help and may even slow it down. Only if a profile shows long loops in pure Python is it a candidate. Then I check whether all dependencies run there, let the tests run, and compare under real load, after the warm-up.”",
          "A strong answer also names the alternatives. A newer CPython often brings some per cent for free. A better algorithm brings more. The hot function alone can be moved to NumPy, Cython or Rust, and the rest stays as it is. And it names the price of the change: another version, more memory for some programs, fewer people who know it. The interpreter is the last thing to change, not the first."],
      c: ["key","Measure, check the dependencies, compare warm. Often one hot function is enough."], on: ["impl"], o: {"mem":{"l":"Faster, please","c":["slow service","profile","database: 90 % of the time"],"hl":[2]}},
      f: [["impl","mem","good","profile"]], note: "python -m cProfile -s tottime service.py", m: ["slow service","profile","database: 90 % of the time"] },
    { tag: "RECAP", n: "The right Python", h: "Which Python does each place get?", 
      p: ["The server keeps CPython, because pandas is needed there. The simulation that calculates for three hours in pure Python moves to PyPy and is finished in one. Inside the Java system GraalPy calls the function. The sensor in the garden runs MicroPython, and the visitors calculate in the browser with Pyodide. The core of the script, the calculation of the mean, is the same file in all five places.",
          "That works because it uses only promises of the language. Files are closed with `with`, numbers compared with `==`, nothing depends on the moment at which an object disappears. The tests run on two implementations, and that finds such places faster than any review. Even if your code never leaves CPython, this is worth it: the next version of CPython changes such habits too, as the 1000 in 3.15 has shown."],
      c: ["key","Code that uses only promises runs everywhere, also on the next CPython."], on: ["world"], o: {"mem":{"l":"The right Python","c":["one core, five places","only language promises","runs everywhere"],"hl":[2]}},
      f: [["world","mem","good","only language promises"]], note: "import platform; platform.python_implementation()", m: ["one core, five places","only language promises","runs everywhere"],
      table: [["Implementation","Strong at","Mind"],["CPython","everything, C extensions","slow pure loops"],["PyPy","long loops in pure Python","C extensions, warm-up"],["GraalPy","inside Java","C extensions"],["MicroPython","microcontrollers","small library"],["Pyodide (CPython)","the browser","no threads, no processes"]] },
  ],
  code: { title: 'PYTHON', name: "promises.py", src: `import gc
import platform
import sys

print(platform.python_implementation(), sys.implementation.name)

class Reading:
    def __init__(self, name):
        self.name = name
    def __del__(self):
        print("  gone:", self.name)

print("last name removed:")
a = Reading("a")
a = None                       # CPython: gone at once. PyPy: some time later
print("in a cycle:")
b = Reading("b")
b.me = b                       # refers to itself, so the counter stays above zero
b = None
print("  still there")
gc.collect()

class Station:                 # a promise of the language: with calls __exit__
    def __enter__(self):
        return self
    def __exit__(self, *error):
        print("  closed by with")

print("with:")
with Station():
    pass`, out: `CPython cpython
last name removed:
  gone: a
in a cycle:
  still there
  gone: b
with:
  closed by with
` },
  codes: [{ title: 'PYTHON', name: "same_core.py", src: `def mean(values):
    """Uses only promises of the language, so it runs on every Python."""
    total = count = 0
    for value in values:
        if value is None:          # is: right for None, there is only one
            continue
        total += value
        count += 1
    return total / count if count else None

small = [int("256"), int("256")]
print(small[0] == small[1], small[0] is small[1])   # shared by CPython, a habit
big = [int("99999"), int("99999")]
print(big[0] == big[1], big[0] is big[1])           # equal, but two objects

print(mean([20, None, 22]), mean([]))
readings = {"garden": 20, "roof": 22, "cellar": 12}
readings["garden"] = 21
print(list(readings))                               # promised since 3.7
print(sorted(["b2", "a1", "b1"], key=lambda name: name[0]))   # stable: promised`, out: `True True
True False
21.0 None
['garden', 'roof', 'cellar']
['a1', 'b2', 'b1']
` }],
  quiz: [["What is CPython?",["Another name for the language","The usual implementation, written in C","A compiler that turns Python into C"],1,"The language is described in the reference. CPython is one program that follows it."],["When does PyPy help most?",["In long loops of pure Python","In short scripts","When NumPy does the work"],0,"The JIT needs time to warm up and can only compile Python loops."],["What does the language promise about closing a file?",["It is closed when the last name disappears","It is closed at the end of the program at the latest","`with` closes it at the end of the block"],2,"Closing on the last reference is a habit of CPython."]],
  cheat: ["The language is a set of promises; CPython is one program that keeps them.","“CPython implementation detail” in the documentation means: may change.","PyPy: JIT, good for long pure Python loops, weak with C extensions.","GraalPy: Python in the Java machine. MicroPython: for microcontrollers.","Pyodide is CPython in the browser, without threads and processes.","Close with `with`, compare with `==`, keep `is` for None.","Small shared numbers: up to 256 until 3.14, up to 1024 in 3.15. A habit, no rule.","Slow? Measure first, change the interpreter last."],
}),
/* == end python-implementations == */
/* == how-python-runs == */
'how-python-runs': lesson({
  min: 30,
  learn: ["Follow one line from text to result: tokens, tree, bytecode, loop","Say why a syntax error stops even the first line","Read the output of dis for a small expression","Explain what a .pyc file saves and when it is thrown away","Answer “compiled or interpreted?” without a slogan"],
  met: ["Input", "Operation", "Result"],
  boxes: [["text","shop.py","doc","characters"],["comp","Compiler","gear","text to bytecode"],["pyc","__pycache__","db","saved bytecode"],["loop","Evaluation loop","bolt","does the work"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "One line of a shop", h: "What happens between Enter and the result?", 
      p: ["A small shop has a file `shop.py`. One line calculates an order: `total = price * 3 + 5`, three cups and 5 for the delivery. With a price of 20 the result is 65. For the processor this line means nothing. The file contains only characters, first a `t`, then an `o`, and so on. Something has to find out what is meant, and something has to do it.",
          "Python works in two halves. The first half translates: characters become words, words become a tree, the tree becomes a list of small instructions. The second half is a loop that carries out these instructions one after the other. Nearly every surprise in this lesson belongs clearly to one half. A forgotten bracket is found while translating. A missing name is found only when the instruction runs."],
      c: ["key","First the whole file is translated, then the result is carried out."], on: ["text"], o: {"mem":{"l":"One line of a shop","c":["total = price * 3 + 5","translate, then run","65"],"hl":[2]}},
      f: [["text","mem","good","translate, then run"]], note: "python shop.py", m: ["total = price * 3 + 5","translate, then run","65"] },
    { tag: "THEORY", n: "Cut into words", h: "How does Python see the words in a line?", 
      p: ["The first part is the tokenizer. It walks through the characters and cuts them into the smallest pieces with a meaning, the tokens. From `total = price * 3 + 5` it makes seven of them: a name, an operator, a name, an operator, a number, an operator, a number. Spaces between them are gone afterwards. It does not matter to Python whether you write `price*3` or `price * 3`.",
          "Spaces at the beginning of a line are different. When a line starts further right than the one before, the tokenizer produces a token called INDENT, and when it goes back, a DEDENT. For the next part these two are what curly braces are in other languages. This is why mixed tabs and spaces are found so early: the tokenizer can no longer say which lines belong together, and it stops with a `TabError`."],
      c: ["key","Tokens are the words of the program. Indentation becomes a token as well."], on: ["comp"], o: {"mem":{"l":"Cut into words","c":["total = price * 3 + 5","tokenizer","7 tokens"],"hl":[2]}},
      f: [["comp","mem","good","tokenizer"]], note: "python -m tokenize shop.py", m: ["total = price * 3 + 5","tokenizer","7 tokens"] },
    { tag: "THEORY", n: "Words become a tree", h: "Who knows that `*` comes before `+`?", 
      p: ["Seven words in a row do not say what belongs together. The parser compares them with the grammar of Python and builds a tree, the abstract syntax tree or AST. For our line the top is an assignment to `total`. Below it is a plus with two branches: on the left a whole multiplication, on the right the 5. So the multiplication lies deeper, and what lies deeper is calculated first.",
          "Brackets change the shape of the tree and are then forgotten. `price * (3 + 5)` has the multiplication on top, but there is no node for the bracket itself. Comments do not appear either. Tools use this tree all the time: a linter searches it for suspicious patterns, and pytest rewrites every `assert` in it to show you the values. With the module `ast` you can look at it yourself."],
      c: ["key","The tree stores the meaning of the line: who belongs to whom."], on: ["comp"], o: {"mem":{"l":"Words become a tree","c":["price * 3 + 5","parser","+ on top, * below"],"hl":[2]}},
      f: [["comp","mem","good","parser"]], note: "ast.dump(ast.parse(\"price * 3 + 5\"))", m: ["price * 3 + 5","parser","+ on top, * below"] },
    { tag: "PROBLEM", n: "The last line is broken", h: "Why does the first line not run?", 
      p: ["The first line of `shop.py` is `print(\"open\")`. In line 40 someone forgot to close a bracket. When you start the file, “open” does not appear. You see only a `SyntaxError` for line 40. Beginners look for the mistake at the top, because nothing at all has happened. But Python was still translating. The whole file has to be turned into a tree before the first instruction can run.",
          "A misspelled name behaves the other way round. `prnt(\"closed\")` in line 40 is perfectly good grammar, so the file is translated and the first 39 lines do their work, perhaps with orders already written to the database. Only then does a `NameError` come. So a successful start proves only that the grammar is right. For the rest you need tests, and a linter that notices unknown names before you start."],
      c: ["warn","A syntax error stops everything. A wrong name stops only when its line is reached."], bad: ["comp"], o: {"mem":{"l":"The last line is broken","c":["bracket missing in line 40","translate the whole file","nothing runs"],"hl":[2]}},
      f: [["comp","mem","bad","translate the whole file"]], note: "SyntaxError: '(' was never closed", m: ["bracket missing in line 40","translate the whole file","nothing runs"] },
    { tag: "PROBLEM", n: "Whose name is it?", h: "Why is `total` suddenly unknown inside a function?", 
      p: ["The shop counts its income. Outside stands `total = 0`, and in the function `add(price)` there are two lines: `print(total)` and `total = total + price`. The call fails at the `print` with an `UnboundLocalError`, although `total` exists outside. Without the second line the same `print` would work. How can a line that has not run yet break the line before it?",
          "Because the decision was made while translating. Before Python writes instructions, it looks through each function for names that get a value there. Such a name is local, in the whole function, from its first line to its last. So `print` gets the instruction “load the local total”, and there is nothing in it yet. The repair is to say what you mean: take the total as a parameter and return the new one, or write `global total`."],
      c: ["warn","One assignment anywhere in a function makes the name local everywhere in it."], bad: ["comp"], o: {"mem":{"l":"Whose name is it?","c":["print(total), then total = …","total is local","UnboundLocalError"],"hl":[2]}},
      f: [["comp","mem","bad","total is local"]], note: "add.__code__.co_varnames   # ('price', 'total')", m: ["print(total), then total = …","total is local","UnboundLocalError"] },
    { tag: "CONCEPT", n: "Small instructions", h: "What does bytecode look like?", 
      p: ["Now the compiler walks through the tree, the deepest branch first, and writes down instructions. For `price * 3 + 5` there are five: load `price`, load 3, multiply, load 5, add. This list is the bytecode. It belongs to no real processor. It is written for a machine that exists only as a program, namely for Python’s own loop. The module `dis` prints it in readable form.",
          "The compiler does a little tidying on the way. `60 * 60` is calculated once and stored as 3600, so there is no reason to write 3600 by hand. But it does not dare much. It does not know what `price` will be, so it cannot check whether the multiplication makes sense. The names of the instructions change nearly every year. Read them to understand something, but never write a program that depends on them."],
      c: ["key","Bytecode is a list of small steps for Python’s own machine."], on: ["comp"], o: {"mem":{"l":"Small instructions","c":["price * 3 + 5","compile","5 instructions"],"hl":[2]}},
      f: [["comp","mem","good","compile"]], note: "dis.dis(\"price * 3 + 5\")", m: ["price * 3 + 5","compile","5 instructions"] },
    { tag: "THEORY", n: "A pile of values", h: "How does the loop calculate 65?", 
      p: ["The loop reads the first instruction, does it, and takes the next. For its intermediate results it uses a small pile, the value stack. `price` puts 20 on the pile. The next instruction puts 3 on top. “Multiply” takes both away and puts back 60. Then 5 comes on top, and “add” takes 60 and 5 and puts back 65. Now one value is left, and that is the result.",
          "Every instruction means some work besides the calculation itself: read it, jump to the right piece of C code, look at the types of the two values, find the multiplication for whole numbers, create an object for the result. The multiplication alone would take the processor a tiny part of that time. So a loop in Python is slow because of everything around the calculation. `sum(prices)` avoids most of it, since its loop is written in C."],
      c: ["key","Load puts values on the pile. An operator takes two and puts one back."], on: ["loop"], o: {"mem":{"l":"A pile of values","c":["20, 3, *, 5, +","the pile: 20 3 → 60 5","65"],"hl":[2]}},
      f: [["loop","mem","good","the pile: 20 3 → 60 5"]], note: "while True: instruction = next one; do it", m: ["20, 3, *, 5, +","the pile: 20 3 → 60 5","65"] },
    { tag: "CONCEPT", n: "A call gets a frame", h: "Where does Python remember where it was?", 
      p: ["The line is now in a function `order(price)`, and `day()` calls it twice. For every call Python creates a frame. It contains the local names, the pile of values and the position in the bytecode. While `order(20)` runs, the frame of `day` waits underneath with its position. When `order` returns 65, its frame disappears, the 65 lands on the pile of `day`, and `day` goes on exactly where it stopped.",
          "Both calls use the same bytecode, but each has its own frame. This is why the two prices never get mixed up, and why a function can call itself. A traceback is nothing but these waiting frames, printed from the outside to the inside. If a function calls itself without an end, the frames pile up until Python stops at about 1000 with a `RecursionError`. A generator is a frame that is put aside at `yield` and not thrown away."],
      c: ["key","The bytecode exists once per function, the frame once per call."], on: ["loop"], o: {"mem":{"l":"A call gets a frame","c":["day() calls order(20)","new frame on top","65 goes back to day"],"hl":[2]}},
      f: [["loop","mem","good","new frame on top"]], note: "sys._getframe().f_code.co_name", m: ["day() calls order(20)","new frame on top","65 goes back to day"] },
    { tag: "CONCEPT", n: "Saved for next time", h: "Where does the folder __pycache__ come from?", 
      p: ["`shop.py` imports `prices.py`. After the first start there is a new folder `__pycache__`, and in it `prices.cpython-314.pyc`. This is the finished bytecode of the module. At the next start Python skips the tokens, the tree and the compiler and loads the instructions directly. The number in the name belongs to the version, so 3.14 and 3.15 can work in the same folder without disturbing each other.",
          "There is no such file for `shop.py` itself. The script you start is translated anew every time, only imported modules are saved. And the saved file makes the start faster, not the program: the loop executes the same instructions in both cases. If the folder cannot be written, everything still works, only the start takes longer. You can delete `__pycache__` at any time, and it does not belong in Git."],
      c: ["key","A .pyc file saves the translation. The program itself does not run faster."], on: ["pyc"], o: {"mem":{"l":"Saved for next time","c":["import prices","translate once, save","prices.cpython-314.pyc"],"hl":[2]}},
      f: [["pyc","mem","good","translate once, save"]], note: "__pycache__/prices.cpython-314.pyc", m: ["import prices","translate once, save","prices.cpython-314.pyc"] },
    { tag: "CASE", n: "The old price", h: "Can Python run an outdated .pyc?", 
      p: ["Someone changes `cup = 20` to `cup = 25` in `prices.py`. How does Python notice? The .pyc contains the time of the last change and the size of the source file. At the import both are compared with the real file. If one of them is different, the module is translated again. That takes next to no time, and in daily work it is always right.",
          "It goes wrong when a tool sets the times itself. A build that gives every file the same fixed date, to get identical packages, can deliver a new `prices.py` with the old time. 20 and 25 also have the same length, so time and size match, and the shop goes on selling for 20. For such builds there are .pyc files with a hash of the content: `python -m compileall --invalidation-mode checked-hash`. Or the old `__pycache__` is simply not copied along."],
      c: ["warn","By default Python compares time and size of the source, not its content."], bad: ["pyc"], o: {"mem":{"l":"The old price","c":["cup = 25, old time, same size","the .pyc looks current","still 20"],"hl":[2]}},
      f: [["pyc","mem","bad","the .pyc looks current"]], note: "python -m compileall --invalidation-mode checked-hash .", m: ["cup = 25, old time, same size","the .pyc looks current","still 20"] },
    { tag: "VERSION", n: "The loop learns", h: "Why did Python 3.11 become faster?", v: "Python 3.11", 
      p: ["`price * 3` could be anything: numbers, a text, an array. So the general instruction has to look at the types each time. But in a real program the same line nearly always sees the same types. Since 3.11 the loop uses this. When a function has run a few times, a general “multiply” is replaced by “multiply two whole numbers”. A short check remains in front. If a different type comes along, the general way is used again.",
          "You do not have to do anything for it, and the bytecode in the .pyc stays general; the change happens only in memory. Since 3.13 there is a second stage, a JIT compiler that turns hot parts into machine code. It is still experimental and switched off. In the official Windows and macOS packages from 3.14 on you can try it with `PYTHON_JIT=1`. For 3.15 the team measured 7 to 12 per cent on average."],
      c: ["key","Frequently used instructions adapt to the types they see."], on: ["loop"], o: {"mem":{"l":"The loop learns","c":["price * 3, always int","replaced while running","BINARY_OP_MULTIPLY_INT"],"hl":[2]}},
      f: [["loop","mem","good","replaced while running"]], note: "dis.dis(order, adaptive=True)", m: ["price * 3, always int","replaced while running","BINARY_OP_MULTIPLY_INT"] },
    { tag: "INTERVIEW", n: "Compiled or interpreted?", h: "“Is Python a compiled or an interpreted language?”", 
      p: ["“Both words describe an implementation and not the language. CPython compiles the source into bytecode first, automatically and in memory. Then a loop interprets this bytecode. So there is a compiler, but it produces no machine code, and it does not check types. PyPy goes further and compiles hot loops to machine code while the program runs.” With these four sentences the question is answered, and the interviewer can choose where to go deeper.",
          "Typical next questions are easy with the picture of the two halves. When is a syntax error found? While translating, before anything runs. Why is Java faster in a loop, although it has bytecode too? Its types are fixed, and its JIT turns hot code into machine code. Does a .pyc protect my source? No, bytecode can be turned back into readable Python quite well, and names and texts are in it unchanged."],
      c: ["key","CPython compiles to bytecode and then interprets it. Both words are half right."], on: ["loop"], o: {"mem":{"l":"Compiled or interpreted?","c":["shop.py","compile, then interpret","no machine code"],"hl":[2]}},
      f: [["loop","mem","good","compile, then interpret"]], note: "compile(source, \"shop.py\", \"exec\")", m: ["shop.py","compile, then interpret","no machine code"] },
    { tag: "RECAP", n: "The whole way", h: "Which part is responsible?", 
      p: ["The line `total = price * 3 + 5` has passed all stations: seven tokens, a tree with the plus on top, a handful of instructions, a pile on which 20 and 3 become 60 and then 65. For an imported module the instructions are saved, so the first three stations are skipped next time. In long-running code the loop replaces general instructions by special ones.",
          "This map helps when something goes wrong. If nothing at all runs, the translation has failed. If the error comes in the middle, an instruction met a value it cannot use. If a name is strangely unknown, the compiler has made it local. And if the program is slow, ask how many instructions run and whether a function written in C could do the work. The part “CPython from the Inside” goes through each station in detail."],
      c: ["key","Find the station first. Then you know which kind of error you are looking for."], on: ["loop"], o: {"mem":{"l":"The whole way","c":["total = price * 3 + 5","tokens, tree, bytecode, loop","65"],"hl":[2]}},
      f: [["loop","mem","good","tokens, tree, bytecode, loop"]], note: "text → tokens → tree → bytecode → loop", m: ["total = price * 3 + 5","tokens, tree, bytecode, loop","65"],
      table: [["Station","Makes","Typical error"],["Tokenizer","words","TabError"],["Parser","tree","SyntaxError"],["Compiler","bytecode, local names","cause of UnboundLocalError"],["Import",".pyc file","outdated file"],["Loop","results","NameError, TypeError"]] },
  ],
  code: { title: 'PYTHON', name: "stations.py", src: `import ast
import io
import tokenize

line = "total = price * 3 + 5"

words = [t.string for t in tokenize.generate_tokens(io.StringIO(line).readline)]
words = [w for w in words if w.strip()]
print(len(words), "tokens:", words)

top = ast.parse(line).body[0]
print(type(top).__name__, "to", top.targets[0].id)
print("on top:", type(top.value.op).__name__, "| below:", type(top.value.left.op).__name__)

code = compile(line, "shop.py", "exec")
print("names:", code.co_names)
box = {"price": 20}
exec(code, box)
print("total:", box["total"])

broken = 'print("open")\\nprint("closed"'
try:
    exec(broken)                     # is translated as a whole first
except SyntaxError as e:
    print("line", e.lineno, "-", e.msg)

try:
    exec('print("open")\\nprnt("closed")')   # good grammar, wrong name
except NameError as e:
    print(e)`, out: `7 tokens: ['total', '=', 'price', '*', '3', '+', '5']
Assign to total
on top: Add | below: Mult
names: ('price', 'total')
total: 65
line 2 - '(' was never closed
open
name 'prnt' is not defined
` },
  codes: [{ title: 'PYTHON', name: "tiny_loop.py", src: `import ast

NAMES = {ast.Add: "ADD", ast.Sub: "SUB", ast.Mult: "MUL"}

def translate(node):
    """Tree -> instructions, the deepest branch first."""
    if isinstance(node, ast.Constant):
        return [("LOAD", node.value)]
    if isinstance(node, ast.Name):
        return [("NAME", node.id)]
    return translate(node.left) + translate(node.right) + [(NAMES[type(node.op)], None)]

DO = {"ADD": lambda a, b: a + b, "SUB": lambda a, b: a - b, "MUL": lambda a, b: a * b}

def run(program, names):
    pile = []
    for what, arg in program:            # this is the evaluation loop
        if what == "LOAD":
            pile.append(arg)
        elif what == "NAME":
            pile.append(names[arg])
        else:
            right, left = pile.pop(), pile.pop()
            pile.append(DO[what](left, right))
        print(f"{what:5}{arg if arg is not None else '':<6} {pile}")
    return pile.pop()

for text in ("price * 3 + 5", "price * (3 + 5)"):
    print(text)
    program = translate(ast.parse(text, mode="eval").body)
    print("  =", run(program, {"price": 20}))`, out: `price * 3 + 5
NAME price  [20]
LOAD 3      [20, 3]
MUL         [60]
LOAD 5      [60, 5]
ADD         [65]
  = 65
price * (3 + 5)
NAME price  [20]
LOAD 3      [20, 3]
LOAD 5      [20, 3, 5]
ADD         [20, 8]
MUL         [160]
  = 160
` }],
  quiz: [["The last line of a script has an unclosed bracket. What is printed before the error?",["Everything up to the last line","Nothing, because the whole file is translated first","Only the output of imported modules"],1,"Without a complete tree there is no bytecode, so not even the first line can run."],["What does a .pyc file make faster?",["Loading a module","Every loop in the module","The script you start directly"],0,"It saves the translation. The same instructions run afterwards, and the started script is not saved."],["Why does `print(total)` fail when `total = 1` follows later in the same function?",["Python runs assignments first","Outer names can never be read in functions","The compiler made total local for the whole function"],2,"The decision is made while translating and holds from the first line of the function."]],
  cheat: ["Text → tokens → tree (AST) → bytecode → evaluation loop.","A SyntaxError stops the whole file, a NameError only its line.","An assignment anywhere in a function makes the name local in all of it.","`dis.dis(f)` shows the bytecode; it changes with every version.","Bytecode once per function, a frame once per call.",".pyc: only for imported modules, saves the start, checked by time and size.","Since 3.11 hot instructions adapt to the types they see. The JIT is still experimental.","CPython: compiled to bytecode, then interpreted."],
}),
/* == end how-python-runs == */
};
