import { lesson } from '../mk.js';
// Module “Complete Design Patterns” "Complete Design Patterns", part C: behavioural patterns 1-6.
export default {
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
/* == dp-command == */
'dp-command': lesson({
  min: 38,
  learn: ["Say why a plain call cannot be undone, queued or logged","Write commands that remember what they need for undo","Keep undo and redo apart with two stacks","Use a function with bound arguments where no undo is needed","Send commands as messages and survive a double delivery","Choose between undoing and compensating"],
  met: ["Input", "Operation", "Result"],
  boxes: [["user","The trigger","user","button, key, queue"],["cmd","The command","box","do and undo"],["hist","The history","layers","two stacks"],["doc","The receiver","doc","does the work"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Ctrl+Z", h: "How does an editor take something back?", 
      p: ["Mia deletes a paragraph, goes on typing, and notices five minutes later that it was the wrong one. Ctrl+Z, Ctrl+Z, Ctrl+Z, and it is back. We press these keys hundreds of times a day, and hardly anybody asks how the program does it. It cannot simply run backwards. It must know *what* was done, in which order, and for each step *how* to reverse it. So somewhere the steps of the last minutes lie in a pile, as things you can take in your hand.",
          "That is the whole idea of this lesson: a request becomes an **object**. Once it is one, you may do more with it than carry it out. You can keep it, take it back, repeat it, write it to a log, send it to another computer, or carry it out tomorrow. Background jobs, database migrations and the tool calls of a language model all rest on the same trick. We start with the editor, because there you can see it best."],
      c: ["key","A request that is an object can be kept, undone, repeated, sent and delayed."], on: ["user"], o: {"mem":{"l":"Ctrl+Z","c":["a deleted paragraph, then 12 more steps","Ctrl+Z thirteen times","the paragraph is back"],"hl":[2]}},
      f: [["user","mem","good","Ctrl+Z thirteen times"]], note: "history: [insert “Hello”, delete 5..11, insert “!”]", m: ["a deleted paragraph, then 12 more steps","Ctrl+Z thirteen times","the paragraph is back"] },
    { tag: "PROBLEM", n: "The call is gone", h: "Why can a plain call not be undone?", 
      p: ["A toolbar button, a menu entry and a key all run `editor.delete(5, 6)`. It works. Then the wishes arrive: undo, a macro recorder, a log of who changed what, and the slow PDF export should run in the background. For all four the same thing is missing. A call is no object. It happens, and when it has returned, nothing in the program knows that it took place, with which numbers, and what stood there before.",
          "You could write the undo into the editor itself: a list of old texts, an `if` for each kind of action. Then the class that should only hold text learns about history, logs and queues, and each new action changes it in four places. The cut should run elsewhere. Whoever **triggers** something should not know what it is, and whoever **does** the work should not know that somebody keeps a list. Between the two belongs a thing of its own."],
      c: ["warn","After a call nothing is left that could be undone, logged, repeated or sent away."], bad: ["user"], o: {"mem":{"l":"The call is gone","c":["editor.delete(5, 6)","returns None","nobody knows which six characters were there"],"hl":[2]}},
      f: [["user","mem","bad","returns None"]], note: "button.on_click = lambda: editor.delete(5, 6)   # done and forgotten", m: ["editor.delete(5, 6)","returns None","nobody knows which six characters were there"] },
    { tag: "CONCEPT", n: "A request as a thing", h: "Who knows what in this pattern?", 
      p: ["**Command** packs a request into an object with one method, `execute()`, and mostly a second one, `undo()`. Inside are the arguments and the object that does the work. The book gives names to the parts. The **Receiver** does the work: our document. The **Command** knows the receiver and the arguments. The **Invoker** triggers it and may keep a history: the button, the editor, a queue. The **Client** builds the command and hands it over.",
          "Look at who does *not* know whom. The invoker calls `cmd.execute()` and has no idea whether text is being deleted or a lamp switched on. So one undo list serves all the actions that will ever be added. The document has no idea that commands exist. Keep it that way: the command should be thin. It remembers and calls; the real rules stay in the receiver, or else the same logic soon stands in five commands."],
      c: ["key","The invoker knows only `execute` and `undo`. The command remembers and calls, the receiver works."], on: ["cmd"], o: {"mem":{"l":"A request as a thing","c":["Delete(doc, 5, 6)","editor.run(cmd)","the editor does not know that it was a deletion"],"hl":[2]}},
      f: [["cmd","mem","good","editor.run(cmd)"]], note: "client → Command(receiver, arguments) → invoker.run(cmd) → receiver.delete(…)", m: ["Delete(doc, 5, 6)","editor.run(cmd)","the editor does not know that it was a deletion"], hub: [["java","dp-command"]] },
    { tag: "SOLUTION", n: "Remember for later", h: "What must a command keep for undo?", 
      p: ["Undoing an insertion is easy: delete as many characters as were inserted. Undoing a deletion is not: position 5 and length 6 do not tell you which letters stood there. So `execute()` first **copies what it is about to destroy**, `self.removed = doc.text[5:11]`, and only then deletes. `undo()` puts this text back. The rule in general: before you overwrite something, keep the old value, for afterwards nobody can give it back to you.",
          "When to copy matters just as much. Not in `__init__`, but in `execute()`. Between building the command and running it, the document may have changed, and after an undo and a redo it may look different again. Two more traps: an object that is kept in the history must not be changed from outside later, and a command that holds a *reference* to a list instead of a copy restores the new state instead of the old one."],
      c: ["key","Capture the old value inside `execute()`, directly before you destroy it, and as a copy."], on: ["cmd"], o: {"mem":{"l":"Remember for later","c":["“Hello world”, Delete(5, 6)","removed = “ world”, then delete","undo inserts “ world” again"],"hl":[2]}},
      f: [["cmd","mem","good","removed = “ world”, then delete"]], note: "self.removed = self.doc.text[self.pos:self.pos + self.n]", m: ["“Hello world”, Delete(5, 6)","removed = “ world”, then delete","undo inserts “ world” again"] },
    { tag: "THEORY", n: "Two stacks", h: "How do undo and redo stay in order?", 
      p: ["The editor holds two piles. `run(cmd)` carries a command out and lays it on the **undo pile**. Ctrl+Z takes the topmost one, calls `undo()`, and lays it on the **redo pile**. Ctrl+Y goes the other way: take it from redo, `execute()`, back to undo. The last thing done is the first one undone. It has to be so, because each command relies on the document looking exactly as it did when the command had just finished.",
          "And if Mia goes back three steps and then types something new? Then the three undone commands no longer fit: “delete at position 40” refers to a text that does not exist any more. So each new command **empties the redo pile**. People know this from daily life, mostly with a small curse. Some programs keep a tree with branches instead; Vim does. Limit the undo pile with `deque(maxlen=100)`, otherwise it grows until the evening."],
      c: ["key","Two stacks. A new command clears redo, because the undone ones belong to another past."], on: ["hist"], o: {"mem":{"l":"Two stacks","c":["run a, run b, undo, run c","redo pile [b] is cleared","undo pile [a, c]"],"hl":[2]}},
      f: [["hist","mem","good","redo pile [b] is cleared"]], note: "undo_stack = deque(maxlen=100); redo_stack = []", m: ["run a, run b, undo, run c","redo pile [b] is cleared","undo pile [a, c]"] },
    { tag: "TRADE-OFF", n: "Reverse or snapshot", h: "Is there always an opposite?", 
      p: ["For `x += 5` there is an opposite operation, `x -= 5`. For `x = 0`, “sort the list” or “sharpen the picture” there is none: the old state cannot be calculated from the new one. Then you need a **snapshot**: store the state before, and bring it back on undo. That is easy to write and always right, but costs memory, a whole picture for each brush stroke. The snapshot has a pattern of its own, Memento, later in this module.",
          "Real programs mix. Small changes remember the piece they replaced; for big ones there is a snapshot of the affected area only. And they **merge**: nobody wants to press Ctrl+Z eleven times for “Hello world”. Qt has `mergeWith` for that, where a new command may unite with the one on top of the pile, for example if both insert directly one after the other. Beware of numbers, by the way: `x += 0.1` and `x -= 0.1` do not always give back exactly the same float. Keep the old value instead."],
      c: ["key","An opposite where one exists, the old value where it does not, and merge tiny steps."], on: ["hist"], o: {"mem":{"l":"Reverse or snapshot","c":["x = 0.3: x += 0.1, x -= 0.1","0.30000000000000004","the kept old value 0.3 is exact"],"hl":[2]}},
      f: [["hist","mem","good","0.30000000000000004"]], note: "undo by opposite: small · undo by old state: always right", m: ["x = 0.3: x += 0.1, x -= 0.1","0.30000000000000004","the kept old value 0.3 is exact"],
      table: [["Way","Good for","Price"],["opposite operation","insert, add, move","not everywhere possible"],["old piece","delete, overwrite","a little memory"],["snapshot","sort, filter, import","a lot of memory"]] },
    { tag: "SOLUTION", n: "A function is enough", h: "When do you need no class?", 
      p: ["A command without undo is an action with its arguments already in it. Python has that built in: `functools.partial(send, \"ada\", lang=\"en\")`, a small closure or a bound method such as `lamp.on`. You store it in a list, hand it to a button, call it later with `()`. That is why the standard library has no class `Command`: `executor.submit(fn, *args)`, `loop.call_later(5, fn)` and `atexit.register(fn)` simply take a function. A class with nothing but `__init__` and `execute` is a function in disguise.",
          "One trap gets everybody once. `jobs = [lambda: send(u) for u in users]` builds five functions that all look up the same `u` when they are called, and so all write to the last person. `partial(send, u)` stores the value at once. Since Python 3.14 you can also leave a gap in the middle: `partial(pow, Placeholder, 2)` squares whatever comes. If you need undo, a name for the log, or a comparison, take a class after all."],
      c: ["key","No undo: `partial` or a closure. But no lambda in a loop, since it looks up the variable too late."], on: ["cmd"], o: {"mem":{"l":"A function is enough","c":["[lambda: n for n in range(3)]","call all three later","[2, 2, 2] instead of [0, 1, 2]"],"hl":[2]}},
      f: [["cmd","mem","good","call all three later"]], note: "jobs = [partial(send, u) for u in users]", m: ["[lambda: n for n in range(3)]","call all three later","[2, 2, 2] instead of [0, 1, 2]"] },
    { tag: "SOLUTION", n: "Several as one", h: "How do you undo a whole group?", 
      p: ["“Replace all” changes 40 places, but Mia expects **one** Ctrl+Z. So there is a command that contains others: `Macro([c1, c2, c3])`. Its `execute()` runs them in order, its `undo()` takes them back in **reverse** order. From outside it is a command like any other, and so macros may contain macros. This is the Composite pattern, and a recorded macro is nothing more than a list to which the editor appended for a while.",
          "What if the third of five fails? Then two are done, and the document is in a state that nobody wanted. A careful macro undoes the finished ones, backwards, and then raises the error again. You get “all or nothing” without a database. Python offers this as a ready tool: `contextlib.ExitStack`. After each step you register its opposite with `stack.callback(…)`; if something goes wrong, all are run in reverse, and if all went well, `stack.pop_all()` throws the list away."],
      c: ["key","Forwards to do, backwards to undo. If one fails, take back the finished ones and raise again."], on: ["hist"], o: {"mem":{"l":"Several as one","c":["steps 1, 2 done, 3 fails","undo 2, undo 1, raise","as if nothing had happened"],"hl":[2]}},
      f: [["hist","mem","good","undo 2, undo 1, raise"]], note: "with ExitStack() as s: book(); s.callback(cancel); pay(); s.pop_all()", m: ["steps 1, 2 done, 3 fails","undo 2, undo 1, raise","as if nothing had happened"] },
    { tag: "SOLUTION", n: "As a message", h: "How does a command reach another process?", 
      p: ["A command that holds a live document cannot leave the program. For a queue, a log file or an API it must be **pure data**: a frozen dataclass such as `PlaceOrder(command_id=\"c-1\", sku=\"book\", qty=2)`, with no methods. The knowledge of how to do it moves into a **handler**, a function registered for this type: `HANDLERS[type(cmd)](cmd)`. In big systems this small table is proudly called a command bus. Frozen, because a command that has been sent must not change afterwards.",
          "What goes in? Numbers and texts, not objects. An ORM row in a message cannot be packed, or is out of date when the worker reads it an hour later; send `order_id=42` and load the rest anew. Think of old messages too: after a deployment commands of yesterday are still in the queue. So add new fields with a default, and do not rename any. And check the content when it comes from outside, for a message is an input like any other."],
      c: ["key","Data without methods, ids instead of objects, frozen, and a handler per type."], on: ["cmd"], o: {"mem":{"l":"As a message","c":["PlaceOrder(\"c-1\", \"book\", 2)","json → queue → worker","HANDLERS[PlaceOrder](cmd)"],"hl":[2]}},
      f: [["cmd","mem","good","json → queue → worker"]], note: "@dataclass(frozen=True) class PlaceOrder: command_id: str; sku: str; qty: int", m: ["PlaceOrder(\"c-1\", \"book\", 2)","json → queue → worker","HANDLERS[PlaceOrder](cmd)"], hub: [["kafka","event-sourcing-cqrs"]] },
    { tag: "PROBLEM", n: "Delivered twice", h: "What if the worker gets it again?", 
      p: ["The worker charges the card and crashes before it can tell the queue “done”. The queue does the only sensible thing: it delivers the command again. Most queues promise **at least once**, not exactly once, so each command will run twice some day. For `status = \"paid\"` that is harmless, for `balance += 50` it is not. A handler that may run twice without damage is called **idempotent**, and for queued commands this is a duty.",
          "Two ways lead there. Word the command so that a repetition changes nothing: “set the quantity to 3” instead of “one more”. Or give each command an **id** and remember which ids are done; the second time you return the stored result. The note “c-1 is done” must be written in the **same transaction** as the effect. Otherwise the crash sits between the two, and you are back at the beginning. For a payment provider you send the id along as an idempotency key."],
      c: ["warn","At least once means: twice, some day. Same id, same transaction, no second effect."], bad: ["cmd"], o: {"mem":{"l":"Delivered twice","c":["Deposit(\"c-1\", 50) delivered twice","c-1 is already in done","the balance grows by 50, not 100"],"hl":[2]}},
      f: [["cmd","mem","bad","c-1 is already in done"]], note: "if cmd.command_id in done: return done[cmd.command_id]", m: ["Deposit(\"c-1\", 50) delivered twice","c-1 is already in done","the balance grows by 50, not 100"], hub: [["kafka","outbox"]] },
    { tag: "TRADE-OFF", n: "Out in the world", h: "Can everything be undone?", 
      p: ["No. A sent mail is read, a charged card has been charged, a parcel is on the lorry. `undo()` reaches only as far as your own memory. For everything beyond it there is a **compensation**, a new command that makes the effect good again: a refund, a cancellation, a mail saying “please ignore our last mail”. It is no return to the old state. Both entries stay on the bank statement, and the compensation itself can fail and must be repeated.",
          "Several steps over several services with one compensation each are called a **saga**: book the flight, book the hotel, charge the card; if the card fails, cancel the hotel and then the flight. It is our careful macro again, only with network calls and a stored state between them. So order the steps by how badly they can be taken back: what is easy to cancel first, what cannot be undone at the very end. Or wait a little: “undo send” in a mail program merely sends 30 seconds later."],
      c: ["key","Inside your program: undo. Outside: compensate. And put the irreversible step last."], on: ["doc"], o: {"mem":{"l":"Out in the world","c":["charge 50","refund 50","two entries on the statement, no return to before"],"hl":[2]}},
      f: [["doc","mem","good","refund 50"]], note: "book flight → book hotel → charge card ✗ → cancel hotel → cancel flight", m: ["charge 50","refund 50","two entries on the statement, no return to before"], hub: [["sys","sagas-outbox"]] },
    { tag: "CASE", n: "In your toolbox", h: "Which commands have you already used?", 
      p: ["`executor.submit(fn, 1, 2)` packs a function and its arguments and lets a thread run them later. `loop.call_later(5, fn)` gives you back a handle that you can `cancel()`, a command that can be called off. `sched` sorts commands by time. `atexit` runs them at the end of the program, the last registered first. In `argparse` you write `sub.set_defaults(func=build)` and then `args.func(args)`: the command line picks the command, and `main()` does not know which.",
          "In frameworks it is the same. A Celery task is a name plus arguments as JSON, and `.delay()` puts it in the queue. An Alembic migration has `upgrade()` and `downgrade()`, execute and undo for a database. Qt has `QUndoCommand` with `redo()` and `undo()`, and a ready `QUndoStack`. Django’s `manage.py` finds a class called `Command` by the file name. And the *tool call* of a language model is a command too: the model sends a name and arguments, your program decides whether to run it."],
      c: ["key","Function plus arguments, run by somebody else, later: whenever you see that, it is a command."], on: ["user"], o: {"mem":{"l":"In your toolbox","c":["loop.call_later(5, save)","handle.cancel()","the command never runs"],"hl":[2]}},
      f: [["user","mem","good","handle.cancel()"]], note: "parser.set_defaults(func=build) … args.func(args)", m: ["loop.call_later(5, save)","handle.cancel()","the command never runs"] },
    { tag: "INTERVIEW", n: "Near neighbours", h: "How is it different from Strategy and events?", 
      p: ["In code a Strategy and a Command look alike: an object with one method. The question they answer is different. A **Strategy** says *how* something is done; the caller needs the result now and hands over the data: `sorter.sort(items)`. A **Command** says *what* shall be done, with the data already inside, and the caller does not care about the result or the time. Strategies are swapped, commands are collected. An **event** is different again: “OrderPlaced” is a fact in the past tense, and nobody can refuse it, while `PlaceOrder` is a wish and may be turned down.",
          "When not to use it? When the button just has to call a function, and no undo, no queue and no log is in sight. Then `button.on_click = save` is the whole solution. Seven classes for seven calls are a typical case of too much pattern. A good answer in an interview names the trigger: “I need it as soon as a request has to live longer than its call.” Then tell them about undo, about double delivery, and about what cannot be undone."],
      c: ["key","Strategy: how. Command: what, with the data inside. Event: what has already happened."], on: ["cmd"], o: {"mem":{"l":"Near neighbours","c":["“the request must live longer than the call”","undo, queue, log, retry","Command"],"hl":[2]}},
      f: [["cmd","mem","good","undo, queue, log, retry"]], note: "PlaceOrder (a wish, may fail) → OrderPlaced (a fact)", m: ["“the request must live longer than the call”","undo, queue, log, retry","Command"],
      table: [["Pattern","Says","Tense"],["Strategy","how to do it","now"],["Command","what to do","future"],["Event","what happened","past"],["Memento","how it was","past state"]] },
    { tag: "RECAP", n: "The pile", h: "What do you take along?", 
      p: ["Without undo: a function with bound arguments. With undo: a small class that copies the old value inside `execute()`, two stacks, and a limit. Groups run forwards and are undone backwards, and if one fails, the finished ones are taken back. Across processes: frozen data with an id, a handler per type, and no second effect at the second delivery. What has left your program cannot be undone, only made good.",
          "Mia’s paragraph is back. Now she wants to go further: she would like to *write* commands, in a small input line, something like `repeat 3 delete word`. So the program has to read a text, understand how its parts belong together, and carry it out. That is a language, if only a tiny one, and the next pattern shows how little is needed for it: Interpreter."],
      c: ["key","A request that must live longer than its call becomes an object."], on: ["hist"], o: {"mem":{"l":"The pile","c":["undo","queue","log: one idea for all three"],"hl":[2]}},
      f: [["hist","mem","good","queue"]], note: "run → undo pile → redo pile → a new command clears redo", m: ["undo","queue","log: one idea for all three"],
      table: [["Need","Take"],["call it later","partial, closure"],["undo","class with execute and undo"],["send away","frozen dataclass + handler + id"],["outside world","compensation"]] },
  ],
  code: { title: 'PYTHON', name: "editor.py", src: `from collections import deque

class Document:                              # the receiver knows nothing of commands
    def __init__(self): self.text = ""
    def insert(self, pos, s): self.text = self.text[:pos] + s + self.text[pos:]
    def delete(self, pos, n): self.text = self.text[:pos] + self.text[pos + n:]

class Insert:
    def __init__(self, doc, pos, s): self.doc, self.pos, self.s = doc, pos, s
    def execute(self): self.doc.insert(self.pos, self.s)
    def undo(self): self.doc.delete(self.pos, len(self.s))
    def merge(self, other):                  # typed directly behind it? then one step
        if isinstance(other, Insert) and other.pos == self.pos + len(self.s):
            self.s += other.s
            return True
        return False

class Delete:
    def __init__(self, doc, pos, n): self.doc, self.pos, self.n = doc, pos, n
    def execute(self):
        self.removed = self.doc.text[self.pos:self.pos + self.n]    # before it is gone
        self.doc.delete(self.pos, self.n)
    def undo(self): self.doc.insert(self.pos, self.removed)
    def merge(self, other): return False

class Editor:                                # the invoker
    def __init__(self):
        self.undos, self.redos = deque(maxlen=100), []
    def run(self, cmd):
        cmd.execute()
        self.redos.clear()                   # another past: the undone ones do not fit
        if not (self.undos and self.undos[-1].merge(cmd)):
            self.undos.append(cmd)
    def undo(self):
        if self.undos:
            cmd = self.undos.pop(); cmd.undo(); self.redos.append(cmd)
    def redo(self):
        if self.redos:
            cmd = self.redos.pop(); cmd.execute(); self.undos.append(cmd)

doc, ed = Document(), Editor()
def show(label): print(f"{label:13} {doc.text!r:16} undo {len(ed.undos)}, redo {len(ed.redos)}")

for i, ch in enumerate("Hello world"):
    ed.run(Insert(doc, i, ch))
show("typed")
ed.run(Delete(doc, 5, 6)); show("delete")
ed.undo(); show("Ctrl+Z")
ed.undo(); show("Ctrl+Z")
ed.redo(); show("Ctrl+Y")
ed.run(Insert(doc, 0, "> ")); show("something new")
ed.redo(); show("Ctrl+Y: none")`, out: `typed         'Hello world'    undo 1, redo 0
delete        'Hello'          undo 2, redo 0
Ctrl+Z        'Hello world'    undo 1, redo 1
Ctrl+Z        ''               undo 0, redo 2
Ctrl+Y        'Hello world'    undo 1, redo 1
something new '> Hello world'  undo 2, redo 0
Ctrl+Y: none  '> Hello world'  undo 2, redo 0
` },
  codes: [{ title: 'PYTHON', name: "macro.py", src: `from contextlib import ExitStack
from functools import partial

class Do:
    """Two functions make a command with undo."""
    def __init__(self, do, undo): self.execute, self.undo = do, undo

class Macro:
    def __init__(self, *cmds): self.cmds = cmds
    def execute(self):
        done = []
        try:
            for c in self.cmds:
                c.execute()
                done.append(c)
        except Exception:
            for c in reversed(done):         # backwards, then report the error
                c.undo()
            raise
    def undo(self):
        for c in reversed(self.cmds): c.undo()

def fail(): raise RuntimeError("card refused")
say = lambda text: partial(print, "  ", text)
flight = Do(say("book flight"), say("cancel flight"))
hotel = Do(say("book hotel"), say("cancel hotel"))
card = Do(fail, say("refund"))

print("all goes well, then undo:")
trip = Macro(flight, hotel)
trip.execute(); trip.undo()

print("the third step fails:")
try:
    Macro(trip, card).execute()              # a macro inside a macro
except RuntimeError as e:
    print("   raised again:", e)

print("the same with ExitStack:")
def book(pay):
    with ExitStack() as stack:
        flight.execute(); stack.callback(flight.undo)
        hotel.execute(); stack.callback(hotel.undo)
        pay()
        stack.pop_all()                      # all well: forget the opposites
try:
    book(fail)
except RuntimeError as e:
    print("   raised again:", e)
book(say("card charged"))

users = ["ada", "bob", "cy"]
late = [lambda: u for u in users]
bound = [partial(str, u) for u in users]
print("lambda in a loop:", [job() for job in late])
print("partial         :", [job() for job in bound])`, out: `all goes well, then undo:
   book flight
   book hotel
   cancel hotel
   cancel flight
the third step fails:
   book flight
   book hotel
   cancel hotel
   cancel flight
   raised again: card refused
the same with ExitStack:
   book flight
   book hotel
   cancel hotel
   cancel flight
   raised again: card refused
   book flight
   book hotel
   card charged
lambda in a loop: ['cy', 'cy', 'cy']
partial         : ['ada', 'bob', 'cy']
` }, { title: 'PYTHON', name: "bus.py", src: `import json
from dataclasses import asdict, dataclass

@dataclass(frozen=True)
class Deposit:
    command_id: str
    account: str
    amount: int

@dataclass(frozen=True)
class Close:
    command_id: str
    account: str
    reason: str = "no reason given"          # a later field needs a default

class Bus:
    def __init__(self): self.handlers, self.names, self.done = {}, {}, {}
    def handles(self, cmd_type):
        def deco(fn):
            self.handlers[cmd_type] = fn
            self.names[cmd_type.__name__] = cmd_type
            return fn
        return deco
    def dispatch(self, cmd):
        if cmd.command_id in self.done:
            return f"{self.done[cmd.command_id]} (again, nothing done)"
        result = self.handlers[type(cmd)](cmd)
        self.done[cmd.command_id] = result   # with a database: same transaction as the effect
        return result
    def receive(self, text):                 # a message from a queue
        msg = json.loads(text)
        if msg["type"] not in self.names:    # an allow-list, never globals()[name]
            return f"refused: unknown command {msg['type']}"
        try:
            return self.dispatch(self.names[msg["type"]](**msg["data"]))
        except TypeError:
            return f"refused: wrong fields for {msg['type']}"

def pack(cmd): return json.dumps({"type": type(cmd).__name__, "data": asdict(cmd)})

bus, balance = Bus(), {"ada": 0}

@bus.handles(Deposit)
def deposit(cmd):
    balance[cmd.account] += cmd.amount
    return f"{cmd.account} has {balance[cmd.account]}"

@bus.handles(Close)
def close(cmd): return f"{cmd.account} closed: {cmd.reason}"

message = pack(Deposit("c-1", "ada", 50))
print(message)
print(bus.receive(message))
print(bus.receive(message))                  # the queue delivers it again
print(bus.receive(pack(Deposit("c-2", "ada", 5))))
print(bus.receive('{"type": "Close", "data": {"command_id": "c-3", "account": "bob"}}'))
print(bus.receive('{"type": "eval", "data": {}}'))
print(bus.receive('{"type": "Deposit", "data": {"account": "ada"}}'))
print("balance:", balance)`, out: `{"type": "Deposit", "data": {"command_id": "c-1", "account": "ada", "amount": 50}}
ada has 50
ada has 50 (again, nothing done)
ada has 55
bob closed: no reason given
refused: unknown command eval
refused: wrong fields for Deposit
balance: {'ada': 55}
` }],
  quiz: [["Where does a Delete command copy the text it needs for undo?",["In __init__","In execute(), directly before deleting","In undo()"],1,"Between building and running, the document may have changed."],["Mia undoes two steps and types a new letter. What happens to the redo pile?",["It stays","It is emptied","It is appended to undo"],1,"The undone commands refer to a text that no longer exists."],["A queue delivers the same Deposit twice. What protects the balance?",["A faster worker","An id that is stored together with the effect","A lock in the queue"],1,"The second delivery finds the id and does nothing."]],
  cheat: ["Command = a request as an object: `execute()`, mostly `undo()`, arguments inside.","Copy the old value in `execute()`, directly before it is destroyed.","Undo pile and redo pile; a new command clears redo; `deque(maxlen=…)` limits it.","No undo needed: `partial(fn, arg)` or a closure; no bare lambda in a loop.","Macro: forwards to do, backwards to undo; on an error take back what is done, then raise. `ExitStack` does it too.","Message: frozen dataclass with ids, a handler per type, an allow-list of names.","At least once: store the command id in the same transaction as the effect.","Outside your program there is no undo, only compensation; the irreversible step comes last."],
}),
/* == end dp-command == */
/* == dp-interpreter == */
'dp-interpreter': lesson({
  min: 42,
  learn: ["Explain why eval() is no way to run rules from users","Turn a sentence into a tree of small objects and evaluate it","Write a tokenizer and a parser with the right precedence","Add new operations with match, without touching the nodes","Borrow Python’s own parser through ast, with an allow-list","Defend a small language against hostile and endless input"],
  met: ["Input", "Operation", "Result"],
  boxes: [["text","The text","doc","typed by a person"],["tok","The tokens","list","words and signs"],["tree","The tree","graph","one object per part"],["val","The result","check","true or false"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Rosa’s rule", h: "How can a shop change rules without programmers?", 
      p: ["Rosa plans the discounts of a web shop. Today it is “customers in India with more than 1,000 in the cart”, next week “only for the plans pro and team”. Each time she writes a ticket, a programmer changes an `if`, and three days later it is online. She would rather type into a field: `country == \"IN\" and total > 1000`. The shop should understand this line, apply it to every customer, and do nothing else with it.",
          "So what we need is a **language**. A tiny one, with comparisons, `and`, `or` and brackets, but with everything that belongs to a language: words, a grammar, a meaning. That sounds like a subject for a whole term at university, and for Python or C it is. For Rosa’s field it takes about 60 lines. The pattern **Interpreter** is the heart of it: each part of a sentence becomes an object, and each object knows how to work itself out."],
      c: ["key","If the same kind of decision keeps coming as a sentence, give it a small language."], on: ["text"], o: {"mem":{"l":"Rosa’s rule","c":["country == \"IN\" and total > 1000","Ada: IN, 1,500","True: she gets the discount"],"hl":[2]}},
      f: [["text","mem","good","Ada: IN, 1,500"]], note: "text → tokens → tree → result", m: ["country == \"IN\" and total > 1000","Ada: IN, 1,500","True: she gets the discount"] },
    { tag: "PROBLEM", n: "eval is an open door", h: "Why not simply use eval?", 
      p: ["`eval(rule, {}, customer)` does everything Rosa wants, in one line. It also does everything *anybody* wants: `__import__(\"os\").remove(\"shop.db\")` is a fine Python expression too. Whoever can write into that field, or into the table behind it, runs code on your server with all your rights. This is called remote code execution, and there is nothing worse to find in a security report.",
          "The popular repair does not help: `eval(rule, {\"__builtins__\": {}})` takes away the names, but not the way to them. From an empty tuple one gets by `().__class__.__base__.__subclasses__()` to every class that is loaded in the program, and from there on to files and processes. Python was not built to lock code in. `ast.literal_eval` is safe in this respect, but it reads only *values* such as lists and numbers; it knows neither names nor comparisons. So we turn it round: not “all of Python minus something”, but “nothing, plus what we allow”."],
      c: ["warn","No `eval` for foreign text, not even with empty builtins. Allow single things instead of forbidding some."], bad: ["text"], o: {"mem":{"l":"eval is an open door","c":["eval(\"().__class__.__base__.__subclasses__()\", {\"__builtins__\": {}})","no name was needed","hundreds of classes lie open"],"hl":[2]}},
      f: [["text","mem","bad","no name was needed"]], note: "eval(rule)   # one line, one open door", m: ["eval(\"().__class__.__base__.__subclasses__()\", {\"__builtins__\": {}})","no name was needed","hundreds of classes lie open"] },
    { tag: "CONCEPT", n: "A sentence is a tree", h: "What does the computer see in the line?", 
      p: ["Read `country == \"IN\" and total > 1000` aloud, and you notice that it has parts within parts. On top stands an *and* with two sides. The left side is a comparison of a name with a text, the right one a comparison of a name with a number. Draw that, and you have a tree: the *and* at the top, the two comparisons below it, names and values as leaves. This is called an **abstract syntax tree**, AST for short. Blanks and brackets have disappeared, because the shape of the tree already says what belongs together.",
          "Once the tree stands there, the calculation is child’s play. Each node asks its children for their values and makes its own out of them. The *and* asks left and right. The comparison asks the name, which looks itself up in Ada’s data, and the number, which answers with itself. The results climb up, and at the top comes out `True`. No node knows the whole rule; each does its one small thing."],
      c: ["key","The shape of the tree holds the meaning. Values climb from the leaves to the root."], on: ["tree"], o: {"mem":{"l":"A sentence is a tree","c":["And(Cmp(country, \"IN\"), Cmp(total, 1000))","leaves: \"IN\", \"IN\", 1500, 1000","True and True"],"hl":[2]}},
      f: [["tree","mem","good","leaves: \"IN\", \"IN\", 1500, 1000"]], note: "And → Cmp(==) → Var, Lit  ·  Cmp(>) → Var, Lit", m: ["And(Cmp(country, \"IN\"), Cmp(total, 1000))","leaves: \"IN\", \"IN\", 1500, 1000","True and True"] },
    { tag: "SOLUTION", n: "A class per part", h: "What does the classic form look like?", 
      p: ["For each kind of part there is a class with a method `interpret(ctx)`. `Lit` holds a value and returns it. `Var` holds a name and looks it up. Parts without children are called **terminal**. `Cmp` and `And` hold other nodes and combine their answers; those are **nonterminal**. What is passed in, `ctx`, is the **context**: the data of this customer. The tree is built once, and then asked with a different context for each customer.",
          "If this reminds you of the Composite pattern, you are right: an AST is one, and `interpret` is its recursive operation. Frozen dataclasses suit the nodes well, since they compare by content and print readably, which makes tests short. Two small things are worth the care. `And` should use Python’s `and`, so the right side is not even asked when the left one is false. And `Var` should report an unknown name clearly, for Rosa will type `totl`, and `KeyError: 'totl'` tells her nothing."],
      c: ["key","Terminal: answers by itself. Nonterminal: asks its children. The context brings the data."], on: ["tree"], o: {"mem":{"l":"A class per part","c":["Cmp(\">\", Var(\"total\"), Lit(1000))","ctx = {\"total\": 1500}","1500 > 1000: True"],"hl":[2]}},
      f: [["tree","mem","good","ctx = {\"total\": 1500}"]], note: "class And: def interpret(self, ctx): return self.left.interpret(ctx) and self.right.interpret(ctx)", m: ["Cmp(\">\", Var(\"total\"), Lit(1000))","ctx = {\"total\": 1500}","1500 > 1000: True"], hub: [["java","dp-interpreter"]] },
    { tag: "THEORY", n: "The grammar", h: "Who decides what belongs together?", 
      p: ["`a or b and c` could mean two things. Python, and with it Rosa, takes the `and` first. That has to be written down somewhere, and the place for it is the **grammar**, a few lines which say what may consist of what. `or_expr: and_expr (\"or\" and_expr)*` means: an or-expression is one and-expression, and then any number of “or” with another one. `and_expr: cmp (\"and\" cmp)*`. And so on down to `value: NUMBER | STRING | NAME | \"(\" or_expr \")\"`.",
          "The trick lies in the floors. What binds **weakly** stands at the top, what binds **strongly** stands below. To find an *or*, the parser must first have finished an and-expression, so each *and* has been gathered before the *or* gets its turn. Nobody needs a table of priorities. The bracket in the lowest line leads back up to the top, and so anything may stand inside it. Write these five lines before you write any code; the code then follows from them nearly by itself."],
      c: ["key","One floor per strength: weak on top, strong at the bottom. Brackets lead back to the top."], on: ["tok"], o: {"mem":{"l":"The grammar","c":["a or b and c","and is gathered one floor lower","Or(a, And(b, c))"],"hl":[2]}},
      f: [["tok","mem","good","and is gathered one floor lower"]], note: "or_expr → and_expr → cmp → value → \"(\" or_expr \")\"", m: ["a or b and c","and is gathered one floor lower","Or(a, And(b, c))"],
      table: [["Floor","Rule"],["or_expr","and_expr (\"or\" and_expr)*"],["and_expr","cmp (\"and\" cmp)*"],["cmp","value (OP value)?"],["value","NUMBER, STRING, NAME, list, \"(\" or_expr \")\""]] },
    { tag: "SOLUTION", n: "Words first", h: "How does text become tokens?", 
      p: ["Before you can look at the grammar, you need words. The **tokenizer** cuts the line into pieces and says of each one what it is: a name, a number, a text, a sign. One regular expression with named groups is enough: it matches the next piece at the current place, `m.lastgroup` tells the kind, and then it goes on behind it. Blanks fall away here. If nothing fits, as with a `;`, you report it with the column: “column 12: what is ;?”.",
          "Two details decide whether it works. The order within the expression: `>=` must stand before `>`, otherwise it becomes two signs. And the **kind must travel with the piece**. If you hand on only the text, then in `city == \"or\"` the value `or` looks exactly like the word *or*, and the parser takes a town for an operator. So give each token three things: kind, value and column. The column costs nothing now, and is worth gold for every error message afterwards."],
      c: ["key","A token is kind, value and column. Long signs before short ones."], on: ["tok"], o: {"mem":{"l":"Words first","c":["total >= 10","one regex, again and again","(word, total, 0) (op, >=, 6) (num, 10, 9)"],"hl":[2]}},
      f: [["tok","mem","good","one regex, again and again"]], note: "TOKEN = re.compile(r'\\s*(?:(?P<num>\\d+)|\"(?P<str>[^\"]*)\"|(?P<word>\\w+)|(?P<op>>=|[<>()]))')", m: ["total >= 10","one regex, again and again","(word, total, 0) (op, >=, 6) (num, 10, 9)"] },
    { tag: "SOLUTION", n: "A method per rule", h: "How does the parser build the tree?", 
      p: ["Now each line of the grammar becomes one method. `or_expr()` calls `and_expr()`, and as long as the word “or” comes, it takes it, calls `and_expr()` again and joins both to an `Or`. `and_expr()` does the same with `cmp()`. `value()` takes one token and makes a leaf of it, or meets a bracket, calls `or_expr()` and demands the closing one. This is called **recursive descent**: you go down floor by floor, and the tree is built on the way back.",
          "The `while` loop has a deeper sense. In `10 - 4 - 3` it joins the first two and then hangs the third beside them: `(10 - 4) - 3`, which is 3. If you called the same method again for the right side instead, you would get `10 - (4 - 3)`, and that is 9. Finally, when `or_expr()` returns, all tokens must be used up. Without that check, `total > 5 banana` would be a valid rule, and Rosa would never learn about her typing error."],
      c: ["key","One method per grammar line, a loop for repetition, and at the end: nothing may be left."], on: ["tok"], o: {"mem":{"l":"A method per rule","c":["10 - 4 - 3","the loop joins from the left","3, while recursion on the right gives 9"],"hl":[2]}},
      f: [["tok","mem","good","the loop joins from the left"]], note: "node = self.and_expr(); while self.word(\"or\"): node = Or(node, self.and_expr())", m: ["10 - 4 - 3","the loop joins from the left","3, while recursion on the right gives 9"] },
    { tag: "SOLUTION", n: "A second question", h: "What if the tree should do more than calculate?", 
      p: ["Rosa’s rule works. Now the shop wants to show it nicely again, list which fields it uses, and translate it to SQL, so that the database finds all customers it fits. In the classic form each of these is one more method in each class. With six node kinds and four wishes you have 24 methods, and the code for SQL is scattered over six places. Python has a better tool for this: **`match`**. The nodes stay pure data, and each wish is *one* function that goes through all the cases.",
          "`case And(l, r): return f\"({sql(l)} AND {sql(r)})\"` takes the node apart and asks the parts again. All the SQL stands on one screen. The price is on the other side: if a new kind of node comes, you have to find every such function. So end each with `case _: raise TypeError(node)`, or it returns `None` in silence. Which form is right? Ask what will grow: new kinds of nodes speak for methods, new questions for `match`. The pattern Visitor comes back to this."],
      c: ["key","Many node kinds: a method in each class. Many operations: one function with `match` for each."], on: ["tree"], o: {"mem":{"l":"A second question","c":["to_sql(And(…))","match takes the node apart","(country = ? AND total > ?) plus the values"],"hl":[2]}},
      f: [["tree","mem","good","match takes the node apart"]], note: "match node: case Lit(v): … case Var(n): … case Cmp(op, l, r): … case _: raise TypeError(node)", m: ["to_sql(And(…))","match takes the node apart","(country = ? AND total > ?) plus the values"] },
    { tag: "SOLUTION", n: "Borrow Python’s parser", h: "Do you have to write a parser at all?", 
      p: ["If Rosa’s language looks like Python anyway, Python can do the reading. `ast.parse(rule, mode=\"eval\")` gives you a finished tree, with precedence, brackets and good error messages, and **runs nothing**. Then you walk through this tree yourself and handle only the kinds you want: `BoolOp`, `Compare`, `Name`, `Constant`, `List`. Everything else ends in `case _`, and there you refuse. A call, an attribute, a lambda: unknown, so forbidden. That is the allow-list which `eval` lacks.",
          "Do not give the checked tree back to `eval`, although it is tempting. Calculate yourself, then only your own code ever runs. Know the surprises: `1 < x < 5` is *one* `Compare` with two operators, `a and b and c` *one* `BoolOp` with three values. And look at tutorials with care, for `ast.Num` and `ast.Str` are gone **since Python 3.14**; since 3.8 all values are `ast.Constant`. This way suits you if Python’s grammar is fine for your users."],
      c: ["key","`ast.parse` reads and runs nothing. Walk it yourself, and refuse whatever you do not know."], on: ["text"], o: {"mem":{"l":"Borrow Python’s parser","c":["__import__(\"os\").remove(\"x\")","ast.parse, then your walk","ValueError: Call is not allowed"],"hl":[2]}},
      f: [["text","mem","good","ast.parse, then your walk"]], note: "tree = ast.parse(rule, mode=\"eval\").body", m: ["__import__(\"os\").remove(\"x\")","ast.parse, then your walk","ValueError: Call is not allowed"] },
    { tag: "THEORY", n: "Read once, run often", h: "How does it become fast?", 
      p: ["A million customers, one rule. The worst mistake would be to read the text anew for each: cutting and parsing costs far more than calculating. So build the tree **once** and keep it, for example with `@cache` on the function that takes the text. That alone is mostly enough. This is also what the module `re` does with your patterns: it keeps the compiled form of the last few hundred, which is why `re.search(pattern, text)` in a loop is not as slow as one fears.",
          "If the walk itself becomes the brake, turn the tree into a **function**. Each node returns a closure: `Cmp` builds the closures of its two sides and gives back `lambda ctx: op(left(ctx), right(ctx))`. Now the question “which kind are you?” is asked once, while building, and no longer for each customer. This is real compiling, only that the target is not machine code but Python functions. If the data lies in a database anyway, translate the tree to SQL, and let the database do the work."],
      c: ["key","Parse once, calculate often. Then, if needed, turn the tree into closures or into SQL."], on: ["val"], o: {"mem":{"l":"Read once, run often","c":["1 rule, 10,000 customers","parse 1 time, not 10,000 times","the kind of each node is asked once"],"hl":[2]}},
      f: [["val","mem","good","parse 1 time, not 10,000 times"]], note: "def build(node): … return lambda ctx: op(left(ctx), right(ctx))", m: ["1 rule, 10,000 customers","parse 1 time, not 10,000 times","the kind of each node is asked once"] },
    { tag: "PROBLEM", n: "Hostile input", h: "What can a small language still do to you?", 
      p: ["No foreign code runs any more, but your server can still be stopped. Ten thousand opening brackets: a recursive parser dives until `RecursionError`. If you allow powers, `9 ** 9 ** 9` calculates until the memory is full. `\"a\" * 10 ** 10` makes a text of ten gigabytes. And if you allow regular expressions, one evil pattern keeps a processor busy for hours. None of it is a break-in, and all of it brings the shop down.",
          "So **limits** belong to the language: length of the text, depth of nesting, number of nodes. Leave out operators that can grow without bounds, or check the operands first. Count the steps if there are loops. Hand over only plain data in the context, never your ORM objects: with attribute access `customer.company.owner.password` would be a question like any other. And catch your own errors at the edge, so that a wrong rule is a message for Rosa, with the column, and not a crash for the customers."],
      c: ["warn","Safe means: no foreign code *and* an end in sight. Limit length, depth and growth."], bad: ["text"], o: {"mem":{"l":"Hostile input","c":["\"(\" * 10_000","depth limit 50","“column 51: nested too deeply” instead of a crash"],"hl":[2]}},
      f: [["text","mem","bad","depth limit 50"]], note: "if depth > 50: raise RuleError(\"nested too deeply\")", m: ["\"(\" * 10_000","depth limit 50","“column 51: nested too deeply” instead of a crash"] },
    { tag: "SOLUTION", n: "Without any text", h: "Can Python itself be the language?", 
      p: ["If not Rosa but a programmer writes the rule, you need no text at all. In SQLAlchemy you write `User.age > 18`, in Django `Q(age__gt=18) & Q(city=\"Pune\")`, in pandas `df[\"total\"] > 1000`. That looks like calculating, yet nothing is calculated. The class has an `__gt__` which returns a *node* instead of `True`. Python’s own parser builds the tree, your operators catch it, and afterwards it is turned into SQL or into a mask. This is called an embedded language.",
          "There is a limit: `and`, `or` and `not` cannot be redefined, since Python decides there by the truth value. So these libraries use `&`, `|` and `~`, and they bind **more strongly** than `>`. Therefore the brackets in `(F(\"total\") > 1000) & (F(\"plan\") == \"pro\")` are a must. And define `__bool__` in such a class so that it raises an exception. Otherwise somebody writes `a and b`, gets only `b` without any error, and half of the rule has disappeared."],
      c: ["key","Operators that return nodes build the tree for free. Use `&` with brackets, and make `bool()` an error."], on: ["tree"], o: {"mem":{"l":"Without any text","c":["F(\"total\") > 1000","__gt__ returns a node","Cmp(\">\", Var(\"total\"), Lit(1000))"],"hl":[2]}},
      f: [["tree","mem","good","__gt__ returns a node"]], note: "rule = (F(\"total\") > 1000) & (F(\"plan\") == \"pro\")", m: ["F(\"total\") > 1000","__gt__ returns a node","Cmp(\">\", Var(\"total\"), Lit(1000))"] },
    { tag: "CASE", n: "You use ten of them", h: "Where are small languages in Python?", 
      p: ["Regular expressions are one: `re.compile` builds a program for a small machine, and `re` runs it. Format specifications, `f\"{x:>10.2f}\"`, date patterns such as `%Y-%m-%d`, `glob` with `*.py`, cron lines, `string.Template`, Jinja: each a text with a grammar that somebody interprets. `pandas.DataFrame.query(\"total > 1000\")` is nearly Rosa’s field. Alarm rules, search boxes with `status:open`, and the policies of cloud providers belong here as well.",
          "Since Python 3.14 there is a new relative: a **t-string**. `t\"Hello {name}\"` looks like an f-string, but returns no text. It returns a `Template` with its fixed parts and its values *apart* from each other. What becomes of it is decided by a function of yours: escape the values for HTML, or put `?` into SQL and pass the values separately. Python takes over the reading, you write the interpreter. It is an invitation to small languages that are safe from the start."],
      c: ["key","re, format codes, glob, Jinja, query: text with a grammar. A t-string hands you the parts already separated."], on: ["val"], o: {"mem":{"l":"You use ten of them","c":["t\"<b>{name}</b>\" with name = \"<script>\"","your function escapes the values only","<b>&lt;script&gt;</b>"],"hl":[2]}},
      f: [["val","mem","good","your function escapes the values only"]], note: "for part in template: part is a str or an Interpolation", m: ["t\"<b>{name}</b>\" with name = \"<script>\"","your function escapes the values only","<b>&lt;script&gt;</b>"] },
    { tag: "INTERVIEW", n: "A language that grows", h: "When should you not do this?", 
      p: ["Nobody plans a bad programming language; it grows. First comparisons, then “just a small variable”, then functions, then loops, and after two years Rosa’s field has become a language without a debugger, without tests and without documentation, which one person understands. Watch for the moment when rules need more than a yes or no from given data. Then it is more honest to embed a finished language made for this purpose, such as CEL from Google or Lua, or to let a programmer write Python after all.",
          "Below it there is a limit too. If Rosa’s rules always have the form “field, comparison, value”, then three selection boxes and a list of triples are enough, with no text and no parser: `all(OPS[op](c[f], v) for f, op, v in rule)`. And for a big grammar take a tool: *Lark* gets the grammar as text and builds the parser. In an interview say the two halves apart: the **pattern** is the tree and its evaluation; parsing is not part of it, only its usual neighbour."],
      c: ["key","Fixed form: a list of triples. Small grammar: by hand. Big grammar: Lark. Real programs: a real language."], on: ["text"], o: {"mem":{"l":"A language that grows","c":["field, operator, value","three selection boxes","no parser, no syntax errors"],"hl":[2]}},
      f: [["text","mem","good","three selection boxes"]], note: "rule = [(\"country\", \"==\", \"IN\"), (\"total\", \">\", 1000)]", m: ["field, operator, value","three selection boxes","no parser, no syntax errors"],
      table: [["Your rules are …","Take"],["triples joined by “and”","a list and a loop"],["expressions like Python","ast with an allow-list"],["a small grammar of your own","tokenizer + recursive descent"],["a large grammar","Lark or another generator"],["whole programs","a finished embedded language"]] },
    { tag: "RECAP", n: "From line to answer", h: "What do you take along?", 
      p: ["Cut the text into tokens with kind and column. Write the grammar as floors, weak on top, and make one method of each. Build a tree of small frozen nodes, once, and ask it for each customer. New questions about the tree become functions with `match`. If Python’s syntax is good enough, let `ast.parse` read and walk the tree yourself. Never `eval`, and never without limits for length and depth.",
          "Rosa types her rule on Monday and sees at once which customers it fits. On Tuesday she forgets a bracket, and the field tells her the column. While you look at the tree, something else may strike you: again and again we walked through a structure, piece by piece, tokens from left to right and nodes from top to bottom. “Give me the next one, and don’t tell me how you are built inside”: this wish is so frequent that Python has built a pattern for it into the language. It is the Iterator."],
      c: ["key","Tokens, tree, answer. Allow instead of forbid, parse once, set limits."], on: ["val"], o: {"mem":{"l":"From line to answer","c":["one line of text","tokens → tree → interpret(ctx)","True, False, or an error with its column"],"hl":[2]}},
      f: [["val","mem","good","tokens → tree → interpret(ctx)"]], note: "rule = parse(text); [c for c in customers if rule.interpret(c)]", m: ["one line of text","tokens → tree → interpret(ctx)","True, False, or an error with its column"],
      table: [["Part","Remember"],["tokens","kind, value, column"],["grammar","weak on top, brackets lead back up"],["tree","frozen dataclasses, built once"],["safety","allow-list and limits"]] },
  ],
  code: { title: 'PYTHON', name: "rules.py", src: `import operator, re
from dataclasses import dataclass

class RuleError(Exception): pass

@dataclass(frozen=True)
class Lit:
    value: object
    def interpret(self, ctx): return self.value
@dataclass(frozen=True)
class Var:
    name: str
    def interpret(self, ctx):
        if self.name not in ctx:
            raise RuleError(f"there is no field {self.name!r}, only {', '.join(ctx)}")
        return ctx[self.name]

OPS = {"==": operator.eq, "!=": operator.ne, ">=": operator.ge, "<=": operator.le,
       ">": operator.gt, "<": operator.lt, "in": lambda a, b: a in b}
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

TOKEN = re.compile(r'\\s*(?:(?P<num>\\d+(?:\\.\\d+)?)|"(?P<str>[^"]*)"|(?P<word>[A-Za-z_]\\w*)'
                   r'|(?P<op>==|!=|>=|<=|[<>()\\[\\],]))')        # long signs first

def tokenize(text):
    pos, out, text = 0, [], text.rstrip()
    while pos < len(text):
        m = TOKEN.match(text, pos)
        if not m: raise RuleError(f"column {pos}: what is {text[pos:].strip()[0]!r}?")
        out.append((m.lastgroup, m[m.lastgroup], m.start(m.lastgroup)))
        pos = m.end()
    return out + [("end", "the end", len(text))]

class Parser:                                # one method per line of the grammar
    def __init__(self, text): self.toks, self.i, self.depth = tokenize(text), 0, 0
    def take(self, kind, *values):
        k, v, _ = self.toks[self.i]
        if k == kind and v in values:        # the kind counts: "or" in quotes is no operator
            self.i += 1
            return v
    def fail(self, why): raise RuleError(f"column {self.toks[self.i][2]}: {why}, found {self.toks[self.i][1]}")
    def parse(self):
        node = self.or_expr()
        if self.toks[self.i][0] != "end": self.fail("the rule should end here")
        return node
    def or_expr(self):
        node = self.and_expr()
        while self.take("word", "or"): node = Or(node, self.and_expr())
        return node
    def and_expr(self):
        node = self.cmp()
        while self.take("word", "and"): node = And(node, self.cmp())
        return node
    def cmp(self):
        left = self.value()
        op = self.take("op", "==", "!=", ">=", "<=", ">", "<") or self.take("word", "in")
        return Cmp(op, left, self.value()) if op else left
    def value(self):
        if self.take("op", "("):
            self.depth += 1
            if self.depth > 50: raise RuleError(f"column {self.toks[self.i][2]}: nested too deeply")
            node = self.or_expr()
            if not self.take("op", ")"): self.fail("a bracket is not closed")
            self.depth -= 1
            return node
        if self.take("op", "["):
            items = [self.value().value]
            while self.take("op", ","): items.append(self.value().value)
            if not self.take("op", "]"): self.fail("the list is not closed")
            return Lit(tuple(items))
        kind, v, _ = self.toks[self.i]
        if kind in ("end", "op") or v in ("and", "or", "in") and kind == "word": self.fail("a value is missing")
        self.i += 1
        return Var(v) if kind == "word" else Lit(float(v) if kind == "num" else v)

customers = [{"name": "Ada", "country": "IN", "total": 1500, "plan": "pro"},
             {"name": "Bob", "country": "IN", "total": 900, "plan": "team"},
             {"name": "Cy", "country": "US", "total": 5000, "plan": "free"}]

for text in ('country == "IN" and total > 1000',
             'plan in ["pro", "team"] or total >= 5000',
             'country == "US" or country == "IN" and total < 1000'):
    rule = Parser(text).parse()              # once
    print(text, "->", [c["name"] for c in customers if rule.interpret(c)])
print(Parser('a or b and c').parse())
print(Parser('city == "or"').parse())

for bad in ('total > ', 'total > 5 banana', '(total > 5', 'total ; 5', 'totl > 5', "(" * 10_000):
    try:
        Parser(bad).parse().interpret(customers[0])
    except RuleError as e:
        print(f"{bad[:18]:18} {e}")`, out: `country == "IN" and total > 1000 -> ['Ada']
plan in ["pro", "team"] or total >= 5000 -> ['Ada', 'Bob', 'Cy']
country == "US" or country == "IN" and total < 1000 -> ['Bob', 'Cy']
Or(left=Var(name='a'), right=And(left=Var(name='b'), right=Var(name='c')))
Cmp(op='==', left=Var(name='city'), right=Lit(value='or'))
total >            column 7: a value is missing, found the end
total > 5 banana   column 10: the rule should end here, found banana
(total > 5         column 10: a bracket is not closed, found the end
total ; 5          column 5: what is ';'?
totl > 5           there is no field 'totl', only name, country, total, plan
(((((((((((((((((( column 51: nested too deeply
` },
  codes: [{ title: 'PYTHON', name: "questions.py", src: `from dataclasses import dataclass
import operator

@dataclass(frozen=True)
class Lit: value: object
@dataclass(frozen=True)
class Var: name: str
@dataclass(frozen=True)
class Cmp: op: str; left: object; right: object
@dataclass(frozen=True)
class And: left: object; right: object
@dataclass(frozen=True)
class Or: left: object; right: object

rule = And(Cmp("==", Var("country"), Lit("IN")), Or(Cmp(">", Var("total"), Lit(1000)), Cmp("==", Var("plan"), Lit("pro"))))

def fields(node):                            # question 1: which fields are used?
    match node:
        case Var(name): return {name}
        case Lit(): return set()
        case Cmp(_, a, b) | And(a, b) | Or(a, b): return fields(a) | fields(b)
        case _: raise TypeError(node)

def sql(node, known, values):                # question 2: the same as SQL, values apart
    match node:
        case Lit(v):
            values.append(v)
            return "?"
        case Var(name) if name in known: return name
        case Var(name): raise ValueError(f"unknown column {name}")
        case Cmp("==", a, b): return f"{sql(a, known, values)} = {sql(b, known, values)}"
        case Cmp(op, a, b): return f"{sql(a, known, values)} {op} {sql(b, known, values)}"
        case And(a, b): return f"({sql(a, known, values)} AND {sql(b, known, values)})"
        case Or(a, b): return f"({sql(a, known, values)} OR {sql(b, known, values)})"
        case _: raise TypeError(node)

asked = 0
def build(node):                             # question 3: a function instead of a tree
    global asked
    asked += 1
    match node:
        case Lit(v): return lambda ctx: v
        case Var(name): return lambda ctx: ctx[name]
        case Cmp(op, a, b):
            f, left, right = {"==": operator.eq, ">": operator.gt}[op], build(a), build(b)
            return lambda ctx: f(left(ctx), right(ctx))
        case And(a, b):
            left, right = build(a), build(b)
            return lambda ctx: left(ctx) and right(ctx)
        case Or(a, b):
            left, right = build(a), build(b)
            return lambda ctx: left(ctx) or right(ctx)

print("fields:", sorted(fields(rule)))
values = []
print("sql   :", sql(rule, {"country", "total", "plan"}, values))
print("values:", values)
fits = build(rule)
people = [{"country": "IN", "total": n, "plan": "free"} for n in range(10_000)]
print("fits  :", sum(map(fits, people)), "of", len(people))
print("nodes looked at:", asked, "- once each, not once per customer")`, out: `fields: ['country', 'plan', 'total']
sql   : (country = ? AND (total > ? OR plan = ?))
values: ['IN', 1000, 'pro']
fits  : 8999 of 10000
nodes looked at: 11 - once each, not once per customer
` }, { title: 'PYTHON', name: "borrowed.py", src: `import ast, operator

OPS = {ast.Eq: operator.eq, ast.NotEq: operator.ne, ast.Gt: operator.gt, ast.GtE: operator.ge,
       ast.Lt: operator.lt, ast.LtE: operator.le, ast.In: lambda a, b: a in b}

def value(node, ctx):
    match node:
        case ast.Constant(value=v): return v
        case ast.Name(id=name):
            if name not in ctx: raise ValueError(f"unknown name {name}")
            return ctx[name]
        case ast.List(elts=items): return [value(x, ctx) for x in items]
        case ast.BoolOp(op=ast.And(), values=parts): return all(value(p, ctx) for p in parts)
        case ast.BoolOp(op=ast.Or(), values=parts): return any(value(p, ctx) for p in parts)
        case ast.Compare(left=first, ops=ops, comparators=rest):    # 1 < x < 5 is ONE node
            vals = [value(first, ctx)] + [value(r, ctx) for r in rest]
            if any(type(op) not in OPS for op in ops): raise ValueError("this comparison is not allowed")
            return all(OPS[type(op)](a, b) for op, a, b in zip(ops, vals, vals[1:]))
        case _: raise ValueError(f"{type(node).__name__} is not allowed")

def check(rule, ctx):
    if len(rule) > 500: raise ValueError("too long")
    return value(ast.parse(rule, mode="eval").body, ctx)

ada = {"country": "IN", "total": 1500, "plan": "pro"}
for rule in ('country == "IN" and 1000 < total < 2000', 'plan in ["free", "team"]',
             '__import__("os").remove("shop.db")', 'country.__class__', '9 ** 9 ** 9', '(lambda: 1)()'):
    try:
        print(f"{rule:42} {check(rule, ada)}")
    except ValueError as e:
        print(f"{rule:42} refused: {e}")

# the famous "repair" of eval: no builtins, and still every class is within reach
found = eval("().__class__.__base__.__subclasses__()", {"__builtins__": {}})
print("eval without builtins reaches more than 100 classes:", len(found) > 100)`, out: `country == "IN" and 1000 < total < 2000    True
plan in ["free", "team"]                   False
__import__("os").remove("shop.db")         refused: Call is not allowed
country.__class__                          refused: Attribute is not allowed
9 ** 9 ** 9                                refused: BinOp is not allowed
(lambda: 1)()                              refused: Call is not allowed
eval without builtins reaches more than 100 classes: True
` }, { title: 'PYTHON', name: "embedded.py", py: "3.14", src: `from dataclasses import dataclass
from html import escape

class Node:
    def __and__(self, other): return Both(self, other)
    def __bool__(self): raise TypeError("use & and brackets, not 'and'")
@dataclass(frozen=True, eq=False)
class Cmp(Node): field: str; op: str; value: object
@dataclass(frozen=True, eq=False)
class Both(Node): left: Node; right: Node

class F:                                     # its operators return nodes, not True or False
    def __init__(self, name): self.name = name
    def __gt__(self, value): return Cmp(self.name, ">", value)
    def __eq__(self, value): return Cmp(self.name, "==", value)

print(F("total") > 1000)
rule = (F("total") > 1000) & (F("plan") == "pro")
print(rule.left.field, "|", rule.right.field)
try:
    F("total") > 1000 and F("plan") == "pro"
except TypeError as e:
    print("TypeError:", e)

# Python 3.14: a t-string keeps the fixed parts and the values apart
def html(template):
    return "".join(part if isinstance(part, str) else escape(str(part.value)) for part in template)

def query(template):
    values = [part.value for part in template.interpolations]
    return "?".join(template.strings), values

name = "<script>alert(1)</script>"
print(html(t"<b>{name}</b>"))
print(query(t"SELECT * FROM customer WHERE name = {name} AND total > {1000}"))`, out: `Cmp(field='total', op='>', value=1000)
total | plan
TypeError: use & and brackets, not 'and'
<b>&lt;script&gt;alert(1)&lt;/script&gt;</b>
('SELECT * FROM customer WHERE name = ? AND total > ?', ['<script>alert(1)</script>', 1000])
` }],
  quiz: [["Why does `eval(rule, {\"__builtins__\": {}})` not make foreign rules safe?",["It is too slow","From any value, attributes lead to all loaded classes","It forbids comparisons"],1,"`().__class__.__base__.__subclasses__()` needs no name at all."],["Where in the grammar does the operator stand that binds most weakly?",["At the top","At the bottom","The order does not matter"],0,"What is further down has been gathered before the top gets its turn."],["You expect many new operations on the tree, but few new kinds of nodes. What suits?",["A method in each class","One function with match per operation","eval"],1,"Each operation then stands in one place."]],
  cheat: ["Never `eval` foreign text; empty builtins do not help. Allow single things, refuse the rest.","Token = kind, value, column; long signs (`>=`) before short ones (`>`).","Grammar in floors: weak operators on top, brackets lead back to the top.","Recursive descent: one method per rule, `while` for repetition, at the end nothing may be left.","Nodes: frozen dataclasses; `interpret(ctx)` in each, or one `match` function per question.","Python syntax is enough? `ast.parse(text, mode=\"eval\")` and walk it yourself.","Parse once, calculate often; then closures or SQL.","Limit length, depth and growth; plain data in the context."],
}),
/* == end dp-interpreter == */
/* == dp-iterator == */
'dp-iterator': lesson({
  min: 38,
  learn: ["Separate a collection from the position within it","Write the classic iterator class and the same with yield","Avoid the empty second round of single-use iterators","Offer several orders and hide pages of a server","Know what happens when a collection changes during the walk","Close what was only half read"],
  met: ["Input", "Operation", "Result"],
  boxes: [["user","The listener","user","wants the next song"],["it","The iterator","play","knows the position"],["coll","The playlist","db","knows the songs"],["next","next()","trend","one at a time"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Two listeners", h: "Who remembers where you stopped?", 
      p: ["A playlist with five songs, and two people are listening to it. Noor is at the fourth song, Ben has just begun. Where is the position kept? If the *playlist* knew it, each click by Ben would throw Noor back. So each of the two needs something of their own, a kind of bookmark: it knows the playlist, knows where it is, and can do one thing, “give me the next one”. The playlist itself stays as it was, and knows neither Noor nor Ben.",
          "This bookmark is the pattern **Iterator**. Python has it built so deeply into the language that one hardly sees it: each `for` loop makes such a bookmark, uses it, and throws it away. How the protocol works in detail is shown in the module on iteration. Here we look at it as a *design*: what it separates, when you write your own, how a server with thousands of pages can hide behind it, and what goes wrong when two people use the same bookmark."],
      c: ["key","The collection knows the things, the iterator knows the position. So many can walk at once."], on: ["coll"], o: {"mem":{"l":"Two listeners","c":["one playlist, two listeners","two bookmarks","Noor at 4, Ben at 1"],"hl":[2]}},
      f: [["coll","mem","good","two bookmarks"]], note: "noor, ben = iter(playlist), iter(playlist)", m: ["one playlist, two listeners","two bookmarks","Noor at 4, Ben at 1"] },
    { tag: "PROBLEM", n: "Hands inside", h: "What is wrong with playlist.songs[i]?", 
      p: ["The first version of the player says `for i in range(len(playlist.songs)): play(playlist.songs[i])`. It reaches into the playlist and relies on three things: that there is a list, that it is called `songs`, and that everything lies in memory. Then folders arrive, so songs lie within folders within folders. Then the long playlists of other people, which the server hands out in pages of 50. Each time the player has to be changed, and with it the search, the export and the statistics, for all of them have copied the same loop.",
          "What these callers really want is always the same and very little: one song after the other, until there are no more. They do not want to know how it is stored. So the collection should offer just that, and keep the rest to itself. You recognise the problem by loops with an index, by names such as `.nodes`, `.next_page` or `._items` in foreign code, and by the fact that changing the storage breaks ten files."],
      c: ["warn","Whoever loops over the insides must be rewritten as soon as the insides change."], bad: ["user"], o: {"mem":{"l":"Hands inside","c":["list → folders → pages","four loops over .songs[i]","four places break each time"],"hl":[2]}},
      f: [["user","mem","bad","four loops over .songs[i]"]], note: "for i in range(len(playlist.songs)): play(playlist.songs[i])", m: ["list → folders → pages","four loops over .songs[i]","four places break each time"] },
    { tag: "CONCEPT", n: "The bookmark", h: "Which roles are there?", 
      p: ["Two roles carry the pattern. The **iterable** is the collection. It has one duty: when asked, it makes a fresh iterator, `__iter__()`. The **iterator** is the bookmark. It has `__next__()`, which returns the next element and moves on, and which says with the exception `StopIteration` that nothing is left. The book has two more methods, `first()` and `isDone()`. Python leaves them out: whoever wants to start again takes a new bookmark.",
          "A `for` loop is nothing but these two calls. It asks `iter(playlist)` once, then `next(…)` again and again, and catches `StopIteration` at the end. So everything that keeps to the protocol fits everywhere: in `list()`, `sum()`, `max()`, `zip()`, in unpacking, in a `for`. An iterator also has an `__iter__`, which returns **itself**, so that you can put a half-read bookmark into a loop and go on from there."],
      c: ["key","Iterable: “I make you a bookmark.” Iterator: “Here is the next one”, or StopIteration."], on: ["it"], o: {"mem":{"l":"The bookmark","c":["for song in playlist","iter() once, next() again and again","StopIteration ends the loop"],"hl":[2]}},
      f: [["it","mem","good","iter() once, next() again and again"]], note: "it = iter(playlist); next(it); next(it); …", m: ["for song in playlist","iter() once, next() again and again","StopIteration ends the loop"], hub: [["java","dp-iterator"]] },
    { tag: "SOLUTION", n: "By hand", h: "What does the classic class look like?", 
      p: ["Songs in folders form a tree. An iterator for it must remember, after each song, where it has to go on. With a list one number is enough. Here it needs a **stack** of what is still to come. `__next__` takes the topmost thing: if it is a song, return it; if it is a folder, put its contents onto the stack, in reverse order so that the first lies on top, and take again. If the stack is empty, `raise StopIteration`.",
          "It is 15 lines, and the work is hard to follow, because the method must return after each song and find its way back at the next call. All that a normal function keeps in its local variables has to be written into `self`. Do you need such a class today? Seldom: when the bookmark should be able to do more than `next`, for example look ahead without moving on, go back, or be saved to disk and continued tomorrow. For everything else there is a shorter way."],
      c: ["key","The iterator carries everything it needs to continue: a number for a list, a stack for a tree."], on: ["it"], o: {"mem":{"l":"By hand","c":["stack [folder B, song 1]","pop song 1, return it","next time: open folder B"],"hl":[2]}},
      f: [["it","mem","good","pop song 1, return it"]], note: "def __next__(self): while self.todo: x = self.todo.pop() …; raise StopIteration", m: ["stack [folder B, song 1]","pop song 1, return it","next time: open folder B"] },
    { tag: "SOLUTION", n: "The same with yield", h: "How do four lines do it?", 
      p: ["A function with `yield` is an iterator factory. At `yield song` it hands out a value and **freezes**, with all its variables and the line it was in. At the next `next()` it goes on from there. So Python does by itself what we wrote into `self` with so much trouble. The `__iter__` of the playlist simply becomes a generator method: go through the contents, `yield` a song, and for a folder `yield from` it. When the function ends, `StopIteration` comes on its own.",
          "It solves the other problem as well. Each call of `__iter__` starts the function **anew**, so every loop has its own bookmark without your doing anything. Take care with very deep trees: each `yield from` is one more sleeping generator, and each song travels up through all of them. From a few hundred levels on, take a loop with your own stack inside the generator. That is the classic solution again, only without the class around it."],
      c: ["key","Write `__iter__` as a generator. The frozen function is the bookmark."], on: ["coll"], o: {"mem":{"l":"The same with yield","c":["for x in self.items","a song: yield x · a folder: yield from x","4 lines instead of 15"],"hl":[2]}},
      f: [["coll","mem","good","a song: yield x · a folder: yield from x"]], note: "def __iter__(self): for x in self.items: yield from x if isinstance(x, Folder) else [x]", m: ["for x in self.items","a song: yield x · a folder: yield from x","4 lines instead of 15"] },
    { tag: "PROBLEM", n: "The empty second round", h: "Why is the average suddenly wrong?", 
      p: ["`average(songs)` calculates `sum(s.length for s in songs) / sum(1 for s in songs)`. With a list it works. With a generator it stops with `ZeroDivisionError`, for the first round has used the bookmark up, and the second finds it at the end. Often it is worse, because there is *no* error: a report is simply empty, or the check “are there any?” has eaten the first element. A generator, a file, `map`, `zip`, `filter`: all of them are bookmarks and can be used once.",
          "The cure depends on the side you are on. As the **author of a collection**, never return `self` from `__iter__`, unless it really is an iterator. Otherwise two loops share one bookmark, and a loop within a loop ends after the first round. As the **author of a function** that needs two rounds, begin with `songs = list(songs)`, or refuse: `if iter(songs) is songs` tells you that somebody has handed you a bookmark and not a collection."],
      c: ["warn","Bookmarks can be used once. Need two rounds? Make a list first, or demand a real collection."], bad: ["it"], o: {"mem":{"l":"The empty second round","c":["songs = (s for s in all_songs)","sum() reads it to the end","the second sum() gets nothing: 0"],"hl":[2]}},
      f: [["it","mem","bad","sum() reads it to the end"]], note: "if iter(x) is x:  # a single-use iterator, not a collection", m: ["songs = (s for s in all_songs)","sum() reads it to the end","the second sum() gets nothing: 0"] },
    { tag: "SOLUTION", n: "Several orders", h: "How do you offer more than one way through?", 
      p: ["One collection can be walked in many ways: in order, by artist, backwards, at random, folder by folder. Do not give `__iter__` a parameter, and above all do not build a switch `playlist.mode = \"shuffle\"`, for that would change the way of all the others too. Instead give each order a **method with a name**, which is a generator: `playlist.by_artist()`, `playlist.shuffled(seed)`. `__iter__` itself keeps the most natural order. That is what `dict` does with `items()` and `values()`.",
          "For backwards there is a fixed place: `__reversed__`, which is called by `reversed(playlist)`. Without it, Python tries `__len__` together with `__getitem__`, and if those are missing too, it raises a `TypeError`. A neighbour worth knowing is `in`: if your class has no `__contains__`, then `song in playlist` walks through the whole iterator and compares. With a generator this even *uses it up* as far as the song, which is a mean little trap."],
      c: ["key","The natural order in `__iter__`, every other one as a generator method with a name."], on: ["coll"], o: {"mem":{"l":"Several orders","c":["playlist.by_artist() and a for loop at the same time","two separate bookmarks","nobody disturbs the other"],"hl":[2]}},
      f: [["coll","mem","good","two separate bookmarks"]], note: "def by_artist(self): yield from sorted(self, key=lambda s: s.artist)", m: ["playlist.by_artist() and a for loop at the same time","two separate bookmarks","nobody disturbs the other"] },
    { tag: "SOLUTION", n: "A server behind it", h: "How do you hide 200 pages?", 
      p: ["Now the songs are on a server, which hands out 50 at a time, together with a sign for the next page. Without the pattern every caller has its own loop with `cursor`, `has_more` and a mistake at the last page. With it there is *one* generator: fetch a page, `yield from` its songs, take the sign, and stop if there is none. The caller writes `for song in client.songs():` and never learns that there are pages. This is the most useful iterator you will write at work.",
          "It is **lazy**: the second page is fetched only when somebody wants the 51st song. Who breaks off after ten has paid for one request. `itertools.islice(songs, 10)` takes ten and then asks no more. The other side of it: an error of the network now appears in the *middle* of the caller’s loop, where nobody expects it, and a slow loop keeps the sign of the page so long that it may expire. So do the retries inside the generator, and say in its description that it makes requests."],
      c: ["key","One generator hides pages, signs and retries. It fetches only what somebody asks for."], on: ["next"], o: {"mem":{"l":"A server behind it","c":["islice(client.songs(), 60)","page 1, page 2","2 requests instead of 200"],"hl":[2]}},
      f: [["next","mem","good","page 1, page 2"]], note: "while True: page = fetch(cursor); yield from page.items; cursor = page.next; if not cursor: return", m: ["islice(client.songs(), 60)","page 1, page 2","2 requests instead of 200"], hub: [["rest","pagination"]] },
    { tag: "THEORY", n: "Who is driving?", h: "Who decides about the pace?", 
      p: ["There are two ways of walking. With an **external** iterator the caller drives: it says `next()` when it is ready. With an **internal** one the collection drives: you hand it a function, and it calls that for each element, as `playlist.each(play)` or `os.walk` once did with a callback. The internal form is often easier to write for trees, and that is why many older libraries have it. It is also weaker. You cannot just stop in the middle, and above all you cannot walk through **two collections at once**.",
          "Try to merge two sorted playlists with `each`: impossible, since the first one does not let go until it is finished. With two bookmarks it is easy: look at both, take the smaller one, move that one on. This is what `heapq.merge` does, and `zip` works by the same principle. Generators finally remove the old argument for the internal form, because inside they are written like one, as a simple loop, and outside they behave like a bookmark."],
      c: ["key","External: the caller says “next”. Internal: the collection calls you. Only the external one can be merged and stopped."], on: ["next"], o: {"mem":{"l":"Who is driving?","c":["two sorted playlists","next(a), next(b), take the smaller one","heapq.merge(a, b)"],"hl":[2]}},
      f: [["next","mem","good","next(a), next(b), take the smaller one"]], note: "playlist.each(play)   versus   for song in playlist: play(song)", m: ["two sorted playlists","next(a), next(b), take the smaller one","heapq.merge(a, b)"] },
    { tag: "PROBLEM", n: "The floor moves", h: "What if somebody deletes during the walk?", 
      p: ["Noor listens, and Ben removes the song before hers. Her bookmark says “position 3”, but all songs have moved up by one, and so she skips one. That is exactly what a Python list does: **no error, one element is missing**. A dictionary or a set notices it and stops with `RuntimeError: dictionary changed size during iteration`. That looks less friendly, but is the better answer, for a loud error is found on the first day and a skipped song never.",
          "For your own collection you have to *decide*, and write it down. Either walk over a **copy**, `for x in list(self._items)`: always right, costs memory, and Noor hears the old state. Or count the changes: each change raises `self._version`, the iterator remembers its number and raises an exception if it no longer fits. As a caller, never delete from what you are walking over; build a new list instead: `songs = [s for s in songs if not s.skip]`. Since Python 3.15 `threading.serialize_iterator` lets several threads share one iterator safely."],
      c: ["warn","Lists skip in silence, dicts and sets raise. Walk over a copy or build something new."], bad: ["coll"], o: {"mem":{"l":"The floor moves","c":["[1, 2, 2, 3], remove each 2 during the loop","the second 2 moves into the gap","[1, 2, 3]"],"hl":[2]}},
      f: [["coll","mem","bad","the second 2 moves into the gap"]], note: "for song in list(playlist): …   # a copy: may be changed", m: ["[1, 2, 2, 3], remove each 2 during the loop","the second 2 moves into the gap","[1, 2, 3]"] },
    { tag: "PROBLEM", n: "Half read", h: "Who closes the file if you stop early?", 
      p: ["A generator opens a file and yields its lines. The caller finds what it wants in line 3 and leaves with `break`. The generator does not notice. It sleeps at its `yield`, with the file open. In CPython it is mostly collected right after, and then its `finally` runs; but if anybody still holds it, or on PyPy, the file stays open for an unknown time. With a database connection from a pool this is how a server is standing still at noon.",
          "The tool is called `close()`. It raises `GeneratorExit` at the place where the generator sleeps, so that `with` and `finally` inside do their work. You rarely call it yourself: `with contextlib.closing(lines(path)) as rows:` does it at the end of the block, whatever happens. Inside the generator the rule is: clean up in `finally` or `with`, and never catch `GeneratorExit` and go on with another `yield`, or Python raises a `RuntimeError`. A cleaner design opens the file *outside* and hands the open file in."],
      c: ["warn","`break` does not end a generator. If it holds something, close it with `contextlib.closing`."], bad: ["next"], o: {"mem":{"l":"Half read","c":["break at line 3","the generator sleeps with the file open","closing(…) ends it at once"],"hl":[2]}},
      f: [["next","mem","bad","the generator sleeps with the file open"]], note: "with contextlib.closing(read_lines(path)) as lines: …", m: ["break at line 3","the generator sleeps with the file open","closing(…) ends it at once"] },
    { tag: "CASE", n: "In the wild", h: "Which iterators do you use every day?", 
      p: ["`open(path)` gives you lines one at a time, and so a file of 50 GB fits into 50 MB. `os.scandir` and `Path.rglob` walk through folders. `csv.reader`, `re.finditer`, a cursor from `sqlite3`: all of them bookmarks. Django has `queryset.iterator()`, which does not keep the rows, boto3 has paginators, which hide the pages of AWS. With `__aiter__` and `__anext__` there is the same pattern for waiting: `async for token in stream` is how the answer of a language model arrives, piece by piece.",
          "And bookmarks can be put behind each other. `lines → parsed → only the long ones → the first ten` is a chain of generators, in which one element at a time goes through all stations, and nothing in between is stored. `itertools` has the parts for it, such as `chain`, `groupby` and, since Python 3.12, `batched`. Python 3.15 makes one more thing short: `[*album for album in albums]` unpacks the inner ones, where you needed a double loop or `chain.from_iterable` before."],
      c: ["key","Files, cursors, paginators, streams: one element at a time, and they can be chained."], on: ["user"], o: {"mem":{"l":"In the wild","c":["50 GB of log lines","filter → parse → islice(10)","ten results, one line in memory"],"hl":[2]}},
      f: [["user","mem","good","filter → parse → islice(10)"]], note: "async for token in stream: print(token, end=\"\")", m: ["50 GB of log lines","filter → parse → islice(10)","ten results, one line in memory"] },
    { tag: "INTERVIEW", n: "When not", h: "When is a list the better answer?", 
      p: ["Lazy is not better in itself. A bookmark has no length, no index, no second round, and its errors come later than you think. If 200 songs fit into memory easily and the caller wants to sort, count and show them, **return a list**. A function that returns a generator although nobody needs it only produces the empty second round. And do not write a class with `__iter__` around a single list if it adds nothing else; the list can already do that.",
          "In an interview two questions are likely. “Iterable or iterator?”: the first makes bookmarks as often as you like, the second is one. “How does it differ from Visitor?”: an iterator **delivers** the elements and knows nothing of what is done with them; a visitor **is** what is done, and gets by the type of each element to the right method. They go well together. Name `__iter__` as a factory method as well: the collection decides which class of iterator you get."],
      c: ["key","Small and read more than once: a list. Large, endless or from far away: an iterator."], on: ["coll"], o: {"mem":{"l":"When not","c":["200 songs: show, count, sort","three rounds","return a list"],"hl":[2]}},
      f: [["coll","mem","good","three rounds"]], note: "iterable → many iterators · iterator → one walk", m: ["200 songs: show, count, sort","three rounds","return a list"],
      table: [["Question","List","Iterator"],["second round?","yes","no, used up"],["len(), [3]","yes","no"],["memory","everything","one element"],["first result","after everything","at once"]] },
    { tag: "RECAP", n: "One after the other", h: "What do you take along?", 
      p: ["Keep the position out of the collection. Write `__iter__` as a generator, so each loop gets a fresh bookmark, and give other orders methods of their own. Hide pages, signs and retries in one generator. Remember that a bookmark works once, that lists skip in silence when they are changed, and that a half-read generator has to be closed if it holds anything.",
          "Noor and Ben hear the same playlist, and it is now a tree of folders on a server with pages. The player did not have to change a single line. But the two want more: when Noor presses pause, the button, the display, the lamp and Ben’s telephone should react, and each of them has begun to call the others directly. Six parts and 30 connections, and nobody knows any more who calls whom. That calls for somebody in the middle, and this is the next pattern: Mediator."],
      c: ["key","Things here, position there. One at a time, as many walks as you like."], on: ["next"], o: {"mem":{"l":"One after the other","c":["list → tree → server","the same for loop","the player stays as it was"],"hl":[2]}},
      f: [["next","mem","good","the same for loop"]], note: "for song in playlist: play(song)", m: ["list → tree → server","the same for loop","the player stays as it was"],
      table: [["You want","Take"],["a collection for loops","`__iter__` with yield"],["another order","a generator method with a name"],["two rounds","list(x) first"],["safe cleaning up","contextlib.closing"]] },
  ],
  code: { title: 'PYTHON', name: "playlist.py", src: `class Song:
    def __init__(self, title, artist): self.title, self.artist = title, artist
    def __repr__(self): return self.title

class Folder:
    """The Pythonic form: __iter__ is a generator, so every loop gets its own bookmark."""
    def __init__(self, *items): self.items = items
    def __iter__(self):
        for x in self.items:
            if isinstance(x, Folder): yield from x
            else: yield x
    def by_artist(self):                     # another order: a method with a name
        yield from sorted(self, key=lambda s: s.artist)
    def __reversed__(self):
        for x in reversed(self.items):
            if isinstance(x, Folder): yield from reversed(x)
            else: yield x

class Bookmark:
    """The classic form: everything needed to go on stands in self. It can also peek."""
    def __init__(self, folder): self.todo = list(reversed(folder.items))
    def __iter__(self): return self          # an iterator returns itself
    def __next__(self):
        while self.todo:
            x = self.todo.pop()
            if not isinstance(x, Folder): return x
            self.todo += reversed(x.items)   # the first one must lie on top
        raise StopIteration
    def peek(self, default=None):
        for x in self:
            self.todo.append(x)
            return x
        return default

music = Folder(Song("So What", "Miles"), Folder(Song("Naima", "John"), Folder(Song("Gloria", "Patti")),
               Song("Blue Train", "John")), Song("Ruby", "Thelonious"))
print("for       :", list(music))
print("classic   :", list(Bookmark(music)))
print("by artist :", list(music.by_artist()))
print("backwards :", list(reversed(music)))

noor, ben = iter(music), iter(music)
next(noor), next(noor)
print("Noor hears", next(noor), "- Ben hears", next(ben))

b = Bookmark(music)
print("peek:", b.peek(), "| next:", next(b), "| next:", next(b))

it = iter(music)                             # what a for loop really does
while True:
    try: song = next(it)
    except StopIteration: break
print("the last one was", song)
walk = iter(music)
print("any() stops early:", any(s.title == "Naima" for s in walk), "| what is left:", list(walk))`, out: `for       : [So What, Naima, Gloria, Blue Train, Ruby]
classic   : [So What, Naima, Gloria, Blue Train, Ruby]
by artist : [Naima, Blue Train, So What, Gloria, Ruby]
backwards : [Ruby, Blue Train, Gloria, Naima, So What]
Noor hears Gloria - Ben hears So What
peek: So What | next: So What | next: Naima
the last one was Ruby
any() stops early: True | what is left: [Gloria, Blue Train, Ruby]
` },
  codes: [{ title: 'PYTHON', name: "pages.py", src: `import itertools

SERVER = [[f"song {n}" for n in range(p * 50 + 1, p * 50 + 51)] for p in range(200)]
requests = []

def fetch(cursor):                           # one request: 50 songs and the sign of the next page
    requests.append(cursor)
    if len(requests) == 2: raise ConnectionError("network trouble")
    return SERVER[cursor], (cursor + 1 if cursor + 1 < len(SERVER) else None)

def songs(retries=2):
    """All songs, page by page. Makes requests while you loop."""
    cursor = 0
    while cursor is not None:
        for attempt in range(retries + 1):
            try:
                page, following = fetch(cursor)
                break
            except ConnectionError:
                if attempt == retries: raise
        yield from page
        cursor = following

print("first ten:", list(itertools.islice(songs(), 10))[-1], "| requests:", requests)
requests.clear()
print("first 60 :", list(itertools.islice(songs(), 60))[-1], "| requests:", requests)
requests.clear(); requests += ["-", "-"]
print("all      :", sum(1 for _ in songs()), "songs | requests:", len(requests) - 2)`, out: `first ten: song 10 | requests: [0]
first 60 : song 60 | requests: [0, 1, 1]
all      : 10000 songs | requests: 200
` }, { title: 'PYTHON', name: "traps.py", src: `import contextlib, heapq

# 1. used up after one round
songs = [3, 5, 4]
def average(lengths): return sum(lengths) / sum(1 for _ in lengths)
print("list     :", average(songs))
try: average(s for s in songs)
except ZeroDivisionError: print("generator: ZeroDivisionError, the second round was empty")
def safe(lengths):
    if iter(lengths) is lengths: lengths = list(lengths)    # a bookmark, not a collection
    return average(lengths)
print("safe     :", safe(s for s in songs))

class Shared:                                # wrong: one bookmark for all loops
    def __init__(self, n): self.n, self.i = n, 0
    def __iter__(self): return self
    def __next__(self):
        if self.i >= self.n: raise StopIteration
        self.i += 1
        return self.i
s = Shared(3)
print("loop in a loop:", [(a, b) for a in s for b in s])

# 2. the floor moves
numbers = [1, 2, 2, 3]
for n in numbers:
    if n == 2: numbers.remove(n)
print("list while removing:", numbers)
stock = {"a": 0, "b": 1}
try:
    for k in stock:
        if not stock[k]: del stock[k]
except RuntimeError as e: print("dict:", e)

# 3. half read
def lines():
    print("  open")
    try:
        yield from ("one", "two", "three")
    finally:
        print("  closed")
with contextlib.closing(lines()) as rows:
    for row in rows:
        if row == "two": break
    print("  after break: still open")
print("after the with block")

# 4. two walks at once: only possible if the caller drives
print(list(heapq.merge([1, 4, 9], [2, 3, 10])))`, out: `list     : 4.0
generator: ZeroDivisionError, the second round was empty
safe     : 4.0
loop in a loop: [(1, 2), (1, 3)]
list while removing: [1, 2, 3]
dict: dictionary changed size during iteration
  open
  after break: still open
  closed
after the with block
[1, 2, 3, 4, 9, 10]
` }, { title: 'PYTHON', name: "new315.py", py: "3.15", src: `import threading
from concurrent.futures import ThreadPoolExecutor

albums = [["So What", "Blue in Green"], ["Naima"], []]
print([*album for album in albums])          # since 3.15: unpacking in a comprehension

def numbers():
    for n in range(1, 2001): yield n

shared = threading.serialize_iterator(numbers())    # since 3.15: one walk, many threads
with ThreadPoolExecutor(4) as pool:
    parts = list(pool.map(lambda _: list(shared), range(4)))
together = sorted(n for part in parts for n in part)
print("every number exactly once:", together == list(range(1, 2001)))`, out: `['So What', 'Blue in Green', 'Naima']
every number exactly once: True
` }],
  quiz: [["Two loops over your collection disturb each other. What is the likely reason?",["`__iter__` returns self","`__len__` is missing","It is a generator method"],0,"Then both share one position. `__iter__` of a collection must make a new iterator."],["`for n in [1, 2, 2, 3]` removes each 2 from the list. What happens?",["RuntimeError","One 2 stays, without any error","Both are removed"],1,"The rest moves up by one, and the loop skips an element."],["The caller leaves a generator over a file with `break`. What closes the file reliably?",["The break","`contextlib.closing` around the generator","StopIteration"],1,"close() raises GeneratorExit at the yield, and then finally runs."]],
  cheat: ["Collection: `__iter__` makes a new iterator. Iterator: `__next__`, and `__iter__` returns itself.","Shortest form: write `__iter__` as a generator; other orders are methods with a name.","Iterators work once: `iter(x) is x` finds them; for two rounds `list(x)`.","Pages: one generator with `yield from page`; requests only when somebody asks.","Lists skip in silence when changed during the loop; dicts and sets raise RuntimeError.","Half read: `with contextlib.closing(gen)`; clean up in `finally`.","External (next) can be stopped and merged, internal (callback) cannot.","Small and read several times: return a list."],
}),
/* == end dp-iterator == */
/* == dp-mediator == */
'dp-mediator': lesson({
  min: 37,
  learn: ["See when parts that call each other become a web","Put the rules between the parts into one object","Keep parts ignorant with plain callbacks","Stop echoes and endless loops of notifications","Run a mediator as one asyncio task with a queue","Split a mediator before it knows everything"],
  met: ["Input", "Operation", "Result"],
  boxes: [["btn","The button","zap","says: pressed"],["hub","The room","gear","knows the rules"],["lamp","The lamp","star","gets told"],["disp","The display","chart","gets told"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Film evening", h: "Who tells the lamp?", 
      p: ["Noor presses “film” on the remote. The screen comes down, the lamp dims, the music stops, the telephone goes quiet. Somebody has programmed that, and in the first version the button did it: `lamp.dim(); music.stop(); screen.down(); phone.mute()`. Then the doorbell rings, and the film should pause, the lamp should come on a little. So the bell got its own calls. Then the telephone wanted to pause the film as well, and the lamp wanted to know whether the screen is down, because then it must not go to full brightness.",
          "After a few weeks each thing in this room calls each other. Nobody can say any more what happens when the bell rings *during* a film while the telephone is muted, since the answer is spread over six files. What is missing is no device. It is someone who knows the **room**: a place where it is written what goes together. This someone is called Mediator."],
      c: ["key","The parts can do something. What belongs together should be known by somebody else."], on: ["btn"], o: {"mem":{"l":"Film evening","c":["the bell rings during the film","six parts call each other","the rule stands in six files"],"hl":[2]}},
      f: [["btn","mem","good","six parts call each other"]], note: "button → lamp, music, screen, phone · bell → screen, lamp · phone → …", m: ["the bell rings during the film","six parts call each other","the rule stands in six files"] },
    { tag: "PROBLEM", n: "The web", h: "What does it cost when all know all?", 
      p: ["Count the lines. With six parts of which each may call each other there are 6 · 5 = 30 connections; with ten parts there are 90. Not every one exists, but every one *could*, and so you have to look everywhere when you search for an effect. To test the lamp you need a screen, and the screen needs the music. And if you want to sell the button for the kitchen as well, it drags the whole living room along, because its code says `self.screen.down()`.",
          "The second evil is the order. The button dims the lamp, the lamp asks the screen, the screen reports to the music, and the music calls the lamp. Which one comes first? It depends on who was written first. Such code is not complicated anywhere; each class is short and tidy. The complication sits **between** the classes, where no file stands for it. You see it by constructors with five other parts as parameters, and by imports that run in circles."],
      c: ["warn","n parts know each other: up to n · (n − 1) connections, and the rules belong to nobody."], bad: ["btn"], o: {"mem":{"l":"The web","c":["6 parts","6 · 5 = 30 possible connections","with someone in the middle: 6"],"hl":[2]}},
      f: [["btn","mem","bad","6 · 5 = 30 possible connections"]], note: "class Button: def __init__(self, lamp, music, screen, phone, bell): …", m: ["6 parts","6 · 5 = 30 possible connections","with someone in the middle: 6"] },
    { tag: "CONCEPT", n: "The tower", h: "How do planes avoid each other?", 
      p: ["Planes over an airport do not talk to each other about who lands first. Each talks to the **tower**, and the tower tells each one what to do. The pattern does exactly this. The **Mediator** holds the rules of how the parts work together. The parts, in the book *colleagues*, know only the mediator. They report “I was pressed”, “somebody rang”, and they can do something when they are told. A star has come out of the web: n connections, not n².",
          "Watch the direction of the knowledge. A part reports *what happened to it*, never what should follow from that. “Pressed” is a report; “dim the lamp” would be a decision, and that belongs in the middle. If you keep to this, the button fits into any room, and you read the room’s behaviour from top to bottom in one class. The complication has not disappeared. It has got an address."],
      c: ["key","Parts report what happened. Only the one in the middle decides what follows from it."], on: ["hub"], o: {"mem":{"l":"The tower","c":["button: “pressed”","the room: film mode","lamp.dim(), music.stop(), screen.down()"],"hl":[2]}},
      f: [["hub","mem","good","the room: film mode"]], note: "colleague → mediator.notify(self, \"pressed\") → other colleagues", m: ["button: “pressed”","the room: film mode","lamp.dim(), music.stop(), screen.down()"], hub: [["java","dp-mediator"]] },
    { tag: "SOLUTION", n: "The room decides", h: "What does the classic form look like?", 
      p: ["Each part gets the mediator in its constructor and calls `self.room.notify(self, \"pressed\")`. The room creates the parts, holds them as attributes and has one method `notify(sender, event)`. In it the rules stand, best as a `match (sender, event)` or as one small method per rule: `on_bell`, `on_film`. Who wants to know what a ring at the door does opens this file and reads four lines.",
          "In the book there is an abstract class `Mediator` as well, so that the same button can work in different rooms. In Python this is not needed as a base class, because any object with a `notify` is good enough; for the type checker you may write a small `Protocol`. What matters more: a part must never fetch its neighbour *through* the room. `self.room.lamp.dim()` in the button is the old web with a detour, only harder to see."],
      c: ["key","One class holds the parts and the rules. `self.room.lamp.dim()` in a part is the old web again."], on: ["hub"], o: {"mem":{"l":"The room decides","c":["room.notify(bell, \"rang\")","film is running","screen.pause(), lamp.set(30)"],"hl":[2]}},
      f: [["hub","mem","good","film is running"]], note: "def notify(self, sender, event): match sender, event: …", m: ["room.notify(bell, \"rang\")","film is running","screen.pause(), lamp.set(30)"] },
    { tag: "SOLUTION", n: "Parts without a boss", h: "Must the button know the mediator at all?", 
      p: ["In Python you can go a step further. The button takes a function: `Button(on_press=…)`. When it is pressed, it calls this function, and that is all it knows. The room plugs its methods in: `self.film = Button(on_press=self.start_film)`. No `notify`, no sender to be told apart, no event names as texts with typing errors. The rule “film button starts the film” is visible in the line where the button is built. This is how tkinter does it, `command=self.save`, and so do most modern interfaces.",
          "In a test the button gets `calls.append`, and the lamp needs nothing at all. Compare the two forms: with `notify` all events run through one place, which is good for a log and for “ignore everything while the film is loading”. With callbacks each event has its own way, which is shorter and safer to rename. The pattern is in both of them, for what counts is that the **rules** stand in the middle, not what the method is called."],
      c: ["key","Give a part a function, not a boss. The room plugs in its own methods."], on: ["btn"], o: {"mem":{"l":"Parts without a boss","c":["Button(on_press=self.start_film)","a press calls one method","the button knows no room"],"hl":[2]}},
      f: [["btn","mem","good","a press calls one method"]], note: "self.film = Button(on_press=self.start_film)", m: ["Button(on_press=self.start_film)","a press calls one method","the button knows no room"] },
    { tag: "THEORY", n: "One state, one rule", h: "Why do rules per event go wrong?", 
      p: ["Rules such as “when the film starts, dim the lamp” and “when the bell rings, lamp to 30” seem harmless. But what should the lamp do if the film ends *while* somebody is at the door? Each event changes a bit, and the result depends on which order they came in. With four switches there are 16 situations, and nobody has thought of all of them. This is the reason why forms have a button that stays grey although everything has been filled in.",
          "It is better to turn it round. The room keeps the **facts**, `film_on`, `at_door`, `night`, and has *one* method that calculates from them how everything must be: `lamp = 30 if at_door else 5 if film_on else 80`. Each event changes a fact and then calls `self.sync()`. Now the order does not matter; the same facts always give the same room. You may call `sync()` twice without harm, and a test is a table of facts and results. The web frameworks React and Vue live on this idea."],
      c: ["key","An event changes a fact, and `sync()` calculates everything anew from the facts."], on: ["hub"], o: {"mem":{"l":"One state, one rule","c":["film_on and at_door, in any order","sync()","lamp = 30, every time"],"hl":[2]}},
      f: [["hub","mem","good","sync()"]], note: "def sync(self): self.lamp.set(30 if self.at_door else 5 if self.film_on else 80)", m: ["film_on and at_door, in any order","sync()","lamp = 30, every time"],
      table: [["film_on","at_door","lamp"],["no","no","80"],["yes","no","5"],["no","yes","30"],["yes","yes","30"]] },
    { tag: "PROBLEM", n: "The echo", h: "Why does the program hang after one click?", 
      p: ["The lamp reports every change, “I am at 30 now”. The room hears it, calls `sync()`, and that sets the lamp, and the lamp reports again. The two talk to each other until Python raises `RecursionError`. With two fields that convert into each other, euros and dollars, it is the same: one changes the other, which changes the first. Such echoes belong to this pattern like rust to iron, because the parts report *and* are told.",
          "Three remedies, from the best to the most makeshift. **Report only real changes**: `if value == self.value: return` at the top of the setter, and most echoes die after one round. **Separate the two ways**: a click by a person reports, an order from the room does not; so there are two methods, `turned_by_hand()` and `set()`. And the flag: `if self.busy: return`, set at the beginning and taken back in `finally`. It works, but it also swallows real events that arrive in between. For those a queue is the clean answer."],
      c: ["warn","The room sets, the part reports, the room sets … Report only when something has really changed."], bad: ["hub"], o: {"mem":{"l":"The echo","c":["lamp.set(30) twice","the second time nothing changes","no report, the echo dies"],"hl":[2]}},
      f: [["hub","mem","bad","the second time nothing changes"]], note: "def set(self, value): if value == self.value: return", m: ["lamp.set(30) twice","the second time nothing changes","no report, the echo dies"] },
    { tag: "SOLUTION", n: "The chat room", h: "What if the parts are all the same?", 
      p: ["In a chat nobody has the addresses of the others. Alice sends her line to the room, and the room hands it to all except Alice. It is the same pattern, with one difference: here the one in the middle does not decide on rules between *different* parts, it **passes on** between equal ones. Yet it can do a lot that no single user could: refuse strangers, keep a history for latecomers, send a private line to one only, slow down somebody who writes too fast.",
          "Two details come up in any real chat. Who leaves must be taken out of the list, or the room holds on to a dead user and sends into the void. Forgetting this is a slow memory leak; a `WeakSet` helps if nobody says goodbye reliably. And walk over a **copy** of the members while sending, for one of them may react to a message by leaving, and then the set would change under the loop. Both we have met before: the floor moves."],
      c: ["key","Equal parts, and a room that passes on: it also holds the door, the history and the limits."], on: ["hub"], o: {"mem":{"l":"The chat room","c":["alice: “hi”","the room: everybody except alice","bob and carol get it"],"hl":[2]}},
      f: [["hub","mem","good","the room: everybody except alice"]], note: "for m in list(self.members): if m is not sender: m.receive(text)", m: ["alice: “hi”","the room: everybody except alice","bob and carol get it"] },
    { tag: "CONCEPT", n: "A hub by name", h: "Is an event bus a mediator?", 
      p: ["Many projects have a central object with `bus.publish(\"film.started\")` and `bus.subscribe(\"film.started\", fn)`. Everybody knows only the bus, so the web is gone. Is that a Mediator? Only half. The bus stands in the middle, but it **decides nothing**; it is a telephone exchange. What follows from a film start is again spread over those who have subscribed. In its spirit this is the pattern Observer, with a common letterbox.",
          "Both are useful, for different things. If the reactions are independent of each other, the statistics count, the mail goes out, a bus is ideal; new ones come without anybody noticing. If the reactions belong *together*, first this, then that, and if it fails the other back, you need somebody who knows the whole. In the .NET world there is a well-known library called MediatR: you send a request object, and exactly one handler gets it. This is closer to a command bus. So in a discussion ask not for the name but: **where does the rule stand?**"],
      c: ["key","A bus passes on, a mediator decides. Ask where the rule stands."], on: ["hub"], o: {"mem":{"l":"A hub by name","c":["“film.started” on the bus","three subscribers react, independently","nobody knows the whole"],"hl":[2]}},
      f: [["hub","mem","good","three subscribers react, independently"]], note: "bus.publish(\"film.started\")   versus   room.start_film()", m: ["“film.started” on the bus","three subscribers react, independently","nobody knows the whole"] },
    { tag: "SOLUTION", n: "One task, one queue", h: "What if many report at the same time?", 
      p: ["In an async program bell, telephone and timer report while the room is still busy with an `await`. If each report calls a method of the room directly, two of them run interleaved: the one has read `film_on`, waits, and meanwhile the other changes it. Instead of distributing locks, let everybody put their reports into an `asyncio.Queue`, and let **one task** take them out, one after the other. Each is finished before the next one begins. The state belongs to this task alone.",
          "This also cures the echo: a report that arises during the work simply goes to the back of the queue and is not a call within a call. The price is that the sender gets no answer straight away. If it needs one, it puts a `Future` into the message and waits for it. In Erlang and in the library Akka this form is called an *actor*. Pay attention to the end: a special message `STOP`, or a `TaskGroup` which ends the task, and since Python 3.13 also `queue.shutdown()`."],
      c: ["key","Reports into a queue, one task takes them out: a fixed order and no locks."], on: ["hub"], o: {"mem":{"l":"One task, one queue","c":["bell, phone and timer at once","queue: bell, phone, timer","each is finished before the next begins"],"hl":[2]}},
      f: [["hub","mem","good","queue: bell, phone, timer"]], note: "async for … : event = await queue.get(); await self.handle(event)", m: ["bell, phone and timer at once","queue: bell, phone, timer","each is finished before the next begins"] },
    { tag: "PROBLEM", n: "It knows too much", h: "When does the one in the middle become a problem?", 
      p: ["All the rules land in the middle, and so it grows. After a year `Room` has 2,000 lines, knows 30 parts, calculates the price of the film rental and stores the settings. We have exchanged a web for a **god object**, in which each change by each team collides. So look at what stands there. Rules *between* parts belong in it. What a part can know by itself does not: that a lamp cannot be brighter than 100 is the lamp’s business, and prices belong to the billing.",
          "And cut by **conversations**, not by devices: a `FilmEvening` with screen, lamp and sound, an `Entrance` with bell, camera and lock. If the two must talk, each of them is a colleague of something bigger, or they exchange one event. A good test for the size: can you describe its task in one sentence without “and”? A second one: can you test it with five simple fake parts? If you need thirty, it is not one mediator."],
      c: ["warn","Rules between parts belong here, rules within a part do not. Cut by conversation."], bad: ["hub"], o: {"mem":{"l":"It knows too much","c":["Room, 2,000 lines","FilmEvening, Entrance, Heating","each in one sentence without “and”"],"hl":[2]}},
      f: [["hub","mem","bad","FilmEvening, Entrance, Heating"]], note: "class FilmEvening: def __init__(self, screen, lamp, sound): …", m: ["Room, 2,000 lines","FilmEvening, Entrance, Heating","each in one sentence without “and”"] },
    { tag: "CASE", n: "Between servers", h: "What is it called in the large?", 
      p: ["An order needs four services: stock, payment, shipping, mail. Either each reacts to the events of the others, “payment received”, “parcel packed”, and nobody has the whole in view. This is called **choreography**, a dance without a director. Or a service *order process* calls one after the other, remembers how far it has got, and if the payment fails, it has the goods put back. This is called **orchestration**, and it is a mediator between servers.",
          "The choice is the same as in the living room. Two or three independent reactions: events, for they are loose and survive when one of them is down. A process with an order, time limits and compensations: one who leads it, for otherwise you look for the reason of a lost order in five logs. Tools for this, such as Temporal, Airflow or AWS Step Functions, store the state after each step, so that the leader can be restarted in the middle. That is the one thing our small class cannot do."],
      c: ["key","Orchestration is a mediator between services, choreography is observers between services."], on: ["disp"], o: {"mem":{"l":"Between servers","c":["payment refused at step 2","the order process knows step 1 was done","stock is released again"],"hl":[2]}},
      f: [["disp","mem","good","the order process knows step 1 was done"]], note: "reserve → charge ✗ → release · state stored after each step", m: ["payment refused at step 2","the order process knows step 1 was done","stock is released again"], hub: [["kafka","sagas"]] },
    { tag: "CASE", n: "In Python", h: "Where does Python have someone in the middle?", 
      p: ["A `TaskGroup` is one. Its tasks do not know each other, and yet all the others are cancelled when one of them fails; the group decides that. A `concurrent.futures` executor stands between those who have work and the threads that do it. In tkinter or Qt the dialog class is the classic case from the book: the fields report, the dialog decides which button is grey. In Django’s admin the `ModelAdmin` connects form, list and database, without one of them knowing the others.",
          "With AI agents the pattern has come back under a new name: a **supervisor** receives the task, asks the researcher, hands the result to the writer, lets the critic look at it, and decides when it is enough. The agents never speak to each other directly. So you have one place for the log, for the limit of costs and for the emergency stop. All the warnings of this lesson hold there as well, the echo above all: two agents that politely answer each other are an endless loop that costs money."],
      c: ["key","TaskGroup, executors, dialogs, supervisors: parts that do not know each other, and one that decides."], on: ["hub"], o: {"mem":{"l":"In Python","c":["one task in the group fails","the group cancels the others","no task knew of another"],"hl":[2]}},
      f: [["hub","mem","good","the group cancels the others"]], note: "async with asyncio.TaskGroup() as tg: tg.create_task(a()); tg.create_task(b())", m: ["one task in the group fails","the group cancels the others","no task knew of another"], hub: [["ai","planning-patterns"]] },
    { tag: "INTERVIEW", n: "Three in the middle", h: "How do Facade and Observer differ from it?", 
      p: ["All three make a web smaller, so you get asked about it. A **Facade** is a simple front door to a complicated house: the client calls it, and the rooms inside know nothing of the door. It works in one direction. With a **Mediator** the parts know that they have to report, and it works in both directions: they report, it directs them. An **Observer** has nobody in the middle who decides; one says what happened, and each listener thinks for itself.",
          "When not to use it? With two or three parts that plainly belong together, let one call the other; a middle with one rule is only a detour. And not in order to avoid a clean direction: if A needs B, but B never needs A, then an ordinary dependency is right. The pattern pays off when the connections run in **both** directions and a rule concerns more than two. A good closing sentence: “It does not make the complexity smaller, it gives it an address.”"],
      c: ["key","Facade: in front, one way. Mediator: in between, both ways. Observer: no one decides."], on: ["btn"], o: {"mem":{"l":"Three in the middle","c":["A needs B, B never needs A","no middle needed","A simply gets B as a parameter"],"hl":[2]}},
      f: [["btn","mem","good","no middle needed"]], note: "three or more parts + rules in both directions → Mediator", m: ["A needs B, B never needs A","no middle needed","A simply gets B as a parameter"],
      table: [["Pattern","Who knows whom","Who decides"],["Facade","client knows the facade","the facade, one way"],["Mediator","the parts know it or its callback","the mediator"],["Observer","the source knows only “listeners”","each listener"],["Chain","each knows the next","each link"]] },
    { tag: "RECAP", n: "The room knows", h: "What do you take along?", 
      p: ["If parts call each other in all directions, put the rules between them into an object of its own. The parts report what happened, best through a plain callback, and do what they are told. Keep facts in the middle and calculate everything from them in one method. Report only real changes, or the echo comes. With many senders at once: a queue and one task. And cut it by conversations before it knows everything.",
          "The bell rings during the film: the film stops, the lamp goes to 30, and the rule for it stands in one line. Noor likes the room as it is now: lamp at 5, sound at 40, the screen down. Tomorrow others will play with it, and then she would like to have *exactly this* back at the press of a button. So the room has to be able to hand out its state without opening its inside to everybody. That is the Memento."],
      c: ["key","Parts report, the middle decides, facts give the result."], on: ["lamp"], o: {"mem":{"l":"The room knows","c":["30 connections","one room","6 connections and one file with the rules"],"hl":[2]}},
      f: [["lamp","mem","good","one room"]], note: "event → fact → sync() → parts", m: ["30 connections","one room","6 connections and one file with the rules"],
      table: [["Trouble","Remedy"],["web of calls","rules into one object"],["order of events matters","facts + sync()"],["echo","report only real changes"],["too big","one mediator per conversation"]] },
  ],
  code: { title: 'PYTHON', name: "room.py", src: `class Lamp:
    def __init__(self, on_change=lambda value: None): self.value, self.on_change = 80, on_change
    def set(self, value):
        if value == self.value: return       # nothing changed: no report, no echo
        self.value = value
        self.on_change(value)

class Screen:
    def __init__(self): self.state = "up"
    def show(self, state): self.state = state

class Button:                                # knows a function and nothing else
    def __init__(self, on_press): self.press = on_press

class Room:
    """All rules between the parts stand here."""
    def __init__(self):
        self.film_on = self.at_door = False          # the facts
        self.syncs = 0
        self.lamp = Lamp(on_change=lambda value: self.sync())
        self.screen = Screen()
        self.film = Button(self.toggle_film)
        self.bell = Button(self.someone_rings)
        self.door = Button(self.door_closed)
    def toggle_film(self): self.film_on = not self.film_on; self.sync()
    def someone_rings(self): self.at_door = True; self.sync()
    def door_closed(self): self.at_door = False; self.sync()
    def sync(self):                                  # everything follows from the facts
        self.syncs += 1
        self.lamp.set(30 if self.at_door else 5 if self.film_on else 80)
        self.screen.show("up" if not self.film_on else "paused" if self.at_door else "playing")

room = Room()
def show(label): print(f"{label:22} lamp {room.lamp.value:2}  screen {room.screen.state}")
show("start")
room.film.press(); show("film")
room.bell.press(); show("bell during the film")
room.door.press(); show("door closed")
room.film.press(); show("film over")
print("syncs for 4 events:", room.syncs, "(each real change of the lamp echoes once)")

def result(*buttons):                                # the order must not matter
    r = Room()
    for name in buttons: getattr(r, name).press()
    return r.lamp.value, r.screen.state
print("film, bell:", result("film", "bell"), "| bell, film:", result("bell", "film"))

calls = []                                           # a part is tested without any room
Button(lambda: calls.append("pressed")).press()
print("button alone:", calls)`, out: `start                  lamp 80  screen up
film                   lamp  5  screen playing
bell during the film   lamp 30  screen paused
door closed            lamp  5  screen playing
film over              lamp 80  screen up
syncs for 4 events: 8 (each real change of the lamp echoes once)
film, bell: (30, 'paused') | bell, film: (30, 'paused')
button alone: ['pressed']
` },
  codes: [{ title: 'PYTHON', name: "chat.py", src: `class Room:
    def __init__(self, keep=2): self.members, self.history, self.keep = {}, [], keep
    def join(self, user):
        self.members[user.name] = user
        user.room = self
        for line in self.history: user.receive("(earlier) " + line)
    def leave(self, user): self.members.pop(user.name, None)
    def send(self, sender, text, to=None):
        if self.members.get(sender.name) is not sender:
            raise PermissionError(f"{sender.name} is not in the room")
        if to is not None:
            if to not in self.members: raise LookupError(f"no {to} here")
            return self.members[to].receive(f"(private) {sender.name}: {text}")
        line = f"{sender.name}: {text}"
        self.history = (self.history + [line])[-self.keep:]
        for m in list(self.members.values()):        # a copy: somebody may leave now
            if m is not sender: m.receive(line)

class User:
    def __init__(self, name): self.name, self.inbox, self.room = name, [], None
    def say(self, text, to=None): self.room.send(self, text, to)
    def receive(self, line):
        self.inbox.append(line)
        if "bye all" in line: self.room.leave(self)  # leaves in the middle of a message

room = Room()
alice, bob, carol = User("alice"), User("bob"), User("carol")
room.join(alice); room.join(bob)
alice.say("hi"); bob.say("hello"); alice.say("film at eight?")
room.join(carol)
bob.say("only for you", to="carol")
print("carol:", carol.inbox)
alice.say("bye all")
print("still here:", list(room.members))
try: bob.say("anybody?")
except PermissionError as e: print("PermissionError:", e)`, out: `carol: ['(earlier) bob: hello', '(earlier) alice: film at eight?', '(private) bob: only for you']
still here: ['alice']
PermissionError: bob is not in the room
` }, { title: 'PYTHON', name: "queue_room.py", src: `import asyncio

class Direct:
    """Every report runs at once: they interleave at each await."""
    def __init__(self): self.log = []
    async def handle(self, event):
        self.log.append(f"begin {event}")
        await asyncio.sleep(0)                       # talks to a device
        self.log.append(f"end {event}")

class Queued(Direct):
    """Reports go into a queue, and one task owns the state."""
    def __init__(self):
        super().__init__()
        self.queue = asyncio.Queue()
    def report(self, event): self.queue.put_nowait(event)
    async def run(self):
        while (event := await self.queue.get()) != "STOP":
            await self.handle(event)
            if event == "bell": self.report("lamp 30")      # an echo: goes to the back

async def main():
    direct = Direct()
    await asyncio.gather(*(direct.handle(e) for e in ("bell", "phone")))
    print("direct:", direct.log)
    room = Queued()
    for e in ("bell", "phone"): room.report(e)
    task = asyncio.create_task(room.run())
    await asyncio.sleep(0.05)
    room.report("STOP")
    await task
    print("queued:", room.log)

    async def sensor(name, fails):
        try:
            if fails: raise OSError(f"{name} broken")
            await asyncio.sleep(60)
        except asyncio.CancelledError:
            print(f"  {name} was cancelled by the group")
            raise
    try:
        async with asyncio.TaskGroup() as group:     # a mediator in the standard library
            group.create_task(sensor("camera", False))
            group.create_task(sensor("bell", True))
    except* OSError as e:
        print("group reports:", e.exceptions[0])

await main()`, out: `direct: ['begin bell', 'begin phone', 'end bell', 'end phone']
queued: ['begin bell', 'end bell', 'begin phone', 'end phone', 'begin lamp 30', 'end lamp 30']
  camera was cancelled by the group
group reports: bell broken
` }],
  quiz: [["Where should “the lamp goes to 30 when the bell rings” stand?",["In the bell","In the lamp","In the mediator"],2,"It is a rule between two parts, so neither of them should know it."],["The room sets the lamp, the lamp reports, the room sets it again … What stops this best?",["A longer pause","The lamp reports only real changes","A second room"],1,"The second time nothing changes, so there is no report."],["What is the difference between an event bus and a mediator?",["A bus passes on, a mediator decides","A bus is faster","None"],0,"With a bus the rules stand in the subscribers."]],
  cheat: ["Parts report what happened; the mediator decides what follows.","n · (n − 1) connections become n.","Python: give a part a callback, `Button(on_press=self.start_film)`.","Keep facts and calculate everything in one `sync()`: the order of events no longer matters.","Echo: report only real changes, `if value == self.value: return`.","Many senders: `asyncio.Queue` and one task that owns the state.","Too big? Cut by conversation; rules within a part stay in the part.","Facade: one way. Observer or bus: nobody decides. Orchestration: a mediator between services."],
}),
/* == end dp-mediator == */
};
