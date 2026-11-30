// Python source of the tracer used by the visualizer (runs inside the Pyodide worker).
self.VIZ_PY = String.raw`
import sys, types, io, json
def __viz_run(src, max_steps=500):
    steps, out = [], io.StringIO()
    g = {'__name__': '__main__'}
    PRIM = (int, float, bool, type(None), complex)
    def ser(o, heap):
        # Inspecting a value must never crash the trace (dead weakref proxies, broken __repr__, odd proxies).
        try:
            return _ser(o, heap)
        except Exception as e:
            key = str(id(o))
            heap[key] = {'t': type(o).__name__, 'k': 'val', 'repr': '<cannot inspect: %s>' % type(e).__name__}
            return {'ref': key}
    def _ser(o, heap):
        if isinstance(o, PRIM) or (isinstance(o, str) and len(o) <= 40):
            return {'v': repr(o)}
        key = str(id(o))
        if key in heap:
            return {'ref': key}
        heap[key] = None
        if isinstance(o, (list, tuple, set, frozenset)):
            seq = list(o)
            heap[key] = {'t': type(o).__name__, 'k': 'seq', 'items': [ser(x, heap) for x in seq[:12]], 'more': max(0, len(seq) - 12)}
        elif isinstance(o, dict):
            it = list(o.items())
            heap[key] = {'t': 'dict', 'k': 'map', 'items': [[ser(a, heap), ser(b, heap)] for a, b in it[:12]], 'more': max(0, len(it) - 12)}
        elif isinstance(o, (types.FunctionType, types.MethodType)):
            fn = o.__func__ if isinstance(o, types.MethodType) else o
            cells = []
            for name, c in zip(fn.__code__.co_freevars, fn.__closure__ or ()):
                try:
                    cells.append([name, ser(c.cell_contents, heap)])
                except ValueError:
                    cells.append([name, {'v': '<empty>'}])
            co = fn.__code__
            heap[key] = {'t': 'bound method' if fn is not o else 'function', 'k': 'fn', 'name': fn.__qualname__, 'params': list(co.co_varnames[:co.co_argcount + co.co_kwonlyargcount]), 'cells': cells}
        elif isinstance(o, type):
            attrs = [[k, ser(v, heap)] for k, v in o.__dict__.items() if not (k.startswith('__') and k.endswith('__'))]
            heap[key] = {'t': 'class', 'k': 'cls', 'name': o.__name__, 'bases': [b.__name__ for b in o.__bases__], 'items': attrs[:12]}
        elif isinstance(o, types.GeneratorType):
            fr = o.gi_frame
            heap[key] = {'t': 'generator', 'k': 'gen', 'name': o.__name__, 'line': fr.f_lineno if fr else None, 'state': 'suspended' if fr else 'finished'}
        elif isinstance(o, str):
            heap[key] = {'t': 'str', 'k': 'val', 'repr': repr(o)[:80]}
        elif hasattr(o, '__dict__') and not isinstance(o, types.ModuleType):
            heap[key] = {'t': type(o).__name__, 'k': 'obj', 'items': [[k, ser(v, heap)] for k, v in list(vars(o).items())[:12]]}
        else:
            heap[key] = {'t': type(o).__name__, 'k': 'val', 'repr': repr(o)[:80]}
        return {'ref': key}
    def snap(frame, event, arg):
        heap, frames, stack, f = {}, [], [], frame
        while f is not None:
            if f.f_code.co_filename == '<viz>':
                stack.append(f)
            f = f.f_back
        for fr in reversed(stack):
            mod = fr.f_code.co_name == '<module>'
            loc = fr.f_globals if mod else fr.f_locals
            vs = [[k, ser(v, heap)] for k, v in list(loc.items()) if not k.startswith('__') and type(v) is not types.ModuleType]
            frames.append({'name': 'Global frame' if mod else fr.f_code.co_qualname if hasattr(fr.f_code, 'co_qualname') else fr.f_code.co_name, 'vars': vs})
        st = {'line': frame.f_lineno, 'ev': event, 'frames': frames, 'heap': heap, 'out': out.getvalue()}
        if event == 'return':
            st['ret'] = ser(arg, heap)
        if event == 'exception':
            st['exc'] = arg[0].__name__ + ': ' + str(arg[1])
        steps.append(st)
    def tracer(frame, event, arg):
        if frame.f_code.co_filename != '<viz>':
            return None
        if len(steps) >= max_steps:
            sys.settrace(None)
            raise RuntimeError('stopped after %d steps' % max_steps)
        if event in ('line', 'return', 'exception'):
            snap(frame, event, arg)
        return tracer
    err = None
    try:
        code = compile(src, '<viz>', 'exec')
    except SyntaxError as e:
        return json.dumps({'steps': [], 'error': 'SyntaxError: %s (line %s)' % (e.msg, e.lineno), 'out': ''})
    old = sys.stdout
    sys.stdout = out
    sys.settrace(tracer)
    try:
        exec(code, g)
    except Exception as e:
        err = type(e).__name__ + ': ' + str(e)
    finally:
        sys.settrace(None)
        sys.stdout = old
    return json.dumps({'steps': steps, 'error': err, 'out': out.getvalue()})
`;
