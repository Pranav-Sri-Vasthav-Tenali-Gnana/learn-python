// Guided projects: several files and a main program in one string that Python can run. Shared by the browser (js/projects.js)
// and the checks in Node (tools/verify-projects.mjs), so both run exactly the same.
// A code task: the reader's code becomes the file `at`; the hidden tests are check_task.py and end with “ALL n TESTS PASSED”.
export const PASS = /ALL \d+ TESTS PASSED/;
export const CHECKS = `import sys
passed = 0
def check(ok, what):
    global passed
    if not ok:
        sys.exit("Test failed: " + what)
    passed += 1
def same(got, want, what):
    check(got == want, f"{what}\\n  expected: {want!r}\\n  got:      {got!r}")
def fails(kind, call, what):
    """call() has to raise kind; gives the exception back."""
    try:
        got = call()
    except kind as error:
        check(True, what)
        return error
    except Exception as error:
        sys.exit(f"Test failed: {what}\\n  expected: {kind.__name__}\\n  got:      {type(error).__name__}: {error}")
    sys.exit(f"Test failed: {what}\\n  expected: {kind.__name__}\\n  got:      {got!r}, no exception")
`;
export const testsFile = tests => ({ name: 'check_task.py', src: `${CHECKS}\n${tests.trim()}\n\nprint("ALL", passed, "TESTS PASSED")\n` });
// JSON is valid Python for a list of strings (only \\uXXXX pairs and ordinary escapes occur)
const lit = x => JSON.stringify(x).replace(/[\u007f-\uffff]/g, c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));
// files: [{ name, src }]; main: the name of the file to start. A surrogate pair (emoji) needs the detour over json.
export function bundle(files, main) {
  const tops = new Set(files.flatMap(f => f.name.replace(/^src\//, '').split(/[/.]/)[0]));
  const used = [...new Set(files.flatMap(f => [...f.src.matchAll(/^\s*(?:from|import)\s+([a-zA-Z_]\w*)/gm)].map(m => m[1])))].filter(m => !tops.has(m) && m !== '__future__');
  return `import json, os, sys, tempfile, traceback, runpy
if 0:      # the browser loads what it finds in import lines
${used.map(m => '    import ' + m).join('\n') || '    pass'}
def _start():
    files = json.loads(${lit(JSON.stringify(files.map(f => [f.name, f.src])))})
    here = os.getcwd()
    root = os.path.realpath(tempfile.mkdtemp(prefix="project_"))
    for name, text in files:
        path = os.path.join(root, *name.split("/"))
        os.makedirs(os.path.dirname(path), exist_ok=True)
        with open(path, "w", encoding="utf-8", newline="\\n") as f:
            f.write(text)
    for name in [m for m in sys.modules if m.split(".")[0] in ${lit([...tops])}]:
        del sys.modules[name]
    old = sys.path[:]
    sys.path[:0] = [root, os.path.join(root, "src")]
    os.chdir(root)
    sys.dont_write_bytecode = True
    try:
        runpy.run_path(os.path.join(root, *${lit(main)}.split("/")), run_name="__main__")
    except SystemExit as stop:
        if isinstance(stop.code, str):
            print(stop.code)
    except BaseException as error:
        kind = traceback.TracebackException.from_exception(error)
        kept = [s for s in kind.stack if s.filename.startswith(root)]
        for s in kept[-3:]:
            print(f"{os.path.relpath(s.filename, root).replace(os.sep, '/')}, line {s.lineno}, in {s.name}: {s.line}")
        print("".join(kind.format_exception_only()).strip().replace(root + os.sep, ""))
    finally:
        os.chdir(here)
        sys.path[:] = old
        import shutil
        shutil.rmtree(root, ignore_errors=True)
_start()
`;
}
