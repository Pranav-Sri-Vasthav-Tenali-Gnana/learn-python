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
}),
'regex-fundamentals': lesson({
  min: 30,
  learn: ["Locate order references","Restrict accepted digits","Control repetition","Read capture slots","Highlight matching spans","Validate dates"],
  met: ["Input","Operation","Result"],
  boxes: [["mail","Message","doc","customer text"],["rule","Pattern","layers","reference rule"],["hit","Match","clock","source span"],["field","Field","doc","checked value"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "A missing order", h: "Why did the desk miss order 7314?", 
      p: ["A customer writes `Order #7314` in a refund request. The support tool splits on `\"Order \"` and sends `#7314` to a database that expects digits. A second customer writes `Order: 7314` and the same split produces no second field. An agent can read both messages without hesitation. The program has confused the exact wording of one message with the structure of an order reference.",
          "Searching for the first digit with `find` creates a different problem. A delivery date near the greeting can supply a year before the customer even mentions the order. Describe the label, the allowed punctuation and the number together. Give dates a separate rule. The agent can then see which part of the message supplied each field before opening a refund against the wrong purchase."], 
      c: ["key","Separate the spelling of the label from the digits the desk needs."], on: ["mail"], o: {"mem":{"l":"A missing order","c":["Order #7314","split on Order","#7314"],"hl":[2]}}, 
      f: [["mail","mem","good","split on Order"]], note: "body.split(\"Order \")", m: ["Order #7314","split on Order","#7314"] },
    { tag: "THEORY", n: "Search positions", h: "Where does a search begin reading the label?", 
      p: ["In `Re: Order 7314` the literal pattern `Order` succeeds at index 4. A search considers possible starting positions from left to right. At a candidate position the first character must satisfy `O` before the next can satisfy `r`. The engine follows the rest of the pattern in order. CPython can skip impossible starts using a literal prefix, so this model need not describe every machine instruction.",
          "The desk also receives references written as `Order.7314`. Outside a character class a dot has a special meaning. It accepts any single character except a newline under the default flags. The pattern `Order.7314` would therefore accept a letter between the label and the number. Write `Order\\.7314` in the pattern to demand the literal stop that appears in this particular reference format."], 
      c: ["key","The first successful start determines which reference a search returns."], on: ["mail"], o: {"mem":{"l":"Search positions","c":["Re: Order 7314","search Order","start 4"],"hl":[2]}}, 
      f: [["mail","mem","good","search Order"]], note: "re.search(\"Order\", body)", m: ["Re: Order 7314","search Order","start 4"] },
    { tag: "PROBLEM", n: "Two readers", h: "Where did the word boundary go?", 
      p: ["The support developer puts `\"\\b\"` before the order label to demand a word boundary. Python reads that string literal first and produces a single backspace character. The regular expression engine receives a request to find an actual backspace in the message. Ordinary customers never type one before `Order`, so even a perfectly spaced reference vanishes from the agent’s list of search results.",
          "Write `r\"\\bOrder\\b\"` instead. The raw literal passes the backslashes through and the pattern reader interprets each boundary at a change between word and nonword characters, including a word at the edge of the string. In Python 3.14 an unrecognized escape in an ordinary literal such as `\"\\d\"` produces a compile-time `SyntaxWarning`. The recognized backspace escape fails quietly here, which makes it easier to miss in review."], 
      c: ["warn","Raw strings preserve the backslashes intended for the pattern reader."], bad: ["rule"], o: {"mem":{"l":"Two readers","c":["\"\\b\"","Python reads","backspace"],"hl":[2]}}, 
      f: [["rule","mem","bad","Python reads"]], note: "r\"\\bOrder\\b\"", m: ["\"\\b\"","Python reads","backspace"] },
    { tag: "CONCEPT", n: "Digit policy", h: "Which digits can reach the order database?", 
      p: ["The Arabic-Indic digits `٧٣١٤` satisfy `\\d+` in a Python string pattern. The shorthand accepts Unicode decimal digits. The support database indexes order numbers using the characters from `0` through `9`. A character class such as `[0-9]` consumes one character from that range. Repeating this class keeps the stored spelling predictable even when a customer writes the surrounding message in another script.",
          "For string patterns `\\w` covers Unicode alphanumeric characters and the underscore. The whitespace class `\\s` includes line breaks and nonbreaking spaces. Passing `re.ASCII` restricts these shorthands and changes word boundaries too. For the gap between an order label and its digits, even ASCII whitespace may be too permissive. A class written as `[ \\t]` keeps the search on the customer’s current line."], 
      c: ["key","Apply the database alphabet to the captured identifier."], on: ["rule"], o: {"mem":{"l":"Digit policy","c":["٧٣١٤","Unicode \\d+","matches"],"hl":[2]}}, 
      f: [["rule","mem","good","Unicode \\d+"]], note: "re.fullmatch(r\"\\d+\", digits, re.ASCII)", m: ["٧٣١٤","Unicode \\d+","matches"] },
    { tag: "CONCEPT", n: "Repeat units", h: "How much of the reference may vary?", 
      p: ["In `Order #7314` the fragment `#?[0-9]{2,4}` consumes `#7314`. The question mark permits zero or one hash sign. The braces require between two and four instances of the preceding digit class. They impose no limit on the length of the label. During a search a longer number can still yield a four-digit prefix unless the pattern also checks what follows those digits.",
          "Allow any number of spaces or tabs after the label with `[ \\t]*`. That admits a reference with no gap at all. Change the star to a plus when at least one gap character is required. To allow an optional two-letter country prefix followed by a dash, put the whole prefix inside `(?:[A-Z]{2}-)?`. Without the parentheses the question mark would make only the dash optional."], 
      c: ["key","A repetition applies to the immediately preceding unit."], on: ["rule"], o: {"mem":{"l":"Repeat units","c":["Order #7314","#?[0-9]{2,4}","#7314"],"hl":[2]}}, 
      f: [["rule","mem","good","#?[0-9]{2,4}"]], note: "r\"Order[ \\t]*#?[0-9]{2,4}\"", m: ["Order #7314","#?[0-9]{2,4}","#7314"] },
    { tag: "PROBLEM", n: "Quoted notes", h: "Why did one match swallow two quoted fields?", 
      p: ["An agent forwards `\"7314\" \"late\"` in the message body. The expression `\".*\"` begins at the first quote. The greedy star takes as much as it can and then gives back enough for the final quote to match. The result spans both fields. Removing the outer quotes now leaves two stray quotes and a space inside what the refund tool treats as an identifier.",
          "A lazy star in `\".*?\"` tries the closing quote at the earliest opportunity. For this simple format `\"[^\"\\n]*\"` states the field rule more directly. Each character inside must be neither a quote nor a newline. An empty pair of quotes is still legal because the star allows zero characters. If the mail exporter supports escaped quotes, this rule needs to account for that convention before the desk relies on it."], 
      c: ["warn","Exclude the closing delimiter when the field cannot contain it."], bad: ["mail"], o: {"mem":{"l":"Quoted notes","c":["\"7314\" \"late\"","greedy .*","both fields"],"hl":[2]}}, 
      f: [["mail","mem","bad","greedy .*"]], note: "r'\"[^\"\\n]*\"'", m: ["\"7314\" \"late\"","greedy .*","both fields"] },
    { tag: "CONCEPT", n: "Capture slots", h: "What survives when a group repeats?", 
      p: ["On `#7314` the pattern `#([0-9])+` leaves `4` in group one. Every pass through the parentheses replaces that slot with the latest digit. The match object still gives the complete matched text through `m[0]`. Move the plus inside the parentheses in `#([0-9]+)` and `m[1]` now holds all four digits together. Capture numbers follow the order of opening capturing parentheses in the pattern.",
          "A forwarded reference may include a shipment suffix. With `(?:Order )?#([0-9]+)(?:-([A-Z]))?` on the same text, `m.groups()` returns `('7314', None)`. The optional suffix took no part in the match. An empty string would mean a group actually matched zero characters. The two structural groups beginning with `(?:` arrange the optional pieces without taking up slots in the tuple the support tool unpacks."], 
      c: ["key","Put the repetition inside the capture to keep the complete number."], on: ["hit"], o: {"mem":{"l":"Capture slots","c":["#7314","#([0-9])+","group 1 = 4"],"hl":[2]}}, 
      f: [["hit","mem","good","#([0-9])+"]], note: "m[1]", m: ["#7314","#([0-9])+","group 1 = 4"] },
    { tag: "PROBLEM", n: "A trailing newline", h: "Will a copied number pass validation?", 
      p: ["The copied field `\"7314\\n\"` passes `re.match(r\"[0-9]{4}$\", field)`. By default the dollar anchor can succeed just before a final newline as well as at the end. The match consumes four characters and leaves the newline behind. Passing the original field to the database can still fail, even though the agent saw a green check beside the order number in the refund form.",
          "Use `search` to locate a reference anywhere in a customer’s message. Use `match` to require a prefix at the beginning of the string. For a field already separated from the message, `fullmatch` requires the pattern to consume the entire field. A four-digit full match rejects this copy. If the desk accepts a line terminator, remove it explicitly before validation and store the resulting checked value."], 
      c: ["warn","Use fullmatch when every character in the field must belong."], bad: ["field"], o: {"mem":{"l":"A trailing newline","c":["\"7314\\n\"","match with $","accepted"],"hl":[2]}}, 
      f: [["field","mem","bad","match with $"]], note: "re.fullmatch(r\"[0-9]{4}\", field)", m: ["\"7314\\n\"","match with $","accepted"] },
    { tag: "CONCEPT", n: "Evidence spans", h: "How can an agent see both mentions?", 
      p: ["In `#7314 #7314` the two occurrences occupy spans `(0, 5)` and `(6, 11)`. Iterate with `finditer` over `#[0-9]+` to receive a match object for each nonoverlapping occurrence in order. Each span includes the starting index and excludes the ending index. Slicing the original message with those bounds highlights exactly the reference the agent selected, even when both references contain identical text.",
          "With the same pattern, `findall` returns a list of complete matching strings. Add one capture around the digits and the list contains just the numbers as strings. Capture the hash separately too and each result becomes a tuple of two strings. An optional capture that misses contributes an empty string here. Switching to match objects preserves the distinction between that absence and an actual empty capture."], 
      c: ["key","Keep a match object when the agent needs the original location."], on: ["hit"], o: {"mem":{"l":"Evidence spans","c":["#7314 #7314","finditer","0–5 and 6–11"],"hl":[2]}}, 
      f: [["hit","mem","good","finditer"]], note: "m.span()", m: ["#7314 #7314","finditer","0–5 and 6–11"] },
    { tag: "CONCEPT", n: "Mail layout", h: "Which flags help with a forwarded label?", 
      p: ["In `\"Re:\\nORDER 7314\"` the desk wants `^order` to find `ORDER` on the second line. Combine `re.IGNORECASE` with `re.MULTILINE` using the bitwise OR operator. The first flag tolerates the change in letter case. The second lets `^` match after a newline and `$` before a newline within the body. A search can then reach the forwarded label even with the greeting above it.",
          "Turning on `re.DOTALL` lets a dot consume a newline. That can pull a quoted reply into a match intended for the current customer’s note. For a longer date rule, `re.VERBOSE` allows layout whitespace and comments that explain the year and month fields. In that mode put a literal space or hash inside a class such as `[ ]` or `[#]` so it survives pattern parsing."], 
      c: ["key"," re.M)"], on: ["mail"], o: {"mem":{"l":"Mail layout","c":["Re:\\nORDER 7314","^order with I, M","ORDER"],"hl":[2]}}, 
      f: [["mail","mem","good","^order with I, M"]], note: "re.search(r\"^order\", body, re.I ", m: ["Re:\\nORDER 7314","^order with I, M","ORDER"] },
    { tag: "THEORY", n: "Customer labels", h: "Should the desk compile every search again?", 
      p: ["A merchant asks the desk to recognize `A+B` before an order number. Pass that label through `re.escape` to get `A\\+B` for the pattern. Otherwise the plus would repeat the preceding letter and could admit `AAAB`. Append the digit rule separately. Escaping the finished pattern would also neutralize the syntax the desk needs to capture an order number from the message.",
          "Build the stable rule with `re.compile` when loading that merchant’s settings. Its methods reuse the parsed pattern and flags for every incoming message. The module functions also cache recent patterns, so a few recurring searches seldom justify a rewrite for speed alone. CPython’s cache size and eviction policy are implementation details. Keeping a compiled object matters more when many other merchants’ rules could displace it."], 
      c: ["key","Escape the label separately and retain a frequently used compiled rule."], on: ["rule"], o: {"mem":{"l":"Customer labels","c":["A+B","re.escape","A\\+B"],"hl":[2]}}, 
      f: [["rule","mem","good","re.escape"]], note: "re.compile(re.escape(label) + r\" ([0-9]+)\")", m: ["A+B","re.escape","A\\+B"] },
    { tag: "INTERVIEW", n: "Choosing a parser", h: "When would you not use a regular expression?", 
      p: ["An extracted delivery date of `2025-02-29` has the expected shape. Passing it to `date.fromisoformat` raises `ValueError` because February ended a day earlier that year. I would use a short pattern to locate candidates in the prose and a calendar parser to decide which dates exist. A rule that tried to encode leap years in the inbox search would make the support policy hard to review.",
          "I would parse a JSON receipt with `json.loads` and use an HTML parser to find visible text in a formatted reply. Quoting and nesting affect where those fields end. For an address header I would use the `email` package and treat delivery verification as a separate step. If the desk simply needs to detect the fixed substring `refund`, Python’s `in` operator already expresses that test."], 
      c: ["key","Give calendar rules and structured documents to their own parsers."], on: ["field"], o: {"mem":{"l":"Choosing a parser","c":["2025-02-29","date.fromisoformat","ValueError"],"hl":[2]}}, 
      f: [["field","mem","good","date.fromisoformat"]], note: "date.fromisoformat(candidate)", m: ["2025-02-29","date.fromisoformat","ValueError"] },
    { tag: "RECAP", n: "The refund record", h: "Which evidence belongs on the ticket?", 
      p: ["The final message reads `Order #7314 on 2024-02-29`. The order rule captures `7314` as text and the date rule locates a separate candidate after it. Keeping the identifier as text preserves leading zeroes on other orders. Record the span of the digits themselves with `order.span(1)` so the agent can highlight the number without selecting the label and the hash sign.",
          "The calendar accepts this leap day. A second order in the quoted history would leave the date’s ownership uncertain, even if every individual match were valid. Show both spans to the agent instead of pairing separate lists by position. Once the agent selects the intended order, validate the edited field as a whole and save the checked number alongside the confirmed delivery date."], 
      c: ["key","Keep the original evidence beside each validated field."], on: ["field"], o: {"mem":{"l":"The refund record","c":["Order #7314 on 2024-02-29","extract","7314"],"hl":[2]}}, 
      f: [["field","mem","good","extract"]], note: "order.group(1)", m: ["Order #7314 on 2024-02-29","extract","7314"], 
      table: [["Inbox task","Tool"],["Locate a label","`search` scans for a starting position."],["Require a prefix","`match` starts at the beginning."],["Validate an entry","`fullmatch` consumes the field."],["Collect values","`findall` depends on the captures."],["Highlight text","`finditer` preserves the spans."],["Accept a literal label","`re.escape` protects its punctuation."]] },
  ],
  code: {"title":"PYTHON","name":"inbox.py",src: `import re

body = "Re:\\nORDER #7314 on 2024-02-29\\nOrder: 0042"
orders = re.compile(
    r"""
    ^order
    [ \\t]* [:#]? [ \\t]*
    ([0-9]{4})  # database number
    \\b
    """,
    re.IGNORECASE | re.MULTILINE | re.VERBOSE,
)

for hit in orders.finditer(body):
    print(hit[1], hit.span(1))
print(orders.findall(body))
print(bool(orders.match(body)))
print(orders.search(body)[0])`, out: `7314 (11, 15)
0042 (37, 41)
['7314', '0042']
False
ORDER #7314
`},
  codes: [{"title":"PYTHON","name":"fields.py",src: `from datetime import date
import re

number = re.compile(r"[0-9]{4}")
for field in ("7314", "7314\\n", "٧٣١٤"):
    print(repr(field), bool(number.fullmatch(field)))

body = "Order #7314 on 2024-02-29. Reply: 2025-02-29"
dates = re.compile(r"\\b[0-9]{4}-[0-9]{2}-[0-9]{2}\\b")
for hit in dates.finditer(body):
    try:
        delivery = date.fromisoformat(hit[0])
    except ValueError:
        print("Check", hit[0])
    else:
        print("Valid", delivery, hit.span())`, out: `'7314' True
'7314\\n' False
'٧٣١٤' False
Valid 2024-02-29 (15, 25)
Check 2025-02-29
`}],
  quiz: [
    ["Which pattern restricts a digit to the database alphabet?",["`\\w`","`[0-9]`","`\\d`"],1,"The explicit range contains ten ASCII digits."],
    ["Which call preserves the span of every reference?",["`finditer`","`findall`","`match`"],0,"Each match object carries its own source indices."],
    ["What does `([0-9])+` capture in group one on `7314`?",["`7314`","`7`","`4`"],2,"Each repetition overwrites the captured digit."],
  ],
  cheat: ["Write boundary patterns in raw strings.","Use `[ \\t]` for a horizontal gap.","Quantifiers repeat one preceding unit.","Use `(?:...)` for structure.","`fullmatch` checks the entire entry.","`span(1)` locates the first capture.","Validate date candidates with a calendar parser."],
}),
'regex-advanced': lesson({
  min: 30,
  learn: ["Compare client fields","Assert context","Return literal masks","Explain retries","Bound rejection cost","Detect skipped tokens"],
  met: ["Input","Operation","Result"],
  boxes: [["line","Log line","doc","raw entry"],["rule","Pattern","layers","field rules"],["edit","Export","doc","masked text"],["scan","Tokens","clock","cursor"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "One slow line", h: "Why did a small batch stall the log cleaner?", 
      p: ["The web shop sends ten lines through its log cleaner and all ten finish before the next order arrives. Each entry ends with a marker that tells the cleaner where the request field stops. The next entry has lost that marker. The worker stays busy on this one line while new checkout events accumulate behind it and the operations dashboard falls further behind.",
          "Every successful test gave the pattern an easy place to stop. On the damaged entry the engine may have to rule out many ways of assigning the same characters to neighboring parts of the pattern. Keep one short damaged sample beside the ordinary log records. Give the cleaner a clear rule for rejecting that sample before adding more fields to the nightly report."], 
      c: ["key","Include a missing terminator in the cleaner’s regression tests."], on: ["line"], o: {"mem":{"l":"One slow line","c":["10 lines","clean","10 finished"],"hl":[2]}}, 
      f: [["line","mem","good","clean"]], note: "clean(line)", m: ["10 lines","clean","10 finished"] },
    { tag: "CONCEPT", n: "Same client", h: "How can one record confirm its own address?", 
      p: ["The field `ip=10.0.0.8` matches `ip=(?P<ip>[0-9.]+)`. The name inside the opening group gives the cleaner a stable key for the captured address. Calling `m.groupdict()` produces a mapping with `ip` set to `10.0.0.8`. Inserting a timestamp capture before the address can change its group number, but the code that removes the client address from the report still finds it by the original field name.",
          "A second field records the client again after the proxy forwards the request. Extend the pattern with ` client=(?P=ip)` and use a full match to require the same spelling through the end of the line. Repeating the digit class would admit a different address. This check establishes agreement between fields. A separate address parser must still decide whether the shared spelling represents a valid IP address."], 
      c: ["key","A backreference checks the spelling captured earlier in this match."], on: ["rule"], o: {"mem":{"l":"Same client","c":["ip=10.0.0.8","capture ip","10.0.0.8"],"hl":[2]}}, 
      f: [["rule","mem","good","capture ip"]], note: "m.groupdict()[\"ip\"]", m: ["ip=10.0.0.8","capture ip","10.0.0.8"] },
    { tag: "CONCEPT", n: "Context checks", h: "Can the cleaner select only the numeric value?", 
      p: ["In `id=42;` the cleaner must select just `42` at indices three through four. The positive lookbehind `(?<=id=)` checks the three preceding characters at the current position. The digit class then consumes the value. A positive lookahead `(?=;)` requires a semicolon immediately ahead. The resulting half-open span is `(3, 5)`, leaving both pieces of punctuation in place for the next cleaning pass.",
          "Python’s `re` requires a fixed width inside lookbehind. Trying `(?<=id=\\s*)` to allow extra spaces fails at compilation because the engine cannot determine how far to step back. Consume the prefix and variable gap in the main pattern instead, then read a named capture for the value. A negative lookahead such as `(?![0-9])` can exclude another digit without consuming the following separator."], 
      c: ["key","Assertions inspect context without adding it to the matched span."], on: ["line"], o: {"mem":{"l":"Context checks","c":["id=42;","look around 42","span 3–5"],"hl":[2]}}, 
      f: [["line","mem","good","look around 42"]], note: "r\"(?<=id=)[0-9]+(?=;)\"", m: ["id=42;","look around 42","span 3–5"] },
    { tag: "SOLUTION", n: "Rewrite fields", h: "How do you append a zero to a capture?", 
      p: ["A test export changes `id=42` to `id=420` by appending a zero to the first numeric field. Capture the digits and pass `r\"\\g<1>0\"` as the replacement to `re.sub`. The brackets mark the end of the group number. Writing `r\"\\10\"` would request group ten. With a group named `id` the equivalent template is `r\"\\g<id>0\"`, which survives a change in capture order during later maintenance.",
          "For a field that needs arithmetic, supply a function as the replacement. It receives a match object for each selected occurrence and must return the replacement string. The cleaner can convert the captured value to an integer, adjust it and format the result. Use `count=1` to change just the first occurrence. Passing count positionally to the module function has been deprecated since Python 3.13."], 
      c: ["tip","Use explicit group delimiters before literal digits."], on: ["edit"], o: {"mem":{"l":"Rewrite fields","c":["id=42","append 0","id=420"],"hl":[2]}}, 
      f: [["edit","mem","good","append 0"]], note: "re.sub(r\"([0-9]+)\", r\"\\g<1>0\", line, count=1)", m: ["id=42","append 0","id=420"] },
    { tag: "PROBLEM", n: "Literal masks", h: "Why does a customer’s mask change in transit?", 
      p: ["A shop administrator chooses the two characters `\\1` as a mask for a request field. The cleaner passes that text directly as the replacement string for a pattern whose first group contains the old value. The substitution inserts the original captured value back into the public log. A test that only checks whether a substitution occurred would miss the disclosure entirely.",
          "Use `lambda m: mask` as the replacement when the entire mask comes from the settings page. The result of the function goes straight into the cleaned text. Calling `re.escape` would prepare the mask for pattern syntax and could introduce extra backslashes in the output. Compare the finished field against the exact configured string in tests, including a mask containing a literal backslash followed by a digit."], 
      c: ["warn","Return a literal mask from a callback to bypass template parsing."], bad: ["edit"], o: {"mem":{"l":"Literal masks","c":["\\1","template group 1","old value"],"hl":[2]}}, 
      f: [["edit","mem","bad","template group 1"]], note: "re.sub(pattern, lambda m: mask, line)", m: ["\\1","template group 1","old value"] },
    { tag: "THEORY", n: "Retry points", h: "What happens when a suffix needs a digit back?", 
      p: ["A legacy shop record ends in `482`. The field rule `[0-9]+2` initially takes all three digits into the greedy repeat. The final literal then has no input left. The engine backs up to an earlier choice and tries the suffix again with the repeat covering only `48`. The remaining digit satisfies the literal and the whole field now passes the check.",
          "Think of a retry point as enough information to resume a different choice with the right input position and captures. A branch can leave another branch available, just as a repeat can leave a shorter length available. CPython manages this bookkeeping inside its matching engine. A failed guess need not appear in the final captures, so inspecting the successful match alone can hide considerable work."], 
      c: ["key","Greedy repetition records ways to shorten an earlier choice."], on: ["rule"], o: {"mem":{"l":"Retry points","c":["482","[0-9]+2","48 then 2"],"hl":[2]}}, 
      f: [["rule","mem","good","[0-9]+2"]], note: "re.fullmatch(r\"([0-9]+)2\", \"482\")", m: ["482","[0-9]+2","48 then 2"] },
    { tag: "PROBLEM", n: "Too many splits", h: "How many ways can four letters be divided?", 
      p: ["Reduce the damaged request field to `aaaa` and the rule to `(a+)+b`. Each of the three gaps between letters can either divide two runs or stay inside one run. That gives eight ways to partition the complete run before testing the missing terminator. A run of length `n` has `2 ** (n - 1)` such partitions. This counts partitions rather than individual engine instructions.",
          "The outer repeat can try different numbers of runs while the inner repeat changes their lengths. Every complete partition reaches the same missing letter. This is catastrophic backtracking. A log field controlled by a visitor can therefore consume a worker’s time and delay unrelated orders, a denial of service known as ReDoS. Count the possibilities on paper and keep any regression example deliberately short."], 
      c: ["warn","Nested repeats can make the cost of rejecting a record grow exponentially."], bad: ["rule"], o: {"mem":{"l":"Too many splits","c":["aaaa","3 gaps","8 ways"],"hl":[2]}}, 
      f: [["rule","mem","bad","3 gaps"]], note: "2 ** (4 - 1)", m: ["aaaa","3 gaps","8 ways"] },
    { tag: "SOLUTION", n: "Commit a run", h: "When may the engine discard retry points?", 
      p: ["For the field `aaab` the pattern `a++b` consumes all three copies of the first letter and then matches the terminator. Python 3.11 added possessive quantifiers. A possessive plus requires at least one occurrence and refuses to give any back. A possessive star written `*+` permits an empty run with the same commitment. Here the terminator can never be part of the repeated class.",
          "An atomic group such as `(?>a+)` discards internal retry points once the engine leaves the group. That can change which records pass. For the earlier numeric suffix rule, `[0-9]++2` consumes even the required final digit and cannot return it. Check that every accepted log entry still has a valid split after the change. A faster cleaner that silently rejects valid orders would corrupt the report."], 
      c: ["tip","Commit only when the next field cannot need part of the run."], on: ["rule"], o: {"mem":{"l":"Commit a run","c":["aaab","a++b","full match"],"hl":[2]}}, 
      f: [["rule","mem","good","a++b"]], note: "re.fullmatch(r\"a++b\", \"aaab\")", m: ["aaab","a++b","full match"] },
    { tag: "SOLUTION", n: "Bounded records", h: "What removes the ambiguity altogether?", 
      p: ["The damaged field `aaaa` fails a full match against `a+b`. A single run now owns every repeated letter. There is no second repeat to divide the same text into groups. The digit and address fields in the actual log can follow the same principle. Give each value a class that excludes its separator and require the complete record to follow the expected sequence.",
          "Set a maximum record length at intake and route oversized entries away from the matching path. Anchoring a check at the beginning avoids a fresh search from each later position, while `fullmatch` also rejects trailing junk. Neither measure by itself repairs an ambiguous repeat. The standard `re` module offers no match timeout, so enforce the size limit before the worker enters the engine."], 
      c: ["tip","Limit record size before matching and give each delimiter one owner."], on: ["line"], o: {"mem":{"l":"Bounded records","c":["aaaa","fullmatch a+b","rejected"],"hl":[2]}}, 
      f: [["line","mem","good","fullmatch a+b"]], note: "re.fullmatch(r\"a+b\", field)", m: ["aaaa","fullmatch a+b","rejected"] },
    { tag: "CONCEPT", n: "Token gaps", h: "Which character did the tokenizer skip?", 
      p: ["The line `id@42` contains a gap at index two if the tokenizer recognizes only names and numbers. Compile `(?P<NAME>[a-z]+)|(?P<NUM>[0-9]+)` and iterate with `finditer`. Each branch has a named outer group. The match attribute `lastgroup` identifies which branch supplied the token. The iterator can quietly advance over the unexpected sign and still report a name followed by a number to the log parser.",
          "Keep a cursor at the end of the last accepted token, starting at zero. Compare it with the next match’s start before dispatching that token. A difference exposes the exact skipped slice. After the loop, compare the cursor with the line length to catch trailing garbage or a line containing no recognized tokens. Give legal spaces their own branch so the check accounts for every character."], 
      c: ["key","Check the cursor before each token and again after the loop."], on: ["scan"], o: {"mem":{"l":"Token gaps","c":["id@42","finditer","gap at 2"],"hl":[2]}}, 
      f: [["scan","mem","good","finditer"]], note: "hit.start() != cursor", m: ["id@42","finditer","gap at 2"] },
    { tag: "PROBLEM", n: "Branch order", h: "Why did a type token lose its final letter?", 
      p: ["The shop’s filter language uses `int` for an integer conversion. A tokenizer beginning with `in|int` consumes `in` and leaves the final letter for the next token. The engine tries alternatives in written order at a given position. Once a branch allows the whole pattern to succeed there, a later branch gets no chance to improve the length of the result.",
          "Reversing these two branches works for this pair, but a field named `internal` would still lose its prefix. Read a complete identifier into one named group and then classify its spelling against the keyword table. For operators such as double equals and single equals, put the longer spelling first. With `fullmatch`, leftover input can force the first branch to fail and give the longer branch a chance."], 
      c: ["warn","int\", \"int\")[0]"], bad: ["scan"], o: {"mem":{"l":"Branch order","c":["int","in|int","in"],"hl":[2]}}, 
      f: [["scan","mem","bad","in or int"]], note: "re.match(r\"in", m: ["int","in or int","in"] },
    { tag: "INTERVIEW", n: "Incident response", h: "A regex makes the server hang. What do you do?", 
      p: ["I would pause the checkout log export and hold its queue while keeping unsanitized records out of the public report. I would check a worker profile to see whether the time is going into matching or into the replacement callback. The distinction matters because a slow lookup inside the callback for each address would survive every change to the pattern’s quantifiers.",
          "For a matching problem I would identify the affected rule and reduce a sanitized failing record to a short near miss. I would remove overlapping repetitions, impose an input bound and test the ordinary and rejected cases side by side. Before draining the backlog I would compare redacted outputs and measure rejection time on small increasing sizes. A fast path that leaks raw fields cannot go live."], 
      c: ["key","Contain the backlog before investigating a small failing sample."], on: ["line"], o: {"mem":{"l":"Incident response","c":["checkout log","pause export","queue held"],"hl":[2]}}, 
      f: [["line","mem","good","pause export"]], note: "len(line)", m: ["checkout log","pause export","queue held"] },
    { tag: "RECAP", n: "Release check", h: "What lets a cleaned line enter the report?", 
      p: ["The shop expects `id=42` to become `id=XX` in the public report. The cleaner checks the input length, recognizes the complete field and finds the value by its capture name. A callback returns the configured mask literally. The release test compares the output with the expected line so that accidentally expanding a reference back into customer data cannot pass unnoticed during a deployment.",
          "The same test suite includes a missing delimiter, an unexpected operator and a longer identifier starting with a keyword. The first checks the rejection path, the second exercises the cursor and the third guards token boundaries. Keep those cases with the rule when the export format changes. A new branch can alter how an older line is split even when the new examples all pass."], 
      c: ["key","Publish only records whose entire input and final redaction have been checked."], on: ["edit"], o: {"mem":{"l":"Release check","c":["id=42","mask digits","id=XX"],"hl":[2]}}, 
      f: [["edit","mem","good","mask digits"]], note: "mask = \"XX\"", m: ["id=42","mask digits","id=XX"], 
      table: [["Log problem","Response"],["Repeated address","Use `(?P=ip)` for agreement."],["Keep delimiters","Check context with assertions."],["Literal mask","Return it from a function."],["Ambiguous runs","Simplify before adding atomic groups."],["Unexpected gap","Compare each start with the previous end."],["Keyword prefix","Classify a complete identifier."]] },
  ],
  code: {"title":"PYTHON","name":"redact.py",src: `import re

pair = re.compile(r"ip=(?P<ip>[0-9.]+) client=(?P=ip)")
for line in ("ip=1.2.3.4 client=1.2.3.4",
             "ip=1.2.3.4 client=1.2.3.5"):
    hit = pair.fullmatch(line)
    if hit:
        print("same", hit.groupdict()["ip"])
    else:
        print("review")

record = "id=42; id=87;"
digits = re.compile(r"(?<=id=)[0-9]+(?=;)")
mask = r"\\1"
print(digits.sub(lambda m: mask, record))
print(digits.sub("XX", record, count=1))`, out: `same 1.2.3.4
review
id=\\1; id=\\1;
id=XX; id=87;
`},
  codes: [{"title":"PYTHON","name":"tokens.py",src: `import re

token = re.compile(
    r"(?P<NAME>[a-z]+)|(?P<EQ>==|=)|(?P<NUM>[0-9]+)"
)

def scan(line):
    cursor = 0
    for hit in token.finditer(line):
        if hit.start() != cursor:
            print("gap", cursor)
            return
        print(hit.lastgroup, hit[0])
        cursor = hit.end()
    if cursor != len(line):
        print("gap", cursor)

scan("int==42")
scan("id@42")
scan("id=7!")`, out: `NAME int
EQ ==
NUM 42
NAME id
gap 2
NAME id
EQ =
NUM 7
gap 4
`}],
  quiz: [
    ["Which test compares a later address to the captured spelling?",["`(?P=ip)`","`(?P<ip>.+)`","`(?:ip)`"],0,"A named reference reuses the earlier match."],
    ["Which form keeps user backslashes literal in a substitution?",["`mask`","`re.escape(mask)`","`lambda m: mask`"],2,"Callback results bypass the template reader."],
    ["Which rule needs no nested repeat for a run ending in b?",["`(a+)+b`","`a+b`","`(a*)*b`"],1,"One run describes the entire prefix."],
  ],
  cheat: ["Use `groupdict()` to access fields by name.","Lookbehind in `re` needs fixed width.","Write `count=1` to limit replacements.","A possessive repeat never returns characters.","Check length before calling the matcher.","Tokenize with named branches and a cursor."],
}),
'enums-deep': lesson({
  min: 30,
  learn: ["Validate order codes","Look up canonical members","Detect aliases","Separate codes and labels","Check permission masks","Restore JSON states"],
  met: ["Input","Operation","Result"],
  boxes: [["order","Order","doc","packing station"],["state","Member","layers","state rules"],["rights","Clerk","user","permissions"],["wire","Receipt","doc","external values"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "A silent typo", h: "Which order disappeared from the shipping report?", 
      p: ["A packing station sends `shiped` to the shop and the database saves exactly that text. The shipping report selects rows marked `shipped`, so the parcel leaves the warehouse without appearing on the report. The payment service still sees a paid order and the customer receives a reminder. A successful write told the operator nothing about whether the shop recognized the new state.",
          "Define the states the shop understands in a class derived from `Enum`. Convert incoming text to a member before applying a transition or writing a row. A spelling outside the declared values can then fail at the packing station while the parcel is still available for inspection. Keep that conversion in one place so a second import path cannot silently reintroduce the typo."], 
      c: ["key","Check the state before an order reaches storage."], on: ["order"], o: {"mem":{"l":"A silent typo","c":["shiped","save text","shiped"],"hl":[2]}}, 
      f: [["order","mem","good","save text"]], note: "row[\"state\"] = \"shiped\"", m: ["shiped","save text","shiped"] },
    { tag: "THEORY", n: "Two lookups", h: "How many paid members does the shop create?", 
      p: ["The database sends `\"paid\"` and `State(\"paid\")` returns `State.PAID`. The enum class created the member when the class definition ran. Calling the class with a known value finds that existing object. A second lookup by the declared name using `State[\"PAID\"]` reaches the very same object. The identity test with `is` succeeds even if two different services in the shop supplied the lookup strings.",
          "The member exposes `\"PAID\"` through its `name` and `\"paid\"` through its `value`. Swapping the two lookup forms can raise `KeyError` for a missing name or `ValueError` for a missing value. Iterating over `State` visits the canonical members in definition order. That order can drive a menu, but it says nothing about whether a customer may cancel an order after payment."], 
      c: ["key","A value lookup and a name lookup can return the same member."], on: ["state"], o: {"mem":{"l":"Two lookups","c":["paid","State(\"paid\")","State.PAID"],"hl":[2]}}, 
      f: [["state","mem","good","State(\"paid\")"]], note: "State(\"paid\") is State[\"PAID\"]", m: ["paid","State(\"paid\")","State.PAID"] },
    { tag: "PROBLEM", n: "Equality leaks", h: "Why did a second kind of code unlock a branch?", 
      p: ["With a plain enum, `State.PAID` compares unequal to `\"paid\"` even though that string is its value. A handler that checks the member against raw input therefore skips its paid branch. Convert the input to a member first. If existing interfaces demand strings, `StrEnum`, available since Python 3.11, makes members behave as strings and allows equality with the corresponding text in the payload.",
          "This convenience changes dictionary behavior. A payment status and a delivery status from different string enums can share a key when both carry the same text. The later insertion replaces the earlier entry. Similarly, `IntEnum` members compare equal to matching integers and can compare equal across unrelated enum classes. A numeric permission code could therefore collide with an order state in a shared lookup table."], 
      c: ["warn","Primitive equality can erase distinctions between unrelated kinds of code."], bad: ["state"], o: {"mem":{"l":"Equality leaks","c":["State.PAID","compare to \"paid\"","False"],"hl":[2]}}, 
      f: [["state","mem","bad","compare to \"paid\""]], note: "State.PAID == \"paid\"", m: ["State.PAID","compare to \"paid\"","False"] },
    { tag: "CONCEPT", n: "Automatic codes", h: "What happens to stored numbers after an insertion?", 
      p: ["Declare `NEW` and `PAID` in that order with `auto()` in a plain enum. The default numbering gives them values one and two. Insert `CHECKING` between them in the next release and the old number two now means the order is being checked. A database full of previously paid orders could move backwards in the workflow without a single row having been edited.",
          "In a `StrEnum` the default generator lowercases the member name. A declaration of `AWAITING_PAYMENT` therefore produces the value `\"awaiting_payment\"`. Inserting a neighbor leaves that spelling intact, but renaming the member changes the generated string. Give public values explicit assignments when records must outlive refactors. Automatic values work well for private categories used only during one run of the shop’s importer."], 
      c: ["key","Assign stable external values explicitly before storing order states."], on: ["state"], o: {"mem":{"l":"Automatic codes","c":["NEW, PAID","auto()","1, 2"],"hl":[2]}}, 
      f: [["state","mem","good","auto()"]], note: "PAID = auto()", m: ["NEW, PAID","auto()","1, 2"] },
    { tag: "PROBLEM", n: "Duplicate values", h: "Why did a state vanish from the menu?", 
      p: ["The shop declares `PAID = \"paid\"` and later adds `SETTLED = \"paid\"`. By default the second name becomes an alias of the first member. Looking up `State.SETTLED` returns the same object as `State.PAID` and its canonical name remains `PAID`. A menu built by iterating over the class shows only one entry, so a promised settlement action seems to have disappeared.",
          "Inspect `State.__members__` to see every declared name, including aliases. Keeping an old spelling as an alias can help a migration when callers still use name lookup. For genuinely different business events apply the `@unique` decorator to the enum class. It rejects duplicate values when the class is defined, giving the shop a chance to correct the settlement code before the menu ships."], 
      c: ["warn","Use unique when each declaration must represent a distinct state."], bad: ["state"], o: {"mem":{"l":"Duplicate values","c":["PAID = \"paid\"","SETTLED = \"paid\"","alias of PAID"],"hl":[2]}}, 
      f: [["state","mem","bad","SETTLED = \"paid\""]], note: "State.SETTLED is State.PAID", m: ["PAID = \"paid\"","SETTLED = \"paid\"","alias of PAID"] },
    { tag: "CONCEPT", n: "Member behavior", h: "Who decides whether an order can ship?", 
      p: ["The warehouse asks `State.PAID.can_ship` and receives `True`. Define `can_ship` as a property whose getter returns `self is State.PAID`. Inside the getter, `self` is the current member, so the same expression returns false for an order still awaiting payment. The dashboard and the packing station can now consult one rule without maintaining separate lists of states that allow dispatch from the warehouse.",
          "A method such as `can_move_to(target)` can inspect both the current member and a requested destination. Use a method when the decision needs an argument. Keep the tracking number on the particular order. Setting it on `State.SHIPPED` would attach one customer’s data to the single shared member seen by every shipped order and could overwrite the number another customer is waiting for."], 
      c: ["key","Keep state rules on the member and order data on the order."], on: ["order"], o: {"mem":{"l":"Member behavior","c":["State.PAID","can_ship","True"],"hl":[2]}}, 
      f: [["order","mem","good","can_ship"]], note: "return self is State.PAID", m: ["State.PAID","can_ship","True"] },
    { tag: "CONCEPT", n: "Member metadata", h: "Can one state carry a code and a label?", 
      p: ["The shop defines `PAID` with the pair `(\"paid\", \"Paid\")`. A custom `__init__(self, code, label)` receives those two arguments separately and can assign `self.label` for the receipt printer. With an ordinary enum and no custom value construction the complete tuple remains the member’s value. Saving a separate `self.code` attribute does nothing to change which input the class accepts for value lookup.",
          "If the database sends only `\"paid\"`, define `__new__` to build the member with `object.__new__(cls)` and set `obj._value_ = code` before returning it. The initializer can still attach the display label. The class now indexes members by the stable code alone. Changing the receipt wording leaves existing rows readable, and duplicate code checks no longer depend on whether two labels happen to agree."], 
      c: ["key","Choose whether the entire tuple or only the stable code identifies a member."], on: ["state"], o: {"mem":{"l":"Member metadata","c":["PAID","(\"paid\", \"Paid\")","tuple value"],"hl":[2]}}, 
      f: [["state","mem","good","(\"paid\", \"Paid\")"]], note: "def __init__(self, code, label):", m: ["PAID","(\"paid\", \"Paid\")","tuple value"] },
    { tag: "CONCEPT", n: "Permission sets", h: "How can a clerk hold two permissions at once?", 
      p: ["The clerk has `READ` with value one and `SHIP` with value two. Combining them with `Access.READ | Access.SHIP` produces a `Flag` member whose value is three. Each independent permission occupies a different bit. The test `Access.SHIP in rights` checks that the required bit is present. With a combined requirement the same containment test demands every bit in that requirement before the clerk proceeds.",
          "Intersection with `&` keeps just the shared bits. A truth test on the result accepts any overlap, which could admit a clerk holding only part of a required combination. Inversion with `~` gives the remaining defined bits for ordinary flags. Since Python 3.11, iterating over a combination yields its individual nonzero single-bit members. Choose `IntFlag` when an existing integer interface needs the mask directly."], 
      c: ["key","Use containment for all required bits and intersection for any overlap."], on: ["rights"], o: {"mem":{"l":"Permission sets","c":["READ = 1, SHIP = 2","bitwise OR","3"],"hl":[2]}}, 
      f: [["rights","mem","good","bitwise OR"]], note: "rights = Access.READ | Access.SHIP", m: ["READ = 1, SHIP = 2","bitwise OR","3"] },
    { tag: "PROBLEM", n: "Unknown states", h: "What should happen when a partner changes case?", 
      p: ["A partner sends `\"PAID\"` to a class whose value is lowercase. The usual `State(\"PAID\")` raises `ValueError` because a value lookup never treats an uppercase string as a member name automatically. If the agreement permits case differences, implement the class method `_missing_`. It receives the failed value and can return the member whose stored string equals the lowercased input after a type check.",
          "Return `None` from the hook when no member fits and normal failure resumes. A feed reader could instead return an explicit `UNKNOWN` member and keep the raw value beside the order. That lets the dashboard display new partner states without granting dispatch rights. Silently converting every unexpected value to the same fallback would hide the difference between a spelling mistake and a newly introduced fraud hold."], 
      c: ["warn","Preserve unexpected input when a fallback might hide a new state."], bad: ["wire"], o: {"mem":{"l":"Unknown states","c":["PAID","State(\"PAID\")","ValueError"],"hl":[2]}}, 
      f: [["wire","mem","bad","State(\"PAID\")"]], note: "State(\"PAID\")", m: ["PAID","State(\"PAID\")","ValueError"] },
    { tag: "THEORY", n: "Class boundaries", h: "Why did the labels dictionary become a state?", 
      p: ["The shop adds `labels = {}` inside the order enum. During class creation this ordinary data assignment becomes a member named `labels`, so iterating over the states can now include a dictionary value. Lowercase spelling offers no exemption. Python 3.11 added `nonmember`. Wrapping the dictionary in `nonmember({})` keeps it available as a class attribute without adding a state to the menu.",
          "A regional shop also wants an extra state in a subclass. Python rejects extending an enum that already defines members, even if the subclass would add only methods. Put common receipt formatting on an enum base with no members and derive separate concrete classes from it. Their members keep distinct identities, so the regional importer must still translate its codes before passing them to the main warehouse."], 
      c: ["key","Mark helper data explicitly and share behavior through a memberless base."], on: ["state"], o: {"mem":{"l":"Class boundaries","c":["labels = {}","class creation","labels member"],"hl":[2]}}, 
      f: [["state","mem","good","class creation"]], note: "labels = nonmember({})", m: ["labels = {}","class creation","labels member"] },
    { tag: "CONCEPT", n: "Round trips", h: "What comes back from a JSON receipt?", 
      p: ["The default JSON encoder raises `TypeError` on the plain member `State.PAID`. Send its string value explicitly and the receipt contains ordinary JSON text. A `StrEnum` can pass through the encoder directly because it is a string subclass. In both cases `json.loads` returns a Python string with no reference to the order class. Call `State(value)` before consulting the member’s shipping property.",
          "Pickle can restore a member when its enum class remains importable and the saved value still resolves. Default enum pickling uses the member’s value, so reassigning an old numeric code may restore a different state. Keep classes at module scope for reliable lookup. Only unpickle trusted data because loading a malicious pickle can execute code. A partner’s receipt should use the explicit JSON contract."], 
      c: ["key","Reconstruct the intended class at the receiving boundary."], on: ["wire"], o: {"mem":{"l":"Round trips","c":["State.PAID","json.dumps","TypeError"],"hl":[2]}}, 
      f: [["wire","mem","good","json.dumps"]], note: "json.dumps(State.PAID.value)", m: ["State.PAID","json.dumps","TypeError"] },
    { tag: "INTERVIEW", n: "Choosing a type", h: "Enum, Literal or constants?", 
      p: ["A function accepting `\"paid\"` can advertise the allowed spellings with a `Literal` annotation. A static checker can flag a misspelled argument at a typed call site. Python still passes an arbitrary string from a decoded receipt at runtime. I would use the annotation for a small internal interface when the input has already been checked and the function needs only the spelling.",
          "For the shop’s order workflow I would choose an enum because the boundary needs a runtime lookup and several callers share transition rules. A module constant suits a single fixed header key that has no family of related behaviors. If an existing interface requires string equality I would weigh `StrEnum` against the risk of merging unrelated status keys. That choice changes how real dictionary lookups behave."], 
      c: ["key","Decide where invalid states must be detected and who owns the behavior."], on: ["order"], o: {"mem":{"l":"Choosing a type","c":["\"paid\"","Literal check","static only"],"hl":[2]}}, 
      f: [["order","mem","good","Literal check"]], note: "Literal[\"paid\", \"shipped\"]", m: ["\"paid\"","Literal check","static only"] },
    { tag: "RECAP", n: "Dispatch decision", h: "What must the packing station verify?", 
      p: ["The order is `PAID` and the clerk holds `SHIP`. The packing station allows dispatch because the state property permits it and the required permission is present. Either check alone leaves a hole. A paid order gives a visitor no authority to dispatch it, while an authorized clerk still needs the shop to confirm payment before the parcel can leave the building.",
          "After a successful dispatch the shop saves the explicit shipped value and writes that same code to the JSON receipt. The next reader reconstructs the member before checking any transition. An unknown partner code goes to review with its original spelling intact. The packing station can now show why an order stopped instead of leaving a misspelled state invisible to the shipping report."], 
      c: ["key","Check the order’s eligibility separately from the clerk’s authority."], on: ["rights"], o: {"mem":{"l":"Dispatch decision","c":["PAID and SHIP","check both","allow"],"hl":[2]}}, 
      f: [["rights","mem","good","check both"]], note: "state.can_ship and Access.SHIP in rights", m: ["PAID and SHIP","check both","allow"], 
      table: [["Shop task","Decision"],["Read a value","`State(value)`"],["Read a name","`State[name]`"],["Reject aliases","Apply `@unique`."],["Store a stable code","Assign an explicit value."],["Require all bits","`required in rights`"],["Test any overlap","`bool(required & rights)`"]] },
  ],
  code: {"title":"PYTHON","name":"states.py",src: `import json
from enum import Enum, unique

@unique
class State(Enum):
    NEW = "new"
    PAID = "paid"
    SHIPPED = "shipped"

    @property
    def can_ship(self):
        return self is State.PAID

    @classmethod
    def _missing_(cls, value):
        if isinstance(value, str):
            for item in cls:
                if item.value == value.lower():
                    return item
        return None

for raw in ("PAID", "new", "shiped"):
    try:
        state = State(raw)
    except ValueError:
        print("Review", raw)
    else:
        print(state.name, state.can_ship, json.dumps(state.value))`, out: `PAID True "paid"
NEW False "new"
Review shiped
`},
  codes: [{"title":"PYTHON","name":"access.py",src: `from enum import Flag, auto

class Access(Flag):
    READ = auto()
    SHIP = auto()
    REFUND = auto()

clerk = Access.READ | Access.SHIP
required = Access.SHIP | Access.REFUND
print([item.name for item in clerk])
print(Access.SHIP in clerk)
print(required in clerk)
print(bool(required & clerk))
print((~clerk).name)

clerk |= Access.REFUND
print(required in clerk)
print(clerk.value)`, out: `['READ', 'SHIP']
True
False
True
REFUND
True
7
`}],
  quiz: [
    ["Which input finds a member by name?",["`State(\"PAID\")`","`State[\"PAID\"]`","`State[\"paid\"]`"],1,"Square brackets select the declared name."],
    ["Where can an alias appear alongside its canonical name?",["`list(State)`","`State.PAID.name`","`State.__members__`"],2,"The mapping includes all names."],
    ["Which test requires every bit of `need`?",["`need in rights`","`bool(need & rights)`","`bool(need | rights)`"],0,"Containment checks the complete requirement."],
  ],
  cheat: ["Plain members preserve type distinctions.","`StrEnum` can compare equal to text.","Use stable explicit values for stored records.","A property can express state eligibility.","`_missing_` handles failed value lookups.","Decode JSON and reconstruct the member.","Keep order state separate from permissions."],
}),
'random-secrets-hashing': lesson({
  min: 30,
  learn: ["Replay practice draws","Sample ticket positions","Generate private links","Check file bytes","Authenticate a report","Consume a reset once"],
  met: ["Input","Operation","Result"],
  boxes: [["draw","Draw","layers","tickets"],["link","Reset","clock","one use"],["file","Report","doc","export bytes"],["account","Player","user","password record"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "A guessed link", h: "Why did a replayable draw put an account at risk?", 
      p: ["The lottery shop issues a reset link using the same `random` generator that drives its practice draws. Someone guesses the next link and reaches another player’s reset form. The developers chose that generator because it made a disputed practice draw easy to replay. The very property that helps them reproduce a ticket sequence makes it unsuitable for a value that grants account access.",
          "Separate the practice draw from the live service. The simulator needs a known starting point so an engineer can reproduce a reported result. The reset service needs fresh unpredictable bytes from the operating system through `secrets`. Keep bearer values out of the draw report and application logs. Anyone holding a valid link can present it, regardless of how carefully the shop generated it."], 
      c: ["key","A repeatable draw and a private reset link require different generators."], on: ["link"], o: {"mem":{"l":"A guessed link","c":["reset link","random","guessable"],"hl":[2]}}, 
      f: [["link","mem","good","random"]], note: "random.Random(seed)", m: ["reset link","random","guessable"] },
    { tag: "THEORY", n: "Replay state", h: "What must stay fixed to repeat a practice draw?", 
      p: ["The shop starts two practice generators with seed `17` and makes the same calls on both. Each generator starts with matching internal state. A deterministic rule produces a result and advances that state, so both streams agree at every corresponding step. Drawing an extra practice ticket from one stream changes its position. The generators can now disagree even though their original seeds still match.",
          "Python’s default `random.Random` uses the Mersenne Twister algorithm. The reproducibility promise for `random()` with a compatible seeder is narrower than a promise about every sampling helper across future versions. Save the Python version, ordered ticket population and sequence of operations with a disputed simulation. A seed alone cannot reconstruct a winning position if a later import sorts the tickets differently."], 
      c: ["key","A seed starts a sequence whose later positions depend on the calls made."], on: ["draw"], o: {"mem":{"l":"Replay state","c":["seed 17","same calls","same sequence"],"hl":[2]}}, 
      f: [["draw","mem","good","same calls"]], note: "rng = random.Random(17)", m: ["seed 17","same calls","same sequence"] },
    { tag: "CONCEPT", n: "Private generators", h: "Why does a prize test fail only in the whole suite?", 
      p: ["The prize test creates `rng = random.Random(23)`. This object owns its state, so a separate test choosing a promotional banner through the module functions cannot move the prize stream forward. Calling `random.seed(23)` instead would reset the module’s shared generator. A banner selection between that call and the prize draw would then consume part of the sequence the prize test’s assertion expected.",
          "Pass `rng` into the helper that picks the practice winner and use `rng.choice` inside it. Creating another generator with the same seed inside every call would repeatedly select the first outcome from a fixed population. Create one instance per simulation and reuse it across rounds. For a failing round, `getstate` and `setstate` allow the test to resume at the same point without replaying earlier rounds."], 
      c: ["key","Pass a generator into the draw instead of reseeding shared state."], on: ["draw"], o: {"mem":{"l":"Private generators","c":["seed 23","Random(23)","private state"],"hl":[2]}}, 
      f: [["draw","mem","good","Random(23)"]], note: "rng = random.Random(23)", m: ["seed 23","Random(23)","private state"] },
    { tag: "CONCEPT", n: "Ticket draws", h: "Can one ticket win twice in the same round?", 
      p: ["The practice drum holds tickets `A`, `B` and `C`. Drawing two with `rng.sample(tickets, 2)` selects distinct positions without replacement and leaves the original list intact. If a player owns two tickets, that player can still win twice. The distinction matters when a promotion promises one prize per person. In that case build the population from unique eligible players before drawing.",
          "For one pick use `choice` on a nonempty sequence. For repeated picks with replacement use `choices` and supply relative weights if the promotion calls for unequal chances. A ticket remains eligible after every pick. To put the whole list into random order, call `shuffle` on the mutable list itself. It returns `None`, so assigning that return value back to the ticket variable loses the list."], 
      c: ["key","Specify whether winning removes a ticket from the current draw."], on: ["draw"], o: {"mem":{"l":"Ticket draws","c":["A, B, C","sample two","distinct positions"],"hl":[2]}}, 
      f: [["draw","mem","good","sample two"]], note: "rng.sample(tickets, 2)", m: ["A, B, C","sample two","distinct positions"] },
    { tag: "PROBLEM", n: "Uneven buckets", h: "What goes wrong when a byte chooses a digit?", 
      p: ["A uniform byte has `256` possible values. Taking its remainder modulo `10` distributes the first `250` evenly among ten ticket digits. The remaining six give digits zero through five an extra chance each. Those digits occur in 26 cases apiece while the others occur in 25. Use `rng.randrange(10)` for an unbiased practice digit and `secrets.randbelow(10)` when the digit must also be unpredictable.",
          "There is a second trap before the draw even starts. Since Python 3.11, passing a set directly to `random.sample` raises `TypeError` because the population must be a sequence. For a collection of unique ticket strings, sorting the set produces a stable list. Merely converting it to a list can yield a different order after a process restart and change the simulated winner."], 
      c: ["warn","Use a bounded draw whose range matches the number of outcomes."], bad: ["draw"], o: {"mem":{"l":"Uneven buckets","c":["256 values","remainder by 10","6 extra values"],"hl":[2]}}, 
      f: [["draw","mem","bad","remainder by 10"]], note: "rng.randrange(10)", m: ["256 values","remainder by 10","6 extra values"] },
    { tag: "SOLUTION", n: "Secret bytes", h: "How long is the link the shop sends?", 
      p: ["The reset service requests `32` random bytes with `secrets.token_urlsafe(32)`. The current unpadded URL-safe Base64 representation occupies 43 characters. The argument measures random input bytes, so shortening the finished string to 32 characters would discard part of the generated material. The alternative `secrets.token_hex(32)` represents the same amount of randomness with 64 hexadecimal characters. Choose an encoding that the mail route preserves intact.",
          "For a ticket code drawn from a restricted alphabet, `secrets.choice` selects one element using the operating system’s randomness. Keep the alphabet free of duplicate symbols if every symbol should have equal weight. For an unpredictable integer below an exclusive upper bound, use `secrets.randbelow`. Test the resulting lengths and permitted characters without printing a live reset token or recording it in a failing assertion."], 
      c: ["tip","Specify the number of random bytes separately from the display length."], on: ["link"], o: {"mem":{"l":"Secret bytes","c":["32 bytes","token_urlsafe","43 characters"],"hl":[2]}}, 
      f: [["link","mem","good","token_urlsafe"]], note: "secrets.token_urlsafe(32)", m: ["32 bytes","token_urlsafe","43 characters"] },
    { tag: "THEORY", n: "File fingerprints", h: "Why can a tiny edit change the whole receipt digest?", 
      p: ["The shop changes the single receipt byte `A` to `@`, a difference of one bit. SHA-256 produces a very different fingerprint while the digest still occupies 32 bytes. Each input bit can affect many output bits. Comparing against a trusted digest can expose changes to the ticket export, but the fingerprint contains no instructions for decrypting it back into the original receipt.",
          "Python’s built-in `hash` serves a different job in the ticket index. Dictionary lookup needs equal keys to have equal hashes during their use. String and bytes hashes normally include a per-process random salt, so another process may produce a different number for the same ticket. Even a repeatable built-in hash would be unsuitable as a cryptographic file digest for tomorrow’s audit."], 
      c: ["key","A file digest supports comparison while encryption supports recovery with a key."], on: ["file"], o: {"mem":{"l":"File fingerprints","c":["A to @","flip one bit","32-byte digest"],"hl":[2]}}, 
      f: [["file","mem","good","flip one bit"]], note: "hashlib.sha256(data).digest()", m: ["A to @","flip one bit","32-byte digest"] },
    { tag: "CONCEPT", n: "Chunked checks", h: "Must the entire export fit in memory?", 
      p: ["The audit reader receives `b\"AB\"` and then `b\"CD\"`. Feeding them into the same SHA-256 object with two calls to `update` produces the digest of `b\"ABCD\"`. The object carries forward the running state between reads. Creating a fresh object for each piece and joining the two finished digests would yield a different result that no longer matches the shop’s published file fingerprint.",
          "Open the export in binary mode so decoding and newline translation cannot change its bytes. Read bounded blocks until the read returns empty bytes. For a blocking binary stream, Python 3.11 added `hashlib.file_digest` to perform the file check directly. It returns a hash object. Close the stream afterwards because its position is unspecified. The four-byte example keeps the work tiny while real exports require far more input."], 
      c: ["key","Consecutive updates hash the concatenated bytes in their original order."], on: ["file"], o: {"mem":{"l":"Chunked checks","c":["AB then CD","two updates","digest of ABCD"],"hl":[2]}}, 
      f: [["file","mem","good","two updates"]], note: "digest.update(block)", m: ["AB then CD","two updates","digest of ABCD"] },
    { tag: "PROBLEM", n: "Password storage", h: "Why is a fast file digest a poor password record?", 
      p: ["A player password stored with one pass of SHA-256 costs very little to check. That speed helps the shop audit large ticket files, but it also makes repeated password guesses cheap after a database leak. Generate a fresh random salt for each password record so identical passwords produce different stored results. The salt travels with the record and does not have to remain secret.",
          "Prefer a maintained password library that handles Argon2id, generates salts and records parameters for later upgrades. The standard library also offers `hashlib.scrypt` with a memory cost and `hashlib.pbkdf2_hmac` with repeated work on supported builds. Tiny demonstrations might use `n=2**10` or 1,000 rounds respectively. Real settings are much higher. Choose current recommended parameters and measure login cost on the shop’s hardware before deploying them."], 
      c: ["warn","Use a password hashing library with a fresh salt and a calibrated work factor."], bad: ["account"], o: {"mem":{"l":"Password storage","c":["player password","one SHA-256","too fast"],"hl":[2]}}, 
      f: [["account","mem","bad","one SHA-256"]], note: "salt = secrets.token_bytes(16)", m: ["player password","one SHA-256","too fast"] },
    { tag: "SOLUTION", n: "Signed reports", h: "How does the cashier verify who sent a result?", 
      p: ["The shop sends `b\"draw=7\"` with a 32-byte HMAC-SHA256 tag. Both the reporting service and the cashier hold a shared secret key. The sender authenticates the exact message bytes under that key. The cashier computes the expected tag over the received bytes. An ordinary digest sent beside the report would allow anyone replacing the report to supply a matching replacement digest too.",
          "Compare the expected and received tags with `hmac.compare_digest` using the same representation and fixed length. It avoids stopping at the first unequal byte based on the contents. The report remains readable, and either key holder can create a valid tag. Include the draw identifier in the authenticated message and track which draws have already been settled, since an old valid report can arrive twice."], 
      c: ["tip","A shared key authenticates the exact message bytes for the parties that hold it."], on: ["file"], o: {"mem":{"l":"Signed reports","c":["draw=7","HMAC-SHA256","32-byte tag"],"hl":[2]}}, 
      f: [["file","mem","good","HMAC-SHA256"]], note: "hmac.digest(key, message, \"sha256\")", m: ["draw=7","HMAC-SHA256","32-byte tag"] },
    { tag: "CONCEPT", n: "Ticket identifiers", h: "What does sorting ticket IDs reveal?", v: "Python 3.14", 
      p: ["The lottery shop assigns a ticket a `uuid4` identifier. Its random bits give the identifier no creation time field. Sorting these IDs will scatter a morning’s purchases throughout the report. That can suit a public receipt when customers should learn nothing about the purchase time from the identifier. The shop still needs a separate timestamp to investigate when the sale took place.",
          "Python 3.14 adds `uuid.uuid7()`. Its leading timestamp counts milliseconds since the Unix epoch, so ordinary UUID ordering groups purchases by creation time. The `time` attribute exposes that timestamp to anyone who sees the identifier. Clocks on different sales terminals can disagree, so the order cannot prove which player paid first. Use the transaction record to settle that dispute and reserve reset links for separately generated secrets."], 
      c: ["key","Use time-ordered IDs only when revealing the creation time is acceptable."], on: ["draw"], o: {"mem":{"l":"Ticket identifiers","c":["uuid4","random ID","no time field"],"hl":[2]}}, 
      f: [["draw","mem","good","random ID"]], note: "uuid.uuid4()", m: ["uuid4","random ID","no time field"] },
    { tag: "INTERVIEW", n: "One-time links", h: "How do you store a reset token?", 
      p: ["I would generate a reset token from 32 random bytes and store only its SHA-256 digest alongside the player’s account, expiration time and use status. Send the original token to the player through the recovery channel and exclude it from logs. A fast digest is appropriate for this high-entropy random value. A player-chosen password has a very different distribution and needs a costly password hash.",
          "On submission I would hash the presented token and require a matching record that remains unused and unexpired. Consume it with a conditional update in the same transaction as the password change. Check that exactly one row changed before accepting the reset. Two requests can otherwise read the same unused record and both succeed. Rate-limit the endpoint and return a generic failure for invalid links."], 
      c: ["key","Store the digest with account, expiry and use status, then consume it atomically."], on: ["link"], o: {"mem":{"l":"One-time links","c":["32 random bytes","SHA-256","stored digest"],"hl":[2]}}, 
      f: [["link","mem","good","SHA-256"]], note: "hashlib.sha256(token.encode(\"ascii\")).digest()", m: ["32 random bytes","SHA-256","stored digest"] },
    { tag: "RECAP", n: "Audit handoff", h: "Which lottery results should be reproducible?", 
      p: ["The auditor replays the practice draw from seed `17` using the recorded ticket order, Python version and sampling calls. The same tickets come out again. This confirms what the simulator did under those conditions. It provides no evidence that a live prize draw was unpredictable. The shop must document the live selection procedure separately and keep practice generators away from real authorization decisions.",
          "For the final export the auditor checks the file bytes against a trusted fingerprint and verifies the reporting service’s message with the shared key. A ticket identifier helps locate the sale without granting access to the account. The reset service accepts only a fresh link and records its consumption. Those checks answer separate questions about the file, the sender, the purchase and the player’s authority."], 
      c: ["key","Replay practice draws, authenticate results and keep recovery secrets private."], on: ["draw"], o: {"mem":{"l":"Audit handoff","c":["seed 17","replay practice","same tickets"],"hl":[2]}}, 
      f: [["draw","mem","good","replay practice"]], note: "rng = random.Random(17)", m: ["seed 17","replay practice","same tickets"], 
      table: [["Shop need","Tool"],["Replay a simulation","Use a private `Random` instance."],["Pick distinct positions","Use `sample` on a sequence."],["Generate a link","Specify random bytes with `secrets`."],["Check an export","Compare SHA-256 with a trusted reference."],["Verify a sender","Check an HMAC using a shared key."],["Order ticket IDs by time","Use UUIDv7 when time disclosure is acceptable."]] },
  ],
  code: {"title":"PYTHON","name":"practice.py",src: `import random

tickets = ["A", "B", "C", "D"]
rng = random.Random(17)
print(rng.sample(tickets, 2))
print(tickets)

saved = rng.getstate()
picks = rng.choices(tickets, weights=[1, 2, 1, 2], k=5)
rng.setstate(saved)
print(picks == rng.choices(tickets, weights=[1, 2, 1, 2], k=5))

copy = tickets.copy()
result = rng.shuffle(copy)
print(result, copy)
print(rng.randrange(10))`, out: `['D', 'B']
['A', 'B', 'C', 'D']
True
None ['B', 'C', 'D', 'A']
6
`},
  codes: [{"title":"PYTHON","name":"audit.py",src: `import hashlib
import hmac
import secrets
import uuid

report = hashlib.sha256()
report.update(b"AB")
report.update(b"CD")
print(report.digest() == hashlib.sha256(b"ABCD").digest())

key = secrets.token_bytes(32)
tag = hmac.digest(key, b"draw=7", "sha256")
expected = hmac.digest(key, b"draw=7", "sha256")
print(len(tag), hmac.compare_digest(tag, expected))

token = secrets.token_urlsafe(32)
stored = hashlib.sha256(token.encode("ascii")).digest()
print(len(token), len(stored))
print(uuid.uuid4().version, uuid.uuid7().version)`, out: `True
32 True
43 32
4 7
`,"py":"3.14"}],
  quiz: [
    ["Which practice operation selects distinct positions?",["`rng.choices(tickets, k=2)`","`rng.sample(tickets, 2)`","`rng.choice(tickets)`"],1,"Sample draws without replacement."],
    ["Which value belongs in the reset record?",["The raw URL","The practice seed","The token digest"],2,"The record can verify the presented secret without retaining the link."],
    ["What does UUIDv7 expose?",["Creation time","The ticket price","The reset token"],0,"The leading field holds a millisecond timestamp."],
  ],
  cheat: ["Keep simulated draws on their own generator.","`shuffle` returns None.","Avoid remainder bias with a bounded draw.","Token lengths are specified in bytes.","Hash binary chunks in order.","Use a password hashing library for passwords.","Check tags with `compare_digest`.","Make reset consumption atomic."],
}),
'logging-deep': lesson({
  min: 32,
  learn: ["Follow a record from the call to the output","Read the logger tree and effective levels","Stop duplicate lines","Add context to every line","Configure logging once","Find a missing line"],
  met: ["Input","Operation","Result"],
  boxes: [["log","Logger","code","takes the call"],["gate","Level","filter","lets through or not"],["out","Handler","server","decides where to"],["fmt","Formatter","doc","builds the text"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Printed night", h: "Who wrote “failed” at three in the morning?", 
      p: ["A parcel service has a web part and a nightly job that assigns parcels to vans. The job reports with `print(\"failed\")`. In the morning there are four hundred lines on the server: some say “ok”, one says “failed”. Nobody can see when it was written, which parcel it was about, or whether it was serious. The web part prints into the same output, so its lines stand in between.",
          "The first repair is usually to delete most of the prints. Then the next failure leaves no trace at all, and somebody puts them back. What is missing is a way to separate two decisions: the code says what happened and how serious it is, and the operator says what is kept and where. The `logging` module exists for exactly this separation."], 
      c: ["warn","`print` mixes the message with the decision who gets to see it."], bad: ["log"], o: {"mem":{"l":"Printed night","c":["parcel 7","print(\"failed\")","no time, no level"],"hl":[2]}}, 
      f: [["log","mem","bad","print(\"failed\")"]], note: "print(\"failed\")", m: ["parcel 7","print(\"failed\")","no time, no level"] },
    { tag: "THEORY", n: "A record travels", h: "What happens between `log.warning` and the line in the file?", 
      p: ["The night job calls `log.warning(\"parcel %s late\", 7)`. The logger first compares WARNING with its level. If the level is too low, the call ends here and costs almost nothing. Otherwise it builds a `LogRecord`: an object with the message, the arguments, the level, the logger’s name, the time and the place in the code. No text has been put together yet.",
          "The record then goes to the handlers. Each handler stands for one destination, for example a file or stderr, and has a level of its own. A handler that accepts the record asks its formatter for the final text and writes it. So one call can end as a short line on the screen and as a long one in a file, without the night job knowing about either."], 
      c: ["key","Logger, level, handler, formatter: a line can be lost at each of these stations."], on: ["log"], o: {"mem":{"l":"A record travels","c":["log.warning(…, 7)","LogRecord","parcel 7 late"],"hl":[2]}}, 
      f: [["log","mem","good","LogRecord"]], note: "log.warning(\"parcel %s late\", 7)", m: ["log.warning(…, 7)","LogRecord","parcel 7 late"] },
    { tag: "CONCEPT", n: "A tree of names", h: "Why does every module ask for `getLogger(__name__)`?", 
      p: ["In the file `parcels/night.py` the call `logging.getLogger(__name__)` returns the logger called `parcels.night`. A second call with the same name returns the same object, so loggers are never passed around as arguments. The dots build a tree: `parcels.night` lies below `parcels`, and that lies below the root logger. The tree exists in the names only. It works even if nobody has ever created `parcels`.",
          "A new logger has the level NOTSET, which means “ask above”. Python walks up until it meets a logger with a real level, and that is the effective level. The root starts with WARNING. This is why a fresh `log.info` shows nothing. Set `parcels` to INFO, and the web part and the night job both follow, while a noisy library stays at WARNING."], 
      c: ["key","A logger without a level takes the first real level found on the way up."], on: ["gate"], o: {"mem":{"l":"A tree of names","c":["parcels.night: NOTSET","ask parcels","INFO"],"hl":[2]}}, 
      f: [["gate","mem","good","ask parcels"]], note: "logging.getLogger(\"parcels\").setLevel(\"INFO\")", m: ["parcels.night: NOTSET","ask parcels","INFO"] },
    { tag: "PROBLEM", n: "The same line twice", h: "Why is parcel 7 reported late two times?", 
      p: ["Somebody gives `parcels.night` a handler, because the lines did not appear. Later the main program gives the root logger one as well. From now on “parcel 7 late” is written twice. A record is offered to the handlers of its own logger and then to the handlers of every logger above it. This is called propagation, and both handlers do exactly what they were told.",
          "The clean answer is to attach handlers in one place only, normally the root, and to let records rise. `propagate = False` also stops the second line, but it cuts the branch off: a handler added to the root later, for example for the alarm system, will never hear from the night job. A line that appears three or four times has another cause: a setup function that runs again and adds a new handler on each call."], 
      c: ["warn","Attach handlers at the root. Everything below reaches them by itself."], bad: ["out"], o: {"mem":{"l":"The same line twice","c":["parcel 7 late","two handlers","two lines"],"hl":[2]}}, 
      f: [["out","mem","bad","two handlers"]], note: "root.addHandler(h2)   # night already has h1", m: ["parcel 7 late","two handlers","two lines"] },
    { tag: "PROBLEM", n: "Two gates", h: "Why does a DEBUG line get past a root at WARNING?", 
      p: ["The root is at WARNING, and `parcels.night` is set to DEBUG to look for a mistake. The debug line does appear, although the root should have stopped it. The level of a logger is only checked at the logger where the call is made. On the way up nobody looks at the level or the filters of the loggers above. Only their handlers are used.",
          "The second check sits in the handler. A handler at ERROR drops the debug record, while its neighbour at NOTSET, the default, writes it. So use the logger level for “what is worth creating” and the handler level for “what goes to this destination”. A mail handler gets ERROR, a file gets everything. Raising the root’s level to silence a child with a level of its own does nothing."], 
      c: ["key","Checked twice: at the logger that was called, then at each handler. Never at the parent loggers."], on: ["gate"], o: {"mem":{"l":"Two gates","c":["DEBUG from night","night: DEBUG, root: WARNING","written"],"hl":[2]}}, 
      f: [["gate","mem","good","night: DEBUG, root: WARNING"]], note: "night.setLevel(\"DEBUG\")   # root stays at WARNING", m: ["DEBUG from night","night: DEBUG, root: WARNING","written"] },
    { tag: "CONCEPT", n: "Late text", h: "What does an f-string cost if nobody reads the line?", 
      p: ["`log.debug(\"parcel %s\", parcel)` hands over the pattern and the parcel separately. The text is put together only when a handler formats the record. With `log.debug(f\"parcel {parcel}\")` Python builds the string before the call begins, also when DEBUG is off. For one short text this hardly matters. In a loop over a million parcels with a slow `__str__` it is the difference between nothing and minutes.",
          "There is a second reason. Error trackers group lines by the unchanged pattern. “parcel %s” is one group, while a million finished f-strings are a million groups. The delay covers only the formatting, however: in `log.debug(\"route %s\", plan_route(parcel))` the route is always calculated, because Python evaluates arguments first. Put such a call behind `if log.isEnabledFor(logging.DEBUG)`."], 
      c: ["key","The pattern waits, but the arguments are evaluated in any case."], on: ["log"], o: {"mem":{"l":"Late text","c":["parcel 7, DEBUG off","\"parcel %s\", parcel","no text built"],"hl":[2]}}, 
      f: [["log","mem","good","\"parcel %s\", parcel"]], note: "log.debug(\"parcel %s\", parcel)", m: ["parcel 7, DEBUG off","\"parcel %s\", parcel","no text built"] },
    { tag: "CONCEPT", n: "The traceback too", h: "How does the reason get into the log?", 
      p: ["A van number is missing and the job catches the `KeyError`. With `log.error(\"no van: %s\", err)` the line says only `no van: 'V9'`. In the `except` block, `log.exception(\"no van\")` writes the same level, ERROR, and adds the complete traceback. It is short for `log.error(\"no van\", exc_info=True)`. That longer form also lets you keep the traceback at another level, such as WARNING.",
          "Outside an `except` block there is no current exception, and `log.exception` adds the useless line `NoneType: None`. Log an error once, at the place where it is handled. Whoever logs and raises again at each level gets the same traceback five times. If your own helper does the logging, pass `stacklevel=2` (Python 3.8), so that the file name and line number point to the caller and not to the helper."], 
      c: ["key","`log.exception` belongs into an `except` block, at the place that handles the error."], on: ["log"], o: {"mem":{"l":"The traceback too","c":["KeyError: 'V9'","log.exception(\"no van\")","ERROR + traceback"],"hl":[2]}}, 
      f: [["log","mem","good","log.exception(\"no van\")"]], note: "log.exception(\"no van\")", m: ["KeyError: 'V9'","log.exception(\"no van\")","ERROR + traceback"] },
    { tag: "CONCEPT", n: "A number on every line", h: "How do you find all lines of parcel 7?", 
      p: ["Ten functions work on parcel 7, and each one logs something. `extra={\"parcel\": 7}` puts an attribute on one record, and the format `%(parcel)s` prints it. But every call has to remember it. A line without it cannot be formatted by that handler: an error report goes to stderr and the line is lost. Names that a record already has, such as `name` or `message`, raise `KeyError` at once.",
          "A `LoggerAdapter` holds the number and adds it to every call made through the adapter. For code that knows nothing about parcels, store the number in a `ContextVar` and let a filter copy it to each record. Attach that filter to the handler: a filter on a logger never sees records that come up from its children. With a ContextVar, two tasks that run at the same time each keep their own number."], 
      c: ["key","A filter on the handler reaches all records, also those from foreign loggers."], on: ["fmt"], o: {"mem":{"l":"A number on every line","c":["parcel = 7","extra={\"parcel\": 7}","record.parcel"],"hl":[2]}}, 
      f: [["fmt","mem","good","extra={\"parcel\": 7}"]], note: "log.info(\"loaded\", extra={\"parcel\": 7})", m: ["parcel = 7","extra={\"parcel\": 7}","record.parcel"] },
    { tag: "SOLUTION", n: "One plan at the start", h: "Who decides about levels and handlers?", 
      p: ["The main program decides, once, before the work starts. `logging.config.dictConfig` takes a dictionary with formatters, filters, handlers and loggers, each with a name, and connects them. The web part and the night job can load the same plan with another level. No module below calls `addHandler`. `basicConfig` is the small version of this: it does nothing at all if the root already has a handler, unless you pass `force=True`.",
          "One default hurts nearly everybody. `disable_existing_loggers` is True if you leave it out. A logger that was created before the call, because its module was imported earlier, and that is not covered by the plan, is then switched off. No error, no warning, only silence. Write `\"disable_existing_loggers\": False` in every plan, or load the plan before all other imports."], 
      c: ["key","Configure once in the main program, with `disable_existing_loggers: False`."], on: ["out"], o: {"mem":{"l":"One plan at the start","c":["night, imported first","dictConfig(plan)","night.disabled = True"],"hl":[2]}}, 
      f: [["out","mem","good","dictConfig(plan)"]], note: "{\"version\": 1, \"disable_existing_loggers\": False, …}", m: ["night, imported first","dictConfig(plan)","night.disabled = True"] },
    { tag: "THEORY", n: "Polite libraries", h: "What may a package do that others install?", 
      p: ["The parcel service publishes its address checker as a package. The checker creates its logger by name and writes to it, and that is all. If it called `basicConfig`, it would install a handler in a stranger’s program, and the program’s own `basicConfig` would then do nothing. A library should not attach any handler except a `NullHandler`, which accepts records and throws them away.",
          "Why even that one? If a record finds no handler on the whole way up, Python uses `logging.lastResort`. It writes the bare message to stderr if the level is at least WARNING. That is the reason why a forgotten configuration shows warnings without time or name and hides every info line. With a `NullHandler` on its top logger the library stays quiet until the application has configured something."], 
      c: ["key","Libraries write to loggers. Applications attach the handlers."], on: ["out"], o: {"mem":{"l":"Polite libraries","c":["address checker: WARNING","no handler found","lastResort → stderr"],"hl":[2]}}, 
      f: [["out","mem","good","no handler found"]], note: "logging.getLogger(\"address\").addHandler(logging.NullHandler())", m: ["address checker: WARNING","no handler found","lastResort → stderr"] },
    { tag: "CASE", n: "Lines for machines", h: "What does the log look like with forty servers?", 
      p: ["Forty servers send their logs to one search system. A line such as `parcel 7 late` has to be taken apart with a regular expression there. A formatter that returns `json.dumps({\"level\": …, \"msg\": …, \"parcel\": 7})` makes each line one object, and “all errors for parcel 7” is a simple query. Line breaks inside a message are escaped by JSON, so a customer’s name cannot fake a second line.",
          "Never log passwords, tokens or complete requests; a filter that hides known fields is a safety net and no permission. Limit files with `RotatingFileHandler`, but not with several processes writing the same file. A slow destination such as mail blocks the caller. `QueueHandler` only puts the record in a queue, and a `QueueListener` in a thread does the slow writing. That matters most in asyncio, where one blocked call stops all others."], 
      c: ["warn","Every log line will be read by more people than you think. Keep secrets out."], on: ["fmt"], o: {"mem":{"l":"Lines for machines","c":["parcel 7 late","json.dumps","{\"msg\": …, \"parcel\": 7}"],"hl":[2]}}, 
      f: [["fmt","mem","good","json.dumps"]], note: "return json.dumps({\"level\": r.levelname, \"msg\": r.getMessage()})", m: ["parcel 7 late","json.dumps","{\"msg\": …, \"parcel\": 7}"] },
    { tag: "INTERVIEW", n: "The missing line", h: "“My info line does not appear.” Where do you look?", 
      p: ["Follow the way of the record. First: does this code run at all, and with which logger? A wrong name is a common cause. Print `log.name`. Then the first gate: `log.getEffectiveLevel()` gives 30 if nobody has set a level, so INFO, which is 20, ends right here. `log.isEnabledFor(logging.INFO)` answers this in one step and also takes `logging.disable` into account.",
          "If the gate is open, look at `log.disabled`, which an earlier `dictConfig` may have set, and at filters. Then walk up: does any logger on the way have handlers, what are their levels, and does `propagate` stop too early? `log.hasHandlers()` checks the way for you. Last comes the output: a formatter that fails reports to stderr, and a file may have another path than you think. An answer in this order shows that you know the mechanism."], 
      c: ["key","Ask in the order of the way: logger, level, disabled, handlers, formatter."], on: ["gate"], o: {"mem":{"l":"The missing line","c":["log.info","effective level 30","stops here"],"hl":[2]}}, 
      f: [["gate","mem","good","effective level 30"]], note: "log.isEnabledFor(logging.INFO)   # False", m: ["log.info","effective level 30","stops here"] },
    { tag: "RECAP", n: "The quiet night", h: "What does the night job look like now?", 
      p: ["The night job asks for its logger with `__name__`, passes patterns and arguments, and logs a caught error once with its traceback. It does not know where the lines go. The main program loads one plan: JSON to stdout at INFO, errors also to the alarm system. A filter on the handlers writes the parcel number on each line, also on those of the address checker.",
          "At three in the morning one van is missing again. This time the search for parcel 7 shows five lines from three modules, in order, with a time and the traceback at the end. To see more, somebody sets `parcels.night` to DEBUG for one night, without touching the code. The four hundred anonymous lines from the beginning are gone."], 
      c: ["key","The code says what happened. The configuration says who gets to know it."], on: ["log"], o: {"mem":{"l":"The quiet night","c":["parcel 7","search","5 lines, 1 traceback"],"hl":[2]}}, 
      f: [["log","mem","good","search"]], note: "log = logging.getLogger(__name__)", m: ["parcel 7","search","5 lines, 1 traceback"], 
      table: [["You want","Use"],["a logger per module","`getLogger(__name__)`"],["a value in the text","`log.info(\"parcel %s\", pid)`"],["the reason of an error","`log.exception(…)` in `except`"],["context on all lines","filter with a `ContextVar`, on the handler"],["one setup","`dictConfig`, existing loggers not disabled"],["a quiet library","`NullHandler`, never `basicConfig`"]] },
  ],
  code: {"title":"PYTHON","name":"tree.py",src: `import io
import logging

def handler(level):
    h = logging.StreamHandler(io.StringIO())
    h.setLevel(level)
    h.setFormatter(logging.Formatter("%(levelname)s %(name)s: %(message)s"))
    return h

parcels = logging.getLogger("parcels")
night = logging.getLogger("parcels.night")
parcels.propagate = False          # keep the root out of this example
parcels.setLevel(logging.WARNING)
screen, alarm = handler(logging.NOTSET), handler(logging.ERROR)
parcels.addHandler(screen)
parcels.addHandler(alarm)

night.info("not created")          # effective level: WARNING
night.setLevel(logging.DEBUG)
night.debug("parcel %s: route", 7) # parcels is still at WARNING
try:
    {"V1": 40}["V9"]
except KeyError:
    night.error("no van")

for name, h in (("screen", screen), ("alarm", alarm)):
    print(name, h.stream.getvalue().splitlines())
    parcels.removeHandler(h)
night.setLevel(logging.NOTSET)
print(night.getEffectiveLevel(), night.hasHandlers())
parcels.propagate = True           # clean up for the next program
parcels.setLevel(logging.NOTSET)`, out: `screen ['DEBUG parcels.night: parcel 7: route', 'ERROR parcels.night: no van']
alarm ['ERROR parcels.night: no van']
30 False
`},
  codes: [{"title":"PYTHON","name":"plan.py",src: `import json
import logging
import logging.config
from contextvars import ContextVar

parcel = ContextVar("parcel", default=None)

class AddParcel(logging.Filter):
    def filter(self, record):
        record.parcel = parcel.get()
        return True

class JsonLines(logging.Formatter):
    def format(self, record):
        return json.dumps({"level": record.levelname, "log": record.name,
                           "msg": record.getMessage(), "parcel": record.parcel})

night = logging.getLogger("parcels.night")      # exists before the plan
logging.config.dictConfig({
    "version": 1, "disable_existing_loggers": False,
    "filters": {"parcel": {"()": AddParcel}},
    "formatters": {"json": {"()": JsonLines}},
    "handlers": {"out": {"class": "logging.StreamHandler", "stream": "ext://sys.stdout",
                         "filters": ["parcel"], "formatter": "json"}},
    "root": {"level": "INFO", "handlers": ["out"]},
})
night.info("start")
parcel.set(7)
night.info("loaded on van %s", "V1")
logging.getLogger("address").warning("odd street\\nname")
night.debug("not shown")
logging.getLogger().handlers.clear()`, out: `{"level": "INFO", "log": "parcels.night", "msg": "start", "parcel": null}
{"level": "INFO", "log": "parcels.night", "msg": "loaded on van V1", "parcel": 7}
{"level": "WARNING", "log": "address", "msg": "odd street\\nname", "parcel": 7}
`}],
  quiz: [["`log.info` shows nothing in a new program. Why?",["The root’s level is WARNING","`info` needs a file","The logger has no name"],0,"A logger without a level asks above, and the root starts at WARNING."],["Where do you attach a filter that must see every record?",["To the root logger","To the handler","To the formatter"],1,"A filter on a logger does not see records that come from its children."],["A line appears twice. What is the usual reason?",["Two threads","The level is too low","Handlers on the logger and on the root"],2,"The record is offered to the handlers of its logger and of all loggers above."]],
  cheat: ["`getLogger(__name__)`: same name, same object; dots make the tree.","Levels: checked at the called logger, then at each handler, never at parent loggers.","Attach handlers at the root, once, in the main program.","`log.info(\"parcel %s\", pid)`: text is built only when needed; arguments always.","`log.exception` only in `except`; log an error once.","`dictConfig` with `disable_existing_loggers: False`.","Libraries: `NullHandler`, never `basicConfig`.","Missing line: logger, level, disabled, handlers, propagate, formatter."],
}),
'argparse-config': lesson({
  min: 32,
  learn: ["Read command lines without index errors","Convert and check values with `type`","Build subcommands","Test a command line tool","Combine defaults, file, environment and options","Keep secrets out of sight"],
  met: ["Input","Operation","Result"],
  boxes: [["args","Command line","code","list of texts"],["parser","Parser","filter","checks and converts"],["env","File, environment","globe","other sources"],["conf","Settings","shield","one checked object"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Reading by hand", h: "What does `backup.py photos` do without a second value?", 
      p: ["A small tool copies a folder: `backup.py photos 7` keeps seven old copies. The first version reads `sys.argv[1]` and `sys.argv[2]`. If somebody leaves out the number, the answer is `IndexError: list index out of range` with a traceback. The user learns something about a list in your program, but not what they should have typed.",
          "With the number present the next mistake waits. `sys.argv` contains only texts, so `keep` is `\"7\"`. The comparison `len(copies) > keep` raises `TypeError`, and `keep * 2` quietly gives `\"77\"`. By hand you now need checks, a conversion, a help text and, a week later, an optional switch in any position. `argparse` in the standard library does all four from one description."], 
      c: ["warn","Everything on a command line arrives as text."], bad: ["args"], o: {"mem":{"l":"Reading by hand","c":["photos (no number)","sys.argv[2]","IndexError"],"hl":[2]}}, 
      f: [["args","mem","bad","sys.argv[2]"]], note: "keep = sys.argv[2]", m: ["photos (no number)","sys.argv[2]","IndexError"] },
    { tag: "CONCEPT", n: "Describe, then parse", h: "How does a parser know what belongs where?", 
      p: ["You describe the arguments and let the parser do the reading. `add_argument(\"source\")` has no dashes: it is a positional argument, required and found by its place. `add_argument(\"--keep\", type=int, default=3)` is an option: the user may leave it out and may put it before or after the source. `parse_args` returns a `Namespace`, and you read `args.source` and `args.keep`.",
          "From the same description comes the help. `--help` prints the usage and every `help` text, then ends the program with code 0. A name with dashes such as `--dry-run` becomes `args.dry_run`. An option can be made compulsory with `required=True`, but users expect that options are optional. If the tool can never work without the value, a positional argument usually says so more clearly."], 
      c: ["key","Positional arguments are found by place, options by name."], on: ["parser"], o: {"mem":{"l":"Describe, then parse","c":["photos --keep 7","parse_args","source=\"photos\", keep=7"],"hl":[2]}}, 
      f: [["parser","mem","good","parse_args"]], note: "parser.add_argument(\"--keep\", type=int, default=3)", m: ["photos --keep 7","parse_args","source=\"photos\", keep=7"] },
    { tag: "THEORY", n: "Text to value", h: "What exactly does `type=int` do?", 
      p: ["`type` is not a type declaration. It is any callable that takes the text and returns a value; argparse calls `int(\"7\")`. For `--keep many` that call raises `ValueError`, and the parser turns it into “argument --keep: invalid int value: 'many'”. A function of your own can check more. `positive` converts the text and raises `argparse.ArgumentTypeError(\"must be at least 1\")` for zero, and exactly this message appears.",
          "Defaults follow a rule that surprises people. If the option is missing and the default is a string, that string also goes through `type`: `default=\"3\"` becomes the number 3. A default that is not a string stays as it is, unchecked. So `default=0` slips past `positive` without a sound. Avoid `type=open` as well: the file would be opened during parsing and never closed if a later argument fails."], 
      c: ["key","`type` is a function from text to value. It never sees a default that is not a string."], on: ["parser"], o: {"mem":{"l":"Text to value","c":["\"7\"","int(\"7\")","7"],"hl":[2]}}, 
      f: [["parser","mem","good","int(\"7\")"]], note: "parser.add_argument(\"--keep\", type=positive, default=3)", m: ["\"7\"","int(\"7\")","7"] },
    { tag: "PROBLEM", n: "False is true", h: "Why does `--compress False` switch compression on?", 
      p: ["Somebody writes `add_argument(\"--compress\", type=bool)` and calls `--compress False`. The parser does what it was told and calls `bool(\"False\")`. A text that is not empty is true, so compression is on. `--compress no` and `--compress 0` give True as well. Only an empty text would be False, and nobody types that. There is no error, only the opposite of what the user wanted.",
          "A switch needs no value. With `action=\"store_true\"` the option is False when missing and True when present. If users must be able to switch off something that is on by default, use `action=argparse.BooleanOptionalAction` (Python 3.9): one line creates `--compress` and `--no-compress`. With `default=None` you can even see a third state, “not given”, which becomes important when a file may also contain the value."], 
      c: ["warn","Never `type=bool`. Use `store_true` or `BooleanOptionalAction`."], bad: ["parser"], o: {"mem":{"l":"False is true","c":["\"False\"","bool(\"False\")","True"],"hl":[2]}}, 
      f: [["parser","mem","bad","bool(\"False\")"]], note: "parser.add_argument(\"--compress\", type=bool)", m: ["\"False\"","bool(\"False\")","True"] },
    { tag: "CONCEPT", n: "Several values", h: "How do you skip three patterns?", 
      p: ["Two spellings are common for several values. `--skip tmp log` needs `nargs=\"+\"`, one or more, and gives a list. `--skip tmp --skip log` needs `action=\"append\"`, which adds one value per use. The first form is greedy: in `--skip tmp log photos` the source folder `photos` also lands in the list, and the parser then complains that the source is missing. Append has no such trap.",
          "With `append` a list as default is copied and extended, not replaced. `default=[\"cache\"]` and `--skip tmp` give `[\"cache\", \"tmp\"]`, so the user can never get rid of “cache”. Use None as default and fill in your list afterwards. `choices=[\"zip\", \"tar\"]` limits a value and lists the allowed ones in the message. The comparison happens after `type`, so for `type=int` the choices must be numbers."], 
      c: ["key","`append` takes one value per use and extends the default list."], on: ["parser"], o: {"mem":{"l":"Several values","c":["--skip tmp log photos","nargs=\"+\"","source is missing"],"hl":[2]}}, 
      f: [["parser","mem","good","nargs=\"+\""]], note: "parser.add_argument(\"--skip\", action=\"append\")", m: ["--skip tmp log photos","nargs=\"+\"","source is missing"] },
    { tag: "CONCEPT", n: "Several commands", h: "How do `backup make` and `backup list` share one program?", 
      p: ["The tool grows: `backup make photos` creates a copy, `backup list` shows the old ones. Each command needs its own arguments. `sub = parser.add_subparsers(dest=\"command\", required=True)` opens a place for commands, and `sub.add_parser(\"make\")` returns a complete parser with its own options and its own help. `git commit` and `git log` work in the same way.",
          "Leave out `required=True`, and a call without any command is accepted. `args.command` is then None, and the program does nothing or fails later. To avoid a long `if` chain, connect each command with its function: `make.set_defaults(func=make_backup)`. The main program ends with `args.func(args)`. A new command is then one parser and one function, and no other line has to change."], 
      c: ["key","One parser per command, connected with its function by `set_defaults`."], on: ["parser"], o: {"mem":{"l":"Several commands","c":["make photos","sub.add_parser(\"make\")","args.func = make_backup"],"hl":[2]}}, 
      f: [["parser","mem","good","sub.add_parser(\"make\")"]], note: "return args.func(args)", m: ["make photos","sub.add_parser(\"make\")","args.func = make_backup"] },
    { tag: "PROBLEM", n: "Exit instead of error", h: "Why does the test run stop at a wrong option?", 
      p: ["On bad input `parse_args` prints the usage and the message to stderr and calls `sys.exit(2)`. For the shell that is right: 0 means success, 2 means wrong usage. In a test or a notebook it comes as a surprise, because `SystemExit` is not a subclass of `Exception`. `except Exception` lets it pass, and the whole program ends. `--help` also exits, with code 0.",
          "Make the arguments a parameter: `def main(argv=None)` and in it `parser.parse_args(argv)`. None means the real command line, and a test passes a list such as `[\"photos\", \"--keep\", \"7\"]`. Expected errors are tested with `pytest.raises(SystemExit)` and a look at `code`. Let `main` return a number and write `sys.exit(main())` in one place only. For rules between two options call `parser.error(...)`, which ends in the same way."], 
      c: ["warn","A usage error is a `SystemExit` with code 2, not an `Exception`."], bad: ["args"], o: {"mem":{"l":"Exit instead of error","c":["--keep many","parse_args","SystemExit(2)"],"hl":[2]}}, 
      f: [["args","mem","bad","parse_args"]], note: "args = parser.parse_args(argv)", m: ["--keep many","parse_args","SystemExit(2)"] },
    { tag: "CONCEPT", n: "The environment", h: "What type is `KEEP=7`?", 
      p: ["On a server nobody types options. The value comes from an environment variable: `BACKUP_KEEP=7`. A process gets these variables from the process that starts it, as names and texts. `os.environ[\"BACKUP_KEEP\"]` returns `\"7\"` and raises `KeyError` if it is missing. `os.environ.get(\"BACKUP_KEEP\")` gives None. Take the first form for values without which the tool cannot work, so that it fails at the start and not at night.",
          "As always text means: `\"0\"` and `\"false\"` are true. Convert with a small function that knows the allowed words and refuses all others. Read the environment once, at the start, and pass the result on. If functions deep in the program call `os.environ` themselves, nobody can see what the tool depends on, and a test has to change global state. Give your names a common prefix."], 
      c: ["key","Environment variables are texts. Read and convert them once, at the start."], on: ["env"], o: {"mem":{"l":"The environment","c":["BACKUP_KEEP=7","os.environ[…]","\"7\""],"hl":[2]}}, 
      f: [["env","mem","good","os.environ[…]"]], note: "keep = int(os.environ[\"BACKUP_KEEP\"])", m: ["BACKUP_KEEP=7","os.environ[…]","\"7\""] },
    { tag: "SOLUTION", n: "Layers", h: "File says 5, environment 7, command line 9. Who wins?", v: "Python 3.11", 
      p: ["Values that are closer to the call win. First come the defaults in the code, then the file, then the environment, then the command line. The file says 5, the environment 7 and the user types `--keep 9`: the result is 9. Without the option it is 7. In code this is a merge of dictionaries from weak to strong: `{**defaults, **file, **env, **cli}`. For the file, `tomllib.load` reads TOML; open it with `\"rb\"`.",
          "The trap is the parser’s own default. With `default=3` the command line always contains a value, so 3 beats the 7 from the environment although nobody typed it. The parser must be able to say “not given”. With `default=None` you drop the None values before merging. With `argparse.SUPPRESS` the name does not appear in the result at all, and `vars(args)` holds exactly what was typed."], 
      c: ["key","Real defaults belong into the lowest layer, not into the parser."], on: ["env"], o: {"mem":{"l":"Layers","c":["3, 5, 7, 9","merge","keep = 9"],"hl":[2]}}, 
      f: [["env","mem","good","merge"]], note: "{**defaults, **file, **env, **cli}", m: ["3, 5, 7, 9","merge","keep = 9"] },
    { tag: "CONCEPT", n: "One checked object", h: "Where does the tool notice `keep = -1`?", 
      p: ["After the merge there is a dictionary, and a dictionary accepts everything. `settings[\"kepe\"]` fails only when that line runs. Turn it into a frozen dataclass: `Settings(**merged)`. A misspelled key in the file, such as `kepe`, is now an unexpected argument and raises `TypeError` at the start. The editor knows the fields, and no function can change a setting in the middle of the run.",
          "In `__post_init__` you check what belongs together: `keep` is at least 1, and the target is not inside the source. Now it makes no difference whether −1 came from the file, the environment or the command line, because all three pass the same gate. Collect all problems and report them together; that saves the operator three restarts. Packages such as pydantic-settings do the same work with conversion included."], 
      c: ["key","One frozen object, checked once, whatever the source was."], on: ["conf"], o: {"mem":{"l":"One checked object","c":["keep = -1","Settings(…)","ValueError at the start"],"hl":[2]}}, 
      f: [["conf","mem","good","Settings(…)"]], note: "@dataclass(frozen=True)", m: ["keep = -1","Settings(…)","ValueError at the start"] },
    { tag: "PROBLEM", n: "Visible secrets", h: "Who can read `--password hunter2`?", 
      p: ["The copies go to a remote server, and somebody adds `--password`. While the tool runs, its complete command line is in the process list, where on many systems every user can see it with `ps`. The shell also saves the line in its history, and build servers print their commands into the log. One convenient option has put the password in three places at once.",
          "Read the secret from a file with tight rights or from a secret store, and let the option name only the path: `--password-file`. For a person at the keyboard `getpass.getpass()` asks without showing the letters. Environment variables are better than options, but child processes inherit them, and error reports like to print them. Mark the field with `field(repr=False)`, otherwise the first `log.info(\"%s\", settings)` writes the password into the log."], 
      c: ["warn","Pass the path of a secret, never the secret."], bad: ["args"], o: {"mem":{"l":"Visible secrets","c":["--password hunter2","ps, history, log","three copies"],"hl":[2]}}, 
      f: [["args","mem","bad","ps, history, log"]], note: "password: str = field(repr=False)", m: ["--password hunter2","ps, history, log","three copies"] },
    { tag: "INTERVIEW", n: "Order of sources", h: "“In which order do you read settings, and why?”", 
      p: ["“Defaults, file, environment, command line, and the later one wins. The order goes from general to specific. Defaults are valid for everyone, the file for this installation, the environment for this process, an option for this single call. Somebody who types an option at three in the morning must be able to rely on it.” That is the core. Name the reason, not just the order.",
          "Then add what shows experience. The sources only deliver values; the conversion and the check are done in one place and before the work starts. The tool can show its final settings and where each one came from, without secrets, because the question “why is it 7?” comes up regularly. The same program runs everywhere, and only the values differ. A setting that nobody ever changes should be a constant."], 
      c: ["key","From general to specific: the source closest to the call wins."], on: ["env"], o: {"mem":{"l":"Order of sources","c":["keep: file 5, option 9","closest wins","9"],"hl":[2]}}, 
      f: [["env","mem","good","closest wins"]], note: "--show-config   # keep = 9 (command line)", m: ["keep: file 5, option 9","closest wins","9"] },
    { tag: "RECAP", n: "The finished tool", h: "What happens on `backup make photos --keep 9`?", 
      p: ["The main parser finds the command `make`, whose own parser takes `photos` and converts `\"9\"` to a number. Only values that were really typed are in the result. They are laid over the environment, the file and the defaults. The merged dictionary becomes a frozen `Settings` object, which refuses unknown names and a `keep` below 1. Only then is the first file copied.",
          "A wrong option ends with code 2 and one clear line. A test calls `main([\"make\", \"photos\"])` with a dictionary instead of the real environment. The password comes from a file and is in no log. The function that copies receives a `Settings` object and does not know that there was ever a command line. That makes it just as usable from a web page or a nightly job."], 
      c: ["key","Parse, merge, check, then work. The work never looks at the sources."], on: ["conf"], o: {"mem":{"l":"The finished tool","c":["make photos --keep 9","merge and check","Settings(keep=9)"],"hl":[2]}}, 
      f: [["conf","mem","good","merge and check"]], note: "main([\"make\", \"photos\", \"--keep\", \"9\"])", m: ["make photos --keep 9","merge and check","Settings(keep=9)"], 
      table: [["You want","Use"],["a checked number","`type=positive`"],["a switch","`store_true`, `BooleanOptionalAction`"],["a repeated option","`action=\"append\"`, default None"],["commands","`add_subparsers(dest=…, required=True)`"],["“not given”","`default=None` or `SUPPRESS`"],["a safe secret","file or secret store, `repr=False`"]] },
  ],
  code: {"title":"PYTHON","name":"cli.py",src: `import argparse

def positive(text):
    number = int(text)
    if number < 1:
        raise argparse.ArgumentTypeError("must be at least 1")
    return number

def make_backup(args):
    return f"copy {args.source}, keep {args.keep}, skip {args.skip or []}"

def list_backups(args):
    return "list, all" if args.all else "list, newest"

parser = argparse.ArgumentParser(prog="backup", exit_on_error=False)
sub = parser.add_subparsers(dest="command", required=True)

make = sub.add_parser("make", exit_on_error=False)
make.add_argument("source")
make.add_argument("--keep", type=positive, default=3)
make.add_argument("--skip", action="append")
make.set_defaults(func=make_backup)

show = sub.add_parser("list")
show.add_argument("--all", action="store_true")
show.set_defaults(func=list_backups)

for line in ("make photos", "make --keep 9 photos --skip tmp --skip log",
             "list --all", "make photos --keep 0"):
    try:
        args = parser.parse_args(line.split())
        print(args.func(args))
    except argparse.ArgumentError as err:
        print("error:", err)`, out: `copy photos, keep 3, skip []
copy photos, keep 9, skip ['tmp', 'log']
list, all
error: argument --keep: must be at least 1
`},
  codes: [{"title":"PYTHON","name":"layers.py",src: `import argparse
import tomllib
from dataclasses import dataclass, field

@dataclass(frozen=True)
class Settings:
    keep: int
    compress: bool
    password: str = field(repr=False)

    def __post_init__(self):
        if self.keep < 1:
            raise ValueError("keep must be at least 1")

def load(argv, env, toml):
    defaults = {"keep": 3, "compress": False, "password": ""}
    file = tomllib.loads(toml)
    names = {"BACKUP_KEEP": ("keep", int), "BACKUP_PASSWORD": ("password", str)}
    from_env = {key: convert(env[name]) for name, (key, convert) in names.items() if name in env}
    parser = argparse.ArgumentParser(argument_default=argparse.SUPPRESS)
    parser.add_argument("--keep", type=int)
    parser.add_argument("--compress", action=argparse.BooleanOptionalAction)
    typed = vars(parser.parse_args(argv))
    print("typed:", typed)
    return Settings(**{**defaults, **file, **from_env, **typed})

toml = "keep = 5\\ncompress = true"
env = {"BACKUP_KEEP": "7", "BACKUP_PASSWORD": "hunter2"}
print(load([], env, toml))
print(load(["--keep", "9", "--no-compress"], env, toml))
for argv, text in ((["--keep", "-1"], ""), ([], "kepe = 5")):
    try:
        load(argv, {}, text)
    except (ValueError, TypeError) as err:
        print(type(err).__name__)`, out: `typed: {}
Settings(keep=7, compress=True)
typed: {'keep': 9, 'compress': False}
Settings(keep=9, compress=False)
typed: {'keep': -1}
ValueError
typed: {}
TypeError
`}],
  quiz: [["What does `type=bool` give for `--compress False`?",["False","True","An error"],1,"`bool(\"False\")` is True, because the text is not empty."],["Why is `default=3` a problem if the environment may also set `keep`?",["The default looks like a typed value","3 is not a text","Defaults are read last"],0,"The command line then always contains a value and wins over the environment."],["What does `parse_args` do with a wrong option?",["Returns None","Raises ValueError","Raises SystemExit with code 2"],2,"It prints the message to stderr and exits, which `except Exception` does not catch."]],
  cheat: ["Everything from the command line and the environment is text.","`type` is a function from text to value; only string defaults go through it.","Never `type=bool`: `store_true` or `BooleanOptionalAction`.","`append` extends a default list; use None instead.","Usage errors: `SystemExit(2)`; test with `parse_args([...])`.","Defaults, file, environment, command line: the last one given wins.","One frozen dataclass, checked at the start.","No secrets on the command line, and `repr=False` for the field."],
}),
'math-statistics': lesson({
  min: 32,
  learn: ["Add and compare floats correctly","Choose between floor, trunc and round","Average directions and distances","Pick mean, median and deviation","Keep NaN out of statistics","Sort records with operator helpers"],
  met: ["Input","Operation","Result"],
  boxes: [["raw","Sensors","server","rain, temperature, wind"],["math","math","gear","exact functions"],["stat","statistics","chart","mean, median, spread"],["check","Check","shield","gaps and broken values"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "A mean by hand", h: "What can go wrong in `sum(xs) / len(xs)`?", 
      p: ["A weather station sends the rain of the last hours: 0.2, 0.0, 1.3. The mean is one line: `sum(rain) / len(rain)`. In the first night the station is offline, the list is empty, and the line raises `ZeroDivisionError`. The message speaks of a division, although the real problem is that there is no data. `statistics.mean([])` raises `StatisticsError` and says that at least one data point is needed.",
          "The next day one hour is missing and the list contains None. Now `sum` raises `TypeError`. The quick repair `x or 0` turns the gap into “no rain” and makes the mean too small. That is worse than the error, because nobody notices it. Before any calculation decide what a gap means: leave the hour out, or refuse a day with too many gaps. No function can make this decision for you."], 
      c: ["warn","A missing value is not zero."], bad: ["raw"], o: {"mem":{"l":"A mean by hand","c":["[]","sum / len","ZeroDivisionError"],"hl":[2]}}, 
      f: [["raw","mem","bad","sum / len"]], note: "sum(rain) / len(rain)", m: ["[]","sum / len","ZeroDivisionError"] },
    { tag: "CONCEPT", n: "Adding floats", h: "Is ten times 0.1 equal to 1?", 
      p: ["Ten measurements of 0.1 mm should give 1 mm. The number 0.1 has no exact binary form, and in a simple loop with `+=` every addition is rounded again. The result is 0.9999999999999999. `math.fsum` keeps the lost parts and rounds only once, at the end. Since Python 3.12 the built-in `sum` also corrects floats and gives 1.0 here, but only `fsum` promises the correctly rounded result.",
          "Do not compare measured floats with `==`. `math.isclose(a, b)` accepts a relative difference of one billionth. Close to zero this fails: nothing except zero itself is relatively close to 0, so give an `abs_tol` such as `1e-9` there. `math.prod` multiplies all values, and for an empty list it returns 1. For money none of these is the answer. Use `Decimal` or whole cents instead."], 
      c: ["key","`fsum` rounds once. Compare with `isclose`, near zero with `abs_tol`."], on: ["math"], o: {"mem":{"l":"Adding floats","c":["10 × 0.1 mm","+= in a loop","0.9999999999999999"],"hl":[2]}}, 
      f: [["math","mem","good","+= in a loop"]], note: "math.fsum([0.1] * 10)   # 1.0", m: ["10 × 0.1 mm","+= in a loop","0.9999999999999999"] },
    { tag: "CONCEPT", n: "Four ways to cut", h: "What is −2.5 degrees as a whole number?", 
      p: ["The display shows whole degrees, and it is −2.5 outside. `math.floor` goes down to −3, `math.ceil` goes up to −2. `math.trunc` cuts off the digits and gives −2, exactly like `int()`. For positive numbers floor and trunc are the same, and so the mistake is found only in winter. Whoever sorts temperatures into classes with `int(t)` puts −0.5 and 0.5 into the same class, which is therefore twice as wide.",
          "`round(-2.5)` gives −2 and `round(2.5)` gives 2: exactly in the middle Python goes to the even number. That avoids pushing long sums upwards. With digits the binary form decides: `round(2.675, 2)` is 2.67, because the stored number is slightly smaller. `//` always goes down like floor, so `-7 // 2` is −4. For rules such as “five always goes up” use `Decimal` with `ROUND_HALF_UP`."], 
      c: ["key","floor goes down, trunc towards zero, round to the nearest, in the middle to the even one."], on: ["math"], o: {"mem":{"l":"Four ways to cut","c":["−2.5","math.floor","−3"],"hl":[2]}}, 
      f: [["math","mem","good","math.floor"]], note: "int(-2.5)   # -2", m: ["−2.5","math.floor","−3"] },
    { tag: "CONCEPT", n: "Whole numbers", h: "When do three sensors report together again?", 
      p: ["One sensor reports every 4 minutes, one every 6, one every 10. They meet again after `math.lcm(4, 6, 10)`, which is 60 minutes. `math.gcd(4, 6, 10)` gives 2: a clock that wakes up every two minutes hits all of them. Both functions take several numbers since Python 3.9. `math.comb(5, 2)` answers how many pairs can be made from five stations, and `math.perm(5, 2)` counts the order as well.",
          "These functions work with whole numbers of any size and never lose a digit. `int(math.sqrt(n))` does lose some: for `10**30 - 1` it gives one too many, because the root is calculated as a float with about 16 digits. `math.isqrt(n)` is exact. Python 3.15 collects these functions in the new module `math.integer`; the names in `math` continue to work."], 
      c: ["key","For whole numbers use the whole-number functions. The detour through float loses digits."], on: ["math"], o: {"mem":{"l":"Whole numbers","c":["4, 6, 10 minutes","math.lcm","60 minutes"],"hl":[2]}}, 
      f: [["math","mem","good","math.lcm"]], note: "math.lcm(4, 6, 10)", m: ["4, 6, 10 minutes","math.lcm","60 minutes"] },
    { tag: "CONCEPT", n: "Wind has a direction", h: "What is the mean of 350° and 20°?", 
      p: ["The wind comes from 350 degrees and then from 20 degrees, both times roughly from the north. The ordinary mean is 185, nearly south. Degrees are a circle, and 0 and 360 are the same place. Turn each direction into an arrow with `cos` and `sin`, add the arrows, and ask `math.atan2(y, x)` for the direction of the result. That gives 5 degrees, which is right.",
          "The functions of `math` expect radians. `math.sin(90)` is 0.89 without any error; write `math.sin(math.radians(90))`. `atan2` takes y first and knows the quarter from both signs, while `atan(y / x)` mixes up opposite directions and fails for x = 0. Its result can be negative, so `% 360` brings it back to the compass. The length comes from `math.hypot(x, y)`, and the distance between two points from `math.dist(p, q)`."], 
      c: ["warn","Degrees do not have an ordinary mean, and `math` counts in radians."], on: ["math"], o: {"mem":{"l":"Wind has a direction","c":["350°, 20°","(350 + 20) / 2","185°, south!"],"hl":[2]}}, 
      f: [["math","mem","good","(350 + 20) / 2"]], note: "math.degrees(math.atan2(y, x)) % 360", m: ["350°, 20°","(350 + 20) / 2","185°, south!"] },
    { tag: "THEORY", n: "The typical value", h: "Which number describes 12, 13, 14, 13 and 95?", 
      p: ["Four hours were mild, and then the sensor broke and reported 95 degrees. `statistics.mean` gives 29.4, a temperature that never existed. `statistics.median` sorts the values and takes the middle one: 13. Each value pulls at the mean, in proportion to its distance. For the median only the order counts, and it makes no difference whether the last value is 15 or 95.",
          "The median is not always better. For the total amount of rain you need the mean, because mean times number of hours is the sum, and one real storm has to count. `mode` returns the most common value; if several are equally common, the first one that appeared. `multimode` returns them all as a list. `fmean` is the fast variant of `mean`: it converts to float, while `mean` calculates exactly and keeps `Fraction` and `Decimal`."], 
      c: ["key","The mean uses every distance, the median only the order."], on: ["stat"], o: {"mem":{"l":"The typical value","c":["12, 13, 14, 13, 95","mean or median","29.4 or 13"],"hl":[2]}}, 
      f: [["stat","mem","good","mean or median"]], note: "statistics.median(temps)", m: ["12, 13, 14, 13, 95","mean or median","29.4 or 13"] },
    { tag: "PROBLEM", n: "n or n − 1", h: "Why are there two standard deviations?", 
      p: ["The values 12, 14, 13, 13 have the mean 13. `pstdev` divides the squared distances by 4 and gives 0.71; `stdev` divides by 3 and gives 0.82. Use `pstdev` if these four hours are everything you want to describe. Use `stdev` if they are a sample and you want to say something about the whole month. That is the usual case.",
          "Why one less? The mean was calculated from the same four values and therefore lies as close to them as possible. The distances come out too small, and dividing by n − 1 corrects the variance for that. With a thousand values it hardly matters, with four it is a difference of 15 percent. One value alone has no spread: `stdev([12])` raises `StatisticsError`, `pstdev([12])` gives 0. NumPy’s `np.std` divides by n unless you ask for something else."], 
      c: ["key","A sample: `stdev`, n − 1. Everything there is: `pstdev`, n."], bad: ["stat"], o: {"mem":{"l":"n or n − 1","c":["12, 14, 13, 13","stdev / pstdev","0.82 / 0.71"],"hl":[2]}}, 
      f: [["stat","mem","bad","stdev / pstdev"]], note: "statistics.stdev(temps)", m: ["12, 14, 13, 13","stdev / pstdev","0.82 / 0.71"] },
    { tag: "CONCEPT", n: "Cutting into quarters", h: "How many cuts make four parts?", 
      p: ["“In the coldest quarter of the hours it was below 13 degrees.” Such cut points come from `statistics.quantiles(temps, n=4)`. The result has three numbers, not four, because three cuts make four parts; the middle one is the median. With `n=100` you get 99 percentiles, and the 95th is at index 94. The input need not be sorted. The distance between the first and the last quartile shows the spread and hardly reacts to a broken sensor.",
          "There are two methods. For 0, 2, 4, 6, 8 the default `\"exclusive\"` gives 1, 4, 7. It treats the data as a sample, so lower and higher values may exist outside it. `\"inclusive\"` gives 2, 4, 6 and treats the smallest and the largest value as the real limits. NumPy’s `percentile` works like `\"inclusive\"` by default. If two programs show different quartiles for the same data, this is the usual reason."], 
      c: ["key","n parts have n − 1 cut points. Say which method you used."], on: ["stat"], o: {"mem":{"l":"Cutting into quarters","c":["0, 2, 4, 6, 8","quantiles(n=4)","1, 4, 7"],"hl":[2]}}, 
      f: [["stat","mem","good","quantiles(n=4)"]], note: "statistics.quantiles(rain, n=4)", m: ["0, 2, 4, 6, 8","quantiles(n=4)","1, 4, 7"] },
    { tag: "CONCEPT", n: "A line through points", h: "Does more sun make more visitors?", v: "Python 3.10", 
      p: ["`statistics.correlation(sun, visitors)` returns a number from −1 to 1. Close to 1 means: the points lie nearly on a rising straight line. `linear_regression(sun, visitors)` returns this line as `slope` and `intercept`. With 1, 2, 3, 4 hours of sun and 20, 40, 60, 80 visitors the slope is 20 per hour, and an estimate for 5 hours is `slope * 5 + intercept`, so 100.",
          "On the fifth day there is sun for five hours and nobody comes, because the road is closed. The correlation falls from 1 to 0. One point is enough, so look at the points before you trust the number. A high correlation also gives no cause: ice cream and sunburn rise together because of the sun. And 0 only excludes a straight line; a clean curve can have the correlation 0 too."], 
      c: ["warn","Correlation measures a straight line. It says nothing about the cause."], on: ["stat"], o: {"mem":{"l":"A line through points","c":["1–4 h sun, 20–80 visitors","linear_regression","slope 20"],"hl":[2]}}, 
      f: [["stat","mem","good","linear_regression"]], note: "slope, intercept = linear_regression(sun, visitors)", m: ["1–4 h sun, 20–80 visitors","linear_regression","slope 20"] },
    { tag: "CONCEPT", n: "Sorting by fields", h: "How do you sort by city and then by temperature?", 
      p: ["The readings are tuples: `(\"Ulm\", 13)`, `(\"Bonn\", 15)`, `(\"Ulm\", 9)`. `sorted(rows, key=itemgetter(0, 1))` sorts by city and within a city by temperature. `operator.itemgetter(0, 1)` makes a function that returns `(row[0], row[1])`, and tuples are compared from left to right. For dictionaries the keys are names: `itemgetter(\"city\", \"temp\")`. A missing key raises `KeyError`, as with normal access.",
          "`attrgetter(\"temp\")` does the same with attributes and also understands dots, as in `\"station.city\"`. `methodcaller(\"strip\")` calls a method. A lambda can do all this too, and the difference in speed is small; the advantage is that the name says what happens, and that these objects can be pickled for another process. If one field should go down and one up, sort twice, last field first. The sort is stable, so the first order survives."], 
      c: ["key","`itemgetter(a, b)` returns a tuple, and tuples are compared from the left."], on: ["raw"], o: {"mem":{"l":"Sorting by fields","c":["(\"Ulm\", 13), (\"Bonn\", 15), (\"Ulm\", 9)","itemgetter(0, 1)","Bonn 15, Ulm 9, Ulm 13"],"hl":[2]}}, 
      f: [["raw","mem","good","itemgetter(0, 1)"]], note: "rows.sort(key=itemgetter(0, 1))", m: ["(\"Ulm\", 13), (\"Bonn\", 15), (\"Ulm\", 9)","itemgetter(0, 1)","Bonn 15, Ulm 9, Ulm 13"] },
    { tag: "PROBLEM", n: "Not a number", h: "Why is the hottest hour sometimes `nan`?", 
      p: ["A disturbed sensor sends `nan`, “not a number”. It is a float, so no type check stops it. Every comparison with it is False, even `nan == nan`. `max([nan, 3, 5])` starts with nan, and nothing is greater, so nan stays. In `max([3, nan, 5])` the 5 wins. The same three readings give another result in another order, and there is no error message.",
          "Sorting is built on comparisons too: `sorted([3, nan, 1, 2])` returns the list unchanged. The median takes the middle of this wrong order. It may be nan, or an ordinary number that is simply wrong, which is more dangerous. The mean at least becomes nan visibly. Remove the values first: `[t for t in temps if not math.isnan(t)]`. The test `t != t` is also true only for nan, but nobody understands it at first sight."], 
      c: ["warn","Filter NaN before you sort, take a maximum or a median."], bad: ["check"], o: {"mem":{"l":"Not a number","c":["nan, 3, 5","max","nan"],"hl":[2]}}, 
      f: [["check","mem","bad","max"]], note: "clean = [t for t in temps if not math.isnan(t)]", m: ["nan, 3, 5","max","nan"] },
    { tag: "INTERVIEW", n: "Which tool", h: "“When is `statistics` enough, and when do you take NumPy?”", 
      p: ["“For some hundred values in a script or a web request I take `statistics`. It needs no installation, says clearly what is wrong when there is no data, and `mean` calculates exactly, also with `Fraction` and `Decimal`. NumPy pays off when there are millions of numbers or whole tables: its loops run in C over one compact block of memory. With tables that have names and gaps I go one step further, to pandas.”",
          "Then name the differences that hurt when changing. `np.std` divides by n, `statistics.stdev` by n − 1, and pandas also uses n − 1. `np.mean([])` gives a warning and nan, where `statistics` raises an error. NumPy whole numbers have a fixed size and can overflow. For many small lists NumPy is even slower, because each list has to be converted first. So the size of the data decides, not taste."], 
      c: ["key","Small and exact: `statistics`. Large and fast: NumPy. Check the defaults when you change."], on: ["stat"], o: {"mem":{"l":"Which tool","c":["12, 14, 13, 13","stdev / np.std","0.82 / 0.71"],"hl":[2]}}, 
      f: [["stat","mem","good","stdev / np.std"]], note: "np.std(temps, ddof=1)   # like statistics.stdev", m: ["12, 14, 13, 13","stdev / np.std","0.82 / 0.71"] },
    { tag: "RECAP", n: "The daily report", h: "How does the station report a day with a broken sensor?", 
      p: ["The report first throws out None and nan and counts them. If too many hours are missing, it says “not enough data” and shows no number. The typical temperature is the median, so one broken 95 does no damage, and beside it stand the quartiles. The rain is added with `fsum`, and here every value counts. The wind is averaged as arrows, not as degrees.",
          "Every number in the report names its rule: median, sample deviation, how many hours. A test contains the difficult days: no data, one value, a nan at the start and one in the middle, −2.5 degrees, wind around north. An ordinary day passes with nearly every formula. The difficult days show whether somebody has thought about the meaning and not only about the formula."], 
      c: ["key","Clean, count, then calculate, and say which rule was used."], on: ["check"], o: {"mem":{"l":"The daily report","c":["12, nan, 14, 13, 95","clean, median","13.5 from 4 hours"],"hl":[2]}}, 
      f: [["check","mem","good","clean, median"]], note: "report(day)   # median 13.5, 4 of 5 hours", m: ["12, nan, 14, 13, 95","clean, median","13.5 from 4 hours"], 
      table: [["Question","Tool"],["exact float sum","`math.fsum`"],["are two floats equal?","`math.isclose`, `abs_tol` near 0"],["whole root","`math.isqrt`"],["direction","`math.atan2(y, x)`, radians"],["typical value with outliers","`median`, `quantiles`"],["spread of a sample","`stdev`"],["broken readings","`math.isnan`, before everything"]] },
  ],
  code: {"title":"PYTHON","name":"weather.py",src: `import math
from operator import itemgetter

def wind_direction(degrees):
    x = math.fsum(math.cos(math.radians(d)) for d in degrees)
    y = math.fsum(math.sin(math.radians(d)) for d in degrees)
    if math.hypot(x, y) < 1e-9:
        return None                      # the arrows cancel out
    return round(math.degrees(math.atan2(y, x))) % 360

total = 0.0
for _ in range(10):
    total += 0.1
print(total == 1, math.isclose(total, 1), math.fsum([0.1] * 10) == 1)
print(math.isclose(0, 1e-12), math.isclose(0, 1e-12, abs_tol=1e-9))

for f in (math.floor, math.ceil, math.trunc, round):
    print(f.__name__, f(-2.5), f(2.5))

big = 10**30 - 1
print(int(math.sqrt(big)) - math.isqrt(big))
print(wind_direction([350, 20]), wind_direction([0, 180]))

rows = [("Ulm", 13), ("Bonn", 15), ("Ulm", 9)]
print(sorted(rows, key=itemgetter(0, 1)))`, out: `False True True
False True
floor -3 2
ceil -2 3
trunc -2 2
round -2 2
1
5 None
[('Bonn', 15), ('Ulm', 9), ('Ulm', 13)]
`},
  codes: [{"title":"PYTHON","name":"report.py",src: `import math
import statistics as st

def report(temps, minimum=3):
    clean = [t for t in temps if t is not None and not math.isnan(t)]
    hours = f"{len(clean)} of {len(temps)} hours"
    if len(clean) < minimum:
        return f"not enough data ({hours})"
    low, middle, high = st.quantiles(clean, n=4, method="inclusive")
    return (f"median {middle}, quartiles {low} to {high}, "
            f"mean {st.fmean(clean):.1f}, spread {st.stdev(clean):.1f} ({hours})")

nan = math.nan
print(report([12, 13, 14, 13, 15]))
print(report([12, 13, 14, 13, 95]))      # broken sensor
print(report([12, nan, 14, 13, None]))
print(report([nan, None, 12]))

print(max([nan, 3, 5]), max([3, nan, 5]))
print(st.median([1, nan, 3]), st.median([nan, 1, 3]))

sun, visitors = [1, 2, 3, 4], [20, 40, 60, 80]
line = st.linear_regression(sun, visitors)
print(round(line.slope * 5 + line.intercept, 2))
print(round(st.correlation(sun + [5], visitors + [0]), 2))`, out: `median 13.0, quartiles 13.0 to 14.0, mean 13.4, spread 1.1 (5 of 5 hours)
median 13.0, quartiles 13.0 to 14.0, mean 29.4, spread 36.7 (5 of 5 hours)
median 13.0, quartiles 12.5 to 13.5, mean 13.0, spread 1.0 (3 of 5 hours)
not enough data (1 of 3 hours)
nan 5
nan 1
100.0
0.0
`}],
  quiz: [["What does `round(2.5)` give?",["3","2","2.0"],1,"Exactly in the middle Python rounds to the even number."],["One of 50 readings is far too high. Which value hardly changes?",["The mean","The standard deviation","The median"],2,"For the median only the order counts."],["How many numbers does `quantiles(data, n=4)` return?",["3","4","5"],0,"Three cuts make four parts."]],
  cheat: ["`fsum` rounds once; compare with `isclose`, near zero with `abs_tol`.","floor goes down, trunc and `int` to zero, `round` to even in the middle.","`isqrt`, `lcm`, `gcd`, `comb` are exact for whole numbers.","Angles: radians, `atan2(y, x)`, average as arrows.","Outliers: median and quartiles instead of mean.","`stdev` for a sample (n − 1), `pstdev` for everything (n).","Filter NaN first: it breaks `max`, sorting and the median silently.","`itemgetter(a, b)` sorts by several fields."],
})
};
