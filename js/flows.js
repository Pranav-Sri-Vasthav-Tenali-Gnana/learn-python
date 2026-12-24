// [source, moving value, result, source box index, target box index]
const examples = {
  'attribute-lookup': [["obj.cost","class lookup","property found",4,1],["property","__get__","getter(obj)",1,0],["obj._price","read field","12",0,4]],
  'parameters': [["f(2, rate=3)","bind x","x = 2",0,1],["rate=3","keyword","rate = 3",3,3],["x * rate","return","6",1,1]],
  'scope-closures': [["outer(3)","capture","cell x = 3",1,4],["add(4)","local","y = 4",0,0],["x + y","return","7",4,0]],
  'functools': [["partial(pow, 2)","bind base","double_power",0,1],["double_power(3)","add arg","pow(2, 3)",1,0],["2 ** 3","return","8",0,0]],
  'itertools-pipelines': [["1, 2, 3, 4","filter even","2, 4",0,2],["2, 4","square","4, 16",2,1],["4, 16","accumulate","4, 20",1,4]],
  'exception-groups': [["two failures","group","ValueError + OSError",2,0],["except* ValueError","match","handle bad input",0,1],["remaining group","except* OSError","handle I/O",0,1]],
  'slots-dataclasses': [["Point(3, 4)","generated init","self",1,0],["self.x = 3","slot x","3",0,0],["self.y = 4","slot y","4",0,0]],

  'operator-overloading': [["Vec(2) + Vec(3)","__add__","2 + 3",0,0],["5","construct","Vec(5)",0,0]],

  'structural-patterns': [["client","send","adapter",0,0],["adapter","translate","legacy.push()",0,0]],
  'async-patterns': [["producer","put(7)","queue",0,2],["queue","get()","worker",2,3],["worker","send 7","remote",3,4]],

  'init-subclass': [["class Child","create","Child",1,2],["base hook","register","registry[Child]",2,4]],
  'introspection': [["function","signature","(x, y=2)",0,2],["bind(3)","x = 3","arguments",2,2],["apply_defaults","y = 2","complete",2,2]],
  'performance': [["input","profile","hot loop",0,1],["hot loop","use index","fewer scans",1,2],["same input","compare","same output",2,0]],
  'import-system': [["import demo","cache miss","create module",0,1],["module","execute","populated namespace",3,4],["import demo","cache hit","same module",1,4]],
  'tricky-outputs': [["default list","call 1","[1]",0,2],["same list","call 2","[1, 2]",2,3],["first result","alias","[1, 2]",3,4]],
  'build-lru-cache': [["insert A, B","capacity 2","A B",0,1],["get A","promote","B A",1,1],["insert C","evict B","A C",1,0]],
};

const traces = {
 "iterator-protocol": [
  [
   ["items [1, 2]","iter(items)","iterator at 0"],
   ["next(it)","1","x = 1"],
   ["next(it)","2","x = 2"],
   ["next(it)","StopIteration","exit loop"]
  ],
  [
   ["items [1, 2]","iter(items)","iterator at 0"],
   ["next(it)","1","body(x=1)"],
   ["next(it)","2","body(x=2)"],
   ["next(it)","StopIteration","exit loop"]
  ],
  [
   ["range(3)","iter","0 1 2"],
   ["generator","list(g)","[0, 1, 2]"],
   ["exhausted g","list(g)","[]"]
  ],
  [
   ["Countdown(2)","iter","n = 2"],
   ["n = 2","yield 2","n = 1"],
   ["n = 1","yield 1","n = 0"],
   ["n = 0","stop","done"]
  ],
  [
   ["file","read(8192)","chunk"],
   ["chunk","nonempty","process(chunk)"],
   [
    "file",
    "read again",
    "b\"\""
   ],
   [
    "b\"\"",
    "sentinel",
    "stop"
   ]
  ],
  [
   ["0 1 2 3 4 5 6 7 8 9","5 in g","True"],
   ["6 7 8 9","next(g)","6"]
  ],
  [
   ["bad row","filter","skip"],
   ["ok row","next","first match"],
   ["no matches","default","None"]
  ],
  [
   ["websocket","await __anext__","msg"],
   ["msg","run body","await again"],
   ["closed","StopAsyncIteration","exit"]
  ],
  [
   ["Pages","request page","items"],
   ["items","yield","one item"],
   ["50 consumed","islice","stop fetching"]
  ],
  [
   ["items","iter","iterator"],
   ["iterator","next","one item"],
   ["exhausted","StopIteration","exit"]
  ]
 ],
 "names-objects": [
  [
   ["[1, 2, 3]","allocate","list #1"],
   ["a","bind →","list #1"]
  ],
  [
   ["[1, 2] vs [1, 2]","==","True"],
   ["list #1 vs list #2","is","False"]
  ],
  [
   [
    "globals()[\"a\"]",
    "lookup",
    "a"
   ],
   ["x + [4]","rebind x","new list"],
   ["x.append(4)","mutate","same list"]
  ],
  [
   ["a → list #1","b = a","b → list #1"],
   ["a → list #1","c = list(a)","c → list #2"],
   ["b.append(4)","shares #1","a → [1,2,3,4]"],
   ["c → list #2","unchanged","[1,2,3]"]
  ],
  [
   ["t[0] → [1]","append(9)","[1, 9]"],
   ["tuple slot 0","assign [9]","TypeError"]
  ],
  [
   ["a = b = [1]","a += [2]","b → [1, 2]"],
   ["a = b = 1","a += 1","b → 1"]
  ],
  [
   ["caller → list #1","pass argument","lst → list #1"],
   ["lst.append(1)","mutate #1","caller sees 1"],
   ["lst = []","rebind local","caller keeps #1"]
  ],
  [
   ["a and b","refer","list #1"],
   ["del a","remove a","b → list #1"]
  ],
  [
   ["row = [0,0,0]","repeat ref ×3","row row row"],
   ["grid[0][0] = 1","same row","[1,0,0] ×3"]
  ],
  [
   ["b = a","share","same object"],
   ["b = a.copy()","copy slots","new outer list"]
  ]
 ],
 "list-internals": [
  [
   ["tickets","bind","list #1"],
   ["saved = tickets","same ref","list #1"],
   ["tickets.append(t)","shared","saved sees t"]
  ],
  [
   ["tickets","index 1","slot 1"],
   ["slot 1","follow ref","ticket B"]
  ],
  [
   ["[A B _ _]","append C","[A B C _]"],
   ["[A B C _]","length","3 used · 1 free"]
  ],
  [
   ["[A B C D]","grow","[A B C D _ _ _ _]"],
   ["[A B C D _ _ _ _]","write E","[A B C D E _ _ _]"]
  ],
  [
   ["free slot","write","O(1)"],
   ["full array","move refs","O(n) worst"],
   ["many appends","amortize","O(1) each"]
  ],
  [
   ["[A B C _]","shift C","[A B _ C]"],
   ["[A B _ C]","shift B","[A _ B C]"],
   ["[A _ B C]","write X","[A X B C]"]
  ],
  [
   ["[A B C]","pop(0)","A returned"],
   ["[_ B C]","shift left","[B C]"]
  ],
  [
   ["deque [A B C]","popleft","A"],
   ["front cursor","advance","[B C]"]
  ],
  [
   ["tickets → [A B]","copy slots","saved → [A B]"],
   ["tickets.append(C)","outer edit","saved → [A B]"]
  ],
  [
   ["tickets[0]","append fixed","row #1"],
   ["saved[0]","same row","open, fixed"]
  ],
  [
   ["row #1 [open]","row.copy()","row #2 [open]"],
   ["row #1","append fixed","open, fixed"],
   ["row #2","unchanged","open"]
  ],
  [
   ["saved[0]","row #2","[open]"],
   ["tickets[0]","row #1","[open]"],
   ["row #2 is row #1","identity","False"]
  ],
  [
   ["[A B]","append C","[A B C]"],
   ["[A B C]","pop()","C"]
  ]
 ],
 "slicing": [
  [
   ["ABCDE","start 4","E at 4"],
   ["stop -1","5 − 1","stop 4"],
   ["4 > 4","False","[] · no visit"]
  ],
  [
   ["A B C D E","cut at 1","B C D E"],
   ["B C D E","stop before 4","B C D"]
  ],
  [
   ["slice(1,None,2)","start 1","B"],
   ["1 + 2","visit 3","B D"]
  ],
  [
   ["ABCDE","clip 30","stop 5"],
   ["3 to 5","indices 3,4","D E"]
  ],
  [
   ["4 > 0","take E","E"],
   ["2 > 0","take C","EC"],
   ["0 > 0","False","EC"]
  ],
  [
   ["ABCDE","visit 4","E"],
   ["4 − 1","visit 3","ED"],
   ["3 − 1","visit 2","EDC"],
   ["2 − 1","visit 1","EDCB"],
   ["1 − 1","visit 0","EDCBA"]
  ],
  [
   ["[::-1]","indices(5)","(4, -1, -1)"],
   ["range(4,-1,-1)","iterate","4 3 2 1 0"]
  ],
  [
   ["frames[:]","copy slots","same dictionaries"],
   ["clip[1]","edit caption","frames[1] changed"]
  ],
  [
   ["A B C D E","remove 1:4","A _ E"],
   ["A _ E","insert X","A X E"]
  ],
  [
   ["A B C D E","0 ← X","X B C D E"],
   ["X B C D E","2 ← Y","X B Y D E"],
   ["X B Y D E","4 ← Z","X B Y D Z"]
  ],
  [
   ["A B C D E","mark 1,3","A × C × E"],
   ["A × C × E","compact","A C E"]
  ],
  [
   ["player[1::2]","__getitem__","slice(1,None,2)"],
   ["frames[key]","positions 1,3","B D"]
  ],
  [
   ["ABCDE","read [1:4]","BCD"],
   ["ABCDE","del [1:4]","AE"]
  ]
 ],
 "tuples-namedtuples": [
   [["\"west\"","parentheses","str"],["\"west\",","trailing comma","tuple of length 1"]],
   [["(\"A\", [])","read slot 1","list #1"],["list #1","append 7","(\"A\", [7])"]],
   [["A 4 5 6","name and end","A and 6"],["4 5","*mid","[4, 5]"]],
   [["(1,None) (2,\"x\")","compare first","1 < 2"],["True","stop","skip None vs \"x\""]],
   [["west + [1,2]","list field","TypeError"],["west + (1,2)","tuple key","value 3"]],
   [["R(\"A\",9)","r.count","9"],["R(\"A\",9)","r[1]","9"]],
   [["n: int","annotation","static check"],["R(\"3\")","runtime","n holds str"]],
   [["C(1) and F(1)","compare slots","equal"],["set","deduplicate","1 member"]],
   [["R(1, list #1)","_replace x=2","R(2, list #1)"],["a.y and b.y","identity","same list #1"]],
   [["defaults 8 9","fill b c","b=8 c=9"],["R(1,2)","override b","(1,2,9)"]],
   [["R(2,1)","_asdict","z:2 a:1"],["keys","in order","z a"]],
   [["R(3) and (3,)","check class","different"],["compare","equality","False"]],
   [["Reading","samples","[8]"],["_replace","same list","[8]"],["append(9)","shared","[8, 9]"]]
 ]
};

// Use the selected step's exact statements, active concepts and outputs.
// A concept walkthrough is a sequence of highlights, never an inferred execution order.
export function flowFor(lesson, step) {
  const id = lesson.id;
  const explicit = step.flow || traces[id]?.[lesson.steps.indexOf(step)];
  if (explicit) {
    if (id === 'iterator-protocol' && lesson.steps.indexOf(step) < 2)
      return explicit.map((row, i) => [...row, ...[[0,1],[1,2],[1,2],[2,3]][i]]);
    return explicit;
  }
  const code = step.o.note?.t || '';
  const active = Object.keys(step.o).filter(k => !lesson.nodes[k]?.k && ['good','bad'].includes(step.o[k]?.s));
  const terms = active.map(k => lesson.nodes[k]);
  const frames = [];
  // Only explicit arrows denote a transition. Preserve each comparison
  // independently so two alternative snippets never appear to call each other.
  const clauses = code.split(/\s+·\s+|\n/).map(x => x.trim()).filter(Boolean);
  for (const clause of clauses) {
    const [statement, comment] = clause.split(/\s+#\s+/);
    const chain = statement.split(/\s+→\s+/);
    if (chain.length > 1) {
      for (let i = 1; i < chain.length; i++)
        frames.push([chain[i-1], /Error\b/.test(chain[i]) ? 'raises' : step.n, chain[i]]);
    } else if (comment) {
      frames.push([statement, step.n, comment]);
    } else {
      const assignment = statement.match(/^([a-zA-Z_][\w.]*)\s+=\s+(.+)$/);
      const term = terms.find(d => clause.toLowerCase().includes(d.l.toLowerCase())) || terms[0];
      if (assignment) frames.push([assignment[2], 'bind', assignment[1]]);
      else frames.push([term?.l || step.n, step.n, statement]);
    }
  }
  if (frames.length === 1 && step.tag === 'SETUP' && examples[id]) frames.push(...examples[id]);
  if (frames.length < 2) {
    for (const d of terms) frames.push([d.l, step.n, d.sub || step.h]);
  }
  if (frames.length < 2) frames.push([step.n, 'remember', step.c?.[1] || step.h]);
  return frames;
}
