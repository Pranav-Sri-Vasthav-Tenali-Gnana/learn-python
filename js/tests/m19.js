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
};
