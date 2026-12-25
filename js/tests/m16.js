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
};
