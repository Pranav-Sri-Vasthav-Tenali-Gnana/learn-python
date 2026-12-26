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
};
