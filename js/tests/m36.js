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
};
