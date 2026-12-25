export default {
/* == trees-traversals == */
'trees-traversals': [
  ["m", "What is true of every tree?", ["Every node has exactly two children","There is one root, and every other node has exactly one parent","The values are sorted","The height is log n"], 1, "So exactly one way leads from the root to each node, and there are no circles."],
  ["m", "How high is a chain of n nodes, counted in nodes?", ["log n","n / 2","n","1"], 2, "Each node has only one child. This is the worst shape for everything that costs O(h)."],
  ["m", "How many levels does a full binary tree with about a million nodes have?", ["About 20","About 1,000","About 500,000","About 100"], 0, "Each level has twice as many nodes as the one above, and 2²⁰ is about a million."],
  ["m", "In which order does in-order visit?", ["Node, left, right","Left, right, node","Level by level","Left, node, right"], 3, "In a binary search tree this gives the values sorted."],
  ["m", "Which order fits “the size of a folder with all its subfolders”?", ["Pre-order","Post-order","In-order","Any order without recursion"], 1, "The sizes of the parts must be known before the whole can be added up."],
  ["m", "You use a stack for pre-order. Which child do you push first?", ["The left one","The smaller one","The right one","It does not matter"], 2, "The left one then lies on top and comes next."],
  ["m", "Which structure do you use to go level by level?", ["`collections.deque` with `append` and `popleft`","A list with `append` and `pop`","A `set`","A heap"], 0, "First in, first out. `list.pop(0)` would work too but moves all elements each time."],
  ["m", "What does `for _ in range(len(queue))` do in a level-order walk?", ["It empties the queue completely","It visits each node twice","It sorts the level","It takes exactly the nodes of the current level"], 3, "The length is calculated once, before the children are added."],
  ["m", "How much time does each of the walks need?", ["O(log n)","O(n)","O(n log n)","O(n²)"], 1, "Each node is visited once with constant work."],
  ["m", "How much memory does breadth first need in a full tree?", ["O(1)","O(log n)","O(n), since the last level holds about half of all nodes","O(n²)"], 2, "Depth first needs only the height, here log n."],
  ["m", "Why is a balance test that calls `height` at each node slow?", ["Each node is counted again by all its ancestors","`height` is wrong","Recursion is always slow","`max` is slow"], 0, "In a chain this is O(n²). One pass that returns both is O(n)."],
  ["m", "What is the diameter of a binary tree?", ["The number of leaves","Twice the height","The width of the last level","The longest path between any two nodes"], 3, "At its highest node it is left height plus right height. The path need not go through the root."],
  ["m", "Recursion fails with a chain of 100,000 nodes. What is the robust solution?", ["`sys.setrecursionlimit(10**9)`","A stack of your own","A faster computer","`try` and once more"], 1, "Its size is limited only by memory. A higher limit can end the whole process."],
  ["m", "What does the function for the lowest common ancestor return at a node that gets answers from both sides?", ["The left answer","None","The node itself","The root"], 2, "It is the deepest node with both below it."],
  ["m", "Which assumption is in the short solution for the common ancestor?", ["Both nodes really exist in the tree","The tree is sorted","The tree is balanced","The values are positive"], 0, "If only one exists, it would return this one and claim a meeting point."],
  ["m", "Why does pre-order without signs for empty places not suffice to rebuild a tree?", ["Because the root is missing","Because values are lost","Because it is too long","“1 2” can mean a left or a right child"], 3, "With `#` for the gaps, one order is enough."],
  ["m", "Why do you store `path[:]` and not `path`?", ["It is faster","All results would otherwise be the same list, which goes on changing","Lists cannot be stored","To sort it"], 1, "After the last `pop()` it is empty, and so would be all results."],
  ["m", "For which task is breadth first clearly better?", ["The sum of all values","Whether the tree is balanced","The smallest depth of a leaf","The diameter"], 2, "You may stop at the first leaf. Depth first would perhaps go through a deep part first."],
  ["m", "What does `yield from inorder(t.left)` cost in a deep tree?", ["Each value is handed up through all levels, so O(n · h) in total","Nothing","O(1) for all","O(log n) in total"], 0, "For large trees a loop with a stack is faster."],
  ["m", "What must a function answer for the empty tree?", ["An exception","Always 0","Always True","What is right for this task, and it is the first line of the recursion"], 3, "Height 0, sum 0, balanced True, smallest value infinite: think about it each time."],
  ["o", `def h(t):
    return 0 if t is None else 1 + max(h(t[1]), h(t[2]))
leaf = (1, None, None)
print(h(None), h(leaf), h((2, leaf, (3, leaf, None))))`, ["0 0 2","0 1 3","1 1 3","0 1 2"], 1, "Counted in nodes: 2, then 3, then the leaf below it."],
  ["o", `def walk(t):
    if t:
        yield from walk(t[1])
        yield t[0]
        yield from walk(t[2])
t = ("b", ("a", None, None), ("d", ("c", None, None), None))
print("".join(walk(t)))`, ["badc","acdb","abcd","bacd"], 2, "In-order: left, node, right. The tree is a search tree, so it is sorted."],
  ["o", `def post(t):
    return "" if t is None else post(t[1]) + post(t[2]) + t[0]
print(post(("*", ("+", ("1", None, None), ("2", None, None)), ("3", None, None))))`, ["12+3*","*+123","1+2*3","3*21+"], 0, "First both parts, then the sign. This is how calculators evaluate a formula."],
  ["o", `t = (1, (2, (4, None, None), None), (3, None, None))
stack, out = [t], []
while stack:
    v, l, r = stack.pop()
    out.append(v)
    stack.extend(c for c in (l, r) if c)
print(out)`, ["[1, 2, 4, 3]","[1, 2, 3, 4]","[4, 2, 3, 1]","[1, 3, 2, 4]"], 3, "The left child was pushed first, so the right one comes first. The order is mirrored."],
  ["o", `from collections import deque
t = (1, (2, (4, None, None), None), (3, None, None))
q, out = deque([t]), []
while q:
    out.append(q[-1][0])
    for _ in range(len(q)):
        _, l, r = q.popleft()
        q.extend(c for c in (l, r) if c)
print(out)`, ["[1, 2, 4]","[1, 3, 4]","[1, 2, 3, 4]","[1, 3]"], 1, "At the beginning of each level the last one in the queue is the rightmost: the view from the right."],
  ["o", `def total(t):
    return 0 if t is None else t[0] + total(t[1]) + total(t[2])
def leaves(t):
    if t is None:
        return 0
    return leaves(t[1]) + leaves(t[2]) or 1
t = (5, (3, None, None), (8, None, (9, None, None)))
print(total(t), leaves(t))`, ["25 4","17 2","25 2","25 3"], 2, "If both sides give 0, the node is a leaf itself and counts as 1."],
  ["o", `def lca(t, p, q):
    if t is None or t[0] in (p, q):
        return t and t[0]
    l, r = lca(t[1], p, q), lca(t[2], p, q)
    return t[0] if l and r else l or r
t = (4, (2, (1, None, None), (3, None, None)), (6, None, None))
print(lca(t, 1, 3), lca(t, 3, 6), lca(t, 2, 3))`, ["2 4 2","2 4 4","4 4 2","1 3 2"], 0, "In the last case 2 lies above 3, so 2 itself is the common ancestor."],
  ["o", `def paths(t, path=()):
    path += (t[0],)
    kids = [c for c in t[1:] if c]
    return [path] if not kids else [p for c in kids for p in paths(c, path)]
print(paths((1, (2, None, None), (3, None, None))))`, ["[(1,), (1, 2), (1, 3)]","[(1, 2, 3)]","[(2,), (3,)]","[(1, 2), (1, 3)]"], 3, "A tuple is made anew at each step, so no `pop()` is necessary."],
  ["o", `found, path = [], []
def go(n):
    path.append(n)
    if n == 2:
        found.append(path)
    else:
        go(n + 1)
    path.pop()
go(0)
print(found)`, ["[[0, 1, 2]]","[[]]","[]","[[0, 1]]"], 1, "The list itself was stored, and afterwards it was emptied. `path[:]` would have kept the result."],
  ["o", `def save(t):
    return "#" if t is None else f"{t[0]}{save(t[1])}{save(t[2])}"
print(save((1, None, (2, None, None))), save((1, (2, None, None), None)))`, ["12### 1#2##","1#2# 12##","1#2## 12###","12 12"], 2, "The signs show whether 2 stands on the right or on the left."],
  ["o", `def mirror(a, b):
    if a is None or b is None:
        return a is b
    return a[0] == b[0] and mirror(a[1], b[2]) and mirror(a[2], b[1])
x = (2, (3, None, None), None)
y = (2, None, (3, None, None))
print(mirror(x, y), mirror(x, x))`, ["True False","True True","False True","False False"], 0, "Outside is compared with outside. Two equal parts are not mirror images here."],
  ["o", `def shape(t):
    if t is None:
        return 0, 0
    (lh, ld), (rh, rd) = shape(t[1]), shape(t[2])
    return 1 + max(lh, rh), max(ld, rd, lh + rh)
leaf = (0, None, None)
print(shape((0, (0, leaf, leaf), None)))`, ["(3, 3)","(2, 2)","(3, 1)","(3, 2)"], 3, "Height 3. The longest path has 2 steps: from leaf to leaf, or from the root to a leaf."],
  ["t", "How do you approach a task about a tree that you have never seen?", "I ask three questions. What is the answer for the empty tree? What do I need from the left and the right part? How does a node combine this with its own value? If the answer comes from below, I return it; if something from above is needed, I pass it as a parameter; if any node can improve the best result, I note it outside. If the task speaks of levels or of the nearest node, I use a queue instead. Then I test the empty tree, one node, and a chain to each side."],
  ["t", "When do you use depth first, when breadth first?", "Depth first if the answer consists of parts, such as height, sum, balance or paths; it is short to write and needs only the height as memory. Breadth first if the task speaks of levels, or something near the root is wanted, such as the smallest depth, because I can stop early. It needs the width as memory, in a full tree up to half of the nodes. For a chain it is reversed: there breadth needs almost nothing, and recursion fails at about a thousand levels."],
  ["t", "Explain the three depth-first orders with an example for each.", "Pre-order visits the node before its children. I use it to copy or save a tree, or to carry the path down. In-order visits left, node, right. In a binary search tree this gives the sorted order, so I use it to check such a tree or to find the k-th smallest value. Post-order visits both children first. I use it if the result depends on the parts, for example the size of a folder, the height, or a formula. In the code only the position of one line changes."],
  ["t", "Your recursive solution meets a chain with a million nodes. What happens, and what do you do?", "Python raises RecursionError at about 1,000 nested calls. A higher limit only moves the border, and very deep recursion may end the process, so it is no solution for data from outside. I take a stack of my own as a list. For pre-order this is a short loop. For tasks that calculate from below I note the nodes in pre-order and go backwards over the list, since there all children come before their parents. The time stays O(n), and the memory lies on the heap."],
  ["t", "How do you find the lowest common ancestor, and how do you show that it is right?", "The function returns what it has found below: one of the two nodes, their meeting point, or nothing. At an empty node or at one of the two it returns it at once. If both sides answer, this node is the meeting point, because one node lies on each side, and no deeper node can have both. If only one side answers, I pass it on. If one node lies above the other, the search stops at the upper one, which is right. It assumes that both exist. Time O(n), memory O(h)."],
  ["t", "Why is “return two answers at once” an important trick?", "Many solutions ask a second function at each node, for example the height for the balance test. This function walks through the whole part again, so that each node is counted by all its ancestors: O(n log n) in a balanced tree, O(n²) in a chain. If one pass returns height and balance together, or height and diameter, every node is visited once. I recognise it by a recursive function on a tree that calls another one on the same tree. The result is a tuple, or a special value for “not balanced”."],
  ["t", "How do you save a tree in a text and rebuild it?", "I write it in pre-order and put a sign for each empty place. When reading, an iterator gives one token after the other: a sign means empty; otherwise I make a node and build first the left, then the right part with the same function. Each part ends by itself at its signs, so no lengths are needed. Without signs I would need in-order and a second order, with different values. In practice I would use JSON. For very deep trees reading must be done without recursion as well."],
  ["t", "Explain level order and three tasks that use it.", "A queue begins with the root. As long as it is not empty, I note its length, take exactly so many nodes from the front, and append their children at the end. So every round is one level. With it I get the values per level as lists, the view from the right as the last node of each level, and the smallest depth, where I stop at the first leaf. Zigzag is the same with every second list reversed. I use a `deque`, because `list.pop(0)` moves all other elements each time."],
  ["t", "What mistakes happen most often with trees in Python?", "The empty tree is forgotten, and `None.left` raises an AttributeError. A path is stored without a copy, so that all results are the same list. A list as a default value or a global variable keeps the result of the last call. In a walk with a stack the left child is pushed first, and the order is mirrored. `if t.val` is written instead of `if t`, and a node with value 0 disappears. And a height is counted in steps instead of nodes. A test with None, one node and two chains finds most of them."],
  ["t", "Where do trees occur in a backend developer’s work, outside of interviews?", "Folders, comments with answers, categories of a shop, organisation charts, menus. JSON and HTML documents are trees, and so is the syntax tree with which linters check Python code. Indexes in databases are B-trees, with many children per node so that few pages are read. For categories in SQL I use a recursive query, or store the path. The questions are the same: everything below a node, the way up to the root, a sum over a part. And with data from users I limit the depth."],
  ["c", "Levels in zigzag", "`Node` has `val`, `left`, `right`. Write `zigzag(root)`: a list of levels, the first from left to right, the second from right to left, and so on. The empty tree gives `[]`. It must also work for a chain of 50,000 nodes in a reasonable time.", `class Node:
    def __init__(self, val, left=None, right=None):
        self.val, self.left, self.right = val, left, right

def zigzag(root):
    return [[root.val]] + zigzag(root.left) + zigzag(root.right)`, `N = Node
t = N(1, N(2, N(4), N(5)), N(3, None, N(6, N(7), N(8))))
assert zigzag(None) == []
assert zigzag(N(0)) == [[0]]
assert zigzag(t) == [[1], [3, 2], [4, 5, 6], [8, 7]]
assert zigzag(N(1, N(2), None)) == [[1], [2]]
chain = None
for i in range(50_000):
    chain = N(i, None, chain)
out = zigzag(chain)
assert len(out) == 50_000 and out[0] == [49_999] and out[-1] == [0]
while chain:
    chain = chain.right`, `from collections import deque

class Node:
    def __init__(self, val, left=None, right=None):
        self.val, self.left, self.right = val, left, right

def zigzag(root):
    queue, out = deque([root] if root else []), []
    while queue:
        level = []
        for _ in range(len(queue)):
            node = queue.popleft()
            level.append(node.val)
            queue.extend(c for c in (node.left, node.right) if c)
        out.append(level[::-1] if len(out) % 2 else level)
    return out`],
  ["c", "The best path", "`Node` has `val`, `left`, `right`; values may be negative. Write `best_path(root)`: the largest sum of a path between any two nodes (at least one node, each node at most once, the path need not go through the root). Visit each node only once: a tree with 2,000 levels to one side is not in the test, but 12 full levels are. The empty tree raises `ValueError`.", `class Node:
    def __init__(self, val, left=None, right=None):
        self.val, self.left, self.right = val, left, right

def best_path(root):
    if root is None:
        return 0
    return root.val + best_path(root.left) + best_path(root.right)`, `N = Node
assert best_path(N(5)) == 5
assert best_path(N(-3)) == -3, "at least one node"
assert best_path(N(1, N(2), N(3))) == 6
assert best_path(N(-10, N(9), N(20, N(15), N(7)))) == 42, "not through the root"
assert best_path(N(2, N(-1), None)) == 2, "leave out what makes it smaller"
assert best_path(N(-5, N(-2), N(-9))) == -2
assert best_path(N(1, N(2, N(3), N(4)), N(5))) == 12, "no path may branch twice"
assert best_path(N(0, N(-1, N(6)), N(2))) == 7
reads = [0]
class C(Node):
    @property
    def left(self):
        reads[0] += 1
        return self._l
    @left.setter
    def left(self, v):
        self._l = v
def full(n):
    return None if n == 0 else C(1, full(n - 1), full(n - 1))
t = full(12)
reads[0] = 0
assert best_path(t) == 23
assert reads[0] <= 3 * 4095, "visit each node only once"
try:
    best_path(None)
except ValueError:
    pass
else:
    raise AssertionError("empty tree")`, `class Node:
    def __init__(self, val, left=None, right=None):
        self.val, self.left, self.right = val, left, right

def best_path(root):
    if root is None:
        raise ValueError("empty tree")
    best = root.val
    def down(t):
        nonlocal best
        if t is None:
            return 0
        left, right = max(down(t.left), 0), max(down(t.right), 0)
        best = max(best, t.val + left + right)
        return t.val + max(left, right)
    down(root)
    return best`],
  ["c", "Save and load", "`Node` has `val` (any str) and `kids` (list of nodes, any number). Write `save(root)` → str and `load(text)` → the same tree. Values may contain any characters, including spaces, brackets, quotation marks and line breaks. It must also work for a chain of 5,000 nodes, so without recursion (`json.dumps` of a flat list is allowed).", `class Node:
    def __init__(self, val, kids=()):
        self.val, self.kids = val, list(kids)

def save(root):
    return root.val + "(" + " ".join(map(save, root.kids)) + ")"

def load(text):
    return Node(text.split("(")[0])`, `def same(a, b):
    stack = [(a, b)]
    while stack:
        x, y = stack.pop()
        if x.val != y.val or len(x.kids) != len(y.kids):
            return False
        stack.extend(zip(x.kids, y.kids))
    return True
N = Node
t = N("root", [N("a b"), N("(", [N(')"'), N("")]), N("line\\nbreak, é", [N("x", [N("y")])]), N("a b")])
text = save(t)
assert isinstance(text, str) and same(load(text), t)
assert not same(load(save(N("r", [N("a", [N("b")])]))), N("r", [N("a"), N("b")]))
assert same(load(save(N("only"))), N("only"))
assert same(load(save(N("0", [N("1"), N("2"), N("3")]))), N("0", [N("1"), N("2"), N("3")])), "the order of the children"
chain = N("end")
for i in range(5_000):
    chain = N(str(i), [chain])
again = load(save(chain))
assert same(again, chain)
for c in (chain, again):
    while c.kids:
        c = c.kids.pop()`, `import json

class Node:
    def __init__(self, val, kids=()):
        self.val, self.kids = val, list(kids)

def save(root):
    flat, stack = [], [root]
    while stack:
        node = stack.pop()
        flat.append([node.val, len(node.kids)])
        stack.extend(reversed(node.kids))
    return json.dumps(flat)

def load(text):
    flat = json.loads(text)
    root = Node(flat[0][0])
    open_ = [(root, flat[0][1])]
    for val, n in flat[1:]:
        while len(open_[-1][0].kids) == open_[-1][1]:
            open_.pop()
        node = Node(val)
        open_[-1][0].kids.append(node)
        open_.append((node, n))
    return root`],
],
/* == end trees-traversals == */
};
