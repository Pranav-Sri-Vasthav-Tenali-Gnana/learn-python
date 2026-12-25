import { lesson } from '../mk.js';

export default {
'truthiness-none': lesson({
  min: 28,
  learn: ['Keep a muted volume', 'Trace a truth test', 'Separate empty input from zero', 'Recognize an explicit reset', 'Represent an omitted argument', 'Design a validation result'],
  met: ['Input', 'Operation', 'Result'],
  boxes: [['form', 'Settings form', 'doc', 'submitted fields'], ['test', 'Condition', 'layers', 'truth or identity'], ['save', 'Profile', 'user', 'saved settings'], ['result', 'Validation', 'doc', 'field errors']],
  extra: { mem: { k: 'chips', x: 500, y: 300, w: 800, l: 'SETTINGS FORM', c: [] } },
  steps: [
    { tag: 'SETUP', n: 'Lost mute', h: 'Why does saving a muted profile turn the sound back on?',
      p: ['A user moves the volume slider to zero, saves the form and opens the preview. Music plays at volume 50. The request log shows `"0"` and the parser reports the integer `0`. Both agree with the slider. The first place the value changes is the line `volume = parsed or 50`. The fallback runs even though the user made a deliberate choice.',
          'The same form has a display name and a reset button. An empty name hides the label. Resetting the volume sends `None` to request the factory setting. Leaving the slider untouched sends no volume field at all and should preserve yesterday’s setting. A test that merely asks whether the submitted value is true loses information the save handler needs to distinguish these actions.'],
      c: ['key', 'Check the saved value after a mute request.'], on: ['form'], o: { mem: { l: 'Lost mute', c: ['0', 'or 50', '50'], hl: [2] } },
      f: [['form', 'mem', 'good', 'or 50']], note: 'volume = 0 or 50', m: ['0', 'or 50', '50'] },
    { tag: 'THEORY', n: 'Truth tests', h: 'Which method decides whether a form object passes an if test?',
      p: ['Suppose the handler wraps the submitted fields in a `Form` object. For `if form`, Python first looks for `__bool__` on its type. When present, that method must return a Boolean. A form can report whether validation succeeded even when it holds several fields. Returning the integer count of errors directly from `__bool__` raises `TypeError`, even when that count is zero.',
          'Without `__bool__`, Python tries `__len__`. A length of zero makes the form false and a positive length makes it true. With neither method, even a wrapper around an empty dictionary is true. Adding a length method later can therefore change which requests reach the save handler. If `__bool__` raises an exception, Python propagates it instead of trying the length as a second opinion.'],
      c: ['key', 'The type’s truth method takes priority over length.'], on: ['test'], o: { mem: { l: 'Truth tests', c: ['Form', '__bool__', 'True or False'], hl: [2] } },
      f: [['test', 'mem', 'good', '__bool__']], note: 'if form:', m: ['Form', '__bool__', 'True or False'] },
    { tag: 'CONCEPT', n: 'Raw fields', h: 'Is the string from the slider already false?',
      p: ['The browser sends `"0"` as one character, so it passes a truth test. The string `" "` also passes because a space occupies one position. An empty string fails. The list `[0]` passes because it holds one selection, even though its only member fails on its own. A container test checks the outer size without asking about the truth of its contents.',
          'After conversion, zero is false across built-in numeric types, including `0.0` and `0j`. The checkbox value `False` and the reset value `None` are false too. Empty built-in sequences, mappings and sets fail the test, including `range(0)` and `b""`. A preview that tests raw text while the save handler tests parsed numbers will disagree about exactly the same muted slider after a page reload.'],
      c: ['key', 'Parse the field before applying rules about numeric values.'], on: ['form'], o: { mem: { l: 'Raw fields', c: ['"0"', 'int', '0 is false'], hl: [2] } },
      f: [['form', 'mem', 'good', 'int']], note: 'bool("0"), bool(0)', m: ['"0"', 'int', '0 is false'] },
    { tag: 'CONCEPT', n: 'Short circuits', h: 'Which preview function actually runs?',
      p: ['The preview uses `enabled and render(volume)`. If the checkbox is false, Python returns that first operand and skips the call. If the checkbox is true, Python evaluates and returns the result of `render`. A renderer that returns a path therefore gives the caller a string. Storing this expression in a field intended for a Boolean can put a file name into the profile.',
          'For `nickname or lookup_name()`, a nonempty nickname wins immediately. Only a false nickname triggers the lookup. Both operators return the selected operand itself. The final operand needs no truth test merely to become the result. If the lookup also returns an empty string, that string survives. Wrapping the entire expression in `bool` would discard the name the preview needs to display.'],
      c: ['key', 'Short circuiting controls both the returned object and the calls that run.'], on: ['test'], o: { mem: { l: 'Short circuits', c: ['"Ivy"', 'skip lookup', '"Ivy"'], hl: [2] } },
      f: [['test', 'mem', 'good', 'skip lookup']], note: 'label = nickname or lookup_name()', m: ['"Ivy"', 'skip lookup', '"Ivy"'] },
    { tag: 'PROBLEM', n: 'Default volume', h: 'How can a reset choose 50 while mute keeps zero?',
      p: ['Once the parser has established that a submitted volume is an integer or `None`, the save handler can use `50 if volume is None else volume`. Python tests identity first and evaluates just the selected branch. The integer zero reaches the second branch unchanged. A reset reaches the first branch even when the previous saved volume was also zero before the current edit.',
          'Moving the fallback before conversion can appear to fix the bug because the string `"0"` is true. That change also turns a malformed empty slider field into a successful save at 50. Reject the empty string during parsing if the slider requires digits. A separate display name rule can still allow an empty string to hide the label without changing volume validation.'],
      c: ['warn', 'Specify the reset condition independently of numeric validation.'], bad: ['save'], o: { mem: { l: 'Default volume', c: ['0', 'is None', 'keep 0'], hl: [2] } },
      f: [['save', 'mem', 'bad', 'is None']], note: 'level = 50 if volume is None else volume', m: ['0', 'is None', 'keep 0'] },
    { tag: 'THEORY', n: 'One None', h: 'Can a custom field compare equal to a reset?',
      p: ['Python guarantees a single `None` object. The expression `field is None` asks whether the field refers to that object. No method on the field gets a vote. This matters if the form library supplies a wrapper for an empty control. The wrapper can carry an error message even when its author wants it to compare equal to several representations of missing data.',
          'Imagine `Blank.__eq__` returns `True` whenever its argument is `None`. With `field = Blank()`, the comparison `field == None` succeeds and could send the handler down the reset path. The identity test remains false, so validation can report the blank control. Reversing the equality comparison offers no protection because Python may give the other operand a chance to handle equality for that same pair of objects.'],
      c: ['key', 'An equality method can imitate a reset in a comparison.'], on: ['test'], o: { mem: { l: 'One None', c: ['Blank()', 'is None', 'False'], hl: [2] } },
      f: [['test', 'mem', 'good', 'is None']], note: 'reset = field is None', m: ['Blank()', 'is None', 'False'] },
    { tag: 'PROBLEM', n: 'Missing key', h: 'Did the user press Reset or leave the slider alone?',
      p: ['A partial submission contains only the controls the user edited. For both `{}` and `{"volume": None}`, the call `patch.get("volume")` returns `None`. The first result comes from the implicit default. The second comes from a stored value. By the time the handler receives that result alone, it cannot recover which action occurred. Resetting both profiles would overwrite an untouched volume with the factory setting.',
          'Test `"volume" in patch` before reading `patch["volume"]`. Membership in a dictionary examines keys, so the test succeeds even for a stored zero or `None`. Another option is to pass a distinct default to `get`. A stored value always wins over that default. Using `0` as the default would simply move the collision from an explicit reset to an explicit mute.'],
      c: ['warn', 'A present key can hold the same value that get uses by default.'], bad: ['form'], o: { mem: { l: 'Missing key', c: ['{}', 'membership', 'absent'], hl: [2] } },
      f: [['form', 'mem', 'bad', 'membership']], note: 'changed = "volume" in patch', m: ['{}', 'membership', 'absent'] },
    { tag: 'SOLUTION', n: 'Omitted argument', h: 'How can one function accept both reset and omission?',
      p: ['Create `_MISSING = object()` once at module level. In `def update(volume=_MISSING):`, the default keeps a reference to that private object. A call to `update()` binds the parameter to the marker. A call to `update(None)` binds it to the reset value. Test `volume is _MISSING` first and leave the stored level alone when that test succeeds, even if the current level is zero.',
          'The form adapter can now call `update(patch.get("volume", _MISSING))` without branching on membership. The adapter and the function must share the same marker. Calling `object()` again inside the identity test produces a different object every time, so even an omitted argument would pass through as data. Keep the marker inside the application and translate it before sending a profile back to the browser.'],
      c: ['tip', 'Create the default once and compare with that exact object.'], on: ['save'], o: { mem: { l: 'Omitted argument', c: ['update()', 'is _MISSING', 'no change'], hl: [2] } },
      f: [['save', 'mem', 'good', 'is _MISSING']], note: '_MISSING = object()', m: ['update()', 'is _MISSING', 'no change'] },
    { tag: 'VERSION', n: 'Named marker', h: 'What does a named sentinel add to the settings API?', v: 'Python 3.15',
      p: ['Python 3.15 adds the built-in `sentinel` through PEP 661. Define `MISSING = sentinel("MISSING")` and the default appears as `MISSING` in a representation of the signature. Both `copy.copy(MISSING)` and `copy.deepcopy(MISSING)` preserve its identity. A handler that copies pending edits before validation can still recognize this marker. A plain `object()` marker can lose that property when copied into a new dictionary of pending edits.',
          'The annotation `volume: int | None | MISSING` can now name the exact marker alongside the two kinds of submitted value. An identity check lets a type checker narrow the remaining cases. The marker itself is truthy, so `if volume` would accept omission and reject mute. Creating another sentinel with the same spelling produces a separate object even though both look identical in a log.'],
      c: ['key', 'A readable name survives copying. Compare the marker by identity.'], on: ['save'], o: { mem: { l: 'Named marker', c: ['MISSING', 'deepcopy', 'same object'], hl: [2] } },
      f: [['save', 'mem', 'good', 'deepcopy']], note: 'MISSING = sentinel("MISSING")', m: ['MISSING', 'deepcopy', 'same object'] },
    { tag: 'CONCEPT', n: 'Valid save', h: 'What should a successful result mean in a condition?',
      p: ['The validator returns a `Result` containing the parsed volume and a list of errors. Its contract says a result succeeds exactly when there are no errors. Implement `Result.__bool__` with `return not self.errors`. Then `if result` admits a valid volume of zero. Delegating to `bool(self.volume)` would reject that valid edit and could accept an invalid level of 150 just because it is nonzero.',
          'Later the form supports saving valid fields while others still have errors. A result can now report a saved nickname and a rejected volume together. Different callers care about different outcomes. Give the preview an explicit `result.has_changes` and the error banner a separate `result.errors`. Leaving out a custom truth method avoids promising one meaning, although an ordinary object still tests true by default.'],
      c: ['key', 'Define truth only when callers agree on what success means.'], on: ['result'], o: { mem: { l: 'Valid save', c: ['0 errors', 'not errors', 'valid'], hl: [2] } },
      f: [['result', 'mem', 'good', 'not errors']], note: 'return not self.errors', m: ['0 errors', 'not errors', 'valid'] },
    { tag: 'PROBLEM', n: 'Ambiguous tests', h: 'What if a field refuses to supply a Boolean?', v: 'Python 3.14',
      p: ['A batch editor validates many profiles at once. A NumPy array of several validation flags raises `ValueError` in a truth test because the flags may disagree. The save button might require `flags.all()`, while a preview needs only `flags.any()`. Checking `flags.size` answers whether the batch contains entries. A nonempty batch can still have every validation flag set to false after a failed import.',
          'A field wrapper can return `NotImplemented` from a comparison method to let Python try another way to compare operands. Since Python 3.14, testing `NotImplemented` itself in a Boolean context raises `TypeError`. A validator calling `field.__eq__(other)` directly could hit that error. Prefer the comparison operator so Python handles the protocol. Code inspecting the method result should check `is NotImplemented` explicitly before testing any returned value.'],
      c: ['warn', 'An unsupported comparison supplies no validation verdict.'], bad: ['result'], o: { mem: { l: 'Ambiguous tests', c: ['NotImplemented', 'bool', 'TypeError'], hl: [2] } },
      f: [['result', 'mem', 'bad', 'bool']], note: 'unsupported = answer is NotImplemented', m: ['NotImplemented', 'bool', 'TypeError'] },
    { tag: 'INTERVIEW', n: 'Three guards', h: 'When would you use if x, if x is not None or if len(x)?',
      p: ['For the error panel I would write `if errors` because any nonempty list calls for a warning. For a parsed slider I would write `if volume is not None` because every supplied number deserves a range check, including zero. I would first establish that the key was submitted. Otherwise the slider test could conflate two actions before validation even begins.',
          'I would use `if len(x)` when the actual question concerns a nonzero size and the type may define truth differently. A result could count submitted fields with `__len__` and report validation success with `__bool__`. A failed submission with two fields then has a positive length. A stream of field errors may have no length at all, so I would check its interface first.'],
      c: ['tip', 'Name the property the branch needs before choosing a test.'], on: ['test'], o: { mem: { l: 'Three guards', c: ['muted', 'is not None', 'validate'], hl: [2] } },
      f: [['test', 'mem', 'good', 'is not None']], note: 'if volume is not None:', m: ['muted', 'is not None', 'validate'] },
    { tag: 'RECAP', n: 'Save again', h: 'What should four edits do to a saved profile?',
      p: ['Start with volume 25 and the label Ivy. Submitting only `{"name": ""}` hides the label and leaves the volume at 25. A second submission containing `{"volume": 0}` mutes the preview. A third containing `{"volume": None}` restores 50. The fourth sends a blank slider string. Validation should report that error and leave the restored level untouched when the user reopens the settings page.',
          'For a regression test, check the stored profile after each request. A final assertion of 50 alone would also pass if every edit reset the volume. Check the empty label explicitly because a display fallback could hide an incorrect stored name. Finally, verify that a successful mute produces a successful `Result` even though the integer saved inside it fails a truth test.'],
      c: ['key', 'Check each transition before a later reset can hide a bad save.'], on: ['save'], o: { mem: { l: 'Save again', c: ['25', 'mute', '0'], hl: [2] } },
      f: [['save', 'mem', 'good', 'mute']], note: 'assert saved["volume"] == 0', m: ['25', 'mute', '0'] },
  ],
  code: { title: 'PYTHON', name: 'settings.py', src: `MISSING = object()


def save(old, patch):
    level = patch.get("volume", MISSING)
    if level is MISSING:
        return old
    if level is None:
        return 50
    if type(level) is not int or not 0 <= level <= 100:
        raise ValueError("invalid slider")
    return level


volume = 25
for edit in [{"name": ""}, {"volume": 0},
             {"volume": None}, {"volume": ""}]:
    try:
        volume = save(volume, edit)
    except ValueError as error:
        print(error)
    print(edit, volume)`, out: `{'name': ''} 25
{'volume': 0} 0
{'volume': None} 50
invalid slider
{'volume': ''} 50
` },
  codes: [{ title: 'PYTHON', name: 'validation.py', src: `class Result:
    def __init__(self, volume):
        self.volume = volume
        self.errors = []
        if not 0 <= volume <= 100:
            self.errors.append("out of range")

    def __bool__(self):
        return not self.errors


def preview(level):
    print("preview", level)
    return "ready"


for raw in ["0", "150", "25"]:
    result = Result(int(raw))
    print(raw, bool(raw), bool(result.volume), bool(result))
    status = result and preview(result.volume)
    print(status if result else result.errors)`, out: `0 True False True
preview 0
ready
150 True True False
['out of range']
25 True True True
preview 25
ready
` }],
  quiz: [
    ['Which parsed level triggers a reset?', ['`0`', '`None`', '`25`'], 1, 'Only the reset button sends None.'],
    ['Which test sees an explicit reset in a patch?', ['`"volume" in patch`', '`bool(patch.get("volume"))`', '`patch.get("volume") is not None`'], 0, 'Membership sees the key even when the value is None.'],
    ['What should a valid muted result test as?', ['`0`', '`None`', '`True`'], 2, 'Success depends on errors, independently of volume.'],
  ],
  cheat: ['`"0"` is true and `0` is false.', '`__bool__` takes priority over `__len__`.', '`and` and `or` select operands.', 'Use `is None` for reset.', 'Use membership for submitted keys.', 'Use a shared marker for omission.', 'Test named sentinels by identity.', 'A valid result can hold a false value.'],
  }),
'loops-else': lesson({
  min: 28,
  learn: ['Trace iterator exhaustion', 'Number seats from one', 'Detect uneven rows', 'Explain loop else', 'Avoid skipped seats', 'Leave nested searches'],
  met: ['Input', 'Operation', 'Result'],
  boxes: [['row', 'Cinema row', 'layers', 'seat states'], ['labels', 'Seat labels', 'doc', 'printed numbers'], ['search', 'Search', 'clock', 'adjacent pairs'], ['desk', 'Box office', 'user', 'offer or refusal']],
  extra: { mem: { k: 'chips', x: 500, y: 300, w: 800, l: 'CINEMA ROW', c: [] } },
  steps: [
    { tag: 'SETUP', n: 'Double message', h: 'Why does the desk offer two seats and then report a full row?',
      p: ['A couple asks for neighbouring seats in row C. The booking screen shows one occupied seat followed by two free seats. A loop checks consecutive positions, offers C2 and C3, then breaks. The clerk also sees a message saying no pair is available. The programmer initialized `found = False` before the scan and forgot to change it on the successful path.',
          'The code now represents the same decision twice. The break says the desk has a pair, while the flag still says the search failed. An extra assignment fixes today’s example but leaves every future success path responsible for keeping the flag current. The desk needs a way to issue the refusal only when the scan reaches the end of its candidates.'],
      c: ['key', 'A forgotten flag can contradict a successful break.'], on: ['desk'], o: { mem: { l: 'Double message', c: ['C2 and C3', 'break', 'flag still false'], hl: [2] } },
      f: [['desk', 'mem', 'good', 'break']], note: 'found = False', m: ['C2 and C3', 'break', 'flag still false'] },
    { tag: 'THEORY', n: 'Next seat', h: 'How does a for loop know the row has ended?',
      p: ['At the start of `for seat in row`, Python obtains an iterator with `iter(row)`. It requests successive values as if calling `next` on that iterator. Each successful request assigns a value to `seat` before the body runs. The row could be a list on the screen or a stream from the booking service. The loop needs no advance count of seats.',
          'When the iterator signals `StopIteration` during that request, the loop finishes normally. An empty row signals exhaustion on the very first request, before any assignment to `seat`. A separate call to `next` inside the loop body has its own failure path. If that call exhausts a second iterator, its exception can escape the body and interrupt the booking operation midway through a row.'],
      c: ['key', 'Only exhaustion of the loop’s own next request ends iteration normally.'], on: ['row'], o: { mem: { l: 'Next seat', c: ['iterator', 'next', 'seat or end'], hl: [2] } },
      f: [['row', 'mem', 'good', 'next']], note: 'seats = iter(row)', m: ['iterator', 'next', 'seat or end'] },
    { tag: 'CONCEPT', n: 'Ticket numbers', h: 'How do we print C1 when the first index is zero?',
      p: ['The ticket printer numbers seats from one. With `for number, seat in enumerate(row, start=1)`, the first pair contains the number one and the first state in the row. The counter advances once for each item the iterator supplies. It does not skip the first seat. Using `row[number]` here would inspect the second seat while the printer was still labelling the first.',
          'For a display that needs both a label and the current state, enumeration also works on a stream without indexing. A search that looks ahead in a list can justify `range(len(row) - 1)` instead. The last starting index then leaves room for `row[i + 1]`. A full `range(len(row))` would reach beyond the row on the final attempt to inspect a neighbour.'],
      c: ['key', 'A printed number and a list index can differ by one.'], on: ['labels'], o: { mem: { l: 'Ticket numbers', c: ['index 0', 'start at 1', 'ticket C1'], hl: [2] } },
      f: [['labels', 'mem', 'good', 'start at 1']], note: 'enumerate(row, start=1)', m: ['index 0', 'start at 1', 'ticket C1'] },
    { tag: 'CONCEPT', n: 'Short feeds', h: 'Where did the last seat label go?',
      p: ['The cinema imports printed labels separately from availability. With labels C1, C2 and C3 but only two states, `zip(labels, states)` yields two pairs. The third label never reaches the loop body. Ordinary zip finishes as soon as one input ends, without complaining about any leftover items. A clerk counting displayed seats could mistake a broken feed for a shorter row.',
          'The same stopping rule can be useful when pairing each seat with its neighbour. For a list, `zip(row, row[1:])` pairs the first state with the second and the second with the third. The shifted list is deliberately one item shorter. Its exhaustion prevents an attempt to pair the final seat with a neighbour beyond the wall. Slicing does allocate a second list.'],
      c: ['key', 'Decide whether unequal lengths reflect a broken feed or deliberate overlap.'], on: ['labels'], o: { mem: { l: 'Short feeds', c: ['3 seats', 'shift one', '2 pairs'], hl: [2] } },
      f: [['labels', 'mem', 'good', 'shift one']], note: 'pairs = zip(row, row[1:])', m: ['3 seats', 'shift one', '2 pairs'] },
    { tag: 'SOLUTION', n: 'Late mismatch', h: 'Can strict zip prevent a partial update?',
      p: ['When each label requires a state, use `zip(labels, states, strict=True)`. Constructing the zip object performs no length comparison. With three labels and two states, the desk can already have published C1 and C2 when the next request raises `ValueError`. Breaking after the first display update could hide the mismatch entirely because nobody asks for the offending pair at the end of the row.',
          'For a row that must appear all at once, collect the pairs into a list before publishing any of them. A failed conversion leaves the display untouched. If the clerk needs a diagnostic showing every missing state, use `itertools.zip_longest` with a distinct fill value. The third pair then contains C3 and the marker, so the desk can flag C3 for inspection.'],
      c: ['tip', 'Exhaust strict zip before committing updates that must succeed together.'], on: ['labels'], o: { mem: { l: 'Late mismatch', c: ['3 vs 2', 'request third', 'ValueError'], hl: [2] } },
      f: [['labels', 'mem', 'good', 'request third']], note: 'pairs = list(zip(labels, states, strict=True))', m: ['3 vs 2', 'request third', 'ValueError'] },
    { tag: 'THEORY', n: 'Normal exit', h: 'What enables the else suite of a loop?',
      p: ['The `else` aligned with a `for` runs when its iterator is exhausted. On a `while` it runs when the condition becomes false. A `break` from that loop skips the suite. A `continue` merely advances to the next iteration, so skipping every occupied seat can still lead to the refusal message. The last test inside the body has no special control over that message.',
          'A closed row supplies no candidates at all. Its iterator is exhausted immediately and the loop’s `else` runs without a single visit to the body. Saying that the suite runs whenever there was no break needs one qualification. A return from the function or an exception escaping the search also transfers control away before normal completion can reach the refusal.'],
      c: ['key', 'The refusal belongs to normal completion, including zero iterations.'], on: ['search'], o: { mem: { l: 'Normal exit', c: ['empty row', 'exhaust', 'run else'], hl: [2] } },
      f: [['search', 'mem', 'good', 'exhaust']], note: 'for seat in row:', m: ['empty row', 'exhaust', 'run else'] },
    { tag: 'SOLUTION', n: 'First pair', h: 'How does the desk offer exactly one pair?',
      p: ['For a list of availability flags, take `pairs = zip(row, row[1:])`. Loop over `enumerate(pairs, 1)` with the target `number, (left, right)`. The number names the first seat of each pair. When `left and right` succeeds, offer that number and the next one, then break. In the row `[False, True, True]`, the first candidate fails and the second offers C2 and C3.',
          'Align the refusal’s `else` with the `for`. Aligning it with the inner `if` would print a refusal on the failed first candidate before finding the successful second one. A single free seat produces no pair, so the loop version still refuses correctly. Three consecutive free seats generate two potential offers, but the break stops the second offer from reaching the couple.'],
      c: ['tip', 'Break on the first offer and refuse only after all candidates fail.'], on: ['search'], o: { mem: { l: 'First pair', c: ['C2 and C3', 'break', 'skip refusal'], hl: [2] } },
      f: [['search', 'mem', 'good', 'break']], note: 'for number, (left, right) in enumerate(pairs, 1):', m: ['C2 and C3', 'break', 'skip refusal'] },
    { tag: 'PROBLEM', n: 'Skipped holds', h: 'Why does removing two expired holds leave one behind?',
      p: ['Before searching, the desk releases expired reservations from a list of holds. The first two entries, C1 and C2, have both expired. Removing C1 shifts C2 into position zero. The forward list iterator has already advanced its next index to one. It therefore visits C3 next and leaves the expired hold on C2 blocking a pair the clerk could sell.',
          'Scan a snapshot such as `holds.copy()` when each release must remove an entry from the original list. For a bulk cleanup, build the surviving entries in a separate pass. Assigning them to `holds[:]` preserves the list object that the display already references. Simply binding `holds` to a new list would leave that display showing both expired reservations until it refreshed its reference.'],
      c: ['warn', 'Deleting an entry moves later items behind the next index.'], bad: ['row'], o: { mem: { l: 'Skipped holds', c: ['C1 removed', 'shift C2', 'C2 skipped'], hl: [2] } },
      f: [['row', 'mem', 'bad', 'shift C2']], note: 'holds[:] = [h for h in holds if h.active]', m: ['C1 removed', 'shift C2', 'C2 skipped'] },
    { tag: 'PROBLEM', n: 'Live keys', h: 'Can the clerk delete seat keys during a scan?',
      p: ['The desk also tracks holds in a dictionary keyed by ticket number. Deleting a key during iteration changes its size. In CPython, advancing the iterator after that change raises `RuntimeError`. A set of blocked seats has a similar size check. Code should avoid structural changes during either traversal. An exception is a possible consequence, never a reliable detector of every edit.',
          'Iterate over `list(holds)` to take a snapshot of dictionary keys before deleting expired entries. For the set, traverse `blocked.copy()` or build a new set of remaining blocks. Updating the value of an existing dictionary key without changing the keys is a different operation. The clerk can mark a known hold inactive during the scan and remove inactive keys in a later pass.'],
      c: ['warn', 'Snapshot the keys before changing the live collection’s size.'], bad: ['row'], o: { mem: { l: 'Live keys', c: ['live keys', 'delete', 'iteration at risk'], hl: [2] } },
      f: [['row', 'mem', 'bad', 'delete']], note: 'for number in list(holds):', m: ['live keys', 'delete', 'iteration at risk'] },
    { tag: 'CONCEPT', n: 'Several rows', h: 'How can one match stop the entire cinema search?',
      p: ['The clerk now accepts a pair in any row. A break inside the seat loop leaves the row loop running, so a later row could replace the first offer. Put both loops inside `find_pair` and return the row label and seat numbers immediately on success. A final `return None` after both loops handles a cinema with no qualifying pair in any open row.',
          'In a rectangular cinema, `itertools.product(rows, starts)` can supply row labels and candidate starting positions to one loop. Its single break ends the whole scan. The product pools its input iterables before producing combinations, so use finite inputs. For rows of different lengths, deriving the starting positions separately inside each row avoids checking whether a position exists in that row before testing the seats.'],
      c: ['key', 'Return exits the whole helper even from the inner loop.'], on: ['search'], o: { mem: { l: 'Several rows', c: ['two loops', 'return', 'one offer'], hl: [2] } },
      f: [['search', 'mem', 'good', 'return']], note: 'return label, number, number + 1', m: ['two loops', 'return', 'one offer'] },
    { tag: 'CONCEPT', n: 'Next request', h: 'When should the desk stop reading seat requests?',
      p: ['If the desk has a queue in memory, `while requests` expresses the stopping condition before each removal. A service that reveals its closing signal only after a read may fit `while True` better. Read once, break on the closing signal, then search for seats. Testing the returned request for truth would also discard an empty request that deserves an error message.',
          'For a service returning the string `"CLOSE"` at shutdown, `iter(read_request, "CLOSE")` repeatedly calls the function with no arguments. The iterator stops when a result compares equal to the marker and excludes that result. A `for` consuming it can finish normally and run its closing report. An explicit break on the marker in a `while True` loop would skip that loop’s else.'],
      c: ['key', 'A callable iterator turns a matching result into exhaustion.'], on: ['desk'], o: { mem: { l: 'Next request', c: ['CLOSE', 'compare', 'end of input'], hl: [2] } },
      f: [['desk', 'mem', 'good', 'compare']], note: 'for request in iter(read_request, "CLOSE"):', m: ['CLOSE', 'compare', 'end of input'] },
    { tag: 'INTERVIEW', n: 'Explain else', h: 'Would you keep loop else in a booking review?',
      p: ['I would keep it for a short row search where the only break means the clerk found a pair. The refusal then describes precisely what exhaustion established. If another break cancels the search when the desk closes, skipping the refusal no longer proves there was an offer. I would separate cancellation from success with explicit returns carrying distinct results for the ticket printer.',
          'I would also check any use of `number` after the loop. A for target remains bound to the last item assigned in the surrounding scope. After an unsuccessful scan that item is just the last candidate. After an empty scan the variable keeps an earlier binding or may be unbound. Reading it as evidence of success could print a ticket from yesterday’s search.'],
      c: ['tip', 'The last assigned seat number cannot prove that a pair matched.'], on: ['search'], o: { mem: { l: 'Explain else', c: ['no pairs', 'no binding', 'old value possible'], hl: [2] } },
      f: [['search', 'mem', 'good', 'no binding']], note: 'if left and right:', m: ['no pairs', 'no binding', 'old value possible'] },
    { tag: 'RECAP', n: 'Desk checks', h: 'Which seating plans expose a broken search?',
      p: ['Give the desk an empty row, then a row with just C1 free. Both should produce one refusal because there is no candidate pair. Next try a row with C1 occupied and C2 and C3 free. One offer and no refusal checks both the numbering and the placement of the else. An entirely free row should produce just the first offer.',
          'Finally, shorten the state feed by one item while leaving all printed labels intact. The desk should reject that update before displaying any new seats. Restore the feed and expire two neighbouring holds together. Verify that both seats become available before the next search. These checks distinguish a broken import and a skipped removal from a genuine shortage of neighbouring seats.'],
      c: ['key', 'Check the import, the available pairs and the number of offers separately.'], on: ['desk'], o: { mem: { l: 'Desk checks', c: ['one seat', 'no pair', 'one refusal'], hl: [2] } },
      f: [['desk', 'mem', 'good', 'no pair']], note: 'assert list(zip([True], [])) == []', m: ['one seat', 'no pair', 'one refusal'] },
  ],
  code: { title: 'PYTHON', name: 'cinema.py', src: `def offer(label, row):
    pairs = zip(row, row[1:])
    for number, (left, right) in enumerate(pairs, 1):
        if left and right:
            print("Offer", label, number, number + 1)
            break
    else:
        print("No pair in", label)


rows = {
    "A": [],
    "B": [True],
    "C": [False, True, True],
    "D": [True, True, True],
    "E": [True, False, True],
}
for label, row in rows.items():
    offer(label, row)`, out: `No pair in A
No pair in B
Offer C 2 3
Offer D 1 2
No pair in E
` },
  codes: [{ title: 'PYTHON', name: 'feed.py', src: `from itertools import zip_longest

labels = ["C1", "C2", "C3"]
states = [False, True]
display = {}
try:
    pending = list(zip(labels, states, strict=True))
    display.update(pending)
except ValueError:
    print("Incomplete row")
print("Published", display)

for label, state in zip_longest(labels, states):
    if state is None:
        print("Check", label)

states.append(True)
display.update(zip(labels, states, strict=True))
print("Published", display)`, out: `Incomplete row
Published {}
Check C3
Published {'C1': False, 'C2': True, 'C3': True}
` }],
  quiz: [
    ['What does an empty row trigger in the search?', ['A first offer', 'A refusal', 'An index error'], 1, 'The pair iterator is immediately exhausted.'],
    ['Which operation can detect missing seat states?', ['`zip(labels, states)`', '`enumerate(states)`', '`list(zip(labels, states, strict=True))`'], 2, 'Consuming the entire strict zip exposes an uneven feed.'],
    ['What exits both loops inside find_pair?', ['`return pair`', '`break`', '`continue`'], 0, 'Return exits the enclosing function.'],
  ],
  cheat: ['`for` drives an iterator until exhaustion.', '`enumerate(row, 1)` starts labels at one.', '`zip` stops at the shortest input.', 'Consume strict zip before publishing.', 'Loop `else` runs on normal completion.', 'Iterate over a snapshot before deleting.', 'Use `return` to leave nested searches.', '`iter(read, stop)` excludes the stop value.'],
  }),
'unpacking-walrus': lesson({
  min: 28,
  learn: ['Validate record width', 'Capture optional fields', 'Trace assignment order', 'Combine delivery metadata', 'Forward call arguments', 'Choose a walrus condition'],
  met: ['Input', 'Operation', 'Result'],
  boxes: [['line', 'Log line', 'doc', 'raw record'], ['fields', 'Fields', 'layers', 'parsed columns'], ['send', 'Dispatch', 'user', 'delivery options'], ['read', 'Reader', 'clock', 'next chunk']],
  extra: { mem: { k: 'chips', x: 500, y: 300, w: 800, l: 'LOG LINE', c: [] } },
  steps: [
    { tag: 'SETUP', n: 'Extra column', h: 'Why did adding a driver note stop the delivery import?',
      p: ['The dispatch log used to send three fields per line. The reader split `"D7,Lee,sent"` at commas and assigned the result to `code, driver, state`. A new device appends a note after the state. Now `"D8,Ivy,held,gate locked"` produces four fields. The assignment raises `ValueError` before the importer can record that D8 needs another delivery attempt when the driver returns to the depot.',
          'In the failing statement `a, b, c = line`, the name `line` must already refer to a sequence of fields. Passing the original text would unpack individual characters, including commas. For this simplified log, commas never appear inside a field. Split once at the input boundary and decide which positions are required before allowing the new device to supply extra notes.'],
      c: ['key', 'Unpack parsed fields at the boundary where the record shape is known.'], on: ['line'], o: { mem: { l: 'Extra column', c: ['D8', 'split', '4 fields'], hl: [2] } },
      f: [['line', 'mem', 'good', 'split']], note: 'fields = text.split(",")', m: ['D8', 'split', '4 fields'] },
    { tag: 'THEORY', n: 'Exact count', h: 'Does the reader need a list with a known length?',
      p: ['Ordinary unpacking accepts any iterable. With `code, driver, state = fields`, the reader requests three values in order and checks that there is no fourth. A generator supplying decoded columns can satisfy this contract without exposing a length or supporting indexing. A dictionary also qualifies, but iterating it supplies its keys. Three keys could fit perfectly while delivering the wrong data.',
          'A two-field record runs out before the state arrives and raises `ValueError` for too few values. A fourth field causes the corresponding excess error. With an iterator, discovering that excess can consume the first unexpected item. A recovery routine that then tries to read the note from the same iterator can miss it. Retain the original text if a rejected delivery needs another parsing attempt.'],
      c: ['key', 'An exact target count also checks for an unexpected next value.'], on: ['fields'], o: { mem: { l: 'Exact count', c: ['3 targets', '4th item', 'ValueError'], hl: [2] } },
      f: [['fields', 'mem', 'good', '4th item']], note: 'code, driver, state = fields', m: ['3 targets', '4th item', 'ValueError'] },
    { tag: 'CONCEPT', n: 'Optional notes', h: 'What shape does the notes field have on old records?',
      p: ['Use `code, driver, state, *notes = fields` to require the original three positions and collect every extra column. The old device gives `notes` an empty list. One extra note gives a list of one string, even if the incoming fields were a tuple. The dispatcher can now iterate over notes without branching on the device that supplied the record to the importer.',
          'Another device keeps the state at the end. Its layout calls for `code, driver, *notes, state = fields`. The final target reserves one value from the right and the star receives what remains in the middle. The three fixed targets still require three values. Only one starred target is allowed at this level because two would leave the division of notes unspecified.'],
      c: ['key', 'A starred target receives a fresh list, including for an empty remainder.'], on: ['fields'], o: { mem: { l: 'Optional notes', c: ['3 fields', 'collect extras', '[]'], hl: [2] } },
      f: [['fields', 'mem', 'good', 'collect extras']], note: 'code, driver, state, *notes = fields', m: ['3 fields', 'collect extras', '[]'] },
    { tag: 'CONCEPT', n: 'Nested routes', h: 'How can the scanner name the depot but ignore the bay?',
      p: ['A decoder enriches each delivery with a route pair. One record now looks like `("D8", ("North", 4), "held")`. The target `code, (depot, _), state` checks the outer three positions and then unpacks the route into two more names. If the route contains only a depot, the inner assignment fails even though the outer record had the expected width of three fields.',
          'Put that same target in `for code, (depot, _), state in deliveries` and each record is unpacked before its loop body runs. The underscore is an ordinary name by convention here. It receives the bay and a later assignment can overwrite it. If malformed routes need a separate report, iterate over whole records and unpack inside a protected block in the body.'],
      c: ['key', 'Each nested target checks its own part of every record.'], on: ['fields'], o: { mem: { l: 'Nested routes', c: ['North and 4', 'unpack', 'depot North'], hl: [2] } },
      f: [['fields', 'mem', 'good', 'unpack']], note: 'for code, (depot, _), state in deliveries:', m: ['North and 4', 'unpack', 'depot North'] },
    { tag: 'THEORY', n: 'Swap depots', h: 'Why can two route names trade places safely?',
      p: ['The return trip reverses the pickup and dropoff depots. In `pickup, dropoff = dropoff, pickup`, Python evaluates the entire right side before assigning either target. Both expressions therefore see the outbound route. The first assignment cannot erase the pickup needed by the second. Two ordinary statements in the same order would leave both names referring to the former dropoff depot.',
          'This rule also governs `code, state = read_code(), read_state()`. The calls run from left to right before the assignments begin. If reading the state raises an exception, neither name receives a new value from this assignment. The successful read of the code has still advanced the reader. Evaluating both expressions first gives no automatic rollback of the input stream after a failed read.'],
      c: ['key', 'Both old depot references are available before either name changes.'], on: ['fields'], o: { mem: { l: 'Swap depots', c: ['North to East', 'swap', 'East to North'], hl: [2] } },
      f: [['fields', 'mem', 'good', 'swap']], note: 'pickup, dropoff = dropoff, pickup', m: ['North to South', 'swap', 'South to North'] },
    { tag: 'PROBLEM', n: 'Moving index', h: 'Which delivery does the second target update?',
      p: ['The importer tracks a current position `i` and a list of retry counts `a`. Start with `i = 0` and `a = [4, 5]`. The statement `i, a[i] = 1, 9` first evaluates the numbers one and nine. Python then assigns targets from left to right. By the time it evaluates the subscription target, `i` already holds one, so the list becomes `[4, 9]`.',
          'To change the old position, write the subscription first or save the previous index under a separate name. This order matters on failure too. If the list has only one entry, assigning to `a[1]` raises `IndexError` after `i` has already changed. A retry handler that assumes both writes succeeded together could skip the original delivery when it resumes processing the log.'],
      c: ['warn', 'Target expressions can see changes made by earlier targets.'], bad: ['fields'], o: { mem: { l: 'Moving index', c: ['i becomes 1', 'write a[i]', '[4, 9]'], hl: [2] } },
      f: [['fields', 'mem', 'bad', 'write a[i]']], note: 'i, a[i] = 1, 9', m: ['i becomes 1', 'write a[i]', '[4, 9]'] },
    { tag: 'CONCEPT', n: 'Merge options', h: 'Which delivery instructions survive a merge?',
      p: ['Dispatch combines a morning list `a` and an evening list `b` with `[*a, *b]`. Each star contributes the items of its iterable in sequence. Both appearances of a repeated delivery remain in the new list. The outer list is new, but the delivery dictionaries inside it are still shared. Editing a dictionary through the combined list can therefore alter the morning report.',
          'For delivery options use `{**defaults, **given}`. When both mappings supply `"priority"`, the later value from the delivery wins. The key retains the position it first occupied in the result. With two ordinary dictionaries, `defaults | given` also creates a merged dictionary with right-hand precedence. Neither expression recursively merges a nested address. A replacement address must include every part the driver needs.'],
      c: ['key', 'A later mapping replaces a whole value for a repeated key.'], on: ['send'], o: { mem: { l: 'Merge options', c: ['normal', 'apply override', 'urgent'], hl: [2] } },
      f: [['send', 'mem', 'good', 'apply override']], note: 'options = {**defaults, **given}', m: ['normal', 'apply override', 'urgent'] },
    { tag: 'CONCEPT', n: 'Call binding', h: 'Why does the same duplicate fail in a function call?',
      p: ['The sender accepts `send(code, state, *, priority)`. Prepare `args = ("D8", "held")` and `kw = {"priority": "urgent"}`. The call `send(*args, **kw)` expands the iterable into positional arguments and the mapping into named arguments. Every key used through the double star must be a string. A numeric field identifier can live in a dictionary but cannot serve as a keyword name.',
          'Calling `send(*args, **defaults, **given)` with two priority entries raises `TypeError` before the sender body runs. The call must bind each argument only once. A keyword for `state` would also collide with the second positional argument. If overrides are intentional, merge the two option mappings first and expand the combined result once, after checking for names already supplied by position in the delivery tuple.'],
      c: ['key', 'Resolve intended overrides before expanding a mapping into a call.'], on: ['send'], o: { mem: { l: 'Call binding', c: ['two priorities', 'bind', 'TypeError'], hl: [2] } },
      f: [['send', 'mem', 'good', 'bind']], note: 'send(*args, **kw)', m: ['two priorities', 'bind', 'TypeError'] },
    { tag: 'CONCEPT', n: 'Read once', h: 'How can the loop test and keep the same chunk?',
      p: ['The delivery reader returns a nonempty text chunk on success and `""` at the end. In `while chunk := read()`, the assignment expression calls the reader once, binds the returned string to `chunk` and supplies that same string to the condition. The body can now process the text that passed the test. Calling the reader again inside the body would skip that text.',
          'When the final call returns the empty string, the binding still happens. After normal exhaustion, `chunk` holds the closing value. This pattern relies on every useful chunk being true. If the reader instead yields parsed lists and an empty batch is meaningful, test `while (batch := read()) is not None` with a reader whose end marker is actually `None` at the end of the log.'],
      c: ['key', 'The last failed truth test still assigns the returned value.'], on: ['read'], o: { mem: { l: 'Read once', c: ['read once', 'bind chunk', 'test chunk'], hl: [2] } },
      f: [['read', 'mem', 'good', 'bind chunk']], note: 'while chunk := read():', m: ['read once', 'bind chunk', 'test chunk'] },
    { tag: 'PROBLEM', n: 'Boolean count', h: 'Why did the extra column report print True?',
      p: ['The importer wants to log the number of fields when a record includes notes. In `if n := len(fields) > 3`, the comparison binds more tightly than the assignment expression. Python stores its Boolean result in `n`. A four-field delivery enters the desired branch, so a test checking only whether the warning appeared would miss the incorrect count in that warning.',
          'Write `if (n := len(fields)) > 3` to bind the integer before comparing it. A bare assignment expression can serve as the whole condition of an if or while statement. Parentheses are required in a comprehension filter such as `[n for row in rows if (n := len(row))]`. They are also required around an assignment expression used as a standalone expression statement.'],
      c: ['warn', 'Group the assignment around exactly the value the report needs.'], bad: ['read'], o: { mem: { l: 'Boolean count', c: ['4 fields', 'bind count', 'n is 4'], hl: [2] } },
      f: [['read', 'mem', 'bad', 'bind count']], note: 'if (n := len(fields)) > 3:', m: ['4 fields', 'bind count', 'n is 4'] },
    { tag: 'VERSION', n: 'Batch expansion', h: 'How can a variable number of log batches be combined?', v: 'Python 3.15',
      p: ['Python 3.15 adds unpacking in comprehensions through PEP 798. If each row contains delivery codes from one device, `[*row for row in rows]` extends the result with every code from each row. An empty row contributes nothing. A row containing two codes contributes two positions. The older spelling `[code for row in rows for code in row]` visits the codes in the same order.',
          'For successive mappings of delivery states, `{**d for d in dicts}` combines entries into one dictionary. A later state for D8 replaces the earlier one, so the final report reflects the order in which the devices were read. A list of mappings would preserve the history instead. On Python 3.14 these unpacking comprehensions fail during parsing, even inside an uncalled function.'],
      c: ['key', 'Expand each batch once and choose an order for conflicting updates.'], on: ['fields'], o: { mem: { l: 'Batch expansion', c: ['held then sent', 'merge', 'sent'], hl: [2] } },
      f: [['fields', 'mem', 'good', 'merge']], note: 'latest = {**d for d in dicts}', m: ['held then sent', 'merge', 'sent'] },
    { tag: 'INTERVIEW', n: 'Walrus review', h: 'Where would you remove an assignment expression?',
      p: ['I would keep a single read in a loop condition when the body needs that exact chunk. I would split a condition that decodes a line, checks a route and computes a retry count through several assignments. A failed early check could skip later bindings. Separate statements let a reviewer see which values exist when the importer logs a rejected delivery.',
          'A walrus in a comprehension normally binds its name in the containing scope. In `[n for row in rows if (n := len(row)) > 3]`, the iteration name `row` stays local to the comprehension, while `n` can survive with the last length tested, even for a rejected row. If the input is empty, the assignment never runs. I would avoid treating that name as a reliable summary.'],
      c: ['tip', 'An assignment in a filter can outlive the row that triggered it.'], on: ['read'], o: { mem: { l: 'Walrus review', c: ['last row short', 'test length', 'n still set'], hl: [2] } },
      f: [['read', 'mem', 'good', 'test length']], note: 'sizes = [n for row in rows if (n := len(row)) > 3]', m: ['last row short', 'test length', 'n still set'] },
    { tag: 'RECAP', n: 'Replay D8', h: 'Can the importer keep a note and send one priority?',
      p: ['Replay D8 with its gate note after a three-field record from the old device. The fixed targets should identify the same positions in both records. Check that the first notes list is empty and the second contains one complete note. Then replay a record with no state. The importer must reject it before dispatch can mistake a missing field for an optional note.',
          'For the retry, let the device override the default priority. Inspect the merged options and verify that the sender receives exactly one priority argument. Record the field count as four, then run the reader to exhaustion and check that the final empty chunk produced no delivery. Together these checks cover the boundaries where expansion, binding and truth tests affect the dispatch log.'],
      c: ['key', 'Check record width, call binding and the reader’s closing value separately.'], on: ['send'], o: { mem: { l: 'Replay D8', c: ['D8', 'collect notes', 'one note'], hl: [2] } },
      f: [['send', 'mem', 'good', 'collect notes']], note: 'assert notes == ["gate locked"]', m: ['D8', 'collect notes', 'one note'] },
  ],
  code: { title: 'PYTHON', name: 'delivery.py', src: `def send(code, state, *, priority):
    print(code, state, priority)


lines = [
    "D7,Lee,sent",
    "D8,Ivy,held,gate locked",
    "D9,Paz",
]
defaults = {"priority": "normal"}
for text in lines:
    fields = text.split(",")
    try:
        code, driver, state, *notes = fields
    except ValueError:
        print("Incomplete", text)
        continue
    print(driver, notes)
    given = {"priority": "urgent"} if notes else {}
    options = {**defaults, **given}
    args = (code, state)
    send(*args, **options)`, out: `Lee []
D7 sent normal
Ivy ['gate locked']
D8 held urgent
Incomplete D9,Paz
` },
  codes: [{ title: 'PYTHON', name: 'chunks.py', src: `chunks = iter(["D7,Lee,sent", "D8,Ivy,held,gate locked", ""])


def read():
    return next(chunks)


counts = []
while chunk := read():
    fields = chunk.split(",")
    if (n := len(fields)) > 3:
        print(fields[0], "fields", n)
    counts.append(n)
print("Widths", counts)
print("End", repr(chunk))

i = 0
i, counts[i] = 1, 9
print("After edit", i, counts)`, out: `D8 fields 4
Widths [3, 4]
End ''
After edit 1 [3, 9]
` }],
  quiz: [
    ['What does `*notes` receive after exactly three fixed fields?', ['`None`', '`()`', '`[]`'], 2, 'A star collects the remainder in a list.'],
    ['Which merge lets the device override defaults?', ['`{**defaults, **given}`', '`{**given, **defaults}`', '`[defaults, given]`'], 0, 'The rightmost mapping supplies repeated values.'],
    ['What does `if n := len(fields) > 3` bind?', ['A field count', 'A Boolean', 'A field list'], 1, 'The comparison happens before the assignment.'],
  ],
  cheat: ['Unpack any iterable by position.', 'A starred target collects a list.', 'Nested targets check nested shapes.', 'The right side finishes before any write.', 'Targets bind from left to right.', 'Later mapping entries win in displays.', 'Duplicate keywords fail in calls.', 'Group `:=` before a comparison to keep the original value.'],
  }),
'comprehensions': lesson({
  min: 28,
  learn: ['Build a pass list', 'Preserve missing scores', 'Resolve duplicate candidates', 'Transpose a marks table', 'Predict closure results', 'Choose a lazy scan'],
  met: ['Input', 'Operation', 'Result'],
  boxes: [['scores', 'Exam results', 'doc', 'raw marks'], ['report', 'Report', 'layers', 'selected rows'], ['scope', 'Names', 'user', 'candidate bindings'], ['stream', 'Score stream', 'clock', 'one pass']],
  extra: { mem: { k: 'chips', x: 500, y: 300, w: 800, l: 'EXAM RESULTS', c: [] } },
  steps: [
    { tag: 'SETUP', n: 'Pass list', h: 'What is the five-line grading loop trying to say?',
      p: ['The exam office receives pairs of candidate names and integer scores. Its five-line report starts with an empty list, loops over those pairs, tests the pass mark of 60, formats a passing name in uppercase and appends the label. The office wants one label for each passing entry in arrival order. Reading the loop means tracing which path reaches the append.',
          'Write `[name.upper() for name, score in results if score >= 60]` to put the label and its selection rule in one expression. For Ivy with 72, Lee with 48 and Paz with 60, the report contains IVY and PAZ. The boundary score qualifies. Changing the comparison to a strict greater-than would silently remove Paz even though the label formatting still worked.'],
      c: ['key', 'The pass list needs one label per qualifying entry in input order.'], on: ['scores'], o: { mem: { l: 'Pass list', c: ['3 entries', 'pass mark 60', '2 labels'], hl: [2] } },
      f: [['scores', 'mem', 'good', 'pass mark 60']], note: 'passed = [name.upper() for name, score in results if score >= 60]', m: ['3 entries', 'pass mark 60', '2 labels'] },
    { tag: 'THEORY', n: 'Execution order', h: 'When does the office format each name?',
      p: ['Although `name.upper()` appears first on the page, Python starts by evaluating the iterable expression for the leftmost `for`. It takes a result and unpacks the name and score. Next it evaluates the trailing condition. Only a passing score reaches the expression producing the label. That label enters the new list before the next result is requested from the exam office’s input stream.',
          'Suppose a missing score now appears as `None`. A report of adjusted marks can use `[s + 2 for s in scores if s is not None]`. The filter runs early enough to protect the addition. It cannot protect unpacking in a loop target. A result containing only a name would fail during binding before a condition on the score could run.'],
      c: ['key', 'Binding precedes filtering and filtering precedes the output expression.'], on: ['report'], o: { mem: { l: 'Execution order', c: ['None', 'skip addition', 'no entry'], hl: [2] } },
      f: [['report', 'mem', 'good', 'skip addition']], note: 'adjusted = [s + 2 for s in scores if s is not None]', m: ['None', 'skip addition', 'no entry'] },
    { tag: 'CONCEPT', n: 'Missing marks', h: 'Should a missing score remove a candidate’s position?',
      p: ['The office needs an average of recorded marks and a separate line for every candidate on a seating chart. The selection `[s for s in scores if s is not None]` removes missing submissions before calculating the average. A mark of zero survives. Filtering with `if s` instead would also remove genuine zeros, which could raise the reported average for the entire class.',
          'For the chart, use `[s if s is not None else "absent" for s in scores]`. The conditional expression chooses a value for every position that reaches it. Given `[72, None, 0]`, the chart keeps three positions and places the absence between two scores. Using the average’s shorter list beside the original candidates would wrongly give the absent candidate the zero.'],
      c: ['key', 'A trailing filter can shorten the chart. A conditional expression fills a position.'], on: ['report'], o: { mem: { l: 'Missing marks', c: ['3 candidates', 'label absence', '3 positions'], hl: [2] } },
      f: [['report', 'mem', 'good', 'label absence']], note: 'chart = [s if s is not None else "absent" for s in scores]', m: ['3 candidates', 'label absence', '3 positions'] },
    { tag: 'CONCEPT', n: 'Retakes', h: 'Which score survives a second attempt?',
      p: ['Ivy first scores 72 and later scores 65. Building `{name: score for name, score in results}` stores 65 under Ivy because the later assignment replaces the earlier value. The key stays in its original insertion position. This gives the most recent score only when the input is chronological. It would give the wrong answer for a policy that awards the higher mark.',
          'To count candidates who passed at least once, use `{name for name, score in results if score >= 60}`. The two passing attempts contribute one name. If the second score were 45, Ivy would still appear in this set, while filtering the latest score dictionary would exclude her. Print a sorted list when the office needs alphabetical names because set iteration has no promised order.'],
      c: ['key', 'Choose between the latest attempt and any passing attempt before collapsing duplicates.'], on: ['report'], o: { mem: { l: 'Retakes', c: ['Ivy 72', 'retake 65', 'Ivy 65'], hl: [2] } },
      f: [['report', 'mem', 'good', 'retake 65']], note: 'latest = {name: score for name, score in results}', m: ['Ivy 72', 'retake 45', 'Ivy 45'] },
    { tag: 'CONCEPT', n: 'Two loops', h: 'Which class contributes the first marks to a flat list?',
      p: ['Morning and evening classes submit separate lists of marks. In `[score for group in classes for score in group]`, read the two clauses from left to right as nested loops. The first selects a class and the second visits its scores. With `[[72, 48], [], [60]]`, the result is `[72, 48, 60]`. The empty class contributes no item and leaves no boundary in the list.',
          'A filter applies where it appears among the clauses. To skip provisional classes, put `if group.final` immediately after `for group in classes` when each group is a record with a marks attribute. Follow it with `for score in group.marks`. Putting the class check after that second loop would access provisional marks first and repeat the same decision for every score.'],
      c: ['key', 'Each inner loop finishes before the next class begins.'], on: ['scores'], o: { mem: { l: 'Two loops', c: ['2 plus 1', 'flatten', '3 marks'], hl: [2] } },
      f: [['scores', 'mem', 'good', 'flatten']], note: 'flat = [score for group in classes for score in group]', m: ['2 plus 1', 'flatten', '3 marks'] },
    { tag: 'PROBLEM', n: 'Transpose', h: 'How do rows of candidates become rows of exam papers?',
      p: ['Take a rectangular table `[[72, 81], [48, 55], [60, 64]]`. Each row belongs to a candidate and each column to a paper. A flat comprehension with two for clauses would produce six numbers and lose the groups. The examiners need two separate lists, one containing the three marks for paper one and another containing the three marks for paper two.',
          'Use `[[row[j] for row in table] for j in range(2)]`. For each paper index the inner comprehension builds a complete list, so the first result is `[72, 48, 60]`. A short row would raise `IndexError` at the missing column. When the expected width comes from the exam specification, validate every row against it before computing paper averages or extra columns may go unnoticed.'],
      c: ['warn', 'Put a list expression inside the outer comprehension to preserve groups.'], bad: ['report'], o: { mem: { l: 'Transpose', c: ['3 by 2', 'transpose', '2 by 3'], hl: [2] } },
      f: [['report', 'mem', 'bad', 'transpose']], note: 'papers = [[row[j] for row in table] for j in range(2)]', m: ['3 by 2', 'transpose', '2 by 3'] },
    { tag: 'THEORY', n: 'Class scope', h: 'Why does the pass mark disappear in a class definition?',
      p: ['A report function sets `score = "pending"` before building `[score for score in marks]`. Python isolates the comprehension’s iteration variable. After construction the function still sees its earlier string, even if the input had thousands of marks. An equivalent ordinary for statement would assign its target in the surrounding function and leave the final mark there after a nonempty pass.',
          'A class body can define `marks` and `cutoff` just above `[s for s in marks if s >= cutoff]`. The leftmost iterable expression can see the class’s marks. The filter cannot resolve cutoff through that class namespace. It can find a global of that name or raise `NameError`. A helper taking both marks and cutoff as arguments makes the grading policy explicit.'],
      c: ['key', 'The leftmost iterable and the filter can resolve names in different scopes.'], on: ['scope'], o: { mem: { l: 'Class scope', c: ['class cutoff', 'filter lookup', 'may fail'], hl: [2] } },
      f: [['scope', 'mem', 'good', 'filter lookup']], note: 'passed = select(marks, cutoff)', m: ['class cutoff', 'filter lookup', 'may fail'] },
    { tag: 'VERSION', n: 'Inlined reports', h: 'Why did the profiler lose a call after an upgrade?', v: 'Python 3.12',
      p: ['Before CPython 3.12, building a list comprehension typically involved creating and calling a short-lived function. PEP 709 lets CPython inline list, set and dictionary comprehensions into the enclosing code. A profiler tracing the grading function therefore sees fewer calls even when the same exam records are processed. Generator expressions still need a way to suspend execution between requested marks as the examiner advances through the report.',
          'The language still isolates the score variable. In CPython the implementation can save and restore an overlapping local while running the comprehension. Some inspection results do change. A traceback for a failed score conversion can lack the old `<listcomp>` frame, and `locals()` inside the comprehension can include surrounding function variables. Tests that count frames may therefore fail while every reported mark agrees.'],
      c: ['key', 'CPython removed a call while retaining the isolation of iteration names.'], on: ['scope'], o: { mem: { l: 'Inlined reports', c: ['CPython 3.12', 'inline', 'fewer frames'], hl: [2] } },
      f: [['scope', 'mem', 'good', 'inline']], note: 'marks = [int(raw) for raw in entries]', m: ['CPython 3.12', 'inline', 'fewer frames'] },
    { tag: 'PROBLEM', n: 'Late binding', h: 'Why do all three review buttons show Paz’s score?',
      p: ['The office creates callbacks with `[lambda: score for score in marks]` and calls them after the list is complete. Each function uses the same binding for the comprehension’s iteration variable. The lookup happens when the button is pressed. With marks 72, 48 and 60, every callback returns 60. Isolation from the surrounding function does nothing to separate callbacks created within the same comprehension.',
          'Use `[lambda score=score: score for score in marks]` to evaluate a default each time a function is created. The first button now returns 72 and the second returns 48. For these integer marks the saved references are enough. If the default captured a mutable result dictionary, later edits to that dictionary could still appear when the examiner opened the review.'],
      c: ['warn', 'A default captures the current reference when each callback is created.'], bad: ['scope'], o: { mem: { l: 'Late binding', c: ['3 callbacks', 'late lookup', 'all 60'], hl: [2] } },
      f: [['scope', 'mem', 'bad', 'late lookup']], note: 'buttons = [lambda score=score: score for score in marks]', m: ['3 callbacks', 'late lookup', 'all 60'] },
    { tag: 'CONCEPT', n: 'Early alert', h: 'Does an examiner need every mark to spot a failure?',
      p: ['The total for a paper can use `sum(score for score in marks if score is not None)`. The generator expression supplies recorded marks one at a time as the consumer asks for them. The sum still needs every included mark, but it needs no intermediate list of those marks. An empty input contributes zero, so the total alone cannot distinguish absence from a recorded zero.',
          'For an alert use `any(score < 60 for score in recorded)` with numeric marks. The first failure supplies a true value and ends the scan. Given 72, 48 and 60, the third comparison never happens. Building a list of comparisons inside `any` would perform all three before the call. A validation step hidden in those comparisons could therefore run a different number of times.'],
      c: ['key', 'The consumer decides how much of a generator expression runs.'], on: ['stream'], o: { mem: { l: 'Early alert', c: ['72 then 48', 'any', 'stop at 48'], hl: [2] } },
      f: [['stream', 'mem', 'good', 'any']], note: 'alert = any(score < 60 for score in recorded)', m: ['72 then 48', 'any', 'stop at 48'] },
    { tag: 'PROBLEM', n: 'Second report', h: 'Why does the same generator give a total of zero on Friday?',
      p: ['The office saves `passing = (s for s in marks if s >= 60)` and uses `list(passing)` for Thursday’s notice. By Friday, `sum(passing)` returns zero because the notice exhausted the generator. Saving the generator object keeps its current position. Store the selected marks in a list for repeated reports or create a fresh generator from a reusable source for each pass.',
          'Creating `(adjust(s) for s in load_marks() if s >= cutoff)` calls `load_marks()` immediately and obtains the outer iterator. The filter and adjustment run later as values are requested. Changing the cutoff before the first request can alter which marks qualify. A failure in the initial call can therefore occur before any report runs, while a bad conversion in the adjustment appears during consumption.'],
      c: ['warn', 'Creating the outer iterator happens now. The remaining work follows demand.'], bad: ['stream'], o: { mem: { l: 'Second report', c: ['used generator', 'sum again', '0'], hl: [2] } },
      f: [['stream', 'mem', 'bad', 'sum again']], note: 'passing = (s for s in marks if s >= 60)', m: ['used generator', 'sum again', '0'] },
    { tag: 'INTERVIEW', n: 'Plain loop', h: 'When would you reject a shorter grading expression?',
      p: ['I would keep a comprehension for a single report whose output follows directly from a mark and a simple condition. If every rejected score needs a message with a candidate number, a loop gives that action a clear place. A comprehension that calls a logging function for its side effects also builds a list of return values the examiner never reads.',
          'Consider a report that checks attendance, an appeal status and a minimum mark before converting a grade. Each failed condition requires a different explanation and conversion can raise `ValueError`. A loop with early continues and a narrow exception handler keeps those decisions beside their messages. Combining three conditions into one filter would discard the reason each candidate disappeared from the report.'],
      c: ['tip', 'Keep rejection reasons and conversion errors visible when they matter to the office.'], on: ['report'], o: { mem: { l: 'Plain loop', c: ['3 checks', 'record reason', 'audit trail'], hl: [2] } },
      f: [['report', 'mem', 'good', 'record reason']], note: 'for candidate in results:', m: ['3 checks', 'record reason', 'audit trail'] },
    { tag: 'RECAP', n: 'Report audit', h: 'Can the office explain every count on the final sheet?',
      p: ['Replay four attempts in order, with Ivy scoring 72, Lee missing the exam, Paz scoring 60 and Ivy retaking for 45. The chart should show four positions with one absence. The numeric list should contain three marks. Two different candidates passed at least once, yet only Paz passes under a latest-attempt rule. Check those names as well as the counts.',
          'For a second paper, validate the table width before transposing it for the examiners. Keep a reusable collection if both the notice and the totals need the same marks. Run the early alert separately and press each review button after construction. Those tests reveal a lost column, an exhausted source or a shared callback binding even when the headline pass count happens to be correct.'],
      c: ['key', 'Check the report’s unit of counting before comparing totals.'], on: ['report'], o: { mem: { l: 'Report audit', c: ['4 attempts', 'latest pass', 'Paz only'], hl: [2] } },
      f: [['report', 'mem', 'good', 'latest pass']], note: 'assert latest["Ivy"] == 45', m: ['4 attempts', 'latest pass', 'Paz only'] },
  ],
  code: { title: 'PYTHON', name: 'reports.py', src: `results = [("Ivy", 72), ("Lee", None), ("Paz", 60), ("Ivy", 45)]

passed = []
for name, score in results:
    if score is not None and score >= 60:
        label = name.upper()
        passed.append(label)

recorded = [(n, s) for n, s in results if s is not None]
labels = [n.upper() for n, s in recorded if s >= 60]
print(passed, labels)
print([s if s is not None else "absent" for n, s in results])

ever = {n for n, s in recorded if s >= 60}
latest = {n: s for n, s in results}
print(sorted(ever))
print(latest)
print([n for n, s in latest.items() if s is not None and s >= 60])`, out: `['IVY', 'PAZ'] ['IVY', 'PAZ']
[72, 'absent', 60, 45]
['Ivy', 'Paz']
{'Ivy': 45, 'Lee': None, 'Paz': 60}
['Paz']
` },
  codes: [{ title: 'PYTHON', name: 'papers.py', src: `table = [[72, 81], [48, 55], [60, 64]]
papers = [[row[j] for row in table] for j in range(2)]
print(papers)
print([sum(paper) for paper in papers])

marks = papers[0]
late = [lambda: score for score in marks]
saved = [lambda score=score: score for score in marks]
print([button() for button in late])
print([button() for button in saved])

passing = (score for score in marks if score >= 60)
print(list(passing))
print(sum(passing))

source = iter(marks)
print(any(score < 60 for score in source))
print(list(source))`, out: `[[72, 48, 60], [81, 55, 64]]
[180, 200]
[60, 60, 60]
[72, 48, 60]
[72, 60]
0
True
[60]
` }],
  quiz: [
    ['Which filter keeps a recorded zero?', ['`if score`', '`if score is not None`', '`if score > 0`'], 1, 'The identity check excludes only missing results.'],
    ['Which score survives in a dictionary for a repeated name?', ['The highest', 'The first', 'The last'], 2, 'Later entries overwrite earlier values.'],
    ['Which consumer can stop on the first failing mark?', ['`any(s < 60 for s in marks)`', '`sum(marks)`', '`list(marks)`'], 0, 'Any stops once the predicate is true.'],
  ],
  cheat: ['Read the for clauses from left to right.', 'A trailing `if` selects entries.', 'A conditional expression fills each retained position.', 'Dictionary duplicates keep the latest value.', 'Nested list expressions preserve groups.', 'The loop target stays isolated.', 'A callback default saves a reference.', 'Generators are single-pass iterators.'],
  }),
'pattern-matching': lesson({
  min: 26,
  learn: ['Route token lists', 'Distinguish tests from captures', 'Use starred tails', 'Read saved moves', 'Prioritize overlapping cases', 'Choose a dispatch strategy'],
  met: ['Command', 'Test', 'Action'],
  boxes: [['cmd', 'Command', 'doc', 'split words'], ['move', 'Movement', 'user', 'room exits'], ['save', 'Replay', 'layers', 'saved turns'], ['turn', 'Turn', 'clock', 'one action']],
  extra: { mem: { k: 'chips', x: 500, y: 300, w: 800, l: 'COMMAND', c: [] } },
  steps: [
    { tag: 'SETUP', n: 'Two words', h: 'Why does going north take three checks?',
      p: ['The adventure already splits each command into words. A player at the gate types “go north” and the game receives `["go", "north"]`. The movement branch starts with `if len(cmd) == 2 and cmd[0] == "go":`. Only inside that branch can the game safely read `cmd[1]`. Testing the first word before checking the length would turn a blank line into an `IndexError`.',
          'The next player types “take brass key”. A second branch needs a different length check and a slice to keep both words of the item. Now the tests describe part of the grammar and the indexing inside each branch describes the rest. With `case ["go", direction]:` the same line requires two words, checks the verb and gives the second word a useful name.'],
      c: ['key', 'The shape that admits a move also identifies its direction.'], on: ['cmd'], o: { mem: { l: 'Two words', c: ['go north', 'two words'], hl: [1] } },
      f: [['cmd', 'mem', 'good', 'split']], note: 'if len(cmd) == 2 and cmd[0] == "go":', m: ['go north', 'split', 'two words'] },
    { tag: 'THEORY', n: 'One turn', h: 'Can a move also trigger a second case?',
      p: ['Suppose the game reads commands from a queue with `match pending.pop(0):`. Python evaluates that subject expression once. Each case tries the same result in source order until one succeeds and its guard, if present, passes. Trying a second pattern after the movement pattern fails never removes another command from the queue. A chain of tests that each call `pop` would consume several turns.',
          'After a successful case runs, control resumes below the entire statement. The movement code needs no `break` to prevent a later case from also opening the gate. If every case misses, Python simply continues below the statement too. Put `case _:` last to report an unknown command. Otherwise a miss can reach an unconditional turn counter and charge the player for doing nothing.'],
      c: ['key', 'One subject can face many tests but at most one case body runs.'], on: ['turn'], o: { mem: { l: 'One turn', c: ['one command', 'at most one action'], hl: [1] } },
      f: [['turn', 'mem', 'good', 'select']], note: 'match pending.pop(0):', m: ['one command', 'select', 'at most one action'] },
    { tag: 'CONCEPT', n: 'Aliases', h: 'How can two verbs share a move?',
      p: ['The gate accepts both “go north” and “walk north”. In `case ["go" | "walk", direction]:` the alternative applies to the verb alone. A literal string checks equality, so “Walk” still fails unless the tokenizer normalizes case. Both accepted spellings reach one movement handler. Writing `"go" or "walk"` there would be invalid because a pattern has its own grammar for alternatives.',
          'A replay command can include a decoded numeric switch alongside the words. Numeric literal patterns use `==`, so `case 1:` accepts both `1.0` and `True`. The singleton patterns `None`, `True` and `False` use identity instead. If the replay distinguishes automatic movement from exit number one, test `True` first. Reversing those tests silently sends an automatic move through the numbered exit.'],
      c: ['warn', 'The order of `True` and `1` matters when a switch and an exit share a field.'], on: ['move'], o: { mem: { l: 'Aliases', c: ['walk north', 'move north'], hl: [1] } },
      f: [['move', 'mem', 'good', 'accept alias']], note: 'case ["go" | "walk", direction]:', m: ['walk north', 'accept alias', 'move north'] },
    { tag: 'PROBLEM', n: 'Bare names', h: 'Why does every exit lead north?',
      p: ['The game defines `NORTH = "north"` above the direction handler. Inside `match direction:`, writing `case NORTH:` creates a capture. Python binds the incoming direction to `NORTH` even if that name already holds a value. Capital letters carry no special meaning in the pattern grammar. With no guard, this case succeeds for every direction, including a player’s accidental misspelling like “nroth”.',
          'Add a west case below that capture and Python reports a `SyntaxError` before the game starts. The unguarded name makes the following case unreachable. Move the capture to the end and the program compiles, but every unhandled direction now takes the north branch. In a function the new binding can also hide the module constant throughout the function, including earlier reads.'],
      c: ['warn', 'An unqualified name in a pattern usually receives the subject.'], bad: ['move'], o: { mem: { l: 'Bare names', c: ['west', 'NORTH holds west'], hl: [1] } },
      f: [['move', 'mem', 'bad', 'capture']], note: 'case NORTH:', m: ['west', 'capture', 'NORTH holds west'] },
    { tag: 'SOLUTION', n: 'Qualified values', h: 'How does the game compare with a named direction?',
      p: ['Group the string constants in a class called `Exit` with `NORTH = "north"`. The dot in `case Exit.NORTH:` makes this a value pattern. Python looks up the attribute and compares the direction with its value using equality. A module attribute like `directions.NORTH` works the same way. An unexpected string can now reach the fallback without overwriting the original direction name.',
          'If the engine converts words to ordinary `Enum` members before moving, use `case Direction.NORTH:` against those members. A plain enum member with value `"north"` normally compares unequal to the raw string. Decide where the conversion happens and test the handler with the representation it really receives. A test using only prebuilt members can miss a parser that still sends strings.'],
      c: ['tip', 'Use a qualified constant whose value compares equal to the incoming representation.'], on: ['move'], o: { mem: { l: 'Qualified values', c: ['north', 'north exit'], hl: [1] } },
      f: [['move', 'mem', 'good', 'compare']], note: 'case Exit.NORTH:', m: ['south', 'compare', 'next case'] },
    { tag: 'CONCEPT', n: 'Sequence shape', h: 'Does a bracket pattern require a list?',
      p: ['The pattern `["go", direction]` requires a sequence of exactly two elements in that order. A tuple saved by the replay engine works too. The brackets describe the positions and impose no requirement that the subject itself be a list. The command `["go", "north", "quietly"]` fails even though its prefix describes a move. That protects the player from silently losing a modifier.',
          'The tokenizer still has a job. Sequence patterns exclude `str`, `bytes` and `bytearray`, even though each supports indexing and has a length. A raw string `"go"` therefore misses `[a, b]` despite having two characters. A generator of words also fails because iteration alone is insufficient. Materialize the words at the input boundary if the parser produces a stream instead of a sequence.'],
      c: ['key', 'A two-position pattern checks the whole eligible sequence.'], on: ['cmd'], o: { mem: { l: 'Sequence shape', c: ['go north quietly', 'three words miss'], hl: [1] } },
      f: [['cmd', 'mem', 'good', 'check length']], note: 'case ["go", direction]:', m: ['go north quietly', 'check length', 'three words miss'] },
    { tag: 'CONCEPT', n: 'Variable tails', h: 'How many words belong to the item?',
      p: ['The player can take a key or a very old brass key. In `case [first, *rest]:` the first position must exist and `rest` receives a list of all remaining words. A command containing only `"take"` gives an empty list. Require `["take", first, *rest]` to collect at least one word of the item before calling the inventory handler for the current room.',
          'For a hint about an incomplete command, the game might only need to know whether any target was supplied. The pattern `["take", _, *_]` requires one target word and ignores any further words. Each `_` is a wildcard and binds nothing. Replacing the required wildcard with just `*_` would also admit the bare verb and incorrectly claim the player had named an item.'],
      c: ['tip', 'Put a required position before the star when an empty tail is invalid.'], on: ['cmd'], o: { mem: { l: 'Variable tails', c: ['take brass key', 'brass and key'], hl: [1] } },
      f: [['cmd', 'mem', 'good', 'capture tail']], note: 'case ["take", first, *rest]:', m: ['take brass key', 'capture tail', 'brass and key'] },
    { tag: 'CONCEPT', n: 'Saved commands', h: 'Will a new replay field break older games?',
      p: ['A saved turn wraps the words in `{"cmd": ["go", "north"], "room": 7}`. The pattern `{"cmd": words}` requires the command key and accepts additional keys. To forward the other fields to the replay display, use `{"cmd": words, **rest}`. The capture receives a new dictionary containing the room entry. Removing an entry from that dictionary leaves the saved turn’s original keys intact.',
          'A missing command key makes this case fail. Mapping patterns use the two-argument form of `get` to distinguish absence from a stored value such as `None`. Even a `defaultdict` with a list factory will supply no invented command through `__missing__` here. Direct indexing could insert an empty list and make a corrupted replay look like a deliberate blank turn during the next inspection.'],
      c: ['key', 'A mapping pattern requests specific existing keys and tolerates extra metadata.'], on: ['save'], o: { mem: { l: 'Saved commands', c: ['cmd and room', 'room remains'], hl: [1] } },
      f: [['save', 'mem', 'good', 'extract cmd']], note: 'case {"cmd": words, **rest}:', m: ['cmd and room', 'extract cmd', 'room remains'] },
    { tag: 'CONCEPT', n: 'Move objects', h: 'What do the parentheses in a case do?',
      p: ['After parsing, the game queues a `Move` object. The pattern `Move(direction=d)` checks whether the subject is an instance of `Move` or a subclass and matches its `direction` attribute against `d`. This syntax never constructs a move. The keyword names the attribute to read, so using the constructor parameter name by mistake can make every queued move in the game miss the case.',
          'For a numbered exit, `case int():` checks the type without giving the value a new name. Certain built-ins support one special positional pattern. In `case int(n):` the integer itself binds to `n`, including a boolean if one reaches that branch. Omit the parentheses in `case int:` and the name captures any subject, shadowing the built-in that converts the player’s text.'],
      c: ['warn', 'Parentheses distinguish the integer class test from a capture named `int`.'], on: ['move'], o: { mem: { l: 'Move objects', c: ['queued move', 'd holds north'], hl: [1] } },
      f: [['move', 'mem', 'good', 'read direction']], note: 'case Move(direction=d):', m: ['queued move', 'read direction', 'd holds north'] },
    { tag: 'THEORY', n: 'Whole commands', h: 'How can the log keep the original spelling?',
      p: ['The movement handler needs the destination but the transcript must preserve whether the player said “walk” or “go”. Write `case ["go" | "walk", direction] as original:` to bind the whole successful subject as well as the destination. The name `original` refers to the same sequence. If the handler edits that list later, a transcript holding the reference will show the edit.',
          'An alternative can cover complete shapes too. The pattern `["go", d] | ["move", "to", d]` leaves `d` available whichever spelling succeeds. Python requires every alternative to bind the same set of names. Changing the second `d` to `target` produces a `SyntaxError`. If a handler needs different information for each spelling, separate cases can call a shared function with explicit arguments.'],
      c: ['key', 'Use `as` for the complete match and consistent captures for alternatives.'], on: ['cmd'], o: { mem: { l: 'Whole commands', c: ['move to gate', 'gate'], hl: [1] } },
      f: [['cmd', 'mem', 'good', 'bind d']], note: 'case ["go", d] | ["move", "to", d]:', m: ['move to gate', 'bind d', 'gate'] },
    { tag: 'PROBLEM', n: 'Stale directions', h: 'Why did a failed command repeat the last move?',
      p: ['A loop handles `["go", "north"]` and then `["look"]`. The first successful pattern binds `direction` in the surrounding scope. A later match that never assigns that name can leave the previous value in place. Printing `direction` below the statement then reports another move north. On a first turn with no earlier binding, the same read inside a function can raise `UnboundLocalError`.',
          'A pattern can also bind a part before another part fails. Python leaves those partial bindings unspecified. Use each capture only on a path where its pattern succeeded. Put `["go", "north"]` before `["go", direction]` when the north gate requires a key. Both patterns accept the attempted move and Python gives the earlier one priority, even when the later one is more specific.'],
      c: ['warn', 'Handle a direction inside the successful case and put the locked exit first.'], bad: ['turn'], o: { mem: { l: 'Stale directions', c: ['look after go', 'false move'], hl: [1] } },
      f: [['turn', 'mem', 'bad', 'reuse old value']], note: 'case ["go", "north"]:', m: ['look after go', 'reuse old value', 'false move'] },
    { tag: 'INTERVIEW', n: 'Choosing dispatch', h: 'When is match better than if or a dict of functions?',
      p: ['Compare three changes to the game. Adding “move to gate” changes the number and position of words. A `match` can display that grammar next to the existing two-word move and extract the destination from either spelling. An `if` chain that repeats length checks and indexes across branches makes it easier to update the test and forget to change the index.',
          'Once the parser has produced a single verb and uniform arguments, a dictionary of functions lets extensions register commands by key. A long match would require editing the central dispatcher for each extension. Checking whether the player carries a key and has enough stamina is a different decision. An `if` expresses those conditions directly after the movement case has identified the attempted exit.'],
      c: ['tip', 'Match the command grammar, look up registered verbs and test game rules directly.'], on: ['turn'], o: { mem: { l: 'Choosing dispatch', c: ['variable syntax', 'one destination'], hl: [1] } },
      f: [['turn', 'mem', 'good', 'match shapes']], note: 'case ["move", "to", target]:', m: ['variable syntax', 'match shapes', 'one destination'] },
    { tag: 'RECAP', n: 'Gate replay', h: 'What should happen on the last three turns?',
      p: ['Replay a saved turn containing “walk north”, followed by “take brass key” and a blank command. Extract the words from the mapping while leaving room metadata available for the transcript. The specific north pattern must recognize both movement verbs before the general movement case. Otherwise “walk north” could bypass the lock even though “go north” correctly asks the player for a key.',
          'The inventory pattern needs one required word and a starred remainder to preserve “brass key”. The empty list reaches a separate hint or the final wildcard. Returning a result directly from each case keeps that last turn independent of earlier captures. Check the transcript for a blocked move, a single complete item name and a prompt, with no extra movement on the blank line.'],
      c: ['key', 'Test a special move, a multiword target and an empty command in sequence.'], on: ['turn'], o: { mem: { l: 'Gate replay', c: ['three turns', 'block, take, prompt'], hl: [1] } },
      f: [['turn', 'mem', 'good', 'dispatch']], note: 'case []:', m: ['three turns', 'dispatch', 'block, take, prompt'],
      table: [['Parser decision', 'Rule'], ['Exact move', '`["go", d]` requires two positions.'], ['Verb alias', '`"go" | "walk"` accepts either spelling.'], ['Constant', '`Exit.NORTH` compares a value.'], ['Target', '`[first, *rest]` requires a first element.'], ['Replay', '`{"cmd": words}` permits extra fields.'], ['Object', '`Move(direction=d)` reads an attribute.'], ['Transcript', '`as original` keeps the matched object.'], ['Overlap', 'Place the locked exit before general movement.']] },
  ],
  code: { title: 'PYTHON', name: 'commands.py', src: `class Exit:
    NORTH = "north"


def act(cmd):
    match cmd:
        case ["go" | "walk", Exit.NORTH]:
            return "locked"
        case ["go" | "walk", direction]:
            return f"move {direction}"
        case ["take", first, *rest]:
            return "take " + " ".join([first, *rest])
        case []:
            return "prompt"
        case _:
            return "unknown"


turns = [["walk", "north"], ["take", "brass", "key"], [],
         ["go", "west"], ["take"], ["go", "east", "fast"]]
for words in turns:
    print(act(words))`, out: `locked
take brass key
prompt
move west
unknown
unknown
` },
  codes: [{ title: 'PYTHON', name: 'replay.py', src: `from dataclasses import dataclass


@dataclass
class Move:
    direction: str


def replay(turn):
    match turn:
        case {"cmd": ["go", d] | ["walk", d], **meta}:
            print("room", meta.get("room"), "to", d)
        case {"cmd": Move(direction=d)}:
            print("queued", d)
        case {"cmd": ["take", _, *_] as words}:
            print("item", *words[1:])
        case _:
            print("unreadable")


replay({"cmd": ["walk", "west"], "room": 7})
replay({"cmd": Move("east")})
replay({"cmd": ["take", "old", "map"]})
replay({"room": 9})`, out: `room 7 to west
queued east
item old map
unreadable
` }],
  quiz: [
    ['Which pattern requires a target after take?', ['`["take", *_]`', '`["take", _, *_]`', '`["take"]`'], 1, 'The middle wildcard needs one word before the optional tail.'],
    ['Which case compares a named constant?', ['`case Exit.NORTH:`', '`case NORTH:`', '`case north:`'], 0, 'The dotted name triggers a value lookup.'],
    ['Which subject misses `[a, b]`?', ['`(1, 2)`', '`[1, 2]`', '`"go"`'], 2, 'Strings are excluded from sequence patterns.'],
  ],
  cheat: ['`["go", d]` requires two positions.', '`"go" | "walk"` accepts either spelling.', '`Exit.NORTH` compares a value.', '`[first, *rest]` requires a first element.', '`{"cmd": words}` permits extra fields.', '`Move(direction=d)` reads an attribute.', '`as original` keeps the matched object.', 'Place the locked exit before general movement.'],
}),
'pattern-matching-deep': lesson({
  min: 30,
  learn: ['Decode nested payment data', 'Keep positional patterns stable', 'Separate guards from effects', 'Check a closed union', 'Evaluate fee expressions', 'Retain unknown events'],
  met: ['Input', 'Decision', 'Result'],
  boxes: [['wire', 'Webhook', 'doc', 'decoded JSON'], ['pay', 'Payment', 'user', 'typed event'], ['fee', 'Fees', 'layers', 'expression tree'], ['log', 'Review', 'clock', 'retained events']],
  extra: { mem: { k: 'chips', x: 500, y: 300, w: 800, l: 'WEBHOOK', c: [] } },
  steps: [
    { tag: 'SETUP', n: 'Broken envelope', h: 'Which payment field was actually missing?',
      p: ['A payment service receives JSON from a provider and decodes each delivery into Python objects. Its first handler reads `event["data"]["object"]["amount"]` to credit the account. A test payment supplies every key, but a version notice arrives with only a type and a version. Indexing the notice raises `KeyError` before the handler can even decide whether the delivery represents money moving into the account.',
          'Someone replaces the first two lookups with chained calls to `get` using empty dictionaries as defaults. A provider can still send an explicit JSON null for `data`. The next call then reaches `None` and raises `AttributeError`. Catching all lookup errors around the entire handler would also hide a missing account in the service’s own ledger. Separate recognition of the incoming shape from the work that follows.'],
      c: ['warn', 'Decode the envelope before the ledger starts looking up accounts.'], bad: ['wire'], o: { mem: { l: 'Broken envelope', c: ['version notice', 'KeyError'], hl: [1] } },
      f: [['wire', 'mem', 'bad', 'index data']], note: 'event["data"]["object"]["amount"]', m: ['version notice', 'index data', 'KeyError'] },
    { tag: 'CONCEPT', n: 'Nested patterns', h: 'How does a payment earn a place in the ledger?',
      p: ['Start the outer mapping pattern with `"type": "paid"` and `"version": 1`. Inside the same pattern require `"data": {"object": {"id": str(pid), "amount": int(amount)}}`. Each pair of braces checks a mapping at that depth. Only a complete match reaches the body with a string identifier and an integer amount. A null object or missing amount sends the delivery on to the next case.',
          'A provider can add a receipt URL beside the amount without breaking this decoder. Mapping patterns allow unmentioned keys at every level. They also leave business questions open. The empty string satisfies `str(pid)`, and a negative number satisfies `int(amount)`. Even JSON true can pass an integer check. Treat the captures as candidates for further checks before constructing a payment the ledger will accept.'],
      c: ['key', 'Nested patterns check the path and extract values in one pass through the case.'], on: ['wire'], o: { mem: { l: 'Nested patterns', c: ['paid envelope', 'pid and amount'], hl: [1] } },
      f: [['wire', 'mem', 'good', 'match fields']], note: 'case {"data": {"object": {"amount": int(amount)}}}:', m: ['paid envelope', 'match fields', 'pid and amount'] },
    { tag: 'THEORY', n: 'Positional fields', h: 'Where does the second payment argument come from?',
      p: ['The decoder produces a dataclass `Paid` with fields `pid` and `amount`. In `case Paid(pid, cents):` the class supplies `__match_args__`, normally `("pid", "amount")` for this definition. Python translates the two positional patterns into attribute tests using those strings. The local capture `cents` therefore receives the value of the attribute named `amount`, regardless of what the ledger handler calls its own local variable.',
          'Dataclasses generate this tuple by default from the non-keyword-only parameters of the generated initializer signature. Named tuples also publish their field names for positional matching. A handwritten event class can define its own tuple of strings. Python never infers that tuple by inspecting an arbitrary constructor. Asking for two positions when the class advertises only one raises `TypeError` during matching.'],
      c: ['key', 'The class advertises which attribute belongs to each positional pattern.'], on: ['pay'], o: { mem: { l: 'Positional fields', c: ['Paid event', 'amount'], hl: [1] } },
      f: [['pay', 'mem', 'good', 'resolve position 2']], note: 'Paid.__match_args__', m: ['Paid event', 'resolve position 2', 'amount'] },
    { tag: 'PROBLEM', n: 'Field drift', h: 'How did the currency become the amount?',
      p: ['A provider adds a currency code. The team inserts `currency` between `pid` and `amount` in the dataclass and updates construction sites to use keywords. Existing `Paid(pid, cents)` patterns still compile. Positional matching permits a prefix of the advertised attributes, so the second capture now holds `"EUR"`. The ledger might discover the mistake only when it adds the string to a running balance.',
          'Write `Paid(pid=pid, amount=cents)` where the posting handler depends on named business fields. Another option for a new field is `field(kw_only=True)`. The generated `__match_args__` excludes that field, preserving the two original positions while allowing `Paid(currency=code)` in reports. Test the public tuple if other services rely on positional matching. A constructor test alone can pass while every reader extracts the wrong value.'],
      c: ['warn', 'A shorter positional pattern can silently change meaning after a field insertion.'], bad: ['pay'], o: { mem: { l: 'Field drift', c: ['pid, currency, amount', 'EUR in cents'], hl: [1] } },
      f: [['pay', 'mem', 'bad', 'read second']], note: 'case Paid(pid=pid, amount=cents):', m: ['pid, currency, amount', 'read second', 'EUR in cents'] },
    { tag: 'CONCEPT', n: 'Positive amounts', h: 'Where should the decoder reject a zero payment?',
      p: ['After the payment shape matches, `case Paid(amount=amount) if amount > 0:` evaluates the guard with the captured amount already available. For a zero payment the comparison returns false. Python continues at the next case with the same subject and the same amount. A second `Paid()` case can now give the provider a precise explanation instead of reporting an unknown event type.',
          'The order protects the comparison in the payment decoder too. A nested pattern that first checks `int(amount)` avoids comparing a string from JSON with zero. An untyped `amount` capture alone accepts a string and can turn the guard into a `TypeError`. Place each prerequisite in the pattern or earlier in a short-circuit condition so malformed input can reach a deliberate rejection path.'],
      c: ['tip', 'Place the positive payment case before the broader payment rejection.'], on: ['pay'], o: { mem: { l: 'Positive amounts', c: ['zero cents', 'reject payment'], hl: [1] } },
      f: [['pay', 'mem', 'good', 'test amount']], note: 'case Paid(amount=amount) if amount > 0:', m: ['zero cents', 'test amount', 'reject payment'] },
    { tag: 'PROBLEM', n: 'Guard effects', h: 'Can a declined payment consume its retry token?',
      p: ['Imagine a guard that calls `reserve(pid)` before checking the amount. The reservation succeeds and the amount check fails. Python moves to the next case without undoing the reservation. A retry may now look like a duplicate even though the ledger received no credit. A timeout raised by the reservation function also escapes the match instead of behaving like a false result.',
          'The pattern itself succeeded before the guard ran, so the captured `pid` remains bound after a false guard unless another assignment replaces it. Its presence cannot prove that credit succeeded. Keep guards limited to checks such as comparing an amount with a limit. Perform the reservation and the credit in the chosen body with an explicit transaction policy for errors and retries.'],
      c: ['warn', 'A false guard reverses neither completed bindings nor external effects.'], bad: ['pay'], o: { mem: { l: 'Guard effects', c: ['reserve then reject', 'token already used'], hl: [1] } },
      f: [['pay', 'mem', 'bad', 'retry']], note: 'case Paid(pid=p, amount=a) if a > 0:', m: ['reserve then reject', 'retry', 'token already used'] },
    { tag: 'THEORY', n: 'Attribute access', h: 'Why did class matching contact the payment provider?',
      p: ['The ledger wraps a provider response in a `Receipt` class. For `case Receipt(amount=a):` Python first checks `isinstance(subject, Receipt)`. An unrelated object with its own amount attribute fails that test. For a receipt, Python then reads the requested attribute. A property getter really executes, so a property that fetches settlement data can turn an innocent classification step into a network request.',
          'An `AttributeError` during that attribute lookup makes the pattern fail. Even an accidental `AttributeError` inside the getter can send a genuine receipt to the fallback. A `RuntimeError` from the same getter propagates instead. Decode provider data into plain fields before dispatch if failures need distinct handling. That keeps a broken property from masquerading as an event with no amount in the original payload.'],
      c: ['key', 'Class patterns read real attributes and treat AttributeError as a failed lookup.'], on: ['pay'], o: { mem: { l: 'Attribute access', c: ['receipt instance', 'amount or miss'], hl: [1] } },
      f: [['pay', 'mem', 'good', 'read property']], note: 'case Receipt(amount=a):', m: ['receipt instance', 'read property', 'amount or miss'] },
    { tag: 'SOLUTION', n: 'Closed events', h: 'Who notices a forgotten refund handler?',
      p: ['Inside the service, annotate the posting function with the union `Paid | Refunded`. Handle `Paid()` and end with `case _ as unexpected:` followed by `assert_never(unexpected)` from `typing`. With the refund branch missing, a type checker such as mypy can report the diagnostic `Argument 1 to "assert_never" has incompatible type "Refunded"; expected "Never"`. The remaining type identifies the event that needs a decision.',
          'Add a `Refunded()` branch and the checker can narrow the remaining possibilities to `Never`. At runtime `assert_never` raises `AssertionError` if execution reaches it. An annotation alone cannot stop a caller from supplying an unrelated object. Keep this check inside the service where the union is meant to be complete. Raw provider JSON still needs a real path for unfamiliar deliveries.'],
      c: ['tip', 'Use `assert_never` to expose a missing branch in a closed internal union.'], on: ['pay'], o: { mem: { l: 'Closed events', c: ['Paid or Refunded', 'Refunded remains'], hl: [1] } },
      f: [['pay', 'mem', 'good', 'handle Paid']], note: 'assert_never(unexpected)', m: ['Paid or Refunded', 'handle Paid', 'Refunded remains'] },
    { tag: 'PROBLEM', n: 'Boolean amounts', h: 'Could true become a one-cent payment?',
      p: ['A JSON decoder turns `true` into Python `True`. Since `bool` is a subclass of `int`, the pattern `int(amount)` accepts that value. The guard `amount > 0` also succeeds because true compares like one. A webhook that should be rejected for using a flag instead of money can therefore create a real one-cent discrepancy when the ledger sums its credits for the day.',
          'A decoder matching the amount alone can put `case bool():` before `case int(n):` and reject the first branch. Inside a nested payment pattern, a guard such as `type(amount) is int and amount > 0` restricts the value to ordinary positive integers. Apply the same care to numeric version tags. The literal pattern `1` also compares equal to true and to a floating-point one.'],
      c: ['warn', 'A positive integer check needs an explicit decision about booleans.'], bad: ['wire'], o: { mem: { l: 'Boolean amounts', c: ['JSON true', 'passes positive test'], hl: [1] } },
      f: [['wire', 'mem', 'bad', 'match int']], note: 'case int(n) if type(n) is int and n > 0:', m: ['JSON true', 'match int', 'passes positive test'] },
    { tag: 'CONCEPT', n: 'Fee expressions', h: 'How does one match evaluate a nested fee?',
      p: ['The service represents the fee for a settled payment as a small expression tree. A `Cents` leaf stores an integer and an `Add` node stores two smaller fee expressions. Match the current node in `evaluate(expr)`. The branch `case Cents(value=n):` returns the leaf value immediately. The branch `case Add(left=l, right=r):` returns `evaluate(l) + evaluate(r)` so the same rules apply at every depth.',
          'A base fee of twenty cents plus two adjustments of three and four cents gives a nested sum. The inner call returns seven and the outer call returns twenty-seven. Each descent must lead toward a leaf. Build these finite trees from validated data and limit their depth when accepting external rules. A cycle or excessive nesting can exhaust Python’s recursion limit before a fee reaches the ledger.'],
      c: ['key', 'The leaf ends recursion and each addition combines two evaluated children.'], on: ['fee'], o: { mem: { l: 'Fee expressions', c: ['20 plus (3 plus 4)', '27 cents'], hl: [1] } },
      f: [['fee', 'mem', 'good', 'evaluate']], note: 'return evaluate(left) + evaluate(right)', m: ['20 plus (3 plus 4)', 'evaluate', '27 cents'] },
    { tag: 'CASE', n: 'Unknown versions', h: 'Which deliveries belong in the review queue?',
      p: ['A new webhook arrives with type `"paid"` and version two. The current decoder recognizes only version one. Its final `case _:` records the type and version and retains the original delivery for later replay. Preserving only the captured amount would lose the new fields needed to understand the revised format. Use the provider delivery identifier to track which retained items have already been replayed.',
          'Keep a separate rejection case for a recognized version with malformed payment data. The provider needs to hear about an invalid amount even when the service also receives unfamiliar events. Keep ledger calls outside any broad exception handler that labels errors as unknown input. A database failure while posting a valid payment should trigger its own recovery path and remain visible to the operator.'],
      c: ['tip', 'Retain unfamiliar envelopes and distinguish them from invalid known payments.'], on: ['log'], o: { mem: { l: 'Unknown versions', c: ['paid version 2', 'available for replay'], hl: [1] } },
      f: [['log', 'mem', 'good', 'retain']], note: 'pending.append(event)', m: ['paid version 2', 'retain', 'available for replay'] },
    { tag: 'INTERVIEW', n: 'Operations or types', h: 'Should posting live in a match or on each event?',
      p: ['Suppose the internal event family stays small while teams add operations for settlement, reporting and fee simulation. A separate function with a match for each operation keeps the complete accounting rule in one place. Adding a report requires no edits to the event classes. Exhaustiveness checks help identify every function that needs attention when a new refund variant eventually joins the union.',
          'Now suppose providers frequently introduce new payment instruments while the only stable operation is posting. A common method on each instrument can place its posting rule beside its data. A new instrument then implements the method without changing a central dispatcher. Keep a decoder for incoming JSON either way. The choice concerns how trusted objects behave after the service has recognized their wire format.'],
      c: ['key', 'Compare the cost of adding an operation with the cost of adding an event type.'], on: ['pay'], o: { mem: { l: 'Operations or types', c: ['new report', 'one report function'], hl: [1] } },
      f: [['pay', 'mem', 'good', 'match variants']], note: 'def report(event: Paid | Refunded):', m: ['new report', 'match variants', 'one report function'] },
    { tag: 'RECAP', n: 'Reconcile a batch', h: 'Which events should change the balance?',
      p: ['A batch contains a version-one payment for 500 cents, a boolean amount and a payment from the next protocol version. The first delivery passes the nested shape test and the strict positive integer guard. Convert it to a typed payment and post it once. The boolean takes the rejection path. The unfamiliar version stays available for review with its original payload.',
          'Reconcile the batch by checking all three outcomes separately. A correct balance alone would miss a discarded future payment. A review count alone could hide a valid payment misclassified by a broken property. Within the typed posting function, use keyword patterns for business fields and an exhaustive fallback. When refunds join the service, a missing ledger rule should surface during type checking.'],
      c: ['key', 'Account for every delivery through posting, explicit rejection or retention.'], on: ['log'], o: { mem: { l: 'Reconcile a batch', c: ['three deliveries', 'one credit'], hl: [1] } },
      f: [['log', 'mem', 'good', 'reconcile']], note: 'case Paid(amount=cents):', m: ['three deliveries', 'reconcile', 'one credit'],
      table: [['Decision', 'Rule'], ['Envelope', 'Nested mappings require each named key.'], ['Positions', '`__match_args__` maps positions to attributes.'], ['Evolution', 'Keyword patterns survive field reordering.'], ['Guard', 'A false guard continues to the next case.'], ['Money', '`type(a) is int` excludes boolean amounts.'], ['Internal union', '`assert_never` exposes a forgotten variant.'], ['Fee tree', 'Evaluate children until a leaf supplies cents.'], ['External events', 'Log and retain unfamiliar versions.']] },
  ],
  code: { title: 'PYTHON', name: 'decode.py', src: `def decode(event, pending):
    match event:
        case {"type": "paid", "version": 1 as v,
              "data": {"object": {"id": str(pid),
                                  "amount": int(a)}}} if (
                type(v) is int and type(a) is int and a > 0 and pid):
            return f"credit {pid} {a}"
        case {"type": "paid", "version": 1 as v} if type(v) is int:
            return "invalid payment"
        case _:
            pending.append(event)
            info = event if isinstance(event, dict) else {}
            print("review", info.get("type"), info.get("version"))
            return "retained"


pending = []
for version, value in [(1, 500), (1, True), (2, 700)]:
    obj = {"id": "p7", "amount": value}
    event = {"type": "paid", "version": version,
             "data": {"object": obj}}
    print(decode(event, pending))
print("pending", len(pending))`, out: `credit p7 500
invalid payment
review paid 2
retained
pending 1
` },
  codes: [{ title: 'PYTHON', name: 'fees.py', src: `from dataclasses import dataclass
from typing import assert_never


@dataclass
class Cents:
    value: int


@dataclass
class Add:
    left: "Cents | Add"
    right: "Cents | Add"


def evaluate(expr: Cents | Add) -> int:
    match expr:
        case Cents(value=n):
            return n
        case Add(left=left, right=right):
            return evaluate(left) + evaluate(right)
        case _ as unexpected:
            assert_never(unexpected)


fee = Add(Cents(20), Add(Cents(3), Cents(4)))
print(Cents.__match_args__)
print(Add.__match_args__)
print(evaluate(fee))`, out: `('value',)
('left', 'right')
27
` }],
  quiz: [
    ['Which amount passes `int(a)` and `a > 0`?', ['`True`', '`"5"`', '`0`'], 0, 'True belongs to the integer family and compares greater than zero.'],
    ['What happens when a matching property raises AttributeError?', ['The case body runs', 'The pattern fails', 'The value becomes None'], 1, 'Missing attributes cause a class pattern to miss.'],
    ['Where should a new provider version go?', ['Into the old ledger', 'Into a silent return', 'Into retained review'], 2, 'Keeping the original payload allows replay after the decoder changes.'],
  ],
  cheat: ['Nested mappings require each named key.', '`__match_args__` maps positions to attributes.', 'Keyword patterns survive field reordering.', 'A false guard continues to the next case.', '`type(a) is int` excludes boolean amounts.', '`assert_never` exposes a forgotten variant.', 'Evaluate children until a leaf supplies cents.', 'Log and retain unfamiliar versions.'],
}),
'assert-del-pass': lesson({
  min: 27,
  learn: ['Validate stock rows', 'Explain optimized assertions', 'Trace deletion through aliases', 'Handle missing entries narrowly', 'Recognize empty bodies', 'Keep imports predictable'],
  met: ['Stock', 'Operation', 'Outcome'],
  boxes: [['row', 'Row', 'doc', 'SKU and count'], ['stock', 'Stock', 'layers', 'warehouse totals'], ['job', 'Import job', 'clock', 'batch processing'], ['mod', 'Module', 'user', 'shared definitions']],
  extra: { mem: { k: 'chips', x: 500, y: 300, w: 800, l: 'ROW', c: [] } },
  steps: [
    { tag: 'SETUP', n: 'Negative stock', h: 'Why did production accept a damaged shipment row?',
      p: ['A warehouse receives a batch of stock additions. Each row contains a product code and the number of units delivered. The importer converts the count to an integer and uses `assert count >= 0, "negative delivery"` before adding it to stock. A test row for minus four lamps stops the development run with `AssertionError`. The team assumes the same row can never reduce inventory.',
          'The scheduled warehouse job starts Python with `-O`. Under that setting the interpreter omits the assertion, so the addition runs with minus four. A warehouse with twelve lamps now reports eight even though nobody shipped anything out. The row came from an external supplier. Its validity must be checked on every run, including the production configuration that exposed the mistake.'],
      c: ['warn', 'A supplier can send a negative count under any interpreter setting.'], bad: ['row'], o: { mem: { l: 'Negative stock', c: ['12 lamps', '8 lamps'], hl: [1] } },
      f: [['row', 'mem', 'bad', 'add minus four']], note: 'assert count >= 0, "negative delivery"', m: ['12 lamps', 'add minus four', '8 lamps'] },
    { tag: 'THEORY', n: 'Optimization', h: 'What work disappears from the compiled importer?',
      p: ['For a simple assertion, think of an outer `if __debug__:` and an inner test that raises `AssertionError` when the condition is false. With a message, Python evaluates the message expression only on failure and passes the result to the exception. A successful stock check can therefore skip an expensive diagnostic that formats the entire shipment, even in a normal development run.',
          'In CPython, compiling the importer with `-O` sets `__debug__` to false and emits no code for the assertion. The condition itself disappears along with its failure message. The `-OO` level also discards docstrings, so a help screen reading the importer’s `__doc__` may lose its description. Ordinary validation branches and explicit raises still run at both optimization levels. Assigning to `__debug__` in the job is illegal.'],
      c: ['key', 'Optimization can remove the entire test, including computation of its condition.'], on: ['job'], o: { mem: { l: 'Optimization', c: ['optimized importer', 'assertion omitted'], hl: [1] } },
      f: [['job', 'mem', 'good', 'compile']], note: 'if __debug__:', m: ['optimized importer', 'compile', 'assertion omitted'] },
    { tag: 'PROBLEM', n: 'Hidden work', h: 'Why is a verified row missing from the batch?',
      p: ['A helper called `record(row)` appends the delivery to a staging list and returns whether the product is known. Calling it inside `assert record(row)` ties the append to debug mode. An optimized run can finish with an empty staging list even when every product is valid. Perform the append to the staging list explicitly after validation so the job’s essential work always happens.',
          'Another developer writes `assert (count >= 0, "negative delivery")`. The parentheses and comma create a nonempty tuple, which is truthy even when its first element is false. CPython issues a `SyntaxWarning` for this form, but the assertion can still let the row through. Put the comma outside the condition’s parentheses to supply a separate failure message for a genuine internal check.'],
      c: ['warn', 'A tuple containing False still passes a truth test.'], bad: ['job'], o: { mem: { l: 'Hidden work', c: ['record inside assert', 'staging empty'], hl: [1] } },
      f: [['job', 'mem', 'bad', 'optimize']], note: 'assert (count >= 0, "negative delivery")', m: ['record inside assert', 'optimize', 'staging empty'] },
    { tag: 'SOLUTION', n: 'Two contracts', h: 'Which check belongs at the receiving dock?',
      p: ['After converting the supplier’s raw delivery count, use `if count < 0:` and explicitly `raise ValueError("negative delivery")` before changing the stock dictionary. Include the row number or product code when the operator needs to locate the bad entry. The caller can catch that error around validation, record a rejection and continue with the next row. The rule survives both optimization levels.',
          'Inside the job, suppose a private helper groups accepted deliveries by product. The sum of grouped counts must equal the sum of accepted counts. An assertion comparing those two totals can expose a programming mistake such as overwriting an earlier delivery of the same item. Removing that diagnostic should leave the grouping algorithm and all supplier checks intact. Keep any mandatory reconciliation in ordinary control flow.'],
      c: ['key', 'Reject invalid deliveries explicitly and reserve assertions for internal assumptions.'], on: ['row'], o: { mem: { l: 'Two contracts', c: ['negative delivery', 'stock unchanged'], hl: [1] } },
      f: [['row', 'mem', 'good', 'raise ValueError']], note: 'raise ValueError("negative delivery")', m: ['negative delivery', 'raise ValueError', 'stock unchanged'] },
    { tag: 'THEORY', n: 'Shared stock', h: 'What survives when the importer deletes a name?',
      p: ['The warehouse importer builds `stock = {"lamp": 12}` and hands the same dictionary to a report using `report = stock`. Executing `del stock` removes that binding from its namespace. A later read of the deleted name can fail, yet `report["lamp"]` still returns twelve. The report holds another reference to the dictionary and can continue to update the quantity it displays.',
          'In ordinary CPython builds, reference counting often releases an object promptly when the last strong reference disappears. Cycles and other implementation details can delay reclamation. Python makes no general promise that deleting a name immediately runs cleanup code. If the warehouse job needs to close an input stream at a particular point, use a context manager. An unnoticed reference in a report could otherwise keep the stream alive.'],
      c: ['key', 'Deleting a binding leaves every other reference to the inventory usable.'], on: ['stock'], o: { mem: { l: 'Shared stock', c: ['two aliases', 'report remains'], hl: [1] } },
      f: [['stock', 'mem', 'good', 'del stock']], note: 'del stock', m: ['two aliases', 'del stock', 'report remains'] },
    { tag: 'CONCEPT', n: 'Deletion targets', h: 'How does the report see a removed product?',
      p: ['The statement `del stock["lamp"]` operates on the shared dictionary, so every report using that dictionary sees the lamp entry disappear from its view. Python uses the item deletion protocol, `__delitem__`, on the container. A missing dictionary key raises `KeyError`. For a list of staged rows, `del staged[:3]` sends a slice to the same protocol and removes up to three entries in place.',
          'The job object also carries a temporary preview attribute. Executing `del job.preview` uses the attribute deletion protocol, `__delattr__`. A custom implementation or a property deleter can reject that operation or perform additional cleanup. Clearing a local variable called `preview` would leave the object’s attribute alone. Choose the target according to which owner should lose access to the staged delivery data after cleanup.'],
      c: ['tip', 'An item, a slice and an attribute belong to the object named before the brackets or dot.'], on: ['stock'], o: { mem: { l: 'Deletion targets', c: ['shared dictionary', 'all views updated'], hl: [1] } },
      f: [['stock', 'mem', 'good', 'delete lamp']], note: 'del stock["lamp"]', m: ['shared dictionary', 'delete lamp', 'all views updated'] },
    { tag: 'PROBLEM', n: 'Vanishing names', h: 'Why can the error report no longer read e?',
      p: ['A rejected row enters `except ValueError as e:` and the importer prints the error. Python clears the exception target when the handler finishes, even if `e` held an older value before the handler ran. This helps break a cycle through the exception, its traceback and the frame’s local variables. Save `reason = str(e)` inside the handler when the report needs the message later.',
          'A different surprise appears when a cleanup function reads the module’s `staged` list and later executes `del staged`. The deletion makes the name local throughout that function unless a scope declaration says otherwise. The earlier read therefore raises `UnboundLocalError` before cleanup starts. Passing the list as a parameter and deleting a slice mutates the intended list without trying to delete its module binding.'],
      c: ['warn', 'Save exception details while the handler still owns the exception name.'], bad: ['job'], o: { mem: { l: 'Vanishing names', c: ['handler ends', 'reason needed'], hl: [1] } },
      f: [['job', 'mem', 'bad', 'clear e']], note: 'reason = str(e)', m: ['handler ends', 'clear e', 'reason needed'] },
    { tag: 'CONCEPT', n: 'Empty bodies', h: 'Which placeholder will a warehouse hook execute?',
      p: ['The warehouse supplies an optional callback for accepted rows. A function body containing only `pass` performs no operation and falls through to an implicit return of `None`. A body containing only `...` also falls through. The expression denotes the singleton `Ellipsis`, but evaluating an expression statement does not return its value. Only `return ...` would hand that object back to the caller.',
          'A docstring alone also satisfies the requirement for a function body and documents the hook in a normal build. In a `.pyi` stub, an ellipsis commonly stands in for an implementation supplied elsewhere. In a type hint such as `tuple[str, ...]` it describes a variable number of string fields. A real importer that requires a subclass to implement posting can raise `NotImplementedError` to expose an unfinished hook.'],
      c: ['key', 'A placeholder body silently returns None when the hook is called.'], on: ['job'], o: { mem: { l: 'Empty bodies', c: ['empty hook', 'None'], hl: [1] } },
      f: [['job', 'mem', 'good', 'call']], note: 'pass', m: ['empty hook', 'call', 'None'] },
    { tag: 'PROBLEM', n: 'Silent failures', h: 'Why did the importer ignore the stop request?',
      p: ['A cleanup loop tries to remove an optional product from a temporary stock dictionary. A bare `except:` followed by `pass` swallows the expected missing key, but it also catches `KeyboardInterrupt` and `SystemExit`. An operator pressing Ctrl+C could watch the job continue. A spelling mistake inside the same block would disappear too, leaving a partially cleared inventory with no useful explanation.',
          'For a plain stock dictionary where an absent product is harmless, wrap just `del stock[sku]` in `with suppress(KeyError):` from `contextlib`. That handles the named exception type and its subclasses while allowing unrelated failures to propagate. Compute the product code before entering the block. Otherwise a missing key during row decoding could disappear under the same suppression intended for optional cleanup.'],
      c: ['tip', 'Keep the suppression block small enough to identify the operation allowed to fail.'], bad: ['stock'], o: { mem: { l: 'Silent failures', c: ['optional removal', 'interrupt still visible'], hl: [1] } },
      f: [['stock', 'mem', 'bad', 'suppress KeyError']], note: 'with suppress(KeyError):', m: ['optional removal', 'suppress KeyError', 'interrupt still visible'] },
    { tag: 'THEORY', n: 'Module cache', h: 'How often does importing the stock module run its body?',
      p: ['Both the receiving job and the summary report execute `import warehouse`. On the first ordinary import, Python creates a module object and places it in `sys.modules` under its import name before executing its top-level code. Function definitions create function objects during that execution. The bodies of those functions wait until something calls them, unless the module itself makes the call.',
          'After a successful load, the second import normally finds the cached module and binds the same object in the report’s namespace. A stock dictionary created at module level is therefore shared within that interpreter. Deleting a local `warehouse` binding leaves the cache entry in place. An explicit reload can run the body again, so the cache cannot guarantee that a shipment is applied only once across all runs.'],
      c: ['key', 'Ordinary imports reuse a successfully loaded module under the same name.'], on: ['mod'], o: { mem: { l: 'Module cache', c: ['second import', 'same module'], hl: [1] } },
      f: [['mod', 'mem', 'good', 'check cache']], note: 'sys.modules["warehouse"]', m: ['second import', 'check cache', 'same module'] },
    { tag: 'PROBLEM', n: 'Startup work', h: 'Why does a report import apply a delivery?',
      p: ['If `warehouse` calls `apply_batch(rows)` at module level, even a report importing only its formatting helper can update inventory at startup. Reading deliveries there also slows every fresh interpreter that loads the module. During a circular import another module can observe `warehouse` in the cache before its stock variable exists. Which import begins the cycle can then determine whether startup succeeds.',
          'Move batch processing into a function that accepts the rows and inventory explicitly. A script can call it under `if __name__ == "__main__":`. Inside a function, `global stock` directs assignments and deletions of that name to the defining module. Mutating an existing dictionary entry needs no such declaration. An explicit inventory parameter lets each test start with fresh quantities without resetting shared module state.'],
      c: ['warn', 'Importing a formatting helper should leave warehouse quantities unchanged.'], bad: ['mod'], o: { mem: { l: 'Startup work', c: ['report import', 'unexpected stock change'], hl: [1] } },
      f: [['mod', 'mem', 'bad', 'run top-level batch']], note: 'if __name__ == "__main__":', m: ['report import', 'run top-level batch', 'unexpected stock change'] },
    { tag: 'INTERVIEW', n: 'Trust boundary', h: 'Why should an assert never check input?',
      p: ['A supplier can send a negative quantity regardless of how Python was launched. The requirement to reject it belongs to the job’s public contract. An assertion makes that behavior depend on compilation settings. I would raise `ValueError` during row validation and include enough information to locate the delivery. The caller can then report a supplier error without treating it as a defect in the grouping algorithm.',
          'I would demonstrate the difference by compiling the same small validation function at optimization levels zero and one. A check written with `assert` disappears at level one. The explicit exception remains and protects the stock in both runs. I would also verify that the rejected row leaves the old quantity unchanged. Checking only the exception could miss a function that updates stock before it validates.'],
      c: ['tip', 'Test the failure signal and the inventory after rejection.'], on: ['row'], o: { mem: { l: 'Trust boundary', c: ['supplier input', 'same rule under -O'], hl: [1] } },
      f: [['row', 'mem', 'good', 'validate explicitly']], note: 'if count < 0:', m: ['supplier input', 'validate explicitly', 'same rule under -O'] },
    { tag: 'RECAP', n: 'Receiving report', h: 'Where did the twelve lamps and three new units go?',
      p: ['Start with twelve lamps and keep a report pointing at the inventory dictionary. The job receives three new lamps followed by a row for minus four. Validate each count before updating the dictionary. The first row brings the quantity to fifteen. The second produces a rejection message that the handler saves immediately. A report built through the shared reference should still show fifteen after cleanup.',
          'Delete the processed slice of the staging list so another view sees the queue empty. Removing the importer’s local list name alone would leave both rows visible elsewhere. Keep the optional notification hook empty only when silence is part of its contract. Finally, import the reporting helpers in a fresh interpreter without calling the job. The inventory must receive no second delivery merely because the report started.'],
      c: ['key', 'One valid update, one recorded rejection and an empty shared queue account for the batch.'], on: ['stock'], o: { mem: { l: 'Receiving report', c: ['12 plus 3', '15 lamps'], hl: [1] } },
      f: [['stock', 'mem', 'good', 'reject minus 4']], note: 'del staged[:]', m: ['12 plus 3', 'reject minus 4', '15 lamps'],
      table: [['Warehouse task', 'Rule'], ['Supplier input', 'Raise `ValueError` before updating stock.'], ['Invariant', '`assert` can disappear under `-O`.'], ['Diagnostic', '`-OO` also removes docstrings.'], ['Name', '`del stock` removes one binding.'], ['Queue', '`del staged[:]` empties the shared list.'], ['Rejection', 'Copy the error message inside the handler.'], ['Optional cleanup', 'Suppress only the expected exception around the relevant operation.'], ['Startup', 'Keep delivery processing behind an explicit call.']] },
  ],
  code: { title: 'PYTHON', name: 'receiving.py', src: `def parse(row):
    sku, raw = row
    count = int(raw)
    if count < 0:
        raise ValueError(f"{sku}: negative delivery")
    return sku, count


stock = {"lamp": 12}
report = stock
staged = [("lamp", "3"), ("lamp", "-4")]
queue = staged
errors = []
for row in staged:
    try:
        sku, count = parse(row)
    except ValueError as error:
        errors.append(str(error))
        continue
    stock[sku] = stock.get(sku, 0) + count

del staged[:]
del stock
print(report)
print(errors)
print(queue)`, out: `{'lamp': 15}
['lamp: negative delivery']
[]
` },
  codes: [{ title: 'PYTHON', name: 'optimization.py', src: `source = """
def receive(count):
    'Check a delivery'
    assert count >= 0, "negative"
    return count

def validate(count):
    if count < 0:
        raise ValueError("negative")
    return count
"""

for level in (0, 1, 2):
    namespace = {}
    code = compile(source, "<warehouse>", "exec", optimize=level)
    exec(code, namespace)
    receive = namespace["receive"]
    print("level", level, "doc", bool(receive.__doc__))
    for check in (receive, namespace["validate"]):
        try:
            print(check(-4))
        except (AssertionError, ValueError) as error:
            print(type(error).__name__)`, out: `level 0 doc True
AssertionError
ValueError
level 1 doc True
-4
ValueError
level 2 doc False
-4
ValueError
` }],
  quiz: [
    ['Which check rejects a negative count under optimization?', ['An explicit ValueError branch', 'An assertion with a message', 'An assertion with a tuple'], 0, 'Explicit control flow remains present under optimization.'],
    ['Which deletion empties the staging list for its aliases?', ['`del staged`', '`del staged[:]`', '`del staged[0]`'], 1, 'The full slice removes all entries from the same list.'],
    ['Which name is cleared on leaving `except ValueError as error`?', ['`ValueError`', '`row`', '`error`'], 2, 'The handler clears its exception target on exit.'],
  ],
  cheat: ['Raise `ValueError` before updating stock.', '`assert` can disappear under `-O`.', '`-OO` also removes docstrings.', '`del stock` removes one binding.', '`del staged[:]` empties the shared list.', 'Copy the error message inside the handler.', 'Suppress only the expected exception around the relevant operation.', 'Keep delivery processing behind an explicit call.'],
})
};
