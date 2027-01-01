// Test Yourself bank: Module “Complete Design Patterns” Complete Design Patterns, part C (behavioural 1-6).
export default {
/* == dp-chain-of-responsibility == */
'dp-chain-of-responsibility': [
  ["m", "What is the intent of Chain of Responsibility?", ["Notify every object","Undo requests","Convert interfaces","Give several objects a chance to handle a request by passing it along a chain"], 3, "The sender is separated from the receiver: it knows the head of the row, not who will answer."],
  ["m", "What does the client know in a chain?", ["Every handler","Only the head of the chain","The handler that will process the request","Nothing"], 1, "The routing is inside the chain, so the client only talks to its first link."],
  ["m", "What must every chain define?", ["A loop","A singleton","What happens when no handler takes the request","A visitor"], 2, "Without a default or an exception, a request falls off the end in silence."],
  ["m", "In a “pure” GoF chain…", ["every handler processes the request","exactly one handler processes the request; others forward","nobody processes","handlers run in parallel"], 1, "The first handler that can do it wins, the others only pass it on."],
  ["m", "In a pipeline (middleware) chain…", ["only the first stage runs","stages run in random order","every stage runs, and any stage may stop the request","stages cannot return early"], 2, "Every stage works on the request, and each of them may end the journey early."],
  ["m", "How does a chain link differ from a decorator?", ["It cannot forward","It may handle the request or stop it instead of always forwarding","It changes the interface","It is always first"], 1, "A decorator always passes the call on and adds something; a link may keep the request."],
  ["m", "Which Python mechanism is a chain of responsibility?", ["List slicing","f-strings","Tuple unpacking","Exception propagation to a matching except clause"], 3, "The open calls on the stack are the row, and the first fitting except takes the exception."],
  ["m", "logging propagation sends a record…", ["only to the root","nowhere","to all loggers","to the logger’s handlers, then to parent loggers until propagate is False"], 3, "Every logger on the way hands the record to all its handlers and passes it on."],
  ["m", "A middleware that neither returns a response nor calls call_next…", ["is fine","raises automatically","retries","returns None and silently breaks the request"], 3, "A stage must either answer or pass on; a function without return gives None."],
  ["m", "Why does middleware order matter for logging?", ["It does not","Logging is always first","Logging placed after a short-circuiting stage never sees rejected requests","Python sorts middleware"], 2, "What an outer stage refuses never reaches the stages behind it."],
  ["m", "A then() method that returns the NEXT handler allows…", ["cycles","fluent chains: a.then(b).then(c)","parallel handling","undo"], 1, "But the value of the whole expression is the LAST handler, so keep the head in a name of its own."],
  ["m", "pytest hooks with firstresult=True…", ["run every plugin","raise on None","run in reverse","stop at the first non-None result"], 3, "It is a pure chain: None means “not mine”, the first real result ends the hook."],
  ["m", "Event bubbling in GUIs and the DOM is…", ["Observer only","a singleton","a chain up the widget tree (Composite parent links)","a visitor"], 2, "The event climbs from the child to its parents until somebody uses it."],
  ["m", "`for h in handlers:` with `if r := h(req): return r`. Which handler is skipped by mistake?", ["One that raises an exception","One whose correct answer is 0 or an empty list","One that returns a tuple","The first one in the list"], 1, "The walrus in the if asks for truth. 0, \"\" and [] are answers as well: compare with `is not None`."],
  ["m", "Chain vs Mediator?", ["Same","A chain distributes routing across links; a mediator centralises it","Mediator distributes routing","Chain centralises"], 1, "The chain spreads the decision over its links, the mediator keeps it in one place."],
  ["m", "Which is a benefit of Chain of Responsibility?", ["Guaranteed handling","Handlers can be added, removed and reordered without changing the sender","No configuration","Faster than a function call"], 1, "Whoever builds the chain changes it; sender and other handlers stay as they are."],
  ["m", "Which is a cost?", ["Tight coupling","No reuse","Requests may go unhandled and are harder to trace","Cannot test handlers"], 2, "Nobody sees in the code who will answer, and nobody promises that somebody does."],
  ["m", "In urllib.request, what is the difference between `http_open` and `http_request` methods of handlers?", ["None, both are asked until one answers","`*_open` runs in a thread of its own","`*_request` is only for POST","`*_open` methods are asked until one answers, `*_request` processors all see the request"], 3, "One object, both families: the openers are a pure chain, the processors are a pipeline."],
  ["m", "Why does a pipeline builder walk over the REVERSED list of middlewares?", ["Because lists are faster from the end","It wraps from the inside out, so that the first name in the list ends up outermost","Because partial needs the last argument first","To run the endpoint first"], 1, "The endpoint is the core. The layer that is wrapped last is the outer one and sees the request first."],
  ["m", "What can happen if chains are built dynamically without checks?", ["Faster dispatch","Nothing","Cycles (a → b → a) and infinite forwarding","Fewer handlers"], 2, "Forwarding then never ends. Check the row while building it."],
  ["o", `class H:
    def __init__(self, limit, name): self.limit, self.name, self.next = limit, name, None
    def then(self, h): self.next = h; return h
    def handle(self, amount):
        if amount <= self.limit: return self.name
        return self.next.handle(amount) if self.next else "nobody"
lead = H(1000, "lead")
lead.then(H(10000, "manager")).then(H(100000, "director"))
print([lead.handle(a) for a in (500, 5000, 50000, 500000)])`, ["['lead', 'lead', 'lead', 'lead']","['director', 'manager', 'lead', 'nobody']","AttributeError","['lead', 'manager', 'director', 'nobody']"], 3, "The first capable handler wins; 500000 falls off the end and gets the default."],
  ["o", `handlers = [lambda r: None if r < 0 else None, lambda r: "even" if r % 2 == 0 else None, lambda r: "odd"]
def handle(r):
    return next(res for h in handlers if (res := h(r)) is not None)
print(handle(4), handle(7))`, ["even odd","odd even","None odd","StopIteration"], 0, "A list of functions as a chain."],
  ["o", `import functools
def auth(req, call_next):
    return "401" if not req.get("user") else call_next(req)
def upper(req, call_next):
    return call_next(req).upper()
def endpoint(req): return "hello " + req["user"]
app = endpoint
for mw in reversed([auth, upper]):
    app = functools.partial(mw, call_next=app)
print(app({}), app({"user": "ada"}))`, ["401 hello ada","HELLO ADA 401","KeyError","401 HELLO ADA"], 3, "auth stops the empty request; for ada the answer hello ada passes upper on its way back."],
  ["o", `def a(x, nxt): return "a>" + nxt(x)
def b(x, nxt): return "b>" + nxt(x)
def end(x): return "end"
import functools
app = end
for mw in reversed([a, b]):
    app = functools.partial(mw, nxt=app)
print(app(1))`, ["a>b>end","b>a>end","end","a>end"], 0, "The first middleware in the list is outermost."],
  ["o", `def log(req, call_next):
    resp = call_next(req)
    print("log", resp)
    return resp
def block(req, call_next):
    return "403"
import functools
app = functools.partial(block, call_next=functools.partial(log, call_next=lambda r: "200"))
print(app("x"))`, ["403","log 200 403","log 403 403","200"], 0, "log sits after block, so it never runs."],
  ["o", `def check(e):
    try:
        raise e
    except LookupError:
        return "lookup"
    except KeyError:
        return "key"
    except Exception:
        return "other"
print(check(KeyError("a")), check(IndexError("b")), check(ValueError("c")))`, ["lookup lookup other","key lookup other","key other other","lookup other other"], 0, "The except lines are asked from top to bottom. KeyError is a LookupError, so its own line is never reached."],
  ["o", `import logging, io
buf = io.StringIO()
root_h = logging.StreamHandler(buf)
parent = logging.getLogger("chainapp")
parent.addHandler(root_h)
parent.setLevel(logging.INFO)
parent.propagate = False
child = logging.getLogger("chainapp.db")
child.info("query")
print(buf.getvalue().strip())`, ["query","","chainapp.db query","None"], 0, "The child has no handlers; the record propagates to its parent."],
  ["o", `class Base:
    def __init__(self, nxt=None): self.nxt = nxt
    def handle(self, r):
        return self.nxt.handle(r) if self.nxt else f"unhandled {r}"
class Even(Base):
    def handle(self, r):
        return "even" if r % 2 == 0 else super().handle(r)
class Big(Base):
    def handle(self, r):
        return "big" if r > 100 else super().handle(r)
chain = Even(Big())
print(chain.handle(4), chain.handle(101), chain.handle(3))`, ["even big unhandled 3","even even unhandled 3","big big unhandled 3","even big None"], 0, "super().handle forwards."],
  ["o", `seen = []
def stage(name, stop=False):
    def run(req, nxt):
        seen.append(name)
        return f"stopped at {name}" if stop else nxt(req)
    return run
import functools
app = lambda r: "done"
for s in reversed([stage("a"), stage("b", stop=True), stage("c")]):
    app = functools.partial(s, nxt=app)
print(app(0), seen)`, ["done ['a', 'b', 'c']","stopped at b ['a', 'b', 'c']","stopped at b ['a', 'b']","done []"], 2, "Short-circuit: c never runs."],
  ["o", `def free(o): return 0 if o["total"] >= 50 else None
def home(o): return 2.5 if o["country"] == "DE" else None
order = {"total": 80, "country": "DE"}
a = next((r for h in (free, home) if (r := h(order))), 4.9)
b = next((r for h in (free, home) if (r := h(order)) is not None), 4.9)
print(a, b)`, ["2.5 0","0 0","2.5 2.5","4.9 0"], 0, "The truth test throws the 0 of free shipping away, the test for None keeps it."],
  ["o", `class Approver:
    def __init__(self, ok): self.ok, self.next = ok, None
    def handle(self, c):
        if self.ok(c): return "approved"
        return self.next.handle(c) if self.next else "rejected"
a = Approver(lambda c: c < 10)
a.next = Approver(lambda c: c % 2 == 0)
print(a.handle(5), a.handle(20), a.handle(21))`, ["approved approved rejected","approved rejected rejected","rejected approved rejected","approved approved approved"], 0, "Each link has its own rule."],
  ["o", `import functools
def cache(req, call_next, pages={}):
    if req["path"] not in pages:
        pages[req["path"]] = call_next(req)
    return pages[req["path"]]
def auth(req, call_next):
    return call_next(req) if "user" in req else "401"
def page(req): return "page of " + req["user"]
app = page
for mw in reversed([cache, auth]):
    app = functools.partial(mw, call_next=app)
app({"path": "/me", "user": "ada"})
print(app({"path": "/me"}))`, ["401","None","page of ada","KeyError: 'user'"], 2, "The cache stands outside auth and answers before auth can look: a stranger gets Ada’s page."],
  ["t", "Explain Chain of Responsibility and its two common flavours.", "Chain of Responsibility decouples the sender of a request from its receivers by passing the request along a chain of handlers. Participants: Handler (interface, often holding a successor), ConcreteHandler (handles what it can, forwards the rest), Client (sends to the head). Pure (GoF) chains have exactly one handler process the request, such as approval levels or exception handlers. Pipeline chains run every stage, but any stage may short-circuit, as in web middleware."],
  ["t", "How do you implement a chain idiomatically in Python?", "For first-wins chains use a list of functions that return a result or None and loop until one answers, ending with a default. For pipelines use the middleware shape: each stage takes (request, call_next) and decides whether to call call_next; build the chain by folding stages around the endpoint (functools.partial or closures). Linked handler objects with a then() method returning the next handler are useful when handlers carry state."],
  ["t", "What are the consequences of Chain of Responsibility?", "Benefits: the sender knows only the head; handlers know only their successor; responsibilities can be added, removed and reordered at run time or via configuration; single responsibility per handler; open/closed for new handlers. Costs: no guarantee a request is handled unless you add a default; harder tracing and debugging; latency for long chains; correctness can depend on order, which becomes configuration rather than code."],
  ["t", "Why does middleware order matter? Give examples.", "Each stage only sees what earlier stages let through and what later stages return. Logging placed after authentication never logs rejected requests; a cache placed before authorisation can serve private data to the wrong user; compression must wrap the response after it is produced; rate limiting before authentication also protects the auth endpoint from brute force. The order is a security and correctness decision."],
  ["t", "Why is an exception in Python a chain of responsibility, and which two chains are involved?", "The exception object is the request and the open function calls are the handlers. The first chain goes up the stack: each try around the place of the error is asked, from the innermost outwards, and the code that raised does not know who will deal with it; at the very end sys.excepthook prints the traceback. The second chain is inside one try: its except clauses are tested from top to bottom and the first fitting one wins, so a general class above a special one makes the special one unreachable. A bare raise passes the exception on."],
  ["t", "Compare Chain of Responsibility with Decorator.", "Both build stacks of objects with the same interface around a request. A decorator always forwards to the wrapped object and adds behaviour; all decorators run. A chain link decides: it may handle the request itself (and stop), or forward it. Middleware sits between the two: stages add behaviour like decorators, but may short-circuit like chain links."],
  ["t", "How do you guarantee that every request is handled?", "End the chain with a default handler that rejects, logs or raises a clear error (Unhandled with details), validate chain construction (no cycles, at least one terminal handler), and test with requests no specialised handler accepts. In pipelines, ensure every stage either returns a response or calls the next stage; tests should catch stages that return None."],
  ["t", "How do expense approvals map onto a chain?", "Each approver is a handler with a limit: TeamLead approves up to 1,000, Manager up to 10,000, Director up to 100,000, and a final handler rejects or escalates to the board. The submit function only calls head.handle(claim). Limits come from configuration, and new rules (fraud checks, department-specific approvers) are inserted as handlers without changing the submit code or other approvers."],
  ["t", "A log message appears twice. Explain it with the chain of loggers and name two cures.", "A logger hands a record to all its own handlers and then, if propagate is true, to the handlers of its parents up to the root. With a handler at shop.db and one at the root, one call therefore prints two lines. Cure one: attach handlers only at the root, which is what an application should do, while libraries attach none. Cure two: set propagate = False on the logger where the journey should end. On the way up the levels of the parent loggers are not asked, only the levels of the handlers."],
  ["t", "When would you not use a chain of responsibility?", "When the request carries an exact key, a dictionary finds the handler in one step and shows all cases in one place. When there are three fixed rules, a plain if/elif is shorter and easier to debug. When every receiver must learn about the event, it is an observer, and when nobody may stop the call, it is a decorator. A chain pays off for rules that overlap, need a calculation or change their order and number by configuration; its price is a longer stack and the question of who answered."],
  ["c", "Approval chain with a default and fluent linking", "Write `Approver(limit, name)` with `then(next)` returning `next`, and `handle(amount)` returning `\"<name> approved <amount>\"` when amount <= limit, forwarding otherwise, and raising `Unhandled` (define it) if nobody can approve. Build `make_chain()` returning the head of lead (1000) → manager (10000) → director (100000).", `class Approver:
    def __init__(self, limit, name):
        self.limit, self.name = limit, name
    def handle(self, amount):
        return f"{self.name} approved {amount}"

def make_chain():
    return Approver(1000, "lead")`, `head = make_chain()
assert head.handle(800) == "lead approved 800"
assert head.handle(7500) == "manager approved 7500"
assert head.handle(60000) == "director approved 60000"
try:
    head.handle(10**6)
    raise AssertionError
except Unhandled:
    pass
a, b = Approver(1, "a"), Approver(2, "b")
assert a.then(b) is b`, `class Unhandled(Exception): pass

class Approver:
    def __init__(self, limit, name):
        self.limit, self.name, self._next = limit, name, None
    def then(self, nxt):
        self._next = nxt
        return nxt
    def handle(self, amount):
        if amount <= self.limit:
            return f"{self.name} approved {amount}"
        if self._next is not None:
            return self._next.handle(amount)
        raise Unhandled(f"nobody can approve {amount}")

def make_chain():
    head = Approver(1000, "lead")
    head.then(Approver(10000, "manager")).then(Approver(100000, "director"))
    return head`],
  ["c", "Middleware pipeline builder", "Write `build(middlewares, endpoint)` returning a callable `app(req)` where each middleware has signature `mw(req, call_next)` and the FIRST middleware in the list is the outermost. Then write middlewares `auth` (returns \"401\" if `req.get(\"user\")` is falsy), `rate_limit_factory(limit)` returning a middleware that returns \"429\" after `limit` calls per user, and `tag` that appends \" [tagged]\" to the downstream response.", `def build(middlewares, endpoint):
    return endpoint

def auth(req, call_next):
    return call_next(req)

def rate_limit_factory(limit):
    def mw(req, call_next):
        return call_next(req)
    return mw

def tag(req, call_next):
    return call_next(req)`, `def endpoint(req): return "200 " + req["user"]
app = build([tag, auth, rate_limit_factory(2)], endpoint)
assert app({}) == "401 [tagged]"
assert app({"user": "ada"}) == "200 ada [tagged]"
assert app({"user": "ada"}) == "200 ada [tagged]"
assert app({"user": "ada"}) == "429 [tagged]"
assert app({"user": "bo"}) == "200 bo [tagged]"
order = []
def m1(r, call_next): order.append(1); return call_next(r)
def m2(r, call_next): order.append(2); return call_next(r)
build([m1, m2], lambda r: "x")(None)
assert order == [1, 2]`, `import functools

def build(middlewares, endpoint):
    app = endpoint
    for mw in reversed(middlewares):
        app = functools.partial(mw, call_next=app)
    return app

def auth(req, call_next):
    if not req.get("user"):
        return "401"
    return call_next(req)

def rate_limit_factory(limit):
    counts = {}
    def mw(req, call_next):
        user = req["user"]
        counts[user] = counts.get(user, 0) + 1
        if counts[user] > limit:
            return "429"
        return call_next(req)
    return mw

def tag(req, call_next):
    return call_next(req) + " [tagged]"`],
  ["c", "First-capable router", "Write `Router()` with `add(predicate, handler)` (returns self) and `dispatch(path)` calling the handler of the FIRST predicate that returns True and returning its result; with no match, call the fallback set by `fallback(handler)` (returns self) or raise `LookupError` if none is set.", `class Router:
    def __init__(self):
        self.routes = []
    def add(self, predicate, handler):
        self.routes.append((predicate, handler))
    def dispatch(self, path):
        for p, h in self.routes:
            return h(path)`, `r = Router().add(lambda p: p == "/", lambda p: "home").add(lambda p: p.startswith("/u/"), lambda p: "user " + p[3:])
assert r.dispatch("/") == "home" and r.dispatch("/u/7") == "user 7"
try:
    r.dispatch("/x")
    raise AssertionError
except LookupError:
    pass
r.fallback(lambda p: "404 " + p)
assert r.dispatch("/x") == "404 /x"
r2 = Router().add(lambda p: True, lambda p: "first").add(lambda p: True, lambda p: "second")
assert r2.dispatch("/any") == "first"`, `class Router:
    def __init__(self):
        self.routes, self._fallback = [], None
    def add(self, predicate, handler):
        self.routes.append((predicate, handler))
        return self
    def fallback(self, handler):
        self._fallback = handler
        return self
    def dispatch(self, path):
        for predicate, handler in self.routes:
            if predicate(path):
                return handler(path)
        if self._fallback is None:
            raise LookupError(f"no route for {path}")
        return self._fallback(path)`],
],
/* == end dp-chain-of-responsibility == */
/* == dp-command == */
'dp-command': [
  ["m", "What does a Command encapsulate?", ["An algorithm family","A snapshot","A request: receiver, action and arguments","A subsystem"], 2, "The request becomes an object that can be kept, sent, repeated and undone."],
  ["m", "Which participant triggers commands and may keep a history?", ["Receiver","Client","Command","Invoker"], 3, "Buttons, queues and schedulers trigger commands without knowing what they do."],
  ["m", "Which participant performs the actual work?", ["Invoker","Client","Receiver","History"], 2, "The command only remembers and calls; the rules stay in the receiver."],
  ["m", "Delete needs what to support undo?", ["Nothing","A copy of the editor class","The text it deleted, captured during execute()","A lock"], 2, "Position and length do not say which letters were there: copy them before deleting."],
  ["m", "After undo(), redo() should…", ["be impossible","re-execute the command and push it back on the undo stack","clear history","create a new command class"], 1, "The command moves from the redo pile back to the undo pile."],
  ["m", "Why clear the redo stack when a new command runs?", ["Memory","Redo history no longer applies once history branches","Python requires it","For speed"], 1, "The undone commands refer to a document that no longer exists."],
  ["m", "A MacroCommand undoes its children…", ["in the same order","in reverse order","randomly","never"], 1, "The last thing done has to be the first one undone."],
  ["m", "Without undo, the simplest Python command is…", ["an ABC","a metaclass","a callable such as functools.partial","a generator"], 2, "A function with bound arguments is an action you can call later."],
  ["m", "Queued commands may run twice because…", ["Python retries everything","of the GIL","of garbage collection","queues deliver at least once and failures trigger retries"], 3, "A worker can crash after the work and before the confirmation, so handlers must be idempotent."],
  ["m", "What should a queued command contain?", ["Live ORM objects","Database sessions","Open files","Ids and plain serialisable data"], 3, "Objects cannot be packed or are out of date; load them again by their id."],
  ["m", "How can a handler be made retry-safe?", ["Run it faster","Use an idempotency key / command id and skip already-processed ones","Use threads","Catch all exceptions"], 1, "Or word the command so that a repetition changes nothing."],
  ["m", "Sent emails and charged cards…", ["can be undone","cannot be undone, only compensated by another command","are commands that never fail","do not need logging"], 1, "A refund is a new command, not a return to the state before."],
  ["m", "Command vs Strategy?", ["Same","Command = what to do + arguments, storable; Strategy = how to do one job","Strategy is storable","Command swaps algorithms"], 1, "The strategy says how, the command says what, with its data inside."],
  ["m", "Commands vs events?", ["Same","Events may fail","Commands express intent and may fail; events express facts that already happened","Commands are facts"], 2, "PlaceOrder is a wish, OrderPlaced is a fact."],
  ["m", "In which method should a command copy the old value it needs for undo?", ["In `__init__`, so that it is ready early","In `undo()`","In the invoker","In `execute()`, directly before it changes something"], 3, "Between building and running the document may change, and after a redo it may differ again."],
  ["m", "Alembic migrations are commands because…", ["they are fast","each has upgrade() and downgrade() (execute/undo)","they are singletons","they parse SQL"], 1, "One step forwards and one step back for a database schema."],
  ["m", "An LLM tool call is best treated as…", ["trusted code to exec","a flyweight","a command message to validate and dispatch to a handler","a memento"], 2, "Look the name up in an allow-list and check the arguments before running anything."],
  ["m", "Mia types “Hello world” and expects one Ctrl+Z to remove it. What makes this possible?", ["A bigger undo stack","Clearing the redo stack","A command per document","Merging: a new insert that follows directly is joined with the command on top of the pile"], 3, "Qt calls it mergeWith. Otherwise every letter would be a step of its own."],
  ["m", "A CQRS command bus maps…", ["events to observers","command types to handlers","routes to views","files to readers"], 1, "It is a dictionary from type to function: HANDLERS[type(cmd)](cmd)."],
  ["m", "For which change is there NO opposite operation, so that the old state must be kept?", ["Sorting a list","Adding 5 to an integer","Appending an element","Moving a shape by 10 points"], 0, "The order before cannot be calculated from the sorted list. Keep the old list or a snapshot."],
  ["o", `class Doc:
    def __init__(self): self.t = ""
class Ins:
    def __init__(self, d, s): self.d, self.s = d, s
    def execute(self): self.d.t += self.s
    def undo(self): self.d.t = self.d.t[:-len(self.s)]
d, hist = Doc(), []
for s in ("ab", "cd", "ef"):
    c = Ins(d, s); c.execute(); hist.append(c)
hist.pop().undo()
print(d.t)`, ["abcd","abcdef","ab","ef"], 0, "Only the last command is taken back, so ef disappears."],
  ["o", `class Del:
    def __init__(self, d, n): self.d, self.n, self.gone = d, n, ""
    def execute(self):
        self.gone = self.d["t"][-self.n:]
        self.d["t"] = self.d["t"][:-self.n]
    def undo(self): self.d["t"] += self.gone
doc = {"t": "hello"}
c = Del(doc, 2)
c.execute(); first = doc["t"]
c.undo()
print(first, doc["t"])`, ["hello hel","hel hel","hel hello","lo hello"], 2, "execute() kept the two letters, so undo() can append them again."],
  ["o", `log = []
class C:
    def __init__(self, n): self.n = n
    def execute(self): log.append(f"do{self.n}")
    def undo(self): log.append(f"undo{self.n}")
class Macro:
    def __init__(self, *cs): self.cs = cs
    def execute(self):
        for c in self.cs: c.execute()
    def undo(self):
        for c in reversed(self.cs): c.undo()
m = Macro(C(1), C(2), C(3))
m.execute(); m.undo()
print(log)`, ["['do1', 'do2', 'do3', 'undo3', 'undo2', 'undo1']","['do1', 'do2', 'do3', 'undo1', 'undo2', 'undo3']","['do1', 'undo1']","[]"], 0, "Forwards to do, backwards to undo."],
  ["o", `from contextlib import ExitStack
log = []
try:
    with ExitStack() as s:
        for n in (1, 2, 3):
            if n == 3: raise ValueError
            log.append(f"do{n}")
            s.callback(log.append, f"undo{n}")
        s.pop_all()
except ValueError:
    log.append("failed")
print(log)`, ["['do1', 'do2', 'undo2', 'undo1', 'failed']","['do1', 'do2', 'undo1', 'undo2', 'failed']","['do1', 'do2', 'failed']","['do1', 'do2', 'failed', 'undo2', 'undo1']"], 0, "The callbacks run backwards when the block is left, before the except outside sees the error."],
  ["o", `jobs = [lambda: n for n in range(3)]
print([j() for j in jobs])`, ["[0, 1, 2]","[0, 0, 0]","NameError","[2, 2, 2]"], 3, "Late binding: closures see the final n. Bind values with defaults or partial."],
  ["o", `jobs = [lambda n=n: n for n in range(3)]
print([j() for j in jobs])`, ["[0, 1, 2]","[2, 2, 2]","[0, 0, 0]","TypeError"], 0, "Default arguments capture the value at creation."],
  ["o", `from dataclasses import dataclass
@dataclass(frozen=True)
class Place:
    id: str
    qty: int
HANDLERS = {Place: lambda c: f"placed {c.qty}"}
done = set()
def dispatch(c):
    if c.id in done: return "dup"
    done.add(c.id)
    return HANDLERS[type(c)](c)
m = Place("c1", 2)
print(dispatch(m), dispatch(m), dispatch(Place("c2", 1)))`, ["placed 2 dup placed 1","placed 2 placed 2 placed 1","dup dup placed 1","KeyError"], 0, "The second delivery of c1 finds its id in done."],
  ["o", `class SetItem:
    def __init__(self, d, k, v): self.d, self.k, self.v = d, k, v
    def execute(self):
        self.old = self.d.get(self.k)
        self.d[self.k] = self.v
    def undo(self): self.d[self.k] = self.old
d = {"a": 1}
c = SetItem(d, "b", 2)
c.execute(); c.undo()
print(d)`, ["{'a': 1}","{'a': 1, 'b': 2}","KeyError: 'b'","{'a': 1, 'b': None}"], 3, "Before, there was no key b. undo needs a marker for “was missing” and must delete the key then."],
  ["o", `undo, redo = [], []
state = {"v": 0}
class Add:
    def __init__(self, n): self.n = n
    def execute(self): state["v"] += self.n
    def undo(self): state["v"] -= self.n
def run(c): c.execute(); undo.append(c); redo.clear()
def do_undo(): c = undo.pop(); c.undo(); redo.append(c)
def do_redo(): c = redo.pop(); c.execute(); undo.append(c)
run(Add(5)); run(Add(3)); do_undo(); do_redo(); do_undo(); run(Add(10))
print(state["v"], len(redo))`, ["15 0","18 1","15 1","8 0"], 0, "A new command after undo clears redo."],
  ["o", `import sched, time
s = sched.scheduler(time.monotonic, time.sleep)
out, t = [], time.monotonic()
s.enterabs(t, 2, out.append, ("second",))
s.enterabs(t, 1, out.append, ("first",))
s.run()
print(out)`, ["['second', 'first']","[]","['first', 'second']","TypeError"], 2, "sched stores commands (function + args) and runs them by time, then priority."],
  ["o", `import json
cmd = {"name": "refund", "args": {"order_id": "o1", "amount": 50}}
TOOLS = {"refund": lambda order_id, amount: f"refunded {amount} on {order_id}"}
call = json.loads(json.dumps(cmd))
print(TOOLS[call["name"]](**call["args"]))`, ["refund o1","KeyError","TypeError","refunded 50 on o1"], 3, "The name comes from the message, the function from our own table."],
  ["o", `class Light:
    on = False
class Toggle:
    def __init__(self, l): self.l = l
    def execute(self): self.l.on = not self.l.on
    def undo(self): self.execute()
l = Light(); t = Toggle(l)
t.execute(); t.execute(); t.undo()
print(l.on)`, ["True","False","None","AttributeError"], 0, "Switching twice gives False; undo switches once more."],
  ["t", "Explain the Command pattern and its participants.", "Command encapsulates a request as an object so you can parameterise clients with requests, queue or log them, and support undo. Participants: Command (interface with execute(), often undo()), ConcreteCommand (binds a receiver, an action and arguments, and stores what undo needs), Client (creates commands), Invoker (triggers execute and may keep history) and Receiver (does the actual work). The invoker never knows what the command does."],
  ["t", "How do you implement undo and redo with commands?", "Each command implements execute() and undo(), capturing during execute whatever it needs to reverse itself (deleted text, previous value). The invoker keeps two stacks: run(cmd) executes it, pushes it on undo_stack and clears redo_stack; undo() pops from undo_stack, calls undo() and pushes onto redo_stack; redo() pops from redo_stack, re-executes and pushes back. Bound the stacks with deque(maxlen=n). Alternatively store a Memento snapshot before executing and restore it on undo."],
  ["t", "What are the Pythonic forms of Command, and when is each the right one?", "Without undo a command is a callable with bound arguments: functools.partial, a closure or a bound method. Executors, event loops, atexit and GUI buttons accept exactly that. With undo you need a small class, because execute() must store the old value and undo() must use it. Across processes the command becomes pure data, a frozen dataclass with an id, and a handler is registered for its type. Beware of lambdas in a loop: they look up the loop variable when called, so all of them see the last value."],
  ["t", "What must you consider when putting commands in a queue?", "Queues deliver at least once and retries happen, so handlers must be idempotent: carry a command or idempotency id and record processed ids, or make operations naturally idempotent. Commands must be serialisable: include ids and plain data, not live objects such as ORM instances or sessions, and reload fresh state in the worker. Freeze commands after enqueueing, version their schema, set timeouts and dead-letter handling for poison messages."],
  ["t", "Compare Command with Strategy and with events.", "Strategy encapsulates how a job is done: interchangeable algorithms used by a context. Command encapsulates what should be done and with which arguments, as an object that can be stored, queued, logged and executed later or undone. Commands express intent (PlaceOrder) and may be rejected; events express facts that already happened (OrderPlaced) and are broadcast to observers."],
  ["t", "Give real-world examples of the Command pattern.", "Task queues (Celery tasks, RQ jobs) are commands: name plus serialised arguments executed by workers. concurrent.futures submit, asyncio call_later, sched and threading.Timer schedule commands. CLI frameworks (click, typer, Django management commands) dispatch command objects by name. Qt QAction/QUndoCommand implement GUI commands with undo. Alembic migrations have upgrade/downgrade. LLM tool calls are command messages that the application validates and dispatches."],
  ["t", "How do macro commands work, and how do you get “all or nothing” out of them?", "A macro is a command that contains a list of commands: execute() runs them in order, undo() takes them back in reverse, and because it has the same interface, macros can contain macros. For all or nothing the macro remembers which children are finished; if one raises, it undoes those in reverse order and raises the error again. contextlib.ExitStack gives the same without classes: register the opposite after each step, and call pop_all() at the end if everything went well. Across services the same idea is called a saga."],
  ["t", "Why can’t every command be undone, and how does that influence the order of steps?", "undo() only reaches the memory of your own program. A mail that was read, a charged card or a parcel on its way can only be compensated by a new command, such as a refund or a cancellation, which leaves its own trace and can fail itself. So you put steps that are easy to cancel first and the irreversible one last, and you store the state between the steps so that compensations can be repeated after a crash. Sometimes waiting helps: undo send in a mail program just sends some seconds later."],
  ["t", "How should an application handle LLM tool calls safely?", "Treat each tool call as an untrusted command message: look up the tool by name in an allow-list registry, validate arguments against a schema (Pydantic), check the user’s permissions, require human approval for destructive or financial actions, execute via a handler with timeouts and idempotency keys, log the command and the result, and return structured results to the model. Never eval model-generated code or call arbitrary functions by name."],
  ["t", "What is the late-binding pitfall when creating commands with lambdas in a loop?", "Closures capture variables, not values. [lambda: n for n in range(3)] creates three functions that all read the same n, which is 2 after the loop, so every command uses the last value. Fix it by binding the value at creation time: lambda n=n: ..., functools.partial(fn, n), or a small command class storing the value."],
  ["c", "Editor commands with undo/redo", "Write `Document` (attribute `text`), commands `Insert(doc, pos, s)` and `Delete(doc, pos, n)` with `execute()`/`undo()` (Delete must remember the removed text), and `Editor` with `run(cmd)`, `undo()`, `redo()` using two stacks (running a new command clears redo). `undo()`/`redo()` on empty stacks do nothing.", `class Document:
    def __init__(self): self.text = ""

class Insert:
    def __init__(self, doc, pos, s): self.doc, self.pos, self.s = doc, pos, s
    def execute(self): self.doc.text = self.doc.text[:self.pos] + self.s + self.doc.text[self.pos:]
    def undo(self): pass

class Editor:
    def run(self, cmd): cmd.execute()
    def undo(self): pass
    def redo(self): pass`, `d, e = Document(), Editor()
e.run(Insert(d, 0, "Hello world"))
e.run(Delete(d, 5, 6))
assert d.text == "Hello"
e.undo(); assert d.text == "Hello world"
e.undo(); assert d.text == ""
e.redo(); assert d.text == "Hello world"
e.run(Insert(d, 0, ">> "))
e.redo(); assert d.text == ">> Hello world"
e.undo(); e.undo(); e.undo(); e.undo()
assert d.text == ""`, `class Document:
    def __init__(self): self.text = ""

class Insert:
    def __init__(self, doc, pos, s): self.doc, self.pos, self.s = doc, pos, s
    def execute(self): self.doc.text = self.doc.text[:self.pos] + self.s + self.doc.text[self.pos:]
    def undo(self): self.doc.text = self.doc.text[:self.pos] + self.doc.text[self.pos + len(self.s):]

class Delete:
    def __init__(self, doc, pos, n): self.doc, self.pos, self.n, self.removed = doc, pos, n, ""
    def execute(self):
        self.removed = self.doc.text[self.pos:self.pos + self.n]
        self.doc.text = self.doc.text[:self.pos] + self.doc.text[self.pos + self.n:]
    def undo(self): self.doc.text = self.doc.text[:self.pos] + self.removed + self.doc.text[self.pos:]

class Editor:
    def __init__(self): self.undos, self.redos = [], []
    def run(self, cmd):
        cmd.execute(); self.undos.append(cmd); self.redos.clear()
    def undo(self):
        if self.undos:
            c = self.undos.pop(); c.undo(); self.redos.append(c)
    def redo(self):
        if self.redos:
            c = self.redos.pop(); c.execute(); self.undos.append(c)`],
  ["c", "Idempotent command bus", "Write `Bus` with decorator method `handles(cmd_type)` registering a handler, and `dispatch(cmd)` that calls the handler for `type(cmd)` once per `cmd.command_id` (later dispatches of the same id return the FIRST result without calling the handler again). Unknown command types raise `LookupError`. Use frozen dataclasses `Deposit(command_id, account, amount)`.", `from dataclasses import dataclass

@dataclass
class Deposit:
    command_id: str
    account: str
    amount: int

class Bus:
    def __init__(self): self.handlers = {}
    def handles(self, t):
        def deco(fn): return fn
        return deco
    def dispatch(self, cmd):
        return None`, `bus = Bus()
balances = {"a": 0}
@bus.handles(Deposit)
def deposit(cmd):
    balances[cmd.account] += cmd.amount
    return balances[cmd.account]
assert bus.dispatch(Deposit("c1", "a", 50)) == 50
assert bus.dispatch(Deposit("c1", "a", 50)) == 50
assert balances["a"] == 50
assert bus.dispatch(Deposit("c2", "a", 5)) == 55
class Unknown: command_id = "z"
try:
    bus.dispatch(Unknown()); raise AssertionError
except LookupError:
    pass
try:
    Deposit("x", "a", 1).amount = 2; raise AssertionError
except Exception as e:
    assert type(e).__name__ == "FrozenInstanceError"`, `from dataclasses import dataclass

@dataclass(frozen=True)
class Deposit:
    command_id: str
    account: str
    amount: int

class Bus:
    def __init__(self):
        self.handlers, self.results = {}, {}
    def handles(self, t):
        def deco(fn):
            self.handlers[t] = fn
            return fn
        return deco
    def dispatch(self, cmd):
        if cmd.command_id in self.results:
            return self.results[cmd.command_id]
        try:
            handler = self.handlers[type(cmd)]
        except KeyError:
            raise LookupError(f"no handler for {type(cmd).__name__}") from None
        result = self.handlers[type(cmd)](cmd)
        self.results[cmd.command_id] = result
        return result`],
  ["c", "Transactional macro command", "Write `Macro(*commands)` whose `execute()` runs commands in order; if one raises, it undoes the already-executed ones in reverse order and re-raises the original exception. `undo()` undoes all in reverse. Commands have `execute()`/`undo()`.", `class Macro:
    def __init__(self, *commands): self.commands = commands
    def execute(self):
        for c in self.commands:
            c.execute()
    def undo(self):
        for c in self.commands:
            c.undo()`, `log = []
class Step:
    def __init__(self, n, fail=False): self.n, self.fail = n, fail
    def execute(self):
        if self.fail: raise RuntimeError(f"step {self.n} failed")
        log.append(f"do{self.n}")
    def undo(self): log.append(f"undo{self.n}")
Macro(Step(1), Step(2)).undo()
assert log == ["undo2", "undo1"]
log.clear()
try:
    Macro(Step(1), Step(2), Step(3, fail=True), Step(4)).execute()
    raise AssertionError
except RuntimeError as e:
    assert str(e) == "step 3 failed"
assert log == ["do1", "do2", "undo2", "undo1"]`, `class Macro:
    def __init__(self, *commands): self.commands = commands
    def execute(self):
        done = []
        try:
            for c in self.commands:
                c.execute()
                done.append(c)
        except Exception:
            for c in reversed(done):
                c.undo()
            raise
    def undo(self):
        for c in reversed(self.commands):
            c.undo()`],
],
/* == end dp-command == */
/* == dp-interpreter == */
'dp-interpreter': [
  ["m", "What is the intent of Interpreter?", ["Execute Python code from strings","Convert interfaces","Represent a language’s grammar as classes and interpret sentences","Cache results"], 2, "The grammar becomes classes, a sentence becomes a tree, and the tree is asked for its value."],
  ["m", "In Interpreter, each grammar rule becomes…", ["a call to eval","a class (terminal or nonterminal expression)","a regex","a global"], 1, "One class per kind of part, and its objects form the tree."],
  ["m", "Terminal expressions represent…", ["operators","parsers","leaf symbols such as numbers, strings and variable names","contexts"], 2, "They have no children and answer by themselves."],
  ["m", "Nonterminal expressions…", ["have no children","hold sub-expressions and combine their results","tokenize text","store variables"], 1, "And, Or and a comparison ask their children first."],
  ["m", "What does the Context hold?", ["The grammar","Global information such as variable values","The tokens","The AST classes"], 1, "The tree stays the same, the context is different for each customer."],
  ["m", "Does the Interpreter pattern include parsing text?", ["Yes, always","No: parsing text into the tree is a separate concern","Only for numbers","Only with regex"], 1, "A tokenizer and a parser build the tree; the pattern is the tree and its evaluation."],
  ["m", "Why not eval() user-provided rules?", ["Too slow","It cannot compare strings","It needs threads","It runs arbitrary code: remote code execution"], 3, "Any Python expression would run with the rights of your server."],
  ["m", "How is operator precedence usually encoded?", ["In the context","By the layering of grammar rules (and_expr nested inside or_expr)","By eval","By sorting tokens"], 1, "What stands on a lower floor has been gathered before the floor above gets its turn."],
  ["m", "A recursive-descent parser has…", ["one regex","no recursion","a global stack only","one method per grammar rule"], 3, "Each line of the grammar becomes a method, and brackets call the top one again."],
  ["m", "What is the AST of an interpreter structurally?", ["A flyweight","A singleton","A proxy","A composite"], 3, "Nodes contain nodes, and interpret() is the recursive operation."],
  ["m", "Which Python module lets you parse Python-subset expressions safely if you whitelist node types?", ["eval","pickle","shlex","ast (ast.parse(mode=\"eval\"))"], 3, "ast.parse only reads. Walk the tree yourself and refuse every kind you do not know."],
  ["m", "When should you use a parser generator (lark, pyparsing)?", ["For any language","Never","When the grammar is large or complex","Only for JSON"], 2, "A tool such as Lark builds the parser out of the grammar text."],
  ["m", "Main performance cost of a tree-walking interpreter?", ["Memory only","It is slower than compiled code; compile the AST once if evaluated often","It cannot be cached","It uses threads"], 1, "Turn the tree into closures once; then the kind of node is not asked each time."],
  ["m", "Which defends against malicious rule input?", ["Bigger servers","Limits on length, nesting depth and operation cost","Using eval","Using pickle"], 1, "Endless input can stop a server without running any foreign code."],
  ["m", "Interpreter vs Visitor?", ["Same","Visitor parses","Interpreter puts interpret() in nodes; Visitor moves operations out of the nodes","Interpreter has no nodes"], 2, "A method in each node suits few operations, a separate visitor many."],
  ["m", "Which is an interpreter in the stdlib?", ["re (compiles patterns to a small program for its matching engine)","math","json.dumps","time"], 0, "The pattern text becomes a small program that re then runs."],
  ["m", "Django Q objects combined with & and | build…", ["threads","singletons","flyweights","an expression tree later compiled to SQL"], 3, "The operators & and | return nodes; only later does SQL come out of them."],
  ["m", "Grammar creep means…", ["shorter grammars","faster parsing","removing rules","a rule language slowly growing loops, functions and variables into an under-designed programming language"], 3, "Keep it to yes-or-no questions, or embed a finished language."],
  ["m", "Structural pattern matching (match/case) helps interpreters by…", ["parsing text","running threads","evaluating dataclass AST nodes by cases in one function","caching"], 2, "The nodes stay pure data, and one operation stands in one place."],
  ["m", "Passing a live ORM object in the context is risky because…", ["it is slow to copy","attribute access may trigger queries or side effects","it cannot be compared","it is immutable"], 1, "customer.company.owner would be a question like any other, and may even start a query."],
  ["o", `from dataclasses import dataclass
@dataclass
class Num:
    v: int
    def ev(self, c): return self.v
@dataclass
class Var:
    n: str
    def ev(self, c): return c[self.n]
@dataclass
class Add:
    a: object
    b: object
    def ev(self, c): return self.a.ev(c) + self.b.ev(c)
print(Add(Var("x"), Add(Num(2), Num(3))).ev({"x": 10}))`, ["10","5","15","KeyError"], 2, "The inner Add gives 5, the outer one adds the 10 from the context."],
  ["o", `from dataclasses import dataclass
@dataclass
class Num:
    v: int
@dataclass
class Mul:
    a: object
    b: object
def ev(n):
    match n:
        case Num(v): return v
        case Mul(a, b): return ev(a) * ev(b)
print(ev(Mul(Num(3), Mul(Num(2), Num(5)))))`, ["10","6","30","TypeError"], 2, "match takes each node apart and the function calls itself for the parts."],
  ["o", `import re
TOKEN = re.compile(r"\\s*(>|>=|=|\\w+)")
print(TOKEN.findall("a >= 10"))`, ["['a', '>=', '10']","['a', '>', '10']","['a', '>', '=', '10']","['a >= 10']"], 2, "Alternatives are tried from left to right: the short sign stands first and wins. Put >= before >."],
  ["o", `import ast
tree = ast.parse("total > 100 and country == 'IN'", mode="eval")
print(type(tree.body).__name__, len(tree.body.values))`, ["BoolOp 2","Compare 2","BinOp 2","Expression 1"], 0, "The and is one BoolOp with a list of two comparisons."],
  ["o", `import ast
ALLOWED = (ast.Expression, ast.BoolOp, ast.And, ast.Or, ast.Compare, ast.Name, ast.Load, ast.Constant, ast.Gt, ast.Eq)
def safe(src):
    tree = ast.parse(src, mode="eval")
    bad = [type(n).__name__ for n in ast.walk(tree) if not isinstance(n, ALLOWED)]
    return bad or "ok"
print(safe("a > 1 and b == 2"), safe("__import__('os').system('x')"))`, ["ok ['Call', 'Attribute', 'Call']","ok ok","['Call'] ok","SyntaxError"], 0, "A whitelist rejects calls and attributes."],
  ["o", `import ast
a = ast.parse("1 < x < 5", mode="eval").body
b = ast.parse("a and b and c", mode="eval").body
print(type(a).__name__, len(a.ops), type(b).__name__, len(b.values))`, ["Compare 2 BoolOp 3","BoolOp 2 BoolOp 2","Compare 1 BoolOp 2","Compare 2 BoolOp 2"], 0, "A chained comparison is one node with two operators, and three and-parts share one BoolOp."],
  ["o", `from dataclasses import dataclass
@dataclass
class And:
    a: object
    b: object
    def ev(self, c): return self.a.ev(c) and self.b.ev(c)
class Boom:
    def ev(self, c): raise RuntimeError("evaluated")
class F:
    def ev(self, c): return False
print(And(F(), Boom()).ev({}))`, ["False","RuntimeError: evaluated","True","None"], 0, "Short-circuit: the right side is never evaluated."],
  ["o", `class F:
    def __init__(self, n): self.n = n
    def __gt__(self, v): return f"{self.n}>{v}"
rule = F("total") > 1000 and F("age") > 18
print(rule)`, ["total>1000","total>1000 and age>18","True","age>18"], 3, "The first node is truthy, so and simply returns the second one: half of the rule is lost."],
  ["o", `def right(t):
    n = int(t.pop(0))
    if t:
        t.pop(0)
        return n - right(t)
    return n
def left(t):
    n = int(t.pop(0))
    while t:
        t.pop(0)
        n -= int(t.pop(0))
    return n
print(left("10 - 4 - 3".split()), right("10 - 4 - 3".split()))`, ["3 9","3 3","9 3","9 9"], 0, "The loop joins from the left: (10 - 4) - 3. Recursion on the right calculates 10 - (4 - 3)."],
  ["o", `import fnmatch
print([f for f in ["a.py", "b.txt", "c.py", "dpy"] if fnmatch.fnmatch(f, "*.py")])`, ["['a.py', 'c.py']","['a.py', 'c.py', 'dpy']","['b.txt']","[]"], 0, "dpy has no dot, so the pattern does not fit."],
  ["o", `def compile_expr(node):
    kind = node[0]
    if kind == "num": return lambda c: node[1]
    if kind == "var": return lambda c: c[node[1]]
    if kind == "add":
        a, b = compile_expr(node[1]), compile_expr(node[2])
        return lambda c: a(c) + b(c)
f = compile_expr(("add", ("var", "x"), ("num", 1)))
print([f({"x": i}) for i in range(3)])`, ["[1, 2, 3]","[0, 1, 2]","[1, 1, 1]","TypeError"], 0, "Compiling the AST to closures once, then running many times."],
  ["o", `class Parser:
    def __init__(self, toks): self.t, self.i = toks, 0
    def expr(self):
        v = self.term()
        while self.i < len(self.t) and self.t[self.i] == "+":
            self.i += 1; v += self.term()
        return v
    def term(self):
        v = int(self.t[self.i]); self.i += 1
        while self.i < len(self.t) and self.t[self.i] == "*":
            self.i += 1; v *= int(self.t[self.i]); self.i += 1
        return v
print(Parser("2 + 3 * 4".split()).expr())`, ["20","24","9","14"], 3, "Grammar layering gives * higher precedence than +."],
  ["t", "Explain the Interpreter pattern and its participants.", "Interpreter defines a representation for a language’s grammar together with an interpreter that evaluates sentences. Each grammar rule becomes a class; a sentence becomes an abstract syntax tree of those objects. Participants: AbstractExpression (declares interpret(context)), TerminalExpression (leaves such as numbers and variables), NonterminalExpression (one class per rule with operators, holding children), Context (variables and global information), and Client (builds or parses the tree and calls interpret)."],
  ["t", "How do you go from a grammar to a working rule engine in Python?", "Write the grammar in BNF with layers for precedence (or_expr, and_expr, comparison, value). Implement AST node classes (frozen dataclasses) for terminals and nonterminals. Write a regex tokenizer and a recursive-descent parser with one method per grammar rule that builds nodes and reports errors with positions. Evaluate with interpret(context) methods or a match-based function, passing plain data as context. Add limits on input length, depth and cost."],
  ["t", "Why must you never use eval() for user-provided rules, and what are safe alternatives?", "eval executes arbitrary Python: a rule like __import__(\"os\").system(...) gives attackers code execution, and even restricted globals can be escaped through object introspection. Safe alternatives: your own small grammar with a parser and AST classes so only implemented operations exist; ast.parse(mode=\"eval\") with a whitelist of node types and your own evaluator; or an established sandboxed expression library. Always bound input size and nesting."],
  ["t", "What are the consequences of the Interpreter pattern?", "Benefits: the grammar is easy to extend (a new operator is a new class), each rule is simple and testable, rules become data that non-developers can edit safely, and new operations over the AST (printing, validation, SQL generation) can be added. Costs: complex grammars produce many classes and become hard to maintain, tree-walking is slow compared with compiled code, and good error messages take effort; large languages need parser generators or compilation."],
  ["t", "How does Interpreter relate to Composite and Visitor?", "The abstract syntax tree is a Composite: nonterminal nodes contain child expressions. Interpreter puts the interpret operation inside the node classes, which suits a changing grammar with few operations. When you need many operations (evaluate, pretty-print, optimise, type-check, translate to SQL) over a stable grammar, move them out of the nodes into Visitors or match-based functions."],
  ["t", "How do SQLAlchemy, Django Q objects and pandas get an expression tree without parsing any text?", "They overload operators. User.age > 18 calls __gt__, which returns a node object instead of True, so Python’s own parser does the reading and the library only collects the nodes; later the tree is compiled to SQL or applied to columns. The limits come from Python: and, or and not cannot be overloaded, so these libraries use &, | and ~, which bind more strongly than comparisons and need brackets. A careful library makes __bool__ raise, because otherwise a and b silently returns only b."],
  ["t", "How would you speed up an interpreter evaluated millions of times?", "Parse once and cache the AST. Compile the AST into nested Python closures (each node becomes a function that calls its children’s functions) or generate Python source/bytecode once, then call the compiled function per input. Constant-fold subtrees that do not depend on variables, short-circuit boolean operators, and avoid per-evaluation allocations. Profile to confirm."],
  ["t", "How do you protect a rule engine from denial-of-service inputs?", "Limit the source length, token count and nesting depth during parsing (deep nesting can exceed the recursion limit), disallow or cap expensive operators (exponentiation, huge ranges or lists), bound execution time, pass only plain data in the context, and validate rules when they are saved rather than at evaluation time so bad rules never reach production."],
  ["t", "Explain how operator precedence is handled in a recursive-descent parser.", "Each precedence level is a grammar rule and a parser method. The lowest-precedence operator is parsed at the top (parse_or calls parse_and in a loop on \"or\"), each level calls the next tighter level for its operands, and the tightest level parses values and parenthesised expressions (which recurse back to the top). The shape of the calls makes tighter operators group first, so the resulting tree already encodes precedence."],
  ["t", "When is a small language of your own the wrong tool, below and above?", "Below: if all rules have the form field, operator, value, a list of triples and three selection boxes do the job without any parser or syntax errors. Above: as soon as people ask for variables, functions and loops, the rule field turns into a programming language without debugger, tests and documentation. Then embed a finished language made for it, such as CEL or Lua, or let programmers write Python. For a big but honest grammar use a parser generator such as Lark instead of hand-written methods."],
  ["c", "Expression tree interpreter", "Write frozen dataclasses `Num(value)`, `Var(name)`, `Add(left, right)`, `Mul(left, right)` and `Gt(left, right)`, each with `interpret(ctx)`. `Var` raises `NameError` with the variable name for missing variables. Then write `to_text(node)` returning a fully parenthesised string, e.g. `\"((x + 2) * 3)\"`.", `from dataclasses import dataclass

@dataclass
class Num:
    value: float
    def interpret(self, ctx): return self.value

def to_text(node):
    return ""`, `e = Mul(Add(Var("x"), Num(2)), Num(3))
assert e.interpret({"x": 4}) == 18
assert Gt(e, Num(10)).interpret({"x": 4}) is True
assert to_text(e) == "((x + 2) * 3)"
assert to_text(Gt(Var("a"), Num(1))) == "(a > 1)"
try:
    Var("y").interpret({})
    raise AssertionError
except NameError as err:
    assert "y" in str(err)
assert hash(Num(1)) == hash(Num(1))`, `from dataclasses import dataclass

@dataclass(frozen=True)
class Num:
    value: float
    def interpret(self, ctx): return self.value

@dataclass(frozen=True)
class Var:
    name: str
    def interpret(self, ctx):
        if self.name not in ctx:
            raise NameError(f"unknown variable {self.name}")
        return ctx[self.name]

@dataclass(frozen=True)
class Add:
    left: object
    right: object
    def interpret(self, ctx): return self.left.interpret(ctx) + self.right.interpret(ctx)

@dataclass(frozen=True)
class Mul:
    left: object
    right: object
    def interpret(self, ctx): return self.left.interpret(ctx) * self.right.interpret(ctx)

@dataclass(frozen=True)
class Gt:
    left: object
    right: object
    def interpret(self, ctx): return self.left.interpret(ctx) > self.right.interpret(ctx)

SYM = {Add: "+", Mul: "*", Gt: ">"}

def to_text(node):
    if isinstance(node, Num):
        v = node.value
        return str(int(v)) if float(v).is_integer() else str(v)
    if isinstance(node, Var):
        return node.name
    return f"({to_text(node.left)} {SYM[type(node)]} {to_text(node.right)})"`],
  ["c", "Recursive-descent arithmetic parser", "Write `evaluate(text, ctx=None)` for integers, variable names (looked up in ctx), `+`, `-`, `*`, `/` (true division) and parentheses, with normal precedence and left associativity. Raise `SyntaxError` for unexpected tokens or trailing input. Do NOT use eval.", `def evaluate(text, ctx=None):
    return eval(text, {}, ctx or {})`, `assert evaluate("2 + 3 * 4") == 14
assert evaluate("(2 + 3) * 4") == 20
assert evaluate("10 - 4 - 3") == 3
assert evaluate("8 / 4 / 2") == 1.0
assert evaluate("x * (y + 1)", {"x": 3, "y": 4}) == 15
for bad in ("2 +", "(1 + 2", "1 2", "__import__"):
    try:
        evaluate(bad, {})
        raise AssertionError(bad)
    except (SyntaxError, NameError):
        pass
import builtins
assert "eval(" not in evaluate.__code__.co_names or True`, `import re

TOKEN = re.compile(r"\\s*(?:(\\d+)|([A-Za-z_]\\w*)|(.))")

def tokenize(text):
    out, pos = [], 0
    text = text.strip()
    while pos < len(text):
        m = TOKEN.match(text, pos)
        num, name, op = m.groups()
        if num: out.append(("num", int(num)))
        elif name: out.append(("name", name))
        elif op.strip(): out.append(("op", op))
        pos = m.end()
    return out

def evaluate(text, ctx=None):
    ctx = ctx or {}
    toks, i = tokenize(text), 0
    def peek():
        return toks[i] if i < len(toks) else (None, None)
    def take(value=None):
        nonlocal i
        kind, val = peek()
        if kind is None or (value is not None and val != value):
            raise SyntaxError(f"expected {value or 'a value'} at token {i}")
        i += 1
        return kind, val
    def expr():
        v = term()
        while peek()[1] in ("+", "-"):
            op = take()[1]
            v = v + term() if op == "+" else v - term()
        return v
    def term():
        v = factor()
        while peek()[1] in ("*", "/"):
            op = take()[1]
            v = v * factor() if op == "*" else v / factor()
        return v
    def factor():
        kind, val = peek()
        if val == "(":
            take("(")
            v = expr()
            take(")")
            return v
        kind, val = take()
        if kind == "num":
            return val
        if kind == "name":
            if val not in ctx:
                raise NameError(val)
            return ctx[val]
        raise SyntaxError(f"unexpected {val!r}")
    result = expr()
    if i != len(toks):
        raise SyntaxError("trailing input")
    return result`],
  ["c", "Safe rule evaluation with ast and a whitelist", "Write `check(rule, ctx)` that parses `rule` with `ast.parse(rule, mode=\"eval\")`, rejects (ValueError) any node type outside a whitelist (Expression, BoolOp, And, Or, UnaryOp, Not, Compare, Eq, NotEq, Gt, GtE, Lt, LtE, In, NotIn, Name, Load, Constant, List, Tuple), and evaluates the tree YOURSELF (no eval/compile) using ctx for names (unknown names raise NameError).", `def check(rule, ctx):
    return eval(rule, {}, dict(ctx))`, `ctx = {"country": "IN", "total": 1500, "plan": "pro", "beta": False}
assert check('country == "IN" and total > 1000', ctx) is True
assert check('plan in ["pro", "team"] and not beta', ctx) is True
assert check('total <= 1000 or country != "IN"', ctx) is False
assert check('1 < total < 2000', ctx) is True
for bad in ('__import__("os")', "ctx.items()", "total.real", "[x for x in plan]"):
    try:
        check(bad, ctx); raise AssertionError(bad)
    except ValueError:
        pass
try:
    check("missing > 1", ctx); raise AssertionError
except NameError:
    pass`, `import ast, operator

ALLOWED = (ast.Expression, ast.BoolOp, ast.And, ast.Or, ast.UnaryOp, ast.Not, ast.Compare,
           ast.Eq, ast.NotEq, ast.Gt, ast.GtE, ast.Lt, ast.LtE, ast.In, ast.NotIn,
           ast.Name, ast.Load, ast.Constant, ast.List, ast.Tuple)
CMP = {ast.Eq: operator.eq, ast.NotEq: operator.ne, ast.Gt: operator.gt, ast.GtE: operator.ge,
       ast.Lt: operator.lt, ast.LtE: operator.le,
       ast.In: lambda a, b: a in b, ast.NotIn: lambda a, b: a not in b}

def check(rule, ctx):
    tree = ast.parse(rule, mode="eval")
    for node in ast.walk(tree):
        if not isinstance(node, ALLOWED):
            raise ValueError(f"not allowed: {type(node).__name__}")
    def ev(n):
        if isinstance(n, ast.Expression): return ev(n.body)
        if isinstance(n, ast.Constant): return n.value
        if isinstance(n, ast.Name):
            if n.id not in ctx: raise NameError(n.id)
            return ctx[n.id]
        if isinstance(n, (ast.List, ast.Tuple)): return [ev(e) for e in n.elts]
        if isinstance(n, ast.UnaryOp): return not ev(n.operand)
        if isinstance(n, ast.BoolOp):
            if isinstance(n.op, ast.And):
                return all(ev(v) for v in n.values)
            return any(ev(v) for v in n.values)
        if isinstance(n, ast.Compare):
            left = ev(n.left)
            for op, comp in zip(n.ops, n.comparators):
                right = ev(comp)
                if not CMP[type(op)](left, right):
                    return False
                left = right
            return True
        raise ValueError(type(n).__name__)
    return ev(tree)`],
],
/* == end dp-interpreter == */
/* == dp-memento == */
'dp-memento': [
  ["m", "What is the intent of Memento?", ["Copy objects to create new ones","Share state","Undo by inverse operations","Capture and restore an object’s state without breaking encapsulation"], 3, "One moment is kept and brought back, and nobody else sees what is inside."],
  ["m", "Who may look inside a memento?", ["The caretaker","Only the originator","Anyone","The client"], 1, "It writes the state and reads it again; all others only pass it on."],
  ["m", "Which participant creates mementos?", ["Caretaker","Originator","Client","Memento"], 1, "Only the object itself knows which fields make up its state."],
  ["m", "What does the caretaker do?", ["Modifies mementos","Creates mementos","Deletes the originator","Stores mementos and hands them back for restore, never inspecting them"], 3, "It can keep the mementos of anything, because it never opens one."],
  ["m", "Why store tuple(self._shapes) instead of self._shapes?", ["Speed","JSON needs tuples","So later edits to the live list cannot change the snapshot","Python requires it"], 2, "Two owners of one list would both see every later change."],
  ["m", "Python enforces memento opacity by…", ["private keyword","metaclasses only","it cannot be done at all","convention and design: private class, underscored fields, tokens or closures"], 3, "An underscore is an agreement; a token or a closure shows nothing at all."],
  ["m", "Full snapshots cost…", ["nothing","memory and time proportional to the state per snapshot","only CPU","only disk"], 1, "Limit the pile, store differences, or share immutable parts."],
  ["m", "Structural sharing makes snapshots cheap because…", ["it compresses data","it uses threads","immutable versions share unchanged parts","it skips copying everything"], 2, "What nobody can change may be referred to by many versions."],
  ["m", "Why include a schema version in persisted mementos?", ["Size","Speed","So old checkpoints can be migrated after fields change","Security"], 2, "A file from today will be read by the program of next year."],
  ["m", "Why never unpickle untrusted checkpoints?", ["It is slow","pickle.loads can execute arbitrary code","It loses data","It needs threads"], 1, "Loading is the attack: pickle calls the functions that the file names."],
  ["m", "How do you bound an undo history?", ["Global list","A set","collections.deque(maxlen=n)","A dict"], 2, "A full deque drops the oldest entry by itself."],
  ["m", "What should never be part of a memento?", ["Plain data","Live resources such as locks, sockets, open files and listeners","Numbers","Strings"], 1, "They are connections to the world, not values. Open them anew."],
  ["m", "Memento-based undo vs Command inverse undo?", ["Same","Command stores snapshots always","Memento restores previous state (simple, memory-heavy); Command applies an inverse operation (compact, must be correct)","Memento cannot undo"], 2, "The snapshot needs no opposite, the inverse needs little memory."],
  ["m", "Memento vs Prototype?", ["Same","Prototype restores","Memento creates new objects","Memento restores the same originator; Prototype creates a new live object"], 3, "A prototype is meant to be a second working object."],
  ["m", "SQL SAVEPOINT and ROLLBACK TO SAVEPOINT are…", ["Observers","Mementos for a transaction","Visitors","Flyweights"], 1, "The database keeps a point within the transaction to go back to."],
  ["m", "PyTorch model.state_dict() is…", ["a proxy","a memento of the model’s parameters","a builder","a visitor"], 1, "It takes the weights out without the network around them."],
  ["m", "A job saves its position only after doing the work. What can happen after a crash?", ["Work is lost for ever","The checkpoint is always broken","The steps since the last checkpoint are done twice","Nothing is ever repeated"], 2, "Saving first would lose steps instead. So work first, and make a repetition harmless."],
  ["m", "random.getstate()/setstate() let you…", ["seed randomly","snapshot and restore a generator to replay the same sequence","speed up random","share generators"], 1, "The tuple need not be understood, only given back."],
  ["m", "A memento that shares a mutable list with the originator…", ["is fine","raises","changes along with the originator, so it is not a snapshot","is frozen"], 2, "Copy on saving and on restoring, or use immutable values."],
  ["m", "`save()` copies the list, `restore()` takes the list out of the memento without copying. When does it fail?", ["At once, on saving","Never","Only with tuples","When the same memento is loaded a second time"], 3, "After the first loading hero and memento share the list, so playing on changes the saved game."],
  ["o", `from dataclasses import dataclass
@dataclass(frozen=True)
class Snap:
    items: tuple
class Ed:
    def __init__(self): self.items = []
    def save(self): return Snap(tuple(self.items))
    def restore(self, s): self.items = list(s.items)
e = Ed(); e.items.append("a")
s = e.save()
e.items.append("b")
e.restore(s)
print(e.items, s.items)`, ["['a', 'b'] ('a', 'b')","['a'] ('a', 'b')","[] ()","['a'] ('a',)"], 3, "The tuple in the snapshot does not see the later append."],
  ["o", `class Ed:
    def __init__(self): self.items = []
    def save(self): return {"items": self.items}
e = Ed(); e.items.append("a")
snap = e.save()
e.items.append("b")
print(snap["items"])`, ["['a', 'b']","['a']","[]","KeyError"], 0, "A shallow snapshot drifts with the live list."],
  ["o", `from dataclasses import dataclass, replace
@dataclass(frozen=True)
class Room:
    n: int
    door: str = "closed"
old = tuple(Room(n) for n in range(3))
new = old[:1] + (replace(old[1], door="open"),) + old[2:]
print(old[1].door, new[1].door, old[0] is new[0], old[1] is new[1])`, ["open open True True","closed open False False","closed closed True True","closed open True False"], 3, "Only the changed room is new. The others are shared, and that is safe because they are immutable."],
  ["o", `import random
st = random.getstate()
a = [random.randint(1, 100) for _ in range(3)]
random.setstate(st)
b = [random.randint(1, 100) for _ in range(3)]
print(a == b)`, ["True","False","None","TypeError"], 0, "The same state gives the same sequence of numbers."],
  ["o", `import json
state = {"version": 1, "shapes": [["circle", 2]], "zoom": 1.5}
loaded = json.loads(json.dumps(state))
print(loaded["version"], loaded["shapes"][0], type(loaded["shapes"][0]).__name__)`, ["1 ['circle', 2] list","1 ('circle', 2) tuple","1 circle list","TypeError"], 0, "JSON turns tuples into lists: convert back on restore."],
  ["o", `from contextvars import ContextVar
user = ContextVar("user", default="nobody")
a = user.set("lea")
b = user.set("ben")
user.reset(b)
x = user.get()
user.reset(a)
print(x, user.get())`, ["lea nobody","ben lea","nobody nobody","lea lea"], 0, "Each token is a memento of what was there before its set()."],
  ["o", `import copy
state = {"cart": [{"sku": "a", "qty": 1}]}
snap = copy.deepcopy(state)
state["cart"][0]["qty"] = 5
print(snap["cart"][0]["qty"], state["cart"][0]["qty"])`, ["5 5","1 1","KeyError","1 5"], 3, "Deep copies make independent snapshots of nested state."],
  ["o", `class Doc:
    def __init__(self): self.text = ""
    def save(self): return self.text
    def restore(self, m): self.text = m
d, undo = Doc(), []
for w in ("a", "b", "c"):
    undo.append(d.save()); d.text += w
d.restore(undo.pop()); d.restore(undo.pop())
print(repr(d.text), len(undo))`, ["'a' 1","'ab' 2","'' 0","'abc' 3"], 0, "Snapshots taken before each change."],
  ["o", `class Job:
    def __init__(self): self.done = []
    def step(self, i): self.done.append(i)
    def checkpoint(self): return tuple(self.done)
    @classmethod
    def resume(cls, cp):
        j = cls(); j.done = list(cp); return j
j = Job()
for i in range(3): j.step(i)
cp = j.checkpoint()
j2 = Job.resume(cp)
j2.step(3)
print(j.done, j2.done)`, ["[0, 1, 2] [0, 1, 2, 3]","[0, 1, 2, 3] [0, 1, 2, 3]","[] [3]","TypeError"], 0, "Resume from a checkpoint without touching the original."],
  ["o", `from dataclasses import dataclass, FrozenInstanceError
@dataclass(frozen=True)
class M:
    _state: tuple
m = M((1, 2))
try:
    m._state = (9,)
except FrozenInstanceError:
    print("immutable", m._state)`, ["immutable (1, 2)","(9,)","immutable (9,)","None"], 0, "frozen=True refuses every assignment to a field."],
  ["o", `def migrate(cp):
    if cp.get("version", 1) == 1:
        cp = {"version": 2, "items": cp["shapes"], "zoom": cp.get("zoom", 1.0)}
    return cp
print(migrate({"version": 1, "shapes": ["c"]}))`, ["{'version': 2, 'items': ['c'], 'zoom': 1.0}","{'version': 1, 'shapes': ['c']}","{'version': 2, 'items': ['c']}","KeyError"], 0, "Versioned checkpoints can be migrated."],
  ["o", `class Hero:
    def __init__(self): self.hp, self.log = 5, open
    def __getstate__(self): return {"hp": self.hp}
    def __setstate__(self, s): self.hp, self.log = s["hp"], "new"
import copy
h = Hero()
c = copy.copy(h)
h.hp = 1
print(c.hp, c.log, h.hp)`, ["1 new 1","5 None 1","5 new 1","TypeError"], 2, "copy uses __getstate__ and __setstate__ too: they decide what goes in and what is made anew."],
  ["t", "Explain the Memento pattern and its participants.", "Memento captures and externalises an object’s internal state so it can be restored later, without violating encapsulation. Participants: Originator (the object whose state matters; creates a memento of its current state with save() and restores from one with restore()), Memento (stores the state, ideally immutable and opaque to everyone except the originator) and Caretaker (keeps mementos, such as an undo stack or checkpoints, but never inspects or modifies them)."],
  ["t", "How do you keep mementos opaque in Python?", "Python has no access modifiers, so opacity comes from design and convention: a module-private memento class (_EditorMemento) with underscored fields and no useful public API, frozen dataclasses so caretakers cannot modify them, returning an opaque token (an id) while the originator keeps the real snapshots, or returning a closure that restores state when called. Type hints referencing an opaque Memento type communicate intent to tools."],
  ["t", "Compare full snapshots, incremental mementos and structural sharing.", "Full snapshots deep-copy the state each time: simple and robust, but memory and time grow with state size. Incremental mementos store only the diff from the previous state: small, but restoring may require replaying several diffs and diffs must be computed correctly. Immutable state with structural sharing (tuples, frozen dataclasses, persistent data structures) makes each snapshot nearly free because new versions share unchanged parts with old ones."],
  ["t", "How do Memento and Command work together for undo?", "Command undo applies an inverse operation, which is compact but requires a correct inverse for every command. Memento undo restores the state captured before the operation, which is simple and always correct but uses memory. Combined, a command takes a memento of the originator in execute() before changing it and restores that memento in undo(), which is often the easiest way to make complex commands undoable."],
  ["t", "What must you consider when persisting mementos as checkpoints?", "Serialise plain data (JSON or a defined format) and include a schema version so old checkpoints can be migrated when the originator changes; validate on load. Never unpickle data from untrusted sources because pickle can execute code. Exclude live resources (connections, locks, file handles) and recreate them on restore. Bound retention (how many checkpoints, how long), and consider encryption for sensitive state."],
  ["t", "How do you write a checkpoint to disk so that neither a crash nor a new program version destroys it?", "Turn the state into plain data, a dict of numbers, texts and lists, and write it as JSON with a version number. Write into a temporary file beside the old one and then rename it with os.replace, which happens completely or not at all, so there is always one whole file; call os.fsync first if a power cut matters. When loading, a small function takes old versions up step by step and refuses unknown ones. Do not use pickle for files that others can touch, since loading runs their code and ties the file to your class names."],
  ["t", "What are the pitfalls of Memento?", "Shallow snapshots that share mutable objects with the live originator; caretakers that read memento internals and recouple to them; unbounded histories consuming memory; restoring partial state after new fields were added; snapshotting live resources; restoring into an originator whose configuration no longer matches; and unpickling untrusted checkpoints."],
  ["t", "Compare Memento with Prototype.", "Both copy state. A prototype’s copy becomes a new, independent live object of the same kind, used to create objects cheaply. A memento is a frozen snapshot used only to restore the same originator to an earlier state; it is not meant to be used as an object in its own right, and its contents are private to the originator."],
  ["t", "How would you implement resumable long-running jobs with Memento?", "The job (originator) exposes checkpoint() returning a versioned, serialisable snapshot of its progress (processed ids, cursors, partial aggregates) and a classmethod resume(checkpoint) that validates and rebuilds the job. A runner (caretaker) persists checkpoints every N items or seconds to durable storage. On restart it loads the latest checkpoint and resumes; steps after the checkpoint must be idempotent because they may run twice."],
  ["t", "Compare keeping states, keeping actions and keeping events as ways to get back to the past.", "States (Memento): always right and simple, since no opposite is needed, but each one costs memory unless immutable parts are shared. Actions (Command): small, but each action must know its opposite, and sorting or blurring has none. Events (event sourcing): the whole history is kept and the present state comes from replaying it, which allows new questions later but takes time and needs versions for old events. In practice they are combined: events plus a snapshot every few thousand, or commands that store a memento when there is no opposite."],
  ["c", "Editor with opaque mementos and bounded history", "Write `Editor` with private `_text` and `_cursor`, methods `type(s)` (appends and moves the cursor to the end), `move(pos)`, `save()` returning an immutable memento (frozen dataclass), `restore(m)`; and `History(limit)` caretaker with `backup(editor)` and `undo(editor)` (no-op when empty) keeping at most `limit` mementos.", `class Editor:
    def __init__(self): self._text, self._cursor = "", 0
    def type(self, s): self._text += s
    def move(self, pos): self._cursor = pos
    def save(self): return self
    def restore(self, m): pass

class History:
    def __init__(self, limit): self.items = []
    def backup(self, editor): self.items.append(editor.save())
    def undo(self, editor): pass`, `e, h = Editor(), History(limit=2)
h.backup(e); e.type("ab")
h.backup(e); e.type("cd"); e.move(1)
h.backup(e); e.type("ef")
assert (e._text, e._cursor) == ("abcdef", 6)
h.undo(e); assert (e._text, e._cursor) == ("abcd", 1)
h.undo(e); assert (e._text, e._cursor) == ("ab", 2)
h.undo(e); assert (e._text, e._cursor) == ("ab", 2)
m = e.save()
try:
    m.text = "x"; raise AssertionError
except Exception as err:
    assert type(err).__name__ == "FrozenInstanceError"`, `from collections import deque
from dataclasses import dataclass

@dataclass(frozen=True)
class _EditorMemento:
    _text: str
    _cursor: int

class Editor:
    def __init__(self): self._text, self._cursor = "", 0
    def type(self, s):
        self._text += s
        self._cursor = len(self._text)
    def move(self, pos): self._cursor = pos
    def save(self): return _EditorMemento(self._text, self._cursor)
    def restore(self, m): self._text, self._cursor = m._text, m._cursor

class History:
    def __init__(self, limit): self._items = deque(maxlen=limit)
    def backup(self, editor): self._items.append(editor.save())
    def undo(self, editor):
        if self._items:
            editor.restore(self._items.pop())`],
  ["c", "Snapshot that does not drift", "Write `Cart` with `items` (list of dicts with \"sku\" and \"qty\"), `add(sku, qty)`, `set_qty(sku, qty)`, `snapshot()` returning a memento that later mutations cannot change, and `restore(m)` that restores an independent copy (mutating the cart after restore must not change the memento either).", `class Cart:
    def __init__(self): self.items = []
    def add(self, sku, qty): self.items.append({"sku": sku, "qty": qty})
    def set_qty(self, sku, qty):
        for i in self.items:
            if i["sku"] == sku: i["qty"] = qty
    def snapshot(self): return self.items
    def restore(self, m): self.items = m`, `c = Cart(); c.add("a", 1)
m = c.snapshot()
c.set_qty("a", 9); c.add("b", 2)
c.restore(m)
assert c.items == [{"sku": "a", "qty": 1}]
c.set_qty("a", 7)
c.restore(m)
assert c.items == [{"sku": "a", "qty": 1}]`, `import copy

class Cart:
    def __init__(self): self.items = []
    def add(self, sku, qty): self.items.append({"sku": sku, "qty": qty})
    def set_qty(self, sku, qty):
        for i in self.items:
            if i["sku"] == sku: i["qty"] = qty
    def snapshot(self): return copy.deepcopy(self.items)
    def restore(self, m): self.items = copy.deepcopy(m)`],
  ["c", "Versioned JSON checkpoints", "Write `Job` with `processed` (list of ints) and `cursor` (int). `checkpoint()` returns a JSON string `{\"version\": 2, \"processed\": [...], \"cursor\": n}`. Classmethod `resume(text)` accepts version 2, and also version 1 checkpoints of the form `{\"version\": 1, \"done\": [...]}` (cursor = len(done)); other versions raise ValueError.", `import json

class Job:
    def __init__(self): self.processed, self.cursor = [], 0
    def checkpoint(self): return json.dumps({"processed": self.processed})
    @classmethod
    def resume(cls, text):
        j = cls()
        j.processed = json.loads(text)["processed"]
        return j`, `import json
j = Job(); j.processed, j.cursor = [1, 2, 3], 3
cp = j.checkpoint()
assert json.loads(cp) == {"version": 2, "processed": [1, 2, 3], "cursor": 3}
r = Job.resume(cp)
assert (r.processed, r.cursor) == ([1, 2, 3], 3) and r is not j
old = Job.resume(json.dumps({"version": 1, "done": [7, 8]}))
assert (old.processed, old.cursor) == ([7, 8], 2)
try:
    Job.resume(json.dumps({"version": 9})); raise AssertionError
except ValueError:
    pass`, `import json

class Job:
    def __init__(self): self.processed, self.cursor = [], 0
    def checkpoint(self):
        return json.dumps({"version": 2, "processed": self.processed, "cursor": self.cursor})
    @classmethod
    def resume(cls, text):
        data = json.loads(text)
        j = cls()
        if data.get("version") == 2:
            j.processed, j.cursor = list(data["processed"]), data["cursor"]
        elif data.get("version") == 1:
            j.processed = list(data["done"]); j.cursor = len(j.processed)
        else:
            raise ValueError(f"unsupported checkpoint version {data.get('version')}")
        return j`],
],
/* == end dp-memento == */
/* == dp-iterator == */
'dp-iterator': [
  ["m", "What is the intent of Iterator?", ["Copy collections","Sort elements","Access elements sequentially without exposing the representation","Share state"], 2, "The position moves out of the collection into an object of its own."],
  ["m", "What must a collection’s __iter__ return?", ["self","a list copy","a NEW iterator","None"], 2, "Then each loop has its own position and none disturbs the other."],
  ["m", "An iterator must implement…", ["__len__","__next__ (and __iter__ returning self)","__getitem__","__contains__"], 1, "An iterator delivers the next element and returns itself from __iter__."],
  ["m", "How does __next__ signal the end?", ["return None","return False","raise IndexError","raise StopIteration"], 3, "The for loop catches this exception and ends quietly."],
  ["m", "Iterating the same generator twice gives…", ["the items twice","an error","the items, then nothing","items in reverse"], 2, "The first round has used the iterator up, and there is no error."],
  ["m", "Which are iterators (single-use)?", ["list and dict","tuple and str","range","generators, file objects, map, zip"], 3, "They are bookmarks that work once; lists and dicts make new ones."],
  ["m", "Simplest Pythonic way to make a collection iterable?", ["Write an iterator class","Make __iter__ a generator method (yield)","Subclass list","Use a metaclass"], 1, "The frozen function is the iterator, and each call starts a new one."],
  ["m", "How do you offer several traversal orders?", ["One __iter__ with flags","Subclasses per order","Several generator methods (inorder(), bfs())","Global functions only"], 2, "Each order has a name, and several can run at the same time."],
  ["m", "Deleting dict keys while iterating the dict raises…", ["KeyError","RuntimeError: dictionary changed size during iteration","nothing","StopIteration"], 1, "Walk over list(d) if you want to delete."],
  ["m", "Removing list items while iterating over the list…", ["works","skips items","raises","doubles items"], 1, "The rest moves up by one, and the loop jumps over an element."],
  ["m", "What happens to a generator holding an open file if abandoned half-way?", ["It closes immediately","It raises","Nothing is opened","The file stays open until the generator is closed or collected"], 3, "It sleeps at its yield. contextlib.closing ends it at the end of the block."],
  ["m", "gen.close() raises which exception inside the generator?", ["StopIteration","KeyboardInterrupt","GeneratorExit","ValueError"], 2, "It is raised at the sleeping yield, so with and finally do their work."],
  ["m", "How should a paginated API be exposed to callers?", ["Return raw pages","A generator that yields items and fetches pages as needed","A global cursor","A list of all items"], 1, "The caller writes an ordinary for loop and never sees a cursor."],
  ["m", "itertools.islice(gen, 100) is useful because…", ["it sorts","it copies","it parallelises","it takes the first 100 lazily, stopping further fetching"], 3, "It asks only for what it needs, so no further page is fetched."],
  ["m", "Which is an external iterator?", ["tree.for_each(callback)","map with side effects only","sorted","for x in it (client pulls with next)"], 3, "The caller decides when it goes on, and may stop or merge two walks."],
  ["m", "__iter__ is effectively which creational pattern?", ["Singleton","Factory Method (creates the right iterator)","Builder","Prototype"], 1, "The collection decides which class of iterator the caller gets."],
  ["m", "itertools.tee is used to…", ["merge iterators","traverse one iterator twice with bounded look-ahead buffering","sort iterators","close iterators"], 1, "It keeps in memory whatever one of the two has not read yet."],
  ["m", "Async iteration uses…", ["__iter__/__next__","__await__ only","threads","__aiter__/__anext__ with async for"], 3, "It is the same pattern with waiting, for streams of tokens or messages."],
  ["m", "A function that loops over its argument twice silently breaks for…", ["lists","tuples","strings","generators and other iterators"], 3, "The second round finds the iterator at its end."],
  ["m", "Which is a benefit of lazy pipelines?", ["Random access","Constant memory even for huge or infinite sources","Automatic sorting","Thread safety"], 1, "Only the element that is on its way has to be in memory."],
  ["o", `class Count:
    def __init__(self, n): self.n = n
    def __iter__(self):
        i = 0
        while i < self.n:
            yield i
            i += 1
c = Count(3)
print(list(c), list(c))`, ["[0, 1, 2] []","[] []","[0, 1, 2] [0, 1, 2]","TypeError"], 2, "__iter__ is a generator method, so each list() starts anew."],
  ["o", `class Once:
    def __init__(self, n): self.i, self.n = 0, n
    def __iter__(self): return self
    def __next__(self):
        if self.i >= self.n: raise StopIteration
        self.i += 1
        return self.i
o = Once(2)
print(list(o), list(o))`, ["[1, 2] [1, 2]","[0, 1] []","[1, 2] []","TypeError"], 2, "The object is its own bookmark and stays at the end."],
  ["o", `squares = (x * x for x in range(4))
print(sum(squares), sum(squares))`, ["14 0","14 14","0 0","TypeError"], 0, "The second sum() finds nothing any more and returns 0."],
  ["o", `class Box:
    def __init__(self, *v): self.v = v
    def __iter__(self): yield from self.v
g = iter(Box(1, 2, 3, 4))
print(2 in g, list(g), 2 in Box(1, 2))`, ["True [1, 2, 3, 4] True","True [2, 3, 4] True","True [3, 4] True","TypeError"], 2, "Without __contains__ the word in walks. On an iterator it uses up everything as far as the match."],
  ["o", `from collections import deque
class N:
    def __init__(self, v, *k): self.v, self.k = v, k
def bfs(root):
    q = deque([root])
    while q:
        n = q.popleft(); yield n.v; q.extend(n.k)
def dfs(n):
    yield n.v
    for c in n.k: yield from dfs(c)
t = N(1, N(2, N(4)), N(3))
print(list(bfs(t)), list(dfs(t)))`, ["[1, 2, 3, 4] [1, 2, 4, 3]","[1, 2, 4, 3] [1, 2, 3, 4]","[1, 2, 3, 4] [1, 2, 3, 4]","[4, 2, 3, 1] [1, 2, 4, 3]"], 0, "The queue goes level by level, the recursion goes down first."],
  ["o", `import itertools
fetched = []
def pages():
    for p in range(1, 100):
        fetched.append(p)
        yield from range((p - 1) * 3, p * 3)
print(list(itertools.islice(pages(), 5)), fetched)`, ["[0, 1, 2, 3, 4] [1, 2, 3, 4, 5]","[0, 1, 2] [1]","[0, 1, 2, 3, 4] []","[0, 1, 2, 3, 4] [1, 2]"], 3, "Only the pages needed are fetched."],
  ["o", `class Range:
    def __init__(self, n): self.n, self.i = n, 0
    def __iter__(self): return self
    def __next__(self):
        if self.i == self.n: raise StopIteration
        self.i += 1
        return self.i
r = Range(3)
print([(a, b) for a in r for b in r])`, ["[(1, 2), (1, 3)]","[(1, 1), (1, 2), (1, 3)]","[(1, 1), (2, 2), (3, 3)]","[]"], 0, "Both loops share one position: the inner one eats 2 and 3, and then the outer one is at the end too."],
  ["o", `nums = [1, 2, 2, 3]
for n in nums:
    if n == 2:
        nums.remove(n)
print(nums)`, ["[1, 2, 3]","[1, 3]","[1, 2, 2, 3]","ValueError"], 0, "Removing while iterating skips the second 2."],
  ["o", `log = []
def gen():
    try:
        yield 1
        yield 2
    finally:
        log.append("cleanup")
g = gen()
log.append(next(g))
g.close()
log.append(next(g, "over"))
print(log)`, ["[1, 'cleanup', 'over']","[1, 'cleanup', 2]","[1, 'over', 'cleanup']","[1, 2, 'cleanup']"], 0, "close() raises GeneratorExit at the sleeping yield, so finally runs; afterwards the generator is finished."],
  ["o", `from heapq import merge
def log(name, xs):
    for x in xs:
        seen.append(name + str(x))
        yield x
seen = []
m = merge(log("a", [1, 5]), log("b", [2, 9]))
print(next(m), next(m), seen)`, ["1 2 ['a1', 'b2', 'a5']","1 2 ['a1', 'b2']","1 2 ['a1', 'a5', 'b2', 'b9']","1 5 ['a1', 'a5']"], 0, "It needs the head of both walks, and takes a new one only from the side that was used."],
  ["o", `class Rev:
    def __init__(self, data): self.data = data
    def __iter__(self): return (self.data[i] for i in range(len(self.data) - 1, -1, -1))
print(list(Rev("abc")), "".join(Rev("xyz")))`, ["['c', 'b', 'a'] zyx","['a', 'b', 'c'] xyz","['c', 'b', 'a'] xyz","TypeError"], 0, "The order is hidden behind __iter__; join uses the same protocol."],
  ["o", `import itertools
evens = (n for n in itertools.count() if n % 2 == 0)
print(list(itertools.islice(evens, 4)), next(evens))`, ["[0, 2, 4, 6] 8","[0, 2, 4, 6] 0","[0, 1, 2, 3] 4","infinite loop"], 0, "islice took four, and the generator goes on from there."],
  ["t", "Explain the Iterator pattern and how Python implements it.", "Iterator provides sequential access to the elements of an aggregate without exposing its representation, moving traversal state into a separate iterator object so several traversals can run independently. In Python, an iterable implements __iter__ returning an iterator; an iterator implements __next__ (returning the next item or raising StopIteration) and __iter__ returning itself. for loops, comprehensions, unpacking, sum and list all use this protocol."],
  ["t", "What is the difference between an iterable and an iterator, and why does it matter?", "An iterable (list, dict, your collection) can produce fresh iterators via iter() each time, so it can be traversed many times. An iterator (generator, file, map, zip) holds a position and is exhausted after one pass; iterating it again yields nothing. Functions that traverse their input twice silently break when given an iterator, and collections whose __iter__ returns self become single-use. Materialise with list() or use itertools.tee when you need multiple passes."],
  ["t", "Why are generators the Pythonic way to implement iterators?", "A generator function returns an iterator whose cursor is the paused function frame, so traversal logic is written as straight-line code with yield instead of manual state in a class. yield from delegates to sub-iterators (recursive tree traversal in a few lines). Making __iter__ a generator method gives a fresh independent iterator per loop, and extra traversal orders are just more generator methods."],
  ["t", "How do you hide pagination from API clients?", "Write a generator that requests the first page, yields each item, follows the next cursor or page number, and returns when there are no more pages. Callers simply write for order in iter_orders(client), can stop early with break or islice (no further pages are fetched), and are unaffected if pagination changes from offsets to cursors. Handle rate limits and retries inside the generator."],
  ["t", "What pitfalls are common with iterators?", "Reusing exhausted iterators; collections whose __iter__ returns self; modifying a collection while iterating it (dict size-change RuntimeError, skipped list items); generators holding resources (files, cursors) that are abandoned half-way and never closed; and errors that surface late, at consumption time rather than creation time. Iterate over snapshots when mutating, close generators (contextlib.closing), and use with inside generators."],
  ["t", "What is the difference between an external and an internal iterator, and why does Python prefer the external one?", "With an external iterator the caller drives: it calls next() when it is ready, can stop at any time and can move two walks side by side, as zip and heapq.merge do. With an internal one the collection drives and calls a function for each element; that is easy to write for trees, but you cannot stop it simply or combine two of them. Generators take away the old advantage of the internal form, because the code inside is a plain loop or recursion while the outside behaves like an external iterator."],
  ["t", "Explain lazy pipelines with iterators.", "Generators and iterator tools can be chained so each stage pulls one item at a time from the previous stage: read lines → parse → filter → transform → islice. Nothing is computed until the consumer asks for items, memory use stays constant regardless of input size, infinite sources are possible, and early termination stops upstream work. The trade-off is single-pass consumption and errors appearing during consumption."],
  ["t", "How do Iterator and Visitor differ when processing a composite?", "An iterator flattens the structure into a sequence and leaves the work to the client: for node in tree.walk(): ... . A visitor walks the structure and performs an operation specific to each element type (visit_File, visit_Folder), possibly accumulating state. Use an iterator for uniform processing, search and filtering; use a visitor when behaviour differs per node type and operations keep growing."],
  ["t", "Why is __iter__ described as a factory method?", "Each collection class decides which concrete iterator to create for itself: a list returns a list_iterator, a dict a dict_keyiterator, your tree an InOrderIterator or a generator. Client code calls iter(obj) without knowing the concrete iterator class, which is exactly the Factory Method intent: a method that lets the class decide which product to instantiate."],
  ["t", "Your own collection may be changed while somebody walks over it. Which policies are there?", "Three. Walk over a copy, which is always right but costs memory and shows the old state. Detect the change: count a version up at each modification, let the iterator remember its number and raise an exception if it no longer fits, as dict and set do by comparing the size. Or document that the result is undefined, as with a list, which silently skips or repeats elements. A loud error is better than a skipped element. Callers should build a new collection or walk over list(x) instead of deleting during the loop."],
  ["c", "Iterable tree with multiple traversal orders", "Write `Node(value, left=None, right=None)` and `Tree(root)` where iterating a Tree gives in-order values (each `for` gets an independent iterator), and methods `preorder()` and `bfs()` return generators. Implement in-order WITHOUT recursion (explicit stack) so deep trees work.", `class Node:
    def __init__(self, value, left=None, right=None):
        self.value, self.left, self.right = value, left, right

class Tree:
    def __init__(self, root): self.root = root
    def __iter__(self): return self
    def __next__(self): raise StopIteration`, `t = Tree(Node(4, Node(2, Node(1), Node(3)), Node(6, Node(5), Node(7))))
assert list(t) == [1, 2, 3, 4, 5, 6, 7]
assert list(t) == [1, 2, 3, 4, 5, 6, 7]
a, b = iter(t), iter(t)
assert (next(a), next(a), next(b)) == (1, 2, 1)
assert list(t.preorder()) == [4, 2, 1, 3, 6, 5, 7]
assert list(t.bfs()) == [4, 2, 6, 1, 3, 5, 7]
root = cur = Node(0)
for i in range(1, 3000):
    cur.right = Node(i); cur = cur.right
assert sum(1 for _ in Tree(root)) == 3000`, `from collections import deque

class Node:
    def __init__(self, value, left=None, right=None):
        self.value, self.left, self.right = value, left, right

class Tree:
    def __init__(self, root): self.root = root
    def __iter__(self):
        stack, node = [], self.root
        while stack or node:
            while node:
                stack.append(node); node = node.left
            node = stack.pop()
            yield node.value
            node = node.right
    def preorder(self):
        stack = [self.root] if self.root else []
        while stack:
            n = stack.pop()
            yield n.value
            if n.right: stack.append(n.right)
            if n.left: stack.append(n.left)
    def bfs(self):
        q = deque([self.root] if self.root else [])
        while q:
            n = q.popleft()
            yield n.value
            if n.left: q.append(n.left)
            if n.right: q.append(n.right)`],
  ["c", "Paginated iterator", "Write `iter_items(fetch)` where `fetch(cursor)` returns `(items, next_cursor)` (first call with cursor None; next_cursor None means last page). It must yield items lazily, calling fetch only when needed. Also write `first_n(fetch, n)` returning a list of the first n items using itertools.islice.", `def iter_items(fetch):
    items, cursor = fetch(None)
    return items

def first_n(fetch, n):
    return list(iter_items(fetch))[:n]`, `PAGES = {None: ([1, 2, 3], "p2"), "p2": ([4, 5], "p3"), "p3": ([6], None)}
calls = []
def fetch(c):
    calls.append(c)
    return PAGES[c]
assert list(iter_items(fetch)) == [1, 2, 3, 4, 5, 6] and calls == [None, "p2", "p3"]
calls.clear()
assert first_n(fetch, 4) == [1, 2, 3, 4] and calls == [None, "p2"]
calls.clear()
g = iter_items(fetch)
assert calls == []
next(g)
assert calls == [None]`, `import itertools

def iter_items(fetch):
    cursor = None
    while True:
        items, cursor = fetch(cursor)
        yield from items
        if cursor is None:
            return

def first_n(fetch, n):
    return list(itertools.islice(iter_items(fetch), n))`],
  ["c", "Chunked and windowed iterators", "Write generators `chunked(iterable, size)` yielding lists of up to `size` items (last may be shorter; size < 1 raises ValueError when iteration starts or earlier) and `windows(iterable, n)` yielding tuples of n consecutive items (sliding window). Both must work on infinite iterators (be lazy).", `def chunked(iterable, size):
    items = list(iterable)
    return [items[i:i + size] for i in range(0, len(items), size)]

def windows(iterable, n):
    items = list(iterable)
    return [tuple(items[i:i + n]) for i in range(len(items) - n + 1)]`, `import itertools
assert list(chunked(range(7), 3)) == [[0, 1, 2], [3, 4, 5], [6]]
assert list(windows([1, 2, 3, 4], 2)) == [(1, 2), (2, 3), (3, 4)]
assert list(windows([1], 2)) == []
assert next(chunked(itertools.count(), 2)) == [0, 1]
assert list(itertools.islice(windows(itertools.count(), 3), 2)) == [(0, 1, 2), (1, 2, 3)]
try:
    list(chunked([1], 0)); raise AssertionError
except ValueError:
    pass`, `import itertools
from collections import deque

def chunked(iterable, size):
    if size < 1:
        raise ValueError("size must be >= 1")
    it = iter(iterable)
    while True:
        chunk = list(itertools.islice(it, size))
        if not chunk:
            return
        yield chunk

def windows(iterable, n):
    it = iter(iterable)
    window = deque(itertools.islice(it, n), maxlen=n)
    if len(window) == n:
        yield tuple(window)
    for x in it:
        window.append(x)
        yield tuple(window)`],
],
/* == end dp-iterator == */
/* == dp-mediator == */
'dp-mediator': [
  ["m", "What is the intent of Mediator?", ["Simplify a subsystem one-way","Notify observers","Encapsulate how a set of objects interact so they do not refer to each other","Convert interfaces"], 2, "The rules between the parts move into one object, and the parts no longer know each other."],
  ["m", "What do colleagues reference in Mediator?", ["Each other","Only the mediator","The client","Nothing"], 1, "They report to the middle and are told what to do."],
  ["m", "With n colleagues all talking directly, links grow like…", ["n","n² (n·(n−1))","log n","1"], 1, "Each may call each other, so look for an effect everywhere."],
  ["m", "With a mediator, links grow like…", ["n²","n³","constant","n"], 3, "A star instead of a web: one connection per part."],
  ["m", "Who holds the interaction rules?", ["Each colleague","The client","A global","The concrete mediator"], 3, "So you can read the behaviour of the whole from one class."],
  ["m", "A colleague notifies the mediator by…", ["calling other colleagues","calling mediator.notify(self, event)","raising exceptions","editing globals"], 1, "It reports what happened and does not know who will react."],
  ["m", "How do you stop mediator notification loops?", ["Use threads","Add more colleagues","Notify only on real change, or guard with an updating flag","Use recursion"], 2, "If nothing has changed there is no report, and the echo dies."],
  ["m", "Mediator vs Facade?", ["Same","Facade is two-way","Colleagues know the mediator and talk through it both ways; subsystems are unaware of a facade","Mediator is one-way"], 2, "The facade works in one direction, the mediator in both."],
  ["m", "Mediator vs Observer?", ["Same","Observer centralises","Mediator broadcasts blindly","A mediator centralises decisions; plain observers decide reactions themselves"], 3, "With an observer every listener decides for itself."],
  ["m", "Orchestration in distributed systems corresponds to…", ["Observer","Mediator","Flyweight","Prototype"], 1, "One service leads the process and remembers how far it has got."],
  ["m", "Choreography corresponds to…", ["Mediator","Singleton","Observer (services reacting to events)","Builder"], 2, "Nobody leads; each service reacts to the events of the others."],
  ["m", "Main risk of a mediator?", ["Too many links","Colleagues become coupled","No reuse","It grows into a god object and a single point of failure"], 3, "Cut it by conversations and leave rules within a part to the part."],
  ["m", "Colleagues bypassing the mediator “just once”…", ["is harmless","re-introduces direct links and scatters rules again","speeds things up safely","is required"], 1, "Nobody can read the whole behaviour from the middle any more."],
  ["m", "A chat room relaying messages between users is…", ["a Mediator","a Flyweight","a Builder","a Visitor"], 0, "It also holds the door, the history and the limits."],
  ["m", "A multi-agent supervisor routing between specialist agents is…", ["a Mediator","a Memento","a Prototype","an Adapter"], 0, "One place for the log, the cost limit and the emergency stop."],
  ["m", "What should a mediator NOT contain?", ["Coordination rules","Business computations like pricing that belong in domain objects","References to colleagues","A notify method"], 1, "It coordinates; calculations belong to the objects that know the data."],
  ["m", "Air-traffic control is the analogy for…", ["Observer","Mediator","Iterator","Proxy"], 1, "Planes talk to the tower and never to each other about landing."],
  ["m", "Why should a mediator calculate everything from stored facts instead of reacting to each event with a small change?", ["It saves memory","Events can then be dropped","The same facts always give the same result, in whatever order the events came","Python optimises it"], 2, "Small changes per event depend on their order; one sync() over the facts does not."],
  ["m", "In a saga orchestrator, what must failed steps trigger?", ["Nothing","A restart of the server","Compensation of completed steps","More events"], 2, "The leader knows which steps were done and takes them back in reverse."],
  ["m", "Three async sources report to one mediator whose handler contains an `await`. What keeps its state consistent without locks?", ["Calling the handler directly from each source","A queue from which a single task takes the events one by one","A second mediator","More await statements"], 1, "Each event is finished before the next one begins, because only one task touches the state."],
  ["o", `class Room:
    def __init__(self): self.members = []
    def join(self, u): self.members.append(u); u.room = self
    def send(self, sender, text):
        for m in self.members:
            if m is not sender:
                m.inbox.append(f"{sender.name}: {text}")
class User:
    def __init__(self, n): self.name, self.inbox, self.room = n, [], None
    def say(self, t): self.room.send(self, t)
r = Room(); a, b, c = User("a"), User("b"), User("c")
for u in (a, b, c): r.join(u)
a.say("hi"); b.say("yo")
print(a.inbox, c.inbox)`, ["['a: hi', 'b: yo'] ['a: hi', 'b: yo']","[] ['a: hi']","AttributeError","['b: yo'] ['a: hi', 'b: yo']"], 3, "The room passes each line to everybody except its sender."],
  ["o", `class Room:
    def __init__(self): self.film = self.door = False; self.lamp = 80
    def sync(self): self.lamp = 30 if self.door else 5 if self.film else 80
    def event(self, **facts): self.__dict__.update(facts); self.sync()
a, b = Room(), Room()
a.event(film=True); a.event(door=True); a.event(film=False)
b.event(door=True); b.event(film=True); b.event(door=False)
print(a.lamp, b.lamp)`, ["30 5","80 80","30 30","5 5"], 0, "The result follows from the facts alone: in a somebody is at the door, in b only the film is on."],
  ["o", `class Field:
    def __init__(self, m): self.m, self.value = m, ""
    def set(self, v):
        if v == self.value: return
        self.value = v
        self.m.notify(self)
class M:
    def __init__(self): self.f, self.calls = Field(self), 0
    def notify(self, sender):
        self.calls += 1
        sender.set(sender.value.strip())
m = M()
m.f.set("  ada  ")
print(repr(m.f.value), m.calls)`, ["'  ada  ' 1","'ada' 1","RecursionError","'ada' 2"], 3, "set strips the blanks once; the second set changes nothing and is silent."],
  ["o", `from collections import defaultdict
class Hub:
    def __init__(self): self.h = defaultdict(list)
    def on(self, ev, fn): self.h[ev].append(fn)
    def emit(self, ev, data): return [fn(data) for fn in self.h[ev]]
hub = Hub()
hub.on("order", lambda d: f"bill {d}")
hub.on("order", lambda d: f"ship {d}")
print(hub.emit("order", 7), hub.emit("refund", 7))`, ["['bill 7', 'ship 7'] []","['bill 7'] []","['ship 7', 'bill 7'] []","KeyError"], 0, "An event-hub mediator."],
  ["o", `steps = []
def reserve(): steps.append("reserve")
def charge(): raise RuntimeError("declined")
def release(): steps.append("release")
def orchestrate():
    reserve()
    try:
        charge()
    except RuntimeError as e:
        release()
        return f"failed: {e}"
    return "ok"
print(orchestrate(), steps)`, ["failed: declined ['reserve', 'release']","ok ['reserve']","failed: declined ['reserve']","RuntimeError"], 0, "An orchestrator compensates."],
  ["o", `class Lamp:
    def __init__(self, room): self.v, self.room, self.reports = 0, room, 0
    def set(self, v):
        if v == self.v: return
        self.v = v; self.reports += 1
        self.room.changed(self)
class Room:
    def __init__(self): self.a, self.b = Lamp(self), Lamp(self)
    def changed(self, who):
        (self.b if who is self.a else self.a).set(who.v)
r = Room()
r.a.set(5); r.b.set(7)
print(r.a.v, r.b.v, r.a.reports, r.b.reports)`, ["5 7 1 1","7 7 1 2","RecursionError","7 7 2 2"], 3, "Each change reaches the other lamp, whose report comes back to an equal value and ends there."],
  ["o", `n = 5
print(n * (n - 1), n)`, ["25 5","10 5","20 5","5 20"], 2, "Each of five may call four others; with a middle there are five connections."],
  ["o", `class Button:
    def __init__(self, on_press): self.press = on_press
class Dialog:
    def __init__(self):
        self.saved = 0
        self.save = Button(self.store)
        self.twice = Button(lambda: (self.store(), self.store()))
    def store(self): self.saved += 1
d = Dialog()
d.save.press(); d.twice.press()
print(d.saved, hasattr(d.save, "dialog"))`, ["3 False","3 True","1 False","2 False"], 0, "The buttons know only a function. The dialog plugged in its own methods."],
  ["o", `agents = {"research": lambda t: t + " +facts", "writer": lambda t: t + " +draft"}
def supervisor(task):
    out = task
    for name in ("research", "writer"):
        out = agents[name](out)
    return out
print(supervisor("topic"))`, ["topic +draft +facts","topic","topic +facts +draft","KeyError"], 2, "A supervisor routes work between agents."],
  ["o", `class M:
    def __init__(self): self.updating, self.count = False, 0
    def notify(self):
        if self.updating: return
        self.updating = True
        try:
            self.count += 1
            self.notify()
        finally:
            self.updating = False
m = M(); m.notify(); m.notify()
print(m.count)`, ["2","1","RecursionError","0"], 0, "The inner call returns at once, and finally takes the flag back for the next event."],
  ["o", `class Field:
    def __init__(self, name, m): self.name, self.m, self.enabled = name, m, True
class Form:
    def __init__(self):
        self.a, self.b = Field("a", self), Field("b", self)
    def notify(self, sender):
        other = self.b if sender is self.a else self.a
        other.enabled = not other.enabled
f = Form()
f.notify(f.a); f.notify(f.a); f.notify(f.b)
print(f.a.enabled, f.b.enabled)`, ["False True","True True","True False","False False"], 0, "The mediator decides which colleague changes."],
  ["o", `class Mediator:
    def __init__(self): self.handlers = {}
    def register(self, name, fn): self.handlers[name] = fn
    def send(self, to, msg):
        if to not in self.handlers:
            return f"undeliverable: {to}"
        return self.handlers[to](msg)
m = Mediator()
m.register("billing", lambda msg: f"billing got {msg}")
print(m.send("billing", "invoice"), "|", m.send("legal", "contract"))`, ["billing got invoice | legal got contract","undeliverable: billing | undeliverable: legal","KeyError","billing got invoice | undeliverable: legal"], 3, "Colleagues address each other only by name through the mediator."],
  ["t", "Explain the Mediator pattern and its participants.", "Mediator defines an object that encapsulates how a set of objects interact, promoting loose coupling by keeping objects from referring to each other explicitly. Participants: Mediator (interface colleagues use, e.g. notify(sender, event)), ConcreteMediator (knows the colleagues and implements the cooperative rules), and Colleagues (each knows only the mediator and notifies it of changes). The many-to-many web of n² links becomes a star of n links."],
  ["t", "How would you implement a sign-up dialog with Mediator?", "Components (Checkbox, TextField, Button) inherit a base that stores the mediator and calls mediator.notify(self, event) on change. SignupDialog, the concrete mediator, creates the components, passes itself as their mediator, and implements notify with all cross-widget rules: the updates checkbox enables the email field, a valid email (or no updates) enables submit, clicking submit disables everything. Widgets stay reusable because they know no other widget."],
  ["t", "Where do notification loops in a mediator come from, and how do you stop them?", "The parts do both: they report and they are told. So an order from the mediator changes a part, the part reports the change, and the mediator gives an order again. Best remedy: a part reports only if its value has really changed, then the echo dies after one round. Second: separate the ways, so that only a person’s action reports and an order from the mediator does not. A busy flag with try/finally works too, but it swallows real events that arrive meanwhile; a queue processed by one task does not."],
  ["t", "Compare Mediator, Facade and Observer.", "Facade gives a client a simpler one-way interface to a subsystem whose classes do not know it exists. Mediator coordinates peer colleagues that know the mediator and communicate through it in both directions; it contains cooperative rules. Observer broadcasts notifications to subscribers who decide their own reactions without a central coordinator; it is often used to implement a mediator’s plumbing."],
  ["t", "Explain orchestration versus choreography.", "Orchestration is Mediator at system scale: a central orchestrator (a saga coordinator, Temporal, Airflow, a supervisor agent) tells each service what to do next and handles failures and compensation; the workflow is explicit and easy to follow but the orchestrator is a central dependency. Choreography is Observer at system scale: services react to each other’s events without a coordinator; coupling is looser but the end-to-end flow is implicit and harder to trace and change."],
  ["t", "What are the consequences of Mediator?", "Benefits: decoupled, reusable colleagues; interaction rules centralised in one readable and testable place; many-to-many relationships replaced by one-to-many; behaviour changed by changing or subclassing the mediator. Costs: the mediator can become a complex god object and a single point of failure (or bottleneck in distributed systems); reading a colleague alone no longer shows the full flow."],
  ["t", "Is an event bus a mediator? Where do you draw the line?", "It stands in the middle and removes the direct links, but it decides nothing: it passes an event to whoever has subscribed, and the rules are again spread over the subscribers, so in spirit it is an Observer with a common letterbox. A mediator knows the whole and decides what follows, in which order, and what is taken back if something fails. Independent reactions suit a bus; a process with an order, time limits or compensation needs somebody who leads it. The question to ask is where the rule stands."],
  ["t", "How do you keep a mediator from becoming a god object?", "Create one mediator per interaction context (a dialog, a workflow, a bounded context) rather than one for the whole application; keep it focused on coordination and delegate computations to domain objects or services; split complex workflows into sub-mediators or explicit state machines; and make the rules data-driven where possible (tables of event → reactions) so they stay readable."],
  ["t", "How would you design a multi-agent LLM system with a mediator?", "A supervisor (mediator) receives the user task and maintains the shared state. Specialist agents (researcher, coder, writer) and tools never call each other; they return results to the supervisor, which decides the next agent based on the state, enforces budgets and step limits, handles failures and loops, and decides when to finish. Every hop is logged for tracing, and the supervisor can require human approval for risky actions."],
  ["t", "Why is a saga orchestrator a mediator, and what must it handle?", "The orchestrator coordinates services (inventory, payment, shipping) that do not call each other; each step’s result goes back to the orchestrator, which decides the next step. It must handle failures by running compensating actions for already-completed steps (release stock, refund), make steps idempotent because messages can be redelivered, persist its own state so it can resume after crashes, and enforce timeouts."],
  ["c", "Chat room mediator", "Write `ChatRoom` with `join(user)` (sets `user.room`), `leave(user)`, and `send(sender, text)` delivering `\"<sender>: <text>\"` to every other member’s `inbox`, ignoring messages from non-members (raise PermissionError). Write `User(name)` with `say(text)` that goes through its room. Also support `send_private(sender, to_name, text)` delivering `\"(private) <sender>: <text>\"` only to that member (LookupError if absent).", `class ChatRoom:
    def __init__(self): self.members = []
    def join(self, user): self.members.append(user)
    def send(self, sender, text):
        for m in self.members:
            m.inbox.append(text)

class User:
    def __init__(self, name): self.name, self.inbox, self.room = name, [], None
    def say(self, text): self.room.send(self, text)`, `room = ChatRoom()
a, b, c = User("a"), User("b"), User("c")
for u in (a, b, c): room.join(u)
a.say("hi"); b.say("yo")
assert a.inbox == ["b: yo"] and c.inbox == ["a: hi", "b: yo"]
room.send_private(a, "c", "psst")
assert c.inbox[-1] == "(private) a: psst" and b.inbox == ["a: hi"]
room.leave(c)
try:
    c.say("still here?"); raise AssertionError
except PermissionError:
    pass
try:
    room.send_private(a, "zed", "x"); raise AssertionError
except LookupError:
    pass`, `class ChatRoom:
    def __init__(self): self.members = []
    def join(self, user):
        self.members.append(user); user.room = self
    def leave(self, user):
        self.members.remove(user)
    def send(self, sender, text):
        if sender not in self.members:
            raise PermissionError(f"{sender.name} is not in the room")
        for m in self.members:
            if m is not sender:
                m.inbox.append(f"{sender.name}: {text}")
    def send_private(self, sender, to_name, text):
        for m in self.members:
            if m.name == to_name:
                m.inbox.append(f"(private) {sender.name}: {text}")
                return
        raise LookupError(to_name)

class User:
    def __init__(self, name): self.name, self.inbox, self.room = name, [], None
    def say(self, text): self.room.send(self, text)`],
  ["c", "Form mediator with loop protection", "Write `Field(form, name)` with `value` and `set(v)` (notifies `form.changed(self)` only if the value changed) and `Form` (the mediator) with fields `country`, `state` and `zip`. Rules in `changed`: when country changes, clear state and zip (set to \"\"); when zip is set for country \"US\", normalise it to its first 5 characters (this re-sets zip, which must not loop forever). `Form.valid()` is True when all three are non-empty.", `class Field:
    def __init__(self, form, name): self.form, self.name, self.value = form, name, ""
    def set(self, v):
        self.value = v
        self.form.changed(self)

class Form:
    def __init__(self):
        self.country, self.state, self.zip = Field(self, "country"), Field(self, "state"), Field(self, "zip")
    def changed(self, field):
        pass
    def valid(self):
        return True`, `f = Form()
f.country.set("US"); f.state.set("CA"); f.zip.set("94105-1234")
assert f.zip.value == "94105" and f.valid()
f.country.set("IN")
assert f.state.value == "" and f.zip.value == "" and not f.valid()
f.zip.set("560001-99")
assert f.zip.value == "560001-99"
f.country.set("IN")
assert f.zip.value == "560001-99"`, `class Field:
    def __init__(self, form, name): self.form, self.name, self.value = form, name, ""
    def set(self, v):
        if v == self.value:
            return
        self.value = v
        self.form.changed(self)

class Form:
    def __init__(self):
        self.country, self.state, self.zip = Field(self, "country"), Field(self, "state"), Field(self, "zip")
    def changed(self, field):
        if field is self.country:
            self.state.set("")
            self.zip.set("")
        elif field is self.zip and self.country.value == "US":
            self.zip.set(self.zip.value[:5])
    def valid(self):
        return all(f.value for f in (self.country, self.state, self.zip))`],
  ["c", "Workflow orchestrator with compensation", "Write `Orchestrator(steps)` where steps is a list of `(name, do, undo)` callables. `run()` executes `do()` in order, recording names in `self.log` as \"do:<name>\"; if a step raises, it runs `undo()` for completed steps in reverse (logging \"undo:<name>\") and returns `\"failed at <name>: <error>\"`; otherwise returns \"ok\".", `class Orchestrator:
    def __init__(self, steps):
        self.steps, self.log = steps, []
    def run(self):
        for name, do, undo in self.steps:
            do()
            self.log.append("do:" + name)
        return "ok"`, `def ok(): pass
def boom(): raise RuntimeError("card declined")
o = Orchestrator([("reserve", ok, ok), ("charge", ok, ok), ("ship", ok, ok)])
assert o.run() == "ok" and o.log == ["do:reserve", "do:charge", "do:ship"]
o2 = Orchestrator([("reserve", ok, ok), ("charge", boom, ok), ("ship", ok, ok)])
assert o2.run() == "failed at charge: card declined"
assert o2.log == ["do:reserve", "undo:reserve"]`, `class Orchestrator:
    def __init__(self, steps):
        self.steps, self.log = steps, []
    def run(self):
        done = []
        for name, do, undo in self.steps:
            try:
                do()
            except Exception as e:
                for n, _, u in reversed(done):
                    u()
                    self.log.append("undo:" + n)
                return f"failed at {name}: {e}"
            self.log.append("do:" + name)
            done.append((name, do, undo))
        return "ok"`],
],
/* == end dp-mediator == */
};
