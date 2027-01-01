import { lesson } from '../mk.js';
// Module “Complete Design Patterns” "Complete Design Patterns", part D: behavioural patterns 7-11.
export default {
/* == dp-observer == */
'dp-observer': lesson({
  min: 40,
  learn: ["Tell many listeners without knowing them","Choose what an event carries","Survive listeners that leave, fail or are slow","Avoid leaks with weak references, and know their trap","Publish events only when they are really true","Tell Observer, pub/sub and Mediator apart"],
  met: ["Input", "Operation", "Result"],
  boxes: [["bake","The baker","bell","has something to tell"],["list","The list","list","who wants to know"],["ears","The listeners","user","each reacts alone"],["late","The queue","inbox","for slow reactions"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Is it ready yet?", h: "Who should call whom?", 
      p: ["On Saturday morning Amara’s bread comes out of the oven at some time between eight and nine. Her neighbours know that, and so they telephone: at 8:00, at 8:05, at 8:10. “Is it ready yet?” Twenty people call eight times each, and 159 of the 160 calls are for nothing. Amara hardly gets to bake. Asking again and again like this is called *polling*, and programs do it too: a loop, a `sleep(5)`, a look, and mostly nothing new.",
          "One Saturday she turns it round and hangs a list beside the door: “Write down your number, and I will call *you*.” Now there is exactly one call per person, at exactly the right moment, and until then silence. In the lesson on Memento Lea’s hero had the same wish: to say “I have changed”, without knowing who is interested. The pattern behind both is called **Observer**, and you have probably used it a hundred times under the names event, signal, hook or callback."],
      c: ["key","Do not ask again and again. Leave your number, and you will be called."], on: ["bake"], o: {"mem":{"l":"Is it ready yet?","c":["20 neighbours, 8 calls each","160 calls, 159 for nothing","a list: 20 calls, all at the right time"],"hl":[2]}},
      f: [["bake","mem","good","160 calls, 159 for nothing"]], note: "ready.connect(come_and_buy)   …   ready.send(\"rye\")", m: ["20 neighbours, 8 calls each","160 calls, 159 for nothing","a list: 20 calls, all at the right time"] },
    { tag: "PROBLEM", n: "The baker who knows them all", h: "What is wrong with simply calling?", 
      p: ["The first program is honest and simple. In `finish_baking()` stands: `self.sign.light_up()`, `self.shop.update_shelf(bread)`, `self.mail.send_to_regulars(bread)`. It works. Then the café wants to know as well, then the statistics, then the app. Each time somebody opens the class `Oven`, which ought to understand nothing but heat and time, and adds a line. In the end the oven imports the mail program.",
          "See what follows. You cannot test the oven without a mail server. If mailing fails, the bread is stuck in the oven, for the lines after it are not run. And two teams change the same file for reasons that have nothing to do with baking. The direction of knowledge is wrong: the café needs the bread, and so the café should know the oven, not the other way round. The oven only has to offer a place where one can enter oneself."],
      c: ["warn","If the source knows its listeners, then each new listener changes the source."], bad: ["bake"], o: {"mem":{"l":"The baker who knows them all","c":["café, statistics, app","three changes in class Oven","the oven imports the mail program"],"hl":[2]}},
      f: [["bake","mem","bad","three changes in class Oven"]], note: "self.sign.light_up(); self.shop.update(); self.mail.send()   # in the oven!", m: ["café, statistics, app","three changes in class Oven","the oven imports the mail program"] },
    { tag: "SOLUTION", n: "A list of functions", h: "How little is enough?", 
      p: ["In the book there is a `Subject` with `attach`, `detach` and `notify`, and an interface `Observer` with a method `update`. Each listener is a class that inherits from it. In Python a function is an object already, so the list may simply contain **functions**, and “notify” means: call them all. What is left is a small class `Signal` with `connect`, `disconnect` and `send`, about ten lines long.",
          "The oven *has* such a signal, `self.ready = Signal()`, and does not inherit from it. This is better than the base class of the book for a simple reason: an oven can have several signals, `ready`, `too_hot`, `door_open`, and everyone enters only where they want to. A method with its object fits into the list just as well, `oven.ready.connect(cafe.on_bread)`. And let `connect` return a function that removes the entry again; then nobody has to remember what exactly they entered."],
      c: ["key","A list of functions, and one line that calls them all: that is the pattern."], on: ["list"], o: {"mem":{"l":"A list of functions","c":["oven.ready.connect(cafe.on_bread)","the oven knows only “something callable”","a test enters list.append"],"hl":[2]}},
      f: [["list","mem","good","the oven knows only “something callable”"]], note: "for listener in list(self._listeners): listener(event)", m: ["oven.ready.connect(cafe.on_bread)","the oven knows only “something callable”","a test enters list.append"], hub: [["java","dp-observer"]] },
    { tag: "CONCEPT", n: "What does the call say?", h: "“Something happened” or “six loaves of rye”?", 
      p: ["There are two ways. **Pull**: the call says only “look!”, hands over the oven, and each listener fetches what it needs: `def on_ready(oven): oven.last_bread`. So the listeners must know the oven’s insides again. And there is a nastier trap: if somebody looks a moment later, the oven is already baking the next bread, and they read a value that does not belong to this message. **Push**: the call brings everything along.",
          "So mostly use push, with a small frozen object: `BreadReady(kind=\"rye\", loaves=6, at=…)`. It describes a **fact** in the past tense, and it stays true whenever it is read. Frozen matters, because all listeners get the same object; if the first one could change it, the second would read something wrong. New fields may be added without breaking anybody. And do not put too much in: what only *one* listener needs, the listener should look up itself."],
      c: ["key","Send a small frozen fact with all it takes to understand it."], on: ["bake"], o: {"mem":{"l":"What does the call say?","c":["“look!” + late reading","the oven already has the wheat bread in it","BreadReady(\"rye\", 6) stays true"],"hl":[2]}},
      f: [["bake","mem","good","the oven already has the wheat bread in it"]], note: "@dataclass(frozen=True) class BreadReady: kind: str; loaves: int", m: ["“look!” + late reading","the oven already has the wheat bread in it","BreadReady(\"rye\", 6) stays true"],
      table: [["Form","Good","Danger"],["pull: on_ready(oven)","always the newest state","read too late, knows the insides"],["push: BreadReady(\"rye\", 6)","stays true, easy to test","too many fields"]] },
    { tag: "PROBLEM", n: "Crossed out while calling", h: "What if somebody leaves during the round?", 
      p: ["Old Mr. Lind wants to come only once. So his function removes itself from the list as soon as it is called. And then a strange thing happens: the *next* person on the list gets no call. The reason is in the lesson on Iterator: the loop remembers a position. If entry 0 disappears while the loop is at 0, all the others move forward by one, and the loop goes on at 1, where now the third person stands. No error appears, somebody is just left without bread.",
          "The remedy is four letters long: go through a **copy**, `for f in list(self._listeners)`. What is changed during the round counts only from the next round on. One consequence you should know: somebody who was removed by another listener in this same round may still get a call. Mostly that is harmless. With several threads put a lock around entering and copying, but **never** around the calls themselves: a listener that enters somebody would wait for itself forever."],
      c: ["warn","Without a copy, whoever leaves during the round makes the next one miss the call."], bad: ["list"], o: {"mem":{"l":"Crossed out while calling","c":["[lind, mia, tom], lind removes himself","the loop goes on at index 1","mia is skipped"],"hl":[2]}},
      f: [["list","mem","bad","the loop goes on at index 1"]], note: "for f in list(self._listeners): f(event)", m: ["[lind, mia, tom], lind removes himself","the loop goes on at index 1","mia is skipped"] },
    { tag: "PROBLEM", n: "One of them falls", h: "May one listener stop the others?", 
      p: ["Third on the list is the statistics program, and its disk is full. It raises an exception. Without any precaution that one climbs up through `send()`, and the numbers four to twenty hear nothing. Worse still, it arrives in the **oven**, which stops in the middle of its work, because a statistic could not be written. The source suffers from the faults of somebody it does not even know.",
          "So catch errors **for each listener on its own**, log them with the name of the listener, and go on. But do not swallow them: an empty `except: pass` means that the statistics have been dead for three weeks and nobody knows. Three ways are usual. Log and go on. Collect the errors and return them, as Django does with `send_robust()`. Or raise them all together at the end in an `ExceptionGroup`. Which one is right, decide by this question: is the work of the source still valid if this listener fails?"],
      c: ["key","One `try` per listener: log it, go on, and never stay silent."], bad: ["ears"], o: {"mem":{"l":"One of them falls","c":["20 listeners, number 3 raises","without try: 17 hear nothing and the oven stops","with try: 19 called, 1 error logged"],"hl":[2]}},
      f: [["ears","mem","bad","without try: 17 hear nothing and the oven stops"]], note: "try: f(event)\\nexcept Exception: log.exception(\"%r failed\", f)", m: ["20 listeners, number 3 raises","without try: 17 hear nothing and the oven stops","with try: 19 called, 1 error logged"] },
    { tag: "PROBLEM", n: "Called after moving away", h: "Why does the memory grow?", 
      p: ["Mia moves to another town, but her number is still on the list. In a program it looks like this: you open a window, it enters itself with the oven, you close the window. But the oven’s list refers to the method, the method to the window, the window to its pictures. So nothing of it can be freed, and each closed window goes on reacting in the background. This is the famous **lapsed listener** problem, one of the most frequent leaks in programs that run for a long time.",
          "First remedy: whoever enters also leaves, in `close()`, or even better with `with oven.ready.connected(f):`. Second: the list holds only **weak references**, which do not keep an object alive. But here lies a trap. `weakref.ref(window.on_ready)` is dead *at once*, since each `window.on_ready` makes a new small method object that nobody else holds. For this there is `weakref.WeakMethod`. And a `lambda` in a weak list disappears straight away too."],
      c: ["warn","The list keeps its listeners alive. Leave it, or use `WeakMethod`, but never a weak lambda."], bad: ["list"], o: {"mem":{"l":"Called after moving away","c":["window closed","oven → list → method → window → pictures","50 closed windows still react"],"hl":[2]}},
      f: [["list","mem","bad","oven → list → method → window → pictures"]], note: "weakref.ref(w.on_ready)() is None     weakref.WeakMethod(w.on_ready)() works", m: ["window closed","oven → list → method → window → pictures","50 closed windows still react"] },
    { tag: "THEORY", n: "The echo and the order", h: "What if a reaction causes the next event?", 
      p: ["The shop hears “bread ready”, lowers the price, this sends “price changed”, and the oven listens to that and bakes more. So events cause events, and sometimes they come back: a *cascade*. Within `send()` a second `send()` then runs, and some listeners hear the second message **before** the first. Simple remedy: send only if something has *really* changed. Stronger: put new events into a queue, and work them off one after another when the present round is over.",
          "And the order? Listeners are called in the order of entering, but nobody should rely on it. It changes with the next import, and no one sees in the code that it mattered. If the shelf must be filled before the customers are told, then these are not two listeners, but one process with two steps, and you write it as such: one listener that does both, or two events, `BreadReady` and then `ShelfFilled`."],
      c: ["key","Listeners are independent. If the order matters, it is one process, not two listeners."], on: ["ears"], o: {"mem":{"l":"The echo and the order","c":["ready → price → ready → …","the second message overtakes the first","a queue: one round after another"],"hl":[2]}},
      f: [["ears","mem","good","the second message overtakes the first"]], note: "self.queue.append(event); if not self.running: self.drain()", m: ["ready → price → ready → …","the second message overtakes the first","a queue: one round after another"] },
    { tag: "SOLUTION", n: "The slow neighbour", h: "Who waits when somebody talks for long?", 
      p: ["Mrs. Roth likes to talk for twenty minutes. Amara stands with the telephone in her hand, the others wait, and the next bread burns. For `send()` is an ordinary loop: it is finished when the **last** listener is finished. A mail that takes two seconds makes the oven two seconds slower, and it does so for everyone. Observer decouples *knowledge*, not *time*. This is often confused.",
          "So whatever is slow only takes a note and works later. The listener puts the event into a `queue.Queue`, or hands it to a thread pool with `executor.submit`, and returns at once. With asyncio it starts a task, but keep a reference to it, or it may vanish before it is finished. If the message must also survive a crash, then you need a real message queue outside the program. And decide what happens if the notes come faster than they are worked off: a limit belongs on each queue."],
      c: ["key","Calling is waiting. Slow listeners only put the event into a queue."], on: ["late"], o: {"mem":{"l":"The slow neighbour","c":["mail takes 2 s inside send()","the oven stands still for 2 s","put(event): back at once"],"hl":[2]}},
      f: [["late","mem","good","the oven stands still for 2 s"]], note: "oven.ready.connect(jobs.put)   # the worker does the rest", m: ["mail takes 2 s inside send()","the oven stands still for 2 s","put(event): back at once"], hub: [["kafka","event-driven"]] },
    { tag: "SOLUTION", n: "The notice board", h: "Must you know the oven at all?", 
      p: ["In a large program it is a nuisance that the café must first get hold of the oven object. So a **bus** is hung in the middle, a notice board for the whole house: the oven says `bus.publish(BreadReady(\"rye\", 6))`, the café says `@bus.on(BreadReady)`. Neither knows the other, both know only the *kind of event*. Underneath is a dictionary from type to list. Use the class as a key and not a text like `\"bread.ready\"`: a slip in writing is then a `NameError` and not a silence.",
          "The price is that you can no longer see what happens. The line `publish` shows nobody who reacts, and a debugger jumps into a loop. So three customs: all events in one file, all registrations in one place at the start instead of scattered in imports, and a log line per event with its listeners. If a decorator registers the function, its module must really have been *imported*; a listener in a forgotten file simply never hears anything."],
      c: ["key","A dictionary from event type to listeners. Both sides know only the event."], on: ["list"], o: {"mem":{"l":"The notice board","c":["bus.publish(BreadReady(\"rye\", 6))","listeners[BreadReady] → café, shelf","nobody holds the oven"],"hl":[2]}},
      f: [["list","mem","good","listeners[BreadReady] → café, shelf"]], note: "@bus.on(BreadReady)\\ndef cafe(event): …", m: ["bus.publish(BreadReady(\"rye\", 6))","listeners[BreadReady] → café, shelf","nobody holds the oven"], hub: [["java","events"]] },
    { tag: "CASE", n: "Told too soon", h: "When is a fact a fact?", 
      p: ["The web shop saves an order and sends `OrderPlaced` straight away. The mail goes out: “Thank you!” A moment later the database refuses the transaction, and everything is rolled back. The customer holds a confirmation for an order that does not exist. Or the reverse: a worker gets the event so quickly that it looks for the order *before* the transaction has been finished, and finds nothing. That is a favourite error, since it happens only under load.",
          "So collect events during the transaction and publish them **after** the commit; on a rollback throw them away. Django has `transaction.on_commit(f)` for it, SQLAlchemy the event `after_commit`. One gap remains: if the program crashes between the commit and the sending, the message is lost. If that must not be, write the event into a table *in the same transaction*, and let another process send it from there. This is the **outbox**, and then one has to reckon with double messages."],
      c: ["key","First commit, then tell. If it must never get lost: outbox."], on: ["bake"], o: {"mem":{"l":"Told too soon","c":["save, send, rollback","the customer has a mail, but no order","collect, commit, send"],"hl":[2]}},
      f: [["bake","mem","good","the customer has a mail, but no order"]], note: "transaction.on_commit(lambda: bus.publish(OrderPlaced(order.id)))", m: ["save, send, rollback","the customer has a mail, but no order","collect, commit, send"], hub: [["kafka","outbox"]] },
    { tag: "CODE", n: "A field that reports itself", h: "Can an attribute be a source?", 
      p: ["`oven.temperature = 230`, and the display changes by itself. A `property` with a setter can do that: it compares old and new, stores, and calls the listeners. If you want this for five fields, write a **descriptor** instead: a class with `__get__`, `__set__` and `__set_name__`, which you then use as `temperature = Observable()`. The descriptor belongs to the class, so each object must have its own list of listeners, or all ovens would report to all displays.",
          "The comparison `if old == new: return` is not a small matter: it stops echoes, and it saves work. And note what you will *not* notice: `oven.breads.append(\"rye\")` is no assignment. The list changes inside, and the setter never runs. So either use immutable values and assign new ones, or a list class that reports for itself. Frameworks for user interfaces, from Qt to React, are built around exactly this question: how do I learn that something has changed?"],
      c: ["key","The setter compares, stores and reports. A change *inside* a list goes unnoticed."], on: ["bake"], o: {"mem":{"l":"A field that reports itself","c":["oven.temperature = 230","200 → 230, listeners called","oven.breads.append(…): silence"],"hl":[2]}},
      f: [["bake","mem","good","200 → 230, listeners called"]], note: "temperature = Observable()", m: ["oven.temperature = 230","200 → 230, listeners called","oven.breads.append(…): silence"] },
    { tag: "CASE", n: "Everywhere in Python", h: "Where are you a listener already?", 
      p: ["`logging` is a pure Observer: a logger has a list of **handlers**, and each record goes to all of them, to the file, the screen, the alarm. `future.add_done_callback(f)` calls you when a result is there. If such a callback raises an error, `concurrent.futures` logs it and goes on, just as we recommended. `atexit.register` waits for the end of the program, `signal.signal` for Ctrl+C, and `sys.addaudithook` hears of opened files and connections.",
          "In Django the *signals* `post_save` and `request_finished` are famous. They hold their listeners **weakly**, which is why a local function there sometimes vanishes: `weak=False` helps. `send()` lets errors through, `send_robust()` collects them. In Qt there are signals and slots, in the browser `addEventListener`, and LangChain offers callbacks for each step of a model. If you read such an interface, ask three things: who holds me, who catches my errors, and who waits for me?"],
      c: ["key","Ask each framework: who holds me, who catches my errors, who waits for me?"], on: ["ears"], o: {"mem":{"l":"Everywhere in Python","c":["log.info(\"paid\")","logger → file, screen, alarm","three handlers, one call"],"hl":[2]}},
      f: [["ears","mem","good","logger → file, screen, alarm"]], note: "future.add_done_callback(print)", m: ["log.info(\"paid\")","logger → file, screen, alarm","three handlers, one call"] },
    { tag: "INTERVIEW", n: "Three that send", h: "Observer, pub/sub or Mediator?", 
      p: ["**Observer**: the source itself keeps the list and calls directly, in the same program, at once. **Publish/subscribe**: a third party stands between them, a broker such as Redis or Kafka; neither side knows the other, they may run on different computers and at different times, and messages can arrive twice or late. **Mediator**: there is somebody in the middle too, but this one *decides* what happens. With Observer each listener decides for itself.",
          "People like to ask about the difference between an **event** and a **command** as well. An event reports a fact, `BreadReady`; it has any number of receivers, perhaps none, and nobody can refuse it. A command wants something, `BakeBread`; it has exactly one receiver, and it can fail. When should you do without? If there is just one listener, and always the same: call it. If you need an answer: call it. If the order matters: write the process down. A plain call can be found with “go to definition”, an event cannot."],
      c: ["key","One fixed receiver, or an answer needed? Then a plain call is better than an event."], on: ["list"], o: {"mem":{"l":"Three that send","c":["BreadReady: a fact, 0 to n receivers","BakeBread: a wish, exactly 1","an answer needed: plain call"],"hl":[2]}},
      f: [["list","mem","good","BakeBread: a wish, exactly 1"]], note: "self.shop.update(bread)   # perfectly fine for one listener", m: ["BreadReady: a fact, 0 to n receivers","BakeBread: a wish, exactly 1","an answer needed: plain call"],
      table: [["Pattern","Who decides?","Where?"],["Observer","each listener","same program, at once"],["Pub/sub","each subscriber","via a broker, later, perhaps twice"],["Mediator","the middle","same program"]], hub: [["sys","lld-pubsub"]] },
    { tag: "RECAP", n: "One ring each", h: "What do you take along?", 
      p: ["The source keeps a list of functions and calls them all with a small frozen fact. It goes through a copy, catches errors for each listener, and knows none of them. Whoever enters also leaves again, or is held weakly. Whoever is slow only puts the event into a queue. What is true only after the commit is told only after the commit. And if there is one listener, always the same one, then it is a call and not an event.",
          "At nine the bread is ready, and everybody gets one ring. At half past nine all of it is sold. Now somebody comes in and says: “One loaf, please.” At eight Amara would have said: “Not yet”. At nine: “Here you are”. Now she says: “Tomorrow again”. The same question, three answers, depending on what *state* the bakery is in. Anyone who writes that with `if` ends up with the same `if` in every method. How to do it better is shown by the next pattern: State."],
      c: ["key","A list of functions and a fact: the source knows nobody, and everybody hears it."], on: ["bake"], o: {"mem":{"l":"One ring each","c":["8:00 “not yet”","9:00 “here you are”","9:30 “tomorrow again”: one question, three states"],"hl":[2]}},
      f: [["bake","mem","good","9:00 “here you are”"]], note: "connect · send(fact) · copy · try each · leave again", m: ["8:00 “not yet”","9:00 “here you are”","9:30 “tomorrow again”: one question, three states"],
      table: [["Trap","Remedy"],["the next one is skipped","go through a copy"],["one error stops all","try per listener, log"],["memory grows","disconnect, WeakMethod"],["told too soon","after the commit, outbox"]] },
  ],
  code: { title: 'PYTHON', name: "bakery.py", src: `from contextlib import contextmanager
from dataclasses import dataclass

@dataclass(frozen=True)
class BreadReady: kind: str; loaves: int       # a small fact, and nobody can change it

class Signal:
    def __init__(self): self._listeners = []
    def connect(self, f):
        self._listeners.append(f)
        return lambda: self.disconnect(f)      # the way out again
    def disconnect(self, f):
        if f in self._listeners: self._listeners.remove(f)
    @contextmanager
    def connected(self, f):
        leave = self.connect(f)
        try: yield
        finally: leave()
    def send(self, event):
        errors = []
        for f in list(self._listeners):        # a copy: somebody may leave during the round
            try: f(event)
            except Exception as e: errors.append((getattr(f, "__name__", repr(f)), e))
        return errors                          # the source goes on, but nothing is swallowed

class Oven:                                    # knows heat and time, and not one listener
    def __init__(self): self.ready = Signal()
    def bake(self, kind, loaves): return self.ready.send(BreadReady(kind, loaves))

class Cafe:
    def __init__(self): self.stock = 0
    def on_bread(self, e): self.stock += e.loaves

oven, cafe, heard = Oven(), Cafe(), []
def lind(e): heard.append("lind"); leave_lind()          # wants to come only once
def statistics(e): raise OSError("disk full")
leave_lind = oven.ready.connect(lind)
oven.ready.connect(statistics)
oven.ready.connect(cafe.on_bread)
oven.ready.connect(lambda e: heard.append(e.kind))
for kind in ("rye", "wheat"):
    print("errors:", oven.bake(kind, 6))
print("heard :", heard, "| café has", cafe.stock)

with oven.ready.connected(print):
    oven.bake("oat", 2)
oven.bake("corn", 1)                           # print has left again

# the same round without a copy: the one after Lind is skipped
got, people = [], []
def once(e): got.append("lind"); people.remove(once)
people += [once, lambda e: got.append("mia"), lambda e: got.append("tom")]
for f in people: f("rye")
print("without a copy:", got)`, out: `errors: [('statistics', OSError('disk full'))]
errors: [('statistics', OSError('disk full'))]
heard : ['lind', 'rye', 'wheat'] | café has 12
BreadReady(kind='oat', loaves=2)
without a copy: ['lind', 'tom']
` },
  codes: [{ title: 'PYTHON', name: "weak_and_echo.py", src: `import weakref
from collections import deque

class Window:
    def __init__(self, name): self.name = name
    def on_ready(self, e): print("  ", self.name, "shows", e)

strong = []
w = Window("window 1"); gone = weakref.ref(w)
strong.append(w.on_ready)
del w
print("closed, but still in memory:", gone() is not None)
strong[0]("rye")                               # and it still reacts

class WeakSignal:
    def __init__(self): self._refs = []
    def connect(self, f):
        self._refs.append(weakref.WeakMethod(f) if hasattr(f, "__self__") else weakref.ref(f))
    def send(self, e):
        alive = [(r, f) for r in self._refs if (f := r()) is not None]
        self._refs = [r for r, _ in alive]     # forget those who are gone
        for _, f in alive: f(e)
        return len(alive)
s, w2 = WeakSignal(), Window("window 2")
s.connect(w2.on_ready)
s.connect(lambda e: print("never heard"))      # nobody else holds this lambda
print("listeners:", s.send("rye"))
del w2
print("after closing:", s.send("wheat"))
w3 = Window("w3")
print("plain ref to a method is dead at once:", weakref.ref(w3.on_ready)() is None)

class Bus:                                     # events caused by events wait for their turn
    def __init__(self, queued): self.queued, self.f, self.todo, self.running = queued, [], deque(), False
    def send(self, e):
        if not self.queued: return [f(e) for f in list(self.f)]
        self.todo.append(e)
        if self.running: return
        self.running = True
        try:
            while self.todo:
                event = self.todo.popleft()
                for f in list(self.f): f(event)
        finally: self.running = False
for queued in (False, True):
    bus, log = Bus(queued), []
    bus.f = [lambda e: bus.send("price down") if e == "ready" else None, log.append]
    bus.send("ready")
    print("queued:" if queued else "nested:", log)`, out: `closed, but still in memory: True
   window 1 shows rye
   window 2 shows rye
listeners: 1
after closing: 0
plain ref to a method is dead at once: True
nested: ['price down', 'ready']
queued: ['ready', 'price down']
` }, { title: 'PYTHON', name: "shop_events.py", src: `from collections import defaultdict
from contextlib import contextmanager
from dataclasses import dataclass

@dataclass(frozen=True)
class OrderPlaced: order: int
@dataclass(frozen=True)
class OrderPaid: order: int

class Bus:
    def __init__(self): self._on, self._waiting = defaultdict(list), None
    def on(self, kind):
        def register(f): self._on[kind].append(f); return f
        return register
    def publish(self, event):
        if self._waiting is not None: self._waiting.append(event); return
        for f in list(self._on[type(event)]): f(event)
    @contextmanager
    def transaction(self):                     # one thread, no nesting: enough to show the idea
        self._waiting = []
        try: yield
        except BaseException: self._waiting = None; raise          # rolled back: nobody hears it
        events, self._waiting = self._waiting, None
        for e in events: self.publish(e)

bus = Bus()
@bus.on(OrderPlaced)
def mail(e): print("  mail: thank you for order", e.order)
@bus.on(OrderPlaced)
def kitchen(e): print("  kitchen: bake for order", e.order)

with bus.transaction():
    bus.publish(OrderPlaced(1)); print("saved, not yet committed")
try:
    with bus.transaction():
        bus.publish(OrderPlaced(2)); raise RuntimeError("card refused")
except RuntimeError as e: print("rolled back:", e)
bus.publish(OrderPaid(1))                      # nobody listens: no error at all

class Observable:                              # a field that reports its changes
    def __set_name__(self, owner, name): self.name = name
    def __get__(self, obj, owner=None): return self if obj is None else obj.__dict__.get(self.name)
    def __set__(self, obj, new):
        old = obj.__dict__.get(self.name)
        if old == new: return                  # no change, no message, no echo
        obj.__dict__[self.name] = new
        for f in list(obj.__dict__.get("watchers", ())): f(self.name, old, new)
class Oven:
    temperature = Observable()
    breads = Observable()
    def __init__(self): self.watchers, self.temperature, self.breads = [], 200, []
a, b = Oven(), Oven()
a.watchers.append(lambda name, old, new: print(f"{name}: {old} -> {new}"))
a.temperature = 230; a.temperature = 230; b.temperature = 90
a.breads.append("rye")                         # inside the list: silence
a.breads = a.breads + ["oat"]`, out: `saved, not yet committed
  mail: thank you for order 1
  kitchen: bake for order 1
rolled back: card refused
temperature: 200 -> 230
breads: ['rye'] -> ['rye', 'oat']
` }],
  quiz: [["A listener removes itself from the list during `send()`. What happens without a copy?",["A RuntimeError","The next listener is skipped","Nothing at all"],1,"The list moves up, the loop’s position does not."],["A listener needs two seconds to send a mail. What does `send()` do?",["It waits two seconds","It goes on at once","It skips the listener"],0,"Observer separates knowledge, not time. Put slow work into a queue."],["When should `OrderPlaced` be published?",["Before saving","During the transaction","After the commit"],2,"Before the commit it may still be rolled back, and then it was never true."]],
  cheat: ["Source: a list of functions. `connect(f)`, `send(event)`; `connect` returns the way out.","Event: small, frozen, past tense, with all it takes to understand it.","Round: over a copy, `try` per listener, log every error.","Leak: the list keeps listeners alive. Disconnect, or `WeakMethod`; never a weak lambda.","Slow: `connect(queue.put)`. Events from events: a queue, and only real changes.","Bus: `dict[type, list]`, all registrations in one place.","Publish after the commit; must not get lost: outbox.","One fixed listener or an answer needed: a plain call."],
}),
/* == end dp-observer == */
/* == dp-state == */
'dp-state': lesson({
  min: 40,
  learn: ["Recognise a hidden state behind flags and ifs","Draw a state machine and read its gaps","Build it with classes, with a table and with match","Put guards and side effects in the right place","Make transitions safe with two servers","Know when a state machine is too much"],
  met: ["Input", "Operation", "Result"],
  boxes: [["order","The order","inbox","one thing, one life"],["state","The state","flag","which rules hold now"],["table","The table","list","what leads where"],["base","The database","db","who was first?"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "One loaf, please", h: "Why does the same question get three answers?", 
      p: ["Amara now sells her bread over the internet as well, and each order lives a small life: it is *pending*, then *paid*, *baked*, *sent*, and at some point *delivered*. What one may do with it depends on where it stands. Cancel it? Before the baking: gladly, here is your money. After the baking: sorry. Pay for it? Once, yes. Twice, please not. The buttons are always the same ones, but the answers change with the **state**.",
          "Such a thing is called a *state machine*: a few states, a few events, and a rule saying which event leads where. Lifts, traffic lights, network connections and video players are like that too. The pattern **State** is about one question: where do these rules stand in the program? At the beginning they are usually scattered over twenty `if`s. At the end you should be able to put your finger on a place and say: “*this* is what a paid order can do”."],
      c: ["key","The same event, another state, another answer. Gather the rules by state."], on: ["order"], o: {"mem":{"l":"One loaf, please","c":["cancel() while paid","money back","cancel() while sent: “too late”"],"hl":[2]}},
      f: [["order","mem","good","money back"]], note: "pending → paid → baked → sent → delivered", m: ["cancel() while paid","money back","cancel() while sent: “too late”"] },
    { tag: "PROBLEM", n: "Four flags", h: "How many orders are there really?", 
      p: ["The first version grew by itself: `is_paid`, then `is_baked`, `is_sent`, `is_cancelled`. Four truth values make **16 combinations**, but only six of them make sense. What does it mean if an order is sent, but not paid? Or cancelled and baked? Nobody planned that, yet the program can store it, and one day it does. In each method there is now a riddle such as `if self.is_paid and not self.is_sent and not self.is_cancelled`, and each one is a little different.",
          "Then comes “refunded”. You have to go through *every* method and think about whether the new flag matters there. One is always forgotten, and so somebody gets their money twice. First remedy, quite without a pattern: **one** field instead of four flags, `status`, with an `Enum` behind it. Then an order is in exactly one state, and the impossible can no longer even be written down. This single step removes more errors than all that follows."],
      c: ["warn","Flags allow impossible combinations. One field `status` with an Enum does not."], bad: ["order"], o: {"mem":{"l":"Four flags","c":["4 flags: 16 combinations","6 make sense","10 are errors waiting to happen"],"hl":[2]}},
      f: [["order","mem","bad","6 make sense"]], note: "class Status(Enum): PENDING = \"pending\"; PAID = \"paid\"; …", m: ["4 flags: 16 combinations","6 make sense","10 are errors waiting to happen"] },
    { tag: "THEORY", n: "Paper first", h: "What do you find when you draw it?", 
      p: ["Before you write code, draw: a circle for each state, an arrow for each event. Then do something that hardly anybody does: make a **table** with states down and events across, and look at every *empty* field. Six states times five events make 30 fields, and in our case only six of them have an arrow. The other 24 are questions to your customer. What if the payment arrives *after* the cancellation? What if “delivered” is reported twice?",
          "Exactly these fields are the errors of next month, and now they cost you a conversation instead of a night. Each empty field gets one of three answers: **forbidden** (raise an error), **ignore** (it may come twice) or **forgotten** (draw an arrow). Look for dead ends as well: states with no way out should be *final* on purpose, like “delivered”. And look for states that nobody can reach. All this can also be tested automatically, as soon as the table stands in the program."],
      c: ["key","States down, events across: the empty fields are the questions nobody has asked."], on: ["state"], o: {"mem":{"l":"Paper first","c":["paid × cancelled order","an empty field","forbidden, ignore or forgotten?"],"hl":[2]}},
      f: [["state","mem","good","an empty field"]], note: "6 states × 5 events = 30 fields, 6 arrows", m: ["paid × cancelled order","an empty field","forbidden, ignore or forgotten?"], hub: [["java","enum-state-machines"]] },
    { tag: "CONCEPT", n: "A class per state", h: "What does the book propose?", 
      p: ["The classic form turns each state into an **object**: a class `Pending`, a class `Paid`, a class `Sent`, all with the same methods `pay`, `cancel`, `send`. The order holds one of them in `self.state` and passes everything on: `def cancel(self): self.state.cancel(self)`. So there is no `if` any more; Python finds the right method by the class of the state. It looks as if the order changed its class while it is running.",
          "A base class `State` forbids everything: each method raises `NotAllowed`. A concrete state overrides only what is **allowed** there. So `Delivered` is an empty class, and it is right. A new state is a new class, and whatever you forget is forbidden and not accidentally permitted. Who changes the state? Usually the state itself: `order.state = PAID`. So `Pending` knows its successor, and that is the price: the arrows are scattered over the classes, and nobody sees the whole picture at one place."],
      c: ["key","The order passes on, the state answers. Whatever is not written down is forbidden."], on: ["state"], o: {"mem":{"l":"A class per state","c":["order.cancel()","self.state.cancel(self)","Paid: money back. Delivered: NotAllowed"],"hl":[2]}},
      f: [["state","mem","good","self.state.cancel(self)"]], note: "class Paid(State):\\n    def cancel(self, order): order.refund(); order.state = CANCELLED", m: ["order.cancel()","self.state.cancel(self)","Paid: money back. Delivered: NotAllowed"], hub: [["java","dp-state"]] },
    { tag: "PROBLEM", n: "The shared parcel number", h: "Where do the data belong?", 
      p: ["All paid orders follow the same rules, so *one* object `PAID` is enough for a million orders. It holds no data, and so it can be shared, exactly as with the Flyweight. Then somebody writes in the method `send`: `self.parcel = number`. But `self` is the **state**, not the order. Now all sent orders have the same parcel number, the last one. In the test with one order everything was green. In the shop, customers see the parcels of strangers.",
          "The rule is simple: what belongs to *this order* stands on the order, `order.parcel = number`. What belongs to the *rule* stands in the state. If you want to be protected from this, give the state classes `__slots__ = ()`: then `self.parcel = …` is an `AttributeError` at once. The other way is to make a new state object at each change, `order.state = Sent(number)`. Then data may live in it, and they vanish with the state, which can be very neat."],
      c: ["warn","A shared state object must hold no data. `__slots__ = ()` makes Python watch over it."], bad: ["state"], o: {"mem":{"l":"The shared parcel number","c":["SENT.parcel = 17, then 18","one object for all orders","Mia sees the parcel of Tom"],"hl":[2]}},
      f: [["state","mem","bad","one object for all orders"]], note: "class State: __slots__ = ()", m: ["SENT.parcel = 17, then 18","one object for all orders","Mia sees the parcel of Tom"] },
    { tag: "SOLUTION", n: "The table as data", h: "Can you do without the classes?", 
      p: ["Look again at the state classes: mostly one line stands in them, “go there”. Then the whole machine is a **dictionary**: the key is a pair of state and event, the value the next state. `(PENDING, \"pay\"): PAID`. One line looks it up, and if the pair is missing, it is forbidden. The six arrows are six lines, one below the other. Your colleague from the shop can read that, and you can let the program draw a diagram from it.",
          "Since the table is data, you can ask it questions. Which events are allowed now? These are the buttons the page should show. Which states have no way out? Which can nobody reach from the start? Each is one line, and a test. That is the strongest reason for the table: with classes the rules are spread over the code and can only be *executed*, in the table they can be *read*. In Python it is the best beginning for most machines."],
      c: ["key","A dict from (state, event) to the next state: readable, testable, drawable."], on: ["table"], o: {"mem":{"l":"The table as data","c":["(PAID, \"cancel\")","in the table: CANCELLED","(SENT, \"cancel\") is missing: forbidden"],"hl":[2]}},
      f: [["table","mem","good","in the table: CANCELLED"]], note: "TABLE = {(S.PENDING, \"pay\"): S.PAID, (S.PAID, \"bake\"): S.BAKED, …}", m: ["(PAID, \"cancel\")","in the table: CANCELLED","(SENT, \"cancel\") is missing: forbidden"],
      table: [["Form","Good when","Weak spot"],["classes","much behaviour per state","arrows are scattered"],["table","mainly arrows","behaviour needs its own place"],["match","few states, data in them","grows into one big function"]] },
    { tag: "SOLUTION", n: "A state with luggage", h: "What if each state needs other data?", 
      p: ["A paid order has a payment number, a sent one has a parcel number, a cancelled one a reason. In *one* class you would have three fields, two of which are always `None`, and everybody has to remember which. So make the states small frozen dataclasses of their own: `Paid(payment)`, `Sent(parcel)`, `Cancelled(reason)`. The parcel number exists only where there *is* a parcel. “Sent without a number” can then not even be built.",
          "The transitions become a function with `match`, which takes the old state and the event and **returns** the new one: `case Paid(), Send(parcel): return Sent(parcel)`. It changes nothing and does nothing else, so a test is one line. With `assert_never` at the end, the type checker reports a forgotten state. This form is usual in languages such as Rust or Kotlin, and it works well in Python. It fits machines with few states which carry much data."],
      c: ["key","Each state carries exactly its own data, and a pure function says what comes next."], on: ["state"], o: {"mem":{"l":"A state with luggage","c":["Paid(\"pay-9\") + Send(\"DE-17\")","match","Sent(\"DE-17\"), and no field is None"],"hl":[2]}},
      f: [["state","mem","good","match"]], note: "match state, event:\\n    case Paid(), Send(parcel): return Sent(parcel)", m: ["Paid(\"pay-9\") + Send(\"DE-17\")","match","Sent(\"DE-17\"), and no field is None"], hub: [["java","pattern-matching"]] },
    { tag: "CONCEPT", n: "If, and then", h: "Where do conditions and deeds belong?", 
      p: ["Sometimes an arrow is allowed only under a **condition**: send, yes, but only if there is an address. That is called a *guard*. Write it beside the arrow, not in the button: `(BAKED, \"send\"): (SENT, has_address)`. A guard only looks and changes nothing, since it is also asked when the page decides which buttons to show. And when it says no, the error should say *why*: “no address” helps, “not allowed” does not.",
          "And then there are the **actions**: write a mail, pay money back, print a label. They belong to the arrow or to entering a state: whenever somebody enters “sent”, send the mail, no matter by which way. Mind the order: first check, then change the state and save, and *then* do what goes out into the world. If the mail fails, the order is still sent, and the mail can be repeated. The other way round the customer has a mail about something that has not happened."],
      c: ["key","The guard looks, the arrow changes, the action comes last."], on: ["table"], o: {"mem":{"l":"If, and then","c":["send() without an address","guard: “no address”","the state stays baked, no mail"],"hl":[2]}},
      f: [["table","mem","good","guard: “no address”"]], note: "guard(order) → order.status = new → save → action(order)", m: ["send() without an address","guard: “no address”","the state stays baked, no mail"] },
    { tag: "PROBLEM", n: "Twice at the same time", h: "What happens with two servers?", 
      p: ["Tom presses “pay” twice, because the page is slow. Two servers read the order at the same moment: both see *pending*, both ask their table: allowed. Both charge him. The machine was right each time, and yet Tom has paid twice. For the rule “only once” lives in the memory of each server, but the truth lives in the database. Between reading and writing there was a gap.",
          "So let the database decide, in *one* statement: `UPDATE orders SET status = 'paid' WHERE id = 7 AND status = 'pending'`, and look at how many rows were changed. One: you were first, go on. Zero: somebody else was faster, so charge nothing. The condition in the `WHERE` **is** the arrow. Only then do the deed. The outside needs care too: give the payment service a fixed key per order, so that a repeated request counts only once. And make events that come twice harmless: “paid” while it is paid already, with the same payment number, is no error."],
      c: ["warn","The check in memory is not enough. Put the old state into the `WHERE`, and count the rows."], bad: ["base"], o: {"mem":{"l":"Twice at the same time","c":["two servers read “pending”","both UPDATE … AND status='pending'","1 row and 0 rows"],"hl":[2]}},
      f: [["base","mem","bad","both UPDATE … AND status='pending'"]], note: "cur.rowcount == 1   # I was the first", m: ["two servers read “pending”","both UPDATE … AND status='pending'","1 row and 0 rows"] },
    { tag: "CASE", n: "Through the life of a table", h: "How does a state survive in the database?", 
      p: ["Store the **name**, `\"paid\"`, never the number of its place in the list, or else a new state in the middle moves all the old ones. Never pickle a state object. On loading `Status(row[\"status\"])` turns the text back into the state, and a name that nobody knows raises a `ValueError`, loudly and at once. A `CHECK` in the table, or a foreign key to a table of states, protects against somebody writing nonsense by hand.",
          "And keep the **history**: a second table with order, old state, event, new state, time and person, written in the same transaction. Sooner or later somebody will ask: “Why was this cancelled, and by whom?” Without a history nobody knows. Think of old orders when you change the machine, too: if you remove the state “baked”, what happens to the forty orders that stand there right now? They need an arrow out, or a script that moves them, *before* the new program starts."],
      c: ["key","Store the name, log every change, and think of those who stand in the old state."], on: ["base"], o: {"mem":{"l":"Through the life of a table","c":["“baked” is removed","40 orders still stand there","ValueError on loading, or a script first"],"hl":[2]}},
      f: [["base","mem","good","40 orders still stand there"]], note: "INSERT INTO history (order_id, old, event, new, at, by) …", m: ["“baked” is removed","40 orders still stand there","ValueError on loading, or a script first"] },
    { tag: "THEORY", n: "Six times four", h: "Why do states explode?", 
      p: ["Orders can be *gifts* or not, and be *on hold* or not. If you put this into the same machine, you get `PAID_GIFT_ON_HOLD` and with it 6 × 2 × 2 = 24 states. This is called the **state explosion**. It tells you that you have pressed several independent things into one machine. Ask: does this property change what is *allowed* next? If not, like “gift”, it is a plain field. If it has a life of its own, like the payment, then it is a **second machine** beside the first one.",
          "Payment (open, paid, refunded) and delivery (waiting, sent, delivered) run side by side, and a guard connects them: “send” requires that the payment is “paid”. 3 + 3 states instead of 9. And “on hold” is a pause from which one returns to *where one was*: store the old state, in a small memento, and come back to it. The name for machines within machines is **statecharts**. Libraries can do this, but mostly two small tables are enough."],
      c: ["key","Independent things get machines of their own: 3 + 3 instead of 3 × 3."], on: ["table"], o: {"mem":{"l":"Six times four","c":["payment × delivery in one","9 states, soon 24","two machines: 3 + 3, one guard"],"hl":[2]}},
      f: [["table","mem","good","9 states, soon 24"]], note: "send: requires payment is PAID", m: ["payment × delivery in one","9 states, soon 24","two machines: 3 + 3, one guard"] },
    { tag: "CASE", n: "Machines around you", h: "Where do you use one already?", 
      p: ["TCP is the example from the book: *listen*, *established*, *closed*, and a packet means something different in each. An asyncio `Task` is pending, then done or cancelled, and `set_result` on a finished future raises `InvalidStateError`, a forbidden arrow. A generator has four states, and `inspect.getgeneratorstate()` names them. A `threading.Thread` can be started only once: the second `start()` is a `RuntimeError`.",
          "For Django there is `django-fsm`, which writes the arrows as a decorator onto the methods; for everything else there are `transitions` and `python-statemachine`. They bring hooks, guards and drawings. And an AI agent is one: *think*, *call a tool*, *read the answer*, *done*. LangGraph makes exactly this graph explicit, saves the state after each step, and can go on later from there. A limit belongs to it as well: a machine with a circle needs somebody who counts the rounds."],
      c: ["key","TCP, Task, generator, agent: known states, and a clear error for a forbidden arrow."], on: ["state"], o: {"mem":{"l":"Machines around you","c":["fut.set_result(1) twice","the second time","InvalidStateError"],"hl":[2]}},
      f: [["state","mem","good","the second time"]], note: "inspect.getgeneratorstate(gen)   # 'GEN_SUSPENDED'", m: ["fut.set_result(1) twice","the second time","InvalidStateError"], hub: [["ai","lg-state-graphs"]] },
    { tag: "INTERVIEW", n: "The twin", h: "How does State differ from Strategy?", 
      p: ["In the drawing both look the same: an object holds another one and passes work on to it. The difference is who chooses, and when. A **strategy** is chosen from outside, by the caller, and then it mostly stays: sort by price, ship by express. The strategies do not know one another. A **state** changes by itself, because something has happened, and states do know one another: “paid” knows that “baked” comes next. Strategy answers *how*, State answers *what is allowed now*.",
          "When is the pattern too much? With two states, `open` and `closed`, and one method that cares, an `if` is right. If the value changes nothing in what is allowed, it is a field and not a state. And if you find an `if status ==` in the *third* method, it is time for a table. In the interview draw first, name the empty fields, then the table, and then say without being asked what happens with two servers. That last one is what most people leave out."],
      c: ["key","Strategy: chosen from outside, how. State: changes by itself, what is allowed."], on: ["state"], o: {"mem":{"l":"The twin","c":["third method with “if status ==”","time for a table","two states, one if: leave it"],"hl":[2]}},
      f: [["state","mem","good","time for a table"]], note: "order.status     vs.     sorted(key=by_price)", m: ["third method with “if status ==”","time for a table","two states, one if: leave it"] },
    { tag: "RECAP", n: "Delivered", h: "What do you take along?", 
      p: ["One field instead of many flags. First the drawing and the table with its empty fields, then the code. For most machines a dictionary from state and event to the next state is enough; classes if there is much behaviour in each state; `match` with small dataclasses if each state carries its own data. Guards look, actions come last. The data belong to the order and never to the shared state. And with two servers the database decides who was first.",
          "Order 7 has been delivered, warm even, and nothing more leads out of this state: that is what “final” means. On the next order there is a question that has nothing to do with states: “How should it come? By bicycle, by parcel, or do you fetch it yourself?” Each way calculates its price differently, and it is the customer who chooses, not the order. This is the twin, and it is the smallest pattern of all, often only one function: Strategy."],
      c: ["key","One status, one table, one place for the rules, and the database as the referee."], on: ["order"], o: {"mem":{"l":"Delivered","c":["pending → paid → baked → sent → delivered","every other way: NotAllowed","and nobody pays twice"],"hl":[2]}},
      f: [["order","mem","good","every other way: NotAllowed"]], note: "draw · table · guard · WHERE status = … · history", m: ["pending → paid → baked → sent → delivered","every other way: NotAllowed","and nobody pays twice"],
      table: [["Trap","Remedy"],["flags","one Enum field"],["data in the shared state","data on the order, __slots__ = ()"],["paid twice","WHERE status = 'pending', rowcount"],["explosion","two machines, one guard"]] },
  ],
  code: { title: 'PYTHON', name: "order_states.py", src: `class NotAllowed(Exception): pass

class State:                                 # everything is forbidden …
    __slots__ = ()                           # … and no data can hide in here
    def _no(self, what): raise NotAllowed(f"cannot {what} a {self} order")
    def pay(self, order): self._no("pay")
    def bake(self, order): self._no("bake")
    def send(self, order, parcel): self._no("send")
    def cancel(self, order): self._no("cancel")
    def __str__(self): return type(self).__name__.lower()

class Pending(State):                        # … except what a state allows
    __slots__ = ()
    def pay(self, order): order.state = PAID
    def cancel(self, order): order.state = CANCELLED
class Paid(State):
    __slots__ = ()
    def bake(self, order): order.state = BAKED
    def cancel(self, order): order.notes.append("money back"); order.state = CANCELLED
class Baked(State):
    __slots__ = ()
    def send(self, order, parcel): order.parcel = parcel; order.state = SENT
class Sent(State): __slots__ = ()
class Cancelled(State): __slots__ = ()
PENDING, PAID, BAKED, SENT, CANCELLED = Pending(), Paid(), Baked(), Sent(), Cancelled()

class Order:
    def __init__(self): self.state, self.parcel, self.notes = PENDING, None, []
    def __getattr__(self, event):            # passes pay, bake, send, cancel on to the state
        if event not in ("pay", "bake", "send", "cancel"): raise AttributeError(event)
        return lambda *args: getattr(self.state, event)(self, *args)

mia, tom = Order(), Order()
mia.pay(); mia.bake(); mia.send("DE-17")
print("mia:", mia.state, mia.parcel)
tom.pay(); tom.cancel()
print("tom:", tom.state, tom.notes)
for order, event in ((mia, "cancel"), (tom, "pay")):
    try: getattr(order, event)()
    except NotAllowed as e: print("   ", e)
try: SENT.parcel = "DE-18"
except AttributeError: print("a shared state takes no data")`, out: `mia: sent DE-17
tom: cancelled ['money back']
    cannot cancel a sent order
    cannot pay a cancelled order
a shared state takes no data
` },
  codes: [{ title: 'PYTHON', name: "table.py", src: `from enum import Enum

S = Enum("S", {n.upper(): n for n in ("pending", "paid", "baked", "sent", "delivered", "cancelled")})
def has_address(order): return None if order.address else "no address"
TABLE = {                                    # (state, event): (next state, guard)
    (S.PENDING, "pay"):     (S.PAID, None),
    (S.PENDING, "cancel"):  (S.CANCELLED, None),
    (S.PAID, "bake"):       (S.BAKED, None),
    (S.PAID, "cancel"):     (S.CANCELLED, None),
    (S.BAKED, "send"):      (S.SENT, has_address),
    (S.SENT, "arrive"):     (S.DELIVERED, None),
}
ON_ENTER = {S.SENT: lambda o: o.mails.append("on its way"), S.DELIVERED: lambda o: o.mails.append("enjoy")}

class Order:
    def __init__(self, address=None): self.status, self.address, self.mails, self.history = S.PENDING, address, [], []
    def allowed(self): return [e for (s, e), (_, g) in TABLE.items() if s is self.status and not (g and g(self))]
    def fire(self, event):
        new, guard = TABLE.get((self.status, event), (None, None))
        if new is None: raise ValueError(f"{event!r} is not allowed while {self.status.value}")
        if guard and (why := guard(self)): raise ValueError(f"{event!r}: {why}")
        self.history.append((self.status.value, event, new.value))
        self.status = new                    # first the change …
        ON_ENTER.get(new, lambda o: None)(self)   # … then the deed

o = Order()
print("buttons:", o.allowed())
for event in ("pay", "bake", "send", "cancel"):
    try: o.fire(event); print(f"{event:7}-> {o.status.value}")
    except ValueError as e: print("  ", e)
o.address = "Mill Lane 3"
o.fire("send"); o.fire("arrive")
print(o.status.value, o.mails, "| steps:", len(o.history))

# the table is data, so it can be asked
events = sorted({e for _, e in TABLE})
print(len(S), "states x", len(events), "events:", len(S) * len(events) - len(TABLE), "empty fields")
print("final:", [s.value for s in S if all(a is not s for a, _ in TABLE)])
seen, todo = set(), [S.PENDING]
while todo:
    s = todo.pop()
    if s not in seen: seen.add(s); todo += [n for (a, _), (n, _) in TABLE.items() if a is s]
print("never reached:", [s.value for s in S if s not in seen])`, out: `buttons: ['pay', 'cancel']
pay    -> paid
bake   -> baked
   'send': no address
   'cancel' is not allowed while baked
delivered ['on its way', 'enjoy'] | steps: 4
6 states x 5 events: 24 empty fields
final: ['delivered', 'cancelled']
never reached: []
` }, { title: 'PYTHON', name: "luggage_and_race.py", src: `import sqlite3
from dataclasses import dataclass

@dataclass(frozen=True)
class Pending: pass
@dataclass(frozen=True)
class Paid: payment: str
@dataclass(frozen=True)
class Sent: parcel: str
@dataclass(frozen=True)
class Pay: payment: str
@dataclass(frozen=True)
class Send: parcel: str

def step(state, event):                      # pure: old state + event -> new state
    match state, event:
        case Pending(), Pay(payment): return Paid(payment)
        case Paid(old), Pay(payment) if old == payment: return state      # delivered twice: harmless
        case Paid(), Send(parcel): return Sent(parcel)
        case _: raise ValueError(f"{type(event).__name__} while {type(state).__name__}")
state = Pending()
for event in (Pay("pay-9"), Pay("pay-9"), Send("DE-17"), Pay("pay-10")):
    try: state = step(state, event); print(state)
    except ValueError as e: print("not allowed:", e)

db = sqlite3.connect(":memory:")
db.executescript("""CREATE TABLE orders (id INTEGER PRIMARY KEY, status TEXT CHECK (status IN ('pending', 'paid', 'sent')));
INSERT INTO orders VALUES (7, 'pending'), (8, 'pending');""")
status = lambda i: db.execute("SELECT status FROM orders WHERE id = ?", (i,)).fetchone()[0]
charged = []
# careless: both servers read first, then both act
a, b = status(7), status(7)
for server, seen in (("A", a), ("B", b)):
    if seen == "pending":
        db.execute("UPDATE orders SET status = 'paid' WHERE id = 7"); charged.append(server)
print("order 7 charged by:", charged)
# right: the arrow stands in the WHERE, and the row count tells who was first
charged = []
for server in "AB":
    cur = db.execute("UPDATE orders SET status = 'paid' WHERE id = 8 AND status = 'pending'")
    if cur.rowcount == 1: charged.append(server)
print("order 8 charged by:", charged)
try: db.execute("UPDATE orders SET status = 'payed' WHERE id = 8")
except sqlite3.IntegrityError: print("the database refuses an unknown state")`, out: `Paid(payment='pay-9')
Paid(payment='pay-9')
Sent(parcel='DE-17')
not allowed: Pay while Sent
order 7 charged by: ['A', 'B']
order 8 charged by: ['A']
the database refuses an unknown state
` }],
  quiz: [["Four flags `is_paid, is_baked, is_sent, is_cancelled`: what is the main problem?",["They need too much memory","Impossible combinations can be stored","Enum is faster"],1,"16 combinations, and only a few make sense. One status field is always exactly one state."],["Two servers want to change an order from pending to paid. Who decides?",["The state class","A check before the UPDATE","The UPDATE with the old state in its WHERE"],2,"The one whose UPDATE changes one row was first; the other changes none."],["How does State differ from Strategy?",["A state changes by itself and knows its successors","State has no classes","Strategy is only for prices"],0,"A strategy is chosen from outside and does not know the others."]],
  cheat: ["One `status` with an Enum instead of several flags.","Draw it, then the table states × events: every empty field is a question.","Table: `{(state, event): next}`; missing means forbidden. The best beginning.","Classes: a base that forbids everything, states override what is allowed; no data in shared states.","Dataclasses + `match`: each state carries exactly its own data.","Guard looks; change and save; the deed comes last.","Two servers: `UPDATE … WHERE status = 'pending'`, then `rowcount`.","Explosion: two machines and one guard. Store names, keep a history."],
}),
/* == end dp-state == */
/* == dp-strategy == */
'dp-strategy': lesson({
  min: 37,
  learn: ["See a strategy in a growing if/elif","Write one as a plain function","Give it exactly the data it needs","Choose it by name, and safely","Put strategies together like building blocks","Switch to a new one without fear"],
  met: ["Input", "Operation", "Result"],
  boxes: [["cust","The customer","user","chooses the way"],["shop","The checkout","inbox","needs a price"],["ways","The ways","layers","bicycle, parcel, pick up"],["reg","The register","list","name → function"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "By bicycle, perhaps?", h: "What stays, and what may be exchanged?", 
      p: ["At the end of each order Amara’s shop asks: “How should it come?” Ravi brings it by bicycle, 2 euros per kilometre. By parcel it is 4 euros and another 50 cents per kilo. Or you fetch it yourself, and that costs nothing. What the checkout does is the same each time: add up the goods, add the delivery, show the sum. Only *how* the delivery is calculated changes, and it is the customer who decides.",
          "In the lesson on State the order changed its behaviour by itself, because something had happened to it. Here nothing happens: somebody picks one of several ways that are all good for the same purpose. Put each way into a piece of its own, let all of them be called in the same manner, and hand the chosen one in. That is **Strategy**. In Python it is so small that you have used it since your second week, whenever you wrote `sorted(words, key=len)`."],
      c: ["key","One job, several ways to do it. The way is handed in from outside."], on: ["cust"], o: {"mem":{"l":"By bicycle, perhaps?","c":["goods 20 €","+ bicycle(3 km) = 6 €","+ pick up = 0 €"],"hl":[2]}},
      f: [["cust","mem","good","+ bicycle(3 km) = 6 €"]], note: "total(goods, delivery=bicycle)     sorted(words, key=len)", m: ["goods 20 €","+ bicycle(3 km) = 6 €","+ pick up = 0 €"] },
    { tag: "PROBLEM", n: "The staircase", h: "What is bad about an elif?", 
      p: ["`if way == \"bicycle\": … elif way == \"parcel\": … elif way == \"pickup\": …`. Three branches are no problem at all. But then the same staircase appears in a second place, where the delivery *time* is shown, and in a third one, where the label is printed. Then the night courier is added. Two of the three staircases are extended, the third is forgotten, and at night the label printer falls into an `else` that was meant for parcels.",
          "There are two more signs. The checkout has to be tested with all the ways, although its own work is only an addition. And each way drags its special things into the same function: the bicycle needs the weather, the parcel a table of countries, and after a year the function has twelve parameters, of which each branch uses three. The branch itself is not the evil. The evil is that *one* decision is made in many places, and that things which have nothing to do with each other live together."],
      c: ["warn","The same `if way ==` in the second place: one of them will be forgotten."], bad: ["shop"], o: {"mem":{"l":"The staircase","c":["night courier added","price: yes, time: yes, label: forgotten","label “parcel” at midnight"],"hl":[2]}},
      f: [["shop","mem","bad","price: yes, time: yes, label: forgotten"]], note: "if way == \"bicycle\": … elif way == \"parcel\": … else: …", m: ["night courier added","price: yes, time: yes, label: forgotten","label “parcel” at midnight"] },
    { tag: "SOLUTION", n: "Just a function", h: "What is the smallest strategy?", 
      p: ["The book needs an interface `DeliveryStrategy`, three classes with a method `cost`, and a *context* that holds one of them. That was necessary in languages where a function could not be handed over. In Python the strategy **is** a function: `def bicycle(order): return 2 * order.km`. The checkout takes it as a parameter and calls it. No interface, no class, no inheritance. To test the checkout you hand in `lambda order: 5`.",
          "One thing remains from the interface, and it is the important one: all the ways must be **callable in the same manner**, with the same arguments, and return the same kind of thing. Write this down as a type: `type Delivery = Callable[[Order], Decimal]`. A type checker then reports the way that returns text instead of a number. And note the brackets: you hand over `bicycle`, not `bicycle(order)`, which would be a finished price and no longer a way to calculate one."],
      c: ["key","A strategy with one method is a function. What counts is that all have the same signature."], on: ["ways"], o: {"mem":{"l":"Just a function","c":["def bicycle(order): return 2 * order.km","total(order, bicycle)","the checkout knows only “something callable”"],"hl":[2]}},
      f: [["ways","mem","good","total(order, bicycle)"]], note: "type Delivery = Callable[[Order], Decimal]", m: ["def bicycle(order): return 2 * order.km","total(order, bicycle)","the checkout knows only “something callable”"], hub: [["java","dp-strategy"]] },
    { tag: "CONCEPT", n: "A way with settings", h: "Where does “2 euros per kilometre” come from?", 
      p: ["In winter Ravi takes 2.50. So the function needs a number that does not come from the order. An additional parameter in the call does not work, since the checkout calls all of them alike. So the setting has to be *in* the strategy before it is handed over. Three ways: `partial(per_km, rate=Decimal(\"2.50\"))`; a function that returns a function; or a small frozen dataclass with `__call__`.",
          "Which one? `partial` is the shortest. The inner function is good when some calculating is to be done once beforehand. And the dataclass wins as soon as somebody *looks* at the thing: it prints as `PerKm(rate=Decimal('2.50'))`, can be compared, can be a key in a dictionary, and can have a second method, `label()`. That is the moment when a class pays: with settings that one wants to see, or with more than one method. Not before."],
      c: ["key","Settings belong into the strategy, not into the call: `partial`, closure or dataclass."], on: ["ways"], o: {"mem":{"l":"A way with settings","c":["PerKm(2) and PerKm(2.50)","the same kind, two settings","both are called alike: way(order)"],"hl":[2]}},
      f: [["ways","mem","good","the same kind, two settings"]], note: "winter = PerKm(rate=Decimal(\"2.50\"))", m: ["PerKm(2) and PerKm(2.50)","the same kind, two settings","both are called alike: way(order)"],
      table: [["Form","Good when","Prints as"],["function","no settings","<function bicycle at …>"],["partial","one or two settings","functools.partial(…)"],["dataclass + __call__","visible settings, more methods","PerKm(rate=…)"]] },
    { tag: "PROBLEM", n: "What does it get to see?", h: "The whole basket, or three numbers?", 
      p: ["What do you hand to a strategy? The convenient answer is: everything, the whole `Order` with the customer, the payment and the database connection. Then any strategy can do anything. Soon one of them reads the birthday, for a discount, and another one *changes* the order. From now on you cannot try out a way without building half a shop, and nobody sees from outside what it really depends on.",
          "The opposite goes wrong too: hand over only `km`, and the parcel, which needs the weight, does not fit. So ask: what does *every* sensible way for this job need, perhaps next year’s as well? Put it into a small frozen object, `Trip(km, kg, country)`, and nothing else. It is the contract between the two sides. If a single way needs something special, such as the weather, then that belongs into its settings, and not into the contract for all."],
      c: ["warn","Hand over the whole world, and the strategy will use the whole world."], bad: ["shop"], o: {"mem":{"l":"What does it get to see?","c":["way(order, db, user)","reads the birthday, changes the order","way(Trip(km=3, kg=2)): testable in one line"],"hl":[2]}},
      f: [["shop","mem","bad","reads the birthday, changes the order"]], note: "@dataclass(frozen=True) class Trip: km: int; kg: int; country: str", m: ["way(order, db, user)","reads the birthday, changes the order","way(Trip(km=3, kg=2)): testable in one line"] },
    { tag: "SOLUTION", n: "Name on the door", h: "How does a text become a way?", 
      p: ["From the web page comes a text: `\"bicycle\"`. So somewhere a text must become a function, and this is the *one* place where the decision may be made: a dictionary, `WAYS = {\"bicycle\": bicycle, \"parcel\": parcel}`. The staircase has turned into data. The page can list the keys as buttons, a test can run over all the values, and the night courier is one new line. A decorator `@way(\"night\")` can enter it right beside the function.",
          "Look up with care. An unknown name should give an error that lists the known ones, and not quietly fall back to parcel. And never make the name into a function directly, with `globals()[name]` or `getattr(module, name)`, when it comes from outside: then a stranger chooses which of your functions is called. The dictionary is an **allow list** at the same time. If it is to be extended by installed packages, `importlib.metadata.entry_points` does the same thing across packages."],
      c: ["key","One dictionary from name to function: decision, list of buttons and allow list in one."], on: ["reg"], o: {"mem":{"l":"Name on the door","c":["\"bicycle\" from the page","WAYS[\"bicycle\"]","\"os.remove\": unknown way, known are …"],"hl":[2]}},
      f: [["reg","mem","good","WAYS[\"bicycle\"]"]], note: "@way(\"night\")\\ndef night(trip): return 12", m: ["\"bicycle\" from the page","WAYS[\"bicycle\"]","\"os.remove\": unknown way, known are …"] },
    { tag: "SOLUTION", n: "Building blocks", h: "Can strategies contain strategies?", 
      p: ["“From 50 euros on, delivery is free.” Is this a fourth way? No, it is a rule *around* any way: `free_over(50, bicycle)`. It takes a strategy and returns one, and since it has the same signature, the checkout notices nothing. In the same way `cheapest(bicycle, parcel)` calls several and takes the smallest price, and `first_possible(bicycle, parcel)` takes the next one if the first says “too far”.",
          "So a handful of small pieces makes many rules, without a class for `FreeOver50CheapestOfBicycleAndParcel`. You know both ideas: a wrapper with the same signature is a *Decorator*, and a group that looks like a single one is a *Composite*. It works only because all the pieces keep the same contract, and because “I cannot do it” is a part of this contract. Agree on it: an exception `NotPossible`, or `None`. But not `0`, for that is a price, and a very tempting one."],
      c: ["key","The same signature inside and outside: then rules can be plugged together."], on: ["ways"], o: {"mem":{"l":"Building blocks","c":["free_over(50, cheapest(bicycle, parcel))","goods 20: 5 €","goods 60: 0 €"],"hl":[2]}},
      f: [["ways","mem","good","goods 20: 5 €"]], note: "def cheapest(*ways): return lambda trip: min(w(trip) for w in ways)", m: ["free_over(50, cheapest(bicycle, parcel))","goods 20: 5 €","goods 60: 0 €"] },
    { tag: "PROBLEM", n: "The strategy with a memory", h: "Who used it before me?", 
      p: ["Somebody wants to save work and lets the parcel strategy remember its last result: `self.last = price`. In the dictionary there is **one** object for the whole server, though. Two customers, two threads: Mia calculates, Tom calculates, Mia reads `last`, and sees Tom’s price. It is the same trap as with the shared state object in the last lesson: the thing was made once and is used by everybody.",
          "So strategies in a register hold only *settings*, and never anything about a single request. `frozen=True` lets Python watch over it. If a way really needs a memory, such as “take turns between three couriers”, then decide on purpose: either make a new object per request, so that the register holds the *class* and not an object, or protect the shared counter with a lock. And a cache belongs around the strategy, with the trip as the key, and not inside it."],
      c: ["warn","What stands in a register is used by everybody at the same time. No memory of single requests."], bad: ["reg"], o: {"mem":{"l":"The strategy with a memory","c":["PARCEL.last = 5, then 9","one object, two customers","Mia pays Tom’s price"],"hl":[2]}},
      f: [["reg","mem","bad","one object, two customers"]], note: "@dataclass(frozen=True) class Parcel: …   # settings only", m: ["PARCEL.last = 5, then 9","one object, two customers","Mia pays Tom’s price"] },
    { tag: "CASE", n: "A new way, carefully", h: "How do you find out whether the new one is better?", 
      p: ["Ravi has worked out a new formula: price by time instead of distance. Is it better? Since both are strategies, you can let them run **side by side**. First in the shadow: the old one decides, the new one is calculated as well, and only the difference is written down. If the new one crashes, nobody notices it. Then give it to five percent of the customers, and then to all. The checkout stays as it is the whole time.",
          "For the five percent the choice must be **steady**: Mia should not see another price each time she loads the page. So do not use `random`, and not `hash(name)` either, for the latter is different in each run of Python. Take `zlib.crc32(name.encode()) % 100`: the same number for the same customer, today and tomorrow, on every server. Store with each order which strategy was used. Otherwise nobody will be able to say afterwards which one brought more."],
      c: ["key","Shadow, then a small steady group, then everyone. The checkout does not change."], on: ["cust"], o: {"mem":{"l":"A new way, carefully","c":["crc32(\"mia\") % 100 = always the same","< 5: new formula","otherwise: the old one"],"hl":[2]}},
      f: [["cust","mem","good","< 5: new formula"]], note: "way = new if crc32(user.encode()) % 100 < 5 else old", m: ["crc32(\"mia\") % 100 = always the same","< 5: new formula","otherwise: the old one"] },
    { tag: "CASE", n: "You do it every day", h: "Where does Python ask for a strategy?", 
      p: ["`sorted(words, key=str.casefold)` asks: by what? `json.dumps(x, default=f)` asks: and what shall I do with things I do not know? `re.sub(pattern, f, text)` lets a function calculate each replacement. `defaultdict(list)` takes the way to make a missing value, `max(…, key=…)` and `itertools.groupby` the way to compare. `concurrent.futures` has the same `submit` for threads, processes and interpreters: one line changes *how* the work is done.",
          "In the libraries: password hashers and login backends in Django are lists of strategies in the settings, and when somebody logs in with an old hash, the strategy of then is used and the one of today stored. In `tenacity` you put `wait_exponential()` and `stop_after_attempt(5)` together. scikit-learn calls it `solver=\"lbfgs\"`. And an AI program exchanges the way texts are cut up, searched and ranked, which is why one should keep these three as functions from the beginning."],
      c: ["key","`key=`, `default=`, `default_factory`: each parameter that wants a function asks for a strategy."], on: ["ways"], o: {"mem":{"l":"You do it every day","c":["sorted(words)","Fig, banana, pear","key=str.casefold: banana, Fig, pear"],"hl":[2]}},
      f: [["ways","mem","good","Fig, banana, pear"]], note: "with InterpreterPoolExecutor() as ex: …   # since 3.14, same submit()", m: ["sorted(words)","Fig, banana, pear","key=str.casefold: banana, Fig, pear"], hub: [["ai","planning-patterns"]] },
    { tag: "TRADE-OFF", n: "Three ways that never change", h: "When is the staircase right?", 
      p: ["A strategy costs something as well: somebody reading `way(trip)` does not see what happens there. They must search for who handed it in. With an `elif` all of it stands in one place, and two branches that have not changed for three years are better off there. So do not build it on suspicion. A good sign is the **third** branch, or the second place with the same question, or the wish to let somebody else, a customer or a setting, decide.",
          "Watch the other end, too. If the strategies begin to need more and more parameters that only one of them uses, then they are not ways for the same job. And if each way must do *five* things, price, time, label, tracking and cancelling, then a function no longer carries it. Then it is an object with five methods, described by a `Protocol`, and the question of how many such families there are leads you back to the Abstract Factory."],
      c: ["key","Two stable branches: `if`. A third one, a second place or a choice from outside: Strategy."], on: ["shop"], o: {"mem":{"l":"Three ways that never change","c":["if member: … else: …","two branches, one place","leave it as it is"],"hl":[2]}},
      f: [["shop","mem","good","two branches, one place"]], note: "class Delivery(Protocol): def cost(…); def label(…); def track(…)", m: ["if member: … else: …","two branches, one place","leave it as it is"] },
    { tag: "INTERVIEW", n: "Name the differences", h: "State, Template Method, Decorator, Command?", 
      p: ["**State** looks the same in the drawing, but changes by itself and knows its successors; a strategy is chosen from outside and knows nothing of the others. **Decorator** puts something *around*, the strategy is *what is inside*. **Command** holds *what* is to be done, with all its data, for later; a strategy says *how*, and gets its data on being called. **Template Method** solves the same task with inheritance: there only single steps are exchanged, and the choice is made when the class is written.",
          "A good answer begins with Python: “Mostly I hand over a function. I take a class when there are settings one wants to see, or several methods.” Then give an example that everybody knows, `key=`, and say what it is *for*: a new way without touching the checkout, each way testable on its own. And name the price without being asked: one more indirection, and the client must know that there is a choice. Whoever draws three classes for three one-line formulas has missed the point."],
      c: ["key","How = Strategy. What is allowed now = State. What, later = Command. Around it = Decorator."], on: ["reg"], o: {"mem":{"l":"Name the differences","c":["sorted(key=…)","“hand over a function”","a class only for settings or several methods"],"hl":[2]}},
      f: [["reg","mem","good","“hand over a function”"]], note: "total(trip, way=bicycle)", m: ["sorted(key=…)","“hand over a function”","a class only for settings or several methods"],
      table: [["Pattern","Who chooses?","What changes?"],["Strategy","the caller, at run time","the whole way"],["State","the thing itself","what is allowed"],["Template Method","the class, when written","single steps"]] },
    { tag: "RECAP", n: "It comes by bicycle", h: "What do you take along?", 
      p: ["Take the exchangeable part out, give all ways the same signature, and hand one in. Mostly it is a function; settings go in with `partial` or a frozen dataclass. Give it a small contract instead of the whole order. One dictionary turns the name into the way, and it is an allow list as well. Same signature inside and outside: then the ways can be plugged together. And shared strategies have no memory.",
          "Mia takes the bicycle, 6 euros, and Ravi rings at her door at ten. In the bakery another thing is striking meanwhile. All breads are made in the same order: mix, rest, shape, bake, cool. Nobody may skip the resting, and nobody may forget to turn off the oven. Only *single steps* are different for rye and for wheat. To exchange the whole way each time would be too much, for then everyone could forget the oven. Here the frame must stay fixed, and only gaps in it are open: **Template Method**."],
      c: ["key","Hand over the way. Keep the rest."], on: ["cust"], o: {"mem":{"l":"It comes by bicycle","c":["trip → way(trip) → price","any way with the same signature","checkout unchanged"],"hl":[2]}},
      f: [["cust","mem","good","any way with the same signature"]], note: "function · partial · register · wrap · shadow", m: ["trip → way(trip) → price","any way with the same signature","checkout unchanged"],
      table: [["Trap","Remedy"],["gets the whole world","a small frozen contract"],["memory in the register","settings only, frozen=True"],["unknown name","an error that lists the known ones"],["a new price at each click","crc32, not random or hash"]] },
  ],
  code: { title: 'PYTHON', name: "delivery.py", src: `from collections.abc import Callable
from dataclasses import dataclass
from decimal import Decimal as D

@dataclass(frozen=True)
class Trip: km: int; kg: int; goods: D        # the contract: this and nothing else
type Delivery = Callable[[Trip], D]
class NotPossible(Exception): pass

WAYS: dict[str, Delivery] = {}                # the one place where a name becomes a way
def way(name):
    def enter(f): WAYS[name] = f; return f
    return enter

@way("pickup")
def pickup(trip): return D(0)
@way("parcel")
def parcel(trip): return D(4) + D("0.5") * trip.kg
@dataclass(frozen=True)
class PerKm:                                  # a way with settings that one can see
    rate: D
    limit: int = 10
    def __call__(self, trip):
        if trip.km > self.limit: raise NotPossible(f"{trip.km} km is too far")
        return self.rate * trip.km
bicycle = way("bicycle")(PerKm(D(2)))

# building blocks: a strategy in, a strategy out
def free_over(limit, inner): return lambda trip: D(0) if trip.goods >= limit else inner(trip)
def cheapest(*ways):
    def choose(trip):
        prices = []
        for w in ways:
            try: prices.append(w(trip))
            except NotPossible: pass
        if not prices: raise NotPossible("no way at all")
        return min(prices)
    return choose
WAYS["clever"] = free_over(50, cheapest(bicycle, parcel))

def total(trip, name):                        # the checkout knows none of them
    if name not in WAYS: raise ValueError(f"unknown way {name!r}, known: {', '.join(sorted(WAYS))}")
    return trip.goods + WAYS[name](trip)

near, far, big = Trip(2, 2, D(20)), Trip(30, 2, D(20)), Trip(30, 9, D(60))
for name in WAYS:
    row = []
    for trip in (near, far, big):
        try: row.append(str(total(trip, name)))
        except NotPossible as e: row.append(str(e))
    print(f"{name:8}", " | ".join(row))
try: total(near, "os.remove")
except ValueError as e: print(e)
print(bicycle, "| in winter:", PerKm(D("2.50"))(near))
print("the checkout alone:", total.__code__.co_names)`, out: `pickup   20 | 20 | 60
parcel   25.0 | 25.0 | 68.5
bicycle  24 | 30 km is too far | 30 km is too far
clever   24 | 25.0 | 60
unknown way 'os.remove', known: bicycle, clever, parcel, pickup
PerKm(rate=Decimal('2'), limit=10) | in winter: 5.00
the checkout alone: ('WAYS', 'ValueError', 'join', 'sorted', 'goods')
` },
  codes: [{ title: 'PYTHON', name: "careful_switch.py", src: `import zlib
from collections import Counter

def old(km): return 2 * km
def new(km): return 3 + km if km < 20 else 1 // 0        # the new formula still has a bug

differences = []
def shadow(live, candidate):
    """The old one decides; the new one only runs along and is written down."""
    def run(km):
        price = live(km)
        try:
            if (other := candidate(km)) != price: differences.append((km, price, other))
        except Exception as e: differences.append((km, price, type(e).__name__))
        return price
    return run
price = shadow(old, new)
print("customers pay:", [price(km) for km in (1, 3, 5, 25)])
print("written down :", differences)

def steady(user, percent): return zlib.crc32(user.encode()) % 100 < percent
def choose(user, percent): return "new" if steady(user, percent) else "old"
users = [f"user{i}" for i in range(10_000)]
print("same answer each time:", all(choose(u, 5) == choose(u, 5) for u in users))
share = Counter(choose(u, 5) for u in users)["new"] / len(users)
print("about five percent   :", 0.04 < share < 0.06)
five, twenty = {u for u in users if steady(u, 5)}, {u for u in users if steady(u, 20)}
print("whoever is in stays in:", five <= twenty)

class Parcel:                                 # the trap: a memory in a shared strategy
    def cost(self, kg): self.last = 4 + kg; return self.last
SHARED = Parcel()
SHARED.cost(1)                                # Mia
SHARED.cost(9)                                # Tom, before Mia’s page is drawn
print("Mia sees", SHARED.last, "instead of 5")`, out: `customers pay: [2, 6, 10, 50]
written down : [(1, 2, 4), (5, 10, 8), (25, 50, 'ZeroDivisionError')]
same answer each time: True
about five percent   : True
whoever is in stays in: True
Mia sees 13 instead of 5
` }, { title: 'PYTHON', name: "in_the_library.py", src: `import json, re
from collections import defaultdict
from concurrent.futures import ThreadPoolExecutor
from datetime import date
from functools import partial

words = ["pear", "Fig", "banana"]
for name, key in {"default": None, "casefold": str.casefold, "length": len, "last letter": lambda w: w[-1]}.items():
    print(f"{name:12}", sorted(words, key=key))
print(json.dumps({"day": date(2026, 11, 30), "tags": {"b", "a"}},
                 default=lambda x: sorted(x) if isinstance(x, set) else x.isoformat()))
print(re.sub(r"\\d+", lambda m: str(int(m[0]) * 2), "2 rye, 15 rolls"))
groups = defaultdict(list)                    # the way to make a missing value
for w in words: groups[len(w)].append(w)
print(dict(groups))
def per_km(rate, km): return rate * km
winter = partial(per_km, 2.5)
with ThreadPoolExecutor(2) as ex:             # the same submit/map for threads, processes, interpreters
    print(list(ex.map(winter, [1, 2, 3])))`, out: `default      ['Fig', 'banana', 'pear']
casefold     ['banana', 'Fig', 'pear']
length       ['Fig', 'pear', 'banana']
last letter  ['banana', 'Fig', 'pear']
{"day": "2026-11-30", "tags": ["a", "b"]}
4 rye, 30 rolls
{4: ['pear'], 3: ['Fig'], 6: ['banana']}
[2.5, 5.0, 7.5]
` }],
  quiz: [["What is the smallest strategy in Python?",["An abstract class with one method","A function with an agreed signature","A dictionary"],1,"Functions are objects: hand one over and call it."],["Why not `globals()[name]` for a name from the web page?",["It is slow","A stranger could choose any of your functions","It finds only classes"],1,"A dictionary of your own is an allow list."],["5 % of the customers should get the new formula, always the same ones. How?",["`random.random() < 0.05`","`hash(user) % 100 < 5`","`crc32(user.encode()) % 100 < 5`"],2,"`hash()` of a text differs in each run of Python, and random differs at each click."]],
  cheat: ["One job, several ways, one signature; the way is handed in.","Smallest form: a function. `partial` or a frozen dataclass for settings.","Contract: a small frozen object, never the whole world.","Register: `dict[str, Callable]`; an unknown name lists the known ones.","Blocks: `free_over(50, cheapest(a, b))`: same signature inside and outside.","Shared strategies have settings, but no memory.","New formula: shadow, a steady share with `crc32`, then everyone.","Two stable branches: leave the `if`."],
}),
/* == end dp-strategy == */
/* == dp-visitor == */
'dp-visitor': lesson({
  min: 40,
  learn: ["Decide which direction your program will grow in","Understand why the classic form calls twice","Write the same with singledispatch and with match","Walk through trees without forgetting children","Write a small lint rule with ast","Look back at the patterns and choose between them"],
  met: ["Input", "Operation", "Result"],
  boxes: [["shelf","The goods","box","stay as they are"],["ask","The question","search","a new one each week"],["pick","The choice","filter","which code for which type"],["tree","The basket","layers","things within things"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "A new question every week", h: "Must each bread learn to answer it?", 
      p: ["On Amara’s shelf there are breads, cakes and baskets, and in the baskets there are breads, cakes and smaller baskets. That has been so for years. What changes are the questions. On Monday the tax office wants the VAT: 5 percent on bread, 18 on cake. On Wednesday a guest asks about nuts. On Friday the label printer needs a text. Each question has a different answer for each kind of thing, and the baskets must always ask what is inside them.",
          "A friend of hers, an auditor, shows how it is done. The auditor does not teach the breads anything. The auditor goes along the shelf, looks at each thing, and knows for *each kind* what to do. Next week somebody else comes, with another list, and the breads notice nothing of it. So the knowledge sits in the **visitor** and not in the things. The pattern is called exactly that, **Visitor**, and it has the name of being the hardest one. In Python most of the hardness goes away."],
      c: ["key","The things stay, the questions change. So put each question into a visitor of its own."], on: ["shelf"], o: {"mem":{"l":"A new question every week","c":["bread, cake, basket","VAT, nuts, label, calories …","four visitors, the goods unchanged"],"hl":[2]}},
      f: [["shelf","mem","good","VAT, nuts, label, calories …"]], note: "tax(shelf)   nuts(shelf)   label(shelf)", m: ["bread, cake, basket","VAT, nuts, label, calories …","four visitors, the goods unchanged"] },
    { tag: "PROBLEM", n: "The bread that knows tax law", h: "What is wrong with a method per question?", 
      p: ["The obvious way: each class gets a method `vat()`. The next week `has_nuts()`, then `label()`, then `calories()`, then `to_json()`. After a year the class `Bread` has twenty methods, and only two of them have to do with bread. It imports the tax tables, the printer and the nutrition database. Each new question means opening *all* the classes, and the code for one question is spread over as many files as there are kinds of goods.",
          "Sometimes you cannot do it at all, since the classes do not belong to you: the nodes of Python’s own syntax tree, for example, or the objects of a library. So a question ought to be *one* thing at *one* place. The simplest form is a function with a staircase, `if isinstance(x, Bread): … elif isinstance(x, Cake): …`. That is not wrong, by the way! It only has two weak spots: a forgotten kind falls through silently, and nobody else can add a kind without changing it."],
      c: ["warn","Each question as a method: the goods collect knowledge that is not theirs."], bad: ["shelf"], o: {"mem":{"l":"The bread that knows tax law","c":["3 classes, 20 questions","60 methods in 3 files","one question is spread over all of them"],"hl":[2]}},
      f: [["shelf","mem","bad","60 methods in 3 files"]], note: "class Bread: vat() has_nuts() label() calories() to_json() …", m: ["3 classes, 20 questions","60 methods in 3 files","one question is spread over all of them"] },
    { tag: "THEORY", n: "Rows or columns", h: "In which direction does it grow?", 
      p: ["Draw a table: the kinds down, the questions across, and in each field a piece of code. It must be written in any case. The only question is how you *cut* it. Cut into **rows**, one class per kind with all its answers: that is ordinary object orientation. A new kind is easy, one new class. A new question is hard, since every class must be opened. Cut into **columns**, one function per question with all the kinds: that is Visitor. Then it is exactly the reverse.",
          "You cannot have both for nothing; this is known as the **expression problem**. So do not ask which cut is nicer, but what will *come*. Do new kinds keep arriving, such as payment methods or file formats, with the same three questions? Then methods in classes. Are the kinds settled, like the parts of a language, a document or a shape in geometry, and do new questions arrive all the time? Then Visitor. Chosen the wrong way round, each pattern becomes a punishment."],
      c: ["key","Settled kinds, growing questions: Visitor. Growing kinds, settled questions: methods."], on: ["ask"], o: {"mem":{"l":"Rows or columns","c":["kinds ↓ questions →","cut into rows: classes","cut into columns: visitors"],"hl":[2]}},
      f: [["ask","mem","good","cut into rows: classes"]], note: "new kind: 1 class or n functions · new question: n methods or 1 function", m: ["kinds ↓ questions →","cut into rows: classes","cut into columns: visitors"],
      table: [["What is added?","Methods in the classes","Visitor"],["a new question","change every class","one new function"],["a new kind","one new class","change every visitor"]] },
    { tag: "CONCEPT", n: "Come in, I am a cake", h: "How does the classic form work?", 
      p: ["In the book each question is a class with one method per kind: `class Vat: def visit_bread(self, b) …; def visit_cake(self, c) …`. And each good gets just **one** method more, once and for ever: `def accept(self, visitor): return visitor.visit_cake(self)`. You say `thing.accept(Vat())`, the cake replies: “I am a cake”, and calls the right method of the visitor. With the next question `accept` stays the same, only a new visitor class is written.",
          "A basket answers with `visitor.visit_basket(self)`, and the visitor decides how to go on: `sum(x.accept(self) for x in basket.items)`. If all visitors inherit from an abstract class with an abstract method for each kind, then a new kind has a nice effect: each visitor that does not know it can no longer be created. Python counts up for you what is still to be done. That is the strongest side of the classic form."],
      c: ["key","`accept` says what I am, `visit_…` says what is to be done. The goods get this one method only."], on: ["ask"], o: {"mem":{"l":"Come in, I am a cake","c":["cake.accept(vat)","“I am a cake”: vat.visit_cake(cake)","18 percent"],"hl":[2]}},
      f: [["ask","mem","good","“I am a cake”: vat.visit_cake(cake)"]], note: "def accept(self, v): return v.visit_cake(self)", m: ["cake.accept(vat)","“I am a cake”: vat.visit_cake(cake)","18 percent"], hub: [["java","dp-visitor"]] },
    { tag: "THEORY", n: "Why twice?", h: "Why not simply visitor.visit(thing)?", 
      p: ["The detour over `accept` looks strange, and it has a reason that comes from other languages. The code to be run depends on **two** things: on the kind of the thing *and* on the question. An ordinary call, `x.f(y)`, chooses only by *one* of them, by the class of `x`. In Java the type of `y` is decided when compiling, by what is written there and not by what is in it. So one calls twice: first the thing chooses, then the visitor. That is called **double dispatch**.",
          "Python can ask for the type while the program runs. `type(thing)` is there, and with it one can do the second choice oneself. So in Python `accept` is mostly **superfluous**, and what remains is the real idea: one question, one place, one piece of code per kind. Three ways to choose follow now: by name, by registered type, and by pattern. All three work with classes you do not own."],
      c: ["key","Two things decide: which kind, which question. In Python the second choice needs no `accept`."], on: ["pick"], o: {"mem":{"l":"Why twice?","c":["x.f(y) chooses by x only","accept + visit: chooses by both","Python: type(thing) is known anyway"],"hl":[2]}},
      f: [["pick","mem","good","accept + visit: chooses by both"]], note: "thing.accept(visitor) → visitor.visit_cake(thing)", m: ["x.f(y) chooses by x only","accept + visit: chooses by both","Python: type(thing) is known anyway"] },
    { tag: "SOLUTION", n: "By name", h: "How does ast.NodeVisitor find its method?", 
      p: ["The first way puts a method name together: `getattr(self, \"visit_\" + type(node).__name__, self.generic_visit)`. For a `Cake` this finds `visit_Cake`. If there is none, the general method runs. This is exactly what `ast.NodeVisitor` in the standard library does, and the writers of Sphinx work alike. You write only the methods for the kinds that interest you, and that is a great comfort with 60 kinds of nodes.",
          "The comfort is the danger as well. Write `visit_cake` with a small c, and it is never called, without a word. The general method runs, and the answer is simply wrong. And a subclass: for `NutCake(Cake)` this looks for `visit_NutCake` and **not** for `visit_Cake`, since the name knows nothing of inheritance. If you want that, go through `type(node).__mro__` and take the first name that fits. And if *every* kind needs an answer, let the general method raise an error."],
      c: ["warn","By name: a slip stays silent, and subclasses are not recognised."], on: ["pick"], o: {"mem":{"l":"By name","c":["NutCake is a Cake","looks for visit_NutCake","not found: generic_visit"],"hl":[2]}},
      f: [["pick","mem","good","looks for visit_NutCake"]], note: "getattr(self, f\"visit_{type(node).__name__}\", self.generic_visit)", m: ["NutCake is a Cake","looks for visit_NutCake","not found: generic_visit"] },
    { tag: "SOLUTION", n: "By type", h: "What does singledispatch do better?", 
      p: ["`functools.singledispatch` makes one function out of several. The main function is the answer for “anything else”, mostly a `TypeError`. Then you register one version per type: `@vat.register`, `def _(x: Cake): …`. On calling, Python looks at the type of the *first* argument and takes the version that fits best. Here inheritance counts: a `NutCake` without a version of its own gets the one for `Cake`. And it remembers its choice, so looking up is quick.",
          "The great advantage: it is **open**. Somebody else can write `vat.register(Pretzel)` in *their* file, without touching yours or the class `Pretzel`. So in a way both directions of the table are possible: new questions as new functions, and new kinds registered from outside. The price is that the versions may be scattered over the whole program. For methods there is `singledispatchmethod`. And note: only the type decides, never the value, and only that of one argument."],
      c: ["key","One function per question, one version per type, inheritance included, and open for strangers."], on: ["pick"], o: {"mem":{"l":"By type","c":["vat(NutCake())","no version of its own","takes the one for Cake: 18 percent"],"hl":[2]}},
      f: [["pick","mem","good","no version of its own"]], note: "@singledispatch\\ndef vat(x): raise TypeError(type(x))\\n@vat.register\\ndef _(x: Cake): …", m: ["vat(NutCake())","no version of its own","takes the one for Cake: 18 percent"] },
    { tag: "SOLUTION", n: "By pattern", h: "When is match the best?", 
      p: ["Third way: the whole question in one function with `match`. `case Bread(price=p): return p * 5 / 100`, `case Cake(price=p): …`, `case Basket(items=items): return sum(map(vat, items))`. Everything about one question can be seen at one glance, without jumping. And only this form can look *into* the thing as well: `case Basket(items=[])` for the empty basket, `case Cake(nuts=True)` for just those.",
          "So that no kind is forgotten, write the kinds down as a type, `type Item = Bread | Cake | Basket`, and end with `case _: assert_never(x)`. When the pretzel is added to `Item`, the type checker shows you **every** place where it is missing, before the program runs. That is the comfort of the abstract visitor class, without a class. It is closed in return: a stranger cannot add anything from outside. For your own, settled kinds it is the best form in Python."],
      c: ["key","Own, settled kinds: one function with `match` and `assert_never` at the end."], on: ["pick"], o: {"mem":{"l":"By pattern","c":["Pretzel is added to Item","assert_never","the type checker lists all functions without a pretzel"],"hl":[2]}},
      f: [["pick","mem","good","assert_never"]], note: "match x:\\n    case Basket(items=[]): return 0\\n    case _: assert_never(x)", m: ["Pretzel is added to Item","assert_never","the type checker lists all functions without a pretzel"],
      table: [["Way","Strangers can add kinds","Forgotten kind"],["by name","yes, by subclassing","silent"],["singledispatch","yes, register","TypeError when running"],["match + assert_never","no","found by the type checker"]], hub: [["java","pattern-matching"]] },
    { tag: "PROBLEM", n: "The cake in the basket", h: "Who goes on to the children?", 
      p: ["Somebody searches for nuts: `visit_Cake` notes each cake with nuts. It works on the shelf. In a basket it finds nothing at all. Or the reverse, with `ast`: you write `visit_FunctionDef` to collect functions, and the functions *within* functions are missing. The reason is the same in both cases: as soon as you write a method for a kind, **you** are responsible for its children. The general method would have gone on, but now it is no longer called.",
          "So: in every method for a kind that has children, call `self.generic_visit(node)`. *Where* you call it decides the order: before your own work, and the inside comes first, as when calculating a sum; after it, and the outside comes first, as when printing. And for very deep trees: each level is a call, and at about a thousand Python stops. Then you need a stack of your own, or you walk through with `ast.walk`, which gives all nodes one after another, but does not tell you where you are."],
      c: ["warn","Whoever writes `visit_X` must go on to the children. Otherwise everything inside X is missing."], bad: ["tree"], o: {"mem":{"l":"The cake in the basket","c":["basket(cake with nuts)","visit_Basket without generic_visit","“no nuts”: dangerous"],"hl":[2]}},
      f: [["tree","mem","bad","visit_Basket without generic_visit"]], note: "def visit_Basket(self, b): self.count += 1; self.generic_visit(b)", m: ["basket(cake with nuts)","visit_Basket without generic_visit","“no nuts”: dangerous"] },
    { tag: "CONCEPT", n: "The visitor’s notebook", h: "What does it remember on its way?", 
      p: ["Some questions need a memory: count the cakes; note how *deep* you are; print with the right indentation; know in which function you stand. A plain function would have to pass all this along as parameters, and that gets long. Here the class form pays: the visitor has fields, `self.count`, `self.depth`, and all its methods can see them. That is the one good reason to write a visitor class in Python instead of a function.",
          "Two rules go with it. A **fresh** visitor for each walk: whoever uses the same one twice goes on counting. Best hide it in a function, `def count_cakes(shelf): v = Counter(); v.visit(shelf); return v.count`, then nobody can do it wrong. And what you set on the way *in* must be reset on the way *out*, even after an error: `self.depth += 1`, `try: … finally: self.depth -= 1`. Otherwise everything that follows stands at the wrong depth."],
      c: ["key","Memory on the way: a class. A new one per walk, and on the way out put everything back."], on: ["ask"], o: {"mem":{"l":"The visitor’s notebook","c":["v.visit(shelf) twice","3, then 6","a fresh visitor each time: 3 and 3"],"hl":[2]}},
      f: [["ask","mem","good","3, then 6"]], note: "self.depth += 1\\ntry: self.generic_visit(node)\\nfinally: self.depth -= 1", m: ["v.visit(shelf) twice","3, then 6","a fresh visitor each time: 3 and 3"] },
    { tag: "SOLUTION", n: "Rebuild, not repaint", h: "Can a visitor change the tree?", 
      p: ["“Make all cakes ten percent cheaper, also those in the baskets.” If the visitor changes the things themselves, then yesterday’s offer, which refers to the same cakes, changes with them. Better: the visitor **returns** something for each node, either the same node, if nothing is to be done, or a new one. The basket is built anew from what its children return. What has not changed is shared, as you know from the lesson on Memento.",
          "In the standard library this is `ast.NodeTransformer`: what your method returns takes the place of the old node, and `None` **removes** it. Hence the classic slip: a forgotten `return node` deletes a part of the program. It works on the tree itself, by the way, and after it `ast.fix_missing_locations` adds the line numbers to new nodes. In this way pytest rewrites your `assert` so that it can show both values."],
      c: ["key","Return a new node instead of changing the old one. And never forget the `return`."], on: ["tree"], o: {"mem":{"l":"Rebuild, not repaint","c":["basket[bread, cake 20]","rebuild(…)","basket[the same bread, cake 18]"],"hl":[2]}},
      f: [["tree","mem","good","rebuild(…)"]], note: "def visit_Cake(self, c): return replace(c, price=c.price * 9 // 10)", m: ["basket[bread, cake 20]","rebuild(…)","basket[the same bread, cake 18]"] },
    { tag: "CASE", n: "Your own rule for your code", h: "How do you write a lint rule in 15 lines?", 
      p: ["This is the finest use of it in everyday life. Your team has agreed: no `print` in the program, no mutable default values, no bare `except:`. Searching with text does not work, as the word `print` stands in comments and strings too. `ast.parse(source)` makes a tree of the program, and a `NodeVisitor` goes through it: `visit_Call` sees each call, `visit_FunctionDef` each function with its default values, `visit_ExceptHandler` each `except`. Each node knows its line, `node.lineno`.",
          "Fifteen lines, and the rule runs in your tests. flake8, pylint and many a tool of a company are built just like this. If you would like to *repair* as well, mind that `ast` throws away comments and formatting; `ast.unparse` writes correct but different-looking code. Tools that change your files, like LibCST, therefore keep a tree with every space in it. For questions alone, `ast` is all you need."],
      c: ["key","`ast.parse` plus a `NodeVisitor`: rules about code, without being fooled by text."], on: ["tree"], o: {"mem":{"l":"Your own rule for your code","c":["# print me","text search: a hit","visit_Call: no call, no hit"],"hl":[2]}},
      f: [["tree","mem","good","text search: a hit"]], note: "class Rules(ast.NodeVisitor):\\n    def visit_Call(self, node): …", m: ["# print me","text search: a hit","visit_Call: no call, no hit"] },
    { tag: "CASE", n: "Who comes to visit", h: "Where does the pattern do its work?", 
      p: ["Everywhere where there is a tree with settled kinds. SQLAlchemy builds a tree from `select(User).where(…)`, and a compiler visits it with `visit_select`, `visit_column`; for PostgreSQL and SQLite there is one visitor each, and so the same query becomes two texts. Sphinx visits a document and writes HTML, LaTeX or a manual page. mypy visits your program and calculates types. Each time there is **one tree and many questions**.",
          "Smaller, and closer to you: `json.dumps(default=…)` asks for a version for unknown types, a good place for `singledispatch`. `copyreg` and `pprint` keep a table from type to function. The interpreter for Rosa’s rule from an earlier lesson had three questions to one tree: calculate, which fields, SQL. And in programs with AI the answer of a model is a list of parts, text, tool call, thinking, and each display, log and bill is one more visitor."],
      c: ["key","One tree, many questions: SQL per database, HTML or PDF, types, costs."], on: ["pick"], o: {"mem":{"l":"Who comes to visit","c":["select(User).where(…)","visitor for PostgreSQL","visitor for SQLite: same tree, another text"],"hl":[2]}},
      f: [["pick","mem","good","visitor for PostgreSQL"]], note: "visit_select · visit_column · visit_binary", m: ["select(User).where(…)","visitor for PostgreSQL","visitor for SQLite: same tree, another text"] },
    { tag: "INTERVIEW", n: "The feared question", h: "How do you explain Visitor in two minutes?", 
      p: ["Begin with the table: kinds down, questions across. “Visitor cuts by questions. That pays if the kinds are settled and questions keep coming.” Then the mechanism: `accept` and `visit` are two calls, because two types decide, and that is double dispatch. Then the sentence that makes the difference: “In Python I do not need `accept`. I take `match` with `assert_never` for my own kinds, `singledispatch` if others are to add some, and a `NodeVisitor` class if I need a memory on the way.”",
          "Name the price yourself: a new kind touches all visitors, and the things have to show their insides so that strangers can work with them. The neighbours: **Iterator** delivers the things one after the other, Visitor does something different *depending on the kind*; they are often used together. **Interpreter** has one fixed question inside the nodes. **Composite** is the tree that is visited. And if there is just one question and two kinds, write an `if` and go home."],
      c: ["key","Table, double dispatch, and then: “in Python mostly without accept”."], on: ["ask"], o: {"mem":{"l":"The feared question","c":["1 question, 2 kinds: if","own settled kinds: match","open to strangers: singledispatch"],"hl":[2]}},
      f: [["ask","mem","good","own settled kinds: match"]], note: "the cut matters: by kind, or by question?", m: ["1 question, 2 kinds: if","own settled kinds: match","open to strangers: singledispatch"] },
    { tag: "RECAP", n: "The shelf has not noticed", h: "What remains of all the patterns?", 
      p: ["Settled kinds and growing questions: put each question in one place. By name, by type or by pattern, and mind three things: a forgotten kind must be loud, children must be visited, and a memory belongs to one walk only. The auditor has gone, VAT, nuts and labels are done, and the breads have noticed nothing of it. That was the last of the 23 classic patterns.",
          "Look back for a moment, for they have one thing in common: each of them finds **what varies** and puts it into a place of its own. The way: Strategy. The state: State. The listeners: Observer. The steps: Template Method. The request: Command. The question: Visitor. In Python this place is often a function, a dictionary or a generator, and then nobody sees the pattern any more. That is no loss. You need not build all 23. You should recognise what varies in front of you, and what may stay as it is."],
      c: ["key","Ask first: what varies here? The name of the pattern comes afterwards, if at all."], on: ["shelf"], o: {"mem":{"l":"The shelf has not noticed","c":["what varies?","give it a place of its own","often a function is enough"],"hl":[2]}},
      f: [["shelf","mem","good","give it a place of its own"]], note: "kinds settled + questions growing = Visitor", m: ["what varies?","give it a place of its own","often a function is enough"],
      table: [["What varies","Pattern","Often in Python"],["the way to do it","Strategy","a function"],["who wants to know","Observer","a list of functions"],["what is allowed now","State","a table"],["the question","Visitor","match, singledispatch"]] },
  ],
  code: { title: 'PYTHON', name: "shelf.py", src: `from abc import ABC, abstractmethod
from dataclasses import dataclass, replace
from functools import singledispatch
from typing import assert_never

@dataclass(frozen=True)
class Bread: name: str; price: int
@dataclass(frozen=True)
class Cake: name: str; price: int; nuts: bool = False
@dataclass(frozen=True)
class Basket: items: tuple
type Item = Bread | Cake | Basket
shelf = Basket((Bread("rye", 100), Cake("plum", 200), Basket((Cake("walnut", 300, True), Basket(())))))

# 1. one question = one function with match; the kinds are our own and settled
def vat(x: Item) -> int:
    match x:
        case Bread(price=p): return p * 5 // 100
        case Cake(price=p): return p * 18 // 100
        case Basket(items=items): return sum(map(vat, items))
        case _: assert_never(x)
def nuts(x: Item) -> list:
    match x:
        case Cake(name=n, nuts=True): return [n]
        case Basket(items=items): return [n for i in items for n in nuts(i)]
        case Bread() | Cake(): return []
        case _: assert_never(x)
def cheaper(x: Item) -> Item:                # rebuild, and share what has not changed
    match x:
        case Cake(): return replace(x, price=x.price * 9 // 10)
        case Basket(items=items): return Basket(tuple(map(cheaper, items)))
        case _: return x
print("VAT:", vat(shelf), "| nuts:", nuts(shelf))
sale = cheaper(shelf)
print("plum:", shelf.items[1].price, "->", sale.items[1].price, "| same bread:", sale.items[0] is shelf.items[0])

# 2. open for strangers: singledispatch
@singledispatch
def label(x): raise TypeError(f"no label for {type(x).__name__}")
@label.register
def _(x: Bread): return f"{x.name} bread"
@label.register
def _(x: Cake): return f"{x.name} cake"
@label.register
def _(x: Basket): return "[" + ", ".join(map(label, x.items)) + "]"
class NutCake(Cake): pass                    # no version of its own: takes the one for Cake
class Pretzel: pass
print(label(shelf), "|", label(NutCake("almond", 250)))
try: label(Pretzel())
except TypeError as e: print(e)
label.register(Pretzel, lambda x: "pretzel") # from another file, nothing was touched
print(label(Pretzel()))

# 3. the classic form: two calls, and a forgotten kind is reported
class Visitor(ABC):
    @abstractmethod
    def visit_bread(self, b): ...
    @abstractmethod
    def visit_cake(self, c): ...
class Guest:
    def accept(self, v): return v.visit_cake(self)          # "I am a cake"
class Count(Visitor):
    def visit_bread(self, b): return "a bread"
    def visit_cake(self, c): return "a cake"
class Half(Visitor):
    def visit_bread(self, b): return "a bread"
print(Guest().accept(Count()))
try: Half()
except TypeError as e: print("visit_cake" in str(e), "- this visitor is not finished")`, out: `VAT: 95 | nuts: ['walnut']
plum: 200 -> 180 | same bread: True
[rye bread, plum cake, [walnut cake, []]] | almond cake
no label for Pretzel
pretzel
a cake
True - this visitor is not finished
` },
  codes: [{ title: 'PYTHON', name: "lint.py", src: `import ast

SOURCE = '''
# print me: only a comment
def order(items=[], note="print this"):
    def inner():
        print(note)
    try:
        inner()
    except:
        pass
async def later(x={}): return x
'''

class Rules(ast.NodeVisitor):
    def __init__(self): self.found, self.inside = [], []
    def add(self, node, text): self.found.append((node.lineno, ".".join(self.inside) or "-", text))
    def visit_Call(self, node):
        if isinstance(node.func, ast.Name) and node.func.id == "print": self.add(node, "print call")
        self.generic_visit(node)                     # go on: print(print(1))
    def visit_FunctionDef(self, node):
        for d in node.args.defaults + [d for d in node.args.kw_defaults if d]:
            if isinstance(d, (ast.List, ast.Dict, ast.Set)): self.add(d, f"mutable default in {node.name}")
        self.inside.append(node.name)                # the notebook: where am I?
        try: self.generic_visit(node)
        finally: self.inside.pop()                   # and put it back
    visit_AsyncFunctionDef = visit_FunctionDef
    def visit_ExceptHandler(self, node):
        if node.type is None: self.add(node, "bare except")
        self.generic_visit(node)

def check(source):                                   # a fresh visitor for each walk
    rules = Rules()
    rules.visit(ast.parse(source))
    return sorted(rules.found)
for line, where, text in check(SOURCE): print(f"line {line}: {text:25} in {where}")
print("text search finds", SOURCE.count("print"), "times 'print', the tree 1 call")

class Names(ast.NodeVisitor):
    def __init__(self, go_on): self.go_on, self.names = go_on, []
    def visit_FunctionDef(self, node):
        self.names.append(node.name)
        if self.go_on: self.generic_visit(node)
for go_on in (False, True):
    v = Names(go_on); v.visit(ast.parse(SOURCE)); print("goes on to the children:", go_on, v.names)

class Double(ast.NodeTransformer):                   # what is returned takes the place of the node
    def visit_Constant(self, node): return ast.copy_location(ast.Constant(node.value * 2), node)
class Forgetful(ast.NodeTransformer):
    def visit_Expr(self, node): print("  saw line", node.lineno)   # no return: the node is deleted
print(ast.unparse(Double().visit(ast.parse("x = 1 + y * 21"))))
print(repr(ast.unparse(Forgetful().visit(ast.parse("start()\\nx = 1")))))`, out: `line 3: mutable default in order  in -
line 5: print call                in order.inner
line 8: bare except               in order
line 10: mutable default in later  in -
text search finds 3 times 'print', the tree 1 call
goes on to the children: False ['order']
goes on to the children: True ['order', 'inner']
x = 2 + y * 42
  saw line 1
'x = 1'
` }, { title: 'PYTHON', name: "by_name.py", src: `class Cake: pass
class NutCake(Cake): pass
class Bread: pass

class ByName:                                # how ast.NodeVisitor chooses
    def visit(self, x): return getattr(self, f"visit_{type(x).__name__}", self.generic_visit)(x)
    def generic_visit(self, x): return f"? ({type(x).__name__})"
class ByMro(ByName):                         # and how inheritance would count as well
    def visit(self, x):
        for cls in type(x).__mro__:
            if f := getattr(self, f"visit_{cls.__name__}", None): return f(x)
        raise TypeError(f"no answer for {type(x).__name__}")      # loud instead of silent
def answers(base):
    class Tax(base):
        def visit_Cake(self, x): return "18 %"
        def visit_bread(self, x): return "5 %"                    # a slip: small b
    return Tax()
for base in (ByName, ByMro):
    tax, out = answers(base), []
    for x in (Cake(), NutCake(), Bread()):
        try: out.append(tax.visit(x))
        except TypeError as e: out.append(str(e))
    print(f"{base.__name__:7}", out)

class Depth:                                 # a notebook, and a fresh one for each walk
    def __init__(self): self.now = self.most = self.things = 0
    def visit(self, x):
        if not isinstance(x, list): self.things += 1; return
        self.now += 1; self.most = max(self.most, self.now)
        try:
            for child in x: self.visit(child)
        finally: self.now -= 1
tree = ["rye", ["plum", ["walnut"]], "oat"]
v = Depth()
v.visit(tree); first = v.things
v.visit(tree); print("used twice:", first, v.things, "| depth", v.most, "| back at", v.now)`, out: `ByName  ['18 %', '? (NutCake)', '? (Bread)']
ByMro   ['18 %', '18 %', 'no answer for Bread']
used twice: 4 8 | depth 3 | back at 0
` }],
  quiz: [["When does Visitor pay?",["New kinds keep arriving","The kinds are settled and new questions keep arriving","There is one question and two kinds"],1,"A new question is one new function; a new kind would touch all visitors."],["You write `visit_FunctionDef` in a `NodeVisitor`, and nested functions are missing. Why?",["ast does not know them","`generic_visit` is not called, so the children are not visited","They have no name"],1,"Whoever writes a method for a kind is responsible for its children."],["A `NodeTransformer` method forgets its `return`. What happens?",["Nothing","The node is removed","A TypeError"],1,"What is returned takes the place of the node, and None means: delete."]],
  cheat: ["Table kinds × questions: rows = methods in classes, columns = Visitor.","Classic: `accept` calls `visitor.visit_cake(self)`: double dispatch.","Own, settled kinds: `match` + `assert_never`. Open for others: `singledispatch`.","By name (`visit_X`): a slip stays silent, subclasses are not recognised.","Children: call `generic_visit`, or everything inside is missing.","Memory on the way: a class, a fresh one per walk, reset with `finally`.","Transformer: return the node; no `return` deletes it.","Lint rule: `ast.parse` + `NodeVisitor`."],
}),
/* == end dp-visitor == */
/* == dp-template-method == */
'dp-template-method': lesson({
  min: 38,
  learn: ["Keep the order fixed and open single gaps","Tell steps that must from steps that may","Protect the frame, and make a forgotten super() impossible","See why base classes are fragile","Build the same with functions and with `with`","Recognise frameworks that call you"],
  met: ["Input", "Operation", "Result"],
  boxes: [["card","The card","doc","the order, always the same"],["gaps","The gaps","grid","what each bread fills in"],["rye","Rye","flag","one way to fill them"],["frame","The frame","shield","starts and tidies up"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The card on the wall", h: "What must nobody change?", 
      p: ["On the wall of the bakery hangs a card: *mix, rest, shape, bake, turn off the oven*. It is right for rye, for wheat and for every bread to come. What differs is small: rye rests for twelve hours, wheat for two; wheat gets seeds on top, rye gets nothing. A new helper needs to know only these little things. That one must rest, and that the oven is turned off at the end, is on the card and is not theirs to decide.",
          "In the last lesson we exchanged a *whole* way, and each one was free to do anything. Here it is the other way round: the **order** is the valuable part, and only single gaps in it are open. Writing the order down once, and letting others fill the gaps, is called **Template Method**. You have been inside one often: whoever writes a test with `setUp` and `test_…` fills in the gaps of a card that hangs in `unittest`."],
      c: ["key","The order stands at one place and is fixed. Only marked gaps are open."], on: ["card"], o: {"mem":{"l":"The card on the wall","c":["mix, rest, shape, bake, oven off","rye: rest 12 h","wheat: rest 2 h, seeds on top"],"hl":[2]}},
      f: [["card","mem","good","rye: rest 12 h"]], note: "def make(self): self.mix(); self.rest(); self.shape(); self.bake()", m: ["mix, rest, shape, bake, oven off","rye: rest 12 h","wheat: rest 2 h, seeds on top"] },
    { tag: "PROBLEM", n: "Three copies of one evening", h: "How does such a card come about?", 
      p: ["Every evening three scripts read the lists of the suppliers. The first one was written in March: fetch the file, read the lines, check them, store them, move the file away. In April somebody copied it for the second supplier and changed the reading. In June came the third copy. Then it turned out that an *empty* file wipes out the whole stock, and somebody repaired that, in the copy in which it had happened.",
          "Now the three differ in two manners: where they **must** (one is CSV, one JSON) and where they **happen to**, because a repair has reached only one of them. Looking at them, nobody can tell which is which. This is the real damage done by copying. So put the three side by side, mark what is equal, and pull it out: what is left over are the gaps. Do it at the third copy, not at the first one, for before that you do not know where the gaps are."],
      c: ["warn","In copies nobody can see which difference is intended and which is a forgotten repair."], bad: ["card"], o: {"mem":{"l":"Three copies of one evening","c":["3 scripts, 5 steps each","a repair in one of them","2 still wipe out the stock"],"hl":[2]}},
      f: [["card","mem","bad","a repair in one of them"]], note: "diff import_a.py import_b.py", m: ["3 scripts, 5 steps each","a repair in one of them","2 still wipe out the stock"] },
    { tag: "CONCEPT", n: "The frame and the gaps", h: "How is it written?", 
      p: ["A base class has *one* method which everybody calls, `run()`. It is the card: it calls the steps in the right order and contains no details itself. The steps are methods of their own, `self.parse(raw)`, `self.check(row)`. The subclass fills in the steps and never touches `run()`. Since `self` is the subclass, Python finds *its* `parse`, although the call stands in the base class. That is all the magic there is.",
          "So read such a class in two parts. From outside there is `run()`, and nothing else is to be called. From below there are the gaps, and nothing else is to be filled in. Give the gaps names with an underscore, `_parse`, as a sign: “only for subclasses, not for callers”. And write into the docstring of the class which gaps there are, what comes in, what must go out, and when they are called. This text *is* the interface; without it everyone has to read the code of the frame."],
      c: ["key","One method for callers, which holds the order. Small methods for subclasses, which fill the gaps."], on: ["gaps"], o: {"mem":{"l":"The frame and the gaps","c":["RyeList().run(raw)","run() in the base calls self._parse","found in RyeList"],"hl":[2]}},
      f: [["gaps","mem","good","run() in the base calls self._parse"]], note: "class Importer(ABC):\\n    def run(self, raw): rows = [r for r in self._parse(raw) if self._check(r)]; …", m: ["RyeList().run(raw)","run() in the base calls self._parse","found in RyeList"], hub: [["java","dp-template-method"]] },
    { tag: "THEORY", n: "Don’t call us", h: "Who calls whom?", 
      p: ["With a library *you* are in charge: your program calls `json.loads`, when and how it likes. In a frame it is the reverse: you write `_parse`, and somebody else calls it, at a time that they decide. This is called **inversion of control**, or more cheerfully the Hollywood principle: “Don’t call us, we’ll call you.” It is the line between a library and a **framework**. What you gain is that somebody else has thought about the order, the errors and the tidying up.",
          "The price: you no longer read your program from top to bottom. “Why is my method not being called?” is the typical question, and the answer stands in code that you have not written. Mostly it is a slip: `_prase` instead of `_parse`, and the base class calmly goes on with its own version. Since Python 3.12 there is `@override` from `typing` for this: the type checker then reports if there is nothing above it to be replaced."],
      c: ["key","Library: you call it. Frame: it calls you, and your slip in a name stays silent."], on: ["card"], o: {"mem":{"l":"Don’t call us","c":["def _prase(self, raw)","never called, no error","@override: the checker reports it"],"hl":[2]}},
      f: [["card","mem","good","never called, no error"]], note: "from typing import override", m: ["def _prase(self, raw)","never called, no error","@override: the checker reports it"] },
    { tag: "SOLUTION", n: "Must and may", h: "Which gaps have a floor?", 
      p: ["There are two kinds of gaps, and one should see the difference. Some **must** be filled in, since there is no sensible answer without the subclass: how is this file read? Make these abstract, `@abstractmethod`. Then even `Importer()` is a `TypeError`, *before* anything has been fetched, and the message names the missing step. Others **may** be filled in, and do something harmless otherwise: `_check` says yes to all, `_finished` does nothing. They are called *hooks*.",
          "Few must, some may: that is a friendly frame. If each subclass has to fill in nine steps, then the frame has no content, and the work lies with the others. Add a hook only when somebody *needs* it, for each one is a promise: once out in the world, its name, its arguments and its moment must stay as they are. And `raise NotImplementedError` instead of `@abstractmethod`? That one is noticed only in the middle of the night, when the step is reached."],
      c: ["key","Must: `@abstractmethod`, reported at once. May: a hook that does something harmless."], on: ["gaps"], o: {"mem":{"l":"Must and may","c":["class Broken(Importer): pass","Broken()","TypeError: … without an implementation for abstract method '_parse'"],"hl":[2]}},
      f: [["gaps","mem","good","Broken()"]], note: "@abstractmethod\\ndef _parse(self, raw): …     def _check(self, row): return True", m: ["class Broken(Importer): pass","Broken()","TypeError: … without an implementation for abstract method '_parse'"],
      table: [["Gap","In the base class","If forgotten"],["must","@abstractmethod","TypeError when creating it"],["may (hook)","a harmless default","the default runs"],["NotImplementedError","raise …","found only when it runs"]] },
    { tag: "PROBLEM", n: "The forgotten super()", h: "Who sweeps the floor?", 
      p: ["The base class opens a connection in `start()`. A subclass wants to do something there too, and overrides `start()`. It should call `super().start()` first, and it forgets that. Now the connection is missing, and the error appears forty lines later, as `None has no attribute 'execute'`. A rule that says “always remember to call super” is not a rule, but a trap with a notice on it. In `unittest` it has been catching people for twenty years.",
          "The remedy lies with the frame: do not let the subclass override something that *has to* happen. Divide the step into two: the base does its own work in `run()`, and **then** calls an *empty* hook, `self._started()`. Overriding the empty hook can destroy nothing, and there is nothing to forget. The same thing at the end. Whenever you write “do not forget super()” into a docstring, there is a gap in the wrong place."],
      c: ["warn","If overriding needs a super() call, somebody will forget it. Offer an empty hook beside it."], bad: ["rye"], o: {"mem":{"l":"The forgotten super()","c":["def start(self): self.log = [] (no super)","no connection","error forty lines later"],"hl":[2]}},
      f: [["rye","mem","bad","no connection"]], note: "def run(self): self._open(); self._started(); …     # _started() is empty", m: ["def start(self): self.log = [] (no super)","no connection","error forty lines later"] },
    { tag: "SOLUTION", n: "The oven goes off", h: "What does the frame guarantee?", 
      p: ["The best of the pattern is what the subclass *cannot* forget. The file is moved away, the connection closed, the time noted, even if the reading fails: `try … finally` stands **once**, in `run()`. Every subclass that will ever be written gets it for nothing. This is the place for rules which hold for all: an empty list wipes out nothing, more than ten percent of faulty rows stop the import. Such rules are the real reason for the frame.",
          "How do you prevent somebody from overriding `run()` itself? `@final` from `typing` is a sign for the type checker; Python itself ignores it when running. If you want to be strict, use `__init_subclass__`: it is called for each new subclass, and it can look whether `\"run\" in cls.__dict__` and raise a `TypeError` on import. Mostly `@final` and a friendly sentence are enough: it is a matter of mistakes, not of malice."],
      c: ["key","What must always happen stands in the frame, once, with `finally`."], on: ["frame"], o: {"mem":{"l":"The oven goes off","c":["_parse raises an error","finally: file closed, time noted","no subclass had to think of it"],"hl":[2]}},
      f: [["frame","mem","good","finally: file closed, time noted"]], note: "@final\\ndef run(self, raw): …", m: ["_parse raises an error","finally: file closed, time noted","no subclass had to think of it"] },
    { tag: "PROBLEM", n: "The floor moves", h: "Why are base classes called fragile?", 
      p: ["In version 2 of the frame somebody has a good idea: `_check` is now called *before* the cleaning instead of after it. All the tests of the frame are green. But one subclass relied on seeing clean rows in `_check`, and now it lets half of them fall through. Another subclass has had a method `_report` of its own for a year, and the new frame introduces a hook with exactly that name. From now on it is called by the frame, with other arguments.",
          "This is called the **fragile base class**: subclasses depend on things that nobody wrote down, on order, on names, on who calls whom. The more hooks, the worse. So a few rules. Hooks get data as *arguments* and return something, instead of both writing into `self`. Few hooks, with unusual names. Write down the order as a promise, and test the frame with a subclass that notes the sequence of calls. Then a change like the one above turns a test red."],
      c: ["warn","Subclasses depend on the order of calls, even if nobody has promised it."], bad: ["frame"], o: {"mem":{"l":"The floor moves","c":["v2 calls _check before _clean","all tests of the frame are green","a subclass loses half of its rows"],"hl":[2]}},
      f: [["frame","mem","bad","all tests of the frame are green"]], note: "assert calls == [\"parse\", \"clean\", \"check\", \"store\"]", m: ["v2 calls _check before _clean","all tests of the frame are green","a subclass loses half of its rows"] },
    { tag: "SOLUTION", n: "Gaps without inheritance", h: "Do you need a class at all?", 
      p: ["If a frame has one or two gaps, then it is a **function with functions as parameters**: `def run_import(raw, parse, check=lambda row: True)`. `parse` has no default, so it *must* be given; `check` has one, so it *may*. The same difference as before, and it can be read in the signature. The order stands at one place, `finally` too, nobody can override the frame, and no name can collide. In a test you hand in two lambdas.",
          "Is that now Strategy? For each single gap, yes. For the whole it is still the same idea: the order is fixed, gaps are open. In Python this form is mostly the better one. The class pays if there are many gaps that belong together, if the steps **share** something, such as an open connection, or if the subclasses build upon one another. With five functions as parameters, where three always belong together, you have invented the class again, only without its name."],
      c: ["key","One or two gaps: a function that takes functions. Required and optional can be seen in the signature."], on: ["gaps"], o: {"mem":{"l":"Gaps without inheritance","c":["run_import(raw, parse=json.loads)","no class, no super(), nothing to override","the same frame"],"hl":[2]}},
      f: [["gaps","mem","good","no class, no super(), nothing to override"]], note: "def run_import(raw, parse, check=lambda row: True): …", m: ["run_import(raw, parse=json.loads)","no class, no super(), nothing to override","the same frame"] },
    { tag: "SOLUTION", n: "The frame around your block", h: "What if the gap is a whole piece of program?", 
      p: ["Sometimes only the edge is fixed: open before, close afterwards, and in between *anything*. For this Python has a form of its own, and you know it: `with`. `with transaction(db):` is a template method whose single gap is your indented block. With `@contextmanager` you write it in one piece: everything before `yield` is the beginning, everything after it the end, and the **yield itself is the gap**.",
          "Compare the three forms. With the class your code sits in methods, and it gets its data through `self`. With the function it sits in functions that you hand in. With `with` it simply stands there, can see all local variables, can `return`, and can be read from top to bottom. So if only the beginning and the end are fixed, take `with`. What it cannot do: call the gap several times or not at all. For “try it three times” you need a function or a decorator, since the block runs exactly once."],
      c: ["key","Only beginning and end fixed? Then `with`: your block is the gap."], on: ["frame"], o: {"mem":{"l":"The frame around your block","c":["with transaction(db):","begin · your block · commit or rollback","yield is the gap"],"hl":[2]}},
      f: [["frame","mem","good","begin · your block · commit or rollback"]], note: "@contextmanager\\ndef transaction(db): begin(); try: yield …", m: ["with transaction(db):","begin · your block · commit or rollback","yield is the gap"],
      table: [["Form","The gap is","Good when"],["class","a method","many gaps that share something"],["function","a parameter","one or two gaps"],["with","your block","only beginning and end are fixed"]] },
    { tag: "CASE", n: "Two methods in, five out", h: "What does collections.abc give you?", 
      p: ["Write a class `Playlist` with `__getitem__` and `__len__`, and inherit from `collections.abc.Sequence`. Now it can do `in`, `for`, `reversed()`, `.index()` and `.count()`, and you have written none of it. These five are template methods: `index` goes through the positions and calls *your* `self[i]`. With `MutableMapping` you fill in five methods, and get `update`, `pop`, `setdefault`, `get`, `items` and more as a present.",
          "This shows how a *good* frame looks: few required gaps, small and clearly described, and a lot comes back. It shows the limits as well. The gifts know nothing of your insides: `in` asks one position after the other, although perhaps you have a set that would know it at once. Then override `__contains__` too, for speed; the result stays the same. `functools.total_ordering` has the same idea: you give `__eq__` and `__lt__`, and it makes the other three."],
      c: ["key","A good frame: two small gaps to fill, five methods in return."], on: ["rye"], o: {"mem":{"l":"Two methods in, five out","c":["__getitem__ + __len__","Sequence","in, iter, reversed, index, count"],"hl":[2]}},
      f: [["rye","mem","good","Sequence"]], note: "class Playlist(Sequence): …", m: ["__getitem__ + __len__","Sequence","in, iter, reversed, index, count"] },
    { tag: "CASE", n: "They call you", h: "Which frames do you fill in already?", 
      p: ["`unittest` calls `setUp`, your test, `tearDown`, for each test anew and even if it fails. `threading.Thread`: you fill in `run()`, but you call `start()`, and whoever calls `run()` directly has no new thread, a popular question. `html.parser.HTMLParser` goes through the page and calls `handle_starttag`. `json.JSONEncoder` calls `default` for what it does not know. `logging.Formatter`, `ast.NodeVisitor`, `http.server`: everywhere the same pattern.",
          "In Django’s class-based views `dispatch()` calls your `get` or `post`, and between them stand hooks like `get_queryset`. In PyTorch you write `forward()`, but you call `model(x)`, for the frame around it does more than your step. pytest went the other way: no base class, but functions and *fixtures* with `yield`, which are a frame as in the last step. Ask each time: which method do I **fill in**, and which one do I **call**? It is almost never the same one."],
      c: ["key","Fill in `run`, call `start`. Fill in `forward`, call `model(x)`. Never confuse the two."], on: ["card"], o: {"mem":{"l":"They call you","c":["t.run()","runs in the same thread","t.start() calls run() in a new one"],"hl":[2]}},
      f: [["card","mem","good","runs in the same thread"]], note: "class Job(Thread):\\n    def run(self): …     Job().start()", m: ["t.run()","runs in the same thread","t.start() calls run() in a new one"] },
    { tag: "TRADE-OFF", n: "Three times four", h: "When does inheritance burst?", 
      p: ["Importers for CSV, JSON and XML, three classes. Now the result should go into the database, into a file, by mail or to a screen: four goals. As subclasses that makes `CsvToDatabase`, `CsvToFile`, … **twelve** classes, and with the fourth format sixteen. Inheritance has *one* axis. If two things vary independently of each other, then one of them must be handed in from outside: `CsvImporter(target=Database())`. That makes 3 + 4.",
          "It is the same explosion you know from Bridge and Decorator. The sign is a class name with two properties in it. Another sign is a hook that is needed by only one subclass, or an `if isinstance(self, CsvImporter)` in the frame: then the frame knows its children, and the idea is upside down. And if a subclass overrides nearly *everything*, it does not fit this frame. Let it go, and write a function of its own. Not every similarity is a relationship."],
      c: ["warn","Two things that vary independently: one of them must be handed in, or the classes multiply."], bad: ["rye"], o: {"mem":{"l":"Three times four","c":["3 formats × 4 targets","12 subclasses","handed in: 3 + 4"],"hl":[2]}},
      f: [["rye","mem","bad","12 subclasses"]], note: "CsvImporter(target=Database())", m: ["3 formats × 4 targets","12 subclasses","handed in: 3 + 4"] },
    { tag: "INTERVIEW", n: "Frame or whole?", h: "Template Method or Strategy?", 
      p: ["Both take something exchangeable out of a procedure. **Template Method** uses inheritance: the frame stands in the base class, *single steps* are exchanged, and the choice is made when the class is written. **Strategy** uses composition: the *whole* way is handed in, while the program is running, and can be swapped. A **Factory Method** is often one of the gaps: “create the right parser”. And a frame with functions as parameters stands in the middle of both.",
          "A good answer names a preference: “In Python I begin with a function that takes functions, or with `with`. I take the base class when several steps belong together and share something, or when the framework expects it.” Then two details that show experience: what has to happen *always* stands in the frame with `finally`; and a hook is empty, so that nobody must think of `super()`. Name the weak spot yourself: the fragile base class, and that the order is a promise."],
      c: ["key","Template Method: single steps, by inheritance. Strategy: the whole way, handed in."], on: ["gaps"], o: {"mem":{"l":"Frame or whole?","c":["what varies?","single steps: a frame","the whole way: Strategy"],"hl":[2]}},
      f: [["gaps","mem","good","single steps: a frame"]], note: "run() calls self._parse()     vs.     run(parse)", m: ["what varies?","single steps: a frame","the whole way: Strategy"] },
    { tag: "RECAP", n: "The card hangs well", h: "What do you take along?", 
      p: ["The order stands at one place and is fixed, with `finally` for what must always happen. Required gaps are abstract, optional ones are empty hooks that need no `super()`. Few gaps, data as arguments, and the sequence is written down and tested. With one or two gaps a function that takes functions is better, and where only the edge is fixed, `with`. And never let two independent things vary by inheritance.",
          "The bread is in the shelf: rye, wheat, cakes, and baskets with several things in them. Now they come with questions. The tax office wants to know the VAT of each thing, the allergy list wants the nuts, and the label printer a text. Next week it will be the calories. Shall each bread learn a new method every week? The things do not change, but the questions do. How to add a new question *without* touching the breads is the last pattern of them all: **Visitor**."],
      c: ["key","Fix the order, open few gaps, and let the frame tidy up."], on: ["frame"], o: {"mem":{"l":"The card hangs well","c":["run(): open → gaps → finally: tidy up","rye fills in two gaps","nobody forgets the oven"],"hl":[2]}},
      f: [["frame","mem","good","rye fills in two gaps"]], note: "abstract = must · empty hook = may · final = frame", m: ["run(): open → gaps → finally: tidy up","rye fills in two gaps","nobody forgets the oven"],
      table: [["Trap","Remedy"],["super() forgotten","an empty hook beside it"],["_prase instead of _parse","@abstractmethod, @override"],["the order has changed","a test that notes the calls"],["3 × 4 classes","hand one axis in"]] },
  ],
  code: { title: 'PYTHON', name: "importer.py", src: `import csv, io, json
from abc import ABC, abstractmethod
from typing import final

class Importer(ABC):
    """Fill in _parse(raw) -> rows. You may fill in _check(row) -> bool and _finished(n)."""
    def __init__(self, store, log): self.store, self.log = store, log
    def __init_subclass__(cls, **kw):
        super().__init_subclass__(**kw)
        if "run" in cls.__dict__: raise TypeError(f"{cls.__name__}: run() is the frame, fill in the gaps")
    @final
    def run(self, raw):                           # the card: the order and the rules for all
        self.log.append("open")
        try:
            rows = list(self._parse(raw))
            good = [r for r in rows if self._check(r)]
            if not good: raise ValueError("nothing to import, the stock stays")
            self.store.clear(); self.store.update(good)
            self._finished(len(good))             # an empty hook: nothing to forget
            return f"{len(good)} of {len(rows)}"
        finally:
            self.log.append("close")              # always, for every subclass to come
    @abstractmethod
    def _parse(self, raw): ...                    # must
    def _check(self, row): return True            # may
    def _finished(self, n): pass                  # may

class CsvList(Importer):
    def _parse(self, raw): return [(name, int(n)) for name, n in csv.reader(io.StringIO(raw))]
class JsonList(Importer):
    def _parse(self, raw): return json.loads(raw).items()
    def _check(self, row): return row[1] > 0
    def _finished(self, n): self.log.append(f"told Amara about {n}")

stock, log = {"flour": 9}, []
print("csv :", CsvList(stock, log).run("flour,20\\nsalt,3\\n"), stock)
print("json:", JsonList(stock, log).run('{"flour": 25, "nuts": 0}'), stock)
for raw in ("", "flour,many"):
    try: CsvList(stock, log).run(raw)
    except ValueError as e: print("    ", e)
print("stock is still there:", stock)
print("opened", log.count("open"), "closed", log.count("close"), "|", [x for x in log if "told" in x])

class Broken(Importer): pass
try: Broken(stock, log)
except TypeError as e: print("_parse" in str(e), "- reported before anything runs")
try:
    class Clever(Importer):
        def run(self, raw): return "my way"
except TypeError as e: print(e)`, out: `csv : 2 of 2 {'flour': 20, 'salt': 3}
json: 1 of 2 {'flour': 25}
     nothing to import, the stock stays
     invalid literal for int() with base 10: 'many'
stock is still there: {'flour': 25}
opened 4 closed 4 | ['told Amara about 1']
True - reported before anything runs
Clever: run() is the frame, fill in the gaps
` },
  codes: [{ title: 'PYTHON', name: "three_frames.py", src: `import json
from collections.abc import Sequence
from contextlib import contextmanager

# 1. the frame as a function: required and optional gaps can be seen in the signature
def run_import(raw, parse, check=lambda row: True):
    try: return [row for row in parse(raw) if check(row)]
    finally: print("   tidied up")
print(run_import("[3, -1, 5]", json.loads, lambda n: n > 0))
print(run_import("rye oat", str.split))

# 2. only beginning and end are fixed: your block is the gap
@contextmanager
def transaction(log):
    log.append("begin")
    try: yield log
    except Exception: log.append("rollback"); raise
    else: log.append("commit")
for stock in (5, 0):
    log = []
    try:
        with transaction(log) as t:
            t.append(f"price {10 // stock}")
    except ZeroDivisionError: pass
    print("   ", log)

# 3. two gaps filled in, five methods in return
class Playlist(Sequence):
    def __init__(self, *songs): self.songs, self.asked = songs, 0
    def __getitem__(self, i): self.asked += 1; return self.songs[i]
    def __len__(self): return len(self.songs)
p = Playlist("So What", "Naima", "Gloria", "Naima")
print("Gloria" in p, p.index("Naima"), p.count("Naima"), list(reversed(p))[0])
p.asked = 0; "Gloria" in p
print("the gift asks one by one:", p.asked, "questions")

# the order of the calls is a promise, so test it
class Frame:
    def run(self, row):
        if self._check(row):                     # somebody has moved this line up
            row = self._clean(row)
            return self._store(row)
    def _check(self, row): return True
    def _clean(self, row): return row.strip()
    def _store(self, row): return row
class Spy(Frame):
    def __init__(self): self.calls = []
    def __getattribute__(self, name):
        if name in ("_check", "_clean", "_store"): self.calls.append(name)
        return super().__getattribute__(name)
s = Spy(); s.run(" rye ")
print(s.calls, "| as promised:", s.calls == ["_clean", "_check", "_store"])`, out: `   tidied up
[3, 5]
   tidied up
['rye', 'oat']
    ['begin', 'price 2', 'commit']
    ['begin', 'rollback']
True 1 2 Naima
the gift asks one by one: 3 questions
['_check', '_clean', '_store'] | as promised: False
` }, { title: 'PYTHON', name: "who_calls_whom.py", local: "starts a real thread", src: `import threading, unittest
from html.parser import HTMLParser

class Job(threading.Thread):
    def run(self): self.where = threading.current_thread() is self      # you fill in run() …
a, b = Job(), Job()
a.run()                                    # wrong: an ordinary call, no new thread
b.start(); b.join()                        # right: start() is the frame, it calls run()
print("run() directly, new thread?", a.where)
print("start(),        new thread?", b.where)

calls = []
class Base(unittest.TestCase):
    def setUp(self): calls.append("base setUp"); self.db = "open"
class Forgetful(Base):
    def setUp(self): calls.append("own setUp")             # super().setUp() is missing
    def tearDown(self): calls.append("tearDown")
    def test_db(self): calls.append("test"); self.assertEqual(self.db, "open")
result = unittest.TestResult()
unittest.defaultTestLoader.loadTestsFromTestCase(Forgetful).run(result)
print(calls)
print("errors:", len(result.errors), "|", result.errors[0][1].strip().splitlines()[-1])

class Links(HTMLParser):                   # the parser walks, and calls you at each tag
    def __init__(self): super().__init__(); self.found = []
    def handle_starttag(self, tag, attrs):
        if tag == "a": self.found.append(dict(attrs).get("href"))
p = Links(); p.feed('<p><a href="/rye">rye</a> <a href="/oat">oat</a></p>')
print(p.found)`, out: `run() directly, new thread? False
start(),        new thread? True
['own setUp', 'test', 'tearDown']
errors: 1 | AttributeError: 'Forgetful' object has no attribute 'db'
['/rye', '/oat']
` }],
  quiz: [["A step has no sensible default. How do you mark it?",["With a hook that does nothing","With `@abstractmethod`","With `@final`"],1,"Then a class without this step cannot even be created."],["Each subclass must call `super().start()`, and one forgets it. What is the best remedy?",["A longer docstring","The frame does its work itself and then calls an empty hook","A copy of the base class"],1,"An empty hook can be overridden without destroying anything."],["What do you call on your own `Thread` subclass?",["`run()`","`start()`, which calls your `run()`","Both"],1,"run() is the gap, start() is the frame."]],
  cheat: ["Frame: one method for callers, with the order and `try/finally`.","Must: `@abstractmethod`. May: an empty hook with a harmless default.","Never demand `super()`: do the work in the frame, then call an empty hook.","`@final` and `@override` are for the type checker only.","Fragile: the order of calls is a promise; write it down and test it.","One or two gaps: a function with functions. Only the edge fixed: `with`.","Two independent axes: hand one in, or the classes multiply.","Ask of each framework: what do I fill in, and what do I call?"],
}),
/* == end dp-template-method == */
};
