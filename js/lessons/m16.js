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
/* == running-python == */
'running-python': lesson({
  min: 30,
  learn: ["Choose between a script, -m and -c","Explain __name__ and the main guard","Predict where Python looks for modules after each kind of start","Report success and failure with exit codes","Use the interpreter options and environment variables that matter"],
  met: ["Input", "Operation", "Result"],
  boxes: [["start","Command","code","script, -m, -c"],["main","__main__","play","the started file"],["path","sys.path","search","where imports look"],["exit","Exit code","check","0 or a problem"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The nightly report", h: "Why does it run by day and fail by night?", 
      p: ["A shop has a package `shop` with the files `prices.py` and `report.py`. By day a developer starts the report in the editor, and it prints the sales. At night the scheduler of the server starts the same file. In the morning there is no report, and the scheduler shows a green tick next to the job. Two things are wrong: the program did not find its modules, and nobody was told about it.",
          "Neither of them has to do with the code of the report. They depend on how Python was started: which file, from which folder, with which options and variables, and what the program told the system at the end. These rules are short and have hardly changed for years. Whoever knows them finds most “but it works on my computer” problems in a few minutes."],
      c: ["key","The same file can behave differently, because the start is different."], on: ["start"], o: {"mem":{"l":"The nightly report","c":["report.py","editor by day, scheduler by night","works, fails"],"hl":[2]}},
      f: [["start","mem","good","editor by day, scheduler by night"]], note: "python -m shop.report", m: ["report.py","editor by day, scheduler by night","works, fails"] },
    { tag: "THEORY", n: "Started or imported", h: "What does `__name__` tell a file?", 
      p: ["Every module has a variable `__name__`, which Python sets before the first line runs. If `report.py` is imported, it is the name of the module, `shop.report`. If it is the file with which the program was started, it is always `\"__main__\"`. So the file can find out what role it plays. This is all that the famous line `if __name__ == \"__main__\":` does, an ordinary comparison of two texts.",
          "Without it, the import has consequences. A test wants only the function `total()` from `report.py`, but the import runs the whole file and sends the report to all customers. So put the work into a function `main()` and call it below the guard. An import then gives you functions and does nothing else. `multiprocessing` even relies on the guard, because a new process normally imports the file again."],
      c: ["key","The started file is called `__main__`. An imported file has its own name."], on: ["main"], o: {"mem":{"l":"Started or imported","c":["report.py is started","__name__","\"__main__\""],"hl":[2]}},
      f: [["main","mem","good","__name__"]], note: "if __name__ == \"__main__\": main()", m: ["report.py is started","__name__","\"__main__\""] },
    { tag: "CONCEPT", n: "A path to a file", h: "What does `python shop/report.py` change?", 
      p: ["With a path Python simply reads this file. It does not ask whether the file belongs to a package. Before it begins, it puts one folder at the front of `sys.path`, the list of places where `import` looks. It is the folder of the script, here `shop`, and not the folder in which you are standing. So `import prices` works inside `report.py`, because `prices.py` lies next to it.",
          "But `import shop.prices` fails with `No module named 'shop'`. For this Python would have to look in the folder above, and that is not in the list. So the same line works or fails depending on the way of starting. For a single file with a few helpers next to it this way is right. As soon as you have a package with folders, it leads to trouble, and to repairs with `sys.path.append` that make it worse."],
      c: ["key","`python folder/file.py` makes the folder of the file the first place to look."], on: ["path"], o: {"mem":{"l":"A path to a file","c":["python shop/report.py","sys.path[0]","the folder shop"],"hl":[2]}},
      f: [["path","mem","good","sys.path[0]"]], note: "import sys; print(sys.path[0])", m: ["python shop/report.py","sys.path[0]","the folder shop"] },
    { tag: "CONCEPT", n: "The name of a module", h: "What does `python -m shop.report` do differently?", 
      p: ["With `-m` you give the name of a module, not a path. So there are dots and no `.py`. Python searches for it exactly as an `import` would and then runs it as `__main__`. At the front of `sys.path` now stands the current folder, the one above `shop`. So `import shop.prices` works, and Python knows that the file belongs to the package `shop`.",
          "If the name is a package, Python runs the file `__main__.py` in it, so `python -m shop` can start the whole program. Many tools offer this: `python -m pip`, `python -m venv`, `python -m pytest`. It has another advantage. A plain `pip` may belong to a different Python on the computer. `python -m pip` always installs into the Python that you have just named, and that ends a whole family of puzzles."],
      c: ["key","`-m` starts by module name: the package is known, and imports look in the current folder."], on: ["path"], o: {"mem":{"l":"The name of a module","c":["python -m shop.report","find like an import","the package is known"],"hl":[2]}},
      f: [["path","mem","good","find like an import"]], note: "python -m pip install rich", m: ["python -m shop.report","find like an import","the package is known"] },
    { tag: "PROBLEM", n: "No known parent", h: "Why does `from . import prices` fail?", 
      p: ["Inside the package someone writes `from . import prices`. The dot means “from my own package”. All tests are green. Then somebody starts `python shop/report.py` and reads `attempted relative import with no known parent package`. The file lies in the package, so what is unknown? Python was given a path. It knows a file called `__main__`, and for it there is no package that the dot could mean.",
          "With `python -m shop.report` the variable `__package__` contains `shop`, and the dot has a meaning. So the repair is in the command and not in the code. Changing the line to `import prices` makes the script run but breaks the import from outside. In the editor choose “module” instead of “file” in the start settings. For a tool that others use, an entry in `pyproject.toml` creates a real command."],
      c: ["warn","A file inside a package is started with `-m`, never by its path."], bad: ["path"], o: {"mem":{"l":"No known parent","c":["from . import prices","started by path","no known parent package"],"hl":[2]}},
      f: [["path","mem","bad","started by path"]], note: "python -m shop.report   # from the folder above shop", m: ["from . import prices","started by path","no known parent package"] },
    { tag: "CASE", n: "My own random.py", h: "Why does the standard library suddenly break?", 
      p: ["A beginner wants to try random numbers and calls the file `random.py`. It contains `import random` and `print(random.randint(1, 6))`. The answer is an `AttributeError`. The folder of the script stands first in the list, so `import random` finds the file itself and not the standard library. Names such as `email.py`, `types.py` or `test.py` cause the same trouble, often deep inside a foreign package.",
          "Since 3.13 the message helps: it says that your file has the same name as a module of the standard library and prevents its import. You can also ask directly, because `print(random.__file__)` shows which file was loaded. Rename the file. With the option `-P`, new in 3.11, Python does not put the folder at the front at all. That also protects against foreign files in a folder that others can write to."],
      c: ["warn","A file named like a standard module hides it. Look at `module.__file__`."], bad: ["path"], o: {"mem":{"l":"My own random.py","c":["random.py contains import random","own folder comes first","AttributeError"],"hl":[2]}},
      f: [["path","mem","bad","own folder comes first"]], note: "python -P tool.py   # do not look next to the script first", m: ["random.py contains import random","own folder comes first","AttributeError"] },
    { tag: "CONCEPT", n: "One line is enough", h: "When do you need no file at all?", 
      p: ["Sometimes you want to know only one thing: which version runs on the server, where a package lies. `python -c \"import sys; print(sys.version)\"` runs the text directly. Use double quotes outside and single quotes inside, because this works in PowerShell and in Linux shells. A minus sign instead of a file name means that the program comes from the standard input, for example from another command.",
          "The standard library contains many small programs for `-m`. `python -m http.server` shows a folder in the browser, `python -m json.tool data.json` prints JSON neatly, `python -m timeit \"...\"` measures a line, `python -m calendar` prints the year. They are there on every computer with Python, also on a server where you may not install anything. But `http.server` is meant for your own desk only and not for the internet."],
      c: ["key","`-c` runs a text, `-` reads from the input, `-m` offers ready-made small tools."], on: ["start"], o: {"mem":{"l":"One line is enough","c":["python -c \"print(6 * 7)\"","run the text","42"],"hl":[2]}},
      f: [["start","mem","good","run the text"]], note: "python -m json.tool data.json", m: ["python -c \"print(6 * 7)\"","run the text","42"] },
    { tag: "THEORY", n: "A number at the end", h: "How does the scheduler know that it worked?", 
      p: ["When a program ends, it hands a number to the one that started it. 0 means success, everything else means a problem. The scheduler, a CI pipeline and Docker see only this number. They do not read what you print. If an exception reaches the top, Python prints the traceback and ends with 1. If the command line itself is wrong, for example the file does not exist, it is 2.",
          "You set the number with `sys.exit`. `sys.exit(3)` ends with 3, `sys.exit()` with 0. With a text, `sys.exit(\"no sales found\")`, the text goes to the error output and the number is 1. This is a convenient way to stop with a message. In the shell `$?` shows the last number under Linux, in PowerShell it is `$LASTEXITCODE`. Stay between 0 and 127, since bigger numbers are cut off on some systems."],
      c: ["key","0 is success. Any other number is a problem, and nobody reads your prints."], on: ["exit"], o: {"mem":{"l":"A number at the end","c":["sys.exit(\"no sales found\")","text to stderr","exit code 1"],"hl":[2]}},
      f: [["exit","mem","good","text to stderr"]], note: "raise SystemExit(main())", m: ["sys.exit(\"no sales found\")","text to stderr","exit code 1"] },
    { tag: "PROBLEM", n: "The green tick", h: "Why did nobody notice the failure?", 
      p: ["The report has a block that is meant to be helpful: `try: main()`, then `except Exception as e: print(\"problem:\", e)`. The import fails, the message is printed, and the program ends normally. Normally means 0. So the scheduler draws a green tick, although no report was written. The catch has turned a loud failure into a silent one, and it is discovered a week later by the boss.",
          "Whoever catches must also report. Write the error to the log and then end with `sys.exit(1)`, or do not catch at all: the traceback and a 1 are exactly what a scheduler needs. The opposite mistake exists too. `sys.exit` works by raising the exception `SystemExit`. A bare `except:` catches it, and the program that wanted to stop simply goes on. `except Exception` lets it through, because `SystemExit` is not one of those."],
      c: ["warn","Catching and printing makes a failure look like a success."], bad: ["exit"], o: {"mem":{"l":"The green tick","c":["except: print(problem)","the program ends normally","exit code 0, green tick"],"hl":[2]}},
      f: [["exit","mem","bad","the program ends normally"]], note: "except Exception: log.exception(\"report\"); sys.exit(1)", m: ["except: print(problem)","the program ends normally","exit code 0, green tick"] },
    { tag: "CONCEPT", n: "Switches of the interpreter", h: "Which options are worth knowing?", 
      p: ["Options for Python itself stand before the file name, everything after it belongs to your program and lands in `sys.argv`. `-X dev` switches on the development mode: more warnings, for example about files that were never closed, and extra checks. Use it in tests. `-W error` turns warnings into exceptions, so that you find the place. `-u` prints at once without a buffer, which helps when the log of a container stays empty.",
          "Be careful with `-O`. It removes all `assert` lines and sets `__debug__` to False. If a program checks the password of a user with `assert`, this check is gone. So `assert` is for tests and for your own assumptions, never for input. `-I` starts in isolation: no variables, no own folder, no packages of the user. This is right for system tools that must not be influenced from outside."],
      c: ["key","Before the file name: for Python. After it: for your program."], on: ["start"], o: {"mem":{"l":"Switches of the interpreter","c":["python -O report.py --month 5","-O for Python, the rest for you","assert lines are gone"],"hl":[2]}},
      f: [["start","mem","good","-O for Python, the rest for you"]], note: "python -X dev -W error -m shop.report", m: ["python -O report.py --month 5","-O for Python, the rest for you","assert lines are gone"] },
    { tag: "CONCEPT", n: "Settings from outside", h: "What do the PYTHON… variables do?", v: "Python 3.15", 
      p: ["Many options also exist as an environment variable, which is handy where you cannot change the command. `PYTHONUNBUFFERED=1` is the same as `-u` and stands in many Dockerfiles. `PYTHONDONTWRITEBYTECODE=1` writes no `.pyc` files. `PYTHONPATH` adds folders to the places where `import` looks. It is often used as a quick repair, and it is a trap: it applies to every Python that starts there, and nobody sees it in the code.",
          "One variable has lost most of its work. Up to 3.14 Python used the encoding of the system when opening a text file, on Windows often cp1252, and `PYTHONUTF8=1` changed this to UTF-8. Since 3.15 UTF-8 is the default everywhere. `PYTHONUTF8=0` brings back the old behaviour if you need it. For a file whose encoding matters, still write `encoding=\"utf-8\"`, so that it works on all versions."],
      c: ["key","Variables act on every Python that is started there. Keep them few and visible."], on: ["path"], o: {"mem":{"l":"Settings from outside","c":["open(\"sales.txt\") on Windows","3.14: cp1252, 3.15: UTF-8","ü can look wrong before 3.15"],"hl":[2]}},
      f: [["path","mem","good","3.14: cp1252, 3.15: UTF-8"]], note: "PYTHONUNBUFFERED=1", m: ["open(\"sales.txt\") on Windows","3.14: cp1252, 3.15: UTF-8","ü can look wrong before 3.15"] },
    { tag: "INTERVIEW", n: "Works on my computer", h: "“It runs in the editor but not on the server. What do you check?”", 
      p: ["“I compare the two starts. First, which Python is it? `sys.executable` tells me, because the server often uses another version or a different virtual environment. Second, from which folder and in which way is it started? I print `sys.path[0]` and the current folder. Third, which variables exist? A scheduler starts with a nearly empty environment, without my shell profile. Fourth, what is the exit code, and where does the error output go?”",
          "The better answer also says how to avoid the question. The scheduler gets the full path of the Python in the virtual environment and starts with `-m`. Files are found relative to `__file__` and not to the current folder. Settings are read in one place, and a missing one stops the program with a clear message. Then the start is the same everywhere, by day and by night."],
      c: ["key","Compare the interpreter, the folder, the variables and the exit code."], on: ["start"], o: {"mem":{"l":"Works on my computer","c":["works by day, fails by night","compare the two starts","another Python, another folder"],"hl":[2]}},
      f: [["start","mem","good","compare the two starts"]], note: "python -c \"import sys; print(sys.executable, sys.path[0])\"", m: ["works by day, fails by night","compare the two starts","another Python, another folder"] },
    { tag: "RECAP", n: "The right start", h: "Which way of starting for what?", 
      p: ["The nightly report now starts with `/srv/shop/.venv/bin/python -m shop.report`, from the folder above the package. The imports work, because the package is known. `main()` returns 0 or 1, and `sys.exit(main())` below the guard hands it over. When something fails, the traceback is in the log and the job turns red. The tests import the same file without sending anything.",
          "The rules fit on a small card. A path for a single file, `-m` for everything in a package, `-c` for a quick question. The started file is `__main__`. The first place of `sys.path` depends on the way of starting. The number at the end is the only thing that other programs understand. With this, a start is no longer a matter of luck."],
      c: ["key","Package: `-m`. Work in `main()`. Result as an exit code."], on: ["main"], o: {"mem":{"l":"The right start","c":["python -m shop.report","main() returns 0 or 1","the job is green or red"],"hl":[2]}},
      f: [["main","mem","good","main() returns 0 or 1"]], note: "if __name__ == \"__main__\": sys.exit(main())", m: ["python -m shop.report","main() returns 0 or 1","the job is green or red"],
      table: [["Command","sys.path[0]","Good for"],["python file.py","folder of the file","single scripts"],["python -m pkg.mod","current folder","packages, tools"],["python -c \"…\"","current folder","quick questions"],["python -I …","nothing of yours","system tools"]] },
  ],
  code: { title: 'PYTHON', name: "two_names.py", src: `import importlib
import runpy
import sys
import tempfile
from pathlib import Path

REPORT = '''
import sys
print("  my name:", __name__, "| package:", __package__ or "none")
try:
    from . import prices
    print("  a cup costs", prices.cup)
except ImportError as e:
    print("  ", e)
if __name__ == "__main__":
    print("  main() would run now")
'''

with tempfile.TemporaryDirectory() as folder:
    shop = Path(folder, "shop")
    shop.mkdir()
    (shop / "__init__.py").write_text("")
    (shop / "prices.py").write_text("cup = 20\\n")
    (shop / "report.py").write_text(REPORT)
    sys.path.insert(0, folder)
    importlib.invalidate_caches()
    print("like: import shop.report")
    importlib.import_module("shop.report")
    for name in [n for n in sys.modules if n.split(".")[0] == "shop"]:
        del sys.modules[name]
    print("like: python -m shop.report")
    runpy.run_module("shop.report", run_name="__main__")
    print("like: python shop/report.py")
    runpy.run_path(str(shop / "report.py"), run_name="__main__")
    sys.path.remove(folder)
    for name in [n for n in sys.modules if n.split(".")[0] == "shop"]:
        del sys.modules[name]`, out: `like: import shop.report
  my name: shop.report | package: shop
  a cup costs 20
like: python -m shop.report
  my name: __main__ | package: shop
  a cup costs 20
  main() would run now
like: python shop/report.py
  my name: __main__ | package: none
   attempted relative import with no known parent package
  main() would run now
` },
  codes: [{ title: 'PYTHON', name: "exit_codes.py", local: "starts other Python processes", src: `import subprocess
import sys

def start(*args):
    """Starts a second Python and returns its exit code and its last line."""
    r = subprocess.run([sys.executable, *args], capture_output=True, text=True)
    lines = (r.stdout + r.stderr).strip().splitlines()
    return r.returncode, lines[-1] if lines else ""

print("fine:      ", start("-c", "print('report written')"))
print("exception: ", start("-c", "import shop_that_is_missing"))
print("number:    ", start("-c", "import sys; sys.exit(3)"))
print("text:      ", start("-c", "import sys; sys.exit('no sales found')"))

silent = """
try:
    import shop_that_is_missing
except Exception as e:
    print('problem:', e)
"""
print("swallowed: ", start("-c", silent))

check = "assert 1 > 2, 'wrong'; print('assert was skipped')"
print("normal:    ", start("-c", check))
print("with -O:   ", start("-O", "-c", check))
print("arguments: ", start("-c", "import sys; print(sys.argv)", "--month", "5"))`, out: `fine:       (0, 'report written')
exception:  (1, "ModuleNotFoundError: No module named 'shop_that_is_missing'")
number:     (3, '')
text:       (1, 'no sales found')
swallowed:  (0, "problem: No module named 'shop_that_is_missing'")
normal:     (1, 'AssertionError: wrong')
with -O:    (0, 'assert was skipped')
arguments:  (0, "['-c', '--month', '5']")
` }],
  quiz: [["What is `__name__` in the file you start?",["The name of the file without .py","\"__main__\"","The name of the folder"],1,"Only an imported file carries its own module name."],["`from . import prices` fails with “no known parent package”. What helps?",["Start with `python -m shop.report`","Add an empty `prices/` folder","Write `sys.exit(0)` at the end"],0,"With -m Python knows the package, so the dot has a meaning."],["A job catches every exception and prints it. What does the scheduler see?",["The printed text","Exit code 1","Exit code 0, so success"],2,"The program ended normally. Only an uncaught exception or sys.exit(1) reports the failure."]],
  cheat: ["`python file.py`: imports look first in the folder of the file.","`python -m pkg.mod`: imports look first in the current folder, and the package is known.","Started file: `__name__ == \"__main__\"`. Put the work into `main()`.","Exit code 0 = success. An uncaught exception gives 1, a wrong command line 2.","`sys.exit(\"text\")` prints to stderr and ends with 1. It raises `SystemExit`.","Never name a file like a standard module. `-P` keeps the own folder out.","`-X dev` for tests, `-W error` to find warnings, `-O` removes assert.","Server problem? Compare sys.executable, sys.path[0], variables, exit code."],
}),
/* == end running-python == */
/* == repl-notebooks == */
'repl-notebooks': lesson({
  min: 28,
  learn: ["Use the interactive mode to answer small questions quickly","Know what the prompt prints and what `_` holds","Work with the new shell of 3.13 and with IPython","Explain the hidden state of a notebook","Turn a notebook into code that others can run"],
  met: ["Input", "Operation", "Result"],
  boxes: [["repl","Prompt","chat","one line, one answer"],["ipy","IPython","tool","the prompt with tools"],["kernel","Kernel","db","keeps all names"],["cells","Notebook","doc","cells and results"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "A quick question", h: "Do you need a file to try something?", 
      p: ["A bike rental stores how many hours each ride took: `rides = [3, 5, 8]`. Someone asks for the mean. You could write a file, save it, start it and read the output. Or you type `python`, enter the list, enter `sum(rides) / len(rides)` and see 5.333 at once. The second way is a conversation: one line, one answer, and the next question comes from the answer.",
          "There are three tools for this conversation. The prompt `>>>` is part of every Python. IPython is a more comfortable prompt that you install. A notebook keeps the questions together with the answers, tables and pictures in one document. They all share one property, which is their strength and their danger: the names stay in memory from one input to the next, so you can build on them, and you can lose track of them."],
      c: ["key","Interactive tools answer quickly, because everything stays in memory."], on: ["repl"], o: {"mem":{"l":"A quick question","c":["rides = [3, 5, 8]","sum(rides) / len(rides)","5.333"],"hl":[2]}},
      f: [["repl","mem","good","sum(rides) / len(rides)"]], note: ">>> sum(rides) / len(rides)", m: ["rides = [3, 5, 8]","sum(rides) / len(rides)","5.333"] },
    { tag: "THEORY", n: "Read, run, show, again", h: "What does the prompt do with your line?", 
      p: ["REPL stands for read, eval, print, loop. Python reads what you type until the statement is complete. After `for r in rides:` it is not, so the prompt changes to `...` and waits for more. Then it runs the input in one namespace that lives as long as the session. Then it shows the result and asks again. An error ends only this one input: the traceback appears, and all names are still there.",
          "Only an expression has a result to show. `rides[0]` is one, so you see 3. `x = rides[0]` is a statement, nothing appears, and that is not a mistake. A call of a function that returns None shows nothing either. This explains a common surprise: a script that contains only the line `rides[0]` prints nothing at all, since showing results is a service of the prompt and not of the language."],
      c: ["key","The prompt shows the value of expressions. A script shows only what you print."], on: ["repl"], o: {"mem":{"l":"Read, run, show, again","c":["rides[0]","read, run, show","3"],"hl":[2]}},
      f: [["repl","mem","good","read, run, show"]], note: ">>> x = rides[0]   # shows nothing", m: ["rides[0]","read, run, show","3"] },
    { tag: "CONCEPT", n: "What you really see", h: "Why are there quotes around the text?", 
      p: ["Type `\"bike\"` and you see `'bike'`, with quotes. `print(\"bike\")` shows the word without them. The prompt uses `repr()`, the form for developers, and `print` uses `str()`, the form for readers. So at the prompt you notice at once that `'5'` is a text and not a number, or that a name ends with a space. That is exactly what you want when you are looking for a mistake.",
          "The last result is kept in `_`. After `sum(rides)` you can write `_ / 3` and need not type anything again. It is only a convenience of the interactive mode; in a script `_` has no such meaning. If you assign to `_` yourself, for example in `for _ in range(3)`, your variable hides the service until you write `del _`. A result None does not change it."],
      c: ["key","The prompt shows `repr(value)` and keeps the last result in `_`."], on: ["repl"], o: {"mem":{"l":"What you really see","c":["\"bike\"","repr()","'bike' with quotes"],"hl":[2]}},
      f: [["repl","mem","good","repr()"]], note: ">>> _ / 3", m: ["\"bike\"","repr()","'bike' with quotes"] },
    { tag: "VERSION", n: "The new shell", h: "What has become better since 3.13?", v: "Python 3.13", 
      p: ["In the old prompt a function of five lines was a pain. The arrow key brought back one line at a time, and a typing mistake in line two meant starting again. Since 3.13 Python has a new shell, based on work from the PyPy project. The arrow key brings back the whole block, and you can edit it like in an editor. `exit` works without brackets. F2 shows the history, F3 switches on a mode for pasting.",
          "The following versions went on. In 3.14 the input is coloured, and Tab completes module names after `import`. In 3.15 it also completes the names in `from … import`. If a terminal has trouble with all this, `PYTHON_BASIC_REPL=1` brings back the simple prompt. Nothing has changed in the language itself: what you type means the same. But for short experiments many people no longer need any extra tool."],
      c: ["key","Since 3.13 you edit whole blocks at the prompt. Extra tools are needed less often."], on: ["repl"], o: {"mem":{"l":"The new shell","c":["a function of five lines","arrow up","the whole block returns"],"hl":[2]}},
      f: [["repl","mem","good","arrow up"]], note: "PYTHON_BASIC_REPL=1 python   # the old prompt", m: ["a function of five lines","arrow up","the whole block returns"] },
    { tag: "CONCEPT", n: "Ask the object", h: "How do you find out what a value can do?", 
      p: ["You get an object from a library and do not know it. `type(ride)` tells you what it is. `dir(ride)` lists its names, `help(ride.start)` shows the description of one of them, and `vars(ride)` shows the data that it holds. With these four questions you find out more in a minute than by searching the web, and it is certain to fit the version that is installed here.",
          "You can also stop in the middle of a program. `python -i report.py` runs the file and then gives you the prompt with all its names, also after an error. So you look at the values that led to the mistake. For a place deep inside a function, `breakpoint()` is better; the next lesson is about that. In both cases you are asking the real program and not your idea of it."],
      c: ["key","`type`, `dir`, `help`, `vars`: four questions to an unknown object."], on: ["repl"], o: {"mem":{"l":"Ask the object","c":["ride, an unknown object","dir(ride)","its names"],"hl":[2]}},
      f: [["repl","mem","good","dir(ride)"]], note: "python -i report.py", m: ["ride, an unknown object","dir(ride)","its names"] },
    { tag: "CONCEPT", n: "The prompt with tools", h: "What does IPython add?", 
      p: ["IPython is a package with its own prompt, `In [1]:`. A question mark shows help, `sum?`, and two show the source code. Commands with a percent sign are called magics, because they are not Python: `%timeit sum(rides)` measures with many repetitions, `%run report.py` runs a file and keeps its names, `%debug` opens the debugger after an error. A line with an exclamation mark goes to the shell, for example `!pip list`.",
          "All inputs and results are numbered and kept, `Out[3]` is the third result. This is handy and has a price: a big table that was shown once stays in memory as long as `Out` refers to it, even after `del table`. And none of these commands work in a `.py` file. `%timeit` there is a `SyntaxError`. For measuring in a program use the module `timeit`, for shell commands `subprocess`."],
      c: ["key","`?`, `%` and `!` belong to IPython and not to Python."], on: ["ipy"], o: {"mem":{"l":"The prompt with tools","c":["%timeit sum(rides)","thousands of runs","time per run"],"hl":[2]}},
      f: [["ipy","mem","good","thousands of runs"]], note: "In [2]: %timeit sum(rides)", m: ["%timeit sum(rides)","thousands of runs","time per run"] },
    { tag: "PROBLEM", n: "The old function", h: "Why does my correction have no effect?", 
      p: ["You have imported `prices.py` at the prompt and found a mistake. You correct the file, save it and call the function again, and it still gives the old result. So you `import prices` once more. Still old. The reason is that Python loads a module only once per process. The second `import` finds it in `sys.modules` and only gives you the name again.",
          "`importlib.reload(prices)` reads the file anew. But names that you fetched with `from prices import cost` still point to the old function, and existing objects keep their old class. In IPython `%load_ext autoreload` and `%autoreload 2` do the reloading before every input, and they repair many of these cases. If the behaviour gets strange, the only safe way is a new session. It costs a few seconds and saves half an hour of searching."],
      c: ["warn","A second import does not read the file again."], bad: ["ipy"], o: {"mem":{"l":"The old function","c":["prices.py corrected","import prices again","still the old function"],"hl":[2]}},
      f: [["ipy","mem","bad","import prices again"]], note: "importlib.reload(prices)", m: ["prices.py corrected","import prices again","still the old function"] },
    { tag: "THEORY", n: "Two programs", h: "What is behind a notebook?", 
      p: ["A notebook in Jupyter looks like a document with small boxes, the cells. In fact there are two parts. The page in the browser shows the text and the results. Somewhere else runs the kernel, an ordinary Python process with IPython inside. When you run a cell, its text is sent to the kernel, carried out there, and the result comes back and is stored below the cell.",
          "The kernel does not know the page. It does not know what stands above or below, only what has been sent to it, in the order in which it arrived. All cells share one namespace. The number in brackets, `[7]`, says that this was the seventh input since the start. If you close the page, the kernel often goes on running and keeps its memory. If you stop it, all names are gone, although the results still stand on the page."],
      c: ["key","The page shows, the kernel remembers. They know very little about each other."], on: ["kernel"], o: {"mem":{"l":"Two programs","c":["a cell","sent to the kernel","result below the cell"],"hl":[2]}},
      f: [["kernel","mem","good","sent to the kernel"]], note: "In [7]:   # the seventh input of this kernel", m: ["a cell","sent to the kernel","result below the cell"] },
    { tag: "PROBLEM", n: "The wrong order", h: "Why does the same notebook give two results?", 
      p: ["Cell A contains `rides = [3, 5, 8]`. Cell B contains `rides = [r * 60 for r in rides]` and turns hours into minutes. Cell C shows the sum, 960. You change something in B, run it again, and C now says 57600. Cell B was carried out twice, so the minutes were multiplied by 60 once more. On the page everything looks right, because the page does not show how often a cell ran.",
          "So a notebook is a program whose order you decide with the mouse. Look at the numbers: `[1]`, `[5]`, `[3]` from top to bottom means that nobody can read off how the result came about. The remedy is a cell that may run twice. Give the new value a new name, `minutes = [r * 60 for r in rides]`. Then B gives the same result each time, whatever happened before."],
      c: ["warn","A cell that changes its own input gives a different result each time."], bad: ["kernel"], o: {"mem":{"l":"The wrong order","c":["cell B twice","hours × 60 × 60","57600, not 960"],"hl":[2]}},
      f: [["kernel","mem","bad","hours × 60 × 60"]], note: "minutes = [r * 60 for r in rides]", m: ["cell B twice","hours × 60 × 60","57600, not 960"] },
    { tag: "CASE", n: "The deleted cell", h: "Why does it work only on my computer?", 
      p: ["In the morning you wrote a cell with `price = 4`. Later you deleted it, because it was no longer needed, you thought. The cell below calculates `sum(rides) * price` and shows 64. You send the notebook to a colleague. There the first run ends with `NameError: name 'price' is not defined`. For you it still works, because deleting a cell removes its text and not the name in the kernel.",
          "This is called hidden state: the result depends on something that is no longer visible. It can also be a renamed variable whose old name is still in use, or a package that was installed by hand months ago. You cannot see such things by looking. There is only one test, and it takes one click: “Restart kernel and run all cells”. What does not survive this was never a result."],
      c: ["warn","Deleting a cell does not delete its names."], bad: ["kernel"], o: {"mem":{"l":"The deleted cell","c":["price = 4, cell deleted","sum(rides) * price","64 here, NameError there"],"hl":[2]}},
      f: [["kernel","mem","bad","sum(rides) * price"]], note: "Kernel → Restart and run all", m: ["price = 4, cell deleted","sum(rides) * price","64 here, NameError there"] },
    { tag: "CONCEPT", n: "From top to bottom", h: "How do you keep a notebook honest?", 
      p: ["Before you share a notebook or believe its number, restart it and run everything. If that takes an hour, the slow part belongs in a file of its own that stores its result. Put imports and settings into the first cell, one thought into each cell, and long functions into a module that you import. Then the notebook stays a story that can be read, with a few lines of code between the sentences.",
          "The same check runs without a person: `jupyter nbconvert --to notebook --execute rides.ipynb` starts a fresh kernel, runs all cells in order and fails at the first error. That fits into a pipeline. Newer tools such as marimo go further. They know which cell uses which name and run dependent cells again by themselves, and deleting a cell removes its names. So the hidden state cannot arise there in the first place."],
      c: ["key","Only “restart and run all” proves that the result belongs to the text."], on: ["cells"], o: {"mem":{"l":"From top to bottom","c":["rides.ipynb","fresh kernel, all cells","the same 64, or an error"],"hl":[2]}},
      f: [["cells","mem","good","fresh kernel, all cells"]], note: "jupyter nbconvert --to notebook --execute rides.ipynb", m: ["rides.ipynb","fresh kernel, all cells","the same 64, or an error"] },
    { tag: "TRADE-OFF", n: "Leave in time", h: "When does the code have to move out?", 
      p: ["A notebook is excellent for looking at data, trying things and showing pictures with an explanation. It is weak where a program has to live long. An `.ipynb` file is JSON and contains the code, the results and the counters. After one more run without any change in the code, Git shows a difference. Two people who edit the same notebook get conflicts that nobody can read. And customer data from a table is stored in the repository as well.",
          "So clear the results before the commit, for example with nbstripout, and move what lasts. As soon as a function is used twice, or a job is to run every night, it goes into a `.py` file with a test. The notebook imports it. In interviews this is a good answer to “do you use notebooks?”: yes, for exploring, and the way from there to tested code is short and planned."],
      c: ["key","Explore in the notebook, keep what lasts in modules with tests."], on: ["cells"], o: {"mem":{"l":"Leave in time","c":["a function used twice","move it to rides.py","importable, tested"],"hl":[2]}},
      f: [["cells","mem","good","move it to rides.py"]], note: "from rides import mean_hours", m: ["a function used twice","move it to rides.py","importable, tested"] },
    { tag: "RECAP", n: "The right conversation", h: "Which tool for which question?", 
      p: ["The question about the mean of the rides needs ten seconds at the prompt. The comparison of two ways of calculating goes to IPython, because `%timeit` is there. The evaluation of the whole summer with pictures becomes a notebook, and the function that every report needs lies in `rides.py`. Each tool is right as long as you know what stays in memory and who will need the result later.",
          "When something behaves strangely, ask first what the session still remembers. An old module, a name whose cell is gone, a list that was converted twice: all these are not mistakes in the code that you are looking at. A new session or a restarted kernel shows it at once. Only then does it make sense to search in the lines themselves."],
      c: ["key","Strange result? First restart, then search."], on: ["repl"], o: {"mem":{"l":"The right conversation","c":["rides = [3, 5, 8]","prompt, IPython, notebook, module","the right tool"],"hl":[2]}},
      f: [["repl","mem","good","prompt, IPython, notebook, module"]], note: ">>> exit", m: ["rides = [3, 5, 8]","prompt, IPython, notebook, module","the right tool"],
      table: [["Tool","Good for","Mind"],["Prompt","a quick question","gone after closing"],["IPython","measuring, trying","magics are not Python"],["Notebook","data and pictures","hidden state"],["Module","everything that lasts","needs tests"]] },
  ],
  code: { title: 'PYTHON', name: "prompt.py", src: `import code

session = code.InteractiveConsole()          # the real prompt, fed by a program
lines = [
    "rides = [3, 5, 8]",
    "sum(rides)",
    "_ / 4",                                 # _ is the last result
    "'bike'",                                # shown with repr
    "print('bike')",                         # shown with str
    "x = rides[0]",                          # a statement shows nothing
    "None",
    "_",                                     # None did not replace it
    "for r in rides:",
    "    r * 60",
    "",
]
for line in lines:
    print(">>>", line)
    waiting = session.push(line)
    if waiting:
        print("    (not complete yet)")

del session.locals["__builtins__"]
print(sorted(session.locals))
import builtins
del builtins._                               # clean up for the next program`, out: `>>> rides = [3, 5, 8]
>>> sum(rides)
16
>>> _ / 4
4.0
>>> 'bike'
'bike'
>>> print('bike')
bike
>>> x = rides[0]
>>> None
>>> _
'bike'
>>> for r in rides:
    (not complete yet)
>>>     r * 60
    (not complete yet)
>>> 
180
300
480
['__doc__', '__name__', 'r', 'rides', 'x']
` },
  codes: [{ title: 'PYTHON', name: "tiny_kernel.py", src: `class Kernel:
    """Knows only what is sent to it, in the order of arrival."""
    def __init__(self):
        self.names, self.count = {}, 0

    def run(self, cell):
        self.count += 1
        try:
            exec(cell, self.names)
        except Exception as e:
            print(f"[{self.count}] {type(e).__name__}: {e}")

page = {
    "A": "rides = [3, 5, 8]",
    "B": "rides = [r * 60 for r in rides]",
    "C": "print('minutes:', sum(rides))",
}
kernel = Kernel()
for name in "ABC":
    kernel.run(page[name])
print("B once more, then C:")
kernel.run(page["B"])
kernel.run(page["C"])

page = {"P": "price = 4", "A": "rides = [3, 5, 8]", "T": "print('income:', sum(rides) * price)"}
kernel = Kernel()
for name in "PAT":
    kernel.run(page[name])
del page["P"]                                # the text is gone, the name is not
print("cell P deleted:")
kernel.run(page["T"])
print("restart and run all:")
kernel = Kernel()
for name in page:
    kernel.run(page[name])`, out: `minutes: 960
B once more, then C:
minutes: 57600
income: 64
cell P deleted:
income: 64
restart and run all:
[2] NameError: name 'price' is not defined
` }],
  quiz: [["A script consists of the line `rides[0]`. What does it print?",["The first ride","Nothing","None"],1,"Showing the value of an expression is a service of the prompt. A script needs print."],["You delete a cell that contains `price = 4`. What happens to `price`?",["It stays in the kernel until the restart","It is deleted together with the cell","It gets the value None"],0,"The kernel does not know the page. That is how hidden state arises."],["What proves that a notebook’s result belongs to its text?",["The numbers in brackets are ascending","It was run today","Restart the kernel and run all cells"],2,"Only a fresh start shows whether everything needed is still on the page."]],
  cheat: ["The prompt shows repr(value) of expressions; a script shows only what you print.","`_` is the last result, only at the prompt.","Since 3.13: edit whole blocks, F2 history, F3 paste, exit without brackets.","Unknown object: type, dir, help, vars. After an error: python -i file.py.","IPython: name?, %timeit, %run, %debug, !command. Not valid in .py files.","A second import does not reload: importlib.reload or a new session.","Notebook = page + kernel. The kernel keeps names of deleted cells.","Trust a notebook only after “Restart and run all”. Move lasting code to modules."],
}),
/* == end repl-notebooks == */
/* == debugging-pdb == */
'debugging-pdb': lesson({
  min: 32,
  learn: ["Read a traceback from the bottom to the top","Stop a program with breakpoint() and look at its values","Step, go up and down, and set conditional breakpoints","Examine a crash after it has happened","Attach to a running process since Python 3.14"],
  met: ["Input", "Operation", "Result"],
  boxes: [["bug","The wrong total","x","140, not 180"],["stop","Breakpoint","clock","the program waits"],["look","Prompt (Pdb)","search","ask for values"],["live","Running process","server","attach by number"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "140 or 180?", h: "Where do you begin when a result is wrong?", 
      p: ["A library charges for books that come back late: 20 cents per day, and the first three days are free. Three books were 5, 1 and 10 days late. That makes 40, 0 and 140, together 180 cents. The program says 140. There is no error message, no red line, only a wrong number. The code consists of two small functions, `fee(days)` and `total(loans)`, and at first sight both look right.",
          "Now many people begin to change things: a different sign here, a bracket there, run it again. That is guessing. Debugging is a search. You know that the input is right and the result is wrong. Somewhere between them a value stops being what you expect. Look at a point in the middle, decide whether it is still right there, and you have halved the distance. Then you do it again."],
      c: ["key","Do not guess. Find the first place where a value is not what you expect."], bad: ["bug"], o: {"mem":{"l":"140 or 180?","c":["5, 1, 10 days late","total(loans)","140, expected 180"],"hl":[2]}},
      f: [["bug","mem","bad","total(loans)"]], note: "print(total([5, 1, 10]))   # 140", m: ["5, 1, 10 days late","total(loans)","140, expected 180"] },
    { tag: "THEORY", n: "Read it upwards", h: "What does a traceback tell you?", 
      p: ["When Python reports an error, it has already done half of the search. The last line names the kind of error and the reason, for example `TypeError: unsupported operand type(s) for -: 'str' and 'int'`. The line above shows where it happened, and since 3.11 small marks under the line point to the exact part. Above that stand the callers, one below the other, the oldest at the top.",
          "So read from the bottom to the top. At the bottom is the place where it broke, often in the middle of a library. The mistake usually lies further up, in the first line of your own code: there the wrong value was handed over. If you see “During handling of the above exception, another exception occurred”, there are two errors, and the first one is the interesting one. Reading the text carefully solves more cases than any tool."],
      c: ["key","The bottom says what broke. The cause is often a few lines higher, in your own code."], on: ["bug"], o: {"mem":{"l":"Read it upwards","c":["fee(\"5\")","days - 3","TypeError at the bottom"],"hl":[2]}},
      f: [["bug","mem","good","days - 3"]], note: "TypeError: unsupported operand type(s) for -: 'str' and 'int'", m: ["fee(\"5\")","days - 3","TypeError at the bottom"] },
    { tag: "CONCEPT", n: "The honest print", h: "When is print enough?", 
      p: ["For a small case `print` is a good tool. `print(f\"{days=} {cost=}\")` shows names and values at once, `days=1 cost=-40`, thanks to the equals sign in the f-string. The one line in `fee` is enough here: a book that was returned one day late gets a fee of minus 40 cents. The free days are subtracted even when fewer than three were used.",
          "But every print answers only the question that you had before the start. If the answer raises a new question, you change the code, start again and wait until the program reaches the place once more. After ten rounds the file is full of prints, and one of them is forgotten and goes to production. If you want to keep the information, use `logging`. If you want to look around, stop the program instead."],
      c: ["key","print answers one question per start. A debugger answers as many as you like."], on: ["look"], o: {"mem":{"l":"The honest print","c":["days = 1","print(f\"{days=} {cost=}\")","days=1 cost=-40"],"hl":[2]}},
      f: [["look","mem","good","print(f\"{days=} {cost=}\")"]], note: "print(f\"{days=} {cost=}\")", m: ["days = 1","print(f\"{days=} {cost=}\")","days=1 cost=-40"] },
    { tag: "CONCEPT", n: "Stop here", h: "What happens at `breakpoint()`?", 
      p: ["Write `breakpoint()` in a line of `fee` and start the program as usual. When it reaches this line, it stops and shows the prompt `(Pdb)`. The program has not ended. All names have their values, all callers are waiting. `p days` prints a value, `a` shows the arguments of the function, `ll` its source text with an arrow at the current line. You can type any Python expression, even call functions.",
          "`c` lets the program go on until the next stop, `q` ends it. Behind `breakpoint()` stands the module `pdb`, which belongs to Python, so it works on a server and in a container without any installation. With `PYTHONBREAKPOINT=0` all these stops are ignored. Still, none of them should get into the repository, because a web server would then stop in the middle of a request and wait for a keyboard that nobody has."],
      c: ["key","`breakpoint()` pauses the program, and you ask it questions."], on: ["stop"], o: {"mem":{"l":"Stop here","c":["fee(1) reaches breakpoint()","the program waits","(Pdb) p days → 1"],"hl":[2]}},
      f: [["stop","mem","good","the program waits"]], note: "breakpoint()", m: ["fee(1) reaches breakpoint()","the program waits","(Pdb) p days → 1"] },
    { tag: "THEORY", n: "Small steps, big steps", h: "What is the difference between `n` and `s`?", 
      p: ["The program stands at `result += fee(days)`. With `n`, next, it carries out this line completely, including the call, and stops at the next line of the same function. With `s`, step, it goes into `fee` and stops at its first line. So you use `n` as long as you trust the called function, and `s` when you want to see inside. With `r`, return, it runs to the end of the current function.",
          "Most time is lost by stepping without a question. Before each step say to yourself what you expect: “after this line `cost` must be 0”. If it is right, go on quickly. If not, you have found the place. In our example a single step shows `cost` as −40, and the search is over. An empty Enter repeats the last command, which is comfortable with `n` and surprising with others."],
      c: ["key","`n` goes over a call, `s` goes into it, `r` runs to the end of the function."], on: ["look"], o: {"mem":{"l":"Small steps, big steps","c":["result += fee(days)","s goes into fee","cost = -40"],"hl":[2]}},
      f: [["look","mem","good","s goes into fee"]], note: "(Pdb) n   (Pdb) s   (Pdb) r", m: ["result += fee(days)","s goes into fee","cost = -40"] },
    { tag: "CONCEPT", n: "Up to the caller", h: "Who passed this strange value?", 
      p: ["You are standing in `fee` and see `days` with the value 1. That is allowed, but where does it come from? Every waiting function has its frame, and the debugger can go to each of them. `w` shows the whole pile, the current frame marked with an arrow. `u` goes one frame up, to `total`. Now `p result` and `p loans` show the names of the caller at the moment of the call.",
          "`d` goes down again. The program itself does not move while you do this; you only change the window through which you look. This is the greatest advantage over `print`, which only sees its own function. A typical finding looks like this: the value is already wrong in the caller, so go up once more, until you reach the place where it was still right. The mistake lies exactly between the two."],
      c: ["key","`u` and `d` change the frame you look at. The program stays where it is."], on: ["look"], o: {"mem":{"l":"Up to the caller","c":["in fee(1)","u, then p result","40, the total so far"],"hl":[2]}},
      f: [["look","mem","good","u, then p result"]], note: "(Pdb) w   (Pdb) u   (Pdb) p loans", m: ["in fee(1)","u, then p result","40, the total so far"] },
    { tag: "CONCEPT", n: "Only the strange ones", h: "How do you avoid pressing `c` a thousand times?", 
      p: ["In reality there are not three books but 40 000, and only a few give a negative fee. A stop in every call is useless. So give the breakpoint a condition: `b fee, days < 3` stops at the beginning of `fee`, but only if the expression is true. In the code the same is a simple `if days < 3: breakpoint()`. Then the first strange case stands before you, with all its values.",
          "`b` alone lists the breakpoints with their numbers, `cl 1` deletes the first, `tbreak` sets one that works only once. `display cost` shows a value again each time it has changed. Such conditions cost some time, since they are checked at each call. Since 3.14 `breakpoint()` uses the newer `sys.monitoring`, so the rest of the program runs nearly at full speed. Before, a debugged program could be many times slower."],
      c: ["key","A condition stops only at the case that interests you."], on: ["stop"], o: {"mem":{"l":"Only the strange ones","c":["40 000 books","b fee, days < 3","stops at the first strange one"],"hl":[2]}},
      f: [["stop","mem","good","b fee, days < 3"]], note: "(Pdb) b fee, days < 3", m: ["40 000 books","b fee, days < 3","stops at the first strange one"] },
    { tag: "CASE", n: "After the crash", h: "Can you look at a program that is already dead?", 
      p: ["The library’s import runs for an hour and then fails with `ValueError: invalid literal for int()`. Starting again with a breakpoint would cost another hour. But an exception carries its frames with it, and in them are all local names as they were at the moment of the crash. `python -m pdb import_books.py` runs a program and opens the debugger exactly there if an exception is not caught.",
          "At the prompt it is even simpler: after an error `import pdb; pdb.pm()` leads into it, in IPython `%debug`. In tests `pytest --pdb` stops at the first failing test. This is called post-mortem. You can look at everything, go up and down, call functions, but you cannot go on: `n` has no meaning any more. The program has ended, only its last picture is still there. For most questions that is enough."],
      c: ["key","An exception keeps the frames, so you can examine a crash afterwards."], on: ["look"], o: {"mem":{"l":"After the crash","c":["ValueError after an hour","pdb.pm()","the values at the crash"],"hl":[2]}},
      f: [["look","mem","good","pdb.pm()"]], note: "python -m pdb import_books.py", m: ["ValueError after an hour","pdb.pm()","the values at the crash"] },
    { tag: "PROBLEM", n: "It looks different when you watch", h: "Why does the error disappear in the debugger?", 
      p: ["Some errors do not like to be watched. Two threads change the same number, and the mistake appears once in a thousand runs. In the debugger one of them stands still, the order is different, and everything is right. A timeout is the opposite: while you are reading, the other side gives up, and you see an error that did not exist before. For such cases write a log with times and look at it afterwards.",
          "There are smaller traps too. Typing the name `n` or `c` at the prompt runs a command and does not show your variable; write `p n` or `!n`. A generator that you look at with `list(rows)` is used up, and the program goes on with nothing. The debugger works on the real objects, so looking can change them. In code with `await` use `await pdb.set_trace_async()`, new in 3.14, if you want to wait for something at the prompt."],
      c: ["warn","Stopping changes the timing, and an expression can change the objects."], bad: ["stop"], o: {"mem":{"l":"It looks different when you watch","c":["p list(rows)","the generator is used up","the program finds no rows"],"hl":[2]}},
      f: [["stop","mem","bad","the generator is used up"]], note: "(Pdb) p n   # n alone means “next”", m: ["p list(rows)","the generator is used up","the program finds no rows"] },
    { tag: "CONCEPT", n: "The same with a mouse", h: "What does the editor add?", 
      p: ["VS Code and PyCharm use the same idea. A click beside the line number sets a red point, F5 starts, and the program stops there. On the left you see all names, below them the frames, and a click takes you into the caller. A right click on the point sets a condition. There are also log points: they write a line each time without stopping and without a change in the code.",
          "So the words that you have learned are the same: step over is `n`, step into is `s`, step out is `r`. The editor is more comfortable for big objects and long searches. `pdb` works where there is no editor, in a container or over SSH. Many editors skip library code by default; “justMyCode” is the setting in VS Code. Switch it off if you want to go into Django or requests."],
      c: ["key","The buttons of the editor are the commands of pdb."], on: ["stop"], o: {"mem":{"l":"The same with a mouse","c":["red point at line 2","step over = n, step into = s","the same search"],"hl":[2]}},
      f: [["stop","mem","good","step over = n, step into = s"]], note: "\"justMyCode\": false", m: ["red point at line 2","step over = n, step into = s","the same search"] },
    { tag: "VERSION", n: "A program that is already running", h: "How do you look into a process that hangs?", v: "Python 3.14", 
      p: ["A service on the server does not answer any more. Restarting it would help, but then nobody would know why. Since 3.14 there is a way in: `python -m pdb -p 1234` connects to the running process with this number, and you get the prompt inside it. `w` shows where it is, `p` shows values, `q` lets it go again. No line had to be prepared in the code beforehand.",
          "There are conditions. Both sides need the same Python version, 3.14 or newer, and you need the right to access the process, often as administrator. While you look, the program stands still, so be brief. If it hangs inside C code or waits for the network, the prompt appears only when it returns to Python. For a quick look without stopping, `python -m asyncio ps 1234` shows the tasks of asyncio. `PYTHON_DISABLE_REMOTE_DEBUG=1` closes this door."],
      c: ["key","Since 3.14 you can attach to a running Python without having prepared it."], on: ["live"], o: {"mem":{"l":"A program that is already running","c":["service hangs, number 1234","python -m pdb -p 1234","(Pdb) inside the process"],"hl":[2]}},
      f: [["live","mem","good","python -m pdb -p 1234"]], note: "python -m pdb -p 1234", m: ["service hangs, number 1234","python -m pdb -p 1234","(Pdb) inside the process"] },
    { tag: "INTERVIEW", n: "How do you search?", h: "“Tell me how you found a difficult bug.”", 
      p: ["“First I make it repeatable: the smallest input with which it happens. For the library that was a single book, one day late. Then I say what I expect and look at the middle of the way, with a breakpoint or a log line. When I have found the first wrong value, I ask why it was possible. And before I repair it, I write a test that fails.” This order is more convincing than any heroic story.",
          "Add what you do if it cannot be repeated: logs with times and an identifier per request, the versions, the difference between the two environments. `git bisect` finds the commit with which it began, by halving again. The interviewer wants to see that you change one thing at a time and know why. The end belongs to the answer as well: where else could the same mistake be hiding?"],
      c: ["key","Repeat, narrow down, understand, test, repair. One change at a time."], on: ["bug"], o: {"mem":{"l":"How do you search?","c":["total([1]) gives -40","smallest case, then a test","the cause, not a guess"],"hl":[2]}},
      f: [["bug","mem","good","smallest case, then a test"]], note: "assert fee(1) == 0", m: ["total([1]) gives -40","smallest case, then a test","the cause, not a guess"] },
    { tag: "RECAP", n: "Found", h: "What have you done?", 
      p: ["The search took four steps. The smallest case was `total([1])`. A stop in `fee` with the condition `days < 3` showed the first strange call, and one step showed `cost` with −40. The first three days are free, but the formula gave money back for unused ones. The repair is `max(0, days - 3) * 20`, and the test `assert fee(1) == 0` stays forever. The total is now 180.",
          "The commands fit on a small card, and after a week they are in your fingers. More important is the attitude: every stop answers a question, and every question halves the way. A traceback answers the first one for free. `print` is good for one, the debugger for many, a log for those that come up at night. And for the program that must not be stopped there is attaching."],
      c: ["key","Repair the cause, and keep the smallest case as a test."], on: ["look"], o: {"mem":{"l":"Found","c":["fee(1) == -40","max(0, days - 3) * 20","total 180"],"hl":[2]}},
      f: [["look","mem","good","max(0, days - 3) * 20"]], note: "return max(0, days - 3) * 20", m: ["fee(1) == -40","max(0, days - 3) * 20","total 180"],
      table: [["Command","Does","In the editor"],["n","next line, over calls","step over"],["s","into the call","step into"],["r / c","end of function / go on","step out / continue"],["u, d, w","caller, back, where am I","click on a frame"],["b f, cond","stop if true","conditional breakpoint"],["p x, a, ll","value, arguments, source","variables, text"]] },
  ],
  code: { title: 'PYTHON', name: "pdb_session.py", src: `import importlib
import io
import pdb
import re
import sys
import tempfile
from pathlib import Path

LOANS = '''def fee(days):
    cost = (days - 3) * 20
    return cost

def total(loans):
    result = 0
    for days in loans:
        result += fee(days)
    return result
'''

def debug(commands, func, *args):
    """Types the commands into a real pdb and prints the conversation."""
    screen = io.StringIO()
    d = pdb.Pdb(stdin=io.StringIO("\\n".join(commands) + "\\n"), stdout=screen, nosigint=True, readrc=False)
    d.use_rawinput = False
    result = d.runcall(func, *args)
    answers = screen.getvalue().split("(Pdb) ")
    for command, answer in zip(["(start)", *commands], answers):
        answer = re.sub(r"> .*\\((\\d+)\\)(\\w+)\\(\\)", r"> line \\1 in \\2", answer)
        answer = re.sub(r" at .*?:(\\d+)", r" at line \\1", answer)
        print(f"{command:<18}", " ".join(answer.split()))
    return result

with tempfile.TemporaryDirectory() as folder:
    Path(folder, "loans.py").write_text(LOANS)
    sys.path.insert(0, folder)
    importlib.invalidate_caches()
    loans = importlib.import_module("loans")
    result = debug(["b fee, days < 3", "c", "p days", "n", "p cost", "u", "p result", "c"],
                   loans.total, [5, 1, 10])
    print("total:", result)
    sys.path.remove(folder)
    del sys.modules["loans"]`, out: `(start)            > line 6 in total -> result = 0
b fee, days < 3    Breakpoint 1 at line 2
c                  > line 2 in fee -> cost = (days - 3) * 20
p days             1
n                  > line 3 in fee -> return cost
p cost             -40
u                  > line 8 in total -> result += fee(days)
p result           40
c                  
total: 140
` },
  codes: [{ title: 'PYTHON', name: "after_the_crash.py", src: `import sys

def fee(days):
    return max(0, days - 3) * 20

def total(loans):
    result = 0
    for days in loans:
        result += fee(days)
    return result

def look(error):
    """What pdb.pm() uses: the exception keeps every frame with its names."""
    tb = error.__traceback__
    while tb:
        names = {k: v for k, v in tb.tb_frame.f_locals.items() if k in ("loans", "days", "result")}
        if tb.tb_frame.f_code.co_name != "<module>":
            print(" ", tb.tb_frame.f_code.co_name, names)
        tb = tb.tb_next

print("total:", total([5, 1, 10]))
try:
    total([5, "1", 10])
except TypeError as e:
    print(e)
    look(e)

old_hook = sys.breakpointhook
def only_note(*args, **kwargs):              # what an editor does: its own hook
    frame = sys._getframe(1)
    print("stop in", frame.f_code.co_name, dict(frame.f_locals))
sys.breakpointhook = only_note

def fee_checked(days):
    if days < 0:
        breakpoint()
    return fee(days)

print(fee_checked(4), fee_checked(-2))
sys.breakpointhook = old_hook`, out: `total: 180
unsupported operand type(s) for -: 'str' and 'int'
  total {'loans': [5, '1', 10], 'result': 40, 'days': '1'}
  fee {'days': '1'}
stop in fee_checked {'days': -2}
20 0
` }],
  quiz: [["The program stands at `result += fee(days)`. Which command goes into `fee`?",["n","s","c"],1,"s is step into. n carries out the whole line, c runs to the next stop."],["What does `u` do?",["It undoes the last line","It runs until the caller","It shows the caller’s frame while the program stands still"],2,"You only change the window. Nothing is carried out."],["A job crashed after an hour. How do you look at its values without a new start?",["In the exception’s frames, for example with pdb.pm()","That is impossible","With breakpoint() in the last line"],0,"The traceback keeps the frames with their local names."]],
  cheat: ["Traceback: read from the bottom up, stop at your own code.","`print(f\"{x=}\")` for one question, `breakpoint()` for many.","n over, s into, r to the end of the function, c on, q quit.","w where, u to the caller, d back. p value, a arguments, ll source.","b fee, days < 3 stops only if true. tbreak works once.","After a crash: pdb.pm(), %debug, python -m pdb file.py, pytest --pdb.","Running process (3.14): python -m pdb -p PID, same version on both sides.","Smallest case first, then a failing test, then the repair."],
}),
/* == end debugging-pdb == */
/* == style-ruff == */
'style-ruff': lesson({
  min: 28,
  learn: ["Apply the rules of PEP 8 that matter in reviews","Choose names and write docstrings that help the reader","Separate the work of a formatter from the work of a linter","Say what a linter finds and what it can never find","Introduce Ruff in an old project without chaos"],
  met: ["Input", "Operation", "Result"],
  boxes: [["read","Reader","user","reads more than you write"],["fmt","Formatter","layers","spaces, lines, quotes"],["lint","Linter","search","suspicious patterns"],["gate","Pipeline","shield","checks each change"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Twice the same function", h: "Who is the code written for?", 
      p: ["A café has the function `def f(l,x=[]): x.append(l) ; return x`. It works in the first test. Next to it stands another version, `add_drink(drink, order=None)`, with two lines more and a sentence of description. For Python there is hardly a difference. For the colleague who has to change it in March there is a big one: in the second version the purpose is clear, and one mistake that hides in the first is missing.",
          "Code is read far more often than it is written, by others and by yourself half a year later. Style therefore saves reading time; it is not decoration. A part of it can be left to tools: a formatter places spaces and lines, a linter looks for suspicious patterns. The other part stays with you, above all good names. This lesson shows where the border between the two runs."],
      c: ["key","Python accepts nearly any style. The reader does not."], on: ["read"], o: {"mem":{"l":"Twice the same function","c":["f(l, x=[])","read by a colleague","add_drink(drink, order=None)"],"hl":[2]}},
      f: [["read","mem","good","read by a colleague"]], note: "def add_drink(drink, order=None):", m: ["f(l, x=[])","read by a colleague","add_drink(drink, order=None)"] },
    { tag: "THEORY", n: "The common convention", h: "What does PEP 8 really demand?", 
      p: ["PEP 8 is the style guide for the code of Python itself, and nearly all projects have taken it over. The core fits into a few lines: four spaces per level, two empty lines between functions, spaces around operators, imports at the top in three groups, first the standard library, then installed packages, then your own. Compare with None by using `is None`. A bare `except:` is not wanted.",
          "It also contains a sentence that many forget: consistency inside a project is more important than the guide itself. So nobody should rewrite an old module only because of it. For the length of a line the guide says 79 characters and allows teams to agree on up to 99. The formatters Black and Ruff use 88. The number is not important. What counts is that nobody has to discuss it again in every review."],
      c: ["key","Agree once, let tools do it, and never discuss it again."], on: ["read"], o: {"mem":{"l":"The common convention","c":["import order, spaces, line length","PEP 8","the same look everywhere"],"hl":[2]}},
      f: [["read","mem","good","PEP 8"]], note: "if order is None:", m: ["import order, spaces, line length","PEP 8","the same look everywhere"] },
    { tag: "CONCEPT", n: "A good name", h: "Which part can no tool do for you?", 
      p: ["The form of names is quickly learned: `add_drink` for functions and variables, `CoffeeOrder` for classes, `MAX_DRINKS` for constants, `_prices` for what is internal. A linter can check that. The content it cannot check. `data`, `tmp`, `process` and `l` follow all the rules and say nothing. In our function `l` is a drink and `x` an order, and only the author knew it.",
          "A few habits help. Lists get a plural, `drinks`, and a single element the singular. Conditions read like a question, `is_paid`, `has_milk`. A unit belongs in the name, `timeout_seconds`, `price_cents`, because mixing up euros and cents is expensive. Short names are fine where the way is short, such as `i` in a loop of two lines. And if you cannot find a name for a function, it often does two things."],
      c: ["key","A tool checks the form of a name. Whether it tells the truth, only you know."], on: ["read"], o: {"mem":{"l":"A good name","c":["l, x","say what it is","drink, order"],"hl":[2]}},
      f: [["read","mem","good","say what it is"]], note: "price_cents = 280", m: ["l, x","say what it is","drink, order"] },
    { tag: "CONCEPT", n: "One sentence first", h: "What belongs in a docstring?", 
      p: ["A text in the first line of a function is its docstring. Python keeps it in `__doc__`, and `help()`, the editor and documentation tools show it. PEP 257 describes the form: three double quotes, first a short sentence that says what the function does, ending with a full stop. If more is needed, an empty line follows, and then parameters, errors and special cases.",
          "Say what the caller cannot see from the name and the types. “Adds a drink. Creates a new order if none is given.” is useful. “This function adds a drink to the order” above `add_drink(drink, order)` is only noise. A comment with `#` has another task: it explains why the code does something unexpected. What it does is already in the code, and a comment that repeats it will sooner or later be wrong."],
      c: ["key","The docstring helps the caller, the comment explains a surprising why."], on: ["read"], o: {"mem":{"l":"One sentence first","c":["help(add_drink)","reads __doc__","the first sentence"],"hl":[2]}},
      f: [["read","mem","good","reads __doc__"]], note: "\"\"\"Add a drink. Creates a new order if none is given.\"\"\"", m: ["help(add_drink)","reads __doc__","the first sentence"] },
    { tag: "CONCEPT", n: "Nobody counts spaces", h: "What does a formatter change?", 
      p: ["`ruff format` reads a file and writes it again in one fixed style: spaces, line breaks, quotes, commas at the end of long lists. Our line becomes two lines with proper spaces. The meaning stays the same, since the syntax tree is the same before and after. There are hardly any settings, on purpose. The result looks like that of Black, which made this idea popular in Python.",
          "The gain is in the team. Changes in a commit show only what has really changed, because no one shifts spaces by hand. In reviews one talks about the content. Let the editor format when saving and the pipeline check with `ruff format --check`, which changes nothing and fails if a file is different. For a table of numbers that is aligned by hand, `# fmt: off` and `# fmt: on` switch the formatter off."],
      c: ["key","A formatter changes the look and never the meaning."], on: ["fmt"], o: {"mem":{"l":"Nobody counts spaces","c":["def f(l,x=[]): …","ruff format","same tree, tidy lines"],"hl":[2]}},
      f: [["fmt","mem","good","ruff format"]], note: "ruff format --check .", m: ["def f(l,x=[]): …","ruff format","same tree, tidy lines"] },
    { tag: "THEORY", n: "Reading without running", h: "How does a linter find mistakes?", 
      p: ["A linter reads the source and builds the same tree that you know from the lesson “From Source to Running Code”. Then it walks through it with a list of patterns. Is a name imported and never used? Is something read that was never defined? Is `is` used with a number? Is there an f-string without a placeholder? For all these questions the program need not run, so the check also reaches the lines that no test visits.",
          "Ruff contains many hundreds of such rules, collected from older tools like Flake8, isort and pyupgrade. Each has a code: `F401` is an unused import, `B006` a default value that can be changed, `I001` an unsorted import block. Several hundred are active from the beginning. Ruff is written in Rust and checks a large project in seconds, therefore it can run at every save."],
      c: ["key","A linter compares the tree with known mistakes, without starting the program."], on: ["lint"], o: {"mem":{"l":"Reading without running","c":["import os, never used","walk through the tree","F401"],"hl":[2]}},
      f: [["lint","mem","good","walk through the tree"]], note: "ruff check .", m: ["import os, never used","walk through the tree","F401"] },
    { tag: "CASE", n: "The order of the neighbour", h: "Which mistake was in the first version?", 
      p: ["Table one calls `f(\"tea\")` and gets `['tea']`. Table two calls `f(\"cocoa\")` and gets `['tea', 'cocoa']`. The default value `x=[]` is created once, when `def` runs, and all calls without an argument share this one list. The first test was green, because it called the function only once. In the café the second guest pays for the tea of the first.",
          "For a person this is hard to see when reading, because the line looks harmless. For a linter it is a simple pattern: a list, a dictionary or a set as a default value. Ruff reports `B006` at once, with the line. The repair is the usual one, `order=None` and in the body `if order is None: order = []`. One such find pays for the setup of the tool for years."],
      c: ["warn","A default value is created once and shared by all calls."], bad: ["lint"], o: {"mem":{"l":"The order of the neighbour","c":["f(\"tea\"), f(\"cocoa\")","one shared list","['tea', 'cocoa'] for table two"],"hl":[2]}},
      f: [["lint","mem","bad","one shared list"]], note: "B006 Do not use mutable data structures for argument defaults", m: ["f(\"tea\"), f(\"cocoa\")","one shared list","['tea', 'cocoa'] for table two"] },
    { tag: "PROBLEM", n: "All green, still wrong", h: "What can a linter never find?", 
      p: ["The function `total(order)` should give 10 per cent off from five drinks on. The code says `if len(order) > 5`. No rule is violated, the name is good, the tests cover three drinks and eight. With exactly five drinks the guest pays too much. The linter cannot know this, because the wish “from five on” does not stand in the code. It knows patterns, not intentions.",
          "It also sees only a little about types. That `price` can be None here is a matter for a type checker such as mypy or Pyright, because they follow values through functions. And whether the database answers, only a test with a database shows. So the three belong together: the linter for known patterns, the type checker for values that do not fit, tests for the behaviour. None of them replaces the other two, and none replaces thinking."],
      c: ["warn","No warnings does not mean that the result is right."], bad: ["lint"], o: {"mem":{"l":"All green, still wrong","c":["if len(order) > 5","no rule violated","wrong for exactly 5"],"hl":[2]}},
      f: [["lint","mem","bad","no rule violated"]], note: "assert total(five_drinks) == 1260", m: ["if len(order) > 5","no rule violated","wrong for exactly 5"] },
    { tag: "CONCEPT", n: "Repair by machine", h: "Which corrections may the tool make itself?", 
      p: ["Many finds have an obvious repair. `ruff check --fix` removes unused imports, sorts the others and replaces old spellings, for example `List[str]` by `list[str]`. Which modern forms are allowed depends on `target-version` or on `requires-python` in `pyproject.toml`: for a project that still supports 3.9 Ruff does not suggest syntax of 3.12. So the entry should be right.",
          "Ruff separates safe and unsafe repairs. A safe one keeps the meaning. An unsafe one could change the behaviour in rare cases or delete a comment, and it is made only with `--unsafe-fixes`. Look at such changes in the diff before you accept them. An unused import, by the way, is not always useless: in an `__init__.py` it can be the public name of the package. Then write it into `__all__`, and the rule is satisfied."],
      c: ["key","Safe repairs automatically, unsafe ones only after a look at the diff."], on: ["lint"], o: {"mem":{"l":"Repair by machine","c":["List[str], unused os","ruff check --fix","list[str], os removed"],"hl":[2]}},
      f: [["lint","mem","good","ruff check --fix"]], note: "ruff check --fix .", m: ["List[str], unused os","ruff check --fix","list[str], os removed"] },
    { tag: "CONCEPT", n: "A justified exception", h: "How do you say no to a rule?", 
      p: ["Sometimes the tool is wrong or the exception is intended. The café’s start script imports a module only because the import registers the drinks. Then write behind the line `# noqa: F401` and the reason. The code is important. `# noqa` alone silences everything in this line, also the real mistake that someone adds next year. If a comment is no longer needed, Ruff reports that as well, with `RUF100`.",
          "If a rule does not fit the whole project, switch it off in `pyproject.toml`, for everybody and visibly. For tests other rules make sense than for the program: `assert` is normal there. For that there is `per-file-ignores`. A rule that is silenced in twenty places is probably not the right rule for you. The opposite counts too: whoever silences a warning should be able to say in one sentence why it is wrong here."],
      c: ["key","Exceptions with a code and a reason, never a bare `# noqa`."], on: ["lint"], o: {"mem":{"l":"A justified exception","c":["import with a side effect","# noqa: F401 and a reason","only this rule is silent"],"hl":[2]}},
      f: [["lint","mem","good","# noqa: F401 and a reason"]], note: "import drinks  # noqa: F401  registers the drinks", m: ["import with a side effect","# noqa: F401 and a reason","only this rule is silent"] },
    { tag: "CONCEPT", n: "The same for all", h: "Where do the checks run?", 
      p: ["A tool that everybody has to remember is forgotten. So there are three places. The editor shows finds while you type and formats when you save. A hook before the commit, usually with the tool pre-commit, checks the changed files in under a second. The pipeline runs `ruff check` and `ruff format --check` for every change and is the only place that nobody can go around. All three read the same settings.",
          "These stand in `pyproject.toml` under `[tool.ruff]`: the line length, the rules, the exceptions. Fix the version of Ruff in the project, because new versions bring new rules, and otherwise the pipeline turns red one morning without any change in the code. An update is then a small commit of its own. New people need only one command to get the same result as everybody else, and no page in the wiki explains commas."],
      c: ["key","Editor for comfort, hook for speed, pipeline as the rule."], on: ["gate"], o: {"mem":{"l":"The same for all","c":["a commit","hook, then pipeline","the same check for all"],"hl":[2]}},
      f: [["gate","mem","good","hook, then pipeline"]], note: "[tool.ruff] line-length = 88", m: ["a commit","hook, then pipeline","the same check for all"] },
    { tag: "TRADE-OFF", n: "An old project", h: "How do you begin with 4000 warnings?", 
      p: ["The café’s old cash desk program has 300 files. The first run reports 4000 finds. Repairing everything in one week would be risky and would block all other work. Begin with the format, in one single commit that contains nothing else. Its number goes into the file `.git-blame-ignore-revs`, so that `git blame` later still shows the person who wrote the line and not the big formatting.",
          "Then switch on few rules, those that find real mistakes: unknown names, unused variables, changeable default values. Repair these. For the rest, `ruff check --add-noqa` marks the existing places, so new code must be clean at once and the old gets better when somebody touches it. Every few weeks another group of rules follows. After some months the project is tidy without a single day on which nothing else was possible."],
      c: ["key","First the format alone, then a few important rules, then step by step."], on: ["gate"], o: {"mem":{"l":"An old project","c":["4000 finds","format commit, few rules","new code clean from today"],"hl":[2]}},
      f: [["gate","mem","good","format commit, few rules"]], note: "git config blame.ignoreRevsFile .git-blame-ignore-revs", m: ["4000 finds","format commit, few rules","new code clean from today"] },
    { tag: "RECAP", n: "Who does what", h: "What is left for people?", 
      p: ["The café’s function is now called `add_drink`, has one sentence of description and None as its default value. The formatter has set the lines, the linter has found the shared list. The name and the sentence came from a person. In the review nobody mentioned a space, and there was time to notice that the discount for exactly five drinks was wrong.",
          "That is the whole idea. Everything that a machine decides reliably it should decide, always and in the same way. Then attention remains for the questions that no tool answers: is the name true, is the function too long, is the behaviour what the customer wants? In an interview say it like this: style is automated in our team, and our reviews are about design, correctness and tests."],
      c: ["key","Machines for form and known mistakes, people for names, design and purpose."], on: ["read"], o: {"mem":{"l":"Who does what","c":["f(l, x=[])","name, format, lint, review","add_drink, tested"],"hl":[2]}},
      f: [["read","mem","good","name, format, lint, review"]], note: "ruff format . && ruff check .", m: ["f(l, x=[])","name, format, lint, review","add_drink, tested"],
      table: [["Question","Who answers"],["Where do the spaces go?","formatter"],["Unused import, shared default?","linter"],["Can this be None?","type checker"],["Right for exactly five?","test"],["Is the name true?","you, in the review"]] },
  ],
  code: { title: 'PYTHON', name: "tiny_linter.py", src: `import ast

SOURCE = '''
import os
import json

def f(l, x=[]):
    try:
        x.append(json.loads(l))
    except:
        pass
    if len(x) is 5:
        print(f"full")
    return x
'''

def check(source):
    """Returns (line, message) for a few well-known patterns. Nothing is run."""
    tree = ast.parse(source)
    finds = []
    used = {n.id for n in ast.walk(tree) if isinstance(n, ast.Name)}
    for n in ast.walk(tree):
        if isinstance(n, ast.Import):
            finds += [(n.lineno, f"unused import: {a.name}") for a in n.names if a.name not in used]
        elif isinstance(n, ast.FunctionDef):
            if any(isinstance(d, (ast.List, ast.Dict, ast.Set)) for d in n.args.defaults):
                finds.append((n.lineno, "default value is shared by all calls"))
            if ast.get_docstring(n) is None:
                finds.append((n.lineno, f"no docstring: {n.name}"))
        elif isinstance(n, ast.ExceptHandler) and n.type is None:
            finds.append((n.lineno, "bare except"))
        elif isinstance(n, ast.Compare) and isinstance(n.ops[0], ast.Is):
            if isinstance(n.comparators[0], ast.Constant) and n.comparators[0].value is not None:
                finds.append((n.lineno, "is with a number or text, use =="))
        elif isinstance(n, ast.JoinedStr) and not any(isinstance(v, ast.FormattedValue) for v in n.values):
            finds.append((n.lineno, "f-string without a placeholder"))
    return sorted(finds)

for line, message in check(SOURCE):
    print(f"order.py:{line}: {message}")`, out: `order.py:2: unused import: os
order.py:5: default value is shared by all calls
order.py:5: no docstring: f
order.py:8: bare except
order.py:10: is with a number or text, use ==
order.py:11: f-string without a placeholder
` },
  codes: [{ title: 'PYTHON', name: "same_meaning.py", src: `import ast
import inspect

before = "def add(drink,order=None) :\\n  if order is None : order=[]\\n  order.append( drink );return order"
after = '''
def add(drink, order=None):
    if order is None:
        order = []
    order.append(drink)
    return order
'''
print("same tree:", ast.dump(ast.parse(before)) == ast.dump(ast.parse(after)))

def f(l, x=[]):                      # the version with the hidden mistake
    x.append(l)
    return x

print("table 1:", f("tea"))
print("table 2:", f("cocoa"), "<- the tea of table 1")
print("kept in the function:", f.__defaults__)

def add_drink(drink, order=None):
    """Add a drink. Creates a new order if none is given.

    The given list is changed and returned.
    """
    if order is None:
        order = []
    order.append(drink)
    return order

print("table 1:", add_drink("tea"))
print("table 2:", add_drink("cocoa"))
print(inspect.getdoc(add_drink).splitlines()[0])
print(inspect.signature(add_drink))`, out: `same tree: True
table 1: ['tea']
table 2: ['tea', 'cocoa'] <- the tea of table 1
kept in the function: (['tea', 'cocoa'],)
table 1: ['tea']
table 2: ['cocoa']
Add a drink. Creates a new order if none is given.
(drink, order=None)
` }],
  quiz: [["What does a formatter never change?",["Line breaks","The meaning of the program","The kind of quotes"],1,"The syntax tree is the same before and after. Only the look is unified."],["The discount should start at five drinks, the code says `> 5`. Who finds this?",["The linter","The formatter","A test with exactly five drinks"],2,"No known pattern is violated. Only a test knows the intention."],["What is better than a bare `# noqa`?",["`# noqa: F401` with a reason","Deleting the rule from the documentation","A comment at the top of the file"],0,"With a code only this one rule is silent, and the next mistake in the line is still reported."]],
  cheat: ["PEP 8: 4 spaces, imports in three groups, snake_case, CapWords, CONSTANTS.","Names: say what it is, plural for lists, units included. No tool can do that.","Docstring: one sentence for the caller. Comment: why something surprising is done.","ruff format: look only, same syntax tree. --check for the pipeline.","ruff check: known patterns without running. --fix repairs the safe ones.","F401 unused import, B006 changeable default, I001 import order.","Exception: # noqa: CODE plus a reason. Never bare.","Old project: format commit first, a few rules, then step by step."],
}),
/* == end style-ruff == */
};
