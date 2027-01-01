import { lesson } from '../mk.js';
// Module “Complete Design Patterns” "Complete Design Patterns", part A: introduction + the 5 creational patterns.
export default {
/* == dp-intro == */
'dp-intro': lesson({
  min: 32,
  learn: ["Explain what a design pattern is (and is not)","Read any pattern through intent, participants and consequences","Apply the two GoF principles: program to an interface, favour composition","Map SOLID to the patterns that serve each principle","Read a UML class diagram","Choose a pattern from the thing that varies, and know when to choose none"],
  met: ["Input", "Operation", "Result"],
  boxes: [["problem","Problem","bug","recurring pain"],["intent","Intent","flag","one sentence"],["parts","Participants","layers","roles + collaborations"],["code","Implementation","code","classic + Pythonic"],["cons","Consequences","scale","trade-offs"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Why patterns", h: "What is a design pattern, and what is it good for?", 
      p: ["In 1994 Erich Gamma, Richard Helm, Ralph Johnson and John Vlissides (the **Gang of Four**, GoF) published *Design Patterns: Elements of Reusable Object-Oriented Software*. They did not invent the 23 patterns; they **noticed** them in good systems and gave each one a name, a problem statement, a structure and a list of consequences. The idea came from the architect Christopher Alexander, who catalogued patterns for buildings and towns: a window seat is a pattern, and no two window seats are equal.",
          "A pattern is **not** a library or a code snippet to paste. It is a design idea you adapt: the same Observer looks different in a GUI toolkit, a message broker and a Django signal. Its biggest value is **vocabulary**. “Put a facade in front of the payment SDK and an adapter per provider” says a whole design in one sentence. Without the names you would draw boxes for ten minutes, and the other person would still not know which problem you wanted to solve."],
      c: ["key","A pattern is a name, a problem, a solution and its consequences. The name is the part you use most."], on: ["problem"], o: {"mem":{"l":"Why patterns","c":["a design problem that keeps coming back","name it, describe the solution and its price","one word that a whole team understands"],"hl":[2]}},
      f: [["problem","mem","good","name it, describe the solution and its price"]], note: "Gang of Four (1994): 23 patterns · 5 creational · 7 structural · 11 behavioural", m: ["a design problem that keeps coming back","name it, describe the solution and its price","one word that a whole team understands"] },
    { tag: "CONCEPT", n: "Reading a pattern", h: "How do you read a pattern without drowning in it?", 
      p: ["Every GoF pattern is written in the same sections: intent, motivation, applicability, structure, participants, collaborations, consequences, implementation, sample code, known uses and related patterns. That is a lot of paper for one idea. Three sections carry most of it. The **intent** is one sentence about the problem that disappears. The **participants** are the roles: who exists, and who knows whom. The **consequences** say what you pay, and most people skip them.",
          "Take Observer. Intent: when one object changes, all its dependents are told. Participants: a subject that keeps a list, and observers with one agreed method. Consequences: the subject need not know who listens, but the order of calls is vague, and a forgotten observer stays alive because the list still refers to it. With these three you can rebuild the code in any language. With only the class diagram in your memory you cannot even say when it fits."],
      c: ["key","Learn intent, participants and consequences. The class diagram follows from them, not the other way round."], on: ["intent"], o: {"mem":{"l":"Reading a pattern","c":["Observer","which problem, which roles, which price?","subject tells observers; price: vague order, forgotten listeners"],"hl":[2]}},
      f: [["intent","mem","good","which problem, which roles, which price?"]], note: "intent → participants → consequences", m: ["Observer","which problem, which roles, which price?","subject tells observers; price: vague order, forgotten listeners"] },
    { tag: "CONCEPT", n: "Three families", h: "Creational, structural, behavioural: what is the difference?", 
      p: ["**Creational** patterns (5) control *how objects come into being*, so that code depends on interfaces and not on concrete classes: Factory Method, Abstract Factory, Builder, Prototype, Singleton. **Structural** patterns (7) control *how objects are put together*: Adapter, Bridge, Composite, Decorator, Facade, Flyweight, Proxy. **Behavioural** patterns (11) control *how objects share work and talk*: Chain of Responsibility, Command, Interpreter, Iterator, Mediator, Memento, Observer, State, Strategy, Template Method, Visitor.",
          "There is a second division that matters more in practice. *Class* patterns use inheritance and are fixed when the class is written: Factory Method, the class form of Adapter, Interpreter, Template Method. *Object* patterns hold another object and can change while the program runs: all the others. Modern advice prefers the object versions, and Python makes the choice easy, because the object you hold may also be a function or a class."],
      c: ["key","Creating, composing, communicating. And across all three: most patterns hold an object, few inherit."], on: ["parts"], o: {"mem":{"l":"Three families","c":["23 patterns","sort by what they control","5 create, 7 compose, 11 communicate"],"hl":[2]}},
      f: [["parts","mem","good","sort by what they control"]], note: "creational: create · structural: compose and wrap · behavioural: communicate and share work", m: ["23 patterns","sort by what they control","5 create, 7 compose, 11 communicate"] },
    { tag: "THEORY", n: "Two principles", h: "Which two sentences stand behind nearly all 23?", 
      p: ["**“Program to an interface, not an implementation.”** A `Report` should know that its exporter has a method `export(rows)`, not that it is a `CsvExporter`. Then anything with that method fits: a JSON exporter, one that writes to S3, a fake in a test. In Python this costs nothing, since the call `self.exporter.export(rows)` never asks for a class. What you have to avoid is the opposite: `isinstance` checks and constructor calls of concrete classes in the middle of the logic.",
          "**“Favour object composition over class inheritance.”** Three optional features, logging, caching and retries, give eight subclasses, because each combination needs its own: `LoggedCachedRetryingClient`. As wrappers or as held objects they are three classes, combined when the program runs. Inheritance also shows the child the inside of the parent, so a change above breaks something below. Inherit to say “is a kind of”, and hold an object to say “uses”."],
      c: ["key","Know what an object can do, not what it is. Build behaviour by holding objects, not by piling up subclasses."], on: ["code"], o: {"mem":{"l":"Two principles","c":["3 optional features","subclasses or held objects?","8 classes or 3"],"hl":[2]}},
      f: [["code","mem","good","subclasses or held objects?"]], note: "Report(CsvExporter()) · Report(JsonExporter()) · Report(FakeExporter())", m: ["3 optional features","subclasses or held objects?","8 classes or 3"] },
    { tag: "THEORY", n: "SOLID", h: "How do SOLID and the patterns fit together?", 
      p: ["SOLID names five goals. **S**ingle responsibility: a class has one reason to change. **O**pen/closed: new behaviour arrives as new code, and the old code stays closed. **L**iskov: a subtype keeps every promise of its base, or swapping it is a trap. **I**nterface segregation: nobody depends on methods they do not use. **D**ependency inversion: the important code defines the interface, and the details (database, SDK, mail) implement it.",
          "The patterns are the means. When an interviewer asks “how does this design follow open/closed?”, a good answer names the pattern **and the extension point** it creates: “it is a registry, a new format is one new class with a decorator line, and `render()` is not touched.” Be careful with the other direction. A principle is a direction and no law: a module with one exporter does not violate anything because it lacks an interface."],
      c: ["key","SOLID says where to go, a pattern is one way to get there. Name the extension point, not only the letter."], on: ["code"], o: {"mem":{"l":"SOLID","c":["“add PDF export”","registry: one new class","render() stays closed"],"hl":[2]}},
      f: [["code","mem","good","registry: one new class"]], note: "S O L I D = goals · patterns = means", m: ["“add PDF export”","registry: one new class","render() stays closed"],
      table: [["Principle","Patterns that serve it"],["Single responsibility","Facade, Command, Strategy, Visitor"],["Open/closed","Factory registry, Decorator, Observer, Strategy"],["Liskov substitution","every pattern that swaps implementations"],["Interface segregation","Adapter, small Protocols"],["Dependency inversion","Abstract Factory, Bridge, Strategy"]], hub: [["java","solid"],["sys","solid-principles"]] },
    { tag: "CONCEPT", n: "UML in 5 minutes", h: "How do you read the diagrams in pattern books?", 
      p: ["A class is a box with a name, attributes and methods; an abstract name is in italics. The lines carry the meaning. **Inheritance** is a solid line with a hollow triangle at the parent. **Realisation**, “implements this interface”, is the same with a dashed line. An **association** is a plain arrow: this object knows that one. A diamond sits at the *whole*: hollow for **aggregation**, where the part may live on alone, filled for **composition**, where the part dies with its owner. A **dependency** is a dashed arrow: it uses or creates the other for a moment.",
          "Two of these are nearly all you need for patterns: the triangle (can be swapped for) and the arrow (holds). Draw Decorator with them and you see its whole trick, one triangle and one arrow to the **same** box. Python has no syntax for the difference between the two diamonds, so nobody will mind if you leave it out on a whiteboard. Read the boxes as roles: one class can play two, and a role can be a function."],
      c: ["key","The triangle points to the parent, the diamond sits at the owner, a dashed line means interface or short use."], on: ["parts"], o: {"mem":{"l":"UML in 5 minutes","c":["a diagram full of lines","triangle = can replace, arrow = holds","the roles and who knows whom"],"hl":[2]}},
      f: [["parts","mem","good","triangle = can replace, arrow = holds"]], note: "Parent ◁── Child · Interface ◁┄┄ Impl · Whole ◆── Part · Owner ◇── Shared · A ┄┄> B (uses)", m: ["a diagram full of lines","triangle = can replace, arrow = holds","the roles and who knows whom"] },
    { tag: "CONCEPT", n: "Interfaces in Python", h: "How do you write down the interface that a pattern needs?", 
      p: ["There are three ways. **Duck typing** writes nothing: any object with the method works, and a wrong one fails at the call. An **abstract base class** (`abc.ABC` with `@abstractmethod`) demands inheritance; in return an incomplete subclass fails as soon as somebody creates it, and the base can carry shared code. A **`typing.Protocol`** describes the shape: every class with fitting methods satisfies it without knowing of it, even one from a library, and mypy or pyright check it before the program runs.",
          "A rule that holds for most of this module: a Protocol for what your code *needs* from outside, an ABC when the base *does* part of the work (Template Method is the prime example), and a plain **callable** when the interface has only one method. `@runtime_checkable` allows `isinstance` with a Protocol, but it only looks whether the names exist. A class with `export = 5` passes, and so does one whose `export` wants other arguments."],
      c: ["key","Protocol for what you need, ABC when the base shares code, a callable for a single method."], on: ["code"], o: {"mem":{"l":"Interfaces in Python","c":["a third-party class with export()","isinstance(x, Exporter), a runtime_checkable Protocol","True, without inheritance"],"hl":[2]}},
      f: [["code","mem","good","isinstance(x, Exporter), a runtime_checkable Protocol"]], note: "class Exporter(Protocol): def export(self, rows: list[dict]) -> str: ...", m: ["a third-party class with export()","isinstance(x, Exporter), a runtime_checkable Protocol","True, without inheritance"] },
    { tag: "CASE", n: "A pattern arrives", h: "What does it look like when a pattern is really needed?", 
      p: ["January: `render(rows)` writes CSV. Four lines, no pattern, perfect. March: finance wants JSON, so there is a parameter and an `if`. Still fine, two branches fit on one screen. June: XML for a partner, and the branches now have options of their own, a separator here, an indentation there. The function has three reasons to change, its parameter list grows with every format, and its test file is called `test_render_json_but_not_csv_2`.",
          "Now the **variation is visible**: the format varies, the rest does not. So the branches move out, each into a function or class with the same signature, and a dict finds them by name. That is a Strategy chosen by a small factory, and nobody had to guess. Had you built it in January, you would have invented an interface for formats you did not know, and the first XML requirement would probably have broken it. Patterns are best reached by refactoring, when the third case shows the shape."],
      c: ["key","First the plain code, then the second case, and at the third one the pattern. By then you know what varies."], on: ["problem"], o: {"mem":{"l":"A pattern arrives","c":["CSV, then JSON, then XML","move the branches behind one signature","a new format is a new entry"],"hl":[2]}},
      f: [["problem","mem","good","move the branches behind one signature"]], note: "FORMATS = {\"csv\": to_csv, \"json\": to_json, \"xml\": to_xml}", m: ["CSV, then JSON, then XML","move the branches behind one signature","a new format is a new entry"] },
    { tag: "TRADE-OFF", n: "Python changes them", h: "How much is left of the 23 in Python?", 
      p: ["In 1996 Peter Norvig looked at the 23 patterns from the side of dynamic languages and found that 16 of them become simpler or invisible. The reason is always the same: GoF wrote for C++ and Smalltalk, and in C++ a class was the only thing one could pass around conveniently. In Python a function is an object, so a Strategy can be `key=len`. A class is callable, so a factory can be a dict of classes. A module exists once, so it can replace a Singleton. `yield` writes the Iterator for you.",
          "What shrinks is the **ceremony**; the problem and the roles remain. `sorted(words, key=len)` still has a context, a strategy and an interface, it just has no class named Strategy. So you need both views: the classic structure, to recognise the pattern in other people’s code and in interviews, and the short form, to write it. And sometimes the class form is right in Python too: when the strategy has state, several methods, or a configuration one wants to print."],
      c: ["key","Python removes the ceremony, not the problem. Know the classic structure and the short form."], on: ["code"], o: {"mem":{"l":"Python changes them","c":["23 patterns written for C++ and Smalltalk","functions, classes and modules are objects","16 of 23 simpler or invisible (Norvig)"],"hl":[2]}},
      f: [["code","mem","good","functions, classes and modules are objects"]], note: "key=len is a Strategy · a dict of classes is a factory · yield is an Iterator", m: ["23 patterns written for C++ and Smalltalk","functions, classes and modules are objects","16 of 23 simpler or invisible (Norvig)"] },
    { tag: "TRADE-OFF", n: "Pattern abuse", h: "When does a pattern make the code worse?", 
      p: ["A pattern built before its problem exists has a name too: **speculative generality**. An interface with one implementation, a factory that can create one thing, a `PaymentStrategyFactoryProvider` for the single payment method you have. Each layer costs something: one more file to open, one more jump in the debugger, one more name to learn in the first week. “Go to definition” ends at an abstract method, and the reader has to search who implements it.",
          "There is a simple test. Say aloud **what varies** and give two real examples from your system. If you can, the pattern has a job. If the sentence begins with “one day we might”, wait: in Python the way back is cheap, because a class can be replaced by a function without changing the callers, `Exporter(rows)` looks like `exporter(rows)`. Removing a pattern is just as good a refactoring as adding one, and a reviewer may ask for it."],
      c: ["warn","No two real examples of the variation, no pattern. Waiting is cheap in Python, and indirection is not."], bad: ["code"], o: {"mem":{"l":"Pattern abuse","c":["one payment method","interface + factory + provider","four files, and nothing varies"],"hl":[2]}},
      f: [["code","mem","bad","interface + factory + provider"]], note: "# a real class in Spring: AbstractSingletonProxyFactoryBean", m: ["one payment method","interface + factory + provider","four files, and nothing varies"] },
    { tag: "CASE", n: "Choosing", h: "How do you find the right one among 23?", 
      p: ["Ask **what varies**. Which class is created → Factory Method. A whole matching family → Abstract Factory. The steps of a construction → Builder. An expensive start, but cheap copies → Prototype. An interface that does not fit → Adapter. Extras in layers → Decorator. Who may come in, and when → Proxy. A subsystem too big for its callers → Facade. Parts inside parts → Composite. Two independent dimensions → Bridge. Millions of nearly equal objects → Flyweight.",
          "The algorithm → Strategy, or Template Method if only single steps differ. Behaviour that depends on a state → State. Many that must learn of a change → Observer. Requests that wait, get logged or undone → Command. Who is responsible → Chain of Responsibility. Everybody talks to everybody → Mediator. Going back to an earlier state → Memento. New operations over fixed classes → Visitor. Note that Adapter, Decorator and Proxy have almost the **same code**, one object around another. Only the intent tells them apart."],
      c: ["key","Name the thing that varies. The pattern is the one that locks up exactly this variation."], on: ["problem"], o: {"mem":{"l":"Choosing","c":["“logging should be optional, and so should caching”","what varies? extras in any combination","Decorator"],"hl":[2]}},
      f: [["problem","mem","good","what varies? extras in any combination"]], note: "what varies? → put it behind an interface → look up the name", m: ["“logging should be optional, and so should caching”","what varies? extras in any combination","Decorator"] },
    { tag: "CASE", n: "Already in use", h: "Which patterns did you use today without noticing?", 
      p: ["Opening a text file builds three objects around each other: `FileIO` reads bytes, `BufferedReader` adds a buffer, `TextIOWrapper` adds the encoding. That is Decorator in layers. `Path(\"a.txt\")` gives you a `PosixPath` or a `WindowsPath`: a factory in the constructor. `sorted(key=…)` takes a Strategy, every `for` loop uses an Iterator, `ast.NodeVisitor` is a Visitor and says so, and `unittest.TestCase` is a Template Method: the framework fixes the order, you fill in `setUp` and the tests.",
          "Look at the frameworks with the same eyes. Django’s signals are Observer, its middleware is a chain of wrappers, its database backends hide behind an Abstract Factory of cursors, operations and schema editors. SQLAlchemy’s `Session` is the front of a large subsystem. Reading such code becomes much faster when you recognise the roles, and that is the best training: whenever you meet a library class that only holds another one, ask whether it adapts, adds or guards."],
      c: ["key","The standard library is full of patterns under ordinary names. Find the roles, not the class names."], on: ["code"], o: {"mem":{"l":"Already in use","c":["open(\"a.txt\")","TextIOWrapper(BufferedReader(FileIO))","three layers: Decorator"],"hl":[2]}},
      f: [["code","mem","good","TextIOWrapper(BufferedReader(FileIO))"]], note: "f = open(\"a.txt\"); f.buffer; f.buffer.raw", m: ["open(\"a.txt\")","TextIOWrapper(BufferedReader(FileIO))","three layers: Decorator"] },
    { tag: "INTERVIEW", n: "In the interview", h: "What do they want to hear when they ask about patterns?", 
      p: ["Rarely the definition. Typical questions are “which patterns have you used?”, “what is the difference between Strategy and State?”, and a design task in which you should recognise one yourself. A good answer has four short parts: the **problem** in your project, the **pattern** and who played which role, the **Python form** you chose, and what it **cost**. “We had three mail providers. I wrote a Protocol with `send`, one adapter per SDK, chosen from the settings. The cost: features of a single provider are out of reach.”",
          "Three things make a bad impression: a pattern recited without a problem, every task solved by five patterns, and Singleton as the favourite. Say also where you left one out: “two formats, so an `if` was enough.” For pairs that look alike, answer by the intent. Decorator and Proxy have the same structure, but one adds behaviour and can be stacked by the caller, the other controls access and usually creates or owns its subject."],
      c: ["key","Problem, pattern and roles, Python form, price. And one example where you decided against it."], on: ["cons"], o: {"mem":{"l":"In the interview","c":["“Which patterns have you used?”","problem → roles → Python form → price","an answer nobody can read up in a list"],"hl":[2]}},
      f: [["cons","mem","good","problem → roles → Python form → price"]], note: "“We had … so I … In Python that was … It cost us …”", m: ["“Which patterns have you used?”","problem → roles → Python form → price","an answer nobody can read up in a list"] },
    { tag: "RECAP", n: "The map", h: "Which pattern belongs where?", 
      p: ["You have a map now: three families, two principles, and one question, what varies? The table is no list to learn by heart. Use it the other way round: cover the right column, and say for each name the problem that it removes. Where you hesitate, the lesson is worth more time. The next 23 lessons take one pattern each, with the classic form, the way one really writes it in Python, and the cases in which you should leave it alone.",
          "The lessons can be read in any order, but some belong together. Factory Method and Abstract Factory; Adapter, Decorator, Facade and Proxy, which all wrap something; Strategy, State and Template Method, which all exchange behaviour. Read such a group close together, because the differences are what interviews ask for. Run the programs, change them, and watch which line breaks. First comes the most common creational pattern: who decides which class is created?"],
      c: ["key","What varies? Who plays which role? What does it cost? Three questions for each of the 23."], on: ["problem"], o: {"mem":{"l":"The map","c":["a name from the table","say its problem in one sentence","or read its lesson again"],"hl":[2]}},
      f: [["problem","mem","good","say its problem in one sentence"]], note: "5 creational · 7 structural · 11 behavioural = 23", m: ["a name from the table","say its problem in one sentence","or read its lesson again"],
      table: [["Family","Pattern: one-line intent"],["Creational","Factory Method: subclass or registry picks the class · Abstract Factory: matching families · Builder: step by step · Prototype: clone a configured object · Singleton: one instance"],["Structural","Adapter: convert an interface · Bridge: two dimensions · Composite: part–whole trees · Decorator: stackable extras · Facade: simple front · Flyweight: shared state · Proxy: controlled stand-in"],["Behavioural","Chain: pass it along · Command: request as an object · Interpreter: small grammar · Iterator: traversal · Mediator: central hub · Memento: snapshot"],["Behavioural (2)","Observer: tell the dependents · State: behaviour per state · Strategy: swappable algorithm · Template Method: fixed skeleton · Visitor: new operations over fixed classes"]] },
  ],
  code: { title: 'PYTHON', name: "main.py", src: `import json
from abc import ABC, abstractmethod
from typing import Protocol, runtime_checkable

# 1) Duck typing: no declaration, anything with export() works
class CsvExporter:
    def export(self, rows):
        return "\\n".join(",".join(str(v) for v in r.values()) for r in rows)

# 2) Structural interface: a Protocol (no inheritance needed)
@runtime_checkable
class Exporter(Protocol):
    def export(self, rows: list) -> str: ...

# 3) Nominal interface: an ABC that also shares behaviour
class BaseExporter(ABC):
    @abstractmethod
    def export(self, rows: list) -> str: ...
    def export_count(self, rows):            # shared helper
        return f"{len(rows)} rows: " + self.export(rows)

class JsonExporter(BaseExporter):
    def export(self, rows):
        return json.dumps(rows)

# Composition + program to an interface
class Report:
    def __init__(self, exporter: Exporter):
        self.exporter = exporter
    def render(self, rows):
        return self.exporter.export(rows)

rows = [{"id": 1, "total": 9.5}, {"id": 2, "total": 3.0}]
for exp in (CsvExporter(), JsonExporter()):
    print(type(exp).__name__, isinstance(exp, Exporter), "->", Report(exp).render(rows))

print(JsonExporter().export_count(rows))
try:
    BaseExporter()
except TypeError:
    print("an ABC with an open abstract method cannot be created")

class Liar:
    export = 5                                # the name is there, more is not checked
print("Liar passes isinstance:", isinstance(Liar(), Exporter))`, out: `CsvExporter True -> 1,9.5
2,3.0
JsonExporter True -> [{"id": 1, "total": 9.5}, {"id": 2, "total": 3.0}]
2 rows: [{"id": 1, "total": 9.5}, {"id": 2, "total": 3.0}]
an ABC with an open abstract method cannot be created
Liar passes isinstance: True
` },
  codes: [{ title: 'PYTHON', name: "third_case.py", src: `# The same function in January, March and June, and what it becomes.
import json

def render_june(rows, kind, sep=",", indent=None, root="rows"):      # three reasons to change
    if kind == "csv":
        return "\\n".join(sep.join(map(str, r.values())) for r in rows)
    elif kind == "json":
        return json.dumps(rows, indent=indent)
    elif kind == "xml":
        body = "".join("<row " + " ".join(f'{k}="{v}"' for k, v in r.items()) + "/>" for r in rows)
        return f"<{root}>{body}</{root}>"
    raise ValueError(kind)

# What varies is the format. So each format gets its own place, all with one signature.
FORMATS = {}
def format_(name):
    def register(fn):
        FORMATS[name] = fn
        return fn
    return register

@format_("csv")
def to_csv(rows): return "\\n".join(",".join(map(str, r.values())) for r in rows)

@format_("json")
def to_json(rows): return json.dumps(rows)

@format_("xml")
def to_xml(rows):
    return "<rows>" + "".join("<row " + " ".join(f'{k}="{v}"' for k, v in r.items()) + "/>" for r in rows) + "</rows>"

def render(rows, kind):                                              # closed: no format is named here
    return FORMATS[kind](rows)

rows = [{"id": 1, "total": 9.5}, {"id": 2, "total": 3.0}]
for kind in FORMATS:
    assert render(rows, kind) == render_june(rows, kind)             # a refactoring changes no result
    print(f"{kind:5}", render(rows, kind).replace("\\n", " / "))

@format_("text")                                                     # the next wish: nothing above is edited
def to_text(rows): return "; ".join(f"#{r['id']}: {r['total']:.2f}" for r in rows)
print("text ", render(rows, "text"))`, out: `csv   1,9.5 / 2,3.0
json  [{"id": 1, "total": 9.5}, {"id": 2, "total": 3.0}]
xml   <rows><row id="1" total="9.5"/><row id="2" total="3.0"/></rows>
text  #1: 9.50; #2: 3.00
` }, { title: 'PYTHON', name: "already_in_use.py", src: `import ast, copy, io, pathlib, sys, weakref

# Decorator: layers around a stream, each with the same kind of interface
raw = io.BytesIO("naïve\\n".encode())
text = io.TextIOWrapper(io.BufferedReader(raw), encoding="utf-8")
print("Decorator:", type(text).__name__, "around", type(text.buffer).__name__, "->", text.read().strip())

# Factory in the constructor: you ask for Path and get a subclass
p = pathlib.Path("a.txt")
print("Factory:  ", type(p) is pathlib.Path, isinstance(p, pathlib.Path))

# Strategy: the algorithm inside sorted() is fixed, the key is yours
print("Strategy: ", sorted(["pear", "fig", "banana"], key=len))

# Visitor: one method per node class
class Names(ast.NodeVisitor):
    def __init__(self): self.found = []
    def visit_Name(self, node): self.found.append(node.id)
v = Names(); v.visit(ast.parse("total = price * count"))
print("Visitor:  ", v.found)

# Prototype, Flyweight and Proxy have functions of their own
settings = {"tags": ["a"]}
twin = copy.deepcopy(settings); twin["tags"].append("b")
print("Prototype:", settings, twin)
print("Flyweight:", sys.intern("".join(["ab", "c"])) is sys.intern("abc"))
class Big: size = 3
big = Big(); proxy = weakref.proxy(big)
print("Proxy:    ", proxy.size, type(proxy) is Big)`, out: `Decorator: TextIOWrapper around BufferedReader -> naïve
Factory:   False True
Strategy:  ['fig', 'pear', 'banana']
Visitor:   ['total', 'price', 'count']
Prototype: {'tags': ['a']} {'tags': ['a', 'b']}
Flyweight: True
Proxy:     3 False
` }],
  quiz: [["The most useful thing a pattern gives a team is…",["Faster code","A shared vocabulary for design decisions","Fewer classes"],1,"One name stands for a problem, a structure and a price."],["A function has two branches for two formats. What do you do?",["Build a strategy with a factory at once","Leave it, and look again at the third format","Turn it into a Singleton"],1,"At the third case you know what really varies."],["Adapter, Decorator and Proxy all hold another object. What tells them apart?",["The number of methods","The intent: convert, add, or control access","Only Decorator may be a class"],1,"The code is nearly the same. The purpose is not."]],
  cheat: ["Pattern = name + problem + solution + consequences. Vocabulary, no library.","Read three things: intent, participants, consequences.","Families: 5 creational (create), 7 structural (compose), 11 behavioural (communicate).","Principles: program to an interface; hold objects instead of piling up subclasses.","Interface in Python: `Protocol` (what I need) · `ABC` (base shares code) · callable (one method).","UML: triangle = parent, diamond = owner, dashed = interface or short use.","First plain code, pattern at the third case. No two real examples of the variation, no pattern.","In the interview: problem → roles → Python form → price."],
}),
/* == end dp-intro == */
/* == dp-factory-method == */
'dp-factory-method': lesson({
  min: 34,
  learn: ["Recognise constructors that are welded into business logic","Name the participants: Product, ConcreteProduct, Creator, ConcreteCreator","Write the classic form with an ABC and follow the call through it","Use the short Python forms: a class as an argument, a registry, a classmethod constructor","Avoid the two traps: an empty registry and a hook called from __init__","Decide when a subclass per product is worth it, and when not"],
  met: ["Input", "Operation", "Result"],
  boxes: [["client","Client","user","calls business logic"],["creator","Creator","gear","factory_method()"],["ccreator","ConcreteCreator","tool","overrides it"],["product","Product","doc","interface"],["cproduct","ConcreteProduct","check","real object"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Welded in", h: "Why does a new ship change the planning code?", 
      p: ["A delivery app starts with trucks. `plan_delivery()` picks a date, calls `Truck()`, loads the parcel and writes the plan. Then sea freight arrives, and somebody puts an `if kind == \"sea\"` around the constructor. Then drones. The same three branches now stand in `plan_delivery()`, in `price()` and in `track()`, because each of them needs a transport. Whoever adds rail has to find all three, and a forgotten one is noticed by a customer.",
          "Look at what really changed: the planning did not. The date, the loading and the plan are the same for a ship. Only **one call**, the constructor, is different. But a constructor call names a concrete class, and so the whole function is tied to it. You cannot test the planning without a real truck either. The pattern of this lesson pulls exactly this one call out and leaves everything around it in peace."],
      c: ["warn","When the code that uses an object also picks its class, every new variant edits code that did not change."], bad: ["client"], o: {"mem":{"l":"Welded in","c":["a fourth kind of transport","find every if","three functions edited, none of them had new logic"],"hl":[2]}},
      f: [["client","mem","bad","find every if"]], note: "t = Truck() if kind == \"road\" else Ship() if kind == \"sea\" else Drone()", m: ["a fourth kind of transport","find every if","three functions edited, none of them had new logic"] },
    { tag: "CONCEPT", n: "The gap", h: "What does Factory Method do with this one call?", 
      p: ["It replaces the constructor by a call to a method of one’s own: `transport = self.create_transport()`. That is the **factory method**. The class with the planning logic, the *creator*, does not say what comes back, only that it can `deliver()`. A subclass fills the gap: `SeaLogistics` overrides `create_transport()` and returns `Ship()`. The GoF intent in one sentence: define an interface for creating an object, but let subclasses decide which class is instantiated.",
          "The name misleads many people. A creator is **not** a class whose job is creating things. Its job is planning deliveries; it only *needs* an object on the way and leaves a gap for it. So if you see a class called `TransportFactory` with one method that contains an `if` chain, this is a useful thing, but it is a *simple factory*, not this pattern. Here the decision is made by choosing the subclass, and there is no `if` at all."],
      c: ["key","The business logic calls self.create_x(). What x is, the subclass decides by overriding it."], on: ["creator"], o: {"mem":{"l":"The gap","c":["transport = Truck()","transport = self.create_transport()","the logic no longer names a class"],"hl":[2]}},
      f: [["creator","mem","good","transport = self.create_transport()"]], note: "def plan_delivery(self, parcel): t = self.create_transport(); return t.deliver(parcel)", m: ["transport = Truck()","transport = self.create_transport()","the logic no longer names a class"] },
    { tag: "CONCEPT", n: "Four roles", h: "Who knows whom?", 
      p: ["The **Product** is the interface: `Transport` with `deliver()`. **ConcreteProducts** implement it: `Truck`, `Ship`. The **Creator**, `Logistics`, contains the logic and declares the factory method, sometimes with a sensible default. A **ConcreteCreator** such as `SeaLogistics` overrides it. Four roles, two small trees of classes that stand side by side, and exactly one thin connection between them: the line `return Ship()`.",
          "Read the diagram by its imports. The creator imports only the product interface. The concrete creator imports one concrete product. Nobody else in the program has to import `Ship`, and that is what you gain: the knowledge “by sea means Ship” is in one place. In Python the interface may be an ABC, a `Protocol` or only an agreement. The roles are there all the same, and in an interview it is the roles that you should name."],
      c: ["key","Only the concrete creator knows the concrete product. All others see the interface."], on: ["product"], o: {"mem":{"l":"Four roles","c":["who imports Ship?","follow the imports","only the module with SeaLogistics"],"hl":[2]}},
      f: [["product","mem","good","follow the imports"]], note: "Logistics → Transport (interface) ◁── Ship ←┄ creates ┄ SeaLogistics ──▷ Logistics", m: ["who imports Ship?","follow the imports","only the module with SeaLogistics"] },
    { tag: "SOLUTION", n: "The call path", h: "What happens when the client calls plan_delivery()?", 
      p: ["`SeaLogistics().plan_delivery(\"box\")` starts in the base class, because `SeaLogistics` has no such method. There `self.create_transport()` is called, and now `self` matters: it is a `SeaLogistics`, so Python finds the override there first, not in the class whose code is running. The call goes **down** into the subclass, comes back with a `Ship`, and the base class continues without having learned anything about ships.",
          "This jump down is the whole mechanism; the same one carries Template Method. If you declare the base as an ABC and the method with `@abstractmethod`, a subclass that forgets it cannot be created: the `TypeError` comes at `RailLogistics()` and not weeks later in the middle of a delivery. If there is a sensible normal case, leave the method concrete and return `Truck()`. Then the base works alone, and a subclass overrides only if it wants something else."],
      c: ["key","The base runs, self decides. An abstract factory method turns a forgotten override into an early TypeError."], on: ["ccreator"], o: {"mem":{"l":"The call path","c":["SeaLogistics().plan_delivery(\"box\")","base method → override on self → back","“ship carries box”"],"hl":[2]}},
      f: [["ccreator","mem","good","base method → override on self → back"]], note: "class SeaLogistics(Logistics): def create_transport(self) -> Transport: return Ship()", m: ["SeaLogistics().plan_delivery(\"box\")","base method → override on self → back","“ship carries box”"], hub: [["java","dp-factory-method"]] },
    { tag: "THEORY", n: "One step of several", h: "When does a subclass really earn its place?", 
      p: ["Suppose sea freight differs in more than the vehicle: it needs customs papers, and its dates follow the tide. Then `SeaLogistics` overrides three methods, `create_transport()`, `papers()` and `earliest_date()`, and the base class runs all of them in a fixed order. Here the subclass is a real concept of the domain, and the factory method is **one hook among several**. This is the natural home of the classic form, and it explains why it lives mostly in frameworks.",
          "Look at a Django view: `get_queryset()`, `get_form_class()`, `get_success_url()`, `get_context_data()`. The view class fixes the flow of a request, and you fill the gaps, some of which create things. If, on the other hand, your subclass would contain nothing but `return Ship()`, then you have written a class to say one word. For this case Python has shorter ways, and the next three steps show them."],
      c: ["key","Subclass when several steps differ together. If only the created class differs, a subclass is too much."], on: ["ccreator"], o: {"mem":{"l":"One step of several","c":["sea: other vehicle, papers and dates","one subclass with three overrides","a concept, not a wrapper around return Ship()"],"hl":[2]}},
      f: [["ccreator","mem","good","one subclass with three overrides"]], note: "class OrderList(ListView): def get_queryset(self): return Order.objects.filter(owner=self.request.user)", m: ["sea: other vehicle, papers and dates","one subclass with three overrides","a concept, not a wrapper around return Ship()"] },
    { tag: "SOLUTION", n: "Hand over the class", h: "What is the shortest factory in Python?", 
      p: ["The class itself. `Ship` is an object that can be called and returns a new ship, so it *is* a factory. Give it to the one who needs it: `Shipping(make_transport=Ship)`, and inside `self.make_transport()`. No subclass, no interface for creators, and the choice can be made while the program runs. If the product needs arguments, wrap them up beforehand: `partial(Ship, flag=\"NL\")`, or a small lambda. All that is asked for is “something I can call without arguments”.",
          "Note the difference between handing over `Ship` and `Ship()`. With the instance, everybody shares one ship, created now. With the class, the receiver decides **when** and **how many**. That is the question to ask: does it need one thing, or the ability to make things? In a type hint it reads `Callable[[], Transport]`, which also accepts functions; `type[Transport]` allows only classes. In tests you pass `FakeTransport` and need no patching."],
      c: ["key","A class is already a factory. Hand over the class, a partial or a function: “how to make it”, not “the thing”."], on: ["client"], o: {"mem":{"l":"Hand over the class","c":["Shipping(Ship)","self.make_transport() for each parcel","a new ship each time, no subclass"],"hl":[2]}},
      f: [["client","mem","good","self.make_transport() for each parcel"]], note: "def __init__(self, make_transport: Callable[[], Transport] = Truck): …", m: ["Shipping(Ship)","self.make_transport() for each parcel","a new ship each time, no subclass"] },
    { tag: "SOLUTION", n: "Named constructors", h: "How can one class be created in several ways?", 
      p: ["`Money(\"12.50\", \"INR\")` is clear. But sometimes you have the text `\"12.50 INR\"`, sometimes a row from the database, sometimes cents as an integer. Python has one `__init__`, and filling it with `if isinstance(…)` makes it a guessing game. So each way gets a **name**: `Money.from_text()`, `Money.from_cents()`. These are class methods that prepare the values and then call `cls(amount, currency)`. `__init__` stays plain and takes finished values.",
          "The detail that matters is `cls`. Write `cls(…)` and never `Money(…)`, because then `Price.from_text(\"3 USD\")` gives a `Price`. The class on which you call decides what is created, and this is the idea of Factory Method again, without an override. The standard library does the same: `datetime.fromisoformat()`, `dict.fromkeys()`, `int.from_bytes()`, `Path.home()`. All of them are called `from_…` or named after what they give, and you can find them by completion in the editor."],
      c: ["key","One __init__ with finished values, and a classmethod for each other way in. Always return cls(…)."], on: ["creator"], o: {"mem":{"l":"Named constructors","c":["Price.from_text(\"3 USD\")","cls is Price","a Price, not a Money"],"hl":[2]}},
      f: [["creator","mem","good","cls is Price"]], note: "@classmethod def from_text(cls, text): amount, cur = text.split(); return cls(Decimal(amount), cur)", m: ["Price.from_text(\"3 USD\")","cls is Price","a Price, not a Money"] },
    { tag: "SOLUTION", n: "A registry", h: "What if the kind comes as text, from a form or a file?", 
      p: ["Then somebody has to translate `\"sea\"` into `Ship`, and this is the one place where a table belongs: `TRANSPORTS = {\"road\": Truck, \"sea\": Ship}`. Creating is `TRANSPORTS[kind]()`. The dict replaces the `if` chain, can be printed, can be checked in a test, and the list of allowed values for the form comes from it too. For most programs this is the whole pattern, in two lines.",
          "If the variants live in many files, they can enter themselves. A decorator `@transport(\"sea\")` above the class does it visibly. `__init_subclass__` does it silently: it runs in the base class whenever a subclass is defined, so `class Ship(Transport, kind=\"sea\")` is registered by being written. Then a new kind means a new file, and no old one is touched. The price is a bit of magic, so begin with the plain dict and change over when the edits to it become annoying."],
      c: ["key","Text to class is a dict. Self-registration by decorator or __init_subclass__ is the next stage, not the first."], on: ["creator"], o: {"mem":{"l":"A registry","c":["kind = \"sea\" from a form","TRANSPORTS[kind]()","a Ship, and no if"],"hl":[2]}},
      f: [["creator","mem","good","TRANSPORTS[kind]()"]], note: "def __init_subclass__(cls, kind, **kw): super().__init_subclass__(**kw); REGISTRY[kind] = cls", m: ["kind = \"sea\" from a form","TRANSPORTS[kind]()","a Ship, and no if"] },
    { tag: "PROBLEM", n: "The empty registry", h: "Why is “sea” unknown in production, but not in the tests?", 
      p: ["Because nobody imported the file. Self-registration happens when the class statement **runs**, and that is when its module is imported. In the tests, `test_ship.py` imports `ship.py`. In production nobody mentions it any more; that was the point. So the registry has a hole, and the error says `KeyError: 'sea'`. The remedy is one place that imports all variants on purpose: a list of modules, a walk through the package with `pkgutil`, or `entry_points()` for installed plugins.",
          "Two more holes. If two classes take the same name, the later one wins without a word: check it, and raise an error while registering. And an unknown name should not fall through as a bare `KeyError` from deep inside. Raise a `ValueError` that lists the known names. Whoever reads `unknown transport 'see', known: air, road, sea` has found the typing error already, and needs neither you nor the source code."],
      c: ["warn","A class registers itself only if its module is imported. Import the variants in one known place, and refuse doubles."], bad: ["creator"], o: {"mem":{"l":"The empty registry","c":["“sea” → KeyError, only in production","ship.py was never imported","a list of plugin modules, loaded at the start"],"hl":[2]}},
      f: [["creator","mem","bad","ship.py was never imported"]], note: "raise ValueError(f\"unknown transport {kind!r}, known: {', '.join(sorted(REGISTRY))}\") from None", m: ["“sea” → KeyError, only in production","ship.py was never imported","a list of plugin modules, loaded at the start"] },
    { tag: "PROBLEM", n: "Too early", h: "Why does the hook not find its own attribute?", 
      p: ["A base class wants its transport at once and calls `self.create_transport()` in `__init__`. The subclass is written in the usual way: first `super().__init__()`, then `self.flag = flag`. The override needs `self.flag`. Follow the order: the base `__init__` runs first, jumps down into the override, and there `self.flag` does not exist yet. `AttributeError`, in a line that looks completely innocent. Java and C++ have the same trap with other symptoms.",
          "You can swap the two lines in the subclass, and it works, until the next person writes them in the normal order. So do not let the trap arise. Create the product when it is **first needed**, with `functools.cached_property` for example. Or let the finished product, or a callable for it, come in from outside as an argument. The rule behind it: `__init__` should store things, and not call methods that a subclass may override."],
      c: ["warn","A method that subclasses override must not be called from __init__: it runs before their attributes exist."], bad: ["ccreator"], o: {"mem":{"l":"Too early","c":["super().__init__() calls the override","self.flag is not set yet","AttributeError"],"hl":[2]}},
      f: [["ccreator","mem","bad","self.flag is not set yet"]], note: "@cached_property def transport(self): return self.create_transport()", m: ["super().__init__() calls the override","self.flag is not set yet","AttributeError"] },
    { tag: "CONCEPT", n: "How, not what", h: "Where do you already pass factories around?", 
      p: ["`defaultdict(list)` gets the **class** `list`, not a list: for each missing key it calls it and gets a fresh one. `field(default_factory=dict)` in a dataclass does the same for each instance, and it has to, because a single `{}` as default would be shared by all. `sqlite3` lets you set a `row_factory`, asyncio a `task_factory`, logging a record factory. All of these are the same idea: hand over *how to make it* instead of *the thing*.",
          "In configuration files the class cannot be handed over, so its path is: `\"myapp.storage.S3Storage\"`. Django does it with `STORAGES`, and `logging.config.dictConfig` has the special key `\"()\"` for a callable of your own. A small function with `importlib.import_module` and `getattr` turns the text into the class. Use this only for settings that **you** write. A path that comes from a request would let strangers choose which code of your program is called."],
      c: ["key","default_factory, row_factory, a dotted path in the settings: always “how to make it” instead of “the thing”."], on: ["product"], o: {"mem":{"l":"How, not what","c":["defaultdict(list)","a missing key calls list()","a new list per key"],"hl":[2]}},
      f: [["product","mem","good","a missing key calls list()"]], note: "@dataclass class Order: items: list = field(default_factory=list)", m: ["defaultdict(list)","a missing key calls list()","a new list per key"] },
    { tag: "TRADE-OFF", n: "The price", h: "What does it cost, and when do you leave it out?", 
      p: ["In return for its freedom the classic form grows **two parallel trees**: for each product a creator. Five transports make ten classes, and five of them contain one line. The reader pays as well. `plan_delivery()` no longer says what is delivered with, and “go to definition” ends at an abstract method. With a registry it is worse, for the editor cannot follow a text to a class at all. Tests and a good error message have to make up for that.",
          "So ask how many kinds there are and who adds them. **One** kind: call the constructor, nothing else. Two that you know: an `if` or a dict in one function. Kinds that other teams or plugins add: a registry. A framework whose flow others extend: the classic form with hooks. Going from one to the next is easy in Python. Going ahead of time costs you each day, and a constructor call is not a design error."],
      c: ["key","One kind: constructor. A few: a dict. Foreign plugins: a registry. A flow with gaps: the classic form."], on: ["ccreator"], o: {"mem":{"l":"The price","c":["5 products in the classic form","a creator for each","10 classes, 5 of them with one line"],"hl":[2]}},
      f: [["ccreator","mem","good","a creator for each"]], note: "Ship()   # perfectly fine, as long as there are only ships", m: ["5 products in the classic form","a creator for each","10 classes, 5 of them with one line"] },
    { tag: "INTERVIEW", n: "Next to its neighbours", h: "How do you keep the factories apart?", 
      p: ["Three terms get mixed up. A **simple factory** is a function or a dict that picks a class by a value; it is not in the GoF book, and it is what most people mean. **Factory Method** leaves the choice to an overridable method, inside a class that has other work. **Abstract Factory** is an object with *several* creating methods whose products belong together. If asked, say what decides: a value, a subclass, or the factory object you were given.",
          "Then bring it to Python before you are asked: “In Python I usually pass the class or use a dict; I use an overridable method when a base class has a fixed flow, such as Django’s class-based views.” Typical follow-up questions: why return `cls(…)`, how does a registry get filled, what is risky about calling the hook in `__init__`, how do you test it. You have an answer to each of them now, and an example with ships."],
      c: ["key","A value decides: simple factory. A subclass decides: Factory Method. The object you were given decides: Abstract Factory."], on: ["creator"], o: {"mem":{"l":"Next to its neighbours","c":["“Is a dict of classes a Factory Method?”","who decides? a value","strictly a simple factory, with the same purpose"],"hl":[2]}},
      f: [["creator","mem","good","who decides? a value"]], note: "REGISTRY[kind]() · self.create_transport() · cloud.storage(), cloud.queue()", m: ["“Is a dict of classes a Factory Method?”","who decides? a value","strictly a simple factory, with the same purpose"],
      table: [["Form","Who decides which class?"],["Simple factory","a value, looked up in a function or dict"],["Factory Method","the subclass, by overriding a method"],["Abstract Factory","the factory object that was handed in, for a whole family"],["Builder","nobody: one class, put together in steps"],["Prototype","an existing object that is copied"]] },
    { tag: "RECAP", n: "In short", h: "What stays?", 
      p: ["The code that uses a thing should not decide which class it is. Pull the one constructor call out, and choose the smallest form that does the job: a class as an argument, a dict, a class method with a name, a registry, and only for a flow with several gaps the classic subclass with an overridden method. All of them answer the same question, and all of them leave the logic untouched when a new kind arrives.",
          "Back to the delivery app: `Logistics` plans, and it has not been edited since the trucks. Rail came last week as one new file with one class, and a line in the list of plugin modules. But one thing is still open. Ships need a harbour, trucks need a ramp, and if somebody combines a ship with a ramp, no factory method will notice it. Products that must fit together are the subject of the next lesson."],
      c: ["key","The logic asks for an object, somebody else decides which. In Python: as small as possible."], on: ["client"], o: {"mem":{"l":"In short","c":["a new kind: rail","one class, one registration","plan_delivery() unchanged"],"hl":[2]}},
      f: [["client","mem","good","one class, one registration"]], note: "the class as an argument → dict → registry → overridden method", m: ["a new kind: rail","one class, one registration","plan_delivery() unchanged"],
      table: [["Question","Answer"],["Only ever one class?","call the constructor"],["Chosen by the caller?","pass the class or a partial"],["Chosen by a text?","dict, later a registry"],["Another way to build the same class?","@classmethod from_…, return cls(…)"],["A base class with a fixed flow?","abstract create_x(), overridden"]] },
  ],
  code: { title: 'PYTHON', name: "main.py", src: `from abc import ABC, abstractmethod
from functools import partial

# ---- products
class Transport(ABC):
    @abstractmethod
    def deliver(self, parcel: str) -> str: ...

class Truck(Transport):
    def deliver(self, parcel): return f"truck drives {parcel}"

class Ship(Transport):
    def __init__(self, flag="NL"): self.flag = flag
    def deliver(self, parcel): return f"ship ({self.flag}) carries {parcel}"

# ---- classic: the creator has the logic, and gaps for subclasses
class Logistics(ABC):
    def plan_delivery(self, parcel):
        transport = self.create_transport()              # the factory method
        return f"{self.papers()}; {transport.deliver(parcel)}"
    def papers(self): return "waybill"                   # a hook with a default
    @abstractmethod
    def create_transport(self) -> Transport: ...

class RoadLogistics(Logistics):
    def create_transport(self): return Truck()

class SeaLogistics(Logistics):                           # differs in more than the product
    def papers(self): return "customs form"
    def create_transport(self): return Ship()

for creator in (RoadLogistics(), SeaLogistics()):
    print(creator.plan_delivery("box-42"))

class RailLogistics(Logistics): pass                     # forgot the override
try: RailLogistics()
except TypeError: print("RailLogistics cannot be created: create_transport is missing")

# ---- the short form: a class is already a factory
class Shipping:
    def __init__(self, make_transport=Truck): self.make_transport = make_transport
    def send(self, *parcels): return [self.make_transport().deliver(p) for p in parcels]

class FakeTransport(Transport):
    sent = []
    def deliver(self, parcel): self.sent.append(parcel); return "ok"

print(Shipping().send("a"), Shipping(partial(Ship, flag="PA")).send("b"))
Shipping(FakeTransport).send("c", "d")
print("the fake saw:", FakeTransport.sent)`, out: `waybill; truck drives box-42
customs form; ship (NL) carries box-42
RailLogistics cannot be created: create_transport is missing
['truck drives a'] ['ship (PA) carries b']
the fake saw: ['c', 'd']
` },
  codes: [{ title: 'PYTHON', name: "registry.py", src: `# Text to class: a registry that fills itself, refuses doubles and helps with typing errors.
class Transport:
    registry = {}
    def __init_subclass__(cls, kind=None, **kw):
        super().__init_subclass__(**kw)
        if kind is None: return                          # an intermediate class is not registered
        if kind in Transport.registry:
            raise TypeError(f"{kind!r} is already taken by {Transport.registry[kind].__name__}")
        Transport.registry[kind] = cls

    @classmethod
    def create(cls, kind, *args):
        try: found = cls.registry[kind]
        except KeyError:
            raise ValueError(f"unknown transport {kind!r}, known: {', '.join(sorted(cls.registry))}") from None
        return found(*args)

print("before any class statement has run:", Transport.registry)

class Truck(Transport, kind="road"):
    def go(self): return "drives"
class Motorised(Transport): pass                         # no kind: stays out
class Drone(Motorised, kind="air"):
    def go(self): return "flies"

print("afterwards:", sorted(Transport.registry))
print(Transport.create("air").go(), Transport.create("road").go())

for action in (lambda: Transport.create("rode"), lambda: type("Van", (Transport,), {}, kind="road")):
    try: action()
    except (ValueError, TypeError) as e: print(type(e).__name__ + ":", e)`, out: `before any class statement has run: {}
afterwards: ['air', 'road']
flies drives
ValueError: unknown transport 'rode', known: air, road
TypeError: 'road' is already taken by Truck
` }, { title: 'PYTHON', name: "constructors.py", src: `from datetime import datetime
from decimal import Decimal
from functools import cached_property

class Money:
    def __init__(self, amount: Decimal, currency: str):  # finished values only
        self.amount, self.currency = amount, currency
    @classmethod
    def from_text(cls, text):
        amount, currency = text.split()
        return cls(Decimal(amount), currency)            # cls, not Money
    @classmethod
    def from_cents(cls, cents, currency): return cls(Decimal(cents) / 100, currency)
    def __repr__(self): return f"{type(self).__name__}({self.amount} {self.currency})"

class Price(Money): pass
print(Money.from_text("12.50 INR"), Price.from_text("3 USD"), Price.from_cents(199, "EUR"))

class Stamp(datetime): pass                              # the standard library does the same
print(type(Stamp.fromisoformat("2027-01-01")).__name__, dict.fromkeys("ab", 0))

# The trap: the base class calls the hook before the subclass is ready
class Eager:
    def __init__(self): self.transport = self.create()
class Ferry(Eager):
    def __init__(self, flag):
        super().__init__()                               # jumps down into create() …
        self.flag = flag                                 # … before this line has run
    def create(self): return f"ferry under {self.flag}"
try: Ferry("SE")
except AttributeError as e: print("too early:", e)

class Lazy:
    @cached_property
    def transport(self): return self.create()            # only at the first use, then remembered
class LazyFerry(Lazy):
    def __init__(self, flag): super().__init__(); self.flag = flag
    def create(self): return f"ferry under {self.flag}"
print("lazy:", LazyFerry("SE").transport)`, out: `Money(12.50 INR) Price(3 USD) Price(1.99 EUR)
Stamp {'a': 0, 'b': 0}
too early: 'Ferry' object has no attribute 'flag'
lazy: ferry under SE
` }],
  quiz: [["In the classic form, who decides which class is created?",["The client, by an argument","The subclass that overrides the factory method","The product"],1,"The base class calls self.create_x(), and self decides."],["`Shipping(Ship)` or `Shipping(Ship())`: what is the difference?",["None","With the class the receiver can make a new ship whenever it needs one","The second is an Abstract Factory"],1,"The class is a factory, the instance is one shared thing."],["A self-registering class is unknown in production. Why?",["Its module was never imported","Python sorts the registry","The garbage collector removed it"],0,"Registration happens when the class statement runs."]],
  cheat: ["Intent: the logic asks for an object, a subclass (or a callable, or a table) decides which class.","Roles: Product, ConcreteProduct, Creator (has the logic), ConcreteCreator (overrides).","Smallest form: pass the class: `Shipping(Ship)`, `partial(Ship, flag=\"NL\")`.","Text to class: `{\"sea\": Ship}[kind]()`. Unknown name: `ValueError` with the known names.","Other ways in: `@classmethod def from_text(cls, …): return cls(…)`.","Self-registration: decorator or `__init_subclass__`. It needs the import, and a check for doubles.","Never call an overridable method from `__init__`: use `cached_property` or an argument.","Only the product differs: no subclass. A flow with several gaps: the classic form."],
}),
/* == end dp-factory-method == */
/* == dp-abstract-factory == */
'dp-abstract-factory': lesson({
  min: 34,
  learn: ["Recognise products that must fit together","Name the five participants and who knows whom","Say which kind of change gets cheap and which gets expensive","Write a family as a class, a frozen dataclass or a module","Decide the family once, at the composition root","Use an in-memory family in tests, and handle features that only one family has"],
  met: ["Input", "Operation", "Result"],
  boxes: [["client","Client","user","uses interfaces"],["af","AbstractFactory","layers","storage(), queue()"],["cf","ConcreteFactory","cloud","one family"],["pa","Family A","box","S3 + SQS"],["pb","Family B","box","GCS + Pub/Sub"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Half and half", h: "How can a program end up half in one cloud and half in another?", 
      p: ["An upload service runs on AWS or on Google Cloud, depending on the customer. It needs a storage and a queue. In `upload.py` somebody wrote `S3Storage() if CLOUD == \"aws\" else GcsStorage()`, and in `events.py` a similar line for the queue. Each line is correct. Then a third file gets a new path, the `else` is missing, and for one customer the file lies in Google’s storage while the message about it goes to an Amazon queue that nobody reads.",
          "No single object is broken here. Both work, they only do not belong together. Such **families** are everywhere: a button and a dialog of one theme, the quoting rules and the types of one database, a lock and the process that uses it. As long as each part is chosen in its own place, the fitting together is a matter of discipline. The pattern of this lesson turns it into a matter of construction."],
      c: ["warn","If parts that belong together are chosen in separate places, one day somebody chooses them differently."], bad: ["pa"], o: {"mem":{"l":"Half and half","c":["storage and queue chosen in two files","one `else` is forgotten","file in Google’s cloud, message in Amazon’s"],"hl":[2]}},
      f: [["pa","mem","bad","one `else` is forgotten"]], note: "store = S3Storage() if aws else GcsStorage()      # events.py decides again, on its own", m: ["storage and queue chosen in two files","one `else` is forgotten","file in Google’s cloud, message in Amazon’s"] },
    { tag: "CONCEPT", n: "One decision", h: "What does an Abstract Factory promise?", 
      p: ["One object creates **all** parts of a family. The client gets it ready-made and asks: `cloud.storage()`, `cloud.queue()`. If this object is an `AwsFactory`, both answers come from Amazon, and there is no way to get a mixed pair, because nobody can choose a part any more, only the whole. In the words of the GoF book: an interface for creating families of related or dependent objects without specifying their concrete classes.",
          "Compare it with the last lesson. Factory Method left open *which class* is created for **one** product, and a subclass answered. Here several creating methods sit together on an object of their own, and this object is **handed in**. So the client does not have to be subclassed. Changing the family means handing over another object: one line at the start of the program, while `upload.py` and `events.py` keep every character."],
      c: ["key","Choose the family, not the parts. What comes from one factory fits together."], on: ["client"], o: {"mem":{"l":"One decision","c":["AwsFactory is handed in",".storage() and .queue()","S3 and SQS, and never a mixture"],"hl":[2]}},
      f: [["client","mem","good",".storage() and .queue()"]], note: "cloud = AwsFactory(); store, events = cloud.storage(), cloud.queue()", m: ["AwsFactory is handed in",".storage() and .queue()","S3 and SQS, and never a mixture"] },
    { tag: "CONCEPT", n: "Five roles", h: "Who takes part?", 
      p: ["The **AbstractFactory** is an interface with one creating method per product: `storage()`, `queue()`. A **ConcreteFactory** implements it for one family: `AwsFactory`, `GcpFactory`. Each kind of product has an interface, the **AbstractProduct**: `Storage` with `put()`, `Queue` with `send()`. Under it stand the **ConcreteProducts**: `S3Storage`, `GcsStorage` and so on. The **Client** knows the three interfaces and no concrete name at all.",
          "Draw it as a grid and it becomes simple. The rows are the families, the columns are the kinds of product, and every cell is a class. A concrete factory is **one row**. An abstract product is **one column**. With three families and two products there are six product classes, three factories and three interfaces: twelve. That is a lot for a small program, and the number tells you that the pattern has to earn its keep."],
      c: ["key","Think of a grid: rows are families, columns are products. A concrete factory hands out one row."], on: ["af"], o: {"mem":{"l":"Five roles","c":["3 families × 2 products","one class per cell","6 products + 3 factories + 3 interfaces"],"hl":[2]}},
      f: [["af","mem","good","one class per cell"]], note: "rows: aws, gcp, memory · columns: storage, queue", m: ["3 families × 2 products","one class per cell","6 products + 3 factories + 3 interfaces"], hub: [["java","dp-abstract-factory"]] },
    { tag: "SOLUTION", n: "The client", h: "What does the code look like that uses a family?", 
      p: ["`Uploader` takes the factory in its constructor and asks for what it needs: `self.store = cloud.storage()`, `self.events = cloud.queue()`. After that it works with the two parts and forgets the factory. `upload()` stores the data, sends a message, and contains no cloud name, no `if`, no import of an SDK. You can read it aloud as the business rule it is: store the file, then tell the others.",
          "One more simplification is worth a thought. If the client needs **both parts once**, you could also hand in the two parts themselves, already created: `Uploader(store, events)`. That is ordinary dependency injection, and it is easier to read and to test. The factory is the right argument when the client has to create parts *later* or *several times*, one queue per tenant for example, and each time in the matching family. Otherwise let the start of the program use the factory, and give the client only the results."],
      c: ["key","Hand in the factory if the client creates parts itself and repeatedly. Otherwise hand in the finished parts."], on: ["client"], o: {"mem":{"l":"The client","c":["a queue for each new tenant","the client asks the factory again","always from the same family"],"hl":[2]}},
      f: [["client","mem","good","the client asks the factory again"]], note: "class Uploader: def __init__(self, cloud: CloudFactory): self.store, self.events = cloud.storage(), cloud.queue()", m: ["a queue for each new tenant","the client asks the factory again","always from the same family"] },
    { tag: "THEORY", n: "Two directions", h: "What gets cheap, and what gets expensive?", 
      p: ["Look at the grid again. A new **family**, Azure, is a new row: one factory and its products, all in new files. No existing line changes. That is open/closed at its best. But a new **product**, a cache, is a new column: the interface gets `cache()`, and at that moment *every* factory is incomplete, yours, the one of the other team, and the fake in the tests. With an ABC each of them raises `TypeError` until somebody fills the gap.",
          "So the pattern does not make change cheap. It makes **one direction** cheap and the other one expensive, and you choose which. Draw the grid, and ask along which side it will grow. If new kinds of product come every month and new families never, this is the wrong tool. A single `create(kind)` makes the columns cheap too, but the type checker then no longer knows what comes back, and a missing cell is noticed only when it is asked for."],
      c: ["warn","New family: one new row, nothing else. New product: every factory has to be edited. Know which way you will grow."], bad: ["af"], o: {"mem":{"l":"Two directions","c":["add Azure, add a cache","new row, new column","0 old files touched, all factories touched"],"hl":[2]}},
      f: [["af","mem","bad","new row, new column"]], note: "def cache(self) -> Cache: ...      # one line here, and every concrete factory is abstract again", m: ["add Azure, add a cache","new row, new column","0 old files touched, all factories touched"] },
    { tag: "SOLUTION", n: "A frozen family", h: "How short does it get in Python?", 
      p: ["Look at `AwsFactory` closely: two methods, each of which calls a constructor. Python can store constructors directly. `Cloud` becomes a frozen dataclass with two fields, `storage` and `queue`, each of type `Callable[[], …]`, and a family is **one instance**: `AWS = Cloud(storage=S3Storage, queue=SqsQueue)`. The use looks the same as before, `cloud.storage()`, since calling a field that holds a class reads like calling a method.",
          "That saves the interface and the three classes, and the type checker still examines each field: a family without a queue cannot be created, because the argument is missing. `frozen=True` keeps somebody from exchanging half a family later. `replace(AWS, queue=ListQueue)` mixes families on purpose, for a test, and everybody can see it. Return to classes when a family has **state of its own**, such as a session, a region or credentials that all its products share."],
      c: ["key","A family is a value: a frozen dataclass whose fields are constructors. Classes only when the family has state."], on: ["cf"], o: {"mem":{"l":"A frozen family","c":["interface + 3 factory classes","one dataclass, three instances","the same guarantee, a third of the lines"],"hl":[2]}},
      f: [["cf","mem","good","one dataclass, three instances"]], note: "AWS = Cloud(storage=S3Storage, queue=SqsQueue)", m: ["interface + 3 factory classes","one dataclass, three instances","the same guarantee, a third of the lines"] },
    { tag: "SOLUTION", n: "A module per family", h: "Which family do you use every day without seeing it?", 
      p: ["`os.path`. Behind this name lies either the module `posixpath` or the module `ntpath`. Both have the same functions, `join`, `split`, `normpath`, and everything in one of them follows the rules of one system. Python chooses once, when `os` is imported, and your program never asks again. You may even import the other one yourself to handle Windows paths on a Linux server. A module with agreed names **is** a family.",
          "You can build your own in the same way: `clouds/aws.py`, `clouds/gcp.py` and `clouds/memory.py`, each with the functions `storage()` and `queue()`. `importlib.import_module(f\"myapp.clouds.{name}\")` picks one, and only its SDK is loaded: whoever runs on Google does not need `boto3` installed. That is a real advantage over one file with all the classes. The weakness: nothing forces the modules to be complete. mypy does accept a module where a Protocol is expected, if you assign it once."],
      c: ["key","A module with agreed function names is a family too, and only the chosen one gets imported."], on: ["pb"], o: {"mem":{"l":"A module per family","c":["os.path on two systems","posixpath or ntpath, chosen at import","every function follows the same rules"],"hl":[2]}},
      f: [["pb","mem","good","posixpath or ntpath, chosen at import"]], note: "cloud: CloudFactory = importlib.import_module(f\"myapp.clouds.{settings.cloud}\")", m: ["os.path on two systems","posixpath or ntpath, chosen at import","every function follows the same rules"] },
    { tag: "CONCEPT", n: "Where it is decided", h: "Who calls AwsFactory()?", 
      p: ["Exactly one place, as far out as possible: `main()`, the `create_app()` of a web application, the start of a worker. There the settings are read, the family is chosen and handed on. This place has a name, **composition root**. Everything further in gets what it needs and asks no questions. If a function deep inside calls `get_cloud()`, which reads the environment variable again, then you have the scattered decision back, only better hidden.",
          "The start is also the right place for everything the family **shares**. Both AWS products need one session and one region; the factory creates the session once and passes it to each product. And whoever opens something has to close it: make the factory a context manager, so that `with AwsFactory(settings) as cloud:` in `main()` cleans up at the end. That the program has only one such object is a result of creating it once. It needs no Singleton for that."],
      c: ["key","Read the settings once, choose the family once, hand it on. Whoever asks again deep inside has decided again."], on: ["client"], o: {"mem":{"l":"Where it is decided","c":["CLOUD=gcp","main() chooses GcpFactory","no other module reads the variable"],"hl":[2]}},
      f: [["client","mem","good","main() chooses GcpFactory"]], note: "def main(): with FAMILIES[settings.cloud](settings) as cloud: run(Uploader(cloud))", m: ["CLOUD=gcp","main() chooses GcpFactory","no other module reads the variable"] },
    { tag: "CASE", n: "The family of the tests", h: "What is the most useful family of all?", 
      p: ["The one that does not exist anywhere: `MemoryCloud`. Its storage is a dict, its queue a list. A test creates it, runs `Uploader(cloud).upload(\"a.txt\", b\"hi\")`, and then looks inside: is the file there, was exactly one message sent? No network, no credentials, no container, a few milliseconds. And because the whole family is exchanged, no test can write to the real storage by accident, which happens sooner or later when each part is patched on its own.",
          "This is often the best reason for the pattern in a backend, even if there is only one real cloud: production and tests are already two families. Do not let the fake become too friendly, though. If S3 refuses keys with more than 1,024 bytes and the dict takes everything, the tests are green and production is red. So write one set of **contract tests** and run it against each family: the fake on every commit, the real ones at night."],
      c: ["key","Production and tests are two families. One contract test for all of them keeps the fake honest."], on: ["pb"], o: {"mem":{"l":"The family of the tests","c":["Uploader(MemoryCloud())","upload, then look into the dict and the list","tested without network or patching"],"hl":[2]}},
      f: [["pb","mem","good","upload, then look into the dict and the list"]], note: "@pytest.fixture(params=[memory, aws]) def cloud(request): …", m: ["Uploader(MemoryCloud())","upload, then look into the dict and the list","tested without network or patching"] },
    { tag: "PROBLEM", n: "Uneven families", h: "What if only one family can do something?", 
      p: ["S3 can keep old versions of a file, and the other storage cannot, or calls it something else. Now there are three temptations. You take `versions()` **out** of the interface, and nobody may use it any more; then the interface shrinks to the smallest common part. You put it **in**, and one family raises `NotImplementedError` in the middle of the night. Or the client checks `isinstance(store, S3Storage)`, and the concrete class is back in the logic.",
          "An honest way is to make the difference **visible**. Give the strange capability its own small interface, `Versioned`, and let the client ask for the capability and not for the brand. Or a field `supports_versions`, as Django does with `connection.features`. Then decide what should happen without it, and write it down: leave the button out, or keep versions yourself. And sometimes the right answer is that your families are not one family. Two programs with a common core are more honest than an interface full of exceptions."],
      c: ["warn","Do not ask which brand it is, ask what it can do. And decide what happens if it cannot."], bad: ["af"], o: {"mem":{"l":"Uneven families","c":["restore an old version","isinstance(store, Versioned)?","yes: offer it, no: leave the button out"],"hl":[2]}},
      f: [["af","mem","bad","isinstance(store, Versioned)?"]], note: "if connection.features.supports_json_field: …", m: ["restore an old version","isinstance(store, Versioned)?","yes: offer it, no: leave the button out"] },
    { tag: "PROBLEM", n: "Leaks", h: "How does the concrete class creep back in?", 
      p: ["Mostly through a **type hint**. `def storage(self) -> S3Storage` is true, and yet wrong: the editor now offers `bucket` and `generate_presigned_url` to everybody, somebody uses it, and the next family fails. Declare the interface, `-> Storage`. Error types leak in the same way. If the client writes `except botocore.exceptions.ClientError`, it knows Amazon. So each product translates: outwards comes `StorageError`, with the original error as its cause.",
          "Another illness is the **fat factory** with fifteen creating methods, from the queue to the PDF writer, because it was so practical to have everything in one object. Then every client depends on everything, and every test family must supply fifteen parts. Ask for each product: must it *match* the others? If not, it does not belong in this family. What remains are two or three small factories, or Protocols with just those methods that a client really calls."],
      c: ["warn","Return types and exceptions must be those of the interface. And only what has to match belongs in one factory."], bad: ["client"], o: {"mem":{"l":"Leaks","c":["def storage(self) -> S3Storage","somebody calls .bucket","works on AWS, AttributeError on GCP"],"hl":[2]}},
      f: [["client","mem","bad","somebody calls .bucket"]], note: "except ClientError as e: raise StorageError(key) from e", m: ["def storage(self) -> S3Storage","somebody calls .bucket","works on AWS, AttributeError on GCP"] },
    { tag: "CASE", n: "In real libraries", h: "Where can you look at a grown-up one?", 
      p: ["In the standard library: `multiprocessing.get_context(\"spawn\")` returns an object with `Process`, `Queue`, `Lock` and `Pool`, all made for the same way of starting processes. A lock from the fork context in a spawned process is refused with a `RuntimeError`, which is the mixed family of step 1, caught. An asyncio event loop is one too: `loop.create_future()` and `loop.create_task()` let another loop, uvloop for instance, hand out objects of its own that fit it.",
          "In frameworks the databases are the classic case. A Django backend is a `DatabaseWrapper` that brings its own `ops`, `features`, `introspection` and schema editor for one database, and the ORM only asks `connection.ops.quote_name(\"user\")`. A SQLAlchemy dialect brings the compilers for statements, types and DDL. In both, a new database is a new package by somebody else, and a new *kind* of helper is a change in every backend: the two directions again, at full size."],
      c: ["key","get_context(), the event loop, Django backends, SQLAlchemy dialects: one object, and all its parts match."], on: ["cf"], o: {"mem":{"l":"In real libraries","c":["get_context(\"spawn\")",".Process, .Queue, .Lock","all for the same start method"],"hl":[2]}},
      f: [["cf","mem","good",".Process, .Queue, .Lock"]], note: "ctx = multiprocessing.get_context(\"spawn\"); q = ctx.Queue(); p = ctx.Process(target=work, args=(q,))", m: ["get_context(\"spawn\")",".Process, .Queue, .Lock","all for the same start method"] },
    { tag: "INTERVIEW", n: "Said in one breath", h: "How do you answer when they ask for the difference?", 
      p: ["“Factory Method is **one** creating method that a subclass overrides. Abstract Factory is **an object** with several creating methods, and I hand it in, so that what it creates fits together. Internally its methods are often factory methods.” With that, the usual question is answered: one product by inheritance, a family by composition. Builder is further away. It puts **one** complicated object together in several steps, while a factory returns each part at once.",
          "Then they want judgement. When not? “If there is only one product, or the parts do not have to match: then a dict or ordinary injection is enough.” What is the weak point? “A new kind of product touches every factory.” And how in Python? “A frozen dataclass of constructors or a module per family, chosen once in main.” If you can add that your in-memory family is the reason you use it, the answer sounds like work and not like a book."],
      c: ["key","One product by subclass: Factory Method. A matching family by a handed-in object: Abstract Factory."], on: ["af"], o: {"mem":{"l":"Said in one breath","c":["“Why not simply two dicts?”","two lookups can use two different keys","one lookup, one family"],"hl":[2]}},
      f: [["af","mem","good","two lookups can use two different keys"]], note: "FAMILIES[name]   # one decision instead of STORAGES[name] and QUEUES[name]", m: ["“Why not simply two dicts?”","two lookups can use two different keys","one lookup, one family"],
      table: [["","Factory Method","Abstract Factory"],["Creates","one product","several that fit together"],["Chosen by","a subclass","an object that is handed in"],["Cheap to add","a product variant","a whole family"],["Expensive to add","(nothing special)","a new kind of product"]] },
    { tag: "RECAP", n: "In short", h: "What do you take along?", 
      p: ["If parts have to match, do not choose the parts but the family. One object, handed in, creates them all. In Python this object is a frozen dataclass of constructors, a module with agreed names, or a small class if the parts share a session. It is chosen once, at the start of the program. New families are cheap, and new kinds of product are dear, so check in which direction you will grow before you begin.",
          "The upload service now has three families: Amazon, Google and the one in memory. The customer with the lost messages is happy, and since then it cannot happen again, because there is no place left where it could go wrong. What remains is an old sore spot: `S3Storage` itself has eleven optional settings, and its constructor call fills half the screen. How do you build one complicated object without getting lost? By steps, and that is the Builder."],
      c: ["key","Choose once, create everything from one hand, and keep the interface small."], on: ["client"], o: {"mem":{"l":"In short","c":["three families, two products","one line in main() decides","every pair matches"],"hl":[2]}},
      f: [["client","mem","good","one line in main() decides"]], note: "run(Uploader(FAMILIES[settings.cloud]))", m: ["three families, two products","one line in main() decides","every pair matches"],
      table: [["Aspect","Answer"],["Problem","parts that must match are chosen in separate places"],["Roles","AbstractFactory, ConcreteFactory, AbstractProduct, ConcreteProduct, Client"],["Python form","frozen dataclass of constructors · module per family · class with shared state"],["Cheap","a new family, also the one for tests"],["Expensive","a new kind of product: every factory"],["Leave it out if","there is one product, or nothing has to match"]] },
  ],
  code: { title: 'PYTHON', name: "main.py", src: `from abc import ABC, abstractmethod

# ---- the columns: one interface per kind of product
class Storage(ABC):
    @abstractmethod
    def put(self, key, data): ...
class Queue(ABC):
    @abstractmethod
    def send(self, msg): ...

# ---- the cells
class S3Storage(Storage):
    def __init__(self, session): self.session = session
    def put(self, key, data): return f"s3://bucket/{key} ({len(data)} B, {self.session})"
class SqsQueue(Queue):
    def __init__(self, session): self.session = session
    def send(self, msg): return f"SQS <- {msg} ({self.session})"
class GcsStorage(Storage):
    def put(self, key, data): return f"gs://bucket/{key} ({len(data)} B)"
class PubSubQueue(Queue):
    def send(self, msg): return f"PubSub <- {msg}"

# ---- the rows: one factory per family
class CloudFactory(ABC):
    @abstractmethod
    def storage(self) -> Storage: ...
    @abstractmethod
    def queue(self) -> Queue: ...

class AwsFactory(CloudFactory):                          # has state: both products share one session
    def __init__(self, region): self.session = f"session {region}"
    def storage(self): return S3Storage(self.session)
    def queue(self): return SqsQueue(self.session)
class GcpFactory(CloudFactory):
    def storage(self): return GcsStorage()
    def queue(self): return PubSubQueue()

# ---- the client knows the interfaces only
class Uploader:
    def __init__(self, cloud: CloudFactory):
        self.store, self.events = cloud.storage(), cloud.queue()
    def upload(self, key, data):
        return self.store.put(key, data), self.events.send(f"stored {key}")

for cloud in (AwsFactory("eu-west-1"), GcpFactory()):
    print(*Uploader(cloud).upload("a.txt", b"hello"), sep="\\n   ")

# ---- the expensive direction: a new column
class CloudFactory2(CloudFactory):
    @abstractmethod
    def cache(self): ...
class Gcp2(GcpFactory, CloudFactory2): pass              # every family is incomplete now
try: Gcp2()
except TypeError: print("one new product: every factory is incomplete")`, out: `s3://bucket/a.txt (5 B, session eu-west-1)
   SQS <- stored a.txt (session eu-west-1)
gs://bucket/a.txt (5 B)
   PubSub <- stored a.txt
one new product: every factory is incomplete
` },
  codes: [{ title: 'PYTHON', name: "families.py", src: `# The short form: a family is a value. And a family that Python itself brings along.
import ntpath, posixpath
from collections.abc import Callable
from dataclasses import dataclass, replace

class MemoryStorage(dict):
    def put(self, key, data): self[key] = data
class ListQueue(list):
    def send(self, msg): self.append(msg)
class NoisyQueue:
    def send(self, msg): print("   sent:", msg)

@dataclass(frozen=True)
class Cloud:
    name: str
    storage: Callable[[], object]
    queue: Callable[[], object]

MEMORY = Cloud("memory", MemoryStorage, ListQueue)
FAMILIES = {f.name: f for f in (MEMORY, replace(MEMORY, name="noisy", queue=NoisyQueue))}

class Uploader:
    def __init__(self, cloud): self.store, self.events = cloud.storage(), cloud.queue()
    def upload(self, key, data): self.store.put(key, data); self.events.send(f"stored {key}")

u = Uploader(FAMILIES["memory"])
u.upload("a.txt", b"hi")
print("the test looks inside:", u.store, u.events)
print("noisy:"); Uploader(FAMILIES["noisy"]).upload("b.txt", b"ho")

try: Cloud("half", storage=MemoryStorage)                # an incomplete family cannot be created
except TypeError as e: print("TypeError:", str(e).split("()")[1].strip())
try: MEMORY.queue = NoisyQueue                            # and nobody swaps a part later
except AttributeError as e: print(type(e).__name__)

# os.path is one of these two modules: same names, each with the rules of one system
for family in (posixpath, ntpath):
    path = family.join("data", "in", "..", "a.txt")
    print(f"{family.__name__:9} {path:18} {family.normpath(path):12} absolute: {family.isabs('C:/x')}")`, out: `the test looks inside: {'a.txt': b'hi'} ['stored a.txt']
noisy:
   sent: stored b.txt
TypeError: missing 1 required positional argument: 'queue'
FrozenInstanceError
posixpath data/in/../a.txt   data/a.txt   absolute: False
ntpath    data\\in\\..\\a.txt   data\\a.txt   absolute: True
` }, { title: 'PYTHON', name: "contexts.py", local: "uses multiprocessing", src: `# multiprocessing.get_context() is an Abstract Factory: Process, Queue, Lock … for one start method.
import multiprocessing as mp

def work(q, n): q.put(n * n)

if __name__ == "__main__":
    ctx = mp.get_context("spawn")
    q = ctx.Queue()                                       # all three come from the same family
    jobs = [ctx.Process(target=work, args=(q, n)) for n in (2, 3)]
    for p in jobs: p.start()
    print(sorted(q.get(timeout=60) for _ in jobs))
    for p in jobs: p.join()
    print(type(jobs[0]).__name__, "·", ctx.get_start_method())`, out: `[4, 9]
SpawnProcess · spawn
` }],
  quiz: [["What does an Abstract Factory guarantee?",["Fewer classes","What one factory creates fits together","That only one instance exists"],1,"Nobody chooses single parts any more, only the family."],["Which change is expensive?",["Adding a family","Adding a new kind of product","Handing in another factory"],1,"Each concrete factory must implement the new method."],["Where is the family chosen?",["In each function that needs a part","Once at the start of the program, then handed in","In the constructor of each product"],1,"Choosing again deep inside is the scattered decision of the beginning."]],
  cheat: ["Intent: create a family of objects that fit together, without naming their classes.","Grid: rows = families (a factory each), columns = products (an interface each).","Cheap: a new row. Expensive: a new column, because every factory is affected.","Python: `@dataclass(frozen=True) class Cloud: storage: Callable; queue: Callable`; `AWS = Cloud(S3, Sqs)`.","Or a module per family: `import_module(f\"clouds.{name}\")`. Model: `os.path` = posixpath or ntpath.","Choose once in `main()` (composition root), then hand in. No `get_cloud()` deep inside.","Best family: the one in memory, for tests; contract tests keep it honest.","Ask for a capability, not a brand. Return types and exceptions are those of the interface."],
}),
/* == end dp-abstract-factory == */
/* == dp-builder == */
'dp-builder': lesson({
  min: 34,
  learn: ["Solve long constructors with keywords and a frozen dataclass first","Recognise the cases in which a builder is still worth it","Collect in steps and check the whole in build()","Write fluent builders, and builders that return a new one at each step","Separate the recipe (director) from the rendering (builder)","Use builders for test data and for prompts with a budget"],
  met: ["Input", "Operation", "Result"],
  boxes: [["client","Client","user","says what it wants"],["director","Director","route","order of the steps"],["builder","Builder","gear","collects the parts"],["cbuilder","ConcreteBuilder","tool","one representation"],["product","Product","check","finished and valid"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Eleven arguments", h: "Which of these values is the timeout?", 
      p: ["`Request(\"https://api.example\", \"POST\", None, {\"a\": 1}, None, 5, 3, None)`. Somebody wrote this line, it runs, and nobody can read it. Is 5 the timeout or the number of retries? If a colleague inserts a new parameter in the middle, all the calls shift, and some of them still run. Books call it the **telescoping constructor**: each new option makes it longer, and in Java one even writes a whole row of them, with three, four and five parameters.",
          "The obvious way out makes it worse: `r = Request()`, and then `r.url = …`, `r.method = …`, line by line. That is readable, but between the lines there is an object that is **half finished**. Nothing stops you from sending it without an address, and no place in the program knows when it is complete. So there are two wishes: a readable call, and no moment in which an invalid object exists. Keep both in mind, because they decide which solution fits."],
      c: ["warn","Long positional calls cannot be read, and setting attributes afterwards leaves half-finished objects about."], bad: ["product"], o: {"mem":{"l":"Eleven arguments","c":["8 positional values","which one is the timeout?","you have to look up the signature"],"hl":[2]}},
      f: [["product","mem","bad","which one is the timeout?"]], note: "Request(\"https://api.example\", \"POST\", None, {\"a\": 1}, None, 5, 3, None)", m: ["8 positional values","which one is the timeout?","you have to look up the signature"] },
    { tag: "SOLUTION", n: "Keywords first", h: "Does Python need a builder for that?", 
      p: ["Mostly not. Names solve the first wish: `Request(url, method=\"POST\", timeout=5)`. A `*` in the signature, or `kw_only=True` in a dataclass, makes the names compulsory, so nobody can write the unreadable form any more. Defaults take care of what is not said. `@dataclass(frozen=True)` solves the second wish: the object is complete when it comes into being, and cannot be changed later. `__post_init__` is the place where the values are checked against each other.",
          "Changed copies come from `dataclasses.replace(req, timeout=30)`, and since Python 3.13 from `copy.replace()` too, which works for named tuples and dates as well. This runs through `__init__` again, so the check runs again. A large part of all builders in Java exists only because the language has no keyword arguments. If you translate such a class line by line, you write forty lines for something that is a signature in Python. So begin here, always."],
      c: ["key","Keyword-only arguments, a frozen dataclass and __post_init__ replace most builders."], on: ["product"], o: {"mem":{"l":"Keywords first","c":["Request(url, method=\"POST\", timeout=5)","__init__, then __post_init__","readable, checked, unchangeable"],"hl":[2]}},
      f: [["product","mem","good","__init__, then __post_init__"]], note: "@dataclass(frozen=True, kw_only=True) class Request: url: str; method: str = \"GET\"; timeout: float = 10", m: ["Request(url, method=\"POST\", timeout=5)","__init__, then __post_init__","readable, checked, unchangeable"] },
    { tag: "CONCEPT", n: "What is left", h: "When is one single call not enough?", 
      p: ["When you do not know everything **at the same moment**. A search page has five filters, and each one is there or not. A report gets a table for each region, and only the loop knows how many there are. A prompt gets as many documents as fit. Then the parts come one after the other, with `if` and `for` in between, and some object has to hold them until the end. This object is the **builder**, and the last call, `build()`, turns the collection into the finished product.",
          "The GoF book gives a second reason: “separate the construction of a complex object from its representation, so that the same construction process can create different representations.” The same steps, title, paragraph, table, give HTML once and Markdown once. Keep the two reasons apart. The first one, building bit by bit, you meet every week. The second one is rarer, and only there do you need the full cast with a *director*."],
      c: ["key","A builder is worth it when parts arrive one by one, or when the same steps lead to different results."], on: ["builder"], o: {"mem":{"l":"What is left","c":["five optional filters from a form","if … add, if … add, then build()","one finished query"],"hl":[2]}},
      f: [["builder","mem","good","if … add, if … add, then build()"]], note: "q = Query(\"orders\"); if city: q.where(\"city = ?\", city); …; sql, args = q.build()", m: ["five optional filters from a form","if … add, if … add, then build()","one finished query"], hub: [["java","dp-builder"]] },
    { tag: "SOLUTION", n: "Collect, then build", h: "What is the simplest builder?", 
      p: ["A class with a few lists and a method at the end. `ReportBuilder` has `self.parts = []`, its methods append something, and `build()` returns the product. Until then no product exists, only a builder, which is a **different type**. That is the trick: a function that wants a `Report` cannot be given a half-finished one by accident, and the type checker sees the difference too. Unfinished and finished are two classes, not two states of one class.",
          "The smallest builder of all you know already: a list and `\"\".join(parts)`. Collect strings in a mutable object, create the immutable one at the end. `bytearray` and `bytes` are the same pair. You see from it what makes a good builder: it is mutable, short-lived and private to one function, while the product is immutable and may travel through the whole program. If your builder lives longer than one function, look twice."],
      c: ["key","The builder is mutable and short-lived, the product immutable. They are two types, so nothing half-finished escapes."], on: ["builder"], o: {"mem":{"l":"Collect, then build","c":["parts = [\"a\", \"b\"]","\"\".join(parts)","a finished str; the list is thrown away"],"hl":[2]}},
      f: [["builder","mem","good","\"\".join(parts)"]], note: "def build(self) -> Report: return Report(self.title, tuple(self.parts))", m: ["parts = [\"a\", \"b\"]","\"\".join(parts)","a finished str; the list is thrown away"] },
    { tag: "THEORY", n: "The last check", h: "Who notices that the parts do not fit together?", 
      p: ["A single step sees only itself. `json({\"a\": 1})` cannot know whether the method will be GET, because `method(\"POST\")` may still come afterwards. So rules that concern **several** parts belong into `build()`, where everything is on the table: a GET has no body, `json` and `form` exclude each other, a report needs a title. What a step can judge alone, it should refuse at once: a negative timeout is wrong immediately, and then the error points to the line that caused it.",
          "Think of the person who reads the message. “ValueError: invalid request” is no help when twelve steps lie behind it. Collect all the complaints, and raise once: “GET cannot have a body; timeout must be positive”. And do not write the rules twice. If the product is a dataclass with `__post_init__`, the rules live **there**, since the product can be created without the builder too. `build()` then only calls the constructor."],
      c: ["key","A step checks its own value, the whole is checked at the end. Best in the product itself, so nobody gets around it."], on: ["builder"], o: {"mem":{"l":"The last check","c":[".json(…) without a method","build(): GET with a body","ValueError, and no request exists"],"hl":[2]}},
      f: [["builder","mem","good","build(): GET with a body"]], note: "if self._body is not None and self._method == \"GET\": raise ValueError(\"GET cannot have a body\")", m: [".json(…) without a method","build(): GET with a body","ValueError, and no request exists"] },
    { tag: "CONCEPT", n: "A sentence of steps", h: "Why does every step return self?", 
      p: ["So that the next call can hang on to it: `RequestBuilder(url).method(\"POST\").header(\"X-Id\", \"7\").json(data).build()`. This is called a **fluent interface**. Put it into parentheses, one step per line, and it reads like a list of wishes, with the diff showing exactly the line that changed. For the type checker, annotate the result with `Self` from `typing` (Python 3.11): then the steps of a subclass keep the subclass, and completion goes on working.",
          "Returning `self` is convenience, not the pattern. It has a price, too. In Python a method that changes something usually returns `None`, like `list.append`, and so people expect that a method that returns something did **not** change the object. `b2 = b.header(…)` looks like a second builder, and it is the same one. If your steps are mutating, say so in the docstring, or go one step further and really return a new one. That is the step after next."],
      c: ["key","Each step returns self, annotated as Self. It reads well, but it looks as if nothing was changed."], on: ["builder"], o: {"mem":{"l":"A sentence of steps","c":["b.method(\"POST\")","changes b and returns b","the next step hangs on to it"],"hl":[2]}},
      f: [["builder","mem","good","changes b and returns b"]], note: "def header(self, name: str, value: str) -> Self: self._headers[name] = value; return self", m: ["b.method(\"POST\")","changes b and returns b","the next step hangs on to it"] },
    { tag: "PROBLEM", n: "Leftovers", h: "Why does the second request contain the header of the first?", 
      p: ["Three mistakes, and all three are about shared containers. First: `headers = {}` in the class body instead of in `__init__`. This one dict belongs to **all** builders of the program, so a token from one request turns up in the next one, which may be that of another customer. Second: `build()` returns `self._items`, the list itself. The product is finished, somebody calls `add()` once more, and the finished product grows afterwards.",
          "Third: the builder is used again after `build()`. It still holds everything, so the second product contains the parts of the first. You can empty it in `build()`, or forbid a second call, or declare it a feature, but you must decide. Against the first two there is a simple habit: create containers in `__init__`, and hand out copies, best of all immutable ones: `tuple(self._items)`, `dict(self._headers)`. The tests for it are two lines long and worth writing."],
      c: ["warn","Containers in __init__, not in the class. Copies into the product. And decide what happens after build()."], bad: ["cbuilder"], o: {"mem":{"l":"Leftovers","c":["class B: headers = {}","two builders, one dict","the token of customer A in the request of customer B"],"hl":[2]}},
      f: [["cbuilder","mem","bad","two builders, one dict"]], note: "return Request(self._url, self._method, dict(self._headers), tuple(self._items))", m: ["class B: headers = {}","two builders, one dict","the token of customer A in the request of customer B"] },
    { tag: "SOLUTION", n: "A new one each time", h: "How can two queries share a beginning?", 
      p: ["`base = select(User).where(User.active)`. From it you derive `base.order_by(User.name)` and `base.limit(10)`, and neither disturbs the other, because in SQLAlchemy each step returns a **new** object and leaves the old one as it is. SQLAlchemy calls this *generative*, and Django’s querysets do the same. There is no build() in sight either: the statement is valid at any time and is translated when it is executed.",
          "You write it with `copy.copy(self)`, change the copy, return it. But be careful, since the copy is shallow: a list in it would still be the common one. So keep the parts in **tuples** and write `new.filters = self.filters + (cond,)`. Then half-finished builders may be stored, passed on and used as a template, by several threads as well. The price is a small object per step, which nobody notices next to a database. The classic mistake of the user is `q.where(…)` in a line of its own: the result is thrown away, and the filter is missing."],
      c: ["key","Each step returns a changed copy. A begun builder can then be reused, and the parts must be immutable."], on: ["builder"], o: {"mem":{"l":"A new one each time","c":["base.where(\"age > 30\")","copy with one filter more","base itself is unchanged"],"hl":[2]}},
      f: [["builder","mem","good","copy with one filter more"]], note: "def where(self, cond): new = copy.copy(self); new.filters = self.filters + (cond,); return new", m: ["base.where(\"age > 30\")","copy with one filter more","base itself is unchanged"] },
    { tag: "THEORY", n: "The recipe", h: "What does the director do in the classic form?", 
      p: ["Here comes the second reason, two representations. A monthly report consists of a title, a sentence and a table, in this order. That is the **recipe**, and it belongs to the *director*: `monthly(builder, sales)` calls the steps. How a title looks is known by the *concrete builder*: `HtmlBuilder` writes `<h1>`, `MarkdownBuilder` writes `# `. So contents and appearance vary independently: a new report is a new recipe, a new format a new builder, and no combination has to be written.",
          "Notice who hands over the result. The director returns nothing, and the client asks the **builder**. The reason is that the results have no common type: a string here, a PDF object there, a tree of widgets elsewhere. And the director need not be a class. In Python `def monthly(b, sales): …` is enough, since a function that gets its tool as an argument is exactly the role. `HTMLParser` in the standard library is a relative: one reader, and your methods decide what becomes of the events."],
      c: ["key","The director knows the order, the builder knows the form. Two recipes and three formats: five pieces, not six."], on: ["director"], o: {"mem":{"l":"The recipe","c":["monthly(HtmlBuilder(), sales)","title → text → table","<h1>…; with MarkdownBuilder: # …"],"hl":[2]}},
      f: [["director","mem","good","title → text → table"]], note: "def monthly(b, sales): b.title(\"Sales\"); b.text(f\"{len(sales)} regions\"); b.table(sales)", m: ["monthly(HtmlBuilder(), sales)","title → text → table","<h1>…; with MarkdownBuilder: # …"] },
    { tag: "CASE", n: "Test data", h: "Why do good tests read “an order, but cancelled”?", 
      p: ["An order needs a customer, an address, a date, lines and a currency. Most tests are interested in **one** of them. If each test spells out the whole thing, the essential point drowns, and a new required field breaks two hundred tests. So there is one place with valid defaults, and the test says only what is special: `an_order(status=\"cancelled\")`. In Python a function with keyword arguments is usually enough for this, and `replace()` for the variations.",
          "A builder is worth it when there are **words** for the special cases that set several fields at once: `OrderBuilder().cancelled().with_items(3)`. `cancelled()` sets the status *and* the date of the cancellation, since the one is invalid without the other. Libraries do this for you: factory_boy and polyfactory derive such factories from the models, with running numbers and related objects. The rule for both ways: a test names every value that it checks later, even if it happens to be the default."],
      c: ["key","Valid defaults in one place, and the test says only what matters. Whole words for what belongs together."], on: ["cbuilder"], o: {"mem":{"l":"Test data","c":["a test about cancelled orders","an_order().cancelled()","status and date set, the rest is valid"],"hl":[2]}},
      f: [["cbuilder","mem","good","an_order().cancelled()"]], note: "def cancelled(self): return self._with(status=\"cancelled\", cancelled_at=NOON)", m: ["a test about cancelled orders","an_order().cancelled()","status and date set, the rest is valid"] },
    { tag: "CASE", n: "In the library", h: "Where have you used builders already?", 
      p: ["`argparse` is the plainest: `add_argument()` collects, `parse_args()` checks everything and returns the `Namespace`. `EmailMessage` collects headers, text and attachments, and only `as_bytes()` produces the mail. `graphlib.TopologicalSorter` is strict: `add()` collects edges, `prepare()` closes the collection, finds cycles, and after that a further `add()` raises a `ValueError`. `io.StringIO` collects text, and `bytearray` bytes; since Python 3.15 it can hand over its content without a copy, by `take_bytes()`.",
          "Outside the standard library: `requests.Request(…).prepare()` turns a loose description into the finished `PreparedRequest`, which shows nicely that the two are different types. `select()` in SQLAlchemy and the querysets in Django are the generative kind. And in programs with language models a prompt is put together from rules, documents and history, until the budget of tokens is used up. That is a check over the whole, and so it belongs into `build()`."],
      c: ["key","add_argument and parse_args, add and prepare, Request and PreparedRequest: collect first, then close and check."], on: ["cbuilder"], o: {"mem":{"l":"In the library","c":["TopologicalSorter: add(), add()","prepare()","closed: another add() is a ValueError"],"hl":[2]}},
      f: [["cbuilder","mem","good","prepare()"]], note: "p = ArgumentParser(); p.add_argument(\"--n\", type=int); ns = p.parse_args([\"--n\", \"3\"])", m: ["TopologicalSorter: add(), add()","prepare()","closed: another add() is a ValueError"] },
    { tag: "TRADE-OFF", n: "Too much of it", h: "When is a builder just more code?", 
      p: ["If all the values are known at once, it is a constructor with extra steps. Three signs in a review: the builder has the **same fields** as the product and a method for each, so every new field is written three times. `build()` checks nothing and simply passes on. And each use is one single chain, without an `if` or a loop anywhere. All three together mean: delete it and use keywords.",
          "A builder also moves errors. A missing argument of a function is found by the editor, while a forgotten step is found only when `build()` runs. You could have each step return a type of its own, so that `build()` exists only at the end, the *step builder*; in Python this is hardly ever worth the effort. Better: what is **compulsory** goes into the constructor of the builder, `RequestBuilder(url)`, and only the optional things are steps. Then there is nothing one can forget, and the checker helps again."],
      c: ["warn","Same fields, no check, always one chain: that is no builder but a detour. Compulsory values belong into its constructor."], bad: ["director"], o: {"mem":{"l":"Too much of it","c":["RequestBuilder().method(\"GET\").build()","the address is missing, found at run time","RequestBuilder(url): the editor finds it"],"hl":[2]}},
      f: [["director","mem","bad","the address is missing, found at run time"]], note: "Request(url, method=\"POST\", timeout=5)   # one call says it all", m: ["RequestBuilder().method(\"GET\").build()","the address is missing, found at run time","RequestBuilder(url): the editor finds it"] },
    { tag: "INTERVIEW", n: "Neighbours", h: "How do you explain a builder in an interview?", 
      p: ["Begin with the situation, not the diagram: “The parts arrive one by one, and I want a valid, immutable object at the end.” Then the boundary that they are waiting for: “For a long list of options I use keyword arguments and a frozen dataclass in Python.” Then an example that everybody knows, `select().where()`, and the difference between steps that change the builder and steps that return a new one. With that, you have shown the pattern, its limits and its trap.",
          "The neighbours: *Factory Method* decides **which** class is created, in one call. *Abstract Factory* returns several matching parts, each at once. *Builder* returns **one** object, late. *Composite* is often what comes out, a tree of parts. And *Template Method* resembles the director: a fixed order, whose steps are filled by somebody else, there by a subclass and here by an object that you hand in. Whoever can say this sentence has understood both."],
      c: ["key","Factory: which one? Builder: how, piece by piece, and finished only at the end."], on: ["director"], o: {"mem":{"l":"Neighbours","c":["“Why not a dataclass?”","all known at once? → dataclass","parts one by one → builder"],"hl":[2]}},
      f: [["director","mem","good","all known at once? → dataclass"]], note: "which class → Factory Method · which family → Abstract Factory · in which steps → Builder", m: ["“Why not a dataclass?”","all known at once? → dataclass","parts one by one → builder"],
      table: [["Form","Use it when"],["Keywords + frozen dataclass","all values are known at the same moment"],["Collecting builder + build()","parts come from ifs and loops"],["Generative builder","begun builders are shared or reused"],["Director + builders","the same recipe in several representations"],["Function with defaults","test data with one special value"]] },
    { tag: "RECAP", n: "In short", h: "What stays?", 
      p: ["First try the language: names, defaults, a frozen dataclass, a check in `__post_init__`. If the parts arrive one by one, collect them in a builder, and let `build()` create a valid and immutable product. Keep the containers private and hand out copies. If begun builders are to be shared, return a new one at each step. And if the same order of steps gives several representations, separate the recipe from the form. Everything else is ornament.",
          "The storage of the last lesson got a frozen dataclass, `S3Options`, with names and defaults, and no builder, for its settings are all known at the start. The search page got one, because its filters are not. The next lesson looks at a third way to get a complicated object: you already have a finished one. Instead of describing it again step by step, you **copy** it, and then you find out how deep a copy goes."],
      c: ["key","Known all at once: a dataclass. Piece by piece: a builder. And valid only at the end."], on: ["client"], o: {"mem":{"l":"In short","c":["settings of S3, filters of a search","all known? one by one?","frozen dataclass, builder"],"hl":[2]}},
      f: [["client","mem","good","all known? one by one?"]], note: "collect → check the whole → immutable product", m: ["settings of S3, filters of a search","all known? one by one?","frozen dataclass, builder"],
      table: [["Aspect","Answer"],["Roles","Builder, ConcreteBuilder, Director (often a function), Product"],["Checks","single values in the step, the whole in build() or __post_init__"],["Traps","dict in the class body · internals returned · reuse after build()"],["Generative","copy.copy(self) + tuples; a lost result is a lost filter"],["Known ones","argparse, TopologicalSorter, EmailMessage, requests, select()"]] },
  ],
  code: { title: 'PYTHON', name: "main.py", src: `import copy
from dataclasses import dataclass, replace
from typing import Self

# ---- 1) the product checks itself, so no way in gets around the rules
@dataclass(frozen=True, kw_only=True)
class Request:
    url: str
    method: str = "GET"
    headers: tuple = ()
    body: str | None = None
    timeout: float = 10
    def __post_init__(self):
        wrong = []
        if self.method == "GET" and self.body is not None: wrong.append("GET cannot have a body")
        if self.timeout <= 0: wrong.append("timeout must be positive")
        if wrong: raise ValueError("; ".join(wrong))

r = Request(url="/orders", timeout=5)                     # all known at once: no builder
print(replace(r, method="DELETE"))
try: Request(url="/orders", body="x", timeout=0)
except ValueError as e: print("ValueError:", e)

# ---- 2) a fluent builder for parts that come one by one
class RequestBuilder:
    def __init__(self, url: str):                          # compulsory: in the constructor
        self._url, self._method, self._headers, self._body = url, "GET", {}, None
    def method(self, name: str) -> Self: self._method = name; return self
    def header(self, name: str, value: str) -> Self: self._headers[name] = value; return self
    def body(self, text: str) -> Self: self._body = text; return self
    def build(self) -> Request:
        return Request(url=self._url, method=self._method, headers=tuple(self._headers.items()), body=self._body)

b = RequestBuilder("/orders").method("POST").body("id=7")
for name, value in {"X-Trace": "a1", "X-Empty": ""}.items():
    if value: b.header(name, value)                        # ifs and loops: this is why it exists
print(b.build())

# ---- 3) generative: every step returns a new query
class Query:
    def __init__(self, table): self.table, self.filters, self.order = table, (), None
    def _with(self, **changes) -> Self:
        new = copy.copy(self); vars(new).update(changes); return new
    def where(self, cond, value): return self._with(filters=self.filters + ((cond, value),))
    def order_by(self, column): return self._with(order=column)
    def sql(self):
        text = f"SELECT * FROM {self.table}"
        if self.filters: text += " WHERE " + " AND ".join(f"{c} ?" for c, _ in self.filters)
        if self.order: text += f" ORDER BY {self.order}"
        return text, [v for _, v in self.filters]

base = Query("users").where("active =", 1)
print(base.order_by("name").sql())
print(base.where("age >", 30).sql())
base.where("city =", "Pune")                               # the result is thrown away …
print(base.sql(), "<- base is unchanged")`, out: `Request(url='/orders', method='DELETE', headers=(), body=None, timeout=5)
ValueError: GET cannot have a body; timeout must be positive
Request(url='/orders', method='POST', headers=(('X-Trace', 'a1'),), body='id=7', timeout=10)
('SELECT * FROM users WHERE active = ? ORDER BY name', [1])
('SELECT * FROM users WHERE active = ? AND age > ?', [1, 30])
('SELECT * FROM users WHERE active = ?', [1]) <- base is unchanged
` },
  codes: [{ title: 'PYTHON', name: "recipe.py", src: `# The classic form: one recipe (director), two representations (builders).
class HtmlBuilder:
    def __init__(self): self.parts = []
    def title(self, text): self.parts.append(f"<h1>{text}</h1>")
    def text(self, text): self.parts.append(f"<p>{text}</p>")
    def table(self, rows):
        body = "".join("<tr>" + "".join(f"<td>{c}</td>" for c in row) + "</tr>" for row in rows)
        self.parts.append(f"<table>{body}</table>")
    def result(self): return "".join(self.parts)

class MarkdownBuilder:
    def __init__(self): self.lines = []
    def title(self, text): self.lines.append(f"# {text}")
    def text(self, text): self.lines.append(text)
    def table(self, rows): self.lines += ["| " + " | ".join(map(str, row)) + " |" for row in rows]
    def result(self): return "\\n".join(self.lines)

class Statistics:                                          # a third representation: no text at all
    def __init__(self): self.count = {"title": 0, "text": 0, "rows": 0}
    def title(self, text): self.count["title"] += 1
    def text(self, text): self.count["text"] += 1
    def table(self, rows): self.count["rows"] += len(rows)
    def result(self): return self.count

def monthly(b, sales):                                     # the director is a function
    b.title("Monthly sales")
    b.text(f"{len(sales)} regions reported.")
    b.table(sales)

def alarm(b, sales):                                       # a second recipe, and every builder can do it
    b.title("Below target")
    for name, amount in sales:
        if amount < 100: b.text(f"{name}: {amount}")

sales = [("north", 120), ("south", 95)]
for recipe in (monthly, alarm):
    for builder in (HtmlBuilder(), MarkdownBuilder(), Statistics()):
        recipe(builder, sales)
        print(f"{recipe.__name__:8}", builder.result() if isinstance(builder, Statistics) else repr(builder.result()))`, out: `monthly  '<h1>Monthly sales</h1><p>2 regions reported.</p><table><tr><td>north</td><td>120</td></tr><tr><td>south</td><td>95</td></tr></table>'
monthly  '# Monthly sales\\n2 regions reported.\\n| north | 120 |\\n| south | 95 |'
monthly  {'title': 1, 'text': 1, 'rows': 2}
alarm    '<h1>Below target</h1><p>south: 95</p>'
alarm    '# Below target\\nsouth: 95'
alarm    {'title': 1, 'text': 1, 'rows': 0}
` }, { title: 'PYTHON', name: "prompt.py", src: `# Parts arrive one by one, and the budget can only be checked over the whole.
from dataclasses import dataclass, field
from graphlib import TopologicalSorter

def tokens(text): return len(text.split())                 # a stand-in for a real tokenizer

@dataclass
class PromptBuilder:
    rules: str                                             # compulsory
    budget: int
    _question: str = ""
    _documents: list = field(default_factory=list)         # a list of its own for each builder
    def question(self, text): self._question = text; return self
    def document(self, text, score): self._documents.append((score, text)); return self
    def build(self):
        if not self._question: raise ValueError("a question is missing")
        used = tokens(self.rules) + tokens(self._question)
        if used > self.budget: raise ValueError(f"rules and question need {used} of {self.budget} tokens")
        chosen = []
        for score, text in sorted(self._documents, reverse=True):     # the best ones first, as many as fit
            if used + tokens(text) <= self.budget: chosen.append(text); used += tokens(text)
        return "\\n".join([self.rules, *(f"- {c}" for c in chosen), self._question]), used

b = PromptBuilder("Answer from the notes only.", budget=18)
b.document("The van leaves at nine.", 0.9).document("A long note about something else entirely today.", 0.5)
b.document("Bring the keys.", 0.4)
try: b.build()
except ValueError as e: print("ValueError:", e)
text, used = b.question("When does it leave?").build()
print(text, f"\\n({used} of 18 tokens)")

# The same idea in the standard library: collect, then close
t = TopologicalSorter(); t.add("test", "build"); t.add("build", "fetch")
t.prepare()
try: t.add("deploy", "test")
except ValueError as e: print("after prepare():", e)`, out: `ValueError: a question is missing
Answer from the notes only.
- The van leaves at nine.
- Bring the keys.
When does it leave? 
(17 of 18 tokens)
after prepare(): Nodes cannot be added after a call to prepare()
` }],
  quiz: [["All options of an object are known when it is created. What do you use in Python?",["A builder with one method per option","Keyword arguments and a frozen dataclass","A director"],1,"The builder would repeat every field without adding anything."],["Where do you check that a GET has no body?",["In body()","In method()","At the end, where all parts are known"],2,"The steps may come in any order, so a single one cannot judge."],["`q.where(\"a = 1\")` stands alone in a line, and the filter is missing. Why?",["where() is broken","The builder is generative: the result is a new object and was thrown away","The query was already executed"],1,"Write q = q.where(…)."]],
  cheat: ["First: keywords, `@dataclass(frozen=True, kw_only=True)`, `__post_init__`, `replace()`.","Builder: parts come one by one (`if`, `for`). Mutable, short-lived; the product is immutable.","`build()` checks the whole, best by the constructor of the product. Steps check their own value.","Fluent: each step `-> Self` and `return self`.","Generative: `new = copy.copy(self)`, tuples, return new. `q.where(…)` alone is lost.","Traps: `headers = {}` in the class body, returning the internal list, reuse after `build()`.","Director = order (often a function), builder = form. The client asks the builder for the result.","Known: `argparse`, `TopologicalSorter.add/prepare`, `EmailMessage`, `Request.prepare()`, `select()`."],
}),
/* == end dp-builder == */
/* == dp-prototype == */
'dp-prototype': lesson({
  min: 34,
  learn: ["Recognise when copying beats constructing","Say exactly what a shallow and a deep copy share","Explain the memo of deepcopy, with cycles and shared parts","Decide what a copy must not take along: locks, clients, identity","Use replace() on immutable templates","Keep a shelf of templates that nobody can damage"],
  met: ["Input", "Operation", "Result"],
  boxes: [["client","Client","user","wants one like this"],["proto","Prototype","grid","can copy itself"],["cproto","ConcretePrototype","doc","a configured object"],["registry","Registry","folder","templates by name"],["copy","copy module","layers","copy · deepcopy · replace"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "One like this", h: "Why describe again what already stands in front of you?", 
      p: ["A reporting tool draws charts. The house style took a designer two days: font, line widths, a palette, the grid, the position of the legend, forty settings in all. Now somebody needs the same chart with a larger font for a projector. With a constructor or a builder, all forty settings have to be given once more, and with them forty chances to forget one. What people really say is: “like this one, but with font size 20”.",
          "There are also objects that one *cannot* describe again at a reasonable price: a statistical model whose parameters were tuned for hours, a document that a user has put together by hand, a hash that has already swallowed the first gigabyte. The description is lost or expensive, but the **object** is there. So the third way to get an object, next to calling a class and building in steps, is to take a finished one and copy it."],
      c: ["warn","Describing a finished object once more costs time and loses details. “Like this, but …” is a copy."], bad: ["client"], o: {"mem":{"l":"One like this","c":["40 settings, one of them different","describe everything again","39 chances to forget something"],"hl":[2]}},
      f: [["client","mem","bad","describe everything again"]], note: "projector = house_style.clone(font_size=20)", m: ["40 settings, one of them different","describe everything again","39 chances to forget something"] },
    { tag: "CONCEPT", n: "The object makes its twin", h: "What does the pattern say?", 
      p: ["GoF: specify the kinds of objects to create using a **prototypical instance**, and create new objects by copying this prototype. So an object takes over the job of a factory. The roles are few: the *Prototype* is the agreed method, usually `clone()`; *ConcretePrototypes* are the configured objects; and the *Client* asks one of them for a copy, without knowing its class. Hold a `Shape` in your hand and call `shape.clone()`: a circle gives a circle.",
          "This changes what a “kind” is. With factories, each kind is a class, and a new one means new code. Here a kind is **data**: a boss enemy is an orc with 500 points, stored under the name “boss”. It can come from a file, or be made by the user while the program runs. In languages with rigid classes that is a small revolution. In Python, where classes can be passed around anyway, what counts more is the other half: the copy of a laboriously configured object."],
      c: ["key","A configured object serves as the template. A new kind is a new object, not a new class."], on: ["proto"], o: {"mem":{"l":"The object makes its twin","c":["shape.clone(), and shape is a Circle","the object copies itself","a Circle; the caller never learns the class"],"hl":[2]}},
      f: [["proto","mem","good","the object copies itself"]], note: "boss = TEMPLATES[\"orc\"].clone(hp=500, name=\"boss\")", m: ["shape.clone(), and shape is a Circle","the object copies itself","a Circle; the caller never learns the class"], hub: [["java","dp-prototype"]] },
    { tag: "PROBLEM", n: "Copying from outside", h: "Why not simply read all the fields and make a new one?", 
      p: ["`new = Chart(old.font, old.palette, …)` looks harmless and has three holes. You must know the class, and if you were given a `BarChart`, you make a plain `Chart` out of it. You must know **all** the fields, and when someone adds one next month, your copy quietly lacks it. And some of the state is not accessible, or not in the constructor, such as what happened to the object after its creation. Only the object itself knows all of itself.",
          "Python has a tool for it, the module `copy`. `copy.copy(x)` asks the object for its class and its state, creates an empty instance of the **same** class and puts the state in. Note that `__init__` is **not** called. That is right, because the object is being duplicated and not newly born, but it surprises: a counter in `__init__` does not count copies, and a check in `__post_init__` does not run. Whoever relies on `__init__` has to say so, and we will come to that."],
      c: ["warn","A copy by hand forgets the class and new fields. copy.copy keeps both, but it does not call __init__."], bad: ["client"], o: {"mem":{"l":"Copying from outside","c":["copy.copy(bar_chart)","same class, state taken over, no __init__","a real BarChart with all its fields"],"hl":[2]}},
      f: [["client","mem","bad","same class, state taken over, no __init__"]], note: "new = Chart(old.font, old.palette)   # a BarChart becomes a Chart, and the legend is missing", m: ["copy.copy(bar_chart)","same class, state taken over, no __init__","a real BarChart with all its fields"] },
    { tag: "THEORY", n: "One layer", h: "What does a shallow copy share?", 
      p: ["`copy.copy(x)` makes a new outer object, and its attributes point to the **same** inner ones. Two boxes, one content. As long as you *assign*, all goes well: `b.title = \"New\"` lets one arrow of the copy point elsewhere, and the original notices nothing. But `b.tags.append(\"x\")` follows the arrow and changes the common list, and now the original has the tag too. Assigning is safe, changing in place is not.",
          "`list(x)`, `x[:]`, `dict(x)`, `x.copy()` and `{**x}` are all shallow as well. That is no defect. Inner objects that cannot change, such as strings, numbers and tuples of them, may be shared without danger, and then the shallow copy is exact and quick. So the question is not “deep or shallow?” but: **is there anything changeable inside, and will someone change it?** If you can answer no, you are done, and much faster."],
      c: ["key","New box, same content. Assigning is safe, changing shared content in place is visible in both."], on: ["copy"], o: {"mem":{"l":"One layer","c":["b = copy.copy(a); b.tags.append(\"x\")","both point to one list","a.tags has the \"x\" too"],"hl":[2]}},
      f: [["copy","mem","good","both point to one list"]], note: "a.tags is copy.copy(a).tags   # True", m: ["b = copy.copy(a); b.tags.append(\"x\")","both point to one list","a.tags has the \"x\" too"] },
    { tag: "THEORY", n: "All the way down", h: "How does deepcopy avoid going round in circles?", 
      p: ["`copy.deepcopy(x)` copies everything that can be reached, layer by layer. Two problems arise on the way. Two fields may point to the *same* list; then the copy should have one new list as well, and not two. And an object may refer back to itself, a parent to the child and the child to the parent; then a naive copy would run for ever. Both are solved by a notebook, the **memo**: a dict from the `id` of the original to its copy.",
          "Before an object is copied, `deepcopy` looks it up there. Already done? Then it takes the finished copy. So the new network has exactly the shape of the old one, cycles included. Things that one need not copy are taken as they are: numbers, strings, and also functions, classes and modules. And what comes *out of* the operating system, a lock, an open file, a socket, cannot be copied at all. There you get `TypeError: cannot pickle '_thread.lock' object`, since `copy` uses the same protocol as `pickle`."],
      c: ["key","deepcopy notes each copy in the memo. So shared things stay shared, and a cycle ends."], on: ["copy"], o: {"mem":{"l":"All the way down","c":["x.peer is y, y.peer is x","x2 is noted before y is copied","x2.peer.peer is x2"],"hl":[2]}},
      f: [["copy","mem","good","x2 is noted before y is copied"]], note: "memo = {id(x): x2, id(y): y2}", m: ["x.peer is y, y.peer is x","x2 is noted before y is copied","x2.peer.peer is x2"] },
    { tag: "PROBLEM", n: "Not everything", h: "What should a copy not take along?", 
      p: ["Three sorts of things. **Resources**: a lock, a connection, a file. They cannot be duplicated, and if they could, two objects would believe that they own the same socket. **Services**: a chart that holds a logger or a database client should share it. A deep copy would try to copy the whole client, with all that hangs on it, and if it succeeds, you suddenly have two connection pools. **Identity**: the primary key, the creation time, the serial number.",
          "Identity is the sneaky one, because nothing crashes. The copy of invoice 17 is also called 17, you save it, and the original is overwritten. So a clone method has to decide for each field, and there are exactly three answers: *copy* (the lines of the invoice), *share* (the client), *new* (the number, an empty cache). Make this small table before you write the code. If nearly all the answers are “new”, you did not want a copy but a constructor."],
      c: ["warn","Decide for each field: copy, share or new. Forgotten identity overwrites the original without an error."], bad: ["copy"], o: {"mem":{"l":"Not everything","c":["a clone of invoice 17, with its number","save()","the original invoice 17 is overwritten"],"hl":[2]}},
      f: [["copy","mem","bad","save()"]], note: "lines → copy · client → share · number, created_at, cache → new", m: ["a clone of invoice 17, with its number","save()","the original invoice 17 is overwritten"] },
    { tag: "SOLUTION", n: "The hook", h: "How do you tell deepcopy about these decisions?", 
      p: ["Define `__deepcopy__(self, memo)`. Create an empty object of the same class, `new = cls.__new__(cls)`, and enter it into the memo **at once**, before you copy the fields, or else a reference back to you would start the whole thing again. Then field by field: `copy.deepcopy(self.lines, memo)` for what is copied, always with the memo passed on, `self.client` for what is shared, and fresh values for the rest. `__copy__(self)` does the same for the shallow copy.",
          "A shorter way for the frequent case: tell the memo beforehand what should be shared. `copy.deepcopy(chart, {id(client): client})` claims that the client has already been copied, and its copy is the client itself. So the class needs no hook at all, and the caller decides. For people who read your code, however, a method with a name is best: `invoice.as_template_for(customer)` says what a `deepcopy` does not, namely why there is a copy."],
      c: ["key","__deepcopy__: create empty, enter into the memo first, then copy, share or renew each field."], on: ["cproto"], o: {"mem":{"l":"The hook","c":["deepcopy(invoice)","the hook runs","new number, same client, copied lines"],"hl":[2]}},
      f: [["cproto","mem","good","the hook runs"]], note: "def __deepcopy__(self, memo): new = type(self).__new__(type(self)); memo[id(self)] = new; …", m: ["deepcopy(invoice)","the hook runs","new number, same client, copied lines"] },
    { tag: "SOLUTION", n: "Nothing to copy", h: "What does the pattern look like with immutable objects?", 
      p: ["It nearly disappears, and that is the best form. If the style is a **frozen dataclass**, then `replace(house_style, font_size=20)` gives a new object that differs in one field and shares all the others. Sharing is safe since nobody can change them. No deep, no shallow, no hook. And as `replace` goes through `__init__`, the check in `__post_init__` runs again: an impossible combination cannot arise by cloning.",
          "Since Python 3.13 there is a common entry, `copy.replace(obj, **changes)`, for dataclasses, named tuples, `datetime` and everything that has the method `__replace__`. The condition is that the **content** is immutable as well: `frozen=True` only forbids assigning, and a list in a frozen object can still be extended. So use tuples instead of lists, and instead of a dict a `MappingProxyType`, or from Python 3.15 the built-in `frozendict`. Then a template can lie about in the whole program without danger."],
      c: ["key","A frozen dataclass and replace() are the prototype in Python. What cannot change may be shared."], on: ["cproto"], o: {"mem":{"l":"Nothing to copy","c":["replace(style, font_size=20)","__init__ and __post_init__ run","a new object, 39 fields shared"],"hl":[2]}},
      f: [["cproto","mem","good","__init__ and __post_init__ run"]], note: "projector = copy.replace(HOUSE, font_size=20)   # Python 3.13", m: ["replace(style, font_size=20)","__init__ and __post_init__ run","a new object, 39 fields shared"] },
    { tag: "CONCEPT", n: "A shelf of templates", h: "How do you offer templates by name?", 
      p: ["With a dict: `TEMPLATES = {\"invoice\": …, \"reminder\": …}` and a function `make(name, **changes)` that looks up, copies and adapts. The book calls this the *prototype manager*. Together with the last three lessons you see how close it is: a registry of **classes** is a simple factory, a registry of **objects** is a prototype manager. The caller notices no difference, only the one who adds new kinds does. Here an entry is enough.",
          "This is practical where kinds come from outside. Load `enemies.toml`, make an object of each section, and the game designer creates new monsters without a programmer. Or let users save their own configured report as a template. Two rules for the shelf. Only copies go out, never the original. And what comes **in** is copied as well: `register(name, obj)` should store a clone, since otherwise whoever put it there can go on changing it from outside."],
      c: ["key","A dict of configured objects. Copy when something goes out, and copy when something comes in."], on: ["registry"], o: {"mem":{"l":"A shelf of templates","c":["make(\"reminder\", customer=\"Ada\")","look up, copy, adapt","a new letter, the template untouched"],"hl":[2]}},
      f: [["registry","mem","good","look up, copy, adapt"]], note: "def make(name, **changes): return replace(TEMPLATES[name], **changes)", m: ["make(\"reminder\", customer=\"Ada\")","look up, copy, adapt","a new letter, the template untouched"] },
    { tag: "PROBLEM", n: "Drawn on the template", h: "Why do all the new orders suddenly have a discount?", 
      p: ["Somebody wrote `order = TEMPLATES[\"standard\"]` and forgot the copy. Then came `order.discount = 10`, and from that moment every standard order of the process had ten per cent off, until the next restart. The error shows up far from its cause, and only on one of four server processes. In tests it is the classic: each test passes alone, and together they fail, depending on the order, because one of them changed the common object.",
          "It is the same family as the mutable default argument, and the remedies are alike. The safe one is an immutable template, for then the careless line raises `FrozenInstanceError` in the place where it was written. Second best: keep the dict private and let only `make()` be public, so that nobody can reach the original. And a test that takes a template, changes the copy thoroughly and compares the original afterwards costs four lines and finds shallow copies too."],
      c: ["warn","Whoever gets the original changes it for all. Make templates immutable, or hide them behind make()."], bad: ["registry"], o: {"mem":{"l":"Drawn on the template","c":["order = TEMPLATES[\"standard\"]; order.discount = 10","no copy was made","every later order has 10 % off"],"hl":[2]}},
      f: [["registry","mem","bad","no copy was made"]], note: "dataclasses.FrozenInstanceError: cannot assign to field 'discount'", m: ["order = TEMPLATES[\"standard\"]; order.discount = 10","no copy was made","every later order has 10 % off"] },
    { tag: "CASE", n: "A copy in the database", h: "What does “duplicate this row” mean?", 
      p: ["The button “Duplicate invoice” is the pattern in its everyday dress. In Django the documented way is `invoice.pk = None`, then `invoice._state.adding = True`, and `save()`: the same Python object is now a new row. That is short and has the traps of this lesson in it. The **lines** of the invoice are rows of another table and do not come along; you have to copy them yourself, in the same transaction. Many-to-many relations likewise.",
          "And there are fields that the database cannot know about: `paid_at` must be empty, `number` must be new, and the PDF belongs to the original. So write one method, `Invoice.duplicate()`, which takes these decisions in one place, and let all the buttons and scripts call it. With SQLAlchemy you create a new object and take over the chosen columns, because `copy.copy` of a mapped object would copy its internal state too and confuse the session."],
      c: ["key","One method duplicate() decides what comes along. Keys, payment and numbers never do."], on: ["cproto"], o: {"mem":{"l":"A copy in the database","c":["invoice.pk = None; invoice.save()","a new row, but without its lines","copy the lines too, in one transaction"],"hl":[2]}},
      f: [["cproto","mem","good","a new row, but without its lines"]], note: "for line in old_lines: line.pk = None; line.invoice = new; line.save()", m: ["invoice.pk = None; invoice.save()","a new row, but without its lines","copy the lines too, in one transaction"] },
    { tag: "TRADE-OFF", n: "What it costs", h: "Is copying really cheaper than building?", 
      p: ["Not always. `deepcopy` is written in Python, asks for every object whether there is a hook, and keeps the memo. For a dict with some ten thousand entries it can easily be slower than reading the file again. In a web application, a `deepcopy(DEFAULTS)` per request is a typical find in the profiler. So: measure, and first ask whether anybody changes the thing at all. What is only read need not be copied.",
          "In between there is a clever middle: share for now, and copy only the part that changes. `{**DEFAULTS, \"timeout\": 5}` copies one layer, and the inner dicts are shared. pandas does it from version 3 on throughout, as *copy on write*: `df.copy()` is not expensive until someone writes. `contextvars.copy_context()` is immediate, whatever its size, since it is built from immutable pieces. Immutable data makes copying unnecessary, and that is the real lesson of this pattern."],
      c: ["warn","deepcopy per request is a well-known brake. Share what nobody changes, and copy only the changed layer."], on: ["copy"], o: {"mem":{"l":"What it costs","c":["DEFAULTS with 10,000 entries","deepcopy or {**DEFAULTS, \"timeout\": 5}?","10,000 inner copies or none"],"hl":[2]}},
      f: [["copy","mem","good","deepcopy or {**DEFAULTS, \"timeout\": 5}?"]], note: "settings = {**DEFAULTS, \"timeout\": 5}   # one new dict, everything inside is shared", m: ["DEFAULTS with 10,000 entries","deepcopy or {**DEFAULTS, \"timeout\": 5}?","10,000 inner copies or none"] },
    { tag: "CASE", n: "Found in libraries", h: "Who offers a clone()?", 
      p: ["`hashlib`: hash the long common beginning once, and then `h.copy()` for each ending; the expensive state is duplicated in no time. `email.policy.default.clone(max_line_length=100)` is the pattern by name, in the standard library: a policy is immutable, and `clone` takes the changes. scikit-learn has `sklearn.base.clone(model)`: a cross-validation needs a fresh model for each part, with the same settings but **without** what was learned, so here the copy forgets on purpose.",
          "Django’s querysets copy themselves at each `filter()`, and `requests` copies the settings of a session into each request. In an interview the pattern rarely comes by name, more often as “explain shallow and deep copy”. Answer with the picture, two boxes and one content, then say what the memo is for, and then the better idea: with a frozen dataclass and `replace` the question does not arise. And know the neighbour: *Flyweight* shares one object instead of copying it, *Memento* copies in order to go back."],
      c: ["key","h.copy(), policy.clone(…), sklearn.base.clone: each one decides what a copy takes along."], on: ["proto"], o: {"mem":{"l":"Found in libraries","c":["1 GB of common data, 3 endings","hash once, then h.copy() three times","1 GB is read once, not three times"],"hl":[2]}},
      f: [["proto","mem","good","hash once, then h.copy() three times"]], note: "h = sha256(prefix); a = h.copy(); a.update(b\"1\"); b = h.copy(); b.update(b\"2\")", m: ["1 GB of common data, 3 endings","hash once, then h.copy() three times","1 GB is read once, not three times"],
      table: [["Starts from","Pattern"],["a class","Factory Method"],["nothing, step by step","Builder"],["a configured object","Prototype"],["a shared object, no copy at all","Flyweight"],["a copy, in order to go back later","Memento"]] },
    { tag: "RECAP", n: "In short", h: "What stays?", 
      p: ["If you already have the right object, do not describe it again: copy it and change what is different. Know what your copy shares. A shallow one shares everything inside, a deep one nothing except what cannot change, and both leave out `__init__`. For each field decide whether to copy, share or renew it, and take the number, the key and the lock out. Best of all, make the template immutable. Then `replace()` is the whole pattern, and nobody can damage the shelf.",
          "The projector chart is one line now: `replace(HOUSE, font_size=20)`. The forty settings stand in one place, and the designer can change one of them for all charts. In this lesson we worked hard so that there are *many* independent objects. The next pattern wants the exact opposite, one single object for the whole program, and it is the most famous and the most criticised of all."],
      c: ["key","Copy, share or renew: three answers per field. Immutable templates need none of them."], on: ["client"], o: {"mem":{"l":"In short","c":["“like this, but with font 20”","replace(HOUSE, font_size=20)","one field new, the rest shared"],"hl":[2]}},
      f: [["client","mem","good","replace(HOUSE, font_size=20)"]], note: "copy.copy: one layer · copy.deepcopy: all layers · copy.replace: one change", m: ["“like this, but with font 20”","replace(HOUSE, font_size=20)","one field new, the rest shared"],
      table: [["Aspect","Answer"],["Roles","Prototype, ConcretePrototype, Client, often a registry"],["Shallow","new box, same content; fine if the content cannot change"],["Deep","everything new, the memo keeps shared parts and cycles"],["Hooks","__copy__, __deepcopy__(memo), __replace__ (3.13)"],["Never along","key, number, lock, connection, cache"],["Python form","frozen dataclass + replace(), templates in a dict"]] },
  ],
  code: { title: 'PYTHON', name: "main.py", src: `import copy
from dataclasses import dataclass, replace, FrozenInstanceError

class Chart:
    made = 0
    def __init__(self, title, tags): Chart.made += 1; self.title, self.tags = title, tags
class BarChart(Chart): pass

# ---- one layer or all of them
a = BarChart("Sales", ["2026"])
shallow, deep = copy.copy(a), copy.deepcopy(a)
shallow.title = "Costs"                                   # assigning: only the copy
shallow.tags.append("draft")                              # changing in place: both!
print(a.title, a.tags, "| deep:", deep.tags)
print(type(shallow).__name__, "· __init__ ran", Chart.made, "time")

# ---- the memo: shared things stay shared, cycles end
shared = [1]
pair = copy.deepcopy([shared, shared])
print("still one list:", pair[0] is pair[1], "· a new one:", pair[0] is not shared)
class Node: peer = None
x, y = Node(), Node(); x.peer, y.peer = y, x
x2 = copy.deepcopy(x)
print("cycle copied:", x2.peer.peer is x2 and x2 is not x)

# ---- immutable: replace() is the whole pattern
@dataclass(frozen=True)
class Style:
    font_size: int = 11
    palette: tuple = ("navy", "orange")
    grid: bool = True
    def __post_init__(self):
        if not 6 <= self.font_size <= 72: raise ValueError(f"font size {self.font_size}")

HOUSE = Style()
projector = replace(HOUSE, font_size=20)
print(projector, "· palette shared:", projector.palette is HOUSE.palette)
for careless in (lambda: replace(HOUSE, font_size=200), lambda: setattr(HOUSE, "grid", False)):
    try: careless()
    except (ValueError, FrozenInstanceError) as e: print(type(e).__name__ + ":", e)`, out: `Sales ['2026', 'draft'] | deep: ['2026']
BarChart · __init__ ran 1 time
still one list: True · a new one: True
cycle copied: True
Style(font_size=20, palette=('navy', 'orange'), grid=True) · palette shared: True
ValueError: font size 200
FrozenInstanceError: cannot assign to field 'grid'
` },
  codes: [{ title: 'PYTHON', name: "invoice.py", src: `# For each field: copy, share or renew.
import copy, itertools

class Client:                                             # a service: one for all
    def __deepcopy__(self, memo): raise AssertionError("nobody should copy the client")

class Invoice:
    numbers = itertools.count(17)
    def __init__(self, customer, lines, client):
        self.number = next(Invoice.numbers)
        self.customer, self.lines, self.client, self.paid, self._pdf = customer, lines, client, False, None
    def __deepcopy__(self, memo):
        new = type(self).__new__(type(self))
        memo[id(self)] = new                              # first of all: references back find the copy
        new.customer = self.customer                      # a str: sharing is fine
        new.lines = copy.deepcopy(self.lines, memo)       # copy
        new.client = self.client                          # share
        new.number = next(Invoice.numbers)                # renew
        new.paid, new._pdf = False, None
        return new
    def duplicate(self, **changes):
        new = copy.deepcopy(self)
        for name, value in changes.items():
            if not hasattr(new, name): raise AttributeError(f"no field {name!r}")
            setattr(new, name, value)
        return new
    def __repr__(self): return f"#{self.number} {self.customer} {self.lines} paid={self.paid}"

old = Invoice("Ada", [["tea", 2]], Client())
old.paid = True
new = old.duplicate(customer="Bob")
new.lines[0][1] = 5
print(old, new, sep="\\n")
print("client shared:", new.client is old.client)
try: old.duplicate(custmer="Eve")                         # setattr alone would swallow the typing error
except AttributeError as e: print("AttributeError:", e)

# Without a hook: tell the memo that the client is “already copied”
class Report:
    def __init__(self, client): self.client, self.rows = client, [1, 2]
r = Report(Client())
twin = copy.deepcopy(r, {id(r.client): r.client})
print("by the memo:", twin.client is r.client, twin.rows is not r.rows)`, out: `#17 Ada [['tea', 2]] paid=True
#18 Bob [['tea', 5]] paid=False
client shared: True
AttributeError: no field 'custmer'
by the memo: True True
` }, { title: 'PYTHON', name: "library.py", src: `import email.policy, hashlib
from collections import namedtuple

# hashlib: the expensive common part is calculated once
reads = 0
def chunks():
    global reads
    for _ in range(1000): reads += 1; yield b"x" * 1000
h = hashlib.sha256()
for c in chunks(): h.update(c)
ends = {}
for name in (b"a", b"b", b"c"):
    twin = h.copy(); twin.update(name); ends[name] = twin.hexdigest()
print("chunks read:", reads, "· correct:", ends[b"b"] == hashlib.sha256(b"x" * 1_000_000 + b"b").hexdigest())

# email.policy: clone() by name
wide = email.policy.default.clone(max_line_length=100)
print(type(wide).__name__, email.policy.default.max_line_length, "->", wide.max_line_length)

# A shelf of templates: a new kind is a new entry, not a new class
Enemy = namedtuple("Enemy", "kind hp loot")
SHELF = {"orc": Enemy("orc", 100, ("axe",))}
def make(name, **changes): return SHELF[name]._replace(**changes)
SHELF["boss"] = make("orc", kind="boss", hp=500)          # made from another template, while running
print(make("orc", hp=90), make("boss"), sep="\\n")
print("template untouched:", SHELF["orc"].hp)`, out: `chunks read: 1000 · correct: True
EmailPolicy 78 -> 100
Enemy(kind='orc', hp=90, loot=('axe',))
Enemy(kind='boss', hp=500, loot=('axe',))
template untouched: 100
` }],
  quiz: [["`b = copy.copy(a)` and then `b.tags.append(\"x\")`. What does a.tags contain?",["The same as before","Also the \"x\"","Nothing any more"],1,"The shallow copy shares the inner list."],["What is the memo of deepcopy good for?",["It makes the copy faster the second time","Shared parts stay shared, and cycles end","It stores the class"],1,"It maps the id of each original to its copy."],["The copy of an invoice overwrites the original when saved. Why?",["deepcopy is broken","The copy has taken over the primary key","save() always overwrites"],1,"Identity has to be renewed in the clone."]],
  cheat: ["Prototype: a new object as a copy of a configured one. A new kind is an entry, not a class.","`copy.copy`: new box, shared content. `copy.deepcopy`: everything new; the memo keeps shape and cycles.","Neither of them calls `__init__`. `replace()` does, so the checks run.","For each field: copy (data), share (services), renew (key, number, cache, lock).","Hook: `def __deepcopy__(self, memo)`: `__new__`, `memo[id(self)] = new`, then the fields.","Best form: `@dataclass(frozen=True)` + `replace(x, field=…)`; from 3.13 `copy.replace`.","Shelf: dict of templates; only copies go out, and what comes in is copied too.","deepcopy is slow: `{**DEFAULTS, \"k\": v}` copies only one layer."],
}),
/* == end dp-prototype == */
/* == dp-singleton == */
'dp-singleton': lesson({
  min: 36,
  learn: ["Separate the two promises: only one instance, and reachable from everywhere","Write the Python forms: a module, a cached function, __new__, a metaclass","Avoid the __init__ trap and the race at the first call","Say in which cases “the only one” exists twice","Replace a hidden singleton by handing the object in","Recognise the harmless ones: None, enum members, sentinels, getLogger"],
  met: ["Input", "Operation", "Result"],
  boxes: [["client","Client","user","needs the one object"],["single","Singleton","key","controls its creation"],["inst","The instance","db","pool, settings"],["module","Module","box","executed once"],["inject","Injection","plug","created once, handed in"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Two pools", h: "What is so bad about a second one?", 
      p: ["The database allows 100 connections. The program opens a pool with 60 at the start, and everything works. Then somebody writes a report module and in it, quite naturally, `pool = ConnectionPool()`. Another 60. On the next busy Monday the database refuses connections, and at first nobody understands why, because each of the two pools behaves perfectly. Some things exist **once** by their nature: the pool for a database, the loaded settings, the registry of metrics.",
          "How do you make sure of it? You could tell everybody to use the one that already exists. But where does it lie, and who creates it? The book of 1994 has an answer that became the most famous of the 23 patterns, since it is short and easy to explain. It also became the most criticised, and one of its own authors said years later that he would leave it out. In this lesson you learn both, the technique and the reasons against it."],
      c: ["warn","Some objects must exist once. The question is who takes care of that: the class itself, or the one who creates it?"], bad: ["client"], o: {"mem":{"l":"Two pools","c":["two modules, each with its own pool","60 + 60 connections","the database allows 100"],"hl":[2]}},
      f: [["client","mem","bad","60 + 60 connections"]], note: "pool = ConnectionPool(size=60)   # here, and once more in report.py", m: ["two modules, each with its own pool","60 + 60 connections","the database allows 100"] },
    { tag: "CONCEPT", n: "Two promises", h: "What exactly does Singleton promise?", 
      p: ["The sentence in the book contains an “and”: ensure a class has only **one instance**, *and* provide a **global point of access** to it. These are two different things. The first is about the *number*. The second is about *reachability*: any code, however deep, can write `Config.instance()` and has it. In the classic form the class does both by itself. The constructor is private, a static method creates the object at the first call and returns the same one afterwards.",
          "Keep the two apart, because they are not equally good. The number is often a real requirement. Reachability is a convenience, and nearly all the trouble comes from it. You can have the first without the second: create one object in `main()` and hand it on. In Python there is another point, since constructors cannot be private. So a class has to intercept its own creation, or you use something that exists only once anyway."],
      c: ["key","“Only one” and “reachable from everywhere” are two decisions. The trouble comes from the second."], on: ["single"], o: {"mem":{"l":"Two promises","c":["Config() and Config()","the class returns the same object","a is b"],"hl":[2]}},
      f: [["single","mem","good","the class returns the same object"]], note: "a = Config(); b = Config(); a is b   # True", m: ["Config() and Config()","the class returns the same object","a is b"], hub: [["java","dp-singleton"]] },
    { tag: "SOLUTION", n: "The module", h: "What is there only once in Python anyway?", 
      p: ["The module. At the first `import settings` Python executes the file and stores the module object in `sys.modules`. Every further import finds it there and executes nothing. So an ordinary line in the file, `pool = ConnectionPool()`, is executed once, and all who write `from db import pool` get the same object. No special class, no method, no lock: the import system itself makes sure that only one thread executes the file. The Python FAQ recommends exactly this way for sharing something between modules.",
          "The price is the moment. The pool is created **when it is imported**, whether it is needed or not. Then a test that only wants a small helper function from the file opens a database connection. Keep this way for things that cost nothing. For the others, a module can have a function `__getattr__(name)` (since Python 3.7), called only when a name is missing: it creates the object at the first access. But then the next solution is easier to read."],
      c: ["key","A module is executed once. An object on its top level is a singleton without any pattern, created at import."], on: ["module"], o: {"mem":{"l":"The module","c":["import db in three files","executed once, then sys.modules","one pool for all"],"hl":[2]}},
      f: [["module","mem","good","executed once, then sys.modules"]], note: "# db.py: pool = ConnectionPool()      elsewhere: from db import pool", m: ["import db in three files","executed once, then sys.modules","one pool for all"] },
    { tag: "SOLUTION", n: "A cached function", h: "How does it get lazy and testable?", 
      p: ["With two lines: `@functools.cache` above `def get_settings(): return Settings()`. At the first call the function runs and its result is kept, and every further call returns the same object. It is created only when somebody needs it. The class `Settings` knows nothing of all this; it is an ordinary class of which a test may create as many as it likes. And there is an emergency exit, `get_settings.cache_clear()`, which the classic form does not have.",
          "This is the form I would suggest to you for most cases. The documentation of FastAPI shows it for settings, with `lru_cache` and `Depends(get_settings)`, so that a test can replace the whole function. Two things to know. With arguments there is one object **per argument**: `get_pool(\"orders\")` and `get_pool(\"users\")`, which is often what you want. And if two threads make the first call at the same time, the function can run twice. More about that in a moment."],
      c: ["key","@cache on a function without arguments: lazy, one object, and it can be reset. The class stays ordinary."], on: ["inst"], o: {"mem":{"l":"A cached function","c":["get_settings() twice","the second call finds the cached object","created once, at first use"],"hl":[2]}},
      f: [["inst","mem","good","the second call finds the cached object"]], note: "@functools.cache def get_settings() -> Settings: return Settings()", m: ["get_settings() twice","the second call finds the cached object","created once, at first use"] },
    { tag: "THEORY", n: "The __init__ trap", h: "Why does the second Config() forget everything?", 
      p: ["Now the form that is asked for in interviews. `Config()` happens in two steps: `__new__` makes the object, `__init__` fills it. So you override `__new__`: if there is an instance already, return that one. `a is b` is true, and everybody is satisfied. But then `a.values[\"debug\"] = True`, somewhere else `Config()`, and `debug` is gone. For Python calls `__init__` **again** on whatever `__new__` has returned, if it is of the class. The object is the same, its content has been reset.",
          "A guard helps: do the work only if a mark `_ready` is missing. Arguments bring the next question, and it has no good answer. What should `Config(\"b.toml\")` return if `Config(\"a.toml\")` exists? The old object, silently, with the settings of the wrong file. And a subclass finds `_instance` of its parent and gets an object of the wrong class. All these are signs that a constructor call promises something different from “give me the one that exists”."],
      c: ["warn","__new__ returns the old object, and __init__ runs on it again. Without a guard the state is reset each time."], bad: ["single"], o: {"mem":{"l":"The __init__ trap","c":["a.values[\"debug\"] = True, then Config()","__init__ runs again on the same object","values is empty"],"hl":[2]}},
      f: [["single","mem","bad","__init__ runs again on the same object"]], note: "def __init__(self): if getattr(self, \"_ready\", False): return; self.values, self._ready = {}, True", m: ["a.values[\"debug\"] = True, then Config()","__init__ runs again on the same object","values is empty"] },
    { tag: "SOLUTION", n: "The metaclass", h: "Who can intercept the whole call?", 
      p: ["`Config(…)` is a call, and a call on an object goes to the `__call__` of its class. The class of a class is its **metaclass**, normally `type`. `type.__call__` runs `__new__` and then `__init__`. If you write a metaclass whose `__call__` first looks into a dict, then for the second call *neither* of them runs. The trap from before is gone, and every class with `metaclass=SingletonMeta` has its own instance, even a subclass.",
          "This is the most complete solution with classes, and yet you should think twice. Whoever reads `Config()` expects a new object, and only a word in the class header says otherwise. If the class is also an ABC, there are two metaclasses, and Python demands a common one: `TypeError: metaclass conflict`. And all this machinery does what `@cache` does in one line. A class decorator that replaces the class by a function is no better, since afterwards `isinstance(x, Config)` fails."],
      c: ["key","A metaclass catches the call before __new__ and __init__. Correct, but much machinery for one cached object."], on: ["single"], o: {"mem":{"l":"The metaclass","c":["Config() a second time","SingletonMeta.__call__ finds it in the dict","no __new__, no __init__"],"hl":[2]}},
      f: [["single","mem","good","SingletonMeta.__call__ finds it in the dict"]], note: "def __call__(cls, *a, **k): if cls not in cls._all: cls._all[cls] = super().__call__(*a, **k); return cls._all[cls]", m: ["Config() a second time","SingletonMeta.__call__ finds it in the dict","no __new__, no __init__"] },
    { tag: "PROBLEM", n: "Two at the first call", h: "What if two threads come at the same moment?", 
      p: ["`if cls._instance is None: cls._instance = Pool()` are two steps, looking and acting. Thread A looks, sees `None` and begins to open connections. That takes a while, and during it thread B looks, sees `None` too, and opens its own. Both return a pool, one of them is overwritten, and its connections stay open without an owner. The GIL does not help: it protects single steps of the interpreter, not your two lines. On the free-threaded build it is no different.",
          "The remedy is a lock with **double checking**. Look first without the lock, since afterwards that is the normal case and quick. If there is none, take the lock and look **again**, as somebody may have been faster while you waited. Only then create. `functools.cache` keeps its dict in order, but promises nothing about the number of calls: two first calls may both run the function. If creating must not happen twice, put a lock around it, or create the object at the start, before there are threads."],
      c: ["warn","Looking and creating are two steps. Look, lock, look again, or create it before the threads start."], bad: ["inst"], o: {"mem":{"l":"Two at the first call","c":["A sees None, B sees None","both create a pool","two pools, one of them without an owner"],"hl":[2]}},
      f: [["inst","mem","bad","both create a pool"]], note: "if cls._it is None: with cls._lock: if cls._it is None: cls._it = cls()", m: ["A sees None, B sees None","both create a pool","two pools, one of them without an owner"] },
    { tag: "PROBLEM", n: "The only one, twice", h: "When are there two after all?", 
      p: ["More often than you would think. **Processes**: each worker of Gunicorn has a memory of its own, so four workers have four “only” pools, and the limit of 100 is shared by four. A counter in a singleton counts a quarter of the requests. **Two names**: start `python app.py`, and the file runs as the module `__main__`. If another module writes `import app`, Python does not find this name, executes the file once more, and there are two of everything in it.",
          "The same happens if a folder can be reached by two paths, `import config` here and `import shop.config` there. `importlib.reload` executes a module again, and whoever holds the old object keeps it. `copy.deepcopy` and `pickle` build new objects without asking your class, unless `__reduce__` says otherwise. So say precisely what “one” refers to: one per module name, per process, per machine, per database? If it has to be one for all the servers, then it belongs in the database or in Redis, and no class can give it to you."],
      c: ["warn","One per process, and one per module name. Four workers have four of them, and “python app.py” plus “import app” two."], bad: ["module"], o: {"mem":{"l":"The only one, twice","c":["Gunicorn with 4 workers, pool of 60","one pool per process","up to 240 connections"],"hl":[2]}},
      f: [["module","mem","bad","one pool per process"]], note: "sys.modules[\"__main__\"].pool is sys.modules[\"app\"].pool   # False", m: ["Gunicorn with 4 workers, pool of 60","one pool per process","up to 240 connections"] },
    { tag: "PROBLEM", n: "Hidden threads", h: "What does `def charge(order)` not tell you?", 
      p: ["That it needs the tax rate from a global object. `Config.instance().tax_rate` stands in line 30, the signature is silent, and whoever calls the function in a test gets a surprise. This is the real objection: a singleton is a **global variable** in a good suit. Who changes it? Everybody can. In which order? Unknown. Two tests, one sets `debug = True`, the other expects `False`; alone both pass, and together it depends on the order.",
          "It also settles something that you do not want settled. The class determines how many of it may exist, and so it has two jobs, its own and the administration of itself. Then one day there is a second database, and “the” pool is called in ninety places. Nobody can make two of it now. The assumption “there will only ever be one” has proved wrong strikingly often in the history of programs: one window, one user, one customer, one currency."],
      c: ["warn","The dependency is invisible, the state is common to all tests, and the number one is carved in stone."], bad: ["client"], o: {"mem":{"l":"Hidden threads","c":["a test sets Config().debug = True","the next test shares the object","it fails, but only in this order"],"hl":[2]}},
      f: [["client","mem","bad","the next test shares the object"]], note: "def charge(order): rate = Config.instance().tax_rate   # not visible from outside", m: ["a test sets Config().debug = True","the next test shares the object","it fails, but only in this order"] },
    { tag: "SOLUTION", n: "One, but handed in", h: "How do you get the first promise without the second?", 
      p: ["Create **one** in the place where the program is put together, and give it to everybody who needs it: `pool = Pool(settings.db_url)`, `orders = Orders(pool)`, `report = Report(pool)`. There is exactly one pool because `main()` creates exactly one. The class is ordinary, the constructor says honestly what is needed, and a test passes something else. If there is a second database next year, `main()` creates two, and no other class has to learn about it.",
          "“But then I must pass it through ten layers!” Mostly not: the object that needs it gets it once, in its constructor, and the layers in between never see it. Frameworks help. In FastAPI the dependency is written in the signature, `Depends(get_pool)`, and pytest fixtures with `scope=\"session\"` are the same idea for tests. For things that belong to a single request, such as the user or the trace number, there are `contextvars`. Libraries call this *singleton scope*: once per application, as a decision from outside."],
      c: ["key","How many there are is decided by the one who creates it. The class itself knows nothing about it."], on: ["inject"], o: {"mem":{"l":"One, but handed in","c":["main() creates one pool","Orders(pool), Report(pool)","one object, visible in every signature"],"hl":[2]}},
      f: [["inject","mem","good","Orders(pool), Report(pool)"]], note: "def main(): pool = Pool(url); run(App(Orders(pool), Report(pool)))", m: ["main() creates one pool","Orders(pool), Report(pool)","one object, visible in every signature"] },
    { tag: "CASE", n: "The harmless ones", h: "Which singletons do you use all day?", 
      p: ["`None` exists once, and that is why you write `is None`. `True`, `False`, `...` and `NotImplemented` too. Each member of an **enum** exists once: `Color(1) is Color.RED`, even after a `deepcopy` or `pickle`. None of these causes any of the trouble described. The reason is simple: they have **no changeable state**. What nobody can change, everybody may share, and no test can leave anything behind in it. So the criticism is not aimed at “one instance” but at *changeable and global*.",
          "A practical member of this family is the **sentinel**, a unique object that means “nothing was given here”, for cases in which `None` is a valid value. So far people wrote `_MISSING = object()`, with an ugly `repr`, or an enum with one member. Python 3.15 has a built-in for it: `MISSING = sentinel(\"MISSING\")`. It prints its name, remains itself when copied, can be used in type hints, `int | MISSING`, and is compared with `is`."],
      c: ["key","Immutable and single is harmless: None, enum members, sentinels. The danger is changeable global state."], on: ["inst"], o: {"mem":{"l":"The harmless ones","c":["get(d, \"a\", None): None given, or nothing?","default is MISSING","the two can be told apart"],"hl":[2]}},
      f: [["inst","mem","good","default is MISSING"]], note: "MISSING = sentinel(\"MISSING\")   # Python 3.15; before: MISSING = object()", m: ["get(d, \"a\", None): None given, or nothing?","default is MISSING","the two can be told apart"] },
    { tag: "CASE", n: "One per name", h: "What is logging.getLogger(\"shop.db\")?", 
      p: ["Call it in ten files, and you always get the same object, because `logging` keeps a dict from names to loggers. That is not one instance but **one per key**, sometimes called a *multiton*. It is a good design here. The configuration is done once at the start, for a logger with a certain name, and applies to everyone who asks for this name. Nobody has to hand loggers around. And since they only take in messages, hardly any test depends on them.",
          "For your own use `@cache` with an argument is enough: `get_pool(url)`. Be careful with keys that come from outside, a customer number perhaps, because then the collection grows for ever. `lru_cache(maxsize=…)` throws objects away at some point, and then a “same” object is suddenly a new one. `weakref.WeakValueDictionary` keeps an entry just as long as somebody else uses the object. If the objects are very many and immutable, and it is about memory, the pattern has another name: Flyweight."],
      c: ["key","One instance per key: a dict, or @cache with an argument. Think about who removes the keys again."], on: ["module"], o: {"mem":{"l":"One per name","c":["getLogger(\"shop.db\") in ten files","a dict by name","one logger, configured once"],"hl":[2]}},
      f: [["module","mem","good","a dict by name"]], note: "@cache def get_pool(url: str) -> Pool: return Pool(url)", m: ["getLogger(\"shop.db\") in ten files","a dict by name","one logger, configured once"] },
    { tag: "CASE", n: "In old code", h: "How do you get rid of `Config.instance()` in ninety places?", 
      p: ["Not all at once. Step one: make the tests independent. A fixture that runs for each test puts the object back before and after, `get_settings.cache_clear()` or `Config._instance = None`, or replaces the access function with `monkeypatch`. Step two: open a door. `def charge(amount, settings=None)` takes what it is given, and only falls back on the global one if nothing came. The ninety calls remain as they are, and the new tests already hand something in.",
          "Step three: work from the outside inwards. The calling functions pass the object on, one after the other, and each time a fallback becomes superfluous, until the last one is in `main()`. Then the access function can go. Note that each step can be delivered by itself. In a review there is a simple rule against new cases: reading a *constant* setting globally is tolerable, writing to a global object is not, except in `main()`."],
      c: ["key","First reset it in the tests, then an optional parameter with the old value as fallback, and then move outwards."], on: ["inject"], o: {"mem":{"l":"In old code","c":["charge(amount) reads the global object","charge(amount, settings=None)","old calls run, new tests hand in"],"hl":[2]}},
      f: [["inject","mem","good","charge(amount, settings=None)"]], note: "@pytest.fixture(autouse=True) def fresh(): get_settings.cache_clear(); yield; get_settings.cache_clear()", m: ["charge(amount) reads the global object","charge(amount, settings=None)","old calls run, new tests hand in"] },
    { tag: "INTERVIEW", n: "Write one, please", h: "How do you answer the best-known pattern question?", 
      p: ["They ask “implement a singleton”, and three things are listened for. First, can you do it: `__new__` with a guard, and you mention without being asked that `__init__` runs again. Second, do you know the language: “In Python I would use a module or a cached function; a metaclass is possible, but too much.” Third, have you an opinion: “I create one in `main()` and hand it in, because global changeable state makes tests depend on each other.”",
          "Then they drill. Threads? Look, lock, look again. Several processes? One each, so for a common counter Redis or the database. Inheritance? The instance has to be stored per class. How do you test it? `cache_clear()`, or better by handing in. When would you really use one? For things without changeable state, for loggers, and for a cheap, read-only settings object. Whoever can also say when *not* has passed the question."],
      c: ["key","Show the technique with its trap, name the Python way, and then say why you hand the object in."], on: ["single"], o: {"mem":{"l":"Write one, please","c":["“Implement a singleton”","__new__ + guard, then module or @cache, then injection","technique, language, judgement"],"hl":[2]}},
      f: [["single","mem","good","__new__ + guard, then module or @cache, then injection"]], note: "__new__ · metaclass · module · @cache · main() + injection", m: ["“Implement a singleton”","__new__ + guard, then module or @cache, then injection","technique, language, judgement"],
      table: [["Form","Created","Weak point"],["module level","at import","costs at import, tests cannot avoid it"],["@cache function","at first call","may run twice under threads"],["__new__","at first call","__init__ runs again, arguments are ignored"],["metaclass","at first call","surprising, metaclass conflicts"],["main() + injection","at the start","none of these, but you pass it on"]] },
    { tag: "RECAP", n: "In short", h: "What stays?", 
      p: ["Singleton makes two promises. “Only one” is often sensible, and “reachable from everywhere” is what costs you later. In Python nobody needs the ceremony: a module is executed once, and a cached function returns one object. But the best place for the decision is outside the class: `main()` creates one and hands it in. What cannot change may be as global as it likes. And “one” always means one per process.",
          "The report module now gets the pool in its constructor. There is one, with 60 connections, and if a second database comes, there will be two, without a search through ninety files. With this the five creational patterns are complete: you know how objects come into being without the code being tied to a class. Now they have to be put together, and right at the first attempt two parts do not fit: the method is called `charge` here and `make_payment` there."],
      c: ["key","One per process, created in main(), handed in. Global only what cannot change."], on: ["client"], o: {"mem":{"l":"In short","c":["one pool for the whole program","created in main(), handed in","visible, testable, and two when two are needed"],"hl":[2]}},
      f: [["client","mem","good","created in main(), handed in"]], note: "number: the creator decides · access: by the constructor", m: ["one pool for the whole program","created in main(), handed in","visible, testable, and two when two are needed"],
      table: [["Aspect","Answer"],["Promises","one instance + global access"],["Traps","__init__ again · race at the first call · one per process and module name"],["Criticism","hidden dependency, tests influence each other, the number is fixed"],["Instead","create once in main(), hand in"],["Harmless","None, enum members, sentinels, getLogger(name)"]] },
  ],
  code: { title: 'PYTHON', name: "main.py", src: `import functools

# ---- __new__: the same object, but __init__ runs again
class Naive:
    _it = None
    def __new__(cls, *args):
        if cls._it is None: cls._it = super().__new__(cls)
        return cls._it
    def __init__(self, path="a.toml"): self.path, self.values = path, {}

a = Naive("a.toml"); a.values["debug"] = True
b = Naive("b.toml")
print("same object:", a is b, "· debug is gone:", a.values, "· and the path changed:", a.path)

class Guarded(Naive):
    _it = None                                            # its own slot, not that of the parent
    def __init__(self, path="a.toml"):
        if not getattr(self, "_ready", False):
            super().__init__(path); self._ready = True
g = Guarded("a.toml"); g.values["debug"] = True
print("guarded:", Guarded("b.toml").values, "· but the new path is ignored:", g.path)

# ---- metaclass: the whole call is caught
class SingletonMeta(type):
    _all = {}
    def __call__(cls, *args, **kw):
        if cls not in cls._all: cls._all[cls] = super().__call__(*args, **kw)
        return cls._all[cls]
class Metrics(metaclass=SingletonMeta):
    def __init__(self): print("  Metrics.__init__"); self.counts = {}
class ShopMetrics(Metrics): pass
print(Metrics() is Metrics(), ShopMetrics() is Metrics())

# ---- a cached function: lazy, resettable, and the class is ordinary
class Settings:
    def __init__(self, tax=0.18): print("  loading settings"); self.tax = tax
@functools.cache
def get_settings(): return Settings()
first = get_settings()
print(first is get_settings())
get_settings.cache_clear()                                # what a fixture does
print("after the reset a new one:", get_settings() is not first)

# ---- the door in old code: hand it in, or fall back
def charge(amount, settings=None):
    settings = settings or get_settings()
    return round(amount * (1 + settings.tax), 2)
print(charge(100), charge(100, Settings(tax=0.05)))`, out: `same object: True · debug is gone: {} · and the path changed: b.toml
guarded: {'debug': True} · but the new path is ignored: a.toml
  Metrics.__init__
  Metrics.__init__
True False
  loading settings
True
  loading settings
after the reset a new one: True
  loading settings
118.0 105.0
` },
  codes: [{ title: 'PYTHON', name: "twice.py", src: `# “The only one” exists twice: the same file under two module names, a copy, a reload.
import copy, enum, importlib, pathlib, sys, tempfile

SOURCE = "class Pool: pass\\npool = Pool()\\n"
with tempfile.TemporaryDirectory() as folder:
    package = pathlib.Path(folder, "shop_s"); package.mkdir()
    (package / "db_s.py").write_text(SOURCE)
    sys.path[:0] = [folder, str(package)]                 # the file can be reached by two paths
    sys.dont_write_bytecode, before = True, sys.dont_write_bytecode
    importlib.invalidate_caches()
    try:
        import db_s, shop_s.db_s as other
        print("same file:", pathlib.Path(db_s.__file__).samefile(other.__file__), "· same pool:", db_s.pool is other.pool)
        print("two classes as well:", isinstance(db_s.pool, other.Pool))
        old = db_s.pool
        importlib.reload(db_s)
        print("after reload the same pool:", db_s.pool is old)
    finally:
        del sys.path[:2]; sys.dont_write_bytecode = before
        for name in ("db_s", "shop_s", "shop_s.db_s"): sys.modules.pop(name, None)

print("deepcopy:", copy.deepcopy(old) is old)
class Color(enum.Enum): RED = 1
print("an enum member stays itself:", copy.deepcopy(Color.RED) is Color.RED, Color(1) is Color.RED)
print("None too:", copy.deepcopy(None) is None)`, out: `same file: True · same pool: False
two classes as well: False
after reload the same pool: False
deepcopy: False
an enum member stays itself: True True
None too: True
` }, { title: 'PYTHON', name: "race.py", local: "uses threads", src: `# Two threads at the first call. A barrier forces the bad moment, so nothing depends on luck.
import threading

def first_calls(get, n=2):
    found, threads = [], [threading.Thread(target=lambda: found.append(get())) for _ in range(n)]
    for t in threads: t.start()
    for t in threads: t.join()
    return len({id(x) for x in found})

meet = threading.Barrier(2)
class Racy:
    _it = None
    @classmethod
    def get(cls):
        if cls._it is None:
            meet.wait(timeout=20)                         # both have seen None
            mine = cls._it = object()
            return mine
        return cls._it
print("without a lock, different objects:", first_calls(Racy.get))

class Safe:
    _it, _lock, created = None, threading.Lock(), 0
    @classmethod
    def get(cls):
        if cls._it is None:                               # quick look, without the lock
            with cls._lock:
                if cls._it is None:                       # look again: somebody may have been faster
                    cls.created += 1; cls._it = object()
        return cls._it
print("look, lock, look again:", first_calls(Safe.get, 20), "object, created", Safe.created, "time")`, out: `without a lock, different objects: 2
look, lock, look again: 1 object, created 1 time
` }, { title: 'PYTHON', name: "missing.py", py: "3.15", src: `# Python 3.15: a built-in for unique marks. Before that: MISSING = object()
import copy
MISSING = sentinel("MISSING")

def get(d, key, default=MISSING):
    if key in d: return d[key]
    if default is MISSING: raise KeyError(key)
    return default

print(get({}, "a", None))                                 # None was given, and that is a value
try: get({}, "a")
except KeyError as e: print("KeyError", e)
print(MISSING, copy.deepcopy(MISSING) is MISSING, sentinel("MISSING") is MISSING)`, out: `None
KeyError 'a'
MISSING True False
` }],
  quiz: [["`Config()` uses `__new__` to return the existing object. What happens at the second call?",["Nothing else","`__init__` runs again on the old object","A TypeError"],1,"Without a guard the state is reset."],["A program runs with four worker processes. How many instances of a singleton are there?",["One","Four","It depends on the GIL"],1,"Each process has its own memory."],["How do you get exactly one pool without a global access?",["With a metaclass","main() creates one and hands it to all who need it","With a global variable in capitals"],1,"The number is decided by the one who creates it."]],
  cheat: ["Two promises: one instance, global access. The second one makes the trouble.","Python: an object on module level (at import) or `@functools.cache def get_x()` (at first use, `cache_clear()`).","`__new__`: `__init__` runs again at every call, so use a guard. Arguments of later calls are ignored.","Metaclass: override `__call__`; one per class; conflicts with ABCMeta.","Threads: look, lock, look again. `cache` may run the function twice at the first call.","One per process and per module name (`__main__` and `app` are two).","Better: create once in `main()`, hand in by the constructor.","Harmless: `None`, enum members, sentinels (`sentinel(\"X\")` in 3.15), `getLogger(name)`."],
}),
/* == end dp-singleton == */
};
