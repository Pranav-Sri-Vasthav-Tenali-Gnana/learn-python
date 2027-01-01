// Hand-made scenes for m09: one play() per step. See js/plays/lib.js.
import { play, cell, box, inn, say, bars, bits, obj, choose, results, rows, lanes, seq, net, pipe, pairs, stairs, grow, GREEN, GREY, AMB, VIO, RED, S, BAD } from './lib.js';

const name = (r, id, x, y, w = 110) => cell(r, id, id, x, y, w, 'acc2', 40);
const line = (r, p, v, x, y, { w = 60, gap = 10, s = '' } = {}) => { v.forEach((c, i) => cell(r, p + i, c, x + i * (w + gap), y, w, s)); };

/* ---------- metaclasses ---------- */
const mtSetup = play(r => {
  cell(r, 'rex', 'rex', 150, 250, 110); r.beat('rex is an object. What is it made from?');
  cell(r, 'dog', 'Dog', 430, 250, 130, 'acc2'); r.edge('rex', 'dog', 'ref>', 'type()'); r.go('rex', 'dog', ''); r.beat('type(rex) is Dog, its class.');
  cell(r, 'ty', 'type', 730, 250, 130, 'hot'); r.edge('dog', 'ty', 'ref>', 'type()'); r.go('dog', 'ty', ''); r.beat('But Dog is an object as well. type(Dog) is type.');
  r.tag('end', 'type(type) is type: the end of the chain', 730, 310, 'hot'); r.beat('And type is its own type. Here the chain ends.');
  cell(r, 'ob', 'object', 430, 100, 130); r.edge('dog', 'ob', 'line>', 'inherits'); r.beat('Inheritance is another direction: Dog inherits from object.');
  r.set('ty', { v: 'metaclass: type', w: 170, s: 'good' }); r.beat('The class of a class is called its metaclass.');
});
const mtType = play(r => {
  r.code(30, 40, 420, 'Dog = type(\n    "Dog",\n    (Animal,),\n    {"sound": "woof"})'); cell(r, 't', 'type(…)', 560, 110, 110, 'acc2'); r.beat('With three arguments type does not ask, it builds.', 0);
  obj(r, 'd', 'a new class', [['', '']], 820, 110, 210); r.set('d', { rows: [['__name__', 'Dog', 'good']] }); r.go('code', 't', ''); r.go('t', 'd', 'name'); r.beat('The first one is the name.', 1);
  r.set('d', { rows: [['__name__', 'Dog', ''], ['__bases__', '(Animal,)', 'good']] }); r.go('t', 'd', 'bases'); r.beat('The second one is the tuple of bases.', 2);
  r.set('d', { rows: [['__name__', 'Dog', ''], ['__bases__', '(Animal,)', ''], ['sound', "'woof'", 'good']] }); r.go('t', 'd', 'dict'); r.beat('The dict becomes the content of the class.', 3);
  cell(r, 's', 'class Dog(Animal):  sound = "woof"', 500, 300, 360, 'good'); r.go('s', 'd', 'the same'); r.beat('The class statement collects the same three things and makes the same call.');
});
const mtOrder = play(r => {
  stairs(r, ['choose the metaclass', 'M.__prepare__', 'run the body', 'M.__new__', 'M.__init__', 'class decorators'], ['1. metaclass=… or the most derived one of the bases.', '2. It supplies an empty namespace.', '3. The body runs as code. Each def and = writes into the namespace.', '4. The class is built. Within it: __set_name__, then __init_subclass__.', '5. The class is there, M may look at it.', '6. Decorators get the finished class. Only then the name is bound.'], ['', '', 'hot', 'good', 'good', 'good'], { w: 220 });
});
const mtWrite = play(r => {
  r.code(20, 40, 470, 'class Registry(type):\n    classes = {}\n    def __init__(cls, name, bases, ns):\n        super().__init__(name, bases, ns)\n        if bases:\n            Registry.classes[name] = cls'); const M = r.map('m', 'Registry.classes', 800, 120, 240); r.beat('A metaclass inherits from type.', 0);
  cell(r, 'a', 'class Plugin', 150, 300, 150, 'acc2'); r.go('a', 'code', ''); r.beat('The base class goes through it as well. It has no bases: skipped.', 4);
  cell(r, 'b', 'class Csv(Plugin)', 360, 300, 180, 'acc2'); r.go('b', 'code', ''); M.set('Csv', '<class Csv>'); r.go('code', 'm', 'Csv'); r.beat('Each subclass is entered without doing anything for it.', 5);
  cell(r, 'c', 'class Json(Csv)', 580, 300, 170, 'acc2'); r.go('c', 'code', ''); M.set('Json', '<class Json>'); r.go('code', 'm', 'Json'); r.beat('Grandchildren too, for the metaclass is inherited.', 5);
  r.tag('t', '__new__: change what is built · __init__: look at what is there', 500, 380, 'hot'); r.beat('To change the class before it exists, you need __new__.', -1);
});
const mtPrepare = play(r => {
  r.code(20, 40, 380, 'class Job(metaclass=NoDupes):\n    retries = 3\n    def run(self): ...\n    def run(self): ...'); cell(r, 'p', '__prepare__', 540, 80, 140, 'acc2'); const M = r.map('m', 'namespace (NoDupes)', 820, 120, 250); r.go('p', 'm', 'supplies'); r.beat('Before the body runs, the metaclass hands over a mapping.', 0);
  M.set('retries', '3'); r.go('code', 'm', ''); r.beat('Each line of the body writes into it …', 1);
  M.set('run', 'function'); r.go('code', 'm', ''); r.beat('… each def too.', 2);
  M.mark('run', 'bad'); cell(r, 'e', 'TypeError: duplicate run', 560, 260, 240, 'bad'); r.go('code', 'e', '', 'bad'); r.beat('The second run would silently replace the first. This mapping objects.', 3, BAD);
  r.tag('t', 'Enum does it like this: RED = 1, RED = 2 → TypeError', 500, 350, 'hot'); r.beat('An ordinary dict would have kept only the last one.', -1);
});
const mtCall = play(r => {
  r.code(20, 40, 440, 'class Single(type):\n    _all = {}\n    def __call__(cls, *args):\n        if cls not in cls._all:\n            cls._all[cls] = super().__call__(*args)\n        return cls._all[cls]'); cell(r, 'c1', 'Cfg(1)', 560, 70, 100, 'acc2'); r.go('c1', 'code', ''); r.beat('Parentheses behind a class call __call__ of its metaclass.', 2);
  cell(r, 'n', '__new__', 700, 150, 110); cell(r, 'i', '__init__', 860, 150, 110); r.edge('n', 'i', 'line>'); r.go('code', 'n', 'super()'); r.beat('The ordinary way: type.__call__ runs __new__ and __init__.', 4);
  obj(r, 'o', 'the one Cfg', [['v', '1']], 790, 260, 160); r.go('i', 'o', ''); r.beat('An instance comes out and is kept.', 4);
  cell(r, 'c2', 'Cfg(2)', 560, 340, 100, 'hot'); r.go('c2', 'code', ''); r.beat('The second call arrives at the same place …', 2);
  r.edge('c2', 'o', 'ok>'); r.go('c2', 'o', 'same'); r.beat('… and gets the old one. __init__ did not run, so v is still 1.', 5);
});
const mtOps = play(r => {
  cell(r, 'i', 'Box()', 200, 320, 120); cell(r, 'c', 'Box', 500, 320, 120, 'acc2'); cell(r, 'm', 'Meta', 800, 320, 120, 'hot'); r.edge('i', 'c', 'ref>', 'type'); r.edge('c', 'm', 'ref>', 'type'); r.beat('An instance, its class, and the class of the class.');
  cell(r, 'q1', 'len(Box())', 200, 110, 140); cell(r, 'l1', '__len__ → 1', 500, 230, 140, 'good'); r.go('q1', 'i', ''); r.beat('len(Box()) asks the type of the object …'); r.go('i', 'l1', ''); r.beat('… and finds __len__ in the class: 1.');
  cell(r, 'q2', 'len(Box)', 500, 110, 140); r.set('l1', { s: 'dim' }); r.go('q2', 'c', ''); r.beat('len(Box) asks as well: what is the type of Box?');
  cell(r, 'l2', '__len__ → 5', 800, 230, 140, 'good'); r.go('c', 'l2', ''); r.beat('Meta. So its __len__ answers, not the one in the class body.');
  r.del('l2'); cell(r, 'x', 'TypeError', 800, 110, 130, 'bad'); r.go('q2', 'x', '', 'bad'); r.beat('Without one in the metaclass: object of type … has no len().', null, BAD);
});
const mtConflict = play(r => {
  cell(r, 'a', 'Model', 250, 180, 120, 'acc2'); cell(r, 'b', 'ABC', 550, 180, 120, 'acc2'); cell(r, 'ma', 'ModelBase', 250, 70, 130, 'hot'); cell(r, 'mb', 'ABCMeta', 550, 70, 130, 'hot'); r.edge('a', 'ma', 'ref>', 'type'); r.edge('b', 'mb', 'ref>', 'type'); r.beat('Two bases, each with a metaclass of its own.');
  cell(r, 'c', 'class C(Model, ABC)', 400, 320, 200); r.edge('c', 'a', 'line>'); r.edge('c', 'b', 'line>'); r.beat('C inherits from both. Which metaclass should build it?');
  r.set('c', { s: 'bad' }); r.tag('t', 'TypeError: metaclass conflict', 400, 370, 'bad'); r.beat('There can only be one, and neither inherits from the other.', null, BAD);
  cell(r, 'mc', 'class Both(ModelBase, ABCMeta)', 830, 70, 260, 'good'); r.beat('The way out is a metaclass that inherits from both.');
  r.set('c', { v: 'C, metaclass=Both', s: 'good' }); r.set('t', { t: 'works, if both call super()', s: 'good' }); r.go('mc', 'c', ''); r.beat('Now there is one that fits all the bases.');
});
const mtWild = play(r => {
  rows(r, ['library', 'its metaclass', 'what the class can do'], [['abc.ABC', 'ABCMeta', 'isinstance by rules'], ['enum.Enum', 'EnumType', 'list(Color), Color["RED"]'], ['Django Model', 'ModelBase', '_meta, DoesNotExist'], ['SQLAlchemy', 'DeclarativeMeta', 'class → table']], 'Four metaclasses you already use.', ['ABCMeta notes the abstract methods and answers isinstance itself.', 'EnumType checks the names and makes the class iterable.', 'ModelBase turns attributes into options and exceptions of the model.', 'The older declarative_base() maps classes to tables in the same way.'], 'In each case the class object itself gets an ability, or a whole ecosystem depends on it.', { ws: [180, 200, 300], x: 200 });
});
const mtReplace = play(r => {
  r.code(20, 40, 450, 'class PluginMeta(type):\n    registry = {}\n    def __init__(cls, name, bases, ns):\n        super().__init__(name, bases, ns)\n        if bases:\n            PluginMeta.registry[name] = cls\nclass Plugin(metaclass=PluginMeta): ...'); cell(r, 'q', 'changes the class?', 720, 70, 190); cell(r, 'a', 'no', 900, 70, 60, 'good'); r.beat('What does this metaclass do? It only reads the finished class.', 2);
  cell(r, 'q2', 'operators, __prepare__?', 720, 135, 200); cell(r, 'a2', 'no', 900, 135, 60, 'good'); r.beat('No operators, no namespace, no __call__.', 2);
  r.set('code', { lines: ['class Plugin:', '    registry = {}', '    def __init_subclass__(cls, **kw):', '        super().__init_subclass__(**kw)', '        Plugin.registry[cls.__name__] = cls', '', ''] }); r.beat('So the lines move into the base class.', 4);
  cell(r, 'u', 'class Csv(Plugin)', 720, 220, 190, 'acc2'); r.go('u', 'code', ''); r.beat('Those who use it notice nothing.', 2);
  cell(r, 'e', 'class Kind(Plugin, ABC)', 720, 290, 220, 'good'); r.beat('And an ABC as a second base is no conflict any more.', -1);
});
const mtChoose = play(r => {
  choose(r, [['one class, marked by hand?', 'class decorator', 'It stands visibly above the class, like @dataclass.'], ['every subclass of a base?', '__init_subclass__', 'Registration, checks and settings by class keywords.'], ['a descriptor needs its name?', '__set_name__', 'Called while the class is built.'], ['the class itself needs operators?', 'metaclass', 'Or a namespace of its own, or control of every call.']], 'Start at the top and stop at the first yes.', 'Most questions are answered before the last line.');
});
const mtDebug = play(r => {
  cell(r, 'i', 'a = A()', 170, 300, 120); cell(r, 'A', 'A', 430, 300, 110, 'acc2'); cell(r, 'M', 'M: tag = "meta"', 720, 300, 180, 'hot'); r.edge('i', 'A', 'ref>'); r.edge('A', 'M', 'ref>'); cell(r, 'q', 'A.tag', 430, 120, 110); r.beat('Where does A.tag come from?');
  r.go('q', 'A', ''); r.beat('First the class and its bases: nothing there.'); r.go('A', 'M', ''); cell(r, 'r1', '"meta"', 720, 120, 110, 'good'); r.beat('Then the metaclass: found.');
  cell(r, 'q2', 'a.tag', 170, 120, 110); r.go('q2', 'i', ''); r.beat('And a.tag? First the instance …'); r.go('i', 'A', ''); cell(r, 'r2', 'AttributeError', 170, 200, 150, 'bad'); r.beat('… then the class, and there the search ends. Nobody asks M.', null, BAD);
  r.tag('t', 'who built it? type(A)', 500, 390, 'hot'); r.beat('If a class behaves strangely, ask type(A) first.');
});
const mtNamespace = play(r => {
  r.code(20, 40, 330, 'class Order(metaclass=Fields):\n    id: int\n    def show(self):\n        return super().show()'); obj(r, 'n', 'ns in 3.13', [['__module__', ''], ['__classcell__', ''], ['__annotations__', "{'id': int}"], ['show', 'function']], 760, 130, 320); r.go('code', 'n', ''); r.beat('The namespace contains more than you have written.', 0);
  cell(r, 'f', 'fields = ["id"]', 760, 270, 200, 'good'); r.go('n', 'f', ''); r.beat('Older metaclasses took their fields from __annotations__.', 1);
  r.set('n', { l: 'ns in 3.14', rows: [['__module__', '', ''], ['__classcell__', '', ''], ['__annotate_func__', 'function', 'hot'], ['show', 'function', '']] }); r.beat('Since 3.14 there is only a function that would calculate them.', 1);
  r.set('f', { v: 'fields = []', s: 'bad' }); r.go('n', 'f', '', 'bad'); r.beat('The old code finds nothing, and nobody reports an error.', 1, BAD);
  r.set('f', { v: 'annotationlib: ["id"]', w: 230, s: 'good' }); r.go('n', 'f', ''); r.beat('annotationlib finds the function and calls it safely.', 1);
  r.tag('t', 'leave __classcell__ in: super() needs it', 500, 350, 'hot'); r.beat('And whoever filters the namespace must leave this one in.', 3);
});
const mtRecap = play(r => {
  const p = pipe(r, 'p', ['__prepare__', 'class body', '__new__', '__init__', 'Cls()'], 110, { x: 110, step: 195, w: 150 }); p.run(['Before the body: the namespace.', 'The body fills it.', 'The class is built.', 'The class is there and can be registered.', 'And each call goes through __call__ of the metaclass.']);
  ['__init_subclass__', '__set_name__', 'class decorator'].forEach((t, i) => cell(r, 'h' + i, t, 250 + i * 250, 260, 190, 'good')); r.beat('Three simpler hooks do most of the work.');
  r.tag('t', 'metaclass: only if the class object itself needs new abilities', 500, 340, 'hot'); r.beat('The metaclass is for the rest.');
});

/* ---------- init-subclass ---------- */
const isSetup = play(r => {
  cell(r, 'b', 'class Plugin', 500, 90, 150, 'acc2'); const M = r.map('m', 'what Plugin knows', 840, 110, 210); r.beat('A base class wants to know who inherits from it.');
  [['Csv', 200], ['Json', 400], ['Xml', 600]].forEach(([n, x], i) => { cell(r, 's' + i, `class ${n}(Plugin)`, x, 300, 180); r.edge('s' + i, 'b', 'line>'); }); r.beat('Three subclasses in three files. Normally the base notices nothing.');
  cell(r, 'mt', 'metaclass', 160, 90, 130, 'bad'); r.beat('Until Python 3.6 only a metaclass could help.', null, BAD); r.del('mt');
  ['Csv', 'Json', 'Xml'].forEach((n, i) => { r.go('s' + i, 'b', ''); r.go('b', 'm', ''); M.set(n.toLowerCase(), n); }); r.beat('Now an ordinary method of the base is called at each definition.');
  r.tag('t', 'when the class is defined, not when it is used', 500, 380, 'hot'); r.beat('That happens at import. No instance is needed.');
});
const isHook = play(r => {
  r.code(20, 40, 480, 'class Plugin:\n    registry = {}\n    def __init_subclass__(cls, **kw):\n        super().__init_subclass__(**kw)\n        Plugin.registry[cls.__name__] = cls\nclass Csv(Plugin): ...\nclass FastCsv(Csv): ...'); const M = r.map('m', 'registry', 850, 110, 220); r.beat('The class Plugin itself: the hook is not called for it.', 0);
  cell(r, 'c', 'cls = Csv', 615, 90, 110, 'hot'); r.go('code', 'c', ''); r.beat('class Csv(Plugin): Python calls the hook of the parent.', 5); M.set('Csv', '<class>'); r.go('c', 'm', ''); r.beat('cls is the new class, so it can be entered.', 4);
  r.set('c', { v: 'cls = FastCsv', w: 130 }); r.beat('The grandchild as well …', 6); M.set('FastCsv', '<class>'); r.go('c', 'm', ''); r.beat('… for the hook is inherited like any method.', 4);
});
const isKeywords = play(r => {
  cell(r, 'c', 'class Json(Serializer, format="json")', 300, 80, 360, 'acc2'); r.beat('A keyword stands in the class statement.'); cell(r, 'h', '__init_subclass__(cls, /, format, **kw)', 300, 200, 360); r.go('c', 'h', 'format="json"'); r.beat('It arrives as an argument of the hook.'); obj(r, 'j', 'Json', [['format', "'json'"]], 790, 200, 180, 'good'); r.go('h', 'j', 'cls.format = …'); r.beat('The hook stores it on the new class.');
  cell(r, 'x', 'class Xml(Serializer)', 200, 330, 220, 'bad'); r.go('x', 'h', '', 'bad'); r.tag('xt', 'TypeError: format is missing', 200, 375, 'bad'); r.beat('Forgotten? The import fails at once.', null, BAD);
  cell(r, 'y', 'class Yaml(Serializer, fromat="yaml")', 660, 330, 370, 'bad'); r.go('y', 'h', '', 'bad'); r.tag('yt', 'TypeError: a typo is found as well', 660, 375, 'bad'); r.beat('Misspelled? That does not pass either.', null, BAD);
});
const isValidate = play(r => {
  const L = lanes(r, 'l', ['@abstractmethod', '__init_subclass__'], { x: 200, y: 110, dy: 110, T: 10, w: 740 }); L.put(0, 0, 2, 'import', 'good'); const k = L.put(1, 0, 2, 'import', ''); r.beat('A subclass forgot a method. When do you learn of it?'); L.put(0, 2, 7, 'runs for hours', 'good'); r.beat('With an abstract method the import succeeds.'); L.put(0, 7, 10, 'Job(): TypeError', 'bad'); r.beat('Only the first instance fails, perhaps at night.', null, BAD); r.set(k, { v: 'TypeError', s: 'bad' }); r.beat('The hook checks at once: the import fails.', null, BAD); L.put(1, 2, 10, 'never gets this far: you fix it before', 'dim'); r.beat('Every test run and every start would find it.');
  r.tag('t', '"save" in vars(cls) → a light form of “final”', 560, 320, 'hot'); r.beat('The hook can also forbid: this method must not be overridden.');
});
const isAbstract = play(r => {
  net(r, { p: [500, 70, 'Plugin', 'acc2'], h: [320, 190, 'HttpPlugin', 'hot', 160], u: [720, 190, 'Upper', '', 130], a: [200, 310, 'GitHub', '', 130], b: [440, 310, 'Slack', '', 130] }, [['h', 'p'], ['u', 'p'], ['a', 'h'], ['b', 'h']]); r.beat('HttpPlugin stands in the middle. It only holds shared code.'); r.set('h', { s: 'bad' }); r.tag('t', 'no run(): rejected', 320, 235, 'bad'); r.beat('But the hook runs for it too, and the check rejects it.', null, BAD);
  r.set('h', { v: 'HttpPlugin, abstract=True', w: 230, s: 'dim' }); r.set('t', { t: 'the hook returns at once', s: 'dim' }); r.beat('A class keyword tells the hook to leave it alone.'); ['a', 'b', 'u'].forEach(k => r.set(k, { s: 'good' })); r.beat('The children do not inherit the keyword: they are checked and registered.'); r.tag('v', 'a class attribute abstract = True would be inherited', 500, 390, 'hot'); r.beat('With an attribute they would all have been skipped.');
});
const isSetName = play(r => {
  r.code(20, 40, 330, 'class Order:\n    qty = Field()\n    price = Field()'); obj(r, 'a', 'Field', [['name', '?']], 560, 80, 150); obj(r, 'b', 'Field', [['name', '?']], 800, 80, 150); r.beat('Two fields are created. They do not know their names yet.', 1); r.go('code', 'a', "Order, 'qty'"); r.set('a', { rows: [['name', "'qty'", 'good']] }); r.beat('While the class is built, Python tells the first one.', 1); r.go('code', 'b', "Order, 'price'"); r.set('b', { rows: [['name', "'price'", 'good']] }); r.beat('Then the second one.', 2);
  cell(r, 'm', 'TypeError: qty must be int', 560, 200, 240, 'good'); r.go('a', 'm', ''); r.beat('So error messages can name the field without writing it twice.', -1); cell(r, 'l', 'setattr(Order, "late", Field())', 250, 280, 300, 'bad'); r.tag('lt', 'nobody calls __set_name__', 250, 325, 'bad'); r.beat('Attached later? Then you have to call it yourself.', -1, BAD);
});
const isOrm = play(r => {
  r.code(20, 40, 400, 'class User(Model, table="users"):\n    id = Field(int)\n    name = Field(str, "anon")\nclass Admin(User):\n    level = Field(int, 1)'); obj(r, 'f', 'fields', [['id', '?'], ['name', '?']], 570, 90, 170); r.beat('The class body creates the descriptors.', 2); r.set('f', { rows: [['id', "name='id'", 'good'], ['name', "name='name'", 'good']] }); r.beat('1. __set_name__: each one learns its name.', 2); obj(r, 'u', 'User', [['table', 'users'], ['_fields', 'id, name']], 830, 90, 210, 'good'); r.go('f', 'u', ''); r.beat('2. __init_subclass__ collects them and takes the keyword.', 0);
  obj(r, 'a', 'Admin', [['table', 'admin'], ['_fields', 'id, name, level']], 820, 230, 240, 'good'); r.go('u', 'a', 'MRO'); r.beat('The next class takes over the fields along the MRO.', 3); cell(r, 'x', 'User(id="x")', 200, 290, 140); cell(r, 'e', 'TypeError: id must be int', 500, 290, 240, 'bad'); r.go('x', 'e', '', 'bad'); r.beat('And each assignment is checked by its descriptor.', -1, BAD);
});
const isGetitem = play(r => {
  cell(r, 'c', 'Vector[3]', 140, 120, 120, 'acc2'); r.beat('Square brackets behind a class, not behind an instance.'); cell(r, 'q', 'metaclass has __getitem__?', 420, 120, 230); r.go('c', 'q', ''); r.beat('First Python asks the metaclass. Enum answers there.'); cell(r, 'g', '__class_getitem__(3)', 760, 120, 210, 'hot'); r.go('q', 'g', 'no'); r.beat('Otherwise the class itself: __class_getitem__.'); obj(r, 'v', 'class Vector3', [['dim', '3']], 760, 260, 170, 'good'); r.go('g', 'v', ''); r.beat('It may return anything, here a subclass with dim = 3.'); cell(r, 'k', 'cache {3: Vector3}', 420, 260, 190, 'good'); r.go('v', 'k', ''); r.beat('Keep it: otherwise each Vector[3] is another class.'); r.tag('t', 'its real purpose: list[int], Box[T]', 500, 360, 'hot'); r.beat('Normally it serves only type hints.');
});
const isPitfalls = play(r => {
  cell(r, 'c', 'class C(Registry, Check)', 160, 110, 230, 'acc2'); cell(r, 'a', 'Registry hook', 440, 110, 150); cell(r, 'b', 'Check hook', 680, 110, 140); cell(r, 'o', 'object', 880, 110, 100); r.edge('a', 'b', 'line>', 'super()'); r.edge('b', 'o', 'line>', 'super()'); r.go('c', 'a', ''); r.set('a', { s: 'good' }); r.beat('Python calls only the first hook of the MRO.'); r.go('a', 'b', ''); r.set('b', { s: 'good' }); r.beat('super() leads on to the next one.'); r.cut('a', 'b'); r.cut('b', 'o'); r.set('b', { s: 'bad' }); r.beat('Without super() it ends here. No error, no check.', null, BAD);
  const p = pipe(r, 'p', ['__set_name__', '__init_subclass__', '@dataclass'], 270, { x: 220, step: 280, w: 190 }); p.mark(0, 'good'); p.mark(1, 'good'); p.mark(2, 'hot'); r.beat('Second trap: the order.'); r.tag('t', 'your hook looks for __init__ → not there yet', 500, 340, 'bad'); r.beat('What @dataclass generates does not exist yet when your hook runs.', null, BAD);
});
const isTwice = play(r => {
  r.code(20, 40, 350, '@dataclass(slots=True)\nclass Square(Shape, sides=4):\n    a: float'); const A = r.map('m', 'Shape.seen', 840, 100, 240); cell(r, 'c1', 'Square', 560, 90, 110, ''); r.go('code', 'c1', ''); r.beat('The class statement builds the class …', 1); A.set('0', 'Square, sides=4'); r.go('c1', 'm', 'hook'); r.beat('… and the hook enters it.', 1); cell(r, 'c2', 'Square + __slots__', 560, 210, 180, 'hot'); r.go('c1', 'c2', 'copy'); r.beat('Slots cannot be added later. So @dataclass builds a second class.', 0); A.set('1', 'Square, sides=None', 'bad'); r.go('c2', 'm', 'hook', 'bad'); r.beat('The hook runs again, this time without the keyword.', 0, BAD); r.set('c1', { s: 'dim' }); r.set('c2', { s: 'good' }); r.beat('The name belongs to the second one. The first is a ghost in your list.', 1); r.tag('t', 'registry[cls.__name__] = cls: the second replaces the first', 480, 320, 'good'); r.beat('A dict with a key cleans up by itself.', -1);
});
const isImport = play(r => {
  cell(r, 'f1', 'plugins/json.py', 170, 90, 170, 'good'); cell(r, 'f2', 'plugins/csv.py', 170, 170, 170, 'dim'); const M = r.map('m', 'registry', 560, 110, 210); M.set('json', 'Json'); r.go('f1', 'm', 'imported'); r.beat('json.py was imported somewhere. Its class is known.'); cell(r, 'q', 'registry["csv"]', 850, 110, 160, 'bad'); r.go('q', 'm', '', 'bad'); r.beat('csv.py lies on the disk, but nobody has ever run it. KeyError.', null, BAD); cell(r, 'i', 'iter_modules + import_module', 360, 300, 270, 'hot'); r.beat('So load the whole package on purpose at the start.'); r.set('f2', { s: 'good' }); r.go('i', 'f2', ''); r.go('f2', 'm', ''); M.set('csv', 'Csv'); r.beat('Now the class statement runs, and with it the hook.'); r.set('q', { s: 'good' }); cell(r, 'g', 'log: 2 plugins: csv, json', 760, 300, 240, 'good'); r.beat('And write into the log what was found.');
});
const isChoose = play(r => {
  choose(r, [['a whole family of subclasses?', '__init_subclass__', 'Register, check, configure by keywords.'], ['an attribute needs its name?', '__set_name__', 'Descriptors, fields, cached_property.'], ['one class is to be changed?', 'class decorator', 'Visible above the class.'], ['functions or strange classes?', '@register("csv")', 'No common base needed, easy to find by search.'], ['Cls[int] in type hints?', 'Generic[T]', 'You rarely write __class_getitem__ yourself.']], 'Five wishes, five tools.', 'And none of them needs a metaclass.');
});
const isInterview = play(r => {
  stairs(r, ['dict + @register', '__init_subclass__', 'metaclass'], ['Start with the simplest: a dict and a decorator. Visible and searchable.', 'For a family with a common base: the hook, with keywords and checks.', 'A metaclass only if the class object needs abilities of its own.'], ['good', 'good', 'hot'], { w: 230, dx: 220 }); r.tag('t', '“And who imports the modules?”', 500, 300, 'hot'); r.beat('Then ask the question that the interviewer is waiting for.'); cell(r, 'a', 'entry points · pkgutil · explicit list', 500, 360, 330, 'good'); r.beat('And answer it.');
});
const isRecap = play(r => {
  const p = pipe(r, 'p', ['class body', '__set_name__', '__init_subclass__', 'decorators'], 110, { x: 140, step: 240, w: 180 }); p.run(['The body runs.', 'Each descriptor learns its name.', 'The base class learns of the new subclass.', 'Decorators get the finished class.']); [['no super()', 'the next hook is silent'], ['slots=True', 'hook runs twice'], ['no import', 'nothing registered']].forEach(([a, b], i) => { cell(r, 'a' + i, a, 200 + i * 300, 260, 150, 'hot'); cell(r, 'b' + i, b, 200 + i * 300, 325, 230, 'bad'); r.go('a' + i, 'b' + i, '', 'bad'); }); r.beat('Three traps to remember.');
});

/* ---------- introspection ---------- */
const inSetup = play(r => {
  r.code(20, 40, 420, 'def test_export(tmp_path, db):\n    save(db, tmp_path)'); cell(r, 'p', 'pytest', 620, 75, 110, 'acc2'); r.beat('You only write a function. Nobody calls it with arguments.', 0); r.go('code', 'p', 'tmp_path, db'); r.beat('pytest reads the names of its parameters.', 0);
  ['tmp_path', 'db'].forEach((n, i) => { cell(r, 'f' + i, `fixture ${n}`, 850, 190 + i * 70, 180, 'good'); r.go('p', 'f' + i, ''); }); r.beat('It looks for fixtures with exactly these names …', 0); cell(r, 'c', 'test_export(tmp_path=…, db=…)', 300, 250, 300, 'good'); r.go('f0', 'c', ''); r.go('f1', 'c', ''); r.beat('… and calls your function with them.', -1); r.tag('t', 'reading = introspection · acting on it = reflection', 480, 350, 'hot'); r.beat('A program that reads itself: that is this lesson.', -1);
});
const inVars = play(r => {
  obj(r, 'o', 'rex', [['name', "'Rex'"]], 180, 110, 170, 'acc2'); obj(r, 'c', 'class Dog', [['legs', '4'], ['speak', 'function']], 480, 110, 200); obj(r, 'b', 'class object', [['__repr__', '…'], ['__eq__', '…']], 800, 110, 200); r.edge('o', 'c', 'ref>'); r.edge('c', 'b', 'ref>'); r.beat('An instance, its class and the base of it all.');
  cell(r, 'v', 'vars(rex)', 180, 250, 120, 'hot'); r.go('v', 'o', ''); cell(r, 'v2', "{'name': 'Rex'}", 180, 320, 170, 'good'); r.beat('vars looks only into the instance itself.');
  cell(r, 'd', 'dir(rex)', 560, 250, 120, 'hot'); ['o', 'c', 'b'].forEach(k => r.go('d', k, '')); cell(r, 'd2', '[…, legs, name, speak]', 560, 320, 230, 'good'); r.beat('dir walks through all three and returns sorted names.');
  cell(r, 'q', '"speak" in vars(rex) → False', 480, 400, 290, 'hot'); r.beat('So a method is not in vars. It lives in the class.');
});
const inGetattr = play(r => {
  r.code(20, 40, 480, 'def dispatch(self, kind, *args):\n    m = getattr(self, "on_" + kind,\n                self.on_unknown)\n    return m(*args)'); obj(r, 'b', 'Bot', [['on_greet', 'method'], ['on_unknown', 'method'], ['delete_all', 'method']], 820, 110, 210); cell(r, 'q', '"greet"', 200, 260, 110, 'acc2'); r.go('q', 'code', ''); r.beat('The name of the event arrives as text.', 0); r.go('code', 'b', 'on_greet'); r.set('b', { rows: [['on_greet', 'method', 'good'], ['on_unknown', 'method', ''], ['delete_all', 'method', '']] }); r.beat('With the prefix it becomes the name of a method.', 1);
  cell(r, 'q2', '"delete_all"', 400, 260, 140, 'bad'); r.go('q2', 'code', '', 'bad'); r.beat('An attacker sends the name of another method.', 0, BAD); r.go('code', 'b', 'on_delete_all?'); r.set('b', { rows: [['on_greet', 'method', ''], ['on_unknown', 'method', 'good'], ['delete_all', 'method', '']] }); r.beat('on_delete_all does not exist: the default answers.', 2); r.tag('t', 'without the prefix delete_all would have run', 480, 340, 'hot'); r.beat('The prefix is the protection.', -1);
});
const inStatic = play(r => {
  cell(r, 'g', 'getattr(ada, "orders")', 200, 80, 220, 'acc2'); cell(r, 'p', 'property orders', 510, 80, 160); cell(r, 'd', 'database', 820, 80, 130); r.go('g', 'p', ''); r.beat('getattr finds a property …'); r.go('p', 'd', 'SELECT …'); r.set('d', { s: 'bad' }); r.beat('… and runs it. Only looking has cost a query.', null, BAD); cell(r, 'h', 'hasattr does the same', 200, 150, 200, 'bad'); r.beat('hasattr as well: it calls getattr inside.', null, BAD);
  cell(r, 's', 'getattr_static(ada, "orders")', 220, 270, 270, 'acc2'); cell(r, 'r', '<property object>', 600, 270, 190, 'good'); r.go('s', 'r', ''); r.set('d', { s: 'dim' }); r.beat('getattr_static only takes what lies in the class dict.'); r.tag('t', 'debuggers, docs and serializers look like this', 480, 350, 'hot'); r.beat('The right way for tools that show foreign objects.');
});
const inSignature = play(r => {
  cell(r, 'f', 'transfer(src, dst, /, amount, *, currency="INR")', 330, 70, 460, 'acc2'); const M = r.map('m', 'b.arguments', 820, 150, 230); cell(r, 'c', 'bind("a", "b", 100)', 250, 180, 210, 'hot'); r.beat('A signature and the arguments of some call.'); r.go('c', 'f', ''); r.beat('bind applies the same rules as a real call.'); M.set('src', "'a'").set('dst', "'b'").set('amount', '100'); r.go('c', 'm', ''); r.beat('Each value now has the name of its parameter.'); M.set('currency', "'INR'"); r.beat('apply_defaults() adds what was not passed.');
  cell(r, 'x', 'bind("a", dst="b", amount=1)', 250, 310, 280, 'bad'); cell(r, 'e', 'TypeError', 620, 310, 120, 'bad'); r.go('x', 'e', '', 'bad'); r.beat('dst is positional only: the same TypeError as in a call.', null, BAD);
});
const inMore = play(r => {
  const k = r.stack('s', 'call stack', 180, 320, 200, 40); k.push('<module>'); k.push('checkout()'); k.push('old_api()', 'hot'); r.beat('old_api was called by checkout, and that by the module.'); cell(r, 'f', 'inspect.stack()[1]', 480, 120, 190, 'acc2'); cell(r, 'o', 'checkout, line 42', 790, 120, 180, 'good'); r.go('s1', 'f', ''); r.go('f', 'o', ''); r.beat('Frame 1 is the caller, with its name and line.'); cell(r, 'c', 'builds every frame, may read files', 620, 200, 310, 'bad'); r.beat('But this is slow, and a stored frame keeps all its variables.', null, BAD); cell(r, 'w', 'warnings.warn(…, stacklevel=2)', 620, 290, 290, 'good'); r.go('w', 's1', ''); r.beat('For warnings stacklevel=2 is enough: it points to the caller.');
});
const inDynamic = play(r => {
  obj(r, 'd', 'data', [['x', 'int'], ['y', 'int = 0']], 150, 100, 170, 'acc2'); cell(r, 'm', 'make_dataclass("Point", …)', 440, 100, 260, 'hot'); obj(r, 'c', 'class Point', [['__init__', '(x, y=0)'], ['__repr__', ''], ['__eq__', '']], 800, 110, 210, 'good'); r.beat('The fields are known only while the program runs.'); r.go('d', 'm', ''); r.go('m', 'c', ''); r.beat('make_dataclass turns them into a real class.'); cell(r, 'p', 'Point(1) → Point(x=1, y=0)', 440, 240, 270, 'good'); r.go('c', 'p', ''); r.beat('It behaves like one that somebody typed.'); cell(r, 'k', 'pickle.dumps(Point(1))', 200, 330, 230); cell(r, 'e', '__module__ right?', 540, 330, 170, 'hot'); r.go('k', 'e', ''); r.beat('pickle finds a class only by its module and name. Set both.');
});
const inEval = play(r => {
  cell(r, 'i', "__import__('os').system('…')", 200, 80, 290, 'bad'); cell(r, 'e', 'eval(text)', 530, 80, 120); cell(r, 's', 'your server', 800, 80, 140); r.beat('A calculator in the web form. Somebody enters this.'); r.go('i', 'e', '', 'bad'); r.go('e', 's', 'runs', 'bad'); r.set('s', { s: 'bad' }); r.beat('eval does not check, it runs. With the rights of the server.', null, BAD); cell(r, 'g', 'eval(text, {"__builtins__": {}})', 200, 190, 300, 'hot'); r.beat('Remove the built-ins? That looks like a sandbox …');
  const p = ['()', '.__class__', '.__base__', '.__subclasses__()', 'os …'].map((t, i) => { const q = 'w' + i; cell(r, q, t, 110 + i * 190, 280, [70, 120, 120, 170, 90][i], 'bad'); if (i) r.edge('w' + (i - 1), q, 'bad>'); return q; }); r.beat('… but from an empty tuple a path leads to every class.', null, BAD); cell(r, 'a', 'ast.literal_eval · json.loads · dict of functions', 480, 380, 430, 'good'); r.beat('So never run foreign text. Parse it.');
});
const inAst = play(r => {
  cell(r, 't', '"price * qty - 5"', 170, 60, 180, 'acc2'); net(r, { s: [500, 60, 'Sub', '', 80], m: [400, 150, 'Mult', '', 80], c: [600, 150, '5', '', 70], p: [320, 240, 'price', '', 90], q: [480, 240, 'qty', '', 90] }, [['s', 'm', 'line'], ['s', 'c', 'line'], ['m', 'p', 'line'], ['m', 'q', 'line']]); r.go('t', 's', 'ast.parse'); r.beat('ast.parse turns the text into a tree. Nothing has been run.');
  r.set('p', { v: '20', s: 'good' }); r.set('q', { v: '3', s: 'good' }); r.beat('Names come from our own dict.'); r.set('m', { v: '60', s: 'good' }); r.beat('Mult is in the table of allowed operators.'); r.set('s', { v: '55', s: 'good' }); r.set('c', { s: 'good' }); r.beat('Sub too. The result: 55.'); cell(r, 'x', "__import__('os')", 830, 150, 180, 'bad'); cell(r, 'e', 'Call: not allowed', 830, 230, 180, 'bad'); r.go('x', 'e', '', 'bad'); r.beat('A call is in no list. ValueError, and nothing has happened.', null, BAD);
});
const inExec = play(r => {
  r.code(20, 40, 260, 'def f():\n    x = 0\n    exec("x = 1")\n    return x'); cell(r, 'sl', 'slot x: 0', 450, 80, 130, 'acc2'); r.go('code', 'sl', ''); r.beat('Local variables live in slots that the compiler has fixed.', 1); obj(r, 'sn', 'snapshot', [['x', '0']], 760, 90, 160); r.go('sl', 'sn', 'copy'); r.beat('exec gets a copy of them …', 2); r.set('sn', { rows: [['x', '1', 'hot']] }); r.beat('… and changes the copy. Then it is thrown away.', 2); r.del('sn'); cell(r, 'o', 'f() → 0', 760, 90, 130, 'bad'); r.go('sl', 'o', '', 'bad'); r.beat('The function still returns 0.', 3, BAD); cell(r, 'n', 'ns = {}; exec(code, ns); ns["x"]', 480, 260, 330, 'good'); r.beat('With a dict of your own you know where the result lies.', -1);
});
const inAnnot = play(r => {
  cell(r, 'f', 'def handler(user: User, limit: int)', 300, 70, 350, 'acc2'); cell(r, 'i', 'if TYPE_CHECKING: import User', 760, 70, 300, 'dim'); r.beat('User is imported only for the type checker.'); [['__annotations__', 'NameError: User', 'bad', 'Since 3.14 the annotation is evaluated now, and fails now.'], ['Format.FORWARDREF', "ForwardRef('User'), int", 'good', 'This format leaves a placeholder for what it does not know.'], ['Format.STRING', "'User', 'int'", 'good', 'This one gives the text, for documentation.']].forEach(([a, b, s, c], i) => { cell(r, 'a' + i, a, 250, 170 + i * 75, 210); cell(r, 'b' + i, b, 660, 170 + i * 75, 260, s); r.go('a' + i, 'b' + i, '', s === 'bad' ? 'bad' : undefined); r.beat(c, null, s === 'bad' ? BAD : S); }); r.tag('t', 'read once at the start, keep the plan', 480, 400, 'hot'); r.beat('Frameworks do this when a route is registered.');
});
const inInject = play(r => {
  const M = r.map('p', 'providers', 180, 110, 210, [['db', 'make_db'], ['clock', 'time.time']]); cell(r, 'h', 'def handler(db, clock)', 760, 80, 230, 'acc2'); cell(r, 'c', 'call(handler)', 480, 80, 140, 'hot'); r.go('c', 'h', 'signature?'); r.beat('call asks the handler: what do you need?'); M.mark('db'); cell(r, 'a', 'db=<Db>', 420, 220, 110, 'good'); r.go('p', 'a', 'make_db()'); r.beat('db stands in the table: its maker is called.'); M.mark('clock'); cell(r, 'b', 'clock=1735.2', 560, 220, 130, 'good'); r.go('p', 'b', ''); r.beat('clock as well.'); r.go('a', 'h', ''); r.go('b', 'h', ''); r.beat('Then the handler is called with both.'); cell(r, 'x', 'def report(dbb)', 760, 320, 170, 'bad'); cell(r, 'e', 'missing provider: dbb', 440, 320, 220, 'bad'); r.go('x', 'e', '', 'bad'); r.beat('A typo in a name? Check all handlers at the start.', null, BAD);
});
const inNot = play(r => {
  cell(r, 'a', 'getattr(module, "read_" + fmt)', 250, 80, 300, 'hot'); cell(r, 'f', 'search: read_csv', 720, 80, 190); cell(r, 'r', '0 uses found', 720, 150, 160, 'bad'); r.go('f', 'r', '', 'bad'); r.beat('The call is hidden. The search does not find it, and somebody deletes read_csv.', null, BAD); const M = r.map('m', 'HANDLERS', 250, 270, 240, [['"csv"', 'read_csv'], ['"json"', 'read_json']]); r.beat('A dict does the same, only visibly.'); cell(r, 'r2', '1 use found', 720, 270, 160, 'good'); r.go('f', 'r2', ''); r.beat('Now the search and the type checker see the function.'); r.tag('t', 'reflection: for plugins, or to save much repetition', 480, 370, 'hot'); r.beat('Not in order to save three lines.');
});
const inRecap = play(r => {
  stairs(r, ['vars · dir · type', 'getattr_static', 'signature + bind', 'getattr · setattr', 'make_dataclass · type()', 'exec', 'eval(foreign text)'], ['Only look.', 'Look at attributes without starting them.', 'Parameters as data.', 'Here code runs already: properties, __getattr__.', 'Build classes from data.', 'Only source of your own, in a dict of its own.', 'Never.'], ['good', 'good', 'good', 'hot', 'hot', 'hot', 'bad'], { w: 230 });
});

export default {
  'metaclasses': { "Classes are objects": mtSetup, "type() builds classes": mtType, "Class creation steps": mtOrder, "Writing one": mtWrite, "__prepare__": mtPrepare, "Metaclass __call__": mtCall, "Operators on the class": mtOps, "Conflicts": mtConflict, "In the wild": mtWild, "Replace it": mtReplace, "When to use": mtChoose, "Debugging": mtDebug, "The namespace today": mtNamespace, "Recap": mtRecap },
  'init-subclass': { "The need": isSetup, "__init_subclass__": isHook, "Class keywords": isKeywords, "Validation": isValidate, "Abstract in between": isAbstract, "__set_name__": isSetName, "Mini ORM": isOrm, "__class_getitem__": isGetitem, "Pitfalls": isPitfalls, "Twice with slots": isTwice, "Nobody imported it": isImport, "Choosing": isChoose, "Interview angle": isInterview, "Recap": isRecap },
  'introspection': { "Why": inSetup, "type, vars, dir": inVars, "getattr family": inGetattr, "Looking without touching": inStatic, "inspect.signature": inSignature, "More inspect": inMore, "Dynamic classes": inDynamic, "eval/exec": inEval, "Safe alternatives": inAst, "The scope of exec": inExec, "Annotations as data": inAnnot, "Dependency injection": inInject, "When not to": inNot, "Recap": inRecap },
};
