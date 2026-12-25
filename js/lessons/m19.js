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
'dict-internals': lesson({
  min: 28,
  learn: ['Trace a ticket lookup through two tables', 'Explain collisions and deleted slots', 'Diagnose a changing hash', 'Predict queue order after edits', 'Separate average lookup from worst case'],
  met: ['Input', 'Operation', 'Result'],
  boxes: [['key', 'Ticket number', 'search', 'lookup key'], ['index', 'Index', 'layers', 'probe slots'], ['entries', 'Entries', 'db', 'arrival order'], ['values', 'Ticket', 'doc', 'status and owner']],
  extra: { mem: { k: 'chips', x: 500, y: 300, w: 800, l: 'TICKETS', c: [] } },
  steps: [
    { tag: 'SETUP', n: 'Ticket search', h: 'How does the desk find one ticket in a million?',
      p: ['An agent types ticket number 18 while a customer waits on the phone. The help desk has a million open tickets. A loop over the records could read nearly a million numbers before it found a match. Instead the desk builds `tickets` once, with each ticket number as a key and its history as the value. What work does `tickets[18]` actually do when the call comes in?',
          'Python uses the number’s hash to start a search for a matching key. Once the dictionary finds 18, it returns the stored history by reference. The history can be a long list of replies because only the key needs to be hashable. Searching for a phrase buried in those replies is a different request. An index by ticket number gives the desk no shortcut to that phrase.'],
      c: ['key', 'Index tickets by the field the caller supplies.'], on: ['key'], o: { mem: { l: 'Ticket search', c: ['18', '1 million tickets', 'one history'], hl: [0, 2] } },
      f: [['key', 'mem', 'good', 'lookup']], note: 'history = tickets[18]', m: ['ticket 18', 'lookup', 'history'] },
    { tag: 'THEORY', n: 'Two tables', h: 'Where does CPython keep the ticket history?',
      p: ['Take a small copy of the desk’s records and insert tickets 10, 18 and 7 in that order. For these integer keys, CPython uses a **combined dictionary** with two parts. A sparse index table contains small integers or special markers. A second, denser array holds the entries. Each entry here stores the key’s hash, a reference to the ticket number and a reference to its value.',
          'Number the entries from zero. Ticket 18 occupies entry 1, so an index slot holding 1 directs the search to that entry. It would be a mistake to open ticket 1 on the strength of that slot. A small table can use a narrow integer for each index, including the many vacant positions. Reserving room for a complete ticket entry at every vacant position would waste memory.'],
      c: ['key', 'An occupied index slot names an entry in the dense array.'], on: ['index'], o: { mem: { l: 'Two tables', c: ['index holds 1', 'entry 1', 'ticket 18'], hl: [0, 1] } },
      f: [['index', 'mem', 'good', 'follow index']], note: 'tickets = {10: "open", 18: "waiting", 7: "new"}', m: ['slot', 'follow index', 'entry 1'] },
    { tag: 'CONCEPT', n: 'First slot', h: 'Which bits of ticket 18 select its starting slot?',
      p: ['For the three tickets in `tickets.py`, use an index table with eight slots numbered zero through seven. CPython uses a power of two for the table size. Subtracting one gives a mask of seven, or `111` in binary. The expression `hash(number) & 7` keeps the lowest three bits of the hash. For the small positive integers on the desk, the hash equals the ticket number itself.',
          'Ticket 10 ends in binary `010`, so its first slot is 2. Ticket 18 also ends in `010` and starts at 2. Ticket 7 starts at 7. These are starting positions in this particular table. Reading slot 2 as the final address of both histories would leave nowhere to put the second one. Ticket 18 needs another slot if 10 already occupies slot 2.'],
      c: ['tip', 'The mask depends on the table size, even when the ticket number stays fixed.'], on: ['index'], o: { mem: { l: 'First slot', c: ['10 starts at 2', '18 starts at 2', '7 starts at 7'], hl: [0, 1] } },
      f: [['index', 'mem', 'good', 'mask']], note: 'hash(18) & 7', m: ['8 slots', 'mask', 'slot 2'],
      table: [['Ticket', 'Low three bits', 'First slot'], ['10', '010', '2'], ['18', '010', '2'], ['7', '111', '7']] },
    { tag: 'CONCEPT', n: 'Collision probes', h: 'How can two tickets start at slot 2?',
      p: ['Insert ticket 10 first. When 18 reaches slot 2, the index leads to an entry whose stored hash is 10. That rules out a match for hash 18 without calling `==`. CPython follows a sequence of **probes** to other slots in the same table. This is open addressing. More bits of the hash influence later probes, so two searches that start together can take different paths.',
          'Now give two distinct ticket objects the same full hash. The hash can no longer tell them apart. CPython can accept the identical key immediately with an `is` check. For different objects it compares hashes before trying `==`. If the objects compare unequal, probing continues. Returning the first history with a matching hash would let one customer read another customer’s replies.'],
      c: ['key', 'Matching hashes allow a comparison between distinct keys and never prove equality.'], on: ['index'], o: { mem: { l: 'Collision probes', c: ['slot 2', 'hash 10 differs', 'probe again'], hl: [1, 2] } },
      f: [['index', 'mem', 'good', 'probe']], note: 'tickets[18] = "waiting"', m: ['ticket 18', 'probe', 'new entry'] },
    { tag: 'THEORY', n: 'Equal keys', h: 'Why do three assignments leave one ticket?',
      p: ['A form sends ticket number `1`. A broken importer later sends `True` as the number, and a spreadsheet sends `1.0`. In Python those three values compare equal. Equal hashable keys must have equal hashes, so all three searches can reach the same entry. Each assignment replaces the previous status. The desk ends up with one ticket carrying the status from the spreadsheet.',
          'Sharing a hash alone would never force the desk to merge two tickets. A custom key class could return the same hash for every ticket and still distinguish numbers through equality. The desk would have to compare more ticket numbers on each search. The numeric mix-up is more serious because Python has every reason to combine those records. If the form accepts only ordinary integers, check `type(number) is int` before insertion. An `isinstance(number, int)` check also admits booleans.'],
      c: ['warn', 'Validate the identifier before a Boolean overwrites ticket 1.'], on: ['key'], o: { mem: { l: 'Equal keys', c: ['1', 'True', '1.0', 'one entry'], hl: [3] } },
      f: [['key', 'mem', 'good', 'compare']], note: 'tickets[True] = "seen"', m: ['3 inputs', 'compare', '1 entry'] },
    { tag: 'PROBLEM', n: 'Missing key', h: 'A ticket appears in a loop but lookup misses it',
      p: ['In `keys.py`, the desk tries a `TicketKey` object whose `__hash__` and `__eq__` both read its editable `number` attribute. The desk inserts the object with number 10 into an empty dictionary. The stored hash is 10. An agent corrects the number to 11 on that same object. Python receives no dictionary operation that would move the entry to a new probe path.',
          'With eight slots, the new search begins at slot 3. In this example that slot is unused, so `tickets.get(key, "missing")` returns `"missing"`. Iteration still finds the object and displays 11. A changed hash can cause a miss even with the original object in hand. Keep the number itself as the key and edit the status in the value. Both hash and equality must stay stable while a key is stored.'],
      c: ['warn', 'Editing the object cannot tell its dictionary to rebuild the index.'], bad: ['key'], o: { mem: { l: 'Missing key', c: ['stored hash 10', 'current hash 11', 'lookup misses'], hl: [1, 2] } },
      f: [['key', 'mem', 'bad', 'renumber']], note: 'key.number = 11', m: ['key 10', 'renumber', 'miss'] },
    { tag: 'CONCEPT', n: 'Deleted slots', h: 'Why does closing ticket 10 leave a marker?',
      p: ['Return to the integer keys. Ticket 10 took slot 2 and ticket 18 had to probe farther. The agent deletes 10. If CPython marked slot 2 as never used, the next search for 18 would stop right there. An unused slot means the insertion would have had room to finish at that point. Ticket 18 would seem to vanish even though the agent never touched it.',
          'In this combined table, deletion leaves a **dummy** marker in the index. A lookup skips that marker and keeps probing until it finds the requested ticket or a genuinely unused slot. The marker carries no closed ticket history. The desk can still retrieve 18, and `len(tickets)` counts only the surviving tickets. Counting all the positions that a probe must cross would overstate the number of customers waiting.'],
      c: ['key', 'An unused slot ends a miss while a deleted slot keeps the search alive.'], on: ['index'], o: { mem: { l: 'Deleted slots', c: ['slot 2: dummy', 'keep probing', '18 found'], hl: [0, 2] } },
      f: [['index', 'mem', 'good', 'delete']], note: 'del tickets[10]', m: ['ticket 10', 'delete', '18 survives'] },
    { tag: 'THEORY', n: 'Growing index', h: 'Why does one new ticket sometimes cost more?',
      p: ['During a service outage, hundreds of new tickets arrive. CPython leaves some index slots unused so an unsuccessful probe can finish. When the space available for new entries runs out, adding a key can trigger a rebuild. During ordinary growth CPython allocates a larger table and places the surviving entries under the new mask. It preserves their insertion order and can drop old deletion markers along the way.',
          'With sixteen slots the mask is 15. Now `10 & 15` gives 10 while `18 & 15` gives 2. Copying the old index unchanged would send a search for 10 to the wrong place. Rebuilding takes linear work under ordinary hashing assumptions. Geometric growth spreads that work across many arrivals, giving an amortized constant cost per ticket under those assumptions. A request that triggers the rebuild can still take much longer than its neighbors.'],
      c: ['key', 'Growth changes the mask, so CPython rebuilds the index for the new size.'], on: ['index'], o: { mem: { l: 'Growing index', c: ['8 slots', '16 slots', 'new mask 15'], hl: [1, 2] } },
      f: [['index', 'mem', 'good', 'remask']], note: 'hash(10) & 15', m: ['ticket 10', 'remask', 'slot 10'] },
    { tag: 'CONCEPT', n: 'Queue order', h: 'Does assigning an agent move a ticket?',
      p: ['After closing 10, the queue contains 18 followed by 7. Assigning a new status to 18 leaves it first. Python guarantees insertion order for ordinary dictionaries from 3.7 onward. The desk can use `tickets[18] = tickets.pop(18)` to remove 18 and insert it again at the end. Now `popitem()` would remove and return the pair for 18 because it was inserted last among the surviving tickets.',
          'Since Python 3.8, `reversed(tickets)` visits the newest surviving insertion first without removing anything. Comparing two queues with `==` checks the associations alone, so a queue with the wrong arrival order can still pass. Compare `list(tickets)` with the expected sequence of numbers. When importing a log, `list(dict.fromkeys(numbers))` keeps each number’s first appearance, while `{n: i for i, n in enumerate(numbers)}` records its last position as the value.'],
      c: ['tip', 'A status update preserves the ticket’s place until you remove and reinsert its key.'], on: ['entries'], o: { mem: { l: 'Queue order', c: ['18, 7', 'update: 18, 7', 'reopen: 7, 18'], hl: [2] } },
      f: [['entries', 'mem', 'good', 'reinsert']], note: 'tickets[18] = tickets.pop(18)', m: ['first', 'reinsert', 'last'] },
    { tag: 'PROBLEM', n: 'Interrupted scan', h: 'Why did the cleanup loop stop after one closure?',
      p: ['In `tickets.py` a cleanup loop starts with tickets 7 and 1. It takes the first key and deletes it from the dictionary it is traversing. Deleting ticket 7 succeeds. When the iterator asks for another key, CPython sees that the number of entries differs from the count at the start. It raises `RuntimeError`. Catching the exception leaves ticket 1 waiting for a cleanup that never reaches it.',
          'If the job only marks tickets closed, assigning a new value to each existing number leaves the key sequence intact. For actual removal, take a snapshot with `list(tickets)` before deleting anything. The loop then advances through that separate list. Removing a ticket and inserting a replacement to keep the count constant is unreliable. A live iterator may miss a key or report a change even when the final size matches.'],
      c: ['warn', 'A failed iteration can leave a partially cleared queue.'], bad: ['entries'], o: { mem: { l: 'Interrupted scan', c: ['7 removed', 'next request', 'RuntimeError'], hl: [0, 2] } },
      f: [['entries', 'mem', 'bad', 'delete']], note: 'del tickets[number]', m: ['2 tickets', 'delete', '1 left'] },
    { tag: 'THEORY', n: 'Shared names', h: 'What can a million ticket objects share?',
      p: ['The desk now stores a `Ticket` instance as each value. Every instance gets attributes named `number`, `status` and `owner`. Repeating an entire lookup table for those same names on every ticket would be costly. CPython can use a **split dictionary** for compatible instances of one class. They share the layout that maps attribute names to positions, and each instance has storage for its own attribute values.',
          'Suppose the shared layout assigns `owner` position two. Reading `first.owner` uses the first ticket’s value at that position. Assigning `second.owner` changes the second ticket’s value there. An agent can reassign one ticket without transferring the other. Seeing two different owners proves that the assignments are independent. It cannot prove that CPython shared the keys, since separate dictionaries could produce exactly the same observations.'],
      c: ['key', 'CPython can share the positions of attribute names while keeping owners per ticket.'], on: ['values'], o: { mem: { l: 'Shared names', c: ['owner position 2', 'first: Jo', 'second: Sam'], hl: [1, 2] } },
      f: [['values', 'mem', 'good', 'share names']], note: 'second.owner = "Sam"', m: ['2 instances', 'share names', '2 owners'] },
    { tag: 'INTERVIEW', n: 'Lookup cost', h: 'Is dict lookup O(1)?',
      p: ['For the desk’s ordinary integer keys, an **expected O(1)** lookup is a reasonable estimate. Computing a hash and comparing two ticket numbers are cheap at this scale. With well distributed hashes and enough unused slots, a search usually checks only a few candidates as the ticket count grows. Opening the resulting history and formatting all its replies costs extra time that depends on the history length.',
          'Consider a ticket wrapper whose `__hash__` always returns 5. A search for a missing ticket can encounter every stored wrapper and test equality each time. With `n` such keys and constant cost per comparison, that miss can take `O(n)` time. If `__eq__` also compares entire transcripts, count the text it reads. Even a search that reaches just one candidate can spend most of its time inside that comparison.'],
      c: ['tip', 'State the cost of hashing and equality alongside the expected probe count.'], on: ['key'], o: { mem: { l: 'Lookup cost', c: ['hash 5', 'many candidates', 'linear miss'], hl: [1, 2] } },
      f: [['key', 'mem', 'good', 'compare']], note: 'missing in tickets', m: ['n collisions', 'compare', 'O(n) miss'] },
    { tag: 'RECAP', n: 'Desk audit', h: 'Can the desk find every ticket in its queue?',
      p: ['A shift supervisor sees ticket 18 in the handover report but cannot open it. First check whether the report lists the live keys or an earlier snapshot. For a live dictionary, a key whose number changed after insertion can still appear during iteration. Closing a neighboring ticket with the same starting slot should leave 18 reachable because the probe continues past the deletion marker.',
          'The supervisor also needs the queue in arrival order. Test retrieval by number and the order of `list(tickets)` separately. A worker that pops and reinserts every reassigned ticket can pass a check of all the histories while quietly moving older complaints to the back. The index may change during a rebuild, but that alone cannot explain a change in the order of the handover report.'],
      c: ['key', 'An audit of the help desk needs both key lookup and an ordered queue check.'], on: ['entries'], o: { mem: { l: 'Desk audit', c: ['lookup 18', 'read queue', 'check arrival order'], hl: [0, 1] } },
      f: [['entries', 'mem', 'good', 'iterate']], note: 'list(tickets)', m: ['handover', 'iterate', 'arrival order'],
      table: [['Desk operation', 'Rule'], ['Find a number', 'Start from its hash and confirm a matching key.'], ['Resolve a collision', 'Probe other index slots.'], ['Close a ticket', 'Search past a dummy marker.'], ['Grow the table', 'Rebuild the index and preserve order.'], ['Change status', 'The key keeps its place.'], ['Delete during a scan', 'Snapshot the keys first.'], ['Estimate lookup', 'Expected O(1) with cheap, well distributed keys. Worst case O(n) probes.']] },
  ],
  code: { title: 'PYTHON', name: 'tickets.py', src: `tickets = {10: "open", 18: "waiting", 7: "new"}
print([hash(n) & 7 for n in tickets])
del tickets[10]
print(tickets[18])

tickets[18] = "assigned"
print(list(tickets))
tickets[18] = tickets.pop(18)
print(list(tickets))
print(tickets.popitem())

tickets[1] = "new"
tickets[True] = "seen"
tickets[1.0] = "closed"
print(list(tickets.items()))

try:
    for number in tickets:
        del tickets[number]
except RuntimeError as error:
    print(error)
print(list(tickets))`, out: `[2, 2, 7]
waiting
[18, 7]
[7, 18]
(18, 'assigned')
[(7, 'new'), (1, 'closed')]
dictionary changed size during iteration
[1]
` },
  codes: [{ title: 'PYTHON', name: 'keys.py', src: `class TicketKey:
    def __init__(self, number):
        self.number = number

    def __hash__(self):
        return hash(self.number)

    def __eq__(self, other):
        if not isinstance(other, TicketKey):
            return NotImplemented
        return self.number == other.number

key = TicketKey(10)
tickets = {key: "open"}
print(tickets[TicketKey(10)])
key.number = 11
print(tickets.get(key, "missing"))
print([k.number for k in tickets])

by_number = {10: {"status": "open"}}
by_number[10]["status"] = "closed"
print(by_number[10])`, out: `open
missing
[11]
{'status': 'closed'}
` }],
  quiz: [
    ['Why can tickets 10 and 18 start together in eight slots?', ['They compare equal', 'Their low three bits match', 'Their complete hashes match'], 1, 'The mask keeps only three bits of each hash.'],
    ['With tickets 18 then 7, which ticket leaves via `popitem()` after a status update to 18?', ['7', '18', 'Both'], 0, 'Updating 18 leaves 7 as the latest insertion.'],
    ['Which observation distinguishes a broken key lookup from a deleted ticket?', ['The desk has many tickets', 'The history is a list', 'Iteration finds the same key object that lookup misses'], 2, 'A key with an edited hash can remain in the entry array while a new probe misses it.'],
  ],
  cheat: ['Keys need stable hashes and equality. Values can be lists.', 'Equal keys must have equal hashes. Collisions still need a key check.', 'Probe past deleted slots until a match or an unused slot.', 'Growth rebuilds the index and preserves insertion order.', 'Use `list(d)` to check order. Mapping equality ignores it.', 'CPython can share instance attribute names.', 'A lookup can take linear time under heavy collisions.'],
}),
'dict-techniques': lesson({
  min: 28,
  learn: ['Group orders without sharing lists', 'Preserve zero fees and pending quotes', 'Keep previews free of side effects', 'Compare keys and complete pairs', 'Choose a merge that preserves the address', 'Delete empty slips safely'],
  met: ['Input', 'Operation', 'Result'],
  boxes: [['orders', 'Orders', 'doc', 'arrival order'], ['groups', 'Customers', 'layers', 'lists of orders'], ['fees', 'Shipping', 'globe', 'city and fee'], ['tills', 'Tills', 'db', 'payment status']],
  extra: { mem: { k: 'chips', x: 500, y: 300, w: 800, l: 'ORDERS', c: [] } },
  steps: [
    { tag: 'SETUP', n: 'Customer orders', h: 'Where did Ada’s first order go?',
      p: ['A shop receives order 41 from Ada, order 42 from Bo and order 43 from Ada. The packing desk wants one slip per customer with every order number in arrival order. A loop that records only the latest order with `groups[customer] = number` leaves just 43 under Ada. Her second purchase found an existing key and replaced its value before the printer saw the first purchase.',
          'Give each customer a list of numbers. Ada’s first order needs a new list, while her second needs the list that already contains 41. Bo’s list must stay independent when 43 arrives. The finished batch should have two customer keys and three order numbers. Counting only the keys would give the same result for the broken loop, so check Ada’s slip for `[41, 43]` as well.'],
      c: ['key', 'One customer key can hold every order by pointing to a list.'], on: ['orders'], o: { mem: { l: 'Customer orders', c: ['Ada: 41', 'Bo: 42', 'Ada: 43'], hl: [0, 2] } },
      f: [['orders', 'mem', 'good', 'group']], note: 'orders = [("Ada", 41), ("Bo", 42), ("Ada", 43)]', m: ['3 orders', 'group', '2 slips'] },
    { tag: 'CONCEPT', n: 'Reading orders', h: 'Should a missing customer stop the printer?',
      p: ['The printer receives a customer name from a paid order. In a plain dictionary, `groups[customer]` returns that customer’s list or raises `KeyError`. A missing group here means the import lost a paid order. Letting the error reach the batch handler gives the shop a chance to stop printing. Quietly returning an empty list would turn the missing purchase into a blank slip.',
          'The shop also offers a preview before anyone buys. For this screen, `groups.get("Cy", [])` supplies an empty list when Cy has no orders. Cy stays out of the customer dictionary. Omitting the fallback gives the preview `None` for a missing group. If the screen needs only a badge for customers in the batch, `"Cy" in groups` checks the keys directly. A customer whose group exists but has no orders still gets that badge.'],
      c: ['tip', 'Use subscription for a required slip and `get` for an optional preview.'], on: ['groups'], o: { mem: { l: 'Reading orders', c: ['Cy absent', 'get returns []', 'no new key'], hl: [1, 2] } },
      f: [['groups', 'mem', 'good', 'preview']], note: 'groups.get("Cy", [])', m: ['Cy', 'preview', '0 orders'] },
    { tag: 'PROBLEM', n: 'Free shipping', h: 'Why did a free delivery cost five pounds?',
      p: ['The shipping desk stores a fee of `0` for Ada because her order qualifies for free delivery. The expression `fees.get("Ada") or 5` first reads zero. Since zero is false in a Boolean test, `or` chooses five and the checkout charges Ada. Use `fees.get("Ada", 5)` when the standard fee applies only to an absent customer. A stored zero then reaches the invoice unchanged.',
          'Bo has a special delivery awaiting a quote. The shop records that state as `None`, which is also what `fees.get("Cy")` returns for an unknown customer. Create one private marker with `missing = object()`. Read `fee = fees.get(name, missing)` and test `fee is missing`. Only Cy should receive the standard fee. Treating Bo’s stored `None` as an absent key would approve a price before the courier replied.'],
      c: ['warn', 'A fallback based on truth can turn a zero fee into a charge.'], bad: ['fees'], o: { mem: { l: 'Free shipping', c: ['Ada: 0', 'Bo: None', 'Cy: absent'], hl: [0] } },
      f: [['fees', 'mem', 'bad', 'or']], note: 'fees.get("Ada") or 5', m: ['free', 'or', 'charged 5'] },
    { tag: 'CONCEPT', n: 'Eager default', h: 'Which list receives Ada’s second order?',
      p: ['In the grouping loop, `groups.setdefault(customer, []).append(number)` works because `setdefault` returns the value that belongs to the key. On Ada’s first visit it inserts the fresh list and returns that same list. Appending 41 therefore changes the stored group. On her next visit the method returns her existing list, so the append puts 43 after 41. Assigning the result of `append` back to the key would replace her list with `None`.',
          'Python evaluates the arguments before calling `setdefault`. Even on Ada’s second visit, it builds an empty list that the method then ignores. An empty list is cheap, but a default such as `reserve_box()` might book a second carton. To reserve just one carton per customer, put that call inside an `if customer not in boxes` branch. The branch prevents the reservation itself on a hit.'],
      c: ['key', 'A hit skips insertion but still evaluates the default expression.'], on: ['groups'], o: { mem: { l: 'Eager default', c: ['new [] unused', 'existing [41]', 'append 43'], hl: [1, 2] } },
      f: [['groups', 'mem', 'good', 'reuse']], note: 'groups.setdefault("Ada", []).append(43)', m: ['order 43', 'reuse', '[41, 43]'] },
    { tag: 'PROBLEM', n: 'Shared lists', h: 'How did order 41 land on Bo’s slip?',
      p: ['For the next batch, the shop has a customer file with two names, Ada and Bo. An importer prepares the groups with `dict.fromkeys(customers, [])`. Python creates the list once and passes it to `fromkeys` as the value for every name. After `groups["Ada"].append(41)`, Bo’s list also contains 41. Looking at the two names in the dictionary gives no hint that the slips share a single list.',
          'Check `groups["Ada"] is groups["Bo"]` before printing. With the shared default that test succeeds even when both slips still look empty. For known customers, `{name: [] for name in customers}` evaluates the list expression separately for each name. Now the identity check fails and adding Ada’s order leaves Bo’s slip blank. Using `fromkeys` with a common immutable status such as `"pending"` is safe because replacing one status only updates that key.'],
      c: ['warn', 'One call to `fromkeys` distributes a single value reference to every customer.'], bad: ['groups'], o: { mem: { l: 'Shared lists', c: ['Ada', 'Bo', 'one shared list'], hl: [2] } },
      f: [['groups', 'mem', 'bad', 'fromkeys']], note: 'groups = dict.fromkeys(customers, [])', m: ['2 names', 'fromkeys', '1 list'] },
    { tag: 'SOLUTION', n: 'Lazy groups', h: 'Create the first list when an order arrives',
      p: ['A market stall can send orders for customers the shop has never seen. Import `defaultdict` from `collections` and start with `groups = defaultdict(list)`. The argument is the callable `list`. When `groups[customer]` misses, the dictionary calls that factory with no arguments, stores the resulting list under the customer and returns it. Passing `list()` would supply a list object that the dictionary cannot call as a factory.',
          'The loop in `groups.py` now needs only `groups[customer].append(number)`. Orders 41 and 42 each trigger a factory call for a different customer. Order 43 finds Ada’s existing list, so no third list is built. Her numbers stay in arrival order. A factory that always returned the same prebuilt list would bring back the mixed slips, even though the dictionary called it once for each new customer.'],
      c: ['key', 'Passing `list` as the factory gives every new customer a fresh group.'], on: ['groups'], o: { mem: { l: 'Lazy groups', c: ['41: create Ada', '42: create Bo', '43: reuse Ada'], hl: [0, 1] } },
      f: [['groups', 'mem', 'good', 'factory']], note: 'groups = defaultdict(list)', m: ['3 orders', 'factory', '2 lists'] },
    { tag: 'PROBLEM', n: 'Phantom customers', h: 'How can opening a preview add a packing slip?',
      p: ['The preview now reads `groups["Cy"]` from the same `defaultdict(list)` the importer fills. Cy has placed no orders. Subscription invokes `defaultdict.__missing__`, which calls the list factory and stores the empty result under Cy’s name. The preview correctly displays zero orders, yet the next batch counts three customers. The printer may even issue a blank slip for a shopper who only opened the site.',
          'Keep subscription in the code that accepts purchases. In the preview, `groups.get("Cy")` returns `None` on a miss and `"Cy" in groups` returns `False` without calling the factory. After an accidental subscription, that membership test returns `True` because the empty list is already stored. Switching the preview to `get` prevents new empty groups. Existing ones still need cleanup before the next print run.'],
      c: ['warn', 'A missing subscription on `defaultdict(list)` changes the next customer count.'], bad: ['groups'], o: { mem: { l: 'Phantom customers', c: ['Cy absent', 'factory runs', 'Cy: []'], hl: [2] } },
      f: [['groups', 'mem', 'bad', 'preview']], note: 'groups["Cy"]', m: ['2 customers', 'preview', '3 customers'] },
    { tag: 'CONCEPT', n: 'Live views', h: 'Why did the saved customer count grow?',
      p: ['Before anyone opens the preview, the printer saves `customers = groups.keys()` and `before = list(customers)`. Both show Ada and Bo. When the preview creates a group for Cy, `len(customers)` becomes three. The keys view refers back to the dictionary whenever it reports the current size. The list holds just the two names collected before the preview opened, so `len(before)` is still two.',
          'The shop’s `groups.values()` and `groups.items()` views are live too. Replacing Ada’s list changes the value seen on the next pass through either view. For a fixed print run, `list(groups.items())` captures the current pairs, but each pair still refers to its order list. Another append to that list can change the slip. Capture `tuple(ids)` for each customer if the printed batch must exclude later arrivals.'],
      c: ['key', 'A list of customer names fixes membership while a keys view follows the dictionary.'], on: ['groups'], o: { mem: { l: 'Live views', c: ['before: Ada, Bo', 'view: Ada, Bo, Cy'], hl: [1] } },
      f: [['groups', 'mem', 'good', 'add Cy']], note: 'customers = groups.keys()', m: ['2 names', 'add Cy', 'view has 3'] },
    { tag: 'CONCEPT', n: 'Matching orders', h: 'Do the tills agree on the order or its status?',
      p: ['In `shipping.py`, the local till has orders 41 and 42. The online till has 42 and 43. The expression `local.keys() & remote.keys()` produces a set containing just 42. The difference `local.keys() - remote.keys()` leaves just 41. These results describe which numbers each till knows. To keep local receipt order, filter with `[n for n in local if n in remote]` instead of iterating the intersection.',
          'The local till still marks 42 as new while the online till says paid. With hashable status strings, `local.items() - remote.items()` keeps both local pairs because neither appears unchanged online. The intersection `local.items() & remote.items()` is empty even though both tills know 42. Comparing keys alone would miss the payment. For customer groups whose values are lists, convert the lists to tuples of order numbers before building a set of pairs.'],
      c: ['tip', 'Intersect keys to find matching numbers and items to find matching number and status pairs.'], on: ['tills'], o: { mem: { l: 'Matching orders', c: ['common key 42', 'new vs paid', '0 common pairs'], hl: [0, 2] } },
      f: [['tills', 'mem', 'good', 'compare']], note: 'local.items() - remote.items()', m: ['2 tills', 'compare', '2 local pairs'] },
    { tag: 'CONCEPT', n: 'Till union', h: 'Which status survives a merge?',
      p: ['The online till has the final say on payment. For ordinary dictionaries, `merged = local | remote` builds a new dictionary. It starts with the local entries and applies the remote entries in order. The right side wins at 42, so the merged status is paid. Order 42 keeps its position after 41 and the new order 43 goes last. The original local till still shows 42 as new.',
          'A dashboard that holds `alias = local` keeps seeing the old status after that union. To change the dictionary it already watches, use `local |= remote`. The same conflict rule applies, but this operation updates the original object. Like `update`, `|=` also accepts an iterable of pairs. The single correction `local |= [(42, "paid")]` reaches the dashboard without bringing in order 43. Using `local | [(42, "paid")]` would raise `TypeError`.'],
      c: ['key', 'The right side wins a conflict with either operator, but only `|=` updates the existing dictionary.'], on: ['tills'], o: { mem: { l: 'Till union', c: ['local: new', 'remote: paid', 'merged: paid'], hl: [2] } },
      f: [['tills', 'mem', 'good', 'union']], note: 'merged = local | remote', m: ['order 42', 'union', 'paid'], v: 'Python 3.9' },
    { tag: 'PROBLEM', n: 'Missing address', h: 'A shipping discount erased the city',
      p: ['Ada’s order has a `"shipping"` entry containing both `"city"` and `"fee"`. A promotion supplies `patch = {"shipping": {"fee": 0}}`. The union `base | patch` sees just one conflict at the outer level. It takes the entire shipping dictionary from the patch. The fee is correct but the label printer can no longer find Leeds. Neither input lost a field during the merge.',
          'For this order format, merge the shipping fields explicitly with `base["shipping"] | patch["shipping"]`. Put that result back under `"shipping"` in a new outer dictionary. Now the fee changes and the city survives. Union is **shallow** even for keys that have no conflict. If both versions refer to the same list of packing notes, an append through the discounted order also appears on the original order.'],
      c: ['warn', 'A union replaces the complete value at a conflicting key, including a nested dictionary.'], bad: ['fees'], o: { mem: { l: 'Missing address', c: ['Leeds, fee 5', 'fee 0', 'city missing'], hl: [2] } },
      f: [['fees', 'mem', 'bad', 'replace']], note: 'base | patch', m: ['shipping', 'replace', 'no city'] },
    { tag: 'CASE', n: 'Empty slips', h: 'Remove empty groups before the print run',
      p: ['The accidental preview left Cy in the batch with no order numbers. Deleting Cy inside a loop over `groups.items()` changes the size of the dictionary being traversed. The iterator can raise `RuntimeError` on its next step, even if Cy happened to be last. If the printer aborts on that exception, even Ada and Bo lose their slips. Separate the search for empty groups from the deletions.',
          'Build `empty = [name for name, ids in groups.items() if not ids]`. This pass inspects every slip and saves only the names of customers with empty lists. The deletion loop then visits `empty` and runs `del groups[name]` for each name. Iterating `list(groups)` also works if the loop checks each group before removal. That version copies every customer name even when only Cy needs to go.'],
      c: ['tip', 'Collect the names of empty groups while the customer dictionary is still intact.'], on: ['groups'], o: { mem: { l: 'Empty slips', c: ['collect Cy', 'delete Cy', 'Ada, Bo'], hl: [0, 1] } },
      f: [['groups', 'mem', 'good', 'cleanup']], note: 'empty = [name for name, ids in groups.items() if not ids]', m: ['3 groups', 'cleanup', '2 slips'] },
    { tag: 'RECAP', n: 'Packing checks', h: 'Which orders belong in Ada’s parcel?',
      p: ['Run the batch with the preview open for Cy and a free shipping offer for Ada. Ada should still have exactly orders 41 and 43. Bo should have only 42, and Cy should have no slip at all. If Bo gets 41 as well, inspect how the lists were created. If Cy gets an empty slip, inspect the preview’s first read of the customer dictionary.',
          'For Bo’s order 42, check that merging the remote record changes the status from new to paid. A dashboard watching the original till should see the change only when the shop intends to update it in place. On Ada’s label, check both the zero fee and the city. A test of the fee alone would pass even if the entire shipping address had disappeared during the promotion.'],
      c: ['key', 'Check the order lists, the payment status and the address independently before printing.'], on: ['tills'], o: { mem: { l: 'Packing checks', c: ['Ada: 41, 43', 'Bo: 42', 'Leeds, fee 0'], hl: [0, 2] } },
      f: [['tills', 'mem', 'good', 'verify']], note: 'print(groups["Ada"])', m: ['batch', 'verify', '2 slips'],
      table: [['Shop task', 'Dictionary rule'], ['Require a paid order', 'Plain `d[k]` raises `KeyError` on a miss.'], ['Keep a free delivery', '`get(k, 5)` preserves zero. A sentinel distinguishes absence from `None`.'], ['Group purchases', '`setdefault` evaluates its default on every call. A `defaultdict` factory runs on a missing subscription.'], ['Preview a group', '`get` leaves missing customers out.'], ['Reconcile tills', 'Views are live. Compare keys for numbers and items for complete pairs.'], ['Merge payments', '`|` creates a new dict. `|=` updates in place. Both favor the right side.'], ['Change a fee', 'Merge the inner shipping fields explicitly.'], ['Delete empty groups', 'Collect names before deleting.']] },
  ],
  code: { title: 'PYTHON', name: 'groups.py', src: `from collections import defaultdict

orders = [("Ada", 41), ("Bo", 42), ("Ada", 43)]
groups = defaultdict(list)
for customer, number in orders:
    groups[customer].append(number)

customers = groups.keys()
before = list(customers)
print(dict(groups))
print(groups.get("Cy"))
print("Cy" in groups)
print(groups["Cy"])
print(before, list(customers))

empty = [name for name, ids in groups.items() if not ids]
for name in empty:
    del groups[name]
print(list(customers))

shared = dict.fromkeys(customers, [])
shared["Ada"].append(41)
print(shared["Bo"])`, out: `{'Ada': [41, 43], 'Bo': [42]}
None
False
[]
['Ada', 'Bo'] ['Ada', 'Bo', 'Cy']
['Ada', 'Bo']
[41]
` },
  codes: [{ title: 'PYTHON', name: 'shipping.py', src: `fees = {"Ada": 0, "Bo": None}
missing = object()
for name in ["Ada", "Bo", "Cy"]:
    fee = fees.get(name, missing)
    print(name, 5 if fee is missing else fee)

local = {41: "paid", 42: "new"}
remote = {42: "paid", 43: "new"}
print(sorted(local.keys() & remote.keys()))
print(sorted(local.items() - remote.items()))
merged = local | remote
print(merged)
alias = local
local |= [(42, "paid")]
print(alias)

base = {"shipping": {"city": "Leeds", "fee": 5}}
patch = {"shipping": {"fee": 0}}
print(base | patch)
shipping = base["shipping"] | patch["shipping"]
print(base | {"shipping": shipping})
print(base)`, out: `Ada 0
Bo None
Cy 5
[42]
[(41, 'paid'), (42, 'new')]
{41: 'paid', 42: 'paid', 43: 'new'}
{41: 'paid', 42: 'paid'}
{'shipping': {'fee': 0}}
{'shipping': {'city': 'Leeds', 'fee': 0}}
{'shipping': {'city': 'Leeds', 'fee': 5}}
` }],
  quiz: [
    ['Which preview keeps Cy out of `defaultdict(list)` when Cy is missing?', ['`groups["Cy"]`', '`groups.get("Cy", [])`', '`groups.setdefault("Cy", [])`'], 1, 'Only the get call supplies a fallback without storing a group.'],
    ['Both tills know order 42 but disagree on payment. Where does 42 appear?', ['Only in the key intersection', 'Only in the item intersection', 'In both intersections'], 0, 'The number matches but the two status pairs differ.'],
    ['A live dashboard watches `local`. Which expression applies payment changes to that object?', ['`remote | local`', '`local = local | remote`', '`local |= remote`'], 2, 'The in-place update changes the dictionary already held by the dashboard.'],
  ],
  cheat: ['`get` uses its fallback only for an absent key.', 'A private sentinel distinguishes an absent fee from `None`.', '`setdefault` evaluates its default eagerly.', 'Use `defaultdict(list)` to give new customers fresh lists.', 'Saved views follow changes to the dictionary.', 'Compare keys for overlap and items for exact pairs.', 'Dictionary union is shallow. The right side wins.', 'Collect unwanted keys before deletion.'],
}),
'sets-frozensets': lesson({
  min: 28,
  learn: ['Find absent and uninvited guests', 'Test inclusion and overlap', 'Choose operators or iterable methods', 'Update a live waiting list', 'Preserve first arrival order', 'Key a reservation by party membership'],
  met: ['Input', 'Operation', 'Result'],
  boxes: [['scans', 'Scan log', 'clock', 'all arrivals'], ['invited', 'Invited', 'doc', 'guest list'], ['arrived', 'Arrived', 'user', 'distinct names'], ['tables', 'Seating', 'layers', 'party bookings']],
  extra: { mem: { k: 'chips', x: 500, y: 300, w: 800, l: 'GUESTS', c: [] } },
  steps: [
    { tag: 'SETUP', n: 'Missing guests', h: 'Four scans, three invitations and a missing guest',
      p: ['The host invited Ivy, Noor and Paz. The door scanner recorded Paz, Ivy, Paz again and Sol. Counting scans suggests that everyone arrived and the event has an extra guest. The counter has no way to distinguish a repeated scan from a new guest. Paz scanned twice, Sol came without an invitation and Noor has yet to arrive. The host needs a list of people to call before dinner.',
          'A loop could search the scan list separately for each invited name. Every missing guest would require a trip through the entire log. Build `arrived = set(scans)` once and test each invitee against its distinct members. Both scans for Paz now answer one attendance question. Keep the original list as well, since the set cannot explain why the door counter recorded four admissions.'],
      c: ['key', 'Count distinct names to check attendance and keep the log to count scans.'], on: ['scans'], o: { mem: { l: 'Missing guests', c: ['4 scans', '3 names', 'Noor missing'], hl: [0, 2] } },
      f: [['scans', 'mem', 'good', 'deduplicate']], note: 'arrived = set(scans)', m: ['4 scans', 'deduplicate', '3 guests'] },
    { tag: 'THEORY', n: 'Guest lookup', h: 'How does a second scan find Paz?',
      p: ['CPython implements a set as a hash table of keys with no associated values. Each occupied slot stores a reference to a member and its hash. On the second scan of Paz, the hash guides a search for a matching name. An equal name already occupies a slot, so adding it again leaves the size unchanged. Unequal names can share a hash and still occupy separate slots.',
          'A guest identifier must be hashable. A list containing a name and a seat number cannot go into `arrived`, but a tuple of those strings can. Equality also matters when two scanners send different types. The identifiers `1`, `True` and `1.0` compare equal and share a hash, while `"1"` remains separate. Agree on one identifier format before a pair of real guests gets counted as one.'],
      c: ['key', 'A repeated scan needs a matching member, even when two names share a hash.'], on: ['arrived'], o: { mem: { l: 'Guest lookup', c: ['Paz', 'Ivy', 'Paz again'], hl: [0, 2] } },
      f: [['arrived', 'mem', 'good', 'match']], note: 'arrived.add("Paz")', m: ['repeat', 'match', 'no growth'] },
    { tag: 'CONCEPT', n: 'Empty roster', h: 'What does the scanner put into the set?',
      p: ['Before the first arrival, initialize the roster with `arrived = set()`. Empty braces `{}` create a dictionary, so the scanner’s first call to `arrived.add("Paz")` would fail with `AttributeError`. With a name already available, `{"Paz"}` creates a set containing one string. The scanner can now test `"Paz" in arrived` and find the full name in one slot. Passing the name directly to `set` would change what the scanner stores.',
          'A badge has the code `"book"`. The constructor `set("book")` consumes the string one character at a time and keeps only one copy of the repeated o. Sorting those members gives `["b", "k", "o"]`. Feeding a guest name to the same constructor would split it into letters too. Pass a list of complete badge codes to `set` or add a single code to the existing roster.'],
      c: ['tip', 'Use `{"book"}` for a single badge and `set()` for an empty roster.'], on: ['scans'], o: { mem: { l: 'Empty roster', c: ['{} is a dict', 'set() is empty', '{"book"} is one badge'], hl: [1, 2] } },
      f: [['scans', 'mem', 'good', 'initialize']], note: 'arrived = set()', m: ['no scans', 'initialize', 'empty set'] },
    { tag: 'CONCEPT', n: 'Common guests', h: 'Who gets a thank-you and who gets a survey?',
      p: ['The host wants to thank invited guests who actually came. The intersection `invited & arrived` contains Ivy and Paz because each appears on both rosters. The duplicate scan for Paz adds no second message. Noor has an invitation but no scan. Sol has a scan but no invitation. Sending thanks to everyone in either input would reach someone outside the intended group.',
          'For a survey about the event and its invitations, the host wants everyone who had any contact with the event. The union `invited | arrived` gives four distinct names. Ivy and Paz each appear once even though both rosters include them. Both operations produce new sets, leaving the invitation list and attendance record available for a later count. Adding the two roster sizes would count the overlap twice.'],
      c: ['key', 'Intersection requires both rosters and union accepts either one.'], on: ['invited'], o: { mem: { l: 'Common guests', c: ['both: Ivy, Paz', 'either: 4 guests'], hl: [0] } },
      f: [['invited', 'mem', 'good', 'intersect']], note: 'confirmed = invited & arrived', m: ['2 rosters', 'intersect', '2 guests'] },
    { tag: 'CONCEPT', n: 'Guest differences', h: 'Which way should the host subtract?',
      p: ['Start with the invitation set and remove everyone who arrived. The difference `invited - arrived` leaves Noor, the person the host should call. Reverse the operands and `arrived - invited` leaves Sol, whose invitation the desk needs to check. Each difference has size one, so a test that checks only the count would approve a reminder sent to the wrong guest.',
          'For a single review queue, `invited ^ arrived` keeps everyone present on exactly one side. This **symmetric difference** includes Noor and Sol and excludes both confirmed guests. Swapping the operands gives the same result. Comparing a roster with itself using `^` leaves an empty set. Keep the two directed differences separately if the host needs to tell a missing invitation from a missing scan.'],
      c: ['warn', 'The left side of a difference determines whose names can appear in the answer.'], on: ['invited'], o: { mem: { l: 'Guest differences', c: ['missing: Noor', 'extra: Sol', 'either: Noor, Sol'], hl: [0, 1] } },
      f: [['invited', 'mem', 'good', 'subtract']], note: 'missing = invited - arrived', m: ['invitees', 'subtract', 'Noor'] },
    { tag: 'CONCEPT', n: 'Roster checks', h: 'Can equal counts prove everyone was invited?',
      p: ['Each roster contains three names, yet `arrived <= invited` is false because Sol is missing from the invitation set. The subset test requires every arrival to appear on the invitation list and permits equality. The confirmed guests form a **proper subset** of the invitees because `confirmed < invited` also requires at least one invitee outside the confirmed group. Once every invitee is confirmed, `<=` still succeeds while `<` fails.',
          'The two original rosters are incomparable by inclusion. Neither contains the other, even though they share Ivy and Paz. For a door check that only asks whether any invitee has arrived, `invited.isdisjoint(scans)` can stop at the first shared name and return `False`. It needs no set of matching guests. An empty roster is disjoint even from itself because there is no shared member to find.'],
      c: ['key', 'A proper subset needs complete inclusion and at least one extra member on the other side.'], on: ['invited'], o: { mem: { l: 'Roster checks', c: ['3 invited', '3 arrived', 'Sol outside'], hl: [2] } },
      f: [['invited', 'mem', 'good', 'subset']], note: 'arrived <= invited', m: ['3 arrivals', 'subset', 'False'] },
    { tag: 'CONCEPT', n: 'Scanner input', h: 'Can the host intersect a set with a list?',
      p: ['The scanner delivers `scans` as a list so it can preserve the time order of repeated scans. With a built-in set on the left, `invited & scans` raises `TypeError` because the list is not a set operand. The method `invited.intersection(scans)` accepts the list directly and returns the two confirmed names. The original scan list still records both scans of Paz in their original positions.',
          'The door service might instead yield one name at a time. The methods `union`, `intersection` and `difference` accept iterables, including generators. With a single pass through a feed, `invited.difference(feed)` can find the unscanned guests. A second report using the same exhausted generator will see no arrivals. Save the names once when both the host and the caterer need to read the full feed.'],
      c: ['tip', 'Use the method form when the second roster arrives as an iterable.'], on: ['scans'], o: { mem: { l: 'Scanner input', c: ['list of scans', 'intersection', 'Ivy and Paz'], hl: [1] } },
      f: [['scans', 'mem', 'good', 'intersect']], note: 'confirmed = invited.intersection(scans)', m: ['scan list', 'intersect', '2 names'] },
    { tag: 'CONCEPT', n: 'Repeat scans', h: 'Should a second check-in raise an error?',
      p: ['The door display starts with a set of invitees still waiting to arrive. For a strict check-in, `waiting.remove("Ivy")` deletes Ivy and a second attempt raises `KeyError`. That exception lets the attendant investigate a reused badge. For a scanner that retries when its connection drops, `waiting.discard("Ivy")` works even if Ivy is already gone. It returns `None` in either case, so its return value cannot count successful removals.',
          'A display holding `display = waiting` sees the same set. Apply a batch of scans with `waiting.difference_update(scans)` and the display loses every matching name. Use `update` to add late invitations, `intersection_update` to keep only valid badges, or `symmetric_difference_update` to toggle membership for a group. These methods edit the set in place and return `None`. Rebinding `waiting` to a new difference would leave the display showing the old queue.'],
      c: ['key', 'Choose `remove` to flag a missing badge and `discard` to tolerate a retry.'], on: ['arrived'], o: { mem: { l: 'Repeat scans', c: ['remove Ivy', 'discard Ivy', 'still absent'], hl: [1, 2] } },
      f: [['arrived', 'mem', 'good', 'discard']], note: 'waiting.discard("Ivy")', m: ['repeat', 'discard', 'no error'] },
    { tag: 'PROBLEM', n: 'Unstable order', h: 'Why did the printed roster change overnight?',
      p: ['The host runs `list(arrived)` twice in the same process and sees the same names in the same positions. The next morning another process prints a different sequence from identical scans. Python gives sets no iteration order guarantee. CPython walks occupied positions in its hash table. A name’s position there tells the host nothing about when that guest first entered the room.',
          'Python normally randomizes string hashes between processes. A fresh process can therefore place Ivy and Paz in different slots even when the input order stays fixed. To print an alphabetical roster for these names, use `sorted(arrived)`. A test that compares an unsorted list of set members against yesterday’s printout can fail after a restart. Fixing a hash seed would still give no guarantee of arrival order.'],
      c: ['warn', 'A repeatable printout in one process cannot establish the order of the scans.'], bad: ['arrived'], o: { mem: { l: 'Unstable order', c: ['same scans', 'new process', 'order may change'], hl: [2] } },
      f: [['arrived', 'mem', 'bad', 'sort']], note: 'sorted(arrived)', m: ['3 guests', 'sort', 'alphabetical'] },
    { tag: 'SOLUTION', n: 'First arrivals', h: 'Keep Paz first and skip the second scan',
      p: ['The prize goes to the first guest through the door. Sorting the attendance set would put Ivy first even though Paz arrived earlier. Start with the original scan log and build `dict.fromkeys(scans)`. The first appearance of each name creates a key with the default value `None`. The second appearance of Paz finds an existing key and leaves it in its original position.',
          'Converting that dictionary to a list visits the keys in insertion order, a language guarantee since Python 3.7. Here `list(dict.fromkeys(scans))` gives `["Paz", "Ivy", "Sol"]`. The temporary dictionary needs hashable names, just as the attendance set does. Starting from `arrived` instead of `scans` would preserve the order in which the set happened to yield names. The attendance set holds no record of Paz arriving before Ivy.'],
      c: ['tip', 'Deduplicate the scan log while the first arrival of each guest is still visible.'], on: ['scans'], o: { mem: { l: 'First arrivals', c: ['Paz', 'Ivy', 'Sol'], hl: [0] } },
      f: [['scans', 'mem', 'good', 'keep first']], note: 'first_visits = list(dict.fromkeys(scans))', m: ['4 scans', 'keep first', '3 visits'] },
    { tag: 'CONCEPT', n: 'Party keys', h: 'Can two guests share one table reservation?',
      p: ['Ivy and Paz booked table 6 together. The seating desk needs to find that booking regardless of which name arrives first. A mutable set cannot serve as a dictionary key because its membership can change. Build `party = frozenset(["Paz", "Ivy"])` and store `tables[party] = 6`. A second frozen set made from Ivy, Paz and another scan of Ivy compares equal and retrieves table 6.',
          'The desk can also store the frozen party inside a set of assigned groups. Each member of the party must itself be hashable. Freezing a collection of editable guest lists would raise `TypeError`. If Sol joins the reservation, `party | {"Sol"}` creates a new frozen group. The old dictionary entry still describes two guests, so the desk must update the booking explicitly before the new group can find a table.'],
      c: ['key', 'A `frozenset` gives a party a hashable identity independent of name order and repeats.'], on: ['tables'], o: { mem: { l: 'Party keys', c: ['Paz, Ivy', 'Ivy, Paz, Ivy', 'table 6'], hl: [2] } },
      f: [['tables', 'mem', 'good', 'lookup']], note: 'tables[frozenset(["Ivy", "Paz"])]', m: ['2 names', 'lookup', 'table 6'] },
    { tag: 'INTERVIEW', n: 'List costs', h: 'When is a list better for the door staff?',
      p: ['An attendant has a short list of VIPs and needs to check one name before closing the door. A list scan can stop at the first match and uses the list already on hand. Building a set for this one check visits every name and allocates another container. For repeated checks across thousands of arrivals, that initial work can pay off through expected constant-time membership with ordinary names.',
          'For the incident report, the attendant needs to know which badge immediately followed the second scan of Paz. The list preserves both occurrences, so `scans[3]` identifies Sol immediately after the repeat at index two. A set loses the evidence needed to answer that question, however fast its membership test. Keep the scan list for the incident report and maintain an attendance set alongside it if the door also needs frequent duplicate checks.'],
      c: ['tip', 'Include the cost of building the attendance set when estimating a single lookup.'], on: ['scans'], o: { mem: { l: 'List costs', c: ['Paz twice', 'next scan: Sol', 'order matters'], hl: [0, 1] } },
      f: [['scans', 'mem', 'good', 'index']], note: 'scans[3]', m: ['scan log', 'index', 'Sol'] },
    { tag: 'RECAP', n: 'Dinner count', h: 'How many seats are still needed?',
      p: ['Just before dinner, Noor arrives and the scanner sends her name twice. Applying `arrived.update(late)` adds one distinct guest. Now `invited <= arrived` is true because every invitee has checked in. The reverse test still fails because Sol remains an extra guest. The caterer needs four seats if Sol stays, although the original invitation list called for three and the two scan batches together contain six scans.',
          'The host can close the reminder list once `invited - arrived` is empty. Keep `arrived - invited` open for the desk to resolve Sol’s admission. For the prize announcement, take the first distinct names from the full scan log. For the seating chart, look up each frozen party. Neither the late duplicate nor the alphabetical order on the chart should change who arrived first.'],
      c: ['key', 'Seat distinct guests, investigate the extra arrival and award the prize from the scan log.'], on: ['tables'], o: { mem: { l: 'Dinner count', c: ['6 scans', '4 seats', '0 missing'], hl: [1, 2] } },
      f: [['tables', 'mem', 'good', 'subtract']], note: 'sorted(invited - arrived)', m: ['Noor arrives', 'subtract', 'empty list'],
      table: [['Event question', 'Rule'], ['Who came?', '`set(scans)` keeps distinct members.'], ['Who was invited and came?', '`invited & arrived` keeps both requirements.'], ['Who appears on either roster?', '`invited | arrived` includes the overlap once.'], ['Who is missing?', '`invited - arrived` starts from invitees.'], ['Who appears on only one side?', '`invited ^ arrived` collects both differences.'], ['Are all invitees present?', '`invited <= arrived` allows equality.'], ['Who came first?', '`list(dict.fromkeys(scans))` retains first visits.'], ['Who sits together?', 'Use `frozenset(names)` as a party key.']] },
  ],
  code: { title: 'PYTHON', name: 'guests.py', src: `invited = {"Ivy", "Noor", "Paz"}
scans = ["Paz", "Ivy", "Paz", "Sol"]
arrived = set(scans)

print(sorted(invited | arrived))
print(sorted(invited & arrived))
print(sorted(invited - arrived))
print(sorted(arrived - invited))
print(sorted(invited ^ arrived))
print(arrived <= invited)
print(invited.isdisjoint(scans))

confirmed = invited.intersection(scans)
print(confirmed < invited)
print(list(dict.fromkeys(scans)))

late = ["Noor", "Noor"]
arrived.update(late)
print(invited <= arrived)
print(sorted(arrived))`, out: `['Ivy', 'Noor', 'Paz', 'Sol']
['Ivy', 'Paz']
['Noor']
['Sol']
['Noor', 'Sol']
False
False
True
['Paz', 'Ivy', 'Sol']
True
['Ivy', 'Noor', 'Paz', 'Sol']
` },
  codes: [{ title: 'PYTHON', name: 'parties.py', src: `waiting = {"Ivy", "Noor", "Paz"}
display = waiting
waiting.remove("Ivy")
waiting.discard("Ivy")
waiting.difference_update(["Paz"])
print(sorted(display))

try:
    waiting.remove("Ivy")
except KeyError as error:
    print("Already checked in:", error.args[0])

party = frozenset(["Paz", "Ivy"])
tables = {party: 6}
assigned = {party}
request = frozenset(["Ivy", "Paz", "Ivy"])
print(tables[request])
print(request in assigned)

waiting.add("Sol")
print(sorted(waiting))
print(sorted(party))`, out: `['Noor']
Already checked in: Ivy
6
True
['Noor', 'Sol']
['Ivy', 'Paz']
` }],
  quiz: [
    ['Sol arrived without an invitation. Which result contains Sol and excludes Noor before dinner?', ['`arrived - invited`', '`invited - arrived`', '`invited ^ arrived`'], 0, 'The first difference starts with arrivals and removes all invitees.'],
    ['Which expression can award the prize in scan order?', ['`sorted(arrived)`', '`list(arrived)`', '`list(dict.fromkeys(scans))`'], 2, 'The ordered dictionary keeps the position of each first scan.'],
    ['A retry should leave Ivy checked in without an exception. What should the scanner call on the waiting set?', ['`waiting.remove("Ivy")`', '`waiting.discard("Ivy")`', '`waiting.add("Ivy")`'], 1, 'Discard leaves an absent name out and accepts a repeat.'],
  ],
  cheat: ['`set()` starts empty. `{}` makes a dictionary.', '`&` keeps shared names. `|` includes everyone.', '`a - b` removes members of b from a. `^` keeps names on exactly one side.', '`<=` permits equality. `<` requires a proper subset.', 'Methods accept iterables such as scan logs.', '`discard` tolerates missing names. `remove` raises `KeyError`.', 'Sort for display and use `dict.fromkeys` for first visits.', 'A frozen party can be a key or a set member.'],
}),
};
