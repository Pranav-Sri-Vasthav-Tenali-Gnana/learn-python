import { lesson } from '../mk.js';

export default {
/* == trees-traversals == */
'trees-traversals': lesson({
  min: 30,
  learn: ["Read a tree as “a value and two smaller trees”","Solve most tree tasks with one pattern of recursion","Say when to use pre-order, in-order and post-order","Replace the recursion by a stack of your own","Walk level by level with a `deque`","Find the lowest common ancestor in one pass"],
  met: ["Input", "Operation", "Result"],
  boxes: [["root","Root","branch","the only way in"],["rec","Recursion","loop","left, right, combine"],["stack","Stack","layers","depth first"],["queue","Queue","list","level by level"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Everything hangs on one root", h: "Where do you meet trees every day?", 
      p: ["A folder contains folders. A web page is an element that contains elements. A company has a boss, who has department heads, who have teams. All of these are trees: one root at the top, each node has any number of children, and every node except the root has exactly one parent. There are no circles, so from the root exactly one way leads to every node. Python itself turns your program into a tree before it runs it.",
          "In interviews it is mostly the binary tree, with at most two children, `left` and `right`. The tasks look very different: depth, mirror, paths, common ancestors. But nearly all can be solved with three tools: recursion, a stack, and a queue. In this lesson you learn the one question that opens most of them: if somebody had already solved the left and the right part for me, what would be left to do?"],
      c: ["key","One root, one parent for each node, no circles: so exactly one way leads to each node."], on: ["root"], o: {"mem":{"l":"Everything hangs on one root","c":["folder, HTML page, company","value + children","one pattern solves them all"],"hl":[2]}},
      f: [["root","mem","good","value + children"]], note: "node.val, node.left, node.right", m: ["folder, HTML page, company","value + children","one pattern solves them all"] },
    { tag: "CONCEPT", n: "The words", h: "What are leaf, depth, height and balanced?", 
      p: ["A leaf is a node without children. The depth of a node is the number of steps from the root, so the root has depth 0. The height of a tree is the number of steps down to the deepest leaf; many tasks count the nodes on this way instead, and then one node has height 1. Ask which one is meant, because it changes every answer by one. The empty tree is a tree too, in Python `None`, and this case decides whether your solution is right.",
          "The shape decides about speed. In a full tree each level has twice as many nodes as the one above: 1, 2, 4, 8. So a million nodes need only 20 levels. But a tree may also be a chain, in which each node has just one child, and then a million nodes have a million levels. A tree is called balanced if at every node the heights of left and right differ by at most one. Whatever goes from top to bottom costs the height `h`: log n or, in the worst case, n."],
      c: ["key","Everything that goes down one way costs O(h). Balanced this is log n, in a chain it is n."], on: ["root"], o: {"mem":{"l":"The words","c":["1,000,000 nodes","balanced: 20 levels, chain: 1,000,000","the shape decides"],"hl":[2]}},
      f: [["root","mem","good","balanced: 20 levels, chain: 1,000,000"]], note: "@dataclass class Node: val: int; left: \"Node | None\" = None; right: \"Node | None\" = None", m: ["1,000,000 nodes","balanced: 20 levels, chain: 1,000,000","the shape decides"] },
    { tag: "SOLUTION", n: "The one pattern", h: "How do you think about a tree recursively?", 
      p: ["A tree is either empty, or it is a value with two smaller trees. The function has exactly this form: first the empty case, then call the same function for left and right, then combine the two answers with the own value. For the height: empty gives 0; otherwise `1 + max(height(left), height(right))`. For the sum: `val + sum(left) + sum(right)`. For the number of leaves: 1 if both are empty, otherwise the sum of both.",
          "Do not follow the recursion down in your head; that makes you dizzy and leads nowhere. Trust it: assume the call for the left part gives the right answer, and ask only what one node has to do with it. Three questions are enough. What is the answer for the empty tree? What do I need from left and right? How do I put it together? Each node is visited once, so it costs O(n) time and O(h) memory for the open calls."],
      c: ["key","Empty case, left, right, combine. Trust that the smaller parts are right."], on: ["rec"], o: {"mem":{"l":"The one pattern","c":["height(left) = 2, height(right) = 1","1 + max(2, 1)","3"],"hl":[2]}},
      f: [["rec","mem","good","1 + max(2, 1)"]], note: "def height(t): return 0 if t is None else 1 + max(height(t.left), height(t.right))", m: ["height(left) = 2, height(right) = 1","1 + max(2, 1)","3"] },
    { tag: "CONCEPT", n: "Three orders", h: "Before, between or after the children?", 
      p: ["If you go through the tree depth first, you come past each node three times: before the left part, between the two, and after the right one. Where you do your work gives the order its name. Pre-order: the node first, then its children. It suits copying, saving, and everything that carries something down from above, such as the path. In-order: left, node, right. In a search tree this gives the values sorted, and that is its main use.",
          "Post-order: first both children, then the node. You need it whenever the answer depends on the answers of the parts: height, size of a folder, deleting from below, calculating a formula. Python’s generators make it very short: `yield from walk(t.left)`, `yield t.val`, `yield from walk(t.right)`. Move the middle line up or down, and you have the other orders. In a deep tree this costs a little, since each value travels up through all levels."],
      c: ["key","Pre: something comes from above. In: sorted in a search tree. Post: the answer comes from below."], on: ["rec"], o: {"mem":{"l":"Three orders","c":["tree 2 with children 1 and 3","pre 2 1 3, in 1 2 3, post 1 3 2","only one line moves"],"hl":[2]}},
      f: [["rec","mem","good","pre 2 1 3, in 1 2 3, post 1 3 2"]], note: "def inorder(t): if t: yield from inorder(t.left); yield t.val; yield from inorder(t.right)", m: ["tree 2 with children 1 and 3","pre 2 1 3, in 1 2 3, post 1 3 2","only one line moves"],
      table: [["Order","Sequence","For"],["pre-order","node, left, right","copy, save, paths"],["in-order","left, node, right","search tree sorted"],["post-order","left, right, node","height, sums, delete"]] },
    { tag: "CASE", n: "With your own stack", h: "How does it work without recursion?", 
      p: ["Recursion uses a stack that you do not see. You can build it yourself with a list. Pre-order is easy: put the root on it; while something is there, take the top one, note it, and put first the right, then the left child on it. The left one lies on top and comes next. Forgetting this order is the most common mistake, and the result is then mirrored.",
          "In-order is more difficult, because you have to pass a node before you may note it. The pattern: go to the left as far as possible, and put everything on the stack on the way. Then take one, note it, and go on with its right child. It is worth learning this by heart, for the task “next smallest value, one at a time” is nothing else: you simply stop after each value. Post-order is most simply made with pairs `(node, seen)`: the first time you put it back with a mark, below its children, and the second time you note it."],
      c: ["key","Pre-order: right first, then left onto the stack. In-order: all the way left, take, then right."], on: ["stack"], o: {"mem":{"l":"With your own stack","c":["stack [2]","take 2, push 3, push 1","1 is on top and comes next"],"hl":[2]}},
      f: [["stack","mem","good","take 2, push 3, push 1"]], note: "while stack or node: while node: stack.append(node); node = node.left; …", m: ["stack [2]","take 2, push 3, push 1","1 is on top and comes next"] },
    { tag: "CONCEPT", n: "Level by level", h: "How do you get the values of each level?", 
      p: ["A stack goes into the depth. If you exchange it for a queue, you go in breadth: root, then its children, then its grandchildren. What came in first goes out first. Take a `deque` with `popleft()`, not a list with `pop(0)`, since that moves all the others each time and makes O(n²) out of O(n).",
          "Often the task wants the levels separately. The trick is one line: at the beginning of a level exactly this level is in the queue, so `for _ in range(len(queue))` takes exactly its nodes, while the next level gathers behind them. A whole family of tasks lives on this: the average per level, the view from the right (the last of each level), zigzag, the smallest depth. For the last one breadth is also faster than depth, because you may stop at the first leaf. The memory is the width of the tree, at most half of all nodes."],
      c: ["key","`for _ in range(len(queue))` takes exactly one level."], on: ["queue"], o: {"mem":{"l":"Level by level","c":["queue [2, 3]","len = 2: take both, put in their children","level done, the next one is waiting"],"hl":[2]}},
      f: [["queue","mem","good","len = 2: take both, put in their children"]], note: "for _ in range(len(queue)): node = queue.popleft(); …", m: ["queue [2, 3]","len = 2: take both, put in their children","level done, the next one is waiting"] },
    { tag: "PROBLEM", n: "Counting twice", h: "Why is the obvious test for “balanced” slow?", 
      p: ["“Balanced” means: at each node the heights differ by at most one. Written down directly this is `abs(height(l) - height(r)) <= 1 and balanced(l) and balanced(r)`. It is right but slow. At the root `height` walks through the whole tree, one level below again through both halves, and so on. In a balanced tree this is O(n log n), in a chain O(n²). Every node is asked for its height by each of its ancestors.",
          "The cure: let one pass deliver both answers. The function returns the height, and a special value if something below was already not balanced, for example -1 or `None`. So each node is visited once. The same trick solves the diameter, the longest path between two nodes: the function returns the height, and on the side it notes the best `left + right`. If a function on a tree calls another function on the same tree, look for this improvement."],
      c: ["warn","A walk through the tree inside a walk through the tree is O(n²) in the worst case. Return both answers at once."], bad: ["rec"], o: {"mem":{"l":"Counting twice","c":["chain with 1,000 nodes","height at each node: 500,500 visits","one pass: 1,000"],"hl":[2]}},
      f: [["rec","mem","bad","height at each node: 500,500 visits"]], note: "return -1 if left < 0 or right < 0 or abs(left - right) > 1 else 1 + max(left, right)", m: ["chain with 1,000 nodes","height at each node: 500,500 visits","one pass: 1,000"] },
    { tag: "THEORY", n: "Up or down?", h: "What do you return, and what do you pass on?", 
      p: ["Information can move in two directions. Upwards through the return value: height, sum, “is there a path?”. Downwards through a parameter: the depth so far, the sum from the root, the limits between which a value has to lie. Many solutions use both: for “is there a way from the root to a leaf with the sum 22?” you hand down what is left, and give back yes or no.",
          "A third way are variables outside, `nonlocal best`, for something that every node may improve. That is allowed, but put it inside a function, not into a global variable: otherwise the second call begins with the result of the first. The same trap in Python’s clothes: a list as a default value, `def paths(t, path=[])`. And if you hand down a path as one list, append before and `pop()` after the children, and store a copy, `path[:]`; otherwise all your results show the same, finally empty, list."],
      c: ["key","From below: return value. From above: parameter. Best of all nodes: `nonlocal` within a function."], on: ["rec"], o: {"mem":{"l":"Up or down?","c":["path list shared by all calls","result.append(path[:])","the copy stays, the original goes on changing"],"hl":[2]}},
      f: [["rec","mem","good","result.append(path[:])"]], note: "path.append(t.val); …; path.pop()", m: ["path list shared by all calls","result.append(path[:])","the copy stays, the original goes on changing"] },
    { tag: "PROBLEM", n: "Too deep", h: "What happens with a chain of 100,000 nodes?", 
      p: ["`RecursionError: maximum recursion depth exceeded`. Python allows about 1,000 nested calls, and a balanced tree never comes near this, but a chain does. In an interview this is the question after the solution: “what if the tree is very deep?”. The right answer is not `sys.setrecursionlimit(10**6)`. This moves the border but does not remove it, and depending on version and platform a very deep recursion can end the whole process.",
          "The safe answer is a stack of your own, whose size is limited only by the memory. For post-order tasks, such as the height, you go through the tree once in pre-order, note the nodes, and then calculate backwards: in this reversed order all children come before their parents. So a dictionary or a field with the results of the children is always filled in time. Say it, even if you write the recursive solution: “the depth is h, for a chain n, then I would use a stack”."],
      c: ["warn","Recursion on a tree is as deep as the tree. A chain with a few thousand nodes breaks it."], bad: ["stack"], o: {"mem":{"l":"Too deep","c":["chain with 100,000 nodes","recursion: RecursionError, own stack: fine","same time, other memory"],"hl":[2]}},
      f: [["stack","mem","bad","recursion: RecursionError, own stack: fine"]], note: "for node in reversed(preorder): h[node] = 1 + max(h.get(node.left, 0), h.get(node.right, 0))", m: ["chain with 100,000 nodes","recursion: RecursionError, own stack: fine","same time, other memory"] },
    { tag: "CASE", n: "The lowest common ancestor", h: "Where do the ways of two nodes meet?", 
      p: ["Given are two nodes `p` and `q`; you look for the deepest node that has both below it, where a node counts as below itself. Examples are the common folder of two files, or the common boss of two people. The recursive solution is surprisingly short. If the node is empty, or is `p` or `q`, return it. Otherwise ask left and right. If both sides bring something back, then this node is the meeting point. If only one does, pass its answer on upwards.",
          "Why is this right? The return value means “what I have found below: one of the two, their meeting point, or nothing”. The first node that gets an answer from both sides is the deepest one with both below it. If `p` itself lies above `q`, the search stops at `p` and that is right too. One assumption is in it: both really exist in the tree. If the nodes have a pointer to their parent, it is a different task: two ways to the root and their first common node, like two linked lists."],
      c: ["key","If left and right both bring something back, you are standing at the meeting point."], on: ["rec"], o: {"mem":{"l":"The lowest common ancestor","c":["left finds p, right finds q","both are not None","this node"],"hl":[2]}},
      f: [["rec","mem","good","both are not None"]], note: "return t if left and right else left or right", m: ["left finds p, right finds q","both are not None","this node"] },
    { tag: "CASE", n: "Save and rebuild", h: "How does a tree become a text and a tree again?", 
      p: ["One order alone is not enough: “1, 2” in pre-order may be a root with a left or with a right child. The gap has to be written down too. So write a sign for each empty place: `1 2 # # 3 # #`. When reading, take one token after the other with an iterator; the function takes its value, builds the left part, then the right one, and each part stops by itself at its own signs. Writing and reading have the same form.",
          "Without the signs you need two orders. Pre-order tells which value is the root, namely the first. In-order tells what stands left and right of it. With it you can divide and go on in both parts. Two hints for speed: a dictionary with the positions in the in-order list saves searching, and indices instead of slices save copying; both together turn O(n²) into O(n). The values must be different for this. In practice you take JSON, with nested dictionaries."],
      c: ["key","With signs for empty places one order is enough. Without them you need in-order plus one other."], on: ["stack"], o: {"mem":{"l":"Save and rebuild","c":["1 2 # # 3 # #","next(tokens), build left, build right","the same tree"],"hl":[2]}},
      f: [["stack","mem","good","next(tokens), build left, build right"]], note: "def build(): v = next(tokens); return None if v == \"#\" else Node(int(v), build(), build())", m: ["1 2 # # 3 # #","next(tokens), build left, build right","the same tree"] },
    { tag: "THEORY", n: "What does it cost?", h: "Time and memory of the walks", 
      p: ["Every walk visits each node once and does a constant amount of work there, so it costs O(n) time, no matter in which order. The difference is in the memory. Depth first needs as much as the tree is high, breadth first as much as it is wide. In a full tree with a million nodes this is 20 against 500,000. In a chain it is reversed: a million against one. If the task is about something near the root, breadth is the better choice, otherwise mostly depth.",
          "There is a walk with constant memory, by Morris: it temporarily bends empty right pointers back to the next node and repairs them afterwards. One should have heard of it, but it changes the tree while it runs, so it is dangerous if somebody else reads it. More important in Python: `yield from` through h levels costs O(n · h) in the end, since each value is handed through every level. For large trees a loop with a stack is clearly faster."],
      c: ["key","Time is always O(n). Memory: depth first the height, breadth first the width."], on: ["queue"], o: {"mem":{"l":"What does it cost?","c":["full tree, 1,000,000 nodes","depth first 20, breadth first 500,000","choose by the shape"],"hl":[2]}},
      f: [["queue","mem","good","depth first 20, breadth first 500,000"]], note: "DFS O(h) · BFS O(w) · Morris O(1), but it changes the tree for a while", m: ["full tree, 1,000,000 nodes","depth first 20, breadth first 500,000","choose by the shape"],
      table: [["Walk","Memory, full tree","Memory, chain"],["recursion, stack","O(log n)","O(n)"],["queue","O(n)","O(1)"]] },
    { tag: "INTERVIEW", n: "A task aloud", h: "“Is this tree symmetric?”", 
      p: ["Begin with questions: may it be empty, what may the values be, how deep? Then an example with a small drawing. Then the idea: “A tree is its own mirror image if left and right are mirror images of each other. So I need a function with two trees: both empty, yes; only one empty, no; otherwise the values are equal, and left-left fits right-right, and left-right fits right-left.” The step to a function with two nodes is the key here, and also for “same tree” and “subtree”.",
          "Then you write six lines, and test aloud: empty, one node, two equal children, two children only on the left. Then the costs: O(n) time, O(h) memory. And before anybody asks: “With a queue of pairs it works without recursion.” If you get stuck, go back to the three questions: what is the answer for the empty tree, what do I need from my children, how do I put it together? Speak while you think, for that is what is being judged."],
      c: ["key","Ask, draw, say the idea, write, test the empty tree, name the costs."], on: ["rec"], o: {"mem":{"l":"A task aloud","c":["mirror(l, r)","l.left with r.right, l.right with r.left","six lines"],"hl":[2]}},
      f: [["rec","mem","good","l.left with r.right, l.right with r.left"]], note: "return a.val == b.val and mirror(a.left, b.right) and mirror(a.right, b.left)", m: ["mirror(l, r)","l.left with r.right, l.right with r.left","six lines"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["A tree is empty, or it is a value with smaller trees. So a function on trees has the empty case, two calls and one line that combines. What comes from below is returned, what comes from above is a parameter. Pre-order for carrying down, in-order for sorted search trees, post-order for everything calculated from the parts.",
          "For levels take a `deque` and `len(queue)`. For deep trees take a stack of your own. If one walk calls another walk, return two answers at once. Say the costs: O(n) time, and as memory the height or the width. And always test four trees: the empty one, a single node, a chain to the left, and a chain to the right. Nearly every mistake shows itself in one of them."],
      c: ["key","Empty case, left, right, combine; a stack for depth, a queue for levels."], on: ["rec"], o: {"mem":{"l":"The rules","c":["a new task","what does an empty tree answer, what do I need from my children?","mostly five lines"],"hl":[2]}},
      f: [["rec","mem","good","what does an empty tree answer, what do I need from my children?"]], note: "test: None, one node, chain left, chain right", m: ["a new task","what does an empty tree answer, what do I need from my children?","mostly five lines"],
      table: [["Task","Tool"],["height, sum, balanced, diameter","post-order, return value"],["path from the root","parameter + `pop()`"],["per level, smallest depth","`deque`"],["common ancestor","both sides found something"]] },
  ],
  code: { title: 'PYTHON', name: "walks.py", src: `from collections import deque
from dataclasses import dataclass

@dataclass(eq=False)                                     # nodes are compared by identity
class Node:
    val: int
    left: "Node | None" = None
    right: "Node | None" = None

#        4
#      /   \\
#     2     6
#    / \\     \\
#   1   3     7
root = Node(4, Node(2, Node(1), Node(3)), Node(6, None, Node(7)))

def walk(t, order):
    if t:
        if order == "pre":
            yield t.val
        yield from walk(t.left, order)
        if order == "in":
            yield t.val
        yield from walk(t.right, order)
        if order == "post":
            yield t.val

def preorder(t):                                         # with a stack of our own
    stack, out = [t] if t else [], []
    while stack:
        node = stack.pop()
        out.append(node.val)
        stack.extend(c for c in (node.right, node.left) if c)        # right first!
    return out

def inorder(t):
    stack, node = [], t
    while stack or node:
        while node:                                      # as far left as possible
            stack.append(node)
            node = node.left
        node = stack.pop()
        yield node.val
        node = node.right

def levels(t):
    queue, out = deque([t] if t else []), []
    while queue:
        out.append([])
        for _ in range(len(queue)):                      # exactly this level
            node = queue.popleft()
            out[-1].append(node.val)
            queue.extend(c for c in (node.left, node.right) if c)
    return out

for order in ("pre", "in", "post"):
    print(f"{order:5}", *walk(root, order))
print("stack", *preorder(root), "|", *inorder(root))
print("levels", levels(root), "| from the right:", [level[-1] for level in levels(root)])
print("empty tree:", list(walk(None, "in")), preorder(None), list(inorder(None)), levels(None))`, out: `pre   4 2 1 3 6 7
in    1 2 3 4 6 7
post  1 3 2 7 6 4
stack 4 2 1 3 6 7 | 1 2 3 4 6 7
levels [[4], [2, 6], [1, 3, 7]] | from the right: [4, 6, 7]
empty tree: [] [] [] []
` },
  codes: [{ title: 'PYTHON', name: "one_pass.py", src: `from dataclasses import dataclass

@dataclass(eq=False)
class Node:
    val: int
    left: "Node | None" = None
    right: "Node | None" = None

visits = 0

def height(t):
    global visits                                        # only for counting
    visits += t is not None
    return 0 if t is None else 1 + max(height(t.left), height(t.right))

def balanced_slow(t):
    return t is None or (balanced_slow(t.left) and balanced_slow(t.right)
                         and abs(height(t.left) - height(t.right)) <= 1)

def shape(t):                                            # (height, balanced, diameter) in one pass
    if t is None:
        return 0, True, 0
    lh, lb, ld = shape(t.left)
    rh, rb, rd = shape(t.right)
    return 1 + max(lh, rh), lb and rb and abs(lh - rh) <= 1, max(ld, rd, lh + rh)

def full(n):
    return None if n == 0 else Node(n, full(n - 1), full(n - 1))

tree = full(10)                                          # 1023 nodes
print("slow:", balanced_slow(tree), "with", visits, "visits for 1023 nodes")
print("one pass (height, balanced, diameter):", shape(tree))

def lca(t, p, q):
    if t is None or t is p or t is q:
        return t
    left, right = lca(t.left, p, q), lca(t.right, p, q)
    return t if left and right else left or right

a, b, c = Node(1), Node(3), Node(7)
two = Node(2, a, b)
root = Node(4, two, Node(6, None, c))
print("common ancestors:", lca(root, a, b).val, lca(root, a, c).val, lca(root, two, b).val)

chain = None
for i in range(100_000):
    chain = Node(i, chain)
try:
    height(chain)
except RecursionError:
    print("chain: RecursionError")

def height_loop(t):
    order, stack, h = [], [t] if t else [], {None: 0}
    while stack:
        order.append(node := stack.pop())
        stack.extend(x for x in (node.left, node.right) if x)
    for node in reversed(order):                         # children always come before parents
        h[node] = 1 + max(h[node.left], h[node.right])
    return h[t]

print("chain with our own stack:", height_loop(chain), "| full tree:", height_loop(tree))
while chain:                                             # take the long chain apart gently
    chain = chain.left`, out: `slow: True with 8194 visits for 1023 nodes
one pass (height, balanced, diameter): (10, True, 18)
common ancestors: 2 4 2
chain: RecursionError
chain with our own stack: 100000 | full tree: 10
` }, { title: 'PYTHON', name: "save_and_paths.py", src: `class Node:
    def __init__(self, val, left=None, right=None):
        self.val, self.left, self.right = val, left, right

def save(t):
    return "#" if t is None else f"{t.val} {save(t.left)} {save(t.right)}"

def load(text):
    tokens = iter(text.split())
    def build():
        value = next(tokens)
        return None if value == "#" else Node(int(value), build(), build())
    return build()

def rebuild(pre, ino):                                   # from two orders, different values
    where, roots = {v: i for i, v in enumerate(ino)}, iter(pre)
    def build(lo, hi):
        if lo >= hi:
            return None
        value = next(roots)
        mid = where[value]
        return Node(value, build(lo, mid), build(mid + 1, hi))
    return build(0, len(ino))

def paths(t, target):                                    # root to leaf with this sum
    found, path = [], []
    def go(t, rest):
        if t is None:
            return
        path.append(t.val)
        if not t.left and not t.right and rest == t.val:
            found.append(path[:])                        # a copy!
        go(t.left, rest - t.val)
        go(t.right, rest - t.val)
        path.pop()
    go(t, target)
    return found

text = "5 4 11 7 # # 2 # # # 8 13 # # 4 5 # # 1 # #"
tree = load(text)
print("saved and loaded:", save(tree) == text)
print("two orders:", save(rebuild([4, 2, 1, 3, 6], [1, 2, 3, 4, 6])))
print("paths with sum 22:", paths(tree, 22))`, out: `saved and loaded: True
two orders: 4 2 1 # # 3 # # 6 # #
paths with sum 22: [[5, 4, 11, 2], [5, 8, 4, 5]]
` }],
  quiz: [["Which order gives the values of a binary search tree sorted?",["Pre-order","In-order","Level order"],1,"Left, node, right: everything smaller comes before, everything larger after."],["How do you take exactly one level from the queue?",["`for _ in range(len(queue))`","`while queue`","`queue.pop()`"],0,"At the beginning of a level exactly its nodes are in the queue."],["A test for “balanced” calls `height` at every node. What is better?",["A larger recursion limit","A list instead of a tree","One pass that returns height and balanced together"],2,"Otherwise every node is counted again by each of its ancestors, in a chain O(n²)."]],
  cheat: ["Pattern: `if t is None: return …`, then `l, r = f(t.left), f(t.right)`, then combine.","Pre (node, left, right): carry down. In: search tree sorted. Post: calculate from the parts.","Pre-order with a stack: push right first, then left. In-order: all the way left, pop, go right.","Levels: `deque`, `for _ in range(len(queue))`, `popleft()`.","Balanced, diameter: one pass that returns the height and more.","LCA: `return t if left and right else left or right`.","Paths: `append`, children, `pop()`; store `path[:]`.","Costs: O(n) time; memory: DFS height, BFS width. Chain → `RecursionError` → own stack."],
}),
/* == end trees-traversals == */
/* == bst-balanced == */
'bst-balanced': lesson({
  min: 30,
  learn: ["Say the rule of a search tree exactly, for whole subtrees","Search, insert and delete in O(h)","Validate a tree with limits instead of with the children","See why sorted input makes the tree useless","Explain balancing with one rotation","Choose between `dict`, `bisect` and `SortedList` in Python"],
  met: ["Input", "Operation", "Result"],
  boxes: [["rule","Order rule","branch","left smaller, right larger"],["ops","Operations","loop","one way down, O(h)"],["bal","Balance","scale","rotate, keep h small"],["py","In Python","box","dict, bisect, SortedList"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Order that stays alive", h: "When is a dictionary not enough?", 
      p: ["A `dict` answers “is 42 there?” in constant time. But ask it for the next larger key, for all keys between 10 and 20, or for the third smallest, and it has to look at everything, since hashing destroys the order. A sorted list answers all three with binary search. But inserting in the middle moves everything behind it. A binary search tree wants both: find like binary search, and insert without moving anything.",
          "This is the idea behind the indexes of databases, behind price lists on a stock exchange, and behind calendars that look for the next free time. Python has no such tree in its standard library, and the reason is interesting; we come to it at the end. In interviews it is asked all the same, since it shows in few lines whether somebody understands order, recursion and special cases. We build one, let it break, and look at how the professionals repair it."],
      c: ["key","A search tree is for questions about order: next larger, range, k-th smallest."], on: ["rule"], o: {"mem":{"l":"Order that stays alive","c":["“next key after 42?”","dict: look at all, search tree: one way down","O(n) against O(log n)"],"hl":[2]}},
      f: [["rule","mem","good","dict: look at all, search tree: one way down"]], note: "dict: O(1) for ==, O(n) for < and >", m: ["“next key after 42?”","dict: look at all, search tree: one way down","O(n) against O(log n)"] },
    { tag: "CONCEPT", n: "The rule", h: "What exactly must be smaller?", 
      p: ["For every node: all values in the left subtree are smaller, all values in the right subtree are larger. The important word is “all”. It is not enough that the left child is smaller. A 12 far down on the left side of a 10 breaks the rule, even if its own parent is 5 and 12 is properly on the right of it. Most wrong solutions for “is this a search tree?” come from this one word.",
          "From the rule follows everything else. In-order gives the values sorted. The smallest value is the node furthest to the left, the largest the one furthest to the right. And at each node you can rule out one complete side. What about equal values? Agree on it before you write: forbid them, count them in the node, or always put them on the right side. In this lesson each value occurs once, like the keys of a dictionary."],
      c: ["key","The whole left subtree is smaller, the whole right one larger. Not only the children."], on: ["rule"], o: {"mem":{"l":"The rule","c":["10, left 5, below it on the right 12","12 > 5 is fine, but 12 < 10 is not","not a search tree"],"hl":[2]}},
      f: [["rule","mem","good","12 > 5 is fine, but 12 < 10 is not"]], note: "max(left subtree) < node.val < min(right subtree)", m: ["10, left 5, below it on the right 12","12 > 5 is fine, but 12 < 10 is not","not a search tree"] },
    { tag: "SOLUTION", n: "Search and insert", h: "How do you find the place of a new value?", 
      p: ["Searching is one comparison per level: equal, found; smaller, go left; larger, go right; nothing there, not contained. It needs no recursion, because you never come back: `while node` is enough and needs no additional memory. Inserting is the same search. Where it ends at an empty place, exactly there the new value belongs. So a new node is always a leaf, and nothing else has to move.",
          "In recursive form there is an elegant pattern: the function returns the root of the changed subtree, and the caller hangs it back: `t.left = insert(t.left, v)`. With this the empty tree is no special case, since `insert(None, v)` simply returns a new node. The most common mistake is to forget the assignment or the `return t` at the end; then parts of the tree disappear without any error message. The same pattern carries deletion as well."],
      c: ["key","`t.left = insert(t.left, v)` and `return t`. A new value always becomes a leaf."], on: ["ops"], o: {"mem":{"l":"Search and insert","c":["insert 7 into 4, 2, 6","7 > 4 right, 7 > 6 right, empty","a leaf under 6"],"hl":[2]}},
      f: [["ops","mem","good","7 > 4 right, 7 > 6 right, empty"]], note: "node = node.left if v < node.val else node.right", m: ["insert 7 into 4, 2, 6","7 > 4 right, 7 > 6 right, empty","a leaf under 6"] },
    { tag: "CASE", n: "Delete", h: "What takes the place of a node with two children?", 
      p: ["There are three cases. A leaf simply disappears. With one child, this child takes the place. With two children you need a value that is larger than everything on the left and smaller than everything on the right. There are exactly two such values: the largest on the left and the smallest on the right, the successor. You copy the successor into the node, and then delete the successor in the right subtree, where it certainly has no left child.",
          "The code becomes short with the pattern from the last step. Find the node on the way down; if one side is missing, return the other one, which covers leaf and one child together. Otherwise look for the smallest on the right, copy its value, and set `t.right = delete(t.right, t.val)`. In an interview explain the three cases first, with a small drawing, and then write. That alone is half of the points, because most people begin to write and forget the third case."],
      c: ["key","One side empty: return the other. Both there: take the smallest from the right."], on: ["ops"], o: {"mem":{"l":"Delete","c":["delete 4 from 2, 4, 6, 5, 7","successor is 5, copy it, delete it on the right","order is kept"],"hl":[2]}},
      f: [["ops","mem","good","successor is 5, copy it, delete it on the right"]], note: "if not t.left: return t.right; if not t.right: return t.left", m: ["delete 4 from 2, 4, 6, 5, 7","successor is 5, copy it, delete it on the right","order is kept"],
      table: [["Children","What happens"],["0","place becomes empty"],["1","the child moves up"],["2","copy the successor, delete it on the right"]] },
    { tag: "PROBLEM", n: "The wrong test", h: "Why is comparing with the children not enough?", 
      p: ["“Is this tree a search tree?” is the most popular question about them. The obvious answer checks at each node that the left child is smaller and the right one larger. It passes nearly all examples, and is wrong: 10 with 5 on the left, and 12 on the right of 5. Every parent agrees with its children, but 12 stands on the left side of 10. A search for 12 would go to the right at 10 and never find it.",
          "The right answer hands limits down. The root may be anything. Whoever goes left gets the value of the node as a new upper limit; whoever goes right gets it as a new lower limit. Each value must lie strictly between its limits. As starting limits take `None` or minus and plus infinity. The second right answer is in-order: go through the tree and check that each value is larger than the one before. Both are O(n), and both stop early."],
      c: ["warn","“Left child smaller, right child larger” at every node does not make a search tree."], bad: ["rule"], o: {"mem":{"l":"The wrong test","c":["12 below 5 below 10","limits at this place: 5 < x < 10","12 is outside: False"],"hl":[2]}},
      f: [["rule","mem","bad","limits at this place: 5 < x < 10"]], note: "def ok(t, lo=-inf, hi=inf): return t is None or lo < t.val < hi and ok(t.left, lo, t.val) and ok(t.right, t.val, hi)", m: ["12 below 5 below 10","limits at this place: 5 < x < 10","12 is outside: False"] },
    { tag: "CONCEPT", n: "Questions about order", h: "How do you find the next larger one, and the k-th smallest?", 
      p: ["The next larger value, the ceiling, is found on one way down. At each node: is it larger than what I am looking for, then remember it as the best so far and go left, since there could be a better one. Otherwise go right. At the end the remembered one is the answer. The next smaller is the mirror image. This is binary search on a tree, with the same idea as `bisect`: note a candidate, go on on the better side.",
          "For a range go through the tree in-order, but leave out sides that cannot contain anything: left only if the node is larger than the lower limit, right only if it is smaller than the upper one. That costs O(h + number of hits). For the k-th smallest, go in-order and stop after k values. If this is asked often, each node stores the size of its subtree. Then you know at each node how many are on the left, and go straight down."],
      c: ["key","Note a candidate and go on where a better one could be."], on: ["ops"], o: {"mem":{"l":"Questions about order","c":["ceiling of 5 in 2, 4, 6, 7","4 is too small: right; 6 fits: note, go left; empty","6"],"hl":[2]}},
      f: [["ops","mem","good","4 is too small: right; 6 fits: note, go left; empty"]], note: "if node.val >= x: best = node.val; node = node.left", m: ["ceiling of 5 in 2, 4, 6, 7","4 is too small: right; 6 fits: note, go left; empty","6"] },
    { tag: "PROBLEM", n: "Sorted input", h: "What happens if the values arrive in order?", 
      p: ["Insert 1, 2, 3, 4, 5. Each new value is the largest, so it always goes to the right. The result is no tree but a chain, a linked list with additional work. Search costs O(n), and building it up O(n²). And sorted input is not a rare accident: order numbers, timestamps, names from a sorted file. Exactly the data from practice is the worst case.",
          "In random order the tree is good by itself: the average depth grows only like 1.39 · log₂ n, so with 1,000 values a search needs about 12 steps on average instead of 500. But you cannot rely on it, and somebody could even choose the order on purpose to make your service slow. If you know all values beforehand, sort them and take the middle as the root, then the same in both halves; this gives a perfect tree. If they arrive one by one, the tree has to repair itself."],
      c: ["warn","Sorted input turns a simple search tree into a chain: O(n) per operation."], bad: ["bal"], o: {"mem":{"l":"Sorted input","c":["1,000 sorted values","height 1,000","shuffled: about 20"],"hl":[2]}},
      f: [["bal","mem","bad","height 1,000"]], note: "def build(a): m = len(a) // 2; return Node(a[m], build(a[:m]), build(a[m+1:])) if a else None", m: ["1,000 sorted values","height 1,000","shuffled: about 20"] },
    { tag: "CONCEPT", n: "The rotation", h: "How does a tree become flatter without losing the order?", 
      p: ["Take 1 with 2 on the right, and 3 on the right of that. Lift 2 up: 1 becomes its left child, 3 stays its right one. The order is the same as before, 1 2 3, but the height is one less. This is a left rotation. And if 2 already had a left child? Its values lie between 1 and 2, so it becomes the right child of 1. Three pointers change, no more, so it costs O(1), no matter how large the subtrees are.",
          "In-order is the same before and after; that is the proof that a rotation never breaks the rule. All self-balancing trees are built from this one step. They differ only in when they do it. If the heavy side bends inwards, for instance 1, 3, 2, one rotation is not enough: first turn the lower one, so that the chain is straight, then the upper one. This is the double rotation, and there are four cases in total: left-left, right-right, left-right, right-left."],
      c: ["key","A rotation changes three pointers and the height, but not the order."], on: ["bal"], o: {"mem":{"l":"The rotation","c":["1 → 2 → 3","lift 2 up","2 with 1 and 3: height 2 instead of 3"],"hl":[2]}},
      f: [["bal","mem","good","lift 2 up"]], note: "r = t.right; t.right, r.left = r.left, t; return r", m: ["1 → 2 → 3","lift 2 up","2 with 1 and 3: height 2 instead of 3"] },
    { tag: "THEORY", n: "AVL and red-black", h: "When do trees repair themselves?", 
      p: ["An AVL tree stores the height in every node. After each insertion or deletion you check on the way back whether left and right differ by more than one, and rotate if so. It stays very flat: at most about 1.44 · log₂ n. A red-black tree is less strict. It colours the nodes and guarantees only that the longest way is at most twice as long as the shortest one. In return it rotates less often, which is good if there are many changes.",
          "Java’s `TreeMap` and `std::map` in C++ are usually red-black trees. Databases use B-trees: nodes with hundreds of keys, since one read from the disk brings a whole page, and then three or four levels are enough for millions of rows. In an interview nobody expects the full code of a red-black tree. What is expected: why balancing is needed, what a rotation does, and that all of this guarantees O(log n) even in the worst case."],
      c: ["key","AVL: flat, more rotations. Red-black: looser, fewer. B-tree: very wide, for disks."], on: ["bal"], o: {"mem":{"l":"AVL and red-black","c":["heights left 3, right 1","difference 2: rotate","difference at most 1 again"],"hl":[2]}},
      f: [["bal","mem","good","difference 2: rotate"]], note: "balance = height(t.left) - height(t.right) · rotate if abs(balance) > 1", m: ["heights left 3, right 1","difference 2: rotate","difference at most 1 again"],
      table: [["Tree","Idea","Used in"],["AVL","heights differ by at most 1","much reading"],["red-black","longest way ≤ 2 × shortest","TreeMap, std::map"],["B-tree","many keys per node","database indexes"]] },
    { tag: "THEORY", n: "Why Python has none", h: "What do you use instead?", 
      p: ["In Python every node is an object of its own, somewhere in memory, and each comparison a call through the interpreter. A list, on the other hand, holds its pointers side by side, and moving them is one fast copy in C. So `bisect.insort` into a list with ten thousand entries is quicker than a tree written in Python, although on paper it is O(n). Only for very long lists does the moving win against you.",
          "The package `sortedcontainers` uses exactly this: a list of short lists, each up to about two thousand long. Inserting moves only within one short list. It is written in pure Python, and its author measured it as competitive with tree modules written in C. So for work: a `dict` for equality, `sorted()` once if the data no longer changes, `bisect` for smaller sorted lists, `SortedList` or `SortedDict` for much that changes, and a heap if you only ever need the smallest one."],
      c: ["key","Do not write a tree for production in Python. Say so, and still be able to write one."], on: ["py"], o: {"mem":{"l":"Why Python has none","c":["sorted and changing","list + bisect, or SortedList","no node objects"],"hl":[2]}},
      f: [["py","mem","good","list + bisect, or SortedList"]], note: "from sortedcontainers import SortedList · bisect.insort(a, x)", m: ["sorted and changing","list + bisect, or SortedList","no node objects"],
      table: [["Need","Take"],["is it there?","`dict`, `set`"],["only the smallest","`heapq`"],["sorted, small or rarely changed","list + `bisect`"],["sorted, large, changing","`SortedList`, `SortedDict`"]] },
    { tag: "CASE", n: "Common ancestor again", h: "How does the order make old tasks easier?", 
      p: ["In a normal tree the lowest common ancestor needs a walk through everything. In a search tree the order shows the way. If both values are smaller than the node, both are on the left: go left. If both are larger, go right. Otherwise the ways part here, or one of the two is this node itself: found. A loop with two comparisons, O(h) time, and no memory at all.",
          "So the first question for every task about a search tree is: what does the order save me here? Two values with the sum k: two pointers, one from the smallest upwards, one from the largest downwards, each an in-order walk. The smallest difference between any two values: only neighbours in the in-order sequence can be it. Sorted list to tree: middle as root. If your solution would work just the same on an unordered tree, you have probably missed something, and the interviewer will ask about it."],
      c: ["key","Always ask what the order allows you to leave out."], on: ["ops"], o: {"mem":{"l":"Common ancestor again","c":["1 and 3 in the tree with root 4","both smaller: left; at 2 they part","2"],"hl":[2]}},
      f: [["ops","mem","good","both smaller: left; at 2 they part"]], note: "while not lo <= node.val <= hi: node = node.left if hi < node.val else node.right", m: ["1 and 3 in the tree with root 4","both smaller: left; at 2 they part","2"] },
    { tag: "CASE", n: "In real work", h: "Where do you meet search trees without writing them?", 
      p: ["Each index in a database is an ordered tree, mostly a B-tree. This explains things that look like magic otherwise: why `WHERE price BETWEEN 10 AND 20` and `ORDER BY price` can use the same index, why `LIKE 'ab%'` can be fast but `'%ab'` cannot, and why an index over (country, city) does not help for a search only by city. In each case the question is whether the hits stand side by side in the order.",
          "In Python code it is mostly small structures: price levels (“up to 100 pieces this price”), shifts, IP ranges, versions. For these a sorted list and `bisect` are right: `bisect_right(limits, x) - 1` gives the interval in which x lies. And consistent hashing, with which caches distribute their keys over servers, is nothing but the search for the next larger point on a ring: the ceiling again, this time on a list."],
      c: ["key","A database index is an ordered tree: whatever stands side by side in the order is fast."], on: ["py"], o: {"mem":{"l":"In real work","c":["price for 250 pieces, limits 1, 100, 500","bisect_right gives 2, minus 1","level 1: from 100"],"hl":[2]}},
      f: [["py","mem","good","bisect_right gives 2, minus 1"]], note: "i = bisect.bisect_right(limits, x) - 1", m: ["price for 250 pieces, limits 1, 100, 500","bisect_right gives 2, minus 1","level 1: from 100"] },
    { tag: "INTERVIEW", n: "A task aloud", h: "“Check whether this is a valid search tree.”", 
      p: ["“May values be equal? I assume no. The tempting answer compares each node with its children; this is not enough, and here is a counterexample: 10, 5, 12. The rule is about whole subtrees. So I hand down a lower and an upper limit. At the left child the upper limit becomes my value, at the right child the lower one.” Then you write three lines, and say: O(n) time, O(h) memory for the calls.",
          "Then comes the follow-up: “Another way?” In-order must be strictly increasing; I remember only the previous value. “And if the tree is very deep?” In-order with a stack of my own. “Would you use such a tree in Python?” No: `bisect` or `sortedcontainers`, and here is why. Someone who names the counterexample themselves before being asked makes the best impression: it shows they have understood the rule and not learned the solution by heart."],
      c: ["key","Name the counterexample first, then the limits, then the costs, then the second way."], on: ["rule"], o: {"mem":{"l":"A task aloud","c":["“left smaller, right larger?”","10, 5, 12","“for whole subtrees: limits”"],"hl":[2]}},
      f: [["rule","mem","good","10, 5, 12"]], note: "prev = -inf; for v in inorder(t): if v <= prev: return False; prev = v", m: ["“left smaller, right larger?”","10, 5, 12","“for whole subtrees: limits”"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["Left subtree smaller, right subtree larger, at each node and for everything below it. Search, insert, delete, next larger: one way from top to bottom, O(h). Write changes with the pattern `t.left = f(t.left)` and `return t`. When deleting with two children, the smallest one from the right moves up. Validate with limits or with in-order.",
          "The height decides everything. Sorted input makes a chain; rotations keep the tree flat without changing the order. AVL, red-black and B-trees are three answers to the question when to repair. In Python you take a `dict` for equality, a heap for the smallest one, `bisect` or `SortedList` for order. And in the database you use such a tree each day, as an index."],
      c: ["key","Order rule for whole subtrees; everything costs O(h); balancing keeps h at log n."], on: ["rule"], o: {"mem":{"l":"The rules","c":["tasks with “next”, “between”, “k-th”","think of order","tree, bisect, index"],"hl":[2]}},
      f: [["rule","mem","good","think of order"]], note: "test: empty, one node, sorted input, 10-5-12", m: ["tasks with “next”, “between”, “k-th”","think of order","tree, bisect, index"],
      table: [["Operation","Balanced","Chain"],["search, insert, delete","O(log n)","O(n)"],["smallest, next larger","O(log n)","O(n)"],["in-order","O(n)","O(n)"]] },
  ],
  code: { title: 'PYTHON', name: "search_tree.py", src: `from math import inf

class Node:
    def __init__(self, val, left=None, right=None):
        self.val, self.left, self.right = val, left, right

def insert(t, v):
    if t is None:
        return Node(v)
    if v < t.val:
        t.left = insert(t.left, v)
    elif v > t.val:
        t.right = insert(t.right, v)
    return t                                    # never forget this line

def delete(t, v):
    if t is None:
        return None
    if v < t.val:
        t.left = delete(t.left, v)
    elif v > t.val:
        t.right = delete(t.right, v)
    elif not t.left or not t.right:
        return t.left or t.right                # leaf or one child
    else:
        s = t.right
        while s.left:
            s = s.left                          # smallest on the right
        t.val = s.val
        t.right = delete(t.right, s.val)
    return t

def inorder(t):
    return inorder(t.left) + [t.val] + inorder(t.right) if t else []

def ceiling(t, x):
    best = None
    while t:
        if t.val >= x:
            best, t = t.val, t.left             # fits, but maybe there is a better one
        else:
            t = t.right
    return best

def between(t, lo, hi):
    if t:
        if t.val > lo:
            yield from between(t.left, lo, hi)
        if lo <= t.val <= hi:
            yield t.val
        if t.val < hi:
            yield from between(t.right, lo, hi)

root = None
for v in [40, 20, 60, 10, 30, 50, 70, 55]:
    root = insert(root, v)
print("sorted:", inorder(root))
print("ceiling of 45, 60, 71:", ceiling(root, 45), ceiling(root, 60), ceiling(root, 71))
print("between 25 and 55:", list(between(root, 25, 55)))
for v in (10, 60, 40, 99):                      # leaf, two children, root, not there
    root = delete(root, v)
    print(f"without {v}:", inorder(root), "root", root.val)

def children_only(t):                           # the tempting, wrong test
    return t is None or ((not t.left or t.left.val < t.val) and (not t.right or t.right.val > t.val)
                         and children_only(t.left) and children_only(t.right))

def valid(t, lo=-inf, hi=inf):
    return t is None or (lo < t.val < hi and valid(t.left, lo, t.val) and valid(t.right, t.val, hi))

trap = Node(10, Node(5, None, Node(12)), Node(15))
print("trap: children only", children_only(trap), "| with limits", valid(trap), "| in-order", inorder(trap))`, out: `sorted: [10, 20, 30, 40, 50, 55, 60, 70]
ceiling of 45, 60, 71: 50 60 None
between 25 and 55: [30, 40, 50, 55]
without 10: [20, 30, 40, 50, 55, 60, 70] root 40
without 60: [20, 30, 40, 50, 55, 70] root 40
without 40: [20, 30, 50, 55, 70] root 50
without 99: [20, 30, 50, 55, 70] root 50
trap: children only True | with limits False | in-order [5, 12, 10, 15]
` },
  codes: [{ title: 'PYTHON', name: "avl.py", src: `import random

class Node:
    __slots__ = "val", "left", "right", "h"
    def __init__(self, val):
        self.val, self.left, self.right, self.h = val, None, None, 1

def h(t):
    return t.h if t else 0

def fix(t):
    t.h = 1 + max(h(t.left), h(t.right))
    return t

def rotate_left(t):
    r = t.right
    t.right, r.left = r.left, t                 # the middle part changes its parent
    fix(t)
    return fix(r)

def rotate_right(t):
    l = t.left
    t.left, l.right = l.right, t
    fix(t)
    return fix(l)

def insert(t, v, balance=True):
    if t is None:
        return Node(v)
    if v < t.val:
        t.left = insert(t.left, v, balance)
    elif v > t.val:
        t.right = insert(t.right, v, balance)
    fix(t)
    if not balance:
        return t
    diff = h(t.left) - h(t.right)
    if diff > 1:
        if h(t.left.left) < h(t.left.right):    # bent inwards: straighten first
            t.left = rotate_left(t.left)
        return rotate_right(t)
    if diff < -1:
        if h(t.right.right) < h(t.right.left):
            t.right = rotate_right(t.right)
        return rotate_left(t)
    return t

def show(t):
    return f"({show(t.left)}{t.val}{show(t.right)})" if t else ""

def build(values, balance):
    t = None
    for v in values:
        t = insert(t, v, balance)
    return t

print("1 2 3 without:", show(build([1, 2, 3], False)))
print("1 2 3 with:   ", show(build([1, 2, 3], True)))
print("1 3 2 with:   ", show(build([1, 3, 2], True)), "double rotation")
random.seed(1)
shuffled = random.sample(range(500), 500)
print("500 values      simple  AVL")
print("sorted      ", f"{h(build(range(500), False)):8}{h(build(range(500), True)):5}")
print("shuffled    ", f"{h(build(shuffled, False)):8}{h(build(shuffled, True)):5}")`, out: `1 2 3 without: (1(2(3)))
1 2 3 with:    ((1)2(3))
1 3 2 with:    ((1)2(3)) double rotation
500 values      simple  AVL
sorted            500    9
shuffled           17   10
` }, { title: 'PYTHON', name: "in_python.py", src: `from bisect import bisect_left, bisect_right, insort

limits, prices = [1, 100, 500], [9.90, 8.50, 7.20]       # from this number of pieces on
def price(n):
    return prices[bisect_right(limits, n) - 1]
print("price per piece:", {n: price(n) for n in (1, 99, 100, 250, 500)})

shifts = []
for start in (14, 6, 22, 10):
    insort(shifts, start)
print("sorted all the time:", shifts)
print("next after 11:", shifts[bisect_right(shifts, 11)], "| last before 11:", shifts[bisect_left(shifts, 11) - 1])
print("between 8 and 15:", shifts[bisect_left(shifts, 8):bisect_right(shifts, 15)])

class Ring:                                              # consistent hashing: ceiling on a ring
    def __init__(self, points):
        self.points = sorted(points)                     # (position, server)
    def server(self, pos):
        i = bisect_left(self.points, (pos,))
        return self.points[i % len(self.points)][1]      # behind the last one: back to the first
ring = Ring([(10, "a"), (40, "b"), (80, "c")])
print("ring:", {p: ring.server(p) for p in (5, 10, 11, 60, 95)})`, out: `price per piece: {1: 9.9, 99: 9.9, 100: 8.5, 250: 8.5, 500: 7.2}
sorted all the time: [6, 10, 14, 22]
next after 11: 14 | last before 11: 10
between 8 and 15: [10, 14]
ring: {5: 'a', 10: 'a', 11: 'b', 60: 'c', 95: 'a'}
` }, { title: 'PYTHON', name: "sorted_list.py", lib: "sortedcontainers", src: `from sortedcontainers import SortedDict, SortedList

s = SortedList([30, 10, 20])
s.add(15)
s.remove(30)
print(s, "| smallest", s[0], "| third", s[2], "| how many below 18:", s.bisect_left(18))
print("between 12 and 20:", list(s.irange(12, 20)))

book = SortedDict({101: "order A", 99: "order B", 103: "order C"})
print("best price:", book.peekitem(0), "| from 100 on:", list(book.irange(100)))`, out: `SortedList([10, 15, 20]) | smallest 10 | third 20 | how many below 18: 2
between 12 and 20: [15, 20]
best price: (99, 'order B') | from 100 on: [101, 103]
` }],
  quiz: [["Root 10, left child 5, and 5 has 12 as its right child. Is this a search tree?",["Yes, every parent fits its children","No, 12 stands in the left subtree of 10","Only if it is balanced"],1,"The rule is about whole subtrees. A search for 12 goes right at 10 and never finds it."],["What does a rotation change?",["Height and three pointers, not the in-order sequence","The values in the nodes","The order of the values"],0,"That is why it can be used at any time to make the tree flatter."],["You need a sorted collection in Python that changes often. What do you take?",["A red-black tree of your own","`dict` with `sorted()` before each access","`SortedList` from sortedcontainers, or `bisect` on a small list"],2,"Lists keep their pointers side by side. Node objects in pure Python are slow."]],
  cheat: ["Rule: whole left subtree < node < whole right subtree. In-order is sorted.","Insert: `t.left = insert(t.left, v)`, then `return t`. New values are leaves.","Delete with two children: copy the smallest from the right, delete it there.","Validate: hand down limits `lo < val < hi`, or check that in-order is strictly increasing.","Next larger: if `val >= x`, note it and go left, otherwise go right.","Everything costs O(h). Sorted input: chain, h = n. Balanced: h = log n.","Rotation: `r = t.right; t.right, r.left = r.left, t`. AVL, red-black and B-tree use it or split nodes.","Python: `dict` (equal), `heapq` (smallest), `bisect` (small, sorted), `SortedList` (large, changing)."],
}),
/* == end bst-balanced == */
/* == heaps-topk == */
'heaps-topk': lesson({
  min: 28,
  learn: ["Explain the heap as a list with one weak rule","Use `heapq` without surprises: min-heap, tuples, ties","Find the k largest with a heap of size k","Merge sorted streams without loading them","Keep a running median with two heaps","Know when sorting or `Counter` is simpler"],
  met: ["Input", "Operation", "Result"],
  boxes: [["heap","Heap","layers","parent ≤ children"],["topk","Top K","trend","a small heap is enough"],["merge","Merging","branch","always the smallest head"],["two","Two heaps","scale","median in the middle"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Only the smallest one counts", h: "When do you not need everything sorted?", 
      p: ["A hospital does not sort its waiting room; it only needs to know who is next. New patients arrive at any time, some of them urgent. The same with tasks in a scheduler, with events in a simulation, with the nearest node in a route planner. The question is always “which one is the smallest now?”, and between two questions the collection changes. Sorting again each time would be work for an order that nobody looks at.",
          "For this there is the heap. It gives the smallest in constant time, and takes in or gives out one element in O(log n). It is a normal list with one weak rule, and that is why it is so quick. Python has it in the module `heapq`. In interviews it hides behind words such as “the k largest”, “the k most frequent”, “merge k lists”, “median of a stream”, and “the next free room”. If you see such words, think of a heap first."],
      c: ["key","A heap answers “which one is the smallest?”, again and again, while things change."], on: ["heap"], o: {"mem":{"l":"Only the smallest one counts","c":["many changes, only the smallest wanted","heap instead of sorting","O(log n) per change"],"hl":[2]}},
      f: [["heap","mem","good","heap instead of sorting"]], note: "import heapq", m: ["many changes, only the smallest wanted","heap instead of sorting","O(log n) per change"] },
    { tag: "CONCEPT", n: "One weak rule", h: "How is a tree hidden in a list?", 
      p: ["The rule: each parent is less than or equal to its children. Nothing more. Left and right have no order between them, and so the list looks unsorted. But the smallest must be right at the top, because everything else has something above it that is not larger. Compared with a search tree this is much less order, and less order means less work to keep it.",
          "The tree needs no nodes and no pointers. It is filled level by level without gaps, and so it can lie in a list: the children of index `i` stand at `2*i + 1` and `2*i + 2`, the parent at `(i - 1) // 2`. As there are no gaps, the height is always log n; sorted input can do nothing bad here. A common misunderstanding: `heap[1]` is not the second smallest. This one is at index 1 or 2, and the third smallest may be further below."],
      c: ["key","Parent ≤ children, that is all. Only `heap[0]` is certain."], on: ["heap"], o: {"mem":{"l":"One weak rule","c":["[1, 3, 2, 7, 4]","index 0 has children at 1 and 2","1 ≤ 3 and 1 ≤ 2"],"hl":[2]}},
      f: [["heap","mem","good","index 0 has children at 1 and 2"]], note: "children 2*i+1, 2*i+2 · parent (i-1)//2", m: ["[1, 3, 2, 7, 4]","index 0 has children at 1 and 2","1 ≤ 3 and 1 ≤ 2"] },
    { tag: "SOLUTION", n: "Push and pop", h: "How does the heap repair itself?", 
      p: ["Push: put the new one at the end of the list, and as long as it is smaller than its parent, swap the two. It climbs up, at most one step per level. Pop: the first one is the answer. The last one of the list is put in its place, and it now sinks, always swapping with the smaller of its two children, until it fits. Both go along one way, and so both cost O(log n).",
          "Building a heap from a complete list is cheaper than n single pushes: `heapify` goes from the middle backwards to the front and lets each one sink. As half of all elements are leaves and have nowhere to sink to, and a quarter have only one step, it adds up to O(n). This is a popular question. And two combined operations save work: `heappushpop` first pushes, then pops; `heapreplace` first pops, then pushes. With a full heap of size k they need only one repair."],
      c: ["key","Push climbs, pop sinks: one way, O(log n). `heapify` is O(n)."], on: ["heap"], o: {"mem":{"l":"Push and pop","c":["push 0 into [1, 3, 2]","at the end, then swaps with 3, then with 1","[0, 1, 2, 3]"],"hl":[2]}},
      f: [["heap","mem","good","at the end, then swaps with 3, then with 1"]], note: "heapify(a) · heappush(a, x) · heappop(a) · heappushpop(a, x) · a[0]", m: ["push 0 into [1, 3, 2]","at the end, then swaps with 3, then with 1","[0, 1, 2, 3]"],
      table: [["Operation","Cost"],["`a[0]`","O(1)"],["`heappush`, `heappop`","O(log n)"],["`heapify`","O(n)"],["search any element","O(n)"]] },
    { tag: "PROBLEM", n: "Tuples and ties", h: "Why does the heap suddenly raise a TypeError?", 
      p: ["For priorities you put tuples on it: `(priority, task)`. Tuples are compared from left to right, so the priority decides. But if two priorities are equal, Python compares the tasks, and two dictionaries or two objects without `<` give `TypeError: '<' not supported`. In a test with different priorities nothing happens; it breaks on the day when two are equal for the first time.",
          "The remedy is a counter in the middle: `(priority, next(counter), task)`. The number is never equal, so the third part is never compared. As a gift you get a fair order: with equal priority, whoever came first is served first. The alternative is a dataclass with `order=True` and `field(compare=False)` for the task. Both are standard answers in an interview. Never change the priority of an element that already lies on the heap: the rule breaks silently, and the wrong one comes out at some point."],
      c: ["warn","`(priority, task)` works until two priorities are equal. Put a counter between them."], bad: ["heap"], o: {"mem":{"l":"Tuples and ties","c":["(2, {…}) and (2, {…})","2 == 2, so compare the dicts","TypeError"],"hl":[2]}},
      f: [["heap","mem","bad","2 == 2, so compare the dicts"]], note: "heappush(heap, (prio, next(counter), task))", m: ["(2, {…}) and (2, {…})","2 == 2, so compare the dicts","TypeError"] },
    { tag: "CASE", n: "The k largest", h: "Why does a min-heap find the largest?", 
      p: ["A million values, the ten largest are wanted. Sorting costs O(n log n) and needs all values in memory. Better: keep a heap with exactly ten elements, the best so far. On its top lies the smallest of the ten, the weakest of the winners. Each new value is compared only with it. Is it not larger, forget it; is it larger, it throws the weakest out. For the k largest you therefore need a min-heap, which confuses many at first.",
          "That is O(n log k) time and only O(k) memory, so it also works for a stream that never ends. In practice it is even better, since most values are rejected at once by a single comparison. For a list in memory it is ready made: `heapq.nlargest(k, data, key=...)`. The rule of thumb: k = 1, take `max`; k small, take `nlargest`; k near n, simply sort. The k-th largest value is then the top of the heap."],
      c: ["key","k largest: a min-heap of size k. On top lies the weakest one of the best."], on: ["topk"], o: {"mem":{"l":"The k largest","c":["heap [5, 8, 9], new: 7","7 > 5: heapreplace","heap [7, 8, 9]"],"hl":[2]}},
      f: [["topk","mem","good","7 > 5: heapreplace"]], note: "if len(h) < k: heappush(h, x) elif x > h[0]: heapreplace(h, x)", m: ["heap [5, 8, 9], new: 7","7 > 5: heapreplace","heap [7, 8, 9]"] },
    { tag: "CASE", n: "The most frequent ones", h: "How do you find the k most frequent words?", 
      p: ["Two steps: count with a dictionary, then choose the k largest by number. `Counter(words).most_common(k)` does exactly this, and uses `heapq.nlargest` inside for small k. In an interview write this line first, since it is what you would use at work, and then say what is behind it: counting costs O(n), choosing costs O(m log k), with m different words.",
          "Then comes “without log?”. The number of occurrences is at most n, so you can sort into buckets: a list of lists, index is the number, and you read it from behind until you have k. This is O(n). And what about ties? “With equal frequency alphabetically” needs the key `(-count, word)` and the k smallest, not the largest; with `nlargest` the alphabet would be the wrong way round. For numbers you can turn the order by a minus sign, for text you cannot, and that is why one builds the key so that smaller is always better."],
      c: ["key","Count, then choose. Build the key so that smaller is better: `(-count, word)`."], on: ["topk"], o: {"mem":{"l":"The most frequent ones","c":["“b a b c a” with k = 2","a: 2, b: 2, c: 1","a, b: equal, so alphabetically"],"hl":[2]}},
      f: [["topk","mem","good","a: 2, b: 2, c: 1"]], note: "heapq.nsmallest(k, count, key=lambda w: (-count[w], w))", m: ["“b a b c a” with k = 2","a: 2, b: 2, c: 1","a, b: equal, so alphabetically"] },
    { tag: "CONCEPT", n: "Merging streams", h: "How do you merge files that do not fit into memory?", 
      p: ["Three sorted lists shall become one. The smallest of all must be the head of one of the lists, so you compare only the heads. With k lists put the k heads on a heap; take the smallest, note it, and push the next one from the same list. In the heap there are never more than k elements. For n elements in total that is O(n log k), against O(n · k) if you search through all heads each time.",
          "`heapq.merge(*streams)` does this lazily: it takes iterators and gives an iterator, so it also works with files of many gigabytes. This is how external sorting works: read as much as fits into memory, sort it, write it to a file, and at the end merge all files. Databases sort large results in the same way. The input must really be sorted, though. `merge` does not check it, and silently gives an unsorted result if it is not."],
      c: ["key","The smallest of all is always one of the heads. So the heap holds k elements, not n."], on: ["merge"], o: {"mem":{"l":"Merging streams","c":["[1, 4], [2, 9], [3]","heap 1, 2, 3: take 1, push 4","then 2, 3, 4, 9"],"hl":[2]}},
      f: [["merge","mem","good","heap 1, 2, 3: take 1, push 4"]], note: "for line in heapq.merge(*map(open, parts)): …", m: ["[1, 4], [2, 9], [3]","heap 1, 2, 3: take 1, push 4","then 2, 3, 4, 9"] },
    { tag: "CASE", n: "The running median", h: "How do you keep the middle of a stream?", 
      p: ["After each new number the median is wanted. Sorting each time is too slow, and inserting into a sorted list moves elements. The trick: only the middle interests you, so cut the numbers in two halves. The lower half lies in a max-heap, so that its largest is on top; the upper half in a min-heap with its smallest on top. The median is one of the two tops, or their average.",
          "Keep two rules: everything below is at most as large as everything above, and the sizes differ by at most one. A short way that never goes wrong: push the new number below, move the largest from there up, and if the upper one is now larger, move its smallest back down. So each number passes both halves and lands on the right side. Each step costs O(log n), the median itself O(1). Two heaps with their tops against each other help whenever you need a border in the middle."],
      c: ["key","The lower half as a max-heap, the upper one as a min-heap. The middle lies at the tops."], on: ["two"], o: {"mem":{"l":"The running median","c":["low [2, 1], high [5, 9]","tops 2 and 5","median 3.5"],"hl":[2]}},
      f: [["two","mem","good","tops 2 and 5"]], note: "heappush(high, heappushpop_max(low, x)); if len(high) > len(low): heappush_max(low, heappop(high))", m: ["low [2, 1], high [5, 9]","tops 2 and 5","median 3.5"] },
    { tag: "CONCEPT", n: "Largest first", h: "How do you get a max-heap in Python?", 
      p: ["For a long time `heapq` only had the min-heap. The usual trick is the minus sign: push `-x`, and take `-heappop(h)`. For numbers this is perfect and works in every version. For tuples you negate only the number: `(-score, name)`. With text it does not work; there you need a small class with a reversed `__lt__`, or you ask differently, for the k smallest.",
          "Since Python 3.14 there are functions of their own: `heapify_max`, `heappush_max`, `heappop_max`, `heappushpop_max` and `heapreplace_max`. They work with any comparable values. Never mix the two families on one list, because each keeps a different rule, and nobody checks it. In an interview write the minus sign, since nobody knows which version is running there, and mention the new functions in one sentence. The most common mistake with the minus sign is to forget it when taking out, so hide it in two small functions."],
      c: ["key","Portable: push `-x`, take `-heappop(h)`. From 3.14 on: `heappush_max` and `heappop_max`."], on: ["two"], o: {"mem":{"l":"Largest first","c":["3, 9, 5 as -3, -9, -5","heappop gives -9","-(-9) = 9, the largest"],"hl":[2]}},
      f: [["two","mem","good","heappop gives -9"]], note: "heappop(h) smallest · -heappop(h) with negated values · heappop_max(h) from 3.14", m: ["3, 9, 5 as -3, -9, -5","heappop gives -9","-(-9) = 9, the largest"] },
    { tag: "PROBLEM", n: "Removing in the middle", h: "How do you cancel a task on the heap?", 
      p: ["A heap knows only its top. To remove any other element you would have to search for it, O(n), and then repair the heap. Many programs therefore do it lazily: they mark the element as cancelled and leave it where it is. When it comes to the top at some point, it is thrown away. The documentation of `heapq` suggests exactly this for priority queues, with a dictionary from task to entry.",
          "A changed priority works the same way: mark the old entry as invalid, push a new one. In Dijkstra’s algorithm you will see it in its shortest form: when popping, check if the entry is still up to date, otherwise `continue`. The price is memory, because dead entries remain for a while. If there are far more dead than living ones, build the heap anew with `heapify`. And if the task needs “remove any” all the time, a `SortedList` is perhaps the better structure."],
      c: ["warn","`heap.remove(x)` is O(n) and breaks the rule. Mark, and throw away on top."], bad: ["heap"], o: {"mem":{"l":"Removing in the middle","c":["cancel B","entry B is marked, heap unchanged","popped later: skipped"],"hl":[2]}},
      f: [["heap","mem","bad","entry B is marked, heap unchanged"]], note: "while heap and heap[0][-1] in cancelled: heappop(heap)", m: ["cancel B","entry B is marked, heap unchanged","popped later: skipped"] },
    { tag: "CASE", n: "Meeting rooms", h: "How many rooms do you need at the same time?", 
      p: ["Given are meetings with start and end. How many rooms are needed? Sort by start. On a heap lie the end times of the rooms in use; on top is the room that becomes free first. For each meeting: if the first end is at or before the new start, this room is used again (`heapreplace`), otherwise a new one is needed (`heappush`). At the end the size of the heap is the answer.",
          "This pattern, “sort by start, heap of the ends”, fits many tasks: servers for requests, platforms for trains, workers for jobs. If you put pairs `(end, room)` on the heap, you even know who sits where. A second solution without a heap: mark each start with +1 and each end with -1, sort all marks, and look for the highest running sum. With equal times the end has to come first, otherwise you count a room too many. Both are O(n log n)."],
      c: ["key","Sort by start. On top of the heap lies the room that is free first."], on: ["merge"], o: {"mem":{"l":"Meeting rooms","c":["9–10, 9–11, 10–12","at 10 the first room is free: use it again","2 rooms"],"hl":[2]}},
      f: [["merge","mem","good","at 10 the first room is free: use it again"]], note: "if ends and ends[0] <= start: heapreplace(ends, end) else: heappush(ends, end)", m: ["9–10, 9–11, 10–12","at 10 the first room is free: use it again","2 rooms"] },
    { tag: "THEORY", n: "Heap or something else?", h: "When is a heap the wrong choice?", 
      p: ["All data are there at once, and you need them all in order: `sorted`. It is O(n log n) like heapsort, but clearly faster in practice, since it is written in C and uses order that already exists. Only the smallest, once: `min`. The k-th largest once, in the middle of a large list: quickselect gives it in O(n) on average, but in Python sorting is often just as fast.",
          "You also need the largest, or a range, or the next larger one: that is a sorted structure, not a heap. Priorities are only a few fixed levels, for instance high, normal, low: one `deque` per level is simpler and O(1). And several threads share it: then take `queue.PriorityQueue`, a heap with a lock, or `asyncio.PriorityQueue` for tasks. There the same trap with equal priorities waits for you, and the same counter helps."],
      c: ["key","Once: `sorted` or `min`. Again and again, with changes in between: a heap."], on: ["topk"], o: {"mem":{"l":"Heap or something else?","c":["three fixed levels","three deques","O(1), no heap needed"],"hl":[2]}},
      f: [["topk","mem","good","three deques"]], note: "queue.PriorityQueue · asyncio.PriorityQueue · heapq.nsmallest", m: ["three fixed levels","three deques","O(1), no heap needed"],
      table: [["Task","Tool"],["everything in order, once","`sorted`"],["smallest, again and again","`heapq`"],["range, next larger","`bisect`, `SortedList`"],["shared by threads","`queue.PriorityQueue`"]] },
    { tag: "INTERVIEW", n: "A task aloud", h: "“Give me the k points nearest to the origin.”", 
      p: ["“How many points, how large is k, do they arrive as a stream? Is the order of the answer important?” Then: “The simplest way is to sort by distance and take the first k: O(n log n). I can compare the squares, the root changes nothing in the order.” This is a complete answer, and you say it first. Then the improvement: “If k is small, a heap of size k is enough: O(n log k) time and O(k) memory, and it works for a stream.”",
          "“I look for the smallest, so the worst of my k has to be on top, that is, a max-heap, so negated distances.” Get this turn right aloud, for this is where most go wrong. Then you name `heapq.nsmallest` as what you would write at work. Test: k = 0, k larger than n, two points with the same distance. The last one leads to the question about tuples and ties, and you already know the answer."],
      c: ["key","Sorting first, then the heap of size k, then `nsmallest`. Say which one is on top and why."], on: ["topk"], o: {"mem":{"l":"A task aloud","c":["k smallest wanted","the worst one of them on top: max-heap","negate the distance"],"hl":[2]}},
      f: [["topk","mem","good","the worst one of them on top: max-heap"]], note: "heapq.nsmallest(k, points, key=lambda p: p[0]**2 + p[1]**2)", m: ["k smallest wanted","the worst one of them on top: max-heap","negate the distance"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["A heap is a list in which each parent is at most as large as its children. Only `heap[0]` is certain, and the list as a whole is not sorted. Push and pop cost O(log n), `heapify` O(n). For priorities: tuple with a counter in the middle. For the largest first: minus sign, or the `_max` functions from 3.14 on.",
          "Four patterns carry nearly all tasks. Heap of size k for the k best, with the weakest on top. Heap of the heads for merging. Two heaps for the median. Sorted by start and a heap of the ends for rooms. Cancelled entries are marked and thrown away when they come to the top. And if everything is there at once and needed in order, simply sort: a heap is for things that change."],
      c: ["key","Weakest on top, heads on the heap, two halves, free first: four patterns."], on: ["heap"], o: {"mem":{"l":"The rules","c":["“k largest”, “merge”, “median”, “next free”","heap","O(log k) per element"],"hl":[2]}},
      f: [["heap","mem","good","heap"]], note: "test: k = 0, k > n, equal priorities, empty heap", m: ["“k largest”, “merge”, “median”, “next free”","heap","O(log k) per element"],
      table: [["Words in the task","Pattern"],["k largest, k most frequent","heap of size k"],["merge k sorted","heap of the heads"],["median of a stream","two heaps"],["rooms, servers","heap of the ends"]] },
  ],
  code: { title: 'PYTHON', name: "heap_inside.py", src: `import heapq
import random

def push(h, x):                                  # what heapq does, written out
    h.append(x)
    i = len(h) - 1
    while i and h[(p := (i - 1) // 2)] > h[i]:
        h[p], h[i] = h[i], h[p]
        i = p

def sink(h, i):
    while True:
        small = min((c for c in (i, 2 * i + 1, 2 * i + 2) if c < len(h)), key=h.__getitem__)
        if small == i:
            return
        h[i], h[small] = h[small], h[i]
        i = small

def pop(h):
    top, last = h[0], h.pop()
    if h:
        h[0] = last
        sink(h, 0)
    return top

h = []
for x in (4, 7, 1, 3, 2):
    push(h, x)
    print("push", x, h)
print("pop ", pop(h), h)

data = random.Random(2).sample(range(100), 12)
a, b = data[:], data[:]
for i in reversed(range(len(a) // 2)):           # heapify: leaves need nothing
    sink(a, i)
heapq.heapify(b)
print("same as heapq.heapify:", a == b, "| all popped:", [pop(a) for _ in range(12)] == sorted(data))

heap = [(2, {"job": "mail"})]
try:
    heapq.heappush(heap, (2, {"job": "backup"}))
except TypeError as e:
    print("TypeError:", e)`, out: `push 4 [4]
push 7 [4, 7]
push 1 [1, 7, 4]
push 3 [1, 3, 4, 7]
push 2 [1, 2, 4, 7, 3]
pop  1 [2, 3, 4, 7]
same as heapq.heapify: True | all popped: True
TypeError: '<' not supported between instances of 'dict' and 'dict'
` },
  codes: [{ title: 'PYTHON', name: "patterns.py", src: `import heapq
from collections import Counter
from itertools import count, islice

def k_largest(stream, k):
    h = []
    for x in stream:
        if len(h) < k:
            heapq.heappush(h, x)
        elif h and x > h[0]:
            heapq.heapreplace(h, x)              # the weakest one leaves
    return sorted(h, reverse=True)
print("3 largest:", k_largest((x * 37 % 101 for x in range(100)), 3), "| k = 0:", k_largest([1, 2], 0))

words = "b a b c a d b a".split()
c = Counter(words)
print("most frequent:", heapq.nsmallest(2, c, key=lambda w: (-c[w], w)))

def forever(step):
    for i in count(1):
        yield i * step
print("merged streams without end:", list(islice(heapq.merge(forever(3), forever(5)), 8)))

class Median:
    def __init__(self):
        self.low, self.high = [], []             # low: negated, so its largest is on top
    def add(self, x):
        heapq.heappush(self.high, -heapq.heappushpop(self.low, -x))
        if len(self.high) > len(self.low):
            heapq.heappush(self.low, -heapq.heappop(self.high))
    def get(self):
        if len(self.low) > len(self.high):
            return -self.low[0]
        return (self.high[0] - self.low[0]) / 2
m, seen = Median(), []
for x in (5, 2, 9, 1, 7):
    m.add(x)
    seen.append(m.get())
print("running median of 5 2 9 1 7:", seen)

def rooms(meetings):
    ends = []
    for start, end in sorted(meetings):
        if ends and ends[0] <= start:
            heapq.heapreplace(ends, end)         # this room is free again
        else:
            heapq.heappush(ends, end)
    return len(ends)
print("rooms:", rooms([(9, 10), (9, 11), (10, 12)]), rooms([(9, 12), (9, 11), (10, 12)]))`, out: `3 largest: [100, 99, 98] | k = 0: []
most frequent: ['a', 'b']
merged streams without end: [3, 5, 6, 9, 10, 12, 15, 15]
running median of 5 2 9 1 7: [5, 3.5, 5, 3.5, 5]
rooms: 2 3
` }, { title: 'PYTHON', name: "scheduler.py", src: `import heapq
from itertools import count

class Scheduler:
    """Smallest priority first, equal ones in the order of arrival, with cancel."""
    def __init__(self):
        self.heap, self.entry, self.number = [], {}, count()

    def add(self, task, prio):
        self.cancel(task)                                # a new priority replaces the old one
        self.entry[task] = item = [prio, next(self.number), task]
        heapq.heappush(self.heap, item)

    def cancel(self, task):
        if item := self.entry.pop(task, None):
            item[-1] = None                              # mark only, the place stays

    def pop(self):
        while self.heap:
            prio, _, task = heapq.heappop(self.heap)
            if task is not None:
                del self.entry[task]
                return task
        raise LookupError("nothing to do")

s = Scheduler()
for task, prio in [("mail", 2), ("backup", 3), ("alarm", 1), ("report", 2), ("cleanup", 2)]:
    s.add(task, prio)
s.cancel("report")
s.add("backup", 0)                                       # suddenly urgent
print("on the heap:", len(s.heap), "| alive:", len(s.entry))
order = []
try:
    while True:
        order.append(s.pop())
except LookupError as e:
    print(" → ".join(order), "|", e)`, out: `on the heap: 6 | alive: 4
backup → alarm → mail → cleanup | nothing to do
` }, { title: 'PYTHON', name: "max_heap.py", src: `import heapq

h = [3, 9, 5]
heapq.heapify_max(h)                                     # new in Python 3.14
heapq.heappush_max(h, 7)
print("largest first:", [heapq.heappop_max(h) for _ in range(4)])

names = ["Ben", "Zoe", "Ada"]                            # text cannot be negated
heapq.heapify_max(names)
print(heapq.heappop_max(names))`, out: `largest first: [9, 7, 5, 3]
Zoe
` }],
  quiz: [["You want the 10 largest of a million values. What lies on top of the heap of size 10?",["The largest one of all","The smallest of the 10 best so far","Any of them"],1,"The new value has to beat only the weakest of the winners. So it is a min-heap."],["Two entries `(2, dict)` have the same priority. What happens?",["The first one wins","The dictionaries are merged","`TypeError`, because the dicts are compared"],2,"A counter between priority and task prevents it and keeps the order of arrival."],["What does `heapify` cost for n elements?",["O(n)","O(n log n)","O(log n)"],0,"Half of all elements are leaves and need nothing, a quarter needs one step at most."]],
  cheat: ["Rule: parent ≤ children; children of i: `2*i+1`, `2*i+2`. Only `h[0]` is certain.","`heapify` O(n), `heappush`/`heappop` O(log n), `h[0]` O(1), `heapreplace` = pop, then push.","Priorities: `(prio, next(counter), task)`, otherwise TypeError with equal ones.","k largest: min-heap of size k, `if x > h[0]: heapreplace(h, x)`. Ready made: `nlargest`.","Max-heap: push `-x`; from Python 3.14 `heappush_max`, `heappop_max`.","Merge sorted streams: `heapq.merge(*streams)`, lazy, O(n log k).","Median: lower half max-heap, upper half min-heap, sizes differ by at most 1.","Cancel: mark, and throw away when it comes to the top."],
}),
/* == end heaps-topk == */
/* == graphs-bfs-dfs == */
'graphs-bfs-dfs': lesson({
  min: 30,
  learn: ["Recognise a graph behind a story","Store it as an adjacency list, and know when not to","Walk through it with BFS and DFS without going in circles","Count components and find the shortest way in steps","Find cycles, directed and undirected","Treat a grid as a graph without building one"],
  met: ["Input", "Operation", "Result"],
  boxes: [["model","Model","branch","nodes and edges"],["bfs","BFS","list","ring by ring"],["dfs","DFS","layers","deep, then back"],["grid","Grid","box","neighbours by calculation"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Things and connections", h: "What do friends, roads and imports have in common?", 
      p: ["People know each other, towns are joined by roads, modules import modules, web pages link to pages. Each time there are things and connections between them: nodes and edges. That is a graph. A tree is a special case of it, with one root and no circles. In a graph everything is allowed: several ways to the same place, circles, and parts that have nothing to do with each other.",
          "In interviews graphs rarely come with this name. It says “rooms and keys”, “words that differ in one letter”, “islands on a map”, “courses and what they require”. The real work is the translation: what is a node, when are two joined, and what is being asked? After that two walks solve most tasks, breadth first and depth first, and both have about ten lines. The one thing that is different from trees: you must remember where you have already been."],
      c: ["key","Translate first: what is a node, what is an edge, what is asked?"], on: ["model"], o: {"mem":{"l":"Things and connections","c":["“words that differ in one letter”","word = node, one letter = edge","shortest way = BFS"],"hl":[2]}},
      f: [["model","mem","good","word = node, one letter = edge"]], note: "node, edge, directed or not, weighted or not", m: ["“words that differ in one letter”","word = node, one letter = edge","shortest way = BFS"] },
    { tag: "CONCEPT", n: "Adjacency list", h: "How do you store a graph?", 
      p: ["In Python mostly as a dictionary: for each node the collection of its neighbours. `graph[\"a\"]` gives everything that can be reached from `a` in one step. This needs memory for V nodes and E edges, O(V + E), and the most frequent question, “who are the neighbours?”, is answered at once. If the input is a list of pairs, build it with `defaultdict(list)`. In an undirected graph enter every edge twice, once per direction. This is forgotten surprisingly often.",
          "The alternative is a matrix, V × V, with a 1 where there is an edge. “Is there an edge from a to b?” is O(1) then, but it needs V² places even if there are hardly any edges, and the neighbours of one node cost V steps. With 100,000 nodes this is impossible. A set per node instead of a list gives you both. And one trap: nodes without any edge do not appear in a list of pairs, so take the complete list of nodes too if they count."],
      c: ["key","Dictionary from node to neighbours. Undirected: enter both directions."], on: ["model"], o: {"mem":{"l":"Adjacency list","c":["a–b, a–c, d alone","a: b, c · b: a · c: a","d is missing!"],"hl":[2]}},
      f: [["model","mem","good","a: b, c · b: a · c: a"]], note: "graph = defaultdict(list); for a, b in edges: graph[a].append(b); graph[b].append(a)", m: ["a–b, a–c, d alone","a: b, c · b: a · c: a","d is missing!"],
      table: [["Question","List","Matrix"],["memory","O(V + E)","O(V²)"],["all neighbours","their number","V"],["edge a → b?","number (set: O(1))","O(1)"]] },
    { tag: "SOLUTION", n: "Breadth first", h: "How do you explore ring by ring?", 
      p: ["Start with one node in a `deque`. Take one from the front, look at its neighbours, and put those in at the back that you have not seen yet. So first come all nodes at distance 1, then all at distance 2, and so on, like the rings around a stone in the water. That is why the first time you reach a node is also the shortest way to it, counted in edges. This only holds if every edge costs the same.",
          "The important detail is when you mark a node as seen: when you put it in, not when you take it out. Otherwise several neighbours put the same node in before its turn comes, and the queue grows, in dense graphs enormously. A dictionary `dist` serves as the mark and as the result at the same time: whoever is in it has been seen, and the value is the distance. The cost is O(V + E): each node is taken out once, each edge looked at once or twice."],
      c: ["key","Mark when putting in, not when taking out. First reached = shortest way in edges."], on: ["bfs"], o: {"mem":{"l":"Breadth first","c":["dist = {a: 0}","neighbours b, c: 1 · their new neighbours: 2","ring by ring"],"hl":[2]}},
      f: [["bfs","mem","good","neighbours b, c: 1 · their new neighbours: 2"]], note: "for n in graph[node]: if n not in dist: dist[n] = dist[node] + 1; queue.append(n)", m: ["dist = {a: 0}","neighbours b, c: 1 · their new neighbours: 2","ring by ring"] },
    { tag: "CASE", n: "The way itself", h: "How do you get the route and not only its length?", 
      p: ["Note for each node from where you reached it: `came_from[n] = node`. At the end go back from the goal to the start, and turn the list round. One entry per node is enough. Do not store whole paths in the queue; it is shorter to write, but copies a list for each step, and that gets expensive in large graphs. In an interview you may write it, if you say what it costs.",
          "A few additions come up often. You can stop as soon as the goal is found, best when putting it in. If several starting points are allowed, put all of them in at the beginning with distance 0; then you get for each node the distance to the nearest start, in one single walk. And if start and goal are both known, you can search from both sides at once until the two rings meet; with ten neighbours per node this saves most of the work, since two small rings contain far fewer nodes than one large one."],
      c: ["key","Note where you came from, then go back from the goal. Several starts: all with distance 0."], on: ["bfs"], o: {"mem":{"l":"The way itself","c":["came_from: d ← b ← a","from d back: d, b, a","turned round: a, b, d"],"hl":[2]}},
      f: [["bfs","mem","good","from d back: d, b, a"]], note: "while node is not None: path.append(node); node = came_from[node]; path.reverse()", m: ["came_from: d ← b ← a","from d back: d, b, a","turned round: a, b, d"] },
    { tag: "CONCEPT", n: "Depth first", h: "When do you go deep?", 
      p: ["Depth first follows one way to its end, goes back to the last fork, and takes the next one. With recursion these are four lines: mark, then for each neighbour that has not been seen, call itself. With a stack of your own it is BFS with `pop()` instead of `popleft()`. It does not find shortest ways, but it is right for everything that asks “what can be reached?”, “is there a circle?”, “in which order must it be done?”.",
          "With recursion there is a moment that BFS does not have: after the loop over the neighbours, when everything behind this node is finished. Whatever stands there is executed in the order of finishing, and turned round this gives the topological order, which you will meet in two lessons. The disadvantage is the depth: a way with a thousand nodes brings Python to its recursion limit. If the graph comes from outside, take a stack of your own, or BFS, which for “reachable?” is just as good."],
      c: ["key","BFS for the shortest way, DFS for structure: circles, order, connected parts."], on: ["dfs"], o: {"mem":{"l":"Depth first","c":["a → b → d, back, a → c","mark on entering","each node once"],"hl":[2]}},
      f: [["dfs","mem","good","mark on entering"]], note: "def dfs(n): seen.add(n); for m in graph[n]: if m not in seen: dfs(m)", m: ["a → b → d, back, a → c","mark on entering","each node once"],
      table: [["Question","Walk"],["fewest steps","BFS"],["reachable, parts","either"],["circle, order","DFS"]] },
    { tag: "CASE", n: "Connected parts", h: "How many groups are there?", 
      p: ["A single walk finds only what can be reached from the start. For the whole graph go through all nodes: if one has not been seen yet, a new group begins; start a walk there, which marks its whole group. The number of starts is the number of connected components. It costs O(V + E) in total, not per start, because the marks are kept across all walks. Forgetting the outer loop is the second classic mistake after forgetting the marks.",
          "Many tasks are only this in disguise: number of friend circles, number of islands, accounts of the same person that share a mail address, computers in a network that can reach each other. “How many cables are missing to join everything?” is the number of components minus one. In a directed graph the word needs care: from a you may reach b, but not come back. There one speaks of strongly connected components if it goes both ways."],
      c: ["key","Loop over all nodes; each start of a walk is a new component."], on: ["dfs"], o: {"mem":{"l":"Connected parts","c":["a–b, c–d, e","starts at a, c, e","3 components"],"hl":[2]}},
      f: [["dfs","mem","good","starts at a, c, e"]], note: "for n in nodes: if n not in seen: groups += 1; walk(n)", m: ["a–b, c–d, e","starts at a, c, e","3 components"] },
    { tag: "PROBLEM", n: "In circles", h: "What happens without “seen”?", 
      p: ["In a tree you can only go down. In a graph the neighbour of a is b, and the neighbour of b is a again. Without a mark the walk runs back and forth for ever; with recursion a `RecursionError` ends it. Even without a circle it can go wrong: if ways split and join again, each join doubles the number of ways, and after 30 such joins you walk a thousand million times through the same places.",
          "So the question “where have I been?” is not a detail but the core. Sometimes the node alone is not enough. If you are allowed to break one wall on your way, then “here with the hammer” and “here without the hammer” are two different places, and both belong into `seen`: `(row, col, hammer)`. This idea, to make the state part of the node, turns many difficult tasks into a simple BFS. Ask yourself: what do I have to know in order to go on from here? Exactly this is the node."],
      c: ["warn","Without `seen` the walk never ends, or visits the same nodes a thousand million times."], bad: ["dfs"], o: {"mem":{"l":"In circles","c":["(2, 3) with hammer, (2, 3) without","two different states","seen holds (row, col, hammer)"],"hl":[2]}},
      f: [["dfs","mem","bad","two different states"]], note: "state = everything you need to know in order to go on", m: ["(2, 3) with hammer, (2, 3) without","two different states","seen holds (row, col, hammer)"] },
    { tag: "CASE", n: "Circles in directed graphs", h: "How do you find an import that bites its own tail?", 
      p: ["Module a imports b, b imports c, c imports a. In a directed graph it is not enough to know “already seen”: if a leads to b and c, and both to d, d is seen twice, but there is no circle. A circle exists only if you meet a node that is still on the current way. So three colours: white, not seen; grey, on the current way; black, finished with everything behind it. An edge to a grey node closes a circle; an edge to a black one is harmless.",
          "In an undirected graph it is simpler, but has its own trap: each edge leads back to where you came from, and this is no circle. So pass on the parent, and look only for seen neighbours that are not the parent. There is also a way without any walk: if a connected undirected graph has at least as many edges as nodes, there must be a circle, as a tree has exactly one edge fewer."],
      c: ["key","Directed: an edge to a grey node, on the current way. Undirected: a seen node that is not the parent."], on: ["dfs"], o: {"mem":{"l":"Circles in directed graphs","c":["a → b → c → a","a is still grey","circle"],"hl":[2]}},
      f: [["dfs","mem","good","a is still grey"]], note: "WHITE, GREY, BLACK = 0, 1, 2 · if color[m] == GREY: circle", m: ["a → b → c → a","a is still grey","circle"] },
    { tag: "CONCEPT", n: "The grid", h: "Where is the graph in a map of squares?", 
      p: ["Many tasks give you a list of rows: 1 is land, 0 is water. Each square is a node, and its neighbours are up, down, left and right. Do not build a dictionary for this; the neighbours can be calculated. Four pairs `(dr, dc)`, add them, check whether the result is still on the map. Write this as a small generator `neighbours(r, c)`, and the walk itself is the same as always, and easy to read.",
          "The check for the edge must be complete: `0 <= r < rows and 0 <= c < cols`. In Python a missing check on the left side does not fail: `grid[-1]` is simply the last row, and the map becomes a ball without anybody noticing. That is the most dangerous mistake with grids. Mark in a set, or overwrite the square itself, which saves memory but changes the input; ask whether you may do that. Time and memory: O(rows · columns)."],
      c: ["key","Calculate the neighbours, check all four edges. `grid[-1]` does not fail, it jumps to the other side."], on: ["grid"], o: {"mem":{"l":"The grid","c":["(0, 2) minus one row","r = -1: outside","without the check: the last row!"],"hl":[2]}},
      f: [["grid","mem","good","r = -1: outside"]], note: "for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)): …", m: ["(0, 2) minus one row","r = -1: outside","without the check: the last row!"] },
    { tag: "CASE", n: "Oranges and islands", h: "How do the patterns look in a grid?", 
      p: ["Number of islands: a loop over all squares; at each land square that has not been seen, count one more and walk over the whole island. That is counting components, nothing else. Rotting oranges: each minute a rotten one infects its neighbours; when are all rotten? All rotten ones are starting points with time 0, then one BFS, and the largest distance is the answer. If a fresh one is left at the end, it cannot be reached: -1.",
          "A trick for edges: “which water is enclosed by land?”. Instead of testing each piece of water, start from the border: everything that can be reached from there is not enclosed; the rest is. Turning the question round saves many walks. The same trick helps with “from which squares does the rain flow into both oceans?”: go backwards from the two oceans up the hill, and take the squares that both walks have reached. Two walks instead of one per square."],
      c: ["key","Several starts at once, or start from the goal: one walk instead of many."], on: ["grid"], o: {"mem":{"l":"Oranges and islands","c":["3 rotten oranges","all in the queue with time 0","one walk, not three"],"hl":[2]}},
      f: [["grid","mem","good","all in the queue with time 0"]], note: "queue = deque((r, c, 0) for every rotten orange)", m: ["3 rotten oranges","all in the queue with time 0","one walk, not three"] },
    { tag: "THEORY", n: "What does it cost?", h: "O(V + E), and what does it mean?", 
      p: ["V is the number of nodes, E the number of edges. A walk takes each node out once and looks at each edge once per direction, so O(V + E). In a grid with R rows and C columns V is R · C and E at most twice as much, so O(R · C). In a dense graph E is up to V², and then the edges dominate. So do not say only O(V) in an interview.",
          "Memory: the marks need O(V), the queue at most one or two rings, the stack at most the longest way. Building the graph also counts, and is sometimes the most expensive part: with “words that differ in one letter” comparing all pairs is O(n² · length). It is better to go over patterns such as `h*t`: all words with the same pattern are neighbours, which can be put into a dictionary. Or you do not build it at all, and calculate the neighbours when you need them."],
      c: ["key","O(V + E): each node once, each edge once per direction. Building the graph counts too."], on: ["model"], o: {"mem":{"l":"What does it cost?","c":["grid 1,000 × 1,000","V = 10⁶, E ≈ 2 · 10⁶","O(R · C)"],"hl":[2]}},
      f: [["model","mem","good","V = 10⁶, E ≈ 2 · 10⁶"]], note: "patterns[\"h*t\"] = [\"hot\", \"hat\", \"hit\"]", m: ["grid 1,000 × 1,000","V = 10⁶, E ≈ 2 · 10⁶","O(R · C)"] },
    { tag: "CASE", n: "In real work", h: "Where do you meet graphs as a developer?", 
      p: ["Your package manager resolves dependencies, a graph. Your build tool looks for what has to be built anew after a change: everything that can be reached from the changed file. A circle of imports is a circle in a directed graph, and linters look for it with the three colours. The garbage collector of Python looks for objects that only hold each other: it looks for what cannot be reached from outside.",
          "In the backend: who may see this document if groups can contain groups? Which orders are affected if this part is missing? Small graphs are read into memory, with one query for all edges and not one per node, for that would be the N+1 problem. Within SQL there is `WITH RECURSIVE`, where `UNION` instead of `UNION ALL` takes the part of `seen`. For large networks there is the package `networkx` for analysis, and graph databases if the ways themselves are the business."],
      c: ["key","Load all edges with one query, then walk in memory. One query per node is N+1."], on: ["model"], o: {"mem":{"l":"In real work","c":["groups in groups","edges from one SELECT","BFS in memory: all members"],"hl":[2]}},
      f: [["model","mem","good","edges from one SELECT"]], note: "WITH RECURSIVE … UNION … (UNION removes what has been seen)", m: ["groups in groups","edges from one SELECT","BFS in memory: all members"] },
    { tag: "INTERVIEW", n: "A task aloud", h: "“How many steps from `hit` to `cog`, one letter at a time?”", 
      p: ["Begin with the translation: “Each word is a node, two are joined if they differ in exactly one letter. The fewest steps means shortest way without weights, so BFS.” With these two sentences you have won half of the points. Then the questions: must the goal be in the list? Does the start count? What if there is no way? Then how you find neighbours: comparing all pairs, or replacing each letter by a star and looking the pattern up.",
          "Write the BFS with `dist`, mark when putting in, return at the goal. Then test: goal missing, start equals goal, no way. Then the costs: with n words of length L there are n · L patterns, each costs L to make, so O(n · L²) and the entries of the walk. And last the improvement: “If start and goal are fixed, I would search from both sides.” Say this even if you do not write it."],
      c: ["key","Say the translation first: node, edge, question. Then the walk is routine."], on: ["bfs"], o: {"mem":{"l":"A task aloud","c":["hit → hot → dot → dog → cog","BFS over patterns","4 steps, 5 words"],"hl":[2]}},
      f: [["bfs","mem","good","BFS over patterns"]], note: "for i in range(len(w)): key = w[:i] + \"*\" + w[i+1:]", m: ["hit → hot → dot → dog → cog","BFS over patterns","4 steps, 5 words"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["Ask three things: what is a node, what is an edge, what is asked? Store it as a dictionary of neighbours, both directions if undirected. Go with BFS if the fewest steps count, with DFS if it is about structure. Mark every node when you put it in. For the whole graph put a loop over all nodes around it.",
          "Circles: directed with three colours, undirected with the parent. In grids calculate the neighbours, and check all four edges, because -1 is a valid index in Python. Several starts go into the queue together. If the node alone is not enough to go on, take the state as the node. All costs O(V + E). As soon as edges have different lengths, BFS is no longer right; that is the next lesson."],
      c: ["key","Translate, store, mark when putting in, loop over all nodes."], on: ["model"], o: {"mem":{"l":"The rules","c":["fewest steps, all edges equal","BFS","edges with weights: Dijkstra"],"hl":[2]}},
      f: [["model","mem","good","BFS"]], note: "test: single node, two parts, a circle, start == goal", m: ["fewest steps, all edges equal","BFS","edges with weights: Dijkstra"],
      table: [["Task","Tool"],["fewest steps","BFS with `dist`"],["groups, islands","loop + walk"],["circular dependency","DFS, three colours"],["enclosed, both oceans","start from the border"]] },
  ],
  code: { title: 'PYTHON', name: "walks.py", src: `from collections import defaultdict, deque

edges = [("a", "b"), ("a", "c"), ("b", "d"), ("c", "d"), ("d", "e"), ("x", "y")]
nodes = list("abcdexyz")                                 # z has no edge at all
graph = defaultdict(list)
for a, b in edges:
    graph[a].append(b)
    graph[b].append(a)                                   # undirected: both ways

def bfs(starts):
    dist, came = dict.fromkeys(starts, 0), dict.fromkeys(starts)
    queue = deque(starts)
    while queue:
        node = queue.popleft()
        for n in graph.get(node, ()):
            if n not in dist:                            # marked when put in
                dist[n], came[n] = dist[node] + 1, node
                queue.append(n)
    return dist, came

def path(came, goal):
    if goal not in came:
        return None
    way = [goal]
    while (node := came[way[-1]]) is not None:
        way.append(node)
    return way[::-1]

dist, came = bfs(["a"])
print("distances from a:", dist)
print("way to e:", path(came, "e"), "| way to x:", path(came, "x"))
print("nearest of a or e:", bfs(["a", "e"])[0])

def groups():
    seen, out = set(), []
    for start in nodes:                                  # the loop around it
        if start not in seen:
            part = bfs([start])[0]
            seen |= part.keys()
            out.append("".join(part))
    return out
print("connected parts:", groups())

def count_puts(mark_early, n=12):                        # everybody knows everybody
    seen, queue, puts = {0}, deque([0]), 1
    while queue:
        node = queue.popleft()
        if not mark_early:
            if node in seen and node:
                continue
            seen.add(node)
        for m in range(n):
            if m not in seen:
                if mark_early:
                    seen.add(m)
                queue.append(m)
                puts += 1
    return puts
print("put into the queue: marked early", count_puts(True), "| marked late", count_puts(False))`, out: `distances from a: {'a': 0, 'b': 1, 'c': 1, 'd': 2, 'e': 3}
way to e: ['a', 'b', 'd', 'e'] | way to x: None
nearest of a or e: {'a': 0, 'e': 0, 'b': 1, 'c': 1, 'd': 1}
connected parts: ['abcde', 'xy', 'z']
put into the queue: marked early 12 | marked late 67
` },
  codes: [{ title: 'PYTHON', name: "cycles.py", src: `WHITE, GREY, BLACK = 0, 1, 2

def find_cycle(graph):
    """One circle of a directed graph as a list, or None. Without recursion."""
    color = dict.fromkeys(graph, WHITE)
    for start in graph:
        if color[start] != WHITE:
            continue
        way, stack = [start], [iter(graph[start])]
        color[start] = GREY
        while stack:
            for m in stack[-1]:
                if color.get(m, WHITE) == GREY:
                    return way[way.index(m):] + [m]      # still on the way: a circle
                if color.get(m, WHITE) == WHITE:
                    color[m] = GREY
                    way.append(m)
                    stack.append(iter(graph.get(m, ())))
                    break
            else:                                        # all neighbours done
                color[way.pop()] = BLACK
                stack.pop()
    return None

imports = {"app": ["models", "views"], "views": ["models", "forms"], "forms": ["utils"],
           "models": ["utils"], "utils": []}
print("fine:", find_cycle(imports))
imports["utils"] = ["views"]
print("circle:", " → ".join(find_cycle(imports)))
long = {i: [i + 1] for i in range(50_000)} | {50_000: []}
print("50,000 in a row:", find_cycle(long))

def has_cycle_undirected(n, edges):                      # nodes 0 … n-1
    near = [[] for _ in range(n)]
    for a, b in edges:
        near[a].append(b)
        near[b].append(a)
    seen = [False] * n
    for start in range(n):
        if seen[start]:
            continue
        seen[start] = True
        stack = [(start, -1)]
        while stack:
            node, parent = stack.pop()
            for m in near[node]:
                if not seen[m]:
                    seen[m] = True
                    stack.append((m, node))
                elif m != parent:                        # seen, and not where we came from
                    return True
    return False
print("undirected:", has_cycle_undirected(4, [(0, 1), (1, 2), (1, 3)]), has_cycle_undirected(3, [(0, 1), (1, 2), (2, 0)]))`, out: `fine: None
circle: models → utils → views → models
50,000 in a row: None
undirected: False True
` }, { title: 'PYTHON', name: "grids.py", src: `from collections import deque

def around(grid, r, c):
    for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        if 0 <= r + dr < len(grid) and 0 <= c + dc < len(grid[0]):
            yield r + dr, c + dc

def islands(grid):
    seen, found = set(), 0
    for r, row in enumerate(grid):
        for c, square in enumerate(row):
            if square == "#" and (r, c) not in seen:
                found += 1
                seen.add((r, c))
                stack = [(r, c)]
                while stack:
                    for p in around(grid, *stack.pop()):
                        if grid[p[0]][p[1]] == "#" and p not in seen:
                            seen.add(p)
                            stack.append(p)
    return found
print("islands:", islands(["##..#", "#...#", "..#..", "##..."]))

def oranges(grid):                                       # 2 rotten, 1 fresh, 0 empty
    time = {(r, c): 0 for r, row in enumerate(grid) for c, v in enumerate(row) if v == 2}
    queue, fresh = deque(time), sum(row.count(1) for row in grid)
    while queue:
        spot = queue.popleft()
        for r, c in around(grid, *spot):
            if grid[r][c] == 1 and (r, c) not in time:
                time[r, c] = time[spot] + 1
                fresh -= 1
                queue.append((r, c))
    return -1 if fresh else max(time.values(), default=0)
print("minutes:", oranges([[2, 1, 1], [1, 1, 0], [0, 1, 1]]), oranges([[2, 1, 1], [0, 1, 1], [1, 0, 1]]))

def way_out(maze, hammers):                              # the state belongs to the node
    goal = (len(maze) - 1, len(maze[0]) - 1)
    dist = {(0, 0, hammers): 0}
    queue = deque(dist)
    while queue:
        r, c, h = state = queue.popleft()
        if (r, c) == goal:
            return dist[state]
        for r2, c2 in around(maze, r, c):
            new = (r2, c2, h - (maze[r2][c2] == "#"))
            if new[2] >= 0 and new not in dist:
                dist[new] = dist[state] + 1
                queue.append(new)
    return None
maze = [".#...", ".#.#.", ".#.#.", "...#."]
print("way out with 0, 1, 2 hammers:", *(way_out(maze, h) for h in range(3)))
print("the trap: row -1 is", repr(maze[-1]))`, out: `islands: 4
minutes: 4 -1
way out with 0, 1, 2 hammers: 13 7 7
the trap: row -1 is '...#.'
` }, { title: 'PYTHON', name: "word_ladder.py", src: `from collections import defaultdict, deque

def ladder(start, goal, words):
    words = {*words, start}
    if goal not in words:
        return None
    pattern = defaultdict(list)
    keys = lambda w: [w[:i] + "*" + w[i + 1:] for i in range(len(w))]
    for w in sorted(words):
        for k in keys(w):
            pattern[k].append(w)
    came, queue = {start: None}, deque([start])
    while queue:
        w = queue.popleft()
        if w == goal:
            way = []
            while w:
                way.append(w)
                w = came[w]
            return way[::-1]
        for k in keys(w):
            for n in pattern[k]:
                if n not in came:
                    came[n] = w
                    queue.append(n)
    return None

words = ["hot", "dot", "dog", "lot", "log", "cog"]
print(ladder("hit", "cog", words))
print(ladder("hit", "cog", words[:-1]), ladder("hit", "hit", words))`, out: `['hit', 'hot', 'dot', 'dog', 'cog']
None ['hit']
` }],
  quiz: [["When do you mark a node as seen in BFS?",["When it is taken out of the queue","When it is put into the queue","At the end"],1,"Otherwise several neighbours put it in before its turn comes."],["In a directed graph you meet a node that you have already seen. Is this a circle?",["Yes, always","No, never","Only if it is still on the current way"],2,"Two ways may meet in the same node without a circle. That is why there are three colours."],["What does `grid[r - 1][c]` give in Python for r = 0?",["The last row, without an error","IndexError","None"],0,"Negative indices count from the end. So the check `0 <= r` must not be missing."]],
  cheat: ["Translate: node? edge? directed? weights? What is asked?","`graph = defaultdict(list)`; undirected: enter both directions.","BFS: `deque`, `dist` as mark and result, mark when putting in: fewest steps.","Path: `came[n] = node`, go back from the goal, turn round.","Components: loop over all nodes, a new walk for each one not seen.","Circle: directed = edge to a grey node; undirected = seen and not the parent.","Grid: four `(dr, dc)`, check `0 <= r < R and 0 <= c < C`; `-1` does not fail.","Costs O(V + E). Several starts: all in the queue with 0. State = everything needed to go on."],
}),
/* == end graphs-bfs-dfs == */
/* == shortest-paths == */
'shortest-paths': lesson({
  min: 30,
  learn: ["Choose the right algorithm by looking at the weights","Write Dijkstra with `heapq` and explain why it is right","Show why negative edges break it","Use Bellman-Ford, also with a limit on the number of edges","Use 0-1 BFS for weights 0 and 1","Speed up a search with A* and a careful estimate"],
  met: ["Input", "Operation", "Result"],
  boxes: [["weights","Weights","scale","the first question"],["dij","Dijkstra","trend","nearest first, with a heap"],["bell","Bellman-Ford","loop","all edges, V−1 rounds"],["star","A*, 0-1 BFS","branch","with knowledge, faster"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Not every edge is equal", h: "Why is the fewest number of roads not the shortest way?", 
      p: ["From home to work: one direct road takes 30 minutes; three small ones take 5, 5 and 6. BFS counts edges and would choose the direct one. As soon as edges have different lengths, times or prices, the ring-by-ring idea is wrong, because a way with more edges can be cheaper. The number at an edge is called its weight, and we look for the way with the smallest sum.",
          "Such weights are everywhere: minutes, money, delay in a network, energy, risk. And the tasks sound different again: “cheapest flight with at most two stops”, “time until all computers have received the message”, “path with the least effort”. In this lesson you learn four tools and, more important, one decision: first look at the weights. All equal, only 0 and 1, none negative, some negative. The answer to that question nearly always names the algorithm."],
      c: ["key","Look at the weights first. They decide which algorithm is right."], on: ["weights"], o: {"mem":{"l":"Not every edge is equal","c":["direct 30","5 + 5 + 6 = 16 over three edges","BFS would take 30"],"hl":[2]}},
      f: [["weights","mem","good","5 + 5 + 6 = 16 over three edges"]], note: "graph[a] = [(b, 5), (c, 30)]", m: ["direct 30","5 + 5 + 6 = 16 over three edges","BFS would take 30"],
      table: [["Weights","Tool"],["all equal","BFS"],["0 and 1","0-1 BFS"],["none negative","Dijkstra"],["some negative","Bellman-Ford"]] },
    { tag: "CONCEPT", n: "The nearest one is final", h: "What is the idea behind Dijkstra?", 
      p: ["Keep for every node the best distance known so far. In the beginning the start has 0, and all others are unknown. Now always take the node that is nearest and not finished yet. Its distance is final. Why? Every other way to it would have to go through some other open node, which is already at least as far away, and further edges only make a way longer. This argument needs exactly one condition: no edge is negative.",
          "Then look at its edges: is the way through this node shorter than what the neighbour has so far, note the better value. This step is called relaxing an edge. After it, take the next nearest one. So the finished area grows around the start like a drop of water, but this time measured in minutes and not in steps. With equal weights the same thing happens as in BFS; BFS is the special case of Dijkstra in which a simple queue is enough."],
      c: ["key","The nearest open node is final, because further edges can only make a way longer."], on: ["dij"], o: {"mem":{"l":"The nearest one is final","c":["open: b 5, c 30","take b, relax its edges","c over b: 10 instead of 30"],"hl":[2]}},
      f: [["dij","mem","good","take b, relax its edges"]], note: "if d + w < dist.get(m, inf): dist[m] = d + w", m: ["open: b 5, c 30","take b, relax its edges","c over b: 10 instead of 30"] },
    { tag: "SOLUTION", n: "Dijkstra with a heap", h: "How do you write it in Python?", 
      p: ["“The nearest one” is the smallest one, again and again, so a heap with pairs `(distance, node)`. Take the smallest one out. If the node already has a better distance, this entry is out of date: `continue`. Otherwise go through its edges, and for each improvement store the new distance and push a new pair. The old pairs stay on the heap; you do not search for them. This is the lazy deletion from the lesson on heaps.",
          "The line `if d > dist[node]: continue` is important. Without it the result is still right, but old entries go through all their edges once more, and that can become very slow. With E edges at most E entries are pushed, so O(E log E), which is the same as O(E log V). If you want only one goal, stop when it is taken out, not when you see it for the first time, since a better way may still come. For the route note `came[m] = node` at each improvement."],
      c: ["key","Heap of `(distance, node)`; skip old entries; the goal is final when it is taken out."], on: ["dij"], o: {"mem":{"l":"Dijkstra with a heap","c":["heap (5, b), (30, c)","b out, push (10, c)","(30, c) comes later: out of date"],"hl":[2]}},
      f: [["dij","mem","good","b out, push (10, c)"]], note: "while heap: d, node = heappop(heap); if d > dist[node]: continue; …", m: ["heap (5, b), (30, c)","b out, push (10, c)","(30, c) comes later: out of date"] },
    { tag: "CASE", n: "The route and the reason", h: "How do you get the way, and what if there are several?", 
      p: ["As in BFS: at every improvement note from where it came. At the end go back from the goal. The entries of `came` can change several times, and only when a node is final is its predecessor final too. Nodes that never got a distance cannot be reached; for them return `None` or `inf`, but decide which, and write it down. A sum of 0 is a real distance, so check with `is None` or `in`, not with `if dist`.",
          "Often a second criterion is added: the cheapest way, and among these the one with the fewest stops. Then the distance becomes a tuple `(cost, stops)`, which Python compares from left to right, and nothing else changes in the code. The same works with other sums, as long as an additional edge never makes the value better. “The path whose largest single step is as small as possible” is Dijkstra too, with `max(d, w)` instead of `d + w`. With this variation you solve “path with minimum effort”."],
      c: ["key","Anything that never gets better by going on can be used as the distance: sum, tuple, maximum."], on: ["dij"], o: {"mem":{"l":"The route and the reason","c":["(16, 3) against (16, 2)","equal cost, fewer stops","(16, 2)"],"hl":[2]}},
      f: [["dij","mem","good","equal cost, fewer stops"]], note: "new = max(d, w) # smallest largest step · new = (d[0] + w, d[1] + 1)", m: ["(16, 3) against (16, 2)","equal cost, fewer stops","(16, 2)"] },
    { tag: "PROBLEM", n: "Negative edges", h: "Why does Dijkstra fail?", 
      p: ["A discount, energy won when going downhill, a refund: an edge can be negative. From a to b costs 2, from a to c costs 5, and from c to b minus 4. Dijkstra takes b first with 2 and calls it final. But over c it costs only 1. The argument “every other way is at least as long” no longer holds, because a way may become shorter again later.",
          "The version with lazy entries would still find 1 for b here, because it puts b on the heap once more. But then the guarantee is gone: a node can be processed many times, in bad cases exponentially often, and if you stop at the goal, you get a wrong result without any error. A popular idea does not help either: adding the same number to all edges until none is negative. A way with three edges then gets three times the surcharge, one with a single edge only one, and the order of the ways changes."],
      c: ["warn","One negative edge, and “the nearest one is final” is wrong. Then take Bellman-Ford."], bad: ["dij"], o: {"mem":{"l":"Negative edges","c":["a→b 2, a→c 5, c→b −4","Dijkstra: b is final at 2","but 5 − 4 = 1"],"hl":[2]}},
      f: [["dij","mem","bad","Dijkstra: b is final at 2"]], note: "adding a constant to all edges favours ways with few edges", m: ["a→b 2, a→c 5, c→b −4","Dijkstra: b is final at 2","but 5 − 4 = 1"] },
    { tag: "CONCEPT", n: "Bellman-Ford", h: "How do you find shortest ways with negative edges?", 
      p: ["No clever choice of the next node: simply go over all edges and relax each one, and do that V − 1 times. After the first round all shortest ways with one edge are right, after the second all with two, and so on. A shortest way visits no node twice, so it has at most V − 1 edges. After that everything is right. It costs O(V · E), much slower than Dijkstra, but it forgives negative edges. If a round changes nothing, you may stop early.",
          "And if something still improves in round V? Then there is a circle whose sum is negative. You could go round and round, and get cheaper each time: a shortest way does not exist at all. Finding this is a feature of its own: with exchange rates, taken as minus logarithm, such a circle is an opportunity to earn money by exchanging in a circle. Bellman-Ford needs only the list of edges, no adjacency list, so it is written in six lines."],
      c: ["key","V − 1 rounds over all edges. If round V still improves something, there is a negative circle."], on: ["bell"], o: {"mem":{"l":"Bellman-Ford","c":["round 1: ways with 1 edge · round 2: with 2 edges","…","round V: still better → negative circle"],"hl":[2]}},
      f: [["bell","mem","good","…"]], note: "for _ in range(V - 1): for a, b, w in edges: if dist[a] + w < dist[b]: dist[b] = dist[a] + w", m: ["round 1: ways with 1 edge · round 2: with 2 edges","…","round V: still better → negative circle"] },
    { tag: "CASE", n: "At most k stops", h: "What is the cheapest flight with one change?", 
      p: ["A popular interview question, and a trap for Dijkstra: the cheapest way to a town may use up too many stops, while a dearer one with fewer stops would still reach the goal. One distance per town is not enough. Bellman-Ford gives the answer almost for free, because round i stands for ways with at most i edges. So with k stops do exactly k + 1 rounds.",
          "But care is needed: within a round you must calculate only with the values of the round before. If you change the same list while going over it, a value can travel over several edges in one round, and there are too many stops in it. So copy the list at the beginning of each round: read from the old one, write into the new one. The alternative is Dijkstra on states `(town, stops)`: the node contains everything one needs to know in order to go on, exactly as in the last lesson."],
      c: ["key","k stops = k + 1 rounds, and each round reads only from the copy of the last one."], on: ["bell"], o: {"mem":{"l":"At most k stops","c":["a→b 1, b→c 1, a→c 5, no stop allowed","with a copy: c = 5","without one: c = 2, wrong"],"hl":[2]}},
      f: [["bell","mem","good","with a copy: c = 5"]], note: "for _ in range(k + 1): old = dist.copy(); for a, b, w in flights: dist[b] = min(dist[b], old[a] + w)", m: ["a→b 1, b→c 1, a→c 5, no stop allowed","with a copy: c = 5","without one: c = 2, wrong"] },
    { tag: "CASE", n: "0-1 BFS", h: "What if an edge costs either nothing or one?", 
      p: ["In a maze a free square costs 0, breaking a wall costs 1. How few walls do you have to break? Dijkstra solves it, but the heap is not needed. Take a `deque`: a neighbour that costs 0 goes to the front, one that costs 1 to the back. So the queue always stays sorted: first all with distance d, then all with d + 1. That is O(V + E), without the logarithm.",
          "Two details. Here you must allow a better value to come later, so compare as in Dijkstra: `if new < dist[...]`, and not only “already seen”. And the pattern appears in disguise: signs in a grid that show directions, where turning one costs 1 and following it costs 0; or changes of a bus line, where staying on it is free. If the weights are small whole numbers up to k, you can do the same with k + 1 queues; one calls that Dial’s algorithm, and naming it is enough."],
      c: ["key","Cost 0 to the front, cost 1 to the back: the deque stays sorted, no heap needed."], on: ["star"], o: {"mem":{"l":"0-1 BFS","c":["free square: appendleft · wall: append","the queue holds only d and d + 1","O(V + E)"],"hl":[2]}},
      f: [["star","mem","good","the queue holds only d and d + 1"]], note: "(queue.appendleft if w == 0 else queue.append)(new)", m: ["free square: appendleft · wall: append","the queue holds only d and d + 1","O(V + E)"] },
    { tag: "CONCEPT", n: "A*", h: "How does knowledge about the goal help?", 
      p: ["Dijkstra spreads in all directions, also away from the goal. On a map you know more: from here it is at least as far as the crow flies. A* sorts the heap by `distance so far + estimated rest`. Places in the direction of the goal come first, and large parts of the map are never touched. With an estimate of 0 it is Dijkstra again.",
          "The result is right only if the estimate is never too large. If it promises more than the true rest, the best way may be pushed aside and the goal reached by a worse one before. Such an estimate, never too large, is called admissible. If it is in addition consistent, that is, it falls along an edge by no more than the length of the edge, then each node is final when it is taken out, as in Dijkstra. In grids with four directions the Manhattan distance does this: `abs(dr) + abs(dc)`, times the cheapest cost of a step. With diagonal steps this would be too large."],
      c: ["key","Sort by `g + h`. The estimate h may be too small, but never too large."], on: ["star"], o: {"mem":{"l":"A*","c":["g = 7 so far, h = 5 at least left","f = 12","nearer to the goal comes first"],"hl":[2]}},
      f: [["star","mem","good","f = 12"]], note: "heappush(heap, (d + h(m), d, m)) with h(m) = abs(gr - r) + abs(gc - c)", m: ["g = 7 so far, h = 5 at least left","f = 12","nearer to the goal comes first"] },
    { tag: "CASE", n: "All pairs", h: "What if you need every distance?", 
      p: ["From each node to each other: with Dijkstra from each start it is O(V · E log V). For small, dense graphs there is something shorter, Floyd-Warshall: three nested loops. For each node k ask for all pairs whether the detour over k is shorter. The order of the loops matters: k has to be outside, otherwise ways are missed. It costs O(V³) time, so with 400 nodes 64 million steps, in Python already many seconds.",
          "It allows negative edges, and a negative value on the diagonal shows a negative circle. For small graphs with many questions this is often the simplest solution: calculate the table once, then answer each question in O(1). Its little brother asks only whether something can be reached: `reach[i][j] or reach[i][k] and reach[k][j]`. In an interview it is mostly enough to know the name, the three loops with k outside, and when it is worth it."],
      c: ["key","Floyd-Warshall: three loops, k outside, O(V³). For small graphs and many questions."], on: ["bell"], o: {"mem":{"l":"All pairs","c":["i → j costs 9, i → k → j costs 3 + 4","7 < 9","the detour over k is better"],"hl":[2]}},
      f: [["bell","mem","good","7 < 9"]], note: "for k in N: for i in N: for j in N: d[i][j] = min(d[i][j], d[i][k] + d[k][j])", m: ["i → j costs 9, i → k → j costs 3 + 4","7 < 9","the detour over k is better"] },
    { tag: "THEORY", n: "Which one when?", h: "The decision in one table", 
      p: ["Ask in this order. Are all edges equal? BFS. Only 0 and 1? Deque. None negative? Dijkstra, and with one goal and a good estimate A*. Negative ones? Bellman-Ford, or, if there are no circles at all, something still simpler: go through the nodes in topological order and relax each edge once, O(V + E). This also finds longest ways, which is useful for project plans. Is the number of edges limited? Bellman-Ford with rounds, or states.",
          "In Python the constant counts too. With weights as floating-point numbers sums are inexact, so do not compare for equality; with money take whole cents. For large networks one does not write this oneself: `networkx` for convenience, `scipy.sparse.csgraph` for speed, PostGIS with pgRouting for roads. Real route planners prepare the map beforehand for hours, so that a question then takes milliseconds. But the core is still “always take the nearest one”."],
      c: ["key","Equal: BFS. 0/1: deque. Not negative: Dijkstra. Negative or limited edges: Bellman-Ford."], on: ["weights"], o: {"mem":{"l":"Which one when?","c":["project plan without circles, longest way","topological order","O(V + E)"],"hl":[2]}},
      f: [["weights","mem","good","topological order"]], note: "scipy.sparse.csgraph.dijkstra · networkx.shortest_path(G, a, b, weight=\"km\")", m: ["project plan without circles, longest way","topological order","O(V + E)"],
      table: [["Algorithm","Time","Negative edges"],["BFS, 0-1 BFS","O(V + E)","no"],["Dijkstra, A*","O(E log V)","no"],["Bellman-Ford","O(V · E)","yes"],["Floyd-Warshall","O(V³)","yes"]] },
    { tag: "CASE", n: "In real work", h: "Where do weights hide?", 
      p: ["Networks choose their routes in this way: OSPF, a protocol inside companies, runs Dijkstra in each router, and older distance-vector protocols are Bellman-Ford spread over many computers. Text comparison looks for the cheapest way through a grid of changes. Games let their figures walk with A*. In logistics the weights change all the time, as they depend on traffic, and then the time of departure belongs to the state.",
          "Two things matter more in practice than the algorithm. First: what is the weight, really? Time, money and risk do not simply add up; somebody has to decide what a minute costs. Second: the weights are old. A plan that was calculated on yesterday’s traffic is wrong, however exact it was. So service design often asks: how long may a result live in the cache, and what do we do if an edge disappears while somebody is on the way?"],
      c: ["key","The hard question is mostly not the algorithm but what the weight means."], on: ["weights"], o: {"mem":{"l":"In real work","c":["10 minutes shorter, 4 € toll","cost = minutes · 0.30 + toll","a decision, not mathematics"],"hl":[2]}},
      f: [["weights","mem","good","cost = minutes · 0.30 + toll"]], note: "weight = minutes * value_of_time + toll", m: ["10 minutes shorter, 4 € toll","cost = minutes · 0.30 + toll","a decision, not mathematics"] },
    { tag: "INTERVIEW", n: "A task aloud", h: "“How long until all computers have the message?”", 
      p: ["“A network with delays per connection, a signal starts at computer k. The computers are nodes, the delays are weights, they are positive. The message reaches each one by the shortest way, so I need all shortest distances from k, and the answer is the largest of them. If one cannot be reached, -1.” In five sentences everything has been said, and only now do you write. This translation, “the last one counts, so the maximum of the shortest distances”, is the actual task.",
          "While writing say the three points that are listened for: heap by distance, skip old entries, relax edges. Then the costs: O(E log V). Then come the variations: “And with negative delays?” Bellman-Ford. “And only one goal?” Stop when it is taken out. “At most k stations?” Rounds or states. If you can say for each variation what would change, nobody will ask you for more code."],
      c: ["key","Translate, justify the choice by the weights, then write. Have the variations ready."], on: ["dij"], o: {"mem":{"l":"A task aloud","c":["distances from k: 0, 1, 1, 2","the last one counts","2"],"hl":[2]}},
      f: [["dij","mem","good","the last one counts"]], note: "return max(dist.values()) if len(dist) == n else -1", m: ["distances from k: 0, 1, 1, 2","the last one counts","2"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["First the weights. Equal ones: BFS. 0 and 1: a deque with two ends. Not negative: Dijkstra, a heap of `(distance, node)`, with old entries skipped; the nearest one is final. Negative ones: V − 1 rounds over all edges, and a further one to find a negative circle. Limited number of edges: exactly so many rounds, reading from the copy.",
          "A* adds an estimate that is never too large. Floyd-Warshall gives all pairs with three loops, k outside. The distance may also be a maximum or a tuple, as long as going on never makes it better. And before you write: what is the node, what is the weight, and what exactly is asked, one distance, all, or the largest of them? Test with an unreachable node, start equals goal, and two edges between the same nodes."],
      c: ["key","The weights choose the algorithm. The nearest one is final only without negative edges."], on: ["weights"], o: {"mem":{"l":"The rules","c":["a new task","equal? 0/1? negative? limited?","the tool is clear"],"hl":[2]}},
      f: [["weights","mem","good","equal? 0/1? negative? limited?"]], note: "test: unreachable, start == goal, parallel edges, weight 0", m: ["a new task","equal? 0/1? negative? limited?","the tool is clear"],
      table: [["Variation","Change"],["only one goal","stop when taken out"],["smallest largest step","`max(d, w)`"],["at most k stops","k + 1 rounds with a copy"],["goal with position","A*, heap by `g + h`"]] },
  ],
  code: { title: 'PYTHON', name: "dijkstra.py", src: `import heapq
from math import inf

roads = {"home": [("work", 30), ("park", 5)], "park": [("shop", 5), ("home", 5)],
         "shop": [("work", 6), ("park", 5)], "work": [], "island": [("home", 1)]}

def dijkstra(graph, start, goal=None, add=lambda d, w: d + w):
    dist, came, heap, taken = {start: 0}, {start: None}, [(0, start)], []
    while heap:
        d, node = heapq.heappop(heap)
        if d > dist[node]:
            continue                                     # out of date
        taken.append(node)
        if node == goal:
            break                                        # final only now
        for m, w in graph[node]:
            new = add(d, w)
            if new < dist.get(m, inf):                   # relax
                dist[m], came[m] = new, node
                heapq.heappush(heap, (new, m))
    return dist, came, taken

def way(came, goal):
    out = []
    while goal is not None:
        out.append(goal)
        goal = came[goal]
    return out[::-1]

dist, came, taken = dijkstra(roads, "home")
print("distances:", dist, "| in the order:", taken)
print("way to work:", way(came, "work"), "| island:", dist.get("island", "not reachable"))
print("only to the park, taken:", dijkstra(roads, "home", "park")[2])

hills = {"a": [("b", 9), ("c", 4)], "b": [("d", 1)], "c": [("d", 7)], "d": []}
print("smallest largest step a → d:", dijkstra(hills, "a", add=max)[0]["d"], "| smallest sum:", dijkstra(hills, "a")[0]["d"])

refund = {"a": [("b", 2), ("c", 5)], "b": [("d", 1)], "c": [("b", -4)], "d": []}
print("negative edge, stop at b:", dijkstra(refund, "a", "b")[0]["b"], "(true: 1)")`, out: `distances: {'home': 0, 'work': 16, 'park': 5, 'shop': 10} | in the order: ['home', 'park', 'shop', 'work']
way to work: ['home', 'park', 'shop', 'work'] | island: not reachable
only to the park, taken: ['home', 'park']
smallest largest step a → d: 7 | smallest sum: 10
negative edge, stop at b: 2 (true: 1)
` },
  codes: [{ title: 'PYTHON', name: "bellman_ford.py", src: `from math import inf, log

def bellman_ford(nodes, edges, start):
    dist = dict.fromkeys(nodes, inf)
    dist[start] = 0
    for round_ in range(len(nodes)):
        changed = False
        for a, b, w in edges:
            if dist[a] + w < dist[b] - 1e-12:
                dist[b], changed = dist[a] + w, True
        if not changed:
            return dist, round_
    raise ValueError("negative circle")                  # round V still improved something

edges = [("a", "b", 2), ("a", "c", 5), ("c", "b", -4), ("b", "d", 1)]
print(bellman_ford("abcd", edges, "a"))
try:
    bellman_ford("abcd", edges + [("d", "c", 1)], "a")
except ValueError as e:
    print("with d → c:", e)

def cheapest(n, flights, src, dst, stops, copy=True):
    dist = [inf] * n
    dist[src] = 0
    for _ in range(stops + 1):
        old = dist.copy() if copy else dist
        for a, b, price in flights:
            dist[b] = min(dist[b], old[a] + price)
    return dist[dst]

flights = [(0, 1, 100), (1, 2, 100), (2, 3, 100), (0, 3, 500), (1, 3, 350)]
print("at most 0, 1, 2 stops:", [cheapest(4, flights, 0, 3, k) for k in range(3)])
print("forgot the copy, 0 stops:", cheapest(4, flights, 0, 3, 0, copy=False), "- wrong")

rates = [("EUR", "USD", 1.10), ("USD", "GBP", 0.80), ("GBP", "EUR", 1.15), ("USD", "EUR", 0.90)]
print("one round trip:", round(1.10 * 0.80 * 1.15, 4))
try:
    bellman_ford(["EUR", "USD", "GBP"], [(a, b, -log(r)) for a, b, r in rates], "EUR")
except ValueError as e:
    print("made-up exchange rates:", e, "= profit in a circle")`, out: `({'a': 0, 'b': 1, 'c': 5, 'd': 2}, 1)
with d → c: negative circle
at most 0, 1, 2 stops: [500, 450, 300]
forgot the copy, 0 stops: 300 - wrong
one round trip: 1.012
made-up exchange rates: negative circle = profit in a circle
` }, { title: 'PYTHON', name: "grid_search.py", src: `import heapq
from collections import deque

def around(grid, r, c):
    for dr, dc in ((1, 0), (0, 1), (-1, 0), (0, -1)):
        if 0 <= r + dr < len(grid) and 0 <= c + dc < len(grid[0]):
            yield r + dr, c + dc

def walls_to_break(maze):                                # 0-1 BFS
    goal = (len(maze) - 1, len(maze[0]) - 1)
    dist, queue = {(0, 0): 0}, deque([(0, 0)])
    while queue:
        spot = queue.popleft()
        if spot == goal:
            return dist[spot]
        for r, c in around(maze, *spot):
            w = maze[r][c] == "#"
            if dist[spot] + w < dist.get((r, c), 10**9):
                dist[r, c] = dist[spot] + w
                (queue.append if w else queue.appendleft)((r, c))
print("walls to break:", walls_to_break([".#.#.", ".####", "..#.."]), walls_to_break(["...", ".#.", "..."]))

def a_star(grid, start, goal, h):
    dist, heap, looked = {start: 0}, [(h(start), 0, start)], 0
    while heap:
        _, d, spot = heapq.heappop(heap)
        if d > dist[spot]:
            continue
        looked += 1
        if spot == goal:
            return d, looked
        for r, c in around(grid, *spot):
            new = d + grid[r][c]
            if new < dist.get((r, c), 10**9):
                dist[r, c] = new
                heapq.heappush(heap, (new + h((r, c)), new, (r, c)))

field = [[1] * 41 for _ in range(41)]
start, goal = (20, 10), (20, 30)
manhattan = lambda p: abs(p[0] - goal[0]) + abs(p[1] - goal[1])
print("cost, squares looked at: Dijkstra", a_star(field, start, goal, lambda p: 0), "| A*", a_star(field, start, goal, manhattan))

swamp = [[1, 9, 1], [1, 9, 1], [1, 1, 1]]
true = a_star(swamp, (0, 0), (0, 2), lambda p: 0)[0]
lied = a_star(swamp, (0, 0), (0, 2), lambda p: 20 if p[0] else 0)[0]
print("swamp: right", true, "| estimate too large", lied)

def floyd_warshall(d):
    n = range(len(d))
    for k in n:                                          # k must be outside
        for i in n:
            for j in n:
                d[i][j] = min(d[i][j], d[i][k] + d[k][j])
    return d
X = float("inf")
print("all pairs:", floyd_warshall([[0, 3, X, 7], [8, 0, 2, X], [5, X, 0, 1], [2, X, X, 0]]))`, out: `walls to break: 1 0
cost, squares looked at: Dijkstra (20, 711) | A* (20, 21)
swamp: right 6 | estimate too large 10
all pairs: [[0, 3, 5, 6], [5, 0, 2, 3], [3, 6, 0, 1], [2, 5, 7, 0]]
` }],
  quiz: [["When is a node final in Dijkstra’s algorithm?",["When it is seen for the first time","When it is taken out of the heap with its current distance","Only at the very end"],1,"Then all other open nodes are at least as far away, and edges are not negative."],["Flights with at most one stop. Why must each round read from a copy?",["To save memory","Otherwise a value travels over several edges in one round","So that the list stays sorted"],1,"Then ways with too many stops would be counted."],["What must an estimate for A* fulfil?",["It must be exact","It must never be larger than the true rest","It must be the same everywhere"],1,"If it is too large, the best way can be pushed aside."]],
  cheat: ["Equal weights: BFS. 0 and 1: deque. None negative: Dijkstra. Negative: Bellman-Ford.","Dijkstra: heap `(d, node)`; `if d > dist[node]: continue`; relax edges. O(E log V).","Goal: stop when it is taken out, not when it is first seen.","Relax: `if d + w < dist.get(m, inf): dist[m] = d + w; came[m] = node`.","Bellman-Ford: V − 1 rounds over all edges, O(V · E); round V improves → negative circle.","At most k stops: k + 1 rounds, `old = dist.copy()`, read from old.","0-1 BFS: weight 0 → `appendleft`, weight 1 → `append`. A*: heap by `g + h`, h never too large.","All pairs: Floyd-Warshall, `for k` outside, O(V³)."],
}),
/* == end shortest-paths == */
/* == topological-union-find == */
'topological-union-find': lesson({
  min: 28,
  learn: ["Bring dependent tasks into a valid order","Write Kahn’s algorithm and find the circle","Use `graphlib`, also for work in parallel","Join groups quickly with union-find","Build a minimum spanning tree with Kruskal","Tell apart tasks for each of the three tools"],
  met: ["Input", "Operation", "Result"],
  boxes: [["topo","Topological order","list","first what is needed"],["lib","graphlib","box","ready made in Python"],["uf","Union-find","branch","who belongs together?"],["mst","Spanning tree","scale","join all, cheaply"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "First socks, then shoes", h: "Which tasks have an order that is only partly fixed?", 
      p: ["You cannot put on shoes before socks, but whether the shirt or the trousers come first does not matter. Build steps, database migrations, courses at university, cells in a spreadsheet: everywhere some things depend on others, and between the rest there is freedom. Somebody has to find an order in which each thing comes after everything it needs. This is called a topological order.",
          "Two more questions belong to this lesson, since they also look at the graph as a whole and not at single ways. First: which things belong together if new connections keep arriving? For this there is union-find, a structure with ten lines and astonishing speed. Second: how do I join all places with as little cable as possible? This is the minimum spanning tree, and Kruskal’s way of finding it uses union-find. All three are popular in interviews because they are short, if you know the idea."],
      c: ["key","Order with dependencies, groups that grow, cheapest network: three questions, three tools."], on: ["topo"], o: {"mem":{"l":"First socks, then shoes","c":["socks → shoes, trousers → shoes, shirt","several orders are right","shoes only after both"],"hl":[2]}},
      f: [["topo","mem","good","several orders are right"]], note: "needs = {\"shoes\": {\"socks\", \"trousers\"}}", m: ["socks → shoes, trousers → shoes, shirt","several orders are right","shoes only after both"] },
    { tag: "CONCEPT", n: "What nothing waits for", h: "How does Kahn’s algorithm find the order?", 
      p: ["Count for each task how many things it still waits for; this is its in-degree. Whoever has 0 can start. Take one of those, put it into the result, and tell all that wait for it: one less. If one of them comes down to 0, it can start too. So it goes on until nothing is left. It is BFS, only that a node enters the queue not when it is first seen but when the last of its conditions is met.",
          "Each task is taken once, and each dependency crossed out once: O(V + E). If several are ready at the same time, the choice is free, and that is why there are mostly many correct orders. If the task wants a certain one, for example the alphabetically smallest, take a heap instead of the queue. And be careful with the direction: “a needs b” is an edge from b to a, because b comes first. Half of all wrong solutions have turned this round."],
      c: ["key","Take what waits for nothing, cross it out everywhere, repeat."], on: ["topo"], o: {"mem":{"l":"What nothing waits for","c":["in-degree shoes 2","socks done: 1 · trousers done: 0","shoes ready"],"hl":[2]}},
      f: [["topo","mem","good","socks done: 1 · trousers done: 0"]], note: "ready = deque(t for t in tasks if waits[t] == 0)", m: ["in-degree shoes 2","socks done: 1 · trousers done: 0","shoes ready"] },
    { tag: "PROBLEM", n: "Nothing is ready", h: "What if everything waits for something else?", 
      p: ["A needs B, B needs C, C needs A. None of the three ever comes down to 0. Kahn’s algorithm simply ends, and its result is too short. That is the test for a circle: are fewer tasks in the result than there are tasks, then the rest contains a circle. No order exists then. “Can you finish all courses?” is exactly this question, and the comparison of two lengths answers it.",
          "Never forget this comparison, because otherwise you return an incomplete order and nobody notices. For the user the length is not enough: they want to know which ones form the circle. Among the rest are also tasks that only wait for the circle but do not belong to it. To find the circle itself, start at any of the rest and always go to something it still waits for; at some point you meet one for the second time, and from there on it is the circle. Such a message saves an hour of searching."],
      c: ["warn","Is the result shorter than the number of tasks? Then there is a circle, and no order."], bad: ["topo"], o: {"mem":{"l":"Nothing is ready","c":["5 tasks, result has 2","3 are left","circle among them"],"hl":[2]}},
      f: [["topo","mem","bad","3 are left"]], note: "if len(order) < len(tasks): raise ValueError(\"circle\")", m: ["5 tasks, result has 2","3 are left","circle among them"] },
    { tag: "CASE", n: "graphlib", h: "What does Python bring along?", 
      p: ["Since Python 3.9 there is `graphlib.TopologicalSorter`. You give it a dictionary from each task to what it **needs**: `{\"shoes\": {\"socks\", \"trousers\"}}`. Note the direction; it is the opposite of an ordinary adjacency list with arrows forwards. `static_order()` gives an iterator over a valid order. If there is a circle, a `CycleError` is raised, and in `e.args[1]` stands the circle itself, first and last element the same.",
          "Things that appear only as a condition do not need an entry of their own; they are included automatically. With `add(task, *needs)` you can build it step by step. Which of several correct orders you get is not promised by the documentation, so do not write a test that compares with one fixed list. Test the property instead: does each thing stand behind everything it needs? This is a good example of a test that checks what is meant and not what happens to come out."],
      c: ["key","`TopologicalSorter({task: what it needs})`, `static_order()`, `CycleError` with the circle."], on: ["lib"], o: {"mem":{"l":"graphlib","c":["{\"shoes\": {\"socks\"}}","static_order()","socks, shoes"],"hl":[2]}},
      f: [["lib","mem","good","static_order()"]], note: "from graphlib import TopologicalSorter, CycleError", m: ["{\"shoes\": {\"socks\"}}","static_order()","socks, shoes"] },
    { tag: "CASE", n: "In parallel", h: "How do you do independent tasks at the same time?", 
      p: ["A finished list says one after the other. But whoever builds software wants to use eight cores. For this `TopologicalSorter` has a second way: `prepare()` checks for circles, `get_ready()` gives everything that can start now, and `done(x)` reports that x is finished, whereby others become ready. As long as `is_active()` is true, there is something left. The work itself you give to a pool of threads, processes, or to asyncio.",
          "If you always wait for the whole group, you get levels: everything in level 0 needs nothing, level 1 only things from level 0. That is easy to understand but wastes time, because one slow task holds up everybody. It is better to report each task as soon as it is finished. The shortest possible total time is the longest way through the graph, the critical path; even with endless cores it cannot go faster. If you want to be quicker, shorten something on this path; anywhere else it brings nothing."],
      c: ["key","`prepare`, `get_ready`, `done`: start whatever is ready, report whatever is finished."], on: ["lib"], o: {"mem":{"l":"In parallel","c":["level 0: socks, shirt, trousers · level 1: shoes","together 2 rounds","not 4 steps"],"hl":[2]}},
      f: [["lib","mem","good","together 2 rounds"]], note: "while ts.is_active(): for t in ts.get_ready(): run(t); ts.done(t)", m: ["level 0: socks, shirt, trousers · level 1: shoes","together 2 rounds","not 4 steps"] },
    { tag: "CONCEPT", n: "Backwards from the end", h: "How does depth first give the order?", 
      p: ["There is a second way to a topological order, with DFS. Walk from a task to everything that needs it, and note each task when you leave it, when everything behind it is finished. The last one noted needs nothing any more that comes later. So turned round this list is a valid order. If you walk along “needs” instead, turning round is not necessary: first the conditions are noted, then the task itself.",
          "With the three colours from the lesson on graphs this version finds circles too, and knows them exactly, because they lie on the current way. It is short, but recursive. So for large data from outside take Kahn. What do you gain from an order? You can calculate on it: longest way, number of ways, earliest finishing time. In one pass, since everything a node needs has been calculated before. Exactly this is dynamic programming on a graph, and you will see it again in the next lesson."],
      c: ["key","DFS: note when leaving. Along “needs” the order is right at once, otherwise turn it round."], on: ["topo"], o: {"mem":{"l":"Backwards from the end","c":["start(task) = max(end of all it needs)","one pass in this order","critical path"],"hl":[2]}},
      f: [["topo","mem","good","one pass in this order"]], note: "end[t] = cost[t] + max((end[n] for n in needs[t]), default=0)", m: ["start(task) = max(end of all it needs)","one pass in this order","critical path"] },
    { tag: "CONCEPT", n: "Who belongs together?", h: "What is union-find?", 
      p: ["Friendships arrive one after the other, and in between somebody asks: do Ada and Zoe belong to the same group? A new BFS for each question would be expensive. Union-find keeps groups as little trees: each element points to a parent, and at the top stands the representative of the group, which points to itself. `find(x)` climbs up to it. Two elements belong together if they have the same representative. `union(a, b)` hangs one representative below the other.",
          "That is all: a dictionary or a list `parent` and two short functions. If you count one down at each successful union, you always know the number of groups. The structure can only join, not separate. If edges disappear, go through the events backwards, if you know them all beforehand: then disappearing turns into arriving. And it does not know any ways: it answers whether two are connected, not how."],
      c: ["key","Each group has one representative. The same representative means the same group."], on: ["uf"], o: {"mem":{"l":"Who belongs together?","c":["a → b ← c, d","find(a) = b, find(c) = b","a and c together, d not"],"hl":[2]}},
      f: [["uf","mem","good","find(a) = b, find(c) = b"]], note: "def find(x): while parent[x] != x: x = parent[x]; return x", m: ["a → b ← c, d","find(a) = b, find(c) = b","a and c together, d not"] },
    { tag: "SOLUTION", n: "Two tricks", h: "Why is union-find nearly constant?", 
      p: ["Done naively, the trees become chains, and `find` costs O(n). Two small additions prevent this. Path compression: while climbing, hang everything you pass directly higher, so that the next question is short. In one line inside the loop: `parent[x] = parent[parent[x]]`, each one jumps to its grandparent. Union by size: always hang the smaller group below the larger one, so that few elements get one level deeper.",
          "With both, m operations on n elements cost O(m · α(n)). α is the inverse Ackermann function, which grows so slowly that it is at most 4 for every number you will ever meet. So say “practically constant”. With only one of the two tricks it is O(log n) on average per operation, which is also enough in an interview. The most common mistake: `parent[a] = b` instead of `parent[find(a)] = find(b)`. Then you do not join two groups, but tear a out of its own."],
      c: ["key","Compress while climbing, and small below large. Always join the representatives, never the elements."], on: ["uf"], o: {"mem":{"l":"Two tricks","c":["chain a → b → c → d","find(a)","a → c, then shorter and shorter"],"hl":[2]}},
      f: [["uf","mem","good","find(a)"]], note: "ra, rb = find(a), find(b); if ra == rb: return False; parent[small] = large", m: ["chain a → b → c → d","find(a)","a → c, then shorter and shorter"],
      table: [["Version","Per operation"],["naive","O(n)"],["one trick","O(log n)"],["both","practically constant"]] },
    { tag: "CASE", n: "The edge too many", h: "How do you find the connection that closes a circle?", 
      p: ["A network should be a tree, but somebody has laid one cable too many. Which one? Go through the cables and join both ends. If `union` says that both already belong to the same group, there was a way between them before, so this cable closes a circle. That is a use of the return value: let `union` return `True` if it has really joined something. With it many solutions shrink to one line.",
          "The same pattern: is a network with n nodes a tree? Exactly n − 1 edges, and each union succeeds. How many cables have to be moved so that all are connected? If there are fewer than n − 1 cables, it is impossible, otherwise groups minus one. When were all connected for the first time? Sort by time, and join until one group is left. Merging accounts by shared addresses works as well. Whenever connections arrive one by one and only “together or not” matters, think of union-find."],
      c: ["key","`union` returns False: both were connected already, so this edge closes a circle."], on: ["uf"], o: {"mem":{"l":"The edge too many","c":["1–2, 2–3, 1–3","1 and 3 already in the same group","1–3 is one too many"],"hl":[2]}},
      f: [["uf","mem","good","1 and 3 already in the same group"]], note: "extra = [e for e in edges if not uf.union(*e)]", m: ["1–2, 2–3, 1–3","1 and 3 already in the same group","1–3 is one too many"] },
    { tag: "CONCEPT", n: "The cheapest network", h: "What is a minimum spanning tree?", 
      p: ["Five villages shall get electricity. Each possible cable has a price. You are looking for a selection of cables that joins all, as cheaply as possible. A circle in it would be wasted money, for one cable in it could be left out. So the solution is a tree over all nodes, with n − 1 edges: the minimum spanning tree. It is not the same as shortest ways: between two villages the way in this tree may be long; only the sum is as small as possible.",
          "Kruskal’s algorithm is delightfully simple: sort all edges by price, take the cheapest one, unless it closes a circle; go on until n − 1 edges are chosen. Whether it closes a circle is said by union-find. The cost is that of sorting, O(E log E). Why may you be so greedy? Look at any division of the villages into two parts: some cable has to cross the border, and the cheapest one across it is never a mistake. If a solution used another one, you could exchange them and it would not become dearer."],
      c: ["key","Sort by price, take each edge that does not close a circle. n − 1 edges and done."], on: ["mst"], o: {"mem":{"l":"The cheapest network","c":["prices 1, 2, 3, 4, 5","3 closes a circle: leave it out","1 + 2 + 4 …"],"hl":[2]}},
      f: [["mst","mem","good","3 closes a circle: leave it out"]], note: "total = sum(w for w, a, b in sorted(edges) if uf.union(a, b))", m: ["prices 1, 2, 3, 4, 5","3 closes a circle: leave it out","1 + 2 + 4 …"] },
    { tag: "CASE", n: "Prim, and grouping", h: "What is the other way, and what else can you do with it?", 
      p: ["Prim’s algorithm grows from one place: always take the cheapest edge that leads from the tree so far to a new node. With a heap it looks like Dijkstra, with one difference: the weight of the single edge counts, not the distance from the start. It suits dense graphs, or points in the plane, where the edges are not stored but calculated. With points in the plane every pair is an edge, so n² of them; then a simple list with the smallest distance to the tree, without a heap, is best: O(n²).",
          "Kruskal can do more than cables. Stop it early, as soon as k groups are left: then the points are divided into k groups with the largest possible distance between them. This is a simple form of clustering. And if a new edge arrives later, you need not begin from the start: add it, find the circle, and remove its dearest edge. The tree remains minimal."],
      c: ["key","Prim: grows from one place, a heap by edge weight. Kruskal: sorts everything, joins groups."], on: ["mst"], o: {"mem":{"l":"Prim, and grouping","c":["Dijkstra: heap by d + w","Prim: heap by w alone","one small difference"],"hl":[2]}},
      f: [["mst","mem","good","Prim: heap by w alone"]], note: "heappush(heap, (w, other)) # Prim, not d + w", m: ["Dijkstra: heap by d + w","Prim: heap by w alone","one small difference"],
      table: [["Situation","Choice"],["list of edges, sparse","Kruskal"],["dense, points in the plane","Prim"],["only k groups wanted","Kruskal, stop early"]] },
    { tag: "THEORY", n: "Which one when?", h: "How do you recognise the three?", 
      p: ["“Order”, “before”, “requires”, “can all be finished?”: topological order. Edges have a direction here. If the question is about the shortest total time, calculate along this order. “Connected”, “same group”, “after which connection”, “one too many”: union-find, without direction. “Join all as cheaply as possible”: spanning tree. For one single question about groups in a finished graph, BFS is just as good and simpler; union-find wins if questions and new edges alternate.",
          "Two borders. Union-find on directed graphs is mostly wrong: a circle without regard to direction need not be a real circle, as with two ways that meet again. And a spanning tree with directed edges is another problem with another algorithm. In both cases it helps to draw three nodes and to test the idea on them. That takes one minute, and saves you a wrong solution in an interview."],
      c: ["key","Direction and order: topological. Groups without direction: union-find. Cheap network: Kruskal."], on: ["topo"], o: {"mem":{"l":"Which one when?","c":["a → b, a → c, b → d, c → d","union-find says circle","directed there is none"],"hl":[2]}},
      f: [["topo","mem","good","union-find says circle"]], note: "directed circle → colours or Kahn, never union-find", m: ["a → b, a → c, b → d, c → d","union-find says circle","directed there is none"] },
    { tag: "INTERVIEW", n: "A task aloud", h: "“In which order should we run the migrations?”", 
      p: ["“Each migration names the ones it needs. That is a directed graph, and I am looking for a topological order. Is there always one? Only without a circle, so I must report it, best with the names. If several are possible, should the order be stable? I would take the alphabetical one, so that every run is the same.” With this last question you show practice: an order that changes from run to run makes errors hard to repeat.",
          "Then you write Kahn with a heap: count, take ready ones, cross out, compare lengths. O((V + E) log V) because of the heap. Afterwards: “At work I would use `graphlib`, with `CycleError` for the message.” And the follow-up: “Two can run in parallel. How much faster will it get?” The critical path is the limit. Who also asks what happens if a migration fails in the middle has thought beyond the algorithm: what depends on it must not run, the rest may."],
      c: ["key","Ask about circles, about a stable order, and about failure in the middle."], on: ["lib"], o: {"mem":{"l":"A task aloud","c":["several ready ones","heap instead of deque","the same order each time"],"hl":[2]}},
      f: [["lib","mem","good","heap instead of deque"]], note: "heapify(ready); task = heappop(ready)", m: ["several ready ones","heap instead of deque","the same order each time"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["Topological order: count what each one waits for, take whoever is at 0, cross out, repeat. If the result is too short, there is a circle. `graphlib.TopologicalSorter` does all of this for you, wants “task: what it needs”, and can also hand out work in parallel. Along this order you calculate longest ways in one pass.",
          "Union-find: a parent for each, `find` with compression, `union` on the representatives, and a return value that says whether something was joined. Kruskal: sort the edges, take each one that joins something new, until n − 1 are chosen. All three are less than fifteen lines. And test on the special cases: no edges at all, an edge from a node to itself, the same edge twice, a circle, and nodes that appear in no edge."],
      c: ["key","Count to zero, join representatives, sort and join. Three times under fifteen lines."], on: ["topo"], o: {"mem":{"l":"The rules","c":["“before”, “together”, “cheapest network”","Kahn, union-find, Kruskal","O(V + E), ≈ O(1), O(E log E)"],"hl":[2]}},
      f: [["topo","mem","good","Kahn, union-find, Kruskal"]], note: "test: no edges, self-loop, double edge, circle, lonely node", m: ["“before”, “together”, “cheapest network”","Kahn, union-find, Kruskal","O(V + E), ≈ O(1), O(E log E)"],
      table: [["Task","Tool"],["order, can all be done?","Kahn, `graphlib`"],["shortest total time","longest way along the order"],["same group? edge too many?","union-find"],["join all cheaply","Kruskal, Prim"]] },
  ],
  code: { title: 'PYTHON', name: "order.py", src: `from collections import deque
from heapq import heapify, heappop, heappush

def order(needs, stable=False):
    """needs: task → what it needs. A valid order, or ValueError with the circle."""
    tasks = dict.fromkeys(needs) | {n: None for ns in needs.values() for n in ns}
    waits = {t: len(set(needs.get(t, ()))) for t in tasks}
    helps = {t: [] for t in tasks}                       # the arrows turned round
    for t, ns in needs.items():
        for n in set(ns):
            helps[n].append(t)
    ready = [t for t in tasks if waits[t] == 0]
    if stable:
        heapify(ready)
    else:
        ready = deque(ready)
    out = []
    while ready:
        t = heappop(ready) if stable else ready.popleft()
        out.append(t)
        for h in helps[t]:
            waits[h] -= 1
            if waits[h] == 0:
                heappush(ready, h) if stable else ready.append(h)
    if len(out) < len(tasks):
        done = set(out)
        t, way = next(t for t in tasks if t not in done), []
        while t not in way:                              # always on to something still missing
            way.append(t)
            t = next(n for n in needs[t] if n not in done)
        raise ValueError("circle: " + " needs ".join(way[way.index(t):] + [t]))
    return out

clothes = {"shoes": ["socks", "trousers"], "jacket": ["shirt"], "belt": ["trousers"]}
print("one order:   ", order(clothes))
print("alphabetical:", order(clothes, stable=True))
try:
    order({"a": ["b"], "b": ["c"], "c": ["a"], "d": ["a"], "e": []})
except ValueError as e:
    print("ValueError:", e)

cost = {"design": 3, "api": 5, "page": 4, "test": 2, "docs": 1}
needs = {"api": ["design"], "page": ["design"], "test": ["api", "page"], "docs": ["api"]}
end, last = {}, {}
for t in order(needs):
    last[t] = max(needs.get(t, ()), key=end.get, default=None)
    end[t] = cost[t] + end.get(last[t], 0)
t, path = max(end, key=end.get), []
while t:
    path.append(t)
    t = last[t]
print("one after the other:", sum(cost.values()), "| in parallel at least:", max(end.values()), "| critical:", " → ".join(path[::-1]))`, out: `one order:    ['socks', 'trousers', 'shirt', 'shoes', 'belt', 'jacket']
alphabetical: ['shirt', 'jacket', 'socks', 'trousers', 'belt', 'shoes']
ValueError: circle: a needs b needs c needs a
one after the other: 15 | in parallel at least: 10 | critical: design → api → test
` },
  codes: [{ title: 'PYTHON', name: "with_graphlib.py", src: `from concurrent.futures import FIRST_COMPLETED, ThreadPoolExecutor, wait
from graphlib import CycleError, TopologicalSorter

needs = {"api": {"design"}, "page": {"design"}, "test": {"api", "page"}, "docs": {"api"}}
found = list(TopologicalSorter(needs).static_order())
print("valid:", all(found.index(n) < found.index(t) for t in needs for n in needs[t]), "| tasks:", len(found))

try:
    list(TopologicalSorter({"a": {"b"}, "b": {"c"}, "c": {"a"}}).static_order())
except CycleError as e:
    print("CycleError:", e.args[0], "| first and last the same:", e.args[1][0] == e.args[1][-1], len(e.args[1]))

ts, level = TopologicalSorter(needs), 0
ts.prepare()
while ts.is_active():                                    # whole levels
    group = ts.get_ready()
    print("level", level, sorted(group))
    ts.done(*group)
    level += 1

# Better: report each one at once. Not called here, because the browser has no threads.
def run_all(needs, work):
    ts, running, finished = TopologicalSorter(needs), {}, []
    ts.prepare()
    with ThreadPoolExecutor(4) as pool:
        while ts.is_active():
            for t in ts.get_ready():
                running[pool.submit(work, t)] = t
            for f in wait(running, return_when=FIRST_COMPLETED).done:
                f.result()                               # an error stops everything here
                finished.append(running.pop(f))
                ts.done(finished[-1])
    return finished`, out: `valid: True | tasks: 5
CycleError: nodes are in a cycle | first and last the same: True 4
level 0 ['design']
level 1 ['api', 'page']
level 2 ['docs', 'test']
` }, { title: 'PYTHON', name: "union_find.py", src: `class UnionFind:
    def __init__(self, items=()):
        self.parent, self.size, self.groups = {}, {}, 0
        for x in items:
            self.add(x)

    def add(self, x):
        if x not in self.parent:
            self.parent[x], self.size[x] = x, 1
            self.groups += 1

    def find(self, x):
        p = self.parent
        while p[x] != x:
            p[x] = p[p[x]]                               # compress: up to the grandparent
            x = p[x]
        return x

    def union(self, a, b):
        self.add(a)
        self.add(b)
        a, b = self.find(a), self.find(b)
        if a == b:
            return False                                 # were together already
        if self.size[a] < self.size[b]:
            a, b = b, a
        self.parent[b] = a                               # small below large
        self.size[a] += self.size[b]
        self.groups -= 1
        return True

uf = UnionFind("abcde")
print(uf.union("a", "b"), uf.union("c", "d"), uf.union("b", "a"), "| groups:", uf.groups)
uf.union("a", "d")
print("b with c:", uf.find("b") == uf.find("c"), "| b with e:", uf.find("b") == uf.find("e"))

uf = UnionFind()
print("cable too many:", [e for e in [(1, 2), (2, 3), (3, 4), (1, 4), (1, 5)] if not uf.union(*e)])

def kruskal(nodes, edges, groups=1):
    uf, chosen = UnionFind(nodes), []
    for w, a, b in sorted(edges):
        if uf.groups == groups:
            break
        if uf.union(a, b):
            chosen.append((w, a, b))
    if uf.groups > groups:
        raise ValueError("not connected")
    return sum(w for w, *_ in chosen), chosen, uf

cables = [(4, "A", "B"), (1, "B", "C"), (3, "A", "C"), (5, "C", "D"), (2, "D", "E"), (9, "A", "E")]
total, chosen, _ = kruskal("ABCDE", cables)
print("cheapest network:", total, [a + b for _, a, b in chosen])

points = [(0, 0), (1, 0), (0, 1), (9, 9), (9, 8), (20, 0)]
pairs = [((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2, a, b) for i, a in enumerate(points) for b in points[:i]]
uf = kruskal(points, pairs, groups=3)[2]
print("three clusters:", sorted(sorted(p for p in points if uf.find(p) == r) for r in {uf.find(p) for p in points}))

def longest_climb(n, tricks):
    parent, size, worst = list(range(n)), [1] * n, 0
    for i in range(1, n):                                # always join 0 with the next one
        steps, x = 0, 0
        while parent[x] != x:
            x, steps = parent[x], steps + 1
        worst = max(worst, steps)
        a, b = (i, x) if not tricks or size[x] < size[i] else (x, i)
        parent[b] = a
        size[a] += size[b]
    return worst
print("longest climb with 2000 elements: naive", longest_climb(2000, False), "| by size", longest_climb(2000, True), "(0 stays at the top)")`, out: `True True False | groups: 3
b with c: True | b with e: False
cable too many: [(1, 4)]
cheapest network: 11 ['BC', 'DE', 'AC', 'CD']
three clusters: [[(0, 0), (0, 1), (1, 0)], [(9, 8), (9, 9)], [(20, 0)]]
longest climb with 2000 elements: naive 1998 | by size 0 (0 stays at the top)
` }],
  quiz: [["Kahn’s algorithm ends, and the result has fewer tasks than there are. What does this mean?",["Some tasks are superfluous","There is a circle, so no valid order exists","The queue was too short"],1,"The tasks in the circle wait for each other and never come down to 0."],["What does `TopologicalSorter` want as a dictionary?",["Each task with those that come after it","A list of pairs","Each task with what it needs"],2,"`{\"shoes\": {\"socks\"}}`: the direction is the opposite of an adjacency list with arrows forwards."],["`union(a, b)` finds the same representative for both. What do you know?",["They were connected already, so this edge closes a circle","Something went wrong","a and b are equal"],0,"That is why it is useful to let `union` return False in this case."]],
  cheat: ["Kahn: count `waits`, take those with 0, cross out, `waits[h] -= 1`; result too short → circle.","“a needs b” is the edge b → a. Stable order: heap instead of deque.","`TopologicalSorter({task: needs}).static_order()`; `CycleError.args[1]` is the circle.","In parallel: `prepare()`, `get_ready()`, `done(x)`, `is_active()`. Limit: the critical path.","Union-find: `while p[x] != x: p[x] = p[p[x]]; x = p[x]`; always join the representatives, small below large.","`union` returns False → the edge closes a circle. Only for undirected graphs, only joining.","Kruskal: `sorted(edges)`, take if `union(a, b)`, n − 1 edges. O(E log E).","Prim: like Dijkstra, but the heap is sorted by the single edge weight."],
}),
/* == end topological-union-find == */
/* == dp-advanced == */
'dp-advanced': lesson({
  min: 32,
  learn: ["Work with a state of two values, and draw the table","Solve the knapsack, and know why the loop runs backwards","Compare two texts: longest common subsequence and edit distance","Read the changes out of the table, like a diff","Cut intervals: which one last?","Recognise the four families"],
  met: ["Input", "Operation", "Result"],
  boxes: [["two","Two values","box","rows and columns"],["pack","Knapsack","scale","take or leave, with a limit"],["text","Two texts","list","diagonal, up, left"],["cut","Intervals","branch","where is the last cut?"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "When one number is not enough", h: "Why does the state get a second dimension?", 
      p: ["In the last lesson one number was enough: step i, amount a, house i. But with a backpack that holds ten kilos you must know two things: which objects are still to be decided, and how much space is left. When comparing two texts, two positions: how far am I in the first, how far in the second? So the state has two values, and the notes become a table with rows and columns.",
          "The way stays the same: state in one sentence, last decision, beginning. Only the picture changes, and it helps: draw the table on paper, small, with real values. Which cells does a cell need? The one above, the one on the left, the one diagonal? The arrows decide the order in which you fill, and how much memory you may save. In this lesson there are four families: knapsack, two texts, grid, interval. Whoever knows them recognises most tasks of this kind."],
      c: ["key","Two things to know about where you are: two values in the state, a table with rows and columns."], on: ["two"], o: {"mem":{"l":"When one number is not enough","c":["object i, space left w","text a up to i, text b up to j","a table"],"hl":[2]}},
      f: [["two","mem","good","text a up to i, text b up to j"]], note: "best(i, w) · lcs(i, j) · cut(i, j)", m: ["object i, space left w","text a up to i, text b up to j","a table"] },
    { tag: "CASE", n: "The way through a grid", h: "How does a table get filled?", 
      p: ["A robot goes from the top left to the bottom right, only right or down. Each square costs something. What is the cheapest way? The last step came from above or from the left, so `cost(r, c) = grid[r][c] + min(above, left)`. The edges have only one direction: in the first row you can only come from the left. Fill row by row, and everything you need is there.",
          "Counting the ways works in the same way: `ways = above + left`, and a blocked square gets 0. This task is the best exercise for the second dimension, since the table and the picture of the task are the same thing. If going up and left is allowed as well, it stops working: then there are circles, and it is a shortest way, a task for Dijkstra. That is a good test for every idea with a table: does the state really always get smaller?"],
      c: ["key","From above or from the left. If all four directions are allowed: Dijkstra, no table."], on: ["two"], o: {"mem":{"l":"The way through a grid","c":["above 4, left 2, own 3","3 + min(4, 2)","5"],"hl":[2]}},
      f: [["two","mem","good","3 + min(4, 2)"]], note: "row[c] += min(row[c], row[c - 1])", m: ["above 4, left 2, own 3","3 + min(4, 2)","5"] },
    { tag: "CONCEPT", n: "The knapsack", h: "How do you pack the most valuable things?", 
      p: ["Objects have a weight and a value, and the backpack holds W kilos. Each object can be taken once or not at all. The state: `best(i, w)` is the largest value with the first i objects and w kilos of space. The last decision is about object i: leave it, then `best(i-1, w)`; or take it if it fits, then `value + best(i-1, w - weight)`. The larger one wins. It is house robber with a second dimension.",
          "Greedy fails here again. The best value per kilo first sounds sensible: with 50 kilos and objects of 10 kilos for 60, 20 for 100 and 30 for 120 you take the first two, and get 160. But the last two give 220. If you may cut the objects, for example gold dust, greedy is right; the version with whole objects needs the table. The cost is n · W, so it depends on the size of the number W, not only on the number of objects."],
      c: ["key","Take or leave, with space left: `max(best(i-1, w), value + best(i-1, w - weight))`."], on: ["pack"], o: {"mem":{"l":"The knapsack","c":["50 kg: 10/60, 20/100, 30/120","greedy 160","best 220"],"hl":[2]}},
      f: [["pack","mem","good","greedy 160"]], note: "best[i][w] = max(best[i-1][w], best[i-1][w - g] + v) if g <= w else best[i-1][w]", m: ["50 kg: 10/60, 20/100, 30/120","greedy 160","best 220"] },
    { tag: "PROBLEM", n: "Forwards or backwards?", h: "Why does one row suffice, and which way does the loop run?", 
      p: ["Each row needs only the row above, and there only the same place and places further left. So one single row is enough, if you overwrite it from right to left. Then on the left there are still the values from the row above, that is, without the current object. If you go from left to right, the left places have already been overwritten: the object may already be packed there, and you pack it a second time, and a third.",
          "This is no error in every case. If every object may be taken any number of times, as with coins, from left to right is exactly what you want. So the direction of a loop decides which task you solve: backwards, each once; forwards, as often as you like. In an interview this is asked with joy. The best answer is a tiny example: one object with weight 2 and value 3, space 6. Backwards the row ends with 3, forwards with 9."],
      c: ["warn","One row: backwards = each object once. Forwards = any number of times."], bad: ["pack"], o: {"mem":{"l":"Forwards or backwards?","c":["weight 2, value 3, space 6","backwards: 3","forwards: 9"],"hl":[2]}},
      f: [["pack","mem","bad","backwards: 3"]], note: "for w in range(W, g - 1, -1): best[w] = max(best[w], best[w - g] + v)", m: ["weight 2, value 3, space 6","backwards: 3","forwards: 9"] },
    { tag: "CASE", n: "The knapsack in disguise", h: "Where is it hidden?", 
      p: ["“Can the list be divided into two parts with the same sum?” is a knapsack without values: is there a selection with exactly half of the sum? The table holds only yes or no. “Put plus or minus before each number so that the result is t”: the plus group must have the sum (total + t) / 2, so count selections with this sum. “Two groups as equal as possible”: which sums up to half can be reached? The largest one wins.",
          "For yes or no there is a small wonder in Python: whole numbers of any length are rows of bits. Bit s is 1 if the sum s can be reached. A new number x moves everything by x places: `bits |= bits << x`. A whole row of the table in one operation, calculated in C. With it sums of a million are no problem. Do not begin with it in an interview, but as an ending it makes an impression, if you can explain it."],
      c: ["key","Select numbers with a certain sum: that is a knapsack. Yes or no: `bits |= bits << x`."], on: ["pack"], o: {"mem":{"l":"The knapsack in disguise","c":["1, 5, 11, 5","total 22, half 11","11 = 5 + 5 + 1: yes"],"hl":[2]}},
      f: [["pack","mem","good","total 22, half 11"]], note: "bits = 1; for x in nums: bits |= bits << x; bits >> half & 1", m: ["1, 5, 11, 5","total 22, half 11","11 = 5 + 5 + 1: yes"] },
    { tag: "CONCEPT", n: "Longest common subsequence", h: "What do two texts have in common?", 
      p: ["The longest common subsequence, LCS, is the longest sequence of characters that appears in both in the same order, with gaps allowed: `ABCBDAB` and `BDCABA` share `BCBA`, length 4. The state: `lcs(i, j)` is the length for the first i characters of a and the first j of b. Look at the last two characters. Are they equal, they belong together: `lcs(i-1, j-1) + 1`. Are they different, at least one of them is superfluous: the better one of `lcs(i-1, j)` and `lcs(i, j-1)`.",
          "So each cell needs three neighbours: diagonal, above, left. Row 0 and column 0 are 0, for with an empty text there is nothing in common; that is why the table has one row and one column more. The cost is n · m. This is the heart of `diff` and of the comparison of versions in git, only with lines instead of characters, and with faster algorithms for the usual case that nearly everything is equal."],
      c: ["key","Equal: diagonal + 1. Different: the larger of above and left."], on: ["text"], o: {"mem":{"l":"Longest common subsequence","c":["last characters equal","diagonal 2 + 1","3"],"hl":[2]}},
      f: [["text","mem","good","diagonal 2 + 1"]], note: "t[i][j] = t[i-1][j-1] + 1 if a[i-1] == b[j-1] else max(t[i-1][j], t[i][j-1])", m: ["last characters equal","diagonal 2 + 1","3"] },
    { tag: "CASE", n: "Edit distance", h: "How many typing errors lie between two words?", 
      p: ["How many changes turn `kitten` into `sitting`? Allowed are: replace, insert, delete one character. The state: `d(i, j)` is the smallest number for the first i characters into the first j. Are the last ones equal, nothing is to do: `d(i-1, j-1)`. Otherwise 1 plus the best of three: replace (diagonal), delete (above), insert (left). The edges are not 0 this time: to turn i characters into an empty text you have to delete all of them, so i.",
          "This number is called Levenshtein distance, and is behind “did you mean …?”, spell checking, the comparison of names in customer data, and the measuring of errors in speech recognition. In Python `difflib.get_close_matches` gives suggestions for typing errors, by a different measure of similarity. For many comparisons one takes a package in C, such as RapidFuzz. In an interview show where each of the three neighbours comes from, since whoever learns the formula by heart mixes up insert and delete."],
      c: ["key","Diagonal: replace or equal. Above: delete. Left: insert. Edges: i and j, not 0."], on: ["text"], o: {"mem":{"l":"Edit distance","c":["kitten → sitten → sittin → sitting","replace, replace, insert","3"],"hl":[2]}},
      f: [["text","mem","good","replace, replace, insert"]], note: "d[i][j] = d[i-1][j-1] if equal else 1 + min(d[i-1][j-1], d[i-1][j], d[i][j-1])", m: ["kitten → sitten → sittin → sitting","replace, replace, insert","3"] },
    { tag: "CONCEPT", n: "Reading the way back", h: "How does the table become a diff?", 
      p: ["The number 3 is good, but often you want to know which changes. The table knows them. Begin at the bottom right and ask in each cell: where does this value come from? Equal characters: go diagonally, nothing to do. Otherwise go to the neighbour that is exactly one smaller, and note what this step means. If you reach the top left, turn the list round.",
          "If several neighbours fit, there are several best solutions. Decide in a fixed order, so that the result is the same each time. For the way back the whole table is needed, O(n · m) memory. If only the number is wanted, two rows are enough, or one with a variable for the diagonal. For large files there is Hirschberg’s trick, which finds the way with little memory by dividing the task in the middle. It is enough to know that it exists, and to know that `difflib` does this work for lines."],
      c: ["key","From the bottom right to the top left: in each cell ask where the value comes from."], on: ["text"], o: {"mem":{"l":"Reading the way back","c":["value 3, diagonal 2, above 3","it comes from the diagonal","“replace t by g”"],"hl":[2]}},
      f: [["text","mem","good","it comes from the diagonal"]], note: "while i or j: … ops.append(…); ops.reverse()", m: ["value 3, diagonal 2, above 3","it comes from the diagonal","“replace t by g”"] },
    { tag: "CONCEPT", n: "Intervals", h: "What if you can cut anywhere?", 
      p: ["A chain of matrices, a rod with marked places, balloons in a row, brackets in a formula: here you do not take away the last element but cut in the middle, and two parts remain that have nothing to do with each other. The state is a section: `cost(i, j)` is the cheapest for the part from i to j. Go through every cut k in between: `cost(i, k) + cost(k, j) + price of this step`. Take the smallest one.",
          "The order of filling is special, since long sections need short ones: go by length, first all of length 2, then 3, and so on. With the memo you need not think about it, and that is why here I recommend `@cache` first. The cost is n² sections times n cuts, so O(n³), which is good up to a few hundred. The key question for this family: which step do I look at, the first or the last one? With cutting a rod the first cut, with bursting balloons the one that bursts last."],
      c: ["key","State = section from i to j. Go through all cuts in between. Fill by length."], on: ["cut"], o: {"mem":{"l":"Intervals","c":["rod 0–7, cuts at 1, 3, 4, 5","first cut at 3: 7 + left + right","16 in total"],"hl":[2]}},
      f: [["cut","mem","good","first cut at 3: 7 + left + right"]], note: "cost(i, j) = min(cost(i, k) + cost(k, j) for k between) + price", m: ["rod 0–7, cuts at 1, 3, 4, 5","first cut at 3: 7 + left + right","16 in total"] },
    { tag: "PROBLEM", n: "The last balloon", h: "Why does the obvious idea not work?", 
      p: ["Balloons with numbers stand in a row. Whoever bursts one gets the product of it and its two current neighbours. In which order do you get the most? The obvious idea: which one do I burst first? But then its neighbours move together, and the left and the right part are no longer independent: the values at the border depend on what happens on the other side. The formula does not work out.",
          "Turn the question round: which one bursts **last** in this section? When it bursts, everything else between the borders is gone, so its neighbours are the borders themselves, and these are known. Left and right of it are two independent sections. The formula stands: `gain(i, j) = max(gain(i, k) + a[i]·a[k]·a[j] + gain(k, j))`. That is the most beautiful trick of this lesson, and it is general: if the parts influence each other, ask about the last step instead of the first."],
      c: ["warn","If the parts depend on each other after the first step, ask which step is the last."], bad: ["cut"], o: {"mem":{"l":"The last balloon","c":["3, 1, 5, 8","the last one is 8: 1 · 8 · 1","167 in total"],"hl":[2]}},
      f: [["cut","mem","bad","the last one is 8: 1 · 8 · 1"]], note: "max(go(i, k) + a[i] * a[k] * a[j] + go(k, j) for k in range(i + 1, j))", m: ["3, 1, 5, 8","the last one is 8: 1 · 8 · 1","167 in total"] },
    { tag: "CASE", n: "States with a set", h: "What if you must know which ones have been used?", 
      p: ["Five workers, five tasks, each combination has a price. Who does what, as cheaply as possible? If you go through the workers one after the other, you must know which tasks have already been taken, and in this case that is not a number but a set. With 5 tasks there are 32 sets, with 20 about a million. A set of small numbers can be written as one whole number: bit k is 1 if task k has been taken.",
          "`mask | 1 << k` adds k, `mask >> k & 1` asks for k. The state is this mask, sometimes together with the last place, as in the round trip through all towns: `best(mask, last)`. Then it costs 2ⁿ · n², and with n = 15 this is seven million instead of 1.3 million million orders. It remains exponential; more than about 20 is not possible. If in a task you see “n ≤ 15” or “n ≤ 20”, it is nearly always a hint at exactly this."],
      c: ["key","The state is the set of what is used, as bits in a number. Good up to about n = 20."], on: ["two"], o: {"mem":{"l":"States with a set","c":["mask 0b0101: tasks 0 and 2 taken","task 1 as well: set bit 1","0b0111"],"hl":[2]}},
      f: [["two","mem","good","task 1 as well: set bit 1"]], note: "if not mask >> k & 1: go(mask | 1 << k)", m: ["mask 0b0101: tasks 0 and 2 taken","task 1 as well: set bit 1","0b0111"] },
    { tag: "THEORY", n: "The four families", h: "How do you recognise them, and what do they cost?", 
      p: ["Prefix: “the first i”, one value, neighbours one or two before: stairs, houses, coins. Two prefixes: “the first i of a and the first j of b”, or “the first i objects with w space”. Section: “from i to j”, with a cut in the middle. Set: “which ones have been used”. Ask yourself what is left after one decision: a shorter beginning, two shorter beginnings, two sections, or a smaller set. With this you have the family, and with it the table and the cost.",
          "The input size in the text tells you what is allowed. Python manages about ten million simple steps per second. With n = 5,000 a table with n² = 25 million cells takes several seconds, so choose a fast inner loop, or a trick such as the bits. With n = 100,000 no n² is possible: then O(n log n) is wanted, so greedy, `bisect`, or one row. With n = 300 you may use n³, with a little patience."],
      c: ["key","What is left after one decision? A beginning, two beginnings, two sections, a set."], on: ["two"], o: {"mem":{"l":"The four families","c":["n ≤ 20: sets · n ≤ 300: sections","n ≤ 5,000: two prefixes","n ≤ 10⁵: O(n log n)"],"hl":[2]}},
      f: [["two","mem","good","n ≤ 5,000: two prefixes"]], note: "states × work per state ≤ about 10⁷", m: ["n ≤ 20: sets · n ≤ 300: sections","n ≤ 5,000: two prefixes","n ≤ 10⁵: O(n log n)"],
      table: [["Family","State","Cost"],["prefix","i","n"],["two prefixes, knapsack","i, j","n · m"],["section","i, j","n³"],["set","mask","2ⁿ · n"]] },
    { tag: "INTERVIEW", n: "A task aloud", h: "“How far apart are these two words?”", 
      p: ["“Which changes are allowed, and does each cost the same? Do I need only the number, or the changes too?” Then the state in one sentence: “d(i, j) is the smallest number of changes that turn the first i characters of a into the first j of b.” Now draw a small table for `ab` and `acb`, with row and column 0. Fill it aloud. After three cells the formula has explained itself, and the interviewer sees that you have not learned it by heart.",
          "Then write: table with n + 1 rows, edges, two loops, `return d[n][m]`. Cost: O(n · m). Improvements in the right order: two rows instead of the table; same beginning and same end can be cut off beforehand; if only “at most k changes” counts, only a strip around the diagonal is needed, O(n · k). And: “For lines of files I would take `difflib`.” The most common mistake is `a[i]` instead of `a[i-1]`: row i belongs to character i − 1."],
      c: ["key","State aloud, small table by hand, then code. Row i belongs to `a[i-1]`."], on: ["text"], o: {"mem":{"l":"A task aloud","c":["ab → acb","table 3 × 4","1: insert c"],"hl":[2]}},
      f: [["text","mem","good","table 3 × 4"]], note: "d = [[i + j if i * j == 0 else 0 for j in range(m + 1)] for i in range(n + 1)]", m: ["ab → acb","table 3 × 4","1: insert c"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["Two values in the state give a table. Draw it small, ask which neighbours a cell needs, and fill so that they are already there. Knapsack: take or leave; with one row backwards for “each once”, forwards for “any number of times”. Two texts: equal, go diagonally; otherwise the best of the neighbours. One row and one column more for the empty text.",
          "Sections: go through all cuts, fill by length, and if the parts disturb each other, ask about the last step. Sets as bits, up to about 20 elements. Whoever wants the solution itself goes back through the table and asks in each cell where the value comes from. And look at the size of the input first: it mostly tells you which family is meant. If the formula does not come, go back to the three sentences from the last lesson."],
      c: ["key","Draw small, find the neighbours, choose the order. The input size gives away the family."], on: ["two"], o: {"mem":{"l":"The rules","c":["task","what is left after one decision?","family, table, cost"],"hl":[2]}},
      f: [["two","mem","good","what is left after one decision?"]], note: "test: empty text, no space, one element, against the slow version", m: ["task","what is left after one decision?","family, table, cost"],
      table: [["Task","Formula"],["knapsack","max(leave, take)"],["LCS","equal: diagonal + 1"],["edit distance","1 + min of three"],["section","min over the cut k"]] },
  ],
  code: { title: 'PYTHON', name: "knapsack.py", src: `from functools import cache

things = [(10, 60), (20, 100), (30, 120)]                # (weight, value)

def pack(things, space):
    table = [[0] * (space + 1)]
    for g, v in things:
        above = table[-1]
        table.append([max(above[w], above[w - g] + v) if g <= w else above[w] for w in range(space + 1)])
    chosen, w = [], space                                # the way back
    for i in range(len(things), 0, -1):
        if table[i][w] != table[i - 1][w]:               # it changed: so it was taken
            chosen.append(things[i - 1])
            w -= things[i - 1][0]
    return table[-1][space], chosen[::-1]

def greedy(things, space):
    total = 0
    for g, v in sorted(things, key=lambda t: -t[1] / t[0]):
        if g <= space:
            space, total = space - g, total + v
    return total
print("best value per kilo first:", greedy(things, 50), "| table:", pack(things, 50))

def one_row(things, space, backwards):
    best = [0] * (space + 1)
    for g, v in things:
        for w in (range(space, g - 1, -1) if backwards else range(g, space + 1)):
            best[w] = max(best[w], best[w - g] + v)
    return best
print("one thing (2 kg, 3 €), backwards:", one_row([(2, 3)], 6, True))
print("                        forwards:", one_row([(2, 3)], 6, False))

def halves(nums):
    total, bits = sum(nums), 1                           # bit s is 1: the sum s can be reached
    for x in nums:
        bits |= bits << x
    return total % 2 == 0 and bool(bits >> total // 2 & 1)
print("two equal halves:", halves([1, 5, 11, 5]), halves([1, 2, 3, 5]), "| 1 to 199:", halves(range(1, 200)))

def assign(price):                                       # worker i gets exactly one free task
    n = len(price)
    @cache
    def go(mask):
        i = mask.bit_count()
        if i == n:
            return 0, ()
        return min((price[i][k] + (r := go(mask | 1 << k))[0], (k,) + r[1]) for k in range(n) if not mask >> k & 1)
    return go(0)
print("cheapest assignment:", assign([[9, 2, 7], [6, 4, 3], [5, 8, 1]]))`, out: `best value per kilo first: 160 | table: (220, [(20, 100), (30, 120)])
one thing (2 kg, 3 €), backwards: [0, 0, 3, 3, 3, 3, 3]
                        forwards: [0, 0, 3, 3, 6, 6, 9]
two equal halves: True False | 1 to 199: True
cheapest assignment: (9, (1, 0, 2))
` },
  codes: [{ title: 'PYTHON', name: "two_texts.py", src: `def lcs(a, b):
    t = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]
    for i, x in enumerate(a, 1):
        for j, y in enumerate(b, 1):
            t[i][j] = t[i - 1][j - 1] + 1 if x == y else max(t[i - 1][j], t[i][j - 1])
    i, j, out = len(a), len(b), []
    while i and j:
        if a[i - 1] == b[j - 1]:
            out.append(a[i - 1])
            i, j = i - 1, j - 1
        elif t[i - 1][j] >= t[i][j - 1]:
            i -= 1
        else:
            j -= 1
    return "".join(reversed(out))
print("in common:", lcs("ABCBDAB", "BDCABA"), "|", repr(lcs("abc", "xyz")))

def edits(a, b):
    n, m = len(a), len(b)
    d = [[i + j if i == 0 or j == 0 else 0 for j in range(m + 1)] for i in range(n + 1)]
    for i in range(1, n + 1):
        for j in range(1, m + 1):
            d[i][j] = d[i - 1][j - 1] if a[i - 1] == b[j - 1] else 1 + min(d[i - 1][j - 1], d[i - 1][j], d[i][j - 1])
    i, j, ops = n, m, []
    while i or j:
        if i and j and a[i - 1] == b[j - 1]:
            i, j = i - 1, j - 1
        elif i and j and d[i][j] == d[i - 1][j - 1] + 1:
            ops.append(f"{a[i - 1]}→{b[j - 1]}")
            i, j = i - 1, j - 1
        elif i and d[i][j] == d[i - 1][j] + 1:
            ops.append(f"-{a[i - 1]}")
            i -= 1
        else:
            ops.append(f"+{b[j - 1]}")
            j -= 1
    return d, ops[::-1]

d, ops = edits("ab", "acb")
print("table ab → acb:", *d)
for a, b in [("kitten", "sitting"), ("flaw", "lawn"), ("", "abc")]:
    d, ops = edits(a, b)
    print(f"{a!r} → {b!r}: {d[-1][-1]}", *ops)

def distance(a, b):                                      # only the number: one row
    row = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        diagonal, row[0] = row[0], i
        for j, y in enumerate(b, 1):
            diagonal, row[j] = row[j], diagonal if x == y else 1 + min(diagonal, row[j], row[j - 1])
    return row[-1]
words = ["python", "typhoon", "pylon", "jython"]
print("did you mean:", sorted(words, key=lambda w: (distance("pyhton", w), w))[:2], [distance("pyhton", w) for w in words])`, out: `in common: BCBA | ''
table ab → acb: [0, 1, 2, 3] [1, 0, 1, 2] [2, 1, 1, 1]
'kitten' → 'sitting': 3 k→s e→i +g
'flaw' → 'lawn': 2 -f +n
'' → 'abc': 3 +a +b +c
did you mean: ['pylon', 'python'] [2, 3, 2, 3]
` }, { title: 'PYTHON', name: "intervals.py", src: `from functools import cache
from itertools import permutations

def cut_rod(length, cuts):                               # each cut costs the length of the piece
    p = [0, *sorted(cuts), length]
    @cache
    def go(i, j):
        if j - i < 2:
            return 0, ()
        c, k = min((go(i, k)[0] + go(k, j)[0], k) for k in range(i + 1, j))
        return c + p[j] - p[i], (p[k],) + go(i, k)[1] + go(k, j)[1]
    return go(0, len(p) - 1)
print("rod of 7, cheapest order:", cut_rod(7, [1, 3, 4, 5]))

def balloons(nums):
    a = [1, *nums, 1]
    n = len(a)
    gain = [[0] * n for _ in range(n)]
    for length in range(2, n):                           # short sections first
        for i in range(n - length):
            j = i + length
            gain[i][j] = max(gain[i][k] + a[i] * a[k] * a[j] + gain[k][j] for k in range(i + 1, j))
    return gain[0][-1]

def balloons_slow(nums):
    def play(order):
        left, total = [1, *enumerate(nums), 1], 0
        for i in order:
            p = left.index((i, nums[i]))
            value = lambda x: x if x == 1 else x[1]
            total += value(left[p - 1]) * nums[i] * value(left[p + 1])
            del left[p]
        return total
    return max(play(o) for o in permutations(range(len(nums))))
print("balloons:", balloons([3, 1, 5, 8]), "| all orders tried:", balloons_slow([3, 1, 5, 8]))

def cheapest_way(grid):
    row = [0] + [10**9] * (len(grid[0]) - 1)
    for line in grid:
        for c, x in enumerate(line):
            row[c] = x + (min(row[c], row[c - 1]) if c else row[c])
    return row[-1]
print("grid:", cheapest_way([[1, 3, 1], [1, 5, 1], [4, 2, 1]]))`, out: `rod of 7, cheapest order: (16, (3, 1, 5, 4))
balloons: 167 | all orders tried: 167
grid: 7
` }],
  quiz: [["You fill the knapsack in a single row, from left to right. What happens?",["Nothing, it is only faster","An object can be packed several times","The heaviest objects are missing"],1,"The places on the left already contain the current object. For “each once” go backwards."],["In the table for the edit distance: what does the step from the cell above mean?",["A character of the first text is deleted","A character is inserted","The characters are equal"],0,"One character fewer of a, the same number of b. From the left would be an insertion."],["Bursting balloons: why do you ask about the last one?",["Because it is the largest","It saves memory","Then its neighbours are the fixed borders, and both sides are independent"],2,"If you ask about the first one, the rest moves together and the parts influence each other."]],
  cheat: ["Two values in the state = table. Draw it small: which neighbours does a cell need?","Knapsack: `max(best[i-1][w], best[i-1][w-g] + v)`. O(n · W).","One row: `range(W, g-1, -1)` = each once, `range(g, W+1)` = any number of times.","Reach a sum: `bits |= bits << x`, then `bits >> s & 1`.","LCS: equal → diagonal + 1, otherwise max(above, left). Row and column 0 are 0.","Edit distance: equal → diagonal, otherwise 1 + min(replace ↖, delete ↑, insert ←). Edges i and j.","Section: `min(go(i,k) + go(k,j) for k …) + price`, fill by length, O(n³). Parts disturb each other → ask about the last step.","Set as bits: `mask | 1 << k`, `mask >> k & 1`, up to about n = 20."],
}),
/* == end dp-advanced == */
/* == greedy-intervals == */
'greedy-intervals': lesson({
  min: 28,
  learn: ["Say what a greedy solution is and when it is allowed","Prove it in three sentences by exchanging","Merge, insert and count overlapping intervals","Choose as many appointments as possible: sort by end","Look for a counterexample before you write","Decide between sorting by start and by end"],
  met: ["Input", "Operation", "Result"],
  boxes: [["greedy","Greedy","trend","take the best now"],["proof","Proof","scale","by exchange"],["merge","Merging","box","sorted by start"],["pick","Choosing","list","sorted by end"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Never look back", h: "When may you simply take the best thing now?", 
      p: ["You have one room and many requests for it, each with a start and an end. How do you accept as many as possible? You could try all selections, or build a table. But there is a solution with one sentence: always take the one that ends first, and leave out everything that overlaps with it. No table, no going back, sorted once and gone through once. Such a method is called greedy: at each step it takes what looks best now, and never changes its mind.",
          "Greedy solutions are short and quick, and that is exactly their danger. In the lesson on coins the greedy idea was wrong, and nobody noticed it from the code. So this lesson has two halves. The one is a family of tasks about intervals that you will meet constantly, in interviews as well as in calendars and logs. The other is the question of how you know that greedy is right: with a counterexample if it is not, and with an exchange if it is."],
      c: ["key","Greedy takes the best now and never looks back. Quick, but only right with a reason."], on: ["greedy"], o: {"mem":{"l":"Never look back","c":["earliest end first","leave out what overlaps","most appointments"],"hl":[2]}},
      f: [["greedy","mem","good","leave out what overlaps"]], note: "O(n log n) for sorting, then one walk", m: ["earliest end first","leave out what overlaps","most appointments"] },
    { tag: "CONCEPT", n: "Do they overlap?", h: "How do you compare two intervals?", 
      p: ["An interval has a start and an end. Two of them, a and b, overlap if each begins before the other one ends: `a.start < b.end and b.start < a.end`. Many people try to list all cases, begins before, lies inside, stands out at the back, and forget one. The other way round is easier: they do not overlap if one ends before the other begins. The condition above is exactly the opposite of it.",
          "And what if one ends at 10 and the other begins at 10? For meetings this is no conflict: half-open intervals, `[start, end)`, the end does not belong to it. For days of a hotel booking or for numbers “from 1 to 5, both included” it may be one, and then it says `<=`. Ask about this, in every task of this kind, because a single character decides about the result. In Python code half-open is the custom, like `range` and slices, and it makes lengths simple: `end - start`."],
      c: ["key","Overlap: each begins before the other ends. Ask whether touching counts."], on: ["merge"], o: {"mem":{"l":"Do they overlap?","c":["9–10 and 10–11","9 < 11 and 10 < 10?","no: no conflict"],"hl":[2]}},
      f: [["merge","mem","good","9 < 11 and 10 < 10?"]], note: "overlap = a_start < b_end and b_start < a_end", m: ["9–10 and 10–11","9 < 11 and 10 < 10?","no: no conflict"] },
    { tag: "SOLUTION", n: "Merge", h: "How do you turn overlapping ones into one?", 
      p: ["Sort by start. Then only the last merged interval can overlap with the next one: everything before it ended earlier. So go through: if the next one begins before or at the end of the last, extend it, otherwise begin a new one. When extending take `max(end, new_end)`, for the next one can lie completely inside. Whoever simply takes the new end makes a long interval short; that is the classic mistake here.",
          "Why is one comparison with the last one enough? Because of the sorting: all that follow begin later still. If the current one does not touch the last block, nobody after it will. This thought, “after sorting only the neighbour counts”, carries nearly the whole family. The cost is O(n log n) for sorting and O(n) for the walk. Free times are the gaps between the merged blocks. So the calendars of several people: throw all together, merge, and read off the gaps."],
      c: ["key","Sort by start, compare only with the last block, and extend with `max`."], on: ["merge"], o: {"mem":{"l":"Merge","c":["1–8, 2–4","2 ≤ 8: overlaps","1–max(8, 4) = 1–8"],"hl":[2]}},
      f: [["merge","mem","good","2 ≤ 8: overlaps"]], note: "if out and s <= out[-1][1]: out[-1][1] = max(out[-1][1], e) else: out.append([s, e])", m: ["1–8, 2–4","2 ≤ 8: overlaps","1–max(8, 4) = 1–8"] },
    { tag: "CASE", n: "As many as possible", h: "Which appointment do you take first?", 
      p: ["One room, many requests, as many as possible are to take place. Which rule? The one that begins first may last all day. The shortest one may lie across the border of two others, and prevent both. The one with the fewest conflicts sounds clever, and is wrong too. Right is: the one that ends first. It leaves the most time for the rest, and that is the only thing that counts for the future.",
          "So sort by end, remember the end of the last accepted one, and accept each that begins at or after it. Four lines. The same solution answers “how many must be removed so that nothing overlaps?”: all minus accepted ones. And “with how few arrows do you hit all balloons?”: shoot at the end of the first one, everything that it hits is done. If the appointments bring different amounts of money, however, greedy is over. Then it needs a table: take it or leave it, with `bisect` for the last one that fits before."],
      c: ["key","Sort by end, take what begins at or after the last end. Only right if all count the same."], on: ["pick"], o: {"mem":{"l":"As many as possible","c":["1–4, 3–5, 5–7","take 1–4, 3–5 overlaps, take 5–7","2"],"hl":[2]}},
      f: [["pick","mem","good","take 1–4, 3–5 overlaps, take 5–7"]], note: "for s, e in sorted(items, key=lambda x: x[1]): if s >= last: count += 1; last = e", m: ["1–4, 3–5, 5–7","take 1–4, 3–5 overlaps, take 5–7","2"] },
    { tag: "CONCEPT", n: "The proof by exchange", h: "How do you know that it is right?", 
      p: ["Three sentences are enough. First: take any best solution, and look at its first appointment. Second: replace it by the one that ends first of all. Nothing that comes afterwards is disturbed, because the new one ends no later than the old one. So the solution still has the same number. Third: therefore there is a best solution that begins with our choice, and for the rest the same thing holds again.",
          "This pattern works for almost every greedy proof: “take a best solution, exchange its choice for mine, show that it does not get worse.” If the exchange does not succeed, you have mostly found a counterexample in the same moment. Try it with “the shortest one first”: replace the first appointment by the shortest one, and suddenly it can overlap with two others. In an interview nobody expects formal mathematics. But these three sentences distinguish somebody who knows from somebody who hopes."],
      c: ["key","Take a best solution, exchange its first choice for yours, show that nothing gets worse."], on: ["proof"], o: {"mem":{"l":"The proof by exchange","c":["best solution: A, X, Y","replace A by the one with the earliest end","still allowed, same number"],"hl":[2]}},
      f: [["proof","mem","good","replace A by the one with the earliest end"]], note: "end(mine) <= end(A) <= start(X)", m: ["best solution: A, X, Y","replace A by the one with the earliest end","still allowed, same number"] },
    { tag: "PROBLEM", n: "The counterexample", h: "How do you find out quickly that greedy is wrong?", 
      p: ["Greedy ideas sound convincing, so test them before you write. Build small cases on purpose: two against one, a very long one, a very short one in the middle, equal values. For “shortest first”: 1–5, 4–7, 6–10. The shortest is 4–7, and it blocks both others, 1 instead of 2. For “most valuable first” one expensive thing against two medium ones. For “the largest coin first” 1, 3, 4 with 6.",
          "At the computer it is even simpler: write the slow, certainly right solution over all subsets, and compare with thousands of small random cases. If greedy is wrong, the difference mostly appears within a second, and you have a counterexample for free. If nothing appears, this is no proof, but a good reason to look for one. If you cannot decide in an interview, say so openly: “I suspect greedy, let me look for a counterexample.” This is what experienced people do."],
      c: ["warn","“It sounds sensible” is no reason. Look for a counterexample: two small ones against a large one."], bad: ["proof"], o: {"mem":{"l":"The counterexample","c":["1–5, 4–7, 6–10","shortest first: 1","earliest end: 2"],"hl":[2]}},
      f: [["proof","mem","bad","shortest first: 1"]], note: "for case in random_small_cases: assert greedy(case) == brute_force(case)", m: ["1–5, 4–7, 6–10","shortest first: 1","earliest end: 2"],
      table: [["Rule","Counterexample"],["earliest start","0–9, 1–2, 3–4"],["shortest first","1–5, 4–7, 6–10"],["largest coin","1, 3, 4 with 6"]] },
    { tag: "CASE", n: "How many at the same time?", h: "What is the largest number of overlaps?", 
      p: ["How many rooms, how many servers, how many people in the shop at most? You know the solution with a heap from the lesson on heaps. Here is the second one: do not look at intervals but at events. Each start is +1, each end is −1. Sort all events by time, and add them up; the highest value on the way is the answer. This is called a sweep line: a line moves over the time and only stops where something changes.",
          "With equal times the order decides. If 10 as the end and 10 as the start is no conflict, −1 has to come before +1. In Python this happens by itself if you sort pairs `(time, change)`, since −1 is smaller than +1. If touching does count, sort it the other way round. The method can do much more than count: with the amount instead of ±1 you get the load over time, and with small whole numbers a difference array is enough, without sorting."],
      c: ["key","Start +1, end −1, sort, running sum. The highest value is the answer."], on: ["merge"], o: {"mem":{"l":"How many at the same time?","c":["9 +1, 9 +1, 10 −1, 10 +1, 11 −1, 12 −1","1 2 1 2 1 0","2 rooms"],"hl":[2]}},
      f: [["merge","mem","good","1 2 1 2 1 0"]], note: "best = max(accumulate(d for _, d in sorted(events)), default=0)", m: ["9 +1, 9 +1, 10 −1, 10 +1, 11 −1, 12 −1","1 2 1 2 1 0","2 rooms"] },
    { tag: "CASE", n: "Insert and intersect", h: "What if the lists are sorted already?", 
      p: ["A sorted list without overlaps, and one new interval is added. Do not sort again: three parts. All that end before the new one begins stay as they are. All that overlap are swallowed: the smallest start, the largest end. The rest stays again. O(n) in one walk. With `bisect` you find the borders in O(log n), but putting it into the list still costs O(n), so it is mostly not worth it.",
          "Two sorted lists, when are both free at the same time? Two pointers: the common part of two intervals is `max(starts)` to `min(ends)`, if that is not empty. Then the one that ends first moves on, since it cannot meet anything else any more. That is again a greedy choice, with an obvious reason. The same thought helps for differences: which times remain if you take away the bookings from the opening hours? In all of them it helps to draw the bars on paper first."],
      c: ["key","Common part: `max` of the starts, `min` of the ends. Then the one that ends first moves on."], on: ["merge"], o: {"mem":{"l":"Insert and intersect","c":["1–5 and 3–8","max(1, 3), min(5, 8)","3–5"],"hl":[2]}},
      f: [["merge","mem","good","max(1, 3), min(5, 8)"]], note: "lo, hi = max(a[i][0], b[j][0]), min(a[i][1], b[j][1]); if lo < hi: out.append((lo, hi))", m: ["1–5 and 3–8","max(1, 3), min(5, 8)","3–5"] },
    { tag: "CASE", n: "How far do I get?", h: "Which greedy tasks have nothing to do with intervals?", 
      p: ["In a list each number says how far you may jump at most from there. Do you reach the end? You need no table: remember the furthest place that can be reached so far, and go through the list. If you stand at a place behind it, it is over. For the fewest jumps you count one each time the reach of the last jump is used up. Secretly this is about intervals again: from each place one goes to i + a[i], and you cover a line with as few as possible.",
          "Another classic are petrol stations on a round trip: at each one you get fuel, up to the next one you use some. If the sum is negative, it is impossible. Otherwise go through and add up; as soon as the tank is negative, no place so far can be the start, so begin anew behind it. Why? Whoever reached a place in between arrived there with at least 0 in the tank, and failed nevertheless. That is a reason in one sentence, and with it O(n²) becomes O(n)."],
      c: ["key","Remember only the furthest reach, or the running sum, and say why nothing else counts."], on: ["greedy"], o: {"mem":{"l":"How far do I get?","c":["[2, 3, 1, 1, 4]","reach 2, then 4","end reached with 2 jumps"],"hl":[2]}},
      f: [["greedy","mem","good","reach 2, then 4"]], note: "for i, x in enumerate(a): if i > reach: return False; reach = max(reach, i + x)", m: ["[2, 3, 1, 1, 4]","reach 2, then 4","end reached with 2 jumps"] },
    { tag: "CONCEPT", n: "Sort by what?", h: "How do you find the right key?", 
      p: ["Mostly the art lies in the sorting key. Try the candidates: start, end, length, value, value per weight, latest possible time. An example: tasks with a duration and a deadline, one after the other, the largest delay is to be as small as possible. Sort by deadline; the duration plays no part. Proof by exchange: if two neighbours stand in the wrong order, swapping them never makes the worst delay larger.",
          "This exchange of two neighbours gives you the key by itself. Write down what is better, a before b or b before a, and simplify. For waiting times: a before b costs b the duration of a, so short ones first. For the largest number made of several numbers: compare `a + b` with `b + a` as text; that needs `functools.cmp_to_key`, because it cannot be written as a simple key. If the comparison does not simplify to a rule per element, greedy is probably not the right tool."],
      c: ["key","Compare two neighbours: when is a before b better? This gives the sorting key."], on: ["pick"], o: {"mem":{"l":"Sort by what?","c":["“3” and “30”","330 > 303","3 before 30"],"hl":[2]}},
      f: [["pick","mem","good","330 > 303"]], note: "sorted(map(str, nums), key=cmp_to_key(lambda a, b: (a + b < b + a) - (a + b > b + a)))", m: ["“3” and “30”","330 > 303","3 before 30"],
      table: [["Goal","Sort by"],["as many as possible","end"],["merge, rooms","start"],["smallest largest delay","deadline"],["smallest total waiting time","duration"]] },
    { tag: "THEORY", n: "Greedy or a table?", h: "Where is the border?", 
      p: ["Both build a solution step by step. Greedy knows the right choice at once, and follows one way; the table compares all choices. So greedy is a special case with a proof. Small changes to the task are enough to cross the border: objects that may be cut, greedy; whole ones, table. All appointments count the same, greedy; with different values, table. Euro coins, greedy; any coins, table.",
          "You already know greedy algorithms with a proof: Dijkstra takes the nearest one, Kruskal the cheapest edge, and Huffman coding, which makes files smaller, always puts the two rarest characters together. And sometimes greedy is right although it is not the best: for tasks that nobody can solve exactly in reasonable time, such as distributing jobs evenly, or the shortest round trip, it gives a good solution quickly. Then you should say that it is an approximation, and measure how good it is."],
      c: ["key","A small change in the task turns greedy into a table. Check the proof anew each time."], on: ["proof"], o: {"mem":{"l":"Greedy or a table?","c":["appointments, all equal: greedy","with prices: table + bisect","the proof fails at the exchange"],"hl":[2]}},
      f: [["proof","mem","good","with prices: table + bisect"]], note: "best[i] = max(best[i - 1], price + best[bisect_right(ends, start)])", m: ["appointments, all equal: greedy","with prices: table + bisect","the proof fails at the exchange"] },
    { tag: "CASE", n: "In real work", h: "Where do intervals appear?", 
      p: ["Calendars and room bookings, shifts, validity of prices, blocks in log files, IP ranges, sections of a genome, marked passages in a text. In a database a booking must not overlap with any other. The query is the one from the beginning: `WHERE start < :end AND \"end\" > :start`. But first asking and then inserting is a race: two requests may both see a free room. PostgreSQL can forbid it itself, with an exclusion constraint over ranges.",
          "Time brings traps of its own. Store moments in UTC, and appointments in the future together with the time zone, because rules can change. On the day the clocks change a day has 23 or 25 hours. Decide on half-open intervals everywhere: “valid from 1 March until 1 April” has no gap and no overlap with the next one, while “until 31 March, 23:59:59” leaves a hole of one second, through which sooner or later something falls."],
      c: ["key","Half-open everywhere, UTC for moments, and let the database forbid overlaps."], on: ["merge"], o: {"mem":{"l":"In real work","c":["price A until 1 April, price B from 1 April","[start, end)","no gap, no overlap"],"hl":[2]}},
      f: [["merge","mem","good","[start, end)"]], note: "EXCLUDE USING gist (room WITH =, during WITH &&)", m: ["price A until 1 April, price B from 1 April","[start, end)","no gap, no overlap"] },
    { tag: "INTERVIEW", n: "A task aloud", h: "“What is the smallest number of meetings we must cancel?”", 
      p: ["“Does it count as an overlap if one ends at 10 and the next begins at 10? I assume no. Are all meetings equally important? Good.” Then turn it round: “To cancel as few as possible means to keep as many as possible.” This turn is half the solution. “First idea: the shortest ones first. Counterexample: a short one in the middle, over two long ones. So by end: the one that ends first leaves the most room.”",
          "Then the proof in three sentences, then four lines, then the test: empty, one, all the same, one inside another, touching. O(n log n). And the follow-ups: “What if they have different values?” Table with `bisect`. “How many rooms so that nobody has to cancel?” Sweep line or heap. “They arrive one after the other, and you must decide at once?” Then nobody can guarantee the best solution. You see how one task leads through the whole lesson."],
      c: ["key","Turn the question round, refute the wrong rule, prove the right one, then four lines."], on: ["pick"], o: {"mem":{"l":"A task aloud","c":["cancel as few as possible","keep as many as possible","n − kept"],"hl":[2]}},
      f: [["pick","mem","good","keep as many as possible"]], note: "return len(items) - kept", m: ["cancel as few as possible","keep as many as possible","n − kept"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["Two intervals overlap if each begins before the other ends; ask about touching. Merge: sort by start, compare with the last block, extend with `max`. Choose as many as possible: sort by end. How many at the same time: events +1 and −1. Common part: `max` of the starts to `min` of the ends, and the one that ends first moves on.",
          "Greedy needs a reason. First look for a counterexample, best two small ones against a large one, or by computer with random cases. Then the exchange: replace the choice of a best solution by your own, and show that nothing gets worse. The comparison of two neighbours often shows the sorting key. And if values come into it, check again: mostly a table is needed then. Test with empty, one, equal, nested and touching ones."],
      c: ["key","Start for merging, end for choosing. Counterexample first, then exchange, then code."], on: ["greedy"], o: {"mem":{"l":"The rules","c":["task about intervals","draw, ask about touching, find the key","sort and one walk"],"hl":[2]}},
      f: [["greedy","mem","good","draw, ask about touching, find the key"]], note: "test: [], one, equal, one inside another, touching", m: ["task about intervals","draw, ask about touching, find the key","sort and one walk"],
      table: [["Task","Way"],["merge, free times","start, last block"],["most appointments, fewest cancelled","end"],["rooms","events or heap"],["with values","table + `bisect`"]] },
  ],
  code: { title: 'PYTHON', name: "intervals.py", src: `from itertools import accumulate, pairwise

def overlap(a, b):                                       # half-open: touching is no overlap
    return a[0] < b[1] and b[0] < a[1]
print("overlap:", overlap((9, 10), (10, 11)), overlap((9, 12), (10, 11)))

def merge(items):
    out = []
    for s, e in sorted(items):
        if out and s <= out[-1][1]:
            out[-1][1] = max(out[-1][1], e)              # it may lie completely inside
        else:
            out.append([s, e])
    return [tuple(x) for x in out]
print("merged:", merge([(8, 10), (1, 3), (2, 6), (15, 18), (9, 9), (10, 11)]))

def free(calendars, day):
    blocks = merge(x for c in calendars for x in c)
    edges = [(day[0], day[0]), *blocks, (day[1], day[1])]
    return [(a[1], b[0]) for a, b in pairwise(edges) if a[1] < b[0]]
ann, ben = [(9, 10), (12, 13)], [(9, 11), (12, 14), (16, 17)]
print("both free:", free([ann, ben], (9, 18)))

def insert(items, new):                                  # items: sorted, without overlaps
    s, e = new
    before = [x for x in items if x[1] < s]
    after = [x for x in items if x[0] > e]
    middle = items[len(before):len(items) - len(after)]
    if middle:
        s, e = min(s, middle[0][0]), max(e, middle[-1][1])
    return [*before, (s, e), *after]
print("inserted:", insert([(1, 2), (3, 5), (6, 7), (8, 10), (12, 16)], (4, 8)))

def common(a, b):
    i = j = 0
    out = []
    while i < len(a) and j < len(b):
        lo, hi = max(a[i][0], b[j][0]), min(a[i][1], b[j][1])
        if lo < hi:
            out.append((lo, hi))
        if a[i][1] < b[j][1]:                            # who ends first moves on
            i += 1
        else:
            j += 1
    return out
print("both busy:", common(ann, ben))

def rooms(items):
    events = [(s, 1) for s, _ in items] + [(e, -1) for _, e in items]
    return max(accumulate(d for _, d in sorted(events)), default=0)
print("rooms:", rooms([(9, 10), (9, 11), (10, 12)]), rooms([(9, 12), (9, 11), (10, 12)]), rooms([]))`, out: `overlap: False True
merged: [(1, 6), (8, 11), (15, 18)]
both free: [(11, 12), (14, 16), (17, 18)]
inserted: [(1, 2), (3, 10), (12, 16)]
both busy: [(9, 10), (12, 13)]
rooms: 2 3 0
` },
  codes: [{ title: 'PYTHON', name: "greedy_or_not.py", src: `import random
from bisect import bisect_right
from itertools import combinations

def choose(items, key):
    out = []
    for s, e in sorted(items, key=key):
        if all(e <= a or s >= b for a, b in out):
            out.append((s, e))
    return len(out)

rules = {"earliest start": lambda x: x[0], "shortest": lambda x: x[1] - x[0], "earliest end": lambda x: x[1]}

def best(items):                                         # all selections: slow, but certainly right
    for k in range(len(items), 0, -1):
        for c in combinations(sorted(items), k):
            if all(a[1] <= b[0] for a, b in zip(c, c[1:])):
                return k
    return 0

rng = random.Random(4)
cases = []
for _ in range(1500):
    starts = [rng.randrange(10) for _ in range(rng.randint(1, 5))]
    cases.append([(s, s + rng.randint(1, 5)) for s in starts])
for name, key in rules.items():
    wrong = [c for c in cases if choose(c, key) != best(c)]
    example = sorted(min(wrong, key=lambda c: (len(c), sorted(c)))) if wrong else "no counterexample"
    print(f"{name:14}: wrong in {len(wrong):3} of {len(cases)} cases |", example)

def most_valuable(items):                                # (start, end, price): a table is needed
    items = sorted(items, key=lambda x: x[1])
    ends, f = [e for _, e, _ in items], [0]
    for i, (s, e, price) in enumerate(items):
        f.append(max(f[i], price + f[bisect_right(ends, s, 0, i)]))
    return f[-1]
print("with prices:", most_valuable([(1, 3, 50), (2, 5, 90), (4, 6, 30), (6, 9, 40)]))`, out: `earliest start: wrong in  87 of 1500 cases | [(0, 2), (0, 4), (2, 7)]
shortest      : wrong in  17 of 1500 cases | [(2, 5), (4, 7), (5, 10)]
earliest end  : wrong in   0 of 1500 cases | no counterexample
with prices: 130
` }, { title: 'PYTHON', name: "other_greedy.py", src: `from functools import cmp_to_key
from heapq import heapify, heappop, heappush
from collections import Counter

def jumps(a):                                            # fewest jumps to the end, or None
    count = end = reach = 0
    for i in range(len(a) - 1):
        reach = max(reach, i + a[i])
        if i == end:                                     # the last jump is used up
            if reach == i:
                return None
            count, end = count + 1, reach
    return count
print("jumps:", jumps([2, 3, 1, 1, 4]), jumps([3, 2, 1, 0, 4]), jumps([0]))

def start_station(fuel, use):
    if sum(fuel) < sum(use):
        return None
    start = tank = 0
    for i, (f, u) in enumerate(zip(fuel, use)):
        tank += f - u
        if tank < 0:                                     # no place up to here can be the start
            start, tank = i + 1, 0
    return start
print("start at station:", start_station([1, 2, 3, 4, 5], [3, 4, 5, 1, 2]), start_station([2, 3], [3, 4]))

def largest(nums):
    parts = sorted(map(str, nums), key=cmp_to_key(lambda a, b: (a + b < b + a) - (a + b > b + a)))
    return str(int("".join(parts)))
print("largest number:", largest([3, 30, 34, 5, 9]), largest([0, 0]))

def huffman(text):                                       # always join the two rarest
    heap = [(n, i, {ch: ""}) for i, (ch, n) in enumerate(sorted(Counter(text).items()))]
    heapify(heap)
    number = len(heap)
    while len(heap) > 1:
        (n1, _, a), (n2, _, b) = heappop(heap), heappop(heap)
        heappush(heap, (n1 + n2, number, {c: "0" + x for c, x in a.items()} | {c: "1" + x for c, x in b.items()}))
        number += 1
    return heap[0][2]
code = huffman("abracadabra")
bits = sum(len(code[c]) for c in "abracadabra")
print("huffman:", dict(sorted(code.items(), key=lambda x: (len(x[1]), x[0]))), "|", bits, "bits instead of", 8 * 11)`, out: `jumps: 2 None 0
start at station: 3 None
largest number: 9534330 0
huffman: {'a': '0', 'b': '110', 'c': '100', 'd': '101', 'r': '111'} | 23 bits instead of 88
` }],
  quiz: [["You want to accept as many appointments as possible. How do you sort?",["By start","By end","By length"],1,"The one that ends first leaves the most time for the rest."],["When merging, the next interval overlaps with the last block. What is the new end?",["The end of the next one","The sum of both","The larger one of both ends"],2,"The next one may lie completely inside the block."],["You suspect that a greedy rule is right. What do you do first?",["Write the code","Look for a small counterexample","Build a table in any case"],1,"If you find none, prove it by exchange."]],
  cheat: ["Overlap (half-open): `a.start < b.end and b.start < a.end`. Ask whether touching counts.","Merge: sort by start; `if s <= last_end: last_end = max(last_end, e)`, otherwise new block.","As many as possible: sort by end; `if s >= last: take, last = e`. Fewest cancelled = n − kept.","Common part: `max(starts)` to `min(ends)`; the one that ends first moves on.","Rooms: events `(start, +1)`, `(end, -1)`, sorted, highest running sum. −1 before +1.","Proof by exchange: replace the choice of a best solution by yours, nothing gets worse.","Counterexample: two small ones against a large one; or random cases against brute force.","With values: table, `max(f[i], price + f[bisect_right(ends, start)])`."],
}),
/* == end greedy-intervals == */
/* == tries-strings == */
'tries-strings': lesson({
  min: 30,
  learn: ["Build a trie with dictionaries and use it for beginnings of words","Decide between trie, set and a sorted list","Search in linear time with the KMP table","Understand the rolling hash and its danger","Find palindromes from the middle outwards","Know what Python’s own `in` and `find` already do"],
  met: ["Input", "Operation", "Result"],
  boxes: [["trie","Trie","branch","shared beginnings"],["kmp","KMP","loop","never go back in the text"],["hash","Rolling hash","key","a number for a window"],["pal","Palindromes","scale","from the middle"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Text is a list with habits", h: "Which questions about text need an idea of their own?", 
      p: ["You type “pyt” and get “python”, “pytest”, “pytorch”. A virus scanner looks for ten thousand patterns in a file. A program for plagiarism looks for equal passages in a thousand essays. A router looks for the longest beginning of an address that fits. All this is searching in text, and for a single search `in` is enough. But if there are many words, many patterns or very long texts, a good idea saves a factor of a thousand.",
          "In this lesson there are four of them. The trie keeps words so that common beginnings exist only once. The KMP algorithm never looks at a character of the text twice. The rolling hash turns each window of the text into a number. And palindromes are found from the middle. At work you mostly use the finished tools; in interviews these are popular, since each has one single elegant idea that can be explained in five minutes."],
      c: ["key","One search: `in`. Many words, many patterns, long texts: an idea of its own."], on: ["trie"], o: {"mem":{"l":"Text is a list with habits","c":["“pyt…”","all words with this beginning","trie, or a sorted list"],"hl":[2]}},
      f: [["trie","mem","good","all words with this beginning"]], note: "\"needle\" in text · text.find(\"needle\") · word.startswith(\"pyt\")", m: ["“pyt…”","all words with this beginning","trie, or a sorted list"] },
    { tag: "CONCEPT", n: "A tree of letters", h: "What does a trie look like?", 
      p: ["A trie is a tree in which each edge is a letter. The way from the root to a node spells a beginning. `car`, `card` and `cat` share c and a; after that the ways part. The word itself is stored nowhere; it is the way. Therefore each node needs a mark, “here a word ends”. Without it you could not tell whether `ca` was entered or is only the beginning of something. This mark is what is forgotten most often.",
          "Insert and search go one letter further at each step, so O(L) for a word of length L. The number of words plays no part: in a trie with a million words `python` takes six steps. The name comes from “retrieval”, and most people pronounce it like “try”, so that it does not sound like “tree”. In Python the simplest form is a dictionary of dictionaries: each node is a `dict` from letter to node, with a special key for the mark."],
      c: ["key","The way is the word. A mark says where a word ends. O(L), however many words there are."], on: ["trie"], o: {"mem":{"l":"A tree of letters","c":["c → a → r* → d*, a → t*","“ca”: no mark, only a beginning","“car”: a word"],"hl":[2]}},
      f: [["trie","mem","good","“ca”: no mark, only a beginning"]], note: "node = root; for ch in word: node = node.setdefault(ch, {}); node[\"$\"] = True", m: ["c → a → r* → d*, a → t*","“ca”: no mark, only a beginning","“car”: a word"] },
    { tag: "SOLUTION", n: "Insert, search, beginnings", h: "How do you write it in ten lines?", 
      p: ["Everything begins with the same walk: from the root one letter after the other. When inserting, missing nodes are created, and that is exactly what `setdefault` does. When searching, a missing letter means “not there”. At the end the question decides: for “is the word there?” the mark counts; for “does something begin like this?” it is enough that the way exists. So write one method `_walk(prefix)` that returns the node or `None`, and build both on it.",
          "For suggestions go to the node of the beginning, and collect all marks below it with a depth-first walk. With a generator you can stop after ten. If the node also stores a number, for instance how often the word was chosen, or the best three suggestions below it, the answer is there without a walk. In an interview the class with `insert`, `search` and `starts_with` is the task itself; the suggestions are the follow-up."],
      c: ["key","One walk, two questions: does a word end here, or does the way exist at all?"], on: ["trie"], o: {"mem":{"l":"Insert, search, beginnings","c":["_walk(\"ca\") gives a node","search: mark missing: False","starts_with: True"],"hl":[2]}},
      f: [["trie","mem","good","search: mark missing: False"]], note: "def search(self, w): n = self._walk(w); return n is not None and \"$\" in n", m: ["_walk(\"ca\") gives a node","search: mark missing: False","starts_with: True"] },
    { tag: "CASE", n: "Dot and grid", h: "What can a trie do that a set cannot?", 
      p: ["Search with a joker: `b.t`, where the dot stands for any letter. In a set you would have to try 26 words, with two dots 676. In the trie you go into all children at a dot, and everything that does not exist breaks off at once. The search in a grid of letters lives on the same thing: from each field you walk in all directions, and as soon as the letters so far are no beginning of any word, you turn round. Without the trie you would walk through millions of useless ways.",
          "This breaking off early is the real strength. It also works for the longest beginning that fits, as in routers and for telephone codes: go as far as possible, and remember the last mark on the way. Or for hyphenation, or for finding all dictionary words at each position of a text. If you search for many patterns at the same time, one adds links for the case of failure to the trie; the result is called Aho-Corasick, and tools such as virus scanners use it."],
      c: ["key","The trie tells you early that nothing can come of it. That is what a set cannot do."], on: ["trie"], o: {"mem":{"l":"Dot and grid","c":["“bxq…”","after b no x","break off: a million words ruled out"],"hl":[2]}},
      f: [["trie","mem","good","after b no x"]], note: "children = node.values() if ch == \".\" else [node[ch]]", m: ["“bxq…”","after b no x","break off: a million words ruled out"] },
    { tag: "PROBLEM", n: "Trie or set?", h: "What does a trie cost in Python?", 
      p: ["Every node is a dictionary, and even a small one takes about 200 bytes. A list of 100,000 words has several hundred thousand nodes, so in a measurement the trie needed about 60 megabytes, where a `set` of the same words was content with about nine. And `word in words` is one hash calculation in C, while the trie takes one step in Python per letter. If you only ask “is this word there?”, the set is better in everything.",
          "And for beginnings there is an old trick: a sorted list. All words with the same beginning stand side by side in it. `bisect_left(words, \"pyt\")` finds the first one, and from there you read on as long as `startswith` holds. This is short and needs no additional memory, but inserting costs O(n). So take a trie if you have to decide letter by letter: jokers, grids, the longest beginning, many patterns. Say this in an interview; it shows that you know not only the structure but also its price."],
      c: ["warn","A trie of dictionaries needs much memory. For “is it there?” take a `set`, for beginnings `bisect`."], bad: ["trie"], o: {"mem":{"l":"Trie or set?","c":["100,000 words","set: about 9 MB, trie: about 60 MB","trie only for steps letter by letter"],"hl":[2]}},
      f: [["trie","mem","bad","set: about 9 MB, trie: about 60 MB"]], note: "i = bisect_left(words, p); while i < len(words) and words[i].startswith(p): …", m: ["100,000 words","set: about 9 MB, trie: about 60 MB","trie only for steps letter by letter"],
      table: [["Question","Tool"],["is the word there?","`set`"],["words with this beginning","sorted list + `bisect`"],["joker, grid, longest beginning","trie"]] },
    { tag: "CONCEPT", n: "Searching the simple way", h: "Why can searching be slow?", 
      p: ["Lay the pattern at each position of the text and compare. Mostly the first character does not fit, and you go on: in practice nearly O(n). But take the text `aaaa…ab` and the pattern `aaab`. At each position three characters fit before it fails, so O(n · m). With a pattern of 1,000 characters it is a thousand times as slow. An attacker could cause this on purpose.",
          "What is annoying about it: after a failure everything you already know is thrown away. If `aaa` fitted and then it failed, you know the last three characters of the text without looking. Python’s `in` and `find` are written in C, and choose a clever way by themselves, for long patterns since version 3.10 the two-way algorithm, which stays linear in the worst case. So never write a search of your own at work. The idea behind it is worth knowing all the same, because it solves other tasks too."],
      c: ["key","The simple search forgets what it knows after each failure. Worst case O(n · m)."], on: ["kmp"], o: {"mem":{"l":"Searching the simple way","c":["text aaaaaaab, pattern aaab","three fit, then failure, at every position","n · m"],"hl":[2]}},
      f: [["kmp","mem","good","three fit, then failure, at every position"]], note: "any(text[i:i+m] == p for i in range(n - m + 1))", m: ["text aaaaaaab, pattern aaab","three fit, then failure, at every position","n · m"] },
    { tag: "CONCEPT", n: "The KMP table", h: "How do you never go back?", 
      p: ["After a failure: how much of what has fitted can still be used? With the pattern `ababc`, `abab` has fitted, then comes no c. The end of it, `ab`, is at the same time the beginning of the pattern. So two characters are already right for the next attempt, and you go on comparing at the third. The text pointer never moves back. For each place in the pattern you need one number: how long is the longest proper beginning that is also the end here?",
          "This table, called `lps` or failure function, depends only on the pattern, and is calculated by the same algorithm: the pattern looks for itself. For `ababc` it is 0 0 1 2 0. Building costs O(m), searching O(n), together O(n + m), also in the worst case. Why linear, although there is a `while` inside? The length k grows by at most one per character, and each fall makes it smaller. So it cannot fall more often than it has risen."],
      c: ["key","`lps[i]`: longest proper beginning of the pattern that is also the end of `p[:i+1]`."], on: ["kmp"], o: {"mem":{"l":"The KMP table","c":["ababc: 0 0 1 2 0","after “abab” failure: k = lps[3] = 2","go on with p[2]"],"hl":[2]}},
      f: [["kmp","mem","good","after “abab” failure: k = lps[3] = 2"]], note: "while k and ch != p[k]: k = lps[k - 1]; if ch == p[k]: k += 1", m: ["ababc: 0 0 1 2 0","after “abab” failure: k = lps[3] = 2","go on with p[2]"] },
    { tag: "CASE", n: "What else the table knows", h: "Which tasks does it solve besides?", 
      p: ["Does a word consist of a repeated part, such as `abcabcabc`? The last value of the table is 6, the length is 9, so the part has the length 9 − 6 = 3, and 9 is divisible by it: yes. Is a word a rotation of another one? Then it stands in the doubled word: `b in a + a`, if both have the same length. That one is a popular trick question, and the answer is a single line.",
          "What is the shortest text you must put in front of a word to make it a palindrome? Look for the longest palindrome at the beginning: build the table of `word + \"#\" + reversed word`; its last value is the length. The separator must not occur in the word, otherwise the two parts run into each other. All these tasks can also be solved by trying out, in O(n²). In an interview first say this simple version. The table is the improvement, and nobody expects you to find it without a hint."],
      c: ["key","Period = n − lps[-1], if n is divisible by it. Rotation: `b in a + a`."], on: ["kmp"], o: {"mem":{"l":"What else the table knows","c":["abcabcabc: last value 6","9 − 6 = 3, 9 % 3 = 0","“abc” three times"],"hl":[2]}},
      f: [["kmp","mem","good","9 − 6 = 3, 9 % 3 = 0"]], note: "p = n - lps[-1]; repeated = p < n and n % p == 0", m: ["abcabcabc: last value 6","9 − 6 = 3, 9 % 3 = 0","“abc” three times"] },
    { tag: "CONCEPT", n: "The rolling hash", h: "How do you compare windows in one step?", 
      p: ["A window of m characters moves over the text. Instead of comparing characters, compare numbers: read the window as a number in some base, for example each character as a digit in base 256, and take the remainder of a division by a large prime. If the window moves on by one, you do not calculate anew: take away the first digit, multiply by the base, add the new one. That is O(1) per step.",
          "This is the Rabin-Karp algorithm. For one pattern it brings nothing compared with KMP. It becomes strong if you search for many patterns of the same length: put all their numbers into a set, and one walk over the text is enough. Or if you look for repetitions: which section of length m occurs twice? The numbers of all windows in a dictionary answer it. With binary search over m you even find the longest repeated part. `rsync` works like this too, in order to transfer only changed parts of files."],
      c: ["key","Away with the first digit, times the base, plus the new one: O(1) per step."], on: ["hash"], o: {"mem":{"l":"The rolling hash","c":["“bcd” from “abc”","(h − a·B²)·B + d","everything modulo a prime"],"hl":[2]}},
      f: [["hash","mem","good","(h − a·B²)·B + d"]], note: "h = ((h - ord(t[i-m]) * high) * B + ord(t[i])) % M", m: ["“bcd” from “abc”","(h − a·B²)·B + d","everything modulo a prime"] },
    { tag: "PROBLEM", n: "Equal number, other text", h: "When is a hash dangerous?", 
      p: ["Two different windows may get the same number, that is a collision. So a hit is only a suspicion: compare the text itself afterwards. If you leave this out, the program gives wrong hits, very rarely, and so nobody finds the mistake. With a large prime of about 2⁶¹ collisions practically do not happen by accident, and the additional comparison costs almost nothing.",
          "But somebody can cause them on purpose, if base and prime are known. Then each window is a suspicion, and the time goes to O(n · m). For this reason Python mixes its hash of strings with a random number at each start, so `hash(\"a\")` is different in each run; never store it in a file. In your own code choose the base at random at the start. And if equal numbers are to be a proof, as with files or passwords, take a cryptographic hash from `hashlib`, and never a homemade one."],
      c: ["warn","Equal hash means “perhaps equal”. Compare the text, or use `hashlib`."], bad: ["hash"], o: {"mem":{"l":"Equal number, other text","c":["M = 101: “…” and another window both 42","collision","compare the characters"],"hl":[2]}},
      f: [["hash","mem","bad","collision"]], note: "if h == target and text[i:i+m] == pattern: yield i", m: ["M = 101: “…” and another window both 42","collision","compare the characters"] },
    { tag: "CASE", n: "Palindromes", h: "Why do you search from the middle?", 
      p: ["The longest palindrome in a text. Trying all sections and testing each one costs O(n³). Better: every palindrome has a middle. Go through all possible middles, and move outwards from there as long as both sides are equal. There are 2n − 1 middles: n characters, for odd lengths such as `aba`, and n − 1 gaps, for even ones such as `abba`. The gaps are what is forgotten. O(n²) in the worst case, O(1) memory, ten lines.",
          "There is also Manacher’s algorithm in O(n). It uses what it already knows, similar to KMP: within a large palindrome the left side is mirrored on the right. In an interview its name and its cost are enough; hardly anybody writes it by heart. For “is it a palindrome?” two pointers from outside are enough, or `s == s[::-1]`. With real sentences first remove everything that is not a letter or a digit, and use `casefold`. For “may I delete one character?” at the first difference try both possibilities."],
      c: ["key","Go outwards from every middle: characters and gaps between them, 2n − 1."], on: ["pal"], o: {"mem":{"l":"Palindromes","c":["“cbbd”: middle between b and b","b = b, then c ≠ d","“bb”"],"hl":[2]}},
      f: [["pal","mem","good","b = b, then c ≠ d"]], note: "for l, r in ((i, i), (i, i + 1)): while l >= 0 and r < n and s[l] == s[r]: l -= 1; r += 1", m: ["“cbbd”: middle between b and b","b = b, then c ≠ d","“bb”"] },
    { tag: "CASE", n: "In real work", h: "What do you use instead of all this?", 
      p: ["One pattern in a text: `in`, `find`, `count`, `str.replace`. Several patterns: a regular expression with `|`, made with `re.escape` for each; for thousands of them a package with Aho-Corasick, or a trie. Differences between texts: `difflib`. Suggestions while typing: in a small program a sorted list, in a database an index with `LIKE 'pyt%'`, which works because the index is sorted. Search for words in documents: full-text search of the database, or a search engine.",
          "One trap is special to Python: building text with `+=` in a loop can be O(n²), since text cannot be changed and each time a new one is made. So collect in a list, and at the end `\"\".join(parts)`. Slices copy too: `s[1:]` in a recursion costs O(n) at each level. And characters are not always what a person sees: é can be one or two code points, some emojis are several. Turning such text round with `[::-1]` tears them apart. `unicodedata.normalize` helps with accents."],
      c: ["key","At work: `in`, `re`, `difflib`, index. Collect parts in a list and `join` them."], on: ["trie"], o: {"mem":{"l":"In real work","c":["s += part, 100,000 times","may copy each time","parts.append(…), \"\".join(parts)"],"hl":[2]}},
      f: [["trie","mem","good","may copy each time"]], note: "re.compile(\"|\".join(map(re.escape, sorted(words, key=len, reverse=True))))", m: ["s += part, 100,000 times","may copy each time","parts.append(…), \"\".join(parts)"] },
    { tag: "INTERVIEW", n: "A task aloud", h: "“Build me autocomplete.”", 
      p: ["“How many words, and do new ones arrive? How many suggestions, and in which order: alphabetical or by popularity? Does each key press cause a request?” These questions are worth more than the class. Then two suggestions: “With fixed words a sorted list with `bisect` is enough: O(log n) plus the hits. If words arrive constantly, or suggestions are to be sorted by popularity, I take a trie, and store the best three in each node.”",
          "Then you write the trie: `_walk`, `insert`, `search`, `starts_with`. Say the costs: O(L) per operation, memory up to the sum of all letters. Then comes the question about the best three in each node: when a word is chosen, go down its way and update the short list in each node. “And with ten million words?” Then no dictionaries: a service such as Redis or a search engine, a cache for the short beginnings, and in the browser wait a little before each request."],
      c: ["key","Ask about order and changes. Offer the simple way first, then the trie."], on: ["trie"], o: {"mem":{"l":"A task aloud","c":["fixed words","sorted list + bisect","popularity, new words: trie with top 3"],"hl":[2]}},
      f: [["trie","mem","good","sorted list + bisect"]], note: "node.best = nsmallest(3, {*node.best, word}, key=rank)", m: ["fixed words","sorted list + bisect","popularity, new words: trie with top 3"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["Trie: each edge a letter, a mark at the end of each word, O(L) for everything. It pays if you decide letter by letter: jokers, grids, longest beginning. For “is it there?” take a `set`, for beginnings a sorted list. KMP: the table says how much still fits after a failure; the text pointer never goes back; O(n + m). It also finds periods.",
          "Rolling hash: a number per window, O(1) per step, good for many patterns of the same length and for repetitions; a hit is only a suspicion. Palindromes: from 2n − 1 middles outwards. At work you use `in`, `re`, `difflib`, and an index. And collect text in a list. Test with an empty text, an empty pattern, a pattern longer than the text, all characters the same, and overlapping hits."],
      c: ["key","Shared beginnings, never go back, a number per window, from the middle outwards."], on: ["trie"], o: {"mem":{"l":"The rules","c":["task about text","is there a tool?","otherwise one of the four ideas"],"hl":[2]}},
      f: [["trie","mem","good","is there a tool?"]], note: "test: \"\", pattern longer than text, \"aaaa\", overlapping hits", m: ["task about text","is there a tool?","otherwise one of the four ideas"],
      table: [["Task","Idea"],["beginnings, jokers","trie"],["one pattern, periods","KMP table"],["many patterns of equal length, repetitions","rolling hash"],["palindromes","middle outwards"]] },
  ],
  code: { title: 'PYTHON', name: "trie.py", src: `from bisect import bisect_left
from itertools import islice

END = object()                                           # cannot be confused with any letter

class Trie:
    def __init__(self, words=()):
        self.root = {}
        for w in words:
            self.insert(w)

    def insert(self, word):
        node = self.root
        for ch in word:
            node = node.setdefault(ch, {})
        node[END] = True

    def _walk(self, prefix):
        node = self.root
        for ch in prefix:
            if ch not in node:
                return None
            node = node[ch]
        return node

    def __contains__(self, word):
        node = self._walk(word)
        return node is not None and END in node

    def starts_with(self, prefix):
        return self._walk(prefix) is not None

    def suggest(self, prefix):
        stack = [(prefix, node)] if (node := self._walk(prefix)) else []
        while stack:
            text, node = stack.pop()
            if END in node:
                yield text
            stack += [(text + ch, node[ch]) for ch in sorted((c for c in node if c is not END), reverse=True)]

    def match(self, pattern):                            # "." stands for any letter
        nodes = [("", self.root)]
        for ch in pattern:
            nodes = [(t + c, n[c]) for t, n in nodes for c in n if c is not END and ch in (c, ".")]
        return sorted(t for t, n in nodes if END in n)

    def longest(self, text):                             # longest word at the beginning of text
        node, found = self.root, None
        for i, ch in enumerate(text, 1):
            if ch not in node:
                break
            node = node[ch]
            if END in node:
                found = text[:i]
        return found

words = ["car", "card", "care", "cat", "dog", "bat", "bet"]
t = Trie(words)
print("car" in t, "ca" in t, t.starts_with("ca"), t.starts_with("cx"))
print("suggestions for car:", list(t.suggest("car")), "| first two for c:", list(islice(t.suggest("c"), 2)))
print("b.t:", t.match("b.t"), "| ca.:", t.match("ca."))
codes = Trie(["49", "4930", "44", "1"])
print("telephone code:", codes.longest("493012345"), codes.longest("4989777"), codes.longest("777"))

def by_bisect(words, prefix):                            # the same with a sorted list
    i = bisect_left(words, prefix)
    while i < len(words) and words[i].startswith(prefix):
        yield words[i]
        i += 1
print("sorted list:", list(by_bisect(sorted(words), "car")))`, out: `True False True False
suggestions for car: ['car', 'card', 'care'] | first two for c: ['car', 'card']
b.t: ['bat', 'bet'] | ca.: ['car', 'cat']
telephone code: 4930 49 None
sorted list: ['car', 'card', 'care']
` },
  codes: [{ title: 'PYTHON', name: "search.py", src: `def lps(p):
    table, k = [0] * len(p), 0
    for i in range(1, len(p)):
        while k and p[i] != p[k]:
            k = table[k - 1]                             # a shorter beginning may still fit
        if p[i] == p[k]:
            k += 1
        table[i] = k
    return table

def kmp(text, p):
    if not p:
        return
    table, k = lps(p), 0
    for i, ch in enumerate(text):                        # i never goes back
        while k and ch != p[k]:
            k = table[k - 1]
        if ch == p[k]:
            k += 1
        if k == len(p):
            yield i - k + 1
            k = table[k - 1]                             # overlapping hits count too
print("table:", lps("ababc"), lps("aaaa"), lps("abcabcabc"))
print("hits:", list(kmp("ababababcab", "ababc")), list(kmp("aaaa", "aa")), "| str.count finds", "aaaa".count("aa"))

def compared(text, p):                                   # comparisons of the simple search
    n = 0
    for i in range(len(text) - len(p) + 1):
        for a, b in zip(text[i:], p):
            n += 1
            if a != b:
                break
    return n
print("simple search, bad case:", compared("a" * 5000, "a" * 50 + "b"), "comparisons for 5000 characters")

def period(s):
    p = len(s) - lps(s)[-1]
    return s[:p] if len(s) % p == 0 else s
print("smallest part:", period("abcabcabc"), period("abcab"), period("aaaa"))
print("rotation:", (lambda a, b: len(a) == len(b) and b in a + a)("waterbottle", "erbottlewat"))`, out: `table: [0, 0, 1, 2, 0] [0, 1, 2, 3] [0, 0, 0, 1, 2, 3, 4, 5, 6]
hits: [4] [0, 1, 2] | str.count finds 2
simple search, bad case: 252450 comparisons for 5000 characters
smallest part: abc abcab a
rotation: True
` }, { title: 'PYTHON', name: "hash_and_palindromes.py", src: `B, M = 257, (1 << 61) - 1

def windows(text, m, base=B, mod=M):                     # (position, number) for each window
    if m > len(text):
        return
    high, h = pow(base, m - 1, mod), 0
    for i, ch in enumerate(text):
        if i >= m:
            h -= ord(text[i - m]) * high                 # away with the first digit
        h = (h * base + ord(ch)) % mod
        if i >= m - 1:
            yield i - m + 1, h

def find_many(text, patterns):                           # all of the same length
    m = len(patterns[0])
    numbers = {next(windows(p, m))[1]: p for p in patterns}
    return [(i, text[i:i + m]) for i, h in windows(text, m) if h in numbers and text[i:i + m] == numbers[h]]
print("many patterns:", find_many("the cat sat on the mat", ["cat", "mat", "dog", "sat"]))

def longest_repeat(text):
    def repeated(m):
        seen = {}
        for i, h in windows(text, m):
            if any(text[j:j + m] == text[i:i + m] for j in seen.get(h, ())):
                return text[i:i + m]
            seen.setdefault(h, []).append(i)
        return ""
    lo, hi, best = 1, len(text) - 1, ""
    while lo <= hi:                                      # a longer one contains shorter ones
        mid = (lo + hi) // 2
        if found := repeated(mid):
            best, lo = found, mid + 1
        else:
            hi = mid - 1
    return best
print("longest repeated part:", repr(longest_repeat("to be or not to be")), repr(longest_repeat("abc")))

seen, clash = {}, None
for i, h in windows("the quick brown fox jumps", 3, base=257, mod=101):
    if h in seen and clash is None:
        clash = (seen[h], "the quick brown fox jumps"[i:i + 3], h)
    seen.setdefault(h, "the quick brown fox jumps"[i:i + 3])
print("small prime 101, collision:", clash)

def longest_palindrome(s):
    best = ""
    for i in range(len(s)):
        for l, r in ((i, i), (i, i + 1)):                # a character, or a gap, as the middle
            while l >= 0 and r < len(s) and s[l] == s[r]:
                l, r = l - 1, r + 1
            if r - l - 1 > len(best):
                best = s[l + 1:r]
    return best
print("palindromes:", longest_palindrome("babad"), longest_palindrome("cbbd"), longest_palindrome("forgeeksskeegfor"))
clean = [c for c in "A man, a plan, a canal: Panama".casefold() if c.isalnum()]
print("sentence:", clean == clean[::-1])`, out: `many patterns: [(4, 'cat'), (8, 'sat'), (19, 'mat')]
longest repeated part: 'to be' ''
small prime 101, collision: ('bro', 'wn ', 33)
palindromes: bab bb geeksskeeg
sentence: True
` }],
  quiz: [["In a trie the way for “ca” exists. Is “ca” therefore a stored word?",["Yes, always","Only if the node has the mark for the end of a word","Only if it has no children"],1,"Otherwise it is merely the beginning of other words, such as “cat”."],["What does KMP do after a failure?",["It begins again one character further on in the text","It uses the table to go on with a shorter beginning, and never goes back in the text","It sorts the pattern"],1,"That is why it stays linear: O(n + m)."],["The rolling hash of a window equals that of the pattern. What do you know?",["It is a hit","It is surely no hit","It could be a hit, so compare the characters"],2,"Different windows can have the same number."]],
  cheat: ["Trie: `node = node.setdefault(ch, {})`, mark at the end. Search O(L). Way without mark = only a beginning.","“Is it there?” → `set`. Words with this beginning → sorted list + `bisect_left` + `startswith`.","Trie pays for jokers, grids, the longest beginning, many patterns.","KMP: `while k and ch != p[k]: k = lps[k-1]`; `if ch == p[k]: k += 1`. O(n + m).","Period: `n - lps[-1]`, if it divides n. Rotation: `len(a) == len(b) and b in a + a`.","Rolling hash: `h = ((h - first*high)*B + new) % M`. Equal number → compare the text.","Palindromes: middles `(i, i)` and `(i, i+1)`, outwards, O(n²). Manacher: O(n).","At work: `in`, `find`, `re`, `difflib`. Collect parts, then `\"\".join(parts)`."],
}),
/* == end tries-strings == */
/* == dp-foundations == */
'dp-foundations': lesson({
  min: 30,
  learn: ["Recognise a task for dynamic programming","Get from a slow recursion to a memo in one line","Turn the memo into a table, and the table into two variables","Solve coins, climbing stairs and house robber","Explain why greedy fails at coins","Return the solution itself, not only its value"],
  met: ["Input", "Operation", "Result"],
  boxes: [["state","State","box","what does f(i) mean?"],["memo","Memo","layers","top-down, remember"],["table","Table","list","bottom-up, fill"],["small","Little memory","trend","only the last values"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The same question a million times", h: "Why is a short recursion sometimes hopeless?", 
      p: ["You climb a staircase with one or two steps at a time. In how many ways can you reach step 40? From step n you came either from n − 1 or from n − 2, so `ways(n) = ways(n-1) + ways(n-2)`. Three lines, and right. But for 40 it takes more than 300 million calls. The function asks for `ways(5)` again and again, millions of times, and calculates it anew each time.",
          "Dynamic programming means: solve each smaller question only once, and remember the answer. There is no more to it. The name is old and says nothing. It frightens many people in interviews, because the solutions look like magic, a table with a strange formula. But nobody finds the table first. There is a safe way: write the slow recursion, add a memory, and only then, if necessary, build a table. In this lesson we walk this way four times."],
      c: ["key","Solve every smaller question once and remember the answer. That is dynamic programming."], on: ["state"], o: {"mem":{"l":"The same question a million times","c":["ways(40) naive","331,160,281 calls","with memory: 41 different questions"],"hl":[2]}},
      f: [["state","mem","good","331,160,281 calls"]], note: "ways(n) = ways(n - 1) + ways(n - 2)", m: ["ways(40) naive","331,160,281 calls","with memory: 41 different questions"] },
    { tag: "CONCEPT", n: "Two signs", h: "How do you recognise such a task?", 
      p: ["First: the solution is made of solutions to smaller tasks of the same kind. The best way to pay 11 cents consists of one coin and the best way to pay the rest. Second: the smaller tasks overlap, so the same rest appears by many ways. If the second is missing, as in merge sort, where the halves have nothing in common, remembering brings nothing; it is ordinary divide and conquer.",
          "In the text you hear it by certain words: “in how many ways”, “the smallest number”, “the largest sum”, “is it possible”, together with a sequence of decisions: take or leave, one step or two, cut here or there. If all solutions themselves are to be listed, it is mostly backtracking and not this. And if at each step one choice is surely the best without looking further, greedy is enough. But this must be shown, and we will see how badly it can go wrong."],
      c: ["key","Smaller tasks of the same kind, and they overlap: count, minimum, maximum, possible or not."], on: ["state"], o: {"mem":{"l":"Two signs","c":["“how many ways”, “fewest”, “largest sum”","decisions, one after the other","think of DP"],"hl":[2]}},
      f: [["state","mem","good","decisions, one after the other"]], note: "overlap → remember; no overlap → divide and conquer", m: ["“how many ways”, “fewest”, “largest sum”","decisions, one after the other","think of DP"],
      table: [["Question","Usually"],["how many, how much at best, is it possible?","dynamic programming"],["list all","backtracking"],["one choice is always right","greedy"]] },
    { tag: "SOLUTION", n: "Three sentences", h: "How do you find the formula?", 
      p: ["Say three sentences before you write. First the state: “`f(i)` is the number of ways to reach step i.” What does the function give, and what do the parameters mean? If this sentence is unclear, everything after it goes wrong. Second the choice: “the last step was one or two high, so `f(i) = f(i-1) + f(i-2)`.” Look at the last decision only, and go through all possibilities. Third the beginning: `f(0) = 1`, `f(1) = 1`.",
          "Why is `f(0)` equal to one and not zero? There is exactly one way to do nothing. This is the most frequent mistake when counting: for “in how many ways” the empty case is 1, for “how much at least” it is 0, and for “impossible” infinity or minus infinity. Check the formula by hand with the smallest cases, up to 3 or 4, before you write code. That takes one minute, and saves ten minutes of searching in the table."],
      c: ["key","State in one sentence, last decision, beginning. Only then write."], on: ["state"], o: {"mem":{"l":"Three sentences","c":["state f(i)","f(i-1) + f(i-2)","f(0) = 1, f(1) = 1"],"hl":[2]}},
      f: [["state","mem","good","f(i-1) + f(i-2)"]], note: "counting: empty case 1 · minimum: 0 or infinity · possible: True", m: ["state f(i)","f(i-1) + f(i-2)","f(0) = 1, f(1) = 1"] },
    { tag: "CASE", n: "The memo", h: "How do you make it quick with one line?", 
      p: ["Write `@cache` from `functools` above the function. Python then remembers for each argument the result, and each question is calculated once. From 300 million calls it becomes about 80. The time is now: number of different states times the work per state. For the stairs n states with a constant amount of work, so O(n). This formula for the cost holds for every solution of this kind, and you can say it immediately.",
          "Three points to watch. The arguments must be hashable, so tuples, not lists; better still, hand over an index and keep the list outside. The recursion goes n deep, and at about a thousand Python stops. And the memory belongs to the function: if you define it inside the solving function, it disappears with it; a global `@cache` keeps everything for ever, and mixes up the results if it depends on something outside that has changed. So: write the inner function inside, with `@cache` above it."],
      c: ["key","`@cache` above an inner function with small, hashable arguments. Time = states × work per state."], on: ["memo"], o: {"mem":{"l":"The memo","c":["40 steps","41 states × O(1)","O(n)"],"hl":[2]}},
      f: [["memo","mem","good","41 states × O(1)"]], note: "from functools import cache", m: ["40 steps","41 states × O(1)","O(n)"] },
    { tag: "CONCEPT", n: "The table", h: "How do you turn the recursion round?", 
      p: ["The memo asks from the top: what do I need? The table fills from the bottom: first the smallest cases, then everything that is built on them. `dp[0] = 1`, then for i from 1 to n the same formula. The order must be such that everything on the right side is already there. It is exactly a topological order of the states: `f(i)` needs `f(i-1)`, so go upwards.",
          "The table has no recursion limit, and is mostly two to five times as fast, because there are no function calls. The memo is easier to find, and calculates only states that are really needed. In an interview begin with the memo, since it comes directly from the formula, and offer the table as the second step. Reserve one place more than needed, `[0] * (n + 1)`, so that index i really means “i steps” or “the first i elements”. That prevents most errors by one."],
      c: ["key","Same formula, other direction: the smallest cases first. `n + 1` places."], on: ["table"], o: {"mem":{"l":"The table","c":["dp = [1, 1]","2, 3, 5, 8","each value from the two before"],"hl":[2]}},
      f: [["table","mem","good","2, 3, 5, 8"]], note: "dp = [0] * (n + 1); dp[0] = 1; for i in range(1, n + 1): …", m: ["dp = [1, 1]","2, 3, 5, 8","each value from the two before"],
      table: [["Point","Memo","Table"],["found","directly from the formula","needs an order"],["depth","recursion limit","none"],["calculates","only what is needed","everything"]] },
    { tag: "CONCEPT", n: "Only what you still need", h: "When are two variables enough?", 
      p: ["`f(i)` needs only the two values before it. So why keep the whole table? Two variables are enough: `a, b = b, a + b`. O(n) time, O(1) memory. In Python the two assignments at once are a help here, because the right side is calculated completely before anything is changed. In other languages you need a third variable, and forgetting it is a classic mistake.",
          "The rule: look how far back the formula reaches. One step back: one variable. Two steps: two. A whole row, as in the tasks of the next lesson: one row. In an interview this is the third step, after memo and table, and often asked as “can you do it with less memory?”. But if the solution itself is wanted, and not only its value, you need the table after all, or at least the decisions, since otherwise you cannot find the way back."],
      c: ["key","How far back does the formula reach? So much memory is needed, no more."], on: ["small"], o: {"mem":{"l":"Only what you still need","c":["a, b = 1, 1","a, b = b, a + b","1 2 3 5 8 …"],"hl":[2]}},
      f: [["small","mem","good","a, b = b, a + b"]], note: "for _ in range(n): a, b = b, a + b", m: ["a, b = 1, 1","a, b = b, a + b","1 2 3 5 8 …"] },
    { tag: "CASE", n: "House robber", h: "How do you decide between taking and leaving?", 
      p: ["In a row of houses there is money, but you may never take two neighbours. What is the largest sum? The state: `best(i)` is the largest sum from the first i houses. The last decision: house i is left, then it stays at `best(i-1)`; or it is taken, then the one before is forbidden, so `best(i-2) + money`. Take the larger one. This “take or leave” is the most frequent pattern of all, and you will meet it again as the knapsack problem.",
          "Two variables are enough: `skip, take = max(skip, take), skip + money`. Variations: the houses stand in a circle, so the first and the last are neighbours. Then calculate twice, once without the first, once without the last, and take the larger one. Or they form a tree: for each node give back two values, with it and without it. The tempting idea of taking all even or all odd houses is wrong: with 5, 1, 1, 5 you have to leave two houses in a row."],
      c: ["key","Take or leave: `max(best(i-1), best(i-2) + money)`."], on: ["table"], o: {"mem":{"l":"House robber","c":["2, 7, 9, 3, 1","2 + 9 + 1 = 12","not 7 + 3"],"hl":[2]}},
      f: [["table","mem","good","2 + 9 + 1 = 12"]], note: "a, b = 0, 0; for x in money: a, b = b, max(b, a + x)", m: ["2, 7, 9, 3, 1","2 + 9 + 1 = 12","not 7 + 3"] },
    { tag: "PROBLEM", n: "Greedy and the coins", h: "Why is “always the largest coin” wrong?", 
      p: ["The coins are 1, 3 and 4, and you have to pay 6 with as few as possible. Greedy takes the largest one: 4, then 1, then 1, three coins. But 3 + 3 are only two. With euro coins greedy works, because they are chosen suitably; with others it does not, and you cannot see it from the outside. It can get even worse: with 3 and 4 greedy takes 4 for 6, and then says “impossible”.",
          "The state: `f(a)` is the smallest number of coins for the amount a. The last coin was one of the possible ones, so `f(a) = 1 + min(f(a - c))` over all coins c that fit. `f(0) = 0`, and what cannot be paid is infinity. That is `amount` states with as many steps as there are coins, O(amount · coins). In an interview give the counterexample 1, 3, 4 with 6 yourself, before you are asked about greedy. It shows that you have a reason for the table."],
      c: ["warn","Greedy needs a proof. The coins 1, 3, 4 and the amount 6 refute it."], bad: ["state"], o: {"mem":{"l":"Greedy and the coins","c":["6 with 1, 3, 4","greedy 4 + 1 + 1","better 3 + 3"],"hl":[2]}},
      f: [["state","mem","bad","greedy 4 + 1 + 1"]], note: "f[a] = 1 + min((f[a - c] for c in coins if c <= a), default=inf)", m: ["6 with 1, 3, 4","greedy 4 + 1 + 1","better 3 + 3"] },
    { tag: "CASE", n: "In how many ways?", h: "Why does the order of the loops matter?", 
      p: ["Now not the fewest coins, but the number of ways to pay the amount. 1 + 3 and 3 + 1 should count as the same. If the outer loop runs over the amounts and the inner one over the coins, every order is counted separately. Then the last coin of 4 may be 1 or 3, and both sequences are in it. This is right for the stairs, where the order matters, but wrong for coins.",
          "Turn the loops round: outside the coins, inside the amounts. Then first all amounts are paid only with coin 1, then coin 3 is added, and so on. In each payment the coins therefore appear in a fixed order, so each combination counts once. Two identical lines, other order, other question. That is one of the most popular traps, and the best way to see it is a tiny example by hand: amount 4 with 1 and 3 gives two combinations, but three sequences."],
      c: ["key","Coins outside: combinations. Amounts outside: sequences."], on: ["table"], o: {"mem":{"l":"In how many ways?","c":["amount 4, coins 1 and 3","1111, 13, 31: 3 sequences","1111, 13: 2 combinations"],"hl":[2]}},
      f: [["table","mem","good","1111, 13, 31: 3 sequences"]], note: "for c in coins: for a in range(c, amount + 1): ways[a] += ways[a - c]", m: ["amount 4, coins 1 and 3","1111, 13, 31: 3 sequences","1111, 13: 2 combinations"] },
    { tag: "CASE", n: "The solution itself", h: "How do you get the coins and not only their number?", 
      p: ["The value says “two coins”, but which ones? Note at each state which decision was the best: `last[a] = c`. At the end go back from the goal: take `last[6]`, that is 3, go to amount 3, take `last[3]`, that is 3, go to 0, done. This is the same technique as `came_from` with shortest ways, and that is no accident: states are nodes, decisions are edges, and we are looking for the shortest way through a graph without circles.",
          "You can also do it without a second table: go back and check which decision leads to exactly this value, `f[a] == f[a - c] + 1`. This saves memory and costs a little time. Do not store whole lists in each cell; it is convenient, but copying makes O(n²) out of O(n). And if there are several best solutions, say which one your code gives, or ask whether a certain one is wanted."],
      c: ["key","Note the decision at each state, and at the end go back from the goal."], on: ["table"], o: {"mem":{"l":"The solution itself","c":["last[6] = 3, last[3] = 3, 0","back from the goal","[3, 3]"],"hl":[2]}},
      f: [["table","mem","good","back from the goal"]], note: "while a: out.append(last[a]); a -= last[a]", m: ["last[6] = 3, last[3] = 3, 0","back from the goal","[3, 3]"] },
    { tag: "CONCEPT", n: "The longest increasing one", h: "What if the last element belongs to the state?", 
      p: ["In `10, 9, 2, 5, 3, 7, 101` the longest increasing subsequence is 2, 5, 7, 101, length 4; you may leave out elements but not change the order. “The best within the first i” is not enough as a state, because you do not know which element is the last, and so not what may follow. So: `f(i)` is the length of the longest one that **ends** at i. Then `f(i) = 1 + max(f(j))` over all smaller elements before it. O(n²).",
          "This is an important trick: if the formula does not work out, some information is missing in the state. Add it. The same idea solves the largest sum of a connected part, known as Kadane’s algorithm: “the best sum that ends here” is either the element alone, or added to the one before. For the subsequence there is also O(n log n) with `bisect`: keep for each length the smallest possible last element. It is short, but nobody finds it without having seen it once."],
      c: ["key","If the formula does not work out, the state lacks something. Often “ends exactly here” helps."], on: ["small"], o: {"mem":{"l":"The longest increasing one","c":["f(i) = best that ends at i","1 + max(f(j)) with a[j] < a[i]","answer: max over all"],"hl":[2]}},
      f: [["small","mem","good","1 + max(f(j)) with a[j] < a[i]"]], note: "cur = max(x, cur + x) # Kadane: largest sum that ends here", m: ["f(i) = best that ends at i","1 + max(f(j)) with a[j] < a[i]","answer: max over all"] },
    { tag: "PROBLEM", n: "Typical mistakes", h: "Where does it go wrong?", 
      p: ["The state is not said clearly, and in the middle of the code its meaning changes. The empty case is 0 where it should be 1. `min` over nothing raises a ValueError, so `default=inf`. Infinity is returned at the end instead of -1 or `None`. The table has n places instead of n + 1. The memory has a list as an argument, and `TypeError: unhashable type` appears. Or a parameter is missing in the state, and different situations share one result: that is the worst one, because it gives wrong answers without an error.",
          "A good protection: write the slow, obviously right recursion as well, and compare both on many small random inputs. In an interview two examples by hand are enough. And ask about the size: `amount` up to 10,000 is fine, up to 10¹² no table is possible. The cost depends on the value of the number and not on its length. This is called pseudo-polynomial, and a good candidate mentions it."],
      c: ["warn","If something is missing in the state, the memo mixes different situations: wrong, without an error."], bad: ["memo"], o: {"mem":{"l":"Typical mistakes","c":["amount = 10¹²","table with 10¹² places","impossible: look for another idea"],"hl":[2]}},
      f: [["memo","mem","bad","table with 10¹² places"]], note: "assert all(fast(x) == slow(x) for x in small_random_inputs)", m: ["amount = 10¹²","table with 10¹² places","impossible: look for another idea"] },
    { tag: "INTERVIEW", n: "A task aloud", h: "“Fewest coins for this amount.”", 
      p: ["“May I use each coin any number of times? Is there always a solution?” Then the counterexample to greedy: 1, 3, 4 for 6. Then the three sentences: “f(a) is the smallest number of coins for exactly a. The last coin is one of c, so f(a) is 1 plus the minimum of f(a − c). f(0) is 0, what is impossible is infinity.” Now the formula stands, and the rest is typing. Say the cost before the code: amount times number of coins.",
          "Then write the version you are safer with. For most people it is the memo. Test 6 with 1, 3, 4, then 0, then an impossible one. “Large amounts?” The memo reaches the recursion limit, so the table. “Which coins?” Note the last one and go back. If you get stuck, do not look for the formula, but ask: what was the last decision, and what is left after it? This question opens nearly every one of these tasks."],
      c: ["key","Refute greedy, say the three sentences, name the cost, then write."], on: ["state"], o: {"mem":{"l":"A task aloud","c":["what was the last decision?","what is left after it?","the formula"],"hl":[2]}},
      f: [["state","mem","good","what is left after it?"]], note: "O(amount · len(coins)) time, O(amount) memory", m: ["what was the last decision?","what is left after it?","the formula"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["Two signs: smaller tasks of the same kind, and they overlap. Three sentences: what does the state mean, what was the last decision, where does it begin? Then memo with `@cache`, then the table from small to large, then only as much memory as the formula reaches back. Time is always the number of states times the work per state.",
          "Patterns of this lesson: sum of the possibilities for counting, minimum over the last coin, take or leave, “ends exactly here”. When counting combinations, the coins run in the outer loop. Greedy needs a proof. Whoever wants the solution itself notes the decisions, and goes back from the goal. In the next lesson the state gets two dimensions, for two texts or for weight and value; the way to the solution stays the same."],
      c: ["key","State, last decision, beginning. Memo, table, little memory. In this order."], on: ["state"], o: {"mem":{"l":"The rules","c":["slow recursion","@cache","table, then two variables"],"hl":[2]}},
      f: [["state","mem","good","@cache"]], note: "test: 0, 1, impossible, and against the slow version", m: ["slow recursion","@cache","table, then two variables"],
      table: [["Pattern","Formula"],["count ways","f(i-1) + f(i-2)"],["fewest coins","1 + min f(a - c)"],["take or leave","max(f(i-1), f(i-2) + x)"],["ends here","max(x, f(i-1) + x)"]] },
  ],
  code: { title: 'PYTHON', name: "stairs.py", src: `from functools import cache

calls = 0
def slow(n):
    global calls
    calls += 1
    return 1 if n < 2 else slow(n - 1) + slow(n - 2)
print("slow:  ", slow(20), "with", calls, "calls")

def memo(n):
    count = 0
    @cache
    def f(i):
        nonlocal count
        count += 1
        return 1 if i < 2 else f(i - 1) + f(i - 2)
    return f(n), count
print("memo:  ", memo(20)[0], "with", memo(20)[1], "calculated states")

def table(n):
    dp = [1] * (n + 1)
    for i in range(2, n + 1):
        dp[i] = dp[i - 1] + dp[i - 2]
    return dp[n]

def two(n):
    a, b = 1, 1
    for _ in range(n):
        a, b = b, a + b
    return a
print("table: ", table(20), "| two variables:", two(20))
print("40 steps:", two(40), "ways, naive", 2 * two(40) - 1, "calls")

notes = {0: 1, 1: 1}                                     # the same memory, written by hand
def by_hand(i):
    if i not in notes:
        notes[i] = by_hand(i - 1) + by_hand(i - 2)
    return notes[i]
try:
    by_hand(10_000)
except RecursionError:
    print("10,000 steps deep: RecursionError | two variables: a number with", len(str(two(10_000))), "digits")`, out: `slow:   10946 with 21891 calls
memo:   10946 with 21 calculated states
table:  10946 | two variables: 10946
40 steps: 165580141 ways, naive 331160281 calls
10,000 steps deep: RecursionError | two variables: a number with 2090 digits
` },
  codes: [{ title: 'PYTHON', name: "coins.py", src: `from math import inf

def greedy(coins, amount):
    out = []
    for c in sorted(coins, reverse=True):
        while c <= amount:
            out.append(c)
            amount -= c
    return out if amount == 0 else None

def fewest(coins, amount):
    f, last = [0] + [inf] * amount, [0] * (amount + 1)
    for a in range(1, amount + 1):
        for c in coins:
            if c <= a and f[a - c] + 1 < f[a]:
                f[a], last[a] = f[a - c] + 1, c          # note the decision
    if f[amount] == inf:
        return None
    out = []
    while amount:                                        # and go back from the goal
        out.append(last[amount])
        amount -= last[amount]
    return out

for coins, amount in [((1, 3, 4), 6), ((3, 4), 6), ((1, 5, 10, 25), 63), ((5, 10), 3), ((1,), 0)]:
    print(f"{amount:3} with {coins}: greedy {greedy(coins, amount)}, best {fewest(coins, amount)}")

def combinations(coins, amount):
    ways = [1] + [0] * amount
    for c in coins:                                      # coins outside: each selection once
        for a in range(c, amount + 1):
            ways[a] += ways[a - c]
    return ways[amount]

def sequences(coins, amount):
    ways = [1] + [0] * amount
    for a in range(1, amount + 1):                       # amounts outside: every order counts
        ways[a] = sum(ways[a - c] for c in coins if c <= a)
    return ways[amount]
print("4 with 1 and 3:", combinations((1, 3), 4), "combinations,", sequences((1, 3), 4), "sequences")
print("1 euro in cents:", combinations((1, 2, 5, 10, 20, 50, 100), 100), "combinations")`, out: `  6 with (1, 3, 4): greedy [4, 1, 1], best [3, 3]
  6 with (3, 4): greedy None, best [3, 3]
 63 with (1, 5, 10, 25): greedy [25, 25, 10, 1, 1, 1], best [1, 1, 1, 10, 25, 25]
  3 with (5, 10): greedy None, best None
  0 with (1,): greedy [], best []
4 with 1 and 3: 2 combinations, 3 sequences
1 euro in cents: 4563 combinations
` }, { title: 'PYTHON', name: "rows_of_numbers.py", src: `import random
from bisect import bisect_left
from itertools import combinations

def rob(money):
    a, b = 0, 0                                          # best up to the one before last, and up to the last
    for x in money:
        a, b = b, max(b, a + x)
    return b

def rob_circle(money):
    return max(rob(money[1:]), rob(money[:-1])) if len(money) > 1 else sum(money)

def rob_slow(money):                                     # obviously right, only for small lists
    n = range(len(money))
    return max(sum(money[i] for i in s) for k in range(len(money) + 1) for s in combinations(n, k)
               if all(b - a > 1 for a, b in zip(s, s[1:])))

print("houses:", rob([2, 7, 9, 3, 1]), rob([5, 1, 1, 5]), "| in a circle:", rob_circle([5, 1, 1, 5]))
rng = random.Random(0)
tests = [[rng.randrange(20) for _ in range(rng.randrange(9))] for _ in range(200)]
print("200 random tests against the slow one:", all(rob(t) == rob_slow(t) for t in tests))

def lis(a):                                              # f[i]: the longest one that ends at i
    f, before = [1] * len(a), [None] * len(a)
    for i, x in enumerate(a):
        for j in range(i):
            if a[j] < x and f[j] + 1 > f[i]:
                f[i], before[i] = f[j] + 1, j
    i, out = max(range(len(a)), key=f.__getitem__, default=None), []
    while i is not None:
        out.append(a[i])
        i = before[i]
    return out[::-1]

def lis_length(a):                                       # O(n log n)
    ends = []                                            # ends[k]: smallest last element for length k + 1
    for x in a:
        i = bisect_left(ends, x)
        ends[i:i + 1] = [x]
    return len(ends)
a = [10, 9, 2, 5, 3, 7, 101, 18]
print("longest increasing:", lis(a), "| length with bisect:", lis_length(a))

def best_part(a):                                        # Kadane
    best = cur = a[0]
    for x in a[1:]:
        cur = max(x, cur + x)
        best = max(best, cur)
    return best
print("largest sum of a part:", best_part([-2, 1, -3, 4, -1, 2, 1, -5, 4]), best_part([-3, -1, -2]))`, out: `houses: 12 10 | in a circle: 6
200 random tests against the slow one: True
longest increasing: [2, 5, 7, 101] | length with bisect: 4
largest sum of a part: 6 -1
` }],
  quiz: [["What costs a solution with a memo?",["Number of different states times the work per state","Always O(n²)","As much as the recursion without memo"],0,"Each state is calculated once. This formula holds for the table too."],["Coins 1, 3, 4 and the amount 6. What does “always the largest” give?",["2 coins, the best solution","3 coins, but 2 are possible","No solution"],1,"4 + 1 + 1 against 3 + 3. Greedy needs a proof."],["You count ways to pay. The coins run in the inner loop, the amounts outside. What do you count?",["Combinations","Only the shortest one","Sequences: 1 + 3 and 3 + 1 separately"],2,"For combinations the coins must be outside."]],
  cheat: ["Signs: smaller tasks of the same kind that overlap; “how many”, “fewest”, “largest”, “possible?”.","Three sentences: state f(i) means …; the last decision was …; it begins with ….","Memo: `@cache` above an inner function, hashable arguments. Time = states × work.","Table: `[…] * (n + 1)`, from small to large. Memory: as far as the formula reaches back.","Fewest coins: `f[a] = 1 + min(f[a - c])`, `f[0] = 0`, impossible = inf. Greedy: wrong for 1, 3, 4.","Counting: `ways[0] = 1`; coins outside = combinations, amounts outside = sequences.","Take or leave: `a, b = b, max(b, a + x)`. Kadane: `cur = max(x, cur + x)`.","Solution itself: note `last[state]`, go back from the goal."],
}),
/* == end dp-foundations == */
};
