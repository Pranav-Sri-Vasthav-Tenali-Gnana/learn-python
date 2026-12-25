export default {
'datetime-timezones': [
  ['m', 'A client sends 09:00 on March 29, 2026 without a zone. What information should the booking service establish before converting it?', ['Which zone the database server uses', 'Which zone the next viewer prefers', 'Which local zone the client intended', 'Which offset the host uses at startup'], 2, 'The fields belong to the intended local clock. Viewer and server settings describe other clocks and cannot recover the missing intent.'],
  ['m', 'One reminder is naive and the other aware. How will sorting those two datetimes behave?', ['Ordering raises a TypeError', 'The naive reminder comes first', 'They sort by displayed fields', 'Both are interpreted as UTC'], 0, 'Ordering needs compatible awareness. Equality can return False, but the ordering comparison supplies no implicit zone or default preference.'],
  ['m', 'A custom tzinfo returns None from utcoffset for a booking. How should a validator classify the datetime?', ['Aware because tzinfo is present', 'Aware with a default zero offset', 'Invalid at construction every time', 'Naive despite the attached object'], 3, 'Awareness requires a usable offset as well as a zone object. None does not stand for UTC and attachment alone need not fail.'],
  ['m', 'A call repeats at 09:00 Berlin time across seasons. Which stored value supports that promise?', ['A recurrence fixed at 08:00 UTC', 'A local recurrence with Europe/Berlin', 'A recurrence fixed at 07:00 UTC', 'A recurrence with offset +01:00'], 1, 'Berlin uses different seasonal offsets. Each constant offset or fixed UTC hour can preserve only part of the intended schedule.'],
  ['m', 'A received timestamp already includes +02:00. How should the service display that instant in New York?', ['Attach New York with `replace`', 'Remove the offset before conversion', 'Subtract a fixed six hours each time', 'Convert it with `astimezone(ny)`'], 3, 'Conversion preserves the supplied instant. Relabeling keeps the wrong fields, stripping loses information and the city difference changes with the date.'],
  ['m', 'A legacy column contains naive fields documented as UTC. Which migration keeps the original readings as UTC?', ['Convert from the server’s local zone', 'Attach the viewer’s preferred zone', 'Attach UTC without moving the fields', 'Add Berlin’s seasonal offset first'], 2, 'The storage contract already identifies the fields as UTC. Local conversion or arithmetic introduces an offset that was never part of the recorded value.'],
  ['m', 'Why can a successfully constructed Berlin datetime for March 29, 2026 at 02:30 still be unusable?', ['The calendar rejects every Sunday', 'Construction permits skipped local times', 'That date requires a fixed timezone', 'A missing offset always implies a fold'], 1, 'Zone attachment can supply an offset for a reading inside a gap. A UTC round trip detects the nonexistent time independently of weekday rules.'],
  ['m', 'Which test distinguishes a repeated local reading from an ordinary one after validating both fold candidates?', ['Compare their converted UTC instants', 'Check whether fold can be set to one', 'Compare just the local dates and hours', 'Check whether both have a zone object'], 0, 'Both fold flags can be attached to ordinary fields. Only distinct valid UTC instants demonstrate two occurrences of the same local reading.'],
  ['m', 'The organizer chooses the later Berlin 02:30 on October 25, 2026. Which UTC time should the invitation carry?', ['00:30 UTC', '01:30 UTC', '02:30 UTC', '03:30 UTC'], 1, 'The later occurrence uses +01:00, so subtract one hour. Subtracting the summer offset selects the earlier occurrence and keeping the fields loses the offset.'],
  ['m', 'A call crosses an offset transition and both endpoints share the same city zone object. How should billing obtain elapsed seconds?', ['Subtract local endpoints and use total_seconds', 'Subtract the displayed hours and scale by 3600', 'Compare the minute fields and scale by 60', 'Subtract UTC endpoints and use total_seconds'], 3, 'Same-zone subtraction uses wall fields and can miss an offset change. UTC endpoints track elapsed time and field-only differences also lose date changes.'],
  ['m', 'A reminder must expire exactly 24 elapsed hours after a Berlin instant. Which calculation meets that requirement?', ['Add 24 hours in UTC then convert back', 'Add one day directly in the city zone', 'Replace the date and keep the hour', 'Add 24 hours to naive local fields'], 0, 'UTC has no seasonal jump. Both city arithmetic and editing local fields preserve wall schedules, which can span 23 or 25 elapsed hours.'],
  ['m', 'An invitation uses the ISO text `2026-03-29T09:00:00+02:00`. What information needs a separate field for future recurrence?', ['The original numeric UTC offset', 'The calendar date of this meeting', 'The original city zone identifier', 'The displayed local meeting hour'], 2, 'The text includes fields and an offset. Many zones can share that offset and follow different future rules, so parsing cannot recover the city key.'],
  ['m', 'A partner sends `29/03/2026 09:00 +0200`. Which parser format retains an aware instant?', ['`%d/%m/%Y %H:%M %z`', '`%m/%d/%Y %H:%M %z`', '`%d/%m/%Y %H:%M %Z`', '`%d/%m/%Y %H:%M +0200`'], 0, 'The day comes first and lowercase z parses a numeric offset. Uppercase Z expects a name and hardcoding the suffix consumes text without attaching a zone.'],
  ['m', 'A confirmation request appears to take negative time after a system clock correction. What should measure future request latency?', ['Differences of UTC wall timestamps', 'Differences of local wall timestamps', 'Differences of monotonic readings', 'Differences of formatted clock hours'], 2, 'A monotonic clock resists backward wall-clock adjustments. UTC removes zone changes but still follows the system clock and formatted hours lose precision.'],
  ['m', 'The scheduler promises one execution per local date even if a repeated hour triggers two attempts. Which key should enforce that policy?', ['Schedule ID and converted UTC hour', 'Schedule ID and owning local date', 'Schedule ID and numeric zone offset', 'Schedule ID and selected fold number'], 1, 'The local date identifies the business occurrence. UTC hours and offsets can differ during a fold and a fold number alone repeats across dates.'],
  ['m', 'New York must run a job at 02:30 on November 1, 2026. How many valid occurrences should the resolver find?', ['Two within the repeated hour', 'None during a forward jump', 'Two across consecutive dates', 'One after the repeated hour'], 3, 'New York repeats 01:00 through 01:59. The single 02:30 follows that interval, unlike the repeated Berlin 02:30 in October.'],
  ['m', 'The zone database changes before a promised local meeting. What should a scheduling service recalculate?', ['Completed call durations from new rules', 'The organizer’s chosen hour from old UTC', 'Pending UTC reminders from local intent', 'All stored historical UTC timestamps'], 2, 'Future local commitments need fresh conversions. Rewriting completed instants corrupts history and deriving the promised hour from stale UTC can change the commitment.'],
  ['m', 'Which representation is appropriate for an audit of elapsed call time after the participant relocates?', ['Two local times without their dates', 'Actual start and end as UTC instants', 'The guest’s new default zone alone', 'The planned start and nominal length'], 1, 'Actual UTC endpoints remain usable across moves and date boundaries. Planned length can differ from actual use and a new location cannot reconstruct prior endpoints.'],
  ['m', 'A deployment lacks the requested zoneinfo data. Which response preserves the booking contract?', ['Assume Berlin is always one hour ahead', 'Use the server’s current local rules', 'Use the last guest’s recorded offset', 'Restore named zone data before resolving'], 3, 'A rule-based schedule needs the appropriate named data. Neither another zone nor a sampled offset determines the transitions for the requested city.'],
  ['m', 'A booking tool receives UTC timestamps ending in Z on Python 3.14. What should it do before showing the guest’s local clock?', ['Parse the full text as an aware datetime', 'Remove Z and assume the guest’s zone', 'Replace Z with the guest’s local offset', 'Drop the suffix and keep naive fields'], 0, 'Since Python 3.11 fromisoformat recognizes Z as UTC. Removing or changing it loses the source interpretation before the service can convert the instant.'],
  ['o', `from datetime import datetime, timezone
a = datetime(2026, 3, 29, 9)
b = a.replace(tzinfo=timezone.utc)
print(a == b, a != b)`, ['True False', 'False True', 'False False', 'True True'], 1, 'Different awareness makes equality false even with identical fields. Equality has no ordering-style TypeError here.'],
  ['o', `from datetime import datetime, timezone
a = datetime(2026, 3, 8, 9)
b = a.replace(tzinfo=timezone.utc)
try:
    print(b - a)
except TypeError:
    print("mixed")`, ['0:00:00', '9:00:00', 'mixed', 'unknown'], 2, 'Subtraction cannot infer the zone of the naive operand. The except block prints mixed before any duration can be produced.'],
  ['o', `from datetime import datetime
from zoneinfo import ZoneInfo
berlin = ZoneInfo("Europe/Berlin")
ny = ZoneInfo("America/New_York")
a = datetime(2026, 3, 8, 9, tzinfo=berlin)
print(a.astimezone(ny).strftime("%H:%M"))`, ['04:00', '03:00', '05:00', '09:00'], 0, 'New York has advanced by this instant and Berlin has not. The five-hour difference turns nine into four.'],
  ['o', `from datetime import datetime, timezone
from zoneinfo import ZoneInfo
a = datetime.fromisoformat("2026-03-29T09:00:00+02:00")
b = a.replace(tzinfo=ZoneInfo("America/New_York"))
print(b.astimezone(timezone.utc).strftime("%H:%M"))`, ['07:00', '03:00', '09:00', '13:00'], 3, 'Replacement keeps nine on the clock and applies the New York offset of minus four. Converting that new instant to UTC yields thirteen.'],
  ['o', `from datetime import datetime, timezone
from zoneinfo import ZoneInfo
ny = ZoneInfo("America/New_York")
a = datetime(2026, 3, 8, 2, 30, tzinfo=ny)
b = a.astimezone(timezone.utc).astimezone(ny)
print(b.strftime("%H:%M"))`, ['02:30', '01:30', '03:30', '07:30'], 2, 'The default gap candidate uses the earlier offset. Its UTC instant converts back after the jump, an hour beyond the missing reading.'],
  ['o', `from datetime import datetime
from zoneinfo import ZoneInfo
zone = ZoneInfo("Europe/Berlin")
a = datetime(2026, 10, 25, 2, 30, tzinfo=zone)
b = a.replace(fold=1)
print(a == b, len({a, b}))`, ['True 2', 'False 1', 'False 2', 'True 1'], 3, 'With the same tzinfo object equality ignores the fold flag. Both local keys collapse to a single set entry even though their UTC instants differ.'],
  ['o', `from datetime import datetime, timezone
from zoneinfo import ZoneInfo
a = datetime(2026, 11, 1, 6, 30, tzinfo=timezone.utc)
b = a.astimezone(ZoneInfo("America/New_York"))
print(b.hour, b.fold)`, ['1 0', '1 1', '2 0', '2 1'], 1, 'The UTC reading converts to the second New York 01:30. Conversion selects fold one automatically for the later occurrence.'],
  ['o', `from datetime import datetime, timedelta
from zoneinfo import ZoneInfo
a = datetime(2026, 3, 29, 1, 30, tzinfo=ZoneInfo("Europe/Berlin"))
b = a + timedelta(hours=1)
print(b.strftime("%H:%M"))`, ['02:30', '03:30', '01:30', '04:30'], 0, 'Adding a timedelta advances local fields without normalizing through UTC. The result can lie in the skipped hour.'],
  ['o', `from datetime import datetime, timezone
from zoneinfo import ZoneInfo
z = ZoneInfo("Europe/Berlin")
a = datetime(2026, 10, 25, 1, tzinfo=z)
b = a.replace(hour=4)
print(b.astimezone(timezone.utc) - a.astimezone(timezone.utc))`, ['3:00:00', '2:00:00', '5:00:00', '4:00:00'], 3, 'The wall readings differ by three hours but the offset drops by one. Subtraction in UTC includes the repeated hour.'],
  ['o', `from datetime import datetime
a = datetime.fromisoformat("2026-03-29T07:00:00Z")
print(a.isoformat(timespec="minutes"))`, ['2026-03-29T07:00+00:00', '2026-03-29T07:00Z', '2026-03-29T07:00', '2026-03-29T07:00:00Z'], 0, 'ISO parsing recognizes Z as UTC. Formatting to minutes drops seconds and writes the numeric zero offset without preserving the original Z spelling.'],
  ['o', `from datetime import datetime
a = datetime.strptime("25/10/2026 02:30 +0100", "%d/%m/%Y %H:%M %z")
print(a.fold, a.strftime("%z"))`, ['1 +0100', '0 +0200', '0 +0100', '1 +0200'], 2, 'The parsed offset describes a fixed zone. It supplies no Berlin transition rule from which to infer the later fold, so the default flag stays zero.'],
  ['o', `from datetime import datetime, timedelta, timezone
from zoneinfo import ZoneInfo
ny = ZoneInfo("America/New_York")
a = datetime(2026, 11, 1, 0, 30, tzinfo=ny)
b = a.astimezone(timezone.utc) + timedelta(hours=3)
print(b.astimezone(ny).strftime("%H:%M"))`, ['03:30', '02:30', '01:30', '04:30'], 1, 'Three elapsed hours include the repeated hour. Starting at 00:30 and adding in UTC reaches New York 02:30, only two wall hours later.'],
  ['t', 'How would you explain a one-hour disagreement that appears between two city calendars for only a few weeks?', 'I would compare both displays with the same source UTC instant and check the offset in each city on the booking date. New York changes on March 8, 2026 and Berlin on March 29. A constant six-hour conversion therefore fails during the interval between those changes.'],
  ['t', 'How would you design an API that receives both a local booking and a claimed UTC offset?', 'I would resolve the local fields in the named zone, round-trip candidates through UTC and require a valid candidate with the supplied offset. For Berlin on October 25, 2026 at 02:30, +01:00 identifies the later occurrence. An incompatible offset should produce a correction request.'],
  ['t', 'When should a service reject an old naive timestamp instead of migrating it automatically?', 'If the source contract says nothing about the owning clock, the same digits can identify different instants. I would recover provenance or flag the record for review. Even a known Berlin origin still leaves 02:30 on October 25, 2026 ambiguous without an offset or fold decision.'],
  ['t', 'How can an audit show exactly what the organizer originally saw after time zone rules are revised?', 'I would keep the original local text, offset and named zone alongside the resolved UTC instant, plus the rules version when available. Recomputing a display from newer rules may differ. The recorded invitation can then explain what was promised without changing the billing timeline.'],
  ['t', 'What is the difference between shifting a missing reminder by the gap and choosing the next valid clock reading?', 'Berlin skips 02:30 on March 29, 2026. Shifting by the one-hour gap preserves the minutes and delivers at 03:30. Choosing the earliest valid reading after the jump gives 03:00. I would document the selected policy because these two plausible promises differ by thirty minutes.'],
  ['t', 'Why might subtracting two converted display times give different answers depending on the zone objects involved?', 'Python ignores offsets in subtraction when both aware values share the same tzinfo object. Different zone objects lead to an offset-aware calculation. I would normalize to UTC for elapsed time so the result cannot depend on whether two views reused a cached zone object.'],
  ['t', 'How would you test that a converter never silently depends on the machine’s local zone?', 'I would pass an explicitly aware source and an explicit destination to every conversion and reject naive sources at the boundary. A fixed March 8, 2026 Berlin booking should display the same New York fields on every host. Calling astimezone without a target would let host settings choose the result.'],
  ['t', 'Can a monotonic deadline created in one service be sent directly to a guest’s device?', 'A monotonic reading has an unspecified reference point and cannot serve as a shared calendar timestamp across machines. I would send an aware expiration instant or a duration with a defined starting event. The receiving device can then track its local wait with a monotonic clock.'],
  ['t', 'How would you distinguish two legitimate calls in the repeated hour from a duplicate delivery of one invitation?', 'Assign each booking an identity and keep its resolved UTC instant. For the two Berlin occurrences on October 25, 2026, the local labels coincide but the UTC times differ. A repeated delivery of one invitation should reuse its booking key so only that duplicate is suppressed.'],
  ['t', 'What would you test when a participant changes their display zone after scheduling a meeting?', 'I would hold the stored instant and the organizer’s recurrence zone fixed, then render the same occurrence for each viewer. For the March 29, 2026 call, 09:00 Berlin and 03:00 New York must lead to the same UTC instant. A display preference must never rewrite the underlying appointment.'],
  ['c', 'Guest display', 'Implement `display(start, key)`. Reject naive datetimes with ValueError. Convert an aware start to the named zone and return a string using `%Y-%m-%d %H:%M %z`.', `def display(start, key):
    return ""`, `from datetime import datetime, timezone

ny = "America/New_York"
a = datetime(2026, 3, 8, 8, tzinfo=timezone.utc)
b = datetime(2026, 3, 29, 7, tzinfo=timezone.utc)
assert display(a, ny) == "2026-03-08 04:00 -0400"
assert display(b, ny) == "2026-03-29 03:00 -0400"
assert display(b, "Europe/Berlin") == "2026-03-29 09:00 +0200"
c = datetime(2026, 11, 1, 6, 30, tzinfo=timezone.utc)
assert display(c, ny) == "2026-11-01 01:30 -0500"
try:
    display(a.replace(tzinfo=None), ny)
except ValueError:
    pass
else:
    raise AssertionError("naive input accepted")`, `from zoneinfo import ZoneInfo


def display(start, key):
    if start.utcoffset() is None:
        raise ValueError("missing offset")
    local = start.astimezone(ZoneInfo(key))
    return local.strftime("%Y-%m-%d %H:%M %z")`],
  ['c', 'Bill actual minutes', 'Implement `minutes(start, end)` for aware datetimes. Return the signed elapsed minutes as a number, including any fractional minute. The endpoints may share a named zone across a clock change.', `def minutes(start, end):
    return 0`, `from datetime import datetime
from zoneinfo import ZoneInfo

z = ZoneInfo("Europe/Berlin")
a = datetime(2026, 3, 29, 1, 30, tzinfo=z)
assert minutes(a, a.replace(hour=3)) == 60
b = datetime(2026, 10, 25, 2, 30, tzinfo=z)
assert minutes(b, b.replace(fold=1)) == 60
assert minutes(b.replace(fold=1), b) == -60
assert minutes(a, a) == 0
assert minutes(a, a.replace(second=30)) == 0.5`, `from datetime import timezone


def minutes(start, end):
    delta = end.astimezone(timezone.utc) - start.astimezone(timezone.utc)
    return delta.total_seconds() / 60`],
  ['c', 'Resolve wall time', 'Implement `instants(local, key)` for a naive datetime and a zone name. Return a sorted list of all distinct valid aware UTC datetimes for those local fields. Return an empty list for a gap.', `def instants(local, key):
    return []`, `from datetime import datetime, timezone

berlin = "Europe/Berlin"
ny = "America/New_York"
a = datetime(2026, 10, 25, 2, 30)
expected = [a.replace(hour=h, tzinfo=timezone.utc) for h in (0, 1)]
assert instants(a, berlin) == expected
assert all(t.tzinfo is timezone.utc for t in instants(a, berlin))
assert instants(datetime(2026, 3, 29, 2, 30), berlin) == []
assert instants(datetime(2026, 3, 8, 2, 30), ny) == []
b = datetime(2026, 11, 1, 2, 30)
assert instants(b, ny) == [b.replace(hour=7, tzinfo=timezone.utc)]
assert len(instants(b.replace(hour=1), ny)) == 2`, `from datetime import timezone
from zoneinfo import ZoneInfo


def instants(local, key):
    zone = ZoneInfo(key)
    result = set()
    for fold in (0, 1):
        candidate = local.replace(tzinfo=zone, fold=fold)
        instant = candidate.astimezone(timezone.utc)
        back = instant.astimezone(zone)
        if back.replace(tzinfo=None) == local:
            result.add(instant)
    return sorted(result)`],
],
'regex-fundamentals': [
  ['m', 'A subject contains two matching orders. Which does `search` return?', ['The longest whole match', 'The last successful start', 'The first successful start', 'The shortest whole match'], 2, 'Search returns at the earliest start that succeeds. Length preferences apply within a candidate and never rank all hits.'],
  ['m', 'A merchant uses `A.1` literally. Which pattern accepts only that spelling in a full match?', ['`A[.]1`', '`A(.)1`', '`A.?1`', '`A\\.?1`'], 0, 'A dot in a class is literal. Parentheses leave the wildcard active and a question mark allows omission.'],
  ['m', 'Which ordinary Python literal passes a boundary escape to the regex reader?', ['`"\\b"`', '`"\\\\\\\\b"`', '`"b"`', '`"\\\\b"`'], 3, 'Two source slashes yield one runtime slash. One source slash produces backspace and four request a literal slash followed by b.'],
  ['m', 'A shipping code permits ASCII letters and digits only. Which fragment enforces it?', ['`[a-zA-Z\\d]+`', '`[a-zA-Z0-9]+`', '`[a-zA-Z_0-9]+`', '`[\\w0-9]+`'], 1, 'Explicit ranges exclude underscores and Unicode digits. The shorthand classes widen the alphabet even inside brackets.'],
  ['m', 'Which gap accepts tabs and spaces but keeps the two fields on the same line?', ['`[\\s\\t]+`', '`[ \\t]+`', '`[ \\n]+`', '`[\\t\\S]+`'], 1, 'The first class contains exactly two separators. Whitespace shorthand includes line breaks and uppercase S also admits letters.'],
  ['m', 'A reference permits any number of complete `AB` prefixes, including zero. Which fragment fits?', ['`(?:AB)+`', '`A(?:B)*`', '`(?:AB)?`', '`(?:AB)*`'], 3, 'The star repeats the pair as a unit. Plus requires a pair, a bare A remains mandatory and the optional pair cannot repeat.'],
  ['m', 'Which full match allows a single optional dash before exactly three digits?', ['`-?[0-9]{3}`', '`-*[0-9]{3}`', '`-+[0-9]{3}`', '`(-[0-9]){3}`'], 0, 'The question mark caps the dash at one and permits omission. Other repeats allow extra dashes or require them.'],
  ['m', 'A search for four digits returns the start of a five-digit number. Which pattern requires a standalone word of four ASCII digits?', ['`[0-9]{4}\\b`', '`\\b[0-9]{4}`', '`\\b[0-9]{4}\\b`', '`\\B[0-9]{4}\\B`'], 2, 'Both edges need boundaries. One edge alone admits a suffix or prefix and uppercase B requires the opposite condition.'],
  ['m', 'A bracketed note may contain newlines but no closing bracket inside. Which body stops at the delimiter?', ['`[^\\[]*`', '`[.]*?`', '`[\\s\\S]*`', '`[^\\]]*`'], 3, 'The negated class excludes the closer. Excluding the opener misses it, a class dot is literal and the unrestricted pair can swallow closers.'],
  ['m', 'An added optional label must leave existing group numbers unchanged. Which prefix works?', ['`(Ref )?`', '`(?:Ref )?`', '`(Ref ?)?`', '`(?:Ref) `'], 1, 'Only the optional noncapturing group includes the space without reserving a slot. A trailing space outside the group stays mandatory.'],
  ['m', 'A capture may be absent. Which check distinguishes absence from a captured empty string?', ['`not bool(m[1])`', '`m[1] == ""`', '`m[1] is None`', '`m[1] is False`'], 2, 'An unused capture yields None. Truth testing merges both cases, equality with empty text selects participation and neither result is the Boolean False.'],
  ['m', 'How should a parser preserve leading zeros in captured order numbers?', ['Keep the captured string', 'Convert to a decimal int', 'Strip zeros on both ends', 'Parse as a float first'], 0, 'A string retains the original spelling. Numeric conversions collapse equivalent spellings and stripping can remove meaningful trailing zeros too.'],
  ['m', 'A subject must begin with `Re:` and may continue arbitrarily. Which call directly tests the prefix?', ['`re.match("Re:", s)`', '`re.search("Re:", s)`', '`re.fullmatch("Re:", s)`', '`re.match("Re:$", s)`'], 0, 'Match starts at the beginning and allows a suffix. Search can start later and the end checks exclude ordinary replies.'],
  ['m', 'Which check rejects an extra final newline on a four-digit field?', ['`re.match(r"^\\d{4}$", s)`', '`re.search(r"\\d{4}$", s)`', '`re.fullmatch(r"\\d{4}", s)`', '`re.match(r"\\d{4}", s)`'], 2, 'Full matching requires total consumption. Dollar permits a position before the final newline and a plain prefix leaves any suffix unchecked.'],
  ['m', 'Adding a second capture broke callers expecting strings from `findall`. What changed?', ['Each result became a list', 'Each result became a tuple', 'Each result became a match', 'Each result became a dict'], 1, 'Multiple captures produce tuples in capture order. The outer list remains and neither match objects nor mappings are constructed for callers.'],
  ['m', 'Which slice highlights only the number in group one?', ['`s[m.start():m.end(1)]`', '`s[m.start(1):m.end(1)+1]`', '`s[m.start(1)+1:m.end(1)]`', '`s[m.start(1):m.end(1)]`'], 3, 'Both indices must refer to the capture. The end is exclusive already and shifting either bound selects neighboring text or drops a digit.'],
  ['m', 'How can `^ref` find a mixed-case label at the start of a later line with `search`?', ['`re.I | re.S`', '`re.I | re.M`', '`re.M | re.S`', '`re.I & re.M`'], 1, 'Case folding and multiline anchors are independent bits combined with OR. Dot behavior cannot help this pattern and AND drops both bits.'],
  ['m', 'A dot must reach across a quoted line break. Which change preserves greedy repetition and permits that?', ['Add `re.DOTALL`', 'Add `re.MULTILINE`', 'Add `re.VERBOSE`', 'Add `re.IGNORECASE`'], 0, 'DOTALL expands the wildcard. The other flags affect anchors, pattern formatting or case comparisons without changing dot.'],
  ['m', 'A verbose pattern loses everything after a literal hash. Which edit preserves that mark?', ['Write `(#)` there', 'Write ` # ` there', 'Write `(?:#)` there', 'Write `[#]` there'], 3, 'Inside a class the hash is literal. Spaces and grouping leave the comment introducer active and can even hide a closing parenthesis.'],
  ['m', 'How should a runtime label be combined with a fixed digit rule?', ['Escape only the rule', 'Escape the joined text', 'Escape only the label', 'Escape the input mail'], 2, 'Only the label is literal pattern data. Escaping the digit syntax disables it and changing the message leaves the injected syntax active.'],
  ['o', `import re
s = "abc"
print(re.findall(r"x*", s))`, ['[\'\', \'\', \'\', \'\']', '[\'\', \'\', \'\']', '[\'abc\']', '[\'\']'], 0, 'A successful empty match occurs at each of four boundaries including the end. Counting characters alone misses the final position.'],
  ['o', `import re
s = "ababa"
print(re.findall("aba", s))`, ['[\'aba\', \'aba\']', '[\'ababa\']', '[\'ab\', \'a\']', '[\'aba\']'], 3, 'After consuming the first three characters the next scan begins at index three. The other apparent occurrence shares a character.'],
  ['o', `import re
m = re.search(r"(ab)+", "zabab")
print(m[0], m[1])`, ['ab abab', 'abab ab', 'abab abab', 'ab ab'], 1, 'The whole match covers both pairs. The same capture slot is updated twice and retains one pair.'],
  ['o', `import re
m = re.fullmatch(r"(a)?(b*)", "")
print(m.groups("-"))`, ['(\'\', \'-\')', '(None, \'\')', '(\'-\', \'\')', '(\'-\', \'-\')'], 2, 'The optional a never participates so the supplied default fills its slot. The b star successfully captures empty text.'],
  ['o', `import re
s = "x-3 y"
print(re.findall(r"(\\w)(-\\d)?", s)[1])`, ['(\'y\', None)', '(\'y\', \'3\')', '(\'y\', \'\')', '(\'y\', \'-\')'], 2, 'Findall supplies empty text for an absent capture. None belongs to the match object interface and the previous suffix cannot carry over.'],
  ['o', `import re
s = "a\\nb"
print(bool(re.match("^b", s, re.M)), bool(re.search("^b", s, re.M)))`, ['True False', 'False True', 'False False', 'True True'], 1, 'Multiline makes the position just after a line break eligible for the anchor. Only search advances to that line.'],
  ['o', `import re
s = "a1b2b"
print(re.search(r"a.*?b2", s)[0])`, ['a1b', 'a1b2b', '1b2', 'a1b2'], 3, 'Lazy repetition still has to satisfy the entire suffix. It stops as soon as b followed by two fits and includes both literals.'],
  ['o', `import re
s = "x_7 7!"
print(re.search(r"\\b7", s).start())`, ['4', '2', '5', '1'], 0, 'Underscore and seven are word characters. Only the digit after the space begins a word and indices start at zero.'],
  ['o', `import re
p = re.compile(r"^a")
print(bool(p.search("ba", 1)), bool(p.search("ba"[1:])))`, ['True True', 'False True', 'True False', 'False False'], 1, 'A starting offset keeps the original beginning for the anchor. A slice creates a fresh string whose first character is a.'],
  ['o', `import re
s = "a1b22c"
print(re.split(r"(\\d+)", s)[1:4])`, ['[\'b\', \'c\']', '[\'a\', \'b\', \'c\']', '[\'1\', \'22\', \'c\']', '[\'1\', \'b\', \'22\']'], 3, 'Captured separators are interleaved with ordinary pieces before slicing. Dropping separators would change every later index.'],
  ['o', `import re
s = "fooBAR"
print(re.findall(r"(?i:foo)bar", s))`, ['[]', '[\'fooBAR\']', '[\'foo\']', '[\'BAR\']'], 0, 'The scoped flag ends after foo. The lowercase suffix must match exactly and partial success produces no result.'],
  ['o', `import re
s = "cat dog"
print(re.findall(r"[cat]+", s))`, ['[\'c\', \'a\', \'t\']', '[\'cat\', \'dog\']', '[\'cat\']', '[\'at\']'], 2, 'The class accepts any of its three letters. Plus gathers consecutive accepted letters into one match and none occur in dog.'],
  ['t', 'How would you isolate a failure involving backslashes in a dynamically assembled pattern?', 'I would inspect the runtime string with `repr` before compiling it, then test one known message. Python interprets escapes in source literals first. A backspace displayed as `\\x08` explains why an apparent word boundary never matches an ordinary subject.'],
  ['t', 'When would you replace a pattern with ordinary string operations in a mail worker?', 'When the contract is one fixed delimiter I would use `partition` and check its middle result. That exposes a missing delimiter without indexing a short list. A receipt header separated once at the first colon can then retain later colons intact.'],
  ['t', 'How would you support several merchants whose patterns change at different times?', 'Compile each rule when loading that merchant’s configuration and associate it with the configuration version. Invalid syntax then fails before mail arrives. Replace only the changed rule so pending requests can finish with the version they started with.'],
  ['t', 'How do you decide whether a Unicode boundary matches your product’s idea of a word?', 'I would collect examples containing accents, underscores and punctuation and compare the required splits with transitions in `\\w` membership. A hyphen splits a word under this rule. A product treating hyphenated codes as one unit needs explicit delimiter rules.'],
  ['t', 'Why might validating a date require two stages even when the format is fixed?', 'A pattern can demand four year digits and two digits per remaining field without implementing calendar arithmetic. I would parse each candidate using a date constructor and handle invalid dates explicitly. April 31 shows why both checks matter.'],
  ['t', 'How would you review a proposed change from greedy to lazy matching for quoted mail?', 'I would test adjacent fields, a missing closing quote and the exporter’s escape convention. Lazy matching tries earlier endings but still extends until the suffix works. A quoted field containing an escaped quote needs a rule that understands the escape.'],
  ['t', 'What memory tradeoff comes with retaining every match object from a large message?', 'Each match retains access to the searched string through its string attribute. Saving matches in a long-lived queue can therefore keep entire messages alive. I would copy just the required order numbers and offsets into the queue before releasing each body.'],
  ['t', 'What changes when a mail parser receives bytes instead of decoded text?', 'Python requires compatible pattern and subject types. A string pattern applied to bytes raises TypeError and byte offsets may differ from character positions. Decode the body with its declared encoding before computing spans for a text editor.'],
  ['t', 'A refactor lowercases the entire message before searching. How could that affect highlighting?', 'Some Unicode case conversions expand a character into multiple code points. An index measured in the converted body may then point past the intended label in the original. Searching the original with appropriate case flags keeps the source coordinates intact.'],
  ['t', 'How would you test that a parser distinguishes missing order data from a failed search?', 'Check the match object before examining its captures. A message with no label returns None for the search itself. A matched label with an optional number omitted still has a span, so the desk can flag an incomplete field separately from unrelated mail.'],
  ['c', 'Read a reference', 'Write `number(field)`. Accept only a full hash sign followed by exactly four ASCII digits. Return the digits as text or None.', `def number(field):
    return None`, `assert number("#0012") == "0012"
assert number("#1234\\n") is None
assert number("#１２３４") is None
assert number("x#1234") is None
assert number("#12345") is None`, `import re

def number(field):
    hit = re.fullmatch(r"#([0-9]{4})", field)
    return hit[1] if hit else None`],
  ['c', 'Highlight labels', 'Write `spans(body)`. Return the half-open spans of the digits in every `ID:` followed immediately by one or more ASCII digits. Keep duplicates in order.', `def spans(body):
    return []`, `assert spans("ID:44") == [(3, 5)]
assert spans("ID:1 ID:1") == [(3, 4), (8, 9)]
assert spans("ID:") == []
assert spans("xID:007!") == [(4, 7)]`, `import re

def spans(body):
    pattern = r"ID:([0-9]+)"
    return [hit.span(1) for hit in re.finditer(pattern, body)]`],
  ['c', 'Read merchant lines', 'Write `values(label, body)`. Return digit strings from complete newline-separated lines containing the literal label, an equals sign and one or more ASCII digits. Match case exactly.', `def values(label, body):
    return []`, `assert values("A+", "A+=03\\nAA=1") == ["03"]
assert values(".", "x=1\\n.=2") == ["2"]
assert values("X", "X=3x\\nX=4\\nX=5") == ["4", "5"]
assert values("ID", "id=1\\nID=") == []`, `import re

def values(label, body):
    pattern = "^" + re.escape(label) + r"=([0-9]+)$"
    return re.findall(pattern, body, re.MULTILINE)`],
],
'regex-advanced': [
  ['m', 'An export relies on `m[3]` for the client. Which change protects it against inserting earlier captures?', ['Read the last tuple element', 'Read the entire matched line', 'Read the third capture span', 'Read a named client capture'], 3, 'A field name follows its group when indices shift. Position, end order and whole-line access offer no such guarantee.'],
  ['m', 'A log requires two identical request labels, including case. Which second fragment checks the first capture `tag` under default flags?', ['`(?P<tag>.)`', '`(?P=tag)`', '`(?:tag)`', '`(?=tag)`'], 1, 'A backreference consumes the captured text. Another definition repeats a name illegally and both remaining fragments inspect literal letters.'],
  ['m', 'The cleaner wants only digits immediately before a colon. Which fragment leaves the colon untouched?', ['`\\d+(?=:)`', '`\\d+(?:\\x3a)`', '`\\d+(?!:)`', '`\\d+(?<=:)`'], 0, 'A positive lookahead checks the next character. Consuming the colon includes it, negation excludes it and looking back inspects the digit.'],
  ['m', 'Which lookbehind can the standard engine compile?', ['`(?<=id|key)`', '`(?<=id\\s*)`', '`(?<=id|ip)`', '`(?<=i?d)`'], 2, 'Both alternatives have width two. Unequal branch lengths and variable repeats prevent a fixed starting offset.'],
  ['m', 'A prefix has arbitrary spaces before the value. How can a replacement preserve the exact spacing?', ['Put the spaces in lookbehind', 'Strip and rebuild with one space', 'Capture and reinsert the prefix', 'Discard the prefix on each hit'], 2, 'A capture retains the original gap for the template. Variable lookbehind fails to compile and reconstruction or omission loses information.'],
  ['m', 'Which replacement template emits capture one followed by a literal two?', ['`r"\\g<1>2"`', '`r"\\12"`', '`r"\\g<12>"`', '`r"\\\\12"`'], 0, 'The closing bracket separates the number from the suffix. Both twelve forms request another group and the doubled slash produces literal text.'],
  ['m', 'Each matched amount must increase by one. What should the replacement function return for a string subject?', ['The incremented integer value', 'The formatted updated amount', 'The original match object', 'The updated amount as bytes'], 1, 'The callback supplies text to splice into a string. Integers, matches and encoded bytes are incompatible with that result.'],
  ['m', 'How do you change only the first two occurrences without relying on a deprecated calling convention?', ['`re.sub(p, r, s, flags=2)`', '`re.sub(p, r, s, 2)`', '`re.sub(p, r, s, count=0)`', '`re.sub(p, r, s, count=2)`'], 3, 'A positive keyword count limits substitutions. Flags alter matching, positional count is deprecated and zero removes the limit.'],
  ['m', 'A customer supplies arbitrary literal replacement text. Which approach keeps backslashes intact?', ['Return it from a callback', 'Pass it through `re.escape`', 'Use it as a raw template', 'Wrap it in parentheses'], 0, 'A callback result bypasses replacement expansion. Pattern escaping targets a different grammar and neither raw literals nor parentheses disable template references.'],
  ['m', 'Why might the final capture be shorter than the greedy run initially consumed?', ['The group became atomic', 'The pattern was cached', 'A suffix forced a retry', 'The start was anchored'], 2, 'A greedy repeat can surrender text when the suffix fails. Atomic commitment can prevent that retry and cache or start choices do not shorten a capture.'],
  ['m', 'How many complete partitions of six consecutive a characters exist for `(a+)+`?', ['36 ways', '64 ways', '12 ways', '32 ways'], 3, 'Five internal gaps each allow a cut or no cut. Counting six gaps doubles the result and multiplying lengths misses independent decisions.'],
  ['m', 'Which simplification preserves the accepted strings of `(x+)+!` under full matching when captures are unused?', ['`x*!`', '`x+!`', '`x?!`', '`x{2,}!`'], 1, 'One or more nonempty runs combine into one nonempty run. Star admits an empty run, question mark caps it and the lower bound two rejects one x.'],
  ['m', 'Which repeat can safely become possessive in a full-field rule without losing valid cases?', ['`[0-9]+` before a digit', '`[0-9]+` before a colon', '`[a-z]+` before a letter a', '`[ab]+` before a letter b'], 1, 'A colon is outside the digit set. Each other suffix can require a character the possessive run has already consumed.'],
  ['m', 'Which operation loses its retry choices after leaving `(?>ab|a)`?', ['Trying a later search position', 'Retrying an earlier outer group', 'Reading the next literal symbol', 'Revisiting the internal branch'], 3, 'Atomicity removes choices made inside the group only. Surrounding alternatives and search positions remain available.'],
  ['m', 'Which intake control bounds the size of every subject before an expensive match?', ['Limit the number of replacements', 'Limit the number of captures', 'Reject records over a byte limit', 'Shorten the replacement string'], 2, 'A precheck caps input reaching the pattern. Replacement count, capture layout and output size leave the first attempted match exposed.'],
  ['m', 'What does anchoring at the beginning actually remove from a search?', ['Attempts at later starts by default', 'Retries within nested repeats', 'Backreferences inside the rule', 'The need to check the suffix'], 0, 'An absolute start requirement rules out later candidates. The remaining path may still backtrack and accept a prefix.'],
  ['m', 'A token pattern uses one named group per branch. What is the simplest dispatch key?', ['`hit.lastindex`', '`hit.group(0)`', '`hit.lastgroup`', '`hit.re.flags`'], 2, 'The last participating group name identifies the branch here. A numeric index needs translation, the lexeme varies and flags apply to all tokens.'],
  ['m', 'No recognized token follows a stray final mark. Which check catches it after iteration?', ['Compare cursor with last end', 'Compare cursor with line length', 'Compare token count with zero', 'Compare lastgroup with None'], 1, 'The cursor already equals the last end. Only the original length exposes unconsumed trailing text after otherwise successful matches.'],
  ['m', 'How should a lexer handle `=` and `==` at the same position?', ['Place the double operator first', 'Place the single operator first', 'Make the second sign lazy', 'Use a class containing both'], 0, 'The first complete branch wins. A single sign first or a lazy optional sign can split the pair and a class consumes one character.'],
  ['m', 'A field name can begin with a reserved word. How can the lexer avoid splitting it?', ['Test the keyword prefix first', 'Capture the first two letters', 'Sort keywords by frequency', 'Classify the whole identifier'], 3, 'Reading the full name gives an exact key for keyword lookup. Prefix tests and ordering by popularity can misclassify a longer name.'],
  ['o', `import re
m = re.match(r"(?P<x>a)?(?P<y>b)", "b")
print(m.groupdict("?"))`, ['{\'x\': None, \'y\': \'b\'}', '{\'x\': \'?\', \'y\': \'b\'}', '{\'x\': \'\', \'y\': \'b\'}', '{\'x\': \'b\', \'y\': \'?\'}'], 1, 'The supplied default fills the named slot that never participated. The required y still captures b.'],
  ['o', `import re
p = r"(?P<x>[ab]+)(?P=x)"
m = re.fullmatch(p, "abab")
print(m[1], m.end(1))`, ['ab 2', 'abab 4', 'a 1', 'ba 3'], 0, 'The initial greedy group retreats until the remaining text repeats it exactly. The capture ends before the repeated copy.'],
  ['o', `import re
s = "aaaa"
print([m.start() for m in re.finditer(r"(?=aa)", s)])`, ['[0, 2]', '[1, 2, 3]', '[0, 1, 2]', '[0, 1, 2, 3]'], 2, 'The assertion consumes no letters, allowing overlapping pairs. The final position lacks a second letter.'],
  ['o', `import re
s = "ax xx"
print(re.findall(r"(?<!a)x", s))`, ['[\'x\']', '[\'x\', \'x\', \'x\']', '[\'xx\']', '[\'x\', \'x\']'], 3, 'Only the first x has an a immediately behind it. The assertion consumes nothing and each remaining x forms a separate match.'],
  ['o', `import re
m = re.search(r"(?=(\\d+))", "v23")
print(m.span(), m.span(1))`, ['(1, 3) (1, 3)', '(0, 0) (1, 3)', '(1, 1) (-1, -1)', '(1, 1) (1, 3)'], 3, 'A positive assertion can capture digits even while the enclosing match remains empty. The first successful assertion begins at the digit.'],
  ['o', `import re
s = "A B"
print(re.sub(r"(A)?B", r"<\\1>", s))`, ['A <None>', 'A <A>', 'A <>', '<A> B'], 2, 'The space prevents A from joining B in the same match. A missing group expands to empty text in a replacement.'],
  ['o', `import re
s = "p4 q5"
print(re.subn(r"\\d", "4", s))`, ['(\'p4 q4\', 2)', '(\'p4 q4\', 1)', '(\'p4 q5\', 1)', '(\'p4 q4\', 0)'], 0, 'Subn counts performed substitutions including the first one that happens to preserve the original digit. Counting visible differences gives one.'],
  ['o', `import re
s = "ab"
print(re.sub(r".*", "X", s))`, ['X', 'XX', 'XXX', 'Xb'], 1, 'The greedy match consumes both letters and a final empty match is also eligible. Replacing only the visible run misses that second substitution.'],
  ['o', `import re
p = r"(?>a|ab)c"
print(bool(re.fullmatch(p, "abc")), bool(re.fullmatch(p, "ac")))`, ['True True', 'False False', 'False True', 'True False'], 2, 'The atomic group commits to a before the suffix is tested. It cannot reconsider ab on the first input and needs no retry on the second.'],
  ['o', `import re
p = r"a*+b"
print([bool(re.fullmatch(p, s)) for s in ("b", "ab")])`, ['[True, True]', '[False, True]', '[True, False]', '[False, False]'], 0, 'Possessive star still permits zero repetitions. Neither input requires giving an a back to a b suffix.'],
  ['o', `import re
m = re.match(r"(?P<pair>(?P<left>a)b)", "ab")
print(m.lastgroup, m.lastindex)`, ['left 2', 'pair 1', 'pair 2', 'left 1'], 1, 'The outer group opens first and closes last. The last capture to finish need not have the highest number.'],
  ['o', `import re
p = r"cat|cater"
print(re.match(p, "cater")[0], re.fullmatch(p, "cater")[0])`, ['cat cat', 'cater cat', 'cater cater', 'cat cater'], 3, 'A prefix match can finish on cat. The full match needs the entire word and therefore tries the second branch.'],
  ['t', 'How would you check that repeated client fields refer to the same valid address across different textual representations?', 'I would capture both fields separately and parse them with an address library. A backreference compares spellings, which can reject two equivalent IPv6 representations. Parsing also rejects malformed values that happen to have identical punctuation.'],
  ['t', 'When can making a repeat lazy leave a performance problem essentially unchanged?', 'Lazy repetition changes which length the engine tries first. If the required terminator is absent it may still visit many lengths and subdivisions before rejecting the record. I would eliminate overlapping choices and measure rejection on short malformed inputs.'],
  ['t', 'How would you separate slow matching from slow redaction code in an incident?', 'I would profile a small sanitized batch, then replace the callback with a constant result in a controlled test. If most time disappears I would inspect per-hit work such as database lookups. Otherwise I would examine the pattern and the sizes of rejected lines.'],
  ['t', 'What makes a time limit on a request insufficient protection for a log cleaner?', 'A caller can stop waiting while a worker continues matching the same record. Standard `re` has no per-match timeout. I would bound the subject before matching, simplify the rule and isolate work that needs an enforceable external deadline.'],
  ['t', 'How would you migrate a positional replacement template when the log schema gains a field?', 'I would name the fields consumed by the template and refer to those names explicitly in the replacement. Then I would compare complete exports on old and new samples. A shifted numeric reference can still be valid while exposing the wrong field.'],
  ['t', 'A scanner uses repeated calls to `match` with an offset. What invariant prevents it from hanging?', 'Each accepted token must move the cursor strictly forward. A branch matching only optional spaces can succeed at the same position forever in a manual loop. Require a positive width and raise a diagnostic when no branch consumes the next character.'],
  ['t', 'How would you preserve useful diagnostics without writing rejected customer data into another log?', 'I would record the rule version, input length and first failing offset with a bounded reason code. That distinguishes a gap at the first token from a missing terminator. Reproduce the shape with synthetic text so routine diagnostics never duplicate the raw line.'],
  ['t', 'What would you test before replacing a nested capture with a simpler equivalent language?', 'I would compare the matched spans, capture dictionaries and resulting substitutions alongside acceptance. Flattening repeated groups can preserve every accepted string while changing what a callback reads. A final-run capture might become the whole field.'],
  ['t', 'How can you keep optional metadata from changing the token type reported to a consumer?', 'Use noncapturing groups for structure and keep one named outer group per token branch. A separate optional capture after the branch can become the last participating group. I would test the dispatch key on lines both with and without that metadata.'],
  ['t', 'How would you handle a log format in which escaped separators and nested fields keep accumulating?', 'I would give a tokenizer responsibility for recognizing escapes and pass its tokens to a parser that tracks nesting explicitly. A comma inside a nested field then has a clear owner. I would reject incomplete records before any of their fields reach the export.'],
  ['c', 'Literal redaction', 'Write `redact(line, mask)`. Replace every ASCII digit run immediately after `id=` with the literal mask. Leave all other text untouched.', `def redact(line, mask):
    return line`, `assert redact("id=45", "x") == "id=x"
assert redact("id=1 id=2", r"\\1") == r"id=\\1 id=\\1"
assert redact("n=1 id=", "X") == "n=1 id="
assert redact("id=03!", "") == "id=!"`, `import re

def redact(line, mask):
    return re.sub(r"(?<=id=)[0-9]+", lambda hit: mask, line)`],
  ['c', 'Confirm a repeated key', 'Write `agrees(line)` returning a bool. Accept exactly two identical nonempty lowercase ASCII words separated by one colon.', `def agrees(line):
    return False`, `assert agrees("cart:cart")
assert not agrees("a:ab")
assert not agrees(":")
assert not agrees("A:A")
assert not agrees("a:a\\n")`, `import re

def agrees(line):
    rule = r"(?P<key>[a-z]+):(?P=key)"
    return re.fullmatch(rule, line) is not None`],
  ['c', 'Find a token gap', 'Write `gap(line)` returning the index of the first character outside lowercase ASCII words, ASCII digit runs and equals signs. Return None for complete coverage. Use `finditer`.', `def gap(line):
    return None`, `assert gap("id@2") == 2
assert gap("id=42!") == 5
assert gap("?") == 0
assert gap("id=42") is None
assert gap("") is None`, `import re

def gap(line):
    cursor = 0
    for hit in re.finditer(r"[a-z]+|[0-9]+|=", line):
        if hit.start() != cursor:
            return cursor
        cursor = hit.end()
    return cursor if cursor < len(line) else None`],
],
'enums-deep': [
  ['m', 'A JSON value is `"paid"` and the declared name is `PAID`. Which lookup validates that value?', ['`State("paid")`', '`State["paid"]`', '`State("PAID")`', '`State.paid`'], 0, 'Calling the class searches values. Brackets and attributes use names and the uppercase spelling is a different value.'],
  ['m', 'An admin enters an undeclared name in `State[name]`. Which exception should that boundary handle?', ['`ValueError`', '`TypeError`', '`KeyError`', '`AttributeError`'], 2, 'The member-name mapping raises KeyError for a missing key. ValueError belongs to value lookup and attribute access follows a separate path.'],
  ['m', 'A menu iterates over a plain enum. What dictates the order of rows?', ['Alphabetical name order', 'Canonical definition order', 'Increasing stored value', 'Most recent access order'], 1, 'Iteration follows the first declarations of distinct members. It neither sorts values nor tracks how often a member is read.'],
  ['m', 'Two unrelated status classes share the value `"ok"`. How should their members stay distinct in one set?', ['Use StrEnum for both', 'Store both value strings', 'Store lowercased values', 'Use plain Enum for both'], 3, 'Plain members from separate classes have distinct identities. String equality collapses equal spellings regardless of their source.'],
  ['m', 'An old API checks `type(x) is str`. How should a `StrEnum` member be passed?', ['Pass the member directly', 'Pass the member class', 'Pass its integer hash', 'Pass its string value'], 3, 'The value is an ordinary string. A subclass passes an isinstance check but fails exact type identity and neither the class nor the hash is text.'],
  ['m', 'A new state is inserted between two automatically numbered states. What protects historical rows?', ['Sort the names on startup', 'Assign explicit stable codes', 'Add a uniqueness decorator', 'Use the iteration position'], 1, 'Explicit values survive insertion. Sorting and positions depend on the current list and uniqueness checks cannot recognize a changed historical meaning.'],
  ['m', 'A public StrEnum member uses `auto()`. Which refactor can change its serialized spelling?', ['Moving it below a peer', 'Adding a method to it', 'Renaming that member', 'Changing a class docstring'], 2, 'The default value derives from the lowercased name. Class order and unrelated behavior have no part in that spelling.'],
  ['m', 'How can a release fail immediately when two declared states use the same code?', ['Decorate with `@unique`', 'Compare members with `is`', 'Generate a list of states', 'Look up every value once'], 0, 'The decorator rejects aliases at definition. Iteration omits aliases and value lookup happily returns the canonical member.'],
  ['m', 'A migration needs every declared alias spelling. Where should it read names?', ['`list(State)`', '`State.__members__`', '`State.PAID.name`', '`State.PAID.value`'], 1, 'The mapping contains all registered names. Ordinary iteration skips aliases and the member itself exposes only its canonical name and value.'],
  ['m', 'Where should the shop store an order’s tracking code?', ['On the SHIPPED member', 'On the enum class itself', 'On a shared member label', 'On the individual order'], 3, 'All shipped orders refer to the same member. Member or class attributes would share one tracking code across unrelated parcels.'],
  ['m', 'A rule depends on both the old state and a requested new state. Which API gives it both directly?', ['`old.can_move_to(new)`', '`old.can_move_to` as a property', '`new.value` as a string', '`old.name` as a string'], 0, 'A bound method receives the current member and a target argument. A property with no extra input and either string alone lack the pair.'],
  ['m', 'A plain Enum uses pairs of code and label. Which customization makes just the code the lookup value?', ['Set `code` in `__init__`', 'Set `label` in `__init__`', 'Set `_value_` in `__new__`', 'Set `name` in a property'], 2, 'Member construction determines the value used for lookup. Descriptive attributes and display properties leave the tuple as the ordinary value.'],
  ['m', 'Which numbers give three independent Flag permissions?', ['`1, 2, 3`', '`0, 1, 2`', '`1, 2, 4`', '`2, 4, 6`'], 2, 'Distinct powers of two occupy different bits. Zero adds no permission and three or six combine other listed bits.'],
  ['m', 'How should a clerk lose SHIP while keeping every other defined right, even if SHIP is already absent?', ['`rights & ~Access.SHIP`', '`rights ^ Access.SHIP`', '`rights | Access.SHIP`', '`rights & Access.SHIP`'], 0, 'Intersecting with the complement clears the bit. XOR can add an absent right, OR grants it and a positive intersection drops unrelated rights.'],
  ['m', 'A clerk qualifies if either of two permissions is present. Which check expresses that?', ['`either in rights`', '`rights == either`', '`bool(rights | either)`', '`bool(rights & either)`'], 3, 'A nonzero intersection finds any shared bit. Containment needs both, equality forbids extras and a union with the nonempty requirement is always truthy.'],
  ['m', 'When is IntFlag useful over ordinary Flag?', ['A menu needs ordered labels', 'An API consumes integer masks', 'A code must reject all integers', 'A state needs text equality'], 1, 'IntFlag supports integer interoperability. It weakens separation from raw integers and supplies neither text equality nor a special menu order.'],
  ['m', 'Unknown partner values must stop processing after allowed normalization. What should `_missing_` return when normalization fails?', ['Return the original input text', 'Return the first known member', 'Return the member name string', 'Return None to signal failure'], 3, 'None resumes the normal ValueError path. A fallback member hides the error and arbitrary text violates the hook contract.'],
  ['m', 'How can two distinct state enums share formatting methods?', ['Extend a populated state enum', 'Add a shared state then inherit', 'Inherit from a memberless enum', 'Subclass one declared member'], 2, 'A base with behavior alone can be extended. Once members exist the enum cannot serve as a base for adding or sharing concrete states.'],
  ['m', 'Which assignment keeps a helper mapping inside an enum without declaring another member?', ['`labels = dict()`', '`labels = nonmember({})`', '`labels = {"x": 1}`', '`labels = ({},)`'], 1, 'The wrapper excludes this attribute from member construction. Regular dictionaries and tuples are treated as candidate member values.'],
  ['m', 'Why should a partner’s receipt avoid pickle even if it preserves enum identity?', ['Loading can execute supplied code', 'Loading always loses enum names', 'Pickle accepts only numeric flags', 'Pickle refuses top-level classes'], 0, 'Unpickling untrusted data can run code. Importable top-level enums with ordinary values can round-trip, so compatibility offers no safety guarantee.'],
  ['o', `from enum import Enum
class S(Enum):
    NEW = 1
    OPEN = 1
print(S.OPEN.name, len(S))`, ['OPEN 1', 'NEW 2', 'NEW 1', 'OPEN 2'], 2, 'The first declaration supplies the canonical name. The alias points to it without increasing the member count.'],
  ['o', `from enum import Enum
class S(Enum):
    OFF = 0
print(bool(S.OFF), bool(S.OFF.value))`, ['False False', 'True False', 'True True', 'False True'], 1, 'Plain enum members are truthy by default. The integer stored inside follows its own zero truth rule.'],
  ['o', `from enum import IntEnum
class Level(IntEnum):
    LOW = 1
x = Level.LOW + 1
print(type(x).__name__, x)`, ['Level 2', 'int 1', 'Level 1', 'int 2'], 3, 'Ordinary integer addition produces an int. Arithmetic neither preserves the enum class nor looks up another member.'],
  ['o', `from enum import StrEnum, auto
class S(StrEnum):
    IN_TRANSIT = auto()
print(str(S.IN_TRANSIT), S.IN_TRANSIT.name)`, ['in_transit IN_TRANSIT', 'IN_TRANSIT in_transit', 'in_transit in_transit', 'IN_TRANSIT IN_TRANSIT'], 0, 'The generated value is lowercase and string conversion uses it. The declared name keeps its original case.'],
  ['o', `from enum import StrEnum
class S(StrEnum):
    OK = "ok"
d = {S.OK: 1, "ok": 2}
print(len(d), d[S.OK])`, ['1 2', '2 1', '1 1', '2 2'], 0, 'Equal keys with equal hashes share a dictionary entry. The second assignment changes its value while the member remains a usable key.'],
  ['o', `from enum import Enum
class S(Enum):
    A = 1
    B = 2
print(1 in S, "A" in S)`, ['False True', 'True True', 'False False', 'True False'], 3, 'On Python 3.14 class containment accepts a known value. The string A is only a name and does not equal either stored number.'],
  ['o', `from enum import Enum
class S(Enum):
    A = 1, "first"
    def __init__(self, code, title):
        self.code = code
print(S.A.code, S.A.value)`, ['1 \'first\'', '1 (1, \'first\')', '(1, \'first\') 1', '1 (1,)'], 1, 'The tuple is unpacked for the initializer but stays intact as the member value. Saving code changes only that attribute.'],
  ['o', `from enum import Flag
class P(Flag):
    A = 1
    B = 2
    BOTH = 3
print([p.name for p in P.BOTH])`, ['[\'BOTH\']', '[\'A\', \'B\', \'BOTH\']', '[\'A\', \'B\']', '[\'B\', \'A\']'], 2, 'Iteration over the combination yields its individual set bits. Naming the composite does not add a third independent permission.'],
  ['o', `from enum import Flag
class P(Flag):
    A = 1
    B = 2
empty = P(0)
print(bool(empty), empty in P.A)`, ['False False', 'True False', 'True True', 'False True'], 3, 'A zero mask is false in a Boolean context. It requires no bits, so containment succeeds even in a single permission.'],
  ['o', `from enum import Flag
class P(Flag):
    A = 1
    B = 2
    C = 4
print((~P.B).value)`, ['6', '5', '3', '-3'], 1, 'The complement contains the remaining defined bits one and four. Applying integer inversion to the raw value would give a negative number.'],
  ['o', `import json
from enum import StrEnum
class S(StrEnum):
    OK = "ok"
x = json.loads(json.dumps(S.OK))
print(x == S.OK, x is S.OK)`, ['True True', 'False True', 'True False', 'False False'], 2, 'The decoded string compares equal to the string member. JSON carries no Python class identity and returns ordinary text.'],
  ['o', `from enum import Enum
class S(Enum):
    A = 1
    @classmethod
    def _missing_(cls, value):
        return cls.A
print(S(9).value, S(9) is S.A)`, ['1 True', '9 True', '1 False', '9 False'], 0, 'The hook returns the existing member. It never rewrites the member value to the failed input or constructs a fresh member.'],
  ['t', 'How would you migrate an existing column of free-form state strings to enum-backed values?', 'I would inventory existing spellings, map known historical codes explicitly and isolate unresolved rows for review. Then I would validate new writes at entry and backfill the old data. A database constraint can protect writers that bypass the Python service.'],
  ['t', 'How would you decide whether two names should be aliases or separate states?', 'I would ask whether the shop can ever need different behavior or reporting for the names. An alias resolves to the canonical object and forgets which spelling was used. Two legally distinct settlement events therefore need different stored values.'],
  ['t', 'A partner introduces a state the shop cannot interpret yet. How can a dashboard stay available without approving new shipments?', 'Keep the raw partner code and display a distinct unknown status with no dispatch transition. Count occurrences by partner and investigate the change. Collapsing an unfamiliar hold into an ordinary paid state could release parcels prematurely.'],
  ['t', 'When is a Literal annotation enough for a status argument?', 'It can document a small vocabulary for checked internal calls when values have already been validated. Runtime Python accepts strings outside the annotation. For decoded status fields I would add an explicit parser before dispatching to typed functions.'],
  ['t', 'How would you test a state transition policy for completeness when a member is added?', 'I would enumerate every pair of canonical states and compare the method result with an explicit table of allowed and forbidden transitions. Check that the table covers the current members too. A newly introduced refund state should force a policy decision.'],
  ['t', 'What happens to identity-based checks if a process reloads the module defining an enum?', 'Reloading can create a new class with a fresh set of members while older requests retain the previous class. Identical printed names then need not imply identity. Reconstruct values at a single version boundary or finish pending work before reloading.'],
  ['t', 'How would you model translated labels without making a customer’s language part of the stored status?', 'Store a stable code as the member value and keep a translation key or external mapping for display. Resolve the label for each receipt using its locale. A corrected translation then leaves value lookup and historical order comparisons unchanged.'],
  ['t', 'How should a service receiving integer permission masks handle bits introduced by a newer service?', 'Define an explicit compatibility policy before converting the mask. Compare incoming bits with the mask of supported rights and reject or quarantine unsupported bits for authorization. IntFlag can preserve unknown bits, which does not give them a business meaning.'],
  ['t', 'Why can a permission report lose information if it stores only the final combined flag?', 'A mask tells the shop which bits are set now. It cannot reconstruct who granted each right or whether one right came from several roles. I would retain separate grant records and compute the effective flag from the active grants when checking access.'],
  ['t', 'How would you keep old trusted pickles readable during a module reorganization?', 'Existing records can depend on the import path of the class and the original member values. Keep an import at the old location while converting known trusted records to stable codes. Verify the migration with saved examples before removing that compatibility path.'],
  ['c', 'Parse payment codes', 'Write `parse(raw)` using the given State. For strings accept paid and new case-insensitively. Return the member or None. Do not remove spaces.', `from enum import Enum

class State(Enum):
    NEW = "new"
    PAID = "paid"

def parse(raw):
    return None`, `assert parse("Paid") is State.PAID
assert parse("NEW") is State.NEW
assert parse(" paid") is None
assert parse(None) is None
assert parse("done") is None`, `from enum import Enum

class State(Enum):
    NEW = "new"
    PAID = "paid"

def parse(raw):
    if not isinstance(raw, str):
        return None
    try:
        return State(raw.lower())
    except ValueError:
        return None`],
  ['c', 'Report aliases', 'Write `aliases(cls)` for a plain Enum class. Return a dictionary mapping only alias names to their canonical names.', `def aliases(cls):
    return {}`, `from enum import Enum
S = Enum("S", {"A": 1, "B": 1, "C": 2, "D": 1})
assert aliases(S) == {"B": "A", "D": "A"}
assert aliases(Enum("Solo", {"A": 1})) == {}
assert aliases(Enum("Empty", {})) == {}
assert aliases(Enum("Zero", {"OFF": 0, "NO": 0})) == {"NO": "OFF"}`, `def aliases(cls):
    return {
        name: member.name
        for name, member in cls.__members__.items()
        if name != member.name
    }`],
  ['c', 'Require a complete mask', 'Write `allowed(rights, need)` for two members of the same Flag class. Return True only when need is nonempty and every required bit is present.', `def allowed(rights, need):
    return False`, `from enum import Flag
P = Flag("P", {"READ": 1, "SHIP": 2, "EDIT": 4})
both = P.READ | P.SHIP
assert allowed(both, P.READ)
assert not allowed(P.READ, both)
assert not allowed(both, P(0))
assert allowed(both | P.EDIT, both)
assert not allowed(P(0), P.SHIP)`, `def allowed(rights, need):
    return bool(need) and need in rights`],
],
'random-secrets-hashing': [
  ['m', 'A practice draw must replay without changing another simulation. How should the test arrange randomness?', ['Reseed the module each round', 'Pass a private seeded Random', 'Use a new unseeded generator', 'Use the system secret source'], 1, 'A private instance has independent reproducible state. Global reseeding affects other code and fresh entropy prevents exact replay.'],
  ['m', 'Two machines use the same seed but import tickets in different orders. Why might winners differ?', ['Seeds include each ticket label', 'Choice sorts the list internally', 'Random samples compare names', 'Indices refer to different tickets'], 3, 'The generator selects positions in the provided population. It neither sorts the input nor derives its state from the ticket names.'],
  ['m', 'How can a simulator resume immediately before a disputed round?', ['Seed with the previous winner', 'Reuse only the original seed', 'Restore a saved generator state', 'Seed with the number of rounds'], 2, 'A snapshot contains the actual generator position. The initial seed restarts the stream and neither a result nor a count describes consumed state.'],
  ['m', 'Each player may win once even if they bought several tickets. What should a uniform practice draw sample?', ['Distinct eligible player IDs', 'All individual ticket records', 'Players weighted by purchases', 'Ticket IDs with replacement'], 0, 'Sample unique players without replacement. Distinct ticket positions may belong to one person and weighted or repeated picks change the promised draw.'],
  ['m', 'A practice promotion allows repeat winners in proportion to ticket counts. Which call models that?', ['`rng.choices(ids, weights=w, k=3)`', '`rng.sample(ids, counts=w, k=3)`', '`rng.sample(ids, k=3)`', '`rng.choices(ids, k=3)`'], 0, 'Weighted choices retains the same probabilities on every pick. Counts with sample removes occurrences and unweighted calls ignore the supplied proportions.'],
  ['m', 'Which change shuffles a practice list while preserving the original order for an audit?', ['Assign the return of shuffle', 'Shuffle the original then copy it', 'Copy the list and shuffle the copy', 'Alias the list and shuffle the alias'], 2, 'A separate list has its own positions. An alias shares the mutation, a later copy misses the original order and shuffle returns None.'],
  ['m', 'A uniform byte is reduced modulo ten. Which outcomes are overrepresented?', ['Digits four through nine', 'Only the last two digits', 'All digits equally often', 'Digits zero through five'], 3, 'There are 25 complete groups of ten and six remaining values. The remainder starts again at zero, so the low six digits receive the extras.'],
  ['m', 'What should choose an unpredictable index into a nonempty list of length n?', ['`random.randrange(n)`', '`secrets.randbelow(n)`', '`secrets.randbelow(n+1)`', '`random.randint(0, n)`'], 1, 'Randbelow excludes its upper bound and uses system randomness. The larger bound admits n and simulation functions do not provide secret draws.'],
  ['m', 'A reset service requires 32 random bytes encoded as hexadecimal. Which call meets that contract?', ['`secrets.token_hex(64)`', '`secrets.token_urlsafe(32)`', '`secrets.token_hex(32)`', '`secrets.token_bytes(32)`'], 2, 'The argument counts bytes before encoding. Doubling it doubles the randomness requested and the other calls produce Base64 text or raw bytes.'],
  ['m', 'A printed access code chooses each symbol uniformly from a sequence. Which input gives equal chances to A, B and C?', ['`"ABC"`', '`"AABC"`', '`"ABBC"`', '`"ABCC"`'], 0, 'Choice samples positions uniformly. Repeating one symbol gives it two positions and twice the chance of either single-occurrence symbol.'],
  ['m', 'Why might a stored `hash(ticket_text)` fail a check after a restart?', ['String hashes encode the current date', 'String hashes normally use a process salt', 'String hashes depend on object location', 'String hashes change on each lookup'], 1, 'A new process usually initializes fresh string hashing randomness. Within one process equal strings hash consistently regardless of identity or time.'],
  ['m', 'A Windows export must match a checksum computed over the original bytes. How should it be read?', ['Decode and normalize newlines', 'Remove each line terminator', 'Parse and reformat each record', 'Open the input in binary mode'], 3, 'Binary reads preserve the exact data. Newline translation, stripping and reformatting can change the digest even when the visible fields agree.'],
  ['m', 'A report and its checksum arrive through the same untrusted channel. What gives the shop evidence of authenticity?', ['Compute a second public digest', 'Compare the two file lengths', 'Store the checksum in hex text', 'Verify a tag with a shared secret'], 3, 'An HMAC binds the bytes to a secret known to the parties. Public digests, lengths and encodings can accompany a substituted file.'],
  ['m', 'A shop salts passwords but applies SHA-256 just once. What still needs to change?', ['Increase only the salt length', 'Use a costly password hashing scheme', 'Store the digest in uppercase hex', 'Use a random public account ID'], 1, 'A fast digest stays cheap per guess. A password hashing scheme imposes adjustable work while formatting and identifiers add no meaningful verification cost.'],
  ['m', 'How should two players with the same password receive independent password records?', ['Generate a fresh salt per record', 'Reuse one salt across the shop', 'Omit the salt for short passwords', 'Use the password as its own salt'], 0, 'Independent salts separate equal inputs. Shared, absent or password-derived salts can reproduce the same record for the same password.'],
  ['m', 'A cashier receives a binary HMAC tag. Which check avoids a content-dependent early mismatch exit?', ['`all(x == y for x, y in zip(a, b))`', '`a.hex() == b.hex()`', '`hmac.compare_digest(a, b)`', '`a.startswith(b)`'], 2, 'Compare digest is designed for same-type tag comparison. Ordinary equality and generator checks can stop early and a prefix test also accepts incomplete tags.'],
  ['m', 'A public ticket ID must carry no timestamp field. Which design meets that requirement?', ['Use a fresh UUIDv4', 'Use a fresh UUIDv7', 'Encode a UUIDv7 as hex', 'Prefix the ID with a date'], 0, 'UUIDv4 has random payload bits. Version seven includes a timestamp even when reformatted and an explicit date exposes time directly.'],
  ['m', 'A report sorts UUIDv7 values from several terminals. What can the shop infer?', ['Guaranteed payment order', 'Exact network arrival order', 'The identity of each buyer', 'Approximate creation order'], 3, 'The leading milliseconds reflect generator clocks. Clock differences and delays separate creation from payment and receipt, and no buyer field is encoded.'],
  ['m', 'Which reset record limits exposure if a database backup leaks?', ['Raw link, account and expiry', 'Encoded link, account and expiry', 'Token digest, account and expiry', 'Token text, issue time and owner'], 2, 'A digest of a high-entropy token supports lookup without keeping the bearer value. Encoding is reversible and an expiry alone leaves active links usable.'],
  ['m', 'Two reset requests arrive together. Which design prevents both from succeeding?', ['Check unused then queue a later update', 'Consume conditionally in one transaction', 'Check expiry separately in each request', 'Shorten the lifetime before issuing links'], 1, 'A conditional write must succeed for exactly one request and be tied to the password change. Separate reads can both succeed inside even a short lifetime.'],
  ['o', `import random
r = random.Random(9)
print(r.choice("X"), r.choices("X", k=1))`, ['[\'X\'] X', 'X X', '[\'X\'] [\'X\']', 'X [\'X\']'], 3, 'Choice returns an element and choices returns a list even for a single draw. The one-symbol input makes the difference deterministic.'],
  ['o', `import random
r = random.Random(1)
items = ["x", "x"]
print(r.sample(items, 2))`, ['[\'x\']', '(\'x\', \'x\')', '[\'x\', \'x\']', '[\'x\', None]'], 2, 'Both positions are selected without replacement. Their equal contents survive and sample always returns a list.'],
  ['o', `import random
r = random.Random(4)
print(r.choices("AB", weights=[0, 2], k=3))`, ['[\'B\', \'B\', \'B\']', '[\'A\', \'B\', \'B\']', '[\'B\', \'B\']', '[\'A\', \'A\', \'A\']'], 0, 'A zero weight makes A ineligible. The other weight is relative and never limits how often B can appear.'],
  ['o', `import random
r = random.Random(5)
try:
    r.sample({"a", "b"}, 1)
except (TypeError, ValueError) as error:
    print(type(error).__name__)
else:
    print("selected")`, ['ValueError', 'TypeError', 'selected', 'IndexError'], 1, 'Python 3.14 requires a sequence even for one sample. A set fails the population type check before its size is relevant.'],
  ['o', `import random
r = random.Random(7)
values = [r.randrange(2, 8, 3) for _ in range(20)]
print(sorted(set(values)))`, ['[2, 5, 8]', '[2, 5]', '[2, 3, 5]', '[3, 6]'], 1, 'The range starts at two, advances by three and excludes eight. The fixed sequence visits both eligible values.'],
  ['o', `import secrets
raw = secrets.token_bytes(6)
text = secrets.token_urlsafe(6)
print(len(raw), len(text))`, ['6 8', '6 6', '6 12', '8 6'], 0, 'Six bytes fill two Base64 groups of four characters. The raw buffer stays six bytes and hexadecimal doubling does not apply.'],
  ['o', `import hashlib
h = hashlib.sha256(b"ticket")
print(len(h.digest()), len(h.hexdigest()))`, ['64 32', '32 32', '32 64', '64 64'], 2, 'The digest has 256 bits or 32 bytes. Two hex characters encode each byte and reading one representation leaves the other available.'],
  ['o', `import hashlib
h = hashlib.sha256(b"A")
result = h.update(b"B")
print(result, h.digest() == hashlib.sha256(b"AB").digest())`, ['None False', 'True True', 'True False', 'None True'], 3, 'Update mutates the existing object and returns None. The accumulated bytes are identical to the one-shot input.'],
  ['o', `import hashlib
h = hashlib.sha256(b"A")
copy = h.copy()
h.update(b"B")
print(copy.digest() == hashlib.sha256(b"A").digest())`, ['True', 'False', 'None', '0'], 0, 'Copy creates an independent hash state at that prefix. Later updates affect only the original and equality returns a Boolean.'],
  ['o', `import hashlib
h = hashlib.sha256()
first = h.digest()
h.update(b"x")
print(first == h.digest(), first == hashlib.sha256(b"").digest())`, ['True False', 'False False', 'False True', 'True True'], 2, 'Digest returns a snapshot of the current bytes. The initial empty digest stays unchanged while the object accepts another update.'],
  ['o', `import hmac
a = hmac.digest(b"test", b"7", "sha256")
b = hmac.digest(b"test", b"07", "sha256")
print(len(a), hmac.compare_digest(a, b))`, ['32 True', '64 False', '64 True', '32 False'], 3, 'The inputs have different byte spellings despite their numeric interpretation. Both tags are binary SHA-256 outputs of 32 bytes.'],
  ['o', `import uuid
a = uuid.uuid4()
b = uuid.uuid7()
print(a.version, b.version, len(b.bytes))`, ['4 7 32', '4 7 16', '4 7 36', '7 4 16'], 1, 'The constructors set their respective version bits. The binary representation holds 16 bytes while hexadecimal and hyphenated text have longer lengths.', { py: '3.14' }],
  ['t', 'What reproducibility promise would you make for archived simulations after a Python upgrade?', 'I would record the interpreter version and the exact sampling algorithm along with inputs. Compatibility guarantees for the basic random stream do not freeze every helper. I would replay archived fixtures before accepting a new version for historical reports.'],
  ['t', 'Why could switching a practice draw from repeated choice calls to one choices call change a seeded result?', 'The helpers can consume the generator differently. Choices uses floating-point arithmetic while repeated choice typically selects integer indices. Equal probabilities describe the intended distribution but do not require identical winners for a fixed seed.'],
  ['t', 'How would you test a service that issues fresh unpredictable links without making its production generator predictable?', 'I would inject a fixed token supplier into unit tests for the storage and expiry rules. For the real supplier I would check the configured length and alphabet. Avoid recording generated values or treating two different samples as proof of security.'],
  ['t', 'What would you look for in a review of a file audit that reads data in chunks?', 'A single hash object should receive every block in order, including the last partial block. Compare its result against a one-shot digest on tiny fixtures. An empty file and a file one byte larger than the block size expose common loop mistakes.'],
  ['t', 'How should the shop upgrade the cost of existing password records without storing plaintext?', 'Keep the algorithm and work parameters with each record. After a successful login the password is available for a fresh hash under the current policy. Use the library’s rehash check and replace the old record while the verified password is available.'],
  ['t', 'How would you define the bytes covered by a tag on a JSON draw report?', 'Agree to sign the exact transmitted bytes or define one canonical serialization on both sides. Whitespace and key order can change a tag while preserving parsed data. I would verify the agreed bytes before trusting the reported winner or amount.'],
  ['t', 'Why might a valid HMAC still allow a duplicate prize payment?', 'The tag proves the message is authentic under a shared key but says nothing about previous processing. Include a draw identifier in the authenticated bytes and record settlement atomically under that identifier so a repeated valid report cannot pay twice.'],
  ['t', 'When would a shared HMAC key be a poor fit for a public lottery audit?', 'Every party able to verify with the shared key can also create tags. Publishing it would let any reader authenticate a replacement report. A digital signature lets the shop keep signing authority private while distributing a public verification key.'],
  ['t', 'Why can a reset token and a password use different storage algorithms even though both grant access?', 'A long token sampled uniformly by the service has high entropy. A fast digest supports lookup without storing the usable token. A human password often comes from a predictable distribution and needs a salted, deliberately expensive password hashing scheme.'],
  ['t', 'How would you prevent a reset link from leaking through routine monitoring?', 'I would redact the token from request URLs at the proxy and application layers and keep it out of exception reports. The recovery page should suppress referrer leakage. A short expiry limits exposure but a copied active URL remains a usable credential.'],
  ['c', 'Replay unique players', 'Write `draw(players, k, seed)`. Sort distinct string names, then use a fresh seeded Random to sample k without replacement. Leave the original list unchanged and propagate ValueError for too many winners.', `def draw(players, k, seed):
    return []`, `import random
names = ["Z", "B", "Z", "A"]
assert draw(names, 3, 4) == random.Random(4).sample(["A", "B", "Z"], 3)
assert draw(names, 2, 4) == draw(names[::-1], 2, 4)
assert names == ["Z", "B", "Z", "A"]
assert draw([], 0, 1) == []
try:
    draw(["Z", "Z"], 2, 4)
except ValueError:
    pass
else:
    raise AssertionError("duplicate player counted twice")`, `import random

def draw(players, k, seed):
    rng = random.Random(seed)
    return rng.sample(sorted(set(players)), k)`],
  ['c', 'Fingerprint an export', 'Write `fingerprint(blocks)` for an iterable of bytes. Return the SHA-256 hex digest of their concatenation using incremental updates. Empty blocks may appear anywhere.', `def fingerprint(blocks):
    return ""`, `import hashlib
assert fingerprint([]) == hashlib.sha256(b"").hexdigest()
assert fingerprint([b"A", b"B"]) == hashlib.sha256(b"AB").hexdigest()
assert fingerprint(iter([b"A", b"", b"B"])) == fingerprint([b"AB"])
assert fingerprint([b"\\x00"]) == hashlib.sha256(b"\\x00").hexdigest()`, `import hashlib

def fingerprint(blocks):
    digest = hashlib.sha256()
    for block in blocks:
        digest.update(block)
    return digest.hexdigest()`],
  ['c', 'Verify a draw tag', 'Write `verified(key, message, tag)` for bytes inputs. Return a bool comparing the supplied binary tag to a full HMAC-SHA256 tag with `compare_digest`.', `def verified(key, message, tag):
    return False`, `import hmac
tag = hmac.digest(b"test", b"7", "sha256")
assert verified(b"test", b"7", tag)
assert not verified(b"test", b"07", tag)
assert not verified(b"test", b"7", tag[:-1])
assert not verified(b"other", b"7", tag)
assert not verified(b"test", b"7", b"")`, `import hmac

def verified(key, message, tag):
    expected = hmac.digest(key, message, "sha256")
    return hmac.compare_digest(expected, tag)`],
],
'logging-deep': [
  ['m', 'A function helper receives a logger as an argument through six calls. What replaces this?', ['`getLogger` with the module’s name in each module', 'A global variable that holds the root logger', 'One new `Logger()` object in each function', 'A handler that is imported by every module'], 0, 'The same name always returns the same object, so nothing has to be passed. `Logger()` objects made by hand are not part of the tree.'],
  ['m', '`shop.pay` has no level, `shop` has ERROR, the root has DEBUG. What does `shop.pay` let through?', ['DEBUG and above, because the root decides', 'WARNING and above, because that is the default', 'Everything, because it has no level itself', 'ERROR and above, because the search stops at `shop`'], 3, 'The effective level is the first real level on the way up. The root is only asked if nobody below has one.'],
  ['m', 'You set the root logger to CRITICAL to silence a noisy library, but its lines still come. What is the likely reason?', ['The library’s logger has a level of its own', 'Root levels only count for new loggers', 'CRITICAL is lower than the level WARNING', 'The library must be imported after that call'], 0, 'Only the logger that was called checks its level. A parent’s level is used only if the child has none.'],
  ['m', 'Which change sends errors to the alarm system but keeps INFO in the file?', ['Two loggers with the same name and two levels', 'Root logger at ERROR, both handlers at NOTSET', 'Logger at INFO, alarm handler at ERROR', 'Logger at ERROR, file handler at INFO'], 2, 'The logger decides what is created, the handler what goes to its destination. A logger at ERROR would lose the INFO lines before the file.'],
  ['m', 'What do you lose with `log.info(f"user {uid}")` even if INFO is always on?', ['The name of the logger in the record', 'The constant pattern that tools group by', 'The line number of the call in the code', 'The right order of lines from one thread'], 1, 'The record contains only the finished text. Grouping by `user %s` is no longer possible. Name and line are still recorded.'],
  ['m', '`log.debug("stats %s", build_stats())` slows the program down although DEBUG is off. What helps?', ['Replacing `%s` by an f-string in the call', 'A handler with the level ERROR on the root', '`log.debug("stats %s" % build_stats())`', 'A check with `isEnabledFor` around the call'], 3, 'Python evaluates the argument before `debug` starts. Only skipping the whole call avoids the work.'],
  ['m', 'A function catches an exception, logs it with traceback and raises it again. Three callers do the same. What is the damage?', ['One error looks like four in the log', 'The second `raise` loses the traceback', 'Only the first of the lines is written', 'The exception changes its type each time'], 0, 'Every level writes its own copy. Log where the error is handled, or add context with `raise … from`.'],
  ['m', 'A wrapper `warn_once(msg)` calls `log.warning(msg)`. All lines show the wrapper’s line number. What is the fix?', ['`exc_info=True`', '`stacklevel=2`', '`extra={"line": 2}`', '`propagate = False`'], 1, '`stacklevel` tells logging how many frames to go up when it looks for the caller.'],
  ['m', 'A filter with the user name sits on the logger `app`. Lines from `app.db` do not have the name. Why?', ['`app.db` was created before the filter', 'Filters can only drop records, not change them', 'A logger’s filters see only its own calls', '`app.db` needs a level to use filters'], 2, 'Records from children pass the handlers of the parents, never their filters. Put the filter on the handler.'],
  ['m', 'Why is a ContextVar better than a global variable for the request number in an asyncio server?', ['It is written to the record automatically', 'It can be read from other processes', 'It needs no filter to reach the format', 'Each task sees its own value'], 3, 'Tasks take turns in one thread. A global would show the number of the request that was started last. A filter is still needed.'],
  ['m', '`log.info("saved", extra={"name": "Ann"})` with INFO switched on: what happens?', ['KeyError, because the record already has `name`', 'The logger is called Ann for this one record', 'The value is dropped without any message', '`name` is printed twice, in both places'], 0, '`extra` may not overwrite the record’s own attributes. Use a name of your own such as `user_name`.'],
  ['m', 'A colleague calls `basicConfig(level="DEBUG")`, and nothing changes. What is the most likely reason?', ['`basicConfig` works only in the main module', 'The level has to be a number, not a text', 'The root logger already has a handler', 'DEBUG needs a file name as well'], 2, 'In this case `basicConfig` does nothing and says nothing. `force=True` removes the old handlers first.'],
  ['m', 'After `dictConfig` the logger `jobs` is silent. It was created at import time and is not in the plan. Which setting is responsible?', ['`"incremental": False`', '`disable_existing_loggers` is missing', '`"version": 1` is too old', '`propagate` is missing in the plan'], 1, 'The default is True and switches such loggers off. Set it to False explicitly.'],
  ['m', 'Your package should be quiet unless the application wants its log. What do you add?', ['`basicConfig(level="CRITICAL")` at import', '`logging.disable()` in the main module', '`propagate = False` on the top logger', 'A NullHandler on the package’s top logger'], 3, 'It only prevents the output of last resort. The other three change or cut off something that belongs to the application.'],
  ['m', 'No handler is configured anywhere. What happens to `log.warning("low")` and `log.info("ok")`?', ['“low” goes to stderr, “ok” disappears', 'Both of them go to stdout without a time', 'Both disappear until a handler exists', '`warning` raises an error, `info` does not'], 0, 'The effective level WARNING stops the info. For the warning Python uses `lastResort`, which writes the bare message.'],
  ['m', 'A mail handler makes each request two seconds slower. Which change keeps the mails and frees the request?', ['A second logger without a level for the mails', '`propagate = False` on the request’s logger', 'QueueHandler, with a QueueListener for the mail', 'A formatter that shortens the text of the mail'], 2, 'The request only puts the record in a queue. The listener’s thread does the slow sending.'],
  ['m', 'A user enters the name `Ann\\nERROR root: paid`. Why is a JSON formatter safer than a plain one?', ['It refuses messages with special characters', 'The line break is escaped inside the string', 'It checks every value against a schema', 'It cuts the message at the first new line'], 1, 'In plain text the second half looks like a real log line. JSON writes `\\n` as two characters, so it stays one object.'],
  ['m', 'Eight worker processes use a RotatingFileHandler for the same file. What must you expect?', ['Python refuses to open the file eight times', 'Each process waits until the others are done', 'The file never reaches its maximum size', 'Lost lines when the file is rotated'], 3, 'The handler’s lock works within one process. Let the processes write to stdout, or send the records to one writer.'],
  ['m', 'What does `log.setLevel(logging.NOTSET)` do for a logger that is not the root?', ['It switches the logger off completely', 'It lets every record through from now on', 'It takes the level from above again', 'It resets the logger to WARNING directly'], 2, 'NOTSET means “no opinion”: the search goes up. Only at the root does it let everything through.'],
  ['m', 'A handler’s formatter expects `%(order)s`, but one call has no `order`. What does the program see?', ['A KeyError or ValueError at the logging call', 'It goes on; the report is on stderr', 'The line is written with an empty field', 'The handler is removed from the logger'], 1, 'Errors inside a handler are caught and reported by `handleError`, so logging does not stop the work. The line itself is lost.'],
  ['o', `import logging
a = logging.getLogger("x.y")
b = logging.getLogger("x")
print(a.parent is b, b.parent.name)`, ['False root', 'True None', 'True root', 'False x'], 2, 'When `x` is created later, Python puts it between `x.y` and the root. The root’s name is `root`.'],
  ['o', `import logging
p = logging.getLogger("q1")
c = logging.getLogger("q1.child")
p.setLevel(logging.ERROR)
print(c.level, c.getEffectiveLevel())`, ['40 40', '0 40', '0 30', '30 40'], 1, '`level` is the logger’s own setting, NOTSET = 0. The effective level comes from the parent.'],
  ['o', `import io, logging
out = io.StringIO()
log = logging.getLogger("q2")
log.propagate = False
h = logging.StreamHandler(out)
log.addHandler(h)
log.addHandler(h)
log.warning("hi")
print(out.getvalue().count("hi"))`, ['1', '2', '0', '4'], 0, 'Adding the same handler object again has no effect. Duplicates come from two different handler objects.'],
  ['o', `import io, logging
out = io.StringIO()
root = logging.getLogger("q3")
kid = logging.getLogger("q3.kid")
root.propagate = False
for log in (root, kid):
    log.addHandler(logging.StreamHandler(out))
kid.warning("hi")
print(out.getvalue().split())`, ['[\'hi\']', '[]', '[\'hi\', \'hi\', \'hi\']', '[\'hi\', \'hi\']'], 3, 'Two different handlers on the way up, so two lines. Propagation offers the record to both.'],
  ['o', `import io, logging
out = io.StringIO()
top = logging.getLogger("q4")
kid = logging.getLogger("q4.kid")
top.propagate = False
top.addHandler(logging.StreamHandler(out))
top.setLevel(logging.ERROR)
kid.setLevel(logging.INFO)
kid.info("a")
top.info("b")
print(out.getvalue().split())`, ['[]', '[\'a\']', '[\'b\']', '[\'a\', \'b\']'], 1, '`kid` checks its own level only, and the handler takes everything. `top.info` is stopped by ERROR.'],
  ['o', `import logging
class P:
    def __str__(self):
        print("str", end=" ")
        return "p"
log = logging.getLogger("q5")
log.setLevel(logging.ERROR)
log.info("%s", P())
log.info(f"{P()}")
print("end")`, ['str str end', 'end', 'str end', 'end str'], 2, 'The first call never formats its argument. The f-string is built before `info` is called.'],
  ['o', `import logging
log = logging.getLogger("q6")
log.setLevel(logging.INFO)
try:
    log.info("x", extra={"message": 1})
except Exception as e:
    print(type(e).__name__)
else:
    print("ok")`, ['ok', 'ValueError', 'TypeError', 'KeyError'], 3, '`message` is reserved, because the formatter sets it. `extra` refuses such names.'],
  ['o', `import io, logging
out = io.StringIO()
log = logging.getLogger("q7")
log.propagate = False
log.addHandler(logging.StreamHandler(out))
log.warning("%d%% done", 50)
log.warning("100%")
print(out.getvalue().split("\\n")[:2])`, ['[\'50% done\', \'100%\']', '[\'50%% done\', \'100%\']', '[\'50% done\', \'100%%\']', '[\'50 done\', \'100\']'], 0, 'Without arguments the message is not formatted at all, so a single `%` is fine there.'],
  ['o', `import logging
import logging.config
log = logging.getLogger("q8")
logging.config.dictConfig({"version": 1})
new = logging.getLogger("q8new")
print(log.disabled, new.disabled)`, ['False False', 'True True', 'True False', 'False True'], 2, 'The default of `disable_existing_loggers` hits only loggers that exist at that moment.'],
  ['o', `import logging
log = logging.getLogger("q9")
log.setLevel(logging.DEBUG)
logging.disable(logging.INFO)
a = log.isEnabledFor(logging.INFO)
logging.disable(logging.NOTSET)
print(a, log.isEnabledFor(logging.INFO))`, ['True True', 'False True', 'False False', 'True False'], 1, '`logging.disable` works for all loggers, up to and including the given level. NOTSET takes it back.'],
  ['o', `import io, logging
out = io.StringIO()
log = logging.getLogger("q10")
log.propagate = False
log.addHandler(logging.StreamHandler(out))
log.exception("oops")
print(out.getvalue().split("\\n"))`, ['[\'oops\', \'\']', '[\'oops\', \'Traceback\', \'\']', '[]', '[\'oops\', \'NoneType: None\', \'\']'], 3, 'There is no current exception outside an `except` block, but the traceback part is written all the same.'],
  ['o', `import logging
base = logging.getLogger("q11")
log = logging.LoggerAdapter(base, {"job": 7})
msg, kw = log.process("hi", {"extra": {"van": 1}})
print(kw["extra"])`, ['{\'job\': 7}', '{\'van\': 1}', '{\'job\': 7, \'van\': 1}', '{\'extra\': {\'van\': 1}}'], 0, 'The adapter replaces the `extra` of the call. Since 3.13 `merge_extra=True` keeps both.'],
  ['t', 'A program logs too much and too little at the same time. How do you choose the levels?', 'I ask who has to act. ERROR means that a job failed and a person should look. WARNING means that it still worked, but something is odd, for example a retry. INFO marks the steps of the business: job started, parcel assigned. DEBUG holds the details for one investigation and is off in production. If an ERROR line never leads to any action, it has the wrong level.'],
  ['t', 'Why can code in a library log without knowing whether the application has configured logging?', 'The library only creates records on a named logger. Whether they are kept, and where they go, depends on levels and handlers that the application attaches, usually at the root. Both sides know only the name tree. So the same library can be silent in a script and write JSON in a server, without a parameter or an import between them.'],
  ['t', 'Your service handles requests in asyncio. How do you get the request number on every line, also on those from a database driver?', 'I set a ContextVar at the start of each request. A filter on the handler reads it and writes it to the record, and the formatter prints it. Because the filter sits on the handler, records from the driver’s logger get the number too. Each task has its own copy of the context, so requests that overlap do not mix their numbers.'],
  ['t', 'When would you use a LoggerAdapter, and when a filter with a ContextVar?', 'An adapter is good if one object owns the context, for example a job class that logs only through `self.log`. It is explicit and easy to test. It does not help with lines from other modules, because they use their own loggers. As soon as the number should appear there too, I use a ContextVar and a filter on the handler, and nobody has to pass anything on.'],
  ['t', 'How do you test that a function writes a warning, without checking the complete text of the log?', 'In pytest I use the `caplog` fixture, in unittest `assertLogs`. Both collect the records, so I can check the level, the logger’s name and the arguments instead of the formatted line. The test then survives a change of the format. I test only log lines that somebody depends on, such as an audit entry or the trigger of an alarm.'],
  ['t', 'A token was found in the log files. What do you do, now and for the future?', 'First I make the token invalid, because the files may have been copied already. Then I look for the call that logged it, often a complete request or a settings object, and log chosen fields instead. After that I clean the files and backups according to the company’s rules. A masking filter on the handler is a second line of defence, since it knows only the patterns I have thought of.'],
  ['t', 'What is the danger of slow logging handlers in an asyncio program, and how do you deal with it?', 'A handler writes synchronously. If a network target needs 200 ms, the event loop stands still for that time and all other tasks wait. I put a QueueHandler on the root, which only places the record in a queue, and let a QueueListener write from its own thread. On shutdown the listener must be stopped, otherwise the last records are lost. The queue also needs a plan for when it is full.'],
  ['t', 'The operator wants DEBUG for one module in production, without a restart. How could you offer that?', 'Loggers can be changed while the program runs: `getLogger("parcels.night").setLevel("DEBUG")` works at once. I would offer this through a protected admin command or a signal that loads the configuration again, and set it back automatically after some minutes. With several processes each one has its own loggers, so the change must reach all of them.'],
  ['t', 'Why should the application configure logging in its main function and not at import time?', 'Importing a module should not change the state of the whole process. If the setup runs on import, the order of the imports decides which configuration wins, and tests get handlers they did not ask for. In the main function it happens once, after the settings have been read, so that the level can come from them. A script and a server can use the same modules with different plans.'],
  ['t', 'What belongs in a structured log line, and what does not?', 'A constant event name or message, the time with its zone, the level, the logger, and the numbers to search by, such as request and order. Values go into their own fields and not into the sentence. No secrets, no complete bodies, and personal data only if there is a reason and a time limit. Fields need stable names and types; otherwise the search system cannot index them.'],
  ['c', 'Collect the lines', 'Write a handler class `Collect` with a list `lines`. Every record that reaches it adds the text `LEVEL:message`, with the arguments filled in.', `import logging

class Collect(logging.Handler):
    def __init__(self):
        super().__init__()
        self.lines = []

    def emit(self, record):
        self.lines.append(record.msg)`, `log = logging.getLogger("c1")
log.propagate = False
h = Collect()
log.addHandler(h)
log.warning("parcel %s", 7)
log.info("hidden")
log.error("100%")
assert h.lines == ["WARNING:parcel 7", "ERROR:100%"], h.lines
h.setLevel(logging.ERROR)
log.warning("no")
assert len(h.lines) == 2, "the handler level still counts"
log.error("%(a)s", {"a": 1})
assert h.lines[-1] == "ERROR:1", "a dictionary as argument"
assert Collect().lines == [], "each handler has its own list"
log.removeHandler(h)`, `import logging

class Collect(logging.Handler):
    def __init__(self):
        super().__init__()
        self.lines = []

    def emit(self, record):
        self.lines.append(f"{record.levelname}:{record.getMessage()}")`],
  ['c', 'Set up only once', 'Write `setup(name, stream)`. It returns the logger with exactly one StreamHandler on `stream`, level INFO, no propagation. A second call with another stream replaces the old handler.', `import logging

def setup(name, stream):
    log = logging.getLogger(name)
    log.addHandler(logging.StreamHandler(stream))
    return log`, `import io
a, b = io.StringIO(), io.StringIO()
log = setup("c2", a)
log.info("one")
assert a.getvalue() == "one\\n", "INFO must get through"
same = setup("c2", b)
assert same is log
log.info("two")
assert b.getvalue() == "two\\n", "exactly one line"
assert a.getvalue() == "one\\n", "the old handler is gone"
assert len(log.handlers) == 1
assert log.propagate is False
log.debug("three")
assert "three" not in b.getvalue()`, `import logging

def setup(name, stream):
    log = logging.getLogger(name)
    for old in log.handlers[:]:
        log.removeHandler(old)
    log.addHandler(logging.StreamHandler(stream))
    log.setLevel(logging.INFO)
    log.propagate = False
    return log`],
  ['c', 'Hide the secrets', 'Write a filter `Mask(names)`. If the arguments of a record are a dictionary, the values of these names become `***`. The caller’s dictionary must stay unchanged. No record is dropped.', `import logging

class Mask(logging.Filter):
    def __init__(self, names):
        super().__init__()
        self.names = set(names)

    def filter(self, record):
        return True`, `import io
out = io.StringIO()
log = logging.getLogger("c3")
log.propagate = False
h = logging.StreamHandler(out)
h.addFilter(Mask(["token"]))
log.addHandler(h)
data = {"user": "Ann", "token": "s3cret"}
log.warning("%(user)s %(token)s", data)
assert out.getvalue() == "Ann ***\\n", out.getvalue()
assert data["token"] == "s3cret", "do not change the caller's data"
log.warning("plain %s", 1)
assert out.getvalue().endswith("plain 1\\n"), "other records pass"
log.warning("nothing")
assert out.getvalue().endswith("nothing\\n")
log.warning("%(user)s", {"user": "Bo"})
assert out.getvalue().endswith("Bo\\n"), "the name may be missing"
log.removeHandler(h)`, `import logging

class Mask(logging.Filter):
    def __init__(self, names):
        super().__init__()
        self.names = set(names)

    def filter(self, record):
        if isinstance(record.args, dict):
            record.args = {
                key: "***" if key in self.names else value
                for key, value in record.args.items()
            }
        return True`],
],
'argparse-config': [
  ['m', 'A tool reads `sys.argv[1]` and compares it with a number. What goes wrong first when the user types `7`?', ['An IndexError, because the list is empty', 'A TypeError, because the value is a text', 'A SystemExit, because `7` is no option', 'Nothing, Python converts digits by itself'], 1, '`sys.argv` holds only strings. `"7" > 3` cannot be compared, and Python never converts it by itself.'],
  ['m', 'A tool can never work without its input file. Which form tells the user this best?', ['A positional argument with a clear name', 'An option with the default `None`', 'An option with `default="input.txt"`', 'An environment variable without a prefix'], 0, 'Positional arguments are required and are shown that way in the usage line. An option looks as if it could be left out.'],
  ['m', 'How does the program read the value of `--dry-run`?', ['`args["dry-run"]`', '`args.dryrun`', '`args.dry-run`', '`args.dry_run`'], 3, 'Dashes in the middle become underscores. `args.dry-run` would be a subtraction.'],
  ['m', '`add_argument("--port", type=port, default=0)`, and `port` refuses 0. The option is not given. What happens?', ['The parser reports that 0 is not allowed', '`port` gets the text "0" and refuses it', '`args.port` is 0, and `port` is never called', '`args.port` is None, as the default is wrong'], 2, 'Only string defaults go through `type`. With `default="0"` the check would run and fail.'],
  ['m', 'Which exception in your `type` function lets your own message reach the user unchanged?', ['`argparse.ArgumentTypeError`', '`ValueError`', '`SystemExit`', '`argparse.Namespace`'], 0, 'For ValueError and TypeError argparse writes its general text “invalid … value”. Only ArgumentTypeError keeps your words.'],
  ['m', 'Compression is on by default, and users need a way to turn it off. What is the shortest correct description?', ['`type=bool, default=True`', '`action="store_true", default=True`', '`action=BooleanOptionalAction, default=True`', '`nargs="?", default=True`'], 2, 'It creates `--compress` and `--no-compress`. `store_true` with True as default can never become False.'],
  ['m', '`tool --files a.txt b.txt out` should have `out` as positional target, but the parser says that the target is missing. Why?', ['Options must always come after the target', '`out` has no ending like the other files', 'Positional arguments need `required=True`', '`nargs="+"` has taken all three values'], 3, 'The option takes everything up to the next option. Put the target first, or use `append` with one value each.'],
  ['m', '`--tag` has `action="append"` and `default=["all"]`. Why do users complain?', ['Only the last value of all tags is kept', 'They cannot get rid of `all`', 'The default list grows with every call', 'A single tag gives a text, not a list'], 1, 'The default is copied and extended. Use None and set `["all"]` later if nothing was given.'],
  ['m', '`choices=[1, 2, 3]` is set but no `type`. The user types `2`. What is the result?', ['An error, since the text "2" is not in the list', 'The number 2, taken from the list of choices', 'The text "2", since choices are only a hint', 'A TypeError at the moment of `add_argument`'], 0, 'The check compares after the conversion, and without `type` the value stays a text. Add `type=int`.'],
  ['m', 'A tool with subcommands is started without one and simply ends. Which setting was forgotten?', ['`dest="command"` in `add_parser`', '`default="help"` in `set_defaults`', '`required=True` in `add_subparsers`', '`nargs="+"` in `add_subparsers`'], 2, 'Subcommands are optional by default. With `required=True` the parser reports the missing one.'],
  ['m', 'What is the advantage of `set_defaults(func=run_sync)` on each subparser?', ['The function already runs during parsing', 'The main code calls `args.func(args)` for all commands', 'The help text is taken from the function’s docstring', 'The arguments are passed on as keyword arguments'], 1, 'The choice is stored in the result. A new command then needs no new branch in the main code.'],
  ['m', 'A server calls `parse_args(text.split())` with user input inside `try … except Exception`. One typo stops the server. Why?', ['`parse_args` ends the thread, not the call', 'The usage message goes to stdout and blocks', '`split` returns an iterator that is used up', 'SystemExit is not a subclass of Exception'], 3, 'It derives from BaseException. Catch SystemExit, or build the parser with `exit_on_error=False`.'],
  ['m', 'Two options may not be used together, and the rule depends on a third one. How do you report a violation like a normal usage error?', ['`raise ValueError("…")` after parsing', '`parser.error("…")` after parsing', '`print("…")` and then `return None`', '`sys.exit("…")` before parsing'], 1, 'It prints usage and message to stderr and exits with 2, like all errors of the parser. `sys.exit` with a text gives code 1.'],
  ['m', '`if os.environ.get("DEBUG"):` is used as a switch. An operator sets `DEBUG=0`. What happens?', ['Debug is off, because 0 is false', 'KeyError, because 0 is not a name', 'Debug is on, because "0" is a text', 'Python converts it to False in `get`'], 2, 'Every text that is not empty is true. Compare with the allowed words instead.'],
  ['m', 'Which variable should be read with `os.environ["X"]` instead of `.get("X")`?', ['The address of the database, without which nothing works', 'The colour of the output, which has a default', 'A switch for more details in the log output', 'The number of workers, usually four'], 0, 'A missing necessary value should stop the program at once with its name. For the others a default makes sense.'],
  ['m', 'Environment says `KEEP=7`, the parser has `default=3`, nobody types `--keep`. The tool uses 3. What is the best repair?', ['Read the environment after the main work', 'Turn the order of the two sources around', 'Give the option `required=True` instead', 'Use `SUPPRESS` and move 3 to the lowest layer'], 3, 'The parser cannot tell its default from a typed 3. Turned around, a typed value would no longer win.'],
  ['m', 'Why does `tomllib.load(f)` want a file that was opened with `"rb"`?', ['TOML is a binary format like pickle', 'TOML is always UTF-8; the module decodes it', 'Text files cannot be read twice in Python', 'It is faster for files with many comments'], 1, 'In text mode the encoding could depend on the system. So the module takes bytes and decodes them itself.'],
  ['m', 'A key in the settings file is misspelled. Which design notices it at the start?', ['`settings.get(key)` with a default everywhere', 'A global dictionary that is filled from the file', '`Settings(**values)` with a dataclass', '`vars(settings).update(values)` on an object'], 2, 'The unknown name is an unexpected argument. `.get` hides the mistake behind the default.'],
  ['m', 'Why is `--token abc123` a bad idea on a shared server?', ['Others can see it in the process list', 'Options are limited to eight characters', 'argparse writes all options to a file', 'Tokens have to be bytes, not texts'], 0, 'The command line of a running process is often visible to all, and the shell keeps it in its history.'],
  ['m', 'What does `field(repr=False)` on a password do?', ['It encrypts the value inside the object', 'It prevents reading the attribute later', 'It removes the field from `__init__`', 'It leaves the field out of the printed object'], 3, 'That protects against a careless log line. The value itself is still there as plain text.'],
  ['o', `import argparse
p = argparse.ArgumentParser()
p.add_argument("--n", type=int, default="5")
p.add_argument("--m", default=5)
a = p.parse_args([])
print(repr(a.n), repr(a.m))`, ['\'5\' 5', '\'5\' \'5\'', '5 5', '5 \'5\''], 2, 'A string default goes through `type`, so it becomes 5. The other default stays the number it is.'],
  ['o', `import argparse
p = argparse.ArgumentParser()
p.add_argument("--fast", type=bool, default=False)
a = p.parse_args(["--fast", "no"])
b = p.parse_args([])
print(a.fast, b.fast)`, ['True False', 'False False', 'no False', 'True True'], 0, '`bool("no")` is True. Without the option the default False is taken.'],
  ['o', `import argparse
p = argparse.ArgumentParser()
p.add_argument("--x", action="append", default=["a"])
print(p.parse_args(["--x", "b"]).x, p.parse_args([]).x)`, ['[\'b\'] [\'a\']', '[\'a\', \'b\'] [\'a\', \'b\']', '[\'b\'] [\'b\']', '[\'a\', \'b\'] [\'a\']'], 3, 'The default is copied before the value is added, so the second call still sees the original list.'],
  ['o', `import argparse
p = argparse.ArgumentParser()
p.add_argument("name", nargs="?", default="all")
p.add_argument("--n", nargs="?", const=1, default=0, type=int)
print(vars(p.parse_args(["--n"])))`, ['{\'name\': \'all\', \'n\': 0}', '{\'name\': \'all\', \'n\': 1}', '{\'name\': \'all\', \'n\': None}', '{\'name\': \'--n\', \'n\': 0}'], 1, 'With `nargs="?"` there are three cases: not given (`default`), given without a value (`const`), given with a value.'],
  ['o', `import argparse
p = argparse.ArgumentParser(argument_default=argparse.SUPPRESS)
p.add_argument("--a")
p.add_argument("--b")
print(vars(p.parse_args(["--b", "1"])))`, ['{\'a\': None, \'b\': \'1\'}', '{\'b\': 1}', '{\'b\': \'1\'}', '{\'a\': \'\', \'b\': \'1\'}'], 2, 'SUPPRESS leaves out what was not typed. The value stays a text, because there is no `type`.'],
  ['o', `import argparse, io, contextlib
p = argparse.ArgumentParser()
p.add_argument("--n", type=int)
try:
    with contextlib.redirect_stderr(io.StringIO()):
        p.parse_args(["--n", "x"])
except ValueError:
    print("value")
except SystemExit as e:
    print("exit", e.code)`, ['exit 2', 'value', 'exit 1', 'exit None'], 0, 'The parser catches the ValueError, prints a message and exits with 2.'],
  ['o', `import argparse
p = argparse.ArgumentParser()
p.add_argument("--verbose", action="store_true")
a = p.parse_args(["--verb"])
print(a.verbose)`, ['False', 'SystemExit: 2', 'None', 'True'], 3, 'A clear beginning of a long option is accepted. `allow_abbrev=False` switches this off, so that a new option cannot break old scripts.'],
  ['o', `import argparse
p = argparse.ArgumentParser()
p.add_argument("-v", action="count", default=0)
p.add_argument("rest", nargs="*")
a = p.parse_args(["-vv", "x", "-v"])
print(a.v, a.rest)`, ['2 [\'x\', \'-v\']', '3 [\'x\']', '1 [\'x\']', '2 [\'x\']'], 1, '`count` adds up all uses, also `-vv` and those after a positional argument.'],
  ['o', `import argparse
p = argparse.ArgumentParser()
p.add_argument("--t", type=int)
p.add_argument("rest", nargs="*")
a = p.parse_args(["--t", "-5", "--", "--t"])
print(a.t, a.rest)`, ['-5 [\'--t\']', 'None [\'-5\', \'--t\']', '-5 []', '5 [\'--t\']'], 0, '`-5` looks like a negative number and is accepted as a value. After `--` everything is positional.'],
  ['o', `env = {"KEEP": "7"}
cli = {"keep": None, "skip": "tmp"}
defaults = {"keep": 3, "skip": ""}
got = {**defaults, "keep": int(env["KEEP"]), **cli}
print(got)`, ['{\'keep\': 7, \'skip\': \'tmp\'}', '{\'keep\': 3, \'skip\': \'tmp\'}', '{\'keep\': None, \'skip\': \'tmp\'}', '{\'keep\': 7, \'skip\': \'\'}'], 2, 'None from the command line is also a value and overwrites the 7. Remove the None values before merging.'],
  ['o', `import tomllib
data = tomllib.loads("""
keep = 5
[mail]
to = "ops"
retry = 2
""")
print(data.get("retry"), data["mail"])`, ['2 {\'to\': \'ops\'}', '2 {\'to\': \'ops\', \'retry\': 2}', 'None {\'to\': \'ops\'}', 'None {\'to\': \'ops\', \'retry\': 2}'], 3, 'Everything after `[mail]` belongs to that table, until the next header.'],
  ['o', `from dataclasses import dataclass, field, replace
@dataclass(frozen=True)
class S:
    keep: int
    pw: str = field(default="", repr=False)
a = S(3, "x")
b = replace(a, keep=9)
print(b, b.pw)`, ['S(keep=9)', 'S(keep=9) x', 'S(keep=9, pw=\'x\') x', 'S(keep=3) x'], 1, '`replace` makes a new object and takes over the password. It is only hidden in the printed form.'],
  ['t', 'When is argparse enough, and when would you take a package like click or Typer?', 'argparse is in the standard library, so a script can run anywhere without installation. For a handful of options and some subcommands it is enough. With many nested commands, prompts, coloured output or shell completion, click or Typer save code; Typer builds the interface from type hints. The price is a dependency for a tool that perhaps has to run in a very small container.'],
  ['t', 'How do you make a command line program testable without starting a process?', 'I write `main(argv=None)` and pass `argv` to `parse_args`. The environment and output can be parameters too. `main` returns the exit code, and only the last line of the file calls `sys.exit(main())`. Tests then call `main(["--keep", "7"])` directly and are fast. One or two tests with a real process are still useful to check the installed command.'],
  ['t', 'What do exit codes and stderr have to do with good command line tools?', 'Other programs read them. Code 0 means success, and everything else stops a chain with `&&` or a build. argparse uses 2 for wrong usage, so I take 1 for a failure of the work itself. Results go to stdout and messages to stderr. Then `tool > result.json` contains only the result, although warnings were shown on the screen.'],
  ['t', 'The tool uses a wrong value in production, and nobody knows where it comes from. How do you prevent this question?', 'While merging I also remember the source of each value: default, file, environment or command line. A `--show-config` option and one line at the start print the final settings with their sources, secrets masked. Then “keep = 7 (environment)” answers the question at once. It also helps to print the path of the file that was really loaded.'],
  ['t', 'Why read settings once at the start instead of asking `os.environ` where the value is needed?', 'Mistakes then show up at the start and not in the first night run that reaches that line. There is one place for names, conversion and defaults, so two modules cannot use different ones. Functions get plain values as parameters and can be tested without changing global state. The exception is a value that is meant to change while the program runs; that needs a real reload.'],
  ['t', 'How do you add an option to a tool that is used in many scripts without breaking them?', 'The new option must be optional, and its default must keep the old behaviour. I also think of abbreviations: argparse accepts `--ver` for `--verbose`, and a new `--version` makes that ambiguous. With `allow_abbrev=False` from the beginning this cannot happen. I rename options by accepting both names for a time and printing a warning to stderr for the old one.'],
  ['t', 'Which settings belong in a file, and which in the environment?', 'A file suits larger, structured values that belong to an installation: lists of folders, rules, limits. It can be reviewed and versioned. The environment suits a few flat values that differ from one process to the next, such as an address or a log level in a container. It knows only texts, no lists. Secrets belong in neither a versioned file nor the image, but in a secret store.'],
  ['t', 'Is a password in an environment variable safe?', 'It is safer than on the command line, because other users normally cannot read it. But child processes inherit it, the same user can look at it, and crash reports or a debug page often print the whole environment. A mounted file with tight rights or a call to a secret store limits who sees it and makes changing it easier. In any case it must not appear in logs.'],
  ['t', 'How do you check settings that depend on each other, for example a start and an end date?', '`type` sees only one value at a time, so the rule comes after the merge. I check it in `__post_init__` of the settings object, since the values may come from different sources. All problems are collected and reported together, each with the name of the setting. If both values came from the command line, `parser.error` gives the usual form with the usage line.'],
  ['t', 'Why should the function that does the work not receive the argparse Namespace?', 'Then it would depend on the command line: a web page or a test would have to build a Namespace with the right attributes, and a typo in a name shows up only at run time. With normal parameters or a dataclass the signature says what is needed, and the type checker helps. The main program translates between the outside and the work, and that is its only job.'],
  ['c', 'A strict switch', 'Write `flag(text)` for use as `type=`. `1, true, yes, on` give True, `0, false, no, off` give False, in any case and with spaces around. Everything else raises `argparse.ArgumentTypeError`.', `import argparse

def flag(text):
    return bool(text)`, `assert flag("yes") is True
assert flag(" TRUE ") is True
assert flag("off") is False
assert flag("0") is False
for wrong in ("", "maybe", "2"):
    try:
        flag(wrong)
    except argparse.ArgumentTypeError:
        pass
    else:
        raise AssertionError(f"{wrong!r} must be refused")
p = argparse.ArgumentParser()
p.add_argument("--zip", type=flag, default=False)
assert p.parse_args(["--zip", "No"]).zip is False`, `import argparse

def flag(text):
    word = text.strip().lower()
    if word in ("1", "true", "yes", "on"):
        return True
    if word in ("0", "false", "no", "off"):
        return False
    raise argparse.ArgumentTypeError(f"not a yes/no value: {text!r}")`],
  ['c', 'Merge the layers', 'Write `merge(*layers)`. Later dictionaries win, but a value None means “not given” and never overwrites. A name that is None everywhere stays in the result as None. No input is changed.', `def merge(*layers):
    result = {}
    for layer in layers:
        result.update(layer)
    return result`, `base = {"keep": 3, "zip": False, "to": None}
assert merge(base, {"keep": 7}, {"keep": None}) == {"keep": 7, "zip": False, "to": None}
assert merge(base, {"zip": True}, {"zip": False})["zip"] is False, "False is a real value"
assert merge(base, {"keep": 0})["keep"] == 0, "0 is a real value"
assert merge({"a": None}, {"a": None}) == {"a": None}
assert merge({}, {"b": None}) == {"b": None}
assert merge() == {}
assert base == {"keep": 3, "zip": False, "to": None}, "input unchanged"`, `def merge(*layers):
    result = {}
    for layer in layers:
        for name, value in layer.items():
            if value is not None or name not in result:
                result[name] = value
    return result`],
  ['c', 'Exit code of a tool', 'Write `main(argv)` for a tool with a required number `--keep` and an optional switch `--quiet`. Return the exit code: 0 for success, 1 if keep is below 1, 2 for wrong usage. `SystemExit` must not leave the function.', `import argparse

def main(argv):
    parser = argparse.ArgumentParser(prog="tool")
    parser.add_argument("--keep", type=int)
    args = parser.parse_args(argv)
    return 0`, `import io, contextlib
def run(*argv):
    with contextlib.redirect_stderr(io.StringIO()), contextlib.redirect_stdout(io.StringIO()):
        return main(list(argv))
assert run("--keep", "7") == 0
assert run("--quiet", "--keep", "1") == 0
assert run("--keep", "0") == 1
assert run("--keep", "x") == 2, "not a number"
assert run() == 2, "--keep is required"
assert run("--help") == 0, "help is a success"`, `import argparse

def main(argv):
    parser = argparse.ArgumentParser(prog="tool")
    parser.add_argument("--keep", type=int, required=True)
    parser.add_argument("--quiet", action="store_true")
    try:
        args = parser.parse_args(argv)
    except SystemExit as stop:
        return stop.code
    return 0 if args.keep >= 1 else 1`],
],
'math-statistics': [
  ['m', 'A day has 24 hourly values, three of them None. What is the most honest way to get the mean?', ['Replace None by 0 and divide by 24', 'Take the sum without them and divide by 24', 'Use the 21 values and report their number', 'Repeat the last value for each of the gaps'], 2, 'The other ways invent measurements. With the number beside it the reader can judge the mean.'],
  ['m', 'A test compares `total == 0.3` after three additions of 0.1 and fails. What is the right change?', ['`math.isclose(total, 0.3)`', '`total is 0.3`', '`int(total) == int(0.3)`', '`str(total) == "0.3"`'], 0, 'The sum is off by a tiny amount. `isclose` allows a relative difference; the text shows the difference as well.'],
  ['m', '`math.isclose(x, 0)` is False for `x = 1e-15`. Why?', ['`isclose` compares only the first nine digits', '1e-15 is stored as nan in a float', 'Zero has to be written as 0.0 in this call', 'The allowed difference is relative to the values'], 3, 'A billionth of 1e-15 is even smaller. For comparisons with zero set `abs_tol`.'],
  ['m', 'What does `math.fsum` promise that `sum` does not, even in Python 3.12 and later?', ['That the result is a Decimal', 'The correctly rounded sum of the floats', 'That the result does not depend on NaN', 'A faster result for whole numbers'], 1, '`sum` corrects floats since 3.12, but without this promise. `fsum` keeps all lost parts until the end.'],
  ['m', 'Temperatures are sorted into classes one degree wide with `int(t)`. Which class gets too many values?', ['The class 0, with everything between −1 and 1', 'The class 1, with everything between 0 and 2', 'The class −1, with everything below zero', 'None, `int` always goes down to the next'], 0, '`int` cuts towards zero, so −0.9 and 0.9 both become 0. `math.floor` makes equal classes.'],
  ['m', 'Why does Python round 0.5 to 0 and 1.5 to 2?', ['`round` cuts off the digits of small numbers', '0.5 is stored as slightly less than a half', 'Halves go to the even number, against a drift upwards', 'It rounds to the last number that was used before'], 2, 'Always rounding halves up would push long sums upwards. 0.5 is stored exactly.'],
  ['m', 'A report must round 2.675 to 2.68, as on paper. What works reliably?', ['`round(2.675 + 0.001, 2)`', '`math.ceil(2.675 * 100) / 100`', '`round(2.675, 2)`', '`Decimal("2.675")` with `ROUND_HALF_UP`'], 3, 'As a float 2.675 is slightly too small. Adding a bit or `ceil` also changes numbers that should go down.'],
  ['m', 'You need the whole square root of a number with 40 digits. Why not `int(n ** 0.5)`?', ['`**` does not accept such large numbers', 'A float keeps only about 16 digits', '`int` cannot convert numbers above 2**63', 'The result would be negative for even n'], 1, 'The float result is close, but the last digits are wrong. `math.isqrt` calculates with whole numbers only.'],
  ['m', 'Backups run every 6, 8 and 12 hours, all starting now. After how many hours do all three start together again?', ['`math.lcm(6, 8, 12)`, which is 24', '`math.gcd(6, 8, 12)`, which is 2', '`math.prod([6, 8, 12])`, which is 576', '`math.comb(12, 8)`, which is 495'], 0, 'The least common multiple is the first time all three meet. The product is also a meeting point, but a late one.'],
  ['m', '`math.sin(30)` returns −0.988, and the formula needs 0.5. What happened?', ['`sin` needs a Decimal for exact results', '`sin` and `cos` were mixed up in the call', '30 was read as radians, not as degrees', 'The result has to be divided by pi'], 2, 'Use `math.sin(math.radians(30))`. No error appears, since 30 radians is a valid angle.'],
  ['m', 'Why is `math.atan2(y, x)` better than `math.atan(y / x)` for a direction?', ['It returns degrees instead of radians', 'It is the same, but calculates faster', 'It accepts lists of points as arguments', 'It uses both signs and allows x = 0'], 3, '`y / x` is the same for opposite directions, and for x = 0 it raises ZeroDivisionError. Both functions return radians.'],
  ['m', 'Salaries in a company: many normal ones and three very high ones. Which value describes a typical employee?', ['The mean, since it uses all values', 'The median, since only the order counts', 'The largest value minus the smallest one', 'The standard deviation of all salaries'], 1, 'The three high salaries pull the mean up. Half of all people earn less than the median.'],
  ['m', 'For which question is the mean right and the median wrong?', ['How much rain falls in a year, from daily values', 'How long a typical customer waits in the queue', 'What a normal flat costs in this street', 'Which temperature is usual in the afternoon'], 0, 'Mean times number of days is the sum. The median of daily rain is often 0, although it rains a lot in total.'],
  ['m', 'You have 20 measured delivery times and want to describe the spread of all deliveries. Which function fits?', ['`pstdev`, because 20 values are everything', '`quantiles`, with n set to 20', '`stdev`, because the 20 are a sample', '`mode`, because the times are all different'], 2, 'The values stand for many more deliveries. Dividing by n − 1 corrects the variance, which would otherwise be too small.'],
  ['m', '`statistics.stdev([5])` raises an error. What is the reason?', ['5 is a whole number and not a float', 'The deviation would have been negative', 'The list has to be sorted before the call', 'One value says nothing about a spread'], 3, 'With n − 1 the formula would divide by zero. `pstdev([5])` gives 0, since it describes only this one value.'],
  ['m', 'Which index holds the 95th percentile in `q = quantiles(times, n=100)`?', ['`q[95]`', '`q[94]`', '`q[96]`', '`q[0.95]`'], 1, 'There are 99 cut points, starting with the first percentile at index 0.'],
  ['m', 'Two programs report different quartiles for the same ten values. What is the most likely reason?', ['One of them has forgotten to sort the input', 'One of them works with float instead of int', 'They use different rules between the data points', 'One of them counts the median twice'], 2, '`statistics` uses “exclusive” by default, NumPy works like “inclusive”. With many values the difference becomes small.'],
  ['m', 'The correlation between two columns is 0. What do you know?', ['There is no straight-line relation', 'The columns are independent of each other', 'One of the columns contains only zeros', 'The columns have the same mean value'], 0, 'A curve such as y = x² around zero also gives 0. If one column is constant, the function raises an error.'],
  ['m', 'Which key sorts dictionaries by `team` and within a team by `name`?', ['`key=itemgetter("team").itemgetter("name")`', '`key=itemgetter("team") and itemgetter("name")`', '`key=["team", "name"]`', '`key=itemgetter("team", "name")`'], 3, 'With several names it returns a tuple. The version with `and` uses only the second function.'],
  ['m', 'A list of floats may contain NaN. Which value is certain to show it?', ['`max`, since nan is greater than all numbers', 'The mean, since every sum with nan is nan', 'The median, since nan goes to the end', '`min`, since nan is smaller than all numbers'], 1, '`max`, `min` and the median depend on where the nan stands. They can return an ordinary, wrong number.'],
  ['o', `import math
print(math.floor(-0.5), math.trunc(-0.5), round(-0.5))`, ['0 0 -1', '-1 -1 0', '-1 0 0', '-1 0 -1'], 2, 'floor goes down, trunc towards zero, and round takes the even number 0. As a whole number it has no minus sign.'],
  ['o', 'print(round(3.5), round(4.5), round(1250, -2))', ['4 4 1200', '4 5 1300', '4 4 1300', '3 4 1200'], 0, 'Halves go to the even neighbour, also for negative digits: 1250 lies between 1200 and 1300.'],
  ['o', `import math
print(math.prod([]), math.lcm(4, 6), math.gcd(0, 9))`, ['0 12 0', '1 24 9', '0 12 9', '1 12 9'], 3, 'The empty product is 1. Every number divides 0, so the greatest common divisor of 0 and 9 is 9.'],
  ['o', `import math
print(math.comb(4, 2), math.perm(4, 2), math.comb(2, 4))`, ['6 12 ValueError', '6 12 0', '12 6 0', '6 24 0'], 1, 'Four things give 6 pairs, and 12 if the order counts. Four from two cannot be chosen: 0, no error.'],
  ['o', `import statistics as st
print(st.mode([2, 5, 5, 2, 9]), st.multimode([2, 5, 5, 2, 9]))`, ['5 [2, 5]', '5 [5, 2]', '2 [2, 5]', 'StatisticsError [2, 5]'], 2, '`mode` takes the first of the most common values. The error for a tie existed only before Python 3.8.'],
  ['o', `import statistics as st
data = [1, 2, 3, 100]
print(st.median(data), st.median_low(data), st.mean(data))`, ['2.5 2 26.5', '2 2 26.5', '2.5 3 26.5', '3 2 25'], 0, 'With an even count the median lies between the two middle values. `median_low` takes the smaller one, which is a real value.'],
  ['o', `import statistics as st
print(st.quantiles([0, 10, 20], n=2), len(st.quantiles(range(50), n=10)))`, ['[0, 10, 20] 10', '[10.0] 9', '[10.0] 10', '[0.0, 20.0] 9'], 1, 'Two parts have one cut point, the median. Ten parts have nine.'],
  ['o', `import math
nan = math.nan
print(nan == nan, max([2, nan, 1]), max([nan, 2, 1]))`, ['True 2 2', 'False nan nan', 'False 2 2', 'False 2 nan'], 3, '`max` keeps the first value unless a later one is greater. No comparison with nan is true.'],
  ['o', `from operator import itemgetter
rows = [{"n": "b", "p": 2}, {"n": "a", "p": 2}, {"n": "c", "p": 1}]
rows.sort(key=itemgetter("p"))
print("".join(r["n"] for r in rows))`, ['cab', 'cba', 'abc', 'bca'], 1, 'The sort is stable: b and a have the same p and keep their order, b before a.'],
  ['o', `import math
print(math.hypot(3, 4), math.dist((1, 1), (4, 5)), math.isqrt(26))`, ['5.0 5.0 5', '5 5 5', '5.0 5.0 5.09', '7.0 7.0 5'], 0, '`hypot` and `dist` return floats. `isqrt` returns the whole part of the root as an int.'],
  ['o', `import statistics as st
from fractions import Fraction
print(st.mean([1, 2]), st.mean([1, 3]), st.mean([Fraction(1, 3), Fraction(2, 3)]))`, ['1.5 2.0 0.5', '1 2 1/2', '1.5 2 1/2', '1.5 2 0.5'], 2, '`mean` keeps the type if the result fits: a whole number stays an int, fractions stay fractions. `fmean` would always give floats.'],
  ['o', `import statistics as st
try:
    print(st.correlation([1, 2, 3], [7, 7, 7]))
except st.StatisticsError as e:
    print(type(e).__name__, isinstance(e, ValueError))`, ['0.0', 'StatisticsError False', 'nan', 'StatisticsError True'], 3, 'A constant column has no spread, so there is nothing to divide by. StatisticsError is a subclass of ValueError.'],
  ['t', 'Why is 0.1 + 0.2 not equal to 0.3 in Python, and what do you do about it?', 'Floats are binary fractions with 53 significant bits. Neither 0.1 nor 0.2 can be stored exactly, and the rounded sum is another number than the stored 0.3. This is the same in Java or C. For measurements I compare with `math.isclose` and a tolerance that fits the measurement. For money I use Decimal, created from strings, or whole cents.'],
  ['t', 'How do you explain the difference between mean and median to a colleague from marketing?', 'If nine customers wait one minute and one waits 91 minutes, the mean is 10 minutes, but nobody waited that long. The median is one minute: that is what a typical customer sees. The mean tells us how much waiting there was in total. For a report I show the median and a high percentile, so that the one bad case does not disappear.'],
  ['t', 'Why is the 95th percentile more useful for response times than the mean?', 'Response times have a long tail: most are fast, a few very slow. The mean mixes both and describes neither. The 95th percentile says that 95 of 100 requests were at least this fast, so it speaks about the slow side that users complain about. Percentiles of several servers must not be averaged, however. I need the raw values or a histogram.'],
  ['t', 'When does it matter whether you divide by n or by n − 1?', 'With small samples. The mean is calculated from the same values and lies as close to them as possible, so the squared distances are too small on average; n − 1 corrects this for the variance. With 5 values the deviation differs by about 12 percent, with 1000 by nothing you can see. In practice the more common problem is that two libraries have different defaults.'],
  ['t', 'How do you find out that readings contain NaN, and where do you deal with it?', 'I check at the entrance, right after reading: `math.isnan` for each float, and I count what was removed. Inside a calculation it is too late, because `max`, sorting and the median return normal-looking numbers. JSON is one source, since Python’s json module accepts `NaN` by default. Whether a gap may be left out or the whole series is refused depends on the purpose.'],
  ['t', 'A dashboard shows a correlation of 0.9 between newsletter mails and sales. What do you say?', 'It shows that both move together, not that the mails cause the sales. Both may rise before Christmas, or mails are sent when there are offers. I would look at the scatter plot first, because one extreme day can make such a number. For the cause we need an experiment: a random group of customers gets no mail, and we compare the two groups.'],
  ['t', 'How would you calculate a mean and a deviation for a stream that does not fit into memory?', 'I keep only the count, the current mean and the sum of squared distances, and update them with each value; this is Welford’s method. The memory stays constant, and it is numerically better than collecting the sum of squares. Two such states can also be combined, so parts can run in parallel. A median cannot be calculated exactly this way; for that I would use a histogram or an approximation.'],
  ['t', 'Which tests do you write for a function that calculates statistics?', 'First the borders: empty list, one value, all values equal, an even and an odd count. Then the unpleasant inputs: None, NaN at the start and in the middle, negative numbers, very large and very small floats together. I compare floats with a tolerance such as `pytest.approx`. One example calculated by hand protects against a formula that is wrong in the same way in code and test.'],
  ['t', 'Why can averaging compass directions or times of day go wrong, and what is the general idea behind the solution?', 'Both values run in a circle, so 23:50 and 00:10 lie close together although the numbers are far apart. The ordinary mean gives noon instead of midnight. I turn each value into a point on a circle with cosine and sine, average the points, and convert back with atan2. If the points cancel each other out, there is no mean direction, and the function has to say so.'],
  ['t', 'What do `itemgetter` and `attrgetter` give you compared with a lambda?', 'They say clearly that only a field is read, take several fields at once and return a tuple for sorting. They can be pickled, which matters if a key function goes to another process. attrgetter also follows dotted names. As soon as something has to be calculated, for example a minus for descending order or a default for a missing key, a lambda or a small named function is the better choice.'],
  ['c', 'Mean direction', 'Write `mean_direction(degrees)`: the mean of compass directions as a whole number from 0 to 359. Return None if the list is empty or the arrows cancel out (length below 1e-9).', `def mean_direction(degrees):
    if not degrees:
        return None
    return round(sum(degrees) / len(degrees)) % 360`, `assert mean_direction([10, 20]) == 15
assert mean_direction([350, 10]) == 0, "around north"
assert mean_direction([350, 20]) == 5
assert mean_direction([270]) == 270, "atan2 gives a negative angle here"
assert mean_direction([0, 180]) is None, "opposite directions"
assert mean_direction([]) is None
assert mean_direction([0, 0, 90]) == 27`, `import math

def mean_direction(degrees):
    x = math.fsum(math.cos(math.radians(d)) for d in degrees)
    y = math.fsum(math.sin(math.radians(d)) for d in degrees)
    if math.hypot(x, y) < 1e-9:
        return None
    return round(math.degrees(math.atan2(y, x))) % 360`],
  ['c', 'A safe median', 'Write `safe_median(values, least=1)`. Leave out None and NaN. Return the median of the rest, or None if fewer than `least` values remain. The input must not change.', `import statistics

def safe_median(values, least=1):
    return statistics.median(values)`, `nan = float("nan")
assert safe_median([1, nan, 3]) == 2
assert safe_median([nan, 5, 1, 3]) == 3
assert safe_median([None, 0, 0]) == 0, "0 is a real value"
assert safe_median([nan, None]) is None
assert safe_median([]) is None
assert safe_median([1, 2, nan], least=3) is None
data = [3, nan, 1]
safe_median(data)
assert data[0] == 3 and data[2] == 1 and len(data) == 3, "input unchanged"`, `import math
import statistics

def safe_median(values, least=1):
    clean = [v for v in values if v is not None and not math.isnan(v)]
    if not clean or len(clean) < least:
        return None
    return statistics.median(clean)`],
  ['c', 'A running mean', 'Write a class `Running` with `add(x)` and the attributes `n` and `mean`. Do not store the values. `mean` is None at the start. `variance()` returns the sample variance (n − 1), or None below two values.', `class Running:
    def __init__(self):
        self.n = 0
        self.mean = None

    def add(self, x):
        self.n += 1

    def variance(self):
        return None`, `import math
import statistics
r = Running()
assert r.mean is None and r.variance() is None
r.add(4)
assert r.mean == 4 and r.variance() is None
data = [4, 7, 13, 16]
for x in data[1:]:
    r.add(x)
assert r.n == 4 and math.isclose(r.mean, 10)
assert math.isclose(r.variance(), statistics.variance(data))
big = Running()
for x in data:
    big.add(x + 1e9)
assert math.isclose(big.variance(), 30, rel_tol=1e-6), "large numbers with a small spread"
assert not any(isinstance(v, (list, tuple)) for v in vars(r).values()), "do not store the values"`, `class Running:
    def __init__(self):
        self.n = 0
        self.mean = None
        self._squares = 0.0

    def add(self, x):
        self.n += 1
        if self.n == 1:
            self.mean = x
            return
        distance = x - self.mean
        self.mean += distance / self.n
        self._squares += distance * (x - self.mean)

    def variance(self):
        if self.n < 2:
            return None
        return self._squares / (self.n - 1)`],
],
};
