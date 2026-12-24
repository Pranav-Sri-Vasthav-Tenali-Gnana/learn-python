export default {
'list-internals': [
  ['m', 'What occupies a CPython list slot?', ['A serialized value', 'An object reference', 'A dictionary key', 'An inline object body'], 1, 'The referenced object can live elsewhere and vary in size.'],
  ['m', 'Which quantity does len read?', ['Allocated bytes', 'Reserved slots', 'Occupied slots', 'Unique objects'], 2, 'Repeated references each count as one occupied slot.'],
  ['m', 'Why is indexing constant time?', ['A search tree', 'A hash of the value', 'Sorted elements', 'Fixed-width slot offsets'], 3, 'The array base and normalized index locate the reference directly.'],
  ['m', 'What can change when an append grows storage?', ['Identity of the list', 'Array address', 'Identity of every item', 'Order of prior entries'], 1, 'The list can own a replacement array while existing aliases still see it.'],
  ['m', 'What does amortized O(1) append guarantee when building from empty?', ['Identical latency', 'No allocations', 'Linear total work', 'Fixed capacity increments'], 2, 'A sequence pays for occasional expensive growth over many cheap writes.'],
  ['m', 'What is the worst case for a single append to n items?', ['O(1) guaranteed', 'O(log n)', 'O(n²)', 'O(n)'], 3, 'Moving the current array may transfer all n references.'],
  ['m', 'How many existing slots shift for insert(i, x) with 0 ≤ i ≤ n?', ['i', 'n − i', 'n − i − 1', 'Always n'], 1, 'The old item at i and the entire suffix move right.'],
  ['m', 'What does xs.append(x) return?', ['x', 'The updated list', 'None', 'The new length'], 2, 'The list changes in place and the method has no result value.'],
  ['m', 'Which operation removes by value?', ['pop', 'index', 'count', 'remove'], 3, 'remove searches for the first equal item and closes the gap.'],
  ['m', 'How do you inspect the last item without deleting it?', ['xs.pop()', 'xs[-1]', 'xs[len(xs)]', 'xs[-1:] returns the item itself'], 1, 'A negative index selects the item while slicing wraps it in a new list.'],
  ['m', 'Which structure fits arrivals on the right and departures on the left?', ['tuple', 'frozenset', 'deque', 'A list with pop(0)'], 2, 'A deque supports efficient removal at the left endpoint.'],
  ['m', 'Which operation preserves the identity of a built-in list while replacing its contents?', ['xs = ys', 'xs = ys.copy()', 'xs = list(ys)', 'xs[:] = ys'], 3, 'Slice assignment writes through the existing object so aliases see the edit.'],
  ['m', 'Which expression allocates a new outer list with the original elements?', ['alias = xs', 'xs.copy()', 'xs.reverse()', 'iter(xs)'], 1, 'A shallow copy allocates slots and reuses the references.'],
  ['m', 'Which expression builds three independent empty rows?', ['[[]] * 3', '[row for _ in range(3)] with one existing row', '[[] for _ in range(3)]', 'list([[]] * 3)'], 2, 'The comprehension evaluates the empty list expression once per iteration.'],
  ['m', 'What can a shallow snapshot of nested lists reliably preserve?', ['Future row contents', 'Independent nested dictionaries', 'Deeply immutable data', 'Original outer membership'], 3, 'Edits to the original outer slots leave the copy’s slots intact.'],
  ['m', 'Which test detects shared mutable rows directly?', ['a[0] is b[0]', 'a == b', 'len(a) == len(b)', 'a is not b'], 0, 'Identity distinguishes equal independent rows from the very same row.'],
  ['m', 'What does deepcopy normally do with two references to one plain list?', ['Reuses one copied child', 'Creates two independent children', 'Drops the second link', 'Raises ValueError'], 0, 'Its memo preserves the shared structure of the original graph.'],
  ['m', 'What is the extra slot space for a slice containing k elements?', ['O(k)', 'O(1) for every slice', 'O(log k)', 'O(k²)'], 0, 'A list slice materializes a new array of selected references.'],
  ['m', 'Which approach avoids repeated copying of a growing prefix?', ['Append each item', 'Use xs = xs + [item] each time', 'Prepend with [item] + xs', 'Copy before every append'], 0, 'Append can reuse reserved capacity across consecutive additions.'],
  ['m', 'When a list has unused capacity, what happens at xs[len(xs)] = v?', ['IndexError', 'Automatic append', 'The last item changes', 'A spare slot becomes visible'], 0, 'Index assignment requires a position inside the logical length.'],
  ['o', `a = [1]
b = a
a += [2]
print(b)`, ['[1, 2]', '[1]', '[2]', 'None'], 0, 'In-place addition extends the shared list.'],
  ['o', `x = [3]
y = x
x = x + [4]
print(y is x, y)`, ['True [3, 4]', 'False [3]', 'True [3]', 'False [3, 4]'], 1, 'Concatenation builds a new list and rebinds only x.'],
  ['o', `a = [[]] * 2
a[0].append(7)
print(a)`, ['[[7], []]', '[[], [7]]', '[[7], [7]]', '[7, 7]'], 2, 'The repeated reference reaches the same inner list twice.'],
  ['o', `a = [[1]]
b = a[:]
b[0] = [2]
print(a)`, ['[[2]]', '[2]', '[1]', '[[1]]'], 3, 'Replacing a slot in the copy leaves the original slot intact.'],
  ['o', `q = [1, 2, 3]
print(q.pop(1), q)`, ['2 [1, 3]', '1 [2, 3]', '2 [1, 2]', '3 [1, 2]'], 0, 'Index one selects the middle item and the suffix closes the gap.'],
  ['o', `x = [2]
x.insert(-20, 1)
x.insert(50, 3)
print(x)`, ['IndexError', '[1, 2, 3]', '[2, 1, 3]', '[3, 2, 1]'], 1, 'Insertion clips extreme positions to the nearest boundary.'],
  ['o', `a = [1, 2, 3]
a[1:2] = [7, 8]
print(a)`, ['[1, 7, 3]', '[1, [7, 8], 3]', '[1, 7, 8, 3]', 'ValueError'], 2, 'A contiguous slice can change length during replacement.'],
  ['o', `a = [1, 2]
a.extend(a)
print(a)`, ['[1, 2]', '[1, 2, [1, 2]]', 'RecursionError', '[1, 2, 1, 2]'], 3, 'A list extending itself adds its original sequence once.'],
  ['o', `a = [1]
print(a.append([2, 3]), len(a))`, ['None 2', 'None 3', '[2, 3] 3', 'True 2'], 0, 'Append takes the entire argument as one element.'],
  ['o', `a = [[1], [2]]
b = a[::-1]
b[0].clear()
print(a)`, ['[[1], [2]]', '[[1], []]', '[[], [2]]', '[]'], 1, 'The reversed slice still points to the original second row.'],
  ['o', `a = []
a.append(a)
b = a.copy()
print(b[0] is b, b[0] is a)`, ['True True', 'True False', 'False True', 'False False'], 2, 'The shallow copy retains the reference back to the original.'],
  ['o', `a = [1, 2, 3]
a[1:1] = a
print(a)`, ['[1, 1, 2, 3]', '[1, 2, 3, 2, 3]', 'ValueError', '[1, 1, 2, 3, 2, 3]'], 3, 'An empty slice inserts the original sequence before index one.'],
  ['t', 'Why can mixed lists support direct lookup?', 'The slot width depends on the reference representation. A long string and a small integer each occupy one slot in the outer array. The interpreter computes the position directly, then follows the reference to the selected object. Processing its contents has a separate cost.'],
  ['t', 'How could an append cause a latency spike?', 'Check whether the current allocation has spare capacity. At a growth boundary the allocator may need to move all current references. A single expensive request is consistent with linear total work across a long sequence of appends from empty.'],
  ['t', 'Why would growing by one slot each time be risky?', 'If every expansion moves the array, successive copies transfer one, two, three and eventually n minus one references. Their sum is quadratic. Reserving a proportional amount of extra room spreads these transfers across enough cheap appends to keep total work linear.'],
  ['t', 'How would you speed up a service draining the oldest jobs first?', 'Removing index zero repeatedly shifts every waiting reference on every call. Use a deque and pair append with popleft for a live queue. If the batch is fixed and can stay in memory, a single forward traversal also avoids the quadratic shift cost.'],
  ['t', 'How would you prepend a batch while preserving its order?', 'Insert the whole batch into the empty slice at the beginning with `xs[:0] = batch`. This preserves the identity of xs and moves the old suffix as a unit. Repeated insertions at zero would reverse arrival order and shift the existing entries many times.'],
  ['t', 'When can a shallow copy meet a snapshot contract?', 'Specify what the report must preserve. Copying the outer slots freezes their order and membership against changes to the source list. If the entries are immutable strings this is enough. Mutable histories need another layer of copying when their previous contents matter.'],
  ['t', 'How would you diagnose a grid where one edit changes every row?', 'Check whether `grid[0] is grid[1]`. Repetition of a one-element list copies its single reference, so every slot reaches the same row. Create a new row inside a comprehension and test both identity and the effect of editing one cell on the next row.'],
  ['t', 'Why might deepcopy leave two rows linked?', 'A recursive copy memoizes objects it has already processed. If two source slots point to one child, both new slots can point to one copied child. To make independent histories from that input, explicitly copy each row in a separate iteration.'],
  ['t', 'What does an alias see after clearing versus rebinding?', 'An alias holds the same list object. Calling clear removes the entries from that object, so every alias observes an empty list. Assigning a fresh empty list to one name leaves the previous object reachable and unchanged through the remaining names.'],
  ['t', 'How would you estimate the cost of copying a page of records?', 'For a list slice containing k records, budget for a fresh outer list and k reference transfers. A record can own a large tree without increasing the number of slots copied. Recursively duplicating each record instead requires accounting for the reachable objects.'],
  ['c', 'Independent inboxes', 'Return n independent empty lists from inboxes(n) for nonnegative n.', `def inboxes(n):
    return [[]] * n`, `rows = inboxes(3)
assert rows == [[], [], []], "three empty rows"
rows[1].append("reply")
assert rows == [[], ["reply"], []], "rows must be independent"
assert rows[0] is not rows[2], "outer rows also need independent storage"
assert inboxes(0) == [], "zero rows"`, `def inboxes(n):
    return [[] for _ in range(n)]`],
  ['c', 'Priority batch', 'Implement prepend(queue, batch) for two lists. Put batch before existing entries in place, preserve order and return None. Leave a separate batch unchanged.', `def prepend(queue, batch):
    queue.extend(batch)`, `q = [3, 4]
b = [1, 2]
assert prepend(q, b) is None, "mutate in place"
assert q == [1, 2, 3, 4] and b == [1, 2], "preserve both orders"
prepend(q, [])
assert q == [1, 2, 3, 4], "empty batch"
prepend(q, q)
assert q == [1, 2, 3, 4] * 2, "support self insertion"`, `def prepend(queue, batch):
    queue[:0] = batch`],
  ['c', 'Archive conversations', 'Implement archive(rows) for lists of message strings. Return a fresh list with an independent copy of each row, even for repeated inputs. Preserve the source.', `def archive(rows):
    return rows.copy()`, `a = ["open"]
source = [a, a, []]
saved = archive(source)
assert saved == source and saved is not source, "copy all histories"
a.append("resolved")
saved[0].append("note")
assert saved == [["open", "note"], ["open"], []], "isolate repeated rows"
saved[2].append("new")
assert source == [["open", "resolved"], ["open", "resolved"], []], "preserve source"
assert archive([]) == [], "empty input"`, `def archive(rows):
    return [row.copy() for row in rows]`],
],
'slicing': [
    ['m', 'Which pair partitions a list at cut k?', ["a[:k] and a[k:]","a[:k] and a[k+1:]","a[:k+1] and a[k:]","a[k:] and a[:k-1]"], 0, 'The right clip starts exactly where the left stops.'],
    ['m', 'What does slice(7) specify?', ["A start","A stop","A stride","Seven copies"], 1, 'The one-argument form supplies only the upper bound.'],
    ['m', 'Which stored field distinguishes a[::-1] from a[:-1:-1]?', ["start","step","stop","length"], 2, 'The omitted stop stays None in the first key.'],
    ['m', 'What happens when a built-in list slice starts beyond the end with positive step?', ["IndexError","Wraparound","Last item","Empty list"], 3, 'The start clips to the length and no later slot exists.'],
    ['m', 'Which request fails for an empty list a?', ["a[0]","a[:1]","a[::-1]","a[-9:]"], 0, 'A scalar lookup requires an existing slot.'],
    ['m', 'When does a zero stride first fail in s = slice(1, 4, 0) followed by a[s] for a list?', ["During construction","During lookup","During parsing","Never"], 1, 'A slice stores zero but list normalization rejects it.'],
    ['m', 'What is the continuation condition for a normalized negative stride?', ["i >= stop","i < stop","i > stop","i != start"], 2, 'The cursor moves downward and excludes the boundary.'],
    ['m', 'How can you count selected slots without building the clip for a list of length n?', ["len(s.indices(n))","len(s)","s.stop - s.start","len(range(*s.indices(n)))"], 3, 'The range accounts for clipping, direction and stride.'],
    ['m', 'Why can rebuilding a reverse slice from indices lose frames?', ["Negative bounds get interpreted again","The tuple drops the step","range includes its stop","indices mutates the source"], 0, 'The normalized sentinel becomes an explicit relative index.'],
    ['m', 'What is shared after b = a[:] for a list of dictionaries?', ["List length field","Dictionary objects","Outer slots","List identity"], 1, 'A fresh list stores references to the same dictionaries.'],
    ['m', 'What dominates repeated a = a[1:] until empty?', ["Constant work","Logarithmic lookup","Quadratic copying","Linear total copying"], 2, 'The sizes of copied tails sum to n times n minus one divided by two.'],
    ['m', 'Which edit keeps observers attached to a refreshed list?', ["a = fresh","a = fresh.copy()","a = list(fresh)","a[:] = fresh"], 3, 'Slice assignment changes the existing object.'],
    ['m', 'How do you splice one string label into a list before i?', ["a[i:i] = [label]","a[i] = label","a[:i] = [label]","a[i:i] = list(label)"], 0, 'The empty interval inserts and the wrapper keeps the label whole.'],
    ['m', 'Which explicit step allows a replacement of different length?', ["-1","1","2","-2"], 1, 'Unit forward stride permits changing the interval size.'],
    ['m', 'Which error signals too few replacements for an extended list slice?', ["IndexError","KeyError","ValueError","StopIteration"], 2, 'The iterable is valid but its size violates the assignment rule.'],
    ['m', 'How do you discard alternate positions starting at zero for any list?', ["a[::2] = []","a = a[::2]","del a[1::2]","del a[::2]"], 3, 'Deletion removes the even positions in the original layout.'],
    ['m', 'Which hook receives obj[2:] = values?', ["__setitem__","__getitem__","__setslice__","__setattr__"], 0, 'Subscription assignment sends the key and value to the write hook.'],
    ['m', 'What key reaches a custom receiver for obj[:, 1]?', ["A single slice","A tuple","Two separate arguments","A list"], 1, 'The comma groups the slice and integer together.'],
    ['m', 'Which operation gives an independent outer list in reverse order?', ["a.reverse()","reversed(a)","a[::-1]","a[::-1] = a"], 2, 'The slice reads references into a new list while reversed returns an iterator.'],
    ['m', 'How can a wrapper support integer-like keys with __index__ and normal list slices?', ["Convert every key with int","Require type(key) is int","Turn every key into a range","Forward the key to its backing list"], 3, 'Delegation preserves the indexing protocol of the underlying list.'],
    ['o', `print("ABCDE"[-20:3])`, ["ABC","AB","ABCDE","IndexError"], 0, 'The low bound clips to zero.'],
    ['o', `print("ABCDE"[::-2])`, ["DB","ECA","ACE","EC"], 1, 'The omitted start selects E and the stride reaches A.'],
    ['o', `print(list(range(*slice(None, -1, -1).indices(3))))`, ["[2, 1, 0]","[2]","[]","[0, 1]"], 2, 'The explicit stop resolves to the starting position.'],
    ['o', `print(slice(4).start)`, ["0","4","1","None"], 3, 'The constructor leaves the start unspecified.'],
    ['o', `print(slice(-2, 99).indices(6))`, ["(4, 6, 1)","(-2, 99, None)","(4, 5, 1)","(4, 99, 1)"], 0, 'The negative start is relative and the stop clips to six.'],
    ['o', `a = [1, 2]; a[1:1] = "xy"; print(a)`, ["[1, 'xy', 2]","[1, 'x', 'y', 2]","[1, 'x', 'y']","[1, 2]"], 1, 'The iterable supplies two separate characters at the cut.'],
    ['o', `a = list("abcd"); a[::-2] = "XY"; print("".join(a))`, ["aXcY","XbYd","aYcX","YbXd"], 2, 'Positions three and one receive X and Y respectively.'],
    ['o', `a = list(range(6)); del a[4:0:-2]; print(a)`, ["[1, 3, 5]","[0, 2, 4]","[0, 1, 2, 3]","[0, 1, 3, 5]"], 3, 'Only four and two lie in the selected progression.'],
    ['o', `a = [[]]; b = a[:]; b[0].append(3); b.clear(); print(a)`, ["[[3]]","[]","[[]]","[3]"], 0, 'Clearing the copy leaves the shared inner edit visible.'],
    ['o', `a = [1, 2, 3]; a[1:] = a[:-1]; print(a)`, ["[1, 1, 1]","[1, 1, 2]","[1, 2]","[2, 3]"], 1, 'The right slice captures both original values before assignment.'],
    ['o', `a = [3, 4]; b = a; a[:] = (i*i for i in range(3)); print(b)`, ["[3, 4]","[0, 1]","[0, 1, 4]","[1, 4, 9]"], 2, 'The generator fills the same list observed by b.'],
    ['o', `class Log:
    def __getitem__(self, key):
        return key.step
print(Log()[2:5])`, ["1","2","5","None"], 3, 'The hook sees the raw step before normalization.'],
    ['t','Why can a replay starting on the last frame end immediately with stop -1?','The stop you wrote names the last frame. On a buffer of length five, Python translates that boundary to position four. Your first candidate already sits on the excluded boundary, so the replay ends immediately. Try `frames[4::-1]` instead. Leaving the stop blank gives Python a way to express a boundary before the first frame. Keep that distinction in mind as we build the index sequence.'],
    ['t','How would you prove two adjacent clips cover a recording exactly once?','A video editor can split the buffer at any valid cut `k` using `frames[:k]` and `frames[k:]`. Concatenating those clips restores the original sequence of frames. Check both endpoints by hand. At zero the left clip is empty. At the length the right clip is empty. Neither case needs a special branch, and the seam never duplicates a frame during playback.'],
    ['t','How would you reuse one selection across synchronized streams?','Two cameras record synchronized streams. You need the same alternating positions from each one, starting at position one. Bind `clip = slice(1, None, 2)` once and use `left[clip]` and `right[clip]`. Each receiver gets a single key with attributes named `start`, `stop` and `step`. You can inspect those fields before any receiver has seen the request or supplied a length. Both lists can therefore use one key.'],
    ['t','Why might a packet reader accept a truncated recording?','Clipping can hide a truncated upload. If the protocol promises exactly ten frames per packet, check the length of the extracted packet before decoding it. A successful slice only tells you that Python could evaluate the request. For a tail preview where fewer frames are welcome, `frames[-10:]` already handles a short recording because the excessively negative start clips to the beginning.'],
    ['t','How do you distinguish an empty stride from an invalid stride?','The sign also controls which requests are empty. With a positive step, `frames[4:1]` cannot reach the requested region. Python makes no attempt to infer a new direction from the order of the endpoints. A step of zero is a separate error. You can construct `slice(None, None, 0)`, but applying it to a list raises `ValueError` because the cursor would never advance.'],
    ['t','Why is the normalized tuple unsuitable for reconstructing a slice?','Rebuilding a slice from those three numbers creates a subtle bug. The effective stopping boundary becomes an explicit negative index and gets translated again. For a five-frame reverse replay, `frames[slice(*clip.indices(5))]` returns nothing. Keep the original request for indexing and the normalized triple for arithmetic. To count visits without copying any frames, evaluate `len(range(*clip.indices(len(frames))))` once the buffer length is known. This count also works on an empty list.'],
    ['t','Which changes to a sliced recording leak into the original?','Imagine each frame is a dictionary with a mutable caption. After `clip = frames[:]`, assigning a fresh dictionary to `clip[0]` leaves the source slot alone. Editing `clip[1]["caption"]` changes the dictionary visible through both lists. The slice allocated a new outer list and populated it with references to the selected objects. No dictionary received a request to copy its contents. Only the outer slots belong to the clip.'],
    ['t','How do you insert a multi-character label without splitting it?','Bring the cuts together and the same operation becomes insertion. With the original five frames, `frames[2:2] = ["X", "Y"]` puts two cards before C. The right side may be an iterable such as a generator. Assigning a string supplies its characters individually, so wrap a multi-character frame label in a one-element list when you intend to insert a single card.'],
    ['t','Why can repeated removal by index discard the wrong frames?','A recorder accidentally kept every duplicate exposure. You want to discard positions one and three from the original five frames. Calling `pop(1)` first shifts the old position three to two. A subsequent `pop(3)` discards E. With `del frames[1::2]`, Python interprets the entire selection against the starting layout, leaving A, C and E in their original relative order. No manual adjustment of later indices is needed.'],
    ['t','How would you log slice reads while retaining list behavior?','Wrap the recording in a class that logs every read. The expression `player[1::2]` calls the indexing hook with a single slice object. Inside `__getitem__(self, key)`, test `isinstance(key, slice)` when you need special logging. Forwarding `self.frames[key]` to a list handles integer keys and slices together. The receiver chooses the return type, so document whether a clip is another player or a plain list.'],
    ['c', 'Source positions', 'Return a list of indices visited by slice s on a sequence of length n in positions(n, s).', `def positions(n, s):
    return []`, `assert positions(5, slice(None, None, -2)) == [4, 2, 0], "reverse stride"
assert positions(3, slice(-9, 12)) == [0, 1, 2], "clip"
assert positions(0, slice(2)) == [], "empty"`, `def positions(n, s):
    return list(range(*s.indices(n)))`],
    ['c', 'Insert a title', 'Write title(frames, i, label) to insert one label before cut i in place using list slice bounds. Return None.', `def title(frames, i, label):
    pass`, `a = ["A", "B"]
assert title(a, -1, "Intro") is None, "return None"
assert a == ["A", "Intro", "B"], "one label"
title(a, 99, "End")
assert a[-1] == "End", "clip"`, `def title(frames, i, label):
    frames[i:i] = [label]`],
    ['c', 'Clean duplicate exposures', 'Write clean(frames) to return a new list retaining only even positions in original order. Preserve the input.', `def clean(frames):
    return frames`, `a = list("ABCDE")
assert clean(a) == list("ACE"), "keep the final even slot"
assert a == list("ABCDE"), "preserve input"
assert clean([1, 2]) == [1], "pair"
b = []
assert clean(b) == [] and clean(b) is not b, "fresh list"`, `def clean(frames):
    return frames[::2]`],
],
};
