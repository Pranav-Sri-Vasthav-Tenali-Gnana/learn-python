export default {
'truthiness-none': [
  ['m', 'Which fallback preserves an intentionally empty nickname and replaces only `None`?', ['`name or "Guest"`', '`name if name else "Guest"`', '`"Guest" if name is None else name`', '`"Guest" if not name else name`'], 2, 'Identity singles out the reset. All three truth tests replace the empty nickname as well.'],
  ['m', 'A checkbox sends the strings `"false"` and `"true"`. After validating the spelling, how should you read it?', ['`text == "true"`', '`bool(text)`', '`text is not None`', '`len(text) > 0`'], 0, 'Both spellings contain characters. Only comparing their content separates the two submitted choices.'],
  ['m', 'A wrapper has a positive length but its `__bool__` returns false. Which change makes a guard depend on size alone?', ['Test `bool(wrapper)`', 'Test `not not wrapper`', 'Test `wrapper and True`', 'Test `len(wrapper) > 0`'], 3, 'An explicit length bypasses the wrapper’s truth method. Repeating or combining truth tests still uses that method.'],
  ['m', 'A validator returns `1` from `__bool__`. What should a reviewer expect from `if validator`?', ['A conversion to Boolean true', 'A TypeError before either branch', 'A retry through the length method', 'A comparison with integer zero'], 1, 'The method must return a bool. Python neither coerces the integer nor falls back to another test after a bad return.'],
  ['m', 'What happens when a form object has just an empty `fields` attribute and no truth or size methods?', ['It inherits the truth of fields', 'It passes an ordinary truth test', 'It fails until a field is added', 'It raises a missing method error'], 1, 'Ordinary instances default to true. Python does not inspect attributes for a container or require a truth method.'],
  ['m', 'A validation function returns a list of errors. Which expression produces a Boolean success flag?', ['`errors or True`', '`errors and False`', '`bool(errors)`', '`not errors`'], 3, 'Negation converts to bool and reverses the test. The operand selectors can return a list, and direct conversion reports failure as true.'],
  ['m', 'A cached preview can be an empty string. Which expression calls `build` only on a cache miss represented by `None`?', ['`build() if cached is None else cached`', '`cached or build()`', '`cached if cached else build()`', '`(cached, build())[cached is None]`'], 0, 'The conditional evaluates one branch and checks identity. Truth discards empty hits and constructing a tuple eagerly calls build.'],
  ['m', 'A numeric validation guard must reject NaN as well as values outside 0 through 100. Which test accepts only valid floats?', ['`not (x < 0 or x > 100)`', '`bool(x) and x <= 100`', '`0 <= x <= 100`', '`x == x and x >= 0`'], 2, 'NaN fails ordered comparisons, so negating two failed bounds can admit it. Truth excludes zero and checking only one bound leaves invalid values.'],
  ['m', 'Why does `if choices` accept a list holding only unchecked boxes?', ['The list checks its first element', 'The list checks its last element', 'The list counts only true items', 'The list contains at least one item'], 3, 'List truth uses its size. Inspect the elements with any when a single checked box is required.'],
  ['m', 'Which check detects that an optional field exists even when it stores `None`?', ['`patch.get(key) != None`', '`key in patch`', '`bool(patch.get(key))`', '`key in patch.values()`'], 1, 'Membership checks keys. A lookup with the implicit default merges two cases, and searching the values asks about the wrong part of the entry.'],
  ['m', 'Which change keeps an equality overload from treating a wrapper as an explicit reset?', ['Use `None == field`', 'Use `field == None`', 'Use `field is None`', 'Use `not bool(field)`'], 2, 'Identity bypasses comparison methods. Swapping operands can still call the wrapper and a truth test also catches unrelated false values.'],
  ['m', 'A field may hold any string or `None`. Which default avoids collisions without reserving user text?', ['One private object shared by callers', 'An empty string passed to each call', 'The text MISSING in each request', 'The same None used for clearing'], 0, 'A private marker falls outside the input domain. All the other choices are legitimate field values, even a string that looks internal.'],
  ['m', 'Why can `patch.get(key, load())` touch storage on a hit?', ['Arguments are evaluated before get runs', 'A hit must verify its default first', 'get retries when a value is false', 'get calls a supplied default twice'], 0, 'The call to load happens while constructing the arguments. The dictionary never has to consult that result on a hit, even for zero.'],
  ['m', 'A form defines only `__len__` and returns minus one for unknown size. How does a truth test behave?', ['It treats any nonzero size as true', 'It treats a negative size as empty', 'It raises a ValueError for the size', 'It ignores the size and uses true'], 2, 'The length protocol requires a nonnegative integer. A negative result is invalid before it can act like an ordinary negative number.'],
  ['m', 'Which guard safely accepts numeric zero while rejecting the Boolean checkbox value `False` for an exact built-in integer field?', ['`isinstance(x, int)`', '`type(x) is int`', '`x is not None`', '`bool(x) and x >= 0`'], 1, 'Booleans are integer subclasses and False is present. Exact type testing separates the two here, while truth loses both.'],
  ['m', 'A generator will yield no errors. Why might `if errors` still enter the warning branch?', ['Its first item is an empty message', 'The guard counts pending iterations', 'The guard exhausts the error stream', 'The generator object itself is true'], 3, 'A generator supplies no length or custom truth test. The condition observes the object without requesting even one item.'],
  ['m', 'What happens when a comparison helper tests `bool(NotImplemented)` on Python 3.14?', ['It returns true with a warning', 'It raises a TypeError immediately', 'It returns false without warning', 'It asks the other operand first'], 1, 'Python 3.14 rejects that Boolean conversion. Older warning behavior changed and operator dispatch happens during comparison, outside this direct test.'],
  ['m', 'How should a batch editor require at least one entry and every flag true for a list of flags?', ['`bool(flags) and all(flags)`', '`all(flags) or bool(flags)`', '`bool(flags) and any(flags)`', '`all(flags) and flags is not None`'], 0, 'An empty list passes all vacuously. The separate size test rejects it, while any and the disjunction can accept a mixed batch.'],
  ['m', 'A name containing only tabs should count as blank. Which predicate detects blank strings including the empty one?', ['`not name.isspace()`', '`name.isspace()`', '`not len(name)`', '`not name.strip()`'], 3, 'Stripping leaves an empty result in both cases. isspace requires at least one character and length counts the original tabs.'],
  ['m', 'Which expression keeps a disabled preview from rendering and always stores a Boolean flag?', ['`enabled and render()`', '`bool(render()) and enabled`', '`bool(enabled and render())`', '`bool(enabled) and render()`'], 2, 'The outer conversion normalizes whichever operand wins. Testing render first loses the guard and converting only enabled leaves a possible path string.'],
  ['o', `value = 0
flag = value and 50
print(flag, type(flag).__name__)`, ['0 int', 'False bool', '50 int', 'None NoneType'], 0, 'The first false operand of and survives unchanged. Python skips the fallback expression and preserves the integer type.'],
  ['o', `slots = range(4, 2)
groups = (slots,)
print(bool(groups), bool(slots))`, ['True True', 'False True', 'False False', 'True False'], 3, 'An empty range has no members even with a nonzero start. The tuple has one member regardless of that member’s size.'],
  ['o', `primary = []
backup = []
chosen = primary or backup
chosen.append(0)
print(backup, primary)`, ['[] [0]', '[0] []', '[0] [0]', '[] []'], 1, 'An empty list loses the or selection. Appending mutates the chosen backup while the original empty list stays separate.'],
  ['o', `values = []
before = bool(values)
values.extend([False])
print(before, bool(values))`, ['True False', 'True True', 'False True', 'False False'], 2, 'Both references point at the same list. Mutating it changes the next truth test even though the earlier Boolean was saved.'],
  ['o', `class Probe:
    calls = 0
    def __bool__(self):
        self.calls += 1
        return True
p = Probe()
answer = True and p
print(p.calls, int(bool(answer)))`, ['1 0', '0 0', '0 1', '1 1'], 2, 'The final operand is returned without a truth test. Only the explicit bool call increments the counter.'],
  ['o', `class Field:
    pass
f = Field()
f.__bool__ = lambda: False
print(f.__bool__(), bool(f))`, ['True False', 'False True', 'False False', 'True True'], 1, 'The instance attribute is callable directly. Implicit special method lookup goes through the type, which still supplies default truth.'],
  ['o', `flags = iter([False, True, False])
first = any(flags)
print(first, all(flags))`, ['False True', 'True True', 'False False', 'True False'], 3, 'Any stops on the first true element. All resumes at the final false one instead of restarting the iterator or seeing an empty tail.'],
  ['o', `a = 0
b = 7
print(b or a and a, (b or a) and a)`, ['7 0', '0 7', '0 0', '7 7'], 0, 'And groups more tightly than or. The first expression skips the pair on the right while the grouped result in the second must pass through and.'],
  ['o', `data = {}
view = data.values()
snapshot = list(view)
data["x"] = 0
print(bool(view), bool(snapshot))`, ['False True', 'True False', 'False False', 'True True'], 1, 'A live dictionary view reflects later insertions. The list snapshot remains empty even though the inserted value itself is false.'],
  ['o', `data = [0, None, 3]
kept = [v for v in data if v is not None]
print(len(kept), len(list(filter(None, data))))`, ['2 1', '1 2', '2 2', '1 1'], 0, 'Filter with None drops every false element including zero. The identity test drops only None and leaves two entries.'],
  ['o', `text = "-0.0"
number = float(text)
print(bool(number), bool(text))`, ['True False', 'True True', 'False True', 'False False'], 2, 'The string is nonempty, but conversion makes negative zero. Its sign does not give numeric zero a true value.'],
  ['o', `seen = []
def upper():
    seen.append(10)
    return 10
valid = 5 < 2 < upper()
print(int(not valid), len(seen))`, ['0 1', '1 1', '0 0', '1 0'], 3, 'The comparison chain stops after the failed lower bound. The later function call never appends anything.'],
  ['t', 'How would you migrate an update function whose old callers pass None to mean unchanged when new callers need a reset?', 'Changing the meaning of an explicit None would silently reset existing profiles. I would preserve the old entry point as an adapter and introduce an update function with a private omission marker. The adapter translates the old None into an omitted argument, while new callers can request a reset.'],
  ['t', 'How would you recover the distinction between untouched and cleared after a decoder fills every missing field with None?', 'The filled dictionary has lost the distinction. I would capture the submitted key set before applying defaults or keep a separate record of edits in the decoder. For example, an absent email and an email explicitly set to null can then lead to different database writes.'],
  ['t', 'Why might a guard on a collection be unexpectedly expensive in a request handler?', 'Truth can execute user code. A collection backed by a query might implement length by retrieving every matching record, so a guard could fetch thousands of errors just to show a badge. I would measure that operation and use an existence query when the records themselves are unnecessary.'],
  ['t', 'How would you design a result object when validation can succeed but persistence can fail?', 'There are two decisions with different consumers. I would expose validation errors and a saved status separately so that the preview and confirmation banner can each test the state they need. A single truth method can make a valid preview look like a committed edit.'],
  ['t', 'What goes wrong if a library starts raising from a previously harmless truth method?', 'Conditions are only one caller of the protocol. Boolean operators, built-in reductions and filtering can also propagate that exception. I would look for implicit consumers such as a fallback on a field wrapper and migrate them to a specific property before tightening the method.'],
  ['t', 'How would you test that an expensive fallback really stays lazy on a successful lookup?', 'A result assertion alone cannot detect an unnecessary call whose return value was ignored. I would supply a recording fallback and assert that its call log stays empty for a hit, including a cached zero. For a miss I would check both the returned value and exactly one call.'],
  ['t', 'What would you log to investigate a settings bug where the same value behaves differently before and after parsing?', 'I would record field presence, the runtime type and a safe representation at each boundary. A string containing a single zero looks identical to an integer zero in ordinary printed output. Recording the type reveals the conversion that changed the branch without exposing unrelated profile data.'],
  ['t', 'Why could using a plain object marker in a copied patch break a later identity check, and what changes in Python 3.15?', 'A deep copy can replace a plain object marker with a distinct instance. The update function then sees an apparent user value. The Python 3.15 sentinel type preserves identity under copying, so a shared named marker in a copied patch still selects the omission branch.'],
  ['t', 'What does an annotation such as `int | None | MISSING` communicate with a Python 3.15 sentinel, and what does it enforce at runtime?', 'The annotation names one particular sentinel along with integers and the reset value. A type checker can narrow that union after an identity check. An annotation alone does not validate incoming data, so a string from the slider still needs parsing before the call.'],
  ['t', 'How would you explain a bug in a test that uses `assert saved == 0` to verify a volume field?', 'Python compares False equal to zero. An implementation that stores a checkbox value could pass this assertion and later serialize the level as a Boolean. I would verify the exact integer type as well as the level and include a round trip through the profile format.'],
  ['c', 'Keep explicit choices', 'Implement `overlay(base, edits)`. Return a new dictionary with only non-None edits applied, including new keys. Leave both inputs unchanged.', `def overlay(base, edits):
    return dict(base)`, `base = {"a": 2}
assert overlay(base, {"a": 0}) == {"a": 0}, "keep zero"
assert overlay(base, {"a": None}) == base, "ignore None"
assert overlay({}, {"b": ""}) == {"b": ""}, "keep blanks"
assert overlay({}, {"c": False}) == {"c": False}, "add keys"
assert base == {"a": 2} and overlay(base, {}) is not base, "copy"`, `def overlay(base, edits):
    result = dict(base)
    for key, value in edits.items():
        if value is not None:
            result[key] = value
    return result`],
  ['c', 'Three volume actions', 'Implement `change(old, level=...)` with a private default marker. Omission keeps old, None restores 50 and any supplied integer replaces old.', `def change(old, level=None):
    return level or old`, `assert change(9, 0) == 0, "mute"
assert change(9) == 9, "untouched"
assert change(0, None) == 50, "reset"
assert change(9, 12) == 12, "replace"
assert change(0) == 0, "keep mute"`, `_MISSING = object()


def change(old, level=_MISSING):
    if level is _MISSING:
        return old
    return 50 if level is None else level`],
  ['c', 'First usable label', 'Implement `label(names, fallback)` for an iterable of strings or None. Return the first nonblank string stripped, or call the zero-argument fallback once if none qualifies. Stop on success.', `def label(names, fallback):
    return fallback()`, `calls = []
def default():
    calls.append(1)
    return "Guest"
assert label([None, "  ", " 0 "], default) == "0", "strip"
assert label(iter([" Ivy ", "Paz"]), default) == "Ivy", "first"
assert calls == [], "lazy"
assert label([], default) == "Guest", "empty"
assert label(["", None], default) == "Guest", "blank"
assert calls == [1, 1], "one call per miss"`, `def label(names, fallback):
    for name in names:
        if name is not None and name.strip():
            return name.strip()
    return fallback()`],
],
'loops-else': [
  ['m', 'A seat feed supports iteration alone. Which scan attaches consecutive ticket numbers from 10 without buffering?', ['`range(10, len(feed))`', '`enumerate(list(feed), 10)`', '`enumerate(feed, 10)`', '`zip(range(len(feed)), feed)`'], 2, 'Enumeration needs only successive values. Length may be unavailable and building a list consumes the entire feed first.'],
  ['m', 'A loop over a live iterator breaks on a match. What happens if another loop uses that same iterator?', ['It resumes after the matched item', 'It restarts at the very first item', 'It repeats the item that matched', 'It always sees an exhausted source'], 0, 'The matching item was already requested. Break stops further requests without resetting or draining an ordinary iterator.'],
  ['m', 'Which design keeps a rejection message correct when every iteration uses `continue`?', ['Place it just after each continue', 'Place it inside a match branch', 'Place it before each continue', 'Place it in the loop’s else suite'], 3, 'Continue can still lead to exhaustion, which reaches else once. Code after continue is unreachable and a message before it repeats.'],
  ['m', 'A while condition is false before the first iteration. What happens to its else suite?', ['It waits for one successful test', 'It runs once without a body visit', 'It runs after a forced first pass', 'It needs an explicit break first'], 1, 'The initial false condition is normal completion. While tests before entry and break would suppress the suite.'],
  ['m', 'A scan must distinguish cancellation from exhaustion. Where should a cancellation branch transfer control?', ['Continue until the input runs out', 'Return a distinct cancellation result', 'Set the current item to None', 'Clear the pending list and continue'], 1, 'A return preserves the reason for stopping. Rebinding the item leaves iteration alone and forcing exhaustion can trigger the ordinary failure report.'],
  ['m', 'A sequence has n seats. Which index range covers each adjacent pair exactly once, even for n equal to zero?', ['`range(n)`', '`range(1, n - 1)`', '`range(n + 1)`', '`range(n - 1)`'], 3, 'With a lookahead of one, the last useful start is n minus two. Starting at one drops the first pair and larger stops overrun.'],
  ['m', 'How should the importer align channels when missing trailing data must appear explicitly in a report?', ['Use zip_longest with a marker', 'Use strict zip inside a list', 'Use ordinary zip over copies', 'Use enumerate on the short feed'], 0, 'Padding preserves the longest input. Strict mode rejects mismatches and both shorter traversals omit the unmatched positions.'],
  ['m', 'Why might the first unmatched value disappear from a longer iterator even with ordinary zip?', ['Zip always drains every input first', 'Zip pads the short input in place', 'Inputs are advanced from left to right', 'Inputs are sorted by their lengths'], 2, 'An earlier iterator can supply a value before a later one signals exhaustion. The incomplete tuple is discarded without rewinding the earlier input.'],
  ['m', 'A display update must reject unequal inputs before its first write. What should the importer do?', ['Write each strict pair as it arrives', 'Construct strict zip before the loop', 'Test the truth of the zip object', 'Collect all strict pairs before writing'], 3, 'A mismatch surfaces on demand. Earlier writes survive an exception and neither constructing nor testing a zip consumes its pairs.'],
  ['m', 'A list contains duplicate expired entries. Which cleanup preserves references to the list and avoids skipped positions?', ['Rebind the name to a new list', 'Replace the full slice with survivors', 'Remove each match during forward iteration', 'Delete only the first matching entry'], 1, 'A full slice updates the shared object after computing survivors. Rebinding strands aliases and forward deletion can leave adjacent matches behind.'],
  ['m', 'A dictionary of seat prices needs a discount on every value. Which edit keeps the key set stable during iteration?', ['Pop each key and add it back', 'Insert a new key for each discount', 'Assign a new price to the current key', 'Delete keys whose price reaches zero'], 2, 'Replacing an existing value leaves the keys intact. Even a delete followed by reinsertion can disturb traversal despite restoring the size.'],
  ['m', 'What makes a set cleanup safe when the same set must be edited while scanning the old members?', ['Loop over a separate copy of the set', 'Loop over another name for the set', 'Loop over a fresh iterator on the set', 'Loop over the set with enumerate'], 0, 'A copy has independent membership. An alias, an iterator and a numbering wrapper still depend on the changing set.'],
  ['m', 'Two nested loops search a rectangular plan. Which change lets one break stop the entire search?', ['Iterate over product of rows and columns', 'Break only from the inner seat loop', 'Continue from the outer row loop', 'Zip row labels with column numbers'], 0, 'Product exposes all combinations in one loop. Zip visits aligned pairs only and a control statement aimed at one nested loop leaves more work possible.'],
  ['m', 'A service has an endless sequence of row labels. Why is product unsuitable even when the first pair should match?', ['It checks row equality before pairing', 'It requires random access by index', 'It pools its input before yielding pairs', 'It discards duplicate labels up front'], 2, 'The unbounded pool prevents a first result. Product accepts finite iterables without indexing or deduplication.'],
  ['m', 'Which design consumes calls until a value equal to `"END"` while allowing empty strings as records?', ['`iter(read(), "END")`', '`iter(read, "END")`', '`iter(read, "")`', '`iter(read())`'], 1, 'The two-argument form needs a callable and the correct equal value. Calling read immediately supplies its result and using a blank marker ends too soon.'],
  ['m', 'An inner loop finishes by exhaustion. Its else runs a break inside an enclosing row loop. Which search ends early?', ['Both loops run their else suites fully', 'Only the completed inner loop exits', 'The break restarts the row loop', 'The row loop skips its own else'], 3, 'The completed loop’s else is outside its body. The enclosing row loop is the active target, so its normal completion path is skipped.'],
  ['m', 'Why might returning the loop target after an unsuccessful search produce a plausible seat number?', ['The target resets to the first match', 'The target retains the last assignment', 'The target becomes None on exhaustion', 'The target is deleted after each pass'], 1, 'A for statement binds in the surrounding scope. A completed nonempty scan leaves the last candidate, which says nothing about the predicate.'],
  ['m', 'A helper calls `next(other)` inside a for body in an ordinary function. What if that second iterator is exhausted?', ['StopIteration can escape the function', 'The enclosing loop runs its else', 'The current iteration is skipped', 'The second iterator starts again'], 0, 'The loop handles exhaustion only when fetching its own next item. An uncaught exception in the body interrupts normal completion.'],
  ['m', 'A loop reads a list while another statement appends to its end inside the body. Why might the scan never finish?', ['The iterator resets to index zero each time', 'Every append creates a fresh iterator', 'List growth always pauses the counter', 'The next index can keep finding new items'], 3, 'A forward list iterator advances through live positions. Appending one item per visit can keep the end out of reach without resetting anything.'],
  ['m', 'Which approach numbers only free seats consecutively while retaining their original printed labels?', ['Number all labels before filtering', 'Start enumeration at the free count', 'Filter labelled pairs before numbering', 'Zip all labels with filtered states'], 2, 'The new counter must advance only on accepted pairs. Numbering first leaves gaps and filtering only states can shift labels onto different seats.'],
  ['o', `items = iter([1, 2, 3, 4])
taken = []
for item in items:
    taken.append(next(items))
print(*taken)`, ['2 4', '1 3', '2 3', '1 4'], 0, 'Two names share one iterator, so each loop body consumes the item after the one bound by for.'],
  ['o', `count = 0
for i in range(3):
    count += 1
    i = 9
print(count, i)`, ['2 9', '3 2', '2 2', '3 9'], 3, 'Assigning to the loop target leaves the range iterator alone. Its third assignment is overwritten again on the last pass.'],
  ['o', `log = ""
for row in range(2):
    for seat in range(3):
        log += "A"
        break
else:
    log += "B"
print(log)`, ['ABA', 'AAB', 'AAA', 'ABB'], 1, 'Each break belongs to the inner loop. The outer loop exhausts both rows and appends its own final letter.'],
  ['o', `data = [1, 2, 3]
seen = []
for n in data:
    seen.append(n)
    if len(seen) == 1:
        del data[0]
print(seen)`, ['[1, 2]', '[2, 3]', '[1, 3]', '[1, 4]'], 2, 'After the iterator yields one, deletion shifts two into the position already visited. The next index now holds three.'],
  ['o', `labels = enumerate("ABC", 4)
next(labels)
print(*(n for n, letter in labels))`, ['4 5', '5 5', '5 6', '6 7'], 2, 'Enumeration labels are assigned as items arrive. The first next has already consumed the starting label four.'],
  ['o', `source = iter(range(1, 5))
pairs = zip(source, source)
print(*(a for a, b in pairs))`, ['1 2', '1 3', '2 3', '2 2'], 1, 'The two arguments refer to the same iterator. Zip takes consecutive pairs, so only odd positions appear on the left.'],
  ['o', `for word, n in zip(["one", "two"], [1], strict=True):
    print(word)
    break
else:
    print("end")`, ['two', 'end', 'bad', 'one'], 3, 'A break after the common item means strict zip never receives the next request that would reveal the mismatch.'],
  ['o', `values = iter([1, 2, False, 3])
stream = iter(values.__next__, 0)
print(list(stream))`, ['[1, 2]', '[0, 1]', '[2, 3]', '[1, 3]'], 0, 'The callable iterator compares by equality. False equals zero and ends iteration before the final item.'],
  ['o', `label = "old"
for label in []:
    label = "new"
else:
    print(label)`, ['new', 'old', 'end', 'nil'], 1, 'An empty loop performs no assignment to its target. The earlier binding survives into the else suite.'],
  ['o', `i = 0
while i < 3:
    i += 1
    continue
else:
    print(i, "done")`, ['3 done', '2 done', '3 stop', '2 stop'], 0, 'Continue returns to the condition. The final increment makes the test false, so the loop completes normally.'],
  ['o', `items = [1, 2]
seen = []
for value in items:
    items = [9]
    seen.append(value)
print(*seen)`, ['2 1', '2 2', '1 2', '1 1'], 2, 'Rebinding the source name leaves the original list iterator running over both old elements.'],
  ['o', `data = {"a": 1, "b": 2}
seen = []
for key, value in data.items():
    seen.append(value)
    data["b"] = 9
print(*seen)`, ['1 2', '9 9', '2 9', '1 9'], 3, 'A dictionary items view supplies each value as traversal reaches its key. Replacing the second value leaves the key order intact.'],
  ['t', 'How would you explain loop else to a teammate who keeps reading it as the opposite of the last if?', 'I would trace a search that visits no candidates at all. Its else still runs even though the inner condition never executed. That shows the suite belongs to normal termination of the loop. A successful break bypasses it and an escaping exception bypasses it too.'],
  ['t', 'How can you find the first neighbouring pair in an iterator without slicing or keeping the entire row?', 'I would use itertools.pairwise and enumerate the resulting pairs from one. Pairwise retains the previous element while advancing, so a stream of a million seats needs only a small window. A singleton yields no pairs and follows the ordinary failure path.'],
  ['t', 'What would you check before replacing a loop with `next` on a generator expression for a first match?', 'I would check whether a matching value can equal the default and whether the loop needs more than selection. For example, next with a None default works for positive ticket numbers. A search that also records reasons for rejecting each seat may be clearer as a loop.'],
  ['t', 'How would you test whether a search reads beyond its first match?', 'I would pass a generator that yields a matching pair and raises an assertion if asked for another seat. The return value alone cannot distinguish a streaming search from one that buffers the entire row. A second case with no match should allow normal exhaustion.'],
  ['t', 'What does a retry mean after a streaming import fails its length check?', 'The iterators already advanced through the common prefix and a mismatch check may consume another item. Starting the same loop again cannot reconstruct the row. I would obtain fresh feeds or replay a saved batch and keep the display update separate from validation.'],
  ['t', 'When would you prefer reverse index traversal to collecting survivors during deletion?', 'If a mutable list must retain identity and only a few indexed entries need removal, descending indices keep lower pending positions stable. Deleting at the front can still shift many elements, so for a dense cleanup I would build survivors and replace the full slice.'],
  ['t', 'How would you handle a stream whose closing marker can also occur in valid input?', 'A callable iterator ends on equality with its marker and hides that value from the body. If a customer can actually submit the text CLOSE, I would give the reader a separate status or use a distinct out-of-band object and check identity in an explicit loop.'],
  ['t', 'How can a finally block affect what the clerk sees on a successful break?', 'Python executes a pending finally suite while leaving the protected block. A release operation there runs even on a successful match. If releasing the hold raises, that exception can prevent the offer code after the loop from running, although the match was found.'],
  ['t', 'How would you review a while loop where an invalid request sometimes freezes the desk?', 'I would trace what advances the input on every path back to the condition. A continue before the next read can retest the same malformed request forever. Moving the read to the top of the loop ensures that rejecting one request still allows the next to arrive.'],
  ['t', 'What changes when a booking API returns an iterator instead of a reusable collection of rows?', 'Clients that count the rows first may exhaust the only traversal before the search begins. I would document whether each call supplies a fresh iterator and either combine the count and search in one pass or materialize the rows if several independent passes are essential.'],
  ['c', 'First run', 'Implement `first_run(flags, size)` for an iterable of booleans and a positive size. Return the one-based start of the first run of at least size true flags, or None.', `def first_run(flags, size):
    return None`, `assert first_run([False, True, True], 2) == 2, "offset"
assert first_run([], 1) is None, "no seats"
assert first_run([True, False, True], 2) is None, "gap"
assert first_run(iter([True, True, True]), 2) == 1, "first"
assert first_run([False, True], 1) == 2, "single"`, `def first_run(flags, size):
    count = 0
    for number, free in enumerate(flags, 1):
        count = count + 1 if free else 0
        if count == size:
            return number - size + 1
    return None`],
  ['c', 'Publish a row', 'Implement `publish(display, labels, states)`. Update the dictionary and return True for equal-length iterables. On a mismatch return False and leave display unchanged.', `def publish(display, labels, states):
    display.update(zip(labels, states))
    return True`, `screen = {"X": 5}
assert publish(screen, "AB", [1]) is False, "short states"
assert screen == {"X": 5}, "no partial update"
assert publish(screen, "A", [2, 3]) is False, "short labels"
assert screen == {"X": 5}, "still unchanged"
assert publish(screen, iter("A"), iter([0])) is True, "equal"
assert screen == {"X": 5, "A": 0}, "merge"
assert publish(screen, [], []) is True, "empty"`, `def publish(display, labels, states):
    try:
        pending = list(zip(labels, states, strict=True))
    except ValueError:
        return False
    display.update(pending)
    return True`],
  ['c', 'Release holds', 'Implement `release(holds, expired)`. Remove every occurrence of IDs in the expired set from the holds list in place, preserve order and return the count removed.', `def release(holds, expired):
    return 0`, `holds = [1, 1, 3, 2, 1]
alias = holds
assert release(holds, {1}) == 3, "adjacent duplicates"
assert alias == [3, 2], "order and identity"
assert release(holds, {9}) == 0, "no matches"
assert release(holds, {2, 3}) == 2, "all"
assert holds == [], "empty now"
assert release([], {1}) == 0, "empty input"`, `def release(holds, expired):
    before = len(holds)
    holds[:] = [item for item in holds if item not in expired]
    return before - len(holds)`],
],
'unpacking-walrus': [
  ['m', 'A reader supplies exactly three columns through an iterator with no length. Which choice validates the width while binding all fields?', ['`code, driver, *state = fields`', '`code, driver, state = fields[:3]`', '`code, driver, state = fields`', '`code, driver, state = next(fields)`'], 2, 'Exact unpacking checks exhaustion after three items. A star allows extra columns, slicing requires more support and next selects only one item.'],
  ['m', 'A note may span several columns between the code and final state. Which target preserves the state as one field?', ['`code, *notes, state`', '`code, notes, *state`', '`*code, notes, state`', '`code, notes, state`'], 0, 'The middle star reserves one item at each end. Moving the star changes which field becomes a list and fixed width rejects variable notes.'],
  ['m', 'What should a caller expect in the middle of `a, *mid, b` when a tuple contains exactly two items?', ['An empty tuple', 'A missing binding', 'A single None value', 'A new empty list'], 3, 'The two fixed targets take both values. The starred target is still assigned a list regardless of the original iterable type.'],
  ['m', 'A decoder must ignore a field without accepting extra columns. Which target checks exactly three positions?', ['`code, *_, state`', '`code, _, state`', '`code, *state`', '`*code, state`'], 1, 'The underscore binds one ordinary name. A starred target absorbs a variable number and would accept an unexpected width.'],
  ['m', 'A route can be malformed and each failure needs the original record. Where should unpacking happen?', ['In the target of the outer for', 'Inside a try in the loop body', 'In a filter before entering try', 'Before retaining the record'], 1, 'Binding the whole record first makes it available to the handler. A target error occurs before a try inside the body can protect it.'],
  ['m', 'What happens to previously bound names if the second expression on the right of a swap raises?', ['Only the first receives a value', 'Both become unbound on failure', 'Only the second keeps its value', 'Both keep their earlier bindings'], 3, 'Python finishes evaluating the right side before assignment begins. A failure there prevents every target write in this statement.'],
  ['m', 'A retry counter must update the old position before changing `i`. Which assignment does that?', ['`counts[i], i = 9, 1`', '`i, counts[i] = 1, 9`', '`i, counts[1] = 1, 9`', '`counts[1], i = 9, 1`'], 0, 'The subscription target is processed first only in the intended order with the old index. The other forms write position one regardless of the original index.'],
  ['m', 'What is the risk of `first, *rest = stream` on an endless log?', ['The remainder is a lazy iterator', 'The star reads just one extra field', 'The remainder can grow without bound', 'The stream must implement slicing'], 2, 'A list must hold the full remainder before assignment finishes. An endless stream cannot complete this operation and no slicing is needed.'],
  ['m', 'A combined list must keep repeated codes in input order. Which expression expands both batches one level?', ['`[morning, evening]`', '`{*morning, *evening}`', '`[*morning, evening]`', '`[*morning, *evening]`'], 3, 'Both stars in a list contribute individual entries. A set removes duplicates and leaving out a star preserves an entire batch as one item.'],
  ['m', 'A nested address override includes only a city. What happens to the old postcode in `{**base, **patch}` when both contain address?', ['It survives a recursive field merge', 'It disappears from the merged address', 'It moves to a new top-level key', 'It causes a duplicate-key exception'], 1, 'The later address replaces the whole earlier value. Dictionary displays permit duplicate keys and perform no recursive merge.'],
  ['m', 'Which expression merges ordinary option dictionaries without writing into either input and lets local settings win?', ['`local | defaults`', '`defaults.update(local)`', '`defaults | local`', '`local.update(defaults)`'], 2, 'Dictionary union builds a new mapping and gives the right side precedence. Reversing the operands changes the winner and update mutates its receiver.'],
  ['m', 'A call must accept defaults and explicit options that may repeat a key. How should the caller forward them?', ['`send(**{**base, **extra})`', '`send(**base, **extra)`', '`send(**extra, **base)`', '`send(*base, *extra)`'], 0, 'The display resolves collisions before argument binding. Separate keyword expansions reject repeats and single stars forward the keys positionally.'],
  ['m', 'A mapping uses integer delivery IDs as keys. Why can `dict(mapping)` succeed while `send(**mapping)` fails even with variadic keywords?', ['Keyword names must be strings', 'Keyword values must be strings', 'Mapping keys must be identifiers', 'Mapping values must be hashable'], 0, 'A call checks the type of each keyword name. Variadic keywords can accept nonidentifier strings, and values may be unhashable objects.'],
  ['m', 'Which parameter can `send(*args)` never supply positionally?', ['A positional-only delivery code', 'A positional driver with a default', 'A required keyword-only priority', 'An entry in a variadic tuple'], 2, 'Starred positional expansion follows ordinary binding rules. A keyword-only field still needs a named argument even when extra positional slots exist.'],
  ['m', 'Why can `if n := len(fields) > 3` print the wrong quantity inside a correctly selected branch?', ['The length binds after the body', 'The comparison result binds to n', 'The comparison runs a second time', 'The assignment changes the fields'], 1, 'Comparison takes precedence. Its Boolean controls the branch correctly but replaces the desired count in the binding.'],
  ['m', 'A reader yields valid empty strings and ends with None. Which condition preserves all records?', ['`line := read()`', '`bool(line := read())`', '`(line := read()) != ""`', '`(line := read()) is not None`'], 3, 'The explicit marker test accepts empty text and stops on None. Truth drops blanks and comparing against a blank accepts the terminator.'],
  ['m', 'A comprehension filter must save the result of a costly parse exactly once. Which filter binds that result before testing it for None?', ['`if (x := parse(row) is not None)`', '`if (x := parse(row)) is not None`', '`if (x := bool(parse(row)))`', '`if parse(row) and (x := parse(row))`'], 1, 'Grouping the call with the binding stores the parsed object. The other forms store a Boolean or can repeat the parse and drop false values.'],
  ['m', 'A developer writes `if (obj.state := read())`. What change makes the assignment legal and keeps the value available on the object?', ['Assign the attribute in a separate statement', 'Put parentheses around the attribute', 'Replace the attribute with a subscription', 'Move the expression to a while condition'], 0, 'An assignment expression targets a simple name. Attribute and subscription targets need ordinary assignment regardless of the surrounding condition.'],
  ['m', 'Why is `[x for x in rows if (x := clean(x))]` rejected?', ['The filter cannot contain any calls', 'The output must be an assignment', 'The call needs an extra pair of parentheses', 'The walrus rebinds an iteration name'], 3, 'A comprehension forbids assigning to its iteration variable with a walrus. A distinct result name in the filter avoids the conflict.'],
  ['m', 'A Python 3.14 service needs the order of `[*row for row in rows]` from Python 3.15. Which replacement works?', ['`[row for row in rows]`', '`[x for x in rows for row in x]`', '`[x for row in rows for x in row]`', '`[[x for x in row] for row in rows]`'], 2, 'The outer loop selects a row and the inner loop emits its members. The alternatives preserve rows or repeat an entire row for every member.'],
  ['o', `text = "ABC"
first, *middle, last = text
print(first, last)`, ['A C', 'A B', 'B C', 'B A'], 0, 'A string is iterable by character. The star takes the interior characters and leaves the final one for the last target.'],
  ['o', `record = {"x": 1, "y": 2}
a, b = record
print(a, b)`, ['1 2', 'x 2', '1 y', 'x y'], 3, 'Iterating a dictionary supplies its keys in insertion order. Bare unpacking does not request values or key-value pairs.'],
  ['o', `a, b = 1, 9
try:
    a, (b, c) = 4, [2]
except ValueError:
    print(a, b)`, ['1 9', '4 9', '4 2', '1 2'], 1, 'The outer pair matches, so the first name changes before the nested target fails. There is no rollback of that earlier assignment.'],
  ['o', `it = iter([1, 2, 3, 4, 5])
try:
    x, y = it
except ValueError:
    print(*it)`, ['3 4', '1 2', '4 5', '2 3'], 2, 'Checking for excess consumes the third item. The iterator has only four and five left when the handler resumes it.'],
  ['o', `items = [1, 2, 3]
x, y, x = items
print(x, y)`, ['1 2', '2 3', '3 2', '3 1'], 2, 'The repeated target is written twice from left to right. Its final binding comes from the third value.'],
  ['o', `rows = [[1]]
*copy, = rows
copy.append([2])
print(len(copy), len(rows))`, ['1 2', '2 1', '2 2', '1 1'], 1, 'The starred target gets a new outer list. Appending an element to that new list leaves the source length unchanged.'],
  ['o', `left = {"a": 1, "b": 2}
result = {**left, "a": 3}
print(*result, result["a"])`, ['b a 3', 'a b 1', 'b a 1', 'a b 3'], 3, 'Replacing a key changes its value without moving it. The original first insertion determines the order.'],
  ['o', `def show(a, b):
    print(a, b)
args = [2]
show(b=1, *args)`, ['2 1', '1 2', '2 2', '1 1'], 0, 'The star supplies the first positional slot despite appearing after a keyword in the source. The keyword still binds the second slot.'],
  ['o', `count = 0
result = 1 or (count := 1)
print(result, count)`, ['0 0', '1 0', '1 1', '0 1'], 1, 'The first operand decides the or expression. The assignment expression is skipped and the previous value remains bound.'],
  ['o', `it = iter([1, 2, 0])
total = 0
while n := next(it):
    total += n
print(total, n)`, ['3 0', '3 3', '0 3', '0 0'], 0, 'The failing final condition binds zero before the loop exits. The total reflects only the successful reads.'],
  ['o', `rows = ["ab", "c"]
sizes = [n for row in rows if (n := len(row)) > 1]
print(sizes[0], n)`, ['2 2', '1 2', '2 1', '1 1'], 2, 'The last short row fails the filter after assigning its width in the surrounding scope. The kept width belongs to the earlier row.'],
  ['o', `x = 3
y = 5
x, y = y, x + y
print(x, y)`, ['8 5', '5 5', '8 8', '5 8'], 3, 'All right-hand expressions run before either target changes. The second expression still reads the old value of x.'],
  ['t', 'How would you distinguish a valid optional suffix from a corrupt delivery record with too many columns?', 'A starred target accepts every remaining field, so the assignment alone cannot enforce a maximum. I would validate the number and meaning of notes after binding the required prefix. A device allowed one note should send a record with two extras to the rejection queue.'],
  ['t', 'What could go wrong if we use a single underscore several times in record unpacking inside a translated application?', 'The underscore receives real assignments in an ordinary unpacking target. A local binding can hide the translation helper often imported under the same name, so a later translation call may try to invoke a bay number. I would use descriptive unused names in that scope.'],
  ['t', 'When is unpacking the result of `split` the wrong boundary for a delivery reader?', 'If a driver can put a comma inside a quoted note, splitting on every comma changes the field count before unpacking begins. I would use a parser that understands the quoting rules and then validate its columns. A starred tail alone cannot recover the original field boundaries.'],
  ['t', 'How would you fetch the first item of a delivery feed and still process its tail lazily?', 'I would obtain an iterator once, request the first item with next and pass that same iterator to the remaining processor. A separate missing marker can handle an empty feed. Starred assignment would instead collect the tail into a list before the first record could be used.'],
  ['t', 'How do you explain a swap that leaves two reports showing the same later mutation?', 'A swap moves references between names. It does not duplicate the route objects or undo aliases held by other reports. If the two names already refer to one mutable route, swapping them changes nothing and appending a stop through either name appears in both views.'],
  ['t', 'What behavior should a wrapper preserve when forwarding positional and keyword arguments to a sender?', 'It should preserve the positional sequence, keyword names and any keyword order the receiver observes. I would forward the captured tuple and mapping directly unless the wrapper explicitly owns an option. Adding priority twice can fail during binding before any sender code runs.'],
  ['t', 'When could replacing `{**a, **b}` with `a | b` break a configuration loader?', 'Dictionary displays accept mappings through their unpacking protocol, while the union operator relies on operator support from its operands. A custom mapping can expose keys and item lookup without implementing union. I would check the accepted input types before changing the loader.'],
  ['t', 'How would you test that a walrus refactor preserves the number of reads on a malformed log?', 'I would use a reader that records each request and supplies a valid chunk, a malformed chunk and an end marker. A continue on the malformed record should still lead to one fresh read. The log of calls catches both rereading inside the body and skipping the closing read.'],
  ['t', 'Where can a walrus in a generator expression create a timing bug for a surrounding variable?', 'Creating the generator leaves its element expression unevaluated. A binding made there changes the containing scope only as consumers request items. If a caller stops at the first accepted delivery, the variable can hold that delivery rather than the last record in the source.'],
  ['t', 'How would you roll out Python 3.15 unpacking comprehensions while older workers still import the delivery module?', 'An older interpreter must parse the module before executing a version check. Placing the new syntax in a conditional branch of that module still prevents import. I would retain nested loops in shared code or put the newer implementation in a separate module imported only by supported workers.'],
  ['c', 'Decode a route', 'Implement `route(fields)` for an iterable of strings. Return a tuple of first code, middle notes list and last state. Return None if fewer than two fields arrive.', `def route(fields):
    return None`, `assert route(["A", "ok"]) == ("A", [], "ok"), "empty middle"
assert route(iter("ABCD")) == ("A", ["B", "C"], "D"), "iterator"
assert route(["A"]) is None, "missing state"
assert route([]) is None, "missing code"
assert route(("A", "", "ok")) == ("A", [""], "ok"), "blank note"`, `def route(fields):
    try:
        code, *notes, state = fields
    except ValueError:
        return None
    return code, notes, state`],
  ['c', 'Forward options', 'Implement `dispatch(send, args, base, extra)`. Call send once with positional args and merged keyword options, extra winning. Return its result and leave both dictionaries unchanged. Assume valid arguments after merging.', `def dispatch(send, args, base, extra):
    return None`, `calls = []
def send(*args, **kw):
    calls.append(1)
    return args, kw
base = {"a": 1, "b": 2}
extra = {"a": 0}
assert dispatch(send, ["X"], base, extra) == (("X",), {"a": 0, "b": 2}), "override"
assert calls == [1], "once"
assert base == {"a": 1, "b": 2} and extra == {"a": 0}, "inputs"
assert dispatch(send, [], {}, {}) == ((), {}), "empty"
assert dispatch(send, iter([1, 2]), {}, extra) == ((1, 2), extra), "iterable"`, `def dispatch(send, args, base, extra):
    options = {**base, **extra}
    return send(*args, **options)`],
  ['c', 'Chunk widths', 'Implement `widths(read)`. Call the zero-argument reader until None. Return the lengths of all preceding strings in order, including blank strings. Consume no later items.', `def widths(read):
    return []`, `it = iter(["", "abc", None, "tail"])
assert widths(it.__next__) == [0, 3], "empty is data"
assert next(it) == "tail", "stop at None"
assert widths(iter([None]).__next__) == [], "immediate end"
assert widths(iter(["a", "bb", None]).__next__) == [1, 2], "order"
assert widths(iter([" ", None]).__next__) == [1], "space"`, `def widths(read):
    result = []
    while (chunk := read()) is not None:
        result.append(len(chunk))
    return result`],
],
'comprehensions': [
  ['m', 'A conversion fails on missing marks. Where should a comprehension reject None to avoid calling the converter on it?', ['In a filter on the converted value', 'In a test on the completed list', 'In a filter after binding the mark', 'In a second pass over converted marks'], 2, 'The trailing filter runs before the output expression. Testing a conversion or filtering its completed results already requires that conversion to succeed.'],
  ['m', 'A chart must preserve one position per attempt while labelling absences. Which expression fits?', ['`[s if s is not None else "-" for s in marks]`', '`[s for s in marks if s is not None]`', '`[s or "-" for s in marks if s]`', '`["-" for s in marks if s is None]`'], 0, 'A conditional expression chooses an output at every position. A trailing filter removes positions and truth also confuses a genuine zero with absence.'],
  ['m', 'Which report counts distinct candidates who have at least one passing entry in a list of name and score pairs?', ['`len([n for n, s in rows if s >= 60])`', '`len({s for n, s in rows if s >= 60})`', '`len({n: s for n, s in rows})`', '`len({n for n, s in rows if s >= 60})`'], 3, 'The set collapses equal names after selection. A list counts attempts, a score set merges unrelated candidates and the unfiltered mapping includes failures.'],
  ['m', 'A dictionary comprehension receives repeated IDs in chronological order. Which property matters when printing its items?', ['Latest key position and latest value', 'First key position and latest value', 'First key position and highest value', 'Latest key position and first value'], 1, 'Overwriting a value keeps the original insertion position. No comparison chooses the higher mark and updating does not move the key.'],
  ['m', 'A report needs the best score per candidate in arbitrary order. Why can a simple name-to-score comprehension fail?', ['Earlier entries always block replacement', 'Later entries can lower the stored mark', 'Duplicate names trigger a key exception', 'The mapping sorts attempts by their score'], 1, 'A repeated key overwrites its value unconditionally. A maximum requires comparing attempts or grouping them first.'],
  ['m', 'Which choice produces a flat list in class order and then seat order?', ['`[[s for s in row] for row in rows]`', '`[row for row in rows for s in row]`', '`[s for row in rows for s in rows]`', '`[s for row in rows for s in row]`'], 3, 'The outer row supplies the inner sequence and each score becomes an element. Other forms keep row lists, repeat rows or revisit the whole table.'],
  ['m', 'Which arrangement avoids opening a provisional class’s marks at all?', ['Filter classes before the inner for', 'Filter classes after the inner for', 'Filter the finished list by class', 'Use a conditional in the score output'], 0, 'The class filter must guard evaluation of the inner iterable. Any condition applied after entering the score loop already accessed those marks.'],
  ['m', 'A table must become one score list per paper. Which expression returns lists grouped by column index j for a width w?', ['`[[r[j] for j in range(w)] for r in rows]`', '`[r[j] for j in range(w) for r in rows]`', '`[[r[j] for r in rows] for j in range(w)]`', '`[r[j] for r in rows for j in range(w)]`'], 2, 'Each outer index creates one complete inner list of candidates. Switching nested lists preserves rows and two flat clauses remove grouping.'],
  ['m', 'A comprehension uses a loop name already bound in a function. What may the caller rely on after a successful list build?', ['The last iteration replaces the name', 'The first iteration replaces the name', 'The outer binding becomes undefined', 'The previous outer binding survives'], 3, 'Comprehension iteration names are isolated. They neither overwrite nor delete a pre-existing variable even when CPython inlines the loop.'],
  ['m', 'Why can a class comprehension read a class-local list but fail to read a class-local threshold in its filter?', ['All class variables resolve in the filter', 'The first iterable runs in the class body', 'Only numeric class attributes are hidden', 'The threshold is read before the class starts'], 1, 'The outermost iterable is evaluated in the enclosing scope. The filter uses comprehension lookup rules that skip the class namespace regardless of the attribute type.'],
  ['m', 'Which observation fits CPython’s comprehension inlining since 3.12?', ['Its target remains bound in the caller', 'Its filters execute only on demand', 'A list build lacks a separate call frame', 'Its generator turns into a materialized list'], 2, 'Inlining removes the hidden function call for list builds. Scope isolation and eager evaluation remain and generator expressions still produce iterators.'],
  ['m', 'A callback list must remember each immutable score separately. Which element expression achieves this for a zero-argument call?', ['`lambda mark=s: mark`', '`lambda: s`', '`lambda: int(s)`', '`lambda: (s,)`'], 0, 'Default expressions run at function creation. Wrapping a late lookup in a conversion or tuple still retrieves the shared binding when invoked.'],
  ['m', 'An alert needs the first evidence of a failure. Which form can skip all later comparisons?', ['`any(s < 60 for s in scores)`', '`any([s < 60 for s in scores])`', '`sum(s < 60 for s in scores) > 0`', '`True in [s < 60 for s in scores]`'], 0, 'Any can stop requesting generator values after a true result. Building a list or computing a sum performs every comparison first.'],
  ['m', 'Which choice lets two consumers read exactly the same selected marks after a one-shot source is closed?', ['Save two names for one generator', 'Create two generators over one iterator', 'Save the selected marks in a list', 'Rebuild the expression on the spent source'], 2, 'A materialized list retains the values. Aliases share one position and separate generator objects can still compete for the same underlying iterator.'],
  ['m', 'Creating a generator expression calls a costly source factory earlier than expected. What runs at creation?', ['Every filter for the first element', 'The leftmost iterable expression', 'The first successful conversion', 'Every nested iterable expression'], 1, 'Python evaluates the outer source and obtains its iterator immediately. Filtering, inner sources and output computation wait for consumption.'],
  ['m', 'A reviewer wants every rejected score logged with its reason and line number. Which design keeps those effects explicit?', ['A list of logger return values', 'A set of logger return values', 'An unused generator of log calls', 'A loop with rejection branches'], 3, 'A loop can report each reason directly. Eager containers retain useless return values and an unconsumed generator performs no logging.'],
  ['m', 'A set comprehension emits lists of marks and fails on the first accepted row. What change preserves ordered row content while supporting deduplication of integer rows?', ['Emit a copy of each list', 'Emit a tuple of each row', 'Emit an iterator for each row', 'Emit a set of each row'], 1, 'Integer tuples are hashable and compare by ordered content. Lists and sets are unhashable, while fresh iterators do not compare by their yielded sequences.'],
  ['m', 'A numeric score filter calls a cheap eligibility check and a costly confirmation. How can it avoid confirming ineligible candidates?', ['Put eligibility before confirmation in two filters', 'Put confirmation before eligibility in two filters', 'Build both check results in a tuple before all', 'Compute confirmations before the comprehension'], 0, 'Successive filters run in order and rejection skips later clauses. Reversing them or constructing both results eagerly pays for unnecessary checks.'],
  ['m', 'A school wants to reject an empty class even if every submitted mark passes. For a list of numeric marks, which Boolean works?', ['`all(s >= 60 for s in marks)`', '`bool(marks) or all(s >= 60 for s in marks)`', '`any(s >= 60 for s in marks)`', '`bool(marks) and all(s >= 60 for s in marks)`'], 3, 'All on an empty iterable is true. The explicit nonempty requirement rules it out while disjunction and any can accept classes with failures.'],
  ['m', 'A result expression raises halfway through assigning a new list to an existing name. What happens to that binding?', ['It points at the partially built list', 'It becomes an empty replacement list', 'It still references the earlier list', 'It disappears when the build fails'], 2, 'Assignment waits for the entire right side. Earlier side effects can persist but the unfinished comprehension never supplies a new binding.'],
  ['o', `seen = []
def double(n):
    seen.append(n)
    return n * 2
out = [double(n) for n in [0, 1] if n]
print(len(seen), out[0])`, ['1 2', '2 1', '1 1', '2 2'], 0, 'Each accepted item calls the output function once. The rejected zero never reaches it, so only one call is recorded.'],
  ['o', `values = [1, 2]
result = [v if v % 2 else 0 for v in values]
print(result)`, ['[1, 2]', '[0, 1]', '[2, 0]', '[1, 0]'], 3, 'The conditional belongs to the output expression. Both inputs keep a position, with the even value replaced by zero.'],
  ['o', `log = []
def tag(kind, n):
    log.append(kind + str(n))
    return n
d = {tag("k", n): tag("v", n) for n in [1, 2]}
print("".join(log))`, ['v1k1v2k2', 'k1v1k2v2', 'k1k2v1v2', 'v1v2k1k2'], 1, 'A dictionary comprehension evaluates a key before its value for each accepted item. It finishes one entry before starting the next.'],
  ['o', `pairs = [(1, 1), (True, 2)]
d = {key: val for key, val in pairs}
print(len(d), d[1])`, ['2 2', '1 1', '1 2', '2 1'], 2, 'The repeated integer and Boolean keys compare equal. The second assignment replaces the value without adding another dictionary entry.'],
  ['o', `rows = [1, 2]
codes = [10 * r + c for r in rows for c in range(1, r + 1)]
print(*codes)`, ['11 12 22', '11 12 21', '11 21 22', '12 21 22'], 2, 'The inner range depends on the current outer value. Its first pass contributes only one number and the second contributes two.'],
  ['o', `rows = [[0], [1, 0]]
kept = [[v for v in row if v] for row in rows]
print([len(row) for row in kept])`, ['[1, 1]', '[0, 1]', '[0, 0]', '[1, 0]'], 1, 'The outer comprehension builds a separate inner list per row, including an empty one. Only the second row has a positive value.'],
  ['o', `x = 8
values = [x for x in range(x // 2)]
print(x, values[-1])`, ['3 3', '8 8', '3 8', '8 3'], 3, 'The iterable expression uses the outer x to compute the range. The inner x disappears when the comprehension finishes.'],
  ['o', `data = [1, 2]
offset = 0
stream = (x + offset for x in data)
data = [0]
offset = 1
print(*stream)`, ['2 3', '1 2', '1 3', '2 2'], 0, 'The generator has an iterator over the original list. Rebinding the list name does not replace it, but the later offset is read during consumption.'],
  ['o', `n = 1
calls = [lambda: n for n in [1, 2]]
print(calls[0](), calls[1]())`, ['1 2', '2 2', '1 1', '2 1'], 1, 'Both functions share the iteration binding. The surrounding name cannot supply a separate value for either delayed call.'],
  ['o', `source = iter([1, 2, 3])
found = any(n == 2 for n in source)
print(int(found), next(source))`, ['1 3', '1 2', '0 3', '1 1'], 0, 'Any consumes through the first true comparison. The underlying source still holds three when the early scan ends.'],
  ['o', `values = [1, 2]
g = (n for n in values)
print(sum(g), len(list(g)))`, ['3 3', '0 3', '3 0', '2 1'], 2, 'Summing exhausts the generator once. A second consumer sees no items, even though the original list is still available.'],
  ['o', `values = ["", "0", "1"]
kept = [s for s in values if s if int(s) == 0]
print(len(kept), kept[0])`, ['0 1', '1 1', '0 0', '1 0'], 3, 'The first filter rejects the empty string before the integer conversion in the second filter. Only the text zero reaches the output.'],
  ['t', 'How would you investigate a pass rate that rises when a missing-value cleanup is deployed?', 'I would compare the selected candidate IDs before and after cleanup, especially rows containing numeric zero. A truth filter drops those failures along with missing scores and shrinks the denominator. An explicit identity check keeps a genuine zero in the average and pass rate.'],
  ['t', 'How would you choose between a dictionary of marks and a list of attempts when appeals are possible?', 'A dictionary keyed by candidate gives convenient lookup but a later entry overwrites the earlier score. An appeal can require reconstructing both marks and their order. I would retain the attempt history and build a separate lookup for the current decision.'],
  ['t', 'What happens if a nested comprehension uses the same one-shot iterator for every inner loop?', 'The first outer item can exhaust the entire inner iterator. Later groups then contribute no pairs even though the expression looks like a rectangular product. For a fixed collection of paper labels I would materialize the labels once or create a fresh iterator for each candidate.'],
  ['t', 'How would you validate a transpose if a missing score and a missing column have different meanings?', 'I would check row widths against the expected paper count before transposing. An explicit None then occupies a real position while a short row signals malformed input. Ordinary zip would truncate all columns at the shortest row and could hide a missing final paper.'],
  ['t', 'How could a grading class silently use the wrong threshold without raising an exception?', 'A class-body comprehension can resolve a free name in module globals even when the class has an attribute with the same spelling. A global cutoff of 50 can silently override the intended class rule of 60 in the filter. I would pass the threshold into a helper explicitly.'],
  ['t', 'What should change in a profiling test after moving a comprehension-heavy report to CPython 3.12?', 'PEP 709 removed separate function calls for list, set and dictionary comprehensions. A profiler can therefore count fewer calls while processing the same rows. I would test the number of conversions or results directly and keep expectations about frames specific to the interpreter version.'],
  ['t', 'Why might capturing a callback argument with a default still show an updated mark?', 'A default stores a reference at function creation. Capturing a mutable result dictionary prevents late lookup of the loop variable but leaves the dictionary shared. An appeal that changes its score can still affect the button. I would capture the integer if the button must show the original mark.'],
  ['t', 'How would you decide whether switching a list comprehension to a generator will actually reduce peak memory?', 'I would include the source and consumer in the measurement. A streaming sum can avoid an intermediate list, while sorting still needs to collect the values. A generator over an already loaded table also keeps that table available, so the source may dominate the peak.'],
  ['t', 'What changes about error handling when a report function returns a generator expression instead of a finished list?', 'The caller can receive a generator before any individual score is converted. A try around construction alone may miss a conversion error raised during iteration. I would place handling where consumption occurs or validate eagerly if callers require the complete report to succeed together.'],
  ['t', 'When would you split a comprehension with several conditions into separate steps even if it fits on one line?', 'I would split it when each rejection needs an independent policy decision or a distinct explanation. An absent candidate and a pending appeal may both disappear from a pass list, yet require different follow-up. A loop can record the reason while avoiding repeated lookups.'],
  ['c', 'Keep the latest outcome', 'Implement `passed(rows, cutoff)` for chronological pairs of name and integer score or None. Return a sorted list of names whose last attempt has a score at least cutoff. A final None cancels an earlier pass.', `def passed(rows, cutoff):
    return []`, `assert passed([("B", 80), ("A", 60)], 60) == ["A", "B"], "sorted boundary"
assert passed([("A", 80), ("A", 20)], 60) == [], "last wins"
assert passed([("A", 80), ("A", None)], 60) == [], "absence"
assert passed(iter([("A", 0)]), 0) == ["A"], "zero"
assert passed([], 60) == [], "empty"`, `def passed(rows, cutoff):
    latest = {name: score for name, score in rows}
    return sorted(name for name, score in latest.items()
                  if score is not None and score >= cutoff)`],
  ['c', 'Paper columns', 'Implement `papers(rows, width)` for a list of score lists and a nonnegative integer width. Return one list per column in order. Return None for any wrong row width. Keep empty columns for an empty class.', `def papers(rows, width):
    return []`, `assert papers([[1, 2], [3, 4]], 2) == [[1, 3], [2, 4]], "transpose"
assert papers([[1], [2, 3]], 2) is None, "short"
assert papers([[1, 2, 3]], 2) is None, "long"
assert papers([], 2) == [[], []], "no candidates"
assert papers([[], []], 0) == [], "no papers"
assert papers([[None], [0]], 1) == [[None, 0]], "keep missing"`, `def papers(rows, width):
    if any(len(row) != width for row in rows):
        return None
    return [[row[j] for row in rows] for j in range(width)]`],
  ['c', 'Stop at a failure', 'Implement `has_failure(scores, cutoff)`. Ignore None, return a Boolean and stop consuming the iterable at the first numeric score below cutoff.', `def has_failure(scores, cutoff):
    return False`, `scores = iter([None, 70, 0, 90])
assert has_failure(scores, 60) is True, "zero fails"
assert next(scores) == 90, "stop early"
assert has_failure([60, 80], 60) is False, "boundary"
assert has_failure([None], 60) is False, "absence"
assert has_failure([], 60) is False, "empty"`, `def has_failure(scores, cutoff):
    return any(s < cutoff for s in scores if s is not None)`],
],
};
