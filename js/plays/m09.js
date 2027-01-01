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

export default {
  'metaclasses': { "Classes are objects": mtSetup, "type() builds classes": mtType, "Class creation steps": mtOrder, "Writing one": mtWrite, "__prepare__": mtPrepare, "Metaclass __call__": mtCall, "Operators on the class": mtOps, "Conflicts": mtConflict, "In the wild": mtWild, "Replace it": mtReplace, "When to use": mtChoose, "Debugging": mtDebug, "The namespace today": mtNamespace, "Recap": mtRecap },
};
