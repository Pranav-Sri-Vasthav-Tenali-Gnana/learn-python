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
/* == bst-balanced == */
'bst-balanced': [
  ["m", "What is the exact rule of a binary search tree?", ["The left child is smaller, the right child is larger","All values in the left subtree are smaller, all in the right one larger","Every level is sorted","The root is the median"], 1, "The rule is about whole subtrees. Comparing only with the children is the classic mistake."],
  ["m", "Which walk gives the values sorted?", ["In-order","Pre-order","Post-order","Level order"], 0, "Left, node, right: all smaller ones come first."],
  ["m", "Where does a new value land in a simple search tree?", ["At the root","In the middle","Beside the most similar value","As a leaf at the place where the search ends"], 3, "So nothing else has to move."],
  ["m", "What does a search cost in a tree of height h?", ["O(n) always","O(1)","O(h)","O(h²)"], 2, "One comparison per level. h is between log n and n."],
  ["m", "You delete a node with two children. What can take its place?", ["Its left child in every case","The smallest value of the right subtree","Any leaf","The root"], 1, "Or the largest of the left one. Only these two lie directly beside it in the order."],
  ["m", "Why does the smallest node of the right subtree have no left child?", ["Otherwise the left child would be even smaller","Because it is a leaf","Because the tree is balanced","It can have one"], 0, "So deleting it is one of the simple cases."],
  ["m", "You insert 1 to 1,000 in order into a simple search tree. How high is it?", ["10","About 20","500","1,000"], 3, "Every value goes to the right: a chain."],
  ["m", "How do you check a tree with limits?", ["Compare each node with the root","Compare smallest and largest","Going left, the node becomes the upper limit; going right, the lower one","Count the nodes"], 2, "Each value must lie strictly between its limits."],
  ["m", "What does a rotation leave unchanged?", ["The height","The in-order sequence","The root","All pointers"], 1, "That is why it never breaks the rule of the search tree."],
  ["m", "What does one rotation cost?", ["O(1)","O(log n)","O(n)","It depends on the subtree"], 0, "Three pointers change, no matter how large the subtrees are."],
  ["m", "When does an AVL tree rotate?", ["After every insertion","Once an hour","If the root is not the median","If the heights of left and right differ by more than 1 at a node"], 3, "It checks this on the way back up."],
  ["m", "What distinguishes a red-black tree from an AVL tree?", ["It is not sorted","It has no worst-case guarantee","It allows more difference in height and rotates less often","It has three children per node"], 2, "Good for many changes. AVL is a little flatter and good for much reading."],
  ["m", "Why do databases use B-trees instead of binary trees?", ["They are easier to write","A page from the disk holds hundreds of keys, so few levels are enough","They need no order","Binary trees cannot hold text"], 1, "Reading a page is expensive. Three or four levels are enough for millions of rows."],
  ["m", "Which question does a `dict` answer badly?", ["“Which is the next larger key?”","“Is the key there?”","“What belongs to this key?”","“How many keys are there?”"], 0, "Hashing does not preserve the order of size, so it would look at all keys."],
  ["m", "Why is `bisect.insort` on a list with thousands of entries still fast in Python?", ["It is O(1)","It does not sort","It uses a tree","Moving pointers is one quick copy in C"], 3, "O(n) on paper, but with a very small constant. Node objects are much more expensive."],
  ["m", "How does `SortedList` from sortedcontainers work inside?", ["A red-black tree","A heap","A list of short lists","A dictionary"], 2, "Inserting moves only within one short list. It is pure Python."],
  ["m", "You always need only the smallest element, and new ones keep coming. What fits best?", ["`heapq`","`sorted()` every time","A search tree of your own","`set`"], 0, "A heap gives the smallest in O(1) and changes in O(log n), on a normal list."],
  ["m", "Which index property makes `WHERE price BETWEEN 10 AND 20` fast?", ["The index is a hash table","The index is small","The rows are stored twice","The hits stand side by side in the order"], 3, "One jump to 10 and then step by step up to 20."],
  ["m", "What is the common ancestor of a and b in a search tree, with a < b?", ["Always the root","The first node on the way down whose value is between a and b, both included","The parent of a","The middle of both"], 1, "Before it both are on the same side. O(h), without additional memory."],
  ["m", "How do you build a perfectly balanced tree from sorted values?", ["Insert them in order","Insert them backwards","Take the middle as root and do the same with both halves","Take the first as root"], 2, "With indices instead of slices it costs O(n)."],
  ["o", `def ins(t, v):
    if t is None: return [v, None, None]
    k = 1 if v < t[0] else 2
    t[k] = ins(t[k], v)
    return t
t = None
for v in (2, 1, 3): t = ins(t, v)
print(t)`, ["[1, None, [2, None, [3, None, None]]]","[2, [1, None, None], [3, None, None]]","[2, 1, 3]","[3, [1, None, None], [2, None, None]]"], 1, "2 becomes the root, 1 goes left, 3 goes right."],
  ["o", `from math import inf
def ok(t, lo=-inf, hi=inf):
    return t is None or lo < t[0] < hi and ok(t[1], lo, t[0]) and ok(t[2], t[0], hi)
leaf = lambda v: (v, None, None)
print(ok((10, (5, None, leaf(12)), None)), ok((10, (5, None, leaf(7)), None)))`, ["False True","True True","True False","False False"], 0, "12 and 7 stand at a place with the limits 5 and 10."],
  ["o", `def ceil(t, x):
    best = None
    while t:
        if t[0] >= x: best, t = t[0], t[1]
        else: t = t[2]
    return best
t = (4, (2, None, None), (8, (6, None, None), None))
print(ceil(t, 5), ceil(t, 2), ceil(t, 9))`, ["4 2 8","8 4 None","6 4 None","6 2 None"], 3, "For 5: 4 is too small, 8 fits, 6 fits better. 2 finds itself. There is nothing from 9 on."],
  ["o", `def height(vals):
    t = {}
    for v in vals:
        cur, h = t, 1
        while cur and cur["v"] != v:
            cur = cur["l"] if v < cur["v"] else cur["r"]
        if not cur: cur.update(v=v, l={}, r={})
    f = lambda t: 1 + max(f(t["l"]), f(t["r"])) if t else 0
    return f(t)
print(height([1, 2, 3, 4]), height([2, 1, 3, 4]), height([3, 1, 2, 4]))`, ["4 2 2","3 3 3","4 3 3","4 3 2"], 2, "Sorted: a chain. In the other two cases the root has something on both sides, and one side is two long."],
  ["o", `from bisect import bisect_right
limits, name = [0, 50, 80], ["fail", "pass", "good"]
print([name[bisect_right(limits, p) - 1] for p in (49, 50, 100)])`, ["['fail', 'pass', 'good']","['fail', 'fail', 'good']","['pass', 'pass', 'good']","['fail', 'pass', 'pass']"], 0, "`bisect_right` counts how many limits are ≤ p. The limit itself already belongs to the higher level."],
  ["o", `from bisect import bisect_left, bisect_right
a = [10, 20, 20, 30]
print(bisect_left(a, 20), bisect_right(a, 20), len(a[bisect_left(a, 15):bisect_right(a, 30)]))`, ["1 2 3","1 3 3","2 3 2","1 3 4"], 1, "Left before all equal ones, right behind them. In between lie 20, 20, 30."],
  ["o", `def rot(t):
    v, l, (rv, rl, rr) = t
    return (rv, (v, l, rl), rr)
def order(t):
    return order(t[1]) + [t[0]] + order(t[2]) if t else []
t = (1, None, (3, (2, None, None), (4, None, None)))
print(rot(t)[0], order(t) == order(rot(t)))`, ["1 True","3 False","2 True","3 True"], 3, "3 becomes the root, 2 hangs below 1 now. The order stays the same."],
  ["o", `def walk(t):
    if t:
        yield from walk(t[1])
        yield t[0]
        yield from walk(t[2])
t = (5, (2, (1, None, None), (4, None, None)), (9, None, None))
it = walk(t)
print(next(it), next(it), next(it))`, ["5 2 1","1 4 2","1 2 4","2 4 5"], 2, "In-order as a generator: the k-th smallest is the k-th `next`, and the rest is never calculated."],
  ["o", `def build(a):
    if not a: return None
    m = len(a) // 2
    return (a[m], build(a[:m]), build(a[m + 1:]))
print(build([1, 2, 3, 4]))`, ["(3, (2, (1, None, None), None), (4, None, None))","(2, (1, None, None), (3, None, (4, None, None)))","(1, None, (2, None, (3, None, (4, None, None))))","(3, (1, None, (2, None, None)), (4, None, None))"], 0, "`len // 2` gives index 2, so 3 is the root. In [1, 2] it is 2."],
  ["o", `def low(t):
    while t[1]: t = t[1]
    return t[0]
def dele(t, v):
    if t is None: return None
    x, l, r = t
    if v < x: return (x, dele(l, v), r)
    if v > x: return (x, l, dele(r, v))
    if not l or not r: return l or r
    s = low(r)
    return (s, l, dele(r, s))
t = (4, (2, None, None), (8, (6, None, None), None))
print(dele(t, 4)[0], dele(t, 8)[2], dele(t, 5) == t)`, ["8 None True","6 (6, None, None) True","6 None True","2 (6, None, None) False"], 1, "6 is the smallest on the right of 4. In place of 8 its only child moves up. 5 is not there, so nothing changes."],
  ["o", `a = [3, 1, 2]
import bisect
bisect.insort(a, 0)
bisect.insort(a, 5)
print(a)`, ["[0, 1, 2, 3, 5]","[3, 1, 2, 0, 5]","[0, 3, 1, 2, 5]","ValueError"], 2, "`insort` assumes a sorted list and does not check it. The list was not sorted, so the result is not either."],
  ["o", `def lca(t, a, b):
    while not a <= t[0] <= b:
        t = t[1] if b < t[0] else t[2]
    return t[0]
t = (40, (20, (10, None, None), (30, None, None)), (60, None, None))
print(lca(t, 10, 30), lca(t, 10, 20), lca(t, 30, 60))`, ["40 20 40","20 10 40","20 40 60","20 20 40"], 3, "At 20 the ways to 10 and 30 part. 20 is its own ancestor. 30 and 60 are on both sides of 40."],
  ["t", "Explain why comparing each node with its children does not prove a search tree, and give two correct ways.", "The rule holds for whole subtrees. With root 10, left child 5 and 12 as the right child of 5, each parent fits its children, but 12 stands on the left of 10, and a search would never find it. Correct way one: hand limits down. Going left, the node’s value becomes the upper limit, going right the lower one, and every value must lie strictly between. Correct way two: in-order must be strictly increasing, for which I remember only the previous value. Both cost O(n) time and O(h) memory."],
  ["t", "Describe how to delete a node from a search tree, with all cases.", "First I search for the node. If it has no child, its place becomes empty. If it has one, this child moves up; its whole subtree lies on the correct side anyway. If it has two, I look for the smallest value in the right subtree: one step right, then left as far as possible. This value is larger than everything on the left and smaller than the rest on the right. I copy it into the node, and delete it in the right subtree, where it has at most one child. Everything together is one way down, O(h)."],
  ["t", "Why does a tree have to be balanced, and what is a rotation?", "All operations cost the height. In a simple tree the height depends on the order of insertion, and sorted data, such as timestamps, make a chain with height n. A rotation lifts a child above its parent; the subtree between the two changes its parent. Three pointers change, the in-order sequence stays the same, so the rule holds. If I rotate whenever a node becomes too lopsided, the height stays near log n, and so the worst case of all operations is O(log n)."],
  ["t", "Compare AVL tree, red-black tree and B-tree.", "An AVL tree demands that at each node the heights differ by at most one. It is very flat, and good if there is much reading. A red-black tree guarantees only that the longest way is at most twice as long as the shortest one; it rotates less and suits many changes, for example in Java’s TreeMap. A B-tree has hundreds of keys per node. As one read from the disk brings a whole page, it needs only a few reads, and so it is the usual index of databases. All three guarantee O(log n)."],
  ["t", "Why does the Python standard library have no search tree, and what do you use at work?", "In pure Python each node is an object of its own, and each step a jump in memory and an interpreted comparison. Lists hold their pointers side by side, and moving them is a fast copy in C, so `bisect` with a list is quicker up to large sizes. For equality I use dict or set, for the smallest element heapq, for sorted data that rarely changes a list with bisect. For large collections that change a lot I take SortedList or SortedDict from sortedcontainers, which work with a list of short lists."],
  ["t", "How do you find the k-th smallest value in a search tree, once and very often?", "Once: in-order as a generator or with a stack of my own, and stop after k values. That costs O(h + k). If it is asked very often and the tree changes, I store in each node how many nodes its subtree has. Then I compare k with the size of the left side: smaller or equal, go left; exactly one more, it is this node; otherwise go right and take away the left side and the node from k. That is O(h). The sizes have to be updated along the way at each insertion, deletion and rotation."],
  ["t", "How does a search tree help you to understand database indexes?", "An index is mostly a B-tree, so its keys are sorted. Everything that stands side by side in this order is fast: equality, ranges, ORDER BY, the beginning of a text. A search for the end of a text gets no help, because the hits are scattered. With an index over two columns it is sorted by the first one, and only within it by the second, so a search only by the second is not helped. Every index must be updated with each write, and that is why one does not create them without need."],
  ["t", "What do you say about equal values in a search tree?", "I ask what the task means, because the rule has to be fixed. Three ways are usual. Forbid them, like the keys of a dictionary. Count them: each node holds a number, which is the cleanest solution for a multiset and keeps the tree small. Or put equal ones always on the same side, for instance on the right; but then validation has to allow equality on this side only, and rotations can move an equal value to the other side. So I would choose the counter."],
  ["t", "You must answer “which server is responsible for this key?” with consistent hashing. How does it fit this topic?", "Each server has several positions on a ring of numbers. A key gets a number from a hash function, and the next larger position on the ring is responsible; behind the last one it starts again at the first. This is exactly the search for the next larger value. As the positions rarely change, I store them in a sorted list and use `bisect_left`, with the index modulo the length for the ring. A search costs O(log n), and if a server is added, only the keys just before its positions move."],
  ["t", "Which mistakes do you expect in a search tree written by a beginner?", "`return t` is forgotten in the recursive insertion, or its result is not assigned, so parts of the tree disappear silently. Validation compares only with the children. Deleting forgets the case with two children, or that the root itself can be deleted, so the caller must take over the returned root. Recursion is used for a chain with thousands of nodes and fails. Equal values are not considered. And a tree is written at all although `bisect` or `sortedcontainers` would have been enough. I test empty, one node, sorted input and deleting the root."],
  ["c", "A sorted set", "Write a class `SortedSet` on a plain list with `bisect` (no `sorted`, no `sort` after the construction): `add(x)`, `discard(x)` (no error if it is missing), `x in s`, `len(s)`, iteration in order, `ceiling(x)` = smallest value ≥ x or `None`, `floor(x)` = largest ≤ x or `None`, `count(lo, hi)` = number of values with lo ≤ v ≤ hi. `in`, `ceiling`, `floor` and `count` must work with O(log n) comparisons.", `class SortedSet:
    def __init__(self, items=()):
        self.a = sorted(items)

    def add(self, x):
        self.a.append(x)`, `s = SortedSet([5, 1, 5, 9])
assert list(s) == [1, 5, 9] and len(s) == 3
s.add(7); s.add(7); s.add(0)
assert list(s) == [0, 1, 5, 7, 9]
s.discard(5); s.discard(100); s.discard(6)
assert list(s) == [0, 1, 7, 9]
assert 7 in s and 5 not in s and 100 not in s
assert (s.ceiling(2), s.ceiling(7), s.ceiling(10)) == (7, 7, None)
assert (s.floor(2), s.floor(7), s.floor(-1)) == (1, 7, None)
assert (s.count(1, 7), s.count(2, 6), s.count(-5, 50)) == (2, 0, 4)
assert SortedSet().ceiling(1) is None and SortedSet().floor(1) is None and len(SortedSet()) == 0
calls = 0
class N(int):
    def __lt__(self, o):
        global calls
        calls += 1
        return int(self) < int(o)
    def __eq__(self, o):
        global calls
        calls += 1
        return int(self) == int(o)
    __hash__ = int.__hash__
big = SortedSet(map(N, range(0, 4096, 2)))
calls = 0
assert N(3001) not in big and big.ceiling(N(3001)) == 3002 and big.floor(N(3001)) == 3000 and big.count(N(10), N(20)) == 6
assert calls < 120, f"{calls} comparisons: use binary search"`, `from bisect import bisect_left, bisect_right

class SortedSet:
    def __init__(self, items=()):
        self.a = sorted(set(items))

    def add(self, x):
        i = bisect_left(self.a, x)
        if i == len(self.a) or self.a[i] != x:
            self.a.insert(i, x)

    def discard(self, x):
        i = bisect_left(self.a, x)
        if i < len(self.a) and self.a[i] == x:
            del self.a[i]

    def __contains__(self, x):
        i = bisect_left(self.a, x)
        return i < len(self.a) and self.a[i] == x

    def __len__(self):
        return len(self.a)

    def __iter__(self):
        return iter(self.a)

    def ceiling(self, x):
        i = bisect_left(self.a, x)
        return self.a[i] if i < len(self.a) else None

    def floor(self, x):
        i = bisect_right(self.a, x)
        return self.a[i - 1] if i else None

    def count(self, lo, hi):
        return max(0, bisect_right(self.a, hi) - bisect_left(self.a, lo))`],
  ["c", "Valid, and why not", "`Node` has `val`, `left`, `right`. Write `first_error(root)`: `None` if it is a search tree (equal values are not allowed), otherwise the value of the first node in **pre-order** that breaks the limits of its ancestors. It must work with values of any comparable type (numbers, text), so no `inf`, and for a chain of 20,000 nodes.", `class Node:
    def __init__(self, val, left=None, right=None):
        self.val, self.left, self.right = val, left, right

def first_error(root):
    if root is None:
        return None
    if root.left and root.left.val >= root.val:
        return root.left.val
    if root.right and root.right.val <= root.val:
        return root.right.val
    return None`, `N = Node
assert first_error(None) is None
assert first_error(N(1)) is None
assert first_error(N(4, N(2, N(1), N(3)), N(6, None, N(7)))) is None
assert first_error(N(10, N(5, None, N(12)), N(15))) == 12, "whole subtrees, not only children"
assert first_error(N(10, N(5), N(15, N(8), N(20)))) == 8
assert first_error(N(10, N(10), None)) == 10, "equal values are not allowed"
assert first_error(N(10, N(12, N(1), N(11)), N(9))) == 12, "the first one in pre-order"
assert first_error(N("m", N("c", N("a"), N("f")), N("t"))) is None
assert first_error(N("m", N("c", None, N("z")), N("t"))) == "z"
assert first_error(N(0, N(-1), N(1))) is None and first_error(N(5, N(0), N(0))) == 0, "0 is a value too"
chain = None
for i in range(20_000, 0, -1):
    chain = N(i, None, chain)
assert first_error(chain) is None
while chain:
    chain = chain.right`, `class Node:
    def __init__(self, val, left=None, right=None):
        self.val, self.left, self.right = val, left, right

def first_error(root):
    stack = [(root, None, None)]
    while stack:
        t, lo, hi = stack.pop()
        if t is None:
            continue
        if (lo and t.val <= lo.val) or (hi and t.val >= hi.val):
            return t.val
        stack.append((t.right, t, hi))
        stack.append((t.left, lo, t))
    return None`],
  ["c", "Insert with balance", "Complete the AVL tree: `insert(t, v)` returns the new root and keeps it balanced (heights of left and right differ by at most 1 at every node); a value that is already there changes nothing. `Node` stores its height in `h` (a leaf has 1). Rebuilding the whole tree each time is not allowed: use rotations.", `class Node:
    def __init__(self, val):
        self.val, self.left, self.right, self.h = val, None, None, 1

def insert(t, v):
    if t is None:
        return Node(v)
    if v < t.val:
        t.left = insert(t.left, v)
    elif v > t.val:
        t.right = insert(t.right, v)
    return t`, `def check(t, lo=None, hi=None):
    if t is None:
        return 0
    assert (lo is None or lo < t.val) and (hi is None or t.val < hi), "order"
    a, b = check(t.left, lo, t.val), check(t.right, t.val, hi)
    assert abs(a - b) <= 1, f"not balanced at {t.val}"
    assert t.h == 1 + max(a, b), f"wrong height at {t.val}"
    return t.h
def values(t):
    return values(t.left) + [t.val] + values(t.right) if t else []
def build(vals):
    t = None
    for v in vals:
        t = insert(t, v)
        check(t)
    return t
for vals in ([1, 2, 3], [3, 2, 1], [1, 3, 2], [3, 1, 2]):
    assert build(vals).val == 2, vals
t = build(range(200))
assert values(t) == list(range(200)) and t.h <= 9
t = build([5, 5, 5, 1, 1])
assert values(t) == [1, 5]
import random
rng = random.Random(4)
vals = [rng.randrange(1000) for _ in range(300)]
assert values(build(vals)) == sorted(set(vals))
made = 0
old = Node.__init__
def counted(self, val):
    global made
    made += 1
    old(self, val)
Node.__init__ = counted
t = build(range(100))
Node.__init__ = old
assert made == 100, "do not rebuild the tree"`, `class Node:
    def __init__(self, val):
        self.val, self.left, self.right, self.h = val, None, None, 1

def h(t):
    return t.h if t else 0

def fix(t):
    t.h = 1 + max(h(t.left), h(t.right))
    return t

def rotate_left(t):
    r = t.right
    t.right, r.left = r.left, t
    fix(t)
    return fix(r)

def rotate_right(t):
    l = t.left
    t.left, l.right = l.right, t
    fix(t)
    return fix(l)

def insert(t, v):
    if t is None:
        return Node(v)
    if v < t.val:
        t.left = insert(t.left, v)
    elif v > t.val:
        t.right = insert(t.right, v)
    else:
        return t
    fix(t)
    diff = h(t.left) - h(t.right)
    if diff > 1:
        if h(t.left.left) < h(t.left.right):
            t.left = rotate_left(t.left)
        return rotate_right(t)
    if diff < -1:
        if h(t.right.right) < h(t.right.left):
            t.right = rotate_right(t.right)
        return rotate_left(t)
    return t`],
],
/* == end bst-balanced == */
/* == heaps-topk == */
'heaps-topk': [
  ["m", "Which rule does a min-heap keep?", ["The list is sorted","Each parent is less than or equal to its children","The left child is smaller than the right one","The largest one is at the end"], 1, "Nothing more. That is why it is cheap to maintain."],
  ["m", "At which index are the children of index 3?", ["4 and 5","6 and 7","7 and 8","1 and 2"], 2, "The children of i are at 2i+1 and 2i+2, so here 7 and 8."],
  ["m", "Where can the second smallest element of a heap be?", ["At index 1 or 2","Always at index 1","Always at the end","Anywhere"], 0, "It needs a parent that is not larger, and only the smallest can be this one."],
  ["m", "What does `heapq.heapify(a)` cost?", ["O(1)","O(log n)","O(n log n)","O(n)"], 3, "Most elements stand far below and can sink only a little."],
  ["m", "What does `heappop` do inside?", ["It sorts the rest","It puts the last element on top and lets it sink","It moves all elements one place to the front","It searches for the next smallest"], 1, "It always swaps with the smaller child. One way down, O(log n)."],
  ["m", "For the k largest values of a stream you need …", ["a max-heap with all values","a max-heap of size k","a min-heap of size k","a sorted list with all values"], 2, "On top lies the weakest of the best, and only this one has to be beaten."],
  ["m", "How much time and memory does this solution need for n values?", ["O(n log k) and O(k)","O(n log n) and O(n)","O(k log n) and O(n)","O(n · k) and O(1)"], 0, "Each value costs at most one repair of a heap of size k."],
  ["m", "Why does `(priority, task)` fail sometimes?", ["Tuples are not allowed on a heap","The priority is lost","The heap becomes too large","With equal priority the tasks are compared, and many objects have no `<`"], 3, "A counter in the middle solves it."],
  ["m", "Which additional advantage does the counter in `(prio, n, task)` have?", ["It is faster","Equal priorities come out in the order of arrival","It saves memory","The heap is sorted"], 1, "Without it, the order of equal ones is not defined."],
  ["m", "What is the difference between `heappushpop(h, x)` and `heapreplace(h, x)`?", ["There is none","`heapreplace` does not change the heap","`heappushpop` pushes first and may return x itself, `heapreplace` pops first","`heappushpop` sorts"], 2, "With `heapreplace` the new one may be smaller than the returned one."],
  ["m", "How does `heapq.merge` work with k sorted inputs?", ["Lazily, with only the current head of each input in memory","It loads everything and sorts","It works only with lists","It needs equal lengths"], 0, "So it also merges files that do not fit into memory."],
  ["m", "What does `heapq.merge` do if an input is not sorted?", ["It raises a ValueError","It sorts it first","It skips the wrong values","It gives a result that is not sorted, without any message"], 3, "The precondition is yours to keep."],
  ["m", "Which structure gives the median of a stream?", ["One min-heap","A max-heap for the lower half and a min-heap for the upper half","A deque","A Counter"], 1, "The middle then lies at the two tops."],
  ["m", "How do you make a max-heap of numbers that works in all versions of Python?", ["`heapify(a, reverse=True)`","`sorted(a)`","Push `-x` and negate again when popping","`heapq.MaxHeap()`"], 2, "From 3.14 on there are also `heappush_max` and `heappop_max`."],
  ["m", "How do you remove any element from a priority queue efficiently?", ["Mark it as cancelled and skip it when it comes to the top","`heap.remove(x)`","`del heap[i]`","Sort and delete"], 0, "The others are O(n) or break the rule of the heap."],
  ["m", "You need all elements of a finished list in order, once. What do you take?", ["A heap with n pops","`heapq.nsmallest(n, a)`","A `deque`","`sorted(a)`"], 3, "Same order of growth but much faster in practice."],
  ["m", "How many rooms are needed? What lies on the heap?", ["The start times","The end times of the rooms in use","The lengths of the meetings","The numbers of the rooms only"], 1, "On top is the room that becomes free first."],
  ["m", "What does `Counter.most_common(k)` do for a small k?", ["It sorts the text","It returns k random elements","It counts nothing new, and chooses the k largest with a heap","It changes the counter"], 2, "Inside it uses `heapq.nlargest` with the number as the key."],
  ["m", "For which purpose do you take `queue.PriorityQueue` instead of `heapq`?", ["Several threads share the queue","It is faster","It can remove any element","It sorts completely"], 0, "It is a heap with a lock and with waiting. In one thread `heapq` is quicker."],
  ["m", "You change the priority of an object that lies on the heap. What happens?", ["The heap repairs itself","An exception","Nothing, it is not noticed ever","The rule may be broken, and wrong elements come out at some point"], 3, "The heap does not notice it. Mark the old entry and push a new one."],
  ["o", `import heapq
h = [5, 3, 8, 1]
heapq.heapify(h)
print(h[0], heapq.heappop(h), heapq.heappop(h), len(h))`, ["5 1 3 2","1 1 3 2","1 1 3 4","1 3 5 2"], 1, "`h[0]` only looks. The two pops take out 1 and 3."],
  ["o", `import heapq
h = []
for x in (4, 7, 1):
    heapq.heappush(h, x)
print(h)`, ["[1, 4, 7]","[4, 7, 1]","[1, 7, 4]","[7, 4, 1]"], 2, "1 is put at the end and swaps with its parent 4. 7 stays where it was."],
  ["o", `import heapq
h = [2, 5, 9]
print(heapq.heappushpop(h, 1), heapq.heapreplace(h, 1), h[0])`, ["1 2 1","2 1 1","1 1 2","2 2 1"], 0, "The first gives the new 1 back at once. The second takes 2 out first and then puts 1 in."],
  ["o", `import heapq
try:
    h = [(1, {"a": 1})]
    heapq.heappush(h, (2, {"b": 1}))
    print("ok", end=" ")
    heapq.heappush(h, (1, {"c": 1}))
    print("ok")
except TypeError:
    print("TypeError")`, ["ok ok","TypeError","ok","ok TypeError"], 3, "With 1 and 2 the number decides. With 1 and 1 two dictionaries are compared."],
  ["o", `import heapq
print(heapq.nlargest(2, ["fig", "banana", "kiwi"], key=len), heapq.nsmallest(9, [3, 1]))`, ["['kiwi', 'banana'] [1, 3]","['banana', 'kiwi'] [1, 3]","['banana', 'kiwi'] [3, 1]","[6, 4] [1, 3]"], 1, "Largest first. If k is larger than the list, you get everything, sorted."],
  ["o", `import heapq
print(list(heapq.merge([1, 5], [2, 9], [3])), list(heapq.merge([5, 1], [2])))`, ["[1, 2, 3, 5, 9] [1, 2, 5]","[1, 5, 2, 9, 3] [5, 1, 2]","[1, 2, 3, 5, 9] [2, 5, 1]","[1, 2, 3, 5, 9] ValueError"], 2, "The second input is not sorted, and `merge` does not check it: 2 < 5, then 5, then 1."],
  ["o", `import heapq
h = [-x for x in (3, 9, 5)]
heapq.heapify(h)
heapq.heappush(h, -7)
print(-heapq.heappop(h), -h[0])`, ["9 7","-9 -7","3 5","9 5"], 0, "With negated numbers the largest comes first."],
  ["o", `import heapq
h = []
for x in (4, 1, 8, 6, 2):
    if len(h) < 2: heapq.heappush(h, x)
    elif x > h[0]: heapq.heapreplace(h, x)
print(sorted(h), h[0])`, ["[1, 2] 1","[6, 8] 8","[4, 8] 4","[6, 8] 6"], 3, "The two largest. On top is the second largest, the k-th largest value."],
  ["o", `import heapq
ends = []
for s, e in sorted([(1, 4), (2, 3), (3, 6), (4, 5)]):
    if ends and ends[0] <= s: heapq.heapreplace(ends, e)
    else: heapq.heappush(ends, e)
print(len(ends))`, ["1","2","3","4"], 1, "At 3 the second room is free, at 4 the first one. So two are enough."],
  ["o", `import heapq
low, high = [], []
for x in (3, 1, 2, 10):
    heapq.heappush(high, -heapq.heappushpop(low, -x))
    if len(high) > len(low): heapq.heappush(low, -heapq.heappop(high))
print(-low[0], high[0])`, ["1 10","3 10","2 3","2 10"], 2, "Lower half 1 and 2, upper half 3 and 10. The median is 2.5."],
  ["o", `import heapq
from itertools import count
n, h = count(), []
for p, t in [(2, "z"), (1, "b"), (2, "a")]:
    heapq.heappush(h, (p, next(n), t))
print("".join(heapq.heappop(h)[2] for _ in range(3)))`, ["bza","baz","zba","abz"], 0, "Equal priority: z came before a, and the counter keeps this order."],
  ["o", `import heapq
from collections import Counter
c = Counter("banana")
print(heapq.nsmallest(2, c, key=lambda k: (-c[k], k)))`, ["['b', 'n']","[('a', 3), ('n', 2)]","['n', 'a']","['a', 'n']"], 3, "Iterating over a Counter gives its keys. -3 comes before -2."],
  ["t", "Explain how a heap works and why it lies in a list.", "A min-heap is a binary tree in which each parent is at most as large as its children. So the smallest is on top; more is not promised. The tree is filled level by level without gaps, so every node has a fixed index, and the children of i are at 2i+1 and 2i+2. No pointers are needed, and the height is always log n. A push puts the new one at the end and lets it climb, a pop puts the last one on top and lets it sink. Both go only along one way, so O(log n)."],
  ["t", "Why do you use a min-heap for the k largest elements?", "I keep only the k best so far, and for each new value I need one answer: does it belong to them? For this I compare it with the weakest of the k. This one must be quickly available and quickly removable, so it has to lie on top, and the weakest among the largest is the smallest: a min-heap. If the new value is larger, `heapreplace` exchanges them. That costs O(n log k) and only O(k) memory, so it works with a stream. For the k smallest it is a max-heap, with negated values."],
  ["t", "Why is `heapify` O(n) and not O(n log n)?", "It goes from the last parent backwards to the root and lets every element sink. How far one can sink depends on how high it stands: half of all are leaves and do nothing, a quarter sink at most one step, an eighth at most two, and so on. The sum n/4 · 1 + n/8 · 2 + n/16 · 3 … stays below n. With n single pushes it is the other way round: most elements are added at the very bottom and may have to climb the whole height, so the worst case there is O(n log n)."],
  ["t", "How do you build a priority queue with cancelling and changing priorities?", "Entries are lists of priority, running number and task, and a dictionary leads from the task to its entry. The number prevents the comparison of tasks and gives the order of arrival. Cancelling removes the task from the dictionary and marks the entry as dead; it stays in the heap. A new priority means: mark the old one, push a new one. When popping, dead entries are skipped. All of this is O(log n) amortised. If there are many dead ones, I build the heap anew. The heapq documentation describes this way too."],
  ["t", "How would you sort a file with 100 GB on a computer with 8 GB of memory?", "External sorting. I read a part that fits, for example 2 GB, sort it in memory, and write it as a file of its own. This gives about 50 sorted files. Then I merge them with `heapq.merge`, which keeps only one line per file in memory and always takes the smallest head. The result is written line by line. The merging costs O(n log k) with k files, and disk access is sequential, so quick. I need as much free disk space again as the file has. On Linux the tool `sort` does it the same way."],
  ["t", "Explain the running median with two heaps.", "The lower half of the numbers lies in a max-heap, the upper one in a min-heap. So the largest of the small ones and the smallest of the large ones are on top, and the median is one of them, or the average of both. A new number goes into the lower one first, its largest moves up, and if the upper one has become larger, its smallest moves back. So both conditions hold: all below ≤ all above, and the sizes differ by at most one. Adding costs O(log n), reading O(1). For a window that also removes, I would use a SortedList."],
  ["t", "When do you not take a heap although the task says “the smallest”?", "If it is asked only once, `min` is enough, or `sorted` if everything is needed in order; that is faster in practice. If I also need the largest, a range or the next larger value, the weak order of the heap does not help and I need a sorted structure. If there are only a few fixed priorities, one deque for each is simpler and O(1). If elements are removed from the middle all the time, a SortedList is better. And between threads I take queue.PriorityQueue, because a bare heapq list has no lock around several steps."],
  ["t", "Compare three ways to find the k-th largest value.", "Sort and take index -k: one line, O(n log n), and with normal sizes often the fastest in Python, since it runs in C. Heap of size k: O(n log k) with O(k) memory, best if k is small or the data arrive as a stream; the answer lies on top. Quickselect: divide around a random pivot like quicksort and go on only on the side with the wanted position; O(n) on average, O(n²) in the worst case. In an interview I name all three, and choose by the size of k and by whether everything is in memory."],
  ["t", "How do you count how many rooms a list of meetings needs, and what about equal times?", "I sort by start. On a min-heap lie the end times of the rooms in use. For each meeting I look at the first end: if it is at or before the start, the room is free, and I replace the end by the new one; otherwise I add a room. The size at the end is the answer, O(n log n). If a meeting may begin in the minute another one ends, I compare with ≤, otherwise with <; I ask about this. Another way counts +1 at each start and -1 at each end and looks for the highest sum."],
  ["t", "Which mistakes with `heapq` do you know from practice?", "To print the list and wonder that it is not sorted, or to take `h[1]` as the second smallest. To push tuples with objects, until two priorities are equal and a TypeError comes. To forget the minus sign when popping. To change an entry on the heap, or to delete one in the middle, so that the rule is broken silently. To begin with an unsorted list without `heapify`. To take a max-heap for the k largest and so keep everything in memory. And to call `heapq.merge` with inputs that are not sorted."],
  ["c", "The k most frequent", "Write `top_k(items, k)`: the k most frequent elements as a list, most frequent first. With equal frequency, the one that appeared **first** in the input comes first. Elements are hashable, but not necessarily comparable with each other. `items` may be a generator. k ≤ 0 gives `[]`; k larger than the number of different elements gives all.", `def top_k(items, k):
    return sorted(set(items), key=items.count, reverse=True)[:k]`, `assert top_k("abracadabra", 1) == ["a"]
assert top_k(["b", "a", "b", "c", "a"], 2) == ["b", "a"], "b appeared first"
assert top_k(["x", "y", "z"], 2) == ["x", "y"]
assert top_k((w for w in "to be or not to be".split()), 3) == ["to", "be", "or"]
assert top_k([1, "one", None, 1, None, (2, 3)], 3) == [1, None, "one"], "different types"
assert top_k([1, 2, 2], 0) == [] and top_k([1, 2, 2], -1) == [] and top_k([], 3) == []
assert top_k([1, 2, 2], 10) == [2, 1]
big = [i % 5000 for i in range(60_000)] + [7, 7, 9]
assert top_k(big, 3) == [7, 9, 0]`, `from collections import Counter
from heapq import nsmallest

def top_k(items, k):
    count = Counter(items)
    ranked = ((-n, i, x) for i, (x, n) in enumerate(count.items()))
    return [x for _, _, x in nsmallest(max(k, 0), ranked)]`],
  ["c", "Merge without heapq.merge", "Write a generator `merge(*streams)` that merges any number of sorted iterables lazily into one sorted stream. Use a heap, but not `heapq.merge` and no `sorted`. Equal values come in the order of the streams. It must work with endless streams, with empty ones, and never read more than one element ahead per stream.", `def merge(*streams):
    everything = []
    for s in streams:
        everything.extend(s)
    yield from sorted(everything)`, `from itertools import count, islice
assert list(merge([1, 4], [2, 9], [3])) == [1, 2, 3, 4, 9]
assert list(merge()) == [] and list(merge([], [1], [])) == [1]
assert list(islice(merge(count(0, 2), count(1, 2)), 6)) == [0, 1, 2, 3, 4, 5], "endless streams"
class V:
    def __init__(self, n, name): self.n, self.name = n, name
    def __lt__(self, o): return self.n < o.n
    def __eq__(self, o): return self.n == o.n
got = [v.name for v in merge([V(1, "a1"), V(1, "a2")], [V(1, "b1"), V(2, "b2")])]
assert got == ["a1", "a2", "b1", "b2"], got
read = []
def src(name, vals):
    for v in vals:
        read.append((name, v))
        yield v
m = merge(src("a", [1, 5, 6]), src("b", [2, 3, 7]))
assert read == [], "a generator does nothing before the first next()"
assert next(m) == 1
assert len(read) <= 3, f"read too much: {read}"
assert list(m) == [2, 3, 5, 6, 7]
src_code = merge.__code__.co_names
assert "merge" not in src_code and "sorted" not in src_code, "write it yourself"`, `from heapq import heapify, heappop, heapreplace

def merge(*streams):
    heap = []
    for i, s in enumerate(map(iter, streams)):
        for value in s:
            heap.append((value, i, s))
            break
    heapify(heap)
    while heap:
        value, i, s = heap[0]
        yield value
        for value in s:
            heapreplace(heap, (value, i, s))
            break
        else:
            heappop(heap)`],
  ["c", "Task scheduler with a pause", "Each letter is a task that takes one time unit. Between two equal tasks there must be at least `n` other units (tasks or idle). Write `schedule(tasks, n)` that returns one shortest possible plan as a string, with `.` for idle. Use a heap: always the most frequent task that is allowed; with equal remaining number the alphabetically smaller one.", `def schedule(tasks, n):
    return ("." * n).join(sorted(tasks))`, `def valid(plan, tasks, n):
    if sorted(plan.replace(".", "")) != sorted(tasks) or plan.endswith("."):
        return False
    last = {}
    for i, t in enumerate(plan):
        if t != ".":
            if t in last and i - last[t] <= n:
                return False
            last[t] = i
    return True
def shortest(tasks, n):
    if not tasks:
        return 0
    counts = [tasks.count(t) for t in set(tasks)]
    m = max(counts)
    return max(len(tasks), (m - 1) * (n + 1) + counts.count(m))
assert schedule("AAABBB", 2) == "AB.AB.AB"
assert schedule("AAB", 1) == "ABA"
assert schedule("", 3) == "" and schedule("A", 5) == "A"
assert schedule("AAA", 2) == "A..A..A"
assert schedule("BBAA", 0) == "ABAB"
for tasks, n in [("AAAAAABCDEFG", 2), ("AABBCCDD", 3), ("AAABBBCC", 1), ("AAAABBBBCCDD", 4), ("ABCDE", 9)]:
    p = schedule(tasks, n)
    assert valid(p, tasks, n), (tasks, n, p)
    assert len(p) == shortest(tasks, n), (tasks, n, p)`, `from collections import Counter, deque
from heapq import heapify, heappop, heappush

def schedule(tasks, n):
    ready = [(-c, t) for t, c in Counter(tasks).items()]
    heapify(ready)
    waiting, plan = deque(), []
    while ready or waiting:
        now = len(plan)
        while waiting and waiting[0][0] <= now:
            heappush(ready, waiting.popleft()[1])
        if ready:
            c, t = heappop(ready)
            plan.append(t)
            if c + 1:
                waiting.append((now + n + 1, (c + 1, t)))
        else:
            plan.append(".")
    return "".join(plan)`],
],
/* == end heaps-topk == */
/* == graphs-bfs-dfs == */
'graphs-bfs-dfs': [
  ["m", "What does an adjacency list store?", ["All paths","For each node its neighbours","A table with V × V places","Only the number of edges"], 1, "In Python mostly a dictionary with lists or sets."],
  ["m", "How do you enter an undirected edge a–b in an adjacency list?", ["Only under a","Only under the smaller one","Under a and under b","As a node of its own"], 2, "Otherwise you can only go in one direction."],
  ["m", "Which walk finds the way with the fewest edges?", ["Breadth first","Depth first","Both","Neither"], 0, "It reaches all nodes at distance 1, then at 2, and so on."],
  ["m", "When is a node marked as seen in BFS?", ["After its neighbours have been visited","When it is taken out","When the goal is found","When it is put into the queue"], 3, "Otherwise it can be put in several times by different neighbours."],
  ["m", "What does BFS cost?", ["O(V)","O(V + E)","O(V · E)","O(V²) always"], 1, "Each node once, each edge once per direction."],
  ["m", "How do you count the connected components of an undirected graph?", ["The number of edges plus one","One BFS from any node","Loop over all nodes, and start a walk at each one that has not been seen","Count the nodes with one neighbour"], 2, "The number of starts is the number of components."],
  ["m", "When does an edge close a circle in a directed graph?", ["If it leads to a node that is still on the current way","If it leads to any node seen before","If it leads to a finished node","If two edges end in the same node"], 0, "Two ways to the same finished node are no circle."],
  ["m", "Which trap is there for circles in undirected graphs?", ["They have none","The graph must be sorted","You need weights","The edge back to the parent is not a circle"], 3, "So pass the parent on and ignore it."],
  ["m", "A connected undirected graph with n nodes has n edges. What follows?", ["It is a tree","It contains a circle","It has two parts","Nothing"], 1, "A tree has exactly n − 1 edges. Each further one closes a circle."],
  ["m", "What does `grid[r][c]` do in Python with r = -1?", ["IndexError","It returns None","It reads the last row","It reads the first row"], 2, "So a missing check on the left side goes unnoticed."],
  ["m", "How do you treat several starting points for “distance to the nearest one”?", ["All go into the queue at the beginning with distance 0","One BFS per start, then the minimum","Only the first one counts","With DFS"], 0, "One walk is enough: O(V + E) instead of times the number of starts."],
  ["m", "You may break one wall on your way. What belongs in `seen`?", ["Only the position","Only the walls","The number of steps","Position and whether the wall has already been used"], 3, "The same place with and without the possibility are two states."],
  ["m", "What do you store in order to reconstruct the way after BFS?", ["All paths in the queue","For each node the one from which it was reached first","Only the last node","The order of the queue"], 1, "From the goal back to the start, then turn it round."],
  ["m", "When is a matrix better than an adjacency list?", ["With many nodes and few edges","Always","With few nodes, many edges, and many questions of the kind “is there an edge?”","With trees"], 2, "It needs V² places and V steps for the neighbours of a node."],
  ["m", "What is the disadvantage of recursive DFS in Python?", ["A long way reaches the recursion limit","It visits nodes twice","It needs a deque","It finds no circles"], 0, "At about 1,000 levels. A stack of your own has no such limit."],
  ["m", "Which nodes are easily forgotten when the input is a list of edges?", ["The start node","Nodes with many neighbours","Nodes in circles","Nodes without any edge"], 3, "They do not appear in any pair but count as components."],
  ["m", "How do you find all squares of water that are enclosed by land?", ["One BFS from each water square","Walk from the border; water not reached is enclosed","Count the land","Sort the rows"], 1, "One walk instead of many: turn the question round."],
  ["m", "Which structure turns BFS into DFS with a stack of your own?", ["`heapq` instead of `deque`","A set instead of a list","Taking from the end (`pop`) instead of from the front (`popleft`)","Two queues"], 2, "Last in, first out goes deep. The rest of the code stays the same."],
  ["m", "How do you find neighbours for “words that differ in one letter” efficiently?", ["A dictionary from patterns such as `h*t` to the words","Compare all pairs of words","Sort the words","Count the letters"], 0, "All words with the same pattern are neighbours. All pairs would be O(n²)."],
  ["m", "You need all members of nested groups from a database. What is a bad idea?", ["`WITH RECURSIVE` with `UNION`","Load all edges at once and walk in memory","Limit the depth","One query for each group on the way"], 3, "This is the N+1 problem. The number of queries grows with the graph."],
  ["o", `from collections import deque
g = {"a": "bc", "b": "d", "c": "d", "d": ""}
q, seen = deque("a"), ["a"]
while q:
    for n in g[q.popleft()]:
        if n not in seen: seen.append(n); q.append(n)
print("".join(seen))`, ["abdc","abcd","acdb","abcdd"], 1, "Ring by ring: a, then b and c, then d, only once."],
  ["o", `g = {"a": "bc", "b": "d", "c": "d", "d": ""}
def dfs(n, seen):
    if n in seen: return seen
    seen.append(n)
    for m in g[n]: dfs(m, seen)
    return seen
print("".join(dfs("a", [])))`, ["abcd","acdb","abdc","abdcd"], 2, "After b it goes on to d at once. c comes after the way back."],
  ["o", `from collections import deque
g = {0: [1, 2], 1: [3], 2: [3], 3: [4], 4: []}
dist, q = {0: 0}, deque([0])
while q:
    n = q.popleft()
    for m in g[n]:
        if m not in dist: dist[m] = dist[n] + 1; q.append(m)
print(dist[4], len(dist))`, ["3 5","4 5","3 4","2 5"], 0, "0 → 1 → 3 → 4 has three edges. All five nodes were reached."],
  ["o", `grid = ["ab", "cd", "ef"]
r, c = 0, 1
print([grid[r + dr][c + dc] for dr, dc in ((1, 0), (-1, 0), (0, -1))])`, ["IndexError","['d', 'b', 'a']","['d', '', 'a']","['d', 'f', 'a']"], 3, "Row -1 is the last row. Without a check the map is closed at the top and the bottom."],
  ["o", `g = {"a": ["b"], "b": ["c"], "c": ["a"], "d": ["a"]}
def cyc(n, way=()):
    if n in way: return way[way.index(n):]
    for m in g[n]:
        if (x := cyc(m, way + (n,))): return x
print(cyc("d"))`, ["('d', 'a', 'b', 'c')","('a', 'b', 'c')","None","('a', 'b', 'c', 'a')"], 1, "d leads into the circle but does not belong to it."],
  ["o", `edges = [(1, 2), (3, 4), (2, 5)]
g = {}
for a, b in edges:
    g.setdefault(a, set()).add(b); g.setdefault(b, set()).add(a)
seen, parts = set(), 0
for n in g:
    if n not in seen:
        parts += 1; st = [n]
        while st:
            x = st.pop()
            if x not in seen: seen.add(x); st += g[x]
print(parts, sorted(g[2]))`, ["3 [1, 5]","2 [5]","2 [1, 5]","1 [1, 5]"], 2, "{1, 2, 5} and {3, 4}. 2 knows both neighbours since each edge was entered twice."],
  ["o", `came = {"a": None, "b": "a", "c": "a", "d": "c"}
n, way = "d", []
while n:
    way.append(n)
    n = came[n]
print("-".join(reversed(way)))`, ["a-c-d","d-c-a","a-b-c-d","c-d"], 0, "From the goal back to the start, then turned round."],
  ["o", `g = ["##.", "..#", "#.#"]
left, n = {(r, c) for r in range(3) for c in range(3) if g[r][c] == "#"}, 0
while left:
    n += 1; st = [left.pop()]
    while st:
        r, c = st.pop()
        for p in ((r+1, c), (r-1, c), (r, c+1), (r, c-1)):
            if p in left: left.remove(p); st.append(p)
print(n)`, ["1","2","5","3"], 3, "Diagonal does not count as joined: the pair at the top, the pair on the right, and one at the bottom left."],
  ["o", `from collections import deque
line = [None] * 7
q = deque([0, 5])
for s in q: line[s] = 0
while q:
    i = q.popleft()
    for j in (i - 1, i + 1):
        if 0 <= j < 7 and line[j] is None: line[j] = line[i] + 1; q.append(j)
print(line)`, ["[0, 1, 2, 3, 4, 0, 1]","[0, 1, 2, 2, 1, 0, 1]","[0, 1, 2, 3, 1, 0, 1]","[5, 4, 3, 2, 1, 0, 1]"], 1, "Two starts at once: each place gets the distance to the nearer one."],
  ["o", `from collections import defaultdict
g = defaultdict(list)
g["a"].append("b")
before = len(g)
for n in g["b"]: pass
print(before, len(g), "c" in g)`, ["1 1 False","1 2 True","1 2 False","2 2 False"], 2, "Reading with `[]` creates an entry in a defaultdict, `in` does not. During a loop over `g` this would raise a RuntimeError."],
  ["o", `from collections import defaultdict
p = defaultdict(list)
for w in ("hot", "hat", "hit", "cat"):
    for i in range(3): p[w[:i] + "*" + w[i+1:]].append(w)
print(p["h*t"], p["*at"], len(p["ho*"]))`, ["['hot', 'hat', 'hit'] ['hat', 'cat'] 1","['hot', 'hat', 'hit'] ['cat'] 1","['hot'] ['hat', 'cat'] 0","['hat', 'hit', 'hot'] ['cat', 'hat'] 1"], 0, "Words with the same pattern differ in at most this one letter."],
  ["o", `g = {1: [2, 3], 2: [4], 3: [4], 4: []}
color, order = {}, []
def visit(n):
    color[n] = "grey"
    for m in g[n]:
        if m not in color: visit(m)
        elif color[m] == "grey": order.append("circle")
    color[n] = "black"; order.append(n)
visit(1)
print(order)`, ["[1, 2, 4, 3]","[4, 2, 'circle', 3, 1]","[4, 3, 2, 1]","[4, 2, 3, 1]"], 3, "3 finds 4 already black, so no circle. Order of finishing; turned round it is a topological order."],
  ["t", "How do you decide between BFS and DFS?", "If the fewest steps are asked for, BFS, because it reaches nodes in the order of their distance; the first time is the shortest way. That only holds if all edges cost the same. If it is only about what is reachable, or about groups, both are fine. For circles in directed graphs and for orders of dependencies I take DFS, since it knows which nodes are still on the current way, and when everything behind a node is finished. BFS needs memory for the widest ring, DFS for the longest way; recursive DFS reaches Python’s limit at about 1,000."],
  ["t", "Why must a node be marked when it is put into the queue, and not when it is taken out?", "Between putting in and taking out, other nodes have their turn. If the node is not marked yet, each of its neighbours puts it in again. The result of BFS would still be right if you check when taking out, but the queue can hold up to E entries instead of V. In a graph in which everybody knows everybody, this is V² instead of V. If you do not check at all, you even process nodes several times. A dictionary with distances is mark and result at once, so this cannot be forgotten."],
  ["t", "How do you find a circle in a directed graph? Why is “seen” not enough?", "If a leads to b and c, and both lead to d, d is met a second time although there is no circle. What matters is whether the node is still on the current way. So DFS with three states: not seen, in progress, finished. On entering a node becomes “in progress”, after all its neighbours “finished”. An edge to one in progress closes a circle, and the way from there to here is the circle itself, which I give out for the error message. An edge to a finished one is harmless. O(V + E), and with a stack of my own for deep graphs."],
  ["t", "What does it mean that the state can be the node? Give an example.", "A node must contain everything that decides how it can go on. In a maze in which I may break two walls, the position is not enough: whoever arrives later but with a wall left may still reach the goal. So the node is (row, column, walls left), and BFS runs on these states. The number of nodes grows by the factor of the states, here three, and so do time and memory. The same helps with keys and doors, with a knight and its moves, or with jugs of water: the state is the content of both jugs."],
  ["t", "How do you work with a grid, and which mistakes do you avoid?", "I do not build a graph. A small generator gives the four neighbours and checks `0 <= r < rows and 0 <= c < cols`. The left part of this check matters especially, because Python reads the last row at index -1 without an error. Visited squares go into a set of pairs, or I overwrite the grid if I am allowed to. I ask whether diagonals count. An empty grid must not fail at `grid[0]`. Time and memory are O(rows · columns), and for deep areas I use a stack instead of recursion."],
  ["t", "Explain the costs O(V + E), and give an example in which building the graph is the expensive part.", "Every node is taken out exactly once, that is V. When it is taken out, all its edges are looked at; over all nodes this is E in a directed graph, 2E in an undirected one. In sparse graphs E is about as large as V, in dense ones up to V². With the word ladder the edges are not given: comparing all pairs costs n² times the word length, much more than the walk. With patterns such as `h*t` as keys in a dictionary it is only n times the length squared."],
  ["t", "What is a search from both sides, and when is it worth it?", "If start and goal are both known, I run BFS from both, always one ring further on the smaller side, until a node is seen by both. With b neighbours per node and distance d, one search looks at about b to the power of d nodes, two searches only at twice b to the power of d/2. With b = 10 and d = 6 that is a million against two thousand. The conditions: edges can be followed backwards, and the goal is one definite node. I note the predecessors on both sides and join the two halves of the way."],
  ["t", "A service must find all users who have access through nested groups. How do you build it?", "Groups and users are nodes, membership is a directed edge. I load all edges with one query, or only those of the tenant, and walk in memory with BFS and a set of seen groups; so a circle of groups does no harm. One query per group would be N+1. Alternatively a recursive query in the database, with `UNION` instead of `UNION ALL`, so that rows already found are not followed again. As it is asked often, I store the result in a cache and empty it when memberships change. I also limit the depth and log if it is reached."],
  ["t", "How do you count islands, and how does the solution change if new land appears again and again?", "Counting: a loop over all squares; at each land square that has not been seen, count one up and mark the whole island with BFS or DFS. This is O(rows · columns). If land is added one square at a time and after each the number is wanted, a new walk each time would be too expensive. Then I take union-find: each new square is an island of its own, plus one; for each of its neighbours that is land, I join the two sets, and if they were different, minus one. So each step is nearly constant."],
  ["t", "Which mistakes do you look for in somebody’s graph code?", "Are the marks missing, or set too late? Was an undirected edge entered only once? Is the loop over all nodes missing, so that only one component is found, and are nodes without edges known at all? Is `list.pop(0)` used instead of a deque? Is DFS used for a shortest way? Is a mere “seen” taken for a circle in a directed graph? Does a defaultdict grow while it is iterated? Is recursion used on data from outside? In grids: is the check for negative indices there, and is the start itself marked?"],
  ["c", "Shortest way through a maze", "`maze` is a list of strings of equal length: `S` start, `G` goal, `#` wall, everything else free. Write `route(maze)`: the shortest way as a string of `U`, `D`, `L`, `R`, or `None` if there is no way. With several shortest ways the alphabetically smallest string. The input must not be changed.", `def route(maze):
    r = next(i for i, row in enumerate(maze) if "S" in row)
    c = maze[r].index("S")
    way = ""
    while maze[r][c] != "G":
        c += 1
        way += "R"
    return way`, `assert route(["S.G"]) == "RR"
assert route(["S#G"]) is None
assert route(["S#G", "..."]) == "DRRU"
assert route(["G", ".", "S"]) == "UU"
assert route(["S..", "...", "..G"]) == "DDRR", "the smallest string"
assert route(["..S", "...", "G.."]) == "DDLL"
assert route(["S#.", ".#.", ".#G"]) is None, "do not go round the edge"
assert route(["#.#", "GS#", "#.#"]) == "L"
big = ["S" + "." * 200] + ["." * 201] * 199 + ["." * 200 + "G"]
copy = list(big)
assert route(big) == "D" * 200 + "R" * 200 and big == copy
snake = ["S....", "####.", ".....", ".####", "....G"]
assert route(snake) == "RRRRDDLLLLDDRRRR"`, `from collections import deque

def route(maze):
    rows, cols = len(maze), len(maze[0])
    start = next((r, c) for r in range(rows) for c in range(cols) if maze[r][c] == "S")
    came, queue = {start: None}, deque([start])
    while queue:
        r, c = spot = queue.popleft()
        if maze[r][c] == "G":
            way = []
            while came[spot]:
                spot, letter = came[spot]
                way.append(letter)
            return "".join(reversed(way))
        for letter, dr, dc in (("D", 1, 0), ("L", 0, -1), ("R", 0, 1), ("U", -1, 0)):
            r2, c2 = new = r + dr, c + dc
            if 0 <= r2 < rows and 0 <= c2 < cols and maze[r2][c2] != "#" and new not in came:
                came[new] = (r, c), letter
                queue.append(new)
    return None`],
  ["c", "Merge accounts", "Each account is `(name, [mail, …])`. Two accounts belong to the same person if they share at least one mail address, also through others in between. The same name alone means nothing. Write `merge(accounts)`: a list of `(name, sorted mails)`, one per person, in the order in which the person first appears; the name is the one of the first account. Accounts without mails stay on their own.", `def merge(accounts):
    out = {}
    for name, mails in accounts:
        out.setdefault(name, set()).update(mails)
    return [(n, sorted(m)) for n, m in out.items()]`, `assert merge([]) == []
assert merge([("Ann", ["a@x"]), ("Ann", ["b@x"])]) == [("Ann", ["a@x"]), ("Ann", ["b@x"])], "the name alone means nothing"
assert merge([("Ann", ["a@x", "b@x"]), ("Bob", ["c@x"]), ("Annie", ["b@x", "d@x"])]) == [("Ann", ["a@x", "b@x", "d@x"]), ("Bob", ["c@x"])]
assert merge([("A", ["1"]), ("B", ["2"]), ("C", ["2", "1"])]) == [("A", ["1", "2"])], "through a third one"
assert merge([("A", []), ("A", []), ("B", ["1", "1"])]) == [("A", []), ("A", []), ("B", ["1"])]
chain = [("P", [str(i), str(i + 1)]) for i in range(20_000)]
got = merge(chain[::-1])
assert len(got) == 1 and len(got[0][1]) == 20_001`, `from collections import defaultdict

def merge(accounts):
    owners = defaultdict(list)
    for i, (_, mails) in enumerate(accounts):
        for m in mails:
            owners[m].append(i)
    seen, out = set(), []
    for i, (name, _) in enumerate(accounts):
        if i in seen:
            continue
        seen.add(i)
        stack, found = [i], set()
        while stack:
            for m in accounts[stack.pop()][1]:
                if m not in found:
                    found.add(m)
                    for j in owners[m]:
                        if j not in seen:
                            seen.add(j)
                            stack.append(j)
        out.append((name, sorted(found)))
    return out`],
  ["c", "Water jugs", "Two jugs hold `a` and `b` litres and are empty at first. Allowed: fill one completely, empty one completely, pour one into the other until it is full or the first is empty. Write `steps(a, b, goal)`: the smallest number of steps until one of the jugs holds exactly `goal` litres, or `None` if it is impossible. Think: what is the state?", `def steps(a, b, goal):
    return 1 if goal in (a, b) else None`, `assert steps(3, 5, 0) == 0
assert steps(3, 5, 3) == 1 and steps(3, 5, 5) == 1
assert steps(3, 5, 4) == 6
assert steps(3, 5, 2) == 2
assert steps(2, 6, 5) is None and steps(3, 5, 9) is None
assert steps(1, 1, 1) == 1 and steps(0, 4, 4) == 1 and steps(0, 4, 2) is None
assert steps(5, 3, 1) == steps(3, 5, 1) == 4
assert steps(101, 103, 50) is not None`, `from collections import deque

def steps(a, b, goal):
    dist, queue = {(0, 0): 0}, deque([(0, 0)])
    while queue:
        x, y = state = queue.popleft()
        if goal in state:
            return dist[state]
        to_y, to_x = min(x, b - y), min(y, a - x)
        for new in ((a, y), (x, b), (0, y), (x, 0), (x - to_y, y + to_y), (x + to_x, y - to_x)):
            if new not in dist:
                dist[new] = dist[state] + 1
                queue.append(new)
    return None`],
],
/* == end graphs-bfs-dfs == */
/* == shortest-paths == */
'shortest-paths': [
  ["m", "Why does BFS not find the cheapest way if edges have different weights?", ["It visits too few nodes","It counts edges, and a way with more edges can be cheaper","It works only with trees","It needs a heap to end"], 1, "BFS is right only if all edges cost the same."],
  ["m", "Which condition does Dijkstra’s algorithm need?", ["No edge is negative","The graph is undirected","The graph has no circles","All weights are whole numbers"], 0, "Otherwise a way could become shorter later, and “the nearest is final” would be wrong."],
  ["m", "What does `if d > dist[node]: continue` do in Dijkstra?", ["It ends the search","It prevents circles","It checks for negative edges","It skips an entry that has been replaced by a better one"], 3, "The old pairs stay on the heap and are ignored when they come out."],
  ["m", "When may you stop if only one goal is wanted?", ["When the goal is seen for the first time","After V steps","When the goal is taken out of the heap","When the heap has only one entry"], 2, "Before that a better way may still come."],
  ["m", "What does Dijkstra with `heapq` cost?", ["O(V + E)","O(E log V)","O(V · E)","O(V³)"], 1, "At most one entry per edge, and each costs a logarithm."],
  ["m", "What does it mean to relax an edge a → b?", ["To check whether the way over a is shorter for b, and to note it if so","To delete the edge","To halve its weight","To visit b for the last time"], 0, "All the algorithms of this lesson consist of this step; they differ in the order."],
  ["m", "How many rounds does Bellman-Ford need at most for V nodes?", ["log V","V²","E","V − 1"], 3, "A shortest way visits no node twice, so it has at most V − 1 edges."],
  ["m", "In round V something still improves. What does this mean?", ["The algorithm is too slow","The graph is not connected","There is a circle with a negative sum","The start was wrong"], 2, "You could go round for ever and become cheaper, so there is no shortest way."],
  ["m", "What does Bellman-Ford cost?", ["O(V + E)","O(V · E)","O(E log V)","O(V)"], 1, "V − 1 rounds over all edges. If a round changes nothing, you can stop earlier."],
  ["m", "You add 10 to each edge so that none is negative. Why is this wrong?", ["Ways with more edges get a larger surcharge","The numbers become too large","Dijkstra cannot add","Zero is not allowed as a weight"], 0, "So another way may be the shortest than before."],
  ["m", "“The cheapest flight with at most k stops.” Which solution fits?", ["BFS and then sort","Dijkstra with one distance per town","Floyd-Warshall","k + 1 rounds of Bellman-Ford, each reading from a copy"], 3, "Or Dijkstra with the state (town, number of stops)."],
  ["m", "What happens without the copy in this solution?", ["The result is too expensive","An endless loop","In one round a price can run over several edges, so too many stops are used","Nothing"], 2, "Then the result can be cheaper than what is allowed."],
  ["m", "How does 0-1 BFS work?", ["It visits only nodes 0 and 1","Neighbours with cost 0 go to the front of the deque, with cost 1 to the back","It uses two heaps","It ignores the edges with 0"], 1, "So the deque stays sorted by distance, without a logarithm."],
  ["m", "By what does A* sort its heap?", ["By the estimate alone","By the number of edges","By the distance from the start alone","By the distance so far plus the estimated rest"], 3, "With an estimate of 0 it is Dijkstra."],
  ["m", "When does A* surely give the shortest way?", ["If the estimate is never larger than the true rest","If the estimate is as large as possible","If the graph is a grid","Always"], 0, "Too small costs only time. Too large can hide the best way."],
  ["m", "Which estimate fits a grid with four directions and cost 1 per step?", ["The product of rows and columns","Always 100","The Manhattan distance: rows plus columns to the goal","The number of walls"], 2, "With diagonal steps it would be too large."],
  ["m", "What is important about the three loops in Floyd-Warshall?", ["They run backwards","The node over which you make the detour is the outer loop","The innermost loop is k","The order does not matter"], 1, "Otherwise ways over several nodes are missed."],
  ["m", "For what is Floyd-Warshall suited?", ["One question in a large road network","Only trees","Graphs with a million nodes","Small graphs, if all pairs are needed"], 3, "O(V³), and afterwards each question is a look into the table."],
  ["m", "You look for the path whose largest single step is as small as possible. What do you change in Dijkstra?", ["`max(d, w)` instead of `d + w`","Nothing","`min(d, w)` instead of `d + w`","The weights become negative"], 0, "The value never gets better by going on, so the argument still holds."],
  ["m", "The graph has no circles, but has negative edges. What is the best way?", ["Dijkstra","BFS","Go through the nodes in topological order and relax each edge once","It cannot be solved"], 2, "O(V + E). It also finds the longest ways, for example in project plans."],
  ["o", `import heapq
g = {"a": [("b", 1), ("c", 5)], "b": [("c", 2)], "c": []}
dist, h = {"a": 0}, [(0, "a")]
while h:
    d, n = heapq.heappop(h)
    for m, w in g[n]:
        if d + w < dist.get(m, 99): dist[m] = d + w; heapq.heappush(h, (d + w, m))
print(dist)`, ["{'a': 0, 'b': 1, 'c': 5}","{'a': 0, 'b': 1, 'c': 3}","{'a': 0, 'b': 1, 'c': 2}","{'a': 0, 'c': 3}"], 1, "c first gets 5, then the better 1 + 2."],
  ["o", `import heapq
g = {"a": [("b", 1), ("c", 5)], "b": [("c", 2)], "c": []}
dist, h, out = {"a": 0}, [(0, "a")], []
while h:
    d, n = heapq.heappop(h); out.append((d, n))
    for m, w in g[n]:
        if d + w < dist.get(m, 99): dist[m] = d + w; heapq.heappush(h, (d + w, m))
print(len(out), out[-1])`, ["3 (3, 'c')","3 (5, 'c')","4 (5, 'c')","4 (3, 'c')"], 2, "The old entry (5, 'c') comes out at the end. Without the check it is processed once more."],
  ["o", `from math import inf
dist = {"a": 0, "b": inf, "c": inf}
edges = [("b", "c", -3), ("a", "b", 4)]
for i in range(2):
    for x, y, w in edges:
        dist[y] = min(dist[y], dist[x] + w)
    print(dist["c"], end=" ")`, ["inf 1","1 1","inf inf","-3 1"], 0, "In round 1 b is still unknown when its edge is looked at. In round 2 it is 4 − 3."],
  ["o", `from collections import deque
line = "0110"
dist, q = {0: 0}, deque([0])
while q:
    i = q.popleft()
    for j in (i - 1, i + 1):
        if 0 <= j < 4:
            d = dist[i] + int(line[j])
            if d < dist.get(j, 9): dist[j] = d; (q.append if line[j] == "1" else q.appendleft)(j)
print(dist)`, ["{0: 0, 1: 1, 2: 1, 3: 0}","{0: 0, 1: 0, 2: 1, 3: 2}","{0: 0, 1: 1, 2: 2, 3: 3}","{0: 0, 1: 1, 2: 2, 3: 2}"], 3, "Entering a place with 1 costs 1. The last place is free, so it stays at 2."],
  ["o", `X = 99
d = [[0, 9, 3], [X, 0, X], [X, 4, 0]]
for k in range(3):
    for i in range(3):
        for j in range(3):
            d[i][j] = min(d[i][j], d[i][k] + d[k][j])
print(d[0])`, ["[0, 9, 3]","[0, 7, 3]","[0, 4, 3]","[0, 7, 7]"], 1, "From 0 over 2 to 1: 3 + 4 = 7 instead of 9."],
  ["o", `flights = [(0, 1, 1), (1, 2, 1), (0, 2, 9)]
def go(rounds, copy):
    d = [0, 99, 99]
    for _ in range(rounds):
        old = d[:] if copy else d
        for a, b, w in flights: d[b] = min(d[b], old[a] + w)
    return d[2]
print(go(1, True), go(1, False), go(2, True))`, ["9 9 2","2 2 2","9 2 2","99 2 2"], 2, "One round is one edge: 9. Without the copy the price runs over two edges in one round."],
  ["o", `import heapq
g = {"a": [("b", 9), ("c", 4)], "b": [("d", 1)], "c": [("d", 7)], "d": []}
def best(join):
    dist, h = {"a": 0}, [(0, "a")]
    while h:
        d, n = heapq.heappop(h)
        for m, w in g[n]:
            x = join(d, w)
            if x < dist.get(m, 99): dist[m] = x; heapq.heappush(h, (x, m))
    return dist["d"]
print(best(lambda d, w: d + w), best(max))`, ["10 7","11 7","10 9","11 9"], 0, "The smallest sum is 9 + 1. The way with the smallest largest step is over c: max(4, 7)."],
  ["o", `g = {"a": [("b", 2), ("c", 5)], "c": [("b", -4)], "b": []}
import heapq
h, done = [(0, "a")], {}
while h:
    d, n = heapq.heappop(h)
    if n in done: continue
    done[n] = d
    for m, w in g[n]: heapq.heappush(h, (d + w, m))
print(done)`, ["{'a': 0, 'c': 5, 'b': 1}","{'a': 0, 'b': 1, 'c': 5}","{'a': 0, 'b': 2, 'c': 1}","{'a': 0, 'b': 2, 'c': 5}"], 3, "b was finished with 2 before the cheaper way with 5 − 4 = 1 was seen. Wrong because of the negative edge."],
  ["o", `goal = (0, 3)
h = lambda r, c: abs(r - goal[0]) + abs(c - goal[1])
open_ = [(1, (0, 1)), (1, (1, 0)), (2, (0, 2))]
print(min(open_, key=lambda x: (x[0] + h(*x[1]), -x[0])))`, ["(1, (0, 1))","(2, (0, 2))","(1, (1, 0))","(3, (0, 3))"], 1, "(0,1) and (0,2) both have the sum 3. With equal sums the one that is further along wins here."],
  ["o", `a = (16, 3); b = (16, 2); c = (15, 9)
print(min(a, b, c), min(a, b), a < (16, 3, 0))`, ["(16, 2) (16, 2) False","(15, 9) (16, 3) True","(15, 9) (16, 2) True","(15, 9) (16, 2) False"], 2, "Tuples are compared from left to right: first the cost, then the stops. The shorter one is smaller if it is the beginning of the other."],
  ["o", `print(0.1 + 0.2 == 0.3, 0.1 + 0.2 < 0.3, 10 + 20 == 30)`, ["False False True","True False True","False True True","True True True"], 0, "Sums of floats are inexact, here a little too large. So take cents, or allow a small tolerance."],
  ["o", `order = "abcd"
g = {"a": [("b", 3), ("c", 1)], "b": [("d", 2)], "c": [("d", 9)], "d": []}
far = dict.fromkeys(order, 0)
for n in order:
    for m, w in g[n]: far[m] = max(far[m], far[n] + w)
print(far["d"])`, ["5","9","15","10"], 3, "In topological order each edge is relaxed once. With `max` it gives the longest way: 1 + 9."],
  ["t", "How do you choose the algorithm for a shortest way?", "I look at the weights. If all are equal, BFS in O(V + E). If there are only 0 and 1, a deque where 0 goes to the front. If none is negative, Dijkstra with a heap in O(E log V); with one goal and a good estimate A*. If some are negative, Bellman-Ford in O(V · E), or in a graph without circles one pass in topological order. If the number of edges is limited, Bellman-Ford with exactly so many rounds. If all pairs of a small graph are needed, Floyd-Warshall in O(V³). Then I ask whether only the length or the way itself is wanted."],
  ["t", "Why is Dijkstra right? Explain without mathematics.", "It always takes the open node that is nearest to the start. Suppose there were a shorter way to it. This way has to leave the finished area at some point through another open node. But this one is at least as far away, because otherwise it would have been taken. And from there further edges are added, and as none is negative, the way can only become longer. So there is no shorter one, and the distance is final. If an edge may be negative, the last step fails, and with it the whole argument."],
  ["t", "Explain the lazy deletion in Dijkstra with `heapq`.", "If a node gets a better distance, its entry on the heap should become smaller. `heapq` has no operation for this, and searching would be O(n). So I push a second entry with the new distance and leave the old one. The better one comes out first. When the old one comes out later, its distance is larger than the noted one, and it is skipped. The heap has up to E instead of V entries, but log E is at most twice log V, so the order of growth is the same. Without the check the node would go through all its edges again."],
  ["t", "Describe Bellman-Ford and how it finds a negative circle.", "All distances are infinite, only the start is 0. In each round I go over all edges, and if the way over the first node is shorter for the second one, I note it. After i rounds at least all shortest ways with up to i edges are right. A shortest way without a circle has at most V − 1 edges, so V − 1 rounds are enough. If a further round still improves something, a way gets shorter by going round in a circle, so its sum is negative. If I note the predecessors, I can go back V steps from there and then read off the circle."],
  ["t", "“Cheapest flight with at most k stops”: why is the ordinary Dijkstra wrong, and what do you do?", "Dijkstra keeps only the cheapest price per town. But the cheapest way there may already have used all stops, while a dearer one with fewer would still reach the goal. So the town alone is not a sufficient state. Way one: Bellman-Ford with k + 1 rounds; each round reads from a copy of the last one, so that a price moves over only one edge per round. Way two: Dijkstra on (town, stops used), where a state is skipped if this town was already reached with fewer or equal stops at a lower price."],
  ["t", "What is A*, and what must you watch out for with the estimate?", "A* is Dijkstra whose heap is sorted by the distance so far plus an estimate of the rest. So it goes first in the direction of the goal and looks at fewer nodes. The estimate must never be larger than the true rest; then the first time the goal is taken out is the best way. It should also be consistent, that is, fall along an edge by at most its weight; then no node has to be opened twice. In a grid with four directions I take the Manhattan distance times the cheapest step, on a map the distance as the crow flies divided by the highest speed."],
  ["t", "Explain 0-1 BFS and give two tasks in which it fits.", "The weights are only 0 and 1. I use a deque instead of a heap: if a neighbour is reached at cost 0, it goes to the front, at cost 1 to the back. So the deque always contains first all with distance d and then those with d + 1, it is sorted, and every step is O(1). In total O(V + E). I have to allow improvements, so I compare distances, not only “seen”. Examples: the fewest walls to break in a maze, or the fewest direction signs to turn in a grid so that the goal can be reached."],
  ["t", "How do you get the route itself, and what do you do if there is none?", "At every improvement of a distance I note the predecessor. At the end I go from the goal back to the start and turn the list round. If the goal has no entry, it cannot be reached; I return None or raise an exception, and I write this into the docstring, because a silent infinity is easily overlooked by the caller. If start and goal are the same, the route has one node and the distance 0. So I check with `in` or `is None` and not with the truth value, because 0 is a valid distance."],
  ["t", "How do you find out whether money can be earned by exchanging currencies in a circle?", "Currencies are nodes, rates are edges. A profit exists if the product of the rates along a circle is greater than 1. The logarithm turns products into sums, and with a minus sign “greater than 1” becomes “sum less than 0”. So I look for a negative circle with the weights −log(rate). Bellman-Ford finds it, if in round V something still improves. As the numbers are floats, I demand a small minimum improvement, otherwise rounding looks like a profit. In reality fees and time destroy most of such circles."],
  ["t", "What changes in practice compared with the textbook when you calculate routes?", "The weight has to be defined: time, money, risk, and how they are weighed against each other; that is a decision of the business. Weights change, so the results in a cache need a limited life, and with traffic the time of departure belongs to the state. Large networks do not fit a simple Dijkstra for each request; one prepares the map beforehand, or uses ready software such as pgRouting. I use whole numbers instead of floats where I can. And I plan for the case that an edge disappears while somebody is on the way."],
  ["c", "Network delay", "Write `spread(n, links, start)`: computers 1 to n, `links` is a list of `(from, to, ms)` (directed, ms ≥ 0, several links between the same two are possible). Return the time until all have received the message from `start`, or -1 if one is not reached. Use a heap; 60,000 links must take well under a second or two.", `def spread(n, links, start):
    times = {start: 0}
    for a, b, ms in links:
        if a in times:
            times[b] = times[a] + ms
    return max(times.values())`, `assert spread(4, [(2, 1, 1), (2, 3, 1), (3, 4, 1)], 2) == 2
assert spread(2, [(1, 2, 1)], 2) == -1
assert spread(1, [], 1) == 0
assert spread(3, [(1, 2, 30), (1, 3, 5), (3, 2, 5)], 1) == 10, "the shorter way over 3"
assert spread(2, [(1, 2, 9), (1, 2, 4), (1, 2, 7)], 1) == 4, "parallel links"
assert spread(3, [(1, 2, 0), (2, 3, 0), (3, 1, 0)], 1) == 0
import random
rng = random.Random(3)
n = 3000
links = [(i, i + 1, 50) for i in range(1, n)] + [(rng.randint(1, n), rng.randint(1, n), rng.randint(1, 100)) for _ in range(57_000)]
t = spread(n, links, 1)
dist = {1: 0}
near = {}
for a, b, w in links:
    near.setdefault(a, []).append((b, w))
todo = {1}
while todo:
    new = set()
    for a in todo:
        for b, w in near.get(a, ()):
            if dist[a] + w < dist.get(b, 10**9):
                dist[b] = dist[a] + w
                new.add(b)
    todo = new
assert t == max(dist.values())`, `from collections import defaultdict
from heapq import heappop, heappush

def spread(n, links, start):
    near = defaultdict(list)
    for a, b, ms in links:
        near[a].append((b, ms))
    times, heap = {start: 0}, [(0, start)]
    while heap:
        t, node = heappop(heap)
        if t > times[node]:
            continue
        for other, ms in near[node]:
            if t + ms < times.get(other, float("inf")):
                times[other] = t + ms
                heappush(heap, (t + ms, other))
    return max(times.values()) if len(times) == n else -1`],
  ["c", "Cheapest flight with limited stops", "Write `flight(flights, src, dst, stops)`: `flights` is a list of `(from, to, price)` with town names. Return `(price, route)` with at most `stops` stops in between, the route as a list of towns, or `None`. With equal price the route with fewer stops; then the alphabetically smaller route.", `def flight(flights, src, dst, stops):
    for a, b, price in flights:
        if (a, b) == (src, dst):
            return price, [a, b]
    return None`, `F = [("A", "B", 100), ("B", "C", 100), ("C", "D", 100), ("A", "D", 500), ("B", "D", 350)]
assert flight(F, "A", "D", 0) == (500, ["A", "D"])
assert flight(F, "A", "D", 1) == (450, ["A", "B", "D"])
assert flight(F, "A", "D", 2) == (300, ["A", "B", "C", "D"])
assert flight(F, "A", "D", 9) == (300, ["A", "B", "C", "D"])
assert flight(F, "D", "A", 5) is None
assert flight(F, "A", "A", 0) == (0, ["A"])
G = [("A", "B", 1), ("B", "C", 1), ("A", "C", 2)]
assert flight(G, "A", "C", 3) == (2, ["A", "C"]), "equal price: fewer stops"
H = [("A", "X", 1), ("A", "M", 1), ("X", "Z", 1), ("M", "Z", 1)]
assert flight(H, "A", "Z", 1) == (2, ["A", "M", "Z"])
T = [("S", "A", 5), ("S", "B", 1), ("B", "A", 1), ("A", "G", 1)]
assert flight(T, "S", "G", 1) == (6, ["S", "A", "G"]), "the cheapest way to A uses too many stops"
assert flight(T, "S", "G", 2) == (3, ["S", "B", "A", "G"])`, `def flight(flights, src, dst, stops):
    best = {src: (0, 1, [src])}
    for _ in range(stops + 1):
        old = dict(best)
        for a, b, price in flights:
            if a in old:
                cost, n, route = old[a]
                new = (cost + price, n + 1, route + [b])
                if b not in best or new < best[b]:
                    best[b] = new
    if dst not in best:
        return None
    cost, _, route = best[dst]
    return cost, route`],
  ["c", "Turn as few signs as possible", "In a grid each square has a sign: `R`, `L`, `D` or `U` shows where you can go from there for free. Turning a sign (once per square) costs 1. Write `turns(grid)`: the smallest cost to get from the top left to the bottom right. `grid` is a list of strings. Use 0-1 BFS: O(rows · columns), no heap.", `def turns(grid):
    r = c = cost = 0
    while (r, c) != (len(grid) - 1, len(grid[0]) - 1):
        if c < len(grid[0]) - 1:
            cost += grid[r][c] != "R"
            c += 1
        else:
            cost += grid[r][c] != "D"
            r += 1
    return cost`, `assert turns(["R"]) == 0
assert turns(["RRD", "LLL", "RRR"]) == 1
assert turns(["RRRR", "LLLL", "RRRR", "LLLL"]) == 3
assert turns(["RRD", "DLL", "RRL"]) == 0
assert turns(["RD", "UL"]) == 0 and turns(["DL", "DL"]) == 1
assert turns(["LLLL"]) == 3
assert turns(["U", "U", "D"]) == 2
import random
rng = random.Random(5)
g = ["".join(rng.choice("RLDU") for _ in range(120)) for _ in range(120)]
from heapq import heappop, heappush
def slow(g):
    dist, h = {(0, 0): 0}, [(0, 0, 0)]
    while h:
        d, r, c = heappop(h)
        for k, dr, dc in (("R", 0, 1), ("L", 0, -1), ("D", 1, 0), ("U", -1, 0)):
            p = (r + dr, c + dc)
            if 0 <= p[0] < len(g) and 0 <= p[1] < len(g[0]) and d + (g[r][c] != k) < dist.get(p, 10**9):
                dist[p] = d + (g[r][c] != k)
                heappush(h, (dist[p], *p))
    return dist[len(g) - 1, len(g[0]) - 1]
assert turns(g) == slow(g)`, `from collections import deque

def turns(grid):
    rows, cols = len(grid), len(grid[0])
    dist, queue = {(0, 0): 0}, deque([(0, 0)])
    while queue:
        r, c = queue.popleft()
        d = dist[r, c]
        for sign, dr, dc in (("R", 0, 1), ("L", 0, -1), ("D", 1, 0), ("U", -1, 0)):
            new, cost = (r + dr, c + dc), d + (grid[r][c] != sign)
            if 0 <= new[0] < rows and 0 <= new[1] < cols and cost < dist.get(new, rows * cols):
                dist[new] = cost
                (queue.append if cost > d else queue.appendleft)(new)
    return dist[rows - 1, cols - 1]`],
],
/* == end shortest-paths == */
/* == topological-union-find == */
'topological-union-find': [
  ["m", "What is a topological order?", ["The nodes sorted by the number of their neighbours","An order in which each task comes after everything it needs","The shortest way through all nodes","The order of BFS from the first node"], 1, "There are mostly several correct ones."],
  ["m", "When does a topological order exist?", ["Always","Only for trees","Exactly if the directed graph has no circle","Only if there is one start node"], 2, "In a circle each one waits for another, so nobody can begin."],
  ["m", "Which node does Kahn’s algorithm take next?", ["Any one that no longer waits for anything","The one with most edges","The one seen first","The last one"], 0, "Its in-degree is 0. If there are several, the choice is free."],
  ["m", "How do you recognise a circle with Kahn’s algorithm?", ["The queue overflows","A node gets a negative number","It never ends","The result contains fewer nodes than the graph"], 3, "The nodes of the circle, and all that wait for them, never reach 0."],
  ["m", "“a needs b.” In which direction does the edge go for Kahn’s algorithm, if edges mean “comes before”?", ["From a to b","From b to a","In both","It does not matter"], 1, "b comes first. Turning this round gives the order backwards."],
  ["m", "You want the same order on every run, the alphabetically smallest one. What do you change?", ["Sort the result at the end","Use DFS","A heap instead of a queue for the ready ones","Shuffle the input"], 2, "Sorting the finished result would destroy the dependencies."],
  ["m", "What does `graphlib.TopologicalSorter` expect?", ["A dictionary from each node to its predecessors, that is, what it needs","A dictionary from each node to its successors","A list of weights","A matrix"], 0, "The direction is the opposite of what many expect."],
  ["m", "What does `static_order()` do if there is a circle?", ["It returns an empty list","It leaves the circle out","It runs for ever","It raises `CycleError`, with the circle in `args[1]`"], 3, "`CycleError` is a subclass of ValueError."],
  ["m", "For what are `get_ready()` and `done()`?", ["For debugging","To run independent tasks in parallel, as soon as they are ready","To sort alphabetically","To remove circles"], 1, "You report each finished task, and others become ready."],
  ["m", "What limits the total time, even with unlimited workers?", ["The number of tasks","The average time","The longest way through the graph, the critical path","The number of edges"], 2, "Its tasks have to run one after the other."],
  ["m", "What does `find(x)` give in union-find?", ["The representative of the group of x","All members of the group","The way to x","The size of the group"], 0, "Two elements belong together if they have the same one."],
  ["m", "What is path compression?", ["Edges are deleted","The list is made shorter","Only every second element is stored","While climbing, the elements are hung directly higher up"], 3, "So the next question about them takes fewer steps."],
  ["m", "Why is `parent[a] = b` wrong as a union?", ["It is too slow","It moves only a (and those below it) and not the whole group of a","It creates new elements","It is right"], 1, "Join the representatives: `parent[find(a)] = find(b)`."],
  ["m", "What does an operation cost in union-find with both tricks?", ["O(n)","O(log n) at best","Practically constant","O(n log n)"], 2, "O(α(n)) amortised, and α is at most 4 for all sizes one meets."],
  ["m", "What can union-find not do?", ["Separate a group again","Join two groups","Count the groups","Find out whether two belong together"], 0, "It only joins. Sometimes it helps to go through the events backwards."],
  ["m", "`union(a, b)` returns False. What does this mean for the edge a–b?", ["It is invalid","It has the largest weight","a or b does not exist","It closes a circle, since both were connected before"], 3, "This finds the superfluous cable."],
  ["m", "How many edges does a spanning tree of n nodes have?", ["n","n − 1","n + 1","It depends on the weights"], 1, "One edge fewer than nodes; each further one would close a circle."],
  ["m", "How does Kruskal choose the edges?", ["By their distance from the start","At random","From cheap to dear, leaving out those that close a circle","From dear to cheap"], 2, "Sorting decides the costs: O(E log E)."],
  ["m", "How does Prim differ from Dijkstra in the code?", ["The heap is sorted by the weight of the single edge, not by the distance from the start","It needs no heap","It works with negative edges only","It begins at all nodes"], 0, "Everything else looks nearly the same."],
  ["m", "Why is union-find unsuitable for finding circles in directed graphs?", ["It is too slow","It needs weights","Directed graphs have no circles","It ignores the direction and also reports two ways that meet again"], 3, "a→b, a→c, b→d, c→d has no directed circle. Take colours or Kahn."],
  ["o", `needs = {"c": {"a", "b"}, "b": {"a"}, "a": set()}
out = []
while len(out) < len(needs):
    out += sorted(t for t in needs if t not in out and needs[t] <= set(out))
print("".join(out))`, ["cba","abc","acb","bac"], 1, "`needs[t] <= set(out)`: everything it needs is already there."],
  ["o", `from collections import deque
edges = [("a", "b"), ("b", "c"), ("c", "b"), ("a", "d")]
waits = dict.fromkeys("abcd", 0)
for x, y in edges: waits[y] += 1
q, out = deque(n for n in waits if not waits[n]), []
while q:
    n = q.popleft(); out.append(n)
    for x, y in edges:
        if x == n:
            waits[y] -= 1
            if not waits[y]: q.append(y)
print(out, waits["b"])`, ["['a', 'd'] 1","['a', 'b', 'c', 'd'] 0","['a', 'd'] 2","['a', 'b', 'd'] 0"], 0, "b waits for a and c, c waits for b. Only a and d can be done."],
  ["o", `from graphlib import TopologicalSorter
ts = TopologicalSorter({"d": {"b", "c"}, "b": {"a"}, "c": {"a"}})
ts.prepare()
out = []
while ts.is_active():
    r = sorted(ts.get_ready()); out.append("".join(r)); ts.done(*r)
print(out)`, ["['a', 'b', 'c', 'd']","['d', 'bc', 'a']","['abc', 'd']","['a', 'bc', 'd']"], 3, "Whatever is ready at the same time makes a level."],
  ["o", `from graphlib import CycleError, TopologicalSorter
try:
    tuple(TopologicalSorter({"a": ["b"], "b": ["a"]}).static_order())
except CycleError as e:
    print(isinstance(e, ValueError), len(e.args[1]))`, ["False 2","True 2","True 3","False 3"], 2, "The first element of the circle stands at the end once more."],
  ["o", `p = list(range(5))
def find(x):
    while p[x] != x: x = p[x]
    return x
for a, b in ((0, 1), (2, 3), (1, 2)): p[find(a)] = find(b)
print(p, find(0))`, ["[1, 3, 3, 3, 4] 1","[1, 3, 3, 3, 4] 3","[3, 3, 3, 3, 4] 3","[1, 2, 3, 3, 4] 3"], 1, "The last union hangs 1 (the representative of 0) below 3 (that of 2)."],
  ["o", `p = {x: x for x in "abcd"}
def find(x):
    while p[x] != x:
        p[x] = p[p[x]]; x = p[x]
    return x
p.update(a="b", b="c", c="d")
print(find("a"), p["a"], p["b"])`, ["d c c","d d d","d b c","d c d"], 0, "a jumps to its grandparent c. From there it goes on to d. b was not passed."],
  ["o", `edges = [(1, 2), (2, 3), (1, 3), (4, 5), (5, 4)]
p = {i: i for i in range(1, 6)}
def find(x):
    return x if p[x] == x else find(p[x])
extra = 0
for a, b in edges:
    a, b = find(a), find(b)
    if a == b: extra += 1
    p[a] = b
print(extra, len({find(i) for i in p}))`, ["1 2","2 3","0 1","2 2"], 3, "1–3 and 5–4 join nothing new. {1, 2, 3} and {4, 5} remain."],
  ["o", `edges = [(4, "a", "b"), (1, "b", "c"), (3, "a", "c"), (2, "c", "d")]
g, total = {x: {x} for x in "abcd"}, 0
for w, a, b in sorted(edges):
    if g[a] is not g[b]:
        g[a] |= g[b]; total += w
        for x in g[b]: g[x] = g[a]
print(total)`, ["10","7","6","3"], 2, "1 + 2 + 3. The edge with 4 would close a circle."],
  ["o", `cost = {"a": 3, "b": 5, "c": 4, "d": 2}
needs = {"a": "", "b": "a", "c": "a", "d": "bc"}
end = {}
for t in "abcd": end[t] = cost[t] + max((end[n] for n in needs[t]), default=0)
print(end["d"], sum(cost.values()))`, ["10 14","9 14","14 14","10 10"], 0, "3 + 5 + 2 is the critical path. One after the other it would be 14."],
  ["o", `def order(needs):
    out = []
    def go(t):
        if t not in out:
            for n in needs.get(t, ""): go(n)
            out.append(t)
    for t in needs: go(t)
    return out
print(order({"d": "bc", "b": "a", "c": "a"}))`, ["['d', 'b', 'c', 'a']","['a', 'b', 'c', 'd']","['d', 'b', 'a', 'c']","['a', 'c', 'b', 'd']"], 1, "DFS along “needs” notes the conditions first, so nothing has to be turned round."],
  ["o", `import heapq
g = {"A": {"B": 4, "C": 3}, "B": {"A": 4, "C": 1}, "C": {"A": 3, "B": 1, "D": 5}, "D": {"C": 5}}
seen, h, out = set(), [(0, "A")], []
while h:
    w, n = heapq.heappop(h)
    if n in seen: continue
    seen.add(n); out.append(w)
    for m, x in g[n].items(): heapq.heappush(h, (x, m))
print(out)`, ["[0, 3, 4, 8]","[0, 1, 3, 5]","[0, 3, 1, 5]","[0, 4, 1, 5]"], 2, "Prim: from A the cheapest is 3 to C, then 1 to B, then 5 to D. Sum 9."],
  ["o", `size, p = {x: 1 for x in "abc"}, {x: x for x in "abc"}
def union(a, b):
    if size[a] < size[b]: a, b = b, a
    p[b] = a; size[a] += size[b]
union("a", "b"); union("c", "a")
print(p, size["a"])`, ["{'a': 'c', 'b': 'a', 'c': 'c'} 2","{'a': 'a', 'b': 'b', 'c': 'a'} 3","{'a': 'a', 'b': 'a', 'c': 'c'} 2","{'a': 'a', 'b': 'a', 'c': 'a'} 3"], 3, "The group of a has size 2, c has 1. So c is hung below a, although c was named first."],
  ["t", "Explain Kahn’s algorithm, its cost, and how it reports a circle.", "For each task I count how many conditions are still open. All with 0 go into a queue. I take one, add it to the result, and reduce the counter of all tasks that wait for it; whoever reaches 0 goes into the queue. Every task and every dependency is handled once, so O(V + E). If the result is shorter than the number of tasks at the end, the rest contains a circle, and no order exists. To name it, I go from any remaining task always on to an open condition, until one appears twice."],
  ["t", "What must you know about `graphlib.TopologicalSorter`?", "It takes a dictionary from each node to its predecessors, that is, to what it needs; this is the opposite of an adjacency list with arrows forwards. Nodes that appear only as a condition are included. `static_order()` gives a valid order, but which one is not promised. A circle raises CycleError, a subclass of ValueError, with the circle as a list in args[1]. For parallel work there are `prepare`, `get_ready`, `done` and `is_active`. The nodes have to be hashable."],
  ["t", "How do you run dependent tasks in parallel, and what limits the gain?", "I give everything that is ready to a pool, and as soon as one task finishes, I report it as done, and start those that have become ready. Waiting for whole levels would be simpler, but one slow task would hold up all. The lower limit is the critical path: the longest chain of tasks by duration. To become faster, I have to shorten something on it or remove a dependency; afterwards another path may be critical. If a task fails, everything that depends on it must not start, while independent ones may go on."],
  ["t", "Explain union-find with its two improvements.", "Each element has a parent, the representative of a group is its own parent. `find` climbs to the representative, `union` hangs one representative below the other. Without care long chains appear. Path compression hangs the elements passed on the way higher, so that later questions are shorter. Union by size hangs the smaller tree below the larger one, so that the height stays at most log n. With both together an operation costs O(α(n)) amortised, practically constant. If `union` also says whether it joined something, the number of groups and circles are found along the way."],
  ["t", "When do you take union-find, when BFS?", "If the graph is complete and I want its groups once, BFS or DFS is just as fast and needs no additional structure. If edges arrive one by one and questions about “connected?” come in between, BFS would have to start anew each time, O(V + E) per question, while union-find answers almost in constant time. If I need the way or the distance, only BFS helps, since union-find knows only the groups. If edges disappear, union-find does not fit either, unless I know all events and can go through them backwards."],
  ["t", "Why may Kruskal be greedy?", "Take any division of the nodes into two sides. Every spanning tree must contain at least one edge across the border. Let e be the cheapest of these. If a tree does not contain e, I add it; a circle appears, and it crosses the border a second time through another edge f, which is at least as expensive. I remove f, and the tree is still connected and not dearer. So taking e is never a mistake. Kruskal takes in each step the cheapest edge between two groups, that is, across the border around one of them."],
  ["t", "Compare a minimum spanning tree with a tree of shortest ways.", "The spanning tree makes the sum of all chosen edges as small as possible, so that everything is connected; it has no start. The way between two nodes in it may be much longer than the shortest one. The tree of shortest ways, from Dijkstra, belongs to one start and makes each single distance from there minimal; its total sum can be larger. For laying cables I take the first, for delivery times from a warehouse the second. In the code the difference is only what the heap is sorted by: single weight or sum."],
  ["t", "How do you find the circle in imports or database migrations and report it usefully?", "With three colours: during DFS the nodes of the current way are “in progress”; an edge to one of them closes the circle, and the way from there to here is the message. Or with Kahn: what is left at the end contains the circle, and I follow open conditions until something repeats. `graphlib` gives it in the exception. The message should show the complete chain, such as a needs b needs c needs a, and not merely “circle found”. I let this check run in CI, so that it is noticed at the pull request and not at the start."],
  ["t", "How do you design a stable order for tasks, and why is stability valuable?", "Mostly many orders are valid, and which one comes out depends on the order of the input, or on the iteration of sets, which changes for strings between runs. Then an error may occur only sometimes. So I choose the smallest by name among those ready, with a heap instead of a queue, or I sort the input beforehand and use dictionaries and lists. It costs a logarithm. The advantage: each run is the same, logs can be compared, and differences in generated files show only real changes. In tests I check the property, not the list."],
  ["t", "Which special cases do you test for these three algorithms?", "For the order: no tasks, tasks without any dependency, a task that needs itself, the same dependency twice (a counter that counts twice but is reduced once never reaches 0), a name that appears only as a condition, and a circle with something waiting for it. For union-find: an element with itself, the same union twice, an unknown element, and long chains because of recursion. For Kruskal: a graph that is not connected, a single node, equal weights, and parallel edges. In all of them I check input without any edges."],
  ["c", "Build order with levels", "Write `levels(needs)`: `needs` maps a task to an iterable of the tasks it needs (names that appear only as a condition are tasks too; the same condition may be named twice). Return a list of sorted lists: level 0 needs nothing, each other task stands in the level directly after its latest condition. A circle raises `ValueError`, and its text contains all members of exactly one circle, but no task that only waits for it. Without `graphlib`.", `def levels(needs):
    out, done = [], set()
    while len(done) < len(needs):
        ready = [t for t in needs if t not in done and all(n in done for n in needs[t])]
        out.append(sorted(ready))
        done |= set(ready)
    return out`, `assert levels({}) == []
assert levels({"b": ["a"], "c": ["a"], "d": ["b", "c", "a"]}) == [["a"], ["b", "c"], ["d"]]
assert levels({"x": [], "y": ["x", "x"]}) == [["x"], ["y"]], "the same condition twice"
assert levels({"x": iter(["w"])}) == [["w"], ["x"]], "any iterable"
assert levels({"e": ["d"], "d": ["a"], "f": ["a"], "a": []}) == [["a"], ["d", "f"], ["e"]]
for bad, members, others in [({"one": ["two"], "two": ["one"], "free": [], "late": ["one"]}, ["one", "two"], ["free", "late"]), ({"me": ["me"]}, ["me"], [])]:
    try:
        levels(bad)
    except ValueError as e:
        assert all(m in str(e) for m in members), e
        assert not any(o in str(e) for o in others), e
    else:
        raise AssertionError("circle not found")
long = {i: [i + 1] for i in range(3000)}
got = levels(long)
assert len(got) == 3001 and got[0] == [3000] and got[-1] == [0]
import random
rng = random.Random(1)
big = {i: [rng.randrange(i) for _ in range(5)] for i in range(1, 20_000)}
assert sum(map(len, levels(big))) == 20_000`, `def levels(needs):
    wants = {t: set(ns) for t, ns in needs.items()}
    for ns in list(wants.values()):
        for n in ns:
            wants.setdefault(n, set())
    helps = {t: [] for t in wants}
    for t, ns in wants.items():
        for n in ns:
            helps[n].append(t)
    waits = {t: len(ns) for t, ns in wants.items()}
    out, done = [], set()
    ready = [t for t in wants if not waits[t]]
    while ready:
        out.append(sorted(ready))
        done.update(ready)
        following = []
        for t in ready:
            for h in helps[t]:
                waits[h] -= 1
                if not waits[h]:
                    following.append(h)
        ready = following
    if len(done) < len(wants):
        t, way = next(t for t in wants if t not in done), []
        while t not in way:
            way.append(t)
            t = next(n for n in wants[t] if n not in done)
        raise ValueError("circle: " + " needs ".join(map(str, way[way.index(t):] + [t])))
    return out`],
  ["c", "Friends, step by step", "Write a class `Circles` with union-find: `befriend(a, b)` → `True` if two groups were joined, otherwise `False`; `together(a, b)` → bool (unknown names are alone; a name is always together with itself); `size(a)` = size of the group; `count()` = number of groups among all names that appeared in `befriend`. 200,000 operations must be quick, also with long chains.", `class Circles:
    def __init__(self):
        self.groups = []

    def befriend(self, a, b):
        self.groups.append({a, b})
        return True

    def together(self, a, b):
        return any({a, b} <= g for g in self.groups)`, `c = Circles()
assert c.count() == 0
assert c.befriend("a", "b") is True and c.befriend("c", "d") is True
assert c.befriend("b", "a") is False
assert c.together("a", "b") and not c.together("a", "c")
assert c.count() == 2 and c.size("a") == 2
assert c.befriend("a", "d") is True
assert c.together("b", "c") and c.size("c") == 4 and c.count() == 1
assert c.together("z", "z") and not c.together("z", "a") and c.size("z") == 1
assert c.count() == 1, "a question does not create a group"
assert c.befriend("s", "s") is False and c.count() == 2, "a friend of oneself is alone"
b = Circles()
n = 100_000
for i in range(n):
    b.befriend(i + 1, i)
assert b.together(0, n) and b.size(5) == n + 1 and b.count() == 1
for i in range(0, n, 2):
    assert b.together(i, n - i)`, `class Circles:
    def __init__(self):
        self.parent, self.sizes, self.n = {}, {}, 0

    def _find(self, x):
        p = self.parent
        if x not in p:
            return x
        while p[x] != x:
            p[x] = p[p[x]]
            x = p[x]
        return x

    def befriend(self, a, b):
        for x in (a, b):
            if x not in self.parent:
                self.parent[x], self.sizes[x] = x, 1
                self.n += 1
        a, b = self._find(a), self._find(b)
        if a == b:
            return False
        if self.sizes[a] < self.sizes[b]:
            a, b = b, a
        self.parent[b] = a
        self.sizes[a] += self.sizes[b]
        self.n -= 1
        return True

    def together(self, a, b):
        return self._find(a) == self._find(b)

    def size(self, a):
        return self.sizes.get(self._find(a), 1)

    def count(self):
        return self.n`],
  ["c", "Cheapest network with existing cables", "Write `network(n, edges, existing=())`: villages 0 to n−1, `edges` as `(price, a, b)`, `existing` as pairs `(a, b)` that already lie and cost nothing. Return `(sum, chosen)`: the smallest additional sum that joins all villages, and the chosen new edges in the order of price (with equal price in the order of the input). If it is impossible: `None`.", `def network(n, edges, existing=()):
    chosen = sorted(edges)[:n - 1]
    return sum(p for p, a, b in chosen), chosen`, `E = [(4, 0, 1), (1, 1, 2), (3, 0, 2), (5, 2, 3), (2, 3, 4), (9, 0, 4)]
assert network(5, E) == (11, [(1, 1, 2), (2, 3, 4), (3, 0, 2), (5, 2, 3)])
assert network(5, E, [(2, 3)]) == (6, [(1, 1, 2), (2, 3, 4), (3, 0, 2)])
assert network(5, E, [(0, 1), (1, 2), (2, 3), (3, 4)]) == (0, [])
assert network(1, []) == (0, [])
assert network(3, [(1, 0, 1)]) is None and network(2, []) is None
assert network(3, [(1, 0, 1), (1, 1, 0), (7, 2, 2), (2, 1, 2)]) == (3, [(1, 0, 1), (2, 1, 2)])
assert network(3, [(1, 2, 0), (1, 1, 2), (1, 0, 1)]) == (2, [(1, 2, 0), (1, 1, 2)]), "equal price: order of the input"
assert network(2, [(-5, 0, 1), (-3, 0, 1)]) == (-5, [(-5, 0, 1)])
import random
rng = random.Random(8)
big = [(rng.randint(1, 1000), rng.randrange(5000), rng.randrange(5000)) for _ in range(60_000)]
total, chosen = network(5000, big)
assert len(chosen) == 4999 and total == sum(p for p, _, _ in chosen)`, `def network(n, edges, existing=()):
    parent = list(range(n))

    def union(a, b):
        ends = []
        for x in (a, b):
            while parent[x] != x:
                parent[x] = parent[parent[x]]
                x = parent[x]
            ends.append(x)
        parent[ends[0]] = ends[1]
        return ends[0] != ends[1]

    groups = n - sum(union(a, b) for a, b in existing)
    chosen = [e for e in sorted(edges, key=lambda e: e[0]) if union(e[1], e[2])]
    if len(chosen) != groups - 1:
        return None
    return sum(e[0] for e in chosen), chosen`],
],
/* == end topological-union-find == */
/* == dp-foundations == */
'dp-foundations': [
  ["m", "What is the core of dynamic programming?", ["To choose the best at each step","To solve each smaller task only once and to remember its answer","To use several threads","To divide the input into halves"], 1, "Memo and table are just two ways of doing this."],
  ["m", "Which two properties does such a task have?", ["Sorted input and unique values","Recursion and randomness","The solution consists of solutions of smaller tasks, and these overlap","Few data and much memory"], 2, "Without overlap remembering brings nothing."],
  ["m", "What does a solution with a memo cost?", ["Number of states × work per state","Always O(n log n)","O(2ⁿ)","The number of all calls without the memo"], 0, "Each state is calculated once, and afterwards only looked up."],
  ["m", "What should you say first?", ["How large the table is","Which loop is outside","Which library you use","What the state means, in one sentence"], 3, "If f(i) is unclear, the formula cannot become right."],
  ["m", "How do you find the formula?", ["By trying out formulas on examples","By looking at the last decision and going through its possibilities","By sorting the input","By drawing the table"], 1, "What is left after the last decision is a smaller task of the same kind."],
  ["m", "You count ways. What is `ways[0]`?", ["0","infinity","1","-1"], 2, "There is exactly one way to do nothing. With 0 everything would stay 0."],
  ["m", "What is the disadvantage of the memo compared with the table?", ["The recursion reaches Python’s limit with large inputs","It calculates more states","It gives other results","It needs sorted data"], 0, "At about 1,000 levels. The table has no recursion."],
  ["m", "What is the advantage of the memo?", ["It needs no memory","It is always faster","It works with lists as arguments","It follows directly from the formula and calculates only the states needed"], 3, "That is why it is a good first version."],
  ["m", "Why must arguments of a function with `@cache` be hashable?", ["So that they can be sorted","They are the key of a dictionary","So that they can be copied","Because of the recursion"], 1, "So hand over an index or a tuple instead of a list."],
  ["m", "When may a table be reduced to a few variables?", ["Always","Only with counting","If the formula reaches back only a fixed number of steps","If n is small"], 2, "And if you do not need the way back to the solution."],
  ["m", "House robber: which formula is right for the first i houses, x = money in the last one?", ["`max(f(i-1), f(i-2) + x)`","`f(i-1) + x`","`max(f(i-1), x)`","`f(i-2) + f(i-1)`"], 0, "Leave it, or take it and go back two."],
  ["m", "How do you treat houses in a circle?", ["Double the list","Sort them","Only take even ones","Calculate once without the first and once without the last, take the larger one"], 3, "The first and the last are neighbours, so at most one of them can be in the solution."],
  ["m", "For which coins does “always the largest one” not give the fewest coins?", ["1, 2, 5, 10","1, 3, 4","1, 5, 25","1, 10, 100"], 1, "6 = 4 + 1 + 1, but also 3 + 3."],
  ["m", "How do you mark amounts that cannot be paid when you look for the fewest coins?", ["With 0","With -1 in the table","With infinity, and only at the end you translate it","They are left out"], 2, "`min` then ignores them by itself. -1 would win as the smallest number."],
  ["m", "You want the number of combinations for an amount. Which loop is outside?", ["The one over the coins","The one over the amounts","It does not matter","Neither, it needs recursion"], 0, "Then the coins are used in a fixed order, and each selection counts once."],
  ["m", "How do you get the coins themselves and not only their number?", ["It is impossible with a table","By sorting the coins","By a second run with greedy","Note the best last coin at each amount and go back from the goal"], 3, "The same technique as the predecessor in a shortest way."],
  ["m", "What does f(i) mean in the O(n²) solution for the longest increasing subsequence?", ["The longest one within the first i","The longest one that ends exactly at element i","The number of all increasing ones","The largest element up to i"], 1, "Otherwise you would not know what may follow."],
  ["m", "Your formula does not work out, since you do not know whether a step is allowed. What helps?", ["A larger table","A different language","Add the missing information to the state","Sorting"], 2, "For example the last element, or whether something has been used already."],
  ["m", "What does “pseudo-polynomial” mean for the coin problem?", ["The time grows with the value of the amount and not with its number of digits","The time is always small","It is only approximately right","It needs random numbers"], 0, "With an amount of 10¹² no table is possible, although the input is short."],
  ["m", "What does Kadane’s algorithm calculate?", ["The longest word","The number of subsets","The median","The largest sum of a connected part of a list"], 3, "`cur = max(x, cur + x)`: begin anew, or go on."],
  ["o", `from functools import cache
n = 0
@cache
def f(i):
    global n
    n += 1
    return 1 if i < 2 else f(i - 1) + f(i - 2)
print(f(10), n)`, ["89 177","89 11","55 11","89 10"], 1, "The states 0 to 10, each once. Without the cache there would be 177 calls."],
  ["o", `a, b = 0, 0
for x in (5, 1, 1, 5):
    a, b = b, max(b, a + x)
print(b)`, ["6","12","10","7"], 2, "The first and the last. Two houses in a row are left out."],
  ["o", `f = [0] + [99] * 6
for a in range(1, 7):
    for c in (1, 3, 4):
        if c <= a: f[a] = min(f[a], f[a - c] + 1)
print(f)`, ["[0, 1, 2, 1, 1, 2, 2]","[0, 1, 2, 1, 1, 2, 3]","[0, 1, 2, 3, 1, 2, 3]","[0, 1, 1, 1, 1, 2, 2]"], 0, "5 = 4 + 1, and 6 = 3 + 3 with two coins."],
  ["o", `def ways(outer_coins):
    w = [1, 0, 0, 0, 0]
    pairs = [(c, a) for c in (1, 3) for a in range(c, 5)] if outer_coins else [(c, a) for a in range(1, 5) for c in (1, 3) if c <= a]
    for c, a in pairs: w[a] += w[a - c]
    return w[4]
print(ways(True), ways(False))`, ["3 2","2 2","3 3","2 3"], 3, "Coins outside: 1111 and 13. Amounts outside: also 31."],
  ["o", `from functools import cache
@cache
def total(xs):
    return sum(xs)
try:
    print(total((1, 2)), end=" ")
    print(total([1, 2]))
except TypeError as e:
    print("unhashable" in str(e))`, ["3 3","3 True","3 False","True"], 1, "The tuple can be a key, the list cannot."],
  ["o", `best = cur = -99
for x in (4, -5, 3, 2, -1, 3):
    cur = max(x, cur + x)
    best = max(best, cur)
print(best, cur)`, ["6 6","8 7","7 7","9 3"], 2, "At 3 it begins anew: 3 + 2 − 1 + 3 = 7."],
  ["o", `a = [3, 1, 2, 5, 4]
f = [1] * 5
for i in range(5):
    for j in range(i):
        if a[j] < a[i]: f[i] = max(f[i], f[j] + 1)
print(f)`, ["[1, 1, 2, 3, 3]","[1, 1, 2, 3, 4]","[1, 2, 2, 3, 3]","[1, 1, 2, 3, 2]"], 0, "1, 2, 5 and 1, 2, 4. Both have length 3."],
  ["o", `from bisect import bisect_left
ends = []
for x in (3, 1, 2, 5, 4):
    i = bisect_left(ends, x)
    ends[i:i + 1] = [x]
print(ends)`, ["[3, 5]","[1, 2, 5]","[1, 2, 5, 4]","[1, 2, 4]"], 3, "For each length the smallest last element. The length of the list is the answer: 3."],
  ["o", `try:
    print(min([], default=7), end=" ")
    print(1 + min(x for x in [] if x))
except ValueError:
    print("ValueError")`, ["7 1","7 ValueError","ValueError","None ValueError"], 1, "Without `default` the minimum of nothing is an error. For coins you take `default=inf`."],
  ["o", `last = {6: 3, 5: 1, 4: 4, 3: 3, 2: 1, 1: 1}
def back(a):
    out = []
    while a:
        out.append(last[a]); a -= last[a]
    return out
print(back(6), back(5))`, ["[3, 3] [1, 1, 1, 1, 1]","[3] [1]","[3, 3] [1, 4]","[3, 1] [1, 4]"], 2, "From 5 with coin 1 to 4, and there 4 in one go."],
  ["o", `def f(n, memo={}):
    if n not in memo:
        memo[n] = n if n < 2 else f(n - 1) + f(n - 2)
    return memo[n]
print(f(6), len(f.__defaults__[0]))`, ["8 7","8 1","8 0","13 7"], 0, "The default dictionary lives as long as the function: the states 0 to 6. It works, but an inner function with `@cache` is cleaner."],
  ["o", `s = "2263"
a, b = 1, 1
for i in range(1, len(s)):
    a, b = b, (b if s[i] != "0" else 0) + (a if 10 <= int(s[i-1:i+1]) <= 26 else 0)
print(b)`, ["4","2","5","3"], 3, "Letters as numbers 1 to 26: 2·2·6·3, 22·6·3, 2·26·3. 63 is too large."],
  ["t", "Explain dynamic programming to a colleague who has never heard of it.", "Some tasks can be reduced to smaller ones of the same kind, and in doing so the same small questions appear again and again. Instead of answering them anew each time, you write each answer down once. An example: ways up a staircase with steps of one or two. The number for step 40 is that for 39 plus that for 38. Calculated directly this takes hundreds of millions of calls, with notes 41. The notes can be a dictionary that fills by itself, or a table filled from small to large."],
  ["t", "Which steps lead you to a solution? Name them with the coin problem.", "First the state in a sentence: f(a) is the smallest number of coins for exactly the amount a. Then the last decision: it was some coin c, after which a − c is left, so f(a) = 1 + the minimum of f(a − c). Then the beginning: f(0) = 0, impossible amounts are infinite. I check that by hand for small amounts. Then I write it as a recursion with a memo, and if the depth or the speed disturbs, as a table from 1 to the amount. The cost is amount times number of coins. For the coins themselves I note the best last one."],
  ["t", "Memo or table: when do you use which?", "I begin with the memo, because it comes directly from the formula and I need not think about an order. It also calculates only states that are really reached, which saves a lot if there are many impossible ones. Its limits are the recursion depth in Python and the overhead of the calls. The table has neither, is mostly faster, and lets me reduce the memory if the formula reaches back only a little. For it I need an order in which everything is already there. With large n or in production I take the table."],
  ["t", "Why is greedy wrong for coins, and when is it right?", "Greedy takes the largest coin that fits each time. With 1, 3, 4 and the amount 6 this gives 4 + 1 + 1, three coins, while 3 + 3 needs two. The first choice blocks the better solution. With 3 and 4 it even finds nothing for 6. For some systems, such as the euro coins, it is right, but this has to be shown for each system. In general greedy needs a proof that the best local choice belongs to some best overall solution, often by exchange. Without it I take the table."],
  ["t", "Explain why the order of the loops decides between combinations and sequences.", "If the amounts are outside, I ask for each amount: which coin was the last? Each answer is added, so 1 then 3 and 3 then 1 are both counted: sequences. If the coins are outside, I first allow only the first coin, for all amounts, then additionally the second one, and so on. Within a payment the coins then always appear in this order, so each selection is counted exactly once: combinations. For stairs I want sequences, for money combinations. A tiny example such as 4 with 1 and 3 shows the difference: 3 against 2."],
  ["t", "How do you find out what belongs in the state? Give an example.", "In the state belongs everything that decides what is possible afterwards or what it costs, and nothing more. I try to write the formula, and if I need a fact that I do not have, it is missing. With the longest increasing subsequence “the best within the first i” is not enough, because I do not know the last element; so f(i) means the one that ends at i. With shares and a waiting day it needs “do I hold one?”. If too much is in it, there are too many states, and it gets slow. If too little is in it, the memo mixes different situations."],
  ["t", "How do you test a solution with dynamic programming?", "I write the slow version that is obviously right, for example the recursion without memory or trying out all subsets, and compare both on hundreds of small random inputs. That finds wrong beginnings, errors by one and missing parts of the state. In addition the special cases: empty input, amount 0, a single element, impossible, all equal, negative numbers if they are allowed. Then one large input for the time and the recursion depth. If the solution itself is returned, I check that it is valid and has the promised value."],
  ["t", "What do you know about `functools.cache` and its traps?", "It is a decorator that keeps the results in a dictionary, with the arguments as the key; `cache` is without a limit, `lru_cache(maxsize=…)` with one. The arguments must be hashable. The function should depend only on its arguments: if it uses an outer list that changes, old results are wrong. Globally it keeps everything as long as the program runs; on methods it also keeps `self` alive. So I define it inside the solving function. `cache_info()` shows hits, `cache_clear()` empties it. It does not prevent deep recursion."],
  ["t", "How do you save memory with a table, and what do you lose?", "I look how far back the formula reaches. If it needs only the last two values, two variables are enough; if it needs the row above, one row, sometimes a single one that is overwritten in the right direction. So O(n · m) becomes O(m). What I lose is the way back: without the table or noted decisions I cannot say which choices led to the result. If both are needed, I store only the decisions, which are often tiny, or I calculate the solution with a divide-and-conquer trick. First I make it right, then small."],
  ["t", "How does dynamic programming relate to graphs?", "Each state is a node, each decision an edge to a smaller state. As the states always get smaller, there are no circles. The table goes through the nodes in a topological order, the memo is a depth-first search that remembers. The fewest coins are the shortest way from the amount to 0, and one could also find it with BFS. Counting ways means counting paths. This view helps if the order of filling is unclear, and it warns: if the states can go round in a circle, a table does not work, and Dijkstra or BFS is needed."],
  ["c", "Cut the rod", "A rod of length `n` can be cut into whole pieces; `prices[k]` is the price of a piece of length k+1 (longer pieces cannot be sold; missing means not possible). Write `cut(n, prices)` → `(revenue, pieces)`: the largest revenue and the pieces, descending. With equal revenue the solution with fewer pieces, then the one whose list is larger. All of the rod must be used; if this is impossible, `None`. n up to 3,000.", `def cut(n, prices):
    pieces = []
    while n:
        k = max(range(1, min(n, len(prices)) + 1), key=lambda k: prices[k - 1] / k)
        pieces.append(k)
        n -= k
    return sum(prices[k - 1] for k in pieces), pieces`, `assert cut(4, [1, 5, 8, 9]) == (10, [2, 2])
assert cut(0, [1, 2]) == (0, [])
assert cut(3, [1, 5, 8, 9]) == (8, [3])
assert cut(4, [2, 4, 6, 8]) == (8, [4]), "equal revenue: fewer pieces"
assert cut(5, [0, 3, 3]) == (6, [3, 2])
assert cut(4, [1, 5, 8]) == (10, [2, 2]), "the best price per length is not always right"
assert cut(5, [1, 1]) == (5, [1, 1, 1, 1, 1])
assert cut(3, []) is None
assert cut(6, [0, 0, 5, 5]) == (10, [3, 3])
r, p = cut(3000, [1, 5, 8, 9, 10, 17, 17, 20, 24, 30])
assert sum(p) == 3000 and r == 9000 and p == sorted(p, reverse=True)`, `def cut(n, prices):
    best, last = [(0, 0)] + [None] * n, [0] * (n + 1)
    for length in range(1, n + 1):
        for k in range(min(length, len(prices)), 0, -1):
            before = best[length - k]
            if before is None:
                continue
            new = (before[0] + prices[k - 1], before[1] - 1)
            if best[length] is None or new > best[length]:
                best[length], last[length] = new, k
    if best[n] is None:
        return None
    pieces, rest = [], n
    while rest:
        pieces.append(last[rest])
        rest -= last[rest]
    return best[n][0], sorted(pieces, reverse=True)`],
  ["c", "Words without spaces", "Write `split(text, words)`: all ways to divide `text` completely into words from the collection `words`, as sorted strings with single spaces. And `can_split(text, words)` → bool, which must also be quick for texts of 5,000 characters with very many ways. The empty text can be divided (one way: `\"\"`).", `def can_split(text, words):
    return len(split(text, words)) > 0

def split(text, words):
    if not text:
        return [""]
    out = []
    for w in words:
        if text.startswith(w):
            out += [(w + " " + rest).strip() for rest in split(text[len(w):], words)]
    return sorted(out)`, `assert split("catsanddog", ["cat", "cats", "and", "sand", "dog"]) == ["cat sand dog", "cats and dog"]
assert split("", ["a"]) == [""] and can_split("", []) is True
assert split("abc", ["a", "b"]) == [] and can_split("abc", ["a", "b"]) is False
assert split("aaa", ["a", "aa"]) == ["a a a", "a aa", "aa a"]
assert split("aa", ["a", "a", ""]) == ["a a"], "the same word twice, and an empty one"
assert can_split("a" * 5000, ["a", "aa", "aaa"]) is True
assert can_split("a" * 5000 + "b", ["a", "aa", "aaa"]) is False
assert can_split("applepenapple", {"apple", "pen"}) is True
assert can_split("catsandog", ["cats", "dog", "sand", "and", "cat"]) is False
assert split("a" * 60 + "b", ["a", "aa"]) == [], "do not try all ways if there is none"`, `def _reach(text, words):
    ok = [True] + [False] * len(text)
    for i in range(1, len(text) + 1):
        ok[i] = any(len(w) <= i and ok[i - len(w)] and text.startswith(w, i - len(w)) for w in words)
    return ok

def can_split(text, words):
    return _reach(text, {w for w in words if w})[-1]

def split(text, words):
    words = {w for w in words if w}
    ok = _reach(text, words)
    if not ok[-1]:
        return []
    ways = {0: [[]]}
    def go(i):
        if i not in ways:
            ways[i] = [way + [w] for w in words
                       if len(w) <= i and ok[i - len(w)] and text.startswith(w, i - len(w))
                       for way in go(i - len(w))]
        return ways[i]
    return sorted(" ".join(way) for way in go(len(text)))`],
  ["c", "Shares with a waiting day", "`prices[i]` is the price of a share on day i. You may hold at most one share, buy and sell as often as you like, but after selling you must wait one day before buying again. Write `profit(prices)`: the largest possible profit (0 if nothing is worth it). O(n) time, O(1) memory; the input may be an iterator.", `def profit(prices):
    prices = list(prices)
    return sum(max(b - a, 0) for a, b in zip(prices, prices[1:]))`, `assert profit([]) == 0 and profit([5]) == 0
assert profit([1, 2, 3, 0, 2]) == 3
assert profit([5, 4, 3]) == 0
assert profit([1, 5]) == 4
assert profit([1, 4, 2, 9]) == 8, "waiting: 1 → 9 is better than 3 + …"
assert profit([6, 1, 3, 2, 4, 7]) == 6
assert profit(iter([1, 2, 4])) == 3, "an iterator"
import random
def slow(p):
    from functools import cache
    @cache
    def go(i, hold):
        if i >= len(p):
            return 0
        if hold:
            return max(go(i + 1, True), p[i] + go(i + 2, False))
        return max(go(i + 1, False), go(i + 1, True) - p[i])
    return go(0, False)
rng = random.Random(6)
for _ in range(200):
    p = [rng.randrange(12) for _ in range(rng.randrange(12))]
    assert profit(p) == slow(tuple(p)), p
assert profit(i % 10 for i in range(100_000)) == 80_001`, `def profit(prices):
    hold, sold, free = float("-inf"), float("-inf"), 0
    for p in prices:
        hold, sold, free = max(hold, free - p), hold + p, max(free, sold)
    return max(sold, free, 0)`],
],
/* == end dp-foundations == */
/* == dp-advanced == */
'dp-advanced': [
  ["m", "When does the state need two values?", ["If the input is large","If you must know two things to go on, for example the object and the space left","If the result is a pair","If you use a table"], 1, "Everything that decides about what follows belongs in the state."],
  ["m", "In a grid you may go only right and down. From where can you reach a cell?", ["From all four sides","Only from the diagonal","From above or from the left","From below"], 2, "So its value consists of these two and the cell itself."],
  ["m", "What happens if in the grid all four directions are allowed?", ["The states can go round in a circle, and you need Dijkstra","The table becomes twice as large","Nothing, it works the same way","You fill it from the back"], 0, "A table needs an order in which the required cells are ready."],
  ["m", "Knapsack: which two possibilities does the formula compare?", ["The heaviest and the lightest object","The first and the last object","Row and column","Leave object i, or take it and go on with less space"], 3, "`max(best[i-1][w], best[i-1][w-g] + v)`."],
  ["m", "Why does “best value per kilo first” fail with whole objects?", ["It cannot be sorted","Space may stay empty that another selection would use better","The values are too large","It takes objects twice"], 1, "If objects may be cut, it is right."],
  ["m", "One row for the knapsack, each object once: in which direction does the inner loop run?", ["From small to large space","The direction does not matter","From large to small space","From the middle outwards"], 2, "Then the places on the left still contain the values without the current object."],
  ["m", "What do you solve if the same loop runs forwards?", ["The version in which each object can be taken any number of times","The same task, only slower","The task without weights","Nothing sensible"], 0, "For coins this is exactly what you want."],
  ["m", "“Can the list be divided into two parts with the same sum?” What is this?", ["A sorting task","A task for two pointers","A shortest way","A knapsack: is there a selection with half of the total sum?"], 3, "If the total is odd, the answer is no at once."],
  ["m", "What does `bits |= bits << x` do if bit s means “sum s can be reached”?", ["It deletes x","It adds all sums that can be reached with x in addition","It multiplies all sums by x","It counts the ways"], 1, "Moving by x places means adding x to each sum."],
  ["m", "Longest common subsequence: the last characters are equal. What applies?", ["max(above, left)","above + left","diagonal + 1","0"], 2, "The two belong together, and before them are two texts shorter by one."],
  ["m", "Why does the table for two texts have one row and one column more?", ["For the empty beginning of each text","For the result","Because of the way back","For the length of the texts"], 0, "So index i means “the first i characters”, and character i is `a[i-1]`."],
  ["m", "Which values stand at the edge of the table for the edit distance?", ["Only zeros","Only ones","Infinity","0, 1, 2, 3, …"], 3, "To turn i characters into nothing you delete i. With LCS the edges are 0."],
  ["m", "In the edit distance from a (rows) to b (columns): what does the step from the left mean?", ["Delete a character of a","Insert a character of b","Replace a character","Equal characters"], 1, "One more character of b, the same number of a."],
  ["m", "How do you get the changes themselves from the finished table?", ["You sort the rows","You read the diagonal","From the bottom right you ask in each cell where its value comes from","It is impossible"], 2, "For this the whole table is needed, not only one row."],
  ["m", "What does a state look like for tasks with sections?", ["From i to j","The first i","A set","The space left"], 0, "And you try each cut k in between."],
  ["m", "In which order do you fill a table for sections?", ["Row by row from above","Column by column","In any order","By the length of the section, short ones first"], 3, "With a memo you need not think about it."],
  ["m", "Balloons: why do you ask which one bursts last?", ["Because it brings the most","Its neighbours are then the fixed borders, and the two sides are independent","Because it is the smallest","To save memory"], 1, "After the first one the neighbours move together, and the parts influence each other."],
  ["m", "What does the hint “n ≤ 20” in a task suggest?", ["Sorting","A table n · n","A state with a set, written as bits","Greedy"], 2, "2²⁰ is about a million, which is possible."],
  ["m", "How do you ask whether element k is in the set `mask`?", ["`mask >> k & 1`","`mask | 1 << k`","`mask * k`","`k in mask`"], 0, "With `mask | 1 << k` you add it."],
  ["m", "What does the solution for sections with n points cost in general?", ["O(n)","O(n log n)","O(2ⁿ)","O(n³)"], 3, "About n² sections with up to n cuts each."],
  ["o", `best = [0] * 7
for g, v in [(2, 3), (3, 4)]:
    for w in range(6, g - 1, -1):
        best[w] = max(best[w], best[w - g] + v)
print(best)`, ["[0, 0, 3, 4, 6, 7, 9]","[0, 0, 3, 4, 4, 7, 7]","[0, 0, 3, 4, 7, 7, 7]","[0, 3, 3, 4, 4, 7, 7]"], 1, "Each object once: from 5 kilos on both fit. Never more than 7."],
  ["o", `best = [0] * 7
for g, v in [(2, 3), (3, 4)]:
    for w in range(g, 7):
        best[w] = max(best[w], best[w - g] + v)
print(best[6])`, ["7","8","9","6"], 2, "Forwards: 2 + 2 + 2 kilos give 3 · 3 = 9, more than 2 · 4."],
  ["o", `bits = 1
for x in (2, 3):
    bits |= bits << x
print(bin(bits), [s for s in range(6) if bits >> s & 1])`, ["0b101101 [0, 2, 3, 5]","0b1101 [0, 2, 3]","0b101101 [2, 3, 5]","0b100000 [5]"], 0, "0, 2, 3 and 2 + 3 can be reached. Bit 0 stands on the far right."],
  ["o", `def lcs(a, b):
    if not a or not b: return ""
    if a[-1] == b[-1]: return lcs(a[:-1], b[:-1]) + a[-1]
    return max(lcs(a[:-1], b), lcs(a, b[:-1]), key=len)
print(lcs("stone", "longest"))`, ["ston","ont","onge","one"], 3, "Both contain o, n, e in this order. “longest” also has st, but only behind the e."],
  ["o", `from functools import cache
@cache
def d(a, b):
    if not a or not b: return len(a) + len(b)
    if a[-1] == b[-1]: return d(a[:-1], b[:-1])
    return 1 + min(d(a[:-1], b[:-1]), d(a[:-1], b), d(a, b[:-1]))
print(d("form", "from"), d("cat", "cats"), d("", "ab"))`, ["1 1 2","2 1 2","2 1 0","4 1 2"], 1, "Swapping two letters is two changes here. Turning nothing into “ab” costs two insertions."],
  ["o", `row = [1, 4, 5]
for line in ([1, 5, 1], [4, 2, 1]):
    for c, x in enumerate(line):
        row[c] = x + (min(row[c], row[c - 1]) if c else row[c])
print(row)`, ["[6, 7, 6]","[2, 7, 6]","[6, 8, 7]","[6, 8, 9]"], 2, "After the first line [2, 7, 6]. Then 4 + 2, 2 + min(7, 6), 1 + min(6, 8)."],
  ["o", `from functools import cache
p = [0, 1, 3, 4, 5, 7]
@cache
def go(i, j):
    return 0 if j - i < 2 else p[j] - p[i] + min(go(i, k) + go(k, j) for k in range(i + 1, j))
print(go(0, 2), go(0, 5))`, ["3 16","3 20","0 16","4 14"], 0, "A piece of 3 with one cut costs 3. For the whole rod the best first cut is at 3: 7 + 3 + 6."],
  ["o", `ways = [[1] * 4 for _ in range(3)]
for r in range(1, 3):
    for c in range(1, 4):
        ways[r][c] = 0 if (r, c) == (1, 1) else ways[r - 1][c] + ways[r][c - 1]
print(ways[2][3])`, ["10","6","3","4"], 3, "Without the blocked square it would be 10. Row 1: 1, 0, 1, 2. Row 2: 1, 1, 2, 4."],
  ["o", `mask = 0b0101
mask |= 1 << 1
print(bin(mask), mask >> 3 & 1, mask.bit_count())`, ["0b111 1 3","0b111 0 3","0b1101 1 3","0b111 0 7"], 1, "Bit 1 is added. Bit 3 is not set. `bit_count` counts the ones."],
  ["o", `row = [[0] * 3] * 2
row[0][1] = 5
table = [[0] * 3 for _ in range(2)]
table[0][1] = 5
print(row[1], table[1])`, ["[0, 0, 0] [0, 0, 0]","[0, 5, 0] [0, 5, 0]","[0, 5, 0] [0, 0, 0]","[0, 0, 0] [0, 5, 0]"], 2, "`* 2` repeats the same row object. This is the classic mistake when creating a table."],
  ["o", `s = "bbab"
n = len(s)
t = [[1] * n for _ in range(n)]
for L in range(1, n):
    for i in range(n - L):
        j = i + L
        t[i][j] = (t[i+1][j-1] if L > 1 else 0) + 2 if s[i] == s[j] else max(t[i+1][j], t[i][j-1])
print(t[0][-1])`, ["3","4","2","1"], 0, "The longest subsequence that is a palindrome: bab, or bbb."],
  ["o", `a = [1, 3, 5, 1]
from functools import cache
@cache
def g(i, j):
    return max((g(i, k) + a[i] * a[k] * a[j] + g(k, j) for k in range(i + 1, j)), default=0)
print(g(0, 3))`, ["18","15","23","20"], 3, "Balloons 3 and 5: first 3 (1·3·5 = 15), then 5 (1·5·1 = 5). The other order gives 15 + 3 = 18."],
  ["t", "Explain the knapsack problem: state, formula, cost, and why greedy is wrong.", "best(i, w) is the largest value that can be reached with the first i objects and space w. For object i I decide: leave it, best(i−1, w), or take it if it fits, its value plus best(i−1, w − weight). The beginning is 0 without objects. The table has n · W cells with constant work, so O(n · W), which depends on the size of the number W. Greedy by value per kilo is wrong for whole objects: with 50 kilos and 10/60, 20/100, 30/120 it gives 160 instead of 220, as space stays empty."],
  ["t", "Why does the direction of the inner loop decide between “each once” and “any number of times”?", "With a single row the new value is built on `best[w - g]`, a place further left. If I go from right to left, this place has not been changed yet in this round; it holds the result without the current object, so the object is packed at most once. If I go from left to right, it was already updated and may contain the object, so it can be packed again. An example: weight 2, value 3, space 6. Backwards gives 3, forwards 9. For coins, which may be used as often as you like, forwards is right."],
  ["t", "Explain the edit distance and what the three neighbours mean.", "d(i, j) is the smallest number of changes that turn the first i characters of a into the first j of b. If the last characters are equal, they cost nothing: d(i−1, j−1). Otherwise one change plus the best of three. Diagonal: replace the last character. Above, d(i−1, j): the last character of a is deleted. Left, d(i, j−1): the last character of b is inserted. At the edges stand i and j, because turning something into nothing means deleting everything. Time O(n · m), and with one row O(m) memory."],
  ["t", "How does the table give you a readable list of changes?", "I begin at the bottom right and ask in each cell where its value can come from. If the characters are equal, I go diagonally and note nothing. Otherwise I go to a neighbour that is smaller by one, and note replace, delete or insert. If several fit, there are several best solutions; a fixed order of the questions makes the result repeatable. At the top left I turn the list round. For this the whole table has to be kept. For lines of files I would use difflib, which gives a readable result directly."],
  ["t", "How do you solve tasks with sections? Explain with the rod.", "The state is a section from i to j, bounded by two marks. The first cut in it costs the length of the section, no matter where it is made. After it there are two parts that no longer influence each other. So cost(i, j) = length + minimum over all marks k in between of cost(i, k) + cost(k, j). Sections without a mark cost 0. A table is filled by length, since long sections need the shorter ones; a memo does it by itself. n² sections times n cuts gives O(n³)."],
  ["t", "What do you do if the two parts influence each other after a decision?", "Then the state is not sufficient, or I am looking at the wrong decision. The best example are balloons: if I choose the first to burst, its neighbours move together, and the value at the border depends on the other side. If instead I choose the one that bursts last in a section, everything else there is gone, its neighbours are the fixed borders, and left and right are independent. So I try the last step instead of the first. If this does not help, I add the missing information to the state, as long as it does not become too large."],
  ["t", "How do you recognise from the input size which solution is meant?", "I reckon with about ten million simple steps per second in Python. If n is at most 20, exponential is allowed: sets as bits, 2ⁿ · n. With a few hundred n³ is possible, so sections. With a few thousand n², a table over two beginnings, with a careful inner loop. With 100,000 and more only O(n) or O(n log n): one row with constant work, greedy, sorting, bisect. If there is a sum or a capacity, I look at its size too. It is only a hint, but it saves following an idea that can never be fast enough."],
  ["t", "Compare subsequence and connected part (substring) with two texts.", "A subsequence may leave gaps, a substring not. For the longest common subsequence a cell with different characters takes the larger one of above and left, because what has been found remains valid. For the longest common substring it becomes 0, because the connection breaks; the cell means “ends exactly here”, and the answer is the largest value of the whole table, not the last cell. Both cost O(n · m). The difference in the code is a single expression, so I read the task carefully and ask with an example."],
  ["t", "What is a state with a bit mask? Give an example with its cost.", "If I must know which elements have been used, the state is a set. With small n I write it as a number whose bit k says whether k is in it; that is hashable and quick. Example: n workers get n tasks. I go through the workers in order; how many have been assigned follows from the number of ones. go(mask) tries each free task and adds the best rest. There are 2ⁿ states with n steps each, so with n = 15 about half a million steps instead of 15! orders. For a round trip the last place is added: 2ⁿ · n²."],
  ["t", "Which errors happen when creating and filling two-dimensional tables in Python?", "`[[0] * m] * n` creates one row that appears n times, so changes are visible in all of them; right is a comprehension. Rows and columns are mixed up, or `a[i]` is used instead of `a[i-1]` although row i stands for the first i characters. At index 0 one reads −1 without an error, that is, the last element. The edges are filled wrongly, for example 0 in the edit distance. The order of the loops does not fit, so cells are read that are still empty. And with one row the diagonal is overwritten before it is needed."],
  ["c", "Knapsack with the packing list", "`things` is a list of `(name, weight, value)`, each at most once. Write `pack(things, space)` → `(value, names)`: the largest value, and the names in the order of the input. With equal value the smaller total weight; if this is equal too, any selection. Weights are whole numbers ≥ 0, values ≥ 0. An object with value 0 is never packed.", `def pack(things, space):
    total, names = 0, []
    for name, g, v in sorted(things, key=lambda t: -t[2] / t[1]):
        if g <= space:
            space -= g
            total += v
            names.append(name)
    return total, names`, `T = [("a", 10, 60), ("b", 20, 100), ("c", 30, 120)]
assert pack(T, 50) == (220, ["b", "c"])
assert pack(T, 60) == (280, ["a", "b", "c"])
assert pack(T, 9) == (0, []) and pack([], 5) == (0, []) and pack(T, 0) == (0, [])
assert pack([("free", 0, 5), ("x", 3, 4)], 0) == (5, ["free"]), "weight 0"
assert pack([("x", 2, 3)], 6) == (3, ["x"]), "each only once"
assert pack([("heavy", 5, 10), ("light", 3, 10)], 5) == (10, ["light"]), "equal value: less weight"
assert pack([("junk", 1, 0), ("x", 1, 1)], 5) == (1, ["x"])
assert pack([("p", 4, 7), ("q", 4, 7), ("r", 1, 1)], 8) == (14, ["p", "q"])
import random
from itertools import combinations
rng = random.Random(3)
for _ in range(60):
    t = [(str(i), rng.randrange(8), rng.randrange(9)) for i in range(rng.randrange(8))]
    s = rng.randrange(20)
    v, names = pack(t, s)
    chosen = [x for x in t if x[0] in names]
    assert sum(x[2] for x in chosen) == v and names == [x[0] for x in chosen]
    best = max((sum(x[2] for x in c), -sum(x[1] for x in c)) for k in range(len(t) + 1) for c in combinations(t, k) if sum(x[1] for x in c) <= s)
    assert (v, -sum(x[1] for x in chosen)) == best, (t, s)`, `def pack(things, space):
    table = [[(0, 0)] * (space + 1)]                     # (value, -weight)
    for _, g, v in things:
        above, row = table[-1], []
        for w in range(space + 1):
            here = above[w]
            if g <= w and v:
                value, weight = above[w - g]
                here = max(here, (value + v, weight - g))
            row.append(here)
        table.append(row)
    names, w = [], space
    for i in range(len(things), 0, -1):
        if table[i][w] != table[i - 1][w]:
            names.append(things[i - 1][0])
            w -= things[i - 1][1]
    return table[-1][space][0], names[::-1]`],
  ["c", "A small diff", "Write `diff(old, new)` for two lists of lines. Return a list of strings: `\"  line\"` for unchanged, `\"- line\"` for removed, `\"+ line\"` for added, so that as many lines as possible stay unchanged. Between two unchanged lines all removed ones come before the added ones. Without `difflib`.", `def diff(old, new):
    out = []
    for a, b in zip(old, new):
        out += ["  " + a] if a == b else ["- " + a, "+ " + b]
    return out`, `assert diff([], []) == []
assert diff(["a"], ["a"]) == ["  a"]
assert diff(["a", "b"], ["b"]) == ["- a", "  b"]
assert diff([], ["x", "y"]) == ["+ x", "+ y"] and diff(["x"], []) == ["- x"]
assert diff(["a", "b", "c"], ["a", "x", "c"]) == ["  a", "- b", "+ x", "  c"]
assert diff(["a", "b"], ["x", "y"]) == ["- a", "- b", "+ x", "+ y"], "removed before added"
import random
def lcs(a, b):
    row = [0] * (len(b) + 1)
    for x in a:
        old = row[:]
        for j, y in enumerate(b):
            row[j + 1] = old[j] + 1 if x == y else max(old[j + 1], row[j])
    return row[-1]
rng = random.Random(2)
for _ in range(100):
    a, b = ([rng.choice("abcd") for _ in range(rng.randrange(9))] for _ in range(2))
    d = diff(a, b)
    assert [x[2:] for x in d if x[0] != "+"] == a and [x[2:] for x in d if x[0] != "-"] == b, (a, b, d)
    assert sum(x[0] == " " for x in d) == lcs(a, b), (a, b, d)
    assert not any(x[0] == "+" and y[0] == "-" for x, y in zip(d, d[1:])), (a, b, d)`, `def diff(old, new):
    n, m = len(old), len(new)
    t = [[0] * (m + 1) for _ in range(n + 1)]            # t[i][j]: in common from i and j on
    for i in range(n - 1, -1, -1):
        for j in range(m - 1, -1, -1):
            t[i][j] = t[i + 1][j + 1] + 1 if old[i] == new[j] else max(t[i + 1][j], t[i][j + 1])
    out, gone, added, i, j = [], [], [], 0, 0
    while i < n or j < m:
        if i < n and j < m and old[i] == new[j]:
            out += gone + added + ["  " + old[i]]
            gone, added = [], []
            i, j = i + 1, j + 1
        elif j == m or (i < n and t[i + 1][j] >= t[i][j + 1]):
            gone.append("- " + old[i])
            i += 1
        else:
            added.append("+ " + new[j])
            j += 1
    return out + gone + added`],
  ["c", "The shortest round trip", "`d[i][j]` is the distance from town i to town j (not necessarily the same in both directions). Write `tour(d)` → `(length, route)`: the shortest round trip that begins and ends in town 0 and visits each other town exactly once. The route is a list that begins and ends with 0; with equal length the smallest list. Up to 11 towns must take about a second: use sets as bits.", `def tour(d):
    route, left = [0], set(range(1, len(d)))
    while left:
        near = min(left, key=lambda j: d[route[-1]][j])
        route.append(near)
        left.remove(near)
    route.append(0)
    return sum(d[a][b] for a, b in zip(route, route[1:])), route`, `assert tour([[0]]) == (0, [0, 0])
assert tour([[0, 3], [4, 0]]) == (7, [0, 1, 0])
D = [[0, 10, 15, 20], [10, 0, 35, 25], [15, 35, 0, 30], [20, 25, 30, 0]]
assert tour(D) == (80, [0, 1, 3, 2, 0])
E = [[0, 1, 2, 9], [9, 0, 1, 9], [9, 9, 0, 1], [1, 9, 9, 0]]
assert tour(E) == (4, [0, 1, 2, 3, 0]), "one-way roads"
N = [[0, 1, 5, 6], [1, 0, 2, 99], [5, 2, 0, 9], [6, 99, 9, 0]]
assert tour(N)[0] == 18, "the nearest town first is not always right"
import random
from itertools import permutations
rng = random.Random(9)
for n in (5, 6):
    d = [[rng.randint(1, 9) for _ in range(n)] for _ in range(n)]
    best = min((sum(d[a][b] for a, b in zip((0, *p), (*p, 0))), [0, *p, 0]) for p in permutations(range(1, n)))
    assert tour(d) == best
big = [[rng.randint(1, 99) for _ in range(11)] for _ in range(11)]
length, route = tour(big)
assert sorted(route) == [0, *range(11)] and length == sum(big[a][b] for a, b in zip(route, route[1:]))`, `from functools import cache

def tour(d):
    n = len(d)
    full = (1 << n) - 1

    @cache
    def go(mask, last):
        if mask == full:
            return d[last][0], (0,)
        best = None
        for k in range(1, n):
            if not mask >> k & 1:
                rest, way = go(mask | 1 << k, k)
                new = (d[last][k] + rest, (k,) + way)
                if best is None or new < best:
                    best = new
        return best

    length, way = go(1, 0)
    return length, [0, *way]`],
],
/* == end dp-advanced == */
/* == tries-strings == */
'tries-strings': [
  ["m", "What does a node of a trie stand for?", ["A complete word","A beginning: the letters on the way from the root to it","The number of words","A hash value"], 1, "The way is the text. The node itself only stores its children and a mark."],
  ["m", "Why does a trie need a mark for the end of a word?", ["For sorting","To save memory","To distinguish “ca” as an entered word from “ca” as a mere beginning of “cat”","To find the root again"], 2, "Without it `search` and `starts_with` would be the same."],
  ["m", "What does searching a word of length L in a trie with n words cost?", ["O(L)","O(n)","O(log n)","O(n · L)"], 0, "One step per letter. The number of words plays no part."],
  ["m", "You only want to know whether a word is in a list. What do you take in Python?", ["A trie","KMP","A sorted list and a loop","A `set`"], 3, "Less memory and quicker, as hashing runs in C."],
  ["m", "How do you find all words with a given beginning in a sorted list?", ["With `in`","With `bisect_left` to the first one, then on as long as `startswith` holds","With a hash","Only with a trie"], 1, "Words with the same beginning stand side by side in the order."],
  ["m", "Where does a trie really have an advantage?", ["With numbers","With a single word","With jokers and searches in a grid, because it breaks off early","When saving memory"], 2, "If no word begins with these letters, everything behind it is ruled out."],
  ["m", "Telephone codes 49 and 4930, number 493012345. How do you find the longest one that fits?", ["Go through the trie and remember the last mark on the way","Take the first mark","Sort the numbers","Compare with every code from behind"], 0, "After 49 it goes on, and at 4930 there is another mark."],
  ["m", "What does the simple search for a pattern of length m in a text of length n cost in the worst case?", ["O(n + m)","O(n)","O(m)","O(n · m)"], 3, "For example the pattern aaab in a long text of a’s."],
  ["m", "What does the entry `lps[i]` of the KMP table mean?", ["The number of characters up to i","The length of the longest proper beginning of the pattern that is also the end of p[:i+1]","The position of the last failure","The number of hits"], 1, "So much can still be used after a failure."],
  ["m", "What is the table of `abab`?", ["0 1 2 3","1 1 2 2","0 0 1 2","0 0 0 0"], 2, "At the last b, “ab” is both the beginning and the end."],
  ["m", "Why is KMP linear although there is a `while` in the loop?", ["The matched length rises by at most 1 per character, so it can fall only that often in total","The `while` runs only once","The text is short","The table is sorted"], 0, "That is an amortised argument, as with `append` for lists."],
  ["m", "A text of length 12 has 8 as the last value of its KMP table. What follows?", ["It is a palindrome","It has 8 different letters","Nothing","It consists of a part of length 4, three times"], 3, "12 − 8 = 4, and 12 is divisible by 4."],
  ["m", "How do you test in one line whether b is a rotation of a?", ["`sorted(a) == sorted(b)`","`len(a) == len(b) and b in a + a`","`a[::-1] == b`","`a in b`"], 1, "Every rotation stands in the doubled word. Sorting would also accept every other order."],
  ["m", "What does one step of the rolling hash cost?", ["O(m)","O(log m)","O(1)","O(n)"], 2, "Take away the first digit, multiply, add the new one."],
  ["m", "The number of the window equals that of the pattern. What do you do?", ["Compare the characters as well","Report a hit","Calculate the number once more","Skip the window"], 0, "Different texts can have the same number."],
  ["m", "When is the rolling hash better than KMP?", ["With a single short pattern","If no mistake is allowed","With sorted text","With many patterns of the same length, or when looking for repeated sections"], 3, "The numbers of all patterns lie in a set, and one walk is enough."],
  ["m", "Why must you not store `hash(\"text\")` in a file?", ["It is too long","For strings it is different in each run of Python","It is always 0","It can only be used once"], 1, "A random seed protects against attacks with collisions. Take `hashlib`."],
  ["m", "How many possible middles has a text with n characters for palindromes?", ["n","n − 1","2n − 1","n²"], 2, "n characters, and n − 1 gaps for even lengths."],
  ["m", "What does the search for the longest palindrome from the middle cost?", ["O(n²) time and O(1) memory","O(n) time","O(n³) time","O(n²) memory"], 0, "Manacher’s algorithm manages it in O(n) but is hardly ever expected."],
  ["m", "How do you build a long text from 100,000 parts?", ["`s += part` in every case","With `s = s + part`","With a recursion","Collect the parts in a list and `\"\".join(parts)`"], 3, "Text cannot be changed, so `+=` may copy everything each time."],
  ["o", `t = {}
for w in ("to", "tea"):
    n = t
    for c in w: n = n.setdefault(c, {})
    n["$"] = 1
print(t)`, ["{'to': 1, 'tea': 1}","{'t': {'o': {'$': 1}, 'e': {'a': {'$': 1}}}}","{'t': {'o': 1, 'e': {'a': 1}}}","{'t': {'o': {'$': 1}}, 'e': {'a': {'$': 1}}}"], 1, "Both share the t. After that the ways part."],
  ["o", `def lps(p):
    t, k = [0] * len(p), 0
    for i in range(1, len(p)):
        while k and p[i] != p[k]: k = t[k - 1]
        k += p[i] == p[k]
        t[i] = k
    return t
print(lps("aabaaa"))`, ["[0, 1, 0, 1, 2, 3]","[0, 0, 0, 1, 2, 2]","[0, 1, 0, 1, 2, 2]","[0, 1, 0, 1, 2, 0]"], 2, "At the last a, “aab” no longer fits, but “aa” is still both beginning and end."],
  ["o", `s = "aaaa"
print(s.count("aa"), sum(s.startswith("aa", i) for i in range(len(s))), s.find("b"))`, ["2 3 -1","3 3 -1","2 2 0","2 3 None"], 0, "`count` counts without overlapping. `find` gives -1, which is a valid index in Python: careful!"],
  ["o", `from bisect import bisect_left
w = ["car", "card", "cat", "dog"]
i = bisect_left(w, "ca")
print(i, bisect_left(w, "card"), bisect_left(w, "cb"))`, ["1 1 3","0 2 3","0 1 2","0 1 3"], 3, "From “ca” up to before “cb” stand all words with this beginning: index 0 to 2."],
  ["o", `def pal(s):
    best = ""
    for i in range(len(s)):
        for l, r in ((i, i), (i, i + 1)):
            while l >= 0 and r < len(s) and s[l] == s[r]: l -= 1; r += 1
            if r - l - 1 > len(best): best = s[l + 1:r]
    return best
print(pal("abaccab"), pal("xyz"))`, ["aba x","baccab x","baccab z","cc xyz"], 1, "From the gap between the two c: cc, acca, baccab. Without a longer one, the first single character wins."],
  ["o", `h = 0
for ch in "123": h = (h * 10 + int(ch)) % 97
h = ((h - 1 * 100) * 10 + 4) % 97
print(h, 234 % 97)`, ["26 40","234 40","40 40","40 234"], 2, "Rolling from 123 to 234, with the base 10. Python’s `%` gives a positive remainder even if the difference is negative."],
  ["o", `print("waterbottle" in "erbottlewat" * 2, "ab" in "ba" * 2, "abc" in "acb" * 2)`, ["True True False","True False False","True True True","False True False"], 0, "“acbacb” contains no “abc”. The letters are the same, but it is no rotation."],
  ["o", `s = "A man, a plan"
t = "".join(c for c in s.casefold() if c.isalnum())
print(t, t == t[::-1])`, ["A man, a plan False","amanaplan True","Amanaplan False","amanaplan False"], 3, "Backwards it is nalpanama. Only with “a canal: Panama” does it become a palindrome."],
  ["o", `w = {"cat", "car", "bat"}
print(sorted(x for x in w if len(x) == 3 and all(p in (".", c) for p, c in zip(".a.", x))), sum(x.startswith("ca") for x in w))`, ["['car', 'cat'] 2","['bat', 'car', 'cat'] 2","['bat', 'car', 'cat'] 3","[] 2"], 1, "The dot fits every letter. With a small set such a loop is enough."],
  ["o", `e1, e2 = "\\u00e9", "e\\u0301"
import unicodedata as u
print(e1 == e2, len(e1), len(e2), u.normalize("NFC", e2) == e1)`, ["True 1 1 True","False 1 1 True","False 1 2 True","False 2 2 False"], 2, "Both look like é. The second consists of e and an accent. Normalise before comparing."],
  ["o", `import re
words = ["a.b", "a"]
p = re.compile("|".join(map(re.escape, words)))
print(p.findall("axb a.b"), re.findall("a.b|a", "axb a.b"))`, ["['a', 'a.b'] ['axb', 'a.b']","['a.b'] ['a.b']","['axb', 'a.b'] ['axb', 'a.b']","['a', 'a', 'a'] ['axb', 'a.b']"], 0, "Without `escape` the dot stands for any character. The longer pattern stands first, so that it wins."],
  ["o", `s = "abcabcabc"
print(next(s[:k] for k in range(1, len(s) + 1) if len(s) % k == 0 and s[:k] * (len(s) // k) == s), (s + s).find(s, 1))`, ["a 1","abc 9","abcabc 3","abc 3"], 3, "Two ways to the period: try all divisors, or look for the text in the doubled text from index 1 on."],
  ["t", "Explain a trie, its operations and their costs.", "A trie is a tree with one letter per edge; the way from the root spells a beginning, so equal beginnings are stored once. A mark says where a word ends, since a word may be the beginning of another. Inserting, searching and asking for a beginning all go one node per letter, O(L), however many words there are. All words with a beginning are found by a walk below its node. The memory is up to the sum of all letters, and in Python a dictionary per node makes that expensive. I use it when letters are decided one by one."],
  ["t", "When do you choose a trie, a set, or a sorted list for a collection of words?", "For “is this word there?” a set: O(L) for the hash, but in C, with little memory. For “all words with this beginning” with a list that rarely changes: sorted, with bisect_left to the first hit and then reading on; inserting costs O(n), however. A trie if the search goes letter by letter and should break off early: jokers, letters in a grid, the longest matching beginning, many patterns at once, or best suggestions stored in each node. With millions of words I take a database index or a search engine."],
  ["t", "Explain the KMP algorithm. Why does it never go back in the text?", "If a comparison fails after k characters have matched, I know the last k characters of the text: they are the beginning of the pattern. The next possible hit must begin with an end of this piece that is at the same time a beginning of the pattern. Exactly its largest length is in the table, so I set k to it and compare the same text character again. Nothing before it has to be read once more. Building the table is the same search of the pattern in itself. As k rises by at most one per character, the total is O(n + m)."],
  ["t", "Explain the rolling hash, and why a hit must be checked.", "I read a window of m characters as a number in a base B modulo a large prime. When it moves on, I subtract the first character times B to the power m − 1, multiply by B, and add the new one. So each step costs O(1), and I compare numbers instead of texts. As there are more texts than numbers, two different windows can have the same number. So equality is only a suspicion, and I compare the characters. With a large prime this is rare; with a base chosen at random nobody can cause it on purpose."],
  ["t", "How do you find the longest palindrome in a text? Name costs and variations.", "Each palindrome has a middle: a character for odd lengths, a gap for even ones. For all 2n − 1 middles I move outwards as long as both sides are equal, and remember the longest. O(n²) in the worst case, for example with all characters equal, and O(1) memory. A table over sections would also be O(n²) but needs as much memory. Manacher’s algorithm uses the symmetry within palindromes already found and is O(n). For counting all palindromes I add one at each successful step outwards."],
  ["t", "How would you design suggestions for a search field of a shop?", "First questions: how many terms, how often do they change, sorted by popularity, spelling mistakes, languages? With some ten thousand fixed terms a sorted list in memory with bisect is enough, and I choose the best among the hits. With popularity I store the best five in each node of a trie, so that the answer is there after a few steps. For many terms and typing errors I take a search engine. Short beginnings are asked most often, so they go into a cache. In the browser I wait briefly before each request and ignore answers that come too late."],
  ["t", "Which mistakes and costs do you know when working with text in Python?", "Text cannot be changed, so `+=` in a loop may copy everything each time; I collect parts and join them. Slices copy as well, so recursion with s[1:] is O(n²). `find` returns -1, and -1 is a valid index, so I check it or use `in`. `count` does not count overlapping hits. `lower` is not enough for comparing in all languages, `casefold` is better. The same visible character can be one or two code points, so I normalise. And patterns from users have to go through `re.escape` before they become part of an expression."],
  ["t", "You must look for 10,000 forbidden words in long texts. How do you proceed?", "One search per word would be 10,000 walks. If whole words are meant, I split the text into words and ask a set, O(length of the text). If the terms can also stand inside words, or have spaces, I put them into a trie, and start a walk at each position; that is O(n · longest term), and mostly breaks off at once. Aho-Corasick adds links for failures and makes it linear; there are packages for it. For a few hundred terms a compiled expression with `|` and `re.escape`, longest first, is enough. I normalise text and terms equally before."],
  ["t", "How does the table of KMP help to find a repeated part?", "The last value says how long the longest proper beginning is that is also the end. If I lay the text over itself so that they coincide, it is shifted by p = n − value. So each character equals the one p places further on: p is the smallest period. If p is smaller than n and n is divisible by p, the text consists of the first p characters repeated n/p times. If it is not divisible, as with abcab, the pattern repeats but is cut off at the end. O(n) in total; trying all divisors would also be quick for short texts."],
  ["t", "Search for all words of a dictionary in a grid of letters: how, and why is a trie important?", "From each field I walk to the neighbours, no field twice in one word. Without help there would be millions of ways, nearly all of them useless. So I go through a trie at the same time: if the current node has no child with the next letter, no word begins like this, and I turn round at once. If a node has a mark, I have found a word; I delete the mark, so that it is not reported twice. I mark fields already used and release them on the way back. If I also remove branches of the trie that have become empty, it gets faster with each word found."],
  ["c", "Trie with counting and deleting", "Write a class `Words` as a trie: `add(word)` (the same word may be added several times), `remove(word)` (one copy less; `KeyError` if it is not there, and then nothing changes), `count(word)` = how many copies, `prefix(p)` = how many copies in total begin with p. All in O(length). Nodes that are no longer needed must disappear: after removing everything `root` is `{}` or has no children. The empty word is allowed.", `class Words:
    def __init__(self):
        self.items = []

    def add(self, word):
        self.items.append(word)

    def count(self, word):
        return self.items.count(word)`, `w = Words()
for x in ["car", "card", "car", "cat", ""]:
    w.add(x)
assert (w.count("car"), w.count("ca"), w.count("card"), w.count("")) == (2, 0, 1, 1)
assert (w.prefix("car"), w.prefix("ca"), w.prefix("x"), w.prefix("")) == (3, 4, 0, 5)
w.remove("car")
assert w.count("car") == 1 and w.prefix("car") == 2
for bad in ("ca", "dog", "cards"):
    try:
        w.remove(bad)
    except KeyError:
        pass
    else:
        raise AssertionError(bad)
assert w.prefix("ca") == 3 and w.prefix("") == 4, "a failed remove changes nothing"
for x in ["car", "card", "cat", ""]:
    w.remove(x)
assert w.prefix("") == 0 and w.count("card") == 0
import sys
def size(o, seen):
    if id(o) in seen or isinstance(o, (str, int, type)):
        return 0
    seen.add(id(o))
    kids = list(o.values()) if isinstance(o, dict) else list(o) if isinstance(o, (list, tuple, set)) else list(vars(o).values()) if hasattr(o, "__dict__") else [getattr(o, s, 0) for s in getattr(o, "__slots__", ())]
    return 1 + sum(size(k, seen) for k in kids)
assert size(w, set()) <= 6, "remove empty nodes"
long = "ab" * 3000
w.add(long)
assert w.prefix(long[:5000]) == 1 and w.count(long) == 1
w.remove(long)`, `class Node:
    __slots__ = "kids", "ends", "below"

    def __init__(self):
        self.kids, self.ends, self.below = {}, 0, 0

class Words:
    def __init__(self):
        self.root = Node()

    def _walk(self, text):
        node = self.root
        for ch in text:
            node = node.kids.get(ch)
            if node is None:
                return None
        return node

    def add(self, word):
        node = self.root
        node.below += 1
        for ch in word:
            if ch not in node.kids:
                node.kids[ch] = Node()
            node = node.kids[ch]
            node.below += 1
        node.ends += 1

    def remove(self, word):
        if not self.count(word):
            raise KeyError(word)
        node = self.root
        node.below -= 1
        for ch in word:
            child = node.kids[ch]
            child.below -= 1
            if child.below == 0:
                del node.kids[ch]
                return
            node = child
        node.ends -= 1

    def count(self, word):
        node = self._walk(word)
        return node.ends if node else 0

    def prefix(self, p):
        node = self._walk(p)
        return node.below if node else 0`],
  ["c", "Search in a stream", "Write a generator `find_all(chunks, pattern)`: `chunks` is an iterable of pieces of text (some may be empty) that together form a long text. Yield the start positions of all hits in the whole text, also overlapping ones and those that go over the border of pieces. Use the KMP table: keep no text, look at each character only once. An empty pattern raises `ValueError` at the first `next`.", `def find_all(chunks, pattern):
    start = 0
    for c in chunks:
        i = c.find(pattern)
        if i >= 0:
            yield start + i
        start += len(c)`, `assert list(find_all(["abab", "ababc"], "abab")) == [0, 2, 4]
assert list(find_all(["ne", "ed", "", "le ne", "edle"], "needle")) == [0, 7]
assert list(find_all(["aaaa"], "aa")) == [0, 1, 2]
assert list(find_all([], "a")) == [] and list(find_all(["ab"], "abc")) == []
assert list(find_all(iter("ababcababc"), "ababc")) == [0, 5]
try:
    next(find_all(["a"], ""))
except ValueError:
    pass
else:
    raise AssertionError("empty pattern")
from itertools import islice, repeat
assert list(islice(find_all(repeat("xy"), "yx"), 3)) == [1, 3, 5], "a stream without end"
text = "a" * 60_000 + "b"
assert list(find_all([text], "a" * 3000 + "b")) == [57_000]
import random
rng = random.Random(1)
for _ in range(200):
    t = "".join(rng.choice("ab") for _ in range(30))
    p = "".join(rng.choice("ab") for _ in range(rng.randint(1, 4)))
    k = rng.randrange(31)
    assert list(find_all([t[:k], t[k:]], p)) == [i for i in range(len(t)) if t.startswith(p, i)]`, `def find_all(chunks, pattern):
    if not pattern:
        raise ValueError("empty pattern")
    table, k = [0] * len(pattern), 0
    for i in range(1, len(pattern)):
        while k and pattern[i] != pattern[k]:
            k = table[k - 1]
        k += pattern[i] == pattern[k]
        table[i] = k
    k = pos = 0
    for chunk in chunks:
        for ch in chunk:
            while k and ch != pattern[k]:
                k = table[k - 1]
            k += ch == pattern[k]
            pos += 1
            if k == len(pattern):
                yield pos - k
                k = table[k - 1]`],
  ["c", "Words in the grid", "`board` is a list of strings of equal length, `words` a collection of words. Write `find_words(board, words)`: the sorted list of all different words that can be spelled by going from field to field, horizontally or vertically, using no field twice within a word. Use a trie, so that hopeless ways break off early. `board` must not be changed; empty words do not count.", `def find_words(board, words):
    rows = [*board, *map("".join, zip(*board))]
    return sorted(w for w in words if any(w in r for r in rows))`, `B = ["oaan", "etae", "ihkr", "iflv"]
assert find_words(B, ["oath", "pea", "eat", "rain"]) == ["eat", "oath"]
assert find_words(["ab", "cd"], ["abcd", "abdc", "acdb", "aba", "a", ""]) == ["a", "abdc", "acdb"]
assert find_words(["aa"], ["aaa", "aa", "aa"]) == ["aa"], "no field twice, no word twice"
assert find_words([], ["a"]) == [] and find_words(["x"], []) == []
assert find_words(["car", "xxd"], {"car", "card", "cars"}) == ["car", "card"]
hard = ["a" * 6] * 6
words = ["a" * n + "b" for n in range(1, 12)] + ["b" + "a" * 10]
assert find_words(hard, words + ["aaaa"]) == ["aaaa"]
big = ["abcdefghij"[i:] + "abcdefghij"[:i] for i in range(10)]
import random
rng = random.Random(2)
many = ["".join(rng.choice("abcdefghij") for _ in range(6)) for _ in range(3000)] + ["abcdef"]
found = find_words(big, many)
assert "abcdef" in found and set(found) <= set(many)`, `def find_words(board, words):
    root = {}
    for w in words:
        node = root
        for ch in w:
            node = node.setdefault(ch, {})
        if w:
            node[None] = w                               # the mark is the word itself
    fields = {(r, c): ch for r, row in enumerate(board) for c, ch in enumerate(row)}
    found, used = set(), set()

    def go(place, node):
        node = node.get(fields.get(place, ""))
        if node is None or place in used:
            return
        if None in node:
            found.add(node[None])
        used.add(place)
        r, c = place
        for new in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
            go(new, node)
        used.discard(place)

    for place in fields:
        go(place, root)
    return sorted(found)`],
],
/* == end tries-strings == */
/* == greedy-intervals == */
'greedy-intervals': [
  ["m", "What is characteristic of a greedy algorithm?", ["It tries all possibilities","It takes what looks best at each step and never changes this choice","It needs a table","It uses random numbers"], 1, "That is why it is quick, and why it needs a reason."],
  ["m", "When do the half-open intervals [a, b) and [c, d) overlap?", ["a < c and b < d","a == c or b == d","a < d and c < b","b == c"], 2, "Each begins before the other one ends."],
  ["m", "You merge intervals. What do you sort by?", ["By start","By end","By length","Not at all"], 0, "Then each one needs to be compared only with the last block."],
  ["m", "Why does it say `max(last_end, e)` when merging?", ["To save memory","Because of the sorting","To avoid gaps","The next interval may lie completely inside the last block"], 3, "With `last_end = e`, 1–8 and 2–4 would become 1–4."],
  ["m", "As many appointments as possible in one room: which rule is right?", ["Shortest first","Earliest end first","Earliest start first","Fewest conflicts first"], 1, "It leaves the most time for the rest."],
  ["m", "Which example refutes “shortest first”?", ["1–2, 3–4, 5–6","1–9, 2–3, 4–5","1–5, 4–7, 6–10","1–3, 1–3, 1–3"], 2, "4–7 is the shortest and prevents both others."],
  ["m", "What is the idea of the proof by exchange?", ["Replace a choice of a best solution by the greedy one, and show that it does not get worse","Exchange two variables","Try all orders","Compare two programs"], 0, "So there is a best solution that begins like the greedy one, and the same holds for the rest."],
  ["m", "You found no counterexample in 10,000 random cases. What follows?", ["The rule is proven","The rule is wrong","The test is useless","A good reason to look for a proof, but no proof"], 3, "Such a test only shows errors, not that there are none."],
  ["m", "How many appointments must be cancelled at least so that nothing overlaps?", ["The number of overlapping pairs","All minus the largest number that can take place","The number of rooms minus one","Half of them"], 1, "Cancelling few means keeping many."],
  ["m", "How does the sweep line for the number of rooms work?", ["It sorts by length","It compares all pairs","Start is +1, end is −1; sorted by time, the highest running sum is the answer","It merges all intervals"], 2, "Between two events nothing changes."],
  ["m", "At 10:00 one meeting ends and another one begins. How must the events be sorted so that this is no conflict?", ["The end (−1) before the start (+1)","The start before the end","By name","It does not matter"], 0, "`sorted` on pairs (time, ±1) does this by itself."],
  ["m", "What is the common part of [a, b) and [c, d)?", ["From min(a, c) to max(b, d)","From a to d","From b to c","From max(a, c) to min(b, d), if this is not empty"], 3, "The later start and the earlier end."],
  ["m", "Two sorted lists are intersected. Which pointer moves on?", ["Always the first","The one whose interval ends first","The one with the longer interval","Both"], 1, "It cannot meet anything of the other list any more."],
  ["m", "The appointments bring different amounts of money. What do you do?", ["Earliest end first","Most expensive first","A table: take or leave, with `bisect` for the last one that fits before","Merge them"], 2, "One expensive one can be worth more than two that end early. The exchange fails."],
  ["m", "Tasks with duration and deadline, one after the other; the largest delay should be small. Sort by …", ["deadline","duration","duration divided by deadline","start"], 0, "Swapping two neighbours in the wrong order never makes the largest delay larger."],
  ["m", "The total waiting time of all customers should be as small as possible. Who comes first?", ["The one with the longest task","The one who came first","Any order gives the same","The one with the shortest task"], 3, "Everybody behind waits for the duration of the one in front."],
  ["m", "Why do you say “valid from 1 March until 1 April, exclusive”?", ["It is shorter","The next section can follow without a gap and without an overlap","Databases demand it","Because of leap years"], 1, "“Until 31 March 23:59:59” leaves a hole of one second."],
  ["m", "How do you prevent overlapping bookings reliably with two simultaneous requests?", ["With a SELECT before the INSERT","With a check in the browser","With a rule in the database, for example an exclusion constraint","By sorting the bookings"], 2, "Otherwise both see a free room and both insert."],
  ["m", "Which of these algorithms is greedy and right?", ["Kruskal’s spanning tree","Largest coin first for any coins","Best value per kilo for whole objects","The nearest town first for the round trip"], 0, "The cheapest edge across a border is never a mistake."],
  ["m", "“Can you reach the end?” with jump lengths. What do you remember?", ["All reachable places","The number of jumps from each place","The largest number in the list","Only the furthest place that can be reached so far"], 3, "Everything before it can be reached too, so nothing else counts."],
  ["o", `out = []
for s, e in sorted([(5, 6), (1, 4), (2, 3), (4, 5)]):
    if out and s <= out[-1][1]: out[-1][1] = max(out[-1][1], e)
    else: out.append([s, e])
print(out)`, ["[[1, 4], [4, 5], [5, 6]]","[[1, 6]]","[[1, 3], [4, 6]]","[[1, 4], [5, 6]]"], 1, "With `<=` those that only touch are joined as well."],
  ["o", `items = [(1, 4), (3, 5), (0, 6), (5, 7), (8, 9), (5, 9)]
last, n = 0, 0
for s, e in sorted(items, key=lambda x: x[1]):
    if s >= last: n += 1; last = e
print(n, last)`, ["2 9","4 9","3 9","3 7"], 2, "By end: 1–4 is taken, 3–5 and 0–6 overlap with it, then 5–7 and 8–9 fit."],
  ["o", `from itertools import accumulate
items = [(9, 12), (10, 11), (11, 13)]
ev = sorted([(s, 1) for s, _ in items] + [(e, -1) for _, e in items])
print(list(accumulate(d for _, d in ev)))`, ["[1, 2, 1, 2, 1, 0]","[1, 2, 3, 2, 1, 0]","[1, 1, 1, -1, -1, -1]","[1, 2, 1, 1, 1, 0]"], 0, "At 11 first −1, then +1. Two rooms are enough."],
  ["o", `a, b = (1, 5), (3, 8)
lo, hi = max(a[0], b[0]), min(a[1], b[1])
c, d = (1, 2), (4, 6)
print((lo, hi), max(c[0], d[0]) < min(c[1], d[1]))`, ["(1, 8) False","(3, 5) True","(1, 5) True","(3, 5) False"], 3, "The common part is 3–5. For 1–2 and 4–6 it would be 4–2, so empty."],
  ["o", `def can(a):
    reach = 0
    for i, x in enumerate(a):
        if i > reach: return False
        reach = max(reach, i + x)
    return True
print(can([2, 0, 1, 0]), can([1, 0, 1]), can([0]))`, ["True True True","True False True","False False True","True False False"], 1, "In [1, 0, 1] nothing gets beyond place 1. With one element you are already there."],
  ["o", `from functools import cmp_to_key
n = ["9", "91", "10", "1"]
print("".join(sorted(n, key=cmp_to_key(lambda a, b: -1 if a + b > b + a else 1))), "".join(sorted(n, reverse=True)))`, ["919110 919101","991101 919101","991110 919101","991110 991101"], 2, "9 before 91, because 991 > 919, and 1 before 10, because 110 > 101. Sorting backwards by text puts 91 before 9 and 10 before 1."],
  ["o", `from bisect import bisect_right
jobs = sorted([(1, 3, 5), (2, 4, 9), (4, 6, 3)], key=lambda x: x[1])
ends, f = [e for _, e, _ in jobs], [0]
for i, (s, e, p) in enumerate(jobs):
    f.append(max(f[i], p + f[bisect_right(ends, s, 0, i)]))
print(f)`, ["[0, 5, 9, 12]","[0, 5, 14, 17]","[0, 5, 9, 9]","[0, 9, 9, 12]"], 0, "2–4 for 9 is better than 1–3 for 5. After it 4–6 fits, plus 3."],
  ["o", `times = [3, 1, 2]
wait = lambda order: sum(sum(order[:i]) for i in range(len(order)))
print(wait(times), wait(sorted(times)), wait(sorted(times, reverse=True)))`, ["7 8 4","6 6 6","10 10 14","7 4 8"], 3, "0 + 3 + 4, 0 + 1 + 3 and 0 + 3 + 5. Short ones first."],
  ["o", `fuel, use = [1, 5, 2], [3, 2, 3]
start = tank = 0
for i in range(3):
    tank += fuel[i] - use[i]
    if tank < 0: start, tank = i + 1, 0
print(start, sum(fuel) >= sum(use))`, ["0 True","1 True","2 True","1 False"], 1, "From 0 the tank is at −2 at once. From 1: +3, +2, and then 0 at the end of the round."],
  ["o", `from itertools import pairwise
busy = [(9, 10), (10, 12), (15, 16)]
print([(a[1], b[0]) for a, b in pairwise([(8, 8), *busy, (17, 17)]) if a[1] < b[0]])`, ["[(8, 9), (10, 10), (12, 15), (16, 17)]","[(12, 15)]","[(8, 9), (12, 15), (16, 17)]","[(8, 9), (12, 15)]"], 2, "The gaps between the blocks, with the borders of the day as empty blocks."],
  ["o", `g, s = [1, 2, 3], [3, 1]
g.sort(); s.sort()
i = 0
for x in s:
    if i < len(g) and x >= g[i]: i += 1
print(i)`, ["2","1","3","0"], 0, "Biscuits 1 and 3 for children who want 1, 2, 3: the smallest one to the most modest child, then 3 to the one with 2."],
  ["o", `s = "ababcbacadefegde"
last = {c: i for i, c in enumerate(s)}
out, start, end = [], 0, 0
for i, c in enumerate(s):
    end = max(end, last[c])
    if i == end: out.append(i - start + 1); start = i + 1
print(out)`, ["[8, 8]","[16]","[9, 1, 6]","[9, 7]"], 3, "Parts in which each letter occurs in only one part: the letter furthest behind decides the end."],
  ["t", "What is a greedy algorithm, and when do you trust one?", "It decides step by step for what looks best at the moment, and never takes a choice back. So it is mostly O(n log n) for sorting plus one walk. I trust it only with a reason: a best solution can be changed so that it contains the greedy choice, without getting worse, and the rest is a smaller task of the same kind. Before that I look for counterexamples, by hand with two small things against a large one, or with random cases against a slow, right solution. If the exchange fails, I take a table."],
  ["t", "Prove that “earliest end first” gives the most appointments.", "Take any best selection, sorted by time, and look at its first appointment A. Let G be the one that ends first of all. As G ends no later than A, and all others of the selection begin only after A has ended, I can replace A by G without any overlap. The selection has the same number, so it is still a best one, and begins with G. What is left are the appointments that begin after the end of G, a smaller task of the same kind, for which the same argument holds. So greedy reaches the best number."],
  ["t", "Describe how to merge intervals, and which mistakes happen.", "I sort by start and go through. If the current one begins before or at the end of the last block, I set its end to the larger one of both ends; otherwise a new block begins. Because of the sorting nothing later can touch earlier blocks. O(n log n). Mistakes: forgetting to sort; taking the new end instead of the maximum, so that nested ones shorten the block; not asking whether touching counts; changing tuples or the caller’s input; not treating the empty list. Free times are the gaps between the blocks."],
  ["t", "How do you decide whether to sort by start or by end?", "I ask what is important for the future. If I want to know what belongs together or how many run at the same time, I have to go through them in the order in which they begin, so by start; the comparison with the last block is enough. If I choose and want to leave as much room as possible for the rest, only the end counts, so by end. If I am unsure, I compare two neighbours: when is a before b better? What is left after simplifying is the key. Then I test with nested ones, because with them the two orders differ."],
  ["t", "Compare the two solutions for the number of rooms: heap and sweep line.", "With the heap I sort by start and keep the ends of the rooms in use; if the smallest end is at or before the start, the room is used again. At the end the size is the answer, and I can also say who gets which room. The sweep line sorts all starts with +1 and all ends with −1, and takes the highest running sum; it is shorter, and also shows when the peak is, or the load over the day with amounts instead of 1. Both are O(n log n). With equal times the end has to come before the start if touching is allowed."],
  ["t", "How do you find a counterexample to a greedy rule systematically?", "I ask what the rule ignores. “Shortest first” ignores where it lies, so I put a short one across the border of two long ones. “Most valuable first” ignores how much space it takes, so one expensive large thing against two medium ones. “Earliest start” ignores the length, so one that lasts all day. I keep the cases to three elements and small numbers. At the computer I generate thousands of small random cases, compare with trying all subsets, and take the smallest case that differs. It then becomes a test in the project."],
  ["t", "What changes if the appointments have different values?", "The earliest end is no longer enough, since a later, dearer one can be worth more than two cheap ones; in the proof the exchange lowers the value. So a table: sorted by end, f(i) is the best value with the first i. For appointment i I either leave it, f(i − 1), or take it, its value plus the best up to the last one that ends at or before its start. I find this one with bisect in the list of ends. Sorting and n searches together are O(n log n). To get the selection itself I go back from the end."],
  ["t", "How do you store and check bookings in a database so that nothing overlaps?", "I store start and end half-open, in UTC, with the time zone of the place for appointments in the future. The query for conflicts is: same room, start less than the new end, and end greater than the new start. Asking and then inserting is a race between two requests, so the database has to guarantee it: in PostgreSQL an exclusion constraint over a range type, otherwise a lock on the row of the room within the transaction. I catch the error and give the user a friendly message with free times."],
  ["t", "Explain the petrol station task and why one walk is enough.", "At each station you get fuel and use some up to the next one. If the total fuel is less than the total use, there is no solution. Otherwise I add up the differences from a start. If the tank becomes negative at station j, no station from the start to j can be a solution: each of them was reached with a tank of at least 0, and even with this help it was not enough, so without it even less. So I begin anew at j + 1. As the total is not negative, the last candidate must work. O(n) time, O(1) memory instead of O(n²)."],
  ["t", "Give examples of tasks where greedy is not the best but is useful all the same.", "The shortest round trip through many towns: always going to the nearest one gives a usable route quickly, though often clearly longer than the best. Distributing jobs over machines so that all finish early: the longest job first to the machine with the least load is provably at most a third worse. Covering with as few sets as possible: always the set with most new elements. For these no quick exact method is known. I call it an approximation, measure the quality on small cases against the exact solution, and improve locally if necessary."],
  ["c", "Free time for everybody", "`calendars` is a list of calendars, each a list of `(start, end)` in minutes, unsorted, possibly overlapping. Write `meeting(calendars, day, length)`: all free sections within `day = (start, end)` in which everybody is free, at least `length` minutes long, in order. Appointments can reach over the border of the day or lie outside it.", `def meeting(calendars, day, length):
    busy = sorted(x for c in calendars for x in c)
    out, last = [], day[0]
    for s, e in busy:
        if s - last >= length:
            out.append((last, s))
        last = e
    return out`, `assert meeting([[(540, 600)], [(660, 720)]], (540, 1080), 30) == [(600, 660), (720, 1080)]
assert meeting([], (0, 100), 10) == [(0, 100)] and meeting([[], []], (0, 100), 101) == []
assert meeting([[(0, 80), (10, 20)]], (0, 100), 10) == [(80, 100)], "one inside another"
assert meeting([[(50, 60), (0, 10)]], (0, 100), 40) == [(10, 50), (60, 100)], "unsorted"
assert meeting([[(-50, 20), (90, 300)]], (0, 100), 5) == [(20, 90)], "over the border"
assert meeting([[(-50, -20), (200, 300)]], (0, 100), 5) == [(0, 100)], "outside"
assert meeting([[(-10, 500)]], (0, 100), 1) == []
assert meeting([[(0, 50)], [(50, 100)]], (0, 100), 1) == []
data = [[(30, 40), (10, 20)]]
meeting(data, (0, 100), 5)
assert data == [[(30, 40), (10, 20)]], "do not change the input"`, `def meeting(calendars, day, length):
    out, last = [], day[0]
    for s, e in sorted(x for c in calendars for x in c):
        s = min(s, day[1])
        if s - last >= length:
            out.append((last, s))
        last = max(last, e)
    if day[1] - last >= length:
        out.append((last, day[1]))
    return out`],
  ["c", "The most valuable selection", "Write `select(offers)`: `offers` is a list of `(name, start, end, price)` (half-open, start < end, price > 0). Return `(sum, names)`: the largest sum of prices without overlaps, and the names in order of time. With an equal sum the selection with fewer appointments. 50,000 offers must be quick.", `def select(offers):
    total, names, last = 0, [], float("-inf")
    for name, s, e, price in sorted(offers, key=lambda o: o[2]):
        if s >= last:
            total, last = total + price, e
            names.append(name)
    return total, names`, `assert select([]) == (0, [])
assert select([("a", 1, 3, 50), ("b", 2, 5, 90), ("c", 5, 6, 30)]) == (120, ["b", "c"])
assert select([("a", 1, 2, 5), ("b", 2, 3, 5), ("c", 1, 3, 10)]) == (10, ["c"]), "equal sum: fewer"
assert select([("x", 1, 10, 3), ("y", 2, 3, 2), ("z", 4, 5, 2)]) == (4, ["y", "z"])
assert select([("late", 8, 9, 1), ("early", 0, 1, 1)]) == (2, ["early", "late"])
import random
from itertools import combinations
rng = random.Random(7)
for _ in range(150):
    o = []
    for i in range(rng.randrange(7)):
        s = rng.randrange(9)
        o.append((str(i), s, s + rng.randint(1, 4), rng.randint(1, 5)))
    best = (0, 0)
    for k in range(1, len(o) + 1):
        for c in combinations(sorted(o, key=lambda x: x[1]), k):
            if all(a[2] <= b[1] for a, b in zip(c, c[1:])):
                best = max(best, (sum(x[3] for x in c), -k))
    total, names = select(o)
    by = {x[0]: x for x in o}
    chosen = [by[n] for n in names]
    assert (total, -len(names)) == best and sum(x[3] for x in chosen) == total, o
    assert all(a[2] <= b[1] for a, b in zip(chosen, chosen[1:])), o
big = [(i, s := rng.randrange(10**6), s + rng.randint(1, 1000), rng.randint(1, 99)) for i in range(50_000)]
assert select(big)[0] > 0`, `from bisect import bisect_right

def select(offers):
    offers = sorted(offers, key=lambda o: o[2])
    ends = [o[2] for o in offers]
    best, before = [(0, 0)], []                          # (sum, -number)
    for i, (_, s, _, price) in enumerate(offers):
        j = bisect_right(ends, s, 0, i)
        before.append(j)
        best.append(max(best[i], (best[j][0] + price, best[j][1] - 1)))
    names, i = [], len(offers)
    while i:
        if best[i] == best[i - 1]:
            i -= 1
        else:
            names.append(offers[i - 1][0])
            i = before[i - 1]
    return best[-1][0], names[::-1]`],
  ["c", "Greedy on trial", "Write `counterexample(rule, best, cases)`: `rule` and `best` are functions that get a list and return a number, `cases` is an iterable of lists. Return the **smallest** case in which both differ, as `(case, rule's result, best's result)`: smallest by length, then by `sorted(case)`; or `None`. A rule that raises an exception counts as different, with the exception’s class as its result. Rules may change their list; this must not falsify anything. And write `earliest_end(items)`: the largest number of non-overlapping `(start, end)`.", `def counterexample(rule, best, cases):
    for c in cases:
        if rule(c) != best(c):
            return c, rule(c), best(c)
    return None

def earliest_end(items):
    return len(items)`, `from itertools import combinations
def brute(items):
    return max((k for k in range(len(items) + 1) for c in combinations(sorted(items), k) if all(a[1] <= b[0] for a, b in zip(c, c[1:]))), default=0)
def shortest(items):
    out = []
    items.sort(key=lambda x: x[1] - x[0])
    while items:
        s, e = items.pop(0)
        if all(e <= a or s >= b for a, b in out):
            out.append((s, e))
    return len(out)
small = [(a, b) for a in range(6) for b in range(a + 1, 7)]
cases = lambda n: (list(c) for k in range(n, -1, -1) for c in combinations(small, k))
assert counterexample(earliest_end, brute, cases(3)) is None
case, got, want = counterexample(shortest, brute, cases(3))
assert len(case) == 3 and (got, want) == (1, 2) and shortest(list(case)) == 1, case
assert counterexample(lambda c: c[0], sum, [[1, 2], [], [3]]) == ([], IndexError, 0)
assert counterexample(len, len, iter([[1], [2, 3]])) is None
assert counterexample(max, min, [[5, 1], [2, 3], [4]]) == ([5, 1], 5, 1) , "sorted [1, 5] comes before [2, 3]"
assert earliest_end([]) == 0 and earliest_end([(1, 2), (2, 3), (1, 3)]) == 2
data = [(5, 6), (1, 2)]
earliest_end(data)
assert data == [(5, 6), (1, 2)]`, `def counterexample(rule, best, cases):
    found = None
    for case in cases:
        size = (len(case), sorted(case))
        if found and size >= found[0]:
            continue
        try:
            got = rule(list(case))
        except Exception as e:
            got = type(e)
        want = best(list(case))
        if got != want:
            found = size, (list(case), got, want)
    return found and found[1]

def earliest_end(items):
    count, last = 0, float("-inf")
    for s, e in sorted(items, key=lambda x: x[1]):
        if s >= last:
            count, last = count + 1, e
    return count`],
],
/* == end greedy-intervals == */
};
