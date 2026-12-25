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
};
