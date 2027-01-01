import { lesson } from '../mk.js';
// Module “Complete Design Patterns” "Complete Design Patterns", part C: behavioural patterns 1-6.
export default {
/* == dp-command == */
'dp-command': lesson({
  learn: ['Recognise invokers tightly coupled to the operations they trigger', 'Name the participants: Command, ConcreteCommand, Invoker, Receiver, Client', 'Implement execute/undo with history stacks and macro commands', 'Use functions, partials and dataclass messages as commands', 'Queue, log, retry and schedule commands safely (idempotency)', 'Recognise commands in task queues, executors, CLIs and LLM tool calls'],
  met: ['Coupling', 'Undo', 'Deferred'],
  boxes: [['client', 'Client', 'user', 'creates commands'], ['invoker', 'Invoker', 'play', 'button / queue'], ['command', 'Command', 'doc', 'execute() / undo()'], ['receiver', 'Receiver', 'server', 'does the work'], ['history', 'History', 'clock', 'undo / redo stacks']],
  steps: [
    { tag: 'PROBLEM', n: 'Coupled', h: 'Problem: triggers are welded to the operations they run',
      p: ['A text editor has a toolbar button, a menu item and a keyboard shortcut for “bold”. Each calls `editor.make_bold(selection)` directly. Now you need **undo**, a **macro** recorder, an audit **log** of actions, and the ability to **queue** some actions (export to PDF) to run later in a worker. None of that is possible while “the request” exists only as a direct method call that disappears once it runs.',
        'Backend systems have the same need: retries, scheduled jobs, background tasks and replaying actions all require the request to exist as **data**.'],
      c: ['warn', 'A direct method call cannot be undone, queued, logged, retried or replayed: it vanishes after running.'], bad: ['invoker', 'receiver'], f: [['invoker', 'receiver', 'bad', 'editor.make_bold()']], note: 'button.on_click = lambda: editor.make_bold(sel)   # no undo, no log, no queue', m: ['tight', 'none', 'impossible'] },
    { tag: 'CONCEPT', n: 'Intent', h: 'Intent: turn a request into an object',
      p: ['Command **encapsulates a request as an object**, letting you parameterise clients with different requests, **queue** or **log** requests, and support **undoable** operations. A command object bundles the receiver, the operation and its arguments behind a uniform `execute()` method (plus `undo()` when needed).',
        'The invoker (button, menu, scheduler, queue worker) only knows `command.execute()`. It does not know what the command does or which object does the work.'],
      c: ['key', 'A command bundles receiver + action + arguments behind execute(); invokers just call execute().'], on: ['command'], f: [['invoker', 'command', 'good', 'execute()'], ['command', 'receiver', 'good', 'action(args)']], note: 'cmd = BoldCommand(editor, selection)\nbutton.command = cmd; history.push(cmd)', m: ['loose', 'possible', 'possible'] },
    { tag: 'CONCEPT', n: 'Participants', h: 'Participants and collaborations',
      p: ['**Command**: interface with `execute()` (and often `undo()`). **ConcreteCommand**: binds a Receiver and an action, stores the arguments and whatever it needs to undo. **Client**: creates commands and sets their receivers. **Invoker**: asks the command to carry out the request (and may store it in a history). **Receiver**: knows how to perform the work.',
        'Collaboration: client creates `InsertText(editor, pos, "hi")` and hands it to the invoker; the invoker calls `execute()` and pushes it on the undo stack; `undo()` later calls the receiver’s inverse operation.'],
      c: ['tip', 'Client builds, Invoker triggers (and keeps history), Receiver works, Command connects them.'], on: ['client', 'invoker', 'command', 'receiver', 'history'], f: [['client', 'command', 'acc', 'creates'], ['invoker', 'command', 'good', 'execute()'], ['invoker', 'history', 'good', 'push']], note: 'Client → Command(receiver, args) → Invoker.run(cmd) → cmd.execute() → receiver.action()', m: ['loose', 'possible', 'possible'] },
    { tag: 'SOLUTION', n: 'Classic + undo', h: 'Classic implementation with undo and redo',
      p: ['`Command` (ABC) declares `execute()` and `undo()`. `InsertText(doc, pos, text)` inserts on execute and deletes the same range on undo. `DeleteText(doc, pos, length)` stores the **deleted text** during execute so undo can put it back. The invoker keeps two stacks: `run(cmd)` executes and pushes to `undo_stack` and clears `redo_stack`; `undo()` pops, undoes, pushes to `redo_stack`; `redo()` re-executes.',
        'Two strategies for undo: **inverse operations** (compact, but every command must know its inverse) and **snapshots** via Memento (simple, but memory-heavy). The Build-it tab uses inverse operations.'],
      c: ['key', 'Undo = inverse operation (store what you need during execute) or a snapshot (Memento).'], on: ['command', 'history'], f: [['history', 'command', 'good', 'pop → undo()']], note: 'def execute(self): self.removed = self.doc.text[self.pos:self.pos + self.n]; self.doc.delete(self.pos, self.n)\ndef undo(self): self.doc.insert(self.pos, self.removed)', m: ['loose', 'yes', 'possible'] },
    { tag: 'SOLUTION', n: 'Macros', h: 'Macro commands (Composite of commands)',
      p: ['A `MacroCommand(commands)` is itself a command: `execute()` runs each child in order and `undo()` undoes them in **reverse** order. Recording a macro is just appending executed commands to a list. This is the Composite pattern applied to commands.',
        'Transactions with all-or-nothing semantics use the same idea: if child 3 fails, undo children 2 and 1 and re-raise (a tiny compensating transaction).'],
      c: ['tip', 'Macro = composite command: execute in order, undo in reverse; roll back on failure.'], on: ['command'], note: 'class Macro(Command):\n    def execute(self): [c.execute() for c in self.cmds]\n    def undo(self): [c.undo() for c in reversed(self.cmds)]', m: ['loose', 'yes', 'possible'] },
    { tag: 'SOLUTION', n: 'Pythonic', h: 'Pythonic commands: callables and command messages',
      p: ['When you do not need undo, a command is just a **callable** with its arguments bound: `functools.partial(editor.insert, 0, "hi")` or a closure. Executors take exactly that: `executor.submit(fn, *args)`; `threading.Timer(5, fn, args)`; `atexit.register(fn)`; `sched.scheduler.enter(...)`.',
        'For queues and APIs, a command becomes a **message**: a frozen dataclass (`PlaceOrder(order_id, items)`) plus a **handler** registered for its type (`HANDLERS[type(cmd)](cmd)`), the “command bus” used in CQRS designs. Messages are serialisable, loggable and testable without the receiver.'],
      c: ['key', 'No undo needed → a callable/partial. Crossing process boundaries → a frozen dataclass message + handler.'], on: ['command', 'invoker'], note: '@dataclass(frozen=True)\nclass PlaceOrder:\n    order_id: str\n    items: tuple\nbus.dispatch(PlaceOrder("o-1", ("book",)))', m: ['loose', 'optional', 'yes'] },
    { tag: 'THEORY', n: 'Queues & retries', h: 'Theory: queued commands, retries and idempotency',
      p: ['Once commands are data, you can put them in a **queue** and run them in workers (Celery, RQ, Dramatiq tasks are commands: a task name plus serialised arguments). Queues deliver **at least once**, and failures trigger **retries**, so a command may run **twice**. Make handlers **idempotent**: carry an idempotency key or command id and record processed ids, or design operations so repeating them is harmless (“set status to paid” instead of “add 100”).',
        'Commands in queues must contain **ids and plain data**, not live objects (a database session or an ORM instance goes stale or cannot be serialised). Re-load fresh state in the handler.'],
      c: ['warn', 'Queued commands may run twice: make handlers idempotent and send ids + plain data, not live objects.'], on: ['invoker', 'command'], bad: [], note: 'send_invoice.delay(order_id=42)          # good: id, re-load in the worker\nsend_invoice.delay(order=order_instance)  # bad: stale/unserialisable', m: ['loose', 'optional', 'at least once'] },
    { tag: 'THEORY', n: 'Consequences', h: 'Consequences',
      p: ['Gains: **decouples** the object that invokes an operation from the one that performs it; commands are **first-class** (stored, passed, composed into macros); **undo/redo**, logging, auditing, queuing, scheduling and retrying become possible; **open/closed** for new commands.',
        'Costs: many small classes in the classic form; undo logic can be subtle (state captured at execute time, interactions between commands); and **external side effects** (sent emails, charged cards) cannot be undone, only **compensated** by another command.'],
      c: ['warn', 'Real-world side effects cannot be undone, only compensated (refund, apology email).'], on: ['command', 'history'], note: 'gain: decoupling, undo, queue, log, macros   ·   cost: classes, undo subtlety, irreversible side effects', m: ['loose', 'yes', 'yes'] },
    { tag: 'TRADE-OFF', n: 'Pitfalls', h: 'Pitfalls',
      p: ['**Undo that does not capture enough state** (a delete command that does not remember what it deleted). **Mutating a command after enqueueing it.** **Commands holding stale references** to receivers or data. **Non-idempotent retries** (double charges). **God commands** that contain business logic for many cases instead of delegating to receivers.',
        '**History growing without bound**: limit undo stacks (`collections.deque(maxlen=100)`), especially when commands hold snapshots.'],
      c: ['warn', 'Capture undo state at execute time, freeze queued commands, idempotent handlers, bounded history.'], bad: ['history'], note: 'undo_stack = collections.deque(maxlen=100)', m: ['loose', 'careful', 'careful'] },
    { tag: 'CASE', n: 'Real uses', h: 'Command in real code',
      p: ['**Task queues**: Celery `task.delay(...)`, RQ jobs. **concurrent.futures** `submit(fn, *args)`, `asyncio.loop.call_later`, `threading.Timer`, `sched`. **CLIs**: click/typer commands and Django management commands are command objects dispatched by name. **GUI frameworks**: Qt `QAction` and `QUndoCommand`/`QUndoStack`. **Databases**: migrations are commands with `upgrade`/`downgrade` (Alembic).',
        '**LLM tool calling**: the model returns a tool name plus JSON arguments: a command message your code validates and dispatches to a handler, logs, and may require approval for before executing.'],
      c: ['tip', 'Celery tasks, executor.submit, Alembic upgrade/downgrade, QUndoCommand, LLM tool calls.'], on: ['command', 'invoker', 'receiver'], note: 'tool_call = {"name": "refund", "args": {"order_id": "o-1"}}  → validate → TOOLS[name](**args)', m: ['loose', 'yes', 'yes'] },
    { tag: 'CASE', n: 'Compare', h: 'Command versus Strategy, Memento and Chain',
      p: ['**Strategy** objects encapsulate **how** to do one task (interchangeable algorithms for the same job); **Command** objects encapsulate **what** to do and **with what arguments**, so they can be stored and executed later. **Memento** stores the state needed to undo a command (snapshot undo). **Chain of Responsibility** passes command objects along handlers. **Composite** gives macro commands. **Prototype** can copy commands before placing them in history.',
        'Command and **Observer** meet in event-driven systems: commands express intent (“PlaceOrder”), events express facts (“OrderPlaced”) that observers react to.'],
      c: ['key', 'Strategy = how. Command = what + arguments, storable. Commands express intent; events express facts.'], on: ['command'], table: [['Pattern', 'Encapsulates'], ['Command', 'a request: action + receiver + args'], ['Strategy', 'an interchangeable algorithm'], ['Memento', 'state for restoring (snapshot undo)'], ['Event (Observer)', 'a fact that already happened']], note: 'PlaceOrder (command, may fail) → OrderPlaced (event, a fact)', m: ['loose', 'yes', 'compare'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: Command',
      table: [['Aspect', 'Summary'], ['Intent', 'encapsulate a request as an object'], ['Participants', 'Command, ConcreteCommand, Client, Invoker, Receiver'], ['Enables', 'undo/redo, macros, queues, logs, retries, scheduling'], ['Undo', 'inverse operations or snapshots; compensate external effects'], ['Pythonic', 'partial/closure; frozen dataclass message + handler'], ['Seen in', 'Celery, executor.submit, Alembic, QUndoCommand, LLM tools']],
      c: ['tip', 'Next: Interpreter.'], on: ['client', 'invoker', 'command', 'receiver', 'history'], note: 'a request you can hold in your hand', m: ['loose', 'yes', 'yes'] },
  ],
  code: { title: 'PYTHON', src: `import functools
from abc import ABC, abstractmethod
from collections import deque
from dataclasses import dataclass

class Document:                                   # Receiver
    def __init__(self): self.text = ""
    def insert(self, pos, s): self.text = self.text[:pos] + s + self.text[pos:]
    def delete(self, pos, n): self.text = self.text[:pos] + self.text[pos + n:]

class Command(ABC):
    @abstractmethod
    def execute(self): ...
    @abstractmethod
    def undo(self): ...

class Insert(Command):
    def __init__(self, doc, pos, s): self.doc, self.pos, self.s = doc, pos, s
    def execute(self): self.doc.insert(self.pos, self.s)
    def undo(self): self.doc.delete(self.pos, len(self.s))

class Delete(Command):
    def __init__(self, doc, pos, n): self.doc, self.pos, self.n, self.removed = doc, pos, n, ""
    def execute(self):
        self.removed = self.doc.text[self.pos:self.pos + self.n]   # capture for undo
        self.doc.delete(self.pos, self.n)
    def undo(self): self.doc.insert(self.pos, self.removed)

class Macro(Command):
    def __init__(self, *cmds): self.cmds = cmds
    def execute(self):
        for c in self.cmds: c.execute()
    def undo(self):
        for c in reversed(self.cmds): c.undo()

class Editor:                                     # Invoker with history
    def __init__(self):
        self.undo_stack, self.redo_stack = deque(maxlen=100), []
    def run(self, cmd):
        cmd.execute(); self.undo_stack.append(cmd); self.redo_stack.clear()
    def undo(self):
        cmd = self.undo_stack.pop(); cmd.undo(); self.redo_stack.append(cmd)
    def redo(self):
        cmd = self.redo_stack.pop(); cmd.execute(); self.undo_stack.append(cmd)

doc, ed = Document(), Editor()
ed.run(Insert(doc, 0, "Hello world"))
ed.run(Delete(doc, 5, 6))
ed.run(Macro(Insert(doc, 5, ", Python"), Insert(doc, 13, "!")))
print(repr(doc.text))
ed.undo(); print("undo macro :", repr(doc.text))
ed.undo(); print("undo delete:", repr(doc.text))
ed.redo(); print("redo delete:", repr(doc.text))

# ---- Pythonic: callables as commands (no undo needed)
jobs = [functools.partial(print, "  job", i) for i in range(3)]
for job in jobs:
    job()

# ---- command messages + handlers (a tiny command bus) with idempotency
@dataclass(frozen=True)
class PlaceOrder:
    command_id: str
    sku: str
    qty: int

class Bus:
    def __init__(self): self.handlers, self.done = {}, set()
    def register(self, cmd_type):
        def deco(fn):
            self.handlers[cmd_type] = fn
            return fn
        return deco
    def dispatch(self, cmd):
        if cmd.command_id in self.done:           # retry-safe
            return "duplicate ignored"
        result = self.handlers[type(cmd)](cmd)
        self.done.add(cmd.command_id)
        return result

bus = Bus()
@bus.register(PlaceOrder)
def place_order(cmd):
    return f"order placed: {cmd.qty} x {cmd.sku}"

msg = PlaceOrder("c-1", "book", 2)
print(bus.dispatch(msg))
print(bus.dispatch(msg))      # the queue redelivered it` },
  quiz: [
    ['What does a Command encapsulate?', ['An algorithm family', 'A request: receiver, action and arguments', 'A snapshot'], 1, 'Requests become objects.'],
    ['Delete needs what to support undo?', ['Nothing', 'The text it deleted, captured during execute()', 'A copy of the editor class'], 1, 'Capture undo state when executing.'],
    ['Queued commands may run twice, so handlers must be…', ['fast', 'idempotent', 'singletons'], 1, 'At-least-once delivery.'],
  ] }),
/* == end dp-command == */
/* == dp-interpreter == */
'dp-interpreter': lesson({
  learn: ['Recognise problems best expressed as sentences in a small language', 'Map a grammar (BNF) to classes: terminal and nonterminal expressions', 'Implement interpret(context) over an expression tree', 'Separate parsing (tokenizer + recursive descent) from interpretation', 'Write a safe rule engine instead of using eval', 'Know when to switch to a parser generator or compilation'],
  met: ['Expressiveness', 'Safety', 'Grammar size'],
  boxes: [['client', 'Client', 'user', 'builds/parses AST'], ['context', 'Context', 'db', 'variables'], ['abstract', 'Expression', 'layers', 'interpret(ctx)'], ['terminal', 'Terminal', 'chip', 'Number, Var'], ['nonterminal', 'Nonterminal', 'graph', 'And, Add, Eq']],
  steps: [
    { tag: 'PROBLEM', n: 'Rules as data', h: 'Problem: rules that users and configs want to write',
      p: ['A discount engine needs rules like `country == "IN" and total > 1000 and plan in ["pro", "team"]`. Product managers want to change them without deployments; feature flags need targeting rules; search boxes accept `status:open AND label:bug`. Hard-coding each rule in Python means a release per change. Storing Python source and calling `eval()` is a **remote code execution** hole: `__import__("os").system("rm -rf /")` is also a valid “rule”.',
        'When the same kind of problem keeps appearing as sentences in a simple language, it is worth defining that language and interpreting it.'],
      c: ['warn', 'Hard-coded rules need a release per change; eval() of user-provided rules is remote code execution.'], bad: ['client'], note: 'eval(rule_from_database)   # one malicious row = arbitrary code on your server', m: ['low', 'none', '—'] },
    { tag: 'CONCEPT', n: 'Intent', h: 'Intent: a grammar as classes, and an interpreter over them',
      p: ['Interpreter: given a language, define a representation for its **grammar** along with an interpreter that uses the representation to **interpret sentences**. Each grammar rule becomes a class; a sentence becomes a **tree** of those objects (an abstract syntax tree, AST); each class implements `interpret(context)`.',
        'The pattern covers the **representation and evaluation**; turning text into the tree (**parsing**) is a separate concern, usually a small tokenizer and recursive-descent parser.'],
      c: ['key', 'One class per grammar rule; sentences become trees; interpret(context) evaluates them. Parsing is separate.'], on: ['abstract', 'terminal', 'nonterminal'], f: [['nonterminal', 'terminal', 'good', 'children']], note: 'And(Gt(Var("total"), Num(1000)), Eq(Var("country"), Str("IN"))).interpret(ctx)', m: ['high', 'sandboxed', 'small'] },
    { tag: 'THEORY', n: 'Grammar', h: 'Theory: from BNF grammar to classes',
      p: ['A grammar in BNF: `expr := or_expr` · `or_expr := and_expr ("or" and_expr)*` · `and_expr := cmp ("and" cmp)*` · `cmp := value (("==" | ">" | "<" | "in") value)?` · `value := NUMBER | STRING | NAME | list | "(" expr ")"`. **Terminal** symbols (numbers, strings, names) become leaf classes (`Num`, `Str`, `Var`). **Nonterminal** rules with operators become composite classes holding sub-expressions (`And`, `Or`, `Cmp`).',
        'Operator **precedence** is encoded by the grammar’s layering: `and` binds tighter than `or` because `and_expr` is nested inside `or_expr`. The tree produced by the parser already reflects precedence, so interpretation is a plain recursive walk.'],
      c: ['tip', 'Terminals → leaf classes; rules with operators → composite classes; precedence comes from grammar layering.'], on: ['terminal', 'nonterminal'], note: 'or_expr := and_expr ("or" and_expr)*\nand_expr := cmp ("and" cmp)*\ncmp := value (op value)?', m: ['high', 'sandboxed', '5 rules'] },
    { tag: 'CONCEPT', n: 'Participants', h: 'Participants and collaborations',
      p: ['**AbstractExpression**: declares `interpret(context)`. **TerminalExpression**: implements it for terminal symbols (a number returns itself; a variable looks itself up in the context). **NonterminalExpression**: one class per rule, holding child expressions and combining their results (`And` evaluates left, short-circuits, evaluates right). **Context**: global information (variable values, functions). **Client**: builds or parses the tree and calls `interpret`.',
        'Interpreter is **Composite** plus a recursive operation; that is why the AST classes look exactly like Composite components.'],
      c: ['tip', 'Interpreter = a Composite tree of grammar objects + a recursive interpret(context).'], on: ['client', 'context', 'abstract', 'terminal', 'nonterminal'], f: [['client', 'nonterminal', 'acc', 'interpret(ctx)'], ['nonterminal', 'terminal', 'good', 'interpret(ctx)'], ['terminal', 'context', 'good', 'lookup']], note: 'Var("total").interpret({"total": 1500}) → 1500', m: ['high', 'sandboxed', 'small'] },
    { tag: 'SOLUTION', n: 'Classic', h: 'Classic implementation',
      p: ['Frozen dataclasses `Num(value)`, `Str(value)`, `Var(name)`, `ListLit(items)`, `Cmp(op, left, right)`, `And(left, right)`, `Or(left, right)`, `Not(expr)`, each with `interpret(ctx)`. `Var.interpret` raises a clear `NameError` for unknown variables; `Cmp` maps `op` to `operator.eq`, `gt`, `lt`, and a `contains` helper for `in`.',
        'The Build-it tab evaluates the discount rule against three customers, then prints the tree back as text (a second operation over the same AST).'],
      c: ['tip', 'Frozen dataclasses make clean, hashable AST nodes; map operators to the operator module.'], on: ['terminal', 'nonterminal'], note: 'OPS = {"==": operator.eq, ">": operator.gt, "<": operator.lt, "in": lambda a, b: a in b}', m: ['high', 'sandboxed', 'small'] },
    { tag: 'SOLUTION', n: 'Parsing', h: 'Parsing: tokenizer plus recursive descent',
      p: ['A **tokenizer** turns text into tokens with a regular expression (`NUMBER`, `STRING`, `NAME`, `OP`, `LBRACKET`...). A **recursive-descent parser** has one method per grammar rule: `parse_or()` calls `parse_and()` and loops on `or` tokens, `parse_and()` calls `parse_cmp()` and loops on `and`, and so on, building AST nodes as it goes. Errors report the token position (“expected value at column 17”).',
        'This is ~60 lines for a rule language and keeps evaluation **sandboxed**: only the operations your node classes implement can run, with no access to builtins, attributes or imports.'],
      c: ['key', 'Tokenize with a regex, one parse method per grammar rule; only your node classes can execute.'], on: ['client'], note: 'def parse_and(self):\n    node = self.parse_cmp()\n    while self.accept("and"): node = And(node, self.parse_cmp())\n    return node', m: ['high', 'sandboxed', 'small'] },
    { tag: 'SOLUTION', n: 'Pythonic', h: 'Pythonic: match statements and the ast module',
      p: ['Instead of an `interpret` method on every class, a single function with **structural pattern matching** (3.10+) evaluates the tree: `match node: case Num(v): return v; case And(l, r): return ev(l) and ev(r)`. This keeps node classes as pure data and makes adding new operations (pretty-print, optimise, type-check) easy: a functional Visitor.',
        'If your language is a **subset of Python expressions**, reuse the real parser: `ast.parse(text, mode="eval")` and walk the tree allowing **only** whitelisted node types (`BoolOp`, `Compare`, `Name`, `Constant`, `List`). Anything else (`Call`, `Attribute`, `Subscript`) is rejected. That gives Python syntax with none of `eval`’s danger.'],
      c: ['key', 'match on dataclass nodes, or ast.parse + a whitelist walker: Python syntax, sandboxed semantics.'], on: ['abstract'], note: 'tree = ast.parse("total > 1000 and country == \\"IN\\"", mode="eval")\n# walk: allow BoolOp, Compare, Name, Constant; reject Call, Attribute, ...', m: ['high', 'sandboxed', 'small'] },
    { tag: 'THEORY', n: 'Consequences', h: 'Consequences and limits',
      p: ['Gains: the grammar is **easy to change and extend** (a new operator is a new class), each rule is simple and testable, and **new operations** over the AST (printing, validation, optimisation, translation to SQL) can be added. Rules become **data** that non-developers can edit safely.',
        'Costs: complex grammars create **many classes** and are hard to maintain; tree-walking is **slow** compared with compiled code; good error messages need effort. For big languages use a **parser generator** (lark, pyparsing, ANTLR) or compile the AST to Python closures or bytecode once and run that many times.'],
      c: ['warn', 'Great for small languages; for big grammars or hot paths, use a parser generator or compile the AST.'], on: ['nonterminal'], note: 'gain: editable rules, extensible grammar, safe   ·   cost: class count, speed, error reporting', m: ['high', 'sandboxed', 'keep small'] },
    { tag: 'TRADE-OFF', n: 'Pitfalls', h: 'Pitfalls',
      p: ['**Using eval/exec** “just for now”. **Unbounded inputs**: deeply nested expressions overflow the recursion limit, and huge lists or exponent operators can exhaust CPU/memory; limit input length, nesting depth and operation cost. **Leaking host objects** into the context (passing a live ORM object whose attributes trigger queries or side effects).',
        '**Grammar creep**: the rule language slowly grows loops, functions and variables until it is an under-designed programming language. Keep it declarative, or embed a real sandboxed language instead.'],
      c: ['warn', 'Never eval; cap length, depth and cost; pass plain data in the context; resist grammar creep.'], bad: ['context'], note: 'if len(text) > 2000 or depth > 50: raise RuleError("rule too complex")', m: ['high', 'careful', 'keep small'] },
    { tag: 'CASE', n: 'Real uses', h: 'Interpreter in real code',
      p: ['**re** compiles a pattern into an internal program and runs it on a small virtual machine. **string.Template**, `fnmatch`/`glob` patterns, **Jinja2** and Django templates (parsed into node trees and rendered against a context), **pandas** `query`/`eval`, **SQLAlchemy** and Django `Q`/`F` expressions (expression trees compiled to SQL), JSONPath/JMESPath, cron expressions, **SymPy** expression trees.',
        'Feature-flag targeting rules, pricing/discount engines, alerting rules (PromQL), search query languages, and LLM “guardrail” policy DSLs are all small interpreters.'],
      c: ['tip', 're, templates, Q/F expressions, pandas.query, cron and rule engines are interpreters.'], on: ['abstract', 'nonterminal'], note: 'Order.objects.filter(Q(country="IN") & Q(total__gt=1000))   # expression tree → SQL', m: ['high', 'sandboxed', 'common'] },
    { tag: 'CASE', n: 'Compare', h: 'Interpreter versus Composite, Visitor and Flyweight',
      p: ['The AST **is** a **Composite**. **Visitor** moves operations (evaluate, print, optimise) out of the node classes when you have many operations and a stable grammar; Interpreter puts `interpret()` inside the nodes, which is convenient when the grammar changes often and operations are few. **Iterator** traverses the tree; **Flyweight** can share terminal symbols (one `Var("total")` object everywhere).',
        'Command also turns requests into objects, but a command is one request; an interpreter evaluates whole sentences built from many objects.'],
      c: ['key', 'AST = Composite. Few operations, changing grammar → interpret() in nodes; many operations → Visitor.'], on: ['abstract'], table: [['Pattern', 'Role with Interpreter'], ['Composite', 'the AST structure'], ['Visitor', 'operations outside the nodes'], ['Iterator', 'traversal of the tree'], ['Flyweight', 'shared terminal symbols']], note: 'grammar → classes → tree → interpret()', m: ['high', 'sandboxed', 'compare'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: Interpreter',
      table: [['Aspect', 'Summary'], ['Intent', 'represent a grammar as classes and interpret sentences'], ['Participants', 'AbstractExpression, Terminal, Nonterminal, Context, Client'], ['Parsing', 'separate: regex tokenizer + recursive descent'], ['Pythonic', 'dataclass nodes + match; ast.parse with a whitelist'], ['Never', 'eval/exec on user input'], ['Seen in', 're, templates, Q/F expressions, pandas.query, rule engines']],
      c: ['tip', 'Next: Iterator.'], on: ['client', 'context', 'abstract', 'terminal', 'nonterminal'], note: 'a tiny safe language for recurring rules', m: ['high', 'sandboxed', 'small'] },
  ],
  code: { title: 'PYTHON', src: `import operator, re
from dataclasses import dataclass

# ---- AST: one class per grammar rule
@dataclass(frozen=True)
class Num:
    value: float
    def interpret(self, ctx): return self.value
@dataclass(frozen=True)
class Str:
    value: str
    def interpret(self, ctx): return self.value
@dataclass(frozen=True)
class Var:
    name: str
    def interpret(self, ctx):
        if self.name not in ctx:
            raise NameError(f"unknown variable {self.name!r}")
        return ctx[self.name]
@dataclass(frozen=True)
class ListLit:
    items: tuple
    def interpret(self, ctx): return [i.interpret(ctx) for i in self.items]

OPS = {"==": operator.eq, "!=": operator.ne, ">": operator.gt, "<": operator.lt, "in": lambda a, b: a in b}
@dataclass(frozen=True)
class Cmp:
    op: str
    left: object
    right: object
    def interpret(self, ctx): return OPS[self.op](self.left.interpret(ctx), self.right.interpret(ctx))
@dataclass(frozen=True)
class And:
    left: object
    right: object
    def interpret(self, ctx): return self.left.interpret(ctx) and self.right.interpret(ctx)
@dataclass(frozen=True)
class Or:
    left: object
    right: object
    def interpret(self, ctx): return self.left.interpret(ctx) or self.right.interpret(ctx)

# ---- tokenizer + recursive-descent parser (parsing is separate from interpreting)
TOKEN = re.compile(r'\\s*(?:(\\d+(?:\\.\\d+)?)|"([^"]*)"|(==|!=|>|<|\\[|\\]|\\(|\\)|,)|([A-Za-z_]\\w*))')

def tokenize(text):
    pos, out = 0, []
    while pos < len(text.rstrip()):
        m = TOKEN.match(text, pos)
        if not m:
            raise SyntaxError(f"bad input at column {pos}")
        num, s, op, name = m.groups()
        out.append(("NUM", float(num)) if num else ("STR", s) if s is not None else ("OP", op) if op else ("NAME", name))
        pos = m.end()
    return out

class Parser:
    def __init__(self, text): self.toks, self.i = tokenize(text), 0
    def peek(self): return self.toks[self.i] if self.i < len(self.toks) else (None, None)
    def accept(self, value):
        if self.peek()[1] == value:
            self.i += 1
            return True
        return False
    def parse(self):
        node = self.parse_or()
        if self.i != len(self.toks):
            raise SyntaxError(f"unexpected {self.peek()[1]!r}")
        return node
    def parse_or(self):
        node = self.parse_and()
        while self.accept("or"): node = Or(node, self.parse_and())
        return node
    def parse_and(self):
        node = self.parse_cmp()
        while self.accept("and"): node = And(node, self.parse_cmp())
        return node
    def parse_cmp(self):
        left = self.parse_value()
        for op in ("==", "!=", ">", "<", "in"):
            if self.accept(op):
                return Cmp(op, left, self.parse_value())
        return left
    def parse_value(self):
        kind, val = self.peek()
        if self.accept("("):
            node = self.parse_or(); self.accept(")"); return node
        if self.accept("["):
            items = []
            while not self.accept("]"):
                items.append(self.parse_value()); self.accept(",")
            return ListLit(tuple(items))
        self.i += 1
        if kind == "NUM": return Num(val)
        if kind == "STR": return Str(val)
        if kind == "NAME": return Var(val)
        raise SyntaxError(f"expected a value, got {val!r}")

rule = Parser('total > 1000 and plan in ["pro", "team"]').parse()
customers = [
    {"country": "IN", "total": 1500, "plan": "pro"},
    {"country": "IN", "total": 900, "plan": "pro"},
    {"country": "US", "total": 5000, "plan": "team"},
]
for c in customers:
    print(c, "->", rule.interpret(c))
print(type(rule).__name__, "root;", rule.right)
# Untrusted text can only build these node classes: there is no eval, so a "rule" like
# __import__("os").system("...") fails with SyntaxError instead of running code.` },
  quiz: [
    ['In Interpreter, each grammar rule becomes…', ['a function call to eval', 'a class (terminal or nonterminal expression)', 'a regex'], 1, 'Grammar as classes.'],
    ['Does the Interpreter pattern include parsing?', ['Yes, always', 'No: parsing text into the tree is a separate concern', 'Only for numbers'], 1, 'Tokenizer + parser build the AST.'],
    ['Why not eval() user rules?', ['Too slow', 'It runs arbitrary code: remote code execution', 'It cannot compare strings'], 1, 'Sandbox with your own nodes.'],
  ] }),
/* == end dp-interpreter == */
/* == dp-iterator == */
'dp-iterator': lesson({
  learn: ['State the intent: traverse without exposing representation', 'Implement the Python iterator protocol (__iter__, __next__, StopIteration)', 'Distinguish iterables from iterators and avoid single-use traps', 'Write traversals as generators, including several traversal orders', 'Build lazy pipelines and paginated iterators over APIs and databases', 'Avoid modification-during-iteration and resource-cleanup bugs'],
  met: ['Encapsulation', 'Memory', 'Reuse'],
  boxes: [['client', 'Client', 'user', 'for x in coll'], ['aggregate', 'Iterable', 'grid', '__iter__()'], ['iterator', 'Iterator', 'route', '__next__()'], ['cursor', 'Cursor state', 'chip', 'position / stack'], ['gen', 'Generator', 'bolt', 'yield']],
  steps: [
    { tag: 'PROBLEM', n: 'Leaky traversal', h: 'Problem: traversal code that knows the collection’s insides',
      p: ['A `Tree` stores nodes with `left` and `right`; a `Playlist` stores songs in a ring buffer; a paginated API returns 100 orders per page with a `next_cursor`. If client code walks `node.left.right...`, indexes into the ring buffer, or loops over pages manually, every client depends on the internal representation, and changing it (a balanced tree, a deque, offset-based pagination) breaks them all.',
        'Clients also need different **orders** (in-order, breadth-first) and **simultaneous** traversals (two loops over the same tree at once).'],
      c: ['warn', 'Clients that traverse by poking at internals break when the representation changes.'], bad: ['client'], f: [['client', 'cursor', 'bad', 'node.left.right…']], note: 'page = api.get("/orders"); while page["next"]: page = api.get(page["next"]) ...   # in every caller', m: ['leaky', '—', 'duplicated'] },
    { tag: 'CONCEPT', n: 'Intent', h: 'Intent: sequential access without exposing representation',
      p: ['Iterator provides a way to access the elements of an aggregate object **sequentially** without exposing its underlying representation. Traversal state (the current position, a stack of pending nodes, the next page cursor) moves into a separate **iterator** object, so the collection stays encapsulated and several iterators can traverse it independently.',
        'Python built the pattern into the language: every `for` loop, comprehension, `sum()`, `list()`, unpacking and `in` test speaks the iterator protocol.'],
      c: ['key', 'Traversal state lives in an iterator object; the collection stays encapsulated; Python’s for loop is this pattern.'], on: ['aggregate', 'iterator'], f: [['client', 'aggregate', 'good', 'iter()'], ['aggregate', 'iterator', 'good', 'new iterator']], note: 'for order in orders_api.iter_orders(status="open"): ...', m: ['encapsulated', 'lazy', 'universal'] },
    { tag: 'CONCEPT', n: 'Protocol', h: 'The Python iterator protocol',
      p: ['An **iterable** has `__iter__()` returning an **iterator**. An iterator has `__next__()` returning the next item or raising `StopIteration`, and its own `__iter__()` returning `self`. A `for` loop is: `it = iter(obj)`, then repeatedly `x = next(it)` until `StopIteration`.',
        'GoF participants map directly: **Aggregate** = iterable (`__iter__` creates iterators), **ConcreteAggregate** = your collection, **Iterator** = object with `__next__`, **ConcreteIterator** = the class holding the cursor. `iter(callable, sentinel)` and `__getitem__`-based iteration are legacy fallbacks.'],
      c: ['tip', 'Iterable: __iter__ returns a NEW iterator. Iterator: __next__ + __iter__ returning self.'], on: ['aggregate', 'iterator', 'cursor'], f: [['iterator', 'cursor', 'good', 'advance']], note: 'it = iter(coll)\nwhile True:\n    try: x = next(it)\n    except StopIteration: break', m: ['encapsulated', 'lazy', 'universal'] },
    { tag: 'SOLUTION', n: 'Classic', h: 'Classic iterator class',
      p: ['For a binary tree, `InOrderIterator.__init__(root)` pushes the left spine onto a stack; `__next__` pops a node, pushes the left spine of its right child, and returns the value; an empty stack raises `StopIteration`. `Tree.__iter__` returns `InOrderIterator(self.root)`, so each `for` loop gets a **fresh, independent** cursor.',
        'This explicit class is worth knowing for interviews and for iterators that need extra methods (`peek()`, `reset()`, `remaining`), but most Python iterators are written as generators.'],
      c: ['tip', 'An explicit iterator class holds the cursor (here a stack) and is useful when you need peek/reset.'], on: ['iterator', 'cursor'], note: 'def __next__(self):\n    if not self.stack: raise StopIteration\n    node = self.stack.pop(); self._push_left(node.right); return node.value', m: ['encapsulated', 'O(height)', 'universal'] },
    { tag: 'SOLUTION', n: 'Generators', h: 'Generators: the Pythonic iterator',
      p: ['A function containing `yield` returns a **generator**, which is an iterator whose cursor is the function’s paused frame (module “Iteration & Generators”). The in-order traversal becomes four lines: `def inorder(n): if n: yield from inorder(n.left); yield n.value; yield from inorder(n.right)`. Make `__iter__` itself a generator method and the collection is iterable with no iterator class at all.',
        'Several traversal orders are just several generator methods: `tree.inorder()`, `tree.preorder()`, `tree.bfs()`. Each call returns a new independent iterator.'],
      c: ['key', 'Write __iter__ (and extra traversal orders) as generator methods; no iterator class needed.'], on: ['gen', 'aggregate'], f: [['aggregate', 'gen', 'good', 'yield']], note: 'def __iter__(self):\n    yield from self._inorder(self.root)\ndef bfs(self):\n    q = deque([self.root]) ...', m: ['encapsulated', 'lazy', 'universal'] },
    { tag: 'THEORY', n: 'Iterable vs iterator', h: 'Theory: iterables are reusable, iterators are single-use',
      p: ['Iterating an **iterable** twice works (each `iter()` makes a new iterator). Iterating an **iterator** twice silently yields nothing the second time: it is exhausted. Generators, file objects, `map`, `filter`, `zip` and `csv.reader` are iterators. A classic bug: a function that loops over its argument twice (`total = sum(xs); avg = total / len(list(xs))`) works for lists and silently breaks for generators.',
        'Rules: if your class is a **collection**, `__iter__` must return a **new** iterator (never `self`). If you must traverse twice, materialise with `list()` or use `itertools.tee` for bounded look-ahead.'],
      c: ['warn', 'Iterators are exhausted after one pass; collections must return a NEW iterator from __iter__.'], on: ['iterator'], bad: ['gen'], note: 'squares = (x * x for x in range(3))\nlist(squares) → [0, 1, 4]   ·   list(squares) → []', m: ['encapsulated', 'lazy', 'one pass'] },
    { tag: 'SOLUTION', n: 'Lazy pipelines', h: 'Lazy pipelines and paginated sources',
      p: ['Iterators compose into **lazy pipelines**: `rows = read_lines(f) → parse(rows) → filter(valid) → islice(..., 100)`. Each stage pulls one item at a time from the previous one, so memory stays constant even for gigabyte files and infinite sources (`itertools.count`, a message stream).',
        'Hide pagination behind an iterator: `def iter_orders(client): cursor = None; while True: page = client.get(cursor); yield from page.items; cursor = page.next; if not cursor: return`. Callers write `for order in iter_orders(c)` and never see pages; database cursors (`fetchmany`), Django `QuerySet.iterator()` and pandas `read_csv(chunksize=...)` do the same.'],
      c: ['key', 'Chain generators for constant-memory pipelines; hide pagination and batching behind one iterator.'], on: ['gen', 'client'], note: 'for order in itertools.islice(iter_orders(api), 250):\n    process(order)      # fetches only the pages it needs', m: ['encapsulated', 'constant', 'composable'] },
    { tag: 'THEORY', n: 'Consequences', h: 'Consequences',
      p: ['Gains: **encapsulation** (clients never see the representation), **multiple traversal orders** and **simultaneous traversals**, a **uniform interface** that works with every tool that consumes iterables, and **laziness** (compute on demand, constant memory, infinite sequences).',
        'Costs: single pass for iterators; no random access or `len()` in general; errors surface late (at consumption time, not creation); and **invalidation**: changing a collection while iterating it is undefined or raises.'],
      c: ['tip', 'Uniform and lazy; but single-pass, no len(), and invalidated by concurrent modification.'], on: ['aggregate', 'iterator'], note: 'gain: encapsulation, orders, laziness, universal tooling   ·   cost: single pass, no len, invalidation', m: ['encapsulated', 'lazy', 'universal'] },
    { tag: 'TRADE-OFF', n: 'Pitfalls', h: 'Pitfalls',
      p: ['**Modifying during iteration**: `for k in d: del d[k]` raises `RuntimeError: dictionary changed size during iteration`; removing from a list while iterating skips items. Iterate over a copy (`list(d)`) or build a new collection. **Reusing exhausted iterators**. **`__iter__` returning `self` on a collection** (single-use collections).',
        '**Resource leaks**: a generator that opens a file or database cursor and is abandoned half-way keeps it open until garbage collection; use `with` inside the generator plus `contextlib.closing(gen)` or explicit `gen.close()` (which raises `GeneratorExit` so `finally` blocks run).'],
      c: ['warn', 'Never mutate what you iterate; close half-consumed generators that hold resources.'], bad: ['cursor'], note: 'for k in list(d):        # iterate over a snapshot\n    if stale(k): del d[k]', m: ['encapsulated', 'careful', 'one pass'] },
    { tag: 'CASE', n: 'Real uses', h: 'Iterator in real code',
      p: ['Everywhere: files iterate lines, `dict` views, `os.scandir`, `csv.reader`, `re.finditer`, `zip`, `enumerate`, `itertools`, DB-API cursors, Django `QuerySet` (lazy) and `.iterator()`, SQLAlchemy `yield_per`, pandas `chunksize`, `pathlib.Path.rglob`, boto3 paginators, and streaming HTTP responses (`iter_lines`).',
        'LLM SDKs stream tokens as iterators (sync) or async iterators (`async for chunk in stream`), which is the same pattern with `__aiter__`/`__anext__`.'],
      c: ['tip', 'Files, dict views, cursors, querysets, boto3 paginators and LLM token streams are iterators.'], on: ['iterator', 'gen'], note: 'paginator = s3.get_paginator("list_objects_v2")\nfor page in paginator.paginate(Bucket="b"): ...', m: ['encapsulated', 'lazy', 'common'] },
    { tag: 'CASE', n: 'Compare', h: 'Iterator versus Composite, Visitor and generators',
      p: ['**Composite** structures are typical things to iterate; an iterator flattens the tree into a sequence. **Visitor** also walks a structure but performs a type-specific operation at each element; an iterator only delivers elements and lets the client decide. **Memento** can capture an iterator’s position for resuming later. **Factory Method**: `__iter__` is literally a factory method creating the right iterator for each collection.',
        'External iterators (the client pulls with `next`) are Python’s default; **internal** iterators (the collection pushes to a callback, like `map` with side effects or `tree.for_each(fn)`) are rarer in Python because generators make external iteration so easy.'],
      c: ['key', '__iter__ is a factory method for iterators; Visitor does work per element, Iterator just delivers elements.'], on: ['aggregate'], table: [['Pattern', 'Relation'], ['Composite', 'structure being traversed'], ['Visitor', 'type-specific work per element'], ['Factory Method', '__iter__ creates the iterator'], ['Memento', 'save/resume a position']], note: 'deliver elements → Iterator · act on each kind → Visitor', m: ['encapsulated', 'lazy', 'compare'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: Iterator',
      table: [['Aspect', 'Summary'], ['Intent', 'sequential access without exposing representation'], ['Protocol', '__iter__ → iterator; __next__ → item or StopIteration'], ['Pythonic', 'generator methods; yield from; several traversal orders'], ['Rules', 'collections return NEW iterators; iterators are single-use'], ['Watch', 'mutation during iteration, unclosed resource generators'], ['Seen in', 'files, cursors, querysets, paginators, token streams']],
      c: ['tip', 'Next: Mediator.'], on: ['client', 'aggregate', 'iterator', 'cursor', 'gen'], note: 'for x in anything', m: ['encapsulated', 'lazy', 'universal'] },
  ],
  code: { title: 'PYTHON', src: `import itertools
from collections import deque

class Node:
    def __init__(self, value, left=None, right=None):
        self.value, self.left, self.right = value, left, right

class InOrderIterator:                    # classic explicit iterator
    def __init__(self, root):
        self.stack = []
        self._push_left(root)
    def _push_left(self, node):
        while node:
            self.stack.append(node)
            node = node.left
    def __iter__(self): return self
    def __next__(self):
        if not self.stack:
            raise StopIteration
        node = self.stack.pop()
        self._push_left(node.right)
        return node.value

class Tree:
    def __init__(self, root): self.root = root
    def __iter__(self):                   # a NEW iterator each time
        return InOrderIterator(self.root)
    def preorder(self):                   # extra orders as generators
        stack = [self.root]
        while stack:
            n = stack.pop()
            if n:
                yield n.value
                stack += [n.right, n.left]
    def bfs(self):
        q = deque([self.root])
        while q:
            n = q.popleft()
            if n:
                yield n.value
                q += [n.left, n.right]

t = Tree(Node(4, Node(2, Node(1), Node(3)), Node(6, Node(5), Node(7))))
print("in-order :", list(t))
print("pre-order:", list(t.preorder()))
print("bfs      :", list(t.bfs()))
a, b = iter(t), iter(t)                   # independent cursors
print("two cursors:", next(a), next(a), next(b))

# iterators are single-use
squares = (x * x for x in range(4))
print(list(squares), list(squares))

# hide pagination behind an iterator
PAGES = {None: ([1, 2, 3], "p2"), "p2": ([4, 5, 6], "p3"), "p3": ([7], None)}
fetched = []
def iter_orders():
    cursor = None
    while True:
        items, cursor_next = PAGES[cursor]
        fetched.append(cursor)
        yield from items
        if cursor_next is None:
            return
        cursor = cursor_next

print("first 4 orders:", list(itertools.islice(iter_orders(), 4)), "| pages fetched:", fetched)

# lazy pipeline: constant memory
lines = ("id=%d,total=%d" % (i, i * 7 % 50) for i in itertools.count(1))
parsed = (dict(kv.split("=") for kv in line.split(",")) for line in lines)
big = (r for r in parsed if int(r["total"]) > 40)
print("first big orders:", list(itertools.islice(big, 2)))

# modifying while iterating
stock = {"a": 0, "b": 3, "c": 0}
for k in list(stock):                     # iterate over a snapshot
    if stock[k] == 0:
        del stock[k]
print(stock)` },
  quiz: [
    ['What must a collection’s __iter__ return?', ['self', 'a NEW iterator', 'a list copy'], 1, 'So every loop is independent.'],
    ['Iterating the same generator twice gives…', ['the items twice', 'the items, then nothing', 'an error'], 1, 'Iterators are exhausted.'],
    ['How do you hide API pagination from callers?', ['Return pages', 'A generator that yields items and fetches pages as needed', 'A global cursor'], 1, 'yield from each page.'],
  ] }),
/* == end dp-iterator == */
/* == dp-mediator == */
'dp-mediator': lesson({
  learn: ['Recognise many-to-many dependencies between peer objects', 'Name the participants: Mediator, ConcreteMediator, Colleagues', 'Implement a dialog/workflow mediator that colleagues notify', 'Use event-based mediators and avoid notification loops', 'Contrast Mediator with Facade and Observer, orchestration with choreography', 'Recognise mediators in UI controllers, brokers and agent supervisors'],
  met: ['Links', 'Reuse', 'Central risk'],
  boxes: [['mediator', 'Mediator', 'gear', 'coordinates'], ['c1', 'Checkbox', 'check', 'colleague'], ['c2', 'Email field', 'doc', 'colleague'], ['c3', 'Submit button', 'play', 'colleague'], ['client', 'Client', 'user', 'builds the dialog']],
  steps: [
    { tag: 'PROBLEM', n: 'n² links', h: 'Problem: peers that all know each other',
      p: ['A sign-up dialog: ticking “send me updates” enables the email field; a valid email enables the submit button; submitting disables the form and shows a spinner; an error re-enables it. If each widget calls the others directly (`checkbox.on_change → email.enable(); button.recheck()`), every widget depends on several others. With n colleagues there are up to n·(n−1) connections, and widgets can no longer be reused in another dialog.',
        'Services can be tangled the same way: orders calls payments, payments calls notifications and orders back, inventory calls orders...'],
      c: ['warn', 'Peers that reference each other directly create up to n² links and cannot be reused elsewhere.'], bad: ['c1', 'c2', 'c3'], f: [['c1', 'c2', 'bad', 'enable()'], ['c2', 'c3', 'bad', 'recheck()'], ['c3', 'c1', 'bad', 'disable()']], note: 'checkbox.on_change = lambda: (email.enable(), button.recheck(), spinner.hide())', m: ['n²', 'none', '—'] },
    { tag: 'CONCEPT', n: 'Intent', h: 'Intent: encapsulate how a set of objects interact',
      p: ['Mediator defines an object that **encapsulates how a set of objects interact**. Colleagues no longer refer to each other; they **notify the mediator** (“my value changed”) and the mediator decides what happens to the others. The many-to-many web becomes a **star**: n colleagues, n links.',
        'The interaction rules (which change enables what) now live in one place you can read, test and replace, and colleagues become reusable components that only know a mediator interface.'],
      c: ['key', 'Colleagues talk only to the mediator; the mediator holds the interaction rules. n² links become n.'], on: ['mediator'], f: [['c1', 'mediator', 'good', 'changed'], ['mediator', 'c2', 'acc', 'enable()']], note: 'self.mediator.notify(self, "changed")   # colleague doesn’t know who reacts', m: ['n', 'high', 'central'] },
    { tag: 'CONCEPT', n: 'Participants', h: 'Participants and collaborations',
      p: ['**Mediator**: interface for colleagues to communicate with (`notify(sender, event)`). **ConcreteMediator**: knows and maintains its colleagues and implements the cooperative behaviour. **Colleague classes**: each knows its mediator and communicates with it instead of with other colleagues.',
        'Collaboration: a colleague changes and calls `mediator.notify(self, "changed")`; the mediator inspects the sender and event and calls methods on other colleagues. Colleagues receive commands from the mediator but never initiate contact with each other.'],
      c: ['tip', 'Colleague → mediator.notify(); mediator → other colleagues. Never colleague → colleague.'], on: ['mediator', 'c1', 'c2', 'c3', 'client'], f: [['c2', 'mediator', 'good', 'valid email'], ['mediator', 'c3', 'acc', 'enable()']], note: 'def notify(self, sender, event):\n    if sender is self.email and event == "changed": self.submit.enabled = self.email.valid', m: ['n', 'high', 'central'] },
    { tag: 'SOLUTION', n: 'Classic', h: 'Classic implementation: a dialog mediator',
      p: ['`Component` base class stores `self.mediator` and has `changed()` → `self.mediator.notify(self, "changed")`. `Checkbox`, `TextField` and `Button` extend it. `SignupDialog` (the ConcreteMediator) creates the components, passes itself as their mediator, and implements `notify` with the rules: updates checkbox → enable/disable email; email changed → submit enabled only if updates are wanted and the email is valid; submit clicked → “submitted”.',
        'The Build-it tab simulates a user ticking, typing an invalid then valid email, and submitting, printing the dialog state after each event.'],
      c: ['tip', 'The concrete mediator creates and wires colleagues, and owns every cross-widget rule.'], on: ['mediator', 'c1', 'c2', 'c3'], note: 'dialog.updates.toggle(); dialog.email.type("ada@"); dialog.email.type("ada@example.com"); dialog.submit.click()', m: ['n', 'high', 'central'] },
    { tag: 'SOLUTION', n: 'Event-based', h: 'Event-based mediators and the chat-room example',
      p: ['A mediator can be generic: an **event hub** where colleagues publish named events and register handlers (`hub.on("email.changed", handler)`). That is Mediator implemented with **Observer**. A **chat room** is the textbook case: users send messages to the room, the room relays them to other members (and can filter, log, or rate-limit), and users never hold references to each other.',
        'Air-traffic control is the physical analogy: planes talk to the tower, not to every other plane.'],
      c: ['key', 'A mediator may be implemented as an event hub (Observer inside); the chat room relays between members.'], on: ['mediator'], f: [['c1', 'mediator', 'good', 'send'], ['mediator', 'c2', 'good', 'relay'], ['mediator', 'c3', 'good', 'relay']], note: 'room.send(alice, "hi")  → bob.receive("alice: hi"), carol.receive("alice: hi")', m: ['n', 'high', 'central'] },
    { tag: 'THEORY', n: 'Loops', h: 'Theory: notification loops and re-entrancy',
      p: ['A mediator that reacts to “email changed” by normalising the email (`email.set(value.strip())`) triggers another “changed” notification, which normalises again... an **infinite loop** or deep recursion. Guard against it: only notify when the value actually changes, use a `_updating` flag while the mediator applies changes, or distinguish user-originated events from programmatic updates.',
        'In service orchestration the equivalent is a workflow that triggers itself; idempotent steps and explicit states (State pattern) keep it sane.'],
      c: ['warn', 'Mediator updates can re-trigger notifications: notify only on real change, or guard with an updating flag.'], on: ['mediator'], bad: ['c2'], note: 'def set(self, v):\n    if v == self.value: return      # no change → no notify\n    self.value = v; self.changed()', m: ['n', 'high', 'guard loops'] },
    { tag: 'THEORY', n: 'Orchestration', h: 'Theory: orchestration versus choreography',
      p: ['In distributed systems, a **mediator** is an **orchestrator**: one component (a saga orchestrator, a workflow engine such as Temporal or Airflow, a supervisor agent) tells each service what to do next and handles failures and compensation. The alternative, **choreography**, has services react to each other’s events with no central coordinator (Observer at system scale).',
        'Orchestration gives one readable place for the workflow and easier error handling, at the cost of a central dependency; choreography gives looser coupling but the overall flow is implicit and harder to trace.'],
      c: ['key', 'Mediator at system scale = orchestration (central workflow); Observer at system scale = choreography (events).'], on: ['mediator'], note: 'orchestrator: reserve → charge → ship (compensate on failure)   ·   choreography: OrderPlaced → Payment reacts → PaymentDone → Shipping reacts', m: ['n', 'high', 'central'] },
    { tag: 'THEORY', n: 'Consequences', h: 'Consequences',
      p: ['Gains: **decoupled, reusable colleagues**; **centralised control** of interaction rules (single responsibility for coordination); **simpler object protocols** (many-to-many becomes one-to-many); easy to change behaviour by changing or subclassing the mediator.',
        'Costs: the mediator can become a **god object** that knows everything and is hard to maintain; it is a **single point of failure** (and, in distributed systems, a bottleneck); the flow of control is less obvious when reading a colleague in isolation.'],
      c: ['warn', 'A mediator trades n² links for one central object that can grow into a god object.'], on: ['mediator'], note: 'gain: reusable colleagues, central rules, simpler protocols   ·   cost: god object, single point of failure', m: ['n', 'high', 'god-object risk'] },
    { tag: 'TRADE-OFF', n: 'Pitfalls', h: 'Pitfalls',
      p: ['**God mediator** for the whole application (split by dialog, workflow or bounded context). **Colleagues bypassing the mediator** “just this once”, reintroducing direct links. **Business logic in the mediator** that belongs in colleagues or domain objects (the mediator should coordinate, not compute prices). **Notification loops**.',
        'In distributed orchestration: **non-idempotent steps** and missing compensation when a step fails half-way.'],
      c: ['warn', 'One mediator per interaction context; no bypassing; coordinate, don’t compute; guard loops.'], bad: ['mediator'], note: 'class AppMediator:   # 80 notify branches for every screen = god object', m: ['n', 'careful', 'split it'] },
    { tag: 'CASE', n: 'Real uses', h: 'Mediator in real code',
      p: ['GUI dialog controllers and MVC/MVP controllers or presenters coordinate views; form libraries coordinate dependent fields. **Message brokers** (RabbitMQ exchanges, Kafka) mediate between producers and consumers. **Workflow engines** (Airflow scheduler, Temporal, Celery canvas chords) orchestrate tasks. Chat servers relay between clients.',
        '**Multi-agent LLM systems**: a supervisor (for example a LangGraph supervisor node) routes messages between specialist agents and tools, so agents never call each other directly. Django signals and event buses are closer to Observer, but used as a central dispatcher they act as mediators.'],
      c: ['tip', 'Dialog controllers, brokers, workflow engines, chat servers, multi-agent supervisors.'], on: ['mediator'], note: 'supervisor → research_agent → supervisor → writer_agent → supervisor → END', m: ['n', 'high', 'common'] },
    { tag: 'CASE', n: 'Compare', h: 'Mediator versus Facade, Observer and Chain',
      p: ['**Facade**: one-way simplification; subsystem classes do not know the facade. **Mediator**: colleagues **know** the mediator and communicate **through** it in both directions; it adds cooperative behaviour. **Observer**: distributes communication via subscriptions, often used to **implement** a mediator; with plain Observer there is no central coordinator deciding what happens. **Chain of Responsibility**: routing is distributed along links instead of centralised.',
        'Mediator and **Command** combine well: colleagues send command objects to the mediator, which decides where to dispatch them.'],
      c: ['key', 'Facade: one-way, unaware subsystems. Mediator: two-way, colleagues know it. Observer: broadcast, no coordinator.'], on: ['mediator'], table: [['Pattern', 'Who knows whom', 'Control'], ['Mediator', 'colleagues know the mediator', 'central, two-way'], ['Facade', 'client knows facade; subsystems unaware', 'central, one-way'], ['Observer', 'subject knows observer interface', 'distributed broadcast'], ['Chain', 'each link knows next', 'distributed routing']], note: 'coordinate peers → Mediator', m: ['n', 'high', 'compare'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: Mediator',
      table: [['Aspect', 'Summary'], ['Intent', 'encapsulate how a set of objects interact'], ['Participants', 'Mediator, ConcreteMediator, Colleagues'], ['Effect', 'n² links → n; reusable colleagues; central rules'], ['Watch', 'god object, bypassing, notification loops'], ['System scale', 'orchestration (vs choreography with events)'], ['Seen in', 'dialog controllers, brokers, workflow engines, agent supervisors']],
      c: ['tip', 'Next: Memento.'], on: ['mediator', 'c1', 'c2', 'c3', 'client'], note: 'talk to the hub, not to each other', m: ['n', 'high', 'central'] },
  ],
  code: { title: 'PYTHON', src: `import re

class Component:                                  # Colleague base
    def __init__(self, mediator, name):
        self.mediator, self.name, self.enabled = mediator, name, True
    def changed(self, event="changed"):
        self.mediator.notify(self, event)

class Checkbox(Component):
    def __init__(self, mediator, name):
        super().__init__(mediator, name)
        self.checked = False
    def toggle(self):
        self.checked = not self.checked
        self.changed()

class TextField(Component):
    def __init__(self, mediator, name):
        super().__init__(mediator, name)
        self.value = ""
    def type(self, text):
        if text == self.value:                    # no change, no notify (avoids loops)
            return
        self.value = text
        self.changed()

class Button(Component):
    def click(self):
        if self.enabled:
            self.changed("clicked")

class SignupDialog:                               # ConcreteMediator
    EMAIL = re.compile(r"^[^@\\s]+@[^@\\s]+\\.[a-z]{2,}$")
    def __init__(self):
        self.updates = Checkbox(self, "updates")
        self.email = TextField(self, "email")
        self.submit = Button(self, "submit")
        self.status = "editing"
        self._sync()
    def notify(self, sender, event):
        if sender is self.submit and event == "clicked":
            self.status = f"submitted ({self.email.value or 'no email'})"
            for c in (self.updates, self.email, self.submit):
                c.enabled = False
            return
        self._sync()
    def _sync(self):                              # all cross-widget rules live here
        self.email.enabled = self.updates.checked
        valid = bool(self.EMAIL.match(self.email.value))
        self.submit.enabled = (not self.updates.checked) or valid
    def show(self, step):
        print(f"{step:<26} email.enabled={self.email.enabled!s:<5} submit.enabled={self.submit.enabled!s:<5} status={self.status}")

d = SignupDialog()
d.show("start")
d.updates.toggle();              d.show("tick 'send updates'")
d.email.type("ada@");            d.show("type invalid email")
d.email.type("ada@example.com"); d.show("type valid email")
d.submit.click();                d.show("click submit")

# chat room: users never reference each other
class ChatRoom:
    def __init__(self): self.members = []
    def join(self, user):
        self.members.append(user); user.room = self
    def send(self, sender, text):
        for m in self.members:
            if m is not sender:
                m.inbox.append(f"{sender.name}: {text}")

class User:
    def __init__(self, name): self.name, self.inbox, self.room = name, [], None
    def say(self, text): self.room.send(self, text)

room = ChatRoom()
alice, bob, carol = User("alice"), User("bob"), User("carol")
for u in (alice, bob, carol):
    room.join(u)
alice.say("hi all"); bob.say("hey alice")
print("carol's inbox:", carol.inbox)` },
  quiz: [
    ['What do colleagues reference in Mediator?', ['Each other', 'Only the mediator', 'The client'], 1, 'n² links become n.'],
    ['Mediator vs Facade?', ['Same', 'Colleagues know the mediator and talk through it both ways; subsystems are unaware of a facade', 'Facade is two-way'], 1, 'Awareness and direction.'],
    ['How do you stop mediator notification loops?', ['Use threads', 'Notify only on real change or guard with an updating flag', 'Add more colleagues'], 1, 'Re-entrancy guard.'],
  ] }),
/* == end dp-mediator == */
/* == dp-memento == */
'dp-memento': lesson({
  learn: ['Recognise the undo/snapshot problem and why exposing internals is bad', 'Name the participants: Originator, Memento, Caretaker', 'Implement opaque, immutable mementos and a bounded history', 'Choose between full snapshots, diffs and structural sharing', 'Persist mementos safely (versioning, no unpickling untrusted data)', 'Recognise mementos in savepoints, checkpoints and state_dict'],
  met: ['Encapsulation', 'Memory', 'Restore'],
  boxes: [['client', 'Client', 'user', 'save / undo'], ['originator', 'Originator', 'doc', 'has the state'], ['memento', 'Memento', 'lock', 'opaque snapshot'], ['caretaker', 'Caretaker', 'clock', 'history'], ['state', 'Internal state', 'chip', 'private fields']],
  steps: [
    { tag: 'PROBLEM', n: 'Undo', h: 'Problem: saving state without breaking encapsulation',
      p: ['A drawing editor needs undo, a form needs “restore draft”, a long job needs checkpoints, a game needs save slots. The obvious solution is for some history object to read the editor’s fields (`editor._shapes`, `editor._selection`, `editor._zoom`) and write them back later. Now that history object depends on every private field; adding a field silently breaks undo; and anyone with access can corrupt the editor’s state.',
        'Copying the whole object from outside (`deepcopy(editor)`) also copies things that must not be restored, such as open files, listeners and caches.'],
      c: ['warn', 'Outside code that reads and writes private fields to implement undo couples itself to every internal detail.'], bad: ['caretaker', 'state'], f: [['caretaker', 'state', 'bad', 'reads _shapes, _zoom…']], note: 'history.append((editor._shapes[:], editor._zoom))   # knows internals, breaks on refactor', m: ['broken', '—', 'fragile'] },
    { tag: 'CONCEPT', n: 'Intent', h: 'Intent: capture and restore state without exposing it',
      p: ['Memento, without violating encapsulation, **captures and externalises an object’s internal state** so the object can be **restored** to it later. The object itself (the **originator**) creates the snapshot (`save()` returns a memento) and restores from it (`restore(memento)`). Everyone else just **holds** mementos without looking inside.',
        'Because only the originator reads and writes its own state, refactoring its fields changes only `save` and `restore`.'],
      c: ['key', 'The originator makes and consumes snapshots; everyone else treats them as opaque tokens.'], on: ['originator', 'memento'], f: [['originator', 'memento', 'good', 'save()'], ['memento', 'originator', 'acc', 'restore()']], note: 'snap = editor.save()     # opaque\n...\neditor.restore(snap)', m: ['kept', 'per snapshot', 'exact'] },
    { tag: 'CONCEPT', n: 'Participants', h: 'Participants and collaborations',
      p: ['**Originator**: the object whose state matters; creates a memento of its current state and uses one to restore. **Memento**: stores the originator’s state; ideally immutable and opaque to everyone but the originator (GoF: a *wide* interface for the originator, a *narrow* one for others). **Caretaker**: keeps mementos (an undo stack, save slots, checkpoints) but **never** inspects or modifies their contents.',
        'Collaboration: before a change, the caretaker asks the originator for a memento and stores it; to undo, it passes the memento back to the originator.'],
      c: ['tip', 'Caretaker stores and returns mementos but never looks inside them.'], on: ['client', 'originator', 'memento', 'caretaker'], f: [['caretaker', 'originator', 'acc', 'save()'], ['originator', 'memento', 'good', 'creates'], ['memento', 'caretaker', 'good', 'stored']], note: 'history.push(editor.save()); editor.add_shape(...); editor.restore(history.pop())', m: ['kept', 'per snapshot', 'exact'] },
    { tag: 'SOLUTION', n: 'Classic', h: 'Classic implementation',
      p: ['`Editor` has private `_shapes` (a list of tuples) and `_zoom`. `save()` returns `EditorMemento(shapes=tuple(self._shapes), zoom=self._zoom)`, a frozen dataclass with **immutable** contents (tuples, not lists) so later edits cannot change the snapshot. `restore(m)` rebuilds the private fields from it. `History` (caretaker) keeps a `deque(maxlen=50)` of mementos.',
        'The Build-it tab draws shapes, snapshots before each change, undoes twice, and shows the snapshots stayed unchanged.'],
      c: ['tip', 'Frozen dataclass with immutable contents (tuples) = a snapshot that cannot drift.'], on: ['originator', 'memento', 'caretaker'], note: 'def save(self): return EditorMemento(tuple(self._shapes), self._zoom)\ndef restore(self, m): self._shapes, self._zoom = list(m.shapes), m.zoom', m: ['kept', 'per snapshot', 'exact'] },
    { tag: 'THEORY', n: 'Opaque in Python', h: 'Theory: keeping mementos opaque in Python',
      p: ['Python has no access modifiers, so opacity is a **convention** backed by design: name fields with a leading underscore, make the memento class **private to the module** (`_EditorMemento`), expose no public attributes, or return a **token** (an id or an object with no useful attributes) while the originator keeps the real snapshots in a private dict. A closure (`def save(self): state = ...; return lambda: self._load(state)`) is another opaque form.',
        'The goal is that caretakers **cannot** depend on the contents by accident; type hints (`-> Memento` where `Memento` is an opaque class) communicate it to tools.'],
      c: ['tip', 'Opacity by design: private class, underscored fields, or a token/closure the caretaker cannot interpret.'], on: ['memento'], note: 'class _Snapshot:            # module-private\n    __slots__ = ("_shapes", "_zoom")', m: ['kept', 'per snapshot', 'exact'] },
    { tag: 'THEORY', n: 'Copy strategy', h: 'Theory: full snapshots, diffs and structural sharing',
      p: ['**Full snapshots** (deep copy of the state) are simple and robust but cost memory and time proportional to the state size per snapshot. **Incremental mementos** store only the **diff** from the previous state (smaller, but restoring may replay several diffs). **Immutable state with structural sharing** (tuples, frozensets, persistent data structures) makes snapshots nearly free: a new version shares unchanged parts with the old one.',
        'Always copy **deeply enough**: a memento holding a reference to a list that the originator keeps mutating is not a snapshot at all.'],
      c: ['warn', 'A memento that shares mutable objects with the live originator changes along with it: copy or use immutable data.'], on: ['memento', 'state'], note: 'Memento(shapes=self._shapes)        # BUG: same list object\nMemento(shapes=tuple(self._shapes)) # snapshot', m: ['kept', 'choose', 'exact'] },
    { tag: 'SOLUTION', n: 'Persistence', h: 'Persisted mementos: checkpoints and versions',
      p: ['Mementos can be **serialised** for crash recovery and resumable jobs: JSON for plain data, or a custom format. Include a **schema version** so an old checkpoint can be migrated after the originator’s fields change. **Never unpickle untrusted data**: `pickle.loads` can execute arbitrary code, so pickled mementos must only come from storage you control.',
        'Bound history (`deque(maxlen=n)`), expire old checkpoints, and exclude resources (connections, file handles, listeners) from snapshots; restore them freshly.'],
      c: ['warn', 'Version persisted mementos; never unpickle untrusted bytes; bound history; exclude live resources.'], on: ['caretaker', 'memento'], note: '{"version": 2, "shapes": [...], "zoom": 1.5}   →  migrate_v1_to_v2() when loading old checkpoints', m: ['kept', 'bounded', 'exact'] },
    { tag: 'THEORY', n: 'Consequences', h: 'Consequences',
      p: ['Gains: **encapsulation preserved** (only the originator knows its state), the originator is **simplified** (it does not manage history itself), and undo/redo, “restore draft”, checkpoints and transactions become straightforward.',
        'Costs: **memory** and copying time for large states or frequent snapshots; caretakers must manage **lifetimes** (when to discard); and in languages like Python, opacity is only by convention.'],
      c: ['tip', 'Clean encapsulated undo; pay in memory unless state is immutable or diffs are used.'], on: ['memento', 'caretaker'], note: 'gain: encapsulation, simpler originator, undo/checkpoints   ·   cost: memory, copy time, lifetime management', m: ['kept', 'cost', 'exact'] },
    { tag: 'CASE', n: 'Memento vs Command', h: 'Memento versus Command for undo',
      p: ['Two ways to undo: **Command** stores how to **reverse** an operation (delete what was inserted): compact, but every command must implement a correct inverse. **Memento** stores the **state before** the operation: simple and always correct, but larger. They combine: a command can hold a memento taken before it executed and restore it in `undo()`, which is the easiest way to make complex commands undoable.',
        'Memento versus **Prototype**: both copy state, but a prototype’s copy becomes a new live object, while a memento is a frozen snapshot used only to restore the same originator.'],
      c: ['key', 'Command undo = inverse operation; Memento undo = restore the previous state; combine them for complex commands.'], on: ['memento'], table: [['Approach', 'Stores', 'Trade-off'], ['Command inverse', 'how to reverse', 'compact; must be correct per command'], ['Memento', 'state before', 'simple; uses memory'], ['Command + Memento', 'snapshot inside the command', 'simple and per-operation']], note: 'class Edit(Command):\n    def execute(self): self.before = self.doc.save(); ...\n    def undo(self): self.doc.restore(self.before)', m: ['kept', 'per snapshot', 'compare'] },
    { tag: 'TRADE-OFF', n: 'Pitfalls', h: 'Pitfalls',
      p: ['**Shallow snapshots** that change with the originator. **Caretakers reading memento internals** (coupling returns). **Unbounded history** (memory leak). **Restoring partial state** (forgetting a field added later). **Snapshotting resources** (locks, sockets). **Unpickling untrusted checkpoints**.',
        'Also: restoring a memento into a **different** originator instance, or after the originator was reconfigured, can produce invalid combinations; validate in `restore`.'],
      c: ['warn', 'Deep-enough copies, opaque contents, bounded history, all fields, no resources, no untrusted pickle.'], bad: ['caretaker'], note: 'history = []           # grows forever in a long editing session → deque(maxlen=100)', m: ['kept', 'careful', 'exact'] },
    { tag: 'CASE', n: 'Real uses', h: 'Memento in real code',
      p: ['**Databases**: `SAVEPOINT` and `ROLLBACK TO SAVEPOINT` (Django `transaction.savepoint()`, SQLAlchemy `begin_nested()`). **Machine learning**: PyTorch `model.state_dict()` / `optimizer.state_dict()` and `load_state_dict()` are mementos; training checkpoints let jobs resume. **LangGraph checkpointers** save agent state after every step for resume, time travel and human-in-the-loop review.',
        'Editors’ undo stacks, browser `history.pushState` state objects, game save files, form drafts in localStorage, and `random.getstate()`/`setstate()` (snapshotting a random generator) are all mementos.'],
      c: ['tip', 'SAVEPOINT, state_dict(), LangGraph checkpoints, random.getstate(): mementos everywhere.'], on: ['memento', 'caretaker'], note: 'state = random.getstate(); a = random.random(); random.setstate(state); b = random.random(); a == b → True', m: ['kept', 'per snapshot', 'common'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: Memento',
      table: [['Aspect', 'Summary'], ['Intent', 'capture and restore state without breaking encapsulation'], ['Participants', 'Originator, Memento, Caretaker'], ['Python', 'frozen dataclass of immutable data; private class or token for opacity'], ['Strategies', 'full snapshot, diffs, structural sharing'], ['Watch', 'shallow copies, unbounded history, untrusted pickle, versioning'], ['Seen in', 'SAVEPOINT, state_dict, LangGraph checkpoints, random.getstate']],
      c: ['tip', 'Next: Observer.'], on: ['client', 'originator', 'memento', 'caretaker', 'state'], note: 'snapshot now, restore later, never peek', m: ['kept', 'per snapshot', 'exact'] },
  ],
  code: { title: 'PYTHON', src: `import json, random
from collections import deque
from dataclasses import dataclass

@dataclass(frozen=True)
class _EditorMemento:                       # module-private, immutable contents
    _shapes: tuple
    _zoom: float

class Editor:                               # Originator
    def __init__(self):
        self._shapes, self._zoom = [], 1.0
    def add(self, shape): self._shapes.append(shape)
    def zoom(self, z): self._zoom = z
    def save(self):
        return _EditorMemento(tuple(self._shapes), self._zoom)
    def restore(self, m):
        self._shapes, self._zoom = list(m._shapes), m._zoom
    def __repr__(self): return f"Editor(shapes={self._shapes}, zoom={self._zoom})"
    # persistence with a schema version
    def to_json(self): return json.dumps({"version": 1, "shapes": self._shapes, "zoom": self._zoom})
    @classmethod
    def from_json(cls, text):
        data = json.loads(text)
        if data.get("version") != 1:
            raise ValueError("unknown checkpoint version")
        e = cls(); e._shapes, e._zoom = [tuple(s) for s in data["shapes"]], data["zoom"]
        return e

class History:                              # Caretaker: stores, never inspects
    def __init__(self, limit=50): self._undo = deque(maxlen=limit)
    def backup(self, originator): self._undo.append(originator.save())
    def undo(self, originator):
        if self._undo:
            originator.restore(self._undo.pop())

ed, hist = Editor(), History()
hist.backup(ed); ed.add(("circle", 10))
hist.backup(ed); ed.add(("square", 4))
hist.backup(ed); ed.zoom(2.0)
print("now     :", ed)
hist.undo(ed); print("undo 1  :", ed)
hist.undo(ed); print("undo 2  :", ed)

# the shallow-snapshot bug
class BadEditor(Editor):
    def save(self): return _EditorMemento(self._shapes, self._zoom)   # shares the list!
bad = BadEditor()
snap = bad.save()
bad.add(("line", 1))
print("bad snapshot changed with the editor:", snap._shapes)

# persisted checkpoint round trip
cp = ed.to_json()
print("checkpoint:", cp, "| restored:", Editor.from_json(cp))

# a memento in the standard library
state = random.getstate()
a = random.random()
random.setstate(state)
print("random.getstate() memento restores the sequence:", a == random.random())` },
  quiz: [
    ['Who may look inside a memento?', ['The caretaker', 'Only the originator', 'Anyone'], 1, 'Caretakers only store it.'],
    ['Why store tuple(self._shapes) instead of self._shapes?', ['Speed', 'So later edits to the live list cannot change the snapshot', 'JSON needs tuples'], 1, 'Snapshots must not drift.'],
    ['Which is a memento in ML frameworks?', ['model.state_dict()', 'model.forward()', 'torch.cuda'], 0, 'Save and load_state_dict to restore.'],
  ] }),
/* == end dp-memento == */
/* == dp-chain-of-responsibility == */
'dp-chain-of-responsibility': lesson({
  min: 36,
  learn: ["Recognise a sender that is hard-wired to its receivers","Build the classic chain of linked handlers with a safe end","Tell “the first one that can” from “everybody, and anybody may stop”","Write chains as lists of functions and as call_next middleware","Find silent drops, forgotten forwarding and a wrong order","See the chains Python itself runs: exceptions, logging, imports, urllib"],
  met: ["Input", "Operation", "Result"],
  boxes: [["client","Sender","user","has a claim"],["handler","Handler","layers","handle or pass on"],["h1","Team lead","check","up to 1,000"],["h2","Manager","check","up to 10,000"],["end","The end","flag","nobody left"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "7,500 for a fair", h: "Who signs this claim?", 
      p: ["Bob hands in a claim for 7,500: a stand at a trade fair. In his company a team lead may sign up to 1,000, a manager up to 10,000, a director up to 100,000. Bob does not know these numbers, and he should not have to. In an office the matter is simple. He puts the paper on his team lead’s desk. “Too much for me”, says the lead, and lays it on the next desk. The manager signs.",
          "Nobody in this story knows everything. Bob knows one desk, the lead knows one limit and one next desk. Still each claim reaches the right person, and when a finance department is founded, somebody pushes one more desk into the row. This lesson puts that row of desks into code. We build it with objects, then with plain functions, and then look at four chains that run inside Python every day without anybody calling them a pattern."],
      c: ["key","The sender knows only the first desk. Each desk decides: mine, or the next one’s."], on: ["client"], o: {"mem":{"l":"7,500 for a fair","c":["a claim for 7,500","lead: too much, pass it on","the manager signs"],"hl":[2]}},
      f: [["client","mem","good","lead: too much, pass it on"]], note: "lead (1,000) → manager (10,000) → director (100,000)", m: ["a claim for 7,500","lead: too much, pass it on","the manager signs"] },
    { tag: "PROBLEM", n: "Hard-wired", h: "What is wrong with three lines of if?", 
      p: ["The first version is `if amount <= 1000: lead.approve(c) elif amount <= 10_000: manager.approve(c) else: director.approve(c)`. Honestly, for three fixed limits that is good code, and a pattern would only make it longer. The trouble begins with the wishes. Gift cards go to the fraud team first. In Spain the limit is 2,000. During holidays the deputy signs. Each wish opens this one function again, and it now has to know every department.",
          "The same disease appears in web code: one function of 200 lines that checks the login, counts requests, validates, answers and logs. You cannot test the counting without a login, and cannot use it for another address. The sign to look for is not the `if` itself. It is a **sender that knows all its receivers and their rules**. Whenever a rule changes, somebody edits code that only wanted to hand something in."],
      c: ["warn","A few fixed limits: keep the `if`. Rules that come, go and change places: the sender should not know them."], bad: ["client"], o: {"mem":{"l":"Hard-wired","c":["“gift cards to the fraud team first”","edit submit()","every sender is touched again"],"hl":[2]}},
      f: [["client","mem","bad","edit submit()"]], note: "if amount <= 1000: … elif amount <= 10_000: … else: …", m: ["“gift cards to the fraud team first”","edit submit()","every sender is touched again"] },
    { tag: "CONCEPT", n: "The idea", h: "How do sender and receiver get apart?", 
      p: ["**Chain of Responsibility** gives several objects a chance to deal with a request. They stand in a row, and the request goes along until one of them takes it. The book names three roles. The **Handler** is the common interface, here `handle(claim)`. A **ConcreteHandler** knows what it is able to do and who comes next. The **Client** hands the request to the head of the chain and waits for an answer.",
          "The important part is what each one does *not* know. The client does not learn who will answer. A handler knows neither its position nor the length of the row, only its successor. The knowledge about the order lives in a third place, the code that puts the row together, usually at the start of the program or from a settings file. That is why you can add, remove and swap handlers without touching the sender or the other handlers."],
      c: ["key","Three kinds of knowledge, three places: what I can do, who is next, and how the row is built."], on: ["handler"], o: {"mem":{"l":"The idea","c":["head.handle(claim)","forwarded as often as needed","one answer, and the sender never learns from whom"],"hl":[2]}},
      f: [["handler","mem","good","forwarded as often as needed"]], note: "Client → Handler.handle() → Handler.handle() → …", m: ["head.handle(claim)","forwarded as often as needed","one answer, and the sender never learns from whom"], hub: [["java","dp-chain"]] },
    { tag: "SOLUTION", n: "Linked handlers", h: "What does the classic form look like?", 
      p: ["Each handler keeps its successor in `_next`. The base class has the walk, and it is the same for everybody: can I do it? Then I do it. Otherwise, is there somebody after me? Then ask them. Otherwise say loudly that nobody was found. The subclasses fill in only two small methods, `can_approve` and `approve`. So the forwarding is written once, and no subclass can forget it.",
          "Linking gets pleasant with a method `then(handler)` that stores the successor and **returns it**. Now `lead.then(manager).then(director)` reads like the row itself. There is a trap in it: the value of this expression is the *last* handler, the director. Who writes `chain = lead.then(manager).then(director)` and calls `chain.handle(…)` starts at the end of the row, and the lead never sees a claim. Keep the head in a name of its own, then link."],
      c: ["key","The base class owns the walk. `then()` returns the next one, so remember the head yourself."], on: ["h1"], o: {"mem":{"l":"Linked handlers","c":["chain = lead.then(manager).then(director)","chain is the director","small claims skip the lead"],"hl":[2]}},
      f: [["h1","mem","good","chain is the director"]], note: "def then(self, handler): self._next = handler; return handler", m: ["chain = lead.then(manager).then(director)","chain is the director","small claims skip the lead"] },
    { tag: "THEORY", n: "Two families", h: "Does one handler work, or do all?", 
      p: ["Two quite different things carry this name, and in an interview it pays to say which one you mean. In the **pure chain** of the book exactly one handler does the work, and the others only pass the request on. Approvals are of this kind, and so is a click in a window that travels from the button to its panel until somebody uses it. The question at each station is: “Is it for me?”",
          "In a **pipeline** every station does something and passes the request on, but any of them may stop it. First the login, then the request counter, then the validation: each works on every request, and a wrong password ends the journey at the first. The question is: “May it continue?” Web middleware is of this kind. In the first family the normal case ends somewhere in the middle; in the second the normal case reaches the very end, and a stop is the exception."],
      c: ["key","Pure chain: the first one that can does it. Pipeline: everybody works, and anybody may stop."], on: ["handler"], o: {"mem":{"l":"Two families","c":["pure: no → no → yes","pipeline: ok → ok → ok → answer","pipeline stopped: ok → 429"],"hl":[2]}},
      f: [["handler","mem","good","pipeline: ok → ok → ok → answer"]], note: "“Is it for me?”   versus   “May it continue?”", m: ["pure: no → no → yes","pipeline: ok → ok → ok → answer","pipeline stopped: ok → 429"],
      table: [["Question","Pure chain","Pipeline"],["who works?","exactly one","everybody until a stop"],["normal end","in the middle","at the endpoint"],["nobody takes it","error or default","cannot happen: the endpoint answers"]] },
    { tag: "SOLUTION", n: "A list is enough", h: "Do you need classes at all?", 
      p: ["In Python the pure chain is a **list of functions**. Each one returns a result, or `None` for “not mine”, and a loop takes the first answer. Inserting, removing and sorting are ordinary list operations, and every handler can be tested as a plain function. No `_next`, no base class. Objects are worth it only if a handler has a state of its own, such as a limit from a settings file; even then a closure or a `partial` often does it.",
          "One trap is waiting: `if r := h(req): return r`. This asks whether the answer is *truthy*. A handler that correctly answers `0`, `\"\"` or `[]` is treated as if it had refused, and the request wanders on to somebody else. Write `is not None`. And if `None` itself can be a real answer, use a marker of your own: `PASS = object()`, compared with `is`. Python does the same with `NotImplemented`."],
      c: ["warn","Ask `is not None`, never “is it truthy”: 0 and an empty list are answers too."], on: ["h2"], o: {"mem":{"l":"A list is enough","c":["free shipping: a handler returns 0","if r := h(order)","skipped: the customer pays 2.50"],"hl":[2]}},
      f: [["h2","mem","good","if r := h(order)"]], note: "for h in handlers: if (r := h(req)) is not None: return r", m: ["free shipping: a handler returns 0","if r := h(order)","skipped: the customer pays 2.50"] },
    { tag: "SOLUTION", n: "call_next", h: "How does a pipeline station pass it on?", 
      p: ["In a pipeline each station is a function with two parameters: the request, and `call_next`, which stands for “all that comes after me”. The station decides freely. It may return an answer without calling it: stopped. It may call it and hand the answer back: passed on. It may do something **before** the call, **after** it, or both, such as starting and stopping a clock. So each layer sees the request on the way in and the answer on the way out.",
          "That is why people draw it as an onion. The request goes through the layers from the outside to the middle, and the answer comes back through the same layers in the opposite order. A list with a simple loop cannot do this, because it has no way back. In asynchronous frameworks it is the same with `await call_next(request)`. If you forget the `await` there, you hand out a coroutine instead of an answer."],
      c: ["key","Before `call_next` you see the request, after it the answer. Not calling it means: stop."], on: ["handler"], o: {"mem":{"l":"call_next","c":["log → auth → endpoint","the answer returns through auth → log","log sees request and answer"],"hl":[2]}},
      f: [["handler","mem","good","the answer returns through auth → log"]], note: "def log(req, call_next): resp = call_next(req); print(resp); return resp", m: ["log → auth → endpoint","the answer returns through auth → log","log sees request and answer"], hub: [["fast","middleware"]] },
    { tag: "CONCEPT", n: "Wrapping up", h: "How does a list become an onion?", 
      p: ["You have `[log, auth, limit]` and an endpoint, and want one function `app(req)`. Start in the middle and wrap outwards: first `limit` around the endpoint, then `auth` around that, then `log` around everything. So the loop runs over the **reversed** list, and each turn packs what exists so far into the next layer: `app = partial(mw, call_next=app)`. The first name in the list ends up outside and is the first to see a request.",
          "Why `partial`, and not `lambda req: mw(req, app)`? Because a lambda looks up `mw` and `app` only when it is called, and by then the loop is over. All layers would mean the last `mw`, and the final `app` would call itself until Python raises `RecursionError`. `partial` stores the values at once. Build the onion **once** at the start, not for each request. And know your framework: Django’s first entry is the outermost, while Starlette’s `add_middleware` puts the one added **last** outside."],
      c: ["key","Wrap from the inside out, so walk the list backwards. Store the values with `partial`, not with a lambda."], on: ["handler"], o: {"mem":{"l":"Wrapping up","c":["[log, auth, limit] + endpoint","reversed: limit, auth, log","log(auth(limit(endpoint)))"],"hl":[2]}},
      f: [["handler","mem","good","reversed: limit, auth, log"]], note: "for mw in reversed(mws): app = partial(mw, call_next=app)", m: ["[log, auth, limit] + endpoint","reversed: limit, auth, log","log(auth(limit(endpoint)))"] },
    { tag: "PROBLEM", n: "Nobody answers", h: "What happens at the end of the row?", 
      p: ["The pattern has one well-known gap: nobody promises that a request is taken. A claim for 900,000 passes three desks, falls off the last one, and a careless method returns `None`. Nothing crashes. Bob waits four weeks. So every pure chain needs an **end that speaks**: raise an exception with the request in its text, or put a last handler there that accepts everything and rejects it, writes it down, or asks a person.",
          "In a pipeline the same silence has another cause. A station checks something, finds all well, and its author forgets `return call_next(req)`. Python returns `None`, and the error shows up much later in a layer that wanted to read `resp.status`. Two small tests catch nearly everything: send a request that no handler wants, and send a harmless one through the **whole** pipeline. In `build()` you may also wrap each station with a check that refuses `None` by name."],
      c: ["warn","A chain without an end loses requests in silence. Raise, or end with a handler for everything."], bad: ["end"], o: {"mem":{"l":"Nobody answers","c":["a claim for 900,000","three times “not mine”, then None","nobody notices for weeks"],"hl":[2]}},
      f: [["end","mem","bad","three times “not mine”, then None"]], note: "raise Unhandled(f\"nobody can approve {claim.amount}\")", m: ["a claim for 900,000","three times “not mine”, then None","nobody notices for weeks"] },
    { tag: "PROBLEM", n: "The wrong order", h: "Why did the cache show foreign data?", 
      p: ["Every station sees only what the stations before it let through. Put the log after the login, and failed logins never appear in it, precisely the lines you need during an attack. Put the cache **before** the login, and it answers with the page it has just stored for Ada, no matter who asks. Nothing raises an exception, all tests of the single stations are green, and private data goes out. The order has become part of the logic, but it stands in a list that looks like decoration.",
          "So write the reason next to the list and test the finished pipeline, not only its parts. Look at hidden agreements too: if `limit` reads `req[\"user\"]`, it relies on `auth` having checked it, and swapping them is a `KeyError` at best. A common order is: errors, log, rough limit per address, login, limit per user, cache per user, endpoint. Expensive or private things stand inside, cheap refusals outside."],
      c: ["warn","The order is logic. Cheap refusals outside, private things inside, and a test over the whole row."], bad: ["handler"], o: {"mem":{"l":"The wrong order","c":["[cache, auth, page]","Ada’s page is stored, a stranger asks","the cache answers before auth looks"],"hl":[2]}},
      f: [["handler","mem","bad","Ada’s page is stored, a stranger asks"]], note: "errors → log → limit → auth → cache per user → endpoint", m: ["[cache, auth, page]","Ada’s page is stored, a stranger asks","the cache answers before auth looks"] },
    { tag: "THEORY", n: "Exceptions", h: "Which chain have you used since day one?", 
      p: ["A `raise` starts a pure chain. The exception is the request, and the calls that are still open are the row. Python looks at the innermost `try` first: does one `except` fit? If not, the function ends, and the one that called it is asked, up to the top of the program. There stands the end that speaks: `sys.excepthook` prints the traceback. The function that raised does not know who will deal with it, and that is exactly the decoupling of the pattern.",
          "Within one `try` there is a second, small chain: the `except` lines are asked **from top to bottom**, and the first fitting one wins, not the best fitting one. `except Exception` above `except KeyError` makes the lower line dead code. The third choice of a handler is also there: look at it, do something, and pass it on, by a bare `raise`. And `except: pass` is the handler that takes everything and tells nobody."],
      c: ["key","Raising is a pure chain up the stack. Inside a `try` the first fitting `except` wins, not the best one."], on: ["h1"], o: {"mem":{"l":"Exceptions","c":["except LookupError, then except KeyError","raise KeyError(\"x\")","LookupError takes it"],"hl":[2]}},
      f: [["h1","mem","good","raise KeyError(\"x\")"]], note: "raise → inner try → caller → caller → sys.excepthook", m: ["except LookupError, then except KeyError","raise KeyError(\"x\")","LookupError takes it"] },
    { tag: "CASE", n: "Logging", h: "Why does a message appear twice?", 
      p: ["The loggers of Python form a row by their names: `shop.db` passes its records to `shop`, and that one to the root logger. But it is no pure chain, because every logger on the way hands the record to **all its handlers** and then passes it on all the same. If you attach a handler to `shop.db` and one to the root, both print it. That is the famous double line. The cure is one handler at the root, or `propagate = False` where the journey should end.",
          "A detail that surprises even experienced people: on the way up the **level of the parent loggers is not asked**. Only the logger that received the call checks its own effective level, and later each *handler* checks its own. So `logging.getLogger(\"shop\").setLevel(ERROR)` does not silence a child that has been set to DEBUG itself. And if no handler is found anywhere, a handler of last resort writes warnings to stderr: another end that speaks."],
      c: ["key","A record visits all handlers up to the root. The levels of the parent loggers are not asked on the way."], on: ["h2"], o: {"mem":{"l":"Logging","c":["handlers at shop.db and at root","one call log.info(\"x\")","two lines: propagation, not a bug"],"hl":[2]}},
      f: [["h2","mem","good","one call log.info(\"x\")"]], note: "logging.getLogger(\"shop.db\").propagate = False", m: ["handlers at shop.db and at root","one call log.info(\"x\")","two lines: propagation, not a bug"] },
    { tag: "CASE", n: "In libraries", h: "Where do you meet chains made by others?", 
      p: ["`import json` runs along a chain: `sys.meta_path` is a list of finders, each is asked for a spec, `None` means “not mine”, and if all refuse, you get `ModuleNotFoundError`. `urllib.request` has both families in one object: its processors look at **every** request and response, while the openers are asked until one returns an answer. In pytest a hook declared with `firstresult=True` stops at the first result that is not `None`. In Django the middleware list is a pipeline.",
          "Operators know it too. For `a + b` Python asks `a.__add__`; if it returns `NotImplemented`, it asks `b.__radd__`, and if that refuses as well, you get a `TypeError`. And cooperative `super()` calls are a row along the MRO, in which each class may pass the call on. Once you know the shape, you ask the same three questions everywhere: what means “not mine”, who decides the order, and what happens at the end?"],
      c: ["key","Three questions for every chain: what means “not mine”, who orders the row, what stands at its end?"], on: ["handler"], o: {"mem":{"l":"In libraries","c":["import nosuch","each finder returns None","ModuleNotFoundError"],"hl":[2]}},
      f: [["handler","mem","good","each finder returns None"]], note: "for finder in sys.meta_path: spec = finder.find_spec(name, None)", m: ["import nosuch","each finder returns None","ModuleNotFoundError"],
      table: [["Chain","“Not mine”","The end"],["import","None","ModuleNotFoundError"],["a + b","NotImplemented","TypeError"],["pytest firstresult","None","None"],["exceptions","no fitting except","traceback"]] },
    { tag: "INTERVIEW", n: "When not", h: "When is another tool better?", 
      p: ["If the request carries an exact key, such as a file type or a command name, you need no row: a **dictionary** finds the handler in one step, and with 200 entries nobody asks 199 wrong ones. Chains pay off for rules that overlap or need a calculation: limits, patterns, “the first that has free capacity”. And if the three rules never change, leave the `if`. A chain costs something too: in the debugger you walk through six frames, and nobody sees in the code who will answer.",
          "“How is it different from a decorator?” is the usual next question. The structure is the same; the intent differs: a **decorator** always passes the call on and adds something, a chain link is allowed to keep it. A **mediator** is one central object that knows all and decides, whereas a chain spreads the decision over its links. An **observer** tells everybody, and nobody can stop it. Middleware honestly lies between chain and decorator, and you may say so."],
      c: ["key","Exact key: a dict. Overlapping rules: a chain. Always pass on: a decorator. Tell everybody: an observer."], on: ["client"], o: {"mem":{"l":"When not","c":["handler by file type “.csv”","30 links or one dict","HANDLERS[\".csv\"] is clearer and quicker"],"hl":[2]}},
      f: [["client","mem","good","30 links or one dict"]], note: "HANDLERS[kind](req)  # no chain needed", m: ["handler by file type “.csv”","30 links or one dict","HANDLERS[\".csv\"] is clearer and quicker"] },
    { tag: "RECAP", n: "The row of desks", h: "What do you take along?", 
      p: ["Say first which family you need: one that does it, or all that may stop it. For the first, a list of functions that return `None` for “not mine”, compared with `is not None`. For the second, stations with `call_next`, wrapped from the inside out. Give the row an end that speaks, treat the order as logic, and test the whole of it. Use linked objects when handlers have a state or must be rearranged while running.",
          "Bob’s claim took two desks. His next one, 500 for gift cards, is stopped by a fraud check that was pushed in front last week, and neither Bob nor the team lead had to change anything. But now the accountants have a new wish: they want to *keep* each request, carry it out later, and take it back if it was wrong. A request that is only passed along cannot do that. It has to become a thing of its own, and that is the next pattern: Command."],
      c: ["key","Name the family, define “not mine”, build the end, test the order."], on: ["end"], o: {"mem":{"l":"The row of desks","c":["500 for gift cards","the fraud check stands in front now","stopped, and no sender was changed"],"hl":[2]}},
      f: [["end","mem","good","the fraud check stands in front now"]], note: "fraud → lead → manager → director → Unhandled", m: ["500 for gift cards","the fraud check stands in front now","stopped, and no sender was changed"],
      table: [["Part","Remember"],["pure chain","first answer that `is not None`"],["pipeline","call_next, wrapped over the reversed list"],["end","raise or a handler for everything"],["order","is logic: write down why"]] },
  ],
  code: { title: 'PYTHON', name: "approvals.py", src: `from dataclasses import dataclass

@dataclass
class Claim:
    who: str
    amount: int
    note: str = ""

class Unhandled(Exception): pass

class Approver:
    def __init__(self):
        self._next = None
    def then(self, handler):
        self._next = handler
        return handler                       # the NEXT one, so calls can be chained
    def handle(self, claim):                 # the walk, written once
        if self.can_approve(claim):
            return self.approve(claim)
        if self._next is None:
            raise Unhandled(f"nobody can approve {claim.amount}")
        return self._next.handle(claim)
    def approve(self, claim):
        return f"{type(self).__name__} approved {claim.amount} for {claim.who}"

class TeamLead(Approver):
    def can_approve(self, c): return c.amount <= 1_000
class Manager(Approver):
    def can_approve(self, c): return c.amount <= 10_000
class Director(Approver):
    def can_approve(self, c): return c.amount <= 100_000
class FraudCheck(Approver):                  # added later, nobody else changes
    def can_approve(self, c): return "gift card" in c.note
    def approve(self, c): return f"BLOCKED {c.amount} for {c.who}"

head = TeamLead()
last = head.then(Manager()).then(Director())
for claim in (Claim("ada", 800), Claim("bob", 7_500), Claim("cy", 60_000)):
    print(head.handle(claim))
print("the expression returned the", type(last).__name__)
print("starting there:", last.handle(Claim("ada", 800)))
try:
    head.handle(Claim("dan", 900_000))
except Unhandled as e:
    print("unhandled:", e)

guarded = FraudCheck()
guarded.then(head)
print(guarded.handle(Claim("eve", 500, "gift card x10")))
print(guarded.handle(Claim("fay", 500, "taxi")))`, out: `TeamLead approved 800 for ada
Manager approved 7500 for bob
Director approved 60000 for cy
the expression returned the Director
starting there: Director approved 800 for ada
unhandled: nobody can approve 900000
BLOCKED 500 for eve
TeamLead approved 500 for fay
` },
  codes: [{ title: 'PYTHON', name: "middleware.py", src: `import functools

def log(req, call_next):
    resp = call_next(req)
    print(f"  log: {req.get('user')} {req['path']} -> {resp}")
    return resp

def auth(req, call_next):
    return call_next(req) if req.get("user") else "401 who are you?"

def limit(n):
    seen = {}                                # one counter per pipeline
    def mw(req, call_next):
        user = req["user"]                   # relies on auth standing before it
        seen[user] = seen.get(user, 0) + 1
        return call_next(req) if seen[user] <= n else "429 too many"
    return mw

def cache():
    pages = {}
    def mw(req, call_next):
        if req["path"] not in pages:
            pages[req["path"]] = call_next(req)
        return pages[req["path"]]
    return mw

def build(middlewares, endpoint):
    app = endpoint
    for mw in reversed(middlewares):         # from the inside out
        app = functools.partial(mw, call_next=app)
    return app

def page(req):
    return f"200 private page of {req['user']}"

print("log, auth, limit:")
app = build([log, auth, limit(2)], page)
for req in ({"path": "/"}, *[{"user": "ada", "path": "/me"}] * 3):
    app(req)

print("auth, log: refused requests leave no line")
build([auth, log], page)({"path": "/"})

print("cache before auth:")
app = build([cache(), auth], page)
app({"user": "ada", "path": "/me"})
print("  a stranger gets:", app({"path": "/me"}))
print("auth before cache:")
app = build([auth, cache()], page)
app({"user": "ada", "path": "/me"})
print("  a stranger gets:", app({"path": "/me"}))`, out: `log, auth, limit:
  log: None / -> 401 who are you?
  log: ada /me -> 200 private page of ada
  log: ada /me -> 200 private page of ada
  log: ada /me -> 429 too many
auth, log: refused requests leave no line
cache before auth:
  a stranger gets: 200 private page of ada
auth before cache:
  a stranger gets: 401 who are you?
` }, { title: 'PYTHON', name: "python_chains.py", src: `import io, logging, sys

def first(handlers, req, default):
    for h in handlers:
        if (r := h(req)) is not None:
            return r
    return default

def truthy(handlers, req, default):          # the trap: 0 counts as a refusal
    return next((r for h in handlers if (r := h(req))), default)

shipping = [lambda o: 0 if o["total"] >= 50 else None,
            lambda o: 2.5 if o["country"] == "DE" else None]
order = {"total": 80, "country": "DE"}
print("is not None:", first(shipping, order, 4.9), "| truthy:", truthy(shipping, order, 4.9))

# 1. imports: every finder is asked, None means "not mine"
def who_finds(name):
    for finder in sys.meta_path:
        if finder.find_spec(name, None) is not None:
            return getattr(finder, "__name__", type(finder).__name__)
    return "nobody: ModuleNotFoundError"
print("import sys    ->", who_finds("sys"))
print("import nosuch ->", who_finds("nosuch_module"))

# 2. operators: NotImplemented means "ask the other one"
class Metre:
    def __init__(self, n): self.n = n
    def __radd__(self, other): return f"Metre was asked about {other} + {self.n}"
print("int says      ->", (5).__add__(Metre(3)))
print("5 + Metre(3)  ->", 5 + Metre(3))

# 3. logging: the record visits every handler up to the root of this family
out = io.StringIO()
parent, child = logging.getLogger("lesson"), logging.getLogger("lesson.db")
parent.propagate = False
for logger, name in ((parent, "parent"), (child, "child")):
    h = logging.StreamHandler(out)
    h.setFormatter(logging.Formatter(name + " handler: %(message)s"))
    logger.handlers[:] = [h]
parent.setLevel(logging.ERROR)               # not asked on the way up
child.setLevel(logging.DEBUG)
child.debug("slow query")
print(out.getvalue(), end="")`, out: `is not None: 0 | truthy: 2.5
import sys    -> BuiltinImporter
import nosuch -> nobody: ModuleNotFoundError
int says      -> NotImplemented
5 + Metre(3)  -> Metre was asked about 5 + 3
child handler: slow query
parent handler: slow query
` }, { title: 'PYTHON', name: "urllib_chain.py", src: `import urllib.request

class Hello(urllib.request.BaseHandler):     # an opener for our own scheme
    def hello_open(self, req):
        return None if req.full_url.endswith("nobody") else f"Hello answers {req.full_url}"

class Second(urllib.request.BaseHandler):
    handler_order = 900                      # the default is 500: lower numbers come first
    def hello_open(self, req):
        return f"Second answers {req.full_url}"

class Stamp(urllib.request.BaseHandler):     # a processor: sees every request and response
    def hello_request(self, req):
        print("  Stamp sees the request")
        return req
    def hello_response(self, req, resp):
        print("  Stamp sees the response")
        return resp + " [stamped]"

opener = urllib.request.build_opener(Second, Hello, Stamp)
print(opener.open("hello://you"))
print(opener.open("hello://nobody"))`, out: `  Stamp sees the request
  Stamp sees the response
Hello answers hello://you [stamped]
  Stamp sees the request
  Stamp sees the response
Second answers hello://nobody [stamped]
` }],
  quiz: [["A handler in a list chain correctly answers 0. The loop says `if r := h(req): return r`. What happens?",["0 is returned","The answer counts as a refusal and the next handler is asked","TypeError"],1,"0 is falsy. Compare with `is not None`."],["`[log, auth, cache]` is built into a pipeline. Who sees a request first?",["log","cache","the endpoint"],0,"The first name ends up as the outermost layer, because the wrapping runs over the reversed list."],["How does a chain link differ from a decorator?",["It has another interface","It is allowed to keep or stop the request, a decorator always passes it on","It may not change the answer"],1,"Same structure, another intent."]],
  cheat: ["Pure chain: first handler that can, does it. Pipeline: all work, any may stop.","List of functions: `if (r := h(req)) is not None: return r`; never “if truthy”.","Linked objects: `then()` returns the next one, so keep the head in a name.","Middleware: `def mw(req, call_next)`; before the call = request, after it = answer.","Build: `for mw in reversed(mws): app = partial(mw, call_next=app)`; the first one is outermost.","Give it an end: raise `Unhandled` or add a handler for everything.","The order is logic: log outside, auth before cache.","In Python: exceptions, logger propagation, `sys.meta_path`, `NotImplemented`, urllib openers."],
}),
/* == end dp-chain-of-responsibility == */
};
