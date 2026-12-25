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
};
