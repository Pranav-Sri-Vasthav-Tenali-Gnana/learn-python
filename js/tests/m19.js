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
    ['t', 'A queue mixes tiny alerts with long transcripts. Why can CPython jump straight to the last entry?', 'A list holds a contiguous array of fixed-width references. CPython adds the length to a negative index, checks the resulting position and reads its slot directly. A megabyte of text in the first alert adds no scanning work to `queue[-1]`. Rendering the last transcript can still take time proportional to its size.'],
    ['t', 'A memory profiler shows spare space in a list. Why does writing just past the last item still fail?', 'CPython tracks the number of live elements separately from the capacity of the backing array. Index checks use the live count, so a three-item queue rejects assignment at index three even if a fourth slot is available. An append can occupy that slot and increase the count together.'],
    ['t', 'How can growing a list move its storage without breaking a reference held by another worker?', 'Both workers refer to the list object. That object owns a pointer to its current array and can replace the pointer when a resize moves the array. After one worker appends a ticket, the other sees the longer queue through its existing reference. The tickets themselves need no copying.'],
    ['t', 'Would you budget constant latency for each append in a batch importer?', 'An append with space available writes a single reference. A growth step may transfer every existing reference, so a single arrival can cost linear time. Geometric growth keeps total transfer work linear across a long build from empty. A good average for a million arrivals can hide a slow individual request.'],
    ['t', 'A priority ticket must go just behind the first two tickets. What determines the cost?', 'Insertion opens a gap by moving the suffix one slot to the right. In a queue of ten tickets, inserting at index two shifts eight references even if the array has spare room. If several urgent tickets must stay together, one slice insertion can move that suffix once for the entire batch.'],
    ['t', 'How would you keep a busy FIFO queue from slowing down as its backlog grows?', 'Removing the first list item shifts all survivors. Draining four items takes three, two, one and zero shifts, and the total grows quadratically with the backlog. A `collections.deque` supports efficient appends and removals at opposite ends, so the oldest ticket can leave without shifting the whole queue.'],
    ['t', 'Two reports hold the same queue. How would you replace all its tickets so both reports see the refresh?', 'Assign through a full slice of the shared list. For example, `queue[:] = incoming` replaces its contents and can change its length while preserving its identity. Rebinding the local name to a new list would leave the second report reading the original tickets.'],
    ['t', 'Why can yesterday’s copied queue gain a reply without gaining a ticket?', 'A shallow copy allocates new outer slots and fills them with the original references. Appending a ticket to the live queue leaves the saved length alone. Appending a reply to a shared conversation changes both reports. For lists of immutable messages, copying each conversation at closing time isolates those edits.'],
    ['t', 'An empty grid looks correct until the first write changes every row. How would you confirm the cause?', 'Sequence repetition can put the same row reference into every slot. Check `rows[0] is rows[1]` because distinct empty rows would also compare equal. With one shared row, editing its first cell affects every displayed row. A comprehension that builds a fresh row on each iteration gives the cells independent owners.'],
    ['t', 'Can a deep copy turn a shared conversation into two independent conversations within the copy?', 'For ordinary lists, `copy.deepcopy` remembers which objects it has copied. If two ticket entries refer to one conversation, both copied entries refer to one new conversation. A reply in the copy stays out of the original but appears twice within the copy. Construct separate histories if each ticket needs its own edits.'],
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
    ['t', 'How would you split a recording into two clips without duplicating the boundary frame?', 'Use the same cut for the first clip’s exclusive stop and the second clip’s inclusive start. With five frames and a cut at two, `frames[:2]` takes the first two and `frames[2:]` takes the remaining three. The same rule works at either end, where one clip is empty.'],
    ['t', 'Why can spelling out minus one as a reverse stop make a full replay empty?', 'An omitted stop on a negative stride means a boundary before the first frame. An explicit `-1` names the last frame after normalization. In `frames[:-1:-1]`, the default start is already at that excluded stop, so the first frame of the proposed replay fails the continuation test.'],
    ['t', 'An upload must contain ten frames. Can you rely on taking a ten-frame slice to detect truncation?', 'A forward list slice clips bounds to the available positions. Asking for the first ten frames of a seven-frame upload returns seven without raising an exception. Validate the resulting length before decoding. A direct read of frame index nine would instead raise `IndexError` on that upload.'],
    ['t', 'How would you count the frames in a strided preview without allocating the preview?', 'Normalize the requested slice against the recording length and pass the resulting start, stop and step to `range`. Then `len(range(*clip.indices(n)))` counts the selected positions. For a six-frame recording, starting at index one and taking every second frame selects indices one, three and five without copying those frames.'],
    ['t', 'A replay cache stores normalized slice bounds. What can go wrong when it recreates the request?', 'Normalized bounds are ready for iteration. Sending them through slicing again can reinterpret a negative boundary as a relative index. For a full reverse of five frames, the normalized stop is minus one. A new slice with that explicit stop excludes the starting frame. Cache the original slice for later indexing.'],
    ['t', 'When should a zero stride fail in a wrapper that delegates to a list?', 'A slice object can carry a zero step because constructing the request does not traverse anything. The underlying list raises `ValueError` when it applies the slice. A logging wrapper can therefore record a request such as `slice(2, 8, 0)` before delegation fails because the cursor could never advance.'],
    ['t', 'How can an editor insert a single multi-character label into a shared timeline?', 'Assign a one-element iterable to a zero-width slice. The operation `frames[i:i] = ["OUT"]` opens a gap at the cut and inserts one label while keeping existing references to the timeline valid. Supplying the bare string would insert its three characters as separate entries.'],
    ['t', 'Why can a contiguous replacement shrink a clip while a replacement of alternating frames fails?', 'A unit-step slice identifies a single interval, so the list can move the suffix to fit a different number of replacements. An extended slice names individual destinations. On five frames, `frames[::2]` selects three positions and needs three replacements. Supplying two raises `ValueError` before those positions are updated.'],
    ['t', 'What is the safest way to remove every other frame when the original positions matter?', 'Deleting an extended slice selects positions against the original layout. For example, `del frames[1::2]` removes the second and fourth frames from a five-frame clip. Two ascending calls to `pop` would shift later indices after the first removal and could delete the wrong frame.'],
    ['t', 'How would you design a recording wrapper that supports ordinary indices, slices and a channel selector?', 'The read hook `__getitem__` receives one key. A simple slice arrives as a slice object, while `recording[2:8, 1]` supplies a tuple containing a slice and a channel number. Handle that pair explicitly and delegate ordinary keys to the frame list. Slice writes need a separate `__setitem__` implementation.'],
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
'tuples-namedtuples': [
  ['m','What makes a singleton tuple in a return statement?',['Parentheses','Spaces','Trailing comma','Brackets'],2,'A comma packs a single expression into a tuple even when you omit parentheses. A sensor API returning one field can preserve its record shape with this small detail.'],
  ['m','Which operation preserves the tuple while changing a nested list?',['Append to the field','Rebind a slot','Delete a slot','Sort the tuple'],0,'A tuple fixes the sequence of references stored in its slots. Each referenced object retains its own methods and its own rules for mutation.'],
  ['m','Which type receives surplus fields in starred unpacking?',['tuple','iterator','set','list'],3,'A starred target collects remaining values into a new list after satisfying the required positions. The outer record may be any iterable that supplies enough elements.'],
  ['m','What determines order when two tuples have different first fields?',['Total sum','First unequal pair','Last pair','Length alone'],1,'Tuple ordering compares corresponding fields from left to right until a difference settles the result. Later fields may even contain values that cannot be ordered against one another.'],
  ['m','What must hold for a tuple to serve as a dictionary key?',['All fields numeric','All fields hashable','Fields unique','At least one field'],1,'Hashing a tuple requires a hash from each of its elements. Putting a list inside an immutable container leaves that list unhashable and prevents the composite key from working.'],
  ['m','What does collections.namedtuple return?',['A dictionary','A mutable instance','A decorator','A tuple subclass'],3,'The namedtuple factory constructs a class whose field descriptors read fixed positions. Naming the positions lets a caller read a measurement without remembering its column number.'],
  ['m','What does typing.NamedTuple add to a record declaration?',['Field annotations','Runtime coercion','Mutable slots','Automatic validation'],0,'NamedTuple class syntax lets type checkers associate a type with each field. At runtime construction still accepts values without enforcing those annotations, so validate external data before packing it.'],
  ['m','How does a named tuple compare with a plain tuple of matching values?',['Always unequal','By field names','Equal by position','By class name'],2,'Named tuples inherit structural sequence equality from tuple. Records representing different units can compare equal when the values line up, which matters when deduplicating readings or caching derived values.'],
  ['m','How can a named tuple produce a revised record by field name?',['_asdict','_fields','append','_replace'],3,'The generated method _replace constructs another record with specified fields changed and reuses untouched references. An audit log that needs independent sample lists must copy those lists explicitly before storing a revised record.'],
  ['m','Where are positional defaults applied by namedtuple?',['Leftmost fields','Every field','Rightmost fields','Only numeric fields'],2,'The defaults argument supplies values to trailing fields in declaration order. This lets old construction calls omit a newly added final field, although code unpacking a fixed number of positions can still break after the schema change.'],
  ['m','Which method returns a dictionary keyed by field name?',['_make','_asdict','_replace','index'],1,'Use _asdict when an exporter needs column labels alongside the values. The resulting dictionary owns its own entries, but a mutable object stored in a field is still shared with the source record after conversion.'],
  ['m','Which standard choice gives generated equality restricted to identical classes?',['dataclass with eq=True','namedtuple','Plain tuple','NamedTuple'],0,'A dataclass with generated equality checks the concrete class before comparing fields. Choose it when a record represents a domain entity with methods and validation and clients should depend on attribute names instead of positional unpacking.'],
  ['m','How do you spell an empty tuple literal?',['()','[]','{}','(None,)'],0,'The empty form is a special case because there is no expression for a comma to follow.'],
  ['m','What can happen after a tuple field holding a list receives += [1]?',['Automatic rollback','List changes before TypeError','New tuple binding','List becomes tuple'],1,'In-place addition can mutate the list before the attempted write back to the fixed slot fails.'],
  ['m','What happens when unpacking two values into three required names?',['None padding','IndexError','ValueError','Last value repeated'],2,'Without a starred target the number of supplied values must match the number of destination names exactly.'],
  ['m','When one tuple is a proper prefix of another, which sorts first?',['Longer tuple','They tie','Order undefined','Shorter tuple'],3,'When every shared position compares equal, the shorter sequence precedes its extension in ascending order.'],
  ['m','Which built-in can replace a list of unordered unique tags inside a key?',['set','dict','frozenset','bytearray'],2,'A frozenset captures membership without order and supports hashing when its members are hashable.'],
  ['m','Where can you inspect the names on a generated named tuple class?',['__slots__ values','keys()','__names__','_fields'],3,'The class exposes a tuple of column names in positional order for introspection and export.'],
  ['m','How do you construct a named tuple class R from iterable row by method?',['R._fields(row)','R._make(row)','R._replace(row)','R._asdict(row)'],1,'The generated factory consumes the iterable and checks its length against the declared field count.'],
  ['m','Which change breaks two-target unpacking even with constructor defaults?',['Adding a third field','Renaming the type','Adding a method','Changing the docstring'],0,'Positional clients depend on record length as well as order, making field additions a compatibility concern.'],
  ['o', `print(type(("west")).__name__)`, ['tuple','list','str','bytes'], 2, 'The inner parentheses only group the label. Adding a comma after the label changes the type and lets a consumer unpack a single field without iterating through the letters.'],
  ['o', `r = ("A", [])
r[1].append(7)
print(r[1])`, ['[7]','[]','None','7'], 0, 'The lookup returns a list and append operates directly on it. No assignment targets the tuple, so another reader of that field immediately sees the new sample.'],
  ['o', `name, *mid, end = ("A", 4, 5, 6)
print(mid)`, ['(4, 5)','[4, 5, 6]','[5]','[4, 5]'], 3, 'The last target reserves the six and the first consumes the label. A two-field input would leave an empty list for the middle target while still satisfying both endpoints.'],
  ['o', `print((1, None) < (2, "x"))`, ['False','True','None','TypeError'], 1, 'The integer comparison settles the outcome before Python tries to order unrelated types. Change both leading keys to one and the attempted comparison of the payloads raises TypeError.'],
  ['o', `d = {("west", (1, 2)): 3}
print(d["west", (1, 2)])`, ['(1, 2)','3','west','KeyError'], 1, 'The comma in the subscription builds a composite key. Its string and nested integer tuple both support hashing, and a newly constructed equal key retrieves the same value.'],
  ['o', `from collections import namedtuple
R = namedtuple("R", "site count")
r = R("A", 9)
print(r.count == r[1])`, ['False','9','AttributeError','True'], 3, 'The field called count shadows the inherited method on this class. Reading it and reading slot one retrieve the same number, so choose field names carefully when clients expect sequence methods.'],
  ['o', `from typing import NamedTuple
class R(NamedTuple):
    n: int
print(type(R("3").n).__name__)`, ['str','int','float','TypeError'], 0, 'The constructor stores the string exactly as supplied. A static checker can flag this call even though executing it succeeds, and arithmetic later may fail far from the input boundary.'],
  ['o', `from collections import namedtuple
C = namedtuple("C", "degrees")
F = namedtuple("F", "degrees")
print(len({C(1), F(1)}))`, ['2','0','1','TypeError'], 2, 'Both records have the same tuple hash and equal fields. The set keeps one entry even though the units describe different temperatures, so include a unit tag or choose distinct dataclasses.'],
  ['o', `from collections import namedtuple
R = namedtuple("R", "x y")
a = R(1, [])
b = a._replace(x=2)
print(a.x, b.y is a.y)`, ['2 True','1 False','2 False','1 True'], 3, 'The first field of the original still holds one. The unchanged second field points at the very same list, so editing its contents through either name affects both readings.'],
  ['o', `from collections import namedtuple
R = namedtuple("R", "a b c", defaults=(8, 9))
print(tuple(R(1, 2)))`, ['(1, 8, 9)','(1, 2, 8)','(1, 2, 9)','(8, 9, 1)'], 2, 'The explicit second argument overrides the first default. Only the last position remains unfilled and takes nine. Calling the same constructor with one argument would use both defaults.'],
  ['o', `from collections import namedtuple
R = namedtuple("R", "z a")
print(list(R(2, 1)._asdict()))`, ['[2, 1]','[\'z\', \'a\']','[\'a\', \'z\']','[1, 2]'], 1, 'Iterating the exported dictionary yields field names in declaration order. The mapping can therefore supply a header row without sorting columns or inspecting the runtime types of their values.'],
  ['o', `from dataclasses import dataclass
@dataclass(frozen=True)
class R:
    n: int
print(R(3) == (3,))`, ['False','True','3','TypeError'], 0, 'The generated comparison declines an unrelated type and tuple equality also finds no match. Freezing controls assignment to fields independently of equality and cannot freeze a list stored inside the record.'],
    ['t', 'A route with one stop passes a tuple type check but yields two floats. How would you diagnose it?', 'The coordinate pair is itself a tuple. Parentheses around that pair leave it unchanged, so a loop visits latitude and longitude separately. A trailing comma in `(depot,)` packs the pair into an outer tuple. Test the route length and the shape of its first item to catch the missing layer.'],
    ['t', 'Why can a fixed coordinate pair use less container storage than a two-element list in CPython?', 'A tuple stores its fixed row of references inside the tuple allocation. A list has a separate reference array and tracks capacity for growth. Both containers can point to the same two float objects. Any storage saving on a depot pair concerns the container, and the precise layout depends on the interpreter.'],
    ['t', 'A driver signed for one parcel. How can a tuple saved at signing time later show two?', 'Tuple positions keep their references, but a list in one position can still grow. If the scanner appends a second number to that list, an invoice reading the same list sees both. Capture `tuple(parcels)` at signing time to preserve the sequence of integer parcel numbers.'],
    ['t', 'Would you retry a failed augmented assignment to a parcel list held in a tuple?', 'A list handles in-place addition by extending itself and returning itself. Python then tries to store the result in the tuple slot and raises `TypeError`. Retrying can add the same parcel twice. If the intended action is to extend the existing list, call its `extend` method directly and avoid the store.'],
    ['t', 'What would you put in a cache key for a route with ordered stops and unordered handling tags?', 'Hashing a composite tuple requires each component to be hashable. Use a tuple of coordinate pairs for the route and a frozen set of strings for the tags. Reversing two stops should produce a different key, while listing “cold” before “fragile” should retrieve the same entry as the opposite tag order.'],
    ['t', 'How would you unpack a route with an arbitrary number of stops between two required endpoints?', 'The assignment `start, *via, end = route` reserves one value at each end and collects the rest into a new list. A direct trip produces an empty list of intermediate stops. A route with only one stop raises `ValueError` because the two required targets still need separate values.'],
    ['t', 'Why might sorting raw delivery rows hide an invalid duration until a second order arrives at the same address?', 'Tuple ordering compares corresponding values from the left until a difference decides the result. Different coordinates may settle the order before Python reaches a duration. With identical preceding fields, comparing a missing duration of `None` against an integer can raise `TypeError`. Validate durations before sorting by that field.'],
    ['t', 'Would you trust an annotated named tuple to validate records from a courier?', 'Named tuple annotations describe fields to static tools. Construction stores the supplied objects without parsing them. A partner can supply `"12"` for an integer duration and leave a string in the record. Convert and validate the duration at the input boundary before the scheduler tries to add minutes.'],
    ['t', 'How could adding a field with a default break existing clients of a named tuple?', 'A trailing default allows older constructor calls to omit the new argument. Every resulting instance still exposes the additional position during iteration. A driver unpacking latitude and longitude receives three values after a parcel count is added. A method returning a coordinate pair gives that client a stable interface.'],
    ['t', 'A pickup and a delivery at the same address collapse into one set member. How would you preserve both?', 'Named tuples inherit positional equality and hashing. Distinct record classes can therefore match when every value agrees. A pickup and a delivery with the same coordinates and time can collapse together. Distinct frozen dataclasses with hashable fields provide generated equality that requires the same concrete class.'],
  ['c', 'Pack label', 'Implement `pack(label)`. Return a one-field tuple containing label.', `def pack(label):
    pass`, `assert pack("ab") == ("ab",), "case 1"
assert pack(None) == (None,), "case 2"`, `def pack(label):
    return (label,)`],
  ['c', 'Immutable samples', 'Implement `freeze(name, samples)`. Return a pair containing name and a tuple of the supplied samples in order.', `def freeze(name, samples):
    pass`, `assert freeze("A", [2, 2]) == ("A", (2, 2)), "case 1"
assert freeze("", iter([])) == ("", ()), "case 2"`, `def freeze(name, samples):
    return name, tuple(samples)`],
  ['c', 'Coordinate record', 'Implement `point(x, y)`. Return a named tuple instance with fields x and y in that order.', `def point(x, y):
    pass`, `assert point(2, 3) == (2, 3), "case 1"
assert point(4, 8).x == 4 and point(4, 8).y == 8, "case 2"`, `def point(x, y):
    from collections import namedtuple
    Point = namedtuple("Point", "x y")
    return Point(x, y)`],
],
'dict-internals': [
  ['m','What gives a CPython dictionary its initial lookup position?',['Insertion time','Value size','Key hash','Alphabetical rank'],2,'CPython uses low bits of a hash to choose a starting slot in a power-of-two index table. The slot leads to an entry or signals that the search must continue or stop.'],
  ['m','What does an occupied index in a combined compact table identify?',['An entry position','A linked list','A sorted rank','An object size'],0,'CPython separates sparse lookup indices from a denser sequence of entries. The indices can use narrow integers in small dictionaries, saving space compared with reserving full records at every possible position.'],
  ['m','Which rule must equal hashable keys satisfy?',['Same type','Same identity','Same spelling','Same hash'],3,'Equality and hashing work together to identify a mapping entry. Equal objects must return equal hashes so that a search following the hash can find a previously inserted equivalent key.'],
  ['m','What happens when unequal keys have identical hashes?',['Overwrite first','Probe other slots','Reject second','Sort the keys'],1,'CPython uses open addressing. A mismatch at an occupied slot sends the search to another candidate within the same table, using additional hash bits to influence the probe sequence.'],
  ['m','Why can a deleted slot need a dummy marker?',['Keep old values','Keep probes going','Preserve sorted order','Prevent growth'],1,'An unused slot can end a failed search. A deleted slot along the same path may precede another live entry, so treating it as never occupied could incorrectly report a miss.'],
  ['m','What triggers a rebuild during ordinary growth?',['Every read','Every overwrite','First collision','Usable capacity exhausted'],3,'The table needs free space to keep probes short and make misses terminate. CPython can rebuild indices into a larger table during insertion while retaining the logical order of surviving entries.'],
  ['m','Which operation moves an existing key to the end in plain dict?',['Delete then insert','Overwrite','Read','Call get'],0,'Python guarantees insertion order for dictionaries from version 3.7. Updating an existing key leaves its original place intact, while deletion discards that place and subsequent insertion establishes a new one.'],
  ['m','What is the usual lookup cost with inexpensive well-distributed keys?',['Guaranteed O(1)','Always O(n)','Expected O(1)','Always O(log n)'],2,'Expected lookup cost stays roughly constant when the table is sparse and hashes distribute keys well. A long collision chain or expensive custom equality can dominate the cost of a search.'],
  ['m','Which fields must remain stable while a value-based key is stored?',['Every dictionary value','Insertion counter','Class documentation','Hash and equality inputs'],3,'Changing a field used by a custom hash can send future searches along a different path. Prefer an immutable identifier such as a tuple of stable coordinates and keep mutable descriptive information in the value associated with it.'],
  ['m','What can compatible CPython instance dictionaries share?',['All values','Instance identity','Attribute key layout','Mutation history'],2,'CPython can use a split layout for instance attributes. Objects of one class often have the same attribute names, so the implementation can share key metadata while keeping separate arrays of values for individual instances. The precise layout remains implementation dependent.'],
  ['m','Which property does equality between ordinary dictionaries ignore?',['Keys','Insertion order','Values','Number of pairs'],1,'Ordinary dictionary equality compares associations regardless of traversal order. An exporter that promises a particular column sequence should check the ordered keys separately, since a mapping equality test alone can pass while the displayed column order changes.'],
  ['m','Which entry does popitem remove from a nonempty ordinary dictionary?',['Last inserted surviving key','Most recently read key','Smallest key','Random key'],0,'Dictionary popitem removes and returns a key-value pair in last-in first-out order on Python 3.7 and later. Updating an earlier association leaves its position intact, so the most recent assignment need not identify the entry removed next.'],
  ['m','Which quantity must be hashable in a dict pair?',['Key only','Value only','Both','Neither'],0,'Values can include lists because the search uses the key and retrieves the associated value after finding the entry.'],
  ['m','Which layout property is CPython-specific?',['Key uniqueness','Width of index entries','Insertion order in 3.8','KeyError on missing subscription'],1,'Other implementations may represent the same observable mapping behavior with different internal storage choices.'],
  ['m','What is the converse of the equal-hash rule worth remembering?',['Equal hashes imply identity','Equality is optional','Equal hashes can hide unequal keys','Hashes are unique'],2,'Hash values occupy a bounded space and different objects may collide, so comparison still matters after hashing.'],
  ['m','What distinguishes open addressing from chaining?',['Separate linked buckets','Sorted search tree','Linear scan of values','Probes inside table'],3,'Each candidate is another index in the same structure, avoiding the need for a linked bucket per position.'],
  ['m','Which slot conclusively ends an unsuccessful probe?',['Dummy','Unequal occupied','Never used','Equal hash alone'],2,'A never-used position rules out any insertion farther along that search path without an intervening rebuild.'],
  ['m','Why describe insertion as amortized?',['Every insert sorts','Reads shrink tables','Keys are copied deeply','Occasional rebuilds cost more'],3,'Redistributing live entries costs time on growth, but many inexpensive insertions can occur between successive expansions.'],
  ['m','What order does reversed(d) expose from Python 3.8?',['Descending key order','Reverse insertion order','Reverse hash order','Last access order'],1,'Reverse iteration visits the same live keys starting at the newest surviving insertion without sorting them.'],
  ['m','What can dominate lookup with user-defined keys?',['Cost of __eq__','Length of value list','Dictionary spelling','Keyword order'],0,'A comparison method can traverse a whole object graph even when the dictionary probes only a single candidate.'],
  ['o', `d = {8: "x", 0: "y"}
print(d[8])`, ['y','8','x','KeyError'], 2, 'Even if both small integers start at the same slot in an eight-slot table, the dictionary distinguishes their keys and retrieves the value attached to eight.'],
  ['o', `d = {9: "x", 1: "y"}
print(list(d))`, ['[9, 1]','[1, 9]','[\'x\', \'y\']','[0, 1]'], 0, 'Walking the entries visits nine before one because nine was inserted first. Observing this order tells you nothing about which physical lookup slot either integer occupies.'],
  ['o', `d = {1: "one", True: "yes", 1.0: "float"}
print(len(d), d[1])`, ['3 one','2 yes','1 one','1 float'], 3, 'All three numeric representations compare equal and share a hash. Each later assignment replaces the earlier value, leaving a single entry with the final string as its payload.'],
  ['o', `class K:
    def __hash__(self): return 5
a, b = K(), K()
d = {a: 1, b: 2}
print(len(d), d[b])`, ['1 2','2 2','2 1','1 1'], 1, 'The default identity comparison distinguishes these instances despite their constant hash. A lookup for the second object can pass the first candidate and still find its own entry.'],
  ['o', `d = {0: "a", 8: "b"}
del d[0]
print(d[8])`, ['a','b','None','KeyError'], 1, 'Deleting zero leaves eight accessible even when both keys began their search at the same index. A later rebuild can eliminate obsolete markers while preserving the live entries.'],
  ['o', `d = {i: -i for i in range(200)}
print(next(iter(d)), d[199])`, ['199 0','0 199','1 -199','0 -199'], 3, 'Growing through many insertions preserves the first inserted key and the association at the far end. This example tests observable behavior without relying on a particular allocation threshold.'],
  ['o', `d = dict(a=1,b=2)
d["a"] = 7
print("".join(d))`, ['ab','ba','aab','7b'], 0, 'The value changes at the original position. A cache that intends to record recent access must explicitly move the key because neither reading nor overwriting it changes its rank.'],
  ['o', `class K:
    def __hash__(self): return 1
d = {K(): i for i in range(5)}
print(K() in d)`, ['True','5','False','1'], 2, 'The fresh instance has the same hash as every stored key and matches none by identity. A miss can therefore require checking many candidates before finding an unused slot.'],
  ['o', `p = [2, 4]
d = {tuple(p): "A"}
p[0] = 3
print(d.get(tuple(p), "miss"))`, ['A','None','KeyError','miss'], 3, 'The saved coordinate tuple still contains two and four. The edited list now produces a distinct key, so looking up its current coordinates cannot retrieve the old association.'],
  ['o', `class Row: pass
a,b = Row(),Row()
a.x,b.x = 1,2
print(a.x,b.x)`, ['2 2','1 1','1 2','2 1'], 2, 'Both attribute lookups use the same spelling. The observed values remain independent regardless of whether the interpreter optimizes their storage, so this test checks semantics without claiming it proves sharing.'],
  ['o', `a,b = dict(x=1,y=2),dict(y=2,x=1)
print(a==b, list(a)==list(b))`, ['True True','True False','False False','False True'], 1, 'The two mappings contain identical associations. Converting to lists exposes the distinct encounter sequences, which list equality compares position by position beginning with the first pair of different keys.'],
  ['o', `d = dict(a=1,b=2)
d["a"] = 3
print(d.popitem())`, ['(\'b\', 2)','(\'a\', 3)','b','2'], 0, 'The last new key was b. The later assignment to a only replaces its stored value, leaving b at the end and a as the sole remaining key after the call.'],
    ['t', 'Why would CPython keep a sparse index beside a denser array of dictionary entries?', 'Lookup needs room to probe while iteration benefits from closely packed entries. A small index can use narrow integers to locate full entries and cheap markers for empty slots. In a ticket dictionary an index containing 1 can point to the second inserted ticket, even when its number is 18.'],
    ['t', 'How can two small ticket numbers start in the same slot despite having different hashes?', 'CPython masks the hash to fit a power-of-two table. With eight positions only the low three bits select the first slot. Tickets 10 and 18 both start at 2. With sixteen slots the extra bit separates them, so the first position depends on capacity as well as the hash.'],
    ['t', 'What prevents a collision from returning another customer’s ticket?', 'An occupied slot identifies a candidate. CPython can recognize the identical object directly. For distinct keys a matching hash permits an equality check, and a failed comparison sends the search onward. Two unequal ticket wrappers returning the same hash can therefore store independent histories.'],
    ['t', 'Why would importing a Boolean identifier overwrite a ticket stored under an integer?', 'Python’s numeric equality makes `True` equal to `1`, and equal hashable values must have equal hashes. The dictionary treats those identifiers as one key. A Boolean status accidentally used as an identifier can replace ticket 1’s history. Validate the identifier type before inserting it.'],
    ['t', 'A ticket appears during iteration but lookup with the very same object fails. What would you inspect?', 'Inspect the fields used by the key’s hash and equality methods. Changing a ticket number from 10 to 11 can start a new search at an empty slot even while the old entry is still present. Store the stable number as the key and keep editable details in its associated value.'],
    ['t', 'Why can deleting one key affect the search path for a different key?', 'A later insertion may have probed past an occupied position. In a combined CPython dictionary, clearing that position to unused would let a miss terminate too early. A dummy marker preserves the path, so after closing ticket 10 a lookup for ticket 18 can still reach its later slot.'],
    ['t', 'An importer occasionally stalls on an insertion even with good integer keys. What might explain the spike?', 'When usable entry space runs out, CPython may rebuild the index under a larger mask. Placing the live entries again costs work proportional to their number under ordinary hashing. Geometric growth spreads the cost across many arrivals, but the particular ticket that triggers a rebuild can take much longer.'],
    ['t', 'How would you test a ticket queue where reassigning an agent must preserve arrival order?', 'Ordinary dictionary equality checks key-value associations independently of order. Verify the sequence of keys as well as the updated owner. Replacing the owner for the oldest ticket preserves its place, but popping and reinserting the ticket moves it behind later arrivals even if the final values match.'],
    ['t', 'How can many instances share dictionary storage without sharing their owners?', 'CPython can share the attribute key layout of compatible instances and keep separate value storage for each one. If the shared layout assigns a position to `owner`, two tickets can store different agents there. Their independent assignments are guaranteed even when a different implementation uses another layout.'],
    ['t', 'What assumptions do you need before estimating a ticket lookup as constant time?', 'The estimate assumes cheap hashing and comparisons with a distribution that usually keeps probe sequences short. A missing key whose hash matches every stored ticket can require linear work. If equality compares the full conversation, even a single candidate can cost more than the table search.'],
  ['c', 'First seen', 'Implement `unique(xs)`. Return distinct hashable values in first encounter order as a list.', `def unique(xs):
    pass`, `assert unique([3,1,3]) == [3,1], "case 1"
assert unique([]) == [], "case 2"`, `def unique(xs):
    return list(dict.fromkeys(xs))`],
  ['c', 'Refresh', 'Implement `touch(d, key)`. Move an existing key to the end in place and return the dictionary.', `def touch(d, key):
    pass`, `assert list(touch(dict(a=1,b=2),"a")) == ["b","a"], "case 1"
assert touch({"a":3},"a") == {"a":3}, "case 2"`, `def touch(d, key):
    d[key] = d.pop(key)
    return d`],
  ['c', 'Position map', 'Implement `positions(xs)`. Map each hashable item to its last zero-based position.', `def positions(xs):
    pass`, `assert positions("aba") == {"a":2,"b":1}, "case 1"
assert positions([]) == {}, "case 2"`, `def positions(xs):
    return {x:i for i,x in enumerate(xs)}`],
],
'dict-techniques': [
  ['m','What does get do on a missing key with a supplied fallback?',['Inserts fallback','Raises KeyError','Returns fallback','Calls fallback'],2,'get returns the associated value when present and otherwise returns the supplied default. Reading an optional configuration field this way leaves the mapping untouched, even when the default is mutable.'],
  ['m','How do you distinguish a stored None from absence with one get?',['Unique sentinel','Use truthiness','Default None','Convert to bool'],0,'A private sentinel gives absence a distinct identity. Test the result with is so that a valid zero, empty collection or explicit None can pass through without triggering the missing-value branch.'],
  ['m','When does setdefault evaluate its default expression?',['Only on a miss','After insertion','At iteration','Before the call'],3,'Python evaluates method arguments before entering the method. Constructing an expensive default inside setdefault therefore incurs its cost on every call, even when an established group already contains a value.'],
  ['m','What does setdefault return after inserting a new list?',['A copy','The stored list','None','The key'],1,'An absent key causes setdefault to insert its second argument and return that same object. Appending to the returned list updates the bucket held by the mapping, making a small grouping loop concise.'],
  ['m','What does dict.fromkeys(keys, []) share?',['One list per key','One list per call','Only key references','No values'],1,'fromkeys accepts a single precomputed value and associates it with every key. That shortcut works for immutable defaults, but a list shared across categories allows one category to collect another category’s records.'],
  ['m','Which operation invokes defaultdict’s factory on a missing key?',['get','Membership','Iteration','Subscription'],3,'A defaultdict stores a callable that supplies a new value on a missing subscription. Python calls the factory without arguments, inserts its result under the missing key and returns that result to the caller.'],
  ['m','What does a saved keys view show after insertion?',['Current keys','Original keys','Only additions','Only removals'],0,'A keys view stays connected to its source mapping. Keeping the view around is inexpensive and useful for live displays, while a materialized list captures the key sequence at a specific instant.'],
  ['m','What does a.keys() & b.keys() produce?',['List of values','Live merged view','Set of common keys','Mapping of pairs'],2,'Key views support set operations because dictionary keys are unique and hashable. Intersecting two schemas yields a separate set, which is useful for validation but loses the traversal order of the source mappings.'],
  ['m','Which view can compare complete associations as a set with hashable values?',['values()','iter(d)','reversed(d)','items()'],3,'An items view exposes each association as a pair. With hashable values you can use set algebra to compare entire records, catching changed values even when the two mappings agree on every field name.'],
  ['m','Which value wins a conflict in a plain dictionary union?',['Left operand','Larger value','Right operand','First nonempty value'],2,'The union operator creates a new dictionary from two ordinary dictionaries and applies the right operand last. Existing keys retain their original positions while previously unseen keys join at the end in right-hand order.'],
  ['m','Which operation updates existing aliases during a merge?',['New union','In-place union','d.copy()','Dictionary display'],1,'In-place union on a dictionary mutates the original mapping. Like update it accepts an iterable of pairs as well as a mapping, which allows a stream of configuration overrides to be applied without a temporary dictionary.'],
  ['m','What happens to a nested dictionary on a conflicting union key?',['Whole value replaced','Recursive merge','Values added','Exception'],0,'A standard dictionary merge operates at one level. When a replacement supplies a new dictionary under an existing section name, all the omitted fields from the older section disappear from the resulting section unless you merge those sections separately.'],
  ['m','What does get return by default on a miss?',['None','False','Zero','KeyError'],0,'Omitting the fallback gives None, which is ambiguous if the application also stores None as a legitimate value.'],
  ['m','Why can get(k) or default corrupt a valid setting?',['Keys are removed','Falsy values trigger fallback','Values become strings','get always inserts'],1,'A legitimate timeout of zero fails the truth test and may accidentally be replaced by the fallback.'],
  ['m','How do you defer expensive creation on a hit?',['Pass build() to get','Pass build() to setdefault','Branch on membership','Build before lookup'],2,'An explicit branch lets the program call a costly constructor only when it has established that the key is absent.'],
  ['m','Which spelling groups values in encounter order within a bucket?',['d.get(k, []).append(v) on empty d','d[k] = [v] each time','d.setdefault(k, v) alone','d.setdefault(k, []).append(v)'],3,'Appending to an established list retains older records in arrival order instead of replacing the whole group.'],
  ['m','Which expression gives distinct empty lists per key?',['dict.fromkeys(keys, [])','dict.fromkeys(keys)','{k: [] for k in keys}','dict.fromkeys(keys, list)'],2,'A comprehension evaluates the list literal inside the loop, allocating independent mutable storage for each key.'],
  ['m','Which argument correctly configures a fresh list factory?',['list()','[]','None','list'],3,'Pass the callable itself so the mapping can invoke it separately each time a missing subscription needs a bucket.'],
  ['m','What is a safe traversal when deleting selected keys?',['Iterate d directly','Iterate list(d)','Iterate d.keys() directly','Iterate d.items() directly'],1,'Changing dictionary size during live traversal can raise RuntimeError, while a snapshot provides a separate sequence to traverse.'],
  ['m','How do you retain left-hand order when selecting shared keys?',['Filter left keys by membership in right','Sort the intersection','Iterate the resulting set','Take symmetric difference'],0,'A comprehension walking the left mapping visits its keys in insertion order while membership in the right filters them.'],
  ['o', `d = {}
print(d.get("port", 80), len(d))`, ['80 1','None 0','80 0','KeyError'], 2, 'The fallback travels directly to the caller. A later subscription would still raise because returning a value for a missing field creates no association in the original dictionary.'],
  ['o', `s = object()
d = {"x": None}
print(d.get("x", s) is s, d.get("y", s) is s)`, ['False True','True True','False False','True False'], 0, 'The existing key returns its stored None. Only the absent key returns the exact sentinel instance supplied to get, so the two identity tests take different branches.'],
  ['o', `d = {"x": 7}
log = []
print(d.setdefault("x", log.append(1)), log)`, ['7 []','None [1]','1 []','7 [1]'], 3, 'The append runs before the dictionary checks x. Its return value would be None on a miss, but the existing seven wins and the log still records the call.'],
  ['o', `d = {}
a = d.setdefault("x", [])
a.append(3)
print(a is d["x"], d["x"])`, ['False [3]','True [3]','True []','False []'], 1, 'The local variable and the dictionary value both point to a single list. Mutating that list requires no second assignment, and looking it up again exposes the appended item.'],
  ['o', `d = dict.fromkeys("ab", [])
d["a"].append(4)
print(d["b"])`, ['[]','[4]','None','KeyError'], 1, 'The two values are references to one bucket. Appending through a changes what a reader sees through b, even though no assignment ever targeted the second key.'],
  ['o', `from collections import defaultdict
d = defaultdict(list)
print(d.get("a"), len(d), d["b"], len(d))`, ['[] 1 [] 2','None 0 [] 0','None 1 [] 2','None 0 [] 1'], 3, 'Arguments to print are evaluated left to right. The first lookup leaves the mapping empty, while the later subscription creates exactly one bucket for the second label.'],
  ['o', `d = {"a": 1}
v = d.keys()
snapshot = list(v)
d["b"] = 2
print(len(v), len(snapshot))`, ['2 1','1 1','2 2','1 2'], 0, 'The saved view consults the current dictionary when asked for its length. The list has its own slots and no link that would insert the new key automatically.'],
  ['o', `a,b = dict(z=1,a=2),dict(a=9,b=0)
print(sorted(a.keys() & b.keys()))`, ['[\'a\', \'b\', \'z\']','[2]','[\'a\']','[]'], 2, 'The shared field name survives even though the two values disagree. Sorting converts the resulting set to a predictable list and makes the display stable across runs.'],
  ['o', `a,b = dict(x=1,y=2),dict(x=1,y=7)
print(sorted(a.items() - b.items()))`, ['[(\'y\', 7)]','[\'y\']','[]','[(\'y\', 2)]'], 3, 'The identical pair for x cancels. The old y pair remains because the right dictionary contains a different value, and subtraction only reports pairs originating on the left.'],
  ['o', `a = dict(x=1,y=2)
b = a | dict(x=9,z=0)
print(a["x"], b["x"], "".join(b))`, ['9 9 xyz','1 1 xyz','1 9 xyz','1 9 yxz'], 2, 'The source retains its original value because union builds another outer mapping. Replacing x in the result leaves it first, and the new z extends the sequence after y.'],
  ['o', `d = {"a": 1}
alias = d
d |= [("b", 2)]
print(alias is d, alias["b"])`, ['False 2','True 2','False 1','KeyError'], 1, 'Both names still refer to the original dictionary. The iterable supplies one new pair, so a lookup through the earlier alias succeeds immediately after the in-place operation.'],
  ['o', `a = {"db": dict(host="h",port=1)}
b = a | {"db": dict(port=2)}
print("host" in b["db"], a["db"]["port"])`, ['False 1','True 1','False 2','True 2'], 0, 'The new db section has only a port. The original section still contains both fields, illustrating why a partial configuration patch needs an explicit policy for each nested mapping.'],
    ['t', 'When should the order printer fail on a missing customer instead of showing an empty list?', 'In a plain dictionary, subscription raises `KeyError` when a required group is missing. That can stop a paid order from becoming a blank slip. An optional preview can use `groups.get(name, [])` to display no purchases without adding a customer to the batch.'],
    ['t', 'How would you represent free shipping, an unknown quote and a missing fee without confusing them?', 'Use zero for a free order, `None` for a pending quote and a private sentinel as the fallback for `get`. Test the returned object against the sentinel by identity. An absent customer can then receive the standard fee while Ada keeps her zero price and Bo’s quote stays pending.'],
    ['t', 'A carton is reserved on every purchase even though each customer needs just one. Where would you look?', 'A call such as `boxes.setdefault(name, reserve_box())` evaluates the reservation before the dictionary method runs. A returning customer keeps the original carton but still triggers another booking. Call the reservation function inside a missing-key branch to avoid the extra side effect.'],
    ['t', 'Two customers receive identical order lists after an import. How would you rule out shared storage?', 'Check whether the two values are identical objects. Passing one empty list to `dict.fromkeys` gives every customer the same reference, so appending Ada’s order also changes Bo’s slip. A comprehension that creates an empty list inside each iteration gives each name its own storage.'],
    ['t', 'How would you group a stream of purchases when the names of the customers are unknown in advance?', 'Use `defaultdict(list)` and append each order number through its customer key. A missing subscription calls the factory with no arguments and stores a fresh list. Later purchases reuse that list, so orders 41 and 43 stay in order for Ada even when Bo buys something between them.'],
    ['t', 'Can a read-only preview change the number of customers sent to the printer?', 'A missing subscription on a `defaultdict` with a list factory inserts an empty group. Previewing Cy can therefore add a blank packing slip even though Cy bought nothing. Use membership or `get` for the preview. Neither invokes the factory, and existing empty groups can be removed separately.'],
    ['t', 'What does a saved items view protect when another worker edits a batch?', 'The view reflects current associations on its next traversal. Converting it to a list captures the pairs at that moment, but a mutable order list inside a pair remains shared. If the worker appends order 43 to Ada’s list, the saved pair sees it too. Capture tuples of order numbers for a fixed batch.'],
    ['t', 'How would you reconcile two tills that agree on an order number but disagree on payment?', 'Intersect the key views to identify common order numbers. For hashable status values, subtracting the item views exposes complete pairs missing from the other till. Order 42 can be in both dictionaries while its local “new” pair appears in the difference because the remote status is “paid”.'],
    ['t', 'Which merge would you choose when a dashboard must see corrections through an existing reference?', 'In-place union updates the dictionary already held by the dashboard. A plain union creates a new dictionary, so rebinding the importer’s variable leaves the dashboard behind. With `local |= remote`, the remote payment for order 42 wins and existing observers see the new status.'],
    ['t', 'How would you apply a discount to a nested order without losing its shipping address?', 'An outer dictionary union takes the entire right-hand value at a conflicting key. A patch containing only a shipping fee therefore drops the city from the result. Merge the two inner shipping dictionaries first and use that value in the outer union. A zero fee then replaces five while Leeds survives.'],
  ['c', 'Group pairs', 'Implement `group(pairs)`. Return a dict of lists in encounter order from key-value pairs.', `def group(pairs):
    pass`, `assert group([("a",1),("a",2)]) == {"a":[1,2]}, "case 1"
assert group([]) == {}, "case 2"`, `def group(pairs):
    d = {}
    for k,v in pairs:
        d.setdefault(k, []).append(v)
    return d`],
  ['c', 'Ordered overlap', 'Implement `common(a, b)`. Return common keys in a’s order as a list.', `def common(a, b):
    pass`, `assert common(dict(z=1,a=2),dict(a=0,z=0)) == ["z","a"], "case 1"
assert common({}, {}) == [], "case 2"`, `def common(a, b):
    return [k for k in a if k in b]`],
  ['c', 'Overlay options', 'Implement `overlay(base, changes)`. Return a new shallow dictionary with changes winning. Preserve falsy overrides.', `def overlay(base, changes):
    pass`, `assert overlay({"a":1},{"a":0}) == {"a":0}, "case 1"
assert overlay({"a":1},{"b":None}) == {"a":1,"b":None}, "case 2"`, `def overlay(base, changes):
    return base | changes`],
],
'sets-frozensets': [
  ['m','What determines duplicate membership in a set?',['Position alone','Printed form','Hash and equality','Type name'],2,'Sets retain distinct hashable elements. They use hashes to find candidates and equality to resolve matches, so repeated events collapse even when the input comes from different sources.'],
  ['m','How do you construct an empty mutable set?',['set()','{}','[]','frozenset()'],0,'Braces without contents construct an empty dictionary. Use the set constructor for an empty collection that will receive members through add, and use a nonempty set display when the initial members are known.'],
  ['m','Which operation gathers all distinct members of either group?',['Intersection','Difference','Subset','Union'],3,'Union combines the membership of two collections and keeps a shared element only once. The named method can consume an arbitrary iterable, which helps when a stream of events arrives as a list or generator.'],
  ['m','Which operator keeps only members of both sets?',['^','&','-','or'],1,'Intersection answers a joint membership question. For a pair of ordinary sets, CPython can scan the smaller collection and test its candidates against the larger one instead of enumerating every possible pair.'],
  ['m','Which expression finds invited people absent from attendance?',['present - invited','invited - present','invited & present','invited ^ present'],1,'Difference is directional. Start with the group whose members you want to report and remove every member found on the right, ignoring any additional entries that exist exclusively on the right.'],
  ['m','Which operation finds members present on exactly one side?',['Intersection','Union','Equality','Symmetric difference'],3,'Symmetric difference captures changes between snapshots when both additions and removals matter. It loses the direction of each change, so report two directional differences when clients need separate lists of arrivals and departures.'],
  ['m','What does strict less-than mean between sets?',['Proper subset','Shorter length','Lower minimum','Lexical order'],0,'Set comparisons describe containment. A proper subset has every member in the other set and at least one fewer member, but a smaller cardinality alone cannot establish containment.'],
  ['m','What checks whether two groups have no shared member?',['issubset','issuperset','isdisjoint','update'],2,'Use isdisjoint to ask an existence question directly. Finding one match settles the answer immediately and avoids constructing a collection of every shared member that the caller would then discard.'],
  ['m','Which method ignores an absent member?',['remove','pop','clear with argument','discard'],3,'Choose discard when cleanup may run repeatedly and absence is acceptable. Choose remove when failure to find the member signals a violated assumption and a KeyError should reach the caller or trigger explicit handling.'],
  ['m','Which representation supports an unordered group as a dictionary key?',['set','list','frozenset','dict'],2,'A frozenset fixes its membership and supports hashing. This makes a collection of tags suitable for indexing cached results where duplicate tags and input order should have no effect on the identity of a query.'],
  ['m','What iteration order does Python guarantee for sets?',['Insertion order','No specified order','Ascending values','Descending hashes'],1,'Set traversal reflects internal storage. Salted string hashes can vary across interpreter processes, and changes in table layout can also alter encounter order. Avoid relying on a particular printed order even if repeated local runs happen to agree.'],
  ['m','What keeps the first occurrence of each hashable item in input order?',['list(dict.fromkeys(xs))','list(set(xs))','sorted(set(xs))','set(xs)'],0,'Dictionary insertion order gives an easy way to deduplicate an ordered sequence. Creating keys in encounter order assigns each distinct item its first position and subsequent occurrences leave that position unchanged when constructing the dictionary.'],
  ['m','Which built-in cannot normally be a set element?',['list','tuple of ints','str','bytes'],0,'A list has no stable built-in hash and attempting to add one raises TypeError even when its contents are numbers.'],
  ['m','What does set("book") consume?',['One word','Characters','UTF-8 bytes','Indices'],1,'The constructor iterates over its input, so repeated characters appear only once while a list containing one string preserves the whole word.'],
  ['m','How can a mutable set absorb an iterable in place?',['union','copy','update','difference'],2,'The update method mutates the receiver, so observers holding the same object can see newly admitted members.'],
  ['m','What does set.intersection accept beyond ordinary set operands?',['Only lists','Only hash integers','Only mappings','Arbitrary iterables'],3,'The method form accepts iterables where the binary operator with a plain list would fail to find a supported implementation.'],
  ['m','Which operation removes several specified elements in place?',['difference','union','difference_update','copy'],2,'The mutating variant keeps aliases attached to the modified collection and returns None rather than the remaining members.'],
  ['m','What happens when a set is combined with itself using XOR?',['Original members','Double counts','TypeError','Empty result'],3,'Every member belongs to both operands and therefore fails the requirement of being on exactly one side.'],
  ['m','How do you test a subset allowing equality?',['<','<=','>','!='],1,'Non-strict containment also succeeds for identical membership, including when both sets are empty.'],
  ['m','What does isdisjoint return for an empty group and itself?',['True','False','None','Empty set'],0,'There is no member in the empty group that could witness an overlap with any other collection.'],
  ['o', `print(len({1, True, 1.0, "1"}))`, ['4','3','2','1'], 2, 'The numeric objects compare equal and share a hash. The textual digit belongs to a separate equality class, leaving two distinct members after processing all four inputs.'],
  ['o', `print(type({}).__name__, type({0}).__name__)`, ['dict set','set set','dict dict','set dict'], 0, 'The first display contains no elements and follows the dictionary grammar. The second supplies a single element without a colon, selecting the set display even though zero is falsy.'],
  ['o', `print(sorted({2, 4}.union([4, 1])))`, ['[4]','[2, 4, 4, 1]','[1, 2]','[1, 2, 4]'], 3, 'The second four adds no new member. The final sorted call creates a separate ordered list for display, leaving the original collection available for another query.'],
  ['o', `print(sorted(set("cat") & set("car")))`, ['[\'r\', \'t\']','[\'a\', \'c\']','[\'c\', \'a\', \'t\']','[]'], 1, 'Both inputs contain c and a. The last letters fail the membership test in the opposite group, so neither survives the intersection displayed in ascending character order.'],
  ['o', `print(sorted({1, 2} - {2, 3}))`, ['[3]','[1]','[1, 3]','[2]'], 1, 'Only the first group contributes candidates. Two is removed by the second group, and three never enters the result because it was absent from the original group.'],
  ['o', `print(sorted({1, 2} ^ {2, 3}))`, ['[2]','[1]','[1, 2, 3]','[1, 3]'], 3, 'The common member disappears. One and three each belong to exactly one input, so the combined change report includes both without indicating which was added or removed.'],
  ['o', `a,b = {9}, {1, 2}
print(a < b, a > b, a == b)`, ['False False False','True False False','False True False','False False True'], 0, 'Nine is absent from the larger group and the smaller group contains neither one nor two. The sets are incomparable under containment, despite having different sizes.'],
  ['o', `print({1, 2}.isdisjoint([3, 2, 8]))`, ['True','2','False','None'], 2, 'Three provides no witness of overlap. Two does, so the result is false and a search can stop there without needing to consider the final eight.'],
  ['o', `a = {2}
print(a.discard(3), len(a))`, ['False 1','None 0','KeyError','None 1'], 3, 'The requested member was already absent, so the collection stays unchanged. The method returns None regardless of whether a deletion occurred and cannot directly report a removal count.'],
  ['o', `d = {frozenset("ab"): 7}
print(d[frozenset("baa")])`, ['None','KeyError','7','TypeError'], 2, 'The lookup reverses the original letters and repeats one of them. Both constructions still describe the same membership, so equality and hashing direct the lookup to the stored answer.'],
  ['o', `print(sorted(set("banana")))`, ['[\'b\', \'a\', \'n\']','[\'a\', \'b\', \'n\']','[\'a\', \'a\', \'b\', \'n\']','banana'], 1, 'The set removes duplicate letters and sorting then imposes a deterministic order. That order comes from comparing the remaining strings, so it survives changes to their hash values between runs.'],
  ['o', `print(list(dict.fromkeys("cabca")))`, ['[\'c\', \'a\', \'b\']','[\'a\', \'b\', \'c\']','[\'b\', \'c\', \'a\']','[\'c\', \'a\']'], 0, 'The first three letters establish the complete sequence. The repeated c and a already have positions, so neither key migrates toward the end as the remaining input is consumed.'],
    ['t', 'Would you build a set for every guest lookup at a small event?', 'Building a set visits the input and needs storage for distinct guests. A single check against a short VIP list may finish on its first comparison. For thousands of repeated checks, building the set once can pay off because well distributed, inexpensive keys give expected constant-time membership.'],
    ['t', 'A badge reader turned one code into three entries. What might have happened?', 'The set constructor iterates its argument. Feeding it the string `"book"` supplies four characters and duplicate removal leaves three distinct letters. To register one badge, add the full string to an existing set or pass a one-element collection containing the code to the constructor.'],
    ['t', 'How would you count everyone contacted by an event without counting invited attendees twice?', 'Take the union of the invitation and attendance sets. A member appearing in both contributes once, whereas adding the roster lengths would count that person twice. With three invitations, three distinct arrivals and two shared guests, the union contains four people. The intersection identifies the two shared names.'],
    ['t', 'Why is a symmetric difference insufficient for sending reminders?', 'Symmetric difference keeps names that occur on exactly one roster but loses which roster supplied each name. It includes both Noor, who never arrived, and Sol, who came without an invitation. Subtract arrivals from invitees to target reminders and reverse the subtraction to review extra arrivals.'],
    ['t', 'Can two sets of different sizes fail both strict ordering comparisons?', 'Set ordering tests containment. A proper subset must contain only elements of the other set and leave at least one element out. A single walk-in and a pair of unrelated invitees satisfy neither direction. Comparing lengths would answer a different question about the number of guests.'],
    ['t', 'How would you check a stream of badges for any blocked guest without building a list of matches?', 'Call `blocked.isdisjoint(scans)` and treat a false result as an overlap. The check can finish on the first blocked badge and avoids allocating a result set. If the scanner supplies a generator, the check may consume only a prefix, so a later reader cannot assume it will see the entire log.'],
    ['t', 'A scanner sends a list of names. Why can a set method accept it when the corresponding operator fails?', 'With ordinary built-in operands, the intersection operator expects sets or frozen sets. The method accepts an iterable and can consume the scan list directly. For example, `invited.intersection(scans)` returns the confirmed invitees while preserving both occurrences of a repeated badge in the original list.'],
    ['t', 'How should a waiting list handle the same check-in message arriving twice?', 'Use `discard` when a retry should leave the waiting set unchanged after the first removal. Use `remove` when a missing guest should trigger a `KeyError` for investigation. If Ivy’s scanner retries after a timeout, discarding Ivy twice leaves her absent without interrupting the next check-in.'],
    ['t', 'A prize depends on first arrival. Why would sorting the distinct names still produce a wrong result?', 'Set iteration has no promised arrival order, and sorting imposes an order based on names. Ivy can then appear before Paz despite arriving later. Apply `list(dict.fromkeys(scans))` to the original sequence. Dictionary insertion order keeps each first appearance and ignores later repeats for ordering.'],
    ['t', 'How would you index a reservation so the guests can present their badges in either order?', 'Use a `frozenset` of hashable badge IDs as the dictionary key. Membership determines equality regardless of order or repeated scans, and the frozen group can itself be hashed. A booking made for Ivy and Paz is found when Paz checks in first. A change of party requires a new key.'],
  ['c', 'Missing IDs', 'Implement `missing(expected, found)`. Return a sorted list of expected integers absent from found.', `def missing(expected, found):
    pass`, `assert missing([3,1,3],[2]) == [1,3], "case 1"
assert missing([],[]) == [], "case 2"`, `def missing(expected, found):
    return sorted(set(expected).difference(found))`],
  ['c', 'Tag key', 'Implement `key(tags)`. Return a hashable unordered collection of distinct tags.', `def key(tags):
    pass`, `assert key("aba") == frozenset("ba"), "case 1"
assert isinstance(key([]), frozenset), "case 2"`, `def key(tags):
    return frozenset(tags)`],
  ['c', 'Snapshot changes', 'Implement `changes(old, new)`. Return a pair of sets containing arrivals first and departures second.', `def changes(old, new):
    pass`, `assert changes("ab", "bc") == ({"c"}, {"a"}), "separate directions"
assert changes([], []) == (set(), set()), "empty snapshots"`, `def changes(old, new):
    before, after = set(old), set(new)
    return after - before, before - after`],
],
'collections-module': [
  ['m','Which container serves a busy FIFO queue efficiently?',['list with pop(0)','tuple','deque','str'],2,'CPython stores a deque in linked blocks of references. Removing the oldest item advances the left boundary, occasionally releasing a block, without shifting every remaining reference toward the front.'],
  ['m','What happens on append to a full bounded deque?',['Oldest left item drops','New item rejected','Capacity doubles','IndexError'],0,'A bounded deque enforces its maximum length automatically during append. It makes a convenient recent-event history when older entries may expire silently and retaining every item would exceed the desired memory budget.'],
  ['m','How does extendleft consume incoming items?',['One ordered splice','Repeated append','Repeated rotate','Repeated appendleft'],3,'Each incoming element goes to the front immediately. Later arrivals therefore end up before earlier ones, which reverses the supplied iterable relative to its own traversal order at the left boundary.'],
  ['m','What does Counter subscription return for an absent item?',['None','Zero','KeyError','One'],1,'Counter represents a frequency table and interprets missing subscriptions as zero. This convention supports counting by incrementing keys directly and allows readers to query unseen categories without installing a new entry.'],
  ['m','Which method retains negative count differences in place?',['Binary minus','subtract','Unary plus','elements'],1,'An inventory ledger may need negative balances to represent outstanding demand. Counter.subtract adjusts stored values in place and retains zero and negative counts that positive multiset operations would discard.'],
  ['m','What does Counter union select for each positive count?',['Sum','Minimum','Average','Maximum'],3,'Counter union combines quantities by taking the larger count for each element. Addition instead totals quantities and intersection takes the smaller count, with these multiset operations retaining only strictly positive results.'],
  ['m','What resolves equal counts in most_common?',['First encounter','Alphabetic order','Last encounter','Hash size'],0,'Counter preserves the encounter order of keys for breaking frequency ties. This makes a ranked report reproducible when the input has a stable order and avoids requiring comparisons between unrelated key types.'],
  ['m','Which ChainMap layer wins a read?',['Last matching','Largest mapping','First matching','Most recent mutation'],2,'ChainMap searches its mappings from left to right until a lookup succeeds. It retains references to those mappings, so changes in a lower-priority source remain visible unless a higher-priority layer masks the same key.'],
  ['m','Where do ordinary ChainMap assignments land?',['First existing key','Last mapping','All mappings','First mapping'],3,'ChainMap separates the search path for reads from the destination for writes. An assignment creates or replaces an entry in the first mapping even when a lower layer already supplies that name to readers.'],
  ['m','What does new_child add to a ChainMap?',['New last layer','Deep copy','New front layer','Sorted view'],2,'A child chain places a fresh writable mapping before the existing search path by default. Its parents view skips that front mapping, providing a convenient way to leave a nested configuration scope without manually restoring every overwritten field.'],
  ['m','Which OrderedDict method moves an existing key to either end?',['setdefault','move_to_end','update','get'],1,'OrderedDict remains useful when reordering is a central operation. The move_to_end method accepts last=False to put a key at the front, supporting policies where a cache or scheduler must change priority without replacing a stored payload.'],
  ['m','Where does UserDict keep its backing dictionary?',['data','maps','values','store'],0,'UserDict wraps a regular dictionary and exposes its storage through the data attribute. A subclass can implement key normalization in its mapping methods while relying on the mixin operations to call those methods for common update paths.'],
  ['m','Where is deque indexing slowest asymptotically?',['Middle','Left endpoint','Right endpoint','All equal'],0,'Reaching a middle position can require walking across several blocks, whereas either end is immediately accessible.'],
  ['m','What does insert into an already full bounded deque raise?',['KeyError','IndexError','Nothing','StopIteration'],1,'Explicit insertion has a different capacity policy from appending and refuses to discard an element implicitly.'],
  ['m','How does rotate(1) move a nonempty deque?',['First to back','Reverse all','Last item to front','Discard first'],2,'A single positive rotation has the same visible order as popping the last element and appending it on the left.'],
  ['m','How do you remove a stored zero count completely?',['Read c[key]','Assign zero','Call most_common','del c[key]'],3,'Storing zero keeps a key in the mapping even though subscription returns the same number for a missing key.'],
  ['m','Which expression keeps only positive counts in a fresh Counter?',['-c','c.copy()','+c','c.total()'],2,'Unary plus provides a concise way to project a signed ledger into an inventory of available positive quantities.'],
  ['m','What does Counter intersection select for positive counts?',['Maximum','Sum','Difference','Minimum'],3,'An element can be paired across both inventories only as many times as the smaller available quantity permits.'],
  ['m','Which method yields repeated elements for positive integer counts?',['items','elements','keys','values'],1,'The expanded iterator repeats each element according to its count and omits entries whose counts are zero or negative.'],
  ['m','How can you obtain a shallow snapshot of a ChainMap?',['dict(chain)','chain.maps','chain.parents','chain.new_child()'],0,'Materializing a dictionary copies the current associations, separating subsequent key assignments while retaining shared value objects.'],
  ['o', `from collections import *
q = deque("abc")
print(q.popleft(), q.pop())`, ['c a','a b','a c','b c'], 2, 'The left operation serves the oldest item and the right operation removes the newest remaining item. Only the middle character survives these two changes to opposite boundaries.'],
  ['o', `from collections import *
q = deque("abc",maxlen=3)
q.append("d")
print("".join(q))`, ['bcd','abc','abcd','dab'], 0, 'The fourth event enters on the right. The capacity constraint evicts a on the left, so the buffer now represents the three most recent arrivals in their original order.'],
  ['o', `from collections import *
q=deque("c")
q.extendleft("ab")
print("".join(q))`, ['abc','cab','cba','bac'], 3, 'The first insertion creates ac. The second puts b ahead of that entire sequence, giving bac. Reversing the incoming iterable first would preserve its original order at the front.'],
  ['o', `from collections import *
c=Counter("aa")
print(c["b"], "b" in c, c.get("b"))`, ['0 True 0','0 False None','None False None','0 False 0'], 1, 'Subscription supplies the counting convention, membership still observes no key, and inherited get returns its usual fallback. A single missing category therefore exposes three distinct mapping operations.'],
  ['o', `from collections import *
c=Counter("abb")
c.subtract("aac")
print(c["a"], c["b"], c["c"])`, ['0 2 0','-1 2 -1','1 2 1','-1 0 -1'], 1, 'Two requests consume the single a and leave a deficit. No b is requested, while c starts at zero and falls below it on the first request.'],
  ['o', `from collections import *
a,b=Counter("aaa"),Counter("aa")
print((a | b)["a"], (a+b)["a"], (a&b)["a"])`, ['5 3 2','2 5 3','3 3 2','3 5 2'], 3, 'Three and two describe repeated observations of the same label. A maximum reports peak demand, addition reports total demand and minimum reports the quantity present in both inventories.'],
  ['o', `from collections import *
print(Counter("baab").most_common(1))`, ['[(\'b\', 2)]','[(\'a\', 2)]','[\'b\']','2'], 0, 'Both labels finish with a count of two. The first appearance of b precedes the first appearance of a, so the one-row report selects b without comparing letters alphabetically.'],
  ['o', `from collections import *
base = {"x": 1}
c = ChainMap({},base)
base["x"]=8
print(c["x"])`, ['1','None','8','KeyError'], 2, 'The empty front layer contributes no x. The second mapping still points to the original base dictionary, so the changed value becomes visible without rebuilding the chain or merging copies.'],
  ['o', `from collections import *
base={"x":1}
c=ChainMap({},base)
c["x"]=4
print(c["x"], base["x"])`, ['4 4','1 4','1 1','4 1'], 3, 'The local override masks the inherited value. Removing that local entry would uncover the base setting again because the assignment did not modify the lower-priority dictionary behind it.'],
  ['o', `from collections import *
c=ChainMap({"x":2})
child=c.new_child()
child["x"]=9
print(child["x"], child.parents["x"])`, ['9 9','2 9','9 2','2 2'], 2, 'The child owns a local x while the earlier chain keeps its own association. Looking through parents skips the local override and exposes two again without copying the inherited mapping.'],
  ['o', `from collections import *
d=OrderedDict.fromkeys("abc")
d.move_to_end("c",last=False)
print("".join(d))`, ['abc','cab','bca','cba'], 1, 'Moving c to the front leaves a and b in their prior relative order. A regular dictionary also remembers insertion order, but assigning a fresh value to c would leave it last.'],
  ['o', `from collections import *
class Lower(UserDict):
    def __setitem__(self,k,v): super().__setitem__(k.lower(),v)
d=Lower()
d.update({"A":1})
print(list(d.data))`, ['[\'a\']','[\'A\']','[1]','[]'], 0, 'The inherited update path calls the override for each incoming pair. It stores a lowercase key. A complete case-insensitive mapping would also normalize keys on lookup, membership and deletion.'],
  ['t','Walk through `from collections import * → q = deque("abc",maxlen=3) → q.append("d") → print("".join(q))`. Which rule about rolling history explains the result?','A bounded deque enforces its maximum length automatically during append. It makes a convenient recent-event history when older entries may expire silently and retaining every item would exceed the desired memory budget. In the worked example, `from collections import * → q = deque("abc",maxlen=3) → q.append("d") → print("".join(q))` prints `bcd`. The fourth event enters on the right. The capacity constraint evicts a on the left, so the buffer now represents the three most recent arrivals in their original order.'],
  ['t','Walk through `from collections import * → q=deque("c") → q.extendleft("ab") → print("".join(q))`. Which rule about left extension explains the result?','Each incoming element goes to the front immediately. Later arrivals therefore end up before earlier ones, which reverses the supplied iterable relative to its own traversal order at the left boundary. In the worked example, `from collections import * → q=deque("c") → q.extendleft("ab") → print("".join(q))` prints `bac`. The first insertion creates ac. The second puts b ahead of that entire sequence, giving bac. Reversing the incoming iterable first would preserve its original order at the front.'],
  ['t','Walk through `from collections import * → c=Counter("aa") → print(c["b"], "b" in c, c.get("b"))`. Which rule about missing counts explains the result?','Counter represents a frequency table and interprets missing subscriptions as zero. This convention supports counting by incrementing keys directly and allows readers to query unseen categories without installing a new entry. In the worked example, `from collections import * → c=Counter("aa") → print(c["b"], "b" in c, c.get("b"))` prints `0 False None`. Subscription supplies the counting convention, membership still observes no key, and inherited get returns its usual fallback. A single missing category therefore exposes three distinct mapping operations.'],
  ['t','Walk through `from collections import * → c=Counter("abb") → c.subtract("aac") → print(c["a"], c["b"], c["c"])`. Which rule about signed counts explains the result?','An inventory ledger may need negative balances to represent outstanding demand. Counter.subtract adjusts stored values in place and retains zero and negative counts that positive multiset operations would discard. In the worked example, `from collections import * → c=Counter("abb") → c.subtract("aac") → print(c["a"], c["b"], c["c"])` prints `-1 2 -1`. Two requests consume the single a and leave a deficit. No b is requested, while c starts at zero and falls below it on the first request.'],
  ['t','Walk through `from collections import * → a,b=Counter("aaa"),Counter("aa") → print((a | b)["a"], (a+b)["a"], (a&b)["a"])`. Which rule about multiset algebra explains the result?','Counter union combines quantities by taking the larger count for each element. Addition instead totals quantities and intersection takes the smaller count, with these multiset operations retaining only strictly positive results. In the worked example, `from collections import * → a,b=Counter("aaa"),Counter("aa") → print((a | b)["a"], (a+b)["a"], (a&b)["a"])` prints `3 5 2`. Three and two describe repeated observations of the same label. A maximum reports peak demand, addition reports total demand and minimum reports the quantity present in both inventories.'],
  ['t','Walk through `from collections import * → print(Counter("baab").most_common(1))`. Which rule about ranked counts explains the result?','Counter preserves the encounter order of keys for breaking frequency ties. This makes a ranked report reproducible when the input has a stable order and avoids requiring comparisons between unrelated key types. In the worked example, `from collections import * → print(Counter("baab").most_common(1))` prints `[(\'b\', 2)]`. Both labels finish with a count of two. The first appearance of b precedes the first appearance of a, so the one-row report selects b without comparing letters alphabetically.'],
  ['t','Walk through `from collections import * → base = {"x": 1} → c = ChainMap({},base) → base["x"]=8 → print(c["x"])`. Which rule about layered lookup explains the result?','ChainMap searches its mappings from left to right until a lookup succeeds. It retains references to those mappings, so changes in a lower-priority source remain visible unless a higher-priority layer masks the same key. In the worked example, `from collections import * → base = {"x": 1} → c = ChainMap({},base) → base["x"]=8 → print(c["x"])` prints `8`. The empty front layer contributes no x. The second mapping still points to the original base dictionary, so the changed value becomes visible without rebuilding the chain or merging copies.'],
  ['t','Walk through `from collections import * → base={"x":1} → c=ChainMap({},base) → c["x"]=4 → print(c["x"], base["x"])`. Which rule about write scope explains the result?','ChainMap separates the search path for reads from the destination for writes. An assignment creates or replaces an entry in the first mapping even when a lower layer already supplies that name to readers. In the worked example, `from collections import * → base={"x":1} → c=ChainMap({},base) → c["x"]=4 → print(c["x"], base["x"])` prints `4 1`. The local override masks the inherited value. Removing that local entry would uncover the base setting again because the assignment did not modify the lower-priority dictionary behind it.'],
  ['t','Walk through `from collections import * → c=ChainMap({"x":2}) → child=c.new_child() → child["x"]=9 → print(child["x"], child.parents["x"])`. Which rule about nested scopes explains the result?','A child chain places a fresh writable mapping before the existing search path by default. Its parents view skips that front mapping, providing a convenient way to leave a nested configuration scope without manually restoring every overwritten field. In the worked example, `from collections import * → c=ChainMap({"x":2}) → child=c.new_child() → child["x"]=9 → print(child["x"], child.parents["x"])` prints `9 2`. The child owns a local x while the earlier chain keeps its own association. Looking through parents skips the local override and exposes two again without copying the inherited mapping.'],
  ['t','Walk through `from collections import * → d=OrderedDict.fromkeys("abc") → d.move_to_end("c",last=False) → print("".join(d))`. Which rule about explicit order explains the result?','OrderedDict remains useful when reordering is a central operation. The move_to_end method accepts last=False to put a key at the front, supporting policies where a cache or scheduler must change priority without replacing a stored payload. In the worked example, `from collections import * → d=OrderedDict.fromkeys("abc") → d.move_to_end("c",last=False) → print("".join(d))` prints `cab`. Moving c to the front leaves a and b in their prior relative order. A regular dictionary also remembers insertion order, but assigning a fresh value to c would leave it last.'],
  ['c', 'Last events', 'Implement `tail(xs, n)`. Return the final n items as a list for nonnegative n, including zero.', `def tail(xs, n):
    pass`, `assert tail(iter("abc"),2)==["b","c"], "case 1"
assert tail("abc",0)==[], "case 2"`, `def tail(xs, n):
    from collections import deque
    return list(deque(xs,maxlen=n))`],
  ['c', 'Shortages', 'Implement `short(stock, need)`. Return a plain dict of positive deficits from iterables of unit labels.', `def short(stock, need):
    pass`, `assert short("ab","aaa")=={"a":2}, "case 1"
assert short("aaa","a")=={}, "case 2"`, `def short(stock, need):
    from collections import Counter
    return dict(Counter(need)-Counter(stock))`],
  ['c', 'Scoped option', 'Implement `option(layers, key)`. Return the first matching value among ordinary mappings or None if absent.', `def option(layers, key):
    pass`, `assert option([{},{"x":0},{"x":2}],"x")==0, "case 1"
assert option([],"x") is None, "case 2"`, `def option(layers, key):
    from collections import ChainMap
    return ChainMap(*layers).get(key)`],
],
'sorting-timsort': [
  ['m','Which call produces a new sorted list from an iterable?',['xs.sort()','reversed(xs)','sorted(xs)','xs.reverse()'],2,'The sorted function collects its input into a fresh list and returns the arranged elements. A list also provides an in-place sort method whose return value follows the convention for mutating container methods.'],
  ['m','How often does a successful sort evaluate its key function?',['Once per element','Once per comparison','Once per distinct item','Once in total'],0,'A key function translates each element to a comparison value. Python saves those values for the duration of the sort, avoiding repeated extraction work when the algorithm compares one record against many others.'],
  ['m','What happens to records with equal sort keys?',['Reverse order','Sort by identity','Remove duplicates','Keep input order'],3,'A stable sort preserves the relative order of records whose keys compare equivalent. The rule is especially useful when the incoming sequence already records arrival time or another meaningful tie breaker.'],
  ['m','Does reverse=True preserve the order of equal keys?',['No','Yes','Only for integers','Only for tuples'],1,'Descending order reverses the ranking of distinct keys while preserving the relative positions of ties. Sorting ascending and then reversing the entire result also reverses tied groups, producing a subtly different ordering.'],
  ['m','How do you rank integer scores descending and names ascending in one key?',['(score, name)','(-score, name)','(name, -score)','(-score, -name)'],1,'Tuple keys compare fields lexicographically. Negating a numeric primary score reverses its ranking while leaving the secondary string in ascending order, avoiding a global reversal that would affect both components.'],
  ['m','Which key should a stable multi-pass sort apply first?',['Most significant','Largest numeric','Most unique','Least significant'],3,'Sorting by the secondary criterion first arranges each future tie group internally. A final stable sort by the primary criterion then forms the groups without disturbing the secondary order established inside them.'],
  ['m','Which ascending key puts None after ordinary integers?',['(x is None, x)','(x is not None, x)','x alone','str(x)'],0,'A Boolean discriminator separates missing values from real data before Python compares the payloads. False precedes True in ascending order, allowing all numeric keys to sort together before the missing group.'],
  ['m','What adapts a two-argument comparison function for key= ?',['operator.itemgetter','functools.partial alone','functools.cmp_to_key','itertools.groupby'],2,'A legacy comparator reports an ordering by the sign of its result. cmp_to_key wraps each element in an object whose comparisons call that function, which can be useful for existing comparison APIs but repeats comparator work.'],
  ['m','What input structure does CPython’s adaptive sort exploit?',['Unique hashes','Equal object sizes','Dictionary buckets','Already ordered runs'],3,'CPython uses an adaptive stable merge sort from the Timsort family. It discovers monotone stretches called runs and can reuse that order. Short runs may be extended with binary insertion before pending runs are merged.'],
  ['m','What worst-case comparison growth should you budget for CPython sorting?',['O(n²)','O(1)','O(n log n)','O(log n)'],2,'The adaptive algorithm has an O(n log n) worst-case comparison bound and can use linear work on ordered input. Comparisons and extraction can execute arbitrary Python code, so total time also depends on their individual costs and the data involved.'],
  ['m','Does list.sort guarantee constant auxiliary storage?',['Yes','No','Only with key','Only for strings'],1,'In-place describes where callers observe the result. CPython can allocate temporary merge buffers and storage for computed keys, so sorting a large list can require linear extra memory even though its identity remains unchanged for all existing aliases.'],
  ['m','What must the extracted keys support for meaningful sorting?',['Consistent less-than ordering','Hashing','Integer conversion','Iteration'],0,'A reliable sort key should define a consistent ordering across every record. Mapping mixed representations into one domain prevents surprising failures, but the chosen domain must reflect the intended meaning because numeric and lexical comparison answer different questions.'],
  ['m','What happens to an iterator passed to sorted?',['Consumed','Copied lazily','Reset','Left untouched'],0,'Producing a complete sorted list generally requires reading the full input, so a one-shot iterator is exhausted afterward.'],
  ['m','Which helper selects column one by index?',['operator.attrgetter("1")','operator.itemgetter(1)','len','repr'],1,'An item getter reads a selected position from each record and can also build a tuple from multiple positions.'],
  ['m','How should you test stability?',['Use only unique keys','Count comparisons','Tag equal-key records with distinct IDs','Compare lengths alone'],2,'Distinct identifiers reveal whether two records with the same ranking key retained their original relative positions.'],
  ['m','Which manual operation can reverse ties after sorting?',['Using reverse=True','Computing len keys','Using a stable secondary pass','Reversing the whole list'],3,'A blanket reversal changes every pair of positions, including pairs whose comparison keys were equal.'],
  ['m','When is the second field of an ordinary tuple key compared?',['Before the first','Always','After equal first fields','Never'],2,'A decisive first field ends the comparison early, so the secondary criterion only affects records within the same primary group.'],
  ['m','Why use multiple passes for mixed directions?',['They require no keys','They eliminate comparisons','They remove ties','Each pass can set reverse independently'],3,'This is particularly convenient for strings where arithmetic negation cannot express a descending ranking.'],
  ['m','Why is x or fallback risky for numeric keys?',['None is true','Zero is falsy','All negatives are false','It mutates x'],1,'An explicit identity check preserves zero as a legitimate numeric value while reserving the missing group for None alone.'],
  ['m','Which comparator result indicates a tie?',['Zero','One','Negative one','None'],0,'The wrapper interprets a zero result as equivalent ranking, letting stability preserve the order of the matching records.'],
  ['o', `a=[3,1]
b=a.sort()
print(a,b)`, ['[3, 1] None','[1, 3] [1, 3]','[1, 3] None','None [1, 3]'], 2, 'The method rearranges the slots of a before the assignment to b takes place. The assignment then binds b to None, so attempting to index b would fail.'],
  ['o', `seen=[]
a=sorted("aba",key=lambda x: seen.append(x) or x)
print(len(seen), "".join(a))`, ['3 aab','2 aab','3 aba','1 aab'], 0, 'The repeated letter has two independent positions and triggers two calls. The log therefore receives three entries altogether, while the returned sequence contains the original letters in key order.'],
  ['o', `print("".join(sorted("baC", key=str.lower)))`, ['ABC','Cab','baC','abC'], 3, 'The comparison keys are lowercase letters while the output preserves the original capital C. The key function supplies comparison data without rewriting the objects that will be returned to the caller.'],
  ['o', `print(sorted(["aa","b","cc"], key=len, reverse=True))`, ['[\'cc\', \'aa\', \'b\']','[\'aa\', \'cc\', \'b\']','[\'b\', \'aa\', \'cc\']','[\'aa\', \'b\', \'cc\']'], 1, 'Both two-letter labels belong ahead of the single character. Their original relative order survives because the reverse flag still requests a stable sort, leaving aa before cc.'],
  ['o', `a=[(2,"z"),(2,"a"),(3,"b")]
print("".join(n for s,n in sorted(a,key=lambda r:(-r[0],r[1]))))`, ['bza','baz','azb','zab'], 1, 'The score of three becomes the smallest negative number and wins first position. The two remaining scores tie, so a precedes z under the unchanged secondary comparison.'],
  ['o', `a=["b2","a2","z1"]
a.sort()
a.sort(key=lambda s:s[1])
print(a)`, ['[\'a2\', \'b2\', \'z1\']','[\'z1\', \'b2\', \'a2\']','[\'b2\', \'a2\', \'z1\']','[\'z1\', \'a2\', \'b2\']'], 3, 'The alphabetical pass puts a2 before b2. The digit pass moves z1 ahead of both and leaves the two labels ending in two in their established relative order.'],
  ['o', `print(sorted([None,0,-1],key=lambda x:(x is None,x)))`, ['[-1, 0, None]','[None, -1, 0]','[0, -1, None]','TypeError'], 0, 'The missing item receives a True prefix and both integers receive False. The comparison between None and an integer never reaches the second component because their first components differ.'],
  ['o', `from functools import cmp_to_key
print(sorted([2,1,3],key=cmp_to_key(lambda a,b:b-a)))`, ['[1, 2, 3]','[2, 1, 3]','[3, 2, 1]','TypeError'], 2, 'When the left number is larger the difference is negative, declaring it earlier in the ordering. The wrapper converts this sign convention into the comparisons used by sorted.'],
  ['o', `a=[1,3,5,2,4,6]
print(sorted(a)[2:4])`, ['[5, 2]','[2, 3]','[4, 5]','[3, 4]'], 3, 'The first three values and last three values are each ordered locally. Thinking of them as two sorted streams explains the desired output even though short inputs may use insertion internally.'],
  ['o', `a=list(range(5))
print(sorted(a)==a, sorted(a) is a)`, ['True True','False True','True False','False False'], 2, 'The values already satisfy the requested order, but sorted still constructs its output list. Efficient recognition of an existing run cannot remove the need to allocate a distinct result container.'],
  ['o', `a=[2,1]
alias=a
a.sort(key=str)
print(alias is a, alias[0])`, ['False 1','True 1','True 2','False 2'], 1, 'Sorting by string representations arranges these single digits in numeric order too. The alias observes the new first item because the operation rearranged the existing list regardless of its internal workspace.'],
  ['o', `print(sorted(["10","2","01"],key=int))`, ['[\'01\', \'2\', \'10\']','[\'01\', \'10\', \'2\']','[1, 2, 10]','[10, 2, 1]'], 0, 'The key converts each spelling to an integer for comparison. Returning the original strings preserves leading zeros and keeps the caller free to display the precise labels supplied by the data source.'],
  ['t','Walk through `seen=[] → a=sorted("aba",key=lambda x: seen.append(x) or x) → print(len(seen), "".join(a))`. Which rule about key extraction explains the result?','A key function translates each element to a comparison value. Python saves those values for the duration of the sort, avoiding repeated extraction work when the algorithm compares one record against many others. In the worked example, `seen=[] → a=sorted("aba",key=lambda x: seen.append(x) or x) → print(len(seen), "".join(a))` prints `3 aab`. The repeated letter has two independent positions and triggers two calls. The log therefore receives three entries altogether, while the returned sequence contains the original letters in key order.'],
  ['t','Walk through `print("".join(sorted("baC", key=str.lower)))`. Which rule about stable ties explains the result?','A stable sort preserves the relative order of records whose keys compare equivalent. The rule is especially useful when the incoming sequence already records arrival time or another meaningful tie breaker. In the worked example, `print("".join(sorted("baC", key=str.lower)))` prints `abC`. The comparison keys are lowercase letters while the output preserves the original capital C. The key function supplies comparison data without rewriting the objects that will be returned to the caller.'],
  ['t','Walk through `print(sorted(["aa","b","cc"], key=len, reverse=True))`. Which rule about reverse order explains the result?','Descending order reverses the ranking of distinct keys while preserving the relative positions of ties. Sorting ascending and then reversing the entire result also reverses tied groups, producing a subtly different ordering. In the worked example, `print(sorted(["aa","b","cc"], key=len, reverse=True))` prints `[\'aa\', \'cc\', \'b\']`. Both two-letter labels belong ahead of the single character. Their original relative order survives because the reverse flag still requests a stable sort, leaving aa before cc.'],
  ['t','Walk through `a=[(2,"z"),(2,"a"),(3,"b")] → print("".join(n for s,n in sorted(a,key=lambda r:(-r[0],r[1]))))`. Which rule about mixed directions explains the result?','Tuple keys compare fields lexicographically. Negating a numeric primary score reverses its ranking while leaving the secondary string in ascending order, avoiding a global reversal that would affect both components. In the worked example, `a=[(2,"z"),(2,"a"),(3,"b")] → print("".join(n for s,n in sorted(a,key=lambda r:(-r[0],r[1]))))` prints `baz`. The score of three becomes the smallest negative number and wins first position. The two remaining scores tie, so a precedes z under the unchanged secondary comparison.'],
  ['t','Walk through `a=["b2","a2","z1"] → a.sort() → a.sort(key=lambda s:s[1]) → print(a)`. Which rule about multiple passes explains the result?','Sorting by the secondary criterion first arranges each future tie group internally. A final stable sort by the primary criterion then forms the groups without disturbing the secondary order established inside them. In the worked example, `a=["b2","a2","z1"] → a.sort() → a.sort(key=lambda s:s[1]) → print(a)` prints `[\'z1\', \'a2\', \'b2\']`. The alphabetical pass puts a2 before b2. The digit pass moves z1 ahead of both and leaves the two labels ending in two in their established relative order.'],
  ['t','Walk through `print(sorted([None,0,-1],key=lambda x:(x is None,x)))`. Which rule about missing values explains the result?','A Boolean discriminator separates missing values from real data before Python compares the payloads. False precedes True in ascending order, allowing all numeric keys to sort together before the missing group. In the worked example, `print(sorted([None,0,-1],key=lambda x:(x is None,x)))` prints `[-1, 0, None]`. The missing item receives a True prefix and both integers receive False. The comparison between None and an integer never reaches the second component because their first components differ.'],
  ['t','Walk through `from functools import cmp_to_key → print(sorted([2,1,3],key=cmp_to_key(lambda a,b:b-a)))`. Which rule about legacy comparators explains the result?','A legacy comparator reports an ordering by the sign of its result. cmp_to_key wraps each element in an object whose comparisons call that function, which can be useful for existing comparison APIs but repeats comparator work. In the worked example, `from functools import cmp_to_key → print(sorted([2,1,3],key=cmp_to_key(lambda a,b:b-a)))` prints `[3, 2, 1]`. When the left number is larger the difference is negative, declaring it earlier in the ordering. The wrapper converts this sign convention into the comparisons used by sorted.'],
  ['t','Walk through `a=[1,3,5,2,4,6] → print(sorted(a)[2:4])`. Which rule about natural runs explains the result?','CPython uses an adaptive stable merge sort from the Timsort family. It discovers monotone stretches called runs and can reuse that order. Short runs may be extended with binary insertion before pending runs are merged. In the worked example, `a=[1,3,5,2,4,6] → print(sorted(a)[2:4])` prints `[3, 4]`. The first three values and last three values are each ordered locally. Thinking of them as two sorted streams explains the desired output even though short inputs may use insertion internally.'],
  ['t','Walk through `a=list(range(5)) → print(sorted(a)==a, sorted(a) is a)`. Which rule about comparison budget explains the result?','The adaptive algorithm has an O(n log n) worst-case comparison bound and can use linear work on ordered input. Comparisons and extraction can execute arbitrary Python code, so total time also depends on their individual costs and the data involved. In the worked example, `a=list(range(5)) → print(sorted(a)==a, sorted(a) is a)` prints `True False`. The values already satisfy the requested order, but sorted still constructs its output list. Efficient recognition of an existing run cannot remove the need to allocate a distinct result container.'],
  ['t','Walk through `a=[2,1] → alias=a → a.sort(key=str) → print(alias is a, alias[0])`. Which rule about auxiliary space explains the result?','In-place describes where callers observe the result. CPython can allocate temporary merge buffers and storage for computed keys, so sorting a large list can require linear extra memory even though its identity remains unchanged for all existing aliases. In the worked example, `a=[2,1] → alias=a → a.sort(key=str) → print(alias is a, alias[0])` prints `True 1`. Sorting by string representations arranges these single digits in numeric order too. The alias observes the new first item because the operation rearranged the existing list regardless of its internal workspace.'],
  ['c', 'Rank teams', 'Implement `rank(rows)`. Return pairs of integer score and name sorted by descending score then ascending name.', `def rank(rows):
    pass`, `assert rank([(1,"b"),(1,"a"),(2,"z")])==[(2,"z"),(1,"a"),(1,"b")], "case 1"
assert rank([])==[], "case 2"`, `def rank(rows):
    return sorted(rows,key=lambda p:(-p[0],p[1]))`],
  ['c', 'Nulls last', 'Implement `order(xs)`. Return numbers ascending followed by all None entries.', `def order(xs):
    pass`, `assert order([None,0,None,-1])==[-1,0,None,None], "case 1"
assert order([])==[], "case 2"`, `def order(xs):
    return sorted(xs,key=lambda x:(x is None,x))`],
  ['c', 'Stable length', 'Implement `longest(words)`. Return strings longest first, preserving ties.', `def longest(words):
    pass`, `assert longest(["b","zz","aa"])==["zz","aa","b"], "case 1"
assert longest(())==[], "case 2"`, `def longest(words):
    return sorted(words,key=len,reverse=True)`],
],
'heapq-bisect': [
  ['m','What does a nonempty min-heap guarantee at index zero?',['Largest element','Median','Smallest element','First insertion'],2,'A binary min-heap stores a partial order in a list. No child is smaller than its parent, so following any path down from the root cannot lead to a smaller item.'],
  ['m','What is the cost of heapify for n ordinary comparable values?',['O(n)','O(n log n)','O(1)','O(n²)'],0,'Bottom-up heap construction repairs internal nodes starting near the leaves. Many nodes have very little distance to move and only a few can travel the full height, making the total work linear.'],
  ['m','What restores the heap after appending a smaller item?',['Full sort','Reverse list','Delete root','Sift toward root'],3,'A push starts with a new leaf at the end and compares it with ancestors. Moving the smaller value upward repairs the only path that could violate the invariant after insertion.'],
  ['m','What field prevents tied tasks from comparing dictionary payloads?',['Another identical priority','Unique sequence number','Unordered set','Raw dictionary'],1,'Tuple comparison can reach a task payload when two priority fields tie. Put a unique increasing sequence number between priority and payload to give equal-priority tasks a predictable first-in first-out service order.'],
  ['m','When a candidate is below a min-heap root, what does heappushpop return?',['Old root','The candidate','Largest item','None'],1,'Push-pop has the effect of admitting a candidate and immediately removing the smallest member of the combined pool. A candidate smaller than the root can be returned directly without changing the existing heap.'],
  ['m','What does heapreplace always remove on a nonempty min-heap?',['New candidate','Maximum','Most recent entry','Previous minimum'],3,'Heap replacement removes the existing minimum before admitting its replacement. That ordering matters when an incoming value is worse than the threshold and the application intended to retain only the best candidates.'],
  ['m','Which heap retains the k largest seen so far efficiently?',['Min-heap of size k','Max-heap of smallest k','Queue of last k','Stack of k'],0,'A bounded min-heap exposes the smallest retained winner. After filling the first k slots, each later observation can challenge that threshold, requiring at most logarithmic work in k and storage proportional to k.'],
  ['m','Which public function builds a max-heap in Python 3.14?',['heapify(reverse=True)','maxheap','heapify_max','heapmax'],2,'Public max-heap functions in Python 3.14 place the largest element at the root. They avoid arithmetic negation and support comparable nonnumeric values such as labels that have a natural order.'],
  ['m','Where does bisect_left place an equal probe?',['After equal run','At midpoint','Always at zero','Before equal run'],3,'Binary search narrows the possible boundary by repeatedly halving the remaining interval. On an ascending sequence, the left insertion point leaves only smaller elements before it and all greater or equal elements after it.'],
  ['m','What receives the key function during bisect_left search?',['Probe only','Both automatically','Stored elements','Neither'],2,'The search function applies the key to sequence elements and expects the probe to already be in the comparison domain. A sequence of records sorted by timestamp can therefore be searched with a bare timestamp as the probe.'],
  ['m','What usually dominates insort into the middle of a large Python list?',['Binary search','Moving the tail','Hashing','Sorting every item'],1,'Binary search finds the insertion point in logarithmic comparisons. A list still needs to make a gap by shifting all the following references, so the full operation can take linear time despite the efficient search for its destination.'],
  ['m','Which standard type stores homogeneous C-style numeric values compactly?',['array.array','list','deque','tuple'],0,'An array uses a type code to describe fixed-size elements in contiguous storage. Check itemsize for the actual platform before calculating a memory budget, and choose a code whose range covers all values that the producer may supply.'],
  ['m','Which index holds the left child of zero-based parent i?',['2*i+1','2*i','i+1','2*i+2'],0,'The right child follows immediately at twice the parent index plus two, provided that position exists.'],
  ['m','How does heapify communicate its result?',['Returns sorted tuple','Mutates supplied list','Returns a generator','Builds a set'],1,'Callers should retain their list reference because assigning the return value over it would lose the heap.'],
  ['m','What is the comparison cost of a worst-case heap push?',['O(n²)','O(n log n)','O(log n)','Always O(1)'],2,'A path from a leaf to the root of a complete binary tree has logarithmic length in its node count.'],
  ['m','What happens if both priorities and tie counters are equal?',['Tasks merge','Last always wins','Heap automatically timestamps','Comparison may reach payload'],3,'A duplicate tie breaker defeats its purpose and can expose unorderable values to a comparison that raises TypeError.'],
  ['m','How does heappushpop behave on an empty heap?',['Raises IndexError','Keeps input','Returns input and leaves empty','Returns None'],2,'Adding one item and immediately removing the minimum leaves an empty collection with that item returned.'],
  ['m','Which operation requires a nonempty heap?',['heapify','heappush','heappushpop','heapreplace'],3,'An unconditional removal needs an existing root and raises IndexError if no root is available.'],
  ['m','Which helper returns the smallest k in ascending order?',['nlargest','nsmallest','heapify','heappush'],1,'A direct selection helper avoids manually maintaining a bounded heap when only a final report is needed.'],
  ['m','What is the max-heap counterpart of heappush?',['heappush_max','maxpush','heappush(reverse=True)','pushmax'],0,'Use the matching family of operations consistently because a minimum repair would violate the maximum invariant.'],
  ['o', `import heapq as h, bisect as b
a=[1,4,2]
print(a[0], a==sorted(a))`, ['1 True','4 False','1 False','2 True'], 2, 'The two children satisfy the rule independently even though the right child is smaller than the left one. The root is sufficient for inspecting the next priority without sorting the remaining entries.'],
  ['o', `import heapq as h, bisect as b
a=[8,3,6]
print(h.heapify(a),a[0])`, ['None 3','3 3','None 8','[3, 8, 6] 8'], 0, 'Heapify rearranges the existing list in place and returns None. Reading the first slot afterward exposes the smallest item even though the caller never assigned a returned list back to a.'],
  ['o', `import heapq as h, bisect as b
a=[2,5,3]
h.heappush(a,1)
print(h.heappop(a),a[0])`, ['1 5','2 1','5 3','1 2'], 3, 'One rises above five and two. Removing that minimum returns one and restores the heap among the older entries, placing two at the root for the next request.'],
  ['o', `import heapq as h, bisect as b
a=[]
h.heappush(a,(1,0,{"id":"B"}))
h.heappush(a,(1,1,{"id":"A"}))
print(h.heappop(a)[2]["id"])`, ['A','B','1','TypeError'], 1, 'Both priorities equal one, so the sequence field decides the winner. The earlier task leaves first even though its label follows A alphabetically and neither dictionary needs an ordering method.'],
  ['o', `import heapq as h, bisect as b
a=[4,7]
print(h.heappushpop(a,2),a[0])`, ['4 2','2 4','2 7','7 2'], 1, 'Two is smaller than every retained value. It cannot improve a collection of the two largest values, so it returns immediately while four remains the admission threshold for later arrivals.'],
  ['o', `import heapq as h, bisect as b
a=[4,7]
print(h.heapreplace(a,2),a[0])`, ['2 4','7 2','4 7','4 2'], 3, 'The earlier minimum leaves regardless of the incoming value. Two becomes the new root, demonstrating why a top-k implementation should compare against the threshold before choosing unconditional replacement.'],
  ['o', `import heapq as h, bisect as b
print(h.nlargest(3,[5,2,5,1,8]))`, ['[8, 5, 5]','[5, 5, 8]','[8, 5, 2]','[1, 2, 5]'], 0, 'The helper returns winners in descending order and counts repeated observations separately. Removing duplicates before selection would change the question and admit a lower score into the result.'],
  ['o', `import heapq as h, bisect as b
a=list("abc")
h.heapify_max(a)
print(h.heappop_max(a),a[0])`, ['a b','c a','c b','b c'], 2, 'The greatest letter becomes the first removal. Restoring the maximum invariant puts b ahead of the remaining a, so no numeric conversion or custom wrapper is needed for this example.', {'py':'3.14'}],
  ['o', `import heapq as h, bisect as b
a=[1,3,3,3,8]
print(b.bisect_left(a,3),b.bisect_right(a,3))`, ['1 3','2 4','0 5','1 4'], 3, 'The left boundary sits before the first three and the right boundary falls after the last three. Subtracting these positions counts equal entries without scanning the entire repeated run.'],
  ['o', `import heapq as h, bisect as b
a=[("a",2),("b",8)]
print(b.bisect_left(a,5,key=lambda row: row[1]))`, ['0','2','1','TypeError'], 2, 'The selected fields are two and eight. Five belongs between them, so the correct cut is one. Trying to index the integer probe with the record function would have been invalid.'],
  ['o', `import heapq as h, bisect as b
a=[1,3,5]
print(b.insort(a,2),a)`, ['2 [1, 3, 5]','None [1, 2, 3, 5]','1 [1, 2, 3, 5]','None [1, 3, 5, 2]'], 1, 'The search finds the gap immediately after one. Three and five move to later slots before two fills the opening, and the mutating helper returns None to its caller.'],
  ['o', `import heapq as h, bisect as b
from array import array
a=array("B",[1,255])
print(a.itemsize,a.tobytes().hex())`, ['1 01ff','2 01ff','1 ff01','8 1255'], 0, 'Unsigned bytes occupy one byte each and need no multi-byte ordering decision. The two values become hexadecimal pairs in their original sequence, which makes this representation convenient for byte-oriented payloads.'],
  ['t','Walk through `import heapq as h, bisect as b → a=[8,3,6] → print(h.heapify(a),a[0])`. Which rule about bottom-up build explains the result?','Bottom-up heap construction repairs internal nodes starting near the leaves. Many nodes have very little distance to move and only a few can travel the full height, making the total work linear. In the worked example, `import heapq as h, bisect as b → a=[8,3,6] → print(h.heapify(a),a[0])` prints `None 3`. Heapify rearranges the existing list in place and returns None. Reading the first slot afterward exposes the smallest item even though the caller never assigned a returned list back to a.'],
  ['t','Walk through `import heapq as h, bisect as b → a=[2,5,3] → h.heappush(a,1) → print(h.heappop(a),a[0])`. Which rule about priority insertion explains the result?','A push starts with a new leaf at the end and compares it with ancestors. Moving the smaller value upward repairs the only path that could violate the invariant after insertion. In the worked example, `import heapq as h, bisect as b → a=[2,5,3] → h.heappush(a,1) → print(h.heappop(a),a[0])` prints `1 2`. One rises above five and two. Removing that minimum returns one and restores the heap among the older entries, placing two at the root for the next request.'],
  ['t','Walk through `import heapq as h, bisect as b → a=[] → h.heappush(a,(1,0,{"id":"B"})) → h.heappush(a,(1,1,{"id":"A"})) → print(h.heappop(a)[2]["id"])`. Which rule about equal priorities explains the result?','Tuple comparison can reach a task payload when two priority fields tie. Put a unique increasing sequence number between priority and payload to give equal-priority tasks a predictable first-in first-out service order. In the worked example, `import heapq as h, bisect as b → a=[] → h.heappush(a,(1,0,{"id":"B"})) → h.heappush(a,(1,1,{"id":"A"})) → print(h.heappop(a)[2]["id"])` prints `B`. Both priorities equal one, so the sequence field decides the winner. The earlier task leaves first even though its label follows A alphabetically and neither dictionary needs an ordering method.'],
  ['t','Walk through `import heapq as h, bisect as b → a=[4,7] → print(h.heappushpop(a,2),a[0])`. Which rule about combined push explains the result?','Push-pop has the effect of admitting a candidate and immediately removing the smallest member of the combined pool. A candidate smaller than the root can be returned directly without changing the existing heap. In the worked example, `import heapq as h, bisect as b → a=[4,7] → print(h.heappushpop(a,2),a[0])` prints `2 4`. Two is smaller than every retained value. It cannot improve a collection of the two largest values, so it returns immediately while four remains the admission threshold for later arrivals.'],
  ['t','Walk through `import heapq as h, bisect as b → a=[4,7] → print(h.heapreplace(a,2),a[0])`. Which rule about fixed replacement explains the result?','Heap replacement removes the existing minimum before admitting its replacement. That ordering matters when an incoming value is worse than the threshold and the application intended to retain only the best candidates. In the worked example, `import heapq as h, bisect as b → a=[4,7] → print(h.heapreplace(a,2),a[0])` prints `4 2`. The earlier minimum leaves regardless of the incoming value. Two becomes the new root, demonstrating why a top-k implementation should compare against the threshold before choosing unconditional replacement.'],
  ['t','Walk through `import heapq as h, bisect as b → print(h.nlargest(3,[5,2,5,1,8]))`. Which rule about streaming selection explains the result?','A bounded min-heap exposes the smallest retained winner. After filling the first k slots, each later observation can challenge that threshold, requiring at most logarithmic work in k and storage proportional to k. In the worked example, `import heapq as h, bisect as b → print(h.nlargest(3,[5,2,5,1,8]))` prints `[8, 5, 5]`. The helper returns winners in descending order and counts repeated observations separately. Removing duplicates before selection would change the question and admit a lower score into the result.'],
  ['t','Walk through `import heapq as h, bisect as b → a=list("abc") → h.heapify_max(a) → print(h.heappop_max(a),a[0])`. Which rule about max heaps explains the result?','Public max-heap functions in Python 3.14 place the largest element at the root. They avoid arithmetic negation and support comparable nonnumeric values such as labels that have a natural order. In the worked example, `import heapq as h, bisect as b → a=list("abc") → h.heapify_max(a) → print(h.heappop_max(a),a[0])` prints `c b`. The greatest letter becomes the first removal. Restoring the maximum invariant puts b ahead of the remaining a, so no numeric conversion or custom wrapper is needed for this example.'],
  ['t','Walk through `import heapq as h, bisect as b → a=[1,3,3,3,8] → print(b.bisect_left(a,3),b.bisect_right(a,3))`. Which rule about duplicate bounds explains the result?','Binary search narrows the possible boundary by repeatedly halving the remaining interval. On an ascending sequence, the left insertion point leaves only smaller elements before it and all greater or equal elements after it. In the worked example, `import heapq as h, bisect as b → a=[1,3,3,3,8] → print(b.bisect_left(a,3),b.bisect_right(a,3))` prints `1 4`. The left boundary sits before the first three and the right boundary falls after the last three. Subtracting these positions counts equal entries without scanning the entire repeated run.'],
  ['t','Walk through `import heapq as h, bisect as b → a=[("a",2),("b",8)] → print(b.bisect_left(a,5,key=lambda row: row[1]))`. Which rule about search keys explains the result?','The search function applies the key to sequence elements and expects the probe to already be in the comparison domain. A sequence of records sorted by timestamp can therefore be searched with a bare timestamp as the probe. In the worked example, `import heapq as h, bisect as b → a=[("a",2),("b",8)] → print(b.bisect_left(a,5,key=lambda row: row[1]))` prints `1`. The selected fields are two and eight. Five belongs between them, so the correct cut is one. Trying to index the integer probe with the record function would have been invalid.'],
  ['t','Walk through `import heapq as h, bisect as b → a=[1,3,5] → print(b.insort(a,2),a)`. Which rule about insertion cost explains the result?','Binary search finds the insertion point in logarithmic comparisons. A list still needs to make a gap by shifting all the following references, so the full operation can take linear time despite the efficient search for its destination. In the worked example, `import heapq as h, bisect as b → a=[1,3,5] → print(b.insort(a,2),a)` prints `None [1, 2, 3, 5]`. The search finds the gap immediately after one. Three and five move to later slots before two fills the opening, and the mutating helper returns None to its caller.'],
  ['c', 'Frequency bounds', 'Implement `count(xs, x)`. Return the number of x values in sorted integers using binary search.', `def count(xs, x):
    pass`, `assert count([1,2,2,4],2)==2, "case 1"
assert count([],9)==0, "case 2"`, `def count(xs, x):
    from bisect import bisect_left, bisect_right
    return bisect_right(xs,x)-bisect_left(xs,x)`],
  ['c', 'Winning scores', 'Implement `best(xs, k)`. Return the k largest observations descending including duplicates for nonnegative k.', `def best(xs, k):
    pass`, `assert best([2,3,3],2)==[3,3], "case 1"
assert best([1],0)==[], "case 2"`, `def best(xs, k):
    import heapq
    return heapq.nlargest(k,xs)`],
  ['c', 'Byte storage', 'Implement `pack_bytes(xs)`. Return an unsigned byte array.array containing the input integers.', `def pack_bytes(xs):
    pass`, `assert pack_bytes([0,255]).tobytes()==bytes([0,255]), "case 1"
assert pack_bytes([]).typecode=="B", "case 2"`, `def pack_bytes(xs):
    from array import array
    return array("B",xs)`],
],
'immutable-collections': [
  ['m','Which tool exposes a live read-only view of a dict?',['dict.copy','list of items','MappingProxyType','frozenset'],2,'A mapping proxy delegates reads to its backing mapping while blocking direct item assignment through the proxy. This is useful for a registry whose owner keeps adding plugins while readers should only discover available names.'],
  ['m','What does frozendict(source) preserve when source is a dict?',['Current associations','Live binding to source','Deep copies of all values','Only keys'],0,'Python 3.15 introduces the built-in frozendict for immutable mappings. Construction captures the current references associated with keys, allowing callers to retain a version of a configuration while the source dictionary continues to accept changes.'],
  ['m','What happens to a mutable value during ordinary freezing?',['Converted recursively','Rejected automatically','Always copied','Reference retained'],3,'An immutable mapping protects its associations. Values may still be mutable objects shared by the caller, so preserving an audit record requires deciding how to isolate each mutable layer that could change after recording.'],
  ['m','When can a frozendict be hashed successfully with ordinary built-ins?',['Always','All keys and values hashable','Only empty','Never'],1,'A hash for a frozen mapping depends on the associations it contains. Keys already meet mapping requirements, while every value must also be hashable before the entire object can serve as a set member or dictionary key.'],
  ['m','How does frozendict equality handle different insertion orders?',['Compares sequences','Compares associations','Compares identities','Rejects comparison'],1,'A frozen mapping retains a traversal order without making that order part of its equality. Two equivalent configurations built from differently ordered inputs can therefore address the same cache entry when their values are hashable.'],
  ['m','How do you retain the old frozen version while overriding a field?',['Call update','Assign a slot','Call pop','Union into new binding'],3,'Union creates a revised mapping while allowing the previous version to remain available to other code. A right-hand value takes precedence for an existing key, making the operation useful for expressing explicit configuration changes.'],
  ['m','How can augmented union work with an immutable mapping?',['Rebind the target','Mutate old slots','Unlock temporarily','Convert every alias'],0,'An augmented assignment can compute a new object and bind the target to it. With frozendict this leaves earlier aliases referring to the old contents, unlike an in-place update to an ordinary mutable dictionary.'],
  ['m','How do you start an editable ordinary dictionary from a frozen mapping?',['f.update()','f.clear()','dict(f)','list(f)'],2,'Converting to dict creates a mutable outer container. This supports a batch of related edits followed by a single freeze, avoiding repeated whole-mapping reconstruction when many changes belong to the same new version.'],
  ['m','How can an ordered list of string tags become a hashable value?',['list(tags)','dict.fromkeys(tags)','set(tags)','tuple(tags)'],3,'Normalize nested values according to their meaning. Tuples preserve order and repeated items while a frozenset expresses unique membership. Either can support hashing for strings, but they answer different questions about when two inputs should count as equivalent.'],
  ['m','What interface suits a function that only reads keys and values?',['MutableMapping only','list','collections.abc.Mapping','set'],2,'Accepting the Mapping interface lets callers supply read-only or mutable implementations. That annotation describes operations the consumer needs, without promising that another owner cannot mutate an underlying object while the function is running.'],
  ['m','What property defines a persistent update?',['Guaranteed constant time','Old version remains usable','Automatic file storage','Deep copy of every object'],1,'A persistent update preserves access to older versions. Specialized persistent structures may share internal branches to reduce copying, but a new mapping produced by ordinary union carries no general guarantee of logarithmic update cost or structural sharing.'],
  ['m','Which construction gives a proxy over a detached shallow snapshot of d?',['MappingProxyType(d.copy())','MappingProxyType(d)','d.keys()','d.values()'],0,'A proxy over a private shallow copy combines an isolated outer mapping with a read-only interface. This approach is useful on older Python versions where built-in frozendict is unavailable, provided the application does not require a hashable mapping key.'],
  ['m','Can a proxy client mutate an exposed list value?',['Yes via the list','No never','Only with update','Only through del'],0,'The proxy governs operations on the mapping itself and imposes no restrictions on methods of the retrieved objects.'],
  ['m','Which Python release added built-in frozendict?',['3.14','3.15','3.11','3.8'],1,'Earlier runtimes require another representation or a read-only proxy when the code needs protected associations.'],
  ['m','What happens when assigning directly to a frozendict item?',['Copy returned','Value inserted','TypeError','Assignment ignored'],2,'Direct item assignment requires a mutation operation that the frozen mapping deliberately does not provide.'],
  ['m','What does hashing a frozen mapping containing a plain list raise?',['KeyError','ValueError','Nothing','TypeError'],3,'The list has no hash and consequently prevents the containing frozen mapping from being hashed successfully.'],
  ['m','How do you compare the actual key order of two frozen mappings?',['Compare hashes','Use a == b','Compare list(a) and list(b)','Compare lengths'],2,'Materializing the keys as sequences makes order visible to the sequence equality operation.'],
  ['m','What happens to unchanged mutable values in a shallow union?',['Deep copies','Turn into tuples','Removed','Shared references'],3,'Unchanged fields still refer to their existing objects, so a nested mutation can affect more than one version.'],
  ['m','What should an alias test inspect after augmented assignment?',['Variable spelling','Old and new contents','Only source length before','Only key types'],1,'Observing both names exposes whether the operation mutated the existing object or rebound just one name.'],
  ['m','Why batch many configuration edits before freezing?',['Avoid repeated reconstruction','Force hashing','Make all edits atomic across threads','Remove duplicate keys from lists'],0,'A single working dictionary can absorb many changes before the program publishes one protected version.'],
  ['o', `from types import MappingProxyType
d={"x":1}
p=MappingProxyType(d)
d["x"]=2
print(p["x"])`, ['1','None','2','KeyError'], 2, 'The owner replaces the value in the backing dictionary. The proxy performs its next lookup against that same dictionary and therefore observes the replacement without being reconstructed.'],
  ['o', `d={"x":1}
f=frozendict(d)
d["x"]=9
print(f["x"],d["x"])`, ['1 9','9 9','1 1','9 1'], 0, 'The new assignment installs a different integer in the source slot. The frozen mapping has its own association for x, so reading both versions reveals their independent top-level states.', {'py':'3.15'}],
  ['o', `a=[]
f=frozendict(tags=a)
a.append("x")
print(f["tags"])`, ['[]','(\'x\',)','TypeError','[\'x\']'], 3, 'The append targets the original list, which the mapping also references. Reading the frozen field follows its unchanged reference and exposes the modified contents of that list.', {'py':'3.15'}],
  ['o', `f=frozendict(tags=("a","b"))
print({f: "hit"}[f])`, ['None','hit','KeyError','TypeError'], 1, 'Both strings and their enclosing tuple support hashing. A list in the same position would allow construction of the frozen mapping but cause hashing to fail when the cache tried to index it.', {'py':'3.15'}],
  ['o', `a=frozendict(x=1,y=2)
b=frozendict(y=2,x=1)
print(a==b, hash(a)==hash(b))`, ['True False','True True','False True','False False'], 1, 'The mappings contain identical key-value pairs. Equality ignores the order in which the constructors encountered those pairs, and the hash contract requires equal hashable objects to produce the same hash.', {'py':'3.15'}],
  ['o', `a=frozendict(x=1)
b=a | {"x":2}
print(a["x"],b["x"])`, ['2 2','1 1','TypeError','1 2'], 3, 'Both versions coexist after the operation. The first still supplies the earlier configuration and the second supplies the replacement, which means rollback can simply select the earlier binding.', {'py':'3.15'}],
  ['o', `a=frozendict(x=1)
old=a
a |= {"y":2}
print(len(old),len(a))`, ['1 2','2 2','1 1','TypeError'], 0, 'The assignment changes which object the name a denotes. The second name still refers to the original one-key version, so its length stays one when the new mapping gains a second association.', {'py':'3.15'}],
  ['o', `f=frozendict(a=1)
d=dict(f)
d.clear()
print(len(f),len(d))`, ['0 0','1 1','1 0','TypeError'], 2, 'The operation removes the copied associations from the editable dictionary. The original frozen mapping still exposes its existing entry because clearing an outer container cannot remove slots from another container.', {'py':'3.15'}],
  ['o', `a=["x","x"]
f=frozendict(tags=tuple(a))
a.clear()
print(len(f["tags"]))`, ['1','0','TypeError','2'], 3, 'Tuple construction consumes both occurrences into independent slots. Clearing the original list removes neither occurrence from the frozen record, and a duplicate-sensitive cache can still distinguish this case from a single tag.', {'py':'3.15'}],
  ['o', `from collections.abc import Mapping
f=frozendict(a=1)
print(isinstance(f,Mapping),isinstance(f,dict))`, ['True True','False True','True False','False False'], 2, 'The frozen type satisfies the mapping interface without being a dict subclass. Checking the interface allows a wider range of legitimate callers than a concrete dictionary check would permit.', {'py':'3.15'}],
  ['o', `versions=[frozendict(n=0)]
for n in (1,2): versions.append(versions[-1] | {"n":n})
print([v["n"] for v in versions])`, ['[2, 2, 2]','[0, 1, 2]','[0, 0, 0]','[1, 2]'], 1, 'Each iteration appends the revised state and leaves earlier references in the version list. Reading all three entries demonstrates historical access without revealing how the implementation allocated the internal tables.', {'py':'3.15'}],
  ['o', `from types import MappingProxyType
d={"a":1}
p=MappingProxyType(d.copy())
d.clear()
print(list(p))`, ['[\'a\']','[]','[1]','TypeError'], 0, 'The proxy remains live with respect to the copy it wraps. The original dictionary is a different object, so clearing that original leaves the private copy and its remaining key unaffected.'],
  ['t','Walk through `d={"x":1} → f=frozendict(d) → d["x"]=9 → print(f["x"],d["x"])`. Which rule about frozen snapshot explains the result?','Python 3.15 introduces the built-in frozendict for immutable mappings. Construction captures the current references associated with keys, allowing callers to retain a version of a configuration while the source dictionary continues to accept changes. In the worked example, `d={"x":1} → f=frozendict(d) → d["x"]=9 → print(f["x"],d["x"])` prints `1 9`. The new assignment installs a different integer in the source slot. The frozen mapping has its own association for x, so reading both versions reveals their independent top-level states.'],
  ['t','Walk through `a=[] → f=frozendict(tags=a) → a.append("x") → print(f["tags"])`. Which rule about nested sharing explains the result?','An immutable mapping protects its associations. Values may still be mutable objects shared by the caller, so preserving an audit record requires deciding how to isolate each mutable layer that could change after recording. In the worked example, `a=[] → f=frozendict(tags=a) → a.append("x") → print(f["tags"])` prints `[\'x\']`. The append targets the original list, which the mapping also references. Reading the frozen field follows its unchanged reference and exposes the modified contents of that list.'],
  ['t','Walk through `f=frozendict(tags=("a","b")) → print({f: "hit"}[f])`. Which rule about hash requirements explains the result?','A hash for a frozen mapping depends on the associations it contains. Keys already meet mapping requirements, while every value must also be hashable before the entire object can serve as a set member or dictionary key. In the worked example, `f=frozendict(tags=("a","b")) → print({f: "hit"}[f])` prints `hit`. Both strings and their enclosing tuple support hashing. A list in the same position would allow construction of the frozen mapping but cause hashing to fail when the cache tried to index it.'],
  ['t','Walk through `a=frozendict(x=1,y=2) → b=frozendict(y=2,x=1) → print(a==b, hash(a)==hash(b))`. Which rule about order independence explains the result?','A frozen mapping retains a traversal order without making that order part of its equality. Two equivalent configurations built from differently ordered inputs can therefore address the same cache entry when their values are hashable. In the worked example, `a=frozendict(x=1,y=2) → b=frozendict(y=2,x=1) → print(a==b, hash(a)==hash(b))` prints `True True`. The mappings contain identical key-value pairs. Equality ignores the order in which the constructors encountered those pairs, and the hash contract requires equal hashable objects to produce the same hash.'],
  ['t','Walk through `a=frozendict(x=1) → b=a | {"x":2} → print(a["x"],b["x"])`. Which rule about version updates explains the result?','Union creates a revised mapping while allowing the previous version to remain available to other code. A right-hand value takes precedence for an existing key, making the operation useful for expressing explicit configuration changes. In the worked example, `a=frozendict(x=1) → b=a | {"x":2} → print(a["x"],b["x"])` prints `1 2`. Both versions coexist after the operation. The first still supplies the earlier configuration and the second supplies the replacement, which means rollback can simply select the earlier binding.'],
  ['t','Walk through `a=frozendict(x=1) → old=a → a |= {"y":2} → print(len(old),len(a))`. Which rule about augmented assignment explains the result?','An augmented assignment can compute a new object and bind the target to it. With frozendict this leaves earlier aliases referring to the old contents, unlike an in-place update to an ordinary mutable dictionary. In the worked example, `a=frozendict(x=1) → old=a → a |= {"y":2} → print(len(old),len(a))` prints `1 2`. The assignment changes which object the name a denotes. The second name still refers to the original one-key version, so its length stays one when the new mapping gains a second association.'],
  ['t','Walk through `f=frozendict(a=1) → d=dict(f) → d.clear() → print(len(f),len(d))`. Which rule about mutable working copy explains the result?','Converting to dict creates a mutable outer container. This supports a batch of related edits followed by a single freeze, avoiding repeated whole-mapping reconstruction when many changes belong to the same new version. In the worked example, `f=frozendict(a=1) → d=dict(f) → d.clear() → print(len(f),len(d))` prints `1 0`. The operation removes the copied associations from the editable dictionary. The original frozen mapping still exposes its existing entry because clearing an outer container cannot remove slots from another container.'],
  ['t','Walk through `a=["x","x"] → f=frozendict(tags=tuple(a)) → a.clear() → print(len(f["tags"]))`. Which rule about nested conversion explains the result?','Normalize nested values according to their meaning. Tuples preserve order and repeated items while a frozenset expresses unique membership. Either can support hashing for strings, but they answer different questions about when two inputs should count as equivalent. In the worked example, `a=["x","x"] → f=frozendict(tags=tuple(a)) → a.clear() → print(len(f["tags"]))` prints `2`. Tuple construction consumes both occurrences into independent slots. Clearing the original list removes neither occurrence from the frozen record, and a duplicate-sensitive cache can still distinguish this case from a single tag.'],
  ['t','Walk through `from collections.abc import Mapping → f=frozendict(a=1) → print(isinstance(f,Mapping),isinstance(f,dict))`. Which rule about mapping interface explains the result?','Accepting the Mapping interface lets callers supply read-only or mutable implementations. That annotation describes operations the consumer needs, without promising that another owner cannot mutate an underlying object while the function is running. In the worked example, `from collections.abc import Mapping → f=frozendict(a=1) → print(isinstance(f,Mapping),isinstance(f,dict))` prints `True False`. The frozen type satisfies the mapping interface without being a dict subclass. Checking the interface allows a wider range of legitimate callers than a concrete dictionary check would permit.'],
  ['t','Walk through `versions=[frozendict(n=0)] → for n in (1,2): versions.append(versions[-1] | {"n":n}) → print([v["n"] for v in versions])`. Which rule about persistent versions explains the result?','A persistent update preserves access to older versions. Specialized persistent structures may share internal branches to reduce copying, but a new mapping produced by ordinary union carries no general guarantee of logarithmic update cost or structural sharing. In the worked example, `versions=[frozendict(n=0)] → for n in (1,2): versions.append(versions[-1] | {"n":n}) → print([v["n"] for v in versions])` prints `[0, 1, 2]`. Each iteration appends the revised state and leaves earlier references in the version list. Reading all three entries demonstrates historical access without revealing how the implementation allocated the internal tables.'],
  ['c', 'Freeze labels', 'Implement `labels(tags)`. Return a built-in frozendict with key tags holding an ordered tuple of input strings.', `def labels(tags):
    pass`, `assert labels("aba") == {"tags":("a","b","a")}, "case 1"
assert isinstance(labels([]),frozendict), "case 2"`, `def labels(tags):
    return frozendict(tags=tuple(tags))`, {'py':'3.15'}],
  ['c', 'Live registry', 'Implement `readonly(d)`. Return a live mapping proxy over d.', `def readonly(d):
    pass`, `assert isinstance(readonly({}),type(vars(int))), "case 1"
assert readonly({"a":1})["a"]==1, "case 2"`, `def readonly(d):
    from types import MappingProxyType
    return MappingProxyType(d)`],
  ['c', 'Retain versions', 'Implement `revise(old, patch)`. Return a pair containing the original frozen mapping and its updated frozen version.', `def revise(old, patch):
    pass`, `assert revise(frozendict(a=1),{"a":2}) == ({"a":1},{"a":2}), "case 1"
assert isinstance(revise(frozendict(),{})[1],frozendict), "case 2"`, `def revise(old, patch):
    return old, old | patch`, {'py':'3.15'}],
],
};
