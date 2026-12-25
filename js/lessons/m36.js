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
};
