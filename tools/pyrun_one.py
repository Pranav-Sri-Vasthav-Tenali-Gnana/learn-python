"""Runs one program like the browser playground does (top-level await allowed). Used by verify-python.mjs.
stdin: JSON {"code": ..., "tests": ...}. stdout: the program's output. Exit code 0, 1 = program failed, 3 = tests failed."""
import ast, asyncio, inspect, json, sys, traceback, types

job = json.loads(sys.stdin.buffer.read().decode("utf-8"))
sys.stdout.reconfigure(encoding="utf-8", newline="\n")
sys.stderr.reconfigure(encoding="utf-8", newline="\n")
main = types.ModuleType("__main__")       # so dataclasses, pickle and typing find the names
sys.modules["__main__"] = main

def execute(source, name):
    code = compile(source, name, "exec", flags=ast.PyCF_ALLOW_TOP_LEVEL_AWAIT, dont_inherit=True)
    if code.co_flags & inspect.CO_COROUTINE:
        asyncio.run(eval(code, main.__dict__))
    else:
        exec(code, main.__dict__)

for part, failed in (("code", 1), ("tests", 3)):
    if not job.get(part):
        continue
    try:
        execute(job[part], f"<{part}>")
    except BaseException as e:
        if isinstance(e, SystemExit) and part == "code" and not e.code:
            continue
        sys.stdout.flush()
        print("".join(traceback.format_exception_only(e)).strip().splitlines()[-1] if part == "code"
              else "".join(traceback.format_exception(e))[-300:], file=sys.stderr)
        sys.exit(failed)
