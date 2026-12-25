import { lesson } from '../mk.js';

export default {
'datetime-timezones': lesson({
  min: 31,
  learn: ['Identify ambiguous bookings', 'Convert an instant between cities', 'Detect nonexistent times', 'Resolve repeated times', 'Compute elapsed durations', 'Store recurring commitments'],
  met: ['Booking', 'Operation', 'Result'],
  boxes: [['ber', 'Berlin', 'user', 'organizer'], ['nyc', 'New York', 'user', 'guest'], ['utc', 'UTC', 'clock', 'instant'], ['book', 'Calendar', 'doc', 'booking rules']],
  extra: { mem: { k: 'chips', x: 500, y: 300, w: 800, l: 'BERLIN', c: [] } },
  steps: [
    { tag: 'SETUP', n: 'A late guest', h: 'How did a nine o’clock call lose an hour?',
      p: ['The booking tool saves a Berlin organizer’s weekly call as `"09:00"`. A New York guest usually subtracts six hours and joins at 03:00. On March 8, 2026, New York advances its clocks while Berlin is still on winter time. The cities are now five hours apart. The guest tries the usual hour, finds an empty meeting and leaves before the organizer arrives.',
          'On March 29 Berlin advances too. A guest who kept the five-hour correction now joins at 04:00 in New York, one hour late for the 09:00 Berlin call. The saved digits never identified whose clock had priority. Keep the organizer’s local date, clock time and zone name together so the guest’s display can use the rules that apply on each booking date.'],
      c: ['warn', 'The difference between the two city clocks depends on the booking date.'], bad: ['nyc'], o: { mem: { l: 'A late guest', c: ['09:00 Berlin', '04:00 is late on March 29'], hl: [1] } },
      f: [['nyc', 'mem', 'bad', 'subtract five hours']], note: '"09:00"', m: ['09:00 Berlin', 'subtract five hours', '04:00 is late on March 29'] },
    { tag: 'THEORY', n: 'Two kinds of time', h: 'Can the calendar compare an entry with a reminder?',
      p: ['The organizer’s booking form produces `datetime(2026, 3, 29, 9)`. This naive value records calendar fields without identifying an instant. An aware datetime has a `tzinfo` object whose `utcoffset()` for that value returns something other than `None`. A Berlin booking with the applicable offset can therefore be placed on a UTC timeline. A bare nine o’clock could still belong to either participant.',
          'Ordering a naive datetime against an aware reminder using `<` raises `TypeError`. Subtracting the two also raises `TypeError` because Python lacks the offset needed to calculate a duration. Equality quietly returns `False` even when the displayed calendar fields agree. A duplicate check can therefore admit the same appointment twice. Resolve the form’s intended zone before comparing bookings or calculating reminder delays.'],
      c: ['key', 'A missing offset prevents ordering and subtraction but can pass unnoticed in an equality check.'], on: ['book'], o: { mem: { l: 'Two kinds of time', c: ['naive and aware', 'False'], hl: [1] } },
      f: [['book', 'mem', 'good', 'compare equality']], note: 'datetime(2026, 3, 29, 9)', m: ['naive and aware', 'compare equality', 'False'] },
    { tag: 'CONCEPT', n: 'City rules', h: 'Why is a Berlin booking more than a UTC offset?',
      p: ['Use `timezone.utc` for a clock whose offset is always zero. A fixed zone such as `timezone(timedelta(hours=1))` stays one hour ahead of UTC all year. That describes Berlin’s winter offset, but a 09:00 call there on March 29, 2026 uses two hours ahead. Applying the winter offset would store 08:00 UTC and move the actual call an hour later than the organizer expects.',
          'The standard library’s `ZoneInfo("Europe/Berlin")` consults named zone rules for the chosen date. Use `ZoneInfo("America/New_York")` for the guest because the cities follow separate transition schedules. The zoneinfo module loads data from the system or the `tzdata` package. Windows installations may need that package. A numeric offset in a received timestamp identifies an instant but cannot tell the calendar which future rules to apply.'],
      c: ['tip', 'Use a named zone to calculate the offset for each local occurrence.'], on: ['ber'], o: { mem: { l: 'City rules', c: ['March 29 at 09:00', '07:00 UTC'], hl: [1] } },
      f: [['ber', 'mem', 'good', 'apply Berlin rules']], note: 'ZoneInfo("Europe/Berlin")', m: ['March 29 at 09:00', 'apply Berlin rules', '07:00 UTC'] },
    { tag: 'CONCEPT', n: 'Convert or attach', h: 'Which operation keeps both guests in the same call?',
      p: ['Take the aware Berlin appointment at 09:00 on March 29. Calling `start.astimezone(ny)` produces 03:00 in New York. The two clocks show different hours, yet both identify 07:00 UTC. The operation preserves the instant and computes the target zone’s local fields. A calendar can send the converted value to the guest without rescheduling the organizer’s side of the call or moving its reminder.',
          'Calling `start.replace(tzinfo=ny)` keeps the displayed 09:00 and reinterprets it in New York. The resulting instant is 13:00 UTC, six hours after the intended call. Attaching a zone with `replace` is useful when the form supplies naive fields known to belong to Berlin. Check that these fields describe an actual local time before sending invitations. Attaching a zone alone performs no such check.'],
      c: ['key', 'Convert an existing instant with `astimezone` and attach a known interpretation with `replace`.'], on: ['nyc'], o: { mem: { l: 'Convert or attach', c: ['09:00 Berlin', '03:00 New York'], hl: [1] } },
      f: [['nyc', 'mem', 'good', 'convert']], note: 'start.astimezone(ny)', m: ['09:00 Berlin', 'convert', '03:00 New York'] },
    { tag: 'PROBLEM', n: 'UTC labels', h: 'Why does a UTC timestamp acquire the server’s offset?',
      p: ['An older booking service stamps confirmations with `datetime.utcnow()`. Its fields describe UTC but its result is naive. A later `astimezone` call on that value can assume the host’s local zone. If a Berlin server interprets a naive 07:00 UTC stamp as 07:00 Berlin time on March 29, the confirmation moves two hours earlier on the timeline. The same code may look correct on a UTC server.',
          'Python deprecated `datetime.utcnow()` in 3.12. For a live confirmation use `datetime.now(timezone.utc)` to obtain an aware UTC value immediately. For historical rows, attach `timezone.utc` only when the old storage contract proves that the fields already represent UTC. A naive time submitted by the organizer needs a different interpretation. Keep fixed aware timestamps in booking tests so the result stays independent of the machine running them.'],
      c: ['warn', 'A UTC convention stored only in a developer’s memory can disappear at conversion time.'], bad: ['utc'], o: { mem: { l: 'UTC labels', c: ['naive UTC fields', 'two hours early'], hl: [1] } },
      f: [['utc', 'mem', 'bad', 'assume Berlin']], note: 'datetime(2026, 3, 29, 7, tzinfo=timezone.utc)', m: ['naive UTC fields', 'assume Berlin', 'two hours early'] },
    { tag: 'PROBLEM', n: 'Spring gap', h: 'Does Berlin have a 02:30 on March 29?',
      p: ['On March 29, 2026, Berlin’s clock advances from 01:59:59 to 03:00:00 at whole-second precision. The booking form can still build a datetime for 02:30 with the Berlin zone attached. Python accepts the fields and supplies an offset, so successful construction gives the scheduler no evidence that a wall clock in Berlin will ever show that reading on this particular Sunday in March.',
          'Convert the candidate to UTC and back to Berlin. The default `fold=0` candidate comes back as 03:30. Compare the returned local fields with the requested fields after removing their zone labels. The difference exposes the gap. A direct conversion from Berlin to the identical zone object can return the original value unchanged, so the UTC step matters. Ask the organizer for a valid replacement or apply a documented gap rule.'],
      c: ['warn', 'A nonexistent local time changes its clock fields after a round trip through UTC.'], bad: ['ber'], o: { mem: { l: 'Spring gap', c: ['02:30 requested', '03:30 returned'], hl: [1] } },
      f: [['ber', 'mem', 'bad', 'round trip']], note: 'candidate.astimezone(utc).astimezone(berlin)', m: ['02:30 requested', 'round trip', '03:30 returned'] },
    { tag: 'PROBLEM', n: 'Autumn fold', h: 'Which 02:30 did the organizer select?',
      p: ['On October 25, 2026, Berlin turns its clock back from 03:00 summer time to 02:00 standard time. Both occurrences of 02:30 survive a round trip through UTC. The earlier one has `fold=0` and offset +02:00. The later one has `fold=1` and offset +01:00. Their UTC values are 00:30 and 01:30 respectively, leaving a full hour between two identical calendar readings.',
          'Build both candidates and compare their UTC instants after checking the round trips. Two distinct valid instants mean the booking needs a choice. When both datetimes share the same `tzinfo` object, Python ignores `fold` for equality and subtraction. A local set can therefore collapse the pair into one entry. Use UTC keys for distinct calls and show both offsets when asking the organizer to choose.'],
      c: ['key', 'A repeated local reading can represent two different UTC instants.'], on: ['ber'], o: { mem: { l: 'Autumn fold', c: ['02:30 twice', '01:30 UTC'], hl: [1] } },
      f: [['ber', 'mem', 'good', 'select fold 1']], note: 'later = earlier.replace(fold=1)', m: ['02:30 twice', 'select fold 1', '01:30 UTC'] },
    { tag: 'THEORY', n: 'Elapsed hours', h: 'Can adding a day produce a 23-hour wait?',
      p: ['A reminder begins at 00:30 in Berlin on March 29, before the spring transition. Adding `timedelta(hours=24)` to that aware datetime keeps the same zone object and advances its local fields to 00:30 the following day. The offset increases by one hour along the way. Only twenty-three hours actually elapse, even though subtracting those two datetimes with identical `tzinfo` gives a full day.',
          'For an exact waiting period, convert the starting instant to UTC, add the duration there and convert back for display. A full twenty-four elapsed hours now end at 01:30 local time. On the autumn transition the wall-clock interval between successive midnights instead lasts twenty-five real hours. Convert both endpoints to UTC before subtracting when the billing report needs time actually spent on a call.'],
      c: ['tip', 'Choose wall arithmetic for local schedules and UTC arithmetic for elapsed durations.'], on: ['utc'], o: { mem: { l: 'Elapsed hours', c: ['24 local hours', '23 elapsed hours'], hl: [1] } },
      f: [['utc', 'mem', 'good', 'spring change']], note: 'end.astimezone(utc) - start.astimezone(utc)', m: ['24 local hours', 'spring change', '23 elapsed hours'] },
    { tag: 'SOLUTION', n: 'Booking records', h: 'What should survive a change to the zone rules?',
      p: ['After a call finishes, record its actual start and end as aware UTC instants. The billing report can recover the elapsed duration without consulting either participant’s current location. Keep the displayed local details as well if an audit must reproduce the invitation exactly. New zone data can revise historical offsets, so rendering the stored UTC value again may produce different local text.',
          'For a future series promised at 09:00 Berlin time, store the local schedule and `Europe/Berlin` together with the policy for gaps and folds. A derived UTC instant is useful for reminder queues. Recalculate pending occurrences when the applicable rules change and update affected reminders. Storing only a sequence of UTC instants could shift every future local meeting away from the hour the organizer promised.'],
      c: ['key', 'Keep actual instants for billing and preserve local intent for future schedules.'], on: ['book'], o: { mem: { l: 'Booking records', c: ['weekly at 09:00', 'Berlin schedule'], hl: [1] } },
      f: [['book', 'mem', 'good', 'save zone name']], note: 'zone_key = "Europe/Berlin"', m: ['weekly at 09:00', 'save zone name', 'Berlin schedule'] },
    { tag: 'CONCEPT', n: 'Wire format', h: 'What does an ISO invitation preserve?',
      p: ['For the March 29 call, `start.isoformat()` produces `2026-03-29T09:00:00+02:00`. The offset lets the receiver recover the exact UTC instant. Parsing with `datetime.fromisoformat` creates a datetime with that fixed offset. The text contains no `Europe/Berlin` identifier, so advancing the parsed value into winter would keep the summer offset. Send the named zone separately when the receiver needs to schedule another local occurrence.',
          'A partner sending invitations in UTC may use `2026-03-29T07:00:00Z`. Since Python 3.11, `datetime.fromisoformat` understands the trailing `Z` as UTC. For a partner’s fixed format such as `29/03/2026 09:00 +0200`, use `datetime.strptime(text, "%d/%m/%Y %H:%M %z")`. The `%z` directive reads the numeric offset. Parsing a local date and hour without any zone information yields a naive datetime that still needs the organizer’s location.'],
      c: ['tip', 'An ISO offset preserves an instant while a zone key preserves the rules for later dates.'], on: ['utc'], o: { mem: { l: 'Wire format', c: ['07:00Z', 'aware UTC'], hl: [1] } },
      f: [['utc', 'mem', 'good', 'parse']], note: 'datetime.fromisoformat("2026-03-29T07:00:00Z")', m: ['07:00Z', 'parse', 'aware UTC'] },
    { tag: 'CONCEPT', n: 'Measuring delays', h: 'Which clock should time an invitation request?',
      p: ['A New York guest clicks the invitation link and the booking service measures how long the confirmation request takes. A system clock correction can move wall time backward between two readings. Subtracting those readings could produce a negative request duration even when both timestamps are expressed in UTC. Changing the displayed time zone cannot repair a jump in the underlying clock.',
          'Use the difference between two `time.monotonic()` readings for a timeout or `time.perf_counter()` readings for a short performance measurement. Both are suitable for measuring intervals on modern CPython. Their reference point has no calendar meaning. A stored counter reading cannot tell a guest when to join. Keep an aware UTC confirmation timestamp alongside a separately measured request duration when the service needs both facts.'],
      c: ['key', 'Measure a request with a monotonic clock and date the booking with a calendar clock.'], on: ['book'], o: { mem: { l: 'Measuring delays', c: ['request interval', 'elapsed seconds'], hl: [1] } },
      f: [['book', 'mem', 'good', 'subtract readings']], note: 'duration = finished - started', m: ['request interval', 'subtract readings', 'elapsed seconds'] },
    { tag: 'INTERVIEW', n: 'Daily reminder', h: 'What happens to a daily job at 02:30?',
      p: ['I would ask which city owns the schedule and what the product promises on transition days. In Berlin, March 29 has no 02:30 and October 25 has two. For one reminder per local day, I could shift a missing reading forward by the gap to 03:30 and choose the earlier occurrence during a fold. A billing task might require a different explicit policy.',
          'New York skips 02:30 on March 8, 2026, but repeats the hour starting at 01:00 on November 1. Its 02:30 therefore occurs only once that autumn day. Generate each requested date in the owning zone, validate both folds through UTC and deduplicate identical instants. For a once-per-day policy, record completion by schedule and local date so a retry cannot send another reminder.'],
      c: ['tip', 'The repeated hour depends on the city, even when both clocks move by one hour.'], on: ['nyc'], o: { mem: { l: 'Daily reminder', c: ['November 1 at 02:30', 'one instant'], hl: [1] } },
      f: [['nyc', 'mem', 'good', 'check both folds']], note: 'ZoneInfo("America/New_York")', m: ['November 1 at 02:30', 'check both folds', 'one instant'] },
    { tag: 'RECAP', n: 'Two calendars', h: 'How can both guests verify the booking?',
      p: ['Begin with 09:00 in Berlin on March 29, 2026. The local reading survives its round trip and both fold choices identify the same instant. Resolve it to 07:00 UTC and show the guest 03:00 in New York. Check both calendar displays against that UTC value. A test that only compares the hour printed on each invitation would reject the correct pair.',
          'For the next series, test the missing Berlin time and both occurrences of its repeated hour. Include the New York dates separately so the reminder service never assumes both cities change together. Preserve the requested wall time and city for later bookings. After each call, calculate its length from actual UTC endpoints and keep the delivery latency of its invitation as a separate interval.'],
      c: ['key', 'Two different clock displays can describe one shared appointment.'], on: ['book'], o: { mem: { l: 'Two calendars', c: ['Berlin and New York', '07:00 UTC'], hl: [1] } },
      f: [['book', 'mem', 'good', 'compare instants']], note: 'start.astimezone(utc) == guest.astimezone(utc)', m: ['Berlin and New York', 'compare instants', '07:00 UTC'],
      table: [['Calendar decision', 'Rule'], ['Awareness', 'A usable UTC offset identifies an aware datetime.'], ['Conversion', '`astimezone` preserves the instant.'], ['Attachment', '`replace(tzinfo=zone)` keeps the local fields.'], ['Gap', 'Round-trip candidates through UTC to check local fields.'], ['Fold', 'Compare the UTC candidates for both fold values.'], ['Duration', 'Subtract aware UTC endpoints.'], ['Future series', 'Keep the organizer’s wall time and zone key.'], ['Request latency', 'Subtract monotonic readings.']] },
  ],
  code: { title: 'PYTHON', name: 'cities.py', src: `from datetime import datetime, timezone
from zoneinfo import ZoneInfo

berlin = ZoneInfo("Europe/Berlin")
ny = ZoneInfo("America/New_York")
utc = timezone.utc

for month, day in [(3, 8), (3, 29), (10, 25), (11, 1)]:
    start = datetime(2026, month, day, 9, tzinfo=berlin)
    guest = start.astimezone(ny)
    print(start.date(), start.strftime("%H:%M %z"),
          guest.strftime("%H:%M %z"))

stamp = "2026-03-29T07:00:00Z"
instant = datetime.fromisoformat(stamp)
call = instant.astimezone(berlin)
print(call.isoformat())
print(call.astimezone(ny).isoformat())
print(call.replace(tzinfo=ny).astimezone(utc).isoformat())`, out: `2026-03-08 09:00 +0100 04:00 -0400
2026-03-29 09:00 +0200 03:00 -0400
2026-10-25 09:00 +0100 04:00 -0400
2026-11-01 09:00 +0100 03:00 -0500
2026-03-29T09:00:00+02:00
2026-03-29T03:00:00-04:00
2026-03-29T13:00:00+00:00
` },
  codes: [{ title: 'PYTHON', name: 'transitions.py', src: `from datetime import datetime, timedelta, timezone
from zoneinfo import ZoneInfo

berlin = ZoneInfo("Europe/Berlin")
utc = timezone.utc


def candidates(local):
    valid = set()
    for fold in (0, 1):
        attempt = local.replace(tzinfo=berlin, fold=fold)
        instant = attempt.astimezone(utc)
        back = instant.astimezone(berlin)
        if back.replace(tzinfo=None) == local:
            valid.add(instant)
    return sorted(valid)


for month, day in [(3, 29), (10, 25)]:
    local = datetime(2026, month, day, 2, 30)
    print(local.date(), [t.strftime("%H:%M") for t in candidates(local)])
    start = local.replace(hour=0, tzinfo=berlin)
    end = start + timedelta(hours=24)
    elapsed = end.astimezone(utc) - start.astimezone(utc)
    print("elapsed hours", elapsed // timedelta(hours=1))`, out: `2026-03-29 []
elapsed hours 23
2026-10-25 ['00:30', '01:30']
elapsed hours 25
` }],
  quiz: [
    ['Which operation preserves an aware instant?', ['`start.replace(tzinfo=ny)`', '`start.astimezone(ny)`', '`start.replace(tzinfo=None)`'], 1, 'Conversion recomputes the guest’s local fields for the same instant.'],
    ['How many Berlin instants correspond to 02:30 on March 29, 2026?', ['Zero', 'One', 'Two'], 0, 'The spring jump skips that reading.'],
    ['Which zone should be used to subtract actual call endpoints?', ['The organizer’s zone', 'The guest’s zone', 'UTC'], 2, 'UTC subtraction includes the effect of offset transitions.'],
  ],
  cheat: ['A usable UTC offset identifies an aware datetime.', '`astimezone` preserves the instant.', '`replace(tzinfo=zone)` keeps the local fields.', 'Round-trip candidates through UTC to check local fields.', 'Compare the UTC candidates for both fold values.', 'Subtract aware UTC endpoints.', 'Keep the organizer’s wall time and zone key.', 'Subtract monotonic readings.'],
})
};
