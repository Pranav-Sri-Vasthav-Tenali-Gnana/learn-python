import { lesson } from '../mk.js';

export default {
'integers': lesson({
  min: 28,
  learn: ['Cross a signed 64-bit boundary', 'Estimate the cost of large counts', 'Group negative offsets', 'Parse counter snapshots', 'Count Boolean decisions', 'Validate a binary export'],
  met: ['Input', 'Operation', 'Result'],
  boxes: [['views', 'Views', 'user', 'accepted plays'], ['offset', 'Offset', 'clock', 'signed seconds'], ['log', 'Log', 'doc', 'counter text'], ['wire', 'Export', 'layers', 'eight bytes']],
  extra: { mem: { k: 'chips', x: 500, y: 300, w: 800, l: 'VIDEO SITE', c: [] } },
  steps: [
    { tag: 'SETUP', n: 'One more view', h: 'What happens after 9,223,372,036,854,775,807 views?',
      p: ['A video site replays years of traffic to test its lifetime counter. The test starts at `2**63 - 1` views. One accepted play reaches `2**63` and another takes the count one higher. A Java `long` would wrap to a negative number on the first addition. A dashboard that reads those signed values into Python and subtracts yesterday’s total would then report an enormous loss of views during a successful launch.',
          'Python guarantees arbitrary precision for built-in integers. With enough memory, both increments succeed and the difference between the final and initial counts is exactly two. The expression `views += 1` binds the name to an integer with the new value. An earlier assignment `yesterday = views` still holds the previous value because integers are immutable. That snapshot gives the dashboard a reliable starting point for subtraction.'],
      c: ['key', 'A built-in integer keeps the high bit when the count crosses a signed boundary.'], on: ['views'], o: { mem: { l: 'One more view', c: ['2**63 − 1', '2**63 + 1'], hl: [1] } },
      f: [['views', 'mem', 'good', 'add two']], note: 'views += 2', m: ['2**63 − 1', 'add two', '2**63 + 1'] },
    { tag: 'THEORY', n: 'Internal digits', h: 'When does the counter need another digit?',
      p: ['On a typical 64-bit CPython build, each internal digit holds 30 bits of the magnitude. The sign is recorded separately. The counter value `2**30 - 1` fills one such digit with ones. The next play carries into a second digit. Its low digit becomes zero and its high digit becomes one. The new integer needs room for both digits even though the site added just one view.',
          'Inspect `sys.int_info.bits_per_digit` before using that layout in a memory estimate. A build with 30-bit digits needs three digits for both `2**63 - 1` and `2**63`. The signed boundary in the old counter therefore has no special meaning for allocation here. A budget for millions of video counters also needs to include object headers and the references held by the site’s index.'],
      c: ['key', 'CPython’s digit width explains storage growth. Python leaves the layout to the implementation.'], on: ['views'], o: { mem: { l: 'Internal digits', c: ['2**30 − 1', '2 digits at 30 bits'], hl: [1] } },
      f: [['views', 'mem', 'good', 'increment']], note: 'sys.int_info.bits_per_digit', m: ['2**30 − 1', 'increment', '2 digits at 30 bits'] },
    { tag: 'CONCEPT', n: 'Counting cost', h: 'Does each new play cost the same amount?',
      p: ['Consider the worst case for an increment. Every digit of the counter is full, so adding one sends a carry through the entire magnitude. For a large CPython integer, even an increment with a short carry can require copying the remaining digits into a new result. Adding two positive counts takes time linear in the longer digit sequence. Treating each increment as constant time assumes a bound on counter size.',
          'The ranking job also squares each view count to give popular videos more weight. Ordinary multiplication of two equally long magnitudes combines pairs of digits, giving quadratic work in the number of digits. CPython switches to Karatsuba multiplication for sufficiently large balanced inputs. That reduces the exponent but still costs more asymptotically than addition. Multiplying a long count by a fixed small weight such as three stays linear.'],
      c: ['tip', 'Include operand sizes when comparing the cost of an increment and a square.'], on: ['views'], o: { mem: { l: 'Counting cost', c: ['n digits', 'O(n) work'], hl: [1] } },
      f: [['views', 'mem', 'good', 'add one']], note: 'views + 1', m: ['n digits', 'add one', 'O(n) work'] },
    { tag: 'CONCEPT', n: 'Full batches', h: 'How many complete batches can the site publish?',
      p: ['The publisher groups accepted views into pairs for a test feed. With seven views, `7 / 2` gives the float `3.5`. The publisher can send only three complete pairs. For two integer operands, `7 // 2` returns the integer `3` by taking the floor of the exact quotient. The last unpaired view must wait for the next accepted play before the feed can include it.',
          'At the lifetime count, even dividing by one can change the reported number. On ordinary binary64 builds, `(2**63 + 1) / 1` rounds to the floating value of `2**63`. Applying `int` afterward cannot recover the missing view. With integer operands, `views // 1` preserves every digit. Use integer division directly when computing a batch index that must identify the exact position in the replay.'],
      c: ['warn', 'Converting a rounded quotient back to an integer cannot recover a lost play.'], on: ['views'], o: { mem: { l: 'Full batches', c: ['2**63 + 1', '2**62 full batches'], hl: [1] } },
      f: [['views', 'mem', 'good', 'divide by 2']], note: 'views // 2', m: ['2**63 + 1', 'divide by 2', '2**62 full batches'] },
    { tag: 'PROBLEM', n: 'Before launch', h: 'Which two-second bucket contains second −7?',
      p: ['Some previews arrived before the public launch. The replay uses launch as second zero and labels each two-second bucket by its start divided by two. For a preview at second −7, the exact quotient is −3.5. Flooring moves down to −4, so `-7 // 2` selects the bucket starting at −8. Truncating toward zero would select bucket −3, which starts a second after the preview.',
          'Python pairs that floor with `-7 % 2 == 1`. For integers and any nonzero divisor, `a == (a // b) * b + a % b`. Here the check gives `(-4) * 2 + 1 == -7`. The remainder has smaller magnitude than the divisor and, when nonzero, shares its sign. For a negative divisor, `7 % -2 == -1`, so a blanket promise of nonnegative remainders would be wrong.'],
      c: ['warn', 'Floor the bucket number before interpreting the remainder as a position.'], bad: ['offset'], o: { mem: { l: 'Before launch', c: ['−7 seconds', 'bucket −4, slot 1'], hl: [1] } },
      f: [['offset', 'mem', 'bad', 'divide by 2']], note: 'divmod(-7, 2)', m: ['−7 seconds', 'divide by 2', 'bucket −4, slot 1'] },
    { tag: 'CONCEPT', n: 'Minute marks', h: 'Where does a preview appear on the minute chart?',
      p: ['The minute chart needs both the label of a bar and a position inside it. Unpack `minute, second = divmod(offset, 60)` to get the floor quotient and remainder together. An offset of 67 gives minute one and second seven. The preview at −7 gives minute −1 and second 53. That bar begins at −60, so moving 53 seconds forward lands on the preview.',
          'A duration label needs a different interpretation. Printing those two fields as `-1:53` suggests a wait of one minute and 53 seconds. For a countdown, take `divmod(abs(offset), 60)` and put the original sign in front of the entire duration. The preview is then seven seconds early. Test the exact boundary at −60 as well, where the chart must place the play at second zero of minute −1.'],
      c: ['tip', 'Use signed offsets for chart coordinates and a separate sign for countdowns.'], on: ['offset'], o: { mem: { l: 'Minute marks', c: ['−7 seconds', 'minute −1, second 53'], hl: [1] } },
      f: [['offset', 'mem', 'good', 'divmod by 60']], note: 'minute, second = divmod(offset, 60)', m: ['−7 seconds', 'divmod by 60', 'minute −1, second 53'] },
    { tag: 'CONCEPT', n: 'Saved counts', h: 'How can four spellings restore the same count?',
      p: ['A small replay saves a checkpoint after sixteen views. In Python source, `0b1_0000`, `0o20` and `0x10` denote the same integer as `16`. The prefixes select binary, octal and hexadecimal respectively. The underscore separates digits for a reader and contributes nothing to the value. Once the count has been parsed, the integer carries no record of which spelling the checkpoint writer chose.',
          'Use `int(text, base)` with the base declared by the checkpoint format. An unprefixed `"10"` means sixteen under base 16 and ten under the default base 10. For a feed that follows Python’s prefix conventions, `int("0x1_0", 0)` detects hexadecimal and accepts the separator. Base zero rejects `"0016"`, so a decimal log padded with leading zeros needs an explicit decimal parser to restore that checkpoint.'],
      c: ['tip', 'Select the parser from the log format before comparing restored counts.'], on: ['log'], o: { mem: { l: 'Saved counts', c: ['0x1_0', '16 views'], hl: [1] } },
      f: [['log', 'mem', 'good', 'parse base 0']], note: 'int("0x1_0", 0)', m: ['0x1_0', 'parse base 0', '16 views'] },
    { tag: 'THEORY', n: 'Accepted plays', h: 'Why does summing decisions count views?',
      p: ['The filter emits one Boolean per play. In Python, `bool` is a subclass of `int`. Its two values act like one and zero in integer addition. With decisions `[True, False, True]` the expression `sum(accepted)` adds two views to the lifetime total. Counting the length of that same list would credit the rejected play too, since the filter kept a decision for every event.',
          'The same relationship complicates checkpoint validation. A client accidentally sends `True` in the field for the previous total. The guard `isinstance(value, int)` succeeds, and the replay starts at one view. If the contract accepts only the built-in integer type, use `type(value) is int`. To allow other integer subclasses, exclude Boolean values explicitly before checking that the supplied count is within the permitted range.'],
      c: ['warn', 'A Boolean decision can increment a counter and still be invalid as a checkpoint.'], on: ['views'], o: { mem: { l: 'Accepted plays', c: ['True, False, True', '2 views'], hl: [1] } },
      f: [['views', 'mem', 'good', 'sum']], note: 'sum(accepted)', m: ['True, False, True', 'sum', '2 views'] },
    { tag: 'PROBLEM', n: 'Equal snapshots', h: 'Why did a comparison pass only on small videos?',
      p: ['The replay test parses the same checkpoint twice and checks `first is second`. With the text `"42"` it passes on CPython, which normally keeps a cache of integer objects from −5 through 256. Both conversions can return a reference to the same cached object. The test measures whether the references identify one object, although the site only needs agreement on the number of accepted plays.',
          'Try two independent calls to `int("1000")`. They can produce separate objects whose values compare equal. Repeating a literal in one compiled function can hide the mistake again because the compiler may reuse a constant. Python promises neither outcome for the identity of equal integers. Assert `restored == views` for checkpoints and reserve `is` for a genuine singleton such as `None` when the checkpoint is absent.'],
      c: ['warn', 'Integer identity cannot establish whether two checkpoint readers agree.'], bad: ['log'], o: { mem: { l: 'Equal snapshots', c: ['two parses of 1000', 'equal counts'], hl: [1] } },
      f: [['log', 'mem', 'bad', 'compare values']], note: 'restored == views', m: ['two parses of 1000', 'compare values', 'equal counts'] },
    { tag: 'PROBLEM', n: 'Oversized logs', h: 'Why can a valid integer fail to print?',
      p: ['A broken uploader sends five thousand nines as the view total. CPython’s default limit of 4,300 digits rejects `int(text)` with `ValueError`. Decimal conversion of a very long binary magnitude can take more than linear time, and parsing in the other direction is expensive too. A stream of oversized checkpoints could otherwise occupy a worker for much longer than the byte count alone suggests.',
          'The replay can compute `10**5000` successfully and still fail when `str(views)` formats it for a log. Inspect the active setting with `sys.get_int_max_str_digits()` because deployments can change the limit. Power-of-two bases such as hexadecimal allow direct grouping of bits and escape this particular restriction. Enforce the site’s own input length before parsing any checkpoint, including hex, and log the bit length when diagnosing oversized totals.'],
      c: ['warn', 'Decimal text conversion has a configurable guard independent of integer arithmetic.'], bad: ['log'], o: { mem: { l: 'Oversized logs', c: ['5000 decimal digits', 'ValueError'], hl: [1] } },
      f: [['log', 'mem', 'bad', 'parse at default']], note: 'sys.get_int_max_str_digits()', m: ['5000 decimal digits', 'parse at default', 'ValueError'] },
    { tag: 'CONCEPT', n: 'Integer tools', h: 'How large a square can the view wall fill?',
      p: ['The anniversary page lights one tile per view in the largest complete square it can fill. For a nonnegative count, `side = math.isqrt(views)` guarantees `side**2 <= views < (side + 1)**2`. Seventeen views fill a square four tiles wide. Just below a sufficiently large perfect square, a floating root can round up to the next integer and promise a square with one tile missing.',
          'The replay also needs the width of an unsigned count and a repeatable bucket for the anniversary experiment. The expression `views.bit_length()` counts significant magnitude bits, giving zero for zero and 64 for `2**63`. The bucket formula `pow(views, 5, 97)` computes the fifth power modulo 97 using modular arithmetic. It avoids materializing the full power before taking the remainder, which matters as the experiment’s exponent grows.'],
      c: ['key', 'Keep square sizes, bit widths and modular powers in integer arithmetic.'], on: ['views'], o: { mem: { l: 'Integer tools', c: ['17 views', '4 per side'], hl: [1] } },
      f: [['views', 'mem', 'good', 'integer square root']], note: 'math.isqrt(17)', m: ['17 views', 'integer square root', '4 per side'] },
    { tag: 'INTERVIEW', n: 'Export limits', h: 'Can an int overflow?',
      p: ['Start by identifying the type doing the addition. Two built-in Python integers can cross the signed 64-bit boundary exactly, subject to available memory. A NumPy array with dtype `int64` has a fixed width for each element. Adding one to a maximum element in an array operation that retains that dtype can wrap the result to the minimum. Converting that result to a Python integer afterward preserves the damage.',
          'The video exporter has a separate range check. Packing `2**63` with `struct.pack(">q", views)` raises `struct.error` because the field is signed. Passing the same count to `ctypes.c_int64` instead yields a negative value through its fixed-width conversion. If both endpoints agree on an unsigned eight-byte protocol, validate `0 <= views < 2**64` and pack with `">Q"`. Merely changing the writer leaves an old reader interpreting the high bit as a sign.'],
      c: ['warn', 'Identify the arithmetic type and the destination field before promising an exact export.'], on: ['wire'], o: { mem: { l: 'Export limits', c: ['2**63 views', 'struct.error'], hl: [1] } },
      f: [['wire', 'mem', 'good', 'pack signed']], note: 'struct.pack(">q", views)', m: ['2**63 views', 'pack signed', 'struct.error'] },
    { tag: 'RECAP', n: 'Replay audit', h: 'Can the site account for both new plays?',
      p: ['Replay three filter decisions from the checkpoint one below `2**63`. The first and third plays pass, taking the counter to `2**63 + 1`. Subtracting the saved count must yield two even though the signed export boundary lies between the snapshots. Parse the hexadecimal checkpoint again and compare by value. A round trip through floating division would lose the last play and break that audit.',
          'One accepted preview belongs in minute −1 at second 53. Reconstruct its offset as `60 * minute + second` and check that it equals −7. Now export the new lifetime count under the agreed unsigned format and read those bytes back as unsigned. These checks isolate three different mistakes that a single test on a small positive video would miss, from a misplaced preview to a truncated count or a signed reader.'],
      c: ['key', 'Audit the count, the preview position and the exported value independently.'], on: ['views'], o: { mem: { l: 'Replay audit', c: ['2**63 − 1', '2**63 + 1'], hl: [1] } },
      f: [['views', 'mem', 'good', 'accept two']], note: 'views - yesterday == 2', m: ['2**63 − 1', 'accept two', '2**63 + 1'] },
  ],
  code: { title: 'PYTHON', name: 'views.py', src: `import sys
from math import isqrt

views = 2**63 - 1
accepted = [True, False, True]
views += sum(accepted)
print(views)
print(views.bit_length())
print(sys.int_info.bits_per_digit)
print(views / 1 == views)
print(views // 1 == views)

saved = "0x8000_0000_0000_0001"
print(int(saved, 0) == views)
print(pow(views, 5, 97))

side = isqrt(views)
print(side)
print(side**2 <= views < (side + 1)**2)`, out: `9223372036854775809
64
30
False
True
True
29
3037000499
True
` },
  codes: [{ title: 'PYTHON', name: 'offsets.py', src: `import struct
from ctypes import c_int64

for offset in (67, -7, -60):
    minute, second = divmod(offset, 60)
    print(offset, minute, second)
    assert offset == minute * 60 + second

print(-7 // 2, -7 % 2)
views = 2**63
try:
    struct.pack(">q", views)
except struct.error:
    print("Outside signed range")

print(c_int64(views).value)
packet = struct.pack(">Q", views)
print(packet.hex())`, out: `67 1 7
-7 -1 53
-60 -1 0
-4 1
Outside signed range
-9223372036854775808
8000000000000000
` }],
  quiz: [
    ['Which pair locates a play seven seconds before launch?', ['`(0, -7)`', '`(-1, 53)`', '`(-1, 7)`'], 1, 'The preceding minute starts at −60. Adding 53 reaches −7.'],
    ['Which check accepts a built-in integer count and rejects a Boolean?', ['`type(count) is int`', '`isinstance(count, int)`', '`bool(count)`'], 0, 'An exact type check also excludes every other subclass of int.'],
    ['Which export holds exactly `2**63` views?', ['Signed eight bytes', 'Signed four bytes', 'Unsigned eight bytes'], 2, 'The largest signed eight-byte count falls one short.'],
  ],
  cheat: ['`int` grows with the magnitude.', '`//` floors. A nonzero remainder takes the divisor’s sign.', '`divmod(offset, 60)` returns a minute and a second.', '`int(text, 0)` recognizes base prefixes.', '`sum` counts true decisions.', 'Compare counts with `==`.', 'Check decimal conversion limits separately from bit length.', 'Validate the range before packing.'],
}),
'floats': lesson({
  min: 28,
  learn: ['Inspect the exact binary reading', 'Explain round-trip text', 'Set a tolerance near zero', 'Compare summation methods', 'Identify missing readings', 'Predict rounding at ties'],
  met: ['Input', 'Operation', 'Result'],
  boxes: [['sensor', 'Sensor', 'clock', 'litre pulses'], ['tank', 'Tank', 'layers', 'reference volume'], ['log', 'Log', 'doc', 'sample text'], ['alarm', 'Alarm', 'user', 'quality check']],
  extra: { mem: { k: 'chips', x: 500, y: 300, w: 800, l: 'FLOW SENSOR', c: [] } },
  steps: [
    { tag: 'SETUP', n: 'Ten pulses', h: 'Why does a litre of water fall short?',
      p: ['A flow sensor sends ten readings of `0.1` litres during a calibration run. The reference tank holds exactly one litre. The logger starts at `0.0` and adds each reading to its running total. On a typical Python build the final display reads `0.9999999999999999`. An alarm that waits for `total == 1.0` stays silent even though the log contains all ten pulses in the expected order.',
          'Trace the loop after each pulse. At the third addition it shows `0.30000000000000004`, slightly above the intended volume. At the tenth it lands slightly below. Each addition rounds its own result to an available floating value, which becomes the input to the next addition. A single multiplication `10 * 0.1` gives `1.0` here because it reaches the final rounding step by a different route.'],
      c: ['key', 'The loop rounds ten successive totals. The final error can have either sign.'], on: ['sensor'], o: { mem: { l: 'Ten pulses', c: ['10 × 0.1 L', '0.9999999999999999 L'], hl: [1] } },
      f: [['sensor', 'mem', 'good', 'add in a loop']], note: 'total += reading', m: ['10 × 0.1 L', 'add in a loop', '0.9999999999999999 L'] },
    { tag: 'THEORY', n: 'Binary scale', h: 'How many bits describe a reading?',
      p: ['CPython uses a C `double` for a float. On the usual IEEE 754 binary64 platform, one bit gives the sign, eleven encode the exponent and 52 store the fraction. A normal value has an implicit leading one, bringing its precision to 53 significant binary digits. The sensor reading `1.5` is binary `1.1` times two to the power zero. Its stored fraction needs only the first of those 52 positions.',
          'Changing the exponent scales that same binary pattern. A three-litre reading uses the same leading digits as one and a half litres with the exponent increased by one. A reverse flow changes the sign. The exponent extends the range of the meter without adding precision to its significant digits. Very small subnormal values lose the implicit one, so even the 53-bit description needs a qualification near zero.'],
      c: ['key', 'Binary64 gives normal readings 53 significant bits across a wide range of exponents.'], on: ['sensor'], o: { mem: { l: 'Binary scale', c: ['1.5 L', '1.1 binary × 2⁰'], hl: [1] } },
      f: [['sensor', 'mem', 'good', 'normalize']], note: '(1.5).hex()', m: ['1.5 L', 'normalize', '1.1 binary × 2⁰'] },
    { tag: 'CONCEPT', n: 'Exact ratio', h: 'Which number did the logger receive for a tenth?',
      p: ['A finite binary fraction can be written as an integer divided by a power of two. Reducing one tenth leaves a factor of five in the denominator, so the expansion repeats in binary. The parser picks a nearby representable value. On binary64, `(0.1).as_integer_ratio()` gives the pair `(3602879701896397, 36028797018963968)`. Multiplying the numerator by ten gives two more than the denominator, proving the stored reading lies above one tenth.',
          'The calibration engineer can inspect the same quantity in decimal with `Decimal(0.1)`. The result begins `0.10000000000000000555` and continues for many more places. The constructor converts the float exactly, including its small excess. By contrast, `Decimal("0.1")` reads the original decimal instruction directly. Subtracting one Decimal from the other reveals an error introduced before the first addition, even if the sensor itself delivered perfect decimal text.'],
      c: ['tip', 'Inspect the ratio to separate the error in a sample from errors in the running total.'], on: ['sensor'], o: { mem: { l: 'Exact ratio', c: ['0.1 L', '3602879701896397 / 2⁵⁵'], hl: [1] } },
      f: [['sensor', 'mem', 'good', 'inspect ratio']], note: 'sample.as_integer_ratio()', m: ['0.1 L', 'inspect ratio', '3602879701896397 / 2⁵⁵'] },
    { tag: 'CONCEPT', n: 'Log text', h: 'Why does the raw sample still print as 0.1?',
      p: ['The diagnostic log calls `repr(sample)` and prints `0.1`. Several decimal strings round to this same binary64 value when parsed. On modern CPython with ordinary binary64 support, the formatter chooses the shortest sequence of significant decimal digits that reads back to the same float. Both `"0.1"` and `"0.10000000000000001"` qualify for the same reading, so the shorter spelling is sufficient to recover it.',
          'The third running total cannot use `"0.3"` under that rule. Parsing the shorter text produces a different float, so the log shows `0.30000000000000004`. A dashboard with one decimal place hides this distinction for both values. Keep the round-trip representation for diagnosing calculations and retain the original input text separately if a calibration report must distinguish `"0.10"` from `"0.1"`. The float has lost that distinction.'],
      c: ['key', 'A short log entry can recover a float without recovering the spelling sent by the sensor.'], on: ['log'], o: { mem: { l: 'Log text', c: ['0.10000000000000001', '0.1'], hl: [1] } },
      f: [['log', 'mem', 'good', 'repr after parsing']], note: 'float(repr(sample)) == sample', m: ['0.10000000000000001', 'repr after parsing', '0.1'] },
    { tag: 'PROBLEM', n: 'Tank tolerance', h: 'How close must a reading be to pass?',
      p: ['The tank test compares an accumulated reading with an independent reference. Exact equality asks whether the two numerical values coincide. A difference of one representable step fails that test. For finite readings, `math.isclose` compares the absolute difference with the larger of two allowances. One is `rel_tol * max(abs(a), abs(b))` and the other is `abs_tol`. Equality at the boundary of the allowance passes.',
          'Suppose calibration permits a relative discrepancy of one part in a thousand of the larger magnitude. A measured `1.0004` litres passes against `1.0` with `rel_tol=0.001`. A measured `1.002` fails. At a hundred litres the permitted gap grows to roughly a tenth of a litre. If the instrument promises a fixed error in millilitres, that growing allowance could accept a faulty sensor on a large tank.'],
      c: ['warn', 'Translate the calibration rule into a tolerance with the correct scale.'], bad: ['tank'], o: { mem: { l: 'Tank tolerance', c: ['1.0004 L vs 1 L', 'pass'], hl: [1] } },
      f: [['tank', 'mem', 'bad', 'relative tolerance 0.001']], note: 'math.isclose(total, target, rel_tol=0.001)', m: ['1.0004 L vs 1 L', 'relative tolerance 0.001', 'pass'] },
    { tag: 'PROBLEM', n: 'Empty tank', h: 'Why does a tiny residual fail against zero?',
      p: ['After draining the reference litre, the logger subtracts `1.0` from its ten-pulse loop total. The residual is about `-1.11e-16` litres. In a comparison with zero the difference is the entire magnitude of the residual. The relative allowance is that same magnitude multiplied by a factor smaller than one. With the default tolerances, every such nonzero residual fails even if the tank is empty.',
          'For a numerical regression test, allow an absolute error of `1e-12` litres and call `math.isclose(residual, 0.0, abs_tol=1e-12)`. The loop now passes and a simulated leak of `0.0001` litres still fails. For a physical test, derive the allowance from the smallest flow the sensor can resolve. Set `rel_tol=0.0` as well when the same fixed allowance must apply to comparisons against nonzero reference levels.'],
      c: ['tip', 'Express the absolute allowance in the same units as the residual.'], bad: ['tank'], o: { mem: { l: 'Empty tank', c: ['−1.11e−16 L', 'fails against zero'], hl: [1] } },
      f: [['tank', 'mem', 'bad', 'relative test only']], note: 'math.isclose(residual, 0.0, abs_tol=1e-12)', m: ['−1.11e−16 L', 'relative test only', 'fails against zero'] },
    { tag: 'CONCEPT', n: 'Better totals', h: 'Can the logger recover a small pulse between large flows?',
      p: ['A stress test simulates a huge forward flow, a one-litre pulse and an equally huge reverse flow. A simple loop over `[1e16, 1.0, -1e16]` loses the middle litre when it adds one to the first value. Subtracting the large flow then gives zero. Since Python 3.12, CPython’s built-in `sum` uses compensated summation for ordinary floats on typical builds. It keeps a correction for low bits lost during addition and returns one here.',
          'For a reference calculation, `math.fsum` tracks several partial sums so that small contributions can survive cancellation. It also gives `1.0` for the ten tenths, as does the improved `sum` on this build. Neither calculation can recover information already lost when a pulse became a float. Feed the original readings to `fsum` because passing a list containing only the final loop total leaves no separate contributions to combine.'],
      c: ['key', 'Sum the original measurements while the small pulses are still available.'], on: ['sensor'], o: { mem: { l: 'Better totals', c: ['1e16, 1, −1e16', '1.0 L'], hl: [1] } },
      f: [['sensor', 'mem', 'good', 'fsum']], note: 'math.fsum(readings)', m: ['1e16, 1, −1e16', 'fsum', '1.0 L'] },
    { tag: 'THEORY', n: 'Growing gaps', h: 'When can an entire litre disappear?',
      p: ['The lifetime meter stores an integer number of litres in a float. Binary64 can represent every integer from zero through `2**53`. Starting at that power of two, consecutive values above it are two litres apart until the next power of two. The leading bit now occupies position 53, leaving the last significant bit at position one. There is no remaining position for a single litre.',
          'Set `total = 2.0**53`. The exact sum with one more litre lies halfway between two floats. Under the usual nearest-even rule, `total + 1 == total` is true, while `total + 2` advances the meter. The call `math.ulp(total)` reports this upward gap of two. Repeating the same one-litre update can leave the reading stuck indefinitely. Use an integer for a lifetime count of discrete pulses.'],
      c: ['key', 'Check the spacing at the current magnitude before relying on a small increment.'], on: ['sensor'], o: { mem: { l: 'Growing gaps', c: ['2.0**53 L', 'unchanged'], hl: [1] } },
      f: [['sensor', 'mem', 'good', 'add one litre']], note: 'math.ulp(2.0**53)', m: ['2.0**53 L', 'add one litre', 'unchanged'] },
    { tag: 'CONCEPT', n: 'Special readings', h: 'How should an alarm interpret infinity and NaN?',
      p: ['The sensor protocol sends `float("inf")` for a positive overrange event and `float("nan")` when no measurement was possible. Positive infinity compares greater than every finite reading and equals positive infinity. Negative infinity lies below every finite reading. A simple upper threshold therefore catches positive overrange, but adding that value to an otherwise finite total produces infinity and erases the useful scale of the batch.',
          'A NaN is unordered. With float operands, both `reading > limit` and `reading <= limit` are false for NaN. Even `reading == reading` fails, while inequality with itself succeeds. An alarm that treats every failed upper comparison as safe would silently approve a missing sample. Use `math.isnan` to identify missing data, `math.isinf` for overrange and `math.isfinite` to decide which samples can enter an ordinary volume calculation.'],
      c: ['key', 'Handle missing measurements before deciding whether a threshold was exceeded.'], on: ['alarm'], o: { mem: { l: 'Special readings', c: ['NaN', 'False'], hl: [1] } },
      f: [['alarm', 'mem', 'good', 'compare above threshold']], note: 'math.isfinite(reading)', m: ['NaN', 'compare above threshold', 'False'] },
    { tag: 'PROBLEM', n: 'Missing samples', h: 'Why does the minimum depend on sample order?',
      p: ['CPython’s `min` starts with the first candidate and replaces it when a later value compares smaller. With `[missing, 3.0, 1.0]` and a NaN first, neither comparison succeeds. Moving the NaN to the end leaves `1.0` as the minimum. Sorting also relies on less-than comparisons. On CPython, `sorted([3.0, missing, 1.0])` can return that sequence unchanged, leaving even the two ordinary readings out of order.',
          'A list membership test can still find the exact NaN object it holds. Built-in lists check identity as well as equality, so `missing in samples` succeeds while a separately constructed NaN can go undetected. Count missing samples with `math.isnan`. Filter finite readings before sorting and give `min` an explicit default for an empty filtered batch. Reporting zero in that case would invent a measurement.'],
      c: ['warn', 'Membership, minimum selection and sorting each interact differently with a NaN.'], bad: ['log'], o: { mem: { l: 'Missing samples', c: ['NaN, 3, 1', 'NaN on CPython'], hl: [1] } },
      f: [['log', 'mem', 'bad', 'take minimum']], note: 'min((x for x in samples if math.isfinite(x)), default=None)', m: ['NaN, 3, 1', 'take minimum', 'NaN on CPython'] },
    { tag: 'CONCEPT', n: 'Display rounding', h: 'Why does the display show 2.67 litres?',
      p: ['For built-in floats, `round` resolves an exact halfway case by choosing the even last retained digit. Both `2.5` and `3.5` litres are exactly representable in binary. Rounding them to whole litres gives two and four respectively. A rule that always sends five upward would disagree on the first tank. With an explicit number of decimal places, the same tie rule applies at the requested place.',
          'The label `2.675` suggests a tie between `2.67` and `2.68`. Inspect `Decimal(2.675)` and the stored reading starts with `2.6749999999999998`. It lies just below the midpoint, so `round(2.675, 2)` gives `2.67` without invoking a tie. If the calibration contract applies the rule to decimal text, preserve that text through the rounding step. Rounding a binary approximation cannot enforce a tie that disappeared during parsing.'],
      c: ['tip', 'Check the stored reading before diagnosing a rounding rule.'], on: ['log'], o: { mem: { l: 'Display rounding', c: ['2.675 L', '2.67 L'], hl: [1] } },
      f: [['log', 'mem', 'good', 'round to 2 places']], note: 'round(2.675, 2)', m: ['2.675 L', 'round to 2 places', '2.67 L'] },
    { tag: 'INTERVIEW', n: 'Adjacent values', h: 'Why is 0.1 + 0.2 not 0.3?',
      p: ['The logger parses three separate decimal quantities. Neither one tenth nor one fifth has a terminating binary expansion. Both round slightly upward in binary64, while the literal three tenths rounds slightly downward. The exact sum of the two stored operands happens to land halfway between the float for `0.3` and its next larger neighbour. The addition rounds that midpoint to the upper neighbour because its last significant bit is even.',
          'Demonstrate the gap with `(0.1 + 0.2).hex()` and `(0.3).hex()`. The significant digits end in `4` and `3` respectively at the same binary exponent. The values differ by one representable step, and equality correctly reports that difference. For a sensor test, compare them within the instrument’s tolerance. If the device promises integer tenths, adding one tick and two ticks gives exactly three before display conversion.'],
      c: ['key', 'Explain the rounding of each operand and the separate rounding of the addition.'], on: ['sensor'], o: { mem: { l: 'Adjacent values', c: ['0.1 L + 0.2 L', '0.30000000000000004 L'], hl: [1] } },
      f: [['sensor', 'mem', 'good', 'add']], note: '0.1 + 0.2 == 0.3', m: ['0.1 L + 0.2 L', 'add', '0.30000000000000004 L'] },
    { tag: 'RECAP', n: 'Calibration report', h: 'Did ten valid pulses fill the tank?',
      p: ['The calibration report records ten finite pulses, each logged as `0.1` litres. The reference sum is `1.0` and the original loop falls short by about `1.11e-16` litres. Both pass the chosen numerical check. Keep the unrounded residual alongside the display value so a future change in the summation algorithm can be investigated even when both reports print the same number of litres.',
          'Repeat the run with one pulse replaced by NaN. Nine valid tenths now contribute to a partial total, and the missing count is one. Mark the calibration incomplete before testing the tank volume. Otherwise an accurate sum of the remaining readings could trigger a false leak report. A separate overrange count tells the operator when to check the meter’s range before repeating the run.'],
      c: ['key', 'Report the volume, the residual and the number of usable readings together.'], on: ['tank'], o: { mem: { l: 'Calibration report', c: ['10 finite pulses', '1.0 L'], hl: [1] } },
      f: [['tank', 'mem', 'good', 'fsum']], note: 'math.fsum(readings)', m: ['10 finite pulses', 'fsum', '1.0 L'] },
  ],
  code: { title: 'PYTHON', name: 'readings.py', src: `import math
from decimal import Decimal

readings = [0.1] * 10
total = 0.0
for reading in readings:
    total += reading

print(total, total == 1.0)
print(sum(readings), math.fsum(readings))
print(math.isclose(total, 1.0, rel_tol=1e-12))

residual = total - 1.0
print(math.isclose(residual, 0.0))
print(math.isclose(residual, 0.0, abs_tol=1e-12))

sample = readings[0]
print(sample.as_integer_ratio())
print(Decimal(sample))
print(repr(sample), float(repr(sample)) == sample)
print(0.1 + 0.2, 0.3)`, out: `0.9999999999999999 False
1.0 1.0
True
False
True
(3602879701896397, 36028797018963968)
0.1000000000000000055511151231257827021181583404541015625
0.1 True
0.30000000000000004 0.3
` },
  codes: [{ title: 'PYTHON', name: 'quality.py', src: `import math

missing = float("nan")
samples = [missing, 3.0, 1.0, float("inf")]
print(missing == missing)
print(missing in samples, float("nan") in samples)
print(min(samples), min(samples[1:] + [missing]))

valid = [x for x in samples if math.isfinite(x)]
print(sorted(valid))
print(math.fsum(valid))

total = 2.0**53
print(math.ulp(total))
print(total + 1 == total)
print(total + 2 > total)

print(round(2.5), round(3.5))
print(round(2.675, 2))`, out: `False
True False
nan 1.0
[1.0, 3.0]
4.0
2.0
True
True
2 4
2.67
` }],
  quiz: [
    ['Which call accepts a residual of `1e-15` litres as zero?', ['`math.isclose(1e-15, 0.0)`', '`math.isclose(1e-15, 0.0, abs_tol=1e-12)`', '`math.isclose(1e-15, 0.0, rel_tol=0.1)`'], 1, 'A relative fraction alone is smaller than this entire gap.'],
    ['How do you keep only finite samples?', ['`x == x`', '`x < math.inf`', '`math.isfinite(x)`'], 2, 'The first check admits infinities and the second admits negative infinity.'],
    ['What is the next binary64 value above `2.0**53`?', ['`2.0**53 + 2`', '`2.0**53 + 1`', '`2.0**53 + 4`'], 0, 'The upward spacing at that power of two is two.'],
  ],
  cheat: ['Most Python floats use binary64.', '`as_integer_ratio()` gives the exact finite value.', '`repr` keeps enough digits for a round trip.', '`abs_tol` controls the comparison with zero.', '`math.fsum` combines partial sums.', '`math.ulp` measures local spacing for positive finite values.', '`math.isfinite` rejects NaNs and infinities.', 'Exact halfway cases round to even.'],
}),
'decimal-fractions': lesson({
  min: 28,
  learn: ['Preserve the quoted scale', 'Choose working precision', 'Quantize an amount to cents', 'Distinguish rounding policies', 'Trap unintended rounding', 'Allocate indivisible cents'],
  met: ['Input', 'Operation', 'Result'],
  boxes: [['bill', 'Invoice', 'doc', 'supplier lines'], ['calc', 'Subtotal', 'layers', 'working digits'], ['audit', 'Audit', 'clock', 'decimal signals'], ['people', 'Diners', 'user', 'cent shares']],
  extra: { mem: { k: 'chips', x: 500, y: 300, w: 800, l: 'INVOICE', c: [] } },
  steps: [
    { tag: 'SETUP', n: 'A missing cent', h: 'Why does the receipt say 99.99 when the bill says 100.00?',
      p: ['Three diners share a catering invoice. The base charge is 97.99 and two service fees each come to 1.005 before rounding. The supplier adds the charges and asks for 100.00. The expense system shows each fee as 1.00 and reconstructs a total of 99.99 from the printed lines. Both records came from the same three charges. The diners need to know which amount to split.',
          'Each fee carries half a cent beyond the smallest payable unit. Dropping both halves removes a whole cent from the invoice. The supplier’s contract requires adding the full charges before rounding the amount due. Keep the original fee strings alongside the displayed lines so the expense system can reproduce that calculation. Reading back the two printed fees leaves no evidence of either half cent.'],
      c: ['key', 'Preserve the supplier’s full charges until the agreed rounding point.'], on: ['bill'], o: { mem: { l: 'A missing cent', c: ['97.99 + two fees', '100.00'], hl: [1] } },
      f: [['bill', 'mem', 'good', 'add before rounding']], note: 'base + fee + fee', m: ['97.99 + two fees', 'add before rounding', '100.00'] },
    { tag: 'CONCEPT', n: 'Reading prices', h: 'What changes when a price passes through float first?',
      p: ['The supplier also quotes a unit rate of ten cents. Parsing the field with `Decimal("0.10")` stores exactly ten hundredths. Passing the same field through `float` first gives the nearest available binary value on a typical build. Then `Decimal(0.1)` faithfully preserves that value, which starts with `0.10000000000000000555`. The extra digits came from the earlier conversion and survive even under the usual 28-digit decimal context.',
          'The difference can decide which way a fee rounds. A binary64 float for `1.005` is slightly below the exact midpoint. Converting it to Decimal and rounding half up to cents gives 1.00, while starting with `Decimal("1.005")` under the same rule gives 1.01. Read invoice amounts directly from decimal strings. Converting a float back to short text may conceal the error and cannot restore the supplier’s original precision.'],
      c: ['warn', 'A Decimal made from a float preserves the float’s exact value.'], on: ['bill'], o: { mem: { l: 'Reading prices', c: ['0.10 as text', 'exact tenth'], hl: [1] } },
      f: [['bill', 'mem', 'good', 'construct Decimal']], note: 'Decimal("0.10")', m: ['0.10 as text', 'construct Decimal', 'exact tenth'] },
    { tag: 'THEORY', n: 'Trailing zeros', h: 'What does the last zero in 1.10 tell the importer?',
      p: ['A quoted rate of `Decimal("1.10")` has sign zero, coefficient digits `(1, 1, 0)` and exponent −2. Reading those fields from `as_tuple()` gives the value 110 times ten to the power −2. The final zero records that the supplier quoted hundredths. The shorter rate `Decimal("1.1")` has coefficient 11 and exponent −1. Both rates buy the same amount of service for a single unit.',
          'Numeric equality treats the rates as equal, so a dictionary keyed by price alone merges them. The invoice importer can use `same_quantum` to compare their exponents when the number of quoted places matters. Adding `Decimal("1.10")` and `Decimal("0.20")` under ample precision produces `1.30`, retaining hundredths. Calling `normalize()` on that result would remove the trailing zero and lose the scale expected on the printed line.'],
      c: ['key', 'Check the exponent separately when the supplier’s quoted scale matters.'], on: ['bill'], o: { mem: { l: 'Trailing zeros', c: ['1.10', '110 × 10⁻²'], hl: [1] } },
      f: [['bill', 'mem', 'good', 'inspect tuple']], note: 'Decimal("1.10").as_tuple()', m: ['1.10', 'inspect tuple', '110 × 10⁻²'] },
    { tag: 'CONCEPT', n: 'Working precision', h: 'Why can four digits change a fee before posting?',
      p: ['The decimal context controls arithmetic precision in significant digits across the whole result. Suppose the expense system sets `ctx.prec = 4` and uses half-even rounding. Constructing `Decimal("97.995")` still records all five digits from the text. Applying unary plus brings that value under the active context and yields `98.00`. Merely loading a long invoice field therefore gives no assurance that later arithmetic will preserve every digit.',
          'With those same four significant digits, adding the first fee to 97.99 rounds the exact subtotal 98.995 to 99.00. The running subtotal has already gained a half cent before the second fee arrives. Choose working precision for the largest expected subtotal and the smallest meaningful fee increment, allowing for carries. A setting of two significant digits would fail even to preserve the original 97.99 charge.'],
      c: ['warn', 'Context precision limits significant digits in arithmetic results. Cents require a separate rule.'], on: ['calc'], o: { mem: { l: 'Working precision', c: ['97.99 + 1.005', '99.00'], hl: [1] } },
      f: [['calc', 'mem', 'good', 'precision 4']], note: 'ctx.prec = 4', m: ['97.99 + 1.005', 'precision 4', '99.00'] },
    { tag: 'CONCEPT', n: 'Posting cents', h: 'How can the invoice require exactly two places?',
      p: ['Set `cent = Decimal("0.01")` and call `amount.quantize(cent)`. For an ordinary finite result, the exponent matches the template’s exponent of −2. The exact invoice sum `100.000` becomes `100.00`. A charge of `1` becomes `1.00`, while a fee with nonzero thousandths may require rounding. Supply the agreed rounding mode explicitly when the posting rule must remain independent of the caller’s choice of rounding mode.',
          'A template of `Decimal("0.05")` also has exponent −2. Quantizing 1.02 against it leaves 1.02 unchanged, so this alone cannot enforce payments in multiples of five cents. Another failure appears if the context allows only four significant digits. Writing 100.00 needs five coefficient digits. Under the default traps, quantizing that invoice in such a narrow context raises `InvalidOperation` instead of returning a shorter amount.'],
      c: ['tip', 'Choose a cent exponent and leave enough precision for every digit of the posted total.'], on: ['calc'], o: { mem: { l: 'Posting cents', c: ['100.000', '100.00'], hl: [1] } },
      f: [['calc', 'mem', 'good', 'quantize']], note: 'amount.quantize(Decimal("0.01"))', m: ['100.000', 'quantize', '100.00'] },
    { tag: 'CONCEPT', n: 'Half cents', h: 'When do half-even and half-up disagree?',
      p: ['Compare both policies on exactly the same decimal fees. The amount 1.005 lies halfway between 1.00 and 1.01. With `ROUND_HALF_EVEN`, the retained hundredths digit must be even at a tie, so the result is 1.00. With `ROUND_HALF_UP`, a tie goes away from zero and the result is 1.01. Both modes select the nearer cent whenever one candidate is strictly closer.',
          'Now test a fee of 1.015. Both modes return 1.02 because the upper neighbour already has an even hundredths digit. A test suite containing only that example cannot distinguish the policies. Add a credit of −1.005 as well. Half-even returns −1.00 and half-up returns −1.01. That credit catches an implementation that treats the word up as an instruction to move toward positive infinity.'],
      c: ['key', 'Include ties with even and odd retained digits and test a negative credit.'], on: ['calc'], o: { mem: { l: 'Half cents', c: ['1.005', '1.00 or 1.01'], hl: [1] } },
      f: [['calc', 'mem', 'good', 'round to cents']], note: 'fee.quantize(cent, rounding=ROUND_HALF_UP)', m: ['1.005', 'round to cents', '1.00 or 1.01'] },
    { tag: 'PROBLEM', n: 'Rounding point', h: 'Can two half-even implementations disagree by a cent?',
      p: ['Hold the rounding mode fixed at half-even and change only the order of operations. Posting each fee first turns both amounts of 1.005 into 1.00. Their sum is 2.00 and the base charge brings the receipt to 99.99. Adding the unrounded fees first gives 2.010, which contributes 2.01 to the payable amount. The expense system can reproduce the discrepancy using exact decimal inputs throughout.',
          'For this supplier, add all three original lines under sufficient working precision and quantize the final sum once. The bill then shows 100.00. If the expense report also requires displayed lines to add up, record the cent as a visible rounding adjustment under the report’s rules. Silently increasing one fee would make its displayed amount disagree with the specified rule for individual lines.'],
      c: ['warn', 'Specify both the rounding mode and the point at which the invoice applies it.'], bad: ['bill'], o: { mem: { l: 'Rounding point', c: ['two fees of 1.005', '2.00 in fees'], hl: [1] } },
      f: [['bill', 'mem', 'bad', 'round separately']], note: 'sum(x.quantize(cent) for x in lines)', m: ['two fees of 1.005', 'round separately', '2.00 in fees'] },
    { tag: 'PROBLEM', n: 'Mixed prices', h: 'Why can a discount compare successfully but fail to add?',
      p: ['A discount service supplies a signed adjustment as a float. Under the default decimal context, comparing a finite Decimal with that float works. The comparison uses their actual numeric values, so `Decimal("0.10") < 0.1` is true on binary64 systems. A validation check that tests whether the adjustment is positive can succeed even though the invoice cannot add the adjustment to its Decimal subtotal.',
          'Ordinary addition between `Decimal` and `float` raises `TypeError`. Python leaves the choice of conversion to the caller. Request the original decimal text from the discount service and parse it using the same rule as the invoice lines. If the service can supply an integer count of cents, scaling that count in decimal arithmetic also works. Converting the entire subtotal to float would put every existing half-cent tie at risk.'],
      c: ['warn', 'A successful numeric comparison says little about which mixed arithmetic operations are supported.'], bad: ['bill'], o: { mem: { l: 'Mixed prices', c: ['Decimal plus float', 'TypeError'], hl: [1] } },
      f: [['bill', 'mem', 'bad', 'add discount']], note: 'Decimal("97.99") + 0.1', m: ['Decimal plus float', 'add discount', 'TypeError'] },
    { tag: 'CONCEPT', n: 'Audit signals', h: 'How can the importer catch an unexpected fraction of a cent?',
      p: ['The payment importer expects posted amounts to be exact multiples of one cent. Inside `with localcontext() as ctx` it gets a temporary copy of the active context. Call `ctx.clear_flags()` and set `ctx.traps[Inexact] = True` before quantizing each posted amount to cents. An incoming `1.005` now raises `Inexact` because the operation discards a nonzero digit. Leaving the block restores the prior context even after an exception.',
          'Signals also set flags that stay set until cleared. Quantizing `1.230` to `1.23` signals `Rounded` because a digit was discarded, yet the value stays exact. Trapping `Rounded` would reject this harmless trailing zero as well. For a batch audit, clear flags before the batch and inspect them afterward with the relevant traps disabled. A flag inherited from an earlier invoice could otherwise implicate the wrong supplier.'],
      c: ['tip', 'Trap Inexact for a change in value and inspect Rounded for discarded zeros too.'], on: ['audit'], o: { mem: { l: 'Audit signals', c: ['1.005 to cents', 'Inexact raised'], hl: [1] } },
      f: [['audit', 'mem', 'good', 'trap Inexact']], note: 'ctx.traps[Inexact] = True', m: ['1.005 to cents', 'trap Inexact', 'Inexact raised'] },
    { tag: 'CONCEPT', n: 'Exact thirds', h: 'What does a diner owe before allocating cents?',
      p: ['The diners agree to equal shares of the posted 100.00. Decimal division by three repeats forever, so a finite decimal context must round the quotient or signal an error under an inexact trap. Construct `Fraction(total)` directly from the finite Decimal and divide that fraction by three. The resulting numerator is 100 and the denominator is three. Multiplying the share by three reproduces the total exactly.',
          'A Fraction stores a reduced ratio with a positive denominator. Starting from `Fraction(1, 3)` therefore gives the intended proportion, whereas `Fraction(1 / 3)` captures a binary approximation already calculated by division. The exact proportion is useful for proving that the proposed shares exhaust the bill. A payment terminal still needs an integer number of cents, and no single whole-cent charge can equal this share.'],
      c: ['key', 'Keep the ideal share as a ratio until payment requires a whole number of cents.'], on: ['people'], o: { mem: { l: 'Exact thirds', c: ['100.00 ÷ 3', '100/3'], hl: [1] } },
      f: [['people', 'mem', 'good', 'rational division']], note: 'Fraction(total) / 3', m: ['100.00 ÷ 3', 'rational division', '100/3'] },
    { tag: 'CASE', n: 'One spare cent', h: 'Who pays 33.34 on a three-way split?',
      p: ['Convert the posted 100.00 to 10,000 cents using exact scaling. The call `divmod(10_000, 3)` gives a base charge of 3,333 cents and one cent left over. Assign the base to every diner. Give one additional cent to each of the first `extra` diners in the agreed order. The three charges become 33.34, 33.33 and 33.33. Rounding the same ideal share three times would collect only 99.99.',
          'For this invoice the diners use their booking order to break the tie. Save that order with the payment record so that a retry assigns the extra cent to the same person. Check that the charges sum to 10,000 cents and that the largest exceeds the smallest by at most one cent. The first check alone would also accept a split that charged one diner the entire bill.'],
      c: ['key', 'Distribute the remainder in a reproducible order and verify both fairness and the total.'], on: ['people'], o: { mem: { l: 'One spare cent', c: ['10,000 cents', '3,333 each, 1 left'], hl: [1] } },
      f: [['people', 'mem', 'good', 'divmod by 3']], note: 'base, extra = divmod(10_000, 3)', m: ['10,000 cents', 'divmod by 3', '3,333 each, 1 left'] },
    { tag: 'TRADE-OFF', n: 'Choosing units', h: 'Which number type belongs at each stage of billing?',
      p: ['Storing every amount as integer cents simplifies reconciliation after posting. Before posting, the fee of 1.005 would require a finer unit such as thousandths. Decimal preserves that supplier scale and exposes the tie rule directly. For an allocation formula that repeatedly combines exact proportions, Fraction avoids rounding each intermediate ratio, though large numerators and denominators can make those calculations expensive.',
          'A spending chart can use a float approximation when its purpose is to show a trend across many dinners. Sending that approximation back to the payment service could change a half-cent decision. Keep a record of the conversion point for each amount. Here the invoice becomes integer cents only after the supplier’s total is fixed, and the exact rational split serves as a check on the allocation.'],
      c: ['tip', 'Match the representation to the smallest unit and the operations required at that stage.'], on: ['calc'], o: { mem: { l: 'Choosing units', c: ['1.005 fee', 'integer cents'], hl: [1] } },
      f: [['calc', 'mem', 'good', 'post invoice']], note: 'Fraction(Decimal("100.00")) / 3', m: ['1.005 fee', 'post invoice', 'integer cents'],
      table: [['Type', 'Use on the invoice', 'Where care is needed'], ['`int` cents', 'Post 10,000 cents and split the remainder.', 'A fee of 1.005 needs a finer unit.'], ['`Decimal`', 'Keep quoted fees and apply a cent rule.', 'Context precision can round subtotals.'], ['`Fraction`', 'Represent one third of the bill exactly.', 'Large denominators cost space. Shares still need whole cents.'], ['`float`', 'Estimate a spending trend for a chart.', 'Binary conversion can shift a decimal tie.']] },
    { tag: 'RECAP', n: 'Reconciliation', h: 'Can the diners reproduce the supplier’s total?',
      p: ['Start the audit with the original lines of 97.99, 1.005 and 1.005. Their decimal sum is 100.000 and the posted amount is 100.00. The expense report’s two displayed service fees add to 2.00, leaving a visible one-cent adjustment to explain. Recomputing the bill from those rounded fees alone would recreate the original dispute even if the payment split were perfectly fair.',
          'The payment record shows three equal ideal shares of `100/3` and three actual charges in cents. The first diner paid one cent more than each of the others under the booking-order rule. Summing the posted charges verifies that they cover the entire invoice. Replaying the allocation from the saved order also proves who should receive the extra cent back if the dinner is fully refunded.'],
      c: ['key', 'Reconcile the unrounded invoice, the posted bill and the individual charges at their own scales.'], on: ['audit'], o: { mem: { l: 'Reconciliation', c: ['33.34 + 33.33 + 33.33', '100.00'], hl: [1] } },
      f: [['audit', 'mem', 'good', 'reconcile']], note: 'sum(parts) == 10_000', m: ['33.34 + 33.33 + 33.33', 'reconcile', '100.00'] },
  ],
  code: { title: 'PYTHON', name: 'invoice.py', src: `from decimal import Decimal, ROUND_HALF_EVEN, ROUND_HALF_UP

cent = Decimal("0.01")
base = Decimal("97.99")
fee = Decimal("1.005")
fees = [fee, fee]

for amount in (fee, Decimal("1.015"), -fee):
    even = amount.quantize(cent, rounding=ROUND_HALF_EVEN)
    up = amount.quantize(cent, rounding=ROUND_HALF_UP)
    print(amount, even, up)

lines = [base, *fees]
posted = [x.quantize(cent, rounding=ROUND_HALF_EVEN)
          for x in lines]
print("Per line:", sum(posted))
total = sum(lines).quantize(cent, rounding=ROUND_HALF_EVEN)
print("At end:", total)
print(Decimal("0.10") == 0.1)`, out: `1.005 1.00 1.01
1.015 1.02 1.02
-1.005 -1.00 -1.01
Per line: 99.99
At end: 100.00
False
` },
  codes: [{ title: 'PYTHON', name: 'shares.py', src: `from decimal import Decimal, Inexact, localcontext
from fractions import Fraction

total = Decimal("100.00")
people = 3
with localcontext() as ctx:
    ctx.prec = 8
    ctx.traps[Inexact] = True
    try:
        print(total / people)
    except Inexact:
        print("Repeating share")

share = Fraction(total) / people
print(share, share * people)

cents = int(total * 100)
base, extra = divmod(cents, people)
parts = [base + (i < extra) for i in range(people)]
print(parts)
assert sum(parts) == cents
for part in parts:
    print(f"{part // 100}.{part % 100:02d}")`, out: `Repeating share
100/3 100
[3334, 3333, 3333]
33.34
33.33
33.33
` }],
  quiz: [
    ['Which input preserves a fee of exactly 1.005?', ['`Decimal(1.005)`', '`Decimal("1.005")`', '`Decimal(float("1.005"))`'], 1, 'The string supplies the decimal digits directly.'],
    ['How much do the two fees contribute when combined before rounding?', ['2.00', '2.02', '2.01'], 2, 'The exact sum 2.010 already represents a whole number of cents.'],
    ['How many diners get an extra cent from 10,000 cents split three ways?', ['One', 'Two', 'Three'], 0, 'The remainder is one after assigning 3,333 cents to each diner.'],
  ],
  cheat: ['Read supplier amounts from strings.', '`as_tuple()` exposes the decimal exponent.', 'Set adequate working precision before summing.', '`quantize` matches an exponent.', 'Specify when ties are rounded.', '`localcontext` confines decimal settings.', '`Fraction` keeps a third exact.', 'Allocate the cent remainder with `divmod`.'],
}),
'bit-operations': lesson({
  min: 28,
  learn: ['Read a settings byte', 'Update permissions safely on retry', 'Invert a fixed-width field', 'Require all selected permissions', 'Pack a colour and a feature set', 'Prove XOR cancellation'],
  met: ['Input', 'Operation', 'Result'],
  boxes: [['file', 'File', 'doc', 'settings byte'], ['wire', 'Packet', 'layers', 'field width'], ['badge', 'Badge', 'user', 'RGB channels'], ['sync', 'Sync', 'clock', 'feature events']],
  extra: { mem: { k: 'chips', x: 500, y: 300, w: 800, l: 'FILE MANAGER', c: [] } },
  steps: [
    { tag: 'SETUP', n: 'Eight switches', h: 'What can a file manager store in one byte?',
      p: ['A file manager sends a one-byte settings field with each file record. Its eight positions answer eight independent yes-or-no questions. The lowest bit grants read access, the next grants write access and the third enables a preview. Five higher positions carry other feature switches. A record containing `0b00000101` permits reading and enables the preview while leaving writing disabled. The whole field has integer value five.',
          'Number the positions from zero at the right edge. Each position contributes a different power of two, so eight independent switches give 256 distinct combinations. The file manager and the sync service must agree on the position assigned to each switch. If a new release reuses the preview position for writing, an old file with a harmless thumbnail could suddenly become editable after synchronization.'],
      c: ['key', 'Give every permission and feature a stable position in the shared byte.'], on: ['file'], o: { mem: { l: 'Eight switches', c: ['read and preview', '00000101'], hl: [1] } },
      f: [['file', 'mem', 'good', 'encode']], note: 'flags = 0b00000101', m: ['read and preview', 'encode', '00000101'] },
    { tag: 'CONCEPT', n: 'Comparing settings', h: 'Which switches changed between two copies?',
      p: ['The local settings end in `101` and the remote settings end in `011`. Compare corresponding positions independently. AND writes a one only where both inputs have a one, so `5 & 3` gives `001` in three bits. OR keeps a one wherever either input has one, so `5 | 3` gives `111`. The copies agree on read access and together mention all three switches.',
          'XOR writes a one where the inputs differ. The result `5 ^ 3` is `110`, marking write and preview as changed. It gives no direction for those changes. Intersect the difference with the remote settings to see what became enabled there. Applying OR as an automatic permission merge would grant writing even if the local copy deliberately revoked it. Check the write change against the file owner’s grant before merging it.'],
      c: ['tip', 'AND finds overlap, OR gathers enabled switches and XOR marks changes.'], on: ['file'], o: { mem: { l: 'Comparing settings', c: ['101 and 011', '110'], hl: [1] } },
      f: [['file', 'mem', 'good', 'XOR']], note: 'changed = local ^ remote', m: ['101 and 011', 'XOR', '110'] },
    { tag: 'CONCEPT', n: 'Bit positions', h: 'How does the manager select switch number two?',
      p: ['A mask is an integer whose ones select the positions of interest. The expression `1 << 2` shifts a single one two places left and fills the vacated positions with zeros. It produces four, the mask for preview. Using the position number two itself as the mask would select writing instead. For any nonnegative shift count `k`, shifting left multiplies an integer by `2**k`.',
          'To read the preview position, move it down with `flags >> 2` and isolate the lowest bit with `& 1`. Shifting five gives one, but shifting thirteen gives three because a higher feature also moves down. The final mask gives one for both files. Right shift by `k` performs floor division by `2**k`. A negative shift count raises `ValueError`, so validate position numbers from the settings editor.'],
      c: ['key', 'Shift one to build a mask or shift the field down to extract a position.'], on: ['file'], o: { mem: { l: 'Bit positions', c: ['position 2', '00000100'], hl: [1] } },
      f: [['file', 'mem', 'good', 'shift one left']], note: 'PREVIEW = 1 << 2', m: ['position 2', 'shift one left', '00000100'] },
    { tag: 'CONCEPT', n: 'Editing flags', h: 'Which permission updates survive a retry?',
      p: ['The editor starts with read and preview enabled. Grant writing with `flags |= WRITE`, where `WRITE` is two. OR forces that position to one and leaves the others alone. Repeating the grant still gives seven. Revoke writing with `flags &= ~WRITE`. The inverted mask has a zero at the write position and ones everywhere else, so a second revocation also leaves the record unchanged.',
          'A preview button that flips the current state can use `flags ^= PREVIEW`. Two clicks restore the starting value. That same operation would undo a grant if a network request were retried, so send an explicit desired state across the network. To display the button, test `bool(flags & PREVIEW)`. The raw intersection for an enabled preview is four, which is truthy but unequal to one.'],
      c: ['tip', 'Use OR and masked AND for repeatable updates. Reserve XOR for an intentional flip.'], on: ['file'], o: { mem: { l: 'Editing flags', c: ['00000101', '00000111'], hl: [1] } },
      f: [['file', 'mem', 'good', 'grant write']], note: 'flags |= WRITE', m: ['00000101', 'grant write', '00000111'] },
    { tag: 'THEORY', n: 'Infinite sign bits', h: 'Why does inverting five give a negative number?',
      p: ['Python defines integer bitwise operations as if negative numbers used two’s complement with infinitely many sign bits. Picture five as an endless run of zeros followed by `101`. Inversion turns the leading zeros into ones and the low three bits into `010`. The result represents −6. CPython can compute this with a finite stored magnitude and a sign because the leading pattern is predictable.',
          'For every built-in `int` value, `~x == -x - 1`. Inverting zero gives −1, which acts like all ones in `flags & -1`. This explains why a negative clearing mask preserves even high feature bits that the editor has never seen. A right shift carries the sign along too. The expression `-3 >> 1` produces −2, matching floor division and leaving leading ones in the conceptual representation.'],
      c: ['key', 'Infinite sign extension describes the result even though the integer occupies finite memory.'], on: ['wire'], o: { mem: { l: 'Infinite sign bits', c: ['5', '−6'], hl: [1] } },
      f: [['wire', 'mem', 'good', 'invert integer']], note: '~5 == -5 - 1', m: ['5', 'invert integer', '−6'] },
    { tag: 'PROBLEM', n: 'Byte boundaries', h: 'How do we invert exactly eight switches?',
      p: ['The file manager needs a diagnostic byte marking every disabled switch. With `flags = 5`, a bare `~flags` yields −6. Trying to send that value through `bytes([~flags])` raises `ValueError` because each element must fit the unsigned byte range. Intersect the inverted integer with `0xFF`. Its eight low ones keep exactly eight positions, producing `0b11111010`, or 250, ready for the diagnostic packet.',
          'For a field of width `w`, build the mask as `(1 << w) - 1`. The subtraction fills every position below the new high bit with ones. A mask also silently discards excess input bits. Validate that an incoming file setting lies between zero and 255 before inversion if invalid records must be rejected. Otherwise a corrupt value of 261 produces exactly the same diagnostic byte as five.'],
      c: ['warn', 'Validate incoming width separately from limiting the width of an inverted result.'], bad: ['wire'], o: { mem: { l: 'Byte boundaries', c: ['00000101', '11111010'], hl: [1] } },
      f: [['wire', 'mem', 'bad', 'invert one byte']], note: '(~flags) & 0xFF', m: ['00000101', 'invert one byte', '11111010'] },
    { tag: 'PROBLEM', n: 'Required access', h: 'Does the editor require both permissions or either one?',
      p: ['Opening the editor requires both read and write. Set `MASK = READ | WRITE`, which gives three. Python binds bitwise AND more tightly than equality, so `flags & MASK == MASK` means `(flags & MASK) == MASK`. With flags equal to five, the intersection is one. Read access alone cannot satisfy the comparison. Parentheses make the grouping visible to reviewers familiar with other precedence rules.',
          'The shorter condition `if flags & MASK` accepts any overlap. It would open the editor for this file despite the missing write permission. Replacing `&` with Boolean `and` also fails because it chooses an operand based on truth rather than inspecting individual bits. Check the empty mask deliberately. Every file satisfies all zero requirements, while no file has any overlap with an empty mask.'],
      c: ['warn', 'Compare the intersection with the full required mask when every bit is mandatory.'], bad: ['file'], o: { mem: { l: 'Required access', c: ['flags 5, mask 3', 'False'], hl: [1] } },
      f: [['file', 'mem', 'bad', 'require both']], note: 'flags & MASK == MASK', m: ['flags 5, mask 3', 'require both', 'False'] },
    { tag: 'CONCEPT', n: 'Named permissions', h: 'How can the file manager print enabled names?',
      p: ['Define `Access` as an `IntFlag` with `READ = 1`, `WRITE = 2` and `PREVIEW = 4`. Combining `Access.READ | Access.PREVIEW` produces an Access value that can also serve as an integer mask. Iterating over this combination yields its named single-bit members in definition order on Python 3.11 and later. Asking for each member’s `name` gives the two labels the settings panel needs.',
          'A plain `Flag` supports combinations within its own flag type and rejects a direct OR with a bare integer. That separation helps when permissions and unrelated toolbar features use the same positions in different fields. Choose `IntFlag` when the packet interface requires integer interoperability. Ordinary arithmetic such as `Access.READ + Access.WRITE` returns a plain integer, so the settings panel would lose the ability to iterate over named members.'],
      c: ['tip', 'Use named bitwise combinations to keep the permission type available to the display.'], on: ['file'], o: { mem: { l: 'Named permissions', c: ['Access(5)', 'READ, PREVIEW'], hl: [1] } },
      f: [['file', 'mem', 'good', 'iterate']], note: '[flag.name for flag in flags]', m: ['Access(5)', 'iterate', 'READ, PREVIEW'] },
    { tag: 'CASE', n: 'Colour badge', h: 'How does the file badge fit three channels into 24 bits?',
      p: ['The manager draws a coloured badge next to each shared file. Its metadata format puts red in the high eight bits, green in the middle eight and blue in the low eight. Check that each channel is an integer from zero through 255. Then combine `(red << 16) | (green << 8) | blue`. The values 34, 170 and 255 give the packed colour `0x22AAFF`.',
          'Recover green with `(colour >> 8) & 0xFF`. Shifting alone leaves red above green, and masking alone would select blue. For red, shift by sixteen before masking. For blue, just take the low byte. Round-trip the three channels in a test that uses distinct values. A grey badge would hide swapped components, while an unchecked blue value of 256 could set the low bit of green.'],
      c: ['key', 'Give each channel eight disjoint positions and check its range before combining.'], on: ['badge'], o: { mem: { l: 'Colour badge', c: ['34, 170, 255', '0x22AAFF'], hl: [1] } },
      f: [['badge', 'mem', 'good', 'pack RGB']], note: '(red << 16) | (green << 8) | blue', m: ['34, 170, 255', 'pack RGB', '0x22AAFF'] },
    { tag: 'CONCEPT', n: 'One switch', h: 'How can a settings event prove it names one flag?',
      p: ['The sync service accepts one changed switch in each event’s change mask. For a positive integer `x`, subtracting one flips the lowest set bit to zero and turns all lower zeros into ones. Higher positions stay unchanged. Intersecting with the original clears just that lowest one. For example, `0b01010010` becomes `0b01010000` after `x & (x - 1)`. Two enabled positions remain, so the event contains several switches.',
          'A positive power of two has exactly one set bit. The test `x > 0 and (x & (x - 1)) == 0` checks that property. Omitting the first condition admits zero, an empty event. To count all enabled switches, use `x.bit_count()`. It counts ones in the magnitude, so a negative integer such as −4 also reports one. Validate the unsigned byte range separately before accepting an event.'],
      c: ['tip', 'A one-bit event must be positive and must fit the declared settings field.'], on: ['sync'], o: { mem: { l: 'One switch', c: ['01010010', '01010000'], hl: [1] } },
      f: [['sync', 'mem', 'good', 'clear lowest one']], note: 'x & (x - 1)', m: ['01010010', 'clear lowest one', '01010000'] },
    { tag: 'CASE', n: 'Feature sets', h: 'Which preview features are enabled on either device?',
      p: ['The preview service has a separate catalogue of small nonnegative feature IDs. Represent a set of these IDs by putting a one at each corresponding position. The laptop enables IDs one and four, giving `(1 << 1) | (1 << 4)`. The phone enables four and six. Their union `local | remote` equals 82, with the shared feature four represented only once. Addition would carry that repeated bit into position five.',
          'For a membership query, `bool(enabled & (1 << feature_id))` checks one position. Intersecting the two device masks instead gives the common feature set, and `enabled.bit_count()` counts three distinct features in the union. This representation suits a compact catalogue. A single ID near a billion would force the integer to span roughly a billion bits. A Python set can store that sparse selection without allocating every intervening position.'],
      c: ['key', 'A bitset’s storage depends on the highest ID even when very few IDs are present.'], on: ['sync'], o: { mem: { l: 'Feature sets', c: ['IDs 1, 4 and 4, 6', '01010010'], hl: [1] } },
      f: [['sync', 'mem', 'good', 'union']], note: 'enabled = local | remote', m: ['IDs 1, 4 and 4, 6', 'union', '01010010'] },
    { tag: 'INTERVIEW', n: 'Unpaired event', h: 'Which sync event has no partner?',
      p: ['Each sync request carries an integer event ID separate from its change mask. Every request has a matching acknowledgement with the same ID except one request. Start an accumulator at zero and XOR each incoming ID into it. XOR is associative and commutative, so the arrival order does not matter. Each pair cancels because `x ^ x == 0` and zero leaves the remaining ID unchanged. The stream `[4, 1, 6, 4, 1]` therefore yields six.',
          'This takes one pass and one accumulator, with constant space for bounded-width IDs. The result actually combines all IDs with odd occurrence counts. If one, four and six each lack a partner, their XOR is three, an ID absent from the log. A zero result could also represent an unmatched zero. Track counts or pending requests when the service must verify the pairing assumption or report multiple failures.'],
      c: ['warn', 'XOR recovers the promised singleton but cannot establish that the promise holds.'], on: ['sync'], o: { mem: { l: 'Unpaired event', c: ['4, 1, 6, 4, 1', '6'], hl: [1] } },
      f: [['sync', 'mem', 'good', 'fold with XOR']], note: 'pending ^= event', m: ['4, 1, 6, 4, 1', 'fold with XOR', '6'] },
    { tag: 'RECAP', n: 'Sync check', h: 'What should the editor show after a repeated grant and a revoke?',
      p: ['Start the file with read and preview enabled. Grant write twice with OR and check that the byte is still seven after the retry. Revoke write with the inverted write mask and the byte returns to five. The named display again shows read and preview. The editor stays closed because the intersection with the required mask is one, even though the file still has two switches set.',
          'The diagnostic packet should carry 250 for the disabled switches, and the badge should unpack to red 34, green 170 and blue 255. Keep the separate preview feature set independent of those fields. Its union has three members, while the paired event log identifies six as the only pending request. The number six there names an event, so interpreting its bits as permissions would change the meaning of the record.'],
      c: ['key', 'Check each packed field against its own width, position map and update rules.'], on: ['file'], o: { mem: { l: 'Sync check', c: ['00000101', '00000101'], hl: [1] } },
      f: [['file', 'mem', 'good', 'grant twice, revoke']], note: '(flags & WRITE) == 0', m: ['00000101', 'grant twice, revoke', '00000101'] },
  ],
  code: { title: 'PYTHON', name: 'permissions.py', src: `from enum import IntFlag

class Access(IntFlag):
    READ = 1 << 0
    WRITE = 1 << 1
    PREVIEW = 1 << 2

flags = Access.READ | Access.PREVIEW
required = Access.READ | Access.WRITE
print([flag.name for flag in flags])
print(bool(flags & required))
print((flags & required) == required)

flags |= Access.WRITE
flags |= Access.WRITE
print((flags & required) == required)

raw = int(flags)
raw &= ~int(Access.WRITE)
print(f"{raw:08b}")
print(~raw, (~raw) & 0xFF)
raw ^= int(Access.PREVIEW)
print(raw, raw.bit_count())`, out: `['READ', 'PREVIEW']
True
False
True
00000101
-6 250
1 1
` },
  codes: [{ title: 'PYTHON', name: 'badges.py', src: `red, green, blue = 34, 170, 255
if not all(0 <= x <= 255 for x in (red, green, blue)):
    raise ValueError("Channel out of range")

colour = (red << 16) | (green << 8) | blue
print(f"#{colour:06X}")
print((colour >> 16) & 255, (colour >> 8) & 255, colour & 255)

local = (1 << 1) | (1 << 4)
remote = (1 << 4) | (1 << 6)
enabled = local | remote
print(f"{enabled:08b}", enabled.bit_count())
print(bool(enabled & (1 << 4)))
print(enabled & (enabled - 1))

pending = 0
for event in [4, 1, 6, 4, 1]:
    pending ^= event
print("Unpaired:", pending)`, out: `#22AAFF
34 170 255
01010010 3
True
80
Unpaired: 6
` }],
  quiz: [
    ['A grant may be delivered twice. Which change keeps writing enabled?', ['`flags ^= WRITE`', '`flags |= WRITE`', '`flags &= ~WRITE`'], 1, 'OR leaves the write bit set on both deliveries.'],
    ['What is the eight-bit complement of five?', ['−6', '251', '250'], 2, 'Keep the low eight bits of −6 with the mask 255.'],
    ['Which test requires every bit in `required`?', ['`(flags & required) == required`', '`bool(flags & required)`', '`flags == required`'], 0, 'The intersection must keep every required bit. Extra features are permitted.'],
  ],
  cheat: ['`1 << k` selects position k.', 'OR sets, AND with an inverted mask clears, XOR toggles.', '`~x == -x - 1` for integers.', '`(1 << w) - 1` keeps w low bits.', 'Compare the intersection to the required mask.', '`IntFlag` works with integer masks.', '`x & (x - 1)` clears the lowest set bit for positive x.', 'XOR cancels even occurrences.'],
})
};
