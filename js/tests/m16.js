export default {
/* == python-history-releases == */
'python-history-releases': [
  ["m", "A server runs Python 3.12 in December 2026. What can you still expect for this version?", ["Bugfix releases with installers every two months","Security fixes until October 2028, as source code","Nothing more, since 3.12 has already ended","New functions, as long as the 3 does not change"], 1, "3.12 appeared in October 2023. Its full support is over, but the five years of security fixes run until October 2028."],
  ["m", "Which upgrade should normally be installed within days, without a project of its own?", ["From 3.13.5 to 3.14.0","From 3.14.2 to 3.15.0","From 3.14.1 to 3.14.2","From 2.7.18 to 3.14.2"], 2, "Only the last number changes, so it contains corrections only. The others bring new features and removals."],
  ["m", "A compiled package offers the file `…-cp313-cp313-win_amd64.whl`. What does this mean for Python 3.14?", ["This file does not fit; a cp314 wheel is needed","It fits, as 3.14 can read all older wheels","It fits, but the package runs more slowly","It is converted automatically by the installer"], 0, "The binary interface belongs to one feature version, unless the package uses the stable ABI (`abi3`)."],
  ["m", "Your library is tested against 3.15 beta 1. What can still change before the final version?", ["New syntax can be added at any time","The name and the number of the version","Modules can be renamed for better style","Mistakes are corrected, but no features are added"], 3, "Beta 1 is the feature freeze. So this is the right moment to test and to report problems."],
  ["m", "Why does the rule for removals ask for a warning in at least two feature versions?", ["Because each version needs two maintainers","So that users have time to see it and to react","Because the documentation is printed every two years","So that both warnings can use different texts"], 1, "With one version a year this gives at least two years. Five years are even preferred."],
  ["m", "A deprecated function is called inside an imported module. The user sees nothing. Why?", ["Deprecation warnings go to a log file by default","The warning only appears when Python is closed","DeprecationWarning is shown by default only for `__main__`","Imported modules cannot trigger any warnings"], 2, "End users should not be bothered with it. Developers turn it on with `-W default` or in the test run."],
  ["m", "What is the practical difference between a hard and a soft deprecation?", ["Only the hard one warns at run time and plans removal","Only the soft one is mentioned in the documentation","The hard one concerns syntax, the soft one functions","The soft one is removed after one version, the hard after two"], 0, "Soft deprecation is advice for new code. The function stays documented and tested, without an end date."],
  ["m", "Your code uses `re.match` in 300 places. Python 3.15 deprecates it softly. What is reasonable?", ["Replace all places before the upgrade to 3.15","Stay on 3.14 until the decision is taken back","Write an own function called `match` for it","Leave the old places and use the new name for new code"], 3, "There is no plan to remove it. A big replacement brings risk without any gain."],
  ["m", "Where do you find out why an obvious alternative syntax was refused?", ["In the changelog of the last bugfix release","In the section “Rejected Ideas” of the PEP","In the tutorial on docs.python.org","In the list of open issues of the project"], 1, "A PEP keeps the reasons together with the rejected proposals. The documentation describes only the result."],
  ["m", "A PEP from 2014 and docs.python.org disagree about a detail. What do you believe for today’s behaviour?", ["The PEP, because it was formally accepted","Neither; only the source code of Python counts","The documentation, because it follows later changes","The older of the two texts, as it came first"], 2, "A finished PEP is mostly a historical document. The documentation belongs to each version."],
  ["m", "Who finally accepts or rejects a PEP with new syntax today?", ["The Steering Council or a delegate it names","The Python Software Foundation’s sponsors","All users in a public vote on GitHub","Guido van Rossum, as the author of Python"], 0, "Guido gave up this role in 2018. The foundation handles money, name and infrastructure."],
  ["m", "A start script compares `platform.python_version() < \"3.9\"`. For which version is the result wrong?", ["3.8.20","3.7.0","2.7.18","3.12.1"], 3, "As text, `\"3.12.1\"` is smaller than `\"3.9\"`, since 1 comes before 9. Compare tuples of numbers."],
  ["m", "What does `requires-python = \">=3.11\"` do that a check in the code cannot do?", ["It installs Python 3.11 on the user’s computer","The installer refuses before anything is installed","It makes the code compatible with version 3.11","It hides warnings of versions older than 3.11"], 1, "With a check in the code the package is already installed, and new syntax would fail before the check runs."],
  ["m", "Why should a library not write `requires-python = \">=3.11,<3.15\"` just to be careful?", ["The comma is not allowed in this field","An upper limit makes the wheel file larger","On 3.15 installers fall back to an old release without the limit","On 3.14 the package would be refused as well"], 2, "The resolver looks for any release that allows 3.15 and may find a very old one. Better: test the beta and publish in time."],
  ["m", "A company skipped five feature versions. Why is one jump harder than five small steps?", ["All removals and changed defaults appear at the same time","Python can only be updated by one version at a time","The five versions have to be paid for afterwards","Old source files must be converted to a new format"], 0, "The jump is possible, but if something breaks, there are many possible causes at once."],
  ["m", "Which Python does a new application that starts in December 2026 best take, if all libraries support it?", ["3.11, because the server already has it","3.16 alpha, because it lives the longest","2.7, because it no longer changes at all","3.14, with one year of bugfixes behind it"], 3, "It is settled and lives until 2030. 3.11 ends in October 2027, and an alpha is only for testing."],
  ["m", "A library wants to support “all living versions”. How many is that at most times?", ["Two","Five","Ten","One"], 1, "One version a year, each supported for five years. The tests run at least on the oldest and the newest."],
  ["m", "What does a file with `print \"total\"` tell you?", ["It was written for a very new Python version","It needs `from __future__ import print_function`","It is Python 2 code and does not compile on Python 3","It is correct, but only inside of functions"], 2, "In Python 3 `print` is a function. The line is a SyntaxError, so no part of the file runs."],
  ["m", "Why is there no plan for a Python 4 with incompatible changes like in 3.0?", ["The step from 2 to 3 took the community over ten years","The number 4 is reserved for another language","Version numbers above 3 break old installers","New features are no longer added to Python"], 0, "3.0 appeared in 2008, and 2.7 was supported until 2020. Since then changes come in small steps with warnings."],
  ["m", "Where can a team read quickly what may break with the next version?", ["In the source code of the interpreter","In the list of all accepted PEPs","In the release schedule of the version","In “What’s New”, under “Removed” and “Porting”"], 3, "Each version has this page. It lists removals, changed behaviour and hints for the change."],
  ["o", `print("3.10" < "3.9", (3, 10) < (3, 9))`, ["False False","True False","True True","False True"], 1, "Text is compared character by character, a tuple number by number."],
  ["o", `versions = ["3.8", "3.14", "3.9"]
print(max(versions), max(versions, key=lambda v: int(v.split(".")[1])))`, ["3.14 3.14","3.14 3.9","3.9 3.14","3.9 3.9"], 2, "As text 3.9 is the largest. With the second part as a number it is 3.14."],
  ["o", `v = (3, 14, 2, "final", 0)
print(v >= (3, 14), v[:2] == (3, 14), v == (3, 14))`, ["True True False","True True True","False True False","True False False"], 0, "A longer tuple with the same beginning is greater, so `>=` works. `==` needs the same length."],
  ["o", `import warnings
with warnings.catch_warnings(record=True) as w:
    warnings.simplefilter("ignore", DeprecationWarning)
    warnings.warn("old", DeprecationWarning)
    warnings.warn("careful", UserWarning)
print([str(x.message) for x in w])`, ["['old', 'careful']","['old']","[]","['careful']"], 3, "The filter drops only the DeprecationWarning. The UserWarning is recorded."],
  ["o", `import warnings
with warnings.catch_warnings():
    warnings.simplefilter("error")
    try:
        warnings.warn("gone soon", DeprecationWarning)
        print("next")
    except DeprecationWarning as e:
        print("error:", e)`, ["next","error: gone soon","error: DeprecationWarning","gone soon"], 1, "With the filter “error” the warning is raised as an exception, so `next` is never printed."],
  ["o", `import warnings
with warnings.catch_warnings(record=True) as w:
    warnings.simplefilter("default")
    for i in range(3):
        warnings.warn("old", DeprecationWarning)
print(len(w))`, ["3","0","1","2"], 2, "“default” shows the same warning only once per line of code. “always” would give three."],
  ["o", `code = 'print "total"'
try:
    compile(code, "old.py", "exec")
except SyntaxError as e:
    print(type(e).__name__)
else:
    print("fine")`, ["SyntaxError","fine","NameError","TypeError"], 0, "The Python 2 form of print is not valid syntax any more. The error comes at compile time, before anything runs."],
  ["o", `print(7 / 2, 7 // 2, type(b"a") is str)`, ["3 3 True","3.5 3.5 False","3.5 3 True","3.5 3 False"], 3, "In Python 2 `7 / 2` was 3, and bytes and str were the same type. Both changed in 3.0."],
  ["o", `from datetime import date
first = date(2024, 10, 7)
end = first.replace(year=first.year + 5)
print(end > date(2029, 10, 6), (end - first).days // 365)`, ["False 5","True 5","True 4","False 4"], 1, "End is 7 October 2029. The five years have 1826 days because of a leap day, so 5 whole years."],
  ["o", `def parse(v):
    return tuple(int(p) for p in v.split("."))
print(parse("3.9") == parse("3.9.0"), parse("3.9") < parse("3.9.0"))`, ["True False","False False","False True","True True"], 2, "(3, 9) is shorter than (3, 9, 0) and therefore smaller. The `packaging` library treats both as equal."],
  ["o", `import re, sys
print(bool(re.match(r"\\d+\\.\\d+", sys.version)), sys.version_info.major)`, ["True 3","True 3.14","False 3","False None"], 0, "`sys.version` is a text that begins with the number. `version_info` has named fields such as `major`."],
  ["o", `try:
    import distutils_old_module
except ImportError as e:
    print(type(e).__name__, isinstance(e, ImportError))`, ["ImportError True","SyntaxError False","ModuleNotFoundError False","ModuleNotFoundError True"], 3, "If a module does not exist, the more exact subclass ModuleNotFoundError is raised. This is what a removed module looks like."],
  ["t", "Explain Python’s release model to a manager who asks why upgrades are needed at all.", "A new version appears every October and is looked after for five years. After that, security holes are no longer closed, even if everybody knows them. So the question is not whether we upgrade but whether we do it calmly or under pressure. One small step a year costs a few days with good tests. After five skipped years it is a project of its own, because libraries have moved on too."],
  ["t", "What do you check first when a program fails after an upgrade to a new feature version?", "I read the last line of the error. ModuleNotFoundError for a standard module points to a removal, which “What’s New” lists together with the replacement. An ImportError in a compiled package means that its wheel does not fit the version. If the behaviour changed without an error, I read the porting section and compare the test runs of both versions. Then I update the libraries before changing our own code."],
  ["t", "How do you deal with a library that does not support the newest Python yet?", "First I look whether a beta or a build for the new version exists, and whether the issue tracker names a date. An application simply waits on the version before, which still has years of support. If the project seems dead, that is the real finding: I look for a replacement or a maintained fork. Ignoring `requires-python` by force usually only moves the error to run time."],
  ["t", "How would you mark a function of your own library as deprecated?", "I raise a DeprecationWarning with a text that names the replacement and the version of the removal, with `stacklevel=2`, so that the line of the caller is shown. Since Python 3.13 there is the decorator `warnings.deprecated`, which type checkers understand as well. The documentation and the changelog say the same. I remove it only after the announced time, in a version whose number signals the break."],
  ["t", "What is the difference between the language decision and the work of the Python Software Foundation?", "The Steering Council, five people elected by the core developers, decides about the language and accepts PEPs. The foundation is an organisation that holds the rights to the name, runs PyPI and the servers, organises PyCon US and pays some developers. A sponsor of the foundation therefore cannot buy a language feature. The two sides work together, but the decisions are separate."],
  ["t", "Why do some teams run their tests with warnings as errors, and what is the drawback?", "A deprecation then stops the build on the day it appears and not on the day of the removal, two years later. The drawback: a new version of a foreign library can break the build with a warning that I cannot repair myself. So I make DeprecationWarning an error in general and add narrow exceptions for single modules, each with a comment and a date."],
  ["t", "When do you take a version x.y.0 in production right after its release?", "Rarely. My own tests can be green, but the first months show mistakes that nobody has seen in the beta, and some libraries have no wheels yet. I run the new version in the test pipeline from the beta on and change over after one or two bugfix releases. An exception is a small internal tool with few dependencies. There the new version gives us experience at a low risk."],
  ["t", "A developer says: “PEP 8 is accepted, so every program must follow it.” What do you answer?", "PEP 8 describes the style for the standard library of Python itself. It says that a project’s own rules come first and that consistency within a file matters more than the guide. Many teams follow it because it saves discussions, usually with a formatter that does the work. A PEP is binding only for what it is about. The interpreter does not care about line length."],
  ["t", "How do you find out which Python features you may use in a library?", "The oldest supported version decides, so I look at `requires-python`. Ruff and type checkers have a target version and report newer syntax or functions. The documentation notes “Added in version …” for each function. Above all the tests run on the oldest version. For syntax there is no way around it: a file with a match statement does not even compile on 3.9, so a check at run time comes too late."],
  ["t", "Linux distributions still ship a Python that has reached its end. Is it safe to use?", "Distributions with long support copy security fixes back into their package themselves, so the interpreter can be safe as long as the distribution is supported. The promise covers only their packages, however, not what I install from PyPI; there new versions no longer support the old Python. So I leave the system Python to the system and install a living version for my application, for example in a container or with uv."],
  ["c", "Compare versions", "Write `at_least(version, minimum)` for texts such as `\"3.10.4\"`. Missing parts count as 0, so `\"3.9\"` and `\"3.9.0\"` are equal.", `def at_least(version, minimum):
    return version >= minimum`, `assert at_least("3.10.4", "3.9") is True, "ten is more than nine"
assert at_least("3.9", "3.10") is False
assert at_least("3.9", "3.9.0") is True, "missing parts count as 0"
assert at_least("3.9.0", "3.9") is True
assert at_least("4", "3.15.2") is True
assert at_least("3.14.1", "3.14.10") is False`, `def at_least(version, minimum):
    a = [int(part) for part in version.split(".")]
    b = [int(part) for part in minimum.split(".")]
    size = max(len(a), len(b))
    a += [0] * (size - len(a))
    b += [0] * (size - len(b))
    return a >= b`],
  ["c", "State of support", "Write `state(released, today, full=24)` with two dates. Return `\"future\"` before the release, then `\"all fixes\"` for `full` months, then `\"security\"` up to 60 months, then `\"ended\"`. Count only years and months, but the release day itself decides about “future”.", `from datetime import date

def state(released, today, full=24):
    years = today.year - released.year
    return "all fixes" if years < 2 else "security"`, `from datetime import date
start = date(2024, 10, 7)
assert state(start, date(2024, 10, 6)) == "future"
assert state(start, date(2024, 10, 7)) == "all fixes"
assert state(start, date(2026, 9, 30)) == "all fixes"
assert state(start, date(2026, 10, 1)) == "security", "24 months are over"
assert state(start, date(2029, 9, 30)) == "security"
assert state(start, date(2029, 10, 1)) == "ended"
assert state(start, date(2026, 4, 1), full=18) == "security", "older versions: 18 months"`, `from datetime import date

def state(released, today, full=24):
    if today < released:
        return "future"
    months = (today.year - released.year) * 12 + today.month - released.month
    if months < full:
        return "all fixes"
    return "security" if months < 60 else "ended"`],
  ["c", "Announce a removal", "Write a decorator `deprecated(new)`. Each call of the decorated function gives a DeprecationWarning with the text `old is deprecated, use new` (with the real names) and returns the normal result. The warning points to the caller, and name and docstring stay.", `import functools
import warnings

def deprecated(new):
    def wrap(func):
        return func
    return wrap`, `import warnings
@deprecated("total")
def summe(a, b=0):
    "adds"
    return a + b
with warnings.catch_warnings(record=True) as seen:
    warnings.simplefilter("always")
    assert summe(1, b=2) == 3
    assert summe(5) == 5
assert len(seen) == 2, "one warning per call"
assert seen[0].category is DeprecationWarning
assert str(seen[0].message) == "summe is deprecated, use total"
assert summe.__name__ == "summe" and summe.__doc__ == "adds"
assert seen[0].lineno != seen[1].lineno, "stacklevel=2 shows the line of the caller"`, `import functools
import warnings

def deprecated(new):
    def wrap(func):
        @functools.wraps(func)
        def inner(*args, **kwargs):
            warnings.warn(f"{func.__name__} is deprecated, use {new}",
                          DeprecationWarning, stacklevel=2)
            return func(*args, **kwargs)
        return inner
    return wrap`],
],
/* == end python-history-releases == */
/* == python-implementations == */
'python-implementations': [
  ["m", "A book says: “Python closes a file when the last variable disappears.” What is wrong with this?", ["It describes CPython; the language does not promise it","It is true only for files opened in binary mode","It was true for Python 2 and was removed in 3.0","The file is closed only at the end of the program"], 0, "CPython counts references and deletes at once. Other implementations clean up later, so use `with`."],
  ["m", "An experiment on your computer shows that two equal texts are the same object. What may you conclude?", ["`is` may be used to compare texts","Texts are always stored only once","Nothing for your code; it is a habit of this program","The two texts were created in the same line"], 2, "An experiment shows what one version does today. Only the reference makes promises."],
  ["m", "Which statement about dictionary order is right?", ["It is sorted by the hash of the keys","It is a detail of CPython until today","It is random, so that nobody relies on it","It is promised by the language since Python 3.7"], 3, "In 3.6 it was a side effect of CPython’s new layout. Since 3.7 every implementation must keep it."],
  ["m", "A script runs for 0.4 seconds and is started every minute. What does PyPy change?", ["It becomes about three times faster","Hardly anything, or it even becomes slower","It is faster from the second start on","It needs only half of the memory"], 1, "The JIT needs time to find and compile the hot loops, and it starts from zero with every process."],
  ["m", "A program spends 95 % of its time in NumPy functions. What is the effect of a JIT for Python code?", ["Very small, since the time is not spent in Python","Very large, since NumPy is written in Python","NumPy is compiled again and becomes faster","The program can no longer use NumPy at all"], 0, "The JIT works on Python loops. On PyPy the many crossings into C can even cost extra time."],
  ["m", "Why do many C extensions work badly on PyPy?", ["PyPy refuses programs that contain C code","They need the Windows version of the compiler","They reach into CPython’s object structure","Their licence allows only the use with CPython"], 2, "Reference counts and structures have to be imitated for them. `cffi` avoids this dependence."],
  ["m", "A customer’s Java program is to call a Python function in the same process. What fits?", ["MicroPython","Pyodide","PyPy","GraalPy"], 3, "It runs on the Java machine and can exchange objects with Java. The others are not built for this."],
  ["m", "Why is Jython hardly used for new projects?", ["It cannot call classes written in Java","It stayed at Python 2.7","It runs only on microcontrollers","It was renamed and is now called CPython"], 1, "The language moves on every year. An implementation that does not follow loses libraries and security fixes."],
  ["m", "What is Pyodide?", ["CPython, compiled to WebAssembly","A translator from Python to JavaScript","A server that runs the code of web pages","A new implementation written in TypeScript"], 0, "It is the usual interpreter in another place. So details such as reference counts are the same."],
  ["m", "Code with `subprocess.run` works on the desktop but not in Pyodide. Why?", ["The module was removed from Python 3.14","The command has to be installed with pip first","A browser page cannot start other programs","`subprocess` is a detail of CPython"], 2, "The limit comes from the surroundings, not from the interpreter. The normal build has no threads either."],
  ["m", "A calculation is developed on a PC and runs on a MicroPython board. The results differ in the sixth digit. What is the likely cause?", ["MicroPython rounds every result to integers","The order of the operations is reversed","The board uses the decimal system for numbers","Floats there often have only 32 bits"], 3, "32 bits give about seven digits. Tests should compare with a tolerance."],
  ["m", "Which of these may you rely on in every implementation?", ["`list.sort` keeps the order of equal elements","`id(x)` returns the address in memory","`del x` calls `__del__` immediately","Small whole numbers exist only once"], 0, "The stable sort is promised in the documentation. The other three describe CPython."],
  ["m", "`a is b` for two separately computed 1000s gives False in 3.14 and True in 3.15. What does this show?", ["A mistake in 3.15 that will be corrected","The code asks for something the language leaves open","Whole numbers have been changed to a new type","`is` and `==` are the same since Python 3.15"], 1, "CPython now shares more small numbers. For values only `==` is right."],
  ["m", "Which comparison with `is` is correct everywhere?", ["`name is \"admin\"`","`count is 0`","`result is None`","`items is []`"], 2, "There is only one None by definition. Numbers and texts may or may not be shared, and `[]` is always a new list."],
  ["m", "A service has 200 ms response time, 180 of them wait for the database. What is the best first step?", ["Change from CPython to PyPy","Write the Python part in Rust","Start the service with `-O`","Look at the queries and the indexes"], 3, "Even an interpreter without any cost could save only 20 ms."],
  ["m", "Before a move to PyPy, which check comes first?", ["Whether all dependencies run on it","Whether the code follows PEP 8","Whether the server has a graphics card","Whether all functions have type hints"], 0, "One missing package stops the move, no matter how fast the loops are."],
  ["m", "How should you compare the speed of CPython and PyPy for a server?", ["One request each, right after the start","By the size of the installed program","Under real load, after both have warmed up","With a loop that only counts to a million"], 2, "The JIT needs repetitions. An artificial loop shows the best case and not your service."],
  ["m", "What does “reference implementation” mean for CPython?", ["It is the only one that may use the name Python","It is the model: new features appear here first","It is slower on purpose, to be easier to read","It implements only what the reference describes"], 1, "In cases of doubt others follow its behaviour. Still, not everything it does is a rule."],
  ["m", "Two threads append to the same list without a lock, and it works. What is this based on?", ["On a promise in the language reference","On the operating system’s protection of memory","On the fact that lists cannot be changed twice","On how CPython protects its own objects"], 3, "The documentation describes this as CPython behaviour. If threads share data, a lock or a queue says what is meant."],
  ["m", "Which tool shows the instructions that CPython really executes?", ["`sys.implementation`","`dis`","`inspect.getsource`","`platform`"], 1, "`dis` shows the bytecode. It changes from version to version and is a detail of CPython."],
  ["o", `import sys, platform
print(sys.implementation.name == platform.python_implementation())`, ["True","cpython","False","CPython"], 2, "One says `cpython`, the other `CPython`. Compare with the right spelling or in lower case."],
  ["o", `class R:
    def __del__(self):
        print("gone", end=" ")
r = R()
s = r
del r
print("next", end=" ")
del s
print("end")`, ["gone next end","next gone end","next end gone","gone next gone end"], 1, "`del r` removes only one name. The object goes when `s` disappears as well. This moment is a CPython habit."],
  ["o", `class R:
    def __del__(self):
        print("gone", end=" ")
def f():
    r = R()
    print("in f", end=" ")
f()
print("after")`, ["in f gone after","in f after gone","gone in f after","in f after"], 0, "When the function ends, its local names disappear. On CPython the object is deleted at once."],
  ["o", `import gc
class N:
    def __del__(self):
        print("gone", end=" ")
gc.disable()
a, b = N(), N()
a.o, b.o = b, a
del a, b
print("wait", end=" ")
gc.collect()
gc.enable()
print("end")`, ["gone gone wait end","wait end gone gone","wait gone end","wait gone gone end"], 3, "The two refer to each other, so their counters never reach zero. Only the collector finds them."],
  ["o", `a = int("99999")
b = int("99999")
c = a
print(a == b, a is b, a is c)`, ["True True True","True False True","False False True","True False False"], 1, "`c` is another name for the same object. `a` and `b` are equal but were created separately, at least on CPython."],
  ["o", `d = {"b": 1, "a": 2}
d["b"] = 3
d["c"] = 4
del d["a"]
d["a"] = 5
print(list(d))`, ["['b', 'c', 'a']","['a', 'b', 'c']","['b', 'a', 'c']","['c', 'b', 'a']"], 0, "A new value keeps the old place. Deleting and inserting again puts the key at the end. This is promised."],
  ["o", `def f(n, log):
    log.append(n)
    return n
log = []
f(1, log) + f(2, log) * f(3, log)
print(log)`, ["[2, 3, 1]","[3, 2, 1]","[1, 2, 3]","[2, 1, 3]"], 2, "The operands are evaluated from left to right, on every implementation. Only the calculation follows the precedence."],
  ["o", `rows = [("b", 1), ("a", 2), ("b", 0), ("a", 1)]
rows.sort(key=lambda r: r[0])
print(rows)`, ["[('a', 1), ('a', 2), ('b', 0), ('b', 1)]","[('a', 1), ('a', 2), ('b', 1), ('b', 0)]","[('b', 1), ('b', 0), ('a', 2), ('a', 1)]","[('a', 2), ('a', 1), ('b', 1), ('b', 0)]"], 3, "The sort is stable: rows with the same letter keep their old order. Every implementation must do this."],
  ["o", `import sys
x = []
before = sys.getrefcount(x)
y = [x, x]
print(sys.getrefcount(x) - before)`, ["1","2","3","0"], 1, "The new list refers to x twice. The absolute number would be a detail that changes between versions."],
  ["o", `class F:
    def __enter__(self):
        return self
    def __exit__(self, *e):
        print("closed", end=" ")
def read():
    with F():
        return "data"
print(read())`, ["closed data","data closed","data","closed None"], 0, "`__exit__` runs before the function returns to its caller. That is a promise and does not depend on the garbage collector."],
  ["o", `class Box:
    pass
def make():
    b = Box()
    return b
x = make()
y = make()
print(x is y, type(x) is type(y))`, ["True True","False False","False True","True False"], 2, "Two objects that live at the same time are never the same. Their class exists only once."],
  ["o", `def same(a, b):
    return a is b
print(same(None, None), same((), [] or ()), same([], []))`, ["True True True","True False False","False True False","True True False"], 3, "None exists once. CPython also shares the empty tuple, which is again only a habit. Two lists are always two."],
  ["t", "What is the difference between Python and CPython, and why should a developer care?", "Python is the language, described in the reference. CPython is the program written in C that most people use to run it. If I confuse the two, I rely on habits such as closing files on the last reference or shared small numbers. Such code breaks on PyPy or with the next CPython, as in 3.15, where more numbers are shared. So I look for the promise in the documentation."],
  ["t", "How does a JIT compiler make Python faster, in simple words?", "It watches the running program. When a loop runs often, it creates machine code for exactly the types that appeared, for example two floats, and skips the many decisions of the interpreter. Checks at the borders send execution back if another type comes. So it needs a warm-up, and it helps most where the types stay the same. For short scripts or for time spent in C libraries the gain is small."],
  ["t", "How do you find places in your own code that depend on CPython?", "I let the tests run on a second implementation such as PyPy, and I turn on ResourceWarning, which reports files that were never closed. Ruff finds `is` with literals. In reviews I look for `__del__`, `sys.getrefcount`, `id()` as a key and shared data without a lock. Typical findings are missing `with` blocks. They are worth repairing even if the program never leaves CPython."],
  ["t", "When would you recommend PyPy for production?", "For long-running processes that spend their time in pure Python: simulations, parsers, rule engines. The dependencies must be available there, and the tests must pass. I measure under real load after the warm-up, including the memory. For web services that mostly wait for a database, or programs around NumPy, I would stay with CPython. Somebody also has to look after a second interpreter in operation."],
  ["t", "Why does it matter for the free-threaded build whether code relied on implementation details?", "With the GIL only one thread executed bytecode at a time, and some unsafe code worked by chance. Without the GIL threads really run at the same time, so the gaps become visible. Built-in lists and dictionaries still protect themselves, but a sequence such as “check, then change” was never safe. Whoever has used locks and queues according to the documentation hardly has to change anything."],
  ["t", "What are the advantages and limits of running Python in the browser with Pyodide?", "Nothing has to be installed, the code runs on the visitor’s computer, and no server has to execute foreign code. That is ideal for courses, demos and small tools with NumPy. The first load takes some megabytes and seconds. There are no processes and normally no threads, network access follows the browser’s rules, and calculations are slower. Secrets must never be in such code, since every visitor can read it."],
  ["t", "How would you structure code that must run on a server and on a MicroPython device?", "I separate the core from the surroundings. The core takes numbers and returns numbers, uses simple syntax and hardly any modules, and is tested on the PC. A thin layer for each place reads the sensor or the file. I also look at the list of differences, for example smaller floats and missing exception classes. The tests of the core run on the PC build of MicroPython in the pipeline as well."],
  ["t", "A blog shows that `a += \"x\"` in a loop is fast. May you rely on this?", "No. CPython has a trick for this case: if nobody else refers to the text, it can grow in place. As soon as there is a second reference, or on another implementation, every step copies the whole text, and the time grows with the square of the length. Collecting the parts in a list and calling `\"\".join(parts)` is fast everywhere and also says better what is meant."],
  ["t", "How do you decide between PyPy, Cython, Rust and NumPy for one slow function?", "First I check with a profile that this function is the problem, and try a better algorithm. If it calculates with many equal numbers, NumPy is the smallest change. If the logic is irregular, Cython or Rust can move just this function into compiled code, at the price of a build step. PyPy changes the whole program and is interesting if many places are slow. I choose the smallest step that reaches the target."],
  ["t", "Why do new language features usually appear in CPython first, and what follows for other implementations?", "The PEP process normally asks for a working implementation, and it is written for CPython, where the core developers work. Others then have to build the same behaviour, often with far fewer people. So they are usually some versions behind. If I need one of them, I look at the supported version and write my code for that one. A library that uses the newest syntax excludes these users."],
  ["c", "A mean for every Python", "Write `mean(values)` without imports. It leaves out None, accepts every iterable including generators, and returns None if nothing is left. 0 is a real value.", `def mean(values):
    return sum(values) / len(values)`, `assert mean([20, None, 22]) == 21
assert mean(x for x in (1, 2, 6)) == 3, "a generator has no len"
assert mean([]) is None
assert mean([None]) is None
assert mean([0, 0]) == 0, "0 is a real value"
assert mean(iter([0, None, 4])) == 2`, `def mean(values):
    total = count = 0
    for value in values:
        if value is not None:
            total += value
            count += 1
    return total / count if count else None`],
  ["c", "Close without luck", "Write a class `Channel(log)` for use with `with`. `send(text)` adds the text to the list `log`. Leaving the block adds `\"closed\"` exactly once, also after an error, which must not be swallowed. `send` after closing raises `ValueError`.", `class Channel:
    def __init__(self, log):
        self.log = log

    def send(self, text):
        self.log.append(text)

    def __del__(self):
        self.log.append("closed")`, `log = []
with Channel(log) as c:
    c.send("a")
assert log == ["a", "closed"], log
try:
    c.send("b")
except ValueError:
    pass
else:
    raise AssertionError("send after closing")
log2 = []
try:
    with Channel(log2) as d:
        d.send("x")
        raise KeyError("y")
except KeyError:
    log2.append("seen")
assert log2 == ["x", "closed", "seen"], "the error must come through"
del c, d
assert log == ["a", "closed"], "closed only once"`, `class Channel:
    def __init__(self, log):
        self.log = log
        self.open = True

    def __enter__(self):
        return self

    def __exit__(self, *error):
        self.open = False
        self.log.append("closed")

    def send(self, text):
        if not self.open:
            raise ValueError("channel is closed")
        self.log.append(text)`],
  ["c", "Find the first difference", "Write `first_difference(a, b)`: the index of the first place where two lists differ in value, or None. Lists of different length differ at the end of the shorter one. Compare values, not objects.", `def first_difference(a, b):
    for i in range(len(a)):
        if a[i] is not b[i]:
            return i
    return None`, `big = [int("99999"), int("5")]
same = [int("99999"), int("5")]
assert first_difference(big, same) is None, "equal values, other objects"
assert first_difference([1, 2, 3], [1, 9, 3]) == 1
assert first_difference([1, 2], [1, 2, 3]) == 2
assert first_difference([1, 2, 3], [1, 2]) == 2
assert first_difference([], []) is None
assert first_difference([1.0], [1]) is None, "1.0 == 1"`, `def first_difference(a, b):
    for i, (x, y) in enumerate(zip(a, b)):
        if x != y:
            return i
    return None if len(a) == len(b) else min(len(a), len(b))`],
],
/* == end python-implementations == */
/* == how-python-runs == */
'how-python-runs': [
  ["m", "A script prints a greeting in line 1 and has a missing bracket in line 90. What does the user see?", ["The greeting, then a SyntaxError","Only a SyntaxError","The greeting and no error at all","Only a NameError for line 90"], 1, "The whole file is translated before the first instruction runs, so line 1 never gets its turn."],
  ["m", "In which order does CPython work on a source file?", ["Tree, tokens, bytecode, loop","Bytecode, tokens, tree, loop","Tokens, tree, bytecode, loop","Tokens, bytecode, tree, loop"], 2, "Characters become words, words become a tree, the tree becomes instructions, and the loop carries them out."],
  ["m", "What does the tokenizer do with the indentation of a block?", ["It turns it into INDENT and DEDENT tokens","It removes it, because spaces never matter","It leaves it to the evaluation loop","It replaces it with curly braces in the text"], 0, "Spaces inside a line are dropped. At the beginning of a line they decide what belongs together."],
  ["m", "Which information is no longer in the abstract syntax tree?", ["The names of the variables","The order of the statements","The number in `price * 3`","The comments"], 3, "Comments are thrown away on the way to the tree. A tool that must keep them, such as a formatter, needs the tokens as well."],
  ["m", "Why is `3 + 5` in `price * (3 + 5)` calculated first?", ["The loop searches the bytecode for brackets","It lies deeper in the tree than the multiplication","Additions are always done before multiplications","The tokenizer replaces it with 8 in the text"], 1, "The brackets shape the tree and are then forgotten. What lies deeper is calculated earlier."],
  ["m", "A function reads `count` in its first line and assigns `count = 0` in its last. `count` also exists outside. What happens on a call?", ["The outer value is read, then a local one is made","The outer `count` is set to 0","UnboundLocalError in the first line","SyntaxError when the file is loaded"], 2, "The assignment makes the name local in the whole function, and at the first line it has no value yet."],
  ["m", "When is it decided whether a name in a function is local?", ["While translating the function","When the first line that uses it runs","At the first call, depending on the arguments","When the module is imported a second time"], 0, "The compiler looks for assignments in the function body. The values play no part in it."],
  ["m", "What does `dis.dis(f)` show?", ["The machine code of the processor","The source text of `f` without comments","The time that each line needed","The bytecode instructions of `f`"], 3, "They are instructions for Python’s own loop. Names and number of the instructions change between versions."],
  ["m", "The compiler stores 3600 for `60 * 60`. Why does it not calculate `price * 60` in the same way?", ["Multiplications with names are not allowed in constants","It does not know the value or type of `price`","It would take too long at the start","It does, but only for imported modules"], 1, "Only parts made of constants can be calculated in advance. A name can mean something else at each run."],
  ["m", "The loop has the values 60 and 5 on its pile and reads “add”. What is on the pile afterwards?", ["60, 5 and 65","60 and 65","Only 65","Nothing, since the result goes to a name"], 2, "An operator takes both values away and puts one result back. Storing under a name is a separate instruction."],
  ["m", "Why is `sum(prices)` faster than a `for` loop that adds the prices?", ["Its loop runs in C and needs no bytecode per element","It uses several processor cores at the same time","It reads only every second element of the list","It is calculated by the compiler in advance"], 0, "Most of the time in a Python loop goes into reading and carrying out instructions, not into the addition."],
  ["m", "A recursive function is called three times inside each other. How many frames and how many bytecodes of it exist?", ["One frame, three bytecodes","Three frames, three bytecodes","One frame, one bytecode","Three frames, one bytecode"], 3, "The bytecode belongs to the function. Each call gets its own frame with its own local names."],
  ["m", "After `python shop.py` there is `prices.cpython-314.pyc` but no `shop.cpython-314.pyc`. Why?", ["`shop.py` contains an error","`shop.py` is too small to be worth saving","Only imported modules are saved, not the started script","The file appears after the second start"], 2, "The script is translated anew at every start. That is why large programs keep only a few lines in it."],
  ["m", "What gets faster because of a .pyc file?", ["The calculations inside the module","The first import in each new process","Every call of a function in the module","The search for syntax errors in the script"], 1, "It saves the translation. Afterwards the loop executes exactly the same instructions."],
  ["m", "How does Python normally find out that a .pyc is outdated?", ["It compares time and size of the source file","It compares the text of both files","It asks Git for the last commit","It translates again once per day"], 0, "Time and size are stored in the .pyc. A tool that sets the same time for changed files can fool this check."],
  ["m", "A build system gives all files the date 1 January 1980. Which .pyc files are safe there?", ["Those with the time stamp of the build machine","Those written with `-O`","Those stored in another folder","Those checked by a hash of the source"], 3, "`compileall --invalidation-mode checked-hash` stores a hash of the content, which does not depend on dates."],
  ["m", "What does the specializing interpreter since 3.11 do?", ["It removes unused functions from the module","It asks for type hints and uses them","It replaces hot instructions by versions for the types seen","It saves faster bytecode in the .pyc"], 2, "A small check stays in front. If another type arrives, the general way is used again. Type hints play no part."],
  ["m", "A function was called a thousand times with whole numbers and now gets a float. What happens?", ["A TypeError, because the instruction is fixed now","The result is right; the instruction adapts again","The float is rounded to a whole number","The function must be imported again"], 1, "The check notices the other type. Specialization changes only the speed, never the meaning."],
  ["m", "Which sentence describes CPython best?", ["It interprets the source text line by line","It compiles the source to machine code before the start","It translates the source to C and runs that","It compiles to bytecode and interprets the bytecode"], 3, "There is a compiler and an interpreter. Only the experimental JIT produces machine code, and only for hot parts."],
  ["m", "A company ships only .pyc files to keep its code secret. How good is that?", ["Weak: bytecode can be turned back into readable code","Good: bytecode is encrypted with the version number","Good: names and texts are removed from it","Weak: .pyc files run only on the machine that wrote them"], 0, "Names and texts are in it unchanged. In addition a .pyc fits only one Python version, which makes delivery harder."],
  ["o", `import io, tokenize
text = "a=b+1  # sum"
t = [x.string for x in tokenize.generate_tokens(io.StringIO(text).readline)]
print(t[:6])`, ["['a=b+1', '# sum']","['a', '=', 'b', '+', '1', 'sum']","['a', '=', 'b', '+', '1', '# sum']","['a', '=', 'b+1', '#', 'sum', '']"], 2, "The tokenizer still delivers the comment as one token. Only the tree does not contain it any more."],
  ["o", `import ast
t = ast.parse("2 + 3 * 4", mode="eval").body
print(type(t.op).__name__, type(t.right).__name__)`, ["Add BinOp","Mult BinOp","Add Constant","Mult Constant"], 0, "The plus is on top. Its right branch is the whole multiplication, which is a BinOp itself."],
  ["o", `import ast
a = ast.dump(ast.parse("x = (1 + 2)"))
b = ast.dump(ast.parse("x=1+2  # three"))
print(a == b)`, ["False","True","None","SyntaxError"], 1, "Brackets that change nothing, spaces and comments leave no trace in the tree."],
  ["o", `total = 10
def show():
    try:
        print(total, end=" ")
    except UnboundLocalError:
        print("unknown", end=" ")
    total = 5
show()
print(total)`, ["10 10","10 5","unknown 5","unknown 10"], 3, "The assignment makes `total` local in the whole function. The outer one is neither read nor changed."],
  ["o", `def f(a, b=2):
    c = a + b
    return c
print(f.__code__.co_varnames, f.__code__.co_argcount)`, ["('a', 'b') 2","('a', 'b', 'c') 2","('a', 'b', 'c') 3","('a',) 1"], 1, "All local names are known after translating, although `f` was never called. Two of them are parameters."],
  ["o", `try:
    exec("print('one', end=' ')\\nprint('two'")
except SyntaxError:
    print("broken")`, ["one broken","one two","broken","one two broken"], 2, "`exec` translates the whole text first. The missing bracket stops it before anything is printed."],
  ["o", `try:
    exec("print('one', end=' ')\\npirnt('two')")
except NameError:
    print("wrong name")`, ["one wrong name","wrong name","one two","one"], 0, "The grammar is fine, so the text is translated. The wrong name is noticed only when its line runs."],
  ["o", `code = compile("n * n", "x", "eval")
print([eval(code, {"n": v}) for v in (2, 3, 1.5)])`, ["[4, 9, 2]","[4, 6, 3.0]","TypeError","[4, 9, 2.25]"], 3, "The code is translated once and carried out three times. Each run looks up `n` anew, whatever its type is."],
  ["o", `def outer():
    def inner():
        return 1
    return inner
a, b = outer(), outer()
print(a is b, a.__code__ is b.__code__)`, ["True True","False True","False False","True False"], 1, "Each run of `def` makes a new function object. The bytecode was made once, while translating."],
  ["o", `def count(n):
    if n == 0:
        return 0
    x = n
    count(n - 1)
    return x
print(count(3))`, ["0","1","3","6"], 2, "Every call has its own frame with its own `x`. The deeper calls cannot change the outer one."],
  ["o", `import types
code = compile("def f(): return 7", "x", "exec")
box = {}
print("f" in box, end=" ")
exec(code, box)
print("f" in box, box["f"]())`, ["False True 7","True True 7","False False 7","False True None"], 0, "Translating a `def` does not create the function. Only the running instruction does it and binds the name."],
  ["o", `pile = []
for step in ["7", "2", "-", "3", "*"]:
    if step.isdigit():
        pile.append(int(step))
    else:
        b, a = pile.pop(), pile.pop()
        pile.append(a - b if step == "-" else a * b)
print(pile)`, ["[1]","[15]","[-15]","[7, 6]"], 1, "7 and 2 become 5, then 5 and 3 become 15. The value taken first is the right one, which matters for minus."],
  ["t", "Describe what happens after you type `python shop.py`.", "The interpreter starts, reads the file and cuts it into tokens. The parser builds a tree from them and reports syntax errors. The compiler decides which names are local and writes bytecode. Then the evaluation loop carries it out in a frame for the module. For every `import` the same happens with the other file, except that its bytecode is saved in `__pycache__` and reused next time."],
  ["t", "Is Python compiled or interpreted? Give a careful answer.", "That is a question about the implementation. CPython does both: it compiles the source to bytecode, automatically and without checking types, and then a loop interprets this bytecode. PyPy also compiles hot loops to machine code at run time. The consequences matter more than the label: syntax errors appear before the start, type errors only when the line runs, and pure loops are slow."],
  ["t", "Why is a loop in pure Python slow compared with C?", "For each step the loop must read an instruction, jump to its code, look at the types of the values, find the right operation and usually create a new object for the result. In C the types are known in advance, and one addition is often a single instruction of the processor. Since 3.11 specialized instructions save a part of this. It helps more to move the loop into a function written in C, such as `sum` or NumPy."],
  ["t", "A colleague gets an UnboundLocalError for a name that clearly exists at module level. How do you explain it?", "Somewhere in the function the name gets a value: with `=`, `+=`, `for`, `import`, `with ... as` or `except ... as`. The compiler therefore treats it as local in the whole function, also in the lines before. When it is read too early, it has no value. I would pass the value as a parameter and return the new one. `global` works too, but it makes the function depend on hidden state."],
  ["t", "What exactly is saved in `__pycache__`, and may I delete it?", "It contains the bytecode of imported modules, one file per module and Python version, with the time and size of the source file. It only saves the translation at the next start. I may delete it at any time, because Python writes it again. It belongs in `.gitignore`. In containers one often sets `PYTHONDONTWRITEBYTECODE=1`, or translates once while building so that the start is faster."],
  ["t", "After a deployment the old behaviour is still there, although the new file is on the server. Could a .pyc be the reason?", "It is possible but rare. Python compares the time and size stored in the .pyc with the source. If the build gives all files the same date and the size is unchanged, the old bytecode looks valid. I would look at `module.__file__` and at `module.__cached__` or the folder, delete `__pycache__` and restart. More often, though, the process was simply not restarted, or another copy of the module is imported."],
  ["t", "What does the adaptive interpreter do, and does it change how you should write code?", "It watches which types an instruction sees and replaces it by a fast version, for example for two whole numbers. A check in front keeps the result right if another type comes. The meaning never changes. I do not write strange code for it. But it is one more reason for functions that always get the same types, and for measuring again after an upgrade instead of keeping old speed tricks."],
  ["t", "How do tools such as linters and pytest use the abstract syntax tree?", "A linter walks through the tree and looks for patterns, for example a comparison `is` with a number or a name that is never used. It does not have to run the program. Pytest changes the tree of test modules: it extends each `assert` so that both values are shown on failure. Because the tree contains no comments and no formatting, a formatter such as Ruff also needs the exact tokens of the source."],
  ["t", "Where are intermediate results kept while `price * 3 + 5` is calculated?", "In the frame of the running call there is a small pile, the value stack. Loading puts a value on top. An operator takes the two upper values and puts its result back. After the last instruction one value is left, which is stored or returned. This keeps the instructions simple, because they need not say where their inputs are. The local names lie in the same frame, but in their own fixed slots."],
  ["t", "You want to know which of two spellings is faster. Why is comparing the bytecode not enough?", "The number of instructions says little about time. One `CALL` can run for seconds, while ten loads take next to nothing. The instructions also change with each version, and hot ones are replaced while the program runs. So I use `timeit` with realistic data, several repetitions and the Python version of the server. The bytecode is useful afterwards, to understand why one of them is faster."],
  ["c", "A little calculator", "Write `run(program)`. `program` is a list of steps: a number is put on the pile, one of the texts `\"+\"`, `\"-\"`, `\"*\"` takes two values and puts the result back. Return the last value. Raise `ValueError` if a value is missing or more than one is left.", `def run(program):
    pile = []
    for step in program:
        if step == "+":
            pile.append(pile.pop() + pile.pop())
        elif step == "-":
            pile.append(pile.pop() - pile.pop())
        else:
            pile.append(step)
    return pile[-1]`, `assert run([20, 3, "*", 5, "+"]) == 65
assert run([7, 2, "-"]) == 5, "the first value is on the left"
assert run([4]) == 4
for wrong in ([1, "+"], [1, 2], []):
    try:
        run(wrong)
    except ValueError:
        pass
    else:
        raise AssertionError(f"{wrong} must raise ValueError")`, `def run(program):
    pile = []
    for step in program:
        if step in ("+", "-", "*"):
            if len(pile) < 2:
                raise ValueError("a value is missing")
            right, left = pile.pop(), pile.pop()
            pile.append(left + right if step == "+" else left - right if step == "-" else left * right)
        else:
            pile.append(step)
    if len(pile) != 1:
        raise ValueError("exactly one value must be left")
    return pile[0]`],
  ["c", "Which names are read?", "Write `names_read(source)`: a sorted list of all names that are read in the source text, each once. Names that only get a value do not count. Use the module `ast` and do not run the text.", `def names_read(source):
    words = source.replace("=", " ").replace("*", " ").split()
    return sorted(w for w in words if w.isidentifier())`, `assert names_read("total = price * 3 + 5") == ["price"]
assert names_read("a = b + b") == ["b"], "each name once"
assert names_read("x = 1\\nprint(x)") == ["print", "x"]
assert names_read("text = 'price * 2'") == [], "a text is not a name"
assert names_read("") == []`, `import ast

def names_read(source):
    tree = ast.parse(source)
    return sorted({n.id for n in ast.walk(tree) if isinstance(n, ast.Name) and isinstance(n.ctx, ast.Load)})`],
  ["c", "Check before running", "Write `check(source)`. It returns `\"ok\"` if the text can be translated, otherwise `\"line N\"` with the line of the syntax error. The text must never be executed.", `def check(source):
    try:
        exec(source)
    except SyntaxError as error:
        return f"line {error.lineno}"
    return "ok"`, `ran = []
import builtins
builtins._ran = ran
assert check("_ran.append(1)") == "ok"
assert ran == [], "the text must not run"
del builtins._ran
assert check("a = 1\\nb = = 2") == "line 2"
assert check("unknown_name + 1") == "ok", "a wrong name is not a syntax error"
assert check("") == "ok"`, `def check(source):
    try:
        compile(source, "<check>", "exec")
    except SyntaxError as error:
        return f"line {error.lineno}"
    return "ok"`],
],
/* == end how-python-runs == */
/* == running-python == */
'running-python': [
  ["m", "What is the value of `__name__` in a file started with `python -m shop.report`?", ["`\"shop.report\"`","`\"report\"`","`\"__main__\"`","`\"shop\"`"], 2, "The started file is always `__main__`, no matter which way it was started. The package is in `__package__`."],
  ["m", "Why does a test that only imports `report.py` send a mail to all customers?", ["The mail is sent at module level, without a main guard","Tests always run a file twice","An import calls every function in the file","The test was started with `-m`"], 0, "An import runs the file from top to bottom. Functions are only defined, but calls at module level are carried out."],
  ["m", "You stand in `/srv` and type `python shop/report.py`. Which folder is first in `sys.path`?", ["`/srv`","The folder of the Python program","The home folder of the user","`/srv/shop`"], 3, "With a path it is the folder of the script. Your own position does not matter."],
  ["m", "You stand in `/srv` and type `python -m shop.report`. Which folder is searched first for imports?", ["`/srv/shop`","`/srv`","Only the standard library","The folder in `PATH`"], 1, "With `-m` the current folder comes first. So `import shop.prices` can be found."],
  ["m", "What does `python -m shop` run if `shop` is a package?", ["`shop/__init__.py` and nothing else","All files in the package, in alphabetical order","`shop/__init__.py`, then `shop/__main__.py`","The first function called `main`"], 2, "The package is imported first, then its `__main__.py` is run. Without this file there is an error."],
  ["m", "Why do instructions often say `python -m pip install` and not `pip install`?", ["It installs into exactly the Python that is named","It is faster, because pip is not loaded","`pip` was removed in Python 3.15","It installs for all users of the computer"], 0, "A plain `pip` is some program found in `PATH`. It may belong to another version or another environment."],
  ["m", "`attempted relative import with no known parent package`: what is the usual cause?", ["The file `__init__.py` contains a mistake","The imported file does not exist","The dot must be written after the name","A file inside a package was started by its path"], 3, "Started by a path, the file belongs to no package, so the dot has nothing to refer to. Use `-m` from the folder above."],
  ["m", "A beginner’s file `email.py` breaks a package that uses `email`. Why?", ["The word is reserved in Python","The folder of the script is searched before the standard library","Python allows each file name only once","The package was installed for another version"], 1, "The own file hides the module of the standard library. `email.__file__` shows it; renaming solves it."],
  ["m", "What does the option `-P` do?", ["It prints the path of every import","It protects the source files from changes","It keeps the script’s or current folder out of the front of `sys.path`","It starts the program in parallel"], 2, "It exists since 3.11. Files that happen to lie next to the script can no longer hide installed modules."],
  ["m", "Which exit code does Python return after an uncaught `ValueError`?", ["1","0","2","-1"], 0, "The traceback goes to the error output, the number is 1. 2 is used for a wrong command line."],
  ["m", "What does `sys.exit(\"no data\")` do?", ["It ends with 0 and prints the text to the normal output","It raises a TypeError, because a number is expected","It returns the text to the scheduler","It writes the text to stderr and ends with 1"], 3, "Every object other than None or a whole number is printed there and counts as a failure."],
  ["m", "A nightly job fails, but the scheduler shows success. Which code is suspicious?", ["`raise SystemExit(main())`","`except Exception as e: print(e)` around everything","`sys.exit(1)` in a `finally` block","A missing main guard"], 1, "The error is printed and then forgotten. The program ends normally with 0."],
  ["m", "Why does a program continue although `sys.exit()` was called inside a `try`?", ["`sys.exit()` works only in the function `main`","The exit takes effect after the last line","A bare `except:` caught the `SystemExit`","`sys.exit()` needs a number to stop"], 2, "`sys.exit` raises an exception. `except Exception` lets it through, a bare `except:` does not."],
  ["m", "What happens to `assert user.is_admin` when the program runs with `python -O`?", ["The line is not there at all","It is checked, but only a warning appears","It raises PermissionError instead","It is checked once and then remembered"], 0, "`-O` removes assertions while translating. So they must never guard access or check input."],
  ["m", "In `python -W error report.py --fast`, who gets `--fast`?", ["Python, because it begins with two minus signs","Nobody, it is ignored","The option `-W`","`report.py`, in `sys.argv`"], 3, "Everything after the file name belongs to the program. Options for Python must stand before it."],
  ["m", "A container writes no log lines until it stops. Which setting helps?", ["`PYTHONPATH=.`","`PYTHONUNBUFFERED=1`","`PYTHONOPTIMIZE=1`","`PYTHONDONTWRITEBYTECODE=1`"], 1, "Without a terminal the output is collected in a buffer. The variable, or `-u`, writes it at once."],
  ["m", "Why is a permanent `PYTHONPATH` on a server risky?", ["It is limited to 256 characters","It works only with Python 2","It affects every Python program started there, invisibly","It makes the variable `PATH` useless"], 2, "Another program suddenly finds foreign modules. A proper installation of the package is visible and belongs to one environment."],
  ["m", "`open(\"sales.txt\")` without an encoding on Windows: what changed in 3.15?", ["UTF-8 is now the default","An encoding must now be given","The file is now opened in binary mode","cp1252 is now the default everywhere"], 0, "Before, the encoding of the system was used. `PYTHONUTF8=0` brings it back; an explicit `encoding` works on all versions."],
  ["m", "Which command is right for a system tool that must ignore the user’s variables and packages?", ["`python -i tool.py`","`python -u tool.py`","`python -c tool.py`","`python -I tool.py`"], 3, "Capital I means isolated. Small `-i` opens the interactive mode after the program."],
  ["m", "A service works in the terminal but not under the scheduler. What is most often different?", ["The size of `sys.argv`","Interpreter, folder and environment variables","The grammar of the Python language","The order in which functions are defined"], 1, "A scheduler has its own folder and almost no variables. Print `sys.executable` and `sys.path[0]` in both cases."],
  ["o", `import sys
try:
    sys.exit("stop")
except SystemExit as e:
    print(type(e.code).__name__, e.code)`, ["int 1","NoneType None","str 1","str stop"], 3, "The text is kept in the exception. Only if nobody catches it is it printed and turned into exit code 1."],
  ["o", `import sys
def work():
    try:
        sys.exit(3)
    except Exception:
        print("caught", end=" ")
    finally:
        print("cleaned", end=" ")
try:
    work()
except SystemExit as e:
    print(e.code)`, ["caught cleaned 3","cleaned 3","cleaned","caught 3"], 1, "`SystemExit` is not an `Exception`, so it passes. `finally` runs in any case."],
  ["o", `import sys
def main():
    print("a", end=" ")
    sys.exit(2)
try:
    main()
except:
    print("b", end=" ")
print("c")`, ["a b c","a","a b","a c"], 0, "The bare `except:` catches the exit as well. The program goes on, although it was told to stop."],
  ["o", `def main():
    print("report")
print(__name__ == "__main__", callable(main))`, ["False True","True False","True True","report True True"], 2, "This program was started and not imported. `main` is only defined here, nobody calls it."],
  ["o", `import json
print(json.__name__, json.decoder.__name__, json.decoder.__package__)`, ["json decoder json","json json.decoder json","__main__ json.decoder json","json json.decoder json.decoder"], 1, "An imported module carries its full name. `__package__` tells where a relative import would begin."],
  ["o", `import sys
old = sys.argv
sys.argv = ["report.py", "--month", "5"]
name, *rest = sys.argv
print(len(sys.argv), rest, type(rest[1]).__name__)
sys.argv = old`, ["2 ['--month', '5'] int","3 ['--month', '5'] int","3 ['report.py', '--month', '5'] str","3 ['--month', '5'] str"], 3, "The first element is the program itself. All arguments are texts, also those that look like numbers."],
  ["o", `codes = []
for value in (None, 0, 3, "no data", True):
    try:
        raise SystemExit(value)
    except SystemExit as e:
        c = e.code
        codes.append(0 if c is None else int(c) if isinstance(c, int) else 1)
print(codes)`, ["[1, 0, 3, 1, 1]","[0, 0, 3, 0, 1]","[0, 0, 3, 1, 1]","[0, 0, 3, 1, 0]"], 2, "None counts as success, a text as 1. `True` is a whole number with the value 1, so `sys.exit(True)` reports a failure!"],
  ["o", `import runpy, tempfile, os
with tempfile.TemporaryDirectory() as d:
    p = os.path.join(d, "job.py")
    with open(p, "w", encoding="utf-8") as f:
        f.write("x = 7\\nif __name__ == '__main__':\\n    x = 8\\n")
    a = runpy.run_path(p)["x"]
    b = runpy.run_path(p, run_name="__main__")["x"]
print(a, b)`, ["7 8","8 8","7 7","8 7"], 0, "`run_path` uses another name unless you give one. Only as `__main__` does the guarded part run."],
  ["o", `import sys
def main(args):
    if not args:
        return "file name missing"
    return 0
for a in ([], ["sales.csv"]):
    try:
        sys.exit(main(a))
    except SystemExit as e:
        print(bool(e.code), end=" ")
print("end")`, ["False True end","True False end","True True end","True False"], 1, "A text means failure, 0 means success. So `main()` can return either a message or 0."],
  ["o", `print(__debug__, end=" ")
try:
    assert [], "empty list"
    print("passed")
except AssertionError as e:
    print(e)`, ["True passed","False empty list","True empty list","False passed"], 2, "Without `-O`, `__debug__` is True and assertions are checked. An empty list counts as false."],
  ["o", `import warnings
with warnings.catch_warnings():
    warnings.simplefilter("error")
    try:
        warnings.warn("old function", DeprecationWarning)
        print("went on")
    except DeprecationWarning as e:
        print("raised:", e)`, ["went on","raised: old function","raised: DeprecationWarning","old function"], 1, "This is what `-W error` does for the whole program: each warning becomes an exception with a traceback."],
  ["o", `import textwrap
code = textwrap.dedent("""
    x = 5
    print(x * 2, __name__)
""")
exec(code, {"__name__": "job"})`, ["10 __main__","10 None","NameError","10 job"], 3, "`__name__` is an ordinary variable of the namespace. Python sets it before the first line; here we did it ourselves."],
  ["t", "Explain `if __name__ == \"__main__\":` to a new colleague.", "Python sets `__name__` in every file. In the file I start it is `\"__main__\"`, in an imported file it is the module’s name. The line is a simple comparison: do the work only if this file was started. So the same file can be a program and a library. I keep only one call below it, `sys.exit(main())`, because everything that stands there cannot be imported and is hard to test."],
  ["t", "When do you use `python file.py` and when `python -m package.module`?", "A path is fine for a single script, perhaps with helpers next to it. The folder of the script then comes first in `sys.path`. As soon as the file lies in a package, I use `-m` from the folder above. The package is then known, so relative and absolute imports work as in the tests. The wrong way often seems to work first and fails when someone adds an import with a dot."],
  ["t", "What are exit codes, and how do you use them in a batch job?", "It is the number a program gives to the one that started it: 0 for success, others for problems. Schedulers, pipelines and Docker decide by it. My `main()` returns 0 or another number, and `sys.exit(main())` hands it over. I do not catch exceptions only to print them, because the job would then look successful. If different failures need different reactions, I document a few numbers, for example 3 for “no data yet”."],
  ["t", "Why is `assert` wrong for checking user input?", "It is a tool for the assumptions of the developer. With `python -O` or `PYTHONOPTIMIZE=1` all assertions are removed, so the check would silently vanish. Even without it, the caller gets an `AssertionError`, which says nothing about whose mistake it was. For input I raise `ValueError` or a more precise exception with a clear message. In tests and for “this can never happen” places `assert` is right."],
  ["t", "A script imports the wrong module. How do you find out why?", "I print `module.__file__`, which shows the file that was loaded. Then I look at `sys.path`, whose order decides. Typical causes are an own file with the name of a standard module, a `PYTHONPATH` that somebody set, or another virtual environment. `python -v` lists every import with its source. The repair is renaming the file, cleaning the variable or installing the package properly, not another `sys.path.insert`."],
  ["t", "How would you set up a Python job in a scheduler so that it runs reliably?", "I give the full path of the Python in the virtual environment and start the module with `-m`, with the working folder set explicitly. Settings come from variables that the job definition names, and the program stops early if one is missing. Output is written without a buffer to a log. Failures end with a number other than 0, so that the scheduler can report them. Files are found relative to `__file__`."],
  ["t", "What does `python -X dev` do, and where do you use it?", "It switches on several checks that would be too slow or too loud in daily operation: all default warnings including `ResourceWarning` for files that are not closed, the debug mode of asyncio, checks of the memory functions and the fault handler. I use it when running tests, locally and in the pipeline. It finds forgotten `close` calls and coroutines that were never awaited. In production I leave it off."],
  ["t", "What is the difference between `sys.exit`, `raise SystemExit`, `exit()` and `os._exit`?", "`sys.exit(n)` raises `SystemExit(n)`, so the first two are the same: `finally` blocks and `with` still clean up. `exit()` is a helper for the interactive mode and may be missing in programs, for example with `-S`. `os._exit(n)` ends the process immediately, without cleaning up and without writing buffers. It is only for special cases such as a child process after `os.fork`. In programs I use `sys.exit`."],
  ["t", "Which small tools of the standard library do you start with `-m`, and why is that useful?", "`python -m venv` makes environments, `python -m pip` installs, `python -m json.tool` formats JSON, `python -m http.server` shares a folder, `python -m timeit` measures and `python -m pdb` debugs. They are on every machine with Python, so I need no installation on a foreign server. And it is clear which Python runs them. The web server among them is for the own desk only, since it has no protection."],
  ["t", "Why should files be opened relative to `__file__` and not to the current folder?", "The current folder is the one in which the program was started, and that is different in the editor, in a test and in the scheduler. `open(\"template.html\")` then works only by luck. `Path(__file__).parent / \"template.html\"` is the same everywhere. For data inside an installed package `importlib.resources` is even better, because it does not require real files. Paths given by the user stay relative to their folder."],
  ["c", "The number at the end", "Write `exit_code(value)`: the number with which a program ends after `sys.exit(value)`. None gives 0, a whole number itself, everything else 1. `True` counts as the number 1.", `def exit_code(value):
    if value:
        return value
    return 0`, `assert exit_code(None) == 0
assert exit_code(3) == 3
assert exit_code(0) == 0
assert exit_code("no data") == 1, "a text means failure"
assert exit_code("") == 1, "an empty text as well"
assert exit_code([]) == 1
assert exit_code(True) == 1 and type(exit_code(True)) is int`, `def exit_code(value):
    if value is None:
        return 0
    if isinstance(value, int):
        return int(value)
    return 1`],
  ["c", "A runner that reports honestly", "Write `run_job(job, log)`. It calls `job()` and returns an exit code: 0 if all went well, 1 after an exception. The text `\"Name: message\"` of an exception goes to the list `log`, for example `\"ValueError: no data\"`. If the job calls `sys.exit(n)` with a number, return this number. `KeyboardInterrupt` must pass through.", `import sys

def run_job(job, log):
    try:
        job()
    except:
        log.append("problem")
    return 0`, `import sys
log = []
assert run_job(lambda: None, log) == 0 and log == []
def bad():
    raise ValueError("no data")
assert run_job(bad, log) == 1
assert log == ["ValueError: no data"], log
assert run_job(lambda: sys.exit(3), log) == 3
assert len(log) == 1, "an exit is not an error"
def stop():
    raise KeyboardInterrupt
try:
    run_job(stop, log)
except KeyboardInterrupt:
    pass
else:
    raise AssertionError("KeyboardInterrupt must pass through")`, `import sys

def run_job(job, log):
    try:
        job()
    except SystemExit as e:
        return e.code
    except Exception as e:
        log.append(f"{type(e).__name__}: {e}")
        return 1
    return 0`],
  ["c", "Who hides whom?", "Write `hidden(files)`. `files` is a list of file names in a script’s folder. Return a sorted list of those `.py` files that hide a module of the standard library, for example `random.py`. Use `sys.stdlib_module_names`.", `def hidden(files):
    known = ["random", "email"]
    return [f for f in files if f in known]`, `assert hidden(["random.py", "report.py"]) == ["random.py"]
assert hidden(["types.py", "json.py", "shop.py"]) == ["json.py", "types.py"], "sorted"
assert hidden(["random.txt", "json"]) == [], "only .py files"
assert hidden([]) == []
assert hidden(["statistics.py"]) == ["statistics.py"], "all modules, not a short list"`, `import sys

def hidden(files):
    return sorted(f for f in files if f.endswith(".py") and f[:-3] in sys.stdlib_module_names)`],
],
/* == end running-python == */
/* == repl-notebooks == */
'repl-notebooks': [
  ["m", "You type `name` at the prompt and see `'Anna '`. What do the quotes tell you?", ["The variable was created in this session","It is a text, and it ends with a space","The text contains two quotation marks","The value is a constant"], 1, "The prompt shows `repr()`. With `print` the space at the end would be invisible."],
  ["m", "Why does `x = 5` show nothing at the prompt?", ["The value 5 is too small to be shown","The output is switched off until `print` is used","An assignment is a statement and has no value to show","The assignment is carried out only when `x` is used"], 2, "Only expressions have a result. Type `x` afterwards to see it."],
  ["m", "What does `_` contain in the interactive mode?", ["The last result that was shown","The last line that was typed","The last error message","The number of inputs so far"], 0, "It is set by the prompt and not by the language. In a script it is an ordinary name without a value."],
  ["m", "After `for r in rides:` the prompt changes to `...`. What does this mean?", ["The loop is running and needs more time","The line contains a mistake","The output was shortened","The statement is not complete; Python waits for more"], 3, "An empty line ends the block. Only then is the whole block carried out."],
  ["m", "What became easier with the new shell in Python 3.13?", ["Running programs without installing Python","Getting back a whole block and editing it","Measuring the time of single lines","Undoing assignments of earlier lines"], 1, "The arrow key brings back blocks instead of single lines. Measuring is still a matter for `timeit` or IPython."],
  ["m", "A terminal shows strange characters with the new shell. What is the quickest help?", ["Install Python 3.12 next to it","Start with `python -O`","Set `PYTHON_BASIC_REPL=1`","Press F3 before every input"], 2, "The variable switches back to the simple prompt. The language itself is the same in both."],
  ["m", "A script ends with an exception. You want to look at its variables afterwards. Which command helps?", ["`python -i script.py`","`python -m script.py`","`python -B script.py`","`python -c script.py`"], 0, "`-i` opens the prompt after the program, also after an error. All global names are still there."],
  ["m", "What does `%timeit sum(rides)` do in IPython?", ["It runs the line once and shows the start time","It limits the running time of the line","It plans the line for a later time","It runs the line many times and shows the time per run"], 3, "A single run would be too short and too random. In a `.py` file you use the module `timeit`."],
  ["m", "A colleague copies a line `%run setup.py` from IPython into a module. What happens?", ["The file is run at every import","SyntaxError: this is not Python","The line is treated as a comment","NameError: `run` is not defined"], 1, "Magics are commands of IPython. The normal parser does not know them."],
  ["m", "You change `prices.py` and write `import prices` again in the same session. What is the effect?", ["The new version is loaded","An ImportError, since the module is loaded already","None: the loaded module is used again","Both versions exist side by side"], 2, "Python loads a module once per process and finds it in `sys.modules`. `importlib.reload` or a new session helps."],
  ["m", "After `from prices import cost` and `importlib.reload(prices)`, what does `cost` refer to?", ["Still the old function","The new function","Nothing; the name is deleted","The module `prices`"], 0, "`reload` renews the names in the module. Your own name was bound earlier and is not touched."],
  ["m", "What is the kernel of a notebook?", ["The file with the ending `.ipynb`","The part of the page that draws the pictures","A server that shares the notebook with others","A Python process that runs the cells and keeps the names"], 3, "Page and kernel are separate. The page sends text, the kernel sends back results."],
  ["m", "From top to bottom the cells carry the numbers `[1]`, `[7]`, `[4]`. What does this tell you?", ["Three cells were deleted","The second cell contains seven lines","The cells did not run in the order in which they stand","The kernel was restarted seven times"], 2, "The number counts the inputs of the kernel. The result may depend on an order that nobody can see any more."],
  ["m", "A cell contains `prices = [p * 1.1 for p in prices]`. Why is it risky?", ["List comprehensions are slow in notebooks","Each further run raises the prices again","`prices` is not allowed as a name","The list is deleted after the cell"], 1, "The cell changes its own input. A new name for the result makes repeated runs harmless."],
  ["m", "A notebook works for you, but a colleague gets a NameError. What is the most likely cause?", ["The colleague uses a different browser","The file was damaged while sending","Notebooks run only on the computer of their author","A cell that defined the name was deleted"], 3, "In your kernel the name still exists. “Restart and run all” would have shown it to you."],
  ["m", "A big table stays in memory in IPython although you wrote `del table`. What still refers to it?", ["The stored result in `Out`","The history of typed lines","The `%timeit` magic","The file on the disk"], 0, "A result that was displayed is kept under its number. `%reset -f out` or a new session frees it."],
  ["m", "Why are notebooks awkward in Git?", ["Git can store only files with one line per statement","They are encrypted by Jupyter","Results and counters are stored in the file and change with each run","They may not be larger than one megabyte"], 2, "The file is JSON. Clearing the output before the commit makes the differences smaller, and keeps data out of the repository."],
  ["m", "What does `jupyter nbconvert --execute` give you in a pipeline?", ["A faster notebook, because it is compiled","A fresh run from top to bottom that fails at the first error","A check of the spelling in the text cells","A copy without the text cells"], 1, "It is “restart and run all” without a person. So hidden state is noticed before others are affected."],
  ["m", "A function in a notebook is needed by a second notebook. What is the right step?", ["Copy the cell into the second notebook","Open both notebooks with the same kernel","Run the first notebook from the second one","Move it into a module and import it in both"], 3, "A module can be tested, and a correction reaches both. Two copies soon differ."],
  ["m", "Which question is best answered with the plain prompt?", ["What does `\"a,b,\".split(\",\")` return?","How did sales develop over the last year?","How does the nightly job report failures?","Which of two versions was faster last month?"], 0, "A question about one expression needs ten seconds and leaves nothing worth keeping."],
  ["o", `import sys
import io, contextlib
f = io.StringIO()
with contextlib.redirect_stdout(f):
    sys.displayhook("bike")
    sys.displayhook(None)
    print("bike")
print(f.getvalue().split())`, ["['bike', 'bike']","[\"'bike'\", \"'bike'\"]","[\"'bike'\", 'bike']","[\"'bike'\", 'None', 'bike']"], 2, "`sys.displayhook` is what the prompt calls for each result. It shows `repr` and leaves out None, while `print` shows `str`."],
  ["o", `import code
s = code.InteractiveConsole()
print(s.push("if True:"), end=" ")
print(s.push("    x = 1"), end=" ")
print(s.push(""), s.locals["x"])`, ["False False True 1","True True False 1","True False False 1","True True True 1"], 1, "`push` answers whether more lines are needed. Only the empty line completes the block, and then it runs."],
  ["o", `names = {}
for cell in ("a = 2", "a = a * 3", "a = a * 3"):
    exec(cell, names)
print(names["a"])`, ["6","2","18","NameError"], 2, "The second cell ran twice and changed its own input: 2, 6, 18. This is how a notebook gets a wrong number."],
  ["o", `names = {}
cells = ["price = 4", "total = 16 * price"]
for c in cells:
    exec(c, names)
cells.pop(0)
exec(cells[0], names)
print(names["total"])`, ["64","0","NameError","16"], 0, "The text of the first cell is gone, but `price` is still in the namespace. A fresh one would give a NameError."],
  ["o", `def run_all(cells):
    names = {}
    for c in cells:
        exec(c, names)
    return names
try:
    run_all(["total = 16 * price"])
    print("fine")
except NameError as e:
    print(e.name)`, ["fine","total","None","price"], 3, "The fresh namespace shows what is missing. The exception stores the unknown name since Python 3.10."],
  ["o", `import math
old = math
import math
print(old is math)`, ["False","True","ImportError","None"], 1, "The second import finds the loaded module in `sys.modules`. Nothing is read or run again."],
  ["o", `import types
m = types.ModuleType("prices")
exec("def cost(): return 1", m.__dict__)
cost = m.cost
exec("def cost(): return 2", m.__dict__)
print(cost(), m.cost())`, ["2 2","1 1","1 2","2 1"], 2, "This is what a reload does: the module gets a new function, while the name fetched earlier keeps the old one."],
  ["o", `text = "5 "
print(repr(text), text == "5", len(text))`, ["'5 ' False 2","5 False 2","'5 ' True 2","'5 ' False 1"], 0, "The space at the end is visible only with `repr`. The prompt shows this form without being asked."],
  ["o", `class Ride:
    def __init__(self, h):
        self.h = h
    def __str__(self):
        return f"{self.h} hours"
print([Ride(3)][0], "|", vars(Ride(3)))`, ["[3 hours] | {'h': 3}","3 hours | h=3","{'h': 3} | 3 hours","3 hours | {'h': 3}"], 3, "`vars` shows the data of an object. `print` uses `__str__`; the prompt alone would show the form of `__repr__`."],
  ["o", `try:
    compile("%timeit sum([1])", "cell", "exec")
    print("ok")
except SyntaxError:
    print("not Python")`, ["ok","not Python","1","ValueError"], 1, "A line cannot begin with the operator `%`. IPython catches such lines before Python sees them."],
  ["o", `class Kernel:
    def __init__(self):
        self.n, self.names = 0, {}
    def run(self, cell):
        self.n += 1
        exec(cell, self.names)
        return self.n
k = Kernel()
order = {}
for name, cell in [("A", "x = 1"), ("B", "x += 1"), ("A", "x = 1")]:
    order[name] = k.run(cell)
print(order, k.names["x"])`, ["{'A': 1, 'B': 2} 2","{'A': 1, 'B': 2} 1","{'A': 3, 'B': 2} 1","{'A': 3, 'B': 2} 2"], 2, "Cell A shows the number of its last run. From its place on the page you would expect 2 for `x`."],
  ["o", `hours = [3, 5]
for _ in range(2):
    minutes = [h * 60 for h in hours]
print(minutes, hours)`, ["[180, 300] [3, 5]","[10800, 18000] [3, 5]","[180, 300] [180, 300]","[10800, 18000] [180, 300]"], 0, "The result has a name of its own, so the input stays as it is. The cell can run as often as you like."],
  ["t", "What is hidden state in a notebook, and how do you protect yourself?", "The kernel keeps all names in the order in which cells ran, not in the order on the page. A deleted cell, an old variable or a cell that ran twice influences results without being visible. I give results new names instead of changing the input, keep cells small, and before sharing I restart the kernel and run all cells. In the pipeline `nbconvert --execute` does the same."],
  ["t", "When do you use a notebook at work and when a module?", "I use a notebook to look at new data, to compare ideas and to show pictures with an explanation. As soon as something is used a second time, runs regularly or is needed by others, it moves into a module with tests. The notebook then imports it and stays short. This keeps the freedom of trying things and avoids copies of functions that slowly drift apart."],
  ["t", "Explain the difference between `repr` and `str` using the prompt.", "The prompt shows a result with `repr`: a form for developers that is as exact as possible, with quotes around texts and visible special characters. `print` uses `str`, a form for readers. That is why `'5'` and 5 look different at the prompt but the same with `print`. In a list the elements are always shown with `repr`. For log messages about strange input I therefore write `{value!r}`."],
  ["t", "You correct a module, but your session still shows the old behaviour. What is going on, and what are your options?", "A module is loaded once per process and kept in `sys.modules`; a second import only looks it up. `importlib.reload(module)` runs the file again, but names fetched with `from ... import` and existing objects keep the old code. In IPython autoreload handles many of these cases. If in doubt I start a new session, because a half-renewed state causes errors that do not exist in the real program."],
  ["t", "How would you review a colleague’s notebook?", "First I restart it and run everything. If that fails or gives another number, we need not discuss the rest. Then I look at whether the inputs are named and dated, whether cells change their own input, and whether results are explained in words. Functions that are used often should be in a module. I also check that no passwords and no customer data are stored in the output, since it lies in the file."],
  ["t", "Which possibilities do you have to look into a running or crashed script interactively?", "With `python -i script.py` the prompt opens after the end or the error, and all global names are available. `breakpoint()` stops at a chosen line and also shows local names. After a crash `python -m pdb script.py` or `pdb.pm()` leads into the frame in which it happened; in IPython `%debug` does this. For a short look at unknown objects `type`, `dir`, `vars` and `help` are enough."],
  ["t", "What are IPython magics, and why do they not belong in modules?", "They are commands that begin with a percent sign and are handled by IPython before Python sees the line: `%timeit` measures, `%run` starts a file, `%autoreload` renews modules. For the normal parser they are syntax errors. So code that is copied from a notebook into a module must be cleaned. For the same purposes there are `timeit`, `runpy` or imports, and `subprocess` for commands of the shell."],
  ["t", "Why does a notebook file cause trouble in Git, and what can a team do about it?", "It is JSON with code, results, pictures and counters. A new run changes it although no line of code is different, and conflicts are hard to solve. The team can clear the output automatically before the commit, for example with nbstripout, or pair each notebook with a text version through jupytext. Tools such as nbdime show readable differences. Above all, lasting code should be in modules, so that notebooks stay short."],
  ["t", "A kernel uses more and more memory during the day. Where do you look?", "All global names of the session live until the restart: old tables, copies with new names, models. IPython also keeps displayed results in `Out`, so a big table can survive its `del`. I look at the names with `%whos`, delete what is not needed, and avoid ending a cell with a huge object. For large steps I put the work into a function, since its local names disappear at the end. A restart frees everything."],
  ["t", "Is the interactive mode still useful when you have an AI assistant and a good editor?", "Yes, because it shows what this version with this data really does. A suggestion about a library function can be tried in seconds, with the installed version and with awkward values such as an empty list. The answer is a fact and not a guess. I also use it to look at objects from a library, with `dir` and `help`. What proves useful there becomes a test in the project."],
  ["c", "A tiny kernel", "Write a class `Kernel` with `run(cell)` and `restart()`. `run` carries out the text in a common namespace and returns the number of the input: 1, 2, 3 … The dictionary `names` is the namespace. A cell with an error still counts, and the exception goes to the caller. `restart` forgets all names and counts from 1 again.", `class Kernel:
    def __init__(self):
        self.names = {}
        self.count = 0

    def run(self, cell):
        exec(cell, {})
        self.count += 1
        return self.count

    def restart(self):
        self.names = {}`, `k = Kernel()
assert k.run("a = 2") == 1
assert k.run("b = a * 3") == 2, "names stay from cell to cell"
assert k.names["b"] == 6
try:
    k.run("c = unknown")
except NameError:
    pass
else:
    raise AssertionError("the error must reach the caller")
assert k.run("d = 1") == 4, "the failed cell counts too"
k.restart()
assert "a" not in k.names
assert k.run("a = 1") == 1`, `class Kernel:
    def __init__(self):
        self.restart()

    def run(self, cell):
        self.count += 1
        number = self.count
        exec(cell, self.names)
        return number

    def restart(self):
        self.names = {}
        self.count = 0`],
  ["c", "Is the notebook honest?", "Write `honest(cells)`. `cells` is a list of texts in the order of the page. Return True if a fresh run from top to bottom works without an error, otherwise False. Each call starts with an empty namespace.", `names = {}

def honest(cells):
    for cell in cells:
        exec(cell, names)
    return True`, `assert honest(["a = 1", "b = a + 1"]) is True
assert honest(["b = a + 1"]) is False, "a comes from an earlier call"
assert honest(["b = a + 1", "a = 1"]) is False, "wrong order"
assert honest(["x = ("]) is False, "a syntax error is an error too"
assert honest([]) is True`, `def honest(cells):
    names = {}
    for cell in cells:
        try:
            exec(cell, names)
        except Exception:
            return False
    return True`],
  ["c", "Which cells must run again?", "Write `outdated(runs)`. `runs` is a list with the number of the last run of each cell, from top to bottom; None means never run. Return the positions (from 0) of all cells that never ran or ran earlier than some cell above them.", `def outdated(runs):
    return [i for i, n in enumerate(runs) if n is None]`, `assert outdated([1, 2, 3]) == []
assert outdated([1, 7, 4]) == [2], "4 ran before the 7 above it"
assert outdated([5, 2, 3]) == [1, 2]
assert outdated([1, None, 2]) == [1], "a cell that never ran does not disturb the others"
assert outdated([]) == []`, `def outdated(runs):
    result, latest = [], 0
    for i, number in enumerate(runs):
        if number is None or number < latest:
            result.append(i)
        else:
            latest = number
    return result`],
],
/* == end repl-notebooks == */
/* == debugging-pdb == */
'debugging-pdb': [
  ["m", "In which direction do you read a traceback?", ["From the top, because the error happened there","From the bottom: error first, then the callers above it","Only the first line is of interest","From the middle, where the own code usually stands"], 1, "The last line names the error, the line above the place. Further up stand the callers, among them the one with the wrong value."],
  ["m", "The lowest lines of a traceback lie in a library. Where do you look first?", ["In the source text of the library","In the installation of Python","In the nearest line of your own code above them","In the oldest line at the top"], 2, "The library usually got a value that it cannot use. Your own code handed it over."],
  ["m", "What does the program do when it reaches `breakpoint()`?", ["It waits, with all values and callers still there","It ends and shows a traceback","It writes its values to a file","It starts again from the first line"], 0, "At the prompt you can ask for values and then continue with `c`."],
  ["m", "The current line is `price = net(cart) + 5`. You trust `net`. Which command do you choose?", ["s","u","r","n"], 3, "`n` carries out the whole line including the call and stops at the next one. `s` would go into `net`."],
  ["m", "You have gone into a long function by mistake. What is the quickest way out?", ["u","r","q","d"], 1, "`r` runs to the end of the current function. `u` only shows the caller, the program does not move."],
  ["m", "What does `u` change?", ["The value of the last variable","The line that is carried out next","The frame whose names you see","The number of the breakpoint"], 2, "The program stands still. After `u` the names of the caller are visible, `d` leads back."],
  ["m", "Among 40 000 calls only negative values are interesting. What do you do?", ["`b fee, days < 0`","`b fee` and then `c` until it appears","`tbreak fee`","`n` until the value is negative"], 0, "The condition is checked at each call, and the program stops only if it is true. `tbreak` stops once at the first call, whatever the value."],
  ["m", "A variable is called `n`. At the prompt you type `n` and the program moves on. Why?", ["The variable was deleted by the debugger","Short names are not allowed in pdb","The variable belongs to another frame","`n` is a command of the debugger; use `p n`"], 3, "Commands come before names. `p n` or `!n` shows the variable."],
  ["m", "How can you look at the values of a crash that has already happened?", ["Not at all, the names are gone","With `pdb.pm()`, because the exception keeps the frames","With `breakpoint()` in the last line of the file","By reading the .pyc file"], 1, "The traceback refers to the frames, and these keep the local names. In tests `pytest --pdb` does the same."],
  ["m", "What is not possible in post-mortem debugging?", ["Showing local names","Going to the caller with `u`","Letting the program continue with the next line","Calculating expressions with the values"], 2, "The program has ended. Only its last state can be examined."],
  ["m", "An error disappears as soon as you use the debugger. What is a likely cause?", ["The order or timing of threads or requests","A missing type hint","An outdated .pyc file","A syntax error in another module"], 0, "Stopping changes the timing. A log with times disturbs less and can be read afterwards."],
  ["m", "At the prompt you type `p list(rows)`, and afterwards the program finds no rows. Why?", ["`p` deletes what it shows","Lists cannot be shown in pdb","The program was restarted","`rows` was a generator and is used up now"], 3, "The debugger works with the real objects. An expression that reads a generator changes the program."],
  ["m", "What does `PYTHONBREAKPOINT=0` do?", ["It sets a breakpoint in line 0","All calls of `breakpoint()` do nothing","The program stops at every line","It deletes the calls from the source text"], 1, "It is a safety net. The calls should still not get into the repository; Ruff can report them."],
  ["m", "Which button in the editor is the same as `s`?", ["Step over","Step out","Step into","Continue"], 2, "Over is `n`, out is `r`, continue is `c`. The ideas are the same everywhere."],
  ["m", "What is a log point in the editor?", ["A place that writes a line without stopping the program","A copy of the log file in the editor","A breakpoint that works only once","A line in the code with `logging.debug`"], 0, "It needs no change of the code. That is useful when stopping would disturb the timing."],
  ["m", "What is needed for `python -m pdb -p 1234`?", ["A line `breakpoint()` in the running program","The source text must be changed and loaded again","The program must have been started by an editor","The same version, 3.14 or newer, and rights to the process"], 3, "With another version pdb refuses to connect. The program itself need not be prepared."],
  ["m", "A web server hangs in production. Why is attaching a delicate matter?", ["The process loses its memory","All requests of this process wait while you look","The server must be restarted afterwards","Attaching deletes the breakpoints of the others"], 1, "The process stands still at the prompt. Look briefly, or only take a list of the frames and let it go."],
  ["m", "What should come first when you want to repair a bug?", ["Changing the line that looks suspicious","Switching to a newer Python version","Finding the smallest input with which it happens","Rewriting the function"], 2, "A small case that can be repeated makes every further question cheap. Later it becomes the test."],
  ["m", "What does `git bisect` do?", ["It finds the commit with which an error began, by halving","It splits a commit into two smaller ones","It compares two files line by line","It undoes the last change"], 0, "With 1000 commits about ten tests are enough. It is the same idea as looking at the middle of the way."],
  ["m", "Why should you write the failing test before the repair?", ["Because tests may not be changed later","Because the repair is then unnecessary","Because the debugger needs a test","Because it shows that the test really catches this bug"], 3, "A test that was never red may test something else. Afterwards it guards against the same mistake."],
  ["o", `def fee(days):
    return (days - 3) * 20
print([fee(d) for d in (5, 1, 3)], sum(fee(d) for d in (5, 1, 3)))`, ["[40, 0, 0] 40","[40, -40, 0] 0","[40, 40, 0] 80","[100, 20, 60] 180"], 1, "The negative fee hides the positive one in the sum. Looking at the single values shows it at once."],
  ["o", `days, cost = 1, -40
print(f"{days=} {cost=}")`, ["1 -40","days cost","days=1 cost=-40","{days=1} {cost=-40}"], 2, "The equals sign in an f-string shows the expression and its `repr`. It is made for quick looks."],
  ["o", `def inner(x):
    return 10 / x
def outer(y):
    return inner(y - 2)
try:
    outer(2)
except ZeroDivisionError as e:
    tb, names = e.__traceback__, []
    while tb:
        names.append(tb.tb_frame.f_code.co_name)
        tb = tb.tb_next
print(names[1:])`, ["['outer', 'inner']","['inner', 'outer']","['inner']","['outer']"], 0, "The traceback goes from the oldest frame to the place of the error, exactly as it is printed."],
  ["o", `def f(a):
    b = a * 2
    return b / 0
try:
    f(4)
except ZeroDivisionError as e:
    tb = e.__traceback__.tb_next
    print(sorted(tb.tb_frame.f_locals.items()))`, ["[]","[('a', 4)]","[('b', 8)]","[('a', 4), ('b', 8)]"], 3, "The frame of the failed call still has its local names. This is what post-mortem debugging shows."],
  ["o", `import sys
calls = []
old = sys.breakpointhook
sys.breakpointhook = lambda *a, **k: calls.append("stop")
for d in (5, 1, 0):
    if d < 3:
        breakpoint()
sys.breakpointhook = old
print(calls)`, ["['stop']","['stop', 'stop']","['stop', 'stop', 'stop']","[]"], 1, "`breakpoint()` calls `sys.breakpointhook`, which editors replace. The condition is true for 1 and 0."],
  ["o", `rows = (r for r in [3, 4, 5])
print(list(rows), end=" ")
print(sum(rows))`, ["[3, 4, 5] 12","[3, 4, 5] TypeError","[3, 4, 5] 0","[] 12"], 2, "Looking at the generator has used it up. In the debugger this happens with `p list(rows)`."],
  ["o", `try:
    try:
        {}["price"]
    except KeyError as e:
        raise ValueError("no price") from e
except ValueError as e:
    print(type(e.__cause__).__name__, "|", e)`, ["KeyError | no price","ValueError | no price","NoneType | no price","KeyError | 'price'"], 0, "`from` keeps the first error as the cause. The traceback shows both, and the upper one is where it began."],
  ["o", `try:
    try:
        int("x")
    except ValueError:
        {}["a"]
except KeyError as e:
    print(type(e.__context__).__name__, e.__cause__)`, ["KeyError None","NoneType None","ValueError invalid literal","ValueError None"], 3, "A new error while handling the first keeps it in `__context__`. The traceback then says “During handling of the above exception”."],
  ["o", `def f():
    x = 1
    try:
        return x
    finally:
        x = 5
        print("cleanup", end=" ")
print(f())`, ["cleanup 5","cleanup 1","1 cleanup","cleanup None"], 1, "The value to return was fixed before `finally` ran. Stepping with `n` shows this order very nicely."],
  ["o", `def total(loans):
    result = 0
    for d in loans:
        result = max(0, d - 3) * 20
    return result
print(total([5, 1, 10]))`, ["180","40","140","0"], 2, "`=` instead of `+=`: only the last book counts. At a stop in the second round `result` would be 0 instead of 40."],
  ["o", `import bdb, pdb
print(issubclass(pdb.Pdb, bdb.Bdb), callable(breakpoint))`, ["False True","True False","True True","False False"], 2, "`pdb` is an ordinary class of the standard library on top of `bdb`. So editors can build their own debuggers in the same way."],
  ["o", `def find(values, bad):
    lo, hi, looks = 0, len(values), 0
    while lo < hi:
        mid = (lo + hi) // 2
        looks += 1
        if bad(values[mid]):
            hi = mid
        else:
            lo = mid + 1
    return lo, looks
print(find(list(range(1000)), lambda v: v >= 700))`, ["(700, 10)","(700, 700)","(699, 10)","(700, 1000)"], 0, "Halving finds the first wrong one among 1000 with 10 looks. `git bisect` works like this with commits."],
  ["t", "How do you proceed when a function returns a wrong number without an error message?", "I look for the smallest input that shows it and write down what I expect. Then I stop in the middle of the calculation, with a breakpoint or a print, and decide whether the values are still right there. If they are, I look later, otherwise earlier. When I have found the first wrong value, I understand why it arises, write a failing test and repair the cause, not the place where it became visible."],
  ["t", "When do you use print, when logging and when a debugger?", "`print` with `f\"{x=}\"` is good for one quick question in a small program. A debugger is right when I do not yet know what to ask: I look at many values and at the callers without a new start. Logging is for everything that I cannot watch, such as production or errors at night, and it stays in the code with levels. For problems of timing a log is better too, because a stop changes the order."],
  ["t", "Explain `n`, `s`, `r` and `u` to someone who has never used pdb.", "`n` carries out the current line completely and stops at the next. `s` does the same but goes into a function that is called in it. `r` lets the program run to the end of the current function. `u` moves nothing: it only shows the frame of the caller, so that I see its names and the line of the call. `d` leads back. The buttons step over, step into and step out in the editor are the first three."],
  ["t", "What is post-mortem debugging and how do you start it?", "An uncaught exception carries a traceback, and this keeps the frames with all local names. So the state at the crash can be examined although the program has ended. `python -m pdb script.py` opens the prompt by itself at an uncaught error, `pdb.pm()` does it at the interactive prompt, `%debug` in IPython and `pytest --pdb` in tests. I can look and go up and down, but not continue."],
  ["t", "A bug appears only in production. What are your options?", "First I look at the logs, with a request identifier, the version and the input, and try to repeat it locally with the same data. If that fails, I compare the environments: version, settings, amount of data, load. I add precise log lines at the suspicious place and release them. Since Python 3.14 I can also attach to the process for a moment, or take the stacks with a sampling profiler. Changing things on suspicion comes last."],
  ["t", "Why should `breakpoint()` never be committed, and how do you prevent it?", "In a server the process would stop in the middle of a request and wait for input that never comes; without a terminal pdb ends with an error. Ruff has the rule T100 for it, which runs in the pre-commit hook and in the pipeline. `PYTHONBREAKPOINT=0` in the production environment is an additional safety net. In the editor I prefer red points, because they are not in the source text at all."],
  ["t", "What does attaching with `python -m pdb -p PID` make possible, and what are its limits?", "Since 3.14 I can open a debugger inside a running process without having prepared it, for example when a service hangs. I see where it is and which values it has. The version must be the same on both sides, and I need rights to the process. The program stands still meanwhile. If it is blocked in C code or waiting for the network, the prompt appears only when the next Python instruction runs. The feature can be switched off."],
  ["t", "Why can observing a program change its behaviour? Give examples.", "A stop changes the timing: threads run in a different order, timeouts expire, a lock is held longer. An expression at the prompt can also change objects: `list(rows)` uses up a generator, a property may load data, a lazy query goes to the database. And printing in a loop makes it slower. So I look with as little effect as possible, for example with a log point, and I am suspicious if the error disappears."],
  ["t", "How do conditional breakpoints work, and what do they cost?", "A breakpoint gets an expression, for example `b fee, days < 3`. At each pass the debugger calculates it in the frame of the function and stops only if it is true. So I land directly at the strange case among thousands. The cost is one calculation per pass, which can be felt in very hot code. Then I write the condition as an `if` with `breakpoint()` into the code, or I reduce the data first."],
  ["t", "What do you do after the bug has been found and repaired?", "The smallest case stays as a test, which was red before the repair and is green after it. I look for the same pattern in other places, because a mistake rarely comes alone. I ask why it was not noticed earlier: a missing test, an unclear name, an error that was swallowed. If users were affected, the wrong data must be corrected as well. In the commit message I explain the cause and not only the change."],
  ["c", "The fee, repaired", "Write `fee(days)` and `total(loans)`. Each day costs 20 cents, the first three are free, and a fee is never negative. A negative number of days raises `ValueError`.", `def fee(days):
    return (days - 3) * 20

def total(loans):
    return sum(fee(days) for days in loans)`, `assert fee(5) == 40
assert fee(1) == 0, "unused free days give no money back"
assert fee(3) == 0
assert total([5, 1, 10]) == 180
assert total([]) == 0
try:
    fee(-1)
except ValueError:
    pass
else:
    raise AssertionError("negative days")`, `def fee(days):
    if days < 0:
        raise ValueError("days must not be negative")
    return max(0, days - 3) * 20

def total(loans):
    return sum(fee(days) for days in loans)`],
  ["c", "Where did it break?", "Write `crash_site(func, *args)`. It calls the function. Without an exception it returns None. Otherwise it returns a tuple: name of the function in which the error arose, and a dictionary with its local names at that moment.", `def crash_site(func, *args):
    try:
        func(*args)
    except Exception as e:
        return func.__name__, {}`, `def half(n):
    rest = n % 2
    return n / 0 if rest else n // 2
def run(values):
    return [half(v) for v in values]
assert crash_site(run, [2, 4]) is None
assert crash_site(run, [2, 5]) == ("half", {"n": 5, "rest": 1}), crash_site(run, [2, 5])
assert crash_site(half, 3) == ("half", {"n": 3, "rest": 1})`, `def crash_site(func, *args):
    try:
        func(*args)
    except Exception as e:
        tb = e.__traceback__
        while tb.tb_next:
            tb = tb.tb_next
        return tb.tb_frame.f_code.co_name, dict(tb.tb_frame.f_locals)
    return None`],
  ["c", "Halve the way", "Write `first_bad(versions, is_bad)`. From some place on all versions are bad, before that all are good. Return the first bad one or None. With 1000 versions `is_bad` may be called at most 11 times.", `def first_bad(versions, is_bad):
    for v in versions:
        if is_bad(v):
            return v
    return None`, `calls = []
def bad(v):
    calls.append(v)
    return v >= 700
assert first_bad(list(range(1000)), bad) == 700
assert len(calls) <= 11, f"{len(calls)} calls"
assert first_bad([1, 2, 3], lambda v: False) is None
assert first_bad([1, 2, 3], lambda v: True) == 1
assert first_bad([], bad) is None`, `def first_bad(versions, is_bad):
    lo, hi = 0, len(versions)
    while lo < hi:
        mid = (lo + hi) // 2
        if is_bad(versions[mid]):
            hi = mid
        else:
            lo = mid + 1
    return versions[lo] if lo < len(versions) else None`],
],
/* == end debugging-pdb == */
/* == style-ruff == */
'style-ruff': [
  ["m", "Which of these can a formatter do for you?", ["Find a better name for `data`","Bring all line breaks and quotes into one style","Remove a variable that is never used","Correct a wrong discount"], 1, "It changes only the look. Unused variables are a matter for the linter, names and rules for people."],
  ["m", "Why does `ruff format` not change the behaviour of a program?", ["It works on a copy and never on the file itself","It runs the tests after each change","It changes only comments","The syntax tree is the same before and after"], 3, "Spaces and line breaks inside brackets do not appear in the tree. So the bytecode does the same."],
  ["m", "A linter reports a mistake in a function that no test calls. How is this possible?", ["It reads the source text and need not run it","It calls all functions with random values","It asks the type checker for the values","It reads the log of the last run"], 0, "It walks through the syntax tree. Therefore it also reaches lines that are never carried out."],
  ["m", "Ruff reports `B006` for `def add(x, order=[])`. What is the danger?", ["An empty list is slower than None","The parameter can no longer be named in a call","All calls without an argument share the same list","The list is copied at every call"], 2, "The default value is created once, when `def` runs. The next call finds the entries of the last one."],
  ["m", "Which mistake does neither a formatter nor a linter find?", ["An import that is not used","A discount that starts at six drinks and not at five","A name that was never defined","A comparison of a number with `is`"], 1, "It is good code for the wrong rule. Only a test or a person knows what was intended."],
  ["m", "What belongs in the first line of a docstring?", ["The name of the author and the date","A list of all parameters with their types","The history of the changes","A short sentence that says what the function does"], 3, "Help and editors often show only this line. Details follow after an empty line, history belongs in Git."],
  ["m", "Which comment helps the reader most?", ["`# The partner counts days from 1, we count from 0`","`# increase i by 1`","`# loop over all drinks`","`# function to add a drink`"], 0, "It explains a reason that is not visible in the code. The others repeat what stands there anyway."],
  ["m", "PEP 8 and the habit of an old project contradict each other. What does PEP 8 itself recommend?", ["To rewrite the project at once","To mix both styles, new code after PEP 8","To stay consistent within the project","To ask the Python core team"], 2, "The guide calls consistency within a project more important. A change of style is a decision for the whole code."],
  ["m", "What is the disadvantage of a bare `# noqa`?", ["It is slower than one with a code","It also hides future mistakes in this line","It works only in the first line of a file","It must be renewed with every version"], 1, "With `# noqa: F401` only this one rule is silent. A reason behind it helps the next reader."],
  ["m", "Why should the version of Ruff be fixed in the project?", ["Older versions are faster","Only fixed versions can format","The licence demands it","New versions bring new rules and could turn the pipeline red"], 3, "Then the update is a small change of its own and does not surprise someone who is working on something else."],
  ["m", "In the pipeline `ruff format --check` ends with an error. What does it mean?", ["At least one file does not have the agreed format","The files were formatted, and one had an error","The code contains an unused import","The tests have to run again"], 0, "`--check` changes nothing. Format locally and commit again."],
  ["m", "What do you do with a repair that Ruff calls unsafe?", ["Never use it, it destroys the file","Use it only on Fridays","Look at the diff, because the behaviour may change","Switch off the rule"], 2, "In rare cases the meaning changes, or a comment is lost. A look and the tests show whether it fits here."],
  ["m", "An `import drinks` is reported as unused, but it registers the drinks. What is right?", ["Delete it, the linter is always right","Keep it with `# noqa: F401` and a reason","Use the name once in a `print`","Switch off all rules for this file"], 1, "The import has an effect that the linter cannot see. The reason keeps the next person from deleting it."],
  ["m", "An old project gives 4000 finds. What is the best start?", ["Repair all in one large change","Switch the linter off until the next version","Ask everyone to repair 100 a day","One commit with only the format, then a few important rules"], 3, "Small steps can be checked, and other work goes on. New code should be clean from the first day."],
  ["m", "What is `.git-blame-ignore-revs` for?", ["`git blame` skips the listed commits, such as a big formatting","It lists people whose changes are not shown","It prevents commits without tests","It deletes old commits from the history"], 0, "Otherwise the formatting commit would appear as the author of nearly every line."],
  ["m", "Which name follows PEP 8 and says the most?", ["`getData`","`l2`","`unpaid_orders`","`Process_List`"], 2, "Small letters with underscores, a plural for a list, and the content is clear. No tool can judge the last point."],
  ["m", "Ruff suggests syntax that your oldest supported Python does not know. What is wrong?", ["The formatter is switched off","`requires-python` or `target-version` is wrong","The file has too many lines","Ruff supports only the newest version"], 1, "From this entry Ruff takes which modern forms are allowed. It should name the oldest version that you support."],
  ["m", "Which tool notices that `price` may be None in `price * 3`?", ["The formatter","The import sorter","The spelling checker","The type checker"], 3, "mypy or Pyright follow the types of values through functions. A linter mostly knows patterns inside one file."],
  ["m", "Where can a check not be skipped by anyone?", ["In the pipeline, before the merge","In the editor of each person","In the hook before the commit","In the documentation of the project"], 0, "Editors are set up differently, and a hook can be left out with `--no-verify`. The pipeline is the rule."],
  ["m", "What is a good reason to use several quotes, line lengths and import orders in one team?", ["It shows who wrote which part","It makes the code run on more versions","There is none; agree once and let a tool do it","It keeps the reviewers awake"], 2, "Every difference costs attention and enlarges the changes. The choice itself is not important."],
  ["o", `def add(drink, order=[]):
    order.append(drink)
    return order
add("tea")
print(add("cocoa"), add("milk", []))`, ["['cocoa'] ['milk']","['tea', 'cocoa'] ['milk']","['tea', 'cocoa'] ['tea', 'cocoa', 'milk']","['cocoa'] ['cocoa', 'milk']"], 1, "Both calls without a list share the default value. A list that is handed over is independent."],
  ["o", `def add(drink, order=None):
    if order is None:
        order = []
    order.append(drink)
    return order
add("tea")
print(add("cocoa"), add.__defaults__)`, ["['tea', 'cocoa'] (None,)","['cocoa'] ([],)","['cocoa'] ()","['cocoa'] (None,)"], 3, "None cannot be changed. The new list is created in the body, at every call."],
  ["o", `import ast
a = ast.dump(ast.parse("x = f(1,2)"))
b = ast.dump(ast.parse("x = f(\\n    1,\\n    2,\\n)  # call"))
c = ast.dump(ast.parse("x = f(2, 1)"))
print(a == b, a == c)`, ["True False","True True","False False","False True"], 0, "Line breaks, a last comma in a call and comments do not change the tree. The order of the arguments does."],
  ["o", `def area(w, h):
    """Return the area.

    Both values in metres.
    """
    return w * h
print(area.__doc__.splitlines()[0], "|", len(area.__doc__.splitlines()))`, ["Return the area. | 1","area | 3","Return the area. | 3","None | 0"], 2, "The sentence, the empty line and the details. Since 3.13 the compiler removes the indentation; before, the last line with only spaces counted as a fourth."],
  ["o", `def f():
    # adds tea
    return "tea"
def g():
    "adds tea"
    return "tea"
print(f.__doc__, g.__doc__)`, ["adds tea adds tea","None adds tea","None None","# adds tea adds tea"], 1, "A comment is gone after the translation. Only a text as the first statement becomes the docstring."],
  ["o", `import ast
tree = ast.parse("import os\\nimport json\\nprint(json.dumps(1))")
names = {n.id for n in ast.walk(tree) if isinstance(n, ast.Name)}
print([a.name for n in ast.walk(tree) if isinstance(n, ast.Import) for a in n.names if a.name not in names])`, ["['json']","['os', 'json']","[]","['os']"], 3, "`json` appears as a name in the call, `os` nowhere. This is the idea behind the rule F401."],
  ["o", `import keyword
for n in ("drink", "class", "2nd", "_x"):
    print(int(n.isidentifier() and not keyword.iskeyword(n)), end=" ")`, ["1 0 0 1","1 1 0 1","1 0 1 1","1 0 0 0"], 0, "`class` is a reserved word, and a name must not begin with a digit. A leading underscore is allowed and means internal."],
  ["o", `import re
def snake(name):
    return re.sub(r"(?<!^)(?=[A-Z])", "_", name).lower()
print(snake("addDrink"), snake("CoffeeOrder"), snake("total"))`, ["adddrink coffeeorder total","add_drink _coffee_order total","add_drink coffee_order total","add_Drink Coffee_Order total"], 2, "Before each capital letter that is not at the beginning an underscore is inserted. Then everything becomes small."],
  ["o", `drinks = [
    "tea",
    "cocoa"
    "milk",
]
print(len(drinks), drinks[-1])`, ["3 milk","2 cocoamilk","2 milk","SyntaxError"], 1, "A comma is missing after \"cocoa\". Two texts next to each other become one, and no error appears. A formatter makes this easier to see."],
  ["o", `def total(prices):
    s = sum(prices)
    if len(prices) > 5:
        s = s * 90 // 100
    return s
print(total([280] * 5), total([280] * 6))`, ["1260 1512","1400 1680","1260 1680","1400 1512"], 3, "Clean code, but five drinks get no discount. No linter knows that the rule was “from five on”."],
  ["o", `class Order:
    total_cents = 0
    def add(self, cents):
        self.totl_cents = self.total_cents + cents
o = Order()
o.add(280)
print(o.total_cents)`, ["0","280","AttributeError","None"], 0, "The typing mistake creates a new attribute. Python accepts it; a type checker or `__slots__` would notice it."],
  ["o", `from ast import literal_eval
order = ["tea" , 'cocoa',
   "milk" ]
print(repr(order), literal_eval(repr(order)) == order)`, ["[\"tea\", 'cocoa', \"milk\"] True","['tea', 'cocoa', 'milk'] False","['tea', 'cocoa', 'milk'] True","[tea, cocoa, milk] False"], 2, "The kind of quotes in the source is not stored. So a formatter may choose one kind for all."],
  ["t", "What is the difference between a formatter, a linter and a type checker?", "The formatter changes only the look, such as spaces and line breaks; the syntax tree stays the same. The linter searches the tree for known patterns that are often mistakes, for example an unused import or a changeable default value. The type checker follows types through calls and notices that a value can be None or a text. All three work without running the program, and none of them replaces tests, which check the behaviour."],
  ["t", "How do you introduce Ruff in a large old code base?", "First I format everything in a commit that contains nothing else, enter it in `.git-blame-ignore-revs` and choose a time with few open branches. Then I switch on a small set of rules that find real mistakes and repair these. The remaining places can be marked with `--add-noqa`, so that new code must be clean at once. More groups follow step by step. The version is fixed, and the pipeline checks every change."],
  ["t", "What makes a good name? Give examples.", "It says what the thing is or does, in the language of the subject, without looking at the body. Lists have a plural, `unpaid_orders`; conditions are questions, `is_paid`; units are included, `timeout_seconds`. General words such as `data`, `info` or `manager` say little. The length fits the distance: `i` is fine in a two-line loop, not as a module variable. If I cannot find a name, the function perhaps does two things."],
  ["t", "When do you write a comment and when a docstring?", "A docstring is for people who call the function: what it does, special cases, errors, units. It is visible in `help()` and in the editor. A comment is for people who change the code and explains why something unusual was done, for example because of a mistake in a foreign interface, best with a link. What the code does I try to say through names and small functions, because such comments get old without anyone noticing."],
  ["t", "A colleague silences many warnings with `# noqa`. How do you react?", "I ask about the reasons, because there are two possibilities. Either the rule does not fit our code; then it should be switched off for all in the settings, visibly and after a decision. Or real problems are being hidden; then we repair them. For single exceptions we agree on the code of the rule and a short reason. Ruff can report comments without a code and those that are no longer needed."],
  ["t", "Why is a mutable default argument dangerous, and how do tools and people prevent it?", "The default value is created once when the function is defined and kept in `__defaults__`. All calls without this argument share it, so changes remain visible in the next call, even for another user of the server. The usual way is None as the default and a new list in the body. Ruff reports the pattern as B006. In the review one still looks for its relatives, such as a list as a class attribute."],
  ["t", "What do you look at in a code review when formatting and linting are automated?", "First whether the change solves the right problem, including the borders such as zero, one and exactly the limit. Then whether the names are true and the parts are cut sensibly, whether errors are handled and not swallowed, and whether tests would notice a mistake. I also think of security and of the data that already exists. About spaces and quotes I say nothing any more; if something bothers me there, I change the settings."],
  ["t", "Where do you run checks: in the editor, in a hook or in the pipeline?", "In all three, with the same settings from `pyproject.toml`. The editor gives an answer while typing. The hook before the commit catches forgotten things within a second and only for the changed files. The pipeline is binding, since a hook can be skipped and not everyone has set up the editor. What takes long, such as the type check of the whole project and the tests, I leave to the pipeline."],
  ["t", "Is 100 % agreement with PEP 8 a sign of good code?", "No. It shows that the look is consistent, which makes reading easier. A program can follow every rule and still be wrong, slow or badly divided. PEP 8 says itself that one should not follow it blindly if readability suffers or the surrounding code does it differently. I use the guide as a common basis that a tool applies, and spend my attention on names, structure and tests."],
  ["t", "What is a safe and what an unsafe fix in Ruff?", "A safe fix keeps the meaning of the program, for example removing an unused import or sorting the imports. An unsafe one could change the behaviour in special cases or lose a comment. The usual example is `list(x)[0]`, replaced by `next(iter(x))`: for an empty input a different exception comes. `--fix` makes only the safe ones. The others I request with `--unsafe-fixes`, read the diff and run the tests."],
  ["c", "Repair the order", "Write `add_drink(drink, order=None)`. It appends the drink to the order and returns it. Without an order a new one is created at each call. A given list, also an empty one, is changed itself.", `def add_drink(drink, order=[]):
    order.append(drink)
    return order`, `assert add_drink("tea") == ["tea"]
assert add_drink("cocoa") == ["cocoa"], "a new order for each guest"
mine = []
assert add_drink("milk", mine) is mine, "an empty list was given, so use it"
assert mine == ["milk"]
assert add_drink("tea", mine) == ["milk", "tea"]`, `def add_drink(drink, order=None):
    if order is None:
        order = []
    order.append(drink)
    return order`],
  ["c", "Find shared default values", "Write `shared_defaults(source)`: a sorted list of the names of all functions that have a list, dictionary or set literal as a default value. Also look at keyword-only parameters. Use `ast` and do not run the text.", `import ast

def shared_defaults(source):
    return [n.name for n in ast.parse(source).body if isinstance(n, ast.FunctionDef) and n.args.defaults]`, `assert shared_defaults("def f(a, b=[]): pass") == ["f"]
assert shared_defaults("def f(a=None, b=1): pass") == [], "None and numbers are fine"
assert shared_defaults("def b(*, x={}): pass\\ndef a(x={1}): pass") == ["a", "b"], "keyword-only as well, sorted"
assert shared_defaults("class C:\\n    def m(self, x=[]): pass") == ["m"], "methods too"
assert shared_defaults("async def g(x=[]): pass") == ["g"]`, `import ast

def shared_defaults(source):
    found = []
    for n in ast.walk(ast.parse(source)):
        if isinstance(n, (ast.FunctionDef, ast.AsyncFunctionDef)):
            values = n.args.defaults + [d for d in n.args.kw_defaults if d is not None]
            if any(isinstance(d, (ast.List, ast.Dict, ast.Set)) for d in values):
                found.append(n.name)
    return sorted(found)`],
  ["c", "Same meaning?", "Write `same_code(a, b)`. It returns True if two source texts differ only in their look: spaces, line breaks, comments, kinds of quotes. If one of them is not valid Python, raise `ValueError`.", `def same_code(a, b):
    return a.replace(" ", "") == b.replace(" ", "")`, `assert same_code("x=1", "x = 1  # one")
assert same_code("f('a')", 'f(\\n    "a",\\n)')
assert not same_code("x = 'a b'", "x = 'ab'"), "spaces inside a text count"
assert not same_code("x = 1", "x = 2")
try:
    same_code("x = (", "x = 1")
except ValueError as e:
    assert type(e) is ValueError
else:
    raise AssertionError("not valid Python")`, `import ast

def same_code(a, b):
    try:
        return ast.dump(ast.parse(a)) == ast.dump(ast.parse(b))
    except SyntaxError as e:
        raise ValueError("not valid Python") from e`],
],
/* == end style-ruff == */
};
