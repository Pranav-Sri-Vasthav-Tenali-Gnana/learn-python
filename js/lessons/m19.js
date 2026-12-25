import { lesson } from '../mk.js';

export default {
'list-internals': lesson({
  min: 26,
  learn: ['Draw the reference array', 'Distinguish capacity from length', 'Explain amortized append', 'Count shifted slots', 'Choose a snapshot depth'],
  met: ['Scale', 'Mechanism', 'Result'],
  boxes: [['names', 'Queue', 'doc', 'names'], ['slots', 'List', 'layers', 'occupied slots'], ['storage', 'Array', 'db', 'capacity'], ['items', 'Tickets', 'chat', 'message histories']],
  extra: { mem: { k: 'chips', x: 500, y: 300, w: 800, l: 'QUEUE', c: [] } },
  steps: [
    { tag: 'SETUP', n: 'Ticket history', h: 'Why did yesterday’s ticket change?',
      p: ['A help desk records a ticket as a list of messages. At closing time you save the queue with `saved = tickets`. The next morning an agent appends a new ticket. Yesterday’s queue suddenly contains it too. Before choosing a fix, draw two names and ask how many list objects the assignment created. Try predicting the result of `saved is tickets` before you inspect either value.',
          'Now give the agent a different task. Instead of adding a ticket, they append a reply to the first conversation. Would saving `tickets.copy()` have protected yesterday’s report against both changes? Keep these two edits separate throughout the lesson. The first changes which tickets belong to a queue. The second changes an object that might still be reachable from several queues at once.'],
      c: ['key', 'Assignment gives an existing object another name.'], on: ['names'], o: { mem: { l: 'Ticket history', c: ['tickets', 'saved', 'one list'], hl: [0] } },
      f: [['names', 'mem', 'good', '1 list']], note: 'saved = tickets', m: ['2 names', '1 list', 'shared'] },
    { tag: 'THEORY', n: 'Reference slots', h: 'What does an index locate?',
      p: ['Imagine two conversations with very different histories. Ticket A has a single line and ticket B contains a thousand messages. In CPython the outer list needs one fixed-width slot for each reference. The histories themselves can occupy different amounts of space elsewhere. To read `tickets[1]`, the interpreter can compute a position from the array base and slot width without scanning A.',
          'This explains why fetching the last conversation takes constant time even when earlier conversations grow. A negative index such as `-1` is adjusted using the stored length, then checked against the bounds. Printing the conversation is a separate operation. If an interviewer asks how long `print(tickets[-1])` takes, explain the lookup first and account for formatting the selected history as a separate cost.'],
      c: ['key', 'CPython stores a contiguous array of object references.'], on: ['slots'], o: { mem: { l: 'Reference slots', c: ['0 → A', '1 → B'], hl: [1] } },
      f: [['slots', 'mem', 'good', '1 lookup']], note: 'tickets[1]', m: ['2 slots', '1 lookup', 'O(1)'] },
    { tag: 'THEORY', n: 'Spare capacity', h: 'Why can length grow without a new array?',
      p: ['Suppose the current array has room for four references and only two positions are occupied. Calling `tickets.append(C)` places a reference in the next position and increases the logical length to three. One position remains available for later growth. The capacity in this particular queue drawing is illustrative. Python code cannot depend on a particular number of spare positions after an operation.',
          'Try reading `tickets[3]` at this point. The bounds check uses the length, so Python raises `IndexError` even though the underlying allocation could hold another ticket. Writing directly to that index also fails. Use `append` to grow the sequence. Constructing `[None] * 4` has a different meaning because it creates four actual entries that a loop over the list will visit and count.'],
      c: ['key', 'Only occupied slots participate in indexing.'], on: ['slots'], o: { mem: { l: 'Spare capacity', c: ['A', 'B', 'C', 'spare'], hl: [0] } },
      f: [['slots', 'mem', 'good', '4 capacity']], note: 'tickets.append(C)', m: ['3 live', '4 capacity', 'O(1)'] },
    { tag: 'CONCEPT', n: 'Growth events', h: 'A resize can move the reference array',
      p: ['After the next ticket D fills the final spare position, adding E requires more room. CPython asks for a larger allocation and typically reserves some extra slots for future appends. The allocator may be able to grow storage in place. If it must move the array, transferring the existing references can take time proportional to the number of entries already present.',
          'What would an observer holding `saved = tickets` see after the move? The list object still owns the current array, so both names see E. Even the large conversation B stays the same object. A reference transfer does not traverse its messages. This distinction matters when debugging performance because tracking the identity of the list cannot tell you whether its storage moved.'],
      c: ['key', 'A list can keep its identity while its storage moves.'], on: ['storage'], o: { mem: { l: 'Growth events', c: ['A B C D', 'E', 'free space'], hl: [1] } },
      f: [['storage', 'mem', 'good', 'possible move']], note: 'tickets.append(E)', m: ['5 live', 'possible move', 'O(n) worst'] },
    { tag: 'THEORY', n: 'Aggregate cost', h: 'How can append be constant time overall?',
      p: ['Start with an empty queue and append one ticket at a time. Each arrival requires one new reference write. To budget for growth, imagine a simplified implementation that doubles capacity. The transfers at earlier boundaries cost roughly `1 + 2 + 4 + 8` for a run reaching sixteen slots. That sum stays below sixteen even when every expansion has to move storage.',
          'CPython uses a smaller growth factor for repeated single appends. The geometric sum still gives linear total work for building a list of length `n`. Dividing by the number of appends yields amortized constant time. This argument needs no assumptions about random arrivals. If the question concerns one request with a strict latency limit, mention the possible linear resize on that request.'],
      c: ['key', 'Amortized cost describes a sequence of operations.'], on: ['storage'], o: { mem: { l: 'Aggregate cost', c: ['writes', 'growth copies', 'total work'], hl: [0] } },
      f: [['storage', 'mem', 'good', 'O(n) total']], note: 'for t in arrivals: tickets.append(t)', m: ['n arrivals', 'O(n) total', 'O(1) amortized'] },
    { tag: 'CASE', n: 'Priority arrival', h: 'Count the suffix that must move',
      p: ['The current queue contains A, B and C. A supervisor wants X handled immediately after A. Even with spare capacity, `tickets.insert(1, X)` must make a gap by moving B and C one position to the right. A stays put. The references change positions while the conversations remain intact. Count the two shifted slots separately from the write that installs X.',
          'For a valid insertion position `i` between zero and `n`, the suffix contains `n - i` entries. Inserting at the front shifts all of them. Inserting at the end shifts none, although storage may still grow. If a caller asks to put a whole batch first, consider a single slice insertion at position zero so the existing suffix moves only once.'],
      c: ['key', 'Insertion shifts the entries at and after the insertion point.'], on: ['slots'], o: { mem: { l: 'Priority arrival', c: ['A', 'X', 'B →', 'C →'], hl: [1] } },
      f: [['slots', 'mem', 'good', '2 shifts']], note: 'tickets.insert(1, X)', m: ['3 before', '2 shifts', 'O(n)'] },
    { tag: 'CASE', n: 'Closing tickets', h: 'Which pop leaves a gap?',
      p: ['A support agent finishes ticket A and wants its conversation for the archive. Calling `tickets.pop(0)` returns A and moves B and C left to close the gap. With `tickets.pop()` the agent would receive C instead. That version leaves all surviving positions unchanged. These expressions implement different service orders, so replacing one with the other can change which customer waits longest.',
          'For a valid normalized index `i`, removal shifts `n - i - 1` survivors. The last position makes that count zero. CPython can occasionally shrink the allocation, so describe the tail operation as amortized constant time. Both forms raise `IndexError` on an empty queue of any ticket type. If you only need to inspect the next ticket, indexing avoids removal entirely.'],
      c: ['key', 'Removing the tail avoids shifting survivors.'], on: ['slots'], o: { mem: { l: 'Closing tickets', c: ['A removed', 'B ←', 'C ←'], hl: [0] } },
      f: [['slots', 'mem', 'good', '2 shifts']], note: 'closed = tickets.pop(0)', m: ['3 before', '2 shifts', 'O(n)'] },
    { tag: 'TRADE-OFF', n: 'Queue discipline', h: 'Repeated front removal adds up',
      p: ['Drain a four-ticket list from the front. The first removal shifts three references, the next shifts two, then one, then zero. Across a backlog of size `n` that becomes `n * (n - 1) // 2` shifts. A perfectly efficient handler still inherits quadratic bookkeeping. For a fixed batch that you can retain, a simple forward loop visits each ticket once.',
          'When new tickets arrive during service and completed ones must leave immediately, use `collections.deque`. Append on the right and call `popleft()` on the left. Both endpoint operations take approximately constant time. A deque trades away fast arbitrary access near the middle. For an undo history where the newest change comes off first, a list already provides the two efficient operations you need.'],
      c: ['key', 'Choose the container after fixing the service order.'], on: ['names'], o: { mem: { l: 'Queue discipline', c: ['A out', 'B next', 'C waiting'], hl: [1] } },
      f: [['names', 'mem', 'good', 'O(n) deque']], note: 'queue.popleft()', m: ['n removals', 'O(n) deque', 'O(n²) list'] },
    { tag: 'CONCEPT', n: 'Outer snapshots', h: 'What does a shallow copy protect?',
      p: ['Return to yesterday’s report. Save a snapshot with `saved = tickets.copy()` while the queue contains A and B. The new list allocates its own slots and fills them with references to those same conversations. Adding C to the live queue changes its length alone. Replacing the first live slot with another conversation also leaves the saved slot pointing to the original A.',
          'Check the boundary with two identity tests. Immediately after copying a nonempty list, `saved is tickets` is false and `saved[0] is tickets[0]` is true. A full slice `tickets[:]` gives the same shallow behavior for ordinary lists. Copying a slice of length `k` takes time and space proportional to `k`, even if one of the selected conversations holds a million messages.'],
      c: ['key', 'A shallow copy duplicates the outer slots.'], on: ['slots'], o: { mem: { l: 'Outer snapshots', c: ['saved → A B', 'live → A B C'], hl: [0] } },
      f: [['slots', 'mem', 'good', 'shared A']], note: 'saved = tickets.copy()', m: ['2 lists', 'shared A', 'O(n)'] },
    { tag: 'PROBLEM', n: 'Shared replies', h: 'A reply crosses the copy boundary',
      p: ['A help desk agent calls `tickets[0].append("fixed")`. Evaluate the expression up to the final dot. The receiver is A, the conversation shared with the snapshot. Its contents change through both paths even though neither outer list gained a slot. Replacing the entire entry with `tickets[0] = tickets[0] + ["fixed"]` would instead build a fresh conversation and redirect only the live slot.',
          'There is a second way to create the same bug before taking any snapshot. With `rows = [[]] * 3`, Python evaluates the inner list once and repeats its reference three times. Adding a reply through any row changes every displayed row. Test with `rows[0] is rows[1]`. Equal empty rows alone cannot tell you whether two tickets will share future edits.'],
      c: ['warn', 'Follow the receiver of the mutating method.'], on: ['items'], bad: ['slots'], o: { mem: { l: 'Shared replies', c: ['live[0] → A', 'saved[0] → A', 'A gains reply'], hl: [1] } },
      f: [['items', 'mem', 'bad', '1 history']], note: 'tickets[0].append("fixed")', m: ['2 paths', '1 history', 'shared edit'] },
    { tag: 'SOLUTION', n: 'Independent histories', h: 'Copy exactly the layers that change',
      p: ['For conversations containing immutable message strings, copy each conversation using `[row.copy() for row in tickets]`. The comprehension creates a fresh outer list. Each call creates a fresh history that can accept replies independently. The strings can safely remain shared. With `n` tickets and `r` total message references, this snapshot takes linear time in `n + r` and allocates space on that scale.',
          'If messages are dictionaries with editable fields, a row copy still shares each dictionary. Decide whether the report needs those fields frozen too. For nested plain containers, `copy.deepcopy` can copy recursively and uses a memo to preserve repeated references within the copy. If two slots deliberately represent independent tickets, construct separate rows from the beginning with `[[] for _ in range(3)]`.'],
      c: ['key', 'Build one fresh row for every independently editable history.'], on: ['items'], o: { mem: { l: 'Independent histories', c: ['live → A', 'saved → A′', 'same strings'], hl: [0] } },
      f: [['items', 'mem', 'good', 'new rows']], note: 'saved = [row.copy() for row in tickets]', m: ['2 layers', 'new rows', 'O(n + r)'] },
    { tag: 'CODE', n: 'Test ownership', h: 'Predict the two example runs',
      p: ['Open Build it and read the first file before running it. The original queue starts with one conversation. Saving its outer list protects membership when a second ticket arrives. A reply then goes into the original conversation. Predict the two lengths and the saved row contents separately. Compare your prediction with the verified output and explain which operation each line detects.',
          'Switch to the second file. It builds fresh rows and checks identity before adding a reply. Try replacing the comprehension with a full slice in the playground. The printed identity and saved conversation should both change. As an extra experiment, replace the reply operation with assignment of a new row. Explain why even the shallow snapshot now retains the original message.'],
      c: ['key', 'Test membership and nested edits separately.'], on: ['items'], o: { mem: { l: 'Test ownership', c: ['membership', 'replies', 'identity'], hl: [1] } },
      f: [['items', 'mem', 'good', '2 edits']], note: 'print(saved[0] is tickets[0])', m: ['2 scripts', '2 edits', '1 check'] },
    { tag: 'RECAP', n: 'Interview rules', h: 'Name the operation and the owner',
      p: ['Imagine reviewing a service that prepends every arrival and periodically saves the queue with a full slice. Ask which ticket must leave first and whether previous reports should reflect future replies. The first answer determines the appropriate endpoint operations. The second determines the depth of copying. A change to the container alone cannot repair an accidental shared conversation between two reports.',
          'For a concise interview answer, start with the array of references. Explain why an index has a directly computable position, count the suffix for a middle edit, and separate occasional growth from the amortized cost. Finish with one concrete identity check on a nested object. The table assumes ordinary CPython lists and counts container work separately from any user code run by element methods.'],
      c: ['key', 'Count moved slots for cost and follow shared references for correctness.'], on: ['names'], o: { mem: { l: 'Interview rules', c: ['lookup', 'shift', 'copy'], hl: [0] } },
      f: [['names', 'mem', 'good', 'O(n) front']], note: 'tickets.append(t)  →  tickets.pop()', m: ['O(1) lookup', 'O(n) front', 'O(k) slice'],
      table: [['Operation', 'Container work'], ['Index', 'O(1)'], ['Append or tail pop', 'Amortized O(1)'], ['Front insert or pop', 'O(n)'], ['Slice of k entries', 'O(k), shallow'], ['Assignment', 'Bind another name']] },
  ],
  code: { title: 'PYTHON', name: 'queue.py', src: `tickets = [["open"]]
saved = tickets.copy()
tickets.append(["new"])
tickets[0].append("fixed")
print(len(tickets), len(saved))
print(saved[0])`, out: `2 1
['open', 'fixed']` },
  codes: [{ title: 'PYTHON', name: 'snapshot.py', py: '3.8', src: `tickets = [["open"]]
saved = [row.copy() for row in tickets]
print(saved[0] is tickets[0])
tickets[0].append("fixed")
print(saved[0])`, out: `False
['open']` }],
  quiz: [
    ['Which operation shifts every existing entry?', ['Append', 'Insert at zero', 'Tail pop'], 1, 'A new first entry displaces every occupied slot.'],
    ['Which count controls indexing?', ['Length', 'Capacity', 'Total messages'], 0, 'Spare slots are outside the sequence.'],
    ['What does a shallow copy share?', ['Its outer array', 'Its length field', 'The referenced objects'], 2, 'The new slots refer to existing objects.'],
  ],
  cheat: ['Length counts occupied slots.', 'Indexing takes O(1).', 'Append and tail pop take amortized O(1).', 'Middle edits shift the following references.', 'Use `deque.popleft()` for FIFO service.', 'A slice copies references.', 'Copy each mutable layer that needs isolation.'],
}),
'slicing': lesson({
  min: 28,
  learn: ['Predict signed strides', 'Explain omitted stops', 'Normalize a slice for range', 'Edit a shared list', 'Delegate indexing in a wrapper'],
  met: ['First', 'Middle', 'Last'],
  boxes: [['source','Recording','db','frames'],['key','Key','code','slice'],['slots','Positions','layers','indices'],['result','Replay','doc','clip']],
  extra: { mem: { k: 'chips', x: 500, y: 300, w: 800, l: 'Replay', c: [] } },
  steps: [
    {'tag':'SETUP','n':'Missing frames','h':'Why does a reverse replay show nothing?','p':['A camera buffer holds five frames labelled A through E in capture order. You want a replay starting at E and finishing at A. You try `frames[4:-1:-1]` because the counter should stop just before zero. Instead the player receives an empty list. Check the three fields inside the brackets before you start looking for a bug in the playback loop.','The stop you wrote names the last frame. On a buffer of length five, Python translates that boundary to position four. Your first candidate already sits on the excluded boundary, so the replay ends immediately. Try `frames[4::-1]` instead. Leaving the stop blank gives Python a way to express a boundary before the first frame. Keep that distinction in mind as we build the index sequence.'],'c':['key','An explicit negative index counts from the end.'],'note':'frames[4:-1:-1]','m':['4','stop 4','empty'],'on':['key','slots'],'o':{'mem':{'l':'Missing frames','c':['4','stop 4','empty'],'hl':[1]}},'f':[['key','slots','good','select'],['slots','result','good','apply']]},
    {'tag':'THEORY','n':'Cut points','h':'Two cuts isolate a contiguous clip','p':['Place a divider just before frame B and another just before frame E. Counting from the left gives cuts one and four. The expression `frames[1:4]` takes the frames between those dividers. The first included position is one and the last is three. For an ordinary forward slice with ordered bounds already in range, subtract the cuts to get the clip length.','A video editor can split the buffer at any valid cut `k` using `frames[:k]` and `frames[k:]`. Concatenating those clips restores the original sequence of frames. Check both endpoints by hand. At zero the left clip is empty. At the length the right clip is empty. Neither case needs a special branch, and the seam never duplicates a frame during playback.'],'c':['key','Adjacent half-open clips meet at a single cut.'],'note':'frames[1:4]','m':['A','BCD','E'],'on':['key','slots'],'o':{'mem':{'l':'Cut points','c':['A','BCD','E'],'hl':[1]}},'f':[['key','slots','good','select'],['slots','result','good','apply']]},
    {'tag':'THEORY','n':'Slice objects','h':'A colon packages a request for the receiver','p':['Two cameras record synchronized streams. You need the same alternating positions from each one, starting at position one. Bind `clip = slice(1, None, 2)` once and use `left[clip]` and `right[clip]`. Each receiver gets a single key with attributes named `start`, `stop` and `step`. You can inspect those fields before any receiver has seen the request or supplied a length. Both lists can therefore use one key.','The constructor also accepts a single argument. Read `slice(3)` as a request to stop at three, just as `range(3)` stops there. Both the start and the step remain `None` in the stored object. That matters when logging an incoming request. Filling in zero for every missing start would silently change the meaning of a backward scan before the receiver could interpret it.'],'c':['key','Store a reusable selection as a slice.'],'note':'clip = slice(1, None, 2)','m':['start 1','stop None','step 2'],'on':['key','slots'],'o':{'mem':{'l':'Slice objects','c':['start 1','stop None','step 2'],'hl':[1]}},'f':[['key','slots','good','select'],['slots','result','good','apply']]},
    {'tag':'CONCEPT','n':'Clipped bounds','h':'A short final page still makes a valid clip','p':['A page reader asks for positions three through twenty-nine even though only five frames arrived. A built-in list clips the upper boundary to five and returns D and E. Asking for `frames[30:40]` gives an empty list. Compare that with `frames[30]`, which must supply one specific element and raises `IndexError` when the element does not exist in the buffer. There is no single frame to return.','Clipping can hide a truncated upload. If the protocol promises exactly ten frames per packet, check the length of the extracted packet before decoding it. A successful slice only tells you that Python could evaluate the request. For a tail preview where fewer frames are welcome, `frames[-10:]` already handles a short recording because the excessively negative start clips to the beginning.'],'c':['key','Built-in lists clip slice boundaries to fit.'],'note':'frames[3:30]','m':['3','4','cut 5'],'on':['key','slots'],'o':{'mem':{'l':'Clipped bounds','c':['3','4','cut 5'],'hl':[1]}},'f':[['key','slots','good','select'],['slots','result','good','apply']]},
    {'tag':'THEORY','n':'Stride direction','h':'The next index advances by the signed step','p':['Start a cursor at four and move it two places left after each visit. The condition for continuing is that the cursor remains strictly greater than zero. You visit four and two. The next candidate equals zero, so A stays out of the result. A positive stride reverses the comparison and keeps candidates strictly below the stop instead. Equality with the stop ends this pass.','The sign also controls which requests are empty. With a positive step, `frames[4:1]` cannot reach the requested region. Python makes no attempt to infer a new direction from the order of the endpoints. A step of zero is a separate error. You can construct `slice(None, None, 0)`, but applying it to a list raises `ValueError` because the cursor would never advance.'],'c':['key','Check the stopping comparison before taking the first item.'],'note':'frames[4:0:-2]','m':['4','2','exclude 0'],'on':['key','slots'],'o':{'mem':{'l':'Stride direction','c':['4','2','exclude 0'],'hl':[1]}},'f':[['key','slots','good','select'],['slots','result','good','apply']]},
    {'tag':'PROBLEM','n':'Backward defaults','h':'Omission preserves the first frame in reverse','p':['Return to the replay bug. A negative step gives an omitted start the last valid position and an omitted stop a boundary just before zero. With five frames those effective values are four and minus one. At zero the cursor still passes the greater-than test. After one more move it reaches minus one and the loop ends without reading another frame.','Suppose you want the last three frames in reverse capture order. One readable spelling is `frames[:-4:-1]`. On five frames the explicit stop becomes one, leaving positions four, three and two. On two frames the stop clips to the boundary before zero. Try both sizes when reviewing a reverse slice because a test with a full buffer can conceal an error near the beginning.'],'c':['warn','Leave the backward stop open to include position zero.'],'note':'frames[::-1]','m':['4 3','2 1','0'],'on':['key','slots'],'o':{'mem':{'l':'Backward defaults','c':['4 3','2 1','0'],'hl':[1]}},'f':[['key','slots','good','select'],['slots','result','good','apply']]},
    {'tag':'SOLUTION','n':'Concrete indices','h':'Feed normalized bounds straight into range','p':['A logger needs the original frame numbers for a replay. Set `clip = slice(None, None, -1)` and call `clip.indices(5)`. The tuple `(4, -1, -1)` describes a concrete arithmetic progression for that length. Pass the three numbers to `range` with argument unpacking. Iterating the range yields exactly the positions visited by the list slice without allocating a second list of frames.','Rebuilding a slice from those three numbers creates a subtle bug. The effective stopping boundary becomes an explicit negative index and gets translated again. For a five-frame reverse replay, `frames[slice(*clip.indices(5))]` returns nothing. Keep the original request for indexing and the normalized triple for arithmetic. To count visits without copying any frames, evaluate `len(range(*clip.indices(len(frames))))` once the buffer length is known. This count also works on an empty list.'],'c':['key','Normalized bounds are ready for range.'],'note':'range(*clip.indices(5))','m':['4','-1','-1'],'on':['key','slots'],'o':{'mem':{'l':'Concrete indices','c':['4','-1','-1'],'hl':[1]}},'f':[['key','slots','good','select'],['slots','result','good','apply']]},
    {'tag':'TRADE-OFF','n':'Shared payloads','h':'A list clip owns slots and shares frames','p':['Imagine each frame is a dictionary with a mutable caption. After `clip = frames[:]`, assigning a fresh dictionary to `clip[0]` leaves the source slot alone. Editing `clip[1]["caption"]` changes the dictionary visible through both lists. The slice allocated a new outer list and populated it with references to the selected objects. No dictionary received a request to copy its contents. Only the outer slots belong to the clip.','For a list slice of size `k`, budget linear time and extra reference storage in `k`. A loop that repeatedly drops one frame with `frames = frames[1:]` copies a shrinking tail each time, accumulating quadratic work. Walk the original list with a cursor if you only need sequential access. Copy individual dictionaries when a separate editing session needs independent caption fields.'],'c':['key','A list slice makes a shallow copy.'],'note':'clip = frames[:]','m':['source slot','same frame','clip slot'],'on':['key','slots'],'o':{'mem':{'l':'Shared payloads','c':['source slot','same frame','clip slot'],'hl':[1]}},'f':[['key','slots','good','select'],['slots','result','good','apply']]},
    {'tag':'CONCEPT','n':'Splice edits','h':'A contiguous assignment can resize the buffer','p':['An editor condenses three frames into one title card. Assigning `["X"]` to `frames[1:4]` removes B, C and D and inserts X at the first cut. The list now holds A, X and E. Any player holding a reference to that list sees the edit. A player holding an earlier slice still has the old sequence of slots in its private list.','Bring the cuts together and the same operation becomes insertion. With the original five frames, `frames[2:2] = ["X", "Y"]` puts two cards before C. The right side may be an iterable such as a generator. Assigning a string supplies its characters individually, so wrap a multi-character frame label in a one-element list when you intend to insert a single card.'],'c':['key','Unit-step assignment replaces a whole interval.'],'note':'frames[1:4] = ["X"]','m':['A','X','E'],'on':['key','slots'],'o':{'mem':{'l':'Splice edits','c':['A','X','E'],'hl':[1]}},'f':[['key','slots','good','select'],['slots','result','good','apply']]},
    {'tag':'PROBLEM','n':'Scattered edits','h':'Extended assignment needs one value per slot','p':['A repair pass replaces every other frame while keeping the intervening frames synchronized with audio. On five frames, `frames[::2]` selects three positions. Assigning `"XYZ"` writes X at zero, Y at two and Z at four. Supplying only two replacements raises `ValueError`. The scattered selection defines individual destinations, so Python cannot infer where an extra frame should be inserted or which destination should disappear.','Even a step of minus one triggers the length check. With `frames[::-1] = frames`, a built-in list handles the overlapping source and writes the original values into destinations in reverse order. The list keeps its identity. For a plain reversal, `frames.reverse()` expresses the intent directly. Use extended assignment when the order of the incoming replacement values carries information about their destinations.'],'c':['warn','Any step other than one requires matching lengths.'],'note':'frames[::2] = "XYZ"','m':['0 X','2 Y','4 Z'],'on':['key','slots'],'o':{'mem':{'l':'Scattered edits','c':['0 X','2 Y','4 Z'],'hl':[1]}},'f':[['key','slots','good','select'],['slots','result','good','apply']]},
    {'tag':'CASE','n':'Batch deletion','h':'Delete positions against the original layout','p':['A recorder accidentally kept every duplicate exposure. You want to discard positions one and three from the original five frames. Calling `pop(1)` first shifts the old position three to two. A subsequent `pop(3)` discards E. With `del frames[1::2]`, Python interprets the entire selection against the starting layout, leaving A, C and E in their original relative order. No manual adjustment of later indices is needed.','For a contiguous interval you can also assign an empty iterable to remove its contents. Extending that idiom to `frames[1::2] = []` fails whenever the selection contains any slots because the replacement count is zero. Use `del` to make removal explicit. To empty the entire shared buffer, `del frames[:]` and `frames.clear()` both preserve the list object held by other parts of the player.'],'c':['key','Deletion can remove scattered slots in one operation.'],'note':'del frames[1::2]','m':['B removed','D removed','ACE'],'on':['key','slots'],'o':{'mem':{'l':'Batch deletion','c':['B removed','D removed','ACE'],'hl':[1]}},'f':[['key','slots','good','select'],['slots','result','good','apply']]},
    {'tag':'CODE','n':'Receiver contract','h':'Dispatch on the key in __getitem__','p':['Wrap the recording in a class that logs every read. The expression `player[1::2]` calls the indexing hook with a single slice object. Inside `__getitem__(self, key)`, test `isinstance(key, slice)` when you need special logging. Forwarding `self.frames[key]` to a list handles integer keys and slices together. The receiver chooses the return type, so document whether a clip is another player or a plain list.','A comma changes the shape of the key. For `player[1:3, 0]` the hook receives a tuple containing a slice and an integer. A one-dimensional list rejects that tuple. A custom video grid could interpret the components as time and channel. Supporting reads alone supplies no mutation hooks. Implement `__setitem__` and `__delitem__` separately if callers should be allowed to edit the recording through the wrapper.'],'c':['key','Delegate to preserve built-in boundary rules.'],'note':'return self.frames[key]','m':['player','slice key','list'],'on':['key','slots'],'o':{'mem':{'l':'Receiver contract','c':['player','slice key','list'],'hl':[1]}},'f':[['key','slots','good','select'],['slots','result','good','apply']]},
    {'tag':'RECAP','n':'Replay rules','h':'Predict the positions before choosing an edit','p':['In a code review, first identify the receiver and write down the key exactly as supplied. Leave omitted fields blank until the direction and length are known. For a built-in list, translate the request with `indices` and enumerate the corresponding range. That gives you a concrete answer even for a clipped backward stride with a stop far outside the buffer.','Then identify the operation on those positions. Reading creates a shallow list, contiguous replacement can move the tail, scattered replacement preserves the number of slots and deletion removes selected positions. Test the replay on empty and single-frame recordings as well as a full one. Those short cases quickly expose an explicit minus one that accidentally excludes the very frame you intended to keep.'],'c':['key','Separate selection from the operation applied to it.'],'note':'frames[4::-1]','m':['key','positions','operation'],'on':['key','slots'],'o':{'mem':{'l':'Replay rules','c':['key','positions','operation'],'hl':[1]}},'f':[['key','slots','good','select'],['slots','result','good','apply']],'table':[['List operation','Rule'],['Read','Copy references'],['Assign step 1','May resize'],['Assign other step','Match count'],['Delete','Remove selected slots']]}
  ],
  code: { title: 'PYTHON', name: 'replay.py', src: `class Player:
    def __init__(self, frames):
        self.frames = frames

    def __getitem__(self, key):
        if isinstance(key, slice):
            print(list(range(*key.indices(len(self.frames)))))
        return self.frames[key]

frames = list("ABCDE")
player = Player(frames)
print(player[4:-1:-1])
print(player[::-1])
frames[::2] = "XYZ"
del frames[1::2]
print(player[:])`, out: `[]
[]
[4, 3, 2, 1, 0]
['E', 'D', 'C', 'B', 'A']
[0, 1, 2]
['X', 'Y', 'Z']` },
  quiz: [
    ['Which stop includes zero on a backward pass?', ['Omitted','Zero','Explicit -1'],0,'The default boundary falls before zero.'],
    ['Which edit inserts at i?', ['a[i] = x','a[i:i] = [x]','del a[i]'],1,'The cut has zero width.'],
    ['What does a[::2] pass to the read hook?', ['Two integers','A range','A slice'],2,'The colon syntax constructs one key.'],
  ],
  cheat: ['Stop is exclusive.', 'An omitted reverse stop lies before zero.', 'Use `range(*s.indices(n))` for positions.', 'List reads copy references.', 'Only step 1 permits resizing by assignment.', 'Use `del a[::2]` for scattered removal.'],
}),
'tuples-namedtuples': lesson({
  min: 28,
  learn: ['Explain why a coordinate pair works as a key', 'Trace a failed tuple assignment', 'Unpack a route with a starred target', 'Replace positional fields with names', 'Choose equality rules for delivery records', 'Spot constant folding in a benchmark'],
  met: ['Input', 'Operation', 'Result'],
  boxes: [['pair', 'Coordinates', 'globe', 'latitude, longitude'], ['slots', 'Tuple', 'layers', 'fixed positions'], ['parcels', 'Parcels', 'doc', 'parcel numbers'], ['stops', 'Stop lookup', 'db', 'location keys']],
  extra: { mem: { k: 'chips', x: 500, y: 300, w: 800, l: 'STOPS', c: [] } },
  steps: [
    { tag: 'SETUP', n: 'Stop lookup', h: 'Why can a tuple be a key when a list cannot?',
      p: ['A delivery app keeps two stops in a dictionary called `stops`. The key `(51.5, -0.1)` maps to `"Depot"` and `(51.6, -0.2)` maps to `"Bakery"`. The driver’s phone sends the bakery coordinates as a list. Looking up that list raises `TypeError`. Convert the same two numbers with `tuple(coords)` and the lookup finds the bakery. Why does the list fail before Python can even compare its numbers with the bakery’s coordinates?',
          'The dictionary starts its search with the **hash** of the coordinate pair. Equal pairs must have equal hashes, and each key’s hash must stay stable throughout its lifetime. If the phone could insert a list and then edit its latitude, a hash based on its contents could change. Python makes lists unhashable. The tuple of two floats has a stable hash, so the phone can build a fresh pair and retrieve the bakery without holding the original key.'],
      c: ['key', 'The phone needs a hashable pair equal to the stored coordinates.'], on: ['pair', 'stops'], o: { mem: { l: 'Stop lookup', c: ['(51.6, -0.2)', 'Bakery', 'Depot'], hl: [0, 1] } },
      f: [['pair', 'stops', 'good', 'same key']], note: 'stops[tuple(coords)]', m: ['2 floats', 'key lookup', 'Bakery'] },
    { tag: 'THEORY', n: 'Fixed slots', h: 'Where does CPython keep the two references?',
      p: ['In CPython, picture the depot tuple as a header followed by a **fixed row of references**. The first slot points to the latitude object. The next points to the longitude object. Both slots live inside the tuple’s own allocation. There is no separate array to follow and no spare position for a third coordinate. The two float objects themselves live outside that row.',
          'A CPython list of the same coordinates holds a pointer to a separate array. That array can have room beyond the current length, so an append may fit without moving it. Both containers can locate longitude directly by index. Only the list can grow to include altitude. Python guarantees that the tuple keeps its length and its items. Another Python implementation can provide those guarantees with a different layout.'],
      c: ['key', 'CPython stores the references for a coordinate tuple in the tuple itself.'], on: ['slots'], o: { mem: { l: 'Tuple storage', c: ['header', '0: lat', '1: lon'], hl: [1, 2] } },
      f: [['slots', 'mem', 'good', '2 slots']], note: 'depot = (lat, lon)', m: ['2 values', 'inline slots', '0 spare'] },
    { tag: 'CONCEPT', n: 'One stop', h: 'A route with one stop needs a comma',
      p: ['The route builder returns a tuple of stop numbers. In a return expression, `(1)` groups the integer and `(1,)` packs it into a tuple of length one. The **comma** does the packing. For a route with two stops, `return 1, 2` works without parentheses. The empty route is the exception. Write `()` because there is no first stop number to put before a comma.',
          'The depot is already a pair, so a missing comma can escape a test that checks only the return type. A function that returns `(depot)` hands its caller the coordinates themselves. A loop over that result visits two floats. With `return (depot,)`, the loop visits one stop and can unpack both coordinates from it. Check that the first item of a one-stop route equals `depot`.'],
      c: ['tip', 'Use `(depot,)` to put a coordinate pair inside a one-stop route.'], on: ['pair', 'slots'], o: { mem: { l: 'Route length', c: ['() empty', '(depot,) one', 'depot, bakery two'], hl: [1] } },
      f: [['pair', 'slots', 'good', 'one item']], note: 'route = (depot,)', m: ['1 pair', 'pack', '1 stop'] },
    { tag: 'THEORY', n: 'Shared manifest', h: 'A fixed slot can point to a growing list',
      p: ['At the depot, the dispatcher starts a list of parcel numbers with `parcels = [1]`. The app pairs it with the coordinates in `manifest = (depot, parcels)`. Tuple immutability fixes which object occupies each position. Python rejects `manifest[1] = []` with `TypeError` because the assignment would redirect the second slot. Calling `manifest[1].append(2)` reads that slot and asks the list itself to add a parcel. The tuple still points to the original list.',
          'An invoice saved as `saved = manifest` now shows two parcels even if the driver signed for just one. Check `saved[1] is parcels` to see why. For a record of the numbers at signing time, build `(depot, tuple(parcels))` before the next scan. The inner tuple keeps the numbers in scan order, including repeats. If each entry were an editable parcel record, that conversion would still share those records.'],
      c: ['key', 'Freezing the manifest’s positions leaves the parcel list editable.'], on: ['slots', 'parcels'], o: { mem: { l: 'After the scan', c: ['0: depot', '1: parcels', '[1, 2]'], hl: [1, 2] } },
      f: [['slots', 'parcels', 'good', 'same list']], note: 'manifest[1].append(2)', m: ['1 parcel', 'append', '2 parcels'] },
    { tag: 'PROBLEM', n: 'Failed assignment', h: 'Why did parcel 2 survive a TypeError?',
      p: ['Keep just the parcel field in `t = ([1],)`. The scanner runs `t[0] += [2]`. First Python evaluates the target once and retrieves the list at index zero. It then evaluates the right side to get a second list, `[2]`. For the addition, Python calls the first list’s `__iadd__` method. That method extends the first list in place and returns it. Before Python tries to store the result, the scanner’s list already reads `[1, 2]`.',
          'Augmented assignment still has to store the result back into `t[0]`. The tuple rejects that write with `TypeError`, even though the result is the very list already in the slot. Python does not undo the extension. One retry leaves the scanner with `[1, 2, 2]`. If the intent is to add a batch to the existing list, `t[0].extend([2])` performs the edit without assigning to the tuple.'],
      c: ['warn', 'Retrying the failed `+=` can duplicate a scan.'], on: ['parcels'], bad: ['slots'], o: { mem: { l: 'Augmented assignment', c: ['read [1]', 'extend [1, 2]', 'store fails'], hl: [1, 2] } },
      f: [['parcels', 'slots', 'bad', 'write back']], note: 't[0] += [2]', m: ['[1]', 'in-place add', 'TypeError'] },
    { tag: 'CONCEPT', n: 'Composite keys', h: 'One list can disqualify the whole key',
      p: ['The dispatcher now wants to look up a trip by location and parcel numbers. Hashing a tuple requires a hash for **every element**. With `(depot, [1, 2])`, the coordinate pair hashes successfully, but the parcel list raises `TypeError`. Nesting the list inside another tuple only moves the failure one level deeper. With integer parcel numbers, `(depot, tuple(parcels))` gives the dictionary a usable key. A set of completed trips also needs each trip key to be hashable.',
          'In `trips[depot, (1, 2)]`, the comma inside the brackets builds one key with two parts. A scan in the opposite order produces a different key because `(2, 1)` differs from `(1, 2)`. For a separate lookup by handling tags such as “cold” and “fragile”, only membership matters. Use `frozenset(tags)` with string tags. Applying that conversion to a scan history would discard both order and duplicate scans.'],
      c: ['tip', 'Use `hash(key)` to test the complete trip key, including nested fields.'], on: ['slots', 'stops'], o: { mem: { l: 'Trip key', c: ['depot', '(1, 2)', 'hashable pair'], hl: [0, 1] } },
      f: [['slots', 'stops', 'good', 'nested key']], note: 'trips[depot, (1, 2)]', m: ['2 tuples', 'hash fields', '1 key'] },
    { tag: 'CONCEPT', n: 'Route unpacking', h: 'Which stops go into the starred target?',
      p: ['The dispatcher packs the endpoints with `route = depot, bakery`. Unpacking with `start, end = route` binds one name per stop. Asking for a third name in `start, via, end = route` raises `ValueError` because the pair runs out of stops. For the return trip, `start, end = end, start` swaps the names. Python reads both old values before assigning either target, so the original depot becomes the destination.',
          'When the bakery run includes extra stops, unpack it with `start, *via, end = route`. Python reserves a stop at each end and gathers the middle stops into a new **list**, even when the route is a tuple. On the direct run, `via` is `[]`. On a one-stop route the assignment raises `ValueError` because both endpoints are required. The star allows zero intermediate stops, but it cannot supply a missing destination.'],
      c: ['key', 'A starred target collects the stops left over after the required positions are filled.'], on: ['slots'], o: { mem: { l: 'Direct route', c: ['start: depot', 'via: []', 'end: bakery'], hl: [1] } },
      f: [['slots', 'mem', 'good', 'unpack']], note: 'start, *via, end = route', m: ['2 stops', 'reserve ends', 'empty list'] },
    { tag: 'PROBLEM', n: 'Swapped fields', h: 'Does `stop[2]` count parcels or minutes?',
      p: ['The route planner now receives `stop = (51.5, -0.1, 3, 12)`. The depot has three parcels and needs twelve minutes for unloading. A developer reads `stop[2]` as the duration and `stop[3]` as the parcel count. Both values are positive integers. The planner books three minutes and prints twelve labels without raising an exception. A test with five parcels and five minutes would pass with either interpretation.',
          'The bakery needs only two minutes, yet `sorted(stops_to_visit)` puts the depot first. Python compares tuples from left to right. The latitudes decide the order because `51.5 < 51.6`. Python never compares the durations, even if one is `None`. If the depot’s bare coordinate pair also appears in the input, it sorts ahead of the full depot row because the shorter tuple comes first when all shared positions match. For numeric durations, `key=lambda stop: stop[3]` works only while minutes stay in that position.'],
      c: ['warn', 'Use different counts and durations in tests so a field swap changes the answer.'], on: ['pair'], bad: ['slots'], o: { mem: { l: 'Depot booking', c: ['2: 3 parcels', '3: 12 minutes', 'booked 3 minutes'], hl: [0, 2] } },
      f: [['slots', 'mem', 'bad', 'wrong index']], note: 'minutes = stop[2]', m: ['4 fields', 'read slot 2', '9 min short'] },
    { tag: 'SOLUTION', n: 'Named stops', h: 'Give the planner a `stop.minutes` field',
      p: ['In `records.py`, `class Stop(NamedTuple)` uses `typing.NamedTuple` to give each position a name and a type annotation. Pass `parcels=3` and `minutes=12` by name. The planner can now sort by `key=lambda stop: stop.minutes`. The `location()` method returns just the coordinate key. The final fields default to one parcel and five minutes. Annotations help a type checker, but the constructor will still accept `minutes="12"` and keep the string. Parse incoming times before construction.',
          'For a longer visit, `stop._replace(minutes=15)` creates a new stop and shares the untouched field values. An exporter reads column names from `Stop._fields`. The dictionary from `stop._asdict()` follows that order. Both `_replace` and `_asdict` are shallow, so a list in an unchanged field would remain shared. The `collections.namedtuple` factory also builds a tuple subclass. With `defaults=(1, 5)`, the last two fields get those defaults in order. Calling the parcel field `count` in either form would hide the inherited `count()` method.'],
      c: ['tip', 'Read `stop.minutes` when scheduling and call `stop.location()` when looking up the depot.'], on: ['pair', 'slots'], o: { mem: { l: 'Stop fields', c: ['lat, lon', 'parcels=3', 'minutes=12'], hl: [2] } },
      f: [['slots', 'mem', 'good', 'by name']], note: 'later = stop._replace(minutes=15)', m: ['12 minutes', '_replace', '15 minutes'] },
    { tag: 'THEORY', n: 'Tuple compatibility', h: 'Names leave tuple equality and unpacking intact',
      p: ['A partner sends `row = (51.5, -0.1, 3, 12)`. The call `Stop._make(row)` takes an iterable and requires exactly four values. The resulting stop equals `row` and has the same hash. Tuple equality compares values by position and ignores field names. Even a different named tuple class for pickups would compare equal with those four values. A set of pickups and deliveries could silently lose a visit.',
          'Now consider an older version of `Stop` with only `lat` and `lon`. The driver’s app could unpack each record with `lat, lon = stop`. Adding `parcels` with a default of one keeps `Stop(51.5, -0.1)` valid, but every new instance now yields three values. The old unpacking statement raises `ValueError`. Unpacking `stop.location()` instead lets the driver’s app keep receiving two numbers as more fields join the record.'],
      c: ['warn', 'A default can keep an old constructor call working while breaking its caller’s unpacking.'], on: ['pair'], bad: ['slots'], o: { mem: { l: 'Adding parcels', c: ['lat', 'lon', 'parcels=1'], hl: [2] } },
      f: [['slots', 'mem', 'bad', '3 fields']], note: 'lat, lon = stop', m: ['3 fields', 'unpack 2', 'ValueError'] },
    { tag: 'TRADE-OFF', n: 'Record choices', h: 'Should a delivery equal its export row?',
      p: ['The dispatcher wants a delivery and a pickup to survive as separate entries even when all their values match. Give them distinct classes with `@dataclass(frozen=True, slots=True)`. By default, generated equality compares fields only between instances of the same concrete class. In `records.py`, a `Delivery` and the plain export row remain separate set members. The `Stop` named tuple and that row account for just one member between them.',
          'On `Delivery`, `frozen=True` blocks ordinary field assignment. A parcel list stored in a field could still grow. The `slots=True` option gives this class fixed attribute storage without a per-instance dictionary. Neither option supplies tuple unpacking. A scheduler can read `delivery.minutes` and the class can reject negative durations in a custom `__post_init__` method. For a partner feed with optional keys that vary per visit, a dictionary can preserve extra fields until the app knows how to interpret them.'],
      c: ['key', 'Use a named tuple when matching the exported row is part of the delivery API.'], on: ['slots', 'stops'], o: { mem: { l: 'Set membership', c: ['Stop equals row', 'Delivery distinct', '2 entries'], hl: [2] } },
      f: [['slots', 'mem', 'good', 'compare']], note: 'len({stop, row, Delivery(*row)})', m: ['3 objects', 'set', '2 entries'],
      table: [['Form', 'Use in the delivery app', 'What callers rely on'], ['Plain tuple', 'Coordinate key', 'Two values in a fixed order'], ['NamedTuple', 'Stop shared with a row reader', 'Names and positional unpacking'], ['Frozen slotted dataclass', 'Delivery distinct from pickup', 'Attributes and same-class equality'], ['dict', 'Partner feed with optional fields', 'Keys can appear or change']] },
    { tag: 'INTERVIEW', n: 'Tuple speed', h: 'Are tuples faster than lists?',
      p: ['A benchmark repeatedly evaluates `(51.5, -0.1)` and `[51.5, -0.1]`. CPython 3.14 can fold the literal pair into a constant when compiling the code. Each evaluation then loads the same tuple. The list expression must produce a fresh list because a caller could edit the previous one. A large timing gap here says little about the cost of packing two coordinates that just arrived from a driver’s phone.',
          'For a fairer construction test, pass `lat` and `lon` into a function and return `(lat, lon)` or `[lat, lon]`. CPython can build the tuple and its slots in one allocation. A nonempty list has separate storage for its slots. Both support constant-time indexing, and Python promises no universal speed advantage. In a full route import, parsing the coordinates may cost more than packing them. Keep each pair in a tuple and append it to a list as the route grows.'],
      c: ['tip', 'Check for `LOAD_CONST` versus `BUILD_TUPLE` with `dis` before interpreting a CPython timing.'], on: ['pair', 'slots'], o: { mem: { l: 'CPython 3.14', c: ['literal: LOAD_CONST', 'variables: BUILD_TUPLE'], hl: [1] } },
      f: [['pair', 'slots', 'good', 'runtime pair']], note: 'return (lat, lon)', m: ['2 arguments', 'build tuple', '1 block'] },
    { tag: 'RECAP', n: 'Delivery rules', h: 'Which parts of a stop belong in the key?',
      p: ['The depot calls to extend unloading from twelve minutes to fifteen. If the app keyed its directions by the whole `Stop`, the revised record would miss the old entry. Its fourth value changed. Key directions by `stop.location()` and the revised visit finds the same depot. Keep the full record for the schedule, where treating the old and new durations as equal would hide the delay.',
          'A dispatch test can check that `directions[later.location()]` still finds the depot route saved under `stop.location()`. Check the schedule separately with `later.minutes - stop.minutes == 3`. Finally, send the revised coordinates to the driver’s app and unpack them with `lat, lon = later.location()`. The route should still start at latitude `51.5`. Passing the whole named tuple there would raise `ValueError` even though its first two fields are exactly the numbers the driver needs.'],
      c: ['key', 'Use the coordinates to identify the place and the named fields to describe the visit.'], on: ['pair', 'stops'], o: { mem: { l: 'Revised visit', c: ['12 min', '15 min', 'same depot'], hl: [2] } },
      f: [['pair', 'stops', 'good', 'same place']], note: 'directions[later.location()]', m: ['2 visits', 'location key', '1 depot'],
      table: [['Operation', 'Rule'], ['Pack one stop', 'Include the trailing comma in `(depot,)`.'], ['Edit a parcel list', 'The tuple fixes the reference. The list can change.'], ['Use `+=` on a slot', 'An in-place edit can survive a failed store.'], ['Hash a key', 'Every element must be hashable.'], ['Unpack a route', 'Required positions must fit. A star collects a list.'], ['Compare named tuples', 'Values and order count. Field names do not.'], ['Add a defaulted field', 'Check callers that unpack a fixed number of values.'], ['Time pair creation', 'Use runtime coordinates to avoid constant folding.']] },
  ],
  code: { title: 'PYTHON', name: 'stops.py', src: `depot = (51.5, -0.1)
bakery = (51.6, -0.2)
stops = {depot: "Depot", bakery: "Bakery"}

lat, lon = depot
print(stops[lat, lon])
coords = [51.6, -0.2]
print(stops[tuple(coords)])

t = ([1],)
parcels = t[0]
try:
    t[0] += [2]
except TypeError as error:
    print(type(error).__name__, error)
print(t)
print(t[0] is parcels)

try:
    stops[t] = "Depot"
except TypeError as error:
    print(type(error).__name__, error)`, out: `Depot
Bakery
TypeError 'tuple' object does not support item assignment
([1, 2],)
True
TypeError cannot use 'tuple' as a dict key (unhashable type: 'list')
` },
  codes: [{ title: 'PYTHON', name: 'records.py', src: `from dataclasses import dataclass
from typing import NamedTuple

class Stop(NamedTuple):
    lat: float
    lon: float
    parcels: int = 1
    minutes: int = 5

    def location(self):
        return self.lat, self.lon

@dataclass(frozen=True, slots=True)
class Delivery:
    lat: float
    lon: float
    parcels: int = 1
    minutes: int = 5

original = Stop(lat=51.5, lon=-0.1)
stop = original._replace(parcels=3, minutes=12)
print(original.parcels, stop.parcels)
print(stop.location())
print(Stop._fields)
print(stop._asdict())

row = (51.5, -0.1, 3, 12)
print(Stop._make(row) == row)
print(Delivery(*row) == row)
print(len({stop, row, Delivery(*row)}))`, out: `1 3
(51.5, -0.1)
('lat', 'lon', 'parcels', 'minutes')
{'lat': 51.5, 'lon': -0.1, 'parcels': 3, 'minutes': 12}
True
False
2
` }],
  quiz: [
    ['Which route makes `for lat, lon in route` visit the depot exactly once?', ['`(depot)`', '`(depot,)`', '`tuple(depot)`'], 1, 'The trailing comma wraps the entire coordinate pair in one outer slot.'],
    ['The scanner retries `t[0] += [2]` once after the first failure. Starting with `t = ([1],)`, what does the list contain after both attempts?', ['`[1]`', '`[1, 2]`', '`[1, 2, 2]`'], 2, 'Each attempt extends the list before the tuple rejects the store.'],
    ['A twelve-minute stop becomes `later = stop._replace(minutes=15)`. Which comparison is true?', ['`stop.location() == later.location()`', '`stop == later`', '`tuple(stop) == tuple(later)`'], 0, 'Only the location pair leaves the revised duration out of the key.'],
  ],
  cheat: ['`(depot,)` contains one coordinate pair.', 'A tuple fixes its slots. Nested lists can still change.', 'List `+=` mutates before the tuple rejects assignment.', 'A tuple key needs hashable elements throughout.', '`start, *via, end` collects a list in `via`.', '`_replace` returns a revised record. `_asdict` is shallow.', 'Named tuples compare by position and unpack every field.', 'Generated dataclass equality requires the same concrete class.'],
}),
};
